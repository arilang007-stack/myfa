// General engine state integrity audit; independent of card text and effect implementations.
import fs from 'node:fs';
import { pathToFileURL } from 'node:url';
import { newGame, stat, hooks, act } from '../game.js';
import { runEffects } from '../effects.js';
import { playTurn } from '../ai.js';

export function assertState(S) {
  const keys=new Map(), objects=new Map();
  const check=(ok,msg)=>{if(!ok)throw new Error(msg);};
  function card(c,path){
    check(c&&typeof c==='object',path+': missing card');
    check(Object.hasOwn(S.cards,c.id),path+': unknown definition');
    check(Number.isSafeInteger(c.k),path+': invalid card key');
    check(!keys.has(c.k),path+': duplicate key with '+keys.get(c.k));
    check(!objects.has(c),path+': duplicate object with '+objects.get(c));
    keys.set(c.k,path);objects.set(c,path);
  }
  check(Array.isArray(S.players)&&S.players.length===2,'player count');
  check(Number.isSafeInteger(S.turn)&&S.turn>=1,'invalid turn');
  check(['atk','def','over'].includes(S.phase),'invalid phase');
  for(const [i,P] of S.players.entries()){
    const prefix='player '+i;
    check(P.i===i,prefix+': owner index');
    for(const key of ['life','lp'])check(Number.isFinite(P[key]),prefix+': nonfinite '+key);
    for(const soul of [P.soul,P.nextSoul]){
      check(Number.isFinite(soul.t),prefix+': nonfinite resource');
      for(const n of Object.values(soul.a))check(Number.isFinite(n),prefix+': nonfinite typed resource');
    }
    for(const zone of ['deck','hand','back','grave']){
      check(Array.isArray(P[zone]),prefix+': invalid '+zone);
      P[zone].forEach((c,j)=>{if(zone==='hand'&&c==null)return;card(c,prefix+'.'+zone+'['+j+']');});
    }
    check(P.field.length===S.opt.slots,prefix+': field size');
    P.field.forEach((u,j)=>{
      if(!u)return;
      const path=prefix+'.field['+j+']';
      check(u.slot===j&&u.owner===i,path+': inconsistent field coordinates');
      card(u.card,path+'.card');
      if(u.item)card(u.item,path+'.item');
      if(u.kind==='U')for(const k of ['ap','dp','hp'])check(Number.isFinite(stat(u,k)),path+': nonfinite '+k);
    });
    P.ench.forEach((stack,j)=>stack.forEach((e,k)=>card(e.card,prefix+'.ench['+j+']['+k+']')));
  }
  if(S.phase==='over')check(S.log.filter(e=>e.e==='end').length===1,'invalid game end event count');
  return keys.size;
}
// 재발 검사(12-23): 소울 NaN, 옮긴 아이템이 유닛과 소각장에 함께 남는 문제.
// 새 객체로 다시 장착하는 중복은 assertState 로는 안 보여서 카드별로 직접 확인한다.
function regressions(data){
  const fail=m=>{throw new Error('regression: '+m);};
  const fresh=()=>{
    const S=newGame({...data,decks:[Array(30).fill('I00077'),Array(30).fill('I00077')],seed:1});
    for(const P of S.players){P.hand=Array(6).fill(null);P.grave=[];P.field=P.field.map(()=>null);}
    return S;
  };
  const card=(S,id)=>({id,k:S.uid++});
  const unit=(S,p,slot,uid,item)=>{
    const P=S.players[p];P.hand[0]=card(S,uid);P.soul={a:{},t:99};for(const a of ['불','물','숲','금속','대지','빛','암흑'])P.soul.a[a]=99;
    const phase=S.phase,attacker=S.attacker;S.phase='atk';S.attacker=p;act(S,{t:'summon',h:0,slot});S.phase=phase;S.attacker=attacker;
    const u=P.field[slot];u.item=item?card(S,item):null;return u;
  };
  const plain=Object.keys(data.cards).find(i=>data.cards[i].t==='U'&&!data.effects[i]&&!data.abilities[i]&&data.cards[i].lv===1);
  const ofAt=at=>Object.keys(data.cards).find(i=>data.cards[i].t==='U'&&!data.effects[i]&&!data.abilities[i]&&data.cards[i].at===at);
  const graveItems=S=>S.players.flatMap(P=>P.grave).filter(c=>data.cards[c.id].t==='I').length;
  const held=S=>S.players.flatMap(P=>P.field).filter(u=>u?.item).length;

  // 비용이 0으로 깎인 속성이 소울에 없을 때(선인장 장착)
  {const S=fresh(),p=S.attacker,P=S.players[p];unit(S,p,0,plain);
   P.hand[0]={...card(S,'I00077'),costOv:{a:{대지:0},t:0}};P.soul={a:{금속:5},t:1};S.phase='atk';
   act(S,{t:'item',h:0,slot:0});assertState(S);if(P.soul.a.대지!==0||P.soul.t!==1)fail('zero cost payment');}
  const moved=(name,S,onUnits)=>{assertState(S);if(held(S)!==onUnits||graveItems(S))fail(name+': units '+held(S)+', grave '+graveItems(S));};
  const cast=(S,id,p,triggers,ctx)=>runEffects(S,hooks(S),id,p,triggers,{src:id,sourceCard:card(S,id),mslot:5,...ctx});

  {const S=fresh();unit(S,0,0,plain,'I00077');unit(S,0,1,plain);cast(S,'M00311',0,['activated']);moved('M00311',S,1);}
  {const S=fresh();unit(S,0,0,plain,'I00077');unit(S,1,0,plain);unit(S,1,1,plain);cast(S,'M00202',0,['activated']);moved('M00202',S,2);}
  {const S=fresh();const a=unit(S,0,0,plain),e=unit(S,1,0,plain,'I00077');a.lv=2;e.lv=2;cast(S,'M00846',0,['activated']);moved('M00846',S,1);if(!a.item)fail('M00846 not equipped');}
  {const S=fresh(),u=unit(S,0,0,plain,'I00077');unit(S,1,0,plain);cast(S,'E00101',0,['on_enchant'],{slotUnit:u,slot:0,field:0});moved('E00101',S,1);}
  {const S=fresh(),u=unit(S,0,0,ofAt('대지'),'I00077');S.players[0].hand[0]=card(S,ofAt('대지'));
   cast(S,'E00580',0,['on_enchant'],{slotUnit:u,slot:0,field:0});assertState(S);if(held(S)||graveItems(S)!==1)fail('E00580: 원작은 아이템이 소각장에도 감');if(S.players[0].hand[0].gear!=='I00077')fail('E00580 gear');}
  {const S=fresh(),eka=Object.keys(data.cards).find(i=>data.cards[i].t==='U'&&data.cards[i].race==='에카마엘'&&data.cards[i].lv>=2);
   const u=unit(S,0,0,plain);u.card={id:eka,k:u.card.k};u.lv=6;S.players[0].hand[0]=card(S,'I00077');cast(S,'M01460',0,['activated']);moved('M01460',S,1);}
  for(const id of ['I00924','I01712']){const S=fresh(),u=unit(S,0,0,plain,id);unit(S,0,1,ofAt('금속'));
   hooks(S).destroy(S.players[0],u,'battle',null);moved(id,S,1);}
}

function run(n){
  const read=f=>JSON.parse(fs.readFileSync(new URL('../data/'+f,import.meta.url)));
  const cards=read('cards.json'),decks=read('decks.json'),effects=read('effects.json'),abilities=read('abilities.json');
  const expand=d=>d.cards.flatMap(([id,num])=>Array(num).fill(id));
  regressions({cards,effects,abilities});
  let errors=0,checks=0;
  for(let g=0;g<n;g++){
    try{
      const S=newGame({cards,effects,abilities,decks:[expand(decks[g%decks.length]),expand(decks[(g*7+3)%decks.length])],seed:g+1});
      assertState(S);checks++;
      while(S.phase!=='over'&&S.turn<200)playTurn(S,{burnUnsupported:true,afterAction:state=>{assertState(state);checks++;}});
    }catch(e){errors++;if(errors<=5)console.log('Integrity error',g,e.message);}
  }
  console.log({games:n,checks,errors});if(errors)process.exitCode=1;
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href)run(Number(process.argv[2])||100);
