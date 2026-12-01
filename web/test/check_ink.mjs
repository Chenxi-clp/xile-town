// 检查国风零件（PI）的 SVG 有没有写坏：每个零件、常用参数都画一遍，用 XML 解析器解析。用法：node test/check_ink.mjs （要先开着 5179 开发服务器）
import puppeteer from 'puppeteer-core'
const b = await puppeteer.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: 'new' })
const p = await b.newPage()
await p.goto('http://localhost:' + (process.env.PORT || 5179) + '/ink-gallery.html?only=none'); await new Promise(r => setTimeout(r, 800))
const res = await p.evaluate(async () => {
  await import('/src/art/ink/scene.js'); const { PI } = await import('/src/art/ink/parts.js')
  const argsets = { tree: [undefined, 'spring', 'summer', 'autumn', 'winter'], seedling: [0, 1, 2, 3], house: [undefined, true], pine: [undefined, true], bamboo: [undefined, true], rice: [undefined, true], cake: [1, 2, 3], couplet: [undefined, 'single'], horse: [undefined, '#fff'], thatchhut: [undefined, false], chrysanthemum: [undefined, '#fff'], leaf: [undefined, '#e8763a'], snowflake: [undefined, '#fff'] }
  const bad = []
  for (const k of Object.keys(PI)) for (const a of (argsets[k] || [undefined])) {
    let s; try { s = PI[k](a) } catch (e) { bad.push(k + ': 出错 ' + e.message); continue }
    if (typeof s !== 'string' || !s.trim()) { bad.push(k + ': 空的'); continue }
    const doc = new DOMParser().parseFromString('<svg xmlns="http://www.w3.org/2000/svg">' + s.replace(/ data-anim(?=[ >\/])/g, ' data-anim=""') + '</svg>', 'image/svg+xml')
    const err = doc.querySelector('parsererror'); if (err) bad.push(k + '(' + a + '): XML ' + err.textContent.slice(0, 90).replace(/\n/g, ' '))
    for (const d of [...s.matchAll(/ d="([^"]*)"/g)].map(x => x[1])) if (/[^MmLlHhVvCcSsQqTtAaZz0-9eE\s,.\-+]/.test(d)) { bad.push(k + '(' + a + '): 路径里有怪字符 ' + d.slice(0, 40)); break }
    if (/NaN|undefined/.test(s)) bad.push(k + '(' + a + '): 有 NaN/undefined')
  }
  return [Object.keys(PI).length, bad]
})
console.log(res[0], '个国风零件'); console.log(res[1].join('\n') || '全部 OK'); await b.close()
