// Presentation only. Rank and deck points are separate from rarity; absent
// fields are omitted, and a private card must supply no definition at all.
const typeNames={M:'마법',L:'지형',I:'아이템',E:'인챈트'};
const present=v=>v!=null&&String(v).trim()!==''&&String(v).trim()!=='없음';
export function detailMetadata(d,instance=null){
  if(!d)return [];
  if(d.t==='U'){
    // The engine may change race, affiliation or unit ability during a match.
    // Use its public current instance overrides, never infer an ability from art.
    const c=instance?.card||instance;
    const abilities=instance?.eqOv??c?.eqOv??d.eq;
    const ability=Array.isArray(abilities)?[...new Set(abilities.filter(present))].join('·'):abilities;
    const value=x=>x==null||String(x).trim()===''?'—':String(x);
    return [
      {key:'race',label:'종족',value:value(instance?.raceOv??c?.raceOv??d.race)},
      {key:'aff',label:'소속',value:value(instance?.affOv??c?.affOv??d.aff)},
      {key:'ability',label:'능력',value:value(ability)},
      {key:'rk',label:'랭크',value:value(d.rk)},
      {key:'dp',label:'덱포인트',value:value(d.dp)}
    ];
  }
  const fields=[];
  if(typeNames[d.t])fields.push({key:'type',label:'종류',value:typeNames[d.t]});
  for(const [key,label] of [['race','종족'],['aff','소속'],['dp','덱포인트'],['rk','랭크']]){
    if(present(d[key]))fields.push({key,label,value:String(d[key])});
  }
  return fields;
}
const keys=['ap','dp','hp'];
const blank=s=>!s||s==='0'||s==='없음'||s==='코인 없음';
function displayFormula(s){
  s=String(s??'').trim();
  return blank(s)?'':s.replace(/^([+−x×=*-]?)1C/,'$1C').replace(/^x/,'×').replace(/^-/,'−');
}
// Public display may contain a single grouped change string for several
// stats. Split at its documented separator before associating each stat.
export function unitCoinFormulas(d,view=null,u=null){
  if(d?.t!=='U')return {};
  if(u?.kind==='U'&&(u.coinEff||u.coin)){
    const live=u.coinEff||u.coin;
    return Object.fromEntries(keys.map(k=>{
      const c=live[k];
      return [k,c&&c.n>0?displayFormula((c.op||'+')+(c.per===1?'':c.per)+'C'+c.n):''];
    }));
  }
  if(view?.coinFormulas)return {...view.coinFormulas};
  const printed=String(d.coin||'').split('/'),stats=String(d.st||'').split('/');
  const changes=new Map();
  for(const line of view?.changes||[])for(const entry of String(line).split(' · ')){
    const m=entry.match(/^(AP|DP|HP)\s+(.+)$/);
    if(m)changes.set(m[1].toLowerCase(),m[2]);
  }
  return Object.fromEntries(keys.map((key,i)=>{
    if(changes.has(key))return [key,displayFormula(changes.get(key))];
    // Some original cards write a coin expression beside the printed stat.
    // Preserve the expression for the hand; the actual live formula is
    // taken from the engine instance above, not evaluated by the UI.
    const fallback=blank(printed[i]?.trim())?stats[i]?.match(/[+\-x=]\d*[BHFT]?C[0-9BHFT]+/)?.[0]:printed[i];
    return [key,displayFormula(fallback)];
  }));
}
