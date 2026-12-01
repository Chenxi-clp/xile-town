// 国风零件（第 3 批）：和 parts.js 同一套画法，往同一张表 PI 里加。
import { PI, W, person } from './parts.js'
import { C, ln, sh, dot, wob, soft, rng, uid } from './theme.js'

const KAI = 'font-family="XileKai,STKaiti,KaiTi,serif"'
const WD = '#c4955e', WDL = '#e2bd8c'
const L = '#6a4c3e'
const bl = (d, w = 2, c = L, o = 1) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" opacity="${o}"/>`
const grain = (d, o = .35) => ln(d, 1.6, C.ochreD, o)
const mist = (cx, cy, rx, ry, c = C.ink2, o = .15) => `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="${c}" opacity="${o}"/>`

// ---------------- 家具、文房 ----------------
PI.table = () => wob(`${mist(0, 2, 170, 6)}
  ${sh('M-160 -74 L-146 -74 L-148 -2 L-160 -2 Z', WD, 2.8)}${sh('M146 -74 L160 -74 L160 -2 L148 -2 Z', WD, 2.8)}
  ${ln('M-146 -58 Q0 -52 146 -58', 2.4, C.ochreD, .7)}
  ${sh('M-180 -90 Q0 -97 180 -90 L176 -72 Q0 -66 -176 -72 Z', WDL, 3.4)}
  ${grain('M-140 -84 Q-90 -88 -40 -84')}${grain('M20 -80 Q80 -84 130 -80')}${grain('M-110 -77 Q-60 -79 -20 -76', .25)}`)

PI.bed = () => wob(`${mist(0, 2, 170, 6)}
  ${sh('M-170 -120 L-150 -120 L-150 -2 L-170 -2 Z', C.ochreD, 3)}${sh('M150 -100 L170 -100 L170 -2 L150 -2 Z', C.ochreD, 3)}
  ${sh('M-150 -60 H150 V-12 H-150 Z', WD, 3)}${ln('M-140 -36 H140', 1.6, C.ochreD, .5)}
  ${sh('M-150 -90 Q0 -100 150 -90 Q158 -70 150 -58 H-150 Q-158 -72 -150 -90 Z', '#f6ecd8', 3)}
  ${sh('M-140 -100 Q-110 -118 -76 -102 Q-84 -84 -140 -86 Z', '#fffaf0', 2.6)}
  ${sh('M-40 -92 Q60 -104 148 -92 L148 -60 Q60 -52 -40 -60 Z', C.cyanL, 2.8)}${ln('M-24 -78 q14 -10 28 0 q14 10 28 0 q14 -10 28 0 q14 10 28 0 q14 -10 28 0', 2, C.cyan, .7)}${dot(-120, -78, 5, C.rouge, .6)}`)

PI.window = () => wob(`${sh('M-90 -180 H90 V0 H-90 Z', '#3d4468', 3)}
  <g opacity=".5"><circle cx="-40" cy="-130" r="2.6" fill="#fff6c8"/><circle cx="48" cy="-150" r="2" fill="#fff6c8"/><circle cx="30" cy="-60" r="2.2" fill="#fff6c8"/></g>
  ${sh('M-30 -154 q10 -10 20 0 q-8 6 -20 0 Z', '#fbf1c6', 0.01)}
  ${ln('M-90 -180 H90 V0 H-90 Z', 6, C.ochreD)}${ln('M0 -180 V0 M-90 -90 H90', 4, C.ochreD)}
  ${[-45, 45].map(x => [-135, -45].map(y => `<path d="M${x - 24} ${y - 24} h48 v48 h-48 Z" fill="none" stroke="${C.ochreL}" stroke-width="2" opacity=".5"/>`).join('')).join('')}`)

PI.book = () => wob(`${mist(0, 2, 62, 5)}
  ${sh('M-62 2 L-62 -68 Q-30 -80 0 -68 Q30 -80 62 -68 L62 2 Q30 -8 0 2 Q-30 -8 -62 2 Z', C.ochreL, 2.6)}
  ${sh('M-58 -2 L-58 -70 Q-30 -80 0 -68 L0 -2 Q-30 -12 -58 -2 Z', '#fbf6ea', 2.8)}${sh('M58 -2 L58 -70 Q30 -80 0 -68 L0 -2 Q30 -12 58 -2 Z', '#fcf8ee', 2.8)}
  ${[-52, -41, -30, -19].map(y => ln(`M-48 ${y} Q-28 ${y - 6} -8 ${y - 2}`, 1.8, C.ink3, .75) + ln(`M8 ${y - 2} Q28 ${y - 6} 48 ${y}`, 1.8, C.ink3, .75)).join('')}
  ${ln('M0 -68 V-2', 2.4)}${sh('M22 -70 L32 -70 L32 -48 L27 -53 L22 -48 Z', C.cinnabar, 1.6)}`)

