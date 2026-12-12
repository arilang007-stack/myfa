#!/usr/bin/env python3
"""재검수 결과(REVIEW_001~036)를 effects_master.csv에 합친다.
사용: python3 tools/merge_review.py            -> effects_master_merged_candidate.csv 만 만든다(본 파일은 건드리지 않음)
      python3 tools/merge_review.py --apply    -> 점검 통과 후 effects_master.csv 를 교체한다
규칙: FIX ID는 그 ID의 줄 전체를 fixrows로 교체(effect_no 1부터 연속). 정렬 (effect_id, effect_no). utf-8, LF.
      코인확률 자동 변경 목록(review/merge_todo_coin_rate.csv) 적용. 손대지 않은 줄의 AP=/DP=/HP= 키는 소문자로."""
import csv,re,sys,glob,collections
HDR='effect_id,effect_no,source_span,trigger,condition,cost,target,operation,value,duration,confidence,note'.split(',')
def rd(p): return list(csv.DictReader(open(p,encoding='utf-8-sig',newline='')))
master=rd('effects_master.csv')
fix={}; ok=set(); n_orders=0
for p in sorted(glob.glob('review/results/REVIEW_*_verdict.csv')):
    n_orders+=1
    fp=p.replace('_verdict','_fixrows')
    fr=collections.defaultdict(list)
    for r in rd(fp): fr[r['effect_id']].append(r)
    for v in rd(p):
        e=v['effect_id']
        if v['verdict']=='FIX':
            assert e not in fix, f'중복 FIX {e}'
            rows=sorted(fr[e],key=lambda r:int(r['effect_no']))
            assert rows and [int(r['effect_no']) for r in rows]==list(range(1,len(rows)+1)),f'effect_no 불연속 {e}'
            fix[e]=rows
        elif v['verdict']=='OK': ok.add(e)
        else: raise SystemExit(f'ASK/기타 남음: {e} {v["verdict"]}')
# 주문서 밖 수동 보정(EXTRA_*_fixrows.csv): 주문서 결과를 덮어쓴다
for p in sorted(glob.glob('review/results/EXTRA_*_fixrows.csv')):
    fr=collections.defaultdict(list)
    for r in rd(p): fr[r['effect_id']].append(r)
    for e,rows in fr.items():
        rows=sorted(rows,key=lambda r:int(r['effect_no']))
        assert [int(r['effect_no']) for r in rows]==list(range(1,len(rows)+1)),f'effect_no 불연속 {e}'
        fix[e]=rows; ok.discard(e)
assert not (set(fix)&ok)
ids_master={r['effect_id'] for r in master}
missing=(set(fix)|ok)-ids_master
assert not missing, f'본 표에 없는 ID {sorted(missing)[:5]}'
# 코인확률 자동 변경
coin={(r['effect_id'],r['effect_no']):r for r in rd('review/merge_todo_coin_rate.csv')}
coin_done=[]
key=re.compile(r'(^|;)(AP|DP|HP)=')
out=[]; stat_norm=0
for r in master:
    e=r['effect_id']
    if e in fix: continue
    k=(e,r['effect_no'])
    if k in coin and r['target']==coin[k]['old_target']:
        r['target']=coin[k]['new_target']; coin_done.append(k)
    nv=key.sub(lambda m:m.group(1)+m.group(2).lower()+'=',r['value'])
    if nv!=r['value'] and e in ok: r['value']=nv; stat_norm+=1
    out.append(r)
for e,rows in fix.items():
    for r in rows: out.append({h:('' if r.get(h,'').strip()=='∅' else r.get(h,'')) for h in HDR})
import sys as _s, os as _o; _s.path.insert(0,_o.path.join(_o.path.dirname(_o.path.abspath(__file__)),'tools') if False else 'tools')
import normalize_values
print('값 표기 통일:'); out=normalize_values.norm(out,print)
# modify_stats 줄에 "=0"(0으로 변경)이 변화량과 섞인 경우: =0 부분은 set_stats 줄로 분리
def _zero_segs(r):
    z=[]
    for seg in r['value'].split(';'):
        m=re.fullmatch(r'\s*(ap|dp|hp)\s*=\s*0\s*',seg,re.I)
        if m and re.search(m.group(1)+r'\s*(=|을|를)\s*0',r['source_span'],re.I): z.append(seg)
    return z
def _lo(x):
    x=x.strip(); return x[:2].lower()+x[2:] if x[:2] in('AP','DP','HP') else x
pre=[]; zero_n=0
for r in out:
    z=_zero_segs(r) if r['operation']=='modify_stats' else []
    rest=[x for x in r['value'].split(';') if x.strip() and x not in z]
    if z and rest:
        a=dict(r); a['operation']='set_stats'; a['value']=';'.join(_lo(x) for x in z)
        b=dict(r); b['value']=';'.join(_lo(x) for x in rest)
        pre+=[a,b]; zero_n+=1
    else: pre.append(r)
out=pre
print(f'modify_stats의 =0 분리 {zero_n}줄')
# set_stats 줄에 +/- 변화량이 섞인 경우: 변화량은 modify_stats 줄로 분리(=는 set_stats 유지)
sp=re.compile(r'=[+-]\d')
exp=[]; split_n=0; conv_n=0
for r in out:
    if r['operation']=='set_stats' and sp.search(r['value']):
        segs=[x for x in r['value'].split(';') if x.strip()]
        mod=[x.strip().lower() if x.strip()[:2] in('AP','DP','HP') else x.strip() for x in segs if sp.search(x)]
        st=[x.strip().lower() if x.strip()[:2] in('AP','DP','HP') else x.strip() for x in segs if not sp.search(x)]
        if st and mod:
            a=dict(r); a['value']=';'.join(st); b=dict(r); b['operation']='modify_stats'; b['value']=';'.join(mod)
            a['_o']=int(r['effect_no'])*10; b['_o']=a['_o']+1; exp+= [a,b]; split_n+=1
        else:
            r=dict(r); r['operation']='modify_stats'; r['value']=';'.join(mod); r['_o']=int(r['effect_no'])*10; exp.append(r); conv_n+=1
    else:
        r['_o']=int(r['effect_no'])*10; exp.append(r)
exp.sort(key=lambda r:(r['effect_id'],r['_o']))
cnt={}
for r in exp:
    cnt[r['effect_id']]=cnt.get(r['effect_id'],0)+1; r['effect_no']=str(cnt[r['effect_id']])
out=exp
print(f'set_stats 혼합 분리 {split_n}줄, modify_stats로 변경 {conv_n}줄')
with open('effects_master_merged_candidate.csv','w',encoding='utf-8',newline='\n') as f:
    w=csv.writer(f,lineterminator='\n'); w.writerow(HDR)
    for r in out: w.writerow([r[h] for h in HDR])
with open('review/merge_coin_rate_applied.csv','w',encoding='utf-8',newline='\n') as f:
    w=csv.writer(f,lineterminator='\n'); w.writerow(['effect_id','effect_no'])
    for k in coin_done: w.writerow(k)
print(f'주문서 {n_orders}개, FIX {len(fix)}개 교체, OK {len(ok)}개, 코인확률 변경 {len(coin_done)}/{len(coin)}, OK줄 소문자 정리 {stat_norm}, 총 {len(out)}줄')
if '--apply' in sys.argv:
    import shutil; shutil.copyfile('effects_master_merged_candidate.csv','effects_master.csv'); print('effects_master.csv 교체 완료')
