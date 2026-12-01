// 角色：团团、圆圆（重阳手工画里的黄色黏土小团子，头顶有螺旋纹）、乌龟爷爷。全部用 SVG 画。
// 说话时嘴巴会动：audio.js 播放某个角色的配音时，带 data-role 的角色会加上 .talking。

import { onSpeak } from '../core/audio.js'
import { artStyle, ensureInkDefs } from './style.js'
import { inkCharacter } from './ink/characters.js'
import { localizeInk } from './ink/bake.js'

const ROLE_OF = { yuanyuan: '圆圆', tuantuan: '团团', turtle: '乌龟爷爷' }

const css = `
.chr { overflow: visible; }
.chr .eyes { transform-box: fill-box; transform-origin: center; animation: chr-blink 4.2s infinite; }
@keyframes chr-blink { 0%,94%,100% { transform: scaleY(1); } 97% { transform: scaleY(.1); } }
.chr .m-open { display: none; }
.chr.talking .m-open { display: inline; transform-box: fill-box; transform-origin: center top; animation: chr-talk .18s infinite alternate; }
.chr.talking .m-closed { display: none; }
@keyframes chr-talk { from { transform: scaleY(.45); } to { transform: scaleY(1.1); } }
.chr .bodyg { transform-box: fill-box; transform-origin: 50% 100%; animation: chr-breathe 2.8s ease-in-out infinite; }
@keyframes chr-breathe { 0%,100% { transform: scale(1, 1); } 50% { transform: scale(1.025, .975); } }
.chr.talking .bodyg { animation: chr-bounce .36s ease-in-out infinite alternate; }
@keyframes chr-bounce { from { transform: scale(1.03, .96); } to { transform: scale(.98, 1.03) translateY(-2%); } }
.chr.happy .bodyg { animation: chr-jump .5s ease-out 2; }
@keyframes chr-jump-x {} 
.chr .arm-up { display: none; }
.chr.raise-r .arm-up, .chr.wave .arm-up { display: inline; }
.chr.raise-r .arm-r, .chr.wave .arm-r { display: none; }
.chr.wave .arm-up { transform-box: fill-box; transform-origin: 0% 100%; animation: chr-wave .4s ease-in-out 4 alternate; }
@keyframes chr-wave { from { transform: rotate(-12deg); } to { transform: rotate(16deg); } }
.chr.walking .leg-l { animation: chr-step .4s ease-in-out infinite alternate; }
.chr.walking .leg-r { animation: chr-step .4s ease-in-out infinite alternate-reverse; }
@keyframes chr-step { from { transform: rotate(-14deg); } to { transform: rotate(14deg); } }
.chr .head { transform-box: fill-box; transform-origin: 50% 85%; transition: transform .5s ease-in-out; }
.chr.look-r .head { transform: rotate(7deg) translateX(2px); }
.chr.look-l .head { transform: rotate(-7deg) translateX(-2px); }
.chr.nod .head { transform-box: fill-box; transform-origin: 50% 100%; animation: chr-nod .4s ease-in-out 2; }
@keyframes chr-nod { 50% { transform: rotate(8deg); } }
.chr.shiver .bodyg { animation: chr-shiver .08s linear 12; }
@keyframes chr-shiver { 0%,100% { transform: translateX(0); } 50% { transform: translateX(2px); } }
.chr .prop { transform-box: fill-box; transform-origin: center; animation: chr-propin .45s cubic-bezier(.3,1.6,.6,1); }
@keyframes chr-propin { from { transform: scale(.2) translateY(-30px); opacity: 0; } to { transform: none; opacity: 1; } }
@keyframes chr-jump { 0%,100% { transform: translateY(0) scale(1); } 30% { transform: translateY(0) scale(1.08,.9); } 60% { transform: translateY(-18%) scale(.95,1.06); } }
`
document.head.append(Object.assign(document.createElement('style'), { textContent: css }))

let gid = 0

