// 1.8 新玩法（c 组）：生肖赛跑（race）、撕日历倒计时（tearoff）、诗配画（poempic）
import { h, s, sleep, shuffle, pick, animate, drag as dragGesture } from '../core/dom.js'
import { say, sfx, stopVoice, litCount, isHan, voiceDuration } from '../core/audio.js'
import { scene, artBox } from '../art/scenery.js'
import { runActions } from '../art/actions.js'
import { stars, confetti, PRAISE, RETRY, fitFont, sceneToScreen } from './kit.js'

const css = `
/* ---------- 生肖赛跑 ---------- */
.rc18 { background: #cfe6f0; }
.rc18 .scene-wrap { position: absolute; inset: 0; }
.rc18 .rc18-hit { cursor: pointer; }
.rc18 .rc18-halo { transform-box: fill-box; transform-origin: center; animation: rc18-halo 1s ease-in-out infinite; pointer-events: none; }
@keyframes rc18-halo { 0%,100% { opacity: .35; transform: scale(.92); } 50% { opacity: .85; transform: scale(1.08); } }
.rc18 .rc18-rip { transform-box: fill-box; transform-origin: center; animation: rc18-rip 1.1s ease-out forwards; fill: none; stroke: #fff; stroke-width: 5; }
@keyframes rc18-rip { from { transform: scale(.3); opacity: .95; } to { transform: scale(3.4); opacity: 0; } }
.rc18 .rc18-badge { transform-box: fill-box; transform-origin: center; animation: rc18-badge .5s cubic-bezier(.3,1.6,.5,1); }
@keyframes rc18-badge { from { transform: scale(0); } to { transform: scale(1); } }
.rc18 .rc18-wave { animation: rc18-wave 3.2s ease-in-out infinite; }
@keyframes rc18-wave { 0%,100% { transform: translateX(0); } 50% { transform: translateX(14px); } }

/* ---------- 撕日历 ---------- */
.to18 { background: radial-gradient(ellipse at 50% 30%, #f9e6cf, #efcfa9 70%, #e4b98c); }
.to18 .to18-night { position: absolute; inset: 0; background: radial-gradient(ellipse at 50% 100%, #2b2f6b, #121638 75%); opacity: 0; transition: opacity 1.2s; pointer-events: none; }
.to18.night .to18-night { opacity: 1; }
.to18 .to18-stars { position: absolute; inset: 0; pointer-events: none; opacity: 0; transition: opacity 1.5s .4s; }
.to18.night .to18-stars { opacity: 1; }
.to18 .to18-stars i { position: absolute; width: .5rem; height: .5rem; border-radius: 50%; background: #fff6c8; animation: to18-tw 2.4s ease-in-out infinite; }
@keyframes to18-tw { 0%,100% { opacity: .2; } 50% { opacity: 1; } }
.to18 .to18-fw { position: absolute; inset: 0; pointer-events: none; overflow: hidden; z-index: 1; }
.to18 .to18-fw1 { position: absolute; width: 17rem; height: 17rem; margin: -13rem 0 0 -8.5rem; opacity: 0; animation: to18-fw 1.9s ease-out forwards; }
.to18 .to18-fw1 svg { width: 100%; height: 100%; }
@keyframes to18-fw { 0% { transform: scale(.15); opacity: 0; } 22% { transform: scale(1); opacity: 1; } 70% { opacity: 1; } 100% { transform: scale(1.18); opacity: 0; } }
.to18 .to18-cal { position: absolute; left: 50%; top: 5.2rem; width: 42rem; height: 28.4rem; margin-left: -21rem; z-index: 2; filter: drop-shadow(0 .8rem .9rem rgba(70,40,10,.3)); transition: transform .8s; }
.to18.night .to18-cal { transform: translateY(1.6rem) scale(.9); }
.to18 .to18-nail { position: absolute; left: 50%; top: -2.4rem; width: 2.2rem; height: 2.2rem; margin-left: -1.1rem; border-radius: 50%; background: radial-gradient(circle at 35% 35%, #e8d6a0, #9a7a3e); z-index: 2; }
.to18 .to18-head { position: absolute; left: 0; right: 0; top: 0; height: 5.2rem; border-radius: 1.4rem 1.4rem 0 0; background: linear-gradient(#d8483a, #b9362a); z-index: 3;
  display: flex; align-items: center; justify-content: center; color: #fff7e0; font: 3.6rem/1 var(--font-kai); letter-spacing: .6rem; text-shadow: 0 .15rem 0 rgba(90,20,10,.4); }
.to18 .to18-head::before, .to18 .to18-head::after { content: ''; position: absolute; top: .8rem; width: 1.5rem; height: 1.5rem; border-radius: 50%; background: radial-gradient(circle at 40% 35%, #fff 0, #f3d78d 40%, #b88a2a 100%); box-shadow: inset 0 0 0 .25rem rgba(120,80,10,.35); }
.to18 .to18-head::before { left: 25%; }
.to18 .to18-head::after { right: 25%; }
.to18 .to18-pad { position: absolute; left: 0; right: 0; top: 5.2rem; bottom: 0; border-radius: 0 0 1.2rem 1.2rem; box-shadow: 0 .55rem 0 -.1rem #ecdfc2, 0 1.1rem 0 -.25rem #dccaa3; }
.to18 .to18-page { position: absolute; inset: 0; border-radius: 0 0 1.2rem 1.2rem; background: linear-gradient(#fffaf0, #fbf0da); transform-origin: 8% 0; will-change: transform;
  display: flex; flex-direction: column; padding: .8rem 1.6rem 1rem; }
.to18 .to18-page::before { content: ''; position: absolute; left: 0; right: 0; top: 0; height: .5rem; background: repeating-linear-gradient(90deg, rgba(160,120,60,.25) 0 .5rem, transparent .5rem 1rem); }
.to18 .to18-page .row { flex: 1; min-height: 0; display: flex; align-items: center; gap: 1rem; }
.to18 .to18-page .day { flex: 1.1; text-align: center; font-family: var(--font-kai); color: #c4402f; text-shadow: 0 .25rem 0 rgba(160,60,30,.18); line-height: 1.05; }
.to18 .to18-page .pic { flex: 1; height: 100%; display: grid; place-items: center; }
.to18 .to18-page .pic svg { width: 100%; height: 100%; }
.to18 .to18-page .txt { flex: none; text-align: center; font: 3.1rem/1.15 var(--font-kai); color: var(--ink-2); padding: .3rem 0 .2rem; min-height: 4.2rem; }
.to18 .to18-page .txt .ch { transition: color .12s; }
.to18 .to18-page .txt .ch.on { color: #c4402f; }
.to18 .to18-hint { position: absolute; right: -4.4rem; bottom: 2.4rem; width: 4rem; height: 4rem; border-radius: 50%; background: #c4402f; box-shadow: 0 .3rem 0 rgba(100,30,20,.35); z-index: 4; display: grid; place-items: center; animation: to18-hint 1.1s ease-in-out infinite; pointer-events: none; }
.to18 .to18-hint svg { width: 2.4rem; height: 2.4rem; }
@keyframes to18-hint { 0%,100% { transform: translateY(-.4rem); } 50% { transform: translateY(.9rem); } }
.to18 .to18-cal.tap { cursor: pointer; }

/* ---------- 诗配画 ---------- */
.pp18 { display: flex; background: var(--paper); }
.pp18 .pp18-panel { position: relative; flex: 0 0 33.3%; height: 100%; padding: 4.6rem 1rem .8rem 1.2rem; display: flex; flex-direction: column; background: var(--paper-2); box-shadow: .3rem 0 0 rgba(80,55,20,.12); z-index: 2; }
.pp18 .pp18-lines { flex: 1; min-height: 0; display: flex; flex-direction: column; justify-content: center; gap: .5rem; }
.pp18 .pp18-ln { font-family: var(--font-kai); line-height: 1.22; white-space: nowrap; padding: .15rem .9rem; border-radius: 1.2rem; color: var(--ink-2); opacity: .5; transition: opacity .25s, background .25s, transform .25s; transform-origin: left center; touch-action: manipulation; }
.pp18 .pp18-ln .py { display: block; font: 1.3rem/1 var(--font-ui); color: var(--ink-2); letter-spacing: .06rem; margin-bottom: -.1rem; }
.pp18 .pp18-ln.done { opacity: 1; color: var(--ink); }
.pp18 .pp18-ln.cur { opacity: 1; background: #fbe3a6; box-shadow: 0 .25rem 0 rgba(160,110,20,.25); transform: scale(1.04); }
.pp18 .pp18-ln .ch { transition: color .12s; }
.pp18 .pp18-ln .ch.on { color: #c4402f; }
.pp18 .pp18-tray { flex: none; height: 9rem; display: flex; align-items: center; justify-content: center; gap: .7rem; }
.pp18 .pp18-chip { width: 7.4rem; height: 7.4rem; border-radius: 1.5rem; background: #fff; box-shadow: 0 .4rem 0 rgba(80,55,20,.22); touch-action: none; display: grid; place-items: center; padding: .5rem; animation: pp18-in .4s cubic-bezier(.3,1.5,.5,1) backwards; }
.pp18 .pp18-chip:nth-child(2) { animation-delay: .08s; }
.pp18 .pp18-chip:nth-child(3) { animation-delay: .16s; }
@keyframes pp18-in { from { transform: scale(.2) translateY(2rem); opacity: 0; } }
.pp18 .pp18-chip svg { width: 100%; height: 100%; pointer-events: none; }
.pp18 .pp18-chip.dragging { z-index: 20; box-shadow: 0 1rem 2rem rgba(0,0,0,.28); animation: none; }
.pp18 .pp18-chip.back { transition: transform .28s ease-out; }
.pp18 .pp18-chip.pulse { animation: pp18-pulse 1s ease-in-out infinite; }
@keyframes pp18-pulse { 0%,100% { transform: scale(1); } 50% { transform: scale(1.13); box-shadow: 0 0 0 .4rem var(--gold); } }
.pp18 .pp18-stage { position: relative; flex: 1; height: 100%; overflow: hidden; }
.pp18 .pp18-stage .scene { position: absolute; inset: 0; width: 100%; height: 100%; }
.pp18 .pp18-fly { position: absolute; z-index: 30; pointer-events: none; will-change: transform; left: 0; top: 0; }
.pp18 .pp18-fly svg { width: 100%; height: 100%; }
.pp18 .pp18-spark { position: absolute; z-index: 29; width: 1.4rem; height: 1.4rem; margin: -.7rem 0 0 -.7rem; border-radius: 50%; background: #ffe48a; pointer-events: none; animation: pp18-spark .7s ease-out forwards; }
@keyframes pp18-spark { to { transform: translate(var(--dx), var(--dy)) scale(.2); opacity: 0; } }
`
document.head.append(Object.assign(document.createElement('style'), { textContent: css }))

