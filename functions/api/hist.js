import { t2s } from '../_t2s.js';
import { PRE } from '../_histidx.js';
// GET /api/hist?lat=&lon=&r=20|50|150 → 周边的历史事件（维基数据 Wikidata，CC0）：战役 / 灾难 / 世界遗产 / 全国重点文物保护单位
// 由 Cloudflare 代查维基数据，国内用户也能用；坐标取整到 0.05° 后边缘缓存 7 天
// 返回 {e:[[lat,lon,year|null,cat,sitelinks,zh,en,es,descZh,descEn,descEs,qid],...]}
export async function onRequestGet({ request, waitUntil, env }) {
  const u = new URL(request.url);
  const lat = Math.round(+u.searchParams.get('lat') / 0.05) * 0.05, lon = Math.round(+u.searchParams.get('lon') / 0.05) * 0.05;
  const r = [20, 50, 150].includes(+u.searchParams.get('r')) ? +u.searchParams.get('r') : 50;
  if (!isFinite(lat) || !isFinite(lon) || Math.abs(lat) > 90 || Math.abs(lon) > 180) return j({ error: 'bad coords' }, 400);
  const key = new Request(`${u.origin}/api/hist?lat=${lat.toFixed(2)}&lon=${lon.toFixed(2)}&r=${r}&v=2`);
  if (r <= 50) { // 热门城市：直接用预生成的静态数据（全球 CDN，秒开）
    const f = x => (Math.round(x / 0.05) * 0.05).toFixed(2).replace(/^-0\.00$/, '0.00');
    let best = null, bd = 9;
    for (let i = -2; i <= 2; i++) for (let k = -2; k <= 2; k++) { const id = f(lat + i * 0.05) + '_' + f(lon + k * 0.05); const dd = i * i + k * k; if (PRE.has(id) && dd < bd) { bd = dd; best = id } }
    if (best && env && env.ASSETS) { try { const a = await env.ASSETS.fetch(new URL('/data/hist/' + best + '.json', u.origin)); if (a.ok) { const e = await a.json(); return j({ lat, lon, r, e, src: 'Wikidata (CC0)', pre: best }, 200, 604800) } } catch (_) {} }
  }
  const cache = caches.default; const hit = await cache.match(key); if (hit) return hit;
  const L = ['zh', 'zh-hans', 'zh-cn', 'en', 'es'].map((l, i) => `OPTIONAL{?e rdfs:label ?l${i} FILTER(lang(?l${i})='${l}')}`).join(' ') + ' ' +
    ['zh', 'zh-hans', 'en', 'es'].map((l, i) => `OPTIONAL{?e schema:description ?d${i} FILTER(lang(?d${i})='${l}')}`).join(' ');
  const q = `SELECT ?e ?c ?d ?sl ?cat ?l0 ?l1 ?l2 ?l3 ?l4 ?d0 ?d1 ?d2 ?d3 WHERE { SERVICE wikibase:around { ?e wdt:P625 ?c. bd:serviceParam wikibase:center "Point(${lon.toFixed(3)} ${lat.toFixed(3)})"^^geo:wktLiteral. bd:serviceParam wikibase:radius "${r}". }
 { VALUES ?t {wd:Q178561 wd:Q188055 wd:Q1261499 wd:Q645883} ?e wdt:P31 ?t. BIND("war" AS ?cat) } UNION { VALUES ?t {wd:Q7944 wd:Q8068 wd:Q7692360 wd:Q8070 wd:Q167903 wd:Q7884 wd:Q179057 wd:Q3839081} ?e wdt:P31 ?t. BIND("dis" AS ?cat) } UNION { VALUES ?h {wd:Q9259 wd:Q1188574} ?e wdt:P1435 ?h. BIND("her" AS ?cat) }
 OPTIONAL{?e wdt:P585 ?x1} OPTIONAL{?e wdt:P580 ?x2} OPTIONAL{?e wdt:P571 ?x3} BIND(COALESCE(?x1,?x2,?x3) AS ?d) ?e wikibase:sitelinks ?sl. ${L} } LIMIT 500`;
  let e = [];
  try {
    const res = await fetch('https://query.wikidata.org/sparql?format=json&query=' + encodeURIComponent(q), { headers: { Accept: 'application/sparql-results+json', 'User-Agent': 'BruceToolsCivGlobe/1.0 (https://brucetools.com/map/world/)' } });
    if (!res.ok) throw new Error('upstream ' + res.status);
    const d = await res.json(); const seen = {};
    const yr = s => { const m = /^(-?)0*(\d+)-/.exec(s || ''); return m ? (m[1] ? -1 : 1) * +m[2] : null };
    const cut = s => s && s.length > 120 ? s.slice(0, 118) + '…' : (s || '');
    for (const b of d.results.bindings) {
      const v = k => b[k] ? b[k].value : ''; const id = v('e').split('/').pop(); if (seen[id]) continue;
      const m = /Point\(([-\d.eE]+) ([-\d.eE]+)\)/.exec(v('c')); if (!m) continue; const y = yr(v('d')); if (v('cat') !== 'her' && y == null) continue; seen[id] = 1;
      e.push([+(+m[2]).toFixed(4), +(+m[1]).toFixed(4), y, v('cat'), +v('sl') || 0, t2s(v('l1') || v('l2') || v('l0')), v('l3'), v('l4'), cut(t2s(v('d1') || v('d0'))), cut(v('d2')), cut(v('d3')), id]);
    }
  } catch (err) { return j({ error: String(err.message || err) }, 502); }
  const out = j({ lat, lon, r, e, src: 'Wikidata (CC0)' }, 200, 604800);
  waitUntil(cache.put(key, out.clone())); return out;
}
const j = (o, s = 200, age = 0) => new Response(JSON.stringify(o), { status: s, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': age ? `public, max-age=${age}` : 'no-store', 'access-control-allow-origin': '*' } });
