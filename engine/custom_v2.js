// V2조: 마법·인첸트·아이템·지형 (engine/custom_w.js 형식). x = effects.js customApi 도우미
const M = {};
const KS = ['ap', 'dp', 'hp'];
const sum = L => L.reduce((n, v) => n + v, 0);
const HC = P => P.hand.filter(Boolean);
const cd = (x, c) => x.card(c);
const ht = (x, P, t) => HC(P).filter(c => cd(x, c).t === t);
const hu = (x, P) => ht(x, P, 'U');
const lv = (x, c) => c.lvOv ?? cd(x, c).lv ?? 0;
const nlen = (x, c) => x.nlen(cd(x, c));
const colorAt = at => at && at !== '무' && at !== '없음';
const soulOf = (x, u) => u.soulOv || u.card.costOv || cd(x, u.card).cost || { a: {}, t: 0 };
// 필드 유닛의 유소울(속성 소울)을 그 턴만 n 늘림. 무속성은 총량만
const soulAdd = (x, u, n, neutral = false) => { const k = soulOf(x, u), at = x.d(u).at, a = { ...k.a }; if (!neutral && colorAt(at)) a[at] = (a[at] || 0) + n; x.soulTurn(u, { a, t: k.t + n }); };
// 유지비 영구 증감(0 아래로 안 내려감)
const upAdd = (x, u, d) => { const cur = x.up(u); u.upd = (u.upd || 0) + (Math.max(0, cur + d) - cur); };
// 그 턴만 레벨 증감
const lvTurn = (u, n) => { if (u.lvBack == null) u.lvBack = u.lv; u.lv = Math.max(0, u.lv + n); };
const hst = (c, name, turns) => { c.hst = [...(c.hst || []).filter(s => s.name !== name), { name, turns }]; };
const hmod = (c, s, d) => { c.hm = [...(c.hm || []), { s, d, perm: true }]; };
const hstat = (x, c, k) => { const t = String(cd(x, c).st || '0/0/0').split('/')[KS.indexOf(k)] || '0'; const v = parseInt(t.trim().replace(/^[▲▼★*]/, ''), 10) || 0; return (c.hset?.[k] ?? v) + sum((c.hm || []).filter(m => m.s === k).map(m => m.d ?? 0)) + (c.hadd?.[k] || 0); };
const toGraveHand = (P, c) => { const i = P.hand.indexOf(c); if (i < 0) return false; P.hand[i] = null; P.grave.push(c); return true; };
const gear = (c, id) => { if (c && id && !c.gear) { c.gear = id; return true; } return false; };
const ncost = (x, L) => { const p = x.prod(L); return p.t; };
const pure = (x, at) => x.me.back.length > 0 && x.pureSoul(at);   // 아군 백필드 생성 유소울이 모두 at
const lands = (x, P, name) => P.back.filter(L => x.S.cards[L.id].n === name);
// 그 편 백필드에서 name 지형 1장 파괴
const breakLand = (x, P, name) => { const i = P.back.findIndex(L => x.S.cards[L.id].n === name); if (i < 0) return false; const [L] = P.back.splice(i, 1); P.grave.push(L); return true; };

// 마법이 쓰인 칸의 다음 위치 / 필드 맨 뒤에 유닛 id를 새로 소환하고 그 유닛을 돌려줌
const born = (x, f) => { const old = new Set(x.me.field); f(); return x.me.field.find(u => u && !old.has(u) && u.kind === 'U') || null; };
const nextUnit = (x, id, stun = false) => born(x, () => x.make(x.S.cards[id].n, 'next', 1, stun, x.me.i, id));
const lastUnit = (x, id, o = {}) => x.summonAt(id, 'last', o);

