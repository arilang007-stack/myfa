import assert from 'node:assert/strict';
import fs from 'node:fs';
const css=fs.readFileSync(new URL('./duel.css',import.meta.url),'utf8');
const html=fs.readFileSync(new URL('./index.html',import.meta.url),'utf8');
const app=fs.readFileSync(new URL('./app.js',import.meta.url),'utf8');
const block=sel=>{const start=css.lastIndexOf(sel+'{');assert.ok(start>=0,sel);return css.slice(start+sel.length+1,css.indexOf('}',start));};
const mat=block('#battle[data-layout=b]::after');
assert.match(mat,/grid-area:4\/1\/5\/-1;inset:0;z-index:-1;pointer-events:none/);
assert.match(mat,/top\/100% 1px no-repeat/);
assert.match(mat,/radial-gradient\(ellipse at 50% 48%/);
const idle='#battle[data-layout=b] #mine>.hand>.card.empty[data-zone=hand]:not(.drop-valid):not(.drop-hover):not(.swap-selected):not(.can-act)';
const seat=block(idle),circle=block(idle+'::before'),corners=block(idle+'::after');
assert.match(seat,/border-style:solid/);
assert.doesNotMatch(seat,/(?:^|[;\s])(?:width|height|padding|margin|grid-area|gap|aspect-ratio|transform):/);
for(const deco of [mat,circle,corners]){assert.match(deco,/pointer-events:none/);assert.doesNotMatch(deco,/animation:/);}
assert.match(circle,/width:88%;aspect-ratio:1/);
assert.match(corners,/var\(--corner\) top left/);
assert.match(app,/P\.hand\.forEach\(\(c,j\)=>put\(h,cardTile\(\{p:i,zone:'hand',i:j\},c\)\)\)/);
assert.match(app,/p\.dataset\.zone=ref\.zone;p\.dataset\.index=ref\.i;p\.dataset\.player=ref\.p;/);
assert.match(html,/duel\.css\?v=20270103-brass-rim/);
console.log('PASS: B hand backdrop confined to row 4, empty-only static noninteractive ornaments, drag highlighting excluded, card geometry untouched (CSS/DOM contract)');

// Playable-card readiness must not paint over the printed card name or stats.
const common=fs.readFileSync(new URL('./style.css',import.meta.url),'utf8');
const readiness=[...common.matchAll(/#battle[^{}]*\.card\.can-act:not\(\.drop-valid\)[^{}]*\{([^{}]*)\}/g),...css.matchAll(/#battle[^{}]*\.card\.can-act:not\(\.drop-valid\)[^{}]*\{([^{}]*)\}/g)];
assert.ok(readiness.length>=8);
for(const [rule,body] of readiness){
 assert.match(rule,/:not\(\.drop-hover\):not\(\.swap-selected\)/);
 assert.doesNotMatch(body,/inset\s+0/,'no inner highlight over card text');
 assert.doesNotMatch(body,/(?:^|;)\s*(?:padding|margin|width|height|border-width)\s*:/,'no geometry change');
 if(rule.includes('::after'))assert.match(body,/content:none;box-shadow:none/);
 else assert.match(body,/box-shadow:0 0 0 1px #80ddc8,0 0 4px #39dbb45c/);
}
assert.match(common,/data-planning=true\]:not\(\[data-replaying\]\) #mine \.hand \.card:not\(\.empty\):not\(\.can-act\)[^{]*\{filter:brightness\(\.85\)/);
console.log('PASS: subtle external mint rim, no inset or altered card geometry; drag, replay and unplayable states preserved');
