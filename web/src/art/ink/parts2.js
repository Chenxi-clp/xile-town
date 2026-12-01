// 国风零件（第 2 批）：和 parts.js 同一套画法，往同一张表 PI 里加。
import { PI } from './parts.js'
import { C, ln, sh, dot, wob, soft, rng, uid } from './theme.js'


// 细墨线轮廓 + 淡彩（小图形用，避免叠线过粗）
const sk = (d, fill, w = 2, c = C.ink) => `<path d="${d}" fill="${fill}" fill-opacity=".82" transform="translate(2 1.8)"/><path d="${d}" fill="none" stroke="${c}" stroke-width="${(w * .8).toFixed(1)}" stroke-linecap="round" stroke-linejoin="round" opacity=".85"/>`

// ---------------- 天上、天气 ----------------
PI.sun = () => `<circle cx="0" cy="-60" r="84" fill="${C.yellowL}" opacity=".35" filter="url(#ink-blur)"/>
  <g filter="url(#ink-wob)"><circle cx="0" cy="-60" r="60" fill="${C.yellow}" fill-opacity=".85"/><circle cx="-8" cy="-66" r="46" fill="#f5d77a" opacity=".6"/>
  ${ln('M-56 -76 A60 60 0 0 1 -20 -114', 3, C.ochre, .75)}${ln('M30 -6 A60 60 0 0 0 56 -34', 2.4, C.ochre, .5)}
  ${[0, 40, 80, 120, 160, 200, 240, 280, 320].map(a => ln(`M${(Math.cos(a * .01745) * 66).toFixed(0)} ${(-60 + Math.sin(a * .01745) * 66).toFixed(0)} l${(Math.cos(a * .01745) * 9).toFixed(0)} ${(Math.sin(a * .01745) * 9).toFixed(0)}`, 2.4, C.ochre, .5)).join('')}</g>`
PI.sunset = () => `<circle cx="0" cy="-60" r="95" fill="#f2a269" opacity=".4" filter="url(#ink-blur)"/>
  <g filter="url(#ink-wob)"><circle cx="0" cy="-60" r="70" fill="#ea8760" fill-opacity=".88"/><circle cx="-10" cy="-68" r="52" fill="#f2a877" opacity=".55"/>
  ${ln('M-64 -80 A70 70 0 0 1 -26 -122', 3, C.cinnabar, .6)}
  <path d="M-72 -34 q36 -8 72 0 t72 0" stroke="${C.paper}" stroke-width="6" fill="none" stroke-linecap="round" opacity=".7"/><path d="M-58 -16 q30 -6 58 0 t58 0" stroke="${C.paper}" stroke-width="5" fill="none" stroke-linecap="round" opacity=".6"/></g>`
PI.darkcloud = () => `<g filter="url(#ink-soft)"><path d="M-90 0 C-110 0 -116 -30 -90 -36 C-90 -66 -50 -76 -30 -56 C-14 -86 40 -84 46 -50 C80 -58 100 -24 80 -6 C96 4 80 10 60 0 Z" fill="#9aa3ae" opacity=".92"/>
  <path d="M-80 -4 C-30 8 40 8 84 -6 C72 10 -40 14 -80 -4 Z" fill="#5f6b7a" opacity=".6"/></g>
  <g filter="url(#ink-wob)">${ln('M-62 -26 q12 -16 28 -6 q8 8 -2 14', 2.4, C.ink2, .7)}${ln('M2 -50 q14 -10 28 2 q6 10 -6 14', 2.4, C.ink2, .7)}${ln('M40 -28 q14 -6 24 4', 2.2, C.ink2, .55)}</g>`
PI.snowflake = (c = '#fff') => `<g stroke-linecap="round" fill="none">${[0, 60, 120].map(r => `<path transform="rotate(${r})" d="M0 -34 L0 34 M0 -22 l-9 -9 M0 -22 l9 -9 M0 22 l-9 9 M0 22 l9 9" stroke="${C.cyan}" stroke-width="7" opacity=".45"/>`).join('')}
  ${[0, 60, 120].map(r => `<path transform="rotate(${r})" d="M0 -34 L0 34 M0 -22 l-9 -9 M0 -22 l9 -9 M0 22 l-9 9 M0 22 l9 9" stroke="${c}" stroke-width="3.6"/>`).join('')}</g>`
PI.rainbow = () => { const id = uid('inkrb')
  return `<g filter="url(#ink-soft)" fill="none" stroke-linecap="round" opacity=".62">${[[300, C.rouge], [282, C.yellow], [264, C.green], [246, C.cyan]].map(([r, c]) => `<path d="M${-r} 0 A${r} ${r} 0 0 1 ${r} 0" stroke="${c}" stroke-width="17"/>`).join('')}</g>
  <g filter="url(#ink-wob)" fill="none">${ln('M-309 0 A309 309 0 0 1 309 0', 2, C.ink2, .35)}${ln('M-237 0 A237 237 0 0 1 237 0', 2, C.ink2, .3)}</g>` }
