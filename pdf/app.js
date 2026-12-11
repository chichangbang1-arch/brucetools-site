// 蓝鲸 PDF 工具箱：全部在浏览器本地处理，不向任何服务器发送文件。
// 依赖（都在 ./vendor 里自托管）：pdf-lib（window.PDFLib）、fflate（window.fflate）、PDF.js、qpdf-wasm。
import * as pdfjs from './vendor/pdfjs/pdf.min.mjs';

const V = (p) => new URL('./vendor/' + p, import.meta.url).href;
pdfjs.GlobalWorkerOptions.workerSrc = V('pdfjs/pdf.worker.min.mjs');
const { PDFDocument, degrees, StandardFonts, rgb } = window.PDFLib;

// ---------- 小工具 ----------
const $ = (sel, root = document) => root.querySelector(sel);
function h(tag, attrs = {}, ...kids) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (v === false || v == null) continue;
    if (k === 'class') el.className = v;
    else if (k === 'text') el.textContent = v;
    else if (k.startsWith('on')) el.addEventListener(k.slice(2), v);
    else if (v === true) el.setAttribute(k, '');
    else el.setAttribute(k, v);
  }
  for (const kid of kids.flat()) if (kid != null) el.append(kid);
  return el;
}
const fmtSize = (n) => n < 1024 ? n + ' B' : n < 1048576 ? (n / 1024).toFixed(0) + ' KB' : (n / 1048576).toFixed(n < 10485760 ? 2 : 1) + ' MB';
const stem = (name) => name.replace(/\.[^.]+$/, '');
const isPdf = (f) => f.type === 'application/pdf' || /\.pdf$/i.test(f.name);
const isImg = (f) => /^image\//.test(f.type) || /\.(jpe?g|png|webp|bmp|gif)$/i.test(f.name);
const readBytes = async (file) => new Uint8Array(await file.arrayBuffer());
const tick = () => new Promise((r) => setTimeout(r, 0));

class UserError extends Error {}
const ENCRYPTED_MSG = '有密码保护，请先用左边的“解除密码”处理一下，再回来操作。';

async function loadLib(file, bytes) {
  try {
    return await PDFDocument.load(bytes ?? await readBytes(file));
  } catch (e) {
    if (/encrypt/i.test(String(e && e.message))) throw new UserError(`“${file.name}”${ENCRYPTED_MSG}`);
    throw new UserError(`“${file.name}”打不开，可能不是有效的 PDF 或文件已损坏。`);
  }
}

// 询问 PDF 密码（用页面里的 <dialog>）
function askPassword(name, wrong) {
  const dlg = $('#pwdlg'), input = $('#pwinput');
  $('#pwmsg').textContent = (wrong ? '密码不对，请再试一次。' : '请输入打开密码。') + ' 文件：' + name;
  input.value = '';
  dlg.returnValue = '';
  dlg.showModal();
  input.focus();
  return new Promise((resolve) => {
    dlg.addEventListener('close', () => resolve(dlg.returnValue === 'ok' ? input.value : null), { once: true });
  });
}

// 用 PDF.js 打开（用于显示和渲染），需要密码时弹窗询问
async function openForRender(file, bytes) {
  const data = (bytes ?? await readBytes(file)).slice();
  const task = pdfjs.getDocument({
    data,
    cMapUrl: V('pdfjs/cmaps/'), cMapPacked: true,
    standardFontDataUrl: V('pdfjs/standard_fonts/'),
    wasmUrl: V('pdfjs/wasm/'), iccUrl: V('pdfjs/iccs/'),
    isEvalSupported: false,
  });
  let cancelled = false;
  task.onPassword = async (update, reason) => {
    const pw = await askPassword(file.name, reason === pdfjs.PasswordResponses.INCORRECT_PASSWORD);
    if (pw == null) { cancelled = true; task.destroy(); } else update(pw);
  };
  try {
    return await task.promise;
  } catch (e) {
    if (cancelled) throw new UserError('已取消。');
    throw new UserError(`“${file.name}”打不开，可能不是有效的 PDF 或文件已损坏。`);
  }
}

const MAX_PIXELS = 24e6; // 单页画布上限，避免手机上内存不够
async function renderPage(doc, pageNo, scale) {
  const page = await doc.getPage(pageNo);
  let vp = page.getViewport({ scale });
  if (vp.width * vp.height > MAX_PIXELS) vp = page.getViewport({ scale: scale * Math.sqrt(MAX_PIXELS / (vp.width * vp.height)) });
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, Math.floor(vp.width));
  canvas.height = Math.max(1, Math.floor(vp.height));
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#fff';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  await page.render({ canvasContext: ctx, canvas, viewport: vp }).promise;
  const base = page.getViewport({ scale: 1 });
  page.cleanup();
  return { canvas, widthPt: base.width, heightPt: base.height };
}
const canvasBlob = (canvas, type, q) => new Promise((res, rej) => canvas.toBlob((b) => b ? res(b) : rej(new Error('toBlob failed')), type, q));

// 解析页码范围："1-3,5,8-" → [0,1,2,4,7,...]
function parseRanges(text, total) {
  const out = [];
  const parts = text.replace(/[，、\s]+/g, ',').split(',').filter(Boolean);
  if (!parts.length) throw new UserError('请填写页码，例如 1-3,5,8-10。');
  for (const p of parts) {
    const m = /^(\d+)?\s*[-–~]\s*(\d+)?$/.exec(p) || /^(\d+)$/.exec(p);
    if (!m) throw new UserError(`看不懂“${p}”，页码请写成 1-3,5,8-10 这样。`);
    const single = !/[-–~]/.test(p);
    const a = m[1] ? parseInt(m[1], 10) : 1;
    const b = single ? a : (m[2] ? parseInt(m[2], 10) : total);
    if (a < 1 || b < 1 || a > total || b > total) throw new UserError(`页码超出范围：这个文件一共 ${total} 页。`);
    const step = a <= b ? 1 : -1;
    for (let i = a; step > 0 ? i <= b : i >= b; i += step) out.push(i - 1);
  }
  return out;
}

