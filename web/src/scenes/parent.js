// 家长区：孩子资料、记录、习俗、同步、备份。长按小锁 3 秒才能进来。
import { h, s, toast, ymd } from '../core/dom.js'
import { STYLES, styleOf } from '../art/style.js'
import { S, getSetting, setSetting, saveBlob, blobURL, allLive, eventsOf, secondsOn, getMeta, setMeta, dbAll, mergeEvents, mergeSettings, dbPut, stampsOf, teachOf, log } from '../core/store.js'
import { say } from '../core/audio.js'
import { profile, limits, lifeEdOn, showPinyin, KID_IDS, DEFAULT_LIMITS } from '../core/kids.js'
import { BANDS, bandOf, ageOf, nextBirthday, setTodayOverride, today } from '../core/calendar.js'
import { allItems } from '../core/content.js'
import { native, hasNative, blobToB64, b64ToBytes, textToB64 } from '../core/native.js'
import { getAccount, setAccount, testAccount, syncNow, syncStatus, onSyncStatus, exportCode, importCode } from '../core/sync.js'
import { pauseTimer } from '../core/timer.js'
import { back } from '../core/router.js'

const css = `
.parent-screen { background: #f7f1e3; }
.parent-screen .wrap { flex: 1; display: flex; min-height: 0; }
.parent-screen nav { width: 15rem; padding: 1rem; display: flex; flex-direction: column; gap: .6rem; border-right: 1px solid #e2d3b0; }
.parent-screen nav button { text-align: left; padding: .8rem 1.2rem; border-radius: .8rem; font-size: 1.6rem; }
.parent-screen nav button.on { background: var(--blue); color: #fff; }
.parent-screen .pane { flex: 1; overflow-y: auto; padding: 1.2rem 2.4rem 3rem; user-select: text; -webkit-user-select: text; }
.parent-screen .kids2 { display: grid; grid-template-columns: 1fr 1fr; gap: 1.6rem; }
.parent-screen .row { display: flex; gap: 1rem; align-items: center; flex-wrap: wrap; }
.parent-screen .photo { width: 7rem; height: 7rem; border-radius: 50%; object-fit: cover; background: #eee; }
.parent-screen .tl { display: flex; flex-direction: column; gap: .3rem; font-size: 1.4rem; }
.parent-screen .tl .day { font-weight: 600; margin-top: 1rem; }
.parent-screen .steps-help li { margin: .5rem 0; line-height: 1.6; }
.parent-screen .lxrow { display: flex; align-items: center; gap: 1rem; padding: .5rem 0; border-bottom: 1px solid #e8dcc0; flex-wrap: wrap; }
.parent-screen .lxrow .nm { width: 16rem; font-size: 1.5rem; }
.parent-screen .lxb { padding: .5rem 1rem; border-radius: .8rem; background: #fff; border: 1px solid #d8c49a; font-size: 1.4rem; }
.parent-screen .lxb.on { background: var(--red); color: #fff; border-color: var(--red); }
.parent-screen .lxk button { padding: .5rem 1.4rem; border-radius: 1rem; font-size: 1.5rem; background: #fff; border: 1px solid #d8c49a; margin-right: .6rem; }
.parent-screen .lxk button.on { background: var(--blue); color: #fff; }
.parent-screen code { background: #fff; padding: .1rem .4rem; border-radius: .3rem; }
`
document.head.append(Object.assign(document.createElement('style'), { textContent: css }))

const TYPE_TEXT = { open: '打开了', stamp: '盖了印章', record: '录了跟读', art: '画了一幅画', char: '认识了字', daily: '打卡', hello: '来玩了' }

export function parentScreen() {
  pauseTimer(true)
  const el = h('div', { class: 'parent-screen parent' })
  const pane = h('div', { class: 'pane' })
  const nav = h('nav')
  const TABS = [['kids', '孩子'], ['log', '记录'], ['tree', '联系树'], ['custom', '我们家的习俗'], ['sync', '多台手机同步'], ['backup', '备份和恢复'], ['about', '关于 / 测试']]
  for (const [k, label] of TABS) {
    const b = h('button', {}, label)
    b.addEventListener('click', () => { nav.querySelectorAll('button').forEach(x => x.classList.toggle('on', x === b)); show(k) })
    nav.append(b)
  }
  el.append(h('div', { class: 'topbar' },
    h('button', { class: 'round-btn', onClick: () => back(), 'aria-label': '返回' }, s('svg', { viewBox: '0 0 24 24', html: '<path d="M15 5l-7 7 7 7" stroke="#6d5f4e" stroke-width="3" fill="none" stroke-linecap="round"/>' })),
    h('h2', '家长区'), h('div', { class: 'spacer' })), h('div', { class: 'wrap' }, nav, pane))
  const PANES = { kids: kidsPane, log: logPane, tree: treePane, custom: customPane, sync: syncPane, backup: backupPane, about: aboutPane }
  function show(k) { pane.innerHTML = ''; PANES[k](pane) }
  nav.firstChild.classList.add('on'); show('kids')
  return { el, destroy: () => pauseTimer(false), onHide: () => pauseTimer(false), onShow: () => pauseTimer(true) }
}

