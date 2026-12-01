// 小镇里的一个地方：一排知识点卡片，左右滑动挑一个
import { h, s, sleep } from '../core/dom.js'
import { S, stampsOf } from '../core/store.js'
import { say, sfx } from '../core/audio.js'
import { itemsIn, MODULES } from '../core/content.js'
import { JIEQI, dayInfo, FESTIVALS } from '../core/calendar.js'
import { artBox } from '../art/scenery.js'
import { character } from '../art/characters.js'
import { sayText } from '../core/text.js'
import { showText, buddyOf } from '../core/kids.js'
import { go, back } from '../core/router.js'
import { itemScreen } from './item.js'
import { literacyScreen } from './literacy.js'

const css = `
.place .shelf { flex: 1; display: flex; gap: 2.2rem; align-items: center; overflow-x: auto; padding: 1rem 4rem 2rem 12rem; scrollbar-width: none; }
.place .shelf::-webkit-scrollbar { display: none; }
.place .card { flex: none; width: 17rem; height: 21rem; border-radius: 2rem; box-shadow: 0 .5rem 0 rgba(80,55,20,.16); position: relative;
  display: flex; flex-direction: column; align-items: center; padding: 1.2rem 1rem 1rem; gap: .6rem; transition: transform .12s; }
.place .card:active { transform: scale(.96); }
.place .card svg { flex: 1; width: 100%; min-height: 0; }
.place .card .t { font: 2.4rem var(--font-kai); background: rgba(255,255,255,.75); border-radius: 1rem; padding: .1rem 1rem; }
.place .card .seal { position: absolute; right: -.6rem; top: -.6rem; }
.place .card.now { box-shadow: 0 0 0 .4rem var(--gold), 0 .5rem 0 rgba(80,55,20,.16); }
.place .card .now-tag { position: absolute; left: -.4rem; top: -.6rem; background: var(--red); color: #fff; font-size: 1.2rem; padding: .2rem .8rem; border-radius: 1rem; }
.place .empty { margin: auto; font: 2.4rem var(--font-kai); color: var(--ink-2); }
.place .groups { display: flex; gap: .6rem; flex: 1 1 0; min-width: 0; overflow-x: auto; flex-wrap: nowrap; padding: .3rem .4rem .5rem; margin-left: 1rem; scrollbar-width: none; -webkit-overflow-scrolling: touch; touch-action: pan-x; }
.place .groups::-webkit-scrollbar { display: none; }
.place .groups button { flex: none; white-space: nowrap; font: 1.45rem var(--font-kai); padding: .3rem 1rem; border-radius: 1.3rem; background: var(--paper-2); box-shadow: var(--shadow); }
.place .groups button.on { background: var(--blue); color: #fff; }
.place .buddy { position: absolute; left: max(.6rem, env(safe-area-inset-left)); bottom: .4rem; }
`
document.head.append(Object.assign(document.createElement('style'), { textContent: css }))

function sortKey(module, it) {
  if (module === 'jieqi' && it.date?.name) {
    // 从当前节气开始排
    const cur = JIEQI.indexOf(dayInfo().period)
    return (JIEQI.indexOf(it.date.name) - cur + 24) % 24
  }
  if (module === 'festival' && it.date?.name) return FESTIVALS.findIndex(f => f.name === it.date.name)
  return it.order ?? 999
}

export function placeScreen({ module }) {
  if (module === 'literacy') return literacyScreen()
  const el = h('div', { class: 'place paper' })
  const info = dayInfo()
  const items = itemsIn(module).sort((a, b) => sortKey(module, a) - sortKey(module, b))
  const groups = [...new Set(items.map(i => i.group).filter(Boolean))]
  let group = null
  const shelf = h('div', { class: 'shelf' })
  const top = h('div', { class: 'topbar' },
    h('button', { class: 'round-btn', onClick: () => back(), 'aria-label': '返回' }, s('svg', { viewBox: '0 0 24 24', html: '<path d="M15 5l-7 7 7 7" stroke="#6d5f4e" stroke-width="3" fill="none" stroke-linecap="round"/>' })),
    h('button', { class: 'title', onClick: () => say('common:m_' + module) }, MODULES[module].name),
    h('div', { class: 'spacer' }))
  if (groups.length > 1) {
    const gbar = h('div', { class: 'groups' })
    const mk = (g, label) => { const b = h('button', { class: g === group ? 'on' : '' }, label); b.addEventListener('click', () => { group = g; sfx('tap'); render(); gbar.querySelectorAll('button').forEach(x => x.classList.toggle('on', x === b)) }); return b }
    gbar.append(mk(null, '全部'), ...groups.map(g => mk(g, g === '江西' ? '我们江西' : g)))
    top.querySelector('.spacer')?.remove()
    top.append(gbar)
  }
  function render() {
    const stamps = stampsOf(S.kid === 'both' ? 'xi' : S.kid)
    shelf.innerHTML = ''
    const list = items.filter(i => !group || i.group === group)
    if (!list.length) { shelf.append(h('div', { class: 'empty' }, '这里的内容还在准备中……')); return }
    for (const it of list) {
      const isNow = it.date && (info.festivals.includes(it.date.name) || info.jieqi === it.date.name || info.period === it.date.name)
      const title = showText() && it.titleLine ? sayText(it.titleLine, { cls: 't' }) : h('div', { class: 't' }, it.title)
      const card = h('button', { class: ['card', isNow && 'now'], style: { background: it.cover?.bg || 'var(--paper-2)' } },
        artBox(it.cover?.art || 'book', it.cover?.arg), title,
        stamps[it.id] ? h('div', { class: 'seal small' }, (it.stamp || it.title).slice(0, 2)) : null,
        isNow ? h('div', { class: 'now-tag' }, '就是现在') : null)
      card.addEventListener('click', e => {
        if (e.target.closest('.say')) return
        sfx('pop'); go(itemScreen, { id: it.id })
      })
      shelf.append(card)
    }
  }
  render()
  el.append(top, shelf, character(S.kid === 'both' ? 'tuantuan' : buddyOf(S.kid), { size: '8rem', cls: 'buddy' }))
  return { el, onShow: () => { render() } }
}