PI.wildgoose = () => wob(`<path d="M-31 1 C-24 -12 -10 -14 0 -2 C10 -14 24 -12 31 1 C22 -6 10 -7 0 4 C-10 -7 -22 -6 -31 1 Z" fill="${C.ink}" opacity=".85"/>${ln('M-31 1 Q-15 -14 0 0 Q15 -14 31 1', 2.6, C.ink)}`)
PI.rain = () => `<g filter="url(#ink-wob)">${[[-110, -220], [-60, -250], [-10, -210], [40, -240], [90, -215], [-85, -150], [-35, -170], [15, -140], [65, -160], [115, -135], [-110, -80], [-60, -100], [-10, -70], [40, -92], [90, -66]].map(([x, y]) => `<path d="M${x} ${y} L${x - 12} ${y + 34}" stroke="${C.cyan}" stroke-width="2.6" stroke-linecap="round" opacity=".7"/>`).join('')}
  ${[[-60, -30], [20, -26], [80, -34]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="15" ry="4" fill="none" stroke="${C.cyan}" stroke-width="2" opacity=".6"/><ellipse cx="${x}" cy="${y}" rx="7" ry="2" fill="${C.cyanL}" opacity=".7"/>`).join('')}</g>`
PI.drops = () => wob([[-58, -120], [-60, -60], [56, -100], [58, -40], [-54, -20]].map(([x, y]) => `${sk(`M${x} ${y - 12} Q${x + 9} ${y + 2} ${x} ${y + 7} Q${x - 9} ${y + 2} ${x} ${y - 12} Z`, C.cyanL, 1.8, C.cyan)}${dot(x - 2, y, 1.8, '#fff', .8)}`).join(''))

// ---------------- 山水（淡墨渲染，往下渐隐入雾）----------------
// 一座"墨山"：渐变填色 + 边缘毛化，往脚下淡去
const wash = (d, col, top, h, o = .6, fade = .12) => { const id = uid('inkw')
  return `<defs><linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="0" y1="${top}" x2="0" y2="${top + h}"><stop offset="0" stop-color="${col}" stop-opacity="${o}"/><stop offset=".6" stop-color="${col}" stop-opacity="${(o * .5).toFixed(2)}"/><stop offset="1" stop-color="${col}" stop-opacity="${fade}"/></linearGradient></defs><g filter="url(#ink-edge)"><path d="${d}" fill="url(#${id})"/></g>` }
PI.hill = () => `${wash('M-300 0 Q-150 -260 0 -280 Q160 -260 300 0 Z', '#7f9e8c', -280, 280, .7)}
  ${wash('M-200 0 Q-100 -140 20 -180 Q150 -140 220 0 Z', '#5f8a78', -180, 180, .4)}
  <g filter="url(#ink-wob)">${ln('M-230 -70 Q-150 -220 -40 -262', 2.6, C.ink2, .5)}${ln('M-110 -150 q40 -34 90 -42', 2.4, C.ink2, .35)}${ln('M60 -200 q40 14 76 50', 2.2, C.ink2, .35)}
  ${[[-70, -92], [-20, -116], [50, -100], [110, -60], [-150, -50]].map(([x, y]) => ln(`M${x} ${y} l10 -5 l10 5`, 2, '#4f7660', .5)).join('')}</g>`
PI.mountain = () => `${wash('M-160 0 C-130 -60 -90 -130 -60 -170 C-45 -145 -30 -125 -20 -110 C0 -150 20 -190 40 -220 C80 -160 130 -70 160 0 Z', '#74899a', -220, 220, .75)}
  ${wash('M40 -220 C80 -160 130 -70 160 0 L60 0 C50 -80 46 -150 40 -220 Z', '#4f6877', -220, 220, .4)}
  <g filter="url(#ink-edge)"><path d="M40 -220 C28 -200 20 -186 16 -168 L30 -174 L46 -152 L62 -178 C54 -196 48 -208 40 -220 Z M-60 -170 L-74 -144 L-56 -150 L-44 -136 C-48 -150 -54 -160 -60 -170 Z" fill="#f7f0df" opacity=".85"/></g>
  <g filter="url(#ink-wob)">${ln('M-60 -170 C-45 -145 -30 -125 -20 -110 C0 -150 20 -190 40 -220', 2.6, C.ink, .6)}${ln('M40 -220 C80 -160 130 -70 160 0', 2.4, C.ink2, .45)}${ln('M-60 -170 C-90 -130 -130 -60 -160 0', 2.2, C.ink2, .35)}
  ${ln('M0 -150 q4 40 -2 90', 2, C.ink2, .35)}${ln('M70 -130 q10 40 4 80', 2, C.ink2, .3)}${ln('M-80 -100 q-8 30 -22 60', 2, C.ink2, .3)}</g>`
PI.peaks = () => `${wash('M-220 0 L-190 -110 L-130 -150 L-90 -250 L-50 -130 L-20 -160 L20 -60 L60 -200 L100 -70 L140 -130 L190 0 Z'.replace(/L/g, 'L'), '#8c9fa8', -250, 250, .65)}
  ${wash('M-200 0 C-170 -70 -150 -110 -90 -250 C-70 -170 -60 -120 -50 -90 C-20 -120 0 -80 20 -50 C40 -100 55 -170 60 -200 C80 -140 95 -90 100 -60 C130 -100 150 -90 160 0 Z', '#5b7380', -250, 250, .35)}
  <g filter="url(#ink-edge)"><path d="M-90 -250 L-70 -190 L-80 -170 L-96 -190 Z M60 -200 L76 -150 L56 -140 L48 -170 Z M-170 -140 L-150 -110 L-176 -104 Z" fill="#f7f0df" opacity=".9"/></g>
  <g filter="url(#ink-wob)">${ln('M-190 -110 L-130 -150 L-90 -250 L-50 -130 L-20 -160 L20 -60 L60 -200 L100 -70 L140 -130', 2.4, C.ink2, .55)}${ln('M-100 -200 L-96 -120', 2, C.ink2, .35)}${ln('M70 -150 L82 -80', 2, C.ink2, .35)}${ln('M-60 -100 L-46 -40', 2, C.ink2, .3)}
  ${[[-30, -20], [-10, -16], [120, -20]].map(([x, y]) => `<path d="M${x} ${y} l8 -24 l8 24" fill="none" stroke="#4f7660" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" opacity=".7"/>`).join('')}</g>
  <path d="M-170 -60 C-90 -78 -20 -48 60 -66 C120 -78 170 -56 200 -64 L200 -30 C120 -22 20 -40 -60 -28 C-120 -20 -180 -30 -200 -36 Z" fill="#f7f0df" opacity=".6" filter="url(#ink-edge)"/>`
PI.stone = () => `<ellipse cx="4" cy="2" rx="68" ry="8" fill="${C.ink2}" opacity=".18" filter="url(#ink-soft)"/>
  <g filter="url(#ink-wob)">${sk('M-60 0 C-70 -30 -50 -60 -10 -64 C30 -68 66 -44 62 -12 C60 4 30 4 0 4 C-30 4 -56 6 -60 0 Z', '#a9a69b', 2, C.ink2)}
  <path d="M10 -64 C50 -58 66 -40 62 -12 C60 2 30 4 14 4 C30 -20 24 -44 10 -64 Z" fill="#6d665f" opacity=".3"/>
  ${ln('M-34 -40 q20 -14 44 -2', 2.4, C.ink, .55)}${ln('M-20 -22 l12 -10 l8 12', 2, C.ink, .5)}${ln('M26 -26 q8 6 6 16', 2, C.ink, .45)}
  ${[[-48, -12], [-38, -8], [-28, -6], [40, -2]].map(([x, y]) => dot(x, y, 4, C.green, .7)).join('')}</g>`
PI.pond = () => { const id = uid('inkpd')
  return `<defs><radialGradient id="${id}" cx=".45" cy=".4" r=".7"><stop offset="0" stop-color="#bdd9d6" stop-opacity=".9"/><stop offset="1" stop-color="${C.cyan}" stop-opacity=".6"/></radialGradient></defs>
  <g filter="url(#ink-edge)"><ellipse cx="0" cy="-24" rx="132" ry="34" fill="${C.ochreL}" opacity=".5"/><ellipse cx="0" cy="-28" rx="120" ry="28" fill="url(#${id})"/></g>
  <g filter="url(#ink-wob)">${ln('M-118 -34 C-100 -54 -20 -60 40 -56 C90 -52 116 -44 120 -30', 2.4, C.ink2, .5)}${ln('M-120 -22 C-100 -4 40 2 118 -20', 2, C.ink2, .3)}
  ${ln('M-60 -22 q14 -6 28 0 t28 0', 2, '#fff', .8)}
  <ellipse cx="40" cy="-26" rx="16" ry="5" fill="none" stroke="#fff" stroke-width="2.4" opacity=".85"/><ellipse cx="40" cy="-26" rx="28" ry="9" fill="none" stroke="#fff" stroke-width="2" opacity=".55"/>
  ${[[-122, -16], [-104, -10], [112, -14], [126, -8]].map(([x, y], i) => `${ln(`M${x} ${y + 6} q${i % 2 ? 6 : -6} -16 ${i % 2 ? 2 : -2} -30`, 2.6, '#5f8a52')}${ln(`M${x} ${y + 6} q8 -12 16 -20`, 2.2, '#5f8a52', .8)}`).join('')}</g>` }
PI.stream = () => { const id = uid('inkst')
  return `<defs><linearGradient id="${id}" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="${C.cyanL}" stop-opacity=".95"/><stop offset="1" stop-color="${C.cyan}" stop-opacity=".6"/></linearGradient></defs>
  <g filter="url(#ink-edge)"><path d="M-250 0 C-170 -4 -150 -50 -70 -52 C10 -54 20 -26 90 -30 C160 -34 170 -88 250 -92 L250 -62 C190 -58 180 -2 90 2 C10 6 0 -24 -66 -22 C-130 -20 -150 26 -250 30 Z" fill="url(#${id})"/></g>
  <g filter="url(#ink-wob)">${ln('M-250 0 C-170 -4 -150 -50 -70 -52 C10 -54 20 -26 90 -30 C160 -34 170 -88 250 -92', 2.4, C.ink2, .5)}${ln('M-250 30 C-150 26 -130 -20 -66 -22 C0 -24 10 6 90 2 C180 -2 190 -58 250 -62', 2.2, C.ink2, .4)}
  ${[[-200, 8], [-100, -34], [30, -14], [170, -50]].map(([x, y]) => ln(`M${x} ${y} q12 -8 24 0`, 2.2, '#fff', .85)).join('')}
  ${[[-170, 24, 18], [-120, -44, 14], [-30, -14, 12], [60, -34, 16], [130, -2, 18], [196, -88, 13], [-232, -4, 12]].map(([x, y, r]) => `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r * .65}" fill="#b4b0a5" fill-opacity=".85" stroke="${C.ink2}" stroke-width="2"/>`).join('')}
  ${[[-140, -50], [110, 12], [210, -98], [-60, 0]].map(([x, y]) => ln(`M${x} ${y} l-8 -18 M${x} ${y} l0 -22 M${x} ${y} l8 -16`, 2.4, '#5f8a52')).join('')}</g>` }
PI.lotus = () => `<g filter="url(#ink-soft)"><ellipse cx="0" cy="-6" rx="70" ry="16" fill="#8fb383" opacity=".75"/></g>
  <g filter="url(#ink-wob)">${ln('M-70 -6 C-60 -20 60 -20 70 -6', 2.2, C.ink2, .5)}${ln('M-30 -8 L-56 -10 M10 -8 L40 -14', 1.8, '#5f8a52', .6)}
  ${ln('M0 -10 C0 -40 2 -60 0 -80', 4.4, '#5f8a52')}
  <g transform="translate(0 -84)">${sk('M0 0 C-36 -4 -46 -30 -34 -46 C-16 -36 -6 -16 0 0 Z', '#f6cbd3', 2.4, C.rouge)}${sk('M0 0 C36 -4 46 -30 34 -46 C16 -36 6 -16 0 0 Z', '#f6cbd3', 2.4, C.rouge)}${sk('M0 0 C-20 -10 -24 -40 0 -60 C24 -40 20 -10 0 0 Z', '#f2a7b6', 2.8, C.rouge)}
  ${ln('M0 -10 L0 -48', 1.6, C.rouge, .5)}${dot(0, -3, 4, C.yellow, .9)}${dot(0, -60, 2.4, C.rouge, .8)}</g></g>`
PI.lotusleaf = () => `<g filter="url(#ink-soft)"><ellipse cx="0" cy="-6" rx="80" ry="20" fill="#86ad7c" opacity=".78"/><ellipse cx="14" cy="-2" rx="40" ry="8" fill="#5f8a52" opacity=".3"/></g>
  <g filter="url(#ink-wob)">${ln('M-80 -6 C-70 -26 70 -28 80 -6 C70 10 -70 12 -80 -6 Z', 2.6, C.ink2, .6)}${ln('M0 -6 L-60 -12 M0 -6 L50 -18 M0 -6 L10 10 M0 -6 L-44 6 M0 -6 L60 0', 1.8, '#5f8a52', .8)}${dot(0, -6, 3, '#5f8a52')}
  ${ln('M-96 12 q14 -6 28 0', 1.8, C.cyan, .45)}${ln('M70 14 q14 -6 28 0', 1.8, C.cyan, .45)}</g>`

// ---------------- 草木 ----------------
PI.leaf = (c = '#e8763a') => wob(`${sk('M0 0 C-22 -20 -18 -50 0 -64 C18 -50 22 -20 0 0 Z', c, 2.6, C.ink2)}
  ${ln('M0 4 L0 -52', 2.2, C.ink, .7)}${ln('M0 -20 l-9 -9 M0 -32 l9 -9 M0 -40 l-7 -7', 1.6, C.ink, .5)}`)
PI.bamboo = (snow) => { const R = rng(17)
  const stalk = (x, i) => { const h = 260 - i * 30, ks = [1, 2, 3, 4].filter(k => k * 60 < h - 10)
    const lf = (x0, y0, dx, dy, k) => `<path d="M${x0} ${y0} q${dx * .5} ${dy - 9} ${dx} ${dy} q${-dx * .5 + 2} ${12 - dy * .2} ${-dx} ${-dy} Z" fill="#6f9a5e" fill-opacity=".85" stroke="#3f6a44" stroke-width="1.6" stroke-linejoin="round"/>`
    return `<g transform="translate(${x} 0)"><path d="M-6 0 L-6 ${-h} L6 ${-h} L6 0 Z" fill="#a3c48a" fill-opacity=".8" transform="translate(2 0)"/>
      ${ln(`M-6 0 L-6 ${-h}`, 2.4, C.ink, .75)}${ln(`M6 0 L6 ${-h}`, 2, C.ink2, .6)}
      ${ks.map(k => ln(`M-9 ${-k * 60} q9 -4 18 0`, 3, '#3f5f3a', .85)).join('')}
      ${lf(6, -h + 56, 52, 4)}${lf(-6, -h + 96, -52, 4)}${lf(6, -h + 130, 44, 2)}${lf(0, -h, 34, -22)}${lf(0, -h + 2, -32, -18)}</g>` }
  return `<g filter="url(#ink-wob)">${[-30, 0, 30].map(stalk).join('')}
  ${snow ? `<g fill="#fffdf6" stroke="${C.ink3}" stroke-width="1.4"><ellipse cx="-20" cy="-196" rx="20" ry="6"/><ellipse cx="36" cy="-166" rx="18" ry="6"/><ellipse cx="-4" cy="-226" rx="14" ry="5"/></g>` : ''}</g>` }
PI.peachblossom = () => { const R = rng(41)
  const blobs = [[-100, -200, 52], [-50, -232, 56], [10, -250, 60], [70, -230, 56], [112, -206, 50], [-20, -190, 54], [50, -184, 52], [-80, -160, 40], [96, -160, 38]]
  let fl = '', lf = ''
  for (let i = 0; i < 46; i++) { const [x, y, r] = blobs[Math.floor(R() * blobs.length)], a = R() * 6.283, d = Math.sqrt(R()) * r * .9
    const px = (x + Math.cos(a) * d).toFixed(0), py = (y + Math.sin(a) * d * .85).toFixed(0), k = R()
    fl += `<g transform="translate(${px} ${py}) rotate(${(R() * 72).toFixed(0)})">${[0, 72, 144, 216, 288].map(r2 => `<ellipse cx="0" cy="-5" rx="4.4" ry="5.4" transform="rotate(${r2})" fill="${k < .4 ? '#f3b1c4' : '#f8cfda'}" opacity=".92"/>`).join('')}<circle r="2" fill="${C.rouge}"/></g>` }
  [[-120, -170], [-40, -150], [118, -166], [30, -160]].forEach(([x, y]) => { lf += `<ellipse cx="${x}" cy="${y}" rx="14" ry="5.5" transform="rotate(-30 ${x} ${y})" fill="${C.green}" opacity=".75"/>` })
  return `<g filter="url(#ink-wob)">${sk('M-14 0 C-8 -50 -4 -100 -8 -150 L6 -150 C10 -100 8 -50 14 0 Z', '#8d6b4c', 2.8)}
  ${ln('M-2 -100 C-40 -126 -70 -146 -96 -176', 6, '#7a5a40')}${ln('M0 -120 C40 -148 70 -158 100 -190', 6, '#7a5a40')}${ln('M-3 -20 C-2 -60 -4 -90 -3 -130', 1.8, C.ink, .55)}</g>
  <g filter="url(#ink-soft)">${blobs.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r * .85}" fill="#f4b3c6" opacity=".42"/>`).join('')}</g>
  ${lf}${fl}<g fill="#f3b1c4" opacity=".85">${[[-60, -6], [20, -2], [70, -8], [-24, -12]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="6" ry="3.4"/>`).join('')}</g>` }
PI.chrysanthemum = (c = '#f2b631') => {
  const pet = (n, cy, rx, ry, off, o) => Array.from({ length: n }, (_, i) => `<ellipse cx="0" cy="${cy}" rx="${rx}" ry="${ry}" fill="${c}" fill-opacity="${o}" stroke="${C.ochre}" stroke-width="1.1" stroke-opacity=".55" transform="rotate(${(i * 360 / n + off).toFixed(1)})"/>`).join('')
  return `<g filter="url(#ink-wob)">${ln('M0 0 C2 -40 -4 -70 0 -100', 4.4, '#5f8a52')}
  ${sk('M0 -40 q-34 -6 -40 -28 q26 0 40 20 Z', C.green, 2, C.ink2)}${sk('M0 -60 q34 -6 40 -28 q-26 0 -40 20 Z', C.green, 2, C.ink2)}
  <g transform="translate(0 -110)">${pet(16, -26, 6.5, 22, 0, .78)}${pet(12, -15, 5, 13, 15, .85)}<circle r="9" fill="${C.ochre}" fill-opacity=".85"/><circle cx="-2" cy="-2" r="4" fill="${C.yellowL}" opacity=".8"/></g></g>` }
PI.rice = (ripe) => wob([-30, -10, 10, 30].map((x, i) => {
  const st = ripe ? C.ochre : '#6f9a5e'
  return `${ln(`M${x} 0 C${x} -50 ${x + 4} -80 ${x + 10} -100`, 3, st)}` + (ripe
    ? `${ln(`M${x + 10} -100 C${x + 30} -100 ${x + 36} -70 ${x + 30} -50`, 3, '#c9a23e')}${[0, .2, .4, .6, .8].map(t => `<ellipse cx="${(x + 10 + 20 * Math.sin(t * 2.6) + 6 * t).toFixed(0)}" cy="${(-100 + 50 * t).toFixed(0)}" rx="3.6" ry="6.5" fill="#e6bf4e" stroke="${C.ochre}" stroke-width="1.1" transform="rotate(${(-10 + t * 30).toFixed(0)} ${(x + 10 + 20 * Math.sin(t * 2.6) + 6 * t).toFixed(0)} ${(-100 + 50 * t).toFixed(0)})"/>`).join('')}`
    : `${sk(`M${x} -40 q-20 -20 -30 -14 q14 14 30 14 Z`, '#7fa86c', 1.8, C.ink2)}${sk(`M${x + 4} -70 q20 -20 30 -14 q-14 14 -30 14 Z`, '#7fa86c', 1.8, C.ink2)}`)
}).join(''))
PI.seedling = (stage = 1) => { const h = 20 * stage
  const lf = (s, y, k) => sk(`M0 ${y} q${s * 26 * k} -14 ${s * 30 * k} -2 q${-s * 14 * k} 10 ${-s * 30 * k} 2 Z`, '#8dbb70', 2, C.ink2)
  return `<ellipse cx="0" cy="0" rx="40" ry="10" fill="${C.ochreD}" opacity=".3" filter="url(#ink-soft)"/>
  <g filter="url(#ink-wob)"><path d="M-38 2 C-30 -10 30 -10 38 2 C20 8 -20 8 -38 2 Z" fill="${C.ochre}" fill-opacity=".7" stroke="${C.ochreD}" stroke-width="1.8"/>
  ${stage >= 1 ? `${ln(`M0 0 L0 ${-h}`, 3.4, '#5f8a52')}${lf(-1, -h, 1)}${lf(1, -h, 1)}${stage >= 2 ? `${lf(-1, -h * .55, .8)}${lf(1, -h * .6, .8)}` : ''}`
    : `<ellipse cx="0" cy="-6" rx="9" ry="6" fill="#c19a66" stroke="${C.ochreD}" stroke-width="1.6"/>${ln('M-4 -6 q4 -3 8 0', 1.4, C.ochreD, .7)}`}</g>` }
PI.fire = () => `<g class="glow"><ellipse cx="0" cy="-60" rx="56" ry="76" fill="${C.yellowL}" opacity=".4" filter="url(#ink-blur)"/>
  <g filter="url(#ink-wob)">${sk('M0 0 C-40 0 -44 -50 -14 -80 C-16 -56 0 -50 0 -50 C0 -80 20 -100 14 -130 C46 -100 50 -40 30 -10 C26 0 10 0 0 0 Z', '#ee8b4c', 2.4, C.cinnabar)}
  ${sk('M0 0 C-20 0 -20 -30 -4 -46 C0 -30 16 -30 12 -10 C10 0 4 0 0 0 Z', '#fbe08a', 1.6, C.ochre)}</g></g>`
PI.butterfly = (c = '#f9c86b') => `<g class="anim-float" data-anim><g filter="url(#ink-wob)">
  ${sk('M-4 -30 C-12 -58 -40 -56 -34 -30 C-32 -18 -12 -22 -4 -30 Z', c, 2.2, C.ink2)}${sk('M4 -30 C12 -58 40 -56 34 -30 C32 -18 12 -22 4 -30 Z', c, 2.2, C.ink2)}
  ${sk('M-4 -28 C-24 -26 -26 -4 -12 -4 C-6 -6 -4 -18 -4 -28 Z', c, 2, C.ink2)}${sk('M4 -28 C24 -26 26 -4 12 -4 C6 -6 4 -18 4 -28 Z', c, 2, C.ink2)}
  ${dot(-22, -38, 4, C.rouge, .55)}${dot(22, -38, 4, C.rouge, .55)}${dot(-15, -14, 3, '#fff', .6)}${dot(15, -14, 3, '#fff', .6)}
  ${ln('M-4 -30 L-24 -44 M4 -30 L24 -44', 1.4, C.ink2, .5)}
  <path d="M0 -44 Q0 -30 0 -4" stroke="${C.ink}" stroke-width="5" stroke-linecap="round" fill="none"/>${ln('M0 -44 q-4 -10 -10 -12 M0 -44 q4 -10 10 -12', 1.6, C.ink)}</g></g>`

// ---------------- 动物（可爱：点点眼睛 + 淡淡腮红）----------------
const eye = (x, y, r = 3.2) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${C.ink}"/><circle cx="${x + r * .35}" cy="${y - r * .4}" r="${(r * .32).toFixed(1)}" fill="#fff"/>`
const blush = (x, y, rx = 5, ry = 3) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${C.rouge}" opacity=".45"/>`
PI.duck = () => wob(`${sk('M-24 -22 L-52 -40 L-44 -18 Z', '#e9c35a', 2.2, C.ochre)}
  ${sk('M-50 -34 C-52 -60 -12 -62 14 -56 C40 -52 56 -36 40 -16 C20 2 -48 4 -50 -34 Z', '#f6d672', 2.8, C.ochre)}
  ${sk('M-26 -34 C-12 -50 14 -42 16 -30 C2 -18 -20 -20 -26 -34 Z', '#efc659', 2.2, C.ochre)}
  ${sk('M14 -62 C14 -90 52 -92 56 -66 C58 -48 40 -44 26 -48 C18 -50 14 -56 14 -62 Z', '#f6d672', 2.8, C.ochre)}
  ${sk('M54 -66 L78 -60 L54 -54 Z', '#ee9a4e', 2, C.cinnabar)}${eye(44, -72)}${blush(40, -58, 5, 3)}
  ${ln('M-14 -2 l-3 5 M6 -2 l0 6', 2.4, C.ochre, .8)}`)
PI.frog = () => wob(`${sk('M-38 -12 C-52 -10 -54 2 -42 2 L-22 2 Z', '#86c06b', 2.2, '#3f6a44')}${sk('M38 -12 C52 -10 54 2 42 2 L22 2 Z', '#86c06b', 2.2, '#3f6a44')}
  ${sk('M-44 -26 C-44 -56 44 -56 44 -26 C44 -6 -44 -6 -44 -26 Z', '#8cc472', 2.8, '#3f6a44')}
  <path d="M-30 -14 C-10 -4 10 -4 30 -14 C10 -2 -10 -2 -30 -14 Z" fill="#dff0c6" opacity=".7"/>
  ${sk('M-36 -54 C-38 -74 -10 -74 -8 -56 C-8 -46 -34 -44 -36 -54 Z', '#8cc472', 2.4, '#3f6a44')}${sk('M36 -54 C38 -74 10 -74 8 -56 C8 -46 34 -44 36 -54 Z', '#8cc472', 2.4, '#3f6a44')}
  <circle cx="-22" cy="-57" r="7" fill="#fffdf4" stroke="#3f6a44" stroke-width="1.4"/><circle cx="22" cy="-57" r="7" fill="#fffdf4" stroke="#3f6a44" stroke-width="1.4"/>${eye(-21, -56, 3.6)}${eye(23, -56, 3.6)}
  ${blush(-32, -32, 6, 3.4)}${blush(32, -32, 6, 3.4)}${ln('M-16 -24 Q0 -12 16 -24', 2.4, '#3f6a44')}${dot(-6, -40, 1.4, '#3f6a44', .7)}${dot(6, -40, 1.4, '#3f6a44', .7)}`)
PI.fish = (c = '#f08a3e') => wob(`${sk('M-44 -30 L-76 -52 C-68 -38 -68 -22 -76 -8 Z', c, 2.4, C.ink2)}
  ${sk('M-10 -52 C0 -66 18 -64 24 -52 C10 -50 0 -50 -10 -52 Z', c, 2, C.ink2)}${sk('M-6 -10 C4 0 14 0 20 -10 C8 -14 0 -14 -6 -10 Z', c, 2, C.ink2)}
  ${sk('M-50 -30 C-20 -62 30 -62 52 -30 C30 0 -20 0 -50 -30 Z', c, 2.8, C.ink2)}
  <path d="M-20 -48 C-4 -56 20 -52 34 -42 C14 -48 -6 -44 -20 -48 Z" fill="#fff" opacity=".28"/>
  ${[[-14, -30], [2, -30], [18, -30], [-6, -40], [10, -40], [-6, -20], [10, -20]].map(([x, y]) => ln(`M${x} ${y - 6} q6 6 0 12`, 1.4, C.ink2, .45)).join('')}
  ${eye(32, -36)}${blush(34, -24, 4.5, 2.6)}${ln('M48 -28 q-4 4 -8 2', 1.6, C.ink2, .7)}`)
PI.horse = (c) => { const b = c || '#b98a58', lg = c ? c : '#9a6e46', mane = c ? '#8a8278' : '#5a3a26', ol = c ? '#9d9588' : C.ink2
  return wob(`${ln('M-68 -86 C-96 -80 -90 -40 -84 -20', 8, mane, .9)}
  ${[-50, 30].map(x => sk(`M${x} -60 H${x + 12} V-6 Q${x + 6} 2 ${x} -6 Z`, lg, 2.2, ol)).join('')}
  ${sk('M-70 -84 C-72 -118 -20 -122 20 -116 C60 -112 74 -100 70 -80 C66 -50 30 -44 -10 -46 C-50 -48 -68 -60 -70 -84 Z', b, 3, ol)}
  ${[-24, 52].map(x => sk(`M${x} -60 H${x + 12} V-6 Q${x + 6} 2 ${x} -6 Z`, lg, 2.2, ol)).join('')}
  ${ln('M-24 -6 h12 M52 -6 h12 M-50 -6 h12 M30 -6 h12', 3, C.ink, .6)}
  ${sk('M46 -100 C56 -124 70 -146 82 -152 L106 -140 C100 -128 92 -108 80 -84 C66 -80 52 -82 46 -100 Z', b, 3, ol)}
  ${sk('M82 -152 L100 -142 L112 -122 C116 -110 100 -104 90 -108 C84 -114 78 -134 82 -152 Z', c ? '#f2eee4' : '#c79866', 2.6, ol)}
  ${sk('M78 -152 L76 -170 L90 -154 Z', mane, 1.8, ol)}
  ${ln('M80 -150 C70 -146 62 -128 56 -108', 7, mane, .85)}${ln('M80 -156 C74 -150 70 -142 66 -134', 5, mane, .7)}
  ${eye(94, -136)}${dot(104, -118, 1.6, C.ink, .7)}${blush(92, -122, 4.5, 2.6)}`) }
PI.dog = () => wob(`${ln('M-42 -44 C-58 -48 -60 -62 -54 -70', 9, '#d9a066')}${ln('M-42 -44 C-58 -48 -60 -62 -54 -70', 2, C.ochreD, .5)}
  ${[-34, 16].map(x => sk(`M${x} -22 H${x + 14} V-4 Q${x + 7} 3 ${x} -4 Z`, '#cf9658', 2.2, C.ochreD)).join('')}
  ${sk('M-44 -38 C-46 -64 -10 -66 14 -62 C40 -58 48 -40 34 -22 C10 -8 -42 -12 -44 -38 Z', '#dfaa70', 3, C.ochreD)}
  <path d="M-30 -20 C-10 -12 14 -12 30 -22 C10 -6 -20 -6 -30 -20 Z" fill="#f4dcb8" opacity=".6"/>
  ${sk('M16 -66 C14 -92 36 -94 56 -90 C66 -86 70 -70 66 -58 C54 -50 28 -50 20 -56 Z', '#dfaa70', 3, C.ochreD)}
  ${sk('M52 -76 C66 -80 76 -70 70 -58 C62 -56 54 -60 52 -76 Z', '#f4dcb8', 2.2, C.ochreD)}${dot(70, -72, 3.4, C.ink)}
  ${sk('M28 -88 C10 -92 8 -64 18 -52 C26 -58 32 -74 28 -88 Z', '#a8763e', 2.4, C.ochreD)}
  ${eye(48, -78)}${blush(44, -62, 4.6, 2.8)}${ln('M62 -62 q-4 4 -9 1', 1.6, C.ink2, .7)}`)
PI.cat = () => wob(`${ln('M-52 -36 C-96 -30 -100 -90 -76 -96', 12, '#e8a85a')}${ln('M-52 -36 C-96 -30 -100 -90 -76 -96', 2, C.ochreD, .5)}${ln('M-90 -62 l8 -3 M-86 -80 l8 -2', 2.4, '#b87430', .8)}
  ${[-30, 14].map(x => sk(`M${x} -28 H${x + 14} V-6 Q${x + 7} 2 ${x} -6 Z`, '#f2b872', 2.2, C.ochreD)).join('')}
  ${sk('M-54 -40 C-56 -76 -4 -78 26 -64 C50 -52 38 -22 6 -8 C-30 -2 -52 -16 -54 -40 Z', '#f4bc78', 3, C.ochreD)}
  ${ln('M-30 -68 l6 14 M-10 -72 l4 16 M10 -68 l2 12', 3, '#c9803c', .8)}
  ${sk('M6 -100 L8 -134 L34 -110 Z', '#f4bc78', 2.4, C.ochreD)}${sk('M62 -100 L60 -134 L34 -110 Z', '#f4bc78', 2.4, C.ochreD)}
  <path d="M12 -108 L12 -122 L24 -110 Z M56 -108 L56 -122 L44 -110 Z" fill="#f4a0a0" opacity=".85"/>
  ${sk('M6 -84 C6 -112 62 -112 62 -84 C62 -58 6 -58 6 -84 Z', '#f6c488', 3, C.ochreD)}
  ${ln('M26 -106 l3 7 M34 -108 l0 8 M42 -106 l-3 7', 2.2, '#c9803c', .8)}
  ${eye(22, -82, 3.4)}${eye(46, -82, 3.4)}${blush(14, -72, 5, 3)}${blush(54, -72, 5, 3)}
  <path d="M34 -76 L30 -72 L38 -72 Z" fill="${C.rouge}"/>${ln('M34 -72 q-5 7 -10 3 M34 -72 q5 7 10 3', 1.6, C.ink2, .8)}
  ${ln('M8 -76 L-8 -80 M8 -70 L-8 -68 M60 -76 L76 -80 M60 -70 L76 -68', 1.4, C.ink2, .55)}`)
