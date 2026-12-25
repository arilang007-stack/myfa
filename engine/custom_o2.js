// 12-25 원작 클라이언트와 자동 대조해서 다르게 나온 카드를 원작대로 고친 것(마법). 도우미 x만 사용
import { EP12 } from './custom_i.js';
const P = {};
const sum = (L, f) => L.reduce((n, v) => n + f(v), 0);
const cnt = Q => Q.field.filter(Boolean).length;                 // 필드 카드 수(발동 중인 마법 포함)
const room = (x, Q) => Math.max(0, x.S.opt.slots - cnt(Q));
const has = (x, u, e) => x.eq(u, e);
const plain = (x, u) => ['일반공격', '', '없음', undefined].includes(x.skill(u));
const sword = s => (s === '★' || s === '▲');
// 능력치를 최고로 가진 첫 유닛
const top = (L, f) => L.reduce((m, u) => (!m || f(u) > f(m) ? u : m), null);

// ---------- 1. 셈하는 때·대상·올림내림 ----------
P.M00031 = x => { const n = x.A.length; x.add(x.A, { dp: n, hp: -1 }); };
P.M00227 = x => { const M = x.magics(x.me).filter(m => m.slot !== x.mslot), n = sum(M, m => m.lv || 0); x.kill(M); if (n) x.add(x.B, { hp: -n }); };
P.M00243 = x => { const a = x.A[0]; if (!a) return; if (x.B[0]) x.phys([x.B[0]], x.st(a, 'ap')); x.set([a], { ap: 0 }); x.add([a], { hp: -1 }); };
P.M00408 = x => { for (const u of x.B.slice(0, 3)) { const n = x.raw(u, 'ap') + x.raw(u, 'dp'); x.set([u], { ap: 0, dp: 0 }); x.add([u], { hp: n }); } };
P.M00417 = x => { const L = [...x.A, ...x.B]; if (L.length) x.set(L, Object.fromEntries(['ap', 'dp', 'hp'].map(k => [k, Math.trunc(sum(L, u => x.raw(u, k)) / L.length)]))); };
P.M00522 = x => {
  const [a, ...r] = x.A, n = sum(r, u => x.raw(u, 'ap')); x.set(r, { ap: 0 }); for (const u of r) u.acted = true; if (a) x.add([a], { ap: n });
  const e = x.B[0]; if (e) x.add([e], { dp: sum(x.B, u => x.raw(u, 'dp')) });
};
P.M00620 = x => x.set([...x.A, ...x.B].filter(u => !u.item), { ap: u => x.raw(u, 'dp') });
P.M00631 = x => { const n = x.A.length; x.set(x.B, { ap: u => u.slot + 1 }); x.add(x.A, { hp: -n }); };
P.M00656 = x => { const b = x.A[1]; if (b) x.set(x.A, { ap: b.lv }); };
// 원작은 아군 유닛 1이 아니라 같은 칸의 적 유닛 AP가 0이 됨
P.M00769 = x => { const a = x.A[0]; if (!a) return; const n = x.raw(a, 'ap'), e = x.foe.field[a.slot]; if (e?.kind === 'U') x.set([e], { ap: 0 }); x.add(x.A.slice(1), { hp: n }); };
P.M00809 = x => { const a = x.A[0]; if (!a) return; const n = x.raw(a, 'ap'); x.set([a], { ap: 0 }); x.add([a], { hp: n }); };
P.M00868 = x => x.add([...x.A, ...x.B], { ap: -(x.me.soul.t + x.foe.soul.t) });
P.M00870 = x => { const L = x.A.filter(u => (u.raceOv || x.d(u).race) === '펭귄'), n = L.length; x.add(L, { ap: n }); x.set(L, { dp: n }); };
P.M00881 = x => { const n = [...x.A, ...x.B].filter(u => !plain(x, u)).length; if (n) x.add([...x.A, ...x.B].filter(u => !has(x, u, '마법')), { dp: -n }); };
P.M00889 = x => { if (x.A.length) x.set(x.A, { hp: Math.ceil(sum(x.A, u => x.raw(u, 'hp') + x.raw(u, 'dp')) / x.A.length) }); };
P.M00906 = x => { const t = top(x.B, u => x.raw(u, 'ap')); if (t) x.add(x.B, { ap: -Math.trunc(x.raw(t, 'ap') / 2) }); };
P.M01010 = x => { const col = u => ((u.soulOv || u.card.costOv || x.d(u).cost)?.a || {}).불 || 0, T = x.B.slice(0, 2), n = sum(x.A, col) - sum(T, u => x.own(u)); if (n > 0) x.add(T, { hp: -n }); };
P.M01019 = x => { const a = x.A[0], e = x.B[0]; if (a && e) x.add([e], { hp: -(Math.trunc(x.raw(a, 'hp') / 2) + Math.trunc(x.raw(a, 'ap') / 2)) }); };
P.M01020 = x => { for (const u of x.A.filter(u => x.d(u).at === '금속').slice(0, 3)) x.set([u], { ap: Math.max(x.raw(u, 'ap'), x.raw(u, 'hp')) }); };
P.M01069 = x => x.set(x.A.map(a => [a, x.facing(a)]).filter(([a, e]) => e && a.lv >= e.lv).map(p => p[1]), { ap: 1, dp: 0, hp: 1 });
P.M01090 = x => { const L = x.A.filter(u => u.lv === 1 || u.lv === 2), n = Math.min(cnt(x.me), x.me.back.length); L.slice(0, n).forEach((u, i) => { const k = x.len(x.me.back[i]) || x.nlen(x.card(x.me.back[i])); x.set([u], { ap: k, hp: k }); }); };
P.M01107 = x => { const n = x.handEmpty(x.foe); x.add(x.B.slice(0, 2), { ap: -n, dp: -n }); };
P.M01151 = x => { const a = x.A[0]; if (!a || !has(x, a, '야수')) return; const n = x.raw(a, 'ap'); x.add(x.B, { hp: u => -(u === x.B[0] ? Math.max(0, n - x.raw(u, 'dp') + 1) : 1) }); x.set([a], { ap: 0 }); };
P.M01156 = x => x.set(x.B.filter(u => u.lv % (u.slot + 1) === 0), { ap: 0, hp: 1 });
P.M01385 = x => { const k = x.B.length >= 2 && ['장비', '마법', '야수'].some(e => x.B.every(u => x.kind(u) === x.kind(x.B[0]) && has(x, u, e))); const n = room(x, x.foe); if (k) x.set(x.B, { ap: n, hp: n }); };
P.M01424 = x => { const h = x.me.hand.find(c => c && x.card(c).t === 'U' && (x.card(c).eq || []).includes('야수')); if (!h) return; const d = x.card(h), k = h.costOv || d.cost || { a: {}, t: 0 }, n = Math.max(0, k.t - sum(Object.values(k.a || {}), v => v)); x.add(x.A.filter(u => has(x, u, '장비')), { ap: n, dp: n }); x.discard(x.me, c => c === x.card(h)); };
P.M01430 = x => { const e = x.B[0], n = cnt(x.foe), m = x.B.length; if (!e) return; x.toBack([e]); if (m > 1) x.add(x.foe.field.filter(u => u?.kind === 'U').slice(0, m - 1), { ap: -(n - 1) }); };
P.M01477 = x => { const e = x.B[0]; if (e) x.add(x.A, { ap: e.lv, hp: x.own(e) }); };
P.M01481 = x => { const all = [...x.A, ...x.B], n = new Map(all.map(u => [u, all.filter(v => x.kind(v) === x.kind(u)).length])); x.add(all, { ap: u => n.get(u), hp: u => n.get(u) - all.length }); };
P.M01734 = x => { for (const u of x.B.slice(0, 2)) x.add([u], { ap: -Math.max(0, x.raw(u, 'ap') - u.lv), hp: -Math.max(0, x.raw(u, 'hp') - u.lv) }); };
P.M01799 = x => { const a = top(x.A, u => u.lv); if (!a) return; const n = Math.trunc(x.raw(a, 'hp') / 2), s = sword(x.symOf(a, 'hp')); x.add([a], { hp: -n }); if (!s) x.add(x.B, { ap: -n }); };

// ---------- 2. 카드를 넣는 자리 ----------
const next = x => (x.mslot ?? -1) + 1;
const many = (x, name, n, t, at) => { const id = x.idOf(name, t); for (let i = 0; i < n; i++) x.putAt(x.me, at ?? next(x), id); };
const isU = (x, h) => x.hd(h).t === 'U';
P.M01815 = x => { for (const h of [...x.hands(x.me)].filter(h => isU(x, h) && x.hd(h).lv <= 3)) { if (!room(x, x.me)) break; const u = x.putAt(x.me, next(x), x.takeHand(x.me, h)); if (u) x.grant([u], '자폭공격'); } };
P.M00361 = x => { const n = x.me.soul.a?.['빛'] || 0; if (n > 0) for (const h of [...x.hands(x.me)]) if (isU(x, h) && x.hd(h).lv === n && room(x, x.me)) x.putAt(x.me, next(x), x.takeHand(x.me, h)); };
P.M01495 = x => { const n = sum(x.A, u => x.raw(u, 'dp')); if (n <= 0 || !room(x, x.me)) return; const h = x.hands(x.me).find(h => isU(x, h) && x.hd(h).lv <= n); if (h) x.putAt(x.me, next(x), x.takeHand(x.me, h)); };
P.M00136 = x => many(x, '퓨리울프', Math.min(room(x, x.me), x.B.filter(u => has(x, u, '야수')).length), 'U');
P.M02574 = x => many(x, '드래곤브레스', Math.min(room(x, x.me), x.hands(x.me).filter(h => isU(x, h) && x.hd(h).race === '드래곤').length), 'M');
P.M01034 = x => { const n = x.B.length; if (!n || !room(x, x.me)) return; const at = x.me.field.filter(Boolean).length; if (n < 3) many(x, '해적단원', n, 'U', at); else many(x, '해적선장', 1, 'U', at); };
P.M00646 = x => many(x, '낙석', room(x, x.me), 'M');
P.M00491 = x => { const t = x.B.find(u => u.lv >= 5); if (!t || room(x, x.foe) < 2) return; const i = t.slot; x.kill([t]); x.putAt(x.foe, x.foe.field.filter(Boolean).length, x.idOf('데스풋', 'U')); x.putAt(x.foe, i, x.idOf('데스핸드', 'U')); };

// ---------- 3. 레벨·유지비·소울 ----------
export const AFTER = {};
const mu = (x, n) => { const a = x.me.soul; a.t = Math.max(0, a.t - n); };                 // 남은 소울을 쓰는 마법은 쓴 만큼 사라짐
const use = (x, P, at) => { const n = at ? P.soul.a[at] || 0 : Math.max(0, P.soul.t); if (at && n > 0) P.soul.a[at] -= n; P.soul.t = Math.max(0, P.soul.t - n); return Math.max(0, n); };
const turnGain = (x, P, n, at) => { if (n <= 0) return; P.nextSoul.t += n; if (at) P.nextSoul.a[at] = (P.nextSoul.a[at] || 0) + n; };
P.M00295 = x => { x.B.map(u => [u, u.slot + 1]).forEach(([u, n]) => x.paint(u, n)); };
P.M00415 = x => { const n = x.turn % 10; if (n > 0) for (const u of [...x.A, ...x.B]) x.paint(u, n); };
P.M00459 = x => { const n = Math.min(10, x.me.soul.a.빛 || 0); if (n <= 0) return; x.me.soul.a.빛 -= n; x.me.soul.t = Math.max(0, x.me.soul.t - n);
  for (const [L, k] of [[x.A, -n], [x.B, n]]) for (const u of L) { const up = x.up(u), d = k < 0 ? -Math.min(up, n, u.lv - 1) : Math.min(k, 10 - u.lv); if (d) { u.updBack ??= u.upd || 0; u.lvBack ??= u.lv; u.upd = (u.upd || 0) + d; u.lv += d; } } };
P.M00618 = x => { for (const u of x.B) { const n = Math.min(2, 10 - u.lv); if (n > 0) { u.lvBack ??= u.lv; u.lv += n; } } x.add(x.B, { ap: -2, dp: -1 }); };
P.M01380 = x => { for (const u of x.B) if (u.lv >= 5) { u.lvBack ??= u.lv; u.lv = Math.min(10, u.lv + 2); } else if (u.lv === 4) x.paint(u, 2); else if (u.lv > 1) x.paint(u, 1); };
// 남은 소울을 쓰는 마법
P.M00016 = x => { const n = use(x, x.me); if (n) x.add(x.A, { hp: n }); };
P.M00035 = x => { const n = use(x, x.me); if (n) x.set(x.A, { dp: n }); };
P.M00039 = x => { const n = use(x, x.me, '불'); if (n) x.add(x.A.filter(u => has(x, u, '장비')), { ap: n }); };
P.M00152 = x => { const n = use(x, x.me, '물'); if (n) x.add(x.B, { dp: -n }); };
P.M00179 = x => { const n = use(x, x.me); if (n) x.add(x.B.slice(0, 1), { hp: -n }); };
P.M00284 = x => { const n = Math.min(10, 2 * x.graveN(x.me, d => d.t === 'I')); turnGain(x, x.me, n, '숲'); };
P.M00346 = x => { const n = use(x, x.foe); if (n) x.add(x.B.slice(0, 1), { ap: -n, dp: -n, hp: -n }); };
P.M00393 = x => { const n = use(x, x.foe); if (n) x.add(x.A.slice(0, 2), { ap: n }); };
P.M00480 = x => { const n = use(x, x.foe); turnGain(x, x.me, n, '빛'); };
P.M00384 = x => { const n = Math.max(0, x.me.soul.t) + Math.max(0, x.foe.soul.t); for (const Q of [x.me, x.foe]) Q.soul = { a: { 빛: n }, t: n }; };
P.M00180 = x => { for (const at of ['암흑', '불', '물', '숲', '금속', '대지', '빛']) x.me.nextSoul.a[at] = (x.me.nextSoul.a[at] || 0) + 2; x.me.nextSoul.t += 1; };
P.M00315 = x => turnGain(x, x.me, x.turn, '대지');

// ---------- 4. 낱장 ----------
const cd = (x, c) => x.hd(c);
const topU = (x, Q, f = () => true) => { for (let i = Q.grave.length - 1; i >= 0; i--) { const c = Q.grave[i], d = cd(x, c); if (d.t === 'U' && c !== x.src && f(d, c)) return Q.grave.splice(i, 1)[0]; } return null; };
const botU = (x, Q, f = () => true) => { for (let i = 0; i < Q.grave.length; i++) { const c = Q.grave[i], d = cd(x, c); if (d.t === 'U' && c !== x.src && f(d, c)) return Q.grave.splice(i, 1)[0]; } return null; };
const end = Q => Q.field.filter(Boolean).length;
const GEM = new Set('오천만SP,삼천만SP,천만SP,오백만SP,삼백만SP,백만SP,오십만SP,삼십만SP,십만SP,오만SP,삼만SP,일만SP,오천SP,삼천SP,일천SP,탄자나이트,다이아몬드,루비,에메랄드,사파이어,토파즈'.split(','));
// 기호와 상관없이 영구히 오르내림
const permM = (x, u, v) => { for (const k in v) u.mods.push({ s: k, d: v[k], until: 'perm', force: true, src: x.src.id }); };
// 핸드 카드 레벨 1 감소: 유소울부터(1까지)
const lessH = (x, h) => { const n = lvH(x, h); if (n < 2) return; const k = h.costOv || cd(x, h).cost || { a: {}, t: n }, a = { ...k.a }, q = ALLAT.find(c => a[c] > 0); if (q) a[q]--; setH(h, { a, t: n - 1 }, n - 1); };
const gone = h => { h.gone = true; return h; };   // 소각장에 안 가고 사라짐
// 거는 턴에는 발동하지 않는 상태(다음 소울코스트부터 t번)
const stLater = (x, u, name, t) => { u.st = (u.st || []).filter(s => s.name !== name); if (u.st.length >= 3) u.st.shift(); u.st.push({ name, left: t, src: null, eid: null, n: 0, total: t }); };
// 장착: 원래 아이템은 소각장에 안 가고 사라짐
const gearUp = (x, u, id) => { const it = u.item; if (it) { x.breakItem(u); const G = x.S.players[u.owner].grave, i = G.lastIndexOf(it); if (i >= 0) G.splice(i, 1); } x.equip(u, id); };
const symOf = (u, k) => { const m = u.mods.findLast(q => q.s === 'sym:' + k); return m ? m.sym : u.sym?.[k] || ''; };
// 자기 속성 유소울 영구 증가(레벨도)
const addSoul = (x, u, n) => { n = Math.min(n, 10 - u.lv); if (n <= 0) return; const a = { ...x.colors(u) }, at = x.d(u).at; a[at] = (a[at] || 0) + n; u.lv += n; u.soulOv = { a, t: u.lv }; u.card.costOv = { a: { ...a }, t: u.lv }; u.card.lvOv = u.lv; u.card.lvPerm = true; };
const takeOut = (Q, h) => { const i = Q.hand.indexOf(h); if (i >= 0) Q.hand[i] = null; return h; };
const setHc = (h, k, n) => { setH(h, k, n); return h; };
const newCard = (x, id) => ({ id, k: x.S.uid++, made: true });
const landTo = (x, Q, i, name) => { const old = Q.back[i]; Q.back[i] = newCard(x, x.idOf(name, 'L')); Q.grave.push(old); };
const toss = (x, Q, h) => { x.takeHand(Q, h); Q.grave.push(h); };
const handU = (x, Q) => x.hands(Q).filter(h => isU(x, h));
P.M00161 = x => { const m = x.me.back.map((L, i) => (cd(x, L).at === '금속' ? i : -1)).filter(i => i >= 0), n = Math.min(room(x, x.me), m.length); many(x, '농민', n, 'U'); for (const i of m.slice(0, n)) landTo(x, x.me, i, '메마른대지'); };
P.M00168 = x => { const L = x.magics(x.me).filter(m => m.slot !== x.mslot), n = sum(L, m => m.lv || 0), at = end(x.me); x.kill(L); many(x, '지니', n > 2 ? 2 : n > 0 ? 1 : 0, 'U', at); };
P.M00172 = x => { const n = x.me.back.length - 5; if (n <= 0) return; x.add(x.B.slice(0, n), { hp: -4 }); x.land(x.me); };
P.M00178 = x => { if (!room(x, x.me)) return; const c = topU(x, x.me); if (!c) return; const u = x.putAt(x.me, end(x.me), c); if (u && x.d(u).at === '빛') x.add([u], { ap: 2, hp: 2 }); };
P.M00194 = x => { for (const u of x.A) { const i = u.slot; x.vanish([u]); const c = botU(x, x.me); if (c) { x.me.field[i] = null; x.summonIn(x.me, c, i); } } };
P.M00210 = x => { const L = x.A.filter(u => has(x, u, '야수')).slice(0, 2), e = top(x.B, u => u.lv); if (L.length < 2 || !e) return; const n = sum(L, u => x.raw(u, 'ap')); for (const u of L) u.acted = true; x.add([e], { hp: -n }); };
P.M00225 = x => { const n = Math.max(0, x.foe.soul.t), k = x.B.length; if (!n || !k) return; const u = x.B[(n % k || k) - 1], d = x.raw(u, 'hp') - 1; x.set([u], { hp: 1 }); if (d > 0) x.add(x.B.filter(v => v !== u), { hp: -d }); };
P.M00230 = x => { for (let i = 0; i < 10; i++) { const c = topU(x, x.foe); if (!c) break; x.me.grave.push(c); } };
P.M00234 = x => { const u = x.A[0]; if (!u) return; const bug = x.A.every(v => x.d(v).race === '버그'), n = Math.trunc((x.raw(u, 'hp') + 1) / 2); x.vanish([u]);
  for (let i = 0; i < Math.min(n, 5); i++) { if (!room(x, x.me)) break; const v = x.putAt(x.me, next(x), x.idOf('자이언트스웜', 'U')); if (v && bug) x.status([v], '중급생명회복', 3); } };
