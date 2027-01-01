// T조: 두 번 건너뛴 카드. custom_w.js 형식(x = effects.js unitCustom/customApi)
import Y from './custom_y.js';
import S1 from './custom_s1.js';
import S2 from './custom_s2.js';
import P_ from './custom_p.js';
import L_ from './custom_l.js';
import FU1 from './custom_fu1.js';
import FU2 from './custom_fu2.js';
import FA1 from './custom_fa1.js';
import S3 from './custom_s3.js';
const M = {};
const ids = s => s.split(/\s+/).filter(Boolean).map(v => 'U' + v);
const reg = (list, def) => { for (const id of ids(list)) M[id] = { ...(M[id] || {}), ...def }; };
const chain = (...f) => x => { for (const g of f) g?.(x); };
const STATS = ['ap', 'dp', 'hp'];
const all = n => ({ ap: n, dp: n, hp: n });
const AH = n => ({ ap: n, hp: n });
const perm = (x, L, spec) => x.addT(L, spec, 'permanent');
const colored = k => Object.values(k.a || {}).reduce((n, v) => n + v, 0);
const soulOf = (x, u) => { const d = x.card(u.card), k = u.soulOv || (u.ncs ? { a: {}, t: d.cost?.t || 0 } : u.card.costOv || d.cost) || { a: {}, t: 0 }; return { a: { ...k.a }, t: k.t + (u.neutralAdd || 0) }; };
const handUnit = x => x.me.hand.find(h => h && x.card(h).t === 'U');
const hmod = (h, spec) => { if (h) h.hm = [...(h.hm || []), ...Object.entries(spec).map(([s, d]) => ({ s, d }))]; };
const born = (x, name, where = 'last', stun = false) => { const old = new Set(x.me.field); x.make(name, where, 1, stun); return x.me.field.find(u => u && !old.has(u)) || null; };
const idRank = (x, name, rk) => Object.keys(x.S.cards).find(k => x.S.cards[k].t === 'U' && x.S.cards[k].n === name && x.S.cards[k].rk === rk);
const defSkill = x => x.turn != null && x.S.attacker !== x.me.i;

// ---------- 글이 같은 형제 카드(다른 조에서 구현한 것과 카드 글·기술이 같음) ----------
const copy = (id, sib) => { M[id] = Object.assign({}, Y[sib], S1[sib], S2[sib], L_[sib], P_[sib], FU2[sib], FU1[sib]); };
for (const [a, b] of [['06241', '06238'], ['06383', '06382'], ['06387', '06382'], ['07081', '07082'], ['07083', '07082'], ['07085', '07082'], ['07087', '07082'],
  ['07225', '07224'], ['07227', '07224'], ['07229', '07224'], ['07573', '07574'], ['07575', '07574'], ['07577', '07574'], ['07579', '07574'], ['06200', '06199']]) copy('U' + a, 'U' + b);

// ---------- 어택서포트 / 디펜스서포트 ----------
const support = (x, key, v) => { const at = x.d(x.self).at; x.add(x.A.filter(u => x.d(u).at === at), { [key]: v });
  hmod(x.me.hand.find(h => h && x.card(h).t === 'U' && x.card(h).at === at), { [key]: v }); };
reg('07767 07768 07769 07770 07771 07772 07773 07774', {
  drop: ['on_attack', 'on_defend'],
  shadow: [x => (x.S.attacker === x.self.owner ? x.grantOwn([x.self], '어택서포트', true, 1) : x.grantOwn([x.self], '디펜스서포트', false, 1))],
  skills: { 어택서포트: { on_attack: x => { if (x.ap >= 1) support(x, 'ap', 1); } }, 디펜스서포트: { on_defend: x => support(x, 'hp', 1) } },
});

