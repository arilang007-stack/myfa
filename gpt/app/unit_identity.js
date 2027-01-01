// Only printed unit race and affiliation glyphs, in native 285x405 coordinates.
// Preserve the artwork, center rarity emblem, and frame borders.
const W=285,H=405;
const boxes={
  classic:{race:[35,259,142,273],aff:[143,259,268,273]},
  modern:{race:[26,255,98,267],aff:[201,255,272,267]}
};
const present=s=>typeof s==='string'&&s.trim()!==''&&s.trim()!=='없음';
const lum=(a,i)=>.2126*a[i]+.7152*a[i+1]+.0722*a[i+2];
export function unitIdentityBands(geometry,card){
  const frame=boxes[geometry];
  if(!frame||card?.t!=='U')return [];
  return ['race','aff'].filter(key=>present(card[key])).map(key=>frame[key]);
}
export function strengthenUnitIdentity(pixels,geometry,card){
  const bands=unitIdentityBands(geometry,card);
  if(!bands.length||pixels.length!==W*H*4)return false;
  const before=new Uint8ClampedArray(pixels);
  for(const [x0,y0,x1,y1] of bands){
    const vals=[];
    for(let y=y0;y<y1;y++)for(let x=x0;x<x1;x++)vals.push(lum(before,(y*W+x)*4));
    vals.sort((a,b)=>a-b);
    const bg=vals[Math.floor(vals.length/2)],dark=bg>145;
    const sign=dark?-1:1;
    // Favor genuinely high-contrast ink, rather than amplifying the textured frame.
    const threshold=Math.min(42,Math.max(20,(dark?bg:255-bg)*.25));
    for(let y=y0+1;y<y1-1;y++)for(let x=x0+1;x<x1-1;x++){
      const i=(y*W+x)*4,base=lum(before,i);
      let best=i,bestL=base;
      for(const offset of [-4,4,-W*4,W*4]){
        const j=i+offset,l=lum(before,j);
        if(sign*(l-bestL)>0){best=j;bestL=l;}
      }
      const ink=sign*(bestL-bg),contrast=sign*(bestL-base);
      if(ink<threshold)continue;
      if(contrast>=22){
        // Strengthen only an adjacent printed stroke, retaining its source hue.
        for(let k=0;k<3;k++)pixels[i+k]=before[i+k]*.56+before[best+k]*.44;
      }else if(sign*(base-bg)>=threshold+18){
        // Slightly brighten light ink / darken dark ink without replacing colors.
        for(let k=0;k<3;k++)pixels[i+k]=before[i+k]*.87+(dark?0:255)*.13;
      }
    }
  }
  return true;
}

// Keep the previously approved native title crop and ink direction. Improve
// real ink edges and the core of faint glyphs; never resize or retype names.
export function strengthenTitleInk(pixels,width,height,ink){
  if(width<3||height<3||pixels.length!==width*height*4)return false;
  const before=new Uint8ClampedArray(pixels),dark=ink==='dark',sign=dark?-1:1;
  const vals=[];
  for(let i=0;i<before.length;i+=4)vals.push(lum(before,i));
  vals.sort((a,b)=>a-b);
  const bg=vals[Math.floor(vals.length/2)];
  const threshold=Math.min(40,Math.max(16,(dark?bg:255-bg)*.22));
  for(let y=1;y<height-1;y++)for(let x=1;x<width-1;x++){
    const i=(y*width+x)*4,base=lum(before,i);
    let best=i,bestL=base;
    for(const off of [-4,4,-width*4,width*4]){
      const j=i+off,l=lum(before,j);
      if(sign*(l-bestL)>0){best=j;bestL=l;}
    }
    const contrast=sign*(bestL-base),isInk=sign*(bestL-bg)>=threshold;
    if(contrast>=22){
      const mix=isInk?.55:.48;
      for(let k=0;k<3;k++)pixels[i+k]=before[i+k]*(1-mix)+before[best+k]*mix;
    }else if(sign*(base-bg)>=threshold+12){
      for(let k=0;k<3;k++)pixels[i+k]=before[i+k]*.84+(dark?0:255)*.16;
    }
  }
  return true;
}
