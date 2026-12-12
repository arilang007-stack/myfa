import csv,re,sys,collections,os
sys.path.insert(0,'/home/claude/out')
import apply_rules as A
B=A.B;H=A.H
exec(open(B+'tools/check_order.py',encoding='utf-8').read().split('\n')[5])
failed={r['effect_id']:r['problems'] for r in csv.DictReader(open(B+'review_p4_failed_20261210.csv',encoding='utf-8'))}
T=[r for r in csv.DictReader(open(B+'todo_effects_20261210.csv',encoding='utf-8-sig')) if r['priority']=='4' and r['effect_id'] in failed]
files=collections.defaultdict(set)
for r in T: files[r['existing_file']].add(r['effect_id'])
rows=collections.defaultdict(list)
for f,ids in files.items():
    p=B+f
    if not os.path.exists(p):continue
    for row in csv.reader(open(p,encoding='utf-8-sig')):
        if row and row[0] in ids and len(row) in (12,13): rows[row[0]].append(dict(zip(H,row)))
OPM={'grant_status':'apply_status'}
TG={'적 필드 유닛 전체':'all_enemies','아군 필드 유닛 전체':'all_allies','all_enemy_field_units':'all_enemies','ally_field_next':'next_ally_field_unit','ally_field_last':'last_ally_field_unit'}
out=[]
for i,rs in rows.items():
    for r in rs:
        d=r['duration']
        m=re.match(r'^(\d+) turns?$',d)
        if m:r['duration']='n_turns:'+m.group(1)
        elif d=='next_turn':r['duration']='n_turns:1'
        r['operation']=OPM.get(r['operation'],r['operation'])
        r['target']=TG.get(r['target'],r['target'])
        A.fix(r)
        if r['note'] is not None and (d!=r['duration'] or True): pass
        out.append(r)
A.save('/tmp/failed_fixed.csv',out)
ids={r['effect_id'] for r in out}
src=[r for r in csv.DictReader(open(B+'effects_unique.csv',encoding='utf-8-sig')) if r['effect_id'] in ids]
w=csv.DictWriter(open('/tmp/src_failed.csv','w',newline='',encoding='utf-8'),fieldnames=src[0].keys());w.writeheader();w.writerows(src)
print(len(failed),'실패ID 중 행 있는 ID',len(ids),'행',len(out),dict(A.cnt))
