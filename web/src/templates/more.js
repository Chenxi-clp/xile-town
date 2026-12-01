// 跟读录音、翻牌配对、节奏拍拍、一层层叠、每天养成、对称画
import { h, s, animate, sleep, shuffle, pick, ymd, drag as dragGesture } from '../core/dom.js'
import { say, sfx, stopVoice, isHan } from '../core/audio.js'
import { artBox, P, scene, partHTML } from '../art/scenery.js'
import { sayText, playLine } from '../core/text.js'
import { S, log, saveBlob, blobURL, dailyDays } from '../core/store.js'
import { jiujiuDay, today, dayInfo } from '../core/calendar.js'
import { kidName } from '../core/kids.js'
import { stars, confetti, PRAISE, RETRY, fitFont, shrinkToFit } from './kit.js'

const css = `
.read { display: flex; flex-direction: column; align-items: center; }
/* 诗的区域：按屏幕大小排版（readalong 里 layout()），放不下就分两栏，再放不下就分几屏 */
.read .pstage { position: relative; flex: 1; width: 100%; min-height: 0; display: flex; align-items: center; justify-content: center; }
.read .poem { font: 3.4rem/1.5 var(--font-kai); letter-spacing: .12em; visibility: hidden; }
.read .poem.ready { visibility: visible; }
.read .poem.pinyin { line-height: 1.9; }
.read .page { display: none; gap: 0 1.4em; align-items: flex-start; justify-content: center; }
.read .page.on { display: flex; animation: fadein .35s; }
.read .col { display: flex; flex-direction: column; align-items: center; gap: .12em; }
.read .say { display: block; text-align: center; white-space: nowrap; transition: opacity .35s, transform .35s; transform-origin: 50% 60%; }
/* 读的时候：正在读的那句亮、稍微放大，其余的变淡 */
.read .poem.reading .say:not(.speaking) { opacity: .38; }
.read .poem.reading .say.speaking { transform: scale(1.05); }
.read .pager { position: absolute; top: 50%; transform: translateY(-50%); width: 4.6rem; height: 4.6rem; border-radius: 50%; background: rgba(251,244,227,.85);
  box-shadow: var(--shadow); display: grid; place-items: center; font: 2.6rem/1 var(--font-kai); color: var(--ink-2); z-index: 2; }
.read .pager.prev { left: max(1.2rem, env(safe-area-inset-left)); }
.read .pager.next { right: max(1.2rem, env(safe-area-inset-right)); }
.read .pager.off { opacity: 0; pointer-events: none; }
.read .pager.hint { animation: tpl-hint 1.1s ease-in-out infinite; background: var(--gold); color: #fff; }
.read .pdots { position: absolute; left: 50%; bottom: .2rem; transform: translateX(-50%); display: flex; gap: .6rem; }
.read .pdots i { width: 1rem; height: 1rem; border-radius: 50%; background: rgba(109,95,78,.25); }
.read .pdots i.on { background: var(--red); }
.read .bar { display: flex; gap: 2rem; align-items: center; flex: none; padding: .6rem 0 1.4rem; }
.mic { width: 7rem; height: 7rem; border-radius: 50%; background: var(--red); box-shadow: 0 .4rem 0 #8e2a1e; display: grid; place-items: center; }
.mic svg { width: 50%; height: 50%; }
.mic.on { animation: mic-pulse 1s ease-in-out infinite; }
@keyframes mic-pulse { 50% { box-shadow: 0 0 0 1.2rem rgba(196,64,47,.25), 0 .4rem 0 #8e2a1e; } }
.flipt { display: grid; place-items: center; }
.flipt .grid { display: grid; gap: 1.4rem; }
.card3d { width: 11rem; height: 11rem; perspective: 60rem; }
.card3d .in { position: relative; width: 100%; height: 100%; transition: transform .45s; transform-style: preserve-3d; }
.card3d.open .in { transform: rotateY(180deg); }
.card3d .f, .card3d .b { position: absolute; inset: 0; border-radius: 1.4rem; backface-visibility: hidden; display: grid; place-items: center; box-shadow: var(--shadow); }
.card3d .f { background: var(--blue) repeating-linear-gradient(45deg, transparent 0 1rem, rgba(255,255,255,.08) 1rem 2rem); }
.card3d .f::after { content: '喜'; font: 4rem var(--font-kai); color: rgba(255,255,255,.5); }
.card3d .b { background: var(--paper-2); transform: rotateY(180deg); font: 6rem var(--font-kai); }
.card3d .b svg { width: 85%; height: 85%; }
.card3d.matched .b { box-shadow: 0 0 0 .4rem var(--green); }
.rhythm { display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 2rem; }
.rhythm .line { font: 5rem/1.3 var(--font-kai); letter-spacing: .2em; min-height: 7rem; }
.rhythm .drum { width: 16rem; height: 12rem; }
.rhythm .drum svg { width: 100%; height: 100%; }
.rhythm .drum:active svg, .rhythm .drum.hit svg { transform: scale(.94); }
.stackt { display: flex; align-items: flex-end; justify-content: center; }
.stackt .cakebox { width: 34rem; height: 30rem; margin-bottom: 2rem; }
.stackt .cakebox svg { width: 100%; height: 100%; }
.stackt .count { position: absolute; top: 2rem; left: 50%; transform: translateX(-50%); font: 4rem var(--font-kai); color: var(--red); }
.stackt .tip { position: absolute; left: 50%; bottom: 14rem; transform: translateX(-50%); font: 2.4rem var(--font-kai); background: var(--paper-2); padding: .5rem 1.6rem; border-radius: 2rem; box-shadow: var(--shadow); animation: tpl-hint 1s ease-in-out infinite; pointer-events: none; }
.stackt .turn { position: absolute; top: 2rem; left: 2rem; font: 2rem var(--font-kai); background: var(--paper-2); padding: .4rem 1.2rem; border-radius: 1rem; }
.dailyt { display: flex; align-items: center; justify-content: center; gap: 3rem; }
.dailyt .plumgrid { width: 30rem; height: 30rem; }
.dailyt .side { max-width: 28rem; font: 2.2rem/1.6 var(--font-kai); display: flex; flex-direction: column; gap: 1.2rem; align-items: flex-start; }
.dailyt .petal-today { animation: tpl-hint 1s ease-in-out infinite; transform-box: fill-box; transform-origin: center; cursor: pointer; }
.symt canvas { position: absolute; inset: 0; width: 100%; height: 100%; touch-action: none; }
.symt .tools { position: absolute; left: max(1rem, env(safe-area-inset-left)); top: 50%; transform: translateY(-50%); display: flex; flex-direction: column; gap: 1rem; z-index: 2; }
.symt .sw { width: 4.4rem; height: 4.4rem; border-radius: 50%; box-shadow: 0 0 0 .3rem #fff, var(--shadow); }
.symt .sw.on { box-shadow: 0 0 0 .3rem #fff, 0 0 0 .6rem var(--red); }
.symt .acts { position: absolute; right: max(1rem, env(safe-area-inset-right)); bottom: 1.4rem; display: flex; gap: 1rem; z-index: 2; }
`
document.head.append(Object.assign(document.createElement('style'), { textContent: css }))