PI.brush = () => wob(`${sh('M-5 -132 Q0 -136 5 -132 L6 -32 L-6 -32 Z', '#b88a52', 2.8)}
  ${ln('M-1 -122 V-46', 1.4, C.ochreD, .5)}${ln('M-5 -104 H5 M-5 -74 H5', 1.6, C.ochreD, .6)}
  ${sh('M-6 -32 Q0 -28 6 -32 L8 -26 L-8 -26 Z', C.cyan, 1.8)}
  ${sh('M-8 -26 L8 -26 Q9 -6 3 8 Q0 18 -1 18 Q-5 6 -8 -26 Z', '#5a4a40', 2.2)}${sh('M-7 -8 Q0 -2 7 -8 Q5 10 0 18 Q-5 8 -7 -8 Z', C.ink, 0.01)}
  ${ln('M0 -137 Q4 -142 0 -146', 2, C.cinnabar)}`)

PI.paper = () => wob(`<g transform="rotate(-8 0 0)">${sh('M-62 -130 H48 V0 H-62 Z', '#efe6cc', 2.4)}</g><g transform="rotate(5 0 0)">${sh('M-56 -132 H56 V0 H-56 Z', '#f7f0dc', 2.4)}</g>
  ${sh('M-50 -134 H58 V-8 H-50 Z', '#fffaec', 3)}${sh('M58 -8 L36 -8 L58 -30 Z', '#e6dcc0', 2)}
  ${ln('M-32 -108 Q0 -112 36 -106', 2.6, C.ink2, .6)}${ln('M-32 -88 Q4 -92 36 -86', 2.6, C.ink2, .6)}${ln('M-32 -68 Q-4 -72 22 -66', 2.6, C.ink2, .6)}
  ${dot(32, -50, 6, C.cinnabar, .75)}`)

PI.slips = () => {
  const sl = Array.from({ length: 9 }, (_, i) => sh(`M${-72 + i * 16} -118 H${-58 + i * 16} V-6 H${-72 + i * 16} Z`, i % 2 ? '#dcc07a' : '#e8d08e', 1.8, C.ochreD)).join('')
  const tx = Array.from({ length: 9 }, (_, i) => ln(`M${-65 + i * 16} -84 l0 6 M${-65 + i * 16} -66 l0 8 M${-65 + i * 16} -50 l0 5`, 2, C.ink2, .55)).join('')
  const roll = x => `${sh(`M${x - 13} -62 a13 58 0 1 0 26 0 a13 58 0 1 0 -26 0 Z`, '#d0a96c', 2.8)}<ellipse cx="${x}" cy="-62" rx="6" ry="48" fill="#ecd391" opacity=".8"/>${ln(`M${x} -100 V-24`, 1.4, C.ochreD, .5)}`
  return wob(`${mist(0, 0, 100, 5)}${sl}${tx}${ln('M-76 -96 L74 -96 M-76 -34 L74 -34', 4.4, C.cinnabar, .85)}${roll(-80)}${roll(82)}`)
}

PI.drum = () => wob(`${mist(0, 2, 72, 6)}
  ${sh('M-70 -90 L-70 -20 Q0 6 70 -20 L70 -90 Z', C.cinnabar, 3.4)}
  ${ln('M-58 -78 L-42 -26 L-26 -78 L-10 -22 L6 -78 L22 -20 L38 -78 L54 -26', 1.8, '#e8c88a', .8)}
  ${sh('M-70 -90 a70 22 0 1 0 140 0 a70 22 0 1 0 -140 0 Z', C.ochreL, 3.4)}
  <ellipse cx="0" cy="-90" rx="52" ry="14" fill="none" stroke="${C.ochre}" stroke-width="2" opacity=".6"/>
  ${[-56, -28, 0, 28, 56].map(x => dot(x, -72 + Math.abs(x) * .06, 3.6, C.yellow)).join('')}
  ${ln('M-20 -118 L-6 -96', 4, '#b88a52')}${ln('M22 -116 L8 -95', 4, '#b88a52')}${dot(-20, -118, 4, C.rouge)}${dot(22, -116, 4, C.rouge)}`)

