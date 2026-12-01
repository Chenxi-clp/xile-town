// 每天时长：在玩的时候计时，每分钟记一条；超过单次或每天的上限，团团提醒休息。
// 两部手机的时长合在一起算（同步后），没网时会晚一点合上。
import { S, log, secondsOn } from './store.js'
import { limits, kidName } from './kids.js'
import { say } from './audio.js'
import { h, longPress } from './dom.js'
import { character } from '../art/characters.js'

let running = false, sessionStart = 0, chunk = 0, lastTick = 0, timer = null
let bypassUntil = 0
let paused = false
// 家长 2026-11-29（1.8反馈）：时间限制暂时不要——只记玩了多久，不提醒休息、不锁屏
const LIMITS_ON = false

export function startSession() {
  if (running) return
  running = true; sessionStart = Date.now(); chunk = 0; lastTick = Date.now()
  timer = setInterval(tick, 5000)
}

export function stopSession() {
  if (!running) return
  tick(true)
  running = false
  clearInterval(timer)
}

/** 进入家长区时暂停计时 */
export function pauseTimer(p) { paused = p; lastTick = Date.now() }

async function tick(flush) {
  const now = Date.now()
  if (!paused && document.visibilityState === 'visible') chunk += (now - lastTick) / 1000
  lastTick = now
  if (!S.kid) return
  if (chunk >= 60 || (flush && chunk >= 5)) {
    const sec = Math.round(chunk); chunk = 0
    const kids = S.kid === 'both' ? ['xi', 'le'] : [S.kid]
    for (const k of kids) await log('time', { sec }, k)
  }
  if (!flush && LIMITS_ON) check()
}

function check() {
  if (Date.now() < bypassUntil || document.querySelector('.rest')) return
  const lim = limits(S.kid)
  const sessionMin = (Date.now() - sessionStart) / 60000
  const kids = S.kid === 'both' ? ['xi', 'le'] : [S.kid]
  const dailyMin = Math.max(...kids.map(k => secondsOn(k))) / 60 + chunk / 60
  if (dailyMin >= lim.daily) showRest(true)
  else if (sessionMin >= lim.session) showRest(false)
}

/** 休息提示。爸爸妈妈长按 3 秒可以再玩 15 分钟 */
function showRest(daily) {
  const ring = h('div', { class: 'rest-ring' })
  const unlock = h('button', { class: 'rest-unlock' }, '爸爸妈妈长按这里', ring)
  const ov = h('div', { class: 'overlay rest', 'data-locked': '1' },
    h('div', { class: 'dialog' },
      character('tuantuan', { size: '12rem' }),
      h('div', { style: { font: '2.6rem var(--font-kai)' } }, daily ? '今天就玩到这里，明天再见！' : '我们去休息一下眼睛吧！'),
      h('div', { style: { fontSize: '1.4rem', color: 'var(--ink-2)' } }, `${kidName()}今天已经玩了好一会儿啦`),
      unlock))
  document.body.append(ov)
  say(daily ? 'common:t03' : 'common:t01').then(ok => { if (ok && !daily) say('common:t02') })
  longPress(unlock, 3000, () => { bypassUntil = Date.now() + 15 * 60000; sessionStart = Date.now(); ov.remove() },
    p => { ring.style.width = (p * 100) + '%' })
  stopSession()
  sessionStart = Date.now()
  const resume = () => { if (!document.querySelector('.rest')) { startSession(); clearInterval(w) } }
  const w = setInterval(resume, 1000)
}

const css = `.rest-unlock { position: relative; overflow: hidden; margin-top: 1rem; padding: .6rem 1.6rem; border-radius: 2rem; border: 1px dashed var(--ink-2); color: var(--ink-2); font-size: 1.3rem; }
.rest-ring { position: absolute; left: 0; top: 0; bottom: 0; width: 0; background: rgba(47,92,158,.2); }`
document.head.append(Object.assign(document.createElement('style'), { textContent: css }))
