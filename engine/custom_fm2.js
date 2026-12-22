// M2 점검 수정분. export default { id: 함수 } — CUSTOM[id] 를 통째로 덮어씀(병합: custom.js 맨 끝).
const sum = (a, f) => a.reduce((n, u) => n + f(u), 0);
const half = n => Math.ceil(n / 2);
const hc = P => P.hand.filter(Boolean);
const hf = (x, P, f) => hc(P).filter(c => f(x.card(c), c));
const unit = d => d.t === 'U', magic = d => d.t === 'M';
const lvOf = (x, c) => c.lvOv ?? x.card(c).lv ?? 0;
const costOf = (x, c) => c.costOv || x.card(c).cost || { a: {}, t: x.card(c).lv || 0 };
const ys = (x, c) => Object.values(costOf(x, c).a || {}).reduce((n, v) => n + v, 0);
const best = (L, f) => L.reduce((m, u) => m === undefined || f(u) > f(m) ? u : m, undefined);
const symK = (u, k) => { for (let i = u.mods.length - 1; i >= 0; i--) if (u.mods[i].s === 'sym:' + k) return u.mods[i].sym; return u.sym[k] || u.synSym?.[k] || ''; };
// '행동불능'은 상태(공격·방어 불가)
const stun = (x, L) => x.status(L.filter(u => x.live(u)), '행동불능', 1);
const stunned = (x, u) => u.acted || x.stun(u);
const toss = (P, c) => { const i = P.hand.indexOf(c); if (i < 0) return false; P.hand[i] = null; P.grave.push(c); return true; };
const freeSlot = (F, where) => { const i = where === 'last' ? F.findLastIndex(Boolean) + 1 : F.findIndex(o => !o); return i >= 0 && i < F.length && !F[i] ? i : -1; };
function moveTo(x, u, side, where = 'last') { if (!x.live(u)) return false; const G = x.S.players[side].field, i = freeSlot(G, where); if (i < 0) return false; x.S.players[u.owner].field[u.slot] = null; G[i] = u; u.slot = i; u.owner = side; x.toBack([]); return true; }
// 카드 객체를 필드에(레벨·핸드 변화 유지)
function put(x, c, where = 'next') {
  const d = x.card(c), F = x.me.field, old = new Set(F);
  x.make(d.n, where, 1, false, x.me.i, d.t === 'U' ? c.id : undefined);
  let u = F.find(o => o && !old.has(o)); if (!u) return null;
  if (u.kind === 'U' && u.card.id !== c.id) { const s = u.slot; x.morphTo(u, c.id); u = F[s]; }
  u.card = c; u.lv = c.lvOv ?? d.lv ?? 0;
  if (u.kind === 'U') { if (c.lvOv != null && !c.lvPerm) u.lvBack = d.lv || 0; for (const m of c.hm || []) u.mods.push({ s: m.s, ...(m.set != null ? { set: m.set } : { d: m.d }), until: m.perm ? 'perm' : 'turn', src: 'hand' }); if (c.gsk) u.gsk = { ...c.gsk }; }
  return u;
}
const fromHand = (x, c, where = 'next') => { const u = put(x, c, where); if (u) { const i = x.me.hand.indexOf(c); if (i >= 0) x.me.hand[i] = null; } return u; };
// '마법 칸 다음'에 하나씩 끼워 넣으면 순서가 뒤집히므로, 소환한 순서대로 앞칸부터 다시 배치
function ordered(x, L) {
  const F = x.me.field, S = L.filter(u => x.live(u)), slots = S.map(u => u.slot).sort((a, b) => a - b);
  S.forEach((u, i) => { u.slot = slots[i]; F[slots[i]] = u; }); if (S.length > 1) x.toBack([]);
}
const born = (x, name, n = 1) => { const F = x.me.field, old = new Set(F); x.make(name, 'next', n, false, x.me.i); return F.filter(o => o && !old.has(o)); };
const next = (P, at, n) => { P.nextSoul.a[at] = (P.nextSoul.a[at] || 0) + n; P.nextSoul.t += n; };
const nextSoul = next;
const metalGear = (x, P) => hc(P).filter(c => c.gear && x.S.cards[c.gear]?.at === '금속').length;

