import {loadCardFx,mappedUnitSprite,mappedSpellSprite} from './card_fx.js?v=20270101-spellimpact125';
// Presentation only: the engine has already resolved every event.
// Sprite names are visual choices, not a card-ID/effect-rule database.
const root=new URL('../../assets/fx/',import.meta.url);
const generic={start:'vs_fx',cast:'magicactive',enchant:'circle_fx',destroy:'destroy',
  equip:'itemactive',change:'magic_change',status:'magic_change',shadow:'shadow_skill',
  soulUp:'soul_up_l',soulDown:'soul_down_l',soulChange:'soul_ui_fx'};
const skillSprites={'흡혈공격':'bite','공포공격':'fear_fx','강한공포':'fear_fx',
  '석화공격':'stone_fx','아이스브레스':'iceattack','코인플레임':'flame'};
export function spriteForFrame(frame,rows){
  if(frame.kind==='spell-impact')return mappedSpellSprite(frame.castFrame,rows);
  const mapped=mappedUnitSprite(frame,rows);if(mapped)return mapped;
  const f=frame.fx;if(!f)return null;
  if(f.type==='hit'||f.type==='direct'){
    const source=frame.cards.find(c=>c.action==='strike'&&c.p===f.source);
    const live=source?.key!=null&&frame.board?.[source.p]?.field?.find(u=>u&&u.key===source.key&&u.id===source.id);
    // Only current, public skill names; no inference from the printed card.
    return (!f.counter&&skillSprites[live?.view?.skills?.attack])||(f.counter?'hit':'strike');
  }
  return generic[f.type]||null;
}
export function validFrames(sheet){
  if(!sheet||!Number.isInteger(sheet.w)||!Number.isInteger(sheet.h)||sheet.w<=0||sheet.h<=0)return [];
  return (sheet.frames||[]).filter(f=>Array.isArray(f)&&f.length===6&&f.every(Number.isFinite)&&
    f[2]>=0&&f[3]>=0&&f[4]>f[2]&&f[5]>f[3]&&f[4]<=sheet.w&&f[5]<=sheet.h);
}
// The supplied destruction sheet starts with four card-back turning frames;
 // the actual crack/explosion begins at the fifth. Do not draw the turning card
 // over the live face (nor replay an extra shrink/turn).
export function spriteFrames(name,sheet){
  const frames=validFrames(sheet);
  return name==='destroy'&&frames.length>=16?frames.slice(4):frames;
}
let atlas,readyAtlas;
const images=new Map(),readyImages=new Map();
function metadata(){
  return atlas??=fetch(new URL('fx.json',root)).then(r=>{if(!r.ok)throw Error('FX metadata');return r.json();}).then(a=>{readyAtlas=a;return a;}).catch(()=>null);
}
function image(name){
  if(!images.has(name))images.set(name,new Promise(resolve=>{
    const i=new Image();i.onload=()=>{readyImages.set(name,i);resolve(i);};i.onerror=()=>resolve(null);
    i.src=new URL(name+'.webp',root).href;
  }));
  return images.get(name);
}
export function warmSprites(){
  if(typeof Image==='undefined')return;
  // Nonblocking: unavailable artwork must never prevent a game from starting.
  void metadata().then(a=>{if(a)for(const name of new Set([...Object.values(generic),...Object.values(skillSprites),'strike','hit']))if(a[name])void image(name);});
  // Preload distinct sprite names for units and spells, never hidden card IDs.
  void Promise.all([metadata(),loadCardFx()]).then(([a,rows])=>{
    if(!a||!rows)return;
    const names=new Set(Object.values(rows).map(row=>row[0]));
    for(const name of names)if(name&&a[name])void image(name);
  });
}
export async function playSprite(layer,frame,duration){
  let name=spriteForFrame(frame);
  if(!name||typeof Image==='undefined'||typeof requestAnimationFrame==='undefined'||
    globalThis.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches)return;
  const started=performance.now();
  const destroying=frame.fx?.type==='destroy';
  const impact=destroying||['hit','direct','spell-impact'].includes(frame.kind);
  let a,img;
  if(impact){
    // Contact is time-critical: never wait for a late network request. Use a
    // warmed sprite, the legacy sprite, or the existing CSS impact immediately.
    a=readyAtlas;img=readyImages.get(name);
    const ready=(n,i)=>i&&validFrames(a?.[n]).length&&i.naturalWidth===a[n].w&&i.naturalHeight===a[n].h;
    if(!ready(name,img)){
      if(a?.[name])void image(name);
      name=spriteForFrame(frame,null);img=readyImages.get(name);
      if(!ready(name,img))return;
    }
  }else [a,img]=await Promise.all([metadata(),image(name)]);
  const sheet=a?.[name],frames=spriteFrames(name,sheet);
  if(!img||!frames.length||!layer.isConnected||img.naturalWidth!==sheet.w||img.naturalHeight!==sheet.h)return;
  const canvas=document.createElement('canvas'),ctx=canvas.getContext?.('2d');
  if(!ctx)return;
  const width=Math.max(...frames.map(f=>f[4]-f[2])),height=Math.max(...frames.map(f=>f[5]-f[3]));
  canvas.width=width;canvas.height=height;canvas.className='fx-sprite';
  canvas.setAttribute('aria-hidden','true');canvas.dataset.sprite=name;
  const life=duration*.92;
  let clock=null;
  function draw(now){
    if(!layer.isConnected)return;
    const progress=clock?Number(clock.currentTime||0)/life:(now-started)/life;
    if(progress>=1){canvas.hidden=true;return;}
    const f=frames[Math.max(0,Math.min(frames.length-1,Math.floor(progress*frames.length)))];
    const [,,x,y,r,b]=f,w=r-x,h=b-y;
    ctx.clearRect(0,0,width,height);ctx.drawImage(img,x,y,w,h,(width-w)/2,(height-h)/2,w,h);
    if(!canvas.isConnected){layer.append(canvas);layer.dataset.spriteActive='1';
      if((destroying||frame.kind==='spell-impact')&&canvas.animate)clock=canvas.animate([{opacity:1},{opacity:1}],{duration:life,fill:'both'});
    }
    requestAnimationFrame(draw);
  }
  draw(performance.now());
}

