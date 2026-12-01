// 国风团团、圆圆、乌龟爷爷：简单墨线 + 平涂淡彩的古风童子。
// 颜色身份不变：圆圆红、团团蓝，黄黄的黏土团子脑袋。类名和简洁版一致（.chr .bodyg .head .eyes .arm-l ...），动画可沿用。

import { C, ln, sh, dot } from './theme.js'

const SVGNS = 'http://www.w3.org/2000/svg'
const ROLE_OF = { yuanyuan: '圆圆', tuantuan: '团团', turtle: '乌龟爷爷' }
const SKIN = '#fdeedd', HAIR = '#6e6963', LN = '#6a4c3e'
const bl = (d, w = 2.2, c = LN, o = 1) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" opacity="${o}"/>`
const bs = (d, fill, w = 2.2) => `<path d="${d}" fill="${fill}"/>${bl(d, w)}`

function dumpling(kind) {
  const girl = kind === 'yuanyuan'
  const cloth = girl ? '#e0645a' : '#5a86ba', sash = '#f0cf80', HR = '#8f8a83'
  const tube = (d) => `<path d="${d}" fill="none" stroke="${LN}" stroke-width="21" stroke-linecap="round"/><path d="${d}" fill="none" stroke="${cloth}" stroke-width="17.5" stroke-linecap="round"/>`
  const hnd = (x, y) => `<circle cx="${x}" cy="${y}" r="6.6" fill="${SKIN}" stroke="${LN}" stroke-width="1.5"/>`
  const armL = girl ? `<g class="arm arm-l">${tube('M82 138 Q64 150 52 164')}${hnd(49, 168)}</g>` : `<g class="arm arm-l">${tube('M82 138 Q84 156 98 160')}${hnd(104, 160)}</g>`
  const armR = girl ? `<g class="arm arm-r">${tube('M118 138 Q142 134 150 112')}${hnd(152, 104)}</g>` : `<g class="arm arm-r">${tube('M118 138 Q116 156 102 160')}${hnd(98, 161)}</g>`
  const armUp = `<g class="arm arm-up">${tube('M118 138 Q142 134 150 112')}${hnd(152, 104)}<g class="inhand" transform="translate(152 104)"></g></g>`
  const body = `${bs('M78 130 Q100 123 122 130 L138 178 Q100 188 62 178 Z', cloth, 1.8)}${bs('M86 127 L102 152 L116 127 Q101 122 86 127 Z', '#fffaf0', 1.5)}${bl('M70 156 Q100 164 130 156', 8, sash, .95)}${bl('M104 160 q7 7 3 15 M104 160 q-4 9 -10 13', 1.8, sash)}`
  const shoe = (x, y, r) => `<g transform="rotate(${r} ${x} ${y})">${bs(`M${x - 12} ${y} Q${x} ${y - 8} ${x + 12} ${y} Q${x + 11} ${y + 7} ${x} ${y + 7} Q${x - 12} ${y + 7} ${x - 12} ${y} Z`, '#6b5446', 1.5)}</g>`
  const legs = `<g class="legs"><g class="leg leg-l" style="transform-origin:86px 180px">${shoe(84, 182, -8)}</g><g class="leg leg-r" style="transform-origin:116px 180px">${shoe(118, girl ? 185 : 183, 8)}</g></g>`
  const tie = (x, y) => `<rect x="${x - 7}" y="${y}" width="14" height="6" rx="3" fill="${C.cinnabar}" stroke="${LN}" stroke-width="1.2"/>`
  const top = girl
    ? `<circle cx="50" cy="48" r="17" fill="${HR}" stroke="${LN}" stroke-width="1.5"/><circle cx="150" cy="48" r="17" fill="${HR}" stroke="${LN}" stroke-width="1.5"/>${tie(58, 56)}${tie(142, 56)}<g filter="url(#ink-soft)"><circle cx="46" cy="52" r="9" fill="#4a4743" opacity=".3"/><circle cx="146" cy="52" r="9" fill="#4a4743" opacity=".3"/></g>`
    : `<circle cx="100" cy="30" r="13" fill="${HR}" stroke="${LN}" stroke-width="1.5"/>${tie(100, 38)}${bl('M101 18 C102 8 104 2 108 -2', 2.2, '#5a8a40')}<path d="M105 2 C113 -11 128 -8 130 -2 C122 6 112 8 105 2 Z" fill="#94c474" stroke="${LN}" stroke-width="1.5"/>`
  const HEADP = 'M44 90 C42 54 70 38 100 38 C130 38 158 54 156 90 C156 118 130 136 100 136 C70 136 44 118 44 90 Z'
  const eyes = girl
    ? `<circle cx="76" cy="104" r="4.6" fill="#3a2a22"/><circle cx="124" cy="104" r="4.6" fill="#3a2a22"/><circle cx="77.5" cy="102.4" r="1.5" fill="#fff"/><circle cx="125.5" cy="102.4" r="1.5" fill="#fff"/>${bl('M68 93 Q76 89 84 93 M116 93 Q124 89 132 93', 1.3, LN, .8)}`
    : `<path d="M67 106 Q76 97 85 106" stroke="#3a2a22" stroke-width="2.6" fill="none" stroke-linecap="round"/><path d="M115 106 Q124 97 133 106" stroke="#3a2a22" stroke-width="2.6" fill="none" stroke-linecap="round"/>`
  return `<ellipse cx="100" cy="193" rx="42" ry="6" fill="${C.ink2}" opacity=".13"/>
  <g class="bodyg"><g transform="rotate(${girl ? 3 : -4} 100 190)">${legs}${armL}<g class="torso">${body}</g><g class="coat-slot"></g>${armR}
    <g class="head"><g transform="rotate(${girl ? -6 : 5} 100 130)">
      ${top}
      <path d="${HEADP}" fill="${SKIN}"/>${bl(HEADP, 1.8)}
      <path d="M43 92 C36 50 66 34 100 34 C134 34 164 50 157 92 C152 74 142 66 128 62 C118 70 106 64 100 60 C92 66 80 70 72 62 C58 66 48 76 43 92 Z" fill="${HR}" stroke="${LN}" stroke-width="1.5"/>
      <g filter="url(#ink-soft)"><path d="M52 70 C60 50 84 44 100 44 C84 56 70 62 52 70 Z" fill="#4a4743" opacity=".35"/></g>
      ${bl('M47 94 C44 106 47 114 52 118 M153 94 C156 106 153 114 148 118', 1.5, HR)}
      <g class="eyes">${eyes}</g>
      <ellipse cx="${girl ? 60 : 64}" cy="116" rx="${girl ? 17 : 13}" ry="${girl ? 10 : 8}" fill="url(#ink-blush)" opacity="${girl ? 1 : .75}" transform="rotate(-8 60 116)"/><ellipse cx="${girl ? 141 : 137}" cy="117" rx="${girl ? 15 : 12}" ry="${girl ? 9 : 7}" fill="url(#ink-blush)" opacity="${girl ? .85 : .65}" transform="rotate(8 140 117)"/>
      <path class="m-closed" d="${girl ? 'M94 118 Q100 124 106 118' : 'M95 119 Q100 122 105 119'}" stroke="#9a4a3a" stroke-width="2" fill="none" stroke-linecap="round"/>
      <ellipse class="m-open" cx="100" cy="120" rx="4.6" ry="4.2" fill="#b0483a"/>
      <g class="hat-slot"></g>
    </g></g><g class="neck-slot"></g>${armUp}
  </g></g>`
}

