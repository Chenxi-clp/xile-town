// 台词一说，画面就跟着动："围上红围巾"围巾就出现，"挂腊肉"腊肉就挂下来。
// 写法（写在台词第四项或可点的东西上）："do": [{"id": "yy", "act": "wear", "what": "scarf"}, {"id": "larou", "act": "hang"}]
// 选填 "at": "某个词"：说到这个词时才做（不写就自动找零件的中文名 / 动作的说法，见 names.js）。
//
// 1.7 起：
// - 每个零件分四层：外层定位置 → .act 走动的位移 → .face 朝向（左右翻） → .fx 一次性的动作（弹、晃、挂下来……）→ 画。
//   几种动作各管一层，叠在一起也不会互相打架、不会突然跳回起点。
// - 动作用 Web Animations 做，带预备、挤压回弹；走路按距离算时间、身体一颠一颠、到位轻轻过冲。
// - planLine() 算出一句话里每个动作该在第几毫秒开始（对准说到那个词的时刻）。
import { wear, hold, play } from './characters.js'
import { PART_WORDS, CHAR_WORDS, WHAT_WORDS, ACT_WORDS } from './names.js'
import { isHan } from '../core/audio.js'

const css = `
.scene .act, .scene .face, .scene .fx { transform-box: fill-box; transform-origin: 50% 100%; }
.scene .amb-sway { animation: amb-sway var(--d, 5s) ease-in-out infinite; animation-delay: var(--dl, 0s); }
@keyframes amb-sway { 0%,100% { transform: rotate(calc(var(--a, 1.5deg) * -1)); } 50% { transform: rotate(var(--a, 1.5deg)); } }
.scene .amb-drift { animation: amb-drift var(--d, 22s) ease-in-out infinite; animation-delay: var(--dl, 0s); }
@keyframes amb-drift { 0%,100% { transform: translateX(calc(var(--a, 30px) * -1)); } 50% { transform: translateX(var(--a, 30px)); } }
.scene .amb-swing { transform-origin: 50% 0 !important; animation: amb-sway var(--d, 3.6s) ease-in-out infinite; animation-delay: var(--dl, 0s); }
.scene .amb-glow { transform-origin: 50% 50% !important; animation: amb-glow var(--d, 6s) ease-in-out infinite; animation-delay: var(--dl, 0s); }
@keyframes amb-glow { 0%,100% { transform: scale(1); opacity: 1; } 50% { transform: scale(1.035); opacity: .92; } }
.scene .amb-shimmer { animation: amb-shimmer var(--d, 4s) ease-in-out infinite; animation-delay: var(--dl, 0s); }
@keyframes amb-shimmer { 0%,100% { opacity: .25; transform: translateX(-8px); } 50% { opacity: .85; transform: translateX(8px); } }
`
document.head.append(Object.assign(document.createElement('style'), { textContent: css }))

// ---------------- 零件分类：决定怎么出场、怎么走 ----------------
const set = s => new Set(s.split(' '))
const SKY = set('sun sunset moon crescent cloud darkcloud star rainbow milkyway snowflake notes lightning smoke catkins rain moonpalace')
const FLYERS = set('bird magpie butterfly dragonfly swallow wildgoose oriole crow bee crane eagle owl parrot phoenix cuckoo egret jingwei mosquito firefly silkmoth muyuan bamboocopter skylantern whiteeyebird kite')
const HANGERS = set('lantern larou zhuyu willowtwig curtain winebanner birdcage')
const PLANTS = set('tree pine willow bamboo plum chrysanthemum lotus lotusleaf grass flowers rice persimmon maple seedling peachblossom apricot mulberry banana reed wheat osmanthus rapeseed teabush lamei peony bud sunflower orchid gardenia haitang pearblossom rose elm wutong orangetree bambooshoot mugwort bamboogrove paddy cotton lotuspod peachbranch')
const PEOPLE = set('boy girl kid man woman oldman oldwoman farmer scholar cowherd weaver student monk suoli rider fisherman sadkid happykids kidsplay personlying stoneboy jarkid leigong dianmu')
const ANIMALS = set('goose duck chick hen rabbit frog dog sheep horse monkey tiger mouse snake pig dragon deer fox wolf elephant cat ant mantis snail leopard donkey lion crab rooster camel silkworm seaturtle cow ox buffalo bear hedgehog ladybug cricket cicada toad jinchan bug nianshou yutu peacock duckling yuanyang bixi swan gull fish whiteeyefish')
const HOPPERS = set('rabbit frog toad cricket yutu chick')
const SWIMMERS = set('fish duck goose duckling yuanyang swan gull seaturtle whiteeyefish')
const ROLLERS = set('boat sailboat cart dragonboat sedan fishlamp riverlamp zhinanche driftwood')
const SWAYERS = set('grass flowers reed rice wheat lotus lotusleaf willow bamboo bamboogrove rapeseed sunflower peony orchid catkins mugwort teabush bud')
const TREES = set('tree pine plum peachblossom maple elm wutong orangetree mulberry banana osmanthus apricot pearblossom haitang')

