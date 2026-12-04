// GET /api/weather?p=lat,lon;lat,lon;...  → 实时天气（Open-Meteo, CC BY 4.0），边缘缓存 30 分钟
// 地图前端按固定规则生成采样点，同一张地图的访客 URL 相同 → 共用缓存
export async function onRequestGet({ request, waitUntil }) {
  const u = new URL(request.url);
  const raw = (u.searchParams.get('p') || '').split(';').filter(Boolean);
  if (!raw.length || raw.length > 220) return j({ error: 'bad points' }, 400);
  const pts = [];
  for (const s of raw) {
    const [a, b] = s.split(',').map(Number);
    if (!isFinite(a) || !isFinite(b) || Math.abs(a) > 90 || Math.abs(b) > 180) return j({ error: 'bad point' }, 400);
    pts.push([Math.round(a * 2) / 2, Math.round(b * 2) / 2]);
  }
  const key = new Request(u.origin + '/api/weather?p=' + pts.map(p => p.join(',')).join(';'));
  const cache = caches.default;
  const hit = await cache.match(key);
  if (hit) return hit;
  const out = [];
  try {
    for (let i = 0; i < pts.length; i += 100) {
      const ch = pts.slice(i, i + 100);
      const api = 'https://api.open-meteo.com/v1/forecast?latitude=' + ch.map(p => p[0]).join(',') + '&longitude=' + ch.map(p => p[1]).join(',') +
        '&current=temperature_2m,weather_code,cloud_cover,precipitation,snowfall,snow_depth&timezone=GMT';
      const r = await fetch(api, { cf: { cacheTtl: 900 } });
      if (!r.ok) throw new Error('upstream ' + r.status);
      let d = await r.json(); if (!Array.isArray(d)) d = [d];
      for (const x of d) {
        const c = x.current || {};
        out.push([c.temperature_2m ?? null, c.weather_code ?? null, c.cloud_cover ?? null, c.precipitation ?? 0, c.snowfall ?? 0, c.snow_depth ?? 0]);
      }
    }
  } catch (e) { return j({ error: String(e.message || e) }, 502); }
  const res = j({ t: Date.now(), f: ['temp', 'code', 'cloud', 'precip', 'snowfall', 'snowdepth'], d: out, src: 'Open-Meteo.com (CC BY 4.0)' }, 200, 1800);
  waitUntil(cache.put(key, res.clone()));
  return res;
}
const j = (o, s = 200, age = 0) => new Response(JSON.stringify(o), { status: s, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': age ? `public, max-age=${age}` : 'no-store' } });
