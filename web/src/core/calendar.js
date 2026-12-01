// 农历、节气、节日、孩子的年龄档。全部在本地用 lunar-javascript 计算（支持到 2100 年）。

import { Solar, Lunar } from 'lunar-javascript'

export const JIEQI = ['立春', '雨水', '惊蛰', '春分', '清明', '谷雨', '立夏', '小满', '芒种', '夏至', '小暑', '大暑',
  '立秋', '处暑', '白露', '秋分', '寒露', '霜降', '立冬', '小雪', '大雪', '冬至', '小寒', '大寒']
export const SEASON_OF = Object.fromEntries(JIEQI.map((j, i) => [j, '春夏秋冬'[Math.floor(i / 6)]]))

// 12 个节日（除夕算在春节里，但单独判断"今天是不是除夕"）。小年按南方过腊月二十四，中元按家里的习惯过七月十五。
export const FESTIVALS = [
  { name: '春节', lunar: [1, 1] }, { name: '元宵', lunar: [1, 15] }, { name: '龙抬头', lunar: [2, 2] },
  { name: '清明', jieqi: '清明' }, { name: '端午', lunar: [5, 5] }, { name: '七夕', lunar: [7, 7] },
  { name: '中元', lunar: [7, 15] }, { name: '中秋', lunar: [8, 15] }, { name: '重阳', lunar: [9, 9] },
  { name: '冬至', jieqi: '冬至' }, { name: '腊八', lunar: [12, 8] }, { name: '小年', lunar: [12, 24] },
  { name: '除夕', eve: true },
]

// 孩子：农历生日（家长区可以改，这里是默认值）
export const KIDS = {
  xi: { id: 'xi', name: '大宝', gender: 'girl', zodiac: '虎', lunar: { y: 2022, m: 8, d: 25 }, jieqi: '秋分', buddy: 'yuanyuan' },
  le: { id: 'le', name: '小宝', gender: 'boy', zodiac: '龙', lunar: { y: 2024, m: 9, d: 21 }, jieqi: '霜降', buddy: 'tuantuan' },
}

let override = null  // 家长区"模拟日期"，测试节日功能用
export function setTodayOverride(str) { override = str || null }
export function today() {
  if (override) { const [y, m, d] = override.split('-').map(Number); return new Date(y, m - 1, d) }
  const n = new Date(); return new Date(n.getFullYear(), n.getMonth(), n.getDate())
}

const toDate = s => new Date(s.getYear(), s.getMonth() - 1, s.getDay())
const toSolar = d => Solar.fromYmd(d.getFullYear(), d.getMonth() + 1, d.getDate())
export const daysBetween = (a, b) => Math.round((toDate(toSolar(b)) - toDate(toSolar(a))) / 86400000)

function lunarSolar(y, m, d) {
  // 小月没有三十，就退到二十九
  try { return toDate(Lunar.fromYmd(y, m, d).getSolar()) } catch { return toDate(Lunar.fromYmd(y, m, d - 1).getSolar()) }
}

function jieqiDates(lunarYear) {
  const table = Lunar.fromYmd(lunarYear, 6, 1).getJieQiTable()
  const out = {}
  for (const [k, v] of Object.entries(table)) if (JIEQI.includes(k)) out[k] = toDate(v)
  return out
}

/** 某个节气/节日在 from 当天或之后最近的公历日期 */
export function nextDate(name, from = today()) {
  const ly = toSolar(from).getLunar().getYear()
  const cands = []
  for (const y of [ly - 1, ly, ly + 1]) {
    const f = FESTIVALS.find(f => f.name === name)
    if (JIEQI.includes(name) || f?.jieqi) cands.push(jieqiDates(y)[f?.jieqi || name])
    else if (f?.lunar) cands.push(lunarSolar(y, ...f.lunar))
    else if (f?.eve) { const d = lunarSolar(y + 1, 1, 1); d.setDate(d.getDate() - 1); cands.push(d) }
  }
  return cands.filter(d => d && d >= from).sort((a, b) => a - b)[0]
}