// ---------------- 跟读录音 ----------------
export function readalong(ctx, p) {
  const root = h('div', { class: 'tpl read paper' })
  const lines = ctx.filter(p.lines || [])
  const poem = h('div', { class: ['poem', ctx.showPinyin && 'pinyin'] })
  const els = lines.map(l => sayText(l, { pinyin: ctx.showPinyin, tag: 'div' }))
  const stage = h('div', { class: 'pstage' }, poem)
  if (!ctx.showText) poem.style.display = 'none'
  // ---- 排版：量出每句在 1rem 字号下多宽多高，挑一个最大的字号：一栏放得下就一栏，不行两栏，还不行就分几屏 ----
  let pages = [], pageOf = [], cur = 0
  const prevBtn = h('button', { class: 'pager prev off', 'aria-label': '上一屏' }, '‹')
  const nextBtn = h('button', { class: 'pager next off', 'aria-label': '下一屏' }, '›')
  const dots = h('div', { class: 'pdots' })
  stage.append(prevBtn, nextBtn, dots)
  function showPage(k, anim = true) {
    if (!pages.length) return
    k = Math.max(0, Math.min(pages.length - 1, k))
    if (k === cur && pages[k].classList.contains('on')) return
    cur = k
    pages.forEach((pg, i) => { pg.classList.toggle('on', i === k); pg.style.animation = anim ? '' : 'none' })
    prevBtn.classList.toggle('off', k === 0); nextBtn.classList.toggle('off', k === pages.length - 1)
    nextBtn.classList.remove('hint')
    ;[...dots.children].forEach((d, i) => d.classList.toggle('on', i === k))
  }
  prevBtn.addEventListener('click', () => { sfx('whoosh'); showPage(cur - 1) })
  nextBtn.addEventListener('click', () => { sfx('whoosh'); showPage(cur + 1) })
  // 分组：尽量在句号、问号、叹号后面断开（上阕/下阕、前四句/后四句）
  function split(idx, k) {
    const out = []; let start = 0
    for (let g = 1; g < k; g++) {
      const ideal = Math.round(idx.length * g / k)
      let cut = ideal
      for (const d of [0, 1, -1, 2, -2]) {
        const c = ideal + d
        if (c > start && c < idx.length && /[。？！?!]$/.test(lines[idx[c - 1]].text)) { cut = c; break }
      }
      out.push(idx.slice(start, cut)); start = cut
    }
    out.push(idx.slice(start))
    return out.filter(x => x.length)
  }
  function layout() {
    if (!root.isConnected || !ctx.showText || !lines.length) return
    const rem = parseFloat(getComputedStyle(document.documentElement).fontSize)
    // 先在一栏里用 1rem 量尺寸
    // 用 3rem 量再除以 3（太小的字手机会强制放大，拼音会量不准）
    poem.classList.remove('ready'); poem.style.fontSize = '3rem'; poem.innerHTML = ''; stage.style.paddingTop = ''
    const probe = h('div', { class: 'col' }, ...els); poem.append(probe)
    const w = els.map(e => e.getBoundingClientRect().width / rem / 3)
    const lh = Math.max(...els.map(e => e.getBoundingClientRect().height / rem / 3)) + .12
    const SW = stage.clientWidth / rem, SH = stage.clientHeight / rem - 1.6
    // 左上角有返回键：要么左右各让开一截（整个高度都能用），要么上面让开一条（整个宽度都能用），哪个字大用哪个
    const frames = P => [{ W: SW - 21, H: SH, top: 0 }, { W: SW - (P > 1 ? 13 : 4), H: SH - 5.4, top: 5.4 }]
    const gap = 1.4, fmax = 3.4, fmin = ctx.showPinyin ? 2.3 : 2.1
    const all = lines.map((_, i) => i)
    let best = null
    for (let P = 1; P <= 6 && !best; P++) {
      let cand = null
      for (const c of [1, 2]) {
        const pg = split(all, P).map(g => split(g, c))
        let pick = null
        for (const fr of frames(P)) {     // 分屏时两边有翻页箭头，留宽一点
          let f = fmax
          for (const cols of pg) {
            const rows = Math.max(...cols.map(x => x.length))
            const wid = cols.reduce((sum, col) => sum + Math.max(...col.map(i => w[i])), 0) + gap * (cols.length - 1)
            f = Math.min(f, fr.H / (rows * lh), fr.W / wid)
          }
          if (!pick || f > pick.f + .01) pick = { f, pg, top: fr.top }
        }
        // 一栏读起来最顺：两栏的字不能大出四分之一以上，就用一栏
        if (!cand || pick.f > cand.f * (c === 2 ? 1.25 : 1)) cand = pick
      }
      if (cand.f >= fmin || P === 6) best = cand
    }
    poem.innerHTML = ''; poem.style.fontSize = best.f.toFixed(2) + 'rem'
    stage.style.paddingTop = best.top ? best.top + 'rem' : ''
    pages = best.pg.map(cols => h('div', { class: 'page' }, ...cols.map(col => h('div', { class: 'col' }, ...col.map(i => els[i])))))
    pageOf = []; best.pg.forEach((cols, k) => cols.flat().forEach(i => { pageOf[i] = k }))
    poem.append(...pages)
    dots.innerHTML = ''; if (pages.length > 1) dots.append(...pages.map(() => h('i')))
    prevBtn.style.display = nextBtn.style.display = pages.length > 1 ? '' : 'none'
    const k = cur; cur = -1; showPage(Math.min(k, pages.length - 1), false)
    poem.classList.add('ready')
  }
  const onResize = () => layout()
  window.addEventListener('resize', onResize)
  requestAnimationFrame(function wait(n = 0) { if (root.isConnected) layout(); else if (n < 60) requestAnimationFrame(() => wait(n + 1)) })
  let alive = true, rec = null, recUrl = null
  const listen = h('button', { class: 'big-btn blue' }, '听一听')
  const mic = h('button', { class: 'mic', 'aria-label': '录音' }, s('svg', { viewBox: '0 0 24 24', html: '<rect x="9" y="3" width="6" height="11" rx="3" fill="#fff"/><path d="M6 11a6 6 0 0 0 12 0M12 17v4" stroke="#fff" stroke-width="2" fill="none" stroke-linecap="round"/>' }))
  const mine = h('button', { class: 'big-btn green', style: { display: 'none' } }, '听我的')
  const bar = h('div', { class: 'bar' }, listen, p.record !== false && ctx.band !== 'sprout' ? mic : null, mine)
  root.append(stage, bar)

  async function playAll() {
    poem.classList.add('reading')
    try {
      for (let i = 0; i < lines.length; i++) {
        if (pageOf[i] !== undefined && pageOf[i] !== cur) showPage(pageOf[i])   // 读到下一屏的句子：自动翻过去
        if (!alive || !(await playLine(lines[i], els[i]))) return false
      }
    } finally { poem.classList.remove('reading') }
    // 读完：回到第一屏，整首都清清楚楚；有好几屏就让"下一屏"箭头跳一跳
    if (pages.length > 1) { showPage(0); nextBtn.classList.add('hint') }
    return true
  }
  listen.addEventListener('click', async () => { if (await playAll()) ctx.done() })
  mine.addEventListener('click', () => { if (recUrl) { stopVoice(); say(recUrl) } })
  mic.addEventListener('click', async () => {
    if (rec) { rec.stop(); return }
    stopVoice()
    let stream
    try { stream = await navigator.mediaDevices.getUserMedia({ audio: true }) } catch { say('common:r01'); return }
    const chunks = []
    rec = new MediaRecorder(stream)
    rec.ondataavailable = e => chunks.push(e.data)
    rec.onstop = async () => {
      stream.getTracks().forEach(t => t.stop())
      mic.classList.remove('on'); rec = null
      const blob = new Blob(chunks, { type: chunks[0]?.type || 'audio/webm' })
      if (blob.size < 2000) return
      const id = await saveBlob(blob, 'audio')
      await log('record', { item: ctx.item.id, blob: id, title: ctx.item.title })
      recUrl = await blobURL(id)
      mine.style.display = ''
      ctx.done()
      await say('common:rec02'); say(recUrl)
    }
    rec.start(); mic.classList.add('on')
    setTimeout(() => rec && rec.state === 'recording' && rec.stop(), 30000)
    // 录音时字也跟着亮，帮助跟读（不出声）
  })
  ;(async () => {
    await sleep(300)
    if (p.intro) await say(p.intro)
    if (await playAll() && alive) { ctx.done(); if (p.record !== false && ctx.band !== 'sprout') say('common:rec01') }
  })()
  return { el: root, destroy: () => { alive = false; stopVoice(); rec && rec.stop(); window.removeEventListener('resize', onResize) } }
}

