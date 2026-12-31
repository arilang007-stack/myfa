// 드래그 대상과 엔진이 제공한 행동을 연결한다. 게임 상태는 직접 수정하지 않는다.
export function dropAction(actions, source, target) {
  if (!source || !target || source.p !== 0) return null;
  if(target.zone==='grave'&&target.p===0){
    const type=source.zone==='field'?'burnField':source.zone==='back'?'burnTerrain':null;
    if(type)return actions.find(a=>a.t===type&&a.slot===source.i)||null;
  }
  if (source.zone === 'field') {
    if (target.zone !== 'field' || target.p !== 0 || target.i === source.i) return null;
    const lo = Math.min(source.i,target.i), hi = Math.max(source.i,target.i);
    return actions.find(a=>a.t==='swap'&&a.h==null&&a.slot===lo&&a.to===hi) || null;
  }
  if (source.zone !== 'hand') return null;
  // The engine stores a hand swap in ascending order regardless of the drag direction.
  if(target.zone==='hand'){
    if(target.p!==0||target.i===source.i)return null;
    const lo=Math.min(source.i,target.i),hi=Math.max(source.i,target.i);
    return actions.find(a=>a.t==='swap'&&a.slot==null&&a.h===lo&&a.to===hi)||null;
  }
  return actions.find(a=>{
    if(a.h!==source.i) return false;
    if(a.t==='summon'||a.t==='magic')return target.zone==='field'&&target.p===0;
    if(a.t==='item')return target.zone==='field'&&target.p===0&&target.i===a.slot;
    if(a.t==='terrain')return target.zone==='back'&&target.p===0;
    if(a.t==='enchant')return target.zone==='enchant'&&target.p===0;
    if(a.t==='burn')return target.zone==='grave'&&target.p===0;
    return false;
  })||null;
}

// Only the engine-approved, app-filtered placement action can be used by a double tap.
export function quickPlacementAction(actions,source) {
  if(source?.p!==0||source.zone!=='hand')return null;
  return actions.find(a=>a.h===source.i&&['terrain','summon','magic','enchant'].includes(a.t))||null;
}

