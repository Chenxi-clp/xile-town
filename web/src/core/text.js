// 能点读的文字：整句点一下就读；读的时候字像卡拉 OK 一样一个个亮起来；可显示拼音。
import { h } from './dom.js'
import { say, litCount, isHan, voiceDuration } from './audio.js'

/**
 * line: { a, role, text, py?: [...每个字的拼音，非汉字为 ''], marks? }
 * opts: { pinyin: bool, cls, onDone }
 */
export function sayText(line, { pinyin = false, cls = '', tag = 'span' } = {}) {
  const el = h(tag, { class: ['say', cls] })
  const chars = [...line.text]
  const hz = []
  chars.forEach((ch, i) => {
    if (isHan(ch)) {
      const span = h('span', { class: 'hz' }, ch)
      hz.push(span)
      if (pinyin && line.py && line.py[i]) el.append(h('ruby', span, h('rt', line.py[i])))
      else el.append(span)
    } else el.append(ch)
  })
  el.play = () => playLine(line, el, hz)
  el.addEventListener('click', e => { e.stopPropagation(); el.play() })
  return el
}

/** 播放一句，并让对应元素里的字逐个亮起 */
export async function playLine(line, el, hz, onTime) {
  hz = hz || [...el.querySelectorAll('.hz')]
  document.querySelectorAll('.say.speaking').forEach(x => x.classList.remove('speaking'))
  el.classList.add('speaking')
  hz.forEach(x => x.classList.remove('lit'))
  const ok = await say(line, {
    onTime: ms => {
      const n = litCount(line.text, line.marks, ms, voiceDuration())
      hz.forEach((x, i) => x.classList.toggle('lit', i < n))
      onTime && onTime(ms)
    },
  })
  el.classList.remove('speaking')
  setTimeout(() => hz.forEach(x => x.classList.remove('lit')), ok ? 600 : 0)
  return ok
}
