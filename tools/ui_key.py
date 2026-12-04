# 원작 UI 이미지: 순수 초록(0,255,0)을 투명으로 바꾸고 WebP(무손실)로 저장
import os,sys
import numpy as np
from PIL import Image
from multiprocessing import Pool
SRC='/home/claude/fm/ui'; DST='/home/claude/myfa/assets/ui'
def job(p):
    d,f=p
    im=Image.open(os.path.join(SRC,d,f)).convert('RGBA'); a=np.array(im)
    g=(a[:,:,0]<8)&(a[:,:,1]>247)&(a[:,:,2]<8); a[g,3]=0
    os.makedirs(os.path.join(DST,d),exist_ok=True)
    Image.fromarray(a).save(os.path.join(DST,d,f[:-4]+'.webp'),'WEBP',lossless=True,method=4)
jobs=[(d,f) for d in os.listdir(SRC) for f in os.listdir(os.path.join(SRC,d))]
with Pool(8) as P: P.map(job,jobs,chunksize=20)
print(len(jobs))
