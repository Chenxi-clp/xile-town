#!/usr/bin/env python3
"""把三份清单（诗词、成语、故事）做成一个给家长审阅的网页 content/清单/清单审阅.html。

用法：tools/.venv/bin/python tools/build_review_page.py
"""
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
D = ROOT / 'content' / '清单'


def short(s, n=70):
    s = (s or '').strip()
    return s if len(s) <= n else s[:n] + '…'


# 拿不准、请家长特别看一眼的条目
FLAGS = {
    '白娘子借伞': '民间传说里白娘子是蛇变的，只讲下雨借伞这一段。不想要就点"不要"',
    '梁灏八十二岁': '三字经里有，但史学家说未必是真事；只讲"什么时候开始学都不晚"',
    '黄庭坚涤亲溺器': '二十四孝之一：黄庭坚每天给妈妈洗便桶。孝心可以，就是情节有点"不好听"',
    '冯谖客孟尝君': '讲门客和贵族的故事，偏大人',
    '邹忌讽齐王纳谏': '讲劝国王听意见，偏大人',
    '聚宝盆': '民间传说，没有可靠的古书出处',
    '孔明灯': '民间传说，没有可靠的古书出处；会讲"孔明灯有明火，不能自己放"',
    '刘安与豆腐': '民间说法，没有可靠的古书出处',
    '鲁班妻子云氏发明伞': '民间传说，没有可靠的古书出处',
    '董奉杏林': '出自讲神仙的《神仙传》，只讲种杏树治病',
    '乐不思蜀': '刘禅当了俘虏还说"乐不思蜀"，意思偏反面',
    '鼠目寸光': '有点骂人的意思（教"要看得远"）',
    '猿猴取月': '出处偏佛经故事，和"猴子捞月"是一回事',
    '势如破竹': '原来讲打仗，这里只用"劈竹子一下到底"的画面',
    '难兄难弟': '现在常用作"一起倒霉的人"，和本义不同',
    '号啕大哭': '认识情绪用：难过时可以哭',
}


def main():
    poems = json.loads((D / '诗词300.json').read_text(encoding='utf-8'))
    idioms = json.loads((D / '成语500.json').read_text(encoding='utf-8'))
    stories = json.loads((D / '故事300.json').read_text(encoding='utf-8'))
    data = {
        'poem': [{'id': f'P{i}', 't': p['t'], 'by': f"{p['d']} · {p['a']}", 'g': p['g'], 'b': p['b'],
                  'tags': p['tags'], 'note': p['note'], 'text': p['text'], 'v': p['verdict'],
                  'new': p.get('batch') == 2, 'flag': FLAGS.get(p['t'], '')}
                 for i, p in enumerate(poems, 1)],
        'idiom': [{'id': f'C{i}', 't': c['w'], 'py': c['py'], 'g': c['kind'] if c['kind'] == '故事' else c['theme'],
                   'b': c['b'], 'exp': short(c['exp']), 'note': c.get('note', ''), 'from': short(c['from'], 50),
                   'new': c.get('batch') == 2, 'flag': FLAGS.get(c['w'], '')}
                  for i, c in enumerate(idioms, 1)],
        'story': [{'id': f'S{i}', 't': s['name'], 'g': s['group'], 'b': s['b'], 'src': s['src'], 'note': s['note'],
                   'idiom': s['idiom'], 'new': s.get('batch') == 2, 'flag': FLAGS.get(s['name'], '')} for i, s in enumerate(stories, 1)],
    }
    html = TEMPLATE.replace('__DATA__', json.dumps(data, ensure_ascii=False).replace('</', '<\\/'))
    (D / '清单审阅.html').write_text(html, encoding='utf-8')
    print('写好了', D / '清单审阅.html', f'{len(html) // 1024} KB')


