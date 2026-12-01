# GeoJSON -> 简化 SVG 路径（等距圆柱投影 + 道格拉斯-普克简化）
import json, math, sys
def proj(lon, lat, lat0): return lon * math.cos(math.radians(lat0)), -lat
def dp(pts, tol):
    if len(pts) < 3: return pts
    a, b = pts[0], pts[-1]; dx, dy = b[0]-a[0], b[1]-a[1]; L = math.hypot(dx, dy) or 1e-9
    i, dm = 0, -1
    for k in range(1, len(pts)-1):
        p = pts[k]; d = abs(dy*(p[0]-a[0]) - dx*(p[1]-a[1])) / L
        if d > dm: i, dm = k, d
    if dm > tol: return dp(pts[:i+1], tol)[:-1] + dp(pts[i:], tol)
    return [a, b]
def area(r): return abs(sum(r[i][0]*r[i-1][1]-r[i-1][0]*r[i][1] for i in range(len(r))))/2
def convert(src, W, lat0, tol, minarea, bbox=None):
    d = json.load(open(src)); feats = []
    for f in d['features']:
        g = f['geometry']; polys = g['coordinates'] if g['type'] == 'MultiPolygon' else [g['coordinates']] if g['type'] == 'Polygon' else []
        feats.append((f['properties'], [[[proj(*p, lat0) for p in ring] for ring in poly] for poly in polys]))
    xs = [p[0] for _, ps in feats if _.get('name') for poly in ps for r in poly for p in r]
    ys = [p[1] for _, ps in feats if _.get('name') for poly in ps for r in poly for p in r]
    x0, x1, y0, y1 = (min(xs), max(xs), min(ys), max(ys)) if not bbox else bbox
    k = W / (x1 - x0); H = (y1 - y0) * k
    out = []
    for props, polys in feats:
        parts = []; best = None
        for poly in polys:
            ring = [((x-x0)*k, (y-y0)*k) for x, y in poly[0]]
            a = area(ring)
            if a < minarea and not props.get('keepSmall'): continue
            far = max(range(len(ring)), key=lambda i: (ring[i][0]-ring[0][0])**2 + (ring[i][1]-ring[0][1])**2)
            s = dp(ring[:far+1], tol)[:-1] + dp(ring[far:], tol)
            if len(s) < 3: continue
            parts.append('M' + 'L'.join(f'{x:.0f},{y:.0f}' for x, y in s) + 'Z')
            if not best or a > best[0]: best = (a, ring)
        if not parts: continue
        cx, cy = props.get('centroid') or props.get('center') or [0, 0]
        cx, cy = proj(cx, cy, lat0); cx, cy = (cx-x0)*k, (cy-y0)*k
        out.append({'name': props.get('name', ''), 'adcode': props.get('adcode'), 'd': ''.join(parts), 'cx': round(cx), 'cy': round(cy)})
    return {'w': round(W), 'h': round(H), 'shapes': out, 'k': k, 'x0': x0, 'y0': y0}
if __name__ == '__main__':
    src, W, lat0, tol, minarea, outp = sys.argv[1], float(sys.argv[2]), float(sys.argv[3]), float(sys.argv[4]), float(sys.argv[5]), sys.argv[6]
    r = convert(src, W, lat0, tol, minarea)
    json.dump(r, open(outp, 'w'), ensure_ascii=False)
    print(outp, r['w'], r['h'], len(r['shapes']), sum(len(s['d']) for s in r['shapes']), 'bytes of path')
