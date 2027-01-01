// Approved background-only effects. No game state, card identity or engine rules.
export const SCENES = Object.freeze(['fire','light','water','forest','earth','metal','dark','neutral','galaxy','aurora']);
const counts={fire:17,light:10,water:19,forest:22,earth:38,metal:22,dark:31,neutral:28,galaxy:100,aurora:17};
const colors={fire:'#ff9b45',light:'#ffdf92',water:'#8edfff',forest:'#a6ed9b',earth:'#d9ad72',metal:'#d6eaff',dark:'#9256b7',neutral:'#f0f8ff',galaxy:'#a7b9ff',aurora:'#70efd4'};

export function createAtmosphere(canvas,{random=Math.random,doc=globalThis.document}={}){
  const ctx=canvas.getContext('2d');
  if(!ctx) return null;
  let current='',t=0,w=0,h=0,pts=[],souls=[],bursts=[];
  const rnd=(a,b)=>a+random()*(b-a),mod=(v,n)=>((v%n)+n)%n,smooth=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x)};
  const haloCache=new Map();
  // Pre-render diffuse glows once. This avoids creating hundreds of gradients per
  // second for the galaxy on mobile. Drawing the small sprites preserves the falloff.
  function glowSprite(col){
    if(haloCache.has(col))return haloCache.get(col);
    const sprite=doc.createElement('canvas');sprite.width=sprite.height=80;
    const gctx=sprite.getContext('2d');if(!gctx)return null;
    const g=gctx.createRadialGradient(40,40,0,40,40,40);
    g.addColorStop(0,col);g.addColorStop(.18,col);g.addColorStop(1,'transparent');
    gctx.fillStyle=g;gctx.fillRect(0,0,80,80);haloCache.set(col,sprite);return sprite;
  }
  function halo(x,y,r,c,a){if(r<=0||a<=0)return;const sprite=glowSprite(c);if(!sprite)return;ctx.save();ctx.globalAlpha=Math.min(1,a);ctx.drawImage(sprite,x-r,y-r,r*2,r*2);ctx.restore()}
  function newSoul(start){return {start,duration:rnd(5.8,8.5),x:rnd(.055,.945),y:rnd(.065,.935),dx:rnd(-.025,.025),dy:rnd(-.019,.019),size:rnd(.63,1.22),motes:Array.from({length:Math.floor(rnd(7,12))},()=>({angle:rnd(0,Math.PI*2),rad:rnd(.055,.16),out:rnd(.07,.19),bend:rnd(-.65,.65),r:rnd(.55,1.4),a:rnd(.46,.87),delay:rnd(-.045,.045)}))}}
  function newBurst(start){return {start,duration:rnd(1.55,2.25),x:rnd(.06,.94),y:rnd(.36,.94),sparks:Array.from({length:Math.floor(rnd(2,5))},()=>({vx:rnd(-.12,.12),vy:rnd(-.24,-.09),r:rnd(.55,1.35),a:rnd(.40,.75),delay:rnd(0,.1)}))}}
  function seed(){pts=Array.from({length:counts[current]||0},(_,i)=>current==='metal'||current==='aurora'?({x:rnd(.01,.99),y:rnd(.05,.95),phase:rnd(0,Math.PI*2),r:rnd(1,2.35),speed:rnd(.55,1.2),a:rnd(.36,.8),i}):({x:random(),y:random(),r:rnd(.65,2.3),speed:rnd(.45,1.3),phase:rnd(0,Math.PI*2),alpha:rnd(.22,.9),i}));souls=Array.from({length:3},(_,i)=>newSoul(-i*2.15-rnd(.1,1)));bursts=[newBurst(-.7)]}
  function setScene(k){if(!SCENES.includes(k))k='';if(k===current)return;current=k;t=0;seed();clear()}
  function resize(width,height){
    w=Math.max(0,width);h=Math.max(0,height);
    // CSS pixels suffice for diffuse, low-contrast particles; never allocate a
    // full-resolution Fold inner-display canvas.
    const ratio=Math.min(1,1000/Math.max(w,1),700/Math.max(h,1));
    const bw=Math.max(1,Math.round(w*ratio)),bh=Math.max(1,Math.round(h*ratio));
    if(canvas.width!==bw||canvas.height!==bh){canvas.width=bw;canvas.height=bh}
    ctx.setTransform(ratio,0,0,ratio,0,0);
  }
  function clear(){ctx.clearRect(0,0,w,h)}
  function streak(x,y,dx,dy,c,a,width=1.1){ctx.save();ctx.globalAlpha=Math.max(0,a);const g=ctx.createLinearGradient(x-dx,y-dy,x,y);g.addColorStop(0,'transparent');g.addColorStop(1,c);ctx.strokeStyle=g;ctx.lineWidth=width;ctx.lineCap='round';ctx.shadowColor=c;ctx.shadowBlur=5;ctx.beginPath();ctx.moveTo(x-dx,y-dy);ctx.lineTo(x,y);ctx.stroke();ctx.restore();dot(x,y,width*.8,c,a,6)}
  function star(x,y,r,c,a){ctx.save();ctx.globalAlpha=Math.max(0,a);ctx.fillStyle=c;ctx.shadowColor=c;ctx.shadowBlur=8;ctx.beginPath();ctx.moveTo(x,y-r*2.3);ctx.lineTo(x+r*.35,y-r*.35);ctx.lineTo(x+r*1.6,y);ctx.lineTo(x+r*.35,y+r*.35);ctx.lineTo(x,y+r*2.3);ctx.lineTo(x-r*.35,y+r*.35);ctx.lineTo(x-r*1.6,y);ctx.lineTo(x-r*.35,y-r*.35);ctx.closePath();ctx.fill();ctx.restore()}
  function mist(col,y,amp,time,opacity){ctx.save();let g=ctx.createLinearGradient(0,y-amp*2,0,y+amp*2);g.addColorStop(0,'transparent');g.addColorStop(.5,col);g.addColorStop(1,'transparent');ctx.fillStyle=g;ctx.globalAlpha=opacity;ctx.beginPath();ctx.moveTo(0,y);for(let x=0;x<=w+5;x+=5)ctx.lineTo(x,y+Math.sin(x/w*8+time)*amp+Math.sin(x/w*16-time*.7)*amp*.28);for(let x=w;x>=0;x-=5)ctx.lineTo(x,y+amp*1.7+Math.sin(x/w*8+time)*amp);ctx.closePath();ctx.fill();ctx.restore()}
  function shadowCloud(x,y,r,a){ctx.save();ctx.globalAlpha=a;const g=ctx.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,'#020006');g.addColorStop(.46,'#07030d');g.addColorStop(.78,'#14091e');g.addColorStop(1,'transparent');ctx.fillStyle=g;ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fill();ctx.restore()}
  function renderSouls(){for(let i=0;i<souls.length;i++){let c=souls[i],q=(t-c.start)/c.duration;if(q>=1){c=souls[i]=newSoul(t+rnd(.12,.75));q=(t-c.start)/c.duration}if(q<=0)continue;const x=(c.x+c.dx*q)*w,y=(c.y+c.dy*q)*h,b=smooth((q-.23)/.25)*(1-smooth((q-.52)/.30));halo(x,y,h*.055*c.size,'#dceeff',.15*b);halo(x,y,h*.023*c.size,'#f5faff',.32*b);dot(x,y,(.7+1.9*b)*c.size,'#ffffff',.74*b,10);for(const m of c.motes){const p=q+m.delay,gi=smooth(p/.48),ro=smooth((p-.48)/.52),e=smooth(p/.17)*(1-smooth((p-.68)/.30)),ang=m.angle+m.bend*gi+.32*ro,rad=(m.rad*(1-gi)+m.out*ro)*h*c.size,xx=x+Math.cos(ang)*rad,yy=y+Math.sin(ang)*rad*.73+Math.sin(t*.7+m.angle)*1.8,a=e*m.a*(.67+.33*(1-b));if(a>.01){halo(xx,yy,m.r*3.8*c.size,'#dfefff',a*.13);dot(xx,yy,m.r*c.size,'#f1f8ff',a*.70,6)}}}}
  function fireBursts(scale){for(let i=0;i<bursts.length;i++){let b=bursts[i],q=(t-b.start)/b.duration;if(q>=1){b=bursts[i]=newBurst(t+rnd(1.1,2.4));q=(t-b.start)/b.duration}if(q<=0)continue;for(const p of b.sparks){let z=q-p.delay;if(z<0||z>1)continue;const x=(b.x+p.vx*z)*w,y=(b.y+p.vy*z+.13*z*z)*h,a=p.a*smooth(z/.12)*(1-smooth((z-.25)/.75));streak(x,y,p.vx*w*.08,(p.vy+.26*z)*h*.08,z<.24?'#ffe3a0':'#ff8b3c',a,p.r*scale)}}}
