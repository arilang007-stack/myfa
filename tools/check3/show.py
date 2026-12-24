import json,csv,re,sys
import os;S=os.path.abspath(os.path.dirname(__file__)+'/../..'); C=json.load(open(S+'/engine/data/cards.json')); P=sorted(json.load(open('/tmp/check3/pick.json'))['pick'],key=lambda i:('MEIU'.index(i[0]),i))
R={list(r.values())[0]:r for r in csv.DictReader(open(S+'/data/cards_full.csv',encoding='utf-8-sig'))}
conf=open(S+'/data/effects/USER_CONFIRMED_RULES.md').read().split('\n')+open(S+'/data/effects/추정_통합.md').read().split('\n')
cl=lambda s:re.sub(r'\s*/?\s*\n\s*/?\s*',lambda m:' ',s).strip()
def one(s): return re.sub(r'\s*/\s*\n\s*','',s).replace('\n',' ')
a,b=map(int,sys.argv[1:])
for i in P[a:b]:
    c=C[i];r=R[i]
    h=f"## {i} {c['n']}[{c.get('rk','')}] L{c['lv']} {c['at']}"
    if c['t']=='U': h+=f" {c['race']}/{c['aff']} {c['eq']} {c['st']} ({c['coin']}) 유지{c['up']} <{c['sk']}>"
    elif c['t']=='M': h+=' '+str(c.get('tm'))
    elif c['t']=='E': h+=' '+str({k:v for k,v in c.items() if k in('tm','keep','dur','turns','up')})
    print(h); print(' '+cl(one(r['효과문']))); x=cl(one(r['능력_규칙설명']))
    if x: print(' ‖ '+x)
    n=[l[:260] for l in conf if i in l or (len(c['n'])>=4 and c['n'] in l)][:3]
    for l in n: print('  [확정/추정] '+l)
