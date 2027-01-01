#!/usr/bin/env python3
"""Card image OCR, checkpointed from files committed to GitHub, no gameplay writes."""
import os,sys,json,re,unicodedata,time,fcntl,multiprocessing as mp,subprocess,collections
from pathlib import Path
ROOT=Path(__file__).resolve().parent
REPO=ROOT/'repo'; TARGET=REPO/'gpt/app/card_original_text'; MODELS=ROOT/'models'
def existing():
 manifest=json.loads((TARGET/'manifest.json').read_text()); ids=set()
 for b in manifest['batches']:
  r=json.loads((TARGET/b['file']).read_text())
  assert len(r)==b['count'] and not ids.intersection(r),b
  ids.update(r)
 assert len(ids)==manifest['ocr_card_count']==sum(b['count'] for b in manifest['batches'])
 return manifest,ids
def inventory():
 m,done=existing()
 src=m['source_commit']
 try:subprocess.run(['git','-C',str(REPO),'cat-file','-e',src+'^{commit}'],check=True,capture_output=True)
 except subprocess.CalledProcessError:subprocess.run(['git','-C',str(REPO),'fetch','--depth=1','origin',src],check=True)
 def tree(ref):
  out=subprocess.check_output(['git','-C',str(REPO),'ls-tree','-r',ref,'assets/cards'],text=True)
  return {Path(p).stem:meta.split()[2] for line in out.splitlines() for meta,p in [line.split('\t',1)] if p.endswith('.webp')}
 d=tree(src);actual=tree('HEAD')
 assert len(d)==m['total_source_cards']==15382
 assert all(actual.get(k)==v for k,v in d.items()),'Source asset tree changed; use pinned source.'
 cards=json.loads((REPO/'engine/data/cards.json').read_text())
 assert set(d)<=set(cards)
 return m,done,[(i,cards[i]['n'],sha) for i,sha in sorted(d.items())]
def local_records(inv):
 records={}
 p=ROOT/'ocr_results.jsonl'
 if p.exists():
  for line in p.read_text().splitlines():
   try:r=json.loads(line)
   except json.JSONDecodeError:continue
   if r['id'] not in inv or r['source_sha']!=inv[r['id']]:raise ValueError('wrong source '+r['id'])
   if r['review_status']!='processing_error':records[r['id']]=r
 return records
