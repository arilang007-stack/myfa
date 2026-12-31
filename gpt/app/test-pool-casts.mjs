// One controlled battlefield per test-deck spell. Smoke test, not an oracle for the card text.
import fs from 'node:fs';
import assert from 'node:assert/strict';
import {newGame,act,hooks,legalActions} from '../../engine/game.js';
import {assertState} from '../../engine/test/state_audit.mjs';
import {selectTestDecks} from './deck_pool.js';
import {replayFrames} from './replay_frames.js';
const read=n=>JSON.parse(fs.readFileSync(new URL('../../engine/data/'+n+'.json',import.meta.url)));
const cards=read('cards'),effects=read('effects'),abilities=read('abilities');
const all=process.argv.includes('--all');
const pool=all?new Set(Object.keys(cards)):new Set(selectTestDecks(read('decks'),cards).flatMap(d=>d.cards.map(([id])=>id)));
const totals={M:0,E:0},errors=[],pending=[];
for(const id of pool){
 const d=cards[id];if(!['M','E'].includes(d.t))continue;
 try{
  const S=newGame({cards,effects,abilities,decks:[0,1].map(()=>Array(50).fill('L00007')),options:{frontInsert:true},seed:33});
  S.attacker=d.tm==='방어'?1:0;S.phase=S.attacker?'def':'atk';
  const c=id=>({id,k:S.uid++});
  for(const P of S.players){
    P.soul={a:Object.fromEntries(['물','불','숲','대지','금속','빛','암흑'].map(at=>[at,50])),t:50};
    P.hand=[c('U00019'),c('U00020'),c('M03705'),null,null,null];
    hooks(S).summon(P,'U00089',0,{});
  }
  S.players[0].hand[3]=c(id);
  const a=legalActions(S).find(a=>a.h===3&&['magic','enchant'].includes(a.t));
  assert.ok(a);act(S,a);
  if(S.phase==='atk')act(S,{t:'ready'});
  const events=act(S,{t:'ready'},{captureReplay:true});assertState(S);
  const frames=replayFrames(events,cards);
  const kind=d.t==='M'?'magic':'enchant';
  const casts=events.filter(e=>e.e===kind&&e.id===id);
  if(!casts.length && d.t==='E' && S.phase==='atk'){
    act(S,{t:'ready'});
    const next=act(S,{t:'ready'},{captureReplay:true});assertState(S);
    casts.push(...next.filter(e=>e.e===kind&&e.id===id));
    frames.push(...replayFrames(next,cards));
  }
  if(!casts.length){pending.push(id);continue;}
  assert.equal(frames.filter(f=>f.kind===kind&&f.cards[0].id===id).length,casts.length);
  totals[d.t]++;
 }catch(e){errors.push([id,e.message.slice(0,130)]);}
}
if(all)fs.writeFileSync(new URL("./audit-casts.json",import.meta.url),JSON.stringify({totals,errors,pending},null,2)+"\n");
console.log({totals,pending,errors});assert.deepEqual(errors,[]);assert.deepEqual(pending,[]);