const kindOf = outer => {
  if (outer.dataset.char) return 'char'
  const a = outer.dataset.art || ''
  return PEOPLE.has(a) ? 'person' : FLYERS.has(a) ? 'flyer' : SWIMMERS.has(a) ? 'swimmer' : ANIMALS.has(a) ? 'animal' : ROLLERS.has(a) ? 'roller'
    : HANGERS.has(a) ? 'hanger' : SKY.has(a) ? 'sky' : PLANTS.has(a) ? 'plant' : 'thing'
}
/** 会走动、翻页时会"走"到新位置的：角色、人、动物、鸟、船车 */
export const isMover = outer => ['char', 'person', 'animal', 'flyer', 'swimmer', 'roller'].includes(kindOf(outer))

// ---------------- 搭零件：场景里每个零件都这样包几层 ----------------
const SVGNS = 'http://www.w3.org/2000/svg'
const g = cls => { const e = document.createElementNS(SVGNS, 'g'); e.setAttribute('class', cls); return e }

/** 给零件包上 .act > .face > .fx 几层，记下摆放位置（翻页衔接、进场要用）；返回放画的 .fx */
export function layers(outer, it) {
  const act = g('act'), face = g('face'), fx = g('fx')
  act.append(face); face.append(fx); outer.append(act)
  const sc = it.s || 1
  Object.assign(outer.dataset, { bx: it.x ?? 800, by: it.y ?? 600, bs: sc, flip: it.flip ? 1 : 0 })
  if (it.art) outer.dataset.art = it.art
  if (it.arg !== undefined) outer.dataset.arg = JSON.stringify(it.arg)
  return fx
}

/** 背景活气：云慢慢飘、草和柳轻摆、灯笼轻晃、太阳月亮微微呼吸（写稿时已经写了 anim 的不动它） */
export function ambient(it, inner, seed) {
  if (it.anim || !it.art) return
  const r = ((seed * 9301 + 49297) % 233280) / 233280
  const cls = it.art === 'cloud' || it.art === 'darkcloud' ? 'amb-drift' : HANGERS.has(it.art) ? 'amb-swing'
    : SWAYERS.has(it.art) ? 'amb-sway' : TREES.has(it.art) ? 'amb-sway' : ['sun', 'moon', 'sunset'].includes(it.art) ? 'amb-glow' : null
  if (!cls) return
  inner.classList.add(cls)
  const d = { 'amb-drift': 18 + r * 10, 'amb-swing': 3.2 + r, 'amb-sway': TREES.has(it.art) ? 6 + r * 2 : 3.6 + r * 2, 'amb-glow': 5 + r * 2 }[cls]
  inner.style.setProperty('--d', d.toFixed(2) + 's')
  inner.style.setProperty('--dl', (-r * d).toFixed(2) + 's')
  if (cls === 'amb-sway') inner.style.setProperty('--a', (TREES.has(it.art) ? .7 : 1.6 + r) + 'deg')
  if (cls === 'amb-swing') inner.style.setProperty('--a', (2.2 + r * 1.5).toFixed(1) + 'deg')
  if (cls === 'amb-drift') inner.style.setProperty('--a', (20 + r * 25).toFixed(0) + 'px')
}

