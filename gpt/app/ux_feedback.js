import {DRAW_CUE_START,DRAW_CUE_INTERVAL} from './battle_audio.js?v=20270102-placement-sfx';
// Presentation-only feedback from already displayed numeric values and public
// card instances. Never reads card rules, private opponent cards, or game RNG.
export const reducedMotion=()=>!!globalThis.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches;
export const numberDelta=(a,b)=>Number.isFinite(a)&&Number.isFinite(b)?b-a:0;
const rect=el=>{const r=el?.getBoundingClientRect?.();return r?.width&&r?.height?{left:r.left,top:r.top,width:r.width,height:r.height}:null;};
const values=root=>Array.from(root?.querySelectorAll?.('[data-ux-value]')||[]);
function valueKey(el){
  const own=el.closest?.('[data-ux-key]');
  return own?.dataset.uxKey?own.dataset.uxKey+':'+(el.dataset.uxStat||'value')+':'+(el.dataset.uxPart||''):null;
}
export function captureFeedback(root){
  const out=new Map();
  for(const el of values(root)){
    const key=valueKey(el);
    if(key)out.set(key,{value:Number(el.dataset.uxValue),at:Number(el.dataset.uxAt)||0,delta:Number(el.dataset.uxDelta)||0});
  }
  return out;
}
function highlight(el,delta,at,now,duration=1000){
  if(!delta||reducedMotion()||now-at>=duration)return;
  el.dataset.uxAt=String(at);el.dataset.uxDelta=String(delta);
  el.classList?.remove('ux-up','ux-down');void el.offsetWidth;el.classList?.add(delta>0?'ux-up':'ux-down');
  el.style?.setProperty('--ux-delay',-(now-at)+'ms');el.style?.setProperty('--ux-duration',duration+'ms');
  // Only public resource readouts use an additional signed delta.
  // Card stats glow in place, without adding any text or new elements.
  if(el.dataset.uxPart==='resource'){
    el.querySelector?.('.ux-number-delta')?.remove();
    const d=el.ownerDocument?.createElement('span');
    if(d){d.className='ux-number-delta';d.setAttribute('aria-hidden','true');d.textContent=(delta>0?'+':'−')+Math.abs(delta);el.append(d);}
  }
}
export function applyFeedback(root,before,now=performance.now(),duration=1000){
  if(!before?.size)return;
  for(const el of values(root)){
    const prev=before.get(valueKey(el));if(!prev)continue;
    const delta=numberDelta(prev.value,Number(el.dataset.uxValue));
    if(delta)highlight(el,delta,now,now,duration);
    else if(prev.delta)highlight(el,prev.delta,prev.at,now,duration);
  }
}
export function flashActorStats(root,prior,now=performance.now(),duration=500){
  if(!prior)return;
  for(const el of values(root)){
    const id=el.dataset.uxStat;
    const old=prior.find(x=>x.key===id);
    const delta=numberDelta(old?.value,Number(el.dataset.uxValue));
    if(delta)highlight(el,delta,now,now,duration);
  }
}
export function captureMoves(root){
  const cards=new Map(),decks=new Map();
  for(const el of root?.querySelectorAll?.('[data-ux-card]')||[]){
    const r=rect(el);if(r)cards.set(el.dataset.uxCard,{el,r,zone:el.dataset.zone,p:Number(el.dataset.player),index:Number(el.dataset.index)});
  }
  for(const el of root?.querySelectorAll?.('[data-summary-player]')||[]){
    const r=rect(el.querySelector?.('[data-stat="deck"]'));if(r)decks.set(Number(el.dataset.summaryPlayer),r);
  }
  return {cards,decks};
}
export function movementPlan(before,after,{drawSides=[],drawOnly=false}={}){
  const out=[];
  for(const [key,v] of after.cards){
    if(!v.r)continue;
    const old=before.cards.get(key);
    if(old&&!drawOnly){
      const a=old.r,b=v.r;
      if(Math.abs(a.left-b.left)+Math.abs(a.top-b.top)+Math.abs(a.width-b.width)>2)out.push({type:'move',key,from:a,to:b,el:v.el});
    }else if(!old&&v.zone==='hand'&&v.p===0&&drawSides.includes(0)&&before.decks.has(0)){
      out.push({type:'draw',key,from:before.decks.get(0),to:v.r,el:v.el});
    }
  }
  return out;
}
function transform(from,to){
  return 'translate('+(from.left+from.width/2-to.left-to.width/2)+'px,'+(from.top+from.height/2-to.top-to.height/2)+'px) scale('+Math.max(.2,Math.min(2,from.width/to.width))+','+Math.max(.2,Math.min(2,from.height/to.height))+')';
}
export function animateMoves(root,before,options){
  if(!before||reducedMotion())return 0;
  const plan=movementPlan(before,captureMoves(root),options);
  let longest=0,drawIndex=0;
  for(const m of plan){
    if(!m.el?.animate)continue;
    try{
      const ms=m.type==='draw'?360:300,delay=m.type==='draw'?DRAW_CUE_START+drawIndex++*DRAW_CUE_INTERVAL:0;
      m.el.animate([{transform:transform(m.from,m.to),opacity:.82},{transform:'none',opacity:1}],{duration:ms,delay,fill:'backwards',easing:'cubic-bezier(.2,.8,.25,1)'});
      longest=Math.max(longest,ms+delay);
    }catch{/* Optional animation. */}
  }
  return longest;
}
export function animateToAnchor(root,source,target){
  if(!source||!target||reducedMotion())return 0;
  const from=source.r,to=rect(target);if(!from||!to)return 0;
  // Source is a previously rendered, visible card only. The original is gone;
  // the clone is inert, not a second selectable card.
  const ghost=source.el.cloneNode?.(true);
  if(!ghost?.animate)return 0;
  ghost.classList.add('ux-motion-ghost');ghost.removeAttribute('id');ghost.setAttribute('aria-hidden','true');ghost.setAttribute('inert','');
  for(const e of [ghost,...(ghost.querySelectorAll?.('[id],[data-ux-card],[data-ux-key],[data-public-key],[data-public-card]')||[])]){
    for(const attr of ['id','data-ux-card','data-ux-key','data-public-key','data-public-card'])e.removeAttribute(attr);
  }
  Object.assign(ghost.style,{left:from.left+'px',top:from.top+'px',width:from.width+'px',height:from.height+'px'});
  root.append(ghost);
  try{
    const a=ghost.animate([{transform:'none',opacity:1},{transform:transform(to,from),opacity:.05}],{duration:320,easing:'ease-in',fill:'forwards'});
    a.onfinish=a.oncancel=()=>ghost.remove();
    setTimeout(()=>ghost.remove(),400);return 320;
  }catch{ghost.remove();return 0;}
}
export function logCardId(e,cards){
  if(!e||e.hidden)return null;
  const type=cards[e.id]?.t;
  if(e.e==='magic'&&type==='M'&&[0,1].includes(e.p))return e.id;
  if(e.e==='enchant'&&type==='E'&&[0,1].includes(e.owner))return e.id;
  if(e.e==='skill'&&type==='U'&&e.n>0&&[0,1].includes(e.p))return e.id;
  if(e.e==='shadow'&&type==='U'&&[0,1].includes(e.p))return e.id;
  return null;
}
export function resultFacts(S){
  return {title:S.winner===0?'승리':S.winner===1?'패배':'무승부',turn:S.turn,life:S.players.map(p=>p.life),
    destroyed:S.log.filter(e=>e.e==='destroy'&&e.p===1&&S.cards[e.id]?.t==='U').length};
}
