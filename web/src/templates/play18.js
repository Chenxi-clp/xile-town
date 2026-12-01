// 1.8 新玩法：连线（match）、开店卖货（shop）、点地图（map）
import { h, s, sleep, shuffle, pick, animate, drag as dragGesture } from '../core/dom.js'
import { say, sfx, stopVoice } from '../core/audio.js'
import { scene, artBox, P, BOX } from '../art/scenery.js'
import { runActions } from '../art/actions.js'
import { stars, confetti, PRAISE, RETRY, fitFont, shrinkToFit } from './kit.js'
import { CHINA, JIANGXI, mapBody } from '../art/maps.js'
import { dayInfo, upcoming } from '../core/calendar.js'

const css = `
.m18 .m18-lines { position: absolute; inset: 0; width: 100%; height: 100%; pointer-events: none; z-index: 1; }
.m18 .m18-lines line.ok { animation: m18-draw .35s ease-out; }
.m18 .m18-lines line.bad { opacity: .7; }
@keyframes m18-draw { from { opacity: 0; } to { opacity: 1; } }
.m18 .m18-col { position: absolute; top: 5.6rem; bottom: 1.6rem; display: flex; flex-direction: column; justify-content: space-evenly; z-index: 2; }
.m18 .m18-col.l { left: max(6rem, 9%); }
.m18 .m18-col.r { right: max(6rem, 9%); }
.m18 .m18-card { width: 19rem; flex: 0 1 9.4rem; min-height: 5rem; border-radius: 1.6rem; background: var(--paper-2); box-shadow: 0 .45rem 0 rgba(80,55,20,.18);
  display: flex; align-items: center; gap: .6rem; padding: .5rem 1rem; touch-action: none; position: relative; transition: transform .12s, box-shadow .2s; }
.m18 .m18-col.r .m18-card { flex-direction: row-reverse; }
.m18 .m18-card svg { height: 100%; width: 7.4rem; flex: none; pointer-events: none; }
.m18 .m18-card .lbl { flex: 1; font: 2.6rem/1.15 var(--font-kai); text-align: center; pointer-events: none; }
.m18 .m18-card .big { flex: 1; font-family: var(--font-kai); text-align: center; line-height: 1.12; pointer-events: none; }
.m18 .m18-card.sel { box-shadow: 0 0 0 .35rem var(--gold), 0 .45rem 0 rgba(80,55,20,.18); transform: scale(1.04); }
.m18 .m18-card.ok { background: #e6f2dc; box-shadow: 0 0 0 .3rem var(--green); }

.s18 .scene-wrap { will-change: transform; }
.s18 .s18-tray { position: absolute; left: 0; right: 0; bottom: .8rem; display: flex; justify-content: center; gap: 1.4rem; z-index: 3; }
.s18 .s18-chip { width: 9.2rem; height: 9.2rem; border-radius: 1.6rem; background: rgba(251,244,227,.96); box-shadow: 0 .4rem 0 rgba(80,55,20,.2); touch-action: none; display: grid; place-items: center; padding: .6rem; }
.s18 .s18-tray.many .s18-chip { width: 7.6rem; height: 7.6rem; }
.s18 .s18-chip svg { width: 100%; height: 100%; pointer-events: none; }
.s18 .s18-chip.dragging { z-index: 10; box-shadow: 0 1rem 2rem rgba(0,0,0,.25); }
.s18 .s18-chip.back { transition: transform .3s ease-out; }
.s18 .s18-chip.pulse { animation: s18-pulse 1s ease-in-out infinite; }
@keyframes s18-pulse { 0%,100% { transform: scale(1); } 50% { transform: scale(1.1); box-shadow: 0 0 0 .35rem var(--gold); } }
.s18 .s18-jar { position: absolute; left: max(1rem, env(safe-area-inset-left)); top: 5.4rem; width: 8rem; height: 9rem; z-index: 3; }
.s18 .s18-jar svg { width: 100%; height: 100%; }
.s18 .s18-jar b { position: absolute; right: -.6rem; top: -.4rem; min-width: 3rem; height: 3rem; border-radius: 1.5rem; background: var(--red); color: #fff;
  font: 2rem/3rem var(--font-kai); text-align: center; padding: 0 .5rem; }
.s18 .s18-bubble { position: absolute; width: 9rem; height: 8rem; margin-left: -4.5rem; margin-top: -8.4rem; border-radius: 2rem; background: #fff; box-shadow: var(--shadow);
  display: grid; place-items: center; padding: .7rem; z-index: 2; opacity: 0; transform: scale(.5); transition: opacity .25s, transform .25s; pointer-events: none; }
.s18 .s18-bubble::after { content: ''; position: absolute; left: 50%; bottom: -1rem; margin-left: -1rem; border: 1rem solid transparent; border-top-color: #fff; border-bottom: 0; }
.s18 .s18-bubble.show { opacity: 1; transform: none; }
.s18 .s18-bubble svg { width: 100%; height: 100%; }
.s18 .s18-bubble .qm { font: 5rem var(--font-kai); color: var(--ink-2); }
.s18 .s18-coin { position: absolute; width: 4.4rem; height: 4.4rem; margin: -2.2rem 0 0 -2.2rem; z-index: 5; transition: transform .6s cubic-bezier(.4,-0.3,.6,1); pointer-events: none; }
.s18 .s18-coin svg { width: 100%; height: 100%; }

.mp18 .mp18-map { position: absolute; left: 0; right: 0; top: 4.6rem; bottom: .6rem; width: 100%; height: calc(100% - 5.2rem); }
.mp18 .mp18-map path[data-region], .mp18 .mp18-map circle[data-region] { cursor: pointer; transition: fill .25s; }
.mp18 .mp18-map path.on { fill: #f2a93b; }
.mp18 .mp18-map path.flash { fill: #fbe3a6; }
.mp18 .mp18-map path.mp18-hint { animation: mp18-hint 1s ease-in-out infinite; }
@keyframes mp18-hint { 0%,100% { fill: #f6d77a; } 50% { fill: #f2a93b; } }
.mp18 .mp18-map path.mp18-no { animation: mp18-no .45s; }
@keyframes mp18-no { 0%,100% { transform: none; } 30% { transform: translateX(-4px); } 70% { transform: translateX(4px); } }
.mp18 .mp18-map text { font-family: var(--font-kai); pointer-events: none; }
`
document.head.append(Object.assign(document.createElement('style'), { textContent: css }))

