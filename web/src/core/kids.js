// 孩子相关：资料、年龄档、生命教育开关、每天时长
import { getSetting, S } from './store.js'
import { kidProfile, bandOf, BANDS } from './calendar.js'

export const KID_IDS = ['xi', 'le']

export function profile(kid) { return kidProfile(kid, getSetting('kid.' + kid)) }

const ORDER = ['sprout', 'seedling', 'tree']
/** 年龄档。一起玩时按小的那个算 */
export function band(kid = S.kid) {
  if (kid === 'both') return ORDER[Math.min(...KID_IDS.map(k => ORDER.indexOf(bandOf(profile(k)))))]
  return bandOf(profile(kid))
}
export const bandName = kid => BANDS[band(kid)]

export function kidName(kid = S.kid) {
  if (kid === 'both') return '大宝和小宝'
  return profile(kid).name
}

/** 生命教育内容：小芽档不出现；一起玩、讲给弟弟听时自动隐藏；默认大宝开、小宝关，由家长决定 */
export function lifeEdOn(kid = S.kid) {
  if (kid === 'both' || band(kid) === 'sprout') return false
  return getSetting('lifeEd.' + kid, kid === 'xi')
}

export const DEFAULT_LIMITS = { xi: { session: 20, daily: 40 }, le: { session: 10, daily: 20 } }
export function limits(kid) {
  if (kid === 'both') { const a = limits('xi'), b = limits('le'); return { session: Math.min(a.session, b.session), daily: Math.min(a.daily, b.daily) } }
  return { ...DEFAULT_LIMITS[kid], ...getSetting('limits.' + kid, {}) }
}

/** 拼音显示：小芽不显示文字；小苗默认只显示汉字；小树默认显示拼音。家长或孩子可以切换 */
export function showText(kid = S.kid) { return band(kid) !== 'sprout' || getSetting('sproutText', false) }
export function showPinyin(kid = S.kid) {
  const b = band(kid)
  if (b === 'sprout') return false
  return getSetting('pinyin.' + kid, b === 'tree')
}

/** 这个孩子的伙伴：大宝配圆圆，小宝配团团 */
export const buddyOf = kid => kid === 'le' ? 'tuantuan' : 'yuanyuan'