PI.notes = () => {
  const note = (x, y, c, k = 1) => `<g transform="translate(${x} ${y}) scale(${k})">${ln('M13 -4 L14 -62', 3.6, C.ink)}<g transform="rotate(-20)"><ellipse cx="0" cy="0" rx="13" ry="9" fill="${c}" fill-opacity=".85" stroke="${C.ink}" stroke-width="2.2"/></g>${sh('M15 -62 Q36 -52 32 -28 Q28 -44 15 -44 Z', c, 2)}</g>`
  return `<g class="anim-float" data-anim><g filter="url(#ink-wob)">${note(-50, -30, C.cyan)}${note(10, -80, C.rouge, 1.2)}${note(60, -40, C.green, .9)}${ln('M-30 -112 q10 -8 20 0 M30 -126 q8 -6 16 0', 3.4, C.yellow)}</g></g>`
}

// ---------------- 房屋、建筑 ----------------
PI.shop = () => `${PI.house()}<g filter="url(#ink-wob)">${sh('M-70 -196 H70 V-162 H-70 Z', C.cinnabar, 3)}${ln('M-64 -190 H64 V-168 H-64 Z', 1.4, '#f6dcb0', .6)}
  <text x="0" y="-171" text-anchor="middle" font-size="24" fill="#fde9a8" ${KAI}>小卖部</text></g>`

PI.thatchhut = (smoke = true) => {
  const R = rng(5)
  const puffs = smoke === false ? '' : `<g filter="url(#ink-soft)"><circle cx="66" cy="-186" r="12" fill="#e6e2da" opacity=".8"/><circle cx="76" cy="-212" r="15" fill="#e6e2da" opacity=".7"/><circle cx="66" cy="-242" r="18" fill="#e6e2da" opacity=".55"/><circle cx="84" cy="-278" r="20" fill="#e6e2da" opacity=".4"/></g>`
  const thatch = [-100, -76, -52, -28, -4, 20, 44, 68, 92].map(x => ln(`M${x} -80 L${x * .62} -148`, 1.6, C.ochreD, .55)).join('')
  const edge = Array.from({ length: 7 }, (_, i) => ln(`M${-112 + i * 36} -78 l${(R() * 6 - 3).toFixed(0)} 8`, 3, '#a98448', .8)).join('')
  return puffs + wob(`${sh('M-90 -80 H90 V0 H-90 Z', '#e6d6b0', 3)}${ln('M-90 -18 H90', 1.4, C.ochreD, .3)}
    ${sh('M64 -176 H80 V-142 H64 Z', '#9a8a7a', 2.6)}${sh('M-122 -74 Q-90 -110 -70 -150 L70 -150 Q90 -110 122 -74 Q100 -64 90 -68 L-90 -68 Q-100 -64 -122 -74 Z', '#c7a45c', 3.2)}${thatch}${edge}
    ${sh('M-60 -70 H-10 V0 H-60 Z', C.ochreD, 2.8)}${ln('M-35 -70 V0', 1.6, '#4a2e22', .6)}${dot(-18, -34, 3, C.yellow)}
    ${sh('M20 -62 H64 V-28 H20 Z', '#f6efdc', 2.8)}${ln('M42 -62 V-28 M20 -45 H64', 2.2, C.ochreD)}`)
}

PI.palace = () => {
  const roof = (y1, y2, xa, xb, op) => sh(`M${-xa} ${y1} Q${-xa + 8} ${y1 - 4} ${-xb} ${y2} L${xb} ${y2} Q${xa - 8} ${y1 - 4} ${xa} ${y1} Q0 ${y1 + 10} ${-xa} ${y1} Z`, C.yellow, 3)
  return wob(`${sh('M-160 -16 H160 V0 H-160 Z', '#ddd6c6', 2.8)}${sh('M-146 -32 H146 V-16 H-146 Z', '#e9e2d2', 2.8)}
    ${sh('M-130 -120 H130 V-32 H-130 Z', '#c8483a', 3)}
    ${[-110, -50, 10, 70, 104].map(x => sh(`M${x} -120 h14 V-32 h-14 Z`, '#a63a2c', 2)).join('')}
    ${sh('M-34 -100 H34 V-32 H-34 Z', '#7a2e22', 2.8)}${ln('M0 -100 V-32', 2, C.yellow, .9)}${dot(-8, -66, 4, C.yellow)}${dot(8, -66, 4, C.yellow)}
    ${roof(-118, -160, 150, 112)}${roof(-158, -196, 100, 70)}
    ${sh('M-30 -196 L0 -232 L30 -196 Z', C.yellow, 3)}${dot(0, -238, 6, C.cinnabar)}
    ${[-90, -60, -30, 0, 30, 60, 90].map(x => ln(`M${x} -118 L${x * .8} -158`, 1.6, '#c79a2e', .7)).join('')}${ln('M-70 -196 l-10 -12 M70 -196 l10 -12', 4, '#c79a2e')}`)
}

