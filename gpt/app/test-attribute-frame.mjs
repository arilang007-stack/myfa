import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {newGame,act} from '../../engine/game.js';
import {attributeView,unitDisplay,captureStatusViews} from './card_display.js';
import {attributePalette,changedAttribute,tintAttributePixels} from './attribute_frame.js';
const read=name=>JSON.parse(readFileSync(new URL('../../engine/data/'+name+'.json',import.meta.url)));
const replay=JSON.parse(readFileSync(new URL('../replays/20270101051009407-7e36be8a-aefc-42c5-83b1-9a32ea7d60dc.json',import.meta.url)));
const S=newGame({cards:read('cards'),effects:read('effects'),abilities:read('abilities'),decks:replay.decks,seed:replay.seed,options:replay.options});
const snapshots=[],views=new WeakMap();
for(let i=0;i<=10;i++){
  act(S,replay.actions[i].action,{captureReplay:true,onLocalHand:board=>{
    captureStatusViews(S,board,views);
    for(const p of board)for(const u of p.field)if(u?.id==='U07812'&&u.view)snapshots.push(views.get(u.view)?.attribute);
  }});
  assert.deepEqual(S.players.map(p=>p.hand.map(c=>c?.id??null)),replay.actions[i].after.players.map(p=>p.hand));
}
const u=S.players[0].field.find(u=>u?.card.id==='U07812');
assert.equal(unitDisplay(u,S).attribute,'빛');
assert.ok(snapshots.includes('없음')&&snapshots.includes('빛'));
assert.ok(snapshots.indexOf('없음')<snapshots.indexOf('빛'));
assert.equal(attributeView({},S,{id:'U07812',atOv:'불'}).attribute,'불');
assert.equal(attributeView({},S,{id:'U07812'}).attribute,'없음');
assert.equal(changedAttribute('없음','없음'),null);
assert.equal(changedAttribute('invalid','없음'),null);
for(const target of Object.keys(attributePalette)){
  assert.equal(changedAttribute(target,'other'),target);
  const data=new Uint8ClampedArray(285*405*4);
  for(let i=0;i<data.length;i+=4)data.set([116,84,43,255],i);
  const before=data.slice();tintAttributePixels(data,target);
  const px=(x,y,arr)=>Array.from(arr.slice((y*285+x)*4,(y*285+x)*4+4));
  assert.notDeepEqual(px(100,20,data),px(100,20,before));
  assert.notDeepEqual(px(25,28,data),px(25,28,before));
  for(const [x,y]of [[140,140],[10,102],[252,20],[150,260]])assert.deepEqual(px(x,y,data),px(x,y,before));
}
const app=readFileSync(new URL('./app.js',import.meta.url),'utf8');
assert.ok(app.includes('attributeView(localHandUnitDisplay(S,c),S,c)'));
assert.ok(app.includes('decorateAttributeFrame(face,picture'));
assert.ok(app.includes('decorateAttributeFrame(frame,art'));
assert.ok(app.includes("const image=img(artId,'zoom-image')")); 
console.log('attribute: actual replay, before/after public snapshots, hand/reversion, 8 palettes, protected art/rank/soul pixels, original zoom passed');
