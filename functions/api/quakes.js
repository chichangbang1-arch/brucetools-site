// GET /api/quakes → 最近 7 天 M2.5+ 地震（USGS 公开数据，公有领域），边缘缓存 10 分钟；精简为 [lon,lat,mag,timeMs,depthKm,place]
export async function onRequestGet({ request, waitUntil }) {
  const u = new URL(request.url); const key = new Request(u.origin + '/api/quakes');
  const cache = caches.default; const hit = await cache.match(key); if (hit) return hit;
  let q = [];
  try {
    const r = await fetch('https://earthquake.usgs.gov/earthquakes/feed/v1.0/summary/2.5_week.geojson', { cf: { cacheTtl: 300 } });
    if (!r.ok) throw new Error('upstream ' + r.status);
    const d = await r.json();
    q = (d.features || []).map(f => { const c = f.geometry.coordinates, p = f.properties; return [+c[0].toFixed(3), +c[1].toFixed(3), p.mag, p.time, Math.round(c[2]), p.place || '']; });
  } catch (e) { return j({ error: String(e.message || e) }, 502); }
  const res = j({ t: Date.now(), q, src: 'USGS Earthquake Hazards Program' }, 200, 600);
  waitUntil(cache.put(key, res.clone())); return res;
}
const j = (o, s = 200, age = 0) => new Response(JSON.stringify(o), { status: s, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': age ? `public, max-age=${age}` : 'no-store' } });
