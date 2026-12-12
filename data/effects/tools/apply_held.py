import csv,re,sys,collections,subprocess
sys.path.insert(0,'/home/claude/out')
import apply_rules as A
B=A.B;H=A.H
CO=re.compile(r'^(AC|DC|HC|C)\s*=')
held=list(csv.DictReader(open(B+'review_p4_held_20261210.csv',encoding='utf-8')))
rows=[];c4=0
for r in held:
    if r['hold_reason']=='코인계 other' and r['operation']=='other' and CO.search(r['value']):
        r['operation']='modify_coin';c4+=1;A.tag(r,'R4')
    A.fix(r);rows.append({k:r[k] for k in H})
print('R4 변환',c4,dict(A.cnt))
A.save('/tmp/held_fixed.csv',rows)
ids={r['effect_id'] for r in rows}
src=[r for r in csv.DictReader(open(B+'effects_unique.csv',encoding='utf-8-sig')) if r['effect_id'] in ids]
w=csv.DictWriter(open('/tmp/src_held.csv','w',newline='',encoding='utf-8'),fieldnames=src[0].keys());w.writeheader();w.writerows(src)
