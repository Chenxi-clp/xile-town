#!/usr/bin/env python3
"""按配音稿批量生成配音（免费微软语音 edge-tts）。

用法：tools/.venv/bin/python tools/tts.py <配音稿.json> <输出目录>
配音稿格式：[{"id": "g01", "role": "圆圆", "text": "大宝，你好呀！"}, ...]
输出目录里会写一个 _manifest.json，记录每句的文字；文字没变的句子不会重复生成。
"""
import asyncio, hashlib, json, os, re, sys
from pathlib import Path
import edge_tts

# 角色 -> (声音, 语速, 音高)，与设计文档第 5 节一致
ROLES = {
    '旁白': ('zh-CN-XiaoxiaoNeural', '+0%', '+0Hz'),
    '旁白读诗': ('zh-CN-XiaoxiaoNeural', '-15%', '+0Hz'),
    '圆圆': ('zh-CN-XiaoyiNeural', '+0%', '+0Hz'),
    '团团': ('zh-CN-YunxiaNeural', '+0%', '+0Hz'),
    '乌龟爷爷': ('zh-CN-YunjianNeural', '-20%', '-10Hz'),
}
CONCURRENCY = 4
TIMEOUT = 60        # 单次合成的超时秒数：连接卡死就放弃并重试，不会一直挂着
SAVE_EVERY = 200    # 每完成这么多句就存一次清单，中途被杀也不丢

# 多音字：语音合成容易读错的词，送去合成时换成同音字（屏幕上显示的文字不变）
FIX = {'背媳妇': '杯媳妇', '背呀背': '杯呀杯', '背人的': '杯人的', '长不了': '常不了', '数汤圆': '属汤圆', '瓷都': '瓷督',  # 1.8 新内容
       '重阳': '崇阳', '为异客': '维异客', '重九': '崇九',
       # 家长抽听结果（2026-11-27）：读错了 / 都错了
       '习相远': '习香远', '苟不教': '苟不叫', '教之道': '叫之道', '养不教': '养不叫',
       '当银钲': '荡银钲', '一行又一行': '一杭又一杭', '一行白鹭': '一杭白鹭',
       # 家长抽听结果 第二批（2026-11-27）
       '去那边': '去哪边', '红冠不用裁': '红冠不用才', '春朝': '春招', '乐羊子': '岳羊子',
       '当作': '荡作', '当成': '荡成', '老子': '老紫', '唐寅还给自己': '唐寅孩给自己',
       # 家长抽听结果 第三批（2026-11-29）：读错了 / 都错了
       '转了又转': '撰了又撰', '转石磨': '撰石磨', '转呀转': '撰呀撰', '之将暮': '之江暮', '乐陶陶': '勒陶陶',
       '为屈原': '卫屈原', '春将老': '春江老', '自在行': '自在形', '草长平湖': '草掌平湖', '乐社神': '勒社神',
       '折来喜作': '哲来喜作', '那堪': '哪堪', '意万重': '意万崇', '试卷孤篷': '试捲孤篷', '坐看云起': '坐瞰云起',
       '只为墙': '止为墙', '他背起书': '他卑起书', '亡赖': '无赖', '时一声': '时一笙', '白草折': '白草哲',
       '一曲抱村': '一区抱村', '远公传': '远公撰', '重五': '崇五', '还应说着': '孩应说着', '危冠': '危关',
       # 找不到同音字的：空一格，让它单独读这个字（单读时是常用读音）
       '冰霜少': '冰霜 少', '散作乾坤': '散 作乾坤'}


# "冬觉""午觉""睡一觉""睡十一觉"里的"觉"读 jiào，语音常读成 jué（家长 1.0 反馈）
JIAO = re.compile(r'(睡[一二两三四五六七八九十个大懒好长的午冬]{0,6}|[冬午])觉')


def tts_text(line):
    t = line.get('tts') or line['text']
    for a, b in FIX.items():
        t = t.replace(a, b)
    return JIAO.sub(r'\1叫', t.replace('睡觉觉', '睡叫叫'))


def key(line):
    voice = ROLES[line['role']]
    return hashlib.sha1(json.dumps([tts_text(line), *voice], ensure_ascii=False).encode()).hexdigest()[:12]


async def synth(line, path, sem):
    """生成一句配音，同时记下分词时间点（毫秒），读诗时用来让字逐个亮起。"""
    voice, rate, pitch = ROLES[line['role']]
    async with sem:
        for attempt in range(3):
            try:
                marks, audio = [], bytearray()

                async def run():
                    c = edge_tts.Communicate(tts_text(line), voice, rate=rate, pitch=pitch, boundary='WordBoundary')
                    async for ch in c.stream():
                        if ch['type'] == 'audio':
                            audio.extend(ch['data'])
                        elif ch['type'] == 'WordBoundary':
                            marks.append([round(ch['offset'] / 1e4), round(ch['duration'] / 1e4), ch['text']])
                await asyncio.wait_for(run(), TIMEOUT)
                if audio:
                    path.write_bytes(bytes(audio))
                    return marks
            except Exception as e:
                if attempt == 2:
                    print(f'  失败 {line["id"]}：{e!r}', flush=True)
            await asyncio.sleep(1 + attempt * 2)
    return None


async def main(script_path, out_dir):
    lines = json.loads(Path(script_path).read_text(encoding='utf-8'))
    out = Path(out_dir)
    out.mkdir(parents=True, exist_ok=True)
    manifest_path = out / '_manifest.json'
    manifest = json.loads(manifest_path.read_text(encoding='utf-8')) if manifest_path.exists() else {}
    unknown = sorted({l['role'] for l in lines} - ROLES.keys())
    if unknown:
        sys.exit(f'配音稿里有未定义的角色：{unknown}')
    todo = [l for l in lines
            if manifest.get(l['id'], {}).get('key') != key(l) or not (out / f'{l["id"]}.mp3').exists()]
    print(f'共 {len(lines)} 句，需要生成 {len(todo)} 句', flush=True)
    sem = asyncio.Semaphore(CONCURRENCY)
    def save():
        # 先写临时文件再改名，保证清单文件任何时候都是完整的
        tmp = manifest_path.with_suffix('.tmp')
        tmp.write_text(json.dumps(manifest, ensure_ascii=False, indent=1), encoding='utf-8')
        os.replace(tmp, manifest_path)

    done = 0

    async def one(l):
        nonlocal done
        marks = await synth(l, out / f'{l["id"]}.mp3', sem)
        if marks is not None:
            manifest[l['id']] = {'role': l['role'], 'text': l['text'], 'file': f'{l["id"]}.mp3', 'key': key(l), 'marks': marks}
        done += 1
        if done % SAVE_EVERY == 0:
            save()
        return marks

    results = await asyncio.gather(*(one(l) for l in todo))
    save()
    ok = sum(r is not None for r in results)
    print(f'完成 {ok} 句，失败 {len(todo) - ok} 句')


if __name__ == '__main__':
    if len(sys.argv) != 3:
        sys.exit(__doc__)
    asyncio.run(main(sys.argv[1], sys.argv[2]))
