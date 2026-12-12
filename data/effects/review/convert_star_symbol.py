# 사용자 확정(12-12): 능력치 기호는 ▲ ▼ ★ 세 가지뿐. 예전에 별(★)을 *로 적은 것이므로 DB(조건·값·메모 칸)의 기호 *를 ★로 통일.
# 곱셈 * (예: 수*2, (AP-1)*2)는 그대로 둠. 원문(source_span)은 원문 그대로라 건드리지 않음.
import csv,re,sys
m='effects_master.csv'
rows=list(csv.reader(open(m,encoding='utf-8')))
# 기호 별: 앞 글자가 = / , · ( 공백 | ; 또는 문장 처음일 때. (글자·숫자·닫는 괄호·% 뒤의 *는 곱셈)
SYM=re.compile(r'(?:(?<=^)|(?<=[=/,·( |;\[~]))\*')
def conv(s):
    t=SYM.sub('★',s)
    t=re.sub(r'\(\*\)','(★)',t)           # 고정(*)
    t=re.sub(r'(?<=[▲▼])\*','★',t)        # ▲* 처럼 붙은 것
    t=re.sub(r'\*(?=기호|를|\s*기호)','★',t)
    t=t.replace('▲,★,▼,★','▲,★,▼').replace('▲★▼★','▲★▼')   # 이미 있던 ★와 겹친 것 정리
    return t
n=0; ch=[]
for r in rows:
    for c in (4,8,11):
        if '*' in r[c]:
            t=conv(r[c])
            if t!=r[c]: ch.append((r[0],r[1],c,r[c],t)); r[c]=t; n+=1
if '--dry' in sys.argv:
    for x in ch: print(x[0],x[1],x[2],'|',x[3][:70],'=>',x[4][:70])
else:
    csv.writer(open(m,'w',encoding='utf-8',newline=''),lineterminator='\n').writerows(rows)
print('changed',n)
rem=[(r[0],r[1],c,r[c][:70]) for r in rows for c in (4,8,11) if '*' in r[c]]
print('남은 *',len(rem))
for x in rem: print(' ',x)