// ---------------- 翻牌配对 ----------------
export function flip(ctx, p) {
  const root = h('div', { class: 'tpl flipt paper' })
  const pairs = p.pairs || []
  const cards = shuffle(pairs.flatMap((pr, i) => [{ ...pr.a, pair: i }, { ...pr.b, pair: i }]))
  const cols = cards.length <= 6 ? 3 : 4
  const grid = h('div', { class: 'grid', style: { gridTemplateColumns: `repeat(${cols}, 11rem)` } })
  let open = [], matched = 0, busy = false
  for (const c of cards) {
    const face = c.text ? c.text : ''
    const back = h('div', { class: 'b', style: face ? { fontSize: fitFont(face, 9.4, 9.4, 6) + 'rem', lineHeight: 1.12, textAlign: 'center', wordBreak: 'break-all', padding: '.6rem' } : null }, face || artBox(c.art, c.arg))
    const el = h('button', { class: 'card3d' }, h('div', { class: 'in' }, h('div', { class: 'f' }), back))
    if (face) { const t = h('span', face); back.textContent = ''; back.append(t); shrinkToFit(t, back) }
    el.addEventListener('click', async () => {
      if (busy || el.classList.contains('open')) return
      sfx('tap'); el.classList.add('open'); open.push({ el, c })
      if (open.length < 2) return
      busy = true
      const [a, b] = open; open = []
      if (a.c.pair === b.c.pair) {
        await sleep(350); sfx('good'); a.el.classList.add('matched'); b.el.classList.add('matched')
        matched++
        const line = pairs[a.c.pair].line
        if (line) await say(line)
        busy = false
        if (matched === pairs.length) { confetti(); ctx.cheer(); await say(p.done || pick(PRAISE)); ctx.done() }
      } else {
        await sleep(900); sfx('soft'); a.el.classList.remove('open'); b.el.classList.remove('open'); busy = false
      }
    })
    grid.append(el)
  }
  root.append(grid)
  setTimeout(() => say(p.intro || 'common:fl01'), 300)
  return { el: root, destroy: stopVoice }
}

