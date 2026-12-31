import fs from 'node:fs';
import assert from 'node:assert/strict';
import {PROFILES,createBuilder,validateDeck} from '../ai_deck_builder.mjs';
import {indexCards} from './links.mjs';
const read=k=>JSON.parse(fs.readFileSync(new URL('../../engine/data/'+k+'.json',import.meta.url)));
const cards=read('cards'),effects=read('effects'),decks=read('decks').filter(d=>d.rule==='천포');
const index=indexCards(cards,effects);
const rows=decks.map(d=>{
 const all=d.cards.flatMap(([id,n])=>Array(n).fill(cards[id]));
 assert.equal(all.length,50);
 const count=t=>all.filter(c=>c.t===t).length;
 const units=all.filter(c=>c.t==='U');
 const tags=k=>{
  const out={};
  for(const c of units)if(c[k]&&c[k]!=='없음')out[c[k]]=(out[c[k]]||0)+1;
  return out;
 };
 const spells=d.cards.filter(([id])=>cards[id].t==='M').map(([id])=>id);
 return {no:d.no,land:count('L'),units:units.length,low:units.filter(c=>[1,2].includes(c.lv)).length,
  magic:count('M'),points:all.reduce((s,c)=>s+c.dp,0),race:tags('race'),aff:tags('aff'),spells,
  named:spells.filter(id=>cards[id].n.length>=3&&d.name.includes(cards[id].n))};
});
const histogram=k=>rows.reduce((m,r)=>(m[r[k]]=(m[r[k]]||0)+1,m),{});
const majority=(r,k)=>r.units>0&&Object.values(r[k]).some(n=>2*n>=r.units);
const stats={total:rows.length,land:histogram('land'),low:histogram('low'),units:histogram('units'),magic:histogram('magic'),
 race:rows.filter(r=>majority(r,'race')).length,aff:rows.filter(r=>majority(r,'aff')).length,
 either:rows.filter(r=>majority(r,'race')||majority(r,'aff')).length,named:rows.filter(r=>r.named.length).length};
const themes=PROFILES.filter(p=>['race','aff'].includes(p.kind)).map(p=>{
 const sample=rows.filter(r=>r[p.kind][p.tag]>=8),freq={};
 for(const r of sample)for(const id of r.spells)freq[id]=(freq[id]||0)+1;
 return {theme:p.tag,decks:sample.map(r=>r.no),spells:Object.entries(freq).filter(([,n])=>n>=2)
  .sort((a,b)=>b[1]-a[1]).map(([id,n])=>({id,name:cards[id].n,n,dp:cards[id].dp}))};
});
// No reference deck frequency is used for selection. Offset the experimental
// point penalty and add a bounded prior so cheap combo cards remain viable.
const rankBonus=(id,p,ids)=>{
 const c=cards[id];
 if(c.t==='L')return 0;
 return index.bonus(id,p,ids)+.028*c.dp+Math.min(1,Math.log1p(c.dp)/5);
};
const builder=createBuilder(cards,effects,[],{poolMode:'all',rankBonus});
const candidates=[];
for(const profile of [...PROFILES.slice(0,6),{key:'concert',tag:'엘프',kind:'race',attrs:['숲']}]){
 for(const land of [13,14])for(const low of [10,13]){
  const curve={land,low};
  if(profile.key==='concert')curve.spell='M03612'; // 엘프콘서트
  const p={...profile,curve};
  const d=builder.build(p,2712);
  d.no+='-'+land+'-'+low;
  validateDeck(d,cards,p);
  candidates.push({...d,curve});
 }
}
console.log(JSON.stringify({stats,themes,candidates},null,2));
