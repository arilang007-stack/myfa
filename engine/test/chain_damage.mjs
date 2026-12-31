// Synthetic boards, real spell definitions and fireMagic. Expected amounts and
// target order come from the card text, independently of the engine's pool().
import fs from 'node:fs';
import assert from 'node:assert/strict';
import {newGame,hooks,fireMagic,stat} from '../game.js';
const read=n=>JSON.parse(fs.readFileSync(new URL('../data/'+n+'.json',import.meta.url)));
const cards=read('cards'),effects=read('effects'),abilities=read('abilities');
const id=n=>'M'+String(n).padStart(5,'0');
const L=n=>cards[id(n)].lv;
const cases=[];
function test(n,amount,order='dh',opts={}){cases.push({n,amount,order,...opts})}
// 2 allies 6/3/7, level 5, upkeep 2, name length 4, 2/2/2 coins.
// 4 opposing units lv2, upkeep 1, name length 2, one coin. No hand by default.
function run(t,side,wide){
 const {n,order}=t,spell=id(n),at=t.at||'불';
 const A='U99991',B='U99992',C='U99993',I='I99991',M='M99991',E='E99991',T='L99991';
 const base={...cards.U07564,sk:'일반공격',at,n:'시험아군',lv:5,up:2,st:'6 / 3 / 7',coin:'+C2 / -C2 / +C2',cost:{a:{[at]:3},t:5},...t.unit};
 Object.assign(cards,{[A]:base,[C]:{...base,...t.other},[B]:{...base,n:'수비',lv:2,up:1,st:'1 / 1 / 1',coin:'+C1 / 0 / 0',at:'물',aff:'없음',race:'없음',cost:{a:{물:1},t:2},sk:'일반공격'},
 [I]:{t:'I',n:'도구',lv:2,at:'금속',cost:{a:{금속:2},t:2},eq:['만능']},
 [M]:{t:'M',n:'시험마법',lv:5,at,cost:{a:{[at]:2},t:5}},[E]:{t:'E',n:'시험인챈',lv:5,at,cost:{a:{[at]:2},t:5}},
 [T]:{t:'L',n:t.land||'시험지형',at,prod:{a:{[at]:1},t:1},lp:1}});
 const S=newGame({cards,effects,abilities,decks:[0,1].map(()=>Array(50).fill('L00007')),seed:14});
 S.attacker=side;S.phase='battle';S.inBattle=true;S.turn=t.turn||18;
 const p=S.players[side],q=S.players[1-side],H=hooks(S),card=id=>({id,k:S.uid++});
 const copies=(k,num)=>Array.from({length:num},()=>card(k));
 const hand=(P,k,num)=>P.hand=[...copies(k,num),...Array(6-num).fill(null)];
 hand(p,A,t.hand||0);hand(q,B,t.enemyHand||0);
 p.life=q.life=45;p.soul={a:{[at]:8},t:10};q.soul={a:{물:2},t:4};
 p.back=copies(T,t.terrain??6);
 const m=p.field[0]={kind:'M',card:card(spell),slot:0,owner:side,lv:L(n)};
 const a=Array.from({length:t.count??2},(_,j)=>H.summon(p,j&&t.other?C:A,j+1,{}));
 const b=Array.from({length:t.enemies??4},(_,j)=>H.summon(q,B,j,{}));
 const fromBack=order.startsWith('-'),keys=[...order.replace('-','')].map(k=>({a:'ap',d:'dp',h:'hp'})[k]);
 const list=t.self?a:b;
 list.forEach((u,i)=>{const j=fromBack?list.length-1-i:i;
  u.base={ap:wide?3:1,dp:wide?2:1,hp:j===list.length-1?50:wide?9:1};
 });
 const env={S,p,q,H,a,b,card,copies,hand,A,B,C,I,M,E,T,m,wide};
 if(t.item)for(const u of a)u.item=card(I);
 t.setup?.(env);
 const targets=t.targets?t.targets(env):fromBack?[...list].reverse():list;
 const stats=u=>['ap','dp','hp'].map(k=>stat(u,k));
 const expected=new Map(list.map(u=>[u,stats(u)]));
 let amount=typeof t.amount==='function'?t.amount(env):t.amount;
 t.before?.(env,expected);
 for(const u of targets.slice(0,t.limit??targets.length)){
  const row=expected.get(u);
  for(const key of keys){const i=['ap','dp','hp'].indexOf(key),take=Math.min(Math.max(0,row[i]),amount);row[i]-=take;amount-=take}
 }
 t.after?.(env,expected);
 fireMagic(S,p,m);
 if(t.check)return t.check(env);
 const view=(u,row)=>row[2]<=0?'dead':row.filter((_,i)=>!t.ignore?.includes(i));
 const want=list.map(u=>view(u,expected.get(u))),got=list.map(u=>u.dead?'dead':view(u,stats(u)));
 return JSON.stringify(want)===JSON.stringify(got)?null:{want,got};
}
const race=r=>({unit:{race:r}}),aff=f=>({unit:{aff:f}}),name=n=>({unit:{n}}),hp='h',all='adh',dh='dh';
test(102,8,'-h')
test(329,13,dh,{unit:{eq:['야수']}})
test(368,12,dh,{at:'대지'})
test(368,10)
test(541,6,hp,{hand:1})
test(562,4)
test(627,6,dh,{at:'금속'})
test(630,2,hp,{setup:({p,copies,A})=>p.grave=copies(A,3)})
test(667,6,'a')
test(715,10,'ah',{setup:({q,copies,A})=>q.grave=copies(A,2)})
test(730,({b})=>b.reduce((v,u)=>v+u.base.hp-u.base.ap,0),hp)
// Current engine counts only empty slots while the spell still occupies its own slot.
test(758,4)
test(865,6,'a',{enemyHand:1})
test(915,12,all,{at:'숲'})
test(918,6,'a',{setup:({b})=>b[3].base.ap=6,targets:({b})=>b.slice(0,3),after:({b},e)=>e.get(b[3])[0]=0})
test(945,10,all)
test(987,10)
test(1042,6,all,{unit:{coin:"+C5 / -C2 / +C2"}})
test(1066,10,all,{hand:2,limit:2})
test(1121,8,'a')
test(1122,7,dh,{hand:1,setup:({p,q,A,copies})=>{p.hand[0].hkills=1;q.grave=copies(A,7)}})
test(1146,7,dh,{item:true})
test(1155,6,hp,{setup:({b})=>b[0].base.ap=6,targets:({b})=>[...b.slice(1),b[0]]})
test(1228,8,'a',aff('샌드'))
test(1231,4,all,{count:1})
test(1259,6,'a')
test(1307,6,hp,{setup:({b})=>b.forEach(u=>u.base.dp=0)})
test(1322,6,hp,{setup:({b})=>b[0].mods.push({s:'ap',d:6,until:'perm'})})
test(1327,6,'-h',{unit:{eq:['야수']}})
test(1333,6,all,{hand:2,unit:{eq:['야수']}})
test(1352,4)
test(1445,5,dh,{count:3})
test(1447,4,all,{unit:{coin:"+C4 / -C2 / +C2"}})
test(1454,8,all,{at:'빛'})
test(1456,16,all,{hand:1,...race('에카마엘')})
test(1467,6,all)
test(1507,({b})=>6-b[0].base.ap)
test(1514,5+L(1514),hp)
test(1538,6,all,{setup:({a})=>a.forEach(u=>u.dmg=3)})
test(1544,10,dh,race('에카마엘'))
test(1561,6,all,{at:'숲'})
test(1573,4)
test(1597,4,dh,{self:true})
test(1639,6,all,{unit:{st:'▲6 / 3 / 7'}})
test(1703,10,all,aff('위자드'))
test(1711,7,hp,{...race('비스트'),ignore:[0]})
test(1712,6,dh,{...race('골렘'),item:true})
test(1723,16,all,{...race('일루젼'),hand:1,limit:3})
test(1725,9,all,{at:'숲',limit:2})
test(1735,12,dh,{...aff('트윙클'),other:{aff:'없음'},limit:2})
test(1753,8,dh,{at:'대지',setup:({p,hand,E})=>{p.soul.a.대지=5;hand(p,E,2)}})
test(1764,6,hp)
test(1830,L(1830)*2,hp,{setup:({q,card,M})=>q.field[4]={kind:'M',owner:q.i,slot:4,card:card(M),lv:5}})
test(1844,3)
test(1893,6,dh,{at:'금속',setup:({p,hand,I})=>hand(p,I,1)})
test(1897,3)
test(1922,30,hp,{...race('좀비'),hand:2,limit:3})
test(1964,6,hp,{at:'암흑',setup:({p,A,card})=>p.grave=[card(A)]})
test(2010,6,dh,{setup:({q,copies,A})=>q.grave=copies(A,6).map(c=>({...c,st:[{name:'훈련',left:1}]}))})
test(2018,6,'-dh',{at:'빛',setup:({p,hand,M})=>hand(p,M,2)})
test(2033,({b})=>18-4*b[0].base.ap,all)
test(2038,13,dh,{...race('자이언트'),limit:2})
test(2075,6,all,{setup:({p,copies,I})=>p.grave=copies(I,4)})
test(2079,3,dh,{...aff('헬시리온'),at:'대지'})
test(2093,8,'ad',{at:'물'})
test(2098,9,all,{hand:1,...race('휴먼')})
test(2116,11,all,{at:'숲',...race('엘프')})
test(2145,7,dh,race('자이언트'))
test(2151,10,all,{count:1,limit:2,setup:({p,copies,M})=>p.grave=copies(M,2)})
test(2164,8,dh,{...aff('클레제스츄악'),limit:2,setup:({p,card})=>p.grave=[card(Object.keys(cards).find(k=>cards[k].n==='유혹의환영'))]})
test(2166,8,dh,{setup:({b})=>b.forEach(u=>u.base.dp=0)})
test(2217,4,dh,{limit:2,setup:({p,hand,M})=>hand(p,M,2)})
test(2233,10,'-adh',{land:'창공'})
test(2286,10,dh,race('엘프'))
test(2316,4,dh,{terrain:8})
test(2318,10,all)
const grave=(n,key='A')=>({setup:x=>x.p.grave=x.copies(x[key],n)});
const byName=s=>Object.keys(cards).find(k=>cards[k].n===s);
const handDamage=(cost,order)=>({setup:({q,hand,B,card,M})=>{hand(q,B,4);if(order==='adh')q.hand[4]=card(M)},
 check:({q,B})=>{
 const gone=q.grave.filter(c=>c.id===B).length,left=q.hand.filter(c=>c?.id===B);
 const ok=gone===Math.min(4,Math.floor(cost/order.length))&&left.length===4-gone&&
 (order==='h'||left[0]?.hm?.some(m=>m.s==='ap'&&m.d===-1));
 return ok?null:[gone,left[0]?.hm]}});
