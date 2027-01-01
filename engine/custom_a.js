// A조: 카드 생성·교체 마법. 공용 함수는 이 파일 안에 둠(import 없음 — custom.js에 그대로 병합 가능)
const P_ = {};
const S3 = ['ap', 'dp', 'hp'];
const all3 = (v, k = S3) => Object.fromEntries(k.map(s => [s, v]));
const total = (a, f) => a.reduce((n, u) => n + f(u), 0);
const maxBy = (a, f) => a.reduce((m, u) => m === undefined || f(u) > f(m) ? u : m, undefined);   // 같으면 앞쪽
const minBy = (a, f) => a.reduce((m, u) => m === undefined || f(u) < f(m) ? u : m, undefined);
const BASIC = { 암흑: '묘지', 불: '용암폭포', 물: '폭포', 숲: '요정의숲', 금속: '요새', 대지: '모래언덕', 빛: '창공' };

// ---- 카드 데이터 ----
const nid = (x, n, t) => { const r = x.idOf(n, t); if (!r) throw new Error('없는 카드 ' + n); return r; };
const hcards = P => P.hand.filter(Boolean);
const costOf = (x, c) => c.costOv || x.card(c).cost || { a: {}, t: x.card(c).lv || 0 };
const ys = (x, c) => Object.values(costOf(x, c).a || {}).reduce((n, v) => n + v, 0);   // 유소울
const ms = (x, c) => Math.max(0, costOf(x, c).t - ys(x, c));                           // 무소울
const lvOf = (x, c) => c.lvOv ?? x.card(c).lv ?? 0;
const isT = (x, c, t) => x.card(c).t === t;
// 새 카드 객체. lv: 레벨, attr: 그 속성 유소울로 증감(없으면 무소울), ncs: 전부 무소울, cost: 소환소울 직접 지정
function mk(x, id, o = {}) {
  const d = x.S.cards[id], base = d.lv || 0, lv = o.lv ?? base;
  let c;
  if (o.cost) c = { id, k: x.S.uid++, made: true, lvOv: lv, lvPerm: true, costOv: { a: { ...o.cost.a }, t: o.cost.t } };
  else if (o.attr && lv !== base) { const c0 = d.cost || { a: {}, t: base }; c = { id, k: x.S.uid++, made: true, lvOv: lv, lvPerm: true, costOv: { a: { ...c0.a, [o.attr]: Math.max(0, (c0.a[o.attr] || 0) + lv - base) }, t: Math.max(0, c0.t + lv - base) } }; }
  else c = x.cardAt(id, lv, o.ncs);
  return c;
}
// 카드를 다른 카드로 교체(핸드·소각장·지형 위의 객체를 그대로 바꿈). keep = 레벨·소환소울 유지
function turn(x, c, id, keep = false) {
  const lv = lvOf(x, c), cost = costOf(x, c), cost0 = { a: { ...cost.a }, t: cost.t };
  c.id = id; c.made = true;
  for (const k of ['lvOv', 'lvPerm', 'costOv', 'hm', 'gsk', 'tmOv']) delete c[k];
  if (keep) { c.lvOv = lv; c.lvPerm = true; c.costOv = cost0; }
  return c;
}
// 핸드 카드를 소각장으로(파괴·소각·버림)
function toss(x, P, c) { const i = P.hand.indexOf(c); if (i < 0) return false; P.hand[i] = null; P.grave.push(c); return true; }
// 소각장 맨 위(끝)부터 조건에 맞는 카드를 꺼냄(발동 중인 자신 제외)
function takeTop(x, P, f, n = 1) { const out = []; for (let i = P.grave.length - 1; i >= 0 && out.length < n; i--) { const c = P.grave[i]; if (c !== x.src && f(x.card(c), c)) { out.push(c); P.grave.splice(i, 1); } } return out; }
const takeBottom = (x, P, f, n = 1) => { const out = []; for (let i = 0; i < P.grave.length && out.length < n; i++) { const c = P.grave[i]; if (c !== x.src && f(x.card(c), c)) { out.push(c); P.grave.splice(i, 1); i--; } } return out; };
const graveList = (x, P, f) => P.grave.filter(c => c !== x.src && f(x.card(c), c));

