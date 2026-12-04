# 원작 이펙트 스프라이트(.spr, ARGB4444 아틀라스 + 프레임 사각형표) → 아틀라스 WebP + 프레임 JSON
import struct,glob,json,os
import numpy as np
from PIL import Image
SRC='/home/claude/fm/x/resource/Data'; DST='/home/claude/myfa/assets/fx'
meta={}
for f in sorted(glob.glob(SRC+'/*.spr')):
    b=open(f,'rb').read(); n=b[8]+1; name=os.path.basename(f)[:-4]
    rects=[struct.unpack('<6i',b[268+24*k:268+24*k+24]) for k in range(n)]
    pix=b[268+24*n:]; npx=len(pix)//2
    maxr=max(r[4] for r in rects); w=1
    while w<maxr: w*=2
    h=npx//w
    v=np.frombuffer(pix[:w*h*2],dtype='<u2').reshape(h,w).astype(np.uint16)
    rgba=np.dstack([((v>>8)&15)*17,((v>>4)&15)*17,(v&15)*17,((v>>12)&15)*17]).astype(np.uint8)
    Image.fromarray(rgba,'RGBA').save(f'{DST}/{name}.webp','WEBP',lossless=True,method=4)
    meta[name]={'w':w,'h':h,'frames':[list(r) for r in rects]}
json.dump(meta,open(DST+'/fx.json','w'),separators=(',',':'))
print(len(meta),{k:(v['w'],v['h'],len(v['frames'])) for k,v in list(meta.items())[:6]})
