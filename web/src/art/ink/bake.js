// 国风画面"定格"：宣纸、远山、地面和静止的零件用了很多笔墨滤镜，手机每画一帧都要重算一遍，动起来会卡。
// 画面出来以后，在后台把这些不动的部分各自拍成一张图（样子完全一样），换上去；以后每帧只要贴图，动画就顺了。
// 会动的角色（眨眼、说话）、带文字的（春联、印章）、带动画类名的（星星闪、雪花）保持原样不拍。
import { FILTERS } from './theme.js'

const SVGNS = 'http://www.w3.org/2000/svg'
const cache = new Map()          // key → Promise<{ url, box }>
const MAX_CACHE = 80
const ANIM_CLASS = /class="[^"]*(twinkle|glow|flake|kitebob|anim-|amb-|chr|prop)/

let nLocal = 0
// FILTERS 拆成一条条（滤镜、渐变），每张图只带自己用到的那几条
const DEFS = Object.fromEntries([...FILTERS.matchAll(/<(filter|radialGradient|linearGradient) id="ink-([a-z]+)"[\s\S]*?<\/\1>/g)].map(m => [m[2], m[0]]))
/**
 * 让一张 svg 自带一份笔墨滤镜（id 加上自己的前缀），不去引用页面别处的那份。
 * 旧一点的安卓 WebView（124）里，按钮里的小图引用别处的滤镜会整块画不出来。
 */