function dot(x,y,r,c,a,g=5){ctx.save();ctx.globalAlpha=Math.max(0,a);ctx.fillStyle=c;ctx.shadowColor=c;ctx.shadowBlur=g;ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fill();ctx.restore()}
function softBand(fn,thickness,colors,opacity){ctx.save();ctx.globalCompositeOperation='screen';for(let i=0;i<7;i++){ctx.globalAlpha=opacity*(1-i/8)*.28;ctx.strokeStyle=colors[i<4?0:1];ctx.lineWidth=thickness*(1-i*.109);ctx.lineCap='round';ctx.shadowColor=ctx.strokeStyle;ctx.shadowBlur=thickness*.32;ctx.beginPath();for(let x=-30;x<=w+30;x+=5){const y=fn(x,i);if(x===-30)ctx.moveTo(x,y);else ctx.lineTo(x,y)}ctx.stroke()}ctx.restore()}
function aurora(scale){const b=x=>h*(.69-.34*x/w)+h*.085*Math.sin(x/w*5.7+t*.075)+h*.018*Math.sin(x/w*11-t*.083);
softBand((x,i)=>b(x)+h*.015*Math.sin(x/w*8+t*.066+i*.10),h*.095,['#259d92','#5ee4a7'],.135+.012*Math.sin(t*.20));
softBand((x,i)=>b(x)-h*.13+h*.012*Math.sin(x/w*9-t*.06+i*.18),h*.12,['#2e64af','#7872d9'],.09);
softBand((x,i)=>b(x)+h*.055+h*.009*Math.sin(x/w*7+t*.08+i*.18),h*.045,['#36bd82','#b3ffc3'],.09);
for(const p of pts){const pulse=.5+.5*Math.sin(t*1.1*p.speed+p.phase);dot((p.x+Math.sin(t*.18+p.phase)*.014)*w,mod(p.y-t*.009*p.speed,1)*h,p.r*.45*scale,'#ccffef',p.a*pulse*.45,5)}}
function metalFacet(x,y,r,ang,flip,light,a){ctx.save();ctx.translate(x,y);ctx.rotate(ang);ctx.scale(Math.max(.18,Math.abs(Math.cos(flip))),1);ctx.globalAlpha=a;const g=ctx.createLinearGradient(-r,-r*.5,r,r*.5);g.addColorStop(0,'#385266');g.addColorStop(.27,'#87a5b9');g.addColorStop(.48,light>.7?'#eaf7ff':'#9eb5c7');g.addColorStop(.54,'#4d6579');g.addColorStop(1,'#c7ddec');ctx.fillStyle=g;ctx.beginPath();ctx.moveTo(-r,-r*.22);ctx.lineTo(-r*.23,-r*.76);ctx.lineTo(r,-r*.19);ctx.lineTo(r*.57,r*.49);ctx.lineTo(-r*.42,r*.62);ctx.closePath();ctx.fill();ctx.strokeStyle='#a9c3d5';ctx.lineWidth=.45;ctx.stroke();if(light>.68){ctx.globalAlpha=a*(light-.68)*2.6;ctx.strokeStyle='#f4fbff';ctx.lineWidth=.85;ctx.shadowColor='#a9d6ff';ctx.shadowBlur=8;ctx.beginPath();ctx.moveTo(-r*.23,-r*.76);ctx.lineTo(r,-r*.19);ctx.stroke()}ctx.restore()}
function metal(scale){const scan=mod(t*.17,1.35)-.175;for(const p of pts){const x=mod(p.x+t*.018*p.speed,1)*w,y=(p.y+Math.sin(t*.37+p.phase)*.018)*h,align=-.36+Math.sin(x/w*5+t*.18)*.31,ang=align+Math.sin(t*.36+p.phase)*.48,phase=t*.55*p.speed+p.phase,light=Math.exp(-Math.pow((x/w+y/h*.12-scan)*10,2));if(p.i%4!==0){metalFacet(x,y,p.r*2.0*scale,ang,phase,light,p.a*.88);if(light>.73&&Math.abs(Math.cos(phase))>.45){ctx.save();ctx.globalAlpha=p.a*(light-.73)*1.9;ctx.strokeStyle='#e6f4ff';ctx.shadowColor='#a4d8ff';ctx.shadowBlur=5;ctx.lineWidth=.75;ctx.beginPath();ctx.moveTo(x-4*scale,y+2*scale);ctx.lineTo(x+4*scale,y-2*scale);ctx.stroke();ctx.restore()}}else dot(x,y,p.r*.43*scale,'#a7b7c7',p.a*.36,1)}
// A few nearly invisible parallel bands suggest moving magnetic flux, not floating stars.
ctx.save();ctx.strokeStyle='#749cb1';ctx.lineWidth=.65;for(let j=0;j<3;j++){const ys=h*(.25+j*.23),shift=t*.22+j;ctx.globalAlpha=.075+.025*Math.sin(t*.7+j);ctx.beginPath();for(let x=0;x<=w+4;x+=4){const y=ys+h*.07*Math.sin(x/w*4.8+shift);if(x===0)ctx.moveTo(x,y);else ctx.lineTo(x,y)}ctx.stroke()}ctx.restore()}

  function draw(dt){
    if(!current||w<1||h<1)return;
    t+=Math.max(0,Math.min(.08,dt));clear();const c=colors[current],scale=Math.max(.65,Math.min(w/560,1.3));
    if(current==='metal'){metal(scale);return}
    if(current==='aurora'){aurora(scale);return}
    if(current==='fire'){mist('#bd4322',h*.77,h*.085,t*.30,.085);fireBursts(scale)}
    if(current==='dark'){
      shadowCloud(w*.12,h*.2,h*.58,.49);shadowCloud(w*.85,h*.68,h*.64,.56);
      for(let j=0;j<4;j++){const a=t*.13+j*1.57;shadowCloud(w*.5+Math.cos(a)*w*.29,h*.50+Math.sin(a)*h*.29,h*(.26+j*.021),.27)}
      mist('#704495',h*.44,h*.115,t*.23,.20);mist('#462156',h*.69,h*.14,-t*.20,.17);
      // Dim, irregular shadow streams with a soft violet edge. No large circle or flash.
      for(let j=0;j<3;j++){
        const q=t*.19+j*2.1,pulse=.5+.5*Math.sin(q*.8+j);
        ctx.save();
        const edge=ctx.createLinearGradient(0,0,w,0);edge.addColorStop(0,'transparent');edge.addColorStop(.22,'#4f286f');edge.addColorStop(.52,'#b16ad7');edge.addColorStop(.83,'#572774');edge.addColorStop(1,'transparent');
        ctx.globalAlpha=.14+.10*pulse;ctx.strokeStyle=edge;ctx.lineWidth=Math.max(3,h*.016);ctx.lineCap='round';ctx.shadowColor='#7432a4';ctx.shadowBlur=12;ctx.beginPath();
        for(let x=-8;x<=w+8;x+=5){const y=h*(.30+j*.18)+h*.085*Math.sin(x/w*6.7+q)+h*.026*Math.sin(x/w*15-q*.8);if(x===-8)ctx.moveTo(x,y);else ctx.lineTo(x,y)}ctx.stroke();
        ctx.globalAlpha=.10+.08*pulse;ctx.lineWidth=Math.max(1,h*.0029);ctx.stroke();ctx.restore();
      }
      const g=ctx.createRadialGradient(w*.5,h*.5,h*.08,w*.5,h*.5,w*.54);g.addColorStop(0,'transparent');g.addColorStop(1,'#010005');ctx.fillStyle=g;ctx.globalAlpha=.24;ctx.fillRect(0,0,w,h);ctx.globalAlpha=1
    }
    if(current==='neutral'){mist('#e0efff',h*.49,h*.095,t*.20,.065);renderSouls()}
    if(current==='earth'){const gust=.5+.5*Math.sin(t*.46);mist('#c79a62',h*.62,h*.11,t*.48,.13+.045*gust);mist('#b58a5b',h*.80,h*.07,t*.78,.10);for(let j=0;j<3;j++){let x=(mod(t*.09+j/3,1.25)-.13)*w;ctx.save();ctx.translate(x,h*(.57+j*.12));ctx.rotate(-.14);ctx.scale(2.6,.57);halo(0,0,h*.21,'#d4ac76',.04+.045*gust);ctx.restore()}}
    if(current==='water'){mist('#63c3ef',h*.38,h*.065,t*.42,.13);mist('#85d5ec',h*.65,h*.07,-t*.34,.11)}
    if(current==='galaxy'){ctx.save();ctx.globalCompositeOperation='screen';halo(w*.5,h*.51,h*.35,'#7362ba',.26);halo(w*.30,h*.62,h*.29,'#9650ab',.18);halo(w*.68,h*.37,h*.31,'#3358ac',.21);halo(w*.50,h*.51,h*.11,'#e0d7d0',.24);const rot=-.31+t*.015;for(let arm=0;arm<3;arm++)for(let i=0;i<38;i++){const u=(i+.5)/38,a=arm*2*Math.PI/3+u*5.15+t*.075,rad=u*h*.92,xx=Math.cos(a)*rad*1.1,yy=Math.sin(a)*rad*.42;halo(w*.5+xx*Math.cos(rot)-yy*Math.sin(rot),h*.51+xx*Math.sin(rot)+yy*Math.cos(rot),h*(.04+.06*u),['#9a6fc9','#5d7bcd','#8576b9'][arm],.035*(1-u*.5))}ctx.restore()}
    for(const p of pts){const pulse=.5+.5*Math.sin(t*1.6*p.speed+p.phase),r=p.r*Math.max(.7,scale),a=p.alpha;let x=p.x*w,y=p.y*h;
      if(current==='fire'){y=mod(p.y-t*.077*p.speed,1.12)*h;x=mod(p.x+t*.031*p.speed+Math.sin(t*1.25+p.phase)*.019,1)*w;let ca=p.i%4===0?'#ffe1a2':c;streak(x,y,(3+Math.cos(t+p.phase)*3.5)*scale,-(6+5*p.speed)*scale,ca,a*(.36+.44*pulse),r*.62);dot(x,y,r*.8,ca,a*.72,6)}
      else if(current==='light'){const q=mod(t/(4.2+p.speed*3)+p.x,1);if(q<.24&&p.i<6){let z=q/.24;streak((p.x*.9+.32*z)*w,(p.y*.68+.35*z)*h,64*scale,36*scale,c,Math.sin(Math.PI*z)*a*1.1,1.7*scale)}else if(p.i>=6)star(x,y,r*1.2,c,pulse*a*.75)}
      else if(current==='water'){y=mod(p.y-t*.047*p.speed,1)*h;x=(p.x+Math.sin(t*.8+p.phase)*.02)*w;ctx.save();ctx.globalAlpha=a*.63;ctx.strokeStyle=c;ctx.lineWidth=.75;ctx.beginPath();ctx.arc(x,y,r*2,0,Math.PI*2);ctx.stroke();ctx.restore();dot(x-r*.8,y-r*.8,r*.52,'#e7fbff',a*.66,4)}
      else if(current==='forest'){x=mod(p.x+t*.022*p.speed,1)*w;y=mod(p.y+t*.033*p.speed+Math.sin(t*.5+p.phase)*.025,1)*h;if(p.i%3===0){ctx.save();ctx.translate(x,y);ctx.rotate(t*.55+p.phase);ctx.globalAlpha=a*.8;ctx.fillStyle=p.i%2?'#8db565':'#c4dba0';ctx.beginPath();ctx.ellipse(0,0,r*2.9,r*.85,0,0,Math.PI*2);ctx.fill();ctx.restore()}else dot(x,y,r*.8,c,a*pulse*.75,7)}
      else if(current==='earth'){const gust=.5+.5*Math.sin(t*.46),z=mod(t*.18*p.speed+p.phase,1),lift=Math.sin(Math.PI*z);x=mod(p.x+(t*.135+t*.022*Math.sin(t*.46))*p.speed,1)*w;y=mod(.18+p.y*.80-lift*(p.i%4===0?.18:.04)+Math.sin(t*1.3+p.phase+x/w*6)*.039,1)*h;if(p.i%4===0){ctx.save();ctx.globalAlpha=a*.53*lift;ctx.fillStyle='#bc9768';ctx.translate(x,y);ctx.rotate(t*.9+p.phase);ctx.beginPath();ctx.moveTo(-r,0);ctx.lineTo(0,-r*.6);ctx.lineTo(r*.75,r*.5);ctx.lineTo(-r*.45,r*.75);ctx.closePath();ctx.fill();ctx.restore()}else streak(x,y,(17+11*gust)*scale,-(2.2+3*gust)*scale,'#d9b383',a*(.38+.17*gust),r*.40)}
      else if(current==='dark'){
        if(p.i%3===0){const q=mod(p.x-t*.045*p.speed,1),ang=p.phase+t*.22+q*3,rr=q*h*.85;x=w*.5+Math.cos(ang)*rr*1.35;y=h*.5+Math.sin(ang)*rr*.55;const fade=smooth(q/.11)*smooth((1-q)/.13);streak(x,y,Math.cos(ang)*-13*scale,Math.sin(ang)*-9*scale,'#a76ac9',a*(.26+.47*pulse)*fade,r*.64)}
        else{x=(p.x+Math.sin(t*.39+p.phase)*.05)*w;y=mod(p.y-t*.031*p.speed,1)*h;dot(x,y,r*.83,p.i%7===0?'#c17399':'#9657be',a*pulse*.63,8)}
      }
      else if(current==='neutral'){x=(p.x+Math.sin(t*.4+p.phase)*.039)*w;y=mod(p.y-t*.023*p.speed,1)*h;if(p.i%3===0){halo(x,y,r*4.4,'#ddecff',a*(.12+pulse*.12));halo(x,y,r*1.9,'#f7fdff',a*(.32+pulse*.24))}else dot(x,y,r*.73,c,a*(.25+pulse*.47),10)}
      else if(current==='galaxy'){if(p.i<74){const u=.04+p.x*.98,rad=u*h*.92,ang=(p.i%3)*2*Math.PI/3+u*5.15+t*.075+(p.y-.5)*.94,rot=-.31+t*.015,xx=Math.cos(ang)*rad*1.1,yy=Math.sin(ang)*rad*.42;x=w*.5+xx*Math.cos(rot)-yy*Math.sin(rot);y=h*.51+xx*Math.sin(rot)+yy*Math.cos(rot)}else{x=mod(p.x+t*.004*p.speed,1)*w;y=p.y*h}const tint=p.i%7===0?'#ffe9cd':p.i%5===0?'#d3b9ff':'#9fbcff';if(p.i%13===0){halo(x,y,r*5,tint,a*.16*pulse);dot(x,y,r*.9,tint,a*(.48+pulse*.52),7)}else dot(x,y,r*.60,tint,a*(.35+pulse*.54),4)}
    }
  }
  return {setScene,resize,draw,clear};
}