// ---------------- 孩子 ----------------
function kidsPane(pane) {
  const grid = h('div', { class: 'kids2' })
  for (const k of KID_IDS) grid.append(kidCard(k))
  const sw = h('input', { type: 'checkbox' }); sw.checked = getSetting('styleSwitch', true)
  sw.addEventListener('change', () => setSetting('styleSwitch', sw.checked))
  const both = h('select', {}, ...Object.entries(STYLES).map(([v, n]) => h('option', { value: v }, n))); both.value = styleOf('both')
  both.addEventListener('change', () => setSetting('artStyle.both', both.value))
  pane.append(h('h3', '孩子的资料'), grid,
    h('div', { class: 'card' }, h('label', '两个人一起玩时的画风', both), h('label', sw, '首页显示"换画风"小按钮（孩子可以自己换）')),
    h('p', { class: 'muted' }, '年龄档在农历生日那天自动升级；也可以在这里手动指定。生命教育内容默认：大宝打开、小宝关闭；一起玩时、讲给弟弟听时自动隐藏。'))
}

function kidCard(k) {
  const p = profile(k)
  const save = patch => setSetting('kid.' + k, { ...(getSetting('kid.' + k) || {}), ...patch })
  const img = h('img', { class: 'photo' })
  blobURL(p.photo).then(u => u && (img.src = u))
  const file = h('input', { type: 'file', accept: 'image/*', style: { display: 'none' } })
  file.addEventListener('change', async () => {
    const f = file.files[0]; if (!f) return
    const small = await shrink(f, 480)
    const id = await saveBlob(small, 'image')
    await save({ photo: id }); img.src = await blobURL(id); toast('照片换好了')
  })
  const name = h('input', { type: 'text', value: p.name, style: { width: '8rem' } })
  name.addEventListener('change', () => save({ name: name.value.trim() || p.name }))
  const y = h('input', { type: 'number', value: p.lunar.y, style: { width: '6rem' } })
  const m = h('input', { type: 'number', value: p.lunar.m, min: 1, max: 12, style: { width: '4rem' } })
  const d = h('input', { type: 'number', value: p.lunar.d, min: 1, max: 30, style: { width: '4rem' } })
  const saveBd = () => save({ lunar: { y: +y.value, m: +m.value, d: +d.value } })
  ;[y, m, d].forEach(x => x.addEventListener('change', saveBd))
  const band = h('select', {}, h('option', { value: '' }, '自动（按生日）'), ...Object.entries(BANDS).map(([v, n]) => h('option', { value: v }, n)))
  band.value = p.band || ''
  band.addEventListener('change', () => save({ band: band.value || null }))
  const lim = limits(k)
  const ses = h('input', { type: 'number', value: lim.session, min: 5, max: 60, style: { width: '5rem' } })
  const day = h('input', { type: 'number', value: lim.daily, min: 5, max: 120, style: { width: '5rem' } })
  const saveLim = () => setSetting('limits.' + k, { session: +ses.value || DEFAULT_LIMITS[k].session, daily: +day.value || DEFAULT_LIMITS[k].daily })
  ;[ses, day].forEach(x => x.addEventListener('change', saveLim))
  const life = h('input', { type: 'checkbox' }); life.checked = getSetting('lifeEd.' + k, k === 'xi')
  life.addEventListener('change', () => setSetting('lifeEd.' + k, life.checked))
  const py = h('input', { type: 'checkbox' }); py.checked = showPinyin(k)
  py.addEventListener('change', () => setSetting('pinyin.' + k, py.checked))
  const st = h('select', { style: { minWidth: '7rem' } }, ...Object.entries(STYLES).map(([v, n]) => h('option', { value: v }, n))); st.value = styleOf(k)
  st.addEventListener('change', () => setSetting('artStyle.' + k, st.value))
  const nb = nextBirthday(p)
  return h('div', { class: 'card' },
    h('div', { class: 'row' }, img, h('div', h('div', { class: 'row' }, '名字', name),
      h('button', { class: 'pbtn ghost', onClick: () => file.click() }, '换照片'), file)),
    h('p', `现在 ${ageOf(p)} 周岁 · ${BANDS[bandOf(p)]}档 · 下一个农历生日 ${nb ? ymd(nb) : ''}`),
    h('label', '农历生日', y, '年', m, '月', d, '日'),
    h('label', '年龄档', band),
    h('label', life, '显示生命教育内容（离别、想念）'),
    h('label', py, '在字上方显示拼音'),
    h('label', '画风', st))
}

