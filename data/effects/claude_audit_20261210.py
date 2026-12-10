import csv, re, sys, os, collections
D='/home/claude/myfa/data/effects'
HDR='effect_id,effect_no,source_span,trigger,condition,cost,target,operation,value,duration,confidence,note'.split(',')
def allowed():
    g=open(f'{D}/effect_classification_guide.md',encoding='utf-8').read().splitlines()
    A={}
    for l in g:
        m=re.match(r'\|\s*(trigger|target|operation|duration)\s*\|(.*)\|\s*$',l)
        if m: A[m.group(1)]=set(re.findall(r'(?:^|,)\s*([a-z_0-9]+)',m.group(2)))
    mi=open(f'{D}/MASTER_INSTRUCTIONS.md',encoding='utf-8').read()
    sec=mi.split('## 8.')[1].split('## 9.')[0]
    cur=None
    for l in sec.splitlines():
        if l.startswith('operation:'):cur='operation'
        elif l.startswith('target:'):cur='target'
        elif l.startswith('trigger:'):cur='trigger'
        elif cur and l.startswith('- '):
            for v in re.findall(r'`([a-z_0-9]+)`',l):
                if not re.search(r'=',v): A[cur].add(v)
    A['target']|= {f'{s}_field_unit_{n}' for s in ('enemy','ally') for n in (3,4,5)}
    return A
A=allowed()
src={}
types={}
for r in csv.DictReader(open(f'{D}/effects_unique.csv',encoding='utf-8-sig')):
    src[r['effect_id']]=(r['효과문'],r['능력_규칙설명'],r['특수기술'])
    types[r['effect_id']]=r['card_types']
DUR=re.compile(r'^(this_attack|instant|persistent|permanent|while_equipped|while_on_field|n_turns:\d+|)$')
def norm(s): return re.sub(r'\s+','',s.replace(' / ',''))
def check(path):
    rows=[];bad=collections.Counter();ex=collections.defaultdict(list)
    lines=[l for l in open(path,encoding='utf-8-sig') if not l.startswith('#')]
    rd=list(csv.reader(lines))
    if not rd: return None
    if rd[0]!=HDR: bad['header']+=1
    spans=collections.defaultdict(list)
    for r in rd[1:]:
        if not r or all(not c for c in r): continue
        if len(r)!=12: bad['cols']+=1; ex['cols'].append(r[:2]); continue
        d=dict(zip(HDR,r)); rows.append(d); eid=d['effect_id']
        for k in('trigger','target','operation'):
            if d[k] not in A[k]: bad['bad_'+k]+=1; ex['bad_'+k].append((eid,d[k]))
        if not DUR.match(d['duration']): bad['dur_fmt']+=1; ex['dur_fmt'].append((eid,d['duration']))
        if d['duration']=='' and d['operation']!='none': bad['dur_blank']+=1
        if eid not in src: bad['unknown_id']+=1; continue
        s=d['source_span']; full=[x for x in src[eid] if x]
        if s and not any(s in x or norm(s) in norm(x) for x in full): bad['span_not_in_src']+=1; ex['span_not_in_src'].append((eid,s[:40]))
        if s and any(s.strip()==x.strip() for x in full) and len(s)>40: bad['span_full']+=1; ex['span_full'].append(eid)
        if d['trigger'] in('other','unknown') or d['target'] in('other','unknown') or d['operation'] in('other','unknown'): bad['other_unknown']+=1
        if '인첸트' in types[eid] or '인챈트' in types[eid]: bad['enchant_included']+=1
        spans[eid].append(s)
    for e,ss in spans.items():
        if len(ss)>1 and len(set(ss))==1: bad['same_span_all_rows']+=1; ex['same_span_all_rows'].append(e)
    return rows,bad,ex
if __name__=='__main__':
    for p in sys.argv[1:]:
        res=check(p); rows,bad,ex=res; n=len(rows)
        print(os.path.basename(p),'rows',n,'ids',len({r['effect_id'] for r in rows}),dict(bad))
