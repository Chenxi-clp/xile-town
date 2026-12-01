// 探索场景、看图选择、拖拽、排顺序
import { h, animate, sleep, shuffle, pick, drag as dragGesture } from '../core/dom.js'
import { say, sfx, stopVoice } from '../core/audio.js'
import { scene, artBox, P, partHTML } from '../art/scenery.js'
import { runActions } from '../art/actions.js'
import { sayText, playLine } from '../core/text.js'
import { optionCard, stars, confetti, PRAISE, RETRY, fitFont } from './kit.js'
import { INSTRUMENT } from './storybook.js'

// ---------------- 探索场景：点哪儿哪儿响 ----------------
export function explore(ctx, p) {
  const root = h('div', { class: 'tpl' })
  const { svg, pieces } = scene(p.scene || {})
  root.append(h('div', { class: 'scene-wrap' }, svg))
  const hot = (p.hot || []).filter(ht => !ht.line?.b || ht.line.b.includes(ctx.band))
  const need = Math.min(p.need || hot.length, hot.length)
  const st = stars(need); root.append(st)
  const found = new Set()
  let finished = false
  for (const ht of hot) {
    const g = pieces.get(ht.id)
    if (!g) continue
    g.classList.add('piece')
    g.addEventListener('click', async () => {
      const ins = INSTRUMENT[g.dataset.art]
      sfx(ins || 'tap'); animate(g.querySelector('.fx') || g, 'tapped', 650)
      g.classList.remove('hint')
      runActions(ht.do || ht.line?.do, pieces)
      if (ins) await sleep(1100)
      const fresh = !found.has(ht.id)
      found.add(ht.id); st.set(Math.min(found.size, need))
      if (fresh) sfx('pop')
      if (ht.line) await say(ht.line)
      if (!finished && found.size >= need) {
        finished = true
        confetti(); sfx('good'); await say(p.done || pick(PRAISE)); ctx.done()
      }
    })
  }
  ;(async () => {
    await sleep(300)
    if (p.intro) await say(p.intro)
    // 过一会儿还没点，就提示一个
    setTimeout(() => { if (!found.size) { const g = pieces.get(hot[0]?.id); g && g.classList.add('hint') } }, 5000)
  })()
  return { el: root, destroy: stopVoice }
}

// ---------------- 看图选择 ----------------
export function choose(ctx, p) {
  const root = h('div', { class: 'tpl paper' })
  const qs = p.qs || []
  let k = 0, alive = true
  async function show() {
    if (!alive) return
    root.innerHTML = ''
    const qd = qs[k]
    const qEl = h('div', { class: 'q' })
    const qText = ctx.showText ? sayText(qd.q, { pinyin: ctx.showPinyin }) : null
    if (qText) qEl.append(qText); else qEl.append('🔊')
    qEl.addEventListener('click', () => qText ? qText.play() : say(qd.q))
    const opts = h('div', { class: 'opts' })
    let misses = 0, locked = false
    const order = p.keepOrder ? qd.opts : shuffle(qd.opts)
    const cards = order.map(o => optionCard(o, async card => {
      if (locked) return
      if (o.ok) {
        locked = true
        sfx('good'); card.classList.add('right'); cards.forEach(c => c !== card && c.classList.add('dim'))
        ctx.cheer()
        await say(qd.after || pick(PRAISE))
        await sleep(400)
        k++
        if (k < qs.length) show()
        else { confetti(); ctx.done() }
      } else {
        sfx('soft'); animate(card, 'anim-shake', 450)
        misses++
        await say(pick(RETRY))
        if (misses >= 2) cards[order.findIndex(x => x.ok)].classList.add('pulse')
      }
    }))
    opts.append(...cards)
    root.append(qEl, opts)
    await sleep(250)
    if (alive) qText ? await qText.play() : await say(qd.q)
  }
  show()
  return { el: root, destroy: () => { alive = false; stopVoice() } }
}

// ---------------- 拖拽：把东西拖到目标上 ----------------
const dragCss = `
.dragt .tray { position: absolute; left: 0; right: 0; bottom: 1rem; display: flex; justify-content: center; gap: 2rem; z-index: 3; }
.dragt .chip { width: 9rem; height: 9rem; border-radius: 1.6rem; background: rgba(251,244,227,.95); box-shadow: var(--shadow); touch-action: none; display: grid; place-items: center; padding: .6rem; }
.dragt .chip svg { width: 100%; height: 100%; pointer-events: none; }
.dragt .tray.many { gap: 1rem; }
.dragt .tray.many .chip { width: 7rem; height: 7rem; }
.dragt .chip.dragging { z-index: 10; box-shadow: 0 1rem 2rem rgba(0,0,0,.25); transition: none; }
.dragt .chip.back { transition: transform .3s ease-out; }
.dragt .chip.gone { visibility: hidden; }
`
document.head.append(Object.assign(document.createElement('style'), { textContent: dragCss }))

