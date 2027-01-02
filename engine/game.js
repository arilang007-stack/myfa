import { clearEquipCost } from './shadow_helpers.js';
// 판 진행 엔진 (1단계: 지형·유닛·일반공격·라이프 룰 / 2단계: 마법·아이템·인첸트 흐름, 효과 실행은 3단계)
// 화면 코드 없음. newGame → legalActions / act 반복. act는 "일어난 일" 목록을 돌려줌.
import { EQUIP_FREE } from './data/equip-free.js';
import { KEEP_ITEM } from './data/keep-item.js';
// 직접 장착할 때만 나가는 아이템빌드업(이드카피·같은 아이템 장착·우산준비·신선한열매·만취한주당). 나머지 빌드업은 카드별 코드에서 거름
const BUILD_ONLY = new Set([...Array(7).keys()].flatMap(i => [1649, 1671, 1720].map(n => 'I0' + (n + i))).concat('I01716', 'I01718'));
import { makeRng } from './rng.js';
import { SIZE, handCards, handCount, handFree, handAdd, handTake, handNorm } from './hand.js';
import { unitStats, coinCount, coinDelta } from './parse.js';
import { battleAff, copyToHand, frail, symOf, baseSym, symFirst, productionKinds } from './effects.js';
import { CUSTOM } from './custom.js';
import { skillLabels, auraNow, runEffects, runSkills, midSkill, lateSeal, skillName, secondBoost, synergy, initCards, statusTick, stunned, enchantStateStart,
         giveStatus, deckInit, magicWatch, upkeepOf, fieldSoulBase, fieldSoulRaw, handUnitUpkeep, settleHandCard, setHandUp, handCarry, shadowsOf, shadowOpen, shadowCost, useShadow, useHero, heroUsable, equipAll, freeEquip, itemSkill, publicSkillNames, magicUsed, swapGrave, itemCoinSync, resetTurn } from './effects.js';

export const DEFAULT_OPTIONS = {
  life: 50, hand: 6, slots: 5, backfield: 10,
  shuffleTurns: Infinity,     // 셔플 가능 턴(옵션 없음/2/4/6/무제한, 기본 무제한 — 12-18 사용자)
  coinRate: 0.5,
  frontInsert: false, // 앱에서 활성화: 새 유닛·마법을 1번 칸에 삽입
};

const other = p => 1 - p;

export function newGame({ cards, decks, effects = null, abilities = null, seed = 1, options = {} }) {
  const rng = makeRng(seed);
  const opt = { ...DEFAULT_OPTIONS, ...options };
  // 직접 코드가 주는 능력 항목(abilities.json에 빠진 섀도우): CUSTOM[id].ab
  const extra = Object.entries(CUSTOM).filter(([, v]) => v?.ab);
  if (extra.length) abilities = { ...(abilities || {}), ...Object.fromEntries(extra.map(([k, v]) => [k, { ...(abilities?.[k] || {}), ...v.ab }])) };
  const S = { cards, effects, ab: abilities || {}, rng, opt, turn: 0, phase: 'atk', winner: null, log: [], uid: 1 };
  initCards(cards, effects);
  S.players = decks.map((ids, i) => ({
    i, life: opt.life, lp: 0, deck: rng.shuffle(ids.map(id => ({ id, k: S.uid++ }))),
    hand: [], field: Array(opt.slots).fill(null), back: [], grave: [],
    ench: Array.from({ length: opt.slots }, () => []),   // 칸마다 인첸트 더미 (끝 = 맨 위)
    soul: { a: {}, t: 0 }, nextSoul: { a: {}, t: 0 },
    shuffled: false, placed: false, hero: [],                // hero = 히어로 능력 [{n, c 카운터, card, need}] 최대 3종
  }));
  for (const P of S.players) P.deck0 = P.deck.length;
  for (const P of S.players) for (const c of P.deck) deckInit(S, c);   // 덱에 들어갈 때 정해지는 값(랜덤 레벨 등)
  S.attacker = rng.int(2);           // 첫 공격자 랜덤
  for (const P of S.players) openingHand(S, P);
  startTurn(S);
  return S;
}

// ---------- 내부 도우미 ----------
const C = (S, card) => S.cards[card.id];
// Shared placement destination: the enchant is attached to a physical slot, not a unit.
export function enchantDestination(S, owner, card) {
  const cd=C(S,card);
  return {field:cd.side==='foe'?other(owner):owner,slot:cd.slot};
}
// 핸드 카드의 소환 비용: 카드 DB 값 + 효과로 늘어난 무소울(costAdd, 포레스켄드풀 등)
// costOv = 핸드에서 레벨이 바뀐 비용(3-12)
export const costOf = (S, card) => { const b = card.costOv || C(S, card).cost; if (!card.costAdd) return b; return { a: { ...((b && b.a) || {}) }, t: ((b && b.t) || 0) + card.costAdd }; };
// 아이템 장착 비용: 자신 레벨보다 낮은 아이템이 공짜인 유닛(소울 비용 면제, 3-17)이면 0
const itemCost = (S, u, cd) => (freeEquip(S, u, cd) ? { a: {}, t: 0 } : cd.cost);
// 발동시점: 칼=공격턴, 방패=방어턴, 칼+방패=공방
const TM = { 공격: ['atk'], 방어: ['def'], 공방: ['atk', 'def'] };
export const role = (S, i) => (i === S.attacker ? 'atk' : 'def');
// 핸드·필드 카드의 발동시점은 효과로 바뀔 수 있음(tmOv, 3-19)
const Ct = (S, card) => (card.tmOv ? { ...C(S, card), tm: card.tmOv } : C(S, card));
export const timingOk = (cd, r) => (TM[cd.tm] || ['atk', 'def']).includes(r);
// Forced field magic (including in-place replacement) ignores printed attack/defense timing. Its existing
// acted flag (including effect-specific action-disabled entry) still governs
// whether it can fire now or must wait for the next turn.
const forcedFieldMagic = m => !(m.handSetOwner === m.owner && m.handSetId === m.card.id);
const fieldTimingOk = (S, m, r) => forcedFieldMagic(m) || timingOk(Ct(S, m.card), r);
// 아이템 장착 계열(장비/마법/야수/만능, 한 카드에 둘일 수 있음). 만능 유닛은 모든 아이템, 겹치는 계열이 있으면 장착 가능.
// 값이 없는 카드는 제한하지 않음
export function canEquip(ucd, icd) {
  if (!ucd.eq || !icd.eq) return true;
  if (ucd.eq.includes('만능') || icd.eq.includes('만능')) return true;
  return ucd.eq.some(k => icd.eq.includes(k));
}
const LEAVE = new Set(['toHand', 'toDeck', 'toBack', 'itemGone', 'transform', 'summon', 'magicMade']);
// Replay-only pre-action snapshots are not retained in the engine log/state.
const replayCapture = new WeakMap();
function replayBefore(S){return replayCapture.get(S)?.before();}
function ev(S, e, before) {
  const capture=replayCapture.get(S);
  if(before)capture?.beforeEvents.set(e,before);
  // Every magicGone producer pushes the actual removed card to grave immediately
  // before logging; use its object identity, never another hidden card's name.
  if(capture&&e.e==='magicGone'){
    const card=S.players[e.p]?.grave.at(-1),unit=card&&capture.revealedMagicByCard.get(card);
    if(unit&&card.id===e.id)capture.revealedDestroyed.set(e,{revealedDestroyKey:card.k,revealedDestroySlot:unit.slot});
  }
  S.log.push(e); if (S.castM && LEAVE.has(e.e)) compact(S); return e;
}   // 마법 효과 도중 카드가 필드에서 빠지면 바로 당겨짐

function openingHand(S, P) {
  // 처음 6장에 LP 1 기본 지형이 없으면 나올 때까지 자동으로 다시 섞어 받음(라이프 감소 없음, 12-18 사용자).
  // 덱에 LP 1 지형이 아예 없으면(덱 규칙상 없어야 함) 무한 반복을 막고 그대로 시작
  const basic = c => C(S, c).t === 'L' && (C(S, c).lp ?? 1) === 1;
  const any = [...P.deck].some(basic);
  let n = 0;
  for (;;) {
    deal(P);
    if (!any || handCards(P).some(basic) || n >= 10000) break;
    P.deck.push(...handCards(P)); S.rng.shuffle(P.deck); n++;
  }
  ev(S, { e: 'opening', p: P.i, n: handCount(P), redo: n });
}
// 6칸을 비우고 덱 위에서 새로 받음(처음 손패·셔플)
function deal(P) { P.hand = Array(SIZE).fill(null); for (let i = 0; i < SIZE && P.deck.length; i++) P.hand[i] = P.deck.shift(); }
// 핸드 채우기: 빈칸 중 앞 칸부터(12-19 사용자). 있던 카드는 제자리
function refill(S, P) {
  const need = SIZE - handCount(P);
  if (need > 0 && P.deck.length === 0) return false;           // 받을 카드 없음 → 패배
  const n = Math.min(need, P.deck.length);
  for (let i = 0; i < n; i++) handAdd(P, P.deck.shift());
  const loss = n > 0 ? n : 1;                                   // 한 장도 안 받았으면 1
  P.life -= loss;
  ev(S, { e: 'draw', p: P.i, n, life: -loss });
  return true;
}

function fullBonus(S, P) {
  if (P.back.length < S.opt.backfield) return 0;
  return productionKinds(S, P) === 1 ? 1 : 0;
}

export const terrainProduction = (S,c) => c.prodOv || C(S,c).prod;
function fillSoul(S, P) {
  // 매 턴 지형 생성량으로 새로 채움 + 이전 턴 효과로 예약된 증감 (12-18 확정)
  const a = {}; let t = 0;
  for (const L of P.back) {
    const pr = terrainProduction(S,L); if (!pr) continue;   // prodOv = 효과로 바뀐 지형 생성량
    for (const k in pr.a) a[k] = (a[k] || 0) + pr.a[k];
    t += pr.t;
  }
  // 새 수입마다 한 번. 도중에 마지막 지형을 교체해도 재지급하지 않는다.
  P.fullBonus = fullBonus(S, P);
  t += P.fullBonus;
  for (const k in P.nextSoul.a) a[k] = Math.max(0, (a[k] || 0) + P.nextSoul.a[k]);
  t = Math.max(0, t + P.nextSoul.t);
  hiddenSoulPayments.delete(P);
  P.soul = { a, t }; P.nextSoul = { a: {}, t: 0 };
  if (P.nextAll) { const n = P.nextN ?? t; P.soul = { a: { [P.nextAll]: n }, t: n }; delete P.nextAll; delete P.nextN; }   // 3-90: 다음 소울은 모두 그 속성
}

function startTurn(S) {
  S.turn = Math.max(1, S.turn + 1 + (S.turnAdd || 0)); delete S.turnAdd;   // 3-90: 턴 수 증감 효과
  const order = [S.attacker, other(S.attacker)];
  for (const i of order) {
    const P = S.players[i];
    P.lp += 1; P.shuffled = false; P.placed = false;
    for (const u of P.field) if (u) {
      u.acted = u.kind === 'U' && stunned(u); u.shUse = {}; delete u.coinUp;
    }   // 행동불능 상태면 이번 턴도 못 움직임 / 섀도우 연속 사용 수 초기화
    if (S.turn === 1) fillSoul(S, P);                             // 첫 턴만 여기서. 그다음부터는 소울코스트 때 채움(12-18 사용자)
  }
  for (const P of S.players) delete P.left;
  // 턴 종료/소울코스트 효과에서 생긴 빈칸도 준비 단계 진입 전에 정리한다.
  compact(S);
  enchantUpkeep(S);                                               // 인첸트 유지비: 소울코스트(유닛 유지비) 다음
  synergy(S, null);                                               // 새 턴: 지난 턴에 들어온 유닛도 상성 받음
  const cd = S.players.filter(P => P.cannotDraw);
  if (cd.length === 2) return end(S, other(S.attacker), 'nodraw');  // 둘 다 못 받으면 공격자 패배
  if (cd.length === 1) return end(S, other(cd[0].i), 'nodraw');
  if (checkLife(S)) return;                                   // 턴 시작 라이프 감소로 진 경우 그대로 끝(1단계 버그 수정)
  S.phase = 'atk';
  ev(S, { e: 'turn', turn: S.turn, attacker: S.attacker });
}

function end(S, winner, why) {
  S.winner = winner; S.phase = 'over'; ev(S, { e: 'end', winner, why });
}
function checkLife(S) {
  if (S.phase === 'over') return true;
  const dead = S.players.filter(P => P.life < 0);            // -1이 되는 순간 패배
  if (dead.length === 2) { end(S, other(S.attacker), 'life'); return true; } // 동시에 -1 아래 → 공격자 패배(12-18)
  if (dead.length === 1) { end(S, other(dead[0].i), 'life'); return true; }
  return false;
}