// ---------------- 连线：左边一列连到右边一列 ----------------
export function match(ctx, p) {
  const root = h('div', { class: 'tpl m18 paper' })
  const pairs = (p.pairs || []).slice(0, 6), n = pairs.length
  const lines = s('svg', { class: 'm18-lines' })
  const colL = h('div', { class: 'm18-col l' }), colR = h('div', { class: 'm18-col r' })
  const st = stars(n)
  root.append(lines, colL, colR, st)
  const COLORS = ['#e07a5f', '#3d9970', '#e3a12f', '#5b8fd1', '#b07cc6', '#e46f9a']
  const order = shuffle(pairs.map((_, i) => i))
  if (n > 1 && order.every((v, i) => v === i)) order.push(order.shift())
  const mk = (side, i) => {
    const o = pairs[i][side] || {}
    const el = h('button', { class: 'm18-card', 'data-side': side, 'data-i': i })
    if (o.art) el.append(artBox(o.art, o.arg))
    const word = o.label || (o.art ? '' : o.text)
    if (word) el.append(o.art ? h('div', { class: 'lbl' }, word) : shrinkToFit(h('div', { class: 'big', style: { fontSize: fitFont(word, 15, 7, 4.6, 1.8) + 'rem' } }, word), el))
    return el
  }
  const L = pairs.map((_, i) => mk('a', i)), R = order.map(i => mk('b', i))
  colL.append(...L); colR.append(...R)
  const matched = new Set()
  let sel = null, live = null, busy = false, colorIdx = 0
  const box = () => root.getBoundingClientRect()
  function anchor(el) {
    const r = el.getBoundingClientRect(), b = box()
    return [(el.dataset.side === 'a' ? r.right : r.left) - b.left, r.top + r.height / 2 - b.top]
  }
  function line(x1, y1, x2, y2, color, cls) {
    const b = box()
    lines.setAttribute('viewBox', `0 0 ${b.width} ${b.height}`)
    const l = s('line', { x1, y1, x2, y2, stroke: color, 'stroke-width': 9, 'stroke-linecap': 'round', class: cls })
    lines.append(l)
    return l
  }
  function cardAt(x, y, side) {
    for (const el of side === 'a' ? L : R) {
      if (matched.has(+el.dataset.i)) continue
      const r = el.getBoundingClientRect(), pad = 26
      if (x > r.left - pad && x < r.right + pad && y > r.top - pad && y < r.bottom + pad) return el
    }
    return null
  }
  function clearSel() { sel && sel.classList.remove('sel'); sel = null }
  async function attempt(x, y) {
    const a = x.dataset.side === 'a' ? x : y, b = a === x ? y : x
    busy = true
    const [x1, y1] = anchor(a), [x2, y2] = anchor(b)
    if (a.dataset.i === b.dataset.i) {
      const i = +a.dataset.i
      matched.add(i)
      line(x1, y1, x2, y2, COLORS[colorIdx++ % COLORS.length], 'ok')
      a.classList.add('ok'); b.classList.add('ok'); animate(a, 'anim-pop', 500); animate(b, 'anim-pop', 500)
      sfx('good'); st.set(matched.size); ctx.cheer()
      if (pairs[i].line) await say(pairs[i].line)
      busy = false
      if (matched.size === n) { confetti(); await say(p.done || pick(PRAISE)); ctx.done() }
    } else {
      const l = line(x1, y1, x2, y2, '#c9b48a', 'bad')
      sfx('soft'); animate(y, 'anim-shake', 450)
      setTimeout(() => l.remove(), 500)
      await say(pick(RETRY))
      busy = false
    }
  }
  for (const el of [...L, ...R]) {
    dragGesture(el, {
      onStart: () => { if (busy || matched.has(+el.dataset.i)) return false },
      onMove: (dx, dy, e) => {
        if (Math.hypot(dx, dy) < 8) return
        const b = box()
        if (!live) { const [ax, ay] = anchor(el); live = line(ax, ay, ax, ay, '#8a7458', 'live'); clearSel(); el.classList.add('sel') }
        live.setAttribute('x2', e.clientX - b.left); live.setAttribute('y2', e.clientY - b.top)
      },
      onEnd: (e, moved) => {
        const other = el.dataset.side === 'a' ? 'b' : 'a'
        if (live) { live.remove(); live = null; el.classList.remove('sel') }
        if (moved) { const t = cardAt(e.clientX, e.clientY, other); if (t) attempt(el, t); return }
        // 点一下：读出来；另一边已经选了一张，就试着连
        if (sel && sel.dataset.side !== el.dataset.side) { const s0 = sel; clearSel(); attempt(s0, el); return }
        clearSel(); sel = el; el.classList.add('sel'); sfx('tap')
        const o = pairs[+el.dataset.i][el.dataset.side] || {}
        if (o.say) say(o.say)
      },
      onCancel: () => { if (live) { live.remove(); live = null; el.classList.remove('sel') } },
    })
  }
  setTimeout(() => say(p.intro || 'common:mt01'), 300)
  return { el: root, destroy: stopVoice }
}

