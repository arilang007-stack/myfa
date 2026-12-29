import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {spriteForFrame,validFrames} from './battle_sprites.js';
import {replayFrames} from './replay_frames.js';
const atlas=JSON.parse(await readFile(new URL('../../assets/fx/fx.json',import.meta.url)));
assert.equal(Object.keys(atlas).length,45);
for(const [name,sheet] of Object.entries(atlas)){
  assert.ok(validFrames(sheet).length>0,name);
  assert.equal(validFrames(sheet).length,sheet.frames.length-1,name+' trailing non-frame');
}
const cases={start:'vs_fx',cast:'magicactive',enchant:'circle_fx',destroy:'destroy',equip:'itemactive',
  change:'magic_change',status:'magic_change',shadow:'shadow_skill',soulUp:'soul_up_l',soulDown:'soul_down_l',soulChange:'soul_ui_fx'};
for(const [type,name] of Object.entries(cases)){
  assert.equal(spriteForFrame({fx:{type},cards:[]}),name);
  assert.ok(atlas[name]);
}
const source={id:'U1',p:0,key:7,action:'strike'};
const hit={fx:{type:'hit',source:0},cards:[source],board:[{field:[{id:'U1',key:7,view:{skills:{attack:'아이스브레스'}}}]}]};
assert.equal(spriteForFrame(hit),'iceattack');
assert.equal(spriteForFrame({...hit,fx:{...hit.fx,counter:true}}),'hit');
assert.equal(spriteForFrame({...hit,board:[{field:[{id:'U1',key:8,view:{skills:{attack:'아이스브레스'}}}]}]}),'strike');
assert.equal(spriteForFrame({fx:{type:'direct'},cards:[]}),'strike');
assert.equal(spriteForFrame({cards:[]}),null);
const defs={m:{n:'마법',t:'M',at:'물'},i:{n:'장비',t:'I'},u:{n:'유닛',t:'U',cost:{t:3,a:{}}}};
const publicFrames=replayFrames([{e:'magic',p:0,id:'m',slot:0},{e:'equip',p:0,slot:0,id:'i',by:'effect'},
 {e:'status',p:0,slot:0,name:'행동불능',turns:1},{e:'magicMade',p:1,id:'m',slot:0}],defs);
assert.deepEqual(publicFrames.map(spriteForFrame),['magicactive','itemactive','magic_change',null]);
assert.equal(publicFrames[3].cards[0].id,null);
const before=[{id:'u',k:1}],up=[{id:'u',k:1,costAdd:1}],down=[{id:'u',k:1,costAdd:-1}];
const board1=[],board2=[],events=[{e:'skill',board:board1},{e:'skill',board:board2}];
const localHands=new Map([[events,before],[board1,up],[board2,down]]);
assert.deepEqual(replayFrames(events,defs,localHands).map(spriteForFrame),['soul_up_l','soul_down_l']);
console.log('45 atlases, current skills, event dispatch, private hand soul direction: passed');

// Minimal Canvas/RAF double: exercise the renderer lifecycle without a browser.
const {playSprite}=await import('./battle_sprites.js');
const draws=[],callbacks=[];
globalThis.fetch=async()=>({ok:true,json:async()=>atlas});
globalThis.Image=class{
  set src(v){
    const name=new URL(v).pathname.split('/').pop().split('.')[0];
    if(name==='circle_fx'){queueMicrotask(()=>this.onerror());return;}
    this.naturalWidth=atlas[name].w;this.naturalHeight=atlas[name].h;queueMicrotask(()=>this.onload());
  }
};
globalThis.document={createElement(){
  return {dataset:{},isConnected:false,setAttribute(){},getContext(){return {
    clearRect(){},drawImage(...args){draws.push(args.slice(1));}
  };}};
}};
globalThis.requestAnimationFrame=fn=>callbacks.push(fn);
let reduced=false;globalThis.matchMedia=()=>({matches:reduced});
const makeLayer=()=>({dataset:{},isConnected:true,children:[],append(c){c.isConnected=true;this.children.push(c);}});
const layer=makeLayer();
await playSprite(layer,{fx:{type:'cast'},cards:[]},1000);
assert.equal(layer.dataset.spriteActive,'1');assert.equal(layer.children[0].dataset.sprite,'magicactive');
assert.equal(draws.length,1);
callbacks.shift()(performance.now()+300);
assert.notDeepEqual(draws[0],draws[1]);
layer.isConnected=false;
callbacks.shift()(performance.now()+400);
assert.equal(callbacks.length,0);assert.equal(draws.length,2);
const missing=makeLayer();
await playSprite(missing,{fx:{type:'enchant'},cards:[]},500);
assert.equal(missing.children.length,0);assert.equal(missing.dataset.spriteActive,undefined);
reduced=true;
const quiet=makeLayer();await playSprite(quiet,{fx:{type:'cast'},cards:[]},300);
assert.equal(quiet.children.length,0);
console.log('Canvas frame advance, detach/skip, missing asset fallback, reduced motion: passed (mock)');
