import fs from 'node:fs';
import assert from 'node:assert/strict';
import {newGame,hooks,act,fireMagic,legalActions,costOf,liveSoulMarks} from '../../engine/game.js';
import {runEffects,customApi} from '../../engine/effects.js';
import {chooseAction} from '../ai_levels.js';
const read=n=>JSON.parse(fs.readFileSync(new URL('../../engine/data/'+n+'.json',import.meta.url)));
const cards=read('cards'),effects=read('effects'),abilities=read('abilities');
function fresh(){
 const S=newGame({cards,effects,abilities,decks:[0,1].map(()=>Array(50).fill('L00007')),seed:23,options:{frontInsert:true}});
 S.attacker=0;S.phase='atk';
 const [p,q]=S.players, c=id=>({id,k:S.uid++});
 p.lp=10;p.soul={a:{},t:20};
 return {S,p,q,c,H:hooks(S)};
}
function end(S){act(S,{t:'ready'});act(S,{t:'ready'});}
for(const [water,fire,kinds] of [[0,0,1],[9,0,1],[4,5,2]]){
 const {S,H,p,q,c}=fresh();
 const api=customApi(S,H,0,'instant');
 assert.equal(api.attrKinds(),0);
 p.back=Array.from({length:9},(_,i)=>c(i<water?'L00012':i<water+fire?'L00007':'L00217'));
 p.hand[0]=c('L00084'); // 독도
 act(S,{t:'terrain',h:0});
 assert.equal(api.attrKinds(),kinds);
 assert.equal(p.soul.t,20-3+1+Number(kinds===1));
 end(S);assert.equal(p.soul.t,10+Number(kinds===1));
 H.summon(p,'U07703',0,{});H.summon(q,'U07564',0,{});
 runEffects(S,H,'M02955',0,['activated'],{src:'M02955'});
 assert.equal(H.stat(q.field[0],'hp'),water+fire?10:6);
}
// 무소울은 유지비 합. 기원의여인 0, 이웨브 5, 천상의군주 4.
for(const [ids,n] of [[['U07703'],4],[['U07703','U06295'],4],[['U07564','U07703'],9],[['U00089'],4]]){
 const {S,H,p,q}=fresh();
 ids.forEach((id,i)=>H.summon(p,id,i,{}));
 for(let i=0;i<2;i++)H.summon(q,'U07564',i,{});
 runEffects(S,H,'M02955',0,['activated'],{src:'M02955'});
 assert.equal(q.field[0]?H.stat(q.field[0],'hp'):0,10-n);
 assert.equal(H.stat(q.field[1],'hp'),10);
}
// 소울봉인: 앞 유닛의 남은 HP만큼만 쓰고 나머지를 다음 유닛에 전달한다.
for(const side of [0,1])for(const phase of ['atk','def'])for(const [budget,hps,expected] of [
 [9,[2,3,8],[0,0,4]], [4,[4,7],[0,7]], [4,[6,7],[2,7]],
 [12,[2,3,9],[0,0,4]], [0,[2,3],[2,3]], [9,[],[]], [9,[1,1],[0,0]]
]){
 const {S,H,c}=fresh(),p=S.players[side],q=S.players[1-side];
 S.phase=phase;S.attacker=phase==='atk'?side:1-side;p.soul={a:{},t:20};p.lp=10;
 const sources={0:['U06295'],4:['U07703'],9:['U07564','U07703'],12:Array(3).fill('U07703')};
 sources[budget].forEach((id,i)=>H.summon(p,id,i,{}));
 const targets=hps.map((hp,i)=>{
  const u=H.summon(q,'U07564',2*i,{});u.base.dp=8;u.dmg=10-hp;return u;
 });
 const life=q.life;
 p.hand[0]=c('M02955');act(S,{t:'magic',h:0,slot:0});
 const spell=p.field.find(u=>u?.card.id==='M02955');
 fireMagic(S,p,spell);
 assert.deepEqual(targets.map(u=>q.field.includes(u)?H.stat(u,'hp'):0),expected,JSON.stringify({side,budget,hps}));
 assert.equal(q.life,life);assert.ok(p.grave.includes(spell.card));
 assert.equal(q.grave.filter(h=>h.id==='U07564').length,expected.filter(v=>!v).length);
}
for(const [id,last,bonus] of [['L00217','L00217',1],['L00007','L00007',1],['L00007',Object.keys(cards).find(k=>cards[k].t==='L'&&cards[k].prod?.a?.물===1&&cards[k].prod.t===1&&!cards[k].cost&&!effects[k]),0]]){
 const {S,p,c}=fresh();p.back=Array.from({length:9},()=>c(id));p.hand[0]=c(last);
 act(S,{t:'terrain',h:0});assert.equal(p.soul.t,21+bonus);
 act(S,{t:'burnTerrain',slot:9});p.hand[0]=c(last);act(S,{t:'terrain',h:0});
 assert.equal(p.soul.t,22+bonus);end(S);assert.equal(p.soul.t,10+bonus);
}
{
 const {S,p,c}=fresh();p.hand=[c('U08206'),c('U07564'),c('M02955'),c('U06295'),null,null];
 act(S,legalActions(S).find(a=>a.t==='summon'&&a.h===0));
 const totals=[];
 for(let i=0;i<4;i++){
   act(S,{t:'ready'});
   const hands=new WeakMap();
   const events=act(S,{t:'ready'},{captureReplay:true,onLocalHand:(b,h)=>hands.set(b,h)});
   for(const frame of replayFrames(events,S.cards,hands).filter(f=>f.kind==='handFx')){
     const card=hands.get(frame.board)[1];
     if(card?.id==='U07564')totals.push(liveSoulMarks(S,card).total);
   }
 }
 assert.deepEqual(totals,[7,6,5]);
 assert.equal(liveSoulMarks(S,p.hand[1]).ncs,0);
 assert.equal(handUpkeepLabel(S,{id:"U07564",episodeBack:{},episodeUp:2,costOv:{a:{},t:6}}),"유지비 5→3 · NCS 3");
 const changes=S.log.filter(e=>e.e==='handFx'&&e.id==='U07564').map(e=>e.toLv);
 assert.deepEqual(changes,[7,6,5]);assert.equal(p.hand[1].costOv.t,5);
 assert.ok(!p.hand[2].lvOv&&!p.hand[3].lvOv);
}
for(const level of ['보통','어려움']){
 const {S,p,c}=fresh();p.soul.t=0;p.hand=Array.from({length:6},()=>c('U07564'));
 assert.equal(chooseAction(S,{level}).t,'shuffle');
 p.life=1;assert.notEqual(chooseAction(S,{level}).t,'shuffle');
}
console.log('soul, status, shuffle OK');

