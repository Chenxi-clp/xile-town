#!/usr/bin/env python3
"""把"等家长审稿"的知识点（needsParentReview: true）做成一个审稿网页 content/知识点/家长审稿.html。

每句台词标出谁来说、哪个年龄档能听到。家长逐句看，要改的写备注，最后复制意见发回来。
审过的条目，把 JSON 里的 needsParentReview 删掉，打包时就会配音、放进 App。
用法：tools/.venv/bin/python tools/build_script_review.py
"""
import html, json
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT / 'content' / '知识点'
OUT = SRC / '家长审稿.html'
ROLES = {'旁白', '旁白读诗', '圆圆', '团团', '乌龟爷爷'}
BANDNAME = {'芽': '小芽', '苗': '小苗', '树': '小树'}


def is_line(x):
    return isinstance(x, list) and len(x) >= 2 and isinstance(x[0], str) and x[0] in ROLES and isinstance(x[1], str)


def band_tag(x, item_bands):
    b = x[2] if len(x) > 2 and isinstance(x[2], str) else ''
    if not b:
        b = ''.join(k for k, v in (('芽', 'sprout'), ('苗', 'seedling'), ('树', 'tree')) if v in item_bands)
    return ' '.join(f'<i class="b{c}">{BANDNAME[c]}</i>' for c in b)


def section(title, lines, n, item_bands, sid):
    rows = []
    for x in lines:
        n[0] += 1
        lid = f'{sid}-{n[0]}'
        rows.append(f'<li data-id="{lid}" data-t="{html.escape(x[1])}"><span class="who">{x[0]}</span>'
                    f'<span class="txt">{html.escape(x[1])}</span><span class="bands">{band_tag(x, item_bands)}</span>'
                    f'<button class="nb">改</button><textarea placeholder="想怎么改？" hidden></textarea></li>')
    return f'<h3>{title}</h3><ol>{"".join(rows)}</ol>' if rows else ''


def collect(x, out):
    if is_line(x):
        out.append(x)
    elif isinstance(x, list):
        for v in x:
            collect(v, out)
    elif isinstance(x, dict):
        for v in x.values():
            collect(v, out)


def main():
    parts = []
    for f in sorted(SRC.glob('*.json')):
        it = json.loads(f.read_text(encoding='utf-8'))
        if not it.get('needsParentReview'):
            continue
        bands = it.get('bands') or ['sprout', 'seedling', 'tree']
        sid = it['id']
        n = [0]
        body = [f'<p class="meta">能看到的年龄档：{"、".join(BANDNAME[k] for k, v in (("芽", "sprout"), ("苗", "seedling"), ("树", "tree")) if v in bands)}'
                f'{"　·　生命教育内容（家长开关控制，和弟弟一起玩时自动隐藏）" if it.get("lifeEducation") else ""}</p>']
        for i, pg in enumerate(it.get('story', []), 1):
            ls = list(pg.get('lines', [])) + [h['line'] for h in pg.get('hot', []) if h.get('line')]
            body.append(section(f'听故事 · 第 {i} 页', ls, n, bands, sid))
        for b, name in (('sprout', '小芽'), ('seedling', '小苗'), ('tree', '小树')):
            ls = []
            collect(it.get('play', {}).get(b), ls)
            body.append(section(f'玩一玩 · {name}', ls, n, bands, sid))
        for b, name in (('seedling', '小苗'), ('tree', '小树')):
            w = it.get('why', {}).get(b)
            if w:
                ls = []
                collect(w, ls)
                body.append(section(f'为什么 · {name}', ls, n, bands, sid))
        hd = it.get('hands', {})
        if hd:
            ls = [hd['line']] if hd.get('line') else []
            body.append(section('动动手', ls, n, bands, sid))
            body.append(f'<p class="parent-note"><b>给家长的活动建议：</b>{html.escape(hd.get("text", ""))}<br><b>安全提醒：</b>{html.escape(hd.get("safety", ""))}</p>')
        parts.append(f'<section data-item="{html.escape(it["title"])}"><h2>{html.escape(it["title"])}</h2>{"".join(body)}'
                     f'<label class="ok"><input type="checkbox" data-ok="{sid}"> 这篇我看过了，可以配音</label></section>')
    OUT.write_text(PAGE.replace('__BODY__', '\n'.join(parts) or '<p>现在没有要审的稿子。</p>'), encoding='utf-8')
    print(len(parts), '篇 →', OUT)


