import assert from 'node:assert/strict';
import fs from 'node:fs';
import {NATIVE_ATLASES,nativeFrameSamples,chooseNativeBlank,chooseNativeUnitBlank,unitCapsulePatch,nativeSurfaceBoxes,unitLabelBoxes,unitLabelFit} from './native_card_frame.js';
// Match the real native material, not card type/attribute. Simulate different
// classic/modern frame colours, printed glyphs, artwork and right-side icons.
const W=285,H=405;
const colours=[[65,48,25],[165,160,156],[160,114,20],[21,45,70],[48,80,35],[95,36,100]];
const candidates=colours.map((rgb,i)=>{
 const pixels=new Uint8ClampedArray(W*H*4);
 for(let y=0;y<H;y++)for(let x=0;x<W;x++){
  const off=(y*W+x)*4,noise=(x*13+y*17)%19-9;
  for(let c=0;c<3;c++)pixels[off+c]=rgb[c]+noise;pixels[off+3]=255;
 }
 return {id:i,geometry:i%2?'modern':'classic',pixels,sample:nativeFrameSamples(pixels)};
});
for(const target of candidates){
 const source=target.pixels.slice();
 for(let y=5;y<393;y++)for(let x=20;x<260;x++){
  // Illustration, occasional noisy text and symbols have no role in template matching.
  if((y>40&&y<258)||(y>275&&x%9===0)||(x>236&&y>273)||(y<30&&x%10===0)){
   const off=(y*W+x)*4;source[off]=240;source[off+1]=230;source[off+2]=215;
  }
 }
 assert.equal(chooseNativeBlank(source,candidates).id,target.id);
}
// Row 1 of the classic atlas contains extra icon boxes. Never pick it for units,
// even if its paint samples score higher than the real unit rail.
const base=candidates[0],row0={...base,file:'030',row:0,col:1};
const itemBox={...base,file:'030',row:1,col:1};
const newAttr={...candidates[2],file:'030',row:0,col:6};
assert.equal(chooseNativeUnitBlank(base.pixels,[itemBox,newAttr,row0]),row0);
assert.equal(chooseNativeUnitBlank(base.pixels,[itemBox,newAttr,row0],6),newAttr);
const capsule=unitCapsulePatch(base.pixels);
assert.equal(capsule[(321*W+264)*4+3],255);
for(const [x,y] of [[241,321],[280,321],[255,309],[255,335],[255,300],[255,391],[50,320]])
 assert.equal(capsule[(y*W+x)*4+3],0,'preserve original capsule edge');
assert.equal(NATIVE_ATLASES.length,4);
for(const g of ['classic','modern'])for(const t of ['I','L','M','E']){
 const {title,body,stats}=nativeSurfaceBoxes(g,t);
 assert.ok(title.x>=34&&title.y>=3&&title.x+title.w<=265&&title.y+title.h<=33);
 assert.ok(body.x>=20&&body.y>=270&&body.x+body.w<=234&&body.y+body.h<=393);
 assert.ok(!stats||stats.y+stats.h===body.y);
}
const src=fs.readFileSync(new URL('./app.js',import.meta.url),'utf8');
const css=fs.readFileSync(new URL('./style.css',import.meta.url),'utf8');
assert.match(src,/if\(d\.t==='U'\)\{nativeFramePresentation/);
assert.match(src,/renderNativeUnitSurface\(face,picture,artId/);
assert.match(src,/else renderNativeNonUnit\(face,picture,d\.t/);
assert.match(css,/\[data-native-surface\] \.frame-lower\{display:none\}/);
assert.match(css,/background:var\(--card-body-texture\) center\/100% 100% no-repeat/);
assert.match(css,/\[data-no-db-effect=true\]\{visibility:hidden\}/);
console.log('PASS native blank matching with noisy artwork and printed glyphs, all four non-unit types and two frame generations, no artwork/rail/rank repaint, source fallback');

// Every approved name/race/affiliation box is inside the native card and
// never covers the modern rank. Font sizing is conservative even at 6+ chars.
for(const [geometry,labels] of Object.entries(unitLabelBoxes)){
 for(const [kind,box] of Object.entries(labels)){
  for(const label of ['불뱀','위스프','헬피닉스','빛바람용병단','클레제스츄악','긴카드이름예시입니다']){
   const size=unitLabelFit(label,box,kind==='title'?8.2:4.05);
   assert.ok(size*2.85*Array.from(label).length<=box.w-6+1e-8);
   assert.ok(size*2.85<=box.h-3+1e-8);
  }
 }
 assert.ok(labels.race.x+labels.race.w<=labels.aff.x);
 if(geometry==='modern')assert.ok(labels.race.x+labels.race.w<=98&&labels.aff.x>=201);
}
console.log('PASS: fitted title and race/affiliation in original bounds; modern rank untouched');