P.M00252 = x => { const a = x.A[0]; if (!a || !room(x, x.me)) return; const n = a.lv, at = end(x.me); x.kill([a]); const e = x.B.find(u => u.lv === n); if (e) x.moveTo(e, x.me, at, true); };
P.M00285 = x => { const i = x.me.back.findIndex(L => cd(x, L).at === '숲'); if (i < 0 || !room(x, x.me)) return; const up = [...x.A.map(u => x.d(u)), ...x.hands(x.me).map(h => cd(x, h))].some(d => d.n === '포레스트웜'), v = x.putAt(x.me, next(x), x.idOf('주니어웜', 'U')); if (v) x.status([v], up ? '상급생명회복' : '중급생명회복', up ? 3 : 2); x.dropLands(x.me, L => cd(x, L).at === '숲', 1); };
P.M00300 = x => { const n = x.graveN(x.me, d => d.t === 'U'); for (let i = 0; i < n; i++) if (!topU(x, x.foe)) break; };
P.M00304 = x => { const n = x.me.lp; if (!n) return; x.add(x.B.slice(0, 2), { hp: -n }); x.me.lp = -1; };
P.M00336 = x => { x.me.lp--; x.foe.lp--; };
P.M00338 = x => { const I = x.hands(x.me).filter(h => cd(x, h).t === 'I'), n = Math.min(room(x, x.me), I.length); if (!n) return; many(x, '낙석', n, 'M'); for (const h of I) toss(x, x.me, h); };
P.M00376 = x => { const a = x.A[0], n = room(x, x.me); if (!a || !n) return; const k = x.raw(a, 'dp'); x.dmg(x.B.slice(0, n), k, ['dp', 'hp']); x.set([a], { dp: 0 }); };
P.M00385 = x => { const k = x.graveN(x.foe, d => d.t === 'U'); if (k >= 5) { const L = x.me.back.map((l, i) => (cd(x, l).lp === 1 ? i : -1)).filter(i => i >= 0); if (L.length > 1) landTo(x, x.me, L[1], '고대의정글'); if (L.length) x.me.grave.push(x.me.back.splice(L[0], 1)[0]); } for (let i = 0; i < Math.min(5, k); i++) topU(x, x.foe); };
P.M00388 = x => { const I = Q => x.hands(Q).find(h => cd(x, h).t === 'I'), a = I(x.me), b = I(x.foe); if (a) toss(x, x.me, a); if (!b) return; const u = x.A.find(v => !v.item); toss(x, x.foe, b); if (u) x.equip(u, b.id); if (u?.item) x.ungrave(b); };
P.M00399 = x => { const k = Math.min(Math.trunc(Math.min(12, x.A.length * 3) / 3), Math.trunc(x.me.grave.length / 3)); if (k <= 0) return; x.me.grave.splice(-3 * k); const at = x.A.slice(0, k); at.forEach(u => { const i = u.slot; x.morph([u], '네크로멘서'); x.status([x.me.field[i]], '상급강화', 2); }); };
P.M00402 = x => { const n = Math.min(handU(x, x.me).length, handU(x, x.foe).length); for (const Q of [x.me, x.foe]) for (const h of handU(x, Q).slice(0, n)) toss(x, Q, h); };
P.M00405 = x => { const u = x.B.find(v => v.lv <= 3); if (u) x.set(x.B, { hp: x.raw(u, 'hp') }); };
P.M00418 = x => { const M = x.A.filter(u => has(x, u, '마법')), L = x.hands(x.me).filter(h => cd(x, h).t === 'L'), n = Math.min(M.length, L.length); x.vanish(M.slice(0, n)); for (const h of L.slice(0, n)) { const i = x.me.hand.indexOf(h); x.me.hand[i] = newCard(x, x.idOf('천공의과수원', 'L')); x.me.grave.push(h); } };
{ const f = (x, Q, u) => { const k = (u.soulOv || (u.ncs ? { a: {} } : u.card.costOv || x.d(u).cost) || { a: {} }).a; for (const [a, v] of Object.entries(k)) if (v > 0) Q.nextSoul.a[a] = (Q.nextSoul.a[a] || 0) + v; };
  P.M00398 = x => { const a = x.A[0]; if (!a || !x.handEmpty(x.foe)) return; f(x, x.foe, a); x.handTo(a, x.foe); turnGain(x, x.me, 5, '암흑'); }; }

const gainAttr = (Q, k) => { for (const [a, v] of Object.entries(k)) if (v > 0) Q.nextSoul.a[a] = (Q.nextSoul.a[a] || 0) + v; };
const stop = L => { for (const u of L) u.acted = true; };
const drop = (Q, n) => { const k = Math.min(n, Q.grave.length); if (k > 0) Q.grave.splice(-k); return Math.max(0, k); };   // 소각장 맨 위부터 n장 삭제
P.M00308 = x => { const n = x.A.filter(u => x.skill(u) === '치명공격').length; x.set(x.B.slice(0, n), { ap: 1, hp: 1 }); };
P.M00439 = x => { const h = handU(x, x.foe)[0]; if (!h || !x.handEmpty(x.me)) return; const k = h.costOv || cd(x, h).cost || { a: {} }; x.foe.nextSoul.t += h.lvOv ?? cd(x, h).lv; gainAttr(x.me, k.a || {}); x.takeHand(x.foe, h); x.addHand(x.me, h); };
P.M00440 = x => { if (!x.me.back.length) return; if (room(x, x.me)) { const n = Math.max(0, ...x.me.grave.filter(c => c !== x.src && cd(x, c).t === 'U').map(c => c.lvOv ?? cd(x, c).lv)), c = topU(x, x.me, (d, c) => (c.lvOv ?? d.lv) === n); if (c) x.putAt(x.me, end(x.me), c); } x.land(x.me); };
P.M00441 = x => { const h = handU(x, x.me)[0]; if (!h) return; const n = h.lvOv ?? cd(x, h).lv; toss(x, x.me, h); const u = x.B.find(v => v.lv === n); if (u) x.kill([u]); };
P.M00442 = x => { const n = drop(x.me, sum(x.A, u => x.blank(u))); x.me.nextSoul.t += n; };
P.M00443 = x => { const u = x.A[0], at = end(x.me); if (!u || !room(x, x.me)) return; x.vanish([u]); const i = x.me.grave.findLastIndex(c => c !== x.src && cd(x, c).t === 'M'); if (i >= 0) x.putAt(x.me, at, x.me.grave.splice(i, 1)[0], { stun: true }); };
P.M00447 = x => { const u = x.A.find(v => has(x, v, '마법')), h = handU(x, x.foe).at(-1); if (u && h) x.morphTo(u, h.id); };
P.M00457 = x => { x.add(x.B, { ap: -1, dp: -1, hp: -1 }); if (x.me.lp < 2) { x.me.lp = 0; return; } x.me.lp -= 2; if (x.handEmpty(x.me)) x.addHand(x.me, { ...x.src, k: x.S.uid++, made: true }); };
P.M00476 = x => { const H = handU(x, x.foe); x.B.forEach((u, i) => { if (H[i]) x.tradeHand(u, x.foe, H[i]); }); };
P.M00482 = x => { const B = [...x.B]; let j = 0; for (const a of [...x.A]) { const b = B[j++]; if (!b) continue; if (!(x.d(b).eq || []).some(e => !has(x, a, e))) break; x.tradeField(a, b); } };
P.M00485 = x => { const n = Math.min(x.A.length, x.B.length); const m = x.B.length; if (n) x.add(x.B, { hp: -2 * n }); if (n && m >= 3) x.me.lp--; };
P.M00486 = x => { const H = handU(x, x.me), A = [...x.A]; A.forEach((u, i) => { if (H[i]) { const v = x.tradeHand(u, x.me, H[i]); if (v) x.add([v], { ap: 1, hp: 1 }); } }); };
P.M00487 = x => { const n = x.B.length; if (n) x.add(x.B, { ap: -n, dp: -n, hp: -n }); if (x.me.back.length >= 8) x.me.lp--; };
P.M00488 = x => { const L = x.me.grave.filter(c => c !== x.src && cd(x, c).at === '빛'), n = Math.min(4 * x.B.length, L.length); if (!n) return; x.burn(x.me, (d, c) => c !== x.src && d.at === '빛', n); for (let i = Math.min(room(x, x.me), Math.trunc(n / 4)); i > 0; i--) { const c = topU(x, x.foe); if (c) x.putAt(x.me, end(x.me), c); } };
P.M00489 = x => { for (const h of handU(x, x.me)) x.me.grave.unshift({ ...h, k: x.S.uid++, made: true }); };
P.M00495 = x => { const n = use(x, x.me, '물'); if (n) stop(x.B.filter(u => u.lv === n)); };
P.M00502 = x => { let n = Math.min(x.A.length + x.B.length, x.graveN(x.foe, d => d.t === 'U')); for (; n > 0; n--) { const G = x.foe.grave; for (let i = G.length - 1 - n; i >= 0; i--) if (cd(x, G[i]).t === 'U') { G.splice(i, 1); break; } G.push(newCard(x, x.idOf('롱소드', 'I'))); } };
P.M00507 = x => x.add(x.B, { hp: -next(x) });
P.M00525 = x => { const n = use(x, x.me, '물'); if (n) for (const u of x.B) if (!u.item && u.lv === n) x.equip(u, x.idOf('병속의배', 'I')); };
P.M00528 = x => { x.status(x.A, '휴식', 3); stop(x.A); };
P.M00529 = x => { const a = handU(x, x.me)[0], b = handU(x, x.foe)[0]; if (!a || !b || !room(x, x.me) || !room(x, x.foe)) return; x.takeHand(x.me, a); x.takeHand(x.foe, b); x.putAt(x.me, end(x.me), b); x.putAt(x.foe, end(x.foe), a); };

const die = (x, u) => x.set([u], { hp: 0 });                    // '파괴' 가운데 HP를 0으로 만드는 방식(★ HP는 버팀)
const lvH = (x, h) => h.lvOv ?? cd(x, h).lv ?? 0;
const self = x => ({ ...x.src, k: x.S.uid++, made: true });      // 발동한 마법과 같은 카드
const inMine = (x, n) => [...x.A.map(u => x.d(u)), ...x.hands(x.me).map(h => cd(x, h))].some(d => n.includes(d.n));
P.M00538 = x => { const e = Q => 6 - x.hands(Q).length, n = Math.min(e(x.me) + e(x.foe), x.graveN(x.me, d => d.t === 'U')); x.add(x.B.slice(0, e(x.me)), { ap: u => -Math.max(0, Math.min(n, x.raw(u, 'ap'))) }); for (let i = 0; i < n; i++) topU(x, x.me); };
P.M00563 = x => { const m = x.magics(x.foe)[0]; if (m) { x.kill([m]); return; } const u = x.A[0]; if (!u || !x.handEmpty(x.me) || (x.me.soul.a.불 || 0) < 2) return; x.addHand(x.me, self(x)); x.me.soul.a.불 -= 2; x.me.soul.t = Math.max(0, x.me.soul.t - 2); die(x, u); };
P.M00571 = x => { const u = x.B[0], h = x.hands(x.me)[0]; if (!h || !u) return; die(x, u); toss(x, x.me, h); };
P.M00576 = x => { let n = x.A.length; if (!n) return; x.add(x.B.slice(0, n), { hp: -1 }); n = Math.min(n, x.graveN(x.foe, d => d.t === 'U')); for (let i = 0; i < n; i++) topU(x, x.foe); for (let i = 0; i < n; i++) x.foe.grave.push(newCard(x, x.idOf('모래언덕', 'L'))); };
P.M00577 = x => { const a = x.A[0], n = room(x, x.me); if (!a || !n) return; const v = x.raw(a, 'hp'); x.morphTo(a, x.idOf(inMine(x, ['아크엔젤', '발드르']) ? '세라핌' : '순수한영혼', 'U')); x.phys(x.B.slice(0, n), v); };
P.M00584 = x => { const a = x.A.find(u => u.lv <= 2); if (!a) return; const n = x.len(a); die(x, a); const e = x.B.find(u => x.len(u) === n); if (e) die(x, e); };
P.M00593 = x => { const m = x.magics(x.foe)[0]; if (m) { x.kill([m]); return; } const h = x.hands(x.me).find(c => cd(x, c).t === 'I'); if (!h) return; const i = x.me.hand.indexOf(h); x.me.grave.push(h); x.me.hand[i] = self(x); };
P.M00609 = x => { const B = x.foe.back, n = Math.min(2, B.length - 5); if (n <= 0) return; for (let i = 0; i < n; i++) x.foe.grave.push(B.pop()); for (let i = 0; i < n; i++) B.push(newCard(x, x.idOf('파도지대', 'L'))); };
P.M00615 = x => { const h = x.hands(x.me).find(c => cd(x, c).t === 'I'); if (!h) return; toss(x, x.me, h); for (const u of x.A) if (!u.item) x.equip(u, x.idOf('롱소드', 'I')); };
P.M00616 = x => { const n = Math.min(x.A.length, x.B.length); for (let i = 0; i < n; i++) { const a = x.coins(x.A[i]), b = x.coins(x.B[i]); if (a > b) stop([x.B[i]]); else if (a < b) stop([x.A[i]]); } };
P.M00634 = x => { const n = x.A.length + x.B.length; x.add([...x.A, ...x.B], { hp: -n }); };
P.M00655 = x => { let k = 0; for (const u of x.A) if (k < 3 && x.len(u) === 6 && !u.item) { x.equip(u, x.idOf('악마의아뮬렛', 'I')); k++; } };
P.M00711 = x => x.set(x.B, { hp: room(x, x.me) + room(x, x.foe) });
P.M00725 = x => { const a = x.me.back, b = x.foe.back, n = Math.min(a.length, b.length) - 5; for (let i = 1; i <= n; i++) { const t = a[a.length - i]; a[a.length - i] = b[b.length - i]; b[b.length - i] = t; } };
P.M00727 = x => { const a = x.A[0], h = handU(x, x.foe)[0]; if (!a || !room(x, x.me)) return; const n = a.lv; a.acted = true; if (h && lvH(x, h) < n) x.putAt(x.me, end(x.me), x.takeHand(x.foe, h), { stun: true }); };
P.M00736 = x => { const c = topU(x, x.foe); if (c) { const n = x.base(cd(x, c)).hp; x.set(x.A.slice(0, 2), { ap: n, hp: n }); } };
P.M00744 = x => { const n = Math.max(0, x.me.soul.t) + Math.max(0, x.foe.soul.t); if (!n) return; x.dmg(n % 2 ? x.A : x.B, n); x.me.soul.t = x.foe.soul.t = 0; };
P.M00754 = x => { const a = x.B[0], n = cnt(x.me); if (a) x.add([a], { hp: -n }); const b = x.foe.field.filter(v => v?.kind === 'U')[1]; if (b) x.add([b], { hp: -room(x, x.me) }); };
P.M00761 = x => { const n = Math.max(0, x.me.soul.t) + Math.max(0, x.foe.soul.t); if (!n) return; x.add(x.B, { hp: -n }); x.land(x.me); x.me.soul.t = x.foe.soul.t = 0; };
P.M00764 = x => { const c = topU(x, x.me), e = x.B.at(-1); if (!c || !e) return; if ((e.lv - lvH(x, c)) % 2) { x.me.grave.push(c); return; } const i = e.slot; x.foe.field[i] = null; x.foe.grave.push(e.card); if (e.item) x.foe.grave.push(e.item); x.summonIn(x.foe, c, i); };
P.M00781 = x => { const A = [...x.A], B = [...x.B]; for (let i = 0; i < Math.min(A.length, B.length); i++) { const a = x.raw(A[i], 'ap'), b = x.raw(B[i], 'ap'); if (a > b) x.dmg([B[i]], b, ['dp', 'hp']); else if (a < b) x.dmg([A[i]], a, ['dp', 'hp']); } };
P.M00788 = x => stop(x.B.filter(u => (u.kills || 0) > 0 && u.kills % 2 === u.lv % 2));