// ---------------- 开店卖货：顾客一个个进来，把他要的东西拖给他 ----------------
const SKY = { rain: 'rain', snow: 'snow', sun: 'day', wind: 'autumn', night: 'night' }
const FALL = { rain: 'rain', snow: 'snow', wind: 'leaves' }
/** 今天的小店：按日期挑一组货。节日 12 天内（含当天）用节日那组，否则用季节那组 */
export function pickPool(pools) {
  const soon = upcoming(12).find(u => pools[u.name])
  if (soon) return soon.name
  const s = dayInfo().season
  return pools[s] ? s : Object.keys(pools)[0]
}

export function shop(ctx, p) {
  if (p.pools) { const k = pickPool(p.pools); p = { ...p, ...p.pools[k], pools: null } }
  const root = h('div', { class: 'tpl s18' })
  const shelf = p.shelf || [], custs = p.customers || []
  const wrap = h('div', { class: 'scene-wrap' })
  const tray = h('div', { class: ['s18-tray', shelf.length > 5 && 'many'] })
  const count = h('b', '0')
  const jar = h('div', { class: 's18-jar' }, artBox('coinjar'), count)
  const bubble = h('div', { class: 's18-bubble' })
  const st = stars(custs.length)
  root.append(wrap, bubble, tray, jar, st)
  let k = -1, coins = 0, busy = true, alive = true, misses = 0, pieces = null, peek = null
  const chips = new Map()

  function build(c) {
    const who = c.who || {}
    const cust = { ...(who.char ? { char: who.char, wear: who.wear, hold: who.hold } : { art: who.art || 'kid', arg: who.arg }), x: 1080, y: 495, s: (who.s || 1) * 1.15, id: 'cust', hidden: true }
    const items = [{ art: 'shop', x: 520, y: 480, s: 1.45, id: 'shop' }, cust]
    if (c.weather === 'sun') items.push({ art: 'sun', x: 1380, y: 170, anim: 'float' })
    if (c.weather === 'wind') items.push({ art: 'tree', arg: 'autumn', x: 1450, y: 480, anim: 'sway' })
    const r = scene({ sky: SKY[c.weather] || 'day', mountains: 'green', ground: c.weather === 'snow' ? 'snow' : 'grass', weather: FALL[c.weather], groundY: 400, items })
    wrap.innerHTML = ''; wrap.append(r.svg); pieces = r.pieces
    // 安卓 WebView 国风画面定格（bake）后有时不重画上面一条，过一会儿轻推一下强制重画
    for (const ms of [600, 2600, 4200]) setTimeout(() => { if (!alive) return; root.style.transform = 'translateZ(0)'; requestAnimationFrame(() => { root.style.transform = '' }) }, ms)
  }
  function place(el, dy = 0) {
    const g = pieces && pieces.get('cust')
    if (!g) return
    const r = g.getBoundingClientRect(), b = root.getBoundingClientRect()
    el.style.left = (r.left + r.width / 2 - b.left) + 'px'
    el.style.top = Math.max(90, r.top - b.top + dy) + 'px'
  }
  function showBubble(c, reveal) {
    const want = shelf.find(g => g.id === c.want)
    bubble.innerHTML = ''
    bubble.append(reveal && want ? artBox(want.art, want.arg) : h('div', { class: 'qm' }, '？'))
    place(bubble)
    bubble.classList.add('show')
  }
  async function next() {
    k++; misses = 0; clearTimeout(peek)
    chips.forEach(ch => ch.classList.remove('pulse'))
    if (k >= custs.length) { confetti(); ctx.cheer(); await say(p.done || pick(PRAISE)); ctx.done(); return }
    const c = custs[k]
    build(c)
    runActions([{ id: 'cust', act: 'enter', from: 'right' }], pieces)
    await sleep(1400)
    if (!alive) return
    // 小芽一进门就画出想要的东西；小苗过一会儿；小树先猜，猜错两次再画出来
    const reveal = ctx.band === 'sprout'
    showBubble(c, reveal)
    if (ctx.band === 'seedling') peek = setTimeout(() => alive && k < custs.length && custs[k] === c && showBubble(c, true), 4000)
    busy = false
    if (c.line) await say(c.line)
  }
  async function sell(c) {
    busy = true; clearTimeout(peek)
    sfx('pop'); bubble.classList.remove('show')
    runActions([{ id: 'cust', act: 'jump' }], pieces)
    if (c.thanks) await say(c.thanks)
    if (!alive) return
    // 硬币飞进钱罐
    const g = pieces.get('cust'), r = g.getBoundingClientRect(), b = root.getBoundingClientRect(), jr = jar.getBoundingClientRect()
    const coin = h('div', { class: 's18-coin' }, artBox('coin1'))
    const x0 = r.left + r.width / 2 - b.left, y0 = r.top + r.height * .45 - b.top
    coin.style.left = x0 + 'px'; coin.style.top = y0 + 'px'
    root.append(coin)
    await sleep(40)
    coin.style.transform = `translate(${jr.left + jr.width / 2 - b.left - x0}px, ${jr.top + jr.height * .55 - b.top - y0}px) scale(.7)`
    await sleep(650)
    coin.remove(); sfx('bell'); coins++; count.textContent = coins; animate(jar, 'anim-pop', 500); st.set(coins)
    runActions([{ id: 'cust', act: 'walk', dx: 760 }], pieces)
    await sleep(1500)
    if (alive) next()
  }
  for (const g of shelf) {
    const chip = h('div', { class: 's18-chip' }, artBox(g.art, g.arg))
    chips.set(g.id, chip)
    tray.append(chip)
    const home = () => { chip.classList.remove('dragging'); chip.classList.add('back'); chip.style.transform = '' }
    dragGesture(chip, {
      onStart: () => { chip.classList.remove('back'); chip.classList.add('dragging'); sfx('tap') },
      onMove: (dx, dy) => { chip.style.transform = `translate(${dx}px, ${dy}px) scale(1.1)` },
      onEnd: async (e, moved) => {
        home()
        if (!moved) { if (g.say) say(g.say); return }
        const cg = pieces && pieces.get('cust')
        if (busy || !cg) return
        const r = cg.getBoundingClientRect(), pad = 60
        if (!(e.clientX > r.left - pad && e.clientX < r.right + pad && e.clientY > r.top - pad - 90 && e.clientY < r.bottom + pad)) return
        const c = custs[k]
        if (g.id === c.want) return sell(c)
        sfx('soft'); runActions([{ id: 'cust', act: 'shake' }], pieces); misses++
        if (misses >= 2) { showBubble(c, true); chips.get(c.want)?.classList.add('pulse') }
        await say(c.wrong || 'common:sh02')
      },
      onCancel: home,
    })
  }
  ;(async () => {
    await sleep(300)
    await say(p.intro || 'common:sh01')
    if (alive) next()
  })()
  return { el: root, destroy: () => { alive = false; clearTimeout(peek); stopVoice() } }
}