// ---------------- 节奏拍拍（三字经：三字一拍） ----------------
export function rhythm(ctx, p) {
  const root = h('div', { class: 'tpl rhythm paper' })
  const lines = ctx.filter(p.lines || [])
  const lineBox = h('div', { class: 'line' })
  const drum = h('button', { class: 'drum', 'aria-label': '敲鼓' }, artBox('drum'))
  const st = stars(lines.length)
  root.append(st, lineBox, drum)
  let alive = true, beatIdx = 0, hz = []
  drum.addEventListener('pointerdown', () => {
    sfx('drum', true); animate(drum, 'hit', 150)
    const x = hz[beatIdx % Math.max(1, hz.length)]
    if (x) { x.classList.add('lit'); animate(x, 'hz-tap', 400) }
    beatIdx++
  })
  ;(async () => {
    await sleep(300)
    await say(p.intro || 'common:rh01')
    for (let i = 0; i < lines.length && alive; i++) {
      lineBox.innerHTML = ''
      const t = sayText(lines[i], { pinyin: ctx.showPinyin })
      lineBox.append(t); hz = [...t.querySelectorAll('.hz')]; beatIdx = 0
      await playLine(lines[i], t)
      if (!alive) return
      // 再自动敲一遍：一个字一拍，标点处停一拍
      hz.forEach(x => x.classList.remove('lit'))
      const chars = [...lines[i].text]
      let k = 0
      for (const ch of chars) {
        if (!alive) return
        if (isHan(ch)) { sfx('drum', false); hz[k]?.classList.add('lit'); k++; await sleep(420) }
        else await sleep(300)
      }
      st.set(i + 1); sfx('pop')
      await sleep(500)
    }
    if (alive) { confetti(); ctx.cheer(); await say(p.done || pick(PRAISE)); ctx.done() }
  })()
  return { el: root, destroy: () => { alive = false; stopVoice() } }
}