const pick = (n, k) => (n > 0 && k > 0 ? (n % k || k) - 1 : -1);  // 남은 소울 n번째(넘치면 돌아감)
P.M00802 = x => { const n = Math.max(0, x.foe.soul.t); if (n) x.add(x.B.filter(u => x.own(u) <= n), { hp: -n }); };
P.M00807 = x => { for (const Q of [x.me, x.foe]) { const u = Q.field.find(v => v?.kind === 'U'), n = room(x, Q); if (u) x.set([u], { ap: n, dp: n, hp: n }); } };
P.M00813 = x => { const c = topU(x, x.me); if (!c) return; const n = x.nlen(cd(x, c)), u = x.B.find(v => x.len(v) === n); if (u) x.kill([u]); drop(x.me, n); };
P.M00815 = x => { const n = Math.max(0, x.me.soul.t), H = x.hands(x.foe), h = H[pick(n, H.length)]; if (room(x, x.me) && h && 'UM'.includes(cd(x, h).t)) x.putAt(x.me, next(x), { ...h, k: x.S.uid++, made: true }); x.me.soul.t = 0; };
P.M00816 = x => { const L = x.B; if (L[0]) x.add([L[0]], { hp: -4 }); if (L.length >= 2) x.add([L.at(-1)], { hp: -4 }); };
P.M00820 = x => { const n = use(x, x.foe); if (n) x.dmg(x.B, n); };
P.M00884 = x => { const H = x.hands(x.me), a = H[0]; if (!a) return; const t = cd(x, a).t; for (const h of H) if (cd(x, h).t === t) { x.me.hand[x.me.hand.indexOf(h)] = { ...a, k: x.S.uid++, made: true }; x.me.grave.push(h); } };
P.M00915 = x => { let k = x.A[2] ? x.A[2].slot : end(x.me), n = 0; for (const u of x.A) if (k > 0 && x.d(u).at === '숲') { n += x.raw(u, 'ap'); k--; } if (n > 0) x.pool(x.B, n); };
P.M00926 = x => { const n = Math.max(0, x.me.soul.t), a = x.A[pick(n, x.A.length)], b = x.B[pick(n, x.B.length)]; if (a) x.toDeck([a]); if (b) x.toDeck([b]); };
P.M00977 = x => { for (const u of x.B.slice(0, 2)) if (u.lv <= 6) x.status([u], '데스', 1); };
P.M00983 = x => { const L = x.A.filter(u => x.d(u).at === '빛').reverse(); if (!L.length) return; let n = 0; for (const u of L) if (x.handEmpty(x.me) && x.handTo(u, x.me)) n++; x.toDeck(x.B.slice(0, n)); };
P.M01023 = x => { const a = x.foe.soul.a, K = ['암흑', '불', '물', '숲', '금속', '대지', '빛']; let n = Math.min(40, sum(K, k => Math.max(0, a[k] || 0))); if (!n) return; const q = Math.trunc(n / 4); x.foe.nextSoul.t -= q; x.me.nextSoul.t += q; for (const k of K) { const v = Math.max(0, a[k] || 0), c = Math.min(v, n); a[k] = v - c; n -= c; } };

P.M00830 = x => { const n = Math.min(x.A.length, x.B.length); for (let i = 0; i < n; i++) { const a = x.A[i], b = x.B[i]; if (x.kind(a) !== x.kind(b)) x.add([a], { ap: Math.abs(x.raw(a, 'ap') - x.raw(b, 'ap')), hp: Math.abs(x.raw(a, 'hp') - x.raw(b, 'hp')) }); } };
P.M00838 = x => { const a = x.A[0], k = Math.min(9, a?.kills || 0); if (!a || !k) return; x.set([a], { ap: k, hp: k }); const L = x.me.back[0]; if ((x.foe.soul.t - k) % 2 || !L) return; const p = L.prodOv || cd(x, L).prod || { a: {}, t: 0 }; L.prodOv = { a: { ...p.a }, t: k + sum(Object.values(p.a || {}), v => v) }; a.kills = 0; };
P.M00920 = x => { for (const u of x.B) { const k = u.kills || 0; if (k > 0 && x.raw(u, 'dp') > k) x.kill([u]); else u.kills = 0; } };
P.M00921 = x => { const n0 = x.foe.soul.t, e = n0 >= 0 && n0 < 5 ? x.foe.field[n0] : null; if (e?.kind === 'U') { x.kill([e]); x.me.lp--; } const n = x.me.field.filter(u => u?.card && (cd(x, u.card).n.includes('샌드웜') || u.item && cd(x, u.item).n.includes('샌드웜'))).length; if (n) x.phys(x.B, n); };

const landN = (x, Q, at) => Q.back.filter(L => cd(x, L).at === at).length;
const ALLAT = ['암흑', '불', '물', '숲', '금속', '대지', '빛'];
const setH = (h, k, n) => { h.costOv = k; h.lvOv = n; h.lvPerm = true; };
AFTER.M01030 = (x, old) => { const P = x.A.map((a, i) => [a, x.B[i]]).filter(p => p[1]).map(([a, b]) => [a, b.lv, x.up(b), x.colors(b), { ap: x.raw(b, 'ap'), dp: x.raw(b, 'dp'), hp: x.raw(b, 'hp') }]); old(x); for (const [a, n, up, k, v] of P) if (x.live(a)) { x.set([a], v); a.soulBack ??= { v: undefined }; a.soulOv = { a: k, t: n }; delete a.neutralAdd; a.updBack ??= a.upd || 0; a.upd = up - (x.card(a.card).up || 0) + (a.handUp || 0); a.lv = n; } };
P.M01035 = x => { for (const u of x.B) { const n = x.up(u); if (n) x.add([u], { ap: -n }); x.symbol([u], 'ap=▼'); } };
P.M01038 = x => { const n = Math.trunc(landN(x, x.me, '숲') / 2); if (!n) return; x.add(x.A.slice(0, n), { hp: 2 }); x.add(x.B.slice(0, 1), { ap: -n }); };
P.M01045 = x => { const n = 6 - x.hands(x.me).length; if (n > 0) { const h = self(x); setH(h, { a: {}, t: n }, n); x.addHand(x.me, h); } };
P.M01047 = x => { const u = x.B[pick(x.me.soul.t, x.B.length)]; if (!u) return; u.acted = true; const k = Math.trunc(sum(ALLAT, a => Math.max(0, x.foe.soul.a[a] || 0)) / 2); if (k) x.add([u], { hp: -k }); };
P.M01059 = x => { let k = Math.min(x.A.length, Math.trunc(x.me.grave.length / 3)), n = 0; for (const u of x.B) if (n < k && !u.acted) { u.acted = true; n++; drop(x.me, 3); } for (const u of x.A) if (n > 0 && !u.acted) { u.acted = true; n--; } };
P.M01064 = x => { const h = handU(x, x.foe)[0]; if (!h) return; const u = x.putAt(x.me, next(x), { ...h, k: x.S.uid++, made: true }); if (u) x.status([u], '데스', 1); const at = cd(x, h).at; setH(h, { a: at && at !== '무' ? { [at]: 1 } : {}, t: 1 }, 1); };
P.M01066 = x => { const n = sum(handU(x, x.me), h => lvH(x, h)); if (n) x.pool(x.B.slice(0, 2), n); };
P.M01073 = x => { const u = top(x.B, v => v.lv), n = landN(x, x.me, '대지'); if (!u || u.lv > n) return; const k = u.slot + 1; if (n >= x.raw(u, 'hp')) x.dropLands(x.me, L => cd(x, L).at === '대지', k); x.add([u], { hp: -n }); };
P.M01075 = x => { if (room(x, x.foe)) { const c = topU(x, x.me); if (c) x.putAt(x.foe, end(x.foe), c); } const u = x.A[0]; if (u) x.moveTo(u, x.foe, end(x.foe), false); if (room(x, x.me)) { const c = topU(x, x.foe); if (c) x.putAt(x.me, next(x), c); } };
P.M01081 = x => { const n = sum(x.A, u => x.raw(u, 'dp')); x.set(x.A, { dp: 0 }); if (n > 0) x.dmg(x.B.slice(0, 2), n, ['dp', 'hp']); };
P.M01083 = x => x.status(x.B, '패닉', 3);
P.M01089 = x => { const a = x.A[0], b = x.B[0], z = x.B.at(-1); if (!a || x.B.length < 2) return; x.coin([a], -1); x.coin([b], 1); const n = Math.trunc(x.raw(b, 'ap') / 2); if (n) x.add([z], { ap: -n, hp: -n }); };
P.M01093 = x => { const L = x.B, u = L[2]; if (u) { stop(L.slice(2)); die(x, u); } x.land(x.me); };
P.M01109 = x => { const n = Math.min(5, Math.trunc(Math.max(0, x.me.soul.a.숲 || 0) / 4)); for (let i = 0; i < n; i++) if (room(x, x.me)) { many(x, '엘프파이터', 1, 'U'); x.me.soul.a.숲 -= 4; } };
P.M01118 = x => { for (const Q of [x.me, x.foe]) { const h = x.hands(Q).find(c => cd(x, c).t === 'M'); if (h) setH(h, { a: {}, t: 1 }, 1); } };
P.M01119 = x => { let i = 0; while (i < 6 && x.me.hand[i]) i++; const u = i < 6 ? x.foe.field[i] : null; if (u?.kind !== 'U') return; const n = Math.max(0, x.me.soul.t) + Math.max(0, x.foe.soul.t); if (n) x.add([u], { hp: -n }); x.me.soul.t = x.foe.soul.t = 0; };
P.M01128 = x => { if (!room(x, x.me)) return; const G = x.foe.grave, i = G.findLastIndex(c => cd(x, c).t === 'M' && c.id !== x.src?.id); if (i >= 0) x.putAt(x.me, next(x), G.splice(i, 1)[0]); };
P.M01131 = x => { const g = Q => Math.trunc(x.graveN(Q, d => d.t === 'U') / 3), n = Math.min(g(x.me), g(x.foe)); for (let i = 0; i < n; i++) if (x.me.back.length < 10) x.me.back.push(newCard(x, x.idOf('꽃밭', 'L'))); for (let i = 0; i < 3 * n; i++) { topU(x, x.me); topU(x, x.foe); } };
P.M01135 = x => { const um = h => 'UM'.includes(cd(x, h).t), a = x.hands(x.foe).find(um); if (a) { x.takeHand(x.foe, a); if (room(x, x.me)) x.putAt(x.me, next(x), a); } const b = x.hands(x.me).find(um); if (!b || !x.handEmpty(x.foe)) return; x.takeHand(x.me, b); const n = lvH(x, b); setH(b, { a: {}, t: n }, n); x.addHand(x.foe, b); };

const gainH = (x, h, n, at) => { const k = h.costOv || cd(x, h).cost || { a: {}, t: lvH(x, h) }, m = Math.min(10, lvH(x, h) + n); setH(h, { a: at ? { ...k.a, [at]: (k.a[at] || 0) + n } : { ...k.a }, t: m }, m); return h; };
P.M00681 = x => { const H = handU(x, x.foe); if (H.length) { const n = x.hands(x.me).length; for (const h of H) if (lvH(x, h) >= n) { h.hm = h.hm || []; h.hm.push({ s: 'ap', set: 0, perm: true }, { s: 'hp', set: 1, perm: true }); } } else if (!x.me.hand[0]) x.me.hand[0] = gainH(x, self(x), 1); };
P.M00886 = x => { const n = x.srcLv(); x.me.nextSoul.t += n; if ((cnt(x.me) + cnt(x.foe) - n) % 2 === 0 && x.handEmpty(x.me)) x.addHand(x.me, gainH(x, self(x), 1)); };
P.M01184 = x => { const n = x.srcLv(), L = [...x.A, ...x.B].filter(u => u.lv <= n); x.vanish(L); const h = x.me.hand[0]; if (n >= 8 || !h || cd(x, h).t === 'L') return; x.me.hand[0] = gainH(x, self(x), L.length, '불'); x.me.grave.push(h); x.land(x.me); };
P.M01185 = x => { if (x.B.length > 4) { stop(x.B); return; } const n = x.A.length; if (n) x.set(x.B, { ap: u => Math.trunc(x.raw(u, 'ap') / (n + 1)), hp: u => Math.trunc(x.raw(u, 'hp') / (n + 1)) }); };
P.M01195 = x => { if (landN(x, x.me, '불') === 9 && room(x, x.me)) many(x, '화룡', 1, 'U', end(x.me)); };
P.M01208 = x => { let n = Math.min(x.A.length, handU(x, x.foe).length); for (const h of handU(x, x.foe)) if (n-- > 0) { const i = x.foe.hand.indexOf(h); x.foe.grave.push(h); x.foe.hand[i] = null; const c = botU(x, x.foe); if (c) x.foe.hand[i] = c; } };
P.M01217 = x => { const n = Math.min(x.A.length, x.B.length), A = [...x.A], B = [...x.B]; for (let i = 0; i < n; i++) if (x.skill(A[i]) === '조롱공격') { const a = A[i], b = B[i]; let v = x.up(b); const add = Math.min(v, 10 - a.lv);
  a.lvBack ??= a.lv; a.updBack ??= a.upd || 0; a.upd = (a.upd || 0) + add; a.lv += add; b.lvBack ??= b.lv; b.updBack ??= b.upd || 0; if (b.lv - v <= 0) v--; b.upd = (b.upd || 0) - v; b.lv -= v; if (v > 0) x.add([b], { hp: -v }); } };
P.M01234 = x => { const n = x.srcLv(); if (n >= x.turn % 10) { x.add(x.B.slice(0, n), { hp: -n }); return; } if (x.handEmpty(x.me)) x.addHand(x.me, gainH(x, self(x), 1)); };
P.M01238 = x => { const H = x.hands(x.me).slice(0, 2), n = sum(H, h => lvH(x, h)); for (const h of H) toss(x, x.me, h); if (H.length >= 2 && n > 0) { const u = x.B.find(v => v.lv >= n); if (u) die(x, u); } };
P.M01240 = x => x.add(x.B, { hp: u => -Math.abs(x.raw(u, 'dp') - x.up(u)) });
P.M01256 = x => { const n = Math.abs(x.hands(x.me).length - x.hands(x.foe).length); if (!n) return; x.add(x.A, { ap: -n }); x.add(x.B, { hp: -n }); };
P.M01265 = x => { const i = x.A.findIndex(u => x.d(u).at === '숲' && has(x, u, '마법')), e = x.B[i]; if (i >= 0 && e) x.set([e], { ap: 1, hp: 1 }); };
P.M01299 = x => { if (!landN(x, x.me, '대지')) return; x.dropLands(x.me, L => cd(x, L).at === '대지', 1); for (const u of x.B) { const d = Math.abs(u.lv - u.slot - 1); if (d) x.add([u], { hp: -d }); else die(x, u); } };
P.M01343 = x => { const u = x.B.reduce((m, v) => (!m || x.raw(v, 'ap') < x.raw(m, 'ap') ? v : m), null); if (u && x.raw(u, 'ap') <= 3) die(x, u); };
P.M01366 = x => { const L = x.A; if (L.length < 3) return; x.symbol([L[2]], 'hp=★'); die(x, L[0]); die(x, L[1]); };

