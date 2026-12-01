// 声音：配音（同一时间只放一句）、音效（用 Web Audio 现场合成，不占安装包）、跟读时的逐字高亮。

import { getSetting, blobURL } from './store.js'

const voice = new Audio()
voice.preload = 'auto'
let current = null       // { line, resolve, onTime }
const speakListeners = new Set()

/** 订阅"谁在说话"，角色动嘴用：fn(role|null) */
export function onSpeak(fn) { speakListeners.add(fn); return () => speakListeners.delete(fn) }
const emit = role => { for (const fn of speakListeners) try { fn(role) } catch {} }

/** 一句话的音频地址。line 可以是 {a, role, text}（内容里的句子）或 'common:g01'（通用配音） */
async function srcOf(line) {
  if (typeof line === 'string') {
    if (line.startsWith('common:')) return `audio/common/${line.slice(7)}.${__AUDIO_EXT__}`
    return line
  }
  const over = line.a && getSetting('voice.' + line.a)  // 家长录音替换
  const path = `audio/${line.dir || 'v'}/${line.a}.${__AUDIO_EXT__}`  // 打包时配音转成了 ogg（tools/compress_audio.py）
  if (over) return (await blobURL(over)) || path
  return line.a ? path : null
}

export function stopVoice() {
  voice.pause()
  if (current) { const c = current; current = null; emit(null); c.resolve(false) }
}

/**
 * 说一句话。返回 Promise：播完 resolve(true)，被打断 resolve(false)。
 * onTime(ms) 播放过程中不断回调，用来做卡拉 OK 式高亮。
 */
export async function say(line, { onTime } = {}) {
  stopVoice()
  const src = await srcOf(line)
  if (!src) return false
  return new Promise(resolve => {
    const me = { line, resolve, onTime }
    current = me
    voice.src = src
    voice.currentTime = 0
    emit(line.role || null)
    let raf
    const tick = () => { if (current !== me) return; onTime && onTime(voice.currentTime * 1000); raf = requestAnimationFrame(tick) }
    voice.onended = () => { cancelAnimationFrame(raf); if (current === me) { current = null; emit(null); resolve(true) } }
    voice.onerror = () => { cancelAnimationFrame(raf); if (current === me) { current = null; emit(null); resolve(false) } }
    voice.play().then(tick).catch(() => { if (current === me) { current = null; emit(null); resolve(false) } })
  })
}

/** 依次说几句；任何一句被打断就停 */
export async function sayAll(lines, onLine) {
  for (let i = 0; i < lines.length; i++) {
    onLine && onLine(i)
    if (!(await say(lines[i]))) return false
  }
  return true
}

export const isSpeaking = () => !!current

/**
 * 卡拉 OK：根据 edge-tts 记下的分词时间点，算出现在应该亮到第几个字。
 * marks: [[开始ms, 时长ms, 文字], ...]；text 是整句。返回已亮的字数（只数汉字）。
 */
export function litCount(text, marks, ms, totalMs) {
  const hanzi = [...text].filter(isHan)
  if (!marks || !marks.length) return Math.min(hanzi.length, Math.floor(hanzi.length * ms / Math.max(1, totalMs || 1)))
  let n = 0
  for (const [start, dur, w] of marks) {
    const k = [...w].filter(isHan).length
    if (ms >= start + dur) n += k
    else if (ms > start) { n += Math.floor(k * (ms - start) / dur) + 1; break }
    else break
  }
  return Math.min(n, hanzi.length)
}
export const isHan = ch => /[㐀-鿿豈-﫿]/.test(ch)
export const voiceDuration = () => (voice.duration || 0) * 1000

// ---------------- 音效（Web Audio 合成） ----------------
let ctx
function ac() {
  if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)()
  if (ctx.state === 'suspended') ctx.resume()
  return ctx
}

function tone(freq, start, dur, { type = 'sine', gain = .18, slide } = {}) {
  const c = ac(), o = c.createOscillator(), g = c.createGain()
  o.type = type
  o.frequency.setValueAtTime(freq, c.currentTime + start)
  if (slide) o.frequency.exponentialRampToValueAtTime(slide, c.currentTime + start + dur)
  g.gain.setValueAtTime(0, c.currentTime + start)
  g.gain.linearRampToValueAtTime(gain, c.currentTime + start + .01)
  g.gain.exponentialRampToValueAtTime(.0001, c.currentTime + start + dur)
  o.connect(g).connect(c.destination)
  o.start(c.currentTime + start); o.stop(c.currentTime + start + dur + .02)
}

function noise(start, dur, { gain = .2, freq = 1800 } = {}) {
  const c = ac(), len = Math.floor(c.sampleRate * dur)
  const buf = c.createBuffer(1, len, c.sampleRate), d = buf.getChannelData(0)
  for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3)
  const src = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain()
  f.type = 'bandpass'; f.frequency.value = freq; g.gain.value = gain
  src.buffer = buf; src.connect(f).connect(g).connect(c.destination)
  src.start(c.currentTime + start)
}

