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

export default P;
