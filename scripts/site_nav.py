#!/usr/bin/env python3
"""全站工具导航：在各工具页 Logo 那一行下面加一条统一的工具条，页尾加「其他工具」一行。

用法（仓库根目录）：python3 scripts/site_nav.py
可重复运行：用 <!--bt-topbar--> / <!--bt-more--> 标记替换，不会重复插入。
新增工具：在 TOOLS 里加一项，加进 PAGES，再运行一次（教程页由 build_guides.py 调用本模块）。
"""
import pathlib, re

ROOT = pathlib.Path(__file__).resolve().parent.parent

# (路径, 导航短名, 全称)
TOOLS = [
    ("/bluewhale/", "视频下载", "蓝鲸视频下载器"),
    ("/pdf/", "PDF 工具箱", "蓝鲸 PDF 工具箱"),
    ("/video/", "视频压缩", "蓝鲸在线视频工具"),
    ("/cutout/", "AI 工具箱", "蓝鲸 AI 工具箱"),
    ("/radar/", "选题雷达", "蓝鲸选题雷达"),
    ("/wubi/", "五笔", "蓝鲸五笔"),
    ("/tax/", "西班牙报税", "西班牙报税助手"),
    ("/maps/", "文明地图", "文明地图"),
]

def topbar(current: str) -> str:
    links = []
    for path, short, _ in TOOLS:
        cur = ' aria-current="page"' if current.startswith(path) else ''
        links.append(f'<a href="{path}"{cur}>{short}</a>')
    cur = ' aria-current="page"' if current.startswith('/guide/') else ''
    links.append(f'<a href="/guide/"{cur}>教程</a>')
    return ('<!--bt-topbar--><div class="bt-topbar"><nav class="wrap" aria-label="全部工具">'
            f'<a class="bt-all" href="/#tools">全部工具</a>{"".join(links)}</nav></div><!--/bt-topbar-->')

def more(current: str) -> str:
    items = [f'<a href="{p}">{full}</a>' for p, _, full in TOOLS if not current.startswith(p)]
    return ('<!--bt-more--><p class="bt-more">其他工具：' + ' · '.join(items) + '</p>'
            '<p class="bt-more"><a href="/privacy/">隐私政策</a></p><!--/bt-more-->')

def apply(html: str, current: str, with_topbar: bool = True) -> str:
    # 顶部工具条：放在 <body ...> 之后（已存在则替换）
    if with_topbar:
        if '<!--bt-topbar-->' in html:
            html = re.sub(r'<!--bt-topbar-->.*?<!--/bt-topbar-->', topbar(current), html, flags=re.S)
        else:
            # 放在页面原有主导航（Logo 那一行）下面
            html = re.sub(r'(<body.*?<nav [^>]*aria-label="主导航".*?</nav>)', lambda m: m.group(1) + topbar(current), html, count=1, flags=re.S)
    # 页尾「其他工具」：放在页尾品牌标志之后
    if '<!--bt-more-->' in html:
        html = re.sub(r'<!--bt-more-->.*?<!--/bt-more-->', more(current), html, flags=re.S)
    else:
        html = re.sub(r'(<footer.*?class="wordmark footer-brand".*?</a>)', lambda m: m.group(1) + more(current), html, count=1, flags=re.S)
    return html

# 独立页面：路径 -> 是否加顶部工具条（文明地图入口页已有完整主导航，只加页尾）
PAGES = {"/bluewhale/": True, "/radar/": True, "/cutout/": True, "/wubi/": True, "/pdf/": True, "/video/": True, "/tax/": True, "/maps/": False}

def main():
    for path, bar in PAGES.items():
        f = ROOT / path.strip('/') / 'index.html'
        s = f.read_text(encoding='utf-8')
        # 去掉旧的零散「同系列工具」链接，统一由 bt-more 提供
        s = re.sub(r'\s*<p>同系列工具：[^\n]*?</p>', '', s)
        s = re.sub(r' · 同系列工具：<a href="/bluewhale/">蓝鲸视频下载器</a>', '', s)
        t = apply(s, path, bar)
        if t != s:
            f.write_text(t, encoding='utf-8'); print('更新', path)

if __name__ == '__main__':
    main()