export function canPay(P, cost) {
  if (!cost) return true;
  if (P.soul.t < cost.t) return false;
  for (const k in cost.a) if ((P.soul.a[k] || 0) < cost.a[k]) return false;
  return true;
}
// Presentation-only payment ledger. The real soul balance, legality, RNG and
// logs remain untouched. Reset at the income boundary, not at card removal:
// a face-down card destroyed/returned without disclosure must not leak its cost.
const hiddenSoulPayments=new WeakMap(), publicTerrainTotals=new WeakMap();
function rememberHiddenSoul(P,card,cost){
  if(!cost)return;
  let ledger=hiddenSoulPayments.get(P);
  if(!ledger||ledger.soul!==P.soul){ledger={soul:P.soul,entries:new Map()};hiddenSoulPayments.set(P,ledger);}
  const key=card.k;
  let entry=ledger.entries.get(key);
  if(!entry){entry={id:card.id,t:0,a:{},missing:new Set()};ledger.entries.set(key,entry);}
  entry.t+=cost.t||0;
  for(const [k,n] of Object.entries(cost.a||{})){
    if(!(k in P.soul.a))entry.missing.add(k);
    entry.a[k]=(entry.a[k]||0)+n;
  }
}
function discloseSoulPayment(S,card){
  if(!card)return;
  for(const P of S.players){
    const ledger=hiddenSoulPayments.get(P),entry=ledger?.entries.get(card.k);
    if(entry?.id===card.id)ledger.entries.delete(card.k);
  }
}
// Public balance shows confirmed expenses only. Hidden spend remains private,
// even if another card was paid for or the hidden card left the field.
export function publicSoul(S,side,viewer=0){
  const P=S.players[side], result={t:P.soul.t,a:{...P.soul.a}};
  if(side===viewer)return result;
  const ledger=hiddenSoulPayments.get(P);
  if(!ledger||ledger.soul!==P.soul)return result;
  // Effects can publicly move a previously hidden magic without casting it.
  for(const F of S.players){
    for(const u of F.field)if(u?.publicResult===true)discloseSoulPayment(S,u.card);
    for(const stack of F.ench)for(const e of stack)if(e.open===true)discloseSoulPayment(S,e.card);
  }
  const missing=new Set();
  for(const entry of ledger.entries.values()){
    result.t+=entry.t;
    for(const [k,n] of Object.entries(entry.a))result.a[k]=(result.a[k]||0)+n;
    for(const k of entry.missing)missing.add(k);
  }
  for(const k of missing)if(result.a[k]===0)delete result.a[k];
  return result;
}
export const publicTerrainSoul=event=>publicTerrainTotals.get(event);
function pay(P, cost) {          if (!cost) return; // 속성 구슬 = 속성 1 + 총 1, 무 구슬 = 총 1 (cost.t가 총량)
  for (const k in cost.a) P.soul.a[k] = (P.soul.a[k] || 0) - cost.a[k];   // 비용이 0으로 깎인 속성은 소울에 칸이 없을 수 있음(NaN 방지)
  P.soul.t -= cost.t;
}

function makeUnit(S, P, card, slot) {
  const cd = C(S, card); settleHandCard(S, card);
  const ctx = { B: P.back.length % 10, H: handCount(P), F: P.field.filter(Boolean).length + (P.field[slot] ? 0 : 1), T: S.turn };   // F(필드 카드 수)는 자신까지, B(백필드 지형 수)는 일의 자리라 10장이면 0(원작·카드 도움말)
  const { base, sym, coin } = unitStats(cd, ctx);
  const u = { kind: 'U', card, slot, base, sym, coin, mods: [], dmg: 0, acted: false,
           kills: 0, summonTurn: S.turn, owner: P.i, lv: card.lvOv ?? (cd.lv || 0), seq: S.uid++ };
  // 핸드에서 받은 변경(3-12, 12-10 확정): 필드에 올린 그 턴까지 유지(영구라고 적힌 것은 계속)
  for (const m of card.hm || []) u.mods.push({ s: m.s, ...(m.set != null ? { set: m.set } : { d: m.d }), ...(m.sym && { sym: m.sym }), ...(m.syms && { syms: m.syms }), ...(m.force && { force: true }), until: m.perm ? 'perm' : 'turn', src: 'hand' });
  if (card.lvOv != null && !card.lvPerm) u.lvBack = cd.lv || 0;
  if (card.skillCard) u.skillCard = card.skillCard;              // 핸드에서 교환·복사한 특수능력
  if (card.gsk) u.gsk = { ...card.gsk };                            // 3-35: 핸드에서 받은 기술(튜터)
  if (card.gsk?.once) delete card.gsk;                              // 한 번만 적용(빛의예지): 필드에서 한 턴 지나면 원래 기술
  if (card.sealHand) { u.sealed = 'turn'; delete card.sealHand; }   // 뮬도다: 핸드에서 일반공격이 된 유닛은 나온 턴까지
  if (card.xsk) u.xsk = card.xsk.map(s => ({ ...s }));                // 핸드에서 추가로 받은 기술
  if(card.episodeBack){
    u.handUp=card.episodeUp||0;
    if(card.episodeBack.perm&&card.episodeBack.lv!=null)u.lvBack=card.episodeBack.lv;
  }
  // 핸드 카드에 저장한 값(3-90): hsym 기호, hcoin 코인 칸 교체, hup 유지비 증감
  if (card.handTurn) { u.symBack = u.sym; u.baseBack = { ...u.base }; u.coinBack = u.coin; }   // 핸드에서 바꾼 기본값·기호·코인: 올린 턴까지
  if (card.hsym) u.sym = { ...u.sym, ...card.hsym };
  if (card.hcoin) u.coin = { ...u.coin, ...card.hcoin };
  if (card.hset) Object.assign(u.base, card.hset);                 // 기본 능력치 교체(기호와 무관)
  for (const k in card.hadd || {}) u.base[k] = k === 'hp' ? Math.max(0, u.base[k] + card.hadd[k]) : u.base[k] + card.hadd[k];
  if (card.hup) { u.upd = card.hup; if (u.lvBack != null && card.csSig) u.updBack = card.csBase || 0; }
  if (card.enh2) u.soulGen = { a: 1, t: 1 };                    // R1: 효과로 얻은 2차 강화
  if (card.blank) u.noAbility = true;                          // 능력이 제거된 카드(소울테이밍)
  if (card.plain) u.sealed = 'perm';                            // 특수기술이 일반공격으로 바뀐 카드
  if (card.hpT) u.base.hp = S.turn % 10;                        // 핸드에서 받은 HP 'T' 표기(소환 턴의 일의 자리)
  if (card.noShadow) u.shGone = [0, 1, 2, 3]; else if (card.shGone) u.shGone = [...card.shGone];
  if (card.hkills) { u.kills = card.hkills; delete card.hkills; }     // 핸드에서 받은 킬수
  for (const k of ['raceOv', 'affOv', 'atOv', 'nameOv']) if (card[k]) u[k] = card[k];   // 핸드 카드의 바뀐 종족·소속·속성
  return u;
}
// 필드의 유닛이 산 채로 핸드로 갈 때: 지금 능력치(그 턴만 바뀐 것은 다시 소환한 턴까지)·기호·코인·상태·아이템·레벨을 카드에 적어 둠(1-1 원작 확인)
function carryToHand(S, u, was = {}) {
  const c = u.card, late = (c.hm || []).filter(m => was.hm && !was.hm.has(m)), plus = Object.fromEntries(Object.entries(was.hadd !== c.hadd && c.hadd || {}).map(([k, v]) => [k, v - (was.hadd?.[k] || 0)]).filter(e => e[1]));   // late·plus = 옮겨 간 뒤에 효과가 더 바꾼 값
  const changed = c.lvOv !== was.lvOv || c.costOv !== was.costOv, cd = C(S, c), P = S.players[u.owner], f = unitStats(cd, { B: 0, H: 0, F: 0, T: 0 }), eq = (a, b) => JSON.stringify(a) === JSON.stringify(b);
  c.csSig ??= '';
  for (const k of ['hm', 'hadd', 'hset', 'hsym', 'hcoin', 'hkills']) delete c[k];
  if (!eq(f.base, u.base)) c.hset = { ...u.base };
  if (!eq(f.sym, u.sym)) c.hsym = { ...u.sym };
  if (!eq(f.coin, u.coin)) c.hcoin = { ...u.coin };
  const hm = u.mods.filter(m => m.until !== 'equip' && !m.post && m.src !== 'syn' && m.src !== 'aura').map(m => ({ s: m.s, ...(m.set != null ? { set: m.set } : { d: m.d }), ...(m.sym && { sym: m.sym }), ...(m.syms && { syms: m.syms }), ...(m.force && { force: true }), ...(m.until === 'perm' && { perm: true }), ...(m.src === 'st' && { st: true }) }));
  if (u.rate) hm.push({ s: 'rate', d: u.rate, perm: true });
  if (u.dmg) hm.push({ s: 'hp', d: -u.dmg, force: true });
  for (const k in u.stCoin || {}) if (u.stCoin[k] && u.coin[k]) hm.push({ s: 'coin_' + k, d: u.stCoin[k], st: true });   // 상태가 바꾼 코인도 그 턴 동안 남음
  hm.push(...late, ...Object.entries(plus).map(([s, d]) => ({ s, d, perm: true })));
  if (hm.length) c.hm = hm;
  if (u.kills) c.hkills = u.kills;
  const st = (u.st || []).filter(s => s.name !== '행동불능' && s.left > 0); if (st.length) c.hst = [...(c.hst || []), ...st.map(s => ({ name: s.name, turns: s.left, keep: { ...s } }))];
  for (const k of ['raceOv', 'affOv', 'atOv', 'nameOv', 'skillCard']) if (u[k]) c[k] = u[k];
  if (u.gsk && !u.gsk.syn) c.gsk = { ...u.gsk }; if (u.xsk?.length) c.xsk = u.xsk.map(s => ({ ...s }));
  if (u.sealed === 'perm') c.plain = true; else if (u.sealed) c.sealHand = true;
  if (u.noAbility) c.blank = true; if (u.shGone?.length) c.shGone = [...u.shGone];
  if (u.item && !c.gear) { const it = u.item, G = S.players.map(Q => Q.grave).find(G => G.includes(it)); if (G) G.splice(G.indexOf(it), 1); if (!S.players.some(Q => Q.hand.includes(it) || Q.field.some(v => v?.item === it))) { c.gear = it.id; if (it.plus) c.gearPlus = it.plus; } }
  const lv0 = c.lvOv ?? cd.lv ?? 0, up = upkeepOf(S, u);
  if (!changed && (u.lv !== lv0 || up !== handUnitUpkeep(S, c) || u.soulOv)) { const k = fieldSoulRaw(S, u); c.costOv = { a: { ...k.a }, t: u.lv }; c.lvOv = u.lv; if (u.lvBack == null) c.lvPerm = true; else delete c.lvPerm; setHandUp(S, c, up); }
}
handCarry.run = carryToHand;
// 핸드 카드에 저장한 아이템(gear)·상태(hst)를 필드에 나올 때 적용(3-90)
function applyTurnGift(S, u, card) {
  if (card.turnGift) {                                             // 핸드 카드에 그 턴만 준 AP·기술(저격표식)
    const g = card.turnGift; delete card.turnGift;
    if (g.turn === S.turn) { u.mods.push({ s: 'ap', d: g.ap, until: 'turn' }); u.xsk = [...(u.xsk || []), g.skill]; }
  }
}
function handExtras(S, u, card) {
  applyTurnGift(S,u,card);
  if (card.gear) { const g = card.gear, plus = card.gearPlus; delete card.gear; delete card.gearPlus; fxEquip(S, u, g, { plus }); }
  if (card.hst) { const L = card.hst; delete card.hst; for (const s of L) if (S.players[u.owner].field[u.slot] === u) { if (s.keep) (u.st = u.st || []).push({ ...s.keep }); else if (s.delay) (u.st = u.st || []).push({ name: s.name, left: s.turns, n: 0, total: s.turns }); else giveStatus(S, hooks(S), u, s.name, s.turns, s.src || null, null); } }
}

