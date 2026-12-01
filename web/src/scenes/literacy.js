// 识字小屋：字宝宝卡片（按组翻看）。点一下听"欢，大宝的欢"，收进"我的字宝宝"；
// 字卡连回它出现过的诗和故事；小苗看图变字，小树描红（hanzi-writer，先看笔顺再用手指描）
import { h, s, animate, sleep } from '../core/dom.js'
import { S, log, charsOf } from '../core/store.js'
import { say, sfx, stopVoice } from '../core/audio.js'
import { band, showPinyin, buddyOf } from '../core/kids.js'
import { artBox } from '../art/scenery.js'
import { character } from '../art/characters.js'
import { back, go } from '../core/router.js'
import { visible, itemsIn, MODULES } from '../core/content.js'
import { itemScreen } from './item.js'

const css = `
.lit .lit-tabs { display: flex; gap: .7rem; overflow-x: auto; padding: 0 3rem .4rem 11rem; scrollbar-width: none; flex: none; }
.lit .lit-tabs::-webkit-scrollbar { display: none; }
.lit .lit-tabs button { flex: none; font: 1.8rem var(--font-kai); padding: .4rem 1.3rem; border-radius: 1.4rem; background: var(--paper-2); box-shadow: var(--shadow); }
.lit .lit-tabs button.on { background: var(--blue); color: #fff; }
.lit .lit-tabs button.game { background: #f6dfb0; }
.lit .wall { flex: 1; overflow-y: auto; padding: .8rem 3rem 2rem 11rem; scrollbar-width: none; }
.lit .wall::-webkit-scrollbar { display: none; }
.lit .row { display: flex; flex-wrap: wrap; gap: 1.2rem; }
.lit .zi { width: 10rem; height: 12rem; border-radius: 1.4rem; background: var(--paper-2); box-shadow: var(--shadow); position: relative;
  display: flex; flex-direction: column; align-items: center; justify-content: center; }
.lit .zi .c { font: 6rem/1 var(--font-kai); }
.lit .zi .p { font-size: 1.4rem; color: var(--ink-2); height: 1.8rem; }
.lit .zi svg { position: absolute; right: .3rem; bottom: .3rem; width: 3.6rem; height: 3.6rem; opacity: .9; }
.lit .zi.got { box-shadow: 0 0 0 .3rem var(--gold), var(--shadow); }
.lit .zi .grid { position: absolute; inset: 1.2rem 1.6rem 2.6rem; border: 1px dashed rgba(196,64,47,.25); pointer-events: none;
  background: linear-gradient(rgba(196,64,47,.15), rgba(196,64,47,.15)) center/1px 100% no-repeat, linear-gradient(rgba(196,64,47,.15), rgba(196,64,47,.15)) center/100% 1px no-repeat; }
.lit .count { font: 1.8rem var(--font-kai); color: var(--red); }
.lit .buddy { position: absolute; left: max(.6rem, env(safe-area-inset-left)); bottom: .4rem; }
.lit .big { position: fixed; inset: 0; background: rgba(60,45,25,.5); z-index: 60; display: grid; place-items: center; animation: fadein .2s; }
.lit .big .in { background: var(--paper-2); border-radius: 2rem; padding: 1.6rem 3rem; display: flex; flex-direction: column; gap: 1rem; align-items: center; max-width: 92vw; max-height: 94vh; }
.lit .big .top { display: flex; gap: 3rem; align-items: center; }
.lit .big .c { font: 14rem/1 var(--font-kai); position: relative; }
.lit .big .w { font: 3rem var(--font-kai); }
.lit .big .pic svg { width: 13rem; height: 13rem; }
.lit .big .morph .pic { animation: lit-pic 2.4s ease-in-out both; }
.lit .big .morph .zc { animation: lit-zi 2.4s ease-in-out both; }
@keyframes lit-pic { 0% { transform: translateX(9rem) scale(1.25); } 45% { transform: translateX(9rem) scale(1.25); } 100% { transform: none; } }
@keyframes lit-zi { 0%, 45% { opacity: 0; transform: scale(.6); } 100% { opacity: 1; transform: none; } }
.lit .big .seen { display: flex; gap: .8rem; flex-wrap: wrap; justify-content: center; align-items: center; }
.lit .big .seen span { font: 1.6rem var(--font-kai); color: var(--ink-2); }
.lit .big .seen button { font: 1.8rem var(--font-kai); padding: .4rem 1.2rem; border-radius: 1.2rem; background: #fff; box-shadow: var(--shadow); }
.lit .big .acts { display: flex; gap: 1.2rem; }
.lit .big .acts button { font: 2rem var(--font-kai); padding: .5rem 1.6rem; border-radius: 1.4rem; background: var(--green); color: #fff; box-shadow: var(--shadow); }
.lit .trace { width: min(30rem, 58vh); height: min(30rem, 58vh); background: #fff; border-radius: 1.4rem; box-shadow: inset 0 0 0 2px #e6d8bd; position: relative; }
.lit .trace::before { content: ''; position: absolute; inset: 0; pointer-events: none;
  background: linear-gradient(rgba(196,64,47,.18), rgba(196,64,47,.18)) center/1px 100% no-repeat, linear-gradient(rgba(196,64,47,.18), rgba(196,64,47,.18)) center/100% 1px no-repeat; }
`
document.head.append(Object.assign(document.createElement('style'), { textContent: css }))

