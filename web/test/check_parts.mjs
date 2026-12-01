import puppeteer from '~/Desktop/idea/国学启蒙App/web/node_modules/puppeteer-core/lib/esm/puppeteer/puppeteer-core.js'
const b = await puppeteer.launch({executablePath:'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless:'new'})
const p = await b.newPage()
await p.goto('http://localhost:5182/gallery.html?only=none'); await new Promise(r=>setTimeout(r,600))
const res = await p.evaluate(async()=>{const m=await import('/src/art/scenery.js'); const bad=[]
 const argsets={horse:[undefined,'#fff'],deer:[undefined,'#fff'],snake:[undefined,'feet'],rooster:[undefined,'oneleg','#a8763e oneleg'],dragon:[undefined,'pearl'],couplet:[undefined,'single'],polygon:[undefined,12],orangehalf:[undefined,'dry'],thatchhut:[undefined,false],student:[undefined,'#c4402f'],monk:[undefined,'#c4402f'],man:[undefined,'#c4402f'],woman:[undefined,'#c4402f'],oldman:[undefined,'#c4402f'],oldwoman:[undefined,'#c4402f'],personlying:[undefined,'#c4402f'],rider:[undefined,'#c4402f'],bud:[undefined,'#fff'],house:[undefined,true],pine:[undefined,true],bamboo:[undefined,true],tree:[undefined,'spring','summer','autumn','winter'],bear:[undefined,true,false],wheat:[undefined,true],rice:[undefined,true],seedling:[0,1,2,3],cake:[1,2,3]}
 for(const k of Object.keys(m.P)){ for(const a of (argsets[k]||[undefined])){ let s; try{ s=m.P[k](a) }catch(e){ bad.push(k+': throws '+e.message); continue }
  if(typeof s!=='string'){bad.push(k+': not string');continue}
  if(/d="[^"]*</.test(s)||/="[^"]*"[a-zA-Z]/.test(s)&&false) bad.push(k+'('+a+'): unclosed d attr');
  const doc=new DOMParser().parseFromString('<svg xmlns="http://www.w3.org/2000/svg">'+s.replace(/ data-anim(?=[ >\/])/g,' data-anim=""')+'</svg>','image/svg+xml'); const err=doc.querySelector('parsererror'); if(err) bad.push(k+'('+a+'): xml '+err.textContent.slice(0,80).replace(/\n/g,' '))
  const att=[...s.matchAll(/ d="([^"]*)"/g)].map(x=>x[1]); for(const d of att){ if(/[^MmLlHhVvCcSsQqTtAaZz0-9eE\s,.\-+]/.test(d)) {bad.push(k+'('+a+'): odd d: '+d.slice(0,40)); break} }
 }} return [Object.keys(m.P).length,bad]})
console.log(res[0],'parts'); console.log(res[1].join('\n')||'ALL OK'); await b.close()
