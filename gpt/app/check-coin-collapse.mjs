// Diagnostic for the engine issue: run manually until the engine repair lands.
// An exit code of 1 means a zero-HP coin collapse still permits a combat hit.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {newGame,hooks,act} from '../../engine/game.js';
import {replayFrames} from './replay_frames.js';
const read=n=>JSON.parse(readFileSync(new URL('../../engine/data/'+n+'.json',import.meta.url)));
const ids=['U07813','U00346','U00019'];
const all=read('cards'),fx=read('effects');
const dummy={n:'시험 유닛',t:'U',at:'불',lv:1,up:0,cost:{t:0,a:{}},st:'2 / 0 / 10',coin:'0 / 0 / 0',sk:'일반공격',def:'일반방어'};
const cards={U99001:dummy,U99002:{...dummy,st:'2 / 0 / ▲1',coin:'0 / 0 / xC1'},...Object.fromEntries(ids.map(id=>[id,all[id]]))};
const effects=Object.fromEntries(ids.map(id=>[id,fx[id]||[]]));
const deck=Array(30).fill('U99001');
function scenario(id,attacker,p,rate,both=false){
  const S=newGame({cards,effects,decks:[deck,deck],seed:123,options:{coinRate:rate}});
  S.attacker=attacker;
  const H=hooks(S),u=H.summon(S.players[p],id,0,{});
  H.summon(S.players[1-p],both?id:'U99001',0,{});
  act(S,{t:'ready'});
  const events=act(S,{t:'ready'},{captureReplay:true});
  const coin=events.find(e=>e.e==='coin');
  const actor=[coin.a,coin.d].find(v=>v.key===u.card.k);
  const removal=events.findIndex(e=>e.e==='destroy'&&e.p===p&&e.id===id);
  const invalid=events.findIndex((e,i)=>i>events.indexOf(coin)&&(removal<0||i<removal)&&e.e==='hit'&&[e.source?.key,e.target?.key].includes(u.card.k));
  const frames=replayFrames(events,cards).map(f=>f.kind);
  return {id,attacker,p,rate,both,hp:actor.stats[2],flips:actor.f,removed:removal>=0,hitBeforeRemoval:invalid>=0,frames};
}
const failures=[];let controls=0,checks=0;
for(const id of ids)for(const attacker of [0,1])for(const p of [0,1]){
  const lost=scenario(id,attacker,p,0);
  assert.equal(lost.hp,0);assert.ok(lost.flips.every(n=>n===0));
  checks++;if(!lost.removed||lost.hitBeforeRemoval)failures.push(lost);
  const head=scenario(id,attacker,p,1);
  assert.ok(head.hp>0&&head.flips.every(n=>n===1));
  assert.ok(head.hitBeforeRemoval,'successful coin proceeds to combat');controls++;
}
for(const p of [0,1]){
  const both=scenario('U07813',0,p,0,true);
  assert.equal(both.hp,0);checks++;
  if(!both.removed||both.hitBeforeRemoval)failures.push(both);
  const shield=scenario('U99002',0,p,0);
  assert.equal(shield.hp,1);assert.ok(shield.hitBeforeRemoval);controls++;
}
console.log(JSON.stringify({checks,controls,failures},null,2));
if(failures.length)process.exitCode=1;
