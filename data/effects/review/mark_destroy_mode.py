# 12-12 사용자 정정: "파괴"는 HP=0 처리라 ▲·★ HP는 파괴되지 않지만, "소멸"은 소각장 이동만이라 기호와 상관없음(카드 도움말 근거).
# 원문에 "소멸"만 있고 "파괴"가 없는 destroy 행에 mode=소멸을 붙여 엔진이 구분할 수 있게 한다. 여러 번 실행해도 결과 같음.
import csv
m='effects_master.csv'
rows=list(csv.reader(open(m,encoding='utf-8')))
n=0
for r in rows:
    if r[7]=='destroy' and '소멸' in r[2] and '파괴' not in r[2] and 'mode=소멸' not in r[8]:
        r[8]=(r[8]+';mode=소멸') if r[8] else 'mode=소멸'; n+=1
csv.writer(open(m,'w',encoding='utf-8',newline=''),lineterminator='\n').writerows(rows)
print('changed',n)
