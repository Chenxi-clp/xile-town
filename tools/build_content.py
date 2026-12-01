#!/usr/bin/env python3
"""内容打包：content/知识点/*.json（人写的稿子）→ web/public/content/（App 读的数据）+ 配音。

用法：tools/.venv/bin/python tools/build_content.py [--no-tts]

稿子里的一句话写成 ["角色", "文字"]，可选第三项写只在哪些档出现（如 "苗树"），第四项是选项
{"tts": "送去合成的文字", "py": "拼音覆盖，空格分隔"}。角色：旁白 旁白读诗 圆圆 团团 乌龟爷爷。
打包时每句话会变成 {role, text, a(配音文件名), py(每个字的拼音), marks(分词时间), b(档位)}。
"""
import asyncio, json, re, sys
from pathlib import Path
from pypinyin import pinyin, Style, load_phrases_dict

sys.path.insert(0, str(Path(__file__).resolve().parent))
import tts  # noqa: E402

ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT / 'content' / '知识点'
OUT = ROOT / 'web' / 'public' / 'content'
AUDIO = ROOT / 'web' / 'public' / 'audio' / 'v'
SCRIPT = ROOT / 'content' / '配音稿' / '知识点.json'
BAND = {'芽': 'sprout', '苗': 'seedling', '树': 'tree'}

# 拼音校对：pypinyin 读错的词（以小学课本为准）
load_phrases_dict({
    '为异客': [['wéi'], ['yì'], ['kè']], '少一人': [['shǎo'], ['yī'], ['rén']], '重阳': [['chóng'], ['yáng']],
    '小宝': [['huān'], ['lè']], '长寿': [['cháng'], ['shòu']], '还来就菊花': [['huán'], ['lái'], ['jiù'], ['jú'], ['huā']],
    '看守': [['kān'], ['shǒu']], '重阳糕': [['chóng'], ['yáng'], ['gāo']], '重阳节': [['chóng'], ['yáng'], ['jié']],
    '藏起来': [['cáng'], ['qǐ'], ['lái']], '藏起': [['cáng'], ['qǐ']], '躲藏': [['duǒ'], ['cáng']], '藏在': [['cáng'], ['zài']], '曲项': [['qū'], ['xiàng']], '一行白鹭': [['yì'], ['háng'], ['bái'], ['lù']],
    '长江': [['cháng'], ['jiāng']], '刘长卿': [['liú'], ['cháng'], ['qīng']], '很长': [['hěn'], ['cháng']], '鬓毛衰': [['bìn'], ['máo'], ['cuī']], '西塞山': [['xī'], ['sài'], ['shān']],
    '焜黄华叶衰': [['kūn'], ['huáng'], ['huā'], ['yè'], ['shuāi']], '老子': [['lǎo'], ['zǐ']],
    '乐羊子': [['yuè'], ['yáng'], ['zǐ']], '春朝': [['chūn'], ['zhāo']], '去那边': [['qù'], ['nǎ'], ['biān']],
})

voice_lines = {}
warnings = []


def is_line(x):
    return isinstance(x, list) and 2 <= len(x) <= 4 and isinstance(x[0], str) and x[0] in tts.ROLES and isinstance(x[1], str)


HUAN_AFTER = ('给', '书', '钱', '乡', '家', '来就', '原')   # 还给、还乡、还来就菊花（huán）
HUAN_BEFORE = ('归', '偿', '生', '日', '退', '交', '奉')  # 归还、一日还
SHAO4 = ('少年', '少女', '少壮', '少小', '少先队', '少爷')


def fix_polyphones(text, py):
    """家长抽听后（2026-11-27）统一校正的多音字拼音：还 少 似 重 行 当 教 相。"""
    for i, ch in enumerate(text):
        nxt, prv, nxt2 = text[i + 1:i + 2], text[i - 1:i], text[i + 1:i + 3]
        if ch == '还' and text[i - 2:i] == '唐寅':
            py[i] = 'hái'   # 唐寅还给自己的画：还=也
        elif ch == '还' and nxt == '给' and prv in ('', '，', '他') and text[i + 2:i + 3] != '了':
            py[i] = 'hái'   # “，还给你穿衣服”“他还给书院定规矩”：还=也
        elif ch == '还' and (text[i - 2:i] == '相与' or prv == '子' and nxt == '兮'):
            py[i] = 'huán'    # 飞鸟相与还、行与子还兮：还=回来
        elif ch == '还' and (nxt2 in ('不起', '你李') or re.search(r'(按时|准时|要|不用|就)$', text[:i]) and re.match(r'[，。！？]|啦', text[i + 1:])):
            py[i] = 'huán'    # 还不起、我还你李子、按时还、借了要还：还=归还
        elif ch == '还':
            huan = nxt in HUAN_AFTER or nxt2 in HUAN_AFTER or prv in HUAN_BEFORE or (prv == '我' and nxt in '，。？！；' )
            py[i] = 'huán' if huan else 'hái'
        elif ch == '少':
            py[i] = 'shào' if any(text[i:i + len(w)] == w for w in SHAO4) else 'shǎo'
        elif ch == '似':
            py[i] = 'shì' if nxt == '的' else 'sì'
        elif ch == '重' and nxt in ('阳', '九'):
            py[i] = 'chóng'
        elif ch == '行' and ((prv and prv in '一两几每') or nxt in ('列', '行')) and text[i - 1:i + 1] not in ('不行', '步行', '旅行', '先行', '一行人') and nxt != '书':   # prv 为空（句首）不算
            py[i] = 'háng' if text[i:i + 3] != '行行好' else py[i]
        elif ch == '当' and (nxt in ('作', '成', '做') or nxt2 == '银钲'):
            py[i] = 'dàng'
        elif ch == '教' and (text[i - 2:i] in ('苟不', '养不') or nxt2 == '之道'):
            py[i] = 'jiào'
        elif ch == '长' and nxt == '江':
            py[i] = 'cháng'   # 长江永远读 cháng
        elif ch == '衰' and text[i - 2:i] == '鬓毛':
            py[i] = 'cuī'     # 鬓毛衰
        elif ch == '衰' and prv == '叶':
            py[i] = 'shuāi'   # 焜黄华叶衰
        elif ch == '塞' and prv == '西' and nxt == '山':
            py[i] = 'sài'
        elif ch == '子' and (prv == '老' or text[i - 2:i] == '乐羊'):
            py[i] = 'zǐ'      # 老子（人名）lǎozǐ、乐羊子
        elif ch == '乐' and nxt2 == '羊子':
            py[i] = 'yuè'
        elif ch == '朝' and prv == '春':
            py[i] = 'zhāo'
        elif ch == '那' and text[i - 2:i] == '行人' or (ch == '那' and prv == '去' and nxt == '边'):
            py[i] = 'nǎ'      # 古诗里 那=哪
        elif ch == '相' and nxt in ('近', '远') and prv in ('性', '习'):
            py[i] = 'xiāng'


