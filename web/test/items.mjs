// 逐个打开每个知识点，依次点每一步，记录报错并给每一步截图。
// 用法：node test/items.mjs [kid=xi|le] [只测的id...]
import puppeteer from 'puppeteer-core'
import fs from 'node:fs'
const OUT = process.env.OUT || '/tmp/xile-items'  // 两个孩子同时跑时各用各的目录
fs.rmSync(OUT, { recursive: true, force: true }); fs.mkdirSync(OUT, { recursive: true })
const kidArg = process.argv[2] || 'xi'
const only = process.argv.slice(3)
const browser = await puppeteer.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: 'new',
  args: ['--autoplay-policy=no-user-gesture-required', '--mute-audio'] })
const page = await browser.newPage()
await page.setViewport({ width: 915, height: 412, deviceScaleFactor: 1, isMobile: true, hasTouch: true })
let errors = []
page.on('console', m => { if (m.type() === 'error' || m.type() === 'warning') errors.push(m.text()) })
page.on('pageerror', e => errors.push('pageerror: ' + e.message))
page.on('requestfailed', r => errors.push('failed: ' + r.url()))
page.on('response', r => { if (r.status() >= 400) errors.push(r.status() + ' ' + r.url()) })
const sleep = ms => new Promise(r => setTimeout(r, ms))
const PORT = process.env.PORT || 5179
await page.goto('http://localhost:' + PORT + '/', { waitUntil: 'networkidle0' })
await page.evaluate(() => indexedDB.deleteDatabase('xile-town'))
await page.reload({ waitUntil: 'networkidle0' }); await sleep(600)
await page.evaluate(() => window.__xileDebug.noLimit())
if (process.env.STYLE) await page.evaluate(st => window.__xileDebug.style(st), process.env.STYLE)
if (process.env.BAND) await page.evaluate((k, b) => window.__xileDebug.band(k, b), kidArg, process.env.BAND)
await page.click(kidArg === 'le' ? '.kid:nth-child(2)' : '.kid:nth-child(1)'); await page.waitForSelector('.town', { timeout: 20000 }); await sleep(800)
await page.evaluate(() => document.querySelector('.surprise button')?.click())
const index = JSON.parse(fs.readFileSync('public/content/index.json', 'utf8')).items
const report = []
for (const it of index) {
  if (only.length && !only.includes(it.id)) continue
  errors = []
  try {
  // 上一个知识点"返回"时可能退过头，回到了选孩子的页面：重新选一下孩子
  if (!(await page.$('.town'))) {
    await page.click(kidArg === 'le' ? '.kid:nth-child(2)' : '.kid:nth-child(1)'); await page.waitForSelector('.town', { timeout: 20000 }); await sleep(800)
    await page.evaluate(() => document.querySelector('.surprise button')?.click())
  }
  await page.evaluate(id => window.__xileDebug.item(id), it.id)
  await sleep(1500)
  const n = await page.$$eval('#app > .item:last-child .step', x => x.length)
  for (let k = 0; k < n; k++) {
    await page.evaluate(k => document.querySelectorAll('#app > .item:last-child .step')[k].click(), k)
    await sleep(k === 0 ? 1800 : 1500)
    await page.screenshot({ path: `${OUT}/${it.id}-${k}.png` })
    // 字有没有溢出格子（选项卡、题目、翻牌、排序格）
    const over = await page.evaluate(() => [...document.querySelectorAll('#app > .item:last-child :is(.opt .big, .opt .lbl, .q, .card3d .b, .slot .big)')].filter(e => {
      if (!e.offsetParent && e.getClientRects().length === 0) return false
      const box = e.closest('.opt, .card3d, .slot, .q') || e, r = e.getBoundingClientRect(), b = box.getBoundingClientRect()
      return e.scrollWidth > e.clientWidth + 2 || e.scrollHeight > e.clientHeight + 2 || r.right > b.right + 2 || r.left < b.left - 2 || r.bottom > b.bottom + 2
    }).map(e => e.textContent.slice(0, 12)))
    if (over.length) errors.push('文字溢出: ' + over.join('/'))
    // 玩一玩如果有多个，点"下一步"看看后面的
    if (k === 1) {
      for (let j = 0; j < 3; j++) {
        const shown = await page.evaluate(() => { const b = document.querySelector('.nextstep'); if (b && b.classList.contains('show')) { b.click(); return true } return false })
        if (!shown) break
      }
    }
  }
  report.push(`${it.id}: ${n} 步, ${errors.length ? '报错 ' + [...new Set(errors)].filter(e => !/audio\/v\//.test(e)).slice(0, 4).join(' | ') || 'OK（缺配音）' : 'OK'}`)
  console.log(`[${report.length}] ${report[report.length - 1]}`)
  } catch (e) { report.push(`${it.id}: 测试出错 ${e.message.split('\n')[0]} | ${errors.slice(0, 3).join(' | ')}`); console.log(`[${report.length}] ${report[report.length - 1]}`) }
  await page.evaluate(() => { for (let i = 0; i < 5 && document.querySelector('#app > .item:not(.leaving)'); i++) { document.querySelectorAll('#app > .item').forEach(e => e.classList.contains('leaving') || null); if (!window.__xileBack()) break } })
  await sleep(400)
}
console.log('===== 汇总 =====\n' + report.join('\n'))
await browser.close()