PI.pavilion = () => wob(`${sh('M-90 -20 H90 V0 H-90 Z', '#d3c7b0', 3)}
  ${sh('M-80 -140 H-68 V-20 H-80 Z', '#c4483a', 2.6)}${sh('M68 -140 H80 V-20 H68 Z', '#c4483a', 2.6)}
  ${ln('M-80 -112 H80', 5, '#a63a2c')}${ln('M-68 -42 H68 M-68 -32 H68', 3, '#a63a2c', .9)}${[-40, -10, 20, 50].map(x => ln(`M${x} -42 V-20`, 2.4, '#a63a2c', .8)).join('')}
  ${sh('M-130 -140 Q-80 -150 0 -212 Q80 -150 130 -140 Q142 -150 152 -162 L132 -150 Q120 -142 90 -136 L-90 -136 Q-120 -142 -132 -150 L-152 -162 Q-140 -150 -130 -140 Z', '#58606a', 3.2)}
  ${[-60, -30, 0, 30, 60].map(x => ln(`M${x * 1.3} -142 L${x * .5} -190`, 1.6, '#c9cdd0', .55)).join('')}${dot(0, -216, 5, C.cinnabar)}`)

PI.gate = () => wob(`${sh('M-120 -190 H-90 V0 H-120 Z', '#c4483a', 2.8)}${sh('M90 -190 H120 V0 H90 Z', '#c4483a', 2.8)}
  ${sh('M-90 -176 H0 V0 H-90 Z', WD, 2.8)}${sh('M0 -176 H90 V0 H0 Z', WD, 2.8)}
  ${[-132, -88, -44].map(y => ln(`M-90 ${y} H90`, 2.6, C.ochreD, .8)).join('')}${ln('M0 -176 V0', 3, C.ochreD)}
  ${sh('M-140 -210 H140 V-180 H-140 Z', '#a63a2c', 3)}
  ${sh('M-162 -208 Q-140 -214 -120 -242 L120 -242 Q140 -214 162 -208 Q140 -196 128 -204 L-128 -204 Q-140 -196 -162 -208 Z', '#58606a', 3.2)}
  ${dot(-14, -88, 7, C.yellow)}${dot(14, -88, 7, C.yellow)}${[-70, -48, 48, 70].map(x => dot(x, -150, 3.4, C.yellow)).join('')}`)

// ---------------- 车、船、风筝 ----------------
PI.cart = () => wob(`${ln('M90 -52 L192 -36 M90 -42 L192 -28', 6, C.ochreD)}
  ${sh('M-86 -68 H96 V-54 H-86 Z', C.ochreD, 2.8)}${sh('M-80 -94 H90 V-62 H-80 Z', '#cfa46a', 2.8)}
  ${[-60, -30, 0, 30, 60].map(x => ln(`M${x} -92 V-62`, 3, C.ochreD)).join('')}${ln('M-86 -94 H96', 5, C.ochreD)}
  ${sh('M0 -66 a34 34 0 1 0 0.01 0 Z', 'none', 7, C.ochreD)}${dot(0, -32, 6, C.ochreD)}
  ${[0, 45, 90, 135].map(a => { const c = Math.cos(a * Math.PI / 180) * 28, d = Math.sin(a * Math.PI / 180) * 28; return ln(`M${-c.toFixed(1)} ${(-32 - d).toFixed(1)} L${c.toFixed(1)} ${(-32 + d).toFixed(1)}`, 3, C.ochreD) }).join('')}`)

PI.boat = () => wob(`${mist(0, 12, 130, 6, C.cyan, .2)}
  ${sh('M-128 -36 Q-100 8 0 10 Q100 8 128 -36 Q60 -24 0 -24 Q-60 -24 -128 -36 Z', C.ochreD, 3.4)}${ln('M-110 -24 Q0 -12 110 -24', 1.6, WDL, .7)}
  ${sh('M-62 -30 Q0 -84 62 -30 Z', '#d6b878', 3)}
  ${[-40, -20, 0, 20, 40].map(x => ln(`M${x} -30 Q${x * .8} -52 ${x * .4} -66`, 1.6, C.ochreD, .6)).join('')}${ln('M-62 -30 Q0 -64 62 -30', 3.2, C.ochreD)}
  ${ln('M-120 -4 q20 8 40 0 M84 4 q18 6 36 -2', 2.4, C.cyan, .55)}`)