// 지금 능력치. 순서: 기본값 → 전투 전 변화(아이템·마법) → 코인(턴당 한 번 판정한 u.flips) → 전투 중 기술로 생긴 변화(post)
// (특수기술은 코인을 던진 뒤 적용 — 기본룰 ⑤). 변화 목록 mods: {s, d|set, until, post}
export function stat(u, k, flips = u.flips) {
  let v = u.base[k]; const bs = baseSym(u, k), s0 = bs ? '' : u.sym[k] || u.synSym?.[k] || '';
  let was = s0 && u.mods.some(m => m.s === 'symrm:' + k && m.syms.includes(s0)) ? s0 : '';   // 기호가 지워지기 전에 막힌 증감은 그 턴엔 되살아나지 않음(원작)
  const step = m => { if (m.s === k && !m.force) v = applySym(was || bs, v, m.set != null ? m.set : v + m.d); };
  for (const m of u.mods) { if (was && m.s === 'symrm:' + k && m.syms.includes(was)) was = ''; if (!m.post) step(m); }
  was = '';
  if (flips) v = applySym(bs, v, coinDelta(v, (u.coinEff || u.coin)[k], flips));
  for (const m of u.mods) if (m.post) step(m);
  if (k === 'hp') v -= u.dmg;
  if (k === 'ap' && u.apDmg) v -= u.apDmg;                    // 공방체 단계별 데미지로 깎인 AP(3-23)
  if (k === 'dp' && u.dpDmg) v -= u.dpDmg;                    // 방체 단계별 데미지로 깎인 DP
  let had = bs;                                                 // 이미 기호가 있으면 새 기호는 안 붙고, 그 기호가 허락하는 방향일 때 값만 바뀜(12-25 원작 확인: ▲는 더 클 때만, ▼는 더 작을 때만)
  for (const m of u.mods) if (m.s === 'sym:' + k) { if (had) { v = applySym(had, v, m.v); continue; } had = m.sym; v = m.sym === '★' ? m.v : m.sym === '▲' ? Math.max(v, m.v) : Math.min(v, m.v); }   // 효과로 건 기호(3-11): 건 순간의 값 기준
  for (const m of u.mods) if (m.force && m.s === k) v += m.d;   // 기호를 무시하는 증감(흡수)은 기호를 적용한 뒤에
  return v;
}
// Snapshot only the public cost, never the underlying card instance. Color
// requirements and total payment are independent constraints in canPay().
export function liveSoulMarks(S,c,u=null){
  const d=S?.cards[c?.id];
  if(!d)return null;
  const field=u?.kind==='U', printed=S.cards[u?.artId||d.img]||d;
  const cost=field?fieldSoulBase(S,u):costOf(S,c);
  if(!cost)return null;
  const total=Math.max(0,field?u.lv:cost.t);
  const upkeep=field?upkeepOf(S,u):handUnitUpkeep(S,c);
  const colors=Object.entries(cost.a||{}).filter(([,n])=>n>0);
  const base=printed.cost||{a:{},t:0};
  if(total===base.t&&upkeep===(printed.up||0)&&colors.every(([k,n])=>base.a[k]===n)
    &&Object.entries(base.a).every(([k,n])=>!n||cost.a?.[k]===n))return null;
  const colored=colors.reduce((s,[,n])=>s+n,0);
  const blank=Math.max(0,total-colored);
  const ncs=d.t==='U'?Math.max(0,blank-upkeep):
    (colored===0&&Object.values(base.a).some(n=>n>0)?blank:0);
  return {total,colors,ncs,up:blank-ncs,upkeep,cover:Math.max(base.t,Object.values(base.a).reduce((s,n)=>s+n,0))};
}
export function publicUnitDisplay(u,S) { return unitView(u,S,false); }
function unitView(u,S,inHand) {
  if(u?.kind!=='U')return null;
  const stats=['ap','dp','hp'].map(key=>{
    const value=stat(u,key), base=u.base[key], delta=value-base;
    return {key,value,base,delta,symbol:symOf(u,key),tone:delta>0?'up':delta<0?'down':'same'};
  });
  const statuses=(u.st||[]).filter(s=>s.name).map(s=>({name:s.name,left:Number.isFinite(s.left)&&s.left>0?s.left:null}));
  if(u.noAbility&&!statuses.some(s=>s.name==='능력 제거'))statuses.push({name:'능력 제거',left:null});
  if(u.sealed&&!statuses.some(s=>s.name==='봉인'||s.name==='망각'))statuses.push({name:'기술 봉쇄',left:null});
  const skills=S&&(u.item||u.absorbed||u.gsk||u.xsk?.length||u.skillCard||u.sealed||u.noDef)?skillLabels(S,u):null;
  const printed=S?.cards[u.card.id],changes=[];
  if(printed&&!inHand){
    if(u.lv!==printed.lv)changes.push('Lv '+u.lv);
    const up=upkeepOf(S,u);
    if(up!==(printed.up||0))changes.push('유지비 '+up);
  }
  const coins=u.coinEff||u.coin;
  if(coins&&(u.card?.hcoin||u.coinEff)){
    const labels=['ap','dp','hp'].flatMap(k=>{
      const c=coins[k],original=u.coin?.[k];
      if(!Object.hasOwn(u.card?.hcoin||{},k)&&c?.n===original?.n&&c?.op===original?.op&&c?.per===original?.per)return [];
      return [k.toUpperCase()+' '+(c?c.op+c.per+'C'+c.n:'코인 없음')];
    });
    if(labels.length)changes.push(labels.join(' · '));
  }
  return {stats,statuses,skills,...(printed&&{souls:liveSoulMarks(S,u.card,inHand?null:u)}),...(u.artId&&{artId:u.artId}),...(changes.length&&{changes}),...(!inHand||u.kills?{kills:u.kills??0}:{}),hasUp:stats.some(s=>s.delta>0),hasDown:stats.some(s=>s.delta<0)};
}

// Preview only stored hand modifiers, before entry triggers, equipment or auras.
// makeUnit consumes one-shot fields and allocates a sequence, so use copies.
export function localHandUnitDisplay(S,c){
  if(!c||S.cards[c.id]?.t!=='U')return null;
  if(!(c.hm?.length||c.hcoin||c.hsym||c.hset||c.hadd||c.hpT||c.hkills||c.blank||
       c.plain||c.gsk||c.skillCard||c.sealHand||c.xsk?.length||(c.turnGift&&c.turnGift.turn===S.turn)))return null;
  const P=S.players[0], index=P.hand.findIndex(h=>h===c||(c.k!=null&&h?.k===c.k));
  if(index<0)return null;
  const player={...P,hand:P.hand.slice()};
  handTake(player,index);
  const copy={...c},u=makeUnit({...S},player,copy,player.field.findIndex(u=>!u));
  applyTurnGift(S,u,copy);
  return unitView(u,S,true);
}

// Presentation-only compact order. X is a destroyed card's temporary resolution
// placeholder, not a living field card. Never move engine slots or slot-bound enchants here.
// Read-only local ability details at this exact replay instant.
function replayShadowInfo(S,u){
  const all=shadowsOf(S,u);
  if(!all.length)return null;
  const rows=all.flatMap((sh,k)=>u.shGone?.includes(k)?[]:[{k,cost:shadowCost(S,u,k)}]);
  return rows.length?{all:structuredClone(all),rows:structuredClone(rows)}:null;
}
function publicReplayBoard(S){
  return S.players.map(P=>{
    let field=P.field.map((u,engineSlot)=>{
      if(!u||u.kind==='X'||u.dead)return null;
      if(P.i===1&&u.kind!=='U'&&u.publicResult!==true&&!replayCapture.get(S)?.revealedMagic.has(u))return {kind:'hidden',engineSlot};
      return {kind:u.kind,engineSlot,id:u.card.id,key:u.card.k,view:publicUnitDisplay(u,S),...(u.kind==='M'&&{souls:liveSoulMarks(S,u.card)}),item:u.item?.id||null,...(u.item&&{itemSouls:liveSoulMarks(S,u.item)}),...(P.i===0&&u.kind==='U'&&{shadowInfo:replayShadowInfo(S,u)})};
    });
    if(!S.opt.fixed){field=field.filter(Boolean);while(field.length<S.opt.slots)field.push(null);}
    const back=P.back.map(c=>{
      const prod=terrainProduction(S,c);
      return {id:c.id,production:prod?{t:prod.t,a:{...prod.a}}:null,souls:liveSoulMarks(S,c)};
    });
    const shownSoul=publicSoul(S,P.i);
    return {p:P.i,field,back,grave:P.grave.length,metrics:{life:P.life,lp:P.lp,deck:P.deck.length,soul:shownSoul.t},attributes:shownSoul.a,ench:P.ench.map(stack=>stack.map(e=>({
      owner:e.owner,...(e.owner===0||e.open===true?{id:e.card.id,souls:liveSoulMarks(S,e.card),keep:e.keep,up:e.up,ok:e.ok,open:e.open}:{id:null})
    })))};
  });
}
function applySym(sym, oldV, newV) {      // ▲ 내려가지 않음, ▼ 올라가지 않음, ★ 안 변함
  if (sym === '★') return oldV;
  if (sym === '▲' && newV < oldV) return oldV;
  if (sym === '▼' && newV > oldV) return oldV;
  return newV;
}
function flip(S, u, rate) {
  itemCoinSync(S, u);
  const n = coinCount(u.coinEff || u.coin), f = [];
  const r = rate + (u.rate || 0) + (u.item?.rateOwn || 0) + (u.synRate || 0);         // 코인 확률 변화(아이템 +10%, 상성 등)
  const st = u.mods.reduce((a, m) => a + (m.s === 'rate' ? m.d : 0), 0);   // 상태로 바뀐 코인 확률(그 턴)
  for (let i = 0; i < n; i++) f.push(S.rng.next() < r + st ? 1 : 0);
  return f;
}
function destroy(S, P, u, why, by = null) {
  if (P.field[u.slot] !== u) return;
  // 마법 효과가 도는 동안 파괴된 카드는 효과가 끝날 때까지 자기 칸을 차지함(12-25 원작 확인)
  P.field[u.slot] = S.casting ? { kind: 'X', body: u.kind === 'U' ? stat(u, 'ap') + stat(u, 'dp') + stat(u, 'hp') : 0, card: u.card, owner: P.i, slot: u.slot, lv: 0, base: { ap: 0, dp: 0, hp: 0 }, sym: {}, st: [], mods: [], acted: true } : null; P.grave.push(u.card); u.dead = true;
  if (!S.inBattle) (P.left = P.left || []).push(u);     // 준비 단계 등에서 파괴: 상성 상대로는 이번 배틀 끝까지 남음
  u.card.gk = u.kills || 0; u.card.gst = !!u.st?.length;     // 소각장에서 '킬 수'·'상태가 부여된' 유닛을 고르는 카드용
  if (u.item) { u.fell = u.item; P.grave.push(u.item); ev(S, { e: 'itemGone', p: P.i, id: u.item.id }); }   // fell = 함께 소각장에 간 아이템
  const destroyed=ev(S, { e: 'destroy', p: P.i, slot: u.slot, id: u.card.id, why });
  const capture=replayCapture.get(S);
  if(capture?.revealedMagic.has(u))capture.revealedDestroyed.set(destroyed,{revealedDestroyKey:u.card.k,revealedDestroySlot:u.slot});
  synergy(S, null);                                               // 상성 상대가 떠나면 효과도 끝
  // 자신 파괴시(방어기술). by = 파괴시킨 상대 유닛(전투·기술), 없으면 상대 조건 행은 건너뜀
  // 사용자 12-19: 마법·아이템 효과로 파괴되면 "자신 파괴시"(방어기술)는 발동하지 않음(전투·기술로 맞아 죽을 때만)
  // 원작의 파괴시 기술은 지금 공격받고 있는 유닛의 것만 나감: 기술에 휘말린 옆 유닛·상태로 쓰러진 유닛은 발동 안 함(1-1 원작 비교)
  if (u.kind === 'U' && (why !== 'effect' || u === S.target && S.hitter && !S.casting) && (!['skill', 'status'].includes(why) || u === S.target) && (S.depth || 0) < 10) {
    if (S.laterDeath && S.laterDeath.u === u && !S.laterDeath.run) { S.laterDeath.run = () => deathSkill(S, P, u, why, by); return; }   // 공격한 유닛의 '적 파괴시'가 먼저(원작)
    deathSkill(S, P, u, why, by);
  }
}
function deathSkill(S, P, u, why, by) {
  {
    if (S.oblit === u) return;   // 오블리비언: 맞는 순간 방어기술을 잊음(원작)
    S.depth = (S.depth || 0) + 1;
    if (!by && u === S.target && S.hitter && alive(S, S.hitter)) by = S.hitter;   // 공격이 건 상태·추가 감소로 쓰러져도 '자신을 파괴한 유닛'은 공격한 유닛(원작)
    if (by && by === S.hitter && u === S.target) S.before = { u: by, sealed: by.sealed, gsk: by.gsk, xsk: by.xsk, st: [...(by.st || [])] };
    // 데미지가 아니라 그 공격이 건 상태로 쓰러져도 '파괴될 때' 방어기술은 나감(원작)
    if (S.midHit?.u === u && (S.midHit.defer || !S.midHit.dead && alive(S, S.hitter)) && S.hitter) { const P0 = S.players[u.owner].field, e = P0[u.slot]; if (!e) P0[u.slot] = u; midSkill(S, hooks(S), u, S.hitter, S.midHit.fx, { lost: 0, dead: true, late: true }); if (!e && P0[u.slot] === u) P0[u.slot] = null; }
    runSkills(S, hooks(S), u, by && by.kind === 'U' ? by : null, ['on_destroy'], null, { ap0: new Map(), lost: new Map(), foeSlot: by ? by.slot : -1, why });
    // 3-50: 새크리파이스 상태
    if (by && by.kind === 'U' && by.owner !== u.owner && by.lv > u.lv && u.st?.some(s => s.name === '새크리파이스') && P.back.length && alive(S, by)) {
      const L = P.back.shift(); P.grave.push(L); ev(S, { e: 'terrainGone', p: P.i, id: L.id });
      destroy(S, S.players[by.owner], by, 'skill', u);
    }
    S.depth--;
  }
}

// ---------- 행동 ----------
export function actor(S) { return S.phase === 'atk' ? S.attacker : other(S.attacker); }

export function legalActions(S) {
  initCards(S.cards,S.effects);
  if (S.phase === 'over') return [];
  const P = S.players[actor(S)], out = [{ t: 'ready' }];
  if (!P.shuffled && !P.placed && S.turn <= S.opt.shuffleTurns) out.push({ t: 'shuffle' });
  const empty = P.field.map((x, i) => (x ? -1 : i)).filter(i => i >= 0);
  // fixed는 지정된 빈칸에 배치하는 기존 고정 슬롯 검사 전용.
  // 일반 엔진 호출은 기존 첫 빈칸, 시험판 옵션은 1번 삽입. 빈칸이 있을 때만 가능.
  const placement = S.opt.fixed ? empty : S.opt.frontInsert && empty.length ? [0] : empty.slice(0,1);
  // 핸드 순서 바꾸기(12-19 사용자): 레디 전이면 언제든, 두 칸 맞바꿈(빈칸으로 옮기기 포함). 셔플을 막지 않음
  for (let h = 0; h < SIZE; h++) for (let to = h + 1; to < SIZE; to++) if (P.hand[h] || P.hand[to]) out.push({ t: 'swap', h, to });
  // 준비 단계에 점유된 두 필드 칸의 카드만 맞바꿈. 인챈트는 칸에 남는다.
  for (let slot = 0; slot < P.field.length; slot++) for (let to = slot + 1; to < P.field.length; to++)
    if (P.field[slot] && P.field[to]) out.push({ t: 'swap', slot, to });
  // 사용자 확인: 자기 준비 단계에서 전투 필드와 백필드의 카드도 임의 소각 가능.
  if(['atk','def'].includes(S.phase)){
    P.field.forEach((u,slot)=>{if(u&&['U','M'].includes(u.kind)&&!u.dead)out.push({t:'burnField',slot});});
    P.back.forEach((c,slot)=>{if(c)out.push({t:'burnTerrain',slot});});
  }
  P.hand.forEach((c, h) => {
    if (!c) return;
    const cd = { ...Ct(S, c), cost: costOf(S, c), ...(c.lpOv != null && { lp: c.lpOv }) };
    // 지형: LP + 특수지형은 소울도(12-07 확정: LP=0 지형은 필요한 소울만 지불)
    if (cd.t === 'L' && P.lp >= (cd.lp || 0) && P.back.length < S.opt.backfield && canPay(P, cd.cost)) out.push({ t: 'terrain', h });
    if (cd.t === 'U' && canPay(P, cd.cost)) for (const slot of placement) out.push({ t: 'summon', h, slot });
    // 마법: 지금 턴(공격/방어)과 맞는 것만 놓을 수 있음(12-18 사용자)
    if (cd.t === 'M' && canPay(P, cd.cost) && timingOk(cd, role(S, P.i))) for (const slot of placement) out.push({ t: 'magic', h, slot });
    // 아이템: 내 유닛에만, 유닛당 1개, 계열이 맞아야
    if (cd.t === 'I') P.field.forEach((u, slot) => {
      if (u && u.kind === 'U' && !u.item && canPay(P, itemCost(S, u, cd)) && (P.hand[h]?.eqAny || equipAll(S, u) || canEquip(C(S, u.card), cd))) out.push({ t: 'item', h, slot });
    });
    // 인첸트: 칸·편은 카드에 정해져 있음(편 적=상대 필드). 칸이 비어 있어도 깔 수 있음
    if (cd.t === 'E' && canPay(P, cd.cost)) out.push({ t: 'enchant', h });
    out.push({ t: 'burn', h });
  });
  // 섀도우(3-6): 자기 준비 단계에 내 필드 유닛의 섀도우 버튼. 필요한 소울만 있으면 횟수 제한 없음
  P.field.forEach((u, slot) => shadowsOf(S, u).forEach((sh, k) => {
    if (shadowOpen(S, u, k) && canPay(P, shadowCost(S, u, k))) out.push({ t: 'shadow', slot, k });
  }));
  // 히어로 능력: 카운터가 다 찬 능력(효과를 아는 것만)
  P.hero.forEach((h, k) => { if (heroUsable(S, h)) out.push({ t: 'hero', k }); });
  return out;
}

