// General engine state integrity audit; independent of card text and effect implementations.
import fs from 'node:fs';
import { pathToFileURL } from 'node:url';
import { newGame, stat } from '../game.js';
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
    check(Number.isFinite(P.soul.t),prefix+': nonfinite resource');
    for(const n of Object.values(P.soul.a))check(Number.isFinite(n),prefix+': nonfinite typed resource');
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
function run(n){
  const read=f=>JSON.parse(fs.readFileSync(new URL('../data/'+f,import.meta.url)));
  const cards=read('cards.json'),decks=read('decks.json'),effects=read('effects.json'),abilities=read('abilities.json');
  const expand=d=>d.cards.flatMap(([id,num])=>Array(num).fill(id));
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
