import {attachLobbyDeckPicker} from './lobby-deck-picker.js?v=20270102-lobby-ux';
import { attachWorkshop, validDeck } from './deck-workshop.js?v=20270102-original-wording';
import {heroInfo,heroSnapshot,charged} from './hero_info.js?v=hero138';
import { describeState, statePopupPosition } from './state_info.js?v=20270102-inspector';
import { statusIconOf } from './status_icons.js?v=20270101-stateicon';
import { describeShadows, shadowCostLabel, shadowAvailability } from './shadow_info.js?v=20261231-shadowinfo104';
import { blendSouls } from './soul_art.js?v=20270101-detail124';
import { createReplayArchive,replayDirectory } from './replay_archive.js?v=20270102-local-history';
import { createReplayCredentials } from './replay_credentials.js?v=20261227-credentials32';
import { selectTestDecks } from './deck_pool.js?v=20261228-userdeck35';
import { newGame, actor, act, role, liveSoulMarks, localHandUnitDisplay, terrainProduction, enchantDestination, canPay, publicSoul, publicTerrainSoul } from '../../engine/game.js';
import { shadowsOf, shadowCost, shadowOpen, skillLabels as publicSkillNames } from '../../engine/effects.js';
import { chooseAction } from '../ai_levels.js';
import { gradeOf } from '../../engine/custom_gr2.js';
import { cardNoteLines } from './card_notes.js?v=20270102-terrain-help';
import { unitDisplay, attributeView, captureStatusViews, cardArtId, changedHandCost, handUpkeepLabel, handSoulSummary, itemEffectParts, cardEffectLabel } from './card_display.js?v=20270102-detail-meta';
import { detailMetadata, unitCoinFormulas } from './detail_metadata.js?v=20270102-unit-ability';
import { renderNativeNonUnit, renderNativeUnitSurface } from './native_card_frame.js?v=20270102-combat-balance';
import { replayFrames, publicFieldChange, discoveryText, COIN_TIMING, IMPACT_TIMING, freshCoinRoll, replayActorAt, replayActorBefore, captureReplayCoinScopes } from './replay_frames.js?v=20270102-coin-scope';
import { appActions, appAIAction } from './placement.js';
import { captureFeedback,applyFeedback,flashActorStats,captureMoves,animateMoves,animateToAnchor,logCardId,resultFacts } from './ux_feedback.js?v=20270102-placement-sfx';
import { bindCardDrag, dropAction, quickPlacementAction } from './drag.js';
import { attributePalette, changedAttribute, tintAttributePixels, decorateAttributeFrame } from './attribute_frame.js?v=20270101-attribute134';
import { strengthenUnitIdentity, strengthenTitleInk } from './unit_identity.js?v=20270101-identity136';

// Optional decoration must never be required to load the battle engine.
let spriteModule;
const optionalSprites=()=>spriteModule??=import('./battle_sprites.js?v=20270101-destroy132').catch(()=>null);
const $ = id => document.getElementById(id);
const mk = (tag, cls, content) => {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (content != null) e.textContent = String(content);
  return e;
};
const put = (parent, ...nodes) => parent.append(...nodes);
const btn = (label, fn, cls = '') => {
  const b = mk('button', cls, label); b.type = 'button'; b.addEventListener('click', fn); return b;
};
const dataUrl = name => new URL('../../engine/data/' + name + '.json' + (name==='cards'?'?v=20270101-coin9':''), import.meta.url);
const asset = path => new URL('../../assets/' + path, import.meta.url).href;

const levels = {easy:'쉬움',normal:'보통',hard:'어려움'};
const who = p => p === 0 ? '나' : p === 1 ? '상대' : '';
const phaseNames = {atk:'공격 준비',def:'방어 준비',enchant:'인챈트',battle:'전투',battleEnd:'전투 종료',soulCost:'소울코스트',over:'대전 종료'};
let baseCards, baseEffects, abilities, cardNotes, decks, S, level, gameId = 0, busy = false, failed = false, myDeck, enemyDeck;
let cardEffectText={}, cardWords={};
let cardPresentation='simple';
try{if(localStorage.getItem('myfa.cardPresentation')==='original')cardPresentation='original';}catch{}
let available = [], swapSource = null, cardSize = 'large', detailRef = null, detailKey = null;
const wideDetail = globalThis.matchMedia?.('(min-width: 640px) and (min-aspect-ratio: 4/5)');
const boardQuery=globalThis.matchMedia?.('(min-width: 640px) and (min-height: 480px) and (min-aspect-ratio: 1/1)');
const boardMode=()=>!!($('board-panel')&&boardQuery?.matches&&wideDetail?.matches);
function closeBoardPanel(){
  const d=$('board-panel');
  if(d?.open)d.close();
  if(d)for(const panel of Array.from($('board-content').children))$('battle-tools').append(panel);
}
function showBoardPanel(id,title,force=false){
  if((!boardMode()&&!force)||(replaying&&id!=='log-panel'&&id!=='hero-panel'))return;
  closeBoardPanel();
  $('board-title').textContent=title;
  $('board-content').append($(id));
  if(id==='log-panel'){logFilter='전체';uxLogSelection=null;updateBattleLog();}
  if(id==='hero-panel')abilityList();
  $('board-panel').showModal();
}
$('board-close')?.addEventListener('click',closeBoardPanel);
$('hero-close')?.addEventListener('click',closeBoardPanel);
$('board-panel')?.addEventListener('cancel',e=>{e.preventDefault();closeBoardPanel()});
let replayEnabled = true, replaySpeed = 1, replaying = false, skipReplay = false, releaseReplay = null;
let replayBoard=null,replayLogLimit=null,replayWaitSync=null;
const replayDialogs=['media-dialog','board-panel','overview','shadow-picker'];
const replayModalOpen=()=>replayDialogs.some(id=>$(id)?.open);
const pausedReplayAnimations=new Set();
function syncReplayModal(){
  if(!replaying)return;
  if(replayModalOpen()){
    for(const animation of $('battle')?.getAnimations?.({subtree:true})||[]){
      if(animation.playState==='running'){animation.pause();pausedReplayAnimations.add(animation);}
    }
  }else{
    for(const animation of pausedReplayAnimations)if(animation.playState==='paused')animation.play();
    pausedReplayAnimations.clear();
  }
  replayWaitSync?.();
}
if(globalThis.MutationObserver){
  const observer=new MutationObserver(syncReplayModal);
  for(const id of replayDialogs){const d=$(id);if(d)observer.observe(d,{attributes:true,attributeFilter:['open']});}
}
const costText = c => c ? '총 ' + c.t + Object.entries(c.a || {}).map(([k,v]) => ' · ' + k + ' ' + v).join('') : '없음';
// The engine stores rainbow production as seven attribute counters. Compress equal
// contributions for display only; remaining attribute differences stay visible.
const terrainColors=['암흑','불','물','숲','금속','대지','빛'];
function productionParts(pr){
  if(!pr)return [];
  const a=pr.a||{}, rainbow=Math.min(...terrainColors.map(k=>Math.max(0,a[k]||0)));
  const out=[];
  if(rainbow>0)out.push(['무지개',rainbow]);
  for(const [k,n] of Object.entries(a)){
    const rest=n-(terrainColors.includes(k)?rainbow:0);
    if(rest>0)out.push([k,rest]);
  }
  if(pr.t||!out.length)out.push(['무',pr.t||0]);
  return out;
}
const productionText=pr=>pr?productionParts(pr).map(([k,n])=>k+' '+n).join(' · '):'없음';

function name(id) { return S.cards[id]?.n || '카드'; }
function img(id, cls) {
  const i = mk('img', cls);
  i.alt = name(id); i.loading = 'lazy';
  const artId = cardArtId(S.cards,id);
  if (artId) {
    i.src = asset('cards/' + artId + '.webp');
    i.addEventListener('error', () => { i.removeAttribute('src'); i.hidden = true; }, {once:true});
  } else i.hidden = true;
  return i;
}
function archiveStatus(v) {
  const label=v.credentialStatus==='loading'?'GitHub 자동 연결 확인 중':v.connected?'GitHub 토큰 입력됨':'GitHub 미연결';
  const parts=[label,v.sending?'전송 중':v.pending?'대기 '+v.pending+'판':'대기 없음'];
  if(v.credentialStatus==='saving')parts.push('인증 정보 저장 확인 중 (완료 후 새로고침)');
  if(v.credentialStatus==='saved')parts.push('토큰 저장 확인 완료 · 다음 실행 시 자동 연결');
  if(v.credentialStatus==='none'&&!v.connected)parts.push('이 브라우저에 저장된 토큰 없음');
  if(v.credentialStatus==='unsupported')parts.push(v.connected?'이 탭에서만 연결 · 브라우저 보안 저장 미지원':'브라우저 보안 저장 미지원');
  if(v.credentialStatus==='clearing')parts.push('인증 정보 삭제 중');
  if(v.credentialStatus==='save-error')parts.push('토큰 저장 확인 실패 · 이 탭에서만 연결 · 브라우저 저장 권한 확인 필요');
  if(v.credentialStatus==='restore-error')parts.push('저장된 인증 읽기 실패 · 브라우저 저장 권한 확인 필요');
  if(v.credentialStatus==='clear-error')parts.push('인증 삭제 실패 · 다시 연결 해제를 눌러 주세요.');
  const connectButton=$('archive-connect');if(connectButton)connectButton.disabled=['loading','saving','clearing'].includes(v.credentialStatus);
  if(v.last)parts.push('최근 저장 완료');
  if(v.message)parts.push(v.message);
  if(v.storageError)parts.push('기기 저장 공간 또는 권한 확인 필요');
  for(const key of ['archive-status','battle-archive-status']){
    const el=$(key);if(el)el.textContent=parts.join(' · ');
  }
}
let replayStorage;try{replayStorage=globalThis.localStorage;}catch{}
let credentialStore;try{credentialStore=createReplayCredentials();}catch{}
const archive=createReplayArchive({storage:replayStorage,credentialStore,onChange:archiveStatus,revision:'20261231-status95'});
archiveStatus(archive.state());
function showMatchHistory(){
  const list=$('records-list'),stats=$('records-stats');if(!list||!stats)return;
  const rows=archive.history(),counts={win:0,loss:0,draw:0,interrupted:0};
  for(const r of rows)counts[r.result]++;
  stats.replaceChildren();
  for(const [k,caption] of [['win','승리'],['loss','패배'],['draw','무승부'],['interrupted','중단']]){
    const chip=mk('span','record-stat');chip.dataset.result=k;
    put(chip,mk('strong','',counts[k]),mk('small','',caption));put(stats,chip);
  }
  list.replaceChildren();
  const deckLabel=n=>(decks||[]).find(d=>String(d.no)===String(n))?.name||(!n?'미확인':'덱 '+n);
  const outcomes={win:'승리',loss:'패배',draw:'무승부',interrupted:'중단'};
  for(const r of rows){
    const row=mk('article','record-row'),outcome=mk('span','record-outcome',outcomes[r.result]);outcome.dataset.result=r.result;
    const body=mk('div','record-body'),date=Number.isFinite(Date.parse(r.endedAt))?new Date(r.endedAt).toLocaleString('ko-KR',{month:'numeric',day:'numeric',hour:'2-digit',minute:'2-digit'}):'날짜 미확인';
    const meta=[date,r.turn!=null?r.turn+'턴':null,(r.life?.length===2?'LIFE '+r.life.join(' : '):null),levels[r.level]].filter(Boolean).join(' · ');
    put(body,mk('strong','','상대 · '+deckLabel(r.deckNumbers?.[1])),mk('span','record-mine','내 덱 · '+deckLabel(r.deckNumbers?.[0])),mk('small','record-meta',meta));
    put(row,outcome,body);put(list,row);
  }
  if(!rows.length)put(list,mk('p','records-empty','아직 대전 기록이 없습니다. 대전을 마치면 여기에 결과가 표시됩니다.'));
}
$('records-open')?.addEventListener('click',()=>{
  showMatchHistory();
  void archive.restoreLast(async id=>{
    const r=await fetch(new URL('../replays/'+encodeURIComponent(id)+'.json',import.meta.url),{credentials:'omit'});
    return r.ok?r.json():null;
  }).then(showMatchHistory);
});
$('records-settings')?.addEventListener('click',()=>{
  $('lobby-records')?.close();window.battleMedia?.open();
  const settings=$('archive-settings');if(settings){settings.open=true;settings.scrollIntoView?.({block:'start'});}
});
function archiveCall(fn){
  try{return fn();}catch{const el=$('archive-status');if(el)el.textContent='기록 저장 오류. 대전은 계속됩니다.';}
}
const localHands=new WeakMap(), replayViews=new WeakMap(), replayStatusViews=new WeakMap(), publicHandCounts=new WeakMap();
const replayHeroes=new WeakMap();
function rememberHand(board,hand){
  replayHeroes.set(board,heroSnapshot(S.players));
  localHands.set(board,hand);
  captureStatusViews(S,board,replayStatusViews);
  captureReplayCoinScopes(S,board);
  publicHandCounts.set(board,S.players[1].hand.filter(Boolean).length);
  for(const c of hand)if(c)replayViews.set(c,attributeView(localHandUnitDisplay(S,c),S,c));
}
function cardView(ref,c,u){
  if(ref.zone!=='hand'||ref.p!==0)return unitDisplay(u,S);
  return replayViews.has(c)?replayViews.get(c):attributeView(localHandUnitDisplay(S,c),S,c);
}
function recordedAct(a,replay){
  const before=S.log.length,side=actor(S);
  try{
    const initial=replay&&structuredClone(S.players[0].hand);
    const events=act(S,a,{captureReplay:replay,onLocalHand:rememberHand});
    if(replay)localHands.set(events,initial);
    archiveCall(()=>archive.record(S,side,a,before));
    return events;
  }catch(e){archiveCall(()=>archive.record(S,side,a,before,e?.message||'action error'));throw e;}
}
function error(err) {
  archiveCall(()=>archive.finish('error',S));
  failed = true; busy = false; available = [];
  closeCardZoom(); closeShadowPicker(); closeEnchantPicker(); stopReplay(); hideReplay(); replaying=false;
  console.error('대전 처리 오류', err);
  $('error').textContent = '대전을 계속할 수 없습니다. 새 대전을 시작해 주세요.';
  $('error').hidden = false;
  if (S) render();
}
async function load() {
  try {
    const [cards, effects, ab, ds, notes, textMap, words] = await Promise.all([
      ...['cards','effects','abilities','decks'].map(async n => {
        const r = await fetch(dataUrl(n)); if (!r.ok) throw Error(n + ': HTTP ' + r.status); return r.json();
      }),
      fetch(new URL('./card_notes.json?v=20270101-notes11',import.meta.url)).then(r=>{if(!r.ok)throw Error('부가설명: HTTP '+r.status);return r.json();}),
      fetch(new URL('./card_effect_text.json?v=20261230-cardview93',import.meta.url)).then(r=>{if(!r.ok)throw Error('효과 설명: HTTP '+r.status);return r.json();}).catch(()=>({})),
      fetch(new URL('./card_words.json?v=20270102-verified',import.meta.url)).then(r=>{if(!r.ok)throw Error('카드 문구: HTTP '+r.status);return r.json();}).catch(()=>({}))
    ]);
    baseCards = cards; baseEffects = effects; abilities = ab; cardNotes=notes; cardEffectText=textMap; cardWords=words;
    decks = selectTestDecks(ds,cards);
    if (!decks.length) throw Error('사용 가능한 시험 덱이 없습니다.');
    for (const id of ['deck','opponent']) {
      for (const d of decks) { const o = mk('option', '', d.no + ' · [' + d.rule + '] ' + d.name); o.value = d.no; $(id).append(o); }
      $(id).disabled = false;
    }
    $('opponent').selectedIndex = Math.min(3, decks.length-1);
    attachWorkshop({decks,cards,textMap,effects,gradeOf,skillNames:id=>publicSkillNames({cards,effects,turn:0},{kind:'U',card:{id}}),noteLines:c=>cardNoteLines(cards[c.id],notes[c.id]),coinFormulas:unitCoinFormulas,effectLabel:cardEffectLabel,cardWords});
    attachLobbyDeckPicker({decks,cards,asset,cardArtId});if($('lobby-records')?.open)showMatchHistory();
    void optionalSprites().then(m=>m?.warmSprites()).catch(()=>{});
    $('start').disabled = false; $('load-status').textContent = decks.length + '종의 시험 덱 · 천포 ' + decks.filter(d=>d.rule==='천포').length + ' · 노말 ' + decks.filter(d=>d.rule==='노말').length;
  } catch (e) { $('load-status').textContent = '불러오기 실패. 새로고침 후 다시 시도하세요.'; error(e); }
}
function start() {
  try {
    gameId++; failed = busy = false; $('error').hidden = true;
    myDeck = decks.find(d => String(d.no) === $('deck').value); enemyDeck = decks.find(d => String(d.no) === $('opponent').value);
    for (const d of [myDeck,enemyDeck]) if (!d || (String(d.no).startsWith('local-') && !validDeck(d,baseCards))) throw Error('덱 편성을 확인하세요.');
    level = $('difficulty').value;
    const expand = d => d.cards.flatMap(([id,n]) => Array(n).fill(id));
    const deckIds=[expand(myDeck),expand(enemyDeck)],seed=crypto.getRandomValues(new Uint32Array(1))[0]||1;
    S = newGame({cards:structuredClone(baseCards), effects:structuredClone(baseEffects), abilities:structuredClone(abilities),
      decks:deckIds,options:{frontInsert:true},seed});
    archiveCall(()=>archive.begin({seed,decks:deckIds,deckNumbers:[myDeck.no,enemyDeck.no],
      level,options:{frontInsert:true},engineRevision:'20261229-control86',engineSourceCommit:'c7d97342bffe5d17d2b6425090057a7361fad3dc'},S));
    $('setup').hidden = true; $('battle').hidden = false;
    render(); window.battleMedia?.start(); runAI(gameId);
  } catch (e) { error(e); }
}
let uxGame=-1,uxTurn=null,uxLogSelection=null;
const same = (a,b) => ['t','h','slot','k','to'].every(k => a[k] === b[k]);
async function humanAction(a) {
  if (!S || failed || busy || S.phase === 'over' || actor(S) !== 0) return;
  try {
    if (!appActions(S).some(b => same(a,b))) return;
    if ($('detail').open) $('detail').close();
    const shadowKey=a.t==='shadow'?S.players[0].field[a.slot]?.card.k:null;
    closeShadowPicker();closeEnchantPicker();
    closeBoardPanel();swapSource=null;
    const enchantDest=a.t==='enchant'?enchantDestination(S,0,S.players[0].hand[a.h]):null;
    const id=gameId, events=recordedAct(a,replayEnabled&&a.t==='ready'&&S.phase==='def');
    const played=hasReplay(events);
    if (played) { busy=true; await playReplay(events,id); }
    if(id!==gameId)return; window.battleMedia?.action(events,S.cards,played);busy=false; const motion=render({events,a,side:0,played,enchantDest}); if(shadowKey!=null)animateShadowActivation(events,shadowKey);if(motion&&S.phase!=='over'&&actor(S)===1)await new Promise(resolve=>setTimeout(resolve,motion));if(id===gameId)runAI(id);
  } catch(e) { error(e); }
}
async function runAI(id) {
  if (!S || S.phase === 'over' || actor(S) !== 1 || failed || busy) return;
  busy = true; render();
  try {
    for (let i=0; id===gameId && S.phase!=='over' && actor(S)===1; i++) {
      await new Promise(resolve => setTimeout(resolve, 20));
      if (id !== gameId) return;
      const a = appAIAction(S, i>=40 ? {t:'ready'} : chooseAction(S,{level}));
      if (!a) throw Error('AI 행동 없음');
      const events=recordedAct(a,replayEnabled&&a.t==='ready'&&S.phase==='def');
      const played=hasReplay(events);if(played) await playReplay(events,id);
      if(id!==gameId)return; window.battleMedia?.action(events,S.cards,played);const motion=render({events,a,side:1,played});
      if(motion)await new Promise(resolve=>setTimeout(resolve,motion));
      // 방어 준비 직후 다음 턴 공격 준비도 같은 컴퓨터에 이어질 수 있다.
      if (a.t==='ready') i=-1;
    }
    if (id!==gameId) return;
    busy=false; render();
  } catch(e) { if (id===gameId) error(e); }
}
function label(a, selected) {
  const P=S.players[0];
  switch(a.t) {
    case 'ready': return '준비 완료';
    case 'shuffle': return '셔플';
    case 'terrain': return '지형 배치';
    case 'summon':
    case 'magic': return '올리기';
    case 'item': return (a.slot+1) + '번 ' + name(P.field[a.slot].card.id) + ' 장착';
    case 'enchant': return '인챈트 배치';
    case 'burn':
    case 'burnField':
    case 'burnTerrain': return '소각';
    case 'swap': { const from=a.slot??a.h; return ((selected===from?a.to:from)+1)+(a.slot!=null?'번 필드와 교환':'번 핸드와 교환'); }
    case 'shadow': return shadowsOf(S,P.field[a.slot])[a.k]?.n || '섀도우 사용';
    case 'hero': return '히어로 발동';
    default: return a.t;
  }
}
function actionButton(a, selected) {
  const b=btn(label(a,selected),()=>humanAction(a),a.t==='ready'?'primary':'');
  b.dataset.action=a.t;
  if(a.h!=null)b.dataset.hand=a.h;
  if(a.slot!=null)b.dataset.slot=a.slot;
  if(a.k!=null)b.dataset.ability=a.k;
  return b;
}
function actionsFor(ref) {
  if (ref.p !== 0) return [];
  if(ref.zone==='hand')return available.filter(a => a.h===ref.i || a.t==='swap'&&a.h!=null&&a.to===ref.i);
  if(ref.zone==='back')return available.filter(a=>a.t==='burnTerrain'&&a.slot===ref.i);
  if(ref.zone==='field')return available.filter(a => ((a.t==='shadow'||a.t==='burnField')&&a.slot===ref.i)||(a.t==='swap'&&a.slot!=null&&(a.slot===ref.i||a.to===ref.i)));
  return [];
}
function visibleEnchant(e) { return !!e && (e.owner === 0 || e.open === true); }
function enchantAt(ref) { return S.players[ref.p].ench[ref.i]?.[ref.j]; }
function cardAt(ref) {
  const P=S.players[ref.p];
  if(ref.zone==='hand')return ref.p===0?P.hand[ref.i]:null;
  if(ref.zone==='back')return P.back[ref.i];
  if(ref.zone==='enchant'){const e=enchantAt(ref);return visibleEnchant(e)?e.card:null;}
  if(ref.zone==='field') {
    const u=P.field[ref.i]; return u && (ref.p===0||u.kind==='U'||u.publicResult===true)?u.card:null;
  }
  if(ref.zone==='item')return P.field[ref.i]?.item;
  return null;
}
function tapCard(ref) {
  if(swapSource!=null){
    const a=dropAction(available,{p:0,zone:'field',i:swapSource},ref);
    swapSource=null;
    if(a){humanAction(a);return;}
    render();
  }
  openDetail(ref);
}
function selectSwap(ref) {
  swapSource=ref.i;
  $('detail').close();
  render();
}
// Cover the printed unit stat column, preserving the source image and its ratio.
export function valueOverlay(view) {
  const values=mk('span','unit-values');
  values.dataset.digits=String(Math.max(...view.stats.map(v=>((v.symbol||'')+v.value).length)));
  for(const v of view.stats){
    const display=(v.symbol||'')+v.value;
    const cell=mk('span','unit-value '+v.tone);
    cell.dataset.stat=v.key;cell.dataset.uxStat=v.key;cell.dataset.uxValue=String(v.value);cell.dataset.digits=String(display.length);
    // Reserve the same symbol column for every row, even when there is no symbol.
    // An ordinary negative value uses the otherwise empty symbol column for its sign.
    // Its magnitude then has the same type size and alignment as a positive value.
    const separateMinus=!v.symbol&&v.value<0;
    const symbol=mk('span','unit-symbol',separateMinus?'-':v.symbol||'');
    if(separateMinus)symbol.dataset.sign='minus';
    const number=mk('span','unit-number',separateMinus?Math.abs(v.value):v.value);
    number.dataset.digits=String(String(separateMinus?Math.abs(v.value):v.value).length);
    symbol.setAttribute('aria-hidden','true');number.setAttribute('aria-hidden','true');
    put(cell,symbol,number);
    cell.setAttribute('aria-label',v.key.toUpperCase()+' '+(v.symbol||'')+v.value+(v.delta?' ('+(v.delta>0?'+':'')+v.delta+')':''));
    put(values,cell);
  }
  return values;
}
export function skillOverlay(view,printed=null){
  if(!view.skills)return null;
  const panel=mk('span','unit-skills');
  for(const [side,label,skill] of [['attack','공',view.skills.attack],['defense','방',view.skills.defense]]){
    if(!skill||skill===printed?.[side])continue;
    // The status strip already explains a sealed skill.
    if(skill==='봉쇄'&&view.statuses?.some(s=>['망각','봉인','기술 봉쇄'].includes(s.name)))continue;
    const row=mk('span','unit-skill '+side);
    row.dataset.skill=side;
    row.setAttribute('title',(side==='attack'?'공격':'방어')+' 기술: '+skill);
    row.setAttribute('aria-label',(side==='attack'?'공격':'방어')+' 기술: '+skill);
    const name=mk('span','unit-skill-name');
    fitSkillLabel(name,skill,6.6,70,false);
    put(row,mk('span','unit-skill-role',label),name);put(panel,row);
  }
  return panel.childElementCount?panel:null;
}
export function soulColumn({colors=[],ncs=0,up=0,total=ncs+up,cover=0}){
  const col=mk('span','live-souls');
  const labels=colors.map(([k,n])=>k+' '+n);
  if(ncs)labels.push('NCS '+ncs);
  if(up)labels.push('무소울 '+up);
  col.setAttribute('aria-label',['총 '+total,...labels].join(' · '));
  const count=colors.reduce((s,[,n])=>s+n,ncs+up);
  const compressed=count>10;
  const add=(key,n,cls,text)=>{
    for(let i=0;i<(compressed?Math.min(n,1):n);i++){
      const orb=mk('span',cls,text);orb.dataset.soul=key;put(col,orb);
      if(compressed)put(col,mk('b','orb-count',n));
    }
  };
  for(const [k,n] of colors)add(k,n,'color-orb','');
  add('NCS',ncs,'ncs-orb','N');add('무',up,'up-orb','');
  if(!count||count!==total||compressed)put(col,mk('b','orb-total',total));
  col.dataset.total=String(total);
  col.setAttribute('style','--cover:'+Math.min(10,Math.max(1,cover,count))+';--rows:'+Math.max(9,col.childElementCount));
  return col;
}
function attachSouls(frame,art,id,marks){
  const column=soulColumn(marks);
  put(frame,column);
  blendSouls(art,column,S.cards[cardArtId(S.cards,id)]||S.cards[id]);
}
function costFace(c,cls,marks=liveSoulMarks(S,c),note=''){
  const changed=changedAttribute(c.atOv,S.cards[c.id]?.at||'없음');
  if(!marks&&!note&&!changed)return img(c.id,cls);
  const frame=mk('span','card-face hand-face '+cls+'-frame');
  const art=img(c.id,cls);art.loading='eager';
  put(frame,art,mk('span','art-fallback',name(c.id)));
  if(changed)decorateAttributeFrame(frame,art,c.id,changed,nativeFrameGeometry);
  if(marks)attachSouls(frame,art,c.id,marks);
  if(note)put(frame,mk('span','unit-changes',note));
  return frame;
}
// Keep the same slow on/off phase when cards are re-rendered during combat.
function markStatusExpiry(mark,states){
  const last=states.some(s=>s.left===1);
  mark.dataset.last=String(last);
  if(last){
    const now=globalThis.document?.timeline?.currentTime??globalThis.performance?.now?.()??0;
    mark.style?.setProperty('--status-blink-delay',-(now%1400)+'ms');
  }
}
function overlayFace(c,view,cls='art') {
  const frame=mk('span','card-face'+(cls==='detail-image'?' detail-face':cls==='replay-art'?' replay-face':''));
  const art=img(view.artId||c.id,cls);
  if(cls==='detail-image')art.loading='eager';
  put(frame,art,mk('span','art-fallback',name(c.id)));
  const changed=changedAttribute(view.attribute,S.cards[view.artId||c.id]?.at||'없음');
  if(changed)decorateAttributeFrame(frame,art,view.artId||c.id,changed,nativeFrameGeometry);
  put(frame,valueOverlay(view));
  if(view.souls)attachSouls(frame,art,view.artId||c.id,view.souls);
  const printedId=view.artId||cardArtId(S.cards,c.id)||c.id;
  const printedSkills=view.skills&&S.cards[printedId]?.t==='U'
    ?publicSkillNames(S,{kind:'U',card:{id:printedId}}):null;
  const skills=skillOverlay(view,printedSkills);if(skills)put(frame,skills);
  if(view.changes?.length)put(frame,mk('span','unit-changes',view.changes.join(' · ')));
  const badges=mk('span','unit-badges');
  if(view.kills!=null){
    const kill=mk('span','unit-kill-marker');
    kill.dataset.zero=String(view.kills===0);
    put(kill,mk('span','kill-word','킬 '),mk('span','kill-count',view.kills));
    kill.setAttribute('aria-label','킬 수 '+view.kills);
    kill.setAttribute('title','이 유닛의 킬 수 '+view.kills);put(frame,kill);
  }
  for(const [i,state] of (view.statuses||[]).entries()){
    const b=mk('span','unit-badge state');
    const label=state.name+(state.left!=null?' · 남은 '+state.left+'턴':'');
    b.dataset.stateIndex=String(i);markStatusExpiry(b,[state]);
    b.setAttribute('title',label);b.setAttribute('aria-label',label);
    const icon=statusArt(state.name);
    if(icon){b.dataset.icon='true';put(b,icon);}
    put(b,mk('span','state-name',state.name));
    if(state.left!=null)put(b,mk('span','state-turns',state.left));
    put(badges,b);
  }
  if(badges.childElementCount){
    const all=view.statuses||[];
    if(all.length>2&&(cls==='art'||cls==='replay-art')){
      // Keep the miniature card legible; the inspector lists every state.
      const more=mk('span','unit-badge state-more','외 '+(all.length-1)+'개');
      more.dataset.stateIndex='-1';markStatusExpiry(more,all.slice(1));
      badges.replaceChildren(...Array.from(badges.children).slice(0,1),more);
    }
    frame.dataset.stateCount=String(all.length);put(frame,badges);
  }
  return frame;
}
// Presentation only: use the existing public snapshot/live display and DB text.
const cardTypes={U:'유닛',M:'마법',L:'지형',I:'아이템',E:'인챈트'};
const frameIndex={불:1,물:2,숲:3,금속:4,대지:5,빛:6,암흑:0};
function statusArt(name){
  const found=statusIconOf(name);if(!found)return null;
  const [atlas,row,col]=found;
  const icon=mk('span','status-art');
  icon.dataset.atlas=atlas;icon.dataset.row=String(row);icon.dataset.col=String(col);
  icon.setAttribute('aria-hidden','true');
  icon.style?.setProperty('--status-x',`${col/5*100}%`);
  icon.style?.setProperty('--status-y',`${row/(atlas==='100'?120:99)*100}%`);
  return icon;
}