// ---------- 1 ----------
const giant = { on: x => { const u = x.self; lvTurn(u, 3); u.mods.push({ s: 'ap', d: x.st(u, 'ap'), until: 'turn', src: 'st' }, { s: 'hp', d: x.st(u, 'hp'), until: 'turn', src: 'st' }); } };
M.M00030 = { activated: x => {
  const L = x.A.filter(u => u.lv <= 2);
  if (x.me.magicMode?.거대화) return x.status(L, '거대화', 2);
  let n = (x.me.soul.a.숲 || 0) + 1; if (x.A.length && L.length === x.A.length) n++;
  x.add(L.slice(0, n), { ap: u => x.st(u, 'ap'), hp: u => x.st(u, 'hp') });
}, statuses: { 거대화: giant } };
M.U06109 = { hero: x => { x.me.magicMode = { ...x.me.magicMode, 거대화: true }; } };   // 라플레시아 히어로: 거대화 마법 효과 교체
M.M00044 = x => { const n = Math.min(x.me.back.length, x.A.length, x.B.length); const A = x.A.slice(0, n), B = x.B.slice(0, n); for (let i = 0; i < n; i++) x.land(x.me); x.kill(A); x.kill(B); };
M.M00108 = x => { for (const u of x.A) { const n = x.up(u); if (!n) continue; x.add([u], { ap: n }); soulAdd(x, u, n); } };
M.M00397 = x => { for (const u of [...x.A, ...x.B]) { const n = x.up(u); if (!n) continue; soulAdd(x, u, n); x.add([u], { ap: -n }); } };
M.M00172 = x => { x.add(x.B.slice(0, Math.max(0, x.me.back.length - 5)), { hp: -4 }); x.land(x.me); };
M.M00394 = x => { const d = x.foe.back.length - x.me.back.length; if (d > 0) x.foe.nextSoul.t -= Math.ceil(d / 2); };
M.M00427 = x => { const H = HC(x.me); if (!H.length) return; for (const c of H) { x.me.hand[x.me.hand.indexOf(c)] = null; delete c.plus; x.me.grave.unshift(c); }
  for (let i = x.me.grave.length - 1, n = H.length; i >= 0 && n > 0; i--) { const c = x.me.grave[i]; if (cd(x, c).t === 'M') continue; if (!x.addHand(x.me, c)) break; x.me.grave.splice(i, 1); delete c.plus; n--; } };
M.M00468 = x => { x.add(x.B, { dp: u => -2 * x.st(u, 'dp') }); x.symbol(x.B, 'hp=▼'); };
M.M00482 = x => { const A = x.A, B = x.B; for (let i = 0; i < Math.min(A.length, B.length); i++) { const a = [...(x.d(A[i]).eq || [])], b = [...(x.d(B[i]).eq || [])]; if (a.sort().join() === b.sort().join()) break; A[i].eqOv = b; B[i].eqOv = a; } };
M.M00520 = x => { const m = x.magics(x.foe)[0]; if (!m) return; const L = x.B.filter(u => u.lv <= m.lv); x.kill(L); x.me.nextSoul.t -= L.filter(u => !x.live(u)).length; };
M.M00538 = x => { const a = x.handEmpty(x.me), n = a + x.handEmpty(x.foe); x.burn(x.me, d => d.t === 'U', n); x.add(x.B.slice(), { ap: u => -Math.min(a, x.st(u, 'ap')) }); };
M.M00579 = x => { const L = x.B.filter(u => u.kills >= 1); x.set(L, { ap: u => u.kills }); x.symbol(L, 'ap=★'); };
M.M00583 = x => { let n = sum(x.A.map(x.coins)); for (let i = x.foe.grave.length - 1; i >= 0 && n > 0; i--) if (cd(x, x.foe.grave[i]).t === 'U') { x.me.grave.push(...x.foe.grave.splice(i, 1)); n--; } x.coin(x.A, -1); };
M.M00638 = x => { const n = sum(x.A.map(u => (u.coinUp?.t === x.S.turn ? u.coinUp.n : 0))); if (n) x.add(x.B, { ap: -n, dp: -n, hp: -n }); };
M.M00998 = x => { const L = [...x.A, ...x.B].filter(u => (u.acted || x.stun(u)) && !(u.coinUp?.t === x.S.turn && u.coinUp.n > 0)); x.kill(L); };
M.M00642 = x => { const n = HC(x.me).length + HC(x.foe).length + x.me.back.length;
  const h = HC(x.me).length + HC(x.foe).length, b = x.me.back.length; if (x.me.magicMode?.석병팔진 ? n < 8 : !(h === 8 && b === 8)) return; x.kill([...x.A, ...x.B]); for (const c of ht(x, x.me, 'L')) toGraveHand(x.me, c); };