// 团团、圆圆：黏土团子做的小脑袋 + 小身子、小胳膊、小腿，像两个小娃娃。
// 画布 200×200，脚底在 y≈190。胳膊是单独的组（.arm-l / .arm-r），可以挥手、举东西；
// 身上的东西（围巾、棉袄、帽子、手里拿的伞……）放在 .props 里，由 wear()/hold() 加上去。
function dumpling(kind) {
  const id = 'd' + (++gid)
  const isGirl = kind === 'yuanyuan'
  const cloth = isGirl ? '#e2574a' : '#3f6fb5', cloth2 = isGirl ? '#c4402f' : '#2f5c9e'
  const accessory = isGirl
    ? `<g transform="translate(136 30) rotate(18) scale(.8)">
         <path d="M0 0 C-22 -18 -30 6 -4 6 Z" fill="#d9453a"/><path d="M0 0 C22 -18 30 6 4 6 Z" fill="#d9453a"/>
         <circle r="6" fill="#ef6b5c"/></g>`
    : `<g transform="translate(102 22) scale(.85)">
         <path d="M0 6 C0 -6 1 -14 4 -22" stroke="#4f8a3c" stroke-width="5" fill="none" stroke-linecap="round"/>
         <path d="M3 -18 C14 -34 34 -30 36 -22 C26 -14 12 -12 3 -18 Z" fill="#6cae52"/>
         <path d="M2 -14 C-8 -28 -26 -26 -28 -18 C-18 -10 -6 -10 2 -14 Z" fill="#7fc062"/></g>`
  const lashes = isGirl ? `<path d="M74 72 l-6 -5 M126 72 l6 -5" stroke="#3a2a1c" stroke-width="3" stroke-linecap="round"/>` : ''
  const bodyShape = isGirl
    ? `<path d="M76 112 Q100 104 124 112 L138 164 Q100 174 62 164 Z" fill="${cloth}"/><path d="M62 164 Q100 174 138 164 L136 158 Q100 168 64 158 Z" fill="${cloth2}"/>
       <circle cx="100" cy="128" r="4" fill="#f6d36a"/><circle cx="100" cy="142" r="4" fill="#f6d36a"/>`
    : `<path d="M74 112 Q100 104 126 112 L130 160 L70 160 Z" fill="${cloth}"/><path d="M100 110 L100 160" stroke="${cloth2}" stroke-width="3"/>
       <circle cx="92" cy="126" r="3.5" fill="#f6d36a"/><circle cx="92" cy="142" r="3.5" fill="#f6d36a"/>
       <rect x="72" y="156" width="56" height="12" rx="4" fill="#3e3a38"/>`
  const arm = side => {
    const sx = side === 'l' ? 76 : 124, hx = side === 'l' ? 60 : 140
    return `<g class="arm arm-${side}"><path d="M${sx} 118 Q${(sx + hx) / 2 + (side === 'l' ? -6 : 6)} 132 ${hx} 150" stroke="${cloth}" stroke-width="15" stroke-linecap="round" fill="none"/>
      <circle class="hand" cx="${hx}" cy="152" r="8.5" fill="url(#${id})"/></g>`
  }
  // 举起来的右手（拿东西、挥手时显示）
  const armUp = `<g class="arm arm-up"><path d="M124 118 Q144 112 152 90" stroke="${cloth}" stroke-width="15" stroke-linecap="round" fill="none"/>
      <circle class="hand" cx="153" cy="86" r="8.5" fill="url(#${id})"/><g class="inhand" transform="translate(153 86)"></g></g>`
  return `
  <defs><radialGradient id="${id}" cx="38%" cy="30%" r="75%">
    <stop offset="0" stop-color="#fff1a8"/><stop offset=".45" stop-color="#f8d150"/><stop offset="1" stop-color="#e2a52b"/></radialGradient></defs>
  <ellipse cx="100" cy="192" rx="46" ry="7" fill="rgba(70,45,10,.16)"/>
  <g class="bodyg">
    <g class="legs"><g class="leg leg-l" style="transform-origin:88px 160px"><rect x="81" y="158" width="14" height="24" rx="6" fill="${isGirl ? '#f6c9b8' : '#3e3a38'}"/><ellipse cx="86" cy="186" rx="11" ry="6" fill="${isGirl ? '#c4402f' : '#5a3a26'}"/></g>
      <g class="leg leg-r" style="transform-origin:112px 160px"><rect x="105" y="158" width="14" height="24" rx="6" fill="${isGirl ? '#f6c9b8' : '#3e3a38'}"/><ellipse cx="114" cy="186" rx="11" ry="6" fill="${isGirl ? '#c4402f' : '#5a3a26'}"/></g></g>
    ${arm('l')}
    <g class="torso">${bodyShape}</g>
    <g class="coat-slot"></g>
    ${arm('r')}
    <g class="head">
      <path d="M100 18 C146 18 160 46 158 72 C156 102 132 114 100 114 C68 114 44 102 42 72 C40 46 54 18 100 18 Z" fill="url(#${id})"/>
      <path d="M96 24 C120 22 132 34 130 46 C128 58 112 60 102 57 C92 54 91 45 99 42 C106 40 112 44 110 49"
        stroke="#e0a22a" stroke-width="4.5" fill="none" stroke-linecap="round" opacity=".85"/>
      ${accessory}
      <g class="eyes">
        <ellipse cx="80" cy="80" rx="7" ry="9" fill="#33241a"/><ellipse cx="120" cy="80" rx="7" ry="9" fill="#33241a"/>
        <circle cx="82.5" cy="76.5" r="2.6" fill="#fff"/><circle cx="122.5" cy="76.5" r="2.6" fill="#fff"/>
      </g>
      ${lashes}
      <ellipse cx="64" cy="96" rx="10" ry="6" fill="#f4907e" opacity=".55"/><ellipse cx="136" cy="96" rx="10" ry="6" fill="#f4907e" opacity=".55"/>
      <path class="m-closed" d="M91 96 Q100 106 109 96" stroke="#7a3b1e" stroke-width="3.5" fill="none" stroke-linecap="round"/>
      <ellipse class="m-open" cx="100" cy="100" rx="8" ry="7" fill="#a8402c"/>
      <g class="hat-slot"></g>
    </g>
    <g class="neck-slot"></g>
    ${armUp}
  </g>`
}

