// CSS contract + geometry calculation only; this is NOT a browser render test.
import assert from 'node:assert/strict';
import fs from 'node:fs';
const css=fs.readFileSync(new URL('./style.css',import.meta.url),'utf8');
const block=selector=>{
  const start=css.lastIndexOf(selector+'{');
  assert.ok(start>=0,selector);
  return css.slice(start+selector.length+1,css.indexOf('}',start));
};
const theme=block('#battle[data-layout=b]');
assert.match(theme,/--field-shift:clamp\(10px,2\.1vw,34px\)/);
assert.match(theme,/--field-edge:clamp\(4px,\.55vw,9px\)/);
assert.match(theme,/--item-peek:clamp\(2px,\.36vw,6px\)/);
assert.match(theme,/--item-top:clamp\(3px,\.58svh,6px\)/);
assert.match(block('#battle[data-layout=b] .side>.field'),/direction:ltr;\s*grid-template-columns:repeat\(5,minmax\(0,1fr\)\)/);
assert.match(block('#battle[data-layout=b] #enemy>.field'),/direction:ltr/);
for(let i=1;i<=5;i++){
  assert.match(block(`#battle[data-layout=b] #enemy>.field>.field-slot:nth-child(${i})`),new RegExp('grid-column:'+(6-i)));
}
const live=block('#battle[data-layout=b]:not([data-replaying]):not([data-card-size=compact]) .side>.field');
assert.match(live,/justify-self:left;margin-left:var\(--field-shift\)/);
assert.match(live,/width:min\(calc\(100% - var\(--field-shift\) - var\(--field-edge\)\),63\.6vw,90\.4svh\)/);
for(const mode of ['[data-card-size=compact]','[data-replaying]']){
  assert.match(block('#battle[data-layout=b]'+mode+' .side>.field'),/width:min\(calc\(100% - 2 \* var\(--field-shift\) - var\(--field-edge\)\)/);
}
assert.match(block('#battle[data-layout=b] .field-slot>.attached-item'),/clip-path:polygon\(0 0,100% 0,100% var\(--item-top\),var\(--item-peek\) var\(--item-top\),var\(--item-peek\) 100%,0 100%\)/);
const clamp=(min,n,max)=>Math.max(min,Math.min(n,max));
for(const [w,h] of [[640,390],[760,390],[640,480],[768,540],[840,630],[1224,924],[1536,1080],[2448,1848],[1920,1080]]){
  const middle=w*(1-.1816-.1342),shift=clamp(10,.021*w,34),edge=clamp(4,.0055*w,9),peek=clamp(2,.0036*w,6);
  for(const mode of ['large','compact','replay']){
    const gap=mode==='large'?clamp(3,.009*w,14):clamp(3,.0065*w,10);
    const width=mode==='large'?Math.min(middle-shift-edge,.636*w,.904*h):Math.min(middle-2*shift-edge,middle*(mode==='compact'?.92:.98),h*(mode==='compact'?.75:.53));
    const x=mode==='large'?shift:(middle-width)/2+shift;
    const track=(width-4*gap)/5;
    assert.ok(track>0&&gap>=peek&&x-peek>0&&middle-x-width>=edge/2-1e-8);
    const positions=Array.from({length:5},(_,i)=>x+i*(track+gap));
    assert.deepEqual(positions,positions.map((_,i)=>positions[4-i]).reverse());
  }
}
console.log('PASS: Fold B CSS contracts and 27 geometry cases (not browser rendering)');

assert.match(css,/--duel-card:min\(22vw,15svh,150px\)/);
assert.match(css,/@media\(max-height:500px\).*--duel-card:min\(22vw,14svh,140px\)/);
assert.match(css,/@media\(max-height:430px\).*--duel-card:min\(22vw,13svh,130px\)/);
for(const [w,h] of [[640,390],[760,390],[640,480],[768,540],[840,630],[1224,924],[1536,1080],[2448,1848],[1920,1080]]){
  const middle=w*(1-.1816-.1342),gap=Math.min(.05*w,.06*h);
  const scale=h<=430?.13:h<=500?.14:.15;
  const size=Math.min(.22*w,scale*h,scale*1000),before=Math.min(.2*w,.125*h,125);
  assert.ok(size>=before*(h<=430?1.039:h<=500?1.119:1.199),'central card must grow within safe short-viewport limits');
  const coinRail=Math.max(0,Math.min(.25*w,.34*h,(middle-2*size-gap)/2-4));
  assert.ok(2*size+gap+2*coinRail<=middle+1e-8,'coins remain inside middle column');
  const fieldGap=clamp(3,.0065*w,10),shift=clamp(10,.021*w,34),edge=clamp(4,.0055*w,9);
  const fieldWidth=Math.min(middle-2*shift-edge,.98*middle,.53*h);
  const fieldHeight=(fieldWidth-4*fieldGap)/5*1.42;
  const between=.59*h-2*fieldHeight-.02*h;
  const stageHeight=1.42*size+18+clamp(24,.032*h,32);
  assert.ok(stageHeight<=between+1,'central card and controls must fit between fields: '+w+'×'+h);
}
console.log('PASS: enlarged stage and coin rails within 9 Fold landscape geometries (not browser rendering)');

/* Both scores use one geometry; player/role labels sit on opposite outer edges.
   Test the layout contract and estimated camera exclusion (not actual device). */
assert.match(css,/\.player-summary\{\s*grid-row:1;display:grid;grid-template-columns:repeat\(5,minmax\(0,1fr\)\)/);
for(const [i,stat] of ['soul','lp','life','deck'].entries())assert.match(css,new RegExp('\\.metric\\[data-stat='+stat+'\\]\\{grid-column:'+(i+1)+';grid-row:1'));
assert.match(css,/\.player-summary \.side-head\{\s*grid-area:1\/1\/2\/2/);
assert.match(css,/\.player-summary \.metrics\{\s*grid-area:1\/2\/2\/6/);
assert.match(block('#battle[data-layout=b] .player-summary[data-summary-player="1"] .side-head'),/grid-area:1\/5\/2\/6;border-right:0;border-left:1px/);
assert.match(block('#battle[data-layout=b] .player-summary[data-summary-player="1"] .metrics'),/grid-area:1\/1\/2\/5/);
assert.doesNotMatch(css,/\[data-summary-player="1"\]\{padding-top:/);
assert.doesNotMatch(css,/\[data-summary-player="1"\] \.metric\[data-stat=life\]\{order:/);
for(const [w,h] of [[640,390],[760,390],[840,630],[1224,924],[1536,1080],[2448,1848],[1920,1080]]){
  const pitch=.42*w/5, label=Math.max(8,Math.min(.0118*w,.0195*h,20)),value=Math.max(13,Math.min(.0225*w,.033*h,36));
  const left=Array.from({length:5},(_,i)=>(i+.5)*pitch),right=left.map(x=>.58*w+x);
  for(let i=1;i<5;i++)assert.ok(Math.abs((left[i]-left[i-1])-(right[i]-right[i-1]))<1e-8);
  // From the user screenshot, the camera obscured the area near x=75.5%.
  // Approximate the camera region and two-line labels by conservative text boxes.
  const camera=.755*w, radius=.012*w;
  const lpRight=right[1]+Math.max(1.15*label,.7*value);
  const lifeLeft=right[2]-Math.max(1.45*label,.7*value);
  assert.ok(lpRight<camera-radius&&lifeLeft>camera+radius,'camera/text alignment '+w+'x'+h);
  assert.ok(label+value+Math.max(1,Math.min(.003*h,4))<=.066*h,'two-line stat height');
}
console.log('PASS: outer team labels, identical scoreboard order and camera-gap estimates across 7 geometries (not device rendering)');
