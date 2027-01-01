// M3 점검 수정분 — custom.js 병합 결과에 id별로 덮어씀
const P = {}, T = {};
const hc = p => p.hand.filter(Boolean);
const lvOf = (x, c) => c.lvOv ?? x.card(c).lv ?? 0;
const sum = (L, f) => L.reduce((n, u) => n + f(u), 0);
const neuProd = (x, l) => { const p = x.prod(l); return p ? p.t : 0; };
const POISON = ['하급중독', '중급중독', '상급중독'];
function newUnits(x, name, side) {   // name을 다음 위치에 만들고 새로 생긴 필드 객체를 돌려줌
  const F = x.S.players[side].field, old = new Set(F); x.make(name, 'next', 1, false, side); return F.filter(o => o && !old.has(o));
}
// 카드 객체를 다음 위치에 놓음
function put(x, c, where = 'next', side = x.me.i) {
  const d = x.card(c), F = x.S.players[side].field, old = new Set(F);
  x.make(d.n, where, 1, false, side, d.t === 'U' ? c.id : undefined);
  let u = F.find(o => o && !old.has(o)); if (!u) return null;
  if (u.kind === 'U' && u.card.id !== c.id) { const s = u.slot; x.morphTo(u, c.id); u = F[s]; }
  u.card = c; u.lv = c.lvOv ?? d.lv ?? 0;
  if (u.kind === 'U') {
    if (c.lvOv != null && !c.lvPerm) u.lvBack = d.lv || 0;
    for (const m of c.hm || []) u.mods.push({ s: m.s, ...(m.set != null ? { set: m.set } : { d: m.d }), until: m.perm ? 'perm' : 'turn', src: 'hand' });
    if (c.gsk) u.gsk = { ...c.gsk };
  }
  return u;
}

