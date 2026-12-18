// 판 진행 엔진 (1단계: 지형·유닛·일반공격·라이프 룰)
// 화면 코드 없음. newGame → legalActions / act 반복. act는 "일어난 일" 목록을 돌려줌.
import { makeRng } from './rng.js';
import { unitStats, coinCount, coinDelta } from './parse.js';

export const DEFAULT_OPTIONS = {
  life: 50, hand: 6, slots: 5, backfield: 10,
  shuffleTurns: 4,            // 셔플 가능 턴(원작 기본 4턴, 0=없음, Infinity=무제한)
  coinRate: 0.5,
  upkeepOnSummonTurn: true,   // 소환한 턴에도 유닛 유지비를 내는가 (사용자 확인 필요)
  dpConsumed: false,          // 일반 공격에서 DP가 깎여 다음 공격에 줄어드는가 (사용자 확인 필요)
};

const other = p => 1 - p;

export function newGame({ cards, decks, seed = 1, options = {} }) {
  const rng = makeRng(seed);
  const opt = { ...DEFAULT_OPTIONS, ...options };
  const S = { cards, rng, opt, turn: 0, phase: 'atk', winner: null, log: [], uid: 1 };
  S.players = decks.map((ids, i) => ({
    i, life: opt.life, lp: 0, deck: rng.shuffle(ids.map(id => ({ id, k: S.uid++ }))),
    hand: [], field: Array(opt.slots).fill(null), back: [], grave: [],
    soul: { a: {}, t: 0 }, nextSoul: { a: {}, t: 0 },
    shuffled: false, placed: false,
  }));
  S.attacker = rng.int(2);           // 첫 공격자 랜덤
  for (const P of S.players) openingHand(S, P);
  startTurn(S);
  return S;
}

// ---------- 내부 도우미 ----------
const C = (S, card) => S.cards[card.id];
function ev(S, e) { S.log.push(e); return e; }

function openingHand(S, P) {
  // 처음 6장에 지형이 없으면 다시 받음 (매뉴얼). 무한 반복 방지 20회
  for (let t = 0; t < 20; t++) {
    P.hand = P.deck.splice(0, S.opt.hand);
    if (P.hand.some(c => C(S, c).t === 'L') || !P.deck.some(c => C(S, c).t === 'L')) break;
    P.deck.push(...P.hand); P.hand = []; S.rng.shuffle(P.deck);
  }
  ev(S, { e: 'opening', p: P.i, n: P.hand.length });
}

function refill(S, P) {
  const need = S.opt.hand - P.hand.length;
  if (need > 0 && P.deck.length === 0) return false;           // 받을 카드 없음 → 패배
  const n = Math.min(need, P.deck.length);
  P.hand.push(...P.deck.splice(0, n));
  const loss = n > 0 ? n : 1;                                   // 한 장도 안 받았으면 1
  P.life -= loss;
  ev(S, { e: 'draw', p: P.i, n, life: -loss });
  return true;
}

function fillSoul(S, P) {
  // 매 턴 지형 생성량으로 새로 채움 + 이전 턴 효과로 예약된 증감 (12-18 확정)
  const a = {}; let t = 0;
  for (const L of P.back) {
    const pr = C(S, L).prod; if (!pr) continue;
    for (const k in pr.a) a[k] = (a[k] || 0) + pr.a[k];
    t += pr.t;
  }
  // 순속성 보너스: 백필드 10장이고 유소울 종류가 1이면 무소울 +1
  if (P.back.length >= S.opt.backfield && Object.keys(a).length === 1) t += 1;
  for (const k in P.nextSoul.a) a[k] = Math.max(0, (a[k] || 0) + P.nextSoul.a[k]);
  t = Math.max(0, t + P.nextSoul.t);
  P.soul = { a, t }; P.nextSoul = { a: {}, t: 0 };
}

function startTurn(S) {
  S.turn++;
  const order = [S.attacker, other(S.attacker)];
  for (const i of order) {
    const P = S.players[i];
    P.lp += 1; P.shuffled = false; P.placed = false;
    for (const u of P.field) if (u && u.kind === 'U') u.acted = false;
    if (S.turn > 1 && !refill(S, P)) { P.cannotDraw = true; }
    fillSoul(S, P);
  }
  const cd = S.players.filter(P => P.cannotDraw);
  if (cd.length === 2) return end(S, other(S.attacker), 'nodraw');  // 둘 다 못 받으면 공격자 패배
  if (cd.length === 1) return end(S, other(cd[0].i), 'nodraw');
  checkLife(S);
  S.phase = 'atk';
  ev(S, { e: 'turn', turn: S.turn, attacker: S.attacker });
}

