// 喜乐小镇 第18批零件。原点 (0,0)=脚底中心，往上是负 y。风格同 scenery.js。
export const P18 = {}
export const BOX18 = {}
const FK = 'XileKai,STKaiti,KaiTi,serif'
const dk = (o = 0.2) => `fill="#000" opacity="${o}"`

// ---------- 景物 ----------
P18.greatwall = () => {
  const ridge = 'M-250 -30 C-200 -40 -180 -100 -130 -100 S-80 -150 -40 -150 S0 -95 40 -100 S90 -175 130 -172 S200 -120 250 -125'
  const tower = (x, y) => `<g transform="translate(${x} ${y})"><rect x="-26" y="-56" width="52" height="62" fill="#b6a28c" stroke="#6e5f52" stroke-width="3"/>
    ${[-26, -8, 10].map(a => `<rect x="${a}" y="-67" width="16" height="12" fill="#b6a28c" stroke="#6e5f52" stroke-width="3"/>`).join('')}
    <rect x="-11" y="-42" width="22" height="26" rx="11" fill="#4a3d34"/><path d="M-26 -30 L26 -30" stroke="#8a7968" stroke-width="2"/></g>`
  return `<path d="M-262 0 L-262 -70 Q-200 -130 -150 -120 Q-90 -185 -40 -200 Q20 -160 60 -150 Q110 -215 150 -232 Q210 -190 262 -150 L262 0 Z" fill="#a9c0a0"/>
  <path d="${ridge} L250 0 L-250 0 Z" fill="#86a566"/>
  <path d="M-250 -10 Q-150 -50 -60 -40 Q40 -30 120 -60 Q200 -80 250 -60 L250 0 L-250 0Z" fill="#6f9558"/>
  <path d="${ridge}" stroke="#6e5f52" stroke-width="28" fill="none" stroke-linejoin="round"/>
  <path d="${ridge}" stroke="#ad9a84" stroke-width="22" fill="none" stroke-linejoin="round"/>
  <path d="${ridge}" stroke="#8a7968" stroke-width="2" stroke-dasharray="13 9" fill="none" transform="translate(0 -3)"/>
  <path d="${ridge}" stroke="#8a7968" stroke-width="2" stroke-dasharray="13 9" stroke-dashoffset="7" fill="none" transform="translate(0 5)"/>
  <path d="${ridge}" stroke="#ad9a84" stroke-width="9" stroke-dasharray="11 9" fill="none" transform="translate(0 -15)"/>
  ${tower(-130, -96)}${tower(130, -168)}
  <g fill="#5e8a48">${[[-200, -34], [-60, -22], [70, -40], [200, -40]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="12"/><rect x="${x - 2}" y="${y}" width="4" height="10" fill="#6e5236"/>`).join('')}</g>`
}
BOX18.greatwall = '-270 -250 540 258'

P18.palm = () => {
  const frond = a => `<g transform="rotate(${a})"><path d="M0 0 Q40 -42 100 6 Q54 -14 0 8 Z" fill="#4f9a48"/><path d="M0 2 Q50 -22 98 6" stroke="#2f7a38" stroke-width="3" fill="none"/></g>`
  return `<ellipse cx="0" cy="-4" rx="60" ry="10" fill="#f1dca0"/>
  <path d="M-8 0 Q-16 -80 14 -150 L28 -146 Q4 -80 12 0 Z" fill="#a8763e" stroke="#7a5230" stroke-width="3" stroke-linejoin="round"/>
  <g stroke="#7a5230" stroke-width="3">${[-26, -50, -74, -98, -122].map((y, i) => `<path d="M${-5 + i * -1.2 + (i * 4)} ${y} l18 -2"/>`).join('')}</g>
  <g transform="translate(22 -150)">${[-170, -135, -100, -70, -35, -5].map(frond).join('')}
  <circle cx="-8" cy="8" r="13" fill="#7a5230"/><circle cx="12" cy="10" r="13" fill="#6a4426"/><circle cx="2" cy="22" r="13" fill="#7a5230"/>
  <circle cx="-12" cy="4" r="4" fill="#a8763e"/><circle cx="8" cy="6" r="4" fill="#9a6a3a"/></g>`
}
BOX18.palm = '-110 -255 235 265'

P18.icelantern = () => {
  const ice = '#bfe6fb', ed = '#7fc0e6'
  return `<ellipse cx="0" cy="-80" rx="130" ry="95" fill="#e0f6ff" opacity=".6"/><ellipse cx="0" cy="-80" rx="95" ry="70" fill="#fff6c8" opacity=".35"/>
  <path d="M-100 0 L-90 -14 L90 -14 L100 0 Z" fill="#eaf8ff" stroke="${ed}" stroke-width="3"/>
  <g fill="${ice}" stroke="${ed}" stroke-width="4" stroke-linejoin="round">
  <rect x="-90" y="-100" width="180" height="88"/>
  <rect x="-98" y="-170" width="46" height="150"/><path d="M-98 -170 L-75 -208 L-52 -170 Z"/>
  <rect x="52" y="-170" width="46" height="150"/><path d="M52 -170 L75 -208 L98 -170 Z"/>
  <rect x="-30" y="-150" width="60" height="140"/><path d="M-30 -150 L0 -200 L30 -150 Z"/></g>
  <g fill="${ice}" stroke="${ed}" stroke-width="3">${[-90, -66, -42, 14, 38, 62].map(x => `<rect x="${x}" y="-112" width="16" height="14"/>`).join('')}</g>
  <path d="M-22 -14 L-22 -60 Q0 -86 22 -60 L22 -14 Z" fill="#fff3b0" stroke="#f2c14e" stroke-width="3"/>
  ${[-75, 75].map(x => `<path d="M${x - 8} -130 L${x - 8} -146 Q${x} -158 ${x + 8} -146 L${x + 8} -130 Z" fill="#fff3b0" stroke="#f2c14e" stroke-width="2.5"/>`).join('')}
  <path d="M0 -122 L0 -166" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".8"/><path d="M-84 -90 L-84 -50 M-56 -158 L-56 -120 M56 -158 L56 -120" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".85"/>
  <g fill="#fff">${[[-112, -150], [112, -120], [0, -224], [-120, -60], [118, -60]].map(([x, y]) => `<path d="M${x} ${y - 10} Q${x} ${y} ${x + 10} ${y} Q${x} ${y} ${x} ${y + 10} Q${x} ${y} ${x - 10} ${y} Q${x} ${y} ${x} ${y - 10} Z"/>`).join('')}</g>`
}
BOX18.icelantern = '-140 -235 280 240'

P18.whitecrane = () => `<path d="M-6 -104 L-8 -10 M12 -100 L16 -8" stroke="#f08a9a" stroke-width="5" stroke-linecap="round"/>
  <path d="M-8 -10 l-12 8 M-8 -10 l0 8 M-8 -10 l10 8 M16 -8 l-10 8 M16 -8 l4 8 M16 -8 l14 6" stroke="#f08a9a" stroke-width="3.5" stroke-linecap="round"/>
  <path d="M-44 -112 L-82 -102 L-70 -94 L-84 -88 L-44 -92 Z" fill="#2a2a2e"/>
  <path d="M34 -128 C60 -140 40 -168 56 -186" stroke="#d9d0cc" stroke-width="17" fill="none" stroke-linecap="round"/><path d="M34 -128 C60 -140 40 -168 56 -186" stroke="#fff" stroke-width="12" fill="none" stroke-linecap="round"/>
  <ellipse cx="0" cy="-108" rx="50" ry="30" fill="#fff" stroke="#d9d0cc" stroke-width="3"/>
  <path d="M-34 -112 Q-6 -92 30 -104 Q8 -86 -30 -96 Z" fill="#fff" stroke="#d9d0cc" stroke-width="2"/>
  <path d="M-48 -108 Q-30 -88 -2 -92 L-22 -100 Z" fill="#2a2a2e"/>
  <circle cx="60" cy="-192" r="13" fill="#fff" stroke="#d9d0cc" stroke-width="3"/><path d="M50 -202 Q60 -212 71 -203 Q61 -198 50 -202 Z" fill="#e0402f"/><circle cx="68" cy="-193" r="4.5" fill="#e0402f"/><circle cx="68" cy="-193" r="2" fill="#2a2420"/>
  <path d="M72 -190 L108 -180 L72 -184 Z" fill="#2a2a2e"/>`
BOX18.whitecrane = '-95 -218 210 228'

P18.navelorange = () => `<circle cx="0" cy="-48" r="46" fill="#f39a2b"/><path d="M-30 -20 Q0 4 34 -16 Q46 -30 44 -48 Q40 -4 0 2 Q-24 4 -30 -20Z" fill="#d9801a" opacity=".5"/>
  <circle cx="-16" cy="-66" r="9" fill="#f9c474" opacity=".75"/>
  <g fill="#e0801a" opacity=".6">${[[-26, -42], [-8, -56], [20, -64], [30, -40], [-30, -22], [4, -80]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.8"/>`).join('')}</g>
  <ellipse cx="12" cy="-28" rx="11" ry="9" fill="#d9801a"/><ellipse cx="12" cy="-28" rx="6" ry="5" fill="#f6b24a"/><path d="M8 -30 Q12 -26 16 -30" stroke="#c4601a" stroke-width="2" fill="none"/>
  <path d="M0 -94 l3 -10" stroke="#5a3a26" stroke-width="4" stroke-linecap="round"/><path d="M4 -98 q22 -16 38 -4 q-18 14 -38 4 Z" fill="#5e9450" stroke="#437a38" stroke-width="2"/>`
BOX18.navelorange = '-56 -116 114 122'

// ---------- 小店 ----------
P18.shopshelf = () => `<rect x="-200" y="-330" width="400" height="320" fill="#b98a4e"/>
  <rect x="-200" y="-330" width="400" height="320" fill="none" stroke="#8a5a36" stroke-width="3"/>
  <path d="M-110 -330 L-110 -10 M0 -330 L0 -10 M110 -330 L110 -10" stroke="#a8793f" stroke-width="2" opacity=".7"/>
  ${[-20, -128, -236].map(y => `<rect x="-206" y="${y}" width="412" height="14" rx="3" fill="#e0b678" stroke="#8a5a36" stroke-width="3"/><rect x="-206" y="${y + 8}" width="412" height="6" fill="#c99a5e"/><rect x="-196" y="${y + 14}" width="392" height="9" fill="#000" opacity=".12"/>`).join('')}
  <rect x="-214" y="-336" width="428" height="20" rx="4" fill="#d9a766" stroke="#8a5a36" stroke-width="3"/>
  <rect x="-214" y="-336" width="16" height="336" fill="#c99a5e" stroke="#8a5a36" stroke-width="3"/><rect x="198" y="-336" width="16" height="336" fill="#c99a5e" stroke="#8a5a36" stroke-width="3"/>
  <rect x="-214" y="-8" width="428" height="8" fill="#8a5a36"/>`
BOX18.shopshelf = '-222 -344 444 352'

P18.counter = () => `<rect x="-200" y="-134" width="400" height="134" fill="#b9824a" stroke="#7a4e28" stroke-width="3"/>
  ${[-130, -65, 0, 65, 130].map(x => `<path d="M${x} -134 L${x} 0" stroke="#9a6a3a" stroke-width="2"/>`).join('')}
  ${[-165, -32, 100].map(x => `<rect x="${x - 26}" y="-108" width="${x === -32 ? 114 : 92}" height="84" rx="6" fill="#c99a5e" stroke="#7a4e28" stroke-width="3"/>`).join('')}
  <rect x="-216" y="-152" width="432" height="22" rx="5" fill="#e0b678" stroke="#7a4e28" stroke-width="3"/><rect x="-216" y="-138" width="432" height="8" rx="3" fill="#c99a5e"/>
  <rect x="-200" y="-6" width="400" height="6" fill="#7a4e28"/>`
BOX18.counter = '-224 -160 448 166'

P18.coinjar = () => `<rect x="-44" y="-100" width="88" height="100" rx="18" fill="#dff1f7" opacity=".75" stroke="#8fc3d6" stroke-width="3.5"/>
  <g stroke="#b8860b" stroke-width="2.5">${[[-24, -10], [4, -10], [-10, -22], [20, -24], [-30, -26], [-2, -36]].map(([x, y], i) => `<ellipse cx="${x}" cy="${y}" rx="15" ry="${i % 2 ? 9 : 12}" fill="${i % 3 ? '#f2c14e' : '#dfe3e6'}" transform="rotate(${i * 25 - 20} ${x} ${y})"/>`).join('')}</g>
  <rect x="-48" y="-120" width="96" height="22" rx="6" fill="#e0402f" stroke="#a8241a" stroke-width="3"/><rect x="-22" y="-113" width="44" height="8" rx="4" fill="#4a1a14"/>
  <path d="M-34 -88 L-34 -48" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".8"/>
  <ellipse cx="14" cy="-72" rx="8" ry="10" fill="#f2c14e" stroke="#b8860b" stroke-width="2.5" transform="rotate(20 14 -72)"/>`
BOX18.coinjar = '-58 -128 116 134'

P18.coin1 = () => `<circle cx="0" cy="-26" r="26" fill="#aeb6bf"/><circle cx="0" cy="-26" r="22" fill="#e6eaee" stroke="#c4cad1" stroke-width="2"/>
  <text x="0" y="-15" text-anchor="middle" font-size="30" font-weight="900" fill="#7a838c" font-family="Arial,Helvetica,sans-serif">1</text>
  <path d="M-16 -36 Q-8 -46 6 -46" stroke="#fff" stroke-width="3.5" fill="none" stroke-linecap="round"/>`
BOX18.coin1 = '-32 -58 64 64'

// ---------- 零食/小物 ----------
P18.popsicle = (c = '#f58aa8') => `<rect x="-7" y="-62" width="14" height="62" rx="5" fill="#e6c48a" stroke="#c4a060" stroke-width="2.5"/>
  <path d="M-24 -70 L-24 -122 Q-24 -148 0 -148 Q24 -148 24 -122 L24 -70 Q24 -62 16 -62 L-16 -62 Q-24 -62 -24 -70 Z" fill="${c}"/>
  <path d="M-24 -100 Q-12 -90 0 -100 Q12 -90 24 -100 L24 -122 Q24 -148 0 -148 Q-24 -148 -24 -122 Z" fill="#fff" opacity=".28"/>
  <path d="M-14 -126 L-14 -86" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".7"/><path d="M24 -128 q-10 4 -4 12 q-6 4 4 8" fill="#fff"/>`
BOX18.popsicle = '-32 -154 64 158'

P18.icecream = (c = '#f9a8c0') => `<path d="M-30 -92 L0 0 L30 -92 Z" fill="#e0a252" stroke="#b8742e" stroke-width="3" stroke-linejoin="round"/>
  <path d="M-20 -92 L10 -20 M-6 -92 L16 -40 M8 -92 L22 -62 M20 -92 L-12 -22 M6 -92 L-22 -58 M-6 -92 L-26 -74" stroke="#b8742e" stroke-width="2.5"/>
  <circle cx="-26" cy="-98" r="20" fill="#fff3d6"/><circle cx="26" cy="-98" r="20" fill="#fff3d6"/><path d="M-42 -96 Q0 -80 42 -96 L40 -88 Q0 -72 -40 -88 Z" fill="#fff3d6"/>
  <circle cx="0" cy="-128" r="32" fill="${c}"/><circle cx="-12" cy="-138" r="8" fill="#fff" opacity=".5"/>
  <path d="M-30 -112 Q-22 -98 -14 -108 Q0 -90 12 -108 Q22 -92 30 -112" fill="${c}"/>
  <circle cx="4" cy="-168" r="9" fill="#d63a2c"/><path d="M4 -176 q4 -10 12 -12" stroke="#5e9450" stroke-width="3" fill="none"/><circle cx="1" cy="-171" r="2.5" fill="#fff" opacity=".7"/>`
BOX18.icecream = '-52 -190 104 194'

P18.strawhat = () => `<ellipse cx="0" cy="-22" rx="92" ry="22" fill="#e8c46a" stroke="#b8923e" stroke-width="3"/>
  <path d="M-52 -26 Q-54 -90 0 -92 Q54 -90 52 -26 Q0 -8 -52 -26 Z" fill="#f2d078" stroke="#b8923e" stroke-width="3"/>
  <path d="M-53 -38 Q0 -22 53 -38 L52 -26 Q0 -8 -52 -26 Z" fill="#d63a2c"/><path d="M-40 -66 Q0 -58 40 -66 M-46 -52 Q0 -42 46 -52" stroke="#d1a94e" stroke-width="2.5" fill="none"/>
  <path d="M-70 -20 Q0 -4 70 -20 M-84 -26 Q0 -6 84 -26" stroke="#c4a04a" stroke-width="2" fill="none"/><path d="M20 -34 q12 -16 20 -6 q-4 10 -18 8" fill="#d63a2c"/>
  <ellipse cx="-20" cy="-74" rx="12" ry="6" fill="#fff" opacity=".35"/>`
BOX18.strawhat = '-98 -98 196 120'

P18.raincoat = (c = '#f6c744') => `<path d="M-62 -108 L-96 -40 L-72 -28 L-44 -72 L-48 0 L48 0 L44 -72 L72 -28 L96 -40 L62 -108 Z" fill="${c}" stroke="#000" stroke-opacity=".15" stroke-width="3" stroke-linejoin="round"/>
  <path d="M-48 -10 L48 -10 L48 0 L-48 0Z" ${dk(0.12)}/>
  <path d="M0 -108 L0 -2" stroke="#000" stroke-opacity=".22" stroke-width="3"/>
  ${[-78, -52, -26].map(y => `<circle cx="10" cy="${y + 0}" r="0"/>`).join('')}
  <g fill="#fff" stroke="#000" stroke-opacity=".2" stroke-width="2">${[-82, -58, -34].map(y => `<circle cx="-12" cy="${y}" r="5.5"/>`).join('')}</g>
  <rect x="14" y="-56" width="28" height="24" rx="5" fill="#000" opacity=".1"/>
  <path d="M-86 -44 L-70 -34" stroke="#fff" stroke-width="5" opacity=".7"/>
  <path d="M-52 -112 Q-54 -160 0 -162 Q54 -160 52 -112 Q40 -104 0 -104 Q-40 -104 -52 -112 Z" fill="${c}" stroke="#000" stroke-opacity=".15" stroke-width="3"/>
  <ellipse cx="0" cy="-128" rx="32" ry="30" fill="#000" opacity=".28"/><ellipse cx="0" cy="-128" rx="32" ry="30" fill="none" stroke="#fff" stroke-opacity=".6" stroke-width="4"/>
  <path d="M-34 -152 Q-6 -158 24 -152" stroke="#fff" stroke-width="4" fill="none" opacity=".5" stroke-linecap="round"/>`
BOX18.raincoat = '-104 -170 208 176'

P18.rainboots = (c = '#e0402f') => {
  const boot = x => `<g transform="translate(${x} 0)"><path d="M-20 -78 L18 -78 L18 -26 Q58 -26 60 -8 Q60 0 50 0 L-20 0 Z" fill="${c}" stroke="#000" stroke-opacity=".15" stroke-width="3" stroke-linejoin="round"/>
    <rect x="-24" y="-86" width="46" height="16" rx="6" fill="${c}" stroke="#000" stroke-opacity=".15" stroke-width="3"/><rect x="-24" y="-86" width="46" height="16" rx="6" fill="#fff" opacity=".25"/>
    <path d="M-20 -10 L55 -10 L58 0 L-20 0Z" fill="#fff"/><path d="M-20 -10 L55 -10" stroke="#000" stroke-opacity=".15" stroke-width="2"/>
    <path d="M-10 -66 L-10 -30" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".5"/><circle cx="0" cy="-45" r="6" fill="#ffd23f"/><circle cx="0" cy="-45" r="2.5" fill="${c}"/></g>`
  return boot(-58) + boot(26)
}
BOX18.rainboots = '-90 -92 176 98'

P18.mittens = (c = '#e0402f') => {
  const m = s => `<g transform="scale(${s} 1)"><path d="M-30 -20 L-30 -64 Q-36 -118 -2 -118 Q32 -118 30 -66 L30 -42 Q56 -50 56 -68 Q50 -80 34 -72 L30 -20 Z" fill="${c}" stroke="#000" stroke-opacity=".15" stroke-width="3" stroke-linejoin="round"/>
    <path d="M-30 -20 L-30 -64 Q-36 -118 -2 -118 Q32 -118 30 -66 L30 -20 Z" fill="${c}"/>
    <rect x="-32" y="-28" width="64" height="28" rx="6" fill="#fff8ec" stroke="#000" stroke-opacity=".12" stroke-width="3"/><path d="M-20 -26 L-20 -2 M-8 -26 L-8 -2 M4 -26 L4 -2 M16 -26 L16 -2" stroke="#e0c8a0" stroke-width="3"/>
    <path d="M0 -62 C-16 -76 -20 -92 -8 -92 Q0 -92 0 -84 Q0 -92 8 -92 C20 -92 16 -76 0 -62 Z" fill="#fff"/><path d="M-20 -108 Q-16 -114 -8 -114" stroke="#fff" stroke-width="4" fill="none" opacity=".6" stroke-linecap="round"/></g>`
  return `<path d="M-52 -118 Q0 -170 52 -118" stroke="#fde68a" stroke-width="3" fill="none" stroke-dasharray="1 0"/>` + `<g transform="translate(-62 0)">${m(1)}</g><g transform="translate(62 0)">${m(-1)}</g>`
}
BOX18.mittens = '-132 -126 264 132'

P18.hotwaterbag = () => `<rect x="-26" y="-152" width="30" height="34" rx="4" fill="#f4b73c" stroke="#b8860b" stroke-width="3"/><rect x="-30" y="-166" width="38" height="16" rx="5" fill="#f4b73c" stroke="#b8860b" stroke-width="3"/>
  <path d="M-50 -92 Q-50 -128 -20 -128 L26 -128 Q54 -128 54 -92 L54 -26 Q54 0 26 0 L-22 0 Q-50 0 -50 -26 Z" fill="#f48fb1" stroke="#c4607f" stroke-width="3.5" stroke-linejoin="round"/>
  <path d="M-46 -116 Q-4 -104 50 -116 M-48 -106 Q-4 -92 52 -106" stroke="#c4607f" stroke-width="2.5" fill="none"/>
  <g fill="#fff">${[[-24, -76], [14, -84], [30, -50], [-28, -34], [4, -40], [24, -16], [-6, -14]].map(([x, y]) => `<path d="M${x} ${y + 7} C${x - 12} ${y - 2} ${x - 8} ${y - 10} ${x} ${y - 4} C${x + 8} ${y - 10} ${x + 12} ${y - 2} ${x} ${y + 7} Z"/>`).join('')}</g>
  <path d="M-42 -90 L-42 -36" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".5"/>`
BOX18.hotwaterbag = '-62 -172 124 178'

P18.candy = () => {
  const cd = (x, y, r, c, c2) => `<g transform="translate(${x} ${y}) rotate(${r})"><path d="M-22 0 L-48 -16 L-48 16 Z M22 0 L48 -16 L48 16 Z" fill="${c2}" stroke="${c}" stroke-width="2"/><circle r="22" fill="${c}"/><path d="M-12 -18 Q-2 0 -12 18 M2 -22 Q12 0 2 22" stroke="#fff" stroke-width="4" fill="none" opacity=".75"/><circle cx="-8" cy="-10" r="4" fill="#fff" opacity=".6"/></g>`
  return cd(-44, -24, -12, '#e0402f', '#f9a8a0') + cd(44, -24, 14, '#3f87d6', '#a8cdf4') + cd(0, -62, 4, '#f6c744', '#fbe69a')
}
BOX18.candy = '-98 -92 196 98'

P18.lollipop = () => {
  let d = '', k = 1.35
  for (let t = 0.3; t < 25; t += 0.3) d += (d ? 'L' : 'M') + (Math.cos(t) * k * t).toFixed(1) + ' ' + (-110 + Math.sin(t) * k * t).toFixed(1)
  return `<rect x="-3.5" y="-76" width="7" height="76" rx="3" fill="#fff" stroke="#d8d4ca" stroke-width="2"/>
  <circle cx="0" cy="-112" r="38" fill="#f4628a" stroke="#c43a60" stroke-width="3"/><path d="${d}" stroke="#fff" stroke-width="7" fill="none" stroke-linecap="round"/><path d="${d}" stroke="#ffd23f" stroke-width="2.5" fill="none" opacity=".8" transform="rotate(30 0 -110)"/>
  <circle cx="-16" cy="-130" r="6" fill="#fff" opacity=".6"/>
  <path d="M0 -70 L-18 -80 L-16 -62 Z M0 -70 L18 -80 L16 -62 Z" fill="#3f87d6"/><circle cx="0" cy="-70" r="4.5" fill="#3f87d6"/>`
}
BOX18.lollipop = '-46 -156 92 160'

P18.soysauce = () => `<rect x="-14" y="-156" width="28" height="18" rx="4" fill="#e0402f" stroke="#a8241a" stroke-width="2.5"/>
  <path d="M-12 -138 L12 -138 L12 -118 Q34 -108 34 -90 L34 -8 Q34 0 26 0 L-26 0 Q-34 0 -34 -8 L-34 -90 Q-34 -108 -12 -118 Z" fill="#3a2a22" stroke="#1f1510" stroke-width="3"/>
  <rect x="-34" y="-88" width="68" height="62" fill="#e0402f"/><rect x="-30" y="-84" width="60" height="54" fill="none" stroke="#fde68a" stroke-width="2"/>
  <text x="0" y="-48" text-anchor="middle" font-size="22" font-weight="700" fill="#fde68a" font-family="${FK}">酱油</text><circle cx="0" cy="-37" r="3" fill="#fde68a"/>
  <path d="M-26 -108 L-26 -96 M-24 -20 L-24 -6" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".35"/>`
BOX18.soysauce = '-42 -162 84 168'

P18.saltbag = () => `<path d="M-48 -4 Q-56 -52 -44 -108 L44 -108 Q56 -52 48 -4 Q0 6 -48 -4 Z" fill="#fff" stroke="#cfd6e0" stroke-width="3" stroke-linejoin="round"/>
  <path d="M-44 -108 L-44 -100 L-38 -106 L-32 -100 L-26 -106 L-20 -100 L-14 -106 L-8 -100 L-2 -106 L4 -100 L10 -106 L16 -100 L22 -106 L28 -100 L34 -106 L40 -100 L44 -104 L44 -108 Z" fill="#dbe4ee"/>
  <path d="M-52 -84 L52 -84 L54 -30 L-54 -30 Z" fill="#3f87d6"/><rect x="-26" y="-76" width="52" height="38" rx="6" fill="#fff"/>
  <text x="0" y="-47" text-anchor="middle" font-size="30" font-weight="700" fill="#3f87d6" font-family="${FK}">盐</text>
  <path d="M-38 -24 q8 -8 16 0 q8 8 16 0 q8 -8 16 0 q8 8 16 0" stroke="#3f87d6" stroke-width="3" fill="none"/>
  <path d="M-40 -96 L-40 -90" stroke="#fff"/>`
BOX18.saltbag = '-62 -116 124 124'

P18.drinkbottle = () => `<rect x="-17" y="-168" width="34" height="18" rx="5" fill="#fff" stroke="#cfd6e0" stroke-width="2.5"/><path d="M-12 -164 L-12 -154 M-4 -164 L-4 -154 M4 -164 L4 -154 M12 -164 L12 -154" stroke="#cfd6e0" stroke-width="2"/>
  <path d="M-13 -150 L13 -150 L13 -130 Q40 -116 40 -92 L40 -8 Q40 0 32 0 L-32 0 Q-40 0 -40 -8 L-40 -92 Q-40 -116 -13 -130 Z" fill="#fff4dc" stroke="#d8c8a0" stroke-width="3"/>
  <path d="M-34 -100 L34 -100 L36 -8 Q36 -4 30 -4 L-30 -4 Q-36 -4 -36 -8 Z" fill="#f39a2b"/><path d="M-34 -100 Q0 -92 34 -100 L34 -108 Q0 -100 -34 -108 Z" fill="#f6b24a"/>
  <rect x="-40" y="-86" width="80" height="48" fill="#fff"/><circle cx="0" cy="-62" r="17" fill="#f39a2b"/><circle cx="0" cy="-62" r="12" fill="#f8c070"/>
  <path d="M0 -62 L0 -74 M0 -62 L11 -57 M0 -62 L-11 -57 M0 -62 L-8 -70 M0 -62 L8 -70 M0 -62 L0 -50" stroke="#fff" stroke-width="2"/><path d="M16 -78 q10 -6 14 2 q-8 6 -14 -2 Z" fill="#5e9450"/>
  <path d="M-32 -118 L-32 -100" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".7"/>`
BOX18.drinkbottle = '-48 -174 96 180'

P18.notebook = () => `<rect x="-52" y="-134" width="104" height="134" rx="5" fill="#2f66b8"/><rect x="-52" y="-134" width="104" height="134" rx="5" fill="#4f86d6" stroke="#2f5c9e" stroke-width="3"/>
  <rect x="-52" y="-134" width="16" height="134" rx="5" fill="#2f5c9e"/><g fill="#e8eef8">${[-112, -92, -72, -52, -32, -12].map(y => `<circle cx="-44" cy="${y}" r="3"/>`).join('')}</g>
  <rect x="-24" y="-104" width="64" height="52" rx="6" fill="#fff8ec" stroke="#2f5c9e" stroke-width="2.5"/>
  <path d="M-14 -88 L30 -88 M-14 -76 L30 -76 M-14 -64 L20 -64" stroke="#8fb0e0" stroke-width="3" stroke-linecap="round"/>
  <path d="M28 -38 L36 -22 L20 -22 Z" fill="#f6c744"/><path d="M-52 -4 L52 -4" stroke="#fff" stroke-width="2" opacity=".6"/>`
BOX18.notebook = '-60 -142 120 148'

P18.pencil = () => `<g transform="rotate(-8 0 -16)"><rect x="-84" y="-30" width="22" height="28" rx="6" fill="#f48fb1" stroke="#c4607f" stroke-width="2.5"/><rect x="-66" y="-30" width="14" height="28" fill="#c4cad1" stroke="#9aa2ab" stroke-width="2"/>
  <path d="M-56 -30 L50 -30 L50 -2 L-56 -2 Z" fill="#f6c744" stroke="#c9a02c" stroke-width="2.5"/><path d="M-56 -16 L50 -16" stroke="#c9a02c" stroke-width="2.5"/><path d="M-52 -26 L46 -26" stroke="#fff" stroke-width="3" opacity=".5"/>
  <path d="M50 -30 L82 -16 L50 -2 Z" fill="#f2d4a0" stroke="#c9a02c" stroke-width="2.5" stroke-linejoin="round"/><path d="M72 -20 L82 -16 L72 -12 Z" fill="#3a3a3e"/></g>`
BOX18.pencil = '-92 -44 184 50'

P18.seedpack = () => `<path d="M-46 0 L-46 -112 L46 -112 L46 0 Z" fill="#e0b678" stroke="#a8793f" stroke-width="3"/>
  <path d="M-46 -112 L-46 -102 L-40 -108 L-34 -102 L-28 -108 L-22 -102 L-16 -108 L-10 -102 L-4 -108 L2 -102 L8 -108 L14 -102 L20 -108 L26 -102 L32 -108 L38 -102 L46 -108 L46 -122 L-46 -122 Z" fill="#c99a5e" stroke="#a8793f" stroke-width="3" stroke-linejoin="round"/>
  <rect x="-34" y="-94" width="68" height="76" rx="8" fill="#fff8ec" stroke="#a8793f" stroke-width="2.5"/>
  <path d="M-24 -34 Q0 -48 24 -34 L24 -26 L-24 -26 Z" fill="#8a5a36"/><path d="M0 -40 L0 -62" stroke="#4f9a48" stroke-width="4" stroke-linecap="round"/>
  <path d="M0 -58 Q-24 -60 -22 -78 Q-2 -78 0 -58 Z" fill="#6fb24f"/><path d="M0 -62 Q22 -62 22 -82 Q0 -82 0 -62 Z" fill="#8cc860"/>
  <g fill="#6a4426"><ellipse cx="-12" cy="-12" rx="3" ry="4.5"/><ellipse cx="0" cy="-10" rx="3" ry="4.5"/><ellipse cx="12" cy="-12" rx="3" ry="4.5"/></g>`
BOX18.seedpack = '-54 -130 108 136'

P18.carrot = () => `<g transform="rotate(-10 0 -26)"><path d="M-80 -34 Q-96 -48 -82 -62 L-62 -50 Z" fill="#4f9a48"/><path d="M-76 -26 Q-100 -26 -98 -46 Q-80 -52 -62 -34 Z" fill="#6fb24f"/><path d="M-70 -20 Q-92 -4 -98 -18 Q-84 -40 -60 -26 Z" fill="#4f9a48"/>
  <path d="M-66 -44 Q-64 -4 -50 -6 L72 -22 Q84 -26 72 -30 L-50 -50 Q-64 -52 -66 -44 Z" fill="#f08a3e" stroke="#c4601a" stroke-width="2.5" stroke-linejoin="round"/>
  <path d="M-46 -34 L-46 -24 M-18 -34 L-18 -22 M12 -30 L10 -22 M38 -28 L36 -24" stroke="#c4601a" stroke-width="3" stroke-linecap="round"/><path d="M-56 -42 L50 -34" stroke="#f8b070" stroke-width="3" stroke-linecap="round" opacity=".7"/></g>`
BOX18.carrot = '-104 -76 190 82'

P18.corn = () => `<path d="M0 -4 C-4 -40 -30 -90 -26 -128 C-24 -150 -8 -160 0 -160 C8 -160 24 -150 26 -128 C30 -90 4 -40 0 -4 Z" fill="#f6c744" stroke="#c9a02c" stroke-width="3"/>
  <g fill="#e8a82a" opacity=".7">${[0, 1, 2, 3, 4, 5, 6, 7].map(r => [-14, -2, 10].map(c => `<rect x="${c + (r % 2) * 4 - 3}" y="${-146 + r * 12}" width="8" height="9" rx="3"/>`).join('')).join('')}</g>
  <path d="M0 -4 C-30 -10 -56 -60 -34 -96 C-30 -60 -14 -30 0 -4 Z" fill="#6fb24f" stroke="#4f8a38" stroke-width="3"/><path d="M0 -4 C32 -10 58 -56 36 -94 C30 -60 14 -30 0 -4 Z" fill="#8cc860" stroke="#4f8a38" stroke-width="3"/>
  <path d="M0 -4 C-14 -30 -18 -60 -8 -84 C0 -50 8 -30 0 -4 Z" fill="#5e9a44" stroke="#4f8a38" stroke-width="2.5"/>
  <path d="M-4 -150 q-8 -16 -16 -12 M0 -154 q2 -18 8 -22 M4 -152 q12 -10 18 -4" stroke="#d1a94e" stroke-width="2.5" fill="none"/><rect x="-5" y="-8" width="10" height="10" rx="3" fill="#a8763e"/>`
BOX18.corn = '-60 -176 120 184'

P18.bone = () => `<g transform="rotate(-14 0 -26)"><rect x="-54" y="-34" width="108" height="18" rx="6" fill="#fdf6e3" stroke="#d8c8a0" stroke-width="3"/>
  ${[[-60, -36], [-60, -14], [60, -36], [60, -14]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="14" fill="#fdf6e3" stroke="#d8c8a0" stroke-width="3"/>`).join('')}
  <rect x="-54" y="-31" width="108" height="12" fill="#fdf6e3"/><rect x="-74" y="-32" width="16" height="22" fill="#fdf6e3"/><rect x="58" y="-32" width="16" height="22" fill="#fdf6e3"/>
  <path d="M-40 -28 L30 -28" stroke="#fff" stroke-width="3" stroke-linecap="round"/><path d="M-60 -30 L-60 -20 M60 -30 L60 -20" stroke="#e8dcc0" stroke-width="2"/></g>`
BOX18.bone = '-88 -62 176 66'

P18.fishdry = () => {
  const f = (x, y, r, c, belly) => `<g transform="translate(${x} ${y}) rotate(${r})"><path d="M-36 0 L-60 -16 Q-54 0 -60 16 Z" fill="${c}" stroke="#a8763e" stroke-width="2.5" stroke-linejoin="round"/><path d="M-38 0 Q-14 -24 34 -8 Q42 0 34 8 Q-14 24 -38 0 Z" fill="${c}" stroke="#a8763e" stroke-width="2.5"/>
    <path d="M-30 4 Q-6 14 32 6 Q-6 20 -30 4Z" fill="${belly}"/><path d="M-10 -16 L2 -26 L14 -14" fill="${c}" stroke="#a8763e" stroke-width="2"/><circle cx="24" cy="-2" r="3.6" fill="#2a2420"/><path d="M-16 -8 L-16 6 M-6 -9 L-6 7 M4 -9 L4 7" stroke="#a8763e" stroke-width="1.8" opacity=".7"/></g>`
  return f(-24, -18, -4, '#d9a05a', '#f0d29a') + f(34, -26, 10, '#e0b070', '#f6e0b0') + f(-4, -52, -8, '#cf9450', '#ecc890')
}
BOX18.fishdry = '-96 -86 192 92'

P18.bananafruit = () => {
  const b = (x, r, c) => `<g transform="translate(${x} -104) rotate(${r})"><path d="M-10 0 C-14 56 24 92 84 88 L90 78 C42 76 18 44 14 0 Z" fill="${c}" stroke="#b8860b" stroke-width="3" stroke-linejoin="round"/><path d="M0 4 C0 48 28 74 74 80" stroke="#fff" stroke-width="3" fill="none" opacity=".45" stroke-linecap="round"/><path d="M82 86 L90 78 L94 90 Z" fill="#5a3a26"/></g>`
  return `${b(-14, 12, '#f2b82a')}${b(-4, 4, '#f6c744')}${b(6, -4, '#f9d85a')}<path d="M-24 -110 L-14 -126 L22 -126 L30 -108 Z" fill="#7a5a30" stroke="#5a3a26" stroke-width="3" stroke-linejoin="round"/>`
}
BOX18.bananafruit = '-40 -136 150 150'

P18.apple = () => `<path d="M0 -76 C-20 -90 -52 -78 -50 -44 C-48 -14 -24 2 -8 0 Q0 -3 8 0 C24 2 48 -14 50 -44 C52 -78 20 -90 0 -76 Z" fill="#e0402f" stroke="#a8241a" stroke-width="3" stroke-linejoin="round"/>
  <path d="M-34 -62 Q-42 -44 -34 -28" stroke="#fff" stroke-width="6" fill="none" stroke-linecap="round" opacity=".5"/>
  <path d="M0 -76 Q-2 -92 6 -100" stroke="#5a3a26" stroke-width="4.5" fill="none" stroke-linecap="round"/><path d="M6 -90 Q24 -108 42 -94 Q24 -78 6 -90 Z" fill="#5e9450" stroke="#437a38" stroke-width="2"/>`
BOX18.apple = '-58 -108 116 114'

P18.eggtray = () => {
  const egg = (x, y, c) => `<ellipse cx="${x}" cy="${y}" rx="17" ry="22" fill="${c}" stroke="#d8c8a0" stroke-width="2.5"/><ellipse cx="${x - 6}" cy="${y - 8}" rx="4" ry="7" fill="#fff" opacity=".6"/>`
  return `<path d="M-84 -48 L-76 -98 L76 -98 L84 -48 Z" fill="#c9b79a" stroke="#9a8870" stroke-width="3" stroke-linejoin="round"/><path d="M-62 -60 L-56 -88 L56 -88 L62 -60Z" fill="#b8a688"/>
  ${[-52, 0, 52].map((x, i) => egg(x, -64, i === 1 ? '#f2d0a0' : '#fbf1de')).join('')}
  <path d="M-84 -46 L84 -46 L76 0 L-76 0 Z" fill="#d6c4a6" stroke="#9a8870" stroke-width="3" stroke-linejoin="round"/>
  ${[-52, 0, 52].map((x, i) => egg(x, -42, i === 0 ? '#f2d0a0' : '#fbf1de')).join('')}
  <path d="M-84 -34 L-84 -24 Q-52 -8 -26 -24 Q0 -8 26 -24 Q52 -8 84 -24 L84 -34 L76 0 L-76 0 Z" fill="#d6c4a6" stroke="#9a8870" stroke-width="3" stroke-linejoin="round"/>
  <path d="M-26 -24 L-26 -4 M26 -24 L26 -4" stroke="#b8a688" stroke-width="3"/>`
}
BOX18.eggtray = '-92 -104 184 110'

P18.toothbrush = () => `<g transform="rotate(-8 0 -16)"><path d="M-82 -14 Q-82 -26 -70 -26 L28 -20 Q40 -18 40 -14 Q40 -10 28 -8 L-70 -4 Q-82 -2 -82 -14 Z" fill="#3f87d6" stroke="#2f5c9e" stroke-width="2.5" stroke-linejoin="round"/>
  <path d="M-64 -20 L20 -17" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".6"/><ellipse cx="-62" cy="-14" rx="7" ry="4" fill="#f6c744"/>
  <path d="M34 -20 Q36 -24 44 -24 L80 -24 Q90 -24 90 -14 Q90 -6 80 -6 L44 -6 Q36 -6 34 -10 Z" fill="#f6c744" stroke="#c9a02c" stroke-width="2.5"/>
  ${[48, 58, 68, 78].map((x, i) => `<rect x="${x - 3}" y="-42" width="6" height="18" rx="2.5" fill="${i % 2 ? '#fff' : '#8fd0f0'}" stroke="#7ab0d0" stroke-width="1.5"/>`).join('')}</g>`
BOX18.toothbrush = '-90 -52 184 66'

P18.towel = (c = '#5fb5d8') => `<rect x="-64" y="-26" width="128" height="26" rx="7" fill="${c}"/><rect x="-64" y="-26" width="128" height="26" rx="7" fill="#000" opacity=".1"/>
  <rect x="-60" y="-52" width="120" height="28" rx="7" fill="${c}" stroke="#000" stroke-opacity=".12" stroke-width="2.5"/><rect x="-62" y="-26" width="124" height="26" rx="7" fill="${c}" stroke="#000" stroke-opacity=".12" stroke-width="2.5"/>
  <path d="M-62 -26 L62 -26" stroke="#000" stroke-opacity=".18" stroke-width="2"/>
  <path d="M-42 -50 L-42 -28 M-34 -50 L-34 -28" stroke="#fff" stroke-width="5" opacity=".85"/><path d="M-42 -24 L-42 -2 M-34 -24 L-34 -2" stroke="#fff" stroke-width="5" opacity=".85"/>
  <path d="M56 -50 L56 -28 M62 -24 L62 -2" stroke="#fff" stroke-width="1.5" opacity=".6"/>`
BOX18.towel = '-70 -58 140 64'

P18.battery = () => `<rect x="-9" y="-122" width="18" height="12" rx="3" fill="#c4cad1" stroke="#8e969e" stroke-width="2.5"/>
  <rect x="-24" y="-112" width="48" height="112" rx="9" fill="#2d3b4d" stroke="#1b2430" stroke-width="3"/>
  <path d="M-24 -78 L24 -78 L24 -103 Q24 -112 15 -112 L-15 -112 Q-24 -112 -24 -103 Z" fill="#f2a93a"/>
  <text x="0" y="-86" text-anchor="middle" font-size="22" font-weight="900" fill="#fff" font-family="Arial,sans-serif">+</text>
  <path d="M4 -66 L-8 -40 L2 -40 L-4 -16 L10 -46 L0 -46 Z" fill="#ffd23f"/><path d="M-17 -100 L-17 -86" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".6"/>`
BOX18.battery = '-32 -128 64 134'

P18.firework = () => {
  const rays = [...Array(14)].map((_, i) => { const a = i * Math.PI * 2 / 14, l = i % 2 ? 36 : 56, c = ['#ffd23f', '#ff8a3d', '#fff'][i % 3]
    return `<path d="M${(Math.cos(a) * 10).toFixed(1)} ${(Math.sin(a) * 10).toFixed(1)} L${(Math.cos(a) * l).toFixed(1)} ${(Math.sin(a) * l).toFixed(1)}" stroke="${c}" stroke-width="${i % 2 ? 3 : 4}" stroke-linecap="round"/><circle cx="${(Math.cos(a) * (l + 7)).toFixed(1)}" cy="${(Math.sin(a) * (l + 7)).toFixed(1)}" r="${i % 2 ? 2.5 : 3.5}" fill="${c}"/>` }).join('')
  return `<path d="M0 0 L0 -122" stroke="#8e969e" stroke-width="3.5" stroke-linecap="round"/><path d="M0 -122 L0 -78" stroke="#5a4a42" stroke-width="7" stroke-linecap="round"/><path d="M0 -10 L0 -50" stroke="#e0402f" stroke-width="7" stroke-linecap="round" opacity=".0"/>
  <g transform="translate(0 -140)"><circle r="40" fill="#ffd23f" opacity=".3"/>${rays}<circle r="8" fill="#fff"/><circle r="5" fill="#ffd23f"/></g>`
}
BOX18.firework = '-72 -214 144 218'

P18.paperlantern = () => `<path d="M62 -34 Q90 -30 100 -12 Q106 -6 118 -8" stroke="#e0b843" stroke-width="3" fill="none" stroke-linecap="round"/>
  <path d="M-32 -26 L32 -26" stroke="#8a5a36" stroke-width="5"/><circle cx="-34" cy="-14" r="14" fill="#e0402f" stroke="#a8241a" stroke-width="3"/><circle cx="-34" cy="-14" r="5" fill="#fde68a"/><circle cx="34" cy="-14" r="14" fill="#e0402f" stroke="#a8241a" stroke-width="3"/><circle cx="34" cy="-14" r="5" fill="#fde68a"/>
  <ellipse cx="38" cy="-122" rx="9" ry="26" fill="#fff" stroke="#e4d8d2" stroke-width="3" transform="rotate(-8 38 -122)"/><ellipse cx="38" cy="-122" rx="4" ry="18" fill="#f48fb1" transform="rotate(-8 38 -122)"/>
  <ellipse cx="62" cy="-120" rx="9" ry="26" fill="#fff" stroke="#e4d8d2" stroke-width="3" transform="rotate(10 62 -120)"/><ellipse cx="62" cy="-120" rx="4" ry="18" fill="#e0402f" transform="rotate(10 62 -120)"/>
  <ellipse cx="0" cy="-64" rx="58" ry="42" fill="#fff" stroke="#e4d8d2" stroke-width="3"/>
  <path d="M-30 -92 Q0 -102 24 -92 M-44 -66 Q0 -76 52 -64" stroke="#e0402f" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M-36 -40 Q0 -32 36 -40" stroke="#e0402f" stroke-width="5" fill="none" stroke-linecap="round"/>
  <circle cx="-56" cy="-62" r="12" fill="#fff" stroke="#e4d8d2" stroke-width="3"/>
  <circle cx="52" cy="-84" r="30" fill="#fff" stroke="#e4d8d2" stroke-width="3"/><circle cx="62" cy="-90" r="6" fill="#e0402f"/><circle cx="64" cy="-91" r="2" fill="#fff"/>
  <ellipse cx="78" cy="-80" rx="6" ry="4.5" fill="#f48fb1"/><circle cx="46" cy="-70" r="7" fill="#f9a8a0" opacity=".7"/><path d="M72 -74 Q78 -68 84 -74" stroke="#a8241a" stroke-width="2" fill="none"/>`
BOX18.paperlantern = '-76 -152 202 160'

// ---------- 小动物 ----------
P18.penguin = () => `<ellipse cx="-16" cy="-4" rx="18" ry="7" fill="#f08a3e" stroke="#c4601a" stroke-width="2"/><ellipse cx="18" cy="-4" rx="18" ry="7" fill="#f08a3e" stroke="#c4601a" stroke-width="2"/>
  <ellipse cx="0" cy="-68" rx="46" ry="62" fill="#2c3a4a"/><ellipse cx="0" cy="-58" rx="30" ry="48" fill="#fff"/>
  <path d="M-42 -90 Q-66 -62 -54 -38 Q-40 -50 -38 -70 Z" fill="#26323f"/><path d="M42 -90 Q66 -62 54 -38 Q40 -50 38 -70 Z" fill="#26323f"/>
  <circle cx="0" cy="-116" r="34" fill="#2c3a4a"/><path d="M-26 -118 Q-18 -136 0 -124 Q18 -136 26 -118 Q22 -98 0 -96 Q-22 -98 -26 -118 Z" fill="#fff"/>
  <circle cx="-13" cy="-116" r="5" fill="#2a2420"/><circle cx="13" cy="-116" r="5" fill="#2a2420"/><circle cx="-11.5" cy="-118" r="1.8" fill="#fff"/><circle cx="14.5" cy="-118" r="1.8" fill="#fff"/>
  <path d="M-8 -108 Q0 -100 8 -108 Q0 -96 -8 -108 Z" fill="#f6a23a" stroke="#c4601a" stroke-width="2" stroke-linejoin="round"/><circle cx="-24" cy="-104" r="5" fill="#f9a8a0" opacity=".8"/><circle cx="24" cy="-104" r="5" fill="#f9a8a0" opacity=".8"/>`
BOX18.penguin = '-66 -154 132 160'

P18.puppy = () => `<path d="M40 -36 Q70 -50 62 -84" stroke="#e0a860" stroke-width="12" fill="none" stroke-linecap="round"/>
  <ellipse cx="0" cy="-38" rx="38" ry="38" fill="#e0a860"/><ellipse cx="0" cy="-26" rx="22" ry="28" fill="#fdf0d8"/>
  <ellipse cx="-14" cy="-8" rx="11" ry="9" fill="#e0a860" stroke="#c48a40" stroke-width="2"/><ellipse cx="14" cy="-8" rx="11" ry="9" fill="#e0a860" stroke="#c48a40" stroke-width="2"/>
  <circle cx="0" cy="-92" r="40" fill="#e0a860"/>
  <path d="M-34 -118 Q-62 -116 -56 -76 Q-40 -72 -32 -92 Z" fill="#a8763e"/><path d="M34 -118 Q62 -116 56 -76 Q40 -72 32 -92 Z" fill="#a8763e"/>
  <path d="M-12 -118 Q0 -132 12 -118 Q0 -108 -12 -118Z" fill="#c48a40"/>
  <ellipse cx="0" cy="-78" rx="22" ry="16" fill="#fdf0d8"/><ellipse cx="0" cy="-87" rx="8" ry="5.5" fill="#2a2420"/><circle cx="-2" cy="-89" r="1.8" fill="#fff"/>
  <circle cx="-17" cy="-100" r="5.5" fill="#2a2420"/><circle cx="17" cy="-100" r="5.5" fill="#2a2420"/><circle cx="-15.5" cy="-102" r="2" fill="#fff"/><circle cx="18.5" cy="-102" r="2" fill="#fff"/>
  <path d="M0 -82 L0 -76 M-10 -74 Q-5 -70 0 -76 Q5 -70 10 -74" stroke="#2a2420" stroke-width="2.5" fill="none" stroke-linecap="round"/>
  <path d="M-4 -75 L-4 -62 Q0 -56 5 -62 L5 -75 Z" fill="#f48fb1" stroke="#d86a8f" stroke-width="2"/><path d="M0 -74 L0 -64" stroke="#d86a8f" stroke-width="1.5"/>
  <circle cx="-28" cy="-82" r="5" fill="#f9a8a0" opacity=".7"/><circle cx="28" cy="-82" r="5" fill="#f9a8a0" opacity=".7"/>`
BOX18.puppy = '-68 -140 144 146'

P18.kitten = () => `<path d="M34 -14 Q84 -10 76 -56 Q72 -74 58 -64" stroke="#f0b266" stroke-width="13" fill="none" stroke-linecap="round"/><path d="M60 -24 L70 -32 M70 -46 L80 -52" stroke="#c98a3e" stroke-width="3.5" opacity=".7"/>
  <ellipse cx="0" cy="-36" rx="36" ry="36" fill="#f0b266"/><ellipse cx="0" cy="-26" rx="21" ry="26" fill="#fdf0d8"/>
  <ellipse cx="-14" cy="-6" rx="11" ry="8" fill="#f0b266" stroke="#d8924a" stroke-width="2"/><ellipse cx="14" cy="-6" rx="11" ry="8" fill="#f0b266" stroke="#d8924a" stroke-width="2"/>
  <path d="M-38 -90 L-40 -128 L-10 -112 Z" fill="#f0b266"/><path d="M38 -90 L40 -128 L10 -112 Z" fill="#f0b266"/><path d="M-34 -96 L-35 -118 L-18 -108 Z" fill="#f48fb1"/><path d="M34 -96 L35 -118 L18 -108 Z" fill="#f48fb1"/>
  <ellipse cx="0" cy="-82" rx="42" ry="34" fill="#f0b266"/>
  <path d="M-8 -112 L-8 -100 M0 -114 L0 -98 M8 -112 L8 -100" stroke="#c98a3e" stroke-width="3.5" stroke-linecap="round"/><path d="M-42 -86 L-32 -84 M-42 -76 L-32 -78 M42 -86 L32 -84 M42 -76 L32 -78" stroke="#c98a3e" stroke-width="3.5" stroke-linecap="round"/>
  <ellipse cx="-16" cy="-84" rx="5.5" ry="7" fill="#2a2420"/><ellipse cx="16" cy="-84" rx="5.5" ry="7" fill="#2a2420"/><circle cx="-14.5" cy="-87" r="2.2" fill="#fff"/><circle cx="17.5" cy="-87" r="2.2" fill="#fff"/>
  <path d="M-4 -74 L4 -74 L0 -69 Z" fill="#f48fb1"/><path d="M0 -69 L0 -65 M-8 -62 Q-4 -60 0 -65 Q4 -60 8 -62" stroke="#a8523a" stroke-width="2.2" fill="none" stroke-linecap="round"/>
  <path d="M-52 -72 L-30 -70 M-52 -62 L-30 -66 M52 -72 L30 -70 M52 -62 L30 -66" stroke="#fff" stroke-width="1.8" opacity=".9"/>
  <circle cx="-30" cy="-68" r="5" fill="#f9a8a0" opacity=".7"/><circle cx="30" cy="-68" r="5" fill="#f9a8a0" opacity=".7"/>`
BOX18.kitten = '-62 -134 156 140'

P18.piglet = () => `<path d="M-52 -50 Q-72 -56 -66 -72 Q-56 -80 -54 -68 Q-60 -64 -54 -62" stroke="#f08aa4" stroke-width="5" fill="none" stroke-linecap="round"/>
  <rect x="-32" y="-22" width="16" height="22" rx="7" fill="#f4a0b8"/><rect x="18" y="-22" width="16" height="22" rx="7" fill="#f4a0b8"/><path d="M-32 -6 L-16 -6 M18 -6 L34 -6" stroke="#c4607f" stroke-width="3"/>
  <ellipse cx="-4" cy="-46" rx="56" ry="36" fill="#f9b4c8"/><ellipse cx="-4" cy="-30" rx="40" ry="14" fill="#fcd0dc" opacity=".6"/>
  <path d="M30 -92 L36 -122 L56 -100 Z" fill="#f48fb1"/><path d="M34 -98 L38 -114 L48 -102 Z" fill="#f08aa4"/>
  <circle cx="46" cy="-68" r="34" fill="#f9b4c8"/>
  <ellipse cx="74" cy="-60" rx="17" ry="14" fill="#f48fb1" stroke="#d86a8f" stroke-width="2.5"/><ellipse cx="70" cy="-60" rx="3" ry="5" fill="#a8365a"/><ellipse cx="80" cy="-60" rx="3" ry="5" fill="#a8365a"/>
  <circle cx="46" cy="-80" r="5" fill="#2a2420"/><circle cx="47.5" cy="-82" r="1.8" fill="#fff"/><circle cx="28" cy="-62" r="6" fill="#f08aa4" opacity=".8"/>`
BOX18.piglet = '-82 -126 178 132'

// ---------- 中国地形三级台阶 ----------
P18.steps3 = () => {
  const left = 'M-450 0 L-450 -290 L-418 -322 L-392 -290 L-368 -312 L-332 -388 L-296 -312 L-270 -334 L-244 -282 L-218 -296 L-190 -262 L-170 -256 L-158 -186 L-154 0 Z'
  const mid = 'M-170 0 L-170 -190 L-120 -196 L-80 -190 Q-40 -192 -20 -166 Q10 -146 44 -166 Q70 -190 100 -192 L116 -190 L128 -74 L130 0 Z'
  const right = 'M110 0 L110 -190 L128 -76 L190 -74 L260 -72 L322 -72 L346 -48 L350 0 Z'
  const sea = 'M334 -50 L450 -50 L450 0 L334 0 Z'
  const river = 'M-336 -330 Q-318 -300 -296 -296 Q-262 -304 -250 -278 Q-220 -270 -196 -258 L-176 -252 L-166 -228 L-160 -182 Q-130 -186 -100 -184 Q-60 -180 -30 -158 Q4 -140 40 -158 Q74 -180 100 -184 L118 -180 L126 -130 L130 -70 Q170 -64 214 -70 Q268 -76 312 -66 Q330 -58 346 -46'
  const snow = (x, y, w, h) => `<path d="M${x} ${y} L${x - w} ${y + h} L${x - w * 0.5} ${y + h * 0.7} L${x - w * 0.15} ${y + h} L${x + w * 0.2} ${y + h * 0.75} L${x + w * 0.55} ${y + h} L${x + w} ${y + h} Z" fill="#fff" stroke="#d6e6f2" stroke-width="2" stroke-linejoin="round"/>`
  return `<path d="${sea}" fill="#4f9fe0"/><path d="M340 -50 Q360 -44 380 -50 T420 -50 T450 -50" stroke="#fff" stroke-width="3" fill="none" opacity=".7"/><path d="M350 -26 Q370 -20 390 -26 T430 -26" stroke="#fff" stroke-width="3" fill="none" opacity=".6"/><path d="M360 -10 Q380 -4 400 -10 T440 -10" stroke="#fff" stroke-width="3" fill="none" opacity=".5"/>
  <path d="${right}" fill="#86bd5e"/><path d="M110 -10 L350 -10 L350 0 L110 0Z" fill="#6fa84e"/>
  <ellipse cx="190" cy="-74" rx="52" ry="30" fill="#9ccc6e"/><ellipse cx="274" cy="-72" rx="40" ry="22" fill="#9ccc6e"/>
  ${[[160, -82], [208, -96], [262, -80], [300, -72]].map(([x, y]) => `<rect x="${x - 2}" y="${y}" width="4" height="12" fill="#6e5236"/><circle cx="${x}" cy="${y - 4}" r="10" fill="#4f8a48"/>`).join('')}
  <path d="${mid}" fill="#d8b25c"/><path d="M-170 -60 L128 -60 M-170 -30 L130 -30" stroke="#c49a44" stroke-width="3" opacity=".6"/>
  <path d="M-16 -160 Q10 -142 40 -160 Q20 -128 -16 -160 Z" fill="#c9923a"/>
  <g fill="#b88434" opacity=".7">${[[-130, -170], [-90, -164], [-50, -172], [70, -168], [96, -166], [-120, -120], [-20, -100], [60, -96]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="3"/>`).join('')}</g>
  <path d="${left}" fill="#a98a6a"/><path d="M-440 -120 L-160 -120 M-440 -60 L-156 -60" stroke="#8e7254" stroke-width="3" opacity=".6"/><path d="M-170 -256 L-158 -186 L-154 0" stroke="#7a5e44" stroke-width="3" fill="none"/>
  ${snow(-418, -322, 34, 40)}${snow(-368, -312, 28, 34)}${snow(-270, -334, 34, 46)}${snow(-218, -296, 30, 36)}
  <path d="M-332 -388 L-372 -318 L-346 -330 L-326 -312 L-304 -330 L-290 -318 Z" fill="#fff" stroke="#d6e6f2" stroke-width="2" stroke-linejoin="round"/>
  <path d="M-332 -388 L-332 -412" stroke="#5a3a26" stroke-width="3"/><path d="M-332 -412 L-312 -405 L-332 -398 Z" fill="#e0402f"/>
  <path d="${river}" stroke="#2f7fc4" stroke-width="10" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="${river}" stroke="#7cc4f4" stroke-width="5" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
  <g stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".85"><path d="M-170 -246 L-163 -200 M-165 -240 L-160 -204"/><path d="M118 -176 L124 -130 M123 -176 L128 -128"/></g>`
}
BOX18.steps3 = '-460 -420 920 430'

// ================= 第二轮 =================
// ---------- 动物 ----------
P18.weasel = () => `<path d="M-60 -26 C-104 -22 -122 -52 -108 -84 C-96 -64 -78 -56 -54 -44 Z" fill="#b5702c" stroke="#7a4a1c" stroke-width="3" stroke-linejoin="round"/>
  <path d="M-106 -80 C-112 -66 -108 -52 -100 -44 C-98 -58 -100 -70 -106 -80 Z" fill="#5a3a22"/>
  <g fill="#8a5222" stroke="#5a3414" stroke-width="2.5">${[-46, -24, 24, 46].map(x => `<rect x="${x - 6}" y="-14" width="12" height="14" rx="5"/>`).join('')}</g>
  <path d="M-64 -22 C-60 -48 -10 -52 30 -44 C50 -42 62 -38 64 -26 C60 -8 40 -4 20 -6 L-50 -6 C-60 -6 -66 -12 -64 -22 Z" fill="#c98a3e" stroke="#7a4a1c" stroke-width="3" stroke-linejoin="round"/>
  <path d="M-52 -8 Q0 -2 40 -8 Q36 -16 0 -16 Q-40 -16 -52 -8 Z" fill="#f3dcae"/>
  <circle cx="52" cy="-72" r="7" fill="#c98a3e" stroke="#7a4a1c" stroke-width="2.5"/><circle cx="52" cy="-72" r="3" fill="#f0b0a0"/>
  <ellipse cx="64" cy="-52" rx="22" ry="18" fill="#c98a3e" stroke="#7a4a1c" stroke-width="3"/>
  <ellipse cx="82" cy="-46" rx="12" ry="9" fill="#f6e6c0" stroke="#7a4a1c" stroke-width="2.5"/><circle cx="91" cy="-49" r="4" fill="#3d2d22"/>
  <path d="M60 -62 Q67 -67 74 -62" stroke="#3d2d22" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M60 -58 Q67 -62 74 -58 L74 -57 Q67 -53 60 -57Z" fill="#3d2d22"/>
  <path d="M60 -73 L76 -69" stroke="#7a4a1c" stroke-width="2.5" stroke-linecap="round"/>
  <path d="M74 -40 Q84 -33 92 -40" stroke="#3d2d22" stroke-width="2.5" fill="none" stroke-linecap="round"/><circle cx="66" cy="-44" r="4" fill="#f08a7a" opacity=".6"/>`
BOX18.weasel = '-122 -96 226 100'

P18.grasshopper = () => `<path d="M30 -26 L40 0 L48 0 M12 -24 L14 0 L22 0" stroke="#2f7a28" stroke-width="5" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
  <path d="M58 -48 Q62 -84 96 -92 M64 -46 Q76 -78 112 -76" stroke="#2f7a28" stroke-width="3" fill="none" stroke-linecap="round"/>
  <ellipse cx="0" cy="-34" rx="52" ry="15" fill="#7cc24f" stroke="#3f8a2c" stroke-width="3"/>
  <path d="M-46 -40 Q0 -64 52 -38 Q0 -36 -46 -40 Z" fill="#5fa83c" stroke="#3f8a2c" stroke-width="2.5" stroke-linejoin="round"/>
  <ellipse cx="56" cy="-38" rx="17" ry="15" fill="#8ad05a" stroke="#3f8a2c" stroke-width="3"/>
  <circle cx="60" cy="-44" r="8" fill="#fff" stroke="#3f8a2c" stroke-width="2"/><circle cx="62" cy="-44" r="4" fill="#2d2d2d"/><circle cx="63" cy="-46" r="1.5" fill="#fff"/>
  <path d="M60 -30 Q68 -25 73 -32" stroke="#2f5a20" stroke-width="2.5" fill="none" stroke-linecap="round"/>
  <path d="M-10 -34 L-44 -66 L-76 -8 L-58 0" stroke="#3f8a2c" stroke-width="12" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
  <path d="M-10 -34 L-44 -66 L-76 -8 L-58 0" stroke="#6fb844" stroke-width="7" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
  <path d="M-12 -34 L-44 -64" stroke="#3f8a2c" stroke-width="20" stroke-linecap="round" opacity=".0"/>
  <path d="M-16 -36 Q-34 -62 -48 -62" stroke="#4f9a34" stroke-width="16" fill="none" stroke-linecap="round"/><path d="M-16 -36 Q-34 -62 -48 -62" stroke="#7cc24f" stroke-width="10" fill="none" stroke-linecap="round"/>`
BOX18.grasshopper = '-90 -100 214 106'

P18.sparrow = () => `<path d="M-22 -26 L-62 -10 L-56 -30 L-64 -40 L-22 -38 Z" fill="#8a5a30" stroke="#5a3a1c" stroke-width="3" stroke-linejoin="round"/>
  <path d="M-8 -6 L-8 0 M-14 0 L-2 0 M10 -6 L10 0 M4 0 L16 0" stroke="#e8923a" stroke-width="3.5" stroke-linecap="round"/>
  <circle cx="0" cy="-34" r="29" fill="#b98a55" stroke="#7a5230" stroke-width="3"/>
  <ellipse cx="8" cy="-24" rx="19" ry="17" fill="#f3e6cf"/>
  <path d="M-22 -34 Q-6 -52 12 -30 Q-6 -16 -22 -34 Z" fill="#8a5a30" stroke="#5a3a1c" stroke-width="2.5" stroke-linejoin="round"/><path d="M-14 -34 Q-6 -40 2 -34" stroke="#5a3a1c" stroke-width="2" fill="none"/>
  <circle cx="22" cy="-58" r="19" fill="#b98a55" stroke="#7a5230" stroke-width="3"/>
  <path d="M6 -66 Q18 -82 36 -66 Q22 -72 6 -66 Z" fill="#9a5a2c"/>
  <ellipse cx="27" cy="-52" rx="11" ry="9" fill="#f6ecd8"/><circle cx="25" cy="-51" r="3.6" fill="#3d2d22"/>
  <circle cx="30" cy="-63" r="3.6" fill="#2d2420"/><circle cx="31" cy="-64" r="1.2" fill="#fff"/>
  <path d="M38 -61 L52 -56 L38 -51 Z" fill="#f0b030" stroke="#b8821e" stroke-width="2" stroke-linejoin="round"/>
  <ellipse cx="34" cy="-42" rx="6" ry="4" fill="#3d2d22" opacity=".85"/>`
BOX18.sparrow = '-70 -84 128 88'

// ---------- 蔬果 / 食物 ----------
P18.scallion = () => {
  const stem = a => `<g transform="rotate(${a} 0 0)"><path d="M-5 -8 Q-7 -26 -5 -46 L5 -46 Q7 -26 5 -8 Z" fill="#f6f2e2" stroke="#c9c2a4" stroke-width="2.5" stroke-linejoin="round"/>
    <path d="M-5 -44 Q-9 -100 -3 -138 Q0 -146 3 -138 Q9 -100 5 -44 Z" fill="#5fb046" stroke="#3a8a30" stroke-width="2.5" stroke-linejoin="round"/><path d="M0 -46 L0 -130" stroke="#8ad06a" stroke-width="2.5" stroke-linecap="round"/>
    <path d="M-3 -8 Q-6 0 -8 2 M0 -8 L0 2 M3 -8 Q6 0 9 2" stroke="#d8cfae" stroke-width="2" fill="none" stroke-linecap="round"/></g>`
  return `${[-24, 24, -12, 12, 0].map(stem).join('')}
  <path d="M-16 -34 L16 -34 L14 -22 L-14 -22 Z" fill="#e0b050" stroke="#a8802e" stroke-width="2.5" stroke-linejoin="round"/>`
}
BOX18.scallion = '-64 -150 128 160'

P18.sesame = () => {
  const leaf = (s, y, k) => `<g transform="translate(0 ${y}) scale(${s * k} ${s})"><path d="M0 0 Q26 -22 56 -6 Q28 12 0 0 Z" fill="#6fb24f" stroke="#3f8a2c" stroke-width="2.5" stroke-linejoin="round"/><path d="M4 -1 Q30 -8 50 -6" stroke="#9cd47a" stroke-width="2" fill="none"/></g>`
  const flower = (s, y, k) => `<g transform="translate(0 ${y}) scale(${s * k} ${s}) rotate(-18)"><path d="M2 0 Q22 -6 30 -2" stroke="#3f8a2c" stroke-width="3" fill="none" stroke-linecap="round"/>
    <g transform="translate(30 -2) rotate(70)"><path d="M0 0 Q-13 -4 -14 -18 Q-8 -26 0 -24 Q8 -26 14 -18 Q13 -4 0 0 Z" fill="#fff" stroke="#e8a8c0" stroke-width="2.5" stroke-linejoin="round"/>
    <path d="M-10 -8 Q0 4 10 -8 Q0 -2 -10 -8 Z" fill="#f4b4c8"/><ellipse cx="0" cy="-12" rx="4" ry="3" fill="#f8d4e0"/></g></g>`
  let s = ''
  ;[[-34, 1.0, 1], [-82, 0.92, -1], [-130, 0.82, 1], [-176, 0.7, -1], [-216, 0.55, 1]].forEach(([y, sc, k], i) => {
    s += leaf(sc, y, -k) + leaf(sc * .8, y - 4, k) + flower(sc, y - 22, k)
  })
  return `<path d="M0 0 L0 -252" stroke="#3f8a2c" stroke-width="10" stroke-linecap="round"/><path d="M0 0 L0 -250" stroke="#7cc24f" stroke-width="5" stroke-linecap="round"/>
  <path d="M-22 0 Q0 -10 22 0 Z" fill="#8a6a46"/>${s}
  <ellipse cx="0" cy="-256" rx="6" ry="10" fill="#8ad06a" stroke="#3f8a2c" stroke-width="2.5"/>`
}
BOX18.sesame = '-76 -272 152 276'

P18.baozi = () => `<ellipse cx="0" cy="-3" rx="70" ry="9" fill="#e4d8bc"/>
  <path d="M-62 -4 Q-74 -50 -34 -78 Q0 -94 34 -78 Q74 -50 62 -4 Q0 8 -62 -4 Z" fill="#fffaf0" stroke="#e0cfa8" stroke-width="3.5" stroke-linejoin="round"/>
  <path d="M-56 -14 Q0 0 56 -14 Q60 -8 40 -2 Q0 6 -40 -2 Q-60 -8 -56 -14 Z" fill="#f3e6c8" opacity=".7"/>
  <g stroke="#c4ab78" stroke-width="3.5" fill="none" stroke-linecap="round">
  <path d="M0 -86 Q-6 -74 -30 -66"/><path d="M0 -86 Q-4 -70 -18 -58"/><path d="M0 -86 Q-2 -68 -4 -54"/><path d="M0 -86 Q4 -68 12 -54"/><path d="M0 -86 Q8 -72 24 -60"/><path d="M0 -86 Q10 -76 34 -68"/>
  <path d="M0 -86 Q-12 -78 -40 -74"/><path d="M0 -86 Q14 -80 42 -76"/></g>
  <circle cx="0" cy="-86" r="5" fill="#fffaf0" stroke="#d8c59a" stroke-width="2.5"/>
  <path d="M-46 -48 Q-54 -30 -50 -20" stroke="#fff" stroke-width="5" opacity=".9" fill="none" stroke-linecap="round"/>`
BOX18.baozi = '-80 -104 160 112'

P18.beansprout = () => {
  const sp = (x, y, a, l) => `<g transform="translate(${x} ${y}) rotate(${a})"><path d="M0 0 Q${l * .15} ${-l * .5} 0 ${-l}" stroke="#cfc59c" stroke-width="8" fill="none" stroke-linecap="round"/><path d="M0 0 Q${l * .15} ${-l * .5} 0 ${-l}" stroke="#fbf7e6" stroke-width="4.5" fill="none" stroke-linecap="round"/>
    <ellipse cx="0" cy="${-l - 4}" rx="9" ry="7" fill="#f0d060" stroke="#c4a02c" stroke-width="2.5"/><path d="M-4 ${-l - 6} Q0 ${-l - 2} 4 ${-l - 6}" stroke="#c4a02c" stroke-width="1.8" fill="none"/></g>`
  return `<ellipse cx="0" cy="-4" rx="66" ry="8" fill="#000" opacity=".08"/>
  ${[[-46, -6, -58, 34], [44, -6, 60, 36], [-30, -4, -36, 52], [30, -4, 38, 50], [-14, -2, -14, 44], [12, -2, 16, 58], [0, -4, 70, 26], [-4, -4, -72, 28], [-6, -8, 4, 66]].map(a => sp(...a)).join('')}`
}
BOX18.beansprout = '-110 -118 220 126'

P18.ginsengfruit = () => `<path d="M-6 -150 Q-4 -160 4 -164" stroke="#6a8a38" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M4 -160 Q26 -178 40 -158 Q20 -150 4 -160 Z" fill="#6fb24f" stroke="#3f8a2c" stroke-width="2.5" stroke-linejoin="round"/>
  <ellipse cx="-16" cy="-6" rx="14" ry="9" fill="#cfe69a" stroke="#8aa84a" stroke-width="3"/><ellipse cx="16" cy="-6" rx="14" ry="9" fill="#cfe69a" stroke="#8aa84a" stroke-width="3"/>
  <ellipse cx="-38" cy="-48" rx="10" ry="13" transform="rotate(30 -38 -48)" fill="#cfe69a" stroke="#8aa84a" stroke-width="3"/><ellipse cx="38" cy="-48" rx="10" ry="13" transform="rotate(-30 38 -48)" fill="#cfe69a" stroke="#8aa84a" stroke-width="3"/>
  <path d="M0 -20 C-38 -20 -42 -62 -34 -78 C-50 -98 -42 -150 0 -150 C42 -150 50 -98 34 -78 C42 -62 38 -20 0 -20 Z" fill="#d6ec9a" stroke="#8aa84a" stroke-width="3.5" stroke-linejoin="round"/>
  <g stroke="#c9a0d0" stroke-width="4" stroke-linecap="round" opacity=".7"><path d="M-30 -126 Q-38 -112 -36 -100"/><path d="M26 -134 Q36 -120 34 -108"/><path d="M-18 -40 Q-26 -34 -24 -28"/></g>
  <ellipse cx="-16" cy="-100" rx="5" ry="6.5" fill="#3d2d22"/><ellipse cx="16" cy="-100" rx="5" ry="6.5" fill="#3d2d22"/><circle cx="-14.5" cy="-102.5" r="1.8" fill="#fff"/><circle cx="17.5" cy="-102.5" r="1.8" fill="#fff"/>
  <path d="M-10 -82 Q0 -70 10 -82 Q0 -78 -10 -82 Z" fill="#c4505e" stroke="#a8303f" stroke-width="2.5" stroke-linejoin="round"/>
  <circle cx="-28" cy="-86" r="7" fill="#f4a0b0" opacity=".65"/><circle cx="28" cy="-86" r="7" fill="#f4a0b0" opacity=".65"/>
  <path d="M-28 -56 Q-18 -46 -6 -50" stroke="#fff" stroke-width="4" fill="none" stroke-linecap="round" opacity=".6"/>`
BOX18.ginsengfruit = '-60 -184 120 192'

P18.bambootube = () => {
  const bean = (x, y, r = 0) => `<ellipse cx="${x}" cy="${y}" rx="6.5" ry="5" transform="rotate(${r} ${x} ${y})" fill="#f0cc5c" stroke="#b8922c" stroke-width="2"/>`
  return `<ellipse cx="62" cy="-3" rx="46" ry="6" fill="#000" opacity=".08"/>
  <path d="M26 -2 Q38 -26 62 -26 Q90 -24 100 -2 Z" fill="#f0cc5c" stroke="#b8922c" stroke-width="2.5" stroke-linejoin="round"/>
  ${[[34, -8, 20], [52, -16, -10], [70, -12, 30], [86, -8, 0], [60, -4, 60], [44, -3, -20], [76, -4, 10], [94, -3, 40]].map(b => bean(...b)).join('')}
  ${[[50, -70, 20], [53, -58, -30], [56, -44, 10], [52, -32, 50], [49, -80, 0], [55, -22, 30]].map(b => bean(...b)).join('')}
  <g transform="translate(-12 -104) rotate(24)">
  <rect x="-86" y="-20" width="164" height="40" rx="5" fill="#7ab648" stroke="#3f7a2c" stroke-width="3"/>
  <rect x="-86" y="-20" width="164" height="12" rx="5" fill="#a4d870" opacity=".6"/>
  <g fill="#5f9a38" stroke="#3f7a2c" stroke-width="2.5"><rect x="-42" y="-22" width="10" height="44" rx="3"/><rect x="26" y="-22" width="10" height="44" rx="3"/></g>
  <ellipse cx="78" cy="0" rx="8" ry="20" fill="#3d2a1a" stroke="#3f7a2c" stroke-width="3"/><ellipse cx="78" cy="3" rx="4" ry="12" fill="#6a4a2a"/>
  <ellipse cx="-86" cy="0" rx="6" ry="20" fill="#a4d870" stroke="#3f7a2c" stroke-width="3"/></g>`
}
BOX18.bambootube = '-112 -150 224 156'

P18.rollingpin = () => `<ellipse cx="0" cy="-3" rx="110" ry="5" fill="#000" opacity=".08"/>
  <rect x="-112" y="-26" width="46" height="16" rx="8" fill="#c48a4a" stroke="#8a5a28" stroke-width="3"/><rect x="66" y="-26" width="46" height="16" rx="8" fill="#c48a4a" stroke="#8a5a28" stroke-width="3"/>
  <rect x="-66" y="-42" width="132" height="42" rx="9" fill="#e4b26e" stroke="#8a5a28" stroke-width="3"/>
  <rect x="-60" y="-38" width="120" height="9" rx="4" fill="#f4cf92" opacity=".8"/>
  <path d="M-52 -18 L-20 -18 M10 -22 L46 -22 M-34 -10 L8 -10" stroke="#b88444" stroke-width="2.5" stroke-linecap="round" opacity=".7"/>
  <path d="M-66 -40 L-66 -2 M66 -40 L66 -2" stroke="#8a5a28" stroke-width="3"/>
  <g fill="#fff" opacity=".9"><circle cx="-30" cy="-30" r="2.6"/><circle cx="20" cy="-12" r="2.2"/><circle cx="40" cy="-32" r="2"/><circle cx="-6" cy="-8" r="2"/></g>`
BOX18.rollingpin = '-120 -48 240 52'

P18.bamboobasket = () => {
  let w = ''
  for (let i = 0; i < 5; i++) { const y = -58 + i * 13; w += `<path d="M${-68 + i * 3} ${y} L${68 - i * 3} ${y}" stroke="#a8732a" stroke-width="2.5"/>`; for (let x = -56; x < 60; x += 16) w += `<path d="M${x + (i % 2) * 8} ${y} l0 13" stroke="#a8732a" stroke-width="2.5"/>` }
  return `<path d="M-66 -72 Q-62 -154 0 -154 Q62 -154 66 -72" stroke="#8a5a1c" stroke-width="12" fill="none" stroke-linecap="round"/><path d="M-66 -72 Q-62 -154 0 -154 Q62 -154 66 -72" stroke="#e0aa52" stroke-width="6" fill="none" stroke-linecap="round"/>
  <path d="M-74 -74 L74 -74 L58 -4 Q0 6 -58 -4 Z" fill="#e0aa52" stroke="#8a5a1c" stroke-width="3.5" stroke-linejoin="round"/>
  ${w}<path d="M-74 -74 L74 -74 L58 -4 Q0 6 -58 -4 Z" fill="none" stroke="#8a5a1c" stroke-width="3.5" stroke-linejoin="round"/>
  <rect x="-80" y="-86" width="160" height="16" rx="7" fill="#c98a38" stroke="#8a5a1c" stroke-width="3.5"/><path d="M-70 -80 L70 -80" stroke="#f0c878" stroke-width="3" stroke-linecap="round"/>`
}
BOX18.bamboobasket = '-90 -162 180 168'

P18.claypot = () => `<g stroke="#e8f0f4" stroke-width="5" fill="none" stroke-linecap="round" opacity=".85"><path d="M-8 -118 Q-18 -128 -8 -140 Q2 -150 -6 -160"/><path d="M14 -116 Q4 -126 14 -138 Q24 -148 16 -158"/></g>
  <path d="M-66 -50 L-84 -52 Q-92 -44 -84 -36 L-66 -36 Z M66 -50 L84 -52 Q92 -44 84 -36 L66 -36 Z" fill="#8a4a22" stroke="#5a2e12" stroke-width="3" stroke-linejoin="round"/>
  <path d="M-68 -56 Q-68 0 -30 0 L30 0 Q68 0 68 -56 Z" fill="#b0703a" stroke="#5a2e12" stroke-width="3.5" stroke-linejoin="round"/>
  <path d="M-62 -34 Q0 -22 62 -34" stroke="#d9a468" stroke-width="5" fill="none" opacity=".8"/>
  <path d="M-58 -20 Q-54 -8 -40 -6" stroke="#e8c08a" stroke-width="4" fill="none" stroke-linecap="round" opacity=".7"/>
  <path d="M-64 -54 Q-58 -94 0 -96 Q58 -94 64 -54 Z" fill="#9a5c2e" stroke="#5a2e12" stroke-width="3.5" stroke-linejoin="round"/>
  <rect x="-72" y="-62" width="144" height="12" rx="5" fill="#8a4a22" stroke="#5a2e12" stroke-width="3"/>
  <path d="M-40 -76 Q-30 -88 -12 -90" stroke="#d9a468" stroke-width="4.5" fill="none" stroke-linecap="round" opacity=".8"/>
  <path d="M-10 -98 L10 -98 L8 -108 L-8 -108 Z" fill="#6a3418" stroke="#4a2410" stroke-width="2.5" stroke-linejoin="round"/>`
BOX18.claypot = '-98 -166 196 172'

P18.sugarcubes = () => {
  const cube = (x, y, s = 22) => {
    const w = s, d = s * .9, H = s * 1.05
    return `<g stroke="#b3bccb" stroke-width="2.2" stroke-linejoin="round"><path d="M${x} ${y} L${x - w} ${y - d / 2} L${x - w} ${y - d / 2 - H} L${x} ${y - H} Z" fill="#f2f4f8"/>
    <path d="M${x} ${y} L${x + w} ${y - d / 2} L${x + w} ${y - d / 2 - H} L${x} ${y - H} Z" fill="#d6dce8"/>
    <path d="M${x} ${y - H} L${x - w} ${y - d / 2 - H} L${x} ${y - d - H} L${x + w} ${y - d / 2 - H} Z" fill="#fff"/></g><circle cx="${x - w * .5}" cy="${y - H * .6}" r="1.4" fill="#cfd6e2"/>`
  }
  return `<ellipse cx="0" cy="-3" rx="78" ry="9" fill="#000" opacity=".07"/>
  ${cube(-22, -16)}${cube(24, -16)}${cube(-48, 0)}${cube(0, 0)}${cube(48, 0)}${cube(0, -32, 20)}`
}
BOX18.sugarcubes = '-80 -92 160 98'

P18.ricegrains = () => {
  let r = 7, rnd = () => (r = (r * 9301 + 49297) % 233280) / 233280, g = ''
  const grain = (x, y, a) => `<ellipse cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" rx="6.5" ry="3.2" transform="rotate(${a.toFixed(0)} ${x.toFixed(1)} ${y.toFixed(1)})" fill="#fffef6" stroke="#d6d0b4" stroke-width="1.6"/>`
  for (let i = 0; i < 54; i++) { const x = (rnd() * 2 - 1) * 66, top = -46 * Math.max(0, 1 - (x / 70) ** 2) ** .8; const y = -4 + rnd() * (top + 2) * .9; g += grain(x, Math.min(-3, y), rnd() * 180) }
  return `<ellipse cx="0" cy="-3" rx="80" ry="8" fill="#000" opacity=".07"/>
  <path d="M-72 -2 Q-52 -48 0 -50 Q52 -48 72 -2 Q0 8 -72 -2 Z" fill="#f4efd8"/>${g}${[[-90, -4, 20], [84, -5, -30], [-80, 4, -10]].map(a => grain(...a)).join('')}`
}
BOX18.ricegrains = '-100 -56 200 66'

// ---------- 兵器 / 乐器 ----------
P18.jingubang = () => `<rect x="-8" y="-236" width="16" height="236" rx="6" fill="#d9302a" stroke="#8a1a14" stroke-width="3"/>
  <rect x="-5" y="-228" width="4" height="220" rx="2" fill="#f4786a" opacity=".7"/>
  <g fill="#f6c744" stroke="#b8860b" stroke-width="3" stroke-linejoin="round"><rect x="-12" y="-244" width="24" height="34" rx="5"/><rect x="-12" y="-34" width="24" height="34" rx="5"/></g>
  <g stroke="#b8860b" stroke-width="2.5" stroke-linecap="round"><path d="M-12 -234 L12 -234 M-12 -220 L12 -220 M-12 -24 L12 -24 M-12 -10 L12 -10"/></g>
  <path d="M-7 -240 L-7 -214 M-7 -30 L-7 -4" stroke="#fff3a8" stroke-width="3" stroke-linecap="round" opacity=".8"/>
  <circle cx="0" cy="-124" r="3" fill="#f6c744"/>`
BOX18.jingubang = '-20 -250 40 254'

P18.broadsword = () => `<path d="M-4 -2 L-4 -176 L4 -176 L4 -2 Z" fill="#7a4a28" stroke="#4a2c14" stroke-width="3" stroke-linejoin="round"/>
  <path d="M0 -270 L16 -300 L-2 -176 Z" fill="none"/>
  <path d="M-8 -64 L8 -64 L8 -58 L-8 -58 Z M-8 -128 L8 -128 L8 -122 L-8 -122 Z" fill="#f6c744" stroke="#b8860b" stroke-width="2"/>
  <rect x="-9" y="-12" width="18" height="14" rx="4" fill="#f6c744" stroke="#b8860b" stroke-width="2.5"/>
  <path d="M0 -176 Q8 -160 6 -148 Q-4 -140 0 -130" stroke="#d9302a" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M0 -176 Q-8 -158 -4 -146 Q-14 -140 -10 -128" stroke="#e8483a" stroke-width="4" fill="none" stroke-linecap="round"/>
  <path d="M-3 -166 C-34 -190 -34 -250 -4 -284 L0 -300 L4 -284 C40 -280 78 -250 82 -214 C84 -192 56 -174 3 -170 Z" fill="#dfe6ee" stroke="#6d7a8a" stroke-width="3.5" stroke-linejoin="round"/>
  <path d="M6 -176 C44 -182 70 -194 70 -212 C68 -240 40 -262 8 -272" stroke="#fff" stroke-width="4" fill="none" stroke-linecap="round" opacity=".9"/>
  <path d="M6 -190 C30 -196 50 -208 52 -218" stroke="#9aa8b8" stroke-width="2.5" fill="none" stroke-linecap="round"/>
  <path d="M-3 -166 C-34 -190 -34 -250 -4 -284" stroke="#6d7a8a" stroke-width="3.5" fill="none"/>
  <path d="M-12 -180 Q-26 -192 -18 -206 L-10 -196 L-22 -222 L-10 -216 L-14 -236 L-6 -224 L-8 -250" fill="none"/>
  <path d="M-8 -172 L-24 -180 Q-34 -192 -26 -204 L-16 -196 Q-26 -216 -16 -224 L-10 -214 Q-10 -240 -4 -252 L-4 -176 Z" fill="#f6c744" stroke="#b8860b" stroke-width="3" stroke-linejoin="round"/>
  <rect x="-10" y="-182" width="20" height="12" rx="3" fill="#f6c744" stroke="#b8860b" stroke-width="2.5"/><circle cx="-14" cy="-206" r="2.4" fill="#3d2d22"/>`
BOX18.broadsword = '-44 -304 134 308'

P18.pipa = () => `<g transform="rotate(8 0 0)">
  <path d="M-8 -138 L-8 -236 L8 -236 L8 -138 Z" fill="#6a3a1c" stroke="#3a1e0c" stroke-width="3" stroke-linejoin="round"/>
  <path d="M-12 -236 L12 -236 L14 -256 Q16 -266 6 -268 Q-4 -266 -12 -256 Z" fill="#8a4a22" stroke="#3a1e0c" stroke-width="3" stroke-linejoin="round"/>
  <g fill="#f0cc5c" stroke="#b8860b" stroke-width="2"><circle cx="-12" cy="-250" r="4"/><circle cx="12" cy="-250" r="4"/><circle cx="-12" cy="-238" r="4"/><circle cx="12" cy="-238" r="4"/></g>
  <g stroke="#d9a050" stroke-width="5" stroke-linecap="round"><path d="M-12 -200 L12 -200 M-12 -178 L12 -178 M-12 -158 L12 -158 M-12 -144 L12 -144"/></g>
  <path d="M0 0 C-54 0 -62 -58 -32 -98 C-22 -110 -16 -122 -14 -140 L14 -140 C16 -122 22 -110 32 -98 C62 -58 54 0 0 0 Z" fill="#c4753c" stroke="#5a2e12" stroke-width="3.5" stroke-linejoin="round"/>
  <path d="M0 -6 C-44 -6 -50 -56 -26 -90 C-18 -100 -10 -110 -8 -126 L8 -126 C10 -110 18 -100 26 -90 C50 -56 44 -6 0 -6 Z" fill="#e0a468" opacity=".85"/>
  <path d="M-30 -66 Q-20 -86 -8 -74 Q-18 -62 -30 -66 Z M30 -66 Q20 -86 8 -74 Q18 -62 30 -66 Z" fill="#6a3a1c" opacity=".7"/>
  <circle cx="0" cy="-40" r="12" fill="#f4cf92" stroke="#8a5a28" stroke-width="2.5"/><path d="M-6 -40 Q0 -48 6 -40 Q0 -34 -6 -40Z" fill="#c4753c"/>
  <rect x="-22" y="-22" width="44" height="7" rx="3" fill="#6a3a1c"/>
  <g stroke="#fff3d0" stroke-width="1.8" stroke-linecap="round"><path d="M-6 -17 L-6 -240 M-2 -17 L-2 -240 M2 -17 L2 -240 M6 -17 L6 -240"/></g></g>`
BOX18.pipa = '-70 -276 150 282'

P18.guzheng = () => `<g transform="rotate(-6 0 0)">
  <path d="M-110 -6 L-104 0 L-92 0 L-88 -6 M88 -6 L92 0 L104 0 L110 -6" stroke="#5a2e12" stroke-width="5" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
  <path d="M-160 -8 L160 -8 L160 -26 L-160 -26 Z" fill="#a8582e" stroke="#5a2e12" stroke-width="3.5" stroke-linejoin="round"/>
  <path d="M-160 -26 L-146 -62 L146 -62 L160 -26 Z" fill="#c9763e" stroke="#5a2e12" stroke-width="3.5" stroke-linejoin="round"/>
  <path d="M-160 -26 L-146 -62 Q-176 -48 -160 -8 Z" fill="#8a4422" stroke="#5a2e12" stroke-width="3" stroke-linejoin="round"/>
  <path d="M118 -62 L146 -62 L160 -26 L112 -26 Z" fill="#8a4422" stroke="#5a2e12" stroke-width="2.5" stroke-linejoin="round"/>
  <g stroke="#f4e8c0" stroke-width="1.8">${Array.from({ length: 8 }, (_, i) => `<path d="M${-146 + i * 2} ${-58 + i * 4.4} L${118 + i * 3} ${-58 + i * 4.4}"/>`).join('')}</g>
  <g fill="#f3e3b0" stroke="#b8860b" stroke-width="2">${Array.from({ length: 8 }, (_, i) => `<path d="M${88 - i * 22} ${-60 + i * 4.4} l8 0 l-4 -9 Z" transform="translate(${-8} ${6})"/>`).join('')}</g>
  <g fill="#f0cc5c" stroke="#b8860b" stroke-width="1.6">${Array.from({ length: 4 }, (_, i) => `<circle cx="${130 + i * 0}" cy="${-56 + i * 9}" r="2.6"/>`).join('')}</g>
  <path d="M-150 -14 L150 -14" stroke="#f0cc5c" stroke-width="3" stroke-linecap="round"/>
  <g fill="#f0cc5c" stroke="#b8860b" stroke-width="1.5">${[-100, -40, 20, 80].map(x => `<circle cx="${x}" cy="-17" r="3.4"/>`).join('')}</g></g>`
BOX18.guzheng = '-182 -78 360 84'

// ---------- 天气 / 自然 ----------
P18.footprints = () => {
  const print = (x, y, a) => `<g transform="translate(${x} ${y}) rotate(${a})"><ellipse cx="9" cy="0" rx="13" ry="8.5" fill="#bcd0e4" stroke="#8fabc8" stroke-width="2.5"/><ellipse cx="-12" cy="0" rx="8" ry="6.5" fill="#bcd0e4" stroke="#8fabc8" stroke-width="2.5"/><path d="M5 -3 L15 -3 M5 2 L15 2" stroke="#e8f2fa" stroke-width="2" stroke-linecap="round"/></g>`
  return [[-150, -10, -6], [-100, -30, 6], [-50, -10, -6], [0, -30, 6], [50, -10, -6], [100, -30, 6], [150, -10, -6]].map(a => print(...a)).join('')
}
BOX18.footprints = '-176 -46 352 50'

P18.wind = () => `<g stroke-linecap="round" stroke-linejoin="round" fill="none">
  <path d="M-130 -126 H-30 C-4 -126 2 -154 -18 -156 C-32 -156 -34 -140 -22 -138" stroke="#6fb0de" stroke-width="9"/><path d="M-130 -126 H-30 C-4 -126 2 -154 -18 -156 C-32 -156 -34 -140 -22 -138" stroke="#bfe4fa" stroke-width="5"/>
  <path d="M-120 -86 H60 C100 -86 112 -128 82 -130 C60 -130 56 -106 74 -104" stroke="#6fb0de" stroke-width="9"/><path d="M-120 -86 H60 C100 -86 112 -128 82 -130 C60 -130 56 -106 74 -104" stroke="#bfe4fa" stroke-width="5"/>
  <path d="M-100 -46 H20 C54 -46 62 -14 36 -14 C20 -14 18 -32 30 -34" stroke="#6fb0de" stroke-width="9"/><path d="M-100 -46 H20 C54 -46 62 -14 36 -14 C20 -14 18 -32 30 -34" stroke="#bfe4fa" stroke-width="5"/>
  <path d="M60 -50 H110 C128 -50 132 -34 120 -30" stroke="#6fb0de" stroke-width="9"/><path d="M60 -50 H110 C128 -50 132 -34 120 -30" stroke="#bfe4fa" stroke-width="5"/></g>
  <g transform="translate(100 -150) rotate(-28)"><path d="M-22 0 Q0 -20 24 0 Q0 18 -22 0 Z" fill="#7cc24f" stroke="#3f8a2c" stroke-width="2.5" stroke-linejoin="round"/><path d="M-26 2 L22 -1" stroke="#3f8a2c" stroke-width="2.5" stroke-linecap="round"/></g>`
BOX18.wind = '-146 -176 292 184'

P18.skyfirework = (c = '#e0402f') => {
  let s = ''
  for (let i = 0; i < 14; i++) { const a = i * 360 / 14; s += `<g transform="rotate(${a})"><path d="M0 -34 L0 -84" stroke="${c}" stroke-width="7" stroke-linecap="round"/><path d="M0 -62 L0 -80" stroke="#fff3a8" stroke-width="3" stroke-linecap="round"/><circle cx="0" cy="-96" r="6" fill="${i % 2 ? '#ffd34d' : c}"/></g>` }
  for (let i = 0; i < 14; i++) { const a = i * 360 / 14 + 360 / 28; s += `<g transform="rotate(${a})"><path d="M0 -46 L0 -62" stroke="#ffd34d" stroke-width="5" stroke-linecap="round"/><circle cx="0" cy="-80" r="3.6" fill="#fff3a8"/></g>` }
  return `<g transform="translate(0 -122)"><circle r="40" fill="${c}" opacity=".18"/><circle r="22" fill="#fff3a8" opacity=".85"/><circle r="12" fill="#fff"/>${s}</g>`
}
BOX18.skyfirework = '-124 -244 248 244'

// ---------- 身体部位 ----------
P18.eye = () => `<path d="M-64 -52 Q0 -108 64 -52 Q0 4 -64 -52 Z" fill="#fff" stroke="#3d2d22" stroke-width="4" stroke-linejoin="round"/>
  <circle cx="0" cy="-52" r="25" fill="#8a5a30"/><circle cx="0" cy="-52" r="25" fill="none" stroke="#5a3a1c" stroke-width="3"/><circle cx="0" cy="-52" r="12" fill="#2a1c14"/>
  <circle cx="-8" cy="-62" r="7" fill="#fff"/><circle cx="8" cy="-44" r="3.4" fill="#fff"/>
  <path d="M-64 -52 Q0 -108 64 -52" stroke="#3d2d22" stroke-width="8" fill="none" stroke-linecap="round"/>
  <g stroke="#3d2d22" stroke-width="4.5" stroke-linecap="round" fill="none"><path d="M-60 -60 Q-70 -68 -76 -80"/><path d="M-42 -76 Q-50 -88 -54 -98"/><path d="M-20 -86 Q-24 -98 -26 -108"/><path d="M6 -90 Q8 -102 8 -112"/><path d="M30 -84 Q36 -96 40 -104"/><path d="M50 -70 Q60 -80 66 -90"/></g>`
BOX18.eye = '-84 -118 168 126'

P18.ear = () => `<path d="M-4 -16 C-46 -26 -58 -92 -24 -122 C8 -146 58 -124 54 -82 C52 -54 30 -44 26 -24 C22 -4 6 0 -4 -16 Z" fill="#f6c9a0" stroke="#c98a5e" stroke-width="4" stroke-linejoin="round"/>
  <path d="M-8 -34 C-30 -44 -36 -88 -16 -106 C6 -122 40 -108 36 -82 C34 -64 20 -62 14 -44" stroke="#d99468" stroke-width="4.5" fill="none" stroke-linecap="round"/>
  <path d="M-2 -92 C18 -100 28 -84 20 -72 C14 -62 4 -66 6 -54" stroke="#d99468" stroke-width="4" fill="none" stroke-linecap="round"/>
  <ellipse cx="8" cy="-24" rx="9" ry="7" fill="#f0a8a0" opacity=".6"/><path d="M-26 -100 Q-26 -112 -10 -118" stroke="#fff" stroke-width="5" opacity=".6" fill="none" stroke-linecap="round"/>`
BOX18.ear = '-66 -150 132 156'

P18.mouth = () => `<path d="M-72 -54 Q-32 -82 0 -66 Q32 -82 72 -54 Q42 2 0 2 Q-42 2 -72 -54 Z" fill="#e0506a" stroke="#a8283f" stroke-width="4" stroke-linejoin="round"/>
  <path d="M-60 -52 Q0 -64 60 -52 Q36 -8 0 -8 Q-36 -8 -60 -52 Z" fill="#6e1a2a"/>
  <path d="M-30 -22 Q0 -36 30 -22 Q16 -10 0 -10 Q-16 -10 -30 -22 Z" fill="#f08a9a"/>
  <path d="M-58 -51 Q0 -63 58 -51 L54 -37 Q0 -49 -54 -37 Z" fill="#fff"/>
  <path d="M-30 -57 L-28 -43 M-10 -60 L-9 -46 M10 -60 L9 -46 M30 -57 L28 -43" stroke="#d8d0d4" stroke-width="2"/>
  <path d="M-30 -74 Q-10 -78 0 -70" stroke="#f89aaa" stroke-width="4" fill="none" stroke-linecap="round" opacity=".7"/>
  <path d="M-72 -54 Q-80 -56 -82 -64 M72 -54 Q80 -56 82 -64" stroke="#a8283f" stroke-width="4" fill="none" stroke-linecap="round"/>`
BOX18.mouth = '-90 -90 180 98'

P18.hand = () => {
  const fing = [[-30, -62, -30, -116], [-10, -64, -10, -128], [10, -64, 10, -120], [30, -60, 30, -102]]
  const th = 'M-32 -32 L-66 -70'
  const draw = (col, w, ex) => fing.map(([a, b, c, d]) => `<path d="M${a} ${b} L${c} ${d}" stroke="${col}" stroke-width="${18 + ex}" stroke-linecap="round" fill="none"/>`).join('') + `<path d="${th}" stroke="${col}" stroke-width="${20 + ex}" stroke-linecap="round" fill="none"/>`
  return `${draw('#d9945e', 0, 6)}<path d="M-30 -36 Q-40 -4 -20 0 L20 0 Q42 -4 40 -36 L42 -66 L-40 -66 Z" fill="#d9945e" transform="translate(0 0) scale(1.06 1)" stroke="#d9945e" stroke-width="6" stroke-linejoin="round"/>
  ${draw('#f8cfa6', 0, 0)}<path d="M-30 -36 Q-40 -4 -20 0 L20 0 Q42 -4 40 -36 L42 -66 L-40 -66 Z" fill="#f8cfa6"/>
  <path d="M-16 -50 Q0 -36 24 -46 M-10 -28 Q6 -20 22 -26" stroke="#e8a878" stroke-width="3" fill="none" stroke-linecap="round"/>
  <circle cx="-26" cy="-34" r="6" fill="#f4a0a0" opacity=".45"/>`
}
BOX18.hand = '-86 -142 160 148'

P18.foot = () => {
  const T = [[-26, -118, 13.5], [-4, -130, 11], [15, -128, 10], [30, -119, 9], [41, -106, 8]]
  const toes = fill => T.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#f8cfa6" ${fill ? '' : 'stroke="#d9945e" stroke-width="3.5"'}/>`).join('')
  return `${toes(false)}<path d="M-38 -96 C-52 -62 -44 -30 -30 -14 C-20 2 22 2 30 -14 C42 -34 48 -62 50 -90 C40 -104 -26 -108 -38 -96 Z" fill="#f8cfa6" stroke="#d9945e" stroke-width="3.5" stroke-linejoin="round"/>${toes(true)}
  <g fill="#fbe4cc">${T.map(([x, y, r]) => `<circle cx="${x - 1}" cy="${y - r * .35}" r="${r * .42}"/>`).join('')}</g>
  <path d="M-30 -74 Q-30 -46 -18 -30" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round" opacity=".6"/><ellipse cx="8" cy="-24" rx="14" ry="8" fill="#f4a0a0" opacity=".35"/>`
}
BOX18.foot = '-62 -150 120 156'

// ---------- 月相 / 民俗 ----------
P18.moonphase = (n = 4) => {
  n = Number(n) % 8
  const R = 70, cy = -70, k = 40
  const disc = n === 0 ? `<circle cx="0" cy="${cy}" r="${R}" fill="#23345f" opacity=".6" stroke="#6a80b8" stroke-width="3" stroke-dasharray="7 5"/>`
    : `<circle cx="0" cy="${cy}" r="${R}" fill="#23345f" stroke="#3a4f86" stroke-width="3"/>`
  const T = cy - R, B = cy + R
  const right = `M0 ${T} A${R} ${R} 0 0 1 0 ${B}`, left = `M0 ${T} A${R} ${R} 0 0 0 0 ${B}`
  const lit = { 1: `${right} A${k} ${R} 0 0 0 0 ${T} Z`, 2: `${right} Z`, 3: `${right} A${k} ${R} 0 0 1 0 ${T} Z`, 5: `${left} A${k} ${R} 0 0 0 0 ${T} Z`, 6: `${left} Z`, 7: `${left} A${k} ${R} 0 0 1 0 ${T} Z` }[n]
  const lp = n === 4 ? `<circle cx="0" cy="${cy}" r="${R - 2}" fill="#fbe9a2"/>` : lit ? `<path d="${lit}" fill="#fbe9a2" stroke="#fbe9a2" stroke-width="3" stroke-linejoin="round"/>` : ''
  const cr = n >= 1 ? `<g fill="#e8d17c" opacity=".55"><circle cx="-14" cy="${cy - 20}" r="9"/><circle cx="16" cy="${cy + 18}" r="7"/><circle cx="-24" cy="${cy + 24}" r="4"/><circle cx="26" cy="${cy - 26}" r="5"/></g>` : ''
  return `${disc}${lp}${(n === 4 || n === 3 || n === 5) ? cr : (n === 2 || n === 1) ? '' : ''}`
}
BOX18.moonphase = '-80 -150 160 160'

P18.papercut = () => {
  const rep = (n, f) => Array.from({ length: n }, (_, i) => `<g transform="rotate(${i * 360 / n})">${f}</g>`).join('')
  const H = '#ffe9cf'
  return `<g transform="translate(0 -100)"><circle r="92" fill="#d9302a"/>${rep(16, '<circle cx="0" cy="-90" r="11" fill="#d9302a"/>')}
  <circle r="86" fill="none" stroke="${H}" stroke-width="3" stroke-dasharray="2 8" stroke-linecap="round"/>
  ${rep(16, `<path d="M0 -76 Q6 -70 0 -62 Q-6 -70 0 -76Z" fill="${H}"/>`)}
  ${rep(8, `<path d="M0 -58 Q20 -52 14 -30 Q0 -22 -14 -30 Q-20 -52 0 -58Z" fill="${H}"/><path d="M0 -50 Q8 -44 0 -34 Q-8 -44 0 -50Z" fill="#d9302a"/>`)}
  ${rep(8, `<circle cx="0" cy="-66" r="0" fill="${H}"/><path d="M-4 -24 L0 -34 L4 -24 L0 -18Z" fill="${H}" transform="rotate(22.5)"/>`)}
  <circle r="20" fill="${H}"/>${rep(8, '<ellipse cx="0" cy="-12" rx="4.5" ry="7" fill="#d9302a"/>')}<circle r="5" fill="#f6c744"/></g>`
}
BOX18.papercut = '-106 -204 212 208'

P18.operamask = (c = 'red') => {
  const T = {
    red: ['#d9382c', '#2a2a2e', '#ffe8c8', '#f6c744'], black: ['#2a2a30', '#f6f0e0', '#f6f0e0', '#f6c744'], white: ['#fbf6ec', '#2a2a2e', '#2a2a2e', '#d9382c'],
    blue: ['#3a73c9', '#2a2a2e', '#fbf6ec', '#f6c744'], gold: ['#e8b73c', '#d9382c', '#2a2a2e', '#d9382c']
  }
  const [f, line, eyeW, acc] = T[c] || T.red
  const edge = c === 'white' ? '#c9b898' : '#000'
  const side = `<path d="M-64 -118 Q-58 -168 -12 -152 Q-36 -146 -64 -118 Z" fill="${line}"/><path d="M-62 -122 Q-70 -112 -66 -100 Q-56 -112 -50 -120Z" fill="${line}"/>
    <path d="M-60 -112 Q-34 -140 -8 -116 Q-34 -100 -60 -112 Z" fill="${c === 'black' ? '#d9382c' : line}"/>
    <path d="M-52 -113 Q-34 -130 -14 -116 Q-34 -104 -52 -113 Z" fill="${eyeW === '#2a2a2e' ? '#fff' : eyeW}"/><circle cx="-32" cy="-116" r="7" fill="#2a2a2e"/><circle cx="-30" cy="-118" r="2.4" fill="#fff"/>
    <path d="M-62 -70 Q-48 -50 -30 -64 Q-44 -80 -62 -70 Z" fill="${acc}" opacity=".95"/><path d="M-58 -42 Q-40 -30 -22 -44" stroke="${line}" stroke-width="4" fill="none" stroke-linecap="round"/>`
  return `<path d="M-70 -122 C-74 -176 -42 -200 0 -200 C42 -200 74 -176 70 -122 C68 -62 42 0 0 0 C-42 0 -68 -62 -70 -122 Z" fill="${f}" stroke="${edge}" stroke-opacity=".55" stroke-width="4" stroke-linejoin="round"/>
  <path d="M-44 -192 Q0 -212 44 -192" stroke="${acc}" stroke-width="7" fill="none" stroke-linecap="round"/><circle cx="0" cy="-204" r="6" fill="${acc}"/>
  <path d="M-10 -176 Q0 -192 10 -176 Q0 -158 -10 -176Z" fill="${acc}"/>
  <path d="M-8 -138 L8 -138 L12 -92 Q24 -84 20 -76 Q0 -70 -20 -76 Q-24 -84 -12 -92 Z" fill="${c === 'white' ? '#f3e6cc' : eyeW}" opacity=".35"/>
  <g>${side}</g><g transform="scale(-1 1)">${side}</g>
  <path d="M-22 -64 Q0 -48 22 -64" stroke="${line}" stroke-width="3.5" fill="none" stroke-linecap="round"/>
  <path d="M-30 -30 Q0 -4 30 -30 Q0 -20 -30 -30 Z" fill="#c4283a" stroke="${line}" stroke-width="3" stroke-linejoin="round"/>
  <path d="M-12 -26 L12 -26" stroke="#fff" stroke-width="4" stroke-linecap="round"/>`
}
BOX18.operamask = '-82 -216 164 220'

P18.glyph = (ch = '字') => `<rect x="-110" y="-220" width="220" height="220" rx="8" fill="#fbf3dc" stroke="#c9b68a" stroke-width="3"/>
  <rect x="-100" y="-210" width="200" height="200" fill="none" stroke="#e6d6ae" stroke-width="1.5"/>
  <path d="M-100 -110 L100 -110 M0 -210 L0 -10" stroke="#e8c4b0" stroke-width="1.5" stroke-dasharray="6 6"/>
  <text x="0" y="-48" text-anchor="middle" font-size="180" fill="#3d3024" style="font-family:var(--font-kai),'Kaiti SC',serif">${String(ch).replace(/&/g, '&amp;').replace(/</g, '&lt;')}</text>`
BOX18.glyph = '-114 -224 228 228'

// ---------- 涂色页（data-paint 区域；其余细节 pointer-events=none） ----------
const PA = (n) => `data-paint="${n}" fill="#fffdf6" stroke="#3d3024" stroke-width="3" stroke-linejoin="round"`
const PD = 'fill="none" stroke="#3d3024" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" pointer-events="none"'

P18.paintvase = () => {
  const N = [[-372, 36], [-360, 38], [-338, 27], [-300, 22], [-262, 28], [-240, 50], [-215, 84], [-190, 106], [-150, 118], [-100, 112], [-60, 92], [-28, 76], [-10, 80], [0, 84]]
  const m = N.map((p, i) => i === 0 ? (N[1][1] - p[1]) / (N[1][0] - p[0]) : i === N.length - 1 ? (p[1] - N[i - 1][1]) / (p[0] - N[i - 1][0]) : (N[i + 1][1] - N[i - 1][1]) / (N[i + 1][0] - N[i - 1][0]))
  const w = (y) => {
    let i = 0
    while (i < N.length - 2 && y > N[i + 1][0]) i++
    const [y0, w0] = N[i], [y1, w1] = N[i + 1], h = y1 - y0, t = (y - y0) / h
    const t2 = t * t, t3 = t2 * t
    return (2 * t3 - 3 * t2 + 1) * w0 + (t3 - 2 * t2 + t) * h * m[i] + (-2 * t3 + 3 * t2) * w1 + (t3 - t2) * h * m[i + 1]
  }
  const f = (v) => v.toFixed(1)
  const band = (ya, yb) => {
    const ys = []
    for (let y = ya; y < yb; y += 4) ys.push(y)
    ys.push(yb)
    const R = ys.map(y => `${f(w(y))} ${y}`), L = ys.slice().reverse().map(y => `${f(-w(y))} ${y}`)
    return 'M' + R.join(' L') + ' L' + L.join(' L') + ' Z'
  }
  const lap = (cx) => `M${cx - 21} -215 L${cx + 21} -215 L${cx + 21} -203 Q${cx + 21} -190 ${cx} -178 Q${cx - 21} -190 ${cx - 21} -203 Z`
  const lapIn = (cx) => `M${cx - 12} -209 L${cx + 12} -209 L${cx + 12} -203 Q${cx + 12} -195 ${cx} -188 Q${cx - 12} -195 ${cx - 12} -203 Z`
  const lp = (cx, c) => `M${cx - 17} -28 L${cx - 17} -50 Q${cx - 17} -72 ${cx} -72 Q${cx + 17} -72 ${cx + 17} -50 L${cx + 17} -28 Z`.replace(/17/g, 23)
  const petalL = 'M0 -84 C-34 -90 -64 -110 -68 -142 C-40 -138 -14 -116 0 -84 Z'
  const petalC = 'M0 -84 C-24 -104 -24 -134 0 -158 C24 -134 24 -104 0 -84 Z'
  const leafL = 'M-30 -80 C-52 -100 -84 -104 -102 -98 C-96 -72 -62 -64 -30 -80 Z'
  const cx3 = [-46, 0, 46]
  return `<path ${PA(1)} d="${band(-372, -338)}"/>
  <path ${PA(2)} d="${band(-338, -215)}"/>
  <path ${PA(3)} d="${band(-215, -28)}"/>
  <path ${PA(4)} d="${band(-28, 0)}"/>
  ${[-63, 0, 63].map((c, i) => `<path ${PA(5 + i)} d="${lap(c)}"/>`).join('')}
  <path ${PA(8)} d="${leafL}"/>
  <path ${PA(9)} d="${leafL}" transform="scale(-1 1)"/>
  <path ${PA(10)} d="${petalL}"/>
  <path ${PA(11)} d="${petalL}" transform="scale(-1 1)"/>
  <path ${PA(12)} d="${petalC}"/>
  ${cx3.map((c, i) => `<path ${PA(13 + i)} d="${lp(c)}"/>`).join('')}
  ${[-63, 0, 63].map(c => `<path ${PD} d="${lapIn(c)}"/>`).join('')}
  <path ${PD} d="M-96 -108 C-70 -92 -50 -86 -34 -82 M96 -108 C70 -92 50 -86 34 -82"/>
  <path ${PD} d="M0 -96 L0 -144 M-26 -100 C-40 -112 -50 -124 -54 -134 M26 -100 C40 -112 50 -124 54 -134"/>
  ${cx3.map(c => `<path ${PD} d="M${c} -36 L${c} -58"/>`).join('')}
  <path ${PD} d="M-32 -348 L32 -348 M-31 -362 L31 -362"/>
  <path ${PD} d="M-12 -318 q-10 -4 -8 -12 q3 -8 11 -4 q5 4 0 8 M12 -296 q10 -4 8 -12 q-3 -8 -11 -4 q-5 4 0 8 M-12 -282 q-8 0 -8 -8 M10 -318 q8 0 8 8"/>
  <path ${PD} d="M-74 -14 L74 -14"/>`
}
BOX18.paintvase = '-150 -384 300 388'

P18.paintmask = () => {
  const ear = 'M-100 -212 C-132 -218 -146 -160 -126 -128 C-118 -116 -108 -118 -102 -130 Z'
  const brow = 'M-12 -200 C-30 -236 -70 -242 -98 -208 C-70 -214 -44 -196 -22 -166 C-18 -176 -14 -188 -12 -200 Z'
  const eyeP = 'M-94 -164 C-72 -192 -30 -186 -14 -142 C-36 -112 -80 -118 -94 -164 Z'
  const mir = (d, n, t = '') => `<path ${PA(n)} d="${d}"/>` + `<path ${PA(n + 1)} d="${d}" transform="scale(-1 1)"/>`
  return `<path ${PA(1)} d="${ear}"/><path ${PA(2)} d="${ear}" transform="scale(-1 1)"/>
  <path ${PA(3)} d="M0 -30 C-60 -30 -104 -90 -104 -190 C-104 -270 -60 -330 0 -330 C60 -330 104 -270 104 -190 C104 -90 60 -30 0 -30 Z"/>
  <ellipse ${PA(4)} cx="-48" cy="-92" rx="27" ry="23" transform="rotate(-20 -48 -92)"/>
  <ellipse ${PA(5)} cx="-48" cy="-92" rx="27" ry="23" transform="scale(-1 1) rotate(-20 -48 -92)"/>
  <path ${PA(6)} d="${eyeP}"/><path ${PA(7)} d="${eyeP}" transform="scale(-1 1)"/>
  <path ${PA(8)} d="M-11 -176 L11 -176 C16 -140 22 -112 20 -96 C10 -84 -10 -84 -20 -96 C-22 -112 -16 -140 -11 -176 Z"/>
  <path ${PA(9)} d="${brow}"/><path ${PA(10)} d="${brow}" transform="scale(-1 1)"/>
  <path ${PA(11)} d="M0 -290 C22 -266 20 -238 0 -222 C-20 -238 -22 -266 0 -290 Z"/>
  <path ${PA(12)} d="M-38 -80 Q0 -58 38 -80 C46 -52 24 -36 0 -36 C-24 -36 -46 -52 -38 -80 Z"/>
  <path ${PA(13)} d="M-104 -215 C-104 -310 -58 -352 0 -352 C58 -352 104 -310 104 -215 L84 -230 C70 -268 38 -292 0 -292 C-38 -292 -70 -268 -84 -230 Z"/>
  ${[-1, 1].map(s => `<g transform="scale(${s} 1)" pointer-events="none"><ellipse cx="-52" cy="-146" rx="21" ry="11" transform="rotate(-14 -52 -146)" fill="#fff" stroke="#3d3024" stroke-width="2.5"/><circle cx="-46" cy="-146" r="7" fill="#3d3024"/><circle cx="-44" cy="-148" r="2" fill="#fff"/></g>`).join('')}
  <path ${PD} d="M-18 -66 Q0 -54 18 -66"/>
  <path ${PD} d="M-14 -92 Q-8 -86 -3 -91 M14 -92 Q8 -86 3 -91"/>
  <path ${PD} d="M-112 -180 C-122 -176 -126 -160 -118 -146 M112 -180 C122 -176 126 -160 118 -146"/>`
}
BOX18.paintmask = '-150 -384 300 388'