// ---------------- 小工具 ----------------
const parts = outer => ({ act: outer.querySelector(':scope > .act'), face: outer.querySelector(':scope > .act > .face'), fx: outer.querySelector(':scope > .act > .face > .fx') })
const scaleOf = outer => +outer.dataset.bs || 1
const anim = (el, frames, opts) => { try { return el.animate(frames, { fill: 'none', ...opts }) } catch { return null } }
const clamp = (v, a, b) => Math.max(a, Math.min(b, v))
const easeInOut = t => .5 - Math.cos(Math.PI * t) / 2
const easeOut = t => 1 - (1 - t) * (1 - t)

/** .act 现在的位移（正在走就取走到一半的位置） */
function offsetOf(act) {
  if (act._walk && act._walk.playState === 'running') {
    const m = new DOMMatrix(getComputedStyle(act).transform)
    return { x: m.e, y: m.f }
  }
  return { x: +act.dataset.dx || 0, y: +act.dataset.dy || 0 }
}
function setOffset(act, x, y) {
  act.dataset.dx = x; act.dataset.dy = y
  act.style.transform = x || y ? `translate(${x}px, ${y}px)` : ''
}

/** 转身：.face 左右翻（动物、鸟、船车默认脸朝右；角色是正面，不翻） */
function faceTo(outer, face, dir, instant) {
  const k = kindOf(outer)
  if (k === 'char' || !dir) return
  const want = dir < 0 ? -1 : 1, now = face.dataset.f ? +face.dataset.f : 1
  if (want === now) return
  face.dataset.f = want
  face.style.transform = want < 0 ? 'scaleX(-1)' : ''
  if (!instant) anim(face, [{ transform: `scaleX(${now})` }, { transform: 'scaleX(0.1)', offset: .5 }, { transform: `scaleX(${want})` }], { duration: 220, easing: 'ease-in-out' })
}

/**
 * 从 (x0,y0) 走到 (x1,y1)（.act 的局部坐标）。按类型带不同姿势：人和动物一颠一颠，兔子青蛙蹦着走，鸟飞一道弧线，船车轻轻摇晃。
 * 返回走完的毫秒数。
 */
function travel(outer, x0, y0, x1, y1, { speed = 360, min = 500, max = 3200, overshoot = true, fadeIn = false } = {}) {
  const { act, face } = parts(outer)
  const k = kindOf(outer), art = outer.dataset.art, sc = scaleOf(outer)
  const dx = x1 - x0, dy = y1 - y0, dist = Math.hypot(dx, dy)
  if (act._walk) act._walk.cancel()
  setOffset(act, x1, y1)
  if (dist < 2) return 0
  const dur = clamp(dist * sc / speed * 1000, min, max)
  faceTo(outer, face, Math.abs(dx) > 6 ? dx : 0)
  const hop = HOPPERS.has(art), N = Math.max(12, Math.round(dur / 40))
  const steps = Math.max(2, Math.round(dur / (hop ? 420 : 300)))
  const bob = (hop ? 34 : k === 'char' ? 9 : 7) / Math.sqrt(sc)
  const os = overshoot ? Math.min(14 / sc, dist * .04) : 0
  const frames = []
  for (let i = 0; i <= N; i++) {
    const u = i / N
    // 先加速、后减速；最后 15% 的时间里先冲过一点再退回来
    let p = u < .85 ? easeInOut(u / .85) : 1
    let over = u < .85 ? 0 : Math.sin((u - .85) / .15 * Math.PI) * os
    const x = x0 + dx * p + (dist ? dx / dist : 0) * over, y0b = y0 + dy * p + (dist ? dy / dist : 0) * over
    let y = y0b, rot = 0
    if (k === 'flyer') y -= Math.sin(Math.PI * u) * Math.min(90, dist * .25) + Math.sin(u * Math.PI * steps * 2) * 4
    else if (k === 'roller' || k === 'swimmer') rot = Math.sin(u * Math.PI * steps) * 2.2
    else if (u < .9) {
      y -= Math.abs(Math.sin(u / .9 * Math.PI * steps)) * bob
      if (k === 'char') rot = Math.sign(dx) * 3 * Math.sin(Math.min(1, u * 4) * Math.PI / 2) * (1 - Math.max(0, (u - .8) / .2))
    }
    frames.push({ transform: `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) rotate(${rot.toFixed(2)}deg)`, ...(fadeIn ? { opacity: Math.min(1, u * 5) } : {}) })
  }
  act._walk = anim(act, frames, { duration: dur, easing: 'linear' })
  if (k === 'char') play(outer.querySelector('svg.chr'), 'walk', dur)
  return dur
}

