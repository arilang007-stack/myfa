// H조: 피해·능력치·상태·이동 마법. x = effects.js customApi. import 없음(custom.js에 그대로 병합 가능)
const P = {};
export default P;

const S3 = ['ap', 'dp', 'hp'], AH = ['ap', 'hp'];
const eqv = (v, k = S3) => Object.fromEntries(k.map(s => [s, v]));
const total = (a, f) => a.reduce((n, u) => n + f(u), 0);
const half = n => Math.ceil(n / 2);
const DH = ['dp', 'hp'];

// ---- 카드·핸드 ----
const hc = p => p.hand.filter(Boolean);                       // 핸드 카드(앞부터)
const hf = (x, p, f) => hc(p).filter(c => f(x.card(c), c));
const unitC = d => d.t === 'U', magicC = d => d.t === 'M', itemC = d => d.t === 'I', landC = d => d.t === 'L', notLand = d => d.t !== 'L';
const costOf = (x, c) => c.costOv || x.card(c).cost || { a: {}, t: x.card(c).lv || 0 };
const ys = (x, c) => Object.values(costOf(x, c).a || {}).reduce((n, v) => n + v, 0);   // 유소울
const ms = (x, c) => Math.max(0, costOf(x, c).t - ys(x, c));                           // 무소울
const uys = (x, u) => x.colored(u), ums = (x, u) => x.neutral(u);
const lvOf = (x, c) => c.lvOv ?? x.card(c).lv ?? 0;
// 핸드 카드의 소환 소울·레벨 지정(영구)
const setCost = (c, a, t) => { c.costOv = { a: { ...a }, t }; c.lvOv = t; c.lvPerm = true; };
// 핸드 카드 레벨을 lv로: 오르면 무소울 증가, 내리면 무소울부터 감소
function relv(x, c, lv) { const k = costOf(x, c), a = { ...k.a }; let t = k.t, d = lv - lvOf(x, c); if (d > 0) t += d; for (; d < 0 && t > 0; d++) { const n = Object.values(a).reduce((s, v) => s + v, 0); if (t > n) t--; else { const key = Object.keys(a).find(y => a[y] > 0); if (!key) break; a[key]--; t--; } } c.costOv = { a, t }; c.lvOv = lv; c.lvPerm = true; }
const hstat = (x, c, k) => { let v = x.base(x.card(c))[k]; for (const m of c.hm || []) if (m.s === k) v = m.set != null ? m.set : v + m.d; return v; };
const hset = (c, s, v) => { c.hm = [...(c.hm || []), { s, set: v, perm: false }]; };
const hadd = (c, s, d) => { if (d) c.hm = [...(c.hm || []), { s, d, perm: false }]; };
function toss(x, p, c) { const i = p.hand.indexOf(c); if (i < 0) return false; p.hand[i] = null; p.grave.push(c); return true; }   // 파괴·버림
function pull(p, c) { const i = p.hand.indexOf(c); if (i < 0) return false; p.hand[i] = null; return true; }
const graveTop = (x, p, f, n = 1) => { const out = []; for (let i = p.grave.length - 1; i >= 0 && out.length < n; i--) { const c = p.grave[i]; if (c !== x.src && f(x.card(c), c)) { out.push(c); p.grave.splice(i, 1); } } return out; };
const graveBottom = (x, p, f, n = 1) => { const out = []; for (let i = 0; i < p.grave.length && out.length < n; i++) { const c = p.grave[i]; if (c !== x.src && f(x.card(c), c)) { out.push(c); p.grave.splice(i, 1); i--; } } return out; };
const peekTop = (x, p, f = () => true) => { for (let i = p.grave.length - 1; i >= 0; i--) { const c = p.grave[i]; if (c !== x.src && f(x.card(c), c)) return c; } return null; };

// ---- 소울 ----
const next = (p, at, n, only) => { if (at && only !== 't') p.nextSoul.a[at] = (p.nextSoul.a[at] || 0) + n; if (only !== 'a') p.nextSoul.t += n; };
const nextNeutral = (p, n) => { p.nextSoul.t += n; };
const spendNeutral = (p, n) => { p.soul.t -= Math.min(n, Math.max(0, p.soul.t - Object.values(p.soul.a).reduce((s, v) => s + v, 0))); };

// ---- 필드 ----
const units = p => p.field.filter(u => u && u.kind === 'U');
const AU = x => units(x.me), BU = x => units(x.foe);
const own = (x, u) => x.S.players[u.owner];
const inField = (x, u) => x.live(u);
const alive = (x, L) => L.filter(u => x.live(u));
const fname = (x, p, n) => p.field.some(u => u && x.card(u.card).n === n);
const at = x => u => x.d(u).at, race = (x, r) => u => x.d(u).race === r, aff = (x, a) => u => x.d(u).aff === a;
const best = (L, f) => L.reduce((m, u) => m === undefined || f(u) > f(m) ? u : m, undefined);
const worst = (L, f) => L.reduce((m, u) => m === undefined || f(u) < f(m) ? u : m, undefined);
const symK = (u, k) => { for (let i = u.mods.length - 1; i >= 0; i--) if (u.mods[i].s === 'sym:' + k) return u.mods[i].sym; return u.sym[k] || u.synSym?.[k] || ''; };
const sync = x => x.toBack([]);
const stun = L => { for (const u of L) u.acted = true; };
const stunnedU = (x, u) => u.acted || x.stun(u);
function ready(x, u) { if (u.st) u.st = u.st.filter(s => s.name !== '행동불능'); u.acted = false; }
const perm = (x, L, spec) => x.addT(L, spec, 'permanent');
const rate = (x, L, pct) => { for (const u of L) if (x.live(u)) u.mods.push({ s: 'rate', d: pct / 100, until: 'turn', src: x.src?.id }); };
// 능력치별 코인 개수 변화(그 턴만): n = {ap,dp,hp}
function coinK(x, u, n) { if (!x.live(u)) return; let hit = false; for (const k of S3) if (n[k] && u.coin[k]) { u.mods.push({ s: 'coin_' + k, d: n[k], until: 'turn', src: x.src?.id }); u.coinAdd = u.coinAdd || { ap: 0, dp: 0, hp: 0 }; if (x.S.inBattle) u.coinAdd[k] += n[k]; hit = true; } if (hit) sync(x); }
const hcoin = (x, c, n) => { for (const k of S3) hadd(c, 'coin_' + k, n); };
// 'N 단계별' 한 유닛씩 쓰는 AP 감소(남은 양은 다음 유닛)
function drain(x, L, n, k = 'ap') { for (const u of L) { if (n <= 0) break; const d = Math.min(n, x.st(u, k)); if (d > 0) x.add([u], { [k]: -d }); n -= d; } }
const each = (x, L, n, o) => x.dmg(L, n, o);                 // 유닛마다 같은 값의 단계별 피해
const vals = (x, u) => ({ ap: x.raw(u, 'ap'), dp: x.raw(u, 'dp'), hp: x.st(u, 'hp') });
const sum3 = (x, u) => x.raw(u, 'ap') + x.raw(u, 'dp') + x.st(u, 'hp');
function swapStats(x, a, b) { if (!a || !b) return; const va = vals(x, a), vb = vals(x, b); x.set([a], vb); x.set([b], va); }
function grantP(x, L, name) { for (const u of L) { x.grant([u], name); if (u.gsk?.name === name) u.gsk.left = Infinity; } }
// 필드 객체를 다른 칸·진영으로
function relocate(x, u, side, slot, st) { if (!x.live(u)) return false; const G = x.S.players[side].field; if (slot < 0 || slot >= G.length || G[slot] && G[slot] !== u) return false; own(x, u).field[u.slot] = null; G[slot] = u; u.slot = slot; u.owner = side; if (st) u.acted = true; sync(x); return true; }
const freeSlot = (F, where) => { const i = where === 'last' ? F.findLastIndex(Boolean) + 1 : F.findIndex(o => !o); return i >= 0 && i < F.length && !F[i] ? i : -1; };
const moveTo = (x, u, side, where = 'last', st = false) => relocate(x, u, side, freeSlot(x.S.players[side].field, where), st);
const moveLast = (x, u, side, st = false) => { if (moveTo(x, u, side, 'last', st)) return true; if (u.owner === side) { x.toBack([u]); if (st) u.acted = true; return true; } return false; };
function swapPos(x, a, b) { if (!a || !b || !x.live(a) || !x.live(b)) return false; const pa = own(x, a), pb = own(x, b), sa = a.slot, sb = b.slot, oa = a.owner, ob = b.owner; pa.field[sa] = b; pb.field[sb] = a; a.slot = sb; a.owner = ob; b.slot = sa; b.owner = oa; sync(x); return true; }
// 필드 → 핸드(아이템은 원래 주인 소각장)
function unitToHand(x, u, p) { if (!x.live(u) || hc(p).length >= x.S.opt.hand) return false; const q = own(x, u); q.field[u.slot] = null; if (u.item) q.grave.push(u.item); x.addHand(p, u.card); sync(x); return true; }
// 이름으로 새 필드 객체 만들기 → 새로 생긴 것들
function born(x, name, where = 'next', n = 1, st = false, side = x.me.i, cid) { const F = x.S.players[side].field, old = new Set(F); x.make(name, where, n, false, side, cid); const out = F.filter(o => o && !old.has(o)); if (st) stun(out); return out; }
// 카드 객체를 그대로 필드에(레벨·핸드 변화 유지). 자리 없으면 null
function put(x, c, where = 'next', st = false, side = x.me.i) {
  const d = x.card(c); let [u] = born(x, d.n, where, 1, st, side, d.t === 'U' ? c.id : undefined); if (!u) return null;
  if (u.kind === 'U' && u.card.id !== c.id) { const s = u.slot; x.morphTo(u, c.id); u = x.S.players[side].field[s]; }
  u.card = c; u.lv = c.lvOv ?? d.lv ?? 0;
  if (u.kind === 'U') { if (c.lvOv != null && !c.lvPerm) u.lvBack = d.lv || 0; for (const m of c.hm || []) u.mods.push({ s: m.s, ...(m.set != null ? { set: m.set } : { d: m.d }), until: m.perm ? 'perm' : 'turn', src: 'hand' }); if (c.gsk) u.gsk = { ...c.gsk }; }
  return u;
}
const fromHand = (x, p, c, where = 'next', st = false, side = p.i) => { const u = put(x, c, where, st, side); if (u) pull(p, c); return u; };
const equipN = (x, L, name) => { const id = x.idOf(name, 'I'); if (!id) throw new Error('없는 아이템 ' + name); for (const u of L) x.equip(u, id); };
const freeEquip = (x, L, name) => equipN(x, L.filter(u => !u.item), name);
function takeItem(x, from, to) { const id = from.item.id; x.takeOff(from); x.equip(to, id); sync(x); }
// 지형
const lands = (x, p, f) => p.back.filter(L => f(x.card(L), L));
const killLand = (x, p, f, n = 1) => { let k = 0; while (k < n) { const L = p.back.find(l => f(x.card(l), l)); if (!L) break; x.dropLands(p, l => l === L, 1); k++; } return k; };
const landName = n => d => d.n === n;

// 마법의 상태 유지턴(n_turns:2 등)이 능력치 변화에 섞이지 않게: 기간 없는 증감은 그 턴만(12-22)
const addT = (x, L, spec) => x.addT(L, spec, 'n_turns:1');
function setT(x, L, spec) { for (const u of L) { if (!x.live(u)) continue; for (const [s, v] of Object.entries(spec)) { u.mods.push({ s, set: s === 'hp' ? Math.max(0, v) : v, until: 'turn', src: x.src?.id }); if (s === 'hp') u.dmg = 0; } if (x.st(u, 'hp') <= 0 && !['★', '▲'].includes(symK(u, 'hp'))) x.kill([u]); } }