// ---------- 5. 두 번째 묶음 ----------
const alive2 = Q => Q.field.filter(u => u?.kind === 'U');                 // 지금 남아 있는 유닛(파괴된 자리는 빼고 다시 셈)
const nth = (x, Q, n) => alive2(Q)[n - 1];
const par = (a, b) => (a - b) % 2 === 0;
const handBase = (x, h) => { const b = { ...x.base(cd(x, h)) }; for (const m of h.hm || []) if (m.set != null) b[m.s] = m.set; else if (m.d) b[m.s] += m.d; for (const [k, v] of Object.entries(h.hadd || {})) if (k in b) b[k] += v; return b; };
const ncs = (x, h) => { const n = lvH(x, h), k = h.costOv || cd(x, h).cost || { a: {}, t: n }; setH(h, { a: {}, t: k.t ?? n }, n); return h; };
P.M01307 = x => { const n = landN(x, x.me, '불') - sum(x.B, u => Math.max(0, x.raw(u, 'dp'))); if (n > 0) x.pool(x.B, n, ['hp']); };
P.M01309 = x => { let n = 0; for (const u of x.A) { const L = x.me.back[u.slot]; if (L && x.nlen(cd(x, L)) === x.len(u)) n++; } if (n) x.add(x.B, { hp: -n }); };
P.M01314 = x => { const n = Math.trunc((x.A.filter(u => x.d(u).at === '숲').length + 1) / 2); for (let i = 0; i < n && i < x.foe.back.length; i++) landTo(x, x.foe, i, '요정의숲'); };
P.M01357 = x => { const u = x.A.find(v => x.d(v).race === '프로그'); if (!u) return; for (const h of handU(x, x.foe)) if (par(lvH(x, h), u.lv)) { x.foe.hand[x.foe.hand.indexOf(h)] = newCard(x, x.idOf('마법개구리', 'U')); x.foe.grave.push(h); } };
P.M01375 = x => { const h = handU(x, x.me)[0]; if (h) { const n = lvH(x, h), b = handBase(x, h); x.set(x.B.filter(u => u.lv >= n).slice(0, 2), { ap: b.ap, dp: b.dp, hp: b.hp }); } const p = x.A.find(u => x.d(u).race === '펭귄'); if (p && !p.item) x.equip(p, x.idOf('펭귄깃발', 'I')); };
P.M01393 = x => { const u = x.B.at(-1), H = handU(x, x.foe); if (!u || !H.length) return; x.tradeHand(u, x.foe, H.reduce((m, h) => (lvH(x, h) < lvH(x, m) ? h : m))); };
P.M01395 = x => { const A = x.A, B = x.B; for (let i = 0; i < Math.min(A.length, B.length); i++) if (x.skill(A[i]) === '흡혈공격') { const d = Math.abs(A[i].lv - B[i].lv); if (d) x.add([B[i]], { hp: -d }); } };
P.M01398 = x => { const n = x.me.back.length; if (n <= 1 || !room(x, x.me)) return; const h = handU(x, x.me).find(c => lvH(x, c) === n && (cd(x, c).eq || []).some(e => e === '마법' || e === '장비')); if (!h) return; x.putAt(x.me, next(x), x.takeHand(x.me, h)); x.addHand(x.me, x.me.back.shift()); };
P.M01399 = x => { const f = d => (d.eq || []).includes('야수'), H = handU(x, x.me).filter(h => f(cd(x, h)) && lvH(x, h) >= 6); if (!H.length) return; for (const u of x.B) if (has(x, u, '야수') && u.lv >= 6) die(x, u); for (const h of H.slice(0, 5)) toss(x, x.me, h); };
P.M01403 = x => { for (const [Q, G] of [[x.me, x.foe.grave], [x.foe, x.me.grave]]) for (const h of handU(x, Q)) { const i = G.findLastIndex(c => cd(x, c).t === 'I'); if (i < 0) break; const [c] = G.splice(i, 1); Q.hand[Q.hand.indexOf(h)] = ncs(x, c); Q.grave.push(h); } };
P.M01410 = x => { for (const [Q, at] of [[x.me, next(x)], [x.foe, 0]]) { const h = handU(x, Q)[0], u = alive2(Q)[0]; if (h && u && room(x, Q) && x.len(u) === x.nlen(cd(x, h))) x.putAt(Q, at, x.takeHand(Q, h), { stun: true }); } };
P.M01417 = x => { [2, 1, 2, 1, 2].forEach((n, i) => { const u = nth(x, x.foe, i + 1); if (u) x.add([u], { hp: -n }); }); };
P.M01419 = x => { const a = x.A[0]; if (!a) return; const n = x.own(a), b = x.B.find(u => u.lv - x.blank(u) === n); if (b) stop([a, b]); };
P.M01420 = x => { const u = x.A.find(v => !v.acted); if (!u) return; const a = x.own(u), b = x.blank(u), p = nth(x, x.foe, 1); if (p) x.add([p], { hp: -a }); const q = nth(x, x.foe, 2); if (q) x.add([q], { hp: -b }); x.toDeck([u]); };
P.M01428 = x => { const m = x.magics(x.foe)[0]; if (m && (m.lv || 0) <= x.me.lp * 2) x.kill([m]); x.me.lp = 0; };
P.M01436 = x => { const [a, b] = x.B; if (!b) return; const p = x.raw(a, 'dp'), q = x.raw(b, 'dp'); x.set([b], { ap: p }); x.set([a], { ap: q }); };
AFTER.M01437 = (x, old) => { if (x.A.length >= 2) old(x); };
P.M01444 = x => { const h = handU(x, x.me)[0]; if (!h) return; const n = lvH(x, h); if (room(x, x.foe)) x.putAt(x.foe, end(x.foe), x.takeHand(x.me, h), { stun: true }); for (const m of x.hands(x.foe).filter(c => cd(x, c).t === 'M' && lvH(x, c) <= n)) if (room(x, x.me)) x.putAt(x.me, next(x), x.takeHand(x.foe, m)); };
P.M01450 = x => { const L = x.me.back.pop(); if (!L) return; x.me.grave.push(L); const n = x.nlen(cd(x, L)), h = handU(x, x.me).find(c => x.nlen(cd(x, c)) === n); if (h && room(x, x.me)) x.putAt(x.me, end(x.me), x.takeHand(x.me, h)); };
P.M01454 = x => { const n = x.me.soul.a.빛 || 0; if (n > 0) { x.pool(x.B, n); x.me.soul.a.빛 = 0; } };
AFTER.M01462 = (x, old) => { if (x.A.some(u => x.d(u).race === '에카마엘')) old(x); };
P.M01463 = x => { const a = top(x.A, u => u.lv), b = top(x.B, u => u.lv); if (!a || !b) return; if (a.lv < x.raw(b, 'hp')) { x.add([b], { hp: -a.lv }); return; } x.me.grave.push(x.pull(b)); };
P.M01469 = x => { for (let i = 0; i < 2 && x.handEmpty(x.me) && x.foe.grave.length; i++) x.addHand(x.me, ncs(x, x.foe.grave.pop())); };
P.M01493 = x => { const [a, b] = x.B; if (!b) return; const p = a.lv, q = b.lv; x.add([b], { hp: -p }); x.add([a], { hp: -q }); };

const DH = ['dp', 'hp'];
const upLv = (x, u, n) => { n = Math.min(n, 10 - u.lv); if (n > 0) { u.lvBack ??= u.lv; u.lv += n; } return Math.max(0, n); };   // 그 턴만 유소울 레벨 증가
P.M01512 = x => { const A = x.A, B = x.B; for (let i = 0; i < Math.min(A.length, B.length); i++) { const k = x.colors(A[i]).빛 || 0; if (k > 0) x.dmg([B[i]], Math.abs(k - x.raw(B[i], 'dp')), DH); } };
P.M01524 = x => { let n = 0; for (const u of x.A) if (x.skill(u) === '흡혈공격') { n += upLv(x, u, x.own(u)); x.grant([u], '일반공격'); } if (n) x.dmg(x.B.slice(0, 2), n, DH); };
P.M01529 = x => { const u = x.B[0]; if (!u || !room(x, x.me)) return; const n = x.len(u), H = x.hands(x.foe).filter(h => cd(x, h).t === 'M' && lvH(x, h) < n); if (!H.length) return; x.putAt(x.me, end(x.me), x.takeHand(x.foe, H.reduce((m, h) => (lvH(x, h) > lvH(x, m) ? h : m))), { stun: true }); };
P.M01530 = x => { const u = x.B.find(v => Math.abs(x.raw(v, 'ap') - x.raw(v, 'hp')) >= 4); if (u) die(x, u); };
P.M01570 = x => { const u = x.B[0], n = Math.max(0, x.me.soul.t); if (!u || u.lv > n) return; die(x, u); x.me.soul.t = 0; };
P.M01578 = x => { const a = x.A[0]; if (!a || !room(x, x.me)) return; const b = x.B.find(v => [x.raw(a, 'ap'), x.raw(a, 'hp')].includes(x.raw(v, 'hp'))); if (!b) return; x.moveTo(b, x.me, end(x.me), false); x.moveTo(a, x.foe, end(x.foe), false); };
P.M01584 = x => { const f = u => -Math.abs(x.own(u) - x.up(u)); x.add(x.B, { ap: f, dp: f, hp: f }); };
P.M01596 = x => { const B = x.B; x.A.filter(u => x.d(u).at === '암흑').slice(0, 2).forEach((u, i) => { const n = x.raw(u, 'ap') + x.raw(u, 'dp') + x.raw(u, 'hp') - 1; x.set([u], { ap: 0, dp: 0, hp: 1 }); if (B[i] && n > 0) x.dmg([B[i]], n); }); };
P.M01619 = x => { const u = x.A[0], n = u ? x.raw(u, 'dp') : 0; if (n <= 0) return; die(x, u); x.dmg(x.B, n, DH); };
P.M01621 = x => { const u = x.A[0]; if (!u || !room(x, x.me)) return; const n = x.raw(u, 'ap'); die(x, u); const c = topU(x, x.me, (d, c) => (c.lvOv ?? d.lv) === n); if (c) x.putAt(x.me, next(x), c); };
P.M01629 = x => { const u = x.B.at(-1), h = handU(x, x.me)[0]; if (!u || !h || x.own(u) !== (x.me.soul.a.금속 || 0)) return; const i = x.me.hand.indexOf(h); x.me.hand[i] = ncs(x, x.pull(u)); x.me.grave.push(h); };
P.M01633 = x => { const n = x.me.lp; if (n <= 0 || !room(x, x.me)) return; const u = x.putAt(x.me, next(x), x.idOf('지저습격', 'U')); if (!u) return; u.base = { ...u.base, ap: x.me.back.length, hp: n }; x.status([u], '회피', 1); };
P.M01643 = x => { const A = x.A, B = x.B; for (let i = 0; i < Math.min(A.length, B.length); i++) { const d = Math.abs(x.raw(A[i], 'dp') - x.raw(B[i], 'dp')); if (d) x.add([B[i]], { hp: -d }); } };
P.M01656 = x => { let n = 0; for (const k of ALLAT) { n += Math.max(0, x.foe.soul.a[k] || 0); x.foe.soul.a[k] = 0; } x.me.soul.a.숲 = (x.me.soul.a.숲 || 0) + n; x.me.soul.t += n; };
P.M01659 = x => { let n = Math.min(x.B.length, x.me.soul.a.금속 || 0); for (const u of x.B) { const h = x.me.hand[u.slot]; if (n > 0 && h && cd(x, h).at === '금속' && lvH(x, h) > 0) { x.dmg([u], lvH(x, h)); n--; } } };
P.M01669 = x => { const f = d => d.race === '독', a = x.A.find(u => f(x.d(u))), h = handU(x, x.me).find(c => f(cd(x, c))), B = x.B; if (a && B[0]) x.dmg([B[0]], x.raw(a, 'ap'), DH); if (!h || !B.length || B.length <= 1 && a) return; x.dmg([B.at(-1)], handBase(x, h).ap, DH); (h.hm = h.hm || []).push({ s: 'ap', set: 0, perm: true }); };
P.M01671 = x => { const h = handU(x, x.me).find(c => cd(x, c).race === '골렘'), id = x.idOf('골렘의심장', 'I'); if (!h) return; { x.me.hand[x.me.hand.indexOf(h)] = newCard(x, id); x.me.grave.push(h); const m = x.magics(x.foe)[0]; if (m) { const i = m.slot; x.foe.field[i] = null; x.foe.grave.push(m.card); x.putAt(x.foe, i, x.idOf('낙석', 'M')); return; } } const u = x.A.find(v => x.d(v).race === '골렘' && !v.item); if (u) x.equip(u, id); };
P.M01579 = x => { const n = x.srcLv(), h = x.hands(x.foe).find(c => 'UM'.includes(cd(x, c).t) && lvH(x, c) < n); if (h && room(x, x.me)) { x.putAt(x.me, end(x.me), x.takeHand(x.foe, h), { stun: true }); return; } if (x.handEmpty(x.me)) x.addHand(x.me, gainH(x, self(x), 1)); };

// 수치·소울을 정해서 만든 유닛: v = {ap, dp, hp}, k = 유소울 {속성: 수}, up = 무소울(유지비)
const born = (x, Q, at, name, v, k, up, o = {}) => { const id = x.idOf(name, 'U'), n = Math.min(10, sum(Object.values(k), c => c) + up), u = x.putAt(Q, at, { id, k: x.S.uid++, made: true, costOv: { a: k, t: n }, lvOv: n, lvPerm: true }, o); if (!u) return null; u.base = { ...u.base, ...v }; u.lv = n; u.upd = up - (x.card(u.card).up || 0) + (u.handUp || 0); return u; };
const bestH = (x, Q, f = () => true) => handU(x, Q).filter(h => f(cd(x, h), h)).reduce((m, h) => (!m || lvH(x, h) > lvH(x, m) ? h : m), null);
P.M01685 = x => { for (const Q of [x.me, x.foe]) { const h = bestH(x, Q); if (!h || !room(x, Q)) continue; const u = x.putAt(Q, end(Q), x.takeHand(Q, h), { stun: false }); if (u && Q === x.me && x.d(u).n === '레아이이르') x.status([u], '중급강화', 2); } };
AFTER.M01689 = (x, old) => { if (x.A.some(u => x.d(u).race === '비스트')) old(x); };
P.M01699 = x => { const H = handU(x, x.me).filter(h => cd(x, h).race === '뮤턴트'), n = H.length; for (const h of H) toss(x, x.me, h); for (const [Q, at] of [[x.me, next(x)], [x.foe, 0]]) for (let i = Math.min(n, room(x, Q)); i > 0; i--) x.putAt(Q, at, x.idOf('볼케이노', 'M')); };
P.M01735 = x => { const t = u => x.d(u).aff === '트윙클', a = x.A.find(t), b = x.A.find(u => !t(u)); if (a && b) { const n = x.raw(a, 'ap') + x.raw(b, 'ap'); if (n > 0) x.pool(x.B.slice(0, 2), n, DH); } };
P.M01736 = x => { const n = x.srcLv(), u = room(x, x.me) ? x.B.find(v => x.own(v) === n) : null; if (u) { x.putAt(x.me, next(x), { ...u.card, k: x.S.uid++, made: true }); return; } const h = x.me.hand[0]; if (h) { x.me.hand[0] = gainH(x, self(x), 1, '빛'); x.me.grave.push(h); } };
P.M01752 = x => { const [a, b] = x.A; if (!b || room(x, x.foe) < 2) return; const n = a.lv + b.lv; x.moveTo(b, x.foe, end(x.foe), false); x.moveTo(a, x.foe, end(x.foe), false); let m = null; for (const u of alive2(x.foe)) if (u.lv >= (m ? m.lv : n)) m = u; if (m) x.moveTo(m, x.me, end(x.me), false); };
P.M01755 = x => { let ap = 0, hp = 0, a = 0, b = 0; const u = x.A.find(v => v.lv <= 5), h = handU(x, x.me).find(c => lvH(x, c) <= 5); if (u) { a = u.lv; ap += x.raw(u, 'ap'); hp += x.raw(u, 'hp'); die(x, u); } if (h) { const v = handBase(x, h); b = lvH(x, h); ap += v.ap; hp += v.hp; toss(x, x.me, h); } if (hp > 0 && room(x, x.me)) born(x, x.me, next(x), '극과극의영혼', { ap, hp }, { 빛: a }, b); };
P.M01756 = x => { const u = x.A[0], n = x.srcLv(); if (u && !(u.kills > 0)) { die(x, u); if (room(x, x.foe) && n < 10) { x.putAt(x.foe, 0, gainH(x, self(x), 1), { stun: false }); return; } } turnGain(x, x.foe, n, '빛'); };
P.M01767 = x => { const a = handU(x, x.foe)[0]; if (!a) return; for (const h of x.hands(x.foe)) if (h !== a && cd(x, h).t !== 'L') { x.foe.hand[x.foe.hand.indexOf(h)] = { ...a, k: x.S.uid++, made: true }; x.foe.grave.push(h); } };
P.M01768 = x => { x.A.forEach((u, i) => { const e = x.B[i]; if (e && x.d(u).race === '일루젼') { const n = x.coins(u); if (n) x.add([e], { ap: -n, hp: -n }); } }); };
P.M01771 = x => { x.me.soul.a.숲 = 2 * (x.me.soul.a.숲 || 0); };
P.M01795 = x => { if (x.B.length < 3) return; const c = ALLAT.map(a => x.B.filter(u => x.d(u).at === a).length); if (c.every(n => n === c[0])) return; const m = Math.max(...c), keep = [ALLAT[c.indexOf(m)], ALLAT[c.lastIndexOf(m)]]; for (const u of x.B) if (!keep.includes(x.d(u).at)) die(x, u); };
P.M01808 = x => { const E = x.A.filter(u => x.d(u).race === '에카마엘'), L = x.B.slice(0, E.length), n = L.length; if (!n) return; x.set(L, { ap: 0, hp: 1 }); x.status(E.slice(0, n), '데스', 2); };
P.M01811 = x => { const m = x.magics(x.foe)[0]; if (!m) return; const i = m.slot; x.foe.field[i] = null; x.foe.grave.push(m.card); x.putAt(x.foe, i, x.idOf('하울링피어', 'M')); many(x, '메리어플로', Math.min(room(x, x.me), x.B.length), 'U'); };
P.M01850 = x => { const take = Q => { const i = Q.grave.findLastIndex(c => c !== x.src && cd(x, c).t === 'M' && cd(x, c).n !== '깜짝시험'); return i < 0 ? null : Q.grave.splice(i, 1)[0]; }; for (const [Q, R] of [[x.me, x.foe], [x.foe, x.me]]) if (room(x, R)) { const c = take(Q); if (c) { x.putAt(R, end(R), c, { stun: true }); Q.nextSoul.t -= end(R); } } };
P.M01879 = x => { const h = x.hands(x.me)[0]; if (!h) return; const n = x.nlen(cd(x, h)), u = top(x.B.filter(v => x.len(v) === n), v => v.lv); if (!u) return; x.status([u], '표적', 2); if (u.lv <= 5 && !x.me.hand[0]) x.me.hand[0] = gainH(x, self(x), 1); };
P.M01883 = x => { const i = x.me.back.findIndex(L => cd(x, L).at === '대지'); if (i < 0) return; const ap = x.graveN(x.me, d => d.t === 'U'); x.me.grave.push(x.me.back.splice(i, 1)[0]); if (!room(x, x.me)) return; const b = x.turn % 10; let a = Math.trunc(x.turn / 10) % 10; if (a + b > 10) a = 10 - b; const u = born(x, x.me, next(x), '모래의형상화', { ap, dp: handU(x, x.me).length, hp: x.me.back.length + 1 }, { 대지: b }, a); if (u) x.status([u], '속박', 2); };
P.M01915 = x => { const a = x.hands(x.me)[0], b = x.hands(x.foe)[0], t1 = a && cd(x, a).t, t2 = b && cd(x, b).t, h = x.hands(x.me).find(c => cd(x, c).t === t2); if (h) toss(x, x.me, h); if (t1) for (const c of x.hands(x.foe).filter(c => cd(x, c).t === t1).slice(0, 2)) toss(x, x.foe, c); };
P.M01917 = x => { if (x.A.length >= 2) x.status(x.A.slice(0, 2), '합심', 3); };
P.M01918 = x => { if (x.B.length >= 2) x.status(x.B.slice(0, 2), '질투', 3); };

