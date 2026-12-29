import fs from 'node:fs';
import {newGame,hooks,act,stat,legalActions} from '../game.js';
const read=n=>JSON.parse(fs.readFileSync(new URL('../data/'+n+'.json',import.meta.url)));
const cards=read("cards"),effects=read("effects"),abilities=read("abilities");
// Synthetic direct equip, including combinations that may need an equip exception.
// Report observable modifiers, not a verdict on the intended bonus.
const items=new Map(Object.entries(cards).filter(([,d])=>d.t==='I').map(([k,d])=>[d.n,k]));
// Legacy unit rows repeat the first staff for the whole family. Check the named
// partner on the item itself as well. Keep mismatched pairs as negative controls.
const partners=new Map();
for(const [item,rows] of Object.entries(effects))if(item.startsWith('I'))for(const r of rows){
 if(r[0]==='on_equip'&&r[1].startsWith('상성카드=')&&r[4]==='skill=강한키스멧')partners.set(item,r[1].slice(5));
}
const out=[];
for(const [id,rows] of Object.entries(effects)){
 if(!id.startsWith('U'))continue;
 const choices=new Set(rows.filter(r=>r[1].startsWith('상성카드=')).map(r=>items.get(r[1].slice(5))).filter(Boolean));
 for(const [item,name] of partners)if(cards[id]?.n===name)choices.add(item);
 for(const item of choices){
  const S=newGame({cards,effects,abilities,decks:[0,1].map(()=>Array(45).fill('L00007')),seed:14});
  S.phase='atk';S.attacker=0;const p=S.players[0],u=hooks(S).summon(p,id,0,{});
  u.summonTurn=0;p.soul={a:{암흑:30,불:30,물:30,숲:30,금속:30,대지:30,빛:30},t:100};
  p.hand=[{id:item,k:S.uid++},null,null,null,null,null];
  const stats=()=>['ap','dp','hp'].map(k=>stat(u,k)),before=stats();
  if(legalActions(S).some(a=>a.t==='item'&&a.h===0&&a.slot===0))act(S,{t:'item',h:0,slot:0});
  out.push({id,item,kismetPair:partners.has(item)?partners.get(item)===cards[id].n:undefined,before,after:stats(),equipped:u.item?.id===item,rate:u.synRate,coin:u.coinAdd,skill:u.gsk?.name,mods:u.mods.map(m=>[m.src,m.s,m.d])});
 }
}
console.log(JSON.stringify(out));