// ---- 1묶음 ----
function destroyByLv(x, L, f) { const t = L.find(f); if (t) x.kill([t]); }
Object.assign(P, {
  M01235: x => { for (const c of hf(x, x.foe, d => d.t === 'U' && (d.eq || []).some(e => e === '장비' || e === '야수'))) hset(c, 'hp', 1); },
  M01237: x => { const L = AU(x).filter(u => x.d(u).at === '불' && (x.eq(u, '마법') || x.eq(u, '장비'))); x.add(L, { ap: 1, hp: 1 }); x.grant(alive(x, L), '화염공격'); },
  M01238: x => { const h = hc(x.me); if (h.length <= 1) return; const [a, b] = h, n = lvOf(x, a) + lvOf(x, b); toss(x, x.me, a); toss(x, x.me, b); destroyByLv(x, x.B, u => u.lv >= n); },
  M01243: x => { const a = x.A.find(u => x.eq(u, '야수')); if (!a) return; const lv = a.lv; x.kill([a]); if (x.live(a)) return; equipN(x, AU(x).filter(u => x.eq(u, '야수') && u.lv >= lv), '개구리뒷다리'); },
  M01245: x => { if (x.B.length < 2) return; const L = x.B.slice(0, 2), n = half(total(L, u => x.st(u, 'ap'))), t = x.A.at(-1); if (t) x.phys([t], n); stun(alive(x, L)); },
  M01246: x => { const e = x.B.find(u => u.item); if (!e) return; const a = x.A.find(u => x.kind(u) === x.kind(e)); if (a) takeItem(x, e, a); },
  M01247: x => { const n = x.A.filter(u => x.skill(u) !== '일반공격').length, m = x.B.filter(u => x.skill(u) === '일반공격').length; if (n) x.add(x.A, { ap: n }); if (m) x.add(x.B, { dp: -m, hp: -m }); },
  M01249: x => { x.coin(x.A.filter(u => x.d(u).at === '대지'), 1); for (const c of hf(x, x.me, d => d.t === 'U' && d.at === '대지')) hcoin(x, c, 1); },
  M01251: x => { const f = c => x.card(c).t === 'M' && ms(x, c) === 0 && lvOf(x, c) >= 3; for (const c of hc(x.foe).filter(f)) toss(x, x.foe, c); x.kill(x.magics(x.foe).filter(m => f(m.card))); },
  M01254: x => { const u = x.A[0]; if (!u) return; x.status([u], '하급행운', Infinity); for (const s of u.st || []) s.left = s.total = Infinity; },
  M01259: x => { const a = x.A.at(-1); if (a) drain(x, x.B, x.st(a, 'ap')); },
  M01262: x => { const a = best(x.A, u => u.lv); if (!a) return; const e = x.B.find(u => u.lv >= a.lv); if (!e) return; const sa = x.skill(a), se = x.skill(e); swapStats(x, a, e); if (sa !== se) { x.grant(alive(x, [a]), se); x.grant(alive(x, [e]), sa); } },
  M01265: x => { const a = x.A.find(u => x.d(u).at === '숲' && x.eq(u, '마법')), e = a && x.facing(a); if (e) x.set([e], { ap: 1, hp: 1 }); },
  M01270: x => { const c = hf(x, x.me, d => d.at === '대지')[0]; if (!c) return; const n = x.nlen(x.card(c)); stun([...x.A, ...x.B].filter(u => x.len(u) === n)); },
  M01272: x => rate(x, x.A.filter(u => x.coins(u) === 1), 50),
  M01274: x => { const c = hf(x, x.me, d => d.t === 'M' || d.t === 'U')[0]; if (!c) return; const n = x.nlen(x.card(c)); toss(x, x.me, c); for (const e of hf(x, x.foe, d => x.nlen(d) === n)) toss(x, x.foe, e); },
  M01284: x => { const more = x.foe.soul.t >= x.me.soul.t; equipN(x, x.A.filter(u => x.d(u).aff === '위치'), more ? '마녀주술단지' : '유령향로'); },
  M01285: x => { const n = half(total(hf(x, x.me, d => d.at === '불').slice(0, 2), c => x.card(c).t === 'U' ? x.handColored(c) : ys(x,c))); if (n) x.hp(x.B.slice(0, 2), n); },
  M01287: x => { const n = x.hand(x.me).filter(d => d.t === 'U' && d.at === '불').length; if (n) x.add(x.A.filter(u => x.d(u).at === '불').slice(0, 2), { dp: n }); },
  M01288: x => { const a = best(x.A, u => u.lv); if (!a) return; const n = a.lv; x.vanish([a]); if (x.live(a)) return; for (const u of AU(x).slice(0, n)) ready(x, u); },
  M01289: x => { for (const u of x.A.filter(v => x.d(v).at === '물')) { const n = x.coinN(u, 'dp'); x.symbol([u], 'dp=★'); if (n) coinK(x, u, { ap: n, hp: n }); } },
  M01290: x => { const n = x.A.filter(u => x.d(u).race === '머메이드').length; if (!n) return; const L = x.B.slice(0, n); x.add(L, { ap: -n }); x.symbol(alive(x, L), 'ap=★'); for (const u of alive(x, L)) x.hp([u], x.coins(u)); },
  M01292: x => { const i = x.me.back.findIndex(L => x.card(L).n === '가을의물든숲'); if (i < 0 || x.foe.back.length >= x.S.opt.backfield) return; x.foe.back.push(x.me.back.splice(i, 1)[0]); sync(x); x.pool(x.B, x.foe.back.length, 'HP'); },
  M01297: x => { if (!x.B.length) return; const lv = Math.min(...x.B.map(u => u.lv)); for (const c of hf(x, x.me, d => d.t === 'U' && d.at === '대지')) setCost(c, { 대지: lv }, lv); },
  M01299: x => { if (!killLand(x, x.me, d => d.at === '대지')) return; x.hp1(BU(x), u => Math.abs(u.slot + 1 - u.lv)); },
  M01300: x => { for (const u of x.B) for (const [at_, v] of Object.entries(costOf(x, u.card).a || {})) if (v > 0) next(x.me, at_, v); },
  M01302: x => { const X = u => ['ap', 'dp', 'hp'].some(k => u.coin[k]?.op === 'x'); rate(x, x.A.filter(u => x.d(u).at === '빛' && X(u)), 20); rate(x, x.B.filter(X), -20); },
  M01308: x => { for (const p of [x.me, x.foe]) for (const c of hf(x, p, landC)) toss(x, p, c); },
  M01310: x => { const a = x.empty(x.me), b = x.S.opt.backfield - x.me.back.length, c = x.handEmpty(x.me); if (a === b || b === c || a === c) return; destroyByLv(x, x.B, u => u.lv === a + b + c); },
  M01311: x => { const a = x.A[0]; if (!a) return; const n = costOf(x, a.card).a?.물 || 0; if (!n) return; const [p, q, r] = x.B; if (p) x.add([p], { ap: -n }); if (q) x.add([q], { dp: -n }); if (r) x.add([r], { hp: -n }); },
  M01322: x => { const n = total(x.B, u => S3.reduce((s, k) => s + Math.max(0, x.st(u, k) - u.base[k]), 0)); if (n) x.pool(x.B, n, 'HP'); },
  M01323: x => { if (!x.A.some(u => x.d(u).race === '유니콘')) return; x.add(x.A, { ap: 3, hp: 3 }); rate(x, x.A, 20); },
  M01327: x => { let n = 0; for (const u of x.A.filter(v => x.eq(v, '야수'))) { const d = {}; for (const k of S3) if (x.raw(u, k) > 0) { d[k] = -1; n++; } x.add([u], d); } if (n) x.pool([...BU(x)].reverse(), n, 'HP'); },
  M01330: x => { const a = x.A.find(u => x.d(u).at === '불' && u.item); if (!a) return; const n = x.ilv(a) * 2; x.me.soul.a.불 = (x.me.soul.a.불 || 0) + n; x.me.soul.t += n; },
  M01332: x => { const h = hf(x, x.me, magicC)[0]; if (!h) return; const lv = lvOf(x, h); for (const c of hf(x, x.me, d => d.t === 'U' && d.at === '물').filter(c => lvOf(x, c) <= lv).slice(0, Math.min(2, x.empty(x.me))).reverse()) fromHand(x, x.me, c, 'next'); },
  M01336: x => { const a = worst(x.A.filter(u => x.eq(u, '야수')), u => u.lv), e = best(x.B.filter(u => x.eq(u, '야수')), u => u.lv); if (a && e) x.add([a], { ap: x.st(e, 'ap'), hp: x.st(e, 'hp') }); },
  M01337: x => { const u = x.A.find(v => v.lv <= 3), c = hf(x, x.me, unitC).find(c => lvOf(x, c) >= 5); if (!u || !c) return; const side = x.me.field, s = u.slot, old = u.card, i = x.me.hand.indexOf(c); x.morphTo(u, c.id); const n = side[s]; if (n === u) return; n.card = c; n.lv = lvOf(x, c); for (const m of c.hm || []) n.mods.push({ s: m.s, ...(m.set != null ? { set: m.set } : { d: m.d }), until: m.perm ? 'perm' : 'turn', src: 'hand' }); const k = x.me.grave.indexOf(old); if (k >= 0) x.me.grave.splice(k, 1); x.me.hand[i] = old; x.carry(u); x.ungear(old, 'keep', x.me); sync(x); },
  M01340: x => { x.me.lp += hf(x, x.me, itemC).length; },
  M01345: x => x.status([...x.A, ...x.B].filter(u => u.st?.length), '데스', 1),
  M01346: x => { if (x.foe.lp < x.me.lp) for (const c of hf(x, x.foe, unitC)) relv(x, c, lvOf(x, c) + 1); },
  M01350: x => { const act = u => !stunnedU(x, u); if (x.A.some(act) || x.B.some(act)) return; x.pool(x.B, total(x.A, u => u.lv), DH); },
  M01352: x => { const n = total(x.A.filter(u => x.d(u).at === '불'), u => u.coin.dp?.op === '-' ? x.coinN(u, 'dp') : 0); if (n) x.pool(x.B, n, DH); },
  M01355: x => { for (const c of hf(x, x.me, d => d.t === 'U' || d.t === 'M')) { const t = costOf(x, c).t, up = x.handUp(c); c.costOv = { a: {}, t }; if (x.card(c).t === 'U') x.setHandUp(c, up); } },   // 유지비는 그대로(원작)
  M01358: x => { for (const u of x.A) { if (!u.st?.length) continue; u.st = []; } sync(x); },
  M01362: x => { const L = x.B.filter(u => u.item && x.S.cards[u.item.id].at !== x.d(u).at); let n = 0; for (const u of L) { x.kill([u]); if (!x.live(u)) n++; } nextNeutral(x.me, -n); },
  M01365: x => { const L = x.A.filter(u => { const n = S3.map(k => x.coinN(u, k)); return n[0] > 0 && n[0] === n[1] && n[1] === n[2]; }); if (L.length) x.add(L, { ap: L.length, hp: L.length }); },
  M01367: x => { stun(x.B.filter(u => ['▲', '★'].includes(symK(u, 'dp')))); x.vanish(x.B.filter(u => ['▲', '★'].includes(symK(u, 'hp')))); },
  M01368: x => { const a = x.A.find(u => u.lv >= 3 && x.eq(u, '야수')), e = x.B.find(u => u.lv >= 3 && (x.eq(u, '장비') || x.eq(u, '마법'))); if (a && e) swapPos(x, a, e); },
  M01370: x => { const c = graveTop(x, x.foe, unitC)[0]; if (!c) return; const lv = x.card(c).lv; const t = best(x.B.filter(u => u.lv < lv), u => u.lv); if (t) x.kill([t]); },
  M01374: x => { const c = hf(x, x.me, magicC)[0]; if (!c) return; const n = lvOf(x, c); x.add(x.A, { ap: n }); relv(x, c, n + 1); },
  M01375: x => { const c = hf(x, x.me, unitC)[0]; if (!c) return; const lv = lvOf(x, c), v = Object.fromEntries(S3.map(k => [k, hstat(x, c, k)])); x.set(x.B.slice(0, 2).filter(u => u.lv >= lv), v); const p = x.A.find(u => x.d(u).race === '펭귄'); if (p) freeEquip(x, [p], '펭귄깃발'); },
  M01384: x => { const c = hf(x, x.me, unitC).reduce((m, c) => !m || x.nlen(x.card(c)) < x.nlen(x.card(m)) ? c : m, null), e = best(x.B, u => x.len(u)); if (!c || !e) return;
    const d = Math.abs(x.len(e) - x.nlen(x.card(c))), ec = e.card, s = e.slot, i = x.me.hand.indexOf(c); x.morphTo(e, c.id); const n = x.foe.field[s]; if (n === e) return; n.card = c; n.lv = lvOf(x, c);
    const k = x.foe.grave.indexOf(ec); if (k >= 0) x.foe.grave.splice(k, 1); x.me.hand[i] = ec; if (d) x.add(BU(x).filter(u => u !== n), { ap: -d, dp: -d });
    for (const [at_, v] of Object.entries(costOf(x, ec).a || {})) if (v > 0) next(x.me, at_, v); },
  M01386: x => { const a = x.A.find(u => u.item); if (!a) return; x.breakItem(a); const c = best(hc(x.foe), c => lvOf(x, c)); if (c) toss(x, x.foe, c); },
  M01390: x => { const n = x.handEmpty(x.foe); if (n) next(x.me, '물', n); },
  M01392: x => { const n = x.foe.grave.length % 10, k = graveTop(x, x.foe, () => true, n).length; if (k) x.pool(x.B, k, 'AP→DP→HP'); },
  M01398: x => { const n = x.me.back.length, c = hf(x, x.me, d => d.t === 'U' && d.lv != null && (d.eq || []).some(e => e === '마법' || e === '장비')).find(c => lvOf(x, c) === n); if (c) fromHand(x, x.me, c, 'next'); if (x.me.back.length && hc(x.me).length < x.S.opt.hand) { x.addHand(x.me, x.me.back.shift()); sync(x); } },
  M01399: x => { const c = hf(x, x.me, d => d.t === 'U' && (d.eq || []).includes('야수')).find(c => lvOf(x, c) >= 6); if (!c) return; toss(x, x.me, c); x.kill(x.B.filter(u => u.lv >= 6 && x.eq(u, '야수'))); },
  M01402: x => { const a = x.A[0]; if (!a) return; const eq = x.d(a).eq || []; for (const u of x.B) u.eqOv = [...eq]; sync(x); },
  M01407: x => { const a = x.A[0]; if (!a) return; x.kill([a]); if (x.live(a)) return; const c = best(hc(x.foe), c => lvOf(x, c)); if (!c || hc(x.me).length >= x.S.opt.hand) return; const t = costOf(x, c).t; c.costOv = { a: {}, t }; pull(x.foe, c); x.addHand(x.me, c); },
  M01409: x => {
    const c = hf(x, x.me, unitC)[0]; if (!c) return;
    const n = x.handNeutral(c); if (!n) return;
    const k = costOf(x,c), at = x.card(c).at, a = { ...k.a };
    if (at && at !== '없음' && at !== '무') a[at] = (a[at] || 0) + n;
    c.costOv = { a, t: k.t }; c.hup = (c.hup || 0) - n;
  },
  M01418: x => { const m = x.magics(x.foe)[0]; if (!m) return; const n = x.nlen(x.card(m.card)); for (const c of hf(x, x.foe, d => x.nlen(d) === n)) toss(x, x.foe, c); },
  M01419: x => { const a = x.A[0], e = x.B[0]; if (a && e && uys(x, a) === uys(x, e)) stun([a, e]); },
  M01420: x => { const a = x.A.find(u => !stunnedU(x, u)); if (!a) return; const y = uys(x, a), m = ums(x, a), [p, q] = x.B; x.toDeck([a]); if (p) x.hp([p], y); if (q) x.hp([q], m); },
  M01422: x => { const m = x.magics(x.foe)[0]; if (m && m.lv <= hf(x, x.me, unitC).length * 2) x.kill([m]); },
  M01424: x => { const c = hf(x, x.me, d => d.t === 'U' && (d.eq || []).includes('야수'))[0]; if (!c) return; const n = ms(x, c); toss(x, x.me, c); const a = x.A.find(u => x.eq(u, '장비')); if (a && n) x.add([a], { ap: n, dp: n }); },
  M01425: x => { const a = hf(x, x.me, unitC)[0], b = hf(x, x.foe, unitC)[0]; if (!a || !b) return; const n = Math.abs(lvOf(x, a) - lvOf(x, b)); toss(x, x.me, a); toss(x, x.foe, b); if (n) x.hp(x.B.slice(0, 1), n); },
  M01427: x => { const n = x.foe.back.length, c = hf(x, x.me, d => d.t === 'U' && (d.eq || []).includes('장비')).find(c => lvOf(x, c) === n); if (c) fromHand(x, x.me, c, 'last'); },
  M01428: x => { const m = x.magics(x.foe)[0]; if (m && m.lv <= x.me.lp * 2) x.kill([m]); },
  M01431: x => { const c = hf(x, x.foe, unitC)[0]; if (!c) return; const n = lvOf(x, c); x.hp(x.B, n); fromHand(x, x.foe, c, 'last'); },
  M01440: x => { const n = graveTop(x, x.foe, unitC, x.me.back.length).length, a = x.A[0]; if (n && a) x.add([a], { ap: n }); },
  M01442: x => { x.coin(x.A, 2); rate(x, x.A, -10); },
  M01443: x => { const [a, b] = hf(x, x.me, notLand); if (!a || !b) return; const ka = costOf(x, a), kb = costOf(x, b), A = { a: { ...ka.a }, t: ka.t }, B = { a: { ...kb.a }, t: kb.t }; const ua = x.card(a).t === 'U' ? x.handUp(a) : null, ub = x.card(b).t === 'U' ? x.handUp(b) : null, N = k => k.t - Object.values(k.a).reduce((p, q) => p + q, 0); setCost(a, B.a, B.t); setCost(b, A.a, A.t); x.setHandUp(a, ub ?? N(B)); x.setHandUp(b, ua ?? N(A)); },
  M01444: x => { const c = hf(x, x.me, unitC)[0]; if (!c) return; const lv = lvOf(x, c); if (!fromHand(x, x.me, c, 'next', true, x.foe.i)) return; for (const m of hf(x, x.foe, magicC).filter(m => lvOf(x, m) <= lv).reverse()) if (x.frontMagic(m.id)) pull(x.foe, m); },
  M01447: x => { const a = x.A.at(-1), e = x.B[0]; let n = a && e ? x.coins(a) * x.coins(e) : 0; if (x.A.some(u => ['한량장군', '낭만기사', '무뢰군사', '풍류군사', '엘리온'].includes(x.d(u).n))) n += 5; if (n) x.pool(x.B, n); },
  M01449: x => { const a = x.A[0]; if (!a || a.item) return; const ap = x.st(a, 'ap'), e = x.B.find(u => u.item && ap > u.lv); if (e) takeItem(x, e, a); },
  M01450: x => { const L = x.me.back.at(-1); if (!L) return; const n = x.nlen(x.card(L)); x.dropLands(x.me, l => l === L, 1); const c = hf(x, x.me, d => d.t === 'U' && x.nlen(d) === n)[0]; if (c) fromHand(x, x.me, c, 'last'); },
  M01451: x => x.kill(x.B.slice(0, 2).filter(u => x.raw(u, 'ap') <= x.turn % 10 && x.raw(u, 'dp') <= Math.floor(x.turn / 10) % 10)),
  M01454: x => { const n = x.me.soul.a.빛 || 0; if (!n) return; x.me.soul.a.빛 = 0; x.me.soul.t -= n; x.pool(x.B, n); },
  M01455: x => { const n = x.A.filter(u => x.skill(u) === '일반공격').length; const L = x.B.filter(u => x.skill(u) !== '일반공격').slice(0, n), k = L.length; if (!k) return; x.grant(L, '일반공격'); x.add(x.B, { ap: -k }); rate(x, alive(x, x.B), -10 * k); },
  M01456: x => { const c = hf(x, x.me, d => d.t === 'U' && d.race === '에카마엘')[0]; if (!c) return; const n = S3.reduce((s, k) => s + hstat(x, c, k), 0); toss(x, x.me, c); x.pool(x.B, n); },
  M01460: x => { const c = hf(x, x.me, itemC)[0]; if (!c) return; const lv = lvOf(x, c); toss(x, x.me, c); x.regive(c, x.A.filter(u => x.d(u).race === '에카마엘' && u.lv >= lv)); },
  M01461: x => { const L = x.A.filter(u => x.d(u).race === '에카마엘'); x.coin(L, 1); rate(x, L, 50); },
  M01463: x => { const a = best(x.A, u => u.lv), e = best(x.B, u => u.lv); if (!a || !e) return; const lv = a.lv; x.hp([e], lv); if (x.live(e) && x.st(e, 'hp') <= lv) { x.foe.field[e.slot] = null; if (e.item) x.foe.grave.push(e.item); x.me.grave.push(e.card); sync(x); } },
  M01464: x => rate(x, x.A, x.turn % 2 ? 50 : -50),
  M01465: x => { const a = total(x.A, u => u.kills || 0), b = total(x.B, u => u.kills || 0); if (a === b) return; const n = Math.max(a, b), [w, l] = a > b ? [x.A, x.B] : [x.B, x.A]; x.add(w, { ap: n, hp: n }); x.add(l, { ap: -n, hp: -n }); },
  M01468: x => { for (const c of hf(x, x.foe, unitC)) { for (const k of ['ap', 'hp']) hset(c, k, half(hstat(x, c, k))); hcoin(x, c, -1); } },
  M01479: x => { const lv = [x.A.length, x.B.length]; for (const c of hf(x, x.foe, d => d.t !== 'L').filter(c => lv.includes(lvOf(x, c)))) toss(x, x.foe, c); },
  M01480: x => { const L = x.B.filter(u => stunnedU(x, u)); x.set(L, { ap: 1, dp: 0, hp: 1 }); for (const u of alive(x, L)) ready(x, u); },
  M01481: x => { const all = [...x.A, ...x.B]; const plan = all.map(u => { const same = all.filter(v => v !== u && x.kind(v) === x.kind(u)).length; return [u, same, all.length - 1 - same]; }); for (const [u, s, d] of plan) x.add([u], { ap: s, hp: -d }); },
  M01483: x => { const L = x.B.filter(u => x.skill(u) !== '일반공격'); x.add(L, { ap: -2 }); x.grant(alive(x, L), '솔생성'); },
});

