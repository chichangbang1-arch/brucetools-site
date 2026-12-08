// GET /api/indexnow → 把 sitemap.xml 里的全部网址提交给 IndexNow（必应、Yandex 等共享）。
// 只会提交本站 sitemap 里的网址，参数无效；同一边缘节点 6 小时内只提交一次。
const KEY = '101817567b477103b4822d80ffc4134e';
export async function onRequestGet({ request }) {
  const u = new URL(request.url), cache = caches.default, ck = new Request(u.origin + '/api/indexnow?done=1');
  const hit = u.searchParams.get('force') ? null : await cache.match(ck); if (hit) return new Response('already submitted recently\n' + await hit.text(), { status: 200 });
  const sm = await (await fetch(u.origin + '/sitemap.xml')).text();
  const urls = [...sm.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m => m[1]).filter(x => x.startsWith('https://brucetools.com/'));
  const out = [];
  for (let i = 0; i < urls.length; i += 2000) {
    const r = await fetch((u.searchParams.get('ep') === 'yandex' ? 'https://yandex.com/indexnow' : 'https://www.bing.com/indexnow'), { method: 'POST', headers: { 'content-type': 'application/json; charset=utf-8' },
      body: JSON.stringify({ host: 'brucetools.com', key: KEY, keyLocation: 'https://brucetools.com/' + KEY + '.txt', urlList: urls.slice(i, i + 2000) }) });
    out.push(r.status + ' ' + (await r.text()).slice(0, 200));
  }
  const msg = 'urls ' + urls.length + ' → ' + out.join(' | ');
  if (out.every(x => /^20[02]/.test(x))) await cache.put(ck, new Response(msg, { headers: { 'cache-control': 'max-age=21600' } }));
  return new Response(msg, { status: 200 });
}