// ---------------- 一层层叠（九层重阳糕） ----------------
export function stack(ctx, p) {
  const root = h('div', { class: 'tpl stackt paper' })
  const count = p.count || 9
  const box = h('button', { class: 'cakebox' })
  const num = h('div', { class: 'count' })
  const turn = h('div', { class: 'turn' })
  const tip = h('div', { class: 'tip' }, '点一点，放一层')
  root.append(num, box, tip)
  const both = S.kid === 'both'
  if (both) root.append(turn)
  let n = 0, busy = false
  function draw() {
    box.innerHTML = ''
    const svg = s('svg', { viewBox: '-120 -222 240 244' })
    svg.innerHTML = `<ellipse cx="0" cy="2" rx="112" ry="14" fill="#fbfaf6" stroke="#2f5c9e" stroke-width="4"/><path d="M-80 2 q20 -8 40 0 q20 8 40 0 q20 -8 40 0 q20 8 40 0" stroke="#2f5c9e" stroke-width="3" fill="none"/>` + (n ? P[p.art || 'cake'](n) : '')
    box.append(svg)
    num.textContent = n ? `${n} 层` : ''
    if (both) turn.textContent = n % 2 === 0 ? '轮到大宝啦' : '轮到小宝啦'
  }
  draw()
  box.addEventListener('click', async () => {
    if (busy || n >= count) return
    busy = true
    tip.remove()
    n++; draw(); sfx('note', n); animate(box, 'anim-pop')
    const ln = p.lines?.[n - 1]
    await say(ln || `common:k${Math.min(n, 9)}`)
    if (n >= count) { confetti(); ctx.cheer(); await say(p.done || pick(PRAISE)); ctx.done() }
    else if (both) await say(n % 2 === 0 ? 'common:c01' : 'common:c02')
    busy = false
  })
  ;(async () => { await sleep(300); if (p.intro) await say(p.intro); await say(both ? 'common:c01' : 'common:st01') })()
  return { el: root, destroy: stopVoice }
}

// ---------------- 每天养成：九九消寒图 / 谷雨种子 ----------------
export function daily(ctx, p) {
  return p.kind === 'seed' ? seed(ctx) : xiaohan(ctx)
}

