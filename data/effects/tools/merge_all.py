import csv,re,sys,collections
sys.path.insert(0,'/home/claude/out')
import apply_rules as A
B=A.B;H=A.H
exec(open(B+'tools/check_order.py',encoding='utf-8').read().split('\n')[5])
def norm(s): return re.sub(r'[\s/"“”‘’\'(),.]+','',s)
S={i:[r['효과문'],r['능력_규칙설명'],r['특수기술']] for i,r in A.U.items()}
dur=re.compile(r'^(this_attack|instant|persistent|permanent|while_equipped|while_on_field|hand_then_1turn|variable_turns|n_turns:\d+)$')
def idcheck(i,rs):
    p=[];full=norm(''.join(S[i]))
    for r in rs:
        for k in('trigger','target','operation'):
            if r[k] not in ALLOWED[k]:p.append(f'허용값 {k}={r[k]}')
        if not(dur.match(r['duration']) or (r['duration']=='' and r['operation']=='none')):p.append('duration '+r['duration'])
        if r['confidence'] not in('high','medium','low'):p.append('confidence')
        if r['source_span'] and norm(r['source_span']) not in full:p.append('span불일치')
    nos=sorted(int(r['effect_no']) for r in rs if r['effect_no'].isdigit())
    if nos!=list(range(1,len(rs)+1)):p.append('effect_no 불연속')
    sig=[(r['source_span'],r['target'],r['operation'],r['value'],r['condition']) for r in rs]
    if len(sig)!=len(set(sig)):p.append('완전중복행')
    if len(rs)>1 and all(r['source_span'].strip() and norm(r['source_span'])==full for r in rs) and len({r['target'] for r in rs})==1:p.append('통째span')
    return p
def group(rows):
    g=collections.defaultdict(list)
    for r in rows:g[r['effect_id']].append(r)
    return g
held=A.load('/tmp/held_fixed.csv');failed=A.load('/tmp/failed_fixed.csv')
for r in failed:
    if r['duration']=='next turn':r['duration']='n_turns:1'
master=A.load(B+'effects_master.csv');mids={r['effect_id'] for r in master}
add=[];left=[]
for src,rows in(('held',held),('failed',failed)):
    for i,rs in group(rows).items():
        assert i not in mids,i
        p=idcheck(i,rs)
        if p: left.append((src,i,'; '.join(sorted(set(p)))[:250]))
        else: add+=rs
print('병합 행',len(add),'ID',len({r['effect_id'] for r in add}),'미통과 ID',len(left))
print(collections.Counter(s for s,_,_ in left))
master+=add
A.save(B+'effects_master.csv',master)
failed_all=[r['effect_id'] for r in csv.DictReader(open(B+'review_p4_failed_20261210.csv',encoding='utf-8'))]
have={r['effect_id'] for r in failed}
with open(B+'review_remaining_20261210.csv','w',newline='',encoding='utf-8') as f:
    w=csv.writer(f,lineterminator='\n');w.writerow(['source','effect_id','problems'])
    for s,i,p in left:w.writerow([s,i,p])
    for i in failed_all:
        if i not in have:w.writerow(['failed','%s'%i,'행 없음(주문서 재작업 필요)'])
print(len(master),'행', len({r['effect_id'] for r in master}),'ID')