P.M01928 = x => { for (const Q of [x.me, x.foe]) { const L = alive2(Q), v = L.map(u => [u.lv, x.up(u)]).reverse(); L.forEach((u, i) => { const [n, up] = v[i]; x.paint(u, n); const at = x.d(u).at, c = Math.max(0, n - up); u.soulOv = { a: at && at !== '무' ? { [at]: c } : {}, t: n }; u.upd += up; }); } };
AFTER.M01976 = (x, old) => { const t = x.me.nextSoul.t; old(x); x.me.nextSoul.t = t; };
P.M01977 = x => { for (const h of handU(x, x.foe)) if (!h.item && !h.eqItem) h.item = undefined; for (const u of x.A) if (!u.item) x.equip(u, x.idOf('십만sp', 'I')); };
P.M01986 = x => { const n = x.B.length; for (const u of x.B) { const a = x.coins(u); x.coin([u], n); const d = x.coins(u) - a; if (d > 0) x.add([u], { hp: -d }); } const u = x.A[0]; if (u && n && [...x.hands(x.me), ...x.me.grave, ...x.magics(x.me).map(m => m.card)].some(c => cd(x, c).n === '전투혼란')) x.add([u], { dp: n }); };
P.M02017 = x => { const u = x.A.find(v => ['트윙클', '빛바람용병단'].includes(x.d(v).aff)), p = u ? x.raw(u, 'ap') : 0; const m = p > 0 ? x.magics(x.foe).find(c => (c.lv || 0) <= p) : null; if (m) { const n = x.nlen(cd(x, m.card)); x.moveTo(m, x.foe, 9, true); x.pool(x.B.slice(0, 2), n + p, DH); return; } if (x.srcLv() > 1 && x.handEmpty(x.me)) { const h = self(x); setH(h, { a: {}, t: 1 }, 1); x.addHand(x.me, h); } };
P.M02027 = x => { const c = {}; for (const d of [...handU(x, x.me).map(h => cd(x, h)), ...x.A.map(u => x.d(u))]) c[d.race] = (c[d.race] || 0) + 1; const m = Math.max(0, ...Object.values(c)); if (!m || c.고블린 !== m) return; const t = x.me.soul.t; let k = t + 1; if (k <= 0) return; for (const g of [...x.me.grave]) { if (!room(x, x.me)) break; const d = cd(x, g); if (d.t !== 'U' || d.race !== '고블린' || g === x.src || lvH(x, g) > k) continue; k -= lvH(x, g); x.ungrave(g); x.putAt(x.me, end(x.me), g); } x.me.soul.t = Math.max(0, t - (t + 1 - k)); };
P.M02036 = x => { if (x.A.length !== 1) return; stop(x.B.length === 2 ? x.B : x.A); };
P.M02038 = x => { const g = x.A.find(u => x.d(u).race === '자이언트'); if (!g) return; let n = x.raw(g, 'ap'); const o = x.A.find(u => u !== g && u.lv <= g.lv); if (o) { n += x.raw(o, 'hp'); die(x, o); } if (n > 0) x.pool(x.B.slice(0, 2), n, DH); };
P.M02045 = x => { const f = d => d.race === '스켈톤', h = handU(x, x.me).filter(c => f(cd(x, c))).length, n = h + x.A.filter(u => f(x.d(u))).length; if (n) x.dmg(x.B.slice(0, 6 - h), n, DH); };
P.M02057 = x => { const u = x.A.find(v => has(x, v, '장비')); if (!u || !x.handEmpty(x.foe)) return; const c = x.handTo(u, x.foe); if (!c) return; ncs(x, c); const n = handBase(x, c).ap; if (n > 0) for (const h of handU(x, x.foe)) { if (handBase(x, h).hp <= n && !/[★▲]/.test((cd(x, h).st || '').split('/')[2] || '')) toss(x, x.foe, h); else (h.hm = h.hm || []).push({ s: 'hp', d: -n, perm: true }); } };
P.M02073 = x => { const n = Math.min(room(x, x.me), 2 * x.B.length), all = x.A.length && x.A.every(u => x.skill(u) === '치명공격'); for (let i = 0; i < n; i++) { const u = x.putAt(x.me, next(x), x.idOf('천년구렁이', 'U')); if (u && all) u.base = { ...u.base, ap: u.base.ap + 2 }; } };
P.M02092 = x => { const h = handU(x, x.me).find(c => cd(x, c).race === '슬라임'); if (!h) return; const n = lvH(x, h); toss(x, x.me, h); for (let i = Math.min(n, room(x, x.me)); i > 0; i--) { const u = x.putAt(x.me, next(x), x.idOf('트윈슬라임', 'U')); if (u) { x.status([u], '행운', 3); x.status([u], '중급불안정', 3); } } };
P.M02095 = x => { if (!room(x, x.me)) return; const G = [...x.foe.grave].reverse(), ok = c => cd(x, c).t === 'U' && (cd(x, c).eq || []).includes('야수') && lvH(x, c) >= 4, F = G.filter(ok); if (!F.length) return; const m = Math.min(...F.map(c => lvH(x, c))), k = F.findIndex(c => lvH(x, c) === m), b = G.slice(k).find(ok); if (!b) return; x.ungrave(b); const u = x.putAt(x.me, end(x.me), b); if (u) x.me.nextSoul.t -= x.own(u); };   // 원작은 'n번째 야수'의 번호를 소각장 위치로 씀
P.M02097 = x => { const h = x.hands(x.me).find(c => cd(x, c).t === 'I'); if (!h) return; const n = x.nlen(cd(x, h)); toss(x, x.me, h); const k = Math.min(n, x.me.grave.length); x.me.grave.splice(0, k); x.dmg(x.B.slice(0, 2), k + n); };
P.M02098 = x => { const f = d => d.race === '휴먼', u = x.A.find(v => f(x.d(v))), h = handU(x, x.me).find(c => f(cd(x, c))); if (!u || !h) return; const n = x.raw(u, 'dp') + handBase(x, h).ap; if (n > 0) x.pool(x.B, n); if (room(x, x.foe)) x.putAt(x.foe, end(x.foe), x.takeHand(x.me, h), { stun: true }); };

// ---------- 6. 세 번째 묶음 ----------
const upTurn = (u, n) => { n = Math.min(n, 10 - u.lv); if (n > 0) { u.updBack ??= u.upd || 0; u.lvBack ??= u.lv; u.upd = (u.upd || 0) + n; u.lv += n; } };   // 그 턴만 무소울(유지비) 레벨 증가
// 그 턴만 레벨 n 감소(1까지): 무소울부터, 그다음 유소울
const lvDown = (x, u, n) => { n = Math.min(n, u.lv - 1); if (n <= 0) return 0; const up = x.up(u), d = Math.min(n, up); u.lvBack ??= u.lv; u.updBack ??= u.upd || 0; u.upd = (u.upd || 0) - d; u.lv -= n; const c = x.colors(u); let r = n - d; if (r > 0 && Object.keys(c).length) { u.soulBack = u.soulBack || { v: u.soulOv }; for (const a of Object.keys(c)) { const q = Math.min(r, c[a]); c[a] -= q; r -= q; } u.soulOv = { a: c, t: u.lv }; } return n; };
// 방어 쪽 특수기술 이름(나머지는 공격 쪽)
const DEFSK = new Set('강한격노 강한헌신방어 게놈뮤테이션 격노 경험전달 고백 고양이언니 공성지원 공주의하사품 교국의기도 구원자의인장 균열의방관자 균형의수호자 그린그로우 그림자제거 그림자폭발 극지의영혼 근원의지혜 글리터윈드 금상첨화 기선제압 기술방어 기술제거 기술차단 기술흡수 기타슬래핑 끝없는단련 내면의의지 네버엔딩배틀 네이밍디펜스 네이밍크립트 눈사람소환 눈사람제작 다리와뿌리 다이아몬드 다잉메세지 다크로어의힘 다크켄드플로 달부수기 달콤한선물 대지강타 더블디펜스 데들리포이즌 데스메모리 데스미로잉 도플갱어 돌연변이확산 들풀의의회 디멘션게이트 디토네이트 땅의숨결 라이징좀비 랜드루인 랜드리벤지 랜드스크림 랜드이모탈 레벨링프레셔 레벨쉬프트 레비의수호 레이셜디펜스 룬워드 리바이브 리사이클매직 리컨스티튜션 리턴밸류 리플렉션실드 리플렉션아머 마법눈덩이 마법변환 마스터콜링 마인드컨트롤 만월의광기 망명 매력발산 매직스크롤 매혹능력 메모리얼 메타포 무료한할로윈 무지개솔변환 무한의공포 무한의생명력 미스릴사인 미스테리스톤 바다의노래 바다의지원 반격준비 방어자세 버닝웨이브 번식능력 범인색출 복수요청 복수의의지 봉인 부채춤 부활의주문 북해의수호 불길한예감 불의분노 브레인스톰 블러드리벤지 블러드밤 블러드스윕 블러드퓨리 비기전수 비밀의전수자 비파연주 빙결의대지 사기증진 산타어시스트 상황예측 서먼데스애쉬 서먼빅버드 서먼슬라임 서먼헌터 선물하기 소녀의장난감 소울링디펜스 소울방어 소울번 소울익스플로 소울제압 솔리스톨 솔블러싱 수호의문장 수호의방어구 수호자출현 수호희생 숲의분노 스몰캐슬 스킬커넥션 스페이드 스포트라이트 슬픈자의영광 시공의단절 시체부활 신념의관철 신령 신앙의힘 신입생환영회 신품제작 실드오오라 쓰나미 씰브레이커 아너메달 아르슬만축제 악마의할로윈 암살무기투척 야수압도 야수회피 어드바이즈 어스브레스 어스쇼크 어스스크림 얼라이디펜스 에코카피 에피소드링크 엑서레센시 역사의보복 역전의용사 연합국의의지 영광의기사 영웅의외침 영혼의맹약 영혼의사슬 영혼의지배 영혼추출 영혼탐식 영혼해방 예측방어 오미너스문 옵스트럭트 요원파견 용병단후퇴 용의조각상 운명의끈 워킹우드 워터퓨리 웨폰그라비티 위대한업적 위압방어 유물발견 유성검막 유전자변이 유혹의목소리 이미지카피 인도자 인세인디퓨젼 인연의끈 일곱개의총신 일루젼미러 일반방어 자이언트킬링 장비압도 저승길안내 전략예측 전주곡 절대의지배자 죄의무게 주문압도 주시능력 죽음의입맞춤 중급코인양도 증오능력 증오확산 지옥의권세 진정한평화 질주능력 짝수저주 차원의틈 창조물의복종 천리안 천상의지휘 체인징밸류 초자연화 춤추는불길 카드배리어 캣송 커즈드밀 켄드익스플로 코로시온 코스튬리턴 코인디펜스 코인순화 코인양도 코인플레어 코인플레임 콜드윈터 크로스카운트 크루콜링 타나셔스 타임리커버 탈렌티움 태풍의눈 튜터 트리플스피어 파워트렌스 팜므파탈 페이트 펭귄탈출기술 편대비행 평화의상징 포레스카운터 포레스트리젠 포어캐스팅 포이즌더스트 풍요로운대지 프레셔 플라워그로우 피어프레셔 하트 학살의춤 한계구현 할로윈데이 할로윈파티 합동과제 합심공격 핫섬머 핫윈드 행운의상징 헌신방어 헤리티지 헬피닉스 현명한지휘 혼고에의의지 혼돈의꿈 혼란의숲 혼의전수 혼의정수 홀리데이 홀리디펜스 홀리오오라 환상압도 환상제압 환상폭발 희생봉인'.split(' '));
// 카드에는 일반공격·속성 이름만 적혔지만 원작에서 특수기술로 세는 유닛(공격/방어)
const HIDA = new Set('U03303 U06071 U06072 U06075 U06079 U06080 U06081 U06082 U06084 U06106 U06107 U06108 U06109 U06110 U06111 U06112 U06353 U06355 U06356 U06357 U06358 U06359 U06360 U06361 U06362 U06363 U06364 U06365 U06366 U06417 U06418 U06419 U06420 U06421 U06422 U06423 U06490 U06491 U06496 U06514 U06876 U06877 U06878 U06879 U06880 U06881 U06882 U07025 U07029 U07066 U07657 U07658 U07659 U07660 U07661 U07662 U07663 U08299 U08300 U08301 U08302 U08303 U08304 U08305 U08308 U08309 U08310 U08312 U08313 U08337 U08338 U08339 U08340 U08342 U08343 U08380 U08381 U08382 U08383 U08384 U08385 U08386 U08392 U08394 U08403 U08404 U08405 U08406 U08407 U08408 U08409 U08439 U08440 U08441 U08442 U08443 U08444 U08445 U08453 U08454 U08470 U08471 U08472 U08473 U08474 U08475 U08476 U08505 U08506 U08507 U08508 U08509 U08510 U08511 U08512 U08513 U08561 U08599 U08601 U08602 U08608 U08623 U08630'.split(' ')), HIDD = new Set('U08299 U08300 U08301 U08302 U08303 U08304 U08305 U08308 U08309 U08310 U08312 U08313 U08337 U08338 U08339 U08340 U08342 U08343 U08380 U08381 U08382 U08383 U08384 U08385 U08386 U08392 U08394 U08403 U08404 U08405 U08406 U08407 U08408 U08409 U08439 U08440 U08441 U08442 U08443 U08444 U08445 U08453 U08454 U08470 U08471 U08472 U08473 U08474 U08475 U08476 U08485 U08506 U08507 U08508 U08509 U08510 U08511 U08512 U08513 U08561 U08599 U08601 U08602 U08608 U08610 U08623 U08630 U08643 U08644 U08645 U08646 U08647 U08648 U08649 U08650 U08651 U08652 U08653 U08654 U08655 U08656 U08664 U08665 U08666 U08667 U08668 U08669 U08670'.split(' '));
const skills = (x, u) => (x.skill(u) || '').split('/').map(s => s.replace(/공격기술$/, '공격'));
const hasK = (x, u, n) => skills(x, u).includes(n);
const atkSk = (x, u) => HIDA.has(u.card.id) && !u.gsk && !u.sealed || skills(x, u).some(s => s && s !== '일반공격' && !DEFSK.has(s) && !ALLAT.includes(s));
const defSk = (x, u) => HIDD.has(u.card.id) && !u.gsk && !u.sealed || skills(x, u).some(s => DEFSK.has(s));
const nameN = (x, L, n) => L.filter(c => cd(x, c).n === n).length;
const apCut = (x, L, n) => { if (n > 0) x.add(L, { ap: u => -Math.max(0, Math.min(n, x.raw(u, 'ap'))) }); };
P.M02105 = x => { const n = x.B.length; if (!n || !room(x, x.foe)) return; const H = handU(x, x.foe); if (!H.length) return; const h = n % 2 ? H.reduce((m, c) => (lvH(x, c) < lvH(x, m) ? c : m)) : H.reduce((m, c) => (lvH(x, c) > lvH(x, m) ? c : m)), k = lvH(x, h), B = x.B; x.putAt(x.foe, end(x.foe), x.takeHand(x.foe, h)); const e = B.find(u => u.lv <= k); if (e) die(x, e); };
P.M02112 = x => { const n = Math.abs((x.me.soul.a.물 || 0) - Math.max(0, x.foe.soul.t)), k = x.B.length; if (k && n) x.dmg(x.B.slice(0, 2), Math.ceil(n / k), DH); x.me.soul.a.물 = 0; };
P.M02124 = x => { const a = x.A.at(-1), b = x.B.at(-1); if (!a) return; x.status([a], '속박', 1); if (b) { x.status([b], '속박', 1); if (room(x, x.me)) x.moveTo(b, x.me, next(x)); } };
P.M02126 = x => { const n = 6 - x.hands(x.me).length; if (n > 0) { const L = x.A.filter(u => plain(x, u) && (x.colors(u).빛 || 0) > 0); x.add(L, { ap: n, hp: n }); x.status(L, '정화', 1); } };
P.M02129 = x => { const h = x.hands(x.me).find(c => cd(x, c).at === '암흑'); if (!h) return; const n = lvH(x, h); if (n <= 0 || !room(x, x.me)) return; toss(x, x.me, h); const k = x.me.grave.filter(c => c.id === 'M02128').length, id = ['U00163', 'U03012', 'U02074', 'U02623', 'U03899'][Math.min(4, k)]; for (let i = Math.min(n, room(x, x.me)); i > 0; i--) x.putAt(x.me, end(x.me), id); };
P.M02157 = x => { const a = x.A.length, b = x.B.length; if (a < b) return; x.phys(x.B.slice(0, a), a + 1); turnGain(x, x.me, b, '금속'); };
P.M02168 = x => { const k = nameN(x, [...x.hands(x.me), ...x.me.grave], '블러드플레임') + 1; x.status(x.A.filter(u => x.d(u).race === '데몬').slice(0, k + 1), '중급분노', k); };
P.M02190 = x => { const h = handU(x, x.me).find(c => cd(x, c).at === '빛'); if (h) { const n = handBase(x, h).dp + 1; toss(x, x.me, h); if (n > 0) x.dmg(x.B, n, DH); } const e = handU(x, x.foe)[0]; if (e) { const n = handBase(x, e).dp; toss(x, x.foe, e); apCut(x, alive2(x.me), n); } };
P.M02191 = x => { const n = x.hands(x.me).length, L = [...x.A.map(u => x.d(u)), ...handU(x, x.me).map(h => cd(x, h))]; let k = n - 1; if (L.length && L.every(d => d.race === '좀비')) k++; if (k <= 0) return; for (let i = Math.min(6 - n, room(x, x.me)); i > 0; i--) { const u = x.putAt(x.me, next(x), 'U00004'); if (u) u.base = { ...u.base, ap: k, hp: k }; } };
P.M02192 = x => { const a = x.A.find(u => x.d(u).at === '암흑'), f = x.A[0]; if (!a || x.len(a) !== x.B.length) return; for (const u of x.B) x.morphTo(u, f.card.id); };
P.M02193 = x => { const t = u => x.raw(u, 'ap') + x.raw(u, 'dp') + x.raw(u, 'hp'); for (let i = Math.max(x.A.length, x.B.length); i > 0; i--) { const a = nth(x, x.me, i), b = nth(x, x.foe, i); if (!a || !b) continue; const d = t(a) - t(b); if (d > 0) x.add([b], { hp: -d }); else if (d < 0) x.add([a], { hp: d }); } };

P.M02127 = x => { const h = handU(x, x.me).find(c => cd(x, c).aff === '스튜던트'); if (!h || !room(x, x.me)) return; const n = x.nlen(cd(x, h)), c = { id: h.id, k: x.S.uid++, made: true }; setH(c, { a: {}, t: n }, n); const u = x.putAt(x.me, next(x), c); if (u) { u.base = { ...u.base, ap: n, hp: n }; u.upd = -(x.card(u.card).up || 0) + (u.handUp || 0); } };
P.M02130 = x => { const n = x.A.length; if (!n) return; for (const u of x.B) lvDown(x, u, n); for (const u of x.A) upTurn(u, n); x.grant(x.A, '강한공포공격'); };
P.M02139 = x => { const L = x.me.back[0]; if (!L || !room(x, x.me)) return; const p = L.prodOv || cd(x, L).prod || { a: {} }, n = Math.min(room(x, x.me), p.a?.숲 || 0); if (n <= 0) return; many(x, '나무귀신', n, 'U'); x.me.back.shift(); x.me.grave.push(L); };
P.M02186 = x => { const a = x.A.at(-1), b = x.B.at(-1); if (!a || !b) return; const p = a.lv, q = b.lv; let k = 0; if (x.handEmpty(x.me)) { const c = x.handTo(b, x.me); if (c) { ncs(x, c); k++; } } if (x.handEmpty(x.foe)) { const c = x.handTo(a, x.foe); if (c) { ncs(x, c); k++; } } const n = Math.abs(p - q); if (n && k === 2) x.add(alive2(x.me), { ap: n, hp: n }); };

