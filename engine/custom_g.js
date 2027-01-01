import { putSk } from './custom_o2.js';
// G조: 피해·능력치·상태·이동 마법. 공용 함수는 이 파일 안(import 없음)
const S3 = ['ap', 'dp', 'hp'];
const all = (v, k = S3) => Object.fromEntries(k.map(s => [s, v]));
const U = P => P.field.filter(u => u && u.kind === 'U');          // 지금 필드 유닛(x.A/x.B와 달리 새로 읽음)
const A = x => U(x.me), B = x => U(x.foe);
const sum = (L, f) => L.reduce((n, u) => n + f(u), 0);
const maxBy = (L, f) => L.reduce((m, u) => m === undefined || f(u) > f(m) ? u : m, undefined);   // 같으면 앞쪽
const minBy = (L, f) => L.reduce((m, u) => m === undefined || f(u) < f(m) ? u : m, undefined);
const t1 = x => x.turn % 10, t10 = x => Math.floor(x.turn / 10) % 10;
const tri = (x, u) => x.raw(u, 'ap') < x.st(u, 'hp'), inv = (x, u) => x.raw(u, 'ap') > x.st(u, 'hp');   // 삼각형·역삼각형(확정)
const add = (x, L, spec) => x.addT(L, spec, 'n_turns:1');
const perm = (x, L, spec) => x.addT(L, spec, 'permanent');
// 값 지정(그 턴만). 값이 함수면 유닛별, 모두 계산한 뒤 적용
const floor0 = (k, n) => (k === 'hp' ? Math.max(0, n) : n);   // AP·DP는 음수 가능, HP만 0까지
function set(x, L, spec, until = 'turn') {
  const plan = L.map(u => [u, Object.entries(spec).map(([k, v]) => [k, floor0(k, typeof v === 'function' ? v(u) : v)])]);
  for (const [u, kv] of plan) {
    if (!x.live(u)) continue;
    for (const [k, v] of kv) { if (k === 'hp') u.dmg = 0; else if (k === 'ap') u.apDmg = 0; else u.dpDmg = 0; u.mods.push({ s: k, set: v, until }); }
    if (x.st(u, 'hp') <= 0) x.kill([u]);
  }
}
// 기호(그 턴만). v가 null이면 지금 값 기준
function sym(x, L, keys, mark, v = null, until = 'turn') {
  for (const u of L) if (x.live(u)) for (const k of keys) { const v0 = v != null ? v : x.raw(u, k); u.mods = u.mods.filter(m => m.s !== 'sym:' + k); u.mods.push({ s: 'sym:' + k, sym: mark, v: v0, until }); }
}
const rate = (x, L, d) => { for (const u of L) if (x.live(u)) u.mods.push({ s: 'rate', d, until: 'turn' }); };
const stun = (x, L) => x.status(L, '행동불능', 1);
const setLv = (u, n) => { if (u.lvBack == null) u.lvBack = u.lv; u.lv = Math.max(0, n); };      // 그 턴만
const acts = (x, L) => { for (const u of L) if (x.live(u)) { u.acted = false; if (u.st) u.st = u.st.filter(s => s.name !== '행동불능'); } };
const sync = x => x.toHand([]);                                     // 상성·오라 다시 계산
// ---- 소울: 속성 소울 n = 속성 n + 총 n (확정), at 없으면 무소울(총량)만 ----
function soul(box, n, at) { if (at) box.a[at] = Math.max(0, (box.a[at] || 0) + n); box.t += n; }
const now = (P, n, at) => { soul(P.soul, n, at); if (P.soul.t < 0) P.soul.t = 0; };
const nx = (P, n, at) => soul(P.nextSoul, n, at);
const spend = (P, at) => { const n = P.soul.a[at] || 0; P.soul.a[at] = 0; P.soul.t = Math.max(0, P.soul.t - n); return n; };
const drain = P => { const n = P.soul.t; P.soul.t = 0; P.soul.a = {}; return n; };
// ---- 카드 ----
const hc = P => P.hand.filter(Boolean);
const lvOf = (x, c) => c.lvOv ?? x.card(c).lv ?? 0;
const costOf = (x, c) => c.costOv || x.card(c).cost || { a: {}, t: x.card(c).lv || 0 };
const ys = (x, c) => Object.values(costOf(x, c).a || {}).reduce((n, v) => n + v, 0);
const ms = (x, c) => Math.max(0, costOf(x, c).t - ys(x, c));
const isT = (x, c, t) => x.card(c).t === t;
const hand1 = (x, P, f) => hc(P).find(c => f(x.card(c), c));
const hands = (x, P, f) => hc(P).filter(c => f(x.card(c), c));
const hU = (x, P) => hands(x, P, d => d.t === 'U');
const toss = (x, P, c) => { const i = P.hand.indexOf(c); if (i < 0) return false; P.hand[i] = null; P.grave.push(c); return true; };
const unhand = (P, c) => { const i = P.hand.indexOf(c); if (i < 0) return false; P.hand[i] = null; return true; };
// 핸드 능력치 변경(핸드에 있는 동안 + 낸 턴)
const hmod = (c, k, d) => { c.hm = [...(c.hm || []), { s: k, d }]; };
const hset = (c, k, v) => { c.hm = [...(c.hm || []), { s: k, set: v }]; };
const hbase = (x, c) => { const d = x.card(c), b = x.base(d); for (const m of c.hm || []) if (m.s in b) b[m.s] = m.set != null ? m.set : b[m.s] + m.d; return b; };
// 핸드 카드 레벨·소환 비용 변경. 증가는 at(속성 유소울) 또는 무소울, 감소는 무소울부터(최소 min)
function relv(x, c, d, at, min = 1) {
  const c0 = costOf(x, c), cost = { a: { ...c0.a }, t: c0.t };
  let lv = lvOf(x, c);
  if (d > 0) { if (at) cost.a[at] = (cost.a[at] || 0) + d; cost.t += d; lv += d; }
  else for (; d < 0 && lv > min; d++, lv--) { const n = Object.values(cost.a).reduce((p, q) => p + q, 0); if (cost.t <= n) { const k = Object.keys(cost.a).find(k => cost.a[k] > 0); if (k) cost.a[k]--; } cost.t = Math.max(0, cost.t - 1); }
  c.lvOv = lv; c.costOv = cost; delete c.lvPerm;
  return c;
}
// 소각장(발동 중인 자신 제외). 맨 위 = 배열 끝
const gv = (x, P, f) => P.grave.filter(c => c !== x.src && f(x.card(c), c));
const unG = (P, c) => { const i = P.grave.indexOf(c); if (i >= 0) P.grave.splice(i, 1); return i >= 0; };
const topG = (x, P, f, n = 1) => gv(x, P, f).reverse().slice(0, n);
const botG = (x, P, f, n = 1) => gv(x, P, f).slice(0, n);
const erase = (x, P, L) => { for (const c of L) unG(P, c); return L.length; };   // 소각·삭제 = 게임에서 제거
// ---- 필드 ----
const mslot = x => x.S.log.findLast(e => e.e === 'magic' && e.p === x.me.i)?.slot ?? -1;
// 이 마법 바로 다음 칸. 뒤에 카드가 있으면 한 칸씩 밀어 자리를 만듦(원작)
const nextSlot = x => { const s = mslot(x), F = x.me.field, i = F.findIndex((v, j) => !v && j > s); if (i < 0 || s < 0) return i; for (let j = i; j > s + 1; j--) { F[j] = F[j - 1]; F[j].slot = j; F[j - 1] = null; } return s + 1; };
const emptySlot = P => P.field.findIndex(v => !v);
const lastSlot = P => { const i = P.field.findLastIndex(Boolean) + 1; return i < P.field.length ? i : -1; };
// 필드 카드(유닛·마법)를 P의 slot으로 옮김
function move(x, u, P, slot) {
  const F = x.S.players[u.owner].field;
  if (slot < 0 || slot >= P.field.length || F[u.slot] !== u || P.field[slot]) return false;
  F[u.slot] = null; P.field[slot] = u; u.owner = P.i; u.slot = slot; sync(x); return true;
}
// 맨 뒤로(뒤에 있던 카드는 한 칸씩 당기고 마지막 카드 자리로 — 엔진의 move_card와 같은 방식)
function toBackF(x, u) {
  const F = x.S.players[u.owner].field;
  if (F[u.slot] !== u) return false;
  const last = F.findLastIndex(Boolean); if (u.slot === last) return true;
  for (let i = u.slot; i < last; i++) { F[i] = F[i + 1]; if (F[i]) F[i].slot = i; }
  F[last] = u; u.slot = last; sync(x); return true;
}
const swapSides = (x, a, b) => { const P = x.S.players[a.owner], Q = x.S.players[b.owner], i = a.slot, j = b.slot, po = a.owner, qo = b.owner; P.field[i] = b; b.owner = po; b.slot = i; Q.field[j] = a; a.owner = qo; a.slot = j; sync(x); };
// 지형
const rmLand = (x, P, i, to = 'grave') => { if (i < 0 || i >= P.back.length) return null; const [L] = P.back.splice(i, 1); if (to === 'grave') P.grave.push(L); else if (to === 'deck') P.deck.unshift(L); sync(x); return L; };
const item = (x, name) => x.idOf(name, 'I');
const equipN = (x, L, name) => { const id = item(x, name); if (id) for (const u of L) x.equip(u, id); };
const unequip = (x, u) => { const it = x.takeOff(u); if (!it) return null; sync(x); return it; };
// 필드 유닛 → P의 핸드(아이템은 주인의 소각장)
function move2hand(x, u, P) { const Q = x.S.players[u.owner]; if (Q.field[u.slot] !== u || hc(P).length >= x.S.opt.hand) return false; Q.field[u.slot] = null; if (u.item) Q.grave.push(u.item); x.addHand(P, u.card); sync(x); return true; }
// AP만 단계별로 깎고 남은 수치는 다음 유닛으로(기호는 증감 규칙대로)
function apPool(x, L, n) { for (const u of L) { if (n <= 0) break; if (!x.live(u)) continue; const k = Math.min(n, x.st(u, 'ap')); if (k > 0) { add(x, [u], { ap: -k }); n -= k; } } }
const hasSym = (u, k) => !!u.sym?.[k] || u.mods.some(m => m.s === 'sym:' + k);
// 원상태: 받은 데미지·상태·그 턴 변화를 지움(영구·장착·상성은 유지)
function restore(u) { u.st = []; u.dmg = u.apDmg = u.dpDmg = 0; u.stCoin = u.stCoinSet = null; u.mods = u.mods.filter(m => m.until === 'perm' || m.until === 'equip' || m.src === 'syn' || m.src === 'aura' || !!(u.item && m.src === u.item.id)); }
// 핸드 카드에 줄 기술 객체: 필드 유닛에 잠깐 부여해 만든 뒤 되돌림
function skillObj(x, u, name) { const old = u.gsk, seal = u.sealed; u.gsk = null; x.grant([u], name); const g = u.gsk; u.gsk = old; u.sealed = seal; return g ? { ...g, left: Infinity, src: null } : null; }
// 순속성 조건이 맞으면 제네럴마스터: 핸드 1번 카드가 (이 카드 레벨 + 남은 소울) 이하 레벨·같은 속성이면 소환
function gmaster(x, at) {
  if (!x.pureSoul(at)) return;
  const c = x.me.hand[0]; if (!c) return;
  const d = x.card(c), i = nextSlot(x); if (d.at !== at || lvOf(x, c) > x.srcLv() + x.me.soul.t || i < 0) return;
  if (d.t === 'M') { const tm = c.tmOv || d.tm; if (!(tm === '공방' || (tm === '공격') === x.attacking())) return; x.me.field[i] = { kind: 'M', card: c, owner: x.me.i, slot: i, lv: lvOf(x, c), acted: false, placedTurn: x.turn }; x.me.hand[0] = null; sync(x); }
  else if (d.t === 'U') { x.me.hand[0] = null; if (!x.make(d.n, 'next', 1, false, x.me.i, c.id)) x.me.hand[0] = c; }
}
const nHand = P => hc(P).length;
// 코인 개수 증감(x.coin은 0이나 10 이상에서 예외가 나므로 ±5로 자름: 코인 최대 5개)
const coinAdd = (x, L, n) => { const k = Math.max(-5, Math.min(5, n)); if (k) x.coin(L, k); };

