// 12-25 원작 클라이언트와 자동 대조해서 다르게 나온 카드를 원작대로 고친 것(마법). 도우미 x만 사용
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
P.M02435 = x => { const f = d => d.at === '숲', H = x.hands(x.me).map(h => x.hd(h)).filter(d => d.t === 'U'); if (!x.A.length && !H.length || !x.A.every(u => f(x.d(u))) || !H.every(f)) return;
  const n = x.hands(x.me).length, v = n >= 6 ? 1 : 6 - n; for (const u of x.A.filter(u => u.lv <= 3)) { x.paint(u, n); x.add([u], { ap: v }); } };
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

export default P;
