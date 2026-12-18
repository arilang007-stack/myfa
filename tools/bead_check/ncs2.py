from det import *
import pickle
T0=pickle.load(open('T.pkl','rb'))
res=pickle.load(open('res.pkl','rb'))
ncs=[x for x in rows if re.search('NCS',x['구슬구성'])  and '듀얼' not in x['구슬구성']+x['구슬근거'] and load(x['카드ID']) is not None]
print(len(ncs))
def d_ncs(s):
    m=re.search(r'NCS(\d+)',s);return int(m.group(1)) if m else 0
# N templates from pure NCS cards (no 무): first bead
P={16:[],10:[]}
for x in ncs:
    if '무' in x['구슬구성'] or d_ncs(x['구슬구성'])<2:continue
    i=x['카드ID']
    for lx,ly in((16,87),(10,102)):
        try:
            xx,yy=refine(i,lx,ly)
            p=patch(i,xx,yy)
        except Exception:continue
        if abs(xx-lx)<3 and abs(yy-ly)<5:
            g=p.mean(2);yy_,xx_=np.mgrid[-7:8,-7:8];r=np.hypot(xx_,yy_)
            if g[(r>4.5)&(r<7)].mean()>90 and g[r<2].mean()>35:P[lx].append(p)  # center bright => letter
for lx in P:print(lx,len(P[lx]))
TN=[('N',lx,np.median(P[lx],axis=0).astype(np.uint8)) for lx in P if len(P[lx])>=3]
import det
det.T=[t for t in T0 if t[0]!='무']+TN+[t for t in T0 if t[0]=='무']
# scoring: N vs hollow distinction via best match among all
cv2.imwrite('TN.png',np.hstack([cv2.resize(t[2],(90,90),interpolation=0) for t in TN]))
out={}
for x in ncs:
    f=det.read(x['카드ID'],30)
    out[x['카드ID']]=f
pickle.dump((out,[x['카드ID'] for x in ncs]),open('ncs.pkl','wb'))
ok=bad=0;B=[]
for x in ncs:
    f=out[x['카드ID']]
    got=collections.Counter(c for s,y,c,l in f)
    d=cnt(x['구슬구성'].replace('NCS','N'))  # N regex? 
    db={'N':d_ncs(x['구슬구성']),'무':cnt(x['구슬구성']).get('무',0)}
    g={'N':got.get('N',0),'무':got.get('무',0)}
    if g==db and sum(got.values())==g['N']+g['무']:ok+=1
    else:bad+=1;B.append((x['카드ID'],x['이름'],x['구슬구성'],dict(got)))
print(ok,bad);pickle.dump(B,open('ncsbad.pkl','wb'))
for b in B[:25]:print(b)
