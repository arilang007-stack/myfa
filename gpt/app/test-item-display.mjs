import assert from 'node:assert/strict';
import fs from 'node:fs';
import {itemEffectParts,cardEffectLabel} from './card_display.js';
const read=(path)=>fs.readFileSync(new URL(path,import.meta.url),'utf8');
const cards=JSON.parse(read('../../engine/data/cards.json'));
const texts=JSON.parse(read('./card_effect_text.json'));
const items=Object.entries(cards).filter(([,d])=>d.t==='I');
assert.equal(items.length,1751);
let formatted=0,without=0;
for(const [id] of items){
  const raw=texts[id]||'',parts=itemEffectParts(raw);
  if(!raw){without++;assert.deepEqual(parts,{stats:'',extra:''});continue;}
  const m=raw.match(/^\s*([=+\-−★▲▼＊*]?\d+)(?:\s*\/\s*|\s+)([=+\-−★▲▼＊*]?\d+)(?:\s*\/\s*|\s+)([=+\-−★▲▼＊*]?\d+)([\s\S]*)$/);
  assert.ok(m,id);assert.equal(parts.stats,m.slice(1,4).join(' / '),id);
  assert.equal(parts.extra,m[4].trim().replace(/^\.\s*/,''),id);
  assert.equal(cardEffectLabel('I',raw),[parts.stats,parts.extra].filter(Boolean).join(' '));
  formatted++;
}
assert.equal(formatted,1727);assert.equal(without,24);
assert.equal(cardEffectLabel('I',texts.I00655),'=0 / 0 / +2');
assert.equal(cardEffectLabel('I',texts.I00001),'=6 / 0 / -1 +15%');
assert.equal(cardEffectLabel('I',texts.I01382),'+1 / ＊1 / +3 헬피닉스');
assert.equal(cardEffectLabel('I','AP 1 증가'),'AP 1 증가');
assert.equal(cardEffectLabel('M','1 0 +2'),'1 0 +2');
// The display must not reuse the unit lower atlas for items, and both native
// geometries need their own bounded text region. CSS coordinates are checked
// here; physical screen/font and image appearance need browser verification.
const app=read('./app.js'),css=read('./style.css');
assert.match(app,/const printed=type!=='I'&&/);
assert.match(app,/else if\(d\.t==='I'\)\{\s*put\(face,itemEffectFace/);
assert.match(app,/cardEffectLabel\(d\.t,cardEffectText\[c\.id\]\)/);
assert.match(css,/\.framed-face\[data-type=I\] \.frame-item-effect\{\s*left:9\.3%;right:18\.2%;top:66\.55%;bottom:3\.6%/);
assert.match(css,/\.framed-face\[data-type=I\]\[data-native-frame=classic\] \.frame-item-effect\{\s*left:10\.9%;right:18\.4%;top:67\.9%;bottom:3\.7%/);
for(const [left,right,top,bottom] of [[9.3,18.2,66.55,3.6],[10.9,18.4,67.9,3.7]]){
  for(const width of [80,100,188,300]){
    const h=width*1.42,box={x:width*left/100,end:width*(1-right/100),y:h*top/100,bottom:h*(1-bottom/100)};
    assert.ok(box.x>=width*.09&&box.end<=width*.82&&box.y>=h*.66&&box.bottom<=h*.97);
  }
}
console.log('PASS all 1,751 item records: 1,727 ordered AP/DP/HP lines, 24 missing text unchanged; item-only native title and panel contract');
