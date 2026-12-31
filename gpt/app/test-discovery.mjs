import fs from 'node:fs';
import assert from 'node:assert/strict';
import {newGame,actor,act,hooks,strike,liveSoulMarks,costOf,legalActions} from '../../engine/game.js';
import {handUnitUpkeep} from '../../engine/effects.js';
import {handSoulSummary} from './card_display.js';
const read=n=>JSON.parse(fs.readFileSync(new URL(n,import.meta.url)));
const data=Object.fromEntries(['cards','effects','abilities'].map(n=>[n,read('../../engine/data/'+n+'.json')]));
const {cards}=data;
function game(){
 const S=newGame({...data,decks:[0,1].map(()=>Array(50).fill('L00007')),seed:23});
 S.attacker=0;S.phase='atk';
 const [p,q]=S.players,h=hooks(S),c=id=>({id,k:S.uid++});
 const knight=h.summon(p,'U06686',0,{});knight.base.ap=1;
 return {S,p,q,h,c,knight};
}
{
 const {S,p,q,h,c,knight}=game(),guard=h.summon(q,'U00089',0,{});
 guard.base.dp=50;guard.base.hp=100;
 let converted=0,zero=0;
 for(const [id,d] of Object.entries(cards)){
  if(d.t!=='U')continue;
  const first=c(id),duplicate=c(d.up?id:"U07335");
  p.hand=[null,c('M03603'),c('L00007'),c('I00576'),first,duplicate];
  S.log.length=0;
  strike(S,p,knight,q,guard,'attack');
  const events=S.log.filter(e=>e.skill==='신천지발견');
  assert.equal(events.length,1,id);assert.equal(events[0].id,id);
  assert.equal(liveSoulMarks(S,duplicate),null,id);
  if(!d.up){
   assert.equal(events[0].reason,'upkeep',id);
   assert.equal(liveSoulMarks(S,first),null,id);zero++;continue;
  }
  const marks=liveSoulMarks(S,first);
  assert.equal(marks.total,d.cost.t,id);assert.equal(marks.upkeep,d.up-1,id);
  const expected={...d.cost.a};
  if(d.at==='없음')assert.equal(marks.ncs,Math.max(0,d.cost.t-d.up+1-Object.values(expected).reduce((a,b)=>a+b,0)),id);
  else expected[d.at]=(expected[d.at]||0)+1;
  assert.deepEqual(costOf(S,first).a,expected,id);
  assert.ok(handSoulSummary(S,p.hand).includes('5번 '+d.n),id);
  // One extra deck card puts all six instances through the real shuffle/deal.
  p.deck=[c('L00007')];p.shuffled=false;p.placed=false;p.life=40;
  act(S,{t:'shuffle'});
  const found=p.hand.find(card=>card?.k===first.k);
  assert.deepEqual(liveSoulMarks(S,found),marks,id);
  assert.equal(p.hand.find(card=>card?.k===duplicate.k)?.hup,undefined,id);
  converted++;
 }
 console.log({converted,zero});
}
for(const mode of ['direct','zero','sealed','temporary']){
 const {S,p,c,knight}=game(),first=c(mode==='temporary'?'U00089':'U07335');
 if(mode==='zero')knight.base.ap=0;
 if(mode==='sealed')knight.sealed='turn';
 if(mode==='temporary')Object.assign(first,{episodeBack:{},episodeUp:2,lvOv:6,costOv:{a:{물:4},t:6}});
 p.hand=[first,c(first.id),null,null,null,null];
 act(S,{t:'ready'});
 const hands=new WeakMap(),ev=act(S,{t:'ready'},{captureReplay:true,onLocalHand:(b,h)=>hands.set(b,h)});
 const frame=ev.find(e=>e.e==='direct'&&e.source.id==='U06686');
 assert.ok(frame);const [seen,other]=hands.get(frame.board);
 assert.equal(other.hup,undefined);
 if(mode==='temporary'){
  assert.equal(handUnitUpkeep(S,seen),1);
  assert.deepEqual(seen.episodeBack.cost,{a:{물:5},t:8});
 }else assert.equal(handUnitUpkeep(S,seen),mode==='direct'?3:4);
}
{
 // Replay through the saved shuffle, then continue with legal passes and shuffles.
 const r=read('../replays/20261228234300133-8b1efc03-5425-48d4-af21-cf50cfaec723.json');
 const S=newGame({...data,decks:r.decks,seed:r.seed,options:r.options}),p=S.players[0];
 let key;
 for(const [i,v] of r.actions.entries()){
  if(i===18){key=p.hand[0].k;assert.equal(p.hand[0].id,'U07335');}
  act(S,v.action);
  if(i===26){assert.equal(p.deck.findIndex(c=>c.k===key),10);assert.equal(p.deck[10].hup,-1);}
 }
 const drawn=()=>p.hand.find(c=>c?.k===key);
 for(let i=0;i<60&&!drawn()&&S.phase!=='over';i++){
  const shuffle=actor(S)===0&&legalActions(S).find(a=>a.t==='shuffle');
  act(S,shuffle||{t:'ready'});
 }
 assert.equal(drawn()?.id,'U07335');
 assert.deepEqual(liveSoulMarks(S,drawn()),{total:5,upkeep:3,ncs:2,up:3,colors:[],cover:5});
 console.log('same card redrawn',S.turn,drawn().k,handSoulSummary(S,p.hand));
}