# ---------- 看上下文定读音：得 地 只 长 晃 了 着 倒 发 种 背 ----------
# 每个函数拿到这个字的前文 b、后文 a：返回拼音就改，返回 None 就保留原来的标注。
# b 用 re.search(...$) 看紧挨着的前几个字，a 用 re.match(...) 看紧接着的后几个字。
NUM = '一二两三四五六七八九十百千万几'


def py_de(b, a):
    '''得：默认是动词、形容词后面的 de；dé（得到）和 děi（我得走了）单独挑出来。'''
    if re.search(r'[觉记值认懂晓显舍免省使]$', b) or b.endswith('难') and re.match(r'[多很]', a):
        return 'de'                                   # 觉得 记得 值得；难得多（难很多）
    if b.endswith('不'):                              # 舍不得 de；不得了、眠不得 保留原标注
        return 'de' if re.search(r'[舍记怪恨巴]不$', b) else None
    if re.match(r'到处(?![理分罚置])', a):
        return 'de'                                   # 吹得到处都是
    if a.startswith('到') and re.search(r'[听看做照买拿够找摸闻吃赶办说学走飞跳抓追碰摘猜用收管查尝睡借抱]$', b):
        return 'de'                                   # 听得到、做得到（能不能做到）
    # dé：“得X”的词
    if re.match(r'到|意(?![外思])|奖|分(?![明开清散])|知|救|罪|胜|失(?![眠声])|当(?!场)|宜|道|逞|宠|势|志|益|病(?!倒)|利(?![落索])'
                r'|出(结论|答案)|天独厚|不偿失|鱼忘|陇望|偿所愿|来不易', a):
        return 'dé'
    # dé：“X得”的词和几句常引用的古诗文
    if (re.search(r'(获|取|赢|博|兼|各|患|难|然自|洋自|举两|安理|有应|无所|手可|纸上|闲识|寻|迎|赋|枋|楼台先|台，先|穿井|只)$', b)
            or re.search(r'(办法|努力)$', b) and a.startswith('来') or b.endswith('芳草') and a.startswith('归')
            or any(b.endswith(x) and re.match(y, a) for x, y in (
                ('自', '其'), ('报', '三春'), ('可', '永'), ('相', '益'), ('瓜', '瓜'), ('豆', '豆'), ('是多', '了')))
            or re.search(r'鱼儿?$', b) and re.match(r'了?水', a)
            or re.match(r'了(第|奖|冠军)', a)):
        return 'dé'
    if a.startswith('了'):                            # 改得了(liǎo) 是 de；有人得了土地 是 dé
        return 'dé' if re.search(r'(^|[，。！？：“我你他她它们人又还也就都])$', b) else 'de'
    # děi（必须）：只认很清楚的：一句开头，或主语、“就、还、也”后面，再接一个动作
    if (re.search(r'(^|[，。！？：；“我你他她它们咱就还也都总非可又先])$', b)
            and re.match(r'先|找|去|走|回|转|跟|吸收|比|快点|赶|早点|自己|好好|等|问|把|有|动|学会|想办法|慢慢|小心|注意|靠|带|请|帮|重新|再', a)
            or re.search(r'[总非]$', b)):
        return 'děi'
    if re.search(r'[㐀-鿿]$', b):
        return 'de'                                   # 跑得快、高兴得跳起来、看得见
    return None


