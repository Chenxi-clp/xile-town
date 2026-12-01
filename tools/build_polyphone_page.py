#!/usr/bin/env python3
"""挑出容易读错的多音字句子，做成一个抽听网页 content/配音稿/多音字抽听.html。

每句标出多音字和页面上标的拼音，点 ▶ 听配音；每句选"没问题 / 读错了 / 标错了 / 都错了"，
最后复制结果发回来。读错了 → 重新配音；标错了 → 改拼音；都错了 → 两样都改。
用法：tools/.venv/bin/python tools/build_polyphone_page.py
"""
import html, json, os, re
from pathlib import Path
from pypinyin import pinyin, Style

ROOT = Path(__file__).resolve().parent.parent
OUT = Path(os.environ.get('POLY_OUT') or ROOT / 'content' / '配音稿' / '多音字抽听.html')
# 语音合成容易读错的字（太常见、几乎不会错的"的地得着了中好"不列）
RISK = set('重为少长还乐朝看传教处曲斜衰应将更数冠相降塞散似舍藏弹调种宿露骑便难当背觉行折给号空转模劲泊薄扇卷累')
ALWAYS = set('重乐教')  # 家长特别关心的：重阳、欢乐、苟不教
MUST = ['冬觉']  # 家长反馈过读错的词：含这些词的句子全列出来，不去重
HAN = re.compile(r'[㐀-鿿]')


def py_of(text):
    return [p[0] for p in pinyin(text, style=Style.TONE, errors=lambda s: [[''] for _ in s])]


rows = []  # (优先级, 来源, 角色, 文字, 拼音列表, 音频相对路径)
for f in sorted((ROOT / 'web/public/content/items').glob('*.json')):
    item = json.loads(f.read_text(encoding='utf-8'))
    seen = set()

    def walk(x):
        if isinstance(x, dict):
            if 'a' in x and 'role' in x and 'text' in x and x['a'] not in seen:
                seen.add(x['a'])
                rows.append((0 if x['role'] == '旁白读诗' else 1, item['title'], x['role'], x['text'], x.get('py') or py_of(x['text']),
                             f"../../web/public/audio/v/{x['a']}.mp3"))
            for v in x.values():
                walk(v)
        elif isinstance(x, list):
            for v in x:
                walk(v)
    walk(item)
for name in ['通用', '通用2', '小镇']:
    for l in json.loads((ROOT / f'content/配音稿/{name}.json').read_text(encoding='utf-8')):
        rows.append((2, '通用配音', l['role'], l['text'], py_of(l['text']), f"../../web/public/audio/common/{l['id']}.mp3"))
lit = json.loads((ROOT / 'web/public/content/literacy.json').read_text(encoding='utf-8'))
for c in lit['cards']:
    t = f"{c['ch']}，{c['word']}的{c['ch']}。"
    py = py_of(t); py[0] = py[-2] = c['py']
    rows.append((1, '识字小屋', '旁白', t, py, f"../../web/public/audio/lt/{c['a']}.mp3"))

# AI 拼音检查拿不准的句子（content/配音稿/拼音待听.json）：排在最前面，单独一组。
# 音频按句子文字去上面 rows 里找；找不到这句配音就跳过。
audio_of = {}
for _r in rows:
    audio_of.setdefault(_r[3], _r[5])
pending = {}  # 文字 -> [音频, [(下标, 页面标的拼音, AI 觉得的拼音)]]
_pf = ROOT / 'content' / '配音稿' / '拼音待听.json'
for q in (json.loads(_pf.read_text(encoding='utf-8')) if _pf.exists() else []):
    if q['text'] not in audio_of:
        continue
    han = [i for i, ch in enumerate(q['text']) if HAN.match(ch)]
    if q['pos'] - 1 >= len(han):
        continue
    pending.setdefault(q['text'], [audio_of[q['text']], []])[1].append((han[q['pos'] - 1], q['now'], q['maybe']))

