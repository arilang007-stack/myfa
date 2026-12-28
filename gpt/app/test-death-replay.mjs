import assert from 'node:assert/strict';
import {newGame,act} from '../../engine/game.js';
import {replayFrames} from './replay_frames.js';
const L={n:'지형',t:'L',lp:1,prod:{a:{},t:1}};
const A={n:'공격 유닛',t:'U',lv:1,st:'8 / 0 / 10',coin:'0 / 0 / 0',cost:{a:{},t:0},up:0};
const D={...A,n:'방어 유닛 1',st:'0 / 0 / 1'};
const cards={L,A,D,E:{...D,n:'방어 유닛 2'},F:{...D,n:'방어 유닛 3'},M:{n:'비공개 마법',t:'M',lv:1,tm:'공격',cost:{a:{},t:0}}};
const ids=b=>b.field.filter(Boolean).map(u=>u.id??'hidden');
function setup(){
  const S=newGame({cards,decks:[Array(40).fill('L'),Array(40).fill('L')],seed:1});
  S.attacker=0;S.phase='atk';
  for(const P of S.players)P.hand=Array(6).fill(null);
  const put=(p,id,slot)=>{S.players[p].hand[0]={id,k:S.uid++};act(S,{t:'summon',h:0,slot});};
  put(0,'A',0);put(0,'A',1);act(S,{t:'ready'});
  put(1,'D',0);put(1,'E',1);put(1,'F',2);
  S.players[1].field[3]={kind:'M',card:{id:'M',k:S.uid++},handSetOwner:1,handSetId:'M',owner:1,slot:3,lv:1,acted:false};
  return S;
}
const S=setup();
const captured=act(S,{t:'ready'},{captureReplay:true}),frames=replayFrames(captured,cards);
const deaths=frames.filter(f=>f.kind==='destroy');
assert.equal(deaths.length,2);
assert.deepEqual(deaths.map(f=>[ids(f.board[1]),f.board[1].grave]),[
  [['E','F','hidden'],1],[['F','hidden'],2]
]);
assert.deepEqual(deaths[0].board[1].field.map(u=>u?.id??(u?'hidden':null)),['E','F','hidden',null,null]);
const coins=captured.filter(e=>e.e==='coin');
assert.deepEqual(coins.map(e=>[e.d.id,e.d.slot]),[['D',0],['E',0]],'next defender is already in slot 1');
assert.deepEqual(S.players[1].field.filter(Boolean).map(u=>u.card.id),['F','M']);
assert.ok(captured.every(e=>!e.board||e.board[1].field.filter(u=>u?.kind==='hidden').every(u=>!Object.hasOwn(u,'id')&&!Object.hasOwn(u,'key'))));
assert.ok(S.log.every(e=>!Object.hasOwn(e,'board')),'snapshots must be ephemeral');
assert.equal(Object.hasOwn(S.log,'push'),false);
const T=setup();const ordinary=act(T,{t:'ready'});assert.deepEqual(ordinary,captured.map(({board,...e})=>e),'capture only observes engine events');
assert.deepEqual(T.players,S.players);
console.log('PASS: instant death snapshots, grave counts, compact field, next defender slot 1, hidden magic, identical engine outcomes');
