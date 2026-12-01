// 用电脑上的 Chrome 模拟横屏手机，走一遍主要页面并截图。
// 用法：先 npx vite --port 5179 &，再 node test/ui.mjs [步骤名...]
import puppeteer from 'puppeteer-core'
import fs from 'node:fs'

const OUT = '/tmp/xile-shots'
fs.mkdirSync(OUT, { recursive: true })
const browser = await puppeteer.launch({
  executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  headless: 'new', args: ['--autoplay-policy=no-user-gesture-required', '--mute-audio'],
})
const page = await browser.newPage()
await page.setViewport({ width: 915, height: 412, deviceScaleFactor: 1, isMobile: true, hasTouch: true, isLandscape: true })
const errors = []
page.on('console', m => { if (m.type() === 'error' || m.type() === 'warning') errors.push(m.type() + ': ' + m.text()) })
page.on('pageerror', e => errors.push('pageerror: ' + e.message))
const sleep = ms => new Promise(r => setTimeout(r, ms))
const shot = async name => { await page.screenshot({ path: `${OUT}/${name}.png` }); console.log('shot', name) }
const click = async (sel, i = 0) => { const els = await page.$$(sel); if (!els[i]) throw new Error('找不到 ' + sel); await els[i].click() }
const clickText = async (text) => { const ok = await page.evaluate(t => { const el = [...document.querySelectorAll('button, .place, .card, .opt')].find(e => e.textContent.includes(t) && e.offsetParent !== null || e.getAttribute?.('data-key') === t); if (el) { el.dispatchEvent(new MouseEvent('click', { bubbles: true })); return true } return false }, text); if (!ok) throw new Error('找不到文字 ' + text) }

const steps = process.argv.slice(2)
const want = s => !steps.length || steps.includes(s)
await page.goto('http://localhost:5179/', { waitUntil: 'networkidle0' })
await page.evaluate(() => indexedDB.deleteDatabase('xile-town'))
await page.reload({ waitUntil: 'networkidle0' })
await sleep(800)
if (want('pick')) await shot('01-pick')
await click('.kid', 0)  // 大宝
await sleep(2500)
if (want('town')) { await shot('02-town'); await page.evaluate(() => document.querySelector('.map').scrollLeft = 2000); await sleep(300); await shot('03-town-right'); await page.evaluate(() => document.querySelector('.map').scrollLeft = 0) }
await page.evaluate(() => document.querySelector('.place[data-key="jieqi"]').dispatchEvent(new MouseEvent('click', { bubbles: true })))
await sleep(1200)
if (want('place')) await shot('04-place-jieqi')
await click('.card', 0)
await sleep(2500)
if (want('story')) await shot('05-story-p1')
for (let i = 0; i < 6 && want('story'); i++) {
  await page.evaluate(() => document.querySelector('.arrow.next')?.click())
  await sleep(1800)
  await shot(`06-story-p${i + 2}`)
}
fs.writeFileSync(`${OUT}/errors.txt`, errors.join('\n'))
console.log('errors:', errors.length ? errors.slice(0, 20).join('\n') : 'none')
await browser.close()
