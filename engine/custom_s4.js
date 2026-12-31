import { openNext } from './nextslot.js';
// S4조: 아이템·인첸트 직접 코드. import 없음 — engine/custom_z.js와 같은 형식 (engine.patch 필요)
const Z = {};
const AH = v => ({ ap: v, hp: v });
const all = v => ({ ap: v, dp: v, hp: v });
const K3 = ['ap', 'dp', 'hp'];

// ---------- 공통 ----------
const colOf = a => Object.values(a || {}).reduce((n, v) => n + v, 0);
const sc = x => x.side.field[x.slot] || null;                                 // 슬롯 카드(유닛 또는 마법)
const data = (x, c) => (c.kind === 'U' ? x.d(c) : x.card(c.card));
const isE = (d, k) => (d.eq || []).includes(k);
const eqKey = d => [...(d.eq || [])].sort().join();
const skNames = s => (s || '일반공격').split('/');
const hands = (x, P, f = () => true) => P.hand.filter(h => h && x.card(h).t === 'U' && f(x.hand({ hand: [h] })[0], h));
const resync = x => x.toBack([]);
const dual = d => Object.values(d.cost?.a || {}).filter(v => v > 0).length >= 2;
const nextFree = (x, F) => openNext(x, F);
const addTurn = (x, n) => { x.S.turnAdd = (x.S.turnAdd || 0) + n; };
const hmAdd = (h, spec) => { h.hm = h.hm || []; for (const [s, d] of Object.entries(spec)) h.hm.push({ s, d }); };
// 인첸트를 다른 칸으로. 옮긴 페이즈에는 다시 발동하지 않음
const moveEnch = (x, P, slot) => {
  const e = x.entry(); if (!e || e.keep <= 0 || slot < 0 || slot >= P.ench.length) return;
  const st = x.side.ench[x.slot]; st.splice(st.indexOf(e), 1); P.ench[slot].push(e); e.ok = false;
};
const slide = x => { if (x.slot + 1 < x.side.ench.length) moveEnch(x, x.side, x.slot + 1); };
const symOff = u => { for (const k of K3) u.mods.push({ s: 'symrm:' + k, syms: ['★', '▼'], until: 'perm', src: 'S4' }); };

// ---------- 상태(건 카드에만 적용: CUSTOM[카드].states[이름] = { start, end }) ----------
// 속박: "매턴 소울코스트시에 상대 필드 맨뒤로 이동" (상태 공통 규칙대로 걸 때 1번째 발동)
const 속박 = { start: x => {
  const u = x.self, S = x.S, P = S.players[u.owner], Q = S.players[1 - u.owner];
  const last = Q.field.findLastIndex(Boolean), to = last + 1 < Q.field.length ? last + 1 : Q.field.findIndex(v => !v);
  if (to < 0) return;
  const from = u.slot; P.field[from] = null; Q.field[to] = u; u.slot = to; u.owner = Q.i;
  S.log.push({ e: 'fieldMove', p: P.i, from, to, toP: Q.i });
  resync(x);
} };
// 상태가 주는 기술: 상태가 끝나면 함께 사라짐(부여 2턴 = 다음 소울코스트의 기술 감소를 넘기기 위함)
const skillEnd = name => x => { if (x.self.gsk?.stateOf === name) x.self.gsk = null; };
const mark = (u, name) => { if (u.gsk) u.gsk.stateOf = name; };
const 아이언실드 = {
  start: x => { const u = x.self, n = x.A.filter(a => x.kind(a) === x.kind(u)).length; x.add([u], all(n)); x.grant([u], '강철화', 'n_turns:2'); mark(u, '아이언실드'); },
  end: skillEnd('아이언실드'),
};
const 미스틱 = { start: x => {
  const u = x.self, t = Math.floor(x.S.turn / 10) % 10, one = x.S.turn % 10;
  if (t) x.add([u], all(t));
  if (one) u.mods.push({ s: 'rate', d: one * 0.05, until: 'turn', src: 'st' });
} };
const 약탈 = { start: x => {
  const u = x.self;
  x.coinTurn([u], c => (c && (c.op === '-' || c.op === '=') ? { ...c, op: '+' } : undefined));
  for (const k of K3) u.mods.push({ s: 'symrm:' + k, syms: ['★', '▼'], until: 'turn', src: 'st' });
  const n = x.coins(u); if (n) x.add([u], AH(n));
} };
const toSoul = x => x.morphTo(x.self, 'U00548');                              // 순수한영혼

