import assert from 'node:assert/strict';
import {unitIdentityBands,strengthenUnitIdentity,strengthenTitleInk} from './unit_identity.js';
const W=285,H=405,card={t:'U',race:'휴먼',aff:'소속'};
for(const geometry of ['classic','modern']){
  for(const dark of [false,true]){
    const a=new Uint8ClampedArray(W*H*4);
    for(let i=0;i<a.length;i+=4){a[i]=a[i+1]=a[i+2]=dark?210:45;a[i+3]=255;}
    const bands=unitIdentityBands(geometry,card);
    for(const [x0,y0,x1,y1] of bands){
      const i=((y0+4)*W+x0+5)*4;
      a[i]=a[i+1]=a[i+2]=dark?15:235;
    }
    const before=a.slice();
    assert.equal(strengthenUnitIdentity(a,geometry,card),true);
    let changed=0;
    for(let y=0;y<H;y++)for(let x=0;x<W;x++){
      const i=(y*W+x)*4;
      if(a[i]===before[i]&&a[i+1]===before[i+1]&&a[i+2]===before[i+2])continue;
      assert.ok(bands.some(([x0,y0,x1,y1])=>x>x0&&x<x1-1&&y>y0&&y<y1-1),'changes outside glyph band');
      assert.equal(a[i+3],before[i+3]);
      changed++;
    }
    assert.ok(changed>0);
    if(geometry==='modern')assert.deepEqual(a.slice((260*W+100)*4,(260*W+200)*4),before.slice((260*W+100)*4,(260*W+200)*4),'rank emblem must stay unchanged');
  }
  assert.deepEqual(unitIdentityBands(geometry,{t:'U',race:'휴먼',aff:'없음'}),unitIdentityBands(geometry,card).slice(0,1));
  assert.deepEqual(unitIdentityBands(geometry,{t:'I',race:'휴먼',aff:'소속'}),[]);
  assert.deepEqual(unitIdentityBands(geometry,{t:'U',race:'없음',aff:'없음'}),[]);
}
console.log('PASS unit identity: 4 geometry/ink combinations, empty labels and non-unit cards untouched, center rank, artwork and frame unchanged');

for(const [w,h] of [[223,25],[151,33],[193,33]])for(const dark of [false,true]){
  const a=new Uint8ClampedArray(w*h*4),bg=dark?210:45,glyph=dark?35:220;
  for(let i=0;i<a.length;i+=4){a[i]=a[i+1]=a[i+2]=bg;a[i+3]=255;}
  const j=(5*w+8)*4;
  a[j]=a[j+1]=a[j+2]=glyph;
  const before=a.slice();
  assert.ok(strengthenTitleInk(a,w,h,dark?'dark':'light'));
  assert.ok(dark?a[j]<before[j]:a[j]>before[j],'ink center stronger');
  assert.ok(dark?a[j+4]<before[j+4]:a[j+4]>before[j+4],'stroke edge stronger');
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
    const i=(y*w+x)*4;assert.equal(a[i+3],before[i+3]);
    if(x===0||y===0||x===w-1||y===h-1)assert.equal(a[i],before[i],'crop border unchanged');
  }
}
console.log('PASS native title: classic/modern crops, both ink directions, no edge/alpha changes');
