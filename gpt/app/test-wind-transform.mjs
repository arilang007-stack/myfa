import assert from 'node:assert/strict';
import fs from 'node:fs';
import {newGame,act,legalActions} from '../../engine/game.js';
import {replayFrames} from './replay_frames.js';
const read=n=>JSON.parse(fs.readFileSync(new URL('../../engine/data/'+n+'.json',import.meta.url)));
const cards=read('cards'),effects=read('effects'),abilities=read('abilities');
let completed=0;
for(const attacker of [0,1])for(const target of ['U02910','M00987'])for(const variant of ['paired','alone','support-first']){
 const S=newGame({cards,effects,abilities,decks:[0,1].map(()=>Array(50).fill('L00001')),options:{frontInsert:true}});
 S.attacker=attacker;
 const a=S.players[attacker],d=S.players[1-attacker];
 for(const p of [a,d])p.soul={a:{불:99,물:99},t:198};
 const place=(p,id)=>{
  p.hand[0]={id,k:S.uid++};
  const t=cards[id].t==='M'?'magic':'summon';
  const action=legalActions(S).find(x=>x.t===t&&x.h===0);
  assert.ok(action,id);act(S,action);
 };
 place(a,target);act(S,{t:'ready'});
 if(variant==='support-first'){place(d,'M02412');place(d,'M01680')}
 else {if(variant==='paired')place(d,'M01680');place(d,'M02412')}
 const events=act(S,{t:'ready'},{captureReplay:true});
 const changes=events.filter(e=>e.e==='transform'&&e.publicResult);
 const frames=replayFrames(events,cards).filter(f=>f.kind==='transform');
 if(variant==='paired'){
  assert.deepEqual(changes.map(e=>[e.p,e.slot,e.id]),[[d.i,1,'M00015'],[a.i,0,'M00015']]);
  // Both transformed cards are action-ready and now ignore printed timing.
  const cast=events.filter(e=>e.e==='magic'&&e.id==='M00015');
  assert.deepEqual(cast.map(e=>e.p).sort(),[0,1]);
  assert.ok(cast.every(e=>events.indexOf(e)>events.indexOf(changes[1])));
  assert.ok(!a.field.some(m=>m?.card.id==='M00015')&&!d.field.some(m=>m?.card.id==='M00015'));
  assert.equal(changes[1].board[a.i].field[0].id,'M00015');
  assert.deepEqual(frames.map(f=>[f.cards[0].p,f.cards[0].id]),[[d.i,'M00015'],[a.i,'M00015']]);
  assert.ok(frames.every(f=>f.info.includes('폭풍우')));
  if(attacker===1&&cards[target].t==='M')assert.ok(frames.every(f=>!JSON.stringify(f).includes(target)));
 }else{assert.equal(changes.length,0);assert.equal(frames.length,0);}
 completed++;
}
const hidden=replayFrames([{e:'transform',p:1,slot:0,id:'M00015'}],cards);
assert.equal(hidden.length,1);assert.equal(hidden[0].cards[0].id,null);
console.log('풍랑 교체 및 공개 연출',completed,'건 통과');