def init():
 global cv2,np,yaml,pi,reader,atlas_frames,ys,xs
 import cv2,numpy as np,yaml,paddle.inference as pi
 cv2.setNumThreads(1)
 p=MODELS/'korean_ppocrv5'
 cfg=pi.Config(str(p/'inference.json'),str(p/'inference.pdiparams'))
 cfg.disable_gpu();cfg.set_cpu_math_library_num_threads(1);cfg.switch_ir_optim(False);cfg.disable_glog_info()
 reader=pi.create_predictor(cfg)
 global chars
 chars=['blank']+yaml.safe_load(open(p/'inference.yml'))['PostProcess']['character_dict']+[' ']
 pts=[(y,x) for x0,y0,x1,y1 in [(229,6,260,26),(4,70,13,250),(272,55,280,250),(242,275,282,392),(36,390,230,398),(37,303,229,385)] for y in range(y0,y1,4) for x in range(x0,x1,4)]
 ys,xs=zip(*pts)
 atlas_frames=[]
 for f in (MODELS/'atlases').glob('*.webp'):
  if not f.name.startswith(('030','033')):continue
  a=cv2.imread(str(f))
  if a is None:continue
  for row in range(a.shape[0]//405):
   for col in range(10):
    b=a[row*405:(row+1)*405,col*285:(col+1)*285]
    atlas_frames.append((b,b[ys,xs].astype(np.int16)))
def rec(lines):
 if not lines:return []
 width=min(1296,max(320,int(np.ceil(max(i.shape[1]/i.shape[0] for i in lines)*48))))
 batch=[]
 for im in lines:
  h,w=im.shape[:2];w=min(width,int(np.ceil(w/h*48)))
  img=cv2.resize(im,(w,48),interpolation=cv2.INTER_CUBIC).astype('float32')
  img=(img.transpose(2,0,1)/255-.5)/.5
  pad=np.zeros((3,48,width),dtype='float32');pad[:,:,:w]=img;batch.append(pad)
 a=np.ascontiguousarray(batch,dtype='float32')
 h=reader.get_input_handle(reader.get_input_names()[0]);h.reshape(a.shape);h.copy_from_cpu(a);reader.run()
 out=reader.get_output_handle(reader.get_output_names()[0]).copy_to_cpu()
 result=[]
 for o in out:
  idx=o.argmax(-1);p=o.max(-1);seq=[(j,c) for j,c in enumerate(idx) if c!=0 and (j==0 or c!=idx[j-1])]
  txt=''.join(chars[c] if c<len(chars) else ' ' for j,c in seq)
  result.append((unicodedata.normalize('NFC',txt),round(float(np.mean([p[j] for j,c in seq])) if seq else 0,4)))
 return result
def segment(body,geom,id):
 gray=cv2.cvtColor(body,cv2.COLOR_BGR2GRAY);bg=cv2.medianBlur(gray,7).astype(float)
 sign=1 if float(np.median(gray[8:-8,8:-8]))<125 else -1
 ink=np.maximum(sign*(gray.astype(float)-bg)-8,0);q=ink[:,5:-5].mean(axis=1)
 p=16 if geom=='classic' else 13;start=6 if geom=='classic' else 28 if id.startswith(('U','I')) else 8
 start=min((np.mean([min(q[max(0,y-1):y+2]) for y in range(s,len(q)-4,p)]),s) for s in range(start-3,start+4))[1]
 boxes=[]
 if geom=='modern' and id.startswith(('U','I')):boxes.append((3,3,body.shape[1]-3,20))
 for y in range(start,len(q)-5,p):
  bot=min(y+p,len(q)-2);ink0=ink[y:bot,5:-5]
  if not len(ink0) or np.mean(ink0)<2:continue
  strength=ink0.sum(0);inds=np.where(strength>max(20,np.max(strength)*.075))[0]
  if not len(inds):continue
  l=max(0,int(inds[0]+3));r=min(body.shape[1],int(inds[-1]+8))
  if r-l>=9:boxes.append((l,y,r,bot))
 return boxes,sign
def contrast(im,sign):
 g=cv2.cvtColor(im,cv2.COLOR_BGR2GRAY);b=cv2.GaussianBlur(g,(0,0),1.8).astype(float)
 return cv2.cvtColor(np.clip(207-sign*(g.astype(float)-b)*2.5,0,255).astype('uint8'),cv2.COLOR_GRAY2BGR)
def subtract(im,body,box):
 if not atlas_frames:return None
 samples=im[ys,xs].astype(np.int16)
 def score(q):
  a=np.quantile(np.abs(samples-q[1]).sum(1),[.4,.5,.8]);return a[0]+.5*a[1]+.13*a[2]
 blank=min(atlas_frames,key=score)[0]
 x,y,r,b=box;blank=blank[y:b,x:r]
 resid=cv2.cvtColor(body,cv2.COLOR_BGR2GRAY).astype(float)-cv2.cvtColor(blank,cv2.COLOR_BGR2GRAY).astype(float)
 sign=1 if np.percentile(resid,97)>=-np.percentile(resid,3) else -1
 adj=resid-cv2.GaussianBlur(resid,(0,0),2)
 return cv2.cvtColor(np.clip(235-sign*(resid*.65+adj*.35)*3,0,255).astype('uint8'),cv2.COLOR_GRAY2BGR)
def candidate(s):
 m=re.search(r'[\[［【]',s)
 if not m:return None,False
 after=s[m.end():];closes=list(re.finditer(r'[\]］】]',after))
 return (after[:closes[-1].start()].strip() if closes else after.strip()) or None,bool(closes)
def process(row):
 id,name,sha=row
 try:
  im=cv2.imread(str(REPO/'assets/cards'/f'{id}.webp'))
  if im is None:raise ValueError('unreadable image')
  im=cv2.resize(im,(285,405),interpolation=cv2.INTER_CUBIC);a=im.astype(np.int16)
  d=np.abs(a[62:248:2,1:]-a[62:248:2,:-1]).sum((0,2))
  geom='classic' if d[31:38].max()>1.08*d[15:21].max() else 'modern'
  box=(32,270,235,394) if geom=='classic' else (18,268,237,395)
  x,y,r,b=box;body=im[y:b,x:r];boxes,sign=segment(body,geom,id)
  lines=[body[y0:y1,x0:x1] for x0,y0,x1,y1 in boxes];p=rec(lines)
  readings=[{'text':t,'confidence':c,'box':list(bb)} for bb,(t,c) in zip(boxes,p)]
  weaker=[j for j,(t,c) in enumerate(p) if len(t)>=3 and .53<=c<.92]
  classicunit=geom=='classic' and id.startswith('U')
  if classicunit and any('[' in t for t,c in p) and not any(']' in t for t,c in p):
   last=[j for j,(t,c) in enumerate(p) if len(t)>=3 and c>=.49]
   if last and last[-1] not in weaker:weaker.append(last[-1])
  if weaker:
   n=subtract(im,body,box) if classicunit else None
   variants=[n[boxes[j][1]:boxes[j][3],boxes[j][0]:boxes[j][2]] if n is not None else contrast(lines[j],sign) for j in weaker]
   for j,(t,c) in zip(weaker,rec(variants)):
    readings[j].update(alternative=t,alternative_confidence=c,alternative_method='native_blank_subtraction' if n is not None else 'local_contrast')
  raw='\n'.join(l['text'] for l in readings if l['text'])
  good=[l for l in readings if l['text'] and l['confidence']>=.49]
  bodytext='\n'.join(l['text'] for l in good);cand,closed=candidate(bodytext)
  alt,_=candidate('\n'.join(l.get('alternative',l['text']) for l in readings if l.get('alternative',l['text'])))
  confidence=round(float(np.mean([l['confidence'] for l in good])),4) if good else 0
  status='ocr_review' if cand and closed else 'missing_delimiter_review' if cand else 'unsegmented_review' if bodytext else 'unreadable_review'
  return dict(id=id,name=name,source_sha=sha,template=geom,crop=list(box),body_ocr=raw,candidate=cand,alternate_candidate=alt,complete_brackets=closed,mean_confidence=confidence,review_status=status,line_ocr=readings)
 except Exception as e:return dict(id=id,name=name,source_sha=sha,review_status='processing_error',error=f'{type(e).__name__}: {e}')
def main():
 with open(ROOT/'extract.lock','a+') as lock:
  try:fcntl.flock(lock,fcntl.LOCK_EX|fcntl.LOCK_NB)
  except BlockingIOError:print('Already running',flush=True);return
  m,done,rows=inventory(); inv={id:sha for id,name,sha in rows}
  local=local_records(inv);done.update(local)
  remain=[r for r in rows if r[0] not in done]
  buckets={t:collections.deque(r for r in remain if r[0].startswith(t)) for t in 'UMIEL'}
  pending=[]
  while any(buckets.values()):
   for t in 'UMIEL':
    for _ in range(min(20,len(buckets[t]))):pending.append(buckets[t].popleft())
  if len(sys.argv)>1:pending=pending[:int(sys.argv[1])]
  start=time.monotonic();count=err=0
  print(f'Start {len(done)}/{len(rows)}, this run {len(pending)}, saved manifest={m["ocr_card_count"]}',flush=True)
  if not pending:
   print(f'FINISHED {len(done)}/{len(rows)} rows errors=0',flush=True);return
  pool=mp.get_context('spawn').Pool(int(os.getenv('OCR_WORKERS','6')),initializer=init,maxtasksperchild=500)
  try:
   with open(ROOT/'ocr_results.jsonl','a',encoding='utf-8',buffering=1) as f:
    for v in pool.imap_unordered(process,pending,chunksize=1):
     f.write(json.dumps(v,ensure_ascii=False,separators=(',',':'))+'\n');count+=1
     if v['review_status']=='processing_error':err+=1
     if count%25==0:
      f.flush();os.fsync(f.fileno());print(f'{len(done)+count-err}/{len(rows)} rows | errors={err} | elapsed={time.monotonic()-start:.1f}s',flush=True)
    f.flush();os.fsync(f.fileno())
   print(f'CHECKPOINT {len(done)+count-err}/{len(rows)} rows saved locally errors={err}',flush=True)
   # Close normally rather than sending SIGTERM to Paddle workers at the end.
   pool.close();pool.join()
  except BaseException:
   pool.terminate();pool.join();raise
  print(f'FINISHED {len(done)+count-err}/{len(rows)} rows errors={err}',flush=True)
if __name__=='__main__':main()
