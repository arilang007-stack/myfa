import assert from 'node:assert/strict';
import fs from 'node:fs';
const css=fs.readFileSync(new URL('./style.css',import.meta.url),'utf8');
const html=fs.readFileSync(new URL('./index.html',import.meta.url),'utf8');
// Scrolling only changes the dynamic viewport. No layout or artwork
// dimension should depend on it, including the replay and inspectors.
assert.doesNotMatch(css,/\b\d+(?:\.\d+)?(?:dvh|vh)\b/);
assert.match(css,/text-size-adjust:100%/);
assert.match(css,/scrollbar-gutter:stable/);
const rowCap=(selector)=>{
 const i=css.indexOf(selector);assert.ok(i>=0,selector);
 const definition=css.slice(i,css.indexOf('}',i)+1);
 const match=definition.match(/width:min\(100%,(\d+(?:\.\d+)?)(svh|dvh|vh)\)/);
 assert.ok(match,definition);return {ratio:Number(match[1])/100,unit:match[2]};
};
const field=rowCap('#battle:not([data-replaying])[data-card-size="large"] .side .field{');
const hand=rowCap('#battle:not([data-replaying])[data-card-size="large"] #mine .hand{');
assert.deepEqual(field,{ratio:.90,unit:'svh'});assert.deepEqual(hand,{ratio:1.08,unit:'svh'});
const measure=(width,smallHeight,dynamicHeight,largeHeight)=>[field,hand].map(({ratio,unit})=>Math.min(width,ratio*({svh:smallHeight,dvh:dynamicHeight,vh:largeHeight}[unit])));
for(const [width,smallHeight,largeHeight] of [[920,600,666],[1024,720,800],[680,520,600]]){
 const stable=measure(width,smallHeight,smallHeight,largeHeight);
 // Numeric regression for a chrome-size change; small viewport stays constant.
 for(let dynamic=smallHeight;dynamic<=largeHeight;dynamic+=5){
   assert.deepEqual(measure(width,smallHeight,dynamic,largeHeight),stable);
 }
 assert.ok(measure(width,largeHeight,largeHeight,largeHeight).every((v,i)=>v>=stable[i]),'real viewport resize can grow cards up to board width');
}
assert.match(css,/#battle\[data-replaying\] \.side \.field\{width:min\(100%,54svh\)/);
assert.match(css,/#detail \.detail-zoom-trigger\{width:min\(100%,20\.4svh,200px\)/);
assert.match(css,/#card-zoom\{[^}]*max-height:94svh/);
assert.match(html,/style\.css\?v=\d{8}-[a-z0-9]+/);
assert.match(css,/#battle \.field-slot>\.enchant-trigger\{position:absolute;top:-8px;left:2px;[^}]*width:44px;height:44px/);
assert.match(css,/#battle \.enchant-emblem\{[^}]*min-width:16px;height:16px/);
assert.doesNotMatch(css,/content:attr\(data-slot-number\)/);
assert.match(css,/content:counter\(position,upper-roman\)/);
assert.match(css,/@keyframes enchant-slot-glow/);
assert.match(css,/@keyframes enchant-slot-sparkle/);
assert.match(css,/#battle \.field-slot\[data-enchant-count\]::before,\s*#battle \.field-slot\[data-enchant-count\]::after\{[^}]*pointer-events:none/);
assert.match(css,/#battle \.field-slot\[data-enchant-count\]::before\{[^}]*box-shadow:/);
assert.match(css,/#battle \.field-slot\[data-enchant-count\]::after\{[^}]*radial-gradient/);
assert.match(css,/@media\(prefers-reduced-motion:reduce\)\{#battle \.field-slot\[data-enchant-count\]::before,#battle \.field-slot\[data-enchant-count\]::after\{animation:none/);
assert.doesNotMatch(css,/data-enchant-layout/);
assert.doesNotMatch(css,/#battle\[data-card-size="large"\] \.enchant-(?:card|art|back)/);
assert.match(css,/#battle \.terrain-souls\{display:none\}/);
console.log('Stable viewport CSS: planning, replay, inspector, zoom, responsive width and height caps checked (numeric/static, not a browser test).');

for(const [dialog,body,close] of [['detail','detail-body','close-detail'],['card-zoom','card-zoom-body','close-card-zoom']]){
 const markup=html.match(new RegExp('<dialog id="'+dialog+'"[^>]*>([\\s\\S]*?)</dialog>'))?.[1];
 assert.ok(markup);
 assert.ok(markup.indexOf('id="'+body+'"')<markup.indexOf('id="'+close+'"'));
 assert.match(markup,new RegExp('class="card-dialog-footer"><button id="'+close+'" type="button" autofocus>닫기'));
}
assert.match(css,/#detail-actions button\[data-action\^="burn"\]\s*\{[^}]*grid-column:1\/-1;justify-self:end;[^}]*min-height:44px/);
assert.match(css,/\.card-dialog-footer button\{width:100%;min-height:44px/);
assert.match(css,/#battle\[data-layout=b\] \[data-summary-player="1"\]\{padding-top:clamp\(12px,3\.5svh,32px\)/);
assert.match(css,/#battle\[data-layout=b\] \[data-summary-player="1"\] \.metric\[data-stat=life\]\{order:-3\}/);
console.log('Card detail/zoom footer and B opponent LIFE safe-position rules checked (static, not a physical cutout test).');

assert.match(css,/#battle\[data-replaying\] #combat-replay \.replay-coins\{\s*width:min\(25vw,34svh\);display:flex;flex-wrap:nowrap/);
assert.match(css,/\.replay-coins \.coin-face\{[^}]*CoinS\/001_86x43\.webp/);
assert.match(css,/\.replay-coins \.coin-face\.heads\{background-position:right center/);
assert.match(css,/\.replay-coins \.coin-face\.tails\{background-position:left center/);
const app=fs.readFileSync(new URL('./app.js',import.meta.url),'utf8');
assert.match(app,/v\.f\.slice\(0,5\)\.forEach/);
console.log('Coin row: max five faces, existing coin asset and orientation checked (static).');
