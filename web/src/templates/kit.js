// 互动模板共用的小零件：选项卡片、提示、角色反应
import { h, s } from '../core/dom.js'
import { artBox } from '../art/scenery.js'
import { say, sfx } from '../core/audio.js'

const css = `
.tpl { position: absolute; inset: 0; overflow: hidden; }
.tpl .scene-wrap { position: absolute; inset: 0; }
.tpl .piece.hint { filter: drop-shadow(0 0 10px #fff6) drop-shadow(0 0 4px #f7c948); }
.tpl .piece.hint > .act > .face > .fx { animation: tpl-hint 1.2s ease-in-out infinite; }
@keyframes tpl-hint { 0%,100% { transform: scale(1); } 50% { transform: scale(1.05); } }
.tpl .q { position: absolute; top: 6rem; left: 50%; transform: translateX(-50%); max-width: 86%; text-align: center;
  background: rgba(251,244,227,.94); border-radius: 1.6rem; padding: .8rem 2rem; font: 2.4rem/1.5 var(--font-kai); box-shadow: var(--shadow); z-index: 2; }
.tpl .opts { position: absolute; left: 0; right: 0; bottom: 3rem; display: flex; justify-content: center; gap: 3rem; z-index: 2; }
.opt { width: 15rem; height: 15rem; border-radius: 2rem; background: var(--paper-2); box-shadow: 0 .5rem 0 rgba(80,55,20,.18);
  display: flex; flex-direction: column; align-items: center; justify-content: center; gap: .4rem; padding: 1rem; transition: transform .12s; position: relative; }
.opt:active { transform: scale(.95); }
.opt svg { width: 100%; height: 100%; min-height: 0; flex: 1; }
.opt .lbl { font: 1.9rem/1.2 var(--font-kai); color: var(--ink); text-align: center; }
.opt .big { font: 8rem/1.12 var(--font-kai); color: var(--ink); text-align: center; word-break: break-all; }
.opt.right { box-shadow: 0 0 0 .5rem var(--green), 0 .5rem 0 rgba(80,55,20,.18); }
.opt.right::after { content: ''; position: absolute; right: -.8rem; top: -.8rem; width: 3.4rem; height: 3.4rem; border-radius: 50%;
  background: var(--green) url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24'%3E%3Cpath d='M5 12l5 5 9-10' stroke='white' stroke-width='3.5' fill='none' stroke-linecap='round'/%3E%3C/svg%3E") center/70% no-repeat; }
.opt.dim { opacity: .45; }
.opt.pulse { animation: tpl-hint 1s ease-in-out infinite; box-shadow: 0 0 0 .4rem var(--gold), 0 .5rem 0 rgba(80,55,20,.18); }
.tpl .stars { position: absolute; top: 1rem; right: max(1.4rem, env(safe-area-inset-right)); display: flex; gap: .3rem; z-index: 3; }
.tpl .stars i { width: 2.6rem; height: 2.6rem; display: inline-block; background: center/contain no-repeat
  url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='-26 -26 52 52'%3E%3Cpath d='M0 -24 L6 -8 L22 -8 L9 2 L14 18 L0 8 L-14 18 L-9 2 L-22 -8 L-6 -8 Z' fill='%23fff' stroke='%23c9b48a' stroke-width='2'/%3E%3C/svg%3E"); }
.tpl .stars i.on { background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='-26 -26 52 52'%3E%3Cpath d='M0 -24 L6 -8 L22 -8 L9 2 L14 18 L0 8 L-14 18 L-9 2 L-22 -8 L-6 -8 Z' fill='%23f7c948' stroke='%23e3a72c' stroke-width='2'/%3E%3C/svg%3E"); animation: pop .5s; }
.tpl .sub { position: absolute; left: 50%; bottom: 1.2rem; transform: translateX(-50%); max-width: 78%; background: rgba(251,244,227,.93);
  border-radius: 1.4rem; padding: .6rem 1.8rem; font: 2.3rem/1.6 var(--font-kai); text-align: center; box-shadow: var(--shadow); z-index: 2; }
.tpl .sub:empty { display: none; }
.confetti { position: fixed; inset: 0; pointer-events: none; z-index: 70; }
.confetti i { position: absolute; top: -2rem; width: 1rem; height: 1.6rem; border-radius: .2rem; animation: confetti-fall 1.8s ease-in forwards; }
@keyframes confetti-fall { to { transform: translateY(110vh) rotate(720deg); } }
`
document.head.append(Object.assign(document.createElement('style'), { textContent: css }))

