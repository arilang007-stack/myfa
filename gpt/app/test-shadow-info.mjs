// Display-only regression, not a browser/engine execution test.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {describeShadows,shadowCostLabel,shadowAvailability} from './shadow_info.js';
const read=p=>JSON.parse(fs.readFileSync(new URL(p,import.meta.url),'utf8'));
const ab=read('../../engine/data/abilities.json'),notes=read('./card_notes.json'),effects=read('../../engine/data/effects.json');
const descriptions=id=>describeShadows(id,ab[id].sh,notes[id],effects[id]);
let count=0,sourceCounts={};
for(const [id,v] of Object.entries(ab)){
  if(!v.sh?.length)continue;
  const rows=descriptions(id);
  assert.equal(rows.length,v.sh.length,id);
  for(const row of rows){
    count++;sourceCounts[row.source]=(sourceCounts[row.source]||0)+1;
    assert.ok(row.title&&row.description,id);
    assert.notEqual(row.source,'missing',id);
    assert.doesNotMatch(row.description,/해당 유닛은.{0,60}(?:섀도우|새도우).{0,40}가지고 있습니다/);
  }
}
assert.ok(count>=932);
const war=descriptions('U07336');
assert.match(war[0].description,/장착 아이템을 삭제.*NCS로 영구 전환.*이번 턴/);
assert.match(war[1].description,/유닛·아이템.*1 영구 감소.*최소 1소울/);
assert.doesNotMatch(war[1].description,/장착 아이템을 삭제/);
assert.match(descriptions('U07732')[0].description,/방어무시.*방어이용/);
assert.match(descriptions('U08403')[0].description,/★0을 영구히 부여/);
assert.match(descriptions('U07457')[0].description,/동일 이름의 N랭크/);
assert.match(descriptions('U07457')[1].description,/기술봉쇄와 환상압도/);
assert.match(descriptions('U08611')[0].description,/자신 파괴시/);
assert.equal(shadowCostLabel({t:1,a:{}}),'소울 1 소모');
assert.equal(shadowCostLabel({t:2,a:{}}),'소울 2 소모');
assert.equal(shadowCostLabel({t:3,a:{불:2}}),'소울 3 소모 (불 2 포함)');
assert.equal(shadowCostLabel({t:0,a:{}}),'소울 소모 없음');
assert.equal(shadowCostLabel(null),'소울 비용 미확정');
const ctx={action:null,open:true,cost:{t:2,a:{}},sh:{c:{b:0,o:2}},u:{},k:0,soul:{t:1,a:{}},ready:true,payable:false,busy:false,failed:false};
assert.equal(shadowAvailability(ctx),'소울 1 부족');
assert.equal(shadowAvailability({...ctx,action:{t:'shadow'}}),'사용 가능');
assert.equal(shadowAvailability({...ctx,ready:false}),'내 준비 단계에 사용');
assert.equal(shadowAvailability({...ctx,u:{noAbility:true},open:false}),'능력 제거됨');
assert.equal(shadowAvailability({...ctx,sh:{...ctx.sh,nr:true},u:{shUse:{0:1}},open:false}),'이번 턴 사용함');
assert.equal(shadowAvailability({...ctx,cost:{t:2,a:{빛:2}},soul:{t:3,a:{빛:1}}}),'빛 소울 1 부족');
assert.equal(shadowAvailability({...ctx,cost:{t:3,a:{빛:2}},soul:{t:1,a:{빛:0}}}),'소울 2 부족 · 빛 소울 2 부족');
assert.equal(shadowAvailability({...ctx,payable:true}),'사용 불가');
assert.equal(shadowAvailability({...ctx,busy:true}),'처리 중');
assert.equal(shadowAvailability({...ctx,cost:null}),'비용 미확정');
assert.equal(describeShadows('test',[{kind:'오라',n:'없는효과',rows:[]}],null,[])[0].source,'missing');
const app=fs.readFileSync(new URL('./app.js',import.meta.url),'utf8');
assert.match(app,/shadowCost\(S,u,k\)/);
assert.match(app,/payable:canPay\(player,cost\)/);
assert.match(app,/describeShadows\(u.card.id,all,cardNotes\[u.card.id\],S.effects\[u.card.id\]\)/);
assert.doesNotMatch(app,/notes\.find\(line=>line\.includes\(sh\.n\)\)/);
console.log('PASS: '+count+' DB shadow descriptions, '+JSON.stringify(sourceCounts)+', cost/availability cases; browser not tested');
