// Live card frame colour only. Never alter the source card asset or artwork.
export const attributePalette={
  암흑:{index:0,rgb:[108,46,62]},불:{index:1,rgb:[181,32,20]},
  물:{index:2,rgb:[43,98,180]},숲:{index:3,rgb:[43,114,43]},
  금속:{index:4,rgb:[145,150,157]},대지:{index:5,rgb:[135,84,46]},
  빛:{index:6,rgb:[220,206,157]},없음:{index:7,rgb:[208,172,35]}
};
export function changedAttribute(current,printed){
  return current!==printed&&Object.hasOwn(attributePalette,current)?current:null;
}
// Work only within native frame pixels. Preserve the illustration, rank,
// soul column, rarity/artist labels and the black/white race pictogram.
export function tintAttributePixels(data,target,classic=false){
  const color=attributePalette[target]?.rgb;if(!color)return data;
  const lum=(r,g,b)=>.2126*r+.7152*g+.0722*b;
  const base=lum(...color);
  for(let y=0;y<405;y++)for(let x=0;x<285;x++){
    const i=(y*285+x)*4;if(!data[i+3])continue;
    const r=data[i],g=data[i+1],b=data[i+2],l=lum(r,g,b),sat=Math.max(r,g,b)-Math.min(r,g,b);
    const title=classic?x>=38&&x<260&&y>=3&&y<28:x>=64&&x<244&&y>=3&&y<39;
    const orb=!classic&&((x-27)/24)**2+((y-27)/24)**2<1;
    const border=classic?y>=31&&y<253&&(x>=30&&x<=34||x>=270&&x<=278):
      y>=40&&y<251&&(x>=17&&x<=19||x>=273&&x<=282);
    // Only the coloured background, not the rarity text/marks in the divider.
    const divider=!classic&&y>=252&&y<269&&(x>=30&&x<79||x>=213&&x<276);
    const lower=y>=270&&y<391&&x>=(classic?36:27)&&x<(classic?230:233);
    if(!(title||orb||border||divider||lower))continue;
    if(l<23||l>219&&sat<39)continue; // preserve solid ink, white lettering and specular highlights
    const amount=(orb?.88:lower?.67:title?.89:.8)*(sat<19&&orb?.45:1);
    const shift=(l-base)*.78;
    for(let k=0;k<3;k++){
      const v=Math.max(0,Math.min(255,color[k]+shift));
      data[i+k]=Math.round(data[i+k]*(1-amount)+v*amount);
    }
  }
  return data;
}
const cache=new Map();
export function decorateAttributeFrame(frame,picture,artId,target,geometry){
  if(!target)return;
  frame.dataset.attributeChanged=target;
  frame.setAttribute('title','현재 속성: '+(target==='없음'?'무속성':target));
  const canvas=document.createElement('canvas');canvas.className='attribute-frame-pixels';
  canvas.width=285;canvas.height=405;canvas.hidden=true;canvas.setAttribute('aria-hidden','true');
  frame.append(canvas);
  const draw=()=>{
    if(!picture.naturalWidth)return;
    try{
      const ctx=canvas.getContext('2d',{willReadFrequently:true});if(!ctx)return;
      const key=artId+'|'+target;
      let painted=cache.get(key);
      if(!painted){
        ctx.drawImage(picture,0,0,285,405);
        painted=ctx.getImageData(0,0,285,405);
        tintAttributePixels(painted.data,target,geometry(painted.data)==='classic');
        if(cache.size>=96)cache.delete(cache.keys().next().value);
        cache.set(key,painted);
      }
      ctx.putImageData(painted,0,0);canvas.hidden=false;
    }catch{/* Original image remains readable if canvas or art is unavailable. */}
  };
  if(picture.complete)draw();else picture.addEventListener?.('load',draw,{once:true});
}