/** 今天的情况：农历、节气、节日、季节 */
export function dayInfo(date = today()) {
  const solar = toSolar(date)
  const lunar = solar.getLunar()
  const jieqi = lunar.getJieQi() || ''
  const tomorrow = lunar.next(1)
  const festivals = FESTIVALS.filter(f =>
    (f.lunar && lunar.getMonth() === f.lunar[0] && lunar.getDay() === f.lunar[1]) ||
    (f.jieqi && jieqi === f.jieqi) ||
    (f.eve && tomorrow.getMonth() === 1 && tomorrow.getDay() === 1)).map(f => f.name)
  const prev = lunar.getPrevJieQi(true)
  const period = JIEQI.includes(jieqi) ? jieqi : prev.getName()
  return {
    date, lunar,
    lunarText: `${lunar.getMonthInChinese()}月${lunar.getDayInChinese()}`,
    yearText: `${lunar.getYearInGanZhi()}${lunar.getYearShengXiao()}年`,
    jieqi, period, season: SEASON_OF[period] || '冬', festivals,
  }
}

/** 接下来 days 天里的节气和节日，按日期排序 */
export function upcoming(days = 30, from = today()) {
  const out = []
  for (const n of [...JIEQI, ...FESTIVALS.map(f => f.name)]) {
    if (out.some(o => o.name === n)) continue  // 清明、冬至既是节气又是节日
    const d = nextDate(n, from)
    if (!d) continue
    const gap = daysBetween(from, d)
    if (gap <= days) out.push({ name: n, date: d, days: gap, kind: JIEQI.includes(n) ? '节气' : '节日' })
  }
  return out.sort((a, b) => a.days - b.days)
}

/** 冬至起"数九"：返回第几天（0–80），不在九九里返回 -1 */
export function jiujiuDay(date = today()) {
  const ly = toSolar(date).getLunar().getYear()
  for (const y of [ly, ly - 1, ly + 1]) {
    const dz = jieqiDates(y)['冬至']
    if (!dz) continue
    const n = daysBetween(dz, date)
    if (n >= 0 && n < 81) return n
  }
  return -1
}

// ---------------- 孩子的年龄和年龄档 ----------------
export function kidProfile(kid, settings = {}) { return { ...KIDS[kid], ...(settings || {}) } }

export function birthdayIn(p, lunarYear) { return lunarSolar(lunarYear, p.lunar.m, p.lunar.d) }

/** 周岁：过了几个农历生日 */
export function ageOf(p, date = today()) {
  let n = 0
  for (let y = p.lunar.y + 1; y < p.lunar.y + 120; y++) { if (birthdayIn(p, y) <= date) n++; else break }
  return n
}

export function isBirthday(p, date = today()) {
  const ly = toSolar(date).getLunar().getYear()
  return [ly - 1, ly, ly + 1].some(y => daysBetween(birthdayIn(p, y), date) === 0)
}

/** 下一个农历生日的公历日期 */
export function nextBirthday(p, date = today()) {
  const ly = toSolar(date).getLunar().getYear()
  return [ly - 1, ly, ly + 1].map(y => birthdayIn(p, y)).filter(d => d >= date).sort((a, b) => a - b)[0]
}

export const BANDS = { sprout: '小芽', seedling: '小苗', tree: '小树' }
export function bandOf(p, date = today()) {
  if (p.band) return p.band  // 家长手动指定
  const age = ageOf(p, date)
  return age < 3 ? 'sprout' : age < 5 ? 'seedling' : 'tree'
}

/** 配音文件编号：节气 jq00–jq23，节日 fe00–fe12（见 tools/gen_town_voice.py） */
export function voiceCode(name) {
  const j = JIEQI.indexOf(name)
  if (j >= 0) return 'jq' + String(j).padStart(2, '0')
  return 'fe' + String(FESTIVALS.findIndex(f => f.name === name)).padStart(2, '0')
}
