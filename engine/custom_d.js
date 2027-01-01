// D조: 인첸트 카드(E00443~E00816). 공용 함수는 이 파일 안에 둠(import 없음 — custom.js에 그대로 병합 가능)
// 발동할 때마다 on(x), 유지턴이 0이 될 때 end(x). x.su 슬롯 유닛, x.slot 칸, x.side 깔린 편
const K3 = ['ap', 'dp', 'hp'];
const AH = ['ap', 'hp'];
const eqv = (v, k = K3) => Object.fromEntries(k.map(s => [s, v]));
const tot = (L, f) => L.reduce((n, u) => n + f(u), 0);
const cid = (x, name, t) => { const r = x.idOf(name, t); if (!r) throw new Error('없는 카드 ' + name); return r; };
// ---- 슬롯·카드 정보 ----
const sc = x => x.side.field[x.slot] || null;                         // 슬롯 카드(유닛 또는 마법)
const mg = x => { const c = sc(x); return c && c.kind === 'M' ? c : null; };
const cd = (x, o) => x.S.cards[(o.card || o).id];
const ent = x => x.side.ench?.[x.slot]?.find(e => e.card === x.src) || null;
const keep = x => Math.max(0, ent(x)?.keep ?? 0);                      // 남은 유지턴(이번 턴 감소 전)
const skillHas = (x, u, ...names) => x.skill(u).split('/').some(s => names.includes(s));
const cost = (x, c) => c.costOv || x.card(c).cost || { a: {}, t: x.card(c).lv || 0 };
const colOf = a => Object.values(a || {}).reduce((n, v) => n + v, 0);
const lvOf = (x, c) => c.lvOv ?? x.card(c).lv ?? 0;
const soul = (x, u) => { const k = u.soulOv || (u.ncs ? { a: {}, t: cd(x, u).cost?.t || 0 } : u.card.costOv || cd(x, u).cost) || { a: {}, t: 0 }; return { a: { ...k.a }, t: k.t + (u.neutralAdd || 0) }; };
const col = (x, u) => colOf(soul(x, u).a);
const neu = (x, u) => Math.max(0, soul(x, u).t - col(x, u));
const setSoul = (u, a, t) => { u.soulOv = { a, t }; delete u.neutralAdd; };
const upk = (x, u) => Math.max(0, (cd(x, u).up || 0) + (u.upd || 0) - (u.handUp || 0));
const setLv = (x, u, n) => { const c = u.soulOv || x.S.cards[u.card.id].cost || { a: {}, t: 0 }; u.soulOv = { a: { ...c.a }, t: c.t + n }; u.lv += n; u.card.lvOv = u.lv; u.card.lvPerm = true; };   // 바꿀 유소울이 없으면 무소울만 늘어 레벨도 오름
const addUp = (x, u, n) => { if (!x.live(u)) return; const cur = upk(x, u); u.upd = (u.upd || 0) + Math.max(0, cur + n) - cur; };
const prodNeu = d => d.prod ? d.prod.t : 0;
const isDual = d => !!d && d.t !== 'L' && Object.values(d.cost?.a || {}).filter(v => v > 0).length >= 2;
const sync = x => x.toBack([]);                                        // 상성·오라 다시 계산
// ---- 능력치 ----
const perm = (x, L, spec) => x.addT(L, spec, 'permanent');
const setBase = (u, o) => { Object.assign(u.base, o); };
const reap = (x, u) => { if (x.live(u) && x.S && x.st(u, 'hp') <= 0) x.vanish([u]); };
export const symNow = (u, k) => { for (let i = u.mods.length - 1; i >= 0; i--) if (u.mods[i].s === 'sym:' + k) return u.mods[i].sym; const s = u.sym?.[k] || u.synSym?.[k] || ''; return s && u.mods.some(m => m.s === 'symrm:' + k && m.syms.includes(s)) ? '' : s; };
const addSym = (x, u, k, sym, until = 'turn') => { const v = x.raw(u, k); u.mods = u.mods.filter(m => m.s !== 'sym:' + k); u.mods.push({ s: 'sym:' + k, sym, v, until, src: x.src?.id }); };
const rmSym = (x, u, syms, effects = false) => { for (const k of K3) { if (effects) u.mods = u.mods.filter(m => !(m.s === 'sym:' + k && syms.includes(m.sym))); u.mods.push({ s: 'symrm:' + k, syms, until: 'perm', src: x.src?.id }); } };
const coinAll = (u, f) => { u.coin = Object.fromEntries(K3.map(k => [k, u.coin?.[k] ? f(u.coin[k], k) : null])); };
const clearSt = u => { const n = u.st?.length || 0; if (n) { u.st = []; u.mods = u.mods.filter(m => !m.forget); } return n; };
const grant = (x, u, name, turns = Infinity) => { if (!u || !x.live(u)) return; x.grant([u], name); if (u.gsk?.name === name) u.gsk.left = turns; };
const stunU = (x, u) => { if (!u || !x.live(u)) return; if (u.kind === 'U') x.status([u], '행동불능', 1); else u.acted = true; };
// ---- 필드·핸드 이동 ----
const room = (F, at) => at >= 0 && at < F.length && F.findIndex((v, i) => !v && i >= at) >= 0;
// at 칸에 넣고 뒤 카드는 한 칸씩 밀림
function insert(F, o, at) { const end = F.findIndex((v, i) => !v && i >= at); for (let i = end; i > at; i--) { F[i] = F[i - 1]; if (F[i]) F[i].slot = i; } F[at] = o; o.slot = at; }
const target = (x, F, where) => where === 'next' ? x.slot + 1 : where === 'front' ? 0 : where === 'last' ? F.findLastIndex(Boolean) + 1 : F.findIndex(v => !v);
// 카드 만들어 놓기. what = 이름 또는 ID, where = next(인첸트 칸 다음)·last·front·empty
function born(x, what, where = 'next', o = {}) {
  const side = o.side ?? x.me.i, F = x.S.players[side].field, byId = /^[A-Z]\d{5}$/.test(what);
  const name = byId ? x.S.cards[what].n : what, unit = byId ? x.S.cards[what].t === 'U' : !!x.idOf(name, 'U');
  const id = byId ? what : cid(x, name, unit ? 'U' : 'M');
  const free = F.findIndex(v => !v); if (free < 0) return null;
  if (where === 'front' ? false : !room(F, target(x, F, where))) return null;
  let u;
  // Last-position creation must not insert next to the active enchant first.
  if (unit && side === x.me.i) u = x.summonAt(id, where === 'last' ? 'last' : 'next');
  else { x.make(name, 'empty', 1, false, side, unit ? id : undefined); u = F[free]; if (u && u.card.id !== id) { x.morphTo(u, id); u = F[free]; } }
  if (!u || !x.live(u)) return null;
  if (where !== 'empty') { F[u.slot] = null; insert(F, u, target(x, F, where)); }
  if (o.stun) u.acted = true;
  sync(x);
  return u;
}
// 필드 위 카드를 다른 진영·칸으로
function move(x, u, side, where, stun) {
  if (!u || !x.live(u)) return false;
  const G = x.S.players[side].field, from = x.S.players[u.owner].field, old = u.slot;
  from[old] = null;
  const at = target(x, G, where);
  if (!room(G, at)) { from[old] = u; return false; }
  u.owner = side; insert(G, u, at); if (stun) u.acted = true; sync(x); return true;
}
// 필드 유닛을 P의 핸드로. ncs = 소환소울 전부 무소울
function toHandOf(x, u, P, ncs) {
  if (!u || !x.live(u) || P.hand.filter(Boolean).length >= x.S.opt.hand) return false;
  const c = u.card, F = x.S.players[u.owner];
  if (ncs) { const t = soul(x, u).t; c.lvOv = c.lvOv ?? x.card(c).lv; c.lvPerm = true; c.costOv = { a: {}, t }; }
  F.field[u.slot] = null; if (u.item) F.grave.push(u.item);
  x.addHand(P, c); sync(x); return true;
}
const freeHand = (x, P) => x.handEmpty(P) > 0;
const giveMany = (x, name, n) => { for (let i = 0; i < n && freeHand(x, x.me); i++) x.give(x.me, name); };
const toGrave = (x, P, name, n) => { const id = cid(x, name); for (let i = 0; i < n; i++) P.grave.push({ id, k: x.S.uid++, made: true }); };
// 핸드에서 조건에 맞는 카드 1장을 소각장으로
function cut(x, P, f) { const i = P.hand.findIndex(c => c && f(x.card(c), c)); if (i < 0) return null; const c = P.hand[i]; P.hand[i] = null; P.grave.push(c); return c; }
// 소각장에서 조건에 맞는 카드 n장 제거(위=뒤에서부터)
const graveIdx = (x, P, f) => P.grave.map((c, i) => [c, i]).filter(([c]) => c !== x.src && f(x.card(c), c));
function takeGrave(x, P, f, n, fromBottom) { const L = graveIdx(x, P, f); const pick = (fromBottom ? L : L.reverse()).slice(0, n).map(([c]) => c); for (const c of pick) P.grave.splice(P.grave.indexOf(c), 1); return pick; }
// ---- 지형 ----
const swapOne = (x, P, f, to) => { const L = P.back.find(l => f(x.card(l))); if (!L) return false; L.id = cid(x, to, 'L'); L.made = true; sync(x); return true; };
const dropOne = (x, P, f) => { const n = P.back.length; x.dropLands(P, l => f(x.card(l)), 1); return P.back.length < n; };
// ※ 0턴 발동시 적 생성 무소울이 아군 이상이면 적 백필드 LP=0·무소울 1 이상 생성 지형 1 파괴
function lpBreak(x) { const n = P => tot(P.back, l => prodNeu(x.card(l))); if (n(x.foe) >= n(x.me)) dropOne(x, x.foe, d => !d.lp && prodNeu(d) >= 1); }
// ---- 아이템 ----
const wear = (x, u, name) => { if (u && u.kind === 'U' && x.live(u)) x.equip(u, cid(x, name, 'I')); };
function unequip(x, u) { const it = x.takeOff(u); if (!it) return null; sync(x); return it; }
const breakIt = (x, u) => { const it = unequip(x, u); if (it) x.S.players[u.owner].grave.push(it); return it; };
const itemPlus = (u, o) => { if (u.item) for (const [s, d] of Object.entries(o)) u.mods.push({ s, d, until: 'equip', src: u.item.id }); };   // 장착해 있는 동안 아이템 수치 +
// ---- 인첸트 자신 ----
function selfDestroy(x) {
  const e = ent(x); if (!e || e.keep <= 0) return;                     // 유지턴이 끝난 것은 이미 소각장
  const st = x.side.ench[x.slot]; st.splice(st.indexOf(e), 1); x.S.players[e.owner].grave.push(e.card);
}
// 인첸트를 다른 칸(다른 진영)으로. 이번 발동 페이즈에 뒤에서 다시 걸리면 안 되므로 그 경우 이번 턴은 작동 끔
function moveEnch(x, side, slot) {
  const e = ent(x); if (!e || e.keep <= 0 || slot < 0 || slot >= side.ench.length) return false;
  if (side === x.side && slot === x.slot) return false;
  const st = x.side.ench[x.slot]; st.splice(st.indexOf(e), 1); side.ench[slot].push(e);
  if (side === x.side ? slot > x.slot : x.side.i === x.S.attacker) e.ok = false;
  return true;
}
const nextSlot = x => moveEnch(x, x.side, x.slot + 1);
const prevSlot = x => moveEnch(x, x.side, x.slot - 1);
const cut1 = x => { const e = ent(x); if (e) e.keep = Math.max(1, e.keep - 1); };
const soulNext = (P, n, at) => { if (at) P.nextSoul.a[at] = (P.nextSoul.a[at] || 0) + n; P.nextSoul.t += n; };
// 802~808: 아군 백필드 지형 수 9 이하 → 다음 턴 속성 소울 +1, 10이면 +2 후 유지턴 3 이상이면 -1
const landSoul = at => x => { const n = x.me.back.length; if (n <= 9) soulNext(x.me, 1, at); else { soulNext(x.me, 2, at); const e = ent(x); if (e && e.keep >= 3) e.keep -= 1; } };
// 745~751: 0턴에 유닛 소환 / 발동 때 핸드 1번 교체 후 유지턴 -1
const gate = (ok, to, token) => ({
  on: x => { const c = x.me.hand[0]; if (c && ok(x.card(c))) { x.setHand(x.me, 0, { id: cid(x, to), k: x.S.uid++, made: true }); x.me.grave.push(c); const e = ent(x); if (e && e.keep >= 3) e.keep -= 1; } },
  end: x => { born(x, token, 'last'); },
});
// 761~763: 탈렌티움 장착, 이미 장착했으면 같은 유닛 생성 후 인첸트 파괴
const talen = aff => ({ on: x => { const u = x.su; if (!u || x.d(u).aff !== aff) return;
  if (u.item && x.card(u.item).n === '탈렌티움') { if (born(x, u.card.id, 'next')) selfDestroy(x); } else wear(x, u, '탈렌티움'); } });
