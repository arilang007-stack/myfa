import assert from 'node:assert/strict';
import {newGame,act} from '../game.js';
import {handAdd} from '../hand.js';
import {unitDisplay} from '../../gpt/app/card_display.js';
const L={n:'땅',t:'L',lp:1,prod:{a:{},t:1}};
const U={n:'공격수',t:'U',lv:2,st:'4 / 0 / 10',coin:'0 / 0 / 0',up:0,cost:{a:{},t:0}};
const cards={L,U,Z:{...U,n:'공격력0',lv:3,st:'0 / 0 / 10'},W:{...U,n:'약한 방어수',lv:1,st:'0 / 0 / 1'},V:{...U,n:'튼튼한 방어수',st:'0 / 0 / 20'}};
function setup(){
 const S=newGame({cards,decks:[Array(40).fill('L'),Array(40).fill('L')],seed:7});
 S.attacker=0;
 for(const P of S.players){P.hand=Array(6).fill(null);P.soul={a:{},t:9};}
 return S;
}
function put(S,p,id,slot){const h=handAdd(S.players[p],{id,k:S.uid++});act(S,{t:'summon',h,slot});return S.players[p].field[slot];}
const endTurn=S=>{act(S,{t:'ready'});act(S,{t:'ready'});};
{
 const S=setup(),a=put(S,0,'U',0),b=put(S,0,'Z',1),c=put(S,0,'U',2);
 act(S,{t:'ready'});put(S,1,'W',0);act(S,{t:'ready'});
 assert.deepEqual([a,b,c].map(u=>u.kills),[1,1,1],'one unit kill and two direct attacks, 1 each');
 assert.deepEqual([a,b,c].map(u=>unitDisplay(u).kills),[1,1,1],'engine counters displayed');
 const direct=S.log.filter(e=>e.e==='direct');
 assert.deepEqual(direct.map(e=>[e.from,e.life]),[[1,-3],[2,-2]],'direct damage still uses level, including AP 0');
 endTurn(S); // opponent has no attacking units
 assert.deepEqual([a,b,c].map(u=>u.kills),[1,1,1],'no passive kill increment');
 endTurn(S); // all three directly attack again
 assert.deepEqual([a,b,c].map(u=>u.kills),[2,2,2],'direct kills accumulate across turns');
 assert.deepEqual(S.log.filter(e=>e.e==='direct').map(e=>e.life),[-3,-2,-2,-3,-2]);
}
{
 const S=setup(),a=put(S,0,'U',0);
 act(S,{t:'ready'});const d=put(S,1,'V',0);act(S,{t:'ready'});
 assert.deepEqual([a.kills,d.kills],[0,0],'surviving opponent is not a kill');
 assert.equal(S.log.filter(e=>e.e==='direct').length,0);
}
console.log('PASS: direct attack +1, actual defeat +1, AP 0 direct, multiple attackers, next turn accumulation, surviving opponent +0, UI engine values');
