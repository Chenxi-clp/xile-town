// node shotapp.mjs out.png kid band style "js1" "js2" ... 每段 js 执行后截一张
import puppeteer from 'puppeteer-core'
const [out, kid, band, style, ...steps] = process.argv.slice(2)
const sleep = ms => new Promise(r => setTimeout(r, ms))
const b = await puppeteer.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: 'new', args: ['--autoplay-policy=no-user-gesture-required', '--mute-audio'] })
const p = await b.newPage(); await p.setViewport({ width: 1200, height: 556 })
const errs = []; p.on('pageerror', e => errs.push(e.message))
await p.goto('http://localhost:' + (process.env.PORT || 5191) + '/', { waitUntil: 'networkidle0' }); await sleep(500)
await p.evaluate(async (k, bd, st) => { await window.__xileDebug.noLimit(); if (bd) await window.__xileDebug.band(k, bd); if (st) await window.__xileDebug.style(st) }, kid, band, style)
await p.click(kid === 'le' ? '.kid:nth-child(2)' : '.kid:nth-child(1)'); await p.waitForSelector('.town'); await sleep(600)
await p.evaluate(() => document.querySelector('.surprise button')?.click())
let i = 0
for (const js of steps) { await p.evaluate(js); await sleep(+(process.env.WAIT || 2500)); await p.screenshot({ path: out.replace('.png', `-${i++}.png`) }) }
console.log(errs.join('\n') || 'no errors'); await b.close()