picked, texts, covered = [], set(pending), {}
for pri, src, role, text, py, audio in sorted(rows, key=lambda r: r[0]):
    # 只挑：读的是"不常见的那个音"的字（比如重阳的 chóng），古诗句里的多音字全挑
    hits = [i for i, ch in enumerate(text) if ch in RISK and len(pinyin(ch, heteronym=True)[0]) > 1
            and (role == '旁白读诗' or py[i] != pinyin(ch, style=Style.TONE)[0][0] or ch in ALWAYS)]
    if not hits or text in texts:
        continue
    # 同一个字的同一个读音已经出现过两次，就不再重复列（古诗句、家长反馈过的词除外）
    keys = [(text[i], py[i]) for i in hits]
    must = any(w in text for w in MUST)
    if role != '旁白读诗' and not must and all(covered.get(k, 0) >= 2 for k in keys):
        continue
    for k in keys:
        covered[k] = covered.get(k, 0) + 1
    texts.add(text)
    picked.append((src, role, text, py, audio, hits))

PICK = '<button data-k="ok">没问题</button><button data-k="read">读错了</button><button data-k="label">标错了</button><button data-k="both">都错了</button>'


def make_li(n, src, role, text, py, audio, hits, marks):
    sent = ''.join(f'<ruby class="hit">{html.escape(ch)}<rt>{py[i]}</rt></ruby>' if i in hits else html.escape(ch) for i, ch in enumerate(text))
    return (f'<li data-n="{n}" data-t="{html.escape(text)}" data-p="{html.escape(marks)}"><button class="play" data-src="{audio}">▶</button>'
            f'<div class="s"><div class="src">{n}. {html.escape(src)} · {role}</div><div class="txt">{sent}</div></div>'
            f'<div class="pick">{PICK}<input class="note" hidden></div></li>')


sus_items, items = [], []
for text, (audio, hs) in pending.items():
    py = py_of(text)
    for i, now, maybe in hs:
        py[i] = now
    marks = '、'.join(f'{text[i]} {now}（AI 觉得可能是 {maybe}）' for i, now, maybe in hs)
    sus_items.append(make_li(len(sus_items) + 1, 'AI 觉得可疑', '', text, py, audio, {i for i, _, _ in hs}, marks))
for n, (src, role, text, py, audio, hits) in enumerate(picked, len(sus_items) + 1):
    marks = '、'.join(dict.fromkeys(f'{text[i]} {py[i]}' for i in hits))
    items.append(make_li(n, src, role, text, py, audio, hits, marks))
if sus_items:
    SUS = ('<h2 class="grp">AI 觉得可疑、请你听一下的</h2><p>AI 查拼音时拿不准的 %d 句：红字上面是现在标的拼音，'
           '“页面标”后面括号里是 AI 觉得可能的读法。听配音，再看拼音，照常选。</p><ol class="list">%s</ol>'
           '<h2 class="grp">其余抽查</h2>') % (len(sus_items), '\n'.join(sus_items))
else:
    SUS = ''

