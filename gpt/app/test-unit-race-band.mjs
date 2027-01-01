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
const clipBounds=body=>body.match(/clip-path:inset\(([\d.]+)% ([\d.]+)% ([\d.]+)% ([\d.]+)%/).slice(1).map(Number);
const modern=block('.framed-face .frame-skill');
const classic=block('.framed-face[data-frame=old] .frame-skill');
const coins=block('.framed-face .frame-coins');
for(const [style,panel,minTop] of [
  [modern,block('.framed-face[data-type=U] .frame-lower'),66.9],
  [classic,block('.framed-face[data-frame=old][data-type=U] .frame-lower'),68]
]){
  const top=percent(style,'top'),height=percent(style,'height'),clip=clipTop(panel),coinTop=percent(coins,'top');
  assert.ok(top>=minTop,'keep native race/affiliation strip visible');
  assert.equal(clip,top,'lower background must not obscure race/affiliation before skill strip');
  const [,right,,left]=clipBounds(panel);
  assert.equal(left,percent(style,'left'),'skill and body left edge exactly aligned');
  assert.equal(right,percent(style,'right'),'skill and body right edge exactly aligned');
  assert.ok(left>=7&&right>=17,'native card rail and icon not covered');
  assert.ok(top+height<=coinTop,'skill and coin rows must not overlap');
  for(const width of [70,100,160,200,440]){
    const cardHeight=width*1.42;
    assert.ok(cardHeight*height/100>width*.08,'leave height for fitted skill label');
  }
}
assert.equal(clipTop(block('.framed-face .frame-lower.effect-panel')),67,'non-unit effect panel unchanged');
for(const style of [modern,classic]){
  assert.match(style,/background:none/,'skill text must share the lower panel background');
  assert.doesNotMatch(style,/background-image|background-size|background-position/,'no pasted strip');
}
console.log('PASS: seamless native lower texture, no separate skill stripe');
console.log('PASS: classic and modern unit race band, skill bounds, coin separation, 10 card-size geometry cases (CSS contract only)');
