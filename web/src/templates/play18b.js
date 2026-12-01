// 1.8 新玩法（第二批）：fill 逐个放进去、knead 搓汤圆、balance 竖鸡蛋、kite 放风筝
import { h, s, sleep, pick, animate, drag as dragGesture } from '../core/dom.js'
import { say, sfx, stopVoice } from '../core/audio.js'
import { scene, artBox, BOX } from '../art/scenery.js'
import { runActions } from '../art/actions.js'
import { stars, confetti, PRAISE, RETRY } from './kit.js'

const css = `
/* ---------- fill ---------- */
.f18 .f18-tray { position: absolute; left: 0; right: 0; bottom: .8rem; display: flex; justify-content: center; z-index: 4; pointer-events: none; }
.f18 .f18-chip { position: relative; width: 10rem; height: 10rem; border-radius: 2rem; background: rgba(251,244,227,.97); box-shadow: 0 .45rem 0 rgba(80,55,20,.2); touch-action: none;
  display: grid; place-items: center; padding: .7rem; pointer-events: auto; transition: opacity .4s, transform .2s; }
.f18 .f18-chip svg { width: 100%; height: 100%; pointer-events: none; }
.f18 .f18-chip.dragging { z-index: 10; box-shadow: 0 1rem 2rem rgba(0,0,0,.25); transition: none; }
.f18 .f18-chip.back { transition: transform .3s ease-out; }
.f18 .f18-chip.pulse { animation: f18-pulse 1s ease-in-out infinite; }
.f18 .f18-chip.gone { opacity: 0; pointer-events: none; }
.f18 .f18-chip b { position: absolute; right: -.7rem; top: -.7rem; min-width: 3.2rem; height: 3.2rem; border-radius: 1.6rem; background: var(--red); color: #fff; font: 2.1rem/3.2rem var(--font-kai); text-align: center; padding: 0 .5rem; }
@keyframes f18-pulse { 0%,100% { transform: scale(1); } 50% { transform: scale(1.1); box-shadow: 0 0 0 .4rem var(--gold), 0 .45rem 0 rgba(80,55,20,.2); } }
.f18 .f18-fly { position: absolute; left: 0; top: 0; z-index: 8; pointer-events: none; will-change: transform; }
.f18 .f18-fly svg { width: 100%; height: 100%; }
.f18 .f18-spark { position: absolute; width: 1.4rem; height: 1.4rem; margin: -.7rem; border-radius: 50%; background: #ffe58a; z-index: 7; pointer-events: none; }

/* ---------- knead ---------- */
.k18 .k18-dough { position: absolute; left: 36%; top: 54%; width: 0; height: 0; z-index: 3; touch-action: none; }
.k18 .k18-hit { position: absolute; left: -11rem; top: -9rem; width: 22rem; height: 18rem; touch-action: none; }
.k18 .k18-body { position: absolute; left: 50%; top: 50%; transition: width .35s cubic-bezier(.3,1.4,.5,1), height .35s cubic-bezier(.3,1.4,.5,1), border-radius .35s ease-out; pointer-events: none;
  transform: translate(-50%, -50%); }
.k18 .k18-body .sq { position: absolute; inset: 0; border-radius: inherit; pointer-events: none;
  background: radial-gradient(circle at 34% 26%, rgba(255,255,255,.75), rgba(255,255,255,0) 42%); box-shadow: inset -.9rem -1.1rem 1.8rem rgba(150,100,50,.2), 0 1.4rem .8rem -.9rem rgba(60,40,20,.3); }
.k18 .k18-body.idle { animation: k18-idle 2.4s ease-in-out infinite; }
@keyframes k18-idle { 0%,100% { transform: translate(-50%, -50%) rotate(0deg); } 25% { transform: translate(-50%, -50%) rotate(-2.4deg) scale(1.02, .98); } 75% { transform: translate(-50%, -50%) rotate(2.4deg) scale(.98, 1.02); } }
.k18 .k18-hand { position: absolute; width: 5rem; height: 5rem; border-radius: 50%; background: rgba(255,255,255,.55); border: .3rem dashed rgba(180,130,70,.7); z-index: 4; pointer-events: none; left: 36%; top: 54%; margin: -2.5rem;
  animation: k18-rub 1.6s ease-in-out infinite; }
@keyframes k18-rub { 0%,100% { transform: translate(-4rem, .6rem); } 50% { transform: translate(4rem, -.6rem); } }
.k18 .k18-bowl { position: absolute; right: 7%; bottom: 9%; width: 23rem; z-index: 3; pointer-events: none; }
.k18 .k18-bowl svg { width: 100%; display: block; }
.k18 .k18-ball { position: absolute; border-radius: 50%; z-index: 2; pointer-events: none;
  background: radial-gradient(circle at 34% 26%, rgba(255,255,255,.8), rgba(255,255,255,0) 45%); box-shadow: inset -.5rem -.6rem 1rem rgba(150,100,50,.2); }
.k18 .k18-fly { z-index: 6; }
.k18 .k18-ring { position: absolute; left: 36%; top: 54%; width: 22rem; height: 22rem; margin: -11rem; z-index: 2; pointer-events: none; }
.k18 .k18-ring circle { fill: none; stroke-width: 3.5; stroke-linecap: round; }

/* ---------- balance ---------- */
.b18 .b18-egg { position: absolute; left: 50%; width: 11rem; height: 14rem; margin-left: -5.5rem; z-index: 3; transform-origin: 50% 97%; pointer-events: none; will-change: transform; }
.b18 .b18-egg svg { width: 100%; height: 100%; display: block; overflow: visible; }
.b18 .b18-ring { position: absolute; left: 50%; width: 24rem; height: 24rem; margin-left: -12rem; z-index: 2; pointer-events: none; }
.b18 .b18-ring circle { fill: none; stroke-linecap: round; }
.b18 .b18-zone { position: absolute; top: 4.6rem; bottom: 0; width: 38%; z-index: 4; touch-action: none; }
.b18 .b18-zone.l { left: 0; } .b18 .b18-zone.r { right: 0; }
.b18 .b18-btn { position: absolute; bottom: 2.4rem; width: 9rem; height: 9rem; border-radius: 50%; background: rgba(255,250,238,.82); box-shadow: 0 .45rem 0 rgba(80,55,20,.2);
  display: grid; place-items: center; transition: transform .1s, background .15s; pointer-events: none; }
.b18 .b18-zone.l .b18-btn { left: 3rem; } .b18 .b18-zone.r .b18-btn { right: 3rem; }
.b18 .b18-btn svg { width: 5rem; height: 5rem; }
.b18 .b18-zone.on .b18-btn { transform: scale(.92); background: #fff1b8; }
.b18 .b18-zone.nudge .b18-btn { animation: f18-pulse 1s ease-in-out infinite; }

/* ---------- kite ---------- */
.kt18 .kt18-str { position: absolute; inset: 0; width: 100%; height: 100%; z-index: 2; pointer-events: none; }
.kt18 .kt18-kite { position: absolute; left: 0; top: 0; height: 12rem; width: 8rem; z-index: 3; pointer-events: none; will-change: transform; margin: -6rem 0 0 -4rem; transform-origin: 50% 80%; }
.kt18 .kt18-kite svg { width: 100%; height: 100%; display: block; overflow: visible; }
.kt18 .kt18-cloud { position: absolute; width: 16rem; z-index: 1; pointer-events: none; transition: transform .4s, filter .4s; margin: -4rem 0 0 -8rem; }
.kt18 .kt18-cloud svg { width: 100%; display: block; }
.kt18 .kt18-cloud.on { transform: scale(1.15); filter: drop-shadow(0 0 1.4rem #ffd95a); }
.kt18 .kt18-meter { position: absolute; right: max(1.6rem, env(safe-area-inset-right)); top: 6.4rem; bottom: 3rem; width: 2.6rem; border-radius: 1.3rem; background: rgba(255,255,255,.7); box-shadow: inset 0 0 0 .25rem rgba(120,90,50,.35); z-index: 3; pointer-events: none; }
.kt18 .kt18-fill { position: absolute; left: .3rem; right: .3rem; bottom: .3rem; border-radius: 1rem; background: linear-gradient(0deg, #8ccf6a, #ffd95a); height: 0; }
.kt18 .kt18-fill.hold { background: linear-gradient(0deg, #ffd95a, #ff9a3c); }
.kt18 .kt18-tick { position: absolute; left: -1.4rem; width: 5.4rem; height: 5.4rem; margin-top: -2.7rem; }
.kt18 .kt18-tick svg { width: 100%; height: 100%; }
.kt18 .kt18-hint { position: absolute; left: 50%; bottom: 3rem; margin-left: -4.5rem; width: 9rem; height: 9rem; z-index: 3; pointer-events: none; opacity: 0; transition: opacity .4s; }
.kt18 .kt18-hint.show { opacity: .9; animation: kt18-tap 1.1s ease-in-out infinite; }
@keyframes kt18-tap { 0%,100% { transform: scale(1); } 50% { transform: scale(.82); } }
.kt18 .kt18-wind { position: absolute; width: 14rem; z-index: 2; pointer-events: none; opacity: 0; }
.kt18 .kt18-wind svg { width: 100%; display: block; }
`
document.head.append(Object.assign(document.createElement('style'), { textContent: css }))

