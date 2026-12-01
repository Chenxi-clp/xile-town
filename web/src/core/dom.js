// 小工具：创建 DOM / SVG 元素、等待、只认单指触摸的拖拽等

export const $ = (s, el = document) => el.querySelector(s)
export const $$ = (s, el = document) => [...el.querySelectorAll(s)]
export const sleep = ms => new Promise(r => setTimeout(r, ms))
export const SVGNS = 'http://www.w3.org/2000/svg'

function apply(el, attrs) {
  for (const [k, v] of Object.entries(attrs || {})) {
    if (v == null || v === false) continue
    if (k.startsWith('on') && typeof v === 'function') el.addEventListener(k.slice(2).toLowerCase(), v)
    else if (k === 'style' && typeof v === 'object') Object.assign(el.style, v)
    else if (k === 'html') el.innerHTML = v
    else if (k === 'class') el.setAttribute('class', Array.isArray(v) ? v.filter(Boolean).join(' ') : v)
    else el.setAttribute(k, v === true ? '' : v)
  }
}

function append(el, children) {
  for (const c of children.flat(Infinity)) {
    if (c == null || c === false) continue
    el.append(c instanceof Node ? c : String(c))
  }
}

/** h('div', {class:'x', onClick: fn}, ...children) */
export function h(tag, attrs, ...children) {
  const el = document.createElement(tag)
  if (attrs instanceof Node || typeof attrs !== 'object' || Array.isArray(attrs)) children.unshift(attrs)
  else apply(el, attrs)
  append(el, children)
  return el
}

/** SVG 版本的 h */
export function s(tag, attrs, ...children) {
  const el = document.createElementNS(SVGNS, tag)
  if (attrs instanceof Node || typeof attrs !== 'object' || Array.isArray(attrs)) children.unshift(attrs)
  else apply(el, attrs)
  append(el, children)
  return el
}

/** 把一段 SVG 字符串变成 <g> 元素 */
export function svgFrag(markup) {
  const g = document.createElementNS(SVGNS, 'g')
  g.innerHTML = markup
  return g
}

/** 给元素加一次性动画 class */
export function animate(el, cls, ms = 700) {
  if (!el) return
  el.classList.remove(cls)
  void el.getBoundingClientRect()
  el.classList.add(cls)
  setTimeout(() => el.classList.remove(cls), ms)
}

export function toast(text, ms = 2200) {
  const t = h('div', { class: 'toast' }, text)
  document.body.append(t)
  setTimeout(() => t.remove(), ms)
}

/** 弹窗。content 是节点；返回 close 函数 */
export function overlay(content, { onClose, dismiss = true } = {}) {
  const ov = h('div', { class: 'overlay' }, h('div', { class: 'dialog' }, content))
  const close = () => { ov.remove(); onClose && onClose() }
  if (dismiss) ov.addEventListener('pointerdown', e => { if (e.target === ov) close() })
  document.body.append(ov)
  return close
}

/** 长按（家长锁用）。ms 毫秒后触发；松手取消。返回取消监听的函数 */
export function longPress(el, ms, fn, onProgress) {
  let timer, start, raf
  const tick = () => { onProgress && onProgress(Math.min(1, (Date.now() - start) / ms)); raf = requestAnimationFrame(tick) }
  const down = e => { e.preventDefault(); start = Date.now(); tick(); timer = setTimeout(() => { cancel(); fn() }, ms) }
  const cancel = () => { clearTimeout(timer); cancelAnimationFrame(raf); onProgress && onProgress(0) }
  el.addEventListener('pointerdown', down)
  for (const ev of ['pointerup', 'pointerleave', 'pointercancel']) el.addEventListener(ev, cancel)
  return () => { cancel(); el.removeEventListener('pointerdown', down) }
}

/**
 * 只认单指的拖拽。两岁孩子常整只手拍屏幕，第二根手指按下时整个拖拽取消。
 * opts: onStart(e) -> 返回 false 则不开始；onMove(dx, dy, e)；onEnd(e, moved)；onCancel()
 */
export function drag(el, opts) {
  let active = null
  const down = e => {
    if (active) { cancel(); return }  // 第二根手指：取消
    if (opts.onStart && opts.onStart(e) === false) return
    active = { id: e.pointerId, x: e.clientX, y: e.clientY, moved: false }
    el.setPointerCapture?.(e.pointerId)
    e.preventDefault()
  }
  const move = e => {
    if (!active || e.pointerId !== active.id) return
    const dx = e.clientX - active.x, dy = e.clientY - active.y
    if (Math.hypot(dx, dy) > 6) active.moved = true
    opts.onMove && opts.onMove(dx, dy, e)
  }
  const up = e => {
    if (!active || e.pointerId !== active.id) return
    const moved = active.moved
    active = null
    opts.onEnd && opts.onEnd(e, moved)
  }
  const cancel = () => { if (active) { active = null; opts.onCancel && opts.onCancel() } }
  el.addEventListener('pointerdown', down)
  el.addEventListener('pointermove', move)
  el.addEventListener('pointerup', up)
  el.addEventListener('pointercancel', cancel)
  return cancel
}

/** 打乱数组（不改原数组） */
export function shuffle(arr) {
  const a = [...arr]
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]] }
  return a
}

export const pick = arr => arr[Math.floor(Math.random() * arr.length)]
export const uid = () => (crypto.randomUUID ? crypto.randomUUID() : Date.now().toString(36) + Math.random().toString(36).slice(2))
export const pad2 = n => String(n).padStart(2, '0')
export const ymd = d => `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`
