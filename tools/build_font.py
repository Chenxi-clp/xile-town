#!/usr/bin/env python3
"""把霞鹜文楷（LXGW WenKai，SIL OFL 1.1 开源字体）裁成只含常用字的 woff2，打包进 App。

收的字：GB2312 一级常用字 3755 个 + 内容清单、知识点、配音稿、网页源码里出现的所有字。
用法：tools/.venv/bin/python tools/build_font.py   （加了新内容后重跑一次）
"""
import re
from pathlib import Path
from fontTools import subset

ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT / 'content' / '原始资料' / '字体' / 'LXGWWenKai-Regular.ttf'
OUT = ROOT / 'web' / 'public' / 'fonts' / 'wenkai.woff2'

chars = set()
for hi in range(0xB0, 0xD8):  # GB2312 一级字
    for lo in range(0xA1, 0xFF):
        try:
            chars.add(bytes([hi, lo]).decode('gb2312'))
        except UnicodeDecodeError:
            pass
for folder, pat in [('content/清单', '*.json'), ('content/知识点', '*.json'), ('content/配音稿', '*.json'),
                    ('web/src', '**/*.js'), ('web/public/content', '**/*.json')]:
    for f in (ROOT / folder).glob(pat):
        chars.update(f.read_text(encoding='utf-8'))
chars.update(chr(c) for c in range(0x20, 0x7F))
chars.update('，。、；：？！“”‘’（）《》·…—～·')
text = ''.join(sorted(c for c in chars if c.isprintable()))
OUT.parent.mkdir(parents=True, exist_ok=True)
opts = subset.Options()
opts.flavor = 'woff2'
opts.layout_features = ['*']
opts.name_IDs = ['*']
f = subset.load_font(str(SRC), opts)
s = subset.Subsetter(opts)
s.populate(text=text)
s.subset(f)
subset.save_font(f, str(OUT), opts)
print(f'{len(text)} 个字符 → {OUT.name} {OUT.stat().st_size // 1024} KB')