const clamp = (v, a, b) => Math.max(a, Math.min(b, v))
const lerp = (a, b, t) => a + (b - a) * t
const rem = () => parseFloat(getComputedStyle(document.documentElement).fontSize) || 10
const waapi = (el, frames, opts) => { try { return el.animate(frames, opts) } catch { return null } }
const chevron = dir => s('svg', { viewBox: '0 0 50 50' }, s('path', { d: dir < 0 ? 'M32 8 L14 25 L32 42' : 'M18 8 L36 25 L18 42', fill: 'none', stroke: '#b9803c', 'stroke-width': 8, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }))

// ============================================================
// fill：一个一个放进去（喜鹊搭桥、石头装船、河灯放到河里……）
// ============================================================
export function fill(ctx, p) {
  const root = h('div', { class: 'tpl f18' })
  const slots = p.slots || [], n = slots.length
  const piece = p.piece || {}
  const wrap = h('div', { class: 'scene-wrap' })
  const spec = JSON.parse(JSON.stringify(p.scene || {}))
  spec.items = spec.items || []
  const ghostOn = p.ghost !== false
  slots.forEach((sl, i) => {
    const base = { art: piece.art, arg: piece.arg, x: sl.x, y: sl.y, s: sl.s ?? piece.s ?? 1, flip: sl.flip, anim: piece.anim, noShadow: true }
    if (ghostOn) spec.items.push({ ...base, anim: undefined, id: 'fg' + i })
    spec.items.push({ ...base, id: 'fs' + i, hidden: true })
  })
  const r = scene(spec)
  const pieces = r.pieces
  wrap.append(r.svg)
  // 标记线（比如曹冲刻在船帮上的记号）：画进船这个零件里，船沉它也跟着沉
  if (p.mark && pieces.get(p.mark.id)) {
    const fx = pieces.get(p.mark.id).querySelector('.fx')
    const m = p.mark
    fx.append(s('line', { x1: m.x1 ?? -116, y1: m.y1 ?? -22, x2: m.x2 ?? -82, y2: m.y2 ?? -22, stroke: m.color || '#d8342a', 'stroke-width': 7, 'stroke-linecap': 'round' }))
  }
  slots.forEach((sl, i) => {
    const g = pieces.get('fg' + i)
    if (!g) return
    const b = BOX[piece.art] ? BOX[piece.art].split(' ').map(Number) : [-60, -120, 120, 130]
    const inner = g.querySelector('.fx').firstChild
    if (inner) { inner.style.opacity = .28; inner.style.filter = 'grayscale(.8) brightness(1.15)' }
    g.querySelector('.fx').append(s('ellipse', { cx: b[0] + b[2] / 2, cy: b[1] + b[3] / 2, rx: b[2] * .6, ry: b[3] * .58, fill: 'none', stroke: 'rgba(255,255,255,.9)', 'stroke-width': 5, 'stroke-dasharray': '14 10', 'stroke-linecap': 'round' }))
  })

  const tray = h('div', { class: 'f18-tray' })
  const badge = h('b', String(n))
  const chip = h('div', { class: 'f18-chip' }, artBox(piece.art, piece.arg), badge)
  tray.append(chip)
  const st = stars(n)
  root.append(wrap, tray, st)

  let k = 0, busy = false, alive = true, idleT = null
  const all = () => Array.from({ length: n }, (_, i) => i)
  // 把"每放一个要做的动作"里的特殊 id 展开
  function expand(list, last) {
    const out = []
    for (const a of list || []) {
      if (a.id === '$last') out.push({ ...a, id: 'fs' + last })
      else if (a.id === '$all') for (let i = 0; i <= last; i++) out.push({ ...a, id: 'fs' + i })
      else {
        out.push(a)
        // 放进某个零件里的东西跟着它动（包括还没放的空位）
        if (p.into && a.id === p.into && a.act === 'move') all().forEach(i => { out.push({ ...a, id: 'fs' + i }); if (ghostOn) out.push({ ...a, id: 'fg' + i }) })
      }
    }
    return out
  }
  function rearm() {
    clearTimeout(idleT)
    chip.classList.remove('pulse')
    idleT = setTimeout(() => alive && !busy && k < n && chip.classList.add('pulse'), ctx.band === 'sprout' ? 3500 : 6500)
  }
  async function put(from) {
    if (busy || k >= n) return
    busy = true; chip.classList.remove('pulse'); clearTimeout(idleT)
    const i = k++
    const g = pieces.get('fs' + i), b = root.getBoundingClientRect()
    const tr = (g || chip).getBoundingClientRect()
    const R = rem()
    const sz = clamp(Math.max(tr.width, tr.height), 5 * R, 13 * R)
    const tx = tr.left + tr.width / 2 - b.left, ty = tr.top + tr.height / 2 - b.top
    const fx0 = from.x - b.left, fy0 = from.y - b.top
    const fly = h('div', { class: 'f18-fly' }, artBox(piece.art, piece.arg))
    fly.style.width = fly.style.height = sz + 'px'
    root.append(fly)
    const c0 = [fx0 - sz / 2, fy0 - sz / 2], c1 = [tx - sz / 2, ty - sz / 2]
    const lift = Math.min(110, Math.hypot(c1[0] - c0[0], c1[1] - c0[1]) * .35) + 30
    const s0 = (9 * R) / sz
    const dur = 620
    badge.textContent = String(n - k)
    if (k >= n) chip.classList.add('gone')
    sfx('whoosh')
    const an = waapi(fly, [
      { transform: `translate(${c0[0]}px, ${c0[1]}px) scale(${s0}) rotate(0deg)` },
      { transform: `translate(${(c0[0] + c1[0]) / 2}px, ${Math.min(c0[1], c1[1]) - lift}px) scale(${(s0 + 1) / 2 * 1.12}) rotate(-8deg)`, offset: .55 },
      { transform: `translate(${c1[0]}px, ${c1[1]}px) scale(1.08) rotate(0deg)`, offset: .88 },
      { transform: `translate(${c1[0]}px, ${c1[1]}px) scale(1) rotate(0deg)` },
    ], { duration: dur, easing: 'cubic-bezier(.3,.1,.4,1)', fill: 'forwards' })
    await sleep(an ? dur : 0)
    if (!alive) return
    fly.remove()
    runActions([{ id: 'fs' + i, act: 'show' }, ...(ghostOn ? [{ id: 'fg' + i, act: 'hide' }] : [])], pieces, { instant: true })
    runActions([{ id: 'fs' + i, act: 'bounce' }], pieces)
    sfx('pop'); st.set(k); ctx.cheer()
    for (let j = 0; j < 6; j++) {
      const sp = h('div', { class: 'f18-spark' }); sp.style.left = tx + 'px'; sp.style.top = ty + 'px'; root.append(sp)
      const a = Math.PI * 2 * j / 6, d = sz * .55
      const sa = waapi(sp, [{ transform: 'scale(1)', opacity: 1 }, { transform: `translate(${Math.cos(a) * d}px, ${Math.sin(a) * d}px) scale(.1)`, opacity: 0 }], { duration: 520, easing: 'ease-out' })
      setTimeout(() => sp.remove(), sa ? 540 : 0)
    }
    if (p.each) runActions(expand(p.each, i), pieces)
    const ln = p.lines && p.lines[i]
    if (ln) await say(ln); else await sleep(p.each ? 900 : 350)
    if (!alive) return
    if (k >= n) return finish()
    busy = false; rearm()
  }
  async function finish() {
    const f = p.final || {}
    if (f.do) runActions(expand(f.do, n - 1), pieces)
    ctx.cheer(); sfx('good')
    if (f.line) await say(f.line)
    else await sleep(900)
    if (!alive) return
    confetti()
    await say(p.done || pick(PRAISE))
    if (alive) ctx.done()
  }
  let home0 = null
  dragGesture(chip, {
    onStart: () => { if (busy || k >= n) return false; clearTimeout(idleT); home0 = chip.getBoundingClientRect(); chip.classList.remove('back', 'pulse'); chip.classList.add('dragging') },
    onMove: (dx, dy) => { chip.style.transform = `translate(${dx}px, ${dy}px) scale(1.12)` },
    onEnd: (e, moved) => {
      chip.classList.remove('dragging'); chip.classList.add('back'); chip.style.transform = ''
      const r0 = home0
      const inTray = e.clientX > r0.left && e.clientX < r0.right && e.clientY > r0.top && e.clientY < r0.bottom
      if (!moved || inTray) { sfx('tap'); put({ x: r0.left + r0.width / 2, y: r0.top + r0.height / 2 }) }
      else put({ x: e.clientX, y: e.clientY })
    },
    onCancel: () => { chip.classList.remove('dragging'); chip.classList.add('back'); chip.style.transform = ''; rearm() },
  })
  ;(async () => {
    await sleep(300)
    await say(p.intro || 'common:fi01')
    if (alive) rearm()
  })()
  return { el: root, destroy: () => { alive = false; clearTimeout(idleT); stopVoice() } }
}

