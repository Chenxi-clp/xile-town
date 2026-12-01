// 国风场景渲染：和 scenery.js 的 scene(spec) 同样的输入、同样的结构，只是换成国风的底和零件。
// 国风里没重画的零件：取简洁版的画，套上"淡墨滤镜"（降一点饱和 + 一圈墨线），保证不缺图。

import { s, SVGNS } from '../../core/dom.js'
import { P } from '../scenery.js'
import { PI } from './parts.js'
import './parts2.js'
import './parts3.js'
import { character } from '../characters.js'
import { layers, ambient } from '../actions.js'
import { localizeInk, bakeScene } from './bake.js'
import { paper, vignette, sky, mountains, ground, water, seal, rng, C } from './theme.js'

const NO_SHADOW = ['sun', 'moon', 'cloud', 'darkcloud', 'star', 'rainbow', 'milkyway', 'wildgoose', 'bird', 'magpie', 'butterfly', 'dragonfly', 'firefly', 'swallow', 'larou', 'lantern', 'kite', 'shadow', 'frost', 'snowflake', 'crescent', 'sunset']

export const INK_REDRAWN = Object.keys(PI)
// 颜色本身有意思的零件（脸谱、月相、地图、剪纸、字卡）不套淡墨滤镜
const KEEP_COLOR = new Set(['operamask', 'moonphase', 'chinamap', 'jiangximap', 'papercut', 'glyph', 'skyfirework', 'coin1', 'coinjar'])
export const inkPart = (name, arg) => PI[name] ? PI[name](arg) : P[name] ? (KEEP_COLOR.has(name) ? P[name](arg) : `<g filter="url(#ink-wrap)">${P[name](arg)}</g>`) : ''

function weather(kind) {
  const g = document.createElementNS(SVGNS, 'g'); g.setAttribute('pointer-events', 'none')
  const R = rng(77), count = { snow: 40, rain: 46, petals: 18, leaves: 14, stars: 20 }[kind] || 0
  let out = ''
  for (let i = 0; i < count; i++) {
    const x = Math.round(R() * 1600), d = (4 + R() * 6).toFixed(1), delay = (-R() * 10).toFixed(1), dx = Math.round(R() * 80 - 40)
    if (kind === 'snow') out += `<circle class="flake" cx="${x}" cy="0" r="${3 + R() * 4}" fill="#fffef8" stroke="#b9c8cf" stroke-width="1.2" opacity=".95" style="animation-duration:${d}s;animation-delay:${delay}s;--dx:${dx}px"/>`
    if (kind === 'rain') out += `<path class="flake" d="M${x} 0 l-5 24" stroke="${C.ink2}" stroke-width="2.4" stroke-linecap="round" opacity=".5" style="animation-duration:${(d / 4).toFixed(2)}s;animation-delay:${delay}s;--dx:-40px"/>`
    if (kind === 'petals') out += `<ellipse class="flake" cx="${x}" cy="0" rx="8" ry="4.6" fill="#f3bcc3" stroke="${C.rouge}" stroke-width="1" style="animation-duration:${d * 1.4}s;animation-delay:${delay}s;--dx:${dx * 3}px"/>`
    if (kind === 'leaves') out += `<ellipse class="flake" cx="${x}" cy="0" rx="9" ry="5" fill="${C.ochre}" opacity=".8" style="animation-duration:${d * 1.4}s;animation-delay:${delay}s;--dx:${dx * 3}px"/>`
    if (kind === 'stars') out += `<circle class="twinkle" cx="${x}" cy="${Math.round(R() * 300)}" r="${2 + R() * 2.6}" fill="#fbe08e" style="animation-delay:${delay}s"/>`
  }
  g.innerHTML = out
  return g
}

