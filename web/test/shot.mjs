import puppeteer from 'puppeteer-core'
const [url, out, w = 915, h = 412] = process.argv.slice(2)
const b = await puppeteer.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: 'new' })
const p = await b.newPage(); await p.setViewport({ width: +w, height: +h })
await p.goto(url, { waitUntil: 'networkidle0' }); await new Promise(r => setTimeout(r, 500))
await p.screenshot({ path: out, fullPage: true }); await b.close()
