import json, math, sys
sys.path.insert(0, '/tmp/xile18')
import mapsvg
d = json.load(open('/tmp/xile18/cn_src.json'))
lat0 = 36; P = lambda lon, lat: mapsvg.proj(lon, lat, lat0)
x0, _ = P(73.4, 0); x1, _ = P(135.2, 0); _, y0 = P(0, 53.7); _, y1 = P(0, 17.9)
r = mapsvg.convert('/tmp/xile18/cn_src.json', 1000, lat0, 2.0, 25, bbox=(x0, x1, y0, y1))
# 主图只留北纬 17.9 以上的部分（南海诸岛放进右下角小框）
H = r['h']
for s in r['shapes']:
    segs = [seg for seg in s['d'].split('Z') if seg]
    keep = [seg for seg in segs if max(float(p.split(',')[1]) for p in seg[1:].split('L')) <= H + 2]
    s['d'] = 'Z'.join(keep) + 'Z' if keep else ''
r['shapes'] = [s for s in r['shapes'] if s['d'] and s['name']]
# 小框：经度 106–123，纬度 3–24.5
bx0, _ = P(106, 0); bx1, _ = P(123, 0); _, by0 = P(0, 24.5); _, by1 = P(0, 3)
IW = 150; ik = IW / (bx1 - bx0); IH = (by1 - by0) * ik
ins = []
for f in d['features']:
    g = f['geometry']; polys = g['coordinates'] if g['type'] == 'MultiPolygon' else [g['coordinates']]
    for poly in polys:
        ring = [((P(*p)[0]-bx0)*ik, (P(*p)[1]-by0)*ik) for p in poly[0]]
        if not all(-5 <= x <= IW+5 and -5 <= y <= IH+5 for x, y in ring): continue
        if not f['properties'].get('name'): ins.append(('dash', ring))
        elif f['properties']['name'] == '海南省': ins.append(('isle', ring))
inset = {'w': IW, 'h': round(IH), 'dash': '', 'isles': []}
for kind, ring in ins:
    if kind == 'dash':
        inset['dash'] += 'M' + 'L'.join(f'{x:.1f},{y:.1f}' for x, y in ring) + 'Z'
    else:
        cx = sum(x for x, _ in ring)/len(ring); cy = sum(y for _, y in ring)/len(ring)
        if cy > 40: inset['isles'].append([round(cx, 1), round(cy, 1)])
r['inset'] = inset
json.dump(r, open('/tmp/xile18/china.json', 'w'), ensure_ascii=False)
print(r['w'], r['h'], len(r['shapes']), inset['w'], inset['h'], len(inset['dash']), len(inset['isles']))
# 预览
SHORT = {'内蒙古自治区':'内蒙古','广西壮族自治区':'广西','西藏自治区':'西藏','宁夏回族自治区':'宁夏','新疆维吾尔自治区':'新疆','香港特别行政区':'香港','澳门特别行政区':'澳门'}
def short(n): return SHORT.get(n) or n.rstrip('省市')
svg = [f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="-10 -10 {r["w"]+20} {r["h"]+20}" width="1200" style="background:#fbf4e3">']
for s in r['shapes']:
    fill = '#e8a33d' if s['name'] == '江西省' else '#cfe3c4'
    svg.append(f'<path d="{s["d"]}" fill="{fill}" stroke="#6d5f4e" stroke-width="1.5"/>')
    svg.append(f'<text x="{s["cx"]}" y="{s["cy"]}" font-size="16" text-anchor="middle">{short(s["name"])}</text>')
ox, oy = r['w'] - inset['w'] - 10, r['h'] - inset['h'] - 10
svg.append(f'<g transform="translate({ox},{oy})"><rect width="{inset["w"]}" height="{inset["h"]}" fill="#fff" stroke="#6d5f4e"/><path d="{inset["dash"]}" fill="#6d5f4e"/>' + ''.join(f'<circle cx="{x}" cy="{y}" r="1.5" fill="#6d5f4e"/>' for x, y in inset['isles']) + '</g>')
svg.append('</svg>')
open('/tmp/xile18/china_preview.svg', 'w').write('\n'.join(svg))
j = json.load(open('/tmp/xile18/jiangxi.json'))
svg = [f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="-10 -10 {j["w"]+20} {j["h"]+20}" width="700" style="background:#fbf4e3">']
for s in j['shapes']:
    svg.append(f'<path d="{s["d"]}" fill="#f3d9a4" stroke="#6d5f4e" stroke-width="1.5"/><text x="{s["cx"]}" y="{s["cy"]}" font-size="20" text-anchor="middle">{s["name"][:-1]}</text>')
svg.append('</svg>')
open('/tmp/xile18/jiangxi_preview.svg', 'w').write('\n'.join(svg))
