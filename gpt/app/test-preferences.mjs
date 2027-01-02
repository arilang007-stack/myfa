import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import {LOBBIES,validLobbyPreference,lobbyPoster} from './lobby-scenes.js';
import {frameSound,actionSound,ownDrawCount,DRAW_CUE_START,DRAW_CUE_INTERVAL} from './battle_audio.js';
const read=name=>fs.readFileSync(new URL(name,import.meta.url),'utf8');
const html=read('index.html'),source=read('preferences.js').replace(/^import .*$/gm,'');
class El{
 children=[];dataset={};style={setProperty(k,v){this[k]=v},removeProperty(k){delete this[k]}};
 append(...nodes){this.children.push(...nodes)}
 prepend(...nodes){this.children.unshift(...nodes)}
 setAttribute(k,v){this[k]=v}
 querySelector(){return null}
 showModal(){this.open=true}
 close(){this.open=false}
}
function init(raw,rand=.01){
 const nodes=Object.fromEntries([...html.matchAll(/id="([^"]+)"/g)].map(m=>[m[1],new El()]));
 const sounds=[],handlers={},window={},timers=new Map();let value=JSON.stringify(raw),now=500,timerId=0;
 const schedule=(fn,delay)=>{const id=++timerId;timers.set(id,{fn,at:now+delay});return id};
 const flush=()=>{for(const [id,t] of [...timers].sort((a,b)=>a[1].at-b[1].at)){if(timers.delete(id)){now=t.at;t.fn()}}};
 class Audio{
  constructor(){sounds.push(this);this.paused=true;this.listeners={};this.loads=0;this.plays=0;this.playedAt=[]}
  set src(v){this.path=v;this.loads++}
  get src(){return this.path}
  pause(){this.paused=true}
  async play(){this.paused=false;this.plays++;this.playedAt.push(now)}
  addEventListener(k,fn){this.listeners[k]=fn}
  end(){this.paused=true;this.listeners.ended()}
 }
 class Image{set src(v){this.source=v;this.onload()}get src(){return this.source}}
 const sandbox={window,document:{getElementById:id=>nodes[id],createElement:()=>new El(),addEventListener:(k,f)=>handlers[k]=f},Option:class{constructor(title,id){this.value=id}},Audio,Image,localStorage:{getItem:()=>value,setItem:(k,v)=>value=v},Math:Object.assign(Object.create(Math),{random:()=>rand}),performance:{now:()=>now},loadCardFx:async()=>({}),frameSound,actionSound,ownDrawCount,DRAW_CUE_START,DRAW_CUE_INTERVAL,setTimeout:schedule,clearTimeout:id=>timers.delete(id),LOBBIES,validLobbyPreference,lobbyPoster};
 vm.runInNewContext(source,sandbox);
 const el=k=>nodes['media-'+k],click=k=>el(k).onclick();
 return {m:window.battleMedia,window,nodes,el,click,audio:sounds[0],sounds,flush,firstClick:()=>handlers.click({target:{closest:()=>null}}),saved:()=>JSON.parse(value)};
}
const lobby=['bgm-3rdLobby','bgm-NewLobby','bgm-lobby','bgm-NewLogin','bgm-tutorialquest','carol','carol2'];
const battle=['bgm-3rdBattle','bgm-GamePlay1','bgm-GamePlay2','bgm-battle','bgm-login','bgm-ready','crystal_mana_charge'];
const id=a=>a.src.split('/').at(-1).replace('.mp3','');
for(let i=0;i<98;i++){
 const x=init({track:'random'},(i+.25)/98);
 assert.equal(x.audio.paused,true);
 x.firstClick();assert.ok(lobby.includes(id(x.audio)));assert.equal(x.audio.loop,true);
 x.m.start();assert.ok(battle.includes(id(x.audio)));
 const chosen=x.audio.src,loads=x.audio.loads;
 x.m.open();x.click('close');assert.equal(x.audio.src,chosen);assert.equal(x.audio.loads,loads);
 x.m.finish();assert.equal(id(x.audio),'bgm-result');assert.equal(x.audio.loop,false);
 const plays=x.audio.plays;x.m.finish();assert.equal(x.audio.plays,plays);
 x.audio.end();assert.equal(x.audio.paused,true);x.m.open();x.click('close');assert.equal(x.audio.plays,plays);
 x.m.stop();assert.ok(lobby.includes(id(x.audio)));assert.equal(x.audio.loop,true);
}
const x=init({track:'bgm-NewLogin',scene:'bad',fx:250});x.m.start();
assert.ok(battle.includes(id(x.audio)));
x.m.open();assert.equal(x.el('track').children.length,9);assert.equal(x.el('fx').value,100);
x.el('choices').children.find(b=>b.dataset.scene==='aurora').onclick();x.el('portrait').value='BG23';x.el('portrait').onchange();
x.el('track').value='bgm-GamePlay1';x.el('track').onchange();x.click('listen');assert.equal(id(x.audio),'bgm-GamePlay1');
x.el('music').value='25';x.el('music').oninput();assert.equal(x.audio.volume,.25);
x.el('enable').checked=true;x.el('enable').onchange();x.click('apply');
assert.equal(x.nodes.battle.dataset.scene,'aurora');assert.equal(x.saved().playlistVersion,1);assert.equal(id(x.audio),'bgm-GamePlay1');
x.m.effect({kind:'coin',cards:[{f:[true,false,true]}]},2);
const toss=x.sounds.find(a=>a.src?.endsWith('/coin.mp3'));
assert.ok(toss&&!toss.paused);assert.equal(toss.playbackRate,2);
x.m.effect({kind:'coin',coinStage:'result',cards:[{f:[true,false,true]}]},2);
const landing=x.sounds.find(a=>a.src?.endsWith('/coin2.mp3'));
assert.ok(toss.paused&&landing&&!landing.paused);assert.equal(landing.playbackRate,2);
x.m.open();x.click('reset');x.click('close');assert.equal(id(x.audio),'bgm-GamePlay1');
const restored=init(x.saved());restored.m.start();assert.equal(id(restored.audio),'bgm-GamePlay1');assert.equal(restored.audio.volume,.25);
const off=init({track:'off'});off.firstClick();off.m.start();off.m.finish();off.m.stop();assert.equal(off.audio.plays,0);
assert.match(source,/deck:\['bgm-NewDeck','bgm-deck'\]/);
assert.match(read('app.js'),/if\(!result.hidden\)\{\s*window.battleMedia\?\.finish\?\.\(\)/);
const draw=init({enable:true,fx:45});draw.m.start();
const drawPlays=()=>draw.sounds.filter(a=>a.src?.endsWith('/dec.mp3')).reduce((n,a)=>n+a.plays,0);
draw.m.action([{e:'draw',p:0,n:3},{e:'draw',p:1,n:4}],{},true);
assert.equal(drawPlays(),0);draw.flush();assert.equal(drawPlays(),3,'one cue per visible card even after replay');
draw.m.action([{e:'draw',p:0,n:2}],{},false);draw.m.stop();draw.flush();assert.equal(drawPlays(),3,'no stale cues after exiting');
assert.equal(ownDrawCount([{e:'draw',p:0,n:0},{e:'draw',p:1,n:3}]),0);
console.log('PASS: 98 playlist samples, stage separation, result one-shot, settings, volume, fixed track, migration, muted mode, deck reservation, and result wiring');

// Confirm actual event-to-audio wiring, rather than stubbing actionSound.
for(const side of [0,1]){
 for(const [event,cue,folder] of [
  ['summon','cas','assets/sound'],['fieldSwap','cas','assets/sound'],
  ['handSwap','cas','assets/sound'],['equip','placement-equip','media'],
  ['terrain','placement-terrain','media'],['magicSet','placement-mana','media'],
  ['enchantSet','placement-mana','media'],['burn','ct','assets/sound'],
  ['burnField','ct','assets/sound'],['burnTerrain','ct','assets/sound'],
  ['destroy','de','assets/sound'],['turn','turnstart','assets/sound']
 ]){
  const t=init({enable:true,fx:45});t.m.start();
  t.m.action([{e:event,p:side,owner:side}],{},false);
  assert.ok(t.sounds.some(a=>a.src?.endsWith('/'+folder+'/'+cue+'.mp3')&&a.plays===1),event+' side '+side);
 }
}
const rapid=init({enable:true,fx:45});rapid.m.start();
rapid.m.action([{e:'draw',p:0,n:2}],{},false);
rapid.m.action([{e:'draw',p:0,n:2}],{},false);
rapid.flush();
assert.equal(rapid.sounds.filter(a=>a.src?.endsWith('/dec.mp3')).reduce((n,a)=>n+a.plays,0),4,'rapid replenishments must not suppress individual draw cues');
const timestamps=rapid.sounds.filter(a=>a.src?.endsWith('/dec.mp3')).flatMap(a=>a.playedAt).sort((a,b)=>a-b);
assert.deepEqual(timestamps,[500+DRAW_CUE_START,500+DRAW_CUE_START+DRAW_CUE_INTERVAL,500+DRAW_CUE_START+2*DRAW_CUE_INTERVAL,500+DRAW_CUE_START+3*DRAW_CUE_INTERVAL]);
rapid.m.action([{e:'draw',p:0,n:2}],{},false);rapid.m.silence();rapid.m.action([{e:'draw',p:0,n:1}],{},false);rapid.flush();
assert.equal(rapid.sounds.filter(a=>a.src?.endsWith('/dec.mp3')).reduce((n,a)=>n+a.plays,0),5,'silence cancels queued draws and resets the sequence');
for(const kind of ['magic','enchant']){
 const cast={kind,fx:{type:kind==='magic'?'cast':'enchant',attribute:'불'},cards:[],hidden:true};
 assert.equal(frameSound(cast,null),null);
 assert.equal(frameSound({...cast,hidden:false},null),'spellfire');
}
console.log('PASS: approved placement and action cues for both sides, overlapping replenishments');

// Both hidden and public placements use the same neutral approved cue.
// Actual casting still resolves the attribute-specific cue.
for(const e of ['magicSet','enchantSet']){
 assert.equal(actionSound([{e,p:1,hidden:true,id:'M00001'}],{'M00001':{at:'불'}},false,null),'placement-mana');
 assert.equal(actionSound([{e,p:1,hidden:true,id:'M00001'}],{},true,null),null);
 assert.equal(frameSound({kind:e},null),'placement-mana');
}
assert.equal(actionSound([{e:'magic',p:0,id:'M00001'}],{'M00001':{at:'불'}},false,null),'spellfire');
assert.equal(actionSound([{e:'enchant',owner:0,id:'E00001'}],{'E00001':{at:'물'}},false,null),'spellwater');
assert.ok(fs.statSync(new URL('./media/placement-mana.mp3',import.meta.url)).size>0);
console.log('PASS: shared mana placement cue, replay separation and existing cast sounds');

const crystal=init({track:'crystal_mana_charge',playlistVersion:1});crystal.firstClick();
assert.ok(lobby.includes(id(crystal.audio)));
crystal.m.start();
assert.equal(id(crystal.audio),'crystal_mana_charge');
assert.ok(crystal.audio.src.endsWith('/media/crystal_mana_charge.mp3'));
assert.equal(crystal.audio.loop,true);
crystal.m.finish();assert.equal(id(crystal.audio),'bgm-result');
crystal.m.stop();assert.ok(lobby.includes(id(crystal.audio)));
const selectCrystal=init({track:'random'});selectCrystal.m.start();selectCrystal.m.open();
assert.equal(selectCrystal.el('track').children.length,9);
selectCrystal.el('track').value='crystal_mana_charge';selectCrystal.el('track').onchange();selectCrystal.click('listen');
assert.equal(id(selectCrystal.audio),'crystal_mana_charge');selectCrystal.click('apply');
assert.equal(selectCrystal.saved().track,'crystal_mana_charge');assert.equal(id(selectCrystal.audio),'crystal_mana_charge');
assert.ok(fs.statSync(new URL('./media/crystal_mana_charge.mp3',import.meta.url)).size>0);
console.log('PASS: new battle-only BGM random pool, direct selection, preview, persistence, repeat and transition');

const lobbyChoice=init({lobbyScene:'bad',scene:'aurora'});
let applied=null;lobbyChoice.window.lobbyBackground={setPreference:value=>applied=value};
lobbyChoice.m.open();
const options=lobbyChoice.el('lobby-choices').children;
assert.equal(options.length,22);assert.equal(lobbyChoice.el('lobby-modes').children[0]['aria-pressed'],'true');
options.find(b=>b.dataset.lobbyScene==='dark-wild').onclick();
assert.equal(applied,null);lobbyChoice.click('apply');
assert.equal(applied,'dark-wild');assert.equal(lobbyChoice.saved().lobbyScene,'dark-wild');assert.equal(lobbyChoice.saved().scene,'aurora');
const lobbyRestored=init(lobbyChoice.saved());lobbyRestored.m.open();
assert.equal(lobbyRestored.el('lobby-choices').children.find(b=>b['aria-pressed']==='true').dataset.lobbyScene,'dark-wild');
lobbyRestored.click('reset');assert.equal(lobbyRestored.el('lobby-modes').children.find(b=>b['aria-pressed']==='true').dataset.lobbyScene,'random');
console.log('PASS: lobby background choices, persistence, independence from battle background, reset');

const portraits=init({portrait:'BG17',lobbyScene:'ice-wild',scene:'aurora'});
portraits.m.open();
const tiles=portraits.el('portrait-choices').children;
assert.equal(tiles.length,24);
assert.equal(tiles.filter(b=>b.children.length===2).length,24);
for(let i=0;i<24;i++){
 const b=tiles.find(b=>b.dataset.portrait==='BG'+i);
 assert.equal(b.children[0].children[0].src,'../../assets/ui/BG'+i+'/000_800x600.webp');
 assert.equal(b.children[0].style['--portrait-ratio'].split(' / ')[0],'226');
 assert.ok(parseFloat(b.children[0].style['--portrait-x'])<0);
 assert.ok(parseFloat(b.children[0].style['--portrait-y'])<0);
}
assert.equal(tiles.find(b=>b['aria-pressed']==='true').dataset.portrait,'BG17');
tiles.find(b=>b.dataset.portrait==='BG23').onclick();
assert.equal(tiles.find(b=>b['aria-pressed']==='true').dataset.portrait,'BG23');
assert.equal(portraits.saved().portrait,'BG17','draft does not affect saved settings before apply');
portraits.click('apply');
assert.equal(portraits.saved().portrait,'BG23');
assert.equal(portraits.saved().lobbyScene,'ice-wild');
assert.equal(portraits.saved().scene,'aurora');
const pRestored=init(portraits.saved());pRestored.m.open();
assert.equal(pRestored.el('portrait-choices').children.find(b=>b['aria-pressed']==='true').dataset.portrait,'BG23');
pRestored.el('portrait-modes').children.find(b=>b.dataset.portrait==='off').onclick();pRestored.click('apply');assert.equal(pRestored.saved().portrait,'off');
console.log('PASS: 24 exact backfield image crops, off/random/fixed, draft, persistence and independent background settings');

const compact=init({lobbyScene:'ice-wild',scene:'water',portrait:'BG17'});
compact.m.open();
const sections=['lobby','battle','portrait'];
const openSections=()=>sections.filter(k=>!compact.el(k+'-panel').hidden);
assert.deepEqual(openSections(),[]);
assert.equal(compact.el('lobby-value').textContent,'빙하동굴');
assert.match(compact.el('lobby-thumb').src,/ice-wild.webp$/);
assert.equal(compact.el('battle-value').textContent,'물');
assert.match(compact.el('battle-thumb').src,/field-water.webp$/);
assert.equal(compact.el('portrait-value').textContent,'캐릭터 18');
assert.match(compact.el('portrait-thumb').src,/BG17/);
compact.click('lobby-toggle');assert.deepEqual(openSections(),['lobby']);
compact.el('lobby-choices').children.find(b=>b.dataset.lobbyScene==='fire-realm').onclick();
assert.equal(compact.el('lobby-value').textContent,'화산의 불꽃 성채');
assert.match(compact.el('lobby-thumb').src,/fire-realm.webp$/);
compact.click('battle-toggle');assert.deepEqual(openSections(),['battle']);
compact.el('battle-modes').children.find(b=>b.dataset.scene==='off').onclick();
assert.equal(compact.el('battle-value').textContent,'기본');assert.equal(compact.el('battle-thumb').hidden,true);
compact.click('portrait-toggle');assert.deepEqual(openSections(),['portrait']);
compact.el('portrait-choices').children.find(b=>b.dataset.portrait==='BG23').onclick();
assert.equal(compact.el('portrait-value').textContent,'캐릭터 24');
assert.match(compact.el('portrait-thumb').src,/BG23/);
compact.click('portrait-toggle');assert.deepEqual(openSections(),[]);
compact.click('apply');assert.equal(compact.saved().lobbyScene,'fire-realm');assert.equal(compact.saved().scene,'off');assert.equal(compact.saved().portrait,'BG23');
compact.m.open();assert.deepEqual(openSections(),[]);compact.click('portrait-toggle');compact.click('reset');assert.deepEqual(openSections(),[]);
assert.equal(compact.el('lobby-value').textContent,'무작위');
assert.match(read('lobby.css'),/max-aspect-ratio:3\/2[\s\S]*?padding-top:max\(26px,env\(safe-area-inset-top\)\)/);
console.log('PASS: all settings initially collapsed; only one expands; selected image summaries update; save/reset; Fold landscape top clearance');

// Mode buttons share a fixed row, independent of the scrollable image grid.
const modeDefault=init(null);modeDefault.m.open();
for(const [kind,grid,prop,count,modes] of [
 ['lobby','lobby-choices','lobbyScene',22,['random']],
 ['battle','choices','scene',10,['random','off']],
 ['portrait','portrait-choices','portrait',24,['random','off']]
]){
 const bar=modeDefault.el(kind+'-modes').children,images=modeDefault.el(grid).children;
 assert.deepEqual(bar.map(b=>b.dataset[prop]),modes);
 assert.equal(images.length,count);
 assert.equal(modeDefault.el(kind+'-count').textContent,count+'종');
 assert.ok(images.every(b=>!modes.includes(b.dataset[prop])));
 assert.equal(bar[0]['aria-pressed'],'true');
 assert.ok(images.every(b=>b['aria-pressed']==='false'));
 images[0].onclick();assert.equal(bar[0]['aria-pressed'],'false');assert.equal(images[0]['aria-pressed'],'true');
 if(bar[1]){bar[1].onclick();assert.equal(bar[1]['aria-pressed'],'true');assert.equal(images[0]['aria-pressed'],'false');}
 bar[0].onclick();assert.equal(bar[0]['aria-pressed'],'true');assert.ok(images.every(b=>b['aria-pressed']==='false'));
}
modeDefault.click('apply');
for(const k of ['lobbyScene','scene','portrait'])assert.equal(modeDefault.saved()[k],'random');
console.log('PASS: uniform separate mode bars, counts, default random, fixed/off/random selection and persistence');