// Hand placements only. Preserve each existing unit/item and the slot-bound enchants.
function openPlacementSlot(S, P) {
  if (S.opt.fixed || !S.opt.frontInsert) return;
  const occupied = P.field.filter(Boolean);
  for (let i=0;i<P.field.length;i++) {
    P.field[i] = i === 0 ? null : occupied[i-1] || null;
    if (P.field[i]) P.field[i].slot = i;
  }
}
// Optional, ephemeral public replay snapshots. The engine still executes each action once.
// Capture direct log pushes from custom effects too, and restore the log method afterwards.
export function act(S, a, {captureReplay=false,onLocalHand}={}) {
  if(!captureReplay)return act0(S,a);
  const log=S.log, start=log.length, previous=Object.getOwnPropertyDescriptor(log,'push'), push=log.push, captured=new Map(), beforeEvents=new Map(), magicOpponents=new Map(), magicDuels=new Map(), revealedMagic=new WeakSet(), revealedMagicByCard=new WeakMap(), revealedDestroyed=new Map();
  const snapshot=()=>{const board=publicReplayBoard(S);if(onLocalHand)onLocalHand(board,structuredClone(S.players[0].hand));return board;};
  replayCapture.set(S,{beforeEvents,magicOpponents,magicDuels,revealedMagic,revealedMagicByCard,revealedDestroyed,before:()=>({board:snapshot(),index:log.length-start})});
  Object.defineProperty(log,'push',{configurable:true,writable:true,value:function(...events){
    const n=push.apply(this,events), board=snapshot();
    // Local presentation only. Never attach private cards to public boards or logs.
    for(const e of events)captured.set(e,board);
    return n;
  }});
  try{return act0(S,a).map(e=>{const before=beforeEvents.get(e);return captured.has(e)?{...e,board:captured.get(e),...(before&&{beforeBoard:before.board,beforeIndex:before.index}),...(magicOpponents.has(e)&&{castOpponent:magicOpponents.get(e)}),...(magicDuels.has(e)&&{castDuel:magicDuels.get(e)}),...(revealedDestroyed.has(e)&&revealedDestroyed.get(e))}:e;});}
  finally{replayCapture.delete(S);if(previous)Object.defineProperty(log,'push',previous);else delete log.push;}
}
function act0(S, a) {
  const from = S.log.length;
  const P = S.players[actor(S)], cd = a.h != null && a.t !== 'swap' && P.hand[a.h] ? { ...C(S, P.hand[a.h]), cost: costOf(S, P.hand[a.h]), ...(P.hand[a.h].lpOv != null && { lp: P.hand[a.h].lpOv }) } : null;
  const ok = legalActions(S).some(x => x.t === a.t && x.h === a.h && x.slot === a.slot && x.k === a.k && x.to === a.to);
  if (!ok) throw new Error('할 수 없는 행동: ' + JSON.stringify(a));
  switch (a.t) {
    case 'shuffle': {
      P.deck.push(...handCards(P)); S.rng.shuffle(P.deck);
      deal(P); P.life -= 1; P.shuffled = true;
      ev(S, { e: 'shuffle', p: P.i, life: -1 }); checkLife(S); break;
    }
    case 'swap': {
      if (a.slot != null) {
        [P.field[a.slot], P.field[a.to]] = [P.field[a.to], P.field[a.slot]];
        P.field[a.slot].slot = a.slot; P.field[a.to].slot = a.to;
        ev(S, { e: 'fieldSwap', p: P.i, slot: a.slot, to: a.to });
        synergy(S, hooks(S)); break;
      }
      // 핸드 두 칸 맞바꿈(카드를 쓴 것이 아님 → placed 그대로)
      handNorm(P); [P.hand[a.h], P.hand[a.to]] = [P.hand[a.to], P.hand[a.h]];
      ev(S, { e: 'handSwap', p: P.i, h: a.h, to: a.to }); break;
    }
    case 'burn': {                                              // 그 칸만 빔. 6장이 그대로가 아니므로 이후 셔플 불가
      const c = handTake(P, a.h); P.grave.push(c); P.placed = true;
      // 1차 강화 카드를 버리면 표시 개수만큼 무소울(원작 0x4523fe, 카드 자료의 값). 표시가 3개인 카드는 라리슈어뿐이고 5차 강화에도 지워지지 않음(0x462185)
      P.soul.t += Math.max(c.enh1 || c.boost1 && !c.noEnh ? 1 : 0, cd.mark === '1' && (!c.noEnh || cd.markN) ? cd.markN || 1 : 0);
      if (cd.markN && !c.noEnh) c.gsk = { name: '일반공격', rows: [], atk: true, both: true, left: Infinity, src: null };   // 라리슈어는 버리면 공격·방어기술이 일반으로 바뀜(0x452409)
      if ((cd.t === 'U' || cd.t === 'I') && cd.cost && Object.keys(cd.cost.a || {}).length >= 2)   // 듀얼 유닛·아이템(소환 소울 속성 2개 이상)을 버리면 구성 속성별 유소울 1씩 바로(사용자 확정 12-11). 속성 소울 1 = 속성 1 + 총 1
        for (const k of Object.keys(cd.cost.a)) { P.soul.a[k] = (P.soul.a[k] || 0) + 1; P.soul.t += 1; }
      ev(S, { e: 'burn', p: P.i, id: c.id });
      runEffects(S,hooks(S),c.id,P.i,['on_discard'],{src:c.id,sourceCard:c,fromHand:true}); break;
    }
    case 'burnField': {
      // 임의 소각은 전투 파괴나 핸드 소각 효과가 아니다.
      const u=P.field[a.slot];P.field[a.slot]=null;P.placed=true;u.dead=true;
      if(u.kind==='U'){u.card.gk=u.kills||0;u.card.gst=!!u.st?.length;}
      P.grave.push(u.card);
      if(u.item){P.grave.push(u.item);ev(S,{e:'itemGone',p:P.i,id:u.item.id});}
      ev(S,{e:'burnField',p:P.i,id:u.card.id,slot:a.slot});
      compact(S);synergy(S,hooks(S));break;
    }
    case 'burnTerrain': {
      // 기존 지형 제거와 같이 이미 생성한 소울/지불한 비용은 환불·회수하지 않는다.
      const [c]=P.back.splice(a.slot,1);P.grave.push(c);P.placed=true;
      ev(S,{e:'burnTerrain',p:P.i,id:c.id,slot:a.slot});
      synergy(S,hooks(S));break;
    }
    case 'terrain': {
      const before = P.soul.t, publicBefore=publicSoul(S,P.i,other(P.i)).t;
      const c = handTake(P, a.h); P.lp -= cd.lp || 0; pay(P, cd.cost); P.back.push(c); P.placed = true;
      const pr = terrainProduction(S,c);                           // 내려놓은 그 턴부터 소울 생성
      if (pr) { for (const k in pr.a) P.soul.a[k] = (P.soul.a[k] || 0) + pr.a[k]; P.soul.t += pr.t; }
      const bonus = P.fullBonus ? 0 : fullBonus(S, P);
      if (bonus) { P.fullBonus = bonus; P.soul.t += bonus; }
      const soul = (cd.cost || bonus) && { before, paid: cd.cost, produced: pr, ...(bonus && {bonus}), after: P.soul.t };
      const terrainEvent=ev(S, { e: 'terrain', p: P.i, id: c.id, ...(soul && { soul }) });
      publicTerrainTotals.set(terrainEvent,{before:publicBefore,after:publicSoul(S,P.i,other(P.i)).t}); synergy(S, hooks(S)); break;   // 지형 수가 바뀌면 오라도 다시 계산
    }
    case 'summon': {
      const c = handTake(P, a.h); pay(P, cd.cost); P.placed = true;
      openPlacementSlot(S, P);
      const u = makeUnit(S, P, c, a.slot); P.field[a.slot] = u;
      ev(S, { e: 'summon', p: P.i, id: c.id, slot: a.slot, base: { ...u.base } }); synergy(S, hooks(S));
      handExtras(S, u, c);                                          // 3-36·3-90: 핸드에서 받은 아이템·상태
      auraNow(S, hooks(S), u);                                      // 오라를 가진 유닛이면 아군에게 오라 상태
      if (!c.blank) { S.summoning = u; try { runEffects(S, hooks(S), c.id, P.i, ['on_summon'], { self: u, src: c.id, fromHand: true }); } finally { S.summoning = null; } } break;   // 소환시 효과(3-3 2차)
    }
    case 'magic': {
      const c = handTake(P, a.h); rememberHiddenSoul(P,c,cd.cost); pay(P, cd.cost); P.placed = true;
      openPlacementSlot(S, P);
      P.field[a.slot] = { kind: 'M', card: c, slot: a.slot, lv: c.lvOv ?? (cd.lv || 0), owner: P.i, acted: false, placedTurn: S.turn, handSetOwner: P.i, handSetId: c.id };
      ev(S, { e: 'magicSet', p: P.i, id: c.id, slot: a.slot, hidden: true }); if (S.opt.frontInsert && !S.opt.fixed) synergy(S, hooks(S)); break;   // 상대에겐 전투까지 뒷면
    }
    case 'item': {
      const c = handTake(P, a.h); const u = P.field[a.slot]; pay(P, itemCost(S, u, cd)); P.placed = true;
      u.item = c;
      itemPlus(u);
      ev(S, { e: 'equip', p: P.i, id: c.id, slot: a.slot });
      directEquip(S, P, u, c); synergy(S, hooks(S)); break;
    }
    case 'enchant': {
      const c = handTake(P, a.h); rememberHiddenSoul(P,c,cd.cost); pay(P, cd.cost); P.placed = true;
      const destination = enchantDestination(S,P.i,c), F = S.players[destination.field];
      F.ench[destination.slot].push({ card: c, owner: P.i, keep: c.keepOv || +cd.keep || 1, up: Math.max(0, (cd.up || 0) + (c.hup || 0)), placedTurn: S.turn, ok: true, open: false });
      delete c.keepOv;                                          // 옮겨진 인첸트의 남은 유지턴은 한 번만
      ev(S, { e: 'enchantSet', p: P.i, field: F.i, slot: destination.slot, id: c.id, hidden: true }); break;
    }
    case 'shadow': {                                            // 섀도우 사용: 소울 내고 그 섀도우의 효과 실행
      const u = P.field[a.slot]; pay(P, shadowCost(S, u, a.k));
      useShadow(S, hooks(S), u, a.k); synergy(S, hooks(S)); checkLife(S); break;
    }
    case 'hero': { useHero(S, hooks(S), P.i, a.k); synergy(S, hooks(S)); checkLife(S); break; }
    case 'ready': {
      if (S.phase === 'atk') { S.phase = 'def'; ev(S, { e: 'phase', phase: 'def' }); }
      else { synergy(S, hooks(S)); S.inBattle = true; battle(S);   // 마지막 준비 행동으로 바뀐 코인까지 반영하고 전투
        S.inBattle = false; compact(S); for (const P of S.players) delete P.left; synergy(S, hooks(S)); if (S.phase !== 'over') soulCost(S); if (S.phase !== 'over') { S.attacker = other(S.attacker); startTurn(S); } }
      break;
    }
  }
  // 준비 단계 효과로 생긴 빈칸도 행동이 끝나면 양쪽 모두 당긴다.
  // 효과 처리 도중의 임시 슬롯(X)과 스택 규칙은 기존 로직에 맡긴다.
  if (compact(S)) synergy(S, hooks(S));
  return S.log.slice(from);
}

