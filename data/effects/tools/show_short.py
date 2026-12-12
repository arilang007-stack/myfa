import csv,json,sys,collections
u={x['effect_id']:x for x in csv.DictReader(open('effects_unique.csv',encoding='utf-8-sig'))}
m=list(csv.DictReader(open('effects_master.csv',encoding='utf-8')))
by=collections.defaultdict(list)
for x in m: by[x['effect_id']].append(x)
ids=json.load(open('/tmp/'+(sys.argv[3] if len(sys.argv)>3 else "short_ids")+'.json'))
a,b=int(sys.argv[1]),int(sys.argv[2])
for i in ids[a:b]:
    x=u[i]; t=(x['효과문']+' | '+x['능력_규칙설명']+((' | '+x['특수기술']) if x['특수기술'] else '')).replace('\n',' ')
    print(f"{i} [{x['sample_name']}] {t}")
    for r in by[i]:
        print(f"   {r['effect_no']}:{r['trigger']}/{r['target']}/{r['operation']}/{r['value']}"+(f" ?{r['condition']}" if r['condition'] else '')+(f" $${r['cost']}" if r['cost'] else '')+f" ~{r['duration']}"+('' if r['confidence']=='high' else f" ({r['confidence']})"))