PAGE = '''<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>多音字抽听</title>
<style>
body { margin: 0; background: #f6efe0; color: #3b3127; font: 16px/1.6 -apple-system, "PingFang SC", sans-serif; padding: 0 16px 110px; }
main { max-width: 860px; margin: 0 auto; }
h1 { font: 28px "STKaiti", "KaiTi", serif; color: #c4402f; margin: 24px 0 8px; }
.how { background: #fffaf0; border-radius: 10px; padding: 12px 16px; }
.how li { margin: 4px 0; }
.kinds { display: grid; gap: 6px; margin: 8px 0 4px; padding: 0; list-style: none; }
.kinds li { display: flex; gap: 10px; align-items: baseline; }
.tag { flex: none; display: inline-block; min-width: 4.5em; text-align: center; padding: 1px 8px; border-radius: 6px; color: #fff; font-size: 14px; }
.t-ok { background: #4f8a4b; } .t-read { background: #c4402f; } .t-label { background: #2f5c9e; } .t-both { background: #7a3e8f; }
#old { display: none; background: #fff3c4; border: 1px dashed #c9a227; border-radius: 10px; padding: 10px 14px; margin: 12px 0; }
.filter { display: flex; flex-wrap: wrap; gap: 6px; margin: 12px 0 4px; }
.filter button { font-size: 14px; padding: 4px 12px; border-radius: 16px; border: 1px solid #d8c59f; background: #fffdf7; color: #3b3127; cursor: pointer; }
.filter button[aria-pressed="true"] { background: #3b3127; border-color: #3b3127; color: #fff; }
ol.list { list-style: none; padding: 0; display: grid; gap: 8px; }
ol.list li { display: flex; flex-wrap: wrap; align-items: center; gap: 8px 12px; background: #fffdf7; border-radius: 10px; padding: 10px 14px; border: 1px solid #ecdcbc; border-left-width: 6px; }
ol.list li.k-ok { border-color: #4f8a4b; }
ol.list li.k-read { background: #f9e0da; border-color: #c4402f; }
ol.list li.k-label { background: #dfe8f6; border-color: #2f5c9e; }
ol.list li.k-both { background: #ecdff1; border-color: #7a3e8f; }
ol.list li.k-old { background: #fff3c4; border-color: #c9a227; border-style: dashed; }
.play { width: 44px; height: 44px; border-radius: 50%; border: 0; background: #2f5c9e; color: #fff; font-size: 18px; cursor: pointer; flex: none; }
.play.on { background: #c4402f; }
.s { flex: 1 1 260px; min-width: 0; }
.src { font-size: 12px; color: #8a7a64; }
.oldtip { font-size: 12px; color: #8a6d00; }
.txt { font: 22px/2 "STKaiti", "KaiTi", serif; }
.hit { color: #c4402f; font-weight: bold; }
rt { font: 13px sans-serif; color: #c4402f; }
.pick { display: flex; flex-wrap: wrap; gap: 4px; align-items: center; flex: 0 1 auto; }
.pick button { font-size: 14px; padding: 6px 10px; border-radius: 6px; border: 1px solid #d8c59f; background: #fff; color: #3b3127; cursor: pointer; }
.pick button[data-k="ok"][aria-pressed="true"] { background: #4f8a4b; border-color: #4f8a4b; color: #fff; }
.pick button[data-k="read"][aria-pressed="true"] { background: #c4402f; border-color: #c4402f; color: #fff; }
.pick button[data-k="label"][aria-pressed="true"] { background: #2f5c9e; border-color: #2f5c9e; color: #fff; }
.pick button[data-k="both"][aria-pressed="true"] { background: #7a3e8f; border-color: #7a3e8f; color: #fff; }
.note { flex-basis: 100%; font-size: 15px; padding: 6px 8px; border: 1px solid #d8c59f; border-radius: 6px; box-sizing: border-box; }
.note.need { border-color: #7a3e8f; }
@media (max-width: 600px) { .pick { flex-basis: 100%; } .pick button { flex: 1; padding: 8px 4px; } }
.bar { position: fixed; left: 0; right: 0; bottom: 0; background: #fffaf0; border-top: 1px solid #ecdcbc; padding: 10px 16px; display: flex; flex-wrap: wrap; gap: 6px 12px; align-items: center; justify-content: center; }
.bar button { font-size: 16px; padding: 10px 18px; border-radius: 8px; border: 0; background: #c4402f; color: #fff; cursor: pointer; }
.bar button.alt { background: #2f5c9e; }
ol.list li.playing { outline: 3px solid #2f5c9e; }
h2.grp { font: 22px "STKaiti", "KaiTi", serif; color: #2f5c9e; margin: 24px 0 4px; }
#cnt { font-size: 14px; }
#msg { color: #2f5c9e; }
textarea { width: 100%; height: 8em; display: none; }
</style>
<main>
<h1>配音多音字抽听</h1>
<div class="how"><b>怎么听：</b><ol>
<li>点每句左边的 ▶，听一听。<b>红色的字是多音字</b>，上面的小字是页面上（也是 App 里）给它标的拼音。</li>
<li>对照着听，给这句选一个：
<ul class="kinds">
<li><span class="tag t-ok">没问题</span><span>读得对，拼音也标得对。</span></li>
<li><span class="tag t-read">读错了</span><span>拼音标得对，<b>配音读错了</b> → 我重新配音。</span></li>
<li><span class="tag t-label">标错了</span><span>配音读得对，<b>拼音标错了</b> → 我改拼音。</span></li>
<li><span class="tag t-both">都错了</span><span>拼音和配音<b>都不对</b> → 两样都改。请在下面的框里写上正确读音。</span></li>
</ul></li>
<li>选了后三种，会多出一个小框，可以写上正确读音，比如“觉 jiào”。不会打声调就写“jiao4”或“读第四声”。一句里有好几个红字、只错了一个的话，写上是哪个字。</li>
<li>选错了再点一下同一个按钮，就取消了。不用全听完，挑十几二十句抽查就行（越靠前的越重要：前面是古诗和三字经）。</li>
<li>想从头听到尾，点最下面蓝色的“连续听”：会自动一句接一句放（跳过已经选过的），听到有问题就点那句的按钮。</li>
<li>听完点最下面的“复制结果”，粘贴发给我。</li></ol></div>
<div id="old"></div>
<p>一共 __N__ 句。你的选择会自动保存在这个浏览器里。</p>
<div class="filter" id="filter"><button data-f="all" aria-pressed="true">全部</button><button data-f="none">还没选</button><button data-f="read">读错了</button><button data-f="label">标错了</button><button data-f="both">都错了</button><button data-f="old">旧勾选待重选</button></div>
__SUS__<ol class="list">__ITEMS__</ol>
<textarea id="fb" readonly></textarea>
</main>
<div class="bar"><span id="cnt"></span><button id="auto" class="alt">▶ 连续听（从还没选的开始）</button><button id="copy">复制结果</button><span id="msg"></span></div>
<script>
const KEY = 'xile-poly2', OLD = 'xile-poly'
const KINDS = { ok: '没问题', read: '读错了', label: '标错了', both: '都错了', old: '旧勾选' }
const HINT = {
  read: '可不填；只错了一个字就写上是哪个',
  label: '可不填；写上正确读音更好，比如：觉 jiào',
  both: '请写上正确读音，比如：觉 jiào（不会打声调就写 jiao4）',
}
const audio = new Audio(); let cur = null
const load = k => { try { return JSON.parse(localStorage.getItem(k) || 'null') } catch (e) { return null } }
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(st)) } catch (e) {} }
const lis = [...document.querySelectorAll('ol.list li')]
// 按句子文字存，页面重新生成、句子编号变了也不会乱
let st = load(KEY)
if (!st) {
  // 旧版只有一个“读错了”勾，分不出是哪种错：带过来标黄，请家长重选
  st = {}
  const old = load(OLD) || {}
  for (const n of Object.keys(old)) {
    const li = lis.find(l => l.dataset.n === n)
    if (old[n] && li) st[li.dataset.t] = { k: 'old', note: '' }
  }
  save()
}
function paint(li) {
  const s = st[li.dataset.t], k = s ? s.k : ''
  li.className = k ? 'k-' + k : ''
  li.querySelectorAll('.pick button').forEach(b => b.setAttribute('aria-pressed', b.dataset.k === k))
  const note = li.querySelector('.note'), tip = li.querySelector('.oldtip')
  note.hidden = !HINT[k]
  if (HINT[k]) { note.placeholder = HINT[k]; note.value = s.note || ''; note.classList.toggle('need', k === 'both') }
  if (k === 'old' && !tip) li.querySelector('.s').insertAdjacentHTML('beforeend', '<div class="oldtip">你之前勾过“读错了”，请重新听一下，选是哪一种</div>')
  if (k !== 'old' && tip) tip.remove()
}
lis.forEach(li => {
  const t = li.dataset.t, b = li.querySelector('.play')
  li.querySelectorAll('.pick button').forEach(btn => btn.onclick = () => {
    const k = btn.dataset.k
    if (st[t] && st[t].k === k) delete st[t]
    else st[t] = { k, note: (st[t] && st[t].note) || '' }
    save(); paint(li); count(); filter()
  })
  li.querySelector('.note').oninput = e => { if (st[t]) { st[t].note = e.target.value; save() } }
  b.onclick = () => { if (auto) stopAuto(); if (cur) cur.classList.remove('on'); audio.src = b.dataset.src; audio.play(); cur = b; b.classList.add('on') }
  paint(li)
})
audio.onended = () => { cur && cur.classList.remove('on'); if (auto) setTimeout(next, 700) }
// 连续听：从第一句"还没选"的开始一句接一句放，听到有问题就点下面的按钮，再点"停"或别的句子就停
let auto = false, pos = -1
const autoBtn = document.getElementById('auto')
function next() {
  lis.forEach(l => l.classList.remove('playing'))
  pos = lis.findIndex((li, i) => i > pos && li.style.display !== 'none' && !st[li.dataset.t])
  if (pos < 0) { stopAuto(); return }
  const li = lis[pos]; li.classList.add('playing'); li.scrollIntoView({ block: 'center', behavior: 'smooth' })
  const b = li.querySelector('.play'); if (cur) cur.classList.remove('on'); audio.src = b.dataset.src; audio.play(); cur = b; b.classList.add('on')
}
function stopAuto() { auto = false; autoBtn.textContent = '▶ 连续听（从还没选的开始）'; lis.forEach(l => l.classList.remove('playing')) }
autoBtn.onclick = () => { if (auto) { audio.pause(); stopAuto() } else { auto = true; pos = -1; autoBtn.textContent = '■ 停'; next() } }
let mode = 'all'
function filter() {
  lis.forEach(li => {
    const k = st[li.dataset.t] ? st[li.dataset.t].k : 'none'
    li.style.display = mode === 'all' || mode === k ? '' : 'none'
  })
}
document.querySelectorAll('#filter button').forEach(b => b.onclick = () => {
  mode = b.dataset.f
  document.querySelectorAll('#filter button').forEach(x => x.setAttribute('aria-pressed', x === b))
  filter()
})
function count() {
  const c = { ok: 0, read: 0, label: 0, both: 0, old: 0 }
  lis.forEach(li => { const s = st[li.dataset.t]; if (s) c[s.k]++ })
  const done = c.ok + c.read + c.label + c.both
  document.getElementById('cnt').textContent = `已选 ${done}/${lis.length} 句：没问题 ${c.ok} · 读错了 ${c.read} · 标错了 ${c.label} · 都错了 ${c.both}` + (c.old ? ` · 旧勾选待重选 ${c.old}` : '')
  const box = document.getElementById('old')
  box.style.display = c.old ? 'block' : 'none'
  box.innerHTML = `你之前在旧版页面勾过 <b>${c.old}</b> 句“读错了”，已经标成黄色。旧版分不出是哪种错，请再听一下，重新选“读错了”、“标错了”还是“都错了”。（点上面的“旧勾选待重选”只看这几句。）`
}
count()
document.getElementById('copy').onclick = () => {
  const groups = [
    ['read', '读错了（拼音标得对，配音要重录）'],
    ['label', '标错了（配音读得对，拼音要改）'],
    ['both', '都错了（拼音和配音都要改）'],
    ['old', '旧版勾过“读错了”、还没细分的'],
  ]
  const out = ['【多音字抽听结果】']
  for (const [k, name] of groups) {
    const rows = lis.filter(li => st[li.dataset.t] && st[li.dataset.t].k === k).map(li => {
      const note = (st[li.dataset.t].note || '').trim()
      return `${li.dataset.n}. ${li.dataset.t}（页面标：${li.dataset.p}）` + (note ? `｜家长写：${note}` : '')
    })
    if (rows.length) out.push(`${name}：\\n` + rows.join('\\n'))
  }
  const ok = lis.filter(li => st[li.dataset.t] && st[li.dataset.t].k === 'ok').length
  if (out.length === 1) out.push(ok ? `抽听了 ${ok} 句，都读对、标对了` : '还没选任何一句')
  else if (ok) out.push(`另外 ${ok} 句没问题`)
  const text = out.join('\\n')
  const done = () => document.getElementById('msg').textContent = '已复制，粘贴发给我就行'
  const fail = () => { const t = document.getElementById('fb'); t.style.display = 'block'; t.value = text; t.select(); document.getElementById('msg').textContent = '请手动复制上面框里的文字' }
  try { navigator.clipboard.writeText(text).then(done, fail) } catch (e) { fail() }
}
</script>'''
OUT.write_text(PAGE.replace('__SUS__', SUS).replace('__ITEMS__', '\n'.join(items)).replace('__N__', str(len(items) + len(sus_items))), encoding='utf-8')
print(len(sus_items), '句可疑 +', len(items), '句 →', OUT)
