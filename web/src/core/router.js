// 页面切换：一叠"屏幕"，返回键弹出最上面一层。
// 屏幕函数：(params) => { el, destroy?(), onBack?() → true 表示自己处理了返回 }

import { stopVoice } from './audio.js'

const app = document.getElementById('app')
const stack = []

function mount(scr) {
  scr.el.classList.add('screen')
  app.append(scr.el)
}

export function go(screenFn, params = {}) {
  const prev = stack[stack.length - 1]
  stopVoice()
  const scr = screenFn(params)
  scr.fn = screenFn; scr.params = params
  if (prev) { prev.el.style.display = 'none'; prev.onHide && prev.onHide() }
  stack.push(scr)
  mount(scr)
  return scr
}

/** 换掉当前屏幕（不增加返回层级） */
export function replace(screenFn, params = {}) {
  const top = stack.pop()
  if (top) { top.destroy && top.destroy(); top.el.remove() }
  return go(screenFn, params)
}

/** 回到最底层（选人页）再进新屏幕 */
export function reset(screenFn, params = {}) {
  while (stack.length) { const s = stack.pop(); s.destroy && s.destroy(); s.el.remove() }
  return go(screenFn, params)
}

export function back() {
  const top = stack[stack.length - 1]
  if (!top) return false
  if (top.onBack && top.onBack()) return true
  if (stack.length <= 1) return false
  stopVoice()
  stack.pop()
  top.destroy && top.destroy()
  top.el.classList.add('leaving')
  setTimeout(() => top.el.remove(), 200)
  const prev = stack[stack.length - 1]
  prev.el.style.display = ''
  prev.onShow && prev.onShow()
  return true
}

export const current = () => stack[stack.length - 1]
export const depth = () => stack.length

// 安卓返回键：先关弹窗，再交给当前屏幕
window.__xileBack = () => {
  const ov = document.querySelector('.overlay')
  if (ov && !ov.dataset.locked) { ov.remove(); return true }
  if (ov) return true
  return back()
}