// qpdf（WebAssembly），用到时才加载
let qpdfLoader;
function loadQpdfFactory() {
  qpdfLoader ??= new Promise((resolve, reject) => {
    const s = document.createElement('script');
    s.src = V('qpdf/qpdf.js');
    s.onload = () => resolve(window.Module);
    s.onerror = () => reject(new UserError('加载处理组件失败，请检查网络后刷新页面重试。'));
    document.head.append(s);
  });
  return qpdfLoader;
}
async function runQpdf(bytes, args) {
  const factory = await loadQpdfFactory();
  // 这个 qpdf 构建把输出固定绑到 console 上，所以在创建模块期间临时接管 console，用来拿到它的报错文字
  const log = [], origLog = console.log, origErr = console.error;
  console.log = console.error = (...a) => log.push(a.join(' '));
  let mod, code, out = null;
  try {
    mod = await factory({ locateFile: () => V('qpdf/qpdf.wasm'), noInitialRun: true });
  } finally { console.log = origLog; console.error = origErr; }
  mod.FS.writeFile('/in.pdf', bytes);
  try { code = mod.callMain([...args, '/in.pdf', '/out.pdf']); } catch (e) { code = (e && typeof e.status === 'number') ? e.status : 2; }
  try { out = mod.FS.readFile('/out.pdf'); } catch { /* 没有产出 */ }
  return { code, out, log: log.join('\n') };
}

// ---------- 工作区通用部件 ----------
const work = $('#work');
let busy = false;

function makeShell(title, lead) {
  work.replaceChildren(h('h2', { text: title }), h('p', { class: 'lead', text: lead }));
  const status = h('p', { class: 'status', role: 'status' });
  const bar = h('div', { class: 'bar', hidden: true }, h('i'));
  const results = h('ul', { class: 'results' });
  return {
    status, bar, results,
    setStatus(text, err = false) { status.textContent = text; status.classList.toggle('err', err); },
    progress(frac) { bar.hidden = frac == null; if (frac != null) bar.firstChild.style.width = Math.round(frac * 100) + '%'; },
    addResult(name, blob, note) {
      const url = URL.createObjectURL(blob);
      const a = h('a', { class: 'btn', href: url, download: name, text: '保存' });
      results.prepend(h('li', {}, h('span', { class: 'nm', text: name }), h('span', { class: 'meta', text: fmtSize(blob.size) + (note ? ' · ' + note : '') }), a));
      a.click();
    },
  };
}

function makeDrop({ accept, multiple, label, hint, onFiles }) {
  const input = h('input', { type: 'file', accept, multiple, hidden: true });
  const zone = h('div', { class: 'drop', tabindex: '0', role: 'button', 'aria-label': label },
    h('b', { text: label }), h('small', { text: hint }));
  const take = (list) => { const files = [...list]; if (files.length) onFiles(files); };
  input.addEventListener('change', () => { take(input.files); input.value = ''; });
  zone.addEventListener('click', () => input.click());
  zone.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); input.click(); } });
  zone.addEventListener('dragover', (e) => { e.preventDefault(); zone.classList.add('over'); });
  zone.addEventListener('dragleave', () => zone.classList.remove('over'));
  zone.addEventListener('drop', (e) => { e.preventDefault(); zone.classList.remove('over'); take(e.dataTransfer.files); });
  return h('div', {}, input, zone);
}

// 可排序的文件列表
function makeFileList({ thumb = false, onChange }) {
  const ul = h('ul', { class: 'files' });
  let items = [];
  let dragFrom = -1;
  function render() {
    ul.replaceChildren(...items.map((it, i) => {
      const li = h('li', { draggable: 'true' },
        h('span', { class: 'idx', text: String(i + 1) }),
        thumb ? h('img', { src: it.url, alt: '' }) : null,
        h('span', { class: 'nm', text: it.file.name }),
        h('span', { class: 'meta', text: it.meta ?? fmtSize(it.file.size) }),
        h('button', { class: 'mini', type: 'button', title: '上移', 'aria-label': '上移 ' + it.file.name, text: '↑', onclick: () => move(i, i - 1) }),
        h('button', { class: 'mini', type: 'button', title: '下移', 'aria-label': '下移 ' + it.file.name, text: '↓', onclick: () => move(i, i + 1) }),
        h('button', { class: 'mini danger', type: 'button', title: '移除', 'aria-label': '移除 ' + it.file.name, text: '✕', onclick: () => { if (it.url) URL.revokeObjectURL(it.url); items.splice(i, 1); render(); } }));
      li.addEventListener('dragstart', (e) => { dragFrom = i; li.classList.add('dragging'); e.dataTransfer.effectAllowed = 'move'; });
      li.addEventListener('dragend', () => li.classList.remove('dragging'));
      li.addEventListener('dragover', (e) => { if (dragFrom >= 0) e.preventDefault(); });
      li.addEventListener('drop', (e) => { if (dragFrom < 0) return; e.preventDefault(); e.stopPropagation(); move(dragFrom, i); dragFrom = -1; });
      return li;
    }));
    onChange?.(items);
  }
  function move(from, to) {
    if (to < 0 || to >= items.length || from === to) return;
    items.splice(to, 0, items.splice(from, 1)[0]);
    render();
  }
  return {
    el: ul,
    get items() { return items; },
    add(files) { for (const file of files) items.push({ file, url: thumb ? URL.createObjectURL(file) : null }); render(); },
    update: render,
    clear() { items.forEach((it) => it.url && URL.revokeObjectURL(it.url)); items = []; render(); },
  };
}