// 身上能穿戴的东西（以角色画布 200×200 为坐标）
const WEAR = {
  scarf: `<g class="prop prop-scarf"><path d="M66 108 Q100 124 134 108 L136 122 Q100 138 64 122 Z" fill="#d63a2c"/>
    <path d="M118 118 L126 156 L140 154 L130 116 Z" fill="#d63a2c"/><path d="M126 156 l2 7 M132 155 l2 7 M138 154 l2 7" stroke="#d63a2c" stroke-width="3"/>
    <path d="M70 114 Q100 128 130 114" stroke="#f6d36a" stroke-width="2.5" fill="none" stroke-dasharray="5 5"/></g>`,
  coat: `<g class="prop prop-coat"><path d="M70 108 Q100 100 130 108 L142 180 Q100 188 58 180 Z" fill="#b8562e"/>
    <path d="M70 108 Q100 120 130 108 Q132 100 100 96 Q68 100 70 108 Z" fill="#f4efe4"/>
    <path d="M100 112 L100 182" stroke="#8a3a1e" stroke-width="3"/><g stroke="#a04a26" stroke-width="2" opacity=".7"><path d="M64 140 Q100 146 136 140 M61 160 Q100 168 139 160"/></g>
    <g fill="#f6d36a"><rect x="94" y="124" width="12" height="5" rx="2"/><rect x="94" y="142" width="12" height="5" rx="2"/><rect x="94" y="160" width="12" height="5" rx="2"/></g></g>`,
  hat: `<g class="prop prop-hat"><path d="M48 52 Q100 -6 152 52 Q100 40 48 52 Z" fill="#d63a2c"/><rect x="44" y="46" width="112" height="14" rx="7" fill="#f4efe4"/><circle cx="100" cy="14" r="11" fill="#f4efe4"/></g>`,
  tigerhat: `<g class="prop prop-tigerhat"><path d="M46 56 Q100 -8 154 56 Q100 44 46 56 Z" fill="#f39a2b"/><circle cx="58" cy="24" r="12" fill="#f39a2b"/><circle cx="142" cy="24" r="12" fill="#f39a2b"/>
    <text x="100" y="40" text-anchor="middle" font-size="20" fill="#4a2e1a" font-family="XileKai,STKaiti,KaiTi,serif">王</text><rect x="44" y="50" width="112" height="10" rx="5" fill="#d63a2c"/></g>`,
  flower: `<g class="prop prop-flower" transform="translate(136 34)">${[0, 72, 144, 216, 288].map(a => `<circle cx="0" cy="-8" r="6" fill="#f2b631" transform="rotate(${a})"/>`).join('')}<circle r="5" fill="#d98a1f"/></g>`,
  zhuyu: `<g class="prop prop-zhuyu" transform="translate(64 38) rotate(-20)"><path d="M0 0 L0 -22" stroke="#5e9450" stroke-width="3"/><g fill="#d93a2c"><circle cx="-4" cy="-24" r="4"/><circle cx="4" cy="-26" r="4"/><circle cx="0" cy="-30" r="4"/></g></g>`,
}
const WEAR_SLOT = { scarf: 'neck-slot', coat: 'coat-slot', hat: 'hat-slot', tigerhat: 'hat-slot', flower: 'hat-slot', zhuyu: 'hat-slot' }

