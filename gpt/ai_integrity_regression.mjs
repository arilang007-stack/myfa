// Four failing seeds from the 500-game AI comparison. Run with node gpt/ai_integrity_regression.mjs.
import fs from 'node:fs';
import assert from 'node:assert/strict';
import {newGame,actor,act,legalActions,hooks} from '../engine/game.js';
import {runEffects} from '../engine/effects.js';
import {chooseAction} from './ai_levels.js';
import {chooseAction as legacy} from './ai_v1.js';
import {assertState} from '../engine/test/state_audit.mjs';
const read=n=>JSON.parse(fs.readFileSync(new URL('../engine/data/'+n+'.json',import.meta.url)));
const cards=read('cards'),effects=read('effects'),abilities=read('abilities'),decks=read('decks');
const expand=no=>decks.find(d=>String(d.no)===no).cards.flatMap(([id,n])=>Array(n).fill(id));
const cases=[
  [38,1379019,['246','246'],0],
  [61,1379030,['14','331'],1],
  [406,1379203,['357','357'],0],
  [407,1379203,['357','357'],1],
];
for(const [game,seed,ids,candidate] of cases){
  const S=newGame({cards,effects,abilities,decks:ids.map(expand),seed,options:{frontInsert:true}});
  let prev='',steps=0;
  while(S.phase!=='over'&&S.turn<200){
    const p=actor(S),key=[S.turn,S.phase,p].join(':');
    if(key!==prev){prev=key;steps=0;}
    const a=steps++>=40?{t:'ready'}:(p===candidate?chooseAction:legacy)(S,{level:'normal'});
    assert.ok(legalActions(S).some(v=>JSON.stringify(v)===JSON.stringify(a)));
    act(S,a);assertState(S);
  }
  assert.equal(S.phase,'over');
  console.log('PASS',game,seed,ids.join('/'),S.turn,S.winner);
}
// Replacement must retire exactly one old terrain, not two copies.
for(const id of ['M00834','M03332']){
  const S=newGame({cards,effects,abilities,decks:[Array(40).fill('I00077'),Array(40).fill('I00077')],seed:1,options:{fixed:true}});
  for(const P of S.players){P.hand.fill(null);P.grave=[];P.back=[];P.field.fill(null);P.soul={t:99,a:{불:99,물:99,숲:99,암흑:99,빛:99,대지:99,금속:99}};}
  function summon(p,id){S.phase='atk';S.attacker=p;S.players[p].hand[0]={id,k:S.uid++};act(S,{t:'summon',h:0,slot:0});return S.players[p].field[0];}
  const P=S.players[0], land=id==='M00834'?'L00001':'L00093', future=id==='M00834'?'L00069':'L00174';
  S.players[0].back=[{id:land,k:S.uid++}];
  if(id==='M00834')summon(1,'U00002').kills=1;
  else{const d=Object.keys(cards).find(k=>cards[k].t==='U'&&cards[k].n==='도플갱어');assert.ok(d);summon(0,d);}
  const sourceCard={id,k:S.uid++};
  runEffects(S,hooks(S),id,0,['activated'],{src:id,sourceCard,mslot:4});
  assert.equal(P.back[0].id,future);
  assert.equal(P.grave.filter(c=>c.id===land).length,1);
  assertState(S);
  console.log('PASS',id,'one replaced terrain');
}
// Hand replacement retains the live slot's identity and retires the previous card once.
{
  const S=newGame({cards,effects,abilities,decks:[Array(40).fill('I00077'),Array(40).fill('I00077')],seed:2,options:{fixed:true}});
  for(const P of S.players){P.hand.fill(null);P.grave=[];P.field.fill(null);P.soul={t:99,a:{물:99}};}
  S.phase='atk';S.attacker=0;
  S.players[0].hand[0]={id:'U04103',k:S.uid++};act(S,{t:'summon',h:0,slot:0});
  const old=S.players.map(P=>P.hand[2]={id:'M01441',k:S.uid++});
  hooks(S).destroy(S.players[0],S.players[0].field[0],'battle');
  for(const [p,P] of S.players.entries()){
    assert.equal(P.hand[2].id,'I00828');
    assert.equal(P.hand[2].k,old[p].k);
    const retired=P.grave.filter(c=>c.id==='M01441');
    assert.equal(retired.length,1);
    assert.notEqual(retired[0].k,old[p].k);
  }
  assertState(S);console.log('PASS U04103 hand key and one retired card');
}