M.U06110 = { hero: x => { x.me.magicMode = { ...x.me.magicMode, 석병팔진: true }; } };   // 에반스 히어로: 석병팔진 마법 효과 교체

// ---------- 2 ----------
const sumStat = (x, u) => KS.reduce((n, k) => n + x.raw(u, k), 0);
// 핸드 유닛 앞에서부터 단계별 합계 피해(order 순). HP가 0이 되면 소각
const handPool = (x, P, n, order) => { for (const c of hu(x, P)) { if (n <= 0) break; for (const k of order) { const d = Math.min(n, Math.max(0, hstat(x, c, k))); if (d) { hmod(c, k, -d); n -= d; } } if (hstat(x, c, 'hp') <= 0) toGraveHand(P, c); } };
const topUnit = (x, P) => P.grave.findLast(c => cd(x, c).t === 'U');
M.M00625 = x => {
  if (x.attacking()) { const u = x.B.at(-1); if (!u) return; const c = u.card; c.hset = { ap: 0, dp: 0, hp: 1 }; c.hsym = { ap: '★', dp: '★', hp: '▼' }; c.plain = true; x.toDeck([u]); return; }
  const f = x.B[0]; if (!f || !pure(x, '물')) return; const ap = x.st(f, 'ap'), hp = x.st(f, 'hp'); x.set(x.B, { ap, hp }); x.symbol(x.B, 'ap=★');
};
M.M00645 = x => { const e = ht(x, x.foe, 'M')[0], a = ht(x, x.me, 'M')[0]; if (!e || !a) return; const c = a.costOv || cd(x, a).cost; a.lvOv = lv(x, a); a.lvPerm = true; a.costOv = c; a.id = e.id; a.gone = true; };   // 바뀌기 전 카드는 소각장에 안 감
M.M00648 = x => { const n = Math.min(x.A.length, x.B.length); if (!n) return; const L = [...x.A.slice(-n), ...x.B.slice(0, n)], id = x.idOf('신선', 'U'), s = x.base(x.S.cards[id]), coin = x.handCoin({ id });
  x.set(L, s); x.coinTurn(L, (o, k) => coin[k]); x.S.turnAdd = (x.S.turnAdd || 0) + n; };
M.M00662 = x => { const m = x.magics(x.foe)[0]; if (!m || !m.lv) return; const f = k => u => Math.ceil(x.st(u, k) / m.lv); x.set(x.B, { ap: f('ap'), dp: f('dp'), hp: f('hp') }); };
M.M00675 = x => { const u = x.A.slice().sort((p, q) => (q.kills || 0) - (p.kills || 0))[0]; if (!u) return; let best = null;
  for (let i = x.foe.grave.length - 1; i >= 0; i--) { const c = x.foe.grave[i]; if (cd(x, c).t === 'U' && (!best || (c.gk || 0) > (best.gk || 0))) best = c; } if (best) x.morphTo(u, best.id); };
M.M00687 = x => { if (!pure(x, '대지')) return; const n = x.mu(x.me); x.vanish(x.B.filter(u => x.len(u) === n)); x.land(x.me); };
M.M00946 = x => { const u = x.A.at(-1); if (u && (u.kills || 0) === u.lv) x.symbol([u], 'hp=★'); };
M.M00958 = x => { const L = x.B, i = L.findIndex(u => u.lv <= 2); if (i < 0) return; const a = L[i], b = L[i + 1]; let n = 0; x.kill([a]); if (!x.live(a)) { n++; if (b && b.lv % 2 === a.lv % 2) { x.kill([b]); if (!x.live(b)) n++; } } for (const u of x.A) u.kills = (u.kills || 0) + n; };
M.M00960 = x => { const A = x.A; x.B.forEach((u, i) => { const take = Math.min(4, x.st(u, 'ap')); if (take) x.add([u], { ap: -take }); if (4 - take > 0 && A[i]) x.dmg([A[i]], 4 - take, 'DP→HP'); }); };
M.M00984 = x => { if (!breakLand(x, x.me, '만월의밤')) return;
  for (const u of x.B.filter(u => !x.eq(u, '야수'))) { x.morphTo(u, 'U00345'); const w = x.foe.field[u.slot]; if (w && w !== u) w.base.ap = 0; }
  if (!x.A.some(u => ['라오', '라오스크'].includes(x.d(u).n))) return;   // 둘 중 하나만 있어도(원작)
  const B = x.foe.field.filter(u => u?.kind === 'U'), n = B.filter(u => x.d(u).n === '웨어울프').length - 1; if (n <= 0) return; x.burn(x.me, () => true, n); x.dmg(B, n, 'DP→HP'); };
