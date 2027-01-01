// 12-31: 아이템·상태·필드 마법까지 있는 장면으로 원작과 대조해 고친 마법·인첸트(가장 나중에 등록)
import { isRare } from './custom_gr2.js';
import { ep34 } from './custom_s3.js';
import { summoning } from './custom_w.js';
import CJ from './custom_j.js';
import CA from './custom_a.js';
import CB from './custom_b.js';
import CW from './custom_w.js';
import O2, { putSk, skOf } from './custom_o2.js';
import R2 from './custom_r2.js';
import { mostOf } from './most.js';
const P = {}, ALLAT = ['암흑', '불', '물', '숲', '금속', '대지', '빛'];
const handStat = (x, c) => { const p = String(cd(x, c).st || '0/0/0').split('/').map(v => +v.replace(/[^\d-]/g, '') || 0); for (const h of c.hm || []) { const i = ['ap', 'dp', 'hp'].indexOf(h.s); if (i >= 0) p[i] = h.set != null ? h.set : p[i] + (h.d || 0); } return p; };
const handSym = (x, c) => /[★▲*]/.test(String(cd(x, c).st || '').split('/')[2] || '');
const pureOf = x => { const s = {}; for (const L of x.me.back) for (const [k, v] of Object.entries(x.prod(L).a || {})) if (v > 0) s[k] = (s[k] || 0) + v; return Object.keys(s); };
const slotMagic = x => { const c = x.side.field[x.slot]; return c?.kind === 'M' ? c : null; };
// 필드 마법을 다른 마법으로 교체(원래 마법은 소각장, 같은 이름이어도 교체됨)
const swapMagic = (x, m, name) => { const F = x.S.players[m.owner].field, id = x.idOf(name, 'M'); x.S.players[m.owner].grave.push(m.card); F[m.slot] = { ...m, card: { id, k: x.S.uid++, made: true }, lv: x.S.cards[id].lv || 0 }; return F[m.slot]; };

P.M00183 = x => { const [a, b] = x.A; if (a?.item && b && !b.item) x.equip(b, a.item.id); };
P.M00381 = x => { const k = pureOf(x), a = x.A[0], m = x.magics(x.foe)[0]; if (k.length === 1 && k[0] === '불' && a && m && m.lv <= x.st(a, 'ap')) swapMagic(x, m, '파이어볼'); };
P.M00524 = x => { const e = x.B.find(u => u.item); if (e) x.clone(e, x.me, 9, { stun: true }); };
P.E00130 = { on: x => { const m = slotMagic(x); if (m && m.lv > x.hand(x.foe).length) swapMagic(x, m, '빅어스'); } };
P.E00360 = { on: x => { const u = x.su; if (u && !u.st?.length) for (const s of ['중급강화', '중급행운', '데스']) x.status([u], s, 1); } };

// ---- 12-31 둘째 묶음(원작 효과 함수를 읽고 맞춤) ----
const DH = ['dp', 'hp'], room = P => P.field.some(v => !v), end = P => P.field.filter(Boolean).length, next = x => (x.mslot ?? -1) + 1;
const pairs = x => x.A.slice(0, x.B.length).map((a, i) => [a, x.B[i]]);           // 몇 번째 유닛끼리
const cd = (x, c) => x.S.cards[c.id];
const raceOf = (x, u) => u.raceOv || x.d(u).race;
const freeHand = (x, P) => x.handEmpty(P) > 0;
P.M00629 = x => {
  if (x.attacking()) { const t = x.B.filter(u => u.lv >= 3).at(-1); if (t) for (const u of x.A.filter(u => u.lv <= 2).slice(0, 2)) x.cloneOn(u, t, true); }
  else if (x.pureSoul('빛')) [5, 5, 3, 3].forEach((n, i) => { if (x.A[i]) x.add([x.A[i]], { ap: n, hp: n }); });
};
P.M00867 = x => { const e = x.B.find(u => u.kills > 0), n = Math.min(Math.floor((e?.kills || 0) / 2), 5 - end(x.me)); if (n <= 0) return; x.make('버서커', 'next', n); x.make('파이어월', 'last', 1, false, x.foe.i); };
const eqs = (x, u) => ['장비', '마법', '야수'].filter(k => x.eq(u, k));
P.M00872 = x => { const a = x.A[0], e = x.B[0]; if (a && e && eqs(x, a).some(k => !x.eq(e, k))) x.cloneOn(e, a); };
P.M01017 = x => { for (const [a, e] of pairs(x)) if (a.item && !e.item) { const n = x.ilv(a); x.add([e], { ap: -n, dp: -n, hp: -n }); } };
P.M01120 = x => { const m = x.magics(x.foe)[0], n = m?.lv || 0; if (!n) return; const s = x.me.nextSoul; s.a.암흑 = (s.a.암흑 || 0) + n; s.t = (s.t || 0) + n; x.foe.nextSoul.t = (x.foe.nextSoul.t || 0) - Math.ceil(n / 2); };
P.M01218 = x => { for (const L of [x.A, x.B]) if (L[0] && L[1]) x.cloneOn(L[0], L[1]); };
P.M01219 = x => { const L = x.A.filter(u => raceOf(x, u) === '리자드'); if (L.length >= 2 && room(x.me)) x.clone(L[0], x.me, 9); };
P.M01655 = x => { const one = (u, k) => x.eq(u, k) && eqs(x, u).length === 1, a = x.A.find(u => one(u, '야수')); if (a) for (const u of x.B.filter(u => one(u, '장비'))) x.cloneOn(u, a); };
P.M01805 = x => { const a = x.A.find(u => raceOf(x, u) === '에카마엘'); if (!a) return; let t = null; for (const u of x.B) if (u.lv % 2 === a.lv % 2 && (!t || u.lv > t.lv)) t = u; if (t) x.cloneOn(t, a); };
P.M01933 = x => { const a = x.A.find(u => x.eq(u, '장비')); if (!a) return; const ap = x.st(a, 'ap'), e = x.B.at(-1); if (e) x.phys([e], ap); x.moveTo(a, x.me, 9, false); x.set([a], { ap: Math.trunc(ap / 2) }); };
P.M02000 = x => { const a = x.A[0]; if (!a) return; const it = a.item; x.pull(a); if (it) { const i = x.me.grave.lastIndexOf(it); if (i >= 0) x.me.grave.splice(i, 1); } x.foe.grave.push(a.card); if (it) x.foe.grave.push(it); const n = x.foe.grave.length % 10; if (n) for (const u of x.B.slice(0, 2)) x.dmg([u], n, DH); };
P.M02011 = x => { const a = x.A.find(u => u.item); if (!a) return; const it = x.takeOff(a); if (!freeHand(x, x.me)) { x.foe.grave.push(it); return; } x.addHand(x.me, it); const len = x.nlen(cd(x, it)), lv = it.lvOv ?? cd(x, it).lv; if (lv > 0) for (const u of x.B) if (x.len(u) === len || u.lv === lv) x.add([u], { ap: -len, hp: -len }); };
P.M02128 = x => { const c = x.hands(x.me).find(c => cd(x, c).t === 'U' && !c.gear); if (!c) return; c.gear = x.idOf('저주과', 'I'); for (const u of x.B.filter(u => !u.item).slice(0, x.me.grave.filter(c => cd(x, c).n === '던져진미끼').length + 1)) x.equip(u, c.gear); };
P.M02197 = x => { const e = x.foe.field.find(Boolean); if (!e || e.lv >= x.hands(x.me).length + x.hands(x.foe).length || !room(x.me)) return; if (e.kind === 'U') x.clone(e, x.me, 9, { stun: true }); else x.putAt(x.me, 9, { ...e.card, k: x.S.uid++, made: true }, { stun: true }); };
P.M02324 = x => { const L = x.hands(x.me); for (const c of [...L]) { x.takeHand(x.me, c); x.me.grave.push(c); } let n = 0; for (const u of x.A.filter(u => !u.item).slice(0, L.length)) { x.equip(u, x.idOf('녹수정', 'I')); n++; } x.me.lp += n; };
P.M02373 = x => { const a = x.A[0]; if (x.A.length !== 2 || !room(x.me)) return; const at = x.d(a).at, u = x.clone(a, x.me, 9); if (!u) return; u.soulOv = { a: { [at]: u.lv }, t: u.lv }; u.upd = -(cd(x, u.card).up || 0); x.status([u], '데스', 2); };
P.M02416 = x => { const c = n => x.me.back.filter(L => cd(x, L).n === n).length; x.add(x.A.slice(0, 2), { ap: c('요정의숲'), hp: c('요정의도시') }); };   // 원작은 속성을 가리지 않음
P.M02444 = x => { const u = x.A.find(v => ['빛', '암흑', '불', '물', '숲'].includes(x.d(v).at)), m = x.magics(x.foe)[0]; if (!u || !m) return; u.acted = true; if (room(x.me)) x.putAt(x.me, next(x), { ...m.card, k: x.S.uid++, made: true }); };   // 원작의 속성 조건 그대로
P.M02467 = x => { for (const [a, b] of pairs(x)) { if (!a.item && !b.item) continue; const p = a.item?.id, q = b.item?.id; if (p) x.takeOff(a); if (q) x.takeOff(b); if (q) x.equip(a, q); if (p) x.equip(b, p); } };
P.M02476 = x => { const a = x.A[0]; if (!a || x.d(a).at !== '암흑' || a.lv > x.turn % 10 || !room(x.me)) return; const u = x.clone(a, x.me, 9); if (u) x.status([u], '데스', Math.floor(x.turn / 10) % 10 + 1); };
P.M02797 = x => { const e = x.B.at(-1); if (e && x.st(e, 'hp') >= 5 && room(x.me)) x.clone(e, x.me, next(x)); };
P.M03690 = x => { const f = c => ['황혼의검', '여명의검'].includes(cd(x, c).n), n = x.me.grave.filter(f).length; let k = 0; for (const u of x.B) { if (k >= n || !room(x.me)) break; if (x.clone(u, x.me, 9)) k++; } while (k-- > 0) x.me.grave.splice(x.me.grave.findLastIndex(f), 1); };
P.M02017 = x => { const u = x.A.find(v => ['트윙클', '빛바람용병단'].includes(x.d(v).aff)), p = u ? x.st(u, 'ap') : 0, m = p > 0 && x.magics(x.foe).find(c => (c.lv || 0) <= p); if (m) { const n = x.nlen(cd(x, m.card)); x.moveTo(m, x.foe, 9, true); u.acted = true; x.pool(x.B.slice(0, 2), n + p, DH); return; } if (x.srcLv() > 1 && freeHand(x, x.me)) x.addHand(x.me, x.cardAt('M02017', 1)); };
P.M02511 = x => { const a = x.A.find(u => u.item); let e = null; for (const u of x.B) if (!e || u.lv > e.lv) e = u; if (!a || !e || !room(x.me)) return; const v = { ap: x.st(e, 'ap'), dp: x.st(e, 'dp'), hp: x.st(e, 'hp') }; x.breakItem(a); const u = x.putAt(x.me, next(x), x.idOf('수룡', 'U')); if (u) { u.base = { ...u.base, ...v }; x.status([u], '데스', 2); } };
P.M02880_ = x => { const a = x.A.find(u => u.item); if (!a || x.A.length < 2) return; const b = x.A.find(u => u !== a && !u.item), n = ep34(x) ? 3 : 1, it = a.item; x.takeOff(a); x.equip(b || a, it.id, { plus: { ...it.plus, ap: (it.plus?.ap || 0) + (b ? n : 0), hp: (it.plus?.hp || 0) + (b ? n : 0) } }); };
P.M02992 = x => { const c = {}, H = [...x.hands(x.me), ...x.hands(x.foe)], race = [...x.hands(x.me).filter(h => cd(x, h).t === 'U').map(h => cd(x, h).race), ...x.A.map(u => raceOf(x, u))]; for (const r of race) c[r] = (c[r] || 0) + 1; const top = Math.max(0, ...Object.values(c)); if (!top || c.아티팩트 !== top) return;
  const n = Math.min(4, H.filter(h => cd(x, h).t === 'I' || h.gear).length + [...x.A, ...x.B].filter(u => u.item).length); if (!n) return; const h = n >> 1; if (h) x.add(x.A.filter(u => raceOf(x, u) === '아티팩트'), { ap: h, hp: h });
  if (room(x.me)) { const u = x.putAt(x.me, 9, x.idOf('마인드돌', 'U')); if (u) { u.base.ap += n; u.base.hp += n; } } };
