import glob,os
from PIL import Image
from multiprocessing import Pool
src=[]
for f in glob.glob('/home/claude/fm/img/x/*Large/*L.jpg'):
    src.append((f, os.path.basename(f)[:-5]))
# small-only fallback
have={k for _,k in src}
for f in glob.glob('/home/claude/fm/img/x/*/*S.jpg'):
    k=os.path.basename(f)[:-5]
    if k not in have: src.append((f,k)); have.add(k)
def conv(a):
    f,k=a; o=f'/home/claude/fanma/assets/cards/{k}.webp'
    if os.path.exists(o): return
    try: Image.open(f).convert('RGB').save(o,'WEBP',quality=75,method=4)
    except Exception as e: print('ERR',k,e)
if __name__=='__main__':
    with Pool(os.cpu_count()) as p: p.map(conv,src,chunksize=50)
    print('done',len(src))
