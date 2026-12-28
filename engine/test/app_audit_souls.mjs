// Cast from either side, with independent NCS conversion in hand and field.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {newGame,hooks,liveSoulMarks,costOf,stat} from '../game.js';
import {runEffects,upkeepOf} from '../effects.js';
const load=name=>JSON.parse(fs.readFileSync(new URL('../data/'+name+'.json',import.meta.url)));
const cards=load('cards'),effects=load('effects'),abilities=load('abilities');
let checks=0;
for(const id of ['E00640','E00397','M01434','M02215','M02220','M02346'])
for(const side of [0,1])for(const field of [false,true])for(const hand of [false,true]){
 const S=newGame({cards,effects,abilities,decks:[0,1].map(()=>Array(40).fill('L00007')),seed:21});
 const h=hooks(S),p=S.players[side],q=S.players[1-side],c=id=>({id,k:S.uid++});
 S.attacker=side;
 const t=['M02220','M02346'].includes(id)?'U00089':'U00040';
 const a=h.summon(p,t,0,{ncs:field}),b=h.summon(q,'U00089',0,{ncs:field});
 const second=h.summon(q,'U00089',1,{});
 const card=c(t);
 if(hand)card.costOv={a:{},t:cards[t].lv};
 p.hand=[card,null,null,null,null,null];q.hand.fill(null);
 const src=c(id),hp=stat(b,'hp');
 if(id[0]==='M')S.castM={card:src,owner:side};
 runEffects(S,h,id,side,[id[0]==='E'?'on_enchant':'activated'],{src:id,sourceCard:src,slot:0,field:side,slotUnit:a});
 delete S.castM;
 const eq=(actual,expected)=>assert.deepEqual(actual,expected,JSON.stringify({id,side,field,hand,actual,expected}));
 const marks=liveSoulMarks(S,a.card,a);
 switch(id){
  case 'E00640':
   eq([a.lv,upkeepOf(S,a),marks.total,marks.ncs,marks.up],[7,4,7,field?3:0,4]);break;
  case 'E00397':
  case 'M01434':
   eq([a.lv,upkeepOf(S,a),a.soulOv,marks.colors],[4,3,{a:{대지:1},t:4},[['대지',1]]]);
   if(id==='M01434'){
    eq(costOf(S,card),{a:{대지:1},t:4});
    eq(liveSoulMarks(S,card).up,3);
   }
   break;
  case 'M02215':
   for(const u of [b,second])eq([u.lv,upkeepOf(S,u),liveSoulMarks(S,u.card,u).total],[4,4,4]);
   break;
  case 'M02220':
   eq(hp-stat(b,'hp'),4);
   eq(costOf(S,card),{a:{물:hand?4:8},t:8});
   eq([liveSoulMarks(S,card).up,liveSoulMarks(S,card).ncs],[0,hand?4:0]);break;
  case 'M02346':
   eq([p.hand.includes(card),p.field.includes(a),q.field.includes(b),q.field.includes(second)],[false,false,false,false]);break;
 }
 checks++;
}
console.log('소울 6종 양측 필드·핸드 독립 검사',checks,'건 통과');
