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
