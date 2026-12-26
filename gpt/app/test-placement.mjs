// 실제 엔진 + 앱 배치 제한 시험. 데이터/소울/핸드 세팅은 이 시험의 픽스처에서만 한다.
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { newGame, act, actor, legalActions } from '../../engine/game.js';
import { appActions, appAIAction, isPlacement } from './placement.js';

const get = n => readFile(new URL('../../engine/data/'+n+'.json',import.meta.url),'utf8').then(JSON.parse);
const [base,fx,ab,decks]=await Promise.all(['cards','effects','abilities','decks'].map(get));
const deck=decks.find(d=>String(d.no)==='2').cards.flatMap(([id,n])=>Array(n).fill(id));
const ids=['U02910','M00012','U02910','M00010','U02910','U02910'];
for(const side of [0,1]){
  const S=newGame({cards:structuredClone(base),effects:structuredClone(fx),abilities:structuredClone(ab),decks:[deck,deck],seed:31+side});
  S.attacker=side; // 시험에서 두 좌석 모두 동일한 준비 단계로 시작.
  assert.equal(actor(S),side);
  const P=S.players[side];
  P.hand=ids.map(id=>({id,k:S.uid++}));
  P.soul={t:100,a:Object.fromEntries(Object.keys(base).flatMap(id=>Object.keys(base[id].cost?.a||{})).map(k=>[k,100]))};
  const cards=P.hand.slice();
  for(let h=0;h<5;h++){
    const engine=legalActions(S).filter(a=>isPlacement(a)&&a.h===h);
    const offered=appActions(S).filter(a=>isPlacement(a)&&a.h===h);
    assert.equal(offered.length,1,'only one placement action');
    assert.equal(offered[0].slot,h,'first empty slot');
    // 컴퓨터가 엔진의 가장 뒤쪽 칸을 택했다고 가정해 동일한 앱 경로로 보정.
    const a=side===1?appAIAction(S,engine.at(-1)):offered[0];
    assert.deepEqual(a,offered[0]);
    act(S,a);
    assert.deepEqual(P.field.slice(0,h+1).map(u=>u.card.k),cards.slice(0,h+1).map(c=>c.k));
    assert.ok(P.field.slice(h+1).every(u=>!u));
  }
  assert.equal(appActions(S).filter(isPlacement).length,0);
  console.log(side===0?'사람: 1→2→3→4→5 성공 (유닛 3, 마법 2)':'컴퓨터: 뒤 칸 선택 보정, 1→2→3→4→5 성공 (유닛 3, 마법 2)');

  const original=P.field.map(u=>u.card.k);
  const ench=P.ench.slice();
  const souls=structuredClone(P.soul);
  const fieldSwap=legalActions(S).find(a=>a.t==='swap'&&a.slot===0&&a.to===4);
  assert.ok(fieldSwap);
  act(S,fieldSwap);
  assert.deepEqual(P.field.map(u=>u.card.k),[original[4],...original.slice(1,4),original[0]]);
  assert.deepEqual(P.field.map(u=>u.slot),[0,1,2,3,4]);
  assert.deepEqual(P.ench,ench);
  assert.deepEqual(P.soul,souls);
  assert.equal(S.log.at(-1).e,'fieldSwap');
  act(S,fieldSwap);
  assert.deepEqual(P.field.map(u=>u.card.k),original);
  assert.throws(()=>act(S,{t:'swap',slot:0,to:0}),/할 수 없는 행동/);
  const handSwap=legalActions(S).find(a=>a.t==='swap'&&a.h!=null);
  assert.ok(handSwap);
  const before=P.hand.slice();
  act(S,handSwap);
  assert.equal(P.hand[handSwap.h],before[handSwap.to]);
  assert.equal(P.hand[handSwap.to],before[handSwap.h]);
  assert.deepEqual(P.field.map(u=>u.card.k),original);
  console.log('필드 1↔5 교환 성공: 가운데 3장·인챈트·소울 유지, 핸드 교환도 정상');

  // 빈칸이 중간에 생긴 상황도 픽스처로 재현: 가장 앞 빈칸이 2번.
  P.field[1]=null;P.field[3]=null;
  assert.throws(()=>act(S,{t:'swap',slot:0,to:1}),/할 수 없는 행동/);
  const idx=P.hand.findIndex(Boolean);
  assert.ok(idx>=0);
  const gap=appActions(S).find(a=>isPlacement(a)&&a.h===idx);
  assert.equal(gap.slot,1);
  act(S,side===1?appAIAction(S,legalActions(S).filter(a=>isPlacement(a)&&a.h===idx).at(-1)):gap);
  assert.ok(P.field[1]&&!P.field[3]);
  console.log('중간 빈칸: 2번 우선 배치 성공');
}
