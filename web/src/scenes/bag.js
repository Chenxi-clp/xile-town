// 我的小书包：节气护照、我的小院、我的作品、字宝宝
import { h, s, sleep } from '../core/dom.js'
import { S, stampsOf, eventsOf, blobURL, charsOf, teachOf } from '../core/store.js'
import { say, sfx } from '../core/audio.js'
import { JIEQI } from '../core/calendar.js'
import { allItems } from '../core/content.js'
import { kidName } from '../core/kids.js'
import { P, artBox, partHTML } from '../art/scenery.js'
import { artStyle } from '../art/style.js'
import { localizeInk } from '../art/ink/bake.js'
import { back } from '../core/router.js'

const css = `
.bag .tabs { display: flex; gap: .8rem; }
.bag .tabs button { font: 1.9rem var(--font-kai); padding: .5rem 1.4rem; border-radius: 1.4rem; background: var(--paper-2); box-shadow: var(--shadow); }
.bag .tabs button.on { background: var(--red); color: #fff; }
.bag .body { flex: 1; position: relative; overflow: hidden; }
.bag .passport { position: absolute; inset: 1rem 3rem 1.4rem; display: grid; grid-template-columns: repeat(8, 1fr); grid-template-rows: repeat(3, 1fr); gap: .8rem; }
.bag .slot { border: .2rem dashed #d8c49a; border-radius: 1rem; display: flex; flex-direction: column; align-items: center; justify-content: center; font: 1.7rem var(--font-kai); color: #b8a47a; position: relative; }
.bag .slot.got { border-style: solid; border-color: var(--red-2); background: rgba(255,255,255,.4); color: var(--ink); }
.bag .slot .seal { width: 5.2rem; height: 5.2rem; font-size: 1.8rem; border-width: .25rem; }
.bag .yard { position: absolute; inset: 0; }
.bag .yard svg { width: 100%; height: 100%; }
.bag .yard .cap { position: absolute; top: 1rem; left: 50%; transform: translateX(-50%); font: 2rem var(--font-kai); background: rgba(251,244,227,.9); padding: .3rem 1.4rem; border-radius: 1rem; }
.bag .works { position: absolute; inset: 1rem 3rem; overflow-y: auto; display: flex; flex-wrap: wrap; gap: 1.4rem; align-content: flex-start; }
.bag .work { width: 14rem; height: 14rem; border-radius: 1.4rem; background: var(--paper-2); box-shadow: var(--shadow); display: flex; flex-direction: column; align-items: center; justify-content: center; gap: .4rem; overflow: hidden; }
.bag .work img { width: 100%; height: 75%; object-fit: cover; background: #2b3a5c; }
.bag .work .t { font: 1.6rem var(--font-kai); }
.bag .work .d { font-size: 1.1rem; color: var(--ink-2); }
.bag .none { margin: auto; font: 2.2rem var(--font-kai); color: var(--ink-2); padding-top: 6rem; text-align: center; width: 100%; }
`
const MODCOL = { jieqi: '#7cc576', festival: '#e8604c', poem: '#4fa3d9', idiom: '#f2b134', story: '#a679d2', academy: '#d98a4f', museum: '#3fb8af', literacy: '#e87aa6', shop: '#c9a63a' }
const TKEY = { 爷爷: 'ye', 奶奶: 'nai', 外公: 'wg', 外婆: 'wp', 爸爸: 'ba', 妈妈: 'ma', 老师: 'ls' }
const TORDER = Object.keys(TKEY)
// 树枝位置：[从树干的高度, 末梢x, 末梢y]（左右交替，最后一根在树顶）
const SLOTS = [[560, 1180, 450], [560, 420, 450], [430, 1260, 270], [430, 340, 270], [320, 1030, 170], [320, 570, 170], [270, 800, 150]]
const treeCss = `
.bag .lxtree { position: absolute; inset: 0; }
.bag .lxtree svg { width: 100%; height: 100%; }
.bag .lxleaf { cursor: pointer; transform-box: fill-box; transform-origin: center; animation: lxpop .6s cubic-bezier(.3,1.6,.5,1) both; }
.bag .lxlab { cursor: pointer; }
@keyframes lxpop { from { transform: scale(0); opacity: 0 } to { transform: scale(1); opacity: 1 } }
.bag .lxleaf.hit { animation: lxhit .5s; }
@keyframes lxhit { 50% { transform: scale(1.5) rotate(15deg) } }
`
document.head.append(Object.assign(document.createElement('style'), { textContent: treeCss }))
document.head.append(Object.assign(document.createElement('style'), { textContent: css }))

