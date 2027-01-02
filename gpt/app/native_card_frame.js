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

// Unit sheets have a dedicated, unbroken stat rail (classic row 0).
// Classic row 1 contains item/magic boxes, not the unit stat background.
// Match printed texture first, then select the live attribute's tile when
// the engine really changed that attribute. This applies to every shared face.
export function chooseNativeUnitBlank(pixels,candidates,attributeIndex=null){
  const units=candidates.filter(f=>f.geometry==='modern'||f.row===0);
  const printed=chooseNativeBlank(pixels,units);
  if(!printed||attributeIndex==null)return printed;
  return units.find(f=>f.file===printed.file&&f.row===printed.row&&f.col===attributeIndex)||printed;
}
function unitPatchInk(pixels,x0,y0,x1,y1){
  const l=[];
  for(let y=y0;y<y1;y+=2)for(let x=x0;x<x1;x+=2){
    const i=(y*W+x)*4;l.push(luminance(pixels[i],pixels[i+1],pixels[i+2]));
  }
  l.sort((a,b)=>a-b);return l[Math.floor(l.length/2)]>115?'dark':'light';
}

// The 058 generation has individually printed stat capsules which its blank
// sheet lacks. Remove only the printed digits inside those original capsules;
// keep the real surrounding frame, silver rims, and icon completely intact.
export function unitCapsulePatch(source){
  const out=new Uint8ClampedArray(W*H*4);
  for(const cy of [321,348,375]){
    const samples=[];
    for(let y=cy-9;y<=cy+9;y++)for(let x=249;x<=275;x++){
      const i=(y*W+x)*4;samples.push([luminance(source[i],source[i+1],source[i+2]),source[i],source[i+1],source[i+2]]);
    }
    samples.sort((a,b)=>a[0]-b[0]);const base=samples[Math.floor(samples.length*.25)];
    for(let y=cy-10;y<=cy+10;y++){
      // The left metal bevel is angled; never repaint the bevel or outer rim.
      const left=Math.abs(y-cy)>6?249:244;
      for(let x=left;x<=275;x++){
        const i=(y*W+x)*4;
        out[i]=base[1];out[i+1]=base[2];out[i+2]=base[3];out[i+3]=255;
      }
    }
  }
  return out;
}

// Native title and identity ink stay within small, disjoint frame boxes.
export const unitLabelBoxes={
  classic:{title:{x:38,y:3,w:223,h:25},race:{x:35,y:259,w:107,h:14},aff:{x:143,y:259,w:125,h:14}},
  modern:{title:{x:72,y:5,w:151,h:33},race:{x:26,y:255,w:72,h:12},aff:{x:201,y:255,w:71,h:12}}
};
export function unitLabelFit(text,box,max){
  const units=Array.from(String(text||'')).reduce((n,ch)=>n+(/\s/.test(ch)?0.4:1),0)||1;
  return Math.min(max,(box.w-6)/285*100/units,(box.h-3)/285*100);
}
const unitCache=new Map(),unitPending=new Map();
export function renderNativeUnitSurface(face,picture,artId,asset,attributeIndex=null){
  const key=artId+'|'+(attributeIndex??'original');
  const apply=info=>{
    if(!info)return;
    face.dataset.unitSurface='ready';
    face.dataset.unitSurfaceGeometry=info.geometry;
    face.dataset.unitStatInk=info.statInk;face.dataset.unitBodyInk=info.bodyInk;
    face.dataset.unitSurfaceAtlas=info.file;
    const heading=face.querySelector?.('.frame-name');
    if(heading&&info.labels){
      const title=info.labels.title;
      face.dataset.unitTitleInk=title.ink;
      for(const [k,v] of Object.entries(boxVars('unit-title',title.box)))face.style?.setProperty(k,v);
      face.style?.setProperty('--unit-title-texture',title.url);
      heading.style?.setProperty('--unit-title-fit',unitLabelFit(heading.textContent,title.box,info.geometry==='classic'?7.2:8.2)+'cqw');
      for(const kind of ['race','aff']){
        const node=face.querySelector?.('.frame-identity-'+kind),label=info.labels[kind];
        if(!node||!node.textContent)continue;
        node.dataset.ink=label.ink;
        for(const [k,v] of Object.entries(boxVars('identity',label.box)))node.style?.setProperty(k,v);
        node.style?.setProperty('--identity-texture',label.url);
        node.style?.setProperty('--identity-fit',unitLabelFit(node.textContent,label.box,4.05)+'cqw');
        node.dataset.ready='true';
      }
      face.dataset.unitLabels='ready';
    }
    if(info.capsulePatch){face.dataset.unitCapsules='true';face.style?.setProperty('--unit-capsule-patch',info.capsulePatch);}
    face.style?.setProperty('--unit-blank-texture','url("'+asset('ui/Global/'+info.file)+'")');
    face.style?.setProperty('--unit-blank-size','1000% '+(info.geometry==='classic'?'200%':'100%'));
    face.style?.setProperty('--unit-blank-position',(info.col/9*100)+'% 0%');
  };
  if(unitCache.has(key)){apply(unitCache.get(key));return;}
  const start=()=>{
    if(!picture.naturalWidth)return;
    let task=unitPending.get(key);
    if(!task){
      task=loadFrames(asset).then(frames=>{
        if(!frames.length)return null;
        const src=canvas(W,H),ctx=src.getContext('2d',{willReadFrequently:true});if(!ctx)return null;
        ctx.drawImage(picture,0,0,W,H);
        const source=ctx.getImageData(0,0,W,H);
        const blank=chooseNativeUnitBlank(source.data,frames,attributeIndex);
        if(!blank)return null;
        const info={file:blank.file,col:blank.col,geometry:blank.geometry,
          statInk:unitPatchInk(blank.pixels,244,318,278,395),
          bodyInk:unitPatchInk(blank.pixels,38,280,230,390)};
        const boxes=unitLabelBoxes[blank.geometry];
        // Paint over only the native text boxes, not artwork or modern rank.
        info.labels=Object.fromEntries(Object.entries(boxes).map(([kind,box])=>[kind,{box,...cropBlank(blank,box)}]));
        if(blank.file.startsWith('058')){
          const patch=canvas(W,H),pc=patch.getContext('2d');
          if(pc){const image=pc.createImageData(W,H);image.data.set(unitCapsulePatch(source.data));pc.putImageData(image,0,0);
            info.capsulePatch='url('+patch.toDataURL()+')';info.statInk='light';}
        }
        if(unitCache.size>=512)unitCache.delete(unitCache.keys().next().value);unitCache.set(key,info);return info;
      }).catch(()=>null).finally(()=>unitPending.delete(key));unitPending.set(key,task);
    }
    task.then(apply);
  };
  if(picture.complete)start();else picture.addEventListener?.('load',start,{once:true});
}
