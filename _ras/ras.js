// 文明地图数据采集：气候（NASA POWER）+ 土地覆盖（Esri Sentinel-2）+ 高程（Terrarium）。用法：/_ras/?s=<spec>.json&o=<输出名>
window.RAS = async function (spec) {
  const pts = spec.pts; const cl = {}; const cache = {};
  for (const id in pts) { let [lo, la] = pts[id]; if (lo > 180) lo -= 360; const k = (Math.round(lo * 2) / 2) + ',' + (Math.round(la * 2) / 2);
    if (!cache[k]) { try { const j = await (await fetch(`https://power.larc.nasa.gov/api/temporal/climatology/point?parameters=T2M,PRECTOTCORR&community=AG&longitude=${lo.toFixed(3)}&latitude=${la.toFixed(3)}&format=JSON`)).json();
      const T = j.properties.parameter.T2M, P = j.properties.parameter.PRECTOTCORR; cache[k] = [T.ANN, T.JAN, T.JUL, Math.round(P.ANN * 365)]; } catch (e) { cache[k] = null; } }
    if (cache[k]) cl[id] = cache[k]; }
  let b = spec.bb; b = [Math.floor((b[0] - 0.2) * 10) / 10, Math.floor((b[1] - 0.2) * 10) / 10, Math.ceil((b[2] + 0.2) * 10) / 10, Math.ceil((b[3] + 0.2) * 10) / 10];
  const st = spec.st; const nx = Math.round((b[2] - b[0]) / st), ny = Math.round((b[3] - b[1]) / st);
  const PAL = { '26,91,171': 1, '53,130,33': 2, '135,209,158': 4, '255,219,92': 5, '237,2,42': 7, '237,233,228': 8, '242,250,255': 9, '200,200,200': 10, '239,207,168': 11 };
  const PK = Object.entries(PAL).map(([k, v]) => [k.split(',').map(Number), v]);
  const L = new Uint8Array(nx * ny); const TB = 1000;
  for (let y0 = 0; y0 < ny; y0 += TB) for (let x0 = 0; x0 < nx; x0 += TB) {
    const w = Math.min(TB, nx - x0), h = Math.min(TB, ny - y0);
    const bb = [b[0] + x0 * st, b[3] - (y0 + h) * st, b[0] + (x0 + w) * st, b[3] - y0 * st];
    const u = `https://ic.imagery1.arcgis.com/arcgis/rest/services/Sentinel2_10m_LandCover/ImageServer/exportImage?bbox=${bb.join(',')}&bboxSR=4326&imageSR=4326&size=${w},${h}&format=png&interpolation=RSP_NearestNeighbor&f=image`;
    try { const bm = await createImageBitmap(await (await fetch(u)).blob()); const c = new OffscreenCanvas(w, h); const x = c.getContext('2d'); x.drawImage(bm, 0, 0, w, h);
    const d = x.getImageData(0, 0, w, h).data;
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const p = (j * w + i) * 4; if (d[p + 3] < 128) continue;
      let best = 0, bd = 1e9; for (const [rgb, v] of PK) { const dd = (rgb[0] - d[p]) ** 2 + (rgb[1] - d[p + 1]) ** 2 + (rgb[2] - d[p + 2]) ** 2; if (dd < bd) { bd = dd; best = v; } }
      L[(y0 + j) * nx + x0 + i] = bd < 1200 ? best : 0; } } catch (e) { } }
  const z = spec.z || (st <= 0.02 ? 9 : 8); const n2 = 2 ** z; const tiles = {};
  const tx = lo => (lo + 180) / 360 * n2, ty = la => { la = Math.max(-85, Math.min(85, la)); const r = la * Math.PI / 180; return (1 - Math.log(Math.tan(r) + 1 / Math.cos(r)) / Math.PI) / 2 * n2; };
  const need = new Set(); for (let X = Math.floor(tx(b[0])); X <= Math.floor(tx(b[2])); X++) for (let Y = Math.floor(ty(b[3])); Y <= Math.floor(ty(b[1])); Y++) need.add(((X % n2) + n2) % n2 + '/' + Y);
  const keys = [...need];
  for (let i = 0; i < keys.length; i += 16) await Promise.all(keys.slice(i, i + 16).map(async k => { try { const bm = await createImageBitmap(await (await fetch(`https://s3.amazonaws.com/elevation-tiles-prod/terrarium/${z}/${k}.png`)).blob()); const c = new OffscreenCanvas(256, 256); const x = c.getContext('2d'); x.drawImage(bm, 0, 0); tiles[k] = x.getImageData(0, 0, 256, 256).data; } catch (e) { } }));
  const el = (lo, la) => { const X = tx(lo), Y = ty(la); const t = tiles[((Math.floor(X) % n2) + n2) % n2 + '/' + Math.floor(Y)]; if (!t) return 0; const p = (Math.floor((Y % 1) * 256) * 256 + Math.floor((X % 1) * 256)) * 4; return t[p] * 256 + t[p + 1] + t[p + 2] / 256 - 32768; };
  const M = new Uint8Array(nx * ny), S = new Uint8Array(nx * ny);
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { let s = 0, s2 = 0, n = 0;
    for (let a = 0; a < 4; a++) for (let c = 0; c < 4; c++) { const v = Math.max(0, el(b[0] + (i + (a + .5) / 4) * st, b[3] - (j + (c + .5) / 4) * st)); s += v; s2 += v * v; n++; }
    const m = s / n, sd = Math.sqrt(Math.max(0, s2 / n - m * m)); M[j * nx + i] = Math.min(255, Math.round(m / 20)); S[j * nx + i] = Math.min(255, Math.round(sd / 5)); }
  const b64 = u => { let s = ''; for (let i = 0; i < u.length; i += 8192) s += String.fromCharCode.apply(null, u.subarray(i, i + 8192)); return btoa(s); };
  return { cl, ras: { b: [b[0], b[1], b[2], b[3], st], nx, ny, M: b64(M), S: b64(S), L: b64(L) }, tiles: Object.keys(tiles).length + '/' + keys.length };
};
window.RUN = async function () {
  const q = new URLSearchParams(location.search); const L = await (await fetch(q.get('s'))).json(); window.RB = {};
  const log = document.getElementById('log');
  for (const [c, s] of L) { log.textContent += c + ' … '; try { RB[c] = await RAS(s); log.textContent += RB[c].tiles + '\n'; } catch (e) { RB[c] = 'ERR ' + e; log.textContent += 'ERR\n'; } }
  const b = await new Response(new Blob([JSON.stringify(RB)]).stream().pipeThrough(new CompressionStream('gzip'))).blob();
  const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([b], { type: 'application/octet-stream' })); a.download = q.get('o') || 'ras.json.gz'; document.body.appendChild(a); a.click(); a.remove();
  RB.done = Math.round(b.size / 1024); log.textContent += 'DONE ' + RB.done + ' KB';
};