const paintDown = (x, u, n) => { let k = 0; while (k < n && u.lv > 1) { const c = x.colors(u), a = ALLAT.find(q => (c[q] || 0) > 0); if (!a) break; u.lvBack ??= u.lv; u.soulBack = u.soulBack || { v: u.soulOv }; const up = x.up(u); c[a]--; u.lv--; u.soulOv = { a: c, t: u.lv }; k++; } return k; };   // 그 턴만 유소울 감소
const minH = (x, Q) => handU(x, Q).reduce((m, h) => (!m || lvH(x, h) < lvH(x, m) ? h : m), null);
const lowU = L => L.reduce((m, u) => (!m || u.lv < m.lv ? u : m), null);
const selfHand = (x, n, at) => { if (x.handEmpty(x.me)) x.addHand(x.me, gainH(x, self(x), n, at)); };
P.M02212 = x => { const [a, b] = x.B; if (a && b && (x.d(a).race === x.d(b).race && x.d(a).race !== '없음' || x.d(a).aff === x.d(b).aff && x.d(a).aff !== '없음')) { x.handTo(a, x.foe); x.handTo(b, x.foe); return; } if (x.srcLv() < 4) selfHand(x, 1); };
P.M02214 = x => { const a = top(x.B, u => u.lv), b = lowU(x.B); if (!a) return; for (const u of a === b ? [a] : [b, a]) { x.status([u], '중급저주', 3); x.status([u], '중급블라인드', 3); } };
P.M02215 = x => { const u = x.A[0]; if (u) { upLv(x, u, x.len(u)); x.grant([u], '기선제압'); x.add([u], { ap: 1, hp: 1 }); } for (const v of [x.B[1], x.B[0]]) if (v) { paintDown(x, v, x.len(v)); x.grant([v], '솔감소'); } };
P.M02222 = x => { const n = sum(x.magics(x.me), m => m.lv || 0) + (x.magics(x.me).some(m => m.slot === x.mslot) ? 0 : x.srcLv()); const L = x.B.filter(u => u.lv > n); x.set(L, { ap: n, dp: n, hp: n }); };
P.M02236 = x => { const B = x.B; if (B.length < 3) return; for (const u of [B.at(-1), B[0]]) x.morphTo(u, x.idOf('패러사이트웜', 'U')); x.status(B.slice(1, -1), '피어', 3); };
P.M02240 = x => { const u = x.A.find(v => x.d(v).race === '일루젼'); if (!u) return; let k = nameN(x, [...x.hands(x.me), ...x.me.grave], '리마인딩') + nameN(x, [...x.hands(x.me), ...x.me.grave], '환상의얼음성'); const n = Math.min(7, handU(x, x.me).filter(h => cd(x, h).race === '일루젼').length + (x.coinN(u, 'ap') || 0)); if (n > 0) for (const v of x.B.slice(0, k)) x.dmg([v], n, DH); x.me.grave = x.me.grave.filter(c => cd(x, c).n !== '리마인딩' || c === x.src); };
P.M02243 = x => { const n = x.A.filter(u => x.d(u).race === '페어리').length; if (!n) return; const k = nameN(x, [...x.hands(x.me), ...x.me.grave], '소울트위스트') + 2; for (const v of x.B.slice(0, k)) x.dmg([v], n + (v.st || []).length, DH); };
P.M02245 = x => { for (const u of x.B) { const a = x.me.field[u.slot]; if (a?.kind !== 'U') continue; const h = x.raw(a, 'hp'), d = a.lv - x.raw(u, 'dp'); x.add([u], d > 0 ? { ap: -h, hp: -d } : { ap: -h }); } };
P.M02249 = x => { const k = nameN(x, [...x.hands(x.me), ...x.me.grave], '샌드블레싱') + 1, n = x.A.filter(u => x.d(u).aff === '샌드').length; for (const v of x.B.slice(0, k)) x.dmg([v], n + x.len(v)); };
P.M02256 = x => { const u = x.A.find(v => x.own(v) > 0), h = handU(x, x.me).find(c => lvH(x, c) <= 6 && sum(Object.values((c.costOv || cd(x, c).cost || {}).a || {}), v => v) > 0); if (!u || !h || cd(x, h).at === x.d(u).at) return; const c = u.card, n = u.lv, v = x.tradeHand(u, x.me, h); if (v) { const d = Math.abs(n - v.lv); if (d) (c.hm = c.hm || []).push({ s: 'ap', d }, { s: 'hp', d }); } };
P.M02282 = x => { const a = x.A.find(u => x.d(u).race === '엔젤'); if (!a || !x.handTo(a, x.me)) return; const b = lowU(x.B); if (!b) return; x.status([b], '속박', 1); if (room(x, x.me)) x.moveTo(b, x.me, next(x)); };
P.M02289 = x => { const f = u => x.d(u).race === '엔젤', n0 = x.A.filter(f).length, n = n0 + (x.me.soul.t >= 2 ? 1 : 0); if (n) x.add(x.B, { ap: -n, hp: -n }); const u = x.A.find(v => f(v) && v.lv <= 5); if (u && room(x, x.me) && (x.d(u).dp ?? 0) < 50) x.putAt(x.me, end(x.me), { ...u.card, k: x.S.uid++, made: true }); };
P.M02303 = x => { const u = x.A[0], n = x.B.length; if (!u) return; x.status([u], '아이언실드', 3); if (n) x.add([u], { dp: -n }); x.status(x.B.slice(0, 1), '하급저주', 3); };
P.M02314 = x => { const L = x.me.field.slice(0, end(x.me) - 1).filter(c => c && c.slot !== x.mslot); let n = L.length; x.kill(L); const E = x.foe.field.filter(Boolean).slice(0, n); if (E.length) x.kill(E); };
P.M02319 = x => { const f = c => 'ME'.includes(cd(x, c).t), A = x.hands(x.me).filter(f), M = x.hands(x.foe).find(c => cd(x, c).t === 'M'), E = x.hands(x.foe).find(c => cd(x, c).t === 'E'), n = A.length + x.hands(x.foe).filter(f).length; if (!n) return; for (const [Q, L] of [[x.me, A], [x.foe, [M, E].filter(Boolean)]]) for (const h of L) { Q.hand[Q.hand.indexOf(h)] = ncs(x, newCard(x, x.idOf('폭풍우', 'M'))); Q.grave.push(h); } turnGain(x, x.me, n, '물'); };
P.M02327 = x => { const a = x.A[0], b = x.B[0]; if (!a || !b) return; const n = (x.coinN(a, 'dp') || 0) + x.len(b); if (n) x.pool(x.B.slice(0, 2), n); };

P.M02213 = x => { const L = x.B.filter(u => u.lv <= 6), t = top(L, u => x.raw(u, 'dp')); const two = x.A.length >= 2; stop(x.A.slice(0, 2)); if (!t || !two || x.me.grave.length < t.lv) return; const n = t.lv; if (room(x, x.me)) { x.status([t], '데스', 1); x.moveTo(t, x.me, end(x.me)); } drop(x.me, n); };

P.M02348 = x => { const I = x.hands(x.me).filter(h => cd(x, h).t === 'I'), U = handU(x, x.foe).filter(h => !h.gear), n = Math.min(I.length, U.length, room(x, x.me)); for (let i = 0; i < n; i++) { const it = takeOut(x.me, I[i]), u = x.putAt(x.me, end(x.me), { ...U[i], k: x.S.uid++, made: true }); if (u) x.equip(u, it.id); } };
P.M02350 = x => { const Q = x.foe, L = Q.hand.map((h, i) => (h && 'UM'.includes(cd(x, h).t) ? i : -1)).filter(i => i >= 0), F = x.me.field.filter(c => c && c.slot !== x.mslot); for (let k = 0; k < Math.min(L.length, F.length); k++) { const i = L[k], h = Q.hand[i], c = F[k]; if (c.kind === 'U' && cd(x, h).t === 'U') { x.tradeHand(c, Q, h); } else { const at = c.slot, k0 = c.card; if (c.item) k0.gear = c.item; x.me.field[at] = null; Q.hand[i] = k0; x.putAt(x.me, at, h); } if (Q.hand[i]) ncs(x, Q.hand[i]); } };
P.M02355 = x => { const c = x.hands(x.me).find(h => cd(x, h).at === '암흑'); if (c) { const n = x.nlen(cd(x, c)); toss(x, x.me, c); const u = x.putAt(x.me, next(x), setHc(newCard(x, 'U02624'), { a: { 암흑: n }, t: n }, n)); if (u) { u.base = { ...u.base, ap: n, hp: n }; u.upd = -(x.card(u.card).up || 0) + (u.handUp || 0); x.status([u], '데스', 1); } } if (x.srcLv() < 4) selfHand(x, 1); };
P.M02359 = x => { const n = x.S.turn % 10, Q = x.foe; if (n > 0 && Q.grave.length >= n) { drop(Q, n); x.dmg(x.B.slice(0, 1), n); } const L = x.me.back[0]; if (!L || x.srcLv() >= x.nlen(cd(x, L)) || !x.handEmpty(x.me)) return; selfHand(x, 1, '불'); x.me.back.shift(); x.me.grave.push(L); };
P.M02362 = x => { for (const u of [...x.A, ...x.B]) { if (atkSk(x, u)) x.status([u], '하급분노', 2); if (defSk(x, u)) x.status([u], '테디어스', 2); } };
P.M02368 = x => { const h = x.hands(x.foe).find(c => 'ME'.includes(cd(x, c).t)); if (h && sum(Object.values((h.costOv || cd(x, h).cost || {}).a || {}), v => v) <= x.srcLv()) return void toss(x, x.foe, h); if (x.srcLv() < 5) selfHand(x, 1, '금속'); if (h) gainH(x, h, 1); };
P.M02369 = x => { const n = x.A.filter(u => hasK(x, u, '약화공격')).length, L = x.B.slice(0, x.me.hand.filter(h => !h).length); if (n) x.add(L, { ap: -n, dp: -n }); x.grant(L, '노화공격'); };
P.M02376 = x => { for (const u of x.A.filter(v => hasK(x, v, '흡혈공격'))) { x.add([u], { ap: 1, dp: 1, hp: 1 }); x.status([u], '뱀피릭', 2); } };
P.M02382 = x => { const t = top(x.A, u => u.lv); if (!t || t.slot < 1) return; x.status([t], '하급빙결', 3); const B = x.B; x.status(B.slice(0, 1), '상급빙결', 2); if (B.length > 1) x.status(B.slice(-1), '상급빙결', 2); };
P.M02394 = x => { const [a, b] = x.A; if (!b) return; stop([a, b]); if (!room(x, x.foe)) return; const e = x.B.at(-1); if (!e || !x.handEmpty(x.me)) return; const n = e.lv, at = x.d(e).at; if (!x.handTo(e, x.me)) return; x.me.nextSoul.a[at] = (x.me.nextSoul.a[at] || 0) + n; x.foe.nextSoul.t += n; };
P.M02398 = x => { const f = d => d.aff === '루나틱', n = x.A.filter(u => f(x.d(u))).length; if (n) for (const v of x.B.slice(0, n + 1)) x.dmg([v], n * 2, DH); if (x.A.every(u => f(x.d(u))) && handU(x, x.me).every(h => f(cd(x, h)))) x.status(x.A.slice(0, 2), '광폭화', 2); };
P.M02401 = x => { const f = d => d.aff === '길단', A = x.A; if (A.length < 2 || !A.every(u => f(x.d(u))) || !handU(x, x.me).every(h => f(cd(x, h)))) return; const n = Math.min(25, x.len(A[0]) * x.coins(A.at(-1))); if (n > 0) x.pool(x.B, n); };
P.M02406 = x => { let s = 0; for (const u of x.A) { const v = hasK(x, u, '흡혈공격') ? 1 : hasK(x, u, '흡혈확산') ? 2 : hasK(x, u, '강한흡혈') ? 3 : 0; if (v) { x.add([u], { ap: v, hp: v }); s += 2 * v; } } if (s) x.pool(x.B, s, DH); };
P.M02407 = x => { const u = x.A.find(v => x.d(v).aff === '네크로멘서'); if (!u) return; const n = x.up(u); if (!x.handEmpty(x.me)) return; const lv = u.lv, c = { ...x.colors(u) }; c.암흑 = (c.암흑 || 0) + n; const h = x.handTo(u, x.me); if (h) setH(h, { a: c, t: lv }, lv); many(x, '스켈톤', n, 'U', 0); };
P.M02408 = x => { const n = x.me.field.filter(Boolean).length, B = x.me.back; if (n > B.length) return; for (let i = 0; i < n; i++) { const [L] = B.splice(i, 1); if (L) x.me.grave.push(L); } for (let i = end(x.me); i < 5; i++) { const u = x.putAt(x.me, i, 'U00658', { stun: false }); if (u) { u.base = { ...u.base, hp: i }; u.card.baseOv = { ...(u.card.baseOv || {}), hp: i }; } } };
P.M02417 = x => { const lv = x.srcLv(); let k = 0; for (const u of x.B.slice(0, x.A.filter(v => x.eq(v, '장비')).length + 1)) { const d = lv - x.raw(u, 'dp'); if (d <= 0) continue; if (d >= x.raw(u, 'hp')) k++; x.add([u], { hp: -d }); } const h = x.me.hand[0]; if (!h) return; const v = Math.max(1, lv - k); x.me.grave.push(h); x.me.hand[0] = setHc(self(x), { a: { 금속: v }, t: v }, v); };
P.M02420 = x => { const u = x.A[0]; if (!u || !room(x, x.foe)) return; const n = x.colors(u).대지 || 0; if (x.d(u).aff === '사막왕국') x.status([u], '속박', 2); x.moveTo(u, x.foe, end(x.foe)); if (n) { x.add(alive2(x.foe).slice(0, 3), { ap: -n, dp: -n, hp: -n }); turnGain(x, x.me, n); } };

P.M02342 = x => { const L = x.foe.back.at(-1); if (!L) return; const p = L.prodOv || cd(x, L).prod || {}; x.dropLands(x.foe, l => l === L, 1); x.foe.lp += (p.t || 0) * 2; };
P.M02390 = x => { const n = x.hands(x.me).filter(c => GEM.has(cd(x, c).n)).length; if (!x.A.length) return; if (n) turnGain(x, x.me, n * x.A.length, '금속'); x.me.lp += 1; };

AFTER.M02372 = (x, old) => { const h = x.hands(x.me).find(c => cd(x, c).t === 'M'), b = x.me.grave.length; old(x); if (h) x.me.grave = x.me.grave.filter(c => c !== h); };

