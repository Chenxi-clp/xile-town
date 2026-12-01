// 国风零件：同名同尺寸（脚底中心为原点，往上是负 y），和 scenery.js 的 P 一一对应。
// 没重画的零件，由 scene.js 自动退回简洁版并套上"淡墨滤镜"。

import { C, ln, sh, dot, wob, soft, rng } from './theme.js'

export const PI = {}   // 国风零件表
const KAI = 'font-family="XileKai,STKaiti,KaiTi,serif"'

// ---------------- 天上 ----------------
PI.moon = () => `<circle cx="0" cy="-60" r="86" fill="${C.yellowL}" opacity=".3" filter="url(#ink-blur)"/><circle cx="0" cy="-60" r="62" fill="#fbf1c6"/>
  <g filter="url(#ink-wob)"><circle cx="-18" cy="-72" r="9" fill="#ecdca0" opacity=".8"/><circle cx="16" cy="-46" r="12" fill="#ecdca0" opacity=".8"/><circle cx="20" cy="-82" r="6" fill="#ecdca0" opacity=".8"/>
  ${ln('M-50 -86 A62 62 0 0 1 -6 -121', 3.4, C.ochre, .7)}${ln('M30 -6 A62 62 0 0 0 58 -34', 2.6, C.ochre, .5)}</g>`
PI.star = () => `<g class="twinkle"><path d="M0 -24 Q3 -4 24 0 Q3 4 0 24 Q-3 4 -24 0 Q-3 -4 0 -24 Z" fill="#fbe9a3" stroke="#d9ad4a" stroke-width="1.6"/><circle r="3.2" fill="#fffbe6"/></g>`
PI.cloud = () => `<g filter="url(#ink-soft)"><path d="M-90 0 C-110 0 -116 -30 -90 -36 C-90 -66 -50 -76 -30 -56 C-14 -86 40 -84 46 -50 C80 -58 100 -24 80 -6 C96 4 80 10 60 0 Z" fill="#fffdf4" opacity=".95"/>
  <path d="M-80 -4 C-30 8 40 8 84 -6 C72 8 -40 14 -80 -4 Z" fill="#c9d8d8" opacity=".55"/></g>
  <g filter="url(#ink-wob)">${ln('M-62 -26 q12 -16 28 -6 q8 8 -2 14', 2.4, C.ink3, .7)}${ln('M2 -50 q14 -10 28 2 q6 10 -6 14', 2.4, C.ink3, .7)}</g>`