TEMPLATE = r'''<title>喜乐小镇内容清单</title>
<meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<style>
/* 布局：单栏清单，像翻一本青花瓷图录；顶部分页签吸顶，底部意见栏固定 */
:root {
  --paper: #f5f7f6; --surface: #ffffff; --ink: #1c2333; --muted: #5b6475; --line: #dde2ea;
  --cobalt: #27468f; --cobalt-soft: #e6ebf6; --seal: #ad3727; --seal-soft: #f6e4df;
  --f-brush: "STKaiti", "KaiTi", serif;
  --f-serif: "Songti SC", "STSong", "SimSun", serif;
  --f-ui: -apple-system, "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", system-ui, sans-serif;
}
@media (prefers-color-scheme: dark) { :root:not([data-theme="light"]) {
  --paper: #10141d; --surface: #181d29; --ink: #e6e9ef; --muted: #9ba4b6; --line: #2a3243;
  --cobalt: #93aaf0; --cobalt-soft: #1f2a46; --seal: #f08b78; --seal-soft: #3a201c; color-scheme: dark } }
:root[data-theme="dark"] {
  --paper: #10141d; --surface: #181d29; --ink: #e6e9ef; --muted: #9ba4b6; --line: #2a3243;
  --cobalt: #93aaf0; --cobalt-soft: #1f2a46; --seal: #f08b78; --seal-soft: #3a201c; color-scheme: dark }

* { box-sizing: border-box }
body { background: var(--paper); color: var(--ink); font: 15px/1.6 var(--f-ui); padding: 0 16px 120px }
.wrap { max-width: 860px; margin: 0 auto; display: grid; gap: 20px }
header { padding-block: 28px 4px; display: grid; gap: 10px }
h1 { font: 400 2.4rem/1.1 var(--f-brush); margin: 0; color: var(--cobalt); text-wrap: balance }
.lead { margin: 0; max-width: 40em; color: var(--muted) }
.lead b { color: var(--ink) }
.legend { display: flex; flex-wrap: wrap; gap: 8px 16px; font-size: .85rem; color: var(--muted) }
.legend span { display: inline-flex; gap: 6px; align-items: center }

nav.tabs { position: sticky; top: env(safe-area-inset-top, 0px); z-index: 5; background: var(--paper);
  display: flex; gap: 4px; padding-block: 8px; border-bottom: 1px solid var(--line) }
nav.tabs button { flex: 1; font: 700 1rem var(--f-serif); color: var(--muted); background: none; border: 0;
  padding: 8px 4px; border-bottom: 3px solid transparent; cursor: pointer }
nav.tabs button[aria-selected="true"] { color: var(--cobalt); border-bottom-color: var(--cobalt) }
nav.tabs small { display: block; font: 400 .75rem var(--f-ui); font-variant-numeric: tabular-nums }

.tools { display: flex; flex-wrap: wrap; gap: 8px; align-items: center }
.tools input[type=search] { flex: 1 1 180px; min-width: 0; font: inherit; padding: 8px 12px; border-radius: 8px;
  border: 1px solid var(--line); background: var(--surface); color: var(--ink) }
.chip { font: inherit; font-size: .85rem; padding: 4px 12px; border-radius: 999px; border: 1px solid var(--line);
  background: var(--surface); color: var(--muted); cursor: pointer }
.chip[aria-pressed="true"] { background: var(--cobalt); border-color: var(--cobalt); color: var(--surface) }
.count { font-size: .85rem; color: var(--muted); font-variant-numeric: tabular-nums }

.list { display: grid; gap: 10px }
.list.grid { grid-template-columns: repeat(auto-fill, minmax(240px, 1fr)) }
.item { background: var(--surface); border: 1px solid var(--line); border-radius: 10px; padding: 14px 16px;
  display: grid; gap: 6px; min-width: 0; position: relative }
.item .head { display: flex; flex-wrap: wrap; align-items: baseline; gap: 4px 10px }
.no { font-size: .78rem; color: var(--muted); font-variant-numeric: tabular-nums; min-width: 2.4em }
.item h3 { margin: 0; font: 700 1.15rem/1.3 var(--f-serif) }
.grid .item h3 { font-size: 1.3rem; letter-spacing: .08em }
.by, .py { color: var(--muted); font-size: .88rem }
.newtag { font-size: .72rem; padding: 0 6px; border-radius: 4px; background: var(--seal); color: var(--surface); }
.flag { margin: 0; font-size: .84rem; color: var(--seal); background: var(--seal-soft); border-radius: 6px; padding: 4px 8px; }
.band { margin-left: auto; font-size: .75rem; padding: 1px 8px; border-radius: 999px; background: var(--cobalt-soft); color: var(--cobalt); white-space: nowrap }
.poem { margin: 2px 0; font: 500 1.02rem/1.9 var(--f-serif); letter-spacing: .04em }
.meta { margin: 0; font-size: .86rem; color: var(--muted) }
.meta em { font-style: normal; color: var(--ink) }
.verdict { font-size: .78rem; color: var(--muted) }
.actions { display: flex; gap: 8px; margin-top: 4px }
.actions button { font: inherit; font-size: .85rem; padding: 4px 12px; border-radius: 6px; cursor: pointer;
  border: 1px solid var(--line); background: none; color: var(--muted) }
.actions .drop[aria-pressed="true"] { background: var(--seal); border-color: var(--seal); color: var(--surface) }
.item textarea { font: inherit; font-size: .9rem; width: 100%; min-height: 3.2em; padding: 6px 10px; border-radius: 6px;
  border: 1px solid var(--line); background: var(--paper); color: var(--ink); resize: vertical }
.item.dropped { background: var(--seal-soft); border-color: var(--seal) }
.item.dropped h3 { text-decoration: line-through; text-decoration-color: var(--seal) }
.item.dropped .poem, .item.dropped .meta { opacity: .55 }
.stamp { position: absolute; right: 12px; bottom: 10px; font: 400 1.3rem var(--f-brush); color: var(--seal);
  border: 2px solid var(--seal); border-radius: 4px; padding: 0 6px; transform: rotate(-8deg); opacity: .85 }
.item:not(.dropped) .stamp { display: none }
.extra { display: grid; gap: 6px }
.extra label { font: 700 1rem var(--f-serif) }
.extra textarea { font: inherit; width: 100%; min-height: 5em; padding: 8px 12px; border-radius: 8px;
  border: 1px solid var(--line); background: var(--surface); color: var(--ink) }
.empty { color: var(--muted); padding: 20px 0 }

.bar { position: fixed; left: 0; right: 0; bottom: 0; z-index: 6; background: var(--surface); border-top: 1px solid var(--line);
  padding: 10px 16px calc(10px + env(safe-area-inset-bottom, 0px)) }
.bar .in { max-width: 860px; margin: 0 auto; display: flex; flex-wrap: wrap; gap: 8px 14px; align-items: center }
.bar .sum { flex: 1 1 200px; font-size: .9rem; color: var(--muted); font-variant-numeric: tabular-nums }
.bar .sum b { color: var(--seal) }
.bar button { font: 700 1rem var(--f-ui); padding: 10px 18px; border-radius: 8px; border: 0; background: var(--cobalt); color: var(--surface); cursor: pointer }
.bar .msg { width: 100%; font-size: .85rem; color: var(--cobalt) }
#fallback { width: 100%; min-height: 8em; font: .85rem/1.5 var(--f-ui); background: var(--paper); color: var(--ink); border: 1px solid var(--line); border-radius: 6px; padding: 8px }
button:focus-visible, input:focus-visible, textarea:focus-visible { outline: 2px solid var(--cobalt); outline-offset: 2px }
</style>

<div class="wrap">
  <header>
    <h1>喜乐小镇 · 内容清单</h1><p class="lead" style="color:var(--seal)"><b>已审（2026-11-27）：三类全部保留。</b></p>
    <p class="lead">这是 App 里要做的 <b>诗词 300 首、成语 500 个、故事 300 个</b>（按你的意思扩充了，新加的标着红色的“新”）。默认全部保留。哪个不想要，就点它下面的“不要”；想换成别的、或有话要说，点“写备注”。看完后点最下面的<b>“复制我的意见”</b>，把复制的文字发给我就行。你的勾选会存在这个浏览器里，分几次看也不会丢。</p>
    <div class="legend"><span><i class="band">小芽起</i>小宝现在就能玩（2 岁起）</span><span><i class="band">小苗起</i>3 岁起，大宝现在这一档</span><span><i class="band">小树起</i>5 岁起</span></div>
  </header>
  <nav class="tabs" role="tablist">
    <button role="tab" id="tab-poem" data-k="poem" aria-selected="true">诗词<small id="n-poem"></small></button>
    <button role="tab" id="tab-idiom" data-k="idiom" aria-selected="false">成语<small id="n-idiom"></small></button>
    <button role="tab" id="tab-story" data-k="story" aria-selected="false">故事<small id="n-story"></small></button>
  </nav>
  <div class="tools">
    <input type="search" id="q" placeholder="搜一搜：题目、作者、成语……">
    <div id="chips" class="tools"></div>
    <span class="count" id="shown"></span>
  </div>
  <section id="list" class="list"></section>
  <div class="extra">
    <label for="extra">还想加进来的（写名字就行）</label>
    <textarea id="extra" placeholder="比如：想加《咏柳》……"></textarea>
  </div>
</div>
<div class="bar"><div class="in">
  <span class="sum" id="sum"></span>
  <button id="copy" type="button">复制我的意见</button>
  <span class="msg" id="msg" hidden></span>
  <textarea id="fallback" hidden readonly></textarea>
</div></div>

<script>
const DATA = __DATA__;
const BAND = {芽: '小芽起', 苗: '小苗起', 树: '小树起'};
const NAME = {poem: '诗词', idiom: '成语', story: '故事'};
const GROUPS = {
  poem: ['课本', '四季', '节日', '江西', '生命', '趣味'],
  idiom: ['故事', '数字', '动物', '季节', '颜色', '心情', '品格', '节日', '身体动作', '山水自然', '声音', '家和朋友', '吃饭生活'],
  story: ['三字经与勤学孝亲', '寓言', '神话传说', '节日传说', '古代小朋友和历史', '民间传说', '科学和发明', '我们江西'],
};
const GLABEL = {课本: '小学课本', 四季: '四季节气', 节日: '节日', 江西: '我们江西', 生命: '生命教育', 趣味: '趣味',
  故事: '有故事的', 数字: '数字', 动物: '动物生肖', 季节: '季节天气', 颜色: '颜色样子', 心情: '心情', 品格: '好品格'};
let st = {drop: {}, note: {}, extra: {poem: '', idiom: '', story: ''}};
try { st = Object.assign(st, JSON.parse(localStorage.getItem('xile-review') || '{}')) } catch (e) {}
const save = () => { try { localStorage.setItem('xile-review', JSON.stringify(st)) } catch (e) {} };
let tab = 'poem', group = '', band = '', onlyNew = false, onlyFlag = false;
const $ = s => document.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;'}[c]));

function chips() {
  const c = $('#chips');
  c.innerHTML = ['', ...GROUPS[tab]].map(g => `<button class="chip" data-g="${g}" aria-pressed="${g === group}">${g ? GLABEL[g] || g : '全部'}</button>`).join('')
    + `<button class="chip" data-new="1" aria-pressed="${onlyNew}">只看新加的</button>`
    + `<button class="chip" data-flag="1" aria-pressed="${onlyFlag}">只看拿不准的</button>`
    + ['芽', '苗', '树'].map(b => `<button class="chip" data-b="${b}" aria-pressed="${b === band}">${BAND[b]}</button>`).join('');
  c.onclick = e => {
    const t = e.target.closest('.chip'); if (!t) return;
    if (t.dataset.new) onlyNew = !onlyNew; else if (t.dataset.flag) onlyFlag = !onlyFlag;
    else if (t.dataset.g !== undefined) group = t.dataset.g; else band = band === t.dataset.b ? '' : t.dataset.b;
    chips(); render();
  };
}

function card(x, i) {
  const meta = tab === 'poem'
    ? `<p class="poem">${esc(x.text)}</p><p class="meta">${esc(GLABEL[x.g])}${x.tags ? ' · 关联<em>' + esc(x.tags) + '</em>' : ''}${x.note ? ' · ' + esc(x.note) : ''}</p><span class="verdict">原文核对：${esc(x.v)}</span>`
    : tab === 'idiom'
    ? `<p class="meta">${esc(x.exp)}</p>${x.note ? `<p class="meta"><em>${esc(x.note)}</em></p>` : ''}`
    : `<p class="meta">出处：${esc(x.src)}</p>${x.note || x.idiom ? `<p class="meta">${x.note ? '<em>' + esc(x.note) + '</em>' : ''}${x.idiom ? (x.note ? ' · ' : '') + '和成语“' + esc(x.idiom) + '”共用' : ''}</p>` : ''}`;
  const sub = tab === 'poem' ? `<span class="by">${esc(x.by)}</span>` : tab === 'idiom' ? `<span class="py">${esc(x.py)}</span>` : `<span class="by">${esc(x.g)}</span>`;
  const note = st.note[x.id] || '';
  const flag = x.flag ? `<p class="flag">拿不准：${esc(x.flag)}</p>` : '';
  return `<article class="item${st.drop[x.id] ? ' dropped' : ''}" data-id="${x.id}">
    <div class="head"><span class="no">${x.id.slice(1)}</span><h3>${esc(x.t)}</h3>${x.new ? '<span class="newtag">新</span>' : ''}${sub}<span class="band">${BAND[x.b]}</span></div>
    ${meta}${flag}
    <div class="actions"><button class="drop" aria-pressed="${!!st.drop[x.id]}">不要</button><button class="nb">${note ? '改备注' : '写备注'}</button></div>
    <textarea id="note-${x.id}" placeholder="比如：换成××" ${note ? '' : 'hidden'}>${esc(note)}</textarea>
    <span class="stamp">不要</span></article>`;
}

function render() {
  const q = $('#q').value.trim();
  const items = DATA[tab].filter(x => (!group || x.g === group) && (!band || x.b === band) && (!onlyNew || x.new) && (!onlyFlag || x.flag)
    && (!q || JSON.stringify(x).includes(q)));
  const L = $('#list');
  L.className = 'list' + (tab === 'idiom' ? ' grid' : '');
  L.innerHTML = items.length ? items.map(card).join('') : '<p class="empty">没有找到，换个词试试。</p>';
  $('#shown').textContent = `显示 ${items.length} 个`;
  $('#extra').value = st.extra[tab] || '';
  $('#extra').placeholder = {poem: '比如：想加《咏柳》……', idiom: '比如：想加“画饼充饥”……', story: '比如：想加“田忌赛马”……'}[tab];
  counts();
}

function counts() {
  let drops = 0, notes = 0;
  for (const k in DATA) {
    const d = DATA[k].filter(x => st.drop[x.id]).length;
    drops += d; notes += DATA[k].filter(x => (st.note[x.id] || '').trim()).length;
    $('#n-' + k).textContent = d ? `保留 ${DATA[k].length - d} / ${DATA[k].length}` : `${DATA[k].length} 个`;
  }
  const ex = Object.values(st.extra).filter(s => s.trim()).length;
  $('#sum').innerHTML = drops || notes || ex ? `不要 <b>${drops}</b> 个 · 备注 <b>${notes}</b> 条${ex ? ' · 有想加的' : ''}` : '还没有改动，全部保留';
}

$('#list').addEventListener('click', e => {
  const it = e.target.closest('.item'); if (!it) return;
  const id = it.dataset.id;
  if (e.target.classList.contains('drop')) {
    st.drop[id] = !st.drop[id]; if (!st.drop[id]) delete st.drop[id];
    it.classList.toggle('dropped', !!st.drop[id]); e.target.setAttribute('aria-pressed', !!st.drop[id]);
    save(); counts();
  } else if (e.target.classList.contains('nb')) {
    const t = it.querySelector('textarea'); t.hidden = false; t.focus();
  }
});
$('#list').addEventListener('input', e => {
  if (e.target.tagName !== 'TEXTAREA') return;
  const id = e.target.closest('.item').dataset.id;
  st.note[id] = e.target.value; if (!e.target.value.trim()) delete st.note[id];
  save(); counts();
});
$('#extra').addEventListener('input', e => { st.extra[tab] = e.target.value; save(); counts() });
$('#q').addEventListener('input', render);
document.querySelector('.tabs').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  tab = b.dataset.k; group = ''; band = ''; onlyNew = false; onlyFlag = false;
  document.querySelectorAll('.tabs button').forEach(x => x.setAttribute('aria-selected', x === b));
  chips(); render(); window.scrollTo({top: 0});
});

function report() {
  const out = ['【喜乐小镇清单意见】'];
  for (const k in DATA) {
    const d = DATA[k].filter(x => st.drop[x.id]);
    const n = DATA[k].filter(x => (st.note[x.id] || '').trim());
    const ex = (st.extra[k] || '').trim();
    if (!d.length && !n.length && !ex) { out.push(`${NAME[k]}：全部保留`); continue; }
    out.push(`${NAME[k]}：`);
    if (d.length) out.push('  不要：' + d.map(x => `${x.id} ${x.t}`).join('、'));
    n.forEach(x => out.push(`  备注 ${x.id} ${x.t}：${st.note[x.id].trim()}`));
    if (ex) out.push('  想加：' + ex);
  }
  return out.join('\n');
}
$('#copy').addEventListener('click', () => {
  const text = report(), msg = $('#msg'), fb = $('#fallback');
  const ok = () => { msg.hidden = false; msg.textContent = '已复制。把它发给我就行（微信发给自己，再粘贴到电脑上的对话里）。'; fb.hidden = true };
  const fail = () => { msg.hidden = false; msg.textContent = '没能自动复制，请长按下面的文字全选复制：'; fb.hidden = false; fb.value = text; fb.select() };
  try { navigator.clipboard.writeText(text).then(ok, fail) } catch (e) { fail() }
});

chips(); render();
</script>
'''

if __name__ == '__main__':
    main()
