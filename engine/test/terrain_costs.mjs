// Regression: placement costs are data; every terrain uses the same legal/pay path.
import fs from 'node:fs';
import assert from 'node:assert/strict';
import {newGame,act,legalActions,actor,costOf} from '../game.js';
const read=n=>JSON.parse(fs.readFileSync(new URL('../data/'+n+'.json',import.meta.url)));
const cards=read('cards'),effects=read('effects'),abilities=read('abilities');
const range=(a,b)=>Array.from({length:b-a+1},(_,i)=>'L'+String(a+i).padStart(5,'0'));
const colors=['암흑','불','물','숲','금속','대지','빛'];
const repaired=new Map();
for(const start of [114,152,166,188,195,278]){
 range(start,start+6).forEach((id,i)=>repaired.set(id,{a:{[colors[i]]:1},t:i===4&&[188,195,278].includes(start)?2:1}));
}
for(const id of ['L00209','L00252'])repaired.set(id,{a:{},t:1});
assert.equal(repaired.size,44);
for(const [id,cost] of repaired)assert.deepEqual(cards[id].cost,cost,id);
for(const id of ['L00069','L00222',...range(248,251),...range(253,254)])assert.equal(cards[id].cost,undefined,id);
// The previous free terrain and the explicit LP/neutral-cost combinations keep their data.
assert.deepEqual(cards.L00084.cost,{a:{},t:3});
assert.deepEqual(cards.L00225.cost,{a:{},t:2});
const S=newGame({cards,effects,abilities,decks:[0,1].map(()=>Array(50).fill('L00007')),seed:9});
const P=S.players[actor(S)];
function reset(id,lp,t,a){
 P.hand=[{id,k:S.uid++},null,null,null,null,null];P.back=[];P.placed=false;
 P.lp=lp;P.soul={a:{...a},t};delete P.fullBonus;
}
const action={t:'terrain',h:0};
const legal=()=>legalActions(S).some(a=>a.t==='terrain'&&a.h===0);
let total=0,checks=0;
for(const [id,d] of Object.entries(cards)){
 if(d.t!=='L')continue;
 const cost=d.cost||{a:{},t:0},lp=d.lp||0;
 if(cost.t>0){
  reset(id,lp,cost.t-1,cost.a);assert.equal(legal(),false,id+' 부족한 총 소울');
  assert.throws(()=>act(S,action));assert.equal(P.back.length,0);assert.equal(P.soul.t,cost.t-1);checks++;
 }
 for(const [color,n] of Object.entries(cost.a)){
  reset(id,lp,cost.t,{...cost.a,[color]:n-1});assert.equal(legal(),false,id+' 부족한 속성');checks++;
 }
 if(lp){
  reset(id,lp-1,cost.t,cost.a);assert.equal(legal(),false,id+' 부족한 LP');checks++;
 }
 reset(id,lp,cost.t,cost.a);assert.deepEqual(costOf(S,P.hand[0]),d.cost,id);
 assert.equal(legal(),true,id+' 충분한 비용');let e=act(S,action).find(e=>e.e==='terrain');
 assert.equal(P.lp,0,id);assert.equal(P.back[0]?.id,id);assert.equal(P.soul.t,d.prod?.t||0,id);
 for(const k of new Set([...Object.keys(cost.a),...Object.keys(d.prod?.a||{})]))assert.equal(P.soul.a[k]||0,d.prod?.a?.[k]||0,id);
 if(d.cost)assert.deepEqual(e.soul,{before:cost.t,paid:d.cost,produced:d.prod,after:d.prod?.t||0},id);
 total++;checks++;
}
console.log({terrain:total,repaired:repaired.size,checks});