PI.kite = () => `<g class="kitebob">${wob(`${sh('M0 -200 L-50 -140 L0 -60 L50 -140 Z', C.rougeL, 2.8)}
  ${sh('M0 -200 L50 -140 L0 -140 Z', C.rouge, 0.01)}
  <path d="M0 -140 L50 -140 L0 -60 Z" fill="${C.yellowL}" fill-opacity=".7"/>
  ${ln('M0 -200 L-50 -140 L0 -60 L50 -140 Z', 2.8)}${ln('M0 -200 L0 -60 M-50 -140 L50 -140', 1.8, C.ink2)}
  ${ln('M0 -60 q-14 14 0 28 q14 14 0 28', 3, C.cinnabar)}${dot(-8, -32, 5, C.rouge, .8)}${dot(8, 0, 5, C.cyan, .8)}
  ${dot(0, -140, 7, C.cinnabar, .8)}${ln('M0 0 L0 -60', 1.2, C.ink2, .8)}`)}</g>`

// ---------------- 伞、篮 ----------------
PI.umbrella = () => wob(`${ln('M0 -118 L0 -10 Q0 6 -14 4', 5, C.ochreD)}
  ${sh('M-90 -120 Q0 -200 90 -120 Q75 -132 60 -120 Q45 -132 30 -120 Q15 -132 0 -120 Q-15 -132 -30 -120 Q-45 -132 -60 -120 Q-75 -132 -90 -120 Z', C.cyan, 3.2)}
  ${[-60, -30, 0, 30, 60].map(x => ln(`M0 -190 Q${x * .9} -160 ${x} -122`, 1.6, '#e9f0ec', .6)).join('')}
  ${ln('M-80 -126 Q0 -176 80 -126', 3, C.rouge, .75)}${dot(0, -194, 3.4, C.ochreD)}`)

PI.basket = () => wob(`${sh('M-70 -60 L70 -60 C66 -20 40 0 0 0 C-40 0 -66 -20 -70 -60 Z', '#dcbc78', 3.2)}
  ${[-40, -20, 0, 20, 40].map(x => ln(`M${x} -52 Q${x * .8} -26 ${x * .5} -4`, 1.5, C.ochreD, .55)).join('')}${ln('M-66 -40 Q0 -28 66 -40 M-56 -20 Q0 -8 56 -20', 1.6, C.ochreD, .55)}
  ${sh('M-70 -60 a70 12 0 1 0 140 0 a70 12 0 1 0 -140 0 Z', '#b8924a', 3.2)}<ellipse cx="0" cy="-60" rx="56" ry="7" fill="#6a4a28" opacity=".85"/>`)