// 单文件选择：显示文件名和页数
function makeSingle(shell, { onLoaded }) {
  const info = h('ul', { class: 'files' });
  let current = null;
  const drop = makeDrop({
    accept: 'application/pdf,.pdf', multiple: false, label: '选择一个 PDF，或把它拖到这里', hint: '文件只在本机处理，不会上传',
    onFiles: async ([file]) => {
      if (!isPdf(file)) return shell.setStatus('请选择 PDF 文件。', true);
      current = { file }; shell.setStatus('');
      info.replaceChildren(h('li', {}, h('span', { class: 'nm', text: file.name }), h('span', { class: 'meta', text: fmtSize(file.size) })));
      try { await onLoaded?.(current); } catch (e) { fail(shell, e); }
    },
  });
  return { el: h('div', {}, drop, info), get current() { return current; }, setMeta(text) { const m = $('.meta', info); if (m) m.textContent = text; } };
}

function fail(shell, e) {
  shell.progress(null);
  if (e instanceof UserError) shell.setStatus(e.message, true);
  else { console.error(e); shell.setStatus('处理失败：' + (e && e.message ? e.message : e) + '。文件可能过大或已损坏。', true); }
}
async function guarded(shell, button, fn) {
  if (busy) return;
  busy = true; button.disabled = true; shell.setStatus('处理中…'); shell.progress(0);
  try { await tick(); await fn(); shell.progress(null); }
  catch (e) { fail(shell, e); }
  finally { busy = false; button.disabled = false; }
}
function radio(name, options, value) {
  return h('div', { class: 'choices' }, options.map(([val, label]) =>
    h('label', {}, h('input', { type: 'radio', name, value: val, checked: val === value }), label)));
}
const picked = (name) => $(`input[name="${name}"]:checked`, work)?.value;
const pdfBlob = (bytes) => new Blob([bytes], { type: 'application/pdf' });

// ---------- 1. 合并 ----------
function toolMerge() {
  const shell = makeShell('合并 PDF', '把多个 PDF 按顺序拼成一个。可以拖动或用箭头调整先后。');
  const list = makeFileList({});
  const btn = h('button', { class: 'btn', type: 'button', text: '合并并保存' });
  btn.addEventListener('click', () => guarded(shell, btn, async () => {
    const items = list.items;
    if (items.length < 2) throw new UserError('请至少添加两个 PDF。');
    const out = await PDFDocument.create();
    for (let i = 0; i < items.length; i++) {
      shell.setStatus(`正在合并第 ${i + 1} / ${items.length} 个文件…`);
      const src = await loadLib(items[i].file);
      (await out.copyPages(src, src.getPageIndices())).forEach((p) => out.addPage(p));
      shell.progress((i + 1) / (items.length + 1)); await tick();
    }
    const bytes = await out.save();
    shell.addResult(stem(items[0].file.name) + '_合并.pdf', pdfBlob(bytes), `共 ${out.getPageCount()} 页`);
    shell.setStatus('合并完成。');
  }));
  work.append(
    makeDrop({ accept: 'application/pdf,.pdf', multiple: true, label: '选择多个 PDF，或把它们拖到这里', hint: '可以分几次添加；文件只在本机处理，不会上传',
      onFiles: (files) => { const ok = files.filter(isPdf); if (ok.length < files.length) shell.setStatus('已忽略不是 PDF 的文件。', true); else shell.setStatus(''); list.add(ok); } }),
    list.el,
    h('div', { class: 'actions' }, btn, h('button', { class: 'btn ghost', type: 'button', text: '清空列表', onclick: () => list.clear() })),
    shell.status, shell.bar, shell.results);
}

// ---------- 2. 拆分 / 提取 ----------
function toolSplit() {
  const shell = makeShell('拆分和提取页面', '从一个 PDF 里取出需要的几页，或者把它拆成多个文件。');
  let total = 0;
  const single = makeSingle(shell, { onLoaded: async (cur) => {
    cur.bytes = await readBytes(cur.file); cur.doc = await loadLib(cur.file, cur.bytes);
    total = cur.doc.getPageCount(); single.setMeta(`${total} 页 · ${fmtSize(cur.file.size)}`);
  } });
  const range = h('input', { type: 'text', placeholder: '例如 1-3,5,8-10', inputmode: 'text', autocomplete: 'off' });
  const every = h('input', { type: 'number', min: '1', value: '10' });
  const btn = h('button', { class: 'btn', type: 'button', text: '拆分并保存' });
  btn.addEventListener('click', () => guarded(shell, btn, async () => {
    const cur = single.current;
    if (!cur?.doc) throw new UserError('请先选择一个 PDF。');
    const base = stem(cur.file.name), mode = picked('splitmode');
    const makePart = async (indices) => {
      const out = await PDFDocument.create();
      (await out.copyPages(cur.doc, indices)).forEach((p) => out.addPage(p));
      return out.save();
    };
    if (mode === 'range') {
      const idx = parseRanges(range.value, total);
      shell.addResult(`${base}_第${range.value.replace(/[^\d,\-]/g, '')}页.pdf`, pdfBlob(await makePart(idx)), `共 ${idx.length} 页`);
    } else {
      const size = mode === 'each' ? 1 : Math.max(1, parseInt(every.value, 10) || 1);
      const files = {}; const count = Math.ceil(total / size);
      if (count > 2000) throw new UserError('拆出来的文件太多了，请把每份的页数调大一些。');
      const pad = String(total).length;
      for (let n = 0; n < count; n++) {
        const idx = []; for (let i = n * size; i < Math.min(total, (n + 1) * size); i++) idx.push(i);
        const label = size === 1 ? String(idx[0] + 1).padStart(pad, '0') : `${String(idx[0] + 1).padStart(pad, '0')}-${String(idx[idx.length - 1] + 1).padStart(pad, '0')}`;
        files[`${base}_${label}.pdf`] = await makePart(idx);
        shell.setStatus(`正在拆分 ${n + 1} / ${count}…`); shell.progress((n + 1) / count); await tick();
      }
      const names = Object.keys(files);
      if (names.length === 1) shell.addResult(names[0], pdfBlob(files[names[0]]));
      else shell.addResult(`${base}_拆分.zip`, new Blob([window.fflate.zipSync(files, { level: 0 })], { type: 'application/zip' }), `${names.length} 个 PDF`);
    }
    shell.setStatus('拆分完成。');
  }));
  work.append(single.el,
    h('div', { class: 'opts' },
      h('fieldset', { class: 'field' }, h('legend', { text: '怎么拆' }), radio('splitmode', [['range', '提取指定页，存成一个文件'], ['each', '每页拆成一个文件'], ['every', '每隔几页拆一份']], 'range')),
      h('label', { class: 'field' }, h('span', { text: '要提取的页码（选“提取指定页”时填写）' }), range, h('span', { class: 'hint', text: '用逗号分隔，连续的页用短横线，例如 1-3,5,8-10；写 8- 表示第 8 页到最后。' })),
      h('label', { class: 'field' }, h('span', { text: '每份多少页（选“每隔几页拆一份”时填写）' }), every)),
    h('div', { class: 'actions' }, btn), shell.status, shell.bar, shell.results);
}

