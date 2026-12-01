// 绘本播放器（听故事）：一页一页翻，旁白配音，字幕逐字亮起，画面里的东西点了会动会说话
import { h, s, animate, sleep } from '../core/dom.js'
import { say, sfx, stopVoice, voiceDuration } from '../core/audio.js'
import { scene } from '../art/scenery.js'
import { runActions, doAction, planLine, turnPage } from '../art/actions.js'
import { sayText, playLine } from '../core/text.js'
import { getSetting, setSetting } from '../core/store.js'

const css = `
.book { --subh: 0rem; }
.book.subs { --subh: 4.4rem; }
.book.subs.py { --subh: 5.6rem; }
.tpl.book .scene-wrap { bottom: var(--subh); }
.tpl.book .sub { left: 0; right: 0; bottom: 0; transform: none; max-width: none; height: var(--subh); border-radius: 0; box-shadow: 0 -.2rem .6rem rgba(80,55,20,.12);
  padding: 0 7rem; display: flex; align-items: center; justify-content: center; font: 1.9rem/1.35 var(--font-kai); background: var(--paper-2); }
.tpl.book.py .sub { font-size: 1.8rem; line-height: 1.2; }
.tpl.book:not(.subs) .sub { display: none; }
.book .subbtn { position: absolute; top: .9rem; right: calc(max(1.4rem, env(safe-area-inset-right)) + 4.6rem); z-index: 3; font: 1.8rem var(--font-kai); color: var(--ink-2); }
.book .replay, .book .subbtn { width: 3.8rem; height: 3.8rem; background: rgba(251,244,227,.72); box-shadow: 0 .1rem .5rem rgba(80,55,20,.14); }
.book .subbtn.off { opacity: .45; text-decoration: line-through; }
.book .arrow { position: absolute; top: calc((100% - var(--subh)) / 2); transform: translateY(-50%); width: 5.4rem; height: 5.4rem; border-radius: 50%; z-index: 3;
  background: rgba(251,244,227,.78); box-shadow: var(--shadow); display: grid; place-items: center; transition: opacity .2s; }
.book .arrow svg { width: 55%; height: 55%; }
.book .arrow.prev { left: max(1rem, env(safe-area-inset-left)); }
.book .arrow.next { right: max(1rem, env(safe-area-inset-right)); }
.book .arrow.off { opacity: 0; pointer-events: none; }
.book .arrow.ready { animation: book-nudge 1.1s ease-in-out infinite; background: var(--red); }
.book .arrow.ready path { stroke: #fff; }
@keyframes book-nudge { 0%,100% { transform: translateY(-50%) translateX(0); } 50% { transform: translateY(-50%) translateX(.6rem); } }
.book .dots { position: absolute; top: .7rem; left: 50%; transform: translateX(-50%); display: flex; gap: .6rem; z-index: 3; }
.book .dots i { width: .9rem; height: .9rem; border-radius: 50%; background: rgba(255,255,255,.55); box-shadow: 0 0 0 .12rem rgba(0,0,0,.06); }
.book .dots i.on { background: var(--red); }
.book .replay { position: absolute; top: .9rem; right: max(1.4rem, env(safe-area-inset-right)); z-index: 3; }
.book .page-in { animation: book-in .45s ease-out; }
@keyframes book-in { from { opacity: 0; transform: scale(1.04); } to { opacity: 1; transform: none; } }
`
document.head.append(Object.assign(document.createElement('style'), { textContent: css }))

const arrowSvg = dir => s('svg', { viewBox: '0 0 24 24', html: `<path d="${dir > 0 ? 'M9 5l7 7-7 7' : 'M15 5l-7 7 7 7'}" stroke="#6d5f4e" stroke-width="3.2" fill="none" stroke-linecap="round" stroke-linejoin="round"/>` })

/**
 * pages: [{scene, lines, hot}]；ctx 见 item.js
 * 也用来放"为什么"：一页，带提问 q
 */
// 点到乐器零件时先响一声这个乐器
export const INSTRUMENT = { gong: 'gong', drum: 'drum', flute: 'flute', erhu: 'erhu', guzheng: 'zheng', qin: 'zheng', pipa: 'pipa', bell: 'bell' }