// ---------------- 一次性动作（放在 .fx 上） ----------------
const FX = {
  pop: [{ transform: 'scale(.1)', opacity: 0 }, { transform: 'scale(1.16, .86)', opacity: 1, offset: .45 }, { transform: 'scale(.93, 1.08)', offset: .68 }, { transform: 'scale(1.03, .98)', offset: .85 }, { transform: 'none' }],
  hopIn: [{ transform: 'translateY(-70px) scale(.92)', opacity: 0 }, { transform: 'translateY(0) scale(1.08, .9)', opacity: 1, offset: .55 }, { transform: 'translateY(-10px) scale(.97, 1.04)', offset: .78 }, { transform: 'none' }],
  rise: [{ transform: 'translateY(40px) scale(.9)', opacity: 0 }, { transform: 'translateY(-4px)', opacity: 1, offset: .8 }, { transform: 'none' }],
  grow: [{ transform: 'scale(.3, 0)', opacity: 0 }, { transform: 'scale(.6, .4)', opacity: 1, offset: .15 }, { transform: 'scale(.92, 1.1)', offset: .62 }, { transform: 'scale(1.04, .97)', offset: .82 }, { transform: 'none' }],
  bounce: [{ transform: 'none' }, { transform: 'scale(1.1, .88)', offset: .1 }, { transform: 'translateY(-46px) scale(.94, 1.08)', offset: .25 }, { transform: 'scale(1.08, .9)', offset: .4 },
    { transform: 'translateY(-26px) scale(.97, 1.04)', offset: .55 }, { transform: 'scale(1.05, .94)', offset: .7 }, { transform: 'translateY(-10px)', offset: .84 }, { transform: 'none' }],
  hop: [{ transform: 'none' }, { transform: 'scale(1.1, .88)', offset: .15 }, { transform: 'translateY(-30px) scale(.95, 1.06)', offset: .35 }, { transform: 'scale(1.06, .93)', offset: .55 }, { transform: 'translateY(-18px)', offset: .75 }, { transform: 'none' }],
  shake: [{ transform: 'none' }, { transform: 'rotate(-7deg)', offset: .12 }, { transform: 'rotate(6deg)', offset: .3 }, { transform: 'rotate(-5deg)', offset: .48 }, { transform: 'rotate(4deg)', offset: .64 }, { transform: 'rotate(-2deg)', offset: .8 }, { transform: 'none' }],
  shiver: Array.from({ length: 13 }, (_, i) => ({ transform: i === 12 ? 'none' : `translateX(${i % 2 ? 3 : -3}px)` })),
  nod: [{ transform: 'none' }, { transform: 'rotate(5deg) translateY(4px)', offset: .3 }, { transform: 'none', offset: .55 }, { transform: 'rotate(4deg) translateY(3px)', offset: .8 }, { transform: 'none' }],
  sway: [{ transform: 'none' }, { transform: 'rotate(-5deg)', offset: .2 }, { transform: 'rotate(5deg)', offset: .45 }, { transform: 'rotate(-3deg)', offset: .7 }, { transform: 'rotate(2deg)', offset: .88 }, { transform: 'none' }],
  float: [{ transform: 'none' }, { transform: 'translateY(-18px)', offset: .25 }, { transform: 'translateY(2px)', offset: .5 }, { transform: 'translateY(-12px)', offset: .75 }, { transform: 'none' }],
  swim: [{ transform: 'none' }, { transform: 'translateX(-22px) rotate(-3deg)', offset: .25 }, { transform: 'translateX(20px) rotate(3deg)', offset: .65 }, { transform: 'none' }],
  glow: [{ opacity: 1, transform: 'none' }, { opacity: .55, transform: 'scale(1.05)', offset: .18 }, { opacity: 1, transform: 'none', offset: .36 }, { opacity: .55, transform: 'scale(1.05)', offset: .56 }, { opacity: 1, transform: 'none', offset: .74 }, { opacity: .7, offset: .87 }, { opacity: 1, transform: 'none' }],
}
const swingFrames = (deg = 9) => [{ transform: 'none', transformOrigin: '50% 0' }, { transform: `rotate(${deg}deg)`, transformOrigin: '50% 0', offset: .18 }, { transform: `rotate(${-deg * .75}deg)`, transformOrigin: '50% 0', offset: .4 },
  { transform: `rotate(${deg * .45}deg)`, transformOrigin: '50% 0', offset: .62 }, { transform: `rotate(${-deg * .2}deg)`, transformOrigin: '50% 0', offset: .82 }, { transform: 'none', transformOrigin: '50% 0' }]

