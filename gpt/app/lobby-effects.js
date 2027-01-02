// Ambient effects live only in the lobby. A single small canvas is reused.
const TAU=Math.PI*2;
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const mod=(x,n)=>((x%n)+n)%n;
const colors={
 earth:['#e9b36e','#ffe1a3'], metal:['#ffd08a','#d7e4ee'],
 dark:['#b76cff','#54eee5'], fire:['#ff7335','#ffe3a0'],
 water:['#78e4ff','#ddffff'], forest:['#a7f66d','#fff3aa'],
 light:['#fff3bd','#ffce66'], neutral:['#d7b978','#fff1ca'],
 storm:['#a08bff','#dce9ff'], ice:['#a1eeff','#eaffff']
};
const profiles={
 earth:{count:48,speed:1.1},metal:{count:26,speed:.8},
 dark:{count:32,speed:.55},fire:{count:42,speed:1.25},
 water:{count:32,speed:.5},forest:{count:35,speed:.35},
 light:{count:27,speed:.5},neutral:{count:30,speed:.5},
 storm:{count:26,speed:.8},ice:{count:42,speed:.55}
};
export class LobbyEffects{
 constructor(scene,setup){
  this.scene=scene;this.setup=setup;this.canvas=document.createElement('canvas');this.canvas.className='lobby-fx';scene.append(this.canvas);
  this.ctx=this.canvas.getContext('2d',{alpha:true});this.motion=matchMedia('(prefers-reduced-motion: reduce)');
  this.frame=0;this.last=0;this.theme=null;this.tick=this.tick.bind(this);
  this.visibility=()=>this.sync();
  document.addEventListener('visibilitychange',this.visibility);
  this.motion.addEventListener?.('change',this.visibility);
  this.resizeObserver=new ResizeObserver(()=>{if(this.theme&&!this.setup.hidden){this.resize();this.paint(performance.now()/1000)}});
  this.resizeObserver.observe(scene);
 }
 resize(){
  const w=this.scene.clientWidth,h=this.scene.clientHeight;
  if(!w||!h)return;
  const scale=Math.min(1,1024/w,768/h);
  const nw=Math.max(1,Math.round(w*scale)),nh=Math.max(1,Math.round(h*scale));
  if(this.canvas.width!==nw||this.canvas.height!==nh){this.canvas.width=nw;this.canvas.height=nh;}
 }
 select(theme){
  this.theme=theme;
  this.canvas.hidden=!theme;
  if(theme){
   this.profile=profiles[theme.kind];this.palette=colors[theme.kind];
   this.particles=Array.from({length:this.profile.count},()=>({x:Math.random(),y:Math.random(),r:.35+Math.random()*1.5,phase:Math.random()*TAU,s:.6+Math.random()*.8}));
   this.resize();
  } else this.ctx?.clearRect(0,0,this.canvas.width,this.canvas.height);
  this.sync();
 }
 sync(){
  if(this.frame){cancelAnimationFrame(this.frame);this.frame=0}
  if(!this.ctx||!this.theme||this.setup.hidden||document.hidden)return;
  this.resize();
  if(this.motion.matches){this.ctx.clearRect(0,0,this.canvas.width,this.canvas.height);return}
  this.paint(performance.now()/1000);this.last=0;this.frame=requestAnimationFrame(this.tick);
 }
 tick(ms){
  this.frame=0;
  if(!this.theme||this.setup.hidden||document.hidden||this.motion.matches)return;
  if(ms-this.last>=1000/30){this.paint(ms/1000);this.last=ms}
  this.frame=requestAnimationFrame(this.tick);
 }
 paint(t){
  const ctx=this.ctx,w=this.canvas.width,h=this.canvas.height;
  if(!ctx||!this.theme||!w||!h)return;
  ctx.clearRect(0,0,w,h);
  if(this.motion.matches)return;
  const {kind,variant,focus}=this.theme,[cx,cy]=focus,sp=this.profile.speed;
  const [c1,c2]=this.palette;const X=cx*w,Y=cy*h;
  // Soft localized light, always below the gameplay interface.
  function glow(x,y,r,color,alpha){
   const g=ctx.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,color);g.addColorStop(1,'transparent');
   ctx.globalAlpha=alpha;ctx.fillStyle=g;ctx.fillRect(x-r,y-r,r*2,r*2);
  }
  ctx.globalCompositeOperation='screen';
  const pulse=.5+.5*Math.sin(t*.75);
  if(kind==='dark'||kind==='fire'||kind==='light'||kind==='metal'||kind==='water'){
   glow(X,Y,w*(kind==='fire'?.30:.19),c1,(kind==='metal'?.055:.065)+pulse*.045);
  }
  if(kind==='forest')glow(X,Y,w*.22,c2,.055+pulse*.025);
  if(kind==='ice'){
   // Slowly drifting broad aurora illumination, not a flashing overlay.
   glow(w*.34+Math.sin(t*.11)*w*.07,h*.13,w*.31,'#6af2c9',.045+pulse*.035);
  }
  if(kind==='storm'){
   const phase=mod(t,12);
   glow(X,Y,w*.23,c1,.035+pulse*.05);
   // Rare, faint lightning glow around the existing storm; never a white flash.
   if(phase>10.5&&phase<11.2)glow(X,Y,w*.26,c2,Math.sin((phase-10.5)/.7*Math.PI)*.095);
  }
  if(kind==='water'){
   // Soft light caustics from the surface, localized over the water artwork.
   ctx.save();
   ctx.translate(w*.20,h*.01);ctx.rotate(-.19+Math.sin(t*.2)*.035);
   let g=ctx.createLinearGradient(0,0,0,h*.64);g.addColorStop(0,'#bdffff');g.addColorStop(1,'transparent');
   ctx.globalAlpha=.045;ctx.fillStyle=g;ctx.beginPath();ctx.moveTo(-w*.04,0);ctx.lineTo(w*.05,0);ctx.lineTo(w*.20,h*.64);ctx.lineTo(-w*.16,h*.64);ctx.fill();ctx.restore();
  }
  const base=Math.max(.7,w/1000);
  for(const p of this.particles){
   let x,y,a,dx=0,dy=0;const phase=p.phase,t0=t*sp*p.s;
   const soft=.25+.75*(.5+.5*Math.sin(t*.9+phase));
   if(kind==='earth'||kind==='neutral'){
    x=mod(p.x+t0*.012,1)*w*.72;y=(.50+p.y*.46)*h+Math.sin(t*.65+phase)*h*.025;
    a=.12+soft*.14;dx=w*.009*(1+p.r);dy=-h*.001;
   }else if(kind==='ice'){
    x=mod(p.x+t0*.008,1)*w*.75;y=mod(p.y+t0*.021,1)*h;
    x+=Math.sin(t*.70+phase)*w*.018;a=.20+soft*.30;dx=w*.003;dy=h*.005;
   }else if(kind==='water'){
    x=(.04+p.x*.56)*w+Math.sin(t*.65+phase)*w*.012;y=(1-mod(p.y+t0*.035,1))*h;
    a=.15+soft*.25;
   }else if(kind==='storm'){
    const angle=phase+t0*.13;const r=.035+p.x*.27;
    x=X+Math.cos(angle)*w*r;y=Y+Math.sin(angle)*h*r*.74;a=.15+soft*.28;dx=Math.sin(angle)*w*.007;dy=-Math.cos(angle)*h*.006;
   }else if(kind==='light'){
    const angle=phase+t0*.18;const r=.04+p.x*.22;
    x=X+Math.cos(angle)*w*r;y=Y+Math.sin(angle)*h*r*.80;a=.20+soft*.38;
   }else if(kind==='fire'||kind==='metal'||kind==='dark'){
    const range=kind==='dark'?.36:kind==='metal'?.28:.58;
    x=(cx-range*.50+p.x*range)*w+Math.sin(t*.75+phase)*w*.025;
    y=(cy+.25-mod(p.y+t0*(kind==='fire'?.08:.043),1)*.63)*h;
    a=(kind==='metal'?.15:.22)+soft*.30;
    if(kind==='fire'||kind==='metal'){dy=h*.005*(1+p.r);dx=-w*.0015}
   }else {
    x=(.035+p.x*.58)*w+Math.sin(t*.55+phase)*w*.018;
    y=(.20+p.y*.70)*h+Math.cos(t*.43+phase)*h*.025;a=.15+soft*.4;
   }
   if(x<0||x>w*.78||y<0||y>h)continue;
   // Soften edges of the animated area behind the UI.
   ctx.globalAlpha=a*clamp((w*.76-x)/(w*.12),0,1);ctx.strokeStyle=p.phase>Math.PI?c1:c2;ctx.fillStyle=ctx.strokeStyle;
   if(kind==='water'){
    ctx.lineWidth=.8*base;ctx.beginPath();ctx.arc(x,y,(1.2+p.r*2.3)*base,0,TAU);ctx.stroke();
   }else if(dx||dy){
    ctx.lineWidth=Math.max(.8,base*p.r*.85);ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+dx,y+dy);ctx.stroke();
   }else{
    const r=(.8+p.r)*base;ctx.shadowColor=ctx.fillStyle;ctx.shadowBlur=kind==='dark'||kind==='light'||kind==='forest'?5*base:2*base;
    ctx.beginPath();ctx.arc(x,y,r,0,TAU);ctx.fill();ctx.shadowBlur=0;
   }
  }
  ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over';
 }
}
