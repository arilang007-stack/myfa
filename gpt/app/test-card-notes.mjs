import assert from 'node:assert/strict';
import fs from 'node:fs';
import {cardNoteLines, stripHistoricalNotices} from './card_notes.js';
const cards=JSON.parse(fs.readFileSync(new URL('../../engine/data/cards.json',import.meta.url)));
const notes=JSON.parse(fs.readFileSync(new URL('./card_notes.json',import.meta.url)));
assert.equal(Object.keys(notes).length,10783);
for(const [id,entry] of Object.entries(notes)){
  assert.ok(cards[id],id);
  assert.equal(entry.length,3);
  assert.ok(entry.every(x=>typeof x==='string'));
  const lines=cardNoteLines(cards[id],entry);
  if(!lines.length)assert.ok(['M00714','M02683','M02854'].includes(id),id);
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
// Historical notices are hidden without changing imported DB or battle rules.
const assault=cardNoteLines(cards.M03465,notes.M03465).join('\n');
assert.doesNotMatch(assault,/2014-06-19|공지사항|죄송/);
assert.match(assault,/에르티마엘/);
assert.match(assault,/용의보주/);
assert.match(cardNoteLines(cards.M03273,notes.M03273).join('\n'),/아군 필드 유닛 1 이상 필요/);
assert.doesNotMatch(cardNoteLines(cards.M03273,notes.M03273).join('\n'),/카드 버그 공지|죄송/);
assert.match(cardNoteLines(cards.M01303,notes.M01303).join('\n'),/2007-08-01/);
assert.match(cardNoteLines(cards.U08187,notes.U08187).join('\n'),/미스트캐슬/);
assert.doesNotMatch(cardNoteLines(cards.U08187,notes.U08187).join('\n'),/고객센터|환급/);
assert.match(cardNoteLines(cards.I00994,notes.I00994).join('\n'),/LP 추가 기능은 적용되지 않습니다/);
assert.equal(stripHistoricalNotices('▶ 버그 종족 유닛의 AP+1.'),'▶ 버그 종족 유닛의 AP+1.');
assert.deepEqual(cardNoteLines({},['※ 홈페이지 이미지 오류가 이후 갱신될 예정입니다.','','']),[]);
console.log('PASS 10,780 card-note records, growth/item/affinity formatting and no invented empty notes');

const oldTerrain=Object.entries(notes).filter(([id,entry])=>cards[id]?.t==='L'&&entry[0]?.includes('더블클릭'));
assert.equal(oldTerrain.length,116);
for(const [id,entry] of oldTerrain){
 const text=cardNoteLines(cards[id],entry).join('\n');
 assert.doesNotMatch(text,/더블클릭|아이디 밑/);
 assert.match(text,/두 번 터치하거나 내 지형 영역으로 끌어 배치/);
 assert.match(text,/화면 상단의 내 정보/);
 assert.ok(entry[0].includes('더블클릭'),'original note untouched');
}
console.log('PASS: all 116 legacy terrain tutorial notes use current touch and HUD instructions');