test(1359,4,all,handDamage(4,all))
test(1437,10,hp,handDamage(10,hp))
test(2327,4,all,{limit:2})
test(2349,6,all,{at:'대지'})
test(2370,7)
test(2401,8,all,aff('길단'))
test(2402,4,dh,{...aff('헬시리온'),limit:2})
test(2406,4,dh,{unit:{sk:'흡혈공격'}})
test(2440,6,all,aff('리빙'))
test(2450,9)
test(2451,12,all,{unit:{n:'이블워리어',rk:'N'}})
test(2456,4,all,{at:'숲'})
test(2473,10,all,name('레스베르크'))
test(2474,4,'-dh',{...name('골드드래곤'),at:'빛'})
test(2486,2,dh,{land:'크루네의숲'})
test(2499,5)
test(2502,5,dh,{hand:1})
test(2513,2+L(2513))
test(2516,10,dh,race('크리처'))
test(2532,6,dh,{land:'묘지',limit:2})
test(2541,6,'-dh',{setup:({b})=>b[0].base.ap=6})
test(2542,3,dh,{at:'숲'})
test(2543,4,dh,{...name('알파'),other:{n:'베타'}})
test(2552,6,all,{...grave(6),hand:1,limit:2})
test(2556,6,hp,race('뮤턴트'))
test(2556,8,hp,{...race('뮤턴트'),hand:1})
test(2559,9,dh,{...aff('위자드'),limit:2})
test(2575,6,hp,{...race('리자드'),item:true,limit:3})
test(2578,5,hp,{...aff('샌드'),hand:3,after:({b},e)=>e.get(b.at(-1))[0]-=4})
test(2586,6,all,{at:'물'})
test(2604,6,dh,{setup:({q,card,A})=>q.grave=[card(A)]})
test(2627,5,dh,{hand:3,enemyHand:2})
test(2636,6,hp,{at:'빛'})
test(2680,5,hp,{...aff('네크로멘서'),hand:3})
test(2683,6,'-h',aff('루나틱'))
test(2688,8,all,race('크리처'))
test(2700,8,hp,race('머메이드'))
test(2704,8,all,{at:'숲',limit:2})
test(2719,8,'-adh',{...aff('샌드'),at:'대지'})
test(2721,5,hp,race('고스트'))
test(2727,12,'ad',aff('파이레트'))
test(2728,7,all,race('머메이드'))
test(2737,16,all,race('비스트'))
test(2743,4,all,aff('조커'))
test(2751,4)
test(2757,4,'-h')
test(2761,14,all,aff('프리스트'))
test(2771,4,all,aff('조커'))
test(2806,6,'-dh')
test(2813,8,'-h')
test(2817,4)
test(2845,12,'-adh',aff('오나라'))
test(2873,16,dh,{at:'대지'})
test(2883,12,'-adh',{...grave(6),at:'암흑'})
test(2899,12,all,{unit:{sk:'일반공격/리벤지'}})
test(2914,10,all,{hand:2})
test(2918,7,'-adh',{...grave(6),at:'암흑'})
test(2920,7,dh,{hand:1,enemyHand:1})
const magic=(P,slot,card,M)=>P.field[slot]={kind:'M',owner:P.i,slot,card:card(M),lv:5}
test(2957,5,dh,{enemies:3,setup:({q,card,M})=>{magic(q,3,card,M);magic(q,4,card,M)}})
test(2964,7,hp,name('기가스XG'))
test(2980,({wide})=>wide?14:2)
test(2982,8,dh,{unit:{lv:4,up:1,cost:{a:{불:3},t:4}}})
test(3000,6,all,{...race('크리처'),limit:2})
test(3004,6,hp,aff('빛바람용병단'))
test(3041,10,'-dh',{unit:{eq:['야수']},setup:({b})=>b.forEach(u=>u.eqOv=['마법'])})
test(3067,6,dh,{setup:({q,copies,A})=>q.grave=copies(A,6)})
test(3114,12,all,{...race('독'),limit:2})
test(3137,10,dh,race('비스트'))
test(3144,L(3144)+3,dh,{at:'물'})
test(3149,8,hp,{count:4,at:'암흑',...aff('그레미어'),setup:({b})=>b.slice(0,3).forEach(u=>u.base.hp=3),before:({b},e)=>b.forEach(u=>e.get(u).forEach((v,i,row)=>row[i]=v-1))})
test(3153,8,'-h',{unit:{eq:['야수']}})
test(3163,12,dh,{...grave(6),...race('스켈톤')})
test(3166,9,'-dh',{setup:({p})=>p.soul.a.불=9})
test(3192,10,dh,{...grave(6),at:'암흑'})
test(3200,8,all,{unit:{sk:'흡혈공격'}})
test(3204,6,'-dh',{at:'물',enemyHand:1,limit:2})
test(3225,8)
test(3255,12,hp,aff('사막왕국'))
test(3256,15,all,{...race('골렘'),limit:2})
test(3331,10)
test(3359,3,hp)
test(3360,6,dh,{...aff('연합국'),setup:({a,card})=>a[0].item=card(byName('탈렌티움'))})
test(3380,15,all,{count:0,at:'대지',setup:({p,card,M})=>magic(p,1,card,M),before:({b},e)=>{for(const u of b.slice(0,2))for(const j of [0,1])e.get(u)[j]=Math.floor(e.get(u)[j]/2)}})
test(3389,12,hp,{...aff('위나라'),setup:({q,hand,A})=>hand(q,A,1)})
test(3391,16,all,{...aff('오나라'),limit:2})
test(3439,10,hp,race('오크'))
test(3455,3,hp,{setup:({p,hand,I})=>hand(p,I,1)})
test(3486,5,hp,{hand:2})
test(3537,6,'-h',{setup:({p,card})=>p.hand[0]=card('M02631')})
test(3544,6,dh,{limit:2})
test(3591,6,'-dh',race('버그'))
test(3593,11,all,{...aff('샌드'),hand:2})
test(3617,14,all,aff('프리스트'))
test(3624,6,dh,{hand:3,enemyHand:3,limit:2})
test(3641,6,hp,name('로케카에삭'))
test(3652,8,'-dh')
test(3670,5,dh,{...race('펭귄'),limit:2})
test(3686,16,dh,{limit:2,setup:({p,copies})=>p.grave=copies(byName('블루매직북'),2)})
test(3749,6,all,{...race('애니멀'),limit:2})
test(3765,12)
test(3778,4,hp,{unit:{aff:'폴라베어스',n:'아기곰'},hand:2,setup:({b})=>b.slice(0,2).forEach(u=>u.base.hp=4),before:({b},e)=>{for(const u of b.slice(0,2))for(const j of [0,2])e.get(u)[j]=Math.floor(e.get(u)[j]/2)}})
test(3781,16,all,{unit:{n:'트론',race:'지저인'},hand:2,limit:2,...grave(1)})
// +C2 has magnitude 1, count 2. Damage uses magnitude, the ally buff uses count.
test(3789,2,dh,{...aff('나이트'),other:{at:'물',cost:{a:{물:3},t:5}}})
test(3800,9,dh,{hand:2,limit:2})
test(3807,10,hp,{limit:2})
test(3823,6,hp,{unit:{lv:1,up:0,cost:{a:{불:1},t:1}},...grave(4)})
test(3841,12,dh,{...aff('트윙클'),other:{aff:'없음'},limit:2})
test(3848,2,dh,race('오크'))
test(3854,7,hp,{setup:({q,card,M,hand})=>{magic(q,4,card,M);hand(q,M,1)}})
// Conditions that must suppress the damage portion.
test(3149,0,hp,{at:'암흑'})
test(2899,0,all)
test(3789,0,dh,aff('나이트'))
test(3854,0,hp)
test(1703,0,all)
test(2586,0,all,{terrain:0,at:'물'})
test(2502,0)
test(2982,0)
test(1454,0,all)
test(1964,0,hp)
test(2957,0,dh,{setup:({q,card,M})=>magic(q,4,card,M)})
test(3000,0,all)
// Distinguish the engine's minimum Tracker level from the literal card text.
// With one level-five spell the engine counts 5+2. With two it counts 5+2.
test(3854,7,hp,{setup:({q,card,M})=>magic(q,4,card,M)})
// A full allied field has no free slot until fireMagic finishes.
test(758,0,dh,{count:4})
let checks=0;
for(const t of cases)for(const side of [0,1])for(const wide of [false,true]){
 const diff=run(t,side,wide);
 assert.equal(diff,null,JSON.stringify({spell:id(t.n),side,wide,diff}));
 checks++;
}
assert.equal(new Set(cases.map(t=>t.n)).size,183);
console.log('183 spells, '+checks+' damage cases passed');

