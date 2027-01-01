import {canPay} from '../../engine/game.js';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {describeShadows,shadowCostLabel,shadowAvailability} from './shadow_info.js';
import {shadowCost,shadowOpen,shadowsOf} from '../../engine/effects.js';
const read=f=>readFileSync(new URL(f,import.meta.url),'utf8');
const data=n=>JSON.parse(read('../../engine/data/'+n+'.json'));
const app=read('app.js'),cardNotes=JSON.parse(read('card_notes.json'));
const S={cards:data('cards'),effects:data('effects'),ab:data('abilities'),phase:'atk',players:[{field:[],soul:{t:3,a:{}}}]};
const nodes={},id='U07336',u={kind:'U',card:{id,k:77},owner:0,slot:0};
S.players[0].field.push(u);
function mk(tag,cls,label=''){
  return {tag,cls,label,dataset:{},children:[],setAttribute(k,v){this[k]=v},
    showModal(){this.open=true},close(){this.open=false},replaceChildren(){this.children=[]},
    get textContent(){return this.label+this.children.map(x=>x.textContent).join(' ')},
    set textContent(v){this.label=String(v)}};
}
const $=k=>nodes[k]??=mk('div'),btn=(label,click,cls)=>Object.assign(mk('button',cls,label),{click});
const used=[],available=[0,1].map(k=>({t:'shadow',slot:0,k}));
const vars={S,cardNotes,describeShadows,shadowCostLabel,shadowAvailability,shadowCost,shadowsOf,shadowOpen,
  $,btn,mk,put:(el,...items)=>el.children.push(...items),name:k=>S.cards[k].n,actor:()=>0,available,
  busy:false,failed:false,canPay,humanAction:a=>used.push(a.k)};
const api=new Function(...Object.keys(vars),'let replaying=false;'+app.slice(app.indexOf('function shadowEntries('),
  app.indexOf('// Only decorate a unit'))+';return {shadowTrigger,replayShadowTrigger,renderShadowPicker,replay(){replaying=true}}')(...Object.values(vars));
const body=$('shadow-picker-body'),buttons=()=>body.children.map(r=>r.children.at(-1));
const mark=api.shadowTrigger(u,0);
assert.equal(mark.dataset.shadowReady,'2');
mark.click();
assert.equal(body.children.length,2);
assert.equal($('shadow-balance').textContent,'3');
assert.match(body.textContent,/소울 1 소모 · 잔여 2/);
assert.match(body.textContent,/소울 2 소모 · 잔여 1/);
for(const row of body.children){assert.equal(row.click,undefined);assert.equal(row.children[1].click,undefined)}
buttons()[1].click();assert.deepEqual(used,[1]);
S.players[0].field[0]={...u,card:{id,k:78}};
buttons()[0].click();assert.deepEqual(used,[1]);
S.players[0].field[0]=u;available.pop();S.players[0].soul.t=1;
api.shadowTrigger(u,0).click();
assert.deepEqual(buttons().map(b=>b.disabled),[false,true]);
assert.match(body.textContent,/소울 1 부족/);
assert.doesNotMatch(body.textContent,/잔여 -/);
buttons()[1].click();assert.deepEqual(used,[1]);
u.shGone=[0];assert.equal(api.shadowTrigger(u,0).dataset.shadowCount,'1');
u.shGone=[0,1];assert.equal(api.shadowTrigger(u,0),null);
let abilities=0,cards=0;
for(const [key,v] of Object.entries(S.ab)){
  if(!v.sh?.length)continue;
  const rows=v.sh.map((sh,k)=>({k,sh,cost:null,reason:'확인만 가능'}));
  api.renderShadowPicker(key,rows,v.sh,0,()=>assert.fail());
  assert.equal(body.children.length,rows.length);
  assert.ok(buttons().every(b=>b.disabled));
  assert.doesNotMatch(body.textContent,/undefined|NaN/);
  abilities+=rows.length;cards++;
}
api.replay();
api.replayShadowTrigger({id,shadowInfo:{all:S.ab[id].sh,rows:[{k:1,cost:{t:2,a:{}}}]}},4).click();
assert.match(body.textContent,/전투 중 · 확인만 가능/);
assert.equal(buttons()[0].disabled,true);
assert.doesNotMatch(body.textContent,/잔여/);
console.log('PASS shadow picker, '+cards+' cards / '+abilities+' rows, cost, stale slot, spend, disabled and replay');