// ============================== 인첸트 ==============================
Z.E00011 = { on: x => {
  const u = x.su; if (!u) return; const k = eqKey(x.d(u)); if (!k) return;
  for (const h of hands(x, x.me, d => eqKey(d) === k)) hmAdd(h, AH(1));
  x.add(x.A.filter(a => eqKey(x.d(a)) === k), AH(1));
} };
Z.E00051 = { on: x => {
  const c = sc(x); if (!c) return;
  if (c.kind === 'M') return addTurn(x, c.lv || 0);
  addTurn(x, -c.lv);
  const id = x.idOf('13시의저주', 'M'), F = x.me.field, i = nextFree(x, F);
  if (!id || i < 0 || F.some(v => v?.kind === 'M' && v.card.id === id)) return;
  F[i] = { kind: 'M', card: { id, k: x.S.uid++, made: true }, owner: x.me.i, slot: i, lv: x.S.cards[id].lv || 0, acted: true, placedTurn: x.S.turn };
  x.S.log.push({ e: 'magicMade', p: x.me.i, id, slot: i });
} };
Z.E00073 = { states: { 속박 }, on: x => {
  const u = x.su; if (!u) return;
  const L = Object.keys(x.S.cards).filter(k => { const d = x.S.cards[k]; return d.t === 'U' && d.race === '크리처' && isE(d, '야수') && d.lv <= 3; });
  if (!L.length) return;
  x.morphTo(u, L[Math.floor(x.S.rng.next() * L.length)]);
  if (x.su && x.su !== u) x.bestow([x.su], '속박', 1, 'E00073');
} };
Z.E00074 = { on: x => { const u = x.su; if (u && x.d(u).race === '골렘') x.bestow([u], '에메스', 4, 'E00074'); },
  states: { 에메스: { start: x => { const u = x.self; if (u.item) return; const n = x.st(u, 'dp'); if (n) x.add([u], AH(n)); } } } };
