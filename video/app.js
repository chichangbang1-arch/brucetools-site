// 蓝鲸在线视频工具：全部在浏览器本地处理，不向任何服务器发送文件。
// 依赖（都在 ./vendor 里自托管，未改动）：Mediabunny 及其 MP3 / AAC 编码扩展。编解码优先用浏览器自带的 WebCodecs。
const V = (p) => new URL('./vendor/' + p, import.meta.url).href;
// 本站 CSP 不允许 blob: Worker，所以把 Worker 指到本站文件
globalThis[Symbol.for('mediabunny:workerUrl')] = V('mediabunny.worker.js');
globalThis[Symbol.for('@mediabunny/mp3-encoder:workerUrl')] = V('mediabunny-mp3-encoder.worker.js');
globalThis[Symbol.for('@mediabunny/aac-encoder:workerUrl')] = V('mediabunny-aac-encoder.worker.js');
const MB = window.Mediabunny;

const LIMIT = 25_000_000;      // 微信文件上限按 25 MB（十进制）算，留在安全一侧
const MIN_VIDEO_BPS = 90_000;  // 再低画面就没法看了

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
const fmtSize = (n) => n < 1e6 ? Math.max(1, Math.round(n / 1000)) + ' KB' : (n / 1e6).toFixed(n < 1e7 ? 2 : 1) + ' MB';
const fmtTime = (s) => { s = Math.round(s); const m = Math.floor(s / 60), r = String(s % 60).padStart(2, '0'); return m >= 60 ? `${Math.floor(m / 60)}:${String(m % 60).padStart(2, '0')}:${r}` : `${m}:${r}`; };
const stem = (name) => name.replace(/\.[^.]+$/, '');
// 只统计用了哪个功能、成没成功，不带文件名和任何文件信息
function track(tool, result) {
  try {
    if (window.__laReady && window.LA) window.LA.track('video_tool', { tool, result });
    else (window.__laq ||= []).push(['video_tool', { tool, result }]);
  } catch { /* 统计失败不影响使用 */ }
}

class UserError extends Error {}
const loaded = {};
const loadScript = (name) => loaded[name] ??= new Promise((resolve, reject) => {
  const s = h('script', { src: V(name) });
  s.onload = resolve;
  s.onerror = () => { delete loaded[name]; s.remove(); reject(new UserError('加载处理组件失败，请检查网络后再试一次。')); };
  document.head.append(s);
});
let mp3Ready = false, aacReady = false;
async function needMp3() {
  if (mp3Ready) return;
  if (!await MB.canEncodeAudio('mp3')) { await loadScript('mediabunny-mp3-encoder.min.js'); window.MediabunnyMp3Encoder.registerMp3Encoder(); }
  mp3Ready = true;
}
async function needAac() {
  if (aacReady) return;
  if (!await MB.canEncodeAudio('aac')) { await loadScript('mediabunny-aac-encoder.min.js'); window.MediabunnyAacEncoder.registerAacEncoder(); }
  aacReady = true;
}

// 读出文件的基本信息；读不懂就给一句人话
async function probe(file) {
  const input = new MB.Input({ source: new MB.BlobSource(file), formats: MB.ALL_FORMATS });
  try {
    if (!await input.canRead()) throw new UserError('这个文件的格式浏览器读不了。支持 MP4、MOV、MKV、WebM 等常见视频。');
    const video = await input.getPrimaryVideoTrack(), audio = await input.getPrimaryAudioTrack();
    const duration = await input.computeDuration();
    return {
      file, duration, hasVideo: !!video, hasAudio: !!audio,
      width: video ? await video.getDisplayWidth() : 0, height: video ? await video.getDisplayHeight() : 0,
      fps: video ? (await video.computePacketStats(120)).averagePacketRate : 0,
      videoOk: video ? await video.canDecode() : false, audioOk: audio ? await audio.canDecode() : false,
    };
  } catch (e) {
    if (e instanceof UserError) throw e;
    console.error(e);
    throw new UserError('这个文件打不开，可能已损坏，或者不是视频文件。');
  } finally { input.dispose(); }
}