M.M01032 = x => { const u = x.A[0]; if (!u) return; const n = x.coins(u); if (!n || n !== x.foe.field.filter(Boolean).length) return; x.coinSet(x.A, 0); x.dmg(x.B, Math.ceil(n * 1.5), 'DP→HP'); };
M.M01058 = x => { const c = hu(x, x.me)[0]; if (!c) return; const n = lv(x, c); toGraveHand(x.me, c);
  x.coin(x.A.filter(u => ['암흑', '불'].includes(x.d(u).at)), n); x.coin(x.A.filter(u => ['빛', '금속'].includes(x.d(u).at)), -n); };
M.M01122 = x => { if (!hu(x, x.me).some(c => c.hkills >= 1)) return; const n = x.foe.grave.length; if (!n) return; x.foe.grave.length = 0; x.pool(x.B, n, 'DP→HP'); };
M.M01359 = x => { handPool(x, x.foe, sum(ht(x, x.foe, 'M').map(c => nlen(x, c))), KS); };
M.M01437 = x => { const L = x.A.slice(0, 2); x.kill(L); const n = sum(L.filter(u => !x.live(u)).map(u => u.lv)); if (!n) return;
  handPool(x, x.foe, n, ['hp']); x.status(x.B.filter(u => u.lv <= n), '행동불능', 1); };
M.M01581 = x => { for (const c of hu(x, x.foe)) { c.hpT = true; } };
M.M01770 = x => { const a = topUnit(x, x.me)?.gk || 0, b = topUnit(x, x.foe)?.gk || 0; if (a) x.add(x.A, { ap: a, hp: a }); if (b) x.add(x.B, { ap: -b, hp: -b }); };
M.M01965 = x => { const n = [HC(x.me).length, HC(x.foe).length, x.me.field.filter(Boolean).length + x.selfOut(), x.foe.field.filter(Boolean).length].filter(v => v === 4).length; for (const c of hu(x, x.foe).slice(0, n)) hst(c, '데스', 1); };
M.M02010 = x => { const g = P => P.grave.filter(c => cd(x, c).t === 'U' && c.gst).length, a = g(x.me), b = g(x.foe); if (a) x.set(x.A, { ap: a }); if (b) x.pool(x.B, b, 'DP→HP'); };
M.M02404 = {
  onDeck: (c, rng) => { const n = 1 + Math.floor(rng.next() * 6); c.lvOv = n; c.lvPerm = true; c.costOv = { a: {}, t: n }; },
  activated: x => { if (!x.me.back.some(L => x.S.cards[L.id].race === '에카마엘')) return;
    for (const u of x.B.slice(0, Math.ceil(x.srcLv() / 2) + 1)) { const k = soulOf(x, u), c = sum(Object.values(k.a || {})), n = Math.abs(c - (k.t - c)) + 1; x.add([u], { ap: -n, hp: -n }); } },
};
M.M02567 = x => { const n = x.A.filter(u => u.item).length + 1; x.dmg(x.B, n, 'DP→HP'); x.addHand(x.me, { id: 'I00291', k: x.S.uid++, made: true }); };
M.M02895 = x => {
  const cannon = 'M02859', n = HC(x.me).filter(c => cd(x, c).n === '시그마캐논포' && cd(x, c).t === 'M').length;
  const arm = () => { const u = x.A.find(v => x.d(v).n === '기가스XG'); if (!u) return false; x.breakItem(u); x.equip(u, 'I01333', { plus: { ap: 5, hp: 5 } }); return true; };
  const stunMagic = (name, card) => { const F = x.me.field, i = F.findIndex(v => !v); if (i < 0) { const l = F[F.length - 1]; if (l) l.acted = true; return false; }   // 자리가 없으면 맨 뒤 카드가 행동불능(원작)
    F[i] = { kind: 'M', card, owner: x.me.i, slot: i, lv: x.S.cards[card.id].lv || 0, acted: true, placedTurn: x.S.turn }; return true; };
  if (n === 1) arm();
  else if (n === 2) stunMagic('울티밋퓨전', { id: 'M02577', k: x.S.uid++, made: true });
  else if (n >= 3) { x.make('시그마캐논포', 'next', 1); arm(); }
  if (!n) {   // 핸드에 한 장도 없을 때만 소각장에서(원작)
    const i = x.me.grave.findLastIndex(c => c.id === cannon), F = x.me.field, at = F.findLastIndex(Boolean) + 1;
    if (i >= 0 && at < F.length) { const [c] = x.me.grave.splice(i, 1); F[at] = { kind: 'M', card: c, owner: x.me.i, slot: at, lv: x.S.cards[c.id].lv || 0, acted: true, placedTurn: x.S.turn }; } }
  const h = HC(x.me).find(c => c.id === cannon); if (h) toGraveHand(x.me, h);   // 소각 = 소각장으로
};

