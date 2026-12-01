import { initStore, S, getMeta, setSetting, getSetting } from './core/store.js'
import { native } from './core/native.js'
import { loadIndex } from './core/content.js'
import { setTodayOverride } from './core/calendar.js'
import { unlockAudio, stopVoice } from './core/audio.js'
import { go } from './core/router.js'
import { startAutoSync, syncNow } from './core/sync.js'
import { stopSession, startSession } from './core/timer.js'
import { pickScreen } from './scenes/pick.js'
import { itemScreen } from './scenes/item.js'
import { placeScreen } from './scenes/place.js'

// 1rem = 屏幕高度的 1/36：横屏手机、平板上比例一致
function fit() {
  const hgt = Math.min(window.innerHeight, window.innerWidth * 0.62)
  document.documentElement.style.fontSize = Math.max(8, hgt / 36) + 'px'
}
fit()
window.addEventListener('resize', fit)

// 不让浏览器的长按菜单、双指缩放打扰孩子
document.addEventListener('contextmenu', e => e.preventDefault())
document.addEventListener('gesturestart', e => e.preventDefault())

// 霞鹜文楷（开源字体，只含常用字）：用相对地址加载，电脑调试和 APK 里都能找到
async function loadFont() {
  try {
    const f = new FontFace('XileKai', 'url(fonts/wenkai.woff2)')
    document.fonts.add(f)
    await Promise.race([f.load(), new Promise(r => setTimeout(r, 2000))])
  } catch {}
}

async function boot() {
  await loadFont()
  let info = {}
  try { info = await native('deviceInfo') } catch {}
  await initStore((info.installId || '').slice(0, 8))
  setTodayOverride(await getMeta('debugDate', ''))
  await loadIndex()
  unlockAudio()
  go(pickScreen)
  startAutoSync()
  // 测试用：自动化脚本直接打开某个知识点
  if (import.meta.env.DEV) window.__xileDebug = { item: id => go(itemScreen, { id }), place: module => go(placeScreen, { module }), S,
    noLimit: async () => { for (const k of ['xi', 'le']) await setSetting('limits.' + k, { session: 999, daily: 999 }) },
    style: async st => { for (const k of ['xi', 'le', 'both']) await setSetting('artStyle.' + k, st) },
    band: async (kid, b) => setSetting('kid.' + kid, { ...(getSetting('kid.' + kid) || {}), band: b }) }
}

// 安卓外壳通知：切到后台 / 回到前台
window.__xileLifecycle = state => {
  if (state === 'pause') { stopVoice(); stopSession(); syncNow() }
  if (state === 'resume') { if (S.kid) startSession(); syncNow() }
}
document.addEventListener('visibilitychange', () => window.__xileLifecycle(document.hidden ? 'pause' : 'resume'))

boot().catch(e => {
  document.getElementById('app').innerHTML = `<div style="padding:2rem;font-size:1.6rem">启动出错了：${e.message}</div>`
  console.error(e)
})