def py_di(b, a):
    '''地：原标注全是 dì；前面是“怎么做”的词（慢慢地、认真地、一步一步地）时读 de。'''
    if re.match(r'[方球图基震区毯铁主盘址理势形位带]', a) or a.startswith('地'):
        return None
    if re.search(r'(小心)$', b) and re.match(r'[上滑]', a):
        return None                                   # 小心地上、小心地滑
    if re.search(r'(突然|忽然)$', b) and re.match(r'[上下里面]', a):
        return None                                   # 忽然地上冒出……
    reduplicated = (
        re.search(r'([㐀-鿿])\1$', b) and not re.search(r'(天天|年年|家家|处处|人人|片片|块块|亩亩|地地)$', b)  # 慢慢 高高兴兴 笑眯眯
        or re.search(r'([㐀-鿿]{2})\1$', b)           # 一步一步 呼噜呼噜
        or re.search(r'一(.)一.$|[一又]([㐀-鿿])\2$', b)  # 一下一下 一遍遍
    )
    word = re.search(
        r'(认真|开心|高兴|快乐|耐心|小心|专心|用心|热心|诚心|真诚|诚恳|安静|大声|小声|轻声|飞快|快速|迅速|拼命|用力|使劲|努力'
        r'|仔细|好奇|惊喜|惊讶|吃惊|悠闲|自由自在|不停|大胆|勇敢|从容|广泛|老实|勤快|热情|亲切|温柔|随便|自然|突然|忽然|安全'
        r'|简单|详细|平静|客气|礼貌|舒服|清楚|完整|聪明|着急|焦急|奇怪|兴奋|激动|骄傲|得意|害怕|难过|伤心|生气|满意|自豪|神气'
        r'|辛苦|顺利|整齐|端正|坚定|感激|关心|好心好意|尽情|清脆|响亮|婉转|七嘴八舌|由自主|群结队|有声有调|交叉|猛|很快|很慢|那么快|这么快|好意思|刚好|着弯|贯注|会神|惺忪|夸张|温和|谦虚|悦色|诚意|自在'
        r'|流星|完好|热烈|惊奇|感动|专注|干脆|郑重|虚心|真心|痛快|愉快|欢乐|幸福|友好|爽快|均匀|熟练|刻苦|勤奋|情不自禁|心满意足|迫不及待'
        r'|恋恋不舍|依依不舍|不知不觉|毫不犹豫|目不转睛|大摇大摆|兴高采烈|争先恐后|自快活|如自由|一五一十|三个两个|[一十]个|一根线|一个数'
        r'|[啪嗖砰嘣咚哗唰呼噌轰嘭扑]|[啪嗖砰嘣咚哗唰呼噌轰嘭”]”|——”)$', b)
    return 'de' if reduplicated or word else None


def py_zhi(b, a):
    '''只：量词读 zhī（两只、这只），“只是、只有”读 zhǐ（原标注多半已经是 zhǐ）。'''
    adverb = re.match(r'[是有要能好会得顾需见想看剩]', a)   # “这只是”“很多只能”里的只是副词
    if re.search(r'(万一|唯一|之一|专一|统一)$', b):
        return None
    if re.search(f'[{NUM}每]$', b):
        return 'zhī'                                  # 一只、两只、好几只、每只
    if a.startswith('身') or re.search(r'(船|形单影)$', b) and not adverb:
        return 'zhī'                                  # 只身、船只、形单影只
    if re.search(rf'([这那哪另整半]|无数|[很许好{NUM}]多|[{NUM}]只)$', b):
        return 'zhǐ' if adverb else 'zhī'             # 这只、哪只、一只只
    if re.search(r'[有像是了着来个到见给抓养画]$', b) and re.match(
            r'[小大老白黑黄红灰青花懒胖]{0,3}(鸟|鸡|鸭|鹅|猫|狗|兔|羊|虫|蚂蚁|蝴蝶|蜜蜂|蜻蜓|蛙|蜗牛|虎|鹿|熊|猴|蝉|鹤|燕|鹰|雁|乌|喜鹊|萤|狐|孔雀|螳|蝌蚪|帆|风筝)', a):
        return 'zhī'                                  # 有只大鸟、像只小猫
    return None


def py_chang(b, a):
    '''长：长大、家长读 zhǎng；很长、长长的、长江读 cháng。'''
    # 两个“长”连着：长长的 cháng cháng；长长了 zhǎng cháng
    if a.startswith('长') and not re.search(r'[越家班队校]$', b) and not re.match(r'长[大高出成满]', a):
        return 'zhǎng' if re.match(r'长[了啦]', a) else 'cháng'
    if b.endswith('长') and not re.search(r'(越|[家班队校])长$', b) and not re.match(r'[大高出成满]', a):
        return 'cháng'
    # 固定读 cháng 的词
    if (re.match(rf'江|城|安(?!全)|啸|歌行|歌怀|恨春|郊|夏(?!天)|短|度|久|寿|命|处(?!长)|方[形体]|竿|袖|裤|凳|椅|廊|袍|征|途|期|远|风破|天一色|腿(白鹤|的|短)|杆|颈|带子|嘴一|[{NUM}]+(米|尺|丈|公里|里)', a)
            or re.search(r'[的着]$', b) and re.match(r'脖子|鼻子|胡子|胡须', a)
            or re.search(r'(擅|特|专|拉|拉得|伸|拖|加|细又)$', b) and not re.match(r'[大高出成满着在]', a)
            or re.search(r'(取|一|有|是)$', b) and re.match(r'补短|一短|有短|还是短', a)
            or b.endswith('生在') and a.startswith('平')):          # 发生在长平
        return 'cháng'
    # 固定读 zhǎng 的词
    if (re.match(r'大|出|高|成|满|着|胖|壮|齐|熟|个子|辈|者|老|相|势|兄|官|孙|得', a)
            or re.search(r'[家班队校村市县部师首团组生成助增兄滋]$', b) and not a.startswith('的')
            or b.endswith('多') and a.startswith('毛')):             # 兽身上多长毛
        return 'zhǎng'
    # “长”在说长短：很长、最长、越拉越长、这么长
    if b.endswith('越') and a.startswith('越'):
        return 'zhǎng'                                # 越长越高：这个是生长
    if (re.search(r'(很|最|太|更|变|越|[这那多]么|有多|比较|挺|真)$', b) and not re.search(r'(怎么|什么要)$', b)
            or re.search(r'(又细又|又高又)$', b) or b.endswith('又') and a.startswith('又')      # 又长又宽
            or b.endswith('好') and not b.endswith('好好') and re.match(r'[的呀]', a)
            or b.endswith('是多') and re.match(r'[呀呢啊？]', a)):
        return 'cháng'
    # 影子长、白天长、时间长了（后面就停顿了）
    if re.match(r'$|[，。！？；、”了啦吗呢的]', a) and (
            re.search(r'(一样|尺|米|公里|寸|丈|影子|白天|夜晚|黑夜|时间|脖子|腿|夏日|日|非常|特别)(也)?$', b)
            or re.search(r'白天[^。！？]{0,6}$', b)                           # 白天一天比一天长
            or re.search(r'有[时的]$', b) and re.match(r'，有[时的]', a)):    # 有时长，有时短
        return 'cháng'
    return None