const frameToneCache=new Map();
// Neutral cards may use gold, magenta, or teal frames independent of gameplay
// rarity/attribute. Match their own printed title/divider hue, not their card ID.
function applyFramePalette(face,idx){
  face.style?.setProperty('--frame-position',(idx/9*100)+'%');
  face.dataset.frameTone=String(idx);
}
function sourceFrameTone(face,picture,id,fallback,old){
  const apply=idx=>applyFramePalette(face,idx);
  if(frameToneCache.has(id)){apply(frameToneCache.get(id));return;}
  const sample=()=>{
    if(!picture.naturalWidth)return;
    try{
      const canvas=document.createElement('canvas');canvas.width=285;canvas.height=405;
      const ctx=canvas.getContext('2d',{willReadFrequently:true});if(!ctx)return;
      ctx.drawImage(picture,0,0,285,405);
      const hist=Array(16).fill(0);
      for(const [x,y,w,h] of [[56,8,189,25],[35,263,205,21]]){
        const data=ctx.getImageData(x,y,w,h).data;
        for(let i=0;i<data.length;i+=16){
          const r=data[i],g=data[i+1],b=data[i+2],max=Math.max(r,g,b),min=Math.min(r,g,b),delta=max-min;
          if(max<45||delta/max<.24)continue;
          let hue=max===r?(g-b)/delta:max===g?2+(b-r)/delta:4+(r-g)/delta;
          hue=(hue+6)%6;
          hist[Math.min(15,Math.floor(hue/6*16))]+=(delta/max)**2*(max/255)**.6;
        }
      }
      const total=hist.reduce((a,b)=>a+b,0),peak=hist.indexOf(Math.max(...hist));
      let idx=fallback;
      if(total>5){
        if(peak===13||peak===14)idx=8;
        else if(peak>=5&&peak<=8)idx=9;
        else if(peak===2||peak===1&&old)idx=7;
        else if(peak===2||peak===3)idx=6;
        else if(peak===9||peak===10)idx=2;
      }
      if(frameToneCache.size>=512)frameToneCache.delete(frameToneCache.keys().next().value);
      frameToneCache.set(id,idx);apply(idx);
    }catch{/* Fall back to the frame palette, never prevent the card from rendering. */}
  };
  if(picture.complete)sample();else picture.addEventListener?.('load',sample,{once:true});
}
// The printed frame is the authority for geometry and ink, not gameplay colour.
// Rescale once to the source atlas coordinate system; no card-ID exceptions.
const nativeFrameCache=new Map();
function nativeFrameGeometry(pixels){
  const w=285;
  const edge=(lo,hi)=>{
    let best=0;
    for(let x=lo;x<=hi;x++){
      let sum=0;
      for(let y=62;y<248;y+=2){
        const i=(y*w+x)*4;
        for(let k=0;k<3;k++)sum+=Math.abs(pixels[i+k]-pixels[i+4+k]);
      }
      best=Math.max(best,sum);
    }
    return best;
  };
  return edge(31,37)>edge(15,20)*1.08?'classic':'modern';
}
function nativeFrameInk(pixels,box,classic,type){
  const lum=(r,g,b)=>.2126*r+.7152*g+.0722*b;
  const values=[];
  // Right side of the actual title band: most pixels are its printed texture.
  for(let y=box.y+2;y<box.y+box.h-2;y+=2)
    for(let x=box.x+Math.floor(box.w*.55);x<box.x+box.w-2;x+=3){
      const i=(y*285+x)*4;values.push(lum(pixels[i],pixels[i+1],pixels[i+2]));
    }
  values.sort((a,b)=>a-b);
  return (classic||type==='I')&&values[Math.floor(values.length/2)]>127?'dark':'light';
}
function nativeTitleBox(geometry,type){
  return geometry==='classic'?{x:38,y:3,w:223,h:25}:
    {x:72,y:5,w:type==='U'?151:193,h:33};
}
function nativeFramePresentation(face,picture,heading,artId,title,printedName,type,changed=null){
  const cacheKey=artId+'|'+type+'|'+(title===printedName?'printed':'custom')+(changed?'|'+changed:'');
  const apply=info=>{
    face.dataset.nativeFrame=info.geometry;face.dataset.ink=info.ink;
    if(info.geometry==='classic')face.dataset.frame='old';else delete face.dataset.frame;
    for(const [k,v] of Object.entries(info.vars))face.style?.setProperty(k,v);
    face.dataset.nativeTitle=info.printed?'true':'custom';
    // Dynamic names still use the actual same-size native strip and fitted text.
    if(!info.printed)fitText(heading,1.5,info.geometry==='classic'?(type==='I'?8.2:7.5):9,title,info.box.w/285*100-3);
  };
  if(nativeFrameCache.has(cacheKey)){apply(nativeFrameCache.get(cacheKey));return;}
  const sample=()=>{
    if(!picture.naturalWidth||typeof document==='undefined')return;
    try{
      const src=document.createElement('canvas');src.width=285;src.height=405;
      const ctx=src.getContext('2d',{willReadFrequently:true});if(!ctx)return;
      ctx.drawImage(picture,0,0,285,405);
      const all=ctx.getImageData(0,0,285,405).data;
      const geometry=nativeFrameGeometry(all),classic=geometry==='classic';
      if(changed){const tinted=ctx.getImageData(0,0,285,405);tintAttributePixels(tinted.data,changed,classic);ctx.putImageData(tinted,0,0);}
      const box=nativeTitleBox(geometry,type),ink=nativeFrameInk(all,box,classic,type);
      // Items often have very thin or near-background printed glyphs. Refit
      // the actual DB name on their own native strip instead of hiding it.
      const printed=type!=='I'&&!!printedName&&title===printedName;
      const label=document.createElement('canvas');label.width=box.w;label.height=box.h;
      const out=label.getContext('2d',{willReadFrequently:true});if(!out)return;
      if(printed){
        // Very short names can use a little more of the printed title band.
        // Crop to the original band; rank and artwork are never in the crop.
        const scale=Array.from(title).length<=5?1.1:1;
        out.drawImage(src,box.x,box.y,box.w,box.h,0,-(box.h*(scale-1))/2,box.w*scale,box.h*scale);
        // Strengthen the ORIGINAL glyphs by a fraction of a pixel using their
        // own light/dark ink. Use local extrema only at a real contrast edge,
        // so the printed texture, ornament and title position remain intact.
        const image=out.getImageData(0,0,box.w,box.h);
        strengthenTitleInk(image.data,box.w,box.h,ink);
        out.putImageData(image,0,0);
      }else{
        // Changed/generated names cannot reuse the baked title. Sample the
        // real printed strip above the glyphs instead of a foreign atlas.
        if(type==='I')out.drawImage(src,box.x+box.w-15,box.y+2,10,box.h-4,0,0,box.w,box.h);
        else out.drawImage(src,box.x,box.y,box.w,Math.min(5,box.h),0,0,box.w,box.h);
      }
      const vars={
        '--native-name':"url("+label.toDataURL()+")",
        '--name-left':box.x/285*100+'%',
        '--name-right':(285-box.x-box.w)/285*100+'%',
        '--name-top':box.y/405*100+'%',
        '--name-height':box.h/405*100+'%'
      };
      if(type==='U'){
        // Extract just the native race/affiliation strip from the already tinted
        // source. Keep center grade emblem and all surrounding pixels unchanged.
        const patch=ctx.getImageData(0,0,285,405);
        const original=new Uint8ClampedArray(patch.data);
        if(strengthenUnitIdentity(patch.data,geometry,S?.cards?.[artId])){
          const band=document.createElement('canvas');
          const y=classic?259:255,h=classic?14:12;
          band.width=285;band.height=h;
          const bc=band.getContext('2d');
          if(bc){
            // Transparent unchanged pixels keep every surrounding overlay intact.
            for(let i=y*285*4;i<(y+h)*285*4;i+=4){
              if(patch.data[i]===original[i]&&patch.data[i+1]===original[i+1]&&patch.data[i+2]===original[i+2])patch.data[i+3]=0;
            }
            bc.putImageData(patch,0,-y,0,y,285,h);
            vars['--native-identity']='url('+band.toDataURL()+')';
            vars['--identity-top']=y/405*100+'%';
            vars['--identity-height']=h/405*100+'%';
          }
        }
      }
      const info={geometry,ink,printed,box,vars};
      if(nativeFrameCache.size>=512)nativeFrameCache.delete(nativeFrameCache.keys().next().value);
      nativeFrameCache.set(cacheKey,info);apply(info);
    }catch{/* Source image remains visible; fitted accessible title is fallback. */}
  };
  if(picture.complete)sample();else picture.addEventListener?.('load',sample,{once:true});
}
function landCostLabel(d){
  const cost=d.cost;
  if(!cost?.t&&!Object.values(cost?.a||{}).some(Boolean))return '';
  const entries=Object.entries(cost.a||{}).filter(([,n])=>n>0);
  const neutral=Math.max(0,(cost.t||0)-entries.reduce((s,[,n])=>s+n,0));
  const parts=entries.map(([a,n])=>a+'소울 '+n);
  if(neutral)parts.push('무소울 '+neutral);
  return parts.join(' · ')+' 필요';
}

