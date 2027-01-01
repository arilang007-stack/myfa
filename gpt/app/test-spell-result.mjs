import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {newGame,hooks,act,strike} from '../../engine/game.js';
import {replayFrames} from './replay_frames.js';
const read=n=>JSON.parse(readFileSync(new URL('../../engine/data/'+n+'.json',import.meta.url)));
const cards=read('cards'),effects=read('effects'),abilities=read('abilities');
const U='U08089',M='M02955';
const base={n:'시험 유닛',t:'U',at:'불',lv:1,up:0,cost:{t:0,a:{}},st:'0 / 0 / 1',coin:'0 / 0 / 0',sk:'일반공격/일반방어'};
for(let hp=1;hp<=5;hp++)cards['U9900'+hp]={...base,st:'0 / 0 / '+hp};
const hpOf=(board,p)=>board[p].field.filter(u=>u?.kind==='U').map(u=>u.view.stats[2].value);
for(const side of [0,1])for(const [enemy,wanted,deathCount,result] of [
  [[1,5],[3],1,true],[[1,1,5],[4],2,true],[[5],[2],0,true],[[3,5],[5],1,false]
]){
  const S=newGame({cards,effects,abilities,decks:[Array(30).fill(U),Array(30).fill(U)],seed:42,options:{frontInsert:true}});
  S.attacker=side;
  const A=S.players[side],B=S.players[1-side],H=hooks(S);
  const a=H.summon(A,U,1,{}),victim=H.summon(B,'U99001',0,{});
  strike(S,A,a,B,victim,'attack');
  assert.equal(a.lv,3,'actual battle experience raises Hang-a to level 3');
  a.acted=true;
  A.field[0]={kind:'M',card:{id:M,k:S.uid++},owner:side,slot:0,lv:2,acted:false,placedTurn:S.turn};
  enemy.forEach((hp,i)=>H.summon(B,'U9900'+hp,i,{}).acted=true);
  act(S,{t:'ready'});const events=act(S,{t:'ready'},{captureReplay:true});
  const frames=replayFrames(events,cards);
  const cast=frames.find(f=>f.kind==='magic');
  assert.deepEqual(hpOf(cast.board,1-side),enemy,'precast HP preserved');
  const deaths=frames.filter(f=>f.kind==='destroy'),results=frames.filter(f=>f.kind==='spell-result');
  assert.equal(deaths.length,deathCount);
  assert.equal(results.length,Number(result));
  assert.deepEqual(hpOf((results[0]||deaths.at(-1)).board,1-side),wanted);
  if(result){
    assert.ok(frames.indexOf(results[0])>frames.indexOf(cast));
    if(deaths.length)assert.ok(frames.indexOf(results[0])>frames.indexOf(deaths.at(-1)));
    assert.equal(results[0].fx,undefined,'no second cast or sound');
    assert.equal(results[0].spellSource?.p,side,'cast slot stays vacant');
    if(side===1)assert.equal(results[0].spellSource.id,null,'hidden source not inferred');
    assert.ok(results[0].cards.every(c=>cards[c.id]?.t==='U'));
  }
}
const unit=(hp)=>({kind:'U',id:'U99005',key:2,engineSlot:0,view:{stats:[{value:0},{value:0},{value:hp}]}});
const board=hp=>[{p:0,field:[unit(hp)]},{p:1,field:[{kind:'hidden',engineSlot:0}]}];
const before=board(5),after=board(3),enchant={e:'enchant',owner:1,field:0,slot:0,id:'E99001',board:before};
const effect={e:'effect',id:'E99001',op:'deal_damage',n:1,board:after};
assert.deepEqual(replayFrames([enchant,effect],cards).map(f=>f.kind),['enchant','spell-result']);
assert.equal(replayFrames([enchant,{...effect,board:before,n:0}],cards).length,1);
assert.equal(replayFrames([enchant,{...effect,id:'M_OTHER'}],cards).length,1);
assert.equal(replayFrames([enchant,{e:'phase',phase:'battleEnd',board:before},effect],cards).length,1);
assert.equal(replayFrames([enchant,effect,effect],cards).length,2);
console.log('PASS spell result: real Hang-a level-up and Soul Seal both sides, chain damage, lethal/nonlethal, no duplicate, hidden source, enchant and replay boundary');