// Use real cards to verify extra defense skills and HP carry-over.
for(const side of [0,1])for(const spell of ['M02899','M02759'])for(const mode of ['grant','none','removed','detached']){
 const S=newGame({cards,effects,abilities,decks:[0,1].map(()=>Array(50).fill('L00007')),seed:14});
 const p=S.players[side],q=S.players[1-side],H=hooks(S);
 S.attacker=side;S.phase='battle';S.inBattle=true;p.hand.fill(null);q.hand.fill(null);
 function cast(id){
  const slot=p.field.findIndex(u=>!u);
  fireMagic(S,p,p.field[slot]={kind:'M',card:{id,k:S.uid++},slot,owner:side,lv:cards[id].lv});
 }
 const a=[0,1].map(i=>H.summon(p,'U00152',i,{}));
 if(mode!=='none'){
  cast('M03439');
  for(const u of a){
   assert.ok(u.xsk?.some(g=>g.name==='리벤지'));
   if(mode==='removed')u.xsk=[];
   if(mode==='detached')u.xsk[0].ik=999999;
  }
 }
 const b=[0,1].map(i=>H.summon(q,'U00001',i,{}));
 cast(spell);
 const active=mode==='grant';
 if(spell==='M02899'){
  // Two 3 AP orcs. The first target consumes 2 AP and 2 HP.
  assert.deepEqual(b.map(u=>u.dead?'dead':[stat(u,'ap'),stat(u,'hp')]),active?['dead',[0,2]]:[[2,2],[2,2]]);
  assert.ok(a.every(u=>p.field.includes(u)));
 }else{
  assert.deepEqual(a.map(u=>!!u.dead),[active,false]);
  assert.deepEqual(b.map(u=>!!u.dead),[active,active]);
 }
}
console.log('16 Revenge combination cases passed');