P.M03064 = x => { const sh = id => x.S.ab?.[id]?.sh?.length || 0; let n = 0; for (const u of x.B) { const k = u.shGone ? 0 : sh(u.card.id); if (k) { u.shGone = x.S.ab[u.card.id].sh.map((_, i) => i); n += k; } } for (const c of x.hands(x.foe)) if (cd(x, c).t === 'U' && !c.noShadow && sh(c.id)) { c.noShadow = true; n += sh(c.id); } x.status(x.A, '중급강화', 1 + n); };
P.M03100 = x => { const u = x.A[0]; if (!u) return; x.grantOwn([u], '치명공격', true, Infinity); const f = c => c !== x.src && ['치명독분사', '스네이크폴링'].includes(cd(x, c).n); let hp = 0; if (x.me.grave.filter(f).length >= 2) { hp = 3; for (let k = 0; k < 2; k++) x.me.grave.splice(x.me.grave.findLastIndex(f), 1); }
  for (const v of x.A) if (v === u || x.skill(v).split('/').includes('치명공격')) { v.base.ap += 3; v.base.hp += hp; x.resetTurn(v); } };   // 원래 능력치가 오르고 다시 계산(그 턴 증감은 풀림)
P.M03257 = x => { const a = x.A.find(u => u.item && cd(x, u.item).aff === '빛바람용병단'); if (!a) return; a.acted = true; const lv = a.lv; for (const [f, n] of [[u => u.lv > lv, 3], [u => u.lv <= lv, 6]]) x.add(x.B.filter(f), { hp: -n }); };   // 빛바람용병단은 아이템 쪽 조건
P.M03403 = x => { const m = x.magics(x.foe)[0]; if (m) { const c = m.card; x.pull(m); if (freeHand(x, x.foe)) x.addHand(x.foe, c); else x.foe.grave.push(c); } const k = x.hands(x.me).filter(c => cd(x, c).at === '물').length - 1; if (k > 0) x.set(x.B.slice(0, m ? 2 : 3), Object.fromEntries(['ap', 'dp', 'hp'].map(s => [s, u => Math.trunc(x.st(u, s) / k)]))); };
// 원작 그대로: 기호가 있는 첫 적 유닛의 공체 = (같은 칸 아군 유닛의 HP+1) ÷ (아군 유닛 수+1). 카드 글과 다르지만 원작 계산을 따름
P.M02535 = x => { const e = x.B.find(u => ['ap', 'dp', 'hp'].some(k => x.symOf(u, k))); if (!e) return; const a = x.me.field[e.slot], v = Math.trunc(((a?.kind === 'U' ? x.st(a, 'hp') : 0) + 1) / (x.A.length + 1)); x.set([e], { ap: v, hp: v }); };
// ---- 셋째 묶음 ----
const eff = (u, k) => (u.coinEff || u.coin)[k], KS = ['ap', 'dp', 'hp'], maxN = u => Math.max(0, ...KS.map(k => eff(u, k)?.n || 0));
const ehands = P => P.hand.filter(Boolean).length;
const swapSlot = (ok, name) => ({ on: x => { const m = slotMagic(x); if (m && ok(m)) swapMagic(x, m, name); } });
P.E00032 = swapSlot(m => m.lv % 2 === 1, '지옥의화염');
P.E00170 = swapSlot(m => m.lv <= 3, '산성구름');
P.E00223 = { on: x => { const m = slotMagic(x); if (!m) return; swapMagic(x, m, '지니의호출'); if (x.slot < 4 && room(x.side)) x.putAt(x.side, x.slot + 1, x.idOf('지니', 'U')); } };
P.E00101 = { on: x => { const u = x.su; if (!u?.item) return; const it = u.item; for (const e of x.S.players[1 - x.side.i].field.filter(v => v?.kind === 'U' && !v.item)) x.equip(e, it.id); x.takeOff(u); } };
P.E00212 = { on: x => { const u = x.su, n = u ? Math.trunc((u.kills || 0) * u.lv / 2) : 0; if (n > 0) x.add([u], { ap: -n, hp: -n }); } };   // 원작 계산: 킬수×레벨÷2 만큼 AP·HP 감소
P.E00427 = { on: x => { const o = x.side.field[x.slot]; if (!o) return; const lv = o.lv, n = x.S.players[1 - x.side.i].field.filter(v => v?.kind === 'U' && x.d(v).at === '빛').length; x.side.nextSoul.t += lv; if (o.kind === 'M') { if (lv <= n) swapMagic(x, o, '아내의기도'); } else o.acted = true; } };
P.E00429 = { on: x => { if (!slotMagic(x)) return; const O = x.S.players[1 - x.side.i], us = Q => Q.field.filter(v => v?.kind === 'U'); let n = us(x.side).length; if (ehands(O) < n || ehands(O) < us(O).length) return; x.kill([...x.side.field, ...O.field].filter(v => v?.kind === 'U')); x.side.lp += n; for (let i = 0; i < 6; i++, n--) if (n > 0 && O.hand[i]) { x.side.grave.push(O.hand[i]); O.hand[i] = null; } } };
P.E00580 = { on: x => { const u = x.su; if (!u?.item) return; const it = u.item, H = x.side.hand.filter(c => c && cd(x, c).t === 'U' && (c.atOv || cd(x, c).at) === '대지').slice(0, 2); for (const h of H) if (!h.gear) h.gear = it.id; x.breakItem(u); } };
P.M00466 = x => { for (const u of x.A) { const a = eff(u, 'ap'); const c = a ? { ...a } : null; x.coinTurn([u], (o, k) => (k === 'ap' ? null : c && { ...c })); } };
P.M00674 = x => { const k = x.B.find(u => u.kills > 0)?.kills; if (k) x.set(x.B.slice(0, 3), { dp: -k }); };
P.M00707 = x => { for (const u of x.A) if (u.item) { const it = u.item, p = it.plus || {}; it.plus = { ap: (p.ap || 0) + 1, dp: (p.dp || 0) + 1, hp: (p.hp || 0) + 1 }; for (const s of KS) u.mods.push({ s, d: 1, until: 'equip', src: it.id }); x.resetTurn(u); } };
P.M00765 = x => { for (const [a, b] of pairs(x)) { const p = {}, q = {}; for (const k of KS) { p[k] = eff(a, k); q[k] = eff(b, k); } x.coinTurn([a], (o, k) => (q[k] ? { ...q[k] } : null)); x.coinTurn([b], (o, k) => (p[k] ? { ...p[k] } : null)); } };
P.M00879 = x => { const e = x.B[0]; if (!e) return; const n = maxN(e); for (const u of x.A) { const d = n - maxN(u); x.coinTurn([u], o => (!o ? undefined : o.n + d > 0 ? { ...o, n: Math.min(5, o.n + d) } : null)); } };
P.M01525 = x => { for (const u of x.A) if (x.d(u).at === '불') { const n = ['dp', 'hp'].reduce((s, k) => s + (eff(u, k)?.op === '-' ? eff(u, k).n : 0), 0); if (n) x.coinTurn([u], (o, k) => (!o ? undefined : k === 'ap' ? { ...o, n: Math.min(5, o.n + n) } : o.op === '-' ? null : undefined)); } };
P.M01774_ = x => { for (const e of x.B) { const ap = x.st(e, 'ap'); if (!e.item || !x.live(e) || ['▲', '★'].includes(x.symOf(e, 'ap')) || ap <= 0) continue; x.add([e], { ap: 1 - ap }); if (ap > 1) for (const u of x.B) if (u !== e) x.dmg([u], ap - 1); } };   // 아이템 장착 유닛마다 차례로
P.M01807 = x => { const a = x.A.find(u => raceOf(x, u) === '에카마엘' && u.item); if (!a) return; for (const u of x.B.slice(0, a.lv >> 1)) { const ap = x.st(u, 'ap'), dp = x.st(u, 'dp'); x.add([u], ap > dp ? { dp: -dp, hp: -(ap - dp) } : { hp: -ap }); } };
P.M01839 = x => { let n = x.hands(x.me).filter(c => cd(x, c).t === 'U' && cd(x, c).race === '머메이드').length; for (const u of x.A) if (n > 0 && x.d(u).at === '물' && !u.item) { x.equip(u, x.idOf('시엘로', 'I')); n--; } };
P.M01901 = x => { let n = x.hands(x.me).filter(c => cd(x, c).t === 'U' && (cd(x, c).sk || '').split('/').includes('화염공격')).length; for (const u of x.A) { const e = eqs(x, u), it = e.length === 1 && { 장비: '피닉스소드', 마법: '피닉스마스크', 야수: '피닉스깃털' }[e[0]]; if (n > 0 && it && !u.item) { x.equip(u, x.idOf(it, 'I')); n--; } } };
P.M03794 = x => { const S = x.A.filter(u => (u.affOv || x.d(u).aff) === '솔져'); let n = 0; for (const u of S) if ((u.st || []).length) { u.st = []; x.status([u], '중급스트랭스', 2); n++; } if (!n) return; x.add(x.A, { ap: n, hp: n }); x.add(x.B, { ap: -n, hp: -n }); x.status(S, '중급스트랭스', 2); };
P.M02765 = x => { const u = x.B.at(-1); if (!u) return; if (!freeHand(x, x.foe)) { x.kill([u]); return; } if (u.item) x.foe.grave.push(x.takeOff(u)); const c = x.handTo(u, x.foe); if (c && x.me.hand[0]) c.hst = [...(c.hst || []).filter(s => s.name !== '변이'), { name: '변이', turns: 2, src: 'M02765' }]; };
// ---- 넷째 묶음 ----
P.M00503 = x => { const a = x.A[0]; if (!a) return; const n = maxN(a); for (const u of x.A.slice(1)) { const d = n - maxN(u); x.coinTurn([u], o => (!o ? undefined : o.n + d > 0 ? { ...o, n: Math.min(5, o.n + d) } : null)); } };
P.M00743 = x => { const a = x.A[0]; if (!a) return; const d = x.st(a, 'dp'), t = x.B.find(v => x.st(v, 'dp') === d); if (!t) { x.kill([a]); return; } const i = a.slot, it = a.item; x.me.field[i] = null; x.me.grave.push(a.card); if (it) x.me.grave.push(it); x.moveTo(t, x.me, i); };
P.M00812 = x => { const n = x.B.length; for (const u of x.B) x.resetTurn(u); if (x.A[0] && n) x.add([x.A[0]], { hp: n }); };   // 상태·아이템은 남고 그 턴 증감만 풀림
P.M00875 = x => { if (x.B.reduce((s, u) => s + maxN(u), 0) % 2) { for (const u of x.B) { const n = maxN(u) || 1; x.coinTurn([u], o => ({ op: '-', per: 1, n: o?.n || n })); } } else x.coinTurn(x.B, o => (o ? null : undefined)); };
P.M01062 = x => { const G = x.me.grave, f = c => cd(x, c).t === 'U'; if (G.filter(f).length < 2) return; for (let k = 0; k < 2; k++) G.splice(G.findLastIndex(f), 1); for (const u of x.A) if (x.d(u).at === '불') { x.resetTurn(u); x.add([u], { hp: 1 }); } };
P.M01246 = x => { const e = x.B.find(u => u.item); if (!e) return; const a = x.A.find(u => eqs(x, u).some(k => x.eq(e, k))); if (!a) return; const it = x.takeOff(e); if (a.item) x.breakItem(a); x.equip(a, it.id, { card: it }); };
P.M01330 = x => { const a = x.A.find(u => u.item && cd(x, u.item).at === '불'); if (!a) return; const n = x.ilv(a) * 2; x.me.soul.a.불 = (x.me.soul.a.불 || 0) + n; x.me.soul.t += n; };   // 불속성은 아이템 쪽 조건
P.M01465_ = x => { const k = L => L.reduce((n, u) => n + (u.kills || 0), 0), a = k(x.A), b = k(x.B); if (a === b) return; const s = a > b ? 1 : -1; if (a) x.add(x.A, { ap: s * a, hp: s * a }); if (b) x.add(x.B, { ap: -s * b, hp: -s * b }); };   // 각자 자기 쪽 킬 수만큼
const handU = (x, Q) => x.hands(Q).filter(c => cd(x, c).t === 'U');
P.M01654 = x => { const h = handU(x, x.me)[0], a = x.A[0], e = x.B.at(-1); if (!h || !a || !e) return; const k = u => [...(x.d(u).eq || [])].sort().join(), kh = [...(cd(x, h).eq || [])].sort().join(); if (k(a) === kh) x.cloneOn(e, a); else x.morphTo(e, h.id); };
P.M01963 = x => { const L = []; for (const i of [1, 0]) { const a = x.A[i], e = x.B[i]; if (a && e && !a.kills && !e.kills) L.push(a, e); } if (L.length) x.kill(L); };
P.M02060 = x => { const a = x.A[0]; if (!a) return; const n = x.st(a, 'ap'); let ok = false; for (let i = 0; i < x.foe.field.length; i++) { const u = x.foe.field[i]; if (u?.kind === 'U' && x.st(u, 'ap') < n && freeHand(x, x.foe) && x.handTo(u, x.foe)) ok = true; } if (ok) a.acted = true; };
P.M02083 = x => { const a = x.A.find(u => !u.item), e = x.B.find(u => !u.item); if (!a || !e) return; const it = x.idOf('헤일로', 'I'); x.equip(a, it); x.equip(e, it); const t = x.B.at(-1); if (t) x.dmg([t], a.lv + e.lv, DH); };
P.M02143 = x => { let n = x.me.grave.filter(c => c !== x.src && cd(x, c).n === '재빠른보수').length + 1; for (const u of x.A) if (n > 0 && x.eq(u, '장비') && !u.item) { x.equip(u, x.idOf('신전기둥', 'I')); n--; } };
P.M02203 = x => { const a = x.A.find(u => x.eq(u, '장비')); if (!a || !room(x.foe)) return; if (!a.item) x.equip(a, x.idOf('슬리그의술', 'I')); const L = [...x.B]; x.moveTo(a, x.foe, 9, true); const n = a.slot + 1; x.add(L, { ap: -n, hp: -n }); };
P.M02315 = x => { let e = null; for (const u of x.B) if (!e || u.lv > e.lv) e = u; if (!x.A.length || !e || e.item) return; x.status([x.A.at(-1)], '데스', 1); x.equip(e, x.idOf('저주과', 'I')); };
P.M02393 = x => { const a = x.A[0]; if (!a || !x.B.length) return; const c = eff(a, 'ap'), v = c ? c.per : 30, t = x.foe.field.find(o => o && o.lv <= v); if (!t) return; x.kill([t]); a.coin = {}; a.coinBack = null; delete a.coinEff; a.stCoin = null; };   // 공격코인이 없으면 원작은 30으로 셈
P.M02481 = x => { const W = x.A.filter(u => x.d(u).at === '물'), H = x.hands(x.me); if (W.length === 2 && !H.length) return; const T = W.filter(u => !u.acted && !u.item).slice(0, 2); for (const u of T) { x.equip(u, x.idOf('시서펜트갈기', 'I')); u.acted = true; } if (T.length === 2 && H[0]) { x.takeHand(x.me, H[0]); x.me.grave.push(H[0]); } };
P.M02566 = x => { let e = null; for (const u of x.B) if (!e || u.lv > e.lv) e = u; const id = x.idOf('일만sp', 'I'); for (const u of x.A.slice(0, 2)) if (!u.item) x.equip(u, id); if (e && !e.item) { x.equip(e, id); const d = -Math.ceil(e.lv / 2); x.add([e], { ap: d, dp: d }); } };
P.M02750 = x => { const a = x.A.find(u => raceOf(x, u) === '펭귄'); if (!a || !room(x.foe)) return; const lv = a.lv, n = end(x.foe); x.moveTo(a, x.foe, 9, true); if (lv) x.add(x.B.slice(0, n), { ap: -lv }); };
P.M02771 = x => { let n = 0; for (const u of x.A) if ((u.affOv || x.d(u).aff) === '조커') { n += eff(u, 'ap')?.n || 0; x.coinTurn([u], (o, k) => (k === 'ap' ? null : undefined)); } if (n) x.pool(x.B, n); };
P.M02803 = x => { const a = x.A.find(u => u.item); if (a) { const n = x.nlen(cd(x, a.item)) + 1; x.add([...new Set([x.B.at(-1), x.B[0]].filter(Boolean))], { hp: -n }); } const b = x.A[0]; if (b && x.A.every(u => (u.affOv || x.d(u).aff) === '머시너리')) { b.st = (b.st || []).filter(s => s.name !== '데스'); x.status([b], '클랜', 3); } };
P.M02921 = x => { let e = null; for (const u of x.B) if (!u.acted && (!e || u.lv > e.lv)) e = u; const a = x.A.find(u => x.d(u).at === '숲'); if (!e || !a) return; const c = Object.fromEntries(KS.map(k => [k, eff(e, k) ? { ...eff(e, k) } : null])), v = KS.map(k => x.st(e, k)); a.base = { ...e.base }; a.sym = { ...e.sym }; a.coin = c; a.coinBack = null; delete a.coinEff; a.stCoin = null; a.dmg = 0; a.mods = a.mods.filter(m => a.item && m.src === a.item.id); KS.forEach((k, i) => { const d = v[i] - x.st(a, k); if (d) a.mods.push({ s: k, d, until: 'turn', force: true }); }); };
P.M02934 = x => { const L = x.A.filter(u => ['브로커', '콜렉터'].includes(u.affOv || x.d(u).aff)); if (!L.length) return; const top = Math.max(...L.map(u => u.lv)); for (const u of x.B) if (u.lv < top) { if (!u.item) x.addT([u], { ap: -2, hp: -2 }, 'permanent'); else if (freeHand(x, x.me)) { const it = x.takeOff(u), lv = it.lvOv ?? cd(x, it).lv; it.costOv = { a: {}, t: lv }; it.lvOv = lv; x.addHand(x.me, it); } } };
P.M03072 = x => { const m = Math.max(0, ...x.B.map(u => u.kills || 0)); if (m) for (const u of x.B) if (u.kills === m) { u.base = { ...u.base, ap: 1, dp: 0, hp: 1 }; x.resetTurn(u); x.status([u], '열사', 3); } };
P.M03133 = x => { const u = x.A.find(v => (v.affOv || x.d(v).aff) === '머시너리' && v.item); if (u) { x.breakItem(u); x.equip(u, 'I01167'); } const n = x.A.filter(v => v.item).length * 3; if (n) for (const e of [x.B[1], x.B[0]]) if (e) x.dmg([e], n, DH); let k = 2; for (const c of x.hands(x.me)) if (k > 0 && cd(x, c).t === 'M' && cd(x, c).aff === '머시너리' && isRare(c)) { c.tmOv = '공방'; k--; } };
// ---- 다섯째 묶음 ----
P.M00176 = x => { const a = x.A[0]; if (!a) return; const e = x.B.find(u => u.lv >= a.lv); if (e) x.kill([e]); a.acted = true; };
P.M00199 = x => { for (const u of x.A) x.resetTurn(u); x.symbol(x.A, 'ap=▲;dp=▲'); };
P.M00689 = x => { if (x.B.length < 2) return; const hi = x.B.reduce((m, u) => (x.len(u) > x.len(m) ? u : m)), lo = x.B.reduce((m, u) => (x.len(u) < x.len(m) ? u : m)); if (x.len(hi) > x.len(lo)) { const n = x.cloneOn(hi, lo, true); if (n) x.resetTurn(n); } };   // 복사 뒤 아이템을 벗겼다 끼우며 다시 계산
P.M01183 = x => { const n = x.hands(x.foe).length; for (const u of x.B) if (x.len(u) !== n) { const ap = x.st(u, 'ap'), dp = x.st(u, 'dp'), o = {}; if (ap > 0) o.ap = -ap; if (dp > 0) o.dp = -dp; if (ap > 0 || dp > 0) x.set([u], o); } };
P.M01686 = x => { const [a, b] = x.A.filter(u => raceOf(x, u) === '크리처'); if (!a || !b || a.lv === b.lv) return; const [lo, hi] = a.lv < b.lv ? [a, b] : [b, a], lv = lo.lv, up = x.up(lo), c = x.colors(lo); const n = x.cloneOn(lo, hi); if (!n) return; n.lv = lv; n.soulOv = { a: c, t: lv }; n.upd = up - (x.d(n).up || 0); n.card.lvOv = lv; n.card.lvPerm = true; n.card.costOv = { a: { ...c }, t: lv }; };
P.M01790 = x => { const a = x.A[0], e = x.B.find(u => u.item); if (!a || a.item || !e || !freeHand(x, x.me) || a.lv < x.ilv(e)) return; const it = x.takeOff(e); x.foe.grave.push(it); a.card.gear = it.id; x.handTo(a, x.me); };
P.M01837 = x => { const a = handU(x, x.me)[0], b = handU(x, x.foe)[0], n = a ? x.handUp(a) : 0, m = b ? x.handUp(b) : 0; for (const c of handU(x, x.foe)) { const [, , hp] = handStat(x, c); if (hp > n && !handSym(x, c)) { if (n) (c.hm ??= []).push({ s: 'hp', d: -n, perm: true }); } else { x.takeHand(x.foe, c); x.foe.grave.push(c); } } if (m) for (const c of handU(x, x.me)) (c.hm ??= []).push({ s: 'ap', d: -m, perm: true }); };
P.M02662 = x => { const all = x.A.length && x.A.every(u => (u.affOv || x.d(u).aff) === '위나라'); for (const u of x.B) if ((u.st || []).length) { u.st = []; const k = u.kills || 0; if (k > 0) x.status([u], k % 2 ? '업화' : '하급중독', 1); else if (all) x.status([u], '중급중독', 1); } };
P.M02848_ = x => { const G = x.me.grave, n0 = G.length; x.me.grave = G.filter(c => cd(x, c).n !== '스켈톤스크림'); const n = n0 - x.me.grave.length; for (const u of x.A) if (u.lv < n && !u.item) x.equip(u, x.idOf('스컬스크롤', 'I')); const t = x.B.find(u => u.lv > n && !u.item); if (t) x.equip(t, x.idOf('본소드', 'I')); };
// ---- 여섯째 묶음(12-31 저녁): 원작 함수를 읽고 맞춤 ----
const topRace = (x, r) => mostOf([...handU(x, x.me).map(c => cd(x, c)), ...x.A.map(u => x.d(u))], d => d.race === r);
P.M01097 = x => { const a = x.A.find(u => u.item), e = x.B.reduce((m, u) => (!m || u.lv > m.lv ? u : m), null); if (a && e) x.hp([e], a.item.lvOv ?? x.ilv(a)); };   // 원작은 DP를 빼지 않음
P.M02120 = x => { for (const u of x.A.filter(u => u.item && x.d(u).at === '금속')) { const c = u.item, d = cd(x, c), ku = { a: { ...x.colors(u) }, t: u.lv }, b = c.lvOv ?? d.lv, ki = c.costOv || { a: { ...(d.cost?.a || {}) }, t: b };
  u.lv = b; u.soulOv = { a: { ...ki.a }, t: b }; u.upd = Math.max(0, b - Object.values(ki.a).reduce((p, q) => p + q, 0)) - (x.d(u).up || 0); u.upNcs = true; Object.assign(u.card, { lvOv: b, lvPerm: true, costOv: { a: { ...ki.a }, t: b } }); Object.assign(c, { lvOv: ku.t, lvPerm: true, costOv: ku });
  const n = Math.abs(x.len(u) - x.nlen(d)); x.addT([u], { ap: n, hp: n }, 'n_turns:1'); } };   // 유소울·무소울 구성까지 통째로 교체
