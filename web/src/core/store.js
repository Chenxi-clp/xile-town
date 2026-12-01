// 本地存储（IndexedDB）+ 记录与设置
//
// 记录（events）：每台手机只往自己的记录里追加，从不修改。别的手机的记录同步下来后也存在这里，
//   靠 id（"设备:序号"）去重。删除用一条 type:'del' 的记录表示。
// 设置（kv）：每一项带修改时间，合并时以最后修改的为准。
// 文件（blobs）：录音、照片。文件名唯一，直接合并。
// meta：只属于这台手机的东西（设备号、同步账号、同步进度），不同步。

import { uid, ymd } from './dom.js'

const DB_NAME = 'xile-town'
let db

function req(r) { return new Promise((res, rej) => { r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error) }) }

export async function openDB() {
  const r = indexedDB.open(DB_NAME, 1)
  r.onupgradeneeded = () => {
    const d = r.result
    d.createObjectStore('events', { keyPath: 'id' })
    d.createObjectStore('kv', { keyPath: 'key' })
    d.createObjectStore('blobs', { keyPath: 'id' })
    d.createObjectStore('meta', { keyPath: 'key' })
  }
  db = await req(r)
  try { await navigator.storage?.persist?.() } catch {}
}

const tx = (store, mode = 'readonly') => db.transaction(store, mode).objectStore(store)
export const dbAll = store => req(tx(store).getAll())
export const dbGet = (store, key) => req(tx(store).get(key))
export const dbPut = (store, obj) => req(tx(store, 'readwrite').put(obj))
export const dbDel = (store, key) => req(tx(store, 'readwrite').delete(key))
export function dbPutMany(store, list) {
  return new Promise((res, rej) => {
    const t = db.transaction(store, 'readwrite'); const os = t.objectStore(store)
    for (const o of list) os.put(o)
    t.oncomplete = res; t.onerror = () => rej(t.error)
  })
}

export const getMeta = async (key, def) => (await dbGet('meta', key))?.value ?? def
export const setMeta = (key, value) => dbPut('meta', { key, value })

// ---------------- 全局状态 ----------------
export const S = {
  device: '',      // 这台手机的编号
  seq: 0,          // 这台手机的记录序号
  events: [],      // 合并后的全部记录（按时间排序）
  kv: new Map(),   // 合并后的设置
  kid: null,       // 当前是谁在玩：'xi' 大宝，'le' 小宝，'both' 一起玩
  dirty: false,    // 有没有还没同步上去的改动
  listeners: new Set(),
}

export function onChange(fn) { S.listeners.add(fn); return () => S.listeners.delete(fn) }
function changed() { S.dirty = true; for (const fn of S.listeners) try { fn() } catch (e) { console.error(e) } }

export async function initStore(deviceId) {
  await openDB()
  S.device = (await getMeta('device')) || deviceId || uid().slice(0, 8)
  await setMeta('device', S.device)
  S.seq = await getMeta('seq', 0)
  S.events = (await dbAll('events')).sort((a, b) => a.t - b.t)
  for (const e of await dbAll('kv')) S.kv.set(e.key, e)
}

/** 追加一条记录 */
export async function log(type, data = {}, kid = S.kid) {
  S.seq += 1
  const e = { id: `${S.device}:${S.seq}`, t: Date.now(), d: S.device, k: kid, type, ...data }
  S.events.push(e)
  await dbPut('events', e)
  await setMeta('seq', S.seq)
  changed()
  return e
}

/** 删除一条记录（追加删除标记） */
export const removeEvent = id => log('del', { target: id })

/** 合并别的手机的记录，返回新增条数 */
export async function mergeEvents(list) {
  const have = new Set(S.events.map(e => e.id))
  const fresh = list.filter(e => e && e.id && !have.has(e.id))
  if (!fresh.length) return 0
  await dbPutMany('events', fresh)
  S.events.push(...fresh)
  S.events.sort((a, b) => a.t - b.t)
  for (const fn of S.listeners) try { fn() } catch {}
  return fresh.length
}

export function getSetting(key, def) { const e = S.kv.get(key); return e ? e.value : def }

export async function setSetting(key, value) {
  const e = { key, value, t: Date.now(), d: S.device }
  S.kv.set(key, e)
  await dbPut('kv', e)
  changed()
}

/** 合并别的手机的设置：每一项以最后修改的为准 */
export async function mergeSettings(list) {
  const fresh = list.filter(e => { const mine = S.kv.get(e.key); return !mine || e.t > mine.t })
  if (!fresh.length) return 0
  for (const e of fresh) S.kv.set(e.key, e)
  await dbPutMany('kv', fresh)
  for (const fn of S.listeners) try { fn() } catch {}
  return fresh.length
}

// ---------------- 文件（录音、照片） ----------------
export async function saveBlob(blob, kind) {
  const id = `${S.device}-${uid().slice(0, 12)}`
  await dbPut('blobs', { id, kind, mime: blob.type, blob, t: Date.now() })
  return id
}
export const getBlob = async id => (await dbGet('blobs', id))?.blob
const urlCache = new Map()
export async function blobURL(id) {
  if (!id) return null
  if (urlCache.has(id)) return urlCache.get(id)
  const b = await getBlob(id)
  if (!b) return null
  const u = URL.createObjectURL(b)
  urlCache.set(id, u)
  return u
}

// ---------------- 由记录算出来的东西 ----------------
function live() {
  const dead = new Set(S.events.filter(e => e.type === 'del').map(e => e.target))
  return S.events.filter(e => e.type !== 'del' && !dead.has(e.id))
}

/** 某个孩子的记录（一起玩的记录两个孩子都算） */
export function eventsOf(kid, type) {
  return live().filter(e => (e.k === kid || e.k === 'both') && (!type || e.type === type))
}

/** 盖过的印章：{ itemId: 第一次盖章的时间 } */
export function stampsOf(kid) {
  const m = {}
  for (const e of eventsOf(kid, 'stamp')) if (!m[e.item]) m[e.item] = e.t
  return m
}

/** 今天（或某天）玩了多少秒 */
export function secondsOn(kid, day = ymd(new Date())) {
  let sum = 0
  for (const e of eventsOf(kid, 'time')) if (ymd(new Date(e.t)) === day) sum += e.sec || 0
  return sum
}

/** 每天养成类（消寒图、种子）：某个 key 下打过卡的日期集合 */
export function dailyDays(kid, key) {
  return new Set(eventsOf(kid, 'daily').filter(e => e.key === key).map(e => e.day))
}

/** 认识的字：{ 字: 次数 } */
export function charsOf(kid) {
  const m = {}
  for (const e of eventsOf(kid, 'char')) m[e.ch] = (m[e.ch] || 0) + 1
  return m
}

export const allLive = live

/** 联系树：{ 知识点id: '奶奶' }，每个知识点以最后一条 teach 记录为准，who 为空表示清除 */
export function teachOf(kid) {
  const m = {}
  for (const e of eventsOf(kid, 'teach')) { if (e.who) m[e.item] = e.who; else delete m[e.item] }
  return m
}
