// 记下每个动作开始的时刻（相对这句话开口），对照台词看动作是不是对准了字。用法：node test/animlog.mjs <id> [页=0] [秒=20] [kid=xi]
import puppeteer from 'puppeteer-core'
const [id, page = '0', secs = '20', kid = 'xi'] = process.argv.slice(2)
const b = await puppeteer.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: 'new', args: ['--autoplay-policy=no-user-gesture-required', '--mute-audio'] })
const p = await b.newPage(); await p.setViewport({ width: 915, height: 412, isMobile: true, hasTouch: true })
p.on('pageerror', e => console.log('pageerror', e.message))
const sleep = ms => new Promise(r => setTimeout(r, ms))
await p.goto('http://localhost:' + (process.env.PORT || 5180) + '/', { waitUntil: 'networkidle0' }); await sleep(400)
await p.evaluate(() => window.__xileDebug.noLimit())
await p.click(kid === 'le' ? '.kid:nth-child(2)' : '.kid:nth-child(1)'); await p.waitForSelector('.town'); await sleep(500)
await p.evaluate(() => document.querySelector('.surprise button')?.click())
await p.evaluate(id => window.__xileDebug.item(id), id); await sleep(800)
for (let k = 0; k < +page; k++) { await p.evaluate(() => document.querySelector('#app > .item:last-child .arrow.next')?.click()); await sleep(300) }
await p.evaluate(() => { window.__xileAnimLog = [] })
await sleep(+secs * 1000)
const log = await p.evaluate(() => window.__xileAnimLog)
let t0 = 0
for (const [t, a, b2] of log) { if (a === 'LINE') { t0 = t; console.log('\n' + b2) } else console.log(`   +${t - t0}ms  ${a} ${b2}`) }
await b.close()
