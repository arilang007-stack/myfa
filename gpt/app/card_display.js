// The engine supplies the same public unit view for normal and replay boards.
export { publicUnitDisplay as unitDisplay } from '../../engine/game.js';

// Generated cards have synthetic engine IDs. Their definition can reference
// an existing card image; the engine stats/name remain those of the token.
export function cardArtId(cards,id){
  const valid=value=>typeof value==='string'&&/^[LUMIE]\d{5}$/.test(value);
  return valid(id)?id:valid(cards[id]?.img)?cards[id].img:null;
}

// Cost is read from the same engine function used by legalActions and pay.
import { handUnitUpkeep } from '../../engine/effects.js';
import { costOf } from '../../engine/game.js';
export function changedHandCost(S,c){
  if(!c||!S.cards[c.id])return null;
  const printed=S.cards[c.id].cost||{t:0,a:{}},actual=costOf(S,c);
  if(!actual)return null;
  const colors=Object.entries(actual.a||{}).filter(([,n])=>n>0);
  const original=Object.entries(printed.a||{}).filter(([,n])=>n>0);
  if(actual.t===printed.t&&colors.length===original.length&&colors.every(([k,n])=>printed.a[k]===n))return null;
  return {total:actual.t,colors,ncs:original.length>0&&colors.length===0};
}

// NCS is the neutral part left after upkeep and required colors, including
// conversions that leave both total cost and required colors unchanged.
export function handUpkeepLabel(S,c){
  if(!c?.hup&&!c?.episodeUp)return '';
  const d=S.cards[c.id];
  if(d?.t!=='U'&&d?.t!=='E')return '';
  const up=handUnitUpkeep(S,c);
  const cost=costOf(S,c),colored=Object.values(cost?.a||{}).reduce((sum,n)=>sum+n,0);
  const ncs=d.t==='U'?Math.max(0,(cost?.t||0)-colored-up):0;
  const baseColors=Object.values(d.cost?.a||{}).reduce((s,n)=>s+n,0);
  const old=d.t==='U'?Math.max(0,(d.cost?.t||0)-baseColors-(d.up||0)):0;
  const delta=old!==ncs?old+'→'+ncs:String(ncs);
  return '유지비 '+(d.up||0)+'→'+up+(ncs||old?' · NCS '+delta:'');
}

// Show the change even at the smallest hand size, independently of image loading.
export function handSoulSummary(S,hand){
  return hand.flatMap((c,i)=>{
    const label=handUpkeepLabel(S,c);
    return label?[(i+1)+'번 '+S.cards[c.id].n+' · '+label]:[];
  }).join('  /  ');
}


// Preserve the DB's three ordered item modifiers (AP / DP / HP) and the
// complete trailing ability/coin/status description. Never infer missing stats.
export function itemEffectParts(raw=''){
  const text=String(raw||'').trim();
  const m=text.match(/^\s*([=+\-−★▲▼＊*]?\d+)(?:\s*\/\s*|\s+)([=+\-−★▲▼＊*]?\d+)(?:\s*\/\s*|\s+)([=+\-−★▲▼＊*]?\d+)(?=\s|[.]|$)([\s\S]*)$/);
  if(!m)return {stats:'',extra:text};
  return {stats:m.slice(1,4).join(' / '),extra:m[4].trim().replace(/^\.\s*/,'')};
}
export function cardEffectLabel(type,raw=''){
  if(type!=='I')return raw;
  const {stats,extra}=itemEffectParts(raw);
  return [stats,extra].filter(Boolean).join(' ');
}