// ---------- 3 ----------
const EP12_FIRE = new Set(["U00011", "U00012", "U00013", "U00014", "U00015", "U00016", "U00017", "U00018", "U00047", "U00051", "U00055", "U00064", "U00072", "U00073", "U00083", "U00084", "U00085", "U00100", "U00117", "U00118", "U00119", "U00120", "U00121", "U00122", "U00123", "U00124", "U00171", "U00172", "U00173", "U00174", "U00175", "U00176", "U00177", "U00178", "U00179", "U00222", "U00223", "U00224", "U00225", "U00226", "U00227", "U00228", "U00229", "U00281", "U00282", "U00283", "U00284", "U00285", "U00286", "U00287", "U00288", "U00289", "U00290", "U00340", "U03921"]);
const toHandCard = (x, u) => { x.toHand([u]); return !x.live(u); };
const stunMagicBack = (x, id) => { const F = x.me.field, i = F.findLastIndex(Boolean) + 1; if (i >= F.length) return false; F[i] = { kind: 'M', card: { id, k: x.S.uid++, made: true }, owner: x.me.i, slot: i, lv: x.S.cards[id].lv || 0, acted: true, placedTurn: x.S.turn }; return true; };
M.M02508 = {
  activated: x => { const u = x.A.find(v => x.skill(v).split('/').includes('자폭공격')); if (!u) return; x.grantOwn([u], '연쇄폭발', true, Infinity);
    const a = x.empty(x.me); if (a) x.add([u], { ap: a, hp: a }); const b = x.empty(x.foe); if (b) u.mods.push({ s: 'rate', d: b * 0.05, until: 'turn' }); },
  skills: { 연쇄폭발: { on_attack: x => { const u = x.self; if (x.ap < 1) return; const n = x.raw(u, 'ap') + x.raw(u, 'dp') + x.st(u, 'hp'); x.pool(x.B.slice(0, 3), n, 'DP→HP'); x.fx.noAp = true; x.vanish([u]); } } },
};
const charm = eq => ({ on_attack_post: x => { const t = x.other, u = x.self; if (x.ap < 1 || !t || !x.live(t) || !x.eq(t, eq) || x.st(t, 'hp') <= 0 || x.handEmpty(x.me) < 1) return;
  const c = t.card, d = x.card(c); c.affOv = x.d(u).aff; c.costOv = { a: {}, t: d.cost?.t ?? d.lv ?? 0 }; x.foe.field[t.slot] = null; if (t.item) x.foe.grave.push(t.item); x.addHand(x.me, c); x.fx.removed = true; } });
M.M02594 = {
  activated: x => { if (!x.A.length || !x.A.every(u => x.d(u).aff === '칭고르')) return;
    for (const u of x.A.slice(0, 2)) { const name = x.eq(u, '장비') ? '야수매료' : x.eq(u, '마법') ? '장비매료' : x.eq(u, '야수') ? '마법매료' : null; if (name) x.grantOwn([u], name); } },
  skills: { 야수매료: charm('야수'), 장비매료: charm('장비'), 마법매료: charm('마법') },
};
M.M02820 = x => { const n = Math.min(x.me.back.length, x.A.length, x.B.length); if (!n) return;
  const L = x.me.back.slice(0, n), A = x.A.slice(0, n), B = x.B.slice(0, n), lf = L.every(l => x.S.cards[l.id].at === '불');
  for (let i = 0; i < n; i++) x.land(x.me); x.kill(A); x.kill(B); const gone = A.filter(u => !x.live(u));
  if (!lf || !gone.length || !gone.every(u => x.d(u).at === '불')) return; x.newLand(x.me, '화염지대나무'); if (gone.every(u => EP12_FIRE.has(u.card.id))) x.newLand(x.me, '화염지대나무'); };