// The neutral flower field in deck 1001 has a different ID from the forest land.
for (const [id,attributes,override,total] of [
  ['L00262',{},null,1], ['L00019',{숲:1},null,1],
  ['L00262',{물:1},{a:{물:1},t:3},3]
]){
  const {S,p,c}=fresh();
  p.soul={a:{},t:0};p.hand[0]=c(id);
  if(override)p.hand[0].prodOv=override;
  act(S,{t:'terrain',h:0});
  assert.deepEqual(p.soul,{a:attributes,t:total},id+' placement');
  end(S);
  assert.deepEqual(p.soul,{a:attributes,t:total},id+' next turn');
}
console.log('꽃밭 배치·다음 턴·효과 생산량 우선 적용 통과');

// 엔쉬너: use real on_attack rows, fixing only the coin outcome and opposing stats.
import {changedHandCost} from './card_display.js';
for(const id of ['U08673','U07377'])for(const [ap,mod,total] of [
  [1,{},2],[0,{},3],[1,{costAdd:2},4],[1,{lvOv:4,costOv:{a:{},t:4}},3],
  [1,{lvOv:2,costOv:{a:{},t:2}},2],[1,{costOv:{a:{물:2},t:4}},3]
]){
  const {S,p,q,c}=fresh();
  S.cards={...cards,[id]:{...cards[id],st:ap+' / 1 / 5',coin:'0 / 0 / 0'},
    guard:{t:'U',n:'방어',lv:1,st:'0 / 5 / 9',coin:'0 / 0 / 0',cost:{a:{},t:0},up:0}};
  p.hand[0]=c(id);act(S,{t:'summon',h:0,slot:0});
  const land=c('L00262'),first=Object.assign(c('M03603'),mod),second=c('U08007');
  p.hand=[land,null,first,second,null,null];
  act(S,{t:'ready'});q.hand[0]=c('guard');act(S,{t:'summon',h:0,slot:0});
  const events=act(S,{t:'ready'});
  assert.ok(events.some(e=>e.e==='hit'&&e.source?.id===id));
  assert.equal(costOf(S,first).t,total);
  assert.equal(changedHandCost(S,first)?.total??3,total,id+' '+JSON.stringify(mod));
  if(mod.costOv?.a.물)assert.equal(first.costOv.a.물,2);
  assert.ok(events.some(e=>e.skill==='컨트롤카드'&&e.toCost===total));
  assert.equal(second.costOv,undefined);assert.equal(land.costOv,undefined);
}
console.log('엔쉬너 두 버전 AP 1·0, 지형 제외, 핸드 비용 표시 통과');

