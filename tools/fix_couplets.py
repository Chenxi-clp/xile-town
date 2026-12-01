#!/usr/bin/env python3
"""春联零件改成"一对加横批"以后的兼容处理（2026-11-27）。

以前的 couplet 是一条红竖条，写稿时常常并排放两个当一对。现在 couplet 默认就是一整对：
同一个画面里有两个及以上 couplet 的，给它们加 "arg": "single"（单条），只有一个的保持整对。
用法：tools/.venv/bin/python tools/fix_couplets.py content/知识点 [content/新稿 ...]
"""
import json, sys
from pathlib import Path


def fix_scene(items):
    cs = [it for it in items if isinstance(it, dict) and it.get('art') == 'couplet']
    n = 0
    if len(cs) >= 2:
        for it in cs:
            if it.get('arg') != 'single':
                it['arg'] = 'single'; n += 1
    return n


def walk(x):
    n = 0
    if isinstance(x, dict):
        if isinstance(x.get('items'), list):
            n += fix_scene(x['items'])
        for v in x.values():
            n += walk(v)
    elif isinstance(x, list):
        for v in x:
            n += walk(v)
    return n


total = 0
for d in sys.argv[1:]:
    for f in sorted(Path(d).glob('*.json')):
        data = json.loads(f.read_text(encoding='utf-8'))
        n = walk(data)
        if n:
            f.write_text(json.dumps(data, ensure_ascii=False, indent=1), encoding='utf-8')
            print(f'{f.name}: {n} 处改成单条')
            total += n
print('共', total, '处')