// ---------------- 点地图：点一点 / 找一找 ----------------
const SMALL = ['北京', '天津', '上海', '香港', '澳门', '宁夏', '海南', '台湾', '新余', '鹰潭', '萍乡', '景德镇']
export function map(ctx, p) {
  const data = p.map === 'jiangxi' ? JIANGXI : CHINA
  const root = h('div', { class: 'tpl mp18 paper' })
  const pad = 16
  const svg = s('svg', { class: 'mp18-map', viewBox: `${-pad} ${-pad} ${data.w + 2 * pad} ${data.h + 2 * pad}`, preserveAspectRatio: 'xMidYMid meet' })
  let extra = ''
  for (const r of data.regions) if (SMALL.includes(r.n)) extra += `<circle data-region="${r.n}" cx="${r.x}" cy="${r.y}" r="${data === CHINA ? 15 : 22}" fill="transparent"/>`
  if (data === CHINA) { const bj = data.regions.find(r => r.n === '北京'); if (bj) extra += `<path transform="translate(${bj.x} ${bj.y - 2}) scale(.55)" d="M0 -24 L6 -8 L22 -8 L9 2 L14 18 L0 8 L-14 18 L-9 2 L-22 -8 L-6 -8 Z" fill="#d84a3a" pointer-events="none"/>` }
  svg.innerHTML = mapBody(data, { labels: false }) + extra + '<g class="mp18-labels"></g>'
  const labels = svg.querySelector('.mp18-labels')
  const spots = new Map((p.spots || []).map(x => [x.n, x]))
  const finds = p.find || []
  const need = finds.length || Math.min(p.need || spots.size, spots.size) || 1
  const st = stars(need)
  root.append(svg, st)
  const found = new Set()
  let fi = 0, misses = 0, busy = false, alive = true, finished = false
  const pathOf = n => svg.querySelector(`path[data-region="${n}"]`)
  function label(n, ms) {
    const r = data.regions.find(x => x.n === n); if (!r) return
    let t = labels.querySelector(`[data-n="${n}"]`)
    if (!t) {
      t = s('text', { 'data-n': n, x: r.x, y: r.y + 8, 'font-size': data === CHINA ? 30 : 36, 'text-anchor': 'middle', fill: '#3d3024', stroke: '#fffaf0', 'stroke-width': 6, 'paint-order': 'stroke' })
      t.textContent = n; labels.append(t)
    }
    clearTimeout(t._h)
    if (ms) t._h = setTimeout(() => t.remove(), ms)
  }
  function flash(path) { path.classList.add('flash'); setTimeout(() => path.classList.remove('flash'), 600) }
  async function finish() {
    if (finished) return
    finished = true; confetti(); ctx.cheer(); await say(p.done || pick(PRAISE)); ctx.done()
  }
  async function ask() {
    if (!alive) return
    if (fi >= finds.length) return finish()
    misses = 0
    await say(finds[fi].q)
  }
  svg.addEventListener('click', async e => {
    const hit = e.target.closest('[data-region]')
    if (!hit || !alive) return
    const n = hit.dataset.region, path = pathOf(n)
    if (!path) return
    sfx('tap')
    if (finds.length) {
      if (busy || fi >= finds.length) return
      const f = finds[fi]
      if (n === f.n) {
        busy = true
        path.classList.remove('mp18-hint'); path.classList.add('on'); label(n)
        sfx('good'); found.add(n); st.set(found.size)
        await say(f.after || pick(PRAISE))
        fi++; busy = false; ask()
      } else {
        flash(path); label(n, 1600); animate(path, 'mp18-no', 450); misses++
        if (misses >= 2) pathOf(f.n)?.classList.add('mp18-hint')
        say(pick(RETRY))
      }
      return
    }
    const sp = spots.get(n)
    if (!sp) { flash(path); label(n, 1600); return }
    path.classList.add('on'); label(n)
    if (!found.has(n)) { found.add(n); sfx('pop'); st.set(Math.min(found.size, need)) }
    await say(sp.line)
    if (found.size >= need) finish()
  })
  ;(async () => {
    await sleep(300)
    if (p.intro) await say(p.intro)
    else if (!finds.length) await say('common:mp01')
    if (finds.length) ask()
  })()
  return { el: root, destroy: () => { alive = false; stopVoice() } }
}

