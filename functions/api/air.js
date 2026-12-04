// GET /api/air?p=lat,lon;...  → 实时空气质量（Open-Meteo Air Quality, CAMS, CC BY 4.0），边缘缓存 30 分钟
export async function onRequestGet({ request, waitUntil }) {
  const u = new URL(request.url);
  const raw = (u.searchParams.get('p') || '').split(';').filter(Boolean);
  if (!raw.length || raw.length > 220) return j({ error: 'bad points' }, 400);
  const pts = [];
  for (const s of raw) {
    const [a, b] = s.split(',').map(Number);
    if (!isFinite(a) || !isFinite(b) || Math.abs(a) > 90 || Math.abs(b) > 180) return j({ error: 'bad point' }, 400);
    pts.push([Math.round(a * 4) / 4, Math.round(b * 4) / 4]);
  }
  const key = new Request(u.origin + '/api/air?p=' + pts.map(p => p.join(',')).join(';'));
  const cache = caches.default; const hit = await cache.match(key); if (hit) return hit;
  const out = [];
  try {
    for (let i = 0; i < pts.length; i += 100) {
      const ch = pts.slice(i, i + 100);
      const api = 'https://air-quality-api.open-meteo.com/v1/air-quality?latitude=' + ch.map(p => p[0]).join(',') + '&longitude=' + ch.map(p => p[1]).join(',') +
        '&current=us_aqi,pm2_5,pm10,ozone,nitrogen_dioxide&timezone=GMT';
      let r = await fetch(api, { cf: { cacheTtl: 900 } });
      if (!r.ok) { await new Promise(z => setTimeout(z, 1200)); r = await fetch(api, { cf: { cacheTtl: 900 } }); }
      if (!r.ok) throw new Error('upstream ' + r.status);
      let d = await r.json(); if (!Array.isArray(d)) d = [d];
      for (const x of d) { const c = x.current || {}; out.push([c.us_aqi ?? null, c.pm2_5 ?? null, c.pm10 ?? null, c.ozone ?? null, c.nitrogen_dioxide ?? null]); }
    }
  } catch (e) { return j({ error: String(e.message || e) }, 502); }
  const res = j({ t: Date.now(), f: ['us_aqi', 'pm2_5', 'pm10', 'o3', 'no2'], d: out, src: 'Open-Meteo.com / CAMS (CC BY 4.0)' }, 200, 1800);
  waitUntil(cache.put(key, res.clone())); return res;
}
const j = (o, s = 200, age = 0) => new Response(JSON.stringify(o), { status: s, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': age ? `public, max-age=${age}` : 'no-store' } });
