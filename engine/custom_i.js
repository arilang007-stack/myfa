import { stN } from './stn.js';
// I조: 피해·능력치·상태·이동 마법 (import 없음 — custom.js에 병합 가능)
const P_ = {};
const S3 = ['ap', 'dp', 'hp'];
const all3 = (v, k = S3) => Object.fromEntries(k.map(s => [s, v]));
const sum = (L, f) => L.reduce((n, u) => n + f(u), 0);
const maxBy = (L, f) => L.reduce((m, u) => m === undefined || f(u) > f(m) ? u : m, undefined);   // 같으면 앞쪽
const minBy = (L, f) => L.reduce((m, u) => m === undefined || f(u) < f(m) ? u : m, undefined);
const half = n => Math.ceil(n / 2);
// ---- 영역 ----
const U = (x, P = x.me) => P.field.filter(u => u && u.kind === 'U');          // 지금 필드 유닛(x.A/x.B와 달리 다시 읽음)
const FC = P => P.field.filter(Boolean);                                        // 필드 카드(유닛·마법)
const HC = P => P.hand.filter(Boolean);
const race = (x, r, L = x.A) => L.filter(u => x.d(u).race === r);
const aff = (x, r, L = x.A) => L.filter(u => x.d(u).aff === r);
const attr = (x, r, L = x.A) => L.filter(u => x.d(u).at === r);
// 오크의용맹은 기존 기술을 교체하지 않고 리벤지를 추가한다.
// 에크로바의 동명 기술 및 이미 해제된 장비의 기술은 제외한다.
export const hasRevenge = (x, u) => u.card.id !== 'U08311' && (
  hasSk(x, u, '리벤지') ||
  u.xsk?.some(g => g.name === '리벤지' && (!g.ik || g.ik === u.item?.k))
);
const hasUnit = (x, n, P = x.me) => U(x, P).some(u => x.d(u).n === n);
const skills = (x, u) => String(x.skill(u)).split(/[\/,·]/).map(s => s.trim());
const hasSk = (x, u, ...names) => skills(x, u).some(s => names.includes(s));
// 핸드+소각장의 이름 수(발동 중인 자신 제외)
const cnt = (x, name, P = x.me) => HC(P).filter(c => x.card(c).n === name).length + P.grave.filter(c => c !== x.src && x.card(c).n === name).length;
const nid = (x, n, t) => { const r = x.idOf(n, t); if (!r) throw new Error('없는 카드 ' + n); return r; };
// ---- 카드 소울·레벨 ----
const lvOf = (x, c) => c.lvOv ?? x.card(c).lv ?? 0;
const costOf = (x, c) => c.costOv || x.card(c).cost || { a: {}, t: x.card(c).lv || 0 };
const ys = (x, c) => Object.values(costOf(x, c).a || {}).reduce((n, v) => n + v, 0);
const ms = (x, c) => Math.max(0, costOf(x, c).t - ys(x, c));
function setCost(c, lv, a, t) { c.lvOv = lv; c.lvPerm = true; c.costOv = { a: { ...a }, t }; return c; }
const ncs0 = (x, c) => { ncsCard(x, c); if (x.card(c).t === 'U') x.setHandUp(c, 0); return c; };   // 소환 소울 '모두' NCS: 유지비도 없어짐(원작)
const ncsCard = (x, c) => { c.costOv = { a: {}, t: costOf(x, c).t }; return c; };
const newCard = (x, id) => ({ id, k: x.S.uid++, made: true });
function toss(x, P, c) { const i = P.hand.indexOf(c); if (i < 0) return false; P.hand[i] = null; P.grave.push(c); return true; }   // 핸드 → 소각장
const nextSoul = (P, n, at) => { if (at) P.nextSoul.a[at] = (P.nextSoul.a[at] || 0) + n; P.nextSoul.t += n; };
// ---- 상태·기호·기술 ----
const stun = (x, L) => x.status(L, '행동불능', 1);
function grantPerm(x, L, name) { x.grant(L, name); for (const u of L) if (u.gsk?.name === name) u.gsk.left = Infinity; }
const symNow = (u, k) => { for (let i = u.mods.length - 1; i >= 0; i--) if (u.mods[i].s === 'sym:' + k) return u.mods[i].sym; const s = u.sym?.[k] || u.synSym?.[k] || ''; return s && u.mods.some(m => m.s === 'symrm:' + k && m.syms.includes(s)) ? '' : s; };
// 기호 제거(perm = 영구, 아니면 이번 턴)
function unsym(u, syms, perm, keys = S3) {
  for (const k of keys) {
    u.mods = u.mods.filter(m => !(m.s === 'sym:' + k && syms.includes(m.sym)));
    u.mods.push({ s: 'symrm:' + k, syms, until: perm ? 'perm' : 'turn' });
  }
}
function setLv(u, lv, perm) { if (perm) delete u.lvBack; else if (u.lvBack == null) u.lvBack = u.lv; u.lv = Math.max(0, lv); }
// ---- 필드 이동·생성 ----
function relocate(x, u, side, slot, acted) {
  if (!x.live(u)) return false;
  const G = x.S.players[side].field; if (slot < 0 || slot >= G.length || (G[slot] && G[slot] !== u)) return false;
  x.S.players[u.owner].field[u.slot] = null; G[slot] = u; u.slot = slot; u.owner = side; if (acted) u.acted = true;
  return true;
}
const lastSlot = F => { const i = F.findLastIndex(Boolean) + 1; return i < F.length ? i : -1; };
// name을 만들고 새로 생긴 필드 객체를 돌려줌
function born(x, name, where = 'next', n = 1, side = x.me.i, cid) {
  nid(x, name); const F = x.S.players[side].field, old = new Set(F);
  x.make(name, where, n, false, side, cid);
  return F.filter(o => o && !old.has(o));
}
// 발동한 마법 다음 위치의 빈칸 번호(임시 마법을 놓았다 치움)
function nextSlot(x, side = x.me.i) {
  const F = x.S.players[side].field, n = x.S.log?.length, [d] = born(x, '파이어볼', 'next', 1, side); if (!d) return -1;
  const i = d.slot; F[i] = null; if (n != null) x.S.log.length = n; return i;
}
// 적·아군 필드 객체를 진영의 '다음 위치' / '맨 뒤'로
const moveNext = (x, u, side = x.me.i, acted) => { const i = nextSlot(x, side); return i >= 0 && relocate(x, u, side, i, acted); };
const moveLast = (x, u, side, acted) => relocate(x, u, side, lastSlot(x.S.players[side].field), acted);
function swapU(x, u, id) { if (!x.live(u)) return null; const F = x.S.players[u.owner].field, slot = u.slot; x.morphTo(u, id); return F[slot]; }
// 카드 객체(레벨·소울·핸드 변화 포함)를 필드에 놓음
function put(x, c, where = 'next', side = x.me.i) {
  const d = x.card(c); let [u] = born(x, d.n, where, 1, side, d.t === 'U' ? c.id : undefined); if (!u) return null;
  if (u.kind === 'U' && u.card.id !== c.id) u = swapU(x, u, c.id);
  u.card = c; u.lv = c.lvOv ?? d.lv ?? 0;
  if (u.kind === 'U') {
    if (c.lvOv != null && !c.lvPerm) u.lvBack = d.lv || 0;
    for (const m of c.hm || []) u.mods.push({ s: m.s, ...(m.set != null ? { set: m.set } : { d: m.d }), until: m.perm ? 'perm' : 'turn', src: 'hand' });
    if (c.gsk) u.gsk = { ...c.gsk };
  }
  return u;
}
function putHand(x, c, where = 'next', P = x.me) { const i = P.hand.indexOf(c); if (i < 0) return null; const u = put(x, c, where, x.me.i); if (u) P.hand[i] = null; return u; }
// 지정 칸에 끼워 넣기(뒤 카드는 빈칸까지 한 칸씩 밀림). 빈칸이 없으면 실패
function insertAt(x, u, side, at) {
  const F = x.S.players[side].field, end = F.findIndex((o, i) => !o && i >= at); if (at < 0 || end < 0 || !x.live(u)) return false;
  x.S.players[u.owner].field[u.slot] = null;
  for (let i = end; i > at; i--) { F[i] = F[i - 1]; if (F[i]) F[i].slot = i; }
  F[at] = u; u.slot = at; u.owner = side; return true;
}
const wake = u => { u.acted = false; if (u.st) u.st = u.st.filter(s => s.name !== '행동불능'); };
const handSet = (c, spec) => { c.hm = [...(c.hm || []), ...Object.entries(spec).map(([s, v]) => ({ s, set: v, perm: true }))]; };
// 핸드+필드의 유닛 카드 정의
const unitDefs = x => [...HC(x.me).map(c => x.card(c)).filter(d => d.t === 'U'), ...U(x).map(u => x.d(u))];
const stripSt = u => { u.st = []; };
// 중독 부여(이미 있으면 상위 중독). base = 처음 거는 단계(0~2)
const POISON = ['하급중독', '중급중독', '상급중독'];
function poison(x, u, base, t, t2 = t, extend = false) {
  const had = POISON.reduce((m, s, i) => x.has(u, s) ? i : m, -1);
  if (had === 2 && extend) { const s = u.st.find(s => s.name === POISON[2]); s.left += t2; return; }
  if (had >= 0) u.st = u.st.filter(s => !POISON.includes(s.name));
  x.status([u], POISON[had < 0 ? base : Math.min(2, had + 1)], had < 0 ? t : t2);
}
// 핸드 카드 레벨 바꾸기(cardAt의 소울 계산을 그대로 씀)
function relv(x, c, lv) { const k = x.cardAt(c.id, lv); for (const p of ['lvOv', 'lvPerm', 'costOv']) delete c[p]; setCost(c, lv, k.costOv?.a || x.card(c).cost?.a || {}, k.costOv?.t ?? x.card(c).cost?.t ?? lv); }
const prodNu = (x, L) => { const p = x.card(L).prod; return p ? p.t : 0; };
const equipNew = (x, u, name) => { if (u && !u.item) x.equip(u, nid(x, name, 'I')); };
const SPGEM = (G => ({ has: s => G.has(String(s).toUpperCase()) }))(new Set('오천만SP,삼천만SP,천만SP,오백만SP,삼백만SP,백만SP,오십만SP,삼십만SP,십만SP,오만SP,삼만SP,일만SP,오천SP,삼천SP,일천SP,탄자나이트,다이아몬드,루비,에메랄드,사파이어,토파즈'.split(',')));   // 카드 이름은 '삼백만sp'처럼 소문자
// 필드 유닛을 상대/자기 핸드로(아이템은 원래 주인 소각장)
function takeToHand(x, u, P, ncs) { if (!x.live(u) || !x.handEmpty(P)) return false; const O = x.S.players[u.owner]; O.field[u.slot] = null; if (u.item) O.grave.push(u.item); x.addHand(P, ncs ? ncsCard(x, u.card) : u.card); return true; }
// 종족이 가장 많은가(핸드+필드 유닛)
// 가장 많은 종족: 동률이면 종족 번호가 앞선 쪽(12-25 원작 확인). 앞번호만 적음, 나머지는 모두 아티팩트보다 뒤
const RACE_NO = '골렘 독 뱀파이어 일루젼 휴먼 엔젤 크리처 놀 버드 좀비 고스트 스켈톤 머미 섀도우 아티팩트'.split(' ');
const mostRace = (x, r) => { const C = {}, no = k => { const i = RACE_NO.indexOf(k); return i < 0 ? 99 : i; }; for (const d of unitDefs(x)) C[d.race] = (C[d.race] || 0) + 1;
  return !!C[r] && Object.entries(C).every(([k, v]) => k === r || v < C[r] || v === C[r] && no(k) > no(r)); };