// ---------- 3. 整理页面 ----------
function toolOrganize() {
  const shell = makeShell('整理页面', '删除不要的页、旋转方向、调整顺序。拖动缩略图或用箭头排序，改好后保存成新文件。');
  const grid = h('div', { class: 'pages' });
  let pages = []; // { index, rot, gone, canvas }
  let dragFrom = -1;
  function draw() {
    grid.replaceChildren(...pages.map((p, i) => {
      const card = h('div', { class: 'pg' + (p.gone ? ' gone' : ''), draggable: 'true' },
        h('div', { class: 'cv' }, p.canvas),
        h('span', { class: 'no', text: `原第 ${p.index + 1} 页` + (p.gone ? ' · 已删除' : '') }),
        h('div', { class: 'ctl' },
          h('button', { class: 'mini', type: 'button', title: '前移', 'aria-label': `第 ${i + 1} 张前移`, text: '←', onclick: () => move(i, i - 1) }),
          h('button', { class: 'mini', type: 'button', title: '后移', 'aria-label': `第 ${i + 1} 张后移`, text: '→', onclick: () => move(i, i + 1) }),
          h('button', { class: 'mini', type: 'button', title: '顺时针旋转 90 度', 'aria-label': `旋转第 ${i + 1} 张`, text: '⟳', onclick: () => { p.rot = (p.rot + 90) % 360; draw(); } }),
          h('button', { class: 'mini danger', type: 'button', title: p.gone ? '恢复这一页' : '删除这一页', 'aria-label': (p.gone ? '恢复' : '删除') + `第 ${i + 1} 张`, text: p.gone ? '↺' : '✕', onclick: () => { p.gone = !p.gone; draw(); } })));
      p.canvas.style.transform = `rotate(${p.rot}deg)` + (p.rot % 180 ? ' scale(.72)' : '');
      card.addEventListener('dragstart', (e) => { dragFrom = i; card.classList.add('dragging'); e.dataTransfer.effectAllowed = 'move'; });
      card.addEventListener('dragend', () => card.classList.remove('dragging'));
      card.addEventListener('dragover', (e) => { if (dragFrom >= 0) e.preventDefault(); });
      card.addEventListener('drop', (e) => { if (dragFrom < 0) return; e.preventDefault(); move(dragFrom, i); dragFrom = -1; });
      return card;
    }));
  }
  function move(from, to) { if (to < 0 || to >= pages.length || from === to) return; pages.splice(to, 0, pages.splice(from, 1)[0]); draw(); }
  const single = makeSingle(shell, { onLoaded: async (cur) => {
    pages = []; draw();
    cur.bytes = await readBytes(cur.file); cur.doc = await loadLib(cur.file, cur.bytes);
    const view = await openForRender(cur.file, cur.bytes);
    single.setMeta(`${view.numPages} 页 · ${fmtSize(cur.file.size)}`);
    for (let n = 1; n <= view.numPages; n++) {
      if (single.current !== cur) break;
      const base = (await view.getPage(n)).getViewport({ scale: 1 });
      const { canvas } = await renderPage(view, n, 220 / Math.max(base.width, base.height));
      pages.push({ index: n - 1, rot: 0, gone: false, canvas });
      if (n % 6 === 0 || n === view.numPages) { draw(); shell.setStatus(n === view.numPages ? '' : `正在生成缩略图 ${n} / ${view.numPages}…`); await tick(); }
    }
    view.loadingTask.destroy();
  } });
  const btn = h('button', { class: 'btn', type: 'button', text: '保存整理后的 PDF' });
  btn.addEventListener('click', () => guarded(shell, btn, async () => {
    const cur = single.current;
    if (!cur?.doc || !pages.length) throw new UserError('请先选择一个 PDF，并等缩略图出来。');
    const keep = pages.filter((p) => !p.gone);
    if (!keep.length) throw new UserError('所有页都被删除了，至少要保留一页。');
    const out = await PDFDocument.create();
    const copied = await out.copyPages(cur.doc, keep.map((p) => p.index));
    copied.forEach((pg, i) => { if (keep[i].rot) pg.setRotation(degrees((pg.getRotation().angle + keep[i].rot) % 360)); out.addPage(pg); });
    shell.addResult(stem(cur.file.name) + '_整理.pdf', pdfBlob(await out.save()), `共 ${keep.length} 页`);
    shell.setStatus('已保存。');
  }));
  work.append(single.el, grid, h('div', { class: 'actions' }, btn), shell.status, shell.bar, shell.results);
}

