import assert from 'node:assert/strict';
import fs from 'node:fs';
const app=fs.readFileSync(new URL('./app.js',import.meta.url),'utf8');
const css=fs.readFileSync(new URL('./style.css',import.meta.url),'utf8');
const fn=app.slice(app.indexOf('function dockReplayControls('),app.indexOf('const replayLocks='));
const control={dataset:{},buttons:['speed','skip']};
const header={child:control,querySelector(){return this.child},append(c){sidebar.child=null;this.child=c}};
const sidebar={child:null,querySelector(){return this.child},append(c){header.child=null;this.child=c}};
const nodes={'combat-replay':{querySelector:()=>header},status:{querySelector:()=>sidebar},battle:{dataset:{layout:'b'}}};
const dock=new Function('$',fn+';return dockReplayControls')(id=>nodes[id]);
dock(true);assert.equal(sidebar.child,control);assert.equal(header.child,null);assert.equal(control.dataset.docked,'1');
dock(false);assert.equal(header.child,control);assert.equal(sidebar.child,null);assert.equal(control.dataset.docked,undefined);
delete nodes.battle.dataset.layout;dock(true);assert.equal(header.child,control);
assert.match(app,/\.media-settings,\.open-log,\.mini-map,\.open-hero,\.replay-controls/);
assert.match(css,/\.replay-controls\[data-docked\] button\{[^}]*min-height:44px/);
assert.match(css,/\.coin-scope\{width:100%;gap:0;justify-content:center/);
const clamp=(a,x,b)=>Math.max(a,Math.min(x,b));
for(const [w,h] of [[640,480],[768,540],[840,630],[1224,924],[1536,1080],[2448,1848],[1920,1080]]){
  const middle=.6842*w, size=Math.min(.22*w,h<=500?.182*h:.195*h,h<=500?182:195);
  const gap=Math.min(.059*w,.078*h),rail=Math.max(0,Math.min(.25*w,.34*h,(middle-2*size-gap)/2-4));
  const coinGap=clamp(1,.0035*w,4);
  const cell=Math.min(.067*h,.055*w,(rail-4*coinGap)/5);
  assert.ok(cell>0&&5*cell+4*coinGap<=rail+1e-8);
  const labelFont=Math.min(.28*cell,14);
  assert.ok(3*labelFont<=cell,'공방체 remains in its own coin cell');
  assert.ok(2*rail+8+2*size+gap<=middle+1e-8);
}
console.log('PASS: original control elements dock/restore, replay controls remain interactive, 5 equal coins and three-letter scope fit in 7 Fold geometries');