function xiaohan(ctx) {
  const root = h('div', { class: 'tpl dailyt paper' })
  const kid = S.kid === 'both' ? 'xi' : S.kid
  const n = jiujiuDay()
  const t = today()
  const winterYear = n >= 0 ? (t.getMonth() < 6 ? t.getFullYear() - 1 : t.getFullYear()) : null
  const key = 'xiaohan-' + (winterYear ?? 'demo')
  const done = dailyDays(kid, key)
  const svg = s('svg', { class: 'plumgrid', viewBox: '0 0 300 300' })
  // 九朵梅花，每朵九瓣（八瓣围一圈 + 中间一瓣），共八十一瓣
  let petals = []
  for (let f = 0; f < 9; f++) {
    const cx = 50 + (f % 3) * 100, cy = 50 + Math.floor(f / 3) * 100
    for (let k = 0; k < 9; k++) {
      const a = (k / 8) * Math.PI * 2
      const x = k === 8 ? cx : cx + Math.cos(a) * 26, y = k === 8 ? cy : cy + Math.sin(a) * 26
      const c = s('circle', { cx: x, cy: y, r: k === 8 ? 11 : 13, fill: '#fffaf2', stroke: '#c9a6a6', 'stroke-width': 2 })
      petals.push(c); svg.append(c)
    }
  }
  svg.prepend(s('g', { html: Array.from({ length: 9 }, (_, f) => `<path d="M${50 + (f % 3) * 100} ${50 + Math.floor(f / 3) * 100} l${-30 + (f % 2) * 60} 40" stroke="#5a3a26" stroke-width="5" stroke-linecap="round"/>`).join('') }))
  const dayIdx = i => i  // 第 i 天对应第 i 瓣
  const startDay = n >= 0 ? new Date(t.getTime() - n * 86400000) : null
  const dayKey = i => startDay ? ymd(new Date(startDay.getTime() + i * 86400000)) : 'demo-' + i
  petals.forEach((c, i) => { if (done.has(dayKey(i))) c.setAttribute('fill', '#d94a5a') })
  const side = h('div', { class: 'side' })
  root.append(svg, side)
  if (n < 0) {
    side.append(h('div', '九九消寒图'), h('div', { style: { fontSize: '1.6rem', color: 'var(--ink-2)' } }, '从冬至那天开始，每天涂一瓣。'))
    // 演示：涂几瓣看看
    petals.slice(0, 5).forEach(c => c.setAttribute('fill', '#d94a5a'))
    ;(async () => { await say('common:dl03'); ctx.done() })()
  } else {
    const today9 = petals[dayIdx(n)]
    side.append(h('div', `数九第 ${n + 1} 天`), h('div', { style: { fontSize: '1.6rem', color: 'var(--ink-2)' } }, `${kidName(kid)}已经涂了 ${done.size} 瓣`))
    if (done.has(dayKey(n))) { (async () => { await say('common:dl02'); ctx.done() })() }
    else {
      today9.classList.add('petal-today')
      today9.addEventListener('click', async () => {
        today9.classList.remove('petal-today'); today9.setAttribute('fill', '#d94a5a'); sfx('good'); animate(today9, 'anim-pop')
        for (const k of S.kid === 'both' ? ['xi', 'le'] : [kid]) await log('daily', { key, day: dayKey(n), item: ctx.item.id }, k)
        ctx.cheer(); await say(pick(PRAISE)); ctx.done()
      })
      ;(async () => { await sleep(300); await say('common:dl01') })()
    }
  }
  return { el: root, destroy: stopVoice }
}

function seed(ctx) {
  const root = h('div', { class: 'tpl dailyt paper' })
  const kid = S.kid === 'both' ? 'xi' : S.kid
  const year = today().getFullYear()
  const key = 'seed-' + year
  const days = dailyDays(kid, key)
  const stage = Math.min(3, Math.floor(days.size / 2))
  const plant = h('div', { class: 'plumgrid' }, artBox('seedling', stage))
  const side = h('div', { class: 'side' }, h('div', `浇了 ${days.size} 次水`))
  const can = h('button', { class: 'big-btn blue' }, '浇浇水')
  side.append(can)
  root.append(plant, side)
  const todayKey = ymd(today())
  if (days.has(todayKey)) { can.disabled = true; can.style.opacity = .5; (async () => { await say('common:dl05'); ctx.done() })() }
  else {
    can.addEventListener('click', async () => {
      can.disabled = true; sfx('water')
      for (const k of S.kid === 'both' ? ['xi', 'le'] : [kid]) await log('daily', { key, day: todayKey, item: ctx.item.id }, k)
      ctx.cheer(); await say(pick(PRAISE)); ctx.done()
    })
    ;(async () => { await sleep(300); await say(days.size ? 'common:dl04' : 'common:dl06') })()
  }
  return { el: root, destroy: stopVoice }
}