// ---------------- 在诗里找字：一首诗摆出来，点出要找的字 ----------------
const css2 = `
.fc18 .fc18-poem { position: absolute; left: 0; right: 0; top: 12.5rem; bottom: 1.6rem; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: .6rem; }
.fc18 .fc18-row { display: flex; gap: .3rem; }
.fc18 .fc18-row button { width: var(--fc18-s); height: var(--fc18-s); font: calc(var(--fc18-s) * .78)/1 var(--font-kai); border-radius: .8rem; transition: background .2s, transform .12s; }
.fc18 .fc18-row button.p { width: calc(var(--fc18-s) * .5); pointer-events: none; }
.fc18 .fc18-row button.lit { background: #fbe3a6; }
.fc18 .fc18-row button.ok { background: var(--gold); color: #fff; transform: scale(1.12); }
.fc18 .fc18-row button.hintc { animation: s18-pulse 1s ease-in-out infinite; }
.tn18 .tn18-tracks { position: absolute; left: 4%; right: 4%; top: 11rem; bottom: 3rem; display: grid; grid-template-columns: repeat(4, 1fr); gap: 1.4rem; }
.tn18 .tn18-tracks button { background: var(--paper-2); border-radius: 1.6rem; box-shadow: 0 .45rem 0 rgba(80,55,20,.18); display: flex; flex-direction: column; align-items: center; justify-content: center; padding: .6rem; }
.tn18 .tn18-tracks svg { width: 100%; flex: 1; min-height: 0; }
.tn18 .tn18-tracks .py { font: 4rem/1.2 var(--font-ui); color: var(--ink); }
.tn18 .tn18-tracks button.ok { box-shadow: 0 0 0 .35rem var(--green), 0 .45rem 0 rgba(80,55,20,.18); }
`
document.head.append(Object.assign(document.createElement('style'), { textContent: css2 }))