// ---------------- 公共：一句一句读，字跟着亮 ----------------
function charSpans(text) {
  const spans = []
  const nodes = [...String(text)].map(ch => {
    if (!isHan(ch)) return document.createTextNode(ch)
    const sp = h('span', { class: 'ch' }, ch); spans.push(sp); return sp
  })
  return { nodes, spans }
}
async function readInto(spans, line) {
  const text = line.text || ''
  const on = n => spans.forEach((sp, i) => sp.classList.toggle('on', i < n))
  on(0)
  const ok = await say(line, { onTime: ms => on(litCount(text, line.marks, ms, voiceDuration())) })
  on(spans.length)
  return ok
}

// ====================================================================
// 生肖赛跑 race：河这边排队，点“下一个到的”，它游过河站到领奖台上
// ====================================================================
const RIVER = 'M752 392 C742 480 718 590 700 740 L900 740 C882 590 858 480 848 392 Z'
const FIT = { dragon: .66, snake: .85, ox: .92, tiger: .92, horse: .92, sheep: .95, rooster: .95 }
const RANK_COL = ['#f2c14e', '#cfd6dc', '#d99a6c']
export function race(ctx, p) {
  const root = h('div', { class: 'tpl rc18' })
  const lim = { sprout: 3, seedling: 6, tree: 12 }[ctx.band] || 6
  const R = (p.runners || []).slice(0, lim), n = R.length
  const free = ctx.band === 'sprout'                 // 小芽：点哪个都行
  const cols = 3, rows = Math.ceil(n / cols)
  const ROWY = rows === 1 ? [620] : rows === 2 ? [560, 670] : rows === 3 ? [490, 590, 690] : [468, 545, 622, 700]
  const sc = n <= 3 ? 1.1 : n <= 6 ? .95 : n <= 9 ? .8 : .72
  const cx = (base, c) => base + c * 185
  const spot = k => ({ x: cx(985, k % cols), y: ROWY[Math.floor(k / cols)] })
  const slots = shuffle([...Array(n).keys()])
  if (n > 1 && slots.every((v, i) => v === i)) slots.push(slots.shift())
  const home = i => { const sl = slots[i]; return { x: cx(225, sl % cols), y: ROWY[Math.floor(sl / cols)] } }
  // 骑在别人背上的（老鼠坐在牛头上）：只在小苗、小树玩，且骑的先到
  const ride = !free && Array.isArray(p.ride) && p.ride[0] < p.ride[1] && p.ride[1] < n ? p.ride : null
  const pos = R.map((_, i) => {
    if (ride && i === ride[0]) { const c = home(ride[1]); return { x: c.x - 6, y: c.y - 112 * sc * (FIT[R[ride[1]].art] || 1) } }
    return home(i)
  })

  const scs = R.map(r => sc * (FIT[r.art] || 1))
  const items = R.map((r, i) => ({ art: r.art, arg: r.arg, x: pos[i].x, y: pos[i].y, s: scs[i], id: 'r' + i, noShadow: !!(ride && i === ride[0]) }))
  const isRider = it => (ride && it.id === 'r' + ride[0] ? 1 : 0)
  items.sort((a, b) => isRider(a) - isRider(b) || a.y - b.y)       // 后排先画、骑手最后画
  const r0 = scene({ sky: 'day', mountains: 'green', ground: 'grass', groundY: 400, items: [...(p.scene && p.scene.items || []), ...items] })
  const svg = r0.svg, pieces = r0.pieces
  const wrap = h('div', { class: 'scene-wrap' }, svg)
  const st = stars(n)
  root.append(wrap, st)

  // 河、领奖台、终点旗：画在零件下面
  const deco = s('g', { 'pointer-events': 'none' })
  const wave = (x, y, w) => `<path d="M${x} ${y} q${w / 4} -10 ${w / 2} 0 q${w / 4} 10 ${w / 2} 0" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".7"/>`
  deco.innerHTML = `<path d="${RIVER}" fill="#76b4d6"/>
    <path d="M772 400 C762 490 742 590 726 740 L778 740 C790 600 800 490 802 400 Z" fill="#8cc6e2" opacity=".55"/>
    <path d="${RIVER}" fill="none" stroke="#4f8fb6" stroke-width="7" stroke-linejoin="round" opacity=".8"/>
    <g class="rc18-wave">${wave(775, 450, 50)}${wave(800, 505, 60)}${wave(765, 565, 70)}${wave(800, 625, 80)}${wave(745, 680, 90)}${wave(790, 726, 90)}</g>
    <g transform="translate(935 440)"><rect x="-3" y="-120" width="6" height="120" rx="3" fill="#8a5a36"/><path d="M3 -120 L78 -104 L3 -84 Z" fill="#c4402f"/><circle cx="0" cy="-122" r="7" fill="#e9b23c"/></g>`
  const ripples = s('g'), badges = s('g')
  deco.append(ripples)
  const spotEls = []
  for (let k = 0; k < n; k++) {
    const { x, y } = spot(k), rx = sc * 62
    const g = s('g', { transform: `translate(${x} ${y})` })
    g.innerHTML = `<ellipse cx="0" cy="5" rx="${rx}" ry="${rx * .3}" fill="rgba(60,40,20,.2)"/><ellipse cx="0" cy="0" rx="${rx}" ry="${rx * .3}" fill="${RANK_COL[k] || '#ecdcae'}" stroke="#8a6a3a" stroke-width="3"/>
      <text class="num" x="0" y="${-rx * .36}" text-anchor="middle" font-size="${sc * 56}" fill="#fff" stroke="#6a4a22" stroke-width="${sc * 5}" paint-order="stroke" style="font-family: var(--font-kai)">${k + 1}</text>`
    deco.append(g); spotEls.push(g)
  }
  deco.append(badges)
  const first = svg.querySelector(':scope > g[data-art]')
  first ? svg.insertBefore(deco, first) : svg.append(deco)

  const outer = i => pieces.get('r' + i)
  R.forEach((r, i) => {
    const o = outer(i); if (!o) return
    o.querySelector('.act').append(s('circle', { class: 'rc18-hit', cx: 0, cy: -60, r: Math.max(80, 66 / scs[i]), fill: 'transparent', 'pointer-events': 'all' }))
    o.addEventListener('click', () => tap(i))
  })

  const setPos = (i, x, y, rot = 0) => {
    const o = outer(i); if (!o) return
    o.setAttribute('transform', `translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${rot.toFixed(1)}) scale(${scs[i]})`)
  }
  const ripple = (x, y) => {
    const e = s('ellipse', { class: 'rc18-rip', cx: x, cy: y, rx: 26, ry: 8 })
    ripples.append(e); setTimeout(() => e.remove(), 1200)
  }
  let alive = true
  function tween(i, to, { dur = 1700, arc = 46, hops = 4, swim = true } = {}) {
    const a = { ...pos[i] }
    return new Promise(res => {
      const t0 = performance.now()
      let inRiver = false
      const step = now => {
        if (!alive) return res()
        const u = Math.min(1, (now - t0) / dur)
        const e = u < .5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2
        const x = a.x + (to.x - a.x) * e
        let y = a.y + (to.y - a.y) * e - Math.sin(Math.PI * u) * arc - Math.abs(Math.sin(u * Math.PI * hops)) * 22 * (1 - u * .4)
        let rot = 0
        const inside = swim && x > 735 && x < 865
        if (inside) { y += 16; rot = Math.sin(u * Math.PI * 9) * 5 }
        if (inside !== inRiver) { inRiver = inside; sfx('water'); ripple(x, y + 4) }
        setPos(i, x, y, rot)
        if (u < 1) requestAnimationFrame(step); else { pos[i] = { x: to.x, y: to.y }; res() }
      }
      requestAnimationFrame(step)
    })
  }

  const sent = new Set()
  let next = 0, busy = true, misses = 0, idleT = 0
  function halo(i, on) {
    const o = outer(i); if (!o) return
    o.querySelectorAll('.rc18-halo').forEach(e => e.remove())
    if (on) {
      const hl = s('ellipse', { class: 'rc18-halo', cx: 0, cy: -70, rx: 108, ry: 108, fill: '#ffe27a', stroke: '#e9b23c', 'stroke-width': 8 })
      const act = o.querySelector('.act'); act.insertBefore(hl, act.firstChild)
    }
  }
  const prompt = () => say(free ? 'common:race03' : 'common:race02')
  function armIdle() { clearTimeout(idleT); idleT = setTimeout(() => { if (alive && !busy && sent.size < n) { prompt(); armIdle() } }, 16000) }

  async function tap(i) {
    if (!alive || busy || sent.has(i)) return
    const want = free ? i : next
    if (i !== want) {
      sfx('soft'); runActions([{ id: 'r' + i, act: 'shake' }], pieces); misses++
      if (misses >= 2) { runActions([{ id: 'r' + want, act: 'glow' }], pieces); halo(want, true) }
      busy = true; await say(pick(RETRY)); busy = false; armIdle()
      return
    }
    busy = true; clearTimeout(idleT); misses = 0; halo(i, false)
    sent.add(i); if (!free) next++
    const rider = ride && i === ride[0]
    sfx('tap')
    runActions([{ id: 'r' + i, act: 'hop' }], pieces)
    await sleep(260)
    const dst = spot(i)
    await tween(i, dst, rider ? { dur: 1700, arc: 190, hops: 1, swim: false } : { dur: 1750 })
    if (!alive) return
    sfx('pop'); ctx.cheer()
    runActions([{ id: 'r' + i, act: 'bounce' }], pieces)
    // 到了：台上的数字换成小徽章
    spotEls[i].querySelector('.num').setAttribute('opacity', 0)
    const bx = dst.x + sc * 52, by = dst.y - sc * 18
    const b = s('g', { class: 'rc18-badge', transform: `translate(${bx} ${by})` })
    b.innerHTML = `<circle r="${sc * 24}" fill="${RANK_COL[i] || '#f6e6b8'}" stroke="#8a6a3a" stroke-width="3"/><text y="${sc * 9}" text-anchor="middle" font-size="${sc * 30}" fill="#fff" stroke="#6a4a22" stroke-width="${sc * 3.6}" paint-order="stroke" style="font-family: var(--font-kai)">${i + 1}</text>`
    badges.append(b)
    st.set(sent.size)
    if (R[i].line) await say(R[i].line)
    if (!alive) return
    if (sent.size >= n) {
      confetti(); ctx.cheer(); await say(p.done || pick(PRAISE)); ctx.done(); return
    }
    busy = false; armIdle()
    prompt()
  }

  ;(async () => {
    await sleep(400)
    await say(p.intro || 'common:race01')
    if (!alive) return
    busy = false; armIdle()
  })()
  return { el: root, destroy: () => { alive = false; clearTimeout(idleT); stopVoice() } }
}

