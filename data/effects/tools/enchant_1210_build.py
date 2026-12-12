"""enchant_1210_*.py 행을 모아 /tmp/enc_result.csv, /tmp/enc_src.csv 생성"""
import csv,sys,os,glob,importlib.util,collections
T=os.path.dirname(os.path.abspath(__file__));sys.path.insert(0,T);B=T+'/../'
H='effect_id,effect_no,source_span,trigger,condition,cost,target,operation,value,duration,confidence,note'.split(',')
C={'h':'high','m':'medium','l':'low'}
rows=[];n=collections.Counter()
for p in sorted(glob.glob(T+'/enchant_1210_[a-z].py')):
    s=importlib.util.spec_from_file_location('m',p);m=importlib.util.module_from_spec(s);s.loader.exec_module(m)
    for t in m.R:
        i,span,cond,tg,op,val,dur,conf,note=t[:9];trig=t[9] if len(t)>9 else 'on_enchant'
        n[i]+=1
        rows.append(dict(effect_id=i,effect_no=str(n[i]),source_span=span,trigger=trig,condition=cond,cost='',target=tg,operation=op,value=val,duration=dur,confidence=C[conf],note=(note+'; ' if note else '')+'인첸트1210(Opus)'))
with open('/tmp/enc_result.csv','w',newline='',encoding='utf-8') as f:
    w=csv.writer(f,lineterminator='\n');w.writerow(H)
    for r in rows:w.writerow([r[c] for c in H])
src=[r for r in csv.DictReader(open(B+'effects_unique.csv',encoding='utf-8-sig')) if r['effect_id'] in n]
w=csv.DictWriter(open('/tmp/enc_src.csv','w',newline='',encoding='utf-8'),fieldnames=src[0].keys());w.writeheader();w.writerows(src)
print('행',len(rows),'ID',len(n))
