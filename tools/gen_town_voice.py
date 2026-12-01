#!/usr/bin/env python3
"""生成小镇地图要用的配音稿 content/配音稿/小镇.json（地名、今天是什么节气节日、还要睡几觉）。

用法：tools/.venv/bin/python tools/gen_town_voice.py && tools/.venv/bin/python tools/tts.py content/配音稿/小镇.json web/public/audio/common
文件名用编号：节气 jq00–jq23（立春起），节日 fe00–fe12（与 web/src/core/calendar.js 的顺序一致）。
"""
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
JIEQI = '立春 雨水 惊蛰 春分 清明 谷雨 立夏 小满 芒种 夏至 小暑 大暑 立秋 处暑 白露 秋分 寒露 霜降 立冬 小雪 大雪 冬至 小寒 大寒'.split()
FEST = '春节 元宵 龙抬头 清明 端午 七夕 中元 中秋 重阳 冬至 腊八 小年 除夕'.split()
NUM = '零 一 两 三 四 五 六 七 八 九 十 十一 十二 十三 十四 十五'.split()
PLACES = {'jieqi': '节气花园', 'festival': '节日庙会', 'poem': '诗词小船', 'idiom': '成语剧场', 'story': '故事树屋',
          'academy': '小书院', 'museum': '小小博物馆', 'literacy': '识字小屋'}
FEST_SAY = {'春节': '今天是春节，过年啦！新年快乐！', '除夕': '今天是除夕，晚上要守岁，明天就过年啦！',
            '元宵': '今天是元宵节，一年里第一个月圆的晚上！', '龙抬头': '今天是二月二，龙抬头！',
            '中元': '今天是七月半，中元节。', '冬至': '今天是冬至，冬至大如年！', '腊八': '今天是腊八节！', '小年': '今天是小年，我们南方过腊月二十四。'}


def code(name):
    return f'jq{JIEQI.index(name):02d}' if name in JIEQI else f'fe{FEST.index(name):02d}'


lines = [{'id': f'm_{k}', 'role': '旁白', 'text': v} for k, v in PLACES.items()]
lines += [{'id': 'm_shop', 'role': '圆圆', 'text': '这是爷爷奶奶的小店！'},
          {'id': 'm_bag', 'role': '圆圆', 'text': '这是你的小书包，看看里面有什么！'}]
for i, j in enumerate(JIEQI):
    lines.append({'id': f'jq{i:02d}', 'role': '旁白', 'text': f'今天是{j}节气！'})
    lines.append({'id': f'jq{i:02d}_p', 'role': '旁白', 'text': f'现在是{j}时节。'})
for i, f in enumerate(FEST):
    lines.append({'id': f'fe{i:02d}', 'role': '团团' if i % 2 else '圆圆', 'text': FEST_SAY.get(f, f'今天是{f}节！' if len(f) == 2 and f not in ('春节', '腊八', '小年', '除夕', '七夕', '中元') else f'今天是{f}！')})
for name in FEST:
    if name == '除夕':
        continue
    for n in range(1, 16):
        lines.append({'id': f'cd_{code(name)}_{n}', 'role': '圆圆', 'text': f'再睡{NUM[n]}觉，就是{name}啦！'})
out = ROOT / 'content' / '配音稿' / '小镇.json'
out.write_text(json.dumps(lines, ensure_ascii=False, indent=0), encoding='utf-8')
print(len(lines), '句 →', out)
print([l['text'] for l in lines if l['id'].startswith('fe')])
