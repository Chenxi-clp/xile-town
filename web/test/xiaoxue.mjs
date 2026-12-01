// 看小雪故事第 1–3 页台词播完后画面（检查动作和字幕）
import puppeteer from 'puppeteer-core'
const b = await puppeteer.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: 'new', args: ['--autoplay-policy=no-user-gesture-required', '--mute-audio'] })
const p = await b.newPage(); await p.setViewport({ width: 915, height: 412, isMobile: true, hasTouch: true })
const sleep = ms => new Promise(r => setTimeout(r, ms))
p.on('pageerror', e => console.log('ERR', e.message))
await p.goto('http://localhost:5179/', { waitUntil: 'networkidle0' })
await p.evaluate(() => indexedDB.deleteDatabase('xile-town')); await p.reload({ waitUntil: 'networkidle0' }); await sleep(800)
await p.screenshot({ path: '/tmp/v-pick.png' })
await p.click('.kid:nth-child(1)'); await p.waitForSelector('.town', { timeout: 20000 }); await sleep(1500)
await p.screenshot({ path: '/tmp/v-town.png' })
await p.click('.bandbtn'); await sleep(800); await p.screenshot({ path: '/tmp/v-band.png' })
await p.evaluate(() => document.querySelector('.overlay')?.remove())
await p.evaluate(() => window.__xileDebug.item('jieqi-xiaoxue')); await sleep(13000)
await p.screenshot({ path: '/tmp/v-p1.png' })
for (const k of [2, 3]) { await p.evaluate(() => document.querySelector('.arrow.next').click()); await sleep(16000); await p.screenshot({ path: `/tmp/v-p${k}.png` }) }
await p.evaluate(() => [...document.querySelectorAll('.piece')].find(g => g.dataset.id === 'tt')?.dispatchEvent(new MouseEvent('click', { bubbles: true })))
await b.close()
