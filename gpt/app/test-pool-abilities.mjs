import fs from 'node:fs';
import assert from 'node:assert/strict';
import {newGame,act,hooks,legalActions} from '../../engine/game.js';
import {heroPoint,shadowReady} from '../../engine/effects.js';
import {assertState} from '../../engine/test/state_audit.mjs';
import {selectTestDecks} from './deck_pool.js';
const read=n=>JSON.parse(fs.readFileSync(new URL('../../engine/data/'+n+'.json',import.meta.url)));
const cards=read('cards'),effects=read('effects'),abilities=read('abilities');
const all=process.argv.includes('--all');
const pool=all?new Set(Object.keys(cards)):new Set(selectTestDecks(read('decks'),cards).flatMap(d=>d.cards.map(([id])=>id)));
const errors=[],heroes=new Set(['워터소울']);let shadows=0,used=0;
function fresh(){
 const S=newGame({cards,effects,abilities,decks:[0,1].map(()=>Array(50).fill('L00007')),options:{frontInsert:true},seed:38});
 S.attacker=0;S.phase='atk';
 for(const P of S.players)P.soul={a:Object.fromEntries(['물','불','숲','대지','금속','빛','암흑'].map(at=>[at,50])),t:50};
 hooks(S).summon(S.players[1],'U00089',0,{});
 return S;
}
const initialized=fresh().ab;
for(const id of pool){
 const ab=initialized[id];if(ab?.hero?.n)heroes.add(ab.hero.n);
 for(const [k,sh] of (ab?.sh||[]).entries()){
  try{
   const S=fresh();hooks(S).summon(S.players[0],id,0,{});
   assert.ok(shadowReady(S,id,k));
   const a=legalActions(S).find(a=>a.t==='shadow'&&a.k===k&&a.slot===0);
   assert.ok(a);const events=act(S,a);assert.ok(events.some(e=>e.e==='shadow'&&e.id===id&&e.k===k));
   assertState(S);shadows++;
  }catch(e){errors.push([id,k,sh.n,e.message.slice(0,100)]);}
 }
}
for(const n of heroes){
 try{
  const S=fresh(),P=S.players[0];heroPoint(S,hooks(S),0,'hero='+n+';count=+99');
  const a=legalActions(S).find(a=>a.t==='hero');assert.ok(a);
  const events=act(S,a);assert.ok(events.some(e=>e.e==='hero'&&e.name===n));assert.equal(P.hero[0].c,0);
  assertState(S);used++;
 }catch(e){errors.push([n,e.message.slice(0,100)]);}
}
if(all)fs.writeFileSync(new URL("./audit-abilities.json",import.meta.url),JSON.stringify({shadows,heroes:used,errors},null,2)+"\n");
console.log({shadows,heroes:used,errors});assert.deepEqual(errors,[]);
