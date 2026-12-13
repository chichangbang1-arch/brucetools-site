#!/usr/bin/env python3
"""去掉地图城市页里重复的排名。

只有一级行政区的国家（如危地马拉），模板会写成
「在危地马拉 22 个省中排第 10 名，危地马拉第 10 名」——第二句和第一句完全一样。
本脚本删除「，<同一国家>第 <同一名次> 名」这段重复，其余内容不动。可重复运行。
中国这类两级的页面（「在全国 338 个城市中排第 10 名，湖北第 1 名」）不受影响。
用法：python3 scripts/fix_city_rank.py
"""
import pathlib, re
ROOT = pathlib.Path(__file__).resolve().parent.parent / 'map'
PAT = re.compile(r'(在(?P<a>[^\s<>"，。；]{1,20}) [\d,]+ 个[^\s<>"，。；]{1,6}中排第 (?P<k>\d+) 名)，(?P=a)第 (?P=k) 名')
files = changed = hits = 0
for f in ROOT.rglob('index.html'):
    files += 1
    s = f.read_text(encoding='utf-8')
    t, n = PAT.subn(r'\1', s)
    if n:
        f.write_text(t, encoding='utf-8'); changed += 1; hits += n
print(f'扫描 {files} 个页面，修改 {changed} 个，去掉重复 {hits} 处')