// ---- 2묶음 ----
Object.assign(P, {
  M01486: x => { const a = x.A[0]; if (!a) return; const m = ums(x, a), y = uys(x, a); x.kill([a]); if (x.live(a)) return; nextNeutral(x.me, m); nextNeutral(x.foe, -y); },
  M01487: x => { const a = x.A.find(u => !stunnedU(x, u)); if (!a) return; stun([a]); const e = x.B.find(u => stunnedU(x, u)); if (e) x.kill([e]); },
  M01489: x => x.grant(x.A.slice(0, Math.floor((x.me.soul.a.불 || 0) / 3)), '흡혈공격'),
  M01492: x => { let k = 0; for (const c of hf(x, x.me, unitC).filter(c => [3, 4].includes(lvOf(x, c)))) if (fromHand(x, x.me, c, 'next')) k++; if (k) next(x.me, '물', -k); },
  M01494: x => { const a = x.A[0]; if (!a) return; const lv = a.lv; x.kill([a]); if (x.live(a)) return; x.phys(x.B.slice(0, x.handEmpty(x.me)), lv); },
  M01495: x => { const n = total(x.A, u => x.st(u, 'dp')), c = hf(x, x.me, unitC).find(c => lvOf(x, c) <= n); if (!c) return; const u = fromHand(x, x.me, c, 'next'); if (u) x.toFront(u); },
  M01497: x => { x.grant([...x.A, ...x.B], '일반공격'); x.coin(x.A, 1); },
  M01503: x => { const a = hf(x, x.me, notLand)[0], b = hf(x, x.foe, notLand)[0]; if (!a || !b) return; const la = lvOf(x, a), lb = lvOf(x, b); setCost(a, { [x.card(a).at]: lb }, lb); setCost(b, { [x.card(b).at]: la }, la); },
  M01504: x => { for (const c of hf(x, x.foe, magicC)) { pull(x.foe, c); x.foe.deck.push(c); } for (const c of hf(x, x.me, magicC).reverse()) { pull(x.me, c); x.me.deck.unshift(c); } },
  M01506: x => { const e = best(x.B, u => x.st(u, 'ap')); if (!e) return; const d = 9 - x.st(e, 'ap'); if (d <= 0) return; x.set([e], { ap: 9 }); each(x, x.B.filter(u => u !== e), d); },
  M01512: x => { const L = x.A.filter(u => x.d(u).at === '빛'), plan = L.slice(0, x.B.length).map((u, i) => [x.B[i], Math.abs((costOf(x, u.card).a?.빛 || 0) - x.st(x.B[i], 'dp'))]); for (const [e, n] of plan) x.dmg([e], n, DH); },
  M01513: x => { if (!x.pureSoul('빛') || !hc(x.me).length || !hc(x.foe).length) return;
    const sides = [x.me, x.foe], hn = Math.min(...sides.map(p => hc(p).length)), fn = Math.min(...sides.map(p => p.field.filter(Boolean).length));
    for (const p of sides) for (const c of hc(p).slice(hn)) toss(x, p, c);
    for (const p of sides) for (const u of p.field.filter(Boolean).slice(fn).reverse()) x.kill([u]);
    if (x.both(x.me, '세인트마스터')) x.me.deck.unshift(...graveTop(x, x.me, () => true, 3).reverse()); },
  M01515: x => { const a = x.A[0]; if (!x.pureSoul('금속') || !a) return; const lv = a.lv, meta = x.both(x.me, '메탈마스터') > 0, made = [];
    for (let i = x.me.grave.length - 1; i >= 0; i--) { const c = x.me.grave[i]; if (c === x.src || x.card(c).t !== 'U' || x.card(c).lv <= lv) continue; const u = put(x, c, 'next'); if (!u) break; x.me.grave.splice(x.me.grave.indexOf(c), 1); made.push(u); }
    if (made.length === 1) x.status(made, '금욕', meta ? Infinity : 1); else if (meta) x.status(made, '금욕', 1); },
  M01520: x => { const a = x.A[0]; if (!a) return; const lv = a.lv; x.status([a], '데스', 2); const e = best(x.B.filter(u => u.lv < lv), u => u.lv); if (e) { x.status([e], '데스', 2); if (moveTo(x, e, x.me.i, 'last')) ready(x, e); } },
  M01521: x => { const L = x.me.grave.filter(c => c !== x.src).slice(-3); if (L.length < 3 || !L.every(c => x.card(c).t === 'U')) return; const n = total(L, c => x.card(c).lv); const t = best(x.B.filter(u => u.lv <= n), u => u.lv); if (t) x.kill([t]); },
  M01523: x => { if (hc(x.foe).length >= x.foe.deck.length) return; let n = 0; for (const c of hc(x.me)) if (toss(x, x.me, c)) n++; x.foe.deck.splice(0, n); },
  M01524: x => { let n = 0; for (const u of x.A.filter(u => x.skill(u).split('/').includes('출혈공격'))) { const y = uys(x, u); if (u.lvBack == null) u.lvBack = u.lv; u.lv += y; n += y; x.grant([u], '일반공격'); } if (n) each(x, x.B.slice(0, 2), n, DH); },
  M01529: x => { const e = x.B[0]; if (!e) return; const n = x.len(e), c = best(hf(x, x.foe, magicC).filter(c => lvOf(x, c) < n), c => lvOf(x, c)); if (c) fromHand(x, x.foe, c, 'next', true, x.me.i); },
  M01534: x => { const L = x.A.filter(u => x.d(u).aff === '길단'), plan = L.map(u => [u, uys(x, u), ums(x, u)]); for (const [u, y, m] of plan) x.add([u], { ap: y, hp: m }); for (const c of hf(x, x.me, d => d.t === 'U' && d.aff === '길단')) { hadd(c, 'ap', x.handColored(c)); hadd(c, 'hp', x.handNeutral(c)); } },
  M01535: x => { const n = x.A.filter(u => !u.kills).length + 1, m = x.B.filter(u => u.kills).length; x.add(x.A, { ap: n, hp: n }); if (m) x.add(x.B, { ap: -m, hp: -m }); },
  M01538: x => { let n = 0; for (const u of x.A) { const b = S3.map(k => x.raw(u, k)); u.dmg = 0; u.apDmg = 0; u.dpDmg = 0; u.mods = u.mods.filter(m => !(S3.includes(m.s) && m.d < 0)); S3.forEach((k, i) => { n += Math.max(0, x.raw(u, k) - b[i]); }); } if (n) x.pool(x.B, n); },
  M01539: x => { const n = x.mu(x.me), e = x.B.find(u => x.eq(u, '야수') && u.lv === n); if (!e) return; moveTo(x, e, x.me.i, 'next', true); },
  M01540: x => { for (const u of x.A.filter(v => x.d(v).race === '엔젤')) for (const s of ['하급강화', '하급행운', '하급생명회복']) x.status([u], s, 3); },
  M01541: x => { const k = graveBottom(x, x.me, d => d.t === 'U' && d.race === '에카마엘', x.B.length).length; for (const u of x.B.slice(0, k)) x.status([u], '데스', u.lv % 2 ? 1 : 2); },
  M01542: x => { const c = hf(x, x.me, d => d.t === 'U' && d.race === '에카마엘')[0]; if (!c) return; const hp = Math.max(0, hstat(x, c, 'hp') - 1), dp = Math.max(0, hstat(x, c, 'dp')); hset(c, 'dp', 0); hset(c, 'hp', 1); if (hp) x.add(x.A, { ap: hp }); if (dp) x.add(AU(x), { hp: dp }); },
  M01543: x => { const a = x.A.find(u => x.d(u).race === '에카마엘'); if (!a) return; const p = x.len(a) % 2, n = hf(x, x.me, d => x.nlen(d) % 2 === p).length; if (n) x.hp(x.B, n); },
  M01545: x => { const n = x.A.filter(u => x.d(u).race === '에카마엘' && u.item).length; if (!n) return; const T = n % 2 ? ['L', 'M'] : ['U', 'I']; for (const c of hf(x, x.foe, d => T.includes(d.t)).slice(0, n)) toss(x, x.foe, c); },
  M01548: x => { const ek = L => x.card(L).race === '에카마엘', a = x.me.back.slice(0, 5).filter(ek).length, b = x.me.back.slice(5, 10).filter(ek).length; x.add(x.B, { ap: -a, hp: -b }); },
  M01552: x => { if (!x.A.length) return; for (const u of [x.A[0], x.B[0]]) if (u) { if (x.has(u, '데스')) u.st = u.st.filter(s => s.name !== '데스'); else x.status([u], '데스', 1); } },
  M01554: x => { const c = hf(x, x.me, unitC)[0]; if (!c) return; const n = x.nlen(x.card(c)), e = x.B.find(u => x.len(u) === n); if (e) x.hp([e], n); },
  M01555: x => { const a = x.A.find(u => x.skill(u).split('/').includes('조롱공격')); if (!a) return; const p = x.st(a, 'hp') % 2; for (const e of x.B.filter(u => x.st(u, 'hp') % 2 === p)) { const d = x.st(e, 'hp') - 1; x.set([e], { hp: 1 }); if (d > 0 && x.live(e)) x.add([e], { ap: d }); } },
  M01558: x => { const n = x.A.filter(u => x.d(u).at === '물' && x.eq(u, '장비')).length; if (n) for (const c of hf(x, x.me, d => d.t === 'M' && d.at === '물')) if (lvOf(x, c) > 1) relv(x, c, Math.max(1, lvOf(x, c) - n)); },
  M01560: x => { const n = total(x.A, u => costOf(x, u.card).a?.숲 || 0); if (n) nextNeutral(x.me, n); },
  M01561: x => { const n = (x.me.soul.a.숲 || 0) - Math.max(0, ...Object.values(x.foe.soul.a)); if (n > 0) x.pool(x.B, n); },
  M01563: x => { const a = x.A[0]; if (!a) return; const e = x.B[0]; if (e && !e.kills) { x.kill([e]); if (!x.live(e)) return; } x.kill([a]); },
  M01564: x => { const c = hf(x, x.me, itemC)[0]; if (!c) return; const lv = lvOf(x, c), L = x.B.filter(u => x.coins(u) <= lv), n = total(L, u => x.coins(u)); x.coinSet(L, 0); const a = x.A[0]; if (a && n) x.coin([a], Math.min(5, n)); },
  M01567: x => { const c = hf(x, x.me, unitC)[0]; if (!c) return; toss(x, x.me, c); x.me.lp *= 2; },
  M01568: x => { const u = hf(x, x.foe, unitC).length, m = hf(x, x.foe, magicC).length; const d = u > m ? { hp: -2 } : m > u ? { dp: -2 } : { dp: -2, hp: -2 }; x.add(x.B, d); },
  M01569: x => { equipN(x, x.A.filter(u => x.d(u).race === '엔젤' && u.lv <= 3), '천사의날개'); equipN(x, AU(x).filter(u => x.d(u).race === '엔젤' && u.lv >= 4), '하늘문의열쇠'); },
  M01570: x => { const e = x.B[0], n = x.mu(x.me); if (e && e.lv <= n) { x.kill([e]); spendNeutral(x.me, n); } },
  M01574: x => { const c = hf(x, x.me, d => d.t === 'U' && d.race === '스켈톤')[0]; if (!c) return; const v = Object.fromEntries(S3.map(k => [k, hstat(x, c, k)])), sk = c.gsk?.name || x.card(c).sk; toss(x, x.me, c); const a = x.A.find(u => x.d(u).race === '스켈톤'); if (!a) return; x.add([a], v); x.grant(alive(x, [a]), sk || '일반공격'); },
  M01575: x => { const a = x.A[0]; if (!a) return; const k = a.kills || 0; for (const c of hf(x, x.foe, unitC).filter(c => lvOf(x, c) <= k)) toss(x, x.foe, c); a.kills = 0; },
  M01578: x => { const a = x.A[0]; if (!a) return; const h = [x.st(a, 'ap'), x.st(a, 'hp')], e = x.B.find(u => h.includes(x.st(u, 'hp'))); if (!e) return; if (moveTo(x, e, x.me.i)) { ready(x, e); if (moveTo(x, a, x.foe.i)) ready(x, a); } else if (moveTo(x, a, x.foe.i)) { ready(x, a); if (moveTo(x, e, x.me.i)) ready(x, e); } },
  M01579: x => { const lv = x.srcLv(), c = hf(x, x.foe, d => d.t === 'U' || d.t === 'M').find(c => lvOf(x, c) < lv); if (c && fromHand(x, x.foe, c, 'last', true, x.me.i)) return; if (x.src) relv(x, x.src, lv + 1); },
  M01580: x => { if (x.mu(x.me) !== x.mu(x.foe)) return; for (const c of hc(x.foe).slice(0, hf(x, x.me, magicC).length)) toss(x, x.foe, c); },
  M01586: x => { const a = x.A[0]; if (!a) return; const e = x.B.find(u => x.coins(u) === x.coins(a) && x.kind(u) === x.kind(a)); if (e) swapPos(x, a, e); },
  M01587: x => { const a = x.A[0], e = x.B[0]; if (!a || !e) return; const d = x.coins(a) - x.coins(e); if (d > 0) x.add(x.A, { ap: d }); else if (d < 0) x.add(x.B, { hp: d }); },
  M01591: x => { const k = Math.min(x.A.length, x.B.length), n = Math.abs(total(x.A.slice(0, k), u => x.len(u)) - total(x.B.slice(0, k), u => x.len(u))); if (n) x.pool(x.B, n, 'HP'); },
  M01592: x => { const T = x.B.slice(0, 3), L = T.filter(u => T.some(v => v !== u && x.skill(v) === x.skill(u) && x.skill(u) !== '일반공격')); if (L.length) x.symbol(L, 'ap=★0;dp=▼;hp=▼'); },
  M01593: x => { for (const c of hf(x, x.foe, notLand)) { const at_ = x.card(c).at; if (!at_ || at_ === '없음') { if (x.card(c).t === 'U') x.setHandUp(c, 0); continue; } const t = costOf(x, c).t;   // 무속성 유닛은 모두 NCS(원작)
    c.costOv = { a: { [at_]: t }, t }; } },
  M01596: x => { const L = x.A.filter(u => x.d(u).at === '암흑').slice(0, 2), plan = L.map(u => [u, Math.max(0, x.st(u, 'ap')) + Math.max(0, x.st(u, 'dp')) + Math.max(0, x.st(u, 'hp') - 1), x.facing(u)]); for (const [u] of plan) x.set([u], { ap: 0, dp: 0, hp: 1 }); for (const [, n, e] of plan) if (e && n) x.dmg([e], n); },
  M01598: x => { const a = best(x.A, u => u.lv), /* 속성을 가리지 않음(원작 0x63d610) */ n = a ? ums(x, a) : null, has = x.A.some(u => ['카룸무', '젊은조언자'].includes(x.d(u).n)); if (a && x.B.some(u => ums(x, u) === n)) { const v = n + (has ? 2 : 0); if (v) x.dmg(x.B, v, DH); } else if (has) x.dmg(x.B, 2, DH); },
  M01599: x => { const g = x.me.grave.filter(c => c !== x.src && x.card(c).n === '헬크로스').length; const more = x.A.some(u => ['메사', '메이', '메사의수호병', '메이의수호병'].includes(x.d(u).n)); const k = g + (more ? 1 : 0); if (k) x.phys(x.B.slice(0, k), Math.min(5, g + 2)); },
  M01600: x => { const R = d => (d.sk || '').split('/').includes('장거리공격'), n = hf(x, x.me, d => d.t === 'U' && R(d)).length, m = x.A.filter(u => x.skill(u).split('/').includes('장거리공격')).length; if (n || m) x.add(x.B, { dp: -n, hp: -m }); },
  M01604: x => { let k = Math.floor(graveTop(x, x.me, unitC, 999).length / 5); if (!k) return; k = Math.min(k, x.me.field.filter(o => !o).length); for (const c of graveTop(x, x.foe, magicC, k)) if (!put(x, c, 'next')) x.foe.grave.push(c); },
  M01605: x => { const a = x.A.find(u => x.d(u).at === '숲'); if (!a) return; const h = x.st(a, 'hp'); x.set(x.B.slice(0, 3), { ap: h, hp: h }); },
  M01608: x => { x.foe.back.slice(0, 2).forEach((L, i) => { const e = x.B[i]; if (e) x.add([e], { ap: -x.nlen(x.card(L)) }); }); },
  M01613: x => { for (const u of x.B) { const n = ums(x, u); if (n) { x.add([u], { ap: -n }); x.symbol(alive(x, [u]), 'ap=▼'); } } for (const u of x.A) { const n = uys(x, u); if (n) { x.add([u], { ap: n }); x.symbol([u], 'ap=▲'); } } },
  M01614: x => { const c = peekTop(x, x.foe); if (!c) return; const lv = x.card(c).lv, t = x.foe.field.find(u => u && u.lv === lv); if (t) x.vanish([t]); },
  M01618: x => { const L = x.A.slice(0, x.B.length); if (!L.length) return; x.status(L, '데스', 1); for (const c of hc(x.foe).slice(0, half(L.length))) toss(x, x.foe, c); },
  M01620: x => { for (const c of hf(x, x.me, d => d.t === 'M' && d.at === '불' && d.tm !== '방어')) { const y = ys(x, c), m = ms(x, c); const u = x.A.find(u => !stunnedU(x, u) && (y && uys(x, u) === y || m && ums(x, u) === m)); if (!u) continue; const s = u.slot, i = x.me.hand.indexOf(c), card = u.card; x.me.field[s] = null; if (u.item) x.me.grave.push(u.item); x.me.hand[i] = card; x.me.field[s] = { kind: 'M', card: c, owner: x.me.i, slot: s, lv: lvOf(x, c), acted: false, placedTurn: x.turn }; sync(x); break; } },
  M01621: x => { const a = x.A[0]; if (!a) return; const ap = x.st(a, 'ap'), lv = a.lv, dead = a.card; x.kill([a]); if (x.live(a)) return; const i = x.me.grave.findLastIndex(c => c !== dead && c !== x.src && x.card(c).t === 'U' && x.card(c).lv === lv && x.base(x.card(c)).ap === ap); if (i < 0) return; const c = x.me.grave[i]; if (put(x, c, 'next')) x.me.grave.splice(x.me.grave.indexOf(c), 1); },
  M01625: x => { const g = peekTop(x, x.foe, notLand); if (!g) return; const lv = x.card(g).lv; let k = 0; for (const c of hf(x, x.me, notLand)) if (lvOf(x, c) !== lv) { relv(x, c, lv); k++; } if (k) nextNeutral(x.me, -k); },
  M01626: x => { if (x.A.filter(u => x.d(u).race === '독').length < x.B.length) return; const e = x.B.at(-1); if (!e) return; const n = x.len(e); x.kill([e]); if (x.live(e)) return; if (graveTop(x, x.me, d => d.n === '숲의폭군' || d.n === '새벽의늑대').length && Math.floor(n / 2)) next(x.me, '숲', Math.floor(n / 2)); },
  M01631: x => { const c = hf(x, x.me, itemC)[0]; if (!c) return; const lv = lvOf(x, c), h = hf(x, x.foe, notLand).find(c => lvOf(x, c) === lv); if (h) toss(x, x.foe, h); const u = x.foe.field.find(u => u && u.lv === lv); if (u) x.vanish([u]); },
  M01632: x => { const a = x.A[0], e = x.B.at(-1); if (!a || !e) return; stun([a, e]); const n = Math.abs(a.lv - e.lv); if (n) x.dmg(x.B, n); },
  M01634: x => { const c = hc(x.me)[0]; if (!c) return; const n = x.nlen(x.card(c)); pull(x.me, c); x.me.deck.unshift(c); const u = x.foe.field.find(u => u && x.nlen(x.card(u.card)) === n); if (!u || hc(x.foe).length >= x.S.opt.hand) return; x.foe.field[u.slot] = null; if (u.item) x.foe.grave.push(u.item); x.addHand(x.foe, u.card); sync(x); },
  M01637: x => { const a = x.A[0]; if (!a) return; const plan = [...x.A, ...x.B].filter(u => u !== a).map(u => [u, Math.abs(u.lv - a.lv)]); for (const [u, d] of plan) if (d) x.add([u], eqv(d % 2 ? 1 : -2)); },
  M01648: x => { const a = hf(x, x.me, magicC), b = hf(x, x.foe, magicC), out = []; for (let i = 0; i < Math.min(a.length, b.length); i++) { const p = lvOf(x, a[i]), q = lvOf(x, b[i]); if (p <= q) out.push([x.me, a[i]]); if (q <= p) out.push([x.foe, b[i]]); } for (const [p, c] of out) toss(x, p, c); },
  M01651: x => { const top = hc(x.foe).reduce((n, c) => Math.max(n, lvOf(x, c)), -1), c = hf(x, x.me, d => d.t === 'M' && d.at === '물').find(c => lvOf(x, c) <= top); if (c) fromHand(x, x.me, c, 'next'); },
  M01656: x => { const n = Object.values(x.foe.soul.a).reduce((s, v) => s + Math.max(0, v), 0); if (!n) return; x.foe.soul.a = {}; x.foe.soul.t -= n; x.me.soul.a.숲 = (x.me.soul.a.숲 || 0) + n; x.me.soul.t += n; },
  M01658: x => { const n = hf(x, x.me, unitC).length; if (n) x.add(x.B, { ap: -n, dp: -n }); const m = x.foe.field.filter(u => u && u.kind === 'U').length; if (m) for (const c of hf(x, x.me, unitC)) hadd(c, 'ap', -m); },
  M01659: x => { for (const u of x.B.slice(0, x.me.soul.a.금속 || 0)) { const c = x.me.hand[u.slot]; if (c && x.card(c).at === '금속') x.dmg([u], lvOf(x, c)); } },
  M01669: x => { const R = d => d.race === '독', a = x.A.find(u => R(x.d(u))), c = hf(x, x.me, d => d.t === 'U' && R(d))[0]; if (a && x.B[0]) x.dmg([x.B[0]], x.st(a, 'ap'), DH); if (!c) return; const e = BU(x).at(-1); if (e) x.dmg([e], hstat(x, c, 'ap'), DH); hset(c, 'ap', 0); },
  M01672: x => { const n = total([...x.A, ...x.B], u => u.kills || 0); let k = 0; for (const c of hf(x, x.me, d => d.t === 'U' && d.race === '엔젤').filter(c => lvOf(x, c) <= n)) if (fromHand(x, x.me, c, 'next')) k++; for (let i = 0; i < k && hc(x.me).length < x.S.opt.hand; i++) { const [c] = graveTop(x, x.me, unitC); if (!c) break; x.addHand(x.me, c); } },
  M01674: x => { const L = x.A.filter(u => x.d(u).race === '뱀파이어'); if (!L.length) return; const top = Math.max(...L.map(u => u.lv)); for (const [a, e] of L.filter(u => u.lv === top).map(a => [a, x.facing(a)])) { if (!e || !x.live(e)) continue; const ap = half(x.st(e, 'ap')), hp = half(x.st(e, 'hp')); x.add([e], { ap: -ap, hp: -hp }); x.add([a], { ap, hp }); } },
  M01677: x => { const beast = x.B.some(u => x.d(u).race === '비스트'); equipN(x, x.A.filter(u => x.d(u).race === '휴먼').slice(0, 2), beast ? '피닉스소드' : '피닉스보우'); },
  M01680: x => { const L = x.A.filter(u => x.d(u).race === '일루전' || x.d(u).race === '일루젼'), n = hc(x.me).length; x.add(L, eqv(1)); if (n) rate(x, L, n * 10); },
  M01682: x => { const f = c => x.card(c).t === 'M' && lvOf(x, c) >= 4; for (const p of [x.me, x.foe]) for (const c of hc(p).filter(f)) toss(x, p, c); x.kill([...x.magics(x.me), ...x.magics(x.foe)].filter(m => f(m.card))); },
  M01685: x => { for (const p of [x.me, x.foe]) { const c = best(hf(x, p, unitC), c => lvOf(x, c)); if (!c) continue; const strong = x.card(c).n === '레아이이르'; const u = fromHand(x, p, c, 'last'); if (u && strong) x.status([u], '중급강화', 2); } },
  M01687: x => { const n = lands(x, x.me, d => d.at === '금속').length - x.A.length, a = x.A[0]; if (n <= 0 || !a) return; x.add([a], { hp: n }); x.symbol([a], 'ap=★0'); },
  M01693: x => { const n = x.back(x.me, '성당내부'), L = x.A.filter(u => x.d(u).race === '엔젤'); if (n) x.add(L, { ap: n, hp: n }); const m = hf(x, x.me, d => d.t === 'U' && d.race === '엔젤').length; if (m) nextNeutral(x.me, m); },
  M01698: x => { const a = x.A[0]; if (!a) return; const n = hf(x, x.me, d => d.at === '불').length + x.me.field.filter(u => u && x.card(u.card).at === '불').length; const e = x.B.at(-1); if (n) x.hp(e ? [a, e] : [a], n); },
  M01702: x => { const k = Math.max(0, ...x.B.map(u => u.kills || 0)); if (k) x.coin(x.A.filter(u => x.d(u).race === '일루전' || x.d(u).race === '일루젼'), k); },
  M01704: x => { const c = x.foe.field.find(Boolean); if (!c) return; const lv = c.lv, n = lv >= 8 ? 4 : lv >= 6 ? 3 : lv >= 3 ? 2 : lv >= 1 ? 1 : 0; if (n) x.add(x.B, { ap: -n, hp: -n }); },
  M01707: x => { const a = best(x.A, u => u.kills || 0), e = best(x.B, u => u.lv); if (a && e && (a.kills || 0) > (e.kills || 0)) unitToHand(x, e, x.foe); },
  M01709: x => { if (!hf(x, x.me, unitC).length) return; const plan = [[x.A[0], x.me], [x.B[0], x.foe]].map(([u, p]) => { const c = hf(x, p, unitC)[0]; return [u, c ? hstat(x, c, 'ap') : 0]; }); for (const [u, n] of plan) if (u && n > 0) x.hp([u], n); },
  M01711: x => { const a = x.A.find(u => x.d(u).race === '비스트'); if (!a) return; const h = x.st(a, 'hp'); x.kill([a]); if (x.live(a)) return; x.pool(x.B, h, 'HP'); x.add(BU(x), { ap: -3 }); },
  M01713: x => { const m = x.magics(x.foe)[0]; if (!m) return; const n = Math.floor(m.lv / 2); x.kill([m]); if (x.live(m)) return; for (const c of hc(x.foe).slice(0, n)) toss(x, x.foe, c); },
  M01714: x => { const a = x.A.filter(u => x.d(u).race === '엔젤').at(-1); if (!a) return; const L = x.B.slice(0, 2); x.set(L, { ap: x.raw(a, 'ap'), hp: x.st(a, 'hp') }); x.symbol(alive(x, L), 'ap=▼;hp=▼'); },
  M01723: x => { const c = hf(x, x.me, d => d.t === 'U' && (d.race === '일루전' || d.race === '일루젼'))[0]; if (!c) return; const n = S3.reduce((s, k) => s + hstat(x, c, k), 0); toss(x, x.me, c); x.pool(x.B.slice(0, 3), n); },
  M01724: x => { const a = x.A[0], c = peekTop(x, x.me, unitC); if (!a || !c || x.st(a, 'hp') + x.base(x.card(c)).hp < x.foe.back.length) return; const s = a.slot, card = a.card; x.me.grave.splice(x.me.grave.indexOf(c), 1); x.morphTo(a, c.id); const n = x.me.field[s]; if (n === a) { x.me.grave.push(c); return; } n.card = c; const k = x.me.grave.indexOf(card); if (k < 0) x.me.grave.push(card); },
  M01726: x => { const R = d => d.race === '독', n = x.A.filter(u => R(x.d(u))).length, m = hf(x, x.me, d => d.t === 'U' && R(d)).length; const t = x.magics(x.foe).find(q => q.lv <= n); if (t) x.kill([t]); const c = hf(x, x.foe, magicC).find(c => lvOf(x, c) <= m); if (c) toss(x, x.foe, c); },
});