def py_huang(b, a):
    '''晃：摇晃、晃一晃读 huàng；“时间一晃”“晃眼”“亮晃晃”读 huǎng。'''
    if (a.startswith('眼')
            or re.search(r'[明亮白银金]$', b) and a.startswith('晃')       # 亮晃晃的第一个晃
            or re.search(r'[明亮白银金]晃$', b)                            # 第二个晃
            or re.search(r'(时间|日子|岁月)一$', b)
            or b.endswith('一') and re.match(rf'就?过去|就?是?[{NUM}好多]+年', a)):
        return 'huǎng'
    return 'huàng'


def py_le(b, a):
    '''了：了不起、受不了、知了读 liǎo；做错了事、证明了读 le。'''
    if (re.match(r'(不起|不得|解|如指掌)', a) or b.endswith('不') or a.startswith('然') and re.search(r'(一目|了)$', b)
            or re.search(r'[受改办管吃做走跑动忘顾拦挡经担忍少赢]得$', b)):
        return 'liǎo'
    if b.endswith('知') and not re.search(r'[通得告早先才就都也我你他她]知$', b):
        return 'liǎo'                                 # 知了（蝉）
    if a.startswith('事') and re.search(r'[坏错出]$', b) or re.search(r'[证说发看讲写分查]明$', b):
        return 'le'
    return None


def py_zhe(b, a):
    '''着：睡着、着急、着火读 zháo；为别人着想读 zhuó；其余（拿着、靠着）读 zhe。'''
    if (b.endswith('睡') and not re.match(r'凉快|舒服|很|真|觉|睡', a)
            or b.endswith(('噎', '吓'))
            or b.endswith(('找', '猜')) and re.match(r'[了啦]', a)
            or re.search(r'(火星点|眠正|一点就)$', b) or b.endswith('点') and re.match(r'了[，。！？]', a)
            or re.search(r'[摸够找睡用买看抓追碰吃见管顾怪犯穿点][不得]$', b) and not a.startswith('边')   # 摸不着、睡得着
            or re.match(r'急(?![匆急流促])', a) and not re.search(r'[听跟等忙穿]$', b)
            or re.match(r'火(?![炉焰苗堆把光星花盆锅])', a) and (b.endswith('看看') or not re.search(r'[冒看烤围守对生拿举盯顺沿朝向提端吹扇借映]$', b))
            or re.match(r'凉(?![快意爽水风鞋席亭气凉])', a) and not re.search(r'[带看闻吹冒照]$', b)
            or re.match(r'迷(?![人雾宫路])', a)):
        return 'zháo'
    if (a.startswith('想') and not a.startswith('想办') and re.search(r'[为替][^，。！？]{0,6}$', b)   # 为别人着想
            or re.search(r'(衣|附|沉|执)$', b)                         # 衣着、附着、沉着、执着
            or re.match(r'装|陆|重(?![重东物担行的])', a) and not re.search(r'[握牵拉背挥拿抱看听戴穿]$', b)
            or b.endswith('从') and a.startswith('手')):
        return 'zhuó'
    return 'zhe'


def py_dao(b, a):
    '''倒：摔倒、房子倒了读 dǎo；倒水、倒影、倒过来读 dào。'''
    if a.startswith('春寒'):
        return 'dào'                                  # 倒春寒
    if (re.search(r'[摔跌绊滑翻吹推撞压打锯砍扑晕病累吓难跪卧刮冲歪斜踢震问击碰挤拜迷晒]$', b) and not re.match(r'[影映水茶油]', a)
            or re.search(r'[吹推打锯冲刮撞压]不$', b)
            or re.match(r'(下(?!去)|塌|闭|霉|地(?!上的)|西歪|向一边)', a)
            or re.search(r'(会|容易|不|就|房子|墙|树|东西)$', b) and re.match(r'($|[，。！？”]|[了啦][，。！？”]|[了啦]$)', a)):
        return 'dǎo'
    if re.match(r'(水|茶|油|酒|进|入|出|掉|回|过|着|影|立|映|挂|数|退|流|满|是)', a):
        return 'dào'
    return None


def py_fa(b, a):
    '''发：头发、理发读 fà（石头发光、长发芽读 fā）。'''
    if a.startswith('着'):
        return 'fā'                                   # 散发着香味
    if (re.search(r'(头|理|黑|白|毛|秀|鬓|雪|鹤|华|辫)$', b) and not re.search(r'[石木骨舌馒枕拳指]头$|[回抬低点摇转开]头$|[明雪]白$', b)
            and not re.match(r'[现芽光出亮抖热生射明展起呆]', a)):
        return 'fà'
    return None


