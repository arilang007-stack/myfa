import assert from 'node:assert/strict';
import fs from 'node:fs';
import {gradeOf} from '../../engine/custom_gr2.js';
import RARITY from '../../engine/data/rarity.js';
const read=p=>fs.readFileSync(new URL(p,import.meta.url),'utf8');
const app=read('./app.js'),css=read('./style.css');
const code=app.slice(app.indexOf('export function rareFoilPlan('),app.indexOf('function cardTile(')).replace('export function','function');
const node=cls=>({cls,children:[],attrs:{},dataset:{},classList:{contains:c=>cls.split(' ').includes(c)},style:{setProperty(k,v){this[k]=v;}},setAttribute(k,v){this.attrs[k]=v;},get nextElementSibling(){const p=this.parent;return p?.children[p.children.indexOf(this)+1];},replaceWith(e){const p=this.parent;p.children[p.children.indexOf(this)]=e;e.parent=p;this.parent=null;}});
const put=(parent,...children)=>{for(const child of children){if(child.parent)child.parent.children=child.parent.children.filter(x=>x!==child);parent.children.push(child);child.parent=parent;}};
const S={cards:Object.fromEntries(Object.keys(RARITY).map(id=>[id,{t:id[0]}]))};
const {plan,attach}=new Function('gradeOf','S','performance','mk','put',code+';return {plan:rareFoilPlan,attach:attachRareFoil};')(gradeOf,S,{now:()=>12000},(_,cls)=>node(cls),put);
let legend=0,ikazen=0,excluded=0;const seeds={};
for(const id of Object.keys(RARITY)){
 const type=id[0],grade=gradeOf(id),p=plan(id,type,42,12000);
 if(['U','M'].includes(type)&&['legend','ikazen'].includes(grade)){
  assert.equal(p.grade,grade);assert.ok(p.period>=5500&&p.period<=8000);
  assert.ok(p.offset<=0&&p.offset>-p.period);assert.equal(plan(id,type,42,12010).offset,-(((-p.offset)+10)%p.period));
  grade==='legend'?legend++:ikazen++;seeds[grade]??=id;
 }else{assert.equal(p,null);excluded++;}
}
assert.ok(legend&&ikazen);
assert.equal(plan('U999999','U',1,0),null);
assert.notEqual(plan(seeds.legend,'U'===seeds.legend[0]?'U':'M',1,0).period,plan(seeds.legend,seeds.legend[0],2,0).period);
for(const id of Object.values(seeds)){
 for(const zone of ['hand','field'])for(const p of [0,1]){
  for(const hidden of [true,false]){
   const tile=node('card'),face=node('card-face');put(tile,face);
   attach(tile,id,10,{zone,p,hidden,i:0});
   const permitted=!hidden&&(zone==='field'||p===0);
   assert.equal(face.children.length,permitted?1:0);
   if(permitted){assert.equal(face.children[0].dataset.grade,gradeOf(id));assert.equal(face.children[0].attrs['aria-hidden'],'true');}
  }
 }
 const tile=node('card'),art=node('art'),fallback=node('art-fallback');put(tile,art,fallback);
 attach(tile,id,10,{zone:'hand',p:0,i:0});
 assert.equal(tile.children.length,1);assert.equal(tile.children[0].cls,'card-face');
 assert.deepEqual(tile.children[0].children.map(x=>x.cls),['art','art-fallback','rare-foil']);
}
assert.match(app,/if\(ref.p===0\|\|ref.zone==='field'&&\(u\?\.kind==='U'\|\|u\?\.publicResult===true\)\)attachRareFoil/);
assert.match(app,/attachRareFoil\(tile,u.id,u.key,\{p:P.p,zone:'field',i:j\}\)/);
const replay=app.slice(app.indexOf('function replayCard('),app.indexOf('// Decorative, event-driven effects:'));
assert.doesNotMatch(replay,/attachRareFoil/);
assert.match(css,/\.card-face>\.rare-foil\{[\s\S]*?overflow:hidden;[\s\S]*?pointer-events:none/);
assert.match(css,/\.rare-foil\[data-grade="legend"\]::before/);
assert.match(css,/\.rare-foil\[data-grade="ikazen"\]::before/);
assert.match(css,/prefers-reduced-motion:reduce\)\{#battle \.rare-foil\{display:none/);
console.log('PASS foil DB grades: '+legend+' legend, '+ikazen+' ikazen U/M; '+excluded+' other DB rows excluded; live/replay/hidden/original and motion contracts');
