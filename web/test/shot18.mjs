// 截图：node test/shot18.mjs 输出.png "t18查询串1" ["查询串2" ...]   每个截一张 输出-0.png、输出-1.png…
// 环境变量：PORT（默认 5192）、WAIT（打开后等多少毫秒，默认 2500）、JS（截图前在页面里执行的代码，比如模拟点击）
import puppeteer from 'puppeteer-core'
const [out, ...qs] = process.argv.slice(2)
const b = await puppeteer.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: 'new', args: ['--autoplay-policy=no-user-gesture-required', '--mute-audio'] })
const pg = await b.newPage()
await pg.setViewport({ width: 1200, height: 556, deviceScaleFactor: 1, hasTouch: true })
const errs = []
pg.on('pageerror', e => errs.push(e.message)); pg.on('console', m => { if (m.type() === 'error') errs.push(m.text().slice(0, 160)) })
let i = 0
for (const q of qs) {
  await pg.goto(`http://localhost:${process.env.PORT || 5192}/test/t18.html?` + q, { waitUntil: 'networkidle0' }).catch(() => {})
  await new Promise(r => setTimeout(r, +(process.env.WAIT || 2500)))
  if (process.env.JS) { await pg.evaluate(process.env.JS).catch(e => errs.push('JS: ' + e.message)); await new Promise(r => setTimeout(r, 1200)) }
  await pg.screenshot({ path: out.replace('.png', `-${i++}.png`) })
}
console.log(errs.filter(e => !/404|Failed to load resource/.test(e)).slice(0, 12).join('\n') || 'no errors')
await b.close()
