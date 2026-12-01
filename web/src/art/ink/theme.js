// 国风（水墨线描 + 淡彩）主题：色板、滤镜、宣纸底、天空/远山/地面/水面。
// 样张阶段：只新增文件，不改动简洁版（scenery.js / characters.js）。

// ---- 国画色（墨、赭石、花青、藤黄、胭脂/朱砂）----
export const C = {
  ink: '#35302c', ink2: '#6d665f', ink3: '#a49d93',
  paper: '#f7f0df', paper2: '#efe6d0',
  ochre: '#b9793f', ochreL: '#e2bd8c', ochreD: '#8a5a36',
  cyan: '#4f7f8e', cyanL: '#a9cbc8',
  yellow: '#e7bc4b', yellowL: '#f5dd99',
  rouge: '#cb5560', rougeL: '#f0b6b6',
  cinnabar: '#cc3a2d',
  green: '#85a872', greenL: '#bfd4a2',
}

let uidn = 0
export const uid = p => p + (++uidn)

// 固定种子的随机数：同一幅画每次长得一样（样张截图可重复）
export function rng(seed = 1) {
  let a = seed >>> 0
  return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296 }
}

// ---- 滤镜（每个 svg 里放一份，id 固定）----
export const FILTERS = `<defs>
  <filter id="ink-paper" x="0" y="0" width="100%" height="100%">
    <feTurbulence type="fractalNoise" baseFrequency=".55" numOctaves="2" seed="7" result="g"/>
    <feColorMatrix in="g" type="matrix" values="0 0 0 0 .50  0 0 0 0 .42  0 0 0 0 .30  1.2 0 0 0 -.56" result="grain"/>
    <feTurbulence type="fractalNoise" baseFrequency=".02 .05" numOctaves="3" seed="3" result="f"/>
    <feColorMatrix in="f" type="matrix" values="0 0 0 0 .62  0 0 0 0 .52  0 0 0 0 .36  1.0 0 0 0 -.58" result="fiber"/>
    <feMerge><feMergeNode in="SourceGraphic"/><feMergeNode in="fiber"/><feMergeNode in="grain"/></feMerge>
  </filter>
  <filter id="ink-wob" x="-12%" y="-12%" width="124%" height="124%">
    <feTurbulence type="fractalNoise" baseFrequency=".028" numOctaves="2" seed="4" result="n"/>
    <feDisplacementMap in="SourceGraphic" in2="n" scale="4.5" xChannelSelector="R" yChannelSelector="G"/>
  </filter>
  <filter id="ink-soft" x="-40%" y="-60%" width="180%" height="220%">
    <feTurbulence type="fractalNoise" baseFrequency=".02" numOctaves="3" seed="9" result="n"/>
    <feDisplacementMap in="SourceGraphic" in2="n" scale="16" xChannelSelector="R" yChannelSelector="G" result="d"/>
    <feGaussianBlur in="d" stdDeviation="1.6"/>
  </filter>
  <filter id="ink-edge" x="-5%" y="-10%" width="110%" height="125%">
    <feTurbulence type="fractalNoise" baseFrequency=".011 .03" numOctaves="3" seed="5" result="n"/>
    <feDisplacementMap in="SourceGraphic" in2="n" scale="16" xChannelSelector="R" yChannelSelector="G" result="d"/>
    <feGaussianBlur in="d" stdDeviation="1.4"/>
  </filter>
  <filter id="ink-wash" x="-10%" y="-10%" width="120%" height="120%">
    <feTurbulence type="fractalNoise" baseFrequency=".006 .01" numOctaves="2" seed="11" result="n"/>
    <feDisplacementMap in="SourceGraphic" in2="n" scale="90" xChannelSelector="R" yChannelSelector="G" result="d"/>
    <feGaussianBlur in="d" stdDeviation="26"/>
  </filter>
  <radialGradient id="ink-blush"><stop offset="0" stop-color="#ee8f8f" stop-opacity=".85"/><stop offset=".6" stop-color="#f2a3a0" stop-opacity=".4"/><stop offset="1" stop-color="#f4b0ac" stop-opacity="0"/></radialGradient>
  <filter id="ink-blur" x="-20%" y="-50%" width="140%" height="200%"><feGaussianBlur stdDeviation="9"/></filter>
  <filter id="ink-wrap" x="-10%" y="-10%" width="120%" height="120%">
    <feColorMatrix in="SourceGraphic" type="saturate" values=".6" result="d"/>
    <feComponentTransfer in="d" result="t"><feFuncR type="linear" slope=".9" intercept=".07"/><feFuncG type="linear" slope=".9" intercept=".06"/><feFuncB type="linear" slope=".84" intercept=".06"/></feComponentTransfer>
    <feMorphology in="SourceAlpha" operator="dilate" radius="1.8" result="dil"/>
    <feFlood flood-color="#35302c" flood-opacity=".8"/><feComposite in2="dil" operator="in" result="line"/>
    <feMerge result="m"><feMergeNode in="line"/><feMergeNode in="t"/></feMerge>
    <feTurbulence type="fractalNoise" baseFrequency=".028" numOctaves="2" seed="4" result="n"/>
    <feDisplacementMap in="m" in2="n" scale="4" xChannelSelector="R" yChannelSelector="G"/>
  </filter>
</defs>`

