// Run the actual spell handlers from both seats on equivalent boards.
// Symmetry checks alone cannot establish the correct damage amount.
import fs from 'node:fs';
import assert from 'node:assert/strict';
import {newGame,fireMagic,hooks,stat} from '../game.js';
import {makeRng} from '../rng.js';
import {CUSTOM} from '../custom.js';
import {supported} from '../effects.js';
const read=n=>JSON.parse(fs.readFileSync(new URL('../data/'+n+'.json',import.meta.url)));
const cards=read('cards'),effects=read('effects'),abilities=read('abilities');
const spells=Object.keys(cards).filter(k=>cards[k].t==='M');
const unit=(lv,at='불')=>({t:'U',n:'검사',at,lv,up:2,race:'없음',aff:'없음',cost:{a:{[at]:1},t:lv},st:'4 / 2 / 9',coin:'+C1 / 0 / 0',sk:'일반공격',eq:['마법']});
for(let i=1;i<=5;i++)cards['U9900'+i]=unit(i);
cards.M99000={t:'M',lv:5,at:'불',n:'검사마법',cost:{a:{불:2},t:5}};
const initial=newGame({cards,effects,abilities,decks:[0,1].map(()=>Array(50).fill('L00007')),seed:31});
function cast(id,side,mode,setup){
 const S={...initial,players:structuredClone(initial.players),log:[],rng:makeRng(321+mode),inBattle:true,phase:'battle',turn:15};
 S.attacker=cards[id].tm==='방어'?1-side:side;
 const p=S.players[side],q=S.players[1-side],H=hooks(S),card=id=>({id,k:S.uid++});
 const m=p.field[0]={kind:'M',card:card(id),slot:0,owner:side,lv:cards[id].lv};
 const [a,b]=[p,q].map((P,j)=>{
  P.life=j?40:33;P.soul={a:{불:3,물:2},t:9};P.back=Array.from({length:j?3:5},()=>card('L00007'));
  P.hand=[...['U99003','M99000','U99002','U99004'].map(card),null,null];
  P.grave=['U99002','M99000','U99001'].map(card);
  const n=[[2,4],[1,1],[0,0],[4,5]][mode][j];
  return Array.from({length:n},(_,k)=>{
   const u=H.summon(P,'U9900'+(k+1),k+1-j,{});
   u.base={ap:4+k,dp:mode===1?0:2,hp:mode===3?1+k:9+k};return u;
  });
 });
 setup?.({S,p,q,a,b,H,card,m});
 const state=u=>u.dead?'x':['ap','dp','hp'].map(k=>stat(u,k));
 const before=[a.map(state),b.map(state)];
 fireMagic(S,p,m);
 const after=[a.map(state),b.map(state)];
 for(const P of [p,q])for(const u of P.field)if(u?.kind==='U')assert.ok(state(u).every(Number.isFinite),id);
 assert.ok(!S.casting&&!S.castM&&!p.field.includes(m),id);
 return {before,after,grave:p.grave.map(c=>c.id)};
}
const diff=[],errors=[],gaps=[];
for(const id of spells){
 const c=CUSTOM[id]??CUSTOM[cards[id].alias];
 if(typeof c!=='function'&&!c?.activated&&(!effects[id]?.length||effects[id].some(r=>!supported(r,'M'))))gaps.push(id);
 for(let mode=0;mode<4;mode++){
  try{
   const l=cast(id,0,mode),r=cast(id,1,mode);
   if(JSON.stringify(l.after)!==JSON.stringify(r.after))diff.push([id,mode,l,r]);
  }catch(e){errors.push([id,mode,e.stack.slice(0,280)])}
 }
}
console.log({spells:spells.length,gaps:gaps.length,diff:diff.length,errors:errors.length});
assert.ok(!gaps.some(id=>effects[id]?.some(r=>r[3]==='deal_damage')));
assert.deepEqual(errors,[]);
assert.deepEqual(diff,[]);

