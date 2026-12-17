from read import *
rows=list(csv.DictReader(open('/home/claude/myfa/data/cards_full.csv',encoding='utf-8-sig')))
COL=['암흑','불','물','숲','금속','대지','빛','무']
def cnt(s):return {k:int(v) for k,v in re.findall(r'(암흑|불|물|숲|금속|대지|빛|무)(\d+)',s)}
M=np.zeros((15,15),np.uint8);cv2.circle(M,(7,7),7,255,-1);M3=cv2.merge([M]*3)
def cands(i):
    im=load(i)
    if im is None:return None
    return im
def firstbead(i):
    g=cv2.cvtColor(load(i),cv2.COLOR_BGR2GRAY)
    out=[]
    for x,y in((16,87),(10,102)):
        out.append((x,y,g[y-5:y+6,x+20-5:x+20+6]))
    return out
T=[]
for c in COL:
    for lx,ly in((16,87),(10,102)):
        S=[]
        for x in rows:
            d=cnt(x['구슬구성'])
            if list(d)!=[c] or '듀얼' in x['구슬구성'] or load(x['카드ID']) is None:continue
            p=patch(x['카드ID'],lx,ly).astype(int)
            # bead present at this layout: ring/sphere contrast
            g=p.mean(2);yy,xx=np.mgrid[-7:8,-7:8];r=np.hypot(xx,yy)
            if c=='무': ok=g[(r>4.5)&(r<7)].mean()>120 and g[r<3].mean()<70
            else: ok=g[r<4].mean()>75 and g[r>7.5].mean()<60
            if ok:S.append(p)
            if len(S)>=40:break
        print(c,lx,len(S))
        if len(S)>=3:T.append((c,lx,np.median(S,axis=0).astype(np.uint8)))
def read(i,TH):
    im=load(i)
    if im is None:return None
    reg=im[60:345,0:20+28]
    found=[]
    for c,lx,t in T:
        r=cv2.matchTemplate(reg,t,cv2.TM_SQDIFF,mask=M3)
        r=np.sqrt(np.maximum(r,0)/(3*(M>0).sum()))
        for x0 in range(lx+20-7-1,lx+20-7+2):
            col=r[:,x0]
            for y in np.where(col<TH)[0]:
                found.append((col[y],y+67,c,lx))
    found.sort()
    keep=[]
    for f in found:
        if all(abs(f[1]-k[1])>15 for k in keep):keep.append(f)
    return sorted(keep,key=lambda f:f[1])
x,y=refine('M00785',16,157);print('hollow16',x,y)
T.append(('무',16,patch('M00785',x,y)))
x,y=refine('U01197',16,249);T.append(('무',16,patch('U01197',x,y)))