function end(S, winner, why) {
  S.winner = winner; S.phase = 'over'; ev(S, { e: 'end', winner, why });
}
function checkLife(S) {
  if (S.phase === 'over') return true;
  const dead = S.players.filter(P => P.life < 0);            // -1이 되는 순간 패배
  if (dead.length === 2) { end(S, -1, 'life'); return true; } // 동시에(드묾): 무승부 표시
  if (dead.length === 1) { end(S, other(dead[0].i), 'life'); return true; }
  return false;
}

export function canPay(P, cost) {
  if (!cost) return true;
  if (P.soul.t < cost.t) return false;
  for (const k in cost.a) if ((P.soul.a[k] || 0) < cost.a[k]) return false;
  return true;
}
function pay(P, cost) {          if (!cost) return; // 속성 구슬 = 속성 1 + 총 1, 무 구슬 = 총 1 (cost.t가 총량)
  for (const k in cost.a) P.soul.a[k] -= cost.a[k];
  P.soul.t -= cost.t;
}

function makeUnit(S, P, card, slot) {
  const cd = C(S, card);
  const ctx = { B: P.back.length, H: P.hand.length, F: P.field.filter(Boolean).length, T: S.turn };
  const { base, sym, coin } = unitStats(cd, ctx);
  return { kind: 'U', card, slot, base, sym, coin, mods: [], dmg: 0, acted: false,
           kills: 0, summonTurn: S.turn, owner: P.i, lv: cd.lv || 0 };
}

// 지금 능력치 (코인 결과 flips가 있으면 코인 적용). 변화 목록 mods: {s, d, until}
export function stat(u, k, flips) {
  let v = u.base[k];
  for (const m of u.mods) if (m.s === k) v = applySym(u.sym[k], v, v + m.d);
  if (flips) v = applySym(u.sym[k], v, coinDelta(v, u.coin[k], flips));
  if (k === 'hp') v -= u.dmg;
  return v;
}
function applySym(sym, oldV, newV) {      // ▲ 내려가지 않음, ▼ 올라가지 않음, ★ 안 변함
  if (sym === '★') return oldV;
  if (sym === '▲' && newV < oldV) return oldV;
  if (sym === '▼' && newV > oldV) return oldV;
  return newV;
}
function flip(S, u, rate) {
  const n = coinCount(u.coin), f = [];
  for (let i = 0; i < n; i++) f.push(S.rng.next() < rate ? 1 : 0);
  return f;
}
function destroy(S, P, u, why) {
  P.field[u.slot] = null; P.grave.push(u.card);
  ev(S, { e: 'destroy', p: P.i, slot: u.slot, id: u.card.id, why });
}

// ---------- 행동 ----------
export function actor(S) { return S.phase === 'atk' ? S.attacker : other(S.attacker); }

export function legalActions(S) {
  if (S.phase === 'over') return [];
  const P = S.players[actor(S)], out = [{ t: 'ready' }];
  if (!P.shuffled && !P.placed && S.turn <= S.opt.shuffleTurns) out.push({ t: 'shuffle' });
  const empty = P.field.map((x, i) => (x ? -1 : i)).filter(i => i >= 0);
  P.hand.forEach((c, h) => {
    const cd = C(S, c);
    if (cd.t === 'L' && P.lp >= (cd.lp || 0) && P.back.length < S.opt.backfield) out.push({ t: 'terrain', h });
    if (cd.t === 'U' && canPay(P, cd.cost)) for (const slot of empty) out.push({ t: 'summon', h, slot });
    out.push({ t: 'burn', h });
  });
  return out;
}