// ---------------- 对称画（雪花） ----------------
export function symmetry(ctx, p) {
  const root = h('div', { class: 'tpl symt', style: { background: '#2b3a5c' } })
  const cv = h('canvas')
  const colors = ['#ffffff', '#9fd3f5', '#f7c948', '#f6a5c0']
  let color = colors[0]
  const tools = h('div', { class: 'tools' }, ...colors.map((c, i) => {
    const b = h('button', { class: ['sw', i === 0 && 'on'], style: { background: c } })
    b.addEventListener('click', () => { color = c; tools.querySelectorAll('.sw').forEach(x => x.classList.toggle('on', x === b)); sfx('tap') })
    return b
  }))
  const clear = h('button', { class: 'big-btn ghost' }, '重新画')
  const keep = h('button', { class: 'big-btn green' }, '收起来')
  root.append(cv, tools, h('div', { class: 'acts' }, clear, keep))
  const folds = p.folds || 6
  let g, W, H, cx, cy, dpr, last = null, drawn = 0, doneSent = false, alive = true
  function size() {
    dpr = window.devicePixelRatio || 1
    W = root.clientWidth; H = root.clientHeight
    cv.width = W * dpr; cv.height = H * dpr
    g = cv.getContext('2d'); g.scale(dpr, dpr); cx = W / 2; cy = H / 2
    g.lineCap = 'round'; g.lineJoin = 'round'
    guide()
  }
  function guide() {
    g.save(); g.strokeStyle = 'rgba(255,255,255,.12)'; g.lineWidth = 2
    for (let i = 0; i < folds; i++) { const a = i * Math.PI * 2 / folds; g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + Math.cos(a) * H, cy + Math.sin(a) * H); g.stroke() }
    g.restore()
  }
  function seg(a, b) {
    g.strokeStyle = color; g.lineWidth = Math.max(6, H / 60)
    for (let i = 0; i < folds; i++) {
      const ang = i * Math.PI * 2 / folds
      for (const m of [1, -1]) {
        g.save(); g.translate(cx, cy); g.rotate(ang); g.scale(1, m)
        g.beginPath(); g.moveTo(a.x - cx, a.y - cy); g.lineTo(b.x - cx, b.y - cy); g.stroke(); g.restore()
      }
    }
  }
  let pid = null
  cv.addEventListener('pointerdown', e => { if (pid !== null) { pid = null; last = null; return } pid = e.pointerId; last = { x: e.offsetX, y: e.offsetY } })
  cv.addEventListener('pointermove', e => {
    if (e.pointerId !== pid || !last) return
    const pt = { x: e.offsetX, y: e.offsetY }
    seg(last, pt); drawn += Math.hypot(pt.x - last.x, pt.y - last.y); last = pt
    if (!doneSent && drawn > H * 1.5) { doneSent = true; ctx.done() }
  })
  const up = e => { if (e.pointerId === pid) { pid = null; last = null } }
  cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up)
  clear.addEventListener('click', () => { g.clearRect(0, 0, W, H); guide(); sfx('whoosh') })
  keep.addEventListener('click', () => {
    cv.toBlob(async blob => {
      const id = await saveBlob(blob, 'image')
      await log('art', { item: ctx.item.id, blob: id, title: ctx.item.title })
      sfx('good'); confetti(); ctx.cheer(); await say('common:sy02'); ctx.done()
    }, 'image/png')
  })
  requestAnimationFrame(() => { if (alive) size() })
  setTimeout(() => say(p.intro || 'common:sy01'), 300)
  return { el: root, destroy: () => { alive = false; stopVoice() } }
}

