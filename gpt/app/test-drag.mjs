// Pointer-event 대역 시험: 390px 좌표를 사용하지만 실제 브라우저/터치 장치 시험은 아님.
import assert from 'node:assert/strict';
import { bindCardDrag, dropAction, quickPlacementAction, DOUBLE_TAP_MS, LONG_PRESS_MS } from './drag.js';

function fake(x=0,y=0,w=55,h=85){
  const classes=new Set();
  return {style:{},children:[],events:{},captured:null,
    classList:{add:(...a)=>a.forEach(v=>classes.add(v)),remove:(...a)=>a.forEach(v=>classes.delete(v)),
      contains:v=>classes.has(v),toggle:(v,on)=>on?classes.add(v):classes.delete(v)},
    getBoundingClientRect:()=>({left:x,top:y,width:w,height:h}),
    addEventListener(k,f){this.events[k]=f},setPointerCapture(id){this.captured=id},
    hasPointerCapture(id){return this.captured===id},releasePointerCapture(){this.captured=null},
    append(e){this.children.push(e);e.parent=this},remove(){if(this.parent)this.parent.children=this.parent.children.filter(e=>e!==this)},
    cloneNode(){return fake(x,y,w,h)},setAttribute(){},removeAttribute(){},contains(e){return e===this||this.children.includes(e)}
  };
}
const field=Array.from({length:5},(_,i)=>({element:fake(10+i*74,220,67,100),ref:{zone:'field',p:0,i}}));
const land={element:fake(10,170,370,30),ref:{zone:'back',p:0}};
const enchant={element:fake(10,455,370,32),ref:{zone:'enchant',p:0}};
const enemy={element:fake(10,540,67,100),ref:{zone:'field',p:1,i:0}};
const grave={element:fake(10,170,58,60),ref:{zone:'grave',p:0}};
const enemyGrave={element:fake(10,120,58,60),ref:{zone:'grave',p:1}};
const hand=Array.from({length:6},(_,i)=>({element:fake(10+i*60,340,55,90),ref:{zone:'hand',p:0,i}}));
const enemyHand={element:fake(10,10,55,90),ref:{zone:'hand',p:1,i:5}};
const targets=[...field,land,enchant,enemy,grave,enemyGrave,...hand,enemyHand];
const node=fake(10,340,55,90),body=fake();
let hit=null,actions=[],executed=[],taps=0;
globalThis.document={body,elementFromPoint:()=>hit};
const event=(type,x,y,timeStamp=0)=>({timeStamp,pointerId:1,pointerType:type,isPrimary:true,button:0,clientX:x,clientY:y,preventDefault(){this.prevented=true;}});
const h={zone:'hand',p:0,i:0};
function run(type,source,legal,target,want){
  const card=fake(10,340,55,90);actions=legal;executed=[];hit=target?.element??null;
  bindCardDrag({element:card,source,targets:()=>targets,actions:()=>actions,execute:a=>executed.push(a),onTap:()=>taps++});
  card.events.pointerdown(event(type,30,365));
  const move=event(type,210,260,200);card.events.pointermove(move);
  assert.equal(move.prevented,true);assert.equal(body.classList.contains('card-dragging'),true);
  assert.equal(body.children.length,1);assert.equal(body.children[0].style.left,'210px');
  assert.equal(body.children[0].style.top,'260px');
  for(const t of targets)assert.equal(t.element.classList.contains('drop-valid'),!!dropAction(legal,source,t.ref));
  card.events.pointerup(event(type,210,260));
  assert.deepEqual(executed,want?[want]:[]);
  assert.equal(body.children.length,0);assert.equal(body.classList.contains('card-dragging'),false);
  assert.ok(targets.every(t=>!t.element.classList.contains('drop-valid')));
  const before=taps;card.events.click(event(type,210,260));assert.equal(taps,before,'drag must not open detail');
  return card;
}
for(const type of ['touch','mouse']){
  for(const a of [{t:'summon',h:0,slot:0},{t:'magic',h:0,slot:1}]){
    run(type,h,[a],field[4],a);
    run(type,h,[a],enemy,null);
  }
  const item={t:'item',h:0,slot:2};
  run(type,h,[item],field[2],item);run(type,h,[item],field[0],null);
  const terrain={t:'terrain',h:0};run(type,h,[terrain],land,terrain);
  const enc={t:'enchant',h:0};run(type,h,[enc],enchant,enc);
  const burn={t:'burn',h:0};run(type,h,[burn],grave,burn);run(type,h,[burn],enemyGrave,null);run(type,h,[burn],land,null);
  for(const [zone,t] of [['field','burnField'],['back','burnTerrain']]){
    const spec={t,slot:2},src={zone,p:0,i:2};
    run(type,src,[spec],grave,spec);run(type,src,[spec],enemyGrave,null);
    assert.equal(dropAction([spec],{...src,p:1},grave.ref),null);
    assert.equal(dropAction([spec],{...src,i:1},grave.ref),null);
  }
  const swap={t:'swap',slot:0,to:4};run(type,{zone:'field',p:0,i:4},[swap],field[0],swap);
  const handSwap={t:'swap',h:0,to:5};
  run(type,h,[handSwap],hand[5],handSwap);
  run(type,{zone:'hand',p:0,i:5},[handSwap],hand[0],handSwap);
  run(type,h,[handSwap],hand[0],null);
  run(type,h,[handSwap],enemyHand,null);
  run(type,h,[handSwap],field[4],null);
  assert.equal(dropAction([swap],h,hand[5].ref),null);
  assert.equal(dropAction([handSwap],h,{zone:'hand',p:0,i:2}),null);
  // Legal actions can change before release. Recheck rather than execute stale action.
  const card=fake();executed=[];actions=[terrain];hit=land.element;
  bindCardDrag({element:card,source:h,targets:()=>targets,actions:()=>actions,execute:a=>executed.push(a),onTap:()=>taps++});
  card.events.pointerdown(event(type,20,360));card.events.pointermove(event(type,20,200,200));actions=[];
  card.events.pointerup(event(type,20,200));assert.deepEqual(executed,[]);
  // A short tap remains a tap.
  actions=[terrain];const before=taps;card.events.pointerdown(event(type,20,360));
  card.events.pointerup(event(type,21,361));card.events.click(event(type,21,361));assert.equal(taps,before+1);
  // Cancellation clears ghost/highlight and never submits.
  card.events.pointerdown(event(type,20,360));card.events.pointermove(event(type,20,200,200));card.events.pointercancel();
  assert.equal(body.children.length,0);assert.deepEqual(executed,[]);
  console.log(type+': 유닛·마법·아이템·지형·인챈트·필드/핸드 교환, 잘못된 위치·취소·짧은 탭 통과');
}