// ---------- 애트로피 · 비전이터 ----------
const moveBackStunned = (x, u) => { const F = x.S.players[u.owner].field; x.toBack([u]); u.acted = true; };
const eater = { on_attack: x => {
  const o = x.other; if (x.ap < 1 || !o) return;
  const n = o.st?.length || 0;
  if (n === 1) { o.gsk = { name: '일반공격', rows: [], atk: true, left: 1, src: null }; o.sealed = 'turn'; moveBackStunned(x, o); x.fx.removed = true; }
  else if (n === 2) { x.toDeck([o]); x.fx.removed = true; }
  else if (n >= 3) x.kill([o]);
} };
const atrophyEnd = x => { const u = x.self, lv = u.lv; x.morphTo(u, x.idOf(lv <= 3 ? '마법개구리' : lv <= 6 ? '지옥행인' : '순수한영혼', 'U')); };
reg('05337 05344 05351 05358 05365 05372 05379', {
  shadow: [x => x.grantOwn([x.self], '비전이터', true, 1),
    x => { const t = [...x.B].reverse().find(u => { const k = soulOf(x, u), c = colored(k); return (!c || k.t - c <= 0) && !u.st?.some(s => s.name === '애트로피'); }); if (t) x.status([t], '애트로피', 1); }],
  skills: { 비전이터: eater },
  statuses: { 애트로피: { end: atrophyEnd } },
});

// ---------- 키스멧어택 / 이모탈리티 ----------
const addKismet = (x, n) => { const u = x.self, s = u.st?.find(v => v.name === '키스멧'); if (s) { s.left += n; s.total += n; } else { u.st = u.st || []; if (u.st.length >= 3) u.st.shift(); u.st.push({ name: '키스멧', left: n, src: u.card.id, eid: null, n: 0, total: n }); } };   // 전투 중에 걸리면 다음 소울코스트부터 발동(원작)
const partnerItem = x => (x.S.effects[x.self.card.id] || []).find(r => r[0] === 'passive' && r[3] === 'grant_skill' && /강한키스멧/.test(r[4]))?.[1].split('=')[1];
const immortal = x => {
  const u = x.self, at = x.d(u).at, ap = x.st(u, 'ap'), dp = x.st(u, 'dp'), hp = x.st(u, 'hp') + (u.dmg || 0);
  if (x.me.back.length < 6 || ap + dp + hp < 10 || !x.me.back.some(L => x.card(L).at === at)) return;
  x.dropLands(x.me, L => x.card(L).at === at, 1);
  const n = born(x, x.d(u).n, 'last') ; if (!n) return;
  n.base.hp = Math.max(1, hp + 2);
  x.grantOwn([n], '이모탈리티', false, Infinity);
};
reg('06958 06959 06960 06961 06962 06963 06964', {
  on_summon: x => x.status([x.self], '키스멧', 3),
  on_kill: x => addKismet(x, x.self.item && x.card(x.self.item).n === partnerItem(x) ? 3 : 2),
  turn_start: () => {},                                    // 수치는 공통 상태 '키스멧'(9턴 표)이 적용
  shadow: [x => x.grantOwn([x.self], '이모탈리티', false, 1)],
  skills: { 이모탈리티: { on_destroy: immortal } },
});

// ---------- 차원의틈 · 차원봉쇄(홀) ----------
const rift = x => { const k = x.killer; if (!k || !x.live(k) || k.lv > x.self.lv + 2 || !x.handEmpty(x.S.players[k.owner])) return; x.toHand([k]); x.noTemp(k.card); };   // 그 턴만 바뀐 능력치는 빼고 돌아감(원작)
const blockOdd = x => {
  if (x.attrKinds() >= 2 || !x.handEmpty(x.foe)) return;
  const m = x.foe.field.find(u => u && u.kind === 'M' && u.lv % 2 === 1); if (!m) return;
  const lv = m.lv - 1; x.foe.field[m.slot] = null; x.addHand(x.foe, x.cardAt(m.card.id, lv));
  const n = Math.ceil(m.lv / 2); if (n) { x.add([x.self], { hp: -n }); x.slay([x.self]); }   // 줄기 전 레벨로 셈(원작)
};
reg('06989 06991 06993 06995 06997 06999 07001', { on_destroy: rift, on_summon: blockOdd });

