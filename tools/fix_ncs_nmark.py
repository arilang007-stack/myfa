# 흰 N 구슬(무속성 NCS 소울) 카드 21장의 소환조건을 카드 그림의 구슬 수대로 고침 (2026-12-04 육안 확인)
import csv,sys
FIX={'U04196':'NCS2 무1','U04209':'NCS4 무2','U04677':'NCS4 무2','U05086':'NCS3 무3',
'U05238':'NCS1 무3','U05239':'NCS1 무3','U05240':'NCS1 무3','U05241':'NCS1 무3',
'U05836':'NCS3 무4','U05837':'NCS3 무4','U05838':'NCS3 무4','U05839':'NCS3 무4','U06127':'NCS4 무3',
'U06472':'NCS1 무4','U06686':'NCS1','U06805':'NCS1 무3','U06813':'NCS1','U06843':'NCS3 무2',
'U07105':'NCS1','U08258':'NCS1 무3','U08259':'NCS1 무2'}
for p in sys.argv[1:]:
    R=list(csv.DictReader(open(p,encoding='utf-8-sig'))); F=list(R[0].keys()); n=0
    for r in R:
        if r['카드ID'] in FIX: r['소환조건']=FIX[r['카드ID']]; n+=1
    w=csv.DictWriter(open(p,'w',encoding='utf-8-sig',newline=''),fieldnames=F); w.writeheader(); w.writerows(R)
    print(p,n)
