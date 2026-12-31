// Coordinates refer to the 285 x 405 card face. Read only the cost margin.
// Reference images are existing cards, fetched only for missing orb types.
const layouts=[
  {x:11,y:103,step:27,r:6,refs:{무:'M03603',NCS:'U07564',암흑:'U08664',불:'U08665',물:'U08666',숲:'U08667',금속:'U08668',대지:'U08669',빛:'U08670'}},
  {x:16,y:88,step:23,r:7,refs:{무:'I00576',NCS:'U01718',암흑:'U00005',불:'U00017',물:'U00089',숲:'U00032',금속:'U00060',대지:'U00038',빛:'U00334'}}
];
const width=27,height=405;
const repeat=(key,n)=>Array(Math.max(0,n)).fill(key);
export function printedOrbs(d){
  const colors=Object.entries(d.cost?.a||{}).flatMap(([k,n])=>repeat(k,n));
  const blank=Math.max(0,(d.cost?.t||0)-colors.length);
  const n=d.t==='U'?Math.max(0,blank-(d.up||0)):0;
  return [...colors,...repeat('NCS',n),...repeat('무',blank-n)];
}
function margin(art,make){
  const c=make();c.width=width;c.height=height;
  const ctx=c.getContext('2d',{willReadFrequently:true});
  ctx.drawImage(art,0,0,285,height);
  return ctx.getImageData(0,0,width,height);
}
const offset=(x,y)=>(y*width+x)*4;
// Test the circular edge against its immediate surroundings. This also
// distinguishes older gold frames from cards of the same release year.
export function layoutFor({data},count){
  const score=({x,y,step,r})=>{
    let sum=0;
    for(let i=0;i<Math.min(count,5);i++)for(let j=0;j<24;j++){
      const a=j*Math.PI/12;
      const at=t=>offset(x+Math.round(t*Math.cos(a)),y+i*step+Math.round(t*Math.sin(a)));
      for(let ch=0;ch<3;ch++){
        const outside=data[at(r+2)+ch];
        sum+=Math.max(data[at(r-1)+ch],data[at(r)+ch],data[at(r-3)+ch])-outside;
      }
    }
    return sum;
  };
  return score(layouts[1])>score(layouts[0])?layouts[1]:layouts[0];
}
export async function paintSouls(canvas,art,before,after,make,load){
  const src=margin(art,make),layout=layoutFor(src,before.length);
  const {x,y,r,step}=layout;
  const samples=new Map();
  await Promise.all([...new Set(after.filter((key,i)=>key!==before[i]))].map(async key=>{
    const i=before.indexOf(key);
    // Prefer the exact orb from this very card whenever it already exists.
    if(i>=0){samples.set(key,{pixels:src,x,y:y+i*step,r});return;}
    // Recover from an unavailable reference in one frame family by sampling
    // the other family at its native coordinates, rather than an opaque UI strip.
    for(const sourceLayout of [layout,...layouts.filter(l=>l!==layout)]){
      try{
        const pixels=margin(await load(sourceLayout.refs[key]),make);
        samples.set(key,{pixels,x:sourceLayout.x,y:sourceLayout.y,r:sourceLayout.r});
        return;
      }catch{/* Try the other native reference. */}
    }
    throw Error('missing native soul reference: '+key);
  }));
  canvas.width=width;canvas.height=height;
  const ctx=canvas.getContext('2d'),patch=ctx.createImageData(width,height);
  for(let i=0;i<Math.max(before.length,after.length);i++){
    if(before[i]===after[i])continue;
    const cy=y+i*step,sample=samples.get(after[i]);
    for(let dy=-r-2;dy<=r+2;dy++)for(let dx=-r-2;dx<=r+2;dx++){
      const dist=Math.hypot(dx,dy);
      const alpha=Math.min(1,r+1.75-dist);
      if(alpha<=0)continue;
      const pos=offset(x+dx,cy+dy);
      // Restore the grain from the gaps on this card, never a solid stripe.
      const bg=offset(x+dx,cy+(dy<0?-1:1)*(r+2+Math.abs(dy)%3));
      const orb=sample&&offset(sample.x+Math.round(dx*sample.r/r),sample.y+Math.round(dy*sample.r/r));
      const mix=sample?Math.min(1,Math.max(0,r+1-dist)):0;
      for(let k=0;k<3;k++)patch.data[pos+k]=src.data[bg+k]*(1-mix)+(mix?sample.pixels.data[orb+k]*mix:0);
      patch.data[pos+3]=Math.round(255*alpha);
    }
  }
  ctx.putImageData(patch,0,0);
  return layout;
}
const refs=new Map();
function reference(id){
  if(!id)return Promise.reject(new Error('unknown soul'));
  if(!refs.has(id))refs.set(id,new Promise((ok,fail)=>{
    const image=new Image();
    image.onload=()=>ok(image);
    image.onerror=()=>{refs.delete(id);fail(new Error('missing orb'));};
    image.src=new URL('../../assets/cards/'+id+'.webp',import.meta.url).href;
  }));
  return refs.get(id);
}
// Composite at the native resolution before the browser scales the image.
// A single raster keeps the orbs aligned on small hand cards and on zoom.
const faces=new Map();
export function compositeFace(art,patch,make){
  const face=make();face.width=285;face.height=405;
  const ctx=face.getContext('2d');
  ctx.drawImage(art,0,0,285,405);
  ctx.drawImage(patch,0,0);
  return face;
}
export function blendSouls(art,column,d){
  if(!d||typeof Image==='undefined'||art.hidden)return;
  const before=printedOrbs(d);
  const after=Array.from(column.children,e=>e.dataset.soul).filter(Boolean);
  const counts=Array.from(column.querySelectorAll('.orb-count'),e=>e.textContent);
  if(before.length>10)return;
  const key=JSON.stringify([art.src,before,after,counts]);
  const install=src=>{
    art.src=src;
    art.dataset.liveSouls=after.join(' ');
    column.replaceChildren();
    if(counts.length||after.length!==Number(column.dataset.total)||!after.length){
      const label=document.createElement('b');label.className='orb-total';
      label.textContent=column.dataset.total;column.append(label);
    }
    column.classList.add('blended');
  };
  if(faces.has(key)){install(faces.get(key));return;}
  column.classList.add('blending');
  const draw=async()=>{
    if(!art.naturalWidth)return;
    const make=()=>document.createElement('canvas'),canvas=make();
    try{
      const {x,y,step}=await paintSouls(canvas,art,before,after,make,reference);
      if(counts.length){
        // More than ten souls: fit a count in the gap after each native orb.
        const ctx=canvas.getContext('2d');
        ctx.font='bold 10px sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';
        ctx.strokeStyle='#111';ctx.fillStyle='white';ctx.lineWidth=2;
        counts.forEach((n,i)=>{
          const row=y+i*step+step/2;
          ctx.strokeText(n,x,row);ctx.fillText(n,x,row);
        });
      }
      const src=compositeFace(art,canvas,make).toDataURL('image/png');
      if(faces.size>=12)faces.delete(faces.keys().next().value);
      faces.set(key,src);
      install(src);
    }catch{ /* Keep the accessible live column if the browser blocks canvas. */ }
    finally{column.classList.remove('blending');}
  };
  if(art.complete&&art.naturalWidth)draw();else art.addEventListener('load',draw,{once:true});
}