// ---------- 4. 图片转 PDF ----------
function jpegOrientation(bytes) { // 读 EXIF 方向；1 或读不到表示不用转
  if (bytes[0] !== 0xff || bytes[1] !== 0xd8) return 1;
  const dv = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  let off = 2;
  while (off + 4 < dv.byteLength) {
    const marker = dv.getUint16(off); const size = dv.getUint16(off + 2);
    if (marker === 0xffe1 && dv.getUint32(off + 4) === 0x45786966) {
      const tiff = off + 10; const le = dv.getUint16(tiff) === 0x4949;
      const ifd = tiff + dv.getUint32(tiff + 4, le); const n = dv.getUint16(ifd, le);
      for (let i = 0; i < n; i++) { const e = ifd + 2 + i * 12; if (e + 12 > dv.byteLength) break; if (dv.getUint16(e, le) === 0x0112) return dv.getUint16(e + 8, le); }
      return 1;
    }
    if ((marker & 0xff00) !== 0xff00 || marker === 0xffda) break;
    off += 2 + size;
  }
  return 1;
}
async function embedImage(out, file) {
  const bytes = await readBytes(file);
  const isJpg = bytes[0] === 0xff && bytes[1] === 0xd8;
  const isPng = bytes[0] === 0x89 && bytes[1] === 0x50;
  try {
    if (isJpg && jpegOrientation(bytes) === 1) return await out.embedJpg(bytes);
    if (isPng) return await out.embedPng(bytes);
  } catch { /* 少数特殊编码的图片，退回到用浏览器重新解码 */ }
  let bmp;
  try { bmp = await createImageBitmap(file, { imageOrientation: 'from-image' }); }
  catch { throw new UserError(`“${file.name}”不是浏览器能识别的图片。`); }
  const canvas = document.createElement('canvas'); canvas.width = bmp.width; canvas.height = bmp.height;
  const ctx = canvas.getContext('2d'); ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, canvas.width, canvas.height); ctx.drawImage(bmp, 0, 0); bmp.close?.();
  return out.embedJpg(new Uint8Array(await (await canvasBlob(canvas, 'image/jpeg', 0.92)).arrayBuffer()));
}
function toolImg2Pdf() {
  const shell = makeShell('图片转 PDF', '把多张照片或扫描图合成一个 PDF，一张图一页。支持 JPG、PNG、WebP。');
  const list = makeFileList({ thumb: true });
  const btn = h('button', { class: 'btn', type: 'button', text: '生成 PDF' });
  btn.addEventListener('click', () => guarded(shell, btn, async () => {
    const items = list.items;
    if (!items.length) throw new UserError('请先添加图片。');
    const fit = picked('pagesize'), margin = picked('margin') === 'yes' ? 28 : 0;
    const out = await PDFDocument.create();
    for (let i = 0; i < items.length; i++) {
      const img = await embedImage(out, items[i].file);
      let pw, ph;
      if (fit === 'orig') { pw = img.width * 0.75 + margin * 2; ph = img.height * 0.75 + margin * 2; }
      else { const land = fit === 'a4auto' && img.width > img.height; pw = land ? 841.89 : 595.28; ph = land ? 595.28 : 841.89; }
      const s = Math.min((pw - margin * 2) / img.width, (ph - margin * 2) / img.height);
      const w = img.width * s, hh = img.height * s;
      out.addPage([pw, ph]).drawImage(img, { x: (pw - w) / 2, y: (ph - hh) / 2, width: w, height: hh });
      shell.setStatus(`正在处理第 ${i + 1} / ${items.length} 张…`); shell.progress((i + 1) / (items.length + 1)); await tick();
    }
    shell.addResult(stem(items[0].file.name) + (items.length > 1 ? '_等' + items.length + '张' : '') + '.pdf', pdfBlob(await out.save()), `共 ${items.length} 页`);
    shell.setStatus('已生成。');
  }));
  work.append(
    makeDrop({ accept: 'image/*', multiple: true, label: '选择图片，或把它们拖到这里', hint: '可以分几次添加，再拖动调整顺序；图片只在本机处理，不会上传',
      onFiles: (files) => { const ok = files.filter(isImg); shell.setStatus(ok.length < files.length ? '已忽略不是图片的文件。' : '', ok.length < files.length); list.add(ok); } }),
    list.el,
    h('div', { class: 'opts' },
      h('fieldset', { class: 'field' }, h('legend', { text: '页面大小' }), radio('pagesize', [['a4auto', 'A4，横图自动横放'], ['a4', 'A4 竖版'], ['orig', '和图片一样大']], 'a4auto')),
      h('fieldset', { class: 'field' }, h('legend', { text: '页边距' }), radio('margin', [['no', '不留边'], ['yes', '留一圈白边']], 'no'))),
    h('div', { class: 'actions' }, btn, h('button', { class: 'btn ghost', type: 'button', text: '清空列表', onclick: () => list.clear() })),
    shell.status, shell.bar, shell.results);
}

