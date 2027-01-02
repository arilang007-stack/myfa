import {mappedFrameSound,mappedEventSound} from './card_fx.js?v=20270101-cardfx122';
// Event-driven presentation cues. Existing DB audio and approved local placement sounds.
// Never infer a hidden card's attribute from a placement or movement.
const spellByAttribute=Object.freeze({암흑:'spell',불:'spellfire',물:'spellwater',대지:'spellearth',숲:'spellforest',금속:'spelliron',빛:'spelllight',없음:'bell2'});
export const spellSound=attribute=>Object.hasOwn(spellByAttribute,attribute)?spellByAttribute[attribute]:spellByAttribute.없음;
export const DRAW_CUE_START=120,DRAW_CUE_INTERVAL=150;
export const ownDrawCount=events=>Math.min(6,(events||[]).reduce((n,e)=>n+(e.e==='draw'&&e.p===0&&Number.isInteger(e.n)&&e.n>0?e.n:0),0));
const swapCue='cas';
const cues=Object.freeze({
  'phase-battle':'battlestart',hit:'heavy_slash2',direct:'heavy_slash2',destroy:'de',
  summon:'cas',transform:'teleport',equip:'placement-equip',magicMade:'cas',magicMoved:'cas',
  shadow:'shadow',hero:'pop',status:'bell',statusGone:'bell',
  terrain:'placement-terrain',magicSet:'placement-mana',enchantSet:'placement-mana',fieldSwap:swapCue,handSwap:swapCue,
  burn:'ct',burnField:'ct',burnTerrain:'ct',shuffle:'flip1',draw:'dec',
  itemGone:'de',terrainGone:'de',magicGone:'de',
  clashMove:'mov',button:'pop',
  turn:'turnstart',end:'bell2'
});
export function frameSound(f,rows){
  if(!f)return null;
  // A not-yet-visible activation must be completely silent, even if its
  // attribute accidentally accompanies the placeholder frame.
  if((f.kind==='magic'||f.kind==='enchant')&&(f.hidden||f.cards?.some(v=>v.action==='cast'&&v.hidden)||f.slotCast?.hidden))return null;
  const mapped=mappedFrameSound(f,rows);if(mapped)return mapped;
  if(f.kind==='magic'||f.kind==='enchant')return spellSound(f.fx?.attribute);
  if(f.kind==='coin')return f.cards?.some(v=>v.rolled!==false&&v.f?.length)?f.coinStage==='result'?'coin2':'coin':null;
  if(f.kind==='controlSkip')return null;
  if(f.kind==='handFx')return ({soulUp:'mup',soulDown:'mdown',soulChange:'bell'})[f.fx?.type]||null;
  return Object.hasOwn(cues,f.kind)?cues[f.kind]:null;
}
export function eventSound(e,definitions={},rows){
  if(!e)return null;
  if((e.e==='magic'||e.e==='enchant')&&e.hidden)return null;
  const mapped=mappedEventSound(e,rows);if(mapped)return mapped;
  if(e.e==='magic'||e.e==='enchant')return spellSound(definitions[e.id]?.at);
  if(e.e==='coin')return frameSound({kind:'coin',coinStage:'result',cards:[e.a,e.d].filter(Boolean)});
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
export function actionSound(events,definitions={},afterReplay=false,rows){
  if(!events?.length)return null;
  const relevant=afterReplay?events.filter(e=>e.e==='turn'||e.e==='end'):events;
  const priority=['end','turn','shadow','hero','magic','enchant','destroy','burnField','burnTerrain','burn','hit','direct','summon','transform','equip','shuffle','magicSet','enchantSet','terrain','fieldSwap','handSwap','phase','coin','magicGone','itemGone','terrainGone','disenchant','status','statusGone','handFx','magicMade','magicMoved','draw'];
  for(const kind of priority){
    for(const e of relevant)if(e.e===kind){const cue=eventSound(e,definitions,rows);if(cue)return cue;}
  }
  return null;
}
