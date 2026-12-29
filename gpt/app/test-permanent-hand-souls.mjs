import fs from 'node:fs';
import assert from 'node:assert/strict';
import {newGame,hooks,strike,act,costOf,soulCost,liveSoulMarks} from '../../engine/game.js';
import {upkeepOf,handUnitUpkeep,shadowsOf,useShadow,giveStatus,initCards,supported} from '../../engine/effects.js';
import {CUSTOM} from '../../engine/custom.js';
import {permanentHandSoulChange,temporaryHandDiscount} from '../../engine/hand.js';
const read=n=>JSON.parse(fs.readFileSync(new URL('../../engine/data/'+n+'.json',import.meta.url)));
const cards=read('cards'),effects=read('effects'),abilities=read('abilities');
const sum=a=>Object.values(a||{}).reduce((x,y)=>x+y,0);
const fresh=(side=0)=>{
 const S=newGame({cards,effects,abilities,decks:[0,1].map(()=>Array(50).fill('L00007')),seed:34});
 S.phase='atk';S.attacker=side; const p=S.players[side],q=S.players[1-side];p.life=q.life=100;
 p.soul={a:{암흑:30,불:30,물:30,숲:30,금속:30,대지:30,빛:30},t:100};
 p.hand.fill(null);q.hand.fill(null);return {S,p,q,H:hooks(S),c:id=>({id,k:S.uid++})};
};
function summonTarget(f,h,slot=1){
 const {S,p,H}=f; const lv=h.lvOv??cards[h.id].lv, cost=structuredClone(costOf(S,h)),up=handUnitUpkeep(S,h);
 p.hand[p.hand.indexOf(h)]=null;const u=H.summon(p,h.id,slot,{card:h});assert.equal(u.lv,lv);
 assert.equal(upkeepOf(S,u),up);soulCost(S);assert.equal(u.lv,lv);assert.deepEqual(costOf(S,h),cost);assert.equal(upkeepOf(S,u),up);
 assert.equal(liveSoulMarks(S,h,u).total,lv);
}
const matching=Object.entries(effects).filter(([id,rs])=>rs.some(r=>r[3]==='modify_unit_soul'&&r[4]==='유닛·아이템 소환소울-1; 무소울부터, 최소 1소울')).map(([id])=>id);
assert.equal(matching.length,14);
for(const id of ['U07336',...matching])for(const side of [0,1]){
 const f=fresh(side),{S,p,H,c}=f;
 const u=H.summon(p,id,0,{}), h=c('U00089'), i=c('I00023'),m=c('M00015'),l=c('L00007');
 const originals=[h,i,m,l].map(v=>structuredClone(costOf(S,v)));
 p.hand=[h,i,m,l,null,null];
 const k=shadowsOf(S,u).findIndex(sh=>id==='U07336'?sh.n==='소환소울감소':sh.rows.some(j=>effects[id][j]?.[3]==='modify_unit_soul'));
 assert.ok(k>=0,id); useShadow(S,H,u,k);
 for(const [j,v] of [h,i].entries()){
  const before=originals[j];if(before.t>1){assert.equal(costOf(S,v).t,before.t-1,id);assert.equal(v.lvOv,cards[v.id].lv-1,id);assert.ok(v.lvPerm,id);}
 }
 assert.deepEqual(costOf(S,m),originals[2]);assert.deepEqual(costOf(S,l),originals[3]);
 summonTarget(f,h);
}
for(const side of [0,1]){
 let f=fresh(side),{S,p,q,H,c}=f;
 const h=c('U00566'),no=c('L00007');p.hand=[no,h,null,null,null,null];
 const before=structuredClone(costOf(S,h)), u=H.summon(p,'U03166',0,{}),guard=H.summon(q,'U00089',0,{});u.base.ap=5;u.coin={};guard.base.hp=100;guard.base.dp=50;guard.coin={};
 strike(S,p,u,q,guard,'attack');assert.equal(h.lvOv,cards[h.id].lv-1);assert.equal(sum(costOf(S,h).a),sum(before.a)-1);assert.equal(costOf(S,h).t,before.t-1);summonTarget(f,h);
 f=fresh(side);({S,p,H,c}=f);const h2=c('U00089');p.hand=[h2,null,null,null,null,null];const r=H.summon(p,'U08206',0,{});
 const lv=cards[h2.id].lv;giveStatus(S,H,r,'켄드제압',3,'U08206',null);
 assert.equal(h2.lvOv,Math.max(2,lv-1));assert.ok(h2.lvPerm);summonTarget(f,h2);
}
// Full three-trigger status lifetime, including expiry and minimum level.
for(const side of [0,1]){
 const {S,p,H,c}=fresh(side);const h=c('U00089'),floor=c('U00001');p.hand=[h,floor,null,null,null,null];
 const r=H.summon(p,'U08206',0,{});const base=cards[h.id].lv;
 giveStatus(S,H,r,'켄드제압',3,'U08206',null);
 const observed=[h.lvOv??base];for(let j=0;j<4;j++){soulCost(S);observed.push(h.lvOv??base);}
 assert.deepEqual(observed,[1,2,3,3,3].map(n=>Math.max(2,base-n)));
 assert.ok((floor.lvOv??cards[floor.id].lv)>=Math.min(2,cards[floor.id].lv));
}
// A permanent discount taken during a temporary discount survives recovery,
// even when the card is summoned and its pre-discount upkeep had to decrease.
for(const side of [0,1]){
 const {S,p,H,c}=fresh(side),h=c('U00089'),d=cards[h.id];p.hand=[h,null,null,null,null,null];
 assert.ok(temporaryHandDiscount(h,d));assert.ok(permanentHandSoulChange(h,d));
 const active=h.lvOv;const saved=structuredClone(h.episodeBack.cost);
 p.hand[0]=null;const u=H.summon(p,h.id,0,{card:h});assert.equal(u.lv,active);
 soulCost(S);assert.equal(u.lv,d.lv-1);assert.deepEqual(costOf(S,h),saved);assert.ok(h.lvPerm);
 soulCost(S);assert.equal(u.lv,d.lv-1);assert.deepEqual(costOf(S,h),saved);
}
// Exercise the shared permanent path across all eligible DB definitions. Ensure
// payment, level, upkeep and definition/other instance isolation, including
// temporary-then-permanent overlaps for cards with room for both changes.
let total=0,mixed=0,skipped=0;
for(const [id,d] of Object.entries(cards)){
 if(!['U','I','M','E'].includes(d.t)||!d.cost||!Number.isInteger(d.lv))continue;
 const h={id,k:1},other={id,k:2},original=JSON.stringify(d);
 if(d.lv<=1||d.cost.t<=1){assert.equal(permanentHandSoulChange(h,d),false);skipped++;continue;}
 assert.ok(permanentHandSoulChange(h,d),id);assert.equal(h.lvOv,d.lv-1,id);assert.equal(h.costOv.t,d.cost.t-1,id);assert.ok(h.lvPerm,id);
 assert.equal(JSON.stringify(d),original,id);assert.deepEqual(other,{id,k:2},id);total++;
 if(d.t==='U')assert.ok(Math.max(0,(d.up||0)+(h.hup||0))<=Math.max(0,h.costOv.t-sum(h.costOv.a)),id);
 if(d.lv>2&&d.cost.t>2){
  const g={id,k:3};assert.ok(temporaryHandDiscount(g,d),id);
  assert.ok(permanentHandSoulChange(g,d),id);assert.equal(g.lvOv,d.lv-2,id);assert.equal(g.episodeBack.lv,d.lv-1,id);assert.equal(g.episodeBack.cost.t,d.cost.t-1,id);assert.equal(g.episodeBack.perm,true,id);mixed++;
 }
}
console.log('permanent effects: 17 sources, both sides; shared definition cases:',{total,mixed,skipped});

// Static coverage across the requested 720-card/907-row scope. A custom
// registration is a candidate path, not proof of the row's semantic behavior.
initCards(cards,effects);
const ops=new Set(['modify_level','modify_unit_soul','modify_upkeep','convert_soul']);
const scope=new Set();let rows=0,common=0,custom=0,unregistered=0;
for(const [id,rs] of Object.entries(effects))for(const r of rs)if(ops.has(r[3])){
 scope.add(id);rows++;if(supported(r,cards[id]?.t)===true)common++;
 else if(Object.hasOwn(CUSTOM,id))custom++;else unregistered++;
}
assert.equal(unregistered,0);
console.log('soul row route inventory',{cards:scope.size,rows,common,custom,unregistered});
