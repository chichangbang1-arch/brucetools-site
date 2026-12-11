#!/usr/bin/env python3
"""生成 pdf/sw.js（PDF 工具箱的离线缓存清单）。

pdf/ 下任何文件改动后都要重新运行：python3 scripts/build_pdf_sw.py
清单里带每个文件内容的总哈希，哈希变了浏览器才会更新离线缓存。
"""
import hashlib, json, pathlib
root = pathlib.Path(__file__).resolve().parent.parent
pdf = root / 'pdf'
files = sorted(p for p in pdf.rglob('*') if p.is_file() and p.name not in ('sw.js',) and not p.name.startswith('.')
               and 'LICENSE' not in p.name and p.suffix != '.exe')
extra = ['assets/brand.css', 'assets/whale.png', 'assets/logo-header.webp', 'assets/logo-mark.png', 'assets/favicon.ico', 'assets/favicon-32.png']
h = hashlib.sha256()
urls = ['/pdf/']
for p in files:
    h.update(p.relative_to(root).as_posix().encode()); h.update(p.read_bytes())
    if p.name != 'index.html': urls.append('/' + p.relative_to(root).as_posix())
for e in extra:
    h.update(e.encode()); h.update((root / e).read_bytes()); urls.append('/' + e)
version = h.hexdigest()[:12]
sw = '''// 由 scripts/build_pdf_sw.py 生成，不要手改。
// 作用：把 PDF 工具箱的全部文件缓存到本机，之后断网也能打开和使用。
const VERSION = %s;
const CACHE = 'bw-pdf-' + VERSION;
const FILES = %s;

self.addEventListener('install', (event) => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    // 分批下载，个别文件失败不影响其它文件
    for (let i = 0; i < FILES.length; i += 12) {
      await Promise.all(FILES.slice(i, i + 12).map((u) => cache.add(new Request(u, { cache: 'reload' })).catch(() => {})));
    }
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    for (const key of await caches.keys()) if (key.startsWith('bw-pdf-') && key !== CACHE) await caches.delete(key);
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  const url = new URL(req.url);
  if (req.method !== 'GET' || url.origin !== location.origin) return;
  if (!url.pathname.startsWith('/pdf/') && !FILES.includes(url.pathname)) return;
  event.respondWith((async () => {
    const cache = await caches.open(CACHE);
    const key = url.pathname.startsWith('/pdf/') && req.mode === 'navigate' ? '/pdf/' : url.pathname;
    const hit = await cache.match(key);
    if (hit) return hit;
    try {
      const res = await fetch(req);
      if (res.ok) cache.put(key, res.clone());
      return res;
    } catch (e) {
      return new Response('离线状态下这个文件还没有缓存，请联网后再试一次。', { status: 503, headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
    }
  })());
});
''' % (json.dumps(version), json.dumps(urls, ensure_ascii=False, indent=0))
(pdf / 'sw.js').write_text(sw, encoding='utf-8')
print(f'pdf/sw.js: {len(urls)} files, version {version}')
