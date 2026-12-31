import assert from 'node:assert/strict';
import fs from 'node:fs';
import {newGame,act,legalActions,stat} from '../../engine/game.js';
import {replayFrames} from './replay_frames.js';

const city=JSON.parse(fs.readFileSync(new URL('../../engine/data/cards.json',import.meta.url))).L00146;
const A={t:'U',n:'공격',lv:1,st:'2 / 0 / 1',coin:'0 / 0 / 0',up:0,cost:{a:{},t:0}};
const cards={L:{n:'땅',t:'L',lp:1,prod:{a:{},t:1}},L00146:city,A,
  D:{...A,n:'방어',st:'1 / 0 / 9',coin:'+2C1 / +1C1 / +3C1'}};
const S=newGame({cards,decks:[Array(40).fill('L'),Array(40).fill('L')],seed:7,options:{frontInsert:true}});
S.attacker=0;
const [P,Q]=S.players;
for(const p of S.players)p.hand.fill(null);
P.hand[0]={id:'L00146',k:S.uid++};
const available=()=>legalActions(S).find(a=>a.t==='terrain');
for(const [t,water] of [[2,1],[3,0]]){
  P.soul={a:{물:water},t};
  assert.equal(available(),undefined);
}
P.soul={a:{물:1},t:3};
const [event]=act(S,available());
assert.deepEqual(P.soul,{a:{물:2},t:1});
assert.deepEqual(event.soul,{before:3,paid:{a:{물:1},t:3},produced:{a:{물:2},t:1},after:1});
function put(p,id){
  p.hand[0]={id,k:S.uid++};
  act(S,{t:'summon',h:0,slot:0});
}
put(P,'A');put(P,'A');act(S,{t:'ready'});put(Q,'D');
const d=Q.field[0];
S.rng.next=()=>0.1;
const frames=replayFrames(act(S,{t:'ready'},{captureReplay:true}),cards);
const coins=frames.filter(f=>f.kind==='coin');
assert.deepEqual(coins.map(f=>[f.cards[1].rolled,f.cards[1].stats]),[[true,[3,1,12]],[false,[3,1,11]]]);
assert.notEqual(coins[0].cards[0].key,coins[1].cards[0].key);
const deaths=frames.filter(f=>f.kind==='destroy');
assert.deepEqual(deaths.map(f=>f.cards[1].stats),[[3,1,11],[3,1,10]]);
for(const f of deaths){
  assert.equal(f.cards[1].key,d.card.k);
  assert.ok(f.cards[0].stats[2]<=0);
}
assert.deepEqual([S.turn,...['ap','dp','hp'].map(k=>stat(d,k))],[2,1,0,9]);
console.log('PASS 심해도시 비용·생산, 동일 공격 카드 2장, 반격 처치 후 스탯 유지, 다음 턴 초기화');
