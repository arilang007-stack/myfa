import assert from 'node:assert/strict';
import fs from 'node:fs';
const html=fs.readFileSync(new URL('./index.html',import.meta.url),'utf8');
class El{
 children=[];dataset={};style={setProperty(k,v){this[k]=v},removeProperty(k){delete this[k]}};
 append(...nodes){this.children.push(...nodes)}
 setAttribute(k,v){this[k]=v}
 querySelector(){return null}
 showModal(){this.open=true}
 close(){this.open=false}
}
const nodes=Object.fromEntries([...html.matchAll(/id="([^"]+)"/g)].map(m=>[m[1],new El()]));
globalThis.document={getElementById:id=>nodes[id],createElement:()=>new El()};
globalThis.window={};
globalThis.Option=class{constructor(title,id){this.value=id}};
const sounds=[];
globalThis.Audio=class{
 constructor(){sounds.push(this)}
 pause(){this.paused=true}
 async play(){this.paused=false}
};
globalThis.Image=class{set src(v){this.source=v;this.onload()}get src(){return this.source}};
let value='{"track":"../bad","scene":"bad","fx":250}';
globalThis.localStorage={getItem:()=>value,setItem:(k,v)=>value=v};
const el=k=>nodes['media-'+k],click=k=>el(k).onclick();
await import('./preferences.js');
const m=window.battleMedia;
m.start();assert.equal(sounds[0].paused,true);assert.equal(nodes.battle.dataset.scene,undefined);
m.open();assert.equal(el('choices').children.length,26);assert.equal(el('track').children.length,18);
assert.equal(el('fx').value,100);
el('choices').children[25].onclick();el('track').value='bgm-GamePlay1';el('track').onchange();
click('listen');assert.match(sounds[0].src,/bgm-GamePlay1.mp3$/);
el('music').value='25';el('music').oninput();assert.equal(sounds[0].volume,.25);
el('enable').checked=true;el('enable').onchange();click('apply');
assert.equal(nodes.battle.dataset.scene,'BG23');assert.match(nodes.battle.style['--scene'],/BG23\/000_800x600.webp/);
m.effect('coin');assert.match(sounds[1].src,/coin.mp3$/);
m.open();click('reset');click('close');assert.equal(sounds[0].paused,false);assert.equal(nodes.battle.dataset.scene,'BG23');
m.stop();assert.equal(sounds[0].paused,true);assert.equal(nodes.battle.dataset.scene,undefined);
await import('./preferences.js?restore');
const mod=window.battleMedia;mod.start();assert.equal(sounds[2].volume,.25);assert.equal(nodes.battle.dataset.scene,'BG23');
mod.open();el('track').value='random';el('track').onchange();el('choices').children[1].onclick();click('apply');mod.stop();mod.start();
assert.match(nodes.battle.dataset.scene,/^BG\d+$/);assert.match(sounds[2].src,/sound\/.+\.mp3$/);
mod.open();click('reset');click('apply');assert.equal(sounds[2].paused,true);assert.equal(nodes.battle.dataset.scene,undefined);
console.log('Media settings: defaults, preview, cancel, save, restore, random, effect and reset passed (mock DOM/audio).')