// Independent expected losses on board 0. Enemy AP 4..7, DP 2,
// HP 9..12. Zero entries also check units outside the target list.
const verified=new Set();
let checks=0;
function compare(n,loss,kind='hp',setup,mode=0){
 const id='M'+String(n).padStart(5,'0');
 for(const side of [0,1]){
  const {before,after}=cast(id,side,mode,setup);
  const want=before[1].map(([ap,dp,hp],i)=>{
   let amt=loss[i]??0;
   if(kind==='physical')amt=Math.max(0,amt-dp);
   if(kind==='adh'){const k=Math.min(ap,amt);ap-=k;amt-=k}
   if(kind==='dh'||kind==='adh'){const k=Math.min(dp,amt);dp-=k;amt-=k}
   return amt>=hp?'x':[ap,dp,hp-amt];
  });
  assert.deepEqual(after[1],want,id+' seat '+side+' '+kind);
  verified.add(id);checks++;
 }
}
function group(nums,loss,kind){for(const n of nums)compare(n,loss,kind)}
const all=n=>[n,n,n,n];
group([1,25,949,2879,3474],all(2));
group([11,42,103,116,485,768,888,1003],all(4));
group([76,624,1431,1992,2605,2837],all(3));
group([364,552,964,1236,1371,1372,1405,1769,3051,3487],all(1));
group([3402],all(5));
group([68,1376],[4,5,6,7]);
group([29],[1,0,3]); group([71],[0,2,0,4]);
group([7],[2,2,2]);group([73,544,1010,1285,1635,2037,3446],[2,2]);
group([79,3417],[3,3]);group([101],[3,2,1]);group([105],[2]);group([126],[0,4]);
group([148],all(1));group([179],[9]);group([204],[4,3,2,3]);group([211],[5]);
group([253,276,1282,1709,3597],[4]);group([254],[3,0,0,2]);group([275],[0,3,0,3]);
group([279,600,1233,1819],[1]);group([340],[2,1,1,1]);group([341],[5,5]);
group([389,1463],[0,0,0,2]);group([754],[3,2]);group([755],[5,6,7]);group([756],[0,4,0,4]);
group([805],all(9));group([885],[5,4,3,2]);group([931],all(2));group([952],[4,5]);
group([1019],[6]);group([1102],all(5));group([1141],[0,2]);group([1255],[5,0,5]);
group([1394],[3]);group([1417],[2,1,2,1]);group([1493],[2,1]);group([1698],[0,0,0,7]);
group([1872],[6,6,5]);group([1984],[0,0,0,6]);group([2871],[8,8,8]);group([2988],[1,0]);
group([2563,3003,3531],[1,1]);group([3119],[1,2,3,4]);group([3410],[4,4]);group([3452],[4,4,4]);
group([32],all(2),'physical');group([93],all(3),'physical');group([243,2305,2340],[4],'physical');
group([255,454],[4,5],'physical');group([363],all(7),'physical');group([577],[9,9],'physical');
group([860],[0,0,0,4],'physical');group([877],[3,3,3],'physical');group([1549],[5],'physical');
group([1788],[9,10,11,12],'physical');group([2275],[0,0,0,7],'physical');group([2789],[2,3,4,5],'physical');
group([379,2529,2937],all(3),'dh');group([460],[8,8,8],'dh');group([481,1954],[2],'dh');
group([483,2631,2716],all(4),'dh');group([1021],[5,4],'dh');group([1081,2000,3695],[4,4],'dh');
group([1114,1619,2870],all(2),'dh');group([1129],[0,7],'dh');group([1161],[4,5,6,7],'dh');
group([1188],[6],'dh');group([1378,2874,3611],[2,2],'dh');group([1382],[8],'dh');
group([1411,2672],[1,1],'dh');group([2528],[4,5],'dh');group([2591],all(1),'dh');
group([2742],[0,9,9,9],'dh');group([2828],[2,2,2],'dh');group([2923],[5,5],'dh');
group([3535,3649],[4,4,4],'dh');group([3692],[6,6],'dh');
group([820],all(9),'adh');group([1082],[4,4,4],'adh');group([1341],[9,10],'adh');
group([1632],all(3),'adh');group([3802],[5,5,5],'adh');
compare(1595,all(8));compare(2361,[4],'dh');compare(2365,[9,9,9],'physical');
compare(43,[]);compare(43,[4],'hp',undefined,1);
compare(61,[]);compare(61,[4,0,6],'hp',({b,card})=>{for(const k of [0,2])b[k].item=card('I00001')});
compare(32,[2],'physical',undefined,1);compare(93,[3],'physical',undefined,1);
compare(93,all(3),'hp',({p,S})=>p.watch=[{turn:S.turn,id:'U06081'}]);
compare(32,all(2),'hp',({p,S})=>p.watch=[{turn:S.turn,id:'U06081'}]);
compare(93,all(3),'physical',({q,S})=>q.watch=[{turn:S.turn,id:'U06081'}]);
compare(7,[2,2,2],'hp',({b})=>{for(const u of b)u.base.dp=8});
compare(7,[3,3,3],'hp',({m})=>m.card.ovw='U06074');
compare(2716,all(3),'hp',({q})=>q.hand.fill(null));
compare(483,all(5),'dh',({q})=>q.soul={t:3,a:{}});
compare(379,[],'dh',({p})=>p.soul={t:5,a:{물:5}});
cards.U99006={...unit(2),eq:['야수']};
compare(379,[3,0,3,3],'dh',({b})=>b[1].card.id='U99006');
compare(379,all(3),'dh',({b})=>b[0].base.hp=1);
compare(379,[3],'dh',undefined,1);
compare(379,[],'dh',undefined,2);
const cardBy=(name,t)=>Object.keys(cards).find(i=>cards[i].n===name&&cards[i].t===t);
const water=Object.keys(cards).find(k=>cards[k].t==='L'&&cards[k].at==='물');
const dragon=({p,a,card})=>{p.hand.fill(null);p.hand[0]=card('U00095');for(const u of a)u.card.id='U00095'};
const other=({p,card,m})=>{p.field[3]={...m,slot:3,card:card(m.card.id)}};
function combo(id,mode){
 return ({p,a,b,card,m,S})=>{
  if(id==='M03304'||id==='M02851'){
   dragon({p,a,card});
   if(id==='M02851')p.hand[1]=card(cardBy('드래곤브레스','M'));
   if(mode===1)other({p,card,m});
   if(mode===2)p.hand[2]=card('U99001');
   b[0].base.hp=3;
   if(mode===3)b[0].sym.hp='★';
   return;
  }
  if(mode===1)p.watch=[{turn:S.turn,id:'U06076'}];
  if(mode===2)p.watch=[{turn:S.turn-1,id:'U06076'}];
  if(mode===3)S.players[1-p.i].watch=[{turn:S.turn,id:'U06076'}];
  cards.U99201={...unit(1),aff:'위자드',race:'머메이드'};a[0].card.id='U99201';
  cards.U99203={...unit(3),race:'일루젼'};p.hand[0].id='U99203';
  p.back=Array.from({length:5},()=>card(water));
  b[0].base={ap:1,dp:1,hp:3};
 };
}
for(const side of [0,1]){
 for(const mode of [0,1,2,3]){
  const flight=cast('M03304',side,0,combo('M03304',mode));
  const wall=cast('M02851',side,0,combo('M02851',mode));
  const hp=o=>o.after[1].map(u=>u==='x'?0:u[2]);
  assert.deepEqual(hp(flight),mode===0?[0,5,11,12]:[3,10,11,12]);
  assert.deepEqual(hp(wall),mode===1?[3,10,11,12]:[mode===3?3:2,9,10,12]);
  assert.ok(wall.grave.includes('U99001')); // no Dragon Breath in grave
  checks+=2;
 }
}
verified.add('M03304');verified.add('M02851');
compare(3304,[8],'hp',dragon);
compare(3304,[8],'hp',dragon,1);
compare(3304,[8],'hp',o=>{dragon(o);o.b[0].base.hp=8});
compare(3304,[2,6],'hp',o=>{dragon(o);o.b[0].base.hp=2});
compare(3304,[],'hp',o=>{dragon(o);o.a[0].card.id='U99001'});
compare(3304,[],'hp',o=>{dragon(o);o.p.hand.fill(null);o.p.field.fill(null,1)});
compare(2851,[6,6,6],'hp',o=>{dragon(o);o.p.grave=Array.from({length:8},()=>o.card(cardBy('드래곤브레스','M')))});
// Pool of 5 normally ends exactly at unit 1. With the hero, carry 2 to unit 2.
// Mist Confusion discards a 4/2/9 illusion, for 15 instead of 5.
for(const n of [1703,1723,2586,2728])for(const mode of [0,1,2,3]){
 const id='M'+String(n).padStart(5,'0');
 compare(n,[5,(n===1723?10:0)+(mode===1?2:0)],'adh',combo(id,mode));
}
// Positive and negative controls for conditional spells.
function pair(n,loss,setup,kind='hp'){
 compare(n,[],kind);
 compare(n,loss,kind,setup);
}
function traits(d){
 return ({a})=>a.forEach((u,i)=>{
  const k='U9910'+i; cards[k]={...unit(i+1),...d}; u.card.id=k;
 });
}
const beast=traits({eq:['야수']}),gear=traits({eq:['장비']});
const equip=({a,card})=>a[0].item=card('I00001');
const extra=foe=>({p,q,card})=>{
 const P=foe?q:p;
 P.field[4]={slot:4,owner:P.i,kind:'M',card:card('M99000'),lv:5};
};
pair(75,all(2),beast);pair(195,all(1),equip);pair(210,[0,0,0,9],beast);
pair(216,all(3),equip);pair(227,all(5),extra(false));pair(325,all(5),extra(true));
pair(354,[2,0,0,2],gear,'dh');pair(372,[1,1],beast,'dh');
pair(542,[3],({a})=>a[0].kills=3);pair(575,all(4),extra(true),'dh');
pair(588,[0,5],({b})=>b[1].card.id='U99006');
pair(752,[0,4],({b})=>b[1].card.id='U99006');
pair(792,[0,1],({b})=>b[1].card.id='U99006');
pair(1078,[8],traits({at:'암흑'}),'dh');
pair(1505,all(3),({a})=>a[0].base.dp=5);
pair(1644,[2,0,2],({b})=>b[0].kills=b[2].kills=1);
pair(1673,[3],({p,q})=>{p.hand[3]=q.hand[3]=null},'dh');
pair(1739,[6,6],({q})=>q.hand[0]=q.hand[1]=null,'adh');
pair(1816,[0,0,0,9],traits({aff:'루나틱'}),'dh');
pair(1831,[2,2],({p,card})=>{p.hand[0]=card('E00001');p.hand[1]=card('E00001')});
pair(1900,all(3),({a})=>a[0].kills=2);
pair(1923,all(1),beast,'adh');pair(1933,[0,0,0,4],gear,'physical');
pair(2160,[5],({a})=>a[0].base.ap=8,'physical');
pair(2398,[4,4,4],traits({aff:'루나틱'}),'dh');
pair(2518,all(1),traits({at:'대지'}));
pair(2567,all(2),equip,'dh');
pair(2744,[3],traits({race:'뱀파이어'}));
pair(2803,[4,0,0,4],equip);pair(2938,[3,3],traits({aff:'노블'}));
pair(3022,all(6),extra(true));
pair(3297,[4,4,4],({p,card})=>p.grave.push(card(cardBy('웜의분노','M'))));
for(let n=3551;n<=3557;n++)pair(n,[4,4],extra(true),'dh');
pair(3609,[2,2],traits({race:'머메이드'}),'dh');
pair(3662,[0,1,2,1],traits({race:'고블린'}));pair(3709,[2],traits({race:'애니멀'}));
pair(3615,[4,4],traits({race:'자이언트'}),'dh');
pair(3217,[0,4,0,4],o=>{extra(true)(o);o.q.field[4].lv=3},'dh');
pair(2589,[1,1,1],traits({at:'숲'}),'dh');
pair(1957,[4],({p,card})=>p.back[0]=card(cardBy('거대암석지대','L')),'physical');
pair(1747,[2,2],({p,card})=>{
 const k=Object.keys(cards).find(k=>cards[k].t==='L'&&cards[k].at==='숲');
 p.back.push(card(k),card(k));
});
pair(3046,[4,4,4],traits({sk:'돌진공격'}),'physical');
pair(2218,[0,0,0,6],traits({cost:{a:{불:3},t:3}}),'physical');
compare(354,[4,0,0,4],'dh',traits({at:'금속',eq:['장비']}));
// Additional carry-over wordings ("단계", without "별").
pair(1292,[4],({p,card})=>p.back[0]=card(cardBy('가을의물든숲','L')));
pair(1350,[3],({a,b})=>{for(const u of [...a,...b])u.acted=true},'dh');
pair(1591,[4],traits({n:'가나다라'}));
compare(1078,[5,3],'dh',o=>{traits({at:'암흑'})(o);o.b[0].base.hp=3});
compare(1233,[1,3],'hp',({a,b})=>{a[0].lv=4;b[0].base.hp=1});
compare(1292,[1,2,1],'hp',({p,card,b})=>{p.back[0]=card(cardBy('가을의물든숲','L'));b[0].base.hp=1;b[1].base.hp=2});
compare(1350,[2,1],'dh',({a,b})=>{for(const u of [...a,...b])u.acted=true;b[0].base={ap:2,dp:1,hp:1}});
compare(1382,[4,4],'dh',({b})=>b[0].base.hp=2);
compare(1591,[1,3],'hp',o=>{traits({n:'가나다라'})(o);o.b[0].base.hp=1});
compare(1673,[2,1],'dh',({p,q,b})=>{p.hand[3]=q.hand[3]=null;b[0].base={ap:2,dp:1,hp:1}});
for(const sym of ['▲','★']){
 compare(3304,[],'hp',o=>{dragon(o);o.b[0].sym.hp=sym;o.b[0].base.hp=1});
 compare(1382,[2],'dh',({b})=>{b[0].sym.hp=sym;b[0].base.hp=1});
 compare(11,[0,4,4,4],'hp',({b})=>b[0].sym.hp=sym);
 compare(93,[0,3,3,3],'physical',({b})=>b[0].sym.hp=sym);
}
compare(11,[8,4,4,4],'hp',({b})=>b[0].st=[{name:'허약'}]);
compare(93,[4,3,3,3],'physical',({b})=>b[0].st=[{name:'허약'}]);
// Further single-target, slot, divided, and conditional amounts.
group([313,623,2492],all(2));group([622,1916,2101,3024,3107],[2]);
group([626,2185],[5,5]);group([705],all(1));group([732],[1,2,3,4]);
group([739,3324],[0,0,0,4]);group([802,3193],all(9));
group([850,1296,2580,3229],[1]);group([1187],[5,3]);group([1406],[1,1]);
group([1420],[0,2]);group([2337],[6,6,6]);group([2675],[2,2]);
group([2741,3259,3276,3347,3370],[4]);group([2749,3188],[3]);
group([2826,3066],[2,2,2]);group([2931],[4,4,4]);group([2956],[4,4]);
group([3049,3184],[3,3]);group([3056],all(3));group([3105],[3,2,2]);
group([3143,3319],all(4));group([3333],[5]);group([3351],[1,1,1]);
group([3379],[7]);group([3584],[2,2,2,6]);group([3623],[0,3]);group([3627],[5,0,0,5]);
group([1909],[0,15],'physical');group([2059],[3,3],'physical');
group([2216],[8,8],'physical');group([2417],[7],'physical');
group([376,2112],[2,2],'dh');group([1389],[0,0,0,6],'dh');
group([1598],all(2),'dh');group([1781],all(3),'dh');group([1823],[1],'dh');
group([2088,2471],[2],'dh');group([2103,3245,3817],[5,5],'dh');
group([2265],[4,4],'dh');group([2325],[4,4,4],'dh');group([2592],[2,0,0,2],'dh');
group([2841],[4],'adh');group([3395],[3],'dh');group([3477],all(5),'dh');
group([3514],[12],'dh');group([3541],all(1),'dh');
group([3633],[3,3],'dh');group([3634],[2,4],'dh');
// Check state changes that combine different types of damage.
function combined(n,loss,setup){
 const id='M'+String(n).padStart(5,'0');
 for(const side of [0,1]){
  const {before,after}=cast(id,side,0,setup);
  const want=before[1].map((v,i)=>v.map((s,k)=>s-(loss[i]?.[k]??0)));
  assert.deepEqual(after[1],want.map(row=>row[2]<=0?'x':row),id);
  verified.add(id);checks++;
 }
}
combined(65,[[4,0,2],[5,0,2],[6,0,3],[7,0,3]]);
combined(147,all([0,2,2]));
for(const n of [270,960])combined(n,all([4,0,0]));
combined(455,[[4,1],[5],[5],[5]]);
combined(1061,[[],[],[],[4,0,4]]);
combined(1144,[[0,2,2],[],[0,2,6]]);
combined(2040,[[0,0,9],[],[],[0,0,11]]);
combined(2868,[[0,0,4],[0,2,3]]);
combined(3322,[[0,0,2],[0,2,2]]);
group([747],[2,1]);group([2434],[0,0,0,3]);group([2922],[3,3],'physical');
group([3037],[0,0,0,13],'adh');group([3582],[0,0,0,5],'dh');
group([3632],[0,4,4,4],'dh');group([3651],[7]);
combined(3011,[[],[],[0,0,4],[0,0,12]]);
combined(3033,[[4,1,2],[5,0,2],[5],[5]]);
combined(3092,[[0,0,9],[0,0,2],[0,0,2],[0,0,2]]);
combined(3127,[[1],[1],[1]]);
combined(3203,[[0,0,9]]);
combined(3482,[[4,0,3],[5,0,3],[6,0,3]]);
combined(3600,[[0,3,3]]);
combined(3840,all([0,5,1]));
compare(225,all(8),'hp',({q})=>q.soul={t:1,a:{}});
compare(2617,[3,0,3],'hp',({b})=>{b[0].base.ap=12;b[2].base.ap=13});
for(const n of [672,1032,1594,2140,2154,2157,2310,2534])
 compare(n,[2],n===1032?'dh':'physical',undefined,1);
