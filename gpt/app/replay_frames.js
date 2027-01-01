// Private hand snapshots are supplied only for this device. They are never
// attached to public boards, event logs or archived replays.
import {spellImpactTargets} from './spell_impact.js?v=20270101-spellimpact125';
import {costOf} from '../../engine/game.js';
import {handUnitUpkeep} from '../../engine/effects.js';
function handChanges(events,definitions,localHands){
  const result=new Map(),S={cards:definitions};
  let previous=localHands?.get(events);
  if(!previous)return result;
  const colors=cost=>Object.entries(cost?.a||{}).filter(([,n])=>n>0).sort(([a],[b])=>a.localeCompare(b)).map(([a,n])=>a+' '+n).join(', ')||'없음';
  for(const e of events){
    const current=localHands.get(e.board);
    if(!current||current===previous)continue;
    const changes=[],directions=new Set();
    for(const card of current){
      const d=definitions[card?.id];
      if(card?.k==null||!d)continue;
      const old=previous.find(c=>c?.k===card.k&&c.id===card.id);
      if(!old)continue;
      const before=costOf(S,old),after=costOf(S,card);
      const parts=[];
      const delta=(after?.t??0)-(before?.t??0);
      if(delta)directions.add(Math.sign(delta));
      else if(colors(before)!==colors(after)||handUnitUpkeep(S,old)!==handUnitUpkeep(S,card)||(old.lvOv??d.lv)!==(card.lvOv??d.lv))directions.add(0);
      const diff=(label,a,b)=>{if(a!==b)parts.push(label+' '+a+' → '+b);};
      diff('총',before?.t??0,after?.t??0);
      diff('속성',colors(before),colors(after));
      diff('유지비',handUnitUpkeep(S,old),handUnitUpkeep(S,card));
      diff('Lv',old.lvOv??d.lv,card.lvOv??d.lv);
      if(parts.length)changes.push(d.n+' · '+parts.join(' · '));
    }
    previous=current;
    if(changes.length)result.set(e,{title:'핸드 소울 변화',kind:'handFx',cards:[],board:e.board,ms:700,fx:{type:directions.size===1&&directions.has(1)?'soulUp':directions.size===1&&directions.has(-1)?'soulDown':'soulChange'},
      info:changes[0]+(changes.length>1?' 외 '+(changes.length-1)+'장':'')});
  }
  return result;
}
// Replay timings only; coin outcomes and combat order are engine events.
export const COIN_TIMING=Object.freeze({spin:2000,stagger:0,hold:820,arrival:360,settle:100,static:650});
export const IMPACT_TIMING=Object.freeze({contact:289,reduced:180}); // 34% of the 850 ms duel lunge
export const freshCoinRoll=frame=>frame.kind==='coin'&&frame.cards.some(v=>v.rolled!==false&&v.f?.length);
// Capture only effective coin counts from the exact public unit instances
// at the engine snapshot callback. Never derive them from printed card text:
// equipment, aura, status and temporary changes can alter every count.
const coinScopesByBoard=new WeakMap();
const coinScopeKeys=['ap','dp','hp'];
const coinScopeKey=v=>v.p+':'+v.key+':'+v.id;
export function captureReplayCoinScopes(S,board) {
  if(!board||!S?.players)return;
  const scopes=new Map();
  for(const P of board)for(const shown of P.field||[]){
    if(shown?.kind!=='U'||shown.key==null)continue;
    const u=S.players[P.p]?.field[shown.engineSlot];
    if(u?.kind!=='U'||u.card?.k!==shown.key||u.card?.id!==shown.id)continue;
    const effective=u.coinEff||u.coin;
    if(!effective)continue;
    scopes.set(coinScopeKey({p:P.p,key:shown.key,id:shown.id}),coinScopeKeys.map(k=>Math.max(0,Number(effective[k]?.n)||0)));
  }
  coinScopesByBoard.set(board,scopes);
}
function withCoinScope(v,board){
  const counts=coinScopesByBoard.get(board)?.get(coinScopeKey(v));
  if(!counts||!Array.isArray(v.f))return v;
  // The engine consumes the first n flips for every stat. A single coin can
  // therefore belong to multiple stats. Labels describe the formula, not the
  // resulting delta (symbols, multiplication and failed coins may change it).
  return {...v,coinScopes:v.f.map((_,i)=>coinScopeKeys.filter((k,j)=>counts[j]>i))};
}
const phaseLabels={enchant:'인챈트 준비',battle:'전투 시작'};
const who=p=>p===0?'나':p===1?'상대':'';
const cardPair=e=>[e.source,e.target].filter(Boolean);
const same=(a,b)=>a&&b&&a.p===b.p&&a.id===b.id&&(a.key!=null&&b.key!=null?a.key===b.key:a.slot===b.slot);
function livePair(pair,board){
  if(!board)return [];
  return pair.flatMap(v=>{
    const u=board[v.p]?.field.find(x=>x?.key===v.key&&x.id===v.id&&(x.view||v.revealedSpell&&x.kind==='M'));
    if(!u)return [];
    return [v.revealedSpell?{...v,slot:u.engineSlot,action:''}:{p:v.p,id:u.id,key:u.key,slot:u.engineSlot,stats:u.view.stats.map(s=>s.value)}];
  });
}
// Show field changes without exposing the old card or unknown enemy magic.
export function publicFieldChange(e,definitions){
  if(![0,1].includes(e.p)||!Number.isInteger(e.slot)||e.slot<0||e.slot>=5)return null;
  const title=({transform:'필드 카드 교체',summon:'효과 소환',magicMade:'마법 생성',magicMoved:'마법 이동',equip:'아이템 장착'})[e.e];
  if(!title||(['summon','equip'].includes(e.e)&&e.by!=='effect'))return null;
  const d=definitions[e.id];
  const visible=!!d&&(e.p===0||d.t==='U'||(e.e==='equip'&&d.t==='I')||e.publicResult===true);
  const id=visible?e.id:null;
  const info=(e.e==='magicMoved'?who(e.fromPlayer)+' 핸드 → ':'')+who(e.p)+' '+(e.slot+1)+'번 · '+(id?d.n:'비공개 카드')+' '+title;
  return {title,info,cards:[{p:e.p,slot:e.slot,id,hidden:!id,action:'cast'}]};
}
export function discoveryText(e,definitions){
  const target=definitions[e.id]?.n||'';
  const result=e.reason==='ap'?'AP 1 미만':e.reason==='empty'?'핸드에 유닛 없음':e.reason==='upkeep'?'유지비 없음':
    '유지비 '+e.fromUp+'→'+e.toUp+' · '+e.color+' +1';
  return ['신천지발견',target,result].filter(Boolean).join(' · ');
}
// Resolve the exact public unit by instance, never by an unrelated occupant of the slot.
export function replayActorAt(v,board){
  const slot=board?.[v.p]?.field.find(u=>u&&u.engineSlot===v.slot);
  const shown=v.key!=null?board?.[v.p]?.field.find(u=>u?.key===v.key&&u.id===v.id):
    slot?.id===v.id?slot:null;
  const enchant=v.field!=null?board?.[v.field]?.ench?.[v.slot]?.find(e=>e.id===v.id&&e.owner===v.p):null;
  return {shown,marks:shown?.souls??enchant?.souls??(slot?.item===v.id?slot?.itemSouls:null)};
}
export function replayActorBefore(v,board){
  const {shown}=replayActorAt(v,board);
  return {...v,stats:shown?.view?.stats?.map(s=>s.value)??v.previous,previous:undefined};
}
// Compare only already public unit instances. Never inspect hidden card IDs or live game state.
function publicStatChanged(before,after){
  return [0,1].some(p=>(after?.[p]?.field||[]).some(u=>{
    if(u?.kind!=='U'||u.key==null||!u.view?.stats)return false;
    const old=before?.[p]?.field?.find(v=>v?.kind==='U'&&v.key===u.key&&v.id===u.id);
    return old?.view?.stats?.some((stat,i)=>stat.value!==u.view.stats[i]?.value);
  })||['life','lp','soul'].some(k=>Number.isFinite(before?.[p]?.metrics?.[k])&&Number.isFinite(after?.[p]?.metrics?.[k])&&before[p].metrics[k]!==after[p].metrics[k]));
}
// A visible casting spell remains in the engine snapshot until its effect returns.
// Keep the source slot vacant during intermediate replay frames, without guessing
// the identity of a hidden or replaced spell.
function castingSource(cast,board){
  if(cast?.e!=='magic')return null;
  const old=cast.board?.[cast.p]?.field?.find(u=>u?.engineSlot===cast.slot);
  if(old?.kind==='M'&&old.key!=null&&old.id===cast.id){
    const u=board?.[cast.p]?.field?.find(u=>u?.kind==='M'&&u.key===old.key&&u.id===old.id);
    return u?{p:cast.p,slot:u.engineSlot,id:u.id,key:u.key}:null;
  }
  if(old?.kind==='hidden'&&!cast.sourceChanged&&board?.[cast.p]?.field?.some(u=>u?.kind==='hidden'&&u.engineSlot===cast.slot))
    return {p:cast.p,slot:cast.slot,id:null};
  return null;
}
export function replayFrames(events,definitions,localHands) {
  const output=[],notices=handChanges(events,definitions,localHands);let previousPair=[],activeSpell=null;
  const boardIndices=new Map(events.map((e,i)=>[e.board,i]));
  for(const [eventIndex,e] of events.entries()){
    // Stop at the end of combat; maintenance, refill and next-turn effects remain in the normal board/history.
    if(e.e==='phase'&&['battleEnd','soulCost'].includes(e.phase)||e.e==='turn'||e.e==='end')break;
    if(['magic','enchant'].includes(e.e))activeSpell={...e};
    else if(['phase','coin','hit','direct','enchantEnd','magicEnd'].includes(e.e))activeSpell=null;
    else if(activeSpell?.e==='magic'&&e.p===activeSpell.p&&['destroy','magicGone','transform','summon','magicMade','magicMoved'].includes(e.e))activeSpell.sourceChanged=true;
    // Cost-only effects often have no named handFx event.
    const notice=notices.get(e);
    notices.delete(e);
    const detailed=e.e==='handFx'&&e.p===0;
    const staged=['coin','hit','direct'].includes(e.e);
    if(notice&&!detailed&&!staged)output.push({...notice,cards:livePair(previousPair,e.board)});
    let title,info='',cards=[],ms=420,kind=e.e,fx=null,slotCast=null,duelSide=null;
    switch(e.e){
      case 'phase':
        if(!phaseLabels[e.phase])continue;
        title=phaseLabels[e.phase];kind='phase-'+e.phase;previousPair=[];if(e.phase==='battle'){fx={type:'start'};ms=650;}break;
      case 'coin':
        cards=[e.a,e.d].filter(Boolean).map(v=>withCoinScope(v,e.board));
        title=cards.some(v=>v.rolled!==false)?'코인 판정':'전투 대치';
        info=cards.some(v=>v.rolled===false)?'이미 판정한 코인은 이번 턴 유지':'';
        ms=freshCoinRoll({kind,cards})?COIN_TIMING.spin+COIN_TIMING.stagger+COIN_TIMING.hold:COIN_TIMING.static;
        previousPair=cards;break;
      case 'hit':
        title=e.kind==='counter'?'반격':'공격';
        info=who(e.p)+' HP 피해 '+e.dmg;ms=850;
        fx={type:'hit',source:e.source?.p??1-e.p,target:e.p,damage:e.dmg,stat:'HP',counter:e.kind==='counter'};
        cards=cardPair(e).map((v,i)=>{
          const before=previousPair.find(x=>same(x,v));
          return {...v,action:i===0?'strike':'impact',previous:before?.stats};
        });
        previousPair=cards;break;
      case 'direct':
        title='직접 공격';info=who(e.p)+' LIFE '+e.life;ms=850;
        fx={type:'direct',source:e.source?.p??1-e.p,target:e.p,damage:-e.life,stat:'LIFE'};
        cards=e.source?[{...e.source,action:'strike'}]:[];previousPair=[];break;
      case 'magic': {
        title='마법 발동';info=who(e.p)+' · '+(definitions[e.id]?.n||'마법');
        const cast={p:e.p,slot:e.slot,id:e.id,action:'cast'};
        // Capture supplies the real opposing unit, even on the first encounter.
        // Do not infer target, opposing spell identity, or a unit from a random slot.
        const opponent=e.castOpponent;
        const visible=opponent&&opponent.p===1-e.p&&definitions[opponent.id]?.t==='U'&&
          e.board?.[opponent.p]?.field?.some(u=>u?.kind==='U'&&u.key===opponent.key&&u.id===opponent.id);
        if(e.castDuel){
          const duel=e.castDuel;
          const caster={...cast,key:duel.casterKey,revealedSpell:true};
          if(duel.first){
            const waiting=duel.pair.find(v=>v.p!==e.p);
            const idle=[{...caster,action:''},{...waiting,action:''}];
            // Both face-up cards arrive before either activation/FX.
            output.push({title:'마법 대치',info:'',cards:idle,ms:850,kind:'magic-pair',board:e.board});
            previousPair=[{...waiting,action:''}];cards=[caster,...previousPair];
          }else{
            previousPair=[];cards=[caster];duelSide=e.p;
          }
        }else{
          previousPair=visible?[opponent]:[];cards=[cast,...previousPair];
        }
        ms=1800;fx={type:'cast',source:e.p,attribute:definitions[e.id]?.at||'없음'};break;
      }
      case 'transform':
      case 'summon':
      case 'magicMade':
      case 'magicMoved':
      case 'equip': {
        const change=publicFieldChange(e,definitions);
        if(!change)continue;
        ({title,info,cards}=change);ms=650;previousPair=[];
        if(e.e==='equip')fx={type:'equip'};else if(cards[0].id)fx={type:'change'};break;
      }
      case 'enchant':
        title='인챈트 발동';info=who(e.field)+' '+(e.slot+1)+'번 칸';
        slotCast={p:e.owner,field:e.field,slot:e.slot,id:e.id,action:'cast'};cards=[];ms=1400;previousPair=[];
        fx={type:'enchant',attribute:definitions[e.id]?.at||'없음'};break;
      case 'magicGone':
        if(e.revealedDestroyKey==null)continue;
        kind='destroy';
      case 'destroy': {
        const deathSlot=e.revealedDestroySlot??e.slot;
        title=e.why==='exile'||e.why==='removed'?'카드 제거':'카드 파괴';info=who(e.p)+' '+(deathSlot+1)+'번 칸';
        // A face-down enemy card can be destroyed without ever being revealed.
        const revealed=e.revealedDestroyKey!=null;
        const id=e.p===0||definitions[e.id]?.t==='U'||revealed?e.id:null;
        const priorClash=output.at(-1);
        const matches=v=>v.action!=='destroy'&&(revealed?v.p===e.p&&v.key===e.revealedDestroyKey:same(v,e));
        const dead=id&&(previousPair.find(matches)||priorClash?.cards?.find(matches));
        previousPair=livePair(previousPair,e.board).filter(v=>v.p!==e.p);
        cards=[{p:e.p,slot:deathSlot,id,hidden:true,action:'destroy',...(dead&&{key:dead.key,stats:dead.stats}),...(revealed&&{key:e.revealedDestroyKey,revealedSpell:true})},...previousPair];
        if(cards.length===1&&(revealed||dead&&(priorClash?.cards?.length>1||priorClash?.duelSide===e.p)))duelSide=e.p;
        ms=780;fx={type:'destroy',target:e.p};break;
      }
      case 'handFx':
      case 'controlSkip':
        if(e.p===0&&e.skill==='신천지발견'){
          title='핸드 변화';info=discoveryText(e,definitions);cards=livePair(previousPair,e.board);ms=850;break;
        }
        if(e.p!==0||e.skill!=='컨트롤카드'){
          if(notice&&detailed)output.push({...notice,cards:livePair(previousPair,e.board)});
          continue;
        }
        title=e.skill;
        info=e.e==='handFx'?(definitions[e.id]?.n||'핸드 카드')+' · 소울 '+e.fromCost+' → '+e.toCost:
          e.reason==='ap'?'AP 1 미만':e.reason==='empty'?'지형 외 카드 없음':'최소 2소울 제한';
        cards=livePair(previousPair,e.board);ms=650;break;
      case 'effect':
        if(!activeSpell||activeSpell.id!==e.id||!publicStatChanged(output.at(-1)?.board,e.board))continue;
        kind='spell-result';title=activeSpell.e==='enchant'?'인챈트 결과':'마법 결과';
        cards=previousPair=livePair(previousPair,e.board);ms=700;break;
      case 'status':
        title='상태 부여';info=who(e.p)+' '+(e.slot+1)+'번 · '+e.name+(e.turns>0?' ('+e.turns+'턴)':'');ms=560;fx={type:'status',target:e.p};break;
      case 'statusGone':
        title='상태 해제';info=who(e.p)+' '+(e.slot+1)+'번 · '+e.name;ms=440;fx={type:'status',target:e.p};break;
      default:continue;
    }
    if(notice&&detailed){info+=' · '+notice.info;fx=notice.fx;}
    if(kind==='status'||kind==='statusGone')cards=previousPair=livePair(previousPair,e.board);
    if(cards.length===1&&cards[0].revealedSpell)duelSide=cards[0].p;
    // Do not roll back an intervening visible skill/status/field event during an attack.
    const last=output.at(-1)?.board,lastIndex=boardIndices.get(last);
    const beforeBoard=staged&&(lastIndex>=e.beforeIndex&&lastIndex<eventIndex?last:e.beforeBoard||last);
    const spellTargets=['magic','enchant'].includes(kind)?spellImpactTargets(events,eventIndex):[];
    const spellSource=kind!=='magic'&&castingSource(activeSpell,e.board);
    output.push({title,info,cards,ms,kind,board:e.board,...(spellSource&&{spellSource}),...(spellTargets.length&&{spellTargets}),...(beforeBoard&&{beforeBoard}),...(slotCast&&{slotCast}),...(duelSide!=null&&{duelSide}),...(fx&&{fx})});
    if(notice&&!detailed&&staged)output.push({...notice,cards:livePair(previousPair,e.board)});
  }
  // Local hand changes after combat belong to the same board. Group one
  // soul-cost step into one update even if it modifies all six cards.
  if(localHands){
    const boundary=events.findIndex(e=>e.e==='phase'&&['battleEnd','soulCost'].includes(e.phase));
    const changes=boundary<0?[]:events.slice(boundary).filter(e=>e.e==='handFx'&&e.p===0&&e.fromLv!==e.toLv&&localHands.has(e.board));
    if(changes.length){
      const last=changes.at(-1),first=changes[0];
      const info=(definitions[first.id]?.n||'핸드 카드')+' · Lv '+first.fromLv+' → '+first.toLv+(changes.length>1?' 외 '+(changes.length-1)+'장':'');
      for(const e of changes)notices.delete(e);
      notices.set(last,{title:'핸드 변화',kind:'handFx',info,cards:[],board:last.board,ms:700,fx:{type:'soulChange'}});
    }
  }
  for(const e of events)if(notices.has(e))output.push(notices.get(e));
  return output;
}
