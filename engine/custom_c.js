import { openNext } from './nextslot.js';
// C조 인첸트 구현. on = 발동 페이즈마다, end = 유지턴 만료. import 없음 — custom.js에 병합 가능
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
// 자신(발동한 마법) 관련
const inAlly = (x, name) => hcards(x.me).some(c => x.card(c).n === name) || x.me.field.some(u => u && x.card(u.card).n === name);
const lands = (x, P, f) => P.back.filter(L => f(x.card(L), L));
const killLand = (x, P, f, n = 1) => { let k = 0; while (k < n) { const L = P.back.find(l => f(x.card(l), l)); if (!L) break; x.dropLands(P, l => l === L, 1); k++; } return k; };

// ---- 인첸트 전용 ----
const PERM = 'permanent';
const sc = x => x.side.field[x.slot] || null;                       // 슬롯 카드(유닛·마법)
const mg = x => { const c = sc(x); return c && c.kind === 'M' ? c : null; };
const cd = (x, o) => o.kind === 'U' ? x.d(o) : x.card(o.card);      // 필드 객체의 카드 정의
const lvF = o => o.lv || 0;
const nl = (x, o) => x.nlen(cd(x, o));
const isAt = (x, o, at) => cd(x, o).at === at;
const fU = P => P.field.filter(o => o && o.kind === 'U');
const stkOf = x => x.side.ench[x.slot];
const ent = x => stkOf(x).find(e => e.card === x.src) || null;
const keep = x => ent(x)?.keep ?? 0;
const top = (P, i) => P.ench[i]?.at(-1) || null;
const eName = (x, e) => e ? x.card(e.card).n : '';
const hasEn = (x, P, i, name) => eName(x, top(P, i)) === name;
const below = x => { const st = stkOf(x), i = st.findIndex(e => e.card === x.src); return i > 0 ? st.slice(0, i) : []; };   // 아래 인첸트(가까운 것이 끝)
function pullE(x, e) {   // 인첸트 더미 어디에 있든 빼냄
  for (const P of x.S.players) for (let s = 0; s < P.ench.length; s++) { const i = P.ench[s].indexOf(e); if (i >= 0) { P.ench[s].splice(i, 1); return { P, s }; } }
  return null;
}
function burnE(x, e) { const w = pullE(x, e); if (!w) return false; x.S.players[e.owner].grave.push(e.card); x.S.log?.push({ e: 'disenchant', field: w.P.i, slot: w.s, owner: e.owner, id: e.card.id }); return true; }
// 자신을 다른 칸으로 옮김(맨 위). 옮긴 턴에는 다시 발동하지 않음
function moveSelf(x, P, s) {
  const e = ent(x); if (!e || s < 0 || s >= P.ench.length || (P === x.side && s === x.slot)) return false;
  pullE(x, e); P.ench[s].push(e); e.moved = x.turn;
  x.S.log?.push({ e: 'enchantMove', p: e.owner, field: P.i, slot: s, id: e.card.id }); return true;
}
// 다른 인첸트를 옮김: 이번 페이즈에는 작동하지 않게 ok=false(다음 유지비 때 다시 판정)
function moveOther(x, e, P, s) { if (s < 0 || s >= P.ench.length || !pullE(x, e)) return false; P.ench[s].push(e); e.ok = false; return true; }
// 자신과 같은 인첸트를 복사 장착
function copySelf(x, P, s, turns) {
  if (s < 0 || s >= P.ench.length) return false;
  const c = { id: x.src.id, k: x.S.uid++, made: true }, d = x.S.cards[c.id];
  P.ench[s].push({ card: c, owner: x.placer ?? x.me.i, keep: turns ?? (ent(x)?.keep || +d.keep || 1), up: d.up || 0, placedTurn: x.turn, ok: false, open: false, moved: x.turn });   // 남은 유지턴 그대로 복사(원작)
  x.S.log?.push({ e: 'enchantSet', p: x.me.i, field: P.i, slot: s, id: c.id }); return true;
}
// 필드 생성 위치: next = 슬롯 칸 뒤 첫 빈칸, last = 맨 뒤 다음, front = 맨 앞(뒤로 밀림)
function spot(x, side, where) {
  const F = x.S.players[side].field;
  if (where === 'front') return F.findIndex(o => !o) >= 0 ? 0 : -1;
  const i = where === 'last' ? F.findLastIndex(Boolean) + 1 : F.findIndex(o => !o);
  return i >= 0 && i < F.length && !F[i] ? i : -1;
}
function place(x, u, side, where) {   // 이미 필드에 있는(빈칸에 막 만든) 객체를 원하는 위치로
  if (where === 'empty') return true;
  const F = x.S.players[side].field;
  if (where === 'front') {
    F[u.slot] = null; const h = F.findIndex(o => !o);
    for (let i = h; i > 0; i--) { F[i] = F[i - 1]; if (F[i]) F[i].slot = i; }
    F[0] = u; u.slot = 0; return true;
  }
  if (where === 'next') { F[u.slot] = null; const i = openNext(x, F); if (i < 0) return false; F[i] = u; u.slot = i; return true; }
  F[u.slot] = null; const i = spot(x, side, where); F[u.slot] = u;
  return i >= 0 && relocate(x, u, side, i);
}
// name 유닛·마법을 n장 만들어 where에 놓음
function sm(x, name, where = 'next', n = 1, o = {}) {
  const side = o.side ?? x.me.i, out = [];
  for (let k = 0; k < n; k++) {
    if (spot(x, side, where === 'empty' ? 'last' : where) < 0 && !(where === 'empty' && x.S.players[side].field.some(v => !v))) break;
    const [u] = born(x, name, 'empty', 1, false, side); if (!u) break;
    place(x, u, side, where); if (o.stun) stunU(x, [u]); out.push(u);
  }
  return out;
}
// 카드 객체를 where에 놓음
function putW(x, c, where = 'next', o = {}) {
  const side = o.side ?? x.me.i;
  if (spot(x, side, where) < 0) return null;
  const u = put(x, c, 'empty', false, side); if (!u) return null;
  place(x, u, side, where); if (o.stun) stunU(x, [u]); return u;
}
function moveField(x, u, side, where, stun) {
  if (!u || !x.live(u)) return false;
  const G = x.S.players[side].field;
  if (where === 'front') { const own = u.owner === side; if (!own && G.every(Boolean)) return false; x.S.players[u.owner].field[u.slot] = null; const h = G.findIndex(o => !o); for (let i = h; i > 0; i--) { G[i] = G[i - 1]; if (G[i]) G[i].slot = i; } G[0] = u; u.slot = 0; u.owner = side; }
  else if (where === 'last') { const last = G.findLastIndex(Boolean); if (u.owner === side && u.slot === last) { } else if (last + 1 < G.length) { if (!relocate(x, u, side, last + 1)) return false; } else { if (u.owner !== side && G.every(Boolean)) return false; x.S.players[u.owner].field[u.slot] = null; const L = G.filter(Boolean); G.fill(null); [...L, u].forEach((o, i) => { G[i] = o; o.slot = i; }); u.owner = side; } }
  else { const i = spot(x, side, where); if (i < 0 || !relocate(x, u, side, i)) return false; }
  if (stun) stunU(x, [u]); return true;
}
function stunU(x, L) { for (const u of L) if (x.live(u)) { if (u.kind === 'U') x.status([u], '행동불능', 1); else u.acted = true; } }
const inc = (x, L, spec) => x.addT(L, spec, PERM);
function rate(x, L, d, perm) { for (const u of L) if (x.live(u) && u.kind === 'U') u.mods.push(perm ? { s: 'rate', d, until: 'perm', src: 'ench' } : { s: 'rate', d, until: 'turns', turns: 1, src: 'ench' }); }
function symP(x, u, k, sym, v) { if (x.live(u)) u.mods.push({ s: 'sym:' + k, sym, v: v ?? x.raw(u, k), until: 'perm', src: 'ench' }); }
function give1(x, L, name) { for (const u of L) if (x.live(u)) grantPerm(x, u, name); }
// 유닛·마법을 name 카드로 교체(마법↔마법, 유닛→유닛/마법, 마법→유닛)
function become(x, o, name) {
  if (!o || !x.live(o)) return null;
  const id = x.idOf(name, 'U') || x.idOf(name, 'M'); if (!id) throw new Error('없는 카드 ' + name);
  const side = o.owner, slot = o.slot;
  if (o.kind === 'U') x.morphTo(o, id);
  else if (x.S.players[side].grave.push(o.card), x.S.cards[id].t === 'M') x.S.players[side].field[slot] = { ...o, card: { id, k: x.S.uid++, made: true }, lv: x.S.cards[id].lv || 0 };
  else { x.S.players[side].field[slot] = null; const [u] = born(x, name, 'empty', 1, false, side); if (u) relocate(x, u, side, slot); }
  return x.S.players[side].field[slot];
}
// 필드 객체를 카드 객체 c로 교체
function becomeCard(x, o, c) {
  const side = o.owner, slot = o.slot;
  if (o.kind === 'U') { const n = swapU(x, o, c.id); if (n && n !== o) { n.card = c; n.lv = c.lvOv ?? x.card(c).lv ?? 0; } return n; }
  x.S.players[side].grave.push(o.card); x.S.players[side].field[slot] = null; const u = put(x, c, 'empty', false, side); if (u) relocate(x, u, side, slot); return u;
}
const copyCard = (x, c, o = {}) => ({ ...c, k: x.S.uid++, made: true, ...o });
const handI = (P, f) => P.hand.findIndex(c => c && f(c));
// 핸드 카드를 그 자리에서 다른 카드로
function hsw(x, P, i, card) { x.setHand(P, i, card); }
function freeHand(P) { return Math.max(0, P.hand.length < 6 ? 6 - P.hand.filter(Boolean).length : P.hand.filter(c => !c).length); }
const lastMove = x => ent(x)?.moved === x.turn;
function upAdd(x, u, n) { u.upd = (u.upd || 0) + n; }
const soulPlus = (P, at, n) => { if (at) P.nextSoul.a[at] = (P.nextSoul.a[at] || 0) + n; P.nextSoul.t += n; };
const neutralNext = (P, n) => { P.nextSoul.t += n; };
function killOne(x, o) { if (!o || !x.live(o)) return false; x.kill([o]); return !x.live(o); }
function newItemHand(x, u, name) { x.equip(u, nid(x, name, 'I')); }
const gear = (x, c, name) => { c.gear = nid(x, name, 'I'); };
const noItem = (x, u, name) => { if (u && u.kind === 'U' && !u.item) { x.equip(u, nid(x, name, 'I')); return true; } return false; };
function newE(x, name, P, s, turns) {
  if (s < 0 || s >= P.ench.length) return false;
  const c = { id: nid(x, name, 'E'), k: x.S.uid++, made: true }, d = x.S.cards[c.id];
  P.ench[s].push({ card: c, owner: x.placer ?? x.me.i, keep: turns ?? (+d.keep || 1), up: d.up || 0, placedTurn: x.turn, ok: false, open: false, fresh: x.S.turn });
  x.S.log?.push({ e: 'enchantSet', p: x.me.i, field: P.i, slot: s, id: c.id }); return true;
}
function clearSt(u, keepF = () => false) { const gone_ = (u.st || []).filter(s => !keepF(s)); u.st = (u.st || []).filter(keepF); return gone_; }
function swapPos(x, u, v) { const a = u.owner, as = u.slot, b = v.owner, bs = v.slot; x.S.players[a].field[as] = v; x.S.players[b].field[bs] = u; v.owner = a; v.slot = as; u.owner = b; u.slot = bs; }
const coinN = (x, u) => x.coins(u);
const hasSkill = (x, u) => !['일반공격', '일반방어', '없음'].includes(x.skill(u));
const uSoul = (x, u) => u.soulOv || (u.ncs ? { a: {}, t: x.d(u).cost?.t || 0 } : u.card.costOv || x.d(u).cost || { a: {}, t: 0 });
const costN = (x, c) => ({ u: ys(x, c), n: ms(x, c) });
function setCardNeutral(x, c, n) { const cost = costOf(x, c), y = Object.values(cost.a || {}).reduce((a, b) => a + b, 0); let lv = Math.max(1, Math.min(10, y + n)); const t = Math.max(y, lv); c.lvOv = t; c.lvPerm = true; c.costOv = { a: { ...cost.a }, t }; }
const noSym = (u, k) => !u.sym[k] && !u.mods.some(m => m.s === 'sym:' + k);
const slotHas = (x, i, f) => { const e = top(x.me, i); return !!e && (!f || f(x.card(e.card))); };
const slotName = (x, i, name) => slotHas(x, i, d => d.n === name);
const flags = x => ({ lm: lastMove(x) });
// 슬롯 유닛의 일반 유소울은 NCS 포함. 속성 지정 시에는 uSoul을 사용한다.
const yc = (x, u) => x.colored(u);
const nc = (x, u) => x.neutral(u);
Object.assign(P_, {
  E00008: { on: x => { const u = x.su; if (!u) return; const n = yc(x, u) ; stunU(x, [u]); x.hp(x.B.slice(0, 2), n); } },
  E00023: { on: x => { const m = mg(x); if (!m) return; let n = m.lv; const id = nid(x, '지옥행인', 'U'); for (const c of hcards(x.me)) { if (n <= 0) break; if (!isT(x, c, 'U')) continue; turn(x, c, id); c.costOv = { a: {}, t: x.card(c).lv || 1 }; n--; } } },
  E00024: { on: x => { const u = x.su, h = hcards(x.foe).find(c => isT(x, c, 'U')); if (u && h && u.card.id !== h.id) swapU(x, u, h.id); } },
  E00026: { on: x => { const e = below(x).at(-1); if (e && e.keep < 9) e.keep = Math.min(9, e.keep + 2); } },
  E00029: { on: x => { const u = x.su; if (!u || u.lv < 3) return; const eq = x.d(u).eq || [], nm = eq.includes('만능') ? '로튼좀비' : eq[0] === '장비' ? '데드콥스' : eq[0] === '마법' ? '좀비노이드' : eq[0] === '야수' ? '좀비' : null; if (killOne(x, u) && nm) sm(x, nm, 'next', 2, { side: x.side.i }); } },
  E00030: { on: x => { const u = x.su; if (!u) return; const n = 5 - x.coins(u); if (n > 0) { rate(x, [u], -n / 10); x.hp([u], n); } } },
  E00031: { on: x => { const u = x.su; if (!u || x.d(u).at !== '불') return; const n = hcards(x.me).length; if (n) become(x, u, n <= 2 ? '루나틱솔져' : n <= 4 ? '루나틱나이트' : '루나틱파이터'); } },
  E00035: { on: x => { const m = mg(x); if (!m) return; const L = sm(x, '그린맨', 'next', Math.floor(m.lv / 2)); for (const u of L) x.equip(u, nid(x, '그린맨의자켓', 'I')); } },
  E00038: { on: x => { const e = below(x).at(-1); if (e) x.dmg(x.me.field.slice(0, 2).filter(u => u && u.kind === 'U'), Math.min(9, e.keep), ['dp', 'hp']); } },
  E00039: { on: x => { const u = x.su; if (u && x.d(u).at === '대지') become(x, u, u.lv <= 2 ? '샌드필러' : '샌드비스트'); } },
  E00041: { on: x => { const m = mg(x); if (!m) return; const c = hcards(x.me).find(c => isT(x, c, 'U') && x.card(c).at === '빛' && x.nlen(x.card(c)) === nl(x, m)); if (c && putW(x, c, 'next')) x.me.hand[x.me.hand.indexOf(c)] = null; } },
  // 핸드 앞에서부터 칸의 카드 레벨 이하 유닛이 나올 때마다 차례로 맞바꿈(원작): 마지막에 바꾼 유닛이 칸에 남음
  E00042: { on: x => { const m = mg(x); if (!m) return; const H = x.me.hand, I = []; let lv = m.lv;
    H.forEach((c, i) => { if (c && isT(x, c, 'U') && lvOf(x, c) <= lv) { I.push(i); lv = lvOf(x, c); } }); if (!I.length) return;
    const h = H[I.at(-1)], side = m.owner; x.side.field[x.slot] = null; const u = put(x, h, 'empty', false, side); if (!u) { x.side.field[x.slot] = m; return; } relocate(x, u, side, x.slot);
    for (let k = I.length - 1; k > 0; k--) H[I[k]] = H[I[k - 1]]; H[I[0]] = m.card; } },
  E00047: { on: x => { const o = sc(x); if (!o || freeHand(x.foe) < 1) return; if (o.lv > hcards(x.foe).filter(c => isT(x, c, 'I')).length) return; const t = costOf(x, o.card).t; x.side.field[x.slot] = null; if (o.item) x.S.players[o.owner].grave.push(o.item); x.addHand(x.foe, { ...o.card, costOv: { a: { 금속: t }, t } }); } },
  E00053: { on: x => { const u = x.su; if (!u || !u.item) return; const n = become(x, u, '불의거인석상'); if (n) x.equip(n, nid(x, '악마의석상', 'I')); } },
  E00055: { on: x => { const e = below(x).at(-1); if (!e || eName(x, e) === '표류하는빙붕') return; const k = e.keep; pullE(x, e); if (!x.addHand(x.me, e.card)) x.S.players[e.owner].grave.push(e.card); soulPlus(x.me, '물', k); } },
  E00061: { on: x => { const e = [...below(x)].reverse().find(e => eName(x, e) !== '유형자표식'); if (!e) return; e.keep += 1; moveOther(x, e, x.me, 1); } },
  E00062: { on: x => { const u = x.su; if (!u) return; const k = x.kind(u); x.status(x.B.filter(v => x.kind(v) === k && !x.has(v, '정화')), '정화', 2); } },
  E00063: { on: x => { const u = x.su; if (!u) return; const v = x.B.find(v => v !== u && nc(x, v) === nc(x, u)); if (!v) return; const a = u.owner, as = u.slot, b = v.owner, bs = v.slot; x.S.players[a].field[as] = v; x.S.players[b].field[bs] = u; v.owner = a; v.slot = as; u.owner = b; u.slot = bs; } },
  E00066: { on: x => { const u = x.su; if (!u || u.lv < 1) return; const lv = u.lv, c = mk(x, nid(x, '스티머', 'U'), { lv, ncs: true }); const n = putW(x, c, 'front'); if (n) { setBase(n, { ap: lv, hp: lv }); setLv(n, lv); } } },
  E00068: { on: x => { const o = sc(x); if (!o) return; const name = cd(x, o).n, P = x.me; const others = P.field.filter(v => v && v !== o && cd(x, v).n === name); if (!others.length && !P.grave.some(c => x.card(c).n === name)) return; for (const v of P.field.filter(v => v && cd(x, v).n === name)) { if (v.item) P.grave.push(v.item); P.field[v.slot] = null; } if (o.owner === P.i && P.field[x.slot] === o) P.field[x.slot] = null; P.grave = P.grave.filter(c => c === x.src || x.card(c).n !== name); } },
  E00071: { on: x => { const u = x.su; if (!u) return; u.raceOv = '페어리'; x.add([u], { ap: 1, hp: 1 }); u.kills = (u.kills || 0) + 1; } },
  E00076: { on: x => { const m = mg(x), e = ent(x); if (!m || !e || m.lv > e.keep) return; const lv = m.lv; if (killOne(x, m)) e.keep -= lv; } },
  E00077: { on: x => { const u = x.su; if (!u) return; u.raceOv = '엔젤'; u.kills = (u.kills || 0) + keep(x); } },
  E00078: { on: x => { const u = x.su; if (!u) return; const k = u.soulOv || (u.ncs ? null : u.card.costOv || x.d(u).cost); if (!k) return; const n = Object.values(k.a || {}).reduce((a, b) => a + b, 0); if (!n) return; u.soulOv = { a: {}, t: k.t }; upAdd(x, u, n); } },
  E00080: { on: x => { const u = x.su; if (!u || x.d(u).race !== '데몬') return; x.equip(u, nid(x, '데몬의심장', 'I')); for (const v of x.B) { if (v.lvBack == null) v.lvBack = v.lv; v.lv = Math.max(0, v.lv - (v.slot + 1)); } } },
  E00081: { on: x => { const u = x.su; if (!u) return; const seq = [u, x.B[0]]; for (let i = 1; i < 5; i++) seq.push(x.A[i], x.B[i]); const snap = []; for (let i = 0; i < seq.length; i++) { if (!seq[i]) break; snap.push(seq[i]); } snap.forEach((v, i) => x.hp([v], i + 2)); } },
  E00082: { on: x => { const o = sc(x); if (o && o.lv + keep(x) === 6) sm(x, '폭풍우', 'front'); } },
  E00084: { on: x => { const u = x.su; if (!u) return; const lv = u.lv; if (!killOne(x, u)) return; if (lv <= 3) sm(x, '페어리퀸', 'last'); else sm(x, '페어리', 'last', Math.ceil(lv / 2)); } },
  E00085: { on: x => { const u = x.su; if (u && u.lv <= 2 && killOne(x, u)) x.newLand(x.me, '동물의휴식처'); } },
  E00086: { on: x => { const u = x.su; if (!u || !u.item) return; const n = x.ilv(u); x.breakItem(u); sm(x, '댄싱시미터', 'last', n); } },
  E00088: { on: x => { const o = sc(x); if (!o || lastMove(x) || o.lv <= x.slot + 1 || freeHand(x.me) < 1) return; x.side.field[x.slot] = null; if (o.item) x.S.players[o.owner].grave.push(o.item); x.addHand(x.me, o.card); moveSelf(x, x.me, x.slot + 1); } },
  E00089: { on: x => { const u = x.su; if (!u || x.d(u).race !== '비스트') return; x.set([u], { hp: u.lv }); x.symbol([u], 'hp=★' + u.lv); stunU(x, [u]); const L = ['U03380', 'U03250', 'U03136', 'U03040', 'U02983', 'U02932', 'U02881'], k = 100000 + (+u.card.id.slice(1) || 0); putW(x, mk(x, L[(x.side.field.filter(Boolean).length + k * 5) % 7]), 'last'); } },   // 번호로 정해짐(원작)
  E00090: { on: x => { const u = x.su; if (!u || u.kills) return; const v = x.B.find(v => v !== u && v.kills > 0); if (v) x.cloneOn(u, v); } }   /* 상태까지 그대로 복사(원작) */,
  E00091: { on: x => { const u = x.su; if (!u || !hasEn(x, x.foe, 0, '고통의책')) return; x.add([u], { ap: 5, hp: 5 }); rate(x, [u], 0.1); } },
  E00092: { on: x => { const m = mg(x), e = ent(x), u = x.su; if (!e) return; if (m) e.keep = Math.min(9, e.keep + m.lv); else if (u && x.d(u).n !== '마녀의미로') { const k = e.keep, n = become(x, u, '마녀의미로'); if (n && n !== u) setBase(n, { ap: k, hp: k }); } } },
  E00093: { on: x => { const m = mg(x); if (m) become(x, m, '죽음의물결'); } },
  E00095: { on: x => { const o = sc(x); if (!o) return; const c = costOf(x, o.card), n = Object.values(c.a || {}).reduce((a, b) => a + b, 0), m = Math.max(0, c.t - n); const a = n && x.foe.field[n - 1], b = m && x.me.field[m - 1]; if (a && a.kind === 'U') x.add([a], { ap: n }); if (b && b.kind === 'U') x.add([b], { hp: -m }); } },
  E00096: { on: x => { const u = x.su; if (u) x.add([u], all3(-1)); else if (mg(x) && !lastMove(x)) copySelf(x, x.me, x.slot + 1, x.slot + 1); } },
  E00097: { on: x => { const u = x.su; if (!u) return; const eq = x.d(u).eq || []; if (eq[0] === '장비') x.equip(u, nid(x, '조개방패', 'I')); else if (eq[0] === '야수') x.equip(u, nid(x, '대형조개껍질', 'I')); else if (eq.includes('마법') || eq.includes('만능')) { const a = hcards(x.me).find(c => isT(x, c, 'U')), b = hcards(x.foe).find(c => isT(x, c, 'U')); if (a) gear(x, a, '대형조개껍질'); if (b) gear(x, b, '조개방패'); } } },
  E00100: { on: x => { const u = x.su; if (!u) return; const n = yc(x, u); if (!n || n !== nc(x, u)) return; x.add(x.foe.field.slice(0, 2).filter(v => v && v.kind === 'U'), all3(-n)); } },
  E00101: { on: x => { const u = x.su; if (!u || !u.item) return; const it = u.item; x.breakItem(u); x.regive(it, x.B); } },
  E00102: { on: x => { const u = x.su; if (!u || x.has(u, '추락')) return; const v = maxBy(x.B.filter(v => v !== u && !x.has(v, '추락')), v => v.lv); if (v) x.status([u, v], '추락', 2); } },
  E00103: { on: x => { const o = sc(x); if (!o) return; const s = o.lv - 1; if (s < 0) return; for (const P of x.S.players) for (const e of [...(P.ench[s] || [])]) burnE(x, e); } },
  E00104: { on: x => { const u = x.su, v = x.B[0]; if (!u || !v || u === v) return; const n = Math.abs(x.coins(u) - x.coins(v)); if (!n) return; x.coin([u], -n); x.coin([v], n); } },
  E00107: { on: x => { const o = sc(x); if (!o || lastMove(x)) return; const n = x.burn(x.me, () => true, o.lv); if (n) soulPlus(x.me, '암흑', n); copySelf(x, x.me, x.slot + 1); } },
  E00109: { on: x => { const m = mg(x); if (!m || !hasEn(x, x.foe, 0, '지옥의입구') || freeHand(x.me) < 1) return; x.side.field[x.slot] = null; x.addHand(x.me, m.card); x.add(x.A, { ap: -m.lv }); } },
  E00110: { on: x => { const o = sc(x); if (o && o.lv === hcards(x.me).length) x.status(x.B.filter(v => v.lv >= 3), '불안정', 2); } },
  E00111: { on: x => { const m = mg(x); if (m && isAt(x, m, '불')) sm(x, '파이어아이스', 'front'); } },
  E00112: { on: x => { const o = sc(x); if (!o) return; const [c] = takeTop(x, x.me, d => d.t === 'U' && x.nlen(d) === nl(x, o)); if (c) x.pool(x.B, x.base(x.card(c)).ap, 'AP'); } },
  E00113: { on: x => { const u = x.su; if (!u || x.d(u).aff !== '드루이드') return; const L = [0, 2, 4].map(i => x.foe.field[i]).filter(v => v && v.kind === 'U'); x.set(L, { ap: 0 }); x.hp(L, 3); } },
  E00114: { on: x => { const u = x.su; if (!u) return; const sums = []; for (const v of x.B.filter(v => v !== u && v.lv <= u.lv)) { const n = x.raw(v, 'ap') + x.st(v, 'hp'); if (killOne(x, v)) sums.push(n); } for (const n of sums) { const [m] = sm(x, '디멘션매터', 'last', 1, { side: x.foe.i }); if (m) setBase(m, { ap: n, hp: n }); } } },
  E00115: { on: x => { const u = x.su; if (!u || x.d(u).at !== '숲' || !x.eq(u, '야수')) return; const L = x.me.back.find(l => { const d = x.card(l); return d.lp >= 1 && d.at === '금속' && d.n !== '마구간'; }); if (L) turn(x, L, nid(x, '마구간', 'L')); } },
  E00117: { on: x => { const u = x.su; if (!u || !hasEn(x, x.foe, 0, '하늘문') || !noItem(x, u, '번개의모래')) return; const k = x.kind(u); for (const c of hcards(x.me)) if (isT(x, c, 'U') && [...(x.card(c).eq || [])].sort().join() === k) gear(x, c, '번개의모래'); } },
  E00118: { on: x => { const o = sc(x); if (!o) return; const t = o.kind, len = nl(x, o); const L = x.foe.field.filter(v => v && v !== o && v.kind === t && nl(x, v) === len); if (!L.length) return; const lo = minBy(L, lvF), hi = maxBy(L, lvF); x.kill([...new Set([o, lo, hi])]); } },
  E00121: { on: x => { const u = x.su; if (!u || x.has(u, '데스')) return; const n = x.B.filter(v => v !== u).length, k = x.empty(x.foe); x.add([u], { ap: n, hp: n }); if (k) x.status([u], '데스', k); } },
  E00122: { on: x => { const u = x.su; if (!u || lastMove(x)) return; const k = u.kills || 0; if (!k) { u.kills = 1; return; } u.kills = 0; moveSelf(x, x.side, x.slot + k); }, end: x => x.hp(x.B, x.slot + 1) },
  E00123: { on: x => { const u = x.su; if (!u || lastMove(x)) return; x.dmg([u], 6, ['dp', 'hp']); if (!x.live(u)) return; const h = x.st(u, 'hp'); if (h >= 1) moveSelf(x, x.foe, h - 1); } },
  E00124: { on: x => { const m = mg(x); if (!m) return; m.lv += 3; const v = x.A.find(v => v.lv === m.lv); if (v) x.kill([v]); } },
  E00125: { on: x => { const u = x.su; if (!u || x.d(u).n === '리빙일루젼') return; const lv = u.lv, n = become(x, u, '리빙일루젼'); if (n && n !== u) { setBase(n, { ap: lv, hp: lv }); setLv(n, lv); } } },
  E00126: { on: x => { const u = x.su; if (!u) return; const s0 = ['ap', 'hp'].map(k => x.st(u, k)); x.set([u], { ap: 1, hp: 1 }); const n = ['ap', 'hp'].reduce((v, k, i) => v + Math.max(0, s0[i] - x.st(u, k)), 0); x.pool(x.B.filter(v => v !== u).slice(0, 3), n, 'AP→DP→HP'); } },
  E00127: { on: x => { const u = x.su; if (!u || !u.item || x.card(u.item).at !== '숲' || freeHand(x.me) < 1) return; const it = u.item, n = x.card(it).lv || 0; x.takeOff(u); x.addHand(x.me, it); x.hp([...x.A, ...x.B], n); } },
  E00128: { end: x => { const n = 5 - (x.su ? x.st(x.su, 'dp') : 0); if (n > 0) x.dmg(x.A.slice(0, 2), n, ['dp', 'hp']); } },
  E00131: { on: x => { const u = x.su; if (!u || x.d(u).race !== '자이언트') return; const v = x.B.find(v => v.lv >= 4); if (!v) return; const n = v.lv - 1; if (v.lvBack == null) v.lvBack = v.lv; v.lv = 1; x.add([v], { ap: -n, hp: -n }); } },
  E00132: { on: x => { const o = sc(x); if (!o) return; const v = x.side.field.slice(x.slot + 1).find(v => v && v.kind === o.kind); if (v) stunU(x, [v]); } },
});
Object.assign(P_, {
  E00136: { on: x => { const m = mg(x); if (!m) return; const c = costOf(x, m.card), r = c.a?.불 || 0, n = ms(x, m.card); for (const v of x.A.filter(v => x.eq(v, '마법')).slice(0, Math.ceil(r / 2))) x.equip(v, nid(x, '블러드모스', 'I')); for (const h of hcards(x.me).filter(h => isT(x, h, 'U') && (x.card(h).eq || []).includes('마법')).slice(0, Math.ceil(n / 2))) gear(x, h, '블러드모스'); } },
  E00143: { on: x => { const u = x.su; if (!u || u.lv > 3 || u.item || x.d(u).aff !== '솔져') return; const n = Math.floor((x.me.soul.a.금속 || 0) / 2); for (let i = 0; i < n; i++) if (!putW(x, mk(x, u.card.id), 'next')) break; } },
  E00149: { on: x => { const m = mg(x); if (!m || m.lv < 3) return; becomeCard(x, m, mk(x, nid(x, '사신짝수베기', 'M'), { lv: 2 })); } },
  E00150: { on: x => { const u = x.su; if (!u || !x.eq(u, '야수')) return; if (!u.mods.some(m => m.s === 'sym:ap' && m.sym === '▲')) { u.mods = u.mods.filter(m => m.s !== 'symrm:ap'); u.mods.push({ s: 'symrm:ap', syms: ['★', '▼'], until: 'perm', src: 'ench' }); symP(x, u, 'ap', '▲'); } x.status([u], '광폭화', 2); } },
  E00151: { on: x => { const u = x.su, e = ent(x); if (!u || !e || u.lv < 4 || x.d(u).race !== '엘레멘탈') return; const d = x.d(u), at = d.at, lv = d.lv; const n = putW(x, mk(x, u.card.id, { cost: { a: { [at]: lv }, t: lv } }), 'next'); if (!n) return; x.status([n], '열사', 3); e.card = { id: nid(x, '화염의핵', 'E'), k: x.S.uid++, made: true }; e.keep = 1; e.up = x.S.cards[e.card.id].up || 0; e.open = false; } },
  E00153: { on: x => { const u = x.su; if (u && u.lv < hcards(x.foe).length) become(x, u, '눈보라'); } },
  E00154: { on: x => { const u = x.su; if (!u) return; const r = x.d(u).race; if (r === '없음') return; const h = hcards(x.me).find(c => isT(x, c, 'U') && x.card(c).race === r); if (!h) return; const b = x.base(x.card(h)); x.set([u], { ap: b.ap, dp: b.dp, hp: b.hp }); } },
  E00155: { on: x => { const m = mg(x); if (!m) return; const i = handI(x.me, c => isT(x, c, 'L') && x.card(c).at === '숲'); const lv = m.lv, card = m.card; if (!killOne(x, m)) return; if (i >= 0) hsw(x, x.me, i, copyCard(x, card)); for (let k = 0; k < lv; k++) x.putAt(x.side, x.slot, nid(x, i >= 0 ? '스웜' : '자이언트스웜', 'U')); }   // 슬롯 자리에 나옴(원작)
  },
  E00156: { on: x => { const u = x.su; if (!u) return; const k = x.kind(u); x.grant(x.B.filter(v => v !== u && x.kind(v) !== k), '일반공격'); for (const h of hcards(x.foe)) if (isT(x, h, 'U') && [...(x.card(h).eq || [])].sort().join() !== k) h.gsk = { name: '일반공격', rows: [], atk: true, left: Infinity, src: null }; } },
  E00159: { on: x => { const u = x.su, L = x.me.back.find(l => x.card(l).n === '거대암석지대'); if (!u || !L) return; turn(x, L, nid(x, '바위지대', 'L')); if (x.d(u).n !== '스톤골렘') become(x, u, '스톤골렘'); } },
  E00160: { on: x => { const u = x.su; if (!u) return; const names = []; for (const v of x.B.filter(v => v !== u && v.lv <= u.lv)) for (const s of clearSt(v, s => s.name === '그로잉')) names.push(s.name); for (const n of names.slice(0, 3)) x.status([u], n, 3); } },
  E00161: { on: x => { const o = sc(x); if (!o) return; const L = hcards(x.me).filter(c => isT(x, c, o.kind) && lvOf(x, c) <= o.lv); for (const c of L) toss(x, x.me, c); if (L.length) sm(x, '그리핀', 'next', L.length, { stun: true }); } },
  E00164: { on: x => { const u = x.su; if (!u || !u.kills) return; const L = sm(x, '하울링피어', 'front', u.kills); u.kills -= L.length; } },
  E00165: { on: x => { const u = x.su; if (!u || x.d(u).race !== '좀비') return; const h = maxBy(hcards(x.foe).filter(c => isT(x, c, 'U')), c => lvOf(x, c)); if (!h) return; const t = x.d(u).cost?.t ?? u.lv; x.foe.hand[x.foe.hand.indexOf(h)] = mk(x, u.card.id, { cost: { a: {}, t } }); x.add([u], { ap: 1, hp: 1 }); } },
  E00171: { on: x => { const m = mg(x); if (!m || !x.B.some(v => x.d(v).aff === '드루이드' && v.lv === m.lv)) return; const lv = m.lv; if (killOne(x, m)) sm(x, lv <= 3 ? '퓨리울프' : '그레즐리', 'front', 1, { side: x.foe.i }); } },
  E00172: { on: x => { const u = x.su; if (!u || x.d(u).at !== '금속') return; const h = maxBy(hcards(x.foe).filter(c => isT(x, c, 'U')), c => lvOf(x, c)); if (!h) return; const n = swapU(x, u, h.id); if (n) stunU(x, [n]); } },
  E00173: { on: x => { const u = x.su; if (u && hasSkill(x, u)) x.grant([u], '자폭공격'); } },
  E00176: { on: x => { const u = x.su; if (!u || !u.kills) return; if (newE(x, '헤븐즈레이', x.foe, u.kills - 1, 2)) u.kills -= 1; } },
  E00179: { on: x => { const u = x.su; if (!noItem(x, u, '라바소드')) return; noItem(x, x.B.find(v => v !== u && v === x.B[0]), '악마의아뮬렛'); } },
  E00181: { on: x => { const u = x.su; if (!u || lastMove(x) || u.lv > 3) return; const n = become(x, u, '머슈룸맨'); if (!n) return; x.status([n], '불안정', 3); moveSelf(x, x.foe, 0); } },
  E00182: { on: x => { const u = x.su; if (u && u.item) moveField(x, u, x.foe.i, 'last', true); } },
  E00183: { on: x => { const u = x.su; if (!u || u.lv < 2 || x.empty(x.me) <= 1) return; if (!killOne(x, u)) return; sm(x, '모래강풍', 'next'); sm(x, '낙석', 'next'); } },
  E00184: { on: x => { const u = x.su; if (!u || x.d(u).at !== '빛' || !x.eq(u, '장비')) return; x.grant([u], '기선제압'); rate(x, x.B.slice(0, nc(x, u)), -0.1); } },
  E00185: { on: x => { const u = x.su; if (!u || x.d(u).n === '좀비') return; const n = Math.abs(u.lv - x.card({ id: nid(x, '좀비', 'U') }).lv); const z = become(x, u, '좀비'); if (n) x.hp(x.A.filter(v => v !== z), n); } },
  E00186: { on: x => { const u = x.su; if (u && x.d(u).race === '스켈톤') sm(x, '해골던지기', 'next'); } },
  E00187: { on: x => { const u = x.su; if (!u) return; const n = yc(x, u); if (killOne(x, u)) sm(x, '바디히트', 'front', n); } },
  E00189: { on: x => { const o = sc(x); if (!o) return; const at = cd(x, o).at, i = handI(x.me, c => isT(x, c, 'M') && x.card(c).at === at); if (i >= 0) hsw(x, x.me, i, mk(x, x.src.id, { ncs: true, lv: x.card(x.src).lv })); } },
  E00190: { on: x => { const o = sc(x); if (!o) return; const lv = o.lv; stunU(x, [o]); neutralNext(x.foe, -lv); } },
  E00191: { on: x => { const u = x.su; if (!u || !x.eq(u, '야수')) return; x.set([u], { dp: x.A.length + x.B.length }); x.grant([u], '탈피공격'); } },
  E00192: { on: x => { const u = x.su; if (!u || x.d(u).race !== '엘프') return; sm(x, x.len(u) % 2 ? '통나무함정' : '함정', 'next', nc(x, u)); } },
  E00195: { on: x => { const u = x.su; if (!u || x.d(u).at !== '대지') return; if (killOne(x, u)) sm(x, '모래지옥', 'empty', x.empty(x.me)); } },
  E00196: { on: x => { const u = x.su; if (!u || lastMove(x)) return; x.set([u], { ap: x.turn % 10 }); const t = Math.floor(x.turn / 10) % 10; if (t) rate(x, [u], t / 10); moveSelf(x, x.me, x.slot + 1); } },
  E00199: { on: x => { const u = x.su; if (!u || lastMove(x) || x.slot > 2) return; x.status([u], ['하급중독', '중급중독', '데스'][x.slot], 2); if (x.slot === 2) burnE(x, ent(x)); else moveSelf(x, x.side, x.slot + 1); } },
  E00200: { on: x => { const u = x.su; if (!u || x.d(u).aff !== '클레제스츄악') return; if (u.coin.hp && u.coin.hp.op !== '+') u.coin = { ...u.coin, hp: { ...u.coin.hp, op: '+' } }; x.grant([u], '광분공격'); } },
  E00201: { on: x => { const u = x.su; if (!u || x.d(u).race !== '엘레멘탈') return; const L = hcards(x.me).find(c => isT(x, c, 'L')); if (!L) return; x.hp(x.B.filter(v => v !== u).slice(0, yc(x, u)), x.nlen(x.card(L)) - 1); toss(x, x.me, L); } },
  E00202: { on: x => { const u = x.su; if (!u) return; const at = x.d(u).at; x.grant(x.A.filter(v => x.d(v).at === at), '화염공격'); x.add(x.B.slice(0, 1), { dp: 2 }); } },
  E00203: { on: x => { const u = x.su; if (!u) return; const p = u.lv % 2; for (const P of [x.me, x.foe]) for (const c of hcards(P)) { const lv = lvOf(x, c); if (!isT(x, c, 'L') && lv % 2 === p && lv < 10) { const cost = costOf(x, c); c.costOv = { a: { ...cost.a }, t: cost.t + 1 }; c.lvOv = lv + 1; c.lvPerm = true; } } } },
  E00205: { on: x => { const u = x.su; if (!u || x.d(u).race !== '엘프') return; x.add([u], { dp: 2 }); const n = hcards(x.me).filter(c => isT(x, c, 'U') && x.card(c).race === '엘프').length; x.symbol(x.B.filter(v => v !== u).slice(0, n), 'ap=★'); } },
  E00207: { on: x => { const m = mg(x); if (!m) return; const n = ms(x, m.card); for (let i = 0; i < n && i < 6; i++) { const a = x.me.hand[i], b = x.foe.hand[i]; if (!a || !b || isT(x, a, 'L') || isT(x, b, 'L')) continue; const p = ms(x, a), q = ms(x, b); if (p === q) continue; setCardNeutral(x, a, q); setCardNeutral(x, b, p); } } },
  E00208: { on: x => { const u = x.su; if (!u) return; const before = x.st(u, 'ap'); x.add([u], { ap: -x.len(u) }); const d = before - x.st(u, 'ap'), k = Math.ceil(d / 2); if (k) x.add([u], { dp: k, hp: k }); } },
  E00209: { on: x => { const u = x.su; if (!u || u.lv < 3) return; const L = x.foe.back.find(l => x.card(l).at === '대지'); if (!L) return; const n = x.nlen(x.card(L)); x.set([u], { ap: n, hp: n }); x.symbol([u], 'ap=▼'); x.symbol([u], 'hp=▼'); } },
  E00211: { on: x => { const u = x.su; if (!u || x.d(u).aff !== '프리스트') return; x.grant([u], '공방어화'); x.symbol([u], 'ap=★'); } },
  E00213: { on: x => { const u = x.su; if (!u) return; const v = maxBy(x.A, v => v.lv); if (!v || v === u) return; swapPos(x, u, v); x.add([v], { ap: -x.len(v), dp: -x.len(v) }); } },
  E00214: { on: x => { const u = x.su; if (!u || lastMove(x)) return; become(x, u, '크립트좀비'); moveSelf(x, x.foe, x.slot + 1); } },
  E00215: { on: x => { const u = x.su; if (u && killOne(x, u)) sm(x, '마그마퀘이크', 'next'); } },
  E00216: { on: x => { const u = x.su; if (!u || x.d(u).race !== '고블린') return; x.status([u], '훈련', u.lv); const n = freeHand(x.me); sm(x, n <= 2 ? '고블린네터' : n <= 4 ? '고블린' : '늪고블린', 'next'); } },
  E00217: { on: x => { const o = sc(x); if (!o || lastMove(x) || ys(x, o.card) <= ms(x, o.card)) return; stunU(x, [o]); moveSelf(x, x.foe, 0); } },
  E00218: { on: x => { const u = x.su; if (!u) return; const n = x.burn(x.me, d => d.t !== 'L', x.len(u)); if (n) soulPlus(x.me, '물', n); } },
  E00220: { on: x => { const u = x.su; if (!u || lastMove(x) || x.d(u).race !== '버그' || u.lv > x.mu(x.me)) return; if (putW(x, mk(x, u.card.id), 'next')) moveSelf(x, x.side, x.slot + 1); } },
  E00221: { on: x => { const u = x.su; if (!u) return; const k = x.coins(u); if (!k) return; const L = x.A.filter(v => x.coins(v) === k); const n = L.length; if (!n) return; x.coinSet(L, 0); x.coin(x.B.slice(0, n), n); rate(x, x.B, n / 10); } },
  E00222: { on: x => { const m = mg(x); if (!m) return; const id = nid(x, nl(x, m) % 2 ? '낡은대포' : '다이랑워엑스', 'I'); for (const c of hcards(x.me)) if (isT(x, c, 'L')) turn(x, c, id); } },
  E00223: { on: x => { const m = mg(x); if (!m) return; if (cd(x, m).n !== '지니의호출') become(x, m, '지니의호출'); sm(x, '지니', 'next'); } },
  E00224: { on: x => { const u = x.su; if (!u || x.d(u).aff !== '헬시리온') return; x.status([u], '코인증여', 3); x.status([u], '하급행운', 3); } },
  E00225: { on: x => { const m = mg(x); if (!m) return; const n = nl(x, m); if (!killOne(x, m)) return; const c = hcards(x.me).find(c => isT(x, c, 'M') && x.card(c).at === '빛' && lvOf(x, c) <= n && (c.tmOv || x.card(c).tm) !== '방어'); if (c && putW(x, c, 'next')) x.me.hand[x.me.hand.indexOf(c)] = null; } },
  E00226: { on: x => { const m = mg(x); if (!m || m.lv >= 4) return; if (moveField(x, m, x.me.i, 'last')) neutralNext(x.foe, -1); } },
  E00227: { on: x => { const u = x.su; if (!u) return; const n = x.coins(u); if (!n) return; x.coinSet([u], 0); x.add(x.B.filter(v => v !== u).slice(0, 2), { ap: n, hp: n }); } },
  E00230: { on: x => { const m = mg(x); if (!m) return; const L = x.B.slice(0, m.lv); x.status(L, '야수화', 2); x.add(L, { ap: 2, hp: 2 }); } },
  E00231: { on: x => { if (!x.su) return; noItem(x, x.B.find(v => !v.item), '크로스보우'); } },
  E00233: { on: x => { const u = x.su; if (!u) return; const at = x.d(u).at, v = x.A.filter(v => x.d(v).at === at).at(-1); if (!v || freeHand(x.foe) < 1) return; const aff = x.d(v).aff, i = handI(x.foe, c => isT(x, c, 'U') && x.card(c).aff !== '없음' && x.card(c).aff !== aff); if (i < 0) return; const h = x.foe.hand[i], t = uSoul(x, v).t; x.me.field[v.slot] = null; if (v.item) x.me.grave.push(v.item); x.addHand(x.foe, { ...v.card, costOv: { a: {}, t } }); if (putW(x, h, 'last')) x.foe.hand[i] = null; } },
  E00234: { on: x => { const u = x.su; if (!u) return; const r = x.d(u).race; if (r === '없음') return; const V = x.A.filter(v => v !== u && v.lv < u.lv && x.d(v).race === r), v = V[0]; const h = maxBy(hcards(x.me).filter(c => isT(x, c, 'U') && x.card(c).race === r), c => lvOf(x, c)); if (!v) return; if (!h) { for (const w of V) killOne(x, w); return; } if (!killOne(x, v)) return;   /* 바꿀 핸드 유닛이 없으면 파괴만(원작은 조건에 맞는 유닛을 모두) */ const i = x.me.hand.indexOf(h), side = u.owner, slot = u.slot, old = u.card; if (u.item) x.S.players[side].grave.push(u.item); x.S.players[side].field[slot] = null; const n = put(x, h, 'empty', false, side); if (n) relocate(x, n, side, slot); x.me.hand[i] = old; } },
  E00235: { on: x => { const u = x.su; if (!u) return; const v = x.B.find(v => v !== u && v.lv >= u.lv); if (!v) return; stunU(x, [u, v]); for (const w of x.B.filter(w => x.stun(w))) if (!(top(x.foe, w.slot) && eName(x, top(x.foe, w.slot)) === '배틀레드드럼')) newE(x, '배틀레드드럼', x.foe, w.slot, 1); } },
  E00237: { on: x => { const o = sc(x); if (o) x.status(x.B.filter(v => x.d(v).aff === '파이레트' && v.lv >= o.lv), '훈련', 3); } },
  E00239: { on: x => { const u = x.su; if (!u || x.d(u).race !== '페어리') return; const n = x.coins(u); if (!n) return; soulPlus(x.me, '숲', n); x.coin(x.B.filter(v => v !== u).slice(0, 1), -n); } },
  E00240: { on: x => { const u = x.su; if (!u) return; const r = x.d(u).race; x.grant([u], '밴딩어택'); if (r !== '없음') x.grant(x.A.filter(v => v !== u && x.d(v).race === r), '연합공격'); } },
  E00241: { on: x => { const u = x.su; if (!u) return; const aff = x.d(u).aff; if (aff === '없음') return; let k = 0; for (const v of x.A) if (v !== u && x.d(v).aff === aff && noItem(x, v, '정의의저울')) k++; const id = nid(x, '정의의저울', 'I'); for (const c of hcards(x.me).filter(c => c.id !== id).slice(0, k)) turn(x, c, id); } },
  E00243: { on: x => { const u = x.su; if (!u || x.d(u).race !== '자이언트' || !x.empty(x.me)) return; sm(x, '브릿지컬렙스', 'front'); sm(x, '시반콜리언', 'front', 1, { side: x.foe.i }); } },
  E00244: { on: x => { const u = x.su; if (!u || !x.B.length) return; const k = x.kind(u), m = Math.max(...x.B.map(v => x.st(v, 'ap'))), n = x.A.length; const F = x.B.filter(v => x.kind(v) === k); x.set(x.A.filter(v => x.kind(v) === k), { ap: m }); x.add(F, { dp: -n }); } },
  E00246: { on: x => { const u = x.su; if (!u) return; const v = maxBy(x.A.filter(v => x.eq(v, '야수')), v => v.lv); if (!v || v === u) return; if (x.eq(u, '야수') && u.owner === x.me.i && u.lv >= v.lv) return; swapPos(x, u, v); stunU(x, [v]); } },
  E00247: { on: x => { const u = x.su; if (!u) return; if (!x.A.some(v => v !== u && x.len(v) === x.len(u) && x.kind(v) === x.kind(u))) return; const [n] = sm(x, '도플갱어', 'front'); if (n) x.equip(n, nid(x, '데스다이스', 'I')); } },
  E00248: { on: x => { const u = x.su; if (u && u.lv < x.mu(x.foe)) x.clone(u, x.foe, 9); } },
  E00249: { on: x => { const m = mg(x); if (!m) return; become(x, m, m.lv < x.B.length ? '파이어월' : '산불'); } },
  E00250: { on: x => { const o = sc(x); if (!o || !isAt(x, o, '불')) return; const n = x.burn(x.me, d => d.t === 'M' && d.at === '불', o.lv); if (n >= 2) sm(x, n === 2 ? '파이어실드' : n === 3 ? '히트웨이브' : '볼케이노', 'front'); } },
  E00252: { on: x => { const m = mg(x); if (!m) return; const t = ms(x, m.card); if (t) x.status(x.B.slice(0, Math.ceil(m.lv / 2)), '중급불안정', t); } },
  E00253: { on: x => { const u = x.su; if (u && x.d(u).aff === '드루이드') sm(x, '퓨리울프', 'last', Math.floor(freeHand(x.me) / 2)); } },
  E00255: { on: x => { const m = mg(x), e = ent(x); if (!m || !e || m.lv > e.keep + 1) return; const n = ms(x, m.card); if (killOne(x, m) && n) e.keep = Math.min(9, e.keep + 1); } },
});
Object.assign(P_, {
  E00157: { on: x => { const u = x.su; if (!u) return; const a = x.A.length, b = x.B.length; for (let i = x.me.grave.length - 1; i >= 0; i--) { const c = x.me.grave[i], d = x.card(c); if (d.t !== 'U' || !(d.eq || []).includes('장비') || ys(x, c) !== a || ms(x, c) !== b) continue; x.me.grave.splice(i, 1); becomeCard(x, u, c); return; } } },
  E00256: { on: x => { const u = x.su; if (!u || !['솔져', '머시너리'].includes(x.d(u).aff)) return; const a = yc(x, u), b = nc(x, u); moveField(x, u, x.me.i, 'last'); x.add(x.A, { ap: a, hp: b }); } },
  E00257: { on: x => { const m = mg(x); if (m && hcards(x.me).length + keep(x) === 6) sm(x, '라비토르', 'next'); } },
  E00258: { on: x => { const m = mg(x); if (!m) return; const n = m.lv; x.add(x.A.filter(u => x.skill(u) === '일반공격'), { ap: n, hp: n }); for (const c of hcards(x.me)) if (isT(x, c, 'U') && (x.card(c).sk || '일반공격') === '일반공격') c.hm = [...(c.hm || []), { s: 'ap', d: n }, { s: 'hp', d: n }]; } },
  E00259: { on: x => { const u = x.su; if (!u) return; const L = x.magics(x.foe); const m = L.find(m => nl(x, m) === x.len(u)) || L.find(m => m.lv === u.lv); if (m) x.kill([m]); } },
  E00260: { on: x => { const u = x.su; if (!u || x.d(u).aff !== '프리스트') return; const n = x.empty(x.me); if (n >= 1 && n <= 4) become(x, u, n <= 2 ? '태양의성투사' : '레인메이커'); } },
  E00261: { on: x => { const u = x.su; if (!u || lastMove(x)) return; if (x.len(u) === 4 || u.lv === 4) x.kill([u]); else copySelf(x, x.me, x.slot + 1); } },
  E00265: { on: x => { const m = mg(x); if (!m) return; const at = cd(x, m).at, L = x.me.back.find(l => x.card(l).at === at); if (!L) return; const n = x.nlen(x.card(L)); x.dropLands(x.me, l => l === L, 1); if (n > nl(x, m)) x.kill([m]); } },
  E00266: { on: x => { const u = x.su; if (!u || x.d(u).aff !== '미스트캐슬') return; stunU(x, [u]); const n = (u.coinEff || u.coin || {}).ap?.n || 0; x.hp(x.B.filter(v => v !== u).slice(0, Math.floor(u.lv / 2)), n); } },
  E00267: { on: x => { const u = x.su; if (!u) return; const aff = x.d(u).aff; if (aff === '없음') return; let n = 0; x.me.hand.forEach((c, i) => { if (c && isT(x, c, 'U') && x.card(c).aff === aff) { x.me.hand[i] = null; n++; } }); for (let i = 0; n > 0 && i < x.me.grave.length; i++) { const c = x.me.grave[i], d = x.card(c); if (c === x.src || d.t !== 'U' || d.aff !== aff) continue; if (!putW(x, c, 'next') && !putW(x, c, 'last')) break; x.me.grave.splice(i, 1); i--; n--; } } },
  E00268: { on: x => { const m = mg(x); if (!m || !isAt(x, m, '숲') || freeHand(x.me) < 1) return; x.side.field[x.slot] = null; x.addHand(x.me, m.card); const i = handI(x.me, c => isT(x, c, 'L') && x.card(c).at === '숲'); if (i >= 0 && x.me.back.length < x.S.opt.backfield) { const L = x.me.hand[i]; x.me.hand[i] = null; x.me.back.push(L); } } },
  E00270: { on: x => { const u = x.su; if (!u || x.d(u).aff !== '로드') return; stunU(x, [u]); const c = hcards(x.me).find(c => isT(x, c, 'U') && x.card(c).aff === '로드' && lvOf(x, c) <= u.lv); if (c) putW(x, copyCard(x, c), 'next'); } },
  E00271: { on: x => { const u = x.su; if (!u || x.d(u).at !== '대지') return; stunU(x, [u]); const k = x.me.back.filter(l => x.card(l).n.includes('사막')).length, n = Math.floor(k / 2); if (n) x.add(x.B.filter(v => v !== u).slice(0, Math.ceil(yc(x, u) / 2)), all3(-n)); const L = x.me.back.find(l => x.card(l).n.includes('사막')); if (L) turn(x, L, nid(x, '깊은동굴', 'L')); } },
  E00272: { on: x => { const u = x.su; if (!u) return; const n = keep(x); x.add([u], { ap: n, hp: n }); x.coin([u], n); } },
  E00273: { on: x => { const u = x.su; if (!u || !x.me.hand[0]) return; const n = uSoul(x, u).a?.빛 || 0; if (n) hsw(x, x.me, 0, mk(x, nid(x, '황금사과', 'I'), { lv: n, cost: { a: { 빛: n }, t: n } })); } },
  E00275: { on: x => { const o = sc(x); if (!o || !slotHas(x, 0)) return; const n = o.lv + (x.me.field[0]?.lv || 0); x.add(x.A.slice(0, 2), { ap: -n, dp: -n }); } },
  E00276: { on: x => { const u = x.su; if (!u || x.d(u).race !== '뱀파이어') return; const n = nc(x, u); x.add([u], { ap: n, hp: n }); give1(x, [u], '격노'); } },
  E00277: { on: x => { const u = x.su; if (u && slotHas(x, 0, d => d.at === '불')) become(x, u, '불소나기'); } },
  E00279: { on: x => { const u = x.su; if (u && slotHas(x, 0) && yc(x, u) >= nc(x, u)) sm(x, '환상놀음', 'front', 1, { side: x.foe.i }); } },
  E00280: { on: x => { const u = x.su; if (!u || !slotHas(x, 0, d => d.at === '물')) return; const n = Math.ceil((x.me.soul.a.물 || 0) / 2); if (n) x.add(x.B.filter(v => v !== u).slice(0, u.lv), { ap: -n }); } },
  E00282: { on: x => { const u = x.su; if (!u || x.d(u).race !== '페어리') return; x.status([u], '데스', 2); const n = keep(x); x.add(x.B.filter(v => v !== u).slice(0, u.lv), { ap: -n, hp: -n }); } },
  E00284: { on: x => { const u = x.su; if (!u || !slotHas(x, 0)) return; for (const P of [x.me, x.foe]) { const e = top(P, 0); if (e && e.keep < 5) e.keep = Math.min(5, e.keep + u.lv); } } },
  E00285: { on: x => { const u = x.su; if (u && slotHas(x, 0) && yc(x, u) >= nc(x, u)) moveField(x, u, x.foe.i, 'last', true); } },
  E00286: { on: x => { const u = x.su; if (!u || !slotHas(x, 0, d => d.at === '대지')) return; const n = x.len(u); x.add([u], { ap: n, hp: n }); rate(x, [u], 0.2); } },
  E00289: { on: x => { const u = x.su; if (!u || !x.eq(u, '야수') || x.d(u).n === '본맘모스') return; const lv = u.lv, n = become(x, u, '본맘모스'); if (n) x.status([n], '훈련', lv); } },
  E00291: { on: x => { const u = x.su; if (!u || !slotName(x, 0, '고블린거주지') || x.d(u).race !== '고블린') return; x.equip(u, nid(x, '라바메이스', 'I')); x.status(x.A.filter(v => x.d(v).race === '고블린'), '코인증여', keep(x) + 1); } },
  E00292: { on: x => { const u = x.su; if (!u || u.lv > x.foe.field.filter(Boolean).length) return; x.grant([u], '자폭공격'); moveField(x, u, x.foe.i, 'front'); } },
  E00293: { on: x => { const u = x.su; if (!u) return; stunU(x, [u]); const n = yc(x, u), c = hcards(x.foe).find(c => !isT(x, c, 'L')); if (!c || !n) return; const at = x.card(c).at, cost = costOf(x, c), lv = lvOf(x, c) + n; c.costOv = { a: { ...cost.a, [at]: (cost.a?.[at] || 0) + n }, t: cost.t + n }; c.lvOv = lv; c.lvPerm = true; } },
  E00294: { on: x => { const u = x.su; if (!u) return; const p = x.B.find(v => v !== u && x.d(v).aff === '파이레트'); if (!p || u.lv <= p.lv) return; x.equip(u, nid(x, '병속의배', 'I')); const c = hcards(x.me).find(c => isT(x, c, 'U') && lvOf(x, c) >= u.lv); if (c) gear(x, c, '병속의배'); } },
  E00295: { on: x => { const u = x.su; if (!u || !x.eq(u, '야수')) return; x.grant([u], '은폐공격'); x.add([u], { dp: x.foe.field.filter(Boolean).length, hp: freeHand(x.me) }); } },
  E00296: { on: x => { const u = x.su; if (!u) return; x.add(x.B.filter(v => v !== u).slice(0, 1), { hp: yc(x, u) }); moveField(x, u, x.me.i, 'last'); } },
  E00297: { on: x => { const u = x.su; if (!u || x.d(u).aff !== '이레제') return; const n = (u.coin || {}).ap?.n || 0; const was = n ? u.st?.find(s => /^(하급|중급|상급)강화$/.test(s.name)) : null, w = was && { n: was.name, t: was.left }; if (n) x.status([u], '하급강화', n); const v = putW(x, mk(x, u.card.id), 'next'); if (v) { give1(x, [v], '일반공격'); if (n) x.status([v], w ? w.n : '하급강화', w ? w.t : n); } } },   // 이미 강화가 있었으면 복사본은 그 강화를 가짐(원작)   // 복사본도 강화를 가진 채로 나옴(원작)
  E00300: { on: x => { const m = mg(x); if (!m || m.lv < keep(x)) return; stunU(x, [m]); sm(x, '샌드트랩', 'empty', Math.floor(m.lv / 2), { side: x.foe.i }); } },
  E00302: { on: x => { const u = x.su; if (!u) return; stunU(x, [u]); const n = x.len(u); if (n === 6) return; const v = x.foe.field[n - 1]; if (v && v !== u) stunU(x, [v]); } },
  E00303: { on: x => { const o = sc(x); if (!o || lastMove(x)) return; moveField(x, o, x.me.i, 'last', true); moveSelf(x, x.side, x.slot + 1); } },
  E00304: { on: x => { const u = x.su; if (!u || x.d(u).race !== '고스트' || x.d(u).n === '포트고스트') return; const lv = u.lv, k = nc(x, u); if (!killOne(x, u)) return; for (const n of sm(x, '포트고스트', 'next', k)) { setBase(n, { ap: lv, hp: lv }); upAdd(x, n, 1 - x.up(n)); } } },
  E00306: { on: x => { const u = x.su; if (!u) return; const dp = x.st(u, 'dp'); if (dp <= 0) return; x.set([u], { dp: 0 }); if (x.raw(u, 'dp') !== 0) return; const n = dp + (uSoul(x, u).a?.불 || 0); x.add([u], { ap: n, hp: n }); } },
  E00307: { on: x => { const m = mg(x); if (m && m.lv >= 3) m.lv = 1; } },
  E00309: { on: x => { const o = sc(x); if (!o || lastMove(x)) return; const u = x.su, n = u ? (x.eq(u, '야수') ? 3 : x.eq(u, '장비') ? 2 : x.eq(u, '마법') ? 1 : 0) : 0; if (n) x.add([u], all3(-n)); else copySelf(x, x.me, x.slot + 1); } },
  E00310: { on: x => { const u = x.su; if (!u) return; const n = (u.st || []).reduce((a, s) => a + (s.left === Infinity ? 9 : Math.max(0, s.left)), 0); if (n) x.hp([u], n); else if (!(u.st || []).length) x.status([u], '하급중독', 3); } },
  E00311: { on: x => { const u = x.su; if (!u || !x.eq(u, '장비')) return; x.equip(u, nid(x, '돌진의깃발', 'I')); sm(x, '성벽돌파', 'front'); } },
  E00312: { on: x => { const u = x.su; if (!u || x.d(u).aff !== '길단') return; const n = Math.max(0, x.len(u) - 2); x.add([u], { dp: n, hp: n }); x.grant(x.B.filter(v => v !== u), '관통공격'); } },
  E00313: { on: x => { const o = sc(x); if (o && isAt(x, o, '대지') && o.lv === (x.me.soul.a.대지 || 0)) { if (o.kind === 'U') putW(x, mk(x, o.card.id), 'next'); else sm(x, cd(x, o).n, 'next'); } } },
  E00314: { on: x => { const m = mg(x); if (!m) return; const at = cd(x, m).at, n = x.me.soul.a[at] || 0; if (!n) return; x.me.soul.a[at] = 0; x.me.soul.t -= n; neutralNext(x.foe, Math.floor(n / 2)); } },
  E00316: { on: x => { const u = x.su; if (!u) return; const n = Math.min(5, uSoul(x, u).a?.빛 || 0); if (n) x.add(x.B.filter(v => v !== u).slice(0, 2), { ap: -n, dp: -n }); } },
  E00317: { on: x => { const u = x.su, L = x.B.filter(v => v !== u); if (!u || !L.length || u.lv >= Math.max(...L.map(lvF))) return; x.equip(u, nid(x, '데스봄', 'I')); const v = x.foe.field[freeHand(x.foe) - 1]; if (v && v.kind === 'U' && x.d(v).race === '뱀파이어') x.equip(v, nid(x, '흡혈귀의관', 'I')); } },
  E00318: { on: x => { const u = x.su; if (!u) return; const c = hcards(x.foe).find(c => isT(x, c, 'U') && lvOf(x, c) >= u.lv); if (!c) return; const lv = lvOf(x, c); if (putW(x, c, 'front', { side: x.foe.i })) { x.foe.hand[x.foe.hand.indexOf(c)] = null; neutralNext(x.me, lv); } } },
  E00319: { on: x => { const u = x.su; if (u) x.add([u], all3(-2)); else if (mg(x) && !lastMove(x)) copySelf(x, x.me, x.slot + 1); } },
  E00320: { on: x => { const u = x.su; if (!u || x.d(u).at !== '불') return; x.equip(u, nid(x, '불의봉인구', 'I')); const n = uSoul(x, u).a?.불 || 0; if (!n) return; for (const v of x.B.filter(v => v !== u).slice(0, freeHand(x.me))) { if (v.lvBack == null) v.lvBack = v.lv; v.lv = Math.max(Math.min(1, v.lv), v.lv - n); } } },
  E00321: { on: x => { const u = x.su, m = x.magics(x.foe).find(m => m !== sc(x)); if (!u || !m) return; if (u.lv >= m.lv) { if (killOne(x, m)) stunU(x, [u]); } else x.kill([u]); } },
  E00322: { on: x => { const u = x.su; if (!u || x.d(u).at !== '물') return; const a = x.foe.field[0], b = x.foe.field[1], spec = { ap: 0 }; if (a) spec.dp = ms(x, a.card); if (b) spec.hp = 2 * b.lv; x.set([u], spec); } },
  E00323: { on: x => { const u = x.su; if (!u || x.d(u).at !== '숲' || !x.eq(u, '장비')) return; const L = sm(x, '카타레즈', 'next', Math.floor(x.coins(u) / 2)); if (L.length) neutralNext(x.me, -L.length); } },
  E00324: { on: x => { const u = x.su; if (!u) return; const n = x.back(x.foe, '꽃밭'); if (u.lv <= n) { x.hp(x.A.slice(0, 2), n); const L = x.foe.back.find(l => x.card(l).n !== '꽃밭'); if (L) turn(x, L, nid(x, '꽃밭', 'L')); } else { const L = x.foe.back.find(l => x.card(l).n === '꽃밭'); if (L) turn(x, L, nid(x, '넝쿨숲', 'L')); } } },
  E00325: { on: x => { const u = x.su; if (!u || x.d(u).at !== '금속') return; const a = x.st(u, 'ap'), h = x.st(u, 'hp'); x.add(x.B.filter(v => v !== u && v.lv === u.lv), { ap: -a, hp: -h }); } },
  // 슬롯 유닛에서 지운 상태 수 = 양쪽 필드에서 각각 앞에서부터 상태를 전부 지울 유닛 수(원작)
  E00326: { on: x => { const u = x.su; if (!u || !u.st?.length) return; const n = clearSt(u).length; for (const L of [x.A, x.B]) for (const v of L.filter(v => v !== u && v.st?.length).slice(0, n)) clearSt(v); } },
  E00327: { on: x => { const u = x.su, v = x.foe.field[0]; if (u && x.d(u).at === '대지' && x.eq(u, '장비') && v && v.kind === 'U' && v !== u) stunU(x, [v]); } },
  E00328: { on: x => { const m = mg(x); if (!m) return; const n = [...x.A, ...x.B].filter(v => x.d(v).aff === '샌드').length, lv = m.lv; if (lv > n || !killOne(x, m)) return; for (let i = 0; i < Math.ceil(lv / 2); i++) x.newLand(x.me, '모래언덕'); } },
  E00330: { on: x => { const u = x.su; if (!u) return; for (const v of x.A.slice(0, nc(x, u))) { const a = x.st(v, 'ap'), d = x.st(v, 'dp'), h = x.st(v, 'hp'); if (a === h || d === h) continue; x.add([v], { ap: -Math.abs(a - h), dp: -Math.abs(d - h) }); x.symbol([v], 'ap=▼'); x.symbol([v], 'dp=▼'); } } },
  E00331: { on: x => { const m = mg(x); if (!m || m.lv === 3) return; become(x, m, m.lv <= 2 ? '다크배트킹' : '리프배트'); const L = x.foe.back.find(l => { const p = x.card(l).prod; return p && p.t >= 1; }); if (L) turn(x, L, nid(x, '해골묘지', 'L')); } },
  E00334: { on: x => { const u = x.su; if (!u || lastMove(x)) return; const d = x.st(u, 'dp'); x.add(x.A.slice(0, yc(x, u)), { ap: d, hp: d }); copySelf(x, x.me, x.slot + 1); } },
  E00335: { on: x => { const m = mg(x); if (m) x.status(x.A.slice(0, Math.ceil(m.lv / 2)), '하급빙결', keep(x) + 1); } },
  E00336: { on: x => { const m = mg(x); if (!m || freeHand(x.me) < 1) return; x.side.field[x.slot] = null; x.addHand(x.me, m.card); x.add(x.A.slice(0, 2), { ap: m.lv, hp: m.lv }); } },
  E00337: { on: x => { if (lastMove(x)) return; if (x.su) x.status([x.su], '중급중독', keep(x)); copySelf(x, x.foe, x.slot + 1); } },
  E00338: { on: x => { const u = x.su; if (!u) return; stunU(x, [u]); const n = x.len(u), L = x.foe.back.find(l => x.nlen(x.card(l)) === n); if (L) x.dropLands(x.foe, l => l === L, 1); neutralNext(x.foe, 2); } },
  E00339: { on: x => { const u = x.su; if (!u || x.d(u).at !== '금속' || !u.item) return; const v = x.side.field.slice(x.slot + 1).find(v => v && v.kind === 'U' && x.d(v).at === '금속'); if (!v) return; setBase(v, { ap: x.raw(u, 'ap'), dp: x.raw(u, 'dp'), hp: x.st(u, 'hp') }); stunU(x, [u, v]); } },
  E00340: { on: x => { const u = x.su; if (!u || lastMove(x)) return; stunU(x, [u]); const k = x.kind(u), v = x.B.find(v => v !== u && v.lv === u.lv && x.kind(v) === k); if (v && killOne(x, v)) moveSelf(x, x.foe, 0); } },
  E00341: { on: x => { const m = mg(x); if (!m || !isAt(x, m, '대지')) return; stunU(x, [m]); sm(x, '골든라이언', 'next', Math.ceil((costOf(x, m.card).a?.대지 || 0) / 2)); } },
  E00342: { on: x => { const m = mg(x); if (!m) return; const from = m.slot; if (!moveField(x, m, x.me.i, 'last', true)) return; const d = Math.abs(m.slot - from); if (d) x.add(x.A.slice(0, 1), { ap: d, hp: d }); } },
  E00343: { on: x => { const u = x.su; if (!u) return; stunU(x, [u]); x.me.lp += Math.floor(x.len(u) / 2); neutralNext(x.me, -u.lv); } },
  E00344: { on: x => { const m = mg(x); if (!m) return; const h = hcards(x.me).length, L = x.A.slice(0, freeHand(x.me)); x.add(L, { dp: Math.floor(h / 2), hp: h }); x.symbol(L, 'dp=▼'); x.symbol(L, 'hp=▼'); } },
  E00345: { on: x => { const u = x.su; if (!u || x.d(u).at !== '암흑' || !slotName(x, 1, '쌍둥이섬')) return; const v = putW(x, mk(x, u.card.id), 'last'); const n = x.empty(x.me); if (v && n) x.status([v], '데스', n); } },
  E00346: { on: x => { const u = x.su; if (!u || !slotName(x, 0, '죽음의동상')) return; const n = yc(x, u); if (n) x.add(x.B.filter(v => v !== u).slice(0, x.empty(x.me)), { ap: -n, dp: -n }); } },
  E00347: { on: x => { const u = x.su; if (u && slotName(x, 1, '파수의종') && x.d(u).at === '불') become(x, u, '파이어링'); } },
  E00348: { on: x => { const u = x.su; if (!u || !slotName(x, 0, '진군의길')) return; const n = (u.coin || {}).dp?.n || 0, L = x.B.filter(v => v !== u); if (!n) return; if (L[0]) x.add([L[0]], { ap: -n, hp: -n }); if (L[1]) x.add([L[1]], { ap: -n, dp: -n }); } },
  E00349: { on: x => { const m = mg(x); if (!m || !slotName(x, 1, '파이레트키') || freeHand(x.me) < 1) return; const lv = m.lv, c = m.card, at = x.card(c).at, cost = costOf(x, c); x.side.field[x.slot] = null; x.addHand(x.me, { ...c, lvOv: lvOf(x, c) + 1, lvPerm: true, costOv: { a: { ...cost.a, [at]: (cost.a?.[at] || 0) + 1 }, t: cost.t + 1 } }); sm(x, '눈보라', 'front', lv); } },
  E00350: { on: x => { const u = x.su; if (!u || !slotName(x, 0, '용의암초') || x.d(u).at !== '물') return; const n = Math.abs(x.len(u) - x.empty(x.foe)); if (!n) return; x.add(x.A.slice(0, 1), { ap: n, hp: n }); x.add(x.B.slice(0, 1), { ap: -n, hp: -n }); } },
  E00351: { on: x => { const u = x.su; if (!u || !slotName(x, 1, '고목의휴식처') || x.d(u).at !== '숲') return; become(x, u, '플라워샤워'); const [n] = sm(x, '엘프메이지', 'next'); if (n) x.status([n], '하급강화', 3); } },
  E00352: { on: x => { const u = x.su; if (!u || !slotName(x, 0, '하프포레스트') || x.d(u).at !== '숲') return; const n = Math.ceil((uSoul(x, u).a?.숲 || 0) / 2); if (n) x.add(x.A, { ap: n, hp: n }); } },
  E00354: { on: x => { const u = x.su; if (!u || !slotName(x, 0, '샤른토의상징') || x.d(u).at !== '금속') return; const L = x.A.slice(0, 2); x.symbol(L, 'ap=▲'); x.add(L, { ap: 1, hp: 1 }); } },
  E00355: { on: x => { const u = x.su; if (!u || !slotName(x, 1, '게르') || x.d(u).at !== '대지') return; const L = x.A.slice(0, 2); x.status(L, '코인증여', 2); x.status(L, '중급강화', 2); } },
  E00356: { on: x => { const u = x.su; if (!u || !slotName(x, 0, '황폐의숲') || x.d(u).at !== '대지') return; const n = u.lv, L = x.B.filter(v => v !== u); if (L[0]) x.add([L[0]], { ap: -n, dp: -n }); if (L[1]) x.add([L[1]], { ap: -n }); } },
  E00357: { on: x => { const u = x.su; if (!u || !slotName(x, 1, '세알강의실') || x.len(u) < hcards(x.me).length) return; sm(x, '참전', 'front'); sm(x, '참전', 'front', 1, { side: x.foe.i }); } },
  E00358: { on: x => { const u = x.su; if (!u || !slotName(x, 0, '현자의홀') || x.d(u).at !== '빛') return; x.add(x.A.slice(0, 2), { ap: v => Math.abs(x.st(v, 'ap') - x.st(v, 'hp')), hp: v => Math.abs(x.st(v, 'ap') - x.st(v, 'hp')) }); } },
  E00359: { on: x => { if (x.su) x.kill([x.su]); else { const m = mg(x); if (m) sm(x, cd(x, m).n, 'next'); } } },
  E00362: { on: x => { const m = mg(x); if (!m) return; const n = nl(x, m); x.add(x.A.slice(0, m.lv), { ap: n, dp: Math.ceil(n / 2) }); } },
  E00363: { on: x => { const u = x.su; if (!u) return; x.status([u], '하급빙결', 3); const n = x.len(u), c = hcards(x.me).find(c => (isT(x, c, 'U') || isT(x, c, 'M')) && x.card(c).at === '물' && lvOf(x, c) === n); if (c && putW(x, c, 'next')) x.me.hand[x.me.hand.indexOf(c)] = null; } },
  E00364: { on: x => { const u = x.su; if (!u || lastMove(x)) return; const n = hcards(x.foe).length; if (n) x.add([u], all3(-n)); copySelf(x, x.foe, 0); } },
  E00365: { on: x => { const u = x.su; if (!u) return; const all_ = x.eq(u, '만능'), give_ = n => x.status([u], n, 3); if (all_ || x.eq(u, '장비')) give_('중급강화'); if (all_ || x.eq(u, '마법')) give_('코인증여'); if (all_ || x.eq(u, '야수')) give_('중급행운'); if (all_) burnE(x, ent(x)); } },
  E00366: { on: x => { const u = x.su; if (!u || x.d(u).race !== '웜' || !noSym(u, 'dp')) return; x.symbol([u], 'dp=▲'); x.grant([u], '탈피공격'); } },
  E00368: { on: x => { const u = x.su; if (u) x.status([u], '중급블라인드', 3); else if (mg(x) && !lastMove(x)) copySelf(x, x.me, x.slot + 1); } },
  E00369: { on: x => { const m = mg(x); if (!m || !isAt(x, m, '대지')) return; const lv = m.lv; if (killOne(x, m)) x.status(sm(x, '샌드스콜피온', 'next', lv), '중급강화', lv); } },
  E00370: { on: x => { const m = mg(x); if (!m) return; stunU(x, [m]); x.status(x.A.slice(0, 2), '중급블라인드', 1); } },
  E00371: { on: x => { const u = x.su; if (!u || !(uSoul(x, u).a?.빛 > 0)) return; x.burn(x.me, () => true, 5); const [c] = takeTop(x, x.me, d => d.t === 'M' && d.at === '빛'); if (!c) return; const n = becomeCard(x, u, c); if (n) stunU(x, [n]); } },
  E00372: { on: x => { const u = x.su; if (!u || !x.eq(u, '마법') || !noSym(u, 'dp')) return; symP(x, u, 'dp', '▲'); x.status([u], '하급강화', 3); x.status([u], '중급생명회복', 3); } },
  E00373: { on: x => { const u = x.su; if (!u || lastMove(x) || x.d(u).at !== '암흑') return; x.status([u], '광폭화', 2); const s = x.me.ench.findIndex((st, i) => i > x.slot && !st.length); if (s >= 0) copySelf(x, x.me, s); } },
  E00374: { on: x => { const u = x.su; if (u) x.status([u], '하급중독', 3); else if (mg(x) && !lastMove(x)) moveSelf(x, x.me, x.slot + 1); } },
});
Object.assign(P_, {
  E00378: { on: x => { const u = x.su; if (!u || lastMove(x)) return; if (x.d(u).at === '물') { x.status([u], '하급강화', 3); x.status([u], '중급생명회복', 3); moveSelf(x, x.foe, 1); } else { x.status([u], '질식', 2); copySelf(x, x.me, x.slot + 1); } } },
  E00379: { on: x => { const n = keep(x); if (mg(x)) x.status(x.B.slice(0, n), '하급중독', 1); else if (x.su) x.status(x.A.slice(0, n), '중급생명회복', 1); } },
  E00382: { on: x => { if (!x.su || lastMove(x)) return; let n = 0; for (const e of below(x)) { n += e.keep; burnE(x, e); } if (n) x.hp(x.B.filter(v => v !== x.su).slice(0, 1), n); moveSelf(x, x.foe, 0); } },
  E00383: { on: x => { const u = x.su; if (!u || lastMove(x) || !killOne(x, u) || keep(x) <= 1) return; copySelf(x, x.foe, 0); copySelf(x, x.foe, 1); } },
  E00384: { on: x => { const u = x.su; if (!u || lastMove(x) || x.d(u).at !== '대지') return; x.status([u], ['중급강화', '코인증여', '중급행운', '훈련'][Math.floor(x.S.rng.next() * 4)], 3); copySelf(x, x.side, x.slot - 1); copySelf(x, x.side, x.slot + 1); } },
  E00385: { on: x => { const o = sc(x); if (!o) return; const n = keep(x) - o.lv; if (n > 0) x.kill([...x.A, ...x.B].filter(u => u.lv >= n)); } },
  E00386: { on: x => { const m = mg(x); if (!m) return; const n = keep(x) + m.lv, c = hcards(x.foe).find(c => isT(x, c, 'M') && lvOf(x, c) <= n); if (c && putW(x, c, 'front', { side: x.foe.i })) x.foe.hand[x.foe.hand.indexOf(c)] = null; } },
  E00387: { on: x => { if (lastMove(x)) return; const m = mg(x); if (m) { const n = become(x, m, '레이스'); if (n) x.status([n], '하급행운', 3); } else if (x.su && x.d(x.su).n !== '레이스') moveSelf(x, x.foe, 0); } },
  E00389: { on: x => { const m = mg(x); if (!m || lastMove(x)) return; const n = m.lv + keep(x); if (freeHand(x.me) > 0) { x.side.field[x.slot] = null; x.addHand(x.me, m.card); } const v = x.putAt(x.side, x.slot, nid(x, '불의정령', 'U')); if (v) setBase(v, { ap: n, hp: n }); moveSelf(x, x.me, x.slot + 1); } },
  E00390: { on: x => { const n = keep(x) + 1; if (mg(x)) x.hp(x.B.slice(0, 1), n); else if (x.su) x.add([x.su], { ap: n }); } },
  E00392: { on: x => { const u = x.su; if (!u || x.d(u).at !== '물') return; stunU(x, [u]); const k = uSoul(x, u), n = Object.values(k.a || {}).reduce((a, b) => a + b, 0), m = Math.max(0, k.t - n); if (!m) return; u.soulOv = { a: { ...k.a }, t: n }; delete u.neutralAdd; upAdd(x, u, -Math.min(m, x.up(u))); } },
  E00393: { on: x => { const u = x.su; if (!u || lastMove(x) || x.d(u).at !== '숲' || !x.eq(u, '장비')) return; x.equip(u, nid(x, '플라워소드', 'I')); moveSelf(x, x.me, x.slot + 1); } },
  E00394: { on: x => { const u = x.su; if (u && slotHas(x, 0) && x.d(u).n !== '버터플라이맨') become(x, u, '버터플라이맨'); } },
  E00395: { on: x => { const u = x.su; if (!u || lastMove(x)) return; x.status([u], '만취', keep(x)); moveSelf(x, x.foe, x.slot + 1); } },
  E00397: { on: x => {
    const u=x.su;
    if (!u || x.d(u).at!=='대지') return;
    const colored=x.colored(u), up=x.up(u);
    const next=Object.values(x.colors(u)).filter(n=>n>0).length>1?1:colored;
    x.add([u],{dp:-colored});
    u.lv=up+next;
    u.soulOv={a:up?{대지:up}:{},t:u.lv};
    delete u.neutralAdd;
    upAdd(x,u,next-up);
    u.upNcs=true;
  } },
  E00398: { on: x => { const u = x.su; if (u && x.d(u).at === '대지' && x.eq(u, '장비')) become(x, u, '케이브콩'); } },
  E00399: { on: x => { const o = sc(x); if (!o) return; const P = (o.lv + keep(x)) % 2 ? x.me : x.foe, v = P.field.find(Boolean); if (v) x.kill([v]); } },
  E00401: { on: x => { const n = keep(x); if (x.su) x.add([x.su], { hp: -(n + 2) }); else if (mg(x)) x.add(x.B.slice(0, 1), { ap: -n }); } },
  E00402: { on: x => { const u = x.su; if (!u || x.d(u).aff !== '위치') return; const n = keep(x); if (n > 0) x.status(x.B.filter(v => v !== u).slice(0, n + 1), '야수화', n); } },
  E00403: { on: x => { const u = x.su; if (!u) return; stunU(x, [u]); const n = x.up(u); let k = 0; for (const c of hcards(x.me)) { if (k >= n) break; toss(x, x.me, c); k++; } if (k) sm(x, '저주의문신', 'empty', k); } },
  E00404: { on: x => { const u = x.su; if (!u) return; const n = x.up(u); if (!n) return; neutralNext(x.me, n); neutralNext(x.foe, -Math.ceil(n / 2)); } },
  E00406: { on: x => { const u = x.su; if (!u || [...x.A, ...x.B].some(v => v !== u && v.lv >= u.lv)) return; x.grant(x.B.filter(v => v !== u && v.lv <= keep(x)), '일반공격'); x.add([u], { dp: 1 }); } },
  E00407: { on: x => { const n = keep(x) + 1; if (x.su) x.status([x.su], '하급분노', n); else { const m = mg(x); if (m) x.status(x.B.slice(0, m.lv), '하급중독', n); } } },
  E00409: { on: x => { const u = x.su; if (!u || !hasSkill(x, u)) return; const id = nid(x, '임페리얼드럼', 'I'); x.equip(u, id); const n = x.S.cards[id].lv || 0; x.add(x.A.slice(0, 2), { ap: -n, hp: -n }); } },
  E00410: { on: x => { const m = mg(x); if (m) x.add(x.A.slice(0, 1), all3(-m.lv)); else if (x.su) x.add(x.B.filter(v => v !== x.su).slice(0, 1), { ap: -x.su.lv, dp: -x.su.lv }); } },
  E00412: { on: x => { const u = x.su; if (!u || lastMove(x) || x.d(u).aff !== '사막왕국') return; const n = keep(x) + 1; x.status([u], '훈련', n); x.status([u], '코인증여', n); x.add(x.B.filter(v => v !== u).slice(0, 1), { ap: -n, dp: -n }); moveSelf(x, x.me, 1); } },
  E00414: { on: x => { const m = mg(x), u = x.su; if (m) x.add(x.B.slice(0, 1), { dp: -m.lv }); else if (u) x.hp(x.B.filter(v => v !== u).slice(0, 1), x.up(u)); } },
  E00416: { on: x => { const u = x.su; if (!u) return; const n = Math.abs(x.st(u, 'ap')); x.set([u], { ap: 0 }); const k = n - Math.abs(x.st(u, 'ap')); if (k > 0) x.add(x.B.filter(v => v !== u).slice(0, 2), { ap: k }); } },
  E00418: { on: x => { const m = mg(x); if (!m) return; const n = nl(x, m), lv = m.lv, id = nid(x, '피닉스', 'U'), at = x.S.cards[id].at; const u = becomeCard(x, m, mk(x, id, { lv, cost: { a: { [at]: lv }, t: lv } })); if (u) { setBase(u, { ap: n, hp: n }); setLv(u, lv); upAdd(x, u, -x.up(u)); } } },
  E00420: { on: x => { const u = x.su; if (!u || x.d(u).race !== '리자드') return; x.clone(u, x.side, u.slot + 1); x.status([u], '중급불안정', 2); } },
  E00421: { on: x => { const u = x.su; if (!u || x.d(u).at !== '숲' || !(x.eq(u, '장비') || x.eq(u, '마법'))) return; x.add([u], all3(x.len(u) - 1)); x.status([u], '데스', 1); } },
  E00423: { on: x => { const u = x.su, m = x.magics(x.foe)[0]; if (!u || !m || x.d(u).at !== '금속' || !x.eq(u, '장비') || m.lv >= Math.ceil(u.lv / 2)) return; const lv = m.lv; if (killOne(x, m)) neutralNext(x.foe, lv); } },
  E00424: { on: x => { const o = sc(x); if (!o || !isAt(x, o, '금속')) return; if (o.kind === 'U') x.add([o], all3(1)); else x.add(x.B.slice(0, 1), { ap: -2, dp: -2 }); } },
  E00425: { on: x => { const u = x.su; if (!u || !x.eq(u, '장비')) return; const c = hcards(x.me).find(c => isT(x, c, 'U') && x.card(c).aff === '헬시리온'); if (c) x.hp(x.foe.field.slice(0, 2).filter(v => v && v.kind === 'U'), lvOf(x, c)); } },
  E00426: { on: x => { const u = x.su; if (!u) return; const n = x.len(u), coin = { ...u.coin }; for (const k of S3) if (coin[k]) coin[k] = { ...coin[k], n: 1, per: k === 'dp' ? coin[k].per : coin[k].per + n }; u.coin = coin; } },
  E00427: { on: x => { const o = sc(x); if (!o) return; const lv = o.lv; if (o.kind === 'M') { if (lv > x.B.filter(v => x.d(v).at === '빛').length) return; if (cd(x, o).n !== '아내의기도') become(x, o, '아내의기도'); } else stunU(x, [o]); neutralNext(x.me, lv); } },
  E00428: { on: x => { const u = x.su; if (!u || !(uSoul(x, u).a?.빛 > 0)) return; become(x, u, '행운의증표'); sm(x, '골든램', 'last'); } },
  E00429: { on: x => { if (!mg(x)) return; const L = [...x.A, ...x.B], h = hcards(x.foe).length; if (!L.length || h < x.A.length || h < x.B.length) return; const mine_ = x.A.length; x.kill(L); const dead = L.filter(v => !x.live(v)).length; x.burn(x.foe, () => true, dead);   // 소각 = 게임에서 빠짐
     x.me.lp += L.slice(0, mine_).filter(v => !x.live(v)).length; } },
  E00431: { on: x => { const u = x.su; if (!u) return; stunU(x, [u]); const y = yc(x, u), m = nc(x, u); if (!m) return; x.add(x.B.filter(v => v !== u).slice(0, y), { ap: -m, hp: -m }); x.add(x.A, { ap: -m }); } },
  E00432: { on: x => { const u = x.su; if (!u || x.d(u).race !== '뮤턴트') return; x.add([u], { ap: x.len(u) }); x.addHand(x.me, mk(x, nid(x, '오르그', 'U'))); } },
  E00433: { on: x => { const u = x.su; if (!u || x.d(u).at !== '물') return; neutralNext(x.me, yc(x, u)); neutralNext(x.foe, -nc(x, u)); } },
  E00434: { on: x => { const u = x.su; if (!u || lastMove(x) || x.d(u).aff !== '파이레트') return; if (x.up(u) > 0) upAdd(x, u, -1); sm(x, '맘몬', 'last'); moveSelf(x, x.me, x.slot + 1); } },
  E00436: { on: x => { const u = x.su; if (!u || x.d(u).race !== '독') return; x.status([u], '광폭화', 2); if (freeHand(x.me) < 1) return; const lv = u.lv; x.side.field[u.slot] = null; if (u.item) x.S.players[u.owner].grave.push(u.item); x.addHand(x.me, u.card); const n = x.A.filter(v => x.d(v).race === '독').length; if (n) x.add(x.B.slice(0, Math.ceil(lv / 2)), { ap: -n, dp: -n }); } },
  E00437: { on: x => { const u = x.su; if (!u) return; const i = handI(x.foe, c => isT(x, c, 'I')); if (i < 0) return; const lv = lvOf(x, x.foe.hand[i]); x.foe.hand[i] = mk(x, u.card.id, { lv, cost: { a: {}, t: lv } }); } },
  E00439: { on: x => { const o = sc(x); if (!o) return; const lv = o.lv; if (!killOne(x, o)) return; const n = Math.min(6, x.back(x.me, '바위지대') + 1); for (const v of sm(x, '바위정령', 'next', Math.ceil(lv / 2))) setBase(v, { ap: n, hp: n }); } },
  E00440: { on: x => { const u = x.su; if (!u || x.d(u).aff !== '샌드') return; const n = x.coins(u); if (freeHand(x.me)) { x.side.field[u.slot] = null; if (u.item) x.S.players[u.owner].grave.push(u.item); x.addHand(x.me, u.card); } const v = x.B.find(v => v.lv <= n); if (!v) return; x.status([v], '데스', 1); moveField(x, v, x.me.i, 'front'); } },
  E00441: { on: x => { const o = sc(x); if (!o) return; const lv = o.lv; killOne(x, o); const v = x.foe.field.find(v => v && nl(x, v) === lv); if (v && moveField(x, v, x.me.i, 'last', true)) moveSelf(x, x.foe, 0); } },
  E00442: { on: x => { const u = x.su; if (!u || x.d(u).aff !== '가드') return; stunU(x, [u]); const v = x.B.find(v => v !== u && v.lv < u.lv); if (v) x.kill([v]); } },
});

export default P_;