export function drag(ctx, p) {
  const root = h('div', { class: 'tpl dragt' })
  const sc = { sky: 'day', ground: 'floor', mountains: false, ...(p.scene || {}) }
  sc.items = [...(sc.items || []), ...(p.targets || []).map(t => ({ ...t, art: t.art, id: 't-' + t.id }))]
  const { svg, pieces } = scene(sc, { shiftY: 130 })
  root.append(h('div', { class: 'scene-wrap' }, svg))
  const tray = h('div', { class: ['tray', (p.pieces || []).length > 6 && 'many'] })
  root.append(tray)
  let left = (p.pieces || []).length
  const placedCount = {}
  for (const pc of shuffle(p.pieces || [])) {
    const chip = h('div', { class: 'chip' }, artBox(pc.art, pc.arg))
    if (pc.s) chip.firstChild.style.transform = `scale(${pc.s})`
    tray.append(chip)
    let ox = 0, oy = 0
    dragGesture(chip, {
      onStart: () => { chip.classList.remove('back'); chip.classList.add('dragging'); sfx('tap') },
      onMove: (dx, dy) => { ox = dx; oy = dy; chip.style.transform = `translate(${dx}px, ${dy}px) scale(1.1)` },
      onEnd: async e => {
        chip.classList.remove('dragging')
        const t = targetAt(e.clientX, e.clientY)
        if (t && t === pc.to) {
          chip.classList.add('gone'); sfx('pop')
          const g = pieces.get('t-' + t)
          addInto(g, pc, placedCount[t] = (placedCount[t] || 0) + 1)
          animate(g.querySelector('.fx'), 'tapped', 600)
          left--
          if (pc.line) await say(pc.line)
          if (left === 0) { sfx('good'); confetti(); ctx.cheer(); await say(p.done || pick(PRAISE)); ctx.done() }
        } else {
          chip.classList.add('back'); chip.style.transform = ''
          if (t) { sfx('soft'); say(pick(RETRY)) }
        }
      },
      onCancel: () => { chip.classList.remove('dragging'); chip.classList.add('back'); chip.style.transform = '' },
    })
  }
  function targetAt(x, y) {
    for (const t of p.targets || []) {
      const r = pieces.get('t-' + t.id).getBoundingClientRect()
      const pad = 30
      if (x > r.left - pad && x < r.right + pad && y > r.top - pad && y < r.bottom + pad) return t.id
    }
    return null
  }
  function addInto(g, pc, n) {
    const inner = document.createElementNS('http://www.w3.org/2000/svg', 'g')
    const dx = ((n % 4) - 1.5) * 34, dy = -60 - Math.floor(n / 4) * 26
    inner.setAttribute('transform', `translate(${dx} ${dy}) scale(${.55 * (pc.s || 1)})`)
    inner.innerHTML = partHTML(pc.art, pc.arg)
    g.querySelector('.fx').append(inner)
  }
  if (p.intro) setTimeout(() => say(p.intro), 300)
  else setTimeout(() => say('common:i02'), 300)
  return { el: root, destroy: stopVoice }
}

// ---------------- 排顺序：按先后点卡片 ----------------
const orderCss = `
.ordert .slots, .ordert .cards { position: absolute; left: 0; right: 0; display: flex; justify-content: center; gap: 1.6rem; }
.ordert .slots { top: 6.4rem; }
.ordert .cards { bottom: 2.4rem; }
.ordert .slot { width: 12rem; height: 12rem; border-radius: 1.6rem; border: .3rem dashed #c9b48a; display: grid; place-items: center; font: 4rem var(--font-kai); color: #c9b48a; }
.ordert .slot.filled { border-style: solid; border-color: var(--green); background: var(--paper-2); }
.ordert .slot svg { width: 90%; height: 90%; }
.ordert .opt { width: 12rem; height: 12rem; }
`
document.head.append(Object.assign(document.createElement('style'), { textContent: orderCss }))

export function order(ctx, p) {
  const root = h('div', { class: 'tpl ordert paper' })
  const cards = p.cards || []
  const slots = h('div', { class: 'slots' }, ...cards.map((_, i) => h('div', { class: 'slot' }, String(i + 1))))
  const tray = h('div', { class: 'cards' })
  let next = 0, busy = false
  const idx = shuffle(cards.map((_, i) => i))
  for (const i of idx) {
    const c = cards[i]
    const card = optionCard(c, async el => {
      if (busy) return
      if (i === next) {
        busy = true
        sfx('pop'); el.style.visibility = 'hidden'
        const slot = slots.children[next]
        slot.innerHTML = ''; slot.classList.add('filled'); slot.append(c.text ? h('div', { class: 'big', style: { font: fitFont(c.text, 10.4, 10.4, 6) + 'rem/1.12 var(--font-kai)', textAlign: 'center', wordBreak: 'break-all' } }, c.text) : artBox(c.art, c.arg))
        animate(slot, 'anim-pop')
        next++
        if (c.line) await say(c.line)
        busy = false
        if (next === cards.length) { sfx('good'); confetti(); ctx.cheer(); await say(p.done || pick(PRAISE)); ctx.done() }
      } else { sfx('soft'); animate(el, 'anim-shake', 450); say(pick(RETRY)) }
    })
    tray.append(card)
  }
  root.append(slots, tray)
  setTimeout(() => say(p.intro || 'common:o01'), 300)
  return { el: root, destroy: stopVoice }
}
