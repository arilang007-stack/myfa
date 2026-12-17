import pickle
exec(open('n.py').read())
for lx,p in P.items():
    good=[a for a in p if (a.mean(2)>150).sum()>30]
    T.append(('무',lx,np.median(good,axis=0).astype(np.uint8)))
pickle.dump(T,open('T.pkl','wb'))
todo={b[0] for b in bad}|{x['카드ID'] for x in rows if res[x['카드ID']]==[]}
for i in todo:res[i]=read(i,30)
pickle.dump(res,open('res.pkl','wb'))
tot=collections.Counter();bad=[]
for x in rows:
    if x['종류']=='지형' or '듀얼' in x['구슬구성']+x['구슬근거']:continue
    i=x['카드ID'];f=res[i]
    if f is None:tot['noimg']+=1;continue
    got=collections.Counter(c for s,y,c,l in f)
    k=x['종류']+('/site' if 'damkina' in x['구슬근거'] else '')
    tot[k,'n']+=1
    if not got:tot[k,'none']+=1;bad.append((i,x['이름'],x['구슬구성'],{},k))
    elif dict(got)==cnt(x['구슬구성']):tot[k,'ok']+=1
    else:bad.append((i,x['이름'],x['구슬구성'],dict(got),k))
pickle.dump(bad,open('bad.pkl','wb'))
for a in sorted(tot.items(),key=str):print(a)
C=collections.Counter()
for i,n,db,got,k in bad:
    d=cnt(db);C[(k,tuple(sorted((c,got.get(c,0)-d.get(c,0)) for c in set(d)|set(got) if got.get(c,0)!=d.get(c,0))))]+=1
for a in C.most_common(30):print(a)
# site-changed cards: image vs previous/new value
S=collections.Counter()
for r in csv.DictReader(open('/home/claude/myfa/data/summon_site_sync_20261217.csv',encoding='utf-8-sig')):
    f=res.get(r['카드ID'])
    if not f:S['unread']+=1;continue
    g=dict(collections.Counter(c for s,y,c,l in f))
    S[r['종류'],'old' if g==cnt(r['이전소환조건']) else 'new' if g==cnt(r['새소환조건']) else 'neither']+=1
print(sorted(S.items(),key=str))
for r in csv.DictReader(open('/home/claude/myfa/data/enchant_soul_site_diff_20261217.csv',encoding='utf-8-sig')):
    print(list(r.items()));break
