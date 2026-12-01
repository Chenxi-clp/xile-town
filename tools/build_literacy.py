#!/usr/bin/env python3
"""识字小屋的字卡：生成 web/public/content/literacy.json、配音（"欢，大宝的欢"）和描红用的笔顺数据。

字表在 content/清单/识字字表.json（{"groups": [{"name", "cards": [{"ch", "word", "py", "art"}]}]}）。
每个字自动连回它出现过的诗、故事（最多 3 个，题目里有这个字的优先）。
笔顺数据（hanzi-writer-data）下载到 web/public/hanzi/<十六进制码>.json，已有的跳过。

用法：tools/.venv/bin/python tools/build_literacy.py
"""
import asyncio, json, re, sys, urllib.request, urllib.parse
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import tts  # noqa: E402

ROOT = Path(__file__).resolve().parent.parent
LIST = ROOT / 'content' / '清单' / '识字字表.json'
ITEMS = ROOT / 'content' / '知识点'
OUT = ROOT / 'web' / 'public' / 'content' / 'literacy.json'
SCRIPT = ROOT / 'content' / '配音稿' / '识字.json'
AUDIO = ROOT / 'web' / 'public' / 'audio' / 'lt'
HANZI = ROOT / 'web' / 'public' / 'hanzi'
ROLES = ('旁白', '旁白读诗', '圆圆', '团团', '乌龟爷爷')
SPROUT = ['开心的字', '家里的人', '团团圆圆', '象形字', '小动物', '好吃的']
WEIGHT = {'poem': 4, 'story': 3, 'idiom': 2, 'festival': 2, 'jieqi': 2}


def lines_of(o):
    if isinstance(o, list):
        if len(o) >= 2 and o[0] in ROLES and isinstance(o[1], str):
            yield o[1]
        else:
            for x in o:
                yield from lines_of(x)
    elif isinstance(o, dict):
        for v in o.values():
            yield from lines_of(v)


def link_index():
    items = []
    for f in sorted(ITEMS.glob('*.json')):
        d = json.loads(f.read_text(encoding='utf-8'))
        if d.get('needsParentReview') or d.get('lifeEducation'):
            continue
        items.append((d, set(''.join(lines_of(d)))))
    return items


def links_for(ch, items):
    scored = []
    for d, chars in items:
        if ch not in chars and ch not in d['title']:
            continue
        sc = WEIGHT.get(d['module'], 1) + (10 if ch in d['title'] else 0) + (3 if d.get('group') == '课本' else 0)
        scored.append((-sc, len(d['title']), d))
    scored.sort(key=lambda x: (x[0], x[1]))
    out, mods = [], set()
    for pick_new_module in (True, False):   # 先每种地方挑一个，再补
        for _, _, d in scored:
            if len(out) >= 3:
                break
            if any(o['id'] == d['id'] for o in out) or (pick_new_module and d['module'] in mods):
                continue
            out.append({'id': d['id'], 't': d['title'], 'm': d['module']})
            mods.add(d['module'])
    return out


def fetch_hanzi(chars):
    HANZI.mkdir(parents=True, exist_ok=True)
    miss = []
    for ch in chars:
        p = HANZI / f'{ord(ch):x}.json'
        if p.exists():
            continue
        url = 'https://cdn.jsdelivr.net/npm/hanzi-writer-data@2.0.1/' + urllib.parse.quote(ch) + '.json'
        try:
            data = urllib.request.urlopen(url, timeout=30).read()
            json.loads(data)
            p.write_bytes(data)
        except Exception as e:  # noqa: BLE001
            miss.append(ch)
    if miss:
        print('没有笔顺数据：', ''.join(miss))


def main():
    groups = json.loads(LIST.read_text(encoding='utf-8'))['groups']
    items = link_index()
    cards, lines, seen = [], [], set()
    for g in groups:
        for c in g['cards']:
            ch = c['ch']
            if ch in seen:
                continue
            seen.add(ch)
            line = {'role': '旁白', 'text': f'{ch}，{c["word"]}的{ch}。'}
            if c.get('tts'):
                line['tts'] = c['tts']
            a = tts.key(line)
            lines.append({'id': a, **line})
            cards.append({'ch': ch, 'py': c['py'], 'word': c['word'], 'art': c.get('art'), 'group': g['name'], 'a': a,
                          'links': links_for(ch, items)})
    SCRIPT.write_text(json.dumps(lines, ensure_ascii=False, indent=0), encoding='utf-8')
    if '--no-tts' not in sys.argv:
        asyncio.run(tts.main(str(SCRIPT), str(AUDIO)))
    if '--no-hanzi' not in sys.argv:
        fetch_hanzi([c['ch'] for c in cards])
    names = [g['name'] for g in groups]
    OUT.write_text(json.dumps({'groups': names, 'sprout': [n for n in names if n in SPROUT], 'cards': cards}, ensure_ascii=False), encoding='utf-8')
    print(len(cards), '张字卡，', sum(1 for c in cards if c['links']), '张连到了诗或故事')


if __name__ == '__main__':
    main()