// 手里拿的东西（以手为原点）
const HOLD = {
  umbrella: `<g><path d="M0 4 L-30 -96" stroke="#5a3a26" stroke-width="4"/><path d="M-110 -88 Q-40 -170 34 -96 Q20 -104 6 -94 Q-8 -104 -22 -92 Q-36 -104 -50 -90 Q-66 -102 -80 -88 Q-96 -98 -110 -88 Z" fill="#2f5c9e"/><path d="M-40 -152 L-40 -94" stroke="#fff4" stroke-width="2"/></g>`,
  lantern: `<g><path d="M0 0 L0 -34 L26 -44" stroke="#8a5a36" stroke-width="3.5" fill="none"/><path d="M26 -44 L26 -34" stroke="#5a3a26" stroke-width="2"/><ellipse class="glow" cx="26" cy="-16" rx="17" ry="15" fill="#e0402f"/><rect x="19" y="-33" width="14" height="4" fill="#e0b843"/><rect x="19" y="-3" width="14" height="4" fill="#e0b843"/></g>`,
  flower: `<g><path d="M0 0 L0 -40" stroke="#5e9450" stroke-width="4"/><g transform="translate(0 -46)">${Array.from({ length: 12 }, (_, i) => `<ellipse cx="0" cy="-10" rx="3.5" ry="11" fill="#f2b631" transform="rotate(${i * 30})"/>`).join('')}<circle r="5" fill="#d98a1f"/></g></g>`,
  kite: `<g><path d="M0 0 Q30 -40 40 -80" stroke="#8a7a6a" stroke-width="1.5" fill="none"/><g class="kitebob"><path d="M40 -130 L18 -100 L40 -64 L62 -100 Z" fill="#f28b82" stroke="#c4402f" stroke-width="2"/><path d="M40 -64 q-8 10 0 20 q8 10 0 20" stroke="#c4402f" stroke-width="2" fill="none"/></g></g>`,
  book: `<g transform="translate(-14 -24)"><rect width="30" height="22" rx="2" fill="#2f5c9e"/><rect x="3" y="3" width="24" height="16" fill="#fbf4e3"/></g>`,
  bowl: `<g transform="translate(-24 -16)"><path d="M0 0 L48 0 Q44 22 24 22 Q4 22 0 0 Z" fill="#fbfaf6" stroke="#2f5c9e" stroke-width="2.5"/><circle cx="16" cy="-2" r="7" fill="#fffdf6"/><circle cx="30" cy="-3" r="7" fill="#fffdf6"/></g>`,
  pear: `<g transform="translate(0 -4) scale(.35)"><path d="M0 -90 C-14 -90 -16 -60 -26 -46 C-46 -20 -30 0 0 0 C30 0 46 -20 26 -46 C16 -60 14 -90 0 -90 Z" fill="#e8d36a"/></g>`,
  broom: `<g transform="rotate(25)"><rect x="-3" y="-30" width="6" height="110" fill="#a8763e"/><path d="M-20 100 L-6 76 L6 76 L20 100 Z" fill="#d9b56e"/></g>`,
  redenvelope: `<g transform="translate(-12 -30)"><rect width="24" height="32" rx="3" fill="#d63a2c"/><circle cx="12" cy="12" r="5" fill="#e8b23c"/></g>`,
  mooncake: `<g transform="translate(-18 -14)"><ellipse cx="18" cy="10" rx="18" ry="6" fill="#b8742e"/><rect y="0" width="36" height="10" fill="#d08a3e"/><ellipse cx="18" cy="0" rx="18" ry="6" fill="#e0a252"/></g>`,
  tangyuan: `<g transform="translate(-24 -16)"><path d="M0 0 L48 0 Q44 22 24 22 Q4 22 0 0 Z" fill="#fbfaf6" stroke="#2f5c9e" stroke-width="2.5"/><circle cx="14" cy="-2" r="7" fill="#fffdf6" stroke="#e8dfcc"/><circle cx="26" cy="-4" r="7" fill="#fffdf6" stroke="#e8dfcc"/><circle cx="36" cy="-1" r="6" fill="#fffdf6" stroke="#e8dfcc"/></g>`,
  zongzi: `<g transform="translate(0 6) scale(.4)"><path d="M0 -90 L-50 0 L50 0 Z" fill="#6fa452" stroke="#4f7d42" stroke-width="3"/><path d="M-36 -30 L36 -30" stroke="#e8d6a8" stroke-width="6"/></g>`,
  brush: `<g transform="rotate(-20)"><rect x="-3" y="-60" width="6" height="50" fill="#8a5a36"/><path d="M-5 -10 L5 -10 L2 10 L0 14 L-2 10 Z" fill="#2a2420"/></g>`,
  fu: `<g transform="translate(-18 -40) rotate(45 18 18)"><rect width="36" height="36" fill="#d63a2c"/></g><text x="0" y="-12" text-anchor="middle" font-size="22" fill="#1a1a1a" font-family="XileKai,STKaiti,KaiTi,serif">福</text>`,
}