export function localizeInk(svg) {
  let p = svg.dataset.inkp
  if (!p) {
    p = svg.dataset.inkp = 'k' + (++nLocal)
    // 用到的：画里引用的 + 以后穿戴/拿东西会用的淡墨滤镜（角色）
    const used = new Set([...svg.innerHTML.matchAll(/url\(#ink-([a-z]+)\)/g)].map(m => m[1]))
    if (svg.classList.contains('chr')) used.add('wrap')
    if (!used.size) return svg
    svg.insertAdjacentHTML('afterbegin', `<defs>${[...used].map(k => DEFS[k] || '').join('').replace(/id="ink-/g, `id="${p}-`)}</defs>`)
  }
  for (const el of svg.querySelectorAll('[filter],[fill],[stroke]')) {
    for (const a of ['filter', 'fill', 'stroke']) {
      const v = el.getAttribute(a)
      if (v && v.includes('url(#ink-')) el.setAttribute(a, v.replace('url(#ink-', `url(#${p}-`))
    }
  }
  return svg
}

async function rasterize(markup, box, w, h) {
  const url = URL.createObjectURL(new Blob([`<svg xmlns="${SVGNS}" viewBox="${box.join(' ')}" width="${w}" height="${h}" preserveAspectRatio="none">${FILTERS}${markup}</svg>`], { type: 'image/svg+xml' }))
  try {
    const img = new Image()
    img.src = url
    await img.decode()
    const c = document.createElement('canvas'); c.width = w; c.height = h
    c.getContext('2d').drawImage(img, 0, 0, w, h)
    const blob = await new Promise(r => c.toBlob(r, 'image/png'))
    return blob ? URL.createObjectURL(blob) : null
  } finally { URL.revokeObjectURL(url) }
}

function remember(key, p) {
  cache.set(key, p)
  if (cache.size > MAX_CACHE) {
    const [k, old] = cache.entries().next().value
    cache.delete(k); old.then(r => r?.url && setTimeout(() => URL.revokeObjectURL(r.url), 5000)).catch(() => {})
  }
  return p
}

/** 把 node 里的画拍成图换上去（node 本身留着，它身上的动画照常）。pxPerUnit：node 坐标里 1 个单位在屏幕上占几个像素 */
async function bakeNode(node, key, pxPerUnit, box, onlyCached = false) {
  if (!node.isConnected || node.dataset.baked) return
  const html = node.innerHTML
  if (!html.includes('url(#') || html.includes('<text') || html.includes('<image') || ANIM_CLASS.test(html)) return
  if (!box) {
    const bb = node.getBBox()
    if (!bb.width || !bb.height) return
    const pad = Math.max(10, Math.max(bb.width, bb.height) * .12)
    box = [bb.x - pad, bb.y - pad, bb.width + pad * 2, bb.height + pad * 2]
  }
  let w = Math.ceil(box[2] * pxPerUnit), h = Math.ceil(box[3] * pxPerUnit)
  const k = Math.min(1, 2600 / Math.max(w, h)); w = Math.max(1, Math.round(w * k)); h = Math.max(1, Math.round(h * k))
  const full = key + '|' + w + 'x' + h
  if (onlyCached && !cache.has(full)) return
  const hit = cache.get(full) || remember(full, rasterize(html.replace(/url\(#k\d+-/g, 'url(#ink-'), box, w, h).then(url => url && { url, box }))
  const r = await hit.catch(() => null)
  if (!r || !node.isConnected || node.dataset.baked) return
  const im = document.createElementNS(SVGNS, 'image')
  im.setAttribute('href', r.url)
  im.setAttribute('x', r.box[0]); im.setAttribute('y', r.box[1]); im.setAttribute('width', r.box[2]); im.setAttribute('height', r.box[3])
  im.setAttribute('preserveAspectRatio', 'none')
  try { await im.decode?.() } catch {}
  if (!node.isConnected) return
  node.dataset.baked = 1
  node.replaceChildren(im)
}

/**
 * 画面放进页面以后调用：拍背景和静止的零件（按 key 缓存，翻页、重听都复用）。
 * 拍过的（缓存里有）马上换；没拍过的要现画，会占一下手机，等翻页的走动、淡入做完再拍，免得翻页时顿一下。
 */
export function bakeScene(svg, bgKey) {
  let tries = 0
  const pass = async onlyCached => {
    if (!svg.isConnected) return false
    const m = svg.getScreenCTM()
    if (!m || !m.a) return false
    const unit = Math.abs(m.a) * (window.devicePixelRatio || 1)
    const q = n => Math.ceil(n * 4) / 4     // 分辨率按 0.25 一档取整，好复用
    const bg = svg.querySelector(':scope > g.ink-bg')
    // 背景多是淡墨晕染，按屏幕精度的八成拍就够了，省一点时间
    if (bg) await bakeNode(bg, 'bg:' + bgKey, q(unit * .8), [-20, -80, 1640, 880], onlyCached)
    for (const outer of svg.querySelectorAll(':scope > g[data-art]')) {
      const inner = outer.querySelector('.fx > g')
      if (!inner || outer.dataset.char) continue
      await bakeNode(inner, 'p:' + outer.dataset.art + ':' + (outer.dataset.arg || ''), q(unit * (+outer.dataset.bs || 1)), null, onlyCached)
    }
    return true
  }
  const idle = fn => (window.requestIdleCallback ? requestIdleCallback(fn, { timeout: 800 }) : setTimeout(fn, 50))
  const go = async () => {
    if (!svg.isConnected) { if (++tries < 60) return requestAnimationFrame(go); return }
    await pass(true)
    setTimeout(() => idle(() => pass(false)), 1700)
  }
  requestAnimationFrame(() => setTimeout(go, 30))
}

// ---------------- 卡片、按钮里的小图 ----------------
// 旧一点的安卓 WebView（124）里，按钮、卡片里的小 svg 一用笔墨滤镜就整块画不出来（还会把旁边的按钮挖掉一块）。
// 所以小图先去掉滤镜画出来（保证看得见），等它出现在屏幕上，再在后台拍成带笔墨效果的图换上。
const queue = []
let pumping = false
const io = 'IntersectionObserver' in window ? new IntersectionObserver(es => {
  for (const e of es) if (e.isIntersecting) { io.unobserve(e.target); queue.push(e.target); pump() }
}, { rootMargin: '150px' }) : null

async function pump() {
  if (pumping) return
  pumping = true
  while (queue.length) {
    await bakeIconNow(queue.shift()).catch(() => {})
    await new Promise(r => (window.requestIdleCallback ? requestIdleCallback(r, { timeout: 300 }) : setTimeout(r, 16)))
  }
  pumping = false
}

async function bakeIconNow(svg) {
  const d = svg._ink
  if (!d || !svg.isConnected) return
  const r = svg.getBoundingClientRect()
  if (!r.width || !r.height) return
  const box = d.box.split(/[ ,]+/).map(Number), dpr = window.devicePixelRatio || 1
  const k = Math.min(r.width / box[2], r.height / box[3]) * dpr
  const w = Math.max(1, Math.round(box[2] * k)), h = Math.max(1, Math.round(box[3] * k))
  const full = 'i:' + d.key + '|' + w + 'x' + h
  const res = await (cache.get(full) || remember(full, rasterize(d.html, box, w, h).then(url => url && { url, box }))).catch(() => null)
  if (!res || !svg.isConnected) return
  const im = document.createElementNS(SVGNS, 'image')
  im.setAttribute('href', res.url)
  im.setAttribute('x', box[0]); im.setAttribute('y', box[1]); im.setAttribute('width', box[2]); im.setAttribute('height', box[3])
  im.setAttribute('preserveAspectRatio', 'none')
  try { await im.decode?.() } catch {}
  if (svg.isConnected) svg.replaceChildren(im)
}

/** 国风小图：先去掉滤镜（一定画得出来），出现在屏幕上后换成拍好的带笔墨效果的图 */
export function inkIcon(svg, html, box, key) {
  svg.innerHTML = html
  for (const e of svg.querySelectorAll('[filter]')) e.removeAttribute('filter')
  if (!html.includes('url(#') || html.includes('<text')) return svg
  svg._ink = { html, box, key }
  if (io) io.observe(svg)
  return svg
}