P.M03733 = x => { const c = handU(x, x.me).find(c => cd(x, c).race === '버드'); if (!c || !topRace(x, '버드') || x.empty(x.me) < 1) return; x.takeHand(x.me, c); x.putAt(x.me, next(x), c);
  const n = x.me.field.filter(u => u?.kind === "U" && x.d(u).race === "버드").length + handU(x, x.me).filter(c => cd(x, c).race === '버드').length; if (x.B[0]) x.add([x.B[0]], { ap: -n, hp: -n }); };
P.M00869 = x => { const n = x.empty(x.me) + x.empty(x.foe), h = handU(x, x.foe)[0]; if (!h || n <= 0) return; for (let i = 0; i < 5; i++) for (const Q of [x.me, x.foe]) { const u = Q.field[i]; if (u?.kind === 'U' && u.lv === n) x.morphTo(u, h.id); } };
const BASE = { 암흑: '묘지', 불: '용암폭포', 물: '폭포', 숲: '요정의숲', 금속: '요새', 대지: '모래언덕', 빛: '창공' }, hlv = (x, c) => c.lvOv ?? cd(x, c).lv ?? 0;
P.M00709 = x => { const c = handU(x, x.foe).reduce((m, v) => (!m || hlv(x, v) < hlv(x, m) ? v : m), null); if (!c) return; const id = x.idOf(BASE[cd(x, c).at] || '꽃밭', 'L'); for (const k of Object.keys(c)) if (k !== 'k') delete c[k]; c.id = id; c.gone = true; };   // 카드가 그대로 지형으로 바뀜(소각장에 안 감)
P.M03712 = x => { const a = x.A.find(u => x.d(u).race === '버드'), H = x.me.hand, i = H.findIndex(c => c && cd(x, c).t === 'U' && cd(x, c).race === '버드'); if (!a || i < 0 || !topRace(x, '버드')) return; const c = H[i], at = a.slot, old = a.card;
  H[i] = null; x.me.field[at] = null; const u = x.putAt(x.me, at, c); if (!u) return; H[i] = old; x.me.grave.push({ ...old, k: x.S.uid++ }); if (a.item) x.me.grave.push(a.item); x.foe.nextSoul.t += Math.ceil(Object.values(x.colors(u)).reduce((p, q) => p + q, 0) / 2); };
