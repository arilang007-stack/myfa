import assert from 'node:assert/strict';
import fs from 'node:fs';
import { newGame, actor, act, legalActions } from '../engine/game.js';
import { chooseAction, chooseLegacyAction } from './ai_v4_candidate.js';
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

// One-soul opening: a full hand with playable cheap units must be considered
// before spending life on a redraw. Engine legality, not UI heuristics.
{
 const S=newGame({cards,effects,abilities,decks:[Array(40).fill('U00019'),Array(40).fill('U00019')],seed:12,options:{frontInsert:true}});
 const p=S.players[actor(S)];p.back=[{id:'L00012',k:S.uid++}];p.soul={t:1,a:{물:1}};p.shuffled=false;p.placed=false;p.life=35;
 p.hand=Array.from({length:6},()=>({id:'U00019',k:S.uid++}));
 assert.ok(legalActions(S).some(a=>a.t==='shuffle'));
 assert.ok(legalActions(S).some(a=>a.t==='summon'));
 const a=chooseAction(S,{level:'normal',onPredictionError:e=>{throw e;}});
 assert.notEqual(a.t,'shuffle');
 assert.ok(legalActions(S).some(x=>JSON.stringify(x)===JSON.stringify(a)));
 console.log('PASS one-soul opening avoids premature paid redraw:',a.t);
}

// Full hand of costly cards and no remaining shuffle: burn only one card.
// With a hand vacancy or low life the recovery policy must not repeat.
{
 const S=newGame({cards,effects,abilities,decks:[Array(40).fill('U00026'),Array(40).fill('U00026')],seed:13,options:{frontInsert:true}});
 const p=S.players[actor(S)];p.back=[{id:'L00012',k:S.uid++}];p.soul={t:1,a:{물:1}};p.shuffled=true;p.placed=false;p.life=35;
 p.hand=Array.from({length:6},()=>({id:'U00026',k:S.uid++}));
 const opts={level:'normal',economy:false,recovery:true,onPredictionError:e=>{throw e;}};
 const a=chooseAction(S,opts);
 assert.equal(a.t,'burn');
 p.life=12;assert.equal(chooseAction(S,opts).t,'ready');
 p.life=35;act(S,a);assert.equal(chooseAction(S,opts).t,'ready');
 console.log('PASS blocked hand recovery burns at most one card and preserves low life');
}