// ---- 3묶음 ----
const EK = (x, u) => x.d(u).race === '에카마엘';
const VAMP = d => d.race === '뱀파이어', MER = d => d.race === '머메이드', NOLL = d => d.race === '놀';
const gild = x => x.A.filter(u => x.d(u).aff === '길단');
const LIZ = d => d.race === '리자드';
Object.assign(P, {
  M01731: x => { const c = hf(x, x.me, d => d.t === 'L' && d.at === '대지')[0]; if (!c) return; const n = x.nlen(x.card(c)); toss(x, x.me, c); x.dmg(x.B.filter(u => x.len(u) === n), n, DH); },
  M01735: x => { const a = x.A.find(u => x.d(u).aff === '트윙클'), b = x.A.find(u => x.d(u).aff !== '트윙클'); const n = (a ? x.st(a, 'ap') : 0) + (b ? x.st(b, 'ap') : 0); if (n) x.pool(x.B.slice(0, 2), n, DH); },
  M01741: x => { const a = total(x.A, u => u.kills || 0), d = a - total(x.B, u => u.kills || 0); if (!a || d <= 0 || !x.B.length) return; const m = x.B.length; x.add(x.B, { dp: -d }); for (const u of x.A) u.kills = (u.kills || 0) + m; },
  M01744: x => { const n = x.me.deck.length; if (n % 10 !== hc(x.me).length) return; const v = Math.floor(n / 10) % 10; if (v) { x.add(x.A, { ap: v, hp: v }); x.add(x.B, { ap: -v, hp: -v }); } },
  M01745: x => { let n = 0; for (const [p, q] of [[x.me, x.foe], [x.foe, x.me]]) p.ench.forEach(st => { for (const e of st.splice(0)) { q.deck.push(e.card); n++; } }); if (n) nextNeutral(x.foe, -n); },
  M01747: x => { const T = x.me.back.slice(5, 10), k = T.filter(L => x.card(L).at === '숲').length; if (k && T.length) x.hp(x.B.slice(0, k), T.length); },
  M01749: x => { if (x.A.length < 2) return; const a = best(x.A, u => u.lv); x.kill([a]); if (x.live(a)) return; const e = best(x.B, u => u.lv), m = worst(AU(x), u => u.lv); if (e && m) swapPos(x, e, m); },
  M01752: x => { const L = x.A.slice(0, 2), moved = L.filter(u => { if (!moveTo(x, u, x.foe.i)) return false; ready(x, u); return true; }); if (!moved.length) return; const n = total(moved, u => u.lv); const e = best(BU(x).filter(u => !moved.includes(u) && u.lv >= n), u => u.lv); if (e && moveTo(x, e, x.me.i)) ready(x, e); },
  M01753: x => { const n = x.me.soul.a.대지 || 0, L = hf(x, x.me, d => d.t === 'E' && d.at === '대지').filter(c => lvOf(x, c) === n), m = total(L, c => x.nlen(x.card(c))); for (const c of L) toss(x, x.me, c); if (m) x.pool(x.B, m, DH); },
  M01759: x => { const h = hc(x.me); if (h.length !== 1) return; const t = x.card(h[0]).t, F = x.foe.field, D = x.foe.deck;   // 원작: 같은 종류의 적 필드 카드 전부. 지형이면 아무 일 없음
    if (t === 'I') { for (const u of x.B) if (u.item) { D.unshift(x.takeOff(u)); } }
    else if (t === 'U' || t === 'M') for (const u of [...F]) if (u?.card && x.card(u.card).t === t && u.card !== x.src) { F[F.indexOf(u)] = null; if (u.item) x.foe.grave.push(u.item); D.unshift(u.card); }
    sync(x); },
  M01760: x => { const n = hc(x.me).length; if (n) x.kill([...x.A, ...x.B].filter(u => (u.kills || 0) === n)); },
  M01761: x => { const a = x.A.find(u => x.d(u).race === '스켈톤' && u.lv <= 5); if (!a) return; const lv = a.lv; x.kill([a]); if (x.live(a) || !lv) return; x.add(x.B.slice(0, lv), { ap: -lv, hp: -lv }); },
  M01762: x => { const a = x.A[0]; if (!a) return; const L = S3.map(k => [k, symK(a, k)]).filter(([, s]) => s); if (!L.length) return; x.symbol(x.B, L.map(([k, s]) => `${k}=${s}`).join(';')); rate(x, x.B, -10 * L.length); },
  M01764: x => { const a = x.A.find(u => x.d(u).at === '불'); if (a) x.pool(x.B, x.st(a, 'ap'), 'HP'); const e = BU(x).at(-1); if (e) x.pool([...AU(x)].reverse(), x.st(e, 'ap'), 'HP'); },
  M01769: x => { const L = x.me.back[0]; if (!L) return; const n = Object.values(x.card(L).prod?.a || {}).reduce((s, v) => s + v, 0); x.dropLands(x.me, l => l === L, 1); if (n) x.hp(x.B, n); },
  M01771: x => { const n = x.me.soul.a.숲 || 0; if (n) { x.me.soul.a.숲 += n; x.me.soul.t += n; } },
  M01773: x => { const S = p => units(p).filter(u => stunnedU(x, u)).length, a = S(x.me), b = S(x.foe); if (a === b) return; const u = units(a < b ? x.me : x.foe).at(-1); if (u) ready(x, u); },
  M01774: x => { const e = x.B.find(u => u.item); if (!e) return; const d = x.st(e, 'ap') - 1; x.set([e], { ap: 1 }); if (d > 0) x.dmg(x.B.filter(u => u !== e), d); },
  M01777: x => { for (const u of x.A.filter(v => x.d(v).race === '비스트' && v.kills)) x.status([u], '코인증여', u.kills); },
  M01778: x => { const n = hc(x.me).length + hc(x.foe).length, a = x.B.filter(u => x.raw(u, 'ap') > n), h = x.B.filter(u => x.st(u, 'hp') > n); x.set(a, { ap: 0 }); x.set(h, { hp: 1 }); },
  M01779: x => { const a = x.A[0], e = x.B.at(-1); if (!a || !e || !swapPos(x, a, e)) return; const d = Math.abs(a.lv - e.lv); if (!d) return; if (a.lv > e.lv) x.hp(BU(x).filter(u => u !== a), d); else x.hp(AU(x).filter(u => u !== e), d); },
  M01784: x => { const a = x.A.find(u => VAMP(x.d(u))); if (!a) return; for (const e of x.B.slice(0, 2)) { const d = Math.abs(e.lv - a.lv); if (d) x.add([e], { ap: -d, hp: d }); } x.add([a], { ap: 2 }); },
  M01786: x => x.status(x.A.filter(u => ['데몬', '라이칸스롭'].includes(x.d(u).race) || x.d(u).aff === '루나틱'), '광폭화', 2),
  M01789: x => { const n = hc(x.me).length; if (!n) return; const a = x.A.find(u => x.raw(u, 'ap') === n), h = x.A.find(u => x.st(u, 'hp') === n); if (a) x.add([a], { ap: n }); if (h) x.add([h], { hp: n }); },
  M01790: x => { const a = x.A[0], e = x.B.find(u => u.item); if (a && e && a.lv >= x.ilv(e)) takeItem(x, e, a); if (a) unitToHand(x, a, x.me); },
  M01794: x => { const f = (u, op) => Object.fromEntries(S3.map(k => [k, u.coin[k]?.op === op ? x.coinN(u, k) : 0])); for (const u of x.A) x.add([u], f(u, '+')); for (const u of x.B) x.add([u], Object.fromEntries(Object.entries(f(u, '-')).map(([k, v]) => [k, -v]))); },
  M01795: x => { const L = x.foe.field.filter(Boolean); if (L.length < 3) return; const n = {}; for (const u of L) { const a = x.card(u.card).at; n[a] = (n[a] || 0) + 1; } const top = Math.max(...Object.values(n)); x.kill(L.filter(u => n[x.card(u.card).at] < top)); },
  M01802: x => { const a = best(x.A, u => sum3(x, u)), e = best(x.B, u => sum3(x, u)); swapStats(x, a, e); },
  M01803: x => { const a = x.A.find(u => EK(x, u)); if (!a) return; const k = x.kind(a); x.vanish([a]); if (x.live(a)) return; for (const e of x.B.filter(u => x.kind(u) !== k).slice(0, 2)) unitToHand(x, e, x.foe); },
  M01808: x => { const L = x.A.filter(u => EK(x, u)), T = x.B.slice(0, Math.max(1, L.length)); if (!T.length) return; x.set(T, { ap: 0, hp: 1 }); x.status(L, '데스', T.length); },
  M01819: x => { const c = (x.A[0]?.coinEff || x.A[0]?.coin)?.ap; if (c && c.per > 0 && c.n > 0) x.hp(x.B.slice(0, c.n), c.per); },
  M01821: x => { const a = best(x.A, u => u.lv); if (!a) return; x.toFront(a); const L = AU(x).filter(u => u !== a); stun(L); const n = L.length; if (n) { x.add(x.B, { ap: -n, hp: -n }); x.add([a], { ap: n, hp: n }); } },
  M01824: x => { const n = x.back(x.me, '요새'); if (!n) return; const a = x.A.find(u => u.lv === n); if (a) equipN(x, [a], '투석기'); killLand(x, x.me, landName('요새')); },
  M01829: x => { const n = x.handEmpty(x.me), e = x.B[0]; if (e && uys(x, e) === n) { x.foe.field[e.slot] = null; if (e.item) x.foe.grave.push(e.item); x.foe.deck.splice(Math.floor(x.S.rng.next() * (x.foe.deck.length + 1)), 0, e.card); sync(x); } const h = hc(x.foe).length; rate(x, AU(x).filter(u => uys(x, u) <= h), 50); },
  M01831: x => { const n = hf(x, x.me, d => d.t === 'E').length, m = n * hf(x, x.foe, magicC).length; if (m) x.hp(x.B.slice(0, n), m); },
  M01837: x => { const a = hf(x, x.me, unitC)[0]; if (a) { const n = x.handUp(a); if (n) for (const c of hf(x, x.foe, unitC)) hadd(c, 'hp', -n); } const b = hf(x, x.foe, unitC)[0]; if (b) { const n = x.handUp(b); if (n) for (const c of hf(x, x.me, unitC)) hadd(c, 'ap', -n); } },
  M01838: x => { const c = hf(x, x.foe, d => d.n === '첩보원의귀환')[0]; if (c && fromHand(x, x.foe, c, 'last', true, x.me.i)) return; const h = best(hf(x, x.foe, d => d.t === 'U' || d.t === 'M'), c => lvOf(x, c)); const id = x.src?.id; if (h && id) { h.id = id; h.made = true; for (const k of ['lvOv', 'lvPerm', 'costOv', 'hm', 'gsk']) delete h[k]; } },
  M01839: x => { const n = hf(x, x.me, d => d.t === 'U' && MER(d)).length; if (n) equipN(x, x.A.filter(u => x.d(u).at === '물').slice(0, n), '시엘로'); },
  M01845: x => { const L = gild(x); if (!L.length) return; const n = L.length, m = x.B.length; if (n > m) { const t = x.foe.field.find(Boolean); if (t) x.kill([t]); } else if (n === m) x.add(L, { ap: n, hp: n }); else { const c = hc(x.foe)[0]; if (c) toss(x, x.foe, c); } },
  M01849: x => { const L = x.A.filter(u => x.skill(u) === '일반공격'); x.add(L, eqv(1)); rate(x, L, 10); },
  M01853: x => { const a = x.A.find(u => VAMP(x.d(u))); if (!a) return; const n = hf(x, x.me, d => d.t === 'U' && VAMP(d)).length; if (!n) x.kill([a]); else x.add([a], { ap: x.st(a, 'ap') * (n - 1), hp: x.st(a, 'hp') * (n - 1) }); },
  M01854: x => { const a = x.A.find(u => x.d(u).aff === '네크로멘서'); if (!a) return; const s = a.slot; equipN(x, x.A.filter(u => u.slot < s), '호러네크리스'); equipN(x, AU(x).filter(u => u.slot > s), '네크로로아'); },
  M01858: x => { const L = x.A.filter(u => LIZ(x.d(u))), B = x.B.slice(0, 3), v = L.slice(0, 3).map(u => x.st(u, 'ap')); if (B[0] && v[0] > 0) x.hp([B[0]], v[0]); if (B[1] && v[1] > 0) x.dmg([B[1]], v[1], DH); if (B[2] && v[2] > 0) x.dmg([B[2]], v[2]); },
  M01861: x => { const R = d => d.aff === '솔져', n = x.A.filter(u => R(x.d(u))).length, m = hf(x, x.me, d => d.t === 'U' && R(d)).length; if (n) x.dmg(x.B, n, DH); if (m) x.add(BU(x), { ap: -m }); },
  M01862: x => equipN(x, x.A.filter(u => x.d(u).race === '휴먼' && u.lv <= 2), '크로스보우'),
  M01872: x => { const t = x.B[2]; if (!t) return; x.hp([t], 5); const r = x.live(t) ? x.st(t, 'hp') : 0; if (r) x.hp(BU(x).slice(0, 2), r); },
  M01877: x => { const n = Math.min(x.A.length, x.B.length), L = []; for (let i = 0; i < n; i++) { const a = x.A[i], e = x.B[i]; if (Math.abs(a.lv - e.lv) >= 3) L.push(a.lv > e.lv ? a : e); } stun(L); },
  M01880: x => { const a = Math.max(0, ...x.A.map(u => u.kills || 0)), b = Math.max(0, ...x.B.map(u => u.kills || 0)); if (a) x.add(x.A, { ap: a }); if (b) x.add(x.A, { hp: b }); },
  M01884: x => { const L = x.A.filter(u => NOLL(x.d(u))), c = total(L, u => x.coins(u)), a = total(L, u => Math.max(0, x.st(u, 'ap'))); const p = x.B.find(u => !u.item), q = x.B.find(u => u.item); if (p && c) x.hp([p], c); if (q && a) x.hp([q], a); },
  M01888: x => { const c = hf(x, x.me, d => d.t === 'U' && d.aff === '트윙클')[0]; if (c) fromHand(x, x.me, c, 'next'); const n = AU(x).filter(u => x.d(u).aff === '트윙클').length; if (n) nextNeutral(x.me, -n); },
  M01892: x => { const n = hc(x.me).length, r = half(n); if (!n) return; const L = BU(x).filter(u => !x.me.hand[u.slot]); if (!L.length) return; const A = L.map(u => x.me.field[u.slot]).filter(u => u && u.kind === 'U'); x.add(L, { ap: -n, hp: -n }); x.add(A, { ap: r, hp: r }); },
  M01893: x => { const a = x.A[0]; if (!a || x.d(a).at !== '금속') return; const lim = Math.max(x.up(a), uys(x, a)), c = hf(x, x.me, d => d.t === 'I' && d.at === '금속').find(c => lvOf(x, c) <= lim); if (!c) return; pull(x.me, c); x.equip(a, c.id); if (x.live(a)) { const n = x.st(a, 'ap'); if (n > 0) x.pool(x.B, n, DH); } },
  M01901: x => { const n = hf(x, x.me, d => d.t === 'U' && (d.sk || '').split('/').includes('화염공격')).length; for (const u of x.A.slice(0, n)) { const item = x.eq(u, '장비') ? '피닉스소드' : x.eq(u, '마법') ? '피닉스마스크' : x.eq(u, '야수') ? '피닉스깃털' : null; if (item && x.live(u)) equipN(x, [u], item); } },
  M01902: x => { const a = x.A[0]; if (!a) return; const e = best(x.B.filter(u => uys(x, u) === uys(x, a)), u => u.lv); if (e) swapPos(x, a, e); },
  M01907: x => { const L = x.A.filter(u => x.d(u).race === '버드'), g = total(L.filter(u => x.d(u).at === '숲'), u => uys(x, u)), o = total(L.filter(u => x.d(u).at !== '숲'), u => uys(x, u)); if (g || o) x.add(L, { hp: g, ap: o }); },
  M01908: x => { const e = x.B.at(-1); if (!e) return; const [c] = graveBottom(x, x.foe, unitC); if (!c) return; const s = e.slot, old = e.card; x.morphTo(e, c.id); const n = x.foe.field[s]; if (n === e) { x.foe.grave.unshift(c); return; } n.card = c; if (!x.foe.grave.includes(old)) x.foe.grave.push(old); },
  M01909: x => { const c = hf(x, x.me, unitC)[0]; if (!c) return; const m = x.handNeutral(c), n = S3.reduce((s, k) => s + Math.max(0, hstat(x, c, k)), 0); toss(x, x.me, c); const e = x.B[m - 1]; if (e && n) x.phys([e], n); },
  M01914: x => { const a = worst(x.A, u => u.lv), e = best(x.B, u => u.lv); if (!a || !e) return; const n = Math.abs(a.lv - e.lv); x.kill([...x.A, ...x.B].filter(u => u !== a && u !== e)); if (n && x.live(a)) x.phys([a], n); },
  M01915: x => { const h = hc(x.me)[0]; if (!h) return; const t = x.card(h).t; for (const c of hf(x, x.foe, d => d.t === t).slice(0, 2)) toss(x, x.foe, c); const f = hc(x.foe)[0]; if (!f) return; const mine = hf(x, x.me, d => d.t === x.card(f).t)[0]; if (mine) toss(x, x.me, mine); },
  M01916: x => { const n = Math.max(0, x.me.lp), e = x.foe.field[n - 1], v = Math.max(0, x.me.lp + x.foe.lp); if (e && e.kind === 'U' && v) x.hp([e], v); },
  M01919: x => { const a = x.A[0]; if (!a) return; const n = hc(x.me).length, y = uys(x, a), b = x.st(a, 'hp'); x.phys([a], n); if (y && (!x.live(a) || x.st(a, 'hp') < b)) for (const c of hf(x, x.me, notLand)) if (lvOf(x, c) > 1) relv(x, c, Math.max(1, lvOf(x, c) - y)); },
  M01920: x => { if (!killLand(x, x.me, landName('차원의균열'))) return; x.vanish([...AU(x), ...BU(x)]); x.kill([...x.magics(x.me), ...x.magics(x.foe)]); },
});