export function storybook(ctx, { pages, q }) {
  const root = h('div', { class: 'tpl book' })
  const wrap = h('div', { class: 'scene-wrap' })
  const sub = h('div', { class: 'sub' })
  const prev = h('button', { class: 'arrow prev off', 'aria-label': '上一页' }, arrowSvg(-1))
  const next = h('button', { class: 'arrow next', 'aria-label': '下一页' }, arrowSvg(1))
  const dots = h('div', { class: 'dots' }, ...pages.map(() => h('i')))
  const replay = h('button', { class: 'round-btn replay', 'aria-label': '再听一遍' },
    s('svg', { viewBox: '0 0 24 24', html: '<path d="M4 12a8 8 0 1 0 3-6.2" stroke="#6d5f4e" stroke-width="2.6" fill="none" stroke-linecap="round"/><path d="M3 3v5h5" stroke="#6d5f4e" stroke-width="2.6" fill="none" stroke-linecap="round"/>' }))
  const subBtn = h('button', { class: 'round-btn subbtn', 'aria-label': '字幕' }, '字')
  let subsOn = ctx.showText && getSetting('subs.' + ctx.kid, true)
  const applySubs = () => { root.classList.toggle('subs', !!subsOn); root.classList.toggle('py', !!(subsOn && ctx.showPinyin)); subBtn.classList.toggle('off', !subsOn) }
  subBtn.addEventListener('click', () => { subsOn = !subsOn; setSetting('subs.' + ctx.kid, subsOn); applySubs(); sfx('tap') })
  applySubs()
  root.append(wrap, sub, prev, next, dots, replay, ctx.showText ? subBtn : null)
  if (pages.length < 2) dots.style.display = 'none'

  let i = -1, token = 0, finished = new Set(), hinted = false

  function setSub(line) {
    sub.innerHTML = ''
    if (!line || !subsOn) return null
    const t = sayText(line, { pinyin: ctx.showPinyin })
    sub.append(t)
    return t
  }

  async function speak(line, onTime) {
    const t = setSub(line)
    return t ? playLine(line, t, null, onTime) : say(line, { onTime })
  }

  /** 读一句：台词里的动作对准说到那个词的时刻（见 actions.js planLine） */
  async function speakWithActions(line, pieces) {
    const plan = planLine(line, pieces)
    if (window.__xileAnimLog) window.__xileAnimLog.push([Math.round(performance.now()), 'LINE', line.text])
    const fire = ms => { for (const a of plan.due(ms, voiceDuration())) doAction(a, pieces) }
    const ok = await speak(line, fire)
    for (const a of plan.rest()) doAction(a, pieces)
    return ok
  }

  async function show(n, dir = 1) {
    i = n; const my = ++token
    stopVoice()
    const pg = pages[i]
    const { svg, pieces } = scene(pg.scene || {}, { align: 'xMidYMax' })
    const lines = [...(q && i === 0 ? [q] : []), ...ctx.filter(pg.lines || [])]
    // 这个年龄档不读的句子：它们带的画面变化（穿上、挂上、走过去）直接摆成做完的样子，画面保持完整
    for (const l of pg.lines || []) if (!lines.includes(l)) runActions(l.do, pieces, { instant: true })
    // 翻页：和上一页衔接（同一个角色走到新位置，背景交叉淡化）；第一页淡入
    const olds = [...wrap.querySelectorAll('svg.scene')]
    olds.slice(0, -1).forEach(x => x.remove())
    wrap.append(svg)
    if (olds.length) turnPage(olds[olds.length - 1], svg)
    else svg.classList.add('page-in')
    ;[...dots.children].forEach((d, k) => d.classList.toggle('on', k === i))
    prev.classList.toggle('off', i === 0)
    next.classList.remove('ready')
    const hot = pg.hot || []
    for (const ht of hot) {
      const g = pieces.get(ht.id)
      if (!g) continue
      g.classList.add('piece')
      g.addEventListener('click', async e => {
        e.stopPropagation()
        const ins = INSTRUMENT[g.dataset.art]
        sfx(ins || 'tap'); animate(g.querySelector('.fx') || g, 'tapped', 650)
        g.classList.remove('hint')
        if (ht.do) runActions(ht.do, pieces)
        if (ins) await sleep(1100)
        if (ht.line) { token++; await (ht.do ? speak(ht.line) : speakWithActions(ht.line, pieces)) }
      })
    }
    await sleep(dir ? 350 : 0)
    for (const l of lines) {
      if (my !== token) return
      if (!(await speakWithActions(l, pieces))) return
    }
    if (my !== token) return
    finished.add(i)
    // 读完：提示可以点的东西，箭头跳动
    for (const ht of hot) pieces.get(ht.id)?.classList.add('hint')
    if (hot.length && !hinted) { hinted = true; await say('common:i01') }
    if (i === pages.length - 1) ctx.done()
    else next.classList.add('ready')
  }

  prev.addEventListener('click', () => { if (i > 0) { sfx('whoosh'); show(i - 1) } })
  next.addEventListener('click', () => {
    sfx('whoosh')
    if (i < pages.length - 1) show(i + 1)
    else { next.classList.remove('ready'); ctx.done(true) }
  })
  replay.addEventListener('click', () => show(i, 0))
  show(0)
  return { el: root, destroy: () => { token++; stopVoice() } }
}