export function bagScreen() {
  const el = h('div', { class: 'bag paper' })
  const kid = S.kid === 'both' ? 'xi' : S.kid
  const body = h('div', { class: 'body' })
  const tabs = h('div', { class: 'tabs' })
  const TABS = [['passport', '节气护照', 'bag1'], ['yard', '我的小院', 'bag2'], ['works', '我的作品', 'bag3'], ['tree', '联系树', 'lx_tab']]
  for (const [k, label, v] of TABS) {
    const b = h('button', {}, label)
    b.addEventListener('click', () => { sfx('tap'); say('common:' + v); show(k); tabs.querySelectorAll('button').forEach(x => x.classList.toggle('on', x === b)) })
    tabs.append(b)
  }
  el.append(h('div', { class: 'topbar' },
    h('button', { class: 'round-btn', onClick: () => back(), 'aria-label': '返回' }, s('svg', { viewBox: '0 0 24 24', html: '<path d="M15 5l-7 7 7 7" stroke="#6d5f4e" stroke-width="3" fill="none" stroke-linecap="round"/>' })),
    h('div', { class: 'title' }, `${kidName(kid)}的小书包`), h('div', { class: 'spacer' }), tabs), body)

  function show(k) {
    body.innerHTML = ''
    const stamps = stampsOf(kid)
    if (k === 'passport') {
      const grid = h('div', { class: 'passport' })
      for (const j of JIEQI) {
        const it = allItems().find(x => x.module === 'jieqi' || x.alsoIn?.includes('jieqi') ? x.date?.name === j : false)
        const got = it && stamps[it.id]
        grid.append(h('div', { class: ['slot', got && 'got'] }, got ? h('div', { class: 'seal' }, j) : j))
      }
      body.append(grid)
    } else if (k === 'yard') {
      const n = Object.keys(stamps).length
      const svg = s('svg', { viewBox: '0 0 1600 720', preserveAspectRatio: 'xMidYMid slice' })
      let m = `<rect width="1600" height="720" fill="#d4ebe8"/><path d="M0 420 L1600 420 L1600 720 L0 720 Z" fill="#b8d99a"/>
        <path d="M0 420 L1600 420" stroke="#c9a06a" stroke-width="14"/>${Array.from({ length: 33 }, (_, i) => `<rect x="${i * 50}" y="360" width="16" height="70" rx="4" fill="#c9a06a"/>`).join('')}`
      const things = ['flowers', 'chrysanthemum', 'tree', 'butterfly', 'chick', 'rabbit', 'lotus', 'bamboo', 'duck', 'plum']
      for (let i = 0; i < n; i++) {
        const x = 120 + (i * 137) % 1380, y = 500 + ((i * 53) % 180)
        const name = things[i % things.length]
        const sc = ['tree', 'bamboo', 'plum'].includes(name) ? .5 : .9
        m += `<g transform="translate(${x} ${y}) scale(${sc})">${partHTML(name, name === 'tree' ? 'spring' : undefined)}</g>`
      }
      svg.innerHTML = m
      if (artStyle() === 'ink') localizeInk(svg)
      body.append(h('div', { class: 'yard' }, svg, h('div', { class: 'cap' }, n ? `学会了 ${n} 样东西，小院里有 ${n} 样宝贝` : '学会一样东西，小院里就多一朵花')))
    } else if (k === 'tree') {
      body.append(treeView(kid))
    } else {
      const box = h('div', { class: 'works' })
      const list = [...eventsOf(kid, 'record'), ...eventsOf(kid, 'art'), ...eventsOf(kid, 'photo')].sort((a, b) => b.t - a.t)
      if (!list.length) box.append(h('div', { class: 'none' }, '还没有作品。读一首诗、画一朵雪花，就会放在这里。'))
      for (const e of list) {
        const d = new Date(e.t)
        const card = h('button', { class: 'work' })
        if (e.type === 'record') card.append(artBox('drum'), h('div', { class: 't' }, '🎙 ' + (e.title || '录音')))
        else { const img = h('img'); blobURL(e.blob).then(u => u && (img.src = u)); card.append(img, h('div', { class: 't' }, e.title || '画')) }
        card.append(h('div', { class: 'd' }, `${d.getMonth() + 1}月${d.getDate()}日`))
        if (e.type === 'record') card.addEventListener('click', async () => { const u = await blobURL(e.blob); u && say(u) })
        box.append(card)
      }
      body.append(box)
    }
  }
  tabs.firstChild.classList.add('on')
  show('passport')
  return { el }
}

