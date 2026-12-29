import assert from 'node:assert/strict';
import fs from 'node:fs';
import {newGame,actor} from '../../engine/game.js';
import {playTurn} from '../ai_levels.js';
import {replayFrames,COIN_TIMING,freshCoinRoll} from './replay_frames.js';
const read=n=>JSON.parse(fs.readFileSync(new URL('../../engine/data/'+n+'.json',import.meta.url)));
const cards=read('cards'),effects=read('effects'),abilities=read('abilities'),decks=read('decks');
const expand=no=>decks.find(d=>d.no===no).cards.flatMap(([id,n])=>Array(n).fill(id));
const counts={coin:0,hit:0,magic:0,enchant:0,destroy:0};
let games=0;
for(let seed=1;seed<=12;seed++){
  const S=newGame({cards,effects,abilities,decks:[expand(seed%2?'284':'113'),expand(seed%2?'2':'104')],seed,options:{frontInsert:true}});
  while(S.phase!=='over'&&S.turn<200){
    const before=S.log.length;playTurn(S,{level:'normal'});
    const events=S.log.slice(before),frames=replayFrames(events,S.cards);
    const boundary=events.findIndex(e=>e.e==='phase'&&['battleEnd','soulCost'].includes(e.phase)||e.e==='turn'||e.e==='end');
    const combat=boundary<0?events:events.slice(0,boundary);
    const selected=combat.filter(e=>Object.hasOwn(counts,e.e)),shown=frames.filter(f=>Object.hasOwn(counts,f.kind));
    assert.ok(frames.every(f=>!['phase-battleEnd','phase-soulCost','draw','upkeep','end'].includes(f.kind)));
    assert.deepEqual(shown.map(f=>f.kind),selected.map(e=>e.e),'engine event order');
    for(let i=0;i<selected.length;i++){
      const e=selected[i],f=shown[i];counts[e.e]++;
      if(e.e==='coin'){assert.deepEqual(f.cards,[e.a,e.d]);}
      if(e.e==='hit'){assert.equal(f.info.includes(String(e.dmg)),true);assert.deepEqual(f.cards.map(c=>c.stats),[e.source,e.target].filter(Boolean).map(c=>c.stats));}
      if(e.e==='magic')assert.equal(f.cards[0].id,e.id);
      if(e.e==='enchant')assert.equal(f.cards[0].id,e.id);
      if(e.e==='destroy'&&e.p===1&&S.cards[e.id]?.t!=='U')assert.equal(f.cards[0].id,null);
    }
  }
  assert.equal(S.phase,'over');games++;
}
assert.ok(Object.values(counts).every(n=>n>0),JSON.stringify(counts));
// Retained rolls stay static; a new opponent can still roll.
const first={p:0,id:'U1',slot:0,f:[1],rolled:true,stats:[3,0,9]};
const retained={p:1,id:'U2',slot:0,f:[0,1],rolled:false,stats:[1,2,4]};
const repeat=replayFrames([{e:'coin',a:first,d:retained},{e:'coin',a:{...first,rolled:false},d:retained}],{});
assert.deepEqual(repeat.map(v=>v.title),['코인 판정','전투 대치']);
assert.equal(repeat[0].cards[1].rolled,false);
assert.equal(repeat[1].ms,650);
assert.equal(repeat[0].ms,1550);assert.equal(freshCoinRoll(repeat[0]),true);assert.equal(freshCoinRoll(repeat[1]),false);
assert.equal(COIN_TIMING.spin,1200);assert.equal(COIN_TIMING.spin+COIN_TIMING.stagger+COIN_TIMING.hold,repeat[0].ms);
const noCoins=replayFrames([{e:'coin',a:{...first,f:[]},d:{...retained,f:[]}}],{})[0];
assert.equal(freshCoinRoll(noCoins),false);assert.equal(noCoins.ms,650);
assert.match(repeat[0].info,/유지/);
// Only activated magic is revealed, not hidden set/destroy or opponent draw/hand.
const hidden=[{e:'magicSet',p:1,id:'M00001'},{e:'enchantSet',p:1,id:'E00001'},{e:'draw',p:1,n:2,life:-2,ids:['U00581']},{e:'destroy',p:1,id:'M00001',slot:0},{e:'magic',p:1,id:'M00002',slot:0}];
const f=replayFrames(hidden,cards);assert.deepEqual(f.map(x=>x.kind),['destroy','magic']);
assert.equal(f[0].cards[0].id,null);assert.equal(f[1].cards[0].id,'M00002');
assert.ok(!JSON.stringify(f).includes('M00001')&&!JSON.stringify(f).includes('U00581')&&!JSON.stringify(f).includes('E00001'));
// Even if upkeep triggers status changes or destroys units, do not reopen the combat dialog.
const routine=[{e:'phase',phase:'battleEnd'},{e:'statusGone',p:0,slot:0,name:'중독'},{e:'phase',phase:'soulCost'},{e:'upkeep',p:0,up:1,paid:1,life:0},{e:'draw',p:0,n:2,life:-2},{e:'destroy',p:0,slot:0,id:'U00581'},{e:'end',winner:1}];
assert.deepEqual(replayFrames(routine,cards),[]);
assert.deepEqual(replayFrames([{e:'phase',phase:'battle'},{e:'direct',p:1,life:-2,source:first},...routine],cards).map(f=>f.kind),['phase-battle','direct']);
assert.deepEqual(replayFrames([{e:'phase',phase:'battle'},{e:'direct',p:1,life:-2,source:first},{e:'end',winner:0}],cards).map(f=>f.kind),['phase-battle','direct']);
console.log('PASS',games,'actual-engine matches, ordered events',counts,'hidden information protected');