function turtle() {
  const G = '#9bbb98', G2 = '#bfd8a4'
  return `<ellipse cx="120" cy="192" rx="92" ry="7" fill="${C.ink2}" opacity=".13"/>
  <g class="bodyg">
    ${bs('M58 174 a15 11 0 1 1 30 0 a15 11 0 1 1 -30 0 Z', G2, 2)}${bs('M142 176 a15 11 0 1 1 30 0 a15 11 0 1 1 -30 0 Z', G2, 2)}
    ${bs('M30 168 Q112 192 196 168 Q112 176 30 168 Z', '#eadcb4', 2)}
    ${bs('M30 170 C24 98 70 60 116 60 C164 60 198 100 196 170 Z', G, 2.6)}
    <g filter="url(#ink-soft)"><ellipse cx="96" cy="100" rx="40" ry="18" fill="#6f957e" opacity=".3"/></g>
    ${ln('M96 86 L134 86 L150 116 L134 146 L96 146 L80 116 Z', 2.4, LN, .8)}${ln('M96 86 L84 70 M134 86 L146 72 M150 116 L190 122 M80 116 L40 122 M96 146 L88 166 M134 146 L142 166', 2.2, LN, .6)}
    ${ln('M214 192 L216 130 Q216 112 232 118 Q238 122 234 130', 4.4, '#8a6a46')}
    <path d="M186 148 C196 150 204 142 206 128" fill="none" stroke="${LN}" stroke-width="30" stroke-linecap="round"/><path d="M186 148 C196 150 204 142 206 128" fill="none" stroke="${G2}" stroke-width="26.5" stroke-linecap="round"/>
    ${ln('M190 146 q4 -2 6 -8 M194 150 q5 -2 8 -9', 1.2, LN, .4)}
    <g transform="translate(198 100) scale(1.12)">
      <path d="M-30 6 C-34 -22 -14 -36 2 -36 C22 -36 36 -20 32 6 C30 26 14 34 0 34 C-18 34 -28 24 -30 6 Z" fill="${G2}" stroke="${LN}" stroke-width="2"/>
      <g filter="url(#ink-soft)"><ellipse cx="-4" cy="-24" rx="18" ry="7" fill="#8fb27e" opacity=".35"/></g>
      <g class="eyes">${ln('M-21 0 Q-14 -8 -7 0', 2.6, '#3a2a22')}${ln('M7 0 Q14 -8 21 0', 2.6, '#3a2a22')}</g>
      ${ln('M-24 -12 Q-14 -22 -4 -12', 6, '#fffaf0')}${ln('M4 -12 Q14 -22 24 -12', 6, '#fffaf0')}${ln('M-24 -12 Q-14 -22 -4 -12 M4 -12 Q14 -22 24 -12', 1, LN, .4)}
      ${ln('M-12 -26 q12 -5 24 0 M-8 -21 q9 -4 18 0', 1.2, LN, .45)}
      <circle cx="-3" cy="10" r="1.3" fill="${LN}" opacity=".7"/><circle cx="3" cy="10" r="1.3" fill="${LN}" opacity=".7"/>
      <ellipse cx="-20" cy="12" rx="12" ry="7.5" fill="url(#ink-blush)" opacity=".8"/><ellipse cx="21" cy="13" rx="11" ry="7" fill="url(#ink-blush)" opacity=".7"/>
      <path class="m-closed" d="M-9 16 Q0 25 9 16" stroke="#8a3b2a" stroke-width="2.2" fill="none" stroke-linecap="round"/><ellipse class="m-open" cx="0" cy="20" rx="6" ry="5" fill="#b0483a"/>
      <path d="M-7 27 Q-8 42 0 48 Q8 42 7 27 Q0 33 -7 27 Z" fill="#fffaf0" stroke="${LN}" stroke-width="1.3"/>${ln('M-3 34 q3 6 0 10 M3 34 q-3 6 0 10', 1, LN, .4)}
    </g>
    <circle cx="214" cy="136" r="8.5" fill="#bfd8a4" stroke="${LN}" stroke-width="1.5"/>${ln('M210 131 l-2 -4 M214 130 l0 -5 M218 131 l2 -4', 1.3, LN, .8)}
  </g>`
}

/** 画一个国风角色，接口和 characters.js 的 character() 一样（穿戴/拿东西暂时沿用简洁版的零件，样张里没有用到） */
export function inkCharacter(name, { size = '10rem', cls = '' } = {}) {
  const el = document.createElementNS(SVGNS, 'svg')
  el.setAttribute('viewBox', name === 'turtle' ? '0 0 240 200' : '0 0 200 200')
  el.setAttribute('class', `chr ink chr-${name} ${cls}`)
  el.dataset.role = ROLE_OF[name]
  el.style.width = size; el.style.height = 'auto'
  el.innerHTML = `<g filter="url(#ink-wob)">${name === 'turtle' ? turtle() : dumpling(name)}</g>`
  return el
}
