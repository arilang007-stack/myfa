import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {newGame,act,hooks} from '../../engine/game.js';
import {replayFrames} from './replay_frames.js';
import {spellImpactTargets} from './spell_impact.js';
import {mappedSpellSprite} from './card_fx.js';
import {spriteForFrame,beginSpellImpact,hasSpellImpact} from './battle_sprites.js';
const unit=(key,slot,hp=10)=>({kind:'U',id:'U99001',key,engineSlot:slot,view:{stats:[{value:1},{value:0},{value:hp}],statuses:[]}});
const magic=(key,slot)=>({kind:'M',id:'M99001',key,engineSlot:slot});
const hidden=slot=>({kind:'hidden',engineSlot:slot});
const board=(a,b)=>[{p:0,field:a},{p:1,field:b}];
const base=board([magic(1,0),unit(2,1)],[unit(3,0),unit(4,1),hidden(2)]);
const cast={e:'magic',p:0,slot:0,id:'M99001',board:base,castOpponent:{p:1,slot:0,id:'U99001',key:3}};
const end={e:'phase',phase:'battleEnd',board:base};
const effect=(b,extra={})=>({e:'effect',id:'M99001',n:1,op:'deal_damage',board:b,...extra});
const ref=(p,slot,key)=>({p,slot,id:'U99001',key});
const rows={M99001:['magic_hit','py7'],E99001:['magic_up','py2']};
assert.deepEqual(spellImpactTargets([cast,end],0),[]);
assert.deepEqual(spellImpactTargets([cast,effect(base,{n:0,targets:[[1,0]]}),end],0),[]);
const damaged=board(base[0].field,[unit(3,0),unit(4,1,7),hidden(2)]);
assert.deepEqual(spellImpactTargets([cast,effect(damaged,{targets:[[1,1]]}),end],0),[ref(1,1,4)]);
assert.deepEqual(spellImpactTargets([cast,effect(damaged),end],0),[ref(1,1,4)]);
assert.deepEqual(spellImpactTargets([cast,effect(damaged,{targets:[[1,0]]}),end],0),[ref(1,0,3)],'exact target beats unrelated stat delta');
assert.deepEqual(spellImpactTargets([cast,effect(damaged,{op:'create_card'}),end],0),[]);
const all=board([magic(1,0),unit(2,1,9)],[unit(3,0,8),unit(4,1,8),hidden(2)]);
assert.deepEqual(spellImpactTargets([cast,effect(all,{n:3,targets:[[0,1],[1,0],[1,1]]}),end],0),[ref(0,1,2),ref(1,0,3),ref(1,1,4)]);
const gone=board(base[0].field,[unit(3,0),unit(4,1)]);
assert.deepEqual(spellImpactTargets([cast,{e:'magicGone',p:1,slot:2,id:'M_private',board:gone},effect(gone),end],0),[{p:1,slot:2,hidden:true}]);
assert.deepEqual(spellImpactTargets([cast,{...effect(damaged),id:'M99002'},effect(damaged,{n:1}),end],0),[]);
assert.deepEqual(spellImpactTargets([cast,{...cast,p:1,id:'M99002'},effect(damaged),end],0),[]);
const moved=board([magic(1,0),unit(2,0)],[unit(3,1),unit(4,0),hidden(2)]);
assert.deepEqual(spellImpactTargets([cast,effect(moved),end],0),[]);
const made=board(base[0].field,[...base[1].field,unit(8,3)]);
assert.deepEqual(spellImpactTargets([cast,{e:'summon',p:1,slot:3,board:made},effect(made),end],0),[]);
const ecast={e:'enchant',field:1,owner:0,slot:1,id:'E99001',board:base};
assert.deepEqual(spellImpactTargets([ecast,{...effect(damaged),id:'E99001',targets:[[1,1]]},end],0),[ref(1,1,4)]);
const castFrame={kind:'magic',fx:{type:'cast',source:0},cards:[{id:'M99001',p:0,action:'cast'}]};
const enchFrame={kind:'enchant',fx:{type:'enchant'},slotCast:{id:'E99001',p:0,action:'cast'}};
assert.equal(spriteForFrame(castFrame,rows),'magicactive');
assert.equal(mappedSpellSprite(castFrame,rows),'magic_hit');
assert.equal(spriteForFrame({kind:'spell-impact',castFrame},rows),'magic_hit');
assert.equal(mappedSpellSprite(enchFrame,rows),'magic_up');
assert.equal(mappedSpellSprite({...castFrame,cards:[{...castFrame.cards[0],hidden:true}]},rows),null);
assert.equal(mappedSpellSprite({...castFrame,cards:[{id:'M99999',p:0,action:'cast'}]},rows),null);
assert.equal(mappedSpellSprite({...castFrame,kind:'magic-pair'},rows),null);
const U={n:'테스트 유닛',t:'U',at:'불',lv:1,up:0,cost:{t:0,a:{}},st:'1 / 0 / 20',coin:'0 / 0 / 0',sk:'일반공격',def:'일반방어'};
const cards={U99001:U,M99001:{n:'시험 주문',t:'M',at:'불',lv:1,cost:{t:0,a:{}}},E99001:{n:'시험 인챈트',t:'E',at:'물',lv:1,keep:2,up:0,cost:{t:0,a:{}}}};
function run(side,mode,capture){
 const deck=Array(30).fill('U99001');
 const effects={M99001:[['activated','',mode==='single'?'last_enemy_field_unit':'all_enemies','deal_damage','damage=2;order=HP','instant','test']],E99001:[['on_enchant','','slot_unit','modify_stats','ap=+2','n_turns:1','testE']]};
 const S=newGame({cards,effects,decks:[deck,deck],seed:123,options:{coinRate:1}});
 S.attacker=side;const A=S.players[side],D=S.players[1-side];
 A.field[0]={kind:'M',card:{id:'M99001',k:S.uid++},owner:side,slot:0,lv:1,acted:false,placedTurn:S.turn};
 const first=hooks(S).summon(D,'U99001',0,{}),last=hooks(S).summon(D,'U99001',1,{});
 D.ench[1].push({card:{id:'E99001',k:S.uid++},owner:side,keep:2,up:0,placedTurn:S.turn,ok:true,open:false});
 act(S,{t:'ready'});const start=S.log.length;
 const events=act(S,{t:'ready'},{captureReplay:capture});
 return {S,events,log:S.log.slice(start),first:first.card.k,last:last.card.k};
}
for(const side of [0,1])for(const mode of ['single','all']){
 const actual=run(side,mode,true),plain=run(side,mode,false);
 assert.deepEqual(actual.log,plain.log);assert.deepEqual(actual.S.players,plain.S.players);
 const frames=replayFrames(actual.events,cards);
 const f=frames.find(v=>v.kind==='magic'),e=frames.find(v=>v.kind==='enchant');
 assert.deepEqual(f?.spellTargets?.map(t=>t.key).sort(),(mode==='single'?[actual.last]:[actual.first,actual.last]).sort(),'real engine damage targets');
 assert.deepEqual(e?.spellTargets?.map(t=>t.key),[actual.last],'real engine enchant target');
 assert.ok(f.spellTargets.every(t=>t.p===1-side));
}
const app=readFileSync(new URL('./app.js',import.meta.url),'utf8');
assert.match(app,/await pauseReplay\(windup\/frameSpeed\)/);
assert.match(app,/await pauseReplay\(flight\/frameSpeed\)/);
assert.match(app,/spellVisual\.impact\(impact\/frameSpeed\)/);
assert.match(app,/finally\{spellVisual\?\.remove\(\)/);
console.log('PASS spell impact: real engine single/all/slot both sides, no target/no-op, hidden, source identity, duplicate unit, unrelated effect, movement/create, mapped sprite and cleanup');

const {loadCardFx}=await import('./card_fx.js?v=20270101-spellimpact125');
await loadCardFx(async()=>({ok:true,json:async()=>rows}));
assert.ok(hasSpellImpact(castFrame));
function el(rect){
  return {children:[],dataset:{},style:{setProperty(k,v){this[k]=v;}},isConnected:true,
    setAttribute(){},append(...x){this.children.push(...x);},replaceChildren(...x){this.children=x;},
    remove(){this.isConnected=false;},getBoundingClientRect(){return rect;}};
}
const prevDoc=globalThis.document;globalThis.document={createElement:()=>el()};
try{
  const root=el(),source=el({left:100,top:100,width:100,height:140}),target=el({left:300,top:200,width:80,height:100});
  const visual=beginSpellImpact(root,castFrame,source,[source,target,target],396);
  assert.ok(visual);
  const layer=root.children[0];
  assert.equal(layer.children.length,1,'same-slot target has no travel and duplicate target is deduped');
  assert.equal(layer.children[0].style['--flight-x'],'190px');
  visual.impact(720);
  assert.equal(layer.children.length,2);
  assert.ok(layer.children.every(x=>x.className==='spell-impact-burst'));
  visual.remove();assert.equal(layer.isConnected,false);
  assert.equal(beginSpellImpact(root,{...castFrame,cards:[{...castFrame.cards[0],hidden:true}]},source,[target],400),null);
}finally{globalThis.document=prevDoc;}
console.log('PASS spell overlay geometry, same-slot pulse, deduplication and hidden cast rejection');
