// 12-31: 아이템·상태·필드 마법까지 있는 장면으로 원작과 대조해 고친 마법·인첸트(가장 나중에 등록)
import { isRare } from './custom_gr2.js';
import { ep34 } from './custom_s3.js';
const P = {};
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
P.M02880 = x => { const a = x.A.find(u => u.item); if (!a || x.A.length < 2) return; const b = x.A.find(u => u !== a && !u.item), n = ep34(x) ? 3 : 1, it = a.item; x.takeOff(a); x.equip(b || a, it.id, { plus: { ...it.plus, ap: (it.plus?.ap || 0) + (b ? n : 0), hp: (it.plus?.hp || 0) + (b ? n : 0) } }); };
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
P.M01774 = x => { for (const e of x.B) { const ap = x.st(e, 'ap'); if (!e.item || !x.live(e) || ['▲', '★'].includes(x.symOf(e, 'ap')) || ap <= 0) continue; x.add([e], { ap: 1 - ap }); if (ap > 1) for (const u of x.B) if (u !== e) x.dmg([u], ap - 1); } };   // 아이템 장착 유닛마다 차례로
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
P.M01465 = x => { const k = L => L.reduce((n, u) => n + (u.kills || 0), 0), a = k(x.A), b = k(x.B); if (a === b) return; const s = a > b ? 1 : -1; if (a) x.add(x.A, { ap: s * a, hp: s * a }); if (b) x.add(x.B, { ap: -s * b, hp: -s * b }); };   // 각자 자기 쪽 킬 수만큼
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
P.M00689 = x => { if (x.B.length < 2) return; const hi = x.B.reduce((m, u) => (x.len(u) > x.len(m) ? u : m)), lo = x.B.reduce((m, u) => (x.len(u) < x.len(m) ? u : m)); if (x.len(hi) > x.len(lo)) x.cloneOn(hi, lo, true); };
P.M01183 = x => { const n = x.hands(x.foe).length; for (const u of x.B) if (x.len(u) !== n) { const ap = x.st(u, 'ap'), dp = x.st(u, 'dp'), o = {}; if (ap > 0) o.ap = -ap; if (dp > 0) o.dp = -dp; if (ap > 0 || dp > 0) x.set([u], o); } };
P.M01686 = x => { const [a, b] = x.A.filter(u => raceOf(x, u) === '크리처'); if (!a || !b || a.lv === b.lv) return; const [lo, hi] = a.lv < b.lv ? [a, b] : [b, a], lv = lo.lv, up = x.up(lo), c = x.colors(lo); const n = x.cloneOn(lo, hi); if (!n) return; n.lv = lv; n.soulOv = { a: c, t: lv }; n.upd = up - (x.d(n).up || 0); n.card.lvOv = lv; n.card.lvPerm = true; n.card.costOv = { a: { ...c }, t: lv }; };
P.M01790 = x => { const a = x.A[0], e = x.B.find(u => u.item); if (!a || a.item || !e || !freeHand(x, x.me) || a.lv < x.ilv(e)) return; const it = x.takeOff(e); x.foe.grave.push(it); a.card.gear = it.id; x.handTo(a, x.me); };
P.M01837 = x => { const a = handU(x, x.me)[0], b = handU(x, x.foe)[0], n = a ? x.handUp(a) : 0, m = b ? x.handUp(b) : 0; for (const c of handU(x, x.foe)) { const [, , hp] = handStat(x, c); if (hp > n && !handSym(x, c)) { if (n) (c.hm ??= []).push({ s: 'hp', d: -n, perm: true }); } else { x.takeHand(x.foe, c); x.foe.grave.push(c); } } if (m) for (const c of handU(x, x.me)) (c.hm ??= []).push({ s: 'ap', d: -m, perm: true }); };
P.M02662 = x => { const all = x.A.length && x.A.every(u => (u.affOv || x.d(u).aff) === '위나라'); for (const u of x.B) if ((u.st || []).length) { u.st = []; const k = u.kills || 0; if (k > 0) x.status([u], k % 2 ? '업화' : '하급중독', 1); else if (all) x.status([u], '하급중독', 1); } };
P.M02848 = x => { const G = x.me.grave, n0 = G.length; x.me.grave = G.filter(c => cd(x, c).n !== '스켈톤스크림'); const n = n0 - x.me.grave.length; for (const u of x.A) if (u.lv < n && !u.item) x.equip(u, x.idOf('스컬스크롤', 'I')); const t = x.B.find(u => u.lv > n && !u.item); if (t) x.equip(t, x.idOf('본소드', 'I')); };
export default P;
