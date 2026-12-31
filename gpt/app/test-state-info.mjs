import assert from 'node:assert/strict';
import {describeState,statePopupPosition} from './state_info.js?v=20261231-statewords101';
const u={st:[{name:'중급중독',left:2}]};
const d=describeState({},u,{name:'중급중독',left:2});
assert.equal(d.duration,'남은 2턴');assert.equal(d.details[0].effect,'체력 3 감소');assert.equal(d.verified,true);
u.st[0].left=0;assert.equal(describeState({},u,{name:'중급중독',left:null}).duration,'이번 턴까지');
u.st[0].left=Infinity;assert.equal(describeState({},u,{name:'중급중독',left:null}).duration,'지속');
assert.equal(describeState({},u,{name:'검증없는상태',left:1}).verified,false);
const S={effects:{M00001:[['on_magic','','enemy','apply_status','status=중급중독','n_turns:2','X1'],['on_status_start','','self','modify_stats','hp=-5','n_turns:1','X1']]}};
u.st[0]={name:'중급중독',left:1,src:'M00001',eid:'X1'};
assert.match(describeState(S,u,{name:'중급중독',left:1}).details[0].effect,/체력 5 감소/);
for(const x of [0,200,850,1000])for(const y of [0,350,690]){
 const pos=statePopupPosition({left:x,right:x+100},{top:y,height:20},330,150,1200,720);
 assert.ok(pos.x>=9&&pos.x+330<=1191&&pos.y>=9&&pos.y+150<=711);
}
assert.equal(statePopupPosition({left:900,right:1050},{top:300,height:20},330,150,1200,720).side,'left');
console.log('State info: actual duration, common/DB text, unknown fallback, card-edge position and bounds passed.');

// Real DB forms reported on the Fold and further operation families.
const {formatStatusRow}=await import('./state_info.js?v=20261231-statewords101');
const rows=[
 ['on_status_start','만석기원 상태 적용시, 아군 백필드에 소원의달 존재','own_player','generate_soul','type=무소울;count=+1;when=next_turn','instant'],
 ['on_status_start','인커리지 상태','self','modify_stats','ap=+(적군·아군 필드 유닛 수 차이);hp=+(적군·아군 필드 유닛 수 차이)','n_turns:4'],
 ['on_status_end','각성 상태 해제','self','modify_stats','ap=+(ceil(자신 유지비 수/2));hp=+(ceil(자신 유지비 수/2))','permanent'],
 ['on_status_end','status=고갈; 아이템 미착용','self','destroy','','instant'],
 ['on_status_start','','self','modify_coin','coin=+1;filter=-코인','n_turns:2'],
 ['on_status_end','','ally_empty_slot','create_card','card=청개구리;to=ally_field_back','instant']
];
assert.equal(formatStatusRow(rows[0],'만석기원').effect,'다음 턴 무소울 1 추가 획득');
assert.match(formatStatusRow(rows[0],'만석기원').condition,/조건: 아군 백필드에 소원의달 존재/);
assert.equal(formatStatusRow(rows[1],'인커리지').effect,'양측 필드 유닛 수의 차이만큼 공격력·체력 증가');
assert.match(formatStatusRow(rows[1],'인커리지').condition,/예: 3대 1이면 공격력 \+2, 체력 \+2/);
assert.match(formatStatusRow(rows[2],'각성').effect,/유지비 수의 절반\(올림\)만큼 공격력·체력 증가/);
assert.equal(formatStatusRow(rows[3],'고갈').complete,true);
for(const row of rows){const v=formatStatusRow(row);assert.doesNotMatch(v.effect+' '+v.condition,/\b[a-z]+(?:_[a-z0-9]+)+\b|\b[a-z]+\s*=/i);}
const unrecognized=formatStatusRow(['on_status_start','mystery_condition=true','unknown_target','unknown_operation','unknown_key=foo','instant']);
assert.equal(unrecognized.complete,false);
assert.doesNotMatch(unrecognized.effect+' '+unrecognized.condition,/unknown_|mystery_/);
assert.match(unrecognized.effect,/상세 설명/);
console.log('State terms: natural numeric/dynamic stats, soul generation, conditions, unknown fallback passed.');

// Optional full DB formatting sweep (does not execute or modify the engine).
if(process.argv.includes('--all')){
  const {readFileSync}=await import('node:fs');
  const db=JSON.parse(readFileSync(new URL('../../engine/data/effects.json',import.meta.url),'utf8'));
  const rows=Object.values(db).flat().filter(r=>['on_status_start','on_status_end'].includes(r[0]));
  let partial=0;
  for(const r of rows){
    const v=formatStatusRow(r);
    assert.doesNotMatch(v.effect+' '+v.condition,/\b[a-z]+(?:_[a-z0-9]+)+\b|\b[a-z]+\s*=/i,JSON.stringify(r));
    if(!v.complete)partial++;
  }
  console.log('DB state description rows:',rows.length,'partial descriptions:',partial,'raw internal tokens: 0');
}
