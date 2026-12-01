#!/usr/bin/env python3
"""找回丢失的配音清单：mp3 都在、_manifest.json 没存上时用。
对配音稿里「清单缺项/key 过期、但 mp3 存在且能解码」的句子，按音频时长估算分词时间点，补进清单（带 "est": true）。
不会删除、不会重新生成任何 mp3。用法：tools/.venv/bin/python tools/recover_manifest.py
"""
import json, os, re, shutil, sys, time
from pathlib import Path
import miniaudio
sys.path.insert(0, str(Path(__file__).parent))
import tts

ROOT = Path(__file__).resolve().parent.parent
SCRIPT = ROOT / 'content' / '配音稿' / '知识点.json'
AUDIO = ROOT / 'web' / 'public' / 'audio' / 'v'
LEAD, TAIL = 100, 20          # 真实标记约从 100ms 开始，末尾留一点
MIN_BYTES = 800
HAN = re.compile(r'[㐀-鿿豈-﫿]')
PUNCT_W = 0.8                 # 标点相当于 0.8 个字的停顿
TOKEN = re.compile(r'[㐀-鿿豈-﫿]|[A-Za-z0-9]+|\s+|.')


def estimate(text, dur_ms):
    toks = TOKEN.findall(text)
    # 汉字、字母数字串各占 1 份；标点/空白只占停顿，不出标记
    weights = [1.0 if (HAN.match(t) or t[0].isalnum()) else (PUNCT_W if t.strip() else 0.3) for t in toks]
    span = max(200, dur_ms - LEAD - TAIL)
    unit = span / sum(weights)
    marks, t = [], float(LEAD)
    for tok, w in zip(toks, weights):
        if HAN.match(tok) or tok[0].isalnum():
            marks.append([round(t), round(w * unit * 0.85), tok])
        t += w * unit
    return marks


def main():
    lines = json.loads(SCRIPT.read_text(encoding='utf-8'))
    mp = AUDIO / '_manifest.json'
    manifest = json.loads(mp.read_text(encoding='utf-8')) if mp.exists() else {}
    shutil.copy(mp, f'/tmp/_manifest.backup.{int(time.time())}.json')
    rec = missing = bad = 0
    for l in lines:
        k = tts.key(l)
        if manifest.get(l['id'], {}).get('key') == k:
            continue
        f = AUDIO / f'{l["id"]}.mp3'
        if not f.exists():
            missing += 1
            continue
        try:
            if f.stat().st_size < MIN_BYTES:
                raise ValueError('太小')
            dur = miniaudio.mp3_get_file_info(str(f)).duration * 1000
            if dur < 200:
                raise ValueError('太短')
        except Exception:
            bad += 1
            continue
        manifest[l['id']] = {'role': l['role'], 'text': l['text'], 'file': f.name, 'key': k,
                             'marks': estimate(tts.tts_text(l), dur), 'est': True}
        rec += 1
    tmp = mp.with_suffix('.tmp')
    tmp.write_text(json.dumps(manifest, ensure_ascii=False, indent=1), encoding='utf-8')
    os.replace(tmp, mp)
    print(f'恢复 {rec}，仍缺 mp3 {missing}，无法解码/过小 {bad}')


if __name__ == '__main__':
    main()
