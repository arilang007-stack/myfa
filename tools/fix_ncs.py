# 무속성 카드의 회색 N 구슬(NCS 소울)을 '금속'으로 잘못 읽은 소환조건을 'NCS'로 고침
import csv,sys
for p in sys.argv[1:]:
    R=list(csv.DictReader(open(p,encoding='utf-8-sig'))); F=list(R[0].keys()); n=0
    for r in R:
        s=r.get('소환조건','')
        if r['속성']=='없음' and '금속' in s and '암흑' not in s:
            r['소환조건']=s.replace('금속','NCS'); n+=1
    w=csv.DictWriter(open(p,'w',encoding='utf-8-sig',newline=''),fieldnames=F); w.writeheader(); w.writerows(R)
    print(p,n)
