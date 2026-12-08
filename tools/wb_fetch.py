#!/usr/bin/env python3
"""每月由 GitHub Actions 运行：从世界银行 API 拉取地球仪用到的指标，写入 _data/wb/（只是数据快照，网站不直接用）。
云端的月度更新任务读取这些快照，和现有数据比较；有新年份或修订才重建地球仪。"""
import json, os, time, urllib.request, csv, datetime
OUT = os.path.join(os.path.dirname(__file__), '..', '_data', 'wb'); os.makedirs(OUT, exist_ok=True)
def get(code, date):
    rows, page = [], 1
    while True:
        url = f'https://api.worldbank.org/v2/country/all/indicator/{code}?format=json&per_page=20000&date={date}&page={page}'
        for t in range(4):
            try:
                with urllib.request.urlopen(urllib.request.Request(url, headers={'User-Agent': 'brucetools-wb-fetch'}), timeout=120) as r: d = json.load(r); break
            except Exception as e:
                if t == 3: raise
                time.sleep(10 * (t + 1))
        meta, data = d[0], d[1] or []
        rows += [x for x in data if x.get('value') is not None and x.get('countryiso3code')]
        if page >= meta.get('pages', 1): return rows, meta.get('lastupdated')
        page += 1
def latest(rows):
    m = {}
    for x in rows:
        a, y = x['countryiso3code'], int(x['date'])
        if a not in m or y > m[a][0]: m[a] = [y, x['value']]
    return m
Y = datetime.date.today().year
WB = {'pop': 'SP.POP.TOTL', 'gdp': 'NY.GDP.MKTP.CD', 'ppp': 'NY.GDP.PCAP.PP.CD', 'area': 'AG.SRF.TOTL.K2', 'gr': 'NY.GDP.MKTP.KD.ZG', 'urb': 'SP.URB.TOTL.IN.ZS', 'pc': 'NY.GDP.PCAP.CD', 'life': 'SP.DYN.LE00.IN'}
WB2 = {'net': 'IT.NET.USER.ZS', 'fert': 'SP.DYN.TFRT.IN', 'exp': 'NE.EXP.GNFS.CD', 'mil': 'MS.MIL.XPND.CD', 'milp': 'MS.MIL.XPND.GD.ZS', 'unemp': 'SL.UEM.TOTL.ZS'}
SER = {'pop': 'SP.POP.TOTL', 'life': 'SP.DYN.LE00.IN', 'fert': 'SP.DYN.TFRT.IN', 'urb': 'SP.URB.TOTL.IN.ZS', 'net': 'IT.NET.USER.ZS', 'pc': 'NY.GDP.PCAP.CD'}
meta = {'fetched': datetime.datetime.utcnow().isoformat(timespec='seconds') + 'Z', 'lastupdated': {}}
wb, raw = {}, {}
for k, code in WB.items():
    rows, lu = get(code, f'2000:{Y}'); meta['lastupdated'][code] = lu; raw[k] = rows
    for a, v in latest(rows).items(): wb.setdefault(a, {})[k] = v
# 近 6 年序列（与 wb.json 的 popS/gdpS 一致：以全球最新年份为终点）
for k in ('pop', 'gdp'):
    yl = max(int(x['date']) for x in raw[k]); yrs = list(range(yl - 5, yl + 1))
    by = {}
    for x in raw[k]: by.setdefault(x['countryiso3code'], {})[int(x['date'])] = x['value']
    for a, d in by.items():
        if all(y in d for y in yrs): wb.setdefault(a, {})[k + 'S'] = [d[y] for y in yrs]
    meta[k + 'S_years'] = yrs
json.dump(wb, open(f'{OUT}/wb.json', 'w'), separators=(',', ':'))
wb2 = {}
for k, code in WB2.items():
    rows, lu = get(code, f'2000:{Y}'); meta['lastupdated'][code] = lu; wb2[k] = latest(rows)
json.dump(wb2, open(f'{OUT}/wb2.json', 'w'), separators=(',', ':'))
ser = {}
for k, code in SER.items():
    rows, lu = get(code, f'1960:{Y}'); meta['lastupdated'][code] = lu
    for x in rows: ser.setdefault(k, {}).setdefault(x['countryiso3code'], {})[x['date']] = x['value']
json.dump(ser, open(f'{OUT}/series.json', 'w'), separators=(',', ':'))
rows, lu = get('NY.GDP.MKTP.CD', f'1960:{Y}'); meta['lastupdated']['gdp_hist'] = lu
with open(f'{OUT}/gdp_hist.csv', 'w', newline='', encoding='utf-8') as f:
    w = csv.writer(f); w.writerow(['Country Name', 'Country Code', 'Year', 'Value'])
    for x in sorted(rows, key=lambda x: (x['countryiso3code'], int(x['date']))): w.writerow([x['country']['value'], x['countryiso3code'], x['date'], x['value']])
json.dump(meta, open(f'{OUT}/meta.json', 'w'), indent=1)
print('ok', len(wb), 'countries; lastupdated', meta['lastupdated'])
