import json,random,os,re,subprocess,glob,csv
rnd=random.Random(int.from_bytes(os.urandom(8),'big'))
S='/home/claude/myfa'; M='/tmp/bt/mut'
C=json.load(open(S+'/engine/data/cards.json')); E=json.load(open(M+'/engine/data/effects.json'))
R={list(r.values())[0]:r for r in csv.DictReader(open(S+'/data/cards_full.csv',encoding='utf-8-sig'))}
seen=set(json.load(open('/tmp/s200/rank.json'))[:917])|set(open('/tmp/s100/ids.txt').read().split())|set(open('/tmp/s200/ids.txt').read().split())
ok=[i for i in C if C[i]['t'] in 'UMIE' and i in R and i not in seen and len((R[i]['효과문']+R[i]['능력_규칙설명']).strip())>8]
pick=[]
for t,n in (('M',31),('U',27),('I',12),('E',10)): pick+=rnd.sample([i for i in ok if C[i]['t']==t],n)
def act(ids):
    r=subprocess.run(['node','/tmp/bt/active.mjs',M,*ids],capture_output=True,text=True)
    return json.loads(r.stdout) if r.returncode==0 else None
base=act(pick)
def mutrow(i):
    rows=json.loads(json.dumps(E[i])); idx=[k for k,r in enumerate(rows) if 'B' not in (r[7] or '')]
    if not idx: return None
    k=rnd.choice(idx); r=rows[k]; kind=rnd.choice(['num','num','target','stat','drop','cond'])
    if kind=='num':
        f=rnd.choice([1,4,5]); ms=list(re.finditer(r'\d+',r[f]))
        if not ms: return None
        m=rnd.choice(ms); v=int(m.group()); d=10 if v>=10 else 1; nv=v+d if v<=d or rnd.random()<.5 else v-d
        r[f]=r[f][:m.start()]+str(nv)+r[f][m.end():]
    elif kind=='target':
        sw={'all_allies':'all_enemies','all_enemies':'all_allies','enemy_field_unit_1':'enemy_field_unit_2','ally_field_unit_1':'ally_field_unit_2','self':'opponent','opponent':'self','last_enemy_field_unit':'enemy_field_unit_1','next_enemy_field_unit':'opponent','next_ally_field_unit':'self'}
        if r[2] not in sw: return None
        r[2]=sw[r[2]]
    elif kind=='stat':
        a,b=rnd.sample(['ap','dp','hp'],2)
        if not re.search(r'\b'+a+'=',r[4]) or re.search(r'\b'+b+'=',r[4]): return None
        r[4]=re.sub(r'\b'+a+'=',b+'=',r[4])
    elif kind=='drop': rows.pop(k)
    else:
        if not r[1]: return None
        c=re.sub('≥','>',r[1],count=1) if '≥' in r[1] else re.sub('≤','<',r[1],count=1) if '≤' in r[1] else ''
        r[1]=c
    return (kind,k,E[i][k],rows) if rows!=E[i] else None
def block(src,pos):
    j=src.find('{',src.find('=>',pos)) if '=>' in src[pos:pos+400] else src.find('{',pos)
    e=src.find('\n',pos); 
    if j<0 or j>e: return pos,e
    d=0;k=j
    while k<len(src):
        if src[k]=='{': d+=1
        elif src[k]=='}':
            d-=1
            if d==0: break
        k+=1
    return pos,max(k,e if src.find('\n',pos)>k else k)
def mutjs(b):
    kind=rnd.choice(['num','num','side','stat','cmp','round','str','guard','sign'])
    def one(p,rep):
        ms=list(re.finditer(p,b)); 
        if not ms: return None
        m=rnd.choice(ms); return kind,b[:m.start()]+rep(m)+b[m.end():],b[max(0,m.start()-30):m.end()+30]
    head=b.find('=>')
    if kind=='num':
        def rp(m): v=int(m.group()); d=10 if v>=10 else 1; return str(v+d if v<=d or rnd.random()<.5 else v-d)
        return one(r'(?<![\w.\'#])\d+(?![\w\'])',rp)
    if kind=='side': return one(r'\bx\.(A|B|me|foe)\b',lambda m:'x.'+{'A':'B','B':'A','me':'foe','foe':'me'}[m.group(1)])
    if kind=='stat': return one(r'\b(ap|hp|dp)(?=:)',lambda m:{'ap':'hp','hp':'ap','dp':'hp'}[m.group(1)])
    if kind=='cmp': return one(r' (>=|<=|===|!==|>|<) ',lambda m:' '+{'>=':'>','<=':'<','===':'!==','!==':'===','>':'>=','<':'<='}[m.group(1)]+' ')
    if kind=='round': return one(r'Math\.(ceil|floor|min|max)',lambda m:'Math.'+{'ceil':'floor','floor':'ceil','min':'max','max':'min'}[m.group(1)])
    if kind=='str':
        g=[['불','물','대지','숲','빛','암흑','금속'],['장비','마법','야수']]
        return one(r"'(불|물|대지|숲|빛|암흑|금속|장비|마법|야수)'",lambda m:"'"+rnd.choice([z for q in g if m.group(1) in q for z in q if z!=m.group(1)])+"'")
    if kind=='guard': return one(r'if \([^()]*(?:\([^()]*\)[^()]*)*\) return;',lambda m:'')
    return one(r'(?<=: )-(?=[\w(])',lambda m:'')
planted={}; skipped=[]
for i in pick:
    if rnd.random()>=0.68: continue
    done=False
    if base[i] is None:
        for _ in range(60):
            m=mutrow(i)
            if m: planted[i]={'where':'rows','kind':m[0],'row':m[1],'old':m[2],'new':m[3]}; E[i]=m[3]; done=True; break
    else:
        files=sorted(glob.glob(M+'/engine/custom*.js')); locs=[]
        for f in files:
            s=open(f).read()
            for m in re.finditer(r'(?m)^\s*(?:[A-Z][A-Za-z0-9]*\.)?'+i+r'(?: =|:)',s): locs.append((f,m.start()))
        for _ in range(40):
            if not locs: break
            f,p=rnd.choice(locs); s=open(f).read(); a,b=block(s,p); m=mutjs(s[a:b+1])
            if not m: continue
            open(f,'w').write(s[:a]+m[1]+s[b+1:]); now=act([i])
            if now and now[i]!=base[i]: planted[i]={'where':os.path.basename(f),'kind':m[0],'ctx':m[2],'old':s[a:b+1],'new':m[1]}; done=True; break
            open(f,'w').write(s)
    if not done: skipped.append(i)
json.dump(E,open(M+'/engine/data/effects.json','w'),ensure_ascii=False,separators=(',',':'))
json.dump({'planted':planted,'skipped':skipped},open('/tmp/bt/.secret.json','w'),ensure_ascii=False,indent=1)
rnd.shuffle(pick); json.dump(pick,open('/tmp/bt/pick.json','w'))
a=act(pick); assert a and 30<=len(planted)<=55
print('심기 끝 (개수·위치 비공개)')