// 질식: 남은 유지턴 3/2/1 → AP·DP -1/-2/-3 (카드 글)
Z.E00083 = { states: { 질식: { start: x => { const n = Math.max(1, 3 - x.state.left); x.add([x.self], { ap: -n, dp: -n }); } } }, on: x => {
  const u = x.su; if (!u || x.d(u).race !== '머메이드') return;
  const s = x.soul(u), col = colOf(s.a), neu = Math.max(0, s.t - col);
  x.bestow(x.B.filter(e => !x.has(e, '질식')).slice(0, col), '질식', 3, 'E00083');
  for (const h of hands(x, x.foe).filter(h => !h.hst?.some(s => s.name === '질식')).slice(0, neu)) h.hst = [...(h.hst || []), { name: '질식', turns: 3, src: 'E00083' }];
} };
Z.E00145 = { on: x => {
  const u = x.su; if (!u?.st?.length) return;
  const L = hands(x, x.me); if (!L.length) return;
  const st = u.st; u.st = []; if (u.gsk?.stateOf) u.gsk = null;
  for (const h of L) h.hst = [...(h.hst || []), ...st.map(s => ({ name: s.name, turns: 3, src: s.src }))];
  resync(x);
} };
Z.E00152 = { on: x => { const u = x.su; if (u?.kills) for (const h of hands(x, x.me)) if (!h.hkills) h.hkills = u.kills; } };
Z.E00194 = { on: x => {
  const u = x.su, h = hands(x, x.foe)[0]; if (!u || !h) return;
  const mine = x.handCoin(h), its = u.coinEff || u.coin;
  h.hcoin = Object.fromEntries(K3.map(k => [k, its[k] ? { ...its[k] } : null]));
  u.coin = Object.fromEntries(K3.map(k => [k, mine[k] ? { ...mine[k] } : null]));
  u.stCoin = null; resync(x);
} };
Z.E00245 = { on: x => {
  const u = x.su; if (!u || !['노블', '프리스트'].includes(x.d(u).aff)) return;
  x.bestow([u], '순교', 3, 'E00245'); u.kills = Math.floor((u.kills || 0) / 2);
}, states: { 순교: { start: x => { const k = x.self.kills || 0; if (k) x.add(x.A, AH(k)); }, end: toSoul } } };
Z.E00298 = { on: x => {
  if (sc(x)?.kind !== 'U') return;
  for (const u of x.A.slice(0, 2)) { u.coin = { ...u.coin, ap: { op: '=', per: 1, n: 1 } }; x.grant([u], '타임어택'); }
  resync(x);
} };
Z.E00308 = { on: x => {
  const u = x.su; if (!u) return;
  x.status([u], '행동불능', 1);
  const h = x.me.hand.find(h => { if (!h || x.card(h).t !== 'L') return false; const p = x.prod(h); return p.t >= 1; });
  if (h) { const p = x.prod(h); h.prodOv = { a: { ...p.a }, t: p.t + 1 }; h.prodKeep = true; }
} };
Z.E00353 = { states: { 아이언실드 }, on: x => {
  const u = x.su;
  if (u && x.d(u).at === '금속' && x.me.ench[1].some(e => x.card(e.card).n === '주류창고')) x.bestow(x.A.slice(0, 2), '아이언실드', 2, 'E00353');
} };
Z.E00367 = { states: { 아이언실드 }, on: x => { const u = x.su; if (u) x.bestow([u], u.item ? '아이언실드' : '고갈', 2, 'E00367'); } };
Z.E00377 = { states: { 미스틱 }, on: x => {
  const u = x.su; if (!u || !isE(x.d(u), '마법')) return;
  addTurn(x, Math.ceil(u.lv / 2)); x.bestow([u], '미스틱', 3, 'E00377');
} };
Z.E00381 = { states: { 아이언실드 }, on: x => {
  const u = x.su; if (!u || x.d(u).at !== '금속' || !isE(x.d(u), '마법') || u.st?.length) return;
  x.bestow([u], '아이언실드', 3, 'E00381'); slide(x);
} };
Z.E00391 = { states: { 미스틱 }, on: x => {
  const u = x.su, e = x.entry(); if (!u || !e || x.d(u).aff !== '미스트캐슬') return;
  x.bestow([u], '미스틱', e.keep + 1, 'E00391'); slide(x);
} };
Z.E00405 = { on: x => {
  const u = x.su; if (!u || !isE(x.d(u), '야수')) return;
  if (u.lv % 2 === x.S.turn % 2) x.equip(u, 'I01129'); else addTurn(x, u.lv + 1);
} };
Z.E00450 = { on: x => {
  const u = x.su; if (!u || !skNames(x.skill(u)).includes('치명공격')) return;
  x.grant([u], '광분공격', 'permanent');
  const t = x.B.reduce((m, e) => (!m || e.lv > m.lv ? e : m), null); if (t) x.status([t], '고독', 2);
} };
Z.E00458 = { states: { 속박 }, on: x => {
  const u = x.su; if (!u || !skNames(x.skill(u)).includes('노화공격')) return;
  x.status([u], '상급강화', 2);
  const t = x.B.find(v => v.lv <= x.len(u)); const e = x.entry(); if (!t || !e || !x.me.field.some(v => !v)) return;
  x.bestow([t], '속박', e.keep, 'E00458'); t.acted = true;
} };
// 생명회복(이 카드의 글): 아군 필드 유닛 HP+1 / +2 / +4·HC+1
const heal = (n, hc) => ({ start: x => { x.add(x.A, { hp: n }); if (hc) x.coinTurn(x.A, (c, k) => (k === 'hp' && c ? { ...c, n: Math.min(5, c.n + 1) } : undefined)); } });
Z.E00511 = { states: { 하급생명회복: heal(1), 중급생명회복: heal(2), 상급생명회복: heal(4, true) }, on: x => {
  const u = x.su, e = x.entry(); if (!u || !e || x.d(u).at !== '빛') return;
  const n = (x.soul(u).a.빛 || 0) + 1, find = k => u.st?.find(s => s.name === k + '생명회복');
  const top = find('상급'); if (top) { top.left += e.keep; top.total += e.keep; return; }
  const cur = find('중급') || find('하급');
  if (cur) u.st = u.st.filter(s => s !== cur);
  x.bestow([u], (cur ? (cur.name === '중급생명회복' ? '상급' : '중급') : '하급') + '생명회복', n, 'E00511');
} };
Z.E00517 = { states: { 약탈 }, on: x => {
  const u = x.su, e = x.entry(); if (u && e && x.d(u).at === '물' && isE(x.d(u), '장비')) x.bestow([u], '약탈', e.keep, 'E00517');
} };
Z.E00522 = { states: { 상급생명회복: { start: x => { x.add([x.self], { hp: 4 }); x.coinTurn([x.self], (c, k) => (k === 'hp' && c ? { ...c, n: Math.min(5, c.n + 1) } : undefined)); } } }, on: x => {
  const u = x.su; if (!u) return;
  if (isE(x.d(u), '장비')) x.bestow([u], '상급생명회복', 3, 'E00522');
  if (isE(x.d(u), '마법')) x.status([u], '중급강화', 3);
  if (isE(x.d(u), '야수')) x.status([u], '하급중독', 3);
  moveEnch(x, x.foe, 1);
} };
Z.E00547 = { on: x => {
  const u = x.su; if (!u || x.d(u).race !== '플랜트' || u.lv > x.me.hand.filter(Boolean).length) return;
  x.addHand(x.me, { id: u.card.id, k: x.S.uid++, made: true, ...(u.item ? { gear: u.item.id } : {}) });
} };
Z.E00575 = { on: x => {
  const u = x.su; if (!u) return;
  const s = skNames(x.skill(u));
  if (s.includes('재생능력')) x.grant([u], '강한재생', 'permanent');
  else if (s.includes('강한재생')) { const h = hands(x, x.me)[0]; if (h) h.gear = 'I00232'; }
} };
Z.E00580 = { on: x => {
  const u = x.su; if (!u?.item || x.d(u).at !== '대지') return;
  const it = u.item, H = hands(x, x.me, d => d.at === '대지').slice(0, 2); x.breakItem(u);
  for (const h of H) h.gear = it.id;
  if (H.length) x.ungrave(it);
} };
Z.E00581 = { states: { 누명: { start: x => { x.self.kills = (x.self.kills || 0) + 1; } } }, on: x => {
  const u = x.su; if (u && isE(x.d(u), '야수') && x.A.length) x.bestow([u], '누명', x.A.length, 'E00581');
} };
Z.E00593 = { on: x => { const c = sc(x); if (c?.kind === 'M') addTurn(x, c.lv || 0); } };
Z.E00627 = { on: x => { const u = x.su; if (u && x.d(u).at === '불' && isE(x.d(u), '장비')) x.bestow([u], '화염무기', 3, 'E00627'); },
  states: { 화염무기: { start: x => { x.add([x.self], AH(1)); x.grantOwn([x.self], '화염확산', true, 2); mark(x.self, '화염무기'); }, end: skillEnd('화염무기') } },
  skills: { 화염확산: { on_attack: x => { const o = x.other; if (x.ap < 1 || !o || !x.live(o)) return; x.add([o], x.has(o, '킨들링') ? all(-2) : { dp: -2 }); } } } };