M.M03086 = x => { const moved = [], all = x.A.every(u => x.d(u).aff === '크룩스교국'); if (!x.A.length) return;
  for (const u of x.A) { const c = u.card; if (toHandCard(x, u)) { c.hsym = { ...c.hsym, hp: '' }; moved.push(c); } }
  const n = moved.length; if (!n) return; x.make('매직인플렉션', 'next', n);
  for (const c of moved) for (const k of ['ap', 'hp']) { const v = hstat(x, c, k); if (v > 0) hmod(c, k, Math.ceil(v / n) - v); }
  if (all) stunMagicBack(x, 'M03086'); };
M.M03128 = x => { if (!x.A.length || !x.A.every(u => x.d(u).aff === '위자드')) return; const t = x.B.slice().sort((p, q) => sumStat(x, q) - sumStat(x, p))[0]; if (t) { x.status([t], '프리즈', 2); x.toFront(t); }
  for (const m of x.magics(x.me)) if (m.card.id === 'M01703') m.card.boost = 5; };
M.M01703 = x => { const n = x.A.filter(u => x.d(u).aff === '위자드').length * 5 + (x.src?.boost || 0); if (n) x.pool(x.B, n, 'AP→DP→HP'); };
M.M03307 = x => { if (x.A.length && x.A.every(u => x.d(u).race === '크리처')) for (const u of x.A.filter(u => x.up(u) > 0).slice(0, 2)) u.soulGen = { a: 1, t: 1 };
  const h = HC(x.me).find(c => c.id === 'I00611');
  if (h) { h.plus = { ...h.plus, ap: (h.plus?.ap || 0) + 3, hp: (h.plus?.hp || 0) + 3 }; h.noSkill = true; return; }
  const i = x.me.grave.findLastIndex(c => c.id === 'I00611'); if (i >= 0 && x.handEmpty(x.me)) x.addHand(x.me, x.me.grave.splice(i, 1)[0]); };
M.M03413 = x => { const c = HC(x.foe)[0]; if (!c) return; const n = Math.ceil(nlen(x, c) / 2);
  const u = nextUnit(x, 'U03130'); if (!u) return; u.card.aura4 = true; u.base.ap += n; u.base.hp += n; };
M.M03536 = x => { const L = x.A.filter(u => x.d(u).race === '섀도우' || x.d(u).aff === '그레미어'); // '가장 많으면' = 다른 어떤 종족·소속보다 적지 않으면(동률 포함, custom_i mostRace와 같음)
  const C = {}; for (const u of x.A) if (!L.includes(u)) for (const k of [x.d(u).race, x.d(u).aff]) if (k && k !== '없음') C[k] = (C[k] || 0) + 1;
  const g = x.A.filter(u => x.d(u).aff === '그레미어').length, s = x.A.filter(u => x.d(u).race === '섀도우').length, T = {}; for (const u of x.A) for (const [k, v] of [['a', x.d(u).aff], ['r', x.d(u).race]]) if (v && v !== '없음') T[k + v] = (T[k + v] || 0) + 1;
  const best = (n, p, me) => n > 0 && Object.entries(T).every(([k, v]) => k[0] !== p || k === p + me || v < n);   // 원작: 소속끼리·종족끼리 견줘 혼자 가장 많을 때
  if (!best(g, 'a', '그레미어') && !best(s, 'r', '섀도우')) return;
  const B = x.B, dead = B.filter(u => x.st(u, 'hp') <= 2 && !['★', '▲'].includes(x.symOf(u, 'hp'))).length; x.add(B, { ap: -2, hp: -2 }); if (dead < 2 && x.A[0]) { x.addOwn([x.A[0]], '증오확산'); for (const s of x.A[0].xsk || []) if (s.name === '증오확산') s.add = true; } };