function turtle() {
  const id = 'd' + (++gid)
  return `
  <defs><radialGradient id="${id}" cx="40%" cy="30%" r="80%">
    <stop offset="0" stop-color="#a9cf7a"/><stop offset=".6" stop-color="#6f9e47"/><stop offset="1" stop-color="#4c7432"/></radialGradient></defs>
  <ellipse cx="120" cy="190" rx="92" ry="10" fill="rgba(70,45,10,.16)"/>
  <g class="bodyg">
    <ellipse cx="62" cy="176" rx="18" ry="12" fill="#9cc47a"/><ellipse cx="178" cy="176" rx="18" ry="12" fill="#9cc47a"/>
    <path d="M30 170 C30 100 70 70 120 70 C170 70 210 100 210 170 Z" fill="url(#${id})"/>
    <path d="M30 170 L210 170" stroke="#c9a55a" stroke-width="10" stroke-linecap="round"/>
    <g fill="none" stroke="#3f6629" stroke-width="4" opacity=".75">
      <path d="M100 96 L140 96 L156 124 L140 152 L100 152 L84 124 Z"/>
      <path d="M100 96 L86 78 M140 96 L154 78 M156 124 L196 130 M84 124 L44 130 M100 152 L92 168 M140 152 L148 168"/>
    </g>
    <g transform="translate(120 58)">
      <ellipse cx="0" cy="18" rx="22" ry="24" fill="#a9d083"/>
      <circle cx="0" cy="0" r="40" fill="#b5d98f"/>
      <g class="eyes">
        <path d="M-22 -2 Q-14 -10 -6 -2" stroke="#33241a" stroke-width="4" fill="none" stroke-linecap="round"/>
        <path d="M6 -2 Q14 -10 22 -2" stroke="#33241a" stroke-width="4" fill="none" stroke-linecap="round"/>
      </g>
      <circle cx="-14" cy="-3" r="11" fill="none" stroke="#7a5a2e" stroke-width="2.5"/>
      <circle cx="14" cy="-3" r="11" fill="none" stroke="#7a5a2e" stroke-width="2.5"/>
      <path d="M-3 -3 L3 -3" stroke="#7a5a2e" stroke-width="2.5"/>
      <path d="M-28 -18 Q-16 -26 -4 -18" stroke="#fffaf0" stroke-width="6" fill="none" stroke-linecap="round"/>
      <path d="M4 -18 Q16 -26 28 -18" stroke="#fffaf0" stroke-width="6" fill="none" stroke-linecap="round"/>
      <ellipse cx="-26" cy="10" rx="8" ry="5" fill="#f4907e" opacity=".5"/><ellipse cx="26" cy="10" rx="8" ry="5" fill="#f4907e" opacity=".5"/>
      <path class="m-closed" d="M-8 14 Q0 21 8 14" stroke="#5a3a1e" stroke-width="3.5" fill="none" stroke-linecap="round"/>
      <ellipse class="m-open" cx="0" cy="17" rx="7" ry="6" fill="#8e3a2a"/>
      <path d="M-10 24 Q0 50 10 24 Z" fill="#fffaf0"/>
    </g>
  </g>`
}