for(const n of [904,921,1494,1937,2132])compare(n,[1],'physical',undefined,1);
compare(1119,[18],'hp',({p})=>p.hand[0]=null,1);
compare(2163,all(3),'physical',({p})=>p.hand[2]=p.hand[3]=null);
compare(2593,[3,3,3],'hp',traits({aff:'리빙'}));
// With two opposing spells the tracker's minimum level is irrelevant.
const twoSpells=({q,card})=>q.hand[2]=card('M99000');
compare(3853,all(2),'dh',twoSpells);
compare(3859,[7,7],'hp',twoSpells);

const race=race=>traits({race}),aff=aff=>traits({aff});
pair(167,[3,3],traits({n:'스톤골렘'}));
pair(302,[4],equip);
pair(911,all(2),traits({sk:'흡혈공격'}));
pair(1024,[0,0,0,5],traits({at:'빛'}),'dh');
pair(1173,[0,4],({b})=>b[1].card.id='U99006','physical');
pair(1279,[2,2],beast);
pair(1293,all(4),o=>{traits({at:'숲'})(o);o.a[0].lv=4});
pair(1435,all(4),o=>{beast(o);o.a[1].base.ap=10},'dh');
pair(1511,all(4),({p,card})=>{p.back=Array.from({length:4},()=>card(cardBy('바위지대','L')))},'physical');
pair(1669,[4],race('독'),'dh');
pair(1861,all(2),aff('솔져'),'dh');
pair(1884,[2],race('놀'));
pair(1926,[2,2],race('데몬'),'dh');
pair(2050,[0,0,0,9],aff('파이레트'),'adh');
pair(2150,[4,0,4],({p})=>p.hand[0]=p.hand[2]=null,'physical');
pair(2182,[2],aff('나이트'),'dh');
pair(2201,[14,0,0,14],traits({at:'숲'}),'adh');
pair(2296,[4,4],race('데몬'),'physical');
pair(2313,[5,5],traits({at:'암흑'}),'physical');
pair(2427,[4,4],aff('위치'),'dh');
pair(2568,[3,3],({p,card})=>{cards.U99200={...unit(3),race:'비스트'};p.hand[0]=card('U99200')},'physical');
compare(2570,[]);combined(2570,[[1,0,2],[1,0,2],[1,0,2]],race('아바타'));
pair(2645,[3,3],race('뱀파이어'));
pair(2665,[1,8,8,8],aff('오나라'));
pair(2776,[2,2],race('마린'));
pair(2786,[2],traits({race:'휴먼',aff:'사막왕국'}));
pair(2860,[1,1,1],traits({aff:'칭고르',race:'휴먼'}),'dh');
pair(2884,[4,4],race('좀비'),'adh');
pair(2902,[4,5],aff('트윙클'),'dh');
compare(2927,[]);combined(2927,[[0,0,4],[],[],[0,2,3]],aff('로그'));
pair(3083,[9],aff('연합국'));
pair(3132,[0,0,0,1],aff('레인져'));
pair(3212,[4],race('리자드'));
pair(3222,[8],({b,q,card})=>{
 for(const u of [...b].reverse())q.field[++u.slot]=u;
 q.field[0]={kind:'M',owner:q.i,card:card('M99000'),slot:0,lv:2};
},'adh');
pair(3247,[0,0,0,6],aff('로그'),'dh');
pair(3248,[4,3,2],dragon);
pair(3282,[0,0,4],aff('레인져'),'dh');
pair(3329,[2,2,2],aff('위자드'));
pair(3393,all(3),aff('촉나라'));
pair(3503,[4],aff('머시너리'));
pair(3505,[4,4],race('놀'));
pair(3530,[9],race('머메이드'));
pair(3560,[2],race('에카마엘'));
pair(3592,[1,1],aff('길단'));
pair(2708,[4,5,6,7],({b,p,card})=>{
 const land=Object.keys(cards).find(k=>cards[k].t==='L'&&cards[k].prod?.a?.대지);
 p.back=[card(land)];for(const u of b)u.st=[{name:'행동불능'}];
},'physical');