for (const k of Object.keys(P)) if (k.endsWith('_')) delete P[k];
P.M02848 = x => { const G = x.me.grave, n0 = G.length; x.me.grave = G.filter(c => cd(x, c).n !== '스켈톤스크림'); const n = n0 - x.me.grave.length; for (const u of x.A) if (u.lv < n) x.equip(u, x.idOf('스컬스크롤', 'I')); const t = x.B.find(u => u.lv > n); if (t) x.equip(t, x.idOf('본소드', 'I')); };
P.M02880 = x => { const a = x.A.find(u => u.item); if (!a || x.A.length < 2) return; const b = x.A.find(u => u !== a && !u.item), n = ep34(x) ? 3 : 1, it = x.takeOff(a), g = it.mag || {}; x.equip(b || a, it.id, { card: it, ...(b && { mag: { ...g, ap: (g.ap || 0) + n, hp: (g.hp || 0) + n } }) }); };
P.M03545 = x => { let u = null; for (const v of x.A) if (x.d(v).at === '물' && !v.item && (!u || x.st(v, 'ap') < x.st(u, 'ap'))) u = v; if (u) { x.equip(u, x.idOf('소드피쉬혼', 'I'), { mag: { ap: 1, hp: 1 } }); x.add(x.B.filter(b => b.lv <= u.lv), { ap: -1, dp: -1, hp: -1 }); } summoning(x, '워터서머닝'); };
P.M01465 = x => { const k = L => L.reduce((n, u) => n + (u.kills || 0), 0), a = k(x.A), b = k(x.B); if (!a || !b || a === b) return; const s = a > b ? 1 : -1; x.add(x.A, { ap: s * a, hp: s * a }); x.add(x.B, { ap: -s * b, hp: -s * b }); };   // 한쪽이라도 0이면 무효
P.M01774 = x => { const v = [0, 0, 0], on = [0, 0, 0], K = ['ap', 'dp', 'hp'];   // 앞 유닛에게 남긴 값이 그대로 남는 것까지 원작과 같음
  for (const e of [...x.B]) { const ap = x.st(e, 'ap'); if (!e.item || ['▲', '★'].includes(x.symOf(e, 'ap')) || ap <= 0) continue; const a8 = ap - 1; v[0] = 1; const D = {}; if (on[1]) D.dp = -v[1]; if (on[2]) D.hp = -v[2]; x.add([e], { ap: 1 - ap, ...D });
    for (const u of x.B) { if (u === e) continue; let c = a8; K.forEach((k, i) => { if (i && c <= 0) return; const q = x.st(u, k); on[i] = 1; if (c > q) { v[i] = q; c -= q; } else { v[i] = c; c = 0; } }); x.add([u], Object.fromEntries(K.map((k, i) => [k, on[i] ? -v[i] : 0]).filter(p => p[1]))); } on[0] = 0; } };