// ---------- 인첸트 ----------
// 턴 시작 유지비(12-18 사용자: 턴 시작에 소울이 들어오면 먼저 냄). 내가 깐 맨 위 인첸트 중
// 이번 턴 발동하는 것(필드 주인의 공/방과 발동시점이 맞는 것)만. 깐 턴엔 없음. 못 내면 이번 배틀 작동 안 함(파괴 안 됨)
function enchantUpkeep(S) {
  for (const P of [S.players[S.attacker], S.players[other(S.attacker)]]) {
    for (const F of S.players) F.ench.forEach((st, slot) => {
      const e = st.at(-1);
      if (!e || e.owner !== P.i || e.placedTurn >= S.turn || !timingOk(Ct(S, e.card), role(S, F.i))) return;
      e.ok = P.soul.t >= e.up;
      if (e.ok) { if(!e.open&&e.up)rememberHiddenSoul(P,e.card,{t:e.up,a:{}}); P.soul.t -= e.up; }
      if (e.up) ev(S, { e: 'enchantUpkeep', p: P.i, field: F.i, slot, up: e.up, paid: e.ok });
    });
  }
}
// 디스인첸트(3-20): 필드에 디스인첸트 마법(cards.json de)이 N장 있으면 인첸트 발동 페이즈 맨 처음에
// 양 진영 각각 첫 칸부터 인첸트가 있는 칸마다 맨 위 1장씩, 최대 N장 파괴(주인의 소각장). Claude 판단: 양 진영 필드의 마법을 모두 센다.
function disenchant(S) {
  let n = 0;
  for (const F of S.players) for (const x of F.field) if (x && x.kind === 'M' && C(S, x.card).de) n++;
  if (!n) return;
  for (const F of [S.players[S.attacker], S.players[other(S.attacker)]]) {
    let left = n;
    for (let slot = 0; slot < F.ench.length && left; slot++) {
      const st = F.ench[slot]; if (!st.length) continue;
      const e = st.pop(); left--;
      S.players[e.owner].grave.push(e.card);
      ev(S, { e: 'disenchant', field: F.i, slot, owner: e.owner, id: e.card.id });
    }
  }
}
// Enchant Start: 칸마다 맨 위 인첸트만, 발동시점이 맞고 유지비를 낸 것이 공개·발동 (효과 실행은 3단계)
function enchantStart(S) {
  ev(S, { e: 'phase', phase: 'enchant' });
  disenchant(S);
  enchantStateStart(S,hooks(S));
  // 발동 순서(12-25 원작 확인): 인첸트 레벨 낮은 것부터, 같은 레벨이면 공격 쪽 필드 먼저, 그다음 앞 칸부터
  const L = [];
  for (const F of [S.players[S.attacker], S.players[other(S.attacker)]]) F.ench.forEach((st, slot) => { const e = st.at(-1); if (e) L.push({ F, e, slot, lv: e.card.lvOv ?? C(S, e.card).lv ?? 0 }); });
  L.sort((a, b) => a.lv - b.lv);
  S.casting = (S.casting || 0) + 1;
  for (const { F, e, slot } of L) {
    if (F.ench[slot].at(-1) !== e || !timingOk(Ct(S, e.card), role(S, F.i))) continue;
    if (!e.ok) { ev(S, { e: 'enchantIdle', field: F.i, slot, owner: e.owner, id: e.card.id }); continue; }
    e.open = true;
    discloseSoulPayment(S,e.card);
    ev(S, { e: 'enchant', field: F.i, slot, owner: e.owner, id: e.card.id });
    fireEnchant(S, F, e, slot);
  }
  enchantDone(S);
}
// 인첸트 한 장. 파괴된 카드는 인첸트 단계가 끝날 때까지 자기 칸을 차지하고, '다음 위치'는 인첸트가 놓인 칸의 바로 다음(12-25 원작 확인)
// 인첸트 효과의 아군/적군 = enchSide 기준, 슬롯 유닛 = 그 칸에 있는 유닛
function fireEnchant(S, F, e, slot) {
  const was = S.castM, made = S.castMade; S.castM = { card: e.card, slot, owner: F.i }; S.castMade = 0;
  runEffects(S, hooks(S), e.card.id, enchSide(S, F, e), ['on_enchant'], { placer: e.owner, slotUnit: F.field[slot]?.kind === 'X' ? null : F.field[slot], src: e.card.id, slot, mslot: slot, field: F.i, sourceCard: e.card });
  S.castM = was; S.castMade = made;
}
function enchantDone(S) {
  if (!--S.casting) for (const Q of S.players) for (let i = 0; i < Q.field.length; i++) if (Q.field[i]?.kind === 'X') Q.field[i] = null;
  compact(S);
}
// 인첸트 효과문의 '아군' = 상대 필드에 까는(칸=적) 카드는 깔린 쪽(12-24 사용자 확정), 내 필드용 카드는 깐 사람
const enchSide = (S, F, e) => C(S, e.card).side === 'foe' ? F.i : e.owner;
// 유지턴은 자기 발동 시점의 턴(깔린 쪽 기준 공격/방어턴, 공방은 매 턴)이 끝날 때만 1씩 줄고(아래 깔린 것·유지비 못 낸 것도), 0이면 깐 사람의 소각장으로 (12-10 확정, 12-24 재확인)
function enchantTick(S) {
  for (const F of S.players) F.ench.forEach((st, slot) => {
    for (const e of st) if (e.fresh !== S.turn && timingOk(Ct(S, e.card), role(S, F.i))) e.keep -= 1;   // fresh = 이번 턴 인첸트 효과로 새로 생긴 것(원작: 발동하지 않은 턴에는 안 줄어듦)
    for (const e of st.filter(x => x.keep <= 0)) {
      S.players[e.owner].grave.push(e.card);
      const tm = e.card.tmEnch ? e.card.tmOv : null;           // 인첸트가 스스로 바꾼 발동 시점: 소각장에 가면 원래대로
      if (tm) { delete e.card.tmOv; delete e.card.tmEnch; }
      ev(S, { e: 'enchantEnd', field: F.i, slot, owner: e.owner, id: e.card.id });
      if(e===st.at(-1)&&e.open&&e.ok&&timingOk(tm?{...C(S,e.card),tm}:Ct(S,e.card),role(S,F.i)))
        runEffects(S,hooks(S),e.card.id,enchSide(S,F,e),['on_enchant_expire'],{placer:e.owner,slotUnit:F.field[slot],src:e.card.id,expire:true,slot,field:F.i,sourceCard:e.card});
    }
    F.ench[slot] = st.filter(x => x.keep > 0);
  });
}

// ---------- 전투 ----------
// 한 번 싸우고 살아남은 방어 유닛은 앞에 새 유닛·마법이 생겨도 전투창에 계속 남음(12-18 사용자). 파괴·교체·이동·행동불능이면 다시 앞에서부터
function held(S, D) {
  const u = S.window;
  return u && u.owner === D.i && D.field[S.windowSlot] === u && !stunned(u) ? u : null;
}
// 방어 쪽 전투창 카드: 앞에서부터 유닛, 또는 방어턴에 쓸 수 있는 마법(못 쓰는 마법은 건너뛰고 필드에 남음)
function defFront(S, D) {
  return D.field.find(x => x && ((x.kind === 'U' && !stunned(x)) || (x.kind === 'M' && !x.acted && fieldTimingOk(S, x, 'def'))));  // 행동불능 유닛은 막지 못함
}
function fireMagic(S, P, m, opponent=null, duel=null) {
  // 효과가 도는 동안 마법은 자기 칸을 차지하고, 효과가 끝난 뒤 소각장으로 감(12-25 원작 확인)
  m.acted = true; S.casting = (S.casting || 0) + 1; const was = S.castM; S.castM = m; const made = S.castMade; S.castMade = 0;
  discloseSoulPayment(S,m.card);
  const event=ev(S, { e: 'magic', p: P.i, slot: m.slot, id: m.card.id, lv: m.lv });
  // Display context only: the already chosen opposing combatant is not a spell target.
  const capture=replayCapture.get(S);
  if(capture){
    capture.magicOpponents.set(event,opponent?.kind==='U'&&opponent.owner!==P.i&&S.players[opponent.owner].field[opponent.slot]===opponent?combatView(opponent):null);
    if(duel)capture.magicDuels.set(event,{...duel,casterKey:m.card.k});
  }
  if (!magicWatch(S, hooks(S), P.i, m.card)) runEffects(S, hooks(S), m.card.id, P.i, ['activated', 'turn_start'], { src: m.card.id, sourceCard: m.card, mslot: m.slot });
  delete S.stageBoost; delete S.physToHp;
  S.castM = was; S.castMade = made;
  if (!--S.casting) for (const Q of S.players) for (let i = 0; i < Q.field.length; i++) if (Q.field[i]?.kind === 'X') Q.field[i] = null;
  const at = P.field.indexOf(m); if (at >= 0) { P.field[at] = null; P.grave.push(m.card); }
  if (S.inBattle) compact(S);
  magicUsed(S, hooks(S), P.i, m.card);
}
// 효과 실행기에 넘기는 도구
const hooks = S => ({ ev: e => ev(S, e), destroy: (P, u, why, by) => destroy(S, P, u, why, by), stat: (u, k) => stat(u, k),
  itemUp: (u, g, c) => itemUp(u, g, c),
  summon: (P, id, slot, o) => fxSummon(S, P, id, slot, o), transform: (u, id, o) => fxTransform(S, u, id, o), equip: (u, id, o) => fxEquip(S, u, id, o), handExtras: (u, card) => handExtras(S, u, card), canEquip: (u, cd) => equipAll(S,u)||canEquip(C(S,u.card),cd) });
