// Pointer-event 대역 시험: 390px 좌표를 사용하지만 실제 브라우저/터치 장치 시험은 아님.
import assert from 'node:assert/strict';
import { bindCardDrag, dropAction } from './drag.js';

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
const targets=[...field,land,enchant,enemy];
const node=fake(10,340,55,90),body=fake();
let hit=null,actions=[],executed=[],taps=0;
globalThis.document={body,elementFromPoint:()=>hit};
const event=(type,x,y)=>({pointerId:1,pointerType:type,isPrimary:true,button:0,clientX:x,clientY:y,preventDefault(){this.prevented=true;}});
const h={zone:'hand',p:0,i:0};
function run(type,source,legal,target,want){
  const card=fake(10,340,55,90);actions=legal;executed=[];hit=target?.element??null;
  bindCardDrag({element:card,source,targets:()=>targets,actions:()=>actions,execute:a=>executed.push(a),onTap:()=>taps++});
  card.events.pointerdown(event(type,30,365));
  const move=event(type,210,260);card.events.pointermove(move);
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
  const swap={t:'swap',slot:0,to:4};run(type,{zone:'field',p:0,i:4},[swap],field[0],swap);
  // Legal actions can change before release. Recheck rather than execute stale action.
  const card=fake();executed=[];actions=[terrain];hit=land.element;
  bindCardDrag({element:card,source:h,targets:()=>targets,actions:()=>actions,execute:a=>executed.push(a),onTap:()=>taps++});
  card.events.pointerdown(event(type,20,360));card.events.pointermove(event(type,20,200));actions=[];
  card.events.pointerup(event(type,20,200));assert.deepEqual(executed,[]);
  // A short tap remains a tap.
  actions=[terrain];const before=taps;card.events.pointerdown(event(type,20,360));
  card.events.pointerup(event(type,21,361));card.events.click(event(type,21,361));assert.equal(taps,before+1);
  // Cancellation clears ghost/highlight and never submits.
  card.events.pointerdown(event(type,20,360));card.events.pointermove(event(type,20,200));card.events.pointercancel();
  assert.equal(body.children.length,0);assert.deepEqual(executed,[]);
  console.log(type+': 유닛·마법·아이템·지형·인챈트·필드 교환, 잘못된 위치·취소·짧은 탭 통과');
}