P.M02210 = x => { const u = x.A[0]; if (!u || !room(x, x.foe)) return; x.moveTo(u, x.foe, end(x.foe), true); x.status([u], '누명', 3); x.status([u], '잠입', 3); };
P.M02294 = x => { const t = top(x.B, u => u.kills || 0); if (t) for (const n of ['잠입', '광폭화', '누명']) x.status([t], n, 3); };
AFTER.M02380 = (x, old) => { const e = x.B[0], a = x.A[0]; if (e && (atkSk(x, e) || defSk(x, e))) { if (a) old(x); else if (x.srcLv() < 3) selfHand(x, 1, '불'); return; } if (x.srcLv() < 3) selfHand(x, 1, '불'); };
P.M02424 = x => { const L = handU(x, x.me).filter(h => cd(x, h).race === '유니콘'), s = { ap: 0, dp: 0, hp: 0 }; for (const h of L) { const b = handBase(x, h); for (const k in s) s[k] += b[k]; toss(x, x.me, h); } const n = L.length; if (s.hp <= 0 || !room(x, x.me)) return; const u = x.putAt(x.me, end(x.me), setHc(newCard(x, 'U05000'), { a: {}, t: n }, n)); if (u) { u.raceOv = '없음'; u.affOv = '없음'; u.base = { ...u.base, ...s }; u.upd = n - (x.card(u.card).up || 0) + (u.handUp || 0); } };
P.M02426 = x => { const n = Math.min(room(x, x.me) * 2, x.me.grave.length); if (n <= 0) return; drop(x.me, n); many(x, '라이프드레인', Math.ceil(n / 2), 'M'); };
P.M02428 = x => { for (const u of x.B) if (atkSk(x, u) || defSk(x, u)) { if (!x.me.grave.length) break; x.status([u], '망각', 2); drop(x.me, 1); } };
P.M02431 = x => { const n = x.A.filter(u => x.d(u).race === '데몬').length; if (n) for (const u of [...x.B].reverse()) x.status([u], '데모닉', 3); };   // 원작은 수를 세지 않고 적 필드 전체에 검
P.M02435 = x => { const f = d => d.at === '숲', H = x.hands(x.me), n = H.length; if (!x.A.every(u => f(x.d(u))) || !handU(x, x.me).every(h => f(cd(x, h)))) return; for (const u of x.A.filter(v => v.lv <= 3)) { u.lvBack ??= u.lv; u.updBack ??= u.upd || 0; u.soulBack = u.soulBack || { v: u.soulOv }; u.upd = (u.upd || 0) - x.up(u); u.lv = n; u.soulOv = { a: { 숲: n }, t: n }; if (n) x.add([u], { ap: n === 6 ? 1 : 6 - n }); } };
AFTER.M02439 = (x, old) => { if (room(x, x.me) > 0 && x.hands(x.me).length) old(x); };
P.M02444 = x => { const u = x.A.find(v => x.d(v).at === '빛'), m = x.magics(x.foe)[0]; if (!u || !m) return; stop([u]); if (room(x, x.me)) x.putAt(x.me, next(x), { ...m.card, k: x.S.uid++, made: true }); };
P.M02447 = x => { const L = x.me.back.filter(l => cd(x, l).at === '암흑').slice(0, 2); if (L.length < 2) return; x.me.back = x.me.back.filter(l => !L.includes(l)); x.me.grave.push(...L); const n = x.foe.back.length; let at = end(x.me); if (at <= x.mslot) at = x.mslot + 1; for (const c of ['하프데드바디', '시체인간', '하이브좀비', '억척스런좀비']) { if (!room(x, x.me)) break; const u = x.putAt(x.me, at++, x.idOf(c, 'U')); if (u && par(u.lv, n)) stop([u]); } };
P.M02450 = x => { const u = x.A[0]; if (!u || x.d(u).at !== '불' || u.lv < 3 || !x.handEmpty(x.me)) return; const n = x.raw(u, 'ap') + x.raw(u, 'dp'), k = x.foe.hand.filter(h => !h).length + 1; const h = x.handTo(u, x.me); if (h) (h.hm = h.hm || []).push({ s: 'ap', set: 0 }, { s: 'dp', set: 0 }); if (n > 0) x.pool(x.B.slice(0, k), n, DH); };
P.M02465 = x => { const t = x.B.find(u => u.item && cd(x, u.item).n === '연체도서장부'); if (t) { x.status([t], '속박', 1); if (room(x, x.me)) x.moveTo(t, x.me, next(x)); return; } const u = x.B[0]; if (!u) return; x.equip(u, 'I00882'); if (x.srcLv() <= x.S.turn % 10) selfHand(x, 1, '빛'); };
P.M02475 = x => { const a = x.A.find(u => !u.acted && !x.stun(u)), t = lowU(x.B); if (!a || !t) return; const n = Math.ceil(t.lv / 2); if (x.me.grave.length < n) return; drop(x.me, n); die(x, a); const v = lowU(x.B); if (v && room(x, x.me)) x.moveTo(v, x.me, next(x)); };
P.M02480 = x => { const A = x.A, n = A.length; if (!n) return; const s = k => Math.trunc((sum(A, u => x.raw(u, k)) + n - 1) / n); x.set(A, { ap: s('ap'), dp: s('dp'), hp: s('hp') }); };
P.M02496 = x => { const u = x.B.find(v => v.acted || x.stun(v)); if (u && room(x, x.me)) { x.moveTo(u, x.me, end(x.me)); u.acted = false; return; } if (x.handEmpty(x.me)) x.addHand(x.me, newCard(x, 'U03899')); };
AFTER.M02498 = (x, old) => { const a = x.hands(x.me)[0], b = x.hands(x.foe)[0]; old(x); if (a && b) { x.me.grave.push(a); x.foe.grave.push(b); } };
P.M02501 = x => { const G = ['I00469', 'I00470', 'I00471', 'I00472', 'I00473', 'I00866'], e = x.A.length && x.A.every(u => x.d(u).race === '드워프') ? 2 : 0; for (const u of x.B.filter(v => !v.item)) { const it = G[(100000 + +u.card.id.slice(1) + u.slot * 4) % 6]; x.equip(u, it); x.dmg([u], x.nlen(cd(x, { id: it })) - 1 + e, DH); } };
AFTER.M02524 = (x, old) => { const e = x.B[0]; if (e && e.lv <= x.me.grave.length) old(x); };

P.M02464 = x => { const a = x.A.find(u => u.lv >= 3 && x.d(u).aff === '샌드'); if (!a || !x.handEmpty(x.me)) return; const n = x.up(a), lv = a.lv, c = { ...x.colors(a) }, h = x.handTo(a, x.me); if (!h) return; setH(h, { a: c, t: lv - 1 }, lv - 1); let at = next(x); for (const m of ['모래회오리', '모래지옥', '샌드레이브', '샌드트랩'].slice(0, n)) { if (!room(x, x.me)) break; x.putAt(x.me, at++, x.idOf(m, 'M')); } };
P.M02508 = x => { const u = x.A.find(v => hasK(x, v, '자폭공격')); if (!u) return; const n = room(x, x.me), m = 5 - x.foe.field.filter(Boolean).length; x.grantOwn([u], '연쇄폭발', true, Infinity); if (n) x.add([u], { ap: n, hp: n }); if (m) u.mods.push({ s: 'rate', d: m * 0.05, until: 'turn' }); };

P.M02534 = x => { const h = x.hands(x.me)[0]; if (h) { x.me.hand[x.me.hand.indexOf(h)] = newCard(x, 'I01136'); x.me.grave.push(h); } const fire = id => (x.S.effects?.[id] || []).some(r => r[3] === 'grant_skill' && /화염공격/.test(r[4])) || cd(x, { id }).n === '폭탄화살'; let n = 0; for (const c of x.hands(x.me)) { const d = cd(x, c); if (d.t === 'I' && fire(c.id) || d.t === 'U' && c.gear && fire(c.gear.id || c.gear)) n++; } for (const u of x.A) if (u.item && fire(u.item.id)) n++; n = Math.min(8, n * 2); if (n) x.phys(x.B.slice(0, 3), n); };
P.M02533 = x => { const n = x.me.grave.filter(c => GEM.has(cd(x, c).n)).length, h = x.hands(x.me).length, k = Math.floor((7 - h) / 2); if (!n || !room(x, x.me)) return; born(x, x.me, end(x.me), '스켈톤머천트', { ap: n, dp: 0, hp: n }, { 암흑: k }, h); };
P.M02567 = x => { const n = 1 + x.A.filter(u => u.item).length; if (n > 1) for (const u of x.B) x.dmg([u], n, DH); if (n > 1 && x.handEmpty(x.me)) x.addHand(x.me, setHc(newCard(x, 'I00291'), { a: {}, t: 2 }, 2)); };
P.M02571 = x => { const n = x.A.filter(u => x.d(u).race === '유니콘').length; if (!n) return; if (n <= 3) { if (!room(x, x.me)) return; x.putAt(x.me, n === 3 ? end(x.me) : next(x), n === 3 ? 'M00507' : 'M00340'); } if ((x.me.soul.a.빛 || 0) >= 2) selfHand(x, 0); };
P.M02580 = x => { const n = x.srcLv(); if (x.B[0]) x.add([x.B[0]], { hp: -n }); for (let i = 0; i < n; i++) x.me.grave.push(newCard(x, 'L00001')); if (n < 3 && room(x, x.me) >= 2) selfHand(x, 1, '암흑'); };
P.M02588 = x => { const f = u => !(u.st || []).length; for (const u of x.A) if (f(u)) x.status([u], '질식', 3); for (const u of x.B) if (f(u)) x.status([u], '질식', 3); else if (u.st.some(s => s.name === '질식')) x.add([u], { ap: -2, dp: -2, hp: -2 }); };
P.M02589 = x => { const k = x.A.filter(u => x.d(u).at === '숲').length, lv = x.srcLv(), n = Math.abs(lv - 6); if (!k || !n) return; for (const u of x.B.slice(0, k + 1)) x.dmg([u], n, DH); if ((x.me.soul.a.숲 || 0) <= 0 || lv < 3 || !room(x, x.me)) return; const c = self(x), t = lv - 1, a = { ...(c.costOv || cd(x, c).cost).a }; if (a.숲) a.숲--; x.putAt(x.me, end(x.me), setHc(c, { a, t }, t), { stun: true }); };
AFTER.M02590 = (x, old) => { const h = handU(x, x.me).find(c => (cd(x, c).eq || []).includes('야수')); old(x); const i = h ? x.me.grave.findLastIndex(c => c.id === h.id) : -1; if (i >= 0) x.me.grave.splice(i, 1); };
P.M02592 = x => { const t = top(x.B, u => u.lv), B = x.B; if (!t) return; const n = x.up(t); if (n <= 0) return; for (const u of B.length > 1 ? [B[0], B.at(-1)] : B) x.dmg([u], n, DH); };
P.M02598 = x => { const A = x.A; if (A.length < 2 || !A.every(u => x.d(u).at === '빛')) return; for (const u of [...A, ...x.B]) if (x.raw(u, 'ap') >= 5) x.add([u], { hp: -u.lv }); };
P.M02618 = x => { const A = x.A, B = x.B; for (let i = 0; i < Math.min(A.length, B.length); i++) { const a = x.coins(A[i]), b = x.coins(B[i]), n = Math.abs(a - b); if (n) x.add([a > b ? A[i] : B[i]], { hp: -n }); } };
P.M02621 = x => { const m = x.magics(x.foe)[0]; if (!m || x.A.filter(u => x.d(u).aff === '트윙클').length < 2) return; const n = m.lv + 1; x.add(x.A, { ap: n, hp: n }); };
P.M02655 = x => { const i = x.me.grave.findLastIndex(c => cd(x, c).t === 'U' && cd(x, c).race === '비스트'); if (i < 0) return; const [c] = x.me.grave.splice(i, 1), u = x.putAt(x.me, end(x.me), c), n = u ? x.up(u) : cd(x, c).up || 0; if (n) x.add(alive2(x.me), { ap: n }); };
P.M02670 = x => { const u = x.A[0]; if (u) { x.status([u], '만취', 1); for (const v of [x.B[1], x.B[0]]) if (v) x.status([v], '만취', 2); } const n = x.me.soul.t; if (n > 0 && x.me.back.length < 10) { x.me.back.push(newCard(x, 'L00072')); x.me.soul.t = 0; } };
P.M02682 = x => { const f = d => d.aff === '루나틱'; if (!x.A.length || !x.A.every(u => f(x.d(u)))) return; const t = lowU(x.B); if (!t || !room(x, x.me)) return; x.status([t], '속박', 1); x.status([t], '광폭화', 1); x.moveTo(t, x.me, next(x)); t.acted = false; };

P.M02297 = x => { const A = x.A; if (!A.length) return; x.status(A, '질식', 2); if (!room(x, x.me)) return; const n = sum(x.A, u => u.lv), i = x.me.grave.findLastIndex(c => c !== x.src && cd(x, c).t === 'U' && lvH(x, c) <= n); if (i >= 0) x.putAt(x.me, end(x.me), x.me.grave.splice(i, 1)[0]); };
P.M02590 = x => { const h = handU(x, x.me).find(c => (cd(x, c).eq || []).includes('야수')); if (!h) return; const n = lvH(x, h); gone(takeOut(x.me, h)); const mk = () => { const c = newCard(x, 'U05581'); c.hm = [{ s: 'hp', set: n, perm: true }]; return c; }; if (x.handEmpty(x.me)) x.addHand(x.me, mk()); if (room(x, x.me)) { const u = x.putAt(x.me, end(x.me), mk()); if (u) u.base = { ...u.base, hp: n }; } };
P.M02704 = x => { const n = x.me.soul.a.숲 || 0; if (n <= 0) return; x.pool(x.B.slice(0, 2), n); const i = x.me.back.findIndex(L => cd(x, L).lp === 1); if (i >= 0) x.me.back[i] = newCard(x, 'L00072'); };
P.M02707 = x => { const n = sum(x.A.filter(u => x.d(u).aff === '노블'), u => x.up(u)); for (const u of x.B) if (u.lv === n) x.morphTo(u, 'U00142'); };
P.M02719 = x => { const n = x.me.back.filter(L => cd(x, L).at === '대지').length + x.A.filter(u => x.d(u).aff === '샌드').length, T = ['와판야', '샌드웜']; if (n) x.pool([...x.B].reverse(), n); for (const u of x.A) if (T.includes(x.d(u).n)) permM(x, u, { ap: 1, hp: 1 }); for (const h of handU(x, x.me)) if (T.includes(cd(x, h).n)) (h.hm = h.hm || []).push({ s: 'ap', d: 1, perm: true }, { s: 'hp', d: 1, perm: true }); };
P.M02722 = x => { const g = x.me.back.filter(L => cd(x, L).n === '묘지').length, n = g + x.A.filter(u => x.d(u).race === '좀비').length; if (n <= 0 || !room(x, x.me)) return; const u = x.putAt(x.me, end(x.me), 'U00004'); if (u) u.base = { ...u.base, ap: n, hp: n }; let k = Math.ceil(g / 2); x.me.back.forEach((L, i) => { if (k > 0 && cd(x, L).n === '묘지') { x.me.back[i] = newCard(x, 'L00005'); x.me.grave.push(L); k--; } }); };
P.M02726 = x => { const n = x.me.back.filter(L => cd(x, L).at === '불' && cd(x, L).n.includes('지옥')).length; if (n && x.B[0]) x.dmg([x.B[0]], n); };
P.M02730 = x => { const a = x.A.find(u => x.d(u).race === '페어리'); if (!a) return; const t = x.B.find(u => u.lv === a.lv); if (!t) return; x.status([t], '속박', 1); if (room(x, x.me)) x.moveTo(t, x.me, next(x)); };
P.M02732 = x => { const h = handU(x, x.me)[0]; if (!h || !(cd(x, h).eq || []).includes('야수')) return; const k = h.costOv || cd(x, h).cost || { a: {}, t: 0 }, n = Math.max(0, (k.t || 0) - sum(Object.values(k.a || {}), v => v)) + 1, f = u => x.eq(u, '야수'), m = x.A.filter(u => f(u) && x.d(u).at === '숲').length; x.add(x.A.filter(f).slice(0, m), { ap: n }); };
P.M02734 = x => { if (!x.A.length || !x.A.every(u => ['브로커', '콜렉터'].includes(x.d(u).aff))) return; const h = handU(x, x.me)[0]; if (!h) return; const n = lvH(x, h), sp = () => newCard(x, 'I00401'); x.me.hand[x.me.hand.indexOf(gone(h))] = sp(); let k = 0; x.foe.hand.forEach((c, i) => { if (c && lvH(x, c) === n) { gone(c); x.foe.hand[i] = sp(); k++; } }); while (k-- > 0) x.me.grave.push(sp()); };
P.M02759 = x => { const u = x.A.find(v => hasK(x, v, '리벤지')); if (!u) return; const n = u.lv; die(x, u); for (const v of x.B) if (v.lv <= n) die(x, v); };
P.M02768 = x => { const f = u => atkSk(x, u) || defSk(x, u), L = x.B.filter(f), n = L.length; if (!n) return; x.add(L, { ap: -n }); const a = x.A.find(u => x.d(u).at === '대지'); if (a) x.add([a], { ap: n, hp: n }); };
P.M02780 = x => { const n = x.A.filter(u => x.d(u).race === '엘프').length; if (n) x.status(x.B.slice(0, n + 1), '엘븐송', 2); };
P.M02785 = x => { const c = n => x.me.back.filter(L => cd(x, L).n === n).length, n = c('모래언덕') + c('깊은동굴'); let k = 0; while (room(x, x.me)) { const u = x.putAt(x.me, end(x.me), 'U03040'); if (!u) break; u.base = { ...u.base, ap: n }; k++; } k = Math.ceil(k / 2); x.me.back.forEach((L, i) => { if (k > 0 && ((L.prodOv || cd(x, L).prod || {}).t || 0) === 1) { x.me.back[i] = newCard(x, 'L00074'); x.me.grave.push(L); k--; } }); };
P.M02788 = x => { const L = x.A.filter(u => x.d(u).race === '버드').slice(0, 1); if (!L.length) return; let n = 0; for (const u of L) { const up = x.up(u), own = sum(Object.values(x.colors(u)), v => v), at = x.d(u).at; u.upd = own - (x.card(u.card).up || 0) + (u.handUp || 0); u.soulOv = { a: { [at]: up }, t: u.lv }; u.card.costOv = { a: { [at]: up }, t: u.lv }; n = own; } if (n > 0) for (const v of x.B.slice(0, 3)) x.dmg([v], n, DH); };
P.M02800 = x => { const n = x.A.filter(u => x.eq(u, '야수')).length; if (n) for (const v of x.B.slice(0, 2)) x.set([v], { hp: Math.trunc(x.raw(v, 'hp') / n) }); };
P.M02807 = x => { const f = u => x.d(u).aff === '사막왕국', T = x.A.filter(f), h = T.filter(u => x.d(u).race === '휴먼').length; if (!h) return; x.add(x.B.slice(0, T.length - h + 1), { ap: -3 }); x.grant(x.B.slice(0, h + 1), '혼란공격'); };
P.M02808 = x => { const L = x.A.filter(u => x.d(u).race === '자이언트'); if (!L.length) return; const t = top(x.B, u => u.lv); if (t) x.status([t], '추락', 2); x.status(L, '하급강화', 2); };
P.M02809 = x => { const f = u => atkSk(x, u) || defSk(x, u), n = x.A.filter(u => !f(u)).length; if (n) x.add(x.B.filter(f), { ap: -n, hp: -n }); };
P.M02812 = x => { const u = x.A[0]; if (u) { const d = x.raw(u, 'dp'), t = x.B.find(v => x.raw(v, 'dp') === d); if (t && room(x, x.me)) { t.affOv = '클레제스츄악'; t.card.affOv = '클레제스츄악'; die(x, u); x.moveTo(t, x.me, u.slot + 1); } } for (const n of ['위험한결심', '끔찍한결말']) { const h = x.hands(x.me).find(c => cd(x, c).n === n && lvH(x, c) > 1); if (h) lessH(x, h); } };
P.M02813 = x => { const n = Math.min(11, x.me.soul.a.불 || 0); if (n <= 0) return; x.pool([...x.B].reverse(), n, ['hp']); x.me.soul.a.불 = 0; };
P.M02814 = x => { const M = x.hands(x.foe).filter(c => cd(x, c).t === 'M'), n = Math.min(M.length, room(x, x.foe), x.A.filter(u => x.d(u).at === '물').length); for (const h of M.slice(0, n)) x.putAt(x.foe, 0, takeOut(x.foe, h)); };

P.M02762 = x => { for (const u of x.A) { if (x.d(u).aff === '트윙클') continue; u.affOv = '트윙클'; u.card.affOv = '트윙클'; const n = x.raw(u, 'ap'), t = x.B.at(-1); if (t && n > 0) return void x.add([t], { ap: -n }); } };
P.M02767 = x => { const L = x.A.filter(u => x.d(u).at === '금속' && x.eq(u, '장비')).slice(0, x.me.soul.a.금속 || 0); for (const u of L) { const i = u.slot; x.morphTo(u, 'U01361'); const v = x.me.field[i]; if (v?.kind === 'U') stLater(x, v, '금욕', 1); } };
P.M02811 = x => { for (const h of handU(x, x.me)) if (cd(x, h).aff === '마법학교') h.gsk = { name: '범인지목', rows: [], atk: true, left: 1, src: null, from: 'M02811' }; const i = x.me.grave.findLastIndex(c => cd(x, c).n === '수사진행'); if (i >= 0) { x.me.grave.splice(i, 1); if (x.handEmpty(x.me)) x.addHand(x.me, newCard(x, 'M02811')); } };

