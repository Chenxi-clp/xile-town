// 一个知识点：听故事 → 玩一玩 → 为什么 → 动动手 → 盖印章
import { h, s, sleep, pick } from '../core/dom.js'
import { S, log, stampsOf } from '../core/store.js'
import { say, sfx, stopVoice } from '../core/audio.js'
import { band, showText, showPinyin, buddyOf } from '../core/kids.js'
import { getItem, allItems } from '../core/content.js'
import { artBox } from '../art/scenery.js'
import { character, cheer } from '../art/characters.js'
import { scene } from '../art/scenery.js'
import { TEMPLATES } from '../templates/index.js'
import { confetti } from '../templates/kit.js'
import { back, replace } from '../core/router.js'

const css = `
.item .stage { position: absolute; inset: 0; }
.item .steps { position: absolute; top: .9rem; left: max(6.6rem, calc(env(safe-area-inset-left) + 5.6rem)); display: flex; gap: .4rem; z-index: 5;
  padding: .3rem; border-radius: 2.2rem; background: rgba(251,244,227,.55); box-shadow: 0 .1rem .5rem rgba(80,55,20,.12); transition: background .25s; }
.item .step { display: flex; flex-direction: column; align-items: center; width: 3.4rem; opacity: .6; transition: opacity .2s; }
.item .step i { width: 3.4rem; height: 3.4rem; border-radius: 50%; background: rgba(251,244,227,.85); display: grid; place-items: center;
  font: 1.6rem var(--font-kai); font-style: normal; color: var(--ink-2); }
.item .step.on { opacity: 1; }
.item .step.on i { background: var(--red); color: #fff; }
.item .step.done i { background: var(--green); color: #fff; }
/* 平时收起来：只露出当前这一步的小圆点，不挡画面；点一下展开，几秒后自己收回去 */
.item .steps.mini { background: transparent; box-shadow: none; padding: .3rem 0; }
.item .steps.mini .step:not(.on) { display: none; }
.item .steps.mini .step.on { opacity: .85; }
.item .steps.mini .step.on i { box-shadow: 0 0 0 .2rem rgba(251,244,227,.7); }
.item .steps.mini::after { content: '›'; align-self: center; font: 1.8rem/1 var(--font-kai); color: rgba(251,244,227,.95); text-shadow: 0 0 .3rem rgba(60,40,20,.6); margin-left: -.1rem; }
.item .backbtn { position: absolute; top: .8rem; left: max(1rem, env(safe-area-inset-left)); z-index: 6; width: 4.4rem; height: 4.4rem; background: rgba(251,244,227,.85); }
.item .nextstep { position: absolute; right: max(1.4rem, env(safe-area-inset-right)); bottom: 1.4rem; z-index: 6; display: none; }
.item .nextstep.show { display: inline-flex; animation: pop .5s; }
.item .buddy { position: absolute; left: max(.6rem, env(safe-area-inset-left)); bottom: .2rem; z-index: 4; pointer-events: none; }
.hands { display: flex; align-items: center; justify-content: center; gap: 3rem; padding: 6rem 4rem 3rem; }
.hands .note { max-width: 52rem; display: flex; flex-direction: column; gap: 1.2rem; }
.hands .note h2 { font: 2.8rem var(--font-kai); margin: 0; color: var(--red); }
.hands .note p { font-size: 1.7rem; line-height: 1.7; margin: 0; }
.hands .safety { background: var(--red-2); border-radius: 1rem; padding: .8rem 1.2rem; font-size: 1.5rem; }
.stampstep { display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 2rem; }
.stampstep .spot { width: 18rem; height: 18rem; border: .3rem dashed #d8b8a8; border-radius: 1.6rem; display: grid; place-items: center; animation: tpl-hint 1.2s ease-in-out infinite; }
.stampstep .seal { width: 16rem; height: 16rem; font-size: 5rem; border-width: .7rem; opacity: 0; }
.stampstep .seal.down { animation: seal-down .5s cubic-bezier(.3,1.6,.6,1) forwards; }
@keyframes seal-down { from { opacity: 0; transform: scale(2.4) rotate(-6deg); } to { opacity: 1; transform: scale(1) rotate(-6deg); } }
.stampstep .tap { font: 2.4rem var(--font-kai); }
.stampstep .links { display: flex; gap: 1.4rem; align-items: center; animation: fadein .4s; }
.stampstep .lk-t { font: 2rem var(--font-kai); color: var(--ink-2); }
.stampstep .lk { width: 10rem; height: 10rem; border-radius: 1.4rem; box-shadow: var(--shadow); display: flex; flex-direction: column; align-items: center; padding: .6rem; }
.stampstep .lk svg { flex: 1; width: 100%; min-height: 0; }
.stampstep .lk span { font: 1.8rem var(--font-kai); }
`
document.head.append(Object.assign(document.createElement('style'), { textContent: css }))

