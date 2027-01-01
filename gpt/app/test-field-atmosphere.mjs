import assert from 'node:assert/strict';
import fs from 'node:fs';
import {SCENES,createAtmosphere,mountAtmosphere} from './field-atmosphere.js';

const stats={saves:0,restores:0,clears:0,draws:0};
const gradient={addColorStop(offset){assert.ok(offset>=0&&offset<=1)}};
function context(){
  let depth=0;
  return new Proxy({},{
    get(target,k){
      if(k in target)return target[k];
      if(k==='createLinearGradient'||k==='createRadialGradient')return (...n)=>{assert.ok(n.every(Number.isFinite));return gradient};
      if(k==='save')return ()=>{depth++;stats.saves++};
      if(k==='restore')return ()=>{assert.ok(depth>0);depth--;stats.restores++};
      if(k==='clearRect')return ()=>stats.clears++;
      if(k==='drawImage')return (_,...n)=>{assert.ok(n.every(Number.isFinite));stats.draws++};
      return (...args)=>{assert.ok(args.filter(a=>typeof a==='number').every(Number.isFinite));stats.draws++};
    },
    set(target,k,v){if(k==='globalAlpha')assert.ok(v>=0&&v<=1,'opacity '+v);target[k]=v;return true}
  });
}
const makeCanvas=()=>({hidden:true,width:0,height:0,getContext:()=>context(),getBoundingClientRect:()=>({width:1200,height:720})});
const doc={hidden:false,createElement:()=>makeCanvas()};
const fake=makeCanvas();let n=89;
const random=()=>{n=(n*16807)%2147483647;return n/2147483647};
const engine=createAtmosphere(fake,{doc,random});
assert.equal(SCENES.length,10);assert.equal(new Set(SCENES).size,10);
for(const [w,h] of [[2448,1848],[960,570],[360,640]]){
  engine.resize(w,h);assert.ok(fake.width<=1000&&fake.height<=700);
  for(const s of SCENES){engine.setScene(s);let draws=stats.draws;for(let i=0;i<300;i++)engine.draw(.04);assert.ok(stats.draws>draws,s)}
}
engine.setScene('off');let old=stats.draws;engine.draw(.04);assert.equal(stats.draws,old);
assert.equal(stats.saves,stats.restores);

const listeners={},mql={matches:false,addEventListener:(k,f)=>listeners.reduce=f,removeEventListener(){}};
doc.addEventListener=(k,f)=>listeners[k]=f;doc.removeEventListener=()=>{};
let rafs=new Map(),id=0,mutation;
const env={document:doc,matchMedia:()=>mql,requestAnimationFrame:f=>{rafs.set(++id,f);return id},cancelAnimationFrame:i=>rafs.delete(i),MutationObserver:class{constructor(f){mutation=f}observe(){}disconnect(){}},ResizeObserver:class{observe(){}disconnect(){}},addEventListener(){},removeEventListener(){}};
const board={hidden:true,dataset:{}},canvas=makeCanvas();
const mounted=mountAtmosphere(board,canvas,env);
assert.ok(mounted);assert.equal(rafs.size,0);assert.equal(canvas.hidden,true);
function update(){mutation()}
function runFrame(now){const [key,f]=rafs.entries().next().value;rafs.delete(key);f(now);assert.equal(rafs.size,1)}
board.hidden=false;board.dataset.scene='fire';update();assert.equal(canvas.hidden,false);assert.equal(rafs.size,1);
runFrame(0);runFrame(34);runFrame(70);
board.dataset.scene='galaxy';update();assert.equal(rafs.size,1);runFrame(104);
delete board.dataset.scene;update();assert.equal(rafs.size,0);assert.equal(canvas.hidden,true);
board.dataset.scene='metal';update();assert.equal(rafs.size,1);
doc.hidden=true;listeners.visibilitychange();assert.equal(rafs.size,0);assert.equal(canvas.hidden,true);
doc.hidden=false;listeners.visibilitychange();assert.equal(rafs.size,1);
mql.matches=true;listeners.reduce();assert.equal(rafs.size,0);assert.equal(canvas.hidden,true);
mql.matches=false;listeners.reduce();assert.equal(rafs.size,1);
board.hidden=true;update();assert.equal(rafs.size,0);
board.hidden=false;update();assert.equal(rafs.size,1);mounted.dispose();assert.equal(rafs.size,0);
assert.equal(createAtmosphere({getContext:()=>null},{doc}),null);
const html=fs.readFileSync(new URL('./index.html',import.meta.url),'utf8');
const css=fs.readFileSync(new URL('./duel.css',import.meta.url),'utf8');
assert.match(html,/<canvas id="field-atmosphere" aria-hidden="true" hidden><\/canvas>/);
assert.match(html,/field-atmosphere\.js\?v=/);
assert.match(css,/#battle>#field-atmosphere\{[^}]*pointer-events:none/);
assert.match(css,/#battle\[data-layout=b\]>#field-atmosphere\{[^}]*grid-area:2\/2\/4\/3/);
console.log('PASS: 10 themes × 3 sizes × 300 frames, canvas bounds, stage transitions, one frame loop, off/hidden/reduced motion, cleanup and non-interactive grid layer');