// Gesture discrimination, including unplayable cards and scroll cancellation.
const delay=ms=>new Promise(resolve=>setTimeout(resolve,ms));
for(const type of ['touch','mouse']){
  const card=fake();let short=0,long=0,quick=0;
  actions=[{t:'terrain',h:0}];executed=[];hit=land.element;
  bindCardDrag({element:card,source:h,targets:()=>targets,actions:()=>actions,
    execute:a=>executed.push(a),onTap:()=>short++,onLongPress:()=>long++,
    onDoubleTap:()=>{quick++;const a=quickPlacementAction(actions,h);if(a)executed.push(a);}});
  const press=(x=20,y=360)=>card.events.pointerdown(event(type,x,y));
  const release=(x=20,y=360)=>{card.events.pointerup(event(type,x,y));card.events.click(event(type,x,y));};
  press();release();assert.equal(short,0);press();release();
  assert.equal(quick,1);assert.deepEqual(executed,[{t:'terrain',h:0}]);assert.equal(short,0);
  await delay(DOUBLE_TAP_MS+20);assert.equal(short,0);
  press();release();await delay(DOUBLE_TAP_MS+20);assert.equal(short,1);
  // Mouse and touch enchant double tap execute the engine's exact action once.
  actions=[{t:'enchant',h:0}];press();release();press();release();
  assert.equal(quick,2);assert.deepEqual(executed,[{t:'terrain',h:0},{t:'enchant',h:0}]);
  // Reset local gesture counters so the general regression cases remain unchanged.
  quick=1;executed=[{t:'terrain',h:0}];
  // Long press works even when the engine permits no action.
  actions=[];press();await delay(LONG_PRESS_MS+700);assert.equal(long,1);release();
  assert.equal(short,1);assert.equal(quick,1);
  // Long press on the second contact cancels the pending first tap.
  press();release();press();await delay(LONG_PRESS_MS+20);release();
  assert.equal(long,2);assert.equal(short,1);assert.equal(quick,1);
  // Start with a legal action, then remove it before the second tap.
  actions=[{t:'summon',h:0,slot:0}];press();release();actions=[];press();release();
  assert.equal(quick,2);assert.equal(executed.length,1);
  // Drag, even after a short tap, must not queue a tap or hold.
  actions=[{t:'terrain',h:0}];press();release();press();
  card.events.pointermove(event(type,55,220,200));release(55,220);
  await delay(LONG_PRESS_MS+20);assert.equal(short,1);assert.equal(long,2);
  assert.deepEqual(executed,[{t:'terrain',h:0},{t:'terrain',h:0}]);
  // Fast keyboard activation does not wait for an additional click.
  press();card.events.pointercancel();press();card.events.pointerup(event(type,20,360));
  card.events.click({detail:0,preventDefault(){}}); // physical pointer already pending, so defer
  await delay(DOUBLE_TAP_MS+20);assert.equal(short,2);
  card.events.click({detail:0,preventDefault(){}});assert.equal(short,3);
  console.log(type+': 더블 탭·단일 탭·길게 누르기·드래그 구분 통과');
}
const base=[{t:'terrain',h:0},{t:'summon',h:1,slot:0},{t:'magic',h:2,slot:0},{t:'item',h:3,slot:4},{t:'enchant',h:4},{t:'burn',h:5}];
for(let i=0;i<6;i++)assert.equal(quickPlacementAction(base,{...h,i}),(i<3||i===4)?base[i]:null);
assert.equal(quickPlacementAction(base,{...h,p:1}),null);
assert.equal(quickPlacementAction(base,{...h,zone:'field'}),null);
// Unplayable/scrollable card can be held without any legal drop targets.
const passive=fake();let passiveHolds=0,passiveTaps=0;
bindCardDrag({element:passive,onTap:()=>passiveTaps++,onLongPress:()=>passiveHolds++});
passive.events.pointerdown(event('touch',10,10));passive.events.pointermove(event('touch',80,10));
passive.events.pointerup(event('touch',80,10));passive.events.click(event('touch',80,10));
await delay(LONG_PRESS_MS+20);assert.equal(passiveHolds,0);assert.equal(passiveTaps,0);
passive.events.pointerdown(event('touch',10,10));await delay(LONG_PRESS_MS+20);
assert.equal(passiveHolds,1);passive.events.pointerup(event('touch',10,10));passive.events.click(event('touch',10,10));assert.equal(passiveTaps,0);
console.log('더블 탭 허용 행동 및 스크롤 가능한 카드 길게 누르기 통과');