// The spell aura and the actual target impact are independent. Only an already
// mapped public cast can open this overlay; no target ID is used for art/sound.
export const hasSpellImpact=frame=>!!mappedSpellSprite(frame);
export function beginSpellImpact(root,frame,source,targets,flightMs){
  if(!root||!mappedSpellSprite(frame)||!source||!targets.length||
    globalThis.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches)return null;
  const from=source.getBoundingClientRect?.();
  if(!from?.width||!from.height)return null;
  const center=r=>[r.left+r.width/2,r.top+r.height/2];
  const [sx,sy]=center(from),layer=document.createElement('div');
  layer.className='spell-impact-overlay';
  layer.setAttribute('aria-hidden','true');
  const attribute={'불':'fire','물':'water','숲':'forest','대지':'earth','금속':'metal','빛':'light','암흑':'dark'};
  layer.dataset.element=attribute[frame.fx?.attribute]||'neutral';
  const destinations=[];
  for(const target of new Set(targets)){
    const r=target?.getBoundingClientRect?.();
    if(!r?.width||!r.height)continue;
    const [x,y]=center(r);
    destinations.push({x,y,size:Math.min(240,Math.max(48,r.width*1.26))});
    if(Math.hypot(x-sx,y-sy)<12)continue;
    const mote=document.createElement('span');mote.className='spell-impact-mote';
    mote.style.left=sx+'px';mote.style.top=sy+'px';
    const dx=x-sx,dy=y-sy,angle=Math.atan2(dy,dx)*180/Math.PI;
    mote.style.setProperty('--flight-x',dx+'px');mote.style.setProperty('--flight-y',dy+'px');
    mote.style.setProperty('--flight-angle',angle+'deg');mote.style.setProperty('--flight-duration',flightMs+'ms');
    layer.append(mote);
  }
  if(!destinations.length)return null;
  root.append(layer);
  return {remove:()=>layer.remove(),impact(ms){
    if(!layer.isConnected)return;
    layer.replaceChildren();
    for(const {x,y,size} of destinations){
      const burst=document.createElement('span');burst.className='spell-impact-burst';
      burst.style.left=x+'px';burst.style.top=y+'px';burst.style.width=size+'px';burst.style.height=size+'px';
      burst.style.setProperty('--impact-duration',ms+'ms');layer.append(burst);
      // No extra audio; the existing mapped cast cue has already played.
      void playSprite(burst,{kind:'spell-impact',castFrame:frame},ms).catch(()=>{});
    }
  }};
}
