// 打开 App 先选人：两个大头像，点一下听到"大宝，你好呀！"
import { h, sleep } from '../core/dom.js'
import { S, blobURL, log } from '../core/store.js'
import { say, sfx } from '../core/audio.js'
import { profile, KID_IDS } from '../core/kids.js'
import { isBirthday } from '../core/calendar.js'
import { character, zodiacAvatar } from '../art/characters.js'
import { go } from '../core/router.js'
import { townScreen } from './town.js'
import { birthdaySurprise } from './surprise.js'
import { startSession } from '../core/timer.js'

const css = `
.pick { align-items: center; justify-content: center; gap: 2rem; }
.pick h1 { margin: 0; font: 3.6rem var(--font-kai); color: var(--red); letter-spacing: .3em; text-shadow: 0 .15rem 0 #fff8; }
.pick .kids { display: flex; gap: 5rem; align-items: flex-end; }
.pick .kid { display: flex; flex-direction: column; align-items: center; gap: .8rem; transition: transform .15s; }
.pick .kid:active { transform: scale(.95); }
.pick .avatar { width: 13rem; height: 13rem; border-radius: 50%; overflow: hidden; background: var(--paper-2);
  box-shadow: 0 0 0 .5rem #fff, 0 .6rem 0 .5rem rgba(80,55,20,.15); display: grid; place-items: center; }
.pick .avatar img { width: 100%; height: 100%; object-fit: cover; }
.pick .avatar svg { width: 100%; height: 100%; }
.pick .name { font: 2.8rem var(--font-kai); }
.pick .both { font-size: 1.8rem; min-height: 4.4rem; }
.pick .buddies { position: absolute; bottom: 1rem; left: 2rem; display: flex; align-items: flex-end; }
.pick .buddies-r { left: auto; right: 2rem; }
`
document.head.append(Object.assign(document.createElement('style'), { textContent: css }))

export async function avatarOf(kid) {
  const p = profile(kid)
  const url = p.photo && await blobURL(p.photo)
  return url ? h('img', { src: url, alt: p.name }) : zodiacAvatar(p.zodiac)
}

export function pickScreen() {
  const el = h('div', { class: 'pick paper' })
  let busy = false
  const enter = async (kid, greet) => {
    if (busy) return
    busy = true
    sfx('pop')
    S.kid = kid
    await say(greet)
    await log('hello', {}, kid)
    startSession()
    busy = false
    go(townScreen)
    if (kid !== 'both' && isBirthday(profile(kid))) birthdaySurprise(kid)
  }
  const kids = h('div', { class: 'kids' })
  for (const k of KID_IDS) {
    const av = h('div', { class: 'avatar' })
    avatarOf(k).then(n => av.append(n))
    kids.append(h('button', { class: 'kid', onClick: () => enter(k, k === 'xi' ? 'common:g01' : 'common:g02') },
      av, h('div', { class: 'name' }, profile(k).name)))
  }
  el.append(
    h('h1', '喜乐小镇'),
    kids,
    h('button', { class: 'big-btn ghost both', onClick: () => enter('both', 'common:c03') }, '姐姐和弟弟一起玩'),
    h('div', { class: 'buddies' }, character('yuanyuan', { size: '8rem' })),
    h('div', { class: 'buddies buddies-r' }, character('tuantuan', { size: '8rem' })),
  )
  let greeted = false
  const greet = async () => { if (greeted) return; greeted = true; await sleep(400); say('common:g06') }
  greet()
  return { el, onShow: () => { S.kid = null }, onBack: () => false }
}
