import assert from 'node:assert/strict';
import fs from 'node:fs';
import {cardFx,frameCardFxId,eventCardFxId,loadCardFx} from './card_fx.js?v=20270101-cardfx122';
import {frameSound,eventSound,actionSound,spellSound} from './battle_audio.js';
import {spriteForFrame,validFrames} from './battle_sprites.js';
import {newGame,act,hooks} from '../../engine/game.js';
import {replayFrames} from './replay_frames.js';
const read=path=>fs.readFileSync(new URL(path,import.meta.url),'utf8');
const rows=JSON.parse(read('./card_fx.json')),atlas=JSON.parse(read('../../assets/fx/fx.json'));
const ids=Object.keys(rows),units=ids.filter(k=>k.startsWith('U')),magic=ids.filter(k=>k.startsWith('M')),enchants=ids.filter(k=>k.startsWith('E'));
for(const id of ids){
  assert.deepEqual(cardFx(id,rows),rows[id],id);
  assert.ok(validFrames(atlas[rows[id][0]]).length,id+' metadata');
}
const [a,b]=[units[0],units.find(id=>rows[id][0]!==rows[units[0]][0]&&rows[id][1]!==rows[units[0]][1])];
const [m,e]=[magic[0],enchants[0]];
const unit=(n,st)=>({n,t:'U',at:'불',lv:1,up:0,cost:{t:0,a:{}},st,coin:'0 / 0 / 0',sk:'일반공격',def:'일반방어'});
const cards={[a]:unit('A','3 / 0 / 12'),[b]:unit('B','2 / 0 / 12')};
for(const side of [0,1]){
  const S=newGame({cards,effects:{},decks:[Array(30).fill(a),Array(30).fill(a)],seed:123});
  S.attacker=side;hooks(S).summon(S.players[side],a,0,{});hooks(S).summon(S.players[side],a,1,{});
  hooks(S).summon(S.players[1-side],b,0,{});
  act(S,{t:'ready'});const events=act(S,{t:'ready'},{captureReplay:true});
  const frames=replayFrames(events,cards);
  for(const kind of ['hit','direct']){
    const matching=events.filter(x=>x.e===kind);
    // Direct requires an unopposed unit; exercised separately below.
    for(const event of matching){
      const f=frames.find(x=>x.kind===kind&&x.board===event.board),id=event.source.id;
      assert.equal(frameCardFxId(f),id);assert.equal(eventCardFxId(event),id);
      assert.equal(spriteForFrame(f,rows),rows[id][0]);
      assert.equal(frameSound(f,rows),rows[id][1]);assert.equal(eventSound(event,cards,rows),rows[id][1]);
      assert.equal(actionSound([event],cards,false,rows),rows[id][1]);
    }
  }
  assert.ok(events.some(x=>x.e==='hit'&&x.kind==='counter'&&x.source.id===b));
  assert.ok(events.some(x=>x.e==='hit'&&x.kind!=='counter'&&x.source.id===a));
  const D=newGame({cards,effects:{},decks:[Array(30).fill(a),Array(30).fill(a)],seed:132});
  D.attacker=side;hooks(D).summon(D.players[side],a,0,{});
  act(D,{t:'ready'});const direct=act(D,{t:'ready'},{captureReplay:true});
  const f=replayFrames(direct,cards).find(x=>x.kind==='direct');
  assert.equal(frameCardFxId(f),a);assert.equal(spriteForFrame(f,rows),rows[a][0]);assert.equal(frameSound(f,rows),rows[a][1]);
}
for(const side of [0,1]){
 const cast={kind:'magic',fx:{type:'cast',source:side,attribute:'불'},cards:[{p:1-side,id:a,action:''},{p:side,id:m,action:'cast'}]};
 const slot={kind:'enchant',fx:{type:'enchant',attribute:'물'},cards:[],slotCast:{id:e,p:side,field:1-side,slot:1,action:'cast'}};
 assert.equal(frameSound(cast,rows),rows[m][1]);assert.equal(frameSound(slot,rows),rows[e][1]);
 assert.equal(eventSound({e:'magic',p:side,id:m},{[m]:{at:'불'}},rows),rows[m][1]);
 assert.equal(eventSound({e:'enchant',owner:side,id:e},{[e]:{at:'물'}},rows),rows[e][1]);
 assert.equal(frameSound(cast,null),'spellfire');assert.equal(frameSound(slot,null),'spellwater');
 assert.equal(spriteForFrame(cast,rows),'magicactive');assert.equal(spriteForFrame(slot,rows),'circle_fx');
 const prelude={...cast,kind:'magic-pair'};
 assert.equal(frameCardFxId(prelude),null);assert.equal(frameSound(prelude,rows),null);
 assert.equal(frameCardFxId({...cast,cards:[{p:side,id:m,action:'cast',hidden:true}]}),null);
 assert.equal(frameCardFxId({...slot,slotCast:{...slot.slotCast,hidden:true}}),null);
 assert.equal(frameSound({...cast,cards:[{p:side,id:m,action:'cast',hidden:true}]},rows),null);
 assert.equal(frameSound({...slot,slotCast:{...slot.slotCast,hidden:true}},rows),null);
 assert.equal(eventSound({e:'magic',p:side,id:m,hidden:true},{[m]:{at:'불'}},rows),null);
 for(const kind of ['magicSet','enchantSet','magicMoved','magicMade','destroy','equip','shadow','status','coin','handFx']){
   const event={e:kind,p:side,id:m,source:{p:1-side,id:a}};
   assert.equal(eventCardFxId(event),null);
   assert.equal(eventSound(event,{[m]:{at:'불'}},rows),eventSound(event,{[m]:{at:'불'}},null));
 }
}
const missing={kind:'hit',fx:{type:'hit',source:0,target:1},cards:[{p:0,id:'U99999',action:'strike'},{p:1,id:a,action:'impact'}]};
assert.equal(frameSound(missing,rows),'heavy_slash2');assert.equal(spriteForFrame(missing,rows),'strike');
const hidden={...missing,cards:[{p:0,id:a,action:'strike',hidden:true}]};
assert.equal(frameSound(hidden,rows),'heavy_slash2');assert.equal(spriteForFrame(hidden,rows),'strike');
assert.equal(cardFx(a,{[a]:['../etc','../mp3']})?.[1],null);
assert.equal(await loadCardFx(async()=>{throw Error('offline');}),null);
assert.equal(frameSound(missing),'heavy_slash2');
const app=read('./app.js'),pref=read('./preferences.js');
assert.match(app,/if\(effect&&!effect\.classList\.contains\('elemental-fx'\)\)/);
assert.match(app,/playEffect\(Math\.max\(0,duration-contact\)\);window\.battleMedia\?\.effect\(f,frameSpeed\)/);
// Execute the exclusive audio channel with fake Audio elements, including
// delayed errors, mute, playback speed, fallback and superseded events.
const code=pref.slice(pref.indexOf('const voices='),pref.indexOf('const musicKeys='));
const created=[];
class FakeAudio{
 constructor(){this.paused=true;this.volume=0;this.playbackRate=1;created.push(this);}
 pause(){this.paused=true;}
 play(){this.paused=false;return Promise.resolve();}
}
const mock=new Function('Audio','fx','src','active',code+';return {combatSound,stopCombat,silence,voices,getVoice:()=>combatVoice};')(FakeAudio,new FakeAudio(),x=>x,true);
const settings={enable:true,fx:32};
mock.voices[0].paused=false;mock.combatSound('one','legacy',settings,2);let voice=mock.getVoice();
assert.equal(voice.src,'one');assert.equal(voice.volume,.32);assert.equal(voice.playbackRate,2);assert.ok(mock.voices[0].paused);
const stale=voice.onerror;mock.combatSound('two','legacy',settings,1);stale();assert.equal(mock.getVoice().src,'two');
mock.getVoice().onerror();assert.equal(mock.getVoice().src,'legacy');
mock.silence();assert.ok(voice.paused);assert.equal(mock.getVoice(),null);
mock.combatSound('silent','legacy',{enable:false,fx:32});assert.equal(mock.getVoice(),null);
console.log('PASS '+ids.length+' card rows, atlas frame references, actual attack/counter/direct both sides, cast/slot audio, privacy, fallback and exclusive audio timing');
