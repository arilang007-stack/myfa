// Enchant-created last-position unit must preserve the 5-slot field.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {newGame,hooks} from '../engine/game.js';
import {runEffects} from '../engine/effects.js';
import {assertState} from '../engine/test/state_audit.mjs';
const read=n=>JSON.parse(fs.readFileSync(new URL('../engine/data/'+n+'.json',import.meta.url)));
const cards=read('cards'),effects=read('effects'),abilities=read('abilities');
for(const count of [3,4]){
 const S=newGame({cards,effects,abilities,decks:[Array(40).fill('I00077'),Array(40).fill('I00077')],seed:1,options:{frontInsert:true}});
 const P=S.players[1];
 for(const p of S.players){p.field.fill(null);p.hand.fill(null);p.grave=[];}
 P.field[0]={kind:'M',card:{id:'M03434',k:S.uid++},owner:1,slot:0,lv:2,acted:false,placedTurn:1};
 for(let i=1;i<=count;i++)hooks(S).summon(P,'U04724',i,{});
 const keys=P.field.filter(Boolean).map(u=>u.card.k);
 const sourceCard={id:'E00789',k:S.uid++};
 S.castM={card:sourceCard,slot:0,owner:1};S.castMade=0;S.casting=1;
 runEffects(S,hooks(S),sourceCard.id,1,['on_enchant'],{placer:1,src:sourceCard.id,slot:0,mslot:0,field:1,sourceCard});
 delete S.castM;delete S.castMade;delete S.casting;
 assert.equal(P.field.length,5);
 assert.deepEqual(P.field.slice(0,keys.length).map(u=>u.card.k),keys);
 if(count===3)assert.equal(P.field[4].card.id,'U04724');
 assert.equal(P.hand.filter(c=>c?.id==='U04724').length,1);
 assertState(S);
 console.log('PASS E00789 field',count+1,'occupied before effect');
}