P.M02974 = x => { const h = handU(x, x.me).find(c => cd(x, c).race === '아바타'); if (!h) return; for (const u of x.A) { u.skillBack ||= { gsk: u.gsk ? { ...u.gsk } : null, skillCard: u.skillCard }; u.gsk = h.gsk ? { ...h.gsk } : null; u.skillCard = h.skillCard || h.id; delete u.sealed; if (u.item) u.skOff = u.item.k; } if (/^(일반공격)?$/.test(String(cd(x, h).sk || ''))) { const e = x.B[0]; if (e) x.vanish([e]); } };
P.M03450 = x => { const T = x.hands(x.foe).filter(c => 'ME'.includes(cd(x, c).t)).reduce((m, c) => (!m || (cd(x, c).dp || 0) > (cd(x, m).dp || 0) ? c : m), null); if (T) { x.takeHand(x.foe, T); x.foe.grave.push(T); return; }   // 60포인트 조건은 원작에서 걸리지 않음(무속성 번호가 어긋남)
  const L = x.me.back.filter(l => cd(x, l).race === '에카마엘'); if (L.length < 2) return; const l = L.find(l => x.prod(l).t === 1); if (l) { const p = x.prod(l); x.setProd(l, p.a, p.t + 1); } };
P.M00804 = x => { const a = x.A[0]; if (!a) return; const e = x.B.find(u => u.item && (u.item.lvOv ?? x.ilv(u)) === a.lv); if (!e) return; const F = x.me.field, i = a.slot; x.foe.field[e.slot] = null; F[i] = null; x.foe.grave.push(a.card); if (a.item) x.foe.grave.push(a.item); e.owner = x.me.i; e.slot = i; F[i] = e; };
P.M01029 = x => { if (x.empty(x.me) < 1) return; let c = null; for (let i = x.foe.grave.length - 1; i >= 0; i--) { const g = x.foe.grave[i], lv = hlv(x, g); if (cd(x, g).t === 'U' && lv < 7 && (!c || lv > hlv(x, c))) c = g; } if (!c) return; x.foe.grave.splice(x.foe.grave.indexOf(c), 1); const u = x.putAt(x.me, next(x), c); if (u) x.status([u], '데스', 1); };
{ const f = O2.M01064; P.M01064 = x => { if (x.empty(x.me) > 0) f(x); }; }
P.M03666 = x => { const n = {}; for (const u of x.A) { const a = x.d(u).aff; if (a && a !== '없음') n[a] = (n[a] || 0) + 1; } const m = Math.max(0, ...Object.values(n)); if (!m || n.라티노반 !== m || Object.values(n).filter(v => v === m).length > 1) return;   // 필드 유닛만 세고, 같은 수가 있으면 안 됨
  const u = x.A.find(u => x.d(u).aff === '라티노반'); if (!u) return; u.acted = true; for (const t of x.B.filter(u => !u.item).slice(0, 2)) x.equip(t, 'I00193', { plus: { ap: -5, dp: 1, hp: -4 } }); };
