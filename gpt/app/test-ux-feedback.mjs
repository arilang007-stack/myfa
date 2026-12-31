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
const ap=cell(8,'c','ap','readout'),hp=cell(3,'c','hp','readout');
flashActorStats(root(ap,hp),[{key:'ap',value:5},{key:'hp',value:3}],100);
assert.ok(ap.classes.has('ux-up'));assert.equal(ap.children[0].textContent,'+3');assert.equal(hp.classes.size,0);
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
