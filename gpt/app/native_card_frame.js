// Presentation only. All pixels come from the existing blank DB frame atlases.
// Match the printed card, not its gameplay attribute: gold, silver, secret,
// dual-colour and classic frame variants can have the same attribute.
export const NATIVE_ATLASES=[
  ['030_2850x810.webp','classic',2],['033_2850x810.webp','classic',2],
  ['058_2850x405.webp','modern',1],['094_2850x405.webp','modern',1]
];
const W=285,H=405;
const points=[];
for(const [x0,y0,x1,y1] of [[229,6,260,26],[4,70,13,250],[272,55,280,250],[242,275,282,392],[36,390,230,398],[37,303,229,385]])
  for(let y=y0;y<y1;y+=4)for(let x=x0;x<x1;x+=4)points.push((y*W+x)*4);
export function nativeFrameSamples(pixels){
  const a=new Uint8Array(points.length*3);
  for(let i=0;i<points.length;i++)for(let k=0;k<3;k++)a[i*3+k]=pixels[points[i]+k];
  return a;
}
export function chooseNativeBlank(pixels,candidates){
  const source=nativeFrameSamples(pixels);let best=null,bestScore=Infinity;
  for(const c of candidates){
    const sample=c.sample||nativeFrameSamples(c.pixels),hist=new Uint16Array(766);
    for(let i=0;i<source.length;i+=3)hist[Math.abs(source[i]-sample[i])+Math.abs(source[i+1]-sample[i+1])+Math.abs(source[i+2]-sample[i+2])]++;
    let n=0,q40=null,q50=null,q80=null;
    for(let j=0;j<hist.length;j++){
      n+=hist[j];if(q40===null&&n>=points.length*.4)q40=j;
      if(q50===null&&n>=points.length*.5)q50=j;
      if(n>=points.length*.8){q80=j;break;}
    }
    const score=q40+.5*q50+.13*q80;
    if(score<bestScore){bestScore=score;best=c;}
  }
  return best;
}
// Boxes are in the original 285x405 coordinates, entirely inside the
// printed inset. Never repaint the illustration, outer rail or right icons.
export function nativeSurfaceBoxes(geometry,type){
  const classic=geometry==='classic';
  return {
    title:classic?{x:34,y:3,w:229,h:24}:{x:62,y:8,w:190,h:25},
    body:classic?{x:32,y:273,w:202,h:120}:
      type==='I'?{x:21,y:288,w:211,h:104}:{x:20,y:270,w:212,h:122},
    stats:!classic&&type==='I'?{x:21,y:270,w:211,h:18}:null
  };
}
const canvas=(w,h)=>{const a=document.createElement('canvas');a.width=w;a.height=h;return a;};
const atlasPromises=new Map();
async function loadFrames(asset){
  const result=await Promise.all(NATIVE_ATLASES.map(([file,geometry,rows])=>{
    if(atlasPromises.has(file))return atlasPromises.get(file);
    const p=new Promise(resolve=>{
      const img=new Image();
      img.onload=()=>{
        try{
          const a=canvas(2850,rows*405),ctx=a.getContext('2d',{willReadFrequently:true});
          ctx.drawImage(img,0,0,a.width,a.height);
          const frames=[];
          for(let row=0;row<rows;row++)for(let col=0;col<10;col++){
            const pixels=ctx.getImageData(col*W,row*H,W,H).data;
            frames.push({file,geometry,row,col,pixels,sample:nativeFrameSamples(pixels),atlas:a});
          }
          resolve(frames);
        }catch{resolve([]);}
      };
      img.onerror=()=>{atlasPromises.delete(file);resolve([]);};
      img.src=asset('ui/Global/'+file);
    });atlasPromises.set(file,p);return p;
  }));
  return result.flat();
}
const luminance=(r,g,b)=>.2126*r+.7152*g+.0722*b;
function patchInk(ctx,w,h){
  const a=ctx.getImageData(0,0,w,h).data,l=[];
  for(let y=2;y<h-2;y+=3)for(let x=2;x<w-2;x+=3){const i=(y*w+x)*4;l.push(luminance(a[i],a[i+1],a[i+2]));}
  l.sort((a,b)=>a-b);return l[Math.floor(l.length/2)]>115?'dark':'light';
}
function cropBlank(frame,box){
  const a=canvas(box.w,box.h),ctx=a.getContext('2d',{willReadFrequently:true});
  ctx.drawImage(frame.atlas,frame.col*W+box.x,frame.row*H+box.y,box.w,box.h,0,0,box.w,box.h);
  return {url:'url('+a.toDataURL()+')',ink:patchInk(ctx,box.w,box.h)};
}
// Preserve the real pointed/elegant modifier ribbon on older modern frames.
// Only clean the central printed text area: the original edges remain outside
// the crop and its horizontal trim is retained pixel-for-pixel.
function cleanModifier(src,box,frame){
  if(frame.file.startsWith('094'))return cropBlank(frame,box);
  const a=canvas(box.w,box.h),ctx=a.getContext('2d',{willReadFrequently:true});
  ctx.drawImage(src,box.x,box.y,box.w,box.h,0,0,box.w,box.h);
  const patch=ctx.getImageData(0,0,box.w,box.h),d=patch.data;
  for(let y=3;y<box.h-3;y++){
    const row=[];
    for(let x=8;x<box.w-9;x++){const i=(y*box.w+x)*4;row.push([luminance(d[i],d[i+1],d[i+2]),d[i],d[i+1],d[i+2]]);}
    row.sort((a,b)=>a[0]-b[0]);const c=row[Math.floor(row.length*.25)];
    // Feather horizontally into the original tip; do not touch the trim.
    for(let x=4;x<box.w-5;x++){const i=(y*box.w+x)*4,t=Math.min(1,(x-3)/3,(box.w-4-x)/3);for(let k=0;k<3;k++)d[i+k]=Math.round(d[i+k]*(1-t)+c[k+1]*t);}
  }
  ctx.putImageData(patch,0,0);
  return {url:'url('+a.toDataURL()+')',ink:patchInk(ctx,box.w,box.h)};
}
const pct=(n,total)=>n/total*100+'%';
const boxVars=(prefix,b)=>({
  ['--'+prefix+'-left']:pct(b.x,W),['--'+prefix+'-right']:pct(W-b.x-b.w,W),
  ['--'+prefix+'-top']:pct(b.y,H),['--'+prefix+'-bottom']:pct(H-b.y-b.h,H)
});
const cache=new Map(),pending=new Map();
async function prepare(picture,asset,type){
  const frames=await loadFrames(asset);if(!frames.length||!picture.naturalWidth)return null;
  const src=canvas(W,H),ctx=src.getContext('2d',{willReadFrequently:true});
  ctx.drawImage(picture,0,0,W,H);
  const frame=chooseNativeBlank(ctx.getImageData(0,0,W,H).data,frames);
  if(!frame)return null;
  const boxes=nativeSurfaceBoxes(frame.geometry,type);
  const title=cropBlank(frame,boxes.title),body=cropBlank(frame,boxes.body),stats=boxes.stats?cleanModifier(src,boxes.stats,frame):null;
  return {geometry:frame.geometry,atlas:frame.file,ink:title.ink,bodyInk:body.ink,statsInk:stats?.ink,
    vars:{...boxVars('card-title',boxes.title),...boxVars('card-body',boxes.body),
      '--card-title-texture':title.url,'--card-body-texture':body.url,
      ...(stats?{'--card-stats-texture':stats.url}:{})}};
}
export function renderNativeNonUnit(face,picture,type,artId,asset,onReady){
  face.dataset.nativeSurface='pending';
  const key=type+'|'+artId;
  const apply=info=>{
    if(!info){face.dataset.nativeSurface='source';return;}
    face.dataset.nativeSurface='ready';face.dataset.nativeFrame=info.geometry;
    face.dataset.nativeTitle='custom';face.dataset.ink=info.ink;
    face.dataset.bodyInk=info.bodyInk;
    face.dataset.statsInk=info.statsInk||info.bodyInk;
    face.dataset.nativeAtlas=info.atlas;
    for(const [k,v] of Object.entries(info.vars))face.style?.setProperty(k,v);
    onReady?.(info);
  };
  if(cache.has(key)){apply(cache.get(key));return;}
  const start=()=>{
    if(!picture.naturalWidth){apply(null);return;}
    let task=pending.get(key);
    if(!task){
      task=prepare(picture,asset,type).then(info=>{
        if(info){if(cache.size>=512)cache.delete(cache.keys().next().value);cache.set(key,info);}
        return info;
      }).catch(()=>null).finally(()=>pending.delete(key));pending.set(key,task);
    }
    task.then(apply);
  };
  if(picture.complete)start();else{picture.addEventListener('load',start,{once:true});picture.addEventListener('error',()=>apply(null),{once:true});}
}
