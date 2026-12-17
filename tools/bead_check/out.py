import csv,pickle,collections,re
exec(open('det.py').read().split('M=np.zeros')[0])
res=pickle.load(open('res.pkl','rb'));bad=pickle.load(open('bad.pkl','rb'))
old={}
for f in('summon_site_sync_20261217','enchant_soul_site_diff_20261217'):
    for r in csv.DictReader(open(f'/home/claude/myfa/data/{f}.csv',encoding='utf-8-sig')):old[r['카드ID']]=r['이전소환조건']
def s(d):return ' '.join(f'{c}{d[c]}' for c in COL if d.get(c))
C=collections.Counter();out=[]
for i,n,db,got,k in bad:
    if not got: t='못 읽음(NCS 구슬)' if 'NCS' in db else '못 읽음(기타)'
    elif i in old and got==cnt(old[i]): t='그림=사이트 정정 전 값'
    elif 'site' in k: t='그림이 정정 전·후 값 모두와 다름'
    else: t='그림과 DB가 다름'
    C[t,k.split('/')[0]]+=1;out.append((t,i,n,db,s(got)))
for r in rows:
    if r['종류']!='지형' and '듀얼' not in r['구슬구성']+r['구슬근거'] and res[r['카드ID']] is None:
        C['그림 없음','']+=1;out.append(('그림 없음',r['카드ID'],r['이름'],r['구슬구성'],''))
out.sort()
with open('/home/claude/myfa/data/bead_image_check_20261217.csv','w',encoding='utf-8-sig',newline='') as f:
    w=csv.writer(f);w.writerow(['구분','카드ID','이름','DB구슬구성','그림판독']);w.writerows(out)
for a in sorted(C.items()):print(a)
t=collections.Counter()
for x in out:t[x[0]]+=1
print(t,len(out))