// Attack-triggered equipment is selected at the original skill timing but
// installed only after the hit and destruction checks. The old equipment stays
// active for this attack; new equipment is visible for a subsequent counter.
function attackEquipment(H) {
  const pending = [];
  let collecting = true;
  const afterAttack = fn => collecting ? pending.push(fn) : fn();
  return {
    H: { ...H, afterAttack, equipNow: H.equip, equip: (...args) => afterAttack(() => H.equip(...args)) },
    finish() { collecting = false; const changed = pending.length > 0; for (const fn of pending) fn(); pending.length = 0; return changed; }
  };
}
// ---- 효과로 생기는 카드(3-4 2차). 새 카드 = 덱·핸드에서 온 것이 아니라 새로 만든 것(k 새 번호) ----
// 효과 소환: 소환시 효과 없음(12-25 원작), 상성은 다음 턴부터(규칙설명 상성 1번 — 강제 소환은 그 턴 상성 없음)
function fxSummon(S, P, id, slot, o = {}) {
  if (P.field[slot]) return null;
  const u = makeUnit(S, P, o.card || { id, k: S.uid++, made: true }, slot); P.field[slot] = u; u.affAt = S.turn + 1;
  if (o.stun) u.acted = true;
  if (o.ncs) u.ncs = true;                                          // 마스터콜링으로 생긴 유닛: 소울 구성 전부 무소울(사용자 12-19)
  ev(S, { e: 'summon', p: P.i, id, slot, base: { ...u.base }, by: 'effect' });
  // 소환시 상태·효과는 핸드에서 직접 소환할 때만(12-25 원작 확인). 효과로 나온 유닛은 받지 않음
  return u;
}
// 교체: 같은 칸에 새 유닛(능력치·상태·기술은 새 카드 기준, 행동 여부 유지). 아이템은 없어짐 → 소각장(사용자 12-18)
// 원래 카드는 소각장으로 감(12-25 원작 확인). 상태로 바뀔 때(S.stTick)는 사라짐. since = 이 번호 이후 만들어진 유닛은 소환 도중 맞춤이라 제외
export function fxTransform(S, u, id, o = {}) {
  const P = S.players[u.owner];
  if (P.field[u.slot] !== u || CUSTOM[u.card.id]?.noMorph) return;   // noMorph: 다른 카드로 변경되지 않는 유닛
  if (!S.stTick && !(o.since != null && u.seq >= o.since)) {
    if (u.kind === 'U') { u.card.gk = u.kills || 0; u.card.gst = !!u.st?.length; }
    const G = swapGrave(S, P); G.push(u.card); (S.swapped = S.swapped || []).push([u.card, G]);
  }
  if (C(S, { id }).t === 'M') {                                     // 3-80: 유닛 → 필드 마법(보물개봉·울티밋퓨전). 아이템은 소각장, 행동 여부 유지
    if (u.item) P.grave.push(u.item);
    // 풍랑이 지정한 폭풍우는 새로 생성된 공개 결과다. 소유자·행동 가능 여부와 일반 비공개 카드는 그대로 유지한다.
    const publicResult = S.castM?.card.id === 'M02412' && id === 'M00015';
    P.field[u.slot] = { kind: 'M', card: { id, k: S.uid++, made: true }, owner: P.i, slot: u.slot, lv: C(S, { id }).lv || 0, acted: u.acted, placedTurn: S.turn, ...(publicResult && { publicResult: true }) };
    ev(S, { e: 'transform', p: P.i, slot: u.slot, from: u.card.id, id, ...(publicResult && { publicResult: true }) }); synergy(S, hooks(S)); return;
  }
  const n = makeUnit(S, P, { id, k: S.uid++, made: true }, u.slot);
  const it = u.item, keep = it && (S.castM ? KEEP_ITEM.has(S.castM.card.id) : !!S.striking);   // 전투 중 기술로 교체되면 아이템을 이어받음(원작)
  if (it && !keep) swapGrave(S, P).push(it);
  n.acted = u.acted; n.affAt = S.turn + 1;
  P.field[u.slot] = n;
  ev(S, { e: 'transform', p: P.i, slot: u.slot, from: u.card.id, id });
  if (keep) { u.item = null; n.item = it; const rate = n.rate; runEffects(S, hooks(S), it.id, P.i, ['passive'], { unit: n, src: it.id }); ownRate(n, it, rate); itemAdjust(n); }
}
// 핸드에서 직접 장착: 원작은 장착 효과(아이템빌드업)를 먼저, 아이템 능력치를 나중에 붙임
// 원작: 아이템 기술이 그 전에 부여된 기술·기술봉쇄를 덮어씀
function itemReset(u) { if (!itemSkill(u)) return; u.gsk = null; if (u.sealed && !u.st?.some(s => s.name === '망각' || s.name === '봉인')) u.sealed = false; }
export function directEquip(S, P, u, c) {
  const slot = u.slot, o = { src: c.id, direct: true };
  itemReset(u); delete c.affAt;
  runEffects(S, hooks(S), c.id, P.i, ['on_equip'], { unit: u, ...o });
  if (P.field[slot] !== u || u.item !== c) return;   // 효과로 다른 카드가 됐거나 아이템이 바뀜
  const rate = u.rate; runEffects(S, hooks(S), c.id, P.i, ['passive'], { unit: u, ...o }); cardTextItem(S, u, rate); ownRate(u, c, rate); itemAdjust(u);
}
// 장착으로 바뀐 코인 확률은 아이템에 적어 둠: 벗기거나 바꾸면 같이 사라짐(12-31 원작 확인)
function ownRate(u, it, rate) { if (!it || u.item !== it) return; it.rateOwn = (u.rate || 0) - (rate || 0); u.rate = rate; }
// 장착: 있던 아이템은 소각장으로, 새 아이템의 장착 효과 발동
function fxEquip(S, u, id, o = {}) {
  const P = S.players[u.owner];
  if (!u || u.kind !== 'U' || P.field[u.slot] !== u) return;
  if (u.item && S.castM && (globalThis.FREE_ALL || EQUIP_FREE.has(S.castM.card.id))) return;   // 이미 아이템을 낀 유닛은 건너뛰는 마법·인첸트
  if (u.item && S.striking && !S.castM) return;   // 전투 중 기술로 생기는 장착도 이미 아이템이 있으면 건너뜀(원작)
  if (u.item) { P.grave.push(u.item); u.mods = u.mods.filter(m => m.src !== u.item.id); if (u.gsk && u.gsk.src === u.item.id) u.gsk = null; resetTurn(u); }
  u.item = o.card || { id, k: S.uid++, made: true }; itemReset(u);
  if (o.plus) u.item.plus = { ...o.plus };
  itemPlus(u);
  u.item.affAt = S.turn + 1;                                      // 효과로 장착한 아이템의 상성은 다음 턴부터(공식 규칙글, 1-1 원작 대조)
  ev(S, { e: 'equip', p: P.i, id, slot: u.slot, by: 'effect' });
  const rate = u.rate;
  // 원작: 아이템빌드업의 상태(응축·클랜·세력 …)는 핸드에서 직접 장착할 때만 걸림(12-25 대조)
  const eq0 = S.fxEq; S.fxEq = id; try {runEffects(S, hooks(S), id, P.i, BUILD_ONLY.has(id) ? ['passive'] : ['passive', 'on_equip'], { unit: u, src: id, skipDoubleChain: !!o.skipDoubleChain }); } finally { S.fxEq = eq0; }
  if (o.mag) u.item.mag = { ...o.mag };
  if (o.noStat) u.item.noStat = o.noStat;   // true: 아이템 수치 없음, 배열: 그 수치로 바꿈
  cardTextItem(S, u, rate); ownRate(u, u.item, rate);
  itemAdjust(u); battleAff(S, u);
}
// 12-24 사용자 확정: 유닛이 만들어 낸 아이템은 그 유닛 카드 글의 수치(card.textOf = 만든 유닛). 원래 있는 아이템은 자기 수치 그대로
function cardTextItem(S, u, rate) {
  const it = u.item; if (!it?.textOf) return;
  const row = (S.effects[it.textOf] || []).find(r => r[0] === 'passive' && r[3] === 'modify_stats' && r[1] === '아이템 장착=' + S.cards[it.id].n);
  if (!row) return;
  u.mods = u.mods.filter(m => !(m.src === it.id && m.until === 'equip'));
  u.rate = rate;
  for (const kv of row[4].split(';')) { const [s, v] = kv.split('='); u.mods.push({ s, d: Number(v), until: 'equip', src: it.id }); }
}
function itemAdjust(u) {
  // 추가 수치와 아이템 수치의 부호가 반대면 합친 값으로 적용(▲▼ 기호가 한쪽만 막지 않게, 원작)
  const it0 = u.item; for (const s of Object.keys(it0?.plus || {})) {
    const p = u.mods.find(m => m.src === it0.id && m.s === s && m.until === 'perm' && m.d === it0.plus[s]), e = u.mods.find(m => m.src === it0.id && m.s === s && m.until === 'equip');
    if (p && e && p.d * e.d < 0) { p.d += e.d; e.d = 0; if (!p.d) u.mods.splice(u.mods.indexOf(p), 1); u.mods.splice(u.mods.indexOf(e), 1); }
  }
  magItem(u);
  const it = u.item; if (!it || !(it.flip || it.coinPlus)) return;
  for (let k = 0; k < (+it.flip || 0); k++) u.mods = u.mods.map(m => { if (m.src !== it.id) return m; if (m.set != null) { const { set, ...r } = m; return { ...r, d: set }; } if (m.d < 0) { const { d, ...r } = m; return { ...r, set: -d }; } return m; });
  if (it.coinPlus) { it.rateOwn = 0; for (const k of ['ap', 'dp', 'hp']) u.mods.push({ s: 'coin_' + k, d: 1, until: 'equip', src: it.id }); }
}
function itemPlus(u) { for (const s of u.item?.xsk || []) if (!u.xsk?.some(t => t.ik === u.item.k && t.name === s.name)) u.xsk = [...(u.xsk || []), { ...s, ik: u.item.k }]; if (u.item?.teach) { u.gsk = { ...u.item.teach }; if (u.gsk.atk || u.gsk.both) u.sealed = false; } for (const [s, d] of Object.entries(u.item?.plus || {})) if (d) u.mods.push({ s, d, until: 'perm', src: u.item.id }); }
// 아이템 수치의 크기만 늘림(원작): 없는 칸은 그대로, '-'는 더 줄고 '='는 값이 커짐
function magItem(u) { if (u.item?.noStat) { const it = u.item; u.mods = u.mods.filter(m => !(m.src === it.id && m.until === 'equip')); if (Array.isArray(it.noStat)) for (const m of it.noStat) u.mods.push({ ...m, until: 'equip', src: it.id }); } if (u.item?.mag) itemUp(u, u.item.mag, u.item.magN); }
// conv: 수치가 없던 칸도 +로 바뀌어 늘어남
export function itemUp(u, g, conv) { const it = u.item, mine = m => m.src === it.id && m.until === 'equip', had = new Set(u.mods.filter(m => mine(m) && (m.set != null || m.d)).map(m => m.s));
  u.mods = u.mods.map(m => { if (mine(m) && m.v && g[String(m.s).replace('sym:', '')] && /^sym:/.test(m.s)) return { ...m, v: m.v + g[m.s.slice(4)] }; const d = mine(m) ? g[m.s] : 0; return !d ? m : m.set != null ? { ...m, set: m.set + d } : m.d ? { ...m, d: m.d + Math.sign(m.d) * d } : m; });
  if (conv) for (const [s, d] of Object.entries(g)) if (d && !had.has(s)) u.mods.push({ s, d, until: 'equip', src: it.id }); }
// 동시 발동: 낮은 레벨 먼저, 같으면 공격 쪽 먼저
function fireBoth(S, A, x, D, y) {
  const list = [[A, x], [D, y]];
  if (y.lv < x.lv) list.reverse();
  // Only the two actual opposing spells are revealed for this replay clash.
  // Their execution order remains the original level/attacker rule.
  const capture=replayCapture.get(S);
  const pair=capture?list.map(([P,m])=>({p:P.i,slot:m.slot,id:m.card.id,key:m.card.k,lv:m.lv,revealedSpell:true})):null;
  if(capture){for(const m of [x,y]){capture.revealedMagic.add(m);capture.revealedMagicByCard.set(m.card,m);}}
  for(const m of [x,y])discloseSoulPayment(S,m.card);
  let first=true;
  for (const [P, m] of list) if (P.field[m.slot] === m && !m.acted) {
    fireMagic(S, P, m, null, pair?{first,pair}:null);first=false;
  }   // 먼저 발동한 마법이 상대 마법을 파괴했거나 행동불능으로 만들었으면 발동 안 함(3-10)
}
// 필드에 빈자리가 생기면 뒤 카드가 앞으로 당겨짐(매뉴얼, 12-25 원작 확인). 인첸트는 칸에 붙어 있어 움직이지 않음
function compact(S) {
  if (S.opt.fixed) return false;                    // fixed: 빈칸을 둔 채 확인하는 시험용
  let changed = false;
  for (const P of S.players) {
    const F = P.field, L = F.filter(Boolean); if (F.slice(0, L.length).every(Boolean)) continue;
    changed = true;
    for (let i = 0; i < F.length; i++) { F[i] = L[i] || null; if (F[i]) F[i].slot = i; }
  }
  if (S.window) S.windowSlot = S.window.slot;
  return changed;
}
function battle(S) {
  compact(S);
  synergy(S, hooks(S));                                           // 전투 직전에 오라·상성을 한 번 더 계산
  enchantStart(S);
  ev(S, { e: 'phase', phase: 'battle' });
  const A = S.players[S.attacker], D = S.players[other(S.attacker)], rate = S.opt.coinRate;
  // 차례: 이미 지나간 카드들 바로 다음 칸. 앞 카드가 사라져 당겨지거나 뒤로 옮겨져도 건너뛰거나 두 번 하지 않음
  const next = L => { let n = -1; for (const x of L.slice(0, -1)) n = Math.max(n, A.field.indexOf(x)); return n + 1 + (L.length && A.field[n + 1] === L.at(-1) ? 1 : 0); };
  let past = [];
  for (let s = 0; s < S.opt.slots; compact(S), s = S.opt.fixed ? s + 1 : next(past)) {
    past = A.field.slice(0, s + 1);
    const u = A.field[s];
    if (!u) { if (S.opt.fixed) continue; break; }
    if (u.acted) continue;
    if (u.kind === 'M') {                                       // 공격 쪽 마법: 슬롯 순서대로 전투창에서 발동
      if (!fieldTimingOk(S, u, 'atk')) continue;             // 못 쓰는 마법은 필드에 남음
      const y = held(S, D) || defFront(S, D);
      if (y && y.kind === 'M') fireBoth(S, A, u, D, y); else fireMagic(S, A, u, y);
      continue;
    }
    if (u.kind !== 'U') continue;
    let d = held(S, D) || defFront(S, D);
    for (let g = 0; d && d.kind === 'M' && g < S.opt.slots; g++) { fireMagic(S, D, d, u); d = held(S, D) || defFront(S, D); } // 유닛과 마법이 만나면 마법 먼저
    if (!alive(S, u) || u.acted) continue;                  // 마법으로 공격 유닛이 사라졌거나 행동불능이 된 경우
    if (!d) {                                                   // 막을 유닛·마법 없음 → AP와 상관없이 레벨만큼 라이프(12-18). 공격 기술은 발동하지 않음(원작은 유닛과 싸울 때만 기술을 부름)
      const before=replayBefore(S), equipment = attackEquipment(hooks(S));
      D.life -= u.lv; u.acted = true; u.kills++; // 2026-12-27 사용자: 라이프 직접 공격도 유닛 킬 수 +1
      ev(S, { e: 'direct', p: D.i, from: s, life: -u.lv, source: combatView(u) },before);
      equipment.finish();
      if (checkLife(S)) return; continue;
    }
    fight(S, A, u, D, d, rate);
    if (alive(S, u)) u.acted = true;                       // 살아남은 공격 유닛은 자기 자리로, 행동불능
  }
  // Ready magic resolves even if no combatant met it. Ordinary spells
  // still obey their current role; forced spells use fieldTimingOk's
  // existing exception. Preserve all card-specific effect conditions.
  const waiting = () => [A,D].flatMap(P=>P.field)
    .find(m=>m?.kind==='M'&&!m.acted&&fieldTimingOk(S,m,role(S,m.owner)));
  for (let n=0, m; (m=waiting()); n++) {
    if (n>=100) throw Error('remaining field magic resolution loop');
    fireMagic(S,S.players[m.owner],m);
    if (checkLife(S)) return;
  }
  S.window = null;
  ev(S, { e: 'phase', phase: 'battleEnd' });
}