// ============================================================
// knead：搓汤圆
// ============================================================
export function knead(ctx, p) {
  const root = h('div', { class: 'tpl k18' })
  const count = clamp(p.count || 3, 1, 6)
  const colors = p.colors && p.colors.length ? p.colors : ['#fffaf2', '#f7c6cf']
  const r = scene({ sky: 'day', mountains: false, ground: 'floor', items: [{ art: 'table', x: 560, y: 650, s: 1.9, id: 'tb' }] })
  const wrap = h('div', { class: 'scene-wrap' }, r.svg)
  const need = { sprout: 520, seedling: 950, tree: 1400 }[ctx.band] || 950
  const tapGain = { sprout: .36, seedling: .2, tree: .14 }[ctx.band] || .2
  const dough = h('div', { class: 'k18-dough' })
  const body = h('div', { class: 'k18-body idle' }, h('div', { class: 'sq' }))
  const hit = h('div', { class: 'k18-hit' })
  dough.append(body, hit)
  const ringSvg = s('svg', { class: 'k18-ring', viewBox: '0 0 100 100' })
  const track = s('circle', { cx: 50, cy: 50, r: 46, stroke: 'rgba(255,255,255,.35)' }), arc = s('circle', { cx: 50, cy: 50, r: 46, stroke: '#f2b632', 'stroke-dasharray': '289', 'stroke-dashoffset': '289', transform: 'rotate(-90 50 50)' })
  ringSvg.append(track, arc)
  const hand = h('div', { class: 'k18-hand' })
  const bowl = h('div', { class: 'k18-bowl' }, artBox('bowl'))
  const st = stars(count)
  root.append(wrap, ringSvg, bowl, dough, hand, st)

  let idx = 0, prog = 0, alive = true, busy = true, lump = null, lastSq = 0, lastSfx = 0, idleT = null
  const rand = (a, b) => a + Math.random() * (b - a)
  const makeLump = () => ({ a: rand(26, 40), b: rand(28, 44), c: rand(28, 42), d: rand(26, 40), e: rand(28, 42), f: rand(30, 44) })
  function shape() {
    const t = clamp(prog, 0, 1), L = lump
    const m = v => 50 + (v - 50) * (1 - t)
    const rad = `${m(L.a)}% ${m(100 - L.a)}% ${m(L.b)}% ${m(100 - L.b)}% / ${m(L.c)}% ${m(L.d)}% ${m(100 - L.e)}% ${m(100 - L.f)}%`
    body.style.borderRadius = rad
    body.style.width = lerp(17.5, 12.5, t) + 'rem'
    body.style.height = lerp(9.5, 12.5, t) + 'rem'
    arc.setAttribute('stroke-dashoffset', String(289 * (1 - t)))
  }
  function newDough() {
    lump = makeLump(); prog = 0; lastSq = 0
    body.style.background = colors[idx % colors.length]
    body.style.transition = 'none'; shape(); void body.offsetWidth; body.style.transition = ''
    body.classList.add('idle')
    waapi(dough, [{ transform: 'scale(.2)', opacity: 0 }, { transform: 'scale(1.1)', opacity: 1, offset: .7 }, { transform: 'scale(1)', opacity: 1 }], { duration: 480, easing: 'ease-out' })
    hand.style.display = ''
    busy = false; rearm()
  }
  function rearm() {
    clearTimeout(idleT); hand.style.opacity = 0
    idleT = setTimeout(() => { if (alive && !busy && prog < .3) hand.style.opacity = 1 }, 3500)
  }
  function squash(strong) {
    waapi(body, [
      { transform: 'translate(-50%, -50%) scale(1, 1)' },
      { transform: `translate(-50%, -50%) scale(${strong ? 1.14 : 1.07}, ${strong ? .86 : .93})`, offset: .35 },
      { transform: 'translate(-50%, -50%) scale(.97, 1.04)', offset: .7 },
      { transform: 'translate(-50%, -50%) scale(1, 1)' },
    ], { duration: strong ? 380 : 260, easing: 'ease-out' })
  }
  function bump(amount, tap) {
    if (busy) return
    body.classList.remove('idle'); hand.style.opacity = 0; rearm()
    prog = Math.min(1, prog + amount)
    shape()
    const now = performance.now()
    if (tap || prog - lastSq >= .09) { lastSq = prog; squash(tap) }
    if (now - lastSfx > 230) { lastSfx = now; sfx(tap ? 'tap' : 'soft') }
    if (prog >= 1) complete()
  }
  async function complete() {
    busy = true; clearTimeout(idleT)
    const i = idx
    sfx('good'); ctx.cheer()
    squash(true)
    const ln = p.lines && p.lines[i]
    const sp = ln ? say(ln) : null
    await sleep(520)
    if (!alive) return
    // 圆球跳进碗里
    const b = root.getBoundingClientRect(), br = body.getBoundingClientRect(), bw = bowl.getBoundingClientRect()
    const R = rem(), d = 5.6 * R
    const slotsPos = [[-.2, .1], [.2, .1], [0, .1], [-.34, .12], [.34, .12], [0, -.34]]
    // 第一层三个，第二层两个，第三层一个
    const pos = [[-.25, 0], [0, 0], [.25, 0], [-.125, -.2], [.125, -.2], [0, -.4]][i] || [0, 0]
    const cx = bw.left + bw.width / 2 - b.left + pos[0] * bw.width, cy = bw.top - b.top + 6 + pos[1] * bw.width * 1.0
    const ball = h('div', { class: 'k18-ball k18-fly' })
    ball.style.width = ball.style.height = d + 'px'
    ball.style.background = body.style.background + ''
    const bg = colors[i % colors.length]
    ball.style.backgroundColor = bg
    ball.style.left = ball.style.top = '0px'
    const sx = br.left + br.width / 2 - b.left - d / 2, sy = br.top + br.height / 2 - b.top - d / 2
    const ex = cx - d / 2, ey = cy - d / 2
    const s0 = br.width / d
    root.append(ball)
    dough.style.visibility = 'hidden'; ringSvg.style.opacity = 0
    const dur = 700
    const an = waapi(ball, [
      { transform: `translate(${sx}px, ${sy}px) scale(${s0})` },
      { transform: `translate(${(sx + ex) / 2}px, ${Math.min(sy, ey) - 120}px) scale(${(s0 + 1) / 2 * .8})`, offset: .5 },
      { transform: `translate(${ex}px, ${ey}px) scale(1.12, .88)`, offset: .86 },
      { transform: `translate(${ex}px, ${ey}px) scale(1)` },
    ], { duration: dur, easing: 'cubic-bezier(.35,.1,.45,1)', fill: 'forwards' })
    sfx('whoosh')
    await sleep(an ? dur : 0)
    if (!alive) return
    ball.classList.remove('k18-fly'); ball.style.zIndex = 2
    ball.style.transform = `translate(${ex}px, ${ey}px)`
    sfx('pop'); st.set(i + 1)
    animate(bowl, 'anim-pop', 450)
    if (sp) await sp
    idx++
    if (idx >= count) {
      confetti(); await say(p.done || pick(PRAISE))
      if (alive) ctx.done()
      return
    }
    dough.style.visibility = ''; ringSvg.style.opacity = 1
    await sleep(250)
    if (alive) newDough()
  }
  // 手在面团上来回搓，或者一下一下拍
  let last = null, downAt = 0, moved = 0, ox = 0, oy = 0
  const rect = () => hit.getBoundingClientRect()
  hit.addEventListener('pointerdown', e => {
    if (busy || last) return
    hit.setPointerCapture?.(e.pointerId)
    last = { id: e.pointerId, x: e.clientX, y: e.clientY }
    downAt = performance.now(); moved = 0
    e.preventDefault()
  })
  hit.addEventListener('pointermove', e => {
    if (!last || e.pointerId !== last.id) return
    const dx = e.clientX - last.x, dy = e.clientY - last.y
    const dist = Math.hypot(dx, dy)
    last.x = e.clientX; last.y = e.clientY
    moved += dist
    const rc = rect(), cx = rc.left + rc.width / 2, cy = rc.top + rc.height / 2
    ox = clamp((e.clientX - cx) * .16, -24, 24); oy = clamp((e.clientY - cy) * .16, -16, 16)
    dough.style.transform = `translate(${ox}px, ${oy}px) rotate(${clamp(dx * .3, -8, 8)}deg)`
    bump(dist / need, false)
  })
  const up = e => {
    if (!last || e.pointerId !== last.id) return
    const wasTap = moved < 14 && performance.now() - downAt < 450
    last = null
    waapi(dough, [{ transform: dough.style.transform || 'none' }, { transform: 'translate(0,0)' }], { duration: 220, easing: 'ease-out' })
    dough.style.transform = ''
    if (wasTap) bump(tapGain, true)
  }
  hit.addEventListener('pointerup', up)
  hit.addEventListener('pointercancel', e => { if (last && e.pointerId === last.id) { last = null; dough.style.transform = '' } })
  ;(async () => {
    await sleep(300)
    lump = makeLump(); shape()
    body.style.background = colors[0]
    const intro = say(p.intro || 'common:kn01')
    newDough()
    await intro
  })()
  return { el: root, destroy: () => { alive = false; clearTimeout(idleT); stopVoice() } }
}