function reveal(outer) {
  if (outer.classList.contains('hidden-piece')) { outer.classList.remove('hidden-piece'); outer.style.opacity = 1 }
  outer.classList.remove('do-hide')
}

/** 出场：按零件类型挑合适的方式（东西"啵"地弹出、鸟飞进来、人跳出来、挂件从上面垂下来晃两下、植物长出来） */
function appear(outer, how = 'show') {
  const { fx } = parts(outer)
  const k = kindOf(outer)
  if (how === 'hang' || (how === 'show' && k === 'hanger')) {
    return anim(fx, [{ transform: 'translateY(-460px)', transformOrigin: '50% 0', opacity: 0, easing: 'cubic-bezier(.55,0,.85,.4)' }, { transform: 'translateY(-300px)', opacity: 1, transformOrigin: '50% 0', offset: .15 },
      { transform: 'translateY(0)', transformOrigin: '50% 0', offset: .4 }, ...swingFrames(10).slice(1).map((f, i) => ({ ...f, offset: f.offset === undefined ? 1 : .4 + f.offset * .6 }))], { duration: 1700 })
  }
  if (how === 'grow' || (how === 'show' && k === 'plant')) return anim(fx, FX.grow, { duration: 1100, easing: 'ease-out' })
  if (k === 'sky') return anim(fx, FX.rise, { duration: 900, easing: 'ease-out' })
  if (k === 'flyer') {
    const frames = []
    for (let i = 0; i <= 16; i++) { const u = i / 16, p = easeOut(u); frames.push({ transform: `translate(${(-380 * (1 - p)).toFixed(1)}px, ${(-150 * (1 - p) - Math.sin(Math.PI * p) * 40).toFixed(1)}px)`, opacity: Math.min(1, u * 4) }) }
    return anim(fx, frames, { duration: 1200 })
  }
  if (k === 'char' || k === 'person' || k === 'animal' || k === 'swimmer') return anim(fx, FX.hopIn, { duration: 650, easing: 'ease-out' })
  return anim(fx, FX.pop, { duration: 650, easing: 'ease-out' })
}

