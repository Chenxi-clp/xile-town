// 首页：喜乐小镇地图。左右滑动看整个小镇，点地方进去玩。
import { h, s, longPress, animate, overlay } from '../core/dom.js'
import { S } from '../core/store.js'
import { say, sfx } from '../core/audio.js'
import { dayInfo, upcoming, JIEQI, FESTIVALS, voiceCode } from '../core/calendar.js'
import { kidName, buddyOf, band, profile } from '../core/kids.js'
import { getSetting, setSetting } from '../core/store.js'
import { BANDS, bandOf } from '../core/calendar.js'
import { recommend, MODULES } from '../core/content.js'
import { character } from '../art/characters.js'
import { sky, mountains, P, artBox } from '../art/scenery.js'
import { STYLES, styleOf, artStyle, ensureInkDefs } from '../art/style.js'
import { inkPart } from '../art/ink/scene.js'
import { localizeInk } from '../art/ink/bake.js'
import * as inkTheme from '../art/ink/theme.js'
import { go, back, replace } from '../core/router.js'
import { placeScreen } from './place.js'
import { itemScreen } from './item.js'
import { bagScreen } from './bag.js'
import { parentScreen } from './parent.js'
import { avatarOf } from './pick.js'
import { festivalSurprise } from './surprise.js'

const css = `
.town .map { position: absolute; inset: 0; overflow-x: auto; overflow-y: hidden; scrollbar-width: none; }
.town .map::-webkit-scrollbar { display: none; }
.town .map-inner { position: relative; height: 100%; width: 130rem; }
.town .map-inner > svg { position: absolute; inset: 0; width: 100%; height: 100%; }
.town .place { cursor: pointer; }
.town .place:active > g, .town .place.tap > g { transform-box: fill-box; transform-origin: 50% 100%; animation: pop .45s; }
.town .hud { position: absolute; left: 0; right: 0; top: 0; display: flex; align-items: flex-start; gap: 1rem; padding: .8rem 1.4rem;
  padding-left: max(1.4rem, env(safe-area-inset-left)); padding-right: max(1.4rem, env(safe-area-inset-right)); pointer-events: none; }
.town .hud > * { pointer-events: auto; }
.town .me { width: 5.4rem; height: 5.4rem; border-radius: 50%; overflow: hidden; background: var(--paper-2); box-shadow: 0 0 0 .3rem #fff, var(--shadow); display: grid; place-items: center; }
.town .me img, .town .me svg { width: 100%; height: 100%; object-fit: cover; }
.town .today { background: rgba(251, 244, 227, .92); border-radius: 1.4rem; padding: .5rem 1.4rem; box-shadow: var(--shadow); display: flex; align-items: center; gap: 1rem; }
.town .today .big { font: 2.2rem var(--font-kai); color: var(--red); }
.town .today .small { font-size: 1.2rem; color: var(--ink-2); }
.town .moons { display: flex; gap: .2rem; align-items: center; font-size: 1.2rem; color: var(--ink-2); }
.town .moons i { width: 1.3rem; height: 1.3rem; border-radius: 50%; background: #f3d36b; box-shadow: inset -.35rem 0 0 #e9b23c; display: inline-block; }
.town .lock { width: 3.6rem; height: 3.6rem; border-radius: 50%; position: relative; opacity: .55; display: grid; place-items: center; }
.town .lock svg { width: 60%; height: 60%; }
.town .lock .prog { position: absolute; inset: 0; border-radius: 50%; background: conic-gradient(var(--blue) calc(var(--p, 0) * 1turn), transparent 0); opacity: .35; }
.town .go-today { position: absolute; right: max(2rem, env(safe-area-inset-right)); bottom: 2rem; font-size: 2.6rem; min-height: 6rem; padding: 0 2.6rem; }
.town .buddy { position: absolute; left: max(1rem, env(safe-area-inset-left)); bottom: .4rem; pointer-events: auto; }
.town .bagbtn { width: 5.4rem; height: 5.4rem; }
.town .bandbtn { display: flex; align-items: center; gap: .3rem; background: rgba(251,244,227,.92); border-radius: 2rem; padding: .3rem 1.1rem .3rem .4rem; box-shadow: var(--shadow); font: 1.9rem var(--font-kai); }
.town .bandbtn svg { width: 3.6rem; height: 3.6rem; }
.town .stylebtn { padding-right: 1rem; font-size: 1.7rem; }
.town .stylebtn svg { width: 3rem; height: 3rem; }
.bandpick { display: flex; gap: 2.4rem; }
.bandpick button { width: 13rem; height: 15rem; border-radius: 1.8rem; background: var(--paper); box-shadow: var(--shadow); display: flex; flex-direction: column; align-items: center; justify-content: center; gap: .4rem; font: 2.6rem var(--font-kai); }
.bandpick button.on { box-shadow: 0 0 0 .45rem var(--red), var(--shadow); }
.bandpick button svg { width: 9rem; height: 9rem; }
.bandpick small { font: 1.3rem var(--font-ui); color: var(--ink-2); }
.bandauto { font-size: 1.6rem; padding: .5rem 1.6rem; border-radius: 2rem; background: var(--paper); box-shadow: var(--shadow); }
.bandauto.on { background: var(--blue); color: #fff; }
`
document.head.append(Object.assign(document.createElement('style'), { textContent: css }))