let running = null, cancelled = false;
async function convert(file, format, { video, audio }, onProgress) {
  const input = new MB.Input({ source: new MB.BlobSource(file), formats: MB.ALL_FORMATS });
  try {
    const target = new MB.BufferTarget();
    const output = new MB.Output({ format, target });
    const conv = await MB.Conversion.init({ input, output, tracks: 'primary', video, audio, tags: {} });
    // 有轨道处理不了就停下说明，不悄悄给出没声音或没画面的文件
    const lost = conv.discardedTracks.find((d) => d.reason !== 'discarded_by_user');
    if (lost || !conv.isValid) throw new UserError(`这个视频的${lost && lost.track.isAudioTrack() ? '声音' : '画面'}编码，你的浏览器处理不了。`);
    if (cancelled) throw new UserError('已取消。');
    running = conv;
    conv.onProgress = onProgress;
    await conv.execute();
    return target.buffer;
  } catch (e) {
    if (cancelled) throw new UserError('已取消，没有生成文件。');
    throw e;
  } finally { running = null; input.dispose(); }
}

// 按能用的码率选画面大小：码率低时缩小画面，比硬撑着高分辨率清楚
function plan(info, budgetBytes) {
  const total = budgetBytes * 8 / info.duration;
  const audio = !info.hasAudio ? 0 : total > 900_000 ? 128_000 : total > 350_000 ? 96_000 : 64_000;
  const video = Math.floor(total - audio);
  const fps = Math.min(info.fps || 30, 30);
  const short0 = Math.min(info.width, info.height), long0 = Math.max(info.width, info.height);
  let short = 240;
  for (const s of [1080, 720, 540, 480, 360, 240]) {
    const w = s * long0 / short0;
    if (video / (w * s * fps) >= 0.03) { short = s; break; }
  }
  short = Math.min(short, short0);
  const even = (n) => Math.max(2, Math.round(n / 2) * 2);
  const long = even(short * long0 / short0);
  short = even(short);
  return { audio, video, fps: info.fps > 31 ? 30 : undefined, width: info.width >= info.height ? long : short, height: info.width >= info.height ? short : long };
}

async function compress(info, onProgress, onRetry) {
  if (info.hasAudio) await needAac();
  let budget = LIMIT * 0.94;
  for (let turn = 1; turn <= 3; turn++) {
    const p = plan(info, budget);
    if (p.video < MIN_VIDEO_BPS) break;
    const buf = await convert(info.file, new MB.Mp4OutputFormat({ fastStart: 'in-memory' }), {
      video: { codec: 'avc', width: p.width, height: p.height, fit: 'fill', frameRate: p.fps, quality: new MB.Quality({ bitrate: p.video }), forceTranscode: true },
      audio: p.audio ? { codec: 'aac', quality: new MB.Quality({ bitrate: p.audio }), numberOfChannels: 2, forceTranscode: true } : undefined,
    }, onProgress);
    if (buf.byteLength <= LIMIT) return { buf, p };
    // 有的显卡编码器会超出设定的码率，按超出的比例收紧再来一次
    budget *= LIMIT / buf.byteLength * 0.95;
    onRetry();
  }
  throw new UserError('没能压到 25 MB 以内：视频太长了。可以先裁成几段，再分别压缩。');
}

// ---------- 界面 ----------
const work = $('#work');
let busy = false;
const whaleTip = () => h('p', { class: 'next' }, '文件特别大，或者浏览器处理不了？用电脑上的', h('a', { href: '/bluewhale/?utm_source=video_tool&utm_medium=site', text: '蓝鲸视频下载器' }), '，里面也有「压缩/转换」，同样免费、不上传。');