combined(628,[[],[0,0,10]]);
combined(1914,[[0,0,9],[0,0,10],[0,0,11]]);
combined(2083,[[-1,0,-3],[],[],[0,2]]);
combined(2745,[[0,0,2],[0,0,2],[0,0,2],[0,0,-1]]);
const landAt=(at,n)=>({p,card})=>{const k=Object.keys(cards).find(i=>cards[i].t==='L'&&cards[i].at===at&&cards[i].lp===1);assert.ok(k);p.back=Array.from({length:n},()=>card(k))};
compare(924,all(2),'hp',traits({n:'네글자임'}));
compare(1073,[0,0,0,5],'hp',landAt('대지',5));
compare(1299,all(15),'hp',landAt('대지',5));
compare(1395,[3,2],'hp',o=>{traits({sk:'흡혈공격'})(o);o.a.forEach(u=>u.lv=4)});
compare(1425,[2],'hp',({q,card})=>q.hand[0]=card('U99001'));
compare(1457,[5,5],'hp',race('에카마엘'));
compare(1643,[2,3],'hp',({a})=>{a[0].base.dp=4;a[1].base.dp=5});
compare(1938,[2,3],'hp',o=>{race('자이언트')(o);o.a[1].upd=1});
compare(2074,[4],'adh',landAt('숲',5));
compare(2228,[6,3],'physical',landAt('대지',10));
compare(2673,[4,5],'hp',({b})=>{b[0].sym.ap='★';b[1].sym.ap='▲'});
compare(2696,[3,6],'hp',({b})=>{b[0].sym.ap='★';b[1].sym.ap='▲';b[1].sym.dp='▼'});
compare(2736,[2,2],'hp',o=>{race('자이언트')(o);o.a[0].lv=4});
compare(2769,[5],'hp',traits({at:'빛'}));
compare(2793,[1],'hp',({b})=>b[0].st=[{name:'허약',left:2}]);
compare(3326,[6,6,6],'dh',({a})=>a[0].lv=4);
compare(3405,[5,0,0,5],'dh',traits({at:'금속'}));
compare(3449,all(5),'hp',o=>{extra(false)(o);o.p.field[4].card.id=Object.keys(cards).find(k=>cards[k].t==='M'&&cards[k].at==='빛'&&cards[k].lv===5)});
compare(3490,[0,0,0,4],'adh',({p})=>p.soul={a:{숲:4},t:4});