// ---------- 난세의영웅 / 역전의용사 (덱포인트) ----------
const dpt = (x, u) => u.dpOv ?? x.card(u.card).dp ?? 0;
const heroic = x => {
  const h = x.me.hand[0]; if (!h || x.card(h).t !== 'U' || (x.card(h).dp || 0) >= 40) return;
  const t = x.B.find(u => dpt(x, u) >= 40); if (t) x.morphTo(t, h.id);
};
reg('07239 07240 07241 07242 07243 07244 07245 07246', {
  on_kill: heroic,
  on_defend: x => { const n = x.B.filter(u => dpt(x, u) >= 40).length; if (n) x.add([x.self], AH(n)); },
  shadow: [x => { const t = x.B.find(u => dpt(x, u) < 60); if (t) x.status([t], '작위부여', 3); }],
  statuses: { 작위부여: { on: x => { x.self.dpOv = 60; }, end: x => { delete x.self.dpOv; } } },
});

// ---------- 체인지타입 (C/N 변환) ----------
const toRank = (x, rk, keepItem) => {
  const u = x.self, id = idRank(x, x.d(u).n, rk); if (!id || id === u.card.id) return;
  const it = u.item?.id, s = u.slot; if (it && keepItem) u.item = null;
  x.morphTo(u, id);
  const n = x.me.field[s]; if (n && it && keepItem) x.equip(n, it);
};
const changeType = x => { if (x.fromHand) toRank(x, x.S.attacker === x.self.owner ? 'N' : 'C', true); };
const insight = {
  on_attack_seal: x => { if (x.ap >= 1 && x.other && x.other.sealed !== 'perm') x.other.sealed = 'turn'; },
  on_defend: x => { if (x.other?.st?.length) x.fx.reduce += 2; },
};
const look = x => x.grantOwn([x.self], '통찰', true, 1);
// 통찰: 기술봉쇄(공격) + 환상압도(방어)
const lookBoth = x => { x.grantOwn([x.self], '통찰', true, 1); x.addOwn([x.self], '통찰방어'); };
const lookSkills = { 통찰: { on_attack_seal: insight.on_attack_seal }, 통찰방어: { on_defend: insight.on_defend } };
const lookB = x => { x.grantOwn([x.self], '통찰', true, 1); x.addOwn([x.self], '통찰방어'); const g = x.self.xsk?.find(s => s.name === '통찰방어'); if (g) g.turn = x.turn; };
reg('07444 07445 07446 07447 07448 07449 07450', {
  on_summon: changeType, on_status_end: () => false,
  shadow: [lookB, x => toRank(x, 'C', true)], skills: lookSkills,
});
reg('07451 07452 07453 07454 07455 07456 07457', {
  on_summon: changeType, on_status_end: () => false,
  shadow: [x => toRank(x, 'N', true), lookB], skills: lookSkills,
});

// ---------- 4차 강화 오오라 + 광분공격 ----------
const aura4 = a => { const n = a.me.back.length, A4 = x => /^U(0216[6-9]|0217[0-2]|0370[3-9]|05702|066(2[89]|3[0-4]))$/.test(x);
  for (const t of a.field()) { if (t === a.self || A4(t.card.id)) continue; a.add(n % 2 ? { ap: 2 } : { hp: 2 }, t); if (n >= a.S.opt.backfield) a.add({ ap: 1, hp: 1 }, t); } };
reg('02169 03709 06629 06633', { passive: aura4, skipRow: r => r[0] === 'passive' });

// ---------- 서브켄드파워 / 강한헌신방어 ----------
const enchant = x => {
  const o = x.other, h = handUnit(x); if (!o || !h) return;
  h.id = o.card.id; h.made = true; for (const k of ['hm', 'lvOv', 'lvPerm', 'costOv', 'gsk', 'gear', 'hst', 'hadd', 'hset', 'hsym', 'hcoin']) delete h[k];
};
reg('08260 08261 08262 08263 08264 08265 08266', {
  on_attack: x => { if (x.ap < 1) return; const n = x.me.hand.filter(h => h && x.card(h).t === 'L').length; if (n) x.add([x.self], AH(n)); },
  on_destroy: x => x.add(x.A, all(1)),
  on_summon: x => x.status([x.self], '더블드로우', 1),
  statuses: { 더블드로우: { end: x => { for (let i = 0; i < 2 && x.me.deck.length && x.handEmpty(x.me); i++) x.addHand(x.me, x.me.deck.shift()); } } },
  shadow: [x => x.grantOwn([x.self], '매혹능력', false, 1)],
  skills: { 매혹능력: { on_destroy: enchant } },
});