def py_zhong(b, a):
    '''种：种树、种地（动词）读 zhòng；一种、种子读 zhǒng。'''
    if b.endswith('芒'):
        return None                                   # 芒种
    if a.startswith(('子', '类')) or re.search(r'[品物各良选蚕]$', b):
        return 'zhǒng'                                # 种子、种类、品种
    if (a.startswith('一种') and not re.search(f'[{NUM}这那哪]$', b)
            or b.endswith('种一') and not re.search(f'[{NUM}这那哪]种一$', b)):
        return 'zhòng'                                # 种一种
    if b.endswith('一') and re.match(r'(下去|就活)', a):
        return 'zhòng'
    if b.endswith('多') and re.match(r'(树|菜|花草)', a) and not re.search(r'[很许好]多$', b):
        return 'zhòng'                                # 多种树
    if re.search(f'([{NUM}这那哪每某多少同此样各另有]|几)$', b):
        return 'zhǒng'
    if re.match(r'(树|花|地|田|菜|豆|瓜|稻|麦|桑|菊|竹|柳|杏|桃|葱|蒜|草|庄稼|粮|玉|秧|荷|莲|麻|早稻|晚稻|植|东西|下|上|在|了|过|着|得|好|成|活|满|到|进|出|回院|土里|很多|的是|鞋|'
                rf'什么|多少|两次|[{NUM}][棵颗粒盆次季株])', a):
        return 'zhòng'
    if (b.endswith(('亲手', '是')) and a.startswith('种子')) or b.endswith('越') and a.startswith('越'):
        return 'zhòng'                                # 亲手种种子、越种越多
    if (re.search(r'(学|爱|接着|换着|来|会|要|想|去|能|亲手|自己|自家|一起|天天|春天|里|谁|苦|耕|抢|春|收|又收又|[我他她你])$', b)
            and re.match(r'($|[，。！？；、”]|的|吗|啦|呀)', a)):
        return 'zhòng'
    return None


def py_bei(b, a):
    '''背：背书包、背着柴（驮东西）读 bēi；背书、背后、背对太阳读 bèi。'''
    if (re.match(r'(书包|背包|包|走(?!了出)|负|篓|筐|柴|米|重物|东西|行李|大石|回来|回家|得动|不动|得太重|得歪|了(叶|石|花生))', a)
            or b.endswith('背') and a.startswith('包')
            or re.match(r'起(书|柴|包|小|行|草|药|米|东西|筐|篓)', a)
            or re.match(r'着(?!手|太阳|对|光|阳|人|一点|背|唐诗|古诗|课文).', a) and not re.search(r'(转到了?|边)$', b)
            or re.match(r'着[；。！]', a) and b.endswith('是')
            or re.search(r'[他她它]$', b) and re.match(r'上[一几]', a)
            or re.search(r'[也就]$', b) and re.match(r'上[，。！]', a)):
        return 'bēi'
    return None


# ---------- 2026-11-27 AI 全量拼音检查后补的规则（旁白读诗不动） ----------
JIAO4_AFTER = r'教(育|室|训|授|练|堂|师|养|化|导|材|科书|学(?!生|相长)|案|宗|徒|义)'
JIAO4_BEFORE = r'(请|宗|家|受|管|领|指|讨|求|施|身|言传身|因材施|有|苟不|养不)$'
SHU3_AFTER = r'(一数|到|着|星|不|得|对|了|完|啊|也|脚|脑|时间|荷|砖|雪|几|，|数|九|雷)'
SHU3_BEFORE = r'(我|你|他|再|先|来|想|会|们|起|也|去|能|该|要|慢慢|一起)$'
ZHUAN_NEXT_NO = r'(身|头|到|弯|眼|告|向|入|而|变|晴|凉|移|回|过|成|给|述|载|学|机|折|手|交|让|化|运|账)'
ZHUAN_PREV = (r'(一直|慢慢|天天|常常|怎么|拉着|绕着地球|绕地球|水车|石磨|勺子|小勺|陀螺|地球|月亮|门轴|指南针|风车'
              r'|了又|圈地|格地|地|呀|啊)$')
ZHUAN_NEXT = r'(呀转|啊转|了又转|一圈|一整圈|圈|动|起来|石磨|个不停)'
GAN4_AFTER = r'(活|什么|嘛|啥|事|劲|部|练|得好|得漂亮|起活|完活)'
GAN4_BEFORE = r'(能|苦|实|才|树|骨|主|真|大|重|会)$'
YUE_AFTER = r'乐(声|器|曲|队|谱|师|章|团|音)'
YUE_BEFORE = r'(音|奏|民|配|管弦|器)乐'