// ---------- 5. PDF 转图片 ----------
function toolPdf2Img() {
  const shell = makeShell('PDF 转图片', '把 PDF 的每一页存成一张图片。多页会打包成一个 zip。');
  const single = makeSingle(shell, {});
  const btn = h('button', { class: 'btn', type: 'button', text: '转换并保存' });
  btn.addEventListener('click', () => guarded(shell, btn, async () => {
    const cur = single.current;
    if (!cur) throw new UserError('请先选择一个 PDF。');
    const jpg = picked('imgfmt') === 'jpg', dpi = parseInt(picked('imgdpi'), 10), ext = jpg ? 'jpg' : 'png';
    const view = await openForRender(cur.file);
    const base = stem(cur.file.name), pad = String(view.numPages).length, files = {};
    for (let n = 1; n <= view.numPages; n++) {
      const { canvas } = await renderPage(view, n, dpi / 72);
      const blob = await canvasBlob(canvas, jpg ? 'image/jpeg' : 'image/png', 0.9);
      canvas.width = canvas.height = 0;
      if (view.numPages === 1) { shell.addResult(`${base}.${ext}`, blob); break; }
      files[`${base}_${String(n).padStart(pad, '0')}.${ext}`] = new Uint8Array(await blob.arrayBuffer());
      shell.setStatus(`正在转换第 ${n} / ${view.numPages} 页…`); shell.progress(n / view.numPages); await tick();
    }
    const count = view.numPages; view.loadingTask.destroy();
    if (count > 1) shell.addResult(`${base}_图片.zip`, new Blob([window.fflate.zipSync(files, { level: 0 })], { type: 'application/zip' }), `${count} 张图片`);
    shell.setStatus('转换完成。');
  }));
  work.append(single.el,
    h('div', { class: 'opts' },
      h('fieldset', { class: 'field' }, h('legend', { text: '图片格式' }), radio('imgfmt', [['jpg', 'JPG，体积小'], ['png', 'PNG，最清晰']], 'jpg')),
      h('fieldset', { class: 'field' }, h('legend', { text: '清晰度' }), radio('imgdpi', [['110', '普通，适合屏幕看'], ['200', '高清'], ['300', '超清，适合打印']], '200'))),
    h('div', { class: 'actions' }, btn), shell.status, shell.bar, shell.results);
}

// ---------- 6. 压缩 ----------
function toolCompress() {
  const shell = makeShell('压缩 PDF', '把 PDF 变小，方便微信和邮件发送。');
  const single = makeSingle(shell, {});
  const btn = h('button', { class: 'btn', type: 'button', text: '压缩并保存' });
  btn.addEventListener('click', () => guarded(shell, btn, async () => {
    const cur = single.current;
    if (!cur) throw new UserError('请先选择一个 PDF。');
    const mode = picked('cmode'), before = cur.file.size;
    let bytes;
    if (mode === 'keep') {
      shell.setStatus('正在优化文件结构…');
      const r = await runQpdf(await readBytes(cur.file), ['--object-streams=generate', '--compress-streams=y', '--recompress-flate', '--compression-level=9', '--optimize-images']);
      if (!r.out) throw new UserError(/password/i.test(r.log) ? `“${cur.file.name}”${ENCRYPTED_MSG}` : '这个 PDF 没法优化，可能已损坏。可以试试“强力压缩”。');
      bytes = r.out;
    } else {
      const [dpi, q] = { strong: [150, 0.72], max: [110, 0.55] }[mode];
      const view = await openForRender(cur.file);
      const out = await PDFDocument.create();
      for (let n = 1; n <= view.numPages; n++) {
        const { canvas, widthPt, heightPt } = await renderPage(view, n, dpi / 72);
        const jpg = new Uint8Array(await (await canvasBlob(canvas, 'image/jpeg', q)).arrayBuffer());
        canvas.width = canvas.height = 0;
        out.addPage([widthPt, heightPt]).drawImage(await out.embedJpg(jpg), { x: 0, y: 0, width: widthPt, height: heightPt });
        shell.setStatus(`正在压缩第 ${n} / ${view.numPages} 页…`); shell.progress(n / (view.numPages + 1)); await tick();
      }
      view.loadingTask.destroy();
      bytes = await out.save();
    }
    if (bytes.length >= before * 0.98) {
      shell.setStatus(mode === 'keep'
        ? `这个文件在保留文字的前提下已经压不动了（${fmtSize(before)}）。想更小可以改用“强力压缩”。`
        : `压缩后没有变小（原文件 ${fmtSize(before)}），说明它已经很紧凑了，建议继续用原文件。`, true);
      return;
    }
    shell.addResult(stem(cur.file.name) + '_压缩.pdf', pdfBlob(bytes), `原来 ${fmtSize(before)}，小了 ${Math.round((1 - bytes.length / before) * 100)}%`);
    shell.setStatus('压缩完成。');
  }));
  work.append(single.el,
    h('div', { class: 'opts' },
      h('fieldset', { class: 'field' }, h('legend', { text: '压缩方式' }),
        radio('cmode', [['strong', '强力压缩（推荐）'], ['max', '极限压缩，画质更低'], ['keep', '保留文字，体积减少有限']], 'strong'))),
    h('p', { class: 'note', text: '强力和极限压缩会把每一页变成图片：体积明显变小，但文字不能再复制和搜索，适合扫描件和只给别人看的文件。要保留文字请选第三项。' }),
    h('div', { class: 'actions' }, btn), shell.status, shell.bar, shell.results);
  $('.note', work).style.marginTop = '1rem';
}