Z.E00636 = { on: x => {
  const u = x.su; if (u?.item && x.d(u).at === '대지') x.addHand(x.me, { id: 'U00152', k: x.S.uid++, made: true, gear: u.item.id });
} };
Z.E00638 = { states: { 속죄: { start: x => { const k = x.self.kills || 0; if (k) x.add(x.A, { ap: -k, dp: -k }); }, end: toSoul } }, on: x => {
  const u = x.su; if (!u || x.d(u).aff !== '프리스트') return;
  const t = x.B.find(e => e.lv === u.lv); if (!t) return;
  x.bestow([t], '속죄', 2, 'E00638'); moveEnch(x, x.side, x.slot - 1);
} };
Z.E00644 = { on: x => { const e = x.entry(); if (e && sc(x)?.kind === 'U') addTurn(x, e.keep); } };
Z.E00662 = { states: { 속박 }, on: x => { const u = x.su; if (u && isE(x.d(u), '마법')) x.bestow([u], '속박', 3, 'E00662'); } };
Z.E00697 = { states: { 속박 }, on: x => {
  const u = x.su; if (!u) return;
  if (isE(x.d(u), '장비')) { u.affOv = '솔져'; x.bestow([u], '속박', 1, 'E00697'); } else x.status([u], '중급생명회복', 1);
} };
Z.E00713 = { on: x => {
  const c = sc(x); if (!c) return; const n = x.nlen(data(x, c)); if (n > 4) return;
  addTurn(x, n); x.foe.nextSoul.t += n;
} };
const vampItem = (x, id) => (x.S.effects[id] || []).some(r => r[3] === 'grant_skill' && r[4] === 'skill=흡혈공격');
Z.E00731 = { on: x => {
  const u = x.su; if (!u?.item || !vampItem(x, u.item.id)) return;
  const id = u.item.id, a = x.A.filter(v => v !== u).at(-1), h = hands(x, x.me)[0];
  if (a) x.equip(a, id);
  if (h) h.gear = id;
} };
// 유지턴 0 소환형 인첸트: 발동할 때마다 핸드 1번에 아이템 + 유지턴 추가 -1(최소 1), 0턴에 유닛 소환
const nest = (at, item, unit) => ({
  on: x => {
    const h = x.me.hand[0], e = x.entry(); if (!e || !h || x.card(h).t !== 'U' || h.gear || x.card(h).at !== at) return;
    h.gear = item; e.keep = Math.max(1, e.keep - 1);
  },
  end: x => { x.summonAt(unit, 'last'); },
});
Z.E00745 = nest('암흑', 'I00777', 'U06663');
Z.E00750 = nest('대지', 'I00029', 'U06668');
Z.E00769 = { on: x => {
  const u = x.su; if (!u) return;
  if (dual(x.d(u)) && x.B.length) addTurn(x, x.B.length);
  if (u.item && dual(x.card(u.item))) { const n = x.S.turn % 10; if (n && x.B[0]) x.dmg([x.B[0]], n, K3); }
} };
Z.E00774 = { on: x => { const u = x.su, e = x.entry(); if (u && e && x.d(u).at === '숲') x.bestow([u], '신록의축복', e.keep, 'E00774'); },
  states: { 신록의축복: { start: x => { const n = Math.max(0, ...x.me.back.map(L => (L.prodOv || x.card(L).prod)?.a?.숲 || 0)); if (n) x.add([x.self], AH(n)); } } } };
