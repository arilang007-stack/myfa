# 채점: python3 tools/check3/grade.py 시험파일.mjs ...   (복사본만 돌려 판정 → 정답 공개 → 진짜 버전과 비교)
# 찾음 = 복사본에서 어긋났고, 그 결과가 진짜 버전과 다름(우연히 지목한 것은 놓침으로 셈). 놓친 것 중 "심어도 결과가 안 변하는 것"은 사람이 보고 뺀 뒤 비율을 낼 것.
import subprocess,sys,json,re,os
S=os.path.abspath(os.path.dirname(__file__)+'/../..'); W='/tmp/check3'
def run(root):
    o={}
    for f in sys.argv[1:]:
        t=subprocess.run(['node',f],capture_output=True,text=True,env={**os.environ,'ROOT':root}).stdout; cur=None
        for l in t.split('\n'):
            m=re.match(r'✗ (\w+)',l)
            if m: cur=m.group(1); o[cur]=''
            elif l.startswith('   [') and cur: o[cur]+=l+'\n'
    return o
mut,real=run(W+'/mut'),run(S); sec=json.load(open(W+'/.secret.json')); p=sec['planted']
hit=[i for i in p if i in mut and mut[i]!=real.get(i)]; miss=[i for i in p if i not in hit]
print(f'심은 {len(p)} / 찾음 {len(hit)} = {100*len(hit)/max(1,len(p)):.0f}%'); 
for i in miss:
    q=p[i]; print('놓침',i,q['kind'],q.get('ctx') or ''); print('  옛',str(q['old'])[:400]); print('  새',str(q['new'])[:400])
print('진짜 버전에서 어긋난 카드(직접 확인):'); [print(' ',i,v) for i,v in real.items()]