/**
 * 画一个角色。name: 'tuantuan' | 'yuanyuan' | 'turtle'
 * 返回 <svg>，带 data-role，说话时会自动动嘴。
 */
export function character(name, { size = '10rem', cls = '', props = [], holding = null, style = artStyle() } = {}) {
  if (style === 'ink') {
    ensureInkDefs()
    const el = localizeInk(inkCharacter(name, { size, cls }))
    for (const p of props) wear(el, p)
    if (holding) hold(el, holding)
    return el
  }
  const el = document.createElementNS('http://www.w3.org/2000/svg', 'svg')
  el.setAttribute('viewBox', name === 'turtle' ? '0 0 240 200' : '0 0 200 200')
  el.setAttribute('class', `chr chr-${name} ${cls}`)
  el.dataset.role = ROLE_OF[name]
  el.style.width = size
  el.style.height = 'auto'
  el.innerHTML = name === 'turtle' ? turtle() : dumpling(name)
  for (const p of props) wear(el, p)
  if (holding) hold(el, holding)
  return el
}

/** 穿戴：scarf 红围巾、coat 棉袄、hat 帽子、tigerhat 虎头帽、flower 头上戴花、zhuyu 插茱萸 */
export function wear(el, what, on = true) {
  if (!el || !WEAR[what]) return
  const slot = el.querySelector('.' + WEAR_SLOT[what])
  slot.querySelector('.prop-' + what)?.remove()
  if (on) slot.insertAdjacentHTML('beforeend', el.classList.contains('ink') ? WEAR[what].replace('<g class="prop ', `<g filter="url(#${el.dataset.inkp || 'ink'}-wrap)" class="prop `) : WEAR[what])
}

/** 手里拿东西（右手举起来）：umbrella lantern flower kite book bowl pear broom redenvelope mooncake tangyuan zongzi brush fu；what 为空就放下 */
export function hold(el, what) {
  if (!el) return
  const slot = el.querySelector('.arm-up .inhand')
  if (!slot) return
  slot.innerHTML = what && HOLD[what] ? `<g class="prop"${el.classList.contains('ink') ? ` filter="url(#${el.dataset.inkp || 'ink'}-wrap)"` : ''}>${HOLD[what]}</g>` : ''
  el.classList.toggle('raise-r', !!what)
}

