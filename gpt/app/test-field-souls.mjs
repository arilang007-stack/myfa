import fs from 'node:fs';
import assert from 'node:assert/strict';
import {newGame,hooks} from '../../engine/game.js';
import {customApi,runEffects,upkeepOf} from '../../engine/effects.js';
const read=n=>JSON.parse(fs.readFileSync(new URL('../../engine/data/'+n+'.json',import.meta.url)));
const cards=read('cards'),effects=read('effects'),abilities=read('abilities');
const S=newGame({cards,effects,abilities,decks:[0,1].map(()=>Array(50).fill('L00007')),seed:42});
const H=hooks(S),p=S.players[0],x=customApi(S,H,0,'instant');
const units=Object.entries(cards).filter(([,d])=>d.t==='U');
const sum=a=>Object.values(a).reduce((s,n)=>s+n,0);
const mismatches={printed:0,ncs:0,hand:0,changed:0};
for(const [id,d] of units){
 const u={kind:'U',card:{id},lv:d.lv,owner:0,slot:0};
 function check(key,a){
  const n=sum(a),blank=d.up;
  if(x.colored(u)!==Math.max(0,u.lv-blank)||sum(x.colors(u))!==n||x.neutral(u)!==blank||x.blank(u)!==blank||x.d(u).cost.t!==u.lv||sum(x.d(u).cost.a)!==n||x.up(u)!==d.up)mismatches[key]++;
 }
 check('printed',d.cost.a);
 u.ncs=true;check('ncs',{});delete u.ncs;
 u.card.costOv={a:{},t:u.lv};check('hand',{});
 u.lv++;u.soulOv={a:{물:1},t:u.lv};check('changed',{물:1});
}
console.log(units.length,mismatches);
function cast(id,opts){
 p.field.fill(null);
 const u=H.summon(p,'U00089',0,opts);
 assert.equal(upkeepOf(S,u),4);
 assert.equal(x.colored(u),4);
 assert.equal(x.neutral(u),4);
 assert.equal(x.colors(u).물??0,opts.ncs?0:4);
 runEffects(S,H,id,0,['activated'],{src:id});
 return p.field[0]?H.stat(p.field[0],'dp'):null;
}
const result=[cast('M01036',{}),cast('M01036',{ncs:true}),cast('M01361',{}),cast('M01361',{ncs:true}),cast('M01843',{}),cast('M01843',{ncs:true})];
console.log(result);
assert.deepEqual(result,[4,0,null,null,0,0]);
assert.equal(sum(mismatches),0);
// 전환 전후 물 요구량 및 실제 카드 지불 비용과 같은지 확인.
p.hand=[{id:'U00089',k:S.uid++,costOv:{a:{},t:8}},{id:'U00089',k:S.uid++,costAdd:1},null,null,null,null];
assert.deepEqual(x.hand(p).map(d=>d.cost),[{a:{},t:8},{a:{물:4},t:9}]);
assert.deepEqual(cards.U00089.cost,{a:{물:4},t:8});

// 거인의허기(M00802)는 사용자 확정에 따라 유소울 0도 포함한다.
for(const left of [0,5]){
 const game=newGame({cards,effects,abilities,decks:[0,1].map(()=>Array(50).fill('L00007')),seed:42});
 const h=hooks(game),[ally,enemy]=game.players,api=customApi(game,h,0,'instant');
 const targets=['U06440','U00162','U00786'].map((id,i)=>h.summon(enemy,id,i,{}));
 const friend=h.summon(ally,'U06440',0,{});
 assert.deepEqual(targets.map(u=>api.own(u)),[0,5,6]);
 const hp=()=>[...targets,friend].map(u=>h.stat(u,'hp'));
 const before=hp();
 enemy.soul={a:{},t:left};
 runEffects(game,h,'M00802',0,['activated'],{src:'M00802'});
 assert.deepEqual(before.map((v,i)=>v-hp()[i]),[left,left,0,0]);
}
console.log('거인의허기 유소울 0·5·6 및 아군 제외 통과');

// 설명과 다른 기존 엔진 판정 유지. 양쪽 플레이어가 시전하는 경우를 확인한다.
for(const side of [0,1]){
 function setup(allies,enemies){
  const game=newGame({cards,effects,abilities,decks:[0,1].map(()=>Array(50).fill('L00007')),seed:45});
  const h=hooks(game);
  const place=(ids,i)=>ids.map((id,j)=>h.summon(game.players[i],id,j,{ncs:id==='U00089'}));
  const a=place(allies,side),b=place(enemies,1-side);
  return {a,b,h,fire:id=>runEffects(game,h,id,side,['activated'],{src:id})};
 }
 // 신병교육은 아군별 유소울(0,5)과 관계없이 적 첫 유닛의 레벨과 유소울을 쓴다.
 for(const enemies of [[],['U00089','U00786']]){
  const {a,h,fire}=setup(['U06440','U00162'],enemies);
  const stats=()=>a.map(u=>[h.stat(u,'ap'),h.stat(u,'hp')]);
  const before=stats();
  fire('M01477');
  assert.deepEqual(stats(),before.map(([ap,hp])=>enemies.length?[ap+8,hp+4]:[ap,hp]));
 }
 // 소울페이징은 아군 첫 유닛과 유소울 수가 같은 첫 적만 선택한다.
 for(const [ids,match] of [[['U00162','U00089','U00089'],1],[['U00089','U00089'],0],[['U00162'],-1]]){
  const {a,b,fire}=setup(['U00089','U00162'],ids);
  const units=[...a,...b];
  for(const u of units)u.acted=false;
  fire('M01419');
  assert.deepEqual(units.map(u=>u.acted),[match>=0,false,...b.map((_,i)=>i===match)]);
 }
}
console.log('신병교육·소울페이징 양측 시전 10건 통과');

