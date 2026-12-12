# 눈 대조 정정 적용기. 사용: python3 tools/apply_fixes.py review/fixes_xxx.py  (여러 번 실행해도 결과 같음)
# 주의: DEL이 들어 있는 정정 파일은 한 번만 적용할 것(두 번째 적용 시 번호가 바뀌어 엉뚱한 행이 지워질 수 있음)
# 정정 파일 형식: F=[(id,effect_no,열번호,새값)], DEL=[(id,effect_no)], ADD=[(id, [span,trigger,condition,cost,target,operation,value,duration,confidence,note])]
# 열번호: 2 span,3 trigger,4 condition,5 cost,6 target,7 operation,8 value,9 duration,10 confidence,11 note
import csv,sys,importlib.util
spec=importlib.util.spec_from_file_location('fx',sys.argv[1]); fx=importlib.util.module_from_spec(spec); spec.loader.exec_module(fx)
m='effects_master.csv'
rows=list(csv.reader(open(m,encoding='utf-8')))
F=getattr(fx,'F',[]); DEL={(a,str(b)) for a,b in getattr(fx,'DEL',[])}; ADD=getattr(fx,'ADD',[])
d={}
for a,b,c,v in F: d.setdefault((a,str(b)),[]).append((c,v))
ch=0
for r in rows:
    for c,v in d.get((r[0],r[1]),[]):
        if r[c]!=v: r[c]=v; ch+=1
n0=len(rows)
rows=[r for r in rows if (r[0],r[1]) not in DEL]
gone={k[0] for k in DEL}
for i in gone:  # 지운 ID는 effect_no를 1부터 다시 매김(검사 8번)
    k=0
    for r in rows:
        if r[0]==i: k+=1; r[1]=str(k)
dl=n0-len(rows)
ad=0
for i,body in ADD:
    exist=[r for r in rows if r[0]==i]
    if any(r[6]==body[4] and r[7]==body[5] and r[8]==body[6] for r in exist): continue
    no=str(max(int(r[1]) for r in exist)+1)
    idx=max(k for k,r in enumerate(rows) if r[0]==i)
    new=[i,no]+body
    if len(rows[idx])==13: new.append(rows[idx][12])  # 발동시점 열은 같은 효과 ID의 값을 따라감
    rows.insert(idx+1,new); ad+=1
csv.writer(open(m,'w',encoding='utf-8',newline=''),lineterminator='\n').writerows(rows)
print('changed',ch,'deleted',dl,'added',ad)