// ---------- 7. 加密 / 解除密码 ----------
function toolLock() {
  const shell = makeShell('加密和解除密码', '给 PDF 加上打开密码，或者把已知密码的 PDF 存成不用再输密码的副本。');
  const single = makeSingle(shell, {});
  const pw = h('input', { type: 'password', autocomplete: 'off', placeholder: '解除限制时可以留空' });
  const btn = h('button', { class: 'btn', type: 'button', text: '处理并保存' });
  btn.addEventListener('click', () => guarded(shell, btn, async () => {
    const cur = single.current;
    if (!cur) throw new UserError('请先选择一个 PDF。');
    const bytes = await readBytes(cur.file), mode = picked('lockmode'), password = pw.value;
    if (mode === 'unlock') {
      const r = await runQpdf(bytes, ['--password=' + password, '--decrypt']);
      if (!r.out) throw new UserError(/invalid password/i.test(r.log) ? (password ? '密码不对，请检查后重试。' : '这个 PDF 有打开密码，请在上面填入密码。') : '处理失败，这个文件可能不是有效的 PDF。');
      shell.addResult(stem(cur.file.name) + '_已解除密码.pdf', pdfBlob(r.out));
      shell.setStatus('已解除密码和限制。');
    } else {
      if (!password) throw new UserError('请先填写要设置的密码。');
      if (/[^\x20-\x7e]/.test(password)) throw new UserError('密码请只用英文字母、数字和常见符号，中文密码在别的软件里可能打不开。');
      const r = await runQpdf(bytes, ['--encrypt', password, password, '256', '--']);
      if (!r.out) throw new UserError(/password/i.test(r.log) ? '这个 PDF 本身已经有密码了，请先解除再重新加密。' : '处理失败，这个文件可能不是有效的 PDF。');
      shell.addResult(stem(cur.file.name) + '_已加密.pdf', pdfBlob(r.out), 'AES-256 加密');
      shell.setStatus('已加密。请记好密码，忘了就打不开了。');
    }
  }));
  work.append(single.el,
    h('div', { class: 'opts' },
      h('fieldset', { class: 'field' }, h('legend', { text: '要做什么' }), radio('lockmode', [['unlock', '解除密码和限制'], ['lock', '加上打开密码']], 'unlock')),
      h('label', { class: 'field' }, h('span', { text: '密码' }), pw, h('span', { class: 'hint', text: '解除密码：填这个 PDF 现在的打开密码；只是不能打印、复制的 PDF 留空即可。加密：填你要设置的新密码。' }))),
    h('p', { class: 'note', text: '这里不能破解不知道密码的 PDF。请只处理你自己的文件，或对方允许你处理的文件。' }),
    h('div', { class: 'actions' }, btn), shell.status, shell.bar, shell.results);
  $('.note', work).style.marginTop = '1rem';
}

// ---------- 8. 水印 / 页码 ----------
async function watermarkTile(text, color) { // 把文字画成透明 PNG（这样中文不需要往 PDF 里嵌字体）
  const size = 64, font = `600 ${size}px "Microsoft YaHei","PingFang SC","Noto Sans CJK SC",sans-serif`;
  const probe = document.createElement('canvas').getContext('2d'); probe.font = font;
  const w = Math.ceil(probe.measureText(text).width) + 16, hgt = Math.ceil(size * 1.4);
  const canvas = document.createElement('canvas'); canvas.width = w; canvas.height = hgt;
  const ctx = canvas.getContext('2d'); ctx.font = font; ctx.fillStyle = color; ctx.textBaseline = 'middle'; ctx.fillText(text, 8, hgt / 2);
  return { png: new Uint8Array(await (await canvasBlob(canvas, 'image/png')).arrayBuffer()), ratio: w / hgt };
}
function toolMark() {
  const shell = makeShell('加水印和页码', '在每一页上盖一层文字水印，或在页脚加上页码。');
  const single = makeSingle(shell, {});
  const text = h('input', { type: 'text', placeholder: '例如：仅供办理租房使用', maxlength: '40', autocomplete: 'off' });
  const btn = h('button', { class: 'btn', type: 'button', text: '处理并保存' });
  btn.addEventListener('click', () => guarded(shell, btn, async () => {
    const cur = single.current;
    if (!cur) throw new UserError('请先选择一个 PDF。');
    const wm = text.value.trim(), nums = picked('pagenum') === 'yes';
    if (!wm && !nums) throw new UserError('请填写水印文字，或者选择加页码。');
    const doc = await loadLib(cur.file);
    const pages = doc.getPages(), layout = picked('wmlayout'), opacity = parseFloat(picked('wmalpha'));
    let img, ratio;
    if (wm) { const t = await watermarkTile(wm, picked('wmcolor') === 'red' ? '#d02020' : '#606060'); img = await doc.embedPng(t.png); ratio = t.ratio; }
    const font = nums ? await doc.embedFont(StandardFonts.Helvetica) : null;
    pages.forEach((page, i) => {
      const { width, height } = page.getSize();
      if (img) {
        const rot = degrees(30), rad = Math.PI / 6;
        const place = (cx, cy, hgt) => { // 以 (cx, cy) 为中心斜放一个水印
          const w = hgt * ratio;
          page.drawImage(img, { x: cx - (w / 2) * Math.cos(rad) + (hgt / 2) * Math.sin(rad), y: cy - (w / 2) * Math.sin(rad) - (hgt / 2) * Math.cos(rad), width: w, height: hgt, rotate: rot, opacity });
        };
        if (layout === 'center') place(width / 2, height / 2, Math.min(width * 0.8 / ratio, height * 0.12, 90));
        else {
          const hgt = Math.min(34, width * 0.5 / ratio), stepX = hgt * ratio + 90, stepY = 170;
          for (let y = -stepY; y < height + stepY; y += stepY) for (let x = -stepX + ((y / stepY) % 2 ? stepX / 2 : 0); x < width + stepX; x += stepX) place(x, y, hgt);
        }
      }
      if (font) {
        const label = `${i + 1} / ${pages.length}`, fs = 10;
        page.drawText(label, { x: (width - font.widthOfTextAtSize(label, fs)) / 2, y: 22, size: fs, font, color: rgb(0.25, 0.25, 0.25) });
      }
    });
    shell.addResult(stem(cur.file.name) + (wm ? '_水印' : '_页码') + '.pdf', pdfBlob(await doc.save()), `共 ${pages.length} 页`);
    shell.setStatus('已保存。');
  }));
  work.append(single.el,
    h('div', { class: 'opts' },
      h('label', { class: 'field' }, h('span', { text: '水印文字（不加水印就留空）' }), text),
      h('fieldset', { class: 'field' }, h('legend', { text: '水印排法' }), radio('wmlayout', [['tile', '铺满整页'], ['center', '页面中间一个大的']], 'tile')),
      h('div', { class: 'row' },
        h('fieldset', { class: 'field' }, h('legend', { text: '颜色' }), radio('wmcolor', [['gray', '灰色'], ['red', '红色']], 'gray')),
        h('fieldset', { class: 'field' }, h('legend', { text: '深浅' }), radio('wmalpha', [['0.12', '淡'], ['0.22', '适中'], ['0.4', '明显']], '0.22'))),
      h('fieldset', { class: 'field' }, h('legend', { text: '页码' }), radio('pagenum', [['no', '不加'], ['yes', '在页脚加“1 / 10”这样的页码']], 'no'))),
    h('div', { class: 'actions' }, btn), shell.status, shell.bar, shell.results);
}

