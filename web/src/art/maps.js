// 1.8 地图零件：中国地图（chinamap）、江西地图（jiangximap），数据在 mapdata.js
import { CHINA, JIANGXI } from './mapdata.js'

// 冷热分区（只是给孩子看的大概样子：越往北越冷，青藏高原因为高也冷）
const CLIMATE = {
  hot: ['海南', '广东', '广西', '台湾', '香港', '澳门'],
  warm: ['江西', '湖南', '湖北', '浙江', '上海', '江苏', '安徽', '福建', '贵州', '重庆', '四川', '云南'],
  mild: ['河南', '山东', '河北', '北京', '天津', '山西', '陕西', '宁夏', '甘肃'],
  cold: ['黑龙江', '吉林', '辽宁', '内蒙古', '新疆'],
  high: ['西藏', '青海'],
}
const CLIMATE_FILL = { hot: '#f4a259', warm: '#f6d77a', mild: '#b9dd9a', cold: '#9cc6e8', high: '#c9b6e4' }
const zoneOf = n => Object.keys(CLIMATE).find(z => CLIMATE[z].includes(n))

export const MAP_SOFT = ['#f3e2b8', '#e5edc8', '#f6d6c2', '#d9e8e4', '#ece0f0', '#f1e8c4']
export const softFill = i => MAP_SOFT[i % MAP_SOFT.length]

function names(arg) { return new Set(String(arg || '').split(/\s+/).filter(Boolean)) }

/** 整张地图的 <g>（坐标就是数据坐标，左上角 0,0）。opts.climate 按冷热上色；hi 是要高亮的名字 */
export function mapBody(data, { hi = new Set(), climate = false, labels = 'hi', inset = true } = {}) {
  let out = ''
  data.regions.forEach((r, i) => {
    const fill = hi.has(r.n) ? '#f2a93b' : climate ? CLIMATE_FILL[zoneOf(r.n)] || softFill(i) : softFill(i)
    out += `<path data-region="${r.n}" d="${r.d}" fill="${fill}" stroke="#8a7458" stroke-width="1.6" stroke-linejoin="round"/>`
  })
  if (labels) for (const r of data.regions) {
    if (labels === 'hi' && !hi.has(r.n)) continue
    out += `<text x="${r.x}" y="${r.y + 6}" font-size="${data === JIANGXI ? 26 : 22}" text-anchor="middle" fill="#4a3c2c" stroke="#fffaf0" stroke-width="5" paint-order="stroke" style="font-family:var(--font-kai),serif">${r.n}</text>`
  }
  if (inset && data.inset) {
    const s = data.inset, ox = data.w - s.w - 4, oy = data.h - s.h - 4
    out += `<g transform="translate(${ox} ${oy})"><rect width="${s.w}" height="${s.h}" fill="#fffaf0" stroke="#8a7458" stroke-width="1.4"/>`
      + `<path d="${s.dash}" fill="#8a7458" stroke="#8a7458" stroke-width=".8"/>`
      + s.isles.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.4" fill="#8a7458"/>`).join('') + '</g>'
  }
  return out
}

// 江西地形：东、南、西三面的山，北边的鄱阳湖，从南往北流的赣江（坐标在 JIANGXI 数据里算好的）
const JX = {
  lake: [327, 141], lushan: [294, 72],
  river: [[165, 579], [174, 491], [173, 407], [211, 340], [241, 271], [283, 192], [302, 155]],
  hills: [[419, 505], [461, 436], [492, 368], [523, 299], [553, 244], [88, 704], [162, 722], [235, 722], [284, 697], [40, 505], [40, 429], [50, 354], [58, 285]],
}
const hill = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-34 14 L-8 -30 L4 -14 L14 -34 L40 14 Z" fill="#7f9c6a" stroke="#5b7449" stroke-width="2" stroke-linejoin="round"/><path d="M-8 -30 L-1 -18 L4 -14 L8 -24 L14 -34 L18 -26" fill="none" stroke="#e8f0dc" stroke-width="3"/></g>`
function jxTerrain() {
  const [lx, ly] = JX.lake
  return JX.hills.map(([x, y]) => hill(x, y, .9)).join('')
    + hill(JX.lushan[0], JX.lushan[1], .8)
    + `<path d="M${JX.river.map(p => p.join(' ')).join(' L')}" fill="none" stroke="#5fa3d0" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>`
    + `<path d="M${lx - 34} ${ly + 8} C${lx - 40} ${ly - 28} ${lx - 6} ${ly - 46} ${lx + 18} ${ly - 30} C${lx + 44} ${ly - 14} ${lx + 30} ${ly + 30} ${lx + 4} ${ly + 36} C${lx - 14} ${ly + 40} ${lx - 28} ${ly + 30} ${lx - 34} ${ly + 8} Z" fill="#7dbbe0" stroke="#4f8fb8" stroke-width="2.5"/>`
}

/** 零件：底边中点在 (0,0) */
function placed(data, inner, w) {
  const k = w / data.w, hh = data.h * k
  return `<g transform="translate(${-w / 2} ${-hh}) scale(${k})">${inner}</g>`
}
export const MAP_PARTS = {
  chinamap: (arg = '江西') => {
    const climate = arg === 'climate'
    return placed(CHINA, mapBody(CHINA, { hi: climate ? new Set() : names(arg), climate }), 700)
  },
  jiangximap: (arg = '') => {
    const terrain = /terrain/.test(arg)
    const hi = names(String(arg).replace('terrain', ''))
    return placed(JIANGXI, mapBody(JIANGXI, { hi, labels: terrain ? false : 'hi' }) + (terrain ? jxTerrain() : ''), 390)
  },
}
export const MAP_BOX = {
  chinamap: `-360 ${-(CHINA.h * 700 / CHINA.w) - 10} 720 ${CHINA.h * 700 / CHINA.w + 20}`,
  jiangximap: `-205 ${-(JIANGXI.h * 390 / JIANGXI.w) - 10} 410 ${JIANGXI.h * 390 / JIANGXI.w + 20}`,
}
export { CHINA, JIANGXI }
