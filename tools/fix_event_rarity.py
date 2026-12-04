# 원본에 레어도 아이콘이 없던 이벤트 카드 17장 → 레어도 '이벤트'
import csv,sys
IDS={'M03272','U06989','U06990','U06991','U06992','U06993','U06994','U06995','U06996','U06997','U06998','U06999','U07000','U07001','U07002','U07065','U07160'}
for p in sys.argv[1:]:
    R=list(csv.DictReader(open(p,encoding='utf-8-sig'))); F=list(R[0].keys()); n=0
    for r in R:
        if r['카드ID'] in IDS and r.get('레어도','')=='': r['레어도']='이벤트'; n+=1
    w=csv.DictWriter(open(p,'w',encoding='utf-8-sig',newline=''),fieldnames=F); w.writeheader(); w.writerows(R); print(p,n)
