// Check full recorded action sequence against the current local engine and DB.
import fs from 'node:fs';
import assert from 'node:assert/strict';
import {newGame,actor,act} from '../../engine/game.js';
const source=process.argv[2];
if(!source)throw Error('usage: node gpt/app/check-replay.mjs path/to/replay.json');
const r=JSON.parse(fs.readFileSync(source,'utf8'));
assert.equal(r.schema,1);
const read=n=>JSON.parse(fs.readFileSync(new URL('../../engine/data/'+n+'.json',import.meta.url)));
const S=newGame({cards:read('cards'),effects:read('effects'),abilities:read('abilities'),decks:r.decks,seed:r.seed,options:r.options});
const canonical=x=>JSON.parse(JSON.stringify(x));
assert.deepEqual(canonical(S.log),r.opening,'opening events differ');
for(let i=0;i<r.actions.length;i++){
 const a=r.actions[i],before=S.log.length;assert.equal(actor(S),a.side,'actor at action '+(i+1));
 let fault=null;
 try{act(S,a.action);}catch(e){fault=e.message;}
 assert.equal(fault,a.error||null,'error at action '+(i+1));
 const actual=S.log.slice(before).filter(e=>!(e.skill==='신천지발견'&&e.e==='handFx'&&!a.events.some(v=>v.e==='handFx'&&v.skill===e.skill)));
 // field27 predates the presentation-only stolen-magic log event.
 const compatible=r.engineRevision==='20261227-field27'?actual.filter(e=>e.e!=='magicMoved'):actual;
 assert.deepEqual(canonical(compatible),a.events,'events at action '+(i+1));
 assert.deepEqual([S.turn,S.phase,S.winner],[a.after.turn,a.after.phase,a.after.winner],'phase at action '+(i+1));
 for(let p=0;p<2;p++){
  const got=S.players[p],expected=a.after.players[p];
  assert.deepEqual(canonical([got.life,got.lp,got.soul,got.deck.length,got.hand.map(c=>c?.id||null),got.field.map(u=>u?{id:u.card?.id,kind:u.kind,lv:u.lv,acted:u.acted}:null),got.grave.length]),
   canonical([expected.life,expected.lp,expected.soul,expected.deck,expected.hand,expected.field,expected.grave]),'state at action '+(i+1)+' player '+p);
 }
}
console.log({id:r.id,status:r.status,actions:r.actions.length,turn:S.turn,winner:S.winner,result:'matched'});
