// 多台手机同步：坚果云 WebDAV。每台手机只写自己的文件，读别人的文件合并。
//   /喜乐小镇/events/<设备>_<年-月>.jsonl   这台手机这个月的记录
//   /喜乐小镇/settings/<设备>.json           这台手机知道的全部设置（带修改时间，合并时以最后修改的为准）
//   /喜乐小镇/blobs/<文件编号>                录音、照片
import { S, getMeta, setMeta, mergeEvents, mergeSettings, dbAll, dbGet, dbPut } from './store.js'
import { native, hasNative, blobToB64, b64ToBytes, textToB64 } from './native.js'

const BASE = 'https://dav.jianguoyun.com/dav/'
const ROOT = '喜乐小镇'
let running = null
let lastStatus = { ok: null, text: '还没有同步过', t: 0 }
const statusListeners = new Set()
export const onSyncStatus = fn => { statusListeners.add(fn); return () => statusListeners.delete(fn) }
const setStatus = (ok, text) => { lastStatus = { ok, text, t: Date.now() }; for (const f of statusListeners) try { f(lastStatus) } catch {} }
export const syncStatus = () => lastStatus

export async function getAccount() { return getMeta('sync.account', null) }
export async function setAccount(acc) { await setMeta('sync.account', acc); if (acc) syncNow() }

function auth(acc) { return 'Basic ' + textToB64(`${acc.user}:${acc.pass}`) }
const enc = p => p.split('/').map(encodeURIComponent).join('/')

async function dav(acc, method, path, { body, bodyBase64, headers = {}, binary } = {}) {
  const r = await native('http', {
    method, url: BASE + enc(path), body, bodyBase64, responseType: binary ? 'base64' : 'text',
    headers: { Authorization: auth(acc), ...headers },
  })
  return r
}

/** 测试账号：能不能登录 */
export async function testAccount(acc) {
  if (!hasNative()) return { ok: false, text: '只能在手机上的 App 里同步' }
  try {
    const r = await dav(acc, 'PROPFIND', '', { headers: { Depth: '0' } })
    if (r.status === 207 || r.status === 200) return { ok: true, text: '连接成功' }
    if (r.status === 401) return { ok: false, text: '账号或应用密码不对' }
    return { ok: false, text: '连接失败（' + r.status + '）' }
  } catch (e) { return { ok: false, text: '连不上网络：' + e.message } }
}

async function ensureDirs(acc) {
  for (const d of [ROOT, `${ROOT}/events`, `${ROOT}/settings`, `${ROOT}/blobs`]) {
    const r = await dav(acc, 'MKCOL', d + '/')
    if (![201, 405, 301].includes(r.status) && r.status >= 400) throw new Error('建文件夹失败 ' + r.status)
  }
}

/** 列出文件夹里的文件：[{name, etag}] */
async function list(acc, dir) {
  const r = await dav(acc, 'PROPFIND', `${ROOT}/${dir}/`, { headers: { Depth: '1', 'Content-Type': 'application/xml' },
    body: '<?xml version="1.0"?><d:propfind xmlns:d="DAV:"><d:prop><d:getetag/><d:getlastmodified/><d:getcontentlength/></d:prop></d:propfind>' })
  if (r.status !== 207) return []
  const doc = new DOMParser().parseFromString(r.body, 'application/xml')
  const out = []
  for (const resp of doc.getElementsByTagNameNS('DAV:', 'response')) {
    const href = decodeURIComponent(resp.getElementsByTagNameNS('DAV:', 'href')[0]?.textContent || '')
    const name = href.split('/').filter(Boolean).pop()
    if (!name || href.endsWith('/')) continue
    const etag = resp.getElementsByTagNameNS('DAV:', 'getetag')[0]?.textContent || resp.getElementsByTagNameNS('DAV:', 'getlastmodified')[0]?.textContent || ''
    out.push({ name, etag })
  }
  return out
}

export function syncNow() {
  if (running) return running
  running = doSync().finally(() => { running = null })
  return running
}