// ---------------- 小实验：拖滑杆改变条件（太阳高低、温度……），场景里的东西跟着变 ----------------
// 场景零件可以写 bind：{x:[起,止], y:[起,止], s:[起,止], o:[起,止], r:[起,止]}，随滑杆从 0 到 1 变化
// marks：[{at:0.5, line}] 滑到这里时说一句；done：滑到头说的话
const sliderCss = `
.slidert .rail { position: absolute; left: 50%; bottom: 2.2rem; transform: translateX(-50%); width: 60%; height: 3.4rem; border-radius: 2rem;
  background: rgba(251,244,227,.92); box-shadow: var(--shadow); touch-action: none; z-index: 3; }
.slidert .rail .fill { position: absolute; left: 0; top: 0; bottom: 0; border-radius: 2rem; background: linear-gradient(90deg, #f6d36a, #f08a3e); opacity: .5; }
.slidert .knob { position: absolute; top: 50%; width: 5.6rem; height: 5.6rem; border-radius: 50%; transform: translate(-50%, -50%);
  background: #fff; box-shadow: 0 .3rem .8rem rgba(0,0,0,.25); display: grid; place-items: center; }
.slidert .knob svg { width: 80%; height: 80%; }
.slidert .knob.hint { animation: tpl-hint 1s ease-in-out infinite; }
.slidert .ends { position: absolute; left: 50%; bottom: 6.4rem; transform: translateX(-50%); width: 64%; display: flex; justify-content: space-between; font: 1.8rem var(--font-kai); z-index: 3; }
.slidert .ends span { background: rgba(251,244,227,.9); border-radius: 1rem; padding: .1rem .8rem; }
`
document.head.append(Object.assign(document.createElement('style'), { textContent: sliderCss }))

export function slider(ctx, p) {
  const root = h('div', { class: 'tpl slidert' })
  const items = (p.scene?.items || []).map((it, i) => ({ ...it, id: it.id || 'it' + i }))
  const { svg, pieces } = scene({ ...(p.scene || {}), items })
  root.append(h('div', { class: 'scene-wrap' }, svg))
  const fill = h('div', { class: 'fill' })
  const knob = h('div', { class: 'knob hint' }, artBox(p.knob || 'sun'))
  const rail = h('div', { class: 'rail' }, fill, knob)
  root.append(rail)
  if (p.ends) root.append(h('div', { class: 'ends' }, h('span', p.ends[0]), h('span', p.ends[1])))
  const lerp = (a, v) => a[0] + (a[1] - a[0]) * v
  const said = new Set()
  let v = p.start || 0, finished = false, busy = false
  function apply() {
    knob.style.left = (v * 100) + '%'; fill.style.width = (v * 100) + '%'
    for (const it of items) {
      if (!it.bind) continue
      const g = pieces.get(it.id)
      if (!g) continue
      const b = it.bind
      const x = b.x ? lerp(b.x, v) : (it.x || 800), y = b.y ? lerp(b.y, v) : (it.y || 600)
      const sc = b.s ? lerp(b.s, v) : (it.s || 1), sx = b.sx ? lerp(b.sx, v) : 1, r = b.r ? lerp(b.r, v) : 0
      g.setAttribute('transform', `translate(${x} ${y}) rotate(${r}) scale(${(it.flip ? -sc : sc) * sx} ${sc})`)
      if (b.o) g.style.opacity = Math.max(0, Math.min(1, lerp(b.o, v)))
      if (b.arg) { const a = b.arg[Math.round(v * (b.arg.length - 1))]; if (g._arg !== a) { g._arg = a; const inner = g.querySelector('[data-anim]'); if (inner) inner.innerHTML = partHTML(it.art, a) } }
    }
  }
  async function check() {
    if (busy) return
    for (const m of p.marks || []) {
      const key = m.at
      if (!said.has(key) && Math.abs(v - m.at) < .08) { said.add(key); busy = true; sfx('pop'); await say(m.line); busy = false }
    }
    if (!finished && said.size >= (p.marks || []).length && (v > .95 || v < .05) && said.size) {
      finished = true; confetti(); ctx.cheer(); if (p.done) await say(p.done); ctx.done()
    }
  }
  dragGesture(rail, {
    onStart: e => { knob.classList.remove('hint'); const r = rail.getBoundingClientRect(); v = Math.max(0, Math.min(1, (e.clientX - r.left) / r.width)); apply() },
    onMove: (dx, dy, e) => { const r = rail.getBoundingClientRect(); v = Math.max(0, Math.min(1, (e.clientX - r.left) / r.width)); apply(); check() },
    onEnd: () => check(),
  })
  apply()
  setTimeout(() => p.intro && say(p.intro), 300)
  return { el: root, destroy: stopVoice }
}