def fix_more(role, text, py):
    """落 教 数 划 肚 转 干 弹 乐 泊 芾 空气 场 都 传 重：AI 检查后统一补的读法。"""
    if role == '旁白读诗':
        return
    for i, ch in enumerate(text):
        b, a = text[:i], text[i:]      # a 含这个字本身
        nx = text[i + 1:]
        if ch == '落':
            py[i] = 'là' if re.match(r'落下(了)?(东西|书|作业|书包|帽子)|落了东西', a) or text[i - 2:i + 1] == '丢三落' or text[i - 1:i + 2] == '落四' else 'luò'
        elif ch == '教':
            py[i] = 'jiào' if re.match(JIAO4_AFTER, a) or re.search(JIAO4_BEFORE, b) or nx.startswith('之道') else 'jiāo'
        elif ch == '数':
            if re.search(r'[个的奇偶整分少多总岁倍函基次天人]$', b) and not re.match(r'[着一]', nx) or re.match(r'数(字|学|量|目|据|码|列|值|词|十|百|千)', a):
                py[i] = 'shù'
            elif re.match(SHU3_AFTER, nx) or re.search(SHU3_BEFORE, b) or b.endswith('数一') or b.endswith('数') and nx.startswith('的'):
                py[i] = 'shǔ'
        elif ch == '划':
            py[i] = 'huà' if re.search(r'[计规策筹谋刻区笔]$', b) or re.match(r'(分|归|清|定|拨|一(?!划|下))', nx) and not re.search(r'[轻使]$', b) and not nx.startswith('一下') else 'huá'
        elif ch == '肚' and nx[:1] in ('子', '皮', '脐', '里'):
            py[i] = 'dù'
        elif ch == '转' and not re.match(ZHUAN_NEXT_NO, nx) and (re.match(ZHUAN_NEXT, nx) or re.search(ZHUAN_PREV, b)):
            py[i] = 'zhuàn'
        elif ch == '干':
            py[i] = 'gàn' if re.match(GAN4_AFTER, nx) or re.search(GAN4_BEFORE, b) else 'gān'
        elif ch == '弹':
            py[i] = 'dàn' if re.search(r'[子炮导枪]$', b) or re.match(r'[弓药丸珠壳]', nx) else 'tán'
        elif ch == '乐':
            if text[i:i + 4] == '乐山乐水' or text[i - 2:i + 2] == '山乐水' and text[i - 3:i - 2] == '乐':
                py[i] = 'yào'                       # 乐山乐水：仁者乐山，智者乐水
            elif text[i - 1:i] == '的' and re.search(r'乐[”"]?的$', b):
                py[i] = py[b.rindex('乐', 0, i)]    # “快乐”的乐、音乐的乐：跟前面那个乐一样
            elif text[i - 1:i] == '的' and re.search(r'乐山乐水[”"]?的$', b):
                py[i] = 'yào'
            elif re.match(YUE_AFTER, a) or re.search(YUE_BEFORE, text[:i + 1]) or a.startswith('乐羊子'):
                py[i] = 'yuè'
            else:
                py[i] = 'lè'                        # 快乐 小宝 丰乐亭 都读 lè
        elif ch == '泊':
            py[i] = 'pō' if b.endswith('湖') else 'bó'   # 停泊 泊船 / 湖泊
        elif ch == '芾' and b.endswith('米'):
            py[i] = 'fú'
        elif ch == '空' and nx.startswith('气'):
            py[i] = 'kōng'
        elif ch == '场' and re.search(r'[一二三四五六七八九十两]$', b) and nx[:1] not in tuple('雨雪风霜雾火灾病梦闹'):
            py[i] = 'chǎng'                         # 一场考试、赢两场；一场雨 仍读 cháng
        elif ch == '都':
            py[i] = 'dū' if re.search(r'[首成京古国建迁]$', b) or re.match(r'都(城|市|江堰)', a) else 'dōu'
        elif ch == '传' and (nx.startswith('》') or re.match(r'传(记|略)', a) or re.search(r'[自列本]$', b)):
            py[i] = 'zhuàn'                         # 《史记·淮阴侯列传》
        elif ch == '传' and py[i] == 'zhuàn':
            py[i] = 'chuán'
        elif ch == '重':
            if nx.startswith('重') and text[i + 2:i + 3] == '叠':
                py[i] = 'chóng'
            elif nx.startswith('重') or b.endswith('重') and text[i - 2:i - 1] != '重' and False:
                py[i] = 'zhòng'                     # 重重地、重重报答
            elif b.endswith('重') and text[i - 2:i - 1] == '重' and text[i - 3:i - 1] != '重叠':
                py[i] = 'zhòng'
            elif re.search(r'[一万几千九层]$', b) and not re.match(r'[要量心点大视病伤]', nx) or re.match(r'重(新|复|来|逢|叠|游|现|五|阳|九)', a):
                py[i] = 'chóng'                     # 一重又一重、万重山、重五、重新


CONTEXT_RULES = {'得': py_de, '地': py_di, '只': py_zhi, '长': py_chang, '晃': py_huang, '了': py_le,
                 '着': py_zhe, '倒': py_dao, '发': py_fa, '种': py_zhong, '背': py_bei}


def fix_context(role, text, py):
    '''按前后文校正常见多音字。古诗原文（旁白读诗）读法和白话不同，一律不动。'''
    if role == '旁白读诗':
        return
    for i, ch in enumerate(text):
        if ch in CONTEXT_RULES:
            p = CONTEXT_RULES[ch](text[:i], text[i + 1:])
            if p:
                py[i] = p