const STEP_NAMES = [['story', '听', 'n01'], ['play', '玩', 'n02'], ['why', '问', 'n03'], ['hands', '做', 'n04'], ['stamp', '章', 'n05']]
const filterFor = b => lines => (lines || []).filter(l => !l.b || l.b.includes(b))

export function itemScreen({ id }) {
  const el = h('div', { class: 'item paper' })
  const stage = h('div', { class: 'stage' })
  const stepsBar = h('div', { class: 'steps mini' })
  const backBtn = h('button', { class: 'round-btn backbtn', onClick: () => back(), 'aria-label': '返回' },
    s('svg', { viewBox: '0 0 24 24', html: '<path d="M15 5l-7 7 7 7" stroke="#6d5f4e" stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round"/>' }))
  const nextBtn = h('button', { class: 'big-btn nextstep' }, '下一步 ›')
  el.append(stage, stepsBar, backBtn, nextBtn)
  let item, steps = [], cur = -1, tpl = null, alive = true, playIdx = 0
  const b = band()

  function plays() {
    const pl = item.play?.[b] || item.play?.seedling || item.play?.sprout
    return pl ? (Array.isArray(pl) ? pl : [pl]) : []
  }

  const ctx = {
    get item() { return item }, band: b, kid: S.kid,
    showText: showText(), showPinyin: showPinyin(),
    filter: filterFor(b),
    cheer: () => { const c = el.querySelector('.buddy'); cheer(c) },
    done: (advance) => {
      if (!alive) return
      if (advance) return goNext()
      nextBtn.classList.add('show')
    },
  }

  function goNext() {
    nextBtn.classList.remove('show')
    if (steps[cur] === 'play' && playIdx < plays().length - 1) { playIdx++; return show(cur) }
    if (cur < steps.length - 1) show(cur + 1)
  }
  nextBtn.addEventListener('click', () => { sfx('whoosh'); goNext() })

  let token = 0
  function show(n) {
    const my = ++token
    const c = Object.create(ctx)
    c.done = adv => { if (my === token) ctx.done(adv) }
    if (n !== cur) playIdx = steps[n] === 'play' && n > cur ? 0 : playIdx
    cur = n
    stopVoice()
    tpl && tpl.destroy && tpl.destroy()
    stage.innerHTML = ''
    nextBtn.classList.remove('show')
    ;[...stepsBar.children].forEach((x, i) => { x.classList.toggle('on', i === n); x.classList.toggle('done', i < n) })
    const kind = steps[n]
    let buddyShow = true
    if (kind === 'story') {
      // 某一页的话全都不属于这个年龄档（比如只给小树听的），这一页就跳过
      const pages = item.story.filter(pg => c.filter(pg.lines || []).length)
        .map(pg => ({ ...pg, hot: (pg.hot || []).filter(ht => !ht.line?.b || ht.line.b.includes(b)) }))
      tpl = TEMPLATES.storybook(c, { pages }); buddyShow = false
    }
    else if (kind === 'play') {
      const p = plays()[playIdx]
      tpl = (TEMPLATES[p.t] || TEMPLATES.explore)(c, p)
      buddyShow = !['symmetry', 'explore', 'drag'].includes(p.t)
    } else if (kind === 'why') {
      const w = item.why[b] || item.why.seedling
      buddyShow = false
      if (w.qs) {
        const c2 = Object.create(c)
        c2.done = () => { if (my !== token) return; tpl.destroy(); stage.innerHTML = ''; tpl = TEMPLATES.choose(c, { qs: w.qs }); stage.append(tpl.el) }
        tpl = TEMPLATES.storybook(c2, { pages: [{ scene: w.scene, lines: w.lines }], q: w.q })
      } else tpl = TEMPLATES.storybook(c, { pages: [{ scene: w.scene, lines: w.lines }], q: w.q })
    } else if (kind === 'hands') tpl = handsStep(c, item.hands)
    else if (kind === 'stamp') tpl = stampStep(c, item)
    stage.append(tpl.el)
    if (buddyShow) stage.append(character(S.kid === 'both' ? 'tuantuan' : buddyOf(S.kid), { size: '8rem', cls: 'buddy' }))
  }

  let foldTimer
  function foldSteps(ms) { clearTimeout(foldTimer); foldTimer = setTimeout(() => stepsBar.classList.add('mini'), ms) }
  function openSteps() { sfx('tap'); stepsBar.classList.remove('mini'); foldSteps(5000) }

  ;(async () => {
    item = await getItem(id)
    if (!alive) return
    steps = ['story', 'play', 'why', 'hands', 'stamp'].filter(k =>
      k === 'stamp' || (k === 'story' && item.story?.some(pg => filterFor(b)(pg.lines).length)) || (k === 'play' && plays().length) ||
      (k === 'why' && b !== 'sprout' && item.why && (item.why[b] || item.why.seedling)) || (k === 'hands' && item.hands))
    for (const [k, label, v] of STEP_NAMES) {
      if (!steps.includes(k)) continue
      const idx = steps.indexOf(k)
      const st = h('button', { class: 'step' }, h('i', label))
      st.addEventListener('click', () => {
        if (stepsBar.classList.contains('mini') && st.classList.contains('on')) return openSteps()
        say('common:' + v); show(idx); foldSteps(1500)
      })
      stepsBar.append(st)
    }
    await log('open', { item: id })
    show(0)
  })()

  return { el, destroy: () => { alive = false; tpl && tpl.destroy && tpl.destroy(); stopVoice() } }
}