// Observe the existing media selection rather than infer any scene from cards.
// Exactly one scheduled frame; hidden pages, lobby, off, and reduced motion
// suspend the layer. No listeners capture gameplay events.
export function mountAtmosphere(board,canvas,env=globalThis){
  if(!board||!canvas)return null;
  let media,engine;
  try{media=env.matchMedia('(prefers-reduced-motion: reduce)');engine=createAtmosphere(canvas,{doc:env.document})}catch{return null}
  if(!engine)return null;
  let frame=0,last=null,selected='',running=false,failed=false;
  const suspend=()=>{if(frame)env.cancelAnimationFrame(frame);frame=0;running=false;last=null;canvas.hidden=true;engine.clear()};
  const measure=()=>{if(canvas.hidden)return;const rect=canvas.getBoundingClientRect();engine.resize(rect.width,rect.height)};
  function loop(now){
    frame=0;if(!running)return;
    try{
      if(last===null||now-last>=32){engine.draw(last===null?0:Math.min(.08,(now-last)/1000));last=now}
      frame=env.requestAnimationFrame(loop);
    }catch{failed=true;suspend()}
  }
  const sync=()=>{
    if(failed)return;
    const k=board.dataset.scene||'';
    if(k!==selected){selected=k;engine.setScene(k)}
    if(board.hidden||env.document.hidden||media.matches||!SCENES.includes(k)){suspend();return}
    if(!running){canvas.hidden=false;measure();running=true;last=null;frame=env.requestAnimationFrame(loop)}
  };
  const changed=new env.MutationObserver(sync);changed.observe(board,{attributes:true,attributeFilter:['data-scene','hidden','data-layout']});
  const sized=env.ResizeObserver?new env.ResizeObserver(measure):null;sized?.observe(canvas);
  const visibility=()=>sync();
  env.document.addEventListener('visibilitychange',visibility);
  if(media.addEventListener)media.addEventListener('change',sync);else media.addListener?.(sync);
  env.addEventListener?.('resize',measure);
  sync();
  return {dispose(){suspend();changed.disconnect();sized?.disconnect();env.document.removeEventListener('visibilitychange',visibility);if(media.removeEventListener)media.removeEventListener('change',sync);else media.removeListener?.(sync);env.removeEventListener?.('resize',measure)}};
}
if(typeof document!=='undefined')mountAtmosphere(document.getElementById('battle'),document.getElementById('field-atmosphere'));