export function act(S, a) {
  const from = S.log.length;
  const P = S.players[actor(S)], cd = a.h != null ? C(S, P.hand[a.h]) : null;
  const ok = legalActions(S).some(x => x.t === a.t && x.h === a.h && x.slot === a.slot);
  if (!ok) throw new Error('할 수 없는 행동: ' + JSON.stringify(a));
  switch (a.t) {
    case 'shuffle': {
      P.deck.push(...P.hand); P.hand = []; S.rng.shuffle(P.deck);
      P.hand = P.deck.splice(0, S.opt.hand); P.life -= 1; P.shuffled = true;
      ev(S, { e: 'shuffle', p: P.i, life: -1 }); checkLife(S); break;
    }
    case 'burn': {
      const [c] = P.hand.splice(a.h, 1); P.grave.push(c);
      if (cd.mark === '1') P.soul.t += 1;                     // 1차 강화 카드 버리면 무소울 +1
      ev(S, { e: 'burn', p: P.i, id: c.id }); break;
    }
    case 'terrain': {
      const [c] = P.hand.splice(a.h, 1); P.lp -= cd.lp || 0; P.back.push(c); P.placed = true;
      const pr = cd.prod;                                       // 내려놓은 그 턴부터 소울 생성
      if (pr) { for (const k in pr.a) P.soul.a[k] = (P.soul.a[k] || 0) + pr.a[k]; P.soul.t += pr.t; }
      ev(S, { e: 'terrain', p: P.i, id: c.id }); break;
    }
    case 'summon': {
      const [c] = P.hand.splice(a.h, 1); pay(P, cd.cost); P.placed = true;
      const u = makeUnit(S, P, c, a.slot); P.field[a.slot] = u;
      ev(S, { e: 'summon', p: P.i, id: c.id, slot: a.slot, base: { ...u.base } }); break;
    }
    case 'ready': {
      if (S.phase === 'atk') { S.phase = 'def'; ev(S, { e: 'phase', phase: 'def' }); }
      else { battle(S); if (S.phase !== 'over') soulCost(S); if (S.phase !== 'over') { S.attacker = other(S.attacker); startTurn(S); } }
      break;
    }
  }
  return S.log.slice(from);
}

// ---------- 전투 ----------
function battle(S) {
  ev(S, { e: 'phase', phase: 'enchant' });   // 인첸트는 2단계에서
  ev(S, { e: 'phase', phase: 'battle' });
  const A = S.players[S.attacker], D = S.players[other(S.attacker)], rate = S.opt.coinRate;
  for (let s = 0; s < S.opt.slots; s++) {
    const u = A.field[s];
    if (!u || u.kind !== 'U' || u.acted) continue;
    const d = D.field.find(x => x && x.kind === 'U');           // 맨 앞 방어 유닛 (살아 있으면 전투창에 유지)
    if (!d) {                                                   // 막을 유닛 없음 → 레벨만큼 라이프
      D.life -= u.lv; u.acted = true;
      ev(S, { e: 'direct', p: D.i, from: s, life: -u.lv });
      if (checkLife(S)) return; continue;
    }
    const fu = flip(S, u, rate), fd = flip(S, d, rate);
    const uap = stat(u, 'ap', fu), udp = stat(u, 'dp', fu), dap = stat(d, 'ap', fd), ddp = stat(d, 'dp', fd);
    ev(S, { e: 'coin', a: { slot: s, f: fu }, d: { slot: d.slot, f: fd } });
    hit(S, D, d, uap, ddp, s, 'attack');
    if (stat(d, 'hp', fd) <= 0) { destroy(S, D, d, 'battle'); u.kills++; }
    else {                                                      // 못 죽이면 반격
      hit(S, A, u, dap, udp, d.slot, 'counter');
      if (stat(u, 'hp', fu) <= 0) { destroy(S, A, u, 'counter'); d.kills++; continue; }
    }
    u.acted = true;                                             // 살아남은 공격 유닛은 자기 자리로, 행동불능
  }
  ev(S, { e: 'phase', phase: 'battleEnd' });
}
function hit(S, P, target, ap, dp, from, kind) {
  if (ap <= 0) { ev(S, { e: 'hit', p: P.i, slot: target.slot, dmg: 0, kind }); return; }
  const dmg = Math.max(0, ap - Math.max(0, dp));
  const blocked = target.sym.hp === '★' || target.sym.hp === '▲';  // ★·▲ HP는 데미지로 줄지 않음
  if (!blocked) target.dmg += dmg;
  ev(S, { e: 'hit', p: P.i, slot: target.slot, dmg: blocked ? 0 : dmg, kind, from });
}

// ---------- 소울코스트 ----------
function soulCost(S) {
  ev(S, { e: 'phase', phase: 'soulCost' });
  for (const i of [S.attacker, other(S.attacker)]) {
    const P = S.players[i];
    let up = 0;
    for (const u of P.field) if (u && u.kind === 'U' && (S.opt.upkeepOnSummonTurn || u.summonTurn < S.turn)) up += C(S, u.card).up || 0;
    const paid = Math.min(up, Math.max(0, P.soul.t)); P.soul.t -= paid;
    if (up > paid) P.life -= up - paid;                           // 모자란 만큼 라이프
    ev(S, { e: 'upkeep', p: i, up, paid, life: -(up - paid) });
    for (const u of P.field) if (u && u.kind === 'U') {           // 다음 턴 원상복구
      u.dmg = 0; u.mods = u.mods.filter(m => m.until !== 'turn');
    }
  }
  checkLife(S);
}
