// 画风：simple 简洁 / ink 国风（水墨线描 + 淡彩）。每个孩子各选各的，存在设置 artStyle.xi / artStyle.le / artStyle.both 里（会随同步走）。
// 画场景、画角色、画单个零件时都先问这里用哪套。
import { S, getSetting } from '../core/store.js'
import { FILTERS } from './ink/theme.js'

export const STYLES = { simple: '简洁', ink: '国风' }
export const DEFAULT_STYLE = 'ink'

export function styleOf(kid = S.kid) {
  if (!kid || kid === 'both') {
    const a = styleOf('xi'), b = styleOf('le')
    return kid === 'both' ? getSetting('artStyle.both', a === b ? a : DEFAULT_STYLE) : a === b ? a : DEFAULT_STYLE
  }
  return getSetting('artStyle.' + kid, DEFAULT_STYLE)
}

/** 现在用哪套画风（测试时可以用 ?art=simple / ?art=ink 强制） */
const forced = new URLSearchParams(location.search).get('art')
export const artStyle = () => forced || styleOf()

/** 国风的笔墨滤镜（宣纸、抖动的墨线……）全页只放一份，所有画都引用它 */
export function ensureInkDefs() {
  if (document.getElementById('ink-defs')) return
  const box = document.createElementNS('http://www.w3.org/2000/svg', 'svg')
  box.id = 'ink-defs'
  box.setAttribute('width', '0'); box.setAttribute('height', '0'); box.setAttribute('aria-hidden', 'true')
  box.style.cssText = 'position:absolute;width:0;height:0;overflow:hidden;pointer-events:none'
  box.innerHTML = FILTERS
  document.body.prepend(box)
}