export function findchar(ctx, p) {
  const root = h('div', { class: 'tpl fc18 paper' })
  const lines = ctx.filter ? ctx.filter(p.lines || []) : (p.lines || [])
  const q = h('div', { class: 'q' })
  const poem = h('div', { class: 'fc18-poem' })
  const rows = lines.map(l => [...(l.text ?? l[1] ?? '')])
  const longest = Math.max(...rows.map(r => r.length), 4)
  poem.style.setProperty('--fc18-s', `min(${(86 / longest).toFixed(2)}vw, ${(52 / Math.max(rows.length, 3)).toFixed(2)}vh, 7rem)`)
  const targets = []
  for (const r of rows) {
    const row = h('div', { class: 'fc18-row' })
    for (const ch of r) {
      const isP = !/[一-鿿]/.test(ch)
      const bt = h('button', { class: isP ? 'p' : '' }, ch)
      if (ch === p.ch) targets.push(bt)
      row.append(bt)
    }
    poem.append(row)
  }
  const st = stars(targets.length || 1)
  q.append(`找一找“${p.ch}”字`)
  root.append(st, q, poem)
  let found = 0, misses = 0, alive = true, ready = false
  poem.addEventListener('click', async e => {
    const bt = e.target.closest('button'); if (!bt || !ready || bt.classList.contains('ok') || bt.classList.contains('p')) return
    if (bt.textContent === p.ch) {
      bt.classList.remove('hintc'); bt.classList.add('ok'); sfx('good'); found++; st.set(found)
      if (found >= targets.length) { ready = false; confetti(); ctx.cheer(); await say(p.done || pick(PRAISE)); ctx.done() }
    } else {
      sfx('soft'); animate(bt, 'anim-shake', 450); misses++
      if (misses >= 2) targets.find(t => !t.classList.contains('ok'))?.classList.add('hintc')
    }
  })
  q.addEventListener('click', () => p.q && say(p.q))
  ;(async () => {
    await sleep(300)
    // 先跟着声音把诗亮一遍
    const btnRows = [...poem.children]
    for (let i = 0; i < lines.length && alive; i++) {
      btnRows[i].querySelectorAll('button').forEach(b => b.classList.add('lit'))
      await say(lines[i])
      btnRows[i].querySelectorAll('button').forEach(b => b.classList.remove('lit'))
    }
    if (!alive) return
    ready = true
    if (p.q) await say(p.q)
  })()
  return { el: root, destroy: () => { alive = false; stopVoice() } }
}