// ---- 일곱째 묶음 ----
P.M01191 = x => { const F = x.foe.field; if (x.empty(x.foe) < 1) { const o = F[0]; F[0] = null; x.foe.grave.push(o.card); if (o.item) x.foe.grave.push(o.item); } x.putAt(x.foe, 0, 'M00002'); };
P.M01596 = x => { const L = x.A.filter(u => x.d(u).at === '암흑').slice(0, 2); L.forEach((u, i) => { const c = x.st(u, 'ap') + x.st(u, 'dp') + x.st(u, 'hp') - 1; x.set([u], { ap: 0, dp: 0, hp: 1 }); const e = x.B[i]; if (!e) return; const a = x.st(e, 'ap'), d = x.st(e, 'dp');
  x.add([e], a > c ? { ap: -c, hp: -1 } : a + d > c ? { ap: -a, dp: a - c, hp: -1 } : { ap: -a, dp: -d, hp: a + d - c }); }); };   // HP까지 못 미쳐도 HP 1은 깎임(원작)
{ const f = O2.M02289; P.M02289 = x => { const F = u => x.d(u).race === '엔젤', n = x.A.filter(F).length + (x.mu(x.me) >= 2 ? 1 : 0); if (n) x.add(x.B, { ap: -n, hp: -n }); const u = x.A.find(v => F(v) && v.lv <= 5); if (u && x.empty(x.me) > 0 && (x.d(u).dp ?? 0) < 50) x.clone(u, x.me, end(x.me)); }; }
P.M02750 = x => { const a = x.A.find(u => raceOf(x, u) === '펭귄'); if (!a || x.empty(x.foe) < 1) return; const lv = a.lv, n = end(x.foe); x.moveTo(a, x.foe, 9, true); if (lv) x.add(x.foe.field.filter(u => u?.kind === 'U').slice(0, n), { ap: -lv }); };   // 세는 수에 필드 마법도 들어가 옮긴 펭귄까지 걸릴 수 있음(원작)
P.M03613 = x => { const is = d => d.aff === '칭고르', n = handU(x, x.me).filter(c => is(cd(x, c))).length + x.A.filter(u => is(x.d(u))).length; if (!n) return; const L = x.A.filter(u => is(x.d(u))); x.add(L, { hp: n }); x.grant(L, '광분공격');
  const h = x.me.hand[0]; if (h) { x.me.hand[0] = { id: x.idOf('용병단진격', 'M'), k: x.S.uid++, made: true }; x.me.grave.push(h); } };
P.M03640 = x => { if (![...x.A.map(u => u.card), ...x.hands(x.me)].some(c => c.id === 'U08024')) return; for (const u of x.B.slice(0, 3)) x.dmg([u], 3, DH); const t = x.foe.field.find(u => u?.kind === 'U' && x.live(u) && x.st(u, 'hp') > 1 && !x.has(u, '질식')); if (t) x.status([t], '질식', 2); };
P.M03793 = x => { const L = x.A.filter(u => x.d(u).race === '애니멀'), top = k => L.reduce((m, u) => (!m || x.st(u, k) > x.st(m, k) ? u : m), null), a = top('ap'); if (!a) return;   // 가장 높은 유닛이 맨 앞 칸이면 발동 안 함(원작)
  if (a.slot > 0) { const n = x.st(a, 'ap'); x.add(x.B.slice(0, 2), { ap: -n, dp: -n }); } const h = top('hp'); if (h.slot > 0) x.add(x.A.slice(0, 2), { hp: x.st(h, 'hp') }); };
P.M03394 = x => { const f = u => x.st(u, 'ap') + x.st(u, 'dp') + x.st(u, 'hp'), hi = L => L.reduce((m, u) => (!m || f(u) > f(m) ? u : m), null), n = x.A.filter(u => x.d(u).aff === '촉나라').length, e = hi(x.B.filter(u => u.item));
  if (e && n >= (e.item.lvOv ?? x.ilv(e))) { if (x.empty(x.me) > 0) x.clone(e, x.me, end(x.me)); return; } const t = hi(x.B.filter(u => !u.item)); if (t) x.equip(t, 'I01524'); };
// ---- 여덟째 묶음: 그 턴만인지 영구인지까지 원작과 맞춤 ----
const T1 = 'n_turns:1', bat = (x, u) => hasSkill(x, u, '흡혈공격');
const hasSkill = (x, u, n) => String(x.skill(u) || '').split('/').includes(n);
P.M03742 = x => { const w = d => d.race === '웜', V = x.A.filter(u => w(x.d(u))); x.addOwn(V, '흡혈공격'); for (const u of V) for (const s of u.xsk || []) if (s.name === '흡혈공격') s.add = true; x.addT(V, { ap: 2 }, T1);
  const H = handU(x, x.me), n = x.A.filter(u => V.includes(u) || hasSkill(x, u, '흡혈공격')).length + V.length + H.filter(h => (cd(x, h).sk || '').split('/').includes('흡혈공격')).length + H.filter(h => w(cd(x, h))).length; for (const u of x.B.slice(0, n)) x.addT([u], { ap: 2 - x.st(u, 'ap') }, T1); };
P.M01589 = x => { x.addT(x.A, { ap: 1 }, T1); x.status(x.B, '하급분노', 2); };
P.M00986 = x => { const a = x.A[0]; if (!a) return; x.addT([a], { ap: 4 - x.st(a, 'ap'), dp: 4 - x.st(a, 'dp'), hp: 4 - x.st(a, 'hp') }, T1); x.status([a], '데스', 2); };
P.M01275 = x => { const L = x.B.slice(0, 3); x.addT(L, { ap: -4 }, T1); x.status(L, '하급행운', 3); };
P.M02376 = x => { for (const u of x.A.filter(v => hasSkill(x, v, '흡혈공격'))) { x.addT([u], { ap: 1, dp: 1, hp: 1 }, T1); x.status([u], '뱀피릭', 2); } };
P.M01833 = x => { const is = d => d.aff === '네크로멘서', f = x.A.filter(u => is(x.d(u))).length; if (!f || x.empty(x.me) < 1) return; const n = f + handU(x, x.me).filter(c => is(cd(x, c))).length, i = x.me.grave.findLastIndex(c => cd(x, c).t === 'U'); if (i < 0) return; const [c] = x.me.grave.splice(i, 1), u = x.putAt(x.me, next(x), c); if (u) x.addT([u], { ap: n, hp: n }, T1); };
P.M02203 = x => { const a = x.A.find(u => x.eq(u, '장비')); if (!a || !room(x.foe)) return; if (!a.item) x.equip(a, x.idOf('슬리그의술', 'I')); const L = [...x.B]; x.moveTo(a, x.foe, 9, true); const n = a.slot + 1; x.addT(L, { ap: -n, hp: -n }, T1); };
P.M03596 = x => { const m = x.me.field[next(x)]; if (m?.kind === 'M') { let n = m.lv; for (const u of x.A) { if (n <= 0) break; if (u.item) continue; x.equip(u, 'I01616'); n--; } }
  const h = x.hands(x.me).filter(c => c.id === 'I01616').length, n = h + x.A.filter(u => u.item?.id === 'I01616').length; if (n > 0) for (const u of x.B.slice(0, h >= 1 || x.me.grave.filter(c => c.id === 'I01616').length >= 2 ? 3 : 2)) x.dmg([u], n, DH); };
