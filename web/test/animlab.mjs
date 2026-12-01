// 连拍动作：node test/animlab.mjs <id> <页> <第几句|next> <输出前缀> [张数=10] [间隔ms=150] [art=ink|simple]
import puppeteer from 'puppeteer-core'
const [id, page, line, out, n = '10', gap = '150', art = 'ink'] = process.argv.slice(2)
const b = await puppeteer.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: 'new' })
const p = await b.newPage(); await p.setViewport({ width: 915, height: 412, deviceScaleFactor: 1 })
p.on('pageerror', e => console.log('pageerror', e.message))
await p.goto(`http://localhost:${process.env.PORT || 5180}/anim-lab.html?item=${id}&page=${page}&line=${line === 'next' ? 99 : line}&art=${art}`, { waitUntil: 'networkidle0' })
await p.waitForFunction('window.ready'); await new Promise(r => setTimeout(r, 300))
await p.evaluate(l => l === 'next' ? window.go2() : window.go(), line)
for (let k = 0; k < +n; k++) { await p.screenshot({ path: `${out}-${String(k).padStart(2, '0')}.png` }); await new Promise(r => setTimeout(r, +gap)) }
await b.close()