const UP3 = new Set('01667 01668 01669 01670 01671 01672 01673 01860 01861 01862 01863 01864 01865 01866 02064 02065 02066 02067 02068 02069 02070 02894 02895 02896 02897 02898 02899 02900 03696 03697 03698 03699 03700 03701 03702 04408 04409 04410 04411 04412 04413 04414 04705 05229 05230 05231 05232 05233 05234 05235 05982 05983 05984 05985 05986 05987 05988 05989 05990 05991 05992 05993 05994 05995 06572 06573 06574 06575 06576 06577 06578 06708 06709 06710 06711 06712 06713 06714 07042 07043 07044 07047 07783 07784 07785 07786 07787 07788 07789 07892 07893 07894 07895 07896 07897 07898'.split(' ').map(v => 'U' + v));

// ---------- 유년의기억 · 인연의아이 (+ 08338 섀도우) ----------
const CHILD = { 암흑: '어린마왕', 불: '어린릭시아', 물: '어린조각가', 숲: '어린수풀', 금속: '어린파소에', 대지: '어린미르메', 빛: '어린탐정' };
const childOfFate = x => {
  const H = x.foe.hand, lvOf = c => c.lvOv ?? x.card(c).lv ?? 0; let best = -1;
  H.forEach((c, i) => { if (c && (best < 0 || lvOf(c) > lvOf(H[best]))) best = i; });
  if (best < 0) return; const name = CHILD[x.card(H[best]).at], id = name && x.idOf(name, 'U'); if (id) x.setHand(x.foe, best, { id, k: x.S.uid++, made: true });
};
const youth = { on_summon: FU2.U08337.on_summon, on_destroy: childOfFate, shadow: [FU2.U08337.shadow[0]] };
reg('08338', youth);
reg('08340 08341 08343', { on_summon: FU2.U08337.on_summon, selfDie: childOfFate, shadow: [FU2.U08337.shadow[0]] });   // 데이터 행이 없는 유닛은 selfDie라야 실행됨
const nextAlly = x => x.A.find(u => u !== x.self && !u.acted && u.slot > x.self.slot);
reg('08338', { statuses: S3.M02928.statuses, skills: S3.M02928.skills,
  on_attack: x => { if (x.ap < 1 || !x.other) return; const n = x.B.find(u => u !== x.other && !u.acted && u.slot > x.other.slot); x.status([x.other, ...(n ? [n] : [])], '약점부여', 2); } });
reg('08341', { on_attack: x => { if (x.ap < 1) return; const t = nextAlly(x); if (t) perm(x, [t], AH(1)); x.grant([x.self], '강철화'); if (x.self.gsk?.name === '강철화') { x.self.gsk.left = Infinity; x.self.gsk.add = true; } } });
reg('08343', { on_attack: x => { if (x.ap < 1) return; const n = x.A.length, u = x.self, v = x.st(u, 'dp'); x.set([u], { dp: n }); const h = handUnit(x); if (h) h.hset = { ...h.hset, dp: n }; } });
reg('08340', { on_attack: x => { if (x.ap < 1) return; const i = x.foe.hand.findIndex(c => c && x.card(c).n === '피닉스스톰');
  if (i >= 0) { x.foe.grave.push(x.foe.hand[i]); x.foe.hand[i] = null; } else if (x.other) x.set([x.other], { ap: 2, dp: 1, hp: 2 }); } });

