#!/usr/bin/env python3
"""按定稿清单生成待写队列 content/清单/待写队列.json（每条带 id、类型、清单里的资料、是否已写）。

id 规则：poem-/idiom-/story- 加题目的拼音（去掉括号和标点）。寓言类成语和故事共用一份稿子（设计文档 9.4）：
这类成语不单独成条，写在对应故事里（alsoIn: ["idiom"]）。
用法：tools/.venv/bin/python tools/build_queue.py
"""
import json, re
from pathlib import Path
from pypinyin import lazy_pinyin

ROOT = Path(__file__).resolve().parent.parent
L = ROOT / 'content' / '清单'
DONE = {p.stem for d in ('知识点', '新稿') for p in (ROOT / 'content' / d).glob('*.json')}  # 新稿：写好了、还没并进 App 的


def pid(prefix, title):
    t = re.sub(r'（[^）]*）|\([^)]*\)', '', title)
    t = re.sub(r'[^一-鿿]', '', t)
    return f'{prefix}-' + ''.join(lazy_pinyin(t))


poems = json.loads((L / '诗词300.json').read_text(encoding='utf-8'))
idioms = json.loads((L / '成语500.json').read_text(encoding='utf-8'))
stories = json.loads((L / '故事300.json').read_text(encoding='utf-8'))
shared = {s['idiom'] for s in stories if s.get('idiom')}
q, seen = [], set()
for p in poems:
    i = pid('poem', p['t'])
    if p['t'].endswith('）') and '其' in p['t']:
        i += ''.join(lazy_pinyin(re.sub(r'[^一-鿿]', '', p['t'].split('（')[1])))
    while i in seen:
        i += 'x'
    seen.add(i)
    q.append({'id': i, 'kind': 'poem', 'title': p['t'], 'group': p['g'], 'band': p['b'], 'data': p})
for c in idioms:
    if c['w'] in shared:
        continue
    i = pid('idiom', c['w']); seen.add(i)
    q.append({'id': i, 'kind': 'idiom', 'title': c['w'], 'group': c.get('theme') or c['kind'], 'band': c['b'], 'data': c})
for s in stories:
    i = pid('story', s['name'])
    while i in seen:
        i += 'x'
    seen.add(i)
    q.append({'id': i, 'kind': 'story', 'title': s['name'], 'group': s['group'], 'band': s['b'], 'data': s,
              'alsoIdiom': s['idiom'] if s.get('idiom') in {c['w'] for c in idioms} else ''})
# 故事清单里和成语讲同一件事的：不另写，成语那篇加 alsoIn: ["story"]，同时出现在故事屋（2026-11-27）
SAME = {'story-paodingjieniu': 'idiom-paodingjieniu', 'story-bolexiangma': 'idiom-bolexiangma',
        'story-yangyoujibaifabaizhong': 'idiom-baibuchuanyang', 'story-zoujifengqiwangnajian': 'idiom-mentingruoshi',
        # 节日那篇已经把传说当主线讲了（家长审过端午等），神话和成语那篇讲过的也不重复
        'story-huanjingdenggao': 'festival-chongyang', 'story-quyuanyuduanwu': 'festival-duanwu',
        'story-zaowangyeshangtian': 'festival-xiaonian', 'story-labazhou': 'festival-laba', 'story-longtaitou': 'festival-longtaitou',
        'story-dayuzhishui': 'idiom-dayuzhishui', 'story-houyisheri': 'idiom-yishejiuri',
        # 讲诗人写这首诗的故事：并进那首诗里（诗那篇加 alsoIn story）
        'story-baijuyidalinsitaohua': 'poem-dalinsitaohua', 'story-wanganshichunfengyoulvjiangnanan': 'poem-pochuanguazhou'}
for x in q:
    if x['id'] in SAME:
        x['sameAs'] = SAME[x['id']]
for x in q:
    x['done'] = x.get('sameAs') in DONE or x['id'] in DONE or (x.get('alsoIdiom') and pid('idiom', x['alsoIdiom']) in DONE)
(L / '待写队列.json').write_text(json.dumps(q, ensure_ascii=False, indent=0), encoding='utf-8')
n = sum(not x['done'] for x in q)
print(f'队列 {len(q)} 条，已写 {len(q) - n}，待写 {n}（诗 {sum(x["kind"] == "poem" and not x["done"] for x in q)}，'
      f'成语 {sum(x["kind"] == "idiom" and not x["done"] for x in q)}，故事 {sum(x["kind"] == "story" and not x["done"] for x in q)}）')
