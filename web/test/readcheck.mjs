// 跟读页排版检查（不等读完）：每个有跟读的知识点打开"玩"，量诗有没有出界、挡按钮、字太小。
// 用法：node test/readcheck.mjs <宽> <高> <band> <id...>   （PORT 默认 5180）
import puppeteer from 'puppeteer-core'
const [w, hgt, band, ...ids] = process.argv.slice(2)
const b = await puppeteer.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: 'new', args: ['--mute-audio', '--autoplay-policy=no-user-gesture-required'] })
const p = await b.newPage(); await p.setViewport({ width: +w, height: +hgt, isMobile: true, hasTouch: true })
const sleep = ms => new Promise(r => setTimeout(r, ms))
await p.goto('http://localhost:' + (process.env.PORT || 5180) + '/', { waitUntil: 'networkidle0' }); await sleep(400)
await p.evaluate(() => window.__xileDebug.noLimit())
await p.evaluate(bd => window.__xileDebug.band('xi', bd), band)
await p.click('.kid:nth-child(1)'); await p.waitForSelector('.town'); await sleep(400)
await p.evaluate(() => document.querySelector('.surprise button')?.click())
const bad = []; let n = 0
for (const id of ids) {
  await p.evaluate(id => window.__xileDebug.item(id), id); await sleep(700)
  await p.evaluate(() => { const s = [...document.querySelectorAll('#app > .item:last-child .step')]; s[s.findIndex(x => x.textContent === '玩')]?.click() })
  // 玩一玩有好几个时，跟读不一定是第一个：往后翻找
  let r = null
  for (let k = 0; k < 4 && !r; k++) {
    await sleep(900)
    r = await p.evaluate(() => {
      const poem = document.querySelector('#app > .item:last-child .read .poem.ready'); if (!poem) return null
      const R = e => e.getBoundingClientRect(), st = R(document.querySelector('.read .pstage')), bar = R(document.querySelector('.read .bar'))
      const back = R(document.querySelector('.backbtn')), rem = parseFloat(getComputedStyle(document.documentElement).fontSize)
      const lines = [...poem.querySelectorAll('.page.on .say')].map(R)
      const box = lines.reduce((a, l) => ({ l: Math.min(a.l, l.left), r: Math.max(a.r, l.right), t: Math.min(a.t, l.top), b: Math.max(a.b, l.bottom) }), { l: 1e9, r: -1e9, t: 1e9, b: -1e9 })
      const pagers = [...document.querySelectorAll('.read .pager:not(.off)')].filter(x => x.style.display !== 'none').map(R)
      const hit = q => q.right > box.l && q.left < box.r && q.bottom > box.t && q.top < box.b
      return { f: parseFloat(poem.style.fontSize), pages: poem.querySelectorAll('.page').length, cols: poem.querySelectorAll('.page.on .col').length,
        out: box.t < st.top - 2 || box.b > bar.top + 2 || box.l < 0 || box.r > innerWidth, back: hit(back), pager: pagers.some(hit), small: parseFloat(poem.style.fontSize) < 2.05 }
    })
    if (!r) await p.evaluate(() => { const b = document.querySelector('#app > .item:last-child .nextstep'); b && b.click() })
  }
  n++
  if (!r) continue
  if (r.out || r.back || r.pager || r.small) bad.push(`${id}: ${JSON.stringify(r)}`)
  process.stdout.write(`${id} f=${r.f} p=${r.pages} c=${r.cols}${r.out || r.back || r.pager || r.small ? ' ✗' : ''}\n`)
  await p.evaluate(() => window.__xileBack())
}
console.log(`===== ${w}x${hgt} ${band}：查了 ${n} 个，有问题 ${bad.length} 个\n` + bad.join('\n'))
await b.close()