async function shrink(file, max) {
  const img = await createImageBitmap(file)
  const sc = Math.min(1, max / Math.max(img.width, img.height))
  const c = Object.assign(document.createElement('canvas'), { width: img.width * sc, height: img.height * sc })
  c.getContext('2d').drawImage(img, 0, 0, c.width, c.height)
  return new Promise(r => c.toBlob(r, 'image/jpeg', .82))
}

// ---------------- 记录 ----------------
function logPane(pane) {
  const titles = Object.fromEntries(allItems().map(i => [i.id, i.title]))
  const week = []
  for (let i = 6; i >= 0; i--) { const d = new Date(today()); d.setDate(d.getDate() - i); week.push(ymd(d)) }
  const sum = h('div', { class: 'card' }, h('h3', { style: { marginTop: 0 } }, '最近 7 天'))
  for (const k of KID_IDS) {
    const mins = week.map(d => Math.round(secondsOn(k, d) / 60))
    const stamps = eventsOf(k, 'stamp').filter(e => week.includes(ymd(new Date(e.t))))
    sum.append(h('p', `${profile(k).name}：一共玩了 ${mins.reduce((a, b) => a + b, 0)} 分钟（每天 ${mins.join('、')}），学会了 ${new Set(stamps.map(e => e.item)).size} 样：${[...new Set(stamps.map(e => titles[e.item] || e.item))].join('、') || '—'}`))
  }
  // 亲子聊天提示：最近学的东西里挑一个"为什么"
  const last = eventsOf('xi', 'stamp').concat(eventsOf('le', 'stamp')).sort((a, b) => b.t - a.t)[0]
  if (last) sum.append(h('p', { class: 'muted' }, `今晚可以和宝宝聊聊：《${titles[last.item] || ''}》里讲了什么？问问 TA 最喜欢哪一段。`))
  const tl = h('div', { class: 'tl' })
  const evs = allLive().filter(e => TYPE_TEXT[e.type]).slice(-200).reverse()
  let lastDay = ''
  for (const e of evs) {
    const d = new Date(e.t), day = ymd(d)
    if (day !== lastDay) { tl.append(h('div', { class: 'day' }, day)); lastDay = day }
    const who = e.k === 'both' ? '大宝和小宝' : profile(e.k)?.name || ''
    const what = e.type === 'char' ? `${TYPE_TEXT.char}「${e.ch}」` : `${TYPE_TEXT[e.type]}${e.item ? '《' + (titles[e.item] || e.item) + '》' : ''}`
    const row = h('div', `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}  ${who} ${what}`)
    if (e.type === 'record') { const b = h('button', { class: 'pbtn ghost', style: { marginLeft: '1rem', padding: '.1rem .8rem' } }, '播放'); b.addEventListener('click', async () => { const u = await blobURL(e.blob); u ? say(u) : toast('这段录音还没同步过来') }); row.append(b) }
    tl.append(row)
  }
  if (!evs.length) tl.append(h('p', { class: 'muted' }, '还没有记录。'))
  pane.append(sum, h('h3', '时间线'), tl)
}

// ---------------- 联系树 ----------------
const TEACHERS = ['爷爷', '奶奶', '外公', '外婆', '爸爸', '妈妈', '老师']
function treePane(pane, kid = KID_IDS[0]) {
  pane.innerHTML = ''
  const items = Object.fromEntries(allItems().map(i => [i.id, i]))
  const last = {}
  for (const [id, t] of Object.entries(stampsOf(kid))) last[id] = Math.max(last[id] || 0, t)
  for (const e of eventsOf(kid, 'open')) last[e.item] = Math.max(last[e.item] || 0, e.t)
  const mine = teachOf(kid)
  for (const id of Object.keys(mine)) last[id] = last[id] || 1
  const ids = Object.keys(last).sort((a, b) => last[b] - last[a]).slice(0, 80)
  const ks = h('div', { class: 'lxk' }, ...KID_IDS.map(k => {
    const b = h('button', { class: k === kid ? 'on' : '' }, profile(k).name)
    b.addEventListener('click', () => treePane(pane, k)); return b
  }))
  pane.append(h('h3', '联系树：是谁教会了孩子'), ks)
  if (!ids.length) pane.append(h('p', { class: 'muted' }, '—'))
  for (const id of ids) {
    const row = h('div', { class: 'lxrow' }, h('div', { class: 'nm' }, items[id]?.title || id))
    const btns = TEACHERS.map(w => {
      const b = h('button', { class: ['lxb', mine[id] === w && 'on'] }, w)
      b.addEventListener('click', () => {
        const cur = mine[id] === w ? '' : w
        if (cur) mine[id] = cur; else delete mine[id]
        log('teach', { item: id, who: cur }, kid)
        btns.forEach(x => x.classList.toggle('on', x.textContent === cur))
      })
      return b
    })
    row.append(...btns); pane.append(row)
  }
}