export default {
  M00037: x => { if (x.me.back.length >= 2) nx(x.me, 3, '물'); },
  M00055: x => nx(x.me, x.S.opt.backfield - x.me.back.length, '대지'),
  M00057: x => { const a = x.A[0], e = x.B[0]; if (a && e) swapSides(x, a, e); },
  M00059: x => { const a = x.A.find(u => x.eq(u, '야수')); if (!a) return; const kv = Object.fromEntries(S3.map(k => [k, x.raw(a, k)])), sk = x.skill(a); x.kill([a]); if (x.live(a)) return; const n = A(x)[0]; if (n) { add(x, [n], kv); if (sk !== '일반공격') x.grant([n], sk); } },
  M00060: x => { const L = gv(x, x.me, d => d.t === 'U'); nx(x.me, erase(x, x.me, L)); },
  M00065: x => { for (const u of x.B.filter(u => x.st(u, 'hp') >= 6)) { const before = x.st(u, 'ap'); sym(x, [u], ['ap'], '★', 0); x.hp([u], Math.floor(Math.max(0, before) / 2)); } },
  M00066: x => { x.coinSet(x.B, 1); rate(x, x.B, -0.1); },
  M00070: x => { if (x.me.lp > 0) nx(x.me, x.me.lp % 2 ? 2 : 4, '암흑'); },
  M00076: x => { const c = hU(x, x.me)[0]; if (!c || hc(x.me).length < 2) return; const lv = lvOf(x, c); toss(x, x.me, c); x.hp(x.B, hc(x.me).length); const u = A(x).find(u => !u.item); if (lv >= 3 && u) equipN(x, [u], '스켈톤몸통'); },
  M00102: x => { const n = spend(x.me, '불'); x.pool([...x.B].reverse(), n, 'HP'); },
  M00105: x => { const a = x.A[0], e = x.B[0]; if (!a || !e) return; const n = x.up(a), h = x.st(e, 'hp'); x.hp([e], n); const d = h - (x.live(e) ? Math.max(0, x.st(e, 'hp')) : 0); if (d > 0) add(x, [a], { hp: d }); },
  M00113: x => { const e = x.B[0]; if (e && x.st(e, 'hp') <= 4 && move(x, e, x.me, lastSlot(x.me))) acts(x, [e]); },
  M00115: x => { const n = x.A.filter(u => x.eq(u, '마법') || x.eq(u, '장비')).length; if (!n) return; const L = x.A.filter(u => x.eq(u, '야수')); add(x, L, { ap: n, hp: n }); coinAdd(x, L, n); },
  M00119: x => { const n = spend(x.me, '숲'); if (n) { rate(x, x.A, 0.1 * n); rate(x, x.B, -0.1 * n); } },
  M00125: x => { const e = x.B[0]; if (e) sym(x, x.B, ['ap'], '★', x.st(e, 'ap')); },
  M00133: x => { for (const u of [...x.A, ...x.B]) x.breakItem(u); },
  M00155: x => { const e = x.B.at(-1); if (!e) return; if (hc(x.foe).length >= x.S.opt.hand) x.kill([e]); else { const c = e.card; x.toHand([e]); x.ungear(c, 'reset', x.foe); } },   // 그 턴만 바뀐 능력치와 아이템은 없어짐(원작)
  M00156: x => { const a = x.A.find(u => !u.item); if (a) setLv(a, 1); },
  M00160: x => { const s = x.A.find(u => x.eq(u, '장비') || x.eq(u, '마법')); if (!s) return; const L = x.A.filter(u => u !== s && x.eq(u, '야수')); set(x, L, { ap: x.raw(s, 'ap') }); const sk = x.skill(s); x.coinSet(L, x.coins(s)); x.grant(L, sk); },
  M00165: x => now(x.me, x.A.length * 2, '불'),
  M00166: x => { for (const u of x.A) setLv(u, u.lv + 2); },
  M00167: x => { const g = x.A.filter(u => x.d(u).n === '스톤골렘'); if (!g.length) return; x.hp(x.B.slice(0, g.length), 3); set(x, g, { dp: 0 }); },
  M00179: x => { const n = drain(x.me); if (x.B[0]) x.hp([x.B[0]], n); },
  M00180: x => { for (const k of ['불', '물', '숲', '금속', '대지', '빛', '암흑']) nx(x.me, 2, k); nx(x.me, 1); },
  M00181: x => { for (const u of x.B) if (x.eq(u, '야수')) u.eqOv = ['장비']; sync(x); },
  M00182: x => { const s = x.A[0]; if (!s) return; const L = x.A.slice(1, 3), sk = x.skill(s); x.coinSet(L, x.coins(s)); x.grant(L, sk); },
  M00185: x => { const n = x.me.soul.a.암흑 || 0; x.vanish([...x.A, ...x.B].filter(u => u.lv === n)); },
  M00186: x => { for (const [u, s] of [...x.A.map(u => [u, 1]), ...x.B.map(u => [u, -1])]) { const n = s * x.ilv(u); if (u.item && n) add(x, [u], { ap: n, hp: n }); } },
  M00187: x => { const a = x.A.find(u => x.eq(u, '마법')); if (!a) return; const lv = a.lv; x.kill([a]); if (x.live(a)) return; const L = B(x).filter(u => u.lv <= lv); add(x, L, { dp: 1 }); sym(x, L, ['ap'], '★', 0); },
  M00190: x => { const m = x.magics(x.foe)[0]; if (m) { m.acted = true; toBackF(x, m); } },
  M00194: x => { const before = x.A.length; x.vanish(x.A); const n = before - A(x).length; for (const c of botG(x, x.me, d => d.t === 'U', n)) { const i = emptySlot(x.me); if (i < 0) break; unG(x.me, c); x.make(x.card(c).n, 'empty', 1, false, x.me.i, c.id); } },
  M00198: x => { const L = x.A.filter(u => u.item); add(x, L, { dp: 1 }); x.grant(L, '돌진공격'); },
  M00202: x => { const a = x.A.find(u => u.item); if (!a) return; const it = a.item, L = x.B.filter(u => !u.item); if (!L.length) return; x.breakItem(a); x.regive(it, L); },
  M00205: x => { const n = x.me.lp % 10; add(x, x.A.slice(0, 2), { ap: n, hp: n }); x.me.lp = 0; },
  M00206: x => now(x.me, x.empty(x.me) * 2, '물'),
  M00209: x => x.coinSet(x.A, x.me.field.filter(Boolean).length),
  M00210: x => { const L = x.A.filter(u => x.eq(u, '야수')).slice(0, 2), e = maxBy(x.B, u => u.lv); if (!L.length || !e) return; x.hp([e], sum(L, u => x.st(u, 'ap'))); stun(x, L); },
  M00212: x => { const P = [0, 1].map(i => [x.A[i], x.B[i]]).filter(([a, e]) => a && e).map(([a, e]) => [a, e, x.st(a, 'hp'), x.st(e, 'hp')]); for (const [a, e, ha, he] of P) { add(x, [a], { ap: -he }); add(x, [e], { ap: -ha }); } },
  M00214: x => {
    const tamer = x.A.length && x.A.every(u => /^(야수조련|야수제압|야수숙련)$/.test(x.skill(u)));
    if (tamer) { const e = maxBy(x.B.filter(u => x.eq(u, '야수')), u => u.lv); if (e) move(x, e, x.me, nextSlot(x)); const o = maxBy(B(x).filter(u => !x.eq(u, '야수')), u => u.lv); if (o) x.status([o], '야수화', 3); return; }
    const a = x.A.find(u => x.eq(u, '장비')), e = a && x.B.find(u => x.eq(u, '야수') && u.lv <= a.lv); if (e) move(x, e, x.me, nextSlot(x)); },
  M00215: x => { const e = x.B.find(u => u.item), a = x.A.find(u => !u.item); if (!e || !a) return; const it = unequip(x, e); x.equip(a, it.id); },
  M00227: x => { const M = x.magics(x.me), n = sum(M, m => m.lv ?? x.card(m.card).lv ?? 0); x.hp(x.B, n); x.kill(M); },
  M00229: x => { const L = x.A.filter(u => x.eq(u, '장비') || x.eq(u, '마법')); sym(x, L, ['ap'], '★', 5); x.grant(L, '방어무시'); },
  M00230: x => { const L = topG(x, x.foe, d => d.t === 'U', 10).reverse(); for (const c of L) { unG(x.foe, c); x.me.grave.push(c); } },
  M00231: x => { const [a, b] = x.A.filter(u => x.eq(u, '장비') || x.eq(u, '마법')); if (a) set(x, [a], { hp: 1 }); if (b) equipN(x, [b], '심장관통단검'); },
  M00233: x => { const n = Math.min(x.A.length, x.empty(x.foe)), L = hands(x, x.foe, d => d.t === 'M').slice(0, n), F = x.foe.field;
    for (const c of L) { const at = F.findIndex(v => !v); if (at < 0) break; unhand(x.foe, c); for (let i = at; i > 0; i--) { F[i] = F[i - 1]; if (F[i]) F[i].slot = i; } F[0] = { kind: 'M', card: c, owner: x.foe.i, slot: 0, lv: lvOf(x, c), acted: false, placedTurn: x.turn }; } sync(x); },
  M00242: x => { add(x, x.A, { ap: 1, hp: 1 }); coinAdd(x, x.A, 1); rate(x, x.A, 0.1); },
  M00252: x => { const a = x.A[0]; if (!a) return; const lv = a.lv; x.kill([a]); if (x.live(a)) return; const e = B(x).find(u => u.lv === lv); if (e && move(x, e, x.me, lastSlot(x.me))) stun(x, [e]); },
  M00257: x => { const n = x.me.back.slice(5, 10).length; if (!n) return; rate(x, x.A, 0.05 * n); nx(x.me, n, '물'); },
  M00265: x => { for (const u of x.B) x.status([u], '천벌', u.lv % 2 ? 2 : 3); },
  M00274: x => { const c = botG(x, x.me, d => d.t === 'U' && d.lv >= 5)[0]; if (c && x.addHand(x.me, c)) unG(x.me, c); },
  M00284: x => now(x.me, Math.min(10, gv(x, x.me, d => d.t === 'I').length * 2), '숲'),
  M00289: x => x.grant(x.A.filter(u => u.lv <= 3 && (x.eq(u, '장비') || x.eq(u, '마법'))), '순화능력'),
  M00290: x => { for (const u of x.A) u.eqOv = ['장비']; sync(x); },
  M00291: x => { const a = x.A[0]; if (!a) return; const n = x.len(a); x.kill([a]); if (!x.live(a)) nx(x.me, n, '대지'); },
  M00295: x => { for (const u of x.B) setLv(u, u.slot + 1); },
  M00300: x => { const n = gv(x, x.me, d => d.t === 'U').length; erase(x, x.foe, topG(x, x.foe, () => true, n)); },
  M00304: x => { const n = x.me.lp; x.hp(x.B.slice(0, 2), n); x.me.lp = -1; },
  M00311: x => { const [a, b] = x.A; if (!a?.item || !b || b.item) return; const it = a.item; x.breakItem(a); x.regive(it, [b]); },
  M00312: x => { x.me.lp += x.empty(x.me); },
  M00314: x => { const n = x.me.soul.a.대지 || 0; sym(x, x.B.filter(u => u.lv <= n), S3, '▼'); },
  M00319: x => { const id = item(x, '글래스소드'), L = x.A.filter(u => !u.item && x.eq(u, '마법')); for (const u of L) x.equip(u, id); nx(x.me, -L.length); },
  M00326: x => { const c = hand1(x, x.me, d => d.t === 'L'); if (c && x.me.back.length < x.S.opt.backfield) { unhand(x.me, c); x.me.back.push(c); sync(x); } },
  M00327: x => { x.me.lp += Math.floor(spend(x.me, '물') / 2); },
  M00328: x => { const n = hc(x.me).length, yes = x.A.filter(u => u.lv <= n), no = x.A.filter(u => u.lv > n); add(x, yes, { ap: u => u.lv }); acts(x, yes); stun(x, no); },
  M00329: x => { const a = x.A.find(u => x.eq(u, '야수')); if (!a) return; let n = x.raw(a, 'ap') + x.st(a, 'hp'); const d = x.d(a); if (d.at === '숲' && (d.race === '비스트' || d.race === '애니멀')) n += a.lv; x.pool(x.B, n, ['dp', 'hp']); x.vanish([a]); },
  M00331: x => { const t = x.me.soul.t; let left = t; for (const [k, v] of Object.entries(x.me.soul.a)) { const n = Math.min(v, left); if (n > 0) { x.me.nextSoul.a[k] = (x.me.nextSoul.a[k] || 0) + n; left -= n; } } x.me.nextSoul.t += t; },
  M00334: x => { const e = x.B.find(u => u.item); if (!e) return; const n = x.ilv(e); x.breakItem(e); now(x.me, n, '금속'); },
  M00343: x => { const L = x.A.filter(u => x.d(u).race === '스켈톤'), k = erase(x, x.me, topG(x, x.me, d => d.t === 'U', L.length)); equipN(x, L.slice(0, k), '뼈곤봉'); },
  M00344: x => x.grant(x.A, '자폭공격'),
  M00345: x => stun(x, [...x.A, ...x.B].filter(u => u.lv % 2 === x.turn % 2)),
  M00346: x => { const n = drain(x.foe); if (x.B[0] && n) add(x, [x.B[0]], all(-n)); },
  M00353: x => { const L = x.B.filter(u => sum(S3, k => x.raw(u, k)) >= 13); set(x, L, { dp: 0 }); sym(x, L, ['ap'], '★', 0); },
  M00356: x => { const a = x.A[0]; if (!a) return; const eq = [...(x.d(a).eq || [])]; for (const u of x.B) u.eqOv = eq; sync(x); },
  M00361: x => { const n = x.me.soul.a.빛 || 0; for (const c of hands(x, x.me, (d, c) => d.t === 'U' && lvOf(x, c) === n)) { const i = emptySlot(x.me); if (i < 0) break; unhand(x.me, c); x.make(x.card(c).n, 'empty', 1, false, x.me.i, c.id); } },
  M00362: x => { for (const P of [x.me, x.foe]) erase(x, P, gv(x, P, d => d.t === 'U')); },
  M00365: x => { const m = x.magics(x.foe)[0]; if (!m) return; const lv = m.lv ?? x.card(m.card).lv ?? 0; if (move(x, m, x.me, nextSlot(x))) { m.acted = false; nx(x.me, -Math.floor(lv / 2)); } },
  M00366: x => { const c = hU(x, x.me)[0]; if (!c) return; const b = hbase(x, c), sk = x.card(c).sk || '일반공격'; toss(x, x.me, c); add(x, x.A, { ap: b.ap, hp: b.hp }); if (sk !== '일반공격') x.grant(x.A, sk); },
  M00371: x => nx(x.me, erase(x, x.foe, topG(x, x.foe, d => d.t === 'U', 5)), '금속'),
  M00372: x => { const a = x.A.find(u => x.eq(u, '야수')); if (!a) return; const n = x.coins(a); if (n) { x.dmg(x.B.slice(0, 2), n, ['dp', 'hp']); x.coinSet([a], 0); } },
  M00379: x => x.pool(x.B.filter(u => !x.eq(u, '야수')), x.me.soul.a.불 || 0, ['dp', 'hp']),
  M00382: x => { const n = sum(x.A, u => u.kills || 0); nx(x.me, n, '빛'); for (const u of x.A) u.kills = 0; },
  M00384: x => { const n = x.me.soul.t + x.foe.soul.t; now(x.me, n, '빛'); now(x.foe, n, '빛'); },
  M00388: x => { const mine = hand1(x, x.me, d => d.t === 'I'), foes = hand1(x, x.foe, d => d.t === 'I'); if (mine) toss(x, x.me, mine); if (!foes) return; toss(x, x.foe, foes); const a = x.A[0]; if (a) x.equip(a, foes.id); },
  M00389: x => { const n = erase(x, x.foe, topG(x, x.foe, d => d.t === 'U', 5)); if (n && x.B.length) x.hp([x.B.at(-1)], n); },
  M00393: x => { const n = drain(x.foe); if (n) add(x, x.A.slice(0, 2), { ap: n }); },
  M00398: x => { const a = x.A[0]; if (!a || hc(x.foe).length >= x.S.opt.hand) return; const col = (a.soulOv || a.card.costOv || x.d(a).cost || { a: {} }).a; if (!move2hand(x, a, x.foe)) return; for (const [k, v] of Object.entries(col)) now(x.foe, v, k); nx(x.me, 5, '암흑'); },
  M00402: x => { const n = hU(x, x.me).length; for (const P of [x.me, x.foe]) for (const c of hU(x, P).slice(0, n)) toss(x, P, c); },
  M00411: x => { const I = hands(x, x.me, d => d.t === 'I'); if (!I.length) return; const back = topG(x, x.me, d => d.t === 'U', I.length); for (const c of I) toss(x, x.me, c); for (const c of back) if (x.addHand(x.me, c)) unG(x.me, c); },
  M00413: x => { const i = x.me.back.findIndex(L => x.card(L).at === '대지'); if (i < 0) return; const [L] = x.me.back.splice(i, 1); x.foe.deck.unshift(L); sync(x); if (x.B[0]) x.kill([x.B[0]]); },
  M00415: x => { for (const u of [...x.A, ...x.B]) setLv(u, t1(x)); },
  M00416: x => coinAdd(x, x.A, x.me.soul.t),
  M00417: x => { const L = [...x.A, ...x.B]; if (!L.length) return; set(x, L, Object.fromEntries(S3.map(k => [k, Math.ceil(sum(L, u => x.raw(u, k)) / L.length)]))); },
  M00420: x => { const L = x.A.filter(u => x.skill(u).split('/').includes('자폭공격')); add(x, L, { ap: 1, dp: 1, hp: 2 }); rate(x, L, 0.2); },
  M00421: x => { const g = gv(x, x.me, d => d.t === 'U'), k = Math.floor(g.length / 2); x.me.lp += k; erase(x, x.me, topG(x, x.me, d => d.t === 'U', 2 * k)); },
  M00432: x => { if (!hc(x.me).some(c => isT(x, c, 'I'))) return; const n = Math.max(0, x.foe.lp); x.foe.lp -= n; x.me.lp += n; },
  M00433: x => { const e = x.B[0], a = x.A[0]; if (!e || !a) return; const n = x.coins(e); if (!n) return; x.coinSet([e], 0); coinAdd(x, [a], n); },
  M00435: x => { x.me.lp += erase(x, x.me, gv(x, x.me, d => d.t === 'L')); },
  M00439: x => { const c = hU(x, x.foe)[0]; if (!c || hc(x.me).length >= x.S.opt.hand) return; const lv = lvOf(x, c), col = { ...costOf(x, c).a }; unhand(x.foe, c); x.addHand(x.me, c); now(x.foe, lv); for (const [k, v] of Object.entries(col)) now(x.me, v, k); },
  M00442: x => { const n = sum(x.A, u => x.up(u)); nx(x.me, erase(x, x.me, topG(x, x.me, d => d.t === 'U', n))); },
  M00444: x => { x.foe.lp -= Math.min(Math.max(0, x.foe.lp), x.A.filter(u => x.eq(u, '장비')).length); },
  M00455: x => { const n = t1(x); if (!n) return; for (const u of x.B) { const a = Math.min(n, x.st(u, 'ap')); add(x, [u], { ap: -a, dp: -Math.min(n - a, x.st(u, 'dp')) }); } },
  M00450: x => x.grant(x.A.filter(u => x.raw(u, 'ap') <= 1), '서먼빅버드'),
  M00456: x => { for (const L of x.foe.back.filter(L => (x.card(L).lp || 0) >= 2)) if (x.addHand(x.foe, L)) x.foe.back.splice(x.foe.back.indexOf(L), 1); sync(x); },
  M00459: x => { const n = x.me.soul.a.빛 || 0; if (!n) return; for (const u of x.B) setLv(u, u.lv + n); for (const u of x.A) setLv(u, u.lv - n); },
  M00467: x => { const I = topG(x, x.me, d => d.t === 'I', 2); if (I.length < 2) return; erase(x, x.me, I); add(x, x.A, { dp: 1, hp: 1 }); rate(x, x.A, 0.15); },
  M00469: x => { const e = x.B.find(u => u.lv === 1 || u.lv === 2); if (!e || !move(x, e, x.me, lastSlot(x.me))) return; const n = e.lv; add(x, [e], all(1)); nx(x.me, -n); nx(x.foe, n); },
  M00472: x => { const L = x.A, k = u => x.kind(u); add(x, L, { ap: u => L.filter(v => k(v) !== k(u)).length, hp: u => L.filter(v => k(v) !== k(u)).length }); },
  M00473: x => { const c = hand1(x, x.me, d => d.t === 'L'); if (!c || hc(x.foe).length >= x.S.opt.hand) return; unhand(x.me, c); x.addHand(x.foe, c); x.coinSet(x.B, 0); },
  M00474: x => { const a = x.A[0], c = topG(x, x.foe, d => d.t === 'I')[0]; if (a && c) { unG(x.foe, c); x.equip(a, c.id); } },
  M00476: x => { const H = hU(x, x.foe), F = x.B; for (let i = 0; i < Math.min(H.length, F.length); i++) { const c = H[i], u = F[i], at = x.foe.hand.indexOf(c), old = u.card; if (at < 0) continue; x.morphTo(u, c.id); if (x.foe.field[u.slot] !== u) x.foe.hand[at] = old; } sync(x); },
  M00477: x => { const m = x.magics(x.foe)[0]; if (!m) return; const n = Math.floor((m.lv ?? x.card(m.card).lv ?? 0) / 2), f = L => x.card(L).at === '대지', k = x.me.back.filter(f).length; if (k < Math.max(1, n)) return; x.dropLands(x.me, f, n); x.kill([m]); },
  M00478: x => { const n = x.foe.back.length - x.me.back.length; if (n > 0) nx(x.foe, -n); },
  M00480: x => nx(x.me, x.foe.soul.t, '빛'),
  M00490: x => { const n = gv(x, x.me, () => true).length - x.foe.grave.length; if (n <= 0) return; erase(x, x.me, topG(x, x.me, () => true, n)); add(x, x.A, { ap: n }); },
  M00495: x => { const n = x.me.soul.a.물 || 0; stun(x, x.B.filter(u => u.lv === n)); },
  M00496: x => { const M = gv(x, x.me, d => d.t === 'M'), k = Math.min(Math.floor(M.length / 3), x.A.length); if (!k) return; erase(x, x.me, topG(x, x.me, d => d.t === 'M', 3 * k)); equipN(x, x.A.slice(0, k), '아쿠아마린'); },
  M00497: x => { const a = x.A[0], e = a && x.B.find(u => u.lv <= a.lv); if (e) swapSides(x, a, e); },
  M00499: x => { let k = 0; for (const L of x.foe.back.slice(-2)) if (x.addHand(x.foe, L)) { x.foe.back.splice(x.foe.back.indexOf(L), 1); k++; } if (k) { x.foe.lp += 2; sync(x); } },
  M00503: x => { const a = x.A[0]; if (a) x.coinSet(x.A, x.coins(a)); },
  M00504: x => { const P = x.A.map((a, i) => [a, x.B[i]]).filter(p => p[1]).map(([a, e]) => [a, e, x.skill(a), x.skill(e)]); for (const [a, e, sa, se] of P) { x.grant([a], se); x.grant([e], sa); } },
  M00505: x => { const f = L => (x.card(L).lp || 0) >= 1, n = x.me.back.filter(f).length - x.foe.back.filter(f).length; if (n > 0) x.hp(x.B, n); },
  M00507: x => { for (const u of x.B) x.hp([u], u.slot + 1); },
  M00511: x => { for (const u of x.A) if (u.kills) setLv(u, u.lv + u.kills); },
  M00513: x => { const L = x.A.filter(u => !x.eq(u, '야수')); x.status(L, '야수화', 3); add(x, L, { ap: 1 }); },
  M00515: x => { [x.me.lp, x.foe.lp] = [x.foe.lp, x.me.lp]; },
  M00517: x => { const a = x.A[0]; if (!a) return; const h = x.st(a, 'hp'), c = hand1(x, x.foe, (d, c) => d.t === 'M' && lvOf(x, c) <= h), i = lastSlot(x.me); if (!c || i < 0) return;
    const joker = [...hc(x.me).filter(c => isT(x, c, 'U')).map(c => x.card(c)), ...x.A.map(u => x.d(u))].every(d => d.aff === '조커'); unhand(x.foe, c); x.me.field[i] = { kind: 'M', card: c, owner: x.me.i, slot: i, lv: lvOf(x, c), acted: true, placedTurn: x.turn }; sync(x); if (!joker) x.kill([a]); },
  M00518: x => { const m = x.magics(x.foe)[0]; if (!m) return; const n = m.lv ?? x.card(m.card).lv ?? 0, g = topG(x, x.me, () => true, n); if (g.length < n) return; erase(x, x.me, g); x.kill([m]); },
  M00523: x => { for (const [P, k] of [[x.me, hc(x.me).length], [x.foe, x.handEmpty(x.foe)]]) for (let i = 0; i < k; i++) { const g = topG(x, P, () => true, 5); if (g.length < 5) break; const [top, ...rest] = g; unG(P, top); P.deck.unshift(top); erase(x, P, rest); } },
  M00525: x => { const n = x.me.soul.a.물 || 0; equipN(x, x.B.filter(u => u.lv === n), '병속의배'); },
  M00526: x => { const L = x.A.filter(u => x.d(u).at === '숲'), k = u => x.A.filter(v => x.kind(v) === x.kind(u)).length; add(x, L, { ap: k, hp: k }); x.grant(L, '일반공격'); },
  M00529: x => { const a = hU(x, x.me)[0], e = hU(x, x.foe)[0]; if (a && lastSlot(x.foe) >= 0) { unhand(x.me, a); x.make(x.card(a).n, 'last', 1, false, x.foe.i, a.id); } if (e && lastSlot(x.me) >= 0) { unhand(x.foe, e); x.make(x.card(e).n, 'last', 1, false, x.me.i, e.id); } },
  M00531: x => { x.me.lp += x.A.length; },
  M00539: x => { const n = x.me.field.filter(Boolean).length + x.selfOut(), k = erase(x, x.foe, topG(x, x.foe, d => d.t === 'U', n)); if (k) rate(x, x.A, 0.1 * k); },
  M00541: x => { const c = hand1(x, x.me, d => d.t === 'U' && (d.eq || []).includes('마법')); if (!c) return; const n = hbase(x, c).ap; toss(x, x.me, c); x.pool(x.B, n, 'HP'); },
  M00545: x => { const L = x.A.filter(u => u.lv === 1 || u.lv === 2); if (!L.length) return; stun(x, L); sym(x, L, ['hp'], '★'); add(x, x.A.filter(u => !L.includes(u)), { ap: L.length }); },
  M00546: x => { const a = x.A[0]; if (!a) return; const L = [...x.A, ...x.B].filter(u => x.kind(u) !== x.kind(a)); x.hp(L, L.length); },
  M00548: x => { const k = erase(x, x.foe, topG(x, x.foe, d => d.t === 'U', x.A.length)); if (k) for (const u of x.A) setLv(u, u.lv + k); },
  M00553: x => { const c = hand1(x, x.me, d => d.t === 'U' && (d.eq || []).includes('야수')); if (!c) return; const k = Math.floor(lvOf(x, c) / 2); toss(x, x.me, c); equipN(x, x.A.slice(0, k), '사자의가죽'); },
  M00555: x => { const e = x.B[0], a = x.A[0]; if (!e || !a || e.lv > x.coins(a)) return; if (move(x, e, x.me, lastSlot(x.me))) coinAdd(x, [a], -e.lv); },
  M00557: x => { const n = x.me.soul.a.빛 || 0; if (x.B.length < 2) return; x.toHand([x.B[0], x.B.at(-1)].filter(u => u.lv <= n)); },
  M00558: x => now(x.me, sum(x.A, u => x.colored(u)), '빛'),
  M00560: x => { const n = x.A.length; add(x, [...x.A, ...x.B.slice(0, n)], { dp: u => -x.len(u) }); },
  M00564: x => { const k = erase(x, x.foe, topG(x, x.foe, d => d.t === 'U', x.empty(x.me))); if (k) add(x, x.A, { ap: k }); },
  M00570: x => { const n = x.empty(x.me), e = x.B.find(u => x.eq(u, '야수') && u.lv <= n); if (e) move(x, e, x.me, lastSlot(x.me)); },
  M00575: x => { const m = x.magics(x.foe)[0]; if (!m || !x.B.length) { x.give(x.foe, '매직리플렉팅'); return; } x.dmg(x.B, x.len(m), ['dp', 'hp']); },
  M00578: x => { const P = x.A.map(u => [u, x.coins(u)]); x.coinSet(x.A, 0); for (const [u, n] of P) if (n) add(x, [u], { ap: n }); },
  M00584: x => { const a = x.A.find(u => u.lv === 1 || u.lv === 2); if (!a) return; const n = x.len(a), e = x.B.find(u => x.len(u) === n); if (e) x.kill([e, a]); },
  M00585: x => { const a = x.A[0]; if (a) { x.me.lp = a.kills || 0; a.kills = 0; } },
  M00586: x => { const a = x.A.find(u => !u.acted && !x.stun(u)), c = hU(x, x.me)[0]; if (a && c) set(x, [a], hbase(x, c)); },
  M00590: x => { const L = x.B.filter(u => x.raw(u, 'ap') >= 6), o = new Map(L.map(u => [u, S3.map(k => x.raw(u, k))])); set(x, L, { ap: u => o.get(u)[2], dp: u => o.get(u)[0], hp: u => o.get(u)[1] }); },
  M00598: x => { const L = x.B.filter(u => x.raw(u, 'ap') + x.raw(u, 'dp') <= x.st(u, 'hp')), n = x.me.lp; if (n > 0) { add(x, L, all(-n)); x.me.lp = 0; } },
  M00601: x => { for (const u of x.B.filter(u => !u.item && u.kills)) { const n = 2 * u.kills; u.kills = 0; add(x, [u], { ap: -n, hp: -n }); } },
  M00603: x => { const k = erase(x, x.me, topG(x, x.me, () => true, x.empty(x.me))); if (k) add(x, x.A, { ap: k, hp: k }); },
  M00610: x => { for (const u of x.B) sym(x, [u], ['ap'], '★', u.lv); },
  M00611: x => { const L = x.A.filter(u => x.eq(u, '야수')); add(x, L, { dp: L.length }); x.grant(L, '돌진공격'); },
  M00613: x => { const L = x.me.back[0]; if (L && x.addHand(x.me, L)) { x.me.back.shift(); x.me.lp += 3; sync(x); } },
  M00614: x => acts(x, x.A.filter(u => u.item)),
  M00618: x => { for (const u of x.B) setLv(u, u.lv + 2); add(x, x.B, { ap: -2, dp: -1 }); },
  M00619: x => { const n = x.A.length + x.B.length; x.dmg([...x.A, ...x.B].filter(u => !u.item), n); },
  M00623: x => { let n = 0; x.me.hand.forEach((c, i) => { if (c && lvOf(x, c) === i + 1) n++; }); if (x.attacking()) x.hp(x.B, Math.ceil(n * 1.5)); else if (x.pureSoul('암흑') && n) add(x, x.A, { dp: n, hp: n }); },
  M00624: x => { if (x.attacking()) { if (x.pureSoul('불')) x.hp(x.B, Math.min(5, new Set([...hc(x.me), ...hc(x.foe)].map(c => x.card(c).t)).size + 1)); return; } const L = [...x.me.field, ...x.foe.field].filter(Boolean); if (L.length % 10 === t1(x)) { x.vanish(L.filter(u => u.kind === 'U')); x.kill(L.filter(u => u.kind === 'M')); } },
  M00626: x => { if (x.attacking()) x.hp(x.B.slice(0, 2), Math.ceil(sum(x.A, u => x.st(u, 'ap')) / 2)); else if (x.pureSoul('숲') && x.A.length) add(x, x.B, all(-x.A.length)); },
  M00627: x => { if (x.attacking()) { if (x.pureSoul('금속') && x.A[0]) x.pool(x.B, x.st(x.A[0], 'ap'), ['dp', 'hp']); } else for (const u of x.B) add(x, [u], { ap: u.slot - 5, hp: u.slot - 5 }); },
  M00628: x => { if (x.attacking()) { const n = x.handEmpty(x.me), t = x.foe.field[n - 1]; if (!t) return; const c = t.kind === 'U' ? (t.soulOv || t.card.costOv || x.d(t).cost) : (t.card.costOv || x.card(t.card).cost), y = Object.values(c?.a || {}).reduce((p, q) => p + q, 0); if (t.kind === 'U') x.vanish([t]); else x.kill([t]); x.phys(B(x), y); } else if (x.pureSoul('대지')) x.kill(x.foe.field.filter(Boolean).slice(1, -1).filter(v => v.kind === 'U')); },   // 맨 앞·맨 뒤는 마법까지 포함한 칸 기준(12-25 원작 확인)
  M00630: x => { if (!x.B.length) return; const L = Math.max(...x.B.map(u => u.lv)), k = Math.ceil(L / 2), g = topG(x, x.me, () => true, k); if (g.length < k) return; erase(x, x.me, g); x.pool(x.B, L, 'HP'); },
  M00639: x => { const n = x.empty(x.me) + x.empty(x.foe); set(x, x.B.filter(u => u.lv > n), { ap: n, hp: n }); },
  M00640: x => { const e = x.B[1]; if (e) equipN(x, x.A.filter(u => u.lv < e.lv), '만년설삼'); },
  M00647: x => { const a = x.A[0]; if (!a) return; const passed = x.A.slice(1); if (!toBackF(x, a)) return; acts(x, [a]); if (passed.length) add(x, [a], { ap: passed.length }); stun(x, passed); },
  M00658: x => { const L = hU(x, x.foe); for (const c of L) { const up = x.handUp(c), at = x.card(c).at; relv(x, c, 1, at && at !== '없음' && at !== '무' ? at : undefined); x.setHandUp(c, up); }   // 자기 속성 유소울이 늚(원작)
    if (L.length) { nx(x.me, L.length); nx(x.foe, L.length); } },
  M00665: x => { const c = topG(x, x.me, d => d.t === 'U' && d.at !== '금속')[0]; if (!c) return; const y = ys(x, c), t = costOf(x, c).t, up = x.card(c).up || 0; if (!x.addHand(x.me, c)) return; unG(x.me, c); c.costOv = { a: y ? { 금속: y } : {}, t }; nx(x.me, Math.min(3, up)); },
  M00667: x => { const n = x.me.back.length + x.foe.back.length - hc(x.me).length - hc(x.foe).length; if (n > 0) apPool(x, x.B, n); },   // 핸드가 더 많으면 효과 없음
  M00669: x => { if (x.A.length + x.B.length !== 7) return; rate(x, x.A, 0.5); for (const c of hU(x, x.me)) hmod(c, 'rate', 0.5); },
  M00674: x => { const k = x.B.find(u => u.kills)?.kills; if (k) add(x, x.B.slice(0, 3), { dp: -k }); },
  M00678: x => { const e = maxBy(x.B, u => x.len(u)); if (e && x.st(e, 'hp') > x.raw(e, 'ap') && move(x, e, x.me, lastSlot(x.me))) stun(x, [e]); },
  M00679: x => { for (const c of hands(x, x.foe, (d, c) => d.t === 'M' && (c.tmOv || d.tm) === '공격')) { c.tmOv = '방어'; c.costAdd = (c.costAdd || 0) + 1; } },
  M00682: x => { for (const u of [...x.A, ...x.B]) { const n = x.colored(u); if (!n) continue; setLv(u, u.lv + n); nx(x.S.players[u.owner], -n); } },
  M00685: x => { if (!x.A.length) return; const a = sum(x.A, u => u.kills || 0), b = sum(x.B, u => u.kills || 0); if (a === b) return; const e = maxBy(a > b ? x.A : x.B, u => u.lv); if (e) x.toHand([e]); },
  M00686: x => { const c = hand1(x, x.foe, d => d.t === 'I'), a = x.A[0]; if (c && a) x.equip(a, c.id); },
  M00692: x => { const n = hands(x, x.foe, d => d.t === 'M').length; for (const c of hU(x, x.foe).slice(0, n)) { hset(c, 'ap', 1); hset(c, 'dp', 0); hset(c, 'hp', 1); } },   // DP도 0(원작)
  M00695: x => { const n = sum(x.foe.back, L => { const p = x.card(L).prod; return p ? Math.max(0, p.t) : 0; }) - x.foe.back.length; let k = 0; for (; k < n && x.foe.back.length && x.me.back.length < x.S.opt.backfield; k++) x.me.back.push(x.foe.back.shift()); if (k) sync(x); },
  M00696: x => { const T = hands(x, x.me, (d, c) => d.t === 'U' && lvOf(x, c) <= 3), G = topG(x, x.me, d => d.t === 'U', T.length); G.forEach((g, i) => { const b = x.base(x.card(g)); for (const k of S3) hset(T[i], k, b[k]); }); erase(x, x.me, G); },
  M00697: x => { const n = sum(x.A, u => u.kills || 0); if (!n) return; for (const c of hU(x, x.me)) hmod(c, 'hp', n); for (const u of x.A) u.kills = 0; },
  M00701: x => { const a = x.A[0]; if (!a) return; const n = x.empty(x.foe); if (n) add(x, [a], { dp: n }); x.grant([a], '재생능력'); },
  M00710: x => { const n = x.B.length * 5; if (!n) return; coinAdd(x, x.B, -n); coinAdd(x, x.A, n); },
  M00712: x => { const a = x.A[0]; if (a) { const d = x.st(a, 'dp'), h = x.st(a, 'hp'); set(x, [a], { dp: h, hp: d }); } },
  M00715: x => { const G = topG(x, x.foe, d => d.t === 'U', 2); if (!G.length) return; let n = sum(G, c => lvOf(x, c)); erase(x, x.foe, G); for (const u of x.B) { if (n <= 0) break; const a = Math.min(n, x.st(u, 'ap')); if (a) add(x, [u], { ap: -a }); n -= a; const h = Math.min(n, x.st(u, 'hp')); if (h) x.hp([u], h); n -= h; } },
  M00717: x => { const a = x.A[0]; if (!a) return; const n = x.coins(a); x.coinSet(x.B.filter(u => u.lv <= a.lv), n); for (const c of hands(x, x.foe, (d, c) => d.t === 'U' && lvOf(x, c) <= a.lv)) for (const k of S3) { const have = x.S.cards[c.id].coin?.split('/')[S3.indexOf(k)].match(/C(\d)/); if (have) hmod(c, 'coin_' + k, n - +have[1]); } },
  M00722: x => { const n = x.handEmpty(x.foe); if (n > 0) for (const c of hU(x, x.foe)) hset(c, 'hp', n); },
  M00723: x => { const L = x.B.filter(u => ['ap', 'dp'].some(k => hasSym(u, k))), n = new Map(L.map(u => [u, x.st(u, 'ap')])); add(x, L, { hp: u => -n.get(u) }); },
  M00725: x => { const n = Math.min(x.me.back.length, x.foe.back.length, 10); for (let i = 5; i < n; i++) [x.me.back[i], x.foe.back[i]] = [x.foe.back[i], x.me.back[i]]; sync(x); },
  M00726: x => { const n = x.me.soul.t; if (!n) return; stun(x, [...x.A, ...x.B].filter(u => x.eq(u, '장비') || x.eq(u, n % 2 ? '야수' : '마법'))); },
  M00727: x => { const a = x.A[0], c = hU(x, x.foe)[0]; if (!a || !c || lvOf(x, c) >= a.lv) return; const i = lastSlot(x.me); if (i < 0) return; unhand(x.foe, c); x.make(x.card(c).n, 'last', 1, false, x.me.i, c.id); const u = x.me.field[i]; if (u) stun(x, [u]); stun(x, [a]); },
  M00728: x => { for (const c of hU(x, x.foe).slice(0, x.handEmpty(x.me))) { const b = hbase(x, c); for (const k of S3) hset(c, k, Math.ceil(b[k] / 2)); } },
  M00733: x => { let n = sum(x.B, u => x.st(u, 'dp')); if (n > 0 && x.only(d => d.aff === '가드')) n += 2; add(x, x.A, { hp: n }); set(x, x.B, { dp: 0 }); },
  M00735: x => { for (const u of x.B) { set(x, [u], { hp: u.lv }); sym(x, [u], ['hp'], '▼', u.lv); } },
  M00740: x => { const P = [...x.A, ...x.B].map(u => [u, x.coins(u)]).filter(p => p[1]); x.coinSet(P.map(p => p[0]), 0); for (const [u, n] of P) add(x, [u], { dp: -n }); },
  M00741: x => { const e = x.B[0]; if (!e) return; const n = x.coins(e); if (!n) return; x.coinSet([e], 0); nx(x.me, n); nx(x.foe, n); },
  M00743: x => { const a = x.A[0]; if (!a) return; const s = a.slot, d = x.raw(a, 'dp'); x.kill([a]); if (x.live(a)) return; const e = B(x).find(u => x.raw(u, 'dp') === d); if (e) move(x, e, x.me, s); },
  M00744: x => { let n = x.me.soul.t + x.foe.soul.t; if (!n) return; for (const u of (n % 2 ? x.A : x.B)) add(x, [u], all(-n)); },
  M00745: x => { const na = x.A.length, nb = x.B.length; for (const [P, n] of [[x.me, nb], [x.foe, na]]) { const c = hU(x, P)[0]; if (c && n > 0) { const at = x.card(c).at; c.costOv = { a: at && at !== '무' && at !== '없음' ? { [at]: n } : {}, t: n }; c.lvOv = n; c.lvPerm = true; x.setHandUp(c, 0); } } },   // 소울이 모두 자기 속성으로 바뀜(원작)
  M00751: x => { const P = x.A.map((a, i) => [a, x.B[i]]).filter(p => p[1]).map(([a, e]) => [a, e, x.st(a, 'ap'), x.st(e, 'ap')]); for (const [a, e, va, ve] of P) { set(x, [a], { ap: ve }); set(x, [e], { ap: va }); } },
  M00755: x => { const L = x.B, v = L.map(u => x.st(u, 'ap')); for (let i = 1; i < L.length; i++) add(x, [L[i - 1]], { hp: -v[i] }); },
  M00756: x => { const n = hc(x.foe).length, a = x.handEmpty(x.me), b = hc(x.me).length; const L = x.B.filter(u => u.slot + 1 === a || u.slot + 1 === b); x.hp(L, n); },
  M00757: x => { for (const u of x.B.filter(u => S3.some(k => hasSym(u, k)))) { const n = x.coins(u); if (n) add(x, [u], { ap: -n, hp: -n }); } },
  M00761: x => { if (x.me.soul.t + x.foe.soul.t <= 0) return; const n = drain(x.me) + drain(x.foe); x.hp(x.B, n); x.land(x.me); },
  M00762: x => { const n = x.empty(x.foe), m = x.B.length; if (!n) return; x.kill([x.A, x.B].flatMap(L => L.filter(u => u.lv <= m).slice(0, n))); },
  M00763: x => { const e = x.B[0], a = x.A[0]; if (!e || !a) return; const n = x.coins(e); if (!n) return; x.coinSet([e], 0); add(x, [a], { hp: n }); },
  M00767: x => { const n = x.empty(x.foe); for (const u of x.B.filter(u => x.skill(u) !== '일반공격')) x.dmg([u], n + u.slot + 1, ['dp', 'hp']); },
  M00770: x => { const front = (from, c) => { unhand(from, c); const F = from.field, at = F.findIndex(v => !v); if (at < 0) { from.grave.push(c); return; } for (let i = at; i > 0; i--) { F[i] = F[i - 1]; if (F[i]) F[i].slot = i; } F[0] = { kind: 'M', card: c, owner: from.i, slot: 0, lv: lvOf(x, c), acted: false, placedTurn: x.turn }; };
    for (const P of [x.me, x.foe]) { const c = hand1(x, P, d => d.t === 'M'); if (c && x.empty(P)) front(P, c); } sync(x); const n = x.foe.soul.t; x.kill([...x.magics(x.me), ...x.magics(x.foe)].filter(m => n === 0 || (m.lv ?? x.card(m.card).lv) % 2 === n % 2)); },
  M00778: x => stun(x, x.B.filter(u => hasSym(u, 'ap'))),
  M00780: x => { for (const P of [x.me, x.foe]) { const L = hc(P); if (!L.length) continue; for (const c of L) unhand(P, c); P.deck.push(...L); x.S.rng.shuffle(P.deck); } },
  M00783: x => { for (const u of x.A.slice(0, 2)) if ((u.slot + 1) % 2 === u.lv % 2) sym(x, [u], ['hp'], '▲'); },
  M00790: x => { const e = x.B[0]; if (!e) return; const ap = x.st(e, 'ap'), h = Math.ceil(x.st(e, 'hp') / 2); add(x, x.B, { ap: -ap }); x.hp(x.A, h); },
  M00792: x => { const G = gv(x, x.me, d => d.t === 'M'); if (!G.length) return; x.hp(x.B.slice(0, 2).filter(u => !x.eq(u, '마법')), G.length); erase(x, x.me, G); },
  M00794: x => { const m = x.magics(x.foe)[0]; if (!m) return; let n = Math.abs((m.lv ?? x.card(m.card).lv ?? 0) - x.len(m.card)); x.kill([m]); if (x.foe.back.length <= 5) n = Math.ceil(n / 2); x.dropLands(x.foe, () => true, n); },
  M00796: x => { const n = Math.ceil(sum(x.B.filter(u => tri(x, u)), u => u.lv) / 2); if (n) nx(x.me, n, '숲'); },
  M00799: x => { for (const c of hU(x, x.me)) hmod(c, 'rate', 0.2); for (const c of hU(x, x.foe)) hmod(c, 'rate', -0.2); },
  M00803: x => { for (const u of [...x.A, ...x.B]) { const n = x.coins(u); if (n) set(x, [u], { ap: n, hp: n }); } },
  M00804: x => { const e = x.B.find(u => u.item); if (!e) return; const n = x.ilv(e), a = x.A.find(u => u.lv === n); if (!a) return; const s = a.slot, F = x.me.field, i = lastSlot(x.me); const id = a.card.id; const it = unequip(x, e); if (move(x, e, x.me, i)) { x.morphTo(e, id); const u = x.me.field[i]; if (u && it) u.item = it; sync(x); } else e.item = it; },
  M00812: x => { let n = 0; for (const u of x.B) { restore(u); n++; } const a = x.A[0]; if (a && n) add(x, [a], { hp: n }); },
  M00813: x => { const c = topG(x, x.me, d => d.t === 'U')[0]; if (!c) return; const n = x.len(c); erase(x, x.me, [c]); const e = x.B.find(u => x.len(u) === n); if (!e) return; x.kill([e]); if (!x.live(e)) erase(x, x.me, topG(x, x.me, () => true, n)); },
  M00820: x => { const n = drain(x.foe); if (n) x.dmg(x.B, n); },
  M00824: x => { const L = x.B.filter(u => x.eq(u, '야수')); if (L.length < 2) return; const e = maxBy(L, u => u.lv), R = L.filter(u => u !== e), kv = Object.fromEntries(S3.map(k => [k, sum(R, u => x.st(u, k))])); add(x, [e], kv); x.kill(R); },
  M00829: x => { const n = x.me.lp; x.kill(x.B.filter(u => x.len(u) === n)); x.me.lp = 0; },
  M00830: x => { const P = x.A.map((a, i) => [a, x.B[i]]).filter(([a, e]) => e && x.kind(a) !== x.kind(e)).map(([a, e]) => [a, e, Math.abs(x.st(a, 'ap') - x.st(e, 'ap')), Math.abs(x.st(a, 'hp') - x.st(e, 'hp'))]); for (const [a, e, p, h] of P) add(x, [a, e], { ap: p, hp: h }); },
  M00832: x => { const n = x.foe.soul.t, L = x.me.hand.map((c, i) => c ? i : -1).filter(i => i >= 0); if (!n || !L.length) return; const c = x.me.hand[L[(n - 1) % L.length]], i = nextSlot(x); if (i < 0) return; if (isT(x, c, 'U')) { unhand(x.me, c); x.make(x.card(c).n, 'next', 1, false, x.me.i, c.id); } else if (isT(x, c, 'M')) { unhand(x.me, c); x.me.field[i] = { kind: 'M', card: c, owner: x.me.i, slot: i, lv: lvOf(x, c), acted: false, placedTurn: x.turn }; sync(x); } },
  M00833: x => { if (x.me.field.filter(Boolean).length + x.selfOut() === x.foe.field.filter(Boolean).length) nx(x.me, 13, '빛'); },
  M00837: x => { const n = x.me.soul.t; for (const c of hands(x, x.foe, (d, c) => (d.t === 'U' || d.t === 'M') && lvOf(x, c) === n)) toss(x, x.foe, c); for (const c of hands(x, x.me, (d, c) => d.t === 'I' && lvOf(x, c) === n || d.t === 'L' && n === 0)) toss(x, x.me, c); const k = x.grave(x.me, '이블익스플로'); const e = x.B.find(u => u.lv === k); if (e) x.kill([e]); },
  M00839: x => equipN(x, x.A.filter(u => u.item), '루비소드'),
  M00842: x => { const e = x.B[0]; if (!e) return; const sk = x.skill(e); if (sk === '일반공격') return; const g = skillObj(x, e, sk); if (g) for (const c of hU(x, x.me)) c.gsk = { ...g }; },
  M00846: x => { const e = x.B.find(u => u.item && x.ilv(u) % 2 === u.lv % 2); if (!e) return; const a = x.A[0], it = e.item; x.kill([e]); if (a && !a.item && !x.live(e)) x.regive(it, [a]); },
  M00847: x => { const L = x.me.hand; let n = 0; for (let i = 0; i + 1 < L.length; i++) { if (!L[i] || !L[i + 1] || x.len(L[i + 1]) !== x.len(L[i]) + 1) break; n = i + 2; } if (n) { add(x, x.A, { ap: n }); add(x, x.B, { dp: -n }); } },
  M00848: x => { const L = [...x.A, ...x.B].map(u => [u, x.coins(u)]); for (const [u, n] of L) if (n === 1 || n === 2) x.coinSet([u], 0); else if (n >= 3) x.coinSet([u], 5); },
  M00849: x => { const T = x.B.filter(u => tri(x, u)), I = x.B.filter(u => inv(x, u)), v = new Map(x.B.map(u => [u, [x.st(u, 'ap'), x.st(u, 'hp')]])); set(x, T, Object.fromEntries(S3.map(k => [k, u => x.part(u, k, 3, Math.floor)]))); set(x, I, { ap: u => v.get(u)[1], hp: u => v.get(u)[0] }); },
  M00853: x => { const n = hc(x.foe).length; for (const u of x.B.slice(0, x.handEmpty(x.foe))) sym(x, [u], ['ap'], '★', n); },
  M00854: x => { for (const u of x.B) rate(x, [u], -0.05 * x.coins(u)); for (const u of x.A) rate(x, [u], 0.05 * x.coins(u)); },
  M00863: x => { let n = 0; for (const u of x.A) if (x.coins(u)) { coinAdd(x, [u], -1); n++; } if (n) nx(x.foe, -n); },
  M00865: x => apPool(x, x.B, hc(x.foe).length * x.handEmpty(x.me)),
  M00876: x => equipN(x, [...x.A, ...x.B].filter(u => !u.item), '일만sp'),
  M00878: x => { const n = t1(x); for (const c of hands(x, x.me, (d, c) => d.t === 'U' && x.len(c) === n)) { const i = emptySlot(x.me); if (i < 0) break; unhand(x.me, c); x.make(x.card(c).n, 'empty', 1, false, x.me.i, c.id); const u = x.me.field[i]; if (u) stun(x, [u]); } },
  M00879: x => { const e = x.B[0]; if (e) x.coinSet(x.A, x.coins(e)); },
  M00880: x => { for (const u of [...x.A, ...x.B].filter(u => x.eq(u, '장비') || x.eq(u, '마법'))) equipN(x, [u], u.kills ? '본소드' : '입실론소드'); },
  M00881: x => { const n = [...hU(x, x.me), ...hU(x, x.foe)].filter(c => (x.card(c).sk || '일반공격') !== '일반공격').length; if (n) add(x, [...x.A, ...x.B].filter(u => !x.eq(u, '마법')), { dp: -n }); },
  M00885: x => { const c = hand1(x, x.me, (d, c) => d.t === 'M' && lvOf(x, c) <= 7); if (!c) return; const n = lvOf(x, c); toss(x, x.me, c); x.B.forEach((u, i) => x.hp([u], n - i)); },
  M00886: x => { const lv = x.srcLv(); nx(x.me, lv); if (!x.ncsCast() && x.src && (x.me.field.filter(Boolean).length + x.selfOut()) % 2 === lv % 2 && x.addHand(x.me, x.cardAt(x.src.id, lv + 1))) unG(x.me, x.src); },
  M00890: x => { const n = x.A.filter(u => x.skill(u) !== '일반공격').length; if (n) add(x, x.A, { ap: n }); sym(x, x.A, ['ap'], '▲'); },
  M00892: x => { for (const c of hU(x, x.me)) { for (const k of S3) hmod(c, k, 1); hmod(c, 'rate', 0.1); } },
  M00895: x => { const G = gv(x, x.foe, d => d.t === 'M'); if (!G.length) return; if (x.B[0]) x.hp([x.B[0]], G.length); erase(x, x.foe, G); },
  M00897: x => { const e = x.B.find(u => u.item); if (!e) return; const n = x.ilv(e), s = e.slot; x.breakItem(e); x.hp(x.B, n); x.hp(x.A.slice(0, s), n); },
  M00900: x => { const L = hU(x, x.me), F = x.A; for (let i = 0; i < Math.min(L.length, F.length); i++) { const u = F[i], c = L[i], b = hbase(x, c), ha = x.st(u, 'ap'), hh = x.st(u, 'hp'); hset(c, 'ap', hh); hset(c, 'hp', ha); set(x, [u], { ap: b.hp, hp: b.ap }); } },

  M00654: x => { const L = hU(x, x.foe).filter(c => (x.card(c).sk || '일반공격') !== '일반공격'), e = x.A[0] || x.B[0]; if (!L.length || !e) return; const g = skillObj(x, e, '자폭공격'); if (g) for (const c of L) c.gsk = { ...g }; },
  M00908: x => { const L = x.A.filter(u => x.d(u).race === '스켈톤'); set(x, L, { ap: 7, dp: 2, hp: 6 }); sym(x, L, ['dp'], '▼', 2); },
  M00914: x => { const c = hU(x, x.me)[0]; if (!c || !x.A.length) return; const sk = x.card(c).sk || '일반공격', g = skillObj(x, x.A[0], '일반공격'); { const L = x.A.slice(0, 2), g0 = L.map(u => u.gsk); x.grant(L, sk); L.forEach((u, i) => { if (sk !== '일반공격' && u.gsk === g0[i]) putSk(u, { gsk: c.gsk || null, sc: c.id, xsk: [], sealed: false }); }); } if (g) c.gsk = g; },
  M00917: x => x.grant([...x.A, ...x.B], '솔생성'),
  M00918: x => { const e = x.B.at(-1); if (!e) return; const n = x.st(e, 'ap'); apPool(x, x.B.slice(0, -1), n); set(x, [e], { ap: 0 }); },
  M00920: x => { const n = sum(x.B, u => u.kills || 0), L = x.B.filter(u => x.raw(u, 'dp') > n); x.kill(L); for (const u of B(x)) u.kills = 0; },
  M00921: x => { const e = x.foe.field[x.foe.soul.t]; if (e?.kind === 'U') x.kill([e]); x.me.life -= 1; const n = x.me.field.filter(u => u && (x.card(u.card).n.includes('샌드웜') || u.item && x.card(u.item).n.includes('샌드웜'))).length + x.selfOut(); x.phys(B(x), n); },
  M00926: x => { const n = x.me.soul.t; if (n > 0) x.toDeck([x.foe.field[n - 1], x.me.field[n - 1]].filter(u => u?.kind === 'U')); },
  M00930: x => { const a = x.A[0]; if (!a?.kills) return; const n = a.kills; for (const u of x.B) u.kills = (u.kills || 0) + n; add(x, x.B, { ap: u => -u.kills }); },
  M00931: x => { const M = hands(x, x.me, d => d.t === 'M'), n = M.length + hands(x, x.foe, d => d.t === 'M').length; if (n) x.hp([...x.A, ...x.B], n); for (const c of M) relv(x, c, 1, x.card(c).at); },
  M00934: x => { x.me.hand.forEach((c, i) => { const e = x.foe.hand[i]; if (c && e && isT(x, e, 'M')) toss(x, x.foe, e); }); for (const c of hc(x.me)) toss(x, x.me, c); },
  M00935: x => { const c = hand1(x, x.me, d => d.t === 'U' && d.race === '펭귄'), i = lastSlot(x.foe); if (!c || i < 0) return; const n = x.len(c); unhand(x.me, c); x.make(x.card(c).n, 'last', 1, false, x.foe.i, c.id); const u = x.foe.field[i]; if (u) stun(x, [u]); add(x, B(x), { dp: -n }); const k = B(x).filter(u => x.d(u).race === '펭귄').length; if (k) add(x, B(x), { hp: -k }); },
  M00937: x => { for (const u of x.B.filter(u => x.st(u, 'hp') <= 6 && tri(x, u))) set(x, [u], { ap: x.st(u, 'hp'), hp: x.st(u, 'ap') }); },
  M00943: x => { const n = x.A.length + x.B.length; if (n % 2) rate(x, x.A, 0.5); else rate(x, x.B, -0.5); },
  M00945: x => { const n = sum(x.A, u => u.lv); x.pool(x.B, n); for (const u of x.A) { setLv(u, 1); if (!x.d(u).at || ['없음', '무'].includes(x.d(u).at)) { u.upd = (u.upd || 0) - x.up(u); u.upNcs = true; } } },
  M00949: x => { const n = x.B.length * 2; if (x.A[0]) add(x, [x.A[0]], { ap: n, hp: n }); x.hp(x.B, 2); gmaster(x, '불'); },
  M00951: x => { const n = u => Math.max(x.len(u), 6 - x.len(u)), P = x.B.map(u => [u, x.st(u, 'ap')]); add(x, x.B, { ap: u => -n(u) }); for (const [u, a] of P) { const d = a - Math.max(0, x.st(u, 'ap')); if (d > 0) add(x, [u], { dp: -Math.ceil(d / 2) }); } gmaster(x, '숲'); },
  M00952: x => { const P = [0, 1].filter(i => x.A[i] && x.B[i]).map(i => [x.B[i], x.st(x.A[i], 'ap')]); for (const [e, n] of P) x.hp([e], n); gmaster(x, '금속'); },
  M00953: x => { const m = maxBy(x.A, u => u.lv); x.kill([...x.B.slice(0, 2), ...(m ? [m] : [])]); gmaster(x, '대지'); },
  M00954: x => { const e = maxBy(x.B, u => x.st(u, 'ap')); if (e) { const a = x.st(e, 'ap'); set(x, [e], { ap: Math.ceil(a / 2) }); const n = a - Math.ceil(a / 2); /* 기호 때문에 안 깎여도 그만큼 늘어남(원작) */ if (n > 0) { add(x, x.A, { ap: n, hp: n }); for (const c of hU(x, x.me)) { hmod(c, 'ap', n); hmod(c, 'hp', n); } } } gmaster(x, '빛'); },
  M00961: x => { const a = x.A[0], e = x.B.at(-1); if (!a || !e) return; const va = { ap: x.raw(a, 'ap'), hp: x.st(a, 'hp') }, ve = { ap: x.raw(e, 'ap'), hp: x.st(e, 'hp') }; set(x, [a], ve); set(x, [e], va); },
  M00963: x => { for (const P of [x.me, x.foe]) { const c = hand1(x, P, (d, c) => d.t === 'M' && lvOf(x, c) <= P.soul.t), i = lastSlot(P); if (!c || i < 0) continue; unhand(P, c); P.field[i] = { kind: 'M', card: c, owner: P.i, slot: i, lv: lvOf(x, c), acted: true, placedTurn: x.turn }; } sync(x); },
  M00965: x => { const F = hU(x, x.foe), n = sum(F, c => hbase(x, c).dp); if (n) for (const c of hU(x, x.me)) for (const k of S3) hmod(c, k, n); for (const c of F) hset(c, 'dp', 0); },
  M00968: x => { if (x.A.length < 2) return; const a = x.A.at(-1), n = x.st(a, 'ap'); sym(x, [a], ['ap'], '★', 0); add(x, x.A, { ap: Math.ceil(n / (x.A.length - 1)) }); },   // 맨 뒤 유닛에게도 더함(★0이면 그대로)
  M00978: x => x.status(x.B.slice(0, 2), '지옥의불꽃', 1),
  M00981: x => { const a = x.A.find(u => x.eq(u, '장비')); if (!a) return; const h = x.st(a, 'hp'); for (const u of x.B) { add(x, [u], { ap: -Math.abs(h - x.st(u, 'hp')) }); sym(x, [u], ['ap'], '★'); } },
  M00983: x => { if (!x.foe.field.some(Boolean)) return; let k = 0; for (const u of x.A.filter(u => x.d(u).at === '빛').reverse()) if (move2hand(x, u, x.me)) k++; const L = x.foe.field.filter(Boolean).slice(0, k); for (const t of L) if (t.kind === 'U') x.toDeck([t]); else { x.foe.field[t.slot] = null; x.foe.deck.unshift(t.card); } sync(x); },
  M00987: x => { const L = x.me.back.slice(0, 2); if (!L.length) return; const n = sum(L, l => x.len(l)) + 2; for (const l of L) rmLand(x, x.me, x.me.back.indexOf(l)); x.pool(x.B, n, ['dp', 'hp']); },
  M00992: x => { const n = x.A.length + x.B.length; if (!n) return; for (const P of [x.me, x.foe]) for (const c of hU(x, P)) { hmod(c, 'hp', -n); if (hbase(x, c).hp <= 0) toss(x, P, c); } },
  M01001: x => { const c = maxBy(hU(x, x.foe), x.handColored); if (!c) return; const d = 10 - lvOf(x, c); if (d <= 0) return; relv(x, c, d); hmod(c, 'ap', -d); },
  M01002: x => { const e = x.B.at(-1); if (e) { const n = x.st(e, 'hp'); add(x, x.B.slice(0, 2), { ap: -n }); } const L = x.A.filter(u => x.d(u).aff === '프리스트'); if (L.length) x.status(L, L.length === 1 ? '상급생명회복' : '중급생명회복', 3); },
  M01010: x => { const col = u => (u.soulOv || u.card.costOv || x.d(u).cost)?.a || {}, T = x.B.slice(0, 2), n = sum(x.A, u => col(u).불 || 0) + sum(T, u => x.colored(u)); x.hp(T, n); },
  M01012: x => x.status(x.B.slice(0, 3), '질식', 1),
  M01014: x => { const n = new Set(x.B.flatMap(u => x.d(u).eq || [])).size; if (n) add(x, x.B.slice(0, 3), { ap: -n, hp: -n }); },
  M01015: x => { const n = x.me.soul.a.숲 || 0; if (n && (n === nHand(x.me) || n === x.handEmpty(x.me))) add(x, x.A.slice(0, 3), { ap: n, hp: n }); },
  M01016: x => { const L = x.A.filter(u => x.eq(u, '마법')), o = new Map(L.map(u => [u, S3.map(k => x.raw(u, k))])); set(x, L, { ap: u => o.get(u)[1], dp: u => o.get(u)[2], hp: u => o.get(u)[0] }); },
  M01021: x => { const [a, b] = x.B; if (!a || !b) return; const va = x.st(a, 'ap'), vb = x.st(b, 'ap'); x.dmg([a], vb, ['dp', 'hp']); x.dmg([b], va, ['dp', 'hp']); },
  M01023: x => { const col = Object.values(x.foe.soul.a).reduce((p, q) => p + q, 0), n = Math.min(10, Math.floor(col / 4)); if (!n) return; let use = 4 * n; for (const k in x.foe.soul.a) { const d = Math.min(use, x.foe.soul.a[k]); x.foe.soul.a[k] -= d; x.foe.soul.t = Math.max(0, x.foe.soul.t - d); use -= d; } nx(x.me, n); nx(x.foe, -n); },
  M01024: x => { const a = x.A.at(-1), e = maxBy(x.B, u => u.lv); if (a && e && x.d(a).at === '빛') x.dmg([e], x.st(a, 'ap'), ['dp', 'hp']); },
  M01025: x => { const hit = x.foe.field.map((f, i) => f && x.foe.back[i] && x.len(f.card) === x.len(x.foe.back[i]) ? x.foe.back[i] : null).filter(Boolean); for (const L of hit) rmLand(x, x.foe, x.foe.back.indexOf(L), 'deck'); },
  M01026: x => x.status([...x.A, ...x.B].filter(u => x.eq(u, '장비') || x.eq(u, '마법')), '야수화', 3),
  M01030: x => { const P = x.A.map(a => [a, x.B.find(e => e.slot === a.slot)]).filter(p => p[1]).map(([a, e]) => [a, Object.fromEntries(S3.map(k => [k, x.raw(e, k)])), x.skill(e), e.lv]); for (const [a, v, sk, lv] of P) { set(x, [a], v); if (x.live(a)) { x.grant([a], sk); setLv(a, lv); } } },
  M01031: x => { const H = hU(x, x.me); if (H.length < 2) return; for (const c of H) toss(x, x.me, c); x.kill([...x.A, ...x.B]); },
  M01033: x => { const a = x.A.at(-1); if (!a) return; let n = 0; for (const e of x.B) { const u = x.up(e), k = u && u === e.lv ? u - 1 : u; n += k; e.upd = (e.upd || 0) - k; } a.upd = (a.upd || 0) + Math.max(0, Math.min(n, 10 - a.lv)); },   // 유지비뿐인 유닛은 1을 남기고, 받는 유닛은 10레벨까지(원작 0x616056)
  M01035: x => { for (const u of x.B) { const n = x.neutral(u); if (n) add(x, [u], { ap: -n }); sym(x, [u], ['ap'], '▼'); } },
  M01038: x => { const n = Math.ceil(x.me.back.filter(L => x.card(L).at === '숲').length / 2); if (!n) return; add(x, x.A.slice(0, n), { hp: 2 }); if (x.B[0]) add(x, [x.B[0]], { ap: -n }); },
  M01041: x => nx(x.me, 2 * (hands(x, x.me, d => d.t === 'I').length + x.A.filter(u => u.item).length)),
  M01042: x => { const n = sum(x.A, u => x.coins(u)) - sum(x.B, u => x.coins(u)); if (n > 0) x.pool(x.B, n); },
  M01044: x => { const f = x.foe.back.length - 1; if (f < 0 || !x.me.back.length) return; [x.foe.back[f], x.me.back[0]] = [x.me.back[0], x.foe.back[f]]; sync(x); },
  M01047: x => { const n = x.me.soul.t, e = n > 0 ? x.B[n - 1] : null; if (!e) return; const k = Math.ceil(Object.values(x.foe.soul.a).reduce((p, q) => p + q, 0) / 2); x.hp([e], k); stun(x, [e]); },
  M01049: x => { const e = x.B.find(u => !u.item); if (e) equipN(x, [e], '초콜릿'); },
  M01052: x => stun(x, x.B.filter(u => S3.some(k => hasSym(u, k)))),
  M01054: x => { const P = [0, 1].filter(i => x.A[i] && x.B[i]).map(i => [x.A[i], x.B[i], x.coins(x.A[i]), x.coins(x.B[i])]); for (const [a, e, ca, ce] of P) { x.coinSet([a], ce); x.coinSet([e], ca); } },
  M01059: x => { const T = x.B.filter(u => !u.acted && !x.stun(u)), k = Math.min(Math.floor(gv(x, x.me, () => true).length / 3), x.A.length, T.length); if (!k) return; erase(x, x.me, topG(x, x.me, () => true, 3 * k)); stun(x, T.slice(0, k)); },
  M01060: x => { const c = hU(x, x.me)[0]; if (!c) return; const lv = lvOf(x, c), up = x.card(c).up || 0; toss(x, x.me, c); if (up) x.hp(x.B.filter(u => u.lv <= lv), up); },
  M01061: x => { const e = maxBy(x.B, u => u.lv), n = hands(x, x.me, d => d.at === '불').length; if (!e || !n) return; add(x, [e], { ap: -n }); x.hp([e], n); },
  M01062: x => { const G = topG(x, x.me, d => d.t === 'U', 2); if (G.length < 2) return; erase(x, x.me, G); const L = x.A.filter(u => x.d(u).at === '불'); for (const u of L) restore(u); sync(x); add(x, L, { hp: 1 }); },
  M01063: x => { const a = x.A.find(u => !x.eq(u, '야수')); if (!a) return; x.kill([a]); equipN(x, A(x).filter(u => u !== a && !x.eq(u, '야수')), '해적선깃발'); },
  M01065: x => { const n = erase(x, x.me, gv(x, x.me, d => d.t === 'L')); if (n) add(x, x.A.slice(0, 2), { ap: n, hp: n }); },
  M01068: x => { const n = sum(x.B, u => x.st(u, 'dp')); if (n > 0) x.grant(x.A.slice(0, n), '방어이용'); },
  M01069: x => { for (const a of x.A) { const e = x.B.find(u => u.slot === a.slot); if (e && a.lv >= e.lv) set(x, [e], { ap: 1, dp: 0, hp: 1 }); } },
  M01071: x => { const k = x.A.filter(u => u.item).length; for (const e of x.B.slice(0, k)) if (e.item) x.breakItem(e); else set(x, [e], { ap: 0 }); },
  M01072: x => { const n = x.back(x.me, '모래언덕'), t = n ? x.foe.field[n - 1] : null; if (!t) return; toBackF(x, t); if (t.kind === 'U') stun(x, [t]); else t.acted = true; },
  M01076: x => add(x, x.A.filter(u => x.d(u).at === '빛'), { ap: 2, hp: 2 }),
  M01078: x => { const a = x.A.find(u => x.d(u).at === '암흑'); if (!a) return; const h = x.st(a, 'hp'); set(x, [a], { hp: 1 }); const n = h - x.st(a, 'hp'); if (n > 0) x.pool(x.B, n, ['dp', 'hp']); },
  M01085: x => { const T = [...x.A, ...x.B].filter(u => { const L = x.S.players[u.owner].back[u.slot]; return L && x.card(L).at !== x.d(u).at; }); x.hp(T, 3); },
  M01088: x => { const i = x.me.hand.findIndex(c => !c); const e = i >= 0 ? x.B[i] : null, n = x.handEmpty(x.me); if (e) add(x, [e], { ap: -n, dp: -n }); },
  M01090: x => { for (const u of x.A.filter(u => u.lv === 1 || u.lv === 2)) { const L = x.me.back[u.slot]; if (L) set(x, [u], { ap: x.len(L), hp: x.len(L) }); } },
  M01091: x => { const n = x.me.deck.length - x.foe.deck.length; if (n > 0) add(x, x.B.slice(0, 2), { ap: -n, dp: -n }); },
  M01093: x => { const e = x.B[2]; if (!e) return; const s = e.slot; x.kill([e]); if (x.live(e)) return; stun(x, B(x).filter(u => u.slot > s)); x.land(x.me); },
  M01097: x => { const a = x.A.find(u => u.item), e = maxBy(x.B, u => u.lv); if (a && e) x.phys([e], x.ilv(a)); },
  M01098: x => { const n = x.me.soul.a.빛 || 0; if (n && n <= 3) nx(x.me, 2 * n, '빛'); },
  M01099: x => { const n = erase(x, x.foe, topG(x, x.foe, () => true, 20)); if (n) x.pool(x.B, n); },
  M01108: x => { const n = sum(hc(x.me), c => costOf(x, c).a?.숲 || 0), c = hU(x, x.me)[0]; if (!c || !n) return; const h = hbase(x, c).hp, T = x.B.filter(u => x.st(u, 'hp') >= h); x.hp(T.slice(0, x.A.some(u => x.d(u).n === '네추럴마스터') ? 2 : 1), n); },
  M01112: x => { const L = x.B.filter(u => !u.kills); if (!L.length) return; if (x.A.some(u => x.d(u).n === '아크위자드')) { const T = L.slice(0, 2), n = sum(T, u => x.colored(u)); x.kill(T); nx(x.foe, sum(T.filter(u => !x.live(u)), u => x.colored(u))); return; } const e = maxBy(L, u => u.lv), n = x.colored(e); x.kill([e]); if (!x.live(e)) nx(x.foe, n); },
  M01114: x => { const n = x.empty(x.foe) * 2; if (n) x.dmg(x.B, n, ['dp', 'hp']); x.me.lp -= 1; },
  M01118: x => { for (const P of [x.me, x.foe]) { const c = hand1(x, P, d => d.t === 'M'); if (!c) continue; const a = { ...costOf(x, c).a }, t = ys(x, c) + 1; c.costOv = { a, t }; c.lvOv = t; delete c.lvPerm; } },
  M01119: x => { const i = x.me.hand.findIndex(c => !c), e = i >= 0 ? x.foe.field[i] : null; if (e?.kind !== 'U') return; const n = drain(x.me) + drain(x.foe); x.hp([e], n); },
  M01120: x => { const n = sum(x.magics(x.foe), m => m.lv ?? x.card(m.card).lv ?? 0); if (!n) return; nx(x.me, n, '암흑'); nx(x.foe, -Math.ceil(n / 2)); },
  M01121: x => { const a = t10(x), b = t1(x); if (a) x.hp(x.A, a); apPool(x, x.B, b); },
  M01123: x => { const n = x.me.soul.t + x.foe.soul.t; stun(x, [...x.A, ...x.B].filter(u => u.lv <= n)); },
  M01136: x => { const n = x.A.filter(u => x.d(u).aff === '샌드').length; if (!n) return; x.hp(x.B, n); rate(x, B(x), -0.05 * n); },
  M01137: x => { const a = maxBy(x.A.filter(u => x.eq(u, '야수')), u => u.lv), e = maxBy(x.B.filter(u => x.eq(u, '야수')), u => u.lv); if (a && e && x.up(e) <= x.up(a)) x.kill([e]); },
  M01138: x => { const n = sum(x.A, u => (u.soulOv || u.card.costOv || x.d(u).cost)?.a?.빛 || 0); if (x.A[0]) set(x, [x.A[0]], { ap: n, hp: n }); },
  M01139: x => { const c = hand1(x, x.me, d => d.t === 'I' && d.at === '빛'); if (c) add(x, x.B.slice(0, 3), { dp: -x.len(c) }); },
  M01140: x => { const T = x.B.filter(u => tri(x, u)), I = x.B.filter(u => inv(x, u)), E = x.B.filter(u => x.raw(u, 'ap') === x.st(u, 'hp')); add(x, E, { dp: -2 }); add(x, I, { ap: -2 }); add(x, T, { hp: -2 }); },
  M01143: x => { const n = x.me.soul.a.암흑 || 0, m = x.foe.soul.t; if (n) add(x, x.A.slice(0, 2), { ap: n }); if (m) add(x, x.B.slice(0, 2), { hp: -m }); },
  M01144: x => { const L = x.B.filter(u => u.slot % 2 === 0); set(x, L, { dp: 0 }); for (const u of L) x.hp([u], 2 * (u.slot + 1)); },
  M01145: x => { for (const u of [...x.A, ...x.B]) { const l = x.S.players[u.owner].back[u.slot]; if (!l) continue; if (x.card(l).at === x.d(u).at) add(x, [u], { ap: 3 }); else add(x, [u], { ap: -4, hp: -4 }); } },
  M01146: x => { const a = x.A.find(u => u.item); if (!a) return; const n = a.lv + x.ilv(a); x.pool(x.B, n, ['dp', 'hp']); x.breakItem(a); },
  M01147: x => { const n = x.me.back.filter(L => x.card(L).at === '물').length; x.kill(x.B.slice(0, 2).filter(u => sum(S3, k => x.raw(u, k)) <= n)); },
  M01148: x => { const m = x.magics(x.foe)[0]; if (!m) return; const n = m.lv ?? x.card(m.card).lv ?? 0; if (n) add(x, x.B.filter(u => u.lv >= n), all(-n)); },
  M01149: x => { const n = hands(x, x.me, d => d.t === 'L').length, g = topG(x, x.me, d => d.t === 'U' && d.lv === 1)[0]; if (n && g) add(x, x.A.slice(0, n), x.base(x.card(g))); },
  M01151: x => { const a = x.A[0]; if (!a || !x.eq(a, '야수')) return; if (x.B[0]) x.phys([x.B[0]], x.st(a, 'ap')); set(x, [a], { ap: 0 }); x.hp(B(x), 1); },
  M01154: x => { const e = maxBy(x.B, u => x.colored(u)); if (!e) return; add(x, [e], { dp: -2, hp: -2 }); if (x.live(e)) x.toFront(e); },
  M01155: x => { const a = x.A[0], e = x.B[0]; if (!a || !e || x.kind(a) !== x.kind(e)) return; const n = x.st(e, 'ap'); if (!toBackF(x, e)) return; stun(x, [e]); x.pool(B(x).slice(0, Math.max(0, n - 1)), n, 'HP'); },   // 데미지는 (AP-1)번째 유닛까지(원작)
  M01159: x => { for (const c of hU(x, x.me)) { const n = ms(x, c); if (n) relv(x, c, -n); } },
  M01162: x => { const c = hU(x, x.me)[0]; if (!c) return; const n = lvOf(x, c); toss(x, x.me, c); if (n >= 6 || n < 1) return; const t = x.foe.field[n - 1]; if (!t) return; if (t.kind === 'U') x.vanish([t]); else x.kill([t]); },
  M01164: x => { const a = x.A[0]; if (!a?.kills) return; for (const c of hands(x, x.foe, d => d.t === 'M')) relv(x, c, a.kills); for (const u of x.A) u.kills = 0; },
  M01166: x => { const k = x.B.filter(u => x.eq(u, '장비') || x.eq(u, '마법')).length, L = x.A.filter(u => x.eq(u, '장비') || x.eq(u, '마법')).slice(0, k); x.grant(L, '흡혈공격'); add(x, L, { hp: 2 }); },
  M01168: x => x.status([...x.A, ...x.B].filter(u => x.d(u).at !== '물'), '질식', 2),
  M01170: x => { const c = minBy(hU(x, x.me), c => lvOf(x, c)); if (!c) return; if (nHand(x.foe) >= x.S.opt.hand) { unhand(x.me, c); return; } const ncs = (c, P) => { c.costOv = { a: {}, t: costOf(x, c).t }; c.lvOv = lvOf(x, c); }; ncs(c); unhand(x.me, c); x.addHand(x.foe, c); const m = maxBy(hands(x, x.foe, d => d.t === 'M'), c => lvOf(x, c)); if (m && nHand(x.me) < x.S.opt.hand) { ncs(m); unhand(x.foe, m); x.addHand(x.me, m); } },
  M01172: x => { const a = x.A.find(u => x.eq(u, '마법')); if (!a) return; const L = x.B.filter(u => u.lv < a.lv); for (const n of ['하급저주', '하급블라인드', '하급중독']) x.status(L, n, 2); },
  M01173: x => { const a = x.A.find(u => x.eq(u, '마법') || x.eq(u, '장비')); if (!a) return; x.phys(x.B.filter(u => x.eq(u, '야수')), x.st(a, 'ap')); x.grant([a], '장거리공격'); },
  M01174: x => { const n = hU(x, x.me).length; if (!n) return; add(x, x.A.filter(u => x.eq(u, '장비')), { ap: n }); add(x, x.B, { dp: -n }); },
  M01175: x => { const e = x.B[0]; if (e && e.lv <= x.foe.soul.t) move(x, e, x.me, lastSlot(x.me)); },
  M01179: x => { coinAdd(x, x.A.filter(u => x.d(u).at === '대지'), 1); for (const c of hands(x, x.me, d => d.t === 'U' && d.at === '대지')) for (const k of S3) hmod(c, 'coin_' + k, 1); },
  M01187: x => { const a = x.B[0], b = x.B[1], two = P => P.hand.slice(0, 2).filter(Boolean), n = sum(two(x.me), c => isT(x,c,'U') ? x.handNeutral(c) : ms(x,c)), m = sum(two(x.foe).filter(c => !isT(x, c, 'L')), c => isT(x,c,'U') ? x.handColored(c) : ys(x,c)); if (a) x.hp([a], n); if (b) x.hp([b], m); },
  M01188: x => { const n = x.back(x.me, '바위지대') + 1; x.dmg(x.B.slice(0, n), 6, ['dp', 'hp']); const i = x.me.back.findIndex(L => x.card(L).n === '바위지대'); if (i >= 0) rmLand(x, x.me, i, 'deck'); },
  M01193: x => { const c = hU(x, x.me)[0]; if (!c || nHand(x.foe) >= x.S.opt.hand) return; const lv = lvOf(x, c); c.costOv = { a: {}, t: costOf(x, c).t }; c.lvOv = lv; unhand(x.me, c); x.addHand(x.foe, c); nx(x.foe, -lv); },
  M01194: x => { const L = hands(x, x.me, d => d.t === 'L'); if (!L.length) return; for (const c of L) toss(x, x.me, c); x.hp(x.B, 3 * L.length); },
  M01196: x => { const a = maxBy(x.A, u => u.lv); if (!a || !x.foe.back.length) return; x.kill([a]); x.land(x.foe); },
  M01199: x => { const n = 3 * hands(x, x.me, d => d.t === 'L').length; if (n) nx(x.me, n, '물'); },
  M01202: x => { const a = x.A.filter(u => x.eq(u, '장비')).length, b = x.B.length; if (a > b) x.kill(x.B.slice(0, 1)); else if (a < b) x.kill(x.A.slice(0, 1)); },
  M01203: x => { const L = hands(x, x.foe, d => d.t === 'M'); if (!L.length) return; for (const c of L) toss(x, x.foe, c); x.dropLands(x.me, () => true, Math.ceil(L.length / 2)); },
  M01213: x => { if (x.A.length < 2) return; const a = sum(x.A, u => u.kills || 0), b = sum(x.B, u => u.kills || 0); if (a !== b) x.kill((a < b ? x.A : x.B).slice(0, 1)); },
  M01214: x => { const n = x.back(x.me, '죽음의늪'), e = n ? x.foe.field[n - 1] : null; if (e?.kind !== 'U') return; x.hp([e], e.lv); if (x.live(e)) stun(x, [e]); },
  M01220: x => { const a = x.me.back[0], b = x.foe.back[0]; if (a) { const n = x.len(a), e = x.B.find(u => x.len(u) === n); if (e) add(x, [e], { hp: -n }); } if (b) { const n = x.len(b), e = B(x).find(u => x.len(u) === n); if (e) add(x, [e], { ap: -n }); } },
  M01222: x => { const hit = []; for (const a of x.A) { const e = x.B.find(u => u.slot === a.slot); if (!e) continue; const pick = k => x.eq(a, k) ? a : e, pair = (p, q) => (x.eq(a, p) && x.eq(e, q)) || (x.eq(a, q) && x.eq(e, p)); if (pair('장비', '야수')) hit.push(pick('장비')); else if (pair('마법', '장비')) hit.push(pick('마법')); else if (pair('마법', '야수')) hit.push(pick('야수')); } sym(x, hit, ['ap'], '★', 0); },
  M01224: x => equipN(x, x.B.filter(u => x.eq(u, '마법') || x.eq(u, '야수')), '모조단검'),
  M01225: x => { const m = x.magics(x.foe)[0]; const n = m ? x.len(m.card) : -1, e = x.B.find(u => x.len(u) === n); if (e) { x.vanish([e]); x.kill([m]); return; } if (x.A[0]) stun(x, [x.A[0]]); if (x.A[1]) add(x, [x.A[1]], { ap: 1, hp: 1 }); },
  M01228: x => apPool(x, x.B, sum(x.A.filter(u => x.d(u).aff === '샌드'), u => x.len(u))),
  M01233: x => { const L = x.A.filter((u, i) => (i + 1) % 2 === x.turn % 2); if (!L.length) return; stun(x, L); x.pool(x.B, sum(L, u => u.lv), 'HP'); },
  M00749: x => { const M = hands(x, x.me, d => d.t === 'M'), E = hands(x, x.foe, d => d.t === 'M'); for (const c of E) relv(x, c, M.length); for (const c of M) { const at = x.card(c).at, c0 = costOf(x, c), k = Math.min(E.length, c0.a?.[at] || 0, Math.max(0, lvOf(x, c) - 1)); if (!k) continue; c.costOv = { a: { ...c0.a, [at]: c0.a[at] - k }, t: c0.t - k }; c.lvOv = lvOf(x, c) - k; delete c.lvPerm; } },
  M00750: x => { const L = hU(x, x.foe); if (!L.length) return; const n = Math.max(...L.map(c => lvOf(x, c))); set(x, x.A.filter(u => u.lv < n), { ap: n, hp: n }); },
  M00768: x => { const L = x.B.filter(u => tri(x, u)); x.hp(L, L.length); },
  M00781: x => { const P = x.A.map(a => [a, x.B.find(e => e.slot === a.slot)]).filter(([a, e]) => e && x.raw(a, 'ap') !== x.raw(e, 'ap')).map(([a, e]) => { const va = x.st(a, 'ap'), ve = x.st(e, 'ap'); return va < ve ? [a, va] : [e, ve]; }); for (const [u, n] of P) x.dmg([u], n, ['dp', 'hp']); },
  M00831: x => { const n = x.handEmpty(x.foe); if (n) nx(x.me, n, '빛'); },
  M00838: x => { const a = x.A[0], L = x.me.back[0]; if (!a || !L || (a.kills || 0) % 2 !== x.foe.soul.t % 2) return; const p = x.card(L).prod, n = Math.min(9, p ? Math.max(0, p.t) : 0); set(x, [a], { ap: n, hp: n }); a.kills = 0; },
  M00862: x => { const m = x.magics(x.foe)[0]; if (m) x.addHand(x.me, { id: m.card.id, k: x.S.uid++, made: true }); },
};