// ---------------- 声调过山车：四个声调像四段轨道，小车跑一跑 ----------------
const TRACK = ['M10 30 L190 30', 'M10 90 L190 20', 'M10 40 Q100 140 190 20', 'M10 15 L190 100']
export function tones(ctx, p) {
  const root = h('div', { class: 'tpl tn18 paper' })
  const sets = p.sets || []
  const q = h('div', { class: 'q' })
  const grid = h('div', { class: 'tn18-tracks' })
  root.append(q, grid)
  let si = 0, phase = 'learn', heard = new Set(), quiz = p.quiz || [], qi = 0, alive = true, busy = false
  const cars = []
  function draw() {
    grid.innerHTML = ''; cars.length = 0
    const set = sets[si]
    for (let t = 0; t < 4; t++) {
      const svg = s('svg', { viewBox: '0 0 200 120' })
      svg.innerHTML = `<path d="${TRACK[t]}" stroke="#c9a56b" stroke-width="9" fill="none" stroke-linecap="round"/><path d="${TRACK[t]}" stroke="#fff" stroke-width="2" stroke-dasharray="6 8" fill="none"/>`
      const car = s('g'); car.innerHTML = '<rect x="-14" y="-20" width="28" height="16" rx="5" fill="#e07a5f"/><circle cx="-8" cy="-3" r="4" fill="#3d3024"/><circle cx="8" cy="-3" r="4" fill="#3d3024"/>'
      svg.append(car); cars.push({ car, path: svg.querySelector('path') })
      place(t, 0)
      const bt = h('button', svg, h('div', { class: 'py' }, set.py[t]))
      bt.addEventListener('click', () => tap(t, bt))
      grid.append(bt)
    }
    q.textContent = phase === 'learn' ? (p.title || '点一点，听四个声调') : '听一听，是哪一个？'
  }
  function place(t, f) {
    const { car, path } = cars[t], L = path.getTotalLength(), a = path.getPointAtLength(L * f), b = path.getPointAtLength(Math.min(L, L * f + 1))
    car.setAttribute('transform', `translate(${a.x} ${a.y}) rotate(${Math.atan2(b.y - a.y, b.x - a.x) * 180 / Math.PI})`)
  }
  function run(t) {
    return new Promise(res => { const t0 = performance.now(); const step = now => { const f = Math.min(1, (now - t0) / 1100); place(t, f); if (f < 1 && alive) requestAnimationFrame(step); else res() }; requestAnimationFrame(step) })
  }
  async function tap(t, bt) {
    if (busy) return
    const set = sets[si]
    if (phase === 'learn') {
      busy = true; sfx('tap'); run(t); await say(set.lines[t]); busy = false
      heard.add(t); bt.classList.add('ok')
      if (heard.size === 4) {
        await sleep(400)
        if (si < sets.length - 1) { si++; heard = new Set(); draw(); return }
        if (quiz.length) { phase = 'quiz'; draw(); ask() } else { confetti(); ctx.cheer(); await say(p.done || pick(PRAISE)); ctx.done() }
      }
      return
    }
    const qd = quiz[qi]
    if (t === qd.tone - 1) {
      busy = true; bt.classList.add('ok'); sfx('good'); await run(t); qi++
      busy = false
      if (qi >= quiz.length) { confetti(); ctx.cheer(); await say(p.done || pick(PRAISE)); ctx.done() } else { draw(); ask() }
    } else { sfx('soft'); animate(bt, 'anim-shake', 450); say(pick(RETRY)) }
  }
  async function ask() { await sleep(300); if (alive) await say(quiz[qi].line) }
  q.addEventListener('click', () => phase === 'quiz' && quiz[qi] && say(quiz[qi].line))
  draw()
  ;(async () => { await sleep(300); if (p.intro) await say(p.intro) })()
  return { el: root, destroy: () => { alive = false; stopVoice() } }
}

// ---------------- 涂色：选颜色，点一块涂一块（青花瓷、京剧脸谱） ----------------
const css3 = `
.pt18 .pt18-pic { position: absolute; left: 2rem; right: 16rem; top: 5rem; bottom: 1rem; width: calc(100% - 18rem); height: calc(100% - 6rem); }
.pt18 .pt18-pic [data-paint] { cursor: pointer; transition: fill .2s; }
.pt18 .pt18-pal { position: absolute; right: max(2rem, env(safe-area-inset-right)); top: 5.6rem; bottom: 1.4rem; display: flex; flex-direction: column; justify-content: center; gap: .6rem; z-index: 2; }
.pt18 .pt18-pal button { width: min(5.2rem, 10vh); height: min(5.2rem, 10vh); flex: none; border-radius: 50%; box-shadow: 0 .35rem 0 rgba(80,55,20,.2), inset 0 0 0 .25rem rgba(255,255,255,.6); transition: transform .12s; }
.pt18 .pt18-pal button.on { transform: scale(1.18); box-shadow: 0 0 0 .35rem var(--gold), 0 .35rem 0 rgba(80,55,20,.2); }
.ptr18 .ptr18-q { position: absolute; top: 5.4rem; left: 50%; transform: translateX(-50%); font: 6rem/1.1 var(--font-ui); color: var(--ink); background: rgba(251,244,227,.94); border-radius: 1.6rem; padding: .2rem 2.4rem; box-shadow: var(--shadow); }
.ptr18 .ptr18-rail { position: absolute; left: 0; right: 0; bottom: 4.6rem; height: 1rem; background: repeating-linear-gradient(90deg, #8a6a45 0 2rem, transparent 2rem 3rem), #c9a56b; background-size: 3rem 100%; }
.ptr18 .ptr18-car { position: absolute; bottom: 5.6rem; width: 15rem; height: 11rem; border-radius: 1.6rem 1.6rem .8rem .8rem; display: grid; place-items: center; font: 7rem/1 var(--font-ui); color: #fff;
  box-shadow: 0 .4rem 0 rgba(0,0,0,.18); transition: left .7s cubic-bezier(.3,.8,.4,1), transform .2s; }
.ptr18 .ptr18-car::before, .ptr18 .ptr18-car::after { content: ''; position: absolute; bottom: -1.4rem; width: 2.8rem; height: 2.8rem; border-radius: 50%; background: #3d3024; box-shadow: inset 0 0 0 .7rem #8a7458; }
.ptr18 .ptr18-car::before { left: 1.8rem; } .ptr18 .ptr18-car::after { right: 1.8rem; }
.ptr18 .ptr18-car.eng { background: #d8513f; border-radius: 1.6rem 4rem .8rem .8rem; }
.ptr18 .ptr18-car.eng i { position: absolute; left: 1.4rem; top: -3.2rem; width: 2.6rem; height: 3.4rem; background: #3d3024; border-radius: .4rem .4rem 0 0; }
.ptr18 .ptr18-car.ym { background: #3f8fd0; }
.ptr18 .ptr18-car.go { transition: left 2.2s ease-in; }
`
document.head.append(Object.assign(document.createElement('style'), { textContent: css3 }))