P.M00707 = x => { for (const u of x.A) if (u.item) { x.itemUp(u, { ap: 1, dp: 1, hp: 1 }, true); x.resetTurn(u); } };
P.M03506 = x => { const u = x.B.find(v => x.len(v) === 4); if (u && x.empty(x.me) > 0) x.clone(u, x.me, end(x.me)); R2.M03506(x); };
P.M00553 = x => { const c = handU(x, x.me).find(c => (cd(x, c).eq || []).includes('야수')); if (!c) return; const k = Math.floor(hlv(x, c) / 2); x.takeHand(x.me, c); x.me.grave.push(c); for (const u of x.A.filter(u => !u.item).slice(0, k)) x.equip(u, 'I00028'); };
P.M01736 = x => { const n = x.srcLv(), u = x.empty(x.me) > 0 ? x.B.find(v => x.own(v) === n) : null; if (u) { const c = x.clone(u, x.me, next(x)); if (c) c.acted = false; return; } O2.M01736(x); };
P.M01824 = x => { const n = x.me.back.filter(l => l.id === 'L00028').length, a = x.A.find(u => u.lv === n && !u.item); if (a) x.equip(a, 'I00104'); const i = x.me.back.findIndex(l => l.id === 'L00028'); if (i >= 0) { const l = x.me.back[i]; x.dropLands(x.me, c => c === l, 1); } };
// ---- 12-31 아홉째 묶음 ----
const stripSt = u => { u.st = []; };
const ncs = (x, h) => { const n = hlv(x, h), k = h.costOv || cd(x, h).cost || { a: {}, t: n }; h.costOv = { a: {}, t: k.t ?? n }; h.lvOv = n; h.lvPerm = true; return h; };
P.M00862 = x => { const m = x.magics(x.foe)[0], d = x.S.cards.M00862; if (m) x.addHand(x.me, { id: m.card.id, k: x.S.uid++, made: true, nameOv: d.n, lvOv: d.lv, lvPerm: true, costOv: d.cost, tmOv: d.tm }); };   // 이름·레벨·비용은 다크얼터 그대로, 효과만 복사
P.M03732 = x => { if (!mostOf([...handU(x, x.me).map(c => cd(x, c)), ...x.A.map(u => x.d(u))], d => d.aff === '라티노반')) return; for (const u of x.B) { const had = !!u.item; if (had) x.breakItem(u); x.equip(u, 'I00193', had ? { plus: { hp: -4 }, noStat: true } : {}); } };   // 아이템이 있던 유닛은 AP·DP 없이 HP-4만
P.M03088 = x => { const V = x.A.filter(u => u.item); x.addOwn(V, '적성자'); for (const u of V) { for (const s of u.xsk || []) if (s.name === '적성자') s.add = true; if ((x.S.effects[u.item.id] || []).some(r => ['on_attack', 'on_kill'].includes(r[0]))) u.item.noSkill = true; } x.status(x.A.filter(u => !u.item && x.d(u).aff === '크룩스교국').slice(0, 1), '탈렌티움각성', 2); };
P.M02311 = x => { for (const u of [...x.A]) x.morph([u], u.lv <= 2 ? '수정유니콘' : '다이아유니콘'); };   // 칸 순서대로
P.M02793 = x => { for (let i = 0; i < 5; i++) for (const L of [x.me, x.foe]) { const u = L.field[i]; if (u?.kind !== 'U' || !u.st?.length) continue; x.hp([u], u.st.length); stripSt(u); } };
P.M02057 = x => { const u = x.A.find(v => (x.d(v).eq || []).includes('장비')); if (!u || !x.handEmpty(x.foe)) return; const sa = x.st(u, 'ap'), sh = x.st(u, 'hp'), it = u.item ? x.takeOff(u) : null, c = x.handTo(u, x.foe); if (!c) return; ncs(x, c); const n = sa;   // 필드에서의 수치(상태·아이템 포함) 그대로   // 아이템을 낀 채로 핸드에 감
  if (n > 0) for (const h of handU(x, x.foe)) { if (!handSym(x, h) && (h === c ? sh : handStat(x, h)[2]) <= n) { const i = x.foe.hand.indexOf(h); if (i >= 0) { x.foe.hand[i] = null; x.foe.grave.push(h); if (h === c && it) x.foe.grave.push(it); } } else (h.hm = h.hm || []).push({ s: 'hp', d: -n, perm: true }); } };
P.M03303 = x => { if (x.empty(x.me) > 0) CJ.M03303(x); };   // 빈칸이 없으면 소각장 카드도 그대로
P.M03469 = x => { if (!x.pureSoul('숲') || !x.B.length) return; const k = x.hands(x.me).length + x.hands(x.foe).length - x.hands(x.me).concat(x.hands(x.foe)).filter(c => !['L', 'U', 'I'].includes(cd(x, c).t)).length + 1, B = x.B, hit = (u, n) => { n += (x.d(u).eq || []).includes('야수') ? 2 : 0; x.add([u], { ap: -n, hp: -n }); };
  hit(B[0], Math.max(3, k)); if (B.length > 1) hit(B.at(-1), k); };   // 마지막 유닛은 최소 3이 없음
// ---- 12-31 열째 묶음(번호가 작은 마법: 실제로 실행된 원작 함수를 찾아 읽고 맞춤) ----
P.M00022 = x => { const a = x.A[0]; if (!a) return; const s = skOf(a); for (const u of x.B) putSk(u, s); };   // 공격·방어 기술 둘 다(일반이면 일반으로)
P.M00059 = x => { const a = x.A.find(u => x.eq(u, '야수')); if (!a) return; const kv = Object.fromEntries(KS.map(k => [k, x.raw(a, k)])), s = skOf(a), L = x.A.filter(u => u !== a); x.kill([a]); const n = L[0]; if (!n) return; x.add([n], kv); putSk(n, s); };
P.M00063 = x => { for (const u of x.A) { const P1 = x.me, i = u.slot, c = u.card; P1.field[i] = null; P1.grave.push(c); if (u.item) P1.grave.push(u.item); x.putAt(P1, i, 'U00005'); } };
P.M00153 = x => { for (const u of x.B) { const n = Math.min(5, maxN(u)); if (n) x.coinTurn([u], o => (o ? { ...o, op: '-' } : { op: '-', per: 1, n })); } };
P.M00218 = x => { if (!x.empty(x.me)) return; const a = x.A.find(u => u.item); if (!a) return; x.make('리빙소드', 'last', 2); x.status([a], '행동불능', 1); };
P.M00266 = x => { const a = x.A.find(u => u.lv <= 3); if (!a) return; for (let k = Math.min(2, x.empty(x.me)); k > 0; k--) x.clone(a, x.me, 9); x.kill([a]); };   // 지금 능력치와 아이템까지 복사
P.M00334 = x => { const e = x.B.find(u => u.item); if (!e) return; const n = x.ilv(e); x.breakItem(e); x.me.nextSoul.t += n; x.me.nextSoul.a.금속 = (x.me.nextSoul.a.금속 || 0) + n; };   // 다음 턴 소울
P.M00343 = x => { let k = x.me.grave.filter(c => cd(x, c).t === 'U').length; for (const u of x.A) { if (k <= 0) break; if (u.item || raceOf(x, u) !== '스켈톤') continue; x.equip(u, 'I00063'); const G = x.me.grave, i = G.findLastIndex(c => cd(x, c).t === 'U'); if (i >= 0) G.splice(i, 1); k--; } };
P.M00461 = x => { const put = c => c && x.me.grave.push({ ...c, k: x.S.uid++, made: true }); for (const c of handU(x, x.foe)) put(c); for (const u of x.B) { put(u.card); put(u.item); } };
P.M00503 = x => { const a = x.A[0]; if (!a) return; const n = Math.min(5, maxN(a)); for (const u of x.A.slice(1)) x.coinTurn([u], o => (!o ? undefined : n ? { ...o, n } : null)); };
P.M00526 = x => { const S = u => new Set(x.d(u).eq || []), L = x.A.filter(u => x.d(u).at === '숲'), K = L.map(u => L.filter(v => [...S(v)].some(k => S(u).has(k))).length); L.forEach((u, i) => x.addT([u], { ap: K[i], hp: K[i] }, T1)); x.grant(L, '일반공격'); };
P.M00535 = x => { if (!x.empty(x.me)) return; const n = Math.min(x.empty(x.me) + x.empty(x.foe), x.foe.grave.filter(c => cd(x, c).t === 'U').length); if (n <= 0) return; const c = handU(x, x.me).find(c => hlv(x, c) <= n); if (c) { x.takeHand(x.me, c); x.putAt(x.me, 9, c); }
  const G = x.foe.grave; for (let k = 0; k < n; k++) { const i = G.findLastIndex(c => cd(x, c).t === 'U'); if (i < 0) break; G.splice(i, 1); } };
