import assert from 'node:assert/strict';
import fs from 'node:fs';
const css=fs.readFileSync(new URL('./style.css',import.meta.url),'utf8');
const block=selector=>{
  const start=css.lastIndexOf(selector+'{');
  assert.ok(start>=0,selector);
  return css.slice(start+selector.length+1,css.indexOf('}',start));
};
const percent=(body,property)=>Number(body.match(new RegExp('(?:^|[;\\s])'+property+':([\\d.]+)%'))?.[1]);
const clipTop=body=>Number(body.match(/clip-path:inset\(([\d.]+)%/)?.[1]);
const modern=block('.framed-face .frame-skill');
const classic=block('.framed-face[data-frame=old] .frame-skill');
const coins=block('.framed-face .frame-coins');
for(const [style,panel,minTop] of [
  [modern,block('.framed-face .frame-lower'),66.9],
  [classic,block('.framed-face[data-frame=old][data-type=U] .frame-lower'),68]
]){
  const top=percent(style,'top'),height=percent(style,'height'),clip=clipTop(panel),coinTop=percent(coins,'top');
  assert.ok(top>=minTop,'keep native race/affiliation strip visible');
  assert.equal(clip,top,'lower background must not obscure race/affiliation before skill strip');
  assert.ok(top+height<=coinTop,'skill and coin rows must not overlap');
  for(const width of [70,100,160,200,440]){
    const cardHeight=width*1.42;
    assert.ok(cardHeight*height/100>width*.08,'leave height for fitted skill label');
  }
}
assert.equal(clipTop(block('.framed-face .frame-lower.effect-panel')),67,'non-unit effect panel unchanged');
console.log('PASS: classic and modern unit race band, skill bounds, coin separation, 10 card-size geometry cases (CSS contract only)');