// ---- 笔法小工具（零件里用）----
/** 毛笔线：一条细线 + 一段段加粗的叠线，模拟起笔收笔的粗细变化 */
export function ln(d, w = 3, c = C.ink, o = 1) {
  const L = d.length, a = 9 + (L % 17), b = 22 + (L % 29), off = (L * 7) % 40
  return `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" opacity="${o}"/>` +
    `<path d="${d}" fill="none" stroke="${c}" stroke-width="${(w * 2.3).toFixed(1)}" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="${a + 8} ${b + 10}" stroke-dashoffset="${off}" opacity="${(o * .55).toFixed(2)}"/>`
}
/** 淡彩平涂 + 墨线轮廓 */
export const sh = (d, fill, w = 3, c = C.ink) => `<path d="${d}" fill="${fill}" fill-opacity=".8" transform="translate(3 2.5)"/>${ln(d, w, c)}`
export const dot = (x, y, r, fill, o = 1) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" opacity="${o}"/>`
/** 给整个零件一点手绘抖动 */
export const wob = inner => `<g filter="url(#ink-wob)">${inner}</g>`
export const soft = inner => `<g filter="url(#ink-soft)">${inner}</g>`

/** 朱砂小印章（喜乐小镇） */
export function seal(x, y, size = 46) {
  const t = size / 2
  return `<g transform="translate(${x} ${y})" filter="url(#ink-wob)"><rect width="${size}" height="${size}" rx="5" fill="${C.cinnabar}" opacity=".92"/>
    <rect x="3" y="3" width="${size - 6}" height="${size - 6}" rx="3" fill="none" stroke="#f7e6d0" stroke-width="1.6" opacity=".7"/>
    <g fill="#fbeedd" font-size="${(t * .78).toFixed(1)}" font-family="XileKai,STKaiti,KaiTi,serif" text-anchor="middle" font-weight="700">
    <text x="${t * 1.5}" y="${t * .86}">喜</text><text x="${t * 1.5}" y="${t * 1.78}">乐</text><text x="${t * .5}" y="${t * .86}">小</text><text x="${t * .5}" y="${t * 1.78}">镇</text></g></g>`
}