P.M01240 = x => x.add(x.B, { hp: u => -Math.abs(x.st(u, 'dp') - (u.lv - Object.values(x.colors(u)).reduce((a, b) => a + b, 0))) });
P.M01525 = x => { for (const u of x.A) { const n = ['dp', 'hp'].reduce((s, k) => s + (eff(u, k)?.op === '-' ? eff(u, k).n : 0), 0); if (n) x.coinTurn([u], (o, k) => (!o ? undefined : k === 'ap' ? { ...o, n: Math.min(5, o.n + n) } : o.op === '-' ? null : undefined)); } };   // 속성을 가리지 않음
P.M00305 = x => { const F = x.foe.field, at = x.B.map(u => u.slot), L = [...x.B].reverse(); at.forEach((i, k) => { F[i] = L[k]; L[k].slot = i; }); };   // 유닛끼리만 자리를 바꾸고 마법은 그대로
P.M00194 = x => { const st = new Map(); for (const u of x.A) { const i = u.slot; st.set(u.card.k, u.st); x.vanish([u]); const g = x.me.grave.findIndex(c => cd(x, c).t === 'U'); if (g < 0) continue; const [c] = x.me.grave.splice(g, 1), old = st.get(c.k); x.me.field[i] = null; const n = x.summonIn(x.me, c, i); if (n && old?.length) n.st = old; } };   // 방금 간 유닛이 되돌아오면 상태는 남음
P.M00302 = x => { const a = x.A[0]; if (!a?.item) return; const n = x.ilv(a), e = x.B.find(u => u.lv <= n); if (e) x.add([e], { hp: -x.st(a, 'ap') }); };   // 레벨이 맞는 첫 유닛
P.M00474 = x => { const a = x.A.find(u => !u.item), G = x.foe.grave, i = G.findLastIndex(c => cd(x, c).t === 'I'); if (!a || i < 0) return; const [c] = G.splice(i, 1); x.equip(a, c.id); };   // 아이템이 없는 첫 유닛
P.M00112 = x => { if (!x.empty(x.me)) return; const at = next(x), m = x.me.field.filter(c => c?.kind === 'M' && c.lv >= 0)[1]; if (!m || ['M00112', 'M00116'].includes(m.card.id) || (cd(x, m.card).dp ?? 0) >= 50) return; x.putAt(x.me, at, { ...m.card, k: x.S.uid++, made: true }); };   // 내 필드 둘째 마법(자신도 셈)
P.M00182 = x => { const [a, ...L] = x.A; if (!a) return; const n = Math.min(5, maxN(a)), s = skOf(a); for (const u of L.slice(0, 2)) { x.coinTurn([u], o => (!o ? undefined : n ? { ...o, n } : null)); putSk(u, s); } };
P.M00583 = x => { let n = 0; for (const u of x.A) { n += maxN(u); x.coinTurn([u], o => (o ? null : undefined)); } for (; n > 0; n--) { const G = x.foe.grave, i = G.findLastIndex(c => cd(x, c).t === 'U'); if (i < 0) break; x.me.grave.push(...G.splice(i, 1)); } };
P.M01154 = x => { let e = null, m = 0; for (const u of x.B) { const n = x.colored(u); if (n > m || !e) { m = n; e = u; } } if (!e) return; const f = x.B[0].slot; if (e !== x.B[0]) { const F = x.foe.field, i = e.slot; for (let j = i; j > f; j--) { F[j] = F[j - 1]; if (F[j]) F[j].slot = j; } F[f] = e; e.slot = f; } x.add([e], { dp: -2, hp: -2 }); };   // 첫 유닛 자리로 감(앞의 마법보다 앞이 아님)
P.M01795 = x => { if (x.B.length < 3) return; const c = ALLAT.map(a => x.B.filter(u => x.d(u).at === a).length); if (c.every(n => n === c[0])) return; let p = 0, q = 0, m = 0; c.forEach((n, i) => { if (n > m) { m = n; p = i; } else if (m > 0 && n === m) q = i; }); const keep = [ALLAT[p], ALLAT[q]]; for (const u of x.B) if (!keep.includes(x.d(u).at)) x.kill([u]); };   // 동점이 없으면 암흑도 남음(원작)
P.M01994 = P.M00153;
P.M02002 = x => { const s = x.me.soul, n = s.a.불 || 0, m = x.magics(x.foe).find(q => q.lv <= n); if (!m || n <= 0) return; const lv = m.lv, F = x.foe.field; F[m.slot] = null; x.foe.grave.push(m.card); s.t = Math.max(0, s.t - lv); if (s.t > 0 && x.empty(x.me)) x.putAt(x.me, next(x), x.idOf(s.t % 2 ? '파이어애로우' : '파이어볼', 'M')); };   // 무소울이 모자라도 전체에서 줄어듦
P.M01868 = x => { const a = x.A[0], it = a?.item?.id, st = (a?.st || []).map(s => ({ ...s })), had = new Set(x.A); CA.M01868(x); for (const u of x.S.players[x.me.i].field) if (u?.kind === 'U' && !had.has(u)) { if (it) x.equip(u, it, { noStat: true }); u.st = st.map(s => ({ ...s })); } };   // 상태까지 복사
P.M02042 = x => { const one = u => (x.d(u).eq || []).join(); x.A.forEach((a, i) => { const ab = { 무기봉쇄: '장비', 주문봉쇄: '마법', 야수조련: '야수' }[String(x.skill(a)).split('/')[0]], e = x.B[i]; if (ab && e && one(e) === ab) x.kill([e]); }); };   // 능력이 하나뿐인 유닛만
P.M01945 = x => { if (x.empty(x.me) && x.me.grave.some(c => { const d = cd(x, c); return d.t === 'U' && d.at === '불' && (d.eq || []).join() === '장비'; })) CA.M01945(x); };
P.M02479 = x => { const lv = x.srcLv(), e = x.B.find(u => u.lv === lv); if (e && x.empty(x.me)) { x.clone(e, x.me, next(x)); return; } CB.M02479(x); };   // 지금 상태까지 복사
P.M02123 = x => { const a = x.A.find(u => x.d(u).at === '대지'); if (!a || !x.empty(x.foe)) return; const n = x.B.length + 1; x.add(x.B.slice(0, a.lv + 1), { ap: -n, dp: -n }); const F = x.foe.field; x.me.field[a.slot] = null; const i = F.findLastIndex(Boolean) + 1, at = i < F.length ? i : F.findIndex(v => !v); F[at] = a; a.slot = at; a.owner = x.foe.i; };   // 세는 것은 유닛만, 낮춘 다음에 옮김
P.M03590 = x => { const L = x.A.filter(u => raceOf(x, u) === '일루젼').slice(0, Math.min(2, x.empty(x.me))), at = next(x); L.forEach((s, i) => { const u = x.clone(s, x.me, at + i); if (u) { x.grant([u], '자폭공격'); if (u.gsk) { u.gsk.left = Infinity; u.gsk.add = true; } } }); };   // 지금 상태까지 복사
P.M03470 = x => { const u = x.A.at(-1); if (!u || !u.item) return CW.M03470(x); if (!x.pureSoul('금속')) return; x.itemUp(u, { ap: 2, hp: 2 }, true); const n = Math.min(3, x.up(u) + 1); x.add(x.B, { ap: -n, hp: -n }); };   // 낀 아이템의 수치가 커짐
P.M03484 = x => { if (x.empty(x.me)) return CB.M03484(x); const G = x.me.grave, i = G.findLastIndex(c => cd(x, c).n === '부유방패'); if (i >= 0) G.splice(i, 1); };   // 빈칸이 없으면 소각만 하고 끝
P.M03242 = x => { const D = x.A.filter(u => x.d(u).aff === '다크로어'), id = x.idOf('탈렌티움', 'I'); if (!D.length) return; if (!D[0].item) { x.equip(D[0], id); return; } const u = D.find(u => !u.item); if (u) x.equip(u, id); const c = handU(x, x.me).find(c => cd(x, c).aff === '다크로어' && !c.gear); if (c) c.gear = id; };
P.M03452 = x => { if (!x.pureSoul('불')) return; const F = x.foe.field.filter(Boolean), L = [2, 1, 0].map(i => F[i]).filter(u => u?.kind === 'U'); for (const u of L) x.add([u], { hp: -4 }); if (L.length === 3 && x.me.life > 5) x.me.life -= 1; };   // 앞에서 세 칸(마법이 있는 칸은 건너뜀)
P.M00177 = x => { const T = x.B.slice(0, 2); for (const u of T) { x.set([u], { ap: 0 }); x.add([u], { hp: -2 }); } };   // 처음 본 두 유닛에게 차례로(앞 유닛이 죽어도 당겨 세지 않음)
P.M00226 = x => { const n = Math.min(x.foe.deck.length - x.me.deck.length, x.B.length), id = x.idOf('호크파이터', 'U'); for (let i = 0; i < n; i++) if (!x.summonAt(id, 'last')) break; };   // 덱 차이와 적 유닛 수 중 적은 쪽
P.M00758 = x => { const k = x.me.field.filter(u => !u).length; let n = 0; for (const u of x.B.slice(0, k)) n += x.nlen(x.d(u)); if (n) x.pool(x.B, n, 'DP→HP'); };
export default P;