PI.milkyway = () => { const R = rng(8)
  return `<defs><linearGradient id="inkmwg" gradientUnits="userSpaceOnUse" x1="-400" y1="0" x2="400" y2="0"><stop offset="0" stop-color="#fffef6" stop-opacity="0"/><stop offset=".18" stop-color="#fffef6" stop-opacity="1"/><stop offset=".82" stop-color="#fffef6" stop-opacity="1"/><stop offset="1" stop-color="#fffef6" stop-opacity="0"/></linearGradient></defs>
  <g filter="url(#ink-soft)"><path d="M-400 -40 Q0 -140 400 -60 L400 20 Q0 -60 -400 40 Z" fill="url(#inkmwg)" opacity=".42"/><path d="M-360 -26 Q0 -110 360 -44 L360 -6 Q0 -70 -360 18 Z" fill="url(#inkmwg)" opacity=".5"/><path d="M-300 20 Q-100 -20 120 10" stroke="${C.cyanL}" stroke-width="26" opacity=".35" fill="none"/></g>
  <g>${Array.from({ length: 46 }, (_, i) => { const x = -380 + i * 16.5 + R() * 8, y = -34 - Math.sin(i * .17 * Math.PI) * 30 + (R() * 50 - 20); return `<circle cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" r="${(1.4 + R() * 2.4).toFixed(1)}" fill="${i % 4 ? '#fffbe8' : '#fbe08e'}" opacity=".9"/>` }).join('')}</g>` }

// ---------------- 鸟 ----------------
PI.bird = (c = '#e7b455') => wob(`${sh('M-22 -22 C-26 -42 -4 -42 12 -40 C30 -38 32 -14 10 -4 C-8 2 -22 -4 -22 -22 Z', c, 3)}
  ${sh('M-22 -24 L-48 -36 L-40 -16 Z', C.ochre, 2.6)}
  ${sh('M-12 -22 C-2 -36 14 -30 16 -20 C6 -12 -8 -12 -12 -22 Z', C.ochreL, 2.4)}
  <circle cx="18" cy="-36" r="12" fill="${c}"/>${ln('M7 -42 C10 -52 26 -52 30 -40', 2.8)}
  ${sh('M28 -38 L42 -33 L28 -29 Z', C.cinnabar, 2)}<circle cx="21" cy="-39" r="3.3" fill="${C.ink}"/><circle cx="22" cy="-40" r="1" fill="#fff"/>
  <ellipse cx="16" cy="-29" rx="4" ry="2.4" fill="${C.rouge}" opacity=".5"/>${ln('M-2 -4 l-2 8 M6 -4 l0 8', 2.4)}`)
PI.magpie = () => wob(`${sh('M-24 -24 C-48 -24 -66 -32 -88 -50 C-72 -22 -56 -14 -26 -12 Z', '#406887', 2.6)}
  ${sh('M-30 -22 C-30 -48 8 -54 28 -36 C34 -20 10 -4 -14 -8 C-26 -10 -30 -16 -30 -22 Z', '#454851', 3)}
  <path d="M-14 -14 C-4 -4 18 -10 22 -24 C8 -26 -8 -24 -14 -14 Z" fill="#fcf9ee"/>
  ${sh('M-18 -34 C-4 -50 16 -46 22 -34 C6 -32 -6 -28 -18 -34 Z', '#6d93ae', 2.4)}
  <circle cx="26" cy="-42" r="12.5" fill="#454851"/>${ln('M14 -50 C20 -58 36 -52 38 -44', 2.6)}
  ${sh('M36 -44 L50 -40 L36 -36 Z', C.ochreL, 2)}<circle cx="29" cy="-45" r="3" fill="#fff"/><circle cx="29.6" cy="-45" r="1.4" fill="${C.ink}"/>${ln('M-4 -6 l-2 9 M8 -7 l0 9', 2.4)}`)

// ---------------- 树、花草 ----------------
function trunkInk(h = 150, w = 16, c = '#8d6b4c') {
  return `${sh(`M${-w} 0 C${-w + 2} ${-h * .35} ${-w + 6} ${-h * .7} ${-w + 8} ${-h} L${w * .5} ${-h} C${w * .6} ${-h * .7} ${w * .8} ${-h * .35} ${w + 2} 0 Z`, c, 3.4)}
    ${ln(`M${-w * .3} -8 C${-w * .2} ${-h * .3} ${-w * .1} ${-h * .6} ${-w * .1} ${-h * .9}`, 2.2, C.ink, .8)}${ln(`M${w * .45} -20 C${w * .5} ${-h * .3} ${w * .3} ${-h * .5} ${w * .35} ${-h * .8}`, 1.8, C.ink2, .7)}
    ${[.2, .4, .6].map(k => ln(`M${-w * .8} ${-h * k} q6 -5 12 0`, 1.8, C.ink, .6)).join('')}`
}
function leaves(blobs, cols, n, seed, ink = C.ink) {
  const R = rng(seed); let o = ''
  o += `<g filter="url(#ink-soft)">${blobs.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r * .8}" fill="${cols[0]}" opacity=".3"/>`).join('')}</g>`
  for (let i = 0; i < n; i++) {
    const [x, y, r] = blobs[Math.floor(R() * blobs.length)], a = R() * 6.283, d = Math.sqrt(R()) * r
    const px = x + Math.cos(a) * d, py = y + Math.sin(a) * d * .85, k = R()
    const rx = 4 + R() * 6
    o += k < .12 ? `<ellipse cx="${px.toFixed(0)}" cy="${py.toFixed(0)}" rx="${(rx * .6).toFixed(1)}" ry="${(rx * .45).toFixed(1)}" fill="${ink}" opacity=".6"/>`
      : `<ellipse cx="${px.toFixed(0)}" cy="${py.toFixed(0)}" rx="${rx.toFixed(1)}" ry="${(rx * .7).toFixed(1)}" fill="${cols[k < .6 ? 0 : 1]}" opacity="${(.55 + R() * .35).toFixed(2)}" transform="rotate(${(R() * 180).toFixed(0)} ${px.toFixed(0)} ${py.toFixed(0)})"/>`
  }
  return o
}
const BL = [[0, -200, 78], [-66, -152, 54], [66, -160, 56], [4, -246, 50], [-30, -176, 44], [40, -216, 42]]
const LEAF = { spring: ['#e9a3ae', '#f6cfd2'], summer: ['#84a872', '#b4cf98'], autumn: ['#d9954a', '#ebc274'], green: ['#84a872', '#b4cf98'] }
PI.tree = (season = 'summer') => {
  if (season === 'winter') return wob(`${trunkInk(170)}${ln('M0 -120 L-50 -170 M0 -150 L44 -200 M-30 -150 L-62 -150 M24 -180 L60 -176 M-50 -170 L-58 -196 M44 -200 L38 -226', 6, C.ochreD)}
    <g fill="#fff" stroke="${C.ink3}" stroke-width="1.5"><ellipse cx="-48" cy="-174" rx="18" ry="7"/><ellipse cx="44" cy="-204" rx="18" ry="7"/><ellipse cx="0" cy="-172" rx="14" ry="6"/></g>`)
  const cols = LEAF[season] || LEAF.summer
  const br = ln('M-4 -120 C-30 -140 -56 -150 -74 -176 M6 -130 C34 -148 60 -152 82 -178 M0 -150 C-4 -190 -10 -216 -2 -246 M-30 -140 C-40 -170 -46 -190 -60 -206 M30 -146 C44 -180 50 -204 62 -222', 4.2, C.ochreD)
  return wob(`${trunkInk(150)}${br}${leaves(BL, cols, 150, 14)}${season === 'spring' ? leaves(BL, [C.rouge, '#fff'], 22, 15) : ''}`)
}
PI.pine = (snow) => { const R = rng(5)
  const tier = (cx, cy, rx, ry) => { let nd = ''
    for (let i = 0; i < 34; i++) { const a = Math.PI * (.05 + .9 * i / 33), x = cx - Math.cos(a) * rx + (R() * 8 - 4), y = cy + Math.sin(a) * ry * .75; nd += ln(`M${cx + (x - cx) * .15} ${cy - 6} Q${(cx + x) / 2} ${cy - 10} ${x.toFixed(0)} ${y.toFixed(0)}`, 2.4, i % 3 ? '#3f5f48' : C.ink, .78) }
    return `<g filter="url(#ink-soft)"><ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry * .7}" fill="#8aab7a" opacity=".3"/></g>${nd}${snow ? `<g filter="url(#ink-soft)"><ellipse cx="${cx}" cy="${cy - ry * .45}" rx="${rx * .7}" ry="${ry * .3}" fill="#fff"/></g>` : ''}` }
  return wob(`${trunkInk(190, 10, '#8a6a4c')}${ln('M0 -150 C-30 -160 -50 -170 -70 -180 M2 -190 C30 -200 50 -210 62 -226', 5, C.ochreD)}${tier(-8, -282, 62, 30)}${tier(-14, -214, 92, 36)}${tier(0, -140, 118, 40)}`) }
PI.willow = () => { const R = rng(3)
  return wob(`${trunkInk(170, 13, '#8f6c4d')}<g class="anim-sway" data-anim>${[-90, -66, -42, -18, 6, 30, 54, 78].map((x, i) => ln(`M${x / 3} -170 C${x * .8} -150 ${x} -110 ${x * 1.04} ${-30 - i * 8 - R() * 20}`, 3, '#7fa56a', .9)).join('')}
  ${[-60, -20, 30, 70].map(x => ln(`M${x / 3} -170 C${x * .8} -140 ${x * 1.1} -100 ${x * 1.1} -70`, 2, '#b4cd97', .8)).join('')}</g>`) }
