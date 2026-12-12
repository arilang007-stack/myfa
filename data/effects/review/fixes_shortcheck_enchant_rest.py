# 짧은 원문 눈 대조: 인첸트 나머지 82개 (X01057~X01286) 정정 기록. (id, effect_no, 열번호, 새 값)
# 열: 3 trigger, 4 condition, 6 target, 8 value
F=[
('X01102','1',4,'슬롯 물 속성 장비 유닛'),('X01102','2',4,'슬롯 물 속성 장비 유닛'),
('X01131','1',4,'슬롯 숲 속성 유닛'),('X01131','2',4,'슬롯 숲 속성 유닛'),
('X01160','1',4,'슬롯 유닛 숲 속성'),
('X01163','2',4,'슬롯 유닛에 ▲·★ 있음'),
('X01168','1',6,'ally_empty_slot'),
('X01173','2',4,'슬롯 유닛 오 소속'),
# 방어고정 = DP 고정 기호. DB에서 고정 기호는 '*'로 쓰는 행이 가장 많아(33행) 그 표기에 맞춤
('X06940','1',8,'dp_symbol=*'),('X07073','2',8,'dp_symbol=*'),
]
if __name__=='__main__':
    import csv
    m='effects_master.csv'
    rows=list(csv.reader(open(m,encoding='utf-8')))
    d={(a,b):[] for a,b,_,_ in F}
    for a,b,c,v in F: d[(a,b)].append((c,v))
    n=0
    for r in rows:
        for c,v in d.get((r[0],r[1]),[]):
            if r[c]!=v: r[c]=v; n+=1
    csv.writer(open(m,'w',encoding='utf-8',newline=''),lineterminator='\n').writerows(rows)
    print('changed',n)