export function paint(ctx, p) {
  const root = h('div', { class: 'tpl pt18 paper' })
  const svg = s('svg', { class: 'pt18-pic', viewBox: BOX[p.art] || '-170 -400 340 410', preserveAspectRatio: 'xMidYMid meet' })
  svg.innerHTML = P[p.art] ? P[p.art](p.arg) : ''
  const areas = [...svg.querySelectorAll('[data-paint]')]
  const colors = p.colors || ['#1f4e9c', '#4a78c2', '#8fb0e0', '#dbe7f7', '#fffdf6']
  const need = Math.min(p.need || Math.ceil(areas.length * .6), areas.length)
  const st = stars(Math.min(need, 5))
  const pal = h('div', { class: 'pt18-pal' })
  let cur = 0, finished = false
  const painted = new Set()
  colors.forEach((c, i) => {
    const b = h('button', { class: i === cur ? 'on' : '', style: { background: c }, 'aria-label': '颜色' })
    b.addEventListener('click', () => { cur = i; sfx('tap'); pal.querySelectorAll('button').forEach(x => x.classList.toggle('on', x === b)) })
    pal.append(b)
  })
  svg.addEventListener('click', async e => {
    const a = e.target.closest('[data-paint]'); if (!a) return
    a.setAttribute('fill', colors[cur]); sfx('pop')
    painted.add(a.dataset.paint)
    st.set(Math.min(5, Math.round(painted.size / need * Math.min(need, 5))))
    if (!finished && painted.size >= need) { finished = true; confetti(); ctx.cheer(); await say(p.done || pick(PRAISE)); ctx.done() }
  })
  root.append(svg, pal, st)
  setTimeout(() => say(p.intro || 'common:pt01'), 300)
  return { el: root, destroy: stopVoice }
}

// ---------------- 拼音火车：声母车头 + 韵母车厢，挂上就拼出一个音 ----------------
export function pytrain(ctx, p) {
  const root = h('div', { class: 'tpl ptr18 paper' })
  const q = h('div', { class: 'ptr18-q' })
  root.append(q, h('div', { class: 'ptr18-rail' }))
  const rounds = p.rounds || []
  const st = stars(rounds.length); root.append(st)
  let k = -1, alive = true, busy = true, cars = []
  const W = () => root.getBoundingClientRect().width
  async function next() {
    k++
    cars.forEach(c => c.remove()); cars = []
    if (k >= rounds.length) { confetti(); ctx.cheer(); await say(p.done || pick(PRAISE)); ctx.done(); return }
    const r = rounds[k], rem = parseFloat(getComputedStyle(document.documentElement).fontSize)
    q.textContent = r.py
    const eng = h('div', { class: 'ptr18-car eng' }, h('i'), r.sm)
    eng.style.left = (W() * .12) + 'px'
    eng.addEventListener('click', () => say(r.lines[0]))
    root.append(eng); cars.push(eng)
    const opts = shuffle([r.ym, ...(r.alt || [])])
    opts.forEach((y, i) => {
      const car = h('div', { class: 'ptr18-car ym' }, y)
      car.style.left = (W() * (.5 + i * .22)) + 'px'
      car.addEventListener('click', () => pickCar(car, y, r, eng, rem))
      root.append(car); cars.push(car)
    })
    await sleep(400)
    if (!alive) return
    busy = false
    await say(r.lines[2])
  }
  async function pickCar(car, y, r, eng, rem) {
    if (busy) return
    if (y !== r.ym) { sfx('soft'); animate(car, 'anim-shake', 450); say(r.altLine || pick(RETRY)); return }
    busy = true; sfx('pop')
    car.style.left = (parseFloat(eng.style.left) + 15.6 * rem) + 'px'
    await sleep(750)
    if (!alive) return
    // 挂上了：b—a—ba
    for (const l of r.lines) { if (!alive) return; await say(l); await sleep(120) }
    sfx('good'); st.set(k + 1)
    for (const c of [eng, car]) { c.classList.add('go'); c.style.left = (parseFloat(c.style.left) + W()) + 'px' }
    cars.filter(c => c !== eng && c !== car).forEach(c => { c.style.opacity = 0 })
    await sleep(1800)
    if (alive) next()
  }
  ;(async () => { await sleep(300); if (p.intro) await say(p.intro); if (alive) next() })()
  return { el: root, destroy: () => { alive = false; stopVoice() } }
}