# 按词改拼音（家长抽听结果 2026-11-29 等）：这些词出现在任何句子里（包括古诗），里面的字一律按这里读
WORD_PY = {
    # 1.8 新内容：AI 核对拼音（2026-11-29）
    # 1.8.2 成语解释句
    '教孩': {'教': 'jiāo'},
    '还回去': {'还': 'huán'},
    '哭得很': {'得': 'de'},
    '数别': {'数': 'shǔ'},
    '转哭为笑': {'转': 'zhuǎn', '为': 'wéi'},
    '好学生': {'好': 'hǎo'},
    '长得好': {'长': 'zhǎng', '得': 'de', '好': 'hǎo'},
    '跑得更': {'得': 'de'},
    '重重报': {'重': 'zhòng'},
    '为主人': {'为': 'wèi'},
    '急得像': {'得': 'de'},
    '水倒下': {'倒': 'dào'},
    '长得很': {'长': 'zhǎng', '得': 'de'},
    '玩得开': {'得': 'de'},
    '长不了': {'长': 'cháng'},
    '红脸，长胡子': {'长': 'cháng'},
    '身子转': {'转': 'zhuàn'},
    '睡着不舒服': {'着': 'zhe'},
    '不好好': {'好': 'hǎo'},
    '没有还': {'还': 'huán'},
    '无还': {'还': 'huán'},
    '倒豆子': {'倒': 'dào'},
    '数汤圆': {'数': 'shǔ'},
    '数一个': {'数': 'shǔ'},
    '数下来': {'数': 'shǔ'},
    '背媳妇': {'背': 'bēi'},
    '背人': {'背': 'bēi'},
    '背呀背': {'背': 'bēi'},
    '转了一圈': {'转': 'zhuàn'},
    '属相': {'相': 'xiàng'},
    '当笔用': {'当': 'dàng'},
    '能当药': {'当': 'dàng'},
    '瓷都': {'都': 'dū'},
    '长柄': {'长': 'cháng'},
    '长脸长鬃毛': {'长': 'cháng'},
    '修多长': {'长': 'cháng'},
    '西藏': {'藏': 'zàng'},
    '数日子': {'数': 'shǔ'},
    '应节': {'应': 'yìng'},
    '数一数': {'数': 'shǔ'},
    '一个一个数': {'数': 'shǔ'},
    '数东西': {'数': 'shǔ'},
    '怎么数': {'数': 'shǔ'},
    '指着数': {'着': 'zhe', '数': 'shǔ'},
    '种种子': {'种': 'zhòng'},
    '种子。': {'种': 'zhǒng'},
    '看看家里': {'看': 'kàn'},
    '记得还': {'还': 'huán'},
    '教学相长': {'教': 'jiào'}, '长文': {'长': 'cháng'}, '可以为错': {'为': 'wéi'}, '兴高采烈': {'兴': 'xìng'}, '的“兴”': {'兴': 'xìng'},
    '高兴的兴': {'兴': 'xìng'}, '种，是播种': {'种': 'zhòng'}, '露出来': {'露': 'lòu'}, '李峤': {'峤': 'qiáo'}, '知还': {'还': 'huán'},
    '芯长了': {'长': 'cháng'}, '太阳转': {'转': 'zhuàn'}, '着转': {'转': 'zhuàn'}, '勺子转': {'转': 'zhuàn'}, '自由地转': {'转': 'zhuàn'},
    '空房间': {'空': 'kōng'}, '一场大宴会': {'场': 'chǎng'}, '乐器': {'乐': 'yuè'}, '白草折': {'折': 'zhé'}, '还休': {'还': 'huán'},
    '时还读': {'还': 'hái'}, '道狭草木长': {'长': 'cháng'}, '绕舍': {'舍': 'shè'}, '欲还观': {'还': 'huán'}, '无处': {'处': 'chù'},
    '教儿且覆': {'教': 'jiào'}, '将军': {'将': 'jiāng'}, '亡赖': {'亡': 'wú'}, '四更': {'更': 'gēng'}, '五更': {'更': 'gēng'},
    '三更': {'更': 'gēng'}, '二更': {'更': 'gēng'}, '打更': {'更': 'gēng'}, '一扇风': {'扇': 'shàn'}, '还应说着': {'还': 'hái'},
    '茶当酒': {'当': 'dàng'}, '危冠': {'冠': 'guān'}, '曲尘': {'曲': 'qū'}, '明朝端午': {'朝': 'zhāo'},
    '转了又转': {'转': 'zhuàn'}, '转石磨': {'转': 'zhuàn'}, '转呀转': {'转': 'zhuàn'}, '朝烟': {'朝': 'zhāo'}, '之将暮': {'将': 'jiāng'},
    '乐陶陶': {'乐': 'lè'}, '明朝又一年': {'朝': 'zhāo'}, '为屈原': {'为': 'wèi'}, '春将老': {'将': 'jiāng'}, '薄言': {'薄': 'bó'},
    '薄暮': {'薄': 'bó'}, '到得还来': {'还': 'huán'}, '自在行': {'行': 'xíng'}, '不用裁': {'裁': 'cái'}, '草长平湖': {'长': 'zhǎng'},
    '一曲抱村': {'曲': 'qū'}, '乐社神': {'乐': 'lè'}, '折来喜作': {'折': 'zhé'}, '还萱草': {'还': 'huán'}, '冰霜少': {'少': 'shǎo'},
    '那堪': {'那': 'nǎ'}, '意万重': {'重': 'chóng'}, '试卷孤篷': {'卷': 'juǎn'}, '画栋朝飞': {'朝': 'zhāo'}, '远公传': {'传': 'zhuàn'},
    '当糗粮': {'当': 'dàng'}, '重五': {'重': 'chóng'}, '坐看云起': {'看': 'kàn'}, '只为墙': {'只': 'zhǐ'}, '他背起书': {'背': 'bēi'},
    '看店': {'看': 'kān'}, '看门': {'看': 'kān'}, '看家': {'看': 'kān'}, '露一手': {'露': 'lòu'}, '散作乾坤': {'散': 'sàn'},
}

# 配音跟着拼音走：这些字拼音标的是这个读音时，送去配音的文字换成同音字（语音合成常把它们读成另一个音）。
# 例：转 zhuàn → 撰、朝 zhāo → 招。屏幕上显示的字不变。
# 排在最后生效（盖过前面「看家 kān」这类词）
WORD_PY.pop('看看家里', None); WORD_PY['看看家里'] = {'看': 'kàn'}

VOICE_BY_PY = {'转': ('zhuàn', '撰'), '朝': ('zhāo', '招'), '还': ('huán', '环'), '露': ('lòu', '漏'), '看': ('kān', '刊'),
               '更': ('gēng', '耕'), '薄': ('bó', '博'), '当': ('dàng', '荡'), '扇': ('shàn', '善')}


def apply_word_py(text, py):
    for w, chars in WORD_PY.items():
        start = text.find(w)
        while start >= 0:
            for j, ch in enumerate(w):
                if ch in chars:
                    py[start + j] = chars[ch]
            start = text.find(w, start + 1)


