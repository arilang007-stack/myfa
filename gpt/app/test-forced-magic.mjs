import assert from 'node:assert/strict';
import fs from 'node:fs';
import {newGame,act,legalActions,hooks,fireMagic,fxTransform} from '../../engine/game.js';
import {cardArtId} from './card_display.js';
import {assertState} from '../../engine/test/state_audit.mjs';
const read=n=>JSON.parse(fs.readFileSync(new URL('../../engine/data/'+n+'.json',import.meta.url)));
const cards=read('cards'),effects=read('effects'),abilities=read('abilities');
const fresh=()=>{
 const S=newGame({cards:structuredClone(cards),effects,abilities,decks:[0,1].map(()=>Array(50).fill('L00001')),options:{fixed:true}});
 S.attacker=0;for(const P of S.players)P.soul={a:{물:99,불:99,빛:99,암흑:99,숲:99,금속:99,대지:99},t:99};
 return S;
};
const card=(S,id)=>({id,k:S.uid++});
const summon=(S,p,id,slot=0)=>hooks(S).summon(S.players[p],id,slot,{card:card(S,id)});
const cast=(S,p,id,slot=0)=>{
 const m={kind:'M',card:card(S,id),slot,owner:p,lv:S.cards[id].lv,acted:false,placedTurn:S.turn};
 S.players[p].field[slot]=m;fireMagic(S,S.players[p],m);
};
const next=S=>{act(S,{t:'ready'});return act(S,{t:'ready'});};
const mana=Object.keys(cards).find(id=>cards[id].t==='L'&&cards[id].prod?.a?.물>0&&Object.keys(cards[id].prod.a).length===1);
const fighter=Object.keys(cards).find(id=>cards[id].t==='U'&&cards[id].lv===1&&!effects[id]&&!abilities[id]);
for(const opponentAttacks of [true,false]){
 const S=fresh(),P=S.players[0],Q=S.players[1];P.back.push(card(S,mana)); Q.soul.t=0;
 cast(S,0,'M03144');const m=P.field.find(x=>x?.card.id==='M03144');assert.ok(m&&m.acted&&m.lv===3);
 const first=next(S);assert.ok(!first.some(e=>e.e==='magic'&&e.id==='M03144'));assert.equal(m.acted,false);
 if(opponentAttacks)summon(S,1,fighter);const second=next(S);assert.equal(second.filter(e=>e.e==='magic'&&e.id==='M03144'&&e.p===0).length,1);
 assertState(S);
}
{
 const S=fresh(),P=S.players[0],Q=S.players[1];P.hand.fill(null);P.hand[0]=card(S,'M01895');
 summon(S,1,'U08201');summon(S,0,fighter);
 const first=next(S);assert.ok(first.some(e=>e.e==='magicMoved'&&e.id==='M01895'));
 const m=Q.field.find(v=>v?.card.id==='M01895');assert.ok(m?.publicResult&&!m.acted);assert.equal(S.attacker,1);
 const log=next(S);assert.ok(log.some(e=>e.e==='magic'&&e.id==='M01895'&&e.p===1));
 assertState(S);
}
{
 const S=fresh(),P=S.players[0],Q=S.players[1];const id='M03190';
 // A hand-placed defense spell resolves without an attacker, while wrong-role magic waits.
 act(S,{t:'ready'});Q.hand[0]=card(S,id);const a=legalActions(S).find(a=>a.t==='magic'&&a.h===0);
 assert.ok(a);act(S,a);const m=Q.field[a.slot];const events=act(S,{t:'ready'});
 assert.equal(events.filter(e=>e.e==='magic'&&e.id===id&&e.p===1).length,1);
 assert.ok(Q.grave.includes(m.card));assert.equal(m.handSetOwner,1);
 // Put an otherwise ordinary defense-only spell on the attacking side.
 const other={...m,card:card(S,id),slot:0,acted:false};Q.field[0]=other;
 const log=next(S);assert.ok(!log.some(e=>e.e==='magic'&&e.id===id));assert.equal(Q.field[0],other);
 assertState(S);
}
{
 // Arrow Storm generates defense-only Archer Support while attacking.
 // The generated spell has no action-disabled condition and must fire now.
 const S=fresh(),P=S.players[0];P.hand.fill(null);P.hand[0]=card(S,'M03196');P.hand[1]=card(S,'L00001');
 const a=legalActions(S).find(a=>a.t==='magic'&&a.h===0);assert.ok(a);act(S,a);
 const before=S.turn, log=next(S);
 assert.equal(log.filter(e=>e.e==='magic'&&e.p===0&&e.id==='M00087').length,2);
 assert.equal(S.turn,before+1);assertState(S);
}
{
 // A replacement preserves the old card's acted flag, then ignores printed
 // timing on the following attack turn despite Storm being defense-only.
 const S=fresh(),Q=S.players[1],u=summon(S,1,fighter);
 u.acted=true;fxTransform(S,u,'M00015');
 const m=Q.field[0];assert.ok(m.acted);assert.equal(cards.M00015.tm,'방어');
 const first=next(S);assert.ok(!first.some(e=>e.e==='magic'&&e.id==='M00015'));
 assert.equal(m.acted,false);assert.equal(S.attacker,1);
 const second=next(S);assert.equal(second.filter(e=>e.e==='magic'&&e.id==='M00015'&&e.p===1).length,1);
 assertState(S);
}
{
 // General Master explicitly requires a matching printed combat role
 // before pulling a magic out of hand. Do not bypass that card condition.
 const S=fresh(),P=S.players[0];
 const land=Object.keys(cards).find(id=>cards[id].t==='L'&&cards[id].prod?.a?.불>0&&Object.keys(cards[id].prod.a).length===1);
 const defense=Object.keys(cards).find(id=>cards[id].t==='M'&&cards[id].at==='불'&&cards[id].tm==='방어'&&cards[id].lv<=3);
 P.back.push(card(S,land));const c=card(S,defense);P.hand[0]=c;
 cast(S,0,'M00949');assert.equal(P.hand[0],c);assert.ok(!P.field.some(m=>m?.card.id===defense));
 assertState(S);
}
{
 const S=fresh();const P=S.players[0];summon(S,0,'U00089',0);summon(S,1,'U00005',0);summon(S,1,'U04359',1);
 cast(S,0,'M03190',1);const a=P.field[0],b=S.players[1].field[0],c=S.players[1].field[1];
 assert.match(a.card.id,/^T_SERPENTN_/);assert.equal(b.card.id,'T_SKEL');assert.equal(c.card.id,'T_SKELN');
 assert.deepEqual([a,b,c].map(u=>cardArtId(S.cards,u.card.id)),['U00089','U00005','U04359']);
 assert.deepEqual([a,b,c].map(u=>[u.base.ap,u.base.dp,u.base.hp]),[[8,0,9],[3,1,3],[0,1,5]]);
 assertState(S);
}
console.log('forced now/next-turn timing, empty opponent, explicit card conditions, ordinary timing, Death Serpent art/stats: passed');
