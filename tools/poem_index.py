#!/usr/bin/env python3
"""把全唐诗、全宋诗、宋词转成简体，合成一个可搜索的索引 content/原始资料/诗词索引.jsonl。"""
import json
from pathlib import Path
import opencc

ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT / 'content' / '原始资料' / '诗词全集'
OUT = ROOT / 'content' / '原始资料' / '诗词索引.jsonl'
t2s = opencc.OpenCC('t2s')

with OUT.open('w', encoding='utf-8') as out:
    n = 0
    for f in sorted(SRC.glob('*.json')):
        data = json.loads(f.read_text(encoding='utf-8'))
        if isinstance(data, dict):
            data = [data]
        src = f.name.split('__')[0]
        for p in data:
            if not isinstance(p, dict):
                continue
            paras = p.get('paragraphs') or p.get('content') or []
            if isinstance(paras, str):
                paras = [paras]
            rec = {'src': src, 'author': p.get('author', ''), 'title': p.get('title') or p.get('rhythmic') or p.get('chapter', ''),
                   'lines': paras}
            out.write(t2s.convert(json.dumps(rec, ensure_ascii=False)) + '\n')
            n += 1
print('索引条数', n)