// ---- 4묶음 ----
const GOB = d => d.race === '고블린';
const mostGoblin = x => { const n = {}; for (const d of [...x.hand(x.me), ...AU(x).map(u => x.d(u))]) if (d.race && d.race !== '없음') n[d.race] = (n[d.race] || 0) + 1; return n.고블린 > 0 && Object.values(n).every(v => v <= n.고블린); };
const graveN = (x, p, name) => p.grave.filter(c => c !== x.src && x.card(c).n === name).length;
const landProd = (x, L, a) => x.card(L).prod?.a?.[a] || 0;
Object.assign(P, {
  M02018: x => { let n = 0; for (const c of hf(x, x.me, d => d.t === 'M' || d.t === 'E')) if ((costOf(x, c).a?.빛 || 0) > 0) { const m = ms(x, c); if (m) { relv(x, c, lvOf(x, c) - m); n += m; } } if (n) x.pool([...x.B].reverse(), n, DH); },
  M02019: x => { const n = total(x.A, u => u.lv), c = hf(x, x.foe, magicC).find(c => lvOf(x, c) <= n); if (c) fromHand(x, x.foe, c, 'last'); },
  M02021: x => { const L = x.A.filter(u => u.item && x.d(u).at === '금속'); if (!L.length) return; const n = hf(x, x.me, itemC).length + x.A.filter(u => u.item).length; x.add(L, { ap: n, hp: n }); x.grant(alive(x, L), '강철화'); },
  M02023: x => { const n = x.empty(x.me), e = x.B.find(u => x.raw(u, 'dp') === n); if (!e) return; const m = ums(x, e); x.kill([e]); if (!x.live(e)) nextNeutral(x.me, -m); },
  M02025: x => { const c = hf(x, x.me, d => d.at === '불' && (d.t === 'M' || d.t === 'E'))[0]; if (!c) return; const lv = lvOf(x, c); toss(x, x.me, c); const e = x.B.find(u => u.lv === lv); if (e) moveTo(x, e, x.me.i); },
  M02027: x => { if (!mostGoblin(x)) return; const lim = x.mu(x.me) + 1; let sum = 0; for (const c of [...x.me.grave]) { if (c === x.src) continue; const d = x.card(c); if (d.t !== 'U' || !GOB(d) || sum + d.lv > lim) continue; if (!put(x, c, 'empty')) break; x.me.grave.splice(x.me.grave.indexOf(c), 1); sum += d.lv; } if (sum) spendNeutral(x.me, sum); },
  M02028: x => { const a = worst(x.A, u => u.lv), e = best(x.B, u => u.lv); x.grant([a, e].filter(Boolean), '자폭공격'); },
  M02030: x => { const u = hf(x, x.foe, unitC), m = hf(x, x.foe, magicC); if (m.length < u.length && m[0]) fromHand(x, x.foe, m[0], 'last', true, x.me.i); else if (u.length < m.length && u[0]) fromHand(x, x.foe, u[0], 'last', true); },
  M02031: x => { const c = hf(x, x.me, d => d.t === 'U' && (d.eq || []).includes('야수'))[0]; if (!c) return; hset(c, 'ap', 1); hset(c, 'hp', 1); const lv = lvOf(x, c), lo = x.B.filter(u => u.lv <= lv), hi = x.B.filter(u => u.lv > lv); x.hp1(lo, u => uys(x, u)); const plan = hi.map(u => [u, ums(x, u)]); for (const [u, m] of plan) if (m) x.add([u], { ap: -m }); const h = Math.floor(lv / 2); setCost(c, { 숲: h }, h); },
  M02034: x => { const c = hf(x, x.me, d => d.t === 'U' && (d.eq || []).includes('장비'))[0], e = x.B.at(-1); if (!c || !e) return; const d = x.st(e, 'ap') - hstat(x, c, 'ap'); if (d <= 0) return; if (fromHand(x, x.me, c, 'next') && x.B[0] && x.live(x.B[0])) x.hp([x.B[0]], d); },
  M02035: x => { const n = hf(x, x.me, d => d.t === 'I' && d.at === '금속').length; let k = 0; for (const c of hf(x, x.me, unitC).filter(c => lvOf(x, c) <= 2 + n)) { if (k >= n) break; if (fromHand(x, x.me, c, 'next')) k++; } },
  M02036: x => { if (x.B.length === 2) { if (x.A.length === 1) stun(x.B); } else if (x.A[0]) stun([x.A[0]]); },
  M02037: x => { if (!x.A.length) return; x.status(x.A, '열사', 2); const n = x.handEmpty(x.me) + x.handEmpty(x.foe); if (n) x.phys(x.B.slice(0, x.A.length), n); },
  M02039: x => { const d = x.me.grave.filter(c => c !== x.src).length % 10; if (!d) return; x.add(x.A.slice(0, hc(x.me).length), { ap: d }); graveTop(x, x.me, () => true, d); },
  M02042: x => { for (const [skill, ab] of [['무기봉쇄', '장비'], ['주문봉쇄', '마법'], ['야수조련', '야수']]) for (const a of AU(x).filter(u => x.skill(u) === skill)) { const e = x.facing(a); if (e && x.eq(e, ab)) x.kill([e]); } },
  M02043: x => { const e = best(x.B, u => x.st(u, 'ap')); if (!e) return; const n = half(Math.max(0, x.st(e, 'ap'))); x.vanish([e]); if (!x.live(e) && n) nextNeutral(x.me, -n); },
  M02047: x => { const c = hf(x, x.me, d => d.t === 'M' && d.at === '불')[0]; if (!c) return; const n = Math.max(0, x.empty(x.me) - 1), y = ys(x, c); if (n && y) x.hp(x.B.slice(0, n), y); toss(x, x.me, c); },
  M02048: x => { const k = graveTop(x, x.me, d => d.t === 'M' && d.at === '불', x.empty(x.me) * 3).length; if (k >= 3) born(x, '바디히트', 'next', Math.floor(k / 3)); },
  M02050: x => { const e = best(x.B, u => x.st(u, 'ap')); if (!e) return; const n = total(x.A.filter(u => x.d(u).aff === '파이레트'), u => x.st(u, 'ap')); if (n) x.dmg([e], n); if (!x.live(e) && x.mu(x.me) >= 1) born(x, '해적선장', 'last', 1); },
  M02051: x => { const side = L => [L.filter(u => u.lv === 1 || u.lv === 2), L.filter(u => u.lv >= 3)], S = [side(x.A), side(x.B)]; if (!S.every(([a, b]) => a.length && b.length)) return; for (const [a, b] of S) if (a.length !== b.length) stun(a.length > b.length ? a : b); },
  M02052: x => { const plan = x.B.slice(0, x.me.soul.a.숲 || 0).map(u => [u, { ap: -x.len(u), dp: -uys(x, u), hp: -ums(x, u) }]); for (const [u, v] of plan) x.add([u], v); },
  M02055: x => { const c = hf(x, x.me, itemC)[0]; if (!c) return; const lv = lvOf(x, c), n = x.A.length; toss(x, x.me, c); if (lv && n) x.phys(x.B.slice(0, n), lv); },
  M02056: x => { const c = hf(x, x.me, d => d.t === 'U' && d.aff === '로드')[0]; if (c && x.handColored(c)) born(x, '돌격대장', 'last', x.handColored(c)); },
  M02057: x => { const a = x.A.find(u => x.eq(u, '장비')); if (!a || hc(x.foe).length >= x.S.opt.hand) return; const ap = x.st(a, 'ap'), t = costOf(x, a.card).t; a.card.costOv = { a: {}, t }; if (unitToHand(x, a, x.foe) && ap > 0) for (const c of hf(x, x.foe, unitC)) hadd(c, 'hp', -ap); },
  M02058: x => { const a = worst(x.A, u => u.lv), e = best(x.B.filter(u => u.item), u => u.lv); if (!a || !e) return; const n = Math.abs(a.lv - e.lv); if (swapPos(x, a, e) && n) nextNeutral(x.me, n); },
  M02060: x => { const a = x.A[0]; if (!a) return; const e = x.B.find(u => x.raw(u, 'ap') < x.raw(a, 'ap')); if (e && unitToHand(x, e, x.foe)) stun([a]); },
  M02061: x => { const a = x.A.find(u => x.d(u).at === '빛'); if (!a) return; const m = ums(x, a), y = costOf(x, a.card).a?.빛 || 0; if (!unitToHand(x, a, x.me)) return; if (y) born(x, '체인라이트닝', 'next', y); if (m) born(x, '라이트닝볼트', 'next', m); },
  M02062: x => { const a = x.A.find(u => x.eq(u, '마법')); if (!a) return; x.status(x.B.slice(0, Math.floor(a.lv / 2)), '추락', 2); },
  M02063: x => { const n = lands(x, x.me, d => d.at === '빛').length; equipN(x, x.A.filter(u => x.d(u).aff === '나이트' && u.lv <= n), '빅터소드'); },
  M02065: x => { const a = x.A[0]; if (!a || x.empty(x.me) < 1) return; x.add([a], { ap: -2, dp: -1, hp: -4 }); equipN(x, born(x, '섀도우', 'last', 1), '죽은자의재'); },
  M02066: x => { const me = x.me.field.find(u => u && x.card(u.card).n !== '화염의갈망' && u.card !== x.src), e = x.foe.field.find(Boolean); if (!me || !e) return; if (x.me.field.some(u => u && x.card(u.card).n === '아크데빌')) { if (hc(x.me).length < x.S.opt.hand) { x.me.field[me.slot] = null; if (me.item) x.me.grave.push(me.item); x.addHand(x.me, me.card); sync(x); } else x.vanish([me]); } else x.vanish([me]); x.vanish([e]); },
  M02067: x => { const c = hf(x, x.me, d => d.t === 'M' && d.at === '불')[0]; if (!c) return; const lv = lvOf(x, c), nv = Math.min(9, lv + x.nlen(x.card(c))), d = nv - lv; if (d <= 0) return; const k = costOf(x, c); setCost(c, { ...k.a, 불: (k.a.불 || 0) + d }, k.t + d); c.lvOv = nv; if (x.B[0]) x.add([x.B[0]], { ap: -d, hp: -d }); },
  M02068: x => { const a = x.A.find(u => GOB(x.d(u))); if (!a) return; const lv = a.lv; x.kill([a]); if (x.live(a)) return; const name = lv >= 5 ? '피어블' : lv >= 3 ? '고블린매복병' : '고블린레인져', n = graveN(x, x.me, '고블린거주지') + hf(x, x.me, d => d.n === '고블린거주지').length; if (n && lv >= 1) x.status(born(x, name, 'next', n).reverse(), '훈련', 3); },
  M02070: x => { const c = hf(x, x.me, magicC)[0]; if (!c) return; const lv = lvOf(x, c); toss(x, x.me, c); for (const u of x.A.filter(u => u.lv <= lv && stunnedU(x, u))) ready(x, u); },
  M02072: x => { const L = x.me.back.find(l => x.card(l).at === '숲'); if (!L) return; const n = x.nlen(x.card(L)), a = x.A.find(u => x.d(u).at === '숲'); if (!a) return; x.add([a], { ap: n, hp: n }); if (x.B[0]) x.add([x.B[0]], { ap: -n }); },
  M02073: x => { const boost = x.A.length > 0 && x.A.every(u => x.skill(u).split('/').includes('치명공격')), n = x.B.length * 2; if (!n) return; const L = born(x, '천년구렁이', 'next', n); if (boost) perm(x, L, { ap: 2 }); },
  M02075: x => { const n = total(graveTop(x, x.me, itemC, 999), c => x.card(c).lv), e = x.B[0]; if (e && n - x.len(e) > 0) x.pool(x.B, n - x.len(e)); },
  M02077: x => { if (x.A.length !== 2) return; const [a, b] = x.A; if (x.len(a) === x.len(b) || a.lv === b.lv || x.kind(a) === x.kind(b)) return; const n = x.handEmpty(x.me) + x.handEmpty(x.foe); if (n) x.add(x.A, { ap: n, hp: n }); },
  M02081: x => { const two = x.B.some(u => (u.kills || 0) >= 2); const plan = x.B.map(u => { let n = (u.kills || 0) * Math.max(uys(x, u), ums(x, u)); if (!two && !u.kills) n = half(u.lv); return [u, n]; }); for (const [u, n] of plan) if (n) x.add([u], { ap: -n, hp: -n }); },
  M02083: x => { const L = [x.A[0], x.B[0]].filter(Boolean); if (!L.length) return; equipN(x, L, '헤일로'); const n = total(alive(x, L), u => u.lv), e = BU(x).at(-1); if (e && n) x.dmg([e], n, DH); },
  M02085: x => { const a = x.A.find(u => x.d(u).aff === '조커'); if (!a) return; const m = x.magics(x.foe).find(q => q.lv <= x.len(a)); if (!m) return; const d = a.lv + 1; const um = moveLast(x, a, x.foe.i, true); if (!um) return; const L = x.me.field.filter(Boolean); L.forEach((c, i) => { x.me.field[i] = c; c.slot = i; }); for (let i = L.length; i < x.me.field.length; i++) x.me.field[i] = null; if (moveLast(x, m, x.me.i, true)) nextNeutral(x.me, -d); },   // 원작은 뽑힌 빈칸(레벨 -1)과 비교해 늘 조커 레벨+1
  M02088: x => { const a = x.A[0], e = x.B[0]; if (!a || !e) return; x.dmg([e], x.len(a), DH); if (!x.live(e) && hc(x.foe)[0]) toss(x, x.foe, hc(x.foe)[0]); },
  M02089: x => { const a = x.A.find(u => x.d(u).race === '데몬'); if (!a) return; const n = x.len(a); setT(x, [a], { hp: x.me.soul.a.불 || 0 }); if (!x.live(a)) return; addT(x, [a], { ap: n }); x.status([a], '화염영혼', 2); },
  M02090: x => { const c = hf(x, x.me, d => d.t === 'U' && d.at === '불')[0]; if (!c) return; const y = x.handColored(c); toss(x, x.me, c); for (const u of x.A.slice(0, 2)) u.kills = y; },
  M02092: x => { const c = hf(x, x.me, d => d.t === 'U' && d.race === '슬라임')[0]; if (!c) return; const lv = lvOf(x, c); toss(x, x.me, c); if (!lv) return; const L = born(x, '트윈슬라임', 'next', lv); for (const s of ['하급행운', '중급불안정']) x.status(alive(x, L), s, 3); },
  M02093: x => { let n = x.me.soul.a.물 || 0; for (const u of x.B) for (const k of ['ap', 'dp']) { if (n <= 0 || !x.live(u)) break; const d = Math.min(n, x.st(u, k)); if (d > 0) { x.add([u], { [k]: -d }); n -= d; } } },
  M02095: x => { const g = x.foe.grave.filter(c => { const d = x.card(c); return d.t === 'U' && (d.eq || []).includes('야수') && d.lv >= 3; }); if (!g.length) return; const c = g.reduce((m, c) => x.card(c).lv < x.card(m).lv ? c : m), y = ys(x, c); if (put(x, c, 'last')) { x.foe.grave.splice(x.foe.grave.indexOf(c), 1); if (y) nextNeutral(x.me, -y); } },
  M02096: x => { const e = best(x.B, u => x.st(u, 'dp')); if (!e) return; stun([e]); nextNeutral(x.foe, uys(x, e)); nextNeutral(x.me, ums(x, e)); },
  M02097: x => { const c = hf(x, x.me, itemC)[0]; if (!c) return; const n = x.nlen(x.card(c)); toss(x, x.me, c); let k = 0; for (let i = x.me.grave.length - 1; i >= 0 && k < n; i--) if (x.me.grave[i] !== x.src && x.me.grave[i] !== c) { x.me.grave.splice(i, 1); k++; } x.dmg(x.B.slice(0, 2), k + n); },
  M02098: x => { const H = d => d.race === '휴먼', a = x.A.find(u => H(x.d(u))), c = hf(x, x.me, d => d.t === 'U' && H(d))[0]; const n = (a ? x.st(a, 'dp') : 0) + (c ? Math.max(0, hstat(x, c, 'ap')) : 0); if (n) x.pool(x.B, n); if (c) fromHand(x, x.me, c, 'last', true, x.foe.i); },
  M02099: x => { const [a, b] = x.A; if (!a || !b || x.d(a).at === x.d(b).at || x.len(a) === x.len(b)) return; x.dmg(x.B.slice(0, 2), Math.abs(x.len(a) - x.len(b)), DH); },
  M02101: x => { if (!x.me.back[0] || !x.foe.back[0]) return; const plan = [x.me, x.foe].map(p => [p, x.nlen(x.card(p.back[0]))]); for (const [p] of plan) { const L = p.back[0]; x.dropLands(p, l => l === L, 1); } for (const [p, n] of plan) { const u = units(p)[0]; if (u) x.phys([u], n); } },
  M02102: x => { const a = x.A.find(u => x.d(u).at === '대지'); if (!a) return; const v = Object.fromEntries(S3.map(k => [k, a.coin[k]?.per || 0])); x.add([a], v); const n = x.empty(x.me); if (n) rate(x, [a], n * 10); },
  M02105: x => { if (!x.B.length) return; const L = hf(x, x.foe, unitC); if (!L.length) return; const c = (x.B.length % 2 ? worst : best)(L, c => lvOf(x, c)), lv = lvOf(x, c); if (!fromHand(x, x.foe, c, 'last')) return; const e = BU(x).find(u => u.lv <= lv); if (e) x.kill([e]); },
  M02106: x => { const a = x.A.find(u => x.d(u).at === '암흑'); if (!a) return; const n = costOf(x, a.card).a?.암흑 || 0, m = ums(x, a); if (m) x.add(x.B.filter(u => u.lv < a.lv).slice(0, n), { ap: -m, hp: -m }); },
  M02108: x => { const a = x.A.find(u => x.d(u).at === '암흑'); if (!a) return; const lv = a.lv; x.kill([a]); if (x.live(a)) return; const t = Math.floor(x.turn / 10) % 10; if (t) x.status(x.B.filter(u => u.lv === lv), '데스', t); },
  M02110: x => { const a = hc(x.me).length, b = hc(x.foe).length; if (a !== b || !(a + b)) return; x.dmg(x.B.slice(0, x.handEmpty(x.foe)), a + b); },
  M02111: x => { const e = hf(x, x.foe, magicC)[0], c = hf(x, x.me, d => d.t === 'M' && d.at === '불')[0]; if (!e || !c) return; const lv = lvOf(x, e); if (lv >= lvOf(x, c)) return; toss(x, x.foe, e); if (lv) x.phys([...x.A, ...x.B], lv); },
  M02112: x => { const w = x.me.soul.a.물 || 0; if (x.B.length) { const v = Math.ceil(Math.abs(w - x.mu(x.foe)) / x.B.length); if (v) x.dmg(x.B.slice(0, 2), v, DH); } x.me.soul.a.물 = 0; x.me.soul.t -= w; },
  M02113: x => { if (!x.B.length) return; const k = born(x, '수정구의힘', 'next', x.B.length).length; if (k) nextNeutral(x.foe, k); },
  M02114: x => { const L = x.A.filter(u => x.d(u).race === '리자드'); if (!L.length) return; const n = total(L, u => u.lv), e = x.B.find(u => u.lv === n); if (e) swapPos(x, e, L[0]); },
  M02116: x => { const a = x.A.find(u => x.d(u).race === '엘프'); if (!a) return; const n = uys(x, a) + (x.me.soul.a.숲 || 0); if (n) x.pool(x.B, n); },
  M02117: x => { const [p, q] = x.me.back, dp = p ? landProd(x, p, '숲') : 0, hp = q ? landProd(x, q, '숲') : 0; if (dp || hp) x.add(x.A.filter(u => x.d(u).at === '숲').slice(0, 2), { dp, hp }); },
  M02121: x => { const k = killLand(x, x.me, landName('모래언덕'), 99); if (!k) return; const L = []; for (let i = 0; i < k * 2; i++) { const [u] = born(x, '샌드맨', 'last', 1); if (!u) break; u.lv = 2; x.equip(u, x.idOf('샌드실드', 'I')); L.push(u); } if (L.length) nextNeutral(x.me, -half(L.length)); },
  M02123: x => { const a = x.A.find(u => x.d(u).at === '대지'); if (!a) return; const lv = a.lv; if (!moveLast(x, a, x.foe.i)) return; const n = x.foe.field.filter(Boolean).length; x.add(BU(x).filter(u => u !== a).slice(0, lv + 1), { ap: -n, dp: -n }); },
  M02125: x => { const n = x.handEmpty(x.me); if (!n) return; x.set([...x.A, ...x.B].filter(u => x.skill(u) !== '일반공격'), { ap: n, hp: n }); },
  M02129: x => { const c = hf(x, x.me, d => d.at === '암흑')[0]; if (!c || x.card(c).t === 'L') return; const lv = lvOf(x, c); if (!lv) return; toss(x, x.me, c); const name = ['마녀', '데스위치', '마블레이디', '포이즌위치', '그레트헨'][Math.min(4, graveN(x, x.me, '구걸'))]; born(x, name, 'empty', lv); },
  M02131: x => { const n = graveN(x, x.me, '열사의환각'), plan = x.A.slice(0, n + 1).map(u => [u, x.len(u) + n]); for (const [u, v] of plan) x.add([u], { ap: v }); },
  M02135: x => x.status(x.B.slice(0, graveN(x, x.me, '아이스웨이브') + 1), '하급빙결', Math.floor(x.turn / 10) % 10 + 1),
  M02137: x => { for (const u of x.A.slice(0, graveN(x, x.me, '중독확산') + 1)) { const v = Object.fromEntries(S3.map(k => [k, x.coinN(u, k)])); x.add([u], v); } },
  M02138: x => x.status(x.B.slice(0, 2), '중급중독', graveN(x, x.me, '추적') + 1),
  M02139: x => { const L = x.me.back[0]; if (!L) return; const n = landProd(x, L, '숲'); if (!n) return; born(x, '나무귀신', 'next', n); x.dropLands(x.me, l => l === L, 1); },
  M02141: x => { const n = graveN(x, x.me, '결탁') + 1; x.status(x.A.slice(0, n), '훈련', n); },
});