Z.E00776 = { states: { 모래지옥: { start: x => { const n = x.back(x.me, '모래언덕') + x.back(x.foe, '모래언덕'); if (n) x.add([x.self], AH(-n)); } } }, on: x => {
  const u = x.su, e = x.entry(); if (!u || !e) return;
  x.status([u], '열사', e.keep); x.bestow([u], '모래지옥', e.keep, 'E00776'); slide(x);
} };
Z.E00795 = { on: x => {
  const u = x.su; if (!u || x.d(u).aff !== '연합국' || !(x.d(u).dp <= 5)) return;
  if (x.up(u) > 0) u.upd = (u.upd || 0) - 1;
  const n = x.summonAt(u.card.id, 'last', { stun: true }); if (n) { const v = x.cloneOn(n, u, false, true) || n; v.upd = u.upd; v.acted = true; }   // 능력치·상태까지 그대로 복사(원작)
} };

// ============================== 아이템 ==============================
Z.I00587 = { on_kill: x => { for (const h of x.foe.hand) if (h && x.card(h).t === 'M') h.costAdd = (h.costAdd || 0) + 1; } };
Z.I01156 = { states: { 속박 }, on_hit: x => {
  const o = x.other; if (!o || !x.live(o) || x.fx.hpDmg > 0 || x.fx.dpDmg > 0) return;
  x.grant([o], '일반공격');
  x.bestow([o], '속박', 1, 'I01156'); o.acted = true; x.fx.noCounter = true;
} };
// 아이템빌드업 스킬서포트: 동일 기술 아군 필드+핸드 유닛(자신 제외) n → AP +올림(n/2), HP +내림(n/2), 최대 10
const support = (id, skill, turns) => ({
  on_equip: x => { const u = x.self; if (skNames(x.d(u).sk).includes(skill)) x.bestow([u], '스킬서포트', turns, id); },
  states: { 스킬서포트: { start: x => {
    const u = x.self; if (!skNames(x.d(u).sk).includes(skill)) return;
    const n = Math.min(10, x.A.filter(a => a !== u && skNames(x.skill(a)).includes(skill)).length + x.hand(x.me).filter(d => d.t === 'U' && skNames(d.sk).includes(skill)).length);
    if (n) x.add([u], { ap: Math.ceil(n / 2), hp: Math.floor(n / 2) });
  } } },
});
[['I01226', '저주공격'], ['I01227', '화염공격'], ['I01228', '방어이용'], ['I01229', '치명공격'], ['I01230', '용맹공격'], ['I01231', '석화공격'], ['I01232', '관통공격']]
  .forEach(([id, s]) => { Z[id] = support(id, s, 3); });
