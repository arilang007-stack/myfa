import cv2;cv2.utils.logging.setLogLevel(0);import cv2,numpy as np,csv,re,collections,sys
D='/home/claude/work/assets/cards/'
def load(i):return cv2.copyMakeBorder(cv2.imread(D+i+'.webp'),0,0,20,0,0)
R=7
def patch(i,x,y):return load(i)[y-R:y+R+1,x+20-R:x+20+R+1].copy()
def refine(i,x,y):
    g=cv2.cvtColor(load(i),cv2.COLOR_BGR2GRAY)[y-12:y+13,x+8:x+33]
    _,t=cv2.threshold(g,60,255,0)
    n,l,s,c=cv2.connectedComponentsWithStats(t)
    k=min(range(1,n),key=lambda k:np.hypot(*(c[k]-12)))
    return int(round(x-12+s[k,0]+(s[k,2]-1)/2)),int(round(y-12+s[k,1]+(s[k,3]-1)/2))
