import assert from 'node:assert/strict';
import fs from 'node:fs';
import {newGame,fireMagic,legalActions,act,costOf,hooks} from '../../engine/game.js';
import {customApi} from '../../engine/effects.js';
import {changedHandCost} from './card_display.js';
const read=n=>JSON.parse(fs.readFileSync(new URL('../../engine/data/'+n+'.json',import.meta.url)));
const cards=read('cards'),effects=read('effects'),abilities=read('abilities');
const ids=Object.keys(cards).filter(id=>cards[id].t==='U'&&cards[id].cost?.a?.물>=1&&cards[id].cost.t>=2);
for(const p of [0,1]){
 const S=newGame({cards,effects,abilities,decks:[0,1].map(()=>Array(50).fill('L00001')),options:{frontInsert:true}});
 S.attacker=p;S.phase='atk';const P=S.players[p],Q=S.players[1-p];
 P.hand.fill(null);Q.hand.fill(null);
 const card=id=>({id,k:S.uid++});const sacrificed=card(ids[0]);P.hand[0]=sacrificed;
 const a=card(ids[1]),b=card(ids[2]);Q.hand[0]=a;Q.hand[1]=b;
 const before=[a,b].map(c=>cards[c.id].cost.t);
 const m={kind:'M',card:card('M03705'),slot:0,owner:p,lv:3,acted:false,placedTurn:S.turn};
 P.field[0]=m;fireMagic(S,P,m);
 assert.ok(P.grave.includes(sacrificed));assert.ok(!Q.hand.includes(a)&&!Q.hand.includes(b));
 for(const [i,c] of [a,b].entries()){
   assert.ok(P.hand.includes(c));
   assert.deepEqual(costOf(S,c),{a:{},t:before[i]});
   assert.deepEqual(changedHandCost(S,c),{total:before[i],colors:[],ncs:true});
 }
 assert.equal(changedHandCost(S,card(a.id)),null);
 P.soul={a:{빛:99},t:99};
 const actions=legalActions(S).filter(x=>x.t==='summon'&&[a,b].includes(P.hand[x.h]));
 assert.equal(actions.length,2);
 const chosen=P.hand[actions[0].h],total=costOf(S,chosen).t;
 act(S,actions[0]);assert.equal(P.soul.t,99-total);assert.equal(P.soul.a.빛,99);
 const unit=P.field.find(u=>u?.card===chosen);assert.ok(unit);
 const x=customApi(S,hooks(S),p,'instant');
 assert.deepEqual(x.colors(unit),{});
 assert.equal(x.d(unit).cost.a.물??0,0);
 assert.equal(x.up(unit),cards[chosen.id].up);
 assert.equal(x.colored(unit),unit.lv-cards[chosen.id].up);
 assert.equal(x.blank(unit),cards[chosen.id].up);
}
console.log('영웅소환진: 양쪽 플레이어 NCS 변환·타속성 소울 소환·핸드 비용 표시 통과');
