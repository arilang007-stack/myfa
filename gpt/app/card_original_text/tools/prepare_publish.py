#!/usr/bin/env python3
"""Create immutable JSON shards on top of GitHub's previously confirmed manifest."""
import sys,json,collections,hashlib,subprocess
from pathlib import Path
ROOT=Path(__file__).resolve().parent
TARGET=ROOT/'repo/gpt/app/card_original_text';PENDING=ROOT/'pending_publish.json';OUT=ROOT/'publish_pending'
from run_extract import inventory,local_records
def write(p,data):
 p.parent.mkdir(parents=True,exist_ok=True)
 tmp=p.with_suffix(p.suffix+'.tmp');tmp.write_text(json.dumps(data,ensure_ascii=False,indent=1)+'\n',encoding='utf-8');tmp.replace(p)
def compact(r,verified):
 out={'name':r['name'],'image_blob_sha':r['source_sha'],'source_template':r['template'],'crop_xyxy':r['crop'],'raw_body_ocr':r['body_ocr'],'original_text_candidate':r['candidate'],'complete_brackets':r['complete_brackets'],'mean_ocr_confidence':r['mean_confidence'],'review_status':'manually_verified' if r['id'] in verified else r['review_status'],'line_confidences':[l['confidence'] for l in r['line_ocr']]}
 if r['id'] in verified:out['verified_original_text']=verified[r['id']]['verified_original_text']
 alts=[dict(line=i+1,text=l['alternative'],confidence=l['alternative_confidence'],method=l.get('alternative_method','local_contrast')) for i,l in enumerate(r['line_ocr']) if 'alternative'in l]
 if alts:out['alternate_ocr']=alts
 if r.get('alternate_candidate'):out['alternate_original_text_candidate']=r['alternate_candidate']
 return out
def prepare():
 if PENDING.exists():print(PENDING.read_text());return
 manifest,done,rows=inventory();inv={id:sha for id,name,sha in rows};all_local=local_records(inv)
 verified=json.loads((TARGET/'verified_text.json').read_text());new=[v for k,v in all_local.items() if k not in done]
 if not new:print('No new records');return
 new_batches=[];files=[];counts=collections.Counter(manifest['review_status_counts_for_ocr_cards'])
 type_counts=collections.Counter(manifest['ocr_card_type_counts'])
 for i in range(0,len(new),100):
  values={r['id']:compact(r,verified) for r in new[i:i+100]}
  assert not done.intersection(values)
  fname=f'batch_{len(manifest["batches"])+len(new_batches)+1:04d}.json'
  assert not (TARGET/fname).exists()
  write(OUT/fname,values);files.append(fname);done.update(values)
  new_batches.append({'file':fname,'count':len(values)})
  counts.update(v['review_status'] for v in values.values());type_counts.update(k[0] for k in values)
 manifest['batches'].extend(new_batches)
 manifest['ocr_card_count']=len(done);manifest['ocr_remaining']=len(rows)-len(done)
 manifest['review_status_counts_for_ocr_cards']=dict(counts);manifest['ocr_card_type_counts']=dict(type_counts)
 manifest['complete']=len(done)==len(rows)
 errors={}
 for l in (ROOT/'ocr_results.jsonl').read_text().splitlines():
  try:r=json.loads(l)
  except json.JSONDecodeError:continue
  if r['id'] not in done and r['review_status']=='processing_error':errors[r['id']]=r.get('error')
 manifest['current_processing_errors']=errors
 write(OUT/'manifest.json',manifest);files.append('manifest.json')
 pending={'files':files,'ocr_count':len(done),'new_count':len(new),'base_manifest_sha':subprocess.check_output(['git','-C',str(ROOT/'repo'),'hash-object',str(TARGET/'manifest.json')],text=True).strip()}
 write(PENDING,pending);print(json.dumps(pending))
if __name__=='__main__':prepare()