PAGE = '''<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>家长审稿</title>
<style>
body { margin: 0; background: #f6efe0; color: #3b3127; font: 16px/1.6 -apple-system, "PingFang SC", sans-serif; padding: 0 16px 110px; }
main { max-width: 860px; margin: 0 auto; }
h1 { font: 28px "STKaiti", "KaiTi", serif; color: #c4402f; margin: 24px 0 8px; }
h2 { font: 26px "STKaiti", "KaiTi", serif; margin: 32px 0 4px; color: #2f5c9e; border-bottom: 2px solid #2f5c9e; }
h3 { font-size: 15px; margin: 18px 0 6px; color: #6d5f4e; }
.how { background: #fffaf0; border-radius: 10px; padding: 12px 16px; }
.meta { color: #6d5f4e; font-size: 14px; }
ol { list-style: none; padding: 0; margin: 0; display: grid; gap: 6px; }
li { display: grid; grid-template-columns: 5.5em 1fr auto auto; gap: 4px 10px; align-items: baseline; background: #fffdf7; border: 1px solid #ecdcbc; border-radius: 8px; padding: 8px 12px; }
li.changed { background: #f9e0da; border-color: #c4402f; }
.who { font-size: 13px; color: #8a7a64; }
.txt { font: 19px/1.6 "STKaiti", "KaiTi", serif; }
.bands i { font-style: normal; font-size: 12px; padding: 0 6px; border-radius: 4px; margin-left: 2px; white-space: nowrap; }
.b芽 { background: #dcedd2; } .b苗 { background: #f6e3b4; } .b树 { background: #dfe8f5; }
.nb { border: 1px solid #c9b48a; background: none; border-radius: 6px; padding: 2px 10px; cursor: pointer; color: #6d5f4e; }
textarea { grid-column: 1 / -1; font: inherit; padding: 6px 8px; border-radius: 6px; border: 1px solid #c9b48a; min-height: 3em; }
.parent-note { background: #fffaf0; border-radius: 8px; padding: 10px 14px; font-size: 14px; }
.ok { display: block; margin-top: 12px; font-weight: bold; color: #5f9a4f; }
.bar { position: fixed; left: 0; right: 0; bottom: 0; background: #fffaf0; border-top: 1px solid #ecdcbc; padding: 10px 16px; display: flex; gap: 12px; align-items: center; justify-content: center; flex-wrap: wrap; }
.bar button { font-size: 16px; padding: 10px 18px; border-radius: 8px; border: 0; background: #c4402f; color: #fff; cursor: pointer; }
#fb { width: 100%; height: 6em; display: none; }
@media (max-width: 600px) { li { grid-template-columns: 1fr auto; } .who { grid-column: 1 / -1; } }
</style>
<main>
<h1>家长审稿：清明、端午、中元</h1>
<div class="how">按设计文档，这几篇讲到想念亲人、离别，<b>要你看过才配音</b>。<br>
每句话左边是谁来说，右边是哪个年龄档能听到（小芽 = 小宝现在，小苗 = 大宝现在，小树 = 5 岁以后）。<br>
哪句想改，点"改"写上想怎么说；整篇没问题就勾最下面的"可以配音"。看完点"复制意见"，粘贴发给我。</div>
__BODY__
<textarea id="fb" readonly></textarea>
</main>
<div class="bar"><span id="cnt"></span><button id="copy">复制意见</button><span id="msg"></span></div>
<script>
let st = { note: {}, ok: {} }; try { st = Object.assign(st, JSON.parse(localStorage.getItem('xile-script-review') || '{}')) } catch (e) {}
const save = () => { try { localStorage.setItem('xile-script-review', JSON.stringify(st)) } catch (e) {} }
document.querySelectorAll('li').forEach(li => {
  const id = li.dataset.id, t = li.querySelector('textarea')
  if (st.note[id]) { t.value = st.note[id]; t.hidden = false; li.classList.add('changed') }
  li.querySelector('.nb').onclick = () => { t.hidden = false; t.focus() }
  t.oninput = () => { st.note[id] = t.value; if (!t.value.trim()) delete st.note[id]; li.classList.toggle('changed', !!st.note[id]); save(); count() }
})
document.querySelectorAll('[data-ok]').forEach(cb => { cb.checked = !!st.ok[cb.dataset.ok]; cb.onchange = () => { st.ok[cb.dataset.ok] = cb.checked; save(); count() } })
function count() { document.getElementById('cnt').textContent = `要改 ${Object.keys(st.note).length} 句，可以配音 ${Object.values(st.ok).filter(Boolean).length} 篇` }
count()
document.getElementById('copy').onclick = () => {
  const out = ['【家长审稿意见】']
  document.querySelectorAll('section').forEach(sec => {
    const ok = sec.querySelector('[data-ok]').checked
    const ch = [...sec.querySelectorAll('li')].filter(li => st.note[li.dataset.id]).map(li => `  原句：${li.dataset.t}\\n  改成：${st.note[li.dataset.id]}`)
    out.push(`${sec.dataset.item}：${ok ? '可以配音' : '还没勾"可以配音"'}${ch.length ? '\\n' + ch.join('\\n') : ''}`)
  })
  const text = out.join('\\n')
  const ok = () => document.getElementById('msg').textContent = '已复制，粘贴发给我就行'
  const fail = () => { const t = document.getElementById('fb'); t.style.display = 'block'; t.value = text; t.select(); document.getElementById('msg').textContent = '请手动复制上面框里的文字' }
  try { navigator.clipboard.writeText(text).then(ok, fail) } catch (e) { fail() }
}
</script>'''

if __name__ == '__main__':
    main()