// ---- 원래 이번 턴 래퍼 없이 실행되는 카드 ----
P.M02064 = x => { const a = x.A[0]; if (a) x.kill(x.B.filter(u => (u.acted || x.stun(u)) && u.lv < a.lv)); };
P.M02076 = x => {
  for (const u of x.A) {
    const c = u.coinEff || u.coin || {}, dp = c.dp?.n ? c.dp.per : 0, hp = c.hp?.n ? c.hp.per : 0; if (!c.dp?.n && !c.hp?.n) continue;
    x.coinTurn([u], (o, k) => (k === 'dp' || k === 'hp' ? null : o && dp ? { ...o, n: Math.min(5, o.n + dp) } : undefined));
    if (hp) x.add([u], { hp });
  }
};
P.M02094 = x => {
  const u = x.B[0]; if (!u || x.foe.back.length >= x.S.opt.backfield) return;
  const at = x.d(u).at, up = x.up(u); x.kill([u]); if (x.live(u)) return;
  if (x.newLand(x.foe, '꽃밭')) x.foe.back.at(-1).id = 'L00262', x.foe.back.at(-1).prodOv = { a: { [at]: 1 }, t: up };
};
P.M02120 = x => {
  for (const u of x.A.filter(u => u.item && x.d(u).at === '금속')) {
    const c = u.item, d = x.card(c), a = u.lv, b = c.lvOv ?? d.lv;
    u.lv = b; u.card.lvOv = b; u.card.lvPerm = true; c.lvOv = a; c.lvPerm = true;
    const n = Math.abs(x.len(u) - x.nlen(d)); x.add([u], { ap: n, hp: n });
  }
};
P.M02173 = x => {
  const keep = x.grave(x.me, '맹독분사') + x.hand(x.me).filter(d => d.n === '맹독분사').length + 1, n = x.A.filter(u => x.d(u).race === '버그').length;
  for (const u of x.B.slice(0, n)) x.status([u], x.has(u, '중급중독') || x.has(u, '상급중독') ? '상급중독' : '중급중독', keep);
  for (const c of hc(x.foe).filter(c => x.card(c).t === 'U')) {
    const had = Math.max(-1, ...(c.hst || []).map(s => POISON.indexOf(s.name)));
    c.hst = [...(c.hst || []).filter(s => !POISON.includes(s.name)), { name: POISON[Math.min(2, had + 1)], turns: keep }];
  }
};
P.M02185 = x => {
  const A = x.A.slice(0, 2); if (!A.length || !A.every(u => x.d(u).at === '불')) return;
  const n = A.map(u => Math.abs(x.st(u, 'ap') - x.st(u, 'hp'))), minus = A.some(u => Object.values(u.coin).some(o => o?.op === '-'));
  A.forEach((u, i) => { if (x.B[i]) x.hp([x.B[i]], n[i]); });
  x.coinTurn(A, o => (o ? { ...o, op: '+' } : undefined));
  if (!minus) A.forEach((u, i) => { const v = Math.ceil(n[i] / 2); x.add([u], { ap: v, hp: v }); });
};
P.M02258 = x => {
  const n = x.back(x.me, '농장'); if (n) x.add(x.A.slice(0, 2), { ap: n, hp: n });
  if (x.me.hand[0]) x.me.hand[0] = x.cardAt(x.src.id, x.srcLv() + 1);
};
P.M02283 = x => {
  const n = x.A.filter(u => x.d(u).race === '스켈톤').length, h = hc(x.me).find(c => x.card(c).t === 'U' && x.card(c).race === '스켈톤'); if (!h) return;
  for (const t of x.foe.field.filter(Boolean).slice(0, n)) {
    if (t.kind === 'U') { x.morphTo(t, h.id); continue; }
    const slot = t.slot, F = x.foe.field; F[slot] = null; x.foe.grave.push(t.card);
    const u = put(x, { id: h.id, k: x.S.uid++, made: true }, 'empty', x.foe.i);
    if (u && u.slot !== slot) { F[u.slot] = null; F[slot] = u; u.slot = slot; }
  }
};
P.M02339 = x => {
  for (const u of [...x.A, ...x.B]) {
    const n = x.coins(u); if (!n) continue;
    if (n % 2) x.coinTurn([u], o => (o ? { ...o, per: Math.min(9, o.per * 2) } : undefined)); else x.coinSet([u], 5);
  }
};
P.M02351 = x => {
  for (const u of x.A.slice(0, 2)) { const c = u.coinEff || u.coin || {}, n = Math.max(0, ...Object.values(c).map(o => (o?.n ? o.per : 0))); if (n) x.add([u], { ap: n, hp: n }); }
};
P.M02366 = x => {
  const n = sum(x.A.filter(u => /무기봉쇄|무기제압|장비숙련/.test(x.skill(u))), u => u.lv);
  const t = x.foe.field.filter(Boolean).find(o => o.lv < n); if (t) x.kill([t]);
};
P.M02417 = x => {
  const lv = x.srcLv(), L = x.B.slice(0, x.A.filter(u => x.eq(u, '장비')).length + 1); x.phys(L, lv);
  const k = L.filter(u => !x.live(u)).length, v = lv - k;
  if (k && v >= 1 && x.me.hand[0]) x.me.hand[0] = { id: x.src.id, k: x.S.uid++, made: true, lvOv: v, lvPerm: true, costOv: { a: { 금속: v }, t: v } };
};
P.M02452 = x => {
  const G = x.A.filter(u => x.d(u).race === '고블린'), n = G.length; if (!n) return; x.add(G, { ap: 1, hp: 1 });
  const id = x.idOf('고블린자폭병', 'U');
  for (let i = x.handEmpty(x.me) - 1; i > 0; i--) { const c = x.cardAt(id, x.S.cards[id].lv || 0); c.hm = [{ s: 'ap', set: n, perm: true }, { s: 'hp', set: n, perm: true }]; x.addHand(x.me, c); }
};
P.M02487 = x => { const n = x.foe.life - x.me.life; if (n > 0) x.pool(x.B, n, ['dp', 'hp']); else if (n < 0) x.add(x.A.slice(0, 1), { ap: -n, hp: -n }); };
P.M02499 = x => {
  if (!x.A.length) return; const a = x.A.reduce((m, u) => (u.lv > m.lv ? u : m)); x.status([a], '행동불능', 1);
  x.pool(x.B, sum(x.A.filter(u => !u.acted && !x.stun(u)), u => u.lv), ['dp', 'hp']);
};
P.M02589 = x => {
  if (!x.A.length) return; const n = x.A.filter(u => x.d(u).at === '숲').length + 1;
  x.dmg(x.B.slice(0, n), Math.abs(x.srcLv() - 6), 'DP→HP');
  if ((x.me.soul.a.숲 || 0) >= 1 && x.srcLv() > 1) {
    const old = new Set(x.me.field), id = x.src.id; x.make(x.S.cards[id].n, 'empty', 1, true);
    for (const o of x.me.field) if (o && !old.has(o)) { const c = x.cardAt(id, x.srcLv() - 1); o.card = c; o.lv = c.lvOv ?? o.lv; o.acted = true; }
  }
};
P.M02688 = x => x.pool(x.B, Math.min(15, sum(x.A.filter(u => x.d(u).race === '크리처'), u => x.len(u))), 'AP→DP→HP');
P.M02797 = x => { const e = x.B[x.B.length - 1]; if (e && x.st(e, 'hp') >= 5) x.make(x.d(e).n, 'next', 1, false, x.me.i, e.card.id); };