compare(2099,[2,2],'dh',o=>{traits({n:'네글자임',at:'물'})(o);o.a[1].card.id='U99002'});
compare(2430,[4,0,4],'hp',({b})=>b[0].st=b[2].st=[{name:'킨들링'}]);
compare(2664,[4,4],'physical',({p,card})=>p.grave.push(card(Object.keys(cards).find(k=>cards[k].t==='I'&&cards[k].at==='불'))));
const terrains=(count,f)=>({p,card})=>{
 const k=Object.keys(cards).find(k=>cards[k].t==='L'&&f(cards[k]));
 assert.ok(k);p.back=Array.from({length:count},()=>card(k))
};
compare(2726,[3],'adh',terrains(3,d=>d.at==='불'&&d.n.includes('지옥')));
compare(3202,[5],'adh',terrains(2,d=>d.n.includes('죽음')));
for(const n of [1412,3416])compare(n,all(5),'dh',terrains(6,d=>d.race==='에카마엘'));
for(const [n,loss] of [[203,[3,3]],[1245,[0,3]],[1919,[2,0]],[2493,[2,2]]]){
 const id='M'+String(n).padStart(5,'0');
 for(const side of [0,1]){
  const {before,after}=cast(id,side,0);
  assert.deepEqual(after[0].map((v,i)=>before[0][i][2]-v[2]),loss,id);
  verified.add(id);checks++;
 }
}


