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

export default P;
