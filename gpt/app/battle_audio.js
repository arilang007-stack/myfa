// Event-driven presentation cues. All names reference existing assets/sound/*.mp3.
// Never infer a hidden card's attribute from a placement or movement.
const spellByAttribute=Object.freeze({암흑:'spell',불:'spellfire',물:'spellwater',대지:'spellearth',숲:'spellforest',금속:'spelliron',빛:'spelllight',없음:'bell2'});
export const spellSound=attribute=>Object.hasOwn(spellByAttribute,attribute)?spellByAttribute[attribute]:spellByAttribute.없음;
const cues=Object.freeze({
  'phase-battle':'battlestart',hit:'heavy_slash2',direct:'heavy_slash2',destroy:'explosion',
  summon:'teleport',transform:'teleport',equip:'bell',magicMade:'flip',magicMoved:'mov',
  shadow:'shadow',hero:'bell2',status:'bell',statusGone:'pop',
  terrain:'flip',magicSet:'flip',enchantSet:'flip',fieldSwap:'mov',handSwap:'mov',
  burn:'fire1',burnField:'fire1',burnTerrain:'fire1',shuffle:'flip1',draw:'flip',
  itemGone:'explosion',terrainGone:'explosion',magicGone:'explosion',disenchant:'pop',
  turn:'turnstart',end:'bell2'
});
export function frameSound(f){
  if(!f)return null;
  if(f.kind==='magic'||f.kind==='enchant')return spellSound(f.fx?.attribute);
  if(f.kind==='coin')return f.cards?.some(v=>v.rolled!==false&&v.f?.length)?'coin':null;
  if(f.kind==='controlSkip')return null;
  if(f.kind==='handFx')return ({soulUp:'mup',soulDown:'mdown',soulChange:'bell'})[f.fx?.type]||null;
  return Object.hasOwn(cues,f.kind)?cues[f.kind]:null;
}
export function eventSound(e,definitions={}){
  if(!e)return null;
  if(e.e==='magic'||e.e==='enchant')return spellSound(definitions[e.id]?.at);
  if(e.e==='coin')return frameSound({kind:'coin',cards:[e.a,e.d].filter(Boolean)});
  if(e.e==='phase')return e.phase==='battle'?cues['phase-battle']:null;
  if(e.e==='handFx'){
    if(e.p!==0)return null;
    const d=(e.toCost??e.toLv)-(e.fromCost??e.fromLv);
    return Number.isFinite(d)&&d!==0?d>0?'mup':'mdown':null;
  }
  if(e.e==='draw'&&!(e.n>0))return null;
  // A removed unknown opposing spell is not a reason to disclose its identity.
  return Object.hasOwn(cues,e.e)?cues[e.e]:null;
}
// An instant action can produce multiple events in one render. Choose a single
// salient cue; playback frames handle each timed event separately. After replay,
// only turn/result cues are eligible so combat sounds never fire twice.
export function actionSound(events,definitions={},afterReplay=false){
  if(!events?.length)return null;
  const relevant=afterReplay?events.filter(e=>e.e==='turn'||e.e==='end'):events;
  const priority=['end','shadow','hero','magic','enchant','destroy','burnField','burnTerrain','burn','hit','direct','summon','transform','equip','shuffle','magicSet','enchantSet','terrain','fieldSwap','handSwap','phase','coin','magicGone','itemGone','terrainGone','disenchant','status','statusGone','handFx','magicMade','magicMoved','turn','draw'];
  for(const kind of priority){
    for(const e of relevant)if(e.e===kind){const cue=eventSound(e,definitions);if(cue)return cue;}
  }
  return null;
}