const eka=Object.keys(cards).filter(k=>cards[k].t==='L'&&cards[k].race==='에카마엘');
assert.ok(eka.length>0);
for(const k of eka)compare(1412,all(1),'dh',({p,card})=>p.back=[card(k)]);
compare(1412,[],'dh',({p})=>p.back=[]);
compare(1412,all(2),'dh',({p,card})=>p.back=[card(eka[0]),card('L00007'),card(eka[1])]);
console.log('Terrain definitions:',eka.length);
// Keep the following snapshots separate from independent damage expectations.
// Current behavior can differ from literal descriptions.
const exact=verified.size, exactChecks=checks;
console.log('Exact target and damage checks:',exact,'spells,',checks,'cases');
combined(2245,[[],[9],[10]]);
compare(2501,[4,2,3,3],'dh');
compare(2549,all(1),'dh');
combined(3857,[[0,0,6],[0,0,6],[],[0,0,12]]);
compare(3861,[2,2,2]);
// Additional candidates with no enemy stat change in the baseline fixture.
// Includes conditional effects, self damage, status effects and indirect spells.
// A passing baseline is not a successful trigger or proof of correct damage.
const baseline=[
  74,303,338,348,546,767,775,777,897,962,984,992,1017,1092,1097,1108,
  1151,1217,1234,1309,1383,1510,1512,1524,1543,1596,1599,1659,1663,1720,1728,1731,
  1774,1807,1814,1828,1858,1869,1889,1891,1905,1962,2017,2031,2045,2055,2097,2111,
  2122,2167,2178,2190,2220,2237,2240,2255,2268,2288,2300,2307,2335,2359,2400,2418,
  2459,2469,2477,2498,2503,2506,2531,2540,2546,2553,2569,2581,2595,2598,2601,2603,
  2607,2625,2629,2653,2685,2686,2690,2698,2709,2711,2735,2753,2756,2764,2788,2794,
  2795,2810,2819,2821,2824,2846,2847,2863,2866,2886,2887,2900,2926,2933,3026,3042,
  3069,3091,3094,3113,3117,3128,3133,3134,3145,3161,3167,3171,3172,3175,3179,3181,
  3194,3206,3218,3224,3249,3257,3262,3263,3278,3300,3327,3328,3372,3374,3399,3401,
  3445,3447,3473,3485,3506,3507,3516,3534,3549,3596,3608,3614,3639,3640,3645,3668,
  3671,3724,3740,3827,3836,3839,
];
for(const n of baseline)compare(n,[]);
console.log('Additional snapshots:',verified.size-exact,'spells,',checks-exactChecks,'cases');
assert.equal(verified.size,575); // 571 candidates plus four previously tested hero combos
