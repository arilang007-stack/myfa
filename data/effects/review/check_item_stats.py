import csv,json,re,collections
u={x['effect_id']:x for x in csv.DictReader(open('effects_unique.csv',encoding='utf-8-sig'))}
by=collections.defaultdict(list)
for r in csv.reader(open('effects_master.csv',encoding='utf-8')): by[r[0]].append(r)
ids=json.load(open('/tmp/item.json'))
bad=[]
for i in ids:
    t=u[i]['효과문'].replace('\n',' ')
    mm=re.match(r'\s*([^/]+?)\s*/\s*([^/]+?)\s*/\s*(\S+)',t)
    if not mm: continue
    exp=[x.strip() for x in mm.groups()]
    got={'ap':None,'dp':None,'hp':None}
    for r in by[i]:
        if r[4] or r[3]!='passive' or r[6]!='equipped_unit' or r[7] not in('modify_stats','set_stats','set_symbol'): continue
        for kv in r[8].split(';'):
            if '=' in kv:
                k,v=kv.split('=',1)
                if k in got: got[k]=(('=' if r[7]=='set_stats' else '')+v.lstrip('+') if r[7]!='set_symbol' else got[k])
        if r[7]=='set_symbol': pass
    def norm(e,k):
        e=e.replace('+','').replace('＋','')
        if e in('0','+0'): return None
        return e
    for k,e in zip(('ap','dp','hp'),exp):
        if re.match(r'^[▲▼★*]',e) or '▲' in e or '▼' in e or '*' in e or '★' in e: continue
        en=e.lstrip('+')
        if en in('0',''): 
            if got[k] not in(None,'0','=0'): bad.append((i,u[i]['sample_name'],t[:40],k,got[k]))
            continue
        g=got[k]
        if g is None: bad.append((i,u[i]['sample_name'],t[:40],k,g)); continue
        g=g.replace('(고정)','')
        if en.startswith('='):
            ok = g.lstrip('=')==en[1:] 
        else: ok = g.lstrip('=')==en
        if not ok: bad.append((i,u[i]['sample_name'],t[:40],k,g))
print(len(bad))
for b in bad: print(*b)
