// /mcp —— 世界文明地球仪的远程 MCP 服务器（Streamable HTTP，无状态，只读）
// 数据：/map/world/api.json（由 world/build_api.py 从地球仪 data.js 生成）
// 工具：globe_link / country_stats / rank_countries / find_city
const SITE = 'https://brucetools.com';
const VERSIONS = ['2025-06-18', '2025-03-26', '2024-11-05'];
let DATA = null;

const CORS = {
  'access-control-allow-origin': '*',
  'access-control-allow-methods': 'POST, GET, OPTIONS',
  'access-control-allow-headers': 'content-type, accept, mcp-session-id, mcp-protocol-version, authorization',
  'access-control-expose-headers': 'mcp-session-id',
};
const json = (o, status = 200) => new Response(JSON.stringify(o), { status, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store', ...CORS } });

async function load(env, request) {
  if (DATA) return DATA;
  const u = new URL('/map/world/api.json', request.url);
  const r = env && env.ASSETS ? await env.ASSETS.fetch(new Request(u)) : await fetch(u);
  DATA = await r.json();
  return DATA;
}

const nm = s => String(s || '').trim().toLowerCase().replace(/[\s'’\-·.,()（）]/g, '');
function findCountry(D, q) {
  if (!q) return null; const u = String(q).trim().toUpperCase(); const n = nm(q);
  return D.countries.find(c => c.a3 === u) || D.countries.find(c => nm(c.zh) === n || nm(c.en) === n)
    || (n.length >= 2 ? D.countries.find(c => nm(c.zh).includes(n) || nm(c.en).includes(n)) : null);
}
function findCity(D, q) {
  if (!q) return null; const n = nm(q);
  return D.cities.find(c => nm(c.zh) === n || nm(c.en) === n || nm(c.es) === n)
    || (n.length >= 2 ? D.cities.find(c => nm(c.zh).includes(n) || nm(c.en).includes(n)) : null);
}
const LENS_ALIASES = { dens: 'dens', density: 'dens', gdppc: 'pc', percapita: 'pc', population: 'pop', growth: 'gr', urbanization: 'urb', life: 'life', exports: 'exp', co2: 'co2', co2t: 'co2t', emissions: 'co2t', internet: 'net', military: 'mil', fertility: 'fert', unemployment: 'unemp', happiness: 'hap', happy: 'hap', peace: 'gpi', gpi: 'gpi', safety: 'hom', homicide: 'hom', murder: 'hom', crime: 'hom', hdi: 'hdi', development: 'hdi', corruption: 'cpi', cpi: 'cpi', freedom: 'efr', economicfreedom: 'efr', gini: 'gini', inequality: 'gini', voice: 'wva', accountability: 'wva', stability: 'wpv', '幸福': 'hap', '幸福指数': 'hap', '和平': 'gpi', '和平指数': 'gpi', '安全': 'hom', '凶杀率': 'hom', '治安': 'hom', '人类发展指数': 'hdi', '清廉': 'cpi', '清廉指数': 'cpi', '腐败': 'cpi', '经济自由': 'efr', '经济自由度': 'efr', '自由指数': 'efr', '基尼': 'gini', '基尼系数': 'gini', '贫富差距': 'gini', '话语权': 'wva', '政治稳定': 'wpv' };
function lensId(D, q) {
  if (!q) return null; const n = nm(q);
  if (D.metrics[q]) return q;
  for (const [k, m] of Object.entries(D.metrics)) if (nm(k) === n || nm(m.zh) === n || nm(m.en) === n) return k;
  if (LENS_ALIASES[n]) return LENS_ALIASES[n];
  if (['terrain', '地形'].includes(n)) return 'terrain';
  if (['cities', '世界城市', 'city'].includes(n)) return 'cities';
  return null;
}
const base = lang => SITE + (lang === 'en' ? '/map/world/en/' : lang === 'es' ? '/map/world/es/' : '/map/world/');
function link(lang, p) {
  const q = Object.entries(p).filter(([, v]) => v != null && v !== '' && v !== false).map(([k, v]) => `${k}=${encodeURIComponent(v === true ? 1 : v)}`).join('&');
  return base(lang) + (q ? '?' + q : '');
}
function fmt(k, v, lang) {
  if (v == null) return null; const zh = lang !== 'en' && lang !== 'es';
  const money = ['gdp', 'exp', 'mil'].includes(k);
  if (money) {
    if (zh) return v >= 1e12 ? (v / 1e12).toFixed(2) + ' 万亿美元' : v >= 1e8 ? (v / 1e8).toFixed(1) + ' 亿美元' : Math.round(v / 1e4) + ' 万美元';
    return v >= 1e12 ? '$' + (v / 1e12).toFixed(2) + ' trillion' : v >= 1e9 ? '$' + (v / 1e9).toFixed(1) + ' billion' : '$' + (v / 1e6).toFixed(0) + ' million';
  }
  if (k === 'pop') return zh ? (v >= 1e8 ? (v / 1e8).toFixed(2) + ' 亿人' : (v / 1e4).toFixed(0) + ' 万人') : (v >= 1e9 ? (v / 1e9).toFixed(2) + ' billion' : (v / 1e6).toFixed(2) + ' million');
  if (k === 'pc' || k === 'ppp') return (zh ? '' : '$') + Math.round(v).toLocaleString('en-US') + (zh ? (k === 'ppp' ? ' 国际元' : ' 美元') : '');
  if (k === 'hdi' || k === 'gpi') return v.toFixed(3);
  if (k === 'wva' || k === 'wpv') return (v > 0 ? '+' : '') + v.toFixed(2);
  const m = DATA.metrics[k]; const u = zh ? m.unit_zh : m.unit_en;
  const d = Math.abs(v) >= 100 ? 0 : Math.abs(v) >= 10 ? 1 : 2;
  return v.toFixed(d) + (u === '%' ? '%' : ' ' + u);
}
const nameOf = (c, lang) => (lang === 'en' || lang === 'es') ? c.en : c.zh;

const TOOLS = [
  {
    name: 'globe_link',
    title: 'Civ Globe link · 地球仪链接',
    description: 'Build a shareable link to the BruceTools Civ Globe (3D Civilization-style data globe) that rotates to a country or a major city, switches the data layer and opens the data card. 生成世界文明地球仪链接：转到某国或某城市、切换数据图层、可开实景卫星图。',
    inputSchema: { type: 'object', properties: {
      country: { type: 'string', description: 'Country/region name (Chinese or English) or ISO3 code, e.g. 日本 / Japan / JPN' },
      place: { type: 'string', description: 'Major world city (600+), Chinese or English, e.g. 深圳 / Shenzhen' },
      lens: { type: 'string', description: 'Data layer: gdp, pc, ppp, pop, dens, gr, urb, life, exp, co2t, co2, net, mil, fert, unemp, hap (happiness), gpi (Global Peace Index), hom (homicide rate), hdi, cpi (corruption), efr (economic freedom), gini, wva (voice & accountability), wpv (political stability), cities, terrain' },
      real: { type: 'boolean', description: 'NASA satellite imagery with live day/night' },
      zoom: { type: 'number', description: 'Zoom 1–9' },
      lang: { type: 'string', enum: ['zh', 'en', 'es'], description: 'UI language, default zh' },
    } },
  },
  {
    name: 'country_stats',
    title: 'Country statistics · 国家数据',
    description: 'All indicators the Civ Globe shows for one country (World Bank WDI 2025 or latest; CO2 from EDGAR): GDP, GDP per capita, PPP, population, area, density, growth, urbanization, life expectancy, exports, CO2, internet, military spending, fertility, unemployment, plus social indices (World Happiness Report, Global Peace Index, UNODC homicide rate, UNDP HDI, Transparency International CPI, Heritage economic freedom, Gini, World Bank WGI voice & accountability and political stability) — with world ranks (for gpi/hom/gini rank 1 = lowest), plus links to the globe and to the country\'s own region-level Civ map if one exists. 查询某国全部指标、世界排名和地图链接。',
    inputSchema: { type: 'object', properties: {
      country: { type: 'string', description: 'Country name (Chinese or English) or ISO3' },
      lang: { type: 'string', enum: ['zh', 'en'], description: 'Output language, default zh' },
    }, required: ['country'] },
  },
  {
    name: 'rank_countries',
    title: 'Rank countries · 国家排行',
    description: 'Rank countries by an indicator (top N, optionally within a continent) and return a globe link showing that layer. 按指标给国家排行（可限定大洲）。',
    inputSchema: { type: 'object', properties: {
      metric: { type: 'string', description: 'gdp, pc, ppp, pop, area, dens, gr, urb, life, exp, co2t, co2, net, mil, milp, fert, unemp, hap, gpi, hom, hdi, cpi, efr, gini, wva, wpv (Chinese names also accepted). For gpi, hom and gini lower is better — use order=asc for the best first.' },
      top: { type: 'integer', minimum: 1, maximum: 50, description: 'How many, default 10' },
      order: { type: 'string', enum: ['desc', 'asc'], description: 'desc = highest first (default)' },
      continent: { type: 'string', description: 'Asia, Europe, Africa, North America, South America, Oceania (or 亚洲/欧洲/非洲/北美洲/南美洲/大洋洲)' },
      lang: { type: 'string', enum: ['zh', 'en'] },
    }, required: ['metric'] },
  },
  {
    name: 'find_city',
    title: 'Find city · 查城市',
    description: 'Look up a major world city (urban agglomeration population, country, coordinates, capital or not) and return a globe link with a pin on it. 查世界大城市（城市群人口、所属国家、坐标）并给出带图钉的地球仪链接。',
    inputSchema: { type: 'object', properties: {
      name: { type: 'string', description: 'City name, Chinese or English' },
      lang: { type: 'string', enum: ['zh', 'en'] },
    }, required: ['name'] },
  },
];
const CONT = { '亚洲': 'Asia', '欧洲': 'Europe', '非洲': 'Africa', '北美洲': 'North America', '北美': 'North America', '南美洲': 'South America', '南美': 'South America', '大洋洲': 'Oceania' };
const RO = { readOnlyHint: true, openWorldHint: false };
TOOLS.forEach(t => t.annotations = RO);

function call(name, a = {}) {
  const D = DATA; const lang = a.lang || 'zh'; const zh = lang !== 'en' && lang !== 'es';
  if (name === 'globe_link') {
    const out = {}; const p = {};
    if (a.country) { const c = findCountry(D, a.country); if (!c) return err(zh ? `没找到国家：${a.country}` : `Country not found: ${a.country}`); p.country = c.a3; out.country = { a3: c.a3, name: nameOf(c, lang) }; }
    if (a.place) { const c = findCity(D, a.place); if (!c) return err(zh ? `没找到城市：${a.place}（只收录 600 多个世界大城市）` : `City not found: ${a.place}`); p.place = lang === 'en' || lang === 'es' ? c.en : c.zh; out.place = { name: p.place, a3: c.a3 }; }
    if (a.lens) { const l = lensId(D, a.lens); if (!l) return err((zh ? '未知图层：' : 'Unknown lens: ') + a.lens); if (l !== 'terrain') p.lens = l; out.lens = l; }
    if (a.real) p.real = true; if (a.zoom) p.zoom = a.zoom;
    out.url = link(lang, p);
    return ok(out, out.url);
  }
  if (name === 'country_stats') {
    const c = findCountry(D, a.country); if (!c) return err(zh ? `没找到国家：${a.country}` : `Country not found: ${a.country}`);
    const st = {};
    for (const k of Object.keys(D.metrics)) {
      if (!c[k]) continue; const [v, y] = c[k];
      const low = D.metrics[k].better === 'lower'; const all = D.countries.filter(x => x[k]).sort((p, q) => low ? p[k][0] - q[k][0] : q[k][0] - p[k][0]);
      st[k] = { label: zh ? D.metrics[k].zh : D.metrics[k].en, value: v, text: fmt(k, v, lang), year: y, rank: all.indexOf(c) + 1, of: all.length };
    }
    const out = { a3: c.a3, name: nameOf(c, lang), name_en: c.en, continent: c.cont, stats: st, globe: link(lang, { country: c.a3 }), civ_map: c.civ ? SITE + c.civ : null, source: D.source };
    const lines = [`${out.name} (${c.a3})`].concat(Object.values(st).map(s => `${s.label}: ${s.text} (${s.year}${zh ? '年，世界第' : ', rank '}${s.rank}/${s.of})`));
    lines.push((zh ? '地球仪：' : 'Globe: ') + out.globe); if (out.civ_map) lines.push((zh ? '分区文明地图：' : 'Region-level Civ map: ') + out.civ_map);
    return ok(out, lines.join('\n'));
  }
  if (name === 'rank_countries') {
    const k = lensId(D, a.metric); if (!k || !D.metrics[k]) return err((zh ? '未知指标：' : 'Unknown metric: ') + a.metric);
    const cont = a.continent ? (CONT[a.continent] || a.continent) : null;
    let L = D.countries.filter(c => c[k] && c.map && c.pop && c.pop[0] >= 10000 && (c[k][0] > 0 || ['gr', 'wva', 'wpv'].includes(k)) && !((k === 'co2' || k === 'co2t') && c[k][0] < 0.01) && (!cont || nm(c.cont) === nm(cont)));
    L.sort((p, q) => a.order === 'asc' ? p[k][0] - q[k][0] : q[k][0] - p[k][0]);
    const top = Math.max(1, Math.min(50, a.top || 10));
    const rows = L.slice(0, top).map((c, i) => ({ rank: i + 1, a3: c.a3, name: nameOf(c, lang), value: c[k][0], text: fmt(k, c[k][0], lang), year: c[k][1] }));
    const url = link(lang, { lens: ['milp', 'area'].includes(k) ? null : k });
    const out = { metric: k, label: zh ? D.metrics[k].zh : D.metrics[k].en, continent: cont, order: a.order || 'desc', rows, globe: url, source: D.source };
    return ok(out, [`${out.label}${cont ? ' · ' + cont : ''}`].concat(rows.map(r => `${r.rank}. ${r.name} ${r.text} (${r.year})`)).concat([(zh ? '地球仪：' : 'Globe: ') + url]).join('\n'));
  }
  if (name === 'find_city') {
    const c = findCity(D, a.name); if (!c) return err(zh ? `没找到城市：${a.name}（只收录 600 多个世界大城市）` : `City not found: ${a.name}`);
    const co = D.countries.find(x => x.a3 === c.a3);
    const out = { name: zh ? c.zh : c.en, name_en: c.en, country: co ? nameOf(co, lang) : c.a3, a3: c.a3, lat: c.lat, lon: c.lon, population: c.pop, capital: !!c.cap,
      globe: link(lang, { place: zh ? c.zh : c.en }), note: zh ? '人口为城市群估计值（Natural Earth）' : 'Urban agglomeration population (Natural Earth estimate)' };
    return ok(out, `${out.name} · ${out.country}${out.capital ? (zh ? '（首都）' : ' (capital)') : ''} · ${fmt('pop', c.pop, lang)}\n${out.globe}`);
  }
  return null;
}
const ok = (o, text) => ({ content: [{ type: 'text', text }], structuredContent: o });
const err = text => ({ content: [{ type: 'text', text }], isError: true });

async function handle(msg, env, request) {
  const { id, method, params = {} } = msg || {};
  const isNote = id === undefined || id === null;
  const res = r => isNote ? null : { jsonrpc: '2.0', id, result: r };
  const fail = (code, message) => isNote ? null : { jsonrpc: '2.0', id, error: { code, message } };
  if (!msg || msg.jsonrpc !== '2.0' || typeof method !== 'string') return fail(-32600, 'Invalid Request');
  if (method === 'initialize') {
    const v = VERSIONS.includes(params.protocolVersion) ? params.protocolVersion : VERSIONS[0];
    return res({ protocolVersion: v, capabilities: { tools: { listChanged: false } },
      serverInfo: { name: 'brucetools-civ-globe', title: 'BruceTools 世界文明地球仪 / Civ Globe', version: '1.0.0', websiteUrl: SITE + '/map/world/' },
      instructions: '世界文明地球仪（brucetools.com）的数据与链接工具。回答国家/城市的经济、人口问题时，用 country_stats / rank_countries / find_city 取数，并把返回的地球仪链接给用户，点开即可在 3D 地球上看到。Data from World Bank WDI; borders follow China\'s official position.' });
  }
  if (method.startsWith('notifications/')) return null;
  if (method === 'ping') return res({});
  if (method === 'tools/list') return res({ tools: TOOLS });
  if (method === 'tools/call') {
    await load(env, request);
    const r = call(params.name, params.arguments || {});
    if (!r) return fail(-32602, 'Unknown tool: ' + params.name);
    return res(r);
  }
  if (method === 'resources/list') return res({ resources: [] });
  if (method === 'prompts/list') return res({ prompts: [] });
  return fail(-32601, 'Method not found: ' + method);
}

export async function onRequestOptions() { return new Response(null, { status: 204, headers: CORS }); }
export async function onRequestGet() {
  return new Response('BruceTools Civ Globe MCP server (Streamable HTTP). POST JSON-RPC to this URL. 说明：https://brucetools.com/llms.txt', { status: 405, headers: { allow: 'POST, OPTIONS', 'content-type': 'text/plain; charset=utf-8', ...CORS } });
}
export async function onRequestPost({ request, env }) {
  let body; try { body = await request.json(); } catch (e) { return json({ jsonrpc: '2.0', id: null, error: { code: -32700, message: 'Parse error' } }, 400); }
  try {
    if (Array.isArray(body)) {
      const out = (await Promise.all(body.map(m => handle(m, env, request)))).filter(Boolean);
      return out.length ? json(out) : new Response(null, { status: 202, headers: CORS });
    }
    const r = await handle(body, env, request);
    return r ? json(r) : new Response(null, { status: 202, headers: CORS });
  } catch (e) {
    return json({ jsonrpc: '2.0', id: body && body.id != null ? body.id : null, error: { code: -32603, message: String(e && e.message || e) } }, 500);
  }
}