export const DOUBLE_TAP_MS=300, LONG_PRESS_MS=500, TOUCH_DRAG_PAUSE_MS=130;
const eventTime=e=>Number.isFinite(e.timeStamp)?e.timeStamp:performance.now();
// Pointer Events: a drag cancels tap/hold; a hold only opens information.
// Keyboard/programmatic clicks remain immediate. Double-tap candidates defer the first physical click.
export function bindCardDrag({element,source,targets=()=>[],actions=()=>[],execute=()=>{},onTap,onLongPress=onTap,onDoubleTap,scrollPage=dy=>window.scrollBy(0,dy)}) {
  let gesture=null,pendingTap=null,secondClick=false,pointerClick=false,suppressClick=false;
  const current=()=>element.isConnected!==false;
  const clearTap=()=>{if(pendingTap!==null)clearTimeout(pendingTap);pendingTap=null;};
  const suppress=()=>{suppressClick=true;};
  const cleanup=()=>{
    const g=gesture;if(!g)return;
    gesture=null;clearTimeout(g.hold);
    for(const t of g.valid)t.element.classList.remove('drop-valid','drop-hover');
    g.ghost?.remove();
    if(g.drag)document.body.classList.remove('card-dragging');
    if(element.hasPointerCapture?.(g.id))element.releasePointerCapture(g.id);
  };
  const cancel=()=>{if(gesture){clearTap();cleanup();suppress();}};
  element.addEventListener('pointerdown',e=>{
    if(gesture||!e.isPrimary||e.button!==0)return;
    suppressClick=false;pointerClick=false;secondClick=false;
    const second=pendingTap!==null;clearTap();
    const valid=targets().filter(t=>dropAction(actions(),source,t.ref));
    const g={id:e.pointerId,x:e.clientX,y:e.clientY,lastY:e.clientY,lastX:e.clientX,started:eventTime(e),touch:e.pointerType==='touch',valid,drag:false,scroll:false,moved:false,second};
    gesture=g;
    // Capture own hand/field gestures, but let scrollable terrain/enchant rows pan normally.
    if(valid.length)element.setPointerCapture?.(e.pointerId);
    g.hold=setTimeout(()=>{
      if(gesture!==g||g.moved)return;
      cleanup();suppress();if(current())onLongPress?.();
    },LONG_PRESS_MS);
  });
  element.addEventListener('pointermove',e=>{
    const g=gesture;if(!g||e.pointerId!==g.id)return;
    const dx=e.clientX-g.x,dy=e.clientY-g.y;
    if(!g.moved&&Math.hypot(dx,dy)<8)return;
    if(!g.moved){
      // A quick vertical touch swipe scrolls even when started on a draggable card.
      // Pause briefly before lifting a card vertically; diagonal/horizontal drags and mouse stay immediate.
      const quick=g.touch&&g.valid.length>0&&eventTime(e)-g.started<TOUCH_DRAG_PAUSE_MS;
      g.scroll=quick&&Math.abs(dy)>Math.abs(dx)*1.3;
      const lands=source?.zone==='back'?element.closest?.('.land-list'):null;
      g.scrollX=quick&&lands&&lands.scrollWidth>lands.clientWidth&&Math.abs(dx)>Math.abs(dy)*1.3?lands:null;
      g.moved=true;clearTimeout(g.hold);clearTap();
    }
    if(!g.valid.length)return; // native pan on read-only/empty/scrollable cards
    e.preventDefault();
    if(g.scrollX){g.scrollX.scrollLeft+=g.lastX-e.clientX;g.lastX=e.clientX;return;}
    if(g.scroll){
      scrollPage(g.lastY-e.clientY);g.lastY=e.clientY;return;
    }
    if(!g.drag){
      g.drag=true;
      g.ghost=element.cloneNode(true);
      g.ghost.removeAttribute('id');g.ghost.setAttribute('aria-hidden','true');g.ghost.tabIndex=-1;
      g.ghost.classList.add('drag-ghost');g.ghost.style.width=element.getBoundingClientRect().width+'px';
      document.body.append(g.ghost);document.body.classList.add('card-dragging');
      for(const t of g.valid)t.element.classList.add('drop-valid');
    }
    g.ghost.style.left=e.clientX+'px';g.ghost.style.top=e.clientY+'px';
    const hit=document.elementFromPoint(e.clientX,e.clientY);
    for(const t of g.valid)t.element.classList.toggle('drop-hover',!!hit&&t.element.contains(hit));
  });
  element.addEventListener('pointerup',e=>{
    const g=gesture;if(!g||e.pointerId!==g.id)return;
    if(!g.drag){
      cleanup();
      if(g.moved){suppress();return;}
      pointerClick=true;secondClick=g.second;return;
    }
    e.preventDefault();
    const hit=document.elementFromPoint(e.clientX,e.clientY);
    const target=g.valid.find(t=>hit&&t.element.contains(hit));
    const a=target&&dropAction(actions(),source,target.ref);
    cleanup();suppress();
    if(a&&current())execute(a);
  });
  element.addEventListener('pointercancel',cancel);
  element.addEventListener('lostpointercapture',cancel);
  element.addEventListener('pointerleave',()=>{if(gesture&&!element.hasPointerCapture?.(gesture.id))cancel();});
  element.addEventListener('dragstart',e=>e.preventDefault());
  element.addEventListener('contextmenu',e=>e.preventDefault());
  element.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){clearTap();suppressClick=false;secondClick=false;pointerClick=false;}});
  element.addEventListener('click',ev=>{
    if(suppressClick){suppressClick=false;ev.preventDefault();return;}
    if(!current())return;
    const physical=pointerClick||ev.detail>0;pointerClick=false;
    if(!onDoubleTap||!physical){clearTap();secondClick=false;onTap?.();return;}
    if(secondClick||pendingTap!==null){clearTap();secondClick=false;onDoubleTap();return;}
    pendingTap=setTimeout(()=>{pendingTap=null;if(current())onTap?.();},DOUBLE_TAP_MS);
  });
}