export function inkScene(spec = {}, { shiftY = 0, align = 'xMidYMid', seal: withSeal = true } = {}) {
  const svg = s('svg', { class: 'scene', viewBox: `0 ${shiftY} 1600 720`, preserveAspectRatio: `${align} slice` })
  let base = paper() + sky(spec.sky || 'day')
  if (spec.mountains !== false) base += mountains(spec.mountains || 'ink')
  if (spec.water) base += water(spec.water)
  if (spec.ground !== false && !spec.water) base += ground(spec.ground || 'grass', spec.groundY || 560)
  base += vignette()
  // 背景单独一组：画面出来后会被"定格"成一张图（见 bake.js）；水面闪光要动，挪到组外面
  const bg = document.createElementNS(SVGNS, 'g'); bg.setAttribute('class', 'ink-bg'); bg.innerHTML = base
  svg.append(bg)
  for (const m of bg.querySelectorAll('.amb-shimmer')) svg.append(m)
  const pieces = new Map()
  ;(spec.items || []).forEach((it, idx) => {
    const sc = it.s || 1
    const outer = document.createElementNS(SVGNS, 'g')
    outer.setAttribute('transform', `translate(${it.x ?? 800} ${it.y ?? 600}) scale(${it.flip ? -sc : sc} ${sc})`)
    const act = layers(outer, it).parentNode.parentNode, fx = act.firstChild.firstChild
    if (it.char) {
      const c = character(it.char, { props: it.wear || [], holding: it.hold || null, style: 'ink' })
      c.removeAttribute('style')
      const w = it.char === 'turtle' ? 240 : 200
      c.setAttribute('x', -w / 2); c.setAttribute('y', -186); c.setAttribute('width', w); c.setAttribute('height', 200)
      fx.append(c); outer.dataset.char = it.char
    } else {
      const html = inkPart(it.art, it.arg)
      if (!html) { console.warn('没有这个零件', it.art); return }
      const inner = document.createElementNS(SVGNS, 'g')
      inner.innerHTML = html
      if (it.anim) inner.classList.add('anim-' + it.anim)
      inner.dataset.anim = ''
      fx.append(inner)
      ambient(it, inner, idx + 1)
    }
    if ((it.y ?? 600) > 480 && !it.noShadow && !NO_SHADOW.includes(it.art) && !it.char) {
      const sh = document.createElementNS(SVGNS, 'g')
      const R = rng(Math.round((it.x || 0) * 3 + (it.y || 0)))
      let tf = ''
      for (let i = 0; i < 4; i++) { const x = (R() * 150 - 75).toFixed(0), h = 8 + R() * 8; tf += `<path d="M${x} 2 l-3 -${h.toFixed(0)} M${x} 2 l1 -${(h + 3).toFixed(0)} M${x} 2 l5 -${(h - 1).toFixed(0)}" stroke="${C.green}" stroke-width="2.2" stroke-linecap="round" fill="none" opacity=".75"/>` }
      sh.setAttribute('filter', 'url(#ink-wob)')
      sh.innerHTML = `<path d="M-78 3 q78 -7 156 0" stroke="${C.ink2}" stroke-width="3" stroke-linecap="round" fill="none" stroke-dasharray="60 14 30 12" opacity=".4"/><path d="M-40 10 q40 -4 90 1" stroke="${C.ink2}" stroke-width="2" stroke-linecap="round" fill="none" opacity=".22"/>` + (spec.ground === 'snow' || spec.ground === 'floor' ? '' : tf)
      outer.insertBefore(sh, act)
    }
    if (it.hidden) outer.classList.add('hidden-piece')
    if (it.id) { outer.dataset.id = it.id; pieces.set(it.id, outer) }
    if (it.say || it.tap) outer.classList.add('piece')
    svg.append(outer)
  })
  if (spec.weather) svg.append(weather(spec.weather))
  if (withSeal) svg.insertAdjacentHTML('beforeend', seal(1514, 642, 54))
  localizeInk(svg)
  bakeScene(svg, [spec.sky, spec.mountains, spec.water, spec.ground, spec.groundY, shiftY].join('/'))
  return { svg, pieces }
}