// ====================================================================
// 撕日历 tearoff：一页一页撕，数着日子过年
// ====================================================================
const DOWN = `<svg viewBox="-12 -12 24 24"><path d="M0 -8 L0 7 M-7 0 L0 8 L7 0" stroke="#fff" stroke-width="3.4" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>`
export function tearoff(ctx, p) {
  const root = h('div', { class: 'tpl to18' })
  const pages = (p.pages || []).slice()
  const fin = p.final || null
  const all = fin ? [...pages, { ...fin, final: true }] : pages
  const night = h('div', { class: 'to18-night' })
  const starsEl = h('div', { class: 'to18-stars' })
  for (let i = 0; i < 26; i++) starsEl.append(h('i', { style: { left: Math.random() * 100 + '%', top: Math.random() * 60 + '%', animationDelay: Math.random() * 2 + 's' } }))
  const fw = h('div', { class: 'to18-fw' })
  const cal = h('div', { class: 'to18-cal tap' })
  const head = h('div', { class: 'to18-head' })
  const month = p.month || ''
  head.append(h('span', { style: { fontSize: fitFont(month, 22, 4, 3.8, 2.4) + 'rem' } }, month))
  const pad = h('div', { class: 'to18-pad' })
  const hint = h('div', { class: 'to18-hint' })
  hint.innerHTML = DOWN
  cal.append(h('div', { class: 'to18-nail' }), head, pad, hint)
  const st = stars(all.length)
  root.append(night, starsEl, fw, cal, st)

  const els = all.map((pg, i) => {
    const day = pg.day || ''
    const dayEl = h('div', { class: 'day', style: { fontSize: fitFont(day, 18, 14, 11, 3.6) + 'rem' } }, day)
    const pic = h('div', { class: 'pic' })
    if (pg.art) pic.append(artBox(pg.art, pg.arg))
    const { nodes, spans } = charSpans(pg.line ? pg.line.text : '')
    const txt = h('div', { class: 'txt' }, ...nodes)
    const el = h('div', { class: 'to18-page', style: { zIndex: all.length - i } }, h('div', { class: 'row' }, dayEl, pic), txt)
    el._spans = spans
    pad.append(el)
    return el
  })
  let k = 0, busy = true, alive = true, finished = false, fwT = 0

  async function reveal(i) {
    st.set(i + 1)
    const pg = all[i]
    if (pg.line) await readInto(els[i]._spans, pg.line)
  }
  const COLORS = ['#e0402f', '#f2b134', '#4fa8e8', '#e8588c', '#7ad06a', '#b58af0']
  function burst(x, y) {
    const e = h('div', { class: 'to18-fw1', style: { left: x + 'px', top: y + 'px' } }, artBox('skyfirework', pick(COLORS)))
    fw.append(e); sfx(Math.random() < .5 ? 'pop' : 'drum'); setTimeout(() => e.remove(), 2000)
  }
  function fireworks() {
    const b = root.getBoundingClientRect()
    const one = () => burst(b.width * (.1 + Math.random() * .8), b.height * (.34 + Math.random() * .3))
    one(); setTimeout(one, 250); setTimeout(one, 600)
    fwT = setInterval(() => { if (alive) one() }, 700)
  }
  async function tear() {
    if (!alive || busy || k >= all.length - 1) return
    busy = true
    const top = els[k]
    sfx('whoosh')
    const an = top.animate([
      { transform: 'none', opacity: 1 },
      { transform: 'translateY(2rem) rotate(3deg)', opacity: 1, offset: .16 },
      { transform: 'translate(-6rem, 14rem) rotate(-16deg)', opacity: 1, offset: .55 },
      { transform: 'translate(-22rem, 40rem) rotate(-50deg)', opacity: 0 }], { duration: 850, easing: 'cubic-bezier(.5,0,.8,.6)', fill: 'forwards' })
    k++
    st.set(k + 1)
    an.finished.then(() => top.remove()).catch(() => {})
    await sleep(380)
    if (!alive) return
    els[k].animate([{ transform: 'scale(.97)' }, { transform: 'scale(1.015)', offset: .6 }, { transform: 'none' }], { duration: 480, easing: 'ease-out' })
    sfx('tap')
    const isFinal = k === all.length - 1 && !!fin
    if (isFinal) {
      hint.style.display = 'none'
      root.classList.add('night')
      ctx.cheer(); confetti(); fireworks()
    }
    busy = false
    await reveal(k)
    if (!alive) return
    if (isFinal && !finished) {
      finished = true
      await say(p.done || pick(PRAISE)); ctx.done()
    }
  }
  cal.addEventListener('click', e => {
    if (k < all.length - 1) tear()
    else { const b = root.getBoundingClientRect(); burst(e.clientX - b.left, e.clientY - b.top) }
  })
  // 往下一拉也能撕
  let sy = null
  cal.addEventListener('pointerdown', e => { sy = e.clientY })
  cal.addEventListener('pointerup', e => { if (sy != null && e.clientY - sy > 50) tear(); sy = null })

  ;(async () => {
    await sleep(400)
    if (p.intro) await say(p.intro)
    if (!alive) return
    busy = false
    if (all.length <= 1) hint.style.display = 'none'
    await reveal(0)
    if (!alive) return
    if (all.length <= 1 && !finished) { finished = true; ctx.cheer(); confetti(); await say(p.done || pick(PRAISE)); ctx.done() }
  })()
  return { el: root, destroy: () => { alive = false; clearInterval(fwT); stopVoice() } }
}