P.M02192 = x => { const a = x.A.find(u => x.d(u).at === '암흑'); if (a && x.len(a) === x.B.length) for (const u of x.B) x.morphTo(u, a.card.id); };
P.M02560 = x => { const L = x.A.slice(0, 3); if (L.length === 3 && L.every(u => x.d(u).at === '물' && x.eq(u, '장비'))) for (const u of L.slice(1)) x.morphTo(u, L[0].card.id); };
P.M02600 = x => {
  const L = x.A.filter(u => x.d(u).aff === '노블'); if (!L.length) return; const n = Math.ceil(sum(L, u => x.up(u)) / 2);
  x.morph(x.B.filter(u => u.lv <= n), '농민');
  const k = x.foe.field.filter(u => u && u.kind === 'U' && u.card.id === 'U00142').length; if (k) x.add(x.A.slice(0, 1), { ap: k, hp: k });
};
P.M02841 = x => {
  const h = hc(x.foe).find(c => x.card(c).t === 'U'), f = x.B[0], n = (h ? x.nlen(x.card(h)) : 0) + (f ? x.len(f) : 0); if (f && n) x.pool([f], n, 'AP→DP→HP');
  if (x.A.length >= 2 && x.A.every(u => x.d(u).aff === '군웅') && x.srcLv() < 3 && x.me.soul.t >= x.handEmpty(x.foe)) {
    const old = new Set(x.me.field), id = x.src.id; x.make(x.S.cards[id].n, 'last', 1, true);
    for (const o of x.me.field) if (o && !old.has(o)) { const c = x.cardAt(id, 3); o.card = c; o.lv = c.lvOv ?? 3; o.acted = true; }
  }
};
P.M02861 = x => {
  const c = hc(x.me).find(c => x.card(c).t === 'U'); if (!c) return; const name = x.card(c).n;
  if (name === '레아이이르') x.make(name, 'empty', 1, false, x.me.i, c.id); else if (['떠돌이용병', '꼬마흑기사', '스트라이더'].includes(name)) x.status(x.B, '만취', 3);
};
P.M02886 = x => {
  const L = x.A.filter(u => x.d(u).race === '엘레멘탈'), per = u => { const c = (u.coinEff || u.coin || {}).ap; return c?.n ? c.per : 0; };
  const p = sum(L, per), q = sum(L, u => x.coinN(u, 'dp')), [a, b] = x.B; if (a && p) x.hp([a], p); if (b && q) x.phys([b], q);
};
P.M02893 = x => {
  const defs = [...x.hand(x.me).filter(d => d.t === 'U'), ...x.A.map(x.d)].filter(d => d.race === '플랜트'), n = new Set(defs.map(d => x.nlen(d))).size, lv = x.srcLv(); if (!n) return;
  const L = x.B.slice(0, 3); x.addT(L, { ap: -n, dp: -n }, 'n_turns:1'); x.symbol(L, 'ap=▼;dp=▼');
  if (n === 5 && lv > 2) x.addHand(x.me, x.cardAt(x.src.id, lv - 1));
};

