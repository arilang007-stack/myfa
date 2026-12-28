// Exercise the remaining card types against the actual placement and display paths.
import fs from 'node:fs';
import assert from 'node:assert/strict';
import {newGame,act,hooks,legalActions,canEquip,publicUnitDisplay} from '../../engine/game.js';
import {assertState} from '../../engine/test/state_audit.mjs';
import {selectTestDecks} from './deck_pool.js';
import {dropAction} from './drag.js';
const read=n=>JSON.parse(fs.readFileSync(new URL('../../engine/data/'+n+'.json',import.meta.url)));
const cards=read('cards'),effects=read('effects'),abilities=read('abilities');
const all=process.argv.includes('--all');
const pool=all?new Set(Object.keys(cards)):new Set(selectTestDecks(read('decks'),cards).flatMap(d=>d.cards.map(([id])=>id)));
const totals={L:0,U:0,I:0},errors=[];
for(const id of pool){
 const d=cards[id];if(!Object.hasOwn(totals,d.t))continue;
 try{
  const S=newGame({cards,effects,abilities,decks:[0,1].map(()=>Array(50).fill('L00007')),options:{frontInsert:true},seed:34});
  S.attacker=0;S.phase='atk';const P=S.players[0];
  P.soul={a:Object.fromEntries(['물','불','숲','대지','금속','빛','암흑'].map(at=>[at,50])),t:50};P.lp=50;
  const card={id,k:S.uid++};P.hand[0]=card;
  if(d.t==='I'){
   const target=[...pool].find(k=>cards[k].t==='U'&&canEquip(cards[k],d));
   hooks(S).summon(P,target,0,{});
  }
  const a=dropAction(legalActions(S),{zone:'hand',p:0,i:0},{zone:d.t==='L'?'back':'field',p:0,i:0});
  assert.ok(a);act(S,a);assertState(S);
  assert.ok(!P.hand.includes(card));
  const u=P.field[0];
  if(['I00741','I01241','I01516'].includes(id)){
    assert.ok(!u && P.grave.includes(card) && S.log.some(e=>e.e==='itemGone'&&e.id===id));
    assert.ok(S.log.some(e=>e.e==='destroy'&&e.why==='effect'));
    totals.I++;continue;
  }
  if(id==='U04479'){
    assert.ok(S.players[1].field.some(v=>v?.card===card));
    totals.U++;continue;
  }
  if(/^U050(2[789]|3[0-3])$/.test(id)){
    assert.ok(!u && (id==='U05027' ? !P.grave.includes(card) : P.grave.includes(card)));
    assert.ok(S.log.some(e=>e.e==='statusFire'&&e.name==='새크리파이스'));
    assert.ok(S.log.some(e=>e.e==='destroy'&&e.id===id&&e.why==='status'));
    totals.U++;continue;
  }
  if(d.t==='L')assert.ok(P.back.includes(card));
  else{
    if(/^U0745[1-7]$/.test(id)){
      assert.equal(u.card.id,'U0'+(Number(id.slice(1))-7));
      assert.ok(S.log.some(e=>e.e==='transform'&&e.id===u.card.id));
    }else assert.equal(d.t==='I'?u.item:u.card,card);
    const view=publicUnitDisplay(u,S);
    assert.ok(view.stats.every(s=>Number.isFinite(s.value)));
    if(d.t==='I')assert.ok(view.skills.attack&&view.skills.defense);
  }
  totals[d.t]++;
 }catch(e){errors.push([id,e.message.slice(0,120)]);}
}
if(all)fs.writeFileSync(new URL("./audit-placement.json",import.meta.url),JSON.stringify({totals,errors},null,2)+"\n");
console.log({totals,errors});assert.deepEqual(errors,[]);