// ---- 天空：大片留白 ----
const SKY = {
  day: { stops: [['#9fc8cc', .8, 0], ['#cfe2d2', .35, .3], ['#f7f0df', 0, .62]], blobs: [['#f2d68a', 1250, 170, 300, 60, .4]] },
  dusk: { stops: [['#e7a07a', .8, 0], ['#f1cf9a', .4, .3], ['#f7f0df', 0, .62]], blobs: [['#e98f72', 500, 220, 420, 50, .35]] },
  night: { stops: [['#1b2a55', .97, 0], ['#34528a', .88, .3], ['#6f8fb5', .45, .58], ['#f7f0df', 0, .88]], blobs: [['#101c44', 800, -10, 800, 120, .6], ['#4f72a6', 350, 250, 420, 50, .35], ['#4f72a6', 1250, 230, 380, 50, .3]] },
  snow: { stops: [['#b9c8d0', .6, 0], ['#dfe6e6', .25, .3], ['#f7f0df', 0, .6]], blobs: [] },
  spring: { stops: [['#dfe9cf', .5, 0], ['#f7f0df', 0, .5]], blobs: [['#f4c2c4', 260, 110, 380, 70, .5], ['#cfe3b8', 1250, 90, 380, 60, .5]] },
  autumn: { stops: [['#e8cd96', .6, 0], ['#f2e2bd', .25, .3], ['#f7f0df', 0, .6]], blobs: [['#e8b36a', 1200, 150, 360, 50, .35]] },
  rain: { stops: [['#8fa2ab', .8, 0], ['#c3cfd0', .4, .3], ['#f7f0df', 0, .68]], blobs: [['#6f838e', 600, 30, 600, 80, .4]] },
}
export function sky(kind = 'day') {
  const k = SKY[kind] || SKY.day, id = uid('inksky')
  return `<defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1">${k.stops.map(([c, o, p]) => `<stop offset="${p}" stop-color="${c}" stop-opacity="${o}"/>`).join('')}</linearGradient></defs>
    <rect y="-80" width="1600" height="620" fill="url(#${id})"/>
    <g filter="url(#ink-wash)">${k.blobs.map(([c, x, y, rx, ry, o]) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${c}" opacity="${o}"/>`).join('')}</g>`
}
const MT = {
  ink: ['#9fb0b9', '#74899a', '#4f6877'], green: ['#a3bca8', '#7a9d86', '#55786a'],
  autumn: ['#d6bf96', '#b89a6a', '#8f7552'], snow: ['#c4cfd8', '#9fb0bd', '#7b8d9c'],
}
export function mountains(kind = 'ink') {
  const col = MT[kind] || MT.ink, R = rng(21)
  const L = [
    { d: 'M0 420 C150 350 260 320 380 365 C500 295 640 295 760 345 C900 285 1040 275 1180 335 C1320 295 1460 315 1600 345', top: 275, c: col[0], o: .5, h: 190 },
    { d: 'M0 470 C120 380 200 330 300 360 C380 300 450 250 540 330 C620 290 700 330 760 380 C860 300 960 240 1060 320 C1140 280 1220 300 1300 360 C1400 300 1500 320 1600 380', top: 245, c: col[1], o: .55, h: 210 },
    { d: 'M0 520 C140 450 240 420 360 460 C460 400 560 380 660 450 C760 420 860 410 960 470 C1080 400 1200 410 1320 470 C1420 440 1520 450 1600 480', top: 385, c: col[2], o: .5, h: 150 },
  ]
  let defs = '', body = '', strokes = ''
  L.forEach(l => {
    const a = uid('mg'), b = uid('mg')
    defs += `<linearGradient id="${a}" gradientUnits="userSpaceOnUse" x1="0" y1="${l.top}" x2="0" y2="${l.top + l.h}"><stop offset="0" stop-color="${l.c}" stop-opacity="${l.o}"/><stop offset=".5" stop-color="${l.c}" stop-opacity="${l.o * .35}"/><stop offset="1" stop-color="${l.c}" stop-opacity="0"/></linearGradient>
      <linearGradient id="${b}" gradientUnits="userSpaceOnUse" x1="0" y1="${l.top}" x2="0" y2="${l.top + 70}"><stop offset="0" stop-color="${l.c}" stop-opacity="${Math.min(.75, l.o + .2)}"/><stop offset="1" stop-color="${l.c}" stop-opacity="0"/></linearGradient>`
    const p = `${l.d} L1600 ${l.top + l.h + 40} L0 ${l.top + l.h + 40} Z`
    body += `<g filter="url(#ink-edge)"><path d="${p}" fill="url(#${a})"/><path d="${p}" fill="url(#${b})"/></g>`
  })
  for (let i = 0; i < 10; i++) {
    const x = 80 + R() * 1440, y = 380 + R() * 40, w = 30 + R() * 50
    strokes += ln(`M${x.toFixed(0)} ${y.toFixed(0)} q${(w / 2).toFixed(0)} -${(4 + R() * 8).toFixed(0)} ${w.toFixed(0)} ${(R() * 8 - 2).toFixed(0)}`, 2, col[2], .3)
  }
  return `<defs>${defs}</defs>${body}<g filter="url(#ink-wob)">${strokes}</g>`
}
const GR = { grass: '#a9c585', snow: '#bccad4', field: '#d6c07c', autumn: '#d9b878', earth: '#c9a77a', spring: '#acd08a', floor: '#d9bb8a' }
export function ground(kind = 'grass', y = 560) {
  const c = GR[kind] || GR.grass, R = rng(33 + y), id = uid('gg')
  const edge = `M0 ${y} C300 ${y - 30} 600 ${y + 20} 900 ${y - 10} C1150 ${y - 30} 1400 ${y + 10} 1600 ${y - 10}`
  const strokeCol = kind === 'snow' ? '#8fa0ad' : kind === 'floor' ? C.ochreD : C.ink2
  let dry = ''
  for (let i = 0; i < 16; i++) {
    const x = R() * 1560, yy = y + 14 + R() * 110, w = 50 + R() * 100
    dry += `<path d="M${x.toFixed(0)} ${yy.toFixed(0)} q${(w / 2).toFixed(0)} ${(R() * 6 - 3).toFixed(0)} ${w.toFixed(0)} ${(R() * 4 - 2).toFixed(0)}" stroke="${strokeCol}" stroke-width="${(1.6 + R() * 2).toFixed(1)}" stroke-linecap="round" fill="none" stroke-dasharray="${(10 + R() * 14).toFixed(0)} ${(5 + R() * 10).toFixed(0)}" opacity="${(.14 + R() * .14).toFixed(2)}"/>`
  }
  let planks = ''
  if (kind === 'floor') for (let i = 1; i < 5; i++) planks += `<path d="M0 ${y + i * 36} L1600 ${y + i * 36 - 6}" stroke="${C.ochreD}" stroke-width="2" opacity=".18"/>`
  return `<defs><linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="0" y1="${y - 20}" x2="0" y2="${y + 190}"><stop offset="0" stop-color="${c}" stop-opacity="${kind === 'snow' ? .35 : .6}"/><stop offset=".55" stop-color="${c}" stop-opacity=".22"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></linearGradient></defs>
    <g filter="url(#ink-edge)"><path d="${edge} L1600 ${y + 200} L0 ${y + 200} Z" fill="url(#${id})"/></g>
    <g filter="url(#ink-wob)"><path d="${edge}" fill="none" stroke="${C.ink2}" stroke-width="2.4" stroke-linecap="round" stroke-dasharray="140 70 50 90" opacity=".28"/>${dry}${planks}</g>`
}

export function water(y = 520, color = '#a9cbc8') {
  const R = rng(55)
  let rip = ''
  for (let i = 0; i < 7; i++) { const x = 80 + R() * 1400, yy = y + 40 + R() * (700 - y) * .5; rip += ln(`M${x.toFixed(0)} ${yy.toFixed(0)} q24 -10 48 0 q24 10 48 0`, 2.6, C.cyan, .5) }
  // 水面闪光：几道淡淡的亮线来回闪（不套滤镜，动起来不费劲）
  let glint = ''
  for (let i = 0; i < 6; i++) { const x = 120 + R() * 1360, yy = y + 30 + R() * (700 - y) * .55, w = 30 + R() * 40; glint += `<path d="M${x.toFixed(0)} ${yy.toFixed(0)} q${(w / 2).toFixed(0)} -5 ${w.toFixed(0)} 0" stroke="#fffdf4" stroke-width="3" fill="none" stroke-linecap="round"/>` }
  return `<g filter="url(#ink-edge)"><rect x="0" y="${y}" width="1600" height="${800 - y}" fill="${color}" opacity=".85"/></g><g filter="url(#ink-wob)">${rip}</g><g class="amb-shimmer" style="--d:5s">${glint}</g>`
}

/** 宣纸底：米白 + 细纹理 + 四角微微泛黄 */
export function paper() {
  const id = uid('vig')
  return `<defs><radialGradient id="${id}" cx=".5" cy=".5" r=".75"><stop offset=".55" stop-color="${C.paper2}" stop-opacity="0"/><stop offset="1" stop-color="#d9c79f" stop-opacity=".45"/></radialGradient></defs>
    <rect x="-20" y="-80" width="1640" height="880" fill="${C.paper}" filter="url(#ink-paper)"/>`
}
export const vignette = () => `<defs><radialGradient id="inkvig" cx=".5" cy=".5" r=".78"><stop offset=".6" stop-color="#d9c79f" stop-opacity="0"/><stop offset="1" stop-color="#d9c79f" stop-opacity=".4"/></radialGradient></defs><rect x="0" y="0" width="1600" height="720" fill="url(#inkvig)" pointer-events="none"/>`