const PENTA = [523, 587, 659, 784, 880, 1047, 1175, 1319]  // 五声音阶，听起来有国风味

// 拨弦（古筝、琵琶）：Karplus-Strong，一段噪声在延迟里来回衰减，听起来像弦
function pluck(freq, start, { dur = 1.4, gain = .22, bright = .5 } = {}) {
  const c = ac(), n = Math.round(c.sampleRate / freq), len = Math.floor(c.sampleRate * dur)
  const buf = c.createBuffer(1, len, c.sampleRate), d = buf.getChannelData(0), ring = new Float32Array(n)
  for (let i = 0; i < n; i++) ring[i] = Math.random() * 2 - 1
  for (let i = 0, k = 0; i < len; i++, k = (k + 1) % n) { const nx = ring[(k + 1) % n]; d[i] = ring[k]; ring[k] = (ring[k] * bright + nx * (1 - bright)) * .996 }
  const src = c.createBufferSource(), g = c.createGain(); g.gain.value = gain
  src.buffer = buf; src.connect(g).connect(c.destination); src.start(c.currentTime + start)
}
// 吹、拉（笛子、二胡）：带颤音的持续音
function bowed(freq, start, dur, { type = 'sawtooth', gain = .12, cutoff = 1800, vib = 6 } = {}) {
  const c = ac(), o = c.createOscillator(), f = c.createBiquadFilter(), g = c.createGain(), lfo = c.createOscillator(), lg = c.createGain()
  o.type = type; o.frequency.value = freq; f.type = 'lowpass'; f.frequency.value = cutoff
  lfo.frequency.value = vib; lg.gain.value = freq * .012; lfo.connect(lg).connect(o.frequency)
  const t = c.currentTime + start
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(gain, t + .12); g.gain.setValueAtTime(gain, t + dur - .15); g.gain.linearRampToValueAtTime(0, t + dur)
  o.connect(f).connect(g).connect(c.destination); o.start(t); lfo.start(t); o.stop(t + dur + .05); lfo.stop(t + dur + .05)
}
export const SFX = {
  tap: () => tone(PENTA[Math.floor(Math.random() * 5)], 0, .18, { type: 'triangle', gain: .12 }),
  pop: () => tone(600, 0, .12, { slide: 1100, gain: .15 }),
  good: () => [0, 2, 4, 5].forEach((n, i) => tone(PENTA[n], i * .09, .35, { type: 'triangle', gain: .14 })),
  soft: () => tone(392, 0, .25, { type: 'sine', gain: .1, slide: 349 }),  // 答错：轻轻的，不刺耳
  stamp: () => { noise(0, .12, { gain: .35, freq: 300 }); tone(180, 0, .15, { gain: .2 }) },
  whoosh: () => noise(0, .35, { gain: .12, freq: 900 }),
  drum: (hi) => { tone(hi ? 180 : 110, 0, .22, { gain: .35, slide: 60 }); noise(0, .05, { gain: .1, freq: 500 }) },
  gong: () => { tone(220, 0, 1.6, { type: 'sine', gain: .2, slide: 200 }); tone(331, 0, 1.2, { gain: .08 }) },
  bell: () => { tone(1568, 0, .8, { gain: .08 }); tone(2093, 0, .6, { gain: .05 }) },
  firecracker: () => { for (let i = 0; i < 6; i++) noise(i * .07 + Math.random() * .03, .06, { gain: .12, freq: 2500 }) },  // 小芽档用的卡通"噼啪"，音量很小
  water: () => tone(800, 0, .15, { slide: 1400, gain: .1 }),
  note: (i) => tone(PENTA[i % PENTA.length], 0, .4, { type: 'triangle', gain: .14 }),
  // 民族乐器（博物馆）：几个音的小旋律
  flute: () => [[784, 0, .5], [880, .5, .4], [1047, .9, .9]].forEach(([f, s, d]) => bowed(f, s, d, { type: 'sine', gain: .16, cutoff: 4000, vib: 5 })),
  erhu: () => [[440, 0, .7], [392, .7, .5], [440, 1.2, 1]].forEach(([f, s, d]) => bowed(f, s, d, { gain: .1, cutoff: 1500, vib: 6.5 })),
  zheng: () => [392, 440, 523, 587, 659, 784].forEach((f, i) => pluck(f, i * .14, { dur: 1.6 })),
  pipa: () => { for (let i = 0; i < 10; i++) pluck(i < 6 ? 523 : 587, i * .07, { dur: .6, gain: .16, bright: .3 }) },
}
export function sfx(name, ...args) { try { SFX[name] && SFX[name](...args) } catch {} }

/** 第一次触摸时解锁声音（安卓 WebView 已允许自动播放，浏览器里需要这一步） */
export function unlockAudio() {
  const go = () => { try { ac() } catch {} ; window.removeEventListener('pointerdown', go) }
  window.addEventListener('pointerdown', go)
}
