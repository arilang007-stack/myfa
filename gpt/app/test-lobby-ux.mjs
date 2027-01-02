import assert from 'node:assert/strict';
import fs from 'node:fs';
import {deckAttribute,representativeCard,deckAttributes} from './lobby-deck-picker.js';
import {selectTestDecks} from './deck_pool.js';
const read=n=>JSON.parse(fs.readFileSync(new URL('../../engine/data/'+n+'.json',import.meta.url)));
const cards=read('cards'),decks=selectTestDecks(read('decks'),cards);
assert.equal(decks.length,53);
for(const d of decks){
  assert.ok(deckAttributes.includes(deckAttribute(d,cards)),d.name);
  const id=representativeCard(d,cards);
  assert.ok(d.cards.some(([c])=>c===id),d.name);assert.ok(cards[id]);
  if(d.cards.some(([id])=>cards[id].t==='U'))assert.equal(cards[id].t,'U');
}
assert.equal(deckAttribute({name:'무속성 노말덱',cards:[]},cards),'무속성');
assert.equal(deckAttribute({name:'[듀얼] 예시',cards:[]},cards),'듀얼');
assert.equal(deckAttribute({name:'내 덱',cards:[['U00001',2],['U00017',2]]},cards),'듀얼');
const html=fs.readFileSync(new URL('./index.html',import.meta.url),'utf8'),app=fs.readFileSync(new URL('./app.js',import.meta.url),'utf8'),css=fs.readFileSync(new URL('./style.css',import.meta.url),'utf8'),picker=fs.readFileSync(new URL('./lobby-deck-picker.js',import.meta.url),'utf8');
const records=html.match(/<dialog id="lobby-records"[\s\S]*?<\/dialog>/)[0];
const settings=html.match(/<dialog id="media-dialog"[\s\S]*?<\/dialog>/)[0];
assert.match(records,/id="records-list"/);assert.doesNotMatch(records,/id="archive-token"/);assert.match(settings,/id="archive-token"/);assert.doesNotMatch(settings,/class="archive-settings"[^>]*\bopen[ >]/);
assert.match(app,/available=planning\?appActions\(S\):\[\]/);
assert.match(css,/data-planning=true\]:not\(\[data-replaying\]\) #mine \.hand \.card:not\(\.empty\):not\(\.can-act\)[^{]*\{filter:brightness\(\.85\)/);
assert.match(app,/두 번 터치하거나 내 지형 영역으로 끌어 배치/);
assert.match(picker,/get\(target\)\.value=String\(d.no\)/);
assert.match(html,/id="deck-picker-search"/);assert.match(html,/id="deck-picker-filters"/);
console.log('PASS: all 53 decks have a real representative card and attribute; native selections preserved, token only under settings, legal-placement styling and terrain guidance');