/** 一次性动作：wave 挥手、jump 跳、nod 点头、shiver 冷得发抖、walk 走路（持续 ms） */
export function play(el, what, ms = 1400) {
  if (!el) return
  const cls = { jump: 'happy', walk: 'walking' }[what] || what
  el.classList.remove(cls); void el.getBoundingClientRect(); el.classList.add(cls)
  setTimeout(() => el.classList.remove(cls), ms)
}

/** 让角色蹦一下（答对时） */
export function cheer(el) {
  if (!el) return
  el.classList.remove('happy'); void el.getBoundingClientRect(); el.classList.add('happy')
  setTimeout(() => el.classList.remove('happy'), 1100)
}

onSpeak(role => {
  const all = [...document.querySelectorAll('.chr')]
  for (const el of all) el.classList.toggle('talking', !!role && el.dataset.role === role)
  // 不说话的角色歪头看向说话的那个（同一个画面里的）；说完回正
  for (const el of all) el.classList.remove('look-l', 'look-r')
  if (!role) return
  const speakers = all.filter(e => e.dataset.role === role)
  for (const el of all) {
    if (el.dataset.role === role) continue
    const sp = speakers.find(x => x.closest('svg.scene') === el.closest('svg.scene'))
    if (!sp || !el.closest('svg.scene')) continue
    const a = el.getBoundingClientRect(), b = sp.getBoundingClientRect()
    let dir = b.left + b.width / 2 > a.left + a.width / 2 ? 1 : -1
    if ((el.getScreenCTM()?.a || 1) < 0) dir = -dir   // 画面里左右翻过的角色
    el.classList.add(dir > 0 ? 'look-r' : 'look-l')
  }
})

/** 孩子的头像：默认用属相小动物（大宝属虎，小宝属龙），家长可以换成照片 */
export function zodiacAvatar(animal) {
  const el = document.createElementNS('http://www.w3.org/2000/svg', 'svg')
  el.setAttribute('viewBox', '0 0 200 200')
  el.innerHTML = animal === '虎' ? TIGER : animal === '兔' ? RABBIT : DRAGON
  return el
}

const TIGER = `
  <circle cx="100" cy="100" r="96" fill="#fbe7c8"/>
  <circle cx="52" cy="58" r="22" fill="#f39a2b"/><circle cx="148" cy="58" r="22" fill="#f39a2b"/>
  <circle cx="52" cy="58" r="11" fill="#fbd9b0"/><circle cx="148" cy="58" r="11" fill="#fbd9b0"/>
  <ellipse cx="100" cy="112" rx="68" ry="60" fill="#f39a2b"/>
  <path d="M66 66 L74 80 M134 66 L126 80" stroke="#4a2e1a" stroke-width="6" stroke-linecap="round" fill="none"/>
  <path d="M34 104 L52 108 M32 122 L50 122 M166 104 L148 108 M168 122 L150 122" stroke="#4a2e1a" stroke-width="6" stroke-linecap="round"/>
  <ellipse cx="100" cy="140" rx="40" ry="30" fill="#fff6e8"/>
  <ellipse cx="76" cy="108" rx="9" ry="11" fill="#2a1c12"/><ellipse cx="124" cy="108" rx="9" ry="11" fill="#2a1c12"/>
  <circle cx="79" cy="104" r="3.2" fill="#fff"/><circle cx="127" cy="104" r="3.2" fill="#fff"/>
  <path d="M92 128 Q100 122 108 128 Q100 138 92 128 Z" fill="#e86a6a"/>
  <path d="M100 134 Q92 148 84 142 M100 134 Q108 148 116 142" stroke="#8a4a3a" stroke-width="3.5" fill="none" stroke-linecap="round"/>
  <ellipse cx="58" cy="132" rx="9" ry="5" fill="#f4907e" opacity=".55"/><ellipse cx="142" cy="132" rx="9" ry="5" fill="#f4907e" opacity=".55"/>
  <text x="100" y="94" text-anchor="middle" font-size="22" fill="#4a2e1a" font-family="XileKai,STKaiti,KaiTi,serif">王</text>`

