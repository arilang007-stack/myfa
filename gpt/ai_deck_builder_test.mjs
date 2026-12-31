import assert from 'node:assert/strict';
import fs from 'node:fs';
import {createBuilder,PROFILES,validateDeck,expand} from './ai_deck_builder.mjs';
const read=n=>JSON.parse(fs.readFileSync(new URL('../engine/data/'+n+'.json',import.meta.url)));
const cards=read('cards'),effects=read('effects'),decks=read('decks'),saved=JSON.stringify(decks);
const b=createBuilder(cards,effects,decks),registered=new Set(decks.flatMap(d=>d.cards.map(x=>x[0])));
for(const [i,p] of PROFILES.entries()){
 const seed=20261227+i*31;
 const d=b.build(p,seed),r=b.build(p,seed),m=b.mutate(d,p,seed+500);
 assert.deepEqual(d,r);
 assert.ok(expand(d).every(id=>registered.has(id)));
 assert.notDeepEqual(d.cards,m.cards);
 for(const v of [d,m])assert.equal(validateDeck(v,cards,p).size,50);
 const invalid=structuredClone(d);invalid.cards[0][1]=99;
 assert.throws(()=>validateDeck(invalid,cards,p));
}
assert.equal(JSON.stringify(decks),saved);
const p={key:'custom',kind:'aff',tag:'사막왕국',attrs:['대지']};
const full=createBuilder(cards,effects,decks,{poolMode:'all'}).build(p,20261227);
assert.equal(validateDeck(full,cards,p).size,50);
assert.ok(expand(full).some(id=>!registered.has(id)));
console.log('PASS 9 profiles, deterministic seed, mutation, card limits, untouched baseline decks, full DB custom affiliation');
