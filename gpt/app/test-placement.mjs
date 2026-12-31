// 실제 엔진 + 앱 배치 제한 시험. 데이터/소울/핸드 세팅은 이 시험의 픽스처에서만 한다.
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { newGame, act, actor, legalActions, hooks } from '../../engine/game.js';
import { appActions, appAIAction, isPlacement } from './placement.js';
import { dropAction, quickPlacementAction } from './drag.js';
import { playTurn } from '../../engine/ai.js';
import { assertState } from '../../engine/test/state_audit.mjs';

const get = n => readFile(new URL('../../engine/data/'+n+'.json',import.meta.url),'utf8').then(JSON.parse);
const [base,fx,ab,decks]=await Promise.all(['cards','effects','abilities','decks'].map(get));
const deck=decks.find(d=>String(d.no)==='2').cards.flatMap(([id,n])=>Array(n).fill(id));
const ids=['U02910','M00012','U02910','M00010','U02910','U02910'];
for(const side of [0,1]){
  const S=newGame({cards:structuredClone(base),effects:structuredClone(fx),abilities:structuredClone(ab),decks:[deck,deck],options:{frontInsert:true},seed:31+side});
  S.attacker=side; // 시험에서 두 좌석 모두 동일한 준비 단계로 시작.
  assert.equal(actor(S),side);
  const P=S.players[side];
  P.hand=ids.map(id=>({id,k:S.uid++}));
  P.soul={t:100,a:Object.fromEntries(Object.keys(base).flatMap(id=>Object.keys(base[id].cost?.a||{})).map(k=>[k,100]))};
  const cards=P.hand.slice();
  const handRef=i=>({zone:'hand',p:0,i});
  const swapFromDrag=(a,b)=>dropAction(appActions(S),handRef(a),handRef(b));
  const originalSoul=structuredClone(P.soul), originalLP=P.lp,originalPlaced=P.placed;
  const originalGrave=P.grave.length;
  assert.deepEqual(swapFromDrag(0,5),{t:'swap',h:0,to:5});
  act(S,swapFromDrag(0,5));
  assert.deepEqual(P.hand,[cards[5],...cards.slice(1,5),cards[0]]);
  assert.deepEqual(swapFromDrag(5,0),{t:'swap',h:0,to:5});
  act(S,swapFromDrag(5,0));
  assert.deepEqual(P.hand,cards);
  assert.equal(P.placed,originalPlaced);assert.equal(P.lp,originalLP);assert.deepEqual(P.soul,originalSoul);assert.equal(P.grave.length,originalGrave);
  console.log('핸드 1↔6번 드래그 교환: 사이 4장, 소울, LP, 셔플/배치 상태 유지');
  const enchantId=Object.keys(base).find(id=>base[id].t==='E');
  const marker={card:{id:enchantId,k:S.uid++},owner:side,keep:2,up:0,open:false,ok:false,placedTurn:S.turn};
  P.ench[0].push(marker);
  const enchSlot=P.ench[0], fixedEnch=P.ench.slice();
  for(let h=0;h<5;h++){
    const engine=legalActions(S).filter(a=>isPlacement(a)&&a.h===h);
    const offered=appActions(S).filter(a=>isPlacement(a)&&a.h===h);
    assert.equal(engine.length,1,'engine must offer only slot one');
    assert.equal(offered.length,1,'only one placement action');
    assert.equal(offered[0].slot,0,'first slot');
    // 컴퓨터가 엔진의 가장 뒤쪽 칸을 택했다고 가정해 동일한 앱 경로로 보정.
    const ref=handRef(h);
    const a=side===1?appAIAction(S,{...engine[0],slot:4}):quickPlacementAction(appActions(S),ref);
    assert.deepEqual(dropAction(appActions(S),ref,{p:0,zone:'field',i:4}),offered[0]);
    assert.deepEqual(a,offered[0]);
    const existing=P.field.filter(Boolean);
    assert.throws(()=>act(S,{...a,slot:4}),/할 수 없는 행동/);
    act(S,a);
    assert.deepEqual(P.field.slice(0,h+1).map(u=>u.card.k),cards.slice(0,h+1).reverse().map(c=>c.k));
    assert.deepEqual(P.field.slice(1,h+1),existing);
    existing.forEach((u,i)=>assert.equal(P.field[i+1],u));
    assert.deepEqual(P.field.slice(0,h+1).map(u=>u.slot),Array.from({length:h+1},(_,i)=>i));
    assert.equal(P.ench[0],enchSlot);assert.equal(P.ench[0][0],marker);assert.deepEqual(P.ench,fixedEnch);
    assert.ok(P.field.slice(h+1).every(u=>!u));
  }
  assert.equal(appActions(S).filter(isPlacement).length,0);
  console.log(side===0?'사람: 더블클릭 경로 5장 모두 1번 삽입, 기존 카드 순서 유지':'컴퓨터: 5장 모두 1번 삽입, 기존 카드 순서 유지');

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
  const handSwap=swapFromDrag(5,0);
  assert.ok(handSwap);
  const before=P.hand.slice();
  act(S,handSwap);
  assert.equal(P.hand[handSwap.h],before[handSwap.to]);
  assert.equal(P.hand[handSwap.to],before[handSwap.h]);
  assert.deepEqual(P.field.map(u=>u.card.k),original);
  assert.equal(P.hand[5],null);assert.equal(P.hand[0],cards[5]);
  assert.equal(swapFromDrag(1,2),null);
  console.log('필드 1↔5 교환 성공: 가운데 3장·인챈트·소울 유지, 핸드 빈칸 드래그 이동 정상');

  // 실제 엔진 제거 도구로 2·3번을 소각장에 보내 1·4·5번만 남은 상황을 만든다.
  const remaining=[P.field[0],P.field[3],P.field[4]];
  for(const j of [1,2])hooks(S).destroy(P,P.field[j],'effect');
  assert.deepEqual(P.field.map(u=>!!u),[true,false,false,true,true]);
  assert.throws(()=>act(S,{t:'swap',slot:0,to:1}),/할 수 없는 행동/);
  const idx=P.hand.findIndex(Boolean);
  assert.ok(idx>=0);
  const burned=P.hand[idx], beforeGrave=P.grave.length;
  const source={zone:'hand',p:0,i:idx};
  assert.equal(dropAction(legalActions(S),source,{zone:'grave',p:1}),null);
  assert.deepEqual(dropAction(legalActions(S),{zone:'field',p:0,i:0},{zone:'grave',p:0}),{t:'burnField',slot:0});
  const burn=dropAction(legalActions(S),source,{zone:'grave',p:0});
  assert.deepEqual(burn,{t:'burn',h:idx});
  act(S,burn);
  assert.equal(P.hand[idx],null);
  assert.equal(P.grave.length,beforeGrave+1);
  assert.equal(P.grave.at(-1),burned);
  assert.deepEqual(P.field,[...remaining,null,null]);
  assert.deepEqual(remaining.map(u=>u.slot),[0,1,2]);
  assert.deepEqual(P.ench,ench);
  console.log('1·4·5번 → 1·2·3번 자동 당김, 순서·고정 인챈트 유지, 소각장 드롭 정상');
  // 상대 필드에 효과로 구멍이 있는 경우에도 준비 단계 변경 전에 정리한다.
  const Q=S.players[1-side];
  const q1=hooks(S).summon(Q,'U02910',0,{}),q2=hooks(S).summon(Q,'U02910',3,{}),q3=hooks(S).summon(Q,'U02910',4,{});
  S.phase='atk';S.attacker=side;act(S,{t:'ready'});
  assert.deepEqual(Q.field,[q1,q2,q3,null,null]);
  assert.deepEqual(Q.field.slice(0,3).map(u=>u.slot),[0,1,2]);
  assert.equal(S.phase,'def');
  console.log('상대 필드도 준비 단계 변경 시 자동 당김');
}


// Every externally visible action boundary must be packed, including both AI players and effect-triggered moves.
let boundaries=0;
for(let i=0;i<100;i++){
  const expand=d=>d.cards.flatMap(([id,n])=>Array(n).fill(id));
  const S=newGame({cards:base,effects:fx,abilities:ab,decks:[expand(decks[i%decks.length]),expand(decks[(i*7+3)%decks.length])],seed:i+1,options:{frontInsert:true}});
  const check=state=>{
    assertState(state);
    for(const P of state.players){
      const n=P.field.filter(Boolean).length;
      assert.ok(P.field.slice(0,n).every(Boolean)&&P.field.slice(n).every(u=>!u),'중간 빈칸: '+i+'/'+state.turn+'/'+P.i);
      assert.ok(P.field.every((u,j)=>!u||u.slot===j),'슬롯 불일치');
    }
    boundaries++;
  };
  check(S);
  while(S.phase!=='over'&&S.turn<200)playTurn(S,{burnUnsupported:true,afterAction:check});
  assert.equal(S.phase,'over');
}
console.log('엔진 자동 대전 100판, '+boundaries+'회 행동 경계 빈칸/순번 검사 통과');