Z.I01444 = support('I01444', '기술봉쇄', 4);
// 라이징좀비: 새 카드로 핸드에 재생성(공체 -1 누적, 좀비 종족, 소속 유지)
Z.I01381 = { on_destroy: x => {
  const c = x.self.card, h = c.hadd || {};
  x.addHand(x.me, { id: c.id, k: x.S.uid++, made: true, raceOv: '좀비', hadd: { ...h, ap: (h.ap || 0) - 1, hp: (h.hp || 0) - 1 }, ...(c.affOv != null ? { affOv: c.affOv } : {}) });
} };
Z.I01403 = { on_equip: x => {
  const u = x.self; if (x.d(u).race !== '호드') return;
  symOff(u); x.status([u], '스피시즈', 3); resync(x);
}, on_destroy: x => {
  const k = x.killer || x.other; if (k && x.live(k) && K3.reduce((n, s) => n + x.raw(k, s), 0) > 20) x.kill([k]);
} };
const pang = next => ({ start: () => {}, end: x => {
  const [name, st] = next, id = x.idOf(name, 'U'), n = id && x.summonAt(id, 'last'); if (n && st) x.bestow([n], st, 2, 'I01421');
} });
Z.I01421 = { on_equip: x => { x.bestow([x.self], ['하급팡팡', '중급팡팡', '상급팡팡'][Math.floor(x.S.rng.next() * 3)], 1, 'I01421'); },
  states: { 하급팡팡: pang(['청개구리']), 중급팡팡: pang(['마법다람쥐', '하급팡팡']), 상급팡팡: pang(['거대북극곰', '중급팡팡']) } };
const stateRow = re => r => r[0] === 'passive' && re.test(r[1]);              // 상태 설명 행(상태 쪽에서 처리하므로 건너뜀)
Z.I01430 = { skipRow: stateRow(/돌연변이/), on_equip: x => {
  if (!x.A.every(a => x.d(a).aff === '로그')) return;
  symOff(x.self); x.status([x.self], '돌연변이', 2); resync(x);
} };
Z.I01431 = { skipRow: stateRow(/약탈/), states: { 약탈 }, on_equip: x => {
  if (!x.A.every(a => x.d(a).aff === '파이레트')) return;
  symOff(x.self); x.bestow([x.self], '약탈', 2, 'I01431'); resync(x);
} };
Z.I01480 = { on_equip: x => { const u = x.self; u.raceOv = '에카마엘'; u.affOv = '에카마엘'; x.bestow([u], '중급에카마엘', Infinity, 'I01480'); },
  states: { 중급에카마엘: { start: x => { const odd = x.me.back.filter(L => x.card(L).race === '에카마엘').length; if (odd) x.add([x.self], odd % 2 ? { ap: 3, hp: 1 } : { ap: 1, hp: 3 }); } } } };