// Original 24 cases with real unit definitions and deliberately varied HP.
const tested=new Set(cases.map(t=>id(t.n)));

for(let side of [0,1])for(let [id,hp,want,turn=13,n=0] of [
 ['M01754',[2,5,8],[0,1,8]],['M01943',[2,5,8],[0,3,8]],['M02487',[2,5,8],[0,0,6]],['M03481',[2,5,8],[0,0,5]],
 ['M02555',[2,5,7],[0,1,1]],['M03760',[1,6,5],[0,2,5]],['M03812',[2,5,7],[0,1,7],17],['M03830',[2,5,8],[0,1,8]],
 ['M01306',[8,5,2],[8,1,0]],['M01516',[2,5,8],[0,0,5]],
 ['M00492',[6,5,2],[6,1,0]],['M01273',[2,8,3],[0,2,3]],['M01099',[2,4,8],[0,0,7],13,7],
 ['M01392',[2,4,8],[0,0,7],13,7],['M02341',[2,4,8],[0,0,7],13,7],
 ['M03636',[8,6,5],[3,2,0]],['M03636',[5,6,5],[0,6,5]],
 ['M00221',[2,4,9],[0,0,3]],['M01111',[2,4,9],[0,0,5],19],
 ['M02723',[2,4,9],[0,0,2]],['M02723',[2,4,9],[0,2,9],14],
 ['M02472',[1,5,5],[0,4,5]],['M03443',[1,5,5],[0,4,5]],['M03511',[1,5,5],[0,2,5]],
 ['M03801',[5,5,2],[5,3,0]],['M02955',[2,4,8],[0,0,5]]
]){
 const S=newGame({cards,effects,abilities,decks:[0,1].map(()=>Array(50).fill('L00007')),seed:14}),p=S.players[side],q=S.players[1-side],H=hooks(S),c=id=>({id,k:S.uid++});
 S.attacker=side;S.phase='battle';S.inBattle=true;S.turn=turn;p.hand.fill(null);q.hand.fill(null);
 const m=p.field[0]={kind:'M',card:c(id),slot:0,owner:side,lv:cards[id].lv};
 H.summon(p,'U07564',1,{});H.summon(p,'U07703',2,{});
 p.grave=Array.from({length:n},()=>c('M02955'));q.grave=Array.from({length:n},()=>c('U07564'));
 const targets=hp.map((h,i)=>{let u=H.summon(q,'U07564',i,{});u.base={ap:0,dp:0,hp:h};return u});
 const pick=(types,f)=>Object.keys(cards).find(k=>types.includes(k[0])&&f(cards[k])),repeat=(item,n)=>Array.from({length:n},()=>c(item));
 if(id==='M01754'){targets[0].kills=2;targets[1].kills=3}
 if(id==='M01943')p.field[1].acted=p.field[2].acted=true;
 if(id==='M02487'){p.life=31;q.life=40}
 if(id==='M03481'){p.field[1].kills=7;targets[1].kills=5}
 if(id==='M02555')p.back=repeat('L00007',4);
 if(id==='M03760')p.hand=[...repeat(pick('U',u=>u.race==='독'),4),null,null];
 if(id==='M03812')p.grave=repeat(pick('ME',u=>u.aff==='블라토브'),6);
 if(id==='M03830')p.grave=repeat(pick('U',u=>u.lv===1&&u.at==='불'),8);
 if(id==='M01306')p.back=repeat(pick('L',u=>u.n.includes('죽음')),6);
 if(id==='M01516'){p.back=repeat(pick('L',u=>u.at==='대지'&&u.prod?.a?.대지),4);p.field[1].kills=2}
 fireMagic(S,p,m);
 let got=targets.map(u=>u.dead?0:stat(u,'hp'));
 assert.deepEqual(got,want,id+' side '+side+' turn '+turn);
 tested.add(id);checks++;
}
assert.equal(tested.size,207);
console.log(tested.size+' spells, '+checks+' damage cases total');