function makeTool({ id, title, lead, options, button, check, run }) {
  work.replaceChildren(h('h2', { text: title }), h('p', { class: 'lead', text: lead }));
  const status = h('p', { class: 'status', role: 'status' });
  const bar = h('div', { class: 'bar', hidden: true }, h('i'));
  const results = h('ul', { class: 'results' });
  const list = h('ul', { class: 'files' });
  const input = h('input', { type: 'file', accept: 'video/*,.mkv,.mov,.mp4,.m4v,.webm,.ts', hidden: true });
  const zone = h('div', { class: 'drop', tabindex: '0', role: 'button', 'aria-label': '选择一个视频' }, h('b', { text: '选择一个视频，或把它拖到这里' }), h('small', { text: '只在本机处理，不会上传' }));
  const btn = h('button', { class: 'btn', type: 'button', text: button, disabled: true });
  const stop = h('button', { class: 'btn ghost', type: 'button', text: '取消', hidden: true });
  const say = (text, err = false) => { status.textContent = text; status.classList.toggle('err', err); };
  const progress = (f) => { bar.hidden = f == null; if (f != null) bar.firstChild.style.width = Math.min(100, Math.round(f * 100)) + '%'; };
  let info = null, seq = 0;

  async function take(file) {
    if (busy || !file) return;
    const mine = ++seq;
    info = null; btn.disabled = true; say('正在读取…');
    const meta = h('span', { class: 'meta', text: fmtSize(file.size) });
    list.replaceChildren(h('li', {}, h('span', { class: 'nm', text: file.name }), meta));
    try {
      const got = await probe(file);
      if (mine !== seq) return;
      meta.textContent = [fmtSize(file.size), fmtTime(got.duration), got.hasVideo ? `${got.width}×${got.height}` : null].filter(Boolean).join(' · ');
      const msg = check(got);
      info = got; btn.disabled = false; say(msg || '');
    } catch (e) { if (mine === seq) say(e.message, true); }
  }
  input.addEventListener('change', () => { take(input.files[0]); input.value = ''; });
  zone.addEventListener('click', () => { if (!busy) input.click(); });
  zone.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); if (!busy) input.click(); } });
  zone.addEventListener('dragover', (e) => { e.preventDefault(); zone.classList.add('over'); });
  zone.addEventListener('dragleave', () => zone.classList.remove('over'));
  zone.addEventListener('drop', (e) => { e.preventDefault(); zone.classList.remove('over'); take(e.dataTransfer.files[0]); });
  stop.addEventListener('click', () => { cancelled = true; stop.disabled = true; running?.cancel().catch(() => {}); });

  btn.addEventListener('click', async () => {
    if (busy || !info) return;
    busy = true; cancelled = false; btn.disabled = true; stop.hidden = stop.disabled = false; progress(0);
    const t0 = performance.now(); let prefix = '正在处理';
    const onProgress = (f) => {
      progress(f);
      const spent = (performance.now() - t0) / 1000;
      const left = f > 0.05 && spent > 4 && prefix === '正在处理' ? `，大约还要 ${fmtTime(spent / f * (1 - f))}` : '';
      say(`${prefix} ${Math.round(f * 100)}%${left}`);
    };
    say('正在准备…');
    try {
      const { name, blob, note } = await run(info, onProgress, () => { prefix = '比 25 MB 大了一点，正在重新压缩'; });
      const a = h('a', { class: 'btn', href: URL.createObjectURL(blob), download: name, text: '保存' });
      results.prepend(h('li', {}, h('span', { class: 'nm', text: name }), h('span', { class: 'meta', text: `${fmtSize(blob.size)}${note ? ' · ' + note : ''}` }), a));
      a.click();
      say(`完成，用时 ${fmtTime((performance.now() - t0) / 1000)}。没有自动保存的话，点“保存”。`);
      track(id, 'ok');
    } catch (e) {
      if (!(e instanceof UserError)) console.error(e);
      say(e instanceof UserError ? e.message : '处理失败，可能是这个视频的编码你的浏览器不支持，或者内存不够。', true);
      track(id, cancelled ? 'cancel' : 'fail');
    }
    progress(null); busy = false; btn.disabled = false; stop.hidden = true;
  });
  work.append(input, zone, list, ...(options ? [options] : []), h('div', { class: 'actions' }, btn, stop), status, bar, results, whaleTip());
}

function toolCompress() {
  makeTool({
    id: 'compress', title: '压缩到 25 MB 以内', lead: '压完就能用微信发文件的方式发出去。会按时长自动选合适的清晰度，原文件不动。', button: '开始压缩',
    check(i) {
      if (!i.hasVideo) throw new UserError('这个文件里没有画面，不是视频。');
      if (i.file.size <= LIMIT) throw new UserError(`这个视频只有 ${fmtSize(i.file.size)}，已经在 25 MB 以内，不用压缩。`);
      if (!i.videoOk) throw new UserError('这个视频的画面编码，你的浏览器解不开（常见于 H.265）。换新版 Chrome 或 Edge 试试，或者用下面的蓝鲸软件。');
      if (i.hasAudio && !i.audioOk) throw new UserError('这个视频的声音编码，你的浏览器解不开。可以用下面的蓝鲸软件处理。');
      const p = plan(i, LIMIT * 0.94);
      if (p.video < MIN_VIDEO_BPS) throw new UserError(`这个视频有 ${fmtTime(i.duration)}，太长了，压到 25 MB 画面会糊得没法看。建议先裁成几段。`);
      return `会压成 ${p.width}×${p.height}。` + (Math.min(p.width, p.height) <= 360 ? '视频比较长，画面会明显变模糊。' : '');
    },
    async run(i, onProgress, onRetry) {
      const { buf, p } = await compress(i, onProgress, onRetry);
      return { name: stem(i.file.name) + '_25MB以内.mp4', blob: new Blob([buf], { type: 'video/mp4' }), note: `${p.width}×${p.height}` };
    },
  });
}

