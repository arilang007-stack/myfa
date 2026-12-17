from det import *
import pickle
res=pickle.load(open('res.pkl','rb'));bad=pickle.load(open('bad.pkl','rb'))
P={16:[],10:[]}
for i,n,db,got,k in bad:
    d=cnt(db);f=res[i]
    if k not in('유닛','아이템','마법') or d.get('무',0)-got.get('무',0)!=1 or not f or f[-1][1]>310:continue
    lx=f[-1][3];x,y=refine(i,lx,f[-1][1]+(23 if lx==16 else 27))
    if len(P[lx])<60:P[lx].append(patch(i,x,y))
for lx,p in P.items():
    print(lx,len(p))
    if p:cv2.imwrite(f'n{lx}.png',np.vstack([np.hstack([cv2.resize(a,(60,60),interpolation=0) for a in (p+[p[-1]]*20)[j:j+20]]) for j in range(0,len(p),20)]))