function flower5(x, y, r, c, center = C.yellow) {
  return `<g transform="translate(${x} ${y})">${[0, 72, 144, 216, 288].map(a => `<circle cx="0" cy="${-r * .8}" r="${r * .66}" fill="${c}" stroke="${C.ink}" stroke-width="1.6" transform="rotate(${a})"/>`).join('')}<circle r="${r * .4}" fill="${center}"/></g>`
}
PI.plum = (c) => wob(`${ln('M0 0 C-10 -60 10 -100 -20 -160 M-8 -90 C30 -110 50 -140 70 -150 M-16 -140 C-50 -160 -70 -180 -80 -210', 9, C.ochreD)}
  ${[[-20, -160], [70, -150], [-80, -210], [30, -120], [-50, -175], [10, -100], [50, -140]].map(([x, y]) => flower5(x, y, 13, c === '#e0475b' || !c ? C.rouge : C.yellowL, C.yellow)).join('')}`)
PI.grass = () => wob(`${[[-30, -60, -26], [-8, -72, 4], [14, -50, 28], [-18, -40, -34], [30, -36, 40]].map(([x, h, k]) => ln(`M${x} 0 Q${x + k * .3} ${h * .5} ${x + k} ${h}`, 5.5, C.green)).join('')}`)
PI.flowers = () => wob(`${PI.grass()}${[[-22, -64, 12, C.rougeL], [10, -80, 11, C.yellowL], [34, -54, 11, '#e3e0f0']].map(([x, y, r, c]) => `${ln(`M${x} ${y} Q${x - 6} ${y / 2} ${x * .5} 0`, 3, C.green)}${flower5(x, y, r, c)}`).join('')}`)

// ---------------- 房子、器物 ----------------
const DAI = '#4d535a'
PI.house = (snow) => wob(`${sh('M-118 -124 H118 V0 H-118 Z', '#fcf8ee', 3.2)}
  ${sh('M-82 -196 H82 V-124 H-82 Z', '#fcf8ee', 3)}
  <path d="M-110 -190 Q-92 -194 -76 -230 L76 -230 Q92 -194 110 -190 Q96 -184 84 -186 L-84 -186 Q-96 -184 -110 -190 Z" fill="${DAI}" opacity=".85"/>${ln('M-110 -190 Q-92 -194 -76 -230 L76 -230 Q92 -194 110 -190', 3.6)}${ln('M-98 -187 Q0 -178 98 -187', 3, C.ink)}
  ${[-60, -36, -12, 12, 36, 60].map(x => ln(`M${x} -226 L${x * 1.14} -192`, 1.8, '#d5d0c6', .75)).join('')}${ln('M-70 -230 L70 -230', 5)}
  <path d="M-164 -108 Q-132 -108 -108 -142 L108 -142 Q132 -108 164 -108 Q142 -96 124 -100 L-124 -100 Q-142 -96 -164 -108 Z" fill="${DAI}" opacity=".85"/>${ln('M-164 -108 Q-132 -108 -108 -142 L108 -142 Q132 -108 164 -108', 3.6)}${ln('M-150 -104 Q0 -92 150 -104', 3, C.ink)}
  ${[-96, -70, -44, -18, 18, 44, 70, 96].map(x => ln(`M${x} -140 L${x * 1.1} -106`, 1.8, '#d5d0c6', .75)).join('')}
  ${sh('M-26 -88 H26 V0 H-26 Z', '#b0724a', 3)}${ln('M0 -88 V0', 2, C.ink, .6)}${dot(-8, -44, 3.4, C.ochreD)}${dot(8, -44, 3.4, C.ochreD)}
  ${sh('M-34 -96 H34 V-88 H-34 Z', C.cinnabar, 2.6)}
  ${[[-96], [56]].map(([x]) => `<rect x="${x}" y="-100" width="40" height="36" fill="#e9dcb8" fill-opacity=".7" stroke="${C.ink}" stroke-width="2.6"/>${ln(`M${x} -82 H${x + 40} M${x + 20} -100 V-64`, 2.2)}`).join('')}
  ${ln('M-118 -124 V0 M118 -124 V0', 3.4)}${snow ? `<g filter="url(#ink-soft)" fill="#fff"><path d="M-150 -134 Q-110 -150 -100 -146 L100 -146 Q110 -150 150 -134 Q100 -136 0 -138 Q-100 -136 -150 -134 Z"/><path d="M-70 -236 H70 Q40 -246 0 -246 Q-40 -246 -70 -236 Z"/></g>` : ''}`)
PI.lantern = () => wob(`${ln('M0 -150 V-124', 3)}${sh('M-16 -128 H16 V-118 H-16 Z', C.yellow, 2.6)}
  <g class="glow">${sh('M0 -124 C-44 -124 -46 -58 0 -54 C46 -58 44 -124 0 -124 Z', C.cinnabar, 3.2)}
  ${ln('M0 -124 C-20 -112 -20 -66 0 -54 M0 -124 C20 -112 20 -66 0 -54', 2, '#f2a56a', .9)}<ellipse cx="-14" cy="-102" rx="6" ry="14" fill="#f6c0a0" opacity=".5"/></g>
  ${sh('M-16 -56 H16 V-46 H-16 Z', C.yellow, 2.6)}${ln('M-7 -46 L-9 -14 M0 -46 L0 -10 M7 -46 L9 -14', 2.6, C.cinnabar)}${dot(0, -8, 4, C.yellow)}`)
