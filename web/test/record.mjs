// 录一段知识点"听故事"的画面（给家长看改前改后）：像孩子一样点进去，录 secs 秒，页读完就翻下一页。
// 用法：node test/record.mjs <网址> <知识点id> <输出目录> [秒=24] [kid=xi]
// 输出：目录里一串 jpg + frames.json（每张的时刻）+ plays.json（每句配音开始的时刻和文件）
import puppeteer from 'puppeteer-core'
import fs from 'node:fs'
const [base, id, out, secs = '24', kid = 'xi'] = process.argv.slice(2)
fs.rmSync(out, { recursive: true, force: true }); fs.mkdirSync(out, { recursive: true })
const index = JSON.parse(fs.readFileSync(new URL('../public/content/index.json', import.meta.url))).items
const it = index.find(x => x.id === id)
const b = await puppeteer.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: 'new', args: ['--autoplay-policy=no-user-gesture-required', '--mute-audio'] })
const p = await b.newPage(); await p.setViewport({ width: 915, height: 412, deviceScaleFactor: 1, isMobile: true, hasTouch: true })
await p.evaluateOnNewDocument(() => {
  window.__plays = []
  const orig = HTMLMediaElement.prototype.play
  // 记"真正开始出声"的时刻和当时的文件。注意：刚换 src 时 currentSrc 还是上一句的文件，要用 src
  HTMLMediaElement.prototype.play = function () {
    const el = this
    if (!el.__rec) { el.__rec = 1; el.addEventListener('playing', () => window.__plays.push([Date.now(), el.src])) }
    return orig.call(this)
  }
})
const sleep = ms => new Promise(r => setTimeout(r, ms))
await p.goto(base, { waitUntil: 'networkidle0' }); await sleep(600)
await p.click(kid === 'le' ? '.kid:nth-child(2)' : '.kid:nth-child(1)'); await p.waitForSelector('.town'); await sleep(900)
await p.evaluate(() => document.querySelector('.surprise button')?.click()); await sleep(300)
await p.evaluate(m => document.querySelector(`.place[data-key="${m}"]`).dispatchEvent(new MouseEvent('click', { bubbles: true })), it.module)
await p.waitForSelector('.card'); await sleep(500)
const cdp = await p.createCDPSession()
const frames = []
cdp.on('Page.screencastFrame', async f => {
  const n = frames.length
  fs.writeFileSync(`${out}/f${String(n).padStart(5, '0')}.jpg`, Buffer.from(f.data, 'base64'))
  frames.push(f.metadata.timestamp * 1000)
  cdp.send('Page.screencastFrameAck', { sessionId: f.sessionId }).catch(() => {})
})
await p.evaluate(() => { window.__plays = [] })
const t0 = Date.now()
await cdp.send('Page.startScreencast', { format: 'jpeg', quality: 85, everyNthFrame: 1 })
await p.evaluate(title => { const c = [...document.querySelectorAll('.card')].find(c => c.querySelector('.t')?.textContent.replace(/\s/g, '') === title); c.click() }, it.title)
while (Date.now() - t0 < +secs * 1000) {
  await sleep(250)
  await p.evaluate(() => { const n = document.querySelector('#app > .item:last-child .arrow.next.ready'); if (n) n.click() })
}
await cdp.send('Page.stopScreencast')
const plays = await p.evaluate(() => window.__plays)
fs.writeFileSync(`${out}/frames.json`, JSON.stringify({ t0, frames, plays }))
await b.close()
console.log(id, frames.length, 'frames', plays.length, 'voice')
