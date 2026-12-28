import fs from 'node:fs';
import assert from 'node:assert/strict';
import {newGame,act,legalActions} from '../../engine/game.js';
import {assertState} from '../../engine/test/state_audit.mjs';
import {chooseAction} from '../ai_levels.js';
import {selectTestDecks} from './deck_pool.js';
import {replayFrames} from './replay_frames.js';
import {appAIAction} from './placement.js';
const read=n=>JSON.parse(fs.readFileSync(new URL('../../engine/data/'+n+'.json',import.meta.url)));
const cards=read('cards'),effects=read('effects'),abilities=read('abilities'),decks=selectTestDecks(read('decks'),cards);
const expand=d=>d.cards.flatMap(([id,n])=>Array(n).fill(id));
const counts={};let steps=0,frames=0;
for(const [i,d] of decks.entries()){
 const S=newGame({cards,effects,abilities,decks:[expand(d),expand(decks[(i+17)%decks.length])],options:{frontInsert:true},seed:72000+i});
 let moves=0;
 while(S.phase!=='over'&&S.turn<200){
  const action=appAIAction(S,moves>=40?{t:'ready'}:chooseAction(S,{level:process.argv[2]||'easy',random:()=>.7}));
  assert.ok(legalActions(S).some(a=>['t','slot','to','k','h'].every(k=>a[k]===action[k])));
  const captureReplay=action.t==='ready'&&S.phase==='def';
  const events=act(S,action,{captureReplay});steps++;assertState(S);
  counts[action.t]=(counts[action.t]||0)+1;
  moves=action.t==='ready'?0:moves+1;
  if(!captureReplay)continue;
  const visual=replayFrames(events,cards);
  frames+=visual.length;
  for(const f of visual){
   assert.ok(f.board);
   for(const p of f.board){
    assert.ok(Number.isFinite(p.metrics.life));
    for(const u of p.field.filter(Boolean)){
     if(u.kind==='hidden')assert.ok(!u.id&&!u.key&&!u.view);
     if(u.kind==='U')assert.ok(u.view.stats.every(k=>Number.isFinite(k.value)));
    }
   }
   if(f.kind==='direct'){
    const e=events.find(e=>e.board===f.board&&e.e==='direct');
    assert.equal(f.fx.damage,-e.life);assert.equal(f.fx.target,e.p);
   }
  }
 }
 assert.equal(S.phase,'over','seed '+(72000+i));
}
console.log({games:decks.length,steps,frames,counts});