// ---------------- 果 ----------------
PI.watermelon = () => wob(`${sh('M-70 0 A70 70 0 0 1 70 0 Z', C.green, 3.2)}${ln('M-60 -24 Q-30 -62 0 -66 M30 -62 Q54 -46 62 -26', 2, '#4f7a4a', .7)}
  <path d="M-62 0 A62 62 0 0 1 62 0 Z" fill="#fbfaf0"/><path d="M-56 0 A56 56 0 0 1 56 0 Z" fill="#e6545a" fill-opacity=".88"/>
  <path d="M-40 -10 A44 44 0 0 1 -14 -42" stroke="#f6a0a0" stroke-width="5" fill="none" stroke-linecap="round" opacity=".6"/>
  ${[[-30, -16], [0, -30], [30, -16], [-14, -40], [16, -42]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="3" ry="5" fill="${C.ink}" transform="rotate(${x * 1.2} ${x} ${y})"/>`).join('')}
  ${ln('M-56 0 A56 56 0 0 1 56 0 Z', 2, C.ink2, .6)}`)

PI.orange = () => wob(`${sh('M0 -68 C20 -68 36 -54 36 -34 C36 -14 20 0 0 0 C-20 0 -36 -14 -36 -34 C-36 -54 -20 -68 0 -68 Z', '#ef9d3a', 3)}
  <ellipse cx="-12" cy="-46" rx="8" ry="5" fill="#fbd9a0" opacity=".75" transform="rotate(-30 -12 -46)"/>${ln('M22 -14 Q10 -4 -4 -4', 2, C.ochreD, .5)}
  ${ln('M0 -68 l3 -10', 3.4, '#6a4a30')}${sh('M4 -74 q16 -10 26 -2 q-14 8 -26 2 Z', C.green, 2.2)}`)

PI.pear = () => wob(`${sh('M0 -90 C-14 -90 -16 -60 -26 -46 C-46 -20 -30 0 0 0 C30 0 46 -20 26 -46 C16 -60 14 -90 0 -90 Z', '#e6d572', 3)}
  <path d="M-24 -22 Q-20 -8 -4 -6" stroke="#fbf1b0" stroke-width="6" fill="none" stroke-linecap="round" opacity=".7"/>${dot(12, -24, 1.4, C.ochreD, .7)}${dot(4, -36, 1.4, C.ochreD, .7)}${dot(-6, -18, 1.4, C.ochreD, .7)}
  ${ln('M0 -90 L4 -104', 3.4, '#6a4a30')}${sh('M4 -100 q14 -10 22 0 q-12 6 -22 0 Z', C.green, 2.2)}`)

PI.snowman = () => wob(`${mist(0, 4, 56, 6, C.cyan, .2)}
  ${sh('M0 -120 C34 -120 60 -92 60 -58 C60 -22 34 0 0 0 C-34 0 -60 -22 -60 -58 C-60 -92 -34 -120 0 -120 Z', '#fcfdfd', 3)}
  ${sh('M0 -192 C24 -192 42 -174 42 -150 C42 -126 24 -108 0 -108 C-24 -108 -42 -126 -42 -150 C-42 -174 -24 -192 0 -192 Z', '#fdfefe', 3)}
  <path d="M30 -92 C52 -70 46 -30 14 -6 C46 -18 66 -50 52 -80 Z" fill="${C.cyanL}" opacity=".5"/>
  ${dot(-14, -158, 4.6, C.ink)}${dot(14, -158, 4.6, C.ink)}${dot(-22, -144, 6, C.rouge, .35)}${dot(22, -144, 6, C.rouge, .35)}${ln('M-10 -138 Q0 -132 10 -138', 2, C.ink2)}
  ${sh('M0 -150 L28 -142 L0 -138 Z', '#ee8a3a', 2)}
  ${sh('M-42 -112 Q0 -96 42 -112 L38 -98 Q0 -84 -38 -98 Z', C.cinnabar, 2.4)}${sh('M12 -96 L22 -66 L8 -68 Z', C.cinnabar, 2)}
  ${dot(0, -68, 4, C.ink)}${dot(0, -46, 4, C.ink)}${dot(0, -24, 4, C.ink)}
  ${ln('M-58 -80 L-96 -112 M-84 -102 L-92 -122 M-84 -102 L-104 -100 M58 -80 L96 -112 M84 -102 L94 -122', 4, C.ochreD)}`)

// ---------------- 孩子们 ----------------
const KIDF = { hair: '#4a3f38', hairdo: 'knot', hs: 1.12, bw: .92, blush: [1, 1.15, 0], eyes: 'smile', mouth: 'laugh' }
PI.happykids = () => `<g transform="translate(-52 0) rotate(-5)">${W({ ...KIDF, robe: '#5b87bb', h: .78, aL: [-62, -118, -56, -168], aR: [62, -118, 56, -168], feet: [[-16, -6, -12], [16, -6, 12]] })}</g>
  <g transform="translate(52 0) rotate(5)">${W({ ...KIDF, robe: '#df6a5e', hairdo: 'buns', h: .78, face: [1.04, .98], aL: [-62, -118, -56, -168], aR: [62, -118, 56, -168], feet: [[-16, -6, -12], [16, -6, 12]] })}</g>
  <g filter="url(#ink-wob)">${[[-112, -172, C.yellow], [112, -162, C.rouge], [0, -206, C.cyan]].map(([x, y, c]) => `<path transform="translate(${x} ${y}) scale(.5)" d="M0 -24 L6 -8 L22 -8 L9 2 L14 18 L0 8 L-14 18 L-9 2 L-22 -8 L-6 -8 Z" fill="${c}" fill-opacity=".8" stroke="${L}" stroke-width="2.4" stroke-linejoin="round"/>`).join('')}
  ${ln('M-100 -130 l-12 -6 M100 -120 l12 -6 M-6 -184 l-4 -12 M16 -186 l6 -10', 2.4, C.ink2, .6)}</g>`

PI.sadkid = () => {
  // 脸部坐标系（和 person 的头同一套），在头上盖一层：下垂的眉、泪珠、撇嘴
  const face = `<ellipse cx="100" cy="121" rx="9" ry="6" fill="#fdeedd"/>${bl('M91 125 Q100 116 109 125', 2.2, '#9a4a3a')}
    ${bl('M64 100 Q76 94 88 88 M136 100 Q124 94 112 88', 2.4, '#5a4a40')}
    <path d="M70 112 C64 124 66 132 72 132 C78 132 78 122 70 112 Z" fill="#a9d4ee" stroke="#7fb3d6" stroke-width="1.2" opacity=".9"/>`
  const over = `<g transform="scale(.8)"><g transform="rotate(4 0 -10)"><g transform="rotate(${-4 + 2 + 6} 0 -96) translate(0 -96) scale(1.1) translate(0 96)"><g transform="translate(0 -132) scale(.86) translate(-100 -90)">${face}</g></g></g></g>`
  return W({ hair: '#4a3f38', robe: '#7a8aa0', h: .8, hairdo: 'knot', hs: 1.1, bw: .92, stoop: 4, tilt: 6, blush: [.35, 1, 0], eyes: 'dot', mouth: 'small', aL: [-40, -82, -22, -62], aR: [40, -82, 22, -62], feet: [[-12, -3, -4], [12, -3, 4]] }).replace(/<\/g>$/, over + '</g>')
}

// ---------------- 牛：圆润憨厚的水牛（原点同旧版，牛郎骑在背上）----------------
PI.cow = () => {
  const leg = (cx, fill, back) => `${sh(`M${cx - 14} -76 C${cx - 16} -40 ${cx - 12} -22 ${cx - 11} -10 Q${cx} -2 ${cx + 11} -10 C${cx + 12} -22 ${cx + 16} -40 ${cx + 14} -76 Z`, fill, 2.8)}${sh(`M${cx - 11} -10 Q${cx} -2 ${cx + 11} -10 L${cx + 10} -1 Q${cx} 4 ${cx - 10} -1 Z`, '#6a5446', 1.6)}`
  return wob(`${mist(0, 4, 100, 6)}
    ${leg(-34, '#a8794a')}${leg(42, '#a8794a')}${leg(-62, '#c99d6a')}${leg(64, '#c99d6a')}
    ${ln('M-84 -90 C-106 -84 -106 -56 -96 -40', 4, '#8a5e38')}${sh('M-100 -50 C-110 -42 -104 -28 -94 -34 C-90 -42 -94 -50 -100 -50 Z', '#6a4c3e', 1.8)}
    <path d="M-88 -78 C-92 -112 -52 -124 -8 -122 C40 -122 76 -112 80 -80 C82 -50 50 -34 0 -34 C-50 -34 -86 -48 -88 -78 Z" fill="#ead2ae" transform="translate(3 2.5)"/>
    ${sh('M-88 -78 C-92 -112 -52 -124 -8 -122 C40 -122 76 -112 80 -80 C82 -50 50 -34 0 -34 C-50 -34 -86 -48 -88 -78 Z', '#c99d6a', 3.2)}
    <g filter="url(#ink-soft)"><path d="M-70 -92 C-50 -112 0 -116 30 -108 C0 -98 -40 -90 -70 -92 Z" fill="#8a5e38" opacity=".35"/><path d="M-60 -50 C-30 -42 30 -44 60 -52 C40 -38 -30 -34 -60 -50 Z" fill="#7a5030" opacity=".3"/></g>
    ${ln('M-70 -80 q10 -16 24 -18 M-50 -66 q12 -6 22 -2', 1.6, '#8a5e38', .5)}
    ${sh('M52 -78 C46 -108 70 -126 98 -124 C124 -122 136 -102 128 -80 C122 -62 90 -52 66 -58 C58 -62 54 -70 52 -78 Z', '#d0a574', 3)}
    ${sh('M104 -92 C124 -94 136 -78 126 -64 C112 -56 92 -62 92 -76 C92 -84 96 -90 104 -92 Z', '#f0c6b4', 2.4)}${dot(108, -76, 2.6, C.ink)}${dot(120, -76, 2.6, C.ink)}${ln('M106 -66 Q114 -62 122 -66', 1.6, '#9a4a3a', .8)}
    ${sh('M62 -102 C42 -112 34 -98 40 -90 C52 -88 60 -94 62 -102 Z', '#a8764a', 2.2)}
    ${ln('M80 -122 Q66 -148 40 -140 M108 -120 Q120 -148 146 -140', 5, '#efe3c8')}${ln('M80 -122 Q66 -148 40 -140 M108 -120 Q120 -148 146 -140', 1.5, C.ink2, .6)}
    <circle cx="96" cy="-96" r="3.8" fill="${C.ink}"/><circle cx="97.2" cy="-97.2" r="1.2" fill="#fff"/>${dot(84, -80, 8, C.rouge, .3)}
    ${ln('M92 -118 q4 -8 10 -6', 2.2, '#8a5e38')}`)
}
PI.ox = PI.cow

// ---------------- 女人 / 老爷爷（国风重画，覆盖 parts.js 里的版本）----------------
const _wob = s => wob(s)
const HAIR_W = '#7d726a'
// 往头部坐标系里塞东西：before = 盖在头发之前（发髻），after = 盖在帽/发之后、五官之前（发带）
const inHead = (svg, before, after) => svg
  .replace('translate(-100 -90)">', m => m + before)
  .replace('<g class="eyes">', m => after + m)
const bunL = (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${HAIR_W}" stroke="${L}" stroke-width="1.5"/><g filter="url(#ink-soft)"><circle cx="${x - r * .25}" cy="${y - r * .3}" r="${r * .5}" fill="#fff" opacity=".3"/></g>`
const ribbon = (x, y, rot) => `<g transform="translate(${x} ${y}) rotate(${rot})"><path d="M0 0 C-10 -8 -16 -2 -14 6 C-8 6 -4 4 0 0 Z M0 0 C10 -8 16 -2 14 6 C8 6 4 4 0 0 Z" fill="#d8473a" stroke="${L}" stroke-width="1.1"/><circle r="3.4" fill="#e65a45" stroke="${L}" stroke-width="1"/><path d="M-1 3 q-3 9 -7 13 M1 3 q3 9 7 13" fill="none" stroke="#d8473a" stroke-width="2.4" stroke-linecap="round"/></g>`
PI.woman = c => {
  const top = c || '#e8764f', skirt = c ? c : '#f19a72'
  const pinwheel = `${bl('M64 -112 L68 -146', 2.6, '#8a6a46')}<g transform="translate(68 -152)">${[0, 90, 180, 270].map((r, i) => `<path transform="rotate(${r + 20})" d="M0 0 L0 -17 Q12 -17 12 -6 Z" fill="${['#f7d56a', '#7fc4d8', '#f08a8a', '#9ccf8a'][i]}" stroke="${L}" stroke-width="1.3" stroke-linejoin="round"/>`).join('')}<circle r="3" fill="#fff6e0" stroke="${L}" stroke-width="1.1"/></g>${bl('M80 -166 q6 -2 8 4 M54 -140 q-6 0 -8 5', 1.4, C.ink3, .5)}`
  let s = person({ blush: [.8, 1.05, 0], robe: top, top, skirt, hair: HAIR_W, hairdo: 'none', face: [.98, 1.02], eyes: 'dot', brows: 'thin', mouth: 'smile',
    bw: .9, stoop: -1, tilt: -4, wy: -74, sash: '#c8452f', flare: 34, sw: 17, cuff: '#f8e2a8', collar: '#fffaf0',
    aL: [-46, -80, -30, -64], aR: [54, -98, 62, -118], feet: [[-13, -3, 0], [15, -5, -8]],
    front: `${bl('M-49 -9 Q0 4 49 -9', 4.5, '#f8e2a8', .95)}${bl('M-30 -66 q-6 4 -8 10 M-14 -64 q-3 8 -4 16', 1.2, '#c9593a', .35)}`,
    prop: pinwheel })
  s = inHead(s, `${bunL(58, 32, 15)}${bunL(142, 32, 15)}`, `${ribbon(52, 36, -35)}${ribbon(148, 36, 35)}`)
  return _wob(s)
}
PI.oldman = c => {
  const robe = c || '#f4f1e8'
  const gourd = `${bl('M-34 -66 q4 -10 8 -12', 1.6, '#c0453a')}<path d="M-36 -44 C-52 -48 -50 -64 -40 -68 C-34 -72 -30 -68 -30 -64 C-24 -60 -22 -48 -36 -44 Z" fill="#dba85a" stroke="${L}" stroke-width="1.5"/><path d="M-39 -70 Q-37 -78 -33 -73" fill="none" stroke="${L}" stroke-width="1.5"/><circle cx="-42" cy="-60" r="2" fill="#fff" opacity=".5"/>${bl('M-37 -69 q-2 -4 0 -6', 2, '#8a5a36')}`
  const ink = `<g filter="url(#ink-soft)"><path d="M-50 -8 Q0 5 50 -8 L46 -24 Q0 -12 -46 -24 Z" fill="#7d8188" opacity=".38"/><path d="M-40 -36 q6 12 2 24 M20 -34 q-4 12 2 22" stroke="#6d7178" stroke-width="5" fill="none" opacity=".18"/></g>${bl('M-30 -50 Q-34 -30 -38 -14 M10 -50 Q12 -30 8 -12 M30 -46 q4 16 10 30', 1.1, L, .3)}`
  return _wob(person({ blush: [.22, .9, 0], robe, top: robe, skirt: robe, hair: '#ece9e2', beard: true, hairdo: 'tufts', face: [.96, 1.08], eyes: 'sleepy', brows: 'white', mouth: 'smile', wrinkle: true,
    stoop: 8, hs: .98, tilt: 4, wy: -68, sash: '#6f6c68', flare: 38, sw: 18, cuff: '#c9ccce', collar: '#ffffff',
    aL: [-42, -76, -22, -64], aR: [52, -86, 54, -102], feet: [[-14, -3, 0], [12, -3, 0]], fistR: true,
    front: `${ink}${gourd}`,
    prop: `${bl('M50 0 L52 -100 Q52 -120 68 -114 Q76 -110 72 -102', 4.4, '#8a6a46')}` }))
}