const RABBIT = `
  <circle cx="100" cy="100" r="96" fill="#f8e3e1"/>
  <ellipse cx="72" cy="52" rx="16" ry="44" fill="#fff" stroke="#e4c6c2" stroke-width="3" transform="rotate(-12 72 52)"/>
  <ellipse cx="72" cy="56" rx="7" ry="30" fill="#f6b4b8" transform="rotate(-12 72 56)"/>
  <ellipse cx="128" cy="52" rx="16" ry="44" fill="#fff" stroke="#e4c6c2" stroke-width="3" transform="rotate(12 128 52)"/>
  <ellipse cx="128" cy="56" rx="7" ry="30" fill="#f6b4b8" transform="rotate(12 128 56)"/>
  <ellipse cx="100" cy="122" rx="58" ry="52" fill="#fff" stroke="#e4c6c2" stroke-width="3"/>
  <ellipse cx="80" cy="116" rx="7" ry="9" fill="#3a2a1c"/><ellipse cx="120" cy="116" rx="7" ry="9" fill="#3a2a1c"/>
  <circle cx="82" cy="112" r="2.5" fill="#fff"/><circle cx="122" cy="112" r="2.5" fill="#fff"/>
  <ellipse cx="66" cy="134" rx="10" ry="6" fill="#f6a5a8" opacity=".6"/><ellipse cx="134" cy="134" rx="10" ry="6" fill="#f6a5a8" opacity=".6"/>
  <path d="M94 132 L106 132 L100 139 Z" fill="#f08a96"/>
  <path d="M100 139 Q92 148 86 142 M100 139 Q108 148 114 142" stroke="#8a5a4a" stroke-width="3" fill="none" stroke-linecap="round"/>`

const DRAGON = `
  <circle cx="100" cy="100" r="96" fill="#dcefe0"/>
  <path d="M64 58 L56 22 L80 48 Z M136 58 L144 22 L120 48 Z" fill="#f2c14e" stroke="#c99a2e" stroke-width="3" stroke-linejoin="round"/>
  <path d="M40 100 C30 80 40 70 52 78 M160 100 C170 80 160 70 148 78" stroke="#4e9a5c" stroke-width="8" fill="none" stroke-linecap="round"/>
  <ellipse cx="100" cy="112" rx="62" ry="58" fill="#6dbb7a" stroke="#3f8a4e" stroke-width="3"/>
  <path d="M84 60 Q100 44 116 60 Q108 56 100 64 Q92 56 84 60 Z" fill="#f05c4a"/>
  <ellipse cx="100" cy="142" rx="36" ry="24" fill="#c8ebc4"/>
  <circle cx="90" cy="138" r="4" fill="#3f8a4e"/><circle cx="110" cy="138" r="4" fill="#3f8a4e"/>
  <ellipse cx="76" cy="104" rx="10" ry="12" fill="#fff"/><ellipse cx="124" cy="104" rx="10" ry="12" fill="#fff"/>
  <ellipse cx="78" cy="106" rx="6" ry="8" fill="#2c2418"/><ellipse cx="122" cy="106" rx="6" ry="8" fill="#2c2418"/>
  <circle cx="80" cy="102" r="2.4" fill="#fff"/><circle cx="124" cy="102" r="2.4" fill="#fff"/>
  <path d="M88 154 Q100 162 112 154" stroke="#2e6b3a" stroke-width="3.5" fill="none" stroke-linecap="round"/>
  <ellipse cx="58" cy="128" rx="9" ry="5" fill="#f4907e" opacity=".5"/><ellipse cx="142" cy="128" rx="9" ry="5" fill="#f4907e" opacity=".5"/>`
