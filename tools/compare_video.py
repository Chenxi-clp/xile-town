#!/usr/bin/env python3
"""把几段录屏（web/test/record.mjs 录的）上下拼成一个对比视频，配上其中一段的配音。
用法：compare_video.py 输出.mp4 目录1:标签1 目录2:标签2 [目录3:标签3] [--audio 2] [--fps 15]
--audio N：用第 N 段的配音（从 1 数，默认第 2 段）。"""
import json, sys, subprocess
from pathlib import Path
from urllib.parse import urlparse, unquote
from PIL import Image, ImageDraw, ImageFont
import imageio_ffmpeg

ROOT = Path(__file__).resolve().parent.parent
AUDIO_ROOTS = [ROOT / 'web' / 'public', Path('/tmp/xile16/assets/web')]
FONT = ImageFont.truetype('/System/Library/Fonts/Hiragino Sans GB.ttc', 26)

args = sys.argv[1:]
audio_row, fps = 2, 15
if '--audio' in args: i = args.index('--audio'); audio_row = int(args[i + 1]); del args[i:i + 2]
if '--fps' in args: i = args.index('--fps'); fps = int(args[i + 1]); del args[i:i + 2]
out, rows = args[0], [a.rsplit(':', 1) for a in args[1:]]

data = []
for d, label in rows:
    j = json.loads((Path(d) / 'frames.json').read_text())
    data.append({'dir': Path(d), 'label': label, **j})
dur = min(max(r['frames'][-1] - r['t0'] for r in data), 40000) / 1000
W, H = Image.open(data[0]['dir'] / 'f00000.jpg').size
GAP = 6
size = (W + W % 2, H * len(data) + GAP * (len(data) - 1))
size = (size[0], size[1] + size[1] % 2)   # 视频编码要求宽高是偶数

def label(img, text):
    d = ImageDraw.Draw(img, 'RGBA')
    w = d.textlength(text, font=FONT)
    d.rounded_rectangle([W - w - 34, H - 54, W - 10, H - 12], 10, fill=(196, 64, 47, 225))
    d.text((W - w - 22, H - 50), text, font=FONT, fill='white')

# 配音：每句开始的时刻 → 用 adelay 摆到时间轴上
ar = data[audio_row - 1]
clips = []
for t, url in ar['plays']:
    p = unquote(urlparse(url).path)
    f = next((r / p.lstrip('/') for r in AUDIO_ROOTS if (r / p.lstrip('/')).exists()), None)
    if f and t - ar['t0'] < dur * 1000: clips.append((max(0, t - ar['t0']), f))

cmd = [imageio_ffmpeg.get_ffmpeg_exe(), '-y', '-loglevel', 'warning', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{size[0]}x{size[1]}', '-r', str(fps), '-i', '-']
for _, f in clips: cmd += ['-i', str(f)]
if clips:
    fc = ';'.join(f'[{i + 1}:a]adelay={int(ms)}|{int(ms)}[a{i}]' for i, (ms, _) in enumerate(clips))
    fc += ';' + ''.join(f'[a{i}]' for i in range(len(clips))) + f'amix=inputs={len(clips)}:normalize=0[a]'
    cmd += ['-filter_complex', fc, '-map', '0:v', '-map', '[a]', '-c:a', 'aac', '-b:a', '64k']
cmd += ['-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '27', '-preset', 'veryfast', '-t', f'{dur:.2f}', out]
proc = subprocess.Popen(cmd, stdin=subprocess.PIPE)
idx = [0] * len(data)
cache = {}
for k in range(int(dur * fps)):
    t = k * 1000 / fps
    canvas = Image.new('RGB', size, (40, 34, 30))
    for r, row in enumerate(data):
        fr = row['frames']
        while idx[r] + 1 < len(fr) and fr[idx[r] + 1] - row['t0'] <= t: idx[r] += 1
        key = (r, idx[r])
        if key not in cache:
            im = Image.open(row['dir'] / f'f{idx[r]:05d}.jpg').convert('RGB')
            if im.size != (W, H): im = im.resize((W, H))
            label(im, row['label'])
            cache = {kk: v for kk, v in cache.items() if kk[0] != r}
            cache[key] = im
        canvas.paste(cache[key], (0, r * (H + GAP)))
    proc.stdin.write(canvas.tobytes())
proc.stdin.close(); proc.wait()
print(out, f'{dur:.1f}s', len(clips), '句配音')
