import assert from 'node:assert/strict';
import fs from 'node:fs';
import { newGame, actor, act, legalActions } from '../engine/game.js';
import { chooseAction, chooseLegacyAction } from './ai_v5_candidate.js';
const read=n=>JSON.parse(fs.readFileSync(new URL('../engine/data/'+n+'.json',import.meta.url)));
const cards=read('cards'),effects=read('effects'),abilities=read('abilities'),decks=read('decks').filter(d=>d.cards.every(([id])=>cards[id]));
const expand=d=>d.cards.flatMap(([id,n])=>Array(n).fill(id));
let checks=0, tactical=0;
for(const level of ['normal','hard']){
 for(let pair=0;pair<4;pair++){
  const data={cards,effects,abilities,decks:[expand(decks[pair*17]),expand(decks[pair*19+1])],seed:113000+pair,options:{frontInsert:true}};
  const a=newGame(data), b=newGame(data);
  for(let i=0;i<80&&a.phase!=='over';i++){
   const actions=legalActions(a);
   if(actions.some(x=>['summon','magic','item','shadow','hero','enchant'].includes(x.t))&&!actions.some(x=>x.t==='terrain')){
    const enemy=b.players[1-actor(b)], saved=[enemy.hand,enemy.deck];
    // 같은 개수의 비공개 카드만 완전히 바꾼다.
    enemy.hand=enemy.hand.map(c=>c?{...c,id:'U02910'}:null);
    enemy.deck=enemy.deck.map(c=>({...c,id:'U02910'}));
    const snap=s=>JSON.stringify([s.players,s.turn,s.phase,s.uid,s.log]);
    const before=snap(a), beforeB=snap(b);let error;
    const rng=a.rng;
    const blocked=()=>{throw Error('AI used real RNG');};
    a.rng={next:blocked,int:blocked,shuffle:blocked};
    const x=chooseAction(a,{level,onPredictionError:e=>{error=e;}}),y=chooseAction(b,{level,onPredictionError:e=>{error=e;}});
    a.rng=rng;
    if(error)throw error;
    assert.deepEqual(x,y,'hidden identities changed decision');
    assert.equal(snap(a),before,'AI changed real game');
    assert.equal(snap(b),beforeB,'AI changed real game');
    enemy.hand=saved[0];enemy.deck=saved[1];
    assert.equal(a.rng.next(),b.rng.next()); // 두 상태의 실제 난수열은 같아야 한다.
    checks++;if(x.t!=='ready')tactical++;
    if(checks>=32&&level==='hard')break;
   }
   const step=chooseLegacyAction(a,{level:'normal'});act(a,step);act(b,step);
  }
 }
}
assert(checks>=8);
console.log('AI public-information and state tests:',checks,'decisions, tactical:',tactical);

// Two independently strong summons must not crowd out a spell-first plan.
{
 const {selectComboBranches}=await import('./ai_v5_candidate.js');
 const a={a:{t:'summon',h:0},score:10}, b={a:{t:'summon',h:1},score:9}, c={a:{t:'magic',h:2},score:4}, d={a:{t:'item',h:3},score:3};
 assert.deepEqual(selectComboBranches([d,a,c,b]),[a,b,c]);
 assert.deepEqual(selectComboBranches([c,a,d]),[a,c]);
 assert.deepEqual(selectComboBranches([]),[]);
 console.log('PASS bounded diverse combination branches');
}