// 속성 지정이 없는 필드 유닛 수량. NCS 시서펜트(4/4), 이웨브(3/5).
function soulCase(id,side,ncs){
 const game=newGame({cards,effects,abilities,decks:[0,1].map(()=>Array(50).fill('L00007')),seed:46});
 const h=hooks(game),me=game.players[side],foe=game.players[1-side];
 const a=h.summon(me,id==='M02788'?'U00556':'U00089',0,{ncs}),b=h.summon(foe,'U07564',0,{});
 const card=()=>({id:'U00089',k:game.uid++});
 me.hand=[card(),card(),card(),null,null,null];
 me.soul={a:{금속:3},t:5};
 const stat=(u,k)=>h.stat(u,k);
 const before=[stat(a,'ap'),stat(b,'ap'),stat(b,'hp'),me.nextSoul.t,foe.nextSoul.t];
 runEffects(game,h,id,side,id[0]==='E'?['on_enchant']:['activated'],{src:id,slot:0,field:side,slotUnit:a});
 const delta=[stat(a,'ap')-before[0],stat(b,'ap')-before[1],stat(b,'hp')-before[2]];
 switch(id){
  case 'E00008':return [delta[2]];
  case 'E00100':return delta.slice(1);
  case 'E00431':case 'M01613':return delta;
  case 'M01486':case 'M00682':return [me.nextSoul.t-before[3],foe.nextSoul.t-before[4]];
  case 'M01829':return [foe.field[0]===null];
  case 'M02788':return [upkeepOf(game,a),delta[2]];
  case 'M01924':return [me.hand.filter(c=>c?.id==='L00086').length];
  case 'M01629':return [me.hand[0]?.id];
  case 'M01919':return [me.hand[0].lvOv??me.hand[0].costOv?.t??8];
 }
}
const expected={M01829:[true],M02788:[3,-1],E00008:[-4],E00100:[-4,-4],E00431:[-4,-4,-4],M01613:[4,-5,0],M01486:[4,-4],M00682:[-2,-2],M01924:[2],M01629:['U07564'],M01919:[4]};
for(const [id,want] of Object.entries(expected)){
 for(const side of [0,1])for(const ncs of [false,true]){
  assert.deepEqual(soulCase(id,side,ncs),want,JSON.stringify({id,side,ncs}));
 }
}
console.log('일반·NCS 양측 시전',Object.keys(expected).length*4,'건 통과');