M.M03536 = { activated: M.M03536, skills: { 증오확산: { on_defend: x => { const t = x.other; if (!t) return; const nx = x.S.players[t.owner].field.find((v, i) => i > t.slot && v?.kind === 'U' && !v.acted); x.add([t, nx].filter(Boolean), { ap: -1, dp: -1, hp: -1 }); } } } };
M.M03642 = {
  activated: x => { const has = n => x.A.some(u => x.d(u).n === n) || hu(x, x.me).some(c => cd(x, c).n === n); if (!has('철갑룡') && !has('포식자')) return;
    const n = x.A.length; if (n) x.add(x.A, { ap: n, hp: n }); const u = x.A.find(v => x.d(v).n === '포식자'); if (!u || u.item) return; x.equip(u, 'I01131'); if (u.item) x.addOwn([u], '블러드밤'); },
  skills: { 블러드밤: { on_destroy: x => { if (!x.self.item || x.self.item.id !== 'I01131') return; const c = HC(x.me)[0]; if (c) toGraveHand(x.me, c); if (x.killer) x.kill([x.killer]); } } },
};
M.M03802 = x => { const isL = c => cd(x, c).t === 'L', n = x.me.back.length + x.me.grave.filter(isL).length;
  for (const u of x.B.slice(0, Math.ceil(n / 2))) x.symbol([u], 'ap=▼;dp=▼;hp=▼');
  const d = Math.min(10, n); if (d) x.dmg(x.B, d, 'AP→DP→HP');
  const s = sum(x.B.map(u => KS.filter(k => x.symOf(u, k)).length));
  const u = lastUnit(x, 'U08488'); if (u) { u.base.ap = s; u.base.hp = s; }
  const h = HC(x.me).slice().sort((p, q) => lv(x, q) - lv(x, p))[0]; if (h) x.me.hand[x.me.hand.indexOf(h)] = { id: 'I01714', k: x.S.uid++, made: true }; };   // '교체'
M.M03808 = x => { const L = [...x.A.map(x.d), ...hu(x, x.me).map(c => cd(x, c))], k = L.filter(d => d.aff === '네크로멘서').length; const C = {}; for (const d of L) if (d.aff && d.aff !== '없음') C[d.aff] = (C[d.aff] || 0) + 1;
  if (!k || k < Math.max(...Object.values(C))) return;   // '가장 많으면'(동률 포함)
  const i = x.me.grave.findLastIndex(c => cd(x, c).t === 'U' && cd(x, c).aff === '네크로멘서'), F = x.me.field; if (i < 0 || F.findLastIndex(Boolean) + 1 >= F.length) return;
  const m = x.me.grave.findLast(c => cd(x, c).t === 'M' && cd(x, c).aff === '네크로멘서');
  const [c] = x.me.grave.splice(i, 1); c.lead = true; const u = lastUnit(x, c.id, { card: c }); if (!u) { x.me.grave.push(c); return; }
  if (m) x.add([u], { ap: lv(x, m), hp: lv(x, m) });
  const j = x.me.grave.findLastIndex(g => cd(x, g).t === 'I'); if (j >= 0 && !u.item) { const [it] = x.me.grave.splice(j, 1); x.equip(u, it.id); } };

// ---------- 지형·인첸트 ----------
// 균열의경계: 효과 글 없음(에카마엘 상태·마법의 대상 지형이라는 분류뿐). 지형 자체는 아무 일도 하지 않음
M.L00173 = { soul: () => false };
M.L00209 = { magicLand: true, soul: x => {
  const pure = !x.me.back.some(L => { const p = x.prod(L); return Object.values(p.a || {}).some(n => n > 0); });
  const u = pure && x.A.find(u => !colorAt(x.d(u).at)); if (u) x.add([u], { ap: 1, hp: 1 });
  if (x.me.back.length >= 5 && x.me.lp >= 1) { x.me.lp -= 1;   // 백필드 지형 5 이상(원작)
    x.land.prodOv = { a: {}, t: 1 }; }
} };
M.E00672 = { on: x => { const u = x.su; if (!u) return; const key = d => [...(d.eq || [])].sort().join(); const k = key(x.d(u)); if (!k) return; for (const c of hu(x, x.me)) if (key(cd(x, c)) === k) c.hup = (c.hup || 0) + 2; } };

export default M;
