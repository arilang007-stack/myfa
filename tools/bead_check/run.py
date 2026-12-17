from det import *
import pickle
cv2.imwrite('T.png',np.hstack([cv2.resize(t,(90,90),interpolation=0) for c,l,t in T]))
res={x['카드ID']:read(x['카드ID'],40) for x in rows}
pickle.dump(res,open('res.pkl','wb'))
def summ(TH):
    tot=collections.Counter();bad=[]
    for x in rows:
        if x['종류']=='지형' or '듀얼' in x['구슬구성']+x['구슬근거']:continue
        f=res[x['카드ID']]
        if f is None:tot['noimg']+=1;continue
        got=collections.Counter(c for s,y,c,l in f if s<TH)
        k=x['종류']+('/site' if 'damkina' in x['구슬근거'] else '')
        tot[k,'n']+=1
        if not got:tot[k,'none']+=1
        elif dict(got)==cnt(x['구슬구성']):tot[k,'ok']+=1
        else:bad.append((x['카드ID'],x['이름'],x['구슬구성'],dict(got),k))
    return tot,bad
for th in(20,28,35):
    t,b=summ(th);print(th,sorted(t.items(),key=str),len(b))
pickle.dump(summ(28)[1],open('bad.pkl','wb'))
