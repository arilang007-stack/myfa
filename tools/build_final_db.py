import csv,subprocess
subprocess.run(['python3','/home/claude/fm/scripts/final_merge.py'])
eff={}
for i,l in enumerate(open('/home/claude/fm/trans/효과문_최종.tsv',encoding='utf-8')):
    if i==0: continue
    k,v=l.rstrip('\n').split('\t',1); eff[k]=v
note=dict(l.rstrip('\n').split('\t',1) for l in open('/home/claude/fm/trans/부가설명.tsv',encoding='utf-8') if l.strip())
land={}
for i,l in enumerate(open('/home/claude/fm/trans/지형_판독.tsv',encoding='utf-8')):
    if i: q=l.rstrip('\n').split('\t'); land[q[0]]=q[1:]
rank=dict(l.rstrip('\n').split('\t') for l in open('/home/claude/fm/trans/유닛_랭크.tsv',encoding='utf-8'))
coin=dict(l.rstrip('\n').split('\t') for l in open('/home/claude/fm/trans/유닛_코인.tsv',encoding='utf-8'))
stat={l.split('\t')[0]:l.rstrip('\n').split('\t')[1:] for l in open('/home/claude/fm/trans/유닛_공방체표기.tsv',encoding='utf-8')}
def add(p):
    R=list(csv.DictReader(open(p,encoding='utf-8-sig'))); F=list(R[0].keys())
    if '효과문' not in F: F.insert(F.index('능력_규칙설명'),'효과문')
    F=[c for c in F if c!='부가설명']
    if '공방체표기' not in F: F.insert(F.index('HP')+1,'공방체표기')
    if '코인' not in F: F.insert(F.index('HP')+1,'코인')
    if '랭크' not in F: F.insert(F.index('레어도')+1,'랭크')
    for c in ('지형LP','생성소울'):
        if c not in F: F.insert(F.index('효과문'),c)
    for r in R:
        r['효과문']=eff.get(r['카드ID'],r.get('효과문',''))
        if r['카드ID'] in land: r['지형LP'],r['생성소울'],r['효과문']=land[r['카드ID']]
        else: r['지형LP']=r['생성소울']=''
        r['랭크']=rank.get(r['카드ID'],'')
        r['코인']=coin.get(r['카드ID'],'') if r['종류']=='유닛' else ''
        if r['카드ID'] in stat: t=stat[r['카드ID']]; r['공방체표기']=t[0]; r['AP'],r['DP'],r['HP']=t[1],t[2],t[3]
        else: r['공방체표기']=''
    w=csv.DictWriter(open(p,'w',encoding='utf-8-sig',newline=''),fieldnames=F); w.writeheader(); w.writerows(R)
    print(p,len(R),sum(bool(r['효과문']) for r in R))
add('/home/claude/fm/proj/카드DB.csv')
# sync pack copy (keeps 이미지파일 column)
P=list(csv.DictReader(open('/home/claude/fm/pack/카드DB.csv',encoding='utf-8-sig')))
src={r['카드ID']:r for r in csv.DictReader(open('/home/claude/fm/proj/카드DB.csv',encoding='utf-8-sig'))}
F=[c for c in src[next(iter(src))].keys() if c not in('이미지_작은','이미지_큰','부가설명')]+['이미지파일']
out=[{**{c:src[r['카드ID']].get(c,'') for c in F if c!='이미지파일'},'이미지파일':r['이미지파일']} for r in P]
w=csv.DictWriter(open('/home/claude/fm/pack/카드DB.csv','w',encoding='utf-8-sig',newline=''),fieldnames=F); w.writeheader(); w.writerows(out)
print('pack',len(out))