// Relative font fitting keeps the approved DB panel dimensions. The conservative
// first paint is followed by actual DOM measurement; no text is removed.
function textWidthUnits(ch){return /[\x00-\x7f]/.test(ch)?(/\s/.test(ch)?.35:.6):1;}
function effectFontSize(content){
  const text=String(content||'');
  const fits=size=>{
    let lines=1,used=0;
    for(const ch of text){
      if(ch==='\n'){lines++;used=0;continue;}
      const width=textWidthUnits(ch)*size;
      if(used+width>71.5){lines++;used=0;}
      used+=width;
    }
    return lines*size*1.08<=40.5;
  };
  for(let n=64;n>=20;n--)if(fits(n/10))return n/10;
  return 2;
}
function measureFit(node,property,min,max,multiline){
  if(typeof requestAnimationFrame!=='function'||!node.style)return;
  requestAnimationFrame(()=>{
    if(!node.isConnected||!node.clientWidth||!node.clientHeight)return;
    const set=size=>node.style.setProperty(property,size.toFixed(2)+'cqw');
    const fits=()=>node.scrollWidth<=node.clientWidth+1&&(!multiline||node.scrollHeight<=node.clientHeight+1);
    set(max);if(fits())return;
    let lo=min,hi=max;
    for(let i=0;i<8;i++){const mid=(lo+hi)/2;set(mid);if(fits())lo=mid;else hi=mid;}
    set(lo);
    // Never apply an ellipsis. Very long DB text must still be inspectable in detail.
    if(multiline&&!fits()){
      for(let size=lo-.1;size>=1.5;size-=.1){set(size);if(fits())break;}
    }
  });
}
function fitText(node,min,max,content,width=65){
  const length=Array.from(content).reduce((n,c)=>n+textWidthUnits(c),0);
  node.style?.setProperty('--fit',Math.max(min,Math.min(max,width/Math.max(1,length)))+'cqw');
  measureFit(node,'--fit',min,max,false);
}
// Measure an unwrapped child, not the clipped/centred container itself.
// This stays accurate even while replay cards are visually transformed.
function fitSkillLabel(node,content,max=9.1,width=70,limitHeight=true){
  const ink=mk('span','skill-label-ink',content);put(node,ink);
  node.title=content;node.setAttribute('aria-label',content);
  const length=Array.from(content).reduce((n,c)=>n+textWidthUnits(c),0);
  const set=size=>node.style?.setProperty('--skill-fit',size.toFixed(2)+'cqw');
  set(Math.min(max,width/Math.max(1,length)));
  if(typeof requestAnimationFrame!=='function')return;
  requestAnimationFrame(()=>{
    if(!node.isConnected||!node.clientWidth||!node.clientHeight)return;
    const style=getComputedStyle(node),px=s=>parseFloat(s)||0;
    const roomX=node.clientWidth-px(style.paddingLeft)-px(style.paddingRight)-1;
    const roomY=node.clientHeight-px(style.paddingTop)-px(style.paddingBottom);
    const fits=()=>ink.scrollWidth<=roomX&&(!limitHeight||ink.scrollHeight<=roomY);
    set(max);if(fits())return;
    let lo=0.5,hi=max;
    for(let n=0;n<10;n++){const mid=(lo+hi)/2;set(mid);if(fits())lo=mid;else hi=mid;}
    set(Math.floor(lo*100)/100);
  });
}
function effectFaceText(content){
  const effect=mk('span','frame-effect',content);
  effect.title=content;effect.setAttribute('aria-label',content);
  effect.style?.setProperty('--effect-fit',effectFontSize(content)+'cqw');
  measureFit(effect,'--effect-fit',2,6.4,true);
  return effect;
}
function itemEffectFace(raw){
  const {stats,extra}=itemEffectParts(raw);
  const effect=mk('span','frame-effect frame-item-effect');
  if(!raw)effect.dataset.noDbEffect='true';
  effect.title=cardEffectLabel('I',raw)||'효과는 상세 보기';effect.setAttribute('aria-label',effect.title);
  if(stats){
    const row=mk('span','frame-item-stats',stats);fitText(row,3,8.8,stats,66);put(effect,row);
  }else effect.dataset.noStats='true';
  if(extra||!stats){
    const more=mk('span','frame-item-extra',extra||'효과는 상세 보기');
    more.style?.setProperty('--effect-fit',effectFontSize(extra)+'cqw');
    measureFit(more,'--effect-fit',2,6.4,true);put(effect,more);
  }else put(effect,mk('span','frame-item-extra'));
  return effect;
}
function statParts(v,printed){
  if(v){
    const value=String(v.value),symbol=String(v.symbol||'');
    return {symbol:symbol|| (value.startsWith('-')?'−':''),number:!symbol&&value.startsWith('-')?value.slice(1):value,tone:v.tone||'same',label:symbol+value};
  }
  const raw=String(printed||'—').trim();
  const match=raw.match(/^([★▲▼+−-])?\s*(.*)$/);
  return {symbol:(match?.[1]||'').replace('-','−'),number:match?.[2]||raw,tone:'same',label:raw};
}
function statRows(d,view){
  const stats=mk('span','frame-stats'),printed=String(d.st||'').split('/').map(v=>v.trim());
  const rows=['ap','dp','hp'].map((key,i)=>({key,...statParts(view?.stats?.find(x=>x.key===key),printed[i])}));
  const marked=rows.some(row=>row.symbol);
  stats.dataset.marked=String(marked);
  const digits=Math.max(1,...rows.map(row=>Array.from(row.number).length));
  const width=marked?7.8:13.3;
  stats.style?.setProperty('--stat-fit',Math.min(8.8,width/(digits*.62))+'cqw');
  for(const row of rows){
    const cell=mk('b','frame-stat');cell.dataset.tone=row.tone;cell.dataset.uxStat=row.key;
    const live=view?.stats?.find(x=>x.key===row.key);if(Number.isFinite(live?.value))cell.dataset.uxValue=String(live.value);
    cell.setAttribute('aria-label',row.key.toUpperCase()+' '+row.label);
    const symbol=mk('span','frame-stat-symbol',row.symbol),value=mk('span','frame-stat-number',row.number);
    if(!live?.symbol&&Number.isFinite(live?.value)&&live.value<0)symbol.dataset.sign='minus';
    symbol.setAttribute('aria-hidden','true');value.setAttribute('aria-hidden','true');
    put(cell,symbol,value);put(stats,cell);
  }
  return stats;
}
function coinRows(d,view){
  const formulas=unitCoinFormulas(d,view);
  const rows=mk('span','frame-coins');
  for(const [label,key] of [['공','ap'],['방','dp'],['체','hp']]){
    const raw=(formulas[key]||'').trim();
    const blank=!raw||raw==='0'||raw==='없음'||raw==='코인 없음';
    const row=mk('span','frame-coin-row');
    const sign=!blank&&/^[+−x×=*-]/.test(raw)?raw[0].replace('-','−').replace('x','×').replace('*','×'):'';
    const value=blank?'':raw.slice(sign?1:0).replace(/^1C/,'C');
    put(row,mk('b','frame-coin-label',label),mk('b','frame-coin-sign',sign),mk('b','frame-coin-value',value));
    put(rows,row);
  }
  return rows;
}
function simpleFace(c,view,marks,note='',replay=false){
  const d=S.cards[c.id];if(!d)return mk('span','simple-face',name(c.id));
  const face=mk('span','simple-face framed-face card-face');face.dataset.type=d.t;
  const actual=view?.attribute||c.atOv||d.at||'없음';
  const changed=changedAttribute(actual,S.cards[view?.artId||c.id]?.at||'없음');
  face.dataset.attr=actual;
  const old=d.t==='U'&&!d.rk;
  if(old)face.dataset.frame='old';
  const idx=changed?attributePalette[changed].index:frameIndex[d.at]??(d.t==='L'?9:d.rk?8:7);
  applyFramePalette(face,idx);
  const picture=img(view?.artId||c.id,'frame-picture');picture.loading='eager';
  put(face,picture,mk('span','frame-fallback',cardTypes[d.t]||'카드'));
  if(changed)decorateAttributeFrame(face,picture,view?.artId||c.id,changed,nativeFrameGeometry);
  else if(!Object.hasOwn(frameIndex,d.at))sourceFrameTone(face,picture,view?.artId||c.id,idx,old);
  const title=c.nameOv||d.n;
  const heading=mk('span','frame-name',title);fitText(heading,1.5,9,title,63);
  heading.title=title;put(face,heading);
  const id=view?.artId||c.id,artId=typeof cardArtId==='function'?cardArtId(S.cards,id):id;
  const printed=S.cards[artId]?.n;
  if(d.t==='U'){nativeFramePresentation(face,picture,heading,artId||id,title,printed,d.t,changed);
  }
  else renderNativeNonUnit(face,picture,d.t,artId||id,asset,info=>{
    fitText(heading,1.5,info.geometry==='classic'?7.0:7.5,title,info.geometry==='classic'?77:63);
    for(const el of face.querySelectorAll?.('.frame-effect:not(.frame-item-effect), .frame-item-extra, .frame-terrain')||[])
      measureFit(el,el.classList.contains('frame-terrain')?'--terrain-fit':'--effect-fit',2,el.classList.contains('frame-terrain')?6.5:6.4,true);
  });
  if(marks)attachSouls(face,picture,view?.artId||c.id,marks);
  if(d.t==='U'){
    const panel=mk('span','frame-lower');put(face,mk('span','frame-identity-band'),panel);
    const identity=S.cards[artId]||d;
    for(const kind of ['race','aff']){
      const value=identity[kind];if(!value||value==='없음')continue;
      const label=mk('span','frame-identity-label frame-identity-'+kind,value);
      label.title=value;put(face,label);
    }
    renderNativeUnitSurface(face,picture,artId||id,asset,changed?idx:null);
    const skills=view?.skills||publicSkillNames(S,{kind:'U',card:{id:c.id}});
    const skillText=(skills?.attack||'일반공격')+' / '+(skills?.defense||'일반방어');
    const skill=mk('span','frame-skill');
    fitSkillLabel(skill,skillText,7.6,65);put(face,skill,coinRows(d,view));
    put(face,mk('span','frame-stat-bg'));
    put(face,statRows(d,view));
    // Only positive kills are displayed, using the live/replay engine value.
    const kills=view?.kills??0;
    if(kills>0){
      const kill=mk('b','frame-kill','K'+kills);
      kill.title='킬 수 '+kills;kill.setAttribute('aria-label',kill.title);put(face,kill);
    }
    if(view?.statuses?.length){
      const all=view.statuses, rack=mk('span','frame-states');
      rack.dataset.count=String(Math.min(5,all.length));
      for(const [i,st] of all.slice(0,5).entries()){
        const label=st.name+(st.left!=null?' · 남은 '+st.left+'턴':'');
        const more=all.length>5&&i===4;
        const icon=more?null:statusArt(st.name);
        const mark=mk('span','frame-state',more?'+'+(all.length-4):icon?undefined:Array.from(st.name).slice(0,2).join(''));
        mark.dataset.stateIndex=String(more?-1:i);markStatusExpiry(mark,more?all.slice(4):[st]);
        mark.title=more?'상태 '+(all.length-4)+'개 더 보기':label;
        mark.setAttribute('aria-label',mark.title);
        if(icon){mark.dataset.icon='true';put(mark,icon);}
        if(st.left!=null&&!more)put(mark,mk('small','frame-state-turn',st.left));
        put(rack,mark);
      }
      put(face,rack);
    }
  }else if(d.t==='L'){
    const production=replay?(c.production||d.prod):terrainProduction(S,c);
    if(production){
      const label='생산 '+productionText(production),cost=landCostLabel(d);
      const lp=d.lp==null?'':d.lp>0?'LP '+d.lp+' 소모':'LP 소모 없음';
      const lines=[label,cost,lp].filter(Boolean),summary=mk('span','frame-terrain',lines.join('\n'));
      summary.title=lines.join(' · ');summary.setAttribute('aria-label',summary.title);
      summary.style?.setProperty('--terrain-fit',effectFontSize(lines.join('\n'))+'cqw');
      measureFit(summary,'--terrain-fit',2,6.5,true);put(face,summary);
    }
  }else if(d.t==='I'){
    put(face,itemEffectFace(cardEffectText[c.id]||''));
  }else{
    put(face,mk('span','frame-lower effect-panel'),effectFaceText(cardEffectText[c.id]||'효과는 상세 보기'));
  }
  const changes=[...(view?.changes||[]).filter(line=>!/^(AP|DP|HP) /.test(line)),note].filter(Boolean);
  if(changes.length){const badge=mk('span','simple-change',changes.join(' · '));badge.title=badge.textContent;put(face,badge);}
  return face;
}
// The approved compact card-edge state panel is non-modal and never dims the board.
let statePopupKey=null;
function closeStateInfo(){
  const panel=$('state-info');if(panel)panel.hidden=true;statePopupKey=null;
}
function positionCardInfo(panel,anchor,card){
  const r=anchor?.getBoundingClientRect?.(),cr=card?.getBoundingClientRect?.()||r;
  if(r&&cr&&panel.style){
    const v=window.visualViewport,vw=v?.width||window.innerWidth,vh=v?.height||window.innerHeight;
    const size=panel.getBoundingClientRect(),loc=statePopupPosition(cr,r,size.width,size.height,vw,vh);
    panel.dataset.side=loc.side;panel.style.left=loc.x+'px';panel.style.top=loc.y+'px';
    panel.style.setProperty('--state-arrow',loc.arrow+'px');
  }
}
function positionAttachmentInfo(panel,anchor,card,kind){
  if(kind==='enchant'){
    const r=anchor?.getBoundingClientRect?.(),size=panel.getBoundingClientRect?.();
    const vw=window.visualViewport?.width||window.innerWidth,vh=window.visualViewport?.height||window.innerHeight;
    // The approved enchant popup opens above the small badge where space permits.
    if(r&&size&&panel.style&&r.top-size.height-10>=9&&size.width<=vw-18){
      const x=Math.max(9,Math.min(vw-size.width-9,r.left-4));
      panel.dataset.side='above';panel.style.left=x+'px';panel.style.top=(r.top-size.height-10)+'px';
      panel.style.setProperty('--state-arrow',Math.max(15,Math.min(size.width-15,r.left+r.width/2-x))+'px');
      return;
    }
  }
  positionCardInfo(panel,anchor,card);
}
function appendAttachmentInfo(list,c,ref,meta,condition){
  const d=S.cards[c.id];if(!d)return;
  const entry=mk('div','state-info-entry attachment-entry'),head=mk('div','state-info-head attachment-heading');
  put(head,mk('strong','state-info-name',name(c.id)),mk('span','state-info-duration',meta));
  const body=mk('div','attachment-body'),art=costFace(c,'attachment-art');put(body,art);
  const text=mk('div','attachment-text');
  if(condition)put(text,mk('p','state-info-condition',condition));
  if(cardEffectText[c.id])put(text,mk('p','state-info-effect',cardEffectLabel(d.t,cardEffectText[c.id])));
  for(const line of cardNoteLines(d,cardNotes[c.id]))put(text,mk('p','state-info-condition',line));
  // The source picture itself is the full-detail entry. No extra button in the approved popup.
  const detail=btn('',()=>{closeStateInfo();openDetail(ref);},'attachment-art-button');
  detail.setAttribute('aria-label',name(c.id)+' 상세 보기');put(detail,art);
  body.replaceChildren(detail,text);put(entry,head,body);put(list,entry);
}
function openAttachmentInfo(p,i,kind,anchor){
  const panel=$('state-info'),list=$('state-info-list'),key=kind+':'+p+':'+i;
  if(!panel||!list||replaying)return;
  if(!panel.hidden&&statePopupKey===key){closeStateInfo();return;}
  statePopupKey=key;list.replaceChildren();
  if(kind==='item'){
    const u=S.players[p]?.field[i],c=u?.item;if(!c)return;
    appendAttachmentInfo(list,c,{p,zone:'item',i},'장착 중',name(u.card.id)+' 장착 효과');
  }else{
    const ench=S.players[p]?.ench[i]||[];
    for(let j=ench.length-1;j>=0;j--){
      const e=ench[j];
      if(!visibleEnchant(e)){put(list,mk('p','state-info-condition','비공개 인챈트'));continue;}
      const d=S.cards[e.card.id],duration=e.keep==null?'지속':('남은 '+e.keep+'턴');
      const timing=d?.tm?(' · '+d.tm+' 발동'):'';
      const upkeep=e.up?(' · 유지비 '+e.up):' · 유지비 없음';
      appendAttachmentInfo(list,e.card,{p,zone:'enchant',i,j},duration,(i+1)+'번 슬롯'+timing+upkeep+(e.ok===false?' · 미납':''));
    }
  }
  panel.dataset.kind=kind;panel.hidden=false;panel.setAttribute('aria-label',kind==='item'?'장착 아이템 정보':'인챈트 정보');
  positionAttachmentInfo(panel,anchor,anchor.closest?.('.field-slot'),kind);
}
function openStateInfo(ref,index,anchor,card){
  const c=cardAt(ref),u=S?.players[ref.p]?.field[ref.i],states=c?cardView(ref,c,u)?.statuses||[]:[];
  if(!states.length||replaying)return;
  const panel=$('state-info'),list=$('state-info-list'),key=ref.p+':'+ref.i+':'+index;
  if(!panel.hidden&&statePopupKey===key){closeStateInfo();return;}
  statePopupKey=key; list.replaceChildren();
  const selected=index>=0&&states[index]?[states[index]]:states;
  for(const st of selected){
    const info=describeState(S,u,st,cardNotes),entry=mk('div','state-info-entry'),head=mk('div','state-info-head');
    const icon=statusArt(st.name);if(icon)put(head,icon);
    else put(head,mk('span','state-info-fallback',Array.from(st.name).slice(0,2).join('')));
    put(head,mk('strong','state-info-name',info.name),mk('span','state-info-duration',info.duration));
    put(entry,head);
    for(const line of info.details)put(entry,mk('p','state-info-effect',line.effect),mk('p','state-info-condition',line.condition));
    put(list,entry);
  }
  panel.dataset.kind='status';panel.hidden=false; panel.setAttribute('aria-label',name(c.id)+' · 상태 효과');
  positionCardInfo(panel,anchor,card);
}
// Only show an extra cost label when the actual hand-instance cost differs from its printed image.
export function handCostBadge(cost,expanded=false){
  if(!cost)return null;
  const label=cost.ncs?'NCS · 총 '+cost.total:'변경 비용 · 총 '+cost.total;
  const details=cost.colors.map(([k,n])=>k+' '+n).join(' · ');
  const full='현재 사용 비용: 총 '+cost.total+(details?' · '+details:' · 속성 요구 없음')+(cost.ncs?' (NCS)':'');
  const badge=mk('span','hand-cost-badge'+(cost.ncs?' ncs':'')+(expanded?' expanded':''),expanded?full:label+(details?' · '+details:''));
  badge.setAttribute('aria-label',full);badge.setAttribute('title',full);
  return badge;
}
function closeCardZoom() {
  const dialog=$('card-zoom');
  if(dialog?.open)dialog.close();
  $('card-zoom-body')?.replaceChildren();
}
function handChanges(c,compact=false){
  const d=S.cards[c.id],labels=[];
  const upkeep=handUpkeepLabel(S,c);
  if(!compact&&upkeep)labels.push(upkeep);
  if(!compact&&c.lvOv!=null&&c.lvOv!==d.lv)labels.push('Lv '+c.lvOv);
  if(c.tmOv&&c.tmOv!==d.tm)labels.push('발동 '+c.tmOv);
  if(c.prodOv&&d.t==='L')labels.push('생산 '+productionText(terrainProduction(S,c)));
  if(c.keepOv!=null&&c.keepOv!==Number(d.keep))labels.push('지속 '+c.keepOv+'턴');
  if(c.gear)labels.push('장착 예정 '+name(c.gear));
  for(const st of c.hst||[])if(st.name)labels.push(st.name+' 예정');
  if(c.lpOv!=null&&c.lpOv!==d.lp)labels.push('LP '+c.lpOv);
  return labels.join(' · ');
}
// The first click inspects the live card; the second is an unedited print.
function openCardZoom(c,artId=c.id) {
  const dialog=$('card-zoom');
  if(!dialog||dialog.open)return;
  $('card-zoom-title').textContent=name(c.id);
  const image=img(artId,'zoom-image');image.loading='eager';
  $('card-zoom-body').replaceChildren(image,mk('span','zoom-original-missing','원본 이미지 없음'));
  dialog.showModal();
}
function detailLiveFace(c,view,marks){
  // Level/maintenance changes are information, not labels over the picture.
  const clean=view?{...view,changes:(view.changes||[]).filter(line=>!/^Lv\s|^유지비\s/.test(line))}:null;
  if(cardPresentation==='simple')return simpleFace(c,clean,marks);
  return clean?overlayFace(c,{...clean,souls:marks},'detail-image'):costFace(c,'detail-image',marks);
}
function detailSoulLabel(marks){
  if(!marks)return '';
  const parts=(marks.colors||[]).map(([key,n])=>key+' '+n);
  if(marks.ncs)parts.push('NCS '+marks.ncs);
  if(marks.up)parts.push('무소울 '+marks.up);
  return ['현재 소울: 총 '+marks.total,...parts].join(' · ');
}
function openDetail(ref) {
  const c=cardAt(ref), u=ref.zone==='field'&&S.players[ref.p].field[ref.i], d=c&&S.cards[c.id];
  const ench=ref.zone==='enchant'?enchantAt(ref):null;
  if(!d&&!ench)return; // A genuinely empty slot has no inspector.
  closeStateInfo();
  detailRef={...ref}; detailKey=c?.k??null;
  $('detail-title').textContent=d?.n||'비공개 인챈트';
  const body=$('detail-body');body.replaceChildren();
  $('detail').dataset.unit=d?.t==='U'?'yes':'no';
  const metadata=$('detail-metadata');metadata.replaceChildren();
  const fields=detailMetadata(d,u||c);
  metadata.hidden=fields.length===0;
  for(const field of fields){
    const item=mk('span','detail-meta-field');item.dataset.key=field.key;
    item.style?.setProperty('--meta-chars',String(Math.max(1,Array.from(field.value).length)));
    item.style?.setProperty('--meta-label-chars',String(Math.max(1,Array.from(field.label).length)));
    item.setAttribute('title',field.label+': '+field.value);
    put(item,mk('span','detail-meta-label',field.label),mk('strong','detail-meta-value',field.value));put(metadata,item);
  }
  if(c&&d){
    const originalView=cardView(ref,c,u),cost=ref.zone==='hand'?changedHandCost(S,c):null;
    const formulas=d.t==='U'?unitCoinFormulas(d,originalView,u):{};
    const view=originalView?{...originalView,coinFormulas:formulas}:originalView;
    const change=ref.zone==='back'?'생산 '+productionText(terrainProduction(S,c)):
      ref.zone==='hand'?handChanges(c):'';
    const marks=view?.souls??liveSoulMarks(S,c,u||null);
    const zoom=btn('',()=>openCardZoom(c,view?.artId||c.id),'detail-zoom-trigger');
    zoom.setAttribute('aria-label',d.n+' 원본 이미지 확대 보기');zoom.setAttribute('title','원본 이미지 확대 보기');
    put(zoom,detailLiveFace(c,view,marks));
    const layout=mk('div','detail-card-layout'),info=mk('div','detail-info');
    put(layout,zoom,info);put(body,layout);
    // A native-soul composite may be unavailable on some mobile browsers.
    // The exact changed cost is always readable separately, never on a black strip.
    if(marks)put(info,mk('span','hand-cost-badge expanded',detailSoulLabel(marks)));
    else if(cost)put(info,handCostBadge(cost,true));
    const levelChange=view?.changes?.find(line=>/^Lv\s/.test(line));
    if(levelChange)put(info,mk('span','hand-cost-badge expanded','현재 레벨 '+levelChange.slice(3)));
    if(change)put(info,mk('span','hand-cost-badge expanded',change));
    if(ench)put(info,mk('p','enchant-live','남은 '+ench.keep+'턴 · 유지비 '+ench.up+(ench.ok===false?' · 유지비 미납':'')));
    const box=mk('div','detail-text');
    if(cardEffectText[c.id]){put(box,mk('h3','detail-note-heading','효과'),mk('p','detail-effect',cardEffectLabel(d.t,cardEffectText[c.id])));}
    const lines=cardNoteLines(d,cardNotes[c.id]);
    if(d.t==='U'){
      const skills=view?.skills||publicSkillNames(S,u||{kind:'U',card:c});
      const summary=mk('div','ux-detail-stats');
      const rows=view?.stats||String(d.st||'').split('/').map((s,i)=>({key:['ap','dp','hp'][i],value:s.trim()}));
      for(const stat of rows){
        const chip=mk('div','ux-detail-chip');
        const raw=String(stat.value),match=raw.match(/^([★▲▼+−-])?\s*(.*)$/);
        const prefix=(stat.symbol||'')+(match?.[1]||'').replace('-','−');
        const number=match?.[2]||raw;
        const value=mk('strong','ux-stat-value');
        value.dataset.tone=stat.tone||'same';value.setAttribute('aria-label',(stat.symbol||'')+raw);
        const aligned=mk('span','ux-stat-aligned');
        put(aligned,mk('span','ux-stat-prefix',prefix),mk('span','ux-stat-number',number));
        put(value,aligned);
        put(chip,mk('span','ux-stat-label',({ap:'공격',dp:'방어',hp:'체력'})[stat.key]||stat.key),value);
        const formula=mk('span','ux-coin-line');
        if(formulas[stat.key])put(formula,mk('span','ux-coin-label','코인'),mk('b','ux-coin-formula',formulas[stat.key]));
        else formula.setAttribute('aria-hidden','true');
        put(chip,formula);put(summary,chip);
      }
      {const chip=mk('div','ux-detail-chip');put(chip,mk('span','ux-stat-label','킬'),mk('strong','ux-stat-value',view?.kills??0));const empty=mk('span','ux-coin-line');empty.setAttribute('aria-hidden','true');put(chip,empty);put(summary,chip);}
      summary.dataset.count=String(rows.length+1);
      summary.dataset.hasCoins=String(Object.values(formulas).some(Boolean));
      put(box,summary);
      const statuses=view?.statuses||[];
      if(statuses.length){
        const section=mk('section','detail-state-info'),grid=mk('div','detail-state-grid');
        put(section,mk('h3','detail-note-heading','현재 상태'),grid);
        for(const st of statuses){
          // Same engine-linked explanation and icon as the field's state popup.
          const stateUnit=u||{card:c,sealed:c.sealHand?'turn':c.plain?'perm':null};
          const info=describeState(S,stateUnit,st,cardNotes);
          const entry=mk('article','detail-state-entry'),head=mk('div','detail-state-head');
          const icon=statusArt(st.name)||mk('span','state-info-fallback',Array.from(st.name).slice(0,2).join(''));
          const caption=mk('div','detail-state-caption');
          put(caption,mk('strong','detail-state-name',info.name),mk('span','detail-state-turn',info.duration));
          put(head,icon,caption);put(entry,head);
          for(const line of info.details){
            put(entry,mk('p','detail-state-effect',line.effect));
            if(line.condition)put(entry,mk('p','detail-state-condition',line.condition));
          }
          put(grid,entry);
        }
        put(box,section);
      }
      for(const [side,label] of [['attack','공격 기술'],['defense','방어 기술']]){
        const skill=skills?.[side];if(!skill)continue;
        const section=mk('section','duel-skill '+side),head=mk('h3','duel-heading');
        put(head,mk('span','',label),mk('strong','',skill));put(section,head);
        for(let i=0;i<lines.length;){
          const line=lines[i].replace(/^[★☆▶◇\s]+/,''),cut=line.search(/[:：]/);
          if(cut<0||skillNoteName(line.slice(0,cut))!==skillNoteName(skill)){i++;continue;}
          put(section,mk('p','detail-note',line.slice(cut+1).trim()));lines.splice(i,1);
        }
        put(box,section);
      }
    }
    if(lines.length){
      put(box,mk('h3','detail-note-heading','부가설명'));
      for(const line of lines)put(box,mk('p',line.startsWith('▶ 상성효과')?'detail-note affinity-heading':'detail-note',line));
    }
    // Printed lore is independent of the effect and uses the original card ID.
    if(Object.hasOwn(cardWords,c.id)){
      put(box,mk('h3','detail-note-heading','카드 문구'),mk('p','detail-note card-original-wording',cardWords[c.id]??'원본 카드 문구 없음'));
    }
    if(u?.item)put(box,btn('장착 아이템: '+name(u.item.id),()=>openDetail({p:ref.p,zone:'item',i:ref.i})));
    // The image already contains printed costs, level and timing, and the
    // unit overlay contains current stats, statuses and kill count.
    if(d.t==='L'&&ref.zone==='hand'&&ref.p===0){
      const can=actionsFor(ref).some(action=>action.t==='terrain');
      const hasTutorial=lines.some(line=>line.includes('두 번 터치하거나 내 지형 영역으로 끌어 배치'));
      put(box,mk('p','terrain-placement-hint',hasTutorial?(can?'지금 배치할 수 있습니다. 아래 지형 배치 버튼도 사용할 수 있습니다.':'현재 배치 조건을 충족하지 못했습니다.'):(can?'두 번 터치하거나 내 지형 영역으로 끌어 배치하세요. 아래 지형 배치 버튼도 사용할 수 있습니다.':'배치 조건을 충족하면 두 번 터치하거나 내 지형 영역으로 끌어 배치할 수 있습니다.')));
    }
    if(box.childElementCount)put(info,box);
  } else if(ench){put(body,mk('div','back detail-back','◆'),mk('p','muted','비공개 인챈트 · '+(ref.i+1)+'번 칸'));}
  const a=$('detail-actions');a.replaceChildren();
  // Hand ordering is still available via drag. It does not belong in the inspector.
  const options=actionsFor(ref);
  const list=options.filter(v=>v.t!=='shadow'&&!(v.t==='swap'&&v.h!=null));
  if(list.some(v=>v.t==='swap'&&v.slot!=null))put(a,btn('필드 교환',()=>selectSwap(ref),'primary ux-swap-select'));
  if(options.some(v=>v.t==='shadow'))put(a,btn('섀도우 능력',()=>openShadowPicker(ref.i,c.k),'shadow-inspect'));
  for(const v of list)if(v.t!=='swap')put(a,actionButton(v,ref.i));
  if(!$('detail').open){if(wideDetail?.matches&&!boardMode())$('detail').show();else $('detail').showModal();}
}
// '코스튬체인지(고유기술)', '환상봉인기술'처럼 꼬리가 붙은 제목도 같은 기술로 봄
const skillNoteName=n=>n.replace(/\([^)]*\)/g,'').replace(/\s+/g,'').replace(/(.{4,})기술$/,'$1');
function dropTarget(el,ref) {
  el.dataset.dropZone=ref.zone;el.dataset.dropPlayer=ref.p;
  if(ref.i!=null)el.dataset.dropIndex=ref.i;
  return el;
}
function dragTargets(source) {
  const targets=[...document.querySelectorAll('[data-drop-zone]')].map(element=>({element,ref:{
    zone:element.dataset.dropZone,p:Number(element.dataset.dropPlayer),i:Number(element.dataset.dropIndex)
  }}));
  if(source?.zone==='hand'&&source.p===0&&available.some(a=>a.t==='enchant'&&a.h===source.i)){
    const c=cardAt(source);
    if(c){
      const dest=enchantDestination(S,source.p,c);
      const field=Array.from($(dest.field?'enemy':'mine').children).find(el=>el.className==='field');
      const element=field?.children[dest.slot];
      if(element)targets.push({element,ref:{zone:'enchant',p:0,i:dest.slot}});
    }
  }
  return targets;
}
// Presentation only: exact DB grade, actual public card instance, no game RNG.
// A shared clock prevents every render/field swap from restarting the glint.
export function rareFoilPlan(id,type,key,now){
  if(!id||!['U','M'].includes(type))return null;
  const grade=gradeOf(id);
  if(grade!=='legend'&&grade!=='ikazen')return null;
  let hash=2166136261;
  for(const ch of id+':'+String(key??''))hash=Math.imul(hash^ch.charCodeAt(0),16777619)>>>0;
  const period=5500+hash%2501;
  const phase=(hash>>>9)%period;
  return {grade,period,offset:-((Math.max(0,now)+phase)%period)};
}
function attachRareFoil(tile,id,key,ref){
  if(!((ref.zone==='hand'&&ref.p===0)||ref.zone==='field')||ref.hidden)return;
  const plan=rareFoilPlan(id,S.cards[id]?.t,key??(ref.p+':'+ref.i),performance.now());
  if(!plan)return;
  // Most normal/original faces already have a positioned wrapper. An original
  // unmodified image can be bare; wrap it without changing its art or fallback.
  let face=Array.from(tile.children).find(el=>el.classList.contains('card-face'));
  if(!face){
    const art=Array.from(tile.children).find(el=>el.classList.contains('art'));
    if(!art)return;
    const fallback=art.nextElementSibling?.classList.contains('art-fallback')?art.nextElementSibling:null;
    face=mk('span','card-face');art.replaceWith(face);put(face,art);
    if(fallback)put(face,fallback);
  }
  const foil=mk('span','rare-foil');
  foil.dataset.grade=plan.grade;foil.setAttribute('aria-hidden','true');
  foil.style.setProperty('--foil-period',plan.period+'ms');
  foil.style.setProperty('--foil-phase',plan.offset+'ms');
  put(face,foil);
}
function tagUXCard(el,p,c,zone,index){
  if(c?.k==null)return;
  el.dataset.uxCard=el.dataset.uxKey='card:'+p+':'+c.k+':'+c.id;
  el.dataset.zone=zone;el.dataset.player=String(p);el.dataset.index=String(index);
}
function cardTile(ref,c,u=null) {
  const acts=actionsFor(ref);
  const canDrag=!!c&&ref.p===0&&(ref.zone==='hand'?acts.some(a=>a.t==='swap'&&a.h!=null||a.h===ref.i&&['terrain','summon','magic','item','enchant','burn'].includes(a.t)):ref.zone==='field'&&acts.some(a=>['swap','burnField'].includes(a.t)&&a.slot!=null));
  const p=mk('button','card'+(!c?' empty':'')+(acts.some(a=>!['swap','burn','burnField','burnTerrain'].includes(a.t))?' can-act':'')+(canDrag?' drag-source':''));
  p.type='button';
  if(c){
    const own=ref.p===0&&(ref.zone==='hand'||ref.zone==='field');
    const quick=own&&ref.zone==='hand'&&['L','U','M','E'].includes(S.cards[c.id]?.t);
    bindCardDrag({element:p,source:ref,targets:own?()=>dragTargets(ref):()=>[],actions:()=>available,
      execute:humanAction,onTap:()=>tapCard(ref),onLongPress:()=>openDetail(ref),
      onDoubleTap:quick?()=>{const a=quickPlacementAction(available,ref);if(a)humanAction(a);else openDetail(ref);}:undefined});
  } else if(ref.p===0&&ref.zone==='field'&&swapSource!=null&&dropAction(available,{p:0,zone:'field',i:swapSource},ref)){
    // Only an explicitly selected, legal exchange may activate an empty slot.
    p.addEventListener('click',()=>tapCard(ref));
  }
  if(ref.p===0&&(ref.zone==='hand'||ref.zone==='field'))dropTarget(p,ref);
  if(ref.p===0&&ref.zone==='field'){
    if(swapSource!=null){
      if(ref.i===swapSource)p.className+=' swap-selected';
      else if(dropAction(available,{p:0,zone:'field',i:swapSource},ref))p.className+=' drop-valid';
    }
  }
  p.dataset.zone=ref.zone;p.dataset.index=ref.i;p.dataset.player=ref.p;
  if(!c){put(p,mk('span','',ref.i+1));p.setAttribute('aria-label',(ref.i+1)+'번 빈 칸');return p;}
  p.setAttribute('aria-label',name(c.id)+' 카드 정보'+(p.className.includes('can-act')?' · 사용 가능':''));
  p.dataset.cardType=S.cards[c.id]?.t||'';tagUXCard(p,ref.p,c,ref.zone,ref.i);
  if(ref.zone==='field'){p.dataset.publicCard=c.id;p.dataset.publicKey=String(c.k);}
  // The source card already includes its printed name and cost. A fallback is
  // visible only when art is absent; full information remains in the inspector.
  const view=cardView(ref,c,u);
  const note=ref.zone==='hand'&&ref.p===0?handChanges(c,true):'';
  if(cardPresentation==='simple')put(p,simpleFace(c,view,view?.souls??liveSoulMarks(S,c,u),note));
  else if(view)put(p,overlayFace(c,note?{...view,changes:[...(view.changes||[]),note]}:view));
  else put(p,costFace(c,'art',undefined,note),mk('span','art-fallback',name(c.id)));
  // Opponent hidden spells never reach cardTile; keep the guard explicit.
  if(ref.p===0||ref.zone==='field'&&(u?.kind==='U'||u?.publicResult===true))attachRareFoil(p,c.id,c.k,ref);
  if(ref.zone==='field'){
    const rack=p.querySelector?.('.frame-states, .unit-badges');
    if(rack){
      rack.addEventListener('pointerdown',e=>e.stopPropagation());
      rack.addEventListener('pointerup',e=>e.stopPropagation());
      rack.addEventListener('click',e=>{e.stopPropagation();openStateInfo(ref,-1,rack,p);});
    }
    for(const mark of p.querySelectorAll?.('.frame-state, .unit-badge.state, .unit-badge.state-more')||[]){
      mark.addEventListener('pointerdown',e=>e.stopPropagation());
      mark.addEventListener('pointerup',e=>e.stopPropagation());
      mark.addEventListener('click',e=>{e.stopPropagation();openStateInfo(ref,Number(mark.dataset.stateIndex??-1),mark,p);});
    }
  }
  return p;
}
function rowTitle(label,n) {const r=mk('div','row-heading');put(r,mk('span','',label),mk('span','',n));return r;}
function terrainSummary(anchor,ref,c,production,snapshot){
  const panel=$('state-info'),list=$('state-info-list'),d=S.cards[c.id];
  const lp=c.lpOv??d.lp;
  const tile=snapshot?mk('div'):btn('',()=>openDetail(ref));
  tile.className='land-summary';
  const crop=mk('span','land-crop');
  put(crop,img(c.id,'land-picture'));
  put(tile,crop,mk('strong','',name(c.id)),mk('span','','생산 '+(productionText(production)||'없음')));
  if(lp!=null)put(tile,mk('span','',lp>0?'LP '+lp+' 소모':'LP 소모 없음'));
  list.replaceChildren(tile);panel.dataset.kind='terrain';panel.hidden=false;
  panel.setAttribute('aria-label','지형 정보');statePopupKey='land:'+ref.p+':'+ref.i;
  positionCardInfo(panel,anchor,anchor);
}
function terrainTile(p,i,c,snapshot=false){
  const ref={p,zone:'back',i}, pr=snapshot?c.production:terrainProduction(S,c);
  const canDrag=p===0&&actionsFor(ref).some(a=>a.t==='burnTerrain');
  const b=mk('button','terrain-card'+(canDrag?' drag-source':''));b.type='button';
  bindCardDrag({element:b,source:ref,targets:canDrag?dragTargets:()=>[],actions:()=>available,execute:humanAction,onTap:()=>terrainSummary(b,ref,c,pr,snapshot),onLongPress:()=>snapshot?terrainSummary(b,ref,c,pr,true):openDetail(ref)});
  b.dataset.zone='back'; b.dataset.index=i; b.dataset.player=p;if(!snapshot)tagUXCard(b,p,c,'back',i);
  b.setAttribute('aria-label',name(c.id)+' 지형 카드 정보');
  const art=costFace(c,'terrain-art',snapshot?c.souls:undefined);art.loading='eager';
  put(b,art,mk('span','terrain-name',name(c.id)));
  const badges=mk('span','terrain-souls');
  const parts=productionParts(pr);
  for(const [key,n] of parts){
    const badge=mk('span','terrain-soul',key+' '+n);badge.dataset.soul=key;put(badges,badge);
  }
  if(!parts.length)put(badges,mk('span','terrain-soul','생산 없음'));
  b.setAttribute('aria-label',name(c.id)+' 지형 카드 정보 · 생산 '+productionText(pr));
  b.setAttribute('title',productionText(pr));
  // Rare multi-attribute overrides remain inspectable without growing the whole row.
  if(parts.length>3)badges.dataset.overflow='1';
  put(b,badges);return b;
}
// Both live and replay views share the physical-slot rack. Hidden cards never expose metadata.
// Details exist only inside the opened picker, never on top of field artwork.
function enchantTile(p,i,j,e,top=false){
  const ref={p,zone:'enchant',i,j},visible=visibleEnchant(e);
  const id=visible?e.card.id:null;
  const b=btn('',()=>{closeEnchantPicker();openDetail(ref);},'enchant-card'+(visible?'':' enchant-hidden')+(top?' enchant-top':''));
  b.dataset.zone='enchant';b.dataset.index=i;b.dataset.stack=j;b.dataset.player=p;
  b.dataset.enchantOwner=String(e.owner);
  if(top)b.dataset.enchantTop='1';
  const label=(visible?name(id):'비공개 인챈트');
  b.setAttribute('aria-label',(i+1)+'번 칸 '+label+(top?' · 최상단':'')+(visible&&e.keep!=null?' · 남은 턴 '+e.keep:'')+' 카드 정보');
  const info=mk('span','enchant-picker-info');
  if(visible){
    b.dataset.publicEnchant=id;
    const art=costFace(e.card,'enchant-art');art.loading='eager';put(b,art);
    put(info,mk('strong','enchant-name',label),mk('span','enchant-meta','남은 '+e.keep+'턴 · 유지비 '+e.up+(e.ok===false?' · 유지비 미납':'')));
    if(e.ok===false)b.dataset.enchantInactive='1';
  }else{put(b,mk('span','back enchant-back','◆'));put(info,mk('strong','enchant-name',label));}
  if(top)put(info,mk('span','enchant-meta','최상단'));
  put(b,info);return b;
}
function closeEnchantPicker(){
  const dialog=$('enchant-picker');if(dialog?.open)dialog.close();
  $('enchant-picker-body')?.replaceChildren();
}
function openEnchantPicker(p,i){
  const dialog=$('enchant-picker'), ench=S?.players[p]?.ench[i];
  if(!dialog||replaying||!ench?.length)return;
  $('enchant-picker-title').textContent=(p?'상대':'내')+' '+(i+1)+'번 칸 인챈트 ('+ench.length+')';
  const body=$('enchant-picker-body');body.replaceChildren();
  for(let j=ench.length-1;j>=0;j--)put(body,enchantTile(p,i,j,ench[j],j===ench.length-1));
  if(!dialog.open)dialog.showModal();
}
// An empty physical field slot can show its top enchant without becoming a
// combatant. Use the same card face as other cards, and the public snapshot
// only during replay; never look up the live card behind a hidden snapshot.
function slotEnchantFace(p,i,ench,snapshot=false){
  const top=ench.at(-1),j=ench.length-1;
  const visible=snapshot?!!top?.id:visibleEnchant(top);
  const card=visible?(snapshot?{id:top.id}:top.card):null;
  const tile=mk(snapshot?'div':'button','card enchant-slot-card'+(visible?'':' enchant-slot-hidden back'));
  if(!snapshot)tile.type='button';
  tile.dataset.zone='field';tile.dataset.index=String(i);tile.dataset.player=String(p);
  // The slot is still a valid unit/magic placement target. No publicCard or
  // publicKey: the replay engine must never move the enchant into the clash.
  if(!snapshot&&p===0)dropTarget(tile,{p:0,zone:'field',i});
  const label=visible?name(card.id):'비공개 인챈트';
  tile.setAttribute('aria-label',(i+1)+'번 칸 '+label+(snapshot?'':' · 카드 정보'));
  if(visible){
    if(!snapshot&&card.k!=null){tagUXCard(tile,top.owner,card,'enchant',i);tile.dataset.player=String(p);tile.dataset.zone='field';}
    const marks=snapshot?top.souls:liveSoulMarks(S,card);
    put(tile,cardPresentation==='simple'?simpleFace(card,null,marks,'',snapshot):costFace(card,'art',marks),mk('span','art-fallback',label));
  }else put(tile,mk('span','hidden-symbol','◆'),mk('span','hidden-label','인챈트 뒷면'));
  if(!snapshot)tile.addEventListener('click',()=>{
    if(visible)openDetail({p,zone:'enchant',i,j});
    else if($('battle').dataset.layout==='b')openAttachmentInfo(p,i,'enchant',tile);
    else openEnchantPicker(p,i);
  });
  return tile;
}
// Keep occupied card, attachment and drag controls independent. Empty slots
// show the stack's top card, and always retain the existing stack-count badge.
function attachEnchant(cell,p,i,ench,occupied,snapshot=false){
  cell.dataset.enchantCount=String(ench.length);
  if(!occupied&&ench.length){
    const previous=cell.children[0];
    const face=slotEnchantFace(p,i,ench,snapshot);
    if(previous)previous.replaceWith(face);else put(cell,face);
  }
  const trigger=snapshot?mk('span','enchant-trigger'):btn('',()=>{if($('battle').dataset.layout==='b')openAttachmentInfo(p,i,'enchant',trigger);else openEnchantPicker(p,i);},'enchant-trigger');
  trigger.dataset.enchantCount=String(ench.length);
  trigger.dataset.index=String(i);trigger.dataset.player=String(p);
  trigger.setAttribute('aria-label',(p?'상대':'내')+' '+(i+1)+'번 칸 인챈트 '+ench.length+'장'+(snapshot?'':' · 목록 열기'));
  if(!snapshot)trigger.setAttribute('aria-haspopup','dialog');
  put(trigger,mk('span','enchant-emblem',String(ench.length)));
  put(cell,trigger);
}
// Use the same engine-backed player information in either layout, never a duplicate.
function playerInfo(i,inRail) {
  const P=S.players[i],shownSoul=publicSoul(S,i),meta=mk('div','side-meta'+(inRail?' player-summary':''));meta.dataset.summaryPlayer=i;
  const head=mk('div','side-head');put(head,mk('h2','',i?(inRail?'상대':'상대 · 컴퓨터'):'나'));
  if(!inRail)put(head,mk('small','',(i?enemyDeck:myDeck).name));
  if(S.phase!=='over')put(head,mk('span','side-role '+role(S,i),role(S,i)==='atk'?'공격턴':'방어턴'));
  put(meta,head);
  const metrics=mk('div','metrics');
  for(const [key,label,value] of [['life','LIFE',P.life],['lp','LP',P.lp],['soul',inRail?'소울':'총 소울',shownSoul.t],['deck','덱',P.deck.length]]) {
    const m=mk('div','metric');m.dataset.stat=key;if(key!=='deck'){m.dataset.uxKey='metric:'+i+':'+key;m.dataset.uxPart='resource';m.dataset.uxValue=String(value);}put(m,mk('span','',label),mk('strong','',value));put(metrics,m);
  }
  put(meta,metrics);
  put(meta,soulChips(shownSoul.a,shownSoul.t));
  if(boardMode())put(meta,mk('span','hand-total','핸드 '+P.hand.filter(Boolean).length+'/'+P.hand.length));
  return meta;
}
function soulChips(attributes,total){
  const souls=mk('div','souls');put(souls,mk('span','muted','속성 소울'));
  // Remaining neutral soul is the public total, not total minus elemental soul.
  const entries=[['무',total],...Object.entries(attributes||{}).filter(([key])=>key!=='무')].filter(([,v])=>Number(v)>0);
  souls.dataset.count=String(entries.length);
  for(const [key,v] of entries) {const chip=mk('span','soul',key+' '+v);chip.dataset.soul=key;put(souls,chip);}
  if(!entries.length)put(souls,mk('span','muted','없음'));
  return souls;
}
// The opposing hand is visible as a count only, during both live rendering and replay.
export function syncOpponentHand(title,row,count,slots){
  if(title)title.children[1].textContent=count+' / '+slots;
  row.replaceChildren(...Array.from({length:slots},(_,j)=>mk('div',j<count?'back':'card empty',j<count?'◆':'–')));
}
function side(i) {
  const P=S.players[i], root=$(i?'enemy':'mine');root.replaceChildren();
  const inRail=!!wideDetail?.matches;
  if(inRail)put($('players-info'),playerInfo(i,true));
  else put(root,playerInfo(i,false));
  const landTitle=rowTitle((i?'상대':'내')+(boardMode()?' 지형':' 지형 · 백필드'),P.back.length+' / '+S.opt.backfield);
  landTitle.dataset.landPlayer=String(i);
  const lands=mk('div','land-list');
  if(i===0)dropTarget(lands,{p:0,zone:'back'});
  P.back.forEach((c,j)=>put(lands,terrainTile(i,j,c)));
  if(!P.back.length)put(lands,mk('span','muted','배치된 지형 없음'));
  lands.setAttribute('aria-label',(i?'상대':'내')+' 지형 카드 목록');
  const grave=mk('div','grave-zone');
  grave.setAttribute('aria-label',(i?'상대':'내')+' 소각장 '+P.grave.length+'장');
  grave.dataset.gravePlayer=i;
  put(grave,mk('span','grave-label','소각장'),mk('strong','grave-count',P.grave.length+'장'));
  if(i===0){dropTarget(grave,{p:0,zone:'grave'});put(grave,mk('small','grave-hint','여기에 놓기'));}
  const backRow=mk('div','back-row');put(backRow,grave,lands);
  const fieldTitle=rowTitle((i?'상대':'내')+' 전투 필드','AP / DP / HP');
  const f=mk('div','field');
  P.field.forEach((u,j)=>{
    const cell=mk('div','field-slot');cell.dataset.slotNumber=j+1;cell.dataset.engineSlot=j;
    if(i===1&&u&&u.kind!=='U'&&u.publicResult!==true){
      const hidden=mk('div','back field-hidden');hidden.setAttribute('aria-label',(j+1)+'번 칸 비공개 카드');
      put(hidden,mk('span','hidden-symbol','◆'),mk('span','hidden-label',(j+1)+'번 뒷면'));put(cell,hidden);
    }
    else put(cell,cardTile({p:i,zone:'field',i:j},u?.card,u));
    if(u?.kind==='U'&&u.item){
      const item=mk('button','attached-item');item.type='button';tagUXCard(item,i,u.item,'item',j);item.setAttribute('aria-label',name(u.item.id)+' 장착 카드 정보');
      put(item,costFace(u.item,'item-art'),mk('span','',name(u.item.id)));item.addEventListener('click',()=>{if($('battle').dataset.layout==='b')openAttachmentInfo(i,j,'item',item);else openDetail({p:i,zone:'item',i:j});});put(cell,item);
    }
    const ench=P.ench[j]||[];
    if(ench.length)attachEnchant(cell,i,j,ench,!!u);
    // Sibling control leaves the card's click/drag and attachment ordering intact.
    if(i===0&&u?.kind==='U'){const trigger=shadowTrigger(u,j);if(trigger)put(cell,trigger);}
    put(f,cell);
  });
  const count=P.hand.filter(Boolean).length;const handTitle=rowTitle('핸드',count+' / '+P.hand.length);
  if(i===0)updateHandTitle(handTitle,P.hand);
  const h=mk('div','hand');
  if(i===1) {
    // 상대 카드의 ID, 이름, 위치는 DOM/이미지 URL에 기록하지 않는다.
    syncOpponentHand(handTitle,h,count,P.hand.length);
  } else P.hand.forEach((c,j)=>put(h,cardTile({p:i,zone:'hand',i:j},c)));
  if(i===1){const handRow=mk('div','opponent-hand-row');put(handRow,handTitle,h);put(root,handRow,landTitle,backRow,fieldTitle,f);}
  else put(root,fieldTitle,f,landTitle,backRow,handTitle,h);
  if(i===0){
    const footer=mk('div','hand-tools');
    const drop=dropTarget(mk('div','enchant-drop','인챈트 배치'),{p:0,zone:'enchant'});
    put(footer,drop,mk('span','gesture-hint','위아래로 밀면 스크롤 · 카드를 잠깐 누른 뒤 끌기'));
    put(root,footer);
  }
}
function abilityList(){
  const heroes=$('heroes');
  const sides=replaying?replayHeroes.get(replayBoard):S.players.map(p=>p.hero);
  if(!sides)return;
  const rail=$('status').querySelector?.('.open-hero');
  if(rail){
    rail.dataset.ready=sides[0].some(charged)?'1':'0';
    rail.dataset.enemy=sides[1].some(charged)?'1':'0';
    rail.setAttribute('aria-label','히어로 능력 · 내 충전 완료 '+sides[0].filter(charged).length+'개 · 상대 충전 완료 '+sides[1].filter(charged).length+'개');
  }
  heroes.replaceChildren();
  for(const [side,skills] of sides.entries()){
    const column=mk('section','hero-side');
    column.dataset.side=side;
    put(column,mk('h3','',side?'상대 히어로':'내 히어로'));
    if(!skills.length)put(column,mk('p','muted','획득한 능력 없음'));
    for(const [i,h] of skills.entries()){
      const info=heroInfo(h,S.cards,cardNotes);
      const row=mk('div','hero-skill'),icon=mk('span','hero-icon'),body=mk('div','hero-body');
      icon.dataset.icon=info.icon;icon.dataset.element=info.element||'';
      icon.setAttribute('aria-hidden','true');
      const heading=mk('div','hero-heading');
      put(heading,mk('strong','',h.n),mk('span','hero-count',h.c+' / '+(h.need??'–')));
      const meter=mk('div','hero-meter');
      meter.setAttribute('aria-hidden','true');
      for(let j=0;j<h.need;j++)put(meter,mk('span',j<h.c?'filled':''));
      put(body,heading,meter);
      put(row,icon,body);
      const action=!side&&!replaying&&available.find(a=>a.t==='hero'&&a.k===i);
      if(action){
        const b=btn('발동',()=>{
          if(!replaying&&S.players[0].hero[i]===h&&available.includes(action))humanAction(action);
        },'hero-use');
        b.dataset.action='hero';b.dataset.ability=i;
        b.setAttribute('aria-label',h.n+' 히어로 발동');put(row,b);
      }else if(charged(h))put(row,mk('span','hero-full','충전 완료'));
      put(row,mk('p','hero-effect',info.text));put(column,row);
    }
    put(heroes,column);
  }
}
function shadowEntries(u,slot){
  return shadowsOf(S,u).flatMap((sh,k)=>{
    if(u.shGone?.includes(k))return [];
    const a=available.find(a=>a.t==='shadow'&&a.slot===slot&&a.k===k);
    const open=shadowOpen(S,u,k);
    const cost=shadowCost(S,u,k);
    const player=S.players[0];
    const reason=shadowAvailability({action:a,open,cost,sh,u,k,soul:player.soul,
      ready:['atk','def'].includes(S.phase)&&actor(S)===0,payable:canPay(player,cost),busy,failed});
    return [{k,sh,a,cost,reason}];
  });
}
function closeShadowPicker(){
  const d=$('shadow-picker');if(d?.open)d.close();
  $('shadow-picker-body')?.replaceChildren();
}
function openShadowPicker(slot,key){
  const u=S?.players[0].field[slot],d=$('shadow-picker');
  if(!d||!u||u.card.k!==key||replaying)return;
  const rows=shadowEntries(u,slot);if(!rows.length)return;
  renderShadowPicker(u.card.id,rows,shadowsOf(S,u),S.players[0].soul.t,a=>{
    if(S?.players[0].field[slot]?.card.k!==key)return closeShadowPicker();
    if(a)humanAction(a);
  });
}
function renderShadowPicker(id,rows,all,soul,select){
  const d=$('shadow-picker');
  if(!d||!rows.length)return;
  $('shadow-picker-title').textContent=name(id)+' · 섀도우';
  const body=$('shadow-picker-body');body.replaceChildren();
  const descriptions=describeShadows(id,all,cardNotes[id],S.effects[id]);
  $('shadow-balance').textContent=soul??'–';
  for(const {k,sh,a,cost,reason} of rows){
    const info=descriptions[k],enabled=!!a&&!replaying;
    const row=mk('section','shadow-choice'),copy=mk('div','shadow-copy');
    row.dataset.ability=k;
    const icon=mk('span','shadow-glyph');
    icon.dataset.symbol=/아이템\s*삭제/.test(info.title)?'break':/소환\s*소울\s*감소/.test(info.title)?'cards':'moon';
    icon.setAttribute('aria-hidden','true');
    const limit=sh.once?' · 1회성':sh.nr?' · 턴당 1회':'';
    // Balance only reflects the activation price, before the ability resolves.
    const balance=enabled&&Number.isFinite(soul)&&Number.isFinite(cost?.t)?' · 잔여 '+(soul-cost.t):'';
    put(copy,mk('h3','shadow-choice-name',info.title),
      mk('p','shadow-choice-desc',info.description),
      mk('p','shadow-choice-cost',shadowCostLabel(cost)+balance+limit));
    const trigger=btn('발동',()=>{if(enabled&&!replaying&&d.open)select(a);},'shadow-activate');
    trigger.disabled=!enabled;trigger.dataset.ability=k;trigger.dataset.action='shadow';
    trigger.setAttribute('aria-label',info.title+' 발동');
    if(!enabled)put(copy,mk('p','shadow-reason',reason));
    put(row,icon,copy,trigger);put(body,row);
  }
  body.scrollTop=0;
  if(!d.open)d.showModal();
}
function shadowTrigger(u,slot){
  return makeShadowTrigger(u.card.id,shadowEntries(u,slot),()=>openShadowPicker(slot,u.card.k));
}
function replayShadowTrigger(u,soul){
  const info=u?.shadowInfo;if(!info?.rows.length)return null;
  const rows=info.rows.map(r=>({...r,sh:info.all[r.k],a:null,reason:'전투 중 · 확인만 가능'}));
  return makeShadowTrigger(u.id,rows,()=>renderShadowPicker(u.id,rows,info.all,soul,()=>{}));
}
function makeShadowTrigger(id,rows,open){
  if(!rows.length)return null;
  const count=rows.filter(r=>r.a).length;
  const b=btn('',open,'shadow-trigger');
  b.dataset.shadowReady=String(count);b.dataset.shadowCount=String(rows.length);
  b.setAttribute('aria-label',name(id)+' 섀도우 스킬 '+rows.length+'개 · 사용 가능 '+count+'개');
  b.setAttribute('title','섀도우 능력');
  const mark=mk('span','shadow-emblem');
  mark.setAttribute('aria-hidden','true');
  if(rows.every(r=>r.reason==='이번 턴 사용함')){
    b.dataset.spent='1';b.setAttribute('aria-label',name(id)+' 섀도우 · 이번 턴 사용함');
    put(mark,mk('small','shadow-count','✓'));
  }
  else if(rows.length>1)put(mark,mk('small','shadow-count',rows.length));
  put(b,mark);return b;
}
// Only decorate a unit that still has the same public instance after its ability resolves.
function animateShadowActivation(events,key){
  if(!events.some(e=>e.e==='shadow'&&e.p===0)||key==null||!replayEnabled)return;
  const field=Array.from($('mine').children).find(e=>e.className==='field');
  const cell=Array.from(field?.children||[]).find(c=>c.children[0]?.dataset.publicKey===String(key));
  if(!cell)return;
  const layer=mk('div','field-shadow-fx battle-fx');layer.dataset.type='shadow';
  layer.setAttribute('aria-hidden','true');put(cell,layer);
  void optionalSprites().then(m=>m?.playSprite(layer,{fx:{type:'shadow'},cards:[]},750)).catch(()=>{});
  setTimeout(()=>layer.remove?.(),800);
}
function eventText(e) {
  // 허용 목록만 표시: 비공개 효과의 id, 원시 로그, 핸드/덱 이동 카드명은 노출하지 않는다.
  const p=who(e.p), card=()=>e.id?name(e.id):'카드';
  switch(e.e){
    case 'status':case 'statusGone':case 'statusFire':
      if(e.hidden||!e.name||![0,1].includes(e.p))return null;
      return p+(Number.isInteger(e.slot)?' '+(e.slot+1)+'번':'')+' · '+e.name+
        (e.e==='statusGone'?' 해제':e.e==='statusFire'?' 발동':' 적용'+(e.turns>0?' · '+e.turns+'턴':''));
    case 'controlSkip':
      if(e.p!==0)return null;
      return '컨트롤카드 · '+(e.reason==='ap'?'AP 1 미만':e.reason==='empty'?'지형 외 카드 없음':card()+' 비용 '+e.toCost+' · 최소 2소울 제한');
    case 'handFx':
      if(e.p===0&&e.skill==='신천지발견')return discoveryText(e,S.cards);
      if(e.p===0&&e.skill==='컨트롤카드')return '컨트롤카드 · '+card()+' 소울 '+e.fromCost+' → '+e.toCost;
      return e.p===0&&e.fromLv!=null&&e.toLv!=null?'내 핸드 '+card()+' 레벨 '+e.fromLv+' → '+e.toLv:null;
    case 'opening':return p+' 시작 핸드 '+e.n+'장';
    case 'turn':return e.turn+'턴 시작 · '+who(e.attacker)+' 공격';
    case 'phase':return phaseNames[e.phase]||null;
    case 'terrain': {
      const label=p+' 지형 배치 · '+card(), s=e.soul;
      const totals=e.p===0?s:publicTerrainSoul(e);
      return s?label+' · 소비('+costText(s.paid)+') · 생산('+productionText(s.produced)+')'+(s.bonus?' · 지형 보너스 +1':'')+(totals?' · 총 소울 '+totals.before+' → '+totals.after:''):label;
    }
    case 'summon':return p+(e.by==='effect'?' 효과 소환':' 직접 소환')+' · '+card();
    case 'equip':return p+' 아이템 장착 · '+card();
    case 'magicSet':return p+' 마법 배치'+(e.p===0?' · '+card():'');
    case 'enchantSet':return p+' 인챈트 배치'+(e.p===0?' · '+card():'');
    case 'magic':return p+' 마법 발동 · '+card();
    case 'transform':
    case 'magicMoved':
    case 'magicMade':return publicFieldChange(e,S.cards)?.info||null;
    case 'enchant':return who(e.owner)+' 인챈트 발동 · '+card();
    case 'skill':return logCardId(e,S.cards)?p+' '+card()+' · 특수능력 발동':null;
    case 'shadow':return p+' 섀도우 발동'+(e.name?' · '+e.name:'');
    case 'hero':return p+' 히어로 발동'+(e.name?' · '+e.name:'');
    case 'destroy':return p+' 필드 카드 파괴'+(e.p===0?' · '+card():'');
    case 'direct':return p+' 직접 피해 '+Math.abs(e.life);
    case 'hit':return p+' '+(e.slot+1)+'번 피해 '+e.dmg;
    case 'burn':return p+' 카드 소각'+(e.p===0?' · '+card():'');
    case 'burnField':return p+' 필드 카드 소각'+(e.p===0?' · '+card():'');
    case 'burnTerrain':return p+' 지형 카드 소각 · '+card();
    case 'shuffle':return p+' 셔플';
    case 'handSwap':return p+' 핸드 순서 변경';
    case 'fieldSwap':return p+' 필드 '+(e.slot+1)+' ↔ '+(e.to+1)+' 교환';
    case 'draw':return p+' '+e.n+'장 보충 · LIFE '+e.life;
    case 'upkeep':return p+' 유지비 '+e.up+' · LIFE '+e.life;
    case 'end':return (e.winner===0?'나 승리':e.winner===1?'상대 승리':'무승부');
    default:return null;
  }
}
// Replay only public, ordered engine events; no new random rolls or damage calculations.
const replayPhase = new Set(['enchant','battle']);
function hasReplay(events){
  return replayEnabled && !!$('combat-replay') && events.some(e=>e.e==='phase'&&replayPhase.has(e.phase));
}
function stopReplay(){skipReplay=true;window.battleMedia?.silence();releaseReplay?.();}
function pauseReplay(ms){
  return new Promise(resolve=>{
    let timer=null,remaining=ms,started=0,finished=false;
    function done(){
      if(finished)return;finished=true;clearTimeout(timer);releaseReplay=null;replayWaitSync=null;resolve();
    }
    function sync(){
      if(finished)return;
      if(replayModalOpen()){
        if(timer!=null){clearTimeout(timer);timer=null;remaining=Math.max(0,remaining-(performance.now()-started));}
      }else if(timer==null){
        started=performance.now();timer=setTimeout(done,remaining);
      }
    }
    replayWaitSync=sync;releaseReplay=done;sync();
  });
}
// Use only the existing public board and event snapshot, never the post-combat field or hidden hand.
function replaySource(v){
  const panel=$((v.field??v.p)===1?'enemy':'mine');
  const field=Array.from(panel.children).find(el=>el.className==='field');
  if(!field||v.slot==null)return {};
  // Spell animation comes from the actual enchanted slot, not the popup card.
  if(v.field!=null)return {origin:field.children[v.slot]};
  const at=Array.from(field.children).find(el=>Number(el.dataset.engineSlot)===v.slot)||field.children[v.slot];
  const tile=at?.children[0];
  const matches=el=>!!v.id&&el?.dataset.publicCard===v.id&&(v.key==null||el.dataset.publicKey===String(v.key));
  const visible=v.key!=null?Array.from(field.children).map(el=>el.children[0]).find(matches):matches(tile)?tile:null;
  if(visible)return {origin:visible,dim:visible};
  if(tile?.className.includes('field-hidden')&&(!v.id||v.action==='cast'||v.revealedSpell))return {origin:tile,dim:tile};
  return {origin:at};
}
// Replay the local hand at the same instant as the public board.
function updateHandTitle(title,hand){
  const count=title.children[1];
  count.replaceChildren();
  const changes=handSoulSummary(S,hand);
  if(changes)put(count,mk('span','hand-soul-summary',changes));
  put(count,mk('span','',hand.filter(Boolean).length+' / '+hand.length));
}
function showLocalHand(board){
  const hand=localHands.get(board);
  const row=Array.from($('mine').children).find(el=>el.className==='hand');
  if(!row||!hand)return;
  const title=Array.from($('mine').children).find(el=>el.className==='row-heading'&&el.children[0]?.textContent==='핸드');
  if(title)updateHandTitle(title,hand);
  row.replaceChildren(...hand.map((c,i)=>cardTile({p:0,zone:'hand',i},c)));
}
// Actions remain blocked until the actual act() result is rendered.
function showReplayBoard(board){
  closeStateInfo();
  if(!board)return;
  const feedback=captureFeedback($('battle'));
  replayBoard=board;
  if(replayHeroes.has(board))abilityList();
  showLocalHand(board);
  const enemyCount=publicHandCounts.get(board);
  const enemyRow=Array.from($('enemy').children).find(el=>el.className==='opponent-hand-row');
  if(enemyRow&&enemyCount!=null)syncOpponentHand(enemyRow.children[0],enemyRow.children[1],enemyCount,S.opt.hand);
  drawMap($('mini-map'),board);
  for(const P of board){
    const panel=$(P.p?'enemy':'mine');
    if(P.metrics){
      const summary=[...panel.children,...($('players-info')?.children||[])].find(el=>Number(el.dataset.summaryPlayer)===P.p);
      if(summary){
        const total=Array.from(summary.children).find(el=>el.className==='hand-total');
        const cards=P.p?publicHandCounts.get(board):localHands.get(board)?.filter(Boolean).length;
        if(total&&cards!=null)total.textContent='핸드 '+cards+'/'+S.opt.hand;
        const metrics=Array.from(summary.children).find(el=>el.className==='metrics');
        for(const cell of metrics.children){cell.children[1].textContent=P.metrics[cell.dataset.stat];if(cell.dataset.uxValue!=null)cell.dataset.uxValue=String(P.metrics[cell.dataset.stat]);}
        const chips=Array.from(summary.children).find(el=>el.className==='souls');
        const nextChips=soulChips(P.attributes,P.metrics.soul);
        chips.dataset.count=nextChips.dataset.count;
        chips.replaceChildren(...Array.from(nextChips.children));
      }
    }
    const row=Array.from(panel.children).find(el=>el.className==='field');
    const back=Array.from(panel.children).find(el=>el.className==='back-row');
    if(back?.children[0]){
      const grave=back.children[0];grave.children[1].textContent=P.grave+'장';
      grave.setAttribute('aria-label',(P.p?'상대':'내')+' 소각장 '+P.grave+'장');
    }
    if(P.back&&back?.children[1]){
      const lands=back.children[1];
      lands.replaceChildren(...P.back.map((c,i)=>terrainTile(P.p,i,c,true)));
      if(!P.back.length)put(lands,mk('span','muted','배치된 지형 없음'));
      const heading=Array.from(panel.children).find(el=>el.dataset.landPlayer===String(P.p));
      if(heading)heading.children[1].textContent=P.back.length+' / '+S.opt.backfield;
    }
    if(!row)continue;
    const old=new Map(Array.from(row.children).map(c=>c.children[0]).filter(t=>t?.dataset.publicKey!=null).map(t=>[t.dataset.publicKey,t.getBoundingClientRect?.()]));
    const cells=P.field.map((u,j)=>{
      const cell=mk('div','field-slot');cell.dataset.slotNumber=j+1;cell.dataset.engineSlot=u?.engineSlot??-1;
      if(u?.kind==='hidden'){
        const hidden=mk('div','back field-hidden');hidden.setAttribute('aria-label',(j+1)+'번 칸 비공개 카드');
        put(hidden,mk('span','hidden-symbol','◆'),mk('span','hidden-label',(j+1)+'번 뒷면'));put(cell,hidden);
      }else{
        const tile=mk('button','card'+(u?'':' empty'));tile.type='button';
        tile.dataset.zone='field';tile.dataset.index=j;tile.dataset.player=P.p;
        if(u){
          tile.dataset.publicCard=u.id;tile.dataset.publicKey=String(u.key);tile.dataset.cardType=S.cards[u.id]?.t||'';tagUXCard(tile,P.p,{id:u.id,k:u.key},'field',j);
          const view=replayStatusViews.get(u.view)||u.view;
          put(tile,cardPresentation==='simple'?simpleFace({id:u.id},view,view?.souls??u.souls,'',true):view?overlayFace({id:u.id},view):costFace({id:u.id},'art',u.souls));
          attachRareFoil(tile,u.id,u.key,{p:P.p,zone:'field',i:j});
        }else put(tile,mk('span','',j+1));
        put(cell,tile);
        if(u?.item){const item=mk('div','attached-item');put(item,costFace({id:u.item},'item-art',u.itemSouls),mk('span','',name(u.item)));put(cell,item);}
      }
      const ench=P.ench[j]||[];
      if(ench.length)attachEnchant(cell,P.p,j,ench,!!u,true);
      if(P.p===0){const trigger=replayShadowTrigger(u,P.metrics?.soul);if(trigger)put(cell,trigger);}
      return cell;
    });
    row.replaceChildren(...cells);
    if(!globalThis.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches)for(const cell of cells){
      const tile=cell.children[0],before=old.get(tile.dataset.publicKey),after=tile.getBoundingClientRect?.();
      if(!before||!after||!tile.animate||Math.abs(before.left-after.left)<1)continue;
      tile.animate([{transform:'translateX('+(before.left-after.left)+'px)'},{transform:'none'}],{duration:180/replaySpeed,easing:'ease-out'});
    }
  }
  applyFeedback($('battle'),feedback,performance.now(),1000/replaySpeed);
  replayInert(true);
}
let replaySources=[];
function clearReplaySources(){
  for(const el of replaySources){if(el.dataset.slotEffect==='1'||el.dataset.replayVacant==='1'){el.remove();continue;}delete el.dataset.replaySource;delete el.dataset.casting;}
  replaySources=[];
}
// The card has physically moved to the clash: keep its original geometry,
 // but display the numbered empty slot, not a dimmed duplicate.
