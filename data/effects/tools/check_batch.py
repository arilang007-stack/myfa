#!/usr/bin/env python3
"""사용법: python3 check_batch.py 8 15   (ORDER_008 ~ ORDER_015를 한꺼번에 검사하고 알려진 실수 패턴을 훑는다)"""
import csv,re,subprocess,sys,collections,os
a,b=int(sys.argv[1]),int(sys.argv[2]);here=os.path.dirname(os.path.abspath(__file__));base=os.path.join(here,'..','orders')
COND=re.compile(r'(이면|존재시|없으면|이하면|이상이면|경우|실패시|일 때|할 때)')
tot=collections.Counter();flag=[]
for n in range(a,b+1):
    nm=f'{n:03d}';src=f'{base}/source/ORDER_{nm}_source.csv';res=f'{base}/results/ORDER_{nm}_result.csv'
    if not os.path.exists(res): print(f'ORDER_{nm}: 결과 파일 없음');continue
    out=subprocess.run(['python3',f'{here}/check_order.py',src,res],capture_output=True,text=True).stdout
    fails=[l for l in out.splitlines() if l.startswith('FAIL')]
    S={r['effect_id']:r for r in csv.DictReader(open(src,encoding='utf-8-sig'))}
    R=list(csv.DictReader(open(res,encoding='utf-8-sig')))
    full=lambda e:''.join(S[e][k] for k in('효과문','능력_규칙설명','특수기술'))
    by=collections.defaultdict(list)
    for r in R: by[r['effect_id']].append(r)
    p=collections.defaultdict(list)
    for r in R:
        e=r['effect_id']
        if COND.search(r['source_span']) and not r['condition'].strip() and r['operation']!='none': p['조건 열 비어 있음'].append(e)
        if r['target'] in('enemy_field_unit_1','ally_field_unit_1') and re.search(r'유닛 ?1 ?, ?2',r['source_span']) and not any(x['target'].endswith('_2') for x in by[e]): p['유닛 1,2 뭉침'].append(e)
        if r['duration']=='persistent' and '무한' not in full(e): p['persistent(무한턴 없음)'].append(e)
        if r['duration']=='permanent' and '영구' not in full(e): p['permanent(영구 없음)'].append(e)
        if r['duration']=='while_on_field' and '필드에 있는 동안' not in full(e) and r['operation'] not in('summon_rule','generate_soul'): p['while_on_field 의심'].append(e)
        if r['operation']=='modify_stats' and re.search(r'(^|;)\s*(C|AC|DC|HC)=',r['value']): p['C/AC/DC/HC를 modify_stats로'].append(e)
        if r['operation']=='other' and re.search(r'(^|;)\s*(C|AC|DC|HC)=',r['value']): p['C/AC/DC/HC를 other로'].append(e)
        if r['operation']=='modify_stats' and r['target']=='equipped_unit' and re.search(r'=\d',r['source_span']) and re.search(r'(^|;)(ap|dp|hp)=\d',r['value']): p['=N을 modify_stats로 의심'].append(e)
        if r['operation']=='none' and re.search(r'(조건|발동)',r['value']+r['note']) : p['조건 전용 none 행 의심'].append(e)
    hi=sum(r['confidence']=='high' for r in R);ou=sum(1 for r in R if {'other','unknown'}&{r['trigger'],r['target'],r['operation']})
    print(f'ORDER_{nm}: 행 {len(R)} ID {len(by)}/{len(S)} high {hi}({hi/len(R):.0%}) other {ou/len(R):.0%} 검사 {"통과" if not fails else "FAIL "+"; ".join(f[:70] for f in fails)}')
    for k,v in p.items(): print(f'   - {k}: {len(v)}행 {sorted(set(v))[:6]}');tot[k]+=len(v)
    if hi==0: print('   - high가 하나도 없음(4-3장 위반 의심)')
print('합계 패턴:',dict(tot) or '없음')
