import assert from 'node:assert/strict';
import fs from 'node:fs';
import {cardNoteLines} from './card_notes.js';
const cards=JSON.parse(fs.readFileSync(new URL('../../engine/data/cards.json',import.meta.url)));
const notes=JSON.parse(fs.readFileSync(new URL('./card_notes.json',import.meta.url)));
assert.equal(Object.keys(notes).length,10780);
for(const [id,entry] of Object.entries(notes)){
  assert.ok(cards[id],id);
  assert.equal(entry.length,3);
  assert.ok(entry.every(x=>typeof x==='string'));
  assert.ok(cardNoteLines(cards[id],entry).length>0);
}
const trainee=cardNoteLines(cards.U05777,notes.U05777);
assert.deepEqual(trainee,[
  '용맹공격 : 자신보다 높거나 같은 레벨을 공격시 자신의 AP+1.',
  '▶ 성장 유닛 : 3턴 째 정해진 아이템 장착.',
  '▶ 장착아이템 : 병사부츠 : ●, 장비, 0/ +1/ +1, -5%.',
  '▶ 핸드에서 필드로 카드를 소환할때, 성장상태가 바로 적용됩니다.',
  '▶ 상성효과',
  '초보여전사 → 커리안 : AP+2, HP+2',
  '커리안 → 초보여전사 : HP+1, AC-1'
]);
assert.deepEqual(cardNoteLines(cards.U02876,notes.U02876),trainee.slice(4));
assert.ok(cardNoteLines(cards.U06613,notes.U06613).includes('▶ 성장 유닛 : 4턴째 정해진 아이템 장착.'));
assert.deepEqual(cardNoteLines(cards.U00581,notes.U00581),[]);
assert.deepEqual(cardNoteLines({sk:'일반공격'},['정확한 값 1.5. 아군 → 적군 : AP/DP/HP+3','','']),['정확한 값 1.5. 아군 → 적군 : AP+3, DP+3, HP+3']);
for(const id of ['L00092','L00121']){
 const text=cardNoteLines(cards[id],notes[id]).join(' ');
 assert.match(text,/무지개1\(7속성 각각 1\)/);
 assert.doesNotMatch(text,/금속\+/);
}
console.log('PASS 10,780 card-note records, growth/item/affinity formatting and no invented empty notes');