// 핸드 카드 1장의 레벨을 n 낮춤(최소 min)
function lvDown(x, name, n = 1, P = x.me) { const c = HC(P).find(c => x.card(c).n === name); if (c && lvOf(x, c) > 0) relv(x, c, Math.max(0, lvOf(x, c) - n)); }
const setTiming = (x, f, n = 99) => { for (const c of HC(x.me).filter(c => f(x.card(c))).slice(0, n)) c.tmOv = '공방'; };
// 에피소드 소속 유닛(data/cards_full.csv 에피소드 칸에서 뽑은 번호 구간). 엔진 카드 데이터에 에피소드가 없어 둠
const epSet = R => { const S = new Set(); for (const [a, b] of R) for (let i = a; i <= b; i++) S.add('U' + String(i).padStart(5, '0')); return S; };
export const EP12 = epSet([[1,261],[268,270],[272,275],[277,313],[315,322],[324,347],[3920,3925]]), EP2 = epSet([[138,138],[163,261],[268,270],[272,275],[277,313],[315,322],[324,347]]), EP34 = epSet([[262,267],[271,271],[276,276],[314,314],[323,323],[348,498],[548,749],[4351,4357],[5564,5570]]);
Object.assign(P_, {
  M02143: x => { const it = nid(x, '신전기둥', 'I'), n = x.me.grave.filter(c => c !== x.src && x.card(c).n === '재빠른보수').length + 1; for (const u of x.A.filter(u => x.eq(u, '장비')).slice(0, n)) x.equip(u, it); },
  M02144: x => { const h = cnt(x, '유물발견') + 1, g = x.me.grave.filter(c => c !== x.src && x.card(c).n === '유물발견').length, L = x.A.slice(0, 2);
    x.add(L, { ap: h, hp: h }); if (g) for (const u of L) u.mods.push({ s: 'rate', d: g / 10, until: 'turn' }); },
  M02148: x => { const n = HC(x.me).length, has = u => symNow(u, 'ap') || symNow(u, 'dp');
    const a = x.B.filter(has), b = x.B.filter(u => !has(u)); x.symbol(b, 'ap=▼'); x.add(a, { hp: -n }); },
  M02149: x => { const m = x.magics(x.foe)[0]; if (x.A.length < 2 || !m) return; const lv = m.lv; x.kill([m]); if (x.live(m)) return; x.status(U(x).slice(lv % 2 ? -1 : -2), '데스', 1); },
  M02150: x => { const e = x.B[0]; if (!e) return; const n = x.st(e, 'ap');
    x.phys([...x.B.filter(u => !x.me.hand[u.slot]), ...x.A.filter(u => x.me.hand[u.slot])], n); },
  M02151: x => { const f = c => c.t === 'M' && c.at === '불'; const L = x.me.grave.filter(c => c !== x.src && f(x.card(c))); const n = sum(L, c => lvOf(x, c));
    x.me.grave = x.me.grave.filter(c => !L.includes(c)); x.pool(x.B.slice(0, Math.max(0, x.empty(x.me) - 1)), n); },
  M02157: x => { if (x.A.length < x.B.length) return; x.phys(x.B, x.A.length + 1); const n = U(x, x.foe).length; if (n) nextSoul(x.me, n, '금속'); },
  M02158: x => { if (!x.A.length) return; stun(x, x.A); x.status([...U(x), ...U(x, x.foe)], '고갈', 3); },
  M02160: x => { const a = x.A[0], b = x.B[0]; if (!a || !b) return; const s = u => sum(S3, k => x.raw(u, k)), p = s(a), q = s(b); if (p === q) return; const u = p < q ? a : b; x.phys([u], 5); if (x.live(u)) stun(x, [u]); },
  M02162: x => { const F = x.me.field; if (F.some(o => !o)) return; const u = x.A.at(-1); if (u) x.symbol([u], 'hp=★'); },
  M02164: x => { const u = aff(x, '클레제스츄악')[0]; if (!u) return; const n = x.st(u, 'ap') + x.coins(u); stun(x, [u]); x.pool(x.B.slice(0, cnt(x, '유혹의환영') + 1), n, ['dp', 'hp']); },
  M02165: x => { const L = aff(x, '클레제스츄악').slice(0, cnt(x, '흑사병') + 1); for (const u of L) unsym(u, ['▼', '★'], true); x.status(L, '광폭화', 2); },
  M02167: x => { const a = race(x, '데몬')[0]; if (!a) return; const lv = a.lv; x.kill([a]); if (x.live(a)) return; const k = cnt(x, '탐욕의대가'), v = half(lv) + k;
    for (const u of born(x, '템트리스', 'next', k + 1)) { u.base.ap = v; u.base.hp = v; u.dmg = 0; } },
  M02168: x => { const n = cnt(x, '블러드플레임') + 1; x.status(race(x, '데몬').slice(0, n), '중급분노', n); },
  M02170: x => { const n = aff(x, '미스트캐슬').length + 1, turns = Math.max(1, half([...HC(x.me).map(c => x.card(c)), ...x.A.map(u => x.d(u))].filter(d => d.aff === '미스트캐슬').length));
    for (const u of x.B.slice(0, n)) { if (x.has(u, '상급빙결')) x.add([u], { ap: -4, hp: -4 }); else if (turns) x.status([u], '중급빙결', turns); } },
  M02171: x => { const u = aff(x, '미스트캐슬')[0]; if (!u) return; stun(x, [u]); const v = half(x.len(u)), L = x.B.slice(0, cnt(x, '칠링커터') + 1); x.add(L, { ap: -v, dp: -v }); x.grant(L, '일반공격'); },
  M02174: x => { const n = cnt(x, '포이즌레인') + 1, L = race(x, '버그'); x.status(L, '훈련', n); grantPerm(x, L.filter(u => x.skill(u) === '일반공격').slice(0, n), '중급중독공격'); },
  M02175: x => { if (x.A.length < 2 || !x.B.length) return; x.toHand([x.A[0], x.B.at(-1)]); },
  M02176: x => { const th = [...HC(x.me).map(c => x.card(c)), ...x.A.map(u => x.d(u))].filter(d => d.t === 'U' && d.aff === '길단').length;
    for (const u of x.B.slice(0, cnt(x, '염동력') + 1)) { if (u.lv >= th) stun(x, [u]); else { unsym(u, ['▲', '★'], false); x.add([u], { ap: -3, hp: -3 }); x.grant([u], '공체력화'); } } },
  M02178: x => { if (!x.back(x.me, '대협곡')) return; x.dropLands(x.me, L => x.card(L).n === '대협곡', 1);
    const c = HC(x.me).find(c => x.card(c).t === 'U' && x.card(c).at === '대지'); if (!c) return; const n = x.nlen(x.card(c)); if (putHand(x, c) && x.B[0]) x.phys(x.B.slice(0, 1), n); },
  M02180: x => { const n = cnt(x, '유물발굴') + 1; x.grant(x.B.slice(0, n), '솔감소'); x.status(aff(x, '헬시리온').slice(0, n), '훈련', 3); },
  M02182: x => { const a = aff(x, '나이트')[0]; if (!a) return; const c = (a.coinEff || a.coin)?.ap, n = c ? c.per + c.n : 0; x.dmg(x.B.slice(0, Math.min(3, cnt(x, '비상') + 1)), n, ['dp', 'hp']); x.burn(x.me, d => d.n === '비상', 99); },
  M02186: x => { const a = x.A.at(-1), b = x.B.at(-1); if (!a || !b || !x.handEmpty(x.me) || !x.handEmpty(x.foe)) return; const n = Math.abs(a.lv - b.lv);
    for (const [u, P, Q] of [[a, x.me, x.foe], [b, x.foe, x.me]]) { P.field[u.slot] = null; if (u.item) P.grave.push(u.item); x.addHand(Q, ncsCard(x, u.card)); }
    x.add(U(x), { ap: n, hp: n }); },
  M02187: x => { const m = HC(x.me).find(c => x.card(c).t === 'M' && x.card(c).at === '숲'), u = HC(x.me).find(c => x.card(c).t === 'U' && x.card(c).at === '숲');
    if (!m || !u || lvOf(x, m) + lvOf(x, u) !== 10) return; for (const c of HC(x.me).filter(c => c === m || c === u)) putHand(x, c); },
  M02188: x => { const th = x.handEmpty(x.me) + x.handEmpty(x.foe); for (const u of x.B.filter(u => u.lv < th)) { const L = S3.filter(k => x.raw(u, k) > u.lv && !['▲', '★'].includes(symNow(u, k))); if (L.length) x.symbol([u], L.map(k => k + '=▼1').join(';')); } },
  M02189: x => { const c = HC(x.me).find(c => x.card(c).at === '대지'); if (!c) return; const y = half(x.card(c).t==='U'?x.handColored(c):ys(x,c)), m = half(x.card(c).t==='U'?x.handNeutral(c):ms(x,c)); x.add(x.B.slice(0, y), { dp: -y }); if (m) born(x, '낙석', 'next', m); },
  M02190: x => { const c = HC(x.me).find(c => x.card(c).t === 'U' && x.card(c).at === '빛'); if (c) { const n = x.base(x.card(c)).dp + 1; toss(x, x.me, c); x.dmg(x.B, n, ['dp', 'hp']); }
    const e = HC(x.foe).find(c => x.card(c).t === 'U'); if (e) { const n = x.base(x.card(e)).dp; toss(x, x.foe, e); x.add(U(x), { ap: -n }); } },
  M02191: x => { const v = HC(x.me).length - 1, L = [...HC(x.me).map(c => x.card(c)).filter(d => d.t === 'U'), ...x.A.map(u => x.d(u))];
    const k = v + (L.length && L.every(d => d.race === '좀비') ? 1 : 0), n = x.handEmpty(x.me);
    if (n) for (const u of born(x, '좀비', 'next', n)) { u.base.ap = Math.max(0, k); u.base.hp = Math.max(0, k); u.dmg = 0; if (k <= 0) x.vanish([u]); } },
  M02195: x => { const a = attr(x, '불')[0], e = x.B[0]; if (!a || !e) return; const n = Math.abs(a.lv - e.lv); x.add(x.A.slice(0, 2), { ap: n, hp: n }); x.add([e], { ap: -n, hp: -n }); },
  M02198: x => { const u = x.A[0], c = x.me.hand[0]; if (!u || !c || x.card(c).t === 'L') return; stun(x, [u]); const a = u.lv, b = lvOf(x, c), ka = x.d(u).at, kc = x.card(c).at;
    setLv(u, b, true); setCost(u.card, b, { [ka]: b }, b); setCost(c, a, { [kc]: a }, a); },
  M02199: x => { const c = HC(x.me).find(c => x.card(c).t === 'U' && x.card(c).at === '물'); if (!c) return; const n = costOf(x, c).a?.물 || 0; toss(x, x.me, c); if (n) born(x, '맘몬', 'next', n); },
  M02201: x => { const L = x.A.slice(0, 2); if (!L.length || !L.every(u => x.d(u).at === '숲')) return; const n = Math.min(14, sum(L, u => x.st(u, 'hp'))); x.dmg([...new Set([x.B[0], x.B.at(-1)].filter(Boolean))], n); stun(x, [L[0]]); },
  M02203: x => { const a = x.A.find(u => x.eq(u, '장비')); if (!a) return; x.equip(a, nid(x, '슬리그의술', 'I')); if (!moveLast(x, a, x.foe.i, true)) return; const n = a.slot + 1; x.add(U(x, x.foe).filter(u => u !== a), { ap: -n, hp: -n }); },
  M02204: x => { const u = aff(x, '길단').find(u => x.colored(u) > 0 && (u.lvBack ?? u.lv) <= 4); if (!u) return; stun(x, [u]);
    for (let i = x.neutral(u); i > 0; i--) { const c = HC(x.foe)[0]; if (!c) break; toss(x, x.foe, c); }
    for (let i = x.colored(u); i > 0; i--) { const c = HC(x.me)[0]; if (!c) break; toss(x, x.me, c); } },
  M02213: x => { if (x.A.length < 2) return; const e = maxBy(x.B.filter(u => u.lv <= 6), u => x.st(u, 'dp')); if (!e) return;
    const G = x.me.grave.filter(c => c !== x.src); if (G.length < e.lv) return; stun(x, x.A.slice(0, 2)); const del = G.slice(G.length - e.lv); x.me.grave = x.me.grave.filter(c => !del.includes(c));
    if (lastSlot(x.me.field) < 0) return; x.status([e], '데스', 1); if (x.live(e) && moveLast(x, e, x.me.i)) e.acted = false; },
  M02216: x => {},
});
Object.assign(P_, {
  M02217: x => { const L = HC(x.me).filter(c => ['M', 'E'].includes(x.card(c).t) && x.card(c).at === '불').slice(0, x.empty(x.me)); const n = sum(L, c => costOf(x, c).a?.불 || 0); for (const c of L) toss(x, x.me, c); x.pool(x.B.slice(0, L.length), n, ['dp', 'hp']); },
  M02219: x => { const k = FC(x.me).length + x.selfOut(), e = x.empty(x.me) - x.selfOut();
    for (const c of HC(x.me)) { const d = x.card(c); if (d.at !== '물') continue; const v = d.t === 'U' ? k : ['M', 'E'].includes(d.t) ? (e > 0 ? e : null) : null; if (v == null) continue; const lv = Math.max(1, v); setCost(c, lv, { 물: lv }, lv); } },
  M02220: x => { const c = HC(x.me).find(c => x.card(c).at === '물'), e = x.B[0]; if (!c || !e) return; const unit=x.card(c).t==='U', n=unit?x.handNeutral(c):ms(x,c)+(c.costAdd||0); if (!n) return; const s = () => x.live(e) ? x.raw(e, 'dp') + x.st(e, 'hp') : -1, b = s(); x.phys([e], n);
    if (s() < b) { const k = costOf(x, c); c.costOv = { a: { ...k.a, 물: (k.a?.물 || 0) + n }, t: k.t+(c.costAdd||0) }; delete c.costAdd; if(unit)c.hup=(c.hup||0)-n; } },
  M02221: x => { if (!x.A.length) return; x.status(x.A, '하급빙결', 3); stN(x, x.B, x.A.length, '중급빙결', 3); },
  M02224: x => { for (const u of x.B.filter(u => u.st?.length)) { const n = u.st.length; u.st = []; x.status([u], '중급중독', n); } },
  M02225: x => { const a = attr(x, '금속')[0]; if (!a) return; const lv = a.lv; if (!moveLast(x, a, x.foe.i, true)) return; const L = HC(x.foe).filter(c => x.card(c).t !== 'L' && lvOf(x, c) <= lv).slice(0, 3); for (const c of L) toss(x, x.foe, c); if (L.length) nextSoul(x.me, L.length); },
  M02226: x => { const s = x.B.filter(u => x.skill(u) !== '일반공격'), n = x.B.filter(u => x.skill(u) === '일반공격'); x.add(s, { ap: -s.length }); x.grant(s, '혼란공격'); x.add(n, { ap: n.length }); },
  M02228: x => { const n = x.me.back.filter(L => x.card(L).at === '대지' && x.card(L).lp === 1).length - FC(x.foe).length; if (n <= 0) return; const [a, b] = x.B; if (a) x.phys([a], n); if (b) x.phys([b], half(n)); },
  M02231: x => { const holy = x.A.some(u => ['클레릭', '프리스트'].includes(x.d(u).aff) || ['클레릭', '프리스트'].includes(x.d(u).race));
    if (holy && x.onlyField(d => d.aff === '프리스트')) { stN(x, attr(x, '빛'), 2, '중급강화', 2); x.status(x.B, '천벌', 2); x.status(U(x, x.foe), '중급블라인드', 2); }
    else { stN(x, attr(x, '빛'), 2, '중급강화', 1); stN(x, x.B, 2, '중급블라인드', 1); } },
  M02234: x => { const L = x.B.slice(0, cnt(x, '고스트라운딩') + 1); x.status(L, '중급블라인드', 2); x.status(L, '망각', 2); },
  M02235: x => { const L = race(x, '고스트').slice(0, cnt(x, '제조성공') + 1); x.status(L, '중급강화', 2); x.status(L, '코인증여', 2); },
  M02238: x => { const L = race(x, '엘레멘탈').slice(0, cnt(x, '포인트버스트') + 1); for (const u of L) unsym(u, ['▼'], true); x.status(L, '중급분노', 3); },
  M02240: x => { const a = race(x, '일루젼')[0]; if (!a) return; const n = cnt(x, '리마인딩') + cnt(x, '환상의얼음성'), v = Math.min(7, (a.coin?.ap?.per || 0) + HC(x.me).filter(c => x.card(c).t === 'U' && x.card(c).race === '일루젼').length);
    x.dmg(x.B.slice(0, n), v, ['dp', 'hp']); x.burn(x.me, d => d.n === '리마인딩', 99); },
  M02241: x => { x.status(race(x, '일루젼').slice(0, cnt(x, '미스트이미징')), '상급강화', 2); },
  M02242: x => { const e = x.B.at(-1); if (e) x.status([e], '중급빙결', 3); const c = HC(x.me).find(c => x.card(c).t !== 'L' && lvOf(x, c) < 10); if (c) { const k = costOf(x, c); setCost(c, lvOf(x, c) + 1, k.a || {}, k.t + 1); } },
  M02244: x => { const t = race(x, '페어리').length; if (!t) return; const L = x.B.slice(0, cnt(x, '정령의춤') + 1); for (const s of ['중급중독', '중급블라인드', '중급저주']) x.status(L.filter(x.live), s, t); },
  M02246: x => { const L = aff(x, '노블').slice(0, cnt(x, '최후의발걸음') + 1); x.add(L, { ap: u => u.coin?.ap?.per || 0, hp: u => u.coin?.ap?.per || 0 }); x.status(L, '코인증여', 3); },
  M02248: x => { const e = x.B[0]; if (x.A.length < 3 || !e || !x.handEmpty(x.me)) return; x.foe.field[e.slot] = null; if (e.item) x.foe.grave.push(e.item); { const c = ncsCard(x, e.card), n = lvOf(x, c); x.setHandUp(c, n); x.addHand(x.me, c); } },   // 모두 무소울(유지비 = 레벨)
  M02252: x => { const g = aff(x, '가드'), n = g.length + 1; x.add(x.B.slice(0, cnt(x, '수호신의손길') + 1), { dp: -n }); x.add(g, { dp: n }); x.grant(g, '실드어택'); },
  M02255: x => { const a = x.A.find(u => u.lv <= 2); if (!a) return; const n = x.colored(a); x.kill([a]); if (!x.live(a) && n) born(x, '프라이트너', 'next', n); },
  M02256: x => { const u = x.A.find(u => x.colored(u) > 0); if (!u) return; const c = HC(x.me).find(c => x.card(c).t === 'U' && ys(x, c) > 0 && lvOf(x, c) <= 6); if (!c || x.card(c).at === x.d(u).at) return;
    const i = x.me.hand.indexOf(c), slot = u.slot, out = u.card, lvA = u.lv, lvB = lvOf(x, c);
    x.me.field[slot] = null; if (u.item) x.me.grave.push(u.item); x.me.hand[i] = null;
    const n = put(x, c, 'next'); if (!n) { x.me.field[slot] = u; x.me.hand[i] = c; return; }
    if (!x.me.field[slot]) relocate(x, n, x.me.i, slot);
    const d = Math.abs(lvA - lvB); if (d) out.hm = [...(out.hm || []), { s: 'ap', d, perm: false }, { s: 'hp', d, perm: false }]; x.setHand(x.me, i, out); },
  M02259: x => { const c = HC(x.me).find(c => x.card(c).t !== 'L' && lvOf(x, c) <= 6); if (!c) return; const n = 2 * Object.values(costOf(x, c).a || {}).filter(v => v > 0).length; x.add(x.A, { ap: n, hp: n }); },
  M02260: x => { const a = nid(x, '대지의서', 'I'), b = nid(x, '십자가목걸이', 'I'); for (const u of attr(x, '대지')) x.equip(u, a); for (const u of attr(x, '빛')) x.equip(u, b); },
  M02263: x => { const a = attr(x, '암흑').find(u => x.eq(u, '마법')); if (!a) return; const lv = a.lv; x.kill([a]); if (x.live(a)) return; const e = U(x, x.foe).find(u => u.lv === lv); if (!e) return; x.status([e], '데스', 2); if (x.live(e)) moveNext(x, e); },
  M02265: x => { const n = half(x.me.back.filter(L => x.card(L).at === '불').length) + 1; x.dmg([...x.A.slice(0, 1), ...x.B.slice(0, 2)], n, ['dp', 'hp']); },
  M02268: x => { const a = attr(x, '물').find(u => x.eq(u, '야수')); if (!a) return; const lv = a.lv;
    if (x.d(a).n !== '넵튠') { if (!x.handEmpty(x.me)) return; x.toHand([a]); const c = a.card, v = Math.max(0, lv - half(lv)), k = x.cardAt(c.id, v); setCost(c, v, k.costOv?.a || x.card(c).cost?.a || {}, k.costOv?.t ?? x.card(c).cost?.t ?? v); }
    x.dmg(x.B.slice(0, 2), lv, ['dp', 'hp']); },
  M02270: x => { const L = aff(x, '파이레트'); for (const u of L) unsym(u, ['▼'], true); x.status(L, '중급강화', 2); if (L.length) nextSoul(x.me, -L.length); },
  M02273: x => { const a = x.A.find(u => !x.eq(u, '야수')), b = x.A.find(u => x.eq(u, '야수')); if (!a || !b) return; x.kill([a]); if (x.live(a)) return; for (const s of ['광폭화', '하급행운', '코인증여']) x.status([b], s, 2); },
  M02276: x => { const c = HC(x.me).find(c => x.card(c).t === 'L' && x.card(c).at === '금속'); if (!c) return; const n = x.nlen(x.card(c)); toss(x, x.me, c); x.add(attr(x, '금속').slice(0, 2), { ap: n, hp: n }); },
  M02280: x => { const L = x.A.filter(u => (x.d(u).cost?.a?.빛 || 0) > 0); x.add(L, all3(1)); const e = x.B.at(-1); if (!e || !x.handEmpty(x.foe)) return; const lv = e.lv; x.toHand([e]); nextSoul(x.me, -Math.floor(lv / 2)); },
  M02286: x => { if (!x.onlyField(d => d.race === '엘프')) return; x.pool(x.B, sum(x.A, u => u.lv), ['dp', 'hp']); for (const u of U(x)) u.upd = (u.upd || 0) - x.up(u); },
  M02291: x => { if (!x.A.length) return; x.status([...new Set([x.B[0], x.B.at(-1)].filter(Boolean))], '데스', 1); const a = maxBy(U(x), u => u.lv); if (a) x.kill([a]); },
  M02292: x => { x.kill(x.A); let n = x.A.filter(u => !x.live(u)).length; for (; n > 0; n--) { const c = HC(x.foe)[0]; if (!c) break; toss(x, x.foe, c); } },
});
delete P_.M02216;
Object.assign(P_, {
  M02299: x => { const n = aff(x, '파이레트').length, t = n && x.foe.field[n - 1]; if (!t) return; const lv = t.lv; x.kill([t]); if (!x.live(t)) nextSoul(x.me, -half(lv)); },
  M02300: x => { if (x.foe.back.length >= x.S.opt.backfield) { x.dropLands(x.foe, L => L === x.foe.back.at(-1), 1); return; }
    const i = x.me.back.findLastIndex(L => x.card(L).n === '요정의도시'); if (i < 0) return; x.phys(x.B.slice(0, 2), i + 1); const [L] = x.me.back.splice(i, 1); x.foe.back.push(L); },
  M02301: x => { const a = x.A[0]; if (!a) return; const h = x.st(a, 'hp'), L = x.B.filter(u => x.raw(u, 'ap') < h); stun(x, L); if (L.length) nextSoul(x.me, -2 * L.length); },
  M02306: x => { const a = x.A[0]; if (!a) return; const n = x.d(a).aff === '없음' ? 0 : aff(x, x.d(a).aff).length; if (!n) return; x.add(x.A, { ap: n }); x.add(x.B.slice(0, x.A.length), { dp: -n }); },
  M02308: x => { const L = race(x, '놀'), n = L.length; if (!n) return; x.status(L, '중급강화', n + 1); x.status(x.B.slice(0, n), '훈련', x.B.length); },
  M02309: x => { const c = HC(x.me)[0]; if (!c) return; const n = x.nlen(x.card(c)); toss(x, x.me, c); const e = FC(x.foe).find(o => x.nlen(x.card(o.card)) === n); if (!e) return; const lv = e.lv; if (moveLast(x, e, x.me.i, true)) nextSoul(x.foe, lv); },
  M02313: x => { const a = x.A[0]; if (!a || x.d(a).at !== '암흑') return; x.phys(x.B.slice(0, x.st(a, 'dp')), Math.abs(x.st(a, 'ap') - x.st(a, 'hp'))); },
  M02314: x => { const F = FC(x.me).filter(o => x.card(o.card).n !== '아울사이트'), last = FC(x.me).filter(o => o.card !== x.src && x.card(o.card).n !== '아울사이트').at(-1);
    const L = F.filter(o => o !== last); x.kill(L); const n = L.filter(o => !x.live(o)).length; if (n) x.kill(FC(x.foe).slice(0, n)); },
  M02315: x => { if (!x.A.length) return; x.status(x.A.slice(-1), '데스', 1); const e = maxBy(U(x, x.foe), u => u.lv); if (e) x.equip(e, nid(x, '저주과', 'I')); },
  M02317: x => { const c = HC(x.me)[0]; if (!c) return; toss(x, x.me, c); const n = x.me.back.filter(L => x.card(L).at === '불').length, t = FC(x.foe).find(o => o.lv === n); if (t) x.kill([t]); },
  M02321: x => { const n = sum(x.magics(x.foe), m => x.nlen(x.card(m.card))); if (n) nextSoul(x.me, n); },
  M02322: x => { const k = x.A.length, L = x.B.filter(u => x.up(u) === k); x.kill(L); const n = L.filter(u => !x.live(u)).length, a = U(x)[0]; if (a && n) a.upd = (a.upd || 0) + n; },
  M02324: x => { const L = HC(x.me); for (const c of L) toss(x, x.me, c); const it = nid(x, '녹수정', 'I'), T = x.A.slice(0, L.length); for (const u of T) x.equip(u, it); x.me.lp += T.length; },
  M02325: x => { const n = HC(x.me).length + (hasUnit(x, '레아이이르') ? 2 : 0); x.dmg(x.B.slice(0, x.A.length + 1), n, ['dp', 'hp']); },
  M02326: x => { const L = [...x.A.slice(0, HC(x.foe).length), ...x.B.slice(0, HC(x.me).length)]; x.add(L, { ap: u => -x.len(u) }); x.grant(L, '혼란공격'); },
  M02328: x => { const m = x.magics(x.foe)[0]; if (!m) return; const n = x.nlen(x.card(m.card)); x.kill([m]); if (!x.live(m)) x.add(x.B.slice(0, 1), all3(-n)); },
  M02329: x => { const a = x.A[0], e = x.B[0]; if (!a || !e || !x.eq(a, '야수') || a.lv <= e.lv) return; const n = half(x.len(e)); x.kill([e]); if (!x.live(e)) x.add([a], { ap: n, hp: n }); },
  M02330: x => { const L = aff(x, '헬시리온'); if (L.length < 2) return; stun(x, L.slice(0, 2)); const prod = l => { const p = x.card(l).prod; return p ? p.t : 0; };
    const t = maxBy(x.foe.back.filter(l => prod(l) > 0), prod); if (!t) return; const n = half(x.nlen(x.card(t))); x.dropLands(x.foe, l => l === t, 1); nextSoul(x.me, n); nextSoul(x.foe, n); },
  M02333: x => { const m = x.magics(x.foe)[0], a = x.A[0]; if (!m || !a) return; const n = x.len(a); if (x.nlen(x.card(m.card)) % 2 === n % 2) x.add([a], { hp: n }); else x.add([a], { ap: -n }); },
  M02337: x => { const keep = x.A.find(u => x.d(u).n === '붉은악몽'), L = x.A.filter(u => x.d(u).n !== '붉은악몽'); x.kill(L); const n = L.filter(u => !x.live(u)).length; if (!n) return;
    const T = U(x, x.foe).slice(0, n + 1); if (keep) x.add(T, { ap: -3 * n, hp: -3 * n }); else x.hp(T, 3 * n); },
  M02340: x => { const plus = hasUnit(x, '검은바다의용') ? x.handEmpty(x.foe) : 0; x.phys1(x.B.slice(0, attr(x, '물').length + 1), u => x.st(u, 'ap') + plus); },
  M02341: x => { const n = x.burn(x.me, (d, c) => d.t === 'M' && c !== x.src, 12); if (n) x.pool(x.B, n, ['dp', 'hp']); },
  M02342: x => { const L = x.foe.back.at(-1); if (!L) return; const p = x.card(L).prod, n = p ? p.t : 0; x.dropLands(x.foe, l => l === L, 1); x.foe.lp += n * 2; },
  M02346: x => { const eq = k => { const a = Object.values(k.a || {}).reduce((n, v) => n + v, 0); return a === k.t - a; }, mr = hasUnit(x, '무뢰군사'); let n = 0;
    for (const P of mr ? [x.foe] : [x.me, x.foe]) { for (const o of FC(P)) if (o.card !== x.src && eq(costOf(x, o.card))) { if (o.kind === 'U') x.vanish([o]); else x.kill([o]); if (!x.live(o)) n++; }
      for (const c of HC(P)) if (eq(costOf(x, c))) { toss(x, P, c); n++; } }
    if (mr && n) nextSoul(x.me, 2 * n); },
  M02354: x => { const n = x.A.filter(u => hasSk(x, u, '야수조련', '야수제압', '야수숙련')).length; for (const u of x.B.slice(0, n)) moveNext(x, u, x.me.i, true); },
  M02360: x => { const L = x.A.filter(u => hasSk(x, u, '석화공격')); x.kill(L); const n = L.filter(u => !x.live(u)).length; if (n) x.kill(FC(x.foe).slice(0, n)); },
  M02361: x => { const n = x.handEmpty(x.me) + x.handEmpty(x.foe) - Math.max(0, 7 - x.srcLv()); x.dmg(x.B.slice(0, attr(x, '물').length + 1), n, ['dp', 'hp']); },
  M02363: x => { const k = x.A.filter(u => hasSk(x, u, '주문봉쇄', '주문제압', '주문압도', '마법숙련')).length; if (!k) return; const t = x.A.length + 1;
    for (const u of x.B.slice(0, k + 1)) { const cold = x.has(u, '중급빙결') || x.has(u, '상급빙결'); x.status([u], '마법화', t); if (!x.live(u)) continue; if (cold) x.add([u], { ap: -2, hp: -2 }); else x.status([u], '하급빙결', t); } },
  M02367: x => { const m = x.magics(x.foe)[0]; if (!m) return; const n = FC(x.me).filter(o => x.card(o.card).at === '금속' && x.card(o.card).n !== '성문열기').length + x.empty(x.foe); if (x.nlen(x.card(m.card)) > n) return;
    const c = m.card, d = x.card(c), k = costOf(x, c); setCost(c, m.lv + 2, { ...k.a, [d.at]: (k.a?.[d.at] || 0) + 2 }, k.t + 2); x.foe.field[m.slot] = null; x.foe.deck.splice(Math.floor(x.S.rng.next() * (x.foe.deck.length + 1)), 0, c); },
  M02377: x => {},
  M02379: x => { const a = x.A[0]; if (!a || x.d(a).at !== '불') return; const n = x.up(a), busy = a.acted || x.stun(a); x.add(x.B.slice(0, busy ? 2 : 1), all3(-n)); x.toBack([a]); a.acted = false; if (a.st) a.st = a.st.filter(s => s.name !== '행동불능'); },
  M02382: x => { const a = maxBy(x.A, u => u.lv); if (!a) return; x.status([a], '하급빙결', 3); x.status([...new Set([x.B[0], x.B.at(-1)].filter(Boolean))], '상급빙결', 2); },
  M02383: x => { const c = HC(x.me).find(c => x.card(c).t === 'U' && x.card(c).at === '물' && (x.card(c).eq || []).includes('야수')); if (!c) return; const lv = lvOf(x, c); x.me.hand[x.me.hand.indexOf(c)] = null; nextSoul(x.me, lv, '물'); x.foe.lp += 1; },
  M02386: x => { const L = race(x, '독'), n = Math.floor(L.length / 2); if (!n) return; stun(x, x.B.slice(0, n)); x.status([L[0]], '중급강화', 2); },
  M02387: x => { const T = x.B.slice(0, 2); if (!T.length) return; const L = x.A.filter(u => hasSk(x, u, '솔생성')), s = sum(T, u => x.st(u, 'dp'));
    if (s < L.length) { x.kill(T); grantPerm(x, L, '일반공격'); } else if (s === L.length) stun(x, T); },
});
delete P_.M02377;
Object.assign(P_, {
  M02390: x => { const n = HC(x.me).filter(c => SPGEM.has(x.card(c).n)).length; if (!n) return; if (x.A.length) nextSoul(x.me, n * x.A.length, '금속'); x.me.lp += 1; },
  M02393: x => { const a = x.A[0]; if (!a) return; const v = a.coin?.ap?.per || 0, t = FC(x.foe).find(o => o.lv <= v); if (t) x.kill([t]); a.coin = {}; delete a.coinEff; },
  M02394: x => { if (x.A.length < 2) return; stun(x, x.A.slice(0, 2)); const e = x.B.at(-1); if (!e || !x.handEmpty(x.me)) return; const lv = e.lv, at = x.d(e).at;
    x.foe.field[e.slot] = null; if (e.item) x.foe.grave.push(e.item); x.addHand(x.me, e.card); if (lv > 0) { nextSoul(x.me, lv, at); nextSoul(x.foe, lv); } },
  M02395: x => { if (!x.A.length || !x.A.every(u => hasSk(x, u, '무기봉쇄', '무기제압', '장비숙련'))) return; x.toHand([x.A[0]]); stun(x, x.B.slice(0, 2)); },
  M02398: x => { const L = aff(x, '루나틱'); if (!L.length) return; x.dmg(x.B.slice(0, L.length + 1), x.A.length * 2, ['dp', 'hp']); if (unitDefs(x).every(d => d.aff === '루나틱')) stN(x, U(x), 2, '광폭화', 2); },
  M02401: x => { const D = unitDefs(x); if (!x.A.length || !D.every(d => d.aff === '길단') || D.length < 2) return; x.pool(x.B, Math.min(25, x.len(x.A[0]) * x.coins(x.A.at(-1)))); },
  M02405: x => { const n = x.B.length, k = x.empty(x.me), T = x.B.slice(0, k); if (n % 2 === 0) { x.kill(T); if (n) x.dropLands(x.me, () => true, n); } else { x.add(T, { ap: -1 }); x.symbol(T.filter(x.live), 'ap=▼'); } },
  M02406: x => { let s = 0; for (const u of x.A) { const v = hasSk(x, u, '강한흡혈') ? 3 : hasSk(x, u, '흡혈확산') ? 2 : hasSk(x, u, '흡혈공격') ? 1 : 0; if (v) { x.add([u], { ap: v, hp: v }); s += 2 * v; } } if (s) x.pool(x.B, s, ['dp', 'hp']); },
  M02410: x => { const a = x.A[0]; if (!a || x.d(a).at !== '불' || !x.eq(a, '야수')) return; a.kills = (a.kills || 0) + 1; x.status([a], '광폭화', 2); x.status([a], '데스', 2); },
  M02414: x => { const [a, b] = x.A; if (!a || !b || x.d(a).at !== '숲' || x.d(b).at !== '숲') return; x.status([a, b], '상급생명회복', 3);
    if (x.me.hand[0] || x.ncsCast() || !x.back(x.me, '로페츤의숲') || !x.src) return; x.dropLands(x.me, L => x.card(L).n === '로페츤의숲', 1); x.setHand(x.me, 0, x.cardAt(x.src.id, x.srcLv() + 1)); },
  M02416: x => { const L = attr(x, '숲').slice(0, 2); x.add(L, { ap: x.back(x.me, '요정의숲'), hp: x.back(x.me, '요정의도시') }); },
  M02422: x => { if (x.A.length !== 2 || !x.A.every(u => x.d(u).at === '대지' && x.eq(u, '장비'))) return; const n = sum(x.A, u => u.lv), e = x.B.find(u => u.lv < n); if (e) insertAt(x, e, x.me.i, x.A[0].slot + 1); },
  M02423: x => { const v = x.handEmpty(x.me), e = x.B.find(u => x.colored(u) === v); if (!e) return; const n = x.len(e); x.vanish([e]); x.add(x.A.slice(0, 1), { ap: n }); x.add(U(x, x.foe).slice(-1), { ap: n, hp: n }); },
  M02425: x => { const a = maxBy(x.A, u => u.lv); if (!a) return; const n = (x.d(a).cost?.a?.빛 || 0) * 3; x.vanish([a]); if (!x.live(a) && n) nextSoul(x.me, n); },
  M02428: x => { const s = x.B.filter(u => x.skill(u) !== '일반공격'); const n = x.burn(x.me, (d, c) => c !== x.src, s.length); x.status(s.slice(0, n), '망각', 2); },
  M02433: x => { if (x.B.length < 2) return; const a = x.B[0], b = x.B.at(-1), p = x.st(a, 'dp'), q = x.st(b, 'dp'); if (p !== q) stun(x, [p < q ? a : b]); else { x.add(x.A.slice(0, 1), { dp: x.B.length }); x.add([a], { ap: -x.B.length }); } },
  M02435: x => { if (!unitDefs(x).every(d => d.at === '숲')) return; const L = x.A.filter(u => u.lv <= 3), lv = HC(x.me).length, v = x.handEmpty(x.me); for (const u of L) setLv(u, lv); x.add(L, { ap: v }); },
  M02450: x => { const a = x.A[0]; if (!a || x.d(a).at !== '불' || a.lv < 3 || !x.handEmpty(x.me)) return; const v = x.raw(a, 'ap') + x.raw(a, 'dp'), c = a.card; x.toHand([a]); handSet(c, { ap: 0, dp: 0 }); if (v) x.pool(x.B.slice(0, x.handEmpty(x.foe) + 1), v, ['dp', 'hp']); },
  M02451: x => { const w = x.A.find(u => x.d(u).n === '이블워리어' && x.d(u).rk), n = x.me.back.filter(L => x.card(L).at === '불').length + (w ? x.st(w, 'ap') : 0); if (n) x.pool(x.B, n); },
  M02453: x => { const k = half(x.turn % 10), extra = x.A.some(u => hasSk(x, u, '주문봉쇄', '주문제압', '주문압도', '마법숙련')), t = Math.floor(x.turn / 10) % 10 + 1 + (extra ? 1 : 0), L = x.B.slice(0, k); x.status(L, '중급빙결', t); if (extra) x.status(L.filter(x.live), '마법화', t); },
  M02454: x => { const k = half(HC(x.me).filter(c => x.card(c).at === '물').length), w = x.A.find(u => x.d(u).n === '아이스엑서'), v = (x.src ? ys(x, x.src) : 0) + (w ? x.st(w, 'dp') : 0); if (v) x.add(x.B.slice(0, k), all3(-v)); },
  M02456: x => { const a = attr(x, '숲')[0]; if (!a) return; stun(x, [a]); const c = a.coin || {}, v = (c.ap?.n || 0) * (c.hp?.n || 0); if (v) x.pool(x.B, v);
    if (x.d(a).race === '플랜트') { a.coin = Object.fromEntries(Object.entries(c).filter(([, o]) => o && o.op !== '-')); x.status([a], '하급행운', 3); } else { const b = { ...c }; delete b.ap; delete b.hp; a.coin = b; } delete a.coinEff; },
  M02457: x => { const w = x.A.find(u => x.d(u).n === '인탱글러'), th = x.srcLv() + (w ? x.st(w, 'hp') : 0), k = HC(x.me).filter(c => x.card(c).at === '숲').length, v = x.handEmpty(x.me) + 1; x.add(x.B.filter(u => x.st(u, 'hp') < th).slice(0, k), { ap: -v, dp: -v }); },
  M02461: x => { const L = aff(x, '칭고르'), n = new Set(L.map(u => x.d(u).race)).size; x.add(L, { ap: n, hp: n }); const h = HC(x.me).length; for (const u of L) if ((u.acted || x.stun(u)) && u.lv <= h) wake(u); },
  M02462: x => { if (!x.A.length || !x.A.every(u => x.d(u).at === '대지')) return; const a = x.A[0], k = costOf(x, a.card), lv = a.lv + 1; setCost(a.card, lv, { ...k.a, 대지: (k.a?.대지 || 0) + 1 }, k.t + 1); setLv(a, lv, true);
    const top = maxBy(U(x), u => u.lv), v = Math.abs(x.len(top) - top.lv); x.add(x.B.filter(u => u.lv <= top.lv).slice(0, 2), { ap: -v, dp: -v }); },
  M02467: x => { for (const a of U(x)) { const b = x.facing(a); if (!b || (!a.item && !b.item)) continue; const ia = a.item, ib = b.item; x.takeOff(a); x.takeOff(b); if (ib) x.equip(a, ib.id); if (ia) x.equip(b, ia.id); } },
  M02470: x => { if (hasUnit(x, '티니아')) ['하급빙결', '중급빙결', '상급빙결'].forEach((s, i) => { const u = x.B[i]; if (u) x.status([u], s, 1); }); else x.status(x.B.slice(0, 2), '하급빙결', cnt(x, '러프블리자드') + 1); },
  M02472: x => { const w = x.A.find(u => x.d(u).n === '아크위자드'); if (w) { const t = x.B.find(u => u.lv <= w.lv); if (t) x.kill([t]); } else x.pool(x.B, cnt(x, '마법사와요정') + 2, ['hp']); },
  M02473: x => { if (hasUnit(x, '레스베르크')) x.pool(x.B, sum(x.A, u => u.lv)); else { const n = cnt(x, '거인의협곡') + 1; x.add(x.B.slice(0, 2), { ap: -n, dp: -n }); } },
  M02474: x => { if (hasUnit(x, '골드드래곤')) x.pool([...x.B].reverse(), unitDefs(x).filter(d => d.at === '빛').length + 2, ['dp', 'hp']); else { const n = cnt(x, '벼락의숨결') + 1; x.add(attr(x, '빛').slice(0, 3), { ap: n, hp: n }); } },
  M02475: x => { const a = x.A.find(u => !u.acted && !x.stun(u)), e = minBy(x.B, u => u.lv); if (!a || !e) return; const n = half(e.lv); if (x.me.grave.filter(c => c !== x.src).length < n) return;
    x.kill([a]); if (x.live(a)) return; x.burn(x.me, (d, c) => c !== x.src, n); moveNext(x, e); },
  M02477: x => { const a = x.A.find(u => u.item); if (!a) return; const lv = x.ilv(a); stun(x, [a]); x.breakItem(a); if (lv) x.phys([...U(x), ...U(x, x.foe)].filter(u => u !== a), lv); },
  M02481: x => { const L = attr(x, '물').filter(u => !u.acted && !x.stun(u)).slice(0, 2), k = Math.floor(L.length / 2); if (!L.length || HC(x.me).length < k) return; stun(x, L); const it = nid(x, '시서펜트갈기', 'I'); for (const u of L) x.equip(u, it); for (const c of HC(x.me).slice(0, k)) toss(x, x.me, c); },
  M02484: x => { const n = attr(x, '숲').length + 1, t = x.empty(x.me) + 1; for (const u of x.B.slice(0, n)) poison(x, u, u.lv >= 7 ? 2 : u.lv >= 4 ? 1 : 0, t); },
  M02488: x => { const c = HC(x.me).find(c => x.card(c).t === 'U' && (x.card(c).eq || []).includes('장비')); if (!c) return; const b = x.base(x.card(c)), v = half(b.ap + b.dp); handSet(c, { ap: 0, dp: 0 }); if (v) x.add(attr(x, '금속'), { ap: v, dp: v }); },
  M02490: x => { const t = maxBy(FC(x.foe), o => o.lv); if (t) { if (t.kind === 'U') stun(x, [t]); else t.acted = true; } x.status(x.A.slice(0, 1), '상급강화', 2); },
  M02492: x => { const n = x.srcLv() - HC(x.foe).length; if (n > 0) x.hp(x.B, n); },
  M02493: x => { const t = maxBy(FC(x.foe), o => o.lv); if (!t || !x.handEmpty(x.foe)) return; const lv = t.lv; x.foe.field[t.slot] = null; if (t.item) x.foe.grave.push(t.item); x.addHand(x.foe, t.card); if (lv > 0) x.phys(x.A, lv); },
  M02494: x => { const a = x.A[0]; if (!a) return; const lv = a.lv; x.kill([a]); if (x.live(a)) return; let k = x.handEmpty(x.me) - 1;
    for (const c of x.me.grave.filter(c => c !== x.src && x.card(c).at === '빛' && lvOf(x, c) < lv)) { if (k <= 0 || !x.handEmpty(x.me)) break; x.me.grave.splice(x.me.grave.indexOf(c), 1); x.addHand(x.me, c); k--; } },
  M02498: x => { const i = x.me.hand.findIndex(Boolean), j = x.foe.hand.findIndex(Boolean); if (i < 0 || j < 0) return; const a = ncs0(x, x.me.hand[i]), b = ncs0(x, x.foe.hand[j]), n = Math.abs(lvOf(x, a) - lvOf(x, b));
    x.setHand(x.me, i, b); x.setHand(x.foe, j, a); if (n) x.dmg(x.B, n, n <= 4 ? ['dp', 'hp'] : ['ap', 'dp', 'hp']); },
  M02501: x => { const G = ['토파즈', '사파이어', '에메랄드', '루비', '다이아몬드', '탄자나이트'], name = G[Math.floor(x.S.rng.next() * G.length)], id = nid(x, name, 'I'), L = x.B.filter(u => !u.item);
    const n = x.nlen(x.S.cards[id]) - 1 + (x.onlyField(d => d.race === '드워프') ? 2 : 0); for (const u of L) x.equip(u, id); x.dmg(L, n, ['dp', 'hp']); },
  M02502: x => { const c = HC(x.me).find(c => x.card(c).t === 'U'); if (!c) return; const n = lvOf(x, c); toss(x, x.me, c); x.pool(x.B, n, ['dp', 'hp']); },
  M02506: x => { if (!x.A.length || !x.A.every(u => x.d(u).at === '불' && x.eq(u, '장비'))) return; const a = x.A[0]; stun(x, [a]); const v = x.st(a, 'ap'), [p, q, r] = x.B;
    if (p) x.dmg([p], v); if (q) x.dmg([q], v, ['dp', 'hp']); if (r) x.dmg([r], v, ['hp']); },
  M02507: x => { const L = race(x, '고블린'); if (L.length < 2) return; const a = L[0], o = L.slice(1); x.add([a], { hp: x.len(a) }); x.status([a], '중급행운', 2); stun(x, [a]); x.status(o, '훈련', 2); x.status(o, '데스', 2); },
  M02510: x => { const a = x.A[0]; if (!a || x.d(a).at !== '물') return; const n = x.B.length + 1, L = x.B.filter(u => x.kind(u) !== x.kind(a)); x.symbol(L, 'ap=▼'); x.grant(L, '관통공격'); x.add([a], { dp: n }); },
});
const turnDigit = x => x.turn % 10, turnTens = x => Math.floor(x.turn / 10) % 10;
const hasSym = u => S3.some(k => symNow(u, k));
const kinds = (x, L) => new Set(L.map(u => x.d(u).race)).size;
const BOTS = ['알파', '베타', '감마', '델타', '오메가'];
Object.assign(P_, {
  M02518: x => { const n = attr(x, '대지').length, e = x.foe.field[n - 1]; if (x.A.length && x.A.every(u => x.d(u).race === '자이언트')) { const g = x.foe.field[x.A.length - 1]; if (g?.kind === 'U') x.phys(x.B, g.lv); return; } if (e?.kind === 'U') x.add(x.B, { hp: -half(e.lv) }); },
  M02522: x => { const L = x.A.slice(0, 2); if (L.length < 2 || !L.every(u => x.d(u).at === '빛')) return; const c = HC(x.me).find(c => x.card(c).t === 'M');   // 원작: 마법의 속성은 안 봄
    if (!c) return; const v = lvOf(x, c); if (v) x.add(L, { ap: v, dp: v }); },
  M02525: x => { const a = x.A[0]; if (!a || x.d(a).at !== '불') return; const n = Math.min(5, x.burn(x.me, (d, c) => d.t === 'M' && c !== x.src, 999)); if (n) x.addT([a], { ap: n, hp: n }, 'permanent'); },
  M02528: x => { const two = x.A.length && unitDefs(x).every(d => d.race === '크리처'); const T = x.B.slice(0, two ? 2 : turnTens(x) + 1); for (const u of T) x.dmg([u], x.st(u, 'ap'), ['dp', 'hp']); x.add(U(x).slice(0, 1), { ap: turnDigit(x) }); },
  M02529: x => { const plus = turnTens(x) + (hasUnit(x, '샌드웜') ? 2 : 0); x.dmg(x.B, u => x.up(u) + plus, ['dp', 'hp']); },
  M02535: x => { const n = x.A.length, e = x.B.find(hasSym); if (!e || !n) return; x.set([e], { ap: x.part(e, 'ap', n, Math.floor), hp: Math.floor(x.st(e, 'hp') / n) }); },
  M02537: x => { if (!x.A.length || !x.A.every(u => x.d(u).at === '물')) return; const F = ['하급빙결', '중급빙결', '상급빙결'];
    for (const [u, dp] of [...x.A, ...x.B].map(u => [u, x.st(u, 'dp')])) { const had = F.reduce((m, s, i) => x.has(u, s) ? i : m, -1);
      if (had === 2) { u.st.find(s => s.name === F[2]).left += 2; continue; } const k = had >= 0 ? had + 1 : dp >= 3 ? 2 : dp === 2 ? 1 : 0; if (had >= 0) u.st = u.st.filter(s => !F.includes(s.name)); x.status([u], F[k], 2); } },
  M02541: x => { const e = x.B[0]; if (!e) return; e.mods.push({ s: 'sym:ap', sym: '▲', v: x.st(e, 'ap'), until: 'perm' }); const v = x.st(e, 'ap'); if (v) x.pool([...x.B].reverse(), v, ['dp', 'hp']); },
  M02542: x => { const L = x.me.back[0], a = x.A[0]; if (!L) return; const p = x.card(L).prod?.a?.숲 || 0; x.dropLands(x.me, l => l === L, 1); const n = p * (a ? x.d(a).cost?.a?.숲 || 0 : 0); if (n) x.pool(x.B.slice(0, 2), n, ['dp', 'hp']); },
  M02543: x => { const L = x.A.filter(u => [...BOTS, '기가스XG'].includes(x.d(u).n)); if (!L.length) return; x.pool(x.B, sum(L, u => x.d(u).n === '기가스XG' ? 4 : x.len(u)), ['dp', 'hp']);
    const c = [...x.me.grave].reverse().find(c => c !== x.src && BOTS.includes(x.card(c).n)); if (c && x.handEmpty(x.me)) { x.me.grave.splice(x.me.grave.indexOf(c), 1); x.addHand(x.me, c); } },
  M02545: x => { if (!x.A.length || x.A.filter(u => x.eq(u, '장비')).length !== x.A.filter(u => x.eq(u, '야수')).length) return; const n = half(FC(x.me).length + x.selfOut()); x.add(x.A, { ap: n, hp: n }); x.grant(x.A, '일격필살'); },
  M02546: x => { if (!x.A.length || x.B.length < 2 || !unitDefs(x).every(d => d.race === '놀')) return; const e = x.B[0]; if (e.item) return; x.equip(e, nid(x, '모래단검', 'I')); x.phys(x.B.slice(-1), x.st(e, 'ap')); },
  M02547: x => { const e = x.B.find(u => symNow(u, 'hp')); if (e) moveNext(x, e); },
  M02548: x => { if (!x.A.length || !x.A.every(u => x.d(u).at === '대지' && x.eq(u, '장비'))) return; const n = FC(x.me).length + x.selfOut(); x.add(x.A, { ap: n }); for (const u of x.A) u.mods.push({ s: 'rate', d: n * 0.05, until: 'turn' }); },
  M02549: x => {
    if (x.magics(x.me).some(m => m.card !== x.src && m.card.id !== x.src?.id)) return;
    const nm = c => c.nameOv || x.card(c).n, n = [...HC(x.me), ...x.me.field.filter(Boolean).map(o => o.card)].filter(c => nm(c) === '이서리얼샷').length;
    if (n) x.dmg(x.B, n, ['dp', 'hp']);   /* 원작은 적 유닛 전체 */
    let k = x.foe.field.filter(u => u?.kind === 'U' && x.live(u)).length;   // 살아남은 적 유닛 수만큼 핸드 카드의 이름만 바꿈(카드는 그대로)
    for (const h of x.me.hand) if (h && k > 0) { h.nameOv = '이서리얼샷'; k--; } },
  M02555: x => { if (!x.pureSoul('불') || !x.B.length) return; const e = x.B.at(-1), v = x.st(e, 'hp') - 1; x.set([e], { hp: 1 }); if (v > 0) x.pool(U(x, x.foe).filter(u => u !== e), v, ['hp']); },
  M02556: x => { if (!x.A.length || !unitDefs(x).every(d => d.race === '뮤턴트')) return; x.pool(x.B, HC(x.me).length % 2 === HC(x.foe).length % 2 ? 6 : 8, ['hp']); },
  M02562: x => { if (!x.A.length || !x.A.every(u => x.d(u).race === '엘프')) return; x.status([...x.A, ...x.B.slice(0, 1)], '엘븐송', 2); },
  M02569: x => { const a = aff(x, '헬시리온')[0]; if (!a) return; const k = x.neutral(a), lv = a.lv; stun(x, [a]); const e = x.B.find(u => u.lv >= lv); if (e && k) x.phys(x.B.slice(0, k), x.st(e, 'ap')); },
  M02570: x => { const D = unitDefs(x), v = D.filter(d => d.race === '아바타').length + D.filter(d => d.at === '빛').length, T = x.B.slice(0, 3); if (!v) return; x.hp(T, v); x.add(T.filter(x.live), { ap: -half(v) }); },
  M02575: x => { const a = race(x, '리자드').find(u => u.item); if (!a) return; const v = x.st(a, 'ap'); if (v) x.pool(x.B.slice(0, 3), v, v <= 8 ? ['hp'] : ['dp', 'hp']); if (a.item && x.handEmpty(x.me)) { const it = x.takeOff(a); x.addHand(x.me, it); } },
  M02578: x => { const n = unitDefs(x).filter(d => d.aff === '샌드').length; if (n) x.pool(x.B, n, ['hp']); const k = half(aff(x, '샌드', U(x)).length); if (k) x.status(U(x, x.foe).slice(-k), '중급블라인드', 2); },
  M02587: x => { const a = race(x, '터틀')[0]; if (!a || !x.handEmpty(x.foe)) return; const len = x.len(a); x.me.field[a.slot] = null; if (a.item) x.me.grave.push(a.item); x.addHand(x.foe, ncs0(x, a.card));
    const T = x.B.filter(u => x.len(u) === len); x.set(T, { ap: 1, hp: 1 }); x.grant(T, '일반공격'); },
  M02588: x => { const all = [...x.A, ...x.B], old = x.B.filter(u => x.has(u, '질식')), none = all.filter(u => !u.st?.length); x.status(none, '질식', 3); x.add(old.filter(x.live), all3(-2)); },
  M02591: x => { const e = x.B[0]; if (!e) return; const c = x.coins(e); if (c <= 3) { if (c) x.add(x.B, { dp: -c }); } else x.hp([e], c); },
  M02604: x => { const c = x.foe.grave.at(-1); if (!c || x.card(c).t !== 'U') return; const v = x.base(x.card(c)).ap; if (v > 0) x.pool(x.B, v, ['dp', 'hp']); const i = x.foe.grave.indexOf(c); if (i >= 0) { x.foe.grave.splice(i, 1); x.me.grave.push(c); } },
  M02605: x => { if (x.A.length && x.A.length >= x.B.length) x.kill([x.A[0]]); x.hp(x.B, 3); },
  M02606: x => { const n = aff(x, '루나틱').length, c = HC(x.foe).find(c => ['M', 'U'].includes(x.card(c).t) && lvOf(x, c) <= n); if (!c) return; const unit = x.card(c).t === 'U'; if (unit) c.affOv = '루나틱';
    const u = put(x, c, 'next'); if (u) x.foe.hand[x.foe.hand.indexOf(c)] = null; },
  M02607: x => { const n = x.me.grave.filter(c => c !== x.src && ['청홍의불꽃', '괴력발산'].includes(x.card(c).n)).length; if (n) x.dmg(x.B.slice(0, 2), n, ['dp', 'hp']); },
  M02608: x => { const c = HC(x.foe)[0]; if (!c) return; const v = x.nlen(x.card(c)); toss(x, x.foe, c); x.add(x.B, { ap: -v }); },
  M02616: x => { const n = kinds(x, aff(x, '칭고르')); if (n) x.add(x.B.slice(0, 2), all3(-n)); },
  M02620: x => { const a = attr(x, '빛')[0]; if (!a) return; const lv = a.lv; x.kill([a]); if (x.live(a)) return; const e = x.B.find(u => u.lv > lv); if (e) x.kill([e]); },
  M02623: x => { const a = attr(x, '암흑')[0]; if (!a) return; const T = x.B.filter(u => u.lv === a.lv); if (T.length) { x.set(T, { ap: 1, dp: 0, hp: 1 }); return; }
    const e = x.B.at(-1); if (!e || !x.A.every(u => x.d(u).aff === '그레미어')) return; for (const k of ['base', 'sym', 'coin', 'dmg']) { const t = a[k]; a[k] = e[k]; e[k] = t; } delete a.coinEff; delete e.coinEff; },
  M02627: x => { const p = HC(x.me).length, q = HC(x.foe).length; if (p !== q) { if (p + q) x.pool(x.B, p + q, ['dp', 'hp']); return; }
    const c = x.me.grave.find(c => x.card(c).t === 'I'); if (c && x.handEmpty(x.me)) { x.me.grave.splice(x.me.grave.indexOf(c), 1); x.addHand(x.me, c); } },
  M02629: x => { const [a, b] = x.B, p = attr(x, '빛').length, q = HC(x.me).filter(c => x.card(c).at === '빛').length; if (a && p) x.hp([a], p); if (b && q) x.hp([b], q); },
  M02633: x => { const n = HC(x.me).length; if (n) x.add(x.B.slice(0, n), all3(-2)); },
  M02644: x => { if (x.A.length && x.A.every(u => x.d(u).aff === '위치') && x.handEmpty(x.me)) { const a = x.A[0], e = x.B.find(u => x.kind(u) !== x.kind(a));
      if (e) { x.foe.field[e.slot] = null; if (e.item) x.foe.grave.push(e.item); e.card.affOv = '위치'; x.addHand(x.me, ncsCard(x, e.card)); } }
    const seen = new Set(); if (x.pureSoul('암흑')) for (const c of HC(x.me)) if (['어둠의마법', '마녀의총애'].includes(x.card(c).n) && !seen.has(x.card(c).n)) { seen.add(x.card(c).n); const lv = lvOf(x, c), k = c.costOv || x.card(c).cost || { a: {}, t: 0 }, col = Object.values(k.a || {}).filter(v => v > 0), n = Math.min(Math.max(0, lv - 2), col.length + (k.t > col.reduce((p, q) => p + q, 0) ? 1 : 0)); if (n > 0) relv(x, c, lv - n); } },   // 레벨 2까지, 소울 종류마다 1씩, 이름마다 첫 장만(원작)
  M02647: x => { const n = k => cnt(x, k) + U(x).filter(u => x.d(u).n === k).length + x.magics(x.me).filter(m => m.card !== x.src && x.card(m.card).n === k).length;
    const t = n('트리플볼케노'), a = n('청홍의불꽃') + t + 1, h = n('괴력발산') + t + 1; x.add(race(x, '뮤턴트'), { ap: a, hp: h });
    for (const k of ['청홍의불꽃', '괴력발산']) { const c = HC(x.me).find(c => x.card(c).n === k); if (c) c.tmOv = '공방'; } },
  M02648: x => { const n = race(x, '리자드').length; if (n) x.add(x.B.slice(0, n + 1), { ap: -n, hp: -n }); const C = {}; for (const d of unitDefs(x)) C[d.aff] = (C[d.aff] || 0) + 1;
    delete C.없음; const top = Math.max(0, ...Object.values(C)); if (C.아스크긴 === top && top && Object.values(C).filter(v => v === top).length === 1)   /* 동수면 안 됨(원작) */ equipNew(x, x.A[0], '고래뼈'); },
  M02651: x => { for (const u of x.B.slice(0, attr(x, '숲').length + 1)) poison(x, u, 0, 3, 2, true); },
  M02652: x => { const k = kinds(x, aff(x, '칭고르')); if (k) x.set(x.B, { ap: u => x.part(u, 'ap', k, Math.floor), hp: u => Math.floor(x.st(u, 'hp') / k) }); const c = HC(x.me).find(c => x.card(c).t === 'M' && x.card(c).aff === '칭고르'); if (c) c.tmOv = '공방'; },
  M02654: x => { if (!x.A.length || !x.A.every(u => x.d(u).race === '놀')) return; const L = x.B.filter(u => u.st?.length); for (const u of L) stripSt(u); x.status(x.A, L.length === 0 ? '하급강화' : L.length <= 2 ? '중급강화' : '상급강화', 2); },
  M02656: x => { const n = cnt(x, '유니콘의축복') + 1; x.add(x.B.slice(0, n), { ap: -n, hp: -n }); if (x.A.length && x.A.every(u => x.d(u).race === '유니콘')) x.add(x.A, { ap: half(n), hp: half(n) }); },
  M02657: x => { const E = race(x, '엔젤'); if (!E.length) return; const L = E.filter(u => !u.item); x.add(L, { hp: u => x.colored(u), ap: u => x.neutral(u) }); const T = x.B.slice(0, E.length); x.add(T, { hp: u => -x.colored(u), ap: u => -x.neutral(u) }); x.grant(T.filter(x.live), '일반공격'); },
  M02660: x => { const a = x.A[0]; if (!a) return; const hero = x.d(a).n === '하북의영웅'; if (!hero && x.d(a).aff !== '위나라') return; const T = x.B.filter(u => x.skill(u) !== '일반공격').slice(0, 2); x.add(T, { ap: -4 }); if (hero) x.grant(T.filter(x.live), '솔감소'); },
  M02662: x => { const all = x.A.length && x.A.every(u => x.d(u).aff === '위나라'); for (const u of x.B.filter(u => u.st?.length)) { const k = u.kills || 0; stripSt(u); x.status([u], k % 2 ? '업화' : all && !k ? '중급중독' : '하급중독', 1); } },
  M02663: x => { const a = x.A[0]; if (!a) return; if (x.d(a).n === '위의명장') { x.add(x.A, all3(2)); x.grant(x.A, '돌진공격'); } else if (x.d(a).aff === '위나라') x.add(x.A, { ap: 2, hp: 2 }); },
  M02664: x => { if (x.burn(x.me, d => d.t === 'I' && d.at === '불', 1)) x.phys(x.B.slice(0, 2), 4); },
  M02666: x => { if (!x.A.length) return; x.add(x.B.slice(0, x.A.length + 1), { hp: -3 }); if (hasUnit(x, '오의명장')) x.add(U(x, x.foe).slice(0, 2), { ap: -2 }); else x.add(x.A, { ap: -2 }); },
  M02668: x => { if (!x.A.length || !x.A.every(u => x.d(u).aff === '촉나라')) return; const c = HC(x.me).find(c => x.card(c).t === 'M' && ['숲', '금속'].includes(x.card(c).at)); if (!c) return; const lv = half(lvOf(x, c)); relv(x, c, lv); x.add(x.A, { ap: lv + 3, hp: lv + 3 }); },
  M02669: x => { const a = aff(x, '촉나라')[0]; if (!a || x.A.length < 2) return; x.add([a], all3(3)); if (!hasUnit(x, '촉의명장')) x.add(x.A.filter(u => u !== a), all3(-1)); },
  M02672: x => { const a = x.A[0]; if (!a) return; const v = a.lv; if (!hasUnit(x, '촉한의영웅')) stun(x, [a]); if (v) x.dmg(x.B.slice(0, 2), v, ['dp', 'hp']); },
  M02673: x => x.hp1(x.B.filter(u => ['★', '▲'].includes(symNow(u, 'ap'))), u => x.st(u, 'ap')),
  M02674: x => { const D = unitDefs(x); if (!D.length || !D.every(d => d.aff === '군웅')) return; x.add(x.A, { ap: 4, hp: 2 }); if (!hasUnit(x, '초선') && !hasUnit(x, '폐월초선')) return; const T = ['여포', '여포봉선'];
    x.addT(U(x).filter(u => T.includes(x.d(u).n)), { ap: 2, hp: 2 }, 'permanent'); x.handMod(x.me, d => T.includes(d.n), { ap: 2, hp: 2 }); },
});
const coinSum = (L, k) => L.reduce((n, u) => n + ((u.coinEff || u.coin)?.[k]?.n || 0), 0);
const dropCoin = (u, k) => { const c = { ...u.coin }; delete c[k]; u.coin = c; delete u.coinEff; };
Object.assign(P_, {
  M02678: x => { const a = x.A[0]; if (!a) return; if (x.d(a).n === '동오의영웅') x.add(x.A, { dp: 1, hp: 3 }); else if (x.d(a).aff === '오나라') x.add(x.A, { hp: 3 }); },
  M02680: x => { const n = unitDefs(x).filter(d => d.aff === '네크로멘서').length; if (n) x.pool(x.B, n, ['hp']); for (const c of HC(x.me)) if (['사령술', '죽음의분노'].includes(x.card(c).n)) c.tmOv = '공방'; },
  M02681: x => { const k = x.burn(x.me, (d, c) => c !== x.src, 4); if (k) x.status(aff(x, '네크로멘서').slice(0, k), '중급분노', 3); },
  M02684: x => { if (!race(x, '머메이드').length) return; let took = false; for (const u of x.B.slice(0, 2)) { if (!x.has(u, '참')) x.status([u], '참', 3); else if (!took) { took = true; u.st = u.st.filter(s => s.name !== '참'); u.raceOv = '머메이드'; moveLast(x, u, x.me.i); } } },
  M02685: x => { const e = x.B.at(-1); if (!e || unitDefs(x).filter(d => d.race === '머메이드').length < 2) return; const L = x.B.filter(u => u.lv % 2 === e.lv % 2); if (e.lv % 2 === 0) x.status(L, '참', 4); else x.hp(L, e.lv); },
  M02687: x => { let n = half(attr(x, '숲').filter(u => u.lv <= 2).length); if (!n) return; if (HC(x.me).some(c => x.card(c).n === '거대화')) n++; const L = x.B.slice(0, n).filter(u => !x.has(u, '추락')); x.status(L, '추락', 2); x.grant(L.filter(x.live), '일반공격'); },
  M02689: x => { const c = HC(x.me).find(c => x.card(c).t === 'U' && x.card(c).race === '크리처'); if (!c) return; const lv = lvOf(x, c), ab = ['알파', '베타'].includes(x.card(c).n); toss(x, x.me, c);
    const e = x.B.find(u => u.lv === lv); if (!e || x.me.field.every(Boolean)) return; e.raceOv = '크리처'; const i = x.me.field.findIndex(o => !o); relocate(x, e, x.me.i, i, !ab); },
  M02690: x => { const L = race(x, '오크'); if (!L.length) return; x.status(L.filter(u => !x.has(u, '오키쉬')), '오키쉬', 2); const n = sum(L, u => u.lv); if (n) x.hp(x.B.slice(-1), n); },
  M02691: x => { const g = aff(x, '가드')[0]; if (g) x.add(x.B.slice(0, x.up(g) + 1), { ap: -2, hp: -2 }); if (x.burn(x.me, d => d.n === '혼신의질주', 1)) stN(x, U(x), 2, '중급강화', 2); },
  M02692: x => { const v = sum(aff(x, '가드'), u => x.up(u)); if (v) x.add(x.B.slice(0, 3), { ap: -v, hp: -v }); if (x.burn(x.me, d => d.n === '세인트캐슬', 1)) stN(x, U(x, x.foe), 3, '중급망각', 1); },
  M02695: x => { const v = Math.floor(x.mu(x.me) / 2), e = x.B.find(u => u.lv <= v); if (e) moveLast(x, e, x.me.i, true); x.me.soul.t -= x.mu(x.me); },
  M02696: x => { if (x.pureSoul('불')) x.hp1(x.B, u => 3 * S3.filter(k => symNow(u, k)).length); },
  M02699: x => { if (!x.pureSoul('물')) return; x.grant(x.B.filter(u => !S3.some(k => symNow(u, k))), '일반공격');
    for (const u of x.B) for (const k of S3) { const s = symNow(u, k); if (s === '★' || s === '▲') { const v = x.st(u, k); unsym(u, [s], true, [k]); if (s === '▲') u.sym = { ...u.sym, [k]: '▼' }; const d = v - x.st(u, k); if (d) u.mods.push({ s: k, d, force: true, until: 'turn', src: 'M02699' }); } } },   // 지금 수치는 그대로(원작)
  M02701: x => { let n = x.B.length; for (let i = x.foe.grave.length - 1; i >= 0 && n > 0; i--) { const c = x.foe.grave[i], d = x.card(c); if (d.t !== 'U' || d.race !== '펭귄') continue; if (!put(x, c, 'next')) break; x.foe.grave.splice(i, 1); n--; } },
  M02702: x => { const L = x.A.filter(u => x.d(u).race === '애니멀' || x.d(u).at === '숲'); x.add(L, { ap: 2, dp: 2 }); x.grant(L, '돌진공격'); },
  M02708: x => { if (!x.pureSoul('대지')) return; const L = x.B.filter(u => u.st?.length); if (L.length) x.phys1(L, u => x.st(u, 'ap')); else x.status(x.B.slice(0, 2), '하급분노', 3); },
  M02711: x => { if (!x.pureSoul('빛')) return; const n = HC(x.me).length, e = x.handEmpty(x.me), T = x.B.filter(u => u.slot === n - 1 || u.slot === e - 1); x.hp(T, 4); if (x.A.length && x.A.every(u => x.d(u).aff === '빛바람용병단')) x.status(T.filter(x.live), '망각', 2); },
  M02712: x => { const c = HC(x.me).find(c => x.card(c).t === 'U' && x.card(c).race === '엔젤'), e = minBy(x.B, u => u.lv); if (!c || !e || e.item) return; toss(x, x.me, c); x.equip(e, nid(x, '천사의날개', 'I')); e.raceOv = '엔젤'; moveLast(x, e, x.me.i, true); },
  M02717: x => { const n = x.back(x.me, '꽃밭'); if (!n) return; const [u] = born(x, '뷰티플라워', 'next'); if (!u) return; u.base.ap = n; u.base.hp = n; u.dmg = 0; setLv(u, n, true); setCost(u.card, n, { 숲: n }, n); },
  M02718: x => { const a = attr(x, '금속')[0]; if (!a) return; const v = x.raw(a, 'ap'), e = x.B.find(u => x.raw(u, 'ap') === v); if (e && takeToHand(x, e, x.foe)) born(x, '리빙애로우', 'next'); },
  M02719: x => { const n = x.me.back.filter(L => x.card(L).at === '대지').length + aff(x, '샌드').length; if (n) x.pool([...x.B].reverse(), n); const T = ['와파야', '샌드웜'];
    x.addT(U(x).filter(u => T.includes(x.d(u).n)), { ap: 1, hp: 1 }, 'permanent'); x.handMod(x.me, d => T.includes(d.n), { ap: 1, hp: 1 }); },
  M02720: x => { const e = x.B.at(-1), c = HC(x.me).find(c => x.card(c).t === 'U' && x.card(c).at === '빛'); if (!e || !c) return; const i = x.me.hand.indexOf(c), slot = e.slot, out = e.card;
    x.foe.field[slot] = null; const n = put(x, c, 'next', x.foe.i); if (!n) { x.foe.field[slot] = e; return; } relocate(x, n, x.foe.i, slot); if (e.item) x.foe.grave.push(e.item); x.setHand(x.me, i, ncs0(x, out)); },
  M02724: x => { const e = x.B[0], a = x.A[0]; if (!e || !a) return; const v = x.st(e, 'hp'), D = unitDefs(x); if (D.every(d => String(d.sk || '').split(/[\/,·]/).includes('흡혈공격'))) x.addT([a], { ap: v, hp: v }, 'permanent'); else x.add([a], { ap: v, hp: v }); },
  M02725: x => { const j = aff(x, '조커')[0]; if (!j) return; for (const u of x.B.slice(0, 2)) { u.coin = Object.fromEntries(Object.entries(j.coin || {}).map(([k, c]) => [k, c ? { ...c, n: Math.max(0, Math.min(5, c.n + (j.stCoin?.[k] || 0))) } : c])); u.stCoin = null; delete u.coinEff; } },
  M02733: x => { const n = Math.abs(HC(x.me).length - HC(x.foe).length), t = n && x.foe.field[n - 1]; if (t) x.kill([t]); },
  M02740: x => { const c = HC(x.me).find(c => x.card(c).t === 'U' && x.card(c).race === '유니콘'); if (!c) return; const k = ys(x, c); toss(x, x.me, c); for (const u of race(x, '유니콘').filter(u => u.lv <= k)) x.equip(u, nid(x, '유니콘의뿔', 'I')); },
  M02742: x => { const e = x.B[0]; if (e) { const v = x.st(e, 'hp'); if (v) x.dmg(x.B.slice(1), v, ['dp', 'hp']); }
    if (!x.A.length || !x.A.every(u => x.d(u).aff === '그레미어')) return; const a = HC(x.me).find(c => x.card(c).t === 'U'); if (!a) return; const b = HC(x.foe).find(c => x.card(c).t === 'U' && lvOf(x, c) > lvOf(x, a)); if (!b) return;
    const i = x.me.hand.indexOf(a), j = x.foe.hand.indexOf(b); ncsCard(x, a); ncsCard(x, b).affOv = '그레미어'; x.setHand(x.me, i, b); x.setHand(x.foe, j, a); },
  M02743: x => { const L = aff(x, '조커'), n = coinSum(L, 'dp'); for (const u of L) dropCoin(u, 'dp'); if (n) x.pool(x.B, n); },
  M02744: x => { const a = race(x, '뱀파이어')[0]; if (!a) return; x.hp(x.B.slice(0, 1), x.up(a) + 1); if (FC(x.me).some(o => x.card(o.card).n === '성의통로') || x.me.grave.some(c => x.card(c).n === '성의통로')) a.upd = (a.upd || 0) - Math.min(2, x.up(a)); },
  M02745: x => { const e = maxBy(x.B, u => u.lv); if (!e) return; const bomb = !e.item; if (bomb) x.equip(e, nid(x, '술통폭탄', 'I')); const v = x.colored(e), gob = x.A.length && x.A.every(u => x.d(u).race === '고블린');
    if (gob && bomb) grantPerm(x, [e], '자폭공격'); if (v) x.hp(U(x, x.foe).filter(u => gob || u !== e), v); },
  M02748: x => { const k = attr(x, '물').length; if (!k) return; const n = Math.abs(k - x.srcLv()), T = x.B.slice(0, 3); if (n) x.set(T, { ap: n, hp: n }); else x.kill(T); },
  M02750: x => { const a = race(x, '펭귄')[0]; if (!a) return; const lv = a.lv; if (!moveLast(x, a, x.foe.i, true)) return; if (lv) x.add(U(x, x.foe).filter(u => u !== a), { ap: -lv }); },
  M02753: x => { const n = race(x, '엘프').length; if (!n) return; x.phys1([...new Set([x.B[0], x.B.at(-1)].filter(Boolean))], u => x.has(u, '엘븐송') ? 2 * n : n); },
  M02756: x => { const n = [...HC(x.me), ...HC(x.foe), ...[...U(x), ...U(x, x.foe)].map(u => u.item).filter(Boolean)].filter(c => SPGEM.has(x.card(c).n)).length; if (n) x.phys(x.B, n); },
  M02758: x => { const p = cnt(x, '헬시리온시험') + cnt(x, '수련의폭포') + 1, q = cnt(x, '호쾌한일격') + cnt(x, '수련의폭포') + 1, [a, b] = x.B; if (a) x.add([a], { ap: -p, hp: -p }); if (b) x.add([b], { ap: -q, hp: -q }); },
  M02759: x => { const a = x.A.find(u => hasRevenge(x, u)); if (!a) return; const lv = a.lv; x.kill([a]); if (!x.live(a)) x.kill(x.B.filter(u => u.lv <= lv)); },
  M02762: x => { const a = x.A.find(u => x.d(u).aff !== '트윙클'); if (!a) return; a.card.affOv = '트윙클'; a.affOv = '트윙클'; const v = x.st(a, 'ap'); if (v) x.add(x.B.slice(-1), { ap: -v }); },
  M02763: x => { const v = x.me.soul.a.암흑 || 0, more = x.pureSoul('암흑'); x.vanish([...x.B].filter(u => u.lv === v || (more && u.lv === Math.abs(v - 1)))); },
  M02771: x => { const L = aff(x, '조커'), n = coinSum(L, 'ap'); for (const u of L) dropCoin(u, 'ap'); if (n) x.pool(x.B, n); },
  M02772: x => { const a = x.A[0]; if (!a) return; a.raceOv = '라이칸스롭'; const n = x.back(x.me, '만월의밤'); if (n) x.add(U(x).filter(u => u === a || x.d(u).race === '라이칸스롭').slice(0, 2), { hp: n }); },
  M02779: x => { const a = race(x, '캣')[0]; if (!a || !x.handEmpty(x.me)) return; const c = HC(x.foe).find(c => x.card(c).t !== 'L' && lvOf(x, c) === a.lv); if (!c) return; x.foe.hand[x.foe.hand.indexOf(c)] = null; x.addHand(x.me, ncs0(x, c)); },
  M02781: x => { const a = attr(x, '숲')[0]; if (!a) return; setCost(a.card, 2, { 숲: 2 }, 2); setLv(a, 2, true); },
  M02782: x => { const L = aff(x, '칭고르'); if (!L.length) return; const k = new Set(L.map(u => x.d(u).race)).size, T = x.B.filter(u => x.skill(u) !== '일반공격'); x.add(T, { ap: -k }); x.grant(T.filter(x.live), '일반공격'); },
  M02783: x => { const L = x.A.slice(0, 2); x.add(L, { ap: u => u.st?.length || 0, hp: u => u.st?.length || 0 }); for (const u of L) if (u.st) u.st = u.st.filter(s => s.name !== '데스'); },
  M02784: x => { if (!x.A.some(u => u.item)) return; x.add(x.B, all3(-1)); for (const u of x.B) u.mods.push({ s: 'rate', d: -0.3, until: 'turn' }); },
  M02786: x => { if (!aff(x, '사막왕국').length) return; const D = unitDefs(x).filter(d => d.aff === '사막왕국'), h = D.filter(d => d.race === '휴먼').length, o = D.length - h, [a, b] = x.B; if (a && h) x.hp([a], h); if (b && o) x.hp([b], o); },
  M02789: x => { const plus = race(x, '드래곤').length >= 2 ? 1 : 0; x.phys1(x.B, u => u.slot + 2 + plus); },
  M02791: x => { const c = x.foe.hand[3];
    if (c) { const t = x.card(c).t; toss(x, x.foe, c); if (t === 'U' || t === 'M') { const o = FC(x.foe).find(o => x.card(o.card).t === t); if (o) x.kill([o]); } }
    else if (mostRace(x, '고스트')) born(x, '분열된영혼', 'next'); },
  M02793: x => { const L = [...x.A, ...x.B].filter(u => u.st?.length).map(u => [u, u.st.length]); for (const [u] of L) stripSt(u); for (const [u, n] of L) x.hp([u], n); },
  M02794: x => { if (!mostRace(x, '아티팩트')) return; const v = sum(x.B.filter(u => !u.item), u => x.colored(u)); if (v) x.dmg(x.B.slice(0, 2), v); },
  M02795: x => { const n = x.A.filter(u => hasSk(x, u, '화염공격', '광분공격')).length; if (n) x.dmg(x.B.slice(0, n), u => x.len(u), ['dp', 'hp']); },
  M02803: x => { const a = x.A[0]; if (a?.item) x.hp([...new Set([x.B[0], x.B.at(-1)].filter(Boolean))], x.nlen(x.card(a.item)) + 1);
    if (a && x.A.every(u => x.d(u).aff === '머시너리')) { x.status([a], '클랜', 3); if (a.st) a.st = a.st.filter(s => s.name !== '데스'); } },
  M02805: x => { const a = x.A.find(u => ['브로커', '콜렉터'].includes(x.d(u).aff)); if (!a) return; const lv = a.lv; stun(x, [a]); for (const u of x.B.filter(u => u.lv < lv)) takeToHand(x, u, x.foe); },
  M02806: x => { const v = sum(x.B.slice(0, x.A.length + 1), u => x.len(u)), w = sum(x.A, u => x.len(u)); if (v) x.pool([...x.B].reverse(), v, ['dp', 'hp']); if (w) x.pool(U(x), w, ['dp', 'hp']); },
});
const epIds = x => [...HC(x.me).filter(c => x.card(c).t === 'U').map(c => c.id), ...U(x).map(u => u.card.id)];
const ep34 = x => epIds(x).filter(i => EP34.has(i)).length >= 2;
const humanDesert = x => unitDefs(x).filter(d => d.aff === '사막왕국');
Object.assign(P_, {
  M02807: x => { const L = aff(x, '사막왕국'); if (!L.length) return; const h = L.filter(u => x.d(u).race === '휴먼').length; x.grant(x.B.slice(0, h + 1), '혼란공격'); x.add(x.B.slice(0, L.length - h + 1), { ap: -3 }); },
  M02812: x => { const a = x.A[0], e = a && x.B.find(u => x.raw(u, 'dp') === x.raw(a, 'dp')); if (e) { const slot = a.slot; x.kill([a]); if (!x.live(a)) { e.affOv = '클레제스츄악'; e.card.affOv = '클레제스츄악'; relocate(x, e, x.me.i, slot); } } lvDown(x, '위험한결심'); lvDown(x, '끔찍한결말'); },
  M02813: x => { const f = x.me.soul.a.불 || 0; if (!f) return; x.pool([...x.B].reverse(), Math.min(11, f), ['hp']); x.me.soul.a.불 = 0; x.me.soul.t -= f; },
  M02814: x => { let n = attr(x, '물').length; for (const c of HC(x.foe).filter(c => x.card(c).t === 'M')) { if (n-- <= 0 || x.foe.field.every(Boolean)) break; const [m] = born(x, '파이어볼', 'next', 1, x.foe.i); if (!m) break; m.card = c; m.lv = lvOf(x, c); insertAt(x, m, x.foe.i, 0); x.foe.hand[x.foe.hand.indexOf(c)] = null; } },
  M02816: x => { const a = HC(x.me).find(c => x.card(c).t === 'U'), b = maxBy(HC(x.foe).filter(c => x.card(c).t === 'U'), c => lvOf(x, c)); if (!a || !b) return;
    if (put(x, a, 'last', x.foe.i)) x.me.hand[x.me.hand.indexOf(a)] = null; if (put(x, b, 'last')) x.foe.hand[x.foe.hand.indexOf(b)] = null; },
  M02818: x => { const a = attr(x, '빛').find(u => u.lv <= 4), e = x.B[0]; if (!a || !e) return; x.vanish([e.lv <= 4 ? e : a]); },
  M02819: x => { const L = attr(x, '암흑'); if (!L.length) return; const v = L.length + 1 + (x.A.every(u => EP12.has(u.card.id) && x.d(u).at === '암흑') ? 1 : 0); x.add(L, { ap: -1, hp: -1 }); x.dmg(x.B, v, ['dp', 'hp']); },
  M02821: x => { const H = HC(x.me).filter(c => x.card(c).t === 'U'); if (!H.length) return; const q = x.card(H[0]).eq || [], k = [...q].sort().join(), L = x.B.filter(u => x.kind(u) !== k), M = L.filter(u => !(x.d(u).eq || []).some(e => e === '만능' || q.includes(e)));   // 최고 레벨 쪽은 능력이 하나도 안 겹치는 유닛만(원작 0x6a7bc1)
    const top = maxBy(M, u => u.lv), T = [top, ...(H.every(c => EP12.has(c.id) && x.card(c).at === '물') ? L.filter(u => u !== top) : [])].filter(Boolean); x.hp1(T, u => x.st(u, 'ap')); },
  M02822: x => { for (const u of x.A) u.eqOv = ['야수']; const L = attr(x, '숲'); x.set(L.filter(u => !EP12.has(u.card.id)), { ap: 5, hp: 5 }); x.add(L.filter(u => EP12.has(u.card.id)), { ap: 5, hp: 5 }); },
  M02823: x => { const L = attr(x, '금속').filter(u => x.eq(u, '장비')).slice(0, 2); if (L.length < 2) return; if (L.every(u => EP12.has(u.card.id))) { x.set(L, { ap: 6 }); x.symbol(L, 'ap=▲'); } else x.symbol(L, 'ap=★3'); x.kill(x.B.slice(0, 1)); },
  M02825: x => { const L = attr(x, '빛'); if (!L.length) return; const v = x.A.every(u => EP2.has(u.card.id) && x.d(u).at === '빛') ? 5 : 3; x.add(x.B.slice(0, L.length), { ap: -v, hp: -v }); },
  M02826: x => { const n = aff(x, '위나라').length, e = x.B.find(u => u.lv > n), v = e ? x.st(e, 'ap') : 0; const T = x.B.slice(0, 3); if (x.A.length && n === x.A.length) x.dmg(T, Math.max(3, v), ['dp', 'hp']); else if (v) x.phys(T, v); },
  M02827: x => { const a = aff(x, '위나라')[0]; if (!a) return; const lv = a.lv; stun(x, [a]); if (lv) x.add(x.B.slice(0, 2), all3(-lv)); setTiming(x, d => d.n === '한왕조찬탈', 1); },
  M02829: x => { const k = aff(x, '위나라').length; if (!k) return; const s = [['장비', '야수', '만능'], ['마법', '야수', '만능'], ['장비', '마법', '만능']][k - 1]; stun(x, s ? x.B.filter(u => s.some(e => x.eq(u, e))) : x.B); },
  M02830: x => { const a = x.A[0]; if (a) { x.grant([a], '장거리공격'); const v = half(x.st(a, 'ap')); if (v) x.add(aff(x, '위나라').filter(u => u !== a), { ap: v, hp: v }); } const c = HC(x.me).find(c => x.card(c).n === '위왕의호령'); if (c) relv(x, c, 1); },
  M02831: x => { x.kill(x.B.filter(u => x.st(u, 'hp') === x.turn % 10).slice(0, 2)); const t = Math.floor(x.turn / 10) % 10, a = x.A.find(u => x.raw(u, 'ap') === t || x.st(u, 'hp') === t); if (a) x.kill([a]); },
  M02832: x => { const H = HC(x.me).filter(c => x.card(c).aff === '오나라'); if (!H.some(c => x.card(c).t === 'U')) return; const k = Math.min(x.B.length - FC(x.me).length - x.selfOut(), 2 * H.length); if (k <= 0) return; const T = x.B.slice(-k); x.vanish(T);
    for (const c of H.slice(0, half(k))) toss(x, x.me, c); x.me.life += 1; },
  M02833: x => { let k = aff(x, '오나라').length; for (const c of x.me.grave.filter(c => c !== x.src && x.card(c).t === 'U')) { if (k <= 0 || !x.handEmpty(x.me)) break; x.me.grave.splice(x.me.grave.indexOf(c), 1); x.addHand(x.me, c); k--; } lvDown(x, '손오의기상'); },
  M02835: x => { if (aff(x, '촉나라').length < 2) return; const th = x.handEmpty(x.me) + x.handEmpty(x.foe), e = x.B.find(u => u.lv < th); if (!e) return; if (moveLast(x, e, x.me.i)) { e.affOv = '촉나라'; e.card.affOv = '촉나라'; wake(e); } },
  M02838: x => { const L = aff(x, '촉나라'), n = L.length; if (!n) return; x.add(x.A, { ap: n }); x.symbol(x.A, 'ap=▲'); if (n === x.A.length) x.add(x.A, { hp: half(n) }); },
  M02839: x => { const a = aff(x, '촉나라')[0]; grantPerm(x, x.B.filter(u => u.lv > (a ? a.lv : 0)).slice(0, 2), '일반공격'); lvDown(x, '삼고초려'); },
  M02840: x => { if (x.me.grave.filter(c => c !== x.src && x.card(c).t === 'I').length < 2) return; x.burn(x.me, (d, c) => d.t === 'I' && c !== x.src, 2); for (const c of HC(x.foe)) if (x.card(c).t === 'U') handSet(c, { ap: 0 }); x.set(x.B, { ap: 0 }); },
  M02842: x => { const n = aff(x, '군웅').length, k = x.B.length; if (!n || !k) return; x.set(x.B.filter(u => x.raw(u, 'dp') < n), { hp: u => Math.floor(x.st(u, 'hp') / k) }); const c = HC(x.me).find(c => x.card(c).n === '경국지색'); if (c) relv(x, c, 1); },
  M02844: x => { const n = Math.min(5, x.back(x.me, '곤륜') + aff(x, '오나라').length); if (n) x.addT(x.B.filter(u => S3.some(k => ['▲', '★'].includes(symNow(u, k)))), { ap: -n, hp: -n }, 'permanent'); },
  M02845: x => { const L = aff(x, '오나라'); if (L.length) { const v = sum(L, u => x.st(u, 'ap')); if (v) x.pool([...x.B].reverse(), v); } setTiming(x, d => d.n === '수군도독임명', 1); },
  M02848: x => { const n = x.burn(x.me, (d, c) => d.n === '스켈톤스크림' && c !== x.src, 99); if (!n) return; const e = x.B.find(u => u.lv > n); if (e) x.equip(e, nid(x, '본소드', 'I')); for (const u of x.A.filter(u => u.lv < n)) x.equip(u, nid(x, '스컬스크롤', 'I')); },
  M02851: x => { if (x.magics(x.me).some(m => m.card !== x.src && m.card.id !== x.src?.id && x.card(m.card).n === '성벽붕괴')) return; const n = cnt(x, '드래곤브레스') + x.magics(x.me).filter(m => x.card(m.card).n === '드래곤브레스').length;
    if (n) x.hp(x.B.slice(0, 3), Math.min(6, n)); if (unitDefs(x).filter(d => d.race === '드래곤').length < 2) { const i = x.me.grave.findLastIndex(c => c !== x.src && x.card(c).n === '드래곤브레스'); if (i >= 0) x.me.grave.splice(i, 1); } },
  M02852: x => { const L = race(x, '고블린'); if (!L.length) return; const v = sum(L, u => u.lv); stun(x, L); const [n] = born(x, '빅고블린', 'last'); if (n) { n.base.ap = v; n.base.hp = v; n.dmg = 0; } },
  M02854: x => { for (const u of x.B.filter(u => x.has(u, '참'))) { const c = u.card; if (takeToHand(x, u, x.me, true)) c.affOv = '샤먼'; } },
  M02855: x => { const n = x.burn(x.me, (d, c) => d.n === '바다가르기' && c !== x.src, 99); if (n) born(x, '모비딕', 'empty', n); },
  M02859: x => { const a = x.A.find(u => x.d(u).n === '기가스XG'); if (!a) return; if (a.item && x.card(a.item).n === '시그마캐논포') x.add(x.B, { ap: -4, hp: -4 }); else x.equip(a, nid(x, '시그마캐논포', 'I'));
    if (x.me.deck.length <= 20 && x.handEmpty(x.me)) { const c = x.me.grave.find(c => x.card(c).n === '울티밋퓨전'); if (c) { x.me.grave.splice(x.me.grave.indexOf(c), 1); x.addHand(x.me, c); } } },
  M02860: x => { const k = new Set(unitDefs(x).filter(d => d.aff === '칭고르').map(d => d.race)).size; if (k) x.dmg(x.B.slice(0, 3), k, ['dp', 'hp']); const c = HC(x.me).find(c => x.card(c).aff === '칭고르'); if (c && lvOf(x, c) > 0) { const q = costOf(x, c), a = { ...q.a }, at = Object.keys(a).find(n => a[n] > 0); if (at) a[at]--; setCost(c, lvOf(x, c) - 1, a, Math.max(0, q.t - 1)); } },
  M02862: x => { if (x.A.length > x.B.length) x.kill(x.B.slice(0, 1)); else if (x.A.length === x.B.length) { const c = HC(x.foe)[0]; if (c) toss(x, x.foe, c); } },
  M02864: x => { const n = cnt(x, '모래지옥') + x.magics(x.me).filter(m => m.card !== x.src && x.card(m.card).n === '모래지옥').length; if (!n) return; const [u] = born(x, '샌드가고일', 'empty'); if (u) { u.base.ap = n; u.base.hp = n; u.dmg = 0; } },
  M02865: x => { const L = [minBy(x.A, u => u.lv), minBy(x.B, u => u.lv)].filter(Boolean); if (!L.length) return; const v = sum(L, u => u.lv) + 1; stun(x, L); const t = maxBy(x.B, u => u.lv); if (t) x.add([t], { ap: -v, hp: -v }); },
  M02866: x => { const w = n => x.A.filter(u => u.item && x.card(u.item).n === n); const v = sum(w('빅터소드'), u => x.st(u, 'ap')), h = sum(w('기사단장의검'), u => x.st(u, 'hp')); if (v) x.pool(x.B, v); if (h) x.pool(U(x, x.foe).reverse(), h); },
  M02867: x => { const a = race(x, '유니콘')[0]; if (!a) return; for (const u of x.B.filter(u => u.lv > a.lv)) x.status([u], '감전', x.has(u, '감전') ? 4 : 2); },
  M02869: x => { let n = 0; for (const c of HC(x.foe).filter(c => ['M', 'E'].includes(x.card(c).t))) if (toss(x, x.foe, c)) n++; if (n) x.dropLands(x.me, () => true, half(n)); },
  M02870: x => { const e = x.empty(x.foe); if (!e) return; x.dmg(x.B, 2 * e, ['dp', 'hp']); nextSoul(x.me, -half(e)); },
  M02876: x => { const e = x.B[0], a = x.A[0], c = HC(x.me)[0]; if (!e || !a || !c) return; const s = sum(S3, k => x.raw(e, k)); x.kill([e]); if (s % 2 === 0) toss(x, x.me, c); else if (!ep34(x)) x.kill([a]); },
  M02877: x => { const T = x.B.filter(u => u.slot === 1 || u.slot === 3); if (ep34(x)) x.addT(T, { ap: -3, hp: -3 }, 'permanent'); else x.add(T, { ap: -3, hp: -3 }); },
  M02879: x => { const v = ep34(x) ? 3 : 2; x.hp1(x.B, u => x.eq(u, '야수') ? 3 : x.eq(u, '장비') || x.eq(u, '마법') ? v : 0); },
  M02882: x => { const plus = ep34(x) ? 2 : 0; x.add(x.B, { ap: u => -((u.kills || 0) + plus), hp: u => -((u.kills || 0) + plus) }); },
  M02883: x => { const k = x.burn(x.me, (d, c) => d.at === '암흑' && c !== x.src, 6); if (k) x.pool([...x.B].reverse(), 2 * k); },
  M02887: x => { const a = aff(x, '로그')[0], t = maxBy(x.B, u => u.lv); if (!a || !t) return; const v = x.st(a, 'ap'); if (v) x.add([t], { ap: -v, hp: -v }); const r = x.live(t) ? x.st(t, 'hp') : 0; if (r) x.dmg(U(x, x.foe).filter(u => u !== t), r, ['dp', 'hp']); },
  M02896: x => { if (!hasUnit(x, '린') && !hasUnit(x, '자크더애로우')) return; const n = x.handEmpty(x.me); if (n) grantPerm(x, born(x, '리빙애로우', 'empty', n), '자폭공격'); },
  M02899: x => { const v = sum(x.A.filter(u => hasRevenge(x, u)), u => x.st(u, 'ap')); if (!v) return; x.pool(x.B, v); lvDown(x, '결사의전투'); },
  M02903: x => { if (!hasUnit(x, '마리안')) return; const n = HC(x.me).length, e = x.B.find(u => x.eq(u, '야수') && u.lv <= n), i = x.me.field.findIndex(o => !o); if (e && i >= 0) { relocate(x, e, x.me.i, i); wake(e); } },
  M02904: x => { const F = x.foe.field; if (FC(x.foe).length >= 2) { F.reverse(); F.forEach((o, i) => { if (o) o.slot = i; }); }
    if (!x.A.length || !x.A.every(u => x.d(u).race === '고스트')) return; const L = FC(x.foe); if (L.length < 2) return; const a = L[0], b = L.at(-1), ty = o => x.card(o.card).t;
    if (ty(a) === ty(b)) { for (const o of [a, b]) if (o.kind === 'U') stun(x, [o]); else o.acted = true; } else x.kill(a.lv === b.lv ? [a, b] : [a.lv < b.lv ? a : b]); },
  M02906: x => { let n = Math.floor((x.me.soul.a.물 || 0) / 4); const D = unitDefs(x), bonus = D.length && D.every(d => d.race === '터틀'); if (bonus) n++; if (n) { const L = born(x, '드래곤터틀', 'next', n); if (bonus) x.addT(L, { ap: 1, hp: 1 }, 'permanent'); }
    x.me.soul.t -= sum(Object.values(x.me.soul.a), v => v); x.me.soul.a = {}; },
  M02907: x => { const e = x.B.find(u => u.lv <= 2); if (!e) return; const lv = e.lv, c = e.card; if (!takeToHand(x, e, x.me, true)) return; c.hm = [...(c.hm || []), ...S3.map(s => ({ s, d: 1, perm: true }))]; if (lv) { nextSoul(x.me, lv, '숲'); nextSoul(x.foe, -lv); } },
});
Object.assign(P_, {
  M02908: x => { const n = HC(x.me).filter(c => x.card(c).t === 'I').length, T = x.B.filter(u => u.lv <= n); if (T.length) { x.vanish(T); return; }
    for (const u of x.B.filter(u => u.lv >= 4)) { const k = costOf(x, u.card), y = Object.values(k.a || {}).reduce((a, b) => a + b, 0); if (!y) continue; const lv = Math.max(1, u.lv - y); setCost(u.card, lv, {}, Math.max(1, k.t - y)); setLv(u, lv, true); } },
  M02909: x => { const c = HC(x.me)[0]; if (!c) return; const at = lvOf(x, c); toss(x, x.me, c); const t = x.foe.field[at]; if (t) x.vanish([t]); if (t?.kind === 'M' && x.live(t)) x.kill([t]); },
  M02910: x => { if (!x.A.every(u => x.d(u).race === '엔젤' || x.d(u).aff.startsWith('마르'))) return; const M = x.magics(x.me).filter(m => m.card !== x.src && m.card.id !== x.src?.id && x.card(m.card).n !== '천사의호출'), v = sum(M, m => m.lv);
    x.kill([...x.magics(x.foe).slice(0, 1), ...M]); born(x, '금령', 'last', v <= 4 ? 1 : 2); },
  M02911: x => { let k = 0; for (const c of x.me.grave.filter(c => c !== x.src && x.card(c).t === 'U' && x.card(c).race === '에카마엘')) { if (k >= x.B.length) break; x.me.grave.splice(x.me.grave.indexOf(c), 1); k++; } if (k) x.status(x.B.slice(0, k), '데스', 1); },
  M02913: x => { const m = race(x, '머메이드').length, more = x.A.length && m === x.A.length && x.A.some(u => x.d(u).aff === '샤먼'); const plan = x.B.map(u => [u, more ? Math.max(3, x.coins(u)) : Math.max(0, x.coins(u) - 1)]);
    if (m) { x.add(x.B, { ap: -m }); x.symbol(x.B.filter(x.live), 'ap=▼'); } for (const [u, h] of plan) if (h) x.add([u], { hp: -h }); },
  M02918: x => { const k = x.burn(x.me, (d, c) => c !== x.src, 13), n = k + x.me.back.slice(5, 10).filter(L => x.card(L).at === '암흑').length; if (n) x.pool([...x.B].reverse(), n); },
  M02919: x => { const c = HC(x.me).find(c => x.card(c).t === 'U'); if (!c) return; toss(x, x.me, c); const g = maxBy(x.foe.grave.filter(c => x.card(c).t === 'U'), c => lvOf(x, c)); if (g && put(x, g, 'last')) x.foe.grave.splice(x.foe.grave.indexOf(g), 1); },
  M02920: x => { const a = HC(x.me)[0], b = HC(x.foe)[0], n = (a ? lvOf(x, a) : 0) + (b ? lvOf(x, b) : 0); if (n) x.pool(x.B, n, ['dp', 'hp']); if (a) toss(x, x.me, a); if (b && lvOf(x, b) <= 1) toss(x, x.foe, b); },
  M02921: x => { const e = maxBy(x.B.filter(u => !u.acted && !x.stun(u)), u => u.lv), a = attr(x, '숲')[0]; if (!e || !a) return; a.base = { ...e.base }; a.sym = { ...e.sym }; a.coin = JSON.parse(JSON.stringify(e.coin || {})); delete a.coinEff; a.dmg = 0; },
  M02931: x => { const top = unitDefs(x), C = {}; for (const d of top) C[d.aff] = (C[d.aff] || 0) + 1; const bonus = !!C.레인져 && C.레인져 === Math.max(...Object.values(C)); x.hp(x.B.slice(0, 3), (x.foe.back.length % 2 ? 4 : 3) + (bonus ? 1 : 0)); if (bonus) x.status(U(x).slice(0, 1), '클랜', 3); },
  M02934: x => { const L = x.A.filter(u => ['브로커', '콜렉터'].includes(x.d(u).aff)); if (!L.length) return; const top = Math.max(...L.map(u => u.lv)), T = x.B.filter(u => u.lv < top);
    if (x.B.some(u => u.item)) { for (const u of T) if (u.item && x.handEmpty(x.me)) { const it = x.takeOff(u); x.addHand(x.me, ncsCard(x, it)); } } else x.addT(T, { ap: -2, hp: -2 }, 'permanent'); },
  M02935: x => { const n = x.A.length; let k = aff(x, '사막왕국').length; for (let i = 0; i < n; i++) { const L = born(x, '낙타기사단', 'next'); if (!L.length) break; if (k > 0) { x.status(L, '클랜', 3); k--; } } },
  M02936: x => { const L = aff(x, '사막왕국'), d = L.find(u => x.d(u).race !== '휴먼'), h = L.find(u => x.d(u).race === '휴먼'); if (!d || !h) return; const n = d.lv + 1; x.status([d], '데스', 1); x.addT([h], { ap: n, hp: n }, 'permanent'); },
  M02937: x => { const n = HC(x.foe).length - 1; if (n > 0) x.dmg(x.B.filter(u => x.d(u).n !== '농민'), n, ['dp', 'hp']);
    const k = aff(x, '노블').length, e = U(x, x.foe).find(u => x.d(u).n === '농민' && !u.item), i = x.me.field.findIndex(o => !o); if (!k || !e) return;
    x.equip(e, nid(x, k >= 3 ? '목조전차' : '생츄어리액스', 'I')); e.affOv = '노블'; e.card.affOv = '노블'; if (i >= 0) relocate(x, e, x.me.i, i); },
  M02942: x => { const c = HC(x.me).find(c => x.card(c).t === 'L' || (x.card(c).t === 'U' && x.card(c).race === '뮤턴트')); if (!c) return; const D = unitDefs(x), big = D.length && D.every(d => d.race === '뮤턴트') && x.card(c).t === 'L';
    x.dropLands(x.me, () => true, 1); toss(x, x.me, c); x.add(x.B, { ap: big ? -4 : -3, hp: big ? -6 : -5 }); },
  M02943: x => { const fire = c => c !== x.src && x.card(c).n === '파이어볼';
    if (x.me.grave.filter(fire).length >= 2) x.burn(x.me, (d, c) => fire(c), 2);
    else { const f = c => c !== x.src && x.card(c).t === 'M' && x.card(c).n !== '파이어볼'; if (x.me.grave.filter(f).length < 5) return; x.burn(x.me, (d, c) => f(c), 5); }
    born(x, '이블어세신', 'last'); },
  M02947: x => { for (const c of HC(x.me)) { const d = x.card(c); if (d.t !== 'U') continue; const b = x.base(d); if (!(b.ap < lvOf(x, c) && b.hp < lvOf(x, c))) continue; const v = lvOf(x, c) + 1 + (d.n === '수풀코끼리' ? 1 : 0); c.hm = [...(c.hm || []), { s: 'ap', set: v, perm: true }, { s: 'hp', set: v, perm: true }]; } },   // 더하지 않고 그 값으로 바꿈(원작)
  M02948: x => { const a = x.A[0], e = x.B[0]; if (!a) return; const n = HC(x.me).length, b = x.st(a, 'ap'); if (n) x.add([a], { ap: -n }); const cut = b - (x.live(a) ? x.st(a, 'ap') : 0);
    const second = x.B[1]; if (e) { x.set([e], { hp: cut }); if (x.live(e) && x.st(e, 'hp') <= 0) x.kill([e]); }
    if (x.A.every(u => x.d(u).aff === '칭고르') && second) x.grant([second], '자폭공격'); },
  M02950: x => { const D = unitDefs(x), big = D.length && D.every(d => d.race === '자이언트'), n = x.A.filter(u => x.up(u) >= 3).length + 1 + (big ? 1 : 0), v = big ? 5 : 4; x.add(x.B.slice(0, n), { ap: -v, hp: -v }); },
  M02955: x => { if (x.hasColoredProduction()) return; const n = Math.min(10, sum(x.A, u => x.blank(u))); if (n) x.pool(x.B, n, ['hp']); },
  M02957: x => { const m = x.magics(x.foe)[1]; if (!m) return; const v = m.lv; x.kill([m]); if (!x.live(m) && v) x.pool(x.B, v, ['dp', 'hp']); },
  M02959: x => { const m = x.magics(x.foe)[0]; if (!m) return; m.acted = true; const F = x.foe.field, last = F.findLastIndex(Boolean);
    if (m.slot !== last) { if (last + 1 < F.length) { F[m.slot] = null; F[last + 1] = m; m.slot = last + 1; } else { for (let i = m.slot; i < F.length - 1; i++) { F[i] = F[i + 1]; if (F[i]) F[i].slot = i; } F[F.length - 1] = m; m.slot = F.length - 1; } }
    if (m.slot === 4 && x.B[0]) x.kill([x.B[0]]); },
  M02961: x => { const n = HC(x.me).filter(c => x.card(c).at === '물').length, T = x.B.filter(u => x.colored(u) === n || x.neutral(u) === n); x.grant(T, '일반공격'); x.add(T, { ap: -2, hp: -2 }); },
  M02962: x => { let gain = 0; const last = x.A.at(-1); x.A.slice(0, 4).forEach((u, i) => { const v = [3, 3, 3, 1][i] + (x.d(u).race === '웜' ? 1 : 0); if (u === last) gain = v; x.add([u], { hp: v }); });
    if (gain) for (const u of x.A) x.add([u], { ap: gain + (x.d(u).race === '웜' ? 1 : 0) }); },
  M02964: x => { const g = x.A.find(u => x.d(u).n === '기가스XG'); if (g) { const dbl = x.A.some(u => x.d(u).n === '기가스XG' && u.item && x.card(u.item).n === '시그마캐논포'); x.pool(x.B, dbl ? 14 : 7, ['hp']); return; }
    const c = x.me.grave.find(c => x.card(c).n === '기가스XG'); if (c && put(x, c, 'empty')) x.me.grave.splice(x.me.grave.indexOf(c), 1);
    const f = x.me.grave.find(c => x.card(c).n === '파이널퓨전'); if (f && x.handEmpty(x.me)) { x.me.grave.splice(x.me.grave.indexOf(f), 1); x.addHand(x.me, f); } },
  M02967: x => { const n = Math.min(6, Math.abs(x.me.lp - 1) + 1); x.me.lp = 1; x.add(x.A.slice(0, 2), { ap: n, hp: n }); },
  M02979: x => { const E = race(x, '엔젤'), dark = E.filter(u => x.d(u).at === '암흑'), rest = E.filter(u => x.d(u).at !== '암흑'); if (!E.length) return; x.status(dark, '스피시즈', 2); x.status(rest, '중급강화', 2); for (const u of rest) { u.atOv = '암흑'; u.card.atOv = '암흑'; } },
  M02980: x => { const all = x.A.length && x.A.every(u => x.d(u).aff === '비슐로'), v = half(sum(all ? x.B : x.B.slice(0, 3), u => x.st(u, 'hp'))); if (v) x.pool(x.B, v, ['dp', 'hp']); },
  M02982: x => { const mid = u => u.lv === 3 || u.lv === 4; let k = HC(x.me).filter(c => x.card(c).t === 'U' && [3, 4].includes(lvOf(x, c))).length; for (const u of [...x.B].reverse().filter(mid)) { if (k <= 0) break; if (takeToHand(x, u, x.foe)) k--; }
    const v = sum(x.A.filter(mid), u => u.lv); if (v) x.pool(U(x, x.foe), v, ['dp', 'hp']); },
  M02986: x => { const c = HC(x.me).find(c => x.card(c).aff === '리빙'), a = aff(x, '리빙')[0]; if (!c || !a) return; const D = unitDefs(x), only = D.length && D.every(d => d.aff === '리빙'), v = Math.min(4, x.nlen(x.card(c))); toss(x, x.me, c);
    x.addT([a], { ap: v, hp: v }, 'permanent'); if (only) x.add(x.B, { ap: -half(v), hp: -half(v) }); },
  M02987: x => { if (!x.burn(x.me, (d, c) => d.t === 'I' && c !== x.src, 1)) return; const n = x.handEmpty(x.foe); if (n) born(x, '성문지킴이', 'last', n); },
  M02989: x => { const L = race(x, '페어리'); if (L.length < 2) return; x.add(L, { ap: u => x.len(u), hp: u => Math.max(0, 6 - x.len(u)) });
    for (const c of HC(x.me)) { const d = x.card(c); if (d.t !== 'U' || d.race !== '페어리') continue; const n = x.nlen(d); c.hm = [...(c.hm || []), { s: 'ap', d: n, perm: false }, { s: 'hp', d: Math.max(0, 6 - n), perm: false }]; } },
  M02990: x => { const a = x.A[0]; if (!a) return; const o = x.A.slice(1), cut = sum(o, u => Math.max(0, x.st(u, 'hp') - 1)), v = half(cut); x.set(o, { hp: 1 }); if (v) x.add([a], { hp: v }); x.grant([a], '치료능력');
    if (x.A.every(u => x.d(u).aff === '프리스트')) { if (v) x.add([a], { ap: v }); x.symbol([a], 'ap=▲'); } },
  M02991: x => { const k = new Set(unitDefs(x).filter(d => d.race === '엘프').map(d => d.at)).size; if (k) x.add(x.B.slice(0, cnt(x, '개인교습') + 1), { ap: -k, hp: -k }); },
  M02992: x => { if (!mostRace(x, '아티팩트')) return; const items = [...HC(x.me), ...HC(x.foe)].filter(c => x.card(c).t === 'I').length + [...x.A, ...x.B].filter(u => u.item).length, n = Math.min(4, items); if (!n) return;
    const L = born(x, '마인드돌', 'last'); x.addT(L, { ap: n, hp: n }, 'permanent'); const h = Math.floor(n / 2); if (h) x.add(race(x, '아티팩트', U(x)), { ap: h, hp: h }); },
  M02994: x => { const V = aff(x, '비슐로'), k = V.filter(u => x.d(u).race !== '드래곤').length; if (!k) return; x.addT(x.B.slice(0, 2), { ap: -k, hp: -k }, 'permanent'); const d = V.find(u => x.d(u).race === '드래곤'); if (d) x.addT([d], { ap: k, hp: k }, 'permanent'); },
});
Object.assign(P_, {
  // 필드의 마법·유닛·아이템·인첸트 수 합
  M02370: x => { let n = 0; for (const P of x.S.players) { n += P.field.filter(Boolean).length + P.field.filter(u => u?.item).length; for (const L of Object.values(P.ench || {})) n += L?.length || 0; }
    if (x.A.length && x.A.every(u => x.d(u).aff === '헬시리온')) n += x.A.length; x.pool(x.B, n, ['dp', 'hp']); },
  M02715: x => { const n = Math.min(10, x.grave(x.me, '헬크로스')); if (!n) return; const [u] = born(x, '불꽃의자매', 'last'); if (!u) return; u.base = { ...u.base, ap: n, hp: n }; setCost(u.card, n, { 불: n }, n); u.lv = n; },
  M02788: x => { const u = x.A.find(o => x.d(o).race === '버드'); if (!u) return; const c = u.card, at = x.d(u).at, cost = costOf(x, c), a = ys(x, c), m = ms(x, c); setCost(c, u.lv, m ? { [at]: m } : {}, cost.t); x.dmg(x.B.slice(0, 3), x.up(u), ['dp', 'hp']); },
});
// customApi는 지속기간을 카드 첫 행에서 가져오므로(n_turns:3, permanent 등) 그대로 두면 증감이 여러 턴 남는다.
// 모든 카드를 '이번 턴'으로 실행(영구는 addT 'permanent'·mods 'perm'으로 직접 지정).
const turnOnly = f => x => x.addT([null], { ap: () => { f(x); return 0; } }, 'n_turns:1');
export default Object.fromEntries(Object.entries(P_).map(([k, f]) => [k, turnOnly(f)]));