PI.couplet = (arg) => {
  const strip = (x, words) => `${sh(`M${x - 22} -238 H${x + 22} V-2 H${x - 22} Z`, '#d4493c', 3)}${ln(`M${x - 17} -233 H${x + 17} V-7 H${x - 17} Z`, 1.6, C.yellow, .85)}${[...words].map((w, i) => `<text x="${x}" y="${-198 + i * 45}" font-size="32" ${KAI} text-anchor="middle" fill="${C.ink}" font-weight="700">${w}</text>`).join('')}`
  if (arg === 'single') return wob(strip(0, '春到百花开'))
  return wob(`${strip(-58, '福来四季安')}${strip(58, '春到百花开')}${sh('M-66 -296 H66 V-252 H-66 Z', '#d4493c', 3)}${ln('M-61 -291 H61 V-257 H-61 Z', 1.6, C.yellow, .85)}<text x="0" y="-264" font-size="27" ${KAI} text-anchor="middle" fill="${C.ink}" font-weight="700">万象更新</text>`)
}
PI.larou = () => {
  const slab = (x, len, k) => { const w = 24, t = -128, b = t + len
    const rag = `M${x - w} ${t} L${x + w} ${t + 3} L${x + w + 4} ${t + len * .5} L${x + w - 3} ${b - 6} L${x + w * .4} ${b + 4} L${x - w * .2} ${b - 3} L${x - w * .7} ${b + 5} L${x - w - 2} ${b - 8} L${x - w + 3} ${t + len * .5} Z`
    return `${ln(`M${x} -170 V${t - 8}`, 2.6, C.ink2)}<path d="M${x - 5} ${t - 8} a5 5 0 1 1 10 0 a5 5 0 1 1 -10 0" fill="none" stroke="${C.ink}" stroke-width="2.2"/>
    ${sh(rag, k ? '#9a3f34' : '#a8503c', 3.4)}
    ${[.28, .5, .72].map(f => `<path d="M${x - w + 4} ${t + len * f} q${w * .5} ${6 + k * 3} ${w} -3 q${w * .5} -8 ${w - 4} ${3 - k * 4} l-1 8 q-${w * .5} 6 -${w} 3 q-${w * .5} -5 -${w - 4} 4 Z" fill="#f7e8cb" opacity=".92"/>`).join('')}
    ${dot(x, t + 12, 3.4, '#f0d8b0')}` }
  return wob(`${ln('M-124 -170 L124 -170', 8, C.ochreD)}${ln('M-60 -170 q-4 -22 14 -22 q14 2 8 16', 3.4, C.ink)}${ln('M60 -170 q-4 -22 14 -22 q14 2 8 16', 3.4, C.ink)}${slab(-56, 92, 0)}${slab(10, 118, 1)}${slab(76, 84, 0)}`) }
PI.bowl = () => wob(`${sh('M-90 -70 L90 -70 Q84 -10 30 -2 L30 0 L-30 0 L-30 -2 Q-84 -10 -90 -70 Z', '#fbf8ee', 3)}
  ${ln('M-78 -50 q20 -16 39 0 q20 16 39 0 q20 -16 39 0 q20 16 39 0', 5, C.cyan)}${ln('M-30 -4 H30', 4, C.cyan)}`)
PI.labazhou = () => wob(`${PI.bowl()}${sh('M-88 -70 Q0 -90 88 -70 Q0 -52 -88 -70 Z', '#cf9a78', 2.6)}
  ${[[-50, -72, '#e8c45a'], [-20, -76, '#7a4a3a'], [10, -70, '#f6ecd8'], [40, -74, C.cinnabar], [-34, -66, '#8aa86a'], [26, -66, '#e8c45a'], [60, -70, '#7a4a3a'], [0, -78, '#d9a066']].map(([x, y, c]) => dot(x, y, 6.5, c)).join('')}
  ${ln('M-30 -96 q-10 -16 4 -28 q12 -12 -2 -26', 3, C.ink3, .7)}${ln('M10 -100 q-10 -16 4 -30 q12 -14 -2 -28', 3, C.ink3, .7)}${ln('M48 -96 q-10 -14 3 -26', 3, C.ink3, .7)}`)
PI.bridge = () => wob(`${sh('M-212 0 Q0 -132 212 0 L188 0 Q0 -98 -188 0 Z', '#ddd5c4', 3.2)}
  ${Array.from({ length: 13 }, (_, i) => { const t = (i + .5) / 13, x = -200 + 400 * t, y = -4 * 33 * t * (1 - t) * 1; return ln(`M${x.toFixed(0)} ${(y - 2).toFixed(0)} l${(.0).toFixed(0)} ${6}`, 2, C.ink2, .6) }).join('')}
  ${ln('M-200 -14 Q0 -138 200 -14', 4.5)}${[-150, -100, -50, 0, 50, 100, 150].map(x => { const t = (x + 200) / 400, y = -14 - 4 * 62 * t * (1 - t); return ln(`M${x} ${y.toFixed(0)} V${(y + 18).toFixed(0)}`, 3, C.ink2, .85) }).join('')}`)

// ---------------- 牛、人 ----------------
PI.cow = () => wob(`${[-62, -38, 42, 64].map((x, i) => sh(`M${x - 8} -50 H${x + 8} V-6 Q${x} 2 ${x - 8} -6 Z`, i % 2 ? '#b98a58' : '#c79a68', 2.8)).join('')}
  ${sh('M-82 -76 C-84 -118 -30 -122 10 -116 C60 -114 84 -100 78 -66 C70 -38 20 -30 -30 -34 C-66 -36 -80 -50 -82 -76 Z', '#c99d6a', 3.2)}
  ${sh('M-30 -104 C-14 -116 8 -112 14 -98 C0 -88 -20 -88 -30 -104 Z', '#a8764a', 0.01)}${sh('M30 -78 C44 -86 62 -80 60 -66 C48 -58 34 -62 30 -78 Z', '#a8764a', 0.01)}
  ${ln('M-82 -76 C-100 -90 -98 -64 -92 -52', 4, '#a8764a')}${dot(-92, -48, 6, C.ink2)}
  ${sh('M60 -100 C86 -118 118 -104 116 -80 C112 -62 76 -62 62 -76 Z', '#d0a574', 3)}${ln('M78 -112 q-10 -18 -24 -14 M104 -108 q12 -18 26 -14', 4.4, '#efe3c8')}
  ${sh('M102 -90 C118 -92 124 -74 112 -68 C98 -66 94 -80 102 -90 Z', '#f0c6b4', 2.4)}${dot(106, -78, 2.4, C.ink)}${dot(112, -78, 2.4, C.ink)}<circle cx="88" cy="-96" r="3.6" fill="${C.ink}"/>${ln('M62 -98 q-6 -12 -14 -10', 3, '#a8764a')}`)
PI.ox = PI.cow