// ---------------- 我们家的习俗 ----------------
// 家长 2026-11-26 说：饺子汤圆都吃，粽子甜咸都吃
const DEFAULT_CUSTOMS = { zongzi: '都吃', dongzhi: '都吃' }
function customPane(pane) {
  const OPTS = [
    ['zongzi', '端午粽子', ['甜粽子', '咸粽子', '都吃']],
    ['dongzhi', '冬至吃', ['汤圆', '饺子', '都吃']],
    ['nian', '过年吃', ['年糕', '冻米糖', '都吃']],
    ['qingming', '清明吃', ['清明果（艾米果）', '青团', '都吃']],
  ]
  const c = getSetting('customs', DEFAULT_CUSTOMS)
  pane.append(h('h3', '我们家的习俗'), h('p', { class: 'muted' }, '江西各地习俗不太一样。选了以后，故事里会说"我们家……"。（第一版先记下来，完整版里会用上。）'))
  for (const [k, label, vals] of OPTS) {
    const sel = h('select', {}, h('option', { value: '' }, '没选'), ...vals.map(v => h('option', { value: v }, v)))
    sel.value = c[k] || ''
    sel.addEventListener('change', () => setSetting('customs', { ...getSetting('customs', DEFAULT_CUSTOMS), [k]: sel.value }))
    pane.append(h('label', label, sel))
  }
}

// ---------------- 同步 ----------------
async function syncPane(pane) {
  const acc = await getAccount()
  const user = h('input', { type: 'text', placeholder: '坚果云账号（邮箱或手机号）', value: acc?.user || '', style: { width: '24rem' } })
  const pass = h('input', { type: 'password', placeholder: '应用密码（不是登录密码）', value: acc?.pass || '', style: { width: '24rem' } })
  const status = h('p', { class: 'muted' }, syncStatus().text)
  const off = onSyncStatus(st => { status.textContent = st.text; if (!pane.isConnected) off() })
  const test = h('button', { class: 'pbtn ghost' }, '测试连接')
  const save = h('button', { class: 'pbtn' }, '保存并同步')
  const now = h('button', { class: 'pbtn ghost' }, '马上同步')
  test.addEventListener('click', async () => { status.textContent = '正在测试……'; const r = await testAccount({ user: user.value.trim(), pass: pass.value.trim() }); status.textContent = r.text })
  save.addEventListener('click', async () => {
    const a = { user: user.value.trim(), pass: pass.value.trim() }
    if (!a.user || !a.pass) return toast('账号和应用密码都要填')
    const r = await testAccount(a); status.textContent = r.text
    if (r.ok) { await setAccount(a); toast('保存好了') }
  })
  now.addEventListener('click', () => syncNow())
  const share = h('button', { class: 'pbtn ghost' }, '发给另一台手机')
  share.addEventListener('click', async () => {
    const a = await getAccount(); if (!a) return toast('先在上面保存账号')
    await native('shareText', { text: `喜乐小镇同步设置码（在另一台手机的 喜乐小镇 → 家长区 → 多台手机同步 里粘贴）：\n${exportCode(a)}`, title: '发给另一台手机' })
  })
  const codeIn = h('textarea', { rows: 2, placeholder: '把收到的同步设置码粘贴到这里', style: { width: '100%' } })
  const useCode = h('button', { class: 'pbtn' }, '用这个设置码')
  useCode.addEventListener('click', async () => {
    const a = importCode(codeIn.value); if (!a) return toast('设置码不对，再复制一遍试试')
    user.value = a.user; pass.value = a.pass
    const r = await testAccount(a); status.textContent = r.text
    if (r.ok) { await setAccount(a); toast('这台手机也配置好了') }
  })
  pane.append(
    h('h3', '多台手机同步（坚果云）'),
    h('p', '爸爸、妈妈的手机各装一份，两个孩子的记录、设置、录音和照片会自动保持一致。数据放在你们自己的坚果云账号里。'),
    h('ol', { class: 'steps-help' },
      h('li', '用电脑或手机浏览器打开 jianguoyun.com，注册一个免费账号。'),
      h('li', '登录后点右上角账号名 → 账户信息 → 安全选项 → 第三方应用管理 → 添加应用，名字填"喜乐小镇"，点"生成密码"。这个就是"应用密码"。'),
      h('li', '在下面填上账号和应用密码，点"保存并同步"。'),
      h('li', '点"发给另一台手机"，通过微信发给自己；在另一台手机上复制那段文字，粘贴到最下面的框里。')),
    hasNative() ? null : h('p', { style: { color: 'var(--red)' } }, '（现在是在电脑浏览器里，同步只能在手机 App 里用。）'),
    h('label', '账号', user), h('label', '应用密码', pass),
    h('div', { class: 'row' }, test, save, now, share), status,
    h('h3', '第二台手机：粘贴设置码'), codeIn, useCode,
    h('p', { class: 'muted' }, '没网时照常玩，有网了自动补上。改了坚果云密码的话，要重新生成应用密码填回来。'))
}