function treeView(kid) {
  const idx = Object.fromEntries(allItems().map(i => [i.id, i]))
  const teach = teachOf(kid)
  const groups = {}
  for (const [id, w] of Object.entries(teach)) (groups[w] ||= []).push(id)
  const who = TORDER.filter(w => groups[w])
  const svg = s('svg', { viewBox: '0 0 1600 720', preserveAspectRatio: 'xMidYMid meet' })
  const wood = '#8a5a34'
  let m = `<rect width="1600" height="720" fill="#e3f1ee"/><ellipse cx="800" cy="710" rx="900" ry="70" fill="#b8d99a"/>`
  const root = h('div', { class: 'lxtree' }, svg)
  if (!who.length) {
    m += `<path d="M800 700 Q790 600 800 520" stroke="${wood}" stroke-width="16" fill="none" stroke-linecap="round"/>
      <ellipse cx="760" cy="520" rx="46" ry="24" fill="#7cc576" transform="rotate(-30 760 520)"/><ellipse cx="842" cy="508" rx="46" ry="24" fill="#8fd486" transform="rotate(30 842 508)"/>`
    svg.innerHTML = m
    root.append(h('div', { class: 'none', style: { position: 'absolute', top: 0, left: 0, paddingTop: '3rem', fontSize: '2.2rem' } }, '请爸爸妈妈告诉我，是谁教会了我。'))
    setTimeout(() => svg.isConnected && say('common:lx_empty'), 400)
    return root
  }
  m += `<path d="M770 710 Q790 600 785 300 L815 300 Q810 600 840 710 Z" fill="${wood}"/>`
  let delay = 0
  who.forEach((w, bi) => {
    const [ay, ex, ey] = SLOTS[bi]
    const ax = 800, cx = (ax + ex) / 2, cy = Math.min(ay, ey) - 40
    m += `<path d="M${ax} ${ay} Q${cx} ${cy} ${ex} ${ey}" stroke="${wood}" stroke-width="${bi === 6 ? 14 : 18}" fill="none" stroke-linecap="round"/>`
    const bez = t => { const u = 1 - t; return [u * u * ax + 2 * u * t * cx + t * t * ex, u * u * ay + 2 * u * t * cy + t * t * ey] }
    const ids = groups[w], n = ids.length
    const per = 4, cols = Math.ceil(n / per)
    const span = 0.78, step = span / Math.max(cols, 1)
    const len = Math.hypot(ex - ax, ey - ay)
    const r = Math.max(14, Math.min(38, step * len * 0.3, 540 / Math.max(n, 6)))
    ids.forEach((id, j) => {
      const col = Math.floor(j / per), slot = j % per
      const t = 0.2 + step * (col + 0.5)
      const [px, py] = bez(Math.min(t, 0.95))
      const side = slot % 2 ? 1 : -1, ring = slot < 2 ? 1 : 2
      const off = side * ring * (r * 1.15 + 6)
      const x = px + off * 0.2, y = py + off
      const it = idx[id]
      const col2 = MODCOL[it?.module] || '#7cc576'
      m += `<g class="lxleaf" data-id="${id}" data-w="${w}" style="animation-delay:${(delay++ * 0.07).toFixed(2)}s">
        <circle cx="${x}" cy="${y}" r="${Math.max(r, 20) + 6}" fill="transparent"/>
        <ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r * .78}" fill="${col2}" stroke="#fff" stroke-width="2" transform="rotate(${side * 30} ${x} ${y})"/></g>`
    })
    const lw = 130
    m += `<g class="lxlab" data-w="${w}"><rect x="${ex - lw / 2}" y="${ey - 34}" width="${lw}" height="60" rx="30" fill="#fbf4e3" stroke="${wood}" stroke-width="4"/>
      <text x="${ex}" y="${ey + 8}" text-anchor="middle" font-size="36" font-family="var(--font-kai), serif" fill="#4a3a2a">${w}</text></g>`
  })
  svg.innerHTML = m
  let busy = false
  svg.addEventListener('click', async e => {
    const lab = e.target.closest('.lxlab'), leaf = e.target.closest('.lxleaf')
    if (busy || !(lab || leaf)) return
    busy = true
    try {
      const w = (lab || leaf).dataset.w
      sfx('pop')
      if (leaf) {
        leaf.classList.remove('hit'); void leaf.getBoundingClientRect(); leaf.classList.add('hit')
        const tl = idx[leaf.dataset.id]?.titleLine
        if (tl) await say(tl)
        await say('common:lx_' + TKEY[w])
      } else await say('common:lx_' + TKEY[w] + '_many')
    } finally { busy = false }
  })
  return root
}
