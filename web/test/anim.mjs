// 动画自查：打开某个知识点"听"的第 page 页，按时间连拍几张，看动作是不是跟着字、翻页衔接顺不顺。
// 用法：node test/anim.mjs <id> <输出前缀> [张数=8] [间隔ms=400] [kid=xi] [style] [翻到第几页=0]
import puppeteer from 'puppeteer-core'
const [id, out = '/tmp/anim', n = '8', gap = '400', kid = 'xi', style = '', page = '0'] = process.argv.slice(2)
const b = await puppeteer.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: 'new', args: ['--autoplay-policy=no-user-gesture-required', '--mute-audio'] })
const p = await b.newPage(); await p.setViewport({ width: 915, height: 412, deviceScaleFactor: 1, isMobile: true, hasTouch: true })
p.on('pageerror', e => console.log('pageerror', e.message))
p.on('console', m => { if (m.type() === 'error') console.log('console', m.text()) })
const sleep = ms => new Promise(r => setTimeout(r, ms))
await p.goto('http://localhost:' + (process.env.PORT || 5180) + '/', { waitUntil: 'networkidle0' }); await sleep(400)
await p.evaluate(() => window.__xileDebug.noLimit())
if (style) await p.evaluate(st => window.__xileDebug.style(st), style)
await p.click(kid === 'le' ? '.kid:nth-child(2)' : '.kid:nth-child(1)'); await p.waitForSelector('.town'); await sleep(500)
await p.evaluate(() => document.querySelector('.surprise button')?.click())
await p.evaluate(id => window.__xileDebug.item(id), id); await sleep(1200)
for (let k = 0; k < +page; k++) { await p.evaluate(() => document.querySelector('#app > .item:last-child .arrow.next')?.click()); await sleep(k === +page - 1 ? 0 : 400) }
for (let k = 0; k < +n; k++) { await p.screenshot({ path: `${out}-${String(k).padStart(2, '0')}.png` }); await sleep(+gap) }
await b.close()
