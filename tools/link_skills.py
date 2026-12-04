# 유닛 능력 설명(능력_규칙설명)에서 특수기술 이름을 찾아 '특수기술' 열에 넣음
import csv,re,sys,collections
sk=[r['기술명'].strip() for r in csv.DictReader(open('pack/규칙_특수기술.csv',encoding='utf-8-sig')) if r['기술명'].strip()]
BAD={'유닛','히어로','소환','파괴','공격','방어','상성','섀도우'}
sk=sorted({n for n in sk if n not in BAD and len(n)>=2},key=len,reverse=True)
def find(t):
    t=t.replace(' ','')
    hits=[]
    for n in sk:
        k=n.replace(' ','')
        for m in re.finditer(re.escape(k),t):
            if not any(a<=m.start()<b for a,b,_ in hits): hits.append((m.start(),m.end(),n))
    hits.sort()
    out=[]
    for _,_,n in hits:
        if n not in out: out.append(n)
    return out
stat=collections.Counter()
for p in sys.argv[1:]:
    R=list(csv.DictReader(open(p,encoding='utf-8-sig'))); F=list(R[0].keys())
    if '특수기술' not in F: F.insert(F.index('특수')+1,'특수기술')
    full={}
    if '능력_규칙설명' not in R[0]:
        full={r['카드ID']:r['특수기술'] for r in csv.DictReader(open('proj/카드DB.csv',encoding='utf-8-sig'))}
    for r in R:
        if r['종류']!='유닛': r['특수기술']=''; continue
        if full: r['특수기술']=full.get(r['카드ID'],''); continue
        t=r['능력_규칙설명']
        if not t.strip():
            v='일반공격'
        else:
            # 앞쪽 줄(첫 2줄 + ★ 항목)에서 찾음
            segs=[l.split(':')[0].split('：')[0].split('(')[0] for l in re.split(r'[\n★▶]',t)]
            head='\n'.join(x for x in segs if 0<len(x.strip())<=14)
            f=find(head) or find(t)
            v='/'.join(f[:2]) or '일반공격'
        r['특수기술']=v; stat['있음' if v else '못찾음']+=1
    w=csv.DictWriter(open(p,'w',encoding='utf-8-sig',newline=''),fieldnames=F); w.writeheader(); w.writerows(R)
    print(p,stat)