let data = null
let HW = null
const hex = ch => ch.codePointAt(0).toString(16)

export function literacyScreen() {
  const el = h('div', { class: 'lit paper' })
  const tabs = h('div', { class: 'lit-tabs' })
  const wall = h('div', { class: 'wall' })
  const kid = S.kid === 'both' ? 'xi' : S.kid
  const count = h('div', { class: 'count' })
  el.append(h('div', { class: 'topbar' },
    h('button', { class: 'round-btn', onClick: () => back(), 'aria-label': '返回' }, s('svg', { viewBox: '0 0 24 24', html: '<path d="M15 5l-7 7 7 7" stroke="#6d5f4e" stroke-width="3" fill="none" stroke-linecap="round"/>' })),
    h('button', { class: 'title', onClick: () => say('common:m_literacy') }, '识字小屋'), h('div', { class: 'spacer' }), count),
    tabs, wall, character(S.kid === 'both' ? 'tuantuan' : buddyOf(S.kid), { size: '8rem', cls: 'buddy' }))
  const b = band()
  const py = b === 'tree' || showPinyin()
  let group = null

  async function render() {
    if (!data) data = await (await fetch('content/literacy.json')).json()
    const got = charsOf(kid)
    count.textContent = `我的字宝宝：${Object.keys(got).length} 个`
    // 小芽档只放名字、家人和看得见画的字
    const groups = b === 'sprout' ? data.groups.filter(g => data.sprout?.includes(g) ?? true) : data.groups
    if (!groups.includes(group)) group = groups[0]
    tabs.innerHTML = ''
    // 识字游戏（知识点，module literacy）
    for (const it of itemsIn('literacy').sort((x, y) => (x.order ?? 99) - (y.order ?? 99))) {
      const bt = h('button', { class: 'game' }, it.title)
      bt.addEventListener('click', () => { sfx('pop'); go(itemScreen, { id: it.id }) })
      tabs.append(bt)
    }
    for (const g of groups) {
      const bt = h('button', { class: g === group ? 'on' : '' }, g)
      bt.addEventListener('click', () => { group = g; sfx('tap'); render(); wall.scrollTop = 0 })
      tabs.append(bt)
    }
    wall.innerHTML = ''
    const row = h('div', { class: 'row' })
    for (const c of data.cards.filter(x => x.group === group)) {
      const card = h('button', { class: ['zi', got[c.ch] && 'got'] },
        h('div', { class: 'grid' }), h('div', { class: 'p' }, py ? c.py : ''), h('div', { class: 'c' }, c.ch),
        c.art ? artBox(c.art) : null)
      card.addEventListener('click', () => open(c, card))
      row.append(card)
    }
    wall.append(row)
    tabs.querySelector('.on')?.scrollIntoView({ inline: 'nearest', block: 'nearest' })
  }

  async function open(c, card) {
    sfx('pop'); animate(card, 'anim-pop')
    const morph = b !== 'tree' && c.art
    const zc = h('div', { class: 'zc', style: { display: 'flex', flexDirection: 'column', alignItems: 'center' } },
      h('div', { style: { font: '2.4rem var(--font-ui)', color: 'var(--ink-2)', height: '3rem' } }, b === 'sprout' ? '' : c.py),
      h('div', { class: 'c' }, c.ch), h('div', { class: 'w' }, c.word))
    const top = h('div', { class: ['top', morph && 'morph'] }, zc, c.art ? h('div', { class: 'pic' }, artBox(c.art)) : null)
    const inner = h('div', { class: 'in' }, top)
    // 在哪里见过：连回诗和故事（只放这个孩子能看到的）
    const ok = new Set(visible().map(it => it.id))
    const seen = (c.links || []).map(l => l).filter(l => ok.has(l.id)).slice(0, 3)
    if (seen.length && b !== 'sprout') {
      const row = h('div', { class: 'seen' }, h('span', '在这里见过：'))
      for (const l of seen) {
        const bt = h('button', (MODULES[l.m]?.short ? MODULES[l.m].short + '·' : '') + l.t)
        bt.addEventListener('click', e => { e.stopPropagation(); ov.remove(); stopVoice(); go(itemScreen, { id: l.id }) })
        row.append(bt)
      }
      inner.append(row)
    }
    if (b === 'tree') {
      const bt = h('button', '描一描')
      bt.addEventListener('click', e => { e.stopPropagation(); trace(c, inner) })
      inner.append(h('div', { class: 'acts' }, bt))
    }
    const ov = h('div', { class: 'big' }, inner)
    ov.addEventListener('click', e => { if (e.target === ov) { ov.remove(); stopVoice() } })
    el.append(ov)
    const first = !charsOf(kid)[c.ch]
    await log('char', { ch: c.ch, from: 'literacy' }, S.kid === 'both' ? 'both' : S.kid)
    if (morph) await sleep(1100)
    await say({ role: '旁白', text: c.word, a: c.a, dir: 'lt' })
    if (first) { sfx('good'); card.classList.add('got'); await say('common:s03') }
    render()
  }

  // 描红：先看笔顺，再用手指描；描完夸一句
  async function trace(c, inner) {
    if (!HW) HW = (await import('hanzi-writer')).default
    inner.innerHTML = ''
    const box = h('div', { class: 'trace' })
    const again = h('button', '再描一次')
    inner.append(h('div', { class: 'w' }, `${c.ch}  ${c.word}`), box, h('div', { class: 'acts' }, again))
    const size = box.getBoundingClientRect().width || 300
    const w = HW.create(box, c.ch, {
      width: size, height: size, padding: size * .06, showOutline: true, showCharacter: false,
      strokeColor: '#3d3024', outlineColor: '#e6d8bd', drawingColor: '#c4402f', drawingWidth: Math.round(size / 11),
      strokeAnimationSpeed: .9, delayBetweenStrokes: 250, highlightColor: '#f2a93b',
      charDataLoader: (ch, done, fail) => fetch(`hanzi/${hex(ch)}.json`).then(r => r.json()).then(done).catch(fail),
    })
    const run = () => w.animateCharacter({ onComplete: () => {
      say('common:lt02')
      w.quiz({ showHintAfterMisses: 2, highlightOnComplete: true,
        onCorrectStroke: () => sfx('tap'),
        onComplete: async () => { sfx('good'); await say(pickPraise()) } })
    } })
    again.addEventListener('click', e => { e.stopPropagation(); w.hideCharacter(); run() })
    run()
  }
  const pickPraise = () => ['common:p01', 'common:p02', 'common:p03'][Math.floor(Math.random() * 3)]

  render()
  setTimeout(() => say('common:lt01'), 400)
  return { el, onShow: render }
}
