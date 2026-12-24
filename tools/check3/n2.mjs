// 헬크로스 M03372 (글: 12-25 사용자가 준 원문과 우리 DB 같음)
import {M,end} from './T.mjs'; const u=(n,r='')=>`U ${n} 3/3/20 ${r}`; const hc=n=>Array(n).fill('M01599'); const S=n=>({a:{불:n},t:n});
const morph=l=>s=>{const w=s.a.map(k=>s.u[k]?.n).concat(s.aG.slice()); return '';};
const off=i=>s=>{const v=s.players[0].field[i];v.acted=true;v.st=[{name:'행동불능',left:3,n:0,total:3}]};
M('M03372','소각장2 불2이하',{a:[u('가')],aG:hc(2),aH:['U 손','U 둘'],e:[u('ㄱ'),u('ㄴ'),u('ㄷ')],soul:S(2)},{aH:v=>v[0]==='헬크로스'&&v[1]==='둘',u:{e1:{s:'3/2/19'},e2:{s:'3/2/19'}}});
M('M03372','소각장4 최대5',{a:[u('가')],aG:hc(4),e:[u('ㄱ')],soul:S(2),aH:['U 손']},{aH:v=>v[0]==='헬크로스',u:{e1:{s:'3/2/18'}}});
M('M03372','소각장0',{a:[u('가')],e:[u('ㄱ')],soul:S(2),aH:['U 손']},{aH:v=>v[0]==='헬크로스'});
const who=(s,l)=>(s.a.includes(l)||!s.u[l]);
M('M03372','불3 마법 뒤 유닛',{slot:1,a:[u('앞'),u('뒤'),u('끝')],e:[u('ㄱ')],soul:S(3),aH:['U 손']},{skip:['a','aG','a1.act','NEW','eL','*.s','e','eG'],f:s=>s.a.includes('a1')&&!s.a.includes('a2')&&s.a.includes('a3')?'':'필드 '+s.a});
M('M03372','불3 뒤가 행불',{slot:0,a:[u('가'),u('나')],e:[u('ㄱ')],soul:S(3),aH:['U 손'],prep:off(1)},{skip:['a','aG','a1.act','NEW','eL','*.s','e','eG'],f:s=>s.a.includes('a1')&&!s.a.includes('a2')?'':'필드 '+s.a});
M('M03372','불3 뒤에 유닛 없음',{slot:1,a:[u('앞')],e:[u('ㄱ')],soul:S(3),aH:['U 손']},{skip:['a1.act']});
for(const [t,L,want,gr] of [['신규 2장',['M03372'],0,0],['신규 3장',['M03372','M03372'],0,1],['기존 1장',['M01599'],0,1]]) M('M03372','필드 '+t,{slot:0,a:[u('가'),...L],e:[u('ㄱ')],soul:S(2),aH:['U 손','U 둘']},{skip:['aH','*.s','a','aG','a2.act','a3.act','e1.s'],f:s=>{const n=s.a.filter(l=>s.u[l].n==='헬크로스').length+s.aG.filter(v=>v==='헬크로스').length;return n===want+gr?'':'남은 헬크로스 '+n}});
end();