P.M02816 = x => { const a = handU(x, x.me)[0], b = top(handU(x, x.foe), h => lvH(x, h)); if (!a || !b || !room(x, x.me) || !room(x, x.foe)) return; takeOut(x.me, a); takeOut(x.foe, b); x.putAt(x.me, end(x.me), b); x.putAt(x.foe, end(x.foe), a); };
P.M02819 = x => { const A = x.A; if (!A.length) return; const k = A.filter(u => x.d(u).at === '암흑').length, all = A.every(u => EP12.has(u.card.id) && x.d(u).at === '암흑'); x.add(A, { ap: -1, hp: -1 }); if (!k) return; for (const u of x.B) x.dmg([u], k + 1 + (all ? 1 : 0), DH); };
P.M02828 = x => { const n = x.foe.hand[3] ? 2 : 3; for (const u of x.B.slice(0, 3)) x.dmg([u], n, DH); };
P.M02832 = x => { const n = x.B.length - x.me.field.filter(Boolean).length; if (n <= 0) return; const L = x.B.slice(-n); x.vanish(L.reverse()); let k = Math.ceil(L.length / 2); for (const h of x.hands(x.me)) if (k > 0 && cd(x, h).aff === '오나라') { gone(takeOut(x.me, h)); k--; } x.me.life += 1; };
P.M02833 = x => { const n = Math.min(x.handEmpty(x.me), x.A.filter(u => x.d(u).aff === '오나라').length); if (n <= 0) return; for (let i = 0, k = n; i < x.me.grave.length && k > 0;) if (cd(x, x.me.grave[i]).t === 'U' && x.me.grave[i] !== x.src) { x.addHand(x.me, x.me.grave.splice(i, 1)[0]); k--; } else i++; const h = x.hands(x.me).find(c => cd(x, c).n === '손오의기상'); if (h) lessH(x, h); };
P.M02836 = x => { const n = x.B.length + 1, L = x.A.filter(u => x.d(u).aff === '촉나라'); if (L.length) x.add(L, x.A.length > 2 ? { ap: n, hp: n } : { hp: n }); const h = x.hands(x.me).find(c => cd(x, c).n === '읍참마속'); if (h) setH(h, { a: { [cd(x, h).at]: 1 }, t: 1 }, 1); };
P.M02842 = x => { const n = x.A.filter(u => x.d(u).aff === '군웅').length, k = x.B.length; for (const u of x.B) if (x.raw(u, 'dp') < n) x.set([u], { hp: Math.trunc(x.raw(u, 'hp') / k) }); const h = x.hands(x.me).find(c => cd(x, c).n === '경국지색'); if (h) setH(h, { a: { [cd(x, h).at]: 1 }, t: 1 }, 1); };
P.M02844 = x => { const n = Math.min(5, x.me.back.filter(L => cd(x, L).n === '곤륜').length + x.A.filter(u => x.d(u).aff === '오나라').length); if (n > 0) for (const u of x.B) if (['ap', 'dp', 'hp'].some(k => '▲★'.includes(symOf(u, k) || 'x'))) permM(x, u, { ap: -n, hp: -n }); };
P.M02848 = x => { const G = x.me.grave, n0 = G.length; x.me.grave = G.filter(c => cd(x, c).n !== '스켈톤스크림'); const n = n0 - x.me.grave.length; for (const u of x.A) if (u.lv < n) gearUp(x, u, 'I00296'); const t = x.B.find(u => u.lv > n); if (t) gearUp(x, t, 'I00001'); };
P.M02867 = x => { const a = x.A.find(u => x.d(u).race === '유니콘'); if (a) for (const u of x.B) if (u.lv > a.lv) x.status([u], '감전', x.has(u, '감전') ? 4 : 2); };
P.M02875 = x => { const t = lowU(x.B); if (!t) return; x.status([t], '속박', 1); if (!room(x, x.me)) return; x.moveTo(t, x.me, end(x.me)); t.acted = false; if (t.lv > 3) x.add(alive2(x.me).filter(u => u !== t), { ap: -2, hp: -2 }); };
P.M02886 = x => { let v = 0, n = 0; for (const u of x.A) if (x.d(u).race === '엘레멘탈') { const m = /^\s*\S?(\d*)C(\d+)/.exec((x.d(u).coin || '').split('/')[0].replace(/\s/g, '')); if (m) { v += +(m[1] || 1); n += +m[2]; } } const [a, b] = x.B; if (b && n > 0) x.phys([b], n); if (a && v) x.add([a], { hp: -v }); };
P.M02890 = x => { const n = x.A.filter(u => x.eq(u, '장비')).length; if (!n) return; let k = 0; for (const h of x.hands(x.foe)) if (lvH(x, h) === n) { toss(x, x.foe, h); k++; } while (k-- > 0 && x.handEmpty(x.me)) x.addHand(x.me, newCard(x, 'U02285')); };
P.M02900 = x => { const B = x.me.back, f = L => cd(x, L).n === '모래언덕', n = B.filter(f).length, i = B.findLastIndex(L => !f(L)); if (i >= 0) { const L = B[i]; B[i] = newCard(x, 'L00026'); x.me.grave.push(L); } if (n && x.B[0]) x.add([x.B[0]], { hp: -n }); };
P.M02906 = x => { const f = d => d.race === '터틀', D = [...x.A.map(u => x.d(u)), ...handU(x, x.me).map(h => cd(x, h))], all = D.length > 0 && D.every(f); let n = Math.floor(Math.max(0, x.me.soul.a.물 || 0) / 4) + (all ? 1 : 0); while (n-- > 0 && room(x, x.me)) { const u = x.putAt(x.me, next(x), 'U05694'); if (u && all) permM(x, u, { ap: 1, hp: 1 }); } for (const a of ALLAT) x.me.soul.a[a] = 0; };
P.M02907 = x => { const u = x.B.find(v => v.lv <= 2); if (!u) return; const n = u.lv; if (x.handEmpty(x.me)) { const h = x.handTo(u, x.me); if (h) { ncs(x, h); (h.hm = h.hm || []).push({ s: 'ap', d: 1 }, { s: 'dp', d: 1 }, { s: 'hp', d: 1 }); } } else x.vanish([u]); turnGain(x, x.me, n, '숲'); x.foe.nextSoul.t -= n; };
P.M02910 = x => { if (!x.A.every(u => x.d(u).race === '엔젤' || x.d(u).aff === '마르힐라')) return; const wreck = (Q, m) => { x.S.players[Q.i].field[m.slot] = null; Q.grave.push(m.card); }; const e = x.magics(x.foe)[0]; if (e) wreck(x.foe, e); let s = 0; for (const m of x.magics(x.me).filter(m => m.slot !== x.mslot)) { s += m.lv; wreck(x.me, m); } for (let i = s > 4 ? 2 : s > 0 ? 1 : 0; i > 0 && room(x, x.me); i--) x.putAt(x.me, end(x.me), 'U02570'); };
AFTER.M02913 = (x, old) => { if (x.A.some(u => x.d(u).race === '머메이드')) old(x); };
P.M02919 = x => { const h = handU(x, x.me)[0]; if (!h) return; toss(x, x.me, h); let b = -1; for (let i = x.foe.grave.length - 1; i >= 0; i--) { const c = x.foe.grave[i]; if (cd(x, c).t === 'U' && (b < 0 || lvH(x, c) > lvH(x, x.foe.grave[b]))) b = i; } if (b >= 0 && room(x, x.me)) x.putAt(x.me, end(x.me), x.foe.grave.splice(b, 1)[0]); };
P.M02922 = x => { const h = x.hands(x.me).find(c => cd(x, c).t === 'I'); if (h) { x.me.hand[x.me.hand.indexOf(gone(h))] = newCard(x, 'I00321'); x.me.grave.push(h); } x.phys(x.B.slice(0, x.handEmpty(x.me)), h ? 5 : 3); };
P.M02937 = x => { const k = x.A.filter(u => x.d(u).aff === '노블').length, n = x.hands(x.foe).length - 1; for (const u of x.B) if (u.card.id !== 'U00142') { if (n > 0) x.dmg([u], n, DH); } else if (k && room(x, x.me) && !u.item) { x.equip(u, k > 2 ? 'I00263' : 'I00669'); u.affOv = '노블'; u.card.affOv = '노블'; x.moveTo(u, x.me, end(x.me)); } };
P.M02948 = x => { const u = x.A[0]; if (!u) return; x.add([u], { ap: -x.hands(x.me).length }); const n = Math.abs(x.raw(u, 'ap')), [a, b] = x.B; if (a) x.set([a], { hp: n }); if (b && x.A.every(v => x.d(v).aff === '칭고르')) x.grant([b], '자폭공격'); };
P.M02951 = x => { const u = x.B.find(v => x.own(v) > 3); if (u) return void die(x, u); const t = top(x.B, v => v.lv); if (!t || !x.handEmpty(x.me)) return; addSoul(x, t, 1); selfHand(x, 1); };

P.M02952 = x => { const L = x.hands(x.me).filter(h => cd(x, h).t === 'L'); let n = L.length; for (const h of L) toss(x, x.me, h); if (!n) return; if (sum(x.A.filter(u => x.d(u).race === '엔젤'), u => u.lv) > 5 && x.me.back.length < 10) x.me.back.push(newCard(x, 'L00037')); for (const u of x.B.slice(-n).reverse()) x.morphTo(u, 'U00548'); };
P.M02961 = x => { const n = x.hands(x.me).filter(h => cd(x, h).at === '물').length; for (const u of x.B) if (x.own(u) === n) { x.add([u], { ap: -2, hp: -2 }); x.grant([u], '일반공격'); } };
P.M02962 = x => { const A = x.A, v = A.length < 4 ? 3 : 1; A.forEach((u, i) => { const w = x.d(u).race === '웜' ? 1 : 0; x.add([u], { ap: v + w, hp: (i === 3 ? 1 : 3) + w }); }); };
P.M02971 = x => { const u = x.A.find(v => x.d(v).race === '아바타'); if (!u) return; die(x, u); const i = x.me.back.findLastIndex(L => ((L.prodOv || cd(x, L).prod || {}).t || 0) === 1); if (i >= 0) { x.me.grave.push(x.me.back[i]); x.me.back[i] = newCard(x, 'L00092'); } };
P.M02986 = x => { const f = d => d.aff === '리빙', h = x.hands(x.me).find(c => f(cd(x, c))); if (!h) return; const n = Math.min(4, x.nlen(cd(x, h))); toss(x, x.me, h); const all = x.A.length > 0 && x.A.every(u => f(x.d(u))) && handU(x, x.me).every(c => f(cd(x, c))), u = x.A.find(v => f(x.d(v))); if (u) permM(x, u, { ap: n, hp: n }); if (all) x.add(x.B, { ap: -Math.ceil(n / 2), hp: -Math.ceil(n / 2) }); };
P.M02994 = x => { const b = u => ['비슐로', '비슬로'].includes(x.d(u).aff), n = x.A.filter(u => b(u) && x.d(u).race !== '드래곤').length; if (!n) return; for (const u of x.B.slice(0, 2)) permM(x, u, { ap: -n, hp: -n }); const d = x.A.find(u => b(u) && x.d(u).race === '드래곤'); if (d) permM(x, d, { ap: n, hp: n }); };
P.M02995 = x => { const D = [...x.A.map(u => x.d(u)), ...handU(x, x.me).map(h => cd(x, h))].filter(d => ['비슐로', '비슬로'].includes(d.aff)), c = L => D.filter(d => (d.eq || []).some(e => L.includes(e))).length, [a, b] = x.B, m = c(['장비', '마법']), k = c(['야수', '만능']); if (a && m) x.add([a], { ap: -m, hp: -m }); if (b && k) x.add([b], { ap: -k, hp: -k }); };
AFTER.M02999 = (x, old) => { if (x.A.some(u => x.d(u).race === '호드')) old(x); };
P.M03001 = x => { const n = x.foe.hand.filter(h => !h).length; for (const u of x.A.slice(0, 2)) { if (n) x.add([u], { ap: n, hp: n }); if (n && x.d(u).race === '애니멀') permM(x, u, { ap: n, hp: n }); u.raceOv = '크리처'; u.card.raceOv = '크리처'; } };
P.M03002 = x => { const f = u => x.d(u).aff === '사막왕국', all = x.A.length > 0 && x.A.every(f); for (const u of x.B) { const o = x.own(u), nc = o - sum(Object.values(x.colors(u)), v => v), n = Math.abs(o + nc - x.up(u)) + 1 + (all ? 1 : 0); x.add([u], { ap: -n, hp: -n }); } x.add(x.A.filter(f), { ap: 2 }); };
P.M03005 = x => { for (const u of x.A.slice(0, 2)) { if (x.d(u).aff === '빛바람용병단' && !u.item) x.equip(u, 'I00331'); u.affOv = '빛바람용병단'; u.card.affOv = '빛바람용병단'; x.status([u], '중급생명회복', 3); } };
P.M03012 = x => { const cut = (u, k) => { u.mods.push({ s: k, set: x.raw(u, k) - 2, until: 'turn', src: x.src.id }); if (k === 'hp') u.dmg = 0; u.mods.push({ s: 'sym:' + k, sym: '▼', until: 'turn', src: x.src.id }); }; for (const u of x.B) { const a = atkSk(x, u), d = defSk(x, u); if (a) cut(u, 'ap'); if (d) { cut(u, 'dp'); cut(u, 'hp'); } } };
P.M03028 = x => { const v = room(x, x.me); for (let i = 0; i < v; i++) { if (x.me.grave.length < 3 || !room(x, x.me)) break; const u = x.putAt(x.me, next(x), setHc(newCard(x, 'U00114'), { a: { 암흑: Math.max(0, 4 - v) }, t: Math.max(4, v) }, Math.max(4, v))); if (u) { const n = Math.floor(v / 2); u.upd = v - (x.card(u.card).up || 0) + (u.handUp || 0); if (n) permM(x, u, { ap: n, hp: n }); } drop(x.me, 3); } };
P.M03029 = x => { const u = x.A[0]; if (!u || !room(x, x.me)) return; x.add([u], { hp: -3 }); const i = x.me.grave.findLastIndex(c => c !== x.src && cd(x, c).t === 'M' && cd(x, c).at === '불'); if (i >= 0) x.putAt(x.me, end(x.me), x.me.grave.splice(i, 1)[0], { stun: true }); };
P.M03033 = x => { const n = x.S.turn % 10; if (n) { for (const u of x.B) x.pool([u], n, ['ap', 'dp']); const m = Math.floor(n / 2); if (m) x.add(x.B.slice(0, 2), { hp: -m }); } if (n > 5 || x.srcLv() < 3 || !room(x, x.me)) return; const c = self(x); lessH(x, c); x.putAt(x.me, end(x.me), c, { stun: true }); };
P.M03036 = x => { const z = u => x.d(u).race === '좀비', k = Math.max(0, ...x.A.filter(z).map(u => x.up(u))), e = x.B.find(z); if (e && x.handEmpty(x.me)) { const h = x.handTo(e, x.me); if (h) ncs(x, h); } for (const u of alive2(x.foe).slice(0, k)) { x.set([u], { ap: Math.trunc(x.raw(u, 'ap') / 2), dp: Math.trunc(x.raw(u, 'dp') / 2) }); u.atOv = u.card.atOv = '암흑'; u.raceOv = u.card.raceOv = '좀비'; } };
P.M03046 = x => { const a = x.A.filter(u => hasK(x, u, '돌진공격')).length, b = x.A.filter(u => hasK(x, u, '실드어택')).length, k = a + b; if (!k) return; const T = x.B.slice(0, k + 1); if (a && b) for (const u of T) x.dmg([u], 4, DH); else x.phys(T, 4); };
AFTER.M03053 = (x, old) => { const h = handU(x, x.foe).at(-1); if (!h) { if (x.handEmpty(x.me)) { const c = newCard(x, 'M00753'); lessH(x, c); x.addHand(x.me, c); } return; } gone(h); old(x); if (h) x.foe.grave = x.foe.grave.filter(c => c !== h); };

P.M03013 = x => { const lv = x.srcLv(); for (const h of handU(x, x.foe)) { const s = String(cd(x, h).st || '').split('/'); if (s[0]?.includes('▲') || s[1]?.includes('▲')) (h.hm = h.hm || []).push({ s: 'ap', d: -2, perm: true }, { s: 'dp', d: -2, perm: true }); } for (const u of x.B) if (symOf(u, 'ap') === '▲' || symOf(u, 'dp') === '▲') permM(x, u, { ap: -2, dp: -2 }); x.add(x.A, { ap: lv, hp: lv }); if (!x.me.back.some(L => Object.values((L.prodOv || cd(x, L).prod || {}).a || {}).some(v => v > 0))) selfHand(x, 1); };
P.M03014 = x => { const plain0 = u => !atkSk(x, u) && !defSk(x, u), n = x.A.filter(plain0).length; if (!n) return; const T = x.B.slice(0, 2); x.add(T, { ap: -n - 1, hp: -n - 1 }); x.grant(T.filter(u => x.live(u)), '일반공격'); const h = handU(x, x.me).find(c => (cd(x, c).sk || '일반공격') === '일반공격' && !HIDA.has(c.id) && !HIDD.has(c.id)); if (h) (h.hm = h.hm || []).push({ s: 'ap', d: n, perm: true }, { s: 'hp', d: n, perm: true }); };
P.M03017 = x => { const L = x.B.filter(u => ['매료공격', '기술간파', '환상봉인', '순화능력'].some(s => hasK(x, u, s))); x.grantOwn(L, '혼란공격', true, Infinity); for (let i = 0; i < L.length && x.handEmpty(x.me); i++) x.addHand(x.me, newCard(x, 'M00077')); };

export default P;