const SEASON_LOOK = {
  春: { sky: 'spring', ground: '#b8d99a', tree: 'spring', mount: 'green' },
  夏: { sky: 'day', ground: '#a8c98a', tree: 'summer', mount: 'green' },
  秋: { sky: 'autumn', ground: '#d9c27e', tree: 'autumn', mount: 'autumn' },
  冬: { sky: 'snow', ground: '#e6e4d8', tree: 'winter', mount: 'ink' },
}

const sign = (x, y, text, w = 170) => `<g transform="translate(${x} ${y})"><rect x="${-w / 2}" y="-26" width="${w}" height="52" rx="10" fill="#8a5a36"/>
  <rect x="${-w / 2 + 6}" y="-20" width="${w - 12}" height="40" rx="7" fill="#f6e2b8"/>
  <text y="11" text-anchor="middle" font-size="30" fill="#5a3a20" font-family="XileKai,STKaiti,KaiTi,serif">${text}</text></g>`

// 每个地方的小画（以底部中心为原点）
const PLACES = [
  { key: 'jieqi', x: 330, art: look => `<path d="M-120 0 L-120 -170 Q-120 -190 -100 -190 L100 -190 Q120 -190 120 -170 L120 0 Z" fill="#f2ede2" stroke="#cbbfa8" stroke-width="4"/>
      <path d="M-130 -190 L130 -190 L118 -208 L-118 -208 Z" fill="#3e3a38"/><circle cx="0" cy="-84" r="70" fill="#9cc77e"/>
      <circle cx="0" cy="-84" r="70" fill="none" stroke="#cbbfa8" stroke-width="6"/>
      <g transform="translate(-6 -18) scale(.5)">${look.tree === 'winter' ? part('plum') : part('tree', look.tree)}</g>
      <g transform="translate(-92 2) scale(.5)">${part('flowers')}</g><g transform="translate(96 2) scale(.5)">${part('flowers')}</g>` },
  { key: 'shop', x: 590, art: () => `<g transform="scale(.75)">${part('shop')}</g>` },
  { key: 'festival', x: 850, art: (look, fest) => `<g transform="translate(-60 0)"><rect x="-70" y="-110" width="10" height="110" fill="#8a5a36"/><rect x="60" y="-110" width="10" height="110" fill="#8a5a36"/>
      <path d="M-90 -110 L90 -110 L76 -150 L-76 -150 Z" fill="#d63a2c"/><path d="M-90 -110 q15 14 30 0 q15 14 30 0 q15 14 30 0 q15 14 30 0 q15 14 30 0 q15 14 30 0" fill="#f6e2b8"/>
      <rect x="-60" y="-50" width="120" height="50" fill="#c9a06a"/></g>
      <g transform="translate(80 0)"><rect x="-56" y="-96" width="10" height="96" fill="#8a5a36"/><rect x="46" y="-96" width="10" height="96" fill="#8a5a36"/>
      <path d="M-72 -96 L72 -96 L60 -132 L-60 -132 Z" fill="#2f5c9e"/><rect x="-48" y="-44" width="96" height="44" fill="#c9a06a"/></g>
      ${[-120, -20, 60, 140].map(x => `<g transform="translate(${x} -60) scale(.45)" opacity="${fest ? 1 : .55}">${part('lantern')}</g>`).join('')}
      <path d="M-150 -168 Q0 -130 160 -168" stroke="#8a5a36" stroke-width="3" fill="none"/>` },
  { key: 'poem', x: 1120, art: () => `<path d="M-160 0 Q-120 -40 0 -36 Q120 -40 160 0 Q120 24 0 20 Q-120 24 -160 0 Z" fill="#9cc3d5"/>
      <g transform="translate(0 -6) scale(.9)">${part('boat')}</g><rect x="-6" y="-200" width="6" height="170" fill="#8a5a36"/>
      <path d="M0 -196 L80 -180 L80 -90 L0 -100 Z" fill="#fbf4e3" stroke="#c9b48a" stroke-width="3"/>
      <text x="40" y="-152" text-anchor="middle" font-size="28" fill="#2f5c9e" font-family="XileKai,STKaiti,KaiTi,serif">诗</text>
      <g transform="translate(-110 -10) scale(.4)">${part('lotusleaf')}</g><g transform="translate(120 -4) scale(.5)">${part('lotus')}</g>` },
  { key: 'idiom', x: 1390, art: () => `<rect x="-130" y="-40" width="260" height="40" fill="#8a5a36"/><rect x="-120" y="-200" width="14" height="160" fill="#a8402c"/><rect x="106" y="-200" width="14" height="160" fill="#a8402c"/>
      <path d="M-150 -196 Q0 -240 150 -196 L140 -214 Q0 -262 -140 -214 Z" fill="#3e3a38"/>
      <path d="M-106 -196 L-106 -40 Q-60 -60 -40 -196 Z M106 -196 L106 -40 Q60 -60 40 -196 Z" fill="#d63a2c"/>
      <path d="M-106 -196 Q0 -170 106 -196 L106 -180 Q0 -150 -106 -180 Z" fill="#e8b23c"/>
      <circle cx="0" cy="-100" r="30" fill="#fbf4e3"/><path d="M-12 -104 a4 4 0 1 0 0.1 0 M12 -104 a4 4 0 1 0 0.1 0" stroke="#3a2a1c" stroke-width="5"/><path d="M-12 -88 Q0 -76 12 -88" stroke="#c4402f" stroke-width="4" fill="none"/>` },
  { key: 'story', x: 1660, art: look => `<path d="M-24 0 C-20 -80 -16 -120 -10 -160 L10 -160 C16 -120 20 -80 24 0 Z" fill="#7a5638"/>
      <circle cx="0" cy="-230" r="110" fill="${look.tree === 'autumn' ? '#e8a04b' : look.tree === 'winter' ? '#a3b49a' : '#7fb069'}"/>
      <circle cx="-80" cy="-180" r="60" fill="${look.tree === 'autumn' ? '#f0b862' : look.tree === 'winter' ? '#b8c6ae' : '#93c47d'}"/><circle cx="84" cy="-190" r="64" fill="${look.tree === 'autumn' ? '#f0b862' : look.tree === 'winter' ? '#b8c6ae' : '#93c47d'}"/>
      <rect x="-50" y="-250" width="100" height="70" fill="#c9a06a" stroke="#8a5a36" stroke-width="4"/><path d="M-64 -250 L0 -296 L64 -250 Z" fill="#a8402c"/>
      <rect x="-14" y="-226" width="28" height="46" fill="#8a5a36"/><path d="M40 -180 L40 0 M70 -180 L70 0 M40 -150 H70 M40 -110 H70 M40 -70 H70 M40 -30 H70" stroke="#8a5a36" stroke-width="5"/>` },
  { key: 'academy', x: 1930, art: () => `<rect x="-120" y="-130" width="240" height="130" fill="#f2ede2" stroke="#cbbfa8" stroke-width="4"/>
      <path d="M-150 -130 Q-80 -140 0 -190 Q80 -140 150 -130 L140 -146 Q80 -152 0 -206 Q-80 -152 -140 -146 Z" fill="#3e3a38"/>
      <rect x="-56" y="-176" width="112" height="34" fill="#2f2a26"/><text x="0" y="-150" text-anchor="middle" font-size="24" fill="#e8c88a" font-family="XileKai,STKaiti,KaiTi,serif">小书院</text>
      <rect x="-30" y="-90" width="60" height="90" fill="#8a5a36"/><rect x="-100" y="-100" width="44" height="50" fill="#a8763e"/><rect x="56" y="-100" width="44" height="50" fill="#a8763e"/>
      <g transform="translate(150 0) scale(.5)">${part('bamboo')}</g>` },
  { key: 'museum', x: 2200, art: () => `<rect x="-130" y="-30" width="260" height="30" fill="#cbbfa8"/><rect x="-120" y="-150" width="240" height="120" fill="#f2ede2"/>
      ${[-96, -48, 0, 48, 96].map(x => `<rect x="${x - 8}" y="-150" width="16" height="120" fill="#e2dccd"/>`).join('')}
      <path d="M-140 -150 L140 -150 L0 -210 Z" fill="#2f5c9e"/><path d="M-110 -160 L110 -160 L0 -200 Z" fill="#dfe8f5"/>
      <g transform="translate(0 -32)"><path d="M-22 0 C-40 -20 -40 -50 -14 -62 L-14 -76 L14 -76 L14 -62 C40 -50 40 -20 22 0 Z" fill="#fbfaf6" stroke="#2f5c9e" stroke-width="3"/>
      <path d="M-26 -34 q13 -10 26 0 q13 10 26 0" stroke="#2f5c9e" stroke-width="4" fill="none"/></g>` },
  { key: 'literacy', x: 2460, art: () => `<rect x="-100" y="-120" width="200" height="120" fill="#e6d2a8" stroke="#a8875a" stroke-width="4"/>
      <path d="M-124 -120 L0 -200 L124 -120 Z" fill="#c9a96a" stroke="#a8875a" stroke-width="4"/><path d="M-110 -128 L0 -190 L110 -128" stroke="#a8875a" stroke-width="3" fill="none" stroke-dasharray="6 8"/>
      <rect x="-26" y="-80" width="52" height="80" fill="#8a5a36"/><rect x="-60" y="-180" width="0" height="0"/>
      <g transform="translate(70 -150)"><rect x="-32" y="-32" width="64" height="64" rx="8" fill="#fbf4e3" stroke="#c4402f" stroke-width="4"/><text y="16" text-anchor="middle" font-size="46" fill="#c4402f" font-family="XileKai,STKaiti,KaiTi,serif">字</text></g>` },
]

