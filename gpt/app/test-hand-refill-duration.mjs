import fs from 'node:fs';
import assert from 'node:assert/strict';
import {newGame,hooks,strike,act,costOf,soulCost} from '../../engine/game.js';
import {upkeepOf} from '../../engine/effects.js';
const read=n=>JSON.parse(fs.readFileSync(new URL('../../engine/data/'+n+'.json',import.meta.url)));
const cards=read('cards'),effects=read('effects'),abilities=read('abilities');
function fresh(){
 const S=newGame({cards,effects,abilities,decks:[0,1].map(()=>Array(50).fill('L00007')),seed:34});
 S.phase='atk';S.attacker=0;const [p,q]=S.players;p.life=q.life=100;
 p.soul={a:{암흑:12,물:12,빛:12},t:50};return {S,p,q,H:hooks(S),c:id=>({id,k:S.uid++})};
}
// Both lines of episode-based shared effects use the same hand instance
// discount/restore path. A prior permanent change must survive the temporary one.
for(const [source,target] of [['U06163','U00089'],['U06167','U00089'],...['U06238','U06239','U06240','U06242','U06243','U06244'].map(id=>[id,'U00566'])]){
 for(const prior of [false,true]){
  const {S,p,q,H,c}=fresh(),h=c(target),d=cards[target];
  if(prior)Object.assign(h,{lvOv:d.lv+1,lvPerm:true,costOv:{a:{...d.cost.a},t:d.cost.t+1}});
  const base=structuredClone(costOf(S,h)),baseLv=h.lvOv??d.lv;
  p.hand=[h,null,null,null,null,null];
  const sourceUnit=H.summon(p,source,0,{});sourceUnit.base.ap=5;sourceUnit.coin={};
  const guard=H.summon(q,'U00089',0,{});guard.base.hp=100;guard.base.dp=50;guard.base.ap=0;guard.coin={};
  strike(S,p,sourceUnit,q,guard,'attack');
  assert.equal(h.lvOv,baseLv-1,source);assert.equal(costOf(S,h).t,base.t-1,source);
  assert.ok(h.episodeBack,source);
  p.hand[0]=null;const u=H.summon(p,target,1,{card:h});
  assert.equal(u.lv,baseLv-1,source);
  assert.ok(upkeepOf(S,u)<=Math.max(0,costOf(S,h).t-Object.values(costOf(S,h).a).reduce((a,b)=>a+b,0)),source);
  soulCost(S);
  assert.equal(u.lv,baseLv,source);assert.deepEqual(costOf(S,h),base,source);
  assert.equal(h.lvPerm,prior?true:undefined,source);assert.equal(h.episodeBack,undefined,source);
 }
}
console.log('8 shared temporary discount variants: level, payment, prior permanent value and upkeep restoration.');
// One combat boundary fills both hands, asymmetry, zero draws and empty hands.
for(const [n0,n1] of [[1,3],[0,2],[4,0],[6,6]]){
 const {S,p,q,c}=fresh();[p,q].forEach((P,i)=>{const n=i?n1:n0;P.hand=Array.from({length:6},(_,j)=>j<n?null:c('L00007'));});
 act(S,{t:'ready'});const counts=new Map();
 const events=act(S,{t:'ready'},{captureReplay:true,onLocalHand:(b,h)=>counts.set(b,[h.filter(Boolean).length,q.hand.filter(Boolean).length])});
 assert.deepEqual([p.hand.filter(Boolean).length,q.hand.filter(Boolean).length],[6,6]);
 const draws=events.filter(e=>e.e==='draw');assert.deepEqual(draws.map(e=>[e.p,e.n]),[[0,n0],[1,n1]]);
 assert.equal(draws[0].life,-Math.max(1,n0));assert.equal(draws[1].life,-Math.max(1,n1));
 assert.deepEqual(counts.get(draws.at(-1).board),[6,6]);
 assert.ok(!JSON.stringify(draws.at(-1).board).includes('"hand":'));
}
console.log('Both-player refill: four asymmetric/empty cases, life costs, private hands not in public board.');
