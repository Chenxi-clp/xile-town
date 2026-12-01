// 和安卓外壳通话（见 android/README.md）。在电脑浏览器里开发时，用浏览器自带功能代替。

const pending = new Map()
let seq = 0

window.__xileNativeReply = (id, ok, json) => {
  const p = pending.get(id)
  if (!p) return
  pending.delete(id)
  let v; try { v = JSON.parse(json) } catch { v = { error: 'bad json' } }
  ok ? p.resolve(v) : p.reject(new Error(v.error || '失败'))
}

export const hasNative = () => !!window.XileNative

export function native(method, args = {}) {
  if (!hasNative()) return browserFallback(method, args)
  return new Promise((resolve, reject) => {
    const id = 'n' + (++seq)
    pending.set(id, { resolve, reject })
    window.XileNative.call(id, method, JSON.stringify(args))
  })
}

async function browserFallback(method, args) {
  switch (method) {
    case 'deviceInfo': {
      let id = localStorage.getItem('xile-install')
      if (!id) { id = crypto.randomUUID(); localStorage.setItem('xile-install', id) }
      return { installId: id, model: '电脑浏览器', versionName: 'dev' }
    }
    case 'http': {
      const r = await fetch(args.url, { method: args.method, headers: args.headers, body: args.body })
      return { status: r.status, body: await r.text(), headers: {} }
    }
    case 'saveFile': {
      const bin = Uint8Array.from(atob(args.base64), c => c.charCodeAt(0))
      const a = document.createElement('a')
      a.href = URL.createObjectURL(new Blob([bin], { type: args.mime }))
      a.download = args.name; a.click()
      return { saved: true }
    }
    case 'openFile':
      return new Promise(resolve => {
        const inp = document.createElement('input'); inp.type = 'file'
        inp.onchange = () => {
          const f = inp.files[0]; if (!f) return resolve({ cancelled: true })
          const r = new FileReader()
          r.onload = () => resolve({ name: f.name, base64: r.result.split(',')[1] })
          r.readAsDataURL(f)
        }
        inp.click()
      })
    case 'shareText':
      try { await navigator.clipboard.writeText(args.text) } catch {}
      return {}
    case 'exitApp': return {}
    default: throw new Error('浏览器里不支持 ' + method)
  }
}

// ---------------- base64 小工具 ----------------
export function bytesToB64(bytes) {
  let s = ''
  for (let i = 0; i < bytes.length; i += 0x8000) s += String.fromCharCode(...bytes.subarray(i, i + 0x8000))
  return btoa(s)
}
export const b64ToBytes = b64 => Uint8Array.from(atob(b64), c => c.charCodeAt(0))
export async function blobToB64(blob) { return bytesToB64(new Uint8Array(await blob.arrayBuffer())) }
export const textToB64 = t => bytesToB64(new TextEncoder().encode(t))
export const b64ToText = b => new TextDecoder().decode(b64ToBytes(b))
