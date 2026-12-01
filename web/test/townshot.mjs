// 首页截图：node test/townshot.mjs <输出.png> [kid=xi] [style]
import puppeteer from 'puppeteer-core'
const [out = '/tmp/town.png', kid = 'xi', style = ''] = process.argv.slice(2)
const b = await puppeteer.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: 'new', args: ['--mute-audio'] })
const p = await b.newPage(); await p.setViewport({ width: 915, height: 412, deviceScaleFactor: 2, isMobile: true, hasTouch: true })
p.on('pageerror', e => console.log('pageerror', e.message))
const sleep = ms => new Promise(r => setTimeout(r, ms))
await p.goto('http://localhost:' + (process.env.PORT || 5179) + '/', { waitUntil: 'networkidle0' }); await sleep(500)
if (style) await p.evaluate(st => window.__xileDebug.style(st), style)
await p.click(kid === 'le' ? '.kid:nth-child(2)' : kid === 'both' ? '.pick .big-btn, .pick button:last-child' : '.kid:nth-child(1)'); await p.waitForSelector('.town'); await sleep(900)
await p.evaluate(() => document.querySelector('.surprise button')?.click()); await sleep(400)
await p.screenshot({ path: out }); await b.close()