export default {
  M01175: x => { const e = x.B.find(u => u.lv <= x.foe.soul.t); if (e) moveTo(x, e, x.me.i); },
  M01230: x => { const e = x.B[0]; if (!e) return; if (e.lv <= 5) x.vanish([e]); else x.vanish(x.A.filter(u => u.lv <= 5).slice(0, 1)); },
  M01245: x => { if (x.B.length < 2) return; const L = x.B.slice(0, 2), n = half(sum(L, u => x.st(u, 'ap'))), t = x.A.at(-1); if (t) x.phys([t], n); stun(x, L); },
  M01270: x => { const c = hf(x, x.me, d => d.at === '대지')[0]; if (!c) return; const n = x.nlen(x.card(c)); stun(x, [...x.A, ...x.B].filter(u => x.len(u) === n)); },
  M01332: x => { const h = hf(x, x.me, magic)[0]; if (!h) return; const lv = lvOf(x, h), made = [];
    for (const c of hf(x, x.me, d => unit(d) && d.at === '물').filter(c => lvOf(x, c) <= lv).slice(0, 2)) { const u = fromHand(x, c); if (u) made.push(u); } ordered(x, made); },
  M01358: x => { for (const c of hc(x.me)) delete c.hst; for (const u of x.A) { if (!u.st?.length) continue; u.st = []; u.mods = u.mods.filter(m => m.src !== 'st'); u.stCoin = null; } x.toBack([]); },
  M01367: x => { stun(x, x.B.filter(u => ['▲', '★'].includes(symK(u, 'dp')))); x.vanish(x.B.filter(u => ['▲', '★'].includes(symK(u, 'hp')))); },
  M01378: x => { const n = new Set(x.A.flatMap(u => x.d(u).eq || [])).size; for (const u of x.B.slice(0, 2)) x.dmg([u], n + 1, 'DP→HP'); if (n === 3) x.make(x.card(x.src).n, 'last', 1, true); },
  M01419: x => { const a = x.A[0], e = x.B[0]; if (a && e && ys(x, a.card) === ys(x, e.card)) stun(x, [a, e]); },
  M01428: x => { const m = x.magics(x.foe)[0]; if (m && m.lv <= x.me.lp * 2) { x.kill([m]); x.me.lp = 0; } },
  M01453: x => { stun(x, [...x.A.filter((u, i) => i % 2 === 1), ...x.B.filter((u, i) => i % 2 === 0)]); },
  M01487: x => { const a = x.A.find(u => !stunned(x, u)); if (!a) return; stun(x, [a]); const e = x.B.find(u => stunned(x, u)); if (e) x.kill([e]); },
  M01492: x => { const made = []; for (const c of hf(x, x.me, unit).filter(c => [3, 4].includes(lvOf(x, c)))) { const u = fromHand(x, c); if (u) made.push(u); } ordered(x, made); if (made.length) next(x.me, '물', -made.length); },
  M01515: x => { const a = x.A[0]; if (!x.pureSoul('금속') || !a) return; const lv = a.lv, meta = x.both(x.me, '메탈마스터') > 0, made = [];
    for (let i = x.me.grave.length - 1; i >= 0; i--) { const c = x.me.grave[i]; if (c === x.src || x.card(c).t !== 'U' || x.card(c).lv <= lv) continue; const u = put(x, c); if (!u) break; x.me.grave.splice(x.me.grave.indexOf(c), 1); made.push(u); }
    ordered(x, made); if (made.length === 1) x.status(made, '금욕', meta ? Infinity : 1); else if (meta) x.status(made, '금욕', 1); },
  M01522: x => { const L = x.A.filter(u => !stunned(x, u)).slice(0, 2); if (x.A.length < 2) return; stun(x, L);
    let n = 0; const id = x.idOf('저주과', 'I'); for (const c of hf(x, x.foe, unit)) if (id && !c.gear) { c.gear = id; n++; } nextSoul(x.me, '암흑', n * 2); },
  M01525: x => { for (const u of x.A.filter(v => x.d(v).at === '불')) { const c = u.coin || {}, n = ['dp', 'hp'].reduce((s, k) => s + (c[k]?.op === '-' ? c[k].n : 0), 0); if (!n) continue;
    x.coinTurn([u], (o, k) => !o ? undefined : k === 'ap' ? { ...o, n: Math.min(5, o.n + n) } : o.op === '-' ? null : undefined); } },
  M01594: x => { const k = x.src ? ys(x, x.src) || Object.values({ [x.card(x.src).at]: x.card(x.src).lv }).reduce((s, v) => s + v, 0) : 0; x.phys(x.B.slice(0, k), x.srcLv()); },
  M01597: x => { if (!x.A.length || !x.B.length) return; const n = sum(x.B, u => x.st(u, 'ap')); x.pool(x.A, n, ['dp', 'hp']); x.symbol(x.B, 'ap=★0'); },
  M01601: x => { const n = Math.floor(x.back(x.me, '바닷속풍경') / 2); if (!n) return; const k = x.make('폭풍우', 'last', n); if (k > 0) x.swapLand(x.me, '바닷속풍경', '파도지대', k); },
  M01632: x => { const a = x.A[0], e = x.B.at(-1); if (!a || !e) return; stun(x, [a, e]); const n = Math.abs(a.lv - e.lv); if (n) x.dmg(x.B, n); },
  M01672: x => { const n = sum([...x.A, ...x.B], u => u.kills || 0), made = [];
    for (const c of hf(x, x.me, d => unit(d) && d.race === '엔젤').filter(c => lvOf(x, c) <= n)) { const u = fromHand(x, c); if (u) made.push(u); } ordered(x, made);
    for (let i = 0; i < made.length && hc(x.me).length < x.S.opt.hand; i++) { const j = x.me.grave.findLastIndex(c => c !== x.src && unit(x.card(c))); if (j < 0) break; const [c] = x.me.grave.splice(j, 1); x.addHand(x.me, c); } },
  M01769: x => { const L = x.me.back[0]; if (!L) return; const n = Object.values(x.prod(L).a || {}).reduce((s, v) => s + v, 0); x.dropLands(x.me, l => l === L, 1); if (n) x.hp(x.B, n); },
  M01821: x => { const a = best(x.A, u => u.lv); if (!a) return; x.toFront(a); const L = x.me.field.filter(u => u && u.kind === 'U' && u !== a); stun(x, L); const n = L.length; if (n) { x.add(x.B, { ap: -n, hp: -n }); x.add([a], { ap: n, hp: n }); } },
  M01859: x => { const E = x.A.filter(u => x.d(u).race === '엘프'); const t = x.foe.field[E.length - 1]; if (!E.length || t?.kind !== 'U') return; stun(x, [t]); x.add(E, { ap: t.lv }); },
  M01877: x => { const n = Math.min(x.A.length, x.B.length), L = []; for (let i = 0; i < n; i++) { const a = x.A[i], e = x.B[i]; if (Math.abs(a.lv - e.lv) >= 3) L.push(a.lv > e.lv ? a : e); } stun(x, L); },
  M01879: x => { const c = hc(x.me)[0]; if (!c) return; const len = x.nlen(x.card(c)); let t; for (const u of x.B) if (x.len(u) === len && (!t || u.lv > t.lv)) t = u; if (!t) return; x.toFront(t); x.status([t], '표적', 2);
    if (t.lv <= 5) { const h = x.me.hand[0]; if (h) x.me.grave.push(h); x.setHand(x.me, 0, x.cardAt(x.src.id, x.srcLv() + 1)); } },
  M01894: x => { const L = hc(x.me).filter(c => x.card(c).t === 'L'), n = L.length; x.add(x.B.slice(0, n), { ap: -2, hp: -2 }); x.add(x.A.slice(0, n), { ap: 2, hp: 2 });
    if (n >= 2) { const i = x.me.hand.indexOf(L[0]), c = { id: x.idOf('이', 'U'), k: x.S.uid++, made: true, gear: x.idOf('사막의별', 'I') }; x.me.grave.push(L[0]); x.setHand(x.me, i, c); x.make(x.card(x.src).n, 'next', 1); } },
  M01896: x => { const c = hc(x.me).find(c => unit(x.card(c))); if (!c) return; const k = (c.hkills || 0) + 1; toss(x.me, c); const a = born(x, '의식의증거'), b = born(x, '데스스웜', k); ordered(x, [...a, ...b]); },
  M01916: x => { const n = Math.max(0, x.me.lp), e = x.foe.field[n - 1], v = n + Math.max(0, x.foe.lp); if (e && e.kind === 'U' && v) x.hp([e], v); },
  M01926: x => { const a = x.A.find(u => x.d(u).race === '데몬'); if (!a) return; stun(x, [a]); const n = half(Math.max(0, x.st(a, 'ap'))); if (n) x.dmg(x.B.slice(0, 2), n, ['dp', 'hp']); },
  M01931: x => { const a = x.A.find(u => x.eq(u, '마법')); if (!a) return; stun(x, [a]); x.add(x.A, { ap: a.slot + 1, hp: a.slot + 1 }); },
  M01938: x => { const L = x.A.filter(u => x.d(u).race === '자이언트').slice(0, 2), es = x.B.slice(0, 2); L.forEach((u, i) => { if (es[i]) x.hp([es[i]], x.neutral(u)); }); },
  M01949: x => { const c = hf(x, x.me, d => unit(d) && (d.eq || []).includes('야수'))[0]; if (!c) return; const lv = lvOf(x, c); toss(x.me, c); stun(x, x.B.filter(u => u.lv <= lv)); },
  M01950: x => { if (x.B.length < 2 || !x.A.length) return; const e = x.B.at(-1); stun(x, [e]); const n = ys(x, e.card); if (n) x.add(x.A.slice(0, 2), { ap: -n }); },
  M01962: x => { const a = x.A[0]; if (!a) return; stun(x, [a]); const n = x.me.soul.a.빛 || 0; if (n) x.dmg(x.B.filter(u => u.lv <= a.lv), n); },
  M01970: x => { const e = x.B.find(u => stunned(x, u)); if (!e) return; if (e.st) e.st = e.st.filter(s => s.name !== '행동불능'); e.acted = false; if (stunned(x, e)) return;
    const made = []; for (const c of hf(x, x.me, unit).filter(c => lvOf(x, c) < e.lv).slice(0, 2)) { const u = fromHand(x, c); if (u) made.push(u); } ordered(x, made); },
  M02021: x => { const L = x.A.filter(u => u.item && x.d(u).at === '금속'); if (!L.length) return; const n = hf(x, x.me, d => d.t === 'I').length + hc(x.me).filter(c => c.gear).length + x.A.filter(u => u.item).length; x.add(L, { ap: n, hp: n }); x.grant(L.filter(u => x.live(u)), '강철화'); },
  M02035: x => { const n = hf(x, x.me, d => d.t === 'I' && d.at === '금속').length + metalGear(x, x.me), made = [];
    for (const c of hf(x, x.me, unit).filter(c => lvOf(x, c) <= 2 + n)) { if (made.length >= n) break; const u = fromHand(x, c); if (u) made.push(u); } ordered(x, made); },
  M02036: x => { if (x.B.length === 2) { if (x.A.length === 1) stun(x, x.B); } else if (x.A[0]) stun(x, [x.A[0]]); },
  M02051: x => { const side = L => [L.filter(u => u.lv === 1 || u.lv === 2), L.filter(u => u.lv >= 3)], S = [side(x.A), side(x.B)]; if (!S.every(([a, b]) => a.length && b.length)) return; for (const [a, b] of S) if (a.length !== b.length) stun(x, a.length > b.length ? a : b); },
};