// Event-time local hand must survive until presentation without entering public boards.
import {handUpkeepLabel,handSoulSummary} from './card_display.js';
import {replayFrames} from './replay_frames.js';
for(const [attacker,target,ap,expected] of [
 ['U06686','U07335',5,'유지비 4→3 · NCS 1→2'],
 ['U06686','U04195',5,'유지비 4→3 · NCS 1→2'],
 ['U06686','U07703',1,'유지비 4→3 · NCS 0→1'],
 ['U06686','U08206',3,'유지비 4→3 · NCS 2→3'],
 ['U06686','tint',1,'유지비 2→1'],
 ['U06686','U07703',0,''],
 ['U07377','M03603',1,''],['U08673','M03603',1,''],
 ['U07377','M03603',0,''],['U08673','M03603',0,'']
]){
 const {S,p,q,c}=fresh();
 S.cards={...cards,[attacker]:{...cards[attacker],st:ap+' / 1 / 5',coin:'0 / 0 / 0'},
  tint:{...cards.U07703,at:'물',up:2,cost:{a:{물:2},t:4}},
  guard:{t:'U',n:'방어',lv:1,st:'0 / 5 / 9',coin:'0 / 0 / 0',cost:{a:{},t:0},up:0}};
 p.hand[0]=c(attacker);act(S,{t:'summon',h:0,slot:0});
 const hope=attacker==='U06686',first=c(target),other=c('U08007');
 p.hand=[c(hope?'M03603':'L00262'),null,first,other,null,null];
 act(S,{t:'ready'});q.hand[0]=c('guard');act(S,{t:'summon',h:0,slot:0});
 const snapshots=new WeakMap();
 const events=act(S,{t:'ready'},{captureReplay:true,onLocalHand:(board,hand)=>snapshots.set(board,hand)});
 const frames=replayFrames(events,S.cards),hit=frames.find(f=>f.kind==='hit'&&f.cards[0].id===attacker);
 assert.ok(hit);
 const hand=snapshots.get(hit.board),seen=hand[2];
 assert.equal(seen.k,first.k);assert.equal(handUpkeepLabel(S,seen),expected);
 assert.equal(hand[3].hup,undefined);assert.equal(hand[3].costOv,undefined);
 assert.ok(hit.board.every(side=>!('hand' in side)));
 assert.ok(S.log.every(e=>!('board' in e)));
 assert.equal(snapshots.get(frames.find(f=>f.kind==='phase-battle').board)[2].costOv,undefined);
 if(['U07335','U04195'].includes(target)){
   assert.equal(handSoulSummary(S,[seen,null]),'1번 고대의기사 · 유지비 4→3 · NCS 1→2');
   assert.deepEqual(liveSoulMarks(S,seen),{total:5,colors:[],ncs:2,up:3,upkeep:3,cover:5});
 }
 if(hope){
   assert.equal(costOf(S,seen).t,cards[target]?.cost.t??4);
   if(target==='tint')assert.deepEqual(costOf(S,seen).a,{물:3});
   assert.equal(first.hup,ap?-1:undefined);
   const notice=frames.find(f=>f.kind==='handFx');
   assert.ok(notice.info.includes(ap?(target==='tint'?'물 +1':'NCS +1'):'AP 1 미만'));
   assert.equal(snapshots.get(notice.board)[2].hup,first.hup);
   if(target==='U07703'&&ap)assert.deepEqual(liveSoulMarks(S,seen),{total:4,colors:[],ncs:1,up:3,upkeep:3,cover:4});
 }else{
   const control=frames.find(f=>f.kind===(ap?'handFx':'controlSkip'));
   assert.ok(control);assert.equal(costOf(S,snapshots.get(control.board)[2]).t,ap?2:3);
   assert.equal(costOf(S,seen).t,ap?2:3);
   assert.equal(liveSoulMarks(S,seen)?.total??3,ap?2:3);
 }
 first.hup=100;assert.equal(handUpkeepLabel(S,seen),expected);
}
console.log('신천지발견과 컨트롤카드 공격 시점 핸드·비공개 분리 통과');

