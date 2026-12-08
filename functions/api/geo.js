// GET /api/geo?q=地名&l=zh|en|es → 地名搜索（OpenStreetMap Nominatim，经 Cloudflare 代理并缓存 30 天）
// 返回 {r:[[名称, 纬度, 经度, 类型, 所属地区], ...]}，最多 6 条
export async function onRequestGet({ request, waitUntil }) {
  const u = new URL(request.url), q = (u.searchParams.get('q') || '').trim().slice(0, 80), l = ['zh', 'en', 'es'].includes(u.searchParams.get('l')) ? u.searchParams.get('l') : 'zh';
  if (q.length < 2) return j({ r: [] });
  const key = new Request(`${u.origin}/api/geo?q=${encodeURIComponent(q.toLowerCase())}&l=${l}&v=2`);
  const cache = caches.default; const hit = await cache.match(key); if (hit) return hit;
  try {
    const res = await fetch('https://nominatim.openstreetmap.org/search?format=jsonv2&limit=6&addressdetails=0&q=' + encodeURIComponent(q),
      { headers: { 'User-Agent': 'BruceToolsCivGlobe/1.0 (https://brucetools.com/map/world/)', 'Accept-Language': l === 'zh' ? 'zh-CN,zh,en' : l + ',en' } });
    if (!res.ok) throw new Error('upstream ' + res.status);
    const d = await res.json();
    const r = d.map(x => { const parts = String(x.display_name || '').split(',').map(s => s.trim().split(';')[0]).filter(s => s && !/^[\d\s-]+$/.test(s)); return [parts[0], +(+x.lat).toFixed(4), +(+x.lon).toFixed(4), x.addresstype || x.type || '', parts.slice(1).slice(-2).join(' · ')] });
    const out = j({ r }, 200, 2592000); waitUntil(cache.put(key, out.clone())); return out;
  } catch (e) { return j({ r: [], error: String(e.message || e) }, 502) }
}
const j = (o, s = 200, age = 0) => new Response(JSON.stringify(o), { status: s, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': age ? `public, max-age=${age}` : 'no-store' } });
