import assert from 'node:assert/strict';
import fs from 'node:fs';
const read=p=>JSON.parse(fs.readFileSync(new URL(p,import.meta.url),'utf8'));
const words=read('./card_words.json'),cards=read('../../engine/data/cards.json'),manifest=read('./card_original_text/direct_review/manifest.json');
const expected=new Map();
for(const [id,r] of Object.entries(read('./card_original_text/verified_text.json'))){
  assert.equal(r.review_status,'manually_verified');
  expected.set(id,r.verified_original_text);
}
const dir=new URL('./card_original_text/direct_review/',import.meta.url);
for(const file of fs.readdirSync(dir).filter(n=>/^review_\d+\.json$/.test(n))){
  for(const [id,r] of Object.entries(read('./card_original_text/direct_review/'+file))){
    assert.ok(!expected.has(id),id);
    assert.ok(['verified','no_printed_lore'].includes(r.review_result),id);
    expected.set(id,r.review_result==='verified'?r.verified_original_text:null);
  }
}
// Credits are metadata, not original prose; old review records are preserved.
expected.set('U02889',expected.get('U02889').replace(/By-제마쭈니$/,''));
expected.set('U08564',expected.get('U08564').replace(/ BY-신짱님\.$/,''));
assert.deepEqual(Object.keys(words).sort(),Object.keys(cards).sort());
assert.equal(Object.keys(words).length,manifest.target);
for(const [id,text] of expected)assert.equal(words[id],text,id);
assert.equal(Object.values(words).filter(v=>v===null).length,497);
assert.equal(Object.values(words).filter(v=>typeof v==='string'&&v.trim()).length,14885);
assert.equal(words.M02674,'저도 여포님과 함께 있고 싶지만');
assert.match(words.I00408,/루쉔땅/);
assert.match(words.U02285,/^ape iuinwv!/);
assert.match(words.U02634,/ynivxy/);
assert.match(words.U02863,/Emily aims/);
assert.match(words.U03203,/ewe cwda!/);
console.log('PASS: all 15,382 original card IDs, 14,885 confirmed, 497 empty; exact source mapping and six user corrections');