// Direct engine effects, including changes which don't emit handFx.
import {useHero} from '../../engine/effects.js';
{
 const {S,p,q,c,H}=fresh();
 p.hand=[c('M00190'),c('M03603'),c('U07703'),null,null,null];q.hand.fill(null);
 const expect=(i,t,up)=>{
   assert.equal(costOf(S,p.hand[i]).t,t);
   const marks=liveSoulMarks(S,p.hand[i]);
   assert.equal(marks.total,t);assert.equal(marks.up,up);
 };
 const hands=new WeakMap(),events=[];
 hands.set(events,structuredClone(p.hand));
 runEffects(S,H,'M00679',1,['activated'],{src:'M00679'});
 expect(0,2,1);assert.equal(liveSoulMarks(S,p.hand[1]),null);
 const board=[{field:[]},{field:[]}];
 hands.set(board,structuredClone(p.hand));events.push({e:'effect',board});
 const frames=replayFrames(events,S.cards,hands);
 assert.equal(frames.length,1);assert.match(frames[0].info,/1 → 2/);
 assert.deepEqual(replayFrames(events,S.cards),[]);
 q.hero=[{n:'포레스켄드풀',c:1}];
 useHero(S,H,1,0);expect(0,3,2);expect(1,4,4);
 assert.equal(liveSoulMarks(S,p.hand[2]),null);
 S.phase='def';q.lp=10;q.soul={a:{},t:30};q.hand[0]=c('U08632');
 act(S,{t:'summon',h:0,slot:0});expect(0,6,5);
 assert.deepEqual(liveSoulMarks(S,p.hand[0]).colors,[['물',1]]);
}
{
 const {S,H,p,q}=fresh();
 const killer=H.summon(p,'U00089',0,{}),target=H.summon(q,'U04593',0,{});
 H.destroy(q,target,'battle',killer);
 const m=liveSoulMarks(S,killer.card,killer);
 assert.deepEqual([m.total,m.up,m.colors],[9,5,[['물',4]]]);
}
console.log('매직펄스·포레스켄드풀·호라이즌 중첩 및 처치 후 필드 소울 증가 통과');

// 실제 준비 완료 → 마법 → 파괴 → 다음 전투 화면의 동일 카드와 HP 확인.
for(const side of [0,1]){
 const {S,H,c}=fresh(),p=S.players[side],q=S.players[1-side];
 S.attacker=side;p.soul={a:{},t:20};p.lp=10;
 H.summon(p,'U07564',0,{});H.summon(p,'U07703',1,{});
 const targets=[2,3,8].map((hp,i)=>{const u=H.summon(q,'U07564',i,{});u.dmg=10-hp;return u;});
 p.hand[0]=c('M02955');act(S,{t:'magic',h:0,slot:0});act(S,{t:'ready'});
 const events=act(S,{t:'ready'},{captureReplay:true});
 const hp=frame=>frame.board[q.i].field.filter(Boolean).map(u=>u.view.stats.find(s=>s.key==='hp').value);
 const frames=replayFrames(events,cards);
 const start=frames.findIndex(f=>f.kind==='magic'&&f.cards[0]?.id==='M02955');
 assert.ok(start>=0);
 const seq=frames.slice(start,start+4);
 assert.deepEqual(seq.map(f=>f.kind),['magic','destroy','destroy','coin']);
 assert.deepEqual(seq.map(hp),[[2,3,8],[3,8],[8],[4]]);
 assert.equal(seq[3].board[q.i].field[0].key,targets[2].card.k);
}
console.log('소울봉인 양 진영 공격·방어 및 전투 연출 통과');