const PLACE_NAME = { ...Object.fromEntries(Object.entries(MODULES).map(([k, v]) => [k, v.name])), shop: '爷爷奶奶的小店' }

// 地图上的零件：国风画风时用国风那张
let ink = false
const part = (name, arg) => ink ? inkPart(name, arg) : P[name](arg)

function drawMap(look, fest) {
  ink = artStyle() === 'ink'
  if (ink) ensureInkDefs()
  const svg = s('svg', { viewBox: '0 0 2600 720', preserveAspectRatio: 'xMidYMid slice' })
  let m = ink ? `<g transform="scale(1.625 1)">${inkTheme.paper()}${inkTheme.sky(look.sky)}${inkTheme.mountains(look.mount)}</g>` : sky(look.sky).replace('width="1600"', 'width="2600"') + `<g transform="scale(1.625 1)">${mountains(look.mount)}</g>`
  const ground = `<path d="M0 430 C400 400 800 450 1200 420 C1600 390 2000 440 2600 410 L2600 720 L0 720 Z" fill="${look.ground}"${ink ? ' opacity=".55"' : ''}/>`
    + `<path d="M0 640 C300 610 520 670 800 630 C1000 600 1100 620 1300 650 C1600 680 1900 620 2600 660 L2600 720 L0 720 Z" fill="${ink ? '#a9cbc8' : '#9cc3d5'}" opacity="${ink ? .7 : .9}"/>`
    + `<path d="M0 560 C500 550 900 580 1400 560 C1800 545 2100 570 2600 560" stroke="#d8c39a" stroke-width="26" fill="none" opacity="${ink ? .5 : .7}"/>`
  m += ink ? `<g filter="url(#ink-edge)">${ground}</g>` : ground
  for (const [x, sc] of [[120, .45], [720, .38], [1255, .4], [1795, .36], [2330, .4], [2580, .45]]) m += `<g transform="translate(${x} 440) scale(${sc})">${part('tree', look.tree)}</g>`
  svg.innerHTML = m
  for (const pl of PLACES) {
    const g = s('g', { class: 'place', 'data-key': pl.key, transform: `translate(${pl.x} 468) scale(.92)` })
    // 国风：自己画的小房子套一层淡墨滤镜（降饱和 + 一圈墨线），和国风零件统一
    g.innerHTML = `<g${ink ? ' filter="url(#ink-wrap)"' : ''}>${pl.art(look, fest)}</g>${sign(0, 38, PLACE_NAME[pl.key], pl.key === 'shop' ? 236 : 176)}`
    svg.append(g)
  }
  return ink ? localizeInk(svg) : svg
}