const DEF_SK = new Set('자이언트킬링 서먼데스애쉬 실드오오라 그린그로우 크로스카운트 랜드루인 워킹우드 서먼빅버드 무지개솔변환 코인플레임 에코카피 시체부활 블러드스윕 기술방어 기선제압 헌신방어 코인양도 컨슘 매혹능력 마스터콜링 증오능력 달부수기 펭귄탈출기술 불길한예감 유전자변이 예측방어 랜드스크림 포이즌더스트 주시능력 스포트라이트 중급코인양도 격노 튜터 클로버 하트 스페이드 핫윈드 얼라이디펜스 레이셜디펜스 커즈드밀 룬워드 사기증진 씰브레이커 코인디펜스 소울익스플로 장비압도 야수압도 주문압도 환상압도 환상폭발 네이밍디펜스 데스메모리 돌연변이확산 비기전수 리사이클매직 연합국의의지 망명 그림자폭발 블러드밤 기술제거 빙결의대지 절대의지배자 차원의틈 방어자세 아르슬만축제 강한격노 구원자의인장 에피소드링크 소녀의장난감 희생봉인 반격준비 영혼의사슬 강한헌신방어 소울번 영웅적위업 캣송 타임리커버 글리터윈드'.split(' '));
const hasDef = (x, h) => (h.gsk ? DEF_SK.has(h.gsk.name) : false) || skNames(x.card(h).sk).some(s => DEF_SK.has(s));
Z.I01515 = { on_defend: x => {
  const h = x.me.hand.find(h => h && x.card(h).t === 'U' && !h.gsk && !hasDef(x, h));
  const g = h && x.skillEntry('헌신방어'); if (g) h.gsk = g;
  x.set([x.self], { dp: x.me.hand.filter(h => h && x.card(h).t === 'U' && hasDef(x, h)).length });
} };
// "에피소드 유닛" = data/episode_names.csv에서 구분이 에피소드인 확장(1~15, EX1·EX2, 킹덤스)의 유닛 번호 구간
const EPISODE = '1-3485 3487-3795 3920-3925 4351-4357 5564-5570 5815-5867 6127-6162 7239-7270 7528-7563 9001'.split(' ').map(s => s.split('-').map(Number));
const isEpisode = id => { const n = +id.slice(1); return EPISODE.some(([a, b = a]) => n >= a && n <= b); };
const swordCall = { on_equip: x => { const u = x.self; if (x.d(u).dp <= 25 && isEpisode(u.card.id)) x.status([u], '검의부름', 2); } };
for (let i = 1556; i <= 1562; i++) Z['I0' + i] = swordCall;
const faction = id => ({
  on_equip: x => { x.bestow([x.self], '세력', 3, id); },
  states: { 세력: {
    start: x => {
      const u = x.self, at = x.d(u).at;
      const cards = [...x.me.hand.filter(Boolean), ...x.me.field.filter(Boolean).map(v => v.card)];
      let n = Math.floor(cards.filter(c => x.card(c).at === at).length / 2);
      if (x.d(u).dp >= 30) n = Math.max(0, n - 1);
      if (n) x.add([u], AH(n));
      x.addOwn([u], '세력지원');
    },
    end: x => { const u = x.self; if (u.xsk) u.xsk = u.xsk.filter(s => !(s.name === '세력지원' && s.from === id)); },
  } },
  skills: { 세력지원: { on_destroy: x => { const at = x.d(x.self).at; for (const h of hands(x, x.me, d => d.at === at)) hmAdd(h, AH(1)); } } },
});
for (let i = 1581; i <= 1587; i++) Z['I0' + i] = faction('I0' + i);
const relic = id => ({
  skipRow: stateRow(/스트렝스/),
  on_equip: x => { const u = x.self; if (!(x.d(u).dp <= 20)) return; x.bestow([u], '렐릭파워', 3, id); x.status([u], '중급스트렝스', 3); },
  states: { 렐릭파워: { start: () => {}, end: x => {
    const G = x.me.grave, i = G.findLastIndex(c => x.card(c).t === 'U' && (c.lvOv ?? x.card(c).lv) === 1);
    if (i >= 0 && x.summonAt(G[i].id, 'last')) G.splice(i, 1);
  } } },
});
for (let i = 1605; i <= 1611; i++) Z['I0' + i] = relic('I0' + i);

export default Z;
