import sys; sys.path.insert(0,'~/Desktop/idea/国学启蒙App/tools')
from lists_poems import P
from poems_batch2 import P2
from collections import Counter
A=P+P2
JQ='立春 雨水 惊蛰 春分 清明 谷雨 立夏 小满 芒种 夏至 小暑 大暑 立秋 处暑 白露 秋分 寒露 霜降 立冬 小雪 大雪 冬至 小寒 大寒'.split()
JR='春节 元宵 龙抬头 清明 端午 七夕 中元 中秋 重阳 冬至 腊八 小年 除夕'.split()
c=Counter(p[5] for p in A)
print('total',len(A),len(P2))
print('节气',{k:c[k] for k in JQ})
print('节日',{k:c[k] for k in JR})
print('缺节气',[k for k in JQ if c[k]<3])
print(Counter(p[3] for p in A),Counter(p[4] for p in A))
print('江西',sum(p[3]=='江西' for p in A))
seen={}
for p in A:
    k=(p[1],p[7])
    if k in seen: print('DUP',p[0],seen[k])
    seen[k]=p[0]
ts=Counter(p[0] for p in A)
print([t for t,n in ts.items() if n>1])
