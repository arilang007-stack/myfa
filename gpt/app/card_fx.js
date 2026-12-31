// Optional presentation table; never participates in engine decisions.
const validName=v=>typeof v==='string'&&/^[a-zA-Z0-9_-]+$/.test(v);
const validId=id=>typeof id==='string'&&/^[UME][0-9]+$/.test(id);
let table=null,pending;
export function loadCardFx(fetcher=globalThis.fetch){
  return pending??=Promise.resolve().then(()=>fetcher(new URL('./card_fx.json?v=20270101-cardfx122',import.meta.url)))
    .then(r=>{if(!r.ok)throw Error('card FX table');return r.json();})
    .then(raw=>{if(!raw||typeof raw!=='object'||Array.isArray(raw))return null;
      table=Object.fromEntries(Object.entries(raw).filter(([id,row])=>validId(id)&&Array.isArray(row)&&row.length===2&&row.some(validName))
        .map(([id,row])=>[id,row.map(v=>validName(v)?v:null)]));
      return table;
    }).catch(()=>null);
}
export function cardFx(id,rows=table){
  if(!validId(id)||!rows||!Object.hasOwn(rows,id))return null;
  const row=rows[id];return Array.isArray(row)?row.map(v=>validName(v)?v:null):null;
}
const side=p=>p===0||p===1;
const publicActor=v=>v&&!v.hidden&&validId(v.id)&&side(v.p);
export function frameCardFxId(f){
  if(!f||f.hidden)return null;
  if((f.kind==='hit'||f.kind==='direct')&&f.fx?.type===f.kind){
    const actor=f.cards?.find(v=>v.action==='strike'&&v.p===f.fx.source);
    return publicActor(actor)&&actor.id.startsWith('U')?actor.id:null;
  }
  if(f.kind==='magic'&&f.fx?.type==='cast'){
    const actor=f.cards?.find(v=>v.action==='cast'&&v.p===f.fx.source);
    return publicActor(actor)&&actor.id.startsWith('M')?actor.id:null;
  }
  if(f.kind==='enchant'&&f.fx?.type==='enchant'){
    const actor=f.slotCast;
    return publicActor(actor)&&actor.action==='cast'&&actor.id.startsWith('E')?actor.id:null;
  }
  return null;
}
export function eventCardFxId(e){
  if(!e||e.hidden)return null;
  if(e.e==='hit'||e.e==='direct'){
    const v=e.source;
    return publicActor(v)&&v.p===1-e.p&&v.id.startsWith('U')?v.id:null;
  }
  // Only explicit activation events, never placement/movement/destruction.
  if(e.e==='magic'&&side(e.p)&&validId(e.id)&&e.id.startsWith('M'))return e.id;
  if(e.e==='enchant'&&side(e.owner)&&validId(e.id)&&e.id.startsWith('E'))return e.id;
  return null;
}
export const mappedFrameSound=(f,rows=table)=>cardFx(frameCardFxId(f),rows)?.[1]||null;
export const mappedEventSound=(e,rows=table)=>cardFx(eventCardFxId(e),rows)?.[1]||null;
export const mappedUnitSprite=(f,rows=table)=>['hit','direct'].includes(f?.kind)?cardFx(frameCardFxId(f),rows)?.[0]||null:null;

// The cast aura remains separate. This sprite is for the confirmed recipient.
export const mappedSpellSprite=(f,rows=table)=>['magic','enchant'].includes(f?.kind)?cardFx(frameCardFxId(f),rows)?.[0]||null:null;