/** 从画面外走进来到原位 */
function enter(outer, from = 'left') {
  const { act } = parts(outer)
  const sc = scaleOf(outer), flip = +outer.dataset.flip ? -1 : 1, bx = +outer.dataset.bx, by = +outer.dataset.by
  const cur = offsetOf(act)
  let sx = cur.x, sy = cur.y
  if (from === 'left') sx = (-160 - bx) / sc * flip
  else if (from === 'right') sx = (1760 - bx) / sc * flip
  else if (from === 'top') sy = (-120 - by) / sc
  else sy = cur.y + 260 / sc
  const k = kindOf(outer)
  if (k === 'sky' || k === 'thing' || k === 'hanger' || k === 'plant') {
    // 不会走的东西：滑进来，到位稍微冲过一点再回来
    if (act._walk) act._walk.cancel()
    setOffset(act, cur.x, cur.y)
    const frames = [{ transform: `translate(${sx}px, ${sy}px)`, opacity: from === 'bottom' ? 0 : 1 }, { transform: `translate(${cur.x + (cur.x - sx) * .04}px, ${cur.y + (cur.y - sy) * .04}px)`, opacity: 1, offset: .8 }, { transform: `translate(${cur.x}px, ${cur.y}px)` }]
    act._walk = anim(act, frames, { duration: clamp(Math.hypot(cur.x - sx, cur.y - sy) * sc / .7, 700, 1800), easing: 'ease-out' })
    return
  }
  travel(outer, sx, sy, cur.x, cur.y, { speed: 520, min: 700, max: 2400, fadeIn: from === 'bottom' })
}

/**
 * 执行一串动作。pieces：场景里 id → 外层 g。
 * instant：直接摆成做完的样子，不播动画（这个年龄档不读的句子、翻页时补做用）。
 */
export function runActions(list, pieces, { instant = false } = {}) {
  for (const a of list || []) doAction(a, pieces, instant)
}

export function doAction(a, pieces, instant = false) {
  if (window.__xileAnimLog && !instant) window.__xileAnimLog.push([Math.round(performance.now()), a.id, a.act])
  const outer = pieces.get(a.id)
  if (!outer) return
  const { act, fx } = parts(outer)
  if (!act || !fx) return
  const chr = outer.querySelector('svg.chr')
  const k = kindOf(outer)
  switch (a.act) {
    case 'wear': chr && wear(chr, a.what, a.on !== false); break
    case 'hold': chr && hold(chr, a.what); break
    case 'drop': chr && hold(chr, null); break
    case 'walk': case 'move': {
      const cur = offsetOf(act), x1 = (+act.dataset.dx || 0) + (a.dx || 0), y1 = (+act.dataset.dy || 0) + (a.dy || 0)
      if (instant) { if (act._walk) act._walk.cancel(); setOffset(act, x1, y1); faceTo(outer, parts(outer).face, a.dx || 0, true); break }
      travel(outer, cur.x, cur.y, x1, y1)
      break
    }
    case 'show': case 'hang': case 'grow': case 'enter':
      reveal(outer)
      if (instant) break
      if (a.act === 'enter') enter(outer, a.from || 'left')
      else appear(outer, a.act)
      break
    case 'hide':
      if (instant) { outer.classList.add('do-hide'); break }
      { const an = anim(fx, [{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'scale(.86) translateY(8px)' }], { duration: 500, easing: 'ease-in', fill: 'forwards' })
        if (an) an.onfinish = () => { outer.classList.add('do-hide'); an.cancel() }; else outer.classList.add('do-hide') }
      break
    case 'fall':
      if (instant) { outer.style.opacity = 0; break }
      anim(fx, [{ transform: 'none', opacity: 1 }, { transform: 'translate(10px, -16px) rotate(-12deg)', offset: .15 }, { transform: 'translate(40px, 260px) rotate(200deg)', opacity: 0 }], { duration: 1500, easing: 'ease-in', fill: 'forwards' })
      break
    default: {
      if (instant) break
      // 角色有自己的动作：挥手、跳、点头、发抖
      if (chr && ['wave', 'jump', 'nod', 'shiver'].includes(a.act)) { play(chr, a.act); if (a.act === 'jump') anim(fx, FX.hop, { duration: 900, easing: 'ease-out' }); break }
      const name = { wave: 'sway', jump: 'hop', nod: 'nod', shiver: 'shiver' }[a.act] || a.act
      if (name === 'swing') { anim(fx, swingFrames(k === 'hanger' ? 10 : 7), { duration: 1800, easing: 'ease-in-out' }); break }
      if (name === 'spin') { anim(fx, [{ transform: 'none', transformOrigin: '50% 50%' }, { transform: 'rotate(-20deg)', transformOrigin: '50% 50%', offset: .15 }, { transform: 'rotate(360deg)', transformOrigin: '50% 50%' }], { duration: 1100, easing: 'ease-in-out' }); break }
      const fr = FX[name]
      if (fr) anim(fx, fr, { duration: { bounce: 1300, hop: 900, shake: 700, shiver: 900, nod: 800, sway: 2200, float: 2400, swim: 2400, glow: 2600 }[name] || 1000, easing: 'ease-in-out' })
    }
  }
}

