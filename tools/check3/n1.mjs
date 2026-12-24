// '행동가능 다음 유닛' 중 조건이 필요한 카드. X(바로 뒤)가 행동불능 → Y가 받아야 함
import {F,E,M,end,mk,P,cards,act} from './T.mjs'; const x=(n,s='5/5/60',r='')=>`U ${n} ${s} ${r}`;
const off=(p,i)=>S=>{const u=S.players[p].field[i];u.acted=true;u.st=[{name:'행동불능',left:3,n:0,total:3}]}; const all=(...f)=>S=>f.forEach(g=>g(S));
const D=(cid,tag,o,xs,ys)=>{ F(cid,tag,{...o,prep:all(off(o.side??1,1),o.p||(()=>{}))},{f:s=>{const w=(o.side??1)?'e':'a'; const ex=s.u[w+'2'],ey=s.u[w+'3']||s.u[s[w][2]]; const g=[ex?.s,ey?.s]; return (xs===g[0]&&(typeof ys==='function'?ys(ey,s):ys===g[1]))?'':'X '+g[0]+' Y '+JSON.stringify(ey)},skip:K,u:{}}); };
const K=['e4.st','e4.s','a','e','aG','eG','aH','eH','aL','eL','aN','eN','aS','eS','aD','eD','aT','eT','aB','eB','alp','elp','NEW',...['a1','a2','a3','e1','e2','e3'].flatMap(l=>['s','act','k','st','sym','sk','coin','rate','item','lv','up','aff','race','eq','n'].map(k=>l+'.'+k))];
const foe=[x('앞','1/0/200','c=불2 lv=3'),x('엑'),x('와')], weak=[x('앞','1/0/4','c=불2 lv=3'),x('엑'),x('와')];
for(const i of ['U05430','U06336']) for(const t of [3,4]) D(i,'홀짝 '+t,{a:[i],e:foe,soul:{a:{},t},xo:{st:'9 / 0 / 60'}},'5/5/60',t===3?'0/5/60':'5/5/60');
D('U06341','홀수 ▼',{a:[i341()],e:weak,xo:{st:'9 / 0 / 60'},p:S=>{S.players[0].field[0].kills=2}},'5/5/60',(y)=>y.sym==='▼,▼,▼'); function i341(){return 'U06341'}
D('U06341','짝수 없음',{a:['U06341'],e:weak,xo:{st:'9 / 0 / 60'},p:S=>{S.players[0].field[0].kills=1}},'5/5/60',(y)=>y.sym===',,');
for(const i of ['U06396','U06400','U06408']) D(i,'소울크로스',{a:[i],e:foe,xo:{st:'9 / 0 / 60'},p:S=>{S.phase='atk';act(S,{t:'shadow',slot:0,k:0})}},'5/5/60','5/5/59');
D('U06830','소울크로스',{a:['U06830'],e:foe,xo:{st:'9 / 0 / 60'}},'5/5/60','5/5/59');
D('U07546','대나무숲3',{a:['U07546'],aB:Array(3).fill('L 대나무숲'),e:foe,xo:{st:'9 / 0 / 60'}},'5/5/60','3/3/58');
D('U07974','데브',{a:['U07974'],eG:Array(5).fill('U 묘'),e:foe,xo:{st:'9 / 0 / 60'}},'5/5/60',y=>y?.n==='데브');
D('U07974','소각장 3장',{a:['U07974'],eG:Array(3).fill('U 묘'),e:foe,xo:{st:'9 / 0 / 60'}},'5/5/60','5/5/60');
D('U06518','아이컨택 1,2',{a:['U06518'],e:[...weak,x('넷')],xo:{st:'9 / 0 / 60'}},'5/5/60',(y,s)=>y.st.includes('아이컨택')&&s.u.e4.st.includes('아이컨택')&&!s.u.e2.st.includes('아이컨택'));
D('U07176','라이즈업 상태',{a:['U07176',x('ㄱ')],e:foe,xo:{st:'9 / 0 / 60'},p:S=>{S.players[0].field[0].st=[{name:'라이즈업',left:2,n:0,total:2,src:'U07176'}]}},'5/5/60',(y,s)=>y.s==='3/5/58'&&s.u.e1.s.startsWith('1/'));
end();
