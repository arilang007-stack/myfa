#!/usr/bin/env python3
"""우선순위 4 ID(기존 work/result 파일)를 ID 단위로 검증하고, 통과한 ID만 후보 CSV로 낸다.
사용법: python3 verify_p4.py  → /tmp/p4_pass.csv, /tmp/p4_fail.csv"""
import csv,re,json,collections,sys,os
base=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..')
exec(open(base+'/tools/check_order.py',encoding='utf-8').read().split('\n')[5])  # ALLOWED
def norm(s): return re.sub(r'[\s/"“”‘’\'(),.]+','',s)
S={r['effect_id']:[r['효과문'],r['능력_규칙설명'],r['특수기술']] for r in csv.DictReader(open(base+'/effects_unique.csv',encoding='utf-8-sig'))}
T=[r for r in csv.DictReader(open(base+'/todo_effects_20261210.csv',encoding='utf-8-sig')) if r['priority']=='4']
files=collections.defaultdict(set)
for r in T: files[r['existing_file']].add(r['effect_id'])
H='effect_id,effect_no,source_span,trigger,condition,cost,target,operation,value,duration,confidence,note'.split(',')
dur=re.compile(r'^(this_attack|instant|persistent|permanent|while_equipped|while_on_field|hand_then_1turn|variable_turns|n_turns:\d+)$')
rows=collections.defaultdict(list);probs=collections.defaultdict(list)
for f,ids in files.items():
    path=base+'/'+f
    if not os.path.exists(path): 
        for i in ids: probs[i].append('파일없음 '+f)
        continue
    for row in csv.reader(open(path,encoding='utf-8-sig')):
        if row and row[0] in ids and len(row)==12: rows[row[0]].append(dict(zip(H,row)))
        elif row and row[0] in ids: probs[row[0]].append(f'열수 {len(row)}')
ok=[];bad={}
for i in sorted({r['effect_id'] for r in T}):
    rs=rows.get(i,[]);p=list(probs.get(i,[]))
    if not rs: p.append('행 없음')
    full=norm(''.join(S[i]))
    for r in rs:
        for k in('trigger','target','operation'):
            if r[k] not in ALLOWED[k]: p.append(f'허용값 {k}={r[k]}')
        if not(dur.match(r['duration']) or (r['duration']=='' and r['operation']=='none')): p.append('duration '+r['duration'])
        if r['confidence'] not in('high','medium','low'): p.append('confidence')
        if r['source_span'] and norm(r['source_span']) not in full: p.append('span불일치 '+r['source_span'][:20])
    nos=sorted(int(r['effect_no']) for r in rs if r['effect_no'].isdigit())
    if nos!=list(range(1,len(rs)+1)): p.append('effect_no 불연속')
    sig=[(r['source_span'],r['target'],r['operation'],r['value'],r['condition']) for r in rs]
    if len(sig)!=len(set(sig)): p.append('완전중복행')
    if len(rs)>1 and all(r['source_span'].strip() and norm(r['source_span'])==full for r in rs) and len({r['target'] for r in rs})==1: p.append('통째span')
    (bad.__setitem__(i,p) if p else ok.append(i))
with open('/tmp/p4_pass.csv','w',newline='',encoding='utf-8') as f:
    w=csv.writer(f,lineterminator='\n');w.writerow(H)
    for i in ok:
        for r in sorted(rows[i],key=lambda r:int(r['effect_no'])): w.writerow([r[c] for c in H])
with open('/tmp/p4_fail.csv','w',newline='',encoding='utf-8') as f:
    w=csv.writer(f,lineterminator='\n');w.writerow(['effect_id','problems'])
    for i,p in bad.items(): w.writerow([i,'; '.join(sorted(set(p)))[:300]])
print('통과',len(ok),'실패',len(bad))
c=collections.Counter(x.split(' ')[0] for p in bad.values() for x in set(p));print(c.most_common(10))