import {giveStatus,runSkills,midSkill} from '../../engine/effects.js';
function soulBattle(id,side,ncs,target='U00089'){
 const game=newGame({cards,effects,abilities,decks:[0,1].map(()=>Array(50).fill('L00007')),seed:47});
 game.attacker=side;
 const h=hooks(game),me=game.players[side],foe=game.players[1-side];
 const summon=(p,k,i=0,convert=ncs)=>h.summon(p,k,i,{ncs:convert});
 const cast=()=>runEffects(game,h,id,side,['activated'],{src:id});
 if(id==='M03795'){
  summon(me,'U00040');summon(foe,'U07564');
  const last=summon(foe,'U07564',1);cast();return h.stat(last,'hp');
 }
 if(id==='M03769'){
  summon(me,'U00040');
  summon(foe,'U00079',0,false);summon(foe,'U00089',1);
  foe.hand.fill(null);
  foe.hand[0]={id:'U00079',k:game.uid++,...(ncs?{costOv:{a:{},t:2}}:{})};
  cast();return [foe.grave.map(c=>c.id),foe.hand.filter(Boolean).map(c=>c.id)];
 }
 if(id.startsWith('M')){
  const a=summon(me,target);
  const stats=()=>['ap','hp'].map(k=>h.stat(a,k)),orig=stats();
  giveStatus(game,h,a,id==='M02984'?'트랜스폼':'용맹',3,id);
  return stats().map((v,i)=>v-orig[i]);
 }
 if(ringIds.includes(id)){
  const a=summon(me,id),b=summon(foe,'U07564'),hp=h.stat(b,'hp');
  runSkills(game,h,a,b,['on_destroy'],null,{ap0:new Map(),lost:new Map(),foeSlot:0,why:'combat'});
  return hp-h.stat(b,'hp');
 }
 const def=+id.slice(1)>=7139 && +id.slice(1)<=7145;
 const a=summon(me,def?target:id),b=summon(foe,def?id:target);
 const fx={o:{mul:1,div:1,DP:10},bonus:0,reduce:0,power:null,ap0:new Map(),dp0:new Map(),lost:new Map(),foeSlot:0};
 if(def){
  const hp=h.stat(b,'hp');midSkill(game,h,b,a,fx,{lost:1,dead:false});return h.stat(b,'hp')-hp;
 }
 runSkills(game,h,a,b,['on_attack'],'pre',fx);
 return [fx.res?.t.hp?.[0]==='=',b.nameOv==='유력용의자'];
}
const soulIds='M03795 M03769 M02402 M03136 M02984 U04519 U06829 U07202 U06199 U06200 U07139 U07140 U07141 U07142 U07143 U07144 U07145'.split(' ');
const ringIds='U06851 U06853 U06854 U06855 U06857 U07361 U07362 U07363 U07364 U07365 U07366 U07367'.split(' ');
const expectedSoul={M03795:7,M03769:[['U00079'],['U00089']],M02402:[4,4],M03136:[4,4],M02984:[5,4]};
for(const side of [0,1])for(const ncs of [false,true]){
 for(const id of ringIds)assert.equal(soulBattle(id,side,ncs),cards[id].lv-cards[id].up,id);
 for(const id of soulIds){
  const want=expectedSoul[id]??(cards[id].sk==='강한격노'?2:[false,false]);
  assert.deepEqual(soulBattle(id,side,ncs),want,JSON.stringify({id,side,ncs}));
  // 무소울만 남은 상대에게는 소울증오와 진실규명이 각각 발동해야 한다.
  if(cards[id].sk?.startsWith('소울증오'))assert.deepEqual(soulBattle(id,side,ncs,'U07703'),[true,false],id);
  if(cards[id].sk==='진실규명')assert.deepEqual(soulBattle(id,side,ncs,'U07703'),[false,true],id);
 }
}
console.log('소울 관련 마법·상태·전투 29종 116건, 조건 발동 대조 20건 통과');

function soulExtra(id,side,ncs,target){
 const game=newGame({cards,effects,abilities,decks:[0,1].map(()=>Array(50).fill('L00007')),seed:47});
 const h=hooks(game),me=game.players[side],foe=game.players[1-side];
 const b=h.summon(foe,target,0,{ncs});
 if(id==='M02671'){
  runEffects(game,h,id,side,['activated'],{src:id});
  return b.st.find(s=>s.name==='등용')?.left;
 }
 if(id==='E00676'){
  const hp=h.stat(b,'hp');
  runEffects(game,h,id,side,['on_enchant'],{src:id,slot:0,field:1-side,slotUnit:b});
  return hp-h.stat(b,'hp');
 }
 const a=h.summon(me,id,0,{}),start=me.nextSoul.t;
 runSkills(game,h,a,b,['on_destroy'],null,{ap0:new Map(),lost:new Map(),foeSlot:0,why:'combat'});
 return [me.nextSoul.t-start,me.nextSoul.a.물||0];
}
const more=['M02671','E00676','U02014','U06773'];
for(const id of more)for(const side of [0,1])for(const ncs of [false,true])for(const target of ['U00089','U07564']){
 const water=target==='U00089';
 // 등용은 부여 직후 1턴이 차감된 잔여 턴을 비교한다.
 const want=id==='M02671'?(water?4:5):id==='E00676'?(water?0:2):[water?4:3,water&&!ncs?4:0];
 assert.deepEqual(soulExtra(id,side,ncs,target),want,JSON.stringify({id,side,ncs,target}));
}
console.log('등용·근교의저택·솔블러싱 32건 통과');

// 약탈과습격의 아군 필드, 적 핸드, 적 필드 NCS 변환을 독립적으로 조합한다.
for(const side of [0,1])for(let mask=0;mask<8;mask++){
 const game=newGame({cards,effects,abilities,decks:[0,1].map(()=>Array(50).fill('L00007')),seed:47});
 const h=hooks(game),me=game.players[side],foe=game.players[1-side];
 h.summon(me,'U00040',0,{ncs:!!(mask&1)});
 h.summon(foe,'U00079',0,{});
 const best=h.summon(foe,'U00089',1,{ncs:!!(mask&4)});
 const eligible={id:'U00079',k:game.uid++,...(mask&2?{costOv:{a:{},t:2}}:{})};
 const above={id:'U00089',k:game.uid++,costOv:{a:{},t:8}};
 foe.hand=[above,eligible,null,null,null,null];
 runEffects(game,h,'M03769',side,['activated'],{src:'M03769'});
 assert.ok(foe.grave.includes(eligible)&&foe.hand.includes(above));
 assert.ok(foe.hand.some(c=>c?.k===best.card.k));
}
console.log('약탈과습격 독립 변환 16건 통과');