// ============================================================
// balance：竖鸡蛋
// ============================================================
export function balance(ctx, p) {
  const root = h('div', { class: 'tpl b18' })
  const band = ctx.band
  const cfg = {
    sprout: { a: .55, wind: 5, grow: .15, limit: 62, zone: 20, hold: Math.max(1.5, (p.time || 3) - 1) },
    seedling: { a: 1.3, wind: 9, grow: .5, limit: 36, zone: 12, hold: p.time || 3 },
    tree: { a: 1.8, wind: 14, grow: .9, limit: 30, zone: 8, hold: (p.time || 3) + 1 },
  }[band] || { a: 1.3, wind: 9, grow: .5, limit: 36, zone: 12, hold: p.time || 3 }
  const r = scene({ sky: 'day', mountains: 'green', ground: 'floor', items: [{ art: 'table', x: 800, y: 690, s: 2.1, id: 'tb' }] })
  const wrap = h('div', { class: 'scene-wrap' }, r.svg)
  const egg = h('div', { class: 'b18-egg' }, artBox(p.art || 'egg'))
  const ringSvg = s('svg', { class: 'b18-ring', viewBox: '0 0 100 100' })
  const track = s('circle', { cx: 50, cy: 50, r: 45, 'stroke-width': 2.4, stroke: 'rgba(255,255,255,.55)' })
  const arc = s('circle', { cx: 50, cy: 50, r: 45, 'stroke-width': 3.6, stroke: '#f2b632', 'stroke-dasharray': '283', 'stroke-dashoffset': '283', transform: 'rotate(-90 50 50)' })
  ringSvg.append(track, arc)
  const mkZone = side => {
    const z = h('div', { class: 'b18-zone ' + side }, h('div', { class: 'b18-btn' }, chevron(side === 'l' ? -1 : 1)))
    return z
  }
  const zl = mkZone('l'), zr = mkZone('r')
  root.append(wrap, ringSvg, egg, zl, zr)

  let th = (Math.random() < .5 ? -1 : 1) * 3, om = 0, t = 0, steady = 0, state = 'wait', raf = 0, alive = true, last = 0
  const ph = [Math.random() * 6, Math.random() * 6, Math.random() * 6]
  let pushing = 0, nudgeT = null, touched = false
  function layout() {
    const b = root.getBoundingClientRect(), tb = r.pieces.get('tb')
    const tr = tb ? tb.getBoundingClientRect() : null
    const top = tr && tr.height ? tr.top - b.top : b.height * .72
    egg.style.top = (top - egg.offsetHeight + 18) + 'px'
    const cy = top - egg.offsetHeight * .5 + 12
    ringSvg.style.top = (cy - ringSvg.getBoundingClientRect().height / 2) + 'px'
    zl.querySelector('.b18-btn').style.bottom = zr.querySelector('.b18-btn').style.bottom = ''
  }
  function render() {
    egg.style.transform = `rotate(${th.toFixed(2)}deg)`
    arc.setAttribute('stroke-dashoffset', String(283 * (1 - clamp(steady / cfg.hold, 0, 1))))
    const near = Math.abs(th) < cfg.zone
    arc.setAttribute('stroke', steady / cfg.hold > .66 ? '#ff9a3c' : '#f2b632')
    track.setAttribute('stroke', near ? 'rgba(140,207,106,.85)' : 'rgba(255,255,255,.55)')
  }
  function push(dir, imp) { om += dir * imp }
  function press(side, on, e) {
    const z = side === 'l' ? zl : zr
    z.classList.toggle('on', on)
    pushing = on ? (side === 'l' ? 1 : -1) * -1 : 0
    // 点左边：把蛋往右推；点右边：往左推（蛋歪向哪边，就点哪边……再推回来）
    pushing = on ? (side === 'l' ? 1 : -1) : 0
  }
  for (const [z, side] of [[zl, 'l'], [zr, 'r']]) {
    let pid = null
    z.addEventListener('pointerdown', e => {
      if (pid != null) return
      pid = e.pointerId; z.setPointerCapture?.(e.pointerId); e.preventDefault()
      if (state !== 'run') { state = state === 'wait' ? 'run' : state }
      sfx('tap'); touched = true; press(side, true)
      if (state === 'run') push(side === 'l' ? 1 : -1, 13)
    })
    const end = e => { if (e.pointerId === pid) { pid = null; press(side, false) } }
    z.addEventListener('pointerup', end); z.addEventListener('pointercancel', end)
  }
  function nudge() {
    clearTimeout(nudgeT)
    nudgeT = setTimeout(() => {
      if (!alive || state !== 'run') return nudge()
      if (Math.abs(th) > cfg.zone * .8) { const z = th < 0 ? zl : zr; z.classList.add('nudge'); setTimeout(() => z.classList.remove('nudge'), 2200) }
      nudge()
    }, 4000)
  }
  function step(now) {
    raf = requestAnimationFrame(step)
    const dt = Math.min(.05, (now - (last || now)) / 1000); last = now
    if (state !== 'run') return
    t += dt
    const A = cfg.wind + cfg.grow * t * 2
    const w = (Math.sin(t * .8 + ph[0]) + Math.sin(t * 1.9 + ph[1]) * .7 + Math.sin(t * 3.3 + ph[2]) * .3) / 2
    om += (cfg.a * th + A * w * (band === 'sprout' ? .35 : 1) + pushing * 22) * dt
    om *= 1 - 1.1 * dt
    th += om * dt
    const near = Math.abs(th) < cfg.zone && Math.abs(om) < 34
    steady = clamp(steady + (near ? (touched ? dt : 0) : -dt * 1.4), 0, cfg.hold)
    render()
    if (steady >= cfg.hold) return win()
    if (Math.abs(th) > cfg.limit) return fall()
  }
  async function fall() {
    state = 'fell'; pushing = 0; sfx('soft')
    const dir = th < 0 ? -1 : 1
    waapi(egg, [{ transform: `rotate(${th}deg)` }, { transform: `rotate(${dir * 92}deg) translate(${dir * 2}rem, .2rem)` }], { duration: 650, easing: 'cubic-bezier(.5,0,.8,.6)', fill: 'forwards' })
    await sleep(700)
    if (!alive) return
    await say(pick(RETRY))
    if (!alive) return
    egg.getAnimations().forEach(a => a.cancel())
    th = (Math.random() < .5 ? -1 : 1) * 3; om = 0; steady = 0; t = 0
    render()
    waapi(egg, [{ opacity: 0, transform: 'translateY(-1.4rem) rotate(0deg)' }, { opacity: 1, transform: 'translateY(0) rotate(0deg)' }], { duration: 400, easing: 'ease-out' })
    state = 'run'
  }
  async function win() {
    state = 'won'; pushing = 0
    const from = th
    egg.style.transform = 'rotate(0deg)'
    waapi(egg, [{ transform: `rotate(${from}deg)` }, { transform: 'rotate(-3deg)', offset: .5 }, { transform: 'rotate(0deg)' }], { duration: 600, easing: 'ease-out' })
    arc.setAttribute('stroke-dashoffset', '0'); arc.setAttribute('stroke', '#ffc934')
    sfx('good'); ctx.cheer(); confetti()
    await sleep(500)
    if (!alive) return
    await say(p.done || pick(PRAISE))
    if (alive) ctx.done()
  }
  requestAnimationFrame(() => { layout(); setTimeout(layout, 300); setTimeout(layout, 1200) })
  window.addEventListener('resize', layout)
  render()
  raf = requestAnimationFrame(step)
  ;(async () => {
    await sleep(300)
    const sp = say(p.intro || 'common:bl01')
    state = 'run'; nudge()
    await sp
  })()
  return { el: root, destroy: () => { alive = false; cancelAnimationFrame(raf); clearTimeout(nudgeT); window.removeEventListener('resize', layout); stopVoice() } }
}

