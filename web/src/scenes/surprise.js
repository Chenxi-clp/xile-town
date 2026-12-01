// 惊喜：农历生日、节日当天的开场动画
import { h, sleep } from '../core/dom.js'
import { say, sfx } from '../core/audio.js'
import { profile } from '../core/kids.js'
import { character } from '../art/characters.js'
import { confetti } from '../templates/kit.js'
import { getMeta, setMeta } from '../core/store.js'
import { ymd } from '../core/dom.js'
import { today } from '../core/calendar.js'

const css = `
.surprise { position: fixed; inset: 0; z-index: 65; display: grid; place-items: center; background: radial-gradient(circle at 50% 40%, #fff6dc, #f3d38a); animation: fadein .3s; }
.surprise .in { display: flex; flex-direction: column; align-items: center; gap: 1.6rem; }
.surprise .big { font: 5rem var(--font-kai); color: var(--red); text-shadow: 0 .2rem 0 #fff; }
.surprise .row { display: flex; gap: 2rem; align-items: flex-end; }
.surprise .cake { font-size: 8rem; }
.surprise.night { background: radial-gradient(circle at 50% 30%, #3a4a7a, #141c34); }
.surprise.night .big { color: #fde68a; text-shadow: none; }
.fw { position: absolute; width: .8rem; height: .8rem; border-radius: 50%; animation: fw 1.4s ease-out forwards; }
@keyframes fw { 0% { transform: translate(0,0) scale(1); opacity: 1; } 100% { transform: translate(var(--x), var(--y)) scale(.4); opacity: 0; } }
`
document.head.append(Object.assign(document.createElement('style'), { textContent: css }))

/** 一天只放一次 */
async function onceToday(key) {
  const k = 'shown.' + key + '.' + ymd(today())
  if (await getMeta(k)) return false
  await setMeta(k, true)
  return true
}

function fireworks(root) {
  const colors = ['#f28b82', '#fde68a', '#8ab6e6', '#a8d58a', '#f6a5c0']
  for (let b = 0; b < 5; b++) setTimeout(() => {
    const cx = 15 + Math.random() * 70, cy = 15 + Math.random() * 35
    for (let i = 0; i < 18; i++) {
      const a = i / 18 * Math.PI * 2, r = 6 + Math.random() * 6
      root.append(h('i', { class: 'fw', style: { left: cx + 'vw', top: cy + 'vh', background: colors[b % 5], '--x': Math.cos(a) * r + 'rem', '--y': Math.sin(a) * r + 'rem' } }))
    }
    sfx('firecracker')
  }, b * 600)
}

export async function birthdaySurprise(kid) {
  if (!(await onceToday('bd-' + kid))) return
  const p = profile(kid)
  const ov = h('div', { class: 'surprise' }, h('div', { class: 'in' },
    h('div', { class: 'big' }, `${p.name}，生日快乐！`),
    h('div', { class: 'row' }, character('yuanyuan', { size: '10rem' }), character('turtle', { size: '13rem' }), character('tuantuan', { size: '10rem' })),
    h('button', { class: 'big-btn' }, '谢谢！')))
  ov.querySelector('button').addEventListener('click', () => ov.remove())
  document.body.append(ov)
  confetti(); fireworks(ov)
  await say('common:bd01')
  await say(kid === 'xi' ? 'common:b01' : 'common:b02')
  await say('common:b03')
}

const FEST_GREET = { 春节: 'f01', 中秋: 'f02', 端午: 'f03', 重阳: 'f04' }
export async function festivalSurprise(name) {
  if (!(await onceToday('fe-' + name))) return
  const night = ['中秋', '元宵', '除夕', '七夕'].includes(name)
  const ov = h('div', { class: ['surprise', night && 'night'] }, h('div', { class: 'in' },
    h('div', { class: 'big' }, `${name}快乐！`),
    h('div', { class: 'row' }, character('yuanyuan', { size: '10rem' }), character('turtle', { size: '13rem' }), character('tuantuan', { size: '10rem' })),
    h('button', { class: 'big-btn' }, '去玩吧')))
  ov.querySelector('button').addEventListener('click', () => ov.remove())
  document.body.append(ov)
  if (['春节', '元宵', '除夕'].includes(name)) fireworks(ov); else confetti()
  await sleep(300)
  await say('common:' + (FEST_GREET[name] || 'f05'))
}
