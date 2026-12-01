#!/usr/bin/env python3
"""下载 chinese-poetry 的全唐诗、全宋诗、宋词（繁体原样），用于核对古诗原文。

用法：tools/.venv/bin/python tools/fetch_poetry_full.py
已下载过的文件会跳过。
"""
import urllib.parse, urllib.request
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / 'content' / '原始资料' / '诗词全集'
BASE = 'https://raw.githubusercontent.com/chinese-poetry/chinese-poetry/master/'

FILES = ([f'全唐诗/poet.tang.{i}.json' for i in range(0, 58000, 1000)]
         + [f'全唐诗/poet.song.{i}.json' for i in range(0, 255000, 1000)]
         + [f'宋词/ci.song.{i}.json' for i in range(0, 22000, 1000)]
         + ['诗经/shijing.json', '楚辞/chuci.json', '五代诗词/huajianji/huajianji-1-juan.json'])


def get(path):
    dst = OUT / path.replace('/', '__')
    if dst.exists():
        return None
    try:
        with urllib.request.urlopen(BASE + urllib.parse.quote(path), timeout=120) as r:
            dst.write_bytes(r.read())
    except Exception as e:
        return f'{path}: {e}'


with ThreadPoolExecutor(8) as ex:
    errs = [e for e in ex.map(get, FILES) if e]
print(f'共 {len(FILES)} 个文件，失败 {len(errs)} 个')
for e in errs:
    print('  ', e)
