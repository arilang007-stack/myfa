// 사용자 확정 코인 규칙 회귀 시험: node engine/test/coin_turn.mjs
import assert from 'node:assert/strict';
import { newGame, stat, act } from '../game.js';
import { handAdd } from '../hand.js';
const T = {
  L: { n:'땅', t:'L', lp:1, prod:{a:{},t:1} },
  U: { n:'공격', t:'U', lv:1, st:'1 / 0 / 9', coin:'0 / 0 / 0', up:0, cost:{a:{},t:1} },
  V: { n:'방어', t:'U', lv:1, st:'0 / 0 / 9', coin:'0 / 0 / 0', up:0, cost:{a:{},t:1} },
};
let k=900;
const card = id => ({id,k:k++});
function setup() {
  const S = newGame({cards:T,decks:[Array(40).fill('L'),Array(40).fill('L')],seed:7,options:{fixed:true}});
  S.attacker=0;
  for(const P of S.players){P.hand=Array(6).fill(null);P.soul={a:{},t:9};P.back=[card('L'),card('L')];}
  return S;
}
function put(S,p,id,slot){const h=handAdd(S.players[p],card(id));act(S,{t:'summon',h,slot});}
let count=0;
function eq(name,actual,expected){assert.deepEqual(actual,expected,name);count++;console.log('PASS',name);}
// 턴당 유닛별 코인 한 번: 첫 공격을 버틴 수비 유닛은 두 번째 공격에도 같은 판정과 피해를 유지한다.
{
  const S = setup();
  S.cards = { ...T, CA: { ...T.U, coin: '+1C1 / 0 / 0' }, CD: { ...T.V, st: '1 / 0 / 9', coin: '+2C1 / 0 / +3C1' } };
  put(S, 0, 'CA', 0); put(S, 0, 'CA', 1);
  act(S, { t: 'ready' }); put(S, 1, 'CD', 0);
  const defender = S.players[1].field[0], results = [0.1, 0.1, 0.9, 0.9, 0.1];
  let calls = 0, endStats;
  S.rng.next = () => results[calls++] ?? 0.9;
  const push = S.log.push.bind(S.log);
  S.log.push = e => { if (e.e === 'phase' && e.phase === 'battleEnd' && S.turn === 1) endStats = ['ap','dp','hp'].map(k => stat(defender,k)); return push(e); };
  act(S, { t: 'ready' });
  const f = S.log.filter(e => e.e === 'coin');
  eq('첫 턴 세 유닛 코인 RNG 호출 수', calls, 3);
  eq('첫 턴 대치별 판정 여부 및 코인 재사용', f.map(e => [e.a.rolled,e.a.f,e.d.rolled,e.d.f]), [[true,[1],true,[1]],[true,[0],false,[1]]]);
  eq('수비 유닛 AP·HP 유지 및 피해 누적', f.map(e => e.d.stats), [[3,0,12],[3,0,10]]);
  eq('전투 종료 시 수비 유닛 수치', endStats, [3,0,9]);
  eq('다음 턴 코인과 피해 초기화', [S.turn,defender.flips,stat(defender,'ap'),stat(defender,'hp')], [2,undefined,1,9]);
  const before = S.log.length;
  act(S, { t: 'ready' }); act(S, { t: 'ready' });
  const f2 = S.log.slice(before).find(e => e.e === 'coin');
  eq('다음 턴 새 코인 판정', [calls,f2.a.rolled,f2.a.f,f2.a.stats], [5,true,[0],[1,0,9]]);
}
console.log(count+' checks passed');