// 유닛 한 쌍의 전투: 코인 → 공격 → (못 죽이고 반격 막기가 없으면) 반격. 반격도 공격(12-18 사용자)
const alive = (S, u) => S.players[u.owner].field[u.slot] === u;
const hpProt = u => symOf(u, 'hp') === '★' || symOf(u, 'hp') === '▲';
// Snapshot of public combatants at the event instant; never used to resolve combat.
const combatView = u => ({ p: u.owner, key: u.card.k, slot: u.slot, id: u.card.id, stats: ['ap','dp','hp'].map(k => stat(u,k)) });
function fight(S, A, u, D, d, rate) {
  // 2026-12-27 사용자: 유닛마다 첫 대치에서만 코인 판정, 다음 턴까지 결과 유지.
  // 코인이 없는 유닛도 빈 배열로 판정 완료를 기억한다.
  const verdict = x => {
    const rolled = !Array.isArray(x.flips);
    if (rolled) {
      x.flips = flip(S, x, rate);
      x.coinUp = { t: S.turn, n: x.flips.reduce((n, v) => n + v, 0) };
    }
    return { ...combatView(x), f: [...x.flips], rolled };
  };
  const before=replayBefore(S), a = verdict(u), b = verdict(d);
  ev(S, { e: 'coin', a, d: b },before);
  // 코인 결과 HP가 0 이하가 된 유닛은 서로 공격하기 전에 바로 파괴(2027-01-01 사용자, 원작 설명서 '슬라임 0/0/0 소멸').
  // 유닛에게 파괴된 것이 아니므로 '자신 파괴시' 기술과 상대 킬은 없음. 남은 공격 유닛은 이번 공격 기회를 쓴 것으로 봄
  const fell = [u, d].filter(x => stat(x, 'hp') <= 0 && !hpProt(x));
  if (fell.length) {
    for (const x of fell) destroy(S, S.players[x.owner], x, 'effect');
    S.window = alive(S, d) ? d : null; S.windowSlot = d.slot;
    return;
  }
  const r = strike(S, A, u, D, d, 'attack');
  if (!r.gone && alive(S, u) && alive(S, d) && !r.noCounter) strike(S, D, d, A, u, 'counter');
  S.window = alive(S, d) ? d : null; S.windowSlot = d.slot;   // 살아남은 방어 유닛은 전투창에 남음
}
// s가 t를 한 번 공격. 순서: 기술봉쇄(공격 쪽 → 방어 쪽) → 방어 쪽 방어기술 → 공격 쪽 공격기술 → 데미지 → 공격 후 효과 → 파괴·처치 기술
// 원작은 전투에 나가는 순간 두 유닛 모두 '행동함'으로 표시한 뒤 기술을 부름 → "행동 가능한 첫 유닛"을 고를 때 싸우는 두 유닛은 빠짐.
// 2 = 전투 중 표시. 기술이 행동불능(true)·행동 회복(false)으로 바꾸지 않았으면 끝나고 원래 값으로 되돌림
function strike(S, P, s, Q, t, kind) {
  const was = [s, t].map(u => u.acted); s.acted = t.acted = 2;
  S.striking = (S.striking || 0) + 1; const aim = S.target; S.target = t; const hitter = S.hitter; S.hitter = s;
  try { return strike0(S, P, s, Q, t, kind); }
  finally { S.hitter = hitter; S.striking--; if (aim) S.target = aim; else delete S.target; [s, t].forEach((u, i) => { if (u.acted === 2) u.acted = was[i]; });
            for (const p of S.players) for (const u of p.field) if (u?.acted === 2) { u.acted = u.owner === P.i ? kind === 'attack' || was[0] : was[1]; if (u.owner === P.i && S.cards[s.card.id]?.sk === '파인드코어') u.kills = 0; } }   // 싸우다 다른 카드로 바뀐 유닛
}
function strike0(S, P, s, Q, t, kind) {
  const before=replayBefore(S);
  const H = hooks(S);
  const fx = { n0: S.players.map(p => ({ f: p.field.filter(Boolean).length, b: p.back.length, g: p.grave.length, h: p.hand.filter(Boolean).length })), bonus: 0, reduce: 0, ignoreDp: false, staged: false, power: null, noCounter: false, hpDmg: 0, dpDmg: 0, through: false,
               lost: new Map(), ap0: new Map([[s, stat(s, 'ap')], [t, stat(t, 'ap')]]), dp0: new Map([[s, stat(s, 'dp')], [t, stat(t, 'dp')]]), hp0: new Map([[s, stat(s, 'hp')], [t, stat(t, 'hp')]]), foeSlot: t.slot, striker: s, slots: { atk: s.slot, def: t.slot } };
  const AT = ['on_attack'], DT = ['on_defend', 'on_damaged'];
  S.mods0 = new Set(t.mods);
  S.oblit = S.effects && stat(s, 'ap') > 0 && (/^오블리비언$/.test(skillName(S, s, true) || '') || skillName(S, s, true) === '기억소멸' && !/^(기술흡수|리플렉션아머|강한격노|힘의원천|영웅적위업|슬픈자의영광|근원의지혜|신념의관철|천상의지휘)$/.test(publicSkillNames(S, t)?.defense || '')) ? t : null;
  const LD0 = S.laterDeath, LD = S.laterDeath = { u: t }, field0 = S.players[t.owner].field.slice(), lastSkill = () => { S.laterDeath = LD0; const f = LD?.run; if (f) { LD.run = null; if (t.dead && t.card.id !== 'U05043') t.mods = t.mods.filter(m => !m.late);   /* 핸드로 돌아가는 기술은 그 전 수치를 가져감(원작) */ const n = s.counted; if (n) s.kills--;
      // 같은 공격에 쓰러진 다른 유닛도 이때까지는 자리를 차지함(원작): 빈자리 수와 끼워 넣는 칸을 셀 때만
      // 효과도 이 유닛들을 고를 수 있어서, 첫 유닛·다음 유닛에게 주는 효과는 이미 쓰러진 유닛에게 헛나감. 카드는 아직 소각장에 없음
      const TP = S.players[t.owner], F = TP.field, hold = []; if (F.every((u, i) => !u || u === field0[i])) field0.forEach((u, i) => { if (!u || u === t || !u.dead || F[i] || u.kind !== 'U') return;
        const g = TP.grave.lastIndexOf(u.card), it = u.item ? TP.grave.lastIndexOf(u.item) : -1; if (g < 0) return; if (it >= 0) TP.grave.splice(it, 1); TP.grave.splice(TP.grave.lastIndexOf(u.card), 1); u.dead = false; F[i] = u; hold.push([u, i, g, it >= 0 ? u.item : null]); });
      const own = t.slot; if (t.dead && F[own] && F[own] !== t && !field0.includes(F[own])) t.slot = Math.max(-1, ...F.map((u, i) => (u && field0.indexOf(u) >= 0 && field0.indexOf(u) < own ? i : -1)));   // 쓰러진 자리에 다른 유닛이 이미 나왔으면, 그 앞에 끼워 넣음(원작)
      f(); t.slot = own; for (const [u, i, g, item] of hold) { const at = F.indexOf(u); if (at < 0) { if (!F[i] || F[i].card === u.card) continue; TP.grave.push(u.card); continue; } F[at] = null; u.dead = true; TP.grave.splice(Math.min(g, TP.grave.length), 0, u.card); if (item) TP.grave.push(item); }
      if (n && S.noKill !== t) s.kills++; } delete s.counted; };   // 이번 킬은 '자신 파괴시'가 끝난 뒤에 세어짐(원작)
  const equipment = attackEquipment(H), attackH = equipment.H;
  if (t.card.id === 'U06794' && !t.noAbility && !t.sealed && !t.st?.some(v => v.name === '망각')) s.sealed = s.sealed || 'turn';   // 균형의수호자: 어떤 공격특기(기술파괴 포함)보다 먼저 일반공격으로
  if (!s.sealed && !t.sealed && !t.noAbility) { const d = publicSkillNames(S, t)?.defense; if (d === '기술방어' && !/^(생명약화|본질의힘|기술파괴|혼돈의주관자)$/.test(publicSkillNames(S, s)?.attack || '')) s.sealed = 'turn'; }   // 기술방어는 기술봉쇄보다 먼저(원작)
  runSkills(S, attackH, s, t, AT, 'seal', fx);
  fx.dn0 = S.effects && publicSkillNames(S, t)?.defense;
  let mute = null;   // 상대 기술을 없애는 공격(원작): 본질의힘·기술무력화는 방어기술을 처음부터, 오블리비언·기계신의평정은 데미지 계산 뒤에 도는 방어기술만 막음
  if (S.effects && alive(S, t)) { const an = publicSkillNames(S, s)?.attack;
    if (an === '본질의힘' || an === '기술무력화' && stat(s, 'ap') > 0 || (S.oblit || (an === '사형선고' || an === '폭풍의동전') && stat(s, 'ap') > 0 || s.card.id === 'U08338' && an === '암흑' && stat(s, 'ap') > 0 || an === '선물전달' && stat(s, 'ap') > 0 && !t.item && stat(s, 'ap') - stat(t, 'dp') < stat(t, 'hp') || an === '뇌광검기' && stat(s, 'ap') >= 4 && Q.field.filter(Boolean).at(-1) === t || an === '기계신의평정' || an === '냉철한전략' || an === '전략선택' && P.hand.some(h => h && S.cards[h.id].t === 'U')) && /^(방어자세|천상의지휘|근원의지혜|슬픈자의영광|신비의영단|힘의원천)$/.test(publicSkillNames(S, t)?.defense || '')) mute = t; else if (an === '웨폰세일' && stat(s, 'ap') > 0 && /^(방어자세|천상의지휘|근원의지혜|슬픈자의영광|신비의영단|힘의원천|격노|강한격노|전략예측|기술흡수|기술제거|리플렉션아머|리플렉션실드|데스메모리|네이밍디펜스|증오확산|코인플레어|서먼슬라임|블러드퓨리)$/.test(publicSkillNames(S, t)?.defense || '')) mute = t; else if (an === '어스푸쉬' && stat(s, 'ap') > 0 && Q.field.filter(Boolean).length < 5 && /^(방어자세|천상의지휘|근원의지혜|슬픈자의영광|힘의원천|코인플레어|리플렉션아머|기술흡수|데스메모리)$/.test(publicSkillNames(S, t)?.defense || '')) mute = t; }
  if (mute) S.oblit = t;
  if (S.effects && skillName(S, t, false) === '켄드헬스다운' && stat(s, 'hp') > 0) { fx.hpLag = 1; if (stat(t, 'hp') > 1) fx.defLag = stat(t, 'hp'); }   // 방어기술이 깎은 HP 1은 공격기술의 계산에는 안 들어감(원작)
  const late = lateSeal(S, t); let was;   // 기술제거·전략예측: 공격 쪽 기술이 다 발동한 뒤, 데미지가 들어가기 직전에 걸림(원작 0x4ca530·0x4cff82)
  if (alive(S, t) && !late && !mute) runSkills(S, H, t, s, DT, 'seal', fx);
  if (alive(S, t) && !late && !mute) {
    const r0 = fx.reduce; runSkills(S, H, t, s, DT, 'pre', fx);
    const cut = fx.reduce - r0;      // 방어기술의 '데미지 감소'는 공격기술이 데미지를 셈하기 전에 들어감(원작 0x4d5952 앞) → 흡혈·조롱·혼란 등이 줄어든 데미지로 계산
    if (cut) { fx.reduce = r0; fx.cut = cut; if (cut >= 999) { const o = fx.o ||= { mul: 1, div: 1 }; o.mul = 0; o.DP = Math.max(0, o.DP ?? stat(t, 'dp')); } else fx.bonus -= cut; }
  }
  if (alive(S, s)) runSkills(S, attackH, s, t, AT, 'pre', fx);
  if (alive(S, s) && alive(S, t)) {
    const ap = fx.o ? Math.trunc(((fx.power ?? stat(s, 'ap')) * fx.o.mul + Math.trunc(fx.o.div / 2)) / fx.o.div) : fx.power != null ? fx.power : stat(s, 'ap');
    const K = fx.res, atk = K ? K.t.hp?.[0] === '-' ? K.t.hp[1] : 0 : (fx.noAp ? 0 : Math.max(0, ap)) + fx.bonus;                     // 추가데미지는 AP가 0이어도 더함 (0(+N))
    const dp = K ? 0 : fx.ignoreDp ? 0 : fx.o?.DP ?? stat(t, 'dp');                 // 일반 공격에서 DP는 깎이지 않고 매번 막음(12-18). 마이너스 DP는 그만큼 더 아픔(12-23)
    let hp;
    if (fx.staged) {                                            // 방체 단계별: DP부터 깎고 남은 만큼 HP
      const toDp = Math.min(dp, atk);
      if (toDp > 0 && symOf(t, 'dp') !== '★' && symOf(t, 'dp') !== '▲') { const before=stat(t,'dp');t.dpDmg = (t.dpDmg || 0) + toDp;fx.dpDmg=Math.max(0,before-stat(t,'dp')); }
      hp = atk - toDp;
    } else hp = Math.max(0, atk - dp);
    fx.through = atk > dp;
    hp = Math.max(0, hp - fx.reduce);
    if (atk <= 0 || hpProt(t)) hp = 0;                          // ★·▲ HP는 데미지로 줄지 않음
    if (frail(t)) hp *= 2;                                       // 3-48: 허약
    if (t.st?.some(x => x.name === '아이컨택')) hp *= 2;         // 아이컨택: 받는 HP 데미지 두 배
    const h0 = stat(t, 'hp'), e0 = K?.t.hp, safe = hpProt(t), lost = safe ? 0 : e0 && e0[0] === '=' ? Math.max(0, h0 - e0[1]) : Math.min(hp, Math.max(0, h0));
    const fatal = !safe && (e0 && e0[0] === '=' ? e0[1] <= 0 : hp > 0 && hp >= h0); S.midHit = { u: t, dead: fatal, fx };
    fx.s0 = { u: s, mods: new Set(s.mods), st: new Set(s.st || []) };
    if (fatal && skillName(S, s, true) === '기억조작') S.oblit = t;   // 쓰러지면서 기술도 지워짐(원작)
    const an1 = skillName(S, s, true) || '', pen = safe || stat(s, 'ap') < 1 || hp < 1 ? 0 : /^빙결공격(\/|$)/.test(an1) ? (t.st?.some(x => /^(중급|상급)빙결$/.test(x.name)) ? 1 : t.st?.some(x => x.name === '하급빙결') ? 1 : 2) : /^하급중독공격(\/|$)/.test(an1) ? 1 : /^중급중독공격(\/|$)/.test(an1) ? 3 : 0;   // 빙결·중독공격은 상태로 깎일 HP까지 먼저 셈(원작)
    const M = S.oblit === t ? null : midSkill(S, attackH, t, s, fx, pen && h0 > 0 ? { lost: Math.min(lost, Math.max(0, h0 - pen)), dead: fatal || hp + pen >= h0 } : { lost, dead: fatal });   // 방어기술: 데미지가 들어가기 직전
    const mBefore = new Set(t.mods);
    if (K) { for (const k of ['ap', 'dp', 'hp']) { const r = K.t[k]; if (!r || k === 'hp' && r[0] === '-') continue; if (r[0] === '=') K.x.set([t], { [k]: k === 'hp' && fx.defLag && r[1] > 0 ? r[1] + 1 : r[1] }); else K.x.add([t], { [k]: r[0] === '-' ? -r[1] : r[1] }); } }
    for (const m of t.mods) if (!mBefore.has(m)) m.late = true;   // 공격기술이 데미지와 함께 바꾼 수치
    if (M?.after) { if ('dp' in M.after) t.dpDmg = 0; M.x.set([t], M.after); }
    fx.overkill = Math.max(0, hp - Math.max(0, stat(t, 'hp')));
    t.dmg += hp; fx.hpDmg = e0?.[0] === '=' ? lost : hp;   /* 'HP를 1로' 같은 공격도 깎인 만큼(격노) */
    ev(S, { e: 'hit', p: Q.i, slot: t.slot, dmg: hp, kind, from: s.slot, atk, source: combatView(s), target: combatView(t), ...(fx.reduce || fx.cut ? { reduce: fx.reduce + (fx.cut || 0) } : {}) },before);
    if (K?.end) K.end();
    runSkills(S, attackH, s, t, AT, 'post', fx);
    if (late && S.oblit !== t && !(stat(t, 'hp') <= 0 && skillName(S, s, true) === '기억조작')) { was = { sealed: s.sealed, gsk: s.gsk }; for (const f of ['seal', 'pre']) runSkills(S, H, t, s, DT, f, fx); fx.lateOn = s.sealed; fx.lateG = !s.sealed && s.gsk?.name === '일반공격' ? s.gsk : null; }
    if (alive(S, t) && S.oblit !== t && !(K?.t.ap?.[0] === '=' && K.t.ap[1] > 0 && publicSkillNames(S, t)?.defense === '격노')) runSkills(S, H, t, s, DT, 'post', fx);   /* AP를 정해진 값으로 바꾸는 공격이면 격노로 오른 AP는 남지 않음(원작) */
  }
  let gone = !alive(S, t);
  if (!gone && stat(t, 'hp') <= 0 && !hpProt(t)) { destroy(S, Q, t, kind === 'attack' ? 'battle' : 'counter', s); gone = true; }
  if (gone && t.dead && !fx.removed && S.noKill !== t && !(/^(균형의수호자|균열의방관자)$/.test(fx.dn0 || ''))) { s.kills++; s.counted = true; if (alive(S, s)) { const z = { sealed: s.sealed, gsk: s.gsk, xsk: s.xsk }, b = S.before?.u === s ? S.before : null, zs = s.st; if (b && !was) { was = { sealed: b.sealed, gsk: b.gsk, xsk: b.xsk }; }
    const forgot = b && zs?.some(x => x.name === '망각' || x.name.endsWith('망각')) && !b.st.some(x => x.name.endsWith('망각')), tmp = forgot ? b.st.slice() : null; if (tmp) s.st = tmp;   // 상대의 '자신 파괴시'가 건 망각·봉쇄는 이번 '적 파괴시' 기술을 막지 못함(원작)
    if (was) Object.assign(s, was); if (!(fx.defLag && fx.hpDmg < fx.defLag)) runSkills(S, H, s, t, ['on_kill'], null, fx);   /* 켄드헬스다운으로 줄어든 1 덕분에 쓰러진 것이면 '적 파괴시' 효과는 없음(원작) */ if (was) for (const k in was) if (s[k] === was[k]) s[k] = z[k];
    if (tmp) { const add = (s.st || []).filter(x => !b.st.includes(x)); s.st = [...(zs || []), ...add]; } } delete S.before; }
  const equipped = equipment.finish();   // 공격으로 끼운 아이템의 수치는 '자신 파괴시' 효과보다 먼저(원작)
  if (gone && t.dead && S.effects && skillName(S, s, true) === '기억조작') S.oblit = t;   // 파괴되는 유닛의 기술도 함께 지워져 '자신 파괴시'가 안 나감(원작)
  lastSkill(); for (const f of fx.tail || []) f(); fx.last?.(); delete t.midDone; S.oblit = S.midHit = null;
  if (s.copyTo) { const h = s.copyTo; delete s.copyTo; if (alive(S, s) && S.players.some(Q => Q.hand.includes(h))) copyToHand(S, h, s); }   /* 방금 걸린 봉쇄는 이번 '적 파괴시' 기술을 막지 못함 */
  if (alive(S, s) && stat(s, 'hp') <= 0 && !hpProt(s)) destroy(S, P, s, 'skill');
  if (equipped && alive(S, t) && stat(t, 'hp') <= 0 && !hpProt(t)) { destroy(S, Q, t, 'skill'); gone = true; }
  if (equipped && alive(S, s) && stat(s, 'hp') <= 0 && !hpProt(s)) destroy(S, P, s, 'skill');
  if (fx.lateOn && !s.sealed && alive(S, s)) { s.sealed = fx.lateOn; s.gsk = null; } else if (fx.lateG && alive(S, s) && (s.gsk !== fx.lateG || s.item)) { s.gsk = fx.lateG; s.xsk = []; if (s.item) s.item.noSkill = true; }   // 공격하면서 얻은 기술·아이템 기술까지 사라짐(원작)
  return { gone: gone || !alive(S, t), noCounter: fx.noCounter };
}