def convert_line(x):
    role, text = x[0], x[1]
    bands = x[2] if len(x) > 2 and isinstance(x[2], str) else ''
    opt = x[-1] if isinstance(x[-1], dict) else {}
    line = {'role': role, 'text': text}
    py = [p[0] for p in pinyin(text, style=Style.TONE, errors=lambda s: [[''] for _ in s])]
    for m in tts.JIAO.finditer(text):
        py[m.end() - 1] = 'jiào'
        if text[m.end():m.end() + 1] == '觉':
            py[m.end()] = 'jiào'
    fix_polyphones(text, py)
    # 分词会把"东西藏起来"切成"西藏"：藏后面跟"起在着了"、前面是"躲收埋"时读 cáng
    for i, ch in enumerate(text):
        if ch == '藏' and (text[i + 1:i + 2] in ('起', '在', '着', '了', '好') or text[i - 1:i] in ('躲', '收', '埋', '隐', '珍')):
            py[i] = 'cáng'
    fix_context(role, text, py)
    fix_more(role, text, py)
    if opt.get('py'):
        over = opt['py'].split()
        han = [i for i, ch in enumerate(text) if re.match(r'[㐀-鿿]', ch)]
        if len(over) != len(han):
            warnings.append(f'拼音个数不对：{text}')
        for i, p in zip(han, over):
            py[i] = p
    apply_word_py(text, py)      # 家长抽听定下的读法最后生效，盖过上面的自动规则和逐句标注
    # 配音用的文字：稿子里写了 tts 就用它；否则按拼音把容易读错的字换成同音字
    if opt.get('tts'):
        line['tts'] = opt['tts']
    else:
        t = [VOICE_BY_PY[ch][1] if ch in VOICE_BY_PY and py[i] == VOICE_BY_PY[ch][0] else ch for i, ch in enumerate(text)]
        if ''.join(t) != text:
            line['tts'] = ''.join(t)
    a = tts.key(line)
    voice_lines[a] = {'id': a, 'role': role, 'text': text, **({'tts': line['tts']} if line.get('tts') else {})}
    out = {'role': role, 'text': text, 'a': a, 'py': py}
    if opt.get('do'):
        out['do'] = opt['do']
    if bands:
        out['b'] = [BAND[c] for c in bands if c in BAND]
    return out


def walk(x):
    if is_line(x):
        return convert_line(x)
    if isinstance(x, list):
        return [walk(i) for i in x]
    if isinstance(x, dict):
        # 零件的缩放 s 必须是数字（写稿时曾把颜色、季节参数错写进 s，画面会出错）
        if x.get('art') and 's' in x and not isinstance(x['s'], (int, float)):
            warnings.append(f"零件 {x['art']} 的 s 不是数字：{x['s']}（颜色、季节要写在 arg 里）")
        return {k: walk(v) for k, v in x.items()}
    return x


def summary(it):
    s = {k: it[k] for k in ('id', 'module', 'title', 'date', 'season', 'bands', 'lifeEducation', 'cover', 'group', 'alsoIn', 'coPlay', 'order') if k in it}
    s['titleLine'] = it.get('titleLine')
    return s


def attach_marks(x, manifest):
    if isinstance(x, dict):
        if 'a' in x and 'role' in x and x['a'] in manifest and manifest[x['a']].get('marks'):
            x['marks'] = manifest[x['a']]['marks']
        for v in x.values():
            attach_marks(v, manifest)
    elif isinstance(x, list):
        for v in x:
            attach_marks(v, manifest)


def main():
    # --check 目录：只检查这个目录里的稿子（写稿助手先写到 content/新稿/），不配音、不写任何输出
    check = Path(sys.argv[sys.argv.index('--check') + 1]) if '--check' in sys.argv else None
    if not check:
        (OUT / 'items').mkdir(parents=True, exist_ok=True)
    items, pending = [], []
    for f in sorted((check or SRC).glob('*.json')):
        try:
            raw = json.loads(f.read_text(encoding='utf-8'))
        except json.JSONDecodeError as e:
            sys.exit(f'{f.name} 格式错误：{e}')
        if raw.get('needsParentReview'):
            pending.append(raw['title'])
            if not check:
                continue  # 家长审过（删掉这个字段）以后才配音、才放进 App；--check 时照样检查
        if 'titleLine' not in raw:
            raw['titleLine'] = ['旁白', raw['title']]
        it = walk(raw)
        items.append(it)
    if check:
        print(f'检查 {len(items)} 个稿子（{check}），没有写任何输出')
        if pending:
            print('  标了等家长审稿：', '、'.join(pending))
        for w in warnings:
            print('  注意：', w)
        return
    SCRIPT.write_text(json.dumps(list(voice_lines.values()), ensure_ascii=False, indent=0), encoding='utf-8')
    if '--no-tts' not in sys.argv:
        asyncio.run(tts.main(str(SCRIPT), str(AUDIO)))
    manifest_path = AUDIO / '_manifest.json'
    manifest = json.loads(manifest_path.read_text(encoding='utf-8')) if manifest_path.exists() else {}
    missing = [a for a in voice_lines if a not in manifest]
    for it in items:
        attach_marks(it, manifest)
        (OUT / 'items' / f"{it['id']}.json").write_text(json.dumps(it, ensure_ascii=False, separators=(',', ':')), encoding='utf-8')
    (OUT / 'index.json').write_text(json.dumps({'items': [summary(i) for i in items]}, ensure_ascii=False, indent=0), encoding='utf-8')
    print(f'知识点 {len(items)} 个，配音 {len(voice_lines)} 句，缺配音 {len(missing)} 句')
    if pending:
        print('  等家长审稿（暂不配音、不放进 App）：', '、'.join(pending))
    for w in warnings:
        print('  注意：', w)


if __name__ == '__main__':
    main()
