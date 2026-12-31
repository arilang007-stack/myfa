import assert from 'node:assert/strict';
import fs from 'node:fs';
import {newGame} from '../../engine/game.js';
import {playTurn} from '../../engine/ai.js';
import {replayFrames,publicFieldChange} from './replay_frames.js';
const read=k=>JSON.parse(fs.readFileSync(new URL('../../engine/data/'+k+'.json',import.meta.url)));
const cards=read('cards'),effects=read('effects'),abilities=read('abilities'),decks=read('decks');
const counts={transform:0,summon:0,magicMade:0,equip:0};
const examples={};
for(let seed=1;seed<=80;seed++){
 const ids=[decks[(seed*7)%decks.length],decks[(seed*13+41)%decks.length]].map(d=>d.cards.flatMap(([id,n])=>Array(n).fill(id)));
 const S=newGame({cards,effects,abilities,decks:ids,seed,options:{frontInsert:true}});
 while(S.phase!=='over'&&S.turn<200){
  let off=S.log.length;
  playTurn(S,{burnUnsupported:true,afterAction:(state)=>{
   const es=state.log.slice(off);off=state.log.length;
   const start=es.findIndex(e=>e.e==='phase'&&['enchant','battle'].includes(e.phase));if(start<0)return;
   const end=es.findIndex((e,i)=>i>start&&(e.e==='phase'&&['battleEnd','soulCost'].includes(e.phase)||['turn','end'].includes(e.e)));
   const combat=es.slice(start,end<0?undefined:end);
   const expected=combat.filter(e=>Object.hasOwn(counts,e.e)&&publicFieldChange(e,cards));
   const frames=replayFrames(combat,cards).filter(f=>Object.hasOwn(counts,f.kind));
   assert.deepEqual(frames.map(f=>f.kind),expected.map(e=>e.e));
   for(let i=0;i<expected.length;i++){
    const e=expected[i],f=frames[i];counts[e.e]++;
    assert.equal(f.cards[0].slot,e.slot);assert.equal(f.cards[0].p,e.p);
    if(e.p===1&&cards[e.id]?.t==='M'&&!e.publicResult){
      assert.equal(f.cards[0].id,null);
      assert.ok(!JSON.stringify(f).includes(e.id));
    }else assert.equal(f.cards[0].id,e.id);
    if(e.e==='transform')examples[e.id]=cards[e.id].n;
   }
  }});
 }
 assert.equal(S.phase,'over');
}
for(const n of Object.values(counts))assert.ok(n>0);
const hidden={e:'transform',p:1,slot:0,from:'M00001',id:'M00015'};
const reveal={...hidden,publicResult:true};
assert.equal(publicFieldChange(hidden,cards).cards[0].id,null);
assert.equal(publicFieldChange(reveal,cards).cards[0].id,'M00015');
assert.ok(!JSON.stringify(publicFieldChange(reveal,cards)).includes('M00001'));
console.log({games:80,counts,examples});
