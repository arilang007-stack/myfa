# 작업 끝날 때마다 돌려서 보고에 붙일 것: python3 tools/check3/progress.py
import csv,json,os,collections
S=os.path.abspath(os.path.dirname(__file__)+'/../..'); C=json.load(open(S+'/engine/data/cards.json'))
T={'U':'유닛','M':'마법','I':'아이템','E':'인첸트'}; tot=collections.Counter(c['t'] for i,c in C.items() if c['t'] in T)
done={r['번호'] for r in csv.DictReader(open(S+'/data/effects/점검3차_기록.csv')) if r['번호'] in C and r['결과'].startswith(('시험 통과','고침'))}
n=collections.Counter(C[i]['t'] for i in done)
for k in 'UMIE': print(f'{T[k]} {n[k]:,}/{tot[k]:,} = {100*n[k]/tot[k]:.1f}%')
print(f'전체 {len(done):,}/{sum(tot.values()):,} = {100*len(done)/sum(tot.values()):.1f}%')