// ---------------- 动作对准字 ----------------
const STATE_ACTS = set('show hang grow enter hide fall wear hold drop')

/** 一句话里，每个动作在第几个汉字说到（找不到返回 -1） */
function triggerIndex(a, line, pieces) {
  const text = line.text || ''
  const outer = pieces.get(a.id)
  const words = []
  if (a.at) words.push(a.at)
  const what = a.what && WHAT_WORDS[a.what], part = outer && (outer.dataset.char ? CHAR_WORDS[outer.dataset.char] : PART_WORDS[outer.dataset.art])
  const verb = ACT_WORDS[a.act] || []
  // 东西出现、挂上、长出来：先找东西的名字；人物的动作：先找动作的说法
  if (a.at) {}
  else if (STATE_ACTS.has(a.act)) words.push(...(what || []), ...(part || []), ...verb)
  else words.push(...verb, ...(part || []))
  const at = i => [...text.slice(0, i)].filter(isHan).length
  for (const w of words) {
    const i = text.indexOf(w)
    if (i >= 0) return at(i)
  }
  // 再退一步：东西名字的最后一个字（"红豆"→"有豆"里的"豆"），常见虚字不算
  if (STATE_ACTS.has(a.act)) for (const w of part || []) {
    const last = [...w].pop()
    if (w.length > 1 && !'子儿头们的了花树人'.includes(last)) { const i = text.indexOf(last); if (i >= 0) return at(i) }
  }
  return -1
}

/** 第 n 个汉字在配音里的毫秒数（用 edge-tts 记下的逐词时间；没有就按比例估） */
export function hanToMs(line, n, totalMs) {
  const marks = line.marks
  const total = [...(line.text || '')].filter(isHan).length || 1
  if (!marks || !marks.length) return totalMs ? totalMs * n / total : n * 230
  let seen = 0
  for (const [start, dur, w] of marks) {
    const k = [...w].filter(isHan).length
    if (n < seen + k) return start + dur * (n - seen) / Math.max(1, k)
    seen += k
  }
  const last = marks[marks.length - 1]
  return last[0] + last[1]
}

/**
 * 给一句话排动作时间表：[{a, han}]，han = 对准第几个汉字（-1 = 没找到，开口就做，几个错开）。
 * 播放时用 due(ms) 取出该做的动作。
 */
export function planLine(line, pieces) {
  const list = (line.do || []).map(a => ({ a, han: triggerIndex(a, line, pieces) }))
  // 没找到词的：只有一个就开口时做；有好几个就在这句话的前六成里依次排开
  const free = list.filter(p => p.han < 0)
  free.forEach((p, i) => { p.delay = 150; p.frac = free.length > 1 ? i / free.length * .6 : 0 })
  const sameAt = new Map()
  for (const p of list) if (p.han >= 0) { const n = sameAt.get(p.han) || 0; sameAt.set(p.han, n + 1); p.delay = n * 180 }   // 同一个词上的几个动作也错开一点，不要整齐划一
  return {
    pending: list,
    /** 到了 ms 毫秒（totalMs 是整句时长）：返回该做的动作并从表里拿掉 */
    due(ms, totalMs) {
      const out = []
      this.pending = this.pending.filter(p => {
        const at = (p.han < 0 ? p.frac * (totalMs || 2000) : Math.max(0, hanToMs(line, p.han, totalMs) - 140)) + p.delay
        if (ms >= at) { out.push(p.a); return false }
        return true
      })
      return out
    },
    rest() { const out = this.pending.map(p => p.a); this.pending = []; return out },
  }
}