// ====================================================================
// 诗配画 poempic：一句一句读诗，把画里缺的东西贴上去
// ====================================================================
export function poempic(ctx, p) {
  const root = h('div', { class: 'tpl pp18' })
  const steps = (p.steps || []).slice()
  const sp = p.scene || {}
  const panel = h('div', { class: 'pp18-panel' })
  const linesEl = h('div', { class: 'pp18-lines' })
  const tray = h('div', { class: 'pp18-tray' })
  panel.append(linesEl, tray)
  const stage = h('div', { class: 'pp18-stage' })
  root.append(panel, stage)

  // 诗句：steps 里有 line 的依次排出来（一步没写 line，就接着上一句）
  const poem = []
  steps.forEach(stp => { if (stp.line) poem.push(stp.line) })
  let li = -1
  const stepLine = steps.map(stp => (stp.line ? ++li : Math.max(0, li)))
  const lnEls = poem.map(line => {
    const { nodes, spans } = charSpans(line.text)
    const fsz = Math.min(3.7, 23.4 / Math.max(5, [...line.text].length))
    const el = h('div', { class: 'pp18-ln', style: { fontSize: fsz + 'rem' } })
    if (ctx.showPinyin && line.py) el.append(h('span', { class: 'py' }, line.py))
    el.append(...nodes)
    el._spans = spans; el._line = line
    linesEl.append(el)
    return el
  })

  // 画：只有背景和（可选的）背景小物；每一步要贴的东西先藏起来，贴的时候再冒出来
  const items = [...(sp.items || []), ...steps.map((stp, i) => ({ art: stp.art, arg: stp.arg, x: stp.x ?? 800, y: stp.y ?? 560, s: stp.s || 1, flip: stp.flip, id: 'p' + i, hidden: true, anim: stp.anim }))]
  const sc = scene({ sky: sp.sky || 'day', mountains: sp.mountains === undefined ? 'green' : sp.mountains, ground: sp.ground === undefined ? 'grass' : sp.ground, groundY: sp.groundY, water: sp.water, weather: sp.weather, items })
  sc.svg.setAttribute('viewBox', '290 0 1020 720')
  sc.svg.setAttribute('preserveAspectRatio', 'xMidYMid meet')
  stage.append(sc.svg)
  const st = stars(steps.length)
  stage.append(st)

  let alive = true, k = -1, busy = true, misses = 0, finishing = false
  const NOPT = ctx.band === 'sprout' ? 1 : ctx.band === 'seedling' ? 2 : 3
  function mark(i) { lnEls.forEach((el, j) => { el.classList.toggle('cur', j === i); el.classList.toggle('done', j < i) }) }
  const readLn = async i => { const el = lnEls[i]; if (el) await readInto(el._spans, el._line) }
  lnEls.forEach((el, i) => el.addEventListener('click', () => { if (alive && !finishing && i <= (stepLine[Math.max(0, k)] ?? 0)) readLn(i) }))

  function flyTo(chip, stp) {
    return new Promise(res => {
      const rb = root.getBoundingClientRect(), cr = chip.getBoundingClientRect()
      const t = sceneToScreen(sc.svg, stp.x ?? 800, (stp.y ?? 560) - 70 * (stp.s || 1))
      const fly = h('div', { class: 'pp18-fly' }, artBox(chip._opt.art, chip._opt.arg))
      const w = cr.width
      fly.style.width = w + 'px'; fly.style.height = w + 'px'
      const x0 = cr.left - rb.left, y0 = cr.top - rb.top
      root.append(fly)
      const x1 = t.x - rb.left - w / 2, y1 = t.y - rb.top - w / 2
      const an = fly.animate([
        { transform: `translate(${x0}px, ${y0}px) scale(1) rotate(0deg)` },
        { transform: `translate(${(x0 + x1) / 2}px, ${Math.min(y0, y1) - 70}px) scale(1.25) rotate(-8deg)`, offset: .5 },
        { transform: `translate(${x1}px, ${y1}px) scale(${.8 + .3 * (stp.s || 1)}) rotate(0deg)` }], { duration: 750, easing: 'cubic-bezier(.4,.1,.3,1)', fill: 'forwards' })
      an.finished.then(() => {
        for (let n = 0; n < 9; n++) {
          const a = n / 9 * Math.PI * 2
          const spk = h('div', { class: 'pp18-spark', style: { left: x1 + w / 2 + 'px', top: y1 + w / 2 + 'px', '--dx': Math.cos(a) * 60 + 'px', '--dy': Math.sin(a) * 60 + 'px' } })
          root.append(spk); setTimeout(() => spk.remove(), 800)
        }
        fly.remove(); res()
      }).catch(res)
    })
  }

  function showTray(stp) {
    tray.innerHTML = ''; misses = 0
    const wrongs = (stp.wrong || []).slice(0, NOPT - 1)
    const opts = shuffle([{ art: stp.art, arg: stp.arg, ok: true }, ...wrongs.map(w => ({ art: w.art, arg: w.arg }))])
    return new Promise(done => {
      opts.forEach(opt => {
        const chip = h('div', { class: 'pp18-chip' }, artBox(opt.art, opt.arg))
        if (opt.ok) chip.dataset.ok = '1'
        chip._opt = opt
        tray.append(chip)
        const homeBack = () => { chip.classList.remove('dragging'); chip.classList.add('back'); chip.style.transform = '' }
        const choose = async () => {
          if (busy) return homeBack()
          if (!opt.ok) {
            homeBack(); sfx('soft'); animate(chip, 'anim-shake', 450); misses++
            if (misses >= 2) tray.querySelector('[data-ok]')?.classList.add('pulse')
            busy = true; await say(pick(RETRY)); busy = false
            return
          }
          busy = true
          sfx('pop')
          chip.style.transform = ''
          const fl = flyTo(chip, stp)
          chip.style.visibility = 'hidden'
          tray.querySelectorAll('.pp18-chip').forEach(c => { if (c !== chip) c.style.opacity = 0 })
          done(fl)
        }
        dragGesture(chip, {
          onStart: () => { if (busy) return false; chip.classList.remove('back'); chip.classList.add('dragging'); sfx('tap') },
          onMove: (dx, dy) => { chip.style.transform = `translate(${dx}px, ${dy}px) scale(1.12)` },
          onEnd: (e, moved) => {
            if (!moved) return choose()
            if (e.clientX > panel.getBoundingClientRect().right - 6) choose(); else homeBack()
          },
          onCancel: homeBack,
        })
      })
    })
  }

  async function run() {
    await sleep(400)
    if (p.intro) await say(p.intro)
    for (k = 0; k < steps.length && alive; k++) {
      const stp = steps[k]
      busy = true
      mark(stepLine[k])
      if (stp.line) await readLn(stepLine[k])
      if (!alive) return
      busy = false
      await (await showTray(stp))
      if (!alive) return
      tray.innerHTML = ''
      runActions([{ id: 'p' + k, act: 'show' }], sc.pieces)
      sfx('good'); ctx.cheer(); st.set(k + 1)
      await sleep(300)
      runActions([{ id: 'p' + k, act: stp.act || 'bounce' }], sc.pieces)
      await sleep(900)
    }
    if (!alive) return
    // 画好了：把整首诗再读一遍
    finishing = true; busy = true
    await sleep(300)
    confetti()
    for (let i = 0; i < poem.length && alive; i++) { mark(i); lnEls[i].classList.add('cur'); await readLn(i) }
    lnEls.forEach(e => { e.classList.remove('cur'); e.classList.add('done') })
    if (!alive) return
    ctx.cheer(); await say(p.done || pick(PRAISE)); ctx.done()
  }
  run()
  return { el: root, destroy: () => { alive = false; stopVoice() } }
}
