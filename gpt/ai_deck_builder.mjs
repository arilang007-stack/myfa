// Seeded deck construction. The engine defines card behavior; this module ranks candidates only.
import {makeRng} from '../engine/rng.js';
import {unitStats,coinDelta} from '../engine/parse.js';
import {canEquip} from '../engine/game.js';

export const PROFILES=[
 {key:'penguin',kind:'race',tag:'펭귄',attrs:['물'],reference:'8'},
 {key:'vampire',kind:'race',tag:'뱀파이어',attrs:['암흑'],reference:'157'},
 {key:'elf',kind:'race',tag:'엘프',attrs:['숲'],reference:'96'},
 {key:'skeleton',kind:'race',tag:'스켈톤',attrs:['암흑'],reference:'4'},
 {key:'mist',kind:'aff',tag:'미스트캐슬',attrs:['물']},
 {key:'clj',kind:'aff',tag:'클레제스츄악',attrs:['암흑']},
 {key:'red',kind:'attribute',tag:'불',attrs:['불'],reference:'5'},
 {key:'mixed',kind:'mixed',tag:'금속 잡덱',attrs:['금속'],reference:'20'},
 {key:'dual',kind:'mixed',tag:'물·숲 잡덱',attrs:['물','숲']},
];
const size=50,limit=1000;
const counts=ids=>{const m=new Map();for(const id of ids)m.set(id,(m.get(id)||0)+1);return [...m].sort((a,b)=>a[0].localeCompare(b[0]));};
export const expand=d=>d.cards.flatMap(([id,n])=>Array(n).fill(id));
const owns=(c,p)=>p.attrs.includes(c.at)&&Object.keys(c.cost?.a||{}).every(a=>p.attrs.includes(a));
const unitOK=(c,p)=>owns(c,p)&&c.t==='U'&&(!['race','aff'].includes(p.kind)||c[p.kind]===p.tag);
const points=(ids,cards)=>ids.reduce((n,id)=>n+cards[id].dp,0);
export function validateDeck(d,cards,p){
 const ids=expand(d);
 if(ids.length!==size||d.cards.length!==new Set(d.cards.map(x=>x[0])).size)throw Error('deck size or duplicate entry');
 for(const [id,n] of d.cards){const c=cards[id];if(!c||!Number.isSafeInteger(n)||n<1||n>c.dl||!(c.dp>0))throw Error('card limit '+id);}
 if(points(ids,cards)>limit)throw Error('points over limit');
 const unit=ids.filter(id=>cards[id].t==='U');
 if(!unit.every(id=>unitOK(cards[id],p)))throw Error('unit outside profile');
 if(ids.filter(id=>cards[id].t==='L').length<(p.curve?.land??14)||unit.length<20||unit.filter(id=>cards[id].lv<=2).length<7)throw Error('curve');
 if(p.curve){
  const {land,low,spell}=p.curve;
  if(ids.filter(id=>cards[id].t==='L').length!==land||unit.filter(id=>[1,2].includes(cards[id].lv)).length!==low)throw Error('target curve');
  if(spell&&(!ids.includes(spell)||cards[spell].t!=='M'))throw Error('missing spell');
 }
 if(p.attrs.length===2&&p.attrs.some(a=>unit.filter(id=>cards[id].at===a).length<6))throw Error('dual ratio');
 if(p.kind==='mixed'&&new Set(unit.map(id=>cards[id].race)).size<4)throw Error('mixed diversity');
 if(ids.some(id=>!owns(cards[id],p)))throw Error('unsupported color');
 return {points:points(ids,cards),size:ids.length,types:Object.fromEntries(['L','U','M','I','E'].map(t=>[t,ids.filter(id=>cards[id].t===t).length])),low:unit.filter(id=>cards[id].lv<=2).length};
}
export function createBuilder(cards,effects,decks,{poolMode='registered',contextWeight=0,rankBonus=null}={}){
 if(!['registered','all'].includes(poolMode))throw Error('invalid pool mode');
 const frequency=new Map();
 for(const d of decks)for(const [id,n] of d.cards)frequency.set(id,(frequency.get(id)||0)+n);
 // Initially use cards that occur in the user's existing deck collection.
 const pool=(poolMode==='all'?Object.keys(cards):[...frequency.keys()]).filter(id=>cards[id]?.dl>0&&cards[id]?.dp>0&&Number.isFinite(cards[id].dp));
 const power=new Map();
 for(const id of pool){const c=cards[id];if(c.t==='U'){
   const {base,coin}=unitStats(c,{B:4,H:4,F:2,T:4});
   const v=k=>(coinDelta(base[k],coin[k],[])+coinDelta(base[k],coin[k],[1,1,1,1,1]))/2;
   power.set(id,(v('ap')*.9+v('hp')*.65+v('dp')*.65)/Math.max(1,c.lv||1)-.22*(c.up||0));
 }}
 const familiarity=id=>Math.min(2,Math.log1p(frequency.get(id)||0)*.38);
 // Learn composition associations from our labeled reference deck collection.
 // This influences ranking only; all generated cards still pass independent limits.
 const contextCache=new Map();
 function context(p){
  if(!contextCache.has(p.key)){
   const acc=new Map();
   const ranked=decks.filter(d=>d.rule==='천포').map(d=>{
    const ids=expand(d),units=ids.filter(id=>cards[id]?.t==='U');
    const allowed=units.filter(id=>unitOK(cards[id],p)).length/Math.max(1,units.length);
    const color=ids.filter(id=>owns(cards[id],p)).length/ids.length;
    const dual=p.attrs.length===2&&p.attrs.every(a=>units.filter(id=>cards[id].at===a).length>=4);
    return {d,weight:allowed*color*(p.attrs.length===2?(dual?1:.03):1)};
   }).filter(x=>x.weight>=.4).sort((a,b)=>b.weight-a.weight).slice(0,12);
   for(const {d,weight} of ranked)for(const [id,n] of d.cards)acc.set(id,(acc.get(id)||0)+weight*n);
   contextCache.set(p.key,acc);
  }
  return contextCache.get(p.key);
 }
 const association=(id,p)=>contextWeight*Math.min(3,Math.log1p(context(p).get(id)||0));

 const rows=id=>effects[id]||[];
 const links=(id,p,units)=>rows(id).some(r=>{
  const t=String(r[1]||'')+' '+String(r[4]||'');
  return !/^enemy/.test(r[2]||'')&&((['race','aff'].includes(p.kind)&&t.includes(p.tag))||units.some(u=>t.includes(cards[u].n)));
 });
 function score(id,p,ids){
  const c=cards[id], units=ids.filter(i=>cards[i].t==='U');
  const duplicate=ids.filter(i=>i===id).length;
  const known=(rankBonus?rankBonus(id,p,ids):0)+familiarity(id)+(contextWeight?association(id,p):0);
  if(c.t==='L')return 2*(c.prod?.t||0)+.25*(c.prod?.a?.[c.at]||0)+known-.06*c.dp-.35*duplicate;
  if(c.t==='U')return (power.get(id)||0)+known+Math.min(1,rows(id).length*.12)+(links(id,p,units)?.8:0)+Math.min(1.5,c.dp*.035)-duplicate*.45
    -(p.kind==='mixed'?.28*units.filter(i=>cards[i].race===c.race).length:0);
  const useful=rows(id).filter(r=>['modify_stats','deal_damage','destroy','create_card','apply_status','modify_upkeep','generate_soul','move_card','grant_skill','summon_rule'].includes(r[3])).length;
  return known+Math.min(2,useful*.45)+(links(id,p,units)?2.7:0)-(c.lv||0)*.08+Math.min(1.5,c.dp*.035)-duplicate*.55;
 }
 function eligible(p,ids,criteria,remaining){
  const used=new Map(counts(ids)),left=limit-points(ids,cards)-remaining;
  return pool.filter(id=>cards[id].dp<=left&&criteria(cards[id],id)&&owns(cards[id],p)&&(used.get(id)||0)<cards[id].dl);
 }
 function build(p,seed){
  const rng=makeRng(seed),ids=[];
  const choose=(criteria,remaining)=>{
   const list=eligible(p,ids,criteria,remaining);
   if(!list.length)throw Error('no legal choice '+p.key+' '+ids.length);
   const ranked=list.map(id=>({id,s:score(id,p,ids)+rng.next()*1.6})).sort((a,b)=>b.s-a.s);
   ids.push(ranked[rng.int(Math.min(4,ranked.length))].id);
  };
  const landCount=p.curve?.land??(p.attrs.length===2?16:15),unitCount=22;
  const lowCount=p.curve?.low??10;
  if(p.curve?.spell){
   const id=p.curve.spell;
   if(!pool.includes(id)||cards[id].t!=='M'||!owns(cards[id],p))throw Error('invalid spell');
   ids.push(id);
  }
  for(let i=0;i<landCount;i++){
   const at=p.attrs[i%p.attrs.length];
   choose(c=>c.t==='L'&&c.at===at&&c.lp===1&&!c.cost&&c.prod?.a?.[at]>0,size-ids.length-1);
  }
  for(let i=0;i<unitCount;i++){
   const at=p.attrs[i%p.attrs.length], lo=i<lowCount,mid=i>=lowCount&&i<18,high=i>=18;
   const fits=c=>unitOK(c,p)&&c.at===at&&(p.curve?(lo?[1,2].includes(c.lv):c.lv>=3):(!lo||c.lv<=2));
   const match=c=>fits(c)&&(!mid||c.lv>=2&&c.lv<=4)&&(!high||c.lv>=4);
   try{choose(match,size-ids.length-1);}catch(e){choose(fits,size-ids.length-1);}
  }
  for(let i=ids.length;i<size;i++){
   const at=p.attrs[i%p.attrs.length];
   // At most one optional support item/enchant in a first-generation deck, only where applicable.
   const extra=i===size-1;
   const qualified=(c,id)=>c.at===at&&((c.t==='M'&&c.lv<=5)||(extra&&c.t==='E'&&links(id,p,ids.filter(k=>cards[k].t==='U')))||(extra&&c.t==='I'&&ids.filter(k=>cards[k].t==='U'&&canEquip(cards[k],c)).length>=8&&links(id,p,ids.filter(k=>cards[k].t==='U'))));
   choose(qualified,size-i-1);
  }
  return wrap(p,seed,ids);
 }
 const wrap=(p,seed,ids)=>{const d={no:'AI-'+p.key,name:'[AI 시험] '+p.tag,rule:'천포',profile:p.key,seed,cards:counts(ids)};d.summary=validateDeck(d,cards,p);return d;};
 function mutate(d,p,seed){
  const rng=makeRng(seed),ids=expand(d),changed=[];
  for(let i=0;i<4;i++){
   const slots=ids.map((id,j)=>({id,j})).filter(x=>cards[x.id].t!=='L'&&!changed.includes(x.j));
   const {id,j}=slots[rng.int(slots.length)],old=cards[id],copy=ids.slice();copy.splice(j,1);
   const candidates=eligible(p,copy,(c,k)=>k!==id&&c.t===old.t&&c.at===old.at&&(c.t!=='U'||unitOK(c,p)&&(c.lv<=2)===(old.lv<=2)),0);
   const rank=candidates.map(k=>({id:k,s:score(k,p,copy)+rng.next()*2})).sort((a,b)=>b.s-a.s);
   for(const x of rank.slice(0,8)){const next=ids.slice();next[j]=x.id;try{wrap(p,seed,next);ids[j]=x.id;changed.push(j);break;}catch{}}
  }
  return wrap(p,seed,ids);
 }
 function reference(p){
  if(p.reference)return decks.find(d=>String(d.no)===p.reference);
  const rank=d=>expand(d).filter(id=>cards[id].t==='U'&&unitOK(cards[id],p)).length+(p.attrs.length===2&&p.attrs.every(a=>expand(d).some(id=>cards[id].t==='U'&&cards[id].at===a))?12:0);
  return decks.filter(d=>d.rule==='천포').slice().sort((a,b)=>rank(b)-rank(a))[0];
 }
 return {build,mutate,reference};
}