// Touch on own draggable cards: quick vertical swipes pan the page, without a drop or detail.
{
  const card=fake();let scroll=0,short=0,long=0,quick=0;executed=[];actions=[{t:'burn',h:0}];hit=grave.element;
  bindCardDrag({element:card,source:h,targets:()=>targets,actions:()=>actions,execute:a=>executed.push(a),
    onTap:()=>short++,onLongPress:()=>long++,onDoubleTap:()=>quick++,scrollPage:dy=>{scroll+=dy;}});
  card.events.pointerdown(event('touch',30,365,0));
  card.events.pointermove(event('touch',31,345,35));
  card.events.pointermove(event('touch',31,305,60));
  card.events.pointerup(event('touch',31,305,90));card.events.click(event('touch',31,305,90));
  assert.equal(scroll,60);assert.equal(body.children.length,0);assert.deepEqual(executed,[]);
  assert.equal(body.classList.contains('card-dragging'),false);
  card.events.pointerdown(event('touch',30,365,100));
  card.events.pointermove(event('touch',30,405,130));
  card.events.pointerup(event('touch',30,405,180));card.events.click(event('touch',30,405,180));
  assert.equal(scroll,20);assert.deepEqual(executed,[]);
  await delay(LONG_PRESS_MS+20);assert.deepEqual([short,long,quick],[0,0,0]);
  // Pause then move: the same vertical path is a card drag, not a scroll.
  card.events.pointerdown(event('touch',30,365,1000));
  card.events.pointermove(event('touch',30,305,1200));
  assert.equal(body.children.length,1);
  card.events.pointerup(event('touch',30,305,1250));card.events.click(event('touch',30,305,1250));
  assert.deepEqual(executed,[{t:'burn',h:0}]);assert.equal(scroll,20);
  assert.equal(body.children.length,0);assert.deepEqual([short,long,quick],[0,0,0]);
  // A quick diagonal drag is still possible without waiting.
  card.events.pointerdown(event('touch',30,365,1300));
  card.events.pointermove(event('touch',130,320,1330));
  card.events.pointerup(event('touch',130,320,1350));card.events.click(event('touch',130,320,1350));
  assert.equal(executed.length,2);assert.equal(scroll,20);
  console.log('손가락 빠른 위·아래 스크롤, 잠깐 누른 뒤 수직 드래그, 바로 대각선 드래그 통과');
}

// Quick horizontal swipe of overflowing terrain list scrolls; pause then drag burns.
{
  const card=fake(),lands={scrollWidth:600,clientWidth:300,scrollLeft:0};
  card.closest=()=>lands;actions=[{t:'burnTerrain',slot:1}];executed=[];hit=grave.element;
  bindCardDrag({element:card,source:{zone:'back',p:0,i:1},targets:()=>targets,actions:()=>actions,execute:a=>executed.push(a)});
  card.events.pointerdown(event('touch',130,170,0));card.events.pointermove(event('touch',35,170,40));card.events.pointerup(event('touch',35,170,90));
  assert.equal(lands.scrollLeft,95);assert.deepEqual(executed,[]);
  card.events.pointerdown(event('touch',130,170,1000));card.events.pointermove(event('touch',35,170,1200));card.events.pointerup(event('touch',35,170,1250));
  assert.deepEqual(executed,actions);
}