function vacateReplaySource(tile){
  if(!tile||tile.dataset.replaySource||!tile.parentElement)return;
  const cell=tile.parentElement;
  const blank=mk('div','card empty replay-vacant');
  blank.dataset.replayVacant='1';
  blank.setAttribute('aria-label',(cell.dataset.slotNumber||'')+'번 빈 슬롯');
  put(blank,mk('span','',cell.dataset.slotNumber||''));
  tile.dataset.replaySource='1';put(cell,blank);replaySources.push(tile,blank);
}
function dockReplayControls(on){
  const stage=$('combat-replay'),header=stage?.querySelector?.('.replay-header');
  const sidebar=$('status')?.querySelector?.('.status-controls');
  const controls=header?.querySelector?.('.replay-controls')||sidebar?.querySelector?.('.replay-controls');
  if(!controls||!header)return;
  if(on&&$('battle').dataset.layout==='b'&&sidebar){sidebar.append(controls);controls.dataset.docked='1';}
  else {header.append(controls);delete controls.dataset.docked;}
}
const replayLocks=new Set();
// Never inert an ancestor of an allowed control. Lock the sibling contents
// instead, including freshly reconstructed snapshot tiles.
function replayInert(on){
  for(const el of replayLocks)el.removeAttribute('inert');
  replayLocks.clear();
  if(!on)return;
  const lock=el=>{if(el&&!el.hasAttribute('inert')){el.setAttribute('inert','');replayLocks.add(el);}};
  lock($('enemy'));lock($('turn-actions'));lock($('board-options'));
  for(const el of $('mine').children){
    if(el.className!=='field'){lock(el);continue;}
    for(const cell of el.children)for(const child of cell.children)if(!child.classList.contains('shadow-trigger'))lock(child);
  }
  for(const el of $('status').children){
    if(!el.classList.contains('status-controls')){lock(el);continue;}
    for(const child of el.children)if(!child.matches('.media-settings,.open-log,.mini-map,.open-hero,.replay-controls'))lock(child);
  }
  for(const el of $('battle-tools').children)if(el.id!=='log-panel'&&el.id!=='hero-panel')lock(el);
}
function hideReplay(){
  clearReplaySources();replayInert(false);dockReplayControls(false);
  replayBoard=null;replayLogLimit=null;
  for(const animation of pausedReplayAnimations)if(animation.playState==='paused')animation.play();
  pausedReplayAnimations.clear();
  closeShadowPicker();closeBoardPanel();if($('overview')?.open)$('overview').close();
  const stage=$('combat-replay');
  if(stage){stage.hidden=true;delete stage.dataset.coinPhase;delete stage.dataset.duelSide;$('replay-cards')?.replaceChildren();$('replay-effects')?.replaceChildren();}
  delete $('battle').dataset.replaying;
}
function syncActorShadow(el,v,board){
  el.querySelector('.shadow-trigger')?.remove();
  if(v.p!==0||v.action==='destroy')return;
  const {shown}=replayActorAt(v,board), trigger=replayShadowTrigger(shown,board?.[0]?.metrics?.soul);
  if(trigger)put(el,trigger);
}
function replayCard(v,snapshot,marks){
  const card=mk('div','replay-card');card.dataset.player=v.p;card.dataset.action=v.action||'';
  put(card,mk('p','replay-seat',who(v.p)+(v.slot!=null?' · '+(v.slot+1)+'번':'')));
  if(v.id){
    const view=replayStatusViews.get(snapshot)||snapshot||(v.stats?{stats:['ap','dp','hp'].map((key,i)=>{
      const delta=v.previous?.[i]!=null?v.stats[i]-v.previous[i]:0;
      return {key,value:v.stats[i],tone:delta>0?'up':delta<0?'down':'same',delta};
    }),statuses:[]}:null);
    const art=cardPresentation==='simple'?simpleFace({id:v.id},view,view?.souls??marks,'',true):view?overlayFace({id:v.id},view,'replay-art'):costFace({id:v.id},'replay-art',marks);
    put(card,art,mk('strong','',name(v.id)));
  }else if(v.hidden)put(card,mk('span','replay-hidden back','◆'));
  if(v.f){
    const coins=mk('div','replay-coins'+(v.rolled===false?' retained':' rolling'));
    if(!v.f.length)put(coins,mk('span','muted','코인 없음'));
    v.f.slice(0,5).forEach((n,i)=>{
      const c=mk('span','coin '+(n?'heads':'tails'));c.dataset.result=n?'heads':'tails';
      const scope=v.coinScopes?.[i], longName={ap:'공격력',dp:'방어력',hp:'체력'}, shortName={ap:'공',dp:'방',hp:'체'};
      const scopeText=scope?.map(k=>longName[k]).join('·');
      c.setAttribute('aria-label',(i+1)+'번 코인 '+(n?'앞면':'뒷면')+(scope?(' · '+(scopeText||'영향 없음')):''));
      c.title=(n?'앞면':'뒷면')+(scope?(' · '+(scopeText||'영향 없음')):'');
      // Separate moving disc from fixed, approved minimalist scope text.
      const mover=mk('span','coin-mover'),disc=mk('span','coin-disc');
      put(disc,mk('span','coin-face coin-result '+(n?'heads':'tails'),n?'앞':'뒤'),
        mk('span','coin-face coin-reverse '+(n?'tails':'heads'),n?'뒤':'앞'));
      put(mover,disc);put(c,mover);
      if(scope){
        const label=mk('span','coin-scope');label.setAttribute('aria-hidden','true');
        for(const k of scope){const sign=mk('span','coin-scope-stat',shortName[k]);sign.dataset.stat=k;put(label,sign);}
        if(scope.length)put(c,label);
      }
      put(coins,c);
    });
    if(v.f.length>5){
      const rest=v.f.slice(5), heads=rest.filter(Boolean).length;
      put(coins,mk('span','coin-extra','추가 '+rest.length+'개 (앞 '+heads+' · 뒤 '+(rest.length-heads)+')'));
    }
    put(card,coins);
    if(v.rolled===false&&v.f.length)put(card,mk('span','muted','이번 턴 판정 유지'));
  }
  return card;
}
// Decorative, event-driven effects: never change battle state or infer hidden card details.
export function battleEffect(frame){
  const f=frame.fx;if(!f)return null;
  const layer=mk('div','battle-fx');layer.dataset.type=f.type;
  if(f.attribute)layer.dataset.attribute=f.attribute;
  if(f.source!=null)layer.dataset.source=f.source;
  if(f.target!=null)layer.dataset.target=f.target;
  layer.dataset.paired=String(frame.cards.length>1||frame.duelSide!=null);
  if(f.counter)layer.dataset.counter='1';
  if(f.type==='start'){
    put(layer,mk('span','fx-start-line'),mk('strong','fx-start-title','Battle Start'));
  }else if(f.type==='cast'||f.type==='enchant'){
    // The approved elemental VFX replaces the legacy spell sprite entirely.
    // The element comes only from the already-public replay event.
    const attributes={'불':'fire','물':'water','숲':'forest','대지':'earth','금속':'metal','빛':'light','암흑':'dark'};
    const element=attributes[f.attribute]||'neutral';
    layer.classList.add('elemental-fx');layer.dataset.element=element;
    layer.setAttribute('aria-hidden','true');
    const orbit=mk('div','element-orbit');
    for(let i=0;i<3;i++)put(orbit,mk('span','element-ring ring-'+i));
    const count=element==='light'?4:element==='neutral'?5:element==='earth'?8:12;
    for(let i=0;i<count;i++){
      const p=mk('span','element-particle');
      const a=(i/count)*Math.PI*2-Math.PI/2;
      const radius=element==='light'?49:44+(i%3)*2;
      p.style.setProperty('--x',(50+Math.cos(a)*radius)+'%');
      p.style.setProperty('--y',(50+Math.sin(a)*radius)+'%');
      p.style.setProperty('--angle',(i/count*360)+'deg');
      p.style.setProperty('--phase',String(i/count));
      p.style.setProperty('--size',String(.65+(i%4)*.18));
      p.style.setProperty('--dx',(Math.cos(a)*18)+'px');
      p.style.setProperty('--dy',(Math.sin(a)*18)+'px');
      put(orbit,p);
    }
    put(layer,orbit);
  }else if(f.type==='hit'||f.type==='direct'){
    put(layer,mk('span','fx-trail'),mk('span','fx-burst'));
    if(Number.isFinite(f.damage))put(layer,mk('strong','fx-damage',f.stat+' '+(f.damage>0?'−'+f.damage:f.damage===0?'0':'+'+(-f.damage))));
  }else if(f.type==='destroy')put(layer,mk('span','fx-burst'));
  if(!['start','cast','enchant'].includes(f.type)){
    const sparks=mk('div','fx-sparks');
    for(let i=0;i<8;i++)put(sparks,mk('span','fx-spark'));
    put(layer,sparks);
  }
  return layer;
}
function syncReplaySpeed(){
  $('replay-speed').textContent='속도 '+replaySpeed+'×';
  $('replay-speed').setAttribute('aria-label',replaySpeed===1?'빠르게 재생':'일반 속도로 재생');
}
// Only compare public snapshots. A moving card keeps its key even if its slot changes.
function markCastSlot(v){
  const origin=replaySource(v).origin;
  if(!origin)return;
  origin.dataset.casting='1';replaySources.push(origin);
}
// Return surviving combatants before the next pair arrives. No guessed destination for a removed card.
async function returnPair(actors,next){
  if(!next?.board||globalThis.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches)return;
  let moving=false;
  for(const {el,v} of actors){
    if(!el.animate||v.key==null||v.action==='destroy'||v.action==='cast'||v.revealedSpell)continue;
    if(next.cards.some(c=>c.p===v.p&&c.key===v.key))continue;
    const i=next.board[v.p]?.field.findIndex(u=>u?.key===v.key&&u.id===v.id);
    if(!(i>=0))continue;
    const row=Array.from($(v.p?'enemy':'mine').children).find(e=>e.className==='field');
    const a=el.getBoundingClientRect(),b=row?.children[i]?.getBoundingClientRect?.();
    if(!a.width||!b?.width)continue;
    const dx=b.left+b.width/2-a.left-a.width/2,dy=b.top+b.height/2-a.top-a.height/2;
    el.animate([{transform:'translate(0,0)'},{transform:'translate('+dx+'px,'+dy+'px) scale('+b.width/a.width+')'}],
      {duration:220/replaySpeed,easing:'ease-in-out',fill:'forwards'});
    moving=true;
  }
  if(moving)await pauseReplay(220/replaySpeed);
}
async function playReplay(events,id){
  closeCardZoom();closeShadowPicker();closeEnchantPicker();if($('detail').open)$('detail').close();
  const stage=$('combat-replay');skipReplay=false;replaying=true;
  const frames=replayFrames(events,S.cards,localHands);
  if(!frames.length){replaying=false;return;}
  closeBoardPanel();
  if($('overview')?.open)$('overview').close();
  syncReplaySpeed();stage.hidden=false;$('battle').dataset.replaying='1';dockReplayControls(true);
  const phase=$('status')?.querySelector?.('.phase');if(phase){phase.textContent='전투 중';phase.title='전투 연출 중';phase.setAttribute('aria-label',phase.title);}
  replayInert(true);
  let previous=new Set(),previousBoard=null,spellVisual=null,spellSpriteAPI=null;
  void optionalSprites().then(m=>{spellSpriteAPI=m;}).catch(()=>{});
  const logStart=S.log.length-events.length, eventByBoard=new Map(events.map((e,i)=>[e.board,i]));
  replayLogLimit=logStart;
  updateBattleLog();
  available=[];
  try{
    for(const [index,f] of frames.entries()){
      if(id!==gameId||skipReplay)break;
      spellVisual?.remove();spellVisual=null;
      clearReplaySources();
      const frameSpeed=replaySpeed,reducedMotion=!!globalThis.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches;
      const toss=freshCoinRoll(f)&&!reducedMotion;
      const striking=['hit','direct'].includes(f.kind),casting=f.kind==='magic',deferred=!!f.beforeBoard&&(toss||striking);
      const initialBoard=deferred?f.beforeBoard:f.board;
      stage.dataset.kind=f.kind;stage.dataset.speed=frameSpeed;
      if(f.duelSide!=null)stage.dataset.duelSide=f.duelSide;else delete stage.dataset.duelSide;
      if(toss)stage.dataset.coinPhase='arrival';else delete stage.dataset.coinPhase;
      $('replay-title').textContent=f.title;$('replay-info').textContent=striking&&deferred?'':f.info;
      $('replay-progress').textContent=(index+1)+' / '+frames.length;
      // For a destroyed unit, capture its old position before replacing the field.
      // The grave/compacted field is rendered immediately, even while its death animation plays.
      const removed=f.kind==='destroy';
      const oldOrigins=removed?new Map(f.cards.map(v=>[v,replaySource(v).origin?.getBoundingClientRect?.()])):new Map();
      showReplayBoard(initialBoard);
      if(f.spellSource)vacateReplaySource(replaySource(f.spellSource).dim);
      const eventIndex=eventByBoard.get(f.board);
      if(eventIndex!=null)replayLogLimit=logStart+eventIndex+(deferred||casting||f.kind==='magic-pair'?0:1);
      updateBattleLog();
      if(!removed&&!toss&&!striking&&!casting&&f.kind!=='magic-pair'&&f.kind!=='enchant'&&f.kind!=='spell-result')window.battleMedia?.effect(f.kind==='coin'?{...f,coinStage:'result'}:f,frameSpeed);
      // An enchant remains attached to its physical slot; a spell is shown only at the clash.

      const cards=f.cards.slice().sort((a,b)=>a.p-b.p);
      const actors=cards.map(v=>{
        const key=[v.p,v.key??v.slot,v.id].join(':');
        // A destroyed card has already left the current public board.
        const board=v.action==='destroy'?previousBoard:initialBoard;
        const {shown,marks}=replayActorAt(v,board);
        const {origin,dim}=v.action==='destroy'?{}:replaySource(v);
        const el=mk('div','replay-actor');el.dataset.player=v.p;
        const visual=deferred?replayActorBefore(v,board):v;
        const face=replayCard(striking||casting?{...visual,action:''}:visual,shown?.view,marks);
        if(!deferred&&previousBoard&&v.action!=='destroy')flashActorStats(face,replayActorAt(v,previousBoard).shown?.view?.stats,performance.now(),500/frameSpeed);
        if(previous.has(key)&&!v.action&&face.style)face.style.animation='none';
        put(el,face);vacateReplaySource(dim);
        syncActorShadow(el,v,board);
        return {el,key,v,face,origin,dim,oldRect:oldOrigins.get(v)};
      });
      $('replay-cards').replaceChildren(...actors.map(a=>a.el));
      const effect=battleEffect(f);const effects=$('replay-effects');
      if(effect?.classList.contains('elemental-fx'))effect.style.setProperty('--element-duration', (f.ms/frameSpeed)+'ms');
      const slotOrigin=f.slotCast?replaySource(f.slotCast).origin:null;
      if(f.slotCast&&slotOrigin&&effect){
        effect.classList.add('slot-enchant-fx');effect.dataset.slotEffect='1';
        effect.setAttribute('aria-hidden','true');put(slotOrigin,effect);replaySources.push(effect);
      }
      // Keep the destruction sprite attached to the dying actor, not the
      // approximate centre of the clash. The live face and one effect share
      // the same rectangle; the actor remains in place until the frame ends.
      const destroyedActor=removed?actors.find(a=>a.v.action==='destroy'):null;
      if(destroyedActor&&effect){
        effect.classList.add('destroy-local-fx');put(destroyedActor.el,effect);
      }
      effects?.replaceChildren(...(!striking&&!casting&&!f.slotCast&&!destroyedActor&&effect?[effect]:[]));
      if(f.kind==='enchant')window.battleMedia?.effect(f,frameSpeed);
      // Update the whole public board and the central readouts together at the reveal point.
      // Retain the animated actor and coin nodes: replacing them would restart the lunge/roll.
      const reveal=()=>{
        if(!deferred)return;
        clearReplaySources();showReplayBoard(f.board);
        for(const {v,face,el} of actors){
          const {shown,marks}=replayActorAt(v,f.board);
          const next=replayCard(v,shown?.view,marks);
          const coins=face.querySelector('.replay-coins');
          const children=Array.from(next.children).filter(el=>!el.classList.contains('replay-coins'));
          face.replaceChildren(...children,...(coins?[coins]:[]));
          flashActorStats(face,replayActorAt(v,initialBoard).shown?.view?.stats,performance.now(),500/frameSpeed);
          const {dim}=replaySource(v);vacateReplaySource(dim);syncActorShadow(el,v,f.board);
        }
        if(eventIndex!=null)replayLogLimit=logStart+eventIndex+1;
        updateBattleLog();
        $('replay-info').textContent=f.info;
      };
      // FLIP-style entrance: the public card travels from its on-board slot into the inline clash.
      // Each continuing combatant stays at the clash rather than jumping back on every hit/coin.
      let arrivalMs=0,clashMoved=false;
      for(const {el,key,v,origin,dim,oldRect} of actors){
        if(v.action!=='destroy'&&!previous.has(key)&&dim&&['coin','hit','direct','magic','magic-pair'].includes(f.kind))clashMoved=true;
        // Destruction is drawn only by its FX, never by an entrance/scale flight.
        if(v.action==='destroy'||previous.has(key)||reducedMotion)continue;
        if(toss||striking||casting)arrivalMs=Math.max(arrivalMs,240);
        if((!oldRect&&!origin?.getBoundingClientRect)||!el.animate)continue;
        const a=oldRect||origin.getBoundingClientRect(),b=el.getBoundingClientRect();
        if(!a.width||!b.width||!b.height)continue;
        const x=a.left+a.width/2-b.left-b.width/2,y=a.top+a.height/2-b.top-b.height/2;
        const scale=Math.max(.35,Math.min(1.4,a.width/b.width));
        const flightMs=Math.min(COIN_TIMING.arrival,f.ms*.48);
        el.animate([{transform:'translate('+x+'px,'+y+'px) scale('+scale+')',opacity:.65},{transform:'none',opacity:1}],
          {duration:flightMs/frameSpeed,easing:'cubic-bezier(.2,.8,.2,1)'});
        if(toss||striking||casting)arrivalMs=Math.max(arrivalMs,flightMs);
      }
      if(clashMoved)window.battleMedia?.effect({kind:'clashMove'});
      previousBoard=f.board;
      previous=new Set(actors.map(a=>a.key));
      const duration=f.kind==='phase-enchant'?850:f.kind==='phase-battle'?1100:f.ms;
      const playEffect=(ms=duration)=>{if(effect&&!effect.classList.contains('elemental-fx'))void optionalSprites().then(m=>m?.playSprite(effect,f,ms/frameSpeed)).catch(()=>{});};
      // Preserve the approved casting aura and use a separate layer for the
      // confirmed targets. All waits share the replay clock (pause/skip/speed).
      const playSpellSequence=async()=>{
        if(!f.spellTargets?.length||reducedMotion||!spellSpriteAPI?.beginSpellImpact||!spellSpriteAPI.hasSpellImpact?.(f)){
          await pauseReplay(duration/frameSpeed);return;
        }
        const windup=Math.round(duration*.38),flight=Math.round(duration*.22),impact=duration-windup-flight;
        await pauseReplay(windup/frameSpeed);
        if(id!==gameId||skipReplay)return;
        const source=slotOrigin||actors.find(a=>a.v.action==='cast')?.face;
        const cardArt=el=>el?.querySelector?.('.card-face')||el?.querySelector?.('.replay-art')||el;
        const targets=f.spellTargets.flatMap(t=>{
          const actor=actors.find(a=>a.v.p===t.p&&(t.key!=null?a.v.key===t.key&&a.v.id===t.id:t.hidden&&a.v.slot===t.slot&&a.v.revealedSpell));
          if(actor)return [cardArt(actor.face)];
          const {dim}=replaySource(t);
          return dim?[dim]:[];
        });
        try{spellVisual=spellSpriteAPI.beginSpellImpact($('battle'),f,cardArt(source),targets,flight/frameSpeed);}catch{/* Optional graphics. */}
        if(!spellVisual){await pauseReplay((flight+impact)/frameSpeed);return;}
        await pauseReplay(flight/frameSpeed);
        if(id!==gameId||skipReplay)return;
        try{spellVisual.impact(impact/frameSpeed);}catch{/* Optional graphics. */}
        await pauseReplay(impact/frameSpeed);
        spellVisual.remove();spellVisual=null;
      };
      if(removed){
        // A late sprite would start mid-burst. Use only a ready sprite, or
        // the single CSS fallback already attached, and play de once.
        try{if(effect)void spellSpriteAPI?.playSprite?.(effect,f,duration/frameSpeed)?.catch(()=>{});}catch{/* CSS fallback */}
        window.battleMedia?.effect(f,frameSpeed);
      }else if(!striking&&!casting)playEffect();
      if(toss){
        // Newly arriving cards land first. Then every freshly rolled coin starts;
        // the actual result stays visible briefly before the next engine event.
        if(arrivalMs)await pauseReplay((arrivalMs+COIN_TIMING.settle)/frameSpeed);
        if(id!==gameId||skipReplay)break;
        stage.dataset.coinPhase='toss';
        window.battleMedia?.effect(f,frameSpeed);
        await pauseReplay((COIN_TIMING.spin+COIN_TIMING.stagger)/frameSpeed);
        if(id!==gameId||skipReplay)break;
        stage.dataset.coinPhase='result';reveal();window.battleMedia?.effect({...f,coinStage:'result'},frameSpeed);
        await pauseReplay(COIN_TIMING.hold/frameSpeed);
      }else if(casting){
        // Move the spell into the clash before starting its cast visuals and sound.
        if(arrivalMs)await pauseReplay(arrivalMs/frameSpeed);
        if(id!==gameId||skipReplay)break;
        for(const {v,face} of actors)face.dataset.action=v.action||'';
        effects?.replaceChildren(...(effect?[effect]:[]));playEffect();window.battleMedia?.effect(f,frameSpeed);
        if(eventIndex!=null)replayLogLimit=logStart+eventIndex+1;
        updateBattleLog();
        await playSpellSequence();
      }else if(striking){
        // Start the attack after any new actor reaches the clash; reveal at the lunge contact.
        if(arrivalMs)await pauseReplay(arrivalMs/frameSpeed);
        if(id!==gameId||skipReplay)break;
        for(const {v,face} of actors)face.dataset.action=v.action||'';
        const contact=reducedMotion?IMPACT_TIMING.reduced:IMPACT_TIMING.contact;
        await pauseReplay(contact/frameSpeed);
        if(id!==gameId||skipReplay)break;
        reveal();
        effects?.replaceChildren(...(effect?[effect]:[]));
        playEffect(Math.max(0,duration-contact));window.battleMedia?.effect(f,frameSpeed);
        await pauseReplay(Math.max(0,duration-contact)/frameSpeed);
      }else if(f.kind==='enchant')await playSpellSequence();
      else await pauseReplay((freshCoinRoll(f)?COIN_TIMING.hold:duration)/frameSpeed);
      if(id===gameId&&!skipReplay)await returnPair(actors,frames[index+1]??{board:f.board,cards:[]});
    }
  }finally{spellVisual?.remove();if(id===gameId){hideReplay();replaying=false;}}
}
function replayToggle(){
  const b=btn(replayEnabled?'전투 연출 켜짐':'전투 연출 꺼짐',()=>{
    replayEnabled=!replayEnabled;b.textContent=replayEnabled?'전투 연출 켜짐':'전투 연출 꺼짐';
    b.setAttribute('aria-pressed',String(replayEnabled));
  },'replay-toggle');b.dataset.control='replay';b.setAttribute('aria-pressed',String(replayEnabled));return b;
}
function sizeToggle(){
  const b=btn('',()=>{cardSize=cardSize==='large'?'compact':'large';sync();},'size-toggle');
  const sync=()=>{
    $('battle').dataset.cardSize=cardSize;
    b.textContent=cardSize==='large'?'카드 작게':'카드 크게';
    b.setAttribute('aria-label',cardSize==='large'?'한 화면에 더 많이 보기':'카드 크게 보기');
  };
  b.dataset.control='card-size';sync();return b;
}
function presentationToggle(){
  const b=btn(cardPresentation==='simple'?'카드 표시: 개선형':'카드 표시: 원본형',()=>{
    if(replaying)return;
    cardPresentation=cardPresentation==='simple'?'original':'simple';
    try{localStorage.setItem('myfa.cardPresentation',cardPresentation);}catch{}
    render();
  },'presentation-toggle');
  b.dataset.control='card-presentation';b.disabled=replaying;return b;
}
// Public occupancy only. The opposing hand is a count, never actual positions.
function occupancy(P,p,localHand=P.hand){
  const field=P.field.map((u,i)=>[!!u,!!P.ench?.[i]?.length]);
  const hand=localHand?.map(c=>[!!c,false])||[];
  if(p){const count=hand.filter(([on])=>on).length;hand.forEach((v,i)=>v[0]=i<count);field.reverse()}
  return p?[['핸드',hand],['필드',field]]:[['필드',field],['핸드',hand]];
}
function drawMap(root,board){
  if(!root)return;
  root.replaceChildren();
  for(const p of [1,0]){
    const P=board?board.find(q=>q.p===p):S.players[p];
    if(!P)continue;
    const group=mk('div','map-side');group.dataset.side=p;
    if(root.id==='map-large')put(group,mk('h3','',who(p)));
    const hand=board?(p?Array.from({length:S.opt.hand},(_,i)=>i<publicHandCounts.get(board)):localHands.get(board)):P.hand;
    for(const [title,bits] of occupancy(P,p,hand)){
      if(!bits.length)continue;
      const row=mk('div','map-line'),dots=mk('div','map-dots');
      for(const [on,ench] of bits)put(dots,mk('i','map-dot'+(on?' filled':'')+(ench?' enchanted':'')));
      if(root.id==='map-large')put(row,mk('span','',title));
      put(row,dots);
      if(root.id==='map-large')put(row,mk('span','',bits.filter(x=>x[0]).length+' / '+bits.length));
      put(group,row);
    }
    put(root,group);
  }
}
function visibleBattleLog(){return replaying&&replayLogLimit!=null?S.log.slice(0,replayLogLimit):S.log;}
let logFilter='전체';
const logTypes={
  전투:['hit','direct','destroy','skill','shadow','hero','summon','equip'],
  마법:['magic','magicSet','magicMoved','magicMade','enchant','enchantSet'],
  상태:['status','statusFire','statusGone','transform'],
  소울:['terrain','burnTerrain','upkeep','handFx','controlSkip']
};
function turnGroups(events,filter){
  let turn=1;
  const groups=new Map();
  for(const e of events){
    if(e.hidden)continue;
    if(e.e==='turn')turn=e.turn;
    if(!groups.has(turn))groups.set(turn,{turn,rows:[]});
    const group=groups.get(turn);
    if(e.e==='turn'){group.attacker=e.attacker;continue;}
    if(filter!=='전체'&&!logTypes[filter].includes(e.e))continue;
    const label=eventText(e);
    if(label)group.rows.push({e,label,turn,id:logCardId(e,S.cards)});
  }
  return [...groups.values()].filter(g=>g.rows.length).reverse();
}
function updateBattleLog(){
  refreshOverview();
  if(boardMode()&&$("log-panel")?.parentElement!==$('board-content'))return;
  const tabs=$('log-tabs'),list=$('events'),detail=$('log-detail');
  tabs?.replaceChildren(...['전체',...Object.keys(logTypes)].map(key=>{
    const tab=btn(key,()=>{logFilter=key;uxLogSelection=null;updateBattleLog();list.scrollTop=0;});
    tab.setAttribute('aria-pressed',String(key===logFilter));return tab;
  }));
  const groups=turnGroups(visibleBattleLog(),logFilter);
  const rows=groups.flatMap(g=>g.rows);
  const selected=rows.find(x=>x.id&&x.e===uxLogSelection)||groups[0]?.rows.find(x=>x.id);
  if(detail){detail.hidden=!selected;if(selected)showLogDetail(detail,selected);}
  let active;
  list.replaceChildren(...groups.map((g,index)=>{
    const li=mk('li'),fold=mk('details'),body=mk('div','turn-events');
    fold.open=index===0||g.turn===selected?.turn;
    const title=g.turn+'턴'+(g.attacker==null?'':' · '+(g.attacker===0?'내':'상대')+' 공격');
    put(fold,mk('summary','',title),body);put(li,fold);
    function fill(){
      if(!fold.open||body.childElementCount)return;
      for(const x of g.rows){
        if(!x.id){put(body,mk('p','',x.label));continue;}
        const button=btn('',()=>{
          active?.setAttribute('aria-pressed','false');active=button;
          button.setAttribute('aria-pressed','true');uxLogSelection=x.e;
          showLogDetail(detail,x);detail.scrollTop=0;
        },'ux-log-button');
        if(x===selected)active=button;
        button.setAttribute('aria-pressed',String(x===selected));
        put(button,img(x.id,'spell-thumb'),mk('span','',x.label));put(body,button);
      }
    }
    fill();fold.addEventListener('toggle',fill);return li;
  }));
  if(!groups.length)put(list,mk('li','','표시할 기록이 없습니다.'));
}
function showLogDetail(root,{id,label,turn}){
  root.hidden=false;root.replaceChildren();
  const d=S.cards[id];if(!d)return;
  put(root,mk('h3','',turn+'턴 · '+name(id)),img(id,'ux-log-art'),mk('p','',label||'마법 발동'));
  if(cardEffectText[id])put(root,mk('p','detail-effect',cardEffectLabel(d.t,cardEffectText[id])));
  for(const line of cardNoteLines(d,cardNotes[id]))put(root,mk('p','detail-note',line));
}
function enemySpells(){
  let turn=1;const out=[];
  for(const e of visibleBattleLog()){
    if(e.e==='turn')turn=e.turn;
    if(e.e==='magic'&&e.p===1&&logCardId(e,S.cards))out.push({turn,id:e.id,e});
  }
  return out.reverse();
}
function refreshOverview(){
  const list=$('spell-list');if(!list)return;
  const spells=enemySpells();
  $('spell-log-open').textContent='상대 마법 기록 · '+spells.length;
  if(!$('overview').open)return;
  drawMap($('map-large'),replaying?replayBoard:null);
  list.replaceChildren();
  if(!spells.length)put(list,mk('li','muted','상대가 발동한 마법이 없습니다.'));
  for(const x of spells){
    const {turn,id}=x,row=mk('li','spell-event');
    const b=btn('',()=>showLogDetail($('overview-spell-detail'),x),'ux-log-button');
    put(b,mk('span','',turn+'턴'),img(id,'spell-thumb'),mk('strong','',name(id)));put(row,b);put(list,row);
  }
  const detail=$('overview-spell-detail');if(detail&&!spells.length)detail.hidden=true;
}
function openOverview(){
  const d=$('overview');if(!d||!S)return;
  if(!d.open){d.showModal();$('overview-spell-detail').hidden=true;}
  refreshOverview();d.scrollTop=0;
}
$('spell-log-open')?.addEventListener('click',openOverview);
$('overview-close')?.addEventListener('click',()=>$('overview').close());
function render(feedback={}) {
  closeStateInfo();
  if(!S)return 0;
  const root=$('battle'),sameGame=uxGame===gameId;
  if(!sameGame){uxGame=gameId;uxTurn=null;uxLogSelection=null;logFilter='전체';root.querySelectorAll?.('.ux-turn-sweep,.ux-motion-ghost')?.forEach(e=>e.remove());}
  const before=sameGame?captureFeedback(root):null;
  const moveBefore=sameGame&&feedback.events?captureMoves(root):null;
  const previousTurn=uxTurn;uxTurn=S.turn;
  if($('shadow-picker')?.open)closeShadowPicker();
  if($('enchant-picker')?.open)closeEnchantPicker();
  const planning=!failed&&!busy&&S.phase!=='over'&&actor(S)===0;
  root.dataset.planning=String(planning);
  available=planning?appActions(S):[];
  if(S.phase==='over')closeBoardPanel();
  const over=S.phase==='over', mineRole=over?'over':role(S,0);
  const turnRole=mk('strong','turn-role '+mineRole,over?'대전 종료':mineRole==='atk'?'내 공격턴':'내 방어턴');
  const fullPhase=over?'대전 종료':phaseNames[S.phase]+' · '+who(actor(S))+(busy?' · 컴퓨터 행동 중':failed?' · 오류로 중단':'');
  const phase=mk('span','phase',over?'대전 종료':failed?'오류로 중단':busy&&actor(S)===1?'상대 생각 중':boardMode()?phaseNames[S.phase]:fullPhase);
  phase.title=fullPhase;phase.setAttribute('aria-label',fullPhase);
  const primary=mk('div','turn-banner');put(primary,mk('span','turn-number',S.turn+'턴'),turnRole,phase);
  const controls=mk('div','status-controls'),options=$('board-options'),restartButton=$('restart');
  const board=boardMode();
  if(board)$('battle').dataset.layout='b';else delete $('battle').dataset.layout;
  if(options){
    options.hidden=!board;
    if(!board&&$('restart').parentElement===options)$('battle-tools').append($('restart'));
    options.replaceChildren();
  }
  const settings=board?options:controls;
  put(settings,mk('span','muted','난이도 '+levels[level]),sizeToggle(),presentationToggle(),replayToggle());
  if(board)put(settings,restartButton);
  const mini=btn('',openOverview,'mini-map');mini.id='mini-map';
  mini.setAttribute('aria-label','카드 배치와 상대 마법 기록 보기');mini.setAttribute('aria-haspopup','dialog');
  drawMap(mini);
  if(board)put(controls,mini,btn('전투 기록',()=>showBoardPanel('log-panel','전투 기록'),'open-log'));
  if(window.battleMedia)put(controls,btn('설정',()=>window.battleMedia.open(),'media-settings'));
  if(!board)put(controls,mini);
  if(board){
    const hero=btn('히어로 능력',()=>showBoardPanel('hero-panel','히어로 능력'),'open-hero');
    put(controls,hero,$('turn-actions'));
  }else if($('turn-actions').parentElement&&$('turn-actions').parentElement!==$('battle'))$('battle').append($('turn-actions'));
  $('status').replaceChildren(primary,controls);
  refreshOverview();
  $('players-info').replaceChildren();$('players-info').hidden=!wideDetail?.matches;
  side(1);side(0);
  $('turn-actions').replaceChildren();
  for(const a of available.filter(a=>a.t==='ready'||a.t==='shuffle'))put($('turn-actions'),actionButton(a));
  if(over){const leave=btn('대전 종료',restart,'primary');leave.dataset.action='exit';put($('turn-actions'),leave);}
  else if(!available.length){const wait=btn(busy?'컴퓨터 행동 중…':'준비 불가',()=>{},'primary waiting');wait.disabled=true;put($('turn-actions'),wait);}
  if(swapSource!=null)put($('turn-actions'),btn('교환 선택 취소',()=>{swapSource=null;render();}));
  abilityList();
  updateBattleLog();
  if(wideDetail?.matches && $('detail').open && detailRef){
    if((cardAt(detailRef)?.k??null)!==detailKey || S.phase==='over'){closeCardZoom();$('detail').close();}
    else openDetail(detailRef);
  }
  const result=$('result');result.hidden=S.phase!=='over';
  if(!result.hidden){
    window.battleMedia?.finish?.();
    const facts=resultFacts(S);
    const reason={life:'라이프 판정',nodraw:'덱 보충 판정'}[[...S.log].reverse().find(e=>e.e==='end')?.why]||'엔진 종료 판정';
    result.dataset.outcome=S.winner===0?'win':S.winner===1?'loss':'draw';
    result.replaceChildren(mk('h2','',facts.title),mk('p','',reason+' · LIFE '+facts.life.join(' / ')));
    const portrait=root.querySelector?.('.battle-portrait:not([hidden]) img');
    if(portrait?.naturalWidth){
      const bg=Number(portrait.src.match(/BG(\d+)\//)?.[1]||0);
      for(const side of ['left','right']){
        const picture=mk('div','result-art '+side);
        const art=mk('img');art.alt='';art.src=side==='left'?portrait.src:asset('ui/BG'+((bg+12)%24)+'/000_800x600.webp');
        art.addEventListener('error',()=>picture.remove());put(picture,art);put(result,picture);
      }
    }
    const stats=mk('div','ux-result-stats');
    const spells=S.log.filter(e=>e.e==='magic'&&e.p===0&&!e.hidden).length;
    for(const [label,val] of [['전투 턴',facts.turn],['상대 유닛 파괴',facts.destroyed],['내 마법 사용',spells]]){
      const chip=mk('div','ux-detail-chip');put(chip,mk('span','',label),mk('strong','',val));put(stats,chip);
    }
    const actions=mk('div','ux-result-actions');
    put(actions,btn('전투 기록',()=>showBoardPanel('log-panel','전투 기록',true)),btn('동일 덱 재대전',()=>{restart();start();},'primary'));
    put(result,stats,actions,btn('대기 화면으로',restart,'ux-result-exit'));
  }
  applyFeedback(root,before);
  if(previousTurn!=null&&S.turn>previousTurn&&!over){
    root.querySelector?.('.ux-turn-sweep')?.remove();
    const sweep=mk('div','ux-turn-sweep '+mineRole,S.turn+'턴  ·  '+(mineRole==='atk'?'공격 준비':'방어 준비'));
    sweep.setAttribute('aria-hidden','true');put(root,sweep);setTimeout(()=>sweep.remove(),800);
  }
  let motion=0;
  if(moveBefore){
    const events=feedback.events,allowed=['summon','magicSet','terrain','equip','enchantSet','burn','burnField','burnTerrain','handSwap','fieldSwap','draw'];
    const drawSides=events.filter(e=>e.e==='draw'&&e.n>0).map(e=>e.p);
    if(events.some(e=>allowed.includes(e.e)))motion=animateMoves(root,moveBefore,{drawSides,drawOnly:feedback.played});
    const a=feedback.a,zones={burn:'hand',burnField:'field',burnTerrain:'back',enchant:'hand'},zone=zones[a?.t];
    if(!feedback.played&&zone&&events.some(e=>e.e===(a.t==='enchant'?'enchantSet':a.t)&&e.p===feedback.side)){
      const src=[...moveBefore.cards.entries()].find(([,v])=>v.p===feedback.side&&v.zone===zone&&v.index===(a.h??a.slot));
      if(src&&!captureMoves(root).cards.has(src[0])){
        const dest=feedback.enchantDest;
        const target=a.t==='enchant'?(dest&&$(dest.field?'enemy':'mine').querySelector('.field-slot[data-engine-slot="'+dest.slot+'"]')):root.querySelector('.grave-zone[data-grave-player="'+feedback.side+'"]');
        motion=Math.max(motion,animateToAnchor(root,src[1],target));
      }
    }
  }
  return motion;
}
function restart() {
  closeStateInfo();
  closeBoardPanel();
  if($('overview')?.open)$('overview').close();
  window.battleMedia?.stop();
  if($('board-options'))$('board-options').hidden=true;
  archiveCall(()=>archive.finish(S?.phase==='over'?'complete':'abandoned',S));
  gameId++; closeCardZoom();closeShadowPicker();closeEnchantPicker();stopReplay();hideReplay();replaying=false;S=null; busy=failed=false; available=[]; swapSource=null; detailRef=null; detailKey=null;
  if($('detail').open)$('detail').close();
  $('battle').hidden=true;$('setup').hidden=false;$('error').hidden=true;
  window.scrollTo(0,0);
}
// Actual UI button clicks use the user-confirmed button cue, not placement sounds.
document.addEventListener?.('click',e=>{
  const button=e.target?.closest?.('button');
  if(!button||button.disabled||button.closest('[inert]')||button.matches('.card,.terrain-card,.attached-item')||button.dataset.action&&button.dataset.action!=='ready')return;
  window.battleMedia?.button();
},true);
document.addEventListener?.('pointerdown',e=>{
  if(!e.target?.closest?.('#state-info, .frame-states, .unit-badges, .attached-item, .enchant-trigger'))closeStateInfo();
},true);
document.addEventListener?.('keydown',e=>{if(e.key==='Escape'&&!$('state-info')?.hidden){e.stopPropagation();closeStateInfo();}},true);
window.addEventListener?.('resize',closeStateInfo);
window.addEventListener?.('scroll',e=>{if(!e.target?.closest?.('#state-info'))closeStateInfo();},true);
$('start-form').addEventListener('submit',e=>{e.preventDefault();start();});
$('close-detail').addEventListener('click',()=>{closeCardZoom();$('detail').close();});
$('close-card-zoom')?.addEventListener('click',closeCardZoom);
$('close-shadow-picker')?.addEventListener('click',closeShadowPicker);
$('close-enchant-picker')?.addEventListener('click',closeEnchantPicker);
$('enchant-picker')?.addEventListener('cancel',e=>{e.preventDefault();closeEnchantPicker();});
$('shadow-picker')?.addEventListener('cancel',e=>{e.preventDefault();closeShadowPicker();});
$('card-zoom')?.addEventListener('click',e=>{if(e.target===$('card-zoom'))closeCardZoom();});
$('card-zoom')?.addEventListener('cancel',e=>{e.preventDefault();closeCardZoom();});
function updateBoardLayout(){
  if(!S)return;
  closeBoardPanel();closeCardZoom();if(replaying)return;
  const d=$('detail');if(d.open&&detailRef){d.close();openDetail(detailRef);}
  render();
}
wideDetail?.addEventListener('change',updateBoardLayout);
if(boardQuery!==wideDetail)boardQuery?.addEventListener('change',updateBoardLayout);
$('restart').addEventListener('click',()=>{if(S?.phase==='over'||failed||confirm('진행 중인 대전을 끝내고 새로 시작할까요?'))restart();});
$('skip-replay')?.addEventListener('click',stopReplay);
$('replay-speed')?.addEventListener('click',()=>{replaySpeed=replaySpeed===1?2:1;syncReplaySpeed();});
$('battle')?.addEventListener('keydown',e=>{if(replaying&&e.key==='Escape'&&e.target?.closest?.('#combat-replay,.replay-controls')){e.preventDefault();stopReplay();}});
$('archive-connect')?.addEventListener('click',()=>{
  const input=$('archive-token');const value=input?.value||'';if(input)input.value='';
  archive.connect(value);
});
$('archive-disconnect')?.addEventListener('click',()=>archive.disconnect());
$('archive-retry')?.addEventListener('click',()=>archive.flush());
$('archive-link')?.setAttribute('href',replayDirectory);
globalThis.addEventListener?.('online',()=>archive.flush());
load();

