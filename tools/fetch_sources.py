#!/usr/bin/env python3
"""下载公版原文资料到 content/原始资料/（繁体原样保存一份，另存简体版）。

用法：tools/.venv/bin/python tools/fetch_sources.py
已下载过的文件会跳过；加 --force 重新下载。
"""
import sys, urllib.parse, urllib.request
from pathlib import Path
import opencc

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / 'content' / '原始资料'
RAW = 'https://raw.githubusercontent.com'

# chinese-poetry（MIT 许可）蒙学部分 + pwxcoo/chinese-xinhua（MIT 许可）成语词典
SOURCES = {
    '三字经-传统版.json': f'{RAW}/chinese-poetry/chinese-poetry/master/蒙学/sanzijing-traditional.json',
    '三字经-新版.json': f'{RAW}/chinese-poetry/chinese-poetry/master/蒙学/sanzijing-new.json',
    '千家诗.json': f'{RAW}/chinese-poetry/chinese-poetry/master/蒙学/qianjiashi.json',
    '唐诗三百首.json': f'{RAW}/chinese-poetry/chinese-poetry/master/蒙学/tangshisanbaishou.json',
    '声律启蒙.json': f'{RAW}/chinese-poetry/chinese-poetry/master/蒙学/shenglvqimeng.json',
    '千字文.json': f'{RAW}/chinese-poetry/chinese-poetry/master/蒙学/qianziwen.json',
    '百家姓.json': f'{RAW}/chinese-poetry/chinese-poetry/master/蒙学/baijiaxing.json',
    '幼学琼林.json': f'{RAW}/chinese-poetry/chinese-poetry/master/蒙学/youxueqionglin.json',
    '文字蒙求.json': f'{RAW}/chinese-poetry/chinese-poetry/master/蒙学/wenzimengqiu.json',
    '增广贤文.json': f'{RAW}/chinese-poetry/chinese-poetry/master/蒙学/zengguangxianwen.json',
    '弟子规.json': f'{RAW}/chinese-poetry/chinese-poetry/master/蒙学/dizigui.json',
    '朱子家训.json': f'{RAW}/chinese-poetry/chinese-poetry/master/蒙学/zhuzijiaxun.json',
    '古文观止.json': f'{RAW}/chinese-poetry/chinese-poetry/master/蒙学/guwenguanzhi.json',
    '成语词典.json': f'{RAW}/pwxcoo/chinese-xinhua/master/data/idiom.json',
}
ALREADY_SIMPLIFIED = {'成语词典.json'}


def fetch(url):
    parts = urllib.parse.urlsplit(url)
    url = urllib.parse.urlunsplit(parts._replace(path=urllib.parse.quote(parts.path)))
    with urllib.request.urlopen(url, timeout=120) as r:
        return r.read().decode('utf-8')


def main():
    force = '--force' in sys.argv
    (OUT / '繁体原文').mkdir(parents=True, exist_ok=True)
    t2s = opencc.OpenCC('t2s')
    ok, failed = [], []
    for name, url in SOURCES.items():
        dst = OUT / name
        if dst.exists() and not force:
            ok.append(name)
            continue
        try:
            text = fetch(url)
        except Exception as e:  # 单个失败不影响其他文件
            failed.append(f'{name}: {e}')
            continue
        if name in ALREADY_SIMPLIFIED:
            dst.write_text(text, encoding='utf-8')
        else:
            (OUT / '繁体原文' / name).write_text(text, encoding='utf-8')
            dst.write_text(t2s.convert(text), encoding='utf-8')
        ok.append(name)
        print(f'下载完成：{name}（{len(text) // 1024} KB）', flush=True)
    print(f'\n成功 {len(ok)} 个，失败 {len(failed)} 个')
    for f in failed:
        print('  失败：', f)


if __name__ == '__main__':
    main()
