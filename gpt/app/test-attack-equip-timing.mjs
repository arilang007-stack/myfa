import fs from 'node:fs';
import assert from 'node:assert/strict';
import {newGame,hooks,strike,stat,act} from '../../engine/game.js';
import {replayFrames} from './replay_frames.js';
const read=n=>JSON.parse(fs.readFileSync(new URL('../../engine/data/'+n+'.json',import.meta.url)));
const cards=read('cards'),effects=read('effects'),abilities=read('abilities');
function fixture(id,{kill=false,side=0,old=null}={}){
 const S=newGame({cards,effects,abilities,decks:[0,1].map(()=>Array(50).fill('L00007')),seed:5});
 const P=S.players[side],Q=S.players[1-side],H=hooks(S);
 const a=H.summon(P,id,0,{}),b=H.summon(Q,'U00089',0,{});
 a.base={ap:5,dp:0,hp:30};b.base={ap:1,dp:0,hp:kill?1:30};b.lv=3;
 a.coin={ap:null,dp:null,hp:null};b.coin={ap:null,dp:null,hp:null};
 Q.soul={a:{금속:3},t:3};
 if(old)H.equip(a,old);
 P.grave.push({id:'I00052',k:S.uid++});
 S.log.length=0;return {S,P,Q,a,b};
}
for(const id of ['U07335','U04195','U07334','U02520','U07336','U06472','U08506','U07707','U08563']){
 for(const side of [0,1]){
  const kill=['U07335','U04195'].includes(id);
  const {S,P,Q,a,b}=fixture(id,{kill,side});
  const ap=stat(a,'ap');
  strike(S,P,a,Q,b,side===0?'attack':'counter');
  const hit=S.log.findIndex(e=>e.e==='hit'),equip=S.log.findIndex(e=>e.e==='equip');
  assert.ok(hit>=0,id+' hit');assert.ok(equip>hit,id+' equip after hit');
  assert.equal(S.log[hit].atk,ap,id+' old AP');
  if(kill){assert.equal(a.item.id,'I01047');const death=S.log.findIndex(e=>e.e==='destroy');assert.ok(death>hit&&equip>death,id+' equip after destroy');}
 }
}
{
 const {S,P,Q,a,b}=fixture('U07334',{old:'I00005'}),ap=stat(a,'ap'),old=a.item;
 strike(S,P,a,Q,b,'attack');
 const hit=S.log.findIndex(e=>e.e==='hit'),lost=S.log.findIndex(e=>e.e==='itemGone'),equip=S.log.findIndex(e=>e.e==='equip');
 assert.equal(S.log[hit].atk,ap);assert.ok(lost>hit&&equip>lost);assert.ok(P.grave.includes(old));assert.notEqual(a.item,old);
}
{
 // An attack that kills the intended recipient must not install the item on a dead card.
 const {S,P,Q,a,b}=fixture('U08563',{kill:true});strike(S,P,a,Q,b,'attack');
 assert.ok(b.dead);assert.ok(!S.log.some(e=>e.e==='equip'));
}
{
 // Real engine event-time snapshots: replay frames must show no new item on the attack.
 const {S,a,b}=fixture('U07336',{kill:true});b.base.ap=2;S.attacker=0;S.phase='atk';S.players[0].back=[];S.players[1].back=[];
 act(S,{t:'ready'});const events=act(S,{t:'ready'},{captureReplay:true});
 const frames=replayFrames(events,S.cards);const hit=frames.findIndex(f=>f.kind==='hit'),death=frames.findIndex(f=>f.kind==='destroy'),equip=frames.findIndex(f=>f.kind==='equip');
 assert.ok(hit>=0&&death>hit&&equip>death);
 assert.equal(frames[hit].board[0].field[0].item,null);
 assert.equal(frames[death].board[0].field[0].item,null);
 assert.equal(frames[equip].board[0].field[0].item,a.item.id);
}
console.log('attack/counter/equip order, kill, replacement and replay: passed');
