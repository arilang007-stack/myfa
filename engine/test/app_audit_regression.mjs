import assert from 'node:assert/strict';
import fs from 'node:fs';
import {newGame,act,hooks,publicUnitDisplay,stat} from '../game.js';
import {synergy} from '../effects.js';
const read=n=>JSON.parse(fs.readFileSync(new URL('../data/'+n+'.json',import.meta.url)));
const cards=read('cards'),effects=read('effects'),abilities=read('abilities');
function setup(item,ap=3){
  const d={...cards,probe:{n:'검사용',t:'U',lv:2,st:ap+' / 0 / 20',coin:'0 / 0 / 0',cost:{a:{},t:0},up:0}};
  const S=newGame({cards:d,effects,abilities,decks:[0,1].map(()=>Array(30).fill('L00262')),seed:12});
  S.attacker=0;S.phase='atk';
  const [p,q]=S.players;
  function place(P,t,id,slot){
    P.hand[0]={id,k:S.uid++,eqAny:true};P.soul={t:50,a:{불:10,물:10,숲:10,대지:10,빛:10,암흑:10,금속:10}};
    act(S,{t,h:0,slot});
  }
  place(p,'summon','probe',0);place(p,'item',item,0);
  act(S,{t:'ready'});place(q,'summon','probe',0);place(q,'summon','probe',1);
  return {S,p,q,u:p.field[0]};
}
for(const ap of [3,-1]){
  const {S,u}=setup('I00576',ap);
  if(ap<0)u.mods.push({s:'ap',set:0,until:'perm',src:'fixture'});
  const before=stat(u,'ap');
  const events=act(S,{t:'ready'},{captureReplay:true});
  const view=events.find(e=>e.e==='hit'&&e.source.id==='probe').board[0].field[0].view;
  assert.equal(view.artId,ap>0?'U01031':undefined);
  assert.equal(u.card.id,'probe');assert.equal(stat(u,'ap'),before);
}
{
  const {S,p,q,u}=setup('I00516');
  const before=q.field.filter(Boolean).map(v=>publicUnitDisplay(v,S));
  hooks(S).destroy(p,u,'battle',q.field[0]);
  for(const [i,v] of q.field.filter(Boolean).entries()){
    const {artId,...view}=publicUnitDisplay(v,S);
    assert.equal(artId,'I00516');assert.equal(view.souls.cover,cards[artId].cost.t);
    assert.deepEqual(view,{...before[i],souls:{...before[i].souls,cover:cards[artId].cost.t}});assert.equal(v.card.id,'probe');
  }
}
for(const [id,hp] of [['I00566',1],['I00299',1],['I01198',-2]]){
  const {S,u}=setup(id);
  for(let i=0;i<2;i++){synergy(S,hooks(S));assert.equal(u.coinAdd.hp,hp);}
  assert.ok(!S.log.some(e=>e.e==='skip'&&e.id===id&&e.op==='modify_coin'));
}
console.log('PASS image-only skills, AP gate, snapshots, item coin recomputation');
for(const id of ['U07791','U08081']){
  const S=newGame({cards,effects,abilities,decks:[0,1].map(()=>Array(30).fill('L00262')),seed:12});
  S.attacker=0;S.phase='atk';const p=S.players[0];
  p.hand[0]={id,k:S.uid++};p.soul={t:50,a:{불:10,물:10,숲:10,대지:10,빛:10,암흑:10,금속:10}};
  act(S,{t:'summon',h:0,slot:0});
  assert.ok(p.field[0].st.some(s=>s.name==='응축'));
  act(S,{t:'ready'});act(S,{t:'ready'});
  assert.equal(S.log.filter(e=>e.e==='soulConvert'&&e.toColor).length,1,id);
  assert.ok(!S.log.some(e=>e.e==='skip'&&e.op==='convert_soul'));
}
console.log('PASS condensation conversion once per tick');