// ---------------- 备份 ----------------
function backupPane(pane) {
  const out = h('button', { class: 'pbtn' }, '导出备份文件')
  const inp = h('button', { class: 'pbtn ghost' }, '导入备份文件（合并）')
  const st = h('p', { class: 'muted' })
  out.addEventListener('click', async () => {
    st.textContent = '正在打包……'
    const blobs = []
    for (const b of await dbAll('blobs')) blobs.push({ id: b.id, kind: b.kind, mime: b.mime, t: b.t, b64: await blobToB64(b.blob) })
    const data = { app: '喜乐小镇', v: 1, at: Date.now(), events: S.events, kv: [...S.kv.values()], blobs }
    const name = `喜乐小镇备份-${ymd(new Date())}.json`
    const r = await native('saveFile', { name, mime: 'application/json', base64: textToB64(JSON.stringify(data)) })
    st.textContent = r.saved ? `已保存：${name}` : '取消了'
  })
  inp.addEventListener('click', async () => {
    const r = await native('openFile', { mime: '*/*' })
    if (r.cancelled) return
    try {
      const data = JSON.parse(new TextDecoder().decode(b64ToBytes(r.base64)))
      if (data.app !== '喜乐小镇') throw new Error('不是喜乐小镇的备份')
      const n = await mergeEvents(data.events || [])
      await mergeSettings(data.kv || [])
      for (const b of data.blobs || []) await dbPut('blobs', { id: b.id, kind: b.kind, mime: b.mime, t: b.t, blob: new Blob([b64ToBytes(b.b64)], { type: b.mime }) })
      st.textContent = `导入好了，新增 ${n} 条记录。`
    } catch (e) { st.textContent = '导入失败：' + e.message }
  })
  pane.append(h('h3', '备份和恢复'),
    h('p', '把记录、设置、录音和照片导出成一个文件，换手机时再导入。导入是"合并"，不会覆盖已有的记录，所以也能当作手动同步用。'),
    h('div', { class: 'row' }, out, inp), st)
}

// ---------------- 关于 / 测试 ----------------
async function aboutPane(pane) {
  const info = hasNative() ? await native('deviceInfo') : { versionName: 'dev' }
  const dbg = h('input', { type: 'date', value: (await getMeta('debugDate')) || '' })
  const apply = h('button', { class: 'pbtn ghost' }, '用这个日期')
  const clear = h('button', { class: 'pbtn ghost' }, '恢复今天')
  apply.addEventListener('click', async () => { await setMeta('debugDate', dbg.value); setTodayOverride(dbg.value); toast('已切换，回到选人页面看效果') })
  clear.addEventListener('click', async () => { await setMeta('debugDate', ''); setTodayOverride(null); dbg.value = ''; toast('恢复成今天了') })
  pane.append(h('h3', '关于'), h('p', `喜乐小镇 ${info.versionName || ''} · 这台手机编号 ${S.device}`),
    h('p', { class: 'muted' }, '给大宝和小宝做的国学启蒙小镇。完全离线，只有"同步"会连你们自己的坚果云。'),
    h('h3', '模拟日期（测试节日和生日用）'), h('div', { class: 'row' }, dbg, apply, clear),
    h('p', { class: 'muted' }, '比如选 2027-02-06 看春节，选孩子的农历生日那天看看。测完记得点"恢复今天"。'))
}
