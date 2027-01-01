import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {numberDelta,captureFeedback,applyFeedback,flashActorStats,movementPlan,logCardId,resultFacts} from './ux_feedback.js';
function cell(value,key='metric:1:soul',stat='',part='resource'){
  const classes=new Set(),children=[];
  const e={dataset:{uxKey:key,uxValue:String(value),uxStat:stat,uxPart:part},
    closest(){return this},classList:{add:k=>classes.add(k),remove:(...ks)=>ks.forEach(k=>classes.delete(k))},
    style:{setProperty(){}},ownerDocument:{createElement(){return {setAttribute(){}}}},append(n){children.push(n)},
    querySelector(){return null},classes,children};
  return e;
}
const root=(...cells)=>({querySelectorAll:()=>cells});
assert.equal(numberDelta(3,7),4);
assert.equal(numberDelta(undefined,7),0);
let old=cell(8),next=cell(6);
applyFeedback(root(next),captureFeedback(root(old)),100,1000);
assert.ok(next.classes.has('ux-down'));assert.equal(next.children[0].textContent,'−2');
next=cell(8);applyFeedback(root(next),captureFeedback(root(old)),100);assert.equal(next.classes.size,0);
next=cell(9,'metric:0:soul');applyFeedback(root(next),captureFeedback(root(old)),100);assert.equal(next.classes.size,0);
next=cell(6);applyFeedback(root(next),captureFeedback(root(old)),100);
const rebuilt=cell(6);applyFeedback(root(rebuilt),captureFeedback(root(next)),300);assert.equal(rebuilt.dataset.uxAt,'100');
const later=cell(6);applyFeedback(root(later),captureFeedback(root(next)),1300);assert.equal(later.classes.size,0);
const ap=cell(8,'c','ap',''),dp=cell(3,'c','dp',''),hp=cell(-2,'c','hp','');
flashActorStats(root(ap,dp,hp),[{key:'ap',value:5},{key:'dp',value:3},{key:'hp',value:5}],100);
assert.ok(ap.classes.has('ux-up'));assert.ok(hp.classes.has('ux-down'));assert.equal(dp.classes.size,0);
for(const c of [ap,dp,hp])assert.equal(c.children.length,0,'stat feedback must not add separate delta text');
assert.equal(ap.dataset.uxAt,'100');assert.equal(hp.dataset.uxDelta,'-7');
const r=(left)=>({left,top:10,width:50,height:70}),card=(left,zone,p=0)=>({r:r(left),zone,p});
const before={cards:new Map([['own',card(20,'hand')],['gone',card(10,'field')]]),decks:new Map([[0,r(250)]])};
const after={cards:new Map([['own',card(80,'field')],['new',card(100,'hand')],['private',card(110,'hand',1)]]),decks:new Map()};
assert.deepEqual(movementPlan(before,after,{drawSides:[0,1]}).map(x=>[x.key,x.type]),[['own','move'],['new','draw']]);
assert.deepEqual(movementPlan(before,after,{drawSides:[0],drawOnly:true}).map(x=>x.key),['new']);
assert.deepEqual(movementPlan(before,after).map(x=>x.key),['own']);
const cards={m:{t:'M'},e:{t:'E'},u:{t:'U'},i:{t:'I'}};
for(const x of [{e:'magic',p:1,id:'m'},{e:'enchant',owner:1,id:'e'},{e:'skill',p:1,id:'u',n:1},{e:'shadow',p:0,id:'u'}])assert.equal(logCardId(x,cards),x.id);
for(const x of [{e:'magicSet',p:1,id:'m'},{e:'enchantSet',p:1,id:'e'},{e:'magic',p:1,id:'m',hidden:true},{e:'skill',p:1,id:'u',n:0},{e:'burn',p:1,id:'u'},{e:'destroy',p:1,id:'m'}])assert.equal(logCardId(x,cards),null);
assert.deepEqual(resultFacts({winner:0,turn:8,players:[{life:14},{life:0}],cards,log:[{e:'destroy',p:1,id:'u'},{e:'destroy',p:0,id:'u'},{e:'destroy',p:1,id:'m'}]}),{title:'승리',turn:8,life:[14,0],destroyed:1});
const app=await readFile(new URL('./app.js',import.meta.url),'utf8');
assert.match(app,/for\(const v of list\)if\(v.t!=='swap'\)/);
assert.match(app,/flashActorStats\(face,replayActorAt\(v,initialBoard\)/);
assert.match(app,/applyFeedback\(\$\('battle'\),feedback/);
assert.match(app,/if\(previousTurn!=null&&S.turn>previousTurn&&!over\)/);
assert.match(app,/if\(!feedback.played&&zone/);
assert.doesNotMatch(app,/markReplayChanges\(/);
console.log('PASS UX numeric reveal, no hidden log or hand identity, movement, turn, result, detail wiring');

// Exercise the actual shared in-card stat renderers and replayCard; no visual
// reconstruction or external stat row in either card presentation mode.
const snippet=(from,to)=>app.slice(app.indexOf(from),app.indexOf(to));
function el(tag,cls='',text=''){
  return {tag,cls,textContent:String(text??''),dataset:{},children:[],style:{setProperty(){}},
    setAttribute(k,v){this[k]=v},append(...nodes){this.children.push(...nodes)}};
}
const append=(node,...kids)=>node.append(...kids);
const statFactory=new Function('mk','put',snippet('export function valueOverlay(', 'export function skillOverlay(').replace('export function','function')+
  snippet('function statParts(', 'function coinRows(')+'\nreturn {valueOverlay,statRows};');
const {valueOverlay,statRows}=statFactory(el,append);
const data={stats:[{key:'ap',value:8,tone:'up'},{key:'dp',value:0,tone:'same'},{key:'hp',value:-2,tone:'down'}]};
const cardDef={st:'5/0/5'};
for(const mode of ['simple','original']){
  const simpleFace=(_,view)=>{const art=el('span','card-face');append(art,statRows(cardDef,view));return art;};
  const overlayFace=(_,view)=>{const art=el('span','card-face');append(art,valueOverlay(view));return art;};
  const replayCard=new Function('mk','put','who','name','replayStatusViews','cardPresentation','simpleFace','overlayFace','costFace',
    snippet('function replayCard(', '// Decorative, event-driven effects')+'\nreturn replayCard;')
    (el,append,()=>'',()=>'',new WeakMap(),mode,simpleFace,overlayFace,()=>el('img'));
  const card=replayCard({p:0,id:'U',stats:[8,0,-2]},data);
  const art=card.children.find(c=>c.cls==='card-face');
  assert.ok(art);assert.equal(card.children.some(c=>c.cls==='replay-stats'),false);
  assert.deepEqual(art.children[0].children.map(c=>[c.dataset.uxStat,c.dataset.uxValue]),[['ap','8'],['dp','0'],['hp','-2']]);
  assert.equal(art.children[0].children[2].children[0].dataset.sign,'minus');
  const noSnapshot=replayCard({p:0,id:'U',stats:[8,0,-2],previous:[5,0,5]},undefined);
  assert.deepEqual(noSnapshot.children.find(c=>c.cls==='card-face').children[0].children.map(c=>c.dataset.uxValue),['8','0','-2']);
}
const css=await readFile(new URL('./style.css',import.meta.url),'utf8');
assert.doesNotMatch(app,/['"]replay-stats['"]/);
assert.match(css,/animation:clash-stat-glow var\(--ux-duration,500ms\)/);
assert.doesNotMatch(css,/replay-stats|ux-readout/);
assert.equal((app.match(/flashActorStats\([^;]+500\/frameSpeed\)/g)||[]).length,2);
console.log('PASS approved clash stats: both in-card renderers, signed values, no duplicate readout or delta, subtle numeric glow');
