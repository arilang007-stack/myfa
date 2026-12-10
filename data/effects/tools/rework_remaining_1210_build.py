"""rework_remaining_1210_a/b/c.py의 행을 모아 /tmp/rework.csv로 만든다."""
import csv,sys,os,re,importlib.util,collections
T=os.path.dirname(os.path.abspath(__file__));B=T+'/../'
H='effect_id,effect_no,source_span,trigger,condition,cost,target,operation,value,duration,confidence,note'.split(',')
rows=[];n=collections.Counter()
for p in 'abc':
    s=importlib.util.spec_from_file_location('m',f'{T}/rework_remaining_1210_{p}.py');m=importlib.util.module_from_spec(s);s.loader.exec_module(m)
    for (i,span,cond,tg,op,val,dur,conf,note) in m.R:
        n[i]+=1
        rows.append(dict(effect_id=i,effect_no=str(n[i]),source_span=span,trigger='activated',condition=cond,cost='',target=tg,operation=op,value=val,duration=dur,confidence=conf,note=(note+'; ' if note else '')+'재작업1210(Opus)'))
with open('/tmp/rework.csv','w',newline='',encoding='utf-8') as f:
    w=csv.writer(f,lineterminator='\n');w.writerow(H)
    for r in rows:w.writerow([r[c] for c in H])
ids=set(n);rem={r['effect_id'] for r in csv.DictReader(open(B+'review_remaining_20261210.csv',encoding='utf-8'))}
print('행',len(rows),'ID',len(ids),'누락',sorted(rem-ids),'초과',sorted(ids-rem))
src=[r for r in csv.DictReader(open(B+'effects_unique.csv',encoding='utf-8-sig')) if r['effect_id'] in ids]
w=csv.DictWriter(open('/tmp/src_rework.csv','w',newline='',encoding='utf-8'),fieldnames=src[0].keys());w.writeheader();w.writerows(src)