const PART = {
  E00443: { on: x => { const u = x.su; if (!u || x.d(u).aff !== '위치') return; stunU(x, u); const n = x.handEmpty(x.me) + x.handEmpty(x.foe); if (!n) return; const t = born(x, '위치캣'); if (t) setBase(t, { ap: n, hp: n }); } },
  E00444: { on: x => { const u = x.su; if (!u || x.d(u).at !== '암흑') return; toGrave(x, x.me, '죽음의늪', u.lv); soulNext(x.foe, keep(x)); } },
  E00445: { on: x => { const u = x.su; if (!u || !skillHas(x, u, '화염공격')) return; grant(x, u, '일반공격'); x.resetTurn(u); born(x, '피닉스'); } },   // 그 턴만 바뀐 수치도 되돌아감(원작)
  E00446: { on: x => { const u = x.su; if (!u || x.d(u).race !== '뮤턴트') return; let k = 0; for (let n = upk(x, u); k < n && cut(x, x.me, () => true); k++); for (const e of x.B.filter(e => e.lv < k)) move(x, e, x.me.i, 'last'); } },
  E00447: { on: x => { const u = x.su, s = u && { C: '상급강화', B: '중급강화', A: '하급강화' }[cd(x, u).rk]; if (s) x.status([u], s, keep(x) + 1); } },
  E00448: { on: x => { const u = x.su; if (!u || x.d(u).race !== '펭귄') return; const n = Math.abs(u.lv - keep(x)); x.kill([u]); if (!x.live(u)) for (let i = 0; i < n; i++) if (!born(x, '큐브크래쉬')) break; } },
  E00451: { on: x => { const u = x.su; if (!u || !(x.eq(u, '장비') || x.eq(u, '마법'))) return; const i = x.foe.hand.findIndex(c => c && x.card(c).t === 'U' && (x.card(c).eq || []).includes('야수') && lvOf(x, c) <= u.lv); if (i < 0) return;
    const c = x.foe.hand[i], t = born(x, c.id, 'front', { side: x.foe.i }); if (!t) return; x.foe.hand[i] = null; t.card = c; t.lv = lvOf(x, c); wear(x, t, '야수고삐'); } },
  E00452: { on: x => { const u = x.su; if (!u || !skillHas(x, u, '강철화')) return; const e = x.B.find(e => e.lv <= x.coins(u)); if (e) move(x, e, x.me.i, 'last', true); } },
  E00453: { on: x => { const m = mg(x); if (!m) return; const t = cost(x, m.card).t; x.addHand(x.foe, { id: m.card.id, k: x.S.uid++, made: true, lvOv: m.lv, lvPerm: true, costOv: { a: {}, t } }); } },
  E00454: { on: x => { const u = x.su; if (!u || x.d(u).at !== '대지') return; x.add([u], eqv(x.slot + 1)); nextSlot(x); } },
  E00455: { on: x => { const u = x.su; if (!u || !skillHas(x, u, '관통공격')) return; const n = x.st(u, 'ap'), e = x.B.find(e => e.lv <= n); if (e) toHandOf(x, e, x.me, true); } },
  E00460: { on: x => { const u = x.su; if (u) x.status([u], u.kills ? '업화' : '화염영혼', 2); } },
  E00461: { on: x => { const u = x.su; if (!u || x.d(u).at !== '물') return; const id = cid(x, '폭풍우', 'M'); let k = 0; for (const o of x.me.field.filter(Boolean)) if (x.live(o)) { x.morphTo(o, id); k++; }
    for (let i = 0; i < k; i++) if (!swapOne(x, x.me, d => d.lp >= 1 && d.n !== '심해', '심해')) break; if (k) selfDestroy(x); } },
  E00462: { on: x => { const c = sc(x); if (!c) return; const n = c.kind === 'U' ? x.B.filter(e => x.d(e).race === '펭귄').length : x.hand(x.foe).filter(d => d.t === 'U' && d.race === '펭귄').length; if (!n) return; const t = born(x, '펭귄솔져', 'last', { side: x.foe.i }); if (t) setBase(t, { ap: n, hp: n }); } },
  E00463: { on: x => { const u = x.su; if (!u || !u.item) return; wear(x, u, '마지막잎새'); x.newLand(x.me, '꽃밭'); } },
  E00464: { on: x => { const u = x.su; if (!u || !skillHas(x, u, '은폐공격', '강한은폐공격', '강한은폐')) return; x.add([u], eqv(keep(x) + 1, ['ap', 'dp'])); const e = x.B[0]; if (e) x.add([e], eqv(-x.st(u, 'dp'), AH)); } },
  E00465: { on: x => { const c = sc(x); if (!c || !x.me.back.length) return; const kind = c.kind; x.kill([c]); if (x.live(c)) return; x.land(x.me); const e = x.foe.field.find(o => o && o.kind === kind); if (e) x.kill([e]); } },
  E00466: { on: x => { const c = sc(x); if (!c) return; const [rk, s] = c.kind === 'M' ? ['C', '중급강화'] : ['B', '상급강화']; x.status(x.B.filter(e => cd(x, e).rk === rk), s, 2); } },
  E00467: { on: x => { const m = mg(x); if (m && cd(x, m).at === '대지') { const id = cid(x, '어스퀘이크', 'M'); for (const o of x.me.field.filter(Boolean)) if (x.live(o)) x.morphTo(o, id); selfDestroy(x); } else nextSlot(x); } },
  E00468: { on: x => { const c = sc(x), n = keep(x); if (!c || c.kind !== 'U' || n < 1) return; x.status(x.A.slice(0, 2), n >= 3 ? '하급강화' : n === 2 ? '중급강화' : '상급강화', 2); } },
  E00470: { on: x => { const u = x.su; if (!u) return; const s = x.eq(u, '마법') ? '무기봉쇄' : x.eq(u, '야수') ? '주문봉쇄' : x.eq(u, '장비') ? '야수조련' : null; if (!s) return; grant(x, u, s); x.add([u], eqv(1, AH)); } },
  E00471: { on: x => { const c = sc(x); if (!c) return; if (c.kind === 'M') { x.morph([c], '지친그림자'); return; } const t = soul(x, c).t, n = x.clone(c, x.me, 9); if (n) { setSoul(n, {}, t); n.card.costOv = { a: {}, t }; } } },
  E00472: { on: x => { const u = x.su, h = x.me.hand[0]; if (!u || !h) return; const d = x.card(h); if (u.st?.length || x.d(u).at !== '암흑' || d.t !== 'U' || d.at !== '암흑') return; x.status([u], '데스', 2);   // 원작: 공격·방어기술을 핸드 유닛의 것으로 통째로 바꿈
    u.gsk = h.gsk ? { ...h.gsk } : null; u.xsk = []; u.skillCard = h.skillCard || h.id; } },
  E00474: { on: x => { const u = x.su, e = ent(x); if (!e || !u) return; const lv = lvOf(x, e.card);
    if (u && x.eq(u, '마법')) { x.add([u], eqv(1, AH)); e.card.lvOv = lv + 1; e.card.lvPerm = true; nextSlot(x); return; }
    let t;
    if (x.slot === 4 && u) { x.morphTo(u, cid(x, '디브래비티맨', 'U')); t = x.su; } else t = born(x, '디브래비티맨', 'front');
    if (t) { setBase(t, { ap: lv, hp: lv }); t.lv = lv; t.card.lvOv = lv; t.card.lvPerm = true; t.card.costOv = { a: { 불: lv }, t: lv }; }
    selfDestroy(x); } },
  E00475: { on: x => { const c = sc(x); if (!c) return; stunU(x, c); soulNext(x.me, c.lv); } },
  E00478: { on: x => { const u = x.su; if (!u || x.d(u).race !== '머슈룸') return; rmSym(x, u, ['▼', '★']); x.status([u], '중급광폭화', 3); } },
  E00479: { on: x => { const u = x.su; if (!u) return; const n = keep(x) * 2, race = x.d(u).race, aff = x.d(u).aff, A = x.A; if (race && race !== '없음') x.add(A.filter(v => x.d(v).race === race), { ap: n }); if (aff && aff !== '없음') x.add(A.filter(v => x.d(v).aff === aff), { hp: n }); } },
  E00480: { on: x => { const u = x.su; if (u && upk(x, u) === 0) { stunU(x, u); setSoul(u, {}, u.lv); } else nextSlot(x); } },
  E00481: { on: x => { const u = x.su; if (!u) return; const k = x.kind(u); for (const v of [...x.A, ...x.B].filter(v => x.kind(v) === k)) wear(x, v, '켄의룬'); for (const [L, P] of [[x.A, x.me], [x.B, x.foe]]) soulNext(P, L.filter(v => v.item && x.card(v.item).n === '켄의룬').length); } },
  E00483: { on: x => { const u = x.su; if (!u) return; const n = Math.abs(x.colored(u) - x.neutral(u)); let k = 0; while (k < n && cut(x, x.me, () => true)) k++; soulNext(x.me, k); } },
  E00484: { on: x => { if (sc(x)) nextSlot(x); else { soulNext(x.me, (x.slot + 1) * 2); selfDestroy(x); } } },
  E00486: { on: x => { const u = x.su; if (!u || x.d(u).at !== '암흑') return; const n = x.eq(u, '만능') ? '스컬윙매지션' : x.eq(u, '마법') ? '스컬섀플린' : x.eq(u, '장비') ? '스컬창병' : x.eq(u, '야수') ? '스켈톤베어' : null; if (n) x.morph([u], n); } },
  E00487: { on: x => { const m = mg(x); if (!m) return; const lv = m.lv; x.side.field[x.slot] = null; if (x.handEmpty(x.me) > 0) x.addHand(x.me, m.card); const t = x.putAt(x.side, x.slot, cid(x, '라바뮤턴트', 'U')); if (t) { setBase(t, { ap: lv, hp: lv }); reap(x, t); } } },
  E00488: { on: x => { const c = sc(x); if (!c) return; const n = x.turn % 10 - keep(x); if (n <= 0) return; x.hp(c.kind === 'U' ? [c] : x.B.slice(-1), n); } },
  E00489: { on: x => { const c = sc(x); if (c?.kind === 'U') x.status([c], '중급빙결', 2); else if (c) { c.lv += 2; c.card.lvOv = c.lv; c.card.lvPerm = true; } prevSlot(x); } },
  E00490: { on: x => { const u = x.su; if (!u) return; x.add([u], { hp: Math.abs(x.len(u) - u.lv) }); prevSlot(x); } },
  E00491: { on: x => { const u = x.su; if (!u || x.d(u).at !== '숲') return; const n = upk(x, u), onlyNeutral = x.colored(u) === 0; addUp(x, u, -n); if (n) x.add([u], { ap: n }); if (onlyNeutral) { u.lv = 1; u.card.lvOv = 1; u.card.lvPerm = true; } } },
  E00494: { on: x => { const u = x.su; if (!u || x.d(u).aff !== '리빙') return; const i = x.me.hand.findIndex(c => c && x.card(c).t === 'U' && x.card(c).aff === '리빙'), lv = u.lv;   // 핸드에 없으면 슬롯 유닛 레벨만으로 나옴(원작)
    x.kill([u]); if (x.live(u)) return;
    const c = i >= 0 ? cut(x, x.me, (d, h) => h === x.me.hand[i]) : null, n = lv + (c ? lvOf(x, c) : 0), t = born(x, '듀클레이터'); if (t) { setBase(t, { ap: n, hp: n }); x.status([t], '고갈', 2); } } },
  E00496: { on: x => { const u = x.su; if (!u || x.d(u).aff !== '사막왕국') return; rmSym(x, u, ['★', '▼'], true); x.status([u], u.lv % 2 ? '중급강화' : '상급강화', 2); } },
  E00497: { on: x => { const u = x.su; if (!u || !(soul(x, u).a.빛 > 0)) return; const n = neu(x, u); if (!n) return; const k = soul(x, u); setSoul(u, k.a, colOf(k.a)); const e = x.B[0]; if (e) x.add([e], { ap: -n }); } },
  E00498: { on: x => { const u = x.su; if (!u || x.d(u).aff !== '노블') return; x.add([u], eqv(x.len(u), AH)); coinAll(u, c => ({ ...c, op: '+' })); x.status([u], '데스', 1); } },
  E00499: { on: x => { const m = mg(x); if (!m || cd(x, m).at !== '암흑' || !x.hand(x.me).length) return; x.kill([m]); const c = cut(x, x.me, () => true), n = Math.ceil(lvOf(x, c) / 2) + keep(x); for (let t; (t = born(x, '하이브좀비', 'empty', { stun: true }));) setBase(t, { ap: n, hp: n }); } },
  E00500: { on: x => { const c = sc(x), n = keep(x) + 1; if (!c) return; if (c.kind === 'M') { c.lv += n; c.card.lvOv = c.lv; c.card.lvPerm = true; } else x.add([c], eqv(-n, ['ap', 'dp'])); } },
  E00501: { on: x => { const m = mg(x); if (!m || cd(x, m).at !== '불') return; born(x, m.lv >= 3 ? '파이어볼' : '파이어애로우', 'empty', { stun: true }); } },
  E00502: { on: x => { const c = sc(x), n = x.hand(x.me).length; if (!c || !n) return; x.add(c.kind === 'U' ? [c] : x.B.slice(0, 1), eqv(-n, AH)); } },
  E00503: { on: x => { const u = x.su; if (!u) return; if (u.lv <= 2) toHandOf(x, u, x.me); else if (u.lv <= 4) stunU(x, u); else soulNext(x.foe, u.lv); } },
  E00506: { on: x => { const m = mg(x); if (m) x.morphTo(m, cid(x, '메이플러', 'U')); else prevSlot(x); } },
  E00507: { on: x => { const c = sc(x); if (!c) return; const lv = c.lv; x.kill([c]); if (x.live(c)) return; soulNext(x.me, lv + 1); nextSlot(x); } },
  E00508: { on: x => { if (mg(x)) x.give(x.me, '무도회가면'); else selfDestroy(x); } },
  E00509: { on: x => { const c = sc(x); if (!c) return; if (c.kind === 'U' && x.eq(c, '장비')) { x.coin([c], 1); nextSlot(x); return; }
    const id = cid(x, ['낙타기사단', '낙타기사단', '의문의기사단', '의문의기사단', '전갈기사단'][x.slot], 'U'); x.morphTo(c, id); const u = x.su; if (u) { const t = x.S.cards[id].cost?.t || u.lv; setSoul(u, { 대지: t }, t); } } },
  E00512: { on: x => { const u = x.su; if (!u || !u.item) return; const n = x.len(u); x.moveTo(u, x.S.players[1 - x.side.i], 9); x.add(x.S.players[1 - x.side.i].field.filter(v => v?.kind === 'U'), { ap: -n }); moveEnch(x, x.foe, 0); } },
  E00513: { on: x => { const u = x.su; if (!u || x.d(u).aff !== '위치' || u.lv > 3) return; const id = u.card.id, t = soul(x, u).t; for (const [side, a] of [[x.me.i, { 암흑: t }], [x.foe.i, {}]]) { const n = born(x, id, 'last', { side }); if (n) { setSoul(n, a, t); n.card.costOv = { a: { ...a }, t }; } } } },
  E00514: { on: x => { const u = x.su; if (!u) return; x.status([u], '중급저주', 2); const third = x.slot === 2; nextSlot(x); if (third) x.morph([u], '다크스폰'); } },
  E00515: { on: x => { const u = x.su; if (!u) { prevSlot(x); return; } x.foe.grave.splice(Math.max(0, x.foe.grave.length - u.lv), u.lv); stunU(x, u); } },
  E00516: { on: x => { const c = sc(x); if (!c || cd(x, c).at !== '불' || !freeHand(x, x.me)) return; const lv = Math.max(0, c.lv - 1), h = x.cardAt(c.card.id, lv); x.side.field[x.slot] = null; if (c.item) x.side.grave.push(c.item); x.addHand(x.me, h); sync(x); x.add(x.A, eqv(Math.ceil(lv / 2), AH)); } },
  E00518: { on: x => { const m = mg(x); if (!m || cd(x, m).at !== '물') return; x.kill([m]); for (const u of [...x.A.filter(u => x.d(u).at === '물').slice(0, 2), ...x.B.slice(0, 1)]) wear(x, u, '해적선깃발'); } },
  E00519: { on: x => { const u = x.su; if (!u || x.d(u).at !== '숲') return; const k = x.kind(u), L = [...x.A, ...x.B].filter(v => x.kind(v) === k); for (const v of L) stunU(x, v); for (const P of [x.me, x.foe]) soulNext(P, L.length); } },
  E00520: { on: x => { const m = mg(x); if (!m || cd(x, m).at !== '숲' || !freeHand(x, x.me)) return; const lv = m.lv; x.side.field[x.slot] = null; x.addHand(x.me, m.card); x.set(x.B.filter(e => e.lv <= lv), { ap: 0, dp: 0 }); x.set(x.A.filter(u => x.d(u).at === '숲'), { ap: 0, dp: 3 }); } },
  E00521: { on: x => { const c = sc(x); if (!c || cd(x, c).at !== '금속') return; const n = c.lv + x.nlen(cd(x, c)); x.kill([c]); if (!x.live(c)) soulNext(x.me, n); } },
  E00523: { on: x => { const c = sc(x); if (!c) return; if (c.kind === 'U') { x.add([c], eqv(1)); return; } const p = c.lv % 2; x.kill([c]); if (!x.live(c)) for (const v of [...x.A, ...x.B].filter(v => v.lv % 2 === p)) stunU(x, v); } },
  E00524: { on: x => { const u = x.su; if (!u) return; const n = clearSt(u); if (n) x.add(x.A, eqv(n, AH)); } },
  E00525: { on: x => { const m = mg(x); if (!m) return; const n = Math.ceil(m.lv / 2), id = cid(x, '페메즈의조언', 'I'), t = x.S.cards[id].cost?.t ?? x.S.cards[id].lv; for (const P of [x.me, x.foe]) { let k = 0; P.hand.forEach((c, i) => { if (c && k < n) { x.setHand(P, i, { id, k: x.S.uid++, made: true, costOv: { a: {}, t } }); k++; } }); } } },
  E00526: { on: x => { const c = sc(x); if (!c) return; const n = Math.ceil(c.lv / 2); x.kill([c]); if (x.live(c)) return; const id = Object.keys(x.S.cards).find(k => x.S.cards[k].n === '배틀프리스트' && x.S.cards[k].rk === 'N'); let k = 0; while (k < n && born(x, id, 'empty')) k++; takeGrave(x, x.me, () => true, k * 5); } },
  E00527: { on: x => { const u = x.su; if (!u || x.d(u).at !== '암흑') return; x.morph([u], '해골마법사'); wear(x, x.su, '다크펜던트'); } },
  E00528: { on: x => { const u = x.su; if (!u || x.d(u).at !== '암흑' || !x.eq(u, '마법') || !x.me.back.length) return; const lv = Math.floor(x.turn / 10) % 10 + 1; x.morph([u], '데스와이번'); const t = x.su; if (!t || t === u) return; t.lv = lv; t.card.lvOv = lv; t.card.lvPerm = true; t.card.costOv = { a: { 암흑: lv }, t: lv }; setSoul(t, { 암흑: lv }, lv); addUp(x, t, -upk(x, t)); x.land(x.me); } },
  E00530: { on: x => { const u = x.su; if (!u || x.d(u).at !== '불' || !x.eq(u, '마법')) return; x.morphTo(u, cid(x, u.lv >= 5 ? '불소나기' : u.lv >= 3 ? '파이어링' : '파이어볼', 'M')); const m = mg(x); if (m) m.acted = true; } },
  E00531: { on: x => { const u = x.su; if (!u || x.d(u).aff !== '위자드') return; stunU(x, u); x.add(x.A.filter(v => x.d(v).aff === '위자드'), { ap: u.lv }); } },
  E00532: { on: x => { const m = mg(x); if (!m) return; x.add(x.A.slice(0, 1), eqv(-m.lv, ['ap', 'dp'])); x.add(x.A.slice(1, 2), { ap: -m.lv }); } },
  E00533: { on: x => { const u = x.su; if (!u || x.d(u).race !== '버드' || !toHandOf(x, u, x.me)) return; born(x, '해칭빅버드', 'front'); } },
  E00534: { on: x => { const u = x.su; if (!u || x.d(u).at !== '숲') return; coinAll(u, c => c.op === '=' || c.op === 'x' ? { ...c, op: '+' } : c); grant(x, u, '솔생성'); } },
  E00535: { on: x => { const u = x.su; if (!u || x.d(u).aff !== '칭고르') return; const n = new Set(x.A.filter(v => x.d(v).aff === '칭고르').map(v => x.d(v).race)).size; if (n) x.status([u], '중급강화', n); } },
  E00536: { on: x => { const u = x.su; if (!u || x.d(u).at !== '금속' || (x.d(u).eq || []).join() !== '야수') return; const T = [0, 1].map(i => x.A[i] && x.foe.field[x.A[i].slot]).filter(v => v?.kind === 'U');   /* 원작은 아군 1·2번째 유닛과 같은 칸의 적을 고름 */ x.add(T, { dp: -Math.ceil(x.st(u, 'ap') / 2) }); nextSlot(x); } },
  E00537: { on: x => { const m = mg(x); if (m && cd(x, m).at === '대지') x.add(x.A.slice(0, 2), { hp: m.lv }); } },
  E00538: { on: x => { const u = x.su; if (!u || x.d(u).aff !== '사막왕국') return; stunU(x, u); x.status([u], '상급강화', Math.floor(x.turn / 10) % 10 + 2); } },
  E00540: { on: x => { const u = x.su; if (!u || x.d(u).at !== '빛') return; stunU(x, u); const t = x.foe.field.find(Boolean); if (t?.kind === 'U' && t !== u) x.add([t], { hp: -x.colored(u) }); } },   // 적 맨 앞 칸이 마법이면 아무 일도 없음(원작)
  E00419: { on: x => { const u = x.su; if (u) x.add(x.foe.field.filter(Boolean).slice(0, Math.max(0, x.st(u, 'dp'))).filter(v => v.kind === 'U' && v !== u), { hp: -(x.S.players[u.owner].ench?.[u.slot]?.at(-1)?.keep || 0) }); } },   // DP만큼의 앞 칸(마법 칸도 셈)
  E00541: { on: x => { const m = mg(x); if (!m || cd(x, m).at !== '암흑' || x.me.grave.length < 2) return; x.me.grave.splice(0, 2); x.addHand(x.me, x.cardAt(cid(x, '해골던지기', 'M'), m.lv)); } },
  E00543: { on: x => { const u = x.su; if (!u || x.d(u).at !== '불' || !x.eq(u, '장비') || !cut(x, x.me, () => true)) return; x.morph([u], '마신군주'); } },
  E00545: { on: x => { const m = mg(x); if (!m) return; x.status(x.A, m.lv >= 5 ? '상급빙결' : m.lv >= 3 ? '중급빙결' : '하급빙결', 2); moveEnch(x, x.foe, 0); } },
  E00546: { on: x => { const u = x.su; if (!u || x.d(u).race !== '펭귄') return; x.status([u], '상급강화', 2); const n = x.slot + 1; x.addHand(x.me, { id: cid(x, '펭귄솔져', 'U'), k: x.S.uid++, made: true, hm: [{ s: 'ap', set: n, perm: true }, { s: 'hp', set: n, perm: true }] }); moveEnch(x, x.me, 2); } },
  E00548: { on: x => { const m = mg(x); if (!m || cd(x, m).at !== '숲') return; const n = x.back(x.me, '버섯숲') * 2, lv = m.lv, id = m.card.id;
    if (n) { const t = born(x, lv >= 5 ? '혼머슈룸맨' : lv >= 3 ? '머슈룸킹' : '머슈룸맨'); if (t) setBase(t, { hp: n }); }
    if (!freeHand(x, x.me)) return; const h = x.cardAt(id, lv + 1); const s = mg(x) || x.side.field.find(o => o && o.card === m.card); if (s) x.side.field[s.slot] = null; x.addHand(x.me, h); } },
  E00549: { on: x => { const m = mg(x); if (!m || cd(x, m).at !== '금속') return; x.kill([m]); for (let i = 0; i < 2; i++) { const t = born(x, '농민'); if (t) wear(x, t, '휴대용대포'); } swapOne(x, x.me, d => d.at === '금속', '메마른대지'); } },
  E00550: { on: x => { const u = x.su; if (!u) return; grant(x, u, '장거리공격', 1); const n = tot([...x.A, ...x.B].filter(v => skillHas(x, v, '장거리공격')), v => v.lv); x.hp(x.B.slice(-1), n); } },
  E00552: { on: x => { const u = x.su; if (!u || !x.eq(u, '야수')) return; stunU(x, u); const n = Math.min(3, soul(x, u).a.대지 || 0); x.me.lp += n; x.foe.lp += n; } },
  E00553: { on: x => { const u = x.su; if (!u) return; if (x.d(u).aff !== '프리스트') { x.status([u], '망각', 2); moveEnch(x, x.foe, 0); } else { const n = x.hand(x.me).length; if (n) x.add([u], eqv(n, ['ap', 'dp'])); grant(x, u, '순화능력'); } } },
  E00554: { on: x => { const u = x.su; if (!u || u.lv < 3 || !x.eq(u, '마법')) return; const n = soul(x, u).a.빛 || 0; if (n) x.add([u], eqv(n, AH)); const i = x.me.hand.findIndex(c => c && x.card(c).t !== 'L'); if (i < 0) return; const c = x.me.hand[i], k = cost(x, c); x.setHand(x.me, i, { id: cid(x, '라이트닝볼트', 'M'), k: x.S.uid++, made: true, lvOv: lvOf(x, c), lvPerm: true, costOv: { a: { ...k.a }, t: k.t } }); x.me.grave.push(c); } },
  E00555: { on: x => { const u = x.su; if (!u || x.d(u).aff !== '네크로멘서') return; const n = Math.ceil(u.lv / 2); toGrave(x, x.me, '고스트', n);
    x.me.hand.forEach((c, i) => { if (!c) return; const d = x.card(c); if (d.t !== 'U' || d.aff !== '네크로멘서' || lvOf(x, c) > n) return; const t = born(x, c.id, 'last'); if (t) { x.me.hand[i] = null; t.card = c; t.lv = lvOf(x, c); } }); } },
  E00557: { on: x => { const u = x.su; if (!u || x.d(u).at !== '불' || !x.eq(u, '장비')) return; x.hp(x.B.slice(0, 2), Math.abs(upk(x, u) - keep(x))); prevSlot(x); } },
  E00558: { on: x => { const u = x.su; if (!u) return; x.add([u], eqv(-(keep(x) + 1), ['dp', 'hp'])); prevSlot(x); } },
  E00559: { on: x => { const u = x.su; if (!u || x.d(u).at !== '물' || !x.eq(u, '야수')) return; const i = x.me.hand.findIndex(c => c && x.card(c).t === 'U' && x.card(c).at === '물' && (x.card(c).eq || []).includes('야수')); if (i < 0) return;
    const c = x.me.hand[i], old = u.card, ulv = u.lv, hlv = lvOf(x, c); if (u.item) x.side.grave.push(u.item); x.side.field[u.slot] = null; x.me.hand[i] = old;
    const t = born(x, c.id, 'empty', { side: x.side.i }); if (t) { x.side.field[t.slot] = null; t.card = c; t.lv = hlv; t.slot = x.slot; x.side.field[x.slot] = t; sync(x); }
    if (hlv < ulv) x.add(x.B.slice(0, 1), eqv(-(ulv - hlv), AH)); } },
  E00560: { on: x => { const u = x.su; if (!u || x.d(u).at !== '물') return; const n = x.raw(u, 'ap'), e = x.B.find(e => x.raw(e, 'ap') > n); if (e) x.set([e], { ap: 0, dp: 0 }); } },
  E00561: { on: x => { const u = x.su; if (!u || x.d(u).at !== '숲' || !x.eq(u, '야수')) return; grant(x, u, '치명공격'); x.add([u], eqv(x.A.filter(v => x.d(v).at === '숲' && x.eq(v, '야수')).length, AH)); } },
  E00562: { on: x => { const u = x.su; if (!u) return; const n = x.st(u, 'ap'); if (n) x.add([u], { ap: n, dp: -n }); } },
  E00563: { on: x => { const u = x.su; if (!u || !['브로커', '콜렉터'].includes(x.d(u).aff)) return; const gem = ['탄자나이트', '다이아몬드', '루비', '에메랄드', '사파이어', '토파즈']; const n = x.graveN(x.me, d => gem.includes(d.n) || /^[가-힣]+sp$/i.test(d.n)); if (n > 10) x.hp(x.B.slice(0, 1), n - 10); } },
  E00565: { on: x => { const u = x.su; if (!u || x.d(u).at !== '대지' || x.d(u).race !== '자이언트') return; const n = neu(x, u); if (!n) return; x.hp(x.B.slice(0, 1), n); const k = soul(x, u); setSoul(u, k.a, k.t - 1); } },
  E00567: { on: x => { const u = x.su; if (!u || !x.B.length || !x.B.every(e => x.d(e).aff === '마법학교') || x.grave(x.foe, '마법따라하기')) return; for (const v of [u, ...x.B.slice(0, 2)]) wear(x, v, '입학추천서'); } },
  E00568: { on: x => { const u = x.su; if (u && x.d(u).race === '버드') grant(x, u, '서먼빅버드'); } },
  E00569: { on: x => { if (mg(x)) for (const u of x.A.filter(u => x.d(u).race === '라이칸스롭')) grant(x, u, '광분공격', 1); } },
  E00570: { on: x => { const u = x.su; if (!u || x.d(u).at !== '암흑') return; x.add([u], eqv(2, AH)); swapOne(x, x.me, d => d.n === '묘지', '죽음의대지'); } },
  E00571: { on: x => { const u = x.su; if (!u || !x.eq(u, '야수')) return; const n = x.st(u, 'ap'); if (!n) return; x.set([u], { ap: 0 }); x.add([u], { hp: Math.min(5, n) }); } },
  E00572: { on: x => { const u = x.su; if (u?.item && x.card(u.item).n === '폭탄화살') x.give(x.me, '폭탄화살'); } },
  E00573: { on: x => { const u = x.su; if (u && x.d(u).at === '물' && x.raw(u, 'ap') === 0) x.set([u], { hp: 7 }); } },
  E00574: { on: x => { const c = sc(x); if (!c) return; if (c.kind === 'M') x.add(x.A.slice(0, 1), eqv(2, ['ap', 'dp'])); else x.status([c], '한파', 3); moveEnch(x, x.foe, 0); } },
  E00576: { on: x => { const m = mg(x); if (!m) return; x.morphTo(m, cid(x, '도토리돌격병', 'U')); wear(x, x.su, '각성의열매'); } },
  E00577: { on: x => { const u = x.su; if (!u || !x.eq(u, '장비')) return; grant(x, u, '야수조련'); const e = x.B.filter(e => !x.eq(e, '야수')).at(-1); if (e) x.status([e], '야수화', 3); } },
  E00579: { on: x => { const u = x.su; if (!u) return; const e = x.B.find(e => e !== u); x.morph(e ? [u, e] : [u], '낙석'); } },
  E00583: { on: x => { const u = x.su; if (!u || x.d(u).at !== '암흑') return; grant(x, u, '데스브레스'); x.add([u], { ap: x.A.length }); } },
  E00584: { on: x => { const u = x.su; if (!u || x.d(u).at !== '암흑') return; const n = clearSt(u); if (n) x.add([u], eqv(n, AH)); } },
  E00585: { on: x => { const u = x.su; if (!u || !u.item) return; const lv = x.ilv(u); breakIt(x, u); const e = x.B.find(e => e.lv === lv); if (e) x.kill([e]); } },
  E00586: { on: x => { const u = x.su; if (!u) return; u.kills = (u.kills || 0) <= 5 ? (u.kills || 0) + 2 : u.kills - 1; sync(x); } },
  E00587: { on: x => { const u = x.su; if (!u) return; clearSt(u); x.status([u], '중급블라인드', 2); } },
  E00588: { on: x => { const u = x.su; if (!u || x.d(u).at !== '물') return; const n = x.back(x.me, '설원지대'); if (n) x.add([u], { ap: n }); x.swapLand(x.me, '설원지대', '폭포', 2); } },
  E00589: { on: x => { const u = x.su; if (!u || !skillHas(x, u, '솔생성')) return; for (const e of x.B.slice(0, 2).filter(e => x.skill(e) !== '일반공격')) { x.add([e], { ap: -1 }); grant(x, e, '솔감소', 1); } } },
  E00591: { on: x => { const u = x.su; if (u && !u.item && x.skill(u) !== '일반공격') wear(x, u, '모조단검'); } },
  E00592: { on: x => { const u = x.su; if (!u || !u.item || x.ilv(u) !== u.lv) return; x.add([u], { ap: x.st(u, 'ap'), hp: x.st(u, 'hp') }); const k = soul(x, u); if (k.t > colOf(k.a)) k.t--; else { const a = Object.keys(k.a).find(a => k.a[a] > 0); if (a) { k.a[a]--; k.t--; } } setSoul(u, k.a, k.t); u.lv = Math.max(0, u.lv - 1); } },
  E00594: { on: x => { const u = x.su; if (!u) return; const n = Math.max(0, x.me.lp); if (n) perm(x, [u], eqv(n, AH)); x.me.lp = Math.ceil(n / 2); } },
  E00596: { on: x => { const u = x.su; if (!u || x.d(u).at !== '빛') return; const n = x.st(u, 'ap'); let k = 0; for (const c of x.me.hand) { if (!c || k >= 2) continue; const d = x.card(c); if (d.t !== 'U' || d.at !== '빛') continue; k++;
    const now = x.base(d).ap + tot((c.hm || []).filter(m => m.s === 'ap' && m.set == null), m => m.d), add = Math.min(n, 15 - now); if (add > 0) (c.hm = c.hm || []).push({ s: 'ap', d: add }); } } },
  E00597: { on: x => { const u = x.su; if (!u || x.d(u).aff !== '위나라') return; const b = u.item && x.card(u.item).aff === '위나라' ? 2 : 0; x.add([u], { ap: col(x, u) + b, hp: upk(x, u) + b }); } },
  E00598: { on: x => { const u = x.su; if (!u) return; if (x.st(u, 'hp') >= 10) x.kill([u]); else x.add([u], eqv(-1)); nextSlot(x); } },
  E00599: { on: x => { const u = x.su; if (!u || x.d(u).aff !== '위나라') return; x.hp(x.B.slice(0, 1), Math.ceil(x.st(u, 'ap') / 2)); if (u.item && x.card(u.item).aff === '위나라') x.status([u], '중급생명회복', 3); } },
  E00600: { on: x => { const u = x.su; if (u && symNow(u, 'ap')) { grant(x, u, '솔감소'); if (u.gsk?.name === '솔감소') u.gsk.add = true; } } },
  E00601: { on: x => { const u = x.su; if (!u || x.d(u).aff !== '오나라') return; const n = x.raw(u, 'dp'), L = x.B.filter(e => x.raw(e, 'dp') > n).slice(0, 2); x.set(L, { ap: 0, dp: 0 }); if (u.item && x.card(u.item).aff === '오나라') for (const e of L) grant(x, e, '일반공격', 1); } },
  E00602: { on: x => { const u = x.su; if (u && tot(K3, k => x.raw(u, k)) >= 10) x.status([u], '천벌', 2); } },
  E00604: { on: x => { const u = x.su; if (u) x.add([u], eqv(-u.lv, AH)); } },
  E00606: { on: x => { const u = x.su; if (!u) return; const n = x.st(u, 'dp'); if (n <= 2) x.status([u], '만취', 1); else { x.status([u], '만취', 2); x.status([u], '망각', 2); } } },
  E00607: { on: x => { const u = x.su; if (!u || x.d(u).aff !== '군웅' || !u.item) return; const d = x.card(u.item); if (!['대지', '없음', '무'].includes(d.at)) return; const n = Math.min(5, x.ilv(u) + (d.aff === '군웅' ? 2 : 0)); x.add(x.B.slice(0, 2), eqv(-n, AH)); } },
  E00608: { on: x => { const u = x.su; if (!u) return; if (x.skill(u) === '일반공격') grant(x, u, '포인트블랭크'); else x.add([u], { ap: -3 }); moveEnch(x, x.foe, 0); } },
  E00609: { on: x => { const u = x.su; if (!u || x.d(u).aff !== '오나라') return; const e = x.B.find(e => e.lv > u.lv && !e.item); if (u.item && x.card(u.item).aff === '오나라') x.itemUp(u, { ap: 2, hp: 2 }, true); else if (!u.item) wear(x, u, '대교의비파'); if (e && !e.item) wear(x, e, '대교의비파'); } },
  E00610: { on: x => { const u = x.su; if (u && tot(K3, k => x.raw(u, k)) >= 15) x.status([u], '추락', 2); nextSlot(x); } },
  E00613: { on: x => { const u = x.su; if (!u || !x.eq(u, '야수')) return; const s = x.foe.soul.t % 2 ? '중급분노' : '하급분노'; x.morph([u], '레드해츨링'); if (x.su) x.status([x.su], s, 3); } },
  E00615: { on: x => { const u = x.su; if (!u) return; if (!u.st?.length) x.status([u], '하급빙결', 2); else { clearSt(u); x.add([u], eqv(-2, AH)); } } },
  E00616: { on: x => { const u = x.su; if (!u || x.d(u).at !== '물' || !x.eq(u, '장비')) return; x.add([u], eqv(2, AH)); addUp(x, u, -1); } },
  E00618: { on: x => { const u = x.su; if (u && x.d(u).at === '숲' && swapOne(x, x.me, d => d.n === '푸른초원', '꽃밭')) addUp(x, u, 1); } },
  E00619: { on: x => { const u = x.su; if (u && symNow(u, 'ap')) grant(x, u, '자폭공격', 1); } },
  E00621: { on: x => { const m = mg(x); if (m) x.foe.lp += m.lv; } },
  E00625: { on: x => { const u = x.su; if (!u) return; const n = x.st(u, 'hp'); if (n <= 5) x.add(x.A.slice(-1), eqv(-n, AH)); } },
  E00628: { on: x => { const u = x.su; if (!u || !u.st?.length) return; const n = x.colored(u); clearSt(u); x.hp([u], n); } },
  E00630: { on: x => { const u = x.su; if (!u) return; if (x.d(u).race !== '머메이드') u.raceOv = '머메이드'; else x.add([u], { ap: 2 }); sync(x); } },
  E00631: { on: x => { const u = x.su; if (!u || x.d(u).at !== '숲') return; const n = x.coins(u); if (n) x.add(x.B.slice(0, 1), eqv(-n, AH)); x.status([u], '하급저주', 3); } },
  E00632: { on: x => { const u = x.su, n = x.back(x.me, '꽃밭'); if (u && n) x.add([u], { ap: n }); } },
  E00633: { on: x => { const u = x.su; if (u?.st?.length) for (const k of K3) if (!symNow(u, k)) addSym(x, u, k, '▼'); } },
  E00634: { on: x => { const u = x.su; if (u && skillHas(x, u, '돌진공격') && !/^U0854[7-9]|^U0855[0-3]/.test(u.card.id)) x.add(x.B.slice(0, 1), { hp: -x.st(u, 'dp') }); } },
  E00635: { on: x => { const u = x.su; if (u) x.status([u], '천벌', u.st?.length ? 3 : 1); } },
  E00637: { on: x => { const m = mg(x); if (m) cut(x, x.me, (d, c) => lvOf(x, c) === m.lv); } },
  E00640: { on: x => {
    const u=x.su;
    if(!u||u.kind!=='U')return;
    const n=x.colored(u);
    if(n<=x.up(u))return;
    const gain=Math.min(n,Math.max(0,10-u.lv));
    addUp(x,u,gain);
    u.lv+=gain;
    u.neutralAdd=(u.neutralAdd||0)+gain;
  } },
  E00642: { on: x => { const u = x.su; if (!u) return; stunU(x, u); giveMany(x, '시리얼킬러', (u.kills || 0) + 1); } },
  E00645: { on: x => { const u = x.su; if (!u || x.d(u).at !== '숲') return; stunU(x, u); soulNext(x.me, u.lv, '숲'); } },
  E00646: { on: x => { const u = x.su; if (!u) return; const n = x.coinN(u, 'hp'), L = x.B.filter(e => e.lv <= n); if (!L.length) return; const top = L.reduce((m, e) => e.lv > m.lv ? e : m); x.dmg([top], x.st(u, 'ap'), 'DP→HP'); } },
  E00648: { on: x => { const u = x.su; if (!u || u.owner !== x.me.i || x.A.length < 3) return; const L = x.A.map(v => v.lv); if (u.lv === Math.min(...L) || u.lv === Math.max(...L)) x.kill([u]); } },
  E00649: { on: x => { const u = x.su; if (!u) return; if (x.has(u, '고갈')) { x.kill([u]); return; } x.status([u], '하급블라인드', 3); x.status([u], '고갈', 3); } },
  E00651: { on: x => { const u = x.su; if (!u || upk(x, u) > 0) return; const n = col(x, u); x.kill([u]); if (!x.live(u)) soulNext(x.foe, n); } },
  E00652: { on: x => { const u = x.su, c = x.foe.hand.find(c => c && x.card(c).t === 'U'); if (!u || !c || u.lv >= lvOf(x, c)) return; x.morphTo(u, c.id); const t = x.su; if (!t || t === u) return;
    t.card = { ...c, k: x.S.uid++, made: true }; t.lv = lvOf(x, c); for (const m of c.hm || []) t.mods.push({ s: m.s, ...(m.set != null ? { set: m.set } : { d: m.d }), until: m.perm ? 'perm' : 'turn', src: 'hand' }); if (c.gsk) t.gsk = { ...c.gsk }; } },
  E00653: { on: x => { const m = mg(x); if (!m) return; const n = Math.ceil(m.lv / 2); x.kill([m]); if (x.live(m)) return; for (let i = 0; i < n; i++) if (!born(x, '좀비의습격')) break; } },
  E00655: { on: x => { const u = x.su; if (!u || x.len(u) !== 6 || symNow(u, 'dp')) return; const v = x.st(u, 'dp'); u.sym = { ...u.sym, dp: '★' }; const d = v - x.st(u, 'dp'); if (d) u.mods.push({ s: 'dp', d, until: 'turn', force: true }); x.addT([u], eqv(keep(x) + 1, AH), 'n_turns:1'); } },
  E00656: { on: x => { const u = x.su; if (!u) return; const n = keep(x); x.hp([u], n); addUp(x, u, -n); } },
  E00657: { on: x => { const m = mg(x); if (!m || cd(x, m).at !== '물' || !x.hand(x.foe).some(d => d.t === 'U')) return; const all = x.A.length > 0 && x.A.every(v => x.d(v).race === '머메이드');
    const c = x.foe.hand.find(c => { if (!c) return false; const t = x.card(c).t; return all ? (t === 'U' || t === 'M') && lvOf(x, c) >= m.lv : t === 'U' && lvOf(x, c) === m.lv; });
    if (!c) return; const t = born(x, c.id); if (t) { t.card = { ...c, k: x.S.uid++, made: true }; t.lv = lvOf(x, c); } } },
  E00659: { on: x => { const u = x.su, e = x.B.find(e => e !== x.su); if (u && e) x.add([u], eqv(x.kind(u) === x.kind(e) ? 2 : -1)); } },
  E00660: { on: x => { const m = mg(x); if (!m || cd(x, m).at !== '숲' || !freeHand(x, x.me)) return; x.side.field[x.slot] = null; x.addHand(x.me, m.card); swapOne(x, x.me, d => d.n === '푸른초원', '고대의정글'); } },
  E00661: { on: x => { const u = x.su; if (!u) return; if (x.d(u).aff === '머시너리') x.add([u], { hp: 2 }); else { u.affOv = '머시너리'; sync(x); } } },
  E00663: { on: x => { const c = sc(x); if (c) cut(x, x.me, (d, h) => (d.t === 'M' || d.t === 'E') && lvOf(x, h) === c.lv); } },
  E00664: { on: x => { const m = mg(x); if (!m || cd(x, m).at !== '대지') return; const n = Math.ceil(m.lv / 2); x.kill([m]); if (!x.live(m)) for (let i = 0; i < n; i++) x.newLand(x.me, '메마른대지'); } },
  E00665: { on: x => { const u = x.su; if (!u || !u.item) return; const n = keep(x), it = unequip(x, u); if (!x.addHand(x.me, it)) x.side.grave.push(it); x.morph([u], '천상의기사'); const t = x.su; if (t && t !== u) { t.base.ap += n; t.base.hp += n; } } },
  E00666: { on: x => { const c = sc(x); if (!c || cd(x, c).at !== '빛') return; const h = x.foe.hand.find(c => c && x.card(c).t === 'M'); if (!h) return; x.morphTo(c, h.id); const m = mg(x); if (m) { m.card = { ...h, k: x.S.uid++, made: true }; m.lv = lvOf(x, h); } } },
  E00669: { on: x => { const u = x.su; if (!u || u.lv < 2) return; x.morph([u], '메이의수호병'); wear(x, x.su, '루비목걸이'); } },
  E00671: { on: x => { const u = x.su; if (!u) return; if (x.st(u, 'hp') % 2 === 0) x.kill([u]); else x.add([u], eqv(3, AH)); } },
  E00673: { on: x => { const u = x.su; if (!u || !u.item) return; const n = x.nlen(x.card(u.item)); breakIt(x, u); const t = born(x, '독두꺼비', 'last'); if (t) setBase(t, { ap: n, hp: n }); } },
  E00674: { on: x => { const u = x.su; if (!u || x.d(u).at !== '숲') return; const n = x.coins(u); if (!n) return; x.coinSet([u], 0); x.add([u], eqv(n, AH)); } },
  E00675: { on: x => { const u = x.su; if (u?.item) addUp(x, u, -x.ilv(u)); } },
  E00677: { on: x => { const u = x.su; if (!u || !K3.some(k => ['▲', '★'].includes(symNow(u, k)))) return; rmSym(x, u, ['▲', '★'], true); moveEnch(x, x.foe, 0); } },
  E00678: { on: () => {}, end: x => { for (const u of [...x.A, ...x.B]) grant(x, u, '자폭공격', 1); } },
  E00679: { on: x => { const u = x.su; if (!u) return; const lv = u.lv; x.morph([u], '순수한영혼'); const e = x.B.find(e => e.lv > lv && e !== x.su); if (e) x.morph([e], '순수한영혼'); } },
  E00681: { on: x => { const u = x.su; if (!u || x.d(u).aff !== '위나라') return; x.add([u], eqv(3, AH)); if (x.live(u)) addSym(x, u, 'ap', '★'); } },
  E00682: { on: x => { const u = x.su; if (u?.item && x.d(u).aff === '위나라') x.give(x.me, '맹덕신서'); } },
  E00683: { on: x => { const u = x.su; if (!u || x.d(u).aff !== '오나라') return; stunU(x, u); for (let i = 0; i < 2; i++) x.addHand(x.me, { id: u.card.id, k: x.S.uid++, made: true }); } },
  E00684: { on: x => { const u = x.su; if (!u || x.d(u).aff !== '촉나라') return; const i = x.me.hand.findIndex(c => c && x.card(c).t === 'I' && x.card(c).n === '사모'); if (i < 0) return; const c = x.me.hand[i], h = x.cardAt(c.id, Math.max(0, lvOf(x, c) - 1)); x.setHand(x.me, i, h); x.addHand(x.me, { ...h, k: x.S.uid++ }); } },
  E00685: { on: x => { const u = x.su; if (u?.item && x.d(u).aff === '촉나라') itemPlus(u, eqv(1, AH)); } },
  E00686: { on: x => { const u = x.su; if (!u || x.d(u).aff !== '군웅') return; addSym(x, u, 'ap', '▲'); x.coin([u], 2); } },
  E00687: { on: x => { const u = x.su; if (!u || x.d(u).aff !== '오나라') return; x.kill([u]); if (!x.live(u)) x.newLand(x.me, '곤륜'); } },
  E00688: { on: x => { const u = x.su; if (!u) return; if (x.d(u).aff !== '조커') { u.affOv = '조커'; sync(x); } else { grant(x, u, '조롱공격', 1); x.coin([u], -1); } } },
  E00689: { on: x => { const u = x.su; if (!u?.st?.length) return; clearSt(u); x.status([u], '데스', 2); } },
  E00690: { on: x => { const u = x.su; if (!u) return; const n = x.st(u, 'hp'), v = x.A.find(v => v !== u && x.st(v, 'hp') === n); if (v) x.kill([u, v]); } },
  E00692: { on: x => { const u = x.su; if (!u || u.lv < 2 || !x.eq(u, '야수')) return; const id = Object.keys(x.S.cards).find(k => x.S.cards[k].n === '바다의주인' && x.S.cards[k].rk === 'N'); x.morphTo(u, id); const t = x.su; if (t && t !== u) { x.status([t], '중급강화', 3); x.status([t], '열사', 3); } } },
  E00693: { on: x => { const m = mg(x); if (!m || !freeHand(x, x.me)) return; const lv = m.lv, to = Math.ceil(lv / 2); x.side.field[x.slot] = null; x.addHand(x.me, x.cardAt(m.card.id, to)); soulNext(x.me, lv - to); } },
  E00694: { on: x => { const u = x.su, h = x.hand(x.me)[0]; if (!u || x.d(u).race !== '플랜트' || !h) return; x.add([u], { hp: Math.abs(x.len(u) - x.nlen(h)) }); grant(x, u, '광분공격', 1); } },
  E00695: { on: x => { const u = x.su; if (!u || u.lv < 3) return; wear(x, u, '요정의날개'); soulNext(x.foe, x.colored(u)); } },
  E00696: { on: x => { const u = x.su; if (u?.item) addUp(x, u, -1); } },
  E00698: { on: x => { const u = x.su; if (!u) return; const lv = u.lv; x.morph([u], '낙타기사단'); if (x.su && lv > 0) x.status([x.su], '하급강화', lv); } },
  E00699: { on: x => { const c = sc(x); if (!c) return; if (c.kind === 'U') soulNext(x.me, -1); else soulNext(x.foe, 1); } },
  E00700: { on: x => { const u = x.su; if (!u || x.d(u).race !== '유니콘') return; rmSym(x, u, ['★', '▼'], true); perm(x, [u], eqv(1, AH)); } },
  E00702: { on: x => { const m = mg(x); if (!m) return; const n = m.lv - 1; if (n <= 0 || graveIdx(x, x.me, d => d.t === 'U').length < n) return; m.lv = 1; m.card.lvOv = 1; m.card.lvPerm = true; takeGrave(x, x.me, d => d.t === 'U', n); } },
  E00703: { on: x => { const c = sc(x); if (!c) return; x.foe.grave.push(...takeGrave(x, x.me, d => d.t === 'U', x.nlen(cd(x, c)))); } },
  E00704: { on: x => { const u = x.su; if (!u?.item) return; breakIt(x, u); wear(x, u, '켈베로스발톱'); itemPlus(u, { hp: 3 }); } },
  E00706: { on: x => { const u = x.su; if (!u) return; if (x.has(u, '프리즈')) stunU(x, u); else x.status([u], '프리즈', 2); } },
  E00707: { on: x => { const u = x.su; if (u && !u.item && x.d(u).aff === '파이레트') wear(x, u, x.hand(x.foe).length % 2 ? '작살' : '해적선깃발'); } },
  E00708: { on: x => { const u = x.su; if (u && (x.d(u).race === '캣' || x.d(u).aff === '콜렉터')) x.status([u], '마력강화', 2); } },
  E00712: { on: x => { const u = x.su; if (!u || x.d(u).race !== '놀') return; grant(x, u, '솔감소'); const n = x.handEmpty(x.foe); if (n) perm(x, [u], eqv(n, AH)); } },
  E00714: { on: x => { const u = x.su; if (!u) return; if (x.d(u).n === '농민') addUp(x, u, 3); else if (upk(x, u) === 0 || col(x, u) === 0) x.morph([u], '농민'); } },
  E00716: { on: x => { const u = x.su; if (!u) return; if (x.d(u).race !== '고스트') u.raceOv = '고스트'; else coinAll(u, (c, k) => k !== 'dp' && c.op === '-' ? { ...c, op: '+' } : c); sync(x); } },
  E00717: { on: x => { const u = x.su; if (!u) return; x.add([u], { ap: x.d(u).aff === '비슐로' ? 5 : 3 }); grant(x, u, '재생능력', 1); } },
  E00718: { on: x => { const u = x.su; if (!u) return; if (u.lv <= 2) { x.morph([u], '용궁탐사'); swapOne(x, x.me, d => d.n !== '용궁', '용궁'); } else { const n = x.back(x.me, '용궁'); if (n) x.add([u], eqv(n, AH)); } } },
  E00719: { on: x => { const u = x.su; if (!u) return; const n = x.A.filter(v => x.d(v).race === '플랜트').length; x.morph([u], '빈'); const t = x.su; if (t && t !== u) { t.base.ap += n; t.base.hp += n; } } },
  E00720: { on: x => { const u = x.su; if (!u) return; if (u.item && x.card(u.item).n === '울티밋매터') itemPlus(u, eqv(3, AH)); else wear(x, u, '울티밋매터'); } },
  E00723: { on: x => { const u = x.su; if (!u) return; const n = keep(x) * 2; if (n) x.add([u], { dp: -n, hp: n }); for (const e of x.B.slice(0, 2)) grant(x, e, '방어이용', 1); } },
  E00726: { on: x => { swapOne(x, x.me, d => prodNeu(d) >= 1 && d.n !== '푸른초원', '푸른초원'); const u = x.su; if (!u) return; const frog = x.d(u).race === '프로그'; x.morph([u], '포레스트토드'); if (frog) wear(x, x.su, '마비의씨앗'); } },
  E00727: { on: x => { const u = x.su; if (!u) return; const bl = x.d(u).aff === '블라토브'; x.morph([u], '시계학자'); const t = x.su; if (!t || t === u) return; if (bl) { coinAll(t, c => ({ ...c, op: '+' })); x.status([t], '클랜', 3); } else x.status([t], '열사', 1); } },
  E00728: { on: x => { const u = x.su; if (!u) return; x.add([u], { ap: -x.colored(u), dp: upk(x, u) }); grant(x, u, '실드어택', 1); } },
  E00729: { on: x => { const m = mg(x); if (!m) return; if (m.lv === 4) x.kill([m]); else if (m.lv === 3) x.add(x.B.slice(0, 1), eqv(5, AH)); } },
  E00730: { on: x => { const u = x.su; if (!u || x.d(u).race !== '좀비') return; const n = keep(x) * upk(x, u); if (n) x.add([u], { hp: n }); const at = x.d(u).at; if (at === '없음') return; const k = soul(x, u), m = Math.min(Math.floor(upk(x, u) / 2), k.t - colOf(k.a)); if (m <= 0) return; addUp(x, u, -m); k.a[at] = (k.a[at] || 0) + m; setSoul(u, k.a, k.t); } },
  E00732: { on: x => { const u = x.su; if (!u) return; if (x.has(u, '중급빙결')) x.kill([u]); else x.status([u], '중급빙결', 2); } },
  E00734: { on: x => { const u = x.su; if (!u) return; if (!u.item) wear(x, u, '킬러나이프'); else if (x.card(u.item).n === '킬러나이프') wear(x, u, '약속의검'); } },
  E00735: { on: x => { const u = x.su; if (!u) return; if (u.lv >= 5) x.morph([u], '거스트윈드'); else stunU(x, u); } },
  E00736: { on: x => { const u = x.su; if (u?.item && x.d(u).aff === '빛바람용병단') itemPlus(u, eqv(1, AH)); } },
  E00737: { on: x => { const u = x.su; if (!u || u.lv <= keep(x)) return; wear(x, u, '본소드'); x.toDeck([u]); } },
  E00738: { on: x => { const lands = x.back(x.foe, '다섯번째균열'), e = ent(x); if (!lands || !e) return; const u = x.su, n = keep(x) + lands; if (u) x.add([u], eqv(-n, AH));
    const s = x.slot + 1; if (e.keep >= 2 && s < x.side.ench.length) x.side.ench[s].push({ card: { id: e.card.id, k: x.S.uid++, made: true }, owner: e.owner, keep: e.keep, up: e.up, placedTurn: x.turn, ok: false, open: false }); } },
  E00739: { on: x => { const u = x.su; if (!u) return; if (u.lv === 1) { stunU(x, u); soulNext(x.me, 4, '물'); } else if (u.lv >= 2 && x.st(u, 'hp') <= 9) { const n = Math.floor(u.lv / 2); perm(x, [u], eqv(n, AH)); } } },
  E00741: { on: x => { const u = x.su; if (!u) return; if (u.lv % 2 === 0) toHandOf(x, u, x.foe, true); else toHandOf(x, u, x.me); } },
  E00742: { on: x => { const u = x.su; if (!u || u.lv < 2) return; swapOne(x, x.me, d => d.n === '첫번째균열', '깊은동굴'); x.morph([u], '아라베스크'); } },
  E00743: { on: x => { const u = x.su; if (!u) return; if (!x.colored(u)) setLv(x, u, 1); addUp(x, u, 1); if (x.st(u, 'hp') > 9) return; const n = upk(x, u) - 1; if (n > 0) perm(x, [u], eqv(n, AH)); } },
  E00744: { on: x => { const u = x.su; if (!u) return; stunU(x, u); addUp(x, u, keep(x)); } },
  E00746: gate(d => d.t !== 'U' && d.at === '불', '엘리트고블린', '유아자앗트'),
  E00747: gate(d => d.t === 'U' && d.lv >= 2 && d.at === '물', '분열된세력', '이에브리시르'),
  E00748: gate(d => d.t === 'U' && d.lv >= 2 && d.at === '숲', '알레르기', '케브에피'),
  E00749: gate(d => d.t === 'U' && d.at === '금속', '성문열쇠', '드위모'),
  E00751: gate(d => d.t !== 'U' && d.at === '빛', '번개투사', '주이브'),
  E00752: { on: x => { const u = x.su, n = keep(x); if (u && n) x.add([u], eqv(-n, AH)); swapOne(x, x.foe, d => d.n === '파라다이스', '가뭄든황무지'); born(x, '심판자', 'last', { side: x.foe.i, stun: true }); selfDestroy(x); } },
  E00753: { on: x => { const u = x.su; if (!u || x.d(u).aff !== '조커') return; const e = x.B.filter(e => e !== u).reduce((m, e) => !m || e.lv > m.lv ? e : m, null); x.status(e && x.coins(u) > x.coins(e) ? [u, e] : [u], '하급저주', 2); } },
  E00754: { on: x => { const u = x.su; if (!u || x.d(u).at !== '불') return; const n = Math.ceil(upk(x, u) / 2), m = Math.max(0, ...x.me.back.map(l => x.card(l).prod?.a?.불 || 0)); x.hp(x.B.slice(0, n), m); },
    end: x => { swapOne(x, x.me, d => d.n === '피흐르는산', '화룡의도시'); } },
  E00756: { on: x => { const u = x.su; if (!u || x.d(u).race !== '애니멀') return; x.add([u], eqv(3, AH)); if (!x.back(x.me, '대나무숲')) swapOne(x, x.me, d => d.n !== '대나무숲', '대나무숲'); },
    end: x => { if (x.back(x.me, '대나무숲') < 2) return; const d = x.S.cards[cid(x, '대나무숲', 'L')]; x.dropLands(x.me, l => x.card(l).n === '대나무숲', 2); const u = x.su; if (u) perm(x, [u], eqv(x.nlen(d) * 2, AH)); born(x, '팬더', 'last'); } },
  E00757: { on: x => { const u = x.su; if (!u) return; if (x.d(u).aff === '머시너리' && !x.has(u, '훈련')) x.status([u], '훈련', 2); if (['캐리온크로우', '패러키트', '스패로우', '만다린덕', '크레인', '데저트이글', '펠리컨', '케이지', '꼬마대장'].includes(x.d(u).n)) addUp(x, u, -2); },
    end: x => { x.status(x.A.filter(u => x.d(u).aff === '머시너리'), '하급스트랭스', 2); } },
  E00758: { on: x => { const u = x.su; if (!u) return; const cat = x.d(u).race === '미어캣'; x.add([u], eqv(cat ? 2 : 1, AH)); if (cat && !x.back(x.me, '메마른대지')) swapOne(x, x.me, d => d.n === '깊은동굴', '메마른대지'); },
    end: x => { if (dropOne(x, x.me, d => d.n === '메마른대지')) born(x, '와판야', 'last', { stun: true }); } },
  E00760: { on: x => { const u = x.su; if (!u) return; const hit = n => { const e = x.B.filter(e => e !== u).at(-1); if (e && n > 0) x.hp([e], n); }; hit(Math.floor(x.st(u, 'ap') / 2));
    const it = { 린: '마법사반지', 성주의아들: '용사의청동상', 작은성주: '전투식량', 금고지기: '데슬', 코도르: '나이트건틀릿' }[x.d(u).n]; if (!it) return; wear(x, u, it); if (x.live(u)) hit(Math.floor((x.raw(u, 'ap') + x.st(u, 'hp')) / 2)); } },
  E00761: talen('다크로어'),
  E00762: talen('연합국'),
  E00763: talen('크룩스교국'),
  E00765: { on: x => { const u = x.su; if (!u) return; if (isDual(cd(x, u))) x.hp(x.B.filter(e => e !== u).slice(0, 1), 4); if (u.item && isDual(x.card(u.item))) x.hp(x.B.filter(e => e !== u).slice(1, 2), 4); } },
  E00766: { on: x => { const u = x.su; if (!u) return; const free = () => x.B.filter(e => e !== u && !(e.st || []).some(s => s.name.endsWith('빙결'))); if (isDual(cd(x, u))) x.status(free().slice(0, 1), '하급빙결', 3); if (u.item && isDual(x.card(u.item))) x.status(free().slice(-1), '하급빙결', 3); } },
  E00767: { on: x => { const u = x.su; if (!u) return; const item = u.item && isDual(x.card(u.item)); if (isDual(cd(x, u))) stunU(x, x.B[0]); if (item && x.B[0]) x.status(x.B.slice(0, 1), '중급망각', 3); } },
  E00768: { on: x => { const u = x.su; if (!u) return; if (isDual(cd(x, u))) { const i = x.me.hand.findIndex(Boolean); if (i >= 0) { x.me.grave.push(x.me.hand[i]); x.setHand(x.me, i, { id: cid(x, '인조거병제작', 'M'), k: x.S.uid++, made: true }); } }
    if (u.item && isDual(x.card(u.item))) { const i = x.foe.hand.findIndex(c => c && x.card(c).t === 'M'); if (i >= 0) { const t = x.card(u.item).cost?.t ?? x.card(u.item).lv; x.foe.grave.push(x.foe.hand[i]); x.setHand(x.foe, i, { id: u.item.id, k: x.S.uid++, made: true, costOv: { a: {}, t } }); } } } },
  E00770: { on: x => { const u = x.su; if (!u) return; const item = u.item && isDual(x.card(u.item)); if (isDual(cd(x, u))) { x.add([u], eqv(2, AH)); u.kills = (u.kills || 0) + 1; sync(x); } if (item && x.B.length) { const e = x.B.reduce((m, e) => (e.kills || 0) > (m.kills || 0) ? e : m); x.add([e], eqv(-((e.kills || 0) + 2), AH)); } } },
  E00771: { on: x => { const c = sc(x); if (!c || cd(x, c).race !== '스켈톤') return; born(x, c.lv <= 1 ? '드래곤투스렛' : c.lv <= 3 ? '스컬창병' : '스컬기마병'); } },
  E00772: { on: x => { const c = sc(x); if (!c || cd(x, c).at !== '불') return; if (!takeGrave(x, x.me, d => d.n === '파이어볼', 1).length) return; x.give(x.me, '버닝문'); if (x.me.ench?.[0]?.some(e => x.S.cards[e.card.id].n === '인퍼노게이트')) soulNext(x.me, 1, '불'); } },
  E00773: { on: x => { const u = x.su; if (!u || upk(x, u) < 3) return; let k = 0; for (const st of x.foe.ench || []) for (const e of st) if (x.S.cards[e.card.id].n === '알파오션') { e.keep += 1; k++; } if (!k) x.me.deck.unshift({ id: cid(x, '알파오션', 'E'), k: x.S.uid++, made: true }); } },
  E00775: { on: x => { const i = x.foe.hand.findIndex(c => c && x.card(c).t === 'I'), c = sc(x); if (i < 0) return; const id = cid(x, '본스피어', 'U'); x.foe.grave.push(x.foe.hand[i]); x.setHand(x.foe, i, { id, k: x.S.uid++, made: true, lvOv: 3, lvPerm: true, costOv: { a: { 금속: 1 }, t: 3 } });
    if (!c) return; x.morphTo(c, id); const u = x.su; if (u) stunU(x, u); } },
  E00777: { on: x => { const u = x.su; if (!u || x.d(u).aff !== '마르힐라') return; let k = 0; x.foe.hand.forEach((c, i) => { if (!c) return; const d = x.card(c); if (d.t !== 'U') return; const n = x.nlen(d); if (n !== lvOf(x, c)) { x.setHand(x.foe, i, x.cardAt(c.id, n)); k++; } }); x.add([u], eqv(k + 1, AH)); } },
  E00779: { on: x => { const u = x.su; if (u && x.magics(x.foe).length) x.morph([u], '에르티마엘'); } },
  E00781: { on: x => { const u = x.su; if (!u || x.d(u).race !== '터틀') return; const n = Math.min(3, x.hand(x.me).filter(d => d.n.includes('심해')).length + x.me.field.filter(o => o && cd(x, o).n.includes('심해')).length + x.me.back.filter(l => x.card(l).n.includes('심해')).length); x.morph([u], '심해의주인'); const t = x.su; if (t && t !== u) { t.base.ap += n; t.base.hp += n; } } },
  E00782: { on: x => { const u = x.su; if (!u) return; if (x.d(u).race !== '라이칸스롭') { u.raceOv = '라이칸스롭'; sync(x); x.status([u], '폭주', 1); } else x.status([u], '스피시즈', 3); } },
  E00783: { on: x => { const u = x.su; if (!u) return; const n = x.me.back.filter(l => x.card(l).n.includes('요새')).length; if (n) x.hp(x.B.filter(e => e !== u).slice(0, 1), n); if (x.me.back.length && freeHand(x, x.me)) { const L = x.me.back.shift(); x.addHand(x.me, L); sync(x); } if (['암흑', '대지'].includes(x.d(u).at)) soulNext(x.me, 1); } },
  E00784: { on: x => { const u = x.su; if (!u || x.d(u).at !== '대지') return; const n = x.coins(u), max = Math.max(0, ...K3.map(k => (u.coinEff || u.coin)?.[k]?.per || 0)); if (n === 1) x.coin([u], max >= 4 ? 1 : 2); if (u.item) x.add([u], eqv(1, AH)); } },
  E00785: { on: x => { const u = x.su; if (!u) return; if (x.d(u).at === '없음') x.morph([u], '에르티마엘'); else { u.atOv = '없음'; sync(x); stunU(x, u); } } },
  E00786: { on: x => { const c = sc(x); if (c) soulNext(x.foe, c.kind === 'M' ? 2 : 1); } },
  E00787: { on: x => { const u = x.su; if (!u) return; if (x.d(u).race === '아티팩트') born(x, '메리오트', 'last', { stun: true }); else { u.raceOv = '아티팩트'; sync(x); x.add([u], eqv(1, AH)); } } },
  E00788: { on: x => { const c = sc(x); if (!c) return; if (['산불', '불의산'].includes(cd(x, c).n)) x.newLand(x.me, '불지옥의계곡'); if (c.kind === 'U' && x.d(c).race === '데몬') x.add([c], eqv(1, AH)); } },
  E00789: { on: x => { const m = mg(x); if (!m || cd(x, m).race !== '일루젼') return; const id = cid(x, '윈드메이커', 'U'), a = Object.keys(x.S.cards).find(k => x.S.cards[k].n === '윈드메이커' && x.S.cards[k].rk === 'A') || id; born(x, a, 'last'); x.addHand(x.me, { id: a, k: x.S.uid++, made: true }); } },
  E00790: { on: x => { const c = sc(x); if (!c || cd(x, c).race !== '플랜트') return; const unit = c.kind === 'U'; x.morphTo(c, cid(x, unit ? '빈' : '빈로드', 'U')); const u = x.su; if (!u) return; if (unit) grant(x, u, '광분공격'); else addUp(x, u, -2); } },
  E00791: { on: x => { const c = sc(x); if (!c || c.lv > x.hand(x.foe).filter(d => d.t === 'I').length) return; if (c.kind === 'M') { x.side.field[x.slot] = null; x.me.deck.push(x.cardAt(c.card.id, c.lv + 1)); sync(x); } else toHandOf(x, c, x.foe, true); } },
  E00792: { on: x => { const eye = (x.me.ench?.[0] || []).find(e => x.S.cards[e.card.id].n === '비스트아이'), c = sc(x), i = x.me.hand.findIndex(Boolean); if (!eye || !c || i < 0) return; const h = x.cardAt(c.card.id, c.lv + 1); x.me.grave.push(x.me.hand[i]); x.setHand(x.me, i, h); x.kill([c]); if (eye.keep >= 3) eye.keep -= 1; } },
  E00793: { on: x => { const u = x.su; if (!u) return; if (x.d(u).aff !== '트윙클') { u.affOv = '트윙클'; sync(x); } else x.hp(x.B.filter(e => e !== u).slice(-1), Math.floor(x.st(u, 'ap') / 2)); } },
  E00794: { on: x => { const u = x.su; if (!u) return; const n = x.B.filter(e => e !== u && x.d(e).aff === '다크로어').length; if (!n) return; if (n !== 2) x.add([u], eqv(-3, AH)); if (n >= 2 && x.live(u)) grant(x, u, '솔감소', 1); } },
  E00796: { on: x => { const u = x.su; if (!u || x.d(u).aff !== '크룩스교국') return; const n = Math.min(3, u.lv + 1); x.add(x.B, { dp: -n }); if (x.B.length) x.add([u], { ap: x.B.length }); } },
  E00797: { on: x => { const u = x.su; if (!u || x.d(u).aff !== '연합국' || !toHandOf(x, u, x.me)) return; x.hp(x.B.slice(0, 2), x.hand(x.me).length); } },
  E00798: { on: x => { const u = x.su, e = ent(x); if (!u || x.d(u).aff !== '크룩스교국' || !e) return; x.add([u], eqv(3, AH)); e.keep -= 1; },
    end: x => { const u = x.su; if (!u || x.d(u).aff !== '크룩스교국') return; x.kill(x.magics(x.foe)); cut(x, x.foe, d => d.t === 'M'); } },
  E00799: { on: x => { const u = x.su; if (!u || x.d(u).aff !== '다크로어') return; const n = takeGrave(x, x.me, d => d.t === 'U' && d.aff === '다크로어', 8).length, L = x.B.filter(e => e !== u); if (n && L.length) x.add([L[Math.floor(x.S.rng.next() * L.length)]], { hp: -n }); } },
  E00800: { on: x => { const u = x.su; if (!u || x.d(u).aff !== '연합국') return; x.hp(x.B.filter(e => e !== u).slice(0, 1), x.hand(x.foe).length); x.status([u], '라이즈업', 2); } },
  E00801: { on: x => { const c = sc(x); if (!c) return; if (c.kind === 'U') { const ncs = c.lv - x.colored(c) - upk(x, c); addUp(x, c, 1); if (ncs > 0) c.lv = Math.min(10, c.lv + 1); } else { c.lv += 2; c.card.lvOv = c.lv; c.card.lvPerm = true; } } },
  E00802: { on: landSoul('암흑') },
  E00803: { on: landSoul('불') },
  E00804: { on: landSoul('물') },
  E00805: { on: landSoul('숲') },
  E00806: { on: landSoul('금속') },
  E00807: { on: landSoul('대지') },
  E00808: { on: landSoul('빛') },
  E00811: { on: x => { const m = mg(x); if (!m || cd(x, m).at !== '물') return; soulNext(x.me, 4); if (cd(x, m).n === '수정구의힘') x.give(x.me, '수정구의힘'); }, end: lpBreak },
  E00812: { on: x => { const u = x.su; if (!u) return; const n = keep(x), L = x.B.filter(e => e !== u); if (!n) return; const [a, b] = L; if ((x.eq(u, '야수') || x.d(u).race === '애니멀') && a) x.add([a], eqv(-n * 2, AH)); if (x.d(u).race === '애니멀' && b) x.add([b], eqv(-n, AH)); }, end: lpBreak },
  E00813: { on: x => { const u = x.su; if (!u) return; soulNext(x.me, keep(x)); if (u.item) { x.itemUp(u, { ap: 1, hp: 1 }); x.resetTurn(u); } }, end: lpBreak },
  E00815: { on: x => { const u = x.su; if (!u || x.d(u).aff !== '마르힐라') return; const i = x.foe.hand.findIndex(Boolean); if (i < 0) return; if (x.card(x.foe.hand[i]).n === '연금술의잔해') soulNext(x.foe, -1); else { x.foe.grave.push(x.foe.hand[i]); x.setHand(x.foe, i, { id: cid(x, '연금술의잔해', 'I'), k: x.S.uid++, made: true }); } }, end: lpBreak },
};
export default PART;
