import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {dropAction} from './drag.js';
const app=readFileSync(new URL('./app.js',import.meta.url),'utf8');
const piece=(start,end)=>app.slice(app.indexOf(start),app.indexOf(end,app.indexOf(start)));
const tile=piece('function cardTile(', 'function rowTitle(');
const detail=piece('function openDetail(', 'function dropTarget(');
let taps=0, drops=0, closed=0, swapSource=null, available=[];
function mk(tag,cls,text){return {tag,cls,text,className:cls,dataset:{},listeners:{},addEventListener(k,f){this.listeners[k]=f},setAttribute(){},children:[]};}
const make=new Function('actionsFor','mk','bindCardDrag','dropAction','available','tapCard','dropTarget','put','swapSource',tile+';return cardTile');
const newTile=()=>make(()=>[],mk,()=>{},dropAction,available,()=>taps++,()=>drops++,(el,item)=>el.children.push(item),swapSource);
for(const ref of [{p:0,zone:'field',i:0},{p:1,zone:'field',i:0},{p:0,zone:'hand',i:0}]){
 const e=newTile()(ref,null);assert.equal(e.listeners.click,undefined);
}
assert.equal(drops,2);assert.equal(taps,0);
swapSource=1;
assert.equal(newTile()({p:0,zone:'field',i:0},null).listeners.click,undefined);
available=[{t:'swap',slot:0,to:1}];
newTile()({p:0,zone:'field',i:0},null).listeners.click();
assert.equal(taps,1);
assert.equal(newTile()({p:1,zone:'field',i:0},null).listeners.click,undefined);
const enter=new Function('cardAt','S','enchantAt','closeStateInfo',detail+';return openDetail')(()=>null,{players:[{field:[]},{field:[]}]},()=>null,()=>closed++);
enter({p:0,zone:'field',i:0});enter({p:1,zone:'field',i:0});enter({p:0,zone:'hand',i:0});
assert.equal(closed,0);
assert.ok(app.includes("if(visible)openDetail({p,zone:'enchant',i,j})"));
console.log('empty slots: both fields, hand, drag target, legal swap, inspector guard passed');