// ---------- 工具切换 ----------
const ICON = {
  merge: '<path d="M7 4v6a4 4 0 0 0 4 4h6"/><path d="M7 20v-6"/><path d="m14 11 3 3-3 3"/>',
  split: '<path d="M6 4v5a3 3 0 0 0 3 3h6a3 3 0 0 1 3 3v5"/><path d="M6 20v-5a3 3 0 0 1 3-3"/><path d="M18 4v5"/>',
  organize: '<rect x="4" y="4" width="7" height="7" rx="1.5"/><rect x="13" y="4" width="7" height="7" rx="1.5"/><rect x="4" y="13" width="7" height="7" rx="1.5"/><rect x="13" y="13" width="7" height="7" rx="1.5"/>',
  img2pdf: '<rect x="3.5" y="5" width="17" height="14" rx="2"/><circle cx="9" cy="10" r="1.6"/><path d="m4 17 5-4 4 3 3-2 4 3"/>',
  pdf2img: '<path d="M7 3h7l4 4v14H7z"/><path d="M14 3v4h4"/><path d="m9.5 17 2.5-3 2 2 1.5-1.5"/>',
  compress: '<path d="M12 3v6"/><path d="m9 6.5 3 3 3-3"/><path d="M12 21v-6"/><path d="m9 17.500 3-3 3 3"/><path d="M5 12h14"/>',
  lock: '<rect x="5" y="10.500" width="14" height="9.500" rx="2"/><path d="M8.500 10.500V8a3.500 3.500 0 0 1 7 0v2.500"/>',
  mark: '<path d="M5 19h14"/><path d="M7 15h10l-1.500-4h-7z"/><path d="M10 11V7a2 2 0 0 1 4 0v4"/>',
};
const TOOLS = [
  ['merge', '合并', '多个 PDF 拼成一个', toolMerge],
  ['split', '拆分提取', '取出几页或拆成多份', toolSplit],
  ['organize', '整理页面', '删除、旋转、排序', toolOrganize],
  ['img2pdf', '图片转 PDF', '照片和扫描图合成 PDF', toolImg2Pdf],
  ['pdf2img', 'PDF 转图片', '每页存成 JPG 或 PNG', toolPdf2Img],
  ['compress', '压缩', '变小，方便发送', toolCompress],
  ['lock', '加密解密', '加密码，解除密码和限制', toolLock],
  ['mark', '水印页码', '盖文字水印，加页码', toolMark],
];
const nav = $('#tools');
function select(id, push = true) {
  if (busy) return;
  const tool = TOOLS.find((t) => t[0] === id) ?? TOOLS[0];
  for (const b of nav.children) b.setAttribute('aria-selected', String(b.dataset.id === tool[0]));
  tool[3]();
  if (push) history.replaceState(null, '', '#' + tool[0]);
}
for (const [id, name, desc] of TOOLS) {
  const b = h('button', { class: 'tool-btn', type: 'button', role: 'tab', 'data-id': id, 'aria-selected': 'false', onclick: () => select(id) });
  b.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true">${ICON[id]}</svg>`;
  b.append(h('span', {}, h('b', { text: name }), h('small', { text: desc })));
  nav.append(b);
}
// 把文件拖到页面其它地方时，不让浏览器直接打开它
for (const ev of ['dragover', 'drop']) window.addEventListener(ev, (e) => { if (!e.target.closest?.('.drop, .files, .pages')) e.preventDefault(); });
window.addEventListener('hashchange', () => { const id = location.hash.slice(1); if (TOOLS.some((t) => t[0] === id)) select(id, false); });
select(location.hash.slice(1) && TOOLS.some((t) => t[0] === location.hash.slice(1)) ? location.hash.slice(1) : 'merge', false);

// 离线缓存：注册 service worker，之后断网也能打开和使用
if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost')) {
  window.addEventListener('load', () => { navigator.serviceWorker.register('sw.js').catch(() => {}); });
}

// 桌面版 / 已安装的应用窗口：标题用短名字，去掉网站导航
if (new URLSearchParams(location.search).get('source') === 'app' || matchMedia('(display-mode: standalone)').matches) {
  document.title = '蓝鲸 PDF 工具箱';
  document.documentElement.classList.add('appmode');
  const where = $('#where'); if (where) where.textContent = '这台电脑上';
}