// ============================================================
// kite：放风筝
// ============================================================
export function kite(ctx, p) {
  const root = h('div', { class: 'tpl kt18' })
  const band = ctx.band
  const cfg = {
    sprout: { sink: .04, tug: .62, hold: .9, gust: 0, target: p.height || .72 },
    seedling: { sink: .085, tug: .5, hold: 1.3, gust: .2, target: p.height || .8 },
    tree: { sink: .12, tug: .42, hold: 1.8, gust: .3, target: p.height || .85 },
  }[band] || { sink: .085, tug: .5, hold: 1.3, gust: .2, target: p.height || .8 }
  const r = scene({ sky: 'spring', mountains: 'green', ground: 'spring', weather: 'petals', items: [
    { char: 'yuanyuan', x: 230, y: 670, s: 1, id: 'yy' }, { art: 'tree', arg: 'spring', x: 1380, y: 640, s: 1.1 }, { art: 'flowers', x: 520, y: 670, s: 1 },
  ] })
  const wrap = h('div', { class: 'scene-wrap' }, r.svg)
  const str = s('svg', { class: 'kt18-str' })
  const path = s('path', { fill: 'none', stroke: '#6b5a45', 'stroke-width': 2.6, 'stroke-linecap': 'round' })
  str.append(path)
  const kiteEl = h('div', { class: 'kt18-kite' }, artBox('kite', p.arg))
  const cloud = h('div', { class: 'kt18-cloud' }, artBox('cloud'))
  const fillEl = h('div', { class: 'kt18-fill' })
  const tick = h('div', { class: 'kt18-tick' }, artBox('sun'))
  const meter = h('div', { class: 'kt18-meter' }, fillEl, tick)
  const hint = h('div', { class: 'kt18-hint' }, artBox('hand'))
  root.append(wrap, cloud, str, kiteEl, meter, hint)

  let hh = .08, v = 0, hold = 0, t = 0, alive = true, state = 'wait', raf = 0, last = 0, gustLeft = 0, gustAmp = 0, gustLen = 1, nextGust = 4 + Math.random() * 3, kick = 0, lastTug = 0, tapped = false
  let L = null
  function layout() {
    const b = root.getBoundingClientRect(), g = r.pieces.get('yy'), gr = g.getBoundingClientRect()
    const W = b.width, H = b.height
    const hand = gr.height ? { x: gr.left - b.left + gr.width * .72, y: gr.top - b.top + gr.height * .42 } : { x: W * .2, y: H * .74 }
    const kh = kiteEl.offsetHeight || 120
    L = { W, H, hand, kh, yTop: Math.max(90, kh * .6 + 20), yBot: hand.y - kh * .45 - 6, xBase: hand.x + 70, xMax: W * .56 }
    tick.style.top = (100 - cfg.target * 100) + '%'
    const p0 = pos(cfg.target)
    cloud.style.left = (p0.x + L.W * .13) + 'px'; cloud.style.top = (p0.y - 6) + 'px'
    str.setAttribute('viewBox', `0 0 ${W} ${H}`)
  }
  const pos = (h0, tt = t) => ({
    x: L.xBase + (L.xMax - L.xBase) * (.2 + .8 * h0) + Math.sin(tt * 1.25) * (10 + 22 * h0),
    y: lerp(L.yBot, L.yTop, h0) + Math.sin(tt * 1.9 + 1) * (2 + 5 * h0),
  })
  function render() {
    if (!L) return
    const q = pos(hh)
    const lean = 12 + Math.sin(t * 1.7) * 7 * (.4 + hh) + kick + (gustLeft > 0 ? 7 : 0) - v * 12
    kiteEl.style.transform = `translate(${q.x}px, ${q.y}px) rotate(${lean}deg)`
    // 线：从手到风筝尾巴，松松地垂着
    const ex = q.x - Math.sin(lean * Math.PI / 180) * 0, ey = q.y + L.kh * .42
    const sag = (1 - hh) * 55 + 12 + Math.sin(t * 2.4) * 4
    const mx = (L.hand.x + ex) / 2, my = (L.hand.y + ey) / 2 + sag
    path.setAttribute('d', `M${L.hand.x.toFixed(1)} ${L.hand.y.toFixed(1)} Q${mx.toFixed(1)} ${my.toFixed(1)} ${ex.toFixed(1)} ${ey.toFixed(1)}`)
    fillEl.style.height = `calc(${(hh * 100).toFixed(1)}% - .3rem)`
    const up = hh >= cfg.target - .03
    fillEl.classList.toggle('hold', up)
    cloud.classList.toggle('on', up && hold > .2)
  }
  function tug(power) {
    if (state === 'won') return
    if (state === 'wait') state = 'run'
    v += power
    kick = 9; setTimeout(() => { kick = 0 }, 180)
    sfx('tap')
    const now = performance.now()
    if (now - lastTug > 300) { lastTug = now; runActions([{ id: 'yy', act: 'bounce' }], r.pieces) }
    tapped = true; hint.classList.remove('show')
  }
  root.addEventListener('pointerdown', e => {
    if (e.target.closest('.stars')) return
    tug(cfg.tug)
    sy = e.clientY; pid = e.pointerId
  })
  let sy = 0, pid = null
  root.addEventListener('pointermove', e => {
    if (pid !== e.pointerId) return
    const dy = sy - e.clientY
    if (dy > 4 && state !== 'won') { hh = clamp(hh + dy / (L ? L.H : 500) * .9, 0, 1); v = Math.max(v, .1) }
    sy = e.clientY
  })
  const up = e => { if (e.pointerId === pid) pid = null }
  root.addEventListener('pointerup', up); root.addEventListener('pointercancel', up)

  function gust() {
    const dir = band === 'sprout' || Math.random() < .35 ? 1 : -1
    gustAmp = (cfg.gust || .2) * dir * (dir > 0 ? 1.1 : 1)
    gustLen = gustLeft = 1.4
    const wi = h('div', { class: 'kt18-wind' }, artBox('wind'))
    wi.style.top = (L.H * (.2 + Math.random() * .4)) + 'px'
    root.append(wi)
    const a = waapi(wi, [{ transform: `translateX(${-L.W * .1}px)`, opacity: 0 }, { opacity: .85, offset: .3 }, { transform: `translateX(${L.W * .7}px)`, opacity: 0 }], { duration: 1800, easing: 'ease-in-out' })
    setTimeout(() => wi.remove(), a ? 1850 : 0)
  }
  function step(now) {
    raf = requestAnimationFrame(step)
    const dt = Math.min(.05, (now - (last || now)) / 1000); last = now
    t += dt
    if (!L) { layout(); }
    if (state === 'run') {
      v *= 1 - 2.6 * dt
      let g = 0
      if (gustLeft > 0) { gustLeft -= dt; g = gustAmp * Math.sin(Math.PI * (1 - gustLeft / gustLen)) }
      else if (cfg.gust) { nextGust -= dt; if (nextGust <= 0 && hh > .25) { nextGust = 5 + Math.random() * 4; gust() } }
      hh = clamp(hh + (v - cfg.sink + g) * dt, 0, 1)
      if (hh >= cfg.target) { hold += dt } else hold = Math.max(0, hold - dt * .8)
      if (hold >= cfg.hold) win()
    } else if (state === 'wait') {
      hh = .08 + Math.sin(t * 1.2) * .012
    }
    render()
  }
  async function win() {
    state = 'won'
    sfx('good'); ctx.cheer(); confetti()
    waapi(kiteEl, [{ filter: 'none' }, { filter: 'drop-shadow(0 0 1.4rem #ffd95a)' }], { duration: 400, fill: 'forwards' })
    await sleep(400)
    if (!alive) return
    await say(p.done || pick(PRAISE))
    if (alive) ctx.done()
  }
  requestAnimationFrame(() => { layout(); setTimeout(layout, 300); setTimeout(layout, 1200) })
  window.addEventListener('resize', layout)
  raf = requestAnimationFrame(step)
  ;(async () => {
    await sleep(300)
    const sp = say(p.intro || 'common:kt01')
    setTimeout(() => { if (alive && !tapped) hint.classList.add('show') }, 2500)
    await sp
  })()
  return { el: root, destroy: () => { alive = false; cancelAnimationFrame(raf); window.removeEventListener('resize', layout); stopVoice() } }
}
