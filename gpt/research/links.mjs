import {AFF} from '../../engine/data/affinity.js';
import {actor,legalActions} from '../../engine/game.js';
import {chooseAction} from '../ai_v3_candidate.js';

// Keep exact directed engine relations separate from text-based candidates.
export function indexCards(cards,effects){
 const tags=new Set(), pairs=new Map(), hints=new Map();
 const summary={cards:Object.keys(cards).length,rows:0,edges:0,tagged:0};
 for(const c of Object.values(cards))for(const k of [c.race,c.aff])
  if(k&&k!=='없음'&&k.length>=2)tags.add(k);
 for(const [a,[b]] of Object.entries(AFF)){
  if(!cards[a]||!cards[b])continue;
  summary.edges++;
  for(const [x,y] of [[a,b],[b,a]]){
   if(!pairs.has(x))pairs.set(x,new Set());
   pairs.get(x).add(y);
  }
 }
 const pattern=new RegExp([...tags].sort((a,b)=>b.length-a.length).map(x=>x.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')).join('|'),'gu');
 for(const id of Object.keys(cards)){
  const found=new Set();
  for(const r of effects[id]||[]){
   summary.rows++;
   const text=[r[1],r[4]].join(' ');
   if(!/아군|자신/.test(text))continue;
   for(const tag of text.match(pattern)||[])found.add(tag);
  }
  if(found.size){hints.set(id,found);summary.tagged++;}
 }
 const linked=(id,ids)=>ids.some(x=>pairs.get(id)?.has(x));
 function bonus(id,p,ids){
  const c=cards[id];
  if(c.t==='L')return 0;
  const match=hints.get(id)?.has(p.tag);
  return (linked(id,ids)?4:0)+(match?2:0)-.028*c.dp
   -(c.t==='U'?Math.max(0,(c.up||0)-1)*.5:0);
 }
 return {summary,hints,pairs,bonus,linked};
}

// A legal summon chosen by the baseline can be exchanged for another legal
// summon. No opponent hand identities, real RNG or deck order are consulted.
export function policy(S,style,index,opts,stats){
 const base=chooseAction(S,opts);
 if(style==='base'||base?.t!=='summon')return base;
 const p=S.players[actor(S)], field=p.field.filter(u=>u?.kind==='U').map(u=>u.card.id);
 const threat=S.players[1-p.i].field.filter(u=>u?.kind==='U').length;
 const rate=a=>{
  const c=p.hand[a.h],d=S.cards[c.id],cost=(c.costOv||d.cost)?.t||0;
  const reserve=p.hand.some(x=>x&&x!==c&&S.cards[x.id].t==='M'&&index.hints.get(x.id)?.has(d.race)&&((x.costOv||S.cards[x.id].cost)?.t||0)<=p.soul.t-cost);
  return (index.linked(c.id,field)?5:0)+(reserve?2:0)+(threat>field.length&&S.phase==='def'&&d.lv<=2?1:0);
 };
 let best=base,score=rate(base);
 for(const a of legalActions(S))if(a.t==='summon'&&rate(a)>score){best=a;score=rate(a);}
 if(best.h!==base.h)stats.changed++;
 return best;
}
