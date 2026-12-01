# 把 /tmp/xile18/china.json、jiangxi.json 写成 web/src/art/mapdata.js
import json
c = json.load(open('/tmp/xile18/china.json')); j = json.load(open('/tmp/xile18/jiangxi.json'))
SHORT = {'内蒙古自治区': '内蒙古', '广西壮族自治区': '广西', '西藏自治区': '西藏', '宁夏回族自治区': '宁夏', '新疆维吾尔自治区': '新疆',
         '香港特别行政区': '香港', '澳门特别行政区': '澳门', '黑龙江省': '黑龙江'}
def short(n): return SHORT.get(n) or n[:-1]
# 标签位置微调（小省份挤在一起）
NUDGE = {'北京': (-6, -4), '天津': (14, 10), '河北': (-22, 24), '香港': (16, 6), '澳门': (-14, 10), '上海': (14, 0), '甘肃': (-30, -30), '内蒙古': (0, 10)}
prov = []
for s in c['shapes']:
    n = short(s['name']); dx, dy = NUDGE.get(n, (0, 0))
    prov.append({'n': n, 'full': s['name'], 'd': s['d'], 'x': s['cx'] + dx, 'y': s['cy'] + dy})
city = [{'n': s['name'][:-1], 'full': s['name'], 'd': s['d'], 'x': s['cx'], 'y': s['cy']} for s in j['shapes']]
out = '// 地图数据（tools/1.8/gen_mapdata.py 生成，别手改）：阿里云 DataV 行政区划边界，简化后的 SVG 路径\n'
out += f"export const CHINA = {json.dumps({'w': c['w'], 'h': c['h'], 'regions': prov, 'inset': c['inset']}, ensure_ascii=False, separators=(',', ':'))}\n"
out += f"export const JIANGXI = {json.dumps({'w': j['w'], 'h': j['h'], 'regions': city}, ensure_ascii=False, separators=(',', ':'))}\n"
open('~/Desktop/idea/国学启蒙App/web/src/art/mapdata.js', 'w').write(out)
print(len(out))