// ---- 필드 ----
// name을 n장 만들고 새로 생긴 필드 객체를 돌려줌
function born(x, name, where = 'next', n = 1, stun = false, side = x.me.i, cid) {
  nid(x, name); const F = x.S.players[side].field, old = new Set(F);
  x.make(name, where, n, false, side, cid);   // make의 행동불능 인자는 유닛 생성에 실패(helpers.md) → 만든 뒤 직접 지정
  const out = F.filter(o => o && !old.has(o)); if (stun) for (const o of out) o.acted = true;
  return out;
}
const at = (x, side, slot) => x.S.players[side].field[slot];
// 유닛 교체. keepItem = 장착 아이템 유지
function swapU(x, u, id, keepItem = false) {
  if (!x.live(u)) return null;
  const side = u.owner, slot = u.slot, item = u.item;
  if (keepItem) u.item = null;
  x.morphTo(u, id);
  const n = at(x, side, slot);
  if (keepItem && item && n !== u && n.kind === 'U') n.item = item;
  return n;
}
// 카드 객체(레벨·소환소울·핸드 변화 포함)를 필드에 놓음
function put(x, c, where = 'next', stun = false, side = x.me.i) {
  const d = x.card(c); let [u] = born(x, d.n, where, 1, stun, side, d.t === 'U' ? c.id : undefined); if (!u) return null;
  if (u.kind === 'U' && u.card.id !== c.id) u = swapU(x, u, c.id);
  u.card = c; u.lv = c.lvOv ?? d.lv ?? 0;
  if (u.kind === 'U') {
    if (c.lvOv != null && !c.lvPerm) u.lvBack = d.lv || 0;
    for (const m of c.hm || []) u.mods.push({ s: m.s, ...(m.set != null ? { set: m.set } : { d: m.d }), until: m.perm ? 'perm' : 'turn', src: 'hand' });
    if (c.gsk) u.gsk = { ...c.gsk };
  }
  return u;
}
// 필드 위 객체를 다른 칸·진영으로 옮김
function relocate(x, u, side, slot, stun) {
  if (!x.live(u)) return false;
  const G = x.S.players[side].field; if (G[slot] && G[slot] !== u) return false;
  x.S.players[u.owner].field[u.slot] = null; G[slot] = u; u.slot = slot; u.owner = side; if (stun) u.acted = true;
  return true;
}
const freeSlot = (F, where) => { const i = where === 'last' ? F.findLastIndex(Boolean) + 1 : F.findIndex(o => !o); return i >= 0 && i < F.length && !F[i] ? i : -1; };
const moveTo = (x, u, side, where = 'last', stun = false) => { const i = freeSlot(x.S.players[side].field, where); return i >= 0 && relocate(x, u, side, i, stun); };
const die = (x, u) => { x.kill([u]); return !x.live(u); };
const gone = (x, u) => { x.vanish([u]); return !x.live(u); };
// 영구 부여 기술
function grantPerm(x, u, name) { x.grant([u], name); if (u.gsk?.name === name) u.gsk.left = Infinity; }
const setBase = (u, s) => { Object.assign(u.base, s); u.dmg = 0; };
const setLv = (u, lv) => { u.lv = Math.max(0, lv); delete u.lvBack; };
// 만들고 바로 아이템 장착
function bornEq(x, name, item, where = 'next', n = 1, stun = false, side = x.me.i) {
  const L = born(x, name, where, n, stun, side), it = nid(x, item, 'I');
  for (const u of L) x.equip(u, it);
  return L;
}
// 핸드 카드 레벨 다시 지정(옛 레벨 덮어쓰기)
function relv(x, c, lv) { for (const k of ['lvOv', 'lvPerm', 'costOv']) delete c[k]; Object.assign(c, mk(x, c.id, { lv }), { k: c.k, made: c.made }); }
// 자신(발동한 마법) 관련
const self = x => x.src?.id;
const regenHand = (x, lv, o = {}, P = x.me) => x.addHand(P, mk(x, self(x), { lv, ...o }));
const regenField = (x, lv, where = 'last', stun = true, o = {}) => put(x, mk(x, self(x), { lv, ...o }), where, stun);
const regenFoe = (x, lv) => put(x, mk(x, self(x), { lv }), 'last', true, x.foe.i);
const give = (x, name, P = x.me, o) => x.addHand(P, mk(x, nid(x, name), o));
const inAlly = (x, name) => hcards(x.me).some(c => x.card(c).n === name) || x.me.field.some(u => u && x.card(u.card).n === name);
const lands = (x, P, f) => P.back.filter(L => f(x.card(L), L));
const killLand = (x, P, f, n = 1) => { let k = 0; while (k < n) { const L = P.back.find(l => f(x.card(l), l)); if (!L) break; x.dropLands(P, l => l === L, 1); k++; } return k; };
const setLand = (x, L, name) => { turn(x, L, nid(x, name, 'L')); };
const basicLand = c => c.lp === 1;
// 순속성 조건이 맞으면 제네럴마스터: 핸드 1번 카드가 (이 카드 레벨 + 남은 무소울) 이하 레벨·같은 속성이면 소환
function generalMaster(x, at_) {
  if (!x.pureSoul(at_)) return;
  const c = x.me.hand[0]; if (!c) return;
  const d = x.card(c); if (d.at !== at_ || lvOf(x, c) > x.srcLv() + x.mu(x.me)) return;
  if (d.t === 'M') { const tm = c.tmOv || d.tm, ok = tm === '공방' || (tm === '공격') === x.attacking(); if (!ok) return; }
  else if (d.t !== 'U') return;
  if (put(x, c, 'next')) x.me.hand[0] = null;
}
// 다음 위치(발동한 마법 칸 뒤 첫 빈칸)로 필드 객체를 옮김: 자리만 확인할 임시 마법을 놓았다가 치움
function moveNext(x, u, side = x.me.i, stun = false) {
  const n = x.S.log?.length, [d] = born(x, '파이어볼', 'next', 1, false, side); if (!d) return false;
  x.S.players[side].field[d.slot] = null; if (n != null) x.S.log.length = n;
  return relocate(x, u, side, d.slot, stun);
}
const graveOrField = (x, name) => inAlly(x, name) || x.me.grave.some(c => c !== x.src && x.card(c).n === name);
Object.assign(P_, {
  M00097: x => { const dw = '데드워커', U = d => d.t === 'U';
    for (let i = 0; graveList(x, x.me, U).length >= 2 && i < 10; i++) { const side = i % 2 ? x.me.i : x.foe.i; if (freeSlot(x.S.players[side].field, 'last') < 0) break; takeTop(x, x.me, U, 2); born(x, dw, 'last', 1, false, side); } },
  M00099: x => { const u = x.A.find(u => x.eq(u, '장비') && u.lv >= 3); if (!u) return; x.symbol([u], 'ap=★0'); x.add([u], { hp: -1 }); born(x, '데스핸드', 'next', 2); },
  M00127: x => { const n = Math.floor(x.me.lp / 2); if (n) born(x, '스톤골렘', 'next', n); x.me.lp = -1; },   // 다음 턴 +1 되어 0
  M00138: x => { const u = x.A[0]; if (!u) return;
    if (x.d(u).n === '슬라임') { born(x, '슬라임', 'empty', x.empty(x.me)); return; }
    if (x.d(u).race !== '슬라임' || u.lv > 4) return;
    const n = put(x, { ...u.card, k: x.S.uid++, made: true }, 'empty'); if (n && u.item) x.equip(n, nid(x, '아쿠아봄', 'I')); },
  M00158: x => { let n = 0; for (const u of x.A) if (u.item) { x.breakItem(u); n++; } for (const L of x.me.back) if (n > 0 && x.card(L).lp === 1) { setLand(x, L, '고대의정글'); n--; } },
  M00168: x => { for (const m of [...x.magics(x.me)]) { const lv = m.lv; if (!gone(x, m)) continue; born(x, '지니', 'last', lv <= 2 ? 1 : 2); } },
  M00173: x => { if (!killLand(x, x.me, d => d.n === '넝쿨숲')) return; const n = x.A.length; if (n) bornEq(x, '빈', '야수고삐', 'next', n); },
  M00175: x => { const golem = x.A.length > 0 && x.A.every(u => x.d(u).race === '골렘'); const L = bornEq(x, '스톤골렘', '골렘의심장', 'next', 2); const n = L.length - (golem ? 1 : 0); if (n > 0) killLand(x, x.me, () => true, n); },
  M00204: x => { if (!x.A.length) return; const big = x.srcLv() >= 4; for (const u of x.B) x.hp([u], [4, 3, 2, 3, 4][u.slot] || 0);
    const R = {}; for (const d of [...hcards(x.me).map(c => x.card(c)).filter(d => d.t === 'U'), ...x.me.field.filter(u => u?.kind === 'U').map(u => x.d(u))]) R[d.race] = (R[d.race] || 0) + 1;
    if (big && R['골렘'] && Object.entries(R).every(([k, v]) => k === '골렘' || v <= R['골렘'])) { const c = mk(x, self(x), { lv: 2 }); c.tmOv = '공방'; x.me.deck.unshift(c); } },
  M00222: x => { const t = x.foe.field[2]; if (!(t && gone(x, t))) regenHand(x, x.srcLv() + 1); if (t && x.A.some(u => ['루도비쿠스', '레스베르크'].includes(x.d(u).n))) x.status(x.B, '추락', 2); },
  M00234: x => { const u = x.A[0]; if (!u) return; const n = Math.ceil(x.st(u, 'hp') / 2); if (!gone(x, u)) return; const L = born(x, '자이언트스웜', 'next', n); if (L.length && x.only(d => d.race === '버그')) x.status(L, '중급생명회복', 3); },
  M00285: x => { if (!killLand(x, x.me, d => d.at === '숲')) return; const up = inAlly(x, '포레스트웜'); x.status(born(x, '주니어웜'), up ? '상급생명회복' : '중급생명회복', 2); },
  M00309: x => { const u = x.B[0]; if (!u || x.handEmpty(x.foe) < 1) return; const c = u.card, n = swapU(x, u, nid(x, '퓨리울프', 'U')); if (!n || n === u) return; n.acted = true; c.hm = [...(c.hm || []), { s: 'hp', set: 1, perm: true }]; x.addHand(x.foe, c); },
  M00320: x => { if (!x.A.length || !x.B.length || total(x.A, u => u.lv) !== total(x.B, u => u.lv)) return; x.morph([x.A[0], ...x.B], '그림자인간'); },
  M00321: x => { let k = 0; const olds = []; for (const u of x.A.filter(u => !x.eq(u, '야수'))) { if (graveList(x, x.me, () => true).length < 2) break; takeTop(x, x.me, () => true, 2); const old = u.card, n = swapU(x, u, nid(x, '웨어울프', 'U')); if (n && n !== u) { grantPerm(x, n, '광분공격'); olds.push(old); k++; } } x.me.grave.push(...olds);
    if (x.me.field.some(u => u && ['라오', '라오스크'].includes(x.card(u.card).n))) for (let i = 0; i < k; i++) give(x, '웨어울프'); },
  M00352: x => { let n = x.handEmpty(x.me); for (const c of hcards(x.foe)) if (n > 0 && isT(x, c, 'I')) { const t = costOf(x, c).t; c.costOv = { a: { 숲: t }, t }; x.foe.hand[x.foe.hand.indexOf(c)] = null; x.addHand(x.me, c); n--; } },
  M00369: x => { const u = x.A.find(u => x.d(u).at === '빛'); if (!u || x.handEmpty(x.me) < 1) return; x.toHand([u]);
    for (const P of [x.me, x.foe]) { if (freeSlot(x.me.field, 'last') < 0) break; const [c] = takeTop(x, P, d => d.t === 'U'); if (!c) continue; const n = put(x, c, 'last'); if (n) x.addT([n], { ap: 1, hp: 1 }, 'permanent'); else P.grave.push(c); } },
  M00410: x => { const i = x.me.hand.findIndex(c => c && isT(x, c, 'I')), m = x.magics(x.foe)[0]; if (i < 0 || !m) return; toss(x, x.me, x.me.hand[i]); const c = m.card, t = costOf(x, c).t; c.costOv = { a: { 금속: t }, t }; x.foe.field[m.slot] = null; x.setHand(x.me, i, c); },
  M00436: x => { const id = nid(x, '모래언덕', 'L'); for (const P of [x.me, x.foe]) for (const c of hcards(P)) if (isT(x, c, 'I')) turn(x, c, id); },
  M00437: x => { const n = Math.min(x.me.soul.a.빛 || 0, x.mu(x.me)); if (n) x.morph(x.B.filter(u => u.lv === n), '체인라이트닝'); },
  M00440: x => { if (!killLand(x, x.me, () => true)) return; const U = graveList(x, x.me, d => d.t === 'U'); if (!U.length) return; const c = maxBy([...U].reverse(), c => lvOf(x, c)); x.me.grave.splice(x.me.grave.indexOf(c), 1); if (!put(x, c, 'last')) x.me.grave.push(c); },
  M00443: x => { const u = x.A[0]; if (!u || !gone(x, u)) return; const [c] = takeTop(x, x.me, d => d.t === 'M'); if (c && !put(x, c, 'last', true)) x.me.grave.push(c); },
  M00447: x => { const u = x.A.find(u => x.eq(u, '마법')), h = [...hcards(x.foe)].reverse().find(c => isT(x, c, 'U')); if (!u || !h || !gone(x, u)) return; put(x, { ...h, k: x.S.uid++, made: true }); },
  M00449: x => { if (!x.back(x.me, '버섯숲')) return; let n = 0; for (let i = 0; i < 2; i++) if (x.newLand(x.me, '버섯숲')) n++; if (n && x.onlyField(d => d.race === '머슈룸')) x.morph(x.B.slice(0, n), '머슈룸킹'); },
  M00463: x => { for (const c of hcards(x.foe).filter(c => isT(x, c, 'I')).slice(0, x.empty(x.me)).reverse()) { const [u] = born(x, '스켈톤', 'last'); if (u) x.equip(u, c.id); } },
  M00484: x => { for (const [P, L] of [[x.me, x.A], [x.foe, x.B]]) { const h = hcards(P).find(c => isT(x, c, 'U')); if (!h || !L.length) continue;
      for (const u of L) { const n = swapU(x, u, h.id); if (n && n !== u) { for (const m of h.hm || []) n.mods.push({ s: m.s, ...(m.set != null ? { set: m.set } : { d: m.d }), until: m.perm ? 'perm' : 'turn', src: 'hand' }); if (h.gsk) n.gsk = { ...h.gsk }; n.lv = lvOf(x, h); } } toss(x, P, h); } },
  M00488: x => { const light = d => d.at === '빛', n = Math.min(x.B.length, Math.floor(graveList(x, x.me, light).length / 4)); if (!n) return; takeTop(x, x.me, light, 4 * n);
    for (const c of takeTop(x, x.foe, d => d.t === 'U', n)) if (!put(x, c, 'last')) x.foe.grave.push(c); },
  M00491: x => { const t = x.B.find(u => u.lv >= 5); if (!t || x.empty(x.foe) < 2) return; const slot = t.slot; if (!die(x, t)) return;
    const [h] = born(x, '데스핸드', 'empty', 1, false, x.foe.i); if (h) relocate(x, h, x.foe.i, slot); born(x, '데스풋', 'last', 1, false, x.foe.i); },
  M00502: x => { const n = x.A.length + x.B.length; const k = takeTop(x, x.foe, d => d.t === 'U', n).length; for (let i = 0; i < k; i++) x.foe.grave.push(mk(x, nid(x, '롱소드', 'I'))); },
  M00535: x => { const n = x.empty(x.me) + x.empty(x.foe), k = takeTop(x, x.foe, d => d.t === 'U', n).length; const c = hcards(x.me).find(c => isT(x, c, 'U') && lvOf(x, c) <= k); if (c && k && put(x, c, 'last')) x.me.hand[x.me.hand.indexOf(c)] = null; },
  M00559: x => { const lv0 = x.srcLv(), [c] = takeTop(x, x.me, d => d.t === 'U' && d.lv <= 5); if (c && x.A[0]) { const b = x.base(x.card(c)); x.add([x.A[0]], { ap: b.ap, hp: b.hp }); }
    const n = x.empty(x.me); if (lv0 === 3 && n && x.only(d => d.aff === '네크로멘서')) regenField(x, n); },
  M00574: x => { const out = []; x.A.filter(u => u.lv <= 4).forEach((a, i) => { const b = x.B[i]; if (b && x.kind(a) !== x.kind(b)) out.push(a, b); }); x.morph(out, '지니'); },
  M00576: x => { const L = x.B.slice(0, x.A.length); x.add(L, { hp: -1 }); const id = nid(x, '모래언덕', 'L'); let n = L.length; for (let i = x.foe.grave.length - 1; i >= 0 && n > 0; i--) if (isT(x, x.foe.grave[i], 'U')) { turn(x, x.foe.grave[i], id); n--; } },
  M00577: x => { const a = x.A[0]; if (!a) return; const hp = x.st(a, 'hp'), sera = ['아크엔젤', '발드르'].some(n => inAlly(x, n)); x.phys(x.B.slice(0, x.empty(x.me)), hp); x.morph([a], sera ? '세라핌' : '순수한영혼'); },
  M00587: x => { const c = hcards(x.foe).find(c => isT(x, c, 'M')); if (!c) return; const tm = c.tmOv || x.card(c).tm; turn(x, c, nid(x, '매직얼터', 'M'), true); c.tmOv = tm; },
  M00602: x => { const m = x.magics(x.foe)[0]; if (!m) return; const u = x.B.find(u => u.slot > m.slot); if (u) x.kill([u]);
    const has = hcards(x.me).some(c => isT(x, c, 'M') && x.card(c).n.includes('사신')), h = hcards(x.me).find(c => isT(x, c, 'U'));
    if (has && h) { x.morphTo(m, nid(x, lvOf(x, h) % 2 ? '사신짝수베기' : '사신홀수베기', 'M')); toss(x, x.me, hcards(x.me)[0]); } },
  M00604: x => x.morph(x.B.filter(u => u.lv === x.turn % 10), '어덜트베이비'),
  M00609: x => { for (const L of x.foe.back.slice(5, 10).slice(-2)) setLand(x, L, '파도지대'); },
});
Object.assign(P_, {
  M00629: x => { if (x.attacking()) { const t = x.B.filter(u => u.lv >= 3).at(-1); if (!t) return; const id = t.card.id; for (const u of x.A.filter(u => u.lv <= 2).slice(0, 2)) swapU(x, u, id, true); }
    else if (x.pureSoul('빛')) [5, 5, 3, 3].forEach((n, i) => { if (x.A[i]) x.add([x.A[i]], { ap: n, hp: n }); }); },
  M00632: x => { const c = hcards(x.foe).find(c => isT(x, c, 'U')), a = x.A[0]; if (!c || !a) return; const up = x.handUp(c); turn(x, c, a.card.id, true); x.setHandUp(c, up); },
  M00636: x => { let n = x.me.soul.a.물 || 0; for (const u of x.A.filter(u => x.eq(u, '야수') && u.lv <= 2)) { if (n-- <= 0) break; const nu = swapU(x, u, nid(x, '수룡', 'U')); if (nu) x.equip(nu, nid(x, '수룡지느러미', 'I')); } },
  M00659: x => { let n = x.A.length - x.B.length; for (const c of hcards(x.foe).filter(c => isT(x, c, 'U'))) { if (n-- <= 0) break; if (put(x, c, 'last', false, x.foe.i)) x.foe.hand[x.foe.hand.indexOf(c)] = null; } },
  M00661: x => { const down = c => { const lv = lvOf(x, c); if (lv <= 0) return; const k = costOf(x, c), a = { ...k.a }, key = Object.keys(a).find(n => a[n] > 0); if (key) a[key]--; c.costOv = { a, t: Math.max(0, k.t - 1) }; c.lvOv = lv - 1; c.lvPerm = true; };
    const green = x.pureSoul('숲'); for (const c of hcards(x.me)) if (!isT(x, c, 'L')) down(c);
    const c = hcards(x.me)[1]; if (green && c && !isT(x, c, 'L') && x.card(c).at === '숲') { turn(x, c, self(x)); x.me.nextSoul.a.숲 = (x.me.nextSoul.a.숲 || 0) + 1; x.me.nextSoul.t += 1; } },
  M00699: x => { const c = maxBy(hcards(x.foe).filter(c => !isT(x, c, 'L')), c => lvOf(x, c)); if (c) turn(x, c, nid(x, '매직베터', 'M'), true); },
  M00709: x => { const c = minBy(hcards(x.foe).filter(c => isT(x, c, 'U')), c => lvOf(x, c)); if (c && BASIC[x.card(c).at]) turn(x, c, nid(x, BASIC[x.card(c).at], 'L')); },
  M00713: x => { x.me.hand.forEach((c, i) => { const f = x.foe.hand[i]; if (c && f && isT(x, c, 'U') && isT(x, f, 'U')) turn(x, f, nid(x, '희망의소식', 'M')); }); },
  M00716: x => { const t = x.B.find(u => (u.kills || 0) === x.A.length); if (!t) return; const n = swapU(x, t, nid(x, '다크입실러', 'M')); if (n) n.acted = true; },
  M00746: x => x.morph(x.B.filter(u => (u.kills || 0) > 0 && x.st(u, 'hp') > x.raw(u, 'ap')), '지옥행인'),
  M00747: x => { const lv = x.srcLv(), none = x.foe.soul.t <= 0; x.B.slice(0, lv).forEach((u, i) => x.hp([u], lv - i)); if (none) regenHand(x, lv + 1); },
  M00764: x => { const e = x.B.at(-1), c = [...x.me.grave].reverse().find(c => c !== x.src && isT(x, c, 'U')); if (e && c && e.lv % 2 === x.card(c).lv % 2) swapU(x, e, c.id); },
  M00787: x => { if (x.mu(x.me) === x.mu(x.foe)) { const c = x.src, i = x.me.grave.indexOf(c); if (i >= 0) x.me.grave.splice(i, 1); const t = costOf(x, c).t; c.costOv = { a: {}, t }; x.foe.deck.unshift(c); }
    else if (x.handEmpty(x.me) >= 2) give(x, '속임수공격'); },
  M00791: x => { const b = x.A.at(-1); if (!b) return; const v = Object.fromEntries(S3.map(k => [k, x.raw(b, k)])); x.set(x.A, v); if (x.d(b).n === '티니아') regenHand(x, x.srcLv()); else x.status([b], '행동불능', 1); },
  M00795: x => { const n = x.empty(x.me) + x.empty(x.foe); if (!n) return; const [u] = born(x, '머슈룸맨'); if (u) { setBase(u, { hp: n }); setLv(u, n); u.card.costOv = { a: {}, t: n }; u.card.lvOv = n; u.card.lvPerm = true; } },
  M00814: x => { const m = x.magics(x.foe)[0]; if (!m) return; const d = x.card(m.card); for (const u of x.B.filter(u => x.len(u) === x.nlen(d))) swapU(x, u, m.card.id); },
  M00815: x => { const c = hcards(x.foe).find(c => (isT(x, c, 'U') || isT(x, c, 'M')) && lvOf(x, c) === x.me.soul.t); if (c) put(x, { ...c, k: x.S.uid++, made: true }); },
  M00818: x => { const c = hcards(x.me).find(c => isT(x, c, 'L')); if (c && toss(x, x.me, c)) born(x, '레드엘레멘탈'); },
  M00822: x => { const lv = x.srcLv(); if (x.foe.soul.t <= 0) regenHand(x, lv + 1); else x.kill(x.B.filter(u => u.lv < lv)); },
  M00827: x => { let n = 0; for (const u of x.A.filter(u => u.lv >= 3)) { n += x.coins(u); u.coin = {}; delete u.coinEff; } if (n) born(x, '리빙코인', 'next', n); },
  M00834: x => { const e = x.B.at(-1); if (!e) return; const k = e.kills || 0; if (!die(x, e)) return; if (x.A.some(u => x.d(u).n === '타락천사')) { x.me.nextSoul.t += 1; return; }
    let n = k; for (const L of x.me.back) if (n > 0 && x.card(L).lp === 1) { setLand(x, L, '해골묘지'); n--; } },
  M00843: x => { const c = hcards(x.me).find(c => isT(x, c, 'M')), e = x.B[0]; if (!c || !e) return; x.toBack([e]); const n = swapU(x, e, c.id); if (n) n.acted = true; },
  M00844: x => { x.add(x.A, { ap: x.srcLv() }); const n = x.foe.soul.t; if (n % 2) regenHand(x, n); },
  M00845: x => { const m = x.magics(x.foe)[0]; if (!m) return; const c = minBy(hcards(x.foe).filter(c => isT(x, c, 'U') && lvOf(x, c) > m.lv), c => lvOf(x, c)); if (c) put(x, { ...c, k: x.S.uid++, made: true }); },
  M00850: x => { const lv = x.srcLv(), n = lv - 1; if (n <= 0 || !x.B.length) return; x.hp(x.B.slice(0, n), n); const s = total(x.B.filter(u => x.live(u)), u => x.st(u, 'hp')); if (lv && s % lv === 0) regenField(x, lv + 1, 'next', false); },
  M00851: x => { const c = hcards(x.me).find(c => isT(x, c, 'I')); if (!c) return; const n = lvOf(x, c); toss(x, x.me, c); x.grant(x.A.slice(0, n), '방어이용'); give(x, '고대주문'); },
  M00852: x => { const t = x.B.find(u => x.skill(u) !== '일반공격'); if (t) { const len = x.len(t), lv = t.lv; if (die(x, t)) x.add(x.A.filter(u => x.len(u) === len), { hp: -lv }); } if (x.A.some(u => x.d(u).n === '아크엔젤')) regenHand(x, x.srcLv()); },
  M00869: x => { const n = x.empty(x.me) + x.empty(x.foe), h = hcards(x.foe).find(c => isT(x, c, 'U')); if (h) for (const u of [...x.A, ...x.B].filter(u => u.lv === n)) swapU(x, u, h.id); },
  M00871: x => { const a = x.A.find(u => u.item), h = maxBy(hcards(x.foe).filter(c => isT(x, c, 'U')), c => lvOf(x, c)); if (a && h) swapU(x, a, h.id); },
  M00874: x => { const t = x.B.find(u => u.item); if (!t) return; x.breakItem(t); born(x, '나이트', 'last'); },
  M00893: x => { const n = x.handEmpty(x.foe); if (!n) return; const k = born(x, '아이스실드', 'next', n).length; x.me.nextSoul.a.물 = (x.me.nextSoul.a.물 || 0) - k; x.me.nextSoul.t -= k; },
  M00896: x => { const n = x.selfOut() + x.me.field.filter(Boolean).length + x.foe.field.filter(Boolean).length; x.morph([...x.A, ...x.B].filter(u => u.lv === n), '그린몽구스'); },
  M00898: x => { const u = x.A.find(u => x.eq(u, '장비') || x.eq(u, '마법')); if (u && gone(x, u)) born(x, '폭탄돌격', 'last', 1, false, x.foe.i); },
  M00909: x => { const n = x.me.soul.a.불 || 0; x.me.soul.a.불 = 0; x.me.soul.t = Math.max(0, x.me.soul.t - n); born(x, ['파이어애로우', '파이어볼', '드래곤브레스', '파이어링', '무간지옥', '불소나기'][Math.min(5, n)]); },
  M00929: x => { const n = x.me.soul.t; if (n < 1) return; const U = x.foe.grave.filter(c => isT(x, c, 'U')), c = U[U.length - n]; if (!c || x.card(c).lv > 5) return; x.foe.grave.splice(x.foe.grave.indexOf(c), 1); if (!put(x, c, 'last')) x.foe.grave.push(c); },
  M00936: x => { const lv = x.srcLv(); if (x.B[0]) x.add([x.B[0]], { ap: -lv, hp: -lv }); if (x.mu(x.foe) === 0) regenHand(x, lv + 1); },
  M00948: x => { const t = maxBy(x.B, u => u.lv); if (t) x.morph([t], t.lv >= 7 ? '스켈톤' : '그레이브가드'); generalMaster(x, '암흑'); },
  M00950: x => { if (x.empty(x.foe) >= 2 && x.B[0]) { x.toDeck([x.B[0]]); born(x, '환상용소환'); } generalMaster(x, '물'); },
  M00955: x => { let hit = false; for (const u of x.A) for (const k of S3) if (u.coin[k]?.op === '-') { u.coin = { ...u.coin }; delete u.coin[k]; delete u.coinEff; hit = true; } if (hit) born(x, '다크조커'); },
  M00956: x => { const m = x.magics(x.foe)[0], c = hcards(x.foe).find(c => isT(x, c, 'U')); if (!m || !c) return; const F = x.foe.field, card = m.card, i = x.foe.hand.indexOf(c);
    F[m.slot] = null; x.foe.hand[i] = card; if (!x.putAt(x.foe, 9, c)) { F[m.slot] = m; x.foe.hand[i] = c; } },
  M00966: x => { for (const P of [x.me, x.foe]) { const n = Math.ceil(P.lp / 2), L = P.back.at(-1); if (L) for (let i = 0; i < n; i++) x.newLand(P, x.card(L).n); P.lp = 0; } },
  M00967: x => { const a = x.A[0]; if (!a) return; const n = a.kills || 0; a.kills = 0; if (n) born(x, '솔져', 'next', n); },
  M00973: x => { const u = maxBy(x.B, u => u.lv), c = minBy(hcards(x.foe).filter(c => isT(x, c, 'U')), c => lvOf(x, c)); if (!u || !c) return; const old = u.card, i = x.foe.hand.indexOf(c); const n = swapU(x, u, c.id); if (!n || n === u) return; n.card = c; n.lv = lvOf(x, c); x.foe.hand[i] = old; },
  M00994: x => { const n = x.B.filter(u => x.eq(u, '야수')).length; if (n) born(x, '함정', 'last', n); },
  M01018: x => { const k = P => Object.values(P.soul.a).filter(v => v > 0).length; if (k(x.foe) > k(x.me) && x.B[0]) x.morph([x.B[0]], '스퀘어맨'); },
  M01028: x => { for (const P of [x.me, x.foe]) { const R = {}; for (const L of P.back) for (const [k, v] of Object.entries(x.card(L).prod?.a || {})) if (v > 0) R[k] = (R[k] || 0) + 1;
      const [a = 0, b = 0] = Object.values(R).sort((p, q) => q - p), n = Math.ceil((a - b) / 3); if (n > 0) born(x, '스켈톤', P === x.me ? 'next' : 'empty', n, false, P.i); } },
  M01029: x => { const U = [...x.foe.grave].reverse().filter(c => isT(x, c, 'U') && x.card(c).lv <= 6); const c = maxBy(U, c => x.card(c).lv); if (!c) return; x.foe.grave.splice(x.foe.grave.indexOf(c), 1); const u = put(x, c, 'next'); if (u) x.status([u], '데스', 1); else x.foe.grave.push(c); },
  M01064: x => { const c = hcards(x.foe).find(c => isT(x, c, 'U')); if (!c) return; const u = put(x, { ...c, k: x.S.uid++, made: true }, 'empty'); if (u) { x.toFront(u); x.status([u], '데스', 1); }
    const a = x.card(c).at; c.costOv = { a: { [a]: 1 }, t: 1 }; c.lvOv = 1; c.lvPerm = true; },
  M01074: x => { const lv = x.S.opt.backfield - x.me.back.length + 1; for (const P of [x.me, x.foe]) { const c = hcards(P).find(c => isT(x, c, 'U')); if (!c) continue; const a = x.card(c).at; c.costOv = { a: { [a]: lv }, t: lv }; c.lvOv = lv; c.lvPerm = true; } },
  M01075: x => { const [a] = takeBottom(x, x.me, d => d.t === 'U'), u = x.A[0];
    if (a && !put(x, a, 'last', false, x.foe.i)) x.me.grave.unshift(a); if (u) moveTo(x, u, x.foe.i, 'last');
    const [b] = takeBottom(x, x.foe, d => d.t === 'U'); if (b) { const n = put(x, b, 'empty'); if (n) x.toFront(n); else x.foe.grave.unshift(b); } },
  M01094: x => { x.swapLand(x.me, '대협곡', '기암절벽'); },
});
Object.assign(P_, {
  M01109: x => { const n = Math.floor((x.me.soul.a.숲 || 0) / 4); const k = n ? born(x, '엘프파이터', 'next', n).length : 0; if (k) { x.me.soul.a.숲 -= 4 * k; x.me.soul.t = Math.max(0, x.me.soul.t - 4 * k); } },
  M01131: x => { let n = 0; for (const P of [x.me, x.foe]) n += takeTop(x, P, d => d.t === 'U', 3).length; for (let i = 0; i < Math.floor(n / 3); i++) x.newLand(x.me, '꽃밭'); },
  M01132: x => { if (!killLand(x, x.me, d => d.n === '절벽의요새')) return; const c = hcards(x.me).find(c => isT(x, c, 'U') && lvOf(x, c) <= 5 && (x.card(c).eq || []).includes('장비')); if (!c) return; const u = put(x, c); if (u) { x.me.hand[x.me.hand.indexOf(c)] = null; x.equip(u, nid(x, '전투식량', 'I')); } },
  M01135: x => { const uOrM = P => hcards(P).find(c => isT(x, c, 'U') || isT(x, c, 'M')); const f = uOrM(x.foe), m = uOrM(x.me);
    if (f && put(x, f)) x.foe.hand[x.foe.hand.indexOf(f)] = null;
    if (m && !x.foe.hand.slice(0, 6).every(Boolean)) { const t = costOf(x, m).t; m.costOv = { a: {}, t }; x.me.hand[x.me.hand.indexOf(m)] = null; x.addHand(x.foe, m); } },
  M01152: x => { const n = x.back(x.me, '꽃밭'); if (!n) return; x.add(x.B, { ap: -n, hp: -1 }); x.swapLand(x.me, '꽃밭', '요정의숲'); },
  M01167: x => { const e = x.B.find(u => u.lv <= 2); if (!e) return; const n = swapU(x, e, nid(x, '파이어볼', 'M')); if (!n || n === e) return; const a = x.A.find(u => !u.item && (x.eq(u, '장비') || x.eq(u, '마법'))); if (a) x.equip(a, nid(x, '피닉스마스크', 'I')); },
  M01171: x => { if (!x.B.some(u => x.eq(u, '야수'))) return; const a = x.A.find(u => x.eq(u, '야수') && u.lv <= 2); if (a) x.morph([a], '머슬램'); },
  M01178: x => { if (killLand(x, x.me, d => d.n === '모래언덕', 99)) born(x, '데스샌드', 'last'); },
  M01184: x => { const lv = x.srcLv(); let n = 0; for (const u of [...x.A, ...x.B].filter(u => u.lv <= lv)) if (gone(x, u)) n++; const c = x.me.hand[0]; if (lv < 8 && n && c && !isT(x, c, 'L')) x.me.hand[0] = (x.me.grave.push(c), mk(x, self(x), { lv: lv + n })); },
  M01191: x => { const i = x.foe.i; if (x.foe.field.every(Boolean)) { const o = x.foe.field[0]; if (!gone(x, o)) return; } const [m] = born(x, '전염병', 'empty', 1, false, i); if (m) x.toFront(m); },
  M01197: x => { const n = x.back(x.me, '용궁'); if (n) x.morph(x.A.filter(u => x.eq(u, '야수')).slice(0, n), '용왕'); },
  M01198: x => { const n = x.back(x.me, '폭포'); if (!n) return; x.add(x.B, { ap: -n, dp: -n }); x.symbol(x.B, 'dp=▼' ); x.symbol(x.B, 'hp=▼'); x.swapLand(x.me, '폭포', '설원지대', n); },
  M01200: x => { const n = Math.floor(lands(x, x.me, d => d.at === '숲').length / 3); if (!n) return; const k = bornEq(x, '숲도깨비', '도깨비방망이', 'next', n).length; x.me.nextSoul.t -= k; },
  M01201: x => { const a = x.A[0]; if (!a) return; const U = hcards(x.foe).filter(c => isT(x, c, 'U')), c = (x.foe.soul.t > 0 ? minBy : maxBy)(U, c => lvOf(x, c)); if (c) swapU(x, a, c.id); },
  M01204: x => { const n = x.me.soul.a.금속 || 0; if (n) x.morph(x.A.filter(u => x.d(u).at === '금속' && x.eq(u, '장비')).slice(0, n), '싸울아비'); },
  M01208: x => { const H = hcards(x.foe).filter(c => isT(x, c, 'U')).slice(0, x.A.length), G = graveList(x, x.foe, d => d.t === 'U'); H.forEach((c, i) => { if (G[i]) turn(x, c, G[i].id); }); },
  M01210: x => { const c = hcards(x.me).find(c => isT(x, c, 'U')); if (!c) return; const n = lvOf(x, c); toss(x, x.me, c); if (n) born(x, '신선', 'last', n); },
  M01211: x => { if (x.selfOut() + x.me.field.filter(Boolean).length + x.foe.field.filter(Boolean).length !== 7 || x.me.back.length !== 7) return; const id = nid(x, '홀리레인', 'M');
    for (const u of x.foe.field.filter(Boolean)) { if (u.kind === 'U') swapU(x, u, id); else { x.foe.grave.push(u.card); u.card = mk(x, id); u.lv = x.S.cards[id].lv; } } },
  M01212: x => { const c = hcards(x.me).find(c => isT(x, c, 'U')); if (!c) return; const u = put(x, c); if (u) { x.me.hand[x.me.hand.indexOf(c)] = null; x.status([u], '데스', 4); } },
  M01218: x => { for (const L of [x.A, x.B]) if (L[0] && L[1]) swapU(x, L[0], L[1].card.id); },
  M01221: x => { const n = x.me.soul.a.숲 || 0; x.me.soul.a.숲 = 0; x.me.soul.t = Math.max(0, x.me.soul.t - n); born(x, ['올가미함정', '거미줄함정', '통나무함정', '가시덤불', '거대함정'][Math.min(4, n)]); },
  M01227: x => { const L = [...x.A, ...x.B].map(u => x.len(u)); if (L.length) { const d = Math.max(...L) - Math.min(...L); if (d) x.add(x.B, { hp: -d }); } if (hcards(x.me).length <= hcards(x.foe).length) give(x, '이'); },
  M01232: x => { if (x.A[0]) x.morph([x.A[0]], '라이트닝볼트'); },
  M01234: x => { const lv = x.srcLv(); if (lv >= x.turn % 10) x.hp(x.B.slice(0, lv), lv); else regenHand(x, lv + 1); },
  M01239: x => { if (x.handEmpty(x.me) < 1) return; const [c] = takeTop(x, x.me, d => d.t === 'M'); if (!c) return; const lv = lvOf(x, c) + 1, k = costOf(x, c); c.costOv = { a: { ...k.a }, t: k.t + 1 }; c.lvOv = lv; c.lvPerm = true; x.addHand(x.me, c); if (lv <= x.handEmpty(x.me)) regenHand(x, x.srcLv()); },
  M01252: x => { let n = 0; for (const u of x.A.filter(u => x.d(u).at === '빛' && (u.kills || 0) > 0)) { const k = u.kills, nu = swapU(x, u, nid(x, '순수한영혼', 'U')); if (nu && nu !== u) { nu.kills = 0; n += k; } } if (n) x.kill(x.B.filter(u => u.lv <= n)); },
  M01260: x => { const id = nid(x, '파이어볼', 'M'); for (const c of hcards(x.me)) if (isT(x, c, 'L')) turn(x, c, id); },
  M01261: x => { const lv = x.srcLv(), B = x.B; x.add(B.filter((u, i) => i % 2 === 0), { dp: -3 }); x.add(B.filter((u, i) => i % 2 === 1), { hp: -3 }); if (lv > 1 && x.A.some(u => x.d(u).n === '엘류이드')) regenHand(x, lv - 1); },
  M01263: x => { const c = hcards(x.me).find(c => isT(x, c, 'U') && x.card(c).race === '펭귄'); if (!c) return; const u = put(x, c); if (u) { x.me.hand[x.me.hand.indexOf(c)] = null; x.equip(u, nid(x, '펭귄메달', 'I')); } },
  M01264: x => { let n = 0; for (const c of hcards(x.me)) if (isT(x, c, 'L') && x.card(c).at === '숲' && toss(x, x.me, c)) n++; if (n) born(x, '트리언트', 'next', n); },
  M01268: x => { const c = hcards(x.me).find(c => isT(x, c, 'I')); if (!c) return; for (const u of [...x.A, ...x.B].filter(u => u.item)) x.equip(u, c.id); },
  M01286: x => { const M = hcards(x.me).filter(c => isT(x, c, 'M') && x.card(c).at === '불').slice(0, 2); if (M.length < 2) return; const lv = Math.min(...M.map(c => lvOf(x, c)));
    for (const c of M) if (lvOf(x, c) !== lv) relv(x, c, lv); if (x.mu(x.me) === 0) regenField(x, x.srcLv()); },
  M01303: x => { const ids = Object.keys(x.S.cards).filter(k => { const d = x.S.cards[k]; return d.t === 'U' && k <= 'U03114' && d.race === '드래곤' && !d.rk && (d.eq || []).includes('야수'); });
    if (!ids.length) return; const id = ids[Math.floor(x.S.rng.next() * ids.length)]; const u = born(x, x.S.cards[id].n)[0]; if (u && u.card.id !== id) swapU(x, u, id); },
  M01306: x => { const L = lands(x, x.me, d => d.n.includes('죽음')), n = L.length; if (!n) return; x.pool([...x.B].reverse(), n, ['dp', 'hp']); for (const l of L.slice(0, Math.floor(n / 2))) setLand(x, l, '묘지'); },
  M01314: x => { const n = Math.ceil(x.A.filter(u => x.d(u).at === '숲').length / 2); for (const L of x.foe.back.slice(0, n)) setLand(x, L, '요정의숲'); },
  M01319: x => { const m = x.magics(x.foe)[0]; if (m) { x.kill([m]); x.coin(x.A, 1); } else { const c = hcards(x.me).find(c => !isT(x, c, 'L')); if (c) turn(x, c, nid(x, '모래언덕', 'L')); } },
  M01321: x => { const a = maxBy(x.A, u => u.lv); if (a && die(x, a)) x.newLand(x.me, '바위지대'); },
  M01324: x => { const a = maxBy(x.A, u => u.lv); if (!a || !die(x, a)) return; const n = x.empty(x.me); if (n) born(x, '위스프', 'next', n); },
  M01335: x => { let n = 0; for (let i = 0; i < x.B.length; i++) if (x.newLand(x.foe, '넝쿨숲')) n++; if (n) x.kill(x.B.slice(0, n)); },
  M01338: x => { const B = x.A.filter(u => x.eq(u, '야수')), it = nid(x, '강철심장', 'I'); if (!B.length) return;
    if (x.A.some(u => x.d(u).n === '실버드래곤')) { for (const u of B) x.equip(u, it); regenHand(x, x.srcLv()); } else for (const u of new Set([minBy(B, u => u.lv), maxBy(B, u => u.lv)])) x.equip(u, it); },
  M01348: x => { const m = x.magics(x.foe)[0], n = x.empty(x.me); if (m && m.lv === 2 && n) born(x, '좀비', 'next', n); },
  M01349: x => { const n = x.A.filter(u => x.d(u).aff === '위치').length; for (const u of x.B.slice(0, n)) { if (x.eq(u, '마법')) x.morph([u], '마녀'); else if (x.eq(u, '야수')) x.morph([u], '위치플라이'); } },
  M01372: x => { const lv = x.srcLv(); x.hp(x.B, lv); x.me.nextSoul.t -= lv; const n = x.empty(x.me); if (lv === 1 && n) regenField(x, n); },
  M01387: x => { const c = hcards(x.foe).find(c => isT(x, c, 'U')); if (!c) return;
    if (!(x.card(c).eq || []).includes('야수')) { if (x.handEmpty(x.me) < 1) return; const n = ys(x, c), t = costOf(x, c).t; c.costOv = { a: { 빛: n }, t }; x.foe.hand[x.foe.hand.indexOf(c)] = null; x.addHand(x.me, c); }
    else { const t = costOf(x, x.src).t; x.addHand(x.foe, mk(x, self(x), { cost: { a: {}, t }, lv: x.srcLv() })); } },
  M01394: x => { const e = x.B[0], lv = x.srcLv(); if (!e) return; const hp = x.st(e, 'hp'); x.hp([e], lv + 1); if (lv + 1 >= hp) regenHand(x, lv + 1); },
  M01396: x => { const a = x.A[0], b = x.B[0]; if (a && b && a.lv + b.lv === 10) x.morph([a, b], '산불'); else { const c = hcards(x.me).find(c => isT(x, c, 'L')); if (c) toss(x, x.me, c); } },
  M01403: x => { for (const [P, Q] of [[x.me, x.foe], [x.foe, x.me]]) { const I = graveList(x, Q, d => d.t === 'I').reverse(); hcards(P).filter(c => isT(x, c, 'U')).forEach((c, i) => { if (!I[i]) return; turn(x, c, I[i].id); const d = x.card(c), t = d.cost?.t ?? d.lv; c.costOv = { a: {}, t }; c.lvOv = d.lv; c.lvPerm = true; }); } },
  M01410: x => { const c = hcards(x.me).find(c => isT(x, c, 'U')); if (!c) return; const n = x.nlen(x.card(c)); if ([x.A[0], x.B[0]].some(u => u && x.len(u) === n) && put(x, c, 'next', true)) x.me.hand[x.me.hand.indexOf(c)] = null; },
  M01432: x => { const a = x.A[0]; if (!a) return; const c = hcards(x.foe).find(c => isT(x, c, 'M') && lvOf(x, c) <= a.lv); if (c) swapU(x, a, c.id); },
  M01439: x => { const n = x.foe.back.length - x.me.back.length; if (n <= 0) return; const L = takeBottom(x, x.me, d => d.t === 'L' && d.at === '물', Math.min(n, x.S.opt.backfield - x.me.back.length)); for (const c of L) x.me.back.push(c); },
  M01441: x => { const n = x.A.filter(u => x.d(u).aff === '아스크긴' || (x.d(u).at === '물' && x.eq(u, '장비'))).length; if (!n) return; const all = x.onlyField(d => d.aff === '아스크긴'); bornEq(x, '리자드맨', all ? '지배자의창' : '얼음창', 'next', n); },
  M01499: x => { const c = hcards(x.me).find(c => isT(x, c, 'I')); if (!c) return; const k = costOf(x, x.src), lv = x.srcLv(); c.costOv = { a: { ...k.a }, t: k.t }; c.lvOv = lv; c.lvPerm = true; regenHand(x, lv + 1); },
  M01516: x => { if (!x.pureSoul('대지')) return; const master = x.A.some(u => x.d(u).n === '어스마스터');
    if (x.A.length) { const n = Math.min(20, (x.A[0].kills || 0) * 5) + (master ? 5 : 0); if (n) x.pool(x.B, n, ['dp', 'hp']); return; }
    const c = hcards(x.me).find(c => isT(x, c, 'U') && x.card(c).at === '대지'); if (!c) return; const lv = Math.ceil(lvOf(x, c) / 2), u = put(x, c); if (!u) return; x.me.hand[x.me.hand.indexOf(c)] = null;
    x.addT([u], { ap: 5, hp: 5 }, 'permanent'); setLv(u, lv); if (x.d(u).n === '어스마스터') x.equip(u, nid(x, '클레이모어', 'I')); regenField(x, x.srcLv()); },
  M01517: x => { if (!x.pureSoul('숲')) return; const c = hcards(x.me).find(c => isT(x, c, 'U')); if (!c) return; const n = costOf(x, c).a.숲 || 0; if (!n) return;
    const strong = inAlly(x, '포레스마스터'), L = born(x, '들풀의세력', 'next', n); x.grantOwn(L, '솔생성', true, Infinity);
    if (strong) for (const u of L) { setBase(u, { ap: 5, dp: 0, hp: 7 }); if (u.coin.ap) u.coin = { ...u.coin, ap: { ...u.coin.ap, n: 3 } }; }
    if (L.length >= 3) { const l = x.me.back.find(l => x.card(l).at === '숲'); if (l) setLand(x, l, '푸른초원'); } },
  M01518: x => { if (!x.pureSoul('암흑')) return; let n = 0; const lo = x.A.filter(u => u.lv === 1), hi = x.A.filter(u => u.lv === 2), dark = inAlly(x, '다크마스터');
    for (const u of lo) if (swapU(x, u, nid(x, '콰지트', 'U')) !== u) n++; for (const u of hi) if (swapU(x, u, nid(x, '카오스마스터', 'U')) !== u) n++;
    if (n) x.morph(x.B.slice(0, n), '하프데드바디'); else x.status(x.B.slice(0, 2), '행동불능', 1); if (dark) x.newLand(x.me, '망자의휴식처'); },
  M01519: x => { if (!x.pureSoul('물')) return; const n = x.back(x.me, '파도지대'); if (!n) return; const strong = inAlly(x, '워터마스터'), L = born(x, '신비의바다', 'next', n);
    // 강화형은 다른 카드가 아니라 같은 카드에 4레벨(물3 무1)·AP 7·HP 6을 덮어쓴 것(원작). 코인·기호·기술은 그대로
    const k = L.length; if (strong) for (const u of L) { setBase(u, { ap: 7, dp: 0, hp: 6 }); u.lv = 4; u.soulOv = { a: { 물: 3 }, t: 4 }; u.card.lvOv = 4; u.card.lvPerm = true; u.card.costOv = { a: { 물: 3 }, t: 4 }; }
    if (k >= 3 && x.me.back[0]) setLand(x, x.me.back[0], '심해'); },
  M01527: x => { const P = x.A.filter(u => x.d(u).race === '펭귄'), b = P.find(u => x.d(u).n !== (P[0] && x.d(P[0]).n)); if (!b) return; if (![P[0], b].map(u => die(x, u)).every(Boolean)) return;
    const [u] = born(x, '펭귄전함대', 'empty'); if (u) { x.toFront(u); u.kills = 2; } },
  M01532: x => { const n = hcards(x.me).filter(c => isT(x, c, 'I')), k = n.length; if (!k) return; for (const u of x.B.slice(-k)) { const nu = swapU(x, u, nid(x, '스퀘어맨', 'U')); if (nu && nu !== u) x.equip(nu, n[0].id); } },
  M01547: x => { if (x.B.length <= x.A.filter(u => x.d(u).race === '에카마엘').length && x.B.length) x.morph(x.B, '에르티마엘'); else if (!x.me.hand[0]) x.setHand(x.me, 0, mk(x, self(x), { lv: Math.max(1, x.srcLv() - 1) })); },
  M01549: x => { const t = Math.floor(x.turn / 10) % 10, n = x.turn % 10; if (t && n) x.phys(x.B.slice(0, t), n); const c = x.me.hand[0]; if (c && isT(x, c, 'M')) turn(x, c, self(x)); },
  M01550: x => { const lv = x.srcLv(), m = x.B.find(u => u.lv === lv && x.eq(u, '마법')); if (m && gone(x, m)) born(x, '리치', 'last', 1, true); else regenHand(x, Math.max(1, lv - 1)); },
  M01551: x => { const n = x.me.soul.a.암흑 || 0; if (n) born(x, n % 2 ? '사신짝수베기' : '사신홀수베기'); },
  M01553: x => { const lv = x.srcLv(); x.add(x.B.slice(0, lv), { hp: -2 }); if (lv === 1 && !x.me.hand[0] && x.mu(x.me)) x.setHand(x.me, 0, mk(x, self(x), { lv: Math.min(10, x.mu(x.me)) })); },
});
Object.assign(P_, {
  M01566: x => { const lv = x.srcLv(), t = x.B.find(u => u.lv === lv); if (t) { const n = swapU(x, t, self(x)); if (n && n !== t) { n.lv = lv; n.card = mk(x, self(x), { lv }); n.acted = true; return; } } regenHand(x, lv + 1); },
  M01571: x => { if (!x.A[0]) return; const T = [[x.me, x.A[0]], [x.foe, x.B[0]]].filter(([, u]) => u);
    if (T.some(([P, u]) => P.back.length >= x.S.opt.backfield || !BASIC[x.d(u).at])) return;
    for (const [P, u] of T) { const c = u.card, name = BASIC[x.d(u).at]; if (u.item) P.grave.push(u.item); P.field[u.slot] = null; turn(x, c, nid(x, name, 'L')); P.back.push(c); } },
  M01572: x => { const it = nid(x, '성탄절선물', 'I'), n = x.B.filter(u => (u.kills || 0) > 0).length; for (const u of x.B.filter(u => !(u.kills || 0))) x.equip(u, it); if (n) born(x, '마법눈덩이', 'next', n); },
  M01573: x => { const B = x.B; x.pool(B, 4, ['dp', 'hp']); const n = B.filter(u => !x.live(u)).length; if (n) born(x, '스컬스웜', 'next', n); },
  M01602: x => { const t = maxBy(x.B, u => u.lv), m = x.magics(x.foe)[0]; if (t && m) swapU(x, t, m.card.id); },
  M01607: x => { const L = x.B.slice(0, x.A.length); if (!L.length) return; x.status(L, '고갈', 2); let n = L.length; const id = nid(x, '모조단검', 'I'); for (const c of hcards(x.foe)) if (n > 0 && isT(x, c, 'L')) { turn(x, c, id); n--; } },
  M01623: x => { const n = hcards(x.me).filter(c => x.card(c).at === '물').length, m = x.magics(x.foe).find(u => u.lv <= n); if (!m) return; const lv = m.lv, id = m.card.id; x.kill([m]); if (x.live(m)) return;
    for (const c of hcards(x.me).slice(0, lv)) { turn(x, c, id); c.costOv = { a: { 물: lv }, t: lv }; c.lvOv = lv; c.lvPerm = true; } },
  M01624: x => { const h = hcards(x.me)[0]; if (!h) return; const lv = lvOf(x, h), i = x.me.deck.findIndex(c => isT(x, c, 'M') && lvOf(x, c) === lv); if (i >= 0) x.me.deck.unshift(...x.me.deck.splice(i, 1)); if (x.mu(x.me) > 0) regenHand(x, x.srcLv()); },
  M01629: x => { const e = x.B.at(-1), h = hcards(x.me).find(c => isT(x, c, 'U')); if (!e || !h || (x.me.soul.a.금속 || 0) !== ys(x, e.card)) return; const old = e.card, i = x.me.hand.indexOf(h);
    const n = swapU(x, e, h.id); if (!n || n === e) return; n.card = h; n.lv = lvOf(x, h); const t = costOf(x, old).t; old.costOv = { a: {}, t }; x.me.hand[i] = old; },
  M01657: x => { const f = hcards(x.foe)[0]; if (!f) return; const t = x.card(f).t, c = hcards(x.me).find(c => isT(x, c, t)); if (!c) return; const free = () => { x.me.hand[x.me.hand.indexOf(c)] = null; };
    if (t === 'U' || t === 'M') { if (put(x, c)) free(); } else if (t === 'I') { if (x.A[0]) { free(); x.equip(x.A[0], c.id); x.A[0].item = c; } }
    else if (t === 'L' && x.me.back.length < x.S.opt.backfield) { free(); x.me.back.push(c); } },
  M01666: x => { const n = x.A.filter(u => x.d(u).race === '뱀파이어').length; if (n) x.add(x.B, { ap: -n, hp: -n }); const c = hcards(x.me).find(c => isT(x, c, 'U')); if (c && x.card(c).race === '뱀파이어') turn(x, c, nid(x, '뱀피릭피어', 'M')); },
  M01671: x => { const c = hcards(x.me).find(c => isT(x, c, 'U') && x.card(c).race === '골렘'), m = x.magics(x.foe)[0];
    if (c && m) { turn(x, c, nid(x, '골렘의심장', 'I')); x.morphTo(m, nid(x, '낙석', 'M')); } else { const a = x.A.find(u => x.d(u).race === '골렘'); if (a) x.equip(a, nid(x, '골렘의심장', 'I')); } },
  M01673: x => { const lv = x.srcLv(), n = [hcards(x.me).length, hcards(x.foe).length, x.handEmpty(x.me), x.handEmpty(x.foe)].filter(v => v === 4).length;
    if (n) regenHand(x, lv + n, { attr: x.card(x.src).at }); else if (lv) x.pool(x.B, lv * 3, ['dp', 'hp']); },
  M01675: x => { const lv = x.srcLv(); if (lv >= 4) for (const c of x.foe.hand.slice(0, 2)) if (c && lvOf(x, c) < lv) toss(x, x.foe, c);
    const c = hcards(x.foe).find(c => isT(x, c, 'I')); if (c) toss(x, x.foe, c); else regenHand(x, lv + ys(x, x.src), { attr: x.card(x.src).at }); },
  M01686: x => { const [a, b] = x.A.filter(u => x.d(u).race === '크리처'); if (!a || !b || a.lv === b.lv) return; const [lo, hi] = a.lv < b.lv ? [a, b] : [b, a], cost = costOf(x, lo.card), lv = lo.lv;
    const n = swapU(x, lo, hi.card.id); if (n && n !== lo) { n.lv = lv; n.card.costOv = { a: { ...cost.a }, t: cost.t }; n.card.lvOv = lv; n.card.lvPerm = true; } },
  M01690: x => { if (x.me.back.length > x.foe.back.length) return; const L = x.me.back.find(l => x.card(l).at === '대지'); if (!L) return; const name = x.card(L).n; x.dropLands(x.me, l => l === L, 1);
    for (const l of lands(x, x.foe, d => d.at !== '대지').slice(0, 2)) setLand(x, l, name); },
  M01691: x => { const h = hcards(x.me)[0], f = x.foe.field.find(Boolean); if (!h || !f || lvOf(x, h) !== f.lv || x.handEmpty(x.foe) < 1) return; const card = f.card, id = card.id;
    x.foe.field[f.slot] = null; if (f.item) x.foe.grave.push(f.item); x.addHand(x.foe, card); put(x, { ...card, id, k: x.S.uid++, made: true }, 'last', true); },
  M01694: x => { const c = hcards(x.foe)[0]; if (c) turn(x, c, nid(x, '보물지도', 'I')); const a = x.handEmpty(x.me), b = x.handEmpty(x.foe); if (a <= b) regenHand(x, x.srcLv()); if (b <= a) regenHand(x, x.srcLv(), {}, x.foe); },
  M01696: x => { for (let i = x.A.filter(u => x.d(u).race === '스켈톤').length; i > 0; i--) give(x, '스켈톤'); },
  M01708: x => { const id = nid(x, '리빙소드', 'U'); for (const c of hcards(x.me)) if (isT(x, c, 'I')) { const n = x.nlen(x.card(c)), k = c.costOv || x.card(c).cost || { a: {}, t: 0 }; turn(x, c, id, true); x.setHandUp(c, Math.max(0, k.t - Object.values(k.a || {}).reduce((p, q) => p + q, 0))); delete c.hm; c.hset = { ap: n, hp: n }; } },
  M01716: x => { const U = d => d.t === 'U', total_ = graveList(x, x.me, U).length; if (total_ < 5) return; const n = Math.floor(total_ / 2), [u] = born(x, '스피리츄얼'); if (!u) return; setBase(u, { ap: n, hp: n }); takeTop(x, x.me, U, 5); },
  M01718: x => { const c = hcards(x.me).find(c => isT(x, c, 'U') && x.card(c).aff === '위치'); if (!c) return; const u = put(x, c, 'last', false, x.foe.i); if (!u) return; x.me.hand[x.me.hand.indexOf(c)] = null;
    const k = x.kind(u); for (const t of x.foe.field.filter(t => t && t !== u && t.kind === 'U' && x.kind(t) !== k)) swapU(x, t, u.card.id); },
  M01736: x => { const lv = x.srcLv(), t = x.B.find(u => ys(x, u.card) === lv); if (t) { put(x, { ...t.card, k: x.S.uid++, made: true }); return; } const c = x.me.hand[0]; if (c) { toss(x, x.me, c); x.setHand(x.me, 0, mk(x, self(x), { lv: lv + 1 })); } },
  M01737: x => { const a = maxBy(x.A.filter(u => (u.kills || 0) > 0), u => u.kills); if (!a) return; const b = minBy(x.B, u => u.kills || 0); die(x, a); if (b) die(x, b);
    const c = hcards(x.me).find(c => isT(x, c, 'U')); if (c && put(x, c, 'next', true)) x.me.hand[x.me.hand.indexOf(c)] = null; },
  M01738: x => { if (x.B.length < 1) return; const n = x.B.slice(0, 2).reduce((s, u) => s + u.lv, 0); if (n <= 5) { if (x.A[0]) x.equip(x.A[0], nid(x, '마왕의홀', 'I')); } else born(x, '임페이럴'); },
  M01740: x => { const grave = [[x.me, graveList(x, x.me, d => d.t === 'L').length, graveList(x, x.me, d => d.t === 'E').length], [x.foe, graveList(x, x.foe, d => d.t === 'L').length, graveList(x, x.foe, d => d.t === 'E').length]];
    for (const [P, l, e] of grave) { const n = x.empty(P); if (n && e) for (const u of born(x, '불꽃의안개', 'empty', n, false, P.i)) setBase(u, { ap: l, hp: e }); }
    takeTop(x, x.me, d => d.t === 'L', Math.ceil(grave[0][1] / 2)); },
  M01742: x => { const lv = x.srcLv(), n = ys(x, x.src), c = hcards(x.foe).find(c => !isT(x, c, 'L')); if (!c || !n || lvOf(x, c) >= 10) return; const add = Math.min(10 - lvOf(x, c), n), k = costOf(x, c), at_ = x.card(c).at;
    c.lvOv = lvOf(x, c) + add; c.lvPerm = true; c.costOv = { a: { ...k.a, [at_]: (k.a[at_] || 0) + add }, t: k.t + add }; if (isT(x, c, 'U') && lv > 1) regenHand(x, lv - 1); },
  M01743: x => { if ((x.me.soul.a.물 || 0) <= x.mu(x.foe)) return; const f = x.foe.field.find(Boolean); if (!f) return; const add = ms(x, f.card); x.kill([f]); if (x.foe.field[f.slot] !== f && !x.me.hand[0]) x.setHand(x.me, 0, mk(x, self(x), { lv: x.srcLv() + add, attr: '물' })); },
  M01751: x => { const n = x.me.ench.reduce((s, st) => s + st.length, 0); if (n) born(x, '메탈워치캣', 'next', n); },
  M01755: x => { const a = x.A.find(u => u.lv <= 5), c = hcards(x.me).find(c => isT(x, c, 'U') && lvOf(x, c) <= 5); if (!a || !c) return; const b = x.base(x.card(c)), ap = x.st(a, 'ap') + b.ap, hp = x.st(a, 'hp') + b.hp, l1 = a.lv, l2 = lvOf(x, c);
    if (!die(x, a)) return; toss(x, x.me, c); const [u] = born(x, '극과극의영혼'); if (!u) return; setBase(u, { ap, hp }); u.lv = l1 + l2; u.card.lvOv = u.lv; u.card.lvPerm = true; u.card.costOv = { a: { 빛: l1 }, t: l1 + l2 }; },
  M01756: x => { const a = x.A[0], lv = x.srcLv(); if (a && !(a.kills || 0)) { if (!die(x, a)) return; if (lv < 10) { const n = put(x, mk(x, self(x), { lv: lv + 1 }), 'empty', false, x.foe.i); if (n) x.toFront(n); } } else { x.foe.nextSoul.a.빛 = (x.foe.nextSoul.a.빛 || 0) + lv; x.foe.nextSoul.t += lv; } },
  M01757: x => { const id = nid(x, '저스티스마크', 'E'), d = x.S.cards[id]; for (const P of [x.me, x.foe]) for (const st of P.ench) { const e = st.at(-1); if (!e) continue; e.card = { id, k: x.S.uid++, made: true }; e.keep = +d.keep || 1; e.up = d.up || 0; } },
  M01758: x => { const gems = ['토파즈', '사파이어', '에메랄드', '루비', '다이아몬드', '탄자나이트'], got = [];
    for (const c of hcards(x.me)) if (isT(x, c, 'I')) { const g = nid(x, gems[Math.min(6, Math.max(1, lvOf(x, c))) - 1], 'I'); turn(x, c, g); got.push(g); }
    hcards(x.foe).filter(c => isT(x, c, 'U') || isT(x, c, 'M')).slice(0, got.length).forEach(c => turn(x, c, nid(x, gems[Math.min(6, Math.max(1, lvOf(x, c))) - 1], 'I')));   // 적 카드는 자기 레벨에 맞는 보석(원작)
        },
  M01772: x => { const c = hcards(x.me).find(c => isT(x, c, 'I')); if (!c) return; const name = { 암흑: '소울드레인', 불: '저주의문신', 물: '워터번', 숲: '비틀그루핑', 금속: '아이언월', 대지: '어스스니즈', 빛: '체인라이트닝' }[x.card(c).at]; toss(x, x.me, c); const n = x.empty(x.me); if (name && n) born(x, name, 'next', n); },
  M01781: x => { const id = nid(x, '조언자의결계', 'M'); for (const u of [...x.A]) swapU(x, u, id); const M = x.magics(x.me), n = M.filter(m => x.card(m.card).n === '조언자의결계').length; if (n) x.dmg(M.length > n ? x.B.slice(0, 2) : x.B, n, ['dp', 'hp']); },
  M01783: x => { const c = hcards(x.me).find(c => isT(x, c, 'E')); if (!c || !x.addHand(x.me, { ...c, k: x.S.uid++, made: true })) return; const n = (Math.floor(x.turn / 10) % 10) * 2; x.me.nextSoul.t += n; },
  M01791: x => { const n = x.back(x.me, '넝쿨숲'); if (!n) return; const it = nid(x, '독장미채찍', 'I'); for (const u of x.A.filter(u => x.eq(u, '장비') || x.eq(u, '마법')).slice(0, n)) x.equip(u, it); x.swapLand(x.me, '넝쿨숲', '동물의휴식처'); },
  M01797: x => { const a = x.A[0]; if (!a) return; const lv = a.lv, race = x.d(a).race; if (race === '없음' || !die(x, a)) return; const [c] = takeTop(x, x.me, d => d.t === 'U' && d.race === race && d.lv > lv); if (c && !put(x, c)) x.me.grave.push(c); },
  M01805: x => { const a = x.A.find(u => x.d(u).race === '에카마엘'); if (!a) return; const t = maxBy(x.B.filter(u => u.lv % 2 === a.lv % 2), u => u.lv); if (t) swapU(x, t, a.card.id); },
  M01809: x => { for (const u of x.B.filter(u => x.skill(u) !== '일반공격')) { u.sealed = 'perm'; if (u.kills) x.status([u], '정화', u.kills); } },
  M01810: x => { const L = x.A.filter(u => u.lv <= 2); let n = 0; for (const u of L) if (swapU(x, u, nid(x, '펌프킨헤드', 'U')) !== u) n++; const id = nid(x, '할로윈', 'I');
    for (const c of hcards(x.foe)) if (n > 0 && isT(x, c, 'U') && lvOf(x, c) >= 4) { turn(x, c, id); c.costOv = { a: {}, t: x.S.cards[id].lv }; n--; } },
  M01811: x => { const m = x.magics(x.foe)[0]; if (m) x.morphTo(m, nid(x, '하울링피어', 'M')); if (x.B.length) born(x, '메리어플로', 'next', x.B.length); },
  M01812: x => { if (x.handEmpty(x.me) + x.handEmpty(x.foe) > 4 || x.foe.field.filter(Boolean).length !== 4) return; const id = nid(x, '저주의진혼곡', 'M');
    for (const u of x.foe.field.filter(Boolean)) { if (u.kind === 'U') swapU(x, u, id); else { x.foe.grave.push(u.card); u.card = mk(x, id); u.lv = x.S.cards[id].lv; } } x.me.grave.splice(0, x.me.grave.length); },
  M01813: x => { if (!x.A.some(u => x.d(u).aff === '네크로멘서')) return; const k = Math.max(0, ...x.B.map(u => u.kills || 0)); if (!k) return; for (const u of x.B.filter(u => u.kills === k)) { const n = swapU(x, u, nid(x, '고스트', 'U')); if (n && n !== u) x.status([n], '하급저주', 1); } },
  M01814: x => { const a = maxBy(x.A.filter(u => u.kills > 0), u => u.kills); if (!a) return; const n = a.kills; born(x, '버닝파이어', 'next', n); a.kills = Math.ceil(n / 2); },
  M01815: x => { const H = hcards(x.me).filter(c => isT(x, c, 'U') && lvOf(x, c) <= 3).slice(0, x.empty(x.me));
    for (const c of [...H].reverse()) { const u = put(x, c); if (u) { x.me.hand[x.me.hand.indexOf(c)] = null; x.grant([u], '자폭공격'); } } },
  M01817: x => { const n = hcards(x.me).length, lv = x.srcLv(), L = hcards(x.me).filter(c => (isT(x, c, 'M') || isT(x, c, 'E')) && x.card(c).at === '물' && lvOf(x, c) <= n);
    for (const c of L) if (lvOf(x, c) !== lv) relv(x, c, lv); if (lv > 1 && L.length === lv) regenHand(x, lv - 1); },
  M01823: x => { const c = x.me.hand[0]; if (!c) return; const n = (isT(x,c,'U') ? x.handColored(c) : ys(x,c));
    if (['린', '자크더애로우', '작은성주', '성주의아들'].includes(x.card(c).n)) { turn(x, c, nid(x, '성문열쇠', 'I')); for (const u of x.B) x.dmg([u], u.lv + (u.lv <= 2 ? 1 : u.lv <= 4 ? 2 : 0), ['dp', 'hp']); }
    else { toss(x, x.me, c); for (const u of x.B.slice(0, n)) x.dmg([u], u.lv, ['dp', 'hp']); } },
  M01825: x => { const a = x.A.find(u => x.d(u).aff === '노블'); if (!a) return; const e = x.B.find(u => x.up(u) > x.up(a)); if (!e) return; const n = swapU(x, e, nid(x, '농민', 'U')); if (n && n !== e && a.kills) x.status([n], '하급분노', a.kills); },
  M01826: x => { const a = x.A.find(u => x.eq(u, '장비')); if (!a) return; const id = nid(x, '그리드에그', 'E'), d = x.S.cards[id];
    for (const [P, n] of [[x.me, ys(x, a.card)], [x.foe, ms(x, a.card)]]) for (let i = 0; i < Math.min(n, P.ench.length); i++) P.ench[i].push({ card: { id, k: x.S.uid++, made: true }, owner: x.placer ?? x.me.i, keep: 1, up: d.up || 0, placedTurn: x.turn, ok: true, open: false }); },
  M01830: x => { const lv = x.srcLv(), m = x.magics(x.foe)[0]; if (m) { const n = lv * ys(x, m.card); if (n) x.pool(x.B, n, 'HP'); } else if (lv < 3 && !x.me.hand[0]) x.setHand(x.me, 0, mk(x, self(x), { lv: lv + 1 })); },
  M01833: x => { if (!x.A.some(u => x.d(u).aff === '네크로멘서')) return; const n = x.A.filter(u => x.d(u).aff === '네크로멘서').length + hcards(x.me).filter(c => x.card(c).aff === '네크로멘서').length;
    const [c] = takeTop(x, x.me, d => d.t === 'U'); if (!c) return; const u = put(x, c); if (!u) x.me.grave.push(c); else x.addT([u], { ap: n, hp: n }, 'permanent'); },
  M01834: x => { const m = x.magics(x.foe)[0]; if (!m) return; const n = Math.abs(x.srcLv() - m.lv); if (n) x.morph(x.B.slice(0, n), '좀비'); },
  M01835: x => { if (!takeTop(x, x.me, d => d.n === '악마의침입').length) return; const e = x.B[0]; if (!e) return; const k = e.kills || 0; if (!die(x, e)) return; const [u] = born(x, k === 0 ? '데빌헤드' : k <= 2 ? '네비로스' : '데몬'); if (u) u.kills = k; },
  M01836: x => { if (graveList(x, x.me, d => d.n === '악마의침입').length >= x.B.length) born(x, '악마의집요함', 'last'); },
  M01841: x => { const n = x.A.length, t = n ? x.foe.field[n - 1] : null; if (t?.kind !== 'U') return; const u = swapU(x, t, nid(x, '사냥감포착', 'M')); if (u && u !== t) u.acted = true; },
  M01844: x => { x.pool(x.B, 3, ['dp', 'hp']); const n = x.me.soul.a.금속 || 0; if (!n) return; const k = born(x, '기사단돌격', 'next', n, true).length; if (!k) return; x.me.deck.splice(0, k); x.me.soul.a.금속 = 0; x.me.soul.t = Math.max(0, x.me.soul.t - n); },
});
Object.assign(P_, {
  M01852: x => { const c = hcards(x.me).find(c => isT(x, c, 'M') && x.card(c).at === '빛'); if (!c) return; const [m] = born(x, x.card(c).n, 'empty', 1, false, x.foe.i); if (!m) return; m.card = c; m.lv = lvOf(x, c); x.me.hand[x.me.hand.indexOf(c)] = null;   // 적 필드 맨 뒤(원작 0x653021)
    let n = Math.min(2, x.A.filter(u => x.d(u).aff === '마법학교').length); for (const t of x.foe.field.filter(t => t && t !== m)) { if (n-- <= 0) break; if (t.kind === 'U') swapU(x, t, c.id); else { x.foe.grave.push(t.card); t.card = mk(x, c.id); t.lv = x.card(c).lv; } } },
  M01856: x => { const n = x.A.filter(u => x.d(u).race === '고블린').length; if (n) born(x, ['피닉스', '비슐로피닉스', '피닉스로드'][Math.min(3, n) - 1]); },
  M01857: x => { const n = x.A.filter(u => x.d(u).aff === '위자드').length; if (n) born(x, ['블리자드스톰', '차원의이동', '마인드컨트롤'][Math.min(3, n) - 1]); },
  M01860: x => { const n = x.A.filter(u => x.d(u).race === '페어리').length; if (n) for (const u of x.A) u.mods.push({ s: 'rate', d: n / 10, until: 'turn' }); if ((x.me.soul.a.숲 || 0) === 1) regenField(x, x.srcLv()); },
  M01865: x => { x.morph(x.A.filter(u => x.d(u).aff === '노블').slice(0, 2).map((a, i) => x.B[i] && x.B[i].lv > x.raw(a, 'ap') ? x.B[i] : null).filter(Boolean), '농민'); },
  M01866: x => { const a = x.A[0], c = hcards(x.me).find(c => isT(x, c, 'U') && x.card(c).race === '유니콘'); if (!a || !c) return; const n = Math.ceil((a.lv + lvOf(x, c)) / 3); if (!die(x, a)) return; toss(x, x.me, c); if (n) born(x, '유니콘기사단', 'next', n); },
  M01867: x => { if (x.A[0]) grantPerm(x, x.A[0], x.me.hand[0] ? '플래툰어택' : '밴딩어택'); if (x.mu(x.me) === 0) regenField(x, x.srcLv()); },
  M01868: x => { if (x.A.length !== 1 || x.empty(x.me) < 3) return; const a = x.A[0], ap = x.st(a, 'ap'), dp = x.st(a, 'dp'), hp = x.st(a, 'hp'), name = a.card.id; if (!gone(x, a)) return;
    born(x, name, 'next', 3).forEach((u, i) => { setBase(u, [{ ap: 2, dp: 0, hp }, { ap: 2, dp, hp: 2 }, { ap, dp: 0, hp: 2 }][i]); u.sealed = 'perm'; }); },
  M01875: x => { const lv = x.srcLv(); if (x.B[0]) x.add([x.B[0]], { ap: -lv, hp: -lv }); const n = Math.floor(takeTop(x, x.me, d => d.t === 'M', 999).length / 5); if (n) born(x, '포스애로우', 'next', n); },
  M01876: x => { const n = Math.ceil(x.back(x.me, '심해') / 2); if (!n) return; born(x, '크라켄', 'last', n); killLand(x, x.me, d => d.n === '심해'); },
  M01878: x => { let k = 0; for (const u of x.A) { const n = u.st?.length || 0; if (n) { x.add([u], all3(n)); k++; } } if (k && k === hcards(x.me).length) regenHand(x, x.srcLv()); },
  M01879: x => { const c = x.me.hand[0]; if (!c) return; const len = x.nlen(x.card(c)), t = maxBy(x.B.filter(u => x.len(u) === len), u => u.lv); if (!t) return; x.toFront(t); x.status([t], '표적', 2); if (t.lv <= 5) { x.me.grave.push(c); x.me.hand[0] = mk(x, self(x), { lv: x.srcLv() + 1 }); } },
  M01887: x => { if (x.me.deck.length <= 3) for (let i = 0; i < 2; i++) x.me.deck.push(mk(x, self(x), { lv: x.srcLv() + 1 })); },
  M01889: x => { const lv = x.srcLv(); if (lv <= 2 && !x.pureSoul('암흑')) return; const n = lv + 1; x.hp(x.B.slice(0, n), n); if (lv > 1) x.hp(x.A.slice(0, n), lv - 1); if (lv < 4) regenFoe(x, lv + 1); },
  M01890: x => { for (const u of x.A.filter(u => !u.acted && !x.stun(u) && u.lv >= 1 && u.lv <= 5 && x.d(u).at === '불')) swapU(x, u, nid(x, u.lv === 1 ? '파이어볼' : u.lv <= 3 ? '파이어링' : '메테오', 'M')); },
  M01891: x => { const y = ys(x, x.src), m = ms(x, x.src); if (m) x.phys(x.B.slice(0, m), y);
    else { const sy = total(x.A, u => ys(x, u.card)), sm = total(x.A, u => ms(x, u.card)); if (x.srcLv() >= 10 && !sm) return; const ny = Math.min(10, y + sy), nm = Math.min(10 - ny, sm), at_ = x.card(x.src).at; regenField(x, ny + nm, 'last', true, { cost: { a: { [at_]: ny }, t: ny + nm } }); } },
  M01896: x => { const c = hcards(x.me).find(c => isT(x, c, 'U')); if (!c) return; toss(x, x.me, c); born(x, '의식의증거'); born(x, '데스스웜', 'next', 1); },
  M01899: x => { const a = x.A[0]; if (!a) return; const special = ['스헨', '스렌', '계약의복수자', '에린', '플레임대서', '플레임댄서', '플레임댄스'].includes(x.d(a).n), y = ys(x, a.card), m = ms(x, a.card), lv = a.lv; if (!special && (!y || !m)) return; x.toDeck([a]); if (x.live(a)) return;
    x.me.deck.push(x.me.deck.shift()); const t = x.B.find(u => special ? u.lv > lv : ys(x, u.card) > y && ms(x, u.card) > m); if (t) x.kill([t]); if (special) regenHand(x, x.srcLv()); },
  M01904: x => { const a = x.A.find(u => x.d(u).race === '펭귄'); if (!a) return; let n = 0; for (const c of hcards(x.me)) if (isT(x, c, 'U') && x.card(c).race === '펭귄' && lvOf(x, c) <= a.lv && toss(x, x.me, c)) n++; if (n) x.status(born(x, '펭귄돌격병', 'next', n), '하급강화', 2); },
  M01924: x => { const t = maxBy(x.B.filter(u => x.up(u) > 0), u => x.up(u)); if (!t) return; let n = Math.ceil(ys(x, t.card) / 2); if (!die(x, t)) return; const id = nid(x, '화염지대나무', 'L'); for (const c of hcards(x.me)) if (n > 0) { turn(x, c, id); n--; } },
  M01925: x => { for (const u of x.B.slice(0, x.me.soul.a.불 || 0)) x.status([u], '화염영혼', x.len(u) % 2 ? 1 : 2); },
  M01927: x => { const t = x.B[0]; if (!t) return; const n = x.handEmpty(x.me) + x.handEmpty(x.foe), k = x.len(t), lv = t.lv; if (n) x.add([t], { ap: -n, hp: -n }); const f = d => d.t === 'U' && d.at === '물'; if (graveList(x, x.me, f).length >= k) { takeTop(x, x.me, f, k); regenHand(x, lv); } },
  M01935: x => { const n = x.back(x.me, '곡창지대'); if (!n) return; const it = nid(x, '전투식량', 'I'); for (const u of x.A.filter(u => x.d(u).aff === '솔져').slice(0, n)) x.equip(u, it); x.swapLand(x.me, '곡창지대', '절벽의요새'); },
  M01939: x => { const e = x.empty(x.me); if (e >= 3) born(x, '체인라이트닝'); if (e) born(x, '발키리', 'last'); },
  M01940: x => { const a = x.A[0]; if (!a) return; const n = ms(x, a.card); x.status([a], '정화', 1); if (!n) return; if (x.B[0]) x.add([x.B[0]], all3(-n)); if (x.B[1]) x.add([x.B[1]], { ap: -n, dp: -n }); if (x.B[2]) x.add([x.B[2]], { ap: -n }); },
  M01944: x => { x.add([...x.A, ...x.B].filter(u => x.d(u).race === '스켈톤'), all3(1)); if (hcards(x.me).some(c => isT(x, c, 'U') && x.card(c).race === '스켈톤')) regenHand(x, x.srcLv()); },
  M01945: x => { const [c] = takeTop(x, x.me, d => d.t === 'U' && d.at === '불' && (d.eq || []).includes('장비')); if (c) { const u = put(x, c); if (u) x.status([u], '화염영혼', 2); else x.me.grave.push(c); }
    const h = x.me.hand[0]; if (h && isT(x, h, 'U') && x.card(h).at === '불') { x.me.grave.push(h); x.me.hand[0] = mk(x, self(x), { lv: x.srcLv() + 1 }); killLand(x, x.me, () => true); } },
  M01957: x => { const n = x.back(x.me, '거대암석지대'); if (!n) return; x.phys(x.B.slice(0, n), hcards(x.me).length); x.swapLand(x.me, '거대암석지대', '바위지대'); },
  M01958: x => { const s = x.mu(x.me); if (s < 1) return; const id = nid(x, s === 1 ? '골렘' : s <= 3 ? '스톤골렘' : '락마우스', 'U'); for (const c of hcards(x.me)) if (isT(x, c, 'L') && x.card(c).at === '대지') turn(x, c, id); },
  M01959: x => { if (!x.newLand(x.foe, '사막의유적')) return; const n = Math.abs(x.foe.back.length - x.nlen({ n: '사막의유적' })); if (n) x.add(x.B, { dp: -n }); },
  M01961: x => { const c = hcards(x.me).find(c => isT(x, c, 'U') && x.card(c).race === '엔젤' && lvOf(x, c) <= (x.me.soul.a.빛 || 0)); if (c) put(x, { ...c, k: x.S.uid++, made: true }); },
  M01969: x => { if (x.B.length < 2) return; const low = minBy(x.B, u => x.st(u, 'hp')), rest = x.B.filter(u => u !== low), high = maxBy(rest, u => x.st(u, 'hp')), diff = x.st(low, 'hp') - 1;
    const big = x.A.some(u => ['타이탄', '프로테우스', '유캔골'].includes(x.d(u).n)); x.set([low], { hp: 1 });
    for (const u of big ? rest : [high]) { if (diff > 0) x.set([u], { hp: diff }); else die(x, u); }
    if (big && x.me.hand[0]) { x.me.grave.push(x.me.hand[0]); x.me.hand[0] = mk(x, self(x), { lv: x.srcLv() }); } },
  M01972: x => { const lv = x.srcLv(), t = x.B.find(u => u.lv <= lv); if (t) { const n = swapU(x, t, self(x)); if (n && n !== t) { n.card = mk(x, self(x), { lv }); n.lv = lv; } } else { const v = Math.min(10, lv + 1); x.addHand(x.foe, mk(x, self(x), { lv: v, cost: { a: {}, t: v } })); } },
  M01978: x => { const k = takeTop(x, x.me, () => true, x.handEmpty(x.me)).length, m = takeTop(x, x.foe, () => true, x.handEmpty(x.foe)).length, lv = x.srcLv();
    x.add(x.A.slice(0, lv), { ap: k + 1, hp: m + 1 }); const h = x.me.hand[0]; if (lv < 4 && k + m && k === m && h && !isT(x, h, 'L') && x.card(h).at === '대지') { x.me.grave.push(h); x.me.hand[0] = mk(x, self(x), { lv: lv + 1 }); } },
  M01984: x => { const n = [...hcards(x.me), ...hcards(x.foe)].filter(c => isT(x, c, 'U')).length; if (n && x.B.length) x.hp(x.B.slice(-1), n); if (graveOrField(x, '해골투척') || hcards(x.me).some(c => x.card(c).n === '해골투척')) give(x, '스켈톤'); },
  M01985: x => { x.hp1(x.B, u => { const h = x.st(u, 'hp'); return h <= 5 ? 1 : Math.ceil(h / 2); }); if (graveOrField(x, '트윈볼케이노')) x.newLand(x.me, '용암폭포'); },
  M02008: x => { if (x.empty(x.foe) < 3) return; x.newLand(x.me, '꽃밭'); const [m] = born(x, '알레르기', 'empty', 1, true); if (m) x.toFront(m); },
  M02009: x => { const c = hcards(x.me).find(c => isT(x, c, 'U') && x.card(c).aff === '드루이드'); if (!c) return; const m = x.magics(x.foe).find(u => u.lv <= lvOf(x, c));
    if (m) { const id = m.card.id; x.kill([m]); turn(x, c, id, true); } else { const a = x.A.find(u => x.d(u).aff === '드루이드'); if (!a) return; const old = a.card, i = x.me.hand.indexOf(c), n = swapU(x, a, c.id); if (n && n !== a) { n.card = c; n.lv = lvOf(x, c); x.me.hand[i] = old; } } },
  M02017: x => { const a = x.A.find(u => ['트윙클', '빛바람용병단'].includes(x.d(u).aff)); if (!a) return; const ap = x.st(a, 'ap'), m = x.magics(x.foe)[0];
    if (m && m.lv <= ap) { const n = x.nlen(x.card(m.card)) + ap; m.acted = true; x.toBack([m]); x.pool(x.B.slice(0, 2), n, ['dp', 'hp']); } else if (x.srcLv() > 1) regenHand(x, 1); },
  M02026: x => { let n = 0; for (const P of [x.me, x.foe]) for (const c of hcards(P)) if (!isT(x, c, 'L') && (isT(x,c,'U') ? x.handColored(c) : ys(x,c)) === 0) { toss(x, P, c); n++; } if (!n && x.srcLv() > 1) regenHand(x, x.srcLv() - 1); },
  M02032: x => { const t = [...x.foe.field].reverse().find(Boolean); if (!t) return; const n = ms(x, t.card); if (n > x.mu(x.me)) return; if (t.kind === 'U') x.status([t], '행동불능', 1); else t.acted = true; x.me.soul.t -= n; const k = costOf(x, x.src).t + n, lv = x.srcLv() + n; x.addHand(x.foe, mk(x, self(x), { lv, cost: { a: {}, t: k } })); },
  M02046: x => { if (!x.only(d => d.race === '데몬')) return; const e = x.B[0], L = x.me.back.find(l => x.card(l).n.includes('지옥')); if (!e || !L || !gone(x, e)) return; x.dropLands(x.me, l => l === L, 1); born(x, '리틀데빌', 'last'); give(x, '지하감옥'); },
  M02054: x => { const c = hcards(x.me).find(c => isT(x, c, 'E') && x.card(c).at === '숲'); if (!c) return; const lv = lvOf(x, c); toss(x, x.me, c); const id = nid(x, '푸른초원', 'L'); for (const P of [x.me, x.foe]) for (const h of hcards(P)) if (!isT(x, h, 'L') && lvOf(x, h) === lv) turn(x, h, id); },
  M02059: x => { const lv = x.srcLv(); if (lv > 1 && lv < 6) x.phys(x.B.slice(0, lv - 1), 6 - lv); const n = x.me.soul.a.대지 || 0; if (n >= 2 && n <= 5) regenField(x, n); },
  M02069: x => { for (const c of hcards(x.me).slice(0, Math.max(0, x.empty(x.me) - 1))) toss(x, x.me, c); const L = takeBottom(x, x.me, d => d.at === '물' && d.n !== '재생의회오리', Math.max(0, x.handEmpty(x.me) - 1)); for (const c of L) x.addHand(x.me, c); x.foe.nextSoul.t += L.length; },
  M02084: x => { const e = x.B[0]; if (!e || !x.me.back.length || !die(x, e)) return; killLand(x, x.me, () => true); if (x.srcLv() < 3) put(x, mk(x, self(x), { lv: 3 }), 'last', true, x.foe.i); },
  M02126: x => { const L = x.A.filter(u => (costOf(x, u.card).a.빛 || 0) > 0 && x.skill(u) === '일반공격'), n = x.handEmpty(x.me); if (n) x.add(L, { ap: n, hp: n }); x.status(L, '정화', 1); },
  M02127: x => { const c = hcards(x.me).find(c => isT(x, c, 'U') && x.card(c).aff === '스튜던트'); if (!c) return; const n = x.nlen(x.card(c)), t = costOf(x, c).t, u = put(x, { ...c, k: x.S.uid++, made: true, costOv: { a: {}, t }, lvOv: lvOf(x, c), lvPerm: true }); if (!u) return; x.addT([u], { ap: n, hp: n }, 'permanent'); setLv(u, u.lv + n); },
  M02133: x => { const s = x.me.soul.a.불 || 0, a = x.A.find(u => x.d(u).at === '불' && u.lv < s); if (!a) return; const u = put(x, { ...a.card, k: x.S.uid++, made: true }); if (u) x.grant([u], '자폭공격'); },
  M02147: x => { const n = graveList(x, x.me, d => d.n === '엑자일').length, bird = [...hcards(x.me).map(c => x.card(c)), ...x.A.map(u => x.d(u))].some(d => d.race === '버드'), k = n + (bird ? 1 : 0); if (!k) return; const L = born(x, '큐론', 'next', k); x.status(L, '하급강화', n + 1); x.status(L, '하급행운', n + 1); },
  M02155: x => { const n = x.back(x.me, '넝쿨숲'), m = x.magics(x.foe).find(u => u.lv <= n); if (!m) return; x.kill([m]); x.swapLand(x.me, '넝쿨숲', '꽃밭'); born(x, '넝쿨엉킴'); },
  M02163: x => { const lv = hcards(x.me).length + 1, t = x.B.find(u => u.lv === lv); if (t) { x.phys(x.B, t.slot + 1); if (x.live(t)) x.toDeck([t]); }
    const art = d => d.race === '아티팩트'; if (hcards(x.me).some(c => art(x.card(c))) && x.A.some(u => art(x.d(u)))) regenHand(x, x.srcLv() + 1); },
  M02169: x => { const e = x.handEmpty(x.me); if (e < 2) return; const id = nid(x, e <= 3 ? '키리코카나코' : '제젱글드', 'U'); for (const u of x.A.filter(u => u.lv <= 2 && x.d(u).at === '물' && x.eq(u, '야수')).slice(0, 3)) swapU(x, u, id); },
  M02200: x => { const t = x.foe.field.find(Boolean); if (!t) return; const lv = x.srcLv(); if (lv >= 6) { x.kill([t]); return; } let n = t; if (t.kind === 'U') n = swapU(x, t, self(x)); else x.foe.grave.push(t.card); if (!n) return; n.card = mk(x, self(x), { lv: lv + 1 }); n.lv = lv + 1; n.acted = true; x.toBack([n]); },
  M02202: x => { const a = x.A[0]; if (!a) return; const lv = x.srcLv(), n = Math.abs(lv - a.lv); if (n) x.add([a], { ap: n, hp: n }); if (n === lv) regenField(x, lv + 1); },
  M02207: x => { for (let i = x.me.ench.length - 1; i >= 0; i--) { const e = x.me.ench[i].at(-1); if (!e) continue; x.me.ench[i].pop(); x.S.players[e.owner].grave.push(e.card); const lv = x.card(e.card).lv || 0, [u] = born(x, '지니'); if (u) setBase(u, { ap: lv, hp: lv }); return; } },
  M02209: x => { const [a, b] = x.A; if (!a || !b) return; const at_ = x.d(a).at === x.d(b).at, lv = a.lv === b.lv, ab = x.kind(a) === x.kind(b);
    const dbl = k => x.add([a, b], { [k]: u => x.st(u, k) }); if (at_) dbl('ap'); if (lv) dbl('dp'); if (ab) dbl('hp'); if (at_ && lv && ab) regenHand(x, x.srcLv() + 1); },
  M02212: x => { const [a, b] = x.B; if (!a || !b || !x.handEmpty(x.foe)) return; const same = k => x.d(a)[k] && x.d(a)[k] !== '없음' && x.d(a)[k] === x.d(b)[k]; if ((same('race') || same('aff')) && x.handEmpty(x.foe) >= 2) x.toHand([a, b]); else if (x.srcLv() < 4) regenHand(x, x.srcLv() + 1); },
  M02218: x => { const [a, b] = x.A; if (!a || !b) return; const n = (costOf(x, a.card).a.불 || 0) + (costOf(x, b.card).a.불 || 0); if (n) x.phys(x.B.slice(-1), n); x.status([a, b], '화염영혼', 2); },
  M02254: x => { const c = hcards(x.me)[0], f = hcards(x.foe).find(c => isT(x, c, 'M') || isT(x, c, 'E')); if (!c || !f) return; const lv = lvOf(x, f) + 1, t = costOf(x, f).t + 1; turn(x, c, f.id); c.lvOv = lv; c.lvPerm = true; c.costOv = { a: {}, t }; },
});
Object.assign(P_, {
  M02257: x => { const n = x.back(x.me, '로페츤의숲'), t = x.B.find(u => u.lv <= n); if (!t || !moveTo(x, t, x.me.i, 'last', true)) return; const to = { 암흑: '해골묘지', 불: '피흐르는산', 물: '심해', 숲: '푸른초원', 금속: '풍족한농가', 대지: '깊은동굴', 빛: '천공의길' }[x.d(t).at]; if (to) x.swapLand(x.me, '로페츤의숲', to); },
  M02258: x => { const n = x.back(x.me, '농장'); if (n) x.add(x.A.slice(0, 2), { ap: n, hp: n }); const h = x.me.hand[0]; if (h) { x.me.grave.push(h); x.me.hand[0] = mk(x, self(x), { lv: x.srcLv() + 1 }); } },
  M02261: x => { const id = nid(x, '엔젤솔져', 'U'), L = x.A.filter(u => u.lv <= 3 && x.d(u).at === '암흑').map(u => swapU(x, u, id)); x.status(L.filter(Boolean), '중급강화', 2); },
  M02262: x => { const a = x.A[0]; if (!a) return; const hp = x.st(a, 'hp'), m = x.magics(x.foe).find(u => u.lv < hp); if (!m) return; const lv = m.lv; if (graveList(x, x.me, () => true).length < lv * 2) return; takeTop(x, x.me, () => true, lv * 2); x.kill([m]); if (!lv) return;
    const name = lv <= 2 ? '좀비' : lv <= 4 ? '억척스런좀비' : '자이언트좀비'; born(x, name); if (x.foe.field.some(u => !u || u.kind === 'X')) x.putAt(x.foe, x.mslot, x.idOf(name, 'U')); },
  M02264: x => { const c = hcards(x.me).find(c => !isT(x, c, 'L')); if (c && toss(x, x.me, c)) born(x, '인퍼널라이더'); },
  M02266: x => { const a = x.A.find(u => x.skill(u).includes('흡혈공격')); if (!a || !die(x, a)) return; const [u] = born(x, '레드코브라'); if (u) grantPerm(x, u, '흡혈공격'); },
  M02269: x => { const c = hcards(x.foe).find(c => isT(x, c, 'M') || isT(x, c, 'E')); if (c) { const lv = lvOf(x, c), t = costOf(x, c).t; toss(x, x.foe, c); x.addHand(x.me, mk(x, c.id, { lv, cost: { a: { 물: t }, t } })); x.me.nextSoul.t -= Math.ceil(lv / 2); } else if (x.srcLv() < 3) regenHand(x, x.srcLv() + 1); },
  M02271: x => { const a = x.A[0]; if (!a || x.eq(a, '야수') || x.d(a).at !== '숲') return; x.status([a], '행동불능', 1); const hp = x.st(a, 'hp'), e = x.B.find(u => x.st(u, 'hp') >= hp); if (e) x.morph([e], '우드페커'); },
  M02272: x => { const lv = x.srcLv(); x.add(x.A.filter(u => x.d(u).at === '숲').slice(0, 2), { ap: lv, hp: lv }); if ((x.me.soul.a.숲 || 0) >= lv) regenField(x, lv + 1); },
  M02274: x => { const m = x.magics(x.foe)[0]; if (!m) return; const lv = m.lv; x.kill([m]); const [u] = born(x, '떠돌이용병'); if (!u) return; setLv(u, lv); const y = Math.ceil(lv / 2); u.card.lvOv = lv; u.card.lvPerm = true; u.card.costOv = { a: { 금속: y }, t: lv }; x.equip(u, nid(x, '슬리그의술', 'I')); },
  M02283: x => { const n = x.A.filter(u => x.d(u).race === '스켈톤').length, h = hcards(x.me).find(c => isT(x, c, 'U') && x.card(c).race === '스켈톤'); if (!h) return; for (const t of x.foe.field.filter(Boolean).slice(0, n)) { if (t.kind === 'U') swapU(x, t, h.id); else { x.foe.field[t.slot] = null; x.foe.grave.push(t.card); put(x, { id: h.id, k: x.S.uid++, made: true }, 'empty', false, x.foe.i); } } },
  M02284: x => { if (!x.onlyField(d => d.race === '데몬')) return; const n = Math.ceil(x.B.length / 2); x.morph([x.A[0]], '불소나기'); x.me.nextSoul.t -= n; },
  M02287: x => { const n = x.A.filter(u => x.d(u).race === '크리처').length + x.B.length; if (!n) return; const [u] = born(x, ['에이', '베타', '알파', '델타', '렉클실버비틀', '폴제레이', '아포피스', '엠페러배틀쉽'][Math.min(8, n) - 1]); if (u && x.B[0] && u.lv) x.add([x.B[0]], all3(-u.lv)); },
  M02290: x => { if (x.A.length + x.B.length <= 4) { const t = maxBy(x.B, u => u.lv); if (t) x.morph([t], '비앙카'); } else if (x.srcLv() < 3) regenHand(x, x.srcLv() + 1); },
  M02297: x => { const A = x.A; if (!A.length) return; x.status(A, '질식', 2); const n = total(A, u => u.lv), [c] = takeTop(x, x.me, d => d.t === 'U' && d.lv <= n); if (c && !put(x, c, 'last')) x.me.grave.push(c); },
  M02302: x => { const e = x.B[0]; if (!e) return; const lv = e.lv; x.morph([e], '스네일레이디'); const c = hcards(x.me).find(c => isT(x, c, 'M')); if (c && lv) relv(x, c, lv); },
  M02305: x => { if (!x.A.length) return; const n = hcards(x.me).length; if (n) x.phys([x.A[0], x.B[0]].filter(Boolean), n); give(x, '군자금'); },
  M02312: x => { const lv = x.srcLv(), t = x.B.find(u => u.lv === lv); if (!(t && moveNext(x, t)) && lv < 4) regenHand(x, lv + 1); },
  M02316: x => { const n = lands(x, x.me, d => d.at === '불').length - x.foe.field.filter(Boolean).length; if (n > 0) x.pool(x.B, n, ['dp', 'hp']); const c = hcards(x.me).find(c => isT(x, c, 'L')); if (c) turn(x, c, self(x)); },
  M02319: x => { const id = nid(x, '폭풍우', 'M'), me = hcards(x.me).filter(c => isT(x, c, 'M') || isT(x, c, 'E')), foe = [hcards(x.foe).find(c => isT(x, c, 'M')), hcards(x.foe).find(c => isT(x, c, 'E'))].filter(Boolean);
    for (const c of [...me, ...foe]) { turn(x, c, id); c.costOv = { a: {}, t: x.S.cards[id].lv }; } const k = me.length + foe.length; if (k) { x.me.nextSoul.a.물 = (x.me.nextSoul.a.물 || 0) + k; x.me.nextSoul.t += k; } },
  M02320: x => { const lv = x.srcLv(); x.add(x.B.slice(0, lv), all3(-lv)); const n = x.me.soul.a.물 || 0; if (lv < 2 && n) x.addHand(x.me, mk(x, self(x), { lv: n, cost: { a: { 물: n }, t: n } })); },
  M02323: x => { const a = x.A.find(u => x.d(u).at === '숲'); if (!a) return; const n = x.back(x.me, '버섯숲'); if (n) x.add([a], all3(n)); const k = Math.ceil(x.B.length / 2); if (k) x.swapLand(x.me, '버섯숲', '가로수', k); },
  M02335: x => { if (graveList(x, x.me, () => true).length <= 5) { const id = nid(x, '트윈뮤턴트', 'U'); for (let i = 0; i < 10; i++) x.me.grave.push(mk(x, id)); } else { takeTop(x, x.me, () => true, 5); x.dmg([x.A[0], x.B[0]].filter(Boolean), 5, ['dp', 'hp']); } },
  M02338: x => { const e = x.B[0], lv = x.srcLv(); if (!e) return; const ok = ys(x, e.card) === ms(x, e.card) && die(x, e); if (lv < 3) { if (ok) regenFoe(x, lv + 1); else regenField(x, lv + 1); } },
  M02348: x => { const I = hcards(x.me).filter(c => isT(x, c, 'I')), U = hcards(x.foe).filter(c => isT(x, c, 'U')), n = Math.min(I.length, U.length, x.empty(x.me));
    for (let i = n - 1; i >= 0; i--) { const u = put(x, { ...U[i], k: x.S.uid++, made: true }); if (!u) continue; x.equip(u, I[i].id); x.me.hand[x.me.hand.indexOf(I[i])] = null; } },
  M02350: x => { const F = x.me.field.filter(Boolean), H = hcards(x.foe).filter(c => isT(x, c, 'M') || isT(x, c, 'U')); for (let i = 0; i < Math.min(F.length, H.length); i++) { const o = F[i], h = H[i], slot = o.slot, j = x.foe.hand.indexOf(h); if (o.item) x.me.grave.push(o.item); x.me.field[slot] = null;
      const [d] = born(x, x.card(h).n, 'empty'); if (!d) { x.me.field[slot] = o; continue; } relocate(x, d, x.me.i, slot); let n = d; if (n.kind === 'U' && n.card.id !== h.id) n = swapU(x, n, h.id); n.card = h; n.lv = lvOf(x, h);
      const old = o.card, t = costOf(x, old).t; old.costOv = { a: {}, t }; x.foe.hand[j] = old; } },
  M02355: x => { const c = hcards(x.me).find(c => x.card(c).at === '암흑'); if (!c) return; const n = x.nlen(x.card(c)); toss(x, x.me, c); const [u] = born(x, '뱀파이어로드'); if (u) { setBase(u, { ap: n, hp: n }); setLv(u, n); u.card.lvOv = n; u.card.lvPerm = true; u.card.costOv = { a: { 암흑: n }, t: n }; u.upd = -x.up(u); x.status([u], '데스', 1); } if (x.srcLv() < 4) regenHand(x, x.srcLv() + 1); },
  M02356: x => { const id = nid(x, '웨어울프', 'U'); let n = 0; for (const u of [...x.A, ...x.B].filter(u => x.eq(u, '장비') || x.eq(u, '마법'))) if (swapU(x, u, id) !== u) n++; x.me.nextSoul.t += n; },
  M02358: x => { const e = x.B[0]; if (!e) return; const n = x.st(e, 'ap'), lv = x.srcLv(); if (graveList(x, x.me, () => true).length < n) return; takeTop(x, x.me, () => true, n); if (!die(x, e) || lv >= 10) return; const v = Math.min(10, lv + 2); x.addHand(x.foe, mk(x, self(x), { lv: v, cost: { a: {}, t: v } })); },
  M02359: x => { const k = takeTop(x, x.foe, () => true, x.turn % 10).length; if (k && x.B[0]) x.pool([x.B[0]], k); const L = x.me.back[0]; if (L && x.srcLv() < x.nlen(x.card(L))) { x.dropLands(x.me, l => l === L, 1); regenHand(x, x.srcLv() + 1); } },
  M02364: x => { const t = [...x.B].reverse().find(u => !u.item); if (!t) return; x.equip(t, nid(x, '플라워헤어핀', 'I')); const n = Math.ceil(t.lv / 2); if (t.item && n) born(x, '래빗소서러', 'next', n); },
  M02368: x => { const c = hcards(x.foe).find(c => isT(x, c, 'M') || isT(x, c, 'E')), lv = x.srcLv(); if (!c) return; if (ys(x, c) <= lv) toss(x, x.foe, c); else { if (lv < 5) regenHand(x, lv + 1); const k = costOf(x, c), v = lvOf(x, c) + 1; c.costOv = { a: { ...k.a }, t: k.t + 1 }; c.lvOv = v; c.lvPerm = true; } },
  M02373: x => { if (x.A.length !== 2) return; const a = x.A[0], lv = a.lv, at_ = x.d(a).at, u = put(x, { id: a.card.id, k: x.S.uid++, made: true, lvOv: lv, lvPerm: true, costOv: { a: { [at_]: lv }, t: lv } }, 'last'); if (u) x.status([u], '데스', 2); },
  M02374: x => { const c = hcards(x.me)[0]; if (!c) return; const v = Math.ceil(lvOf(x, c) / 2), dragon = x.only(d => d.race === '드래곤'); toss(x, x.me, c); const n = Math.floor(x.me.back.length / 3); if (!n) return; const L = born(x, '홀리해츨링', 'next', n); for (const u of L) setBase(u, { ap: v + (dragon ? 1 : 0), hp: v + (dragon ? 1 : 0) }); },
  M02378: x => { const n = x.A.length * 5; if (!n) return; const k = Math.floor(takeTop(x, x.me, () => true, n).length / 5); let m = 0; for (let i = 0; i < k; i++) if (give(x, '해골던지기')) m++; x.me.nextSoul.t += m; },
  M02380: x => { const e = x.B[0], a = x.A[0]; if (e && x.skill(e) !== '일반공격') { if (!a) return; grantPerm(x, a, x.skill(e)); e.sealed = 'perm'; } else if (e) regenHand(x, x.srcLv() + 1, { attr: '불' }); },
  M02384: x => { if (!x.A.length) return; for (const u of [...x.A, ...x.B]) { const s = u.st?.find(s => ['하급빙결', '중급빙결', '상급빙결'].includes(s.name)); if (!s) continue; if (s.name === '상급빙결') die(x, u); else { const n = s.left + 3, to = s.name === '하급빙결' ? '중급빙결' : '상급빙결'; u.st = u.st.filter(t => t !== s); x.status([u], to, n); } }
    if (graveList(x, x.me, () => true).length >= 5) { takeTop(x, x.me, () => true, 5); regenHand(x, x.srcLv() + 1); } },
  M02385: x => { const lv = x.srcLv(), c = x.foe.hand[lv - 1]; if (c && isT(x, c, 'U')) { if (!x.empty(x.me)) return; const u = put(x, c, 'empty'); if (u) { x.foe.hand[lv - 1] = null; x.status([u], '하급저주', 3); x.status([u], '하급석화', 3); return; } }
    const n = x.mu(x.me); if (n) x.addHand(x.me, mk(x, self(x), { lv: n, cost: { a: { 숲: n }, t: n } })); },
  M02389: x => { const id = nid(x, '아이언골렘', 'U'); let k = 0; for (const c of hcards(x.me)) { const d = x.card(c); if (!(d.at === '금속' && (d.t === 'L' || d.t === 'I'))) continue; const n = x.nlen(d), dp = Math.floor(lvOf(x, c) / 2); turn(x, c, id); c.lvOv = n; c.lvPerm = true; c.costOv = { a: { 금속: n }, t: n }; c.hm = [{ s: 'ap', set: n, perm: true }, { s: 'dp', set: dp, perm: true }]; k++; }
    for (const P of [x.me, x.foe]) P.nextSoul.t += k; },
  M02391: x => { if (!x.me.back.length || !x.me.back.every(l => x.card(l).n.includes('사막'))) return; const k = killLand(x, x.me, () => true, Math.ceil(hcards(x.me).length / 2)); if (!k) return; x.vanish(x.B.slice(0, k)); for (let i = 0; i < Math.ceil(k / 2); i++) give(x, '샌드스토커'); },
  M02396: x => { const m = x.magics(x.foe)[0]; if (m) x.add(x.A.slice(0, 2), { ap: m.lv }); else give(x, '창공'); },
  M02397: x => { if (!x.only(d => d.aff === '클레제스츄악')) return; const a = x.A[0]; if (!a) return; const u = x.empty(x.me) > 0 ? x.clone(a, x.me, x.me.field.filter(Boolean).length) : null; if (u) x.status([u], '데스', 2); regenField(x, x.srcLv() + 1, 'last', false); },
  M02400: x => { if (!x.only(d => d.aff === '드루이드')) return; x.phys(x.B.slice(0, 2), x.A.length + 1); const id = nid(x, '드루이드바드', 'U'); for (const u of x.A.filter(u => u.lv <= 3)) { const n = swapU(x, u, id); if (n && n !== u) { setLv(n, 2); x.status([n], '상급강화', 3); } } },
  M02407: x => { const a = x.A[0]; if (!a || x.d(a).aff !== '네크로멘서' || x.handEmpty(x.me) < 1) return; const c = a.card, k = costOf(x, c), n = ms(x, c); c.costOv = { a: { ...k.a, 암흑: (k.a.암흑 || 0) + n }, t: k.t }; c.lvOv = a.lv; c.lvPerm = true; x.toHand([a]);
    for (let i = 0; i < n; i++) { const [u] = born(x, '스켈톤', 'empty'); if (!u) break; x.toFront(u); } },
  M02408: x => { const n = x.me.field.filter(Boolean).length + x.selfOut(); if (n) killLand(x, x.me, () => true, n); for (const u of born(x, '불나방', 'empty', x.empty(x.me))) { setBase(u, { hp: u.slot }); setLv(u, 1); if (!u.slot) die(x, u); } },
  M02412: x => { const m = x.magics(x.me).find(m => m.lv >= 2 && x.card(m.card).at === '물' && x.card(m.card).n !== '풍랑'), t = x.foe.field.find(Boolean); if (!m) return; const id = nid(x, '폭풍우', 'M');
    for (const o of [m, t].filter(Boolean)) { if (o.kind === 'U') swapU(x, o, id); else x.morphTo(o, id); } x.me.lp = Math.max(0, x.me.lp - 1); },
  M02413: x => { if (!x.A.length || !x.A.every(u => x.d(u).at === '물' && x.eq(u, '장비'))) return; x.morph(x.B.slice(0, x.A.length), '블러드샤크'); for (const u of x.A) grantPerm(x, u, '야수제압'); },
  M02415: x => { if (!x.empty(x.me)) return; const n = x.A.filter(u => x.d(u).at === '숲').length * 2, [u] = born(x, '켄타우르스', 'last'); if (u) setBase(u, { ap: n, hp: n });
    if (x.me.hand[5]) return; const L = x.me.back.find(l => x.card(l).at === '숲' && x.card(l).lp >= 1); if (!L) return; setLand(x, L, '푸른초원'); if (x.srcLv() > 2) x.setHand(x.me, 5, mk(x, self(x), { lv: x.srcLv() - 1 })); },
  M02417: x => { const lv = x.srcLv(), T = x.B.slice(0, x.A.filter(u => x.eq(u, '장비')).length + 1); x.phys(T, lv); const k = T.filter(u => !x.live(u)).length, v = lv - k, h = x.me.hand[0]; if (k && v >= 1 && h) { x.me.grave.push(h); x.me.hand[0] = mk(x, self(x), { lv: v, cost: { a: { 금속: v }, t: v } }); } },
  M02424: x => { const U = hcards(x.me).filter(c => isT(x, c, 'U') && x.card(c).race === '유니콘'); if (!U.length) return; const s = { ap: 0, dp: 0, hp: 0 }; for (const c of U) { const b = x.base(x.card(c)); for (const k of S3) s[k] += b[k]; toss(x, x.me, c); }
    let [u] = born(x, '신성의전사', 'last'); if (!u) return; u = swapU(x, u, 'U05000'); setBase(u, s); setLv(u, U.length); u.card.lvOv = U.length; u.card.lvPerm = true; u.card.costOv = { a: {}, t: U.length }; u.raceOv = '없음'; u.affOv = '없음'; },
  M02426: x => { const n = Math.floor(takeTop(x, x.me, () => true, x.empty(x.me) * 2).length / 2); if (n) born(x, '라이프드레인', 'next', n); },
  M02436: x => { const d = x.turn % 10, t = Math.floor(x.turn / 10) % 10, [u] = born(x, '레이지고르곤'); if (!u) return; setBase(u, { ap: d, hp: t * 3 }); setLv(u, t + 1); u.card.lvOv = t + 1; u.card.lvPerm = true; u.card.costOv = { a: { 숲: t + 1 }, t: t + 1 }; x.status([u], '데스', 2); },
  M02439: x => { let k = 0; for (const c of hcards(x.me).slice(0, x.empty(x.me))) if (toss(x, x.me, c)) k++; const L = hcards(x.foe).slice(0, k).map(c => { const lv = lvOf(x, c); return x.card(c).t === 'L' ? mk(x, c.id) : mk(x, c.id, { lv, cost: { a: { 금속: lv }, t: lv } }); }); x.me.deck.unshift(...L); x.me.lp += 1; },
  M02441: x => { const c = hcards(x.me).find(c => isT(x, c, 'U')), n = c ? costOf(x, c).a.대지 || 0 : 0; if (!n) return; for (const m of born(x, '대지의기운', 'next', n)) { const t = costOf(x, m.card).t; m.card.costOv = { a: {}, t }; } { const t = costOf(x, c).t; c.costOv = { a: {}, t }; x.setHandUp(c, t); }
    if (!x.me.hand[0] && killLand(x, x.me, () => true)) regenHand(x, x.srcLv() + 1); },
  M02444: x => { const a = x.A.find(u => x.d(u).at === '빛'), m = x.magics(x.foe)[0]; if (!a) return; x.status([a], '행동불능', 1); if (m) put(x, { ...m.card, k: x.S.uid++, made: true }); },
  M02446: x => { const lv = x.srcLv(); if (x.A.length + x.B.length <= lv) x.add(x.A, { ap: lv, hp: lv }); else regenHand(x, lv + 1, { attr: '빛' }); },
  M02448: x => { const e = x.B[0]; if (!e) return; const s = x.A.find(u => x.d(u).n === '소울서머너' && x.d(u).rk), n = x.srcLv() + (s ? ys(x, s.card) : 0); if (e.lv < n && x.empty(x.me)) x.clone(e, x.me, 9, { stun: true }); else regenHand(x, x.srcLv() + 1, { attr: '암흑' }); },
  M02452: x => { const G = x.A.filter(u => x.d(u).race === '고블린'), n = G.length; if (!n) return; x.addT(G, { ap: 1, hp: 1 }, 'permanent'); const id = nid(x, '고블린자폭병', 'U'); for (let i = x.handEmpty(x.me) - 1; i > 0; i--) { const c = mk(x, id); c.hm = [{ s: 'ap', set: n, perm: true }, { s: 'hp', set: n, perm: true }]; x.addHand(x.me, c); } },
  M02458: x => { const lv = x.srcLv(), n = Math.ceil(lv / 2); if (n) x.add(x.A.filter(u => x.d(u).race === '캣').slice(0, lv), { ap: n, hp: n }); if (lv < 5 && !x.me.hand[0]) x.setHand(x.me, 0, mk(x, self(x), { lv: lv + 1, attr: '숲' })); },
});
export default P_;