async function doSync() {
  const acc = await getAccount()
  if (!acc || !hasNative()) return
  setStatus(null, '正在同步……')
  try {
    await ensureDirs(acc)
    // 1. 上传这台手机的记录（按月分文件，只传有变化的月份）
    const mine = S.events.filter(e => e.d === S.device)
    const byMonth = {}
    for (const e of mine) { const m = new Date(e.t).toISOString().slice(0, 7); (byMonth[m] ||= []).push(e) }
    const sent = await getMeta('sync.sentCounts', {})
    for (const [m, list] of Object.entries(byMonth)) {
      if (sent[m] === list.length) continue
      const r = await dav(acc, 'PUT', `${ROOT}/events/${S.device}_${m}.jsonl`, { body: list.map(e => JSON.stringify(e)).join('\n'), headers: { 'Content-Type': 'text/plain; charset=utf-8' } })
      if (r.status >= 300) throw new Error('上传记录失败 ' + r.status)
      sent[m] = list.length
    }
    await setMeta('sync.sentCounts', sent)
    // 2. 上传设置
    const kv = [...S.kv.values()]
    await dav(acc, 'PUT', `${ROOT}/settings/${S.device}.json`, { body: JSON.stringify(kv), headers: { 'Content-Type': 'application/json' } })
    // 3. 下载别的手机的记录和设置（只下载有变化的文件）
    const seen = await getMeta('sync.etags', {})
    let newEvents = 0, newSettings = 0
    for (const f of await list(acc, 'events')) {
      if (f.name.startsWith(S.device + '_') || seen['e/' + f.name] === f.etag) continue
      const r = await dav(acc, 'GET', `${ROOT}/events/${f.name}`)
      if (r.status !== 200) continue
      const evs = r.body.split('\n').filter(Boolean).map(l => { try { return JSON.parse(l) } catch { return null } })
      newEvents += await mergeEvents(evs)
      seen['e/' + f.name] = f.etag
    }
    for (const f of await list(acc, 'settings')) {
      if (f.name === S.device + '.json' || seen['s/' + f.name] === f.etag) continue
      const r = await dav(acc, 'GET', `${ROOT}/settings/${f.name}`)
      if (r.status !== 200) continue
      try { newSettings += await mergeSettings(JSON.parse(r.body)) } catch {}
      seen['s/' + f.name] = f.etag
    }
    await setMeta('sync.etags', seen)
    // 4. 录音、照片：上传自己的，下载缺的
    const blobsUp = await getMeta('sync.blobsUp', {})
    const remote = new Set((await list(acc, 'blobs')).map(f => f.name))
    for (const b of await dbAll('blobs')) {
      if (blobsUp[b.id] || remote.has(b.id)) { blobsUp[b.id] = 1; continue }
      const r = await dav(acc, 'PUT', `${ROOT}/blobs/${b.id}`, { bodyBase64: await blobToB64(b.blob), headers: { 'Content-Type': b.mime || 'application/octet-stream' } })
      if (r.status < 300) blobsUp[b.id] = 1
    }
    await setMeta('sync.blobsUp', blobsUp)
    const wanted = new Set(S.events.map(e => e.blob).filter(Boolean))
    for (const kv2 of S.kv.values()) { const v = kv2.value; if (v && typeof v === 'object' && v.photo) wanted.add(v.photo); if (typeof v === 'string' && /^[\w-]+-[0-9a-f]{12}$/.test(v)) wanted.add(v) }
    for (const id of wanted) {
      if (!remote.has(id) || await dbGet('blobs', id)) continue
      const r = await dav(acc, 'GET', `${ROOT}/blobs/${id}`, { binary: true })
      if (r.status !== 200) continue
      const mime = r.headers?.['content-type'] || ''
      await dbPut('blobs', { id, kind: mime.startsWith('image') ? 'image' : 'audio', mime, blob: new Blob([b64ToBytes(r.bodyBase64)], { type: mime }), t: Date.now() })
    }
    S.dirty = false
    await setMeta('sync.last', Date.now())
    setStatus(true, `同步好了${newEvents || newSettings ? `，收到 ${newEvents} 条新记录` : ''}`)
  } catch (e) {
    setStatus(false, '同步没成功：' + e.message + '（等有网了会再试）')
  }
}

/** 开 App、退 App 时同步，玩的时候每 5 分钟同步一次（有改动才同步） */
export function startAutoSync() {
  syncNow()
  setInterval(() => { if (S.dirty) syncNow() }, 5 * 60 * 1000)
}

/** 同步设置码：发给第二台手机，粘贴进去就配置好了，不用再输一遍密码 */
export const exportCode = acc => 'XILE1:' + textToB64(JSON.stringify(acc))
export function importCode(code) {
  const m = String(code).trim().match(/XILE1:([A-Za-z0-9+/=]+)/)
  if (!m) return null
  try { const acc = JSON.parse(new TextDecoder().decode(b64ToBytes(m[1]))); return acc.user && acc.pass ? acc : null } catch { return null }
}