export function townScreen({ quiet } = {}) {
  const info = dayInfo()
  const look = SEASON_LOOK[info.season]
  const soon = upcoming(30).filter(u => u.kind === '节日' || ['冬至', '清明'].includes(u.name))
  const festSoon = soon.find(u => u.days <= 15)
  const el = h('div', { class: 'town' })

  const inner = h('div', { class: 'map-inner' }, drawMap(look, festSoon))
  const map = h('div', { class: 'map' }, inner)
  map.addEventListener('click', e => {
    const g = e.target.closest('.place')
    if (!g) return
    const key = g.dataset.key
    sfx('tap')
    animate(g, 'tap', 500)
    say('common:m_' + key)
    go(placeScreen, { module: key })
  })

  // 顶栏
  const me = h('button', { class: 'me', onClick: () => back() })
  if (S.kid === 'both') me.append(character('tuantuan', { size: '100%' }))
  else avatarOf(S.kid).then(n => me.append(n))
  const todayText = info.festivals[0] || info.jieqi
  const todayBox = h('button', { class: 'today', onClick: () => sayToday(info, festSoon) },
    h('div', h('div', { class: 'big' }, todayText ? `今天是${todayText}` : info.lunarText),
      h('div', { class: 'small' }, `农历${info.lunarText} · ${todayText && JIEQI.includes(todayText) ? info.yearText : info.period + '时节'}`)),
    festSoon && !info.festivals.includes(festSoon.name) ? h('div', { class: 'moons' },
      `再睡`, ...Array.from({ length: Math.min(festSoon.days, 10) }, () => h('i')), festSoon.days > 10 ? `…${festSoon.days}` : '', `觉是${festSoon.name}`) : null)
  const lock = h('button', { class: 'lock', 'aria-label': '家长区' }, h('div', { class: 'prog' }),
    s('svg', { viewBox: '0 0 24 24', html: '<path d="M7 10V7a5 5 0 0110 0v3" stroke="#6d5f4e" stroke-width="2" fill="none"/><rect x="5" y="10" width="14" height="10" rx="2" fill="#6d5f4e"/>' }))
  lock.addEventListener('click', () => say('common:l01'))
  longPress(lock, 3000, () => go(parentScreen), p => lock.style.setProperty('--p', p))
  const bag = h('button', { class: 'round-btn bagbtn', onClick: () => { say('common:m_bag'); go(bagScreen) } },
    s('svg', { viewBox: '0 0 64 64', html: '<rect x="12" y="20" width="40" height="36" rx="10" fill="#c4402f"/><path d="M22 20 v-6 a10 10 0 0 1 20 0 v6" stroke="#8e2a1e" stroke-width="4" fill="none"/><rect x="20" y="32" width="24" height="12" rx="4" fill="#e8b23c"/>' }))
  const BAND_ART = { sprout: ['seedling', 1], seedling: ['seedling', 3], tree: ['tree', 'spring'] }
  const bandBtn = S.kid === 'both' ? null : h('button', { class: 'bandbtn', 'aria-label': '选档位' }, artBox(...BAND_ART[band()]), BANDS[band()])
  bandBtn?.addEventListener('click', () => {
    say('common:bd_ask')
    const kid = S.kid, p = getSetting('kid.' + kid) || {}
    const choose = async (v, voice) => {
      sfx('good'); close()
      await setSetting('kid.' + kid, { ...(getSetting('kid.' + kid) || {}), band: v })
      say('common:' + voice)
      replace(townScreen, { quiet: true })
    }
    const auto = bandOf({ ...profile(kid), band: null })
    const close = overlay(h('div', { style: { display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1.6rem' } },
      h('div', { class: 'bandpick' }, ...['sprout', 'seedling', 'tree'].map(b => {
        const btn = h('button', { class: p.band === b ? 'on' : '' }, artBox(...BAND_ART[b]), BANDS[b], h('small', { sprout: '听一听、点一点', seedling: '听故事、选一选', tree: '认字、拼音、想一想' }[b]))
        btn.addEventListener('click', () => choose(b, 'bd_' + b))
        return btn
      })),
      h('button', { class: ['bandauto', !p.band && 'on'], onClick: () => choose(null, 'bd_auto') }, `按年龄自动（现在是${BANDS[auto]}）`)))
  })
  // 画风小开关：简洁 ⇄ 国风（家长区可以关掉这个按钮）
  const styleBtn = getSetting('styleSwitch', true) ? h('button', { class: 'bandbtn stylebtn', 'aria-label': '换画风' }, artBox('brush'), STYLES[styleOf()]) : null
  styleBtn?.addEventListener('click', async () => {
    const next = styleOf() === 'ink' ? 'simple' : 'ink'
    sfx('whoosh')
    await setSetting('artStyle.' + S.kid, next)
    say('common:' + (next === 'ink' ? 'st_ink' : 'st_simple'))
    replace(townScreen, { quiet: true })
  })
  const hud = h('div', { class: 'hud' }, me, todayBox, bandBtn, styleBtn, h('div', { style: { flex: 1 } }), bag, lock)

  const buddy = character(S.kid === 'both' ? 'tuantuan' : buddyOf(S.kid), { size: '9rem', cls: 'buddy' })
  buddy.addEventListener('click', () => say(S.kid === 'xi' ? 'common:g07' : 'common:g08'))
  const goToday = h('button', { class: 'big-btn go-today' }, '今天玩什么')
  goToday.addEventListener('click', () => {
    const it = recommend()
    sfx('good')
    if (it) go(itemScreen, { id: it.id })
  })

  el.append(map, hud, buddy, goToday)

  // 进来时：节日惊喜或打招呼；地图滚到中间偏左
  requestAnimationFrame(() => { map.scrollLeft = 0 })
  if (!quiet) setTimeout(() => {
    if (info.festivals.length) festivalSurprise(info.festivals[0])
    else say(S.kid === 'le' ? 'common:g08' : S.kid === 'xi' ? 'common:g07' : 'common:g09')
  }, 500)
  return { el, onShow: () => {} }
}

function sayToday(info, soon) {
  const fe = n => 'fe' + String(FESTIVALS.findIndex(f => f.name === n)).padStart(2, '0')
  if (info.festivals.length) return say('common:' + fe(info.festivals[0]))
  if (info.jieqi) return say('common:' + voiceCode(info.jieqi))
  if (soon && soon.days <= 15) return say(`common:cd_${voiceCode(soon.name)}_${soon.days}`)
  return say('common:' + voiceCode(info.period) + '_p')
}