// ---------- 턴 시작·소울코스트 카드 효과(3-8) ----------
// 공격자 → 방어자, 필드 1번 칸부터(유닛, 그 유닛의 아이템). 능력 제거(봉인)된 유닛은 자기 효과 없음. 지형은 tickBack(소울 들어올 때)
// 그 턴에 소환한 유닛은 턴 시작 효과가 없음(필드에 있어야 함). (순서는 Claude 판단)
function tick(S, when) {
  if (!S.effects || S.phase === 'over') return;
  const H = hooks(S);
  for (const i of [S.attacker, other(S.attacker)]) {
    const P = S.players[i];
    for (const u of [...P.field]) {
      if (!u || u.kind !== 'U' || P.field[u.slot] !== u) continue;
      if (!u.noAbility) runEffects(S, H, u.card.id, i, [when], { self: u, unit: u, src: u.card.id, tick: true });
      if (u.item && P.field[u.slot] === u) runEffects(S, H, u.item.id, i, [when], { self: u, unit: u, src: u.item.id, tick: true });
      if (u.absorbed && P.field[u.slot] === u) runEffects(S, H, u.absorbed, i, [when], { self: u, unit: u, src: u.absorbed, tick: true });   // 무기의영혼화로 흡수한 매턴 능력
    }
  }
}
// 특수지형 효과: 소울코스트 때 지형 소울이 들어오는 순간 함께(12-18 사용자). 백필드 순서대로, 턴 시작·소울코스트 행 모두
// 매직랜드만은 새 소울이 들어오기 전에 발동해, 소각하는 유소울은 이번 턴에 쓰고 남은 것(12-25 원작 확인)
function tickBack(S, P, magic) {
  if (!S.effects || S.phase === 'over') return;
  const H = hooks(S);
  for (const L of [...P.back]) if (!!CUSTOM[L.id]?.magicLand === magic) runEffects(S, H, L.id, P.i, ['turn_start', 'on_soul_cost'], { src: L.id, tick: true, land: L });
}

// ---------- 소울코스트 ----------
const restoreSkill = (o, w) => { if (w.gsk) o.gsk = w.gsk; else delete o.gsk; if (w.skillCard) o.skillCard = w.skillCard; else delete o.skillCard; };
function restoreSwapCard(c) { const w = c.swapBack; restoreSkill(c, w); for (const k of ['hset', 'hsym']) if (w[k]) c[k] = w[k]; else delete c[k]; delete c.swapBack; }
function restoreEpisodeCard(card){
  if(!card?.episodeBack)return false;
  const b=card.episodeBack;
  for(const [k,v] of [['lvOv',b.lv],['lvPerm',b.perm],['costOv',b.cost],['costAdd',b.add]])if(v==null)delete card[k];else card[k]=v;
  delete card.episodeBack;delete card.episodeUp;
  return true;
}
function soulCost(S) {
  tick(S, 'turn_end');                                            // 배틀이 끝난 뒤, 소울코스트 전("N턴마다" 성장 등)
  synergy(S, hooks(S));
  ev(S, { e: 'phase', phase: 'soulCost' });
  // 12-18 사용자: 소울코스트 = 지형에서 다음 턴 소울이 들어오고(특수지형 효과도 이때 함께) → 그 소울로 유닛 유지비 → (다음 턴 시작에) 인첸트 유지비
  for (const i of [S.attacker, other(S.attacker)]) {
    const P = S.players[i];
    let up = 0;
    for (const u of P.field) if (u && u.kind === 'U') /* 소환한 턴 끝에도 냄(12-25 사용자, 원작) */ up += u.upFree ? 0 : upkeepOf(S, u) * (S.upDouble === S.turn ? 2 : 1);   // 3-90: 그 턴의 유지비 면제·2배
    for (const u of P.field) if (u) delete u.upFree;
    if (!P.nextAll) secondBoost(S, P, hooks(S));                                   // 2차 강화능력: 들어오는 소울에 더함
    const before = new Set(S.players.flatMap(q => q.field.flatMap(u => u?.mods || [])));
    tickBack(S, P, true);
    fillSoul(S, P);                                                // 지형 소울 들어옴(남은 소울은 사라짐)
    tickBack(S, P, false);                                                // 특수지형 효과(턴 시작·소울코스트 행)
    for (const q of S.players) for (const u of q.field) for (const m of u?.mods || []) if (m.until === 'turn' && !before.has(m)) m.fresh = true;   // 3-29: 바로 아래 원상복구에서 지우지 않고 다음 턴 동안 유지
    const paid = Math.min(up, Math.max(0, P.soul.t)); P.soul.t -= paid;
    if (up > paid) P.life -= up - paid;                           // 모자란 만큼 라이프
    ev(S, { e: 'upkeep', p: i, up, paid, life: -(up - paid) });
    for(const card of [...P.grave,...P.deck,...P.back,...P.ench.flat().map(e=>e.card)])restoreEpisodeCard(card);
    for(const u of P.field)if(u){
      if(u.kind==='M'&&restoreEpisodeCard(u.card))u.lv=u.card.lvOv??(C(S,u.card).lv||0);
      if(u.item)restoreEpisodeCard(u.item);
    }
    for (const c of P.hand) if (c?.swapBack) restoreSwapCard(c);     // 핸드 유닛과의 교환도 그 턴만(12-23 사용자)
    if (!refill(S, P)) P.cannotDraw = true;                        // 핸드 채우기: 배틀 끝나고 유지비 낼 때 함께(12-18 사용자)
    for (const u of P.field) if (u && u.kind === 'U') {           // 다음 턴 원상복구
      delete u.flips; // 코인 판정과 전투 피해는 턴 종료 시에만 초기화
      u.dmg = 0; u.dpDmg = 0; u.apDmg = 0;
      if(restoreEpisodeCard(u.card))delete u.handUp;
      clearEquipCost(u);
      if (u.lvBack != null) { u.lv = u.lvBack; delete u.lvBack; }   // 핸드에서 바뀐 레벨: 올린 뒤 1턴 지나면 원래대로
      if (u.updBack != null) { u.upd = u.updBack; delete u.updBack; }   // 그 턴만 바뀐 유지비
      if (u.sealed === 'turn') delete u.sealed;                     // 그 턴만 기술 봉쇄
      for (const m of u.mods) if (m.until === 'turns') m.turns--;
      u.mods = symFirst(u.mods.filter(m => (m.until !== 'turn' || m.fresh) && !(m.until === 'turns' && m.turns <= 0)));
      delete u.eqOv;                                                // 3-36: 그 턴만 바뀐 능력
      if (u.eqPerm) u.eqOv = [...u.eqPerm];                        // 영구 장비변경(황금과권력)
      if (u.coinBack) { u.coin = u.coinBack; delete u.coinBack; }   // 3-90: 그 턴만 바뀐 코인
      if (u.symBack) { u.sym = u.symBack; delete u.symBack; }
      if (u.baseBack) { u.base = u.baseBack; delete u.baseBack; }
      delete u.skOff;
      if (u.skillBack) { restoreSkill(u, u.skillBack); delete u.skillBack; }   // 그 턴만 바뀐 특수능력
      if (u.card.swapBack) { const w = u.card.swapBack; u.base = { ...w.body.base }; u.sym = { ...w.body.sym }; restoreSkill(u, w); restoreSwapCard(u.card); }
      if (u.soulBack) { u.soulOv = u.soulBack.v; delete u.soulBack; }   // 3-90: 그 턴만 바뀐 소울 구성
      u.stCoin = null; u.stCoinSet = null;                          // 상태로 늘린 코인 개수도 그 턴만
    }
  }
  // 두 번째 진영의 원상복구까지 끝난 뒤 표시를 지움(다음 소울코스트에는 보통처럼 사라짐)
  for (const q of S.players) for (const u of q.field) for (const m of u?.mods || []) delete m.fresh;
  synergy(S, hooks(S));
  tick(S, 'turn_start');                                          // "매턴" 효과(12-18 사용자: 소울코스트 때 이미 작동) — 원상복구 뒤라 다음 턴 내내 유지
  tick(S, 'on_soul_cost');                                        // 유닛 소울코스트 효과(3-8): 유지비·원상복구 뒤, 상태 발동 전
  statusTick(S, hooks(S));                                        // 지속 상태 발동·해제(3-4)
  enchantTick(S);
  if (compact(S)) synergy(S, hooks(S));
  // 승패(라이프·카드 못 받음)는 다음 턴 시작에서 판정(공수 교대 뒤 — 동시 패배 때 공격자 패배 규칙 그대로)
}
export { hooks, fireMagic, fireEnchant, enchantDone, strike, soulCost };   // 시험·비교 도구용