// ---- 5묶음 ----
const ILL = d => d.race === '일루전' || d.race === '일루젼';
const anywhere = (x, n) => x.me.field.some(u => u && x.card(u.card).n === n) || x.both(x.me, n) > 0;
const lvTurn = (u, lv) => { if (u.lvBack == null) u.lvBack = u.lv; u.lv = Math.max(0, lv); };
Object.assign(P, {
  M01922: x => { const R = d => d.race === '좀비', a = x.A.find(u => R(x.d(u))); if (!a) return; const n = uys(x, a) * x.mu(x.me), k = hf(x, x.me, d => d.t === 'U' && R(d)).length + 1; if (n) x.pool(x.B.slice(0, k), n, 'HP'); },
  M01923: x => { const a = x.A[0]; if (!a || !x.eq(a, '야수')) return; x.dmg(x.B.filter(u => x.eq(u, '장비') || x.eq(u, '마법')), a.lv); },
  M01926: x => { const a = x.A.find(u => x.d(u).race === '데몬'); if (!a) return; stun([a]); const n = half(Math.max(0, x.st(a, 'ap'))); if (n) x.dmg(x.B.slice(0, 2), n, DH); },
  M01928: x => { for (const L of [x.A, x.B]) { const lv = L.map(u => u.lv).reverse(); L.forEach((u, i) => lvTurn(u, lv[i])); } },
  M01929: x => { const L = x.A.filter(u => ILL(x.d(u))); if (!L.length) return; const a = L[0], E = x.B.filter(u => u.lv > a.lv).slice(0, L.length); x.status([...L.filter(u => u.lv <= 2), ...E], '불안정', 3); },
  M01931: x => { const a = x.A.find(u => x.eq(u, '마법')); if (!a) return; stun([a]); x.add(x.A, { ap: a.slot + 1, hp: a.slot + 1 }); },
  M01933: x => { const a = x.A.find(u => x.eq(u, '장비')); if (!a) return; const e = x.B.at(-1); if (e) x.phys([e], x.st(a, 'ap')); const ap = x.st(a, 'ap'); if (ap > 0) x.add([a], { ap: half(ap) - ap }); if (moveLast(x, a, x.me.i)) ready(x, a); },
  M01934: x => { const a = x.A[0]; if (!a) return; const n = x.up(a); if (n < 1) return; const plan = [...x.A, ...x.B].filter(u => u !== a).map(u => [u, x.up(u) - n]); for (const [u, d] of plan) if (d) x.add([u], { ap: d }); },
  M01936: x => { const c = hf(x, x.me, unitC)[0]; if (!c) return; const n = x.handNeutral(c), lv = lvOf(x, c); toss(x, x.me, c); equipN(x, x.A.filter(u => u.lv <= lv).slice(0, n), '사막의망루'); },
  M01937: x => { const n = x.me.lp % 10; if (n > 0) x.phys(x.B.slice(0, 2), n); x.me.lp -= 2; },
  M01949: x => { const c = hf(x, x.me, d => d.t === 'U' && (d.eq || []).includes('야수'))[0]; if (!c) return; const lv = lvOf(x, c); toss(x, x.me, c); stun(x.B.filter(u => u.lv <= lv)); },
  M01950: x => { if (x.B.length < 2 || !x.A.length) return; const e = x.B.at(-1); stun([e]); const n = uys(x, e); if (n) x.add(x.A.slice(0, 2), { ap: -n }); },
  M01951: x => { const e = x.B[0]; if (!e || !x.A.length || !moveTo(x, e, x.me.i, 'empty', true)) return; const n = x.st(e, 'hp'); if (n > 0) x.add(AU(x).filter(u => u !== e), { hp: -n }); },
  M01952: x => { const c = hf(x, x.me, notLand)[0]; if (!c) return; const lv = lvOf(x, c), n = x.nlen(x.card(c)); toss(x, x.me, c); x.add(x.A.filter(u => x.d(u).aff === '드루이드').slice(0, lv), { ap: n, hp: n }); },
  M01953: x => { const a = x.A[0]; if (!a) return; const n = x.st(a, 'hp') - 1; if (n <= 0) return; setT(x, [a], { hp: 1 }); x.status(AU(x).slice(0, n), '하급강화', 3); },
  M01954: x => { x.symbol([...x.A, ...x.B], 'ap=▲'); const n = x.A.length; if (n && x.B[0]) x.dmg([x.B[0]], n, DH); },
  M01956: x => { const n = hf(x, x.me, d => d.t === 'U' && d.at === '금속').length, m = hf(x, x.me, d => d.t === 'I' && d.at === '금속').length; if (n) x.add(x.A.slice(0, n), { hp: n }); if (m) x.grant(x.A.slice(0, m), '강철화'); },
  M01960: x => { let n = 0; for (const u of x.A.filter(u => x.d(u).at === '빛')) { const k = ums(x, u); if (!k) continue; const nv = Math.max(1, u.lv - k); n += u.lv - nv; lvTurn(u, nv); } const e = x.B.at(-1); if (e && n) x.hp([e], n); },
  M01962: x => { const a = x.A[0]; if (!a) return; stun([a]); const n = x.me.soul.a.빛 || 0; if (n) x.dmg(x.B.filter(u => u.lv <= a.lv), n); },
  M01963: x => { const L = x.A.slice(0, 2).map(a => [a, x.facing(a)]).filter(([, e]) => e); if (!L.length || L.some(([, e]) => e.kills)) return; x.kill(L.flat()); },
  M01964: x => { const c = peekTop(x, x.me, d => d.t === 'U' && d.at === '암흑'); if (!c) return; const n = x.base(x.card(c)).ap; if (n) x.pool(x.B, n, 'HP'); if (put(x, c, 'last', false, x.foe.i)) x.me.grave.splice(x.me.grave.indexOf(c), 1); },
  M01967: x => { const f = u => Math.abs(x.st(u, 'ap') - x.st(u, 'hp')), e = best(x.B.filter(u => f(u) >= 2), f); if (!e) return; if (moveTo(x, e, x.me.i, 'last', true) && e.lv) nextNeutral(x.me, -e.lv); },
  M01968: x => { const m = x.magics(x.foe)[0]; if (!m || !x.A.some(u => x.skill(u).split('/').includes('화염공격'))) return; const name = { 3: '피닉스', 4: '헬피닉스', 5: '피닉스로드', 6: '비슐로피닉스' }[x.nlen(x.card(m.card))]; if (name) born(x, name, 'next', 1); },
  M01970: x => { const e = x.B.find(u => stunnedU(x, u)); if (!e) return; ready(x, e); if (stunnedU(x, e)) return; for (const c of hf(x, x.me, unitC).filter(c => lvOf(x, c) < e.lv).slice(0, 2)) fromHand(x, x.me, c, 'next'); },
  M01976: x => { const c = hf(x, x.me, notLand)[0]; if (!c) return; toss(x, x.me, c); const e = best(x.B, u => x.st(u, 'dp')); if (!e) return; const a = { ...costOf(x, e.card).a }; x.foe.field[e.slot] = null; if (e.item) x.foe.grave.push(e.item); x.me.deck.unshift(e.card); sync(x); for (const [k, v] of Object.entries(a)) if (v > 0) next(x.me, k, v); },
  M01979: x => { let n = 0; x.me.ench.forEach(st => { for (const e of st.splice(0)) { x.S.players[e.owner].grave.push(e.card); n++; } }); for (const c of hf(x, x.foe, notLand).slice(0, n)) toss(x, x.foe, c); },
  M01981: x => { const A = x.A, B = x.B; for (let i = 0; i < Math.min(A.length, B.length); i++) { const a = A[i], e = B[i], s = a.st || [], t = e.st || [];   // 몇 번째 유닛끼리(칸이 아님), 남은 턴도 그대로(원작)
      a.st = t; e.st = s; } sync(x); const n = total([...x.A, ...x.B], u => u.st?.length || 0); if (n) x.dmg(x.B, n); },
  M01982: x => { for (const m of x.magics(x.foe).slice(1)) { if (hc(x.foe).length >= x.S.opt.hand) break; x.foe.field[m.slot] = null; x.addHand(x.foe, m.card); } sync(x); },
  M01986: x => { const n = x.B.length; if (!n) return; x.coin(x.B, n); x.add(x.B, { hp: -n }); const a = x.A[0]; if (a && anywhere(x, '전투혼란')) x.add([a], { dp: n }); },
  M01987: x => { const L = x.A.filter(u => x.eq(u, '장비') || x.eq(u, '마법')); x.add(L.slice(0, 2), { ap: 2, hp: 2 }); for (const u of L.slice(0, 2)) coinK(x, u, { ap: 1 }); if (L[0] && anywhere(x, '흉내내기')) { const n = x.coins(L[0]); if (n) x.add(x.A.filter(u => x.eq(u, '야수')), { hp: n }); } },
  M01988: x => { const a = x.A.find(u => stunnedU(x, u)); if (!a) return; const e = x.B.find(u => u.lv < a.lv); if (!e) return; x.kill([e]); if (anywhere(x, '드래곤슬라이')) { ready(x, a); moveLast(x, a, x.me.i); } },
  M01989: x => { const c = hf(x, x.me, d => d.t === 'L' && d.at === '대지')[0]; if (c) toss(x, x.me, c); born(x, '엔션트키퍼', 'next', 1); if (!c || !anywhere(x, '유적지의석상')) return; const room = Math.min(2, x.S.opt.backfield - x.me.back.length); const L = graveTop(x, x.me, d => d.t === 'L' && d.at === '대지' && (d.lp || 0) <= 1, Math.max(0, room)); x.me.back.push(...L); if (L.length) sync(x); },
  M01990: x => { const c = hf(x, x.me, unitC)[0]; if (!c) return; const lv = lvOf(x, c); pull(x.me, c); x.foe.grave.unshift(c); if (lv) next(x.me, '빛', lv); const e = best(x.B, u => u.lv); if (e && anywhere(x, '레퀴엠')) x.status([e], '정화', 2); },
  M01991: x => { const got = []; for (const c of x.foe.grave.filter(c => x.card(c).t === 'U').slice(0, 2).reverse()) { const u = put(x, c, 'empty', false, x.foe.i); if (!u) continue; x.foe.grave.splice(x.foe.grave.indexOf(c), 1); x.toFront(u); got.push(u); } const n = total(got, u => u.lv) * 2; if (n) x.add(AU(x), { ap: n, hp: n }); },
  M01992: x => { const c = hf(x, x.me, unitC)[0]; if (!c || hc(x.me).length < 2) return;   /* 핸드가 그 한 장뿐이면 아무 일도 없음(원작) */  const lv = lvOf(x, c); toss(x, x.me, c); const n = hc(x.me).length; if (n) x.hp(x.B, n); if (lv >= 3) { const a = AU(x).find(u => !u.item); if (a) equipN(x, [a], '스켈톤몸통'); } },
  M01995: x => { const a = x.A.find(u => x.eq(u, '장비') || x.eq(u, '마법')); if (!a) return; const sk = x.skill(a), ap = x.st(a, 'ap'), n = x.coins(a), L = x.A.filter(u => u !== a && x.eq(u, '야수')); x.grant(L, sk); x.set(L, { ap }); x.coinSet(L, n); },
  M01997: x => { const golem = x.A.length > 0 && x.A.every(u => x.d(u).race === '골렘'); const L = born(x, '스톤골렘', 'next', 2); equipN(x, L, '골렘의심장'); const n = L.length - (golem ? 1 : 0); if (n > 0) killLand(x, x.me, () => true, n); },
  M01998: x => { const u = x.foe.grave.filter(c => x.card(c).t === 'U'); if (!u.length) return; const b = x.base(x.card(u[0])), t = x.base(x.card(u.at(-1))); x.add(x.A, { hp: b.hp, ap: t.ap, dp: t.dp }); },
  M02000: x => { const a = x.A[0]; if (!a) return; x.me.field[a.slot] = null; if (a.item) x.me.grave.push(a.item); x.foe.grave.push(a.card); sync(x); const n = x.foe.grave.length % 10; if (n) x.dmg(x.B.slice(0, 2), n, DH); },
  M02001: x => { const a = x.A.find(u => x.d(u).aff === '클레제스츄악' && u.lv >= 3); if (!a) return; const lv = a.lv; x.kill([a]); if (!x.live(a)) born(x, lv >= 5 ? '트라이언트맨' : '네크로솔져', 'next', 2); },
  M02002: x => { const n = x.me.soul.a.불 || 0, m = x.magics(x.foe).find(q => q.lv <= n); if (!m) return; const lv = m.lv; x.kill([m]); if (x.live(m)) return; spendNeutral(x.me, lv); if (x.me.soul.t >= 1) born(x, x.me.soul.t % 2 ? '파이어애로우' : '파이어볼', 'next', 1); },
  M02003: x => { const n = x.hand(x.me).filter(d => d.t === 'U' && (d.sk || '').split('/').includes('광분공격')).length + x.A.filter(u => x.skill(u).split('/').includes('광분공격')).length; for (const e of x.B.slice(0, n)) { const d = Math.abs(x.st(e, 'hp') - 2); x.set([e], { hp: 2 }); if (d && x.live(e)) x.add([e], { ap: d }); } },
  M02005: x => { const n = x.handEmpty(x.me), m = Math.max(0, ...x.B.map(u => uys(x, u))); if (n && m) x.add(x.B.slice(0, n), { ap: -m, dp: -m }); },
  M02006: x => { const n = x.handEmpty(x.me); if (!n) return; for (const e of [...x.B].reverse().slice(0, n)) { if (x.has(e, '중급빙결') || x.has(e, '상급빙결')) addT(x, [e], { ap: -2, hp: -2 }); else x.status([e], '하급빙결', 3); } },
  M02011: x => { const a = x.A.find(u => u.item); if (!a || hc(x.me).length >= x.S.opt.hand) return; const it = a.item, len = x.nlen(x.card(it)), lv = x.card(it).lv; x.takeOff(a); x.addHand(x.me, it); sync(x); const plan = x.B.filter(u => x.len(u) === len || u.lv === lv).map(u => [u, x.len(u)]); for (const [u, n] of plan) x.add([u], { ap: -n, hp: -n }); },
  M02012: x => { const G = d => d.aff === '길단', c = hf(x, x.me, d => d.t === 'U' && G(d))[0], a = x.A.find(u => G(x.d(u))); if (!c || !a) return; const s = a.slot, old = a.card, i = x.me.hand.indexOf(c), olv = a.lv; x.morphTo(a, c.id); const n = x.me.field[s]; if (n === a) return; n.card = c; n.lv = lvOf(x, c); const k = x.me.grave.indexOf(old); if (k >= 0) x.me.grave.splice(k, 1); x.me.hand[i] = old; sync(x); const d = Math.abs(n.lv - olv); if (d) { x.add([n], { ap: d, hp: d }); hadd(old, 'ap', d); hadd(old, 'hp', d); } else { const e = BU(x).at(-1); if (e) x.kill([e]); } },
  M02013: x => { for (const u of x.A.slice(0, 2)) for (const s of ['열사', '훈련', '하급강화']) x.status([u], s, 3); },
  M02014: x => { const f = c => Math.abs(x.nlen(x.card(c)) - lvOf(x, c)) >= 3, me = c => ['M', 'E'].includes(x.card(c).t) && f(c); for (const p of [x.me, x.foe]) for (const c of hc(p).filter(me)) toss(x, p, c); x.kill([...x.magics(x.me), ...x.magics(x.foe)].filter(m => Math.abs(x.nlen(x.card(m.card)) - m.lv) >= 3)); for (const p of [x.me, x.foe]) p.ench.forEach(st => { for (let i = st.length - 1; i >= 0; i--) if (f(st[i].card)) x.S.players[st[i].owner].grave.push(st.splice(i, 1)[0].card); }); },
});

// 삼각형 = AP<HP, 역삼각형 = AP>HP (12-17 사용자 확정)
P.M01391 = x => { for (const u of x.B) { const a = x.st(u, 'ap'), h = x.st(u, 'hp'); x.add([u], a < h ? { ap: -3, hp: 3 } : a > h ? { ap: 3, hp: -3 } : { ap: -3, hp: -3 }); } };

// 추가분
Object.assign(P, {
  M01475: x => { const c = hf(x, x.me, d => d.t === 'U')[0]; if (!c) return; const sk = x.card(c).sk; if (sk && sk !== '일반공격') grantP(x, x.A.filter(u => x.skill(u) === '일반공격'), sk); },
  M01676: x => { const lava = d => d.n.includes('용암'); const T = x.foe.field.filter(Boolean), n = Math.min(2, Math.floor(x.me.lp / 2), lands(x, x.me, lava).length, T.length); if (n <= 0) return; x.kill(T.slice(0, n)); killLand(x, x.me, lava, n); x.me.lp -= n; },
  M01955: x => { let n = 0; for (const u of x.B.filter(u => u.item)) { n += x.card(u.item).lv || 0; x.breakItem(u); } if (n) next(x.me, '금속', n); },
});