function handsStep(ctx, hd) {
  const el = h('div', { class: 'tpl hands paper' })
  el.append(character('yuanyuan', { size: '14rem' }),
    h('div', { class: 'note' }, h('h2', '动动手 · 给爸爸妈妈'), h('p', hd.text || ''),
      hd.safety ? h('div', { class: 'safety' }, '安全提醒：' + hd.safety) : null))
  ;(async () => { await sleep(300); await say(hd.line || 'common:h01'); ctx.done() })()
  return { el, destroy: stopVoice }
}

function stampStep(ctx, item) {
  const el = h('div', { class: 'tpl stampstep paper' })
  const seal = h('div', { class: 'seal' }, item.stamp || item.title)
  const spot = h('div', { class: 'spot' }, seal)
  const tip = h('div', { class: 'tap' }, '点一点，盖印章')
  el.append(spot, tip)
  let stamped = false
  const doStamp = async () => {
    if (stamped) return
    stamped = true; tip.style.visibility = 'hidden'
    spot.style.animation = 'none'; spot.style.borderColor = 'transparent'
    seal.classList.add('down'); sfx('stamp')
    const kids = S.kid === 'both' ? ['xi', 'le'] : [S.kid]
    const firstTime = kids.some(k => !stampsOf(k)[item.id])
    for (const k of kids) await log('stamp', { item: item.id, module: item.module }, k)
    await sleep(500); confetti()
    await say('common:p05')
    if (firstTime) await say(item.module === 'jieqi' ? 'common:s02' : 'common:s01')
    await sleep(300)
    // 知识串门：相关的内容
    const rel = (item.links || []).map(id => allItems().find(x => x.id === id)).filter(Boolean)
    if (rel.length) {
      const row = h('div', { class: 'links' }, h('div', { class: 'lk-t' }, '还想去看看：'))
      for (const r of rel) {
        const card = h('button', { class: 'lk', style: { background: r.cover?.bg || 'var(--paper-2)' } }, artBox(r.cover?.art || 'book', r.cover?.arg), h('span', r.title))
        card.addEventListener('click', e => { e.stopPropagation(); sfx('tap'); replace(itemScreen, { id: r.id }) })
        row.append(card)
      }
      el.append(row)
    }
  }
  el.addEventListener('click', doStamp)
  setTimeout(() => { if (!stamped) say('common:n05') }, 400)
  return { el, destroy: stopVoice }
}