/**
 * 按格子大小给文字挑字号（rem）：字越多越小，太长就折成两三行；有上下限。
 * w、h 是能放字的宽高（rem），max/min 是字号上下限。
 */
export function fitFont(text, w, h, max = 7, min = 1.8) {
  const units = [...String(text)].reduce((n, ch) => n + (/[\x00-\xff]/.test(ch) ? .55 : 1), 0) || 1
  let best = min
  for (let rows = 1; rows <= 3; rows++) {
    const fs = Math.min(max, w / Math.ceil(units / rows), h / (rows * 1.15))
    // 一行放得下、字又不太小，就别拆行（"十几年"别拆成两行）
    if (rows === 1 && fs >= Math.min(max, 3.6)) return fs
    best = Math.max(best, fs)
  }
  return Math.max(min, Math.min(max, best))
}

/** 放进页面以后再量一次：还是超出格子（标点不能放行首、会多折一行），就一点点缩小字，直到放得下 */
export function shrinkToFit(el, box = el.parentNode) {
  const go = (n = 0) => {
    if (!el.isConnected) { if (n < 30) requestAnimationFrame(() => go(n + 1)); return }
    for (let i = 0; i < 14; i++) {
      const r = el.getBoundingClientRect(), b = box.getBoundingClientRect()
      if (!r.height || (el.scrollWidth <= el.clientWidth + 1 && r.bottom <= b.bottom - 3 && r.top >= b.top + 3)) return
      el.style.fontSize = (parseFloat(getComputedStyle(el).fontSize) * .88).toFixed(1) + 'px'
    }
  }
  requestAnimationFrame(() => go())
  return el
}

/** 选项卡片：{art, arg, label} 或 {text} */
export function optionCard(opt, onPick) {
  const b = h('button', { class: 'opt' })
  if (opt.text) b.append(shrinkToFit(h('div', { class: 'big', style: { fontSize: fitFont(opt.text, 12.4, 12, 7) + 'rem' } }, opt.text), b))
  else b.append(artBox(opt.art, opt.arg))
  if (opt.label) b.append(h('div', { class: 'lbl', style: { fontSize: fitFont(opt.label, 12.6, 4.6, 1.9, 1.3) + 'rem' } }, opt.label))
  b.addEventListener('click', () => onPick(b))
  return b
}

export function stars(n) {
  const el = h('div', { class: 'stars' }, ...Array.from({ length: n }, () => h('i')))
  el.set = k => [...el.children].forEach((x, i) => x.classList.toggle('on', i < k))
  return el
}

export function confetti() {
  const c = h('div', { class: 'confetti' })
  const colors = ['#c4402f', '#e9b23c', '#2f5c9e', '#5f9a4f', '#f28b82']
  for (let i = 0; i < 40; i++) {
    c.append(h('i', { style: { left: Math.random() * 100 + 'vw', background: colors[i % 5], animationDelay: Math.random() * .6 + 's', animationDuration: 1.4 + Math.random() + 's' } }))
  }
  document.body.append(c)
  setTimeout(() => c.remove(), 3000)
}

export const PRAISE = ['common:p01', 'common:p02', 'common:p03', 'common:p04', 'common:p07']
export const RETRY = ['common:r01', 'common:r02', 'common:r04']

/** 把 1600×720 场景坐标换算成屏幕上的位置（场景用 slice 方式铺满） */
export function sceneToScreen(svg, x, y) {
  const pt = svg.createSVGPoint(); pt.x = x; pt.y = y
  const m = svg.getScreenCTM()
  const p = pt.matrixTransform(m)
  return { x: p.x, y: p.y }
}

export { say, sfx, h, s }
