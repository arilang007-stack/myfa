#!/usr/bin/env python3
"""P2 주문서 생성기: 1~36번 주문서에 없는 ID 중 원문 60자 이상. REVIEW_037부터 번호를 붙인다.
기존 주문서는 건드리지 않고, REVIEW_INDEX.md 에 줄만 덧붙인다."""
import csv,glob,os,sys
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import gen_review as g
START=37; MAXI=60; MAXC=30000
uniq,rows=g.load()
done=set()
for p in glob.glob(os.path.join(g.OUT,'results','REVIEW_*_verdict.csv')):
    for r in csv.DictReader(open(p,encoding='utf-8-sig',newline='')): done.add(r['effect_id'])
pool=[e for e in uniq if len(g.alltext(uniq[e]))>=60 and rows[e] and e not in done]
def key(e):
    t=uniq[e]['card_types'].split(';')[0].split(',')[0].strip()
    return (g.TYPE_ORDER.index(t) if t in g.TYPE_ORDER else 99,e)
pool.sort(key=key)
batches,cur,chars,ct=[],[],0,None
for e in pool:
    t=key(e)[0]; sz=len(g.render(e,uniq[e],rows[e]))
    if cur and (t!=ct or len(cur)>=MAXI or chars+sz>MAXC): batches.append(cur);cur,chars=[],0
    cur.append(e);chars+=sz;ct=t
if cur: batches.append(cur)
idx=['','## P2 주문서 (12-11 생성: 1~36번에 없는 ID 중 원문 60자 이상)','','| 주문서 | ID 수 | 범위 | 종류 | 상태 |','| --- | --- | --- | --- | --- |']
for i,b in enumerate(batches,START):
    name='REVIEW_%03d'%i; ids=sorted(b); types=sorted({uniq[e]['card_types'] for e in b})
    body=g.HEAD.format(name=name,n=len(b),first=ids[0],last=ids[-1],types='/'.join(types),
        verdict='data/effects/review/results/%s_verdict.csv'%name,fixrows='data/effects/review/results/%s_fixrows.csv'%name)
    body+='\n'.join(g.render(e,uniq[e],rows[e]) for e in ids)
    open(os.path.join(g.OUT,'orders',name+'.md'),'w',encoding='utf-8',newline='\n').write(body)
    with open(os.path.join(g.OUT,'source',name+'_source.csv'),'w',encoding='utf-8-sig',newline='') as f:
        w=csv.DictWriter(f,fieldnames=list(uniq[ids[0]].keys()),lineterminator='\n'); w.writeheader()
        for e in ids: w.writerow(uniq[e])
    idx.append('| %s | %d | %s ~ %s | %s | 대기 |'%(name,len(b),ids[0],ids[-1],'/'.join(types)))
open(os.path.join(g.OUT,'REVIEW_INDEX.md'),'a',encoding='utf-8',newline='\n').write('\n'.join(idx)+'\n')
print('P2 IDs',len(pool),'batches',len(batches),'REVIEW_%03d~%03d'%(START,START+len(batches)-1))