function toolMp3() {
  const radios = h('div', { class: 'choices' }, [['128', '128 kbps（小）'], ['192', '192 kbps（推荐）'], ['320', '320 kbps（音质最好）']].map(([v, t]) => h('label', {}, h('input', { type: 'radio', name: 'kbps', value: v, checked: v === '192' }), t)));
  makeTool({
    id: 'mp3', title: '提取 MP3', lead: '把视频里的声音单独存成 MP3，原文件不动。', button: '提取 MP3',
    options: h('div', { class: 'opts' }, h('fieldset', { class: 'field' }, h('legend', { text: '音质' }), radios)),
    check(i) {
      if (!i.hasAudio) throw new UserError('这个视频没有声音，提取不了 MP3。');
      if (!i.audioOk) throw new UserError('这个视频的声音编码，你的浏览器解不开。可以用下面的蓝鲸软件处理。');
    },
    async run(i, onProgress) {
      const kbps = +$('input[name=kbps]:checked', work).value;
      await needMp3();
      const buf = await convert(i.file, new MB.Mp3OutputFormat(), { video: { discard: true }, audio: { codec: 'mp3', quality: new MB.Quality({ bitrate: kbps * 1000 }), forceTranscode: true } }, onProgress);
      return { name: stem(i.file.name) + '.mp3', blob: new Blob([buf], { type: 'audio/mpeg' }), note: `${fmtTime(i.duration)} · ${kbps} kbps` };
    },
  });
}

const TOOLS = [
  ['compress', '压缩视频', '压到 25 MB 以内，好发微信', toolCompress, '<path d="M12 3v6"/><path d="m9 6.5 3 3 3-3"/><path d="M12 21v-6"/><path d="m9 17.500 3-3 3 3"/><path d="M5 12h14"/>'],
  ['mp3', '提取 MP3', '把视频里的声音存下来', toolMp3, '<path d="M9 18V6l10-2v12"/><circle cx="6.5" cy="18" r="2.5"/><circle cx="16.500" cy="16" r="2.500"/>'],
];
const nav = $('#tools');
function select(id, push = true) {
  if (busy) return;
  const tool = TOOLS.find((t) => t[0] === id) ?? TOOLS[0];
  for (const b of nav.children) b.setAttribute('aria-selected', String(b.dataset.id === tool[0]));
  tool[3]();
  if (push) history.replaceState(null, '', '#' + tool[0]);
}
if (!MB || !('VideoEncoder' in window) || !('AudioDecoder' in window)) {
  work.replaceChildren(h('h2', { text: '这个浏览器太旧了' }), h('p', { class: 'lead', text: '在线处理视频需要新版浏览器。请更新到最新版 Chrome、Edge 或 Safari 再打开；在微信里打开的话，点右上角选择“在浏览器打开”。' }), whaleTip());
} else {
  for (const [id, name, desc, , icon] of TOOLS) {
    const b = h('button', { class: 'tool-btn', type: 'button', role: 'tab', 'data-id': id, 'aria-selected': 'false', onclick: () => select(id) });
    b.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true">${icon}</svg>`;
    b.append(h('span', {}, h('b', { text: name }), h('small', { text: desc })));
    nav.append(b);
  }
  for (const ev of ['dragover', 'drop']) window.addEventListener(ev, (e) => { if (!e.target.closest?.('.drop')) e.preventDefault(); });
  window.addEventListener('hashchange', () => { const id = location.hash.slice(1); if (TOOLS.some((t) => t[0] === id)) select(id, false); });
  window.addEventListener('beforeunload', (e) => { if (busy) e.preventDefault(); });
  select(location.hash.slice(1), false);
}
