// 内容：知识点索引、按年龄档筛选、"今天玩什么"推荐
import { S, stampsOf, eventsOf } from './store.js'
import { band, lifeEdOn } from './kids.js'
import { dayInfo, upcoming, today } from './calendar.js'

let index = null
const cache = new Map()

export async function loadIndex() {
  if (index) return index
  const r = await fetch('content/index.json')
  index = await r.json()
  return index
}
export const allItems = () => index?.items || []

export async function getItem(id) {
  if (cache.has(id)) return cache.get(id)
  const r = await fetch(`content/items/${id}.json`)
  const it = await r.json()
  cache.set(id, it)
  return it
}

/** 这个孩子能看到的知识点（按年龄档、生命教育开关筛选） */
export function visible(kid = S.kid) {
  const b = band(kid)
  return allItems().filter(it => {
    if (it.bands && !it.bands.includes(b)) return false
    if (it.lifeEducation && !lifeEdOn(kid)) return false
    if (kid === 'both' && it.coPlay === false) return false
    return true
  })
}

export function itemsIn(module, kid = S.kid) {
  return visible(kid).filter(it => it.module === module || (it.alsoIn || []).includes(module))
}

/** 今天玩什么：最近的节气节日 > 当前节气 > 季节，没玩过的优先 */
export function recommend(kid = S.kid) {
  const info = dayInfo()
  const soon = upcoming(10)
  const stamps = stampsOf(kid === 'both' ? 'xi' : kid)
  const plays = {}
  for (const e of eventsOf(kid === 'both' ? 'xi' : kid, 'open')) plays[e.item] = (plays[e.item] || 0) + 1
  const scored = visible(kid).map(it => {
    let sc = Math.random() * 12
    const dn = it.date?.name
    if (dn) {
      if (info.festivals.includes(dn) || info.jieqi === dn) sc += 120
      else { const u = soon.find(u => u.name === dn); if (u) sc += 70 - u.days * 4 }
      if (dn === info.period) sc += 40
    }
    if (it.season && it.season === info.season) sc += 12
    if (!stamps[it.id]) sc += 25
    sc -= (plays[it.id] || 0) * 8
    return { it, sc }
  }).sort((a, b) => b.sc - a.sc)
  const top = scored.slice(0, 3)
  return top.length ? top[Math.floor(Math.random() * top.length)].it : null
}

export const MODULES = {
  jieqi: { name: '节气花园', short: '节气' },
  festival: { name: '节日庙会', short: '节日' },
  poem: { name: '诗词小船', short: '诗词' },
  idiom: { name: '成语剧场', short: '成语' },
  story: { name: '故事树屋', short: '故事' },
  academy: { name: '小书院', short: '书院' },
  museum: { name: '小小博物馆', short: '博物馆' },
  literacy: { name: '识字小屋', short: '识字' },
  shop: { name: '爷爷奶奶的小店', short: '小店' },
}
export const isToday = it => { const i = dayInfo(today()); return !!it.date && (i.festivals.includes(it.date.name) || i.jieqi === it.date.name) }
