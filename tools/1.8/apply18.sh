#!/bin/zsh
# 把 /tmp/xile18 里准备好的 1.8 程序接入 App（等 1.7.2 打包完再跑）
set -e
A=~/Desktop/idea/国学启蒙App; T=/tmp/xile18
cd $A
mkdir -p tools/1.8
cp $T/mapdata.js $T/maps.js $T/parts18.js $T/names18.js web/src/art/
cp $T/play18.js web/src/templates/play18.js
cp $T/literacy.js web/src/scenes/literacy.js
cp $T/build_literacy.py tools/build_literacy.py
cp $T/mapsvg.py $T/mkmaps.py $T/gen_mapdata.py tools/1.8/
cp $T/lit_list.json content/清单/识字字表.json
mkdir -p web/public/hanzi && cp -n $T/web/public/hanzi/*.json web/public/hanzi/ 2>/dev/null || true
python3 - <<'PY'
import json
from pathlib import Path
A = Path('~/Desktop/idea/国学启蒙App')
def patch(p, old, new, once=True):
    p = A / p; s = p.read_text(encoding='utf-8')
    if new and new in s: return
    if not new and old not in s: return
    assert old in s, (p, old[:60]); p.write_text(s.replace(old, new, 1 if once else -1), encoding='utf-8')
patch('web/src/art/scenery.js', "import { layers, ambient } from './actions.js'\n", "import { layers, ambient } from './actions.js'\nimport { P18, BOX18 } from './parts18.js'\nimport { MAP_PARTS, MAP_BOX } from './maps.js'\n")
patch('web/src/art/scenery.js', "export const artBox = (name, arg) =>", "Object.assign(P, P18, MAP_PARTS)\nObject.assign(BOX, BOX18, MAP_BOX)\n\nexport const artBox = (name, arg) =>")
patch('web/src/art/names.js', "export const PART_WORDS = {", "import { PART_WORDS_18 } from './names18.js'\nexport const PART_WORDS = {")
patch('web/src/art/names.js', "for (const o of [PART_WORDS, CHAR_WORDS, WHAT_WORDS, ACT_WORDS]) Object.assign(o, split(o))", "Object.assign(PART_WORDS, PART_WORDS_18)\nfor (const o of [PART_WORDS, CHAR_WORDS, WHAT_WORDS, ACT_WORDS]) Object.assign(o, split(o))")
patch('web/src/templates/index.js', "import { readalong, flip, rhythm, stack, daily, symmetry, slider } from './more.js'\n", "import { readalong, flip, rhythm, stack, daily, symmetry, slider } from './more.js'\nimport { match, shop, map, findchar, tones } from './play18.js'\n")
patch('web/src/templates/index.js', "daily, symmetry, slider }\n", "daily, symmetry, slider, match, shop, map, findchar, tones }\n")
patch('web/src/core/content.js', "  literacy: { name: '识字小屋', short: '识字' },\n", "  literacy: { name: '识字小屋', short: '识字' },\n  shop: { name: '爷爷奶奶的小店', short: '小店' },\n")
patch('web/src/scenes/town.js', "    if (key === 'shop') { say('common:m_shop'); return }\n", "")
patch('web/src/main.js', "import { itemScreen } from './scenes/item.js'\n", "import { itemScreen } from './scenes/item.js'\nimport { placeScreen } from './scenes/place.js'\n")
patch('web/src/main.js', "window.__xileDebug = { item: id => go(itemScreen, { id }), S,", "window.__xileDebug = { item: id => go(itemScreen, { id }), place: module => go(placeScreen, { module }), S,")
# 通用配音
p = A / 'content/配音稿/通用3.json'; cur = json.loads(p.read_text(encoding='utf-8')); ids = {x['id'] for x in cur}
cur += [x for x in json.load(open('/tmp/xile18/common18.json')) if x['id'] not in ids]
p.write_text(json.dumps(cur, ensure_ascii=False, indent=1), encoding='utf-8')
# 写稿规范
p = A / 'content/知识点/写稿规范.md'; s = p.read_text(encoding='utf-8')
if '1.8 新零件' not in s: p.write_text(s.rstrip() + '\n\n' + open('/tmp/xile18/spec_add.md').read(), encoding='utf-8')
# 旧条目归组
for f, g in [('academy-renzhichu', '三字经'), ('academy-duiduizi', '对对子'), ('museum-xiangxingzi-riyue', '象形字')]:
    p = A / f'content/知识点/{f}.json'; d = json.loads(p.read_text(encoding='utf-8'))
    if d.get('group') != g:
        d = {k: v for k, v in d.items()}; d['group'] = g
        p.write_text(json.dumps(d, ensure_ascii=False, indent=1), encoding='utf-8')
print('patched ok')
PY
grep -n "P18\|play18\|shop:" web/src/art/scenery.js web/src/templates/index.js web/src/core/content.js | head
# 滑杆支持一格一格换图（bind.arg），月相用
python3 - <<'PY'
from pathlib import Path
p = Path('~/Desktop/idea/国学启蒙App/web/src/templates/more.js'); s = p.read_text(encoding='utf-8')
if 'b.arg' not in s:
    s = s.replace("import { artBox, P, scene } from '../art/scenery.js'", "import { artBox, P, scene, partHTML } from '../art/scenery.js'", 1)
    old = "      if (b.o) g.style.opacity = Math.max(0, Math.min(1, lerp(b.o, v)))\n"
    assert old in s
    s = s.replace(old, old + "      if (b.arg) { const a = b.arg[Math.round(v * (b.arg.length - 1))]; if (g._arg !== a) { g._arg = a; const inner = g.querySelector('[data-anim]'); if (inner) inner.innerHTML = partHTML(it.art, a) } }\n", 1)
    p.write_text(s, encoding='utf-8'); print('slider patched')
PY
# 国风下这些"颜色有意思"的零件保持原色（不套淡墨滤镜）
python3 - <<'PY'
from pathlib import Path
p = Path('~/Desktop/idea/国学启蒙App/web/src/art/ink/scene.js'); s = p.read_text(encoding='utf-8')
old = "export const inkPart = (name, arg) => PI[name] ? PI[name](arg) : P[name] ? `<g filter=\"url(#ink-wrap)\">${P[name](arg)}</g>` : ''"
new = "// 颜色本身有意思的零件（脸谱、月相、地图、剪纸、字卡）不套淡墨滤镜\nconst KEEP_COLOR = new Set(['operamask', 'moonphase', 'chinamap', 'jiangximap', 'papercut', 'glyph', 'skyfirework', 'coin1', 'coinjar'])\nexport const inkPart = (name, arg) => PI[name] ? PI[name](arg) : P[name] ? (KEEP_COLOR.has(name) ? P[name](arg) : `<g filter=\"url(#ink-wrap)\">${P[name](arg)}</g>`) : ''"
if 'KEEP_COLOR' not in s:
    assert old in s; p.write_text(s.replace(old, new, 1), encoding='utf-8'); print('ink keep-color patched')
PY
