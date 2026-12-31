import assert from 'node:assert/strict';
import fs from 'node:fs';
import {newGame,act,hooks,legalActions} from '../../engine/game.js';
import {assertState} from '../../engine/test/state_audit.mjs';
import {replayFrames} from './replay_frames.js';
const read=n=>JSON.parse(fs.readFileSync(new URL('../../engine/data/'+n+'.json',import.meta.url)));
const cards=read('cards'),effects=read('effects'),abilities=read('abilities');
const all=process.argv.includes('--all');
let count=0;
const ids=all?Object.keys(cards).filter(id=>cards[id].t==='M'):['M02955','M03190','M00002','M00008'];
for(const id of ids)for(const phase of all?[cards[id].tm==='공격'?'atk':'def']:['atk','def'])for(const opponent of all?['empty']:['empty','unit','magic']){
 const d=cards[id];
 if(d.tm!=='공방'&&d.tm!==(phase==='atk'?'공격':'방어'))continue;
 const S=newGame({cards,effects,abilities,decks:[0,1].map(()=>Array(50).fill('L00007')),seed:23,options:{frontInsert:true}});
 S.attacker=phase==='atk'?0:1;S.phase=phase;S.opt.coinRate=0;
 const [P,Q]=S.players,H=hooks(S),c=id=>({id,k:S.uid++});
 P.soul={t:99,a:Object.fromEntries(['물','불','숲','금속','빛','대지','암흑'].map(k=>[k,99]))};
 H.summon(P,'U07703',0,{});P.hand=[c(id),null,null,null,null,null];
 if(opponent==='unit'){let u=H.summon(Q,'U07564',0,{});u.base.ap=0;u.base.hp=100;u.coin={};}
 if(opponent==='magic')Q.field[0]={kind:'M',card:c('M00008'),slot:0,owner:1,lv:3,acted:false,placedTurn:S.turn};
 const card=P.hand[0],a=legalActions(S).find(a=>a.t==='magic'&&a.h===0);
 assert.ok(a,id);act(S,a);if(phase==='atk')act(S,{t:'ready'});
 const events=act(S,{t:'ready'},{captureReplay:true});
 const label=[id,phase,opponent].join(' ');
 const casts=events.filter(e=>e.e==='magic'&&e.p===0&&e.id===id);
 assert.ok(casts.length>=1,label);
 assert.equal(casts.filter(e=>e.board?.[0].field.some(u=>u?.engineSlot===e.slot&&u.key===card.k)).length,1,label+' instance');
 assert.equal(replayFrames(events,S.cards).filter(f=>f.kind==='magic'&&f.cards[0].p===0&&f.cards[0].id===id).length,casts.length,label);
 if(id==='M02955')assert.ok(P.grave.includes(card),label);
 assertState(S);count++;
}
console.log('magic casts with empty/unit/magic enemy:',count);
