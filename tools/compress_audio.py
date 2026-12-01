#!/usr/bin/env python3
"""打包 APK 前压缩配音：web/dist/audio 里的 mp3 转成 Opus（.ogg，12kbps 单声道），体积约为 24kbps mp3 的一半。

Opus 是专门压人声的格式，12kbps 的人声和原来 24kbps 的 mp3 一样清楚；安卓 WebView 能直接放。
网页里配音的后缀由 vite.config.js 的 __AUDIO_EXT__ 决定：开发时 mp3，打包时 ogg。
原始配音（web/public/audio）不动。压过的文件按内容缓存在 tools/.audio_cache/，下次打包直接复用。
用法：tools/.venv/bin/python tools/compress_audio.py web/dist/audio
"""
import hashlib, subprocess, sys
from concurrent.futures import ProcessPoolExecutor
from pathlib import Path
import miniaudio

CACHE = Path(__file__).resolve().parent / '.audio_cache'
KBPS = 12


def one(path):
    p = Path(path)
    data = p.read_bytes()
    key = hashlib.sha1(data).hexdigest()[:16]
    c = CACHE / f'{key}-o{KBPS}.ogg'
    if not c.exists():
        try:
            d = miniaudio.decode(data, output_format=miniaudio.SampleFormat.SIGNED16, nchannels=1, sample_rate=24000)
        except Exception:
            return path, len(data), 0  # 解不开：报出来，打包中止
        out = subprocess.run(['opusenc', '--quiet', '--raw', '--raw-rate', '24000', '--raw-chan', '1', '--raw-bits', '16',
                              '--bitrate', str(KBPS), '--discard-comments', '--discard-pictures', '-', str(c) + '.tmp'],
                             input=d.samples.tobytes(), capture_output=True)
        if out.returncode:
            return path, len(data), 0
        Path(str(c) + '.tmp').rename(c)
    p.with_suffix('.ogg').write_bytes(c.read_bytes())
    p.unlink()
    return None, len(data), c.stat().st_size


def main(folder):
    CACHE.mkdir(exist_ok=True)
    files = [str(f) for f in Path(folder).rglob('*.mp3')]
    with ProcessPoolExecutor() as ex:
        res = list(ex.map(one, files, chunksize=32))
    bad = [r[0] for r in res if r[0]]
    a = sum(r[1] for r in res); b = sum(r[2] for r in res)
    print(f'配音压缩：{len(files)} 个文件，{a // 1048576} MB → {b // 1048576} MB（Opus {KBPS}kbps）')
    if bad:
        print('这些配音转不了，打包中止：', *bad[:20], sep='\n  ')
        sys.exit(1)


if __name__ == '__main__':
    main(sys.argv[1])