// ---------- 운명의동전 · 후폭풍 · 운명의퍼즐 ----------
const coinTo = (x, u, k, v) => { u.coin = { ...u.coin, [k]: v }; if (u.coinBack) u.coinBack = { ...u.coinBack, [k]: v }; u.coinEff = null; };
const nextFoe = x => x.B.find(u => u !== x.other && !u.acted && u.slot > (x.other ? x.other.slot : -1));
const fate = {
  on_summon: x => x.status([x.self], '운명의퍼즐', 3),
  on_destroy: x => { const n = x.up(x.self); const kl = x.killer; if (n) x.hp([kl, ...x.B.filter(u => u !== kl)].slice(0, kl ? 2 : 3).filter(u => u && x.B.includes(u)), n); x.slay(x.B); },   // 공격한 유닛 + 맨 앞 유닛
  statuses: { 운명의퍼즐: {
    on: x => {
      const u = x.self; let n = 0;
      const lv = c => c.lvOv ?? x.card(c).lv;
      const HU = P => P.hand.filter(h => h && x.card(h).t === 'U'), foeH = HU(x.foe);
      HU(x.me).forEach((c, i) => { const d = foeH[i];   // 유닛끼리 앞에서부터 짝지음(원작)
        if (c && d && x.card(c).lv != null && lv(c) % 2 === lv(d) % 2) n++; });
      const k = soulOf(x, u), at = x.d(u).at, total = colored(k) + n, half = Math.ceil(total / 2);
      if (n) { const a = { ...k.a }; a[at] = (a[at] || 0) + n; x.soulTurn(u, { a, t: k.t + n }); }
      if (half) x.add([u], AH(half));
    },
    end: x => { const u = x.self, k = soulOf(x, u); u.soulOv = { a: {}, t: 0 }; delete u.neutralAdd; u.upd = 5 - (x.card(u.card).up || 0); },
  } },
};
reg('08396 08398 08400 08402', fate);
reg('08396', { on_attack: x => { const t = nextFoe(x); if (t) coinTo(x, t, 'hp', { op: '-', per: 1, n: 5 }); } });
reg('08398', { on_attack: x => { const a = nextAlly(x); if (a) x.status([a], '중급행운', 2); const no = u => !u.st?.some(s => s.name === '중급망각'), f = x.other && x.live(x.other) && no(x.other) ? x.other : x.B.find(u => u !== x.other && no(u)); if (f) x.status([f], '중급망각', 2); } });   // 싸우는 상대 먼저
reg('08400', { on_attack: x => { const a = nextAlly(x); if (!a) return;
  if (a.coin.ap?.op === '-') coinTo(x, a, 'ap', { ...a.coin.ap, op: '+' });
  else for (const k of STATS) if (a.coin[k]) coinTo(x, a, k, { ...a.coin[k], n: Math.min(5, a.coin[k].n + 1) }); } });
reg('08402', { on_attack: x => x.coinTurn(x.A, c => (!c ? undefined : c.op === '+' ? { ...c, n: Math.min(5, c.n + 1), per: c.per + 1 } : c.op === '-' ? { ...c, n: Math.max(0, c.n - 1), per: Math.max(1, c.per - 1) } : undefined)) });

// ---------- 마력감지 · 마력폭발 ----------
const sumLv = L => L.reduce((n, v) => n + v, 0);
reg('08611 08612 08613 08614 08615 08616 08617', {
  on_summon: x => {
    const f = Math.ceil(sumLv(x.magics(x.foe).map(m => m.lv)) / 2), h = Math.ceil(sumLv(x.hand(x.foe).filter(d => d.t === 'M').map(d => d.lv)) / 2);
    if (f || h) x.add([x.self], { hp: f, ap: h });
  },
  on_status_end: () => false,
  shadow: [x => x.grantOwn([x.self], '마력폭발', false, 1)],
  skills: { 마력폭발: { on_destroy: x => { const n = x.hand(x.foe).filter(d => d.t === 'M').length + x.magics(x.foe).length + x.self.lv; x.dmg(x.B, n, 'AP→DP→HP'); x.slay(x.B); } } },
});

// ---------- 풀제네레이트 ----------
const regen = x => { if (!x.fromHand || !x.A.length) return; const L = [...x.A].sort((a, b) => a.lv - b.lv);
  const rows = (x.S.effects.U07306 || []).filter(r => r[0] === 'on_attack');
  for (const u of new Set([L[0], L.find(u => u.lv === L.at(-1).lv)])) u.gsk = { name: '리제너레이션', rows, atk: true, left: Infinity, src: null }; };
reg('08410 08411 08412 08413 08414 08415', { on_summon: regen });

