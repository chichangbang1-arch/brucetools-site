// POST /api/wdpop  body: Q1490,Q60,...（最多 800 个）→ {Qxxx:[人口, 日期]}：取维基数据 P1082（人口）最新一条（非弃用）。用于刷新地球仪城市人口。
export async function onRequestPost({ request }) {
  const ids = (await request.text()).split(/[,\s]+/).filter(x => /^Q\d+$/.test(x)).slice(0, 800);
  if (!ids.length) return j({});
  const q = `SELECT ?i ?pop ?t WHERE { VALUES ?i { ${ids.map(x => 'wd:' + x).join(' ')} } ?i p:P1082 ?s. ?s ps:P1082 ?pop. OPTIONAL{?s pq:P585 ?t} ?s wikibase:rank ?r FILTER(?r!=wikibase:DeprecatedRank) }`;
  const r = await fetch('https://query.wikidata.org/sparql', { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded', Accept: 'application/sparql-results+json', 'User-Agent': 'BruceToolsCivGlobe/1.0 (https://brucetools.com/map/world/)' }, body: 'query=' + encodeURIComponent(q) });
  if (!r.ok) return j({ error: 'upstream ' + r.status }, 502);
  const d = await r.json(), m = {};
  for (const b of d.results.bindings) { const i = b.i.value.split('/').pop(), p = +b.pop.value, t = b.t ? b.t.value.slice(0, 10) : ''; if (!m[i] || t > m[i][1]) m[i] = [p, t] }
  return j(m);
}
const j = (o, s = 200) => new Response(JSON.stringify(o), { status: s, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' } });
