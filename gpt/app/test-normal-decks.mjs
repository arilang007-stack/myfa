import assert from 'node:assert/strict';
import fs from 'node:fs';
import {newGame} from '../../engine/game.js';
import {playTurn} from '../../engine/ai.js';
import {assertState} from '../../engine/test/state_audit.mjs';
import {deckNos,selectTestDecks} from './deck_pool.js';
const read=n=>JSON.parse(fs.readFileSync(new URL('../../engine/data/'+n+'.json',import.meta.url)));
const cards=read('cards'),effects=read('effects'),abilities=read('abilities'),decks=read('decks');
const pool=selectTestDecks(decks,cards),normal=pool.filter(d=>d.rule==='노말');
assert.equal(pool.length,52);assert.equal(deckNos.length,30);
assert.equal(normal.length,22);assert.equal(new Set(pool.map(d=>d.no)).size,52);
for(const d of pool){assert.equal(d.cards.reduce((n,[id,v])=>n+v,0),50);for(const [id,n] of d.cards){assert.ok(cards[id]);assert.ok(Number.isInteger(n)&&n>0);}}
let games=0,checks=0;
for(let i=0;i<normal.length;i+=2){
 const pair=[normal[i],normal[i+1]],S=newGame({cards,effects,abilities,decks:pair.map(d=>d.cards.flatMap(([id,n])=>Array(n).fill(id))),seed:2700+i,options:{frontInsert:true}});
 while(S.phase!=='over'&&S.turn<200)playTurn(S,{burnUnsupported:true,afterAction:s=>{assertState(s);checks++;}});
 assert.equal(S.phase,'over','game did not end: '+pair.map(d=>d.no));games++;
}
console.log({pool:pool.length,normal:normal.length,games,checks,errors:0});