// ---------------- 人（照 团团/圆圆 的画法：灰墨发、细暖棕线、小而低的眼、水彩腮红） ----------------
const L = '#6a4c3e', HR = '#8f8a83', SKIN = '#fdeedd'
const bl = (d, w = 2, c = L, o = 1) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" opacity="${o}"/>`
const bs = (d, fill, w = 1.8) => `<path d="${d}" fill="${fill}"/>${bl(d, w)}`
// 小圆手：圆手掌 + 一个拇指鼓包，叠在袖口上
const hand = (x, y, skin, r = 7, rot = 0) => `<g transform="translate(${x} ${y}) rotate(${rot})"><ellipse rx="${r}" ry="${r * .88}" fill="${skin}" stroke="${L}" stroke-width="1.5"/><ellipse cx="${-r * .1}" cy="${-r * .85}" rx="${r * .38}" ry="${r * .5}" fill="${skin}" stroke="${L}" stroke-width="1.3"/><ellipse rx="${r * .78}" ry="${r * .62}" fill="${skin}"/></g>`
const tube = (d, col, w) => `<path d="${d}" fill="none" stroke="${L}" stroke-width="${w + 3.4}" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="${col}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`
// 一条胳膊：肩 -> 肘 -> 手。宽袖 + 袖口镶边；rolled 时袖子卷到肘，露出小臂
function arm(sx, sy, [ex, ey, hx, hy], col, skin, { sw = 15, cuff = null, rolled = false, fist = false } = {}) {
  const ang = Math.atan2(hy - ey, hx - ex) * 180 / Math.PI
  const ux = Math.cos(ang * Math.PI / 180), uy = Math.sin(ang * Math.PI / 180)
  let s = ''
  if (rolled) s += `${tube(`M${ex} ${ey} L${hx} ${hy}`, skin, 9)}${tube(`M${sx} ${sy} L${ex} ${ey}`, col, sw)}`
  else s += tube(`M${sx} ${sy} Q${ex} ${ey} ${hx} ${hy}`, col, sw)
  if (cuff && !rolled) s += tube(`M${hx - ux * 11} ${hy - uy * 11} L${hx - ux * 3} ${hy - uy * 3}`, cuff, sw + 1)
  return { sleeve: s, hand: hand(hx + ux * 3, hy + uy * 3, skin, fist ? 6.4 : 7, ang) }
}
const FEET = [[-14, -3, 0], [15, -4, -10]]
function person({ skin = SKIN, robe = C.cyan, skirt = null, top = null, pants = '#8d97a2', sash = '#f0cf80', collar = '#fffaf0', cuff = null, h = 1, hair = HR,
  hairdo = 'knot', hat = null, beard = false, rolled = false, eyes = 'dot', brows = null, mouth = 'smile', face = [1, 1], hs = 1, bw = 1, stoop = 0, tilt = 0, wy = -66, flare = 38, sw = 15,
  aL = [-50, -78, -46, -56], aR = [50, -78, 46, -56], fistL = false, fistR = false, blush = [.8, 1, 0], feet = FEET, legs = null, prop = '', front = '', back = '', wrinkle = false } = {}) {
  const body = top || robe
  const shoe = ([x, y, r]) => `<g transform="rotate(${r} ${x} ${y})">${bs(`M${x - 11} ${y} Q${x} ${y - 8} ${x + 11} ${y} Q${x + 10} ${y + 7} ${x} ${y + 7} Q${x - 11} ${y + 7} ${x - 11} ${y} Z`, '#6b5446', 1.5)}</g>`
  const leg = ([x, y], i) => { const hx = i ? 9 : -9; return tube(`M${hx} -44 L${x} ${y - 4}`, rolled ? skin : pants, 10) + (rolled ? tube(`M${hx} -44 L${hx * 1.2 + (x - hx) * .3} ${-44 + (y + 40) * .3}`, pants, 11) : '') }
  const lower = legs !== null ? legs : skirt
    ? `${bs(`M-36 ${wy + 2} L-50 -8 Q0 5 50 -8 L36 ${wy + 2} Z`, skirt, 1.8)}${bl(`M-18 ${wy + 20} L-24 -6 M0 ${wy + 20} L0 -2 M18 ${wy + 20} L24 -6`, 1.2, L, .35)}${feet.map(shoe).join('')}`
    : `${feet.map(leg).join('')}${feet.map(shoe).join('')}`
  const hemY = skirt ? wy + 4 : -38
  const torso = `${bs(`M-30 -98 Q0 -108 30 -98 L${flare * .9} ${wy} L${flare} ${hemY} Q0 ${hemY + 12} ${-flare} ${hemY} L${-flare * .9} ${wy} Z`, body, 1.8)}
    ${bs('M-11 -103 L3 -76 L14 -103 Q2 -108 -11 -103 Z', collar, 1.4)}${bl('M-13 -102 L5 -72', 1.5)}
    ${bl(`M${-flare - 2} ${wy + 2} Q0 ${wy + 9} ${flare + 2} ${wy + 2}`, 8.5, sash, .98)}${bl(`M${-flare - 2} ${wy + 2} Q0 ${wy + 9} ${flare + 2} ${wy + 2}`, 1, L, .35)}${bl(`M6 ${wy + 6} q8 6 4 16 M6 ${wy + 6} q-3 10 -9 14`, 1.8, sash)}`
  const a1 = arm(-27, -94, aL, body, skin, { sw, cuff, rolled, fist: fistL }), a2 = arm(27, -94, aR, body, skin, { sw, cuff, rolled, fist: fistR })
  // ---- 头：和团团同一个头型，按 face 拉宽/拉长 ----
  const cy = -132, [kx, ky] = face, K = .86
  const HEADP = 'M44 90 C42 54 70 38 100 38 C130 38 158 54 156 90 C156 118 130 136 100 136 C70 136 44 118 44 90 Z'
  const CAP = 'M43 92 C36 50 66 34 100 34 C134 34 164 50 157 92 C152 74 142 66 128 62 C118 70 106 64 100 60 C92 66 80 70 72 62 C58 66 48 76 43 92 Z'
  const hl = `<g filter="url(#ink-soft)"><path d="M52 70 C60 50 84 44 100 44 C84 56 70 62 52 70 Z" fill="#4a4743" opacity=".35"/></g>`
  const tie = (x, y) => `<rect x="${x - 7}" y="${y}" width="14" height="6" rx="3" fill="${C.cinnabar}" stroke="${L}" stroke-width="1.2"/>`
  const bun = (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${hair}" stroke="${L}" stroke-width="1.5"/>`
  const UP = {
    knot: `${bun(100, 30, 13)}${tie(100, 38)}`,
    bun: `${bun(100, 26, 19)}<g filter="url(#ink-soft)"><circle cx="94" cy="30" r="9" fill="#fff" opacity=".4"/></g>${bl('M112 18 L134 6', 2.4, '#c9a25a')}<circle cx="134" cy="6" r="3.4" fill="${C.cinnabar}"/>`,
    buns: `${bun(54, 40, 17)}${bun(146, 40, 17)}${tie(60, 52)}${tie(140, 52)}`,
    topbuns: `${bun(66, 26, 15)}${bun(134, 26, 15)}<circle cx="100" cy="36" r="8" fill="${C.cinnabar}" stroke="${L}" stroke-width="1.2"/>${bl('M100 28 L100 18', 1.4)}`,
    loops: `${bun(100, 28, 14)}${tie(100, 36)}<path d="M50 70 C28 66 28 98 46 102 C48 90 50 80 50 70 Z" fill="${hair}" stroke="${L}" stroke-width="1.4"/><path d="M150 70 C172 66 172 98 154 102 C152 90 150 80 150 70 Z" fill="${hair}" stroke="${L}" stroke-width="1.4"/>`,
    tufts: `<ellipse cx="42" cy="86" rx="10" ry="13" fill="#f4f1ea" stroke="${L}" stroke-width="1.3"/><ellipse cx="158" cy="86" rx="10" ry="13" fill="#f4f1ea" stroke="${L}" stroke-width="1.3"/>`,
    none: '',
  }[hairdo] || ''
  const showCap = !['tufts'].includes(hairdo)
  const E = {
    dot: `<circle cx="76" cy="105" r="3.8" fill="#3a2a22"/><circle cx="124" cy="105" r="3.8" fill="#3a2a22"/><circle cx="77.2" cy="103.6" r="1.2" fill="#fff"/><circle cx="125.2" cy="103.6" r="1.2" fill="#fff"/>`,
    wide: `<circle cx="75" cy="105" r="4.8" fill="#3a2a22"/><circle cx="125" cy="105" r="4.8" fill="#3a2a22"/><circle cx="76.6" cy="103.2" r="1.6" fill="#fff"/><circle cx="126.6" cy="103.2" r="1.6" fill="#fff"/>`,
    smile: bl('M67 107 Q76 98 85 107 M115 107 Q124 98 133 107', 2.5, '#3a2a22'),
    sleepy: bl('M67 103 Q76 110 85 103 M115 103 Q124 110 133 103', 2.2, '#3a2a22') + bl('M68 98 Q76 94 84 98 M116 98 Q124 94 132 98', 1, L, .5),
    tiny: `<ellipse cx="75" cy="106" rx="3" ry="3.4" fill="#3a2a22"/><ellipse cx="125" cy="106" rx="3" ry="3.4" fill="#3a2a22"/>`,
  }[eyes]
  const bw0 = brows === 'white' ? bl('M62 92 Q74 82 88 92 M112 92 Q126 82 138 92', 5.5, '#f6f3ec') + bl('M62 92 Q74 82 88 92 M112 92 Q126 82 138 92', 1, L, .5) : brows === 'thin' ? bl('M66 94 Q76 89 86 93 M114 93 Q124 89 134 94', 1.7, hair, .9) : brows === 'thick' ? bl('M64 94 Q76 87 88 93 M112 93 Q124 87 136 94', 3.2, '#5a4a40', .85) : ''
  const M = { smile: bl('M94 120 Q100 126 106 120', 2, '#9a4a3a'), small: bl('M95 120 Q100 123 105 120', 2, '#9a4a3a'), laugh: `<path d="M91 117 Q100 134 109 117 Z" fill="#b0483a" stroke="${L}" stroke-width="1.3"/>`, o: `<ellipse cx="100" cy="121" rx="4" ry="4.6" fill="#b0483a"/>` }[mouth]
  const beardSvg = beard ? `<path d="M70 114 Q72 150 100 162 Q128 150 130 114 Q124 128 112 124 Q100 128 88 124 Q76 128 70 114 Z" fill="#f8f5ee" stroke="${L}" stroke-width="1.4"/>${bl('M88 142 Q100 150 112 142 M92 132 Q100 138 108 132', 1, L, .35)}` : ''
  const wr = wrinkle ? bl('M70 78 Q100 70 130 78 M76 84 Q100 78 124 84 M46 106 l8 2 M154 106 l-8 2 M48 112 l7 1 M152 112 l-7 1', 1.2, L, .5) : ''
  const HATS = {
    straw: `<path d="M12 70 Q100 -26 188 70 Q100 82 12 70 Z" fill="#cfae6c" stroke="${L}" stroke-width="1.8"/><path d="M12 70 Q100 82 188 70 Q100 90 12 70 Z" fill="#a98448" stroke="${L}" stroke-width="1.5"/>${bl('M100 6 L38 66 M100 6 L66 74 M100 6 L100 78 M100 6 L134 74 M100 6 L162 66', 1.1, '#6a4c3e', .5)}${bl('M30 62 Q100 72 170 62', 3.4, '#b5473a', .85)}${bl('M146 66 Q152 90 150 108', 2.2, '#b5473a')}`,
    brim: `${bun(100, 20, 12)}<path d="M20 74 Q30 30 100 30 Q170 30 180 74 Q100 64 20 74 Z" fill="#ead29a" stroke="${L}" stroke-width="1.8"/><path d="M20 74 Q100 90 180 74 Q100 72 20 74 Z" fill="#c8a768" stroke="${L}" stroke-width="1.5"/>${bl('M44 66 Q100 58 156 66 M64 48 Q100 42 136 48', 1.1, '#a98448', .7)}`,
    fu: `<path d="M46 96 C26 106 28 150 48 154 C62 140 58 112 56 94 Z" fill="#7d7873" stroke="${L}" stroke-width="1.5"/><path d="M154 96 C174 106 172 150 152 154 C138 140 142 112 144 94 Z" fill="#7d7873" stroke="${L}" stroke-width="1.5"/><path d="M42 82 C34 40 58 6 98 4 C138 8 164 40 158 82 C150 70 130 62 100 62 C70 62 50 70 42 82 Z" fill="#8a8580" stroke="${L}" stroke-width="1.8"/><g filter="url(#ink-soft)"><path d="M54 66 C54 36 70 16 96 12 C78 30 70 48 74 66 Z" fill="#4a4743" opacity=".4"/></g>${bl('M44 78 C70 70 130 70 156 78', 3, '#5e5a56')}`,
    cap: `${bun(100, 26, 11)}<path d="M50 70 C48 34 76 24 100 24 C124 24 152 34 150 70 Q100 58 50 70 Z" fill="#4a4540" stroke="${L}" stroke-width="1.8"/><g filter="url(#ink-soft)"><path d="M62 52 C70 36 86 32 96 32 C84 42 76 50 62 56 Z" fill="#8a847c" opacity=".5"/></g>${bl('M52 66 Q100 54 148 66', 2.2, '#7a3a30')}`,
  }
  const head = `<g transform="translate(0 ${cy}) scale(${K * kx} ${K * ky}) translate(-100 -90)">
    ${UP}<path d="${HEADP}" fill="${skin}"/>${bl(HEADP, 1.8 / K)}
    ${showCap && hat !== 'straw' && hat !== 'brim' && hat !== 'fu' ? `<path d="${CAP}" fill="${hair}" stroke="${L}" stroke-width="1.5"/>${hl}` : ''}
    ${bw0}<g class="eyes">${E}</g>${wr}
    <ellipse cx="${62 + blush[2] * 3}" cy="116" rx="${16 * blush[1]}" ry="${9.4 * blush[1]}" fill="url(#ink-blush)" opacity="${blush[0]}" transform="rotate(-8 60 116)"/><ellipse cx="${140 + blush[2] * 2}" cy="117" rx="${14 * blush[1]}" ry="${8.4 * blush[1]}" fill="url(#ink-blush)" opacity="${(blush[0] * .85).toFixed(2)}" transform="rotate(8 140 117)"/>
    ${beardSvg}${M}${hat ? HATS[hat] : ''}</g>`
  return `<g transform="scale(${h})"><ellipse cx="0" cy="3" rx="46" ry="6" fill="${C.ink2}" opacity=".12"/>${back}${lower}
    <g transform="rotate(${stoop} 0 -10)"><g transform="scale(${bw} 1)">${torso}</g>${front}${a1.sleeve}${a2.sleeve}${prop}${a1.hand}${a2.hand}
    <g transform="rotate(${-4 + stoop * .5 + tilt} 0 -96) translate(0 -96) scale(${hs}) translate(0 96)">${head}</g></g></g>`
}
const W = o => wob(person(o))
const motion = (d) => bl(d, 1.8, C.ink3, .6)
const shine = (x, y) => `<path d="M${x} ${y} l4 -9 l4 9 l-4 9 Z" fill="#fff6c8" opacity=".9"/>`
PI.boy = () => W({ blush: [.95, 1.1, -1], robe: '#5b87bb', h: .8, hairdo: 'knot', eyes: 'wide', mouth: 'laugh', hs: 1.12, bw: .92, stoop: -3, aL: [-56, -104, -56, -134], aR: [56, -104, 56, -134], feet: [[-14, -10, -15], [15, -4, 8]], front: motion('M-30 -4 q-10 2 -16 8 M34 -2 q10 2 14 8') })
PI.kid = PI.boy
PI.girl = () => W({ blush: [1, 1.15, 0], robe: '#df6a5e', h: .8, hairdo: 'buns', face: [1.04, .98], eyes: 'smile', mouth: 'o', hs: 1.1, bw: .9, stoop: 4, tilt: 6, aL: [-54, -82, -62, -64], aR: [58, -100, 62, -128], feet: [[-14, -12, -18], [16, -3, 6]] })
// 男人：照 07（红袍戏装）的姿势：一条手臂向前伸出、一手叉在腰带上；黑色小帽 + 圆领袍 + 白袖口
PI.man = c => W({ blush: [.4, .9, 1], robe: c || '#86a276', cuff: '#fffaf0', hairdo: 'none', hat: 'cap', face: [.96, 1.02], eyes: 'tiny', brows: 'thick', mouth: 'small', bw: 1.05, flare: 40, stoop: 2, tilt: 4,
  aL: [-56, -84, -36, -62], aR: [58, -96, 90, -94], fistL: true, feet: [[-20, -2, 0], [24, -8, -16]], sash: '#b5473a', collar: '#fffaf0' })
// 女人：揣着袖子的妇人，侧边两个发环，围裙
const housewife = c => W({ blush: [.65, 1, 0], robe: c || '#e29aa8', skirt: c || '#e29aa8', top: '#f8dcdc', hairdo: 'loops', face: [.98, 1.04], eyes: 'dot', brows: 'thin', mouth: 'smile', bw: .92, stoop: -3, tilt: -5, wy: -70, sash: '#f6ecd8', sw: 17,
  aL: [-44, -76, -10, -64], aR: [44, -76, 12, -62], feet: [[-14, -3, 0], [16, -9, -20]], cuff: '#fffaf0',
  front: `<path d="M-18 -66 Q0 -62 18 -66 L22 -14 Q0 -6 -22 -14 Z" fill="#f6ecd8" stroke="${L}" stroke-width="1.4" opacity=".96"/>${bl('M-12 -50 H12', 1, '#c9a25a', .6)}` })
PI.woman = c => c ? housewife(c) : PI.weaver()
// 老爷爷：秃头，两边白发，白眉白胡子，驼背，双手拄着弯拐杖
PI.oldman = c => W({ blush: [.25, .9, 0], robe: c || '#b08f66', hair: '#e4e1da', beard: true, hairdo: 'tufts', face: [.96, 1.08], eyes: 'sleepy', brows: 'white', mouth: 'smile', wrinkle: true, stoop: 9, hs: .98, tilt: 4, sash: '#7a5a3e', flare: 36,
  aL: [-40, -74, -22, -64], aR: [52, -84, 54, -100], feet: [[-14, -3, 0], [12, -3, 0]], fistR: true,
  prop: `${bl('M50 0 L52 -98 Q52 -118 68 -112 Q76 -108 72 -100', 4.4, '#8a6a46')}` })
// 老奶奶：灰白发髻 + 木簪，皱纹笑眼，胳膊挎着竹篮
PI.oldwoman = c => W({ blush: [.4, 1.05, -1], robe: c || '#a691b8', skirt: c || '#a691b8', top: '#cfc3dc', hair: '#cfccc6', hairdo: 'bun', face: [1.02, 1], eyes: 'smile', mouth: 'smile', wrinkle: true, stoop: 5, hs: 1.0, bw: 1.08, tilt: -4, wy: -68, sash: '#e3d6b0',
  aL: [-64, -80, -58, -74], aR: [42, -78, 14, -64], feet: [[-14, -3, 0], [16, -3, 0]],
  prop: `${bl('M-72 -76 Q-60 -108 -46 -76', 3, '#a8783e')}${bs('M-84 -72 H-36 Q-40 -34 -60 -32 Q-80 -34 -84 -72 Z', '#d2a867', 1.8)}${bl('M-80 -60 H-40 M-78 -50 H-42', 1.3, '#8a5a36', .7)}${bl('M-72 -72 L-68 -40 M-60 -72 V-34 M-48 -72 L-52 -40', 1.1, '#8a5a36', .5)}<g fill="#7fae6a"><ellipse cx="-70" cy="-76" rx="8" ry="4.4"/><ellipse cx="-52" cy="-78" rx="8" ry="4.4"/><ellipse cx="-60" cy="-80" rx="6" ry="4"/></g>` })
// 农夫：斗笠，卷袖卷裤腿，一手扛锄头（双手握柄）一手叉腰
PI.farmer = () => W({ blush: [.75, 1.1, 1], robe: '#93a77e', rolled: true, hairdo: 'none', hat: 'straw', face: [1.06, .94], eyes: 'wide', brows: 'thin', mouth: 'laugh', bw: 1.16, stoop: 4, tilt: 3, sash: '#8a6a46', sw: 16, flare: 40,
  aL: [-58, -84, -34, -62], aR: [64, -86, 62, -112], fistL: true, fistR: true, feet: [[-24, -12, -14], [22, -3, 6]], pants: '#7d8aa0',
  prop: `${bl('M54 -58 L84 -178', 4.4, '#8a6a46')}${bs('M82 -178 L112 -190 L110 -171 L84 -162 Z', '#8d97a2', 1.6)}${bl('M96 -186 l4 12', 1, '#fff', .6)}` })
// 书生：灰色幞头（两条软脚垂在耳边），白袍蓝领，双手捧一本书
PI.scholar = () => W({ blush: [.18, .8, 0], robe: '#f2efe6', collar: '#6f8fb4', sash: '#4f6f95', hairdo: 'none', hat: 'fu', face: [.92, 1.06], eyes: 'dot', brows: 'thin', mouth: 'small', bw: .9, tilt: 6, stoop: 2, flare: 38, sw: 17, cuff: '#6f8fb4', skirt: '#f2efe6', wy: -66,
  aL: [-48, -76, -16, -70], aR: [48, -78, 18, -74], feet: [[-12, -3, 0], [16, -6, -8]],
  prop: `<g transform="rotate(-6 0 -84)">${bs('M-24 -96 L0 -90 L24 -96 L24 -68 L0 -62 L-24 -68 Z', '#fbf5e6', 1.6)}${bl('M0 -90 V-62 M-18 -88 L-6 -84 M-18 -81 L-6 -77 M6 -84 L18 -88 M6 -77 L18 -81', 1.1, '#8a7a66')}</g>` })
// 织女：粉襦裙（短襦 + 高腰长裙，腰线在胸下）+ 披帛从双肩垂到身前 + 头顶双髻 + 手握纺锤
PI.weaver = c => W({ blush: [1, 1.1, 0], robe: '#f0a9b5', top: '#f7cbd2', skirt: c || '#e87d93', hairdo: 'topbuns', face: [.98, 1], eyes: 'smile', brows: 'thin', mouth: 'smile', bw: .9, stoop: -3, tilt: -6, wy: -78, sash: '#f6ecd8', flare: 33, sw: 16, cuff: '#fffaf0',
  aL: [-52, -84, -34, -66], aR: [56, -100, 62, -118], feet: [[-14, -3, 0], [16, -9, -20]],
  front: `${bl('M-24 -98 C-40 -74 -34 -46 -40 -18', 9, '#bfe3d6', .95)}${bl('M24 -98 C42 -78 36 -50 44 -20', 9, '#bfe3d6', .95)}${bl('M-24 -98 C-40 -74 -34 -46 -40 -18', .9, L, .35)}`,
  prop: `${bl('M62 -66 L68 -150', 3, '#8a6a46')}<ellipse cx="65" cy="-96" rx="11" ry="6" fill="#f6e6dc" stroke="${L}" stroke-width="1.5"/>${bl('M56 -96 H74', 1, C.rouge, .7)}${bl('M68 -150 Q40 -150 -34 -68', 1, C.ink3, .7)}${shine(80, -138)}` })
// 牛郎：骑牛。圆顶草帽 + 发髻 + 短褐，一手举鞭、一手握缰；岔开的双腿垂在牛背一侧
const SEATL = `${tube('M-10 -34 Q-40 -30 -44 -4 L-42 16', '#c9b48a', 11)}${tube('M10 -34 Q40 -30 46 -6 L44 16', '#c9b48a', 11)}${bs('M-54 16 Q-42 8 -30 16 Q-32 26 -42 26 Q-52 26 -54 16 Z', '#6b5446', 1.5)}${bs('M34 16 Q46 8 58 16 Q56 26 46 26 Q36 26 34 16 Z', '#6b5446', 1.5)}`
PI.cowherd = () => `${PI.cow()}<g transform="translate(-10 -84)">${W({ robe: '#8fa7b5', top: '#8fa7b5', h: 1, blush: [.8, 1.1, 0], rolled: true, hairdo: 'none', hat: 'brim', face: [1, 1], eyes: 'dot', brows: 'thin', mouth: 'laugh', tilt: -4, stoop: -4, legs: SEATL, sash: '#c0453a', sw: 15, flare: 36,
  aL: [-46, -76, -28, -56], aR: [54, -92, 64, -112], fistL: true, fistR: true,
  prop: `${bl('M64 -112 Q98 -146 82 -178', 2.6, '#8a6a46')}${bl('M82 -178 q12 -2 16 9 M82 -178 q-12 -4 -6 -16', 1.8, '#8a6a46')}${bl('M-28 -56 Q40 -30 104 -14', 1.4, '#c0453a', .9)}` })}</g>`
export { W, person, SEATL }