// ---------------- 翻页衔接 ----------------
/** 零件现在在场景里的位置（含走动的位移） */
function placeOf(outer) {
  const { act } = parts(outer)
  const o = act ? offsetOf(act) : { x: 0, y: 0 }, s = scaleOf(outer), f = +outer.dataset.flip ? -1 : 1
  return { x: +outer.dataset.bx + o.x * s * f, y: +outer.dataset.by + o.y * s, s, f }
}
const shown = o => !o.classList.contains('hidden-piece') && !o.classList.contains('do-hide') && o.style.opacity !== '0' && o.style.visibility !== 'hidden'
const keyOf = o => o.dataset.char ? 'c:' + o.dataset.char : isMover(o) ? 'a:' + o.dataset.art + ':' + (o.dataset.arg || '') : null

/**
 * 翻页：新画面叠在旧画面上。两页都有的角色、人、动物（同名零件）从旧位置走到新位置；
 * 天空、地面和其余东西淡入（等于和旧画面交叉淡化）；淡完把旧画面拿掉。
 */
export function turnPage(old, neu, { fade = 550 } = {}) {
  const olds = [...old.querySelectorAll(':scope > g[data-bx]')].filter(shown)
  const used = new Set(), moving = new Set()
  for (const n of neu.querySelectorAll(':scope > g[data-bx]')) {
    const key = keyOf(n)
    if (!key || !shown(n)) continue
    const p1 = placeOf(n)
    let best = null, bd = Infinity
    for (const o of olds) {
      if (used.has(o) || keyOf(o) !== key) continue
      const p = placeOf(o), d = Math.hypot(p.x - p1.x, p.y - p1.y)
      if (d < bd) { bd = d; best = o }
    }
    if (!best) continue
    used.add(best); moving.add(n)
    const p0 = placeOf(best)
    best.style.visibility = 'hidden'
    if (bd < 3 && Math.abs(p0.s - p1.s) < .01 && p0.f === p1.f) continue   // 原地不动：直接接上，不闪
    const k = kindOf(n), dur = clamp(bd / 420 * 1000, 380, 1700), N = Math.max(10, Math.round(dur / 40))
    const steps = Math.max(2, Math.round(dur / 300)), frames = []
    for (let i = 0; i <= N; i++) {
      const u = i / N, p = easeInOut(u), q = Math.min(1, u / .2)   // 转身（左右翻）在开头 20% 里做完
      const sx = (p0.s + (p1.s - p0.s) * p) * (p0.f + (p1.f - p0.f) * easeInOut(q)), sy = p0.s + (p1.s - p0.s) * p
      let y = p0.y + (p1.y - p0.y) * p
      if (k === 'flyer') y -= Math.sin(Math.PI * u) * Math.min(80, bd * .2)
      else if (k !== 'roller' && k !== 'swimmer' && bd > 20) y -= Math.abs(Math.sin(u * Math.PI * steps)) * 8 * sy
      frames.push({ transform: `translate(${(p0.x + (p1.x - p0.x) * p).toFixed(1)}px, ${y.toFixed(1)}px) scale(${(Math.abs(sx) < .05 ? .05 * Math.sign(sx || 1) : sx).toFixed(3)}, ${sy.toFixed(3)})` })
    }
    anim(n, frames, { duration: dur, easing: 'linear' })
    if (k === 'char') play(n.querySelector('svg.chr'), 'walk', dur)
  }
  // 其余的（背景、没对上的东西）淡入；本来就半透明的淡到它原来的透明度
  for (const el of neu.children) {
    if (moving.has(el) || el.tagName === 'defs' || el.classList.contains('hidden-piece')) continue
    const to = +getComputedStyle(el).opacity
    if (to > 0) anim(el, [{ opacity: 0 }, { opacity: to }], { duration: fade, easing: 'ease-out' })
  }
  setTimeout(() => old.remove(), fade + 80)
}
