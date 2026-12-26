// 드래그 대상과 엔진이 제공한 행동을 연결한다. 게임 상태는 직접 수정하지 않는다.
export function dropAction(actions, source, target) {
  if (!source || !target || source.p !== 0) return null;
  if (source.zone === 'field') {
    if (target.zone !== 'field' || target.p !== 0 || target.i === source.i) return null;
    const lo = Math.min(source.i,target.i), hi = Math.max(source.i,target.i);
    return actions.find(a=>a.t==='swap'&&a.h==null&&a.slot===lo&&a.to===hi) || null;
  }
  if (source.zone !== 'hand') return null;
  return actions.find(a=>{
    if(a.h!==source.i) return false;
    if(a.t==='summon'||a.t==='magic')return target.zone==='field'&&target.p===0;
    if(a.t==='item')return target.zone==='field'&&target.p===0&&target.i===a.slot;
    if(a.t==='terrain')return target.zone==='back'&&target.p===0;
    if(a.t==='enchant')return target.zone==='enchant'&&target.p===0;
    return false;
  })||null;
}

// Pointer Events: 터치/마우스 공통, 임계 거리를 넘으면 클릭 대신 드래그.
export function bindCardDrag({element,source,targets,actions,execute,onTap}) {
  let gesture=null, suppressClick=false;
  const cleanup=()=>{
    const g=gesture;if(!g)return;
    gesture=null;
    for(const t of g.valid)t.element.classList.remove('drop-valid','drop-hover');
    g.ghost?.remove();
    document.body.classList.remove('card-dragging');
    if(element.hasPointerCapture?.(g.id))element.releasePointerCapture(g.id);
  };
  element.addEventListener('pointerdown',e=>{
    if(gesture||!e.isPrimary||e.button!==0)return;
    suppressClick=false;
    const valid=targets().filter(t=>dropAction(actions(),source,t.ref));
    if(!valid.length)return;
    gesture={id:e.pointerId,x:e.clientX,y:e.clientY,valid,drag:false};
    element.setPointerCapture?.(e.pointerId);
  });
  element.addEventListener('pointermove',e=>{
    const g=gesture;if(!g||e.pointerId!==g.id)return;
    if(!g.drag&&Math.hypot(e.clientX-g.x,e.clientY-g.y)<8)return;
    e.preventDefault();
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
    if(!g.drag){cleanup();return;}
    e.preventDefault();
    // 캡처된 pointerup의 target 대신 실제 손가락 아래 요소를 판정한다.
    const hit=document.elementFromPoint(e.clientX,e.clientY);
    const target=g.valid.find(t=>hit&&t.element.contains(hit));
    const a=target&&dropAction(actions(),source,target.ref);
    cleanup();
    // 브라우저의 후속 click으로 확대 창이 열리는 것을 차단한다.
    suppressClick=true; setTimeout(()=>{suppressClick=false;},400);
    if(a)execute(a);
  });
  element.addEventListener('pointercancel',cleanup);
  element.addEventListener('lostpointercapture',cleanup);
  element.addEventListener('dragstart',e=>e.preventDefault());
  element.addEventListener('click',ev=>{if(suppressClick){ev.preventDefault();return;}onTap();});
}