// ---------- 카타엘류: 트라이브오라 / 침식 ----------
const ekaLands = x => x.me.back.filter(L => x.card(L).race === '에카마엘').length;
const erosion = { end: x => { const u = x.self; u.raceOv = '에카마엘'; perm(x, [u], AH(1)); x.toHand([u]); } };
reg('07725 07726 07727 07728 07729 07730 07731', {
  skipRow: r => r[0] === 'passive' && r[1] === '자신 제외',
  passive: a => { if (!a.self.tribeAura) return; const v = a.self.raceOv || a.d.race; for (const t of a.field()) if (t !== a.self && (t.raceOv || a.card(t.card).race) === v) a.add(AH(1), t); },
  shadow: [x => { x.self.tribeAura = true; x.self.shGone = [0, 1]; },
    x => { if (!x.B.length) return; const dp = u => u.dpOv ?? x.card(u.card).dp ?? 0, t = x.B.reduce((a, b) => (dp(b) > dp(a) ? b : a));
      x.status([t], '침식', 3); x.self.ekaGiver = true; x.self.shGone = [0, 1]; }],
  statuses: { 침식: erosion },
  turn_start: x => { const n = x.self.ekaGiver ? ekaLands(x) : 0; if (n) x.add([x.self], n % 2 ? { ap: 1 } : { hp: 1 }); },
});

// ---------- 아이템: 3차 강화 페널티(열사·데스) ----------
const penalty = x => { if (UP3.has(x.self.card.id)) { x.status([x.self], '열사', 3); x.toNeutral(x.self); x.status([x.self], '데스', 3); } };   // 열사: 걸리는 순간 유소울 1개가 바로 유지비로(원작)
const noop = () => {};
const pen = (id, o = {}) => { M[id] = { on_soul_cost: noop, turn_start: noop, ...o, on_equip: chain(penalty, o.on_equip) }; };
const KARMA = [[1, 0, 0], [1, 1, 0], [1, 1, 1], [2, 1, 1], [2, 2, 1], [2, 2, 2], [3, 2, 2], [3, 3, 2], [3, 3, 3]];
const karma = { on_kill: x => { const u = x.self, s = u.st?.find(v => v.name === '카르마'); if (s) { s.left++; s.total++; } else x.status([u], '카르마', 1); },
  statuses: { 카르마: { on: x => { const [ap, dp, hp] = KARMA[Math.min(9, Math.max(1, x.state.left + 1)) - 1]; x.add([x.self], { ap: -ap, dp: -dp, hp: -hp }); } } } };
for (let i = 1465; i <= 1471; i++) pen('I0' + i, karma);
pen('I01491');
pen('I01492', { on_attack: x => { if (x.ap < 1) return; const u = x.self, n = Math.min(4, (u.kills || 0) + 1); x.add([u], AH(n)); u.kills = (u.kills || 0) + 1; } });
pen('I01493', { on_destroy: x => { const c = x.self.card, i = x.me.grave.indexOf(c); if (i < 0) return; x.me.grave.splice(i, 1);
  x.me.deck.unshift({ id: c.id, k: c.k, made: true, gsk: { name: '일반공격', rows: [], atk: true, both: true, left: Infinity, src: null } }); } });
pen('I01494', { on_destroy: x => { const id = x.idOf('꽃밭', 'L'); x.me.deck.unshift({ id, k: x.S.uid++, made: true }); x.dropLands(x.foe, L => !x.card(L).lp, 1); } });
pen('I01495');
pen('I01496', { on_attack: x => { if (x.ap >= 1) x.me.nextSoul.t += 2; } });
pen('I01497', { on_kill: x => { const t = x.B.find(u => !u.acted); if (!t) return; x.toNeutral(t); x.grant([t], '솔생성'); if (t.gsk?.name === '솔생성') t.gsk.left = Infinity; } });

// ---------- 아이템: 달콤한선물(합심·질투) ----------
const sweet = { statuses: { 합심: FA1.M01917.statuses.합심, 질투: FA1.M01918.statuses.질투 }, skills: FA1.M01917.skills,
  on_destroy: x => { x.status(x.A.filter(u => u !== x.self && !u.st?.length), '합심', 3); x.status(x.B.filter(u => !u.st?.length), '질투', 3); } };
for (let i = 1388; i <= 1394; i++) M['I0' + i] = sweet;

export default M;