// ---- 원래 '이번 턴' 래퍼(custom_i turnOnly)로 실행되는 카드 ----
T.M02144 = x => {
  const g = x.me.grave.filter(c => c !== x.src && x.card(c).n === '유물발견').length, L = x.A.slice(0, 2);
  x.add(L, { ap: g + 1, hp: g + 1 }); if (g) for (const u of L) u.mods.push({ s: 'rate', d: g / 10, until: 'turn' });
};
T.M02187 = x => {
  const m = hc(x.me).find(c => x.card(c).t === 'M' && x.card(c).at === '숲'), u = hc(x.me).find(c => x.card(c).t === 'U' && x.card(c).at === '숲');
  if (!m || !u || lvOf(x, m) + lvOf(x, u) !== 10) return;
  const made = [];
  for (const c of hc(x.me).filter(c => c === m || c === u)) { const i = x.me.hand.indexOf(c), o = put(x, c); if (o) { x.me.hand[i] = null; made.push(o); } }
  const [a, b] = made; if (!a || !b || b.slot < a.slot) return;   // 핸드 뒤쪽 카드가 앞에 와야 함
  const F = x.me.field, i = a.slot, j = b.slot; F[i] = b; b.slot = i; F[j] = a; a.slot = j;
};
T.M02330 = x => {
  const L = x.A.filter(u => x.d(u).aff === '헬시리온'); if (L.length < 2) return; x.status(L.slice(0, 2), '행동불능', 1);
  const t = x.foe.back.filter(l => neuProd(x, l) > 0).reduce((m, l) => (!m || neuProd(x, l) > neuProd(x, m) ? l : m), null); if (!t) return;
  const n = Math.ceil(x.nlen(x.card(t)) / 2); x.dropLands(x.foe, l => l === t, 1); x.me.nextSoul.t += n; x.foe.nextSoul.t += n;
};
T.M02342 = x => { const L = x.foe.back.at(-1); if (!L) return; const n = neuProd(x, L); x.dropLands(x.foe, l => l === L, 1); x.foe.lp += n * 2; };
T.M02456 = x => {
  const a = x.A.find(u => x.d(u).at === '숲'); if (!a) return; x.status([a], '행동불능', 1);
  const c = a.coin || {}, e = a.coinEff || c, v = (e.ap?.n || 0) * (e.hp?.n || 0); if (v) x.pool(x.B, v);   // 상태로 늘어난 코인까지 셈(원작 0x55d5e0)
  if (x.d(a).race === '플랜트') { a.coin = Object.fromEntries(Object.entries(c).filter(([k, o]) => o && o.op !== '-')); x.status([a], '하급행운', 3); }
  else { const b = { ...c }; delete b.ap; delete b.hp; a.coin = b; }
  const left = f => Object.fromEntries(Object.entries(f).filter(([k]) => a.coin[k])); a.coinEff = a.coinEff ? left(a.coinEff) : null;
};
T.M02542 = x => {
  const L = x.me.back[0], a = x.A[0]; if (!L) return; const p = x.prod(L)?.a?.숲 || 0; x.dropLands(x.me, l => l === L, 1);
  const n = p * (a ? x.d(a).cost?.a?.숲 || 0 : 0); if (n) x.pool(x.B.slice(0, 2), n, ['dp', 'hp']);
};
T.M02756 = x => {
  const GEM = new Set('오천만SP,삼천만SP,천만SP,오백만SP,삼백만SP,백만SP,오십만SP,삼십만SP,십만SP,오만SP,삼만SP,일만SP,오천SP,삼천SP,일천SP,탄자나이트,다이아몬드,루비,에메랄드,사파이어,토파즈'.split(','));
  const units = [...x.me.field, ...x.foe.field].filter(u => u && u.kind === 'U'), hand = [...hc(x.me), ...hc(x.foe)];
  const names = [...[...hand, ...units.map(u => u.item).filter(Boolean)].map(c => x.card(c).n), ...hand.filter(c => c.gear).map(c => x.S.cards[c.gear]?.n)];
  const n = names.filter(s => GEM.has(String(s).toUpperCase())).length; if (n) x.phys(x.B, n);
};

T.M02866 = x => {
  const w = n => x.A.filter(u => u.item && x.card(u.item).n === n), v = sum(w('빅터소드'), u => x.st(u, 'ap')), h = sum(w('기사단장의검'), u => x.st(u, 'hp'));
  if (v) x.dmg(x.B.slice(0, 1), v, ['ap', 'dp', 'hp']);
  if (h) x.dmg(x.foe.field.filter(u => u && u.kind === 'U').slice(-1), h, ['ap', 'dp', 'hp']);
};
T.M02910 = x => {
  if (!x.A.every(u => x.d(u).race === '엔젤' || x.d(u).aff.startsWith('마르'))) return;
  const M = x.magics(x.me).filter(m => m.card !== x.src), v = sum(M.filter(m => x.card(m.card).n !== '천사의호출'), m => m.lv);
  x.kill([...x.magics(x.foe).slice(0, 1), ...M]); x.make('금령', 'last', v <= 4 ? 1 : 2, false);
};
T.M02937 = x => {
  const n = hc(x.foe).length - 1; if (n > 0) x.dmg(x.B.filter(u => x.d(u).n !== '농민'), n, ['dp', 'hp']);
  const k = x.A.filter(u => x.d(u).aff === '노블').length, e = x.foe.field.find(u => u && u.kind === 'U' && u.card.id === 'U00142' && !u.item), i = x.me.field.findIndex(o => !o); if (!k || !e) return;
  x.equip(e, x.idOf(k >= 3 ? '목조전차' : '생츄어리액스', 'I')); e.affOv = '노블'; e.card.affOv = '노블';
  if (i >= 0 && x.live(e)) { x.foe.field[e.slot] = null; x.me.field[i] = e; e.slot = i; e.owner = x.me.i; }
};

const turnOnly = f => x => x.addT([null], { ap: () => { f(x); return 0; } }, 'n_turns:1');
// 버릴 때 효과가 빠져 있던 카드 — {activated, on_discard} 형태
const M02633 = {
  activated: turnOnly(x => { const n = hc(x.me).length; if (n) x.add(x.B.slice(0, n), { ap: -2, dp: -2, hp: -2 }); }),
  on_discard: x => x.add(x.A.filter(u => x.d(u).at === '숲'), { ap: 1, hp: 1 }),
};
export default { ...P, M02633, ...Object.fromEntries(Object.entries(T).map(([k, f]) => [k, turnOnly(f)])) };
