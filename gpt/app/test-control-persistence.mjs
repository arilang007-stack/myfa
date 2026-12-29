import fs from 'node:fs';
import assert from 'node:assert/strict';
import {newGame,actor,act,costOf,hooks,liveSoulMarks} from '../../engine/game.js';
const read=n=>JSON.parse(fs.readFileSync(new URL('../../engine/data/'+n+'.json',import.meta.url)));
const cards=read('cards'),effects=read('effects'),abilities=read('abilities');
const replay=JSON.parse(fs.readFileSync(process.argv[2]||new URL('../replays/20261229143043102-5e4af1b5-386d-4d6a-815e-67b114d333a2.json',import.meta.url)));
const S=newGame({cards,effects,abilities,decks:replay.decks,seed:replay.seed,options:replay.options});
for(let i=0;i<=34;i++){
 const a=replay.actions[i];assert.equal(actor(S),a.side,'replay actor '+i);
 const events=act(S,a.action);
 if(i===24){
  assert.ok(events.some(e=>e.e==='handFx'&&e.id==='U07703'&&e.skill==='컨트롤카드'&&e.fromLv===4&&e.toLv===3));
  const h=S.players[0].hand.find(c=>c?.id==='U07703');
  assert.equal(h.lvPerm,true);assert.equal(costOf(S,h).t,3);
 }
 if(i===26||i===34){
  const u=S.players[0].field.find(u=>u?.card.id==='U07703');
  assert.ok(u);assert.equal(u.lv,3);assert.equal(costOf(S,u.card).t,3);
  assert.equal(liveSoulMarks(S,u.card,u).upkeep,3);
 }
}
assert.equal(S.turn,6);
console.log('Actual recorded battle: turn 5 summon and turn 6 Lv3, cost/upkeep 3 retained.');
for(const id of ['U08673','U07377'])for(const [ap,initial,expected] of [[1,4,3],[0,4,4],[1,2,2]]){
 const defs={...cards,[id]:{...cards[id],st:ap+' / 1 / 5',coin:'0 / 0 / 0'},
   guard:{t:'U',n:'방어',lv:1,st:'0 / 5 / 9',coin:'0 / 0 / 0',cost:{a:{},t:0},up:0}};
 const G=newGame({cards:defs,effects,abilities,decks:[0,1].map(()=>Array(50).fill('L00007')),seed:23,options:{frontInsert:true}});
 const [p,q]=G.players,c=id=>({id,k:G.uid++});
 G.attacker=0;G.phase='atk';p.lp=10;p.soul={a:{},t:20};
 p.hand[0]=c(id);act(G,{t:'summon',h:0,slot:0});
 const h=Object.assign(c('U07703'),initial===2?{lvOv:2,lvPerm:true,costOv:{a:{},t:2},hup:-2}:{});
 const second=c('U07703');p.hand=[c('L00007'),h,second,null,null,null];
 act(G,{t:'ready'});q.hand[0]=c('guard');act(G,{t:'summon',h:0,slot:0});
 act(G,{t:'ready'});
 assert.equal(costOf(G,h).t,expected,id+' '+ap+' '+initial);
 assert.equal(second.lvOv,undefined);assert.equal(second.costOv,undefined);
 assert.equal(h.lvPerm,expected<initial||initial===2?true:undefined);
 // Simulate the next legal planning phase with the original hand instance.
 if(p.field[0])hooks(G).destroy(p,p.field[0],'test');
 G.attacker=0;G.phase='atk';p.soul={a:{},t:20};
 const slot=p.hand.indexOf(h);assert.ok(slot>=0);act(G,{t:'summon',h:slot,slot:0});
 const u=p.field.find(v=>v?.card===h);assert.ok(u);assert.equal(u.lv,expected);
 act(G,{t:'ready'});act(G,{t:'ready'});
 assert.equal(u.lv,expected,id+' after next turn');assert.equal(costOf(G,h).t,expected);
}
console.log('Both control variants: AP gate, min 2, same-name isolation and summon/turn persistence.');
