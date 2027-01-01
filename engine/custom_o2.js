import { stN } from './stn.js';
// 12-25 원작 클라이언트와 자동 대조해서 다르게 나온 카드를 원작대로 고친 것(마법). 도우미 x만 사용
import { EP12, hasRevenge } from './custom_i.js';
import { mostOf } from './most.js';
import { DEFSK } from './data/def-skills.js';
import { ITEM_SKILL } from './data/item-skills.js';
import { summoning } from './custom_w.js';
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
P.M01010 = x => { const col = u => ((u.soulOv || u.card.costOv || x.d(u).cost)?.a || {}).불 || 0, T = x.B.slice(0, 2), n = sum(x.A, col) - sum(T, u => x.colored(u) ? x.own(u) : 0); if (n > 0) x.add(T, { hp: -n }); };
P.M01019 = x => { const a = x.A[0], e = x.B[0]; if (a && e) x.add([e], { hp: -(Math.trunc(x.raw(a, 'hp') / 2) + Math.trunc(x.raw(a, 'ap') / 2)) }); };
P.M01020 = x => { for (const u of x.A.filter(u => x.d(u).at === '금속').slice(0, 3)) x.set([u], { ap: Math.max(x.raw(u, 'ap'), x.raw(u, 'hp')) }); };
P.M01069 = x => x.set(x.A.map(a => [a, x.facing(a)]).filter(([a, e]) => e && a.lv >= e.lv).map(p => p[1]), { ap: 1, dp: 0, hp: 1 });
P.M01090 = x => { const L = x.A.filter(u => u.lv === 1 || u.lv === 2), n = Math.min(cnt(x.me), x.me.back.length); L.slice(0, n).forEach((u, i) => { const k = x.len(x.me.back[i]) || x.nlen(x.card(x.me.back[i])); x.set([u], { ap: k, hp: k }); }); };
P.M01107 = x => { const n = x.handEmpty(x.foe); x.add(x.B.slice(0, 2), { ap: -n, dp: -n }); };
P.M01151 = x => { const a = x.A[0]; if (!a) return; if (!has(x, a, '야수')) { x.set([a], { ap: 0 }); return; } const n = x.raw(a, 'ap'); x.add(x.B, { hp: u => -(u === x.B[0] ? Math.max(0, n - x.raw(u, 'dp') + 1) : 1) }); x.set([a], { ap: 0 }); };
P.M01156 = x => x.set(x.B.filter(u => u.lv % (u.slot + 1) === 0), { ap: 0, hp: 1 });
P.M01385 = x => { const k = x.B.length >= 2 && ['장비', '마법', '야수'].some(e => x.B.every(u => x.kind(u) === x.kind(x.B[0]) && has(x, u, e))); const n = room(x, x.foe); if (k) x.set(x.B, { ap: n, hp: n }); };
P.M01424 = x => { const h = x.me.hand.find(c => c && x.card(c).t === 'U' && (x.card(c).eq || []).includes('야수')); if (!h) return; const n = x.handNeutral(h); x.add(x.A.filter(u => has(x, u, '장비')), { ap: n, dp: n }); x.discard(x.me, c => c === x.card(h)); };
P.M01430 = x => { const e = x.B[0], n = cnt(x.foe), m = x.B.length; if (!e) return; x.toBack([e]); if (m > 1) x.add(x.foe.field.filter(u => u?.kind === 'U').slice(0, m - 1), { ap: -(n - 1) }); };
P.M01477 = x => { const e = x.B[0]; if (e) x.add(x.A, { ap: e.lv, hp: x.d(e).at === '없음' ? 0 : x.own(e) }); };
P.M01481 = x => { const all = [...x.A, ...x.B], n = new Map(all.map(u => [u, all.filter(v => x.kind(v) === x.kind(u)).length])); x.add(all, { ap: u => n.get(u), hp: u => n.get(u) - all.length }); };
P.M01734 = x => { for (const u of x.B.slice(0, 2)) x.add([u], { ap: -Math.max(0, x.raw(u, 'ap') - u.lv), hp: -Math.max(0, x.raw(u, 'hp') - u.lv) }); };
P.M01799 = x => { const a = top(x.A, u => u.lv); if (!a) return; const n = Math.trunc(x.raw(a, 'hp') / 2), s = sword(x.symOf(a, 'hp')); x.add([a], { hp: -n }); if (!s) x.add(x.B, { ap: -n }); };

// ---------- 2. 카드를 넣는 자리 ----------
const next = x => (x.mslot ?? -1) + 1;
const many = (x, name, n, t, at) => { const id = x.idOf(name, t); for (let i = 0; i < n; i++) x.putAt(x.me, at ?? next(x), id); };
const isU = (x, h) => x.hd(h).t === 'U';
P.M01815 = x => { for (const h of [...x.hands(x.me)].filter(h => isU(x, h) && x.hd(h).lv <= 3)) { if (!room(x, x.me)) break; const u = x.putAt(x.me, next(x), x.takeHand(x.me, h)); if (u) { x.grant([u], '자폭공격'); if (u.gsk) u.gsk.both = true; } } };
P.M00361 = x => { const n = x.me.soul.a?.['빛'] || 0; if (n > 0) for (const h of [...x.hands(x.me)]) if (isU(x, h) && x.hd(h).lv === n && room(x, x.me)) x.putAt(x.me, next(x), x.takeHand(x.me, h)); };
P.M01495 = x => { const n = sum(x.A, u => x.raw(u, 'dp')); if (n <= 0 || !room(x, x.me)) return; const h = x.hands(x.me).find(h => isU(x, h) && x.hd(h).lv <= n); if (h) x.putAt(x.me, next(x), x.takeHand(x.me, h)); };
P.M00136 = x => many(x, '퓨리울프', Math.min(room(x, x.me), x.B.filter(u => has(x, u, '야수')).length), 'U');
P.M02574 = x => many(x, '드래곤브레스', Math.min(room(x, x.me), x.hands(x.me).filter(h => isU(x, h) && x.hd(h).race === '드래곤').length), 'M');
P.M01034 = x => { const n = x.B.length; if (!n || !room(x, x.me)) return; const at = x.me.field.filter(Boolean).length; if (n < 3) many(x, '해적단원', n, 'U', at); else many(x, '해적선장', 1, 'U', at); };
P.M00646 = x => many(x, '낙석', room(x, x.me), 'M');
P.M00491 = x => { const t = x.B.find(u => u.lv >= 5); if (!t || room(x, x.foe) < 2) return; const i = t.slot; x.kill([t]); x.putAt(x.foe, x.foe.field.filter(Boolean).length, x.idOf('데스풋', 'U')); x.putAt(x.foe, i, x.idOf('데스핸드', 'U')); };

// ---------- 3. 레벨·유지비·소울 ----------
export const AFTER = {};
const mu = (x, n) => { const a = x.me.soul; a.t = Math.max(0, a.t - n); };                 // 남은 소울을 쓰는 마법은 쓴 만큼 사라짐
const use = (x, P, at) => { const n = at ? P.soul.a[at] || 0 : Math.max(0, P.soul.t); if (at && n > 0) P.soul.a[at] -= n; P.soul.t = Math.max(0, P.soul.t - n); return Math.max(0, n); };
const turnGain = (x, P, n, at) => { if (n <= 0) return; P.nextSoul.t += n; if (at) P.nextSoul.a[at] = (P.nextSoul.a[at] || 0) + n; };
P.M00295 = x => { x.B.map(u => [u, u.slot + 1]).forEach(([u, n]) => x.paint(u, n)); };
P.M00415 = x => { const n = x.turn % 10; if (n > 0) for (const u of [...x.A, ...x.B]) x.paint(u, n); };
P.M00459 = x => { const n = Math.min(10, x.me.soul.a.빛 || 0); if (n <= 0) return; x.me.soul.a.빛 -= n; x.me.soul.t = Math.max(0, x.me.soul.t - n);
  for (const [L, k] of [[x.A, -n], [x.B, n]]) for (const u of L) { const up = x.up(u), d = k < 0 ? -Math.min(up, n, u.lv - 1) : Math.min(k, 10 - u.lv); if (d) { u.updBack ??= u.upd || 0; u.lvBack ??= u.lv; u.upd = (u.upd || 0) + d; u.lv += d; } } };
P.M00618 = x => { const L = x.B.filter(u => !(x.d(u).eq || []).includes('만능')); for (const u of L) { const n = Math.min(2, 10 - u.lv); if (n > 0) { u.lvBack ??= u.lv; u.lv += n; } } x.add(L, { ap: -2, dp: -1 }); };   // 만능 유닛은 안 걸림(원작)
P.M01380 = x => { for (const u of x.B) if (u.lv >= 5) { u.lvBack ??= u.lv; u.lv = Math.min(10, u.lv + 2); } else if (u.lv === 4) x.paint(u, 2); else if (u.lv > 1) x.paint(u, 1); };
// 남은 소울을 쓰는 마법
P.M00016 = x => { const n = use(x, x.me); if (n) x.add(x.A, { hp: n }); };
P.M00035 = x => { const n = use(x, x.me); if (n) x.set(x.A, { dp: n }); };
P.M00039 = x => { const n = use(x, x.me, '불'); if (n) x.add(x.A.filter(u => has(x, u, '장비')), { ap: n }); };
P.M00152 = x => { const n = use(x, x.me, '물'); if (n) x.add(x.B, { dp: -n }); };
P.M00179 = x => { const n = use(x, x.me); if (n) x.add(x.B.slice(0, 1), { hp: -n }); };
P.M00284 = x => { const n = Math.min(10, 2 * x.graveN(x.me, d => d.t === 'I')); turnGain(x, x.me, n, '숲'); };
P.M00346 = x => { const n = use(x, x.foe); if (n) x.add(x.B.slice(0, 1), { ap: -n, dp: -n, hp: -n }); };
P.M00393 = x => { const n = use(x, x.foe); if (n) x.add(x.A.slice(0, 2), { ap: n }); };
P.M00480 = x => { const n = use(x, x.foe); turnGain(x, x.me, n, '빛'); };
P.M00384 = x => { const n = Math.max(0, x.me.soul.t) + Math.max(0, x.foe.soul.t); for (const Q of [x.me, x.foe]) Q.soul = { a: { 빛: n }, t: n }; };
P.M00180 = x => { for (const at of ['암흑', '불', '물', '숲', '금속', '대지', '빛']) x.me.nextSoul.a[at] = (x.me.nextSoul.a[at] || 0) + 2; x.me.nextSoul.t += 1; };
P.M00315 = x => turnGain(x, x.me, x.turn, '대지');

// ---------- 4. 낱장 ----------
const cd = (x, c) => x.hd(c);
const topU = (x, Q, f = () => true) => { for (let i = Q.grave.length - 1; i >= 0; i--) { const c = Q.grave[i], d = cd(x, c); if (d.t === 'U' && c !== x.src && f(d, c)) return Q.grave.splice(i, 1)[0]; } return null; };
const botU = (x, Q, f = () => true) => { for (let i = 0; i < Q.grave.length; i++) { const c = Q.grave[i], d = cd(x, c); if (d.t === 'U' && c !== x.src && f(d, c)) return Q.grave.splice(i, 1)[0]; } return null; };
const end = Q => Q.field.filter(Boolean).length;
const GEM = (G => ({ has: s => G.has(String(s).toUpperCase()) }))(new Set('오천만SP,삼천만SP,천만SP,오백만SP,삼백만SP,백만SP,오십만SP,삼십만SP,십만SP,오만SP,삼만SP,일만SP,오천SP,삼천SP,일천SP,탄자나이트,다이아몬드,루비,에메랄드,사파이어,토파즈'.split(',').flatMap(n => [n, n.replace('SP', 'sp')])));
// 기호와 상관없이 영구히 오르내림
const permM = (x, u, v) => { for (const k in v) u.mods.push({ s: k, d: v[k], until: 'perm', force: true, src: x.src.id }); };
// 핸드 카드 레벨 1 감소: 유소울부터(1까지)
const lessH = (x, h) => { const n = lvH(x, h); if (n < 2) return; const k = h.costOv || cd(x, h).cost || { a: {}, t: n }, a = { ...k.a }, q = ALLAT.find(c => a[c] > 0), un = isU(x, h), up = un ? x.handUp(h) : 0, ncs = n - up - sum(Object.values(a), v => v); if (q) a[q]--; setH(h, { a, t: n - 1 }, n - 1); if (un) x.setHandUp(h, q || ncs > 0 ? up : up - 1); };   // 유소울 → NCS → 무소울 차례
const gone = h => { h.gone = true; return h; };   // 소각장에 안 가고 사라짐
// 거는 턴에는 발동하지 않는 상태(다음 소울코스트부터 t번)
const stLater = (x, u, name, t) => { u.st = (u.st || []).filter(s => s.name.replace(/^(하급|중급|상급)/, '') !== name.replace(/^(하급|중급|상급)/, '')); if (u.st.length >= 3) u.st.shift(); u.st.push({ name, left: t, src: null, eid: null, n: 0, total: t }); };
// 장착: 원래 아이템은 소각장에 안 가고 사라짐
const gearUp = (x, u, id) => { const it = u.item; if (it) { x.breakItem(u); const G = x.S.players[u.owner].grave, i = G.lastIndexOf(it); if (i >= 0) G.splice(i, 1); } x.equip(u, id); };
const symOf = (u, k) => { const m = u.mods.findLast(q => q.s === 'sym:' + k); return m ? m.sym : u.sym?.[k] || ''; };
// 자기 속성 유소울 영구 증가(레벨도)
const addSoul = (x, u, n) => { n = Math.min(n, 10 - u.lv); if (n <= 0) return; const a = { ...x.colors(u) }, at = x.d(u).at; a[at] = (a[at] || 0) + n; u.lv += n; u.soulOv = { a, t: u.lv }; u.card.costOv = { a: { ...a }, t: u.lv }; u.card.lvOv = u.lv; u.card.lvPerm = true; };
// 핸드 최고 레벨 카드 1장을 교체(같으면 앞)
const topSwap = (x, id) => { const h = top(x.hands(x.me), c => (cd(x, c).t === 'L' ? 0 : lvH(x, c))); if (!h) return; x.me.hand[x.me.hand.indexOf(gone(h))] = newCard(x, id); x.me.grave.push(h); };
// 매직트랙커: 적 핸드·필드 마법 수(최소 2)가 레벨, 아군 맨 뒤에 행동불능으로 / 필드 첫 매직트랙커 레벨 / 적 마법 목록
const foeM = x => [...x.magics(x.foe).map(m => ({ m, card: m.card, lv: m.lv || 0 })), ...x.hands(x.foe).filter(h => cd(x, h).t === 'M').map(h => ({ card: h, lv: lvH(x, h) }))];
const track = x => { if (!room(x, x.me)) return; const n = Math.max(2, foeM(x).length), o = x.putAt(x.me, end(x.me), 'M03852', { stun: true }); if (o) { o.lv = n; o.card = x.cardAt('M03852', n); } };
const trk = x => x.magics(x.me).find(m => m.card.id === 'M03852')?.lv || 0;
// 핸드 슬롯 1이 비었으면 카드 생성 / 소각장 맨 위의 카드를 핸드 뒤쪽 빈칸으로
const slot1 = (x, id) => { if (!x.me.hand[0]) x.me.hand[0] = newCard(x, /^[A-Z]\d{5}$/.test(id) ? id : x.idOf(id)); };
const backHand = (x, f) => { const i = x.me.grave.findLastIndex(c => c !== x.src && f(c)), j = x.me.hand.findLastIndex(h => !h); if (i >= 0 && j >= 0) x.me.hand[j] = x.me.grave.splice(i, 1)[0]; };
// 원작 카드 번호(종류×100000+번호)와 필드·백필드 번호 합: 원작은 이 합으로 '랜덤'을 정함
export const cardNum = (x, c) => (/^[LUIME]\d{5}$/.test(c?.id) ? 'LUIME'.indexOf(c.id[0]) * 100000 + +c.id.slice(1) : 0);
export const fSum = (x, Q) => sum(Q.field.filter(c => c && c.kind !== 'X' && c !== x.S.castM), c => cardNum(x, c.card));
const lSum = (x, Q) => sum(Q.back, c => cardNum(x, c));
const rig = (x, i, n, f) => { const R = x.S.rng, was = R.next; R.next = () => (i + 0.5) / n; try { f(x); } finally { R.next = was; } };   // 고를 번호를 원작 식으로 정해 놓고 실행
const costF = (x, u, a, up) => { const t = sum(Object.values(a), v => v) + up; u.lv = t; u.soulOv = { a: { ...a }, t }; u.card.costOv = { a: { ...a }, t }; u.card.lvOv = t; u.card.lvPerm = true; delete u.lvBack; delete u.updBack; u.upd = (u.upd || 0) + up - x.up(u); return u; };
const idList = (t, s) => s.split(' ').map(n => t + n.padStart(5, '0'));
const takeOut = (Q, h) => { const i = Q.hand.indexOf(h); if (i >= 0) Q.hand[i] = null; return h; };
const setHc = (h, k, n) => { setH(h, k, n); return h; };
const newCard = (x, id) => ({ id, k: x.S.uid++, made: true });
const landTo = (x, Q, i, name) => { const old = Q.back[i]; Q.back[i] = newCard(x, x.idOf(name, 'L')); Q.grave.push(old); };
const toss = (x, Q, h) => { x.takeHand(Q, h); Q.grave.push(h); };
const handU = (x, Q) => x.hands(Q).filter(h => isU(x, h));
P.M00161 = x => { const m = x.me.back.map((L, i) => (cd(x, L).at === '금속' ? i : -1)).filter(i => i >= 0), n = Math.min(room(x, x.me), m.length); many(x, '농민', n, 'U'); for (const i of m.slice(0, n)) landTo(x, x.me, i, '메마른대지'); };
P.M00168 = x => { const L = x.magics(x.me).filter(m => m.slot !== x.mslot), n = sum(L, m => m.lv || 0), at = end(x.me); x.kill(L); many(x, '지니', n > 2 ? 2 : n > 0 ? 1 : 0, 'U', at); };
P.M00172 = x => { const n = x.me.back.length - 5; if (n <= 0) return; x.add(x.B.slice(0, n), { hp: -4 }); x.land(x.me); };
P.M00178 = x => { if (!room(x, x.me)) return; const c = topU(x, x.me); if (!c) return; const u = x.putAt(x.me, end(x.me), c); if (u && x.d(u).at === '빛') x.add([u], { ap: 2, hp: 2 }); };
P.M00194 = x => { for (const u of x.A) { const i = u.slot; x.vanish([u]); const c = botU(x, x.me); if (c) { x.me.field[i] = null; x.summonIn(x.me, c, i); } } };
P.M00210 = x => { const L = x.A.filter(u => has(x, u, '야수')).slice(0, 2), e = top(x.B, u => u.lv); if (L.length < 2 || !e) return; const n = sum(L, u => x.raw(u, 'ap')); for (const u of L) u.acted = true; x.add([e], { hp: -n }); };
P.M00225 = x => { const n = Math.max(0, x.foe.soul.t), k = x.B.length; if (!n || !k) return; const u = x.B[(n % k || k) - 1], d = x.raw(u, 'hp') - 1; x.set([u], { hp: 1 }); if (d > 0) x.add(x.B.filter(v => v !== u), { hp: -d }); };
P.M00230 = x => { for (let i = 0; i < 10; i++) { const c = topU(x, x.foe); if (!c) break; x.me.grave.push(c); } };
P.M00234 = x => { const u = x.A[0]; if (!u) return; const bug = x.A.every(v => x.d(v).race === '버그'), n = Math.trunc((x.raw(u, 'hp') + 1) / 2); x.vanish([u]);
  for (let i = 0; i < Math.min(n, 5); i++) { if (!room(x, x.me)) break; const v = x.putAt(x.me, next(x), x.idOf('자이언트스웜', 'U')); if (v && bug) x.status([v], '중급생명회복', 3); } };
P.M00252 = x => { const a = x.A[0]; if (!a || !room(x, x.me)) return; const n = a.lv, at = end(x.me); x.kill([a]); const e = x.B.find(u => u.lv === n); if (e) x.moveTo(e, x.me, at, true); };
P.M00285 = x => { const i = x.me.back.findIndex(L => cd(x, L).at === '숲'); if (i < 0 || !room(x, x.me)) return; const up = [...x.A.map(u => x.d(u)), ...x.hands(x.me).map(h => cd(x, h))].some(d => d.n === '포레스트웜'), v = x.putAt(x.me, next(x), x.idOf('주니어웜', 'U')); if (v) x.status([v], up ? '상급생명회복' : '중급생명회복', up ? 3 : 2); x.dropLands(x.me, L => cd(x, L).at === '숲', 1); };
P.M00300 = x => { const n = x.graveN(x.me, d => d.t === 'U'); for (let i = 0; i < n; i++) if (!topU(x, x.foe)) break; };
P.M00304 = x => { const n = x.me.lp; if (!n) return; x.add(x.B.slice(0, 2), { hp: -n }); x.me.lp = -1; };
P.M00336 = x => { x.me.lp--; x.foe.lp--; };
P.M00338 = x => { const I = x.hands(x.me).filter(h => cd(x, h).t === 'I'), n = Math.min(room(x, x.me), I.length); if (!n) return; many(x, '낙석', n, 'M'); for (const h of I) toss(x, x.me, h); };
P.M00376 = x => { const a = x.A[0], n = room(x, x.me); if (!a || !n) return; const k = x.raw(a, 'dp'); x.dmg(x.B.slice(0, n), k, ['dp', 'hp']); x.set([a], { dp: 0 }); };
P.M00385 = x => { const k = x.graveN(x.foe, d => d.t === 'U'); if (k >= 5) { const L = x.me.back.map((l, i) => (cd(x, l).lp === 1 ? i : -1)).filter(i => i >= 0); if (L.length > 1) landTo(x, x.me, L[1], '고대의정글'); if (L.length) x.me.grave.push(x.me.back.splice(L[0], 1)[0]); } for (let i = 0; i < Math.min(5, k); i++) topU(x, x.foe); };
P.M00388 = x => { const I = Q => x.hands(Q).find(h => cd(x, h).t === 'I'), a = I(x.me), b = I(x.foe); if (a) toss(x, x.me, a); if (!b) return; const u = x.A.find(v => !v.item); toss(x, x.foe, b); if (u) x.equip(u, b.id); if (u?.item) x.ungrave(b); };
P.M00399 = x => { const k = Math.min(Math.trunc(Math.min(12, x.A.length * 3) / 3), Math.trunc(x.me.grave.length / 3)); if (k <= 0) return; x.me.grave.splice(-3 * k); const at = x.A.slice(0, k); at.forEach(u => { const i = u.slot; x.morph([u], '네크로멘서'); x.status([x.me.field[i]], '상급강화', 2); }); };
P.M00402 = x => { const n = Math.min(handU(x, x.me).length, handU(x, x.foe).length); for (const Q of [x.me, x.foe]) for (const h of handU(x, Q).slice(0, n)) toss(x, Q, h); };
P.M00405 = x => { const u = x.B.find(v => v.lv <= 3); if (u) x.set(x.B, { hp: x.raw(u, 'hp') }); };
P.M00418 = x => { const M = x.A.filter(u => has(x, u, '마법')), L = x.hands(x.me).filter(h => cd(x, h).t === 'L'), n = Math.min(M.length, L.length); x.vanish(M.slice(0, n)); for (const h of L.slice(0, n)) { const i = x.me.hand.indexOf(h); x.me.hand[i] = newCard(x, x.idOf('천공의과수원', 'L')); x.me.grave.push(h); } };
{ const f = (x, Q, u) => { const k = (u.soulOv || (u.ncs ? { a: {} } : u.card.costOv || x.d(u).cost) || { a: {} }).a; for (const [a, v] of Object.entries(k)) if (v > 0) Q.nextSoul.a[a] = (Q.nextSoul.a[a] || 0) + v; };
  P.M00398 = x => { const a = x.A[0]; if (!a || !x.handEmpty(x.foe)) return; f(x, x.foe, a); x.handTo(a, x.foe); turnGain(x, x.me, 5, '암흑'); }; }

const gainAttr = (Q, k) => { for (const [a, v] of Object.entries(k)) if (v > 0) Q.nextSoul.a[a] = (Q.nextSoul.a[a] || 0) + v; };
const stop = L => { for (const u of L) u.acted = true; };
const drop = (Q, n) => { const k = Math.min(n, Q.grave.length); if (k > 0) Q.grave.splice(-k); return Math.max(0, k); };   // 소각장 맨 위부터 n장 삭제
P.M00308 = x => { const n = x.A.filter(u => x.skill(u) === '치명공격').length; x.set(x.B.slice(0, n), { ap: 1, hp: 1 }); };
P.M00439 = x => { const h = handU(x, x.foe)[0]; if (!h || !x.handEmpty(x.me)) return; const k = h.costOv || cd(x, h).cost || { a: {} }; x.foe.nextSoul.t += h.lvOv ?? cd(x, h).lv; gainAttr(x.me, k.a || {}); x.takeHand(x.foe, h); x.addHand(x.me, h); };
P.M00440 = x => { if (!x.me.back.length) return; if (room(x, x.me)) { const n = Math.max(0, ...x.me.grave.filter(c => c !== x.src && cd(x, c).t === 'U').map(c => c.lvOv ?? cd(x, c).lv)), c = topU(x, x.me, (d, c) => (c.lvOv ?? d.lv) === n); if (c) x.putAt(x.me, end(x.me), c); } x.land(x.me); };
P.M00441 = x => { const h = handU(x, x.me)[0]; if (!h) return; const n = h.lvOv ?? cd(x, h).lv; toss(x, x.me, h); const u = x.B.find(v => v.lv === n); if (u) x.kill([u]); };
P.M00442 = x => { const n = drop(x.me, sum(x.A, u => x.blank(u))); x.me.nextSoul.t += n; };
P.M00443 = x => { const u = x.A[0], at = end(x.me); if (!u || !room(x, x.me)) return; x.vanish([u]); const i = x.me.grave.findLastIndex(c => c !== x.src && cd(x, c).t === 'M'); if (i >= 0) x.putAt(x.me, at, x.me.grave.splice(i, 1)[0], { stun: true }); };
P.M00447 = x => { const u = x.A.find(v => has(x, v, '마법')), h = handU(x, x.foe).at(-1); if (u && h) x.morphTo(u, h.id); };
P.M00457 = x => { x.add(x.B, { ap: -1, dp: -1, hp: -1 }); if (x.me.lp < 2) { x.me.lp = 0; return; } x.me.lp -= 2; if (x.handEmpty(x.me)) x.addHand(x.me, { ...x.src, k: x.S.uid++, made: true }); };
P.M00476 = x => { const H = handU(x, x.foe); x.B.forEach((u, i) => { if (H[i]) x.tradeHand(u, x.foe, H[i]); }); };
P.M00482 = x => { const B = [...x.B]; let j = 0; for (const a of [...x.A]) { const b = B[j++]; if (!b) continue; if (!(x.d(b).eq || []).some(e => !has(x, a, e))) break; x.tradeField(a, b); } };
P.M00485 = x => { const n = Math.min(x.A.length, x.B.length); const m = x.B.length; if (n) x.add(x.B, { hp: -2 * n }); if (n && m >= 3) x.me.lp--; };
P.M00486 = x => { const H = handU(x, x.me), A = [...x.A]; A.forEach((u, i) => { if (H[i]) { const v = x.tradeHand(u, x.me, H[i]); if (v) x.add([v], { ap: 1, hp: 1 }); } }); };
P.M00487 = x => { const n = x.B.length; if (n) x.add(x.B, { ap: -n, dp: -n, hp: -n }); if (x.me.back.length >= 8) x.me.lp--; };
P.M00488 = x => { const L = x.me.grave.filter(c => c !== x.src && cd(x, c).at === '빛'), n = Math.min(4 * x.B.length, L.length); if (!n) return; x.burn(x.me, (d, c) => c !== x.src && d.at === '빛', n); for (let i = Math.min(room(x, x.me), Math.trunc(n / 4)); i > 0; i--) { const c = topU(x, x.foe); if (c) x.putAt(x.me, end(x.me), c); } };
P.M00489 = x => { for (const h of handU(x, x.me)) x.me.grave.unshift({ ...h, k: x.S.uid++, made: true }); };
P.M00495 = x => { const n = use(x, x.me, '물'); if (n) stop(x.B.filter(u => u.lv === n)); };
P.M00502 = x => { let n = Math.min(x.A.length + x.B.length, x.graveN(x.foe, d => d.t === 'U')); for (; n > 0; n--) { const G = x.foe.grave; for (let i = G.length - 1 - n; i >= 0; i--) if (cd(x, G[i]).t === 'U') { G.splice(i, 1); break; } G.push(newCard(x, x.idOf('롱소드', 'I'))); } };
P.M00507 = x => x.add(x.B, { hp: -next(x) });
P.M00525 = x => { const n = use(x, x.me, '물'); if (n) for (const u of x.B) if (!u.item && u.lv === n) x.equip(u, x.idOf('병속의배', 'I')); };
P.M00528 = x => { x.status(x.A, '휴식', 3); stop(x.A); };
P.M00529 = x => { const a = handU(x, x.me)[0], b = handU(x, x.foe)[0]; if (!a || !b || !room(x, x.me) || !room(x, x.foe)) return; x.takeHand(x.me, a); x.takeHand(x.foe, b); x.putAt(x.me, end(x.me), b); x.putAt(x.foe, end(x.foe), a); };

const die = (x, u) => x.set([u], { hp: 0 });                    // '파괴' 가운데 HP를 0으로 만드는 방식(★ HP는 버팀)
const lvH = (x, h) => h.lvOv ?? cd(x, h).lv ?? 0;
const self = x => ({ ...x.src, k: x.S.uid++, made: true });      // 발동한 마법과 같은 카드
const inMine = (x, n) => [...x.A.map(u => x.d(u)), ...x.hands(x.me).map(h => cd(x, h))].some(d => n.includes(d.n));
P.M00538 = x => { const e = Q => 6 - x.hands(Q).length, n = Math.min(e(x.me) + e(x.foe), x.graveN(x.me, d => d.t === 'U')); x.add(x.B.slice(0, e(x.me)), { ap: u => -Math.max(0, Math.min(n, x.raw(u, 'ap'))) }); for (let i = 0; i < n; i++) topU(x, x.me); };
P.M00563 = x => { const m = x.magics(x.foe)[0]; if (m) { x.kill([m]); return; } const u = x.A[0]; if (!u || !x.handEmpty(x.me) || (x.me.soul.a.불 || 0) < 2) return; x.addHand(x.me, self(x)); x.me.soul.a.불 -= 2; x.me.soul.t = Math.max(0, x.me.soul.t - 2); die(x, u); };
P.M00571 = x => { const u = x.B[0], h = x.hands(x.me)[0]; if (!h || !u) return; die(x, u); toss(x, x.me, h); };
P.M00576 = x => { let n = x.A.length; if (!x.A.length) return; const T = x.B.slice(0, n); x.add(T, { hp: -1 }); x.reap(T); n = Math.min(n, x.graveN(x.foe, d => d.t === 'U')); for (let i = 0; i < n; i++) topU(x, x.foe); for (let i = 0; i < n; i++) x.foe.grave.push(newCard(x, x.idOf('모래언덕', 'L'))); };
P.M00577 = x => { const a = x.A[0], n = room(x, x.me); if (!a || !n) return; const v = x.raw(a, 'hp'); x.morphTo(a, x.idOf(inMine(x, ['아크엔젤', '발드르']) ? '세라핌' : '순수한영혼', 'U')); x.phys(x.B.slice(0, n), v); };
P.M00584 = x => { const a = x.A.find(u => u.lv <= 2); if (!a) return; const n = x.len(a); die(x, a); const e = x.B.find(u => x.len(u) === n); if (e) die(x, e); };
P.M00593 = x => { const m = x.magics(x.foe)[0]; if (m) { x.kill([m]); return; } const h = x.hands(x.me).find(c => cd(x, c).t === 'I'); if (!h) return; const i = x.me.hand.indexOf(h); x.me.grave.push(h); x.me.hand[i] = self(x); };
P.M00609 = x => { const B = x.foe.back, n = Math.min(2, B.length - 5); if (n <= 0) return; for (let i = 0; i < n; i++) x.foe.grave.push(B.pop()); for (let i = 0; i < n; i++) B.push(newCard(x, x.idOf('파도지대', 'L'))); };
P.M00615 = x => { const h = x.hands(x.me).find(c => cd(x, c).t === 'I'); if (!h) return; toss(x, x.me, h); for (const u of x.A) if (!u.item) x.equip(u, x.idOf('롱소드', 'I')); };
P.M00634 = x => { const n = x.A.length + x.B.length; x.add([...x.A, ...x.B], { hp: -n }); };
P.M00655 = x => { let k = 0; for (const u of x.A) if (k < 3 && x.len(u) === 6 && !u.item) { x.equip(u, x.idOf('악마의아뮬렛', 'I')); k++; } };
P.M00711 = x => x.set(x.B, { hp: room(x, x.me) + room(x, x.foe) });
P.M00725 = x => { const a = x.me.back, b = x.foe.back, n = Math.min(a.length, b.length) - 5; for (let i = 1; i <= n; i++) { const t = a[a.length - i]; a[a.length - i] = b[b.length - i]; b[b.length - i] = t; } };
P.M00727 = x => { const a = x.A[0], h = handU(x, x.foe)[0]; if (!a || !room(x, x.me)) return; const n = a.lv; a.acted = true; if (h && lvH(x, h) < n) x.putAt(x.me, end(x.me), x.takeHand(x.foe, h), { stun: true }); };
P.M00736 = x => { const c = topU(x, x.foe); if (c) { const n = x.base(cd(x, c)).hp; x.set(x.A.slice(0, 2), { ap: n, hp: n }); } };
P.M00744 = x => { const n = Math.max(0, x.me.soul.t) + Math.max(0, x.foe.soul.t); if (!n) return; x.dmg(n % 2 ? x.A : x.B, n); x.me.soul.t = x.foe.soul.t = 0; };
P.M00754 = x => { const a = x.B[0], n = cnt(x.me); if (a) x.add([a], { hp: -n }); const b = x.foe.field.filter(v => v?.kind === 'U')[1]; if (b) x.add([b], { hp: -room(x, x.me) }); };
P.M00761 = x => { const n = Math.max(0, x.me.soul.t) + Math.max(0, x.foe.soul.t); if (!n) return; x.add(x.B, { hp: -n }); x.land(x.me); x.me.soul.t = x.foe.soul.t = 0; };
P.M00764 = x => { const c = topU(x, x.me), e = x.B.at(-1); if (!c || !e) return; if ((e.lv - lvH(x, c)) % 2) { x.me.grave.push(c); return; } const i = e.slot; x.foe.field[i] = null; x.foe.grave.push(e.card); if (e.item) x.foe.grave.push(e.item); x.summonIn(x.foe, c, i); };
P.M00781 = x => { const A = [...x.A], B = [...x.B]; for (let i = 0; i < Math.min(A.length, B.length); i++) { const a = x.raw(A[i], 'ap'), b = x.raw(B[i], 'ap'); if (a > b) x.dmg([B[i]], b, ['dp', 'hp']); else if (a < b) x.dmg([A[i]], a, ['dp', 'hp']); } };
P.M00788 = x => stop(x.B.filter(u => (u.kills || 0) > 0 && u.kills % 2 === u.lv % 2));

const pick = (n, k) => (n > 0 && k > 0 ? (n % k || k) - 1 : -1);  // 남은 소울 n번째(넘치면 돌아감)
P.M00802 = x => { const n = Math.max(0, x.foe.soul.t); if (n) x.add(x.B.filter(u => x.own(u) <= n), { hp: -n }); };
P.M00807 = x => { for (const Q of [x.me, x.foe]) { const u = Q.field.find(v => v?.kind === 'U'), n = room(x, Q); if (u) x.set([u], { ap: n, dp: n, hp: n }); } };
P.M00813 = x => { const c = topU(x, x.me); if (!c) return; const n = x.nlen(cd(x, c)), u = x.B.find(v => x.len(v) === n); if (u) x.kill([u]); drop(x.me, n); };
P.M00815 = x => { const n = Math.max(0, x.me.soul.t), H = x.hands(x.foe), h = H[pick(n, H.length)]; if (room(x, x.me) && h && 'UM'.includes(cd(x, h).t)) x.putAt(x.me, next(x), { ...h, k: x.S.uid++, made: true }); x.me.soul.t = 0; };
P.M00816 = x => { const L = x.B; if (L[0]) x.add([L[0]], { hp: -4 }); if (L.length >= 2) x.add([L.at(-1)], { hp: -4 }); };
P.M00820 = x => { const n = use(x, x.foe); if (n) x.dmg(x.B, n); };
P.M00884 = x => { const H = x.hands(x.me), a = H[0]; if (!a) return; const t = cd(x, a).t; for (const h of H) if (cd(x, h).t === t) { x.me.hand[x.me.hand.indexOf(h)] = { ...a, k: x.S.uid++, made: true }; x.me.grave.push(h); } };
P.M00915 = x => { let k = x.A[2] ? x.A[2].slot : end(x.me), n = 0; for (const u of x.A) if (k > 0 && x.d(u).at === '숲') { n += x.raw(u, 'ap'); k--; } if (n > 0) x.pool(x.B, n); };
P.M00926 = x => { const n = Math.max(0, x.me.soul.t), a = x.A[pick(n, x.A.length)], b = x.B[pick(n, x.B.length)]; if (a) x.toDeck([a]); if (b) x.toDeck([b]); };
P.M00977 = x => { for (const u of x.B.slice(0, 2)) if (u.lv <= 6) x.status([u], '데스', 1); };
P.M00983 = x => { const L = x.A.filter(u => x.d(u).at === '빛').reverse(); if (!L.length) return; let n = 0; for (const u of L) if (x.handEmpty(x.me) && x.handTo(u, x.me)) n++; for (const t of x.foe.field.filter(Boolean).slice(0, n)) if (t.kind === 'U') x.toDeck([t]); else { x.foe.field[t.slot] = null; x.foe.deck.unshift(t.card); } };
P.M01023 = x => { const a = x.foe.soul.a, K = ['암흑', '불', '물', '숲', '금속', '대지', '빛']; let n = Math.min(40, sum(K, k => Math.max(0, a[k] || 0))); if (!n) return; const q = Math.trunc(n / 4); x.foe.nextSoul.t -= q; x.me.nextSoul.t += q; for (const k of K) { const v = Math.max(0, a[k] || 0), c = Math.min(v, n); a[k] = v - c; n -= c; } };

P.M00830 = x => { const n = Math.min(x.A.length, x.B.length); for (let i = 0; i < n; i++) { const a = x.A[i], b = x.B[i]; if (x.kind(a) !== x.kind(b)) x.add([a], { ap: Math.abs(x.raw(a, 'ap') - x.raw(b, 'ap')), hp: Math.abs(x.raw(a, 'hp') - x.raw(b, 'hp')) }); } };
P.M00838 = x => { const a = x.A[0], k = Math.min(9, a?.kills || 0); if (!a || !k) return; x.set([a], { ap: k, hp: k }); const L = x.me.back[0]; if ((x.foe.soul.t - k) % 2 || !L) return; const p = L.prodOv || cd(x, L).prod || { a: {}, t: 0 }; L.prodOv = { a: { ...p.a }, t: k }; a.kills = 0; };
P.M00920 = x => { for (const u of x.B) { const k = u.kills || 0; if (k > 0 && x.raw(u, 'dp') > k) x.kill([u]); else u.kills = 0; } };
P.M00921 = x => { const n0 = x.foe.soul.t, e = n0 >= 0 && n0 < 5 ? x.foe.field[n0] : null; if (e?.kind === 'U') { x.kill([e]); x.me.lp--; } const n = x.me.field.filter(u => u?.card && (cd(x, u.card).n.includes('샌드웜') || u.item && cd(x, u.item).n.includes('샌드웜'))).length; if (n) x.phys(x.B, n); };

const landN = (x, Q, at) => Q.back.filter(L => cd(x, L).at === at).length;
const ALLAT = ['암흑', '불', '물', '숲', '금속', '대지', '빛'];
const setH = (h, k, n) => { h.costOv = k; h.lvOv = n; h.lvPerm = true; };
// 유지비 감소는 NCS나 속성 요구량을 깎지 않고 소환 후에도 유지한다.
const reduceHandUp = (x,h,count) => {
  const lv=lvH(x,h), k=h.costOv || cd(x,h).cost;
  const cut=Math.max(0,Math.min(count,x.handUp(h),lv-1,k.t-1));
  if (cut) {
    setH(h,{a:{ ...k.a },t:k.t-cut},lv-cut);
    h.hup=(h.hup || 0)-cut;
  }
  return cut;
};
const m1030 = (x, old) => { const P = x.A.map((a, i) => [a, x.B[i]]).filter(p => p[1]).map(([a, b]) => [a, b.lv, x.up(b), x.colors(b), { ap: x.raw(b, 'ap'), dp: x.raw(b, 'dp'), hp: x.raw(b, 'hp') }]); for (const [a, n, up, k, v] of P) if (x.live(a)) { x.set([a], v); a.soulBack ??= { v: undefined }; a.soulOv = { a: k, t: n }; delete a.neutralAdd; a.updBack ??= a.upd || 0; a.upd = up - (x.card(a.card).up || 0) + (a.handUp || 0); a.lv = n; } };
P.M01035 = x => { for (const u of x.B) { const n = x.up(u); if (n) x.add([u], { ap: -n }); x.symbol([u], 'ap=▼'); } };
P.M01038 = x => { const n = Math.trunc(landN(x, x.me, '숲') / 2); if (!n) return; x.add(x.A.slice(0, n), { hp: 2 }); x.add(x.B.slice(0, 1), { ap: -n }); };
P.M01045 = x => { const n = 6 - x.hands(x.me).length; if (n > 0) { const h = self(x); setH(h, { a: {}, t: n }, n); x.addHand(x.me, h); } };
P.M01047 = x => { const u = x.B[pick(x.me.soul.t, x.B.length)]; if (!u) return; u.acted = true; const k = Math.trunc(sum(ALLAT, a => Math.max(0, x.foe.soul.a[a] || 0)) / 2); if (k) x.add([u], { hp: -k }); };
P.M01059 = x => { let k = Math.min(x.A.length, Math.trunc(x.me.grave.length / 3)), n = 0; for (const u of x.B) if (n < k && !u.acted) { u.acted = true; n++; drop(x.me, 3); } for (const u of x.A) if (n > 0 && !u.acted) { u.acted = true; n--; } };
P.M01064 = x => { const h = handU(x, x.foe)[0]; if (!h) return; const u = x.putAt(x.me, next(x), { ...h, k: x.S.uid++, made: true }); if (u) x.status([u], '데스', 1); const at = cd(x, h).at; setH(h, { a: at && at !== '무' ? { [at]: 1 } : {}, t: 1 }, 1); };
P.M01066 = x => { const n = sum(handU(x, x.me), h => lvH(x, h)); if (n) x.pool(x.B.slice(0, 2), n); };
P.M01073 = x => { const u = top(x.B, v => v.lv), n = landN(x, x.me, '대지'); if (!u || u.lv > n) return; const k = u.slot + 1; if (n >= x.raw(u, 'hp')) x.dropLands(x.me, L => cd(x, L).at === '대지', k); x.add([u], { hp: -n }); };
P.M01075 = x => { if (room(x, x.foe)) { const c = topU(x, x.me); if (c) x.putAt(x.foe, end(x.foe), c); } const u = x.A[0]; if (u) x.moveTo(u, x.foe, end(x.foe), false); if (room(x, x.me)) { const c = topU(x, x.foe); if (c) x.putAt(x.me, next(x), c); } };
P.M01081 = x => { const n = sum(x.A, u => x.raw(u, 'dp')); x.set(x.A, { dp: 0 }); if (n > 0) x.dmg(x.B.slice(0, 2), n, ['dp', 'hp']); };
P.M01083 = x => x.status(x.B, '패닉', 3);
P.M01089 = x => { const a = x.A[0], b = x.B[0], z = x.B.at(-1); if (!a || x.B.length < 2) return; x.coin([a], -1); x.coin([b], 1); const n = Math.trunc(x.raw(b, 'ap') / 2); if (n) x.add([z], { ap: -n, hp: -n }); };
P.M01093 = x => { const L = x.B, u = L[2]; if (u) { stop(L.slice(2)); die(x, u); } x.land(x.me); };
P.M01109 = x => { const n = Math.min(5, Math.trunc(Math.max(0, x.me.soul.a.숲 || 0) / 4)); for (let i = 0; i < n; i++) if (room(x, x.me)) { many(x, '엘프파이터', 1, 'U'); x.me.soul.a.숲 -= 4; } };
P.M01118 = x => { for (const Q of [x.me, x.foe]) { const h = x.hands(Q).find(c => cd(x, c).t === 'M'); if (h) setH(h, { a: {}, t: 1 }, 1); } };
P.M01119 = x => { let i = 0; while (i < 6 && x.me.hand[i]) i++; const u = i < 6 ? x.foe.field[i] : null; if (u?.kind !== 'U') return; const n = Math.max(0, x.me.soul.t) + Math.max(0, x.foe.soul.t); if (n) x.add([u], { hp: -n }); x.me.soul.t = x.foe.soul.t = 0; };
P.M01128 = x => { if (!room(x, x.me)) return; const G = x.foe.grave, i = G.findLastIndex(c => cd(x, c).t === 'M' && c.id !== x.src?.id); if (i >= 0) x.putAt(x.me, next(x), G.splice(i, 1)[0]); };
P.M01131 = x => { const g = Q => Math.trunc(x.graveN(Q, d => d.t === 'U') / 3), n = Math.min(g(x.me), g(x.foe)); for (let i = 0; i < n; i++) if (x.me.back.length < 10) x.me.back.push(newCard(x, x.idOf('꽃밭', 'L'))); for (let i = 0; i < 3 * n; i++) { topU(x, x.me); topU(x, x.foe); } };
P.M01135 = x => { const um = h => 'UM'.includes(cd(x, h).t), a = x.hands(x.foe).find(um); if (a) { x.takeHand(x.foe, a); if (room(x, x.me)) x.putAt(x.me, next(x), a); } const b = x.hands(x.me).find(um); if (!b || !x.handEmpty(x.foe)) return; x.takeHand(x.me, b); const n = lvH(x, b); setH(b, { a: {}, t: n }, n); x.addHand(x.foe, b); };

const gainH = (x, h, n, at, cap = 10) => { const k = h.costOv || cd(x, h).cost || { a: {}, t: lvH(x, h) }, m = Math.min(cap, lvH(x, h) + n), un = isU(x, h), up = un ? x.handUp(h) : 0, none = cd(x, h).at === '없음'; setH(h, { a: at ? { ...k.a, [at]: (k.a[at] || 0) + n } : { ...k.a }, t: m }, m); if (un && (at || none)) x.setHandUp(h, up); return h; };   // 유닛은 유소울(무속성은 NCS)이 늘어 유지비는 그대로
P.M00681 = x => { const H = handU(x, x.foe); if (H.length) { const n = x.hands(x.me).length; for (const h of H) if (lvH(x, h) >= n) { h.hm = h.hm || []; h.hm.push({ s: 'ap', set: 0, perm: true }, { s: 'hp', set: 1, perm: true }); } } else if (!x.me.hand[0]) x.me.hand[0] = gainH(x, self(x), 1); };
P.M00886 = x => { const n = x.srcLv(); x.me.nextSoul.t += n; if ((cnt(x.me) + cnt(x.foe) - n) % 2 === 0 && x.handEmpty(x.me)) x.addHand(x.me, gainH(x, self(x), 1)); };
P.M01184 = x => { const n = x.srcLv(), L = [...x.A, ...x.B].filter(u => u.lv <= n); x.vanish(L); const h = x.me.hand[0]; if (n >= 8 || !h || cd(x, h).t === 'L') return; x.me.hand[0] = gainH(x, self(x), L.length, '불'); x.me.grave.push(h); x.land(x.me); };
P.M01185 = x => { if (x.B.length > 4) { stop(x.B); return; } const n = x.A.length; if (n) x.set(x.B, { ap: u => Math.trunc(x.raw(u, 'ap') / (n + 1)), hp: u => Math.trunc(x.raw(u, 'hp') / (n + 1)) }); };
P.M01195 = x => { if (landN(x, x.me, '불') === 9 && room(x, x.me)) many(x, '화룡', 1, 'U', end(x.me)); };
P.M01208 = x => { let n = Math.min(x.A.length, handU(x, x.foe).length); for (const h of handU(x, x.foe)) if (n-- > 0) { const i = x.foe.hand.indexOf(h); x.foe.grave.push(h); x.foe.hand[i] = null; const c = botU(x, x.foe); if (c) x.foe.hand[i] = c; } };
P.M01217 = x => { const n = Math.min(x.A.length, x.B.length), A = [...x.A], B = [...x.B]; for (let i = 0; i < n; i++) if (x.skill(A[i]) === '조롱공격') { const a = A[i], b = B[i]; let v = x.up(b); const add = Math.min(v, 10 - a.lv);
  a.lvBack ??= a.lv; a.updBack ??= a.upd || 0; a.upd = (a.upd || 0) + add; a.lv += add; b.lvBack ??= b.lv; b.updBack ??= b.upd || 0; if (b.lv - v <= 0) v--; b.upd = (b.upd || 0) - v; b.lv -= v; if (v > 0) x.add([b], { hp: -v }); } };
P.M01234 = x => { const n = x.srcLv(); if (n >= x.turn % 10) { x.add(x.B.slice(0, n), { hp: -n }); return; } if (x.handEmpty(x.me)) x.addHand(x.me, gainH(x, self(x), 1)); };
P.M01238 = x => { const H = x.hands(x.me).slice(0, 2), n = sum(H, h => lvH(x, h)); for (const h of H) toss(x, x.me, h); if (H.length >= 2 && n > 0) { const u = x.B.find(v => v.lv >= n); if (u) die(x, u); } };
P.M01240 = x => x.add(x.B, { hp: u => -Math.abs(x.raw(u, 'dp') - x.up(u)) });
P.M01256 = x => { const n = Math.abs(x.hands(x.me).length - x.hands(x.foe).length); if (!n) return; x.add(x.A, { ap: -n }); x.add(x.B, { hp: -n }); };
P.M01265 = x => { const i = x.A.findIndex(u => x.d(u).at === '숲' && has(x, u, '마법')), e = x.B[i]; if (i >= 0 && e) x.set([e], { ap: 1, hp: 1 }); };
P.M01299 = x => { if (!landN(x, x.me, '대지')) return; x.dropLands(x.me, L => cd(x, L).at === '대지', 1); for (const u of x.B) { const d = Math.abs(u.lv - u.slot - 1); if (d) x.add([u], { hp: -d }); else die(x, u); } };
P.M01343 = x => { const u = x.B.reduce((m, v) => (!m || x.raw(v, 'ap') < x.raw(m, 'ap') ? v : m), null); if (u && x.raw(u, 'ap') <= 3) die(x, u); };
P.M01366 = x => { const L = x.A; if (L.length < 3) return; x.symbol([L[2]], 'hp=★'); die(x, L[0]); die(x, L[1]); };

// ---------- 5. 두 번째 묶음 ----------
const alive2 = Q => Q.field.filter(u => u?.kind === 'U');                 // 지금 남아 있는 유닛(파괴된 자리는 빼고 다시 셈)
const nth = (x, Q, n) => alive2(Q)[n - 1];
const par = (a, b) => (a - b) % 2 === 0;
const handBase = (x, h) => { const b = { ...x.base(cd(x, h)) }; for (const m of h.hm || []) if (m.set != null) b[m.s] = m.set; else if (m.d) b[m.s] += m.d; for (const [k, v] of Object.entries(h.hadd || {})) if (k in b) b[k] += v; return b; };
const ncs0 = (x, h) => { ncs(x, h); x.setHandUp(h, 0); return h; };   // 소환 소울 '모두' NCS: 유지비도 없어짐(원작)
const ncs = (x, h) => { const n = lvH(x, h), k = h.costOv || cd(x, h).cost || { a: {}, t: n }; setH(h, { a: {}, t: k.t ?? n }, n); return h; };
P.M01307 = x => { const n = landN(x, x.me, '불') - sum(x.B, u => Math.max(0, x.raw(u, 'dp'))); if (n > 0) x.pool(x.B, n, ['hp']); };
P.M01309 = x => { let n = 0; for (const u of x.A) { const L = x.me.back[u.slot]; if (L && x.nlen(cd(x, L)) === x.len(u)) n++; } if (n) x.add(x.B, { hp: -n }); };
P.M01314 = x => { const n = Math.trunc((x.A.filter(u => x.d(u).at === '숲').length + 1) / 2); for (let i = 0; i < n && i < x.foe.back.length; i++) landTo(x, x.foe, i, '요정의숲'); };
P.M01357 = x => { const u = x.A.find(v => x.d(v).race === '프로그'); if (!u) return; for (const h of handU(x, x.foe)) if (par(lvH(x, h), u.lv)) { x.foe.hand[x.foe.hand.indexOf(h)] = newCard(x, x.idOf('마법개구리', 'U')); x.foe.grave.push(h); } };
P.M01375 = x => { const h = handU(x, x.me)[0]; if (h) { const n = lvH(x, h), b = handBase(x, h); x.set(x.B.filter(u => u.lv >= n).slice(0, 2), { ap: b.ap, dp: b.dp, hp: b.hp }); } const p = x.A.find(u => x.d(u).race === '펭귄'); if (p && !p.item) x.equip(p, x.idOf('펭귄깃발', 'I')); };
P.M01393 = x => { const u = x.B.at(-1), H = handU(x, x.foe); if (!u || !H.length) return; const c = u.card; x.tradeHand(u, x.foe, H.reduce((m, h) => (lvH(x, h) < lvH(x, m) ? h : m))); if (x.foe.hand.includes(c)) x.ungear(c, 'keep', x.foe); };   // 아이템만 소각장으로
P.M01395 = x => { const A = x.A, B = x.B; for (let i = 0; i < Math.min(A.length, B.length); i++) if (x.skill(A[i]) === '흡혈공격') { const d = Math.abs(A[i].lv - B[i].lv); if (d) x.add([B[i]], { hp: -d }); } };
P.M01398 = x => { const n = x.me.back.length; if (n <= 1 || !room(x, x.me)) return; const h = handU(x, x.me).find(c => lvH(x, c) === n && (cd(x, c).eq || []).some(e => e === '마법' || e === '장비')); if (!h) return; x.putAt(x.me, next(x), x.takeHand(x.me, h)); x.addHand(x.me, x.me.back.shift()); };
P.M01399 = x => { const f = d => (d.eq || []).includes('야수'), H = handU(x, x.me).filter(h => f(cd(x, h)) && lvH(x, h) >= 6); if (!H.length) return; for (const u of x.B) if (has(x, u, '야수') && u.lv >= 6) die(x, u); for (const h of H.slice(0, 5)) toss(x, x.me, h); };
P.M01403 = x => { for (const [Q, G] of [[x.me, x.foe.grave], [x.foe, x.me.grave]]) for (const h of handU(x, Q)) { const i = G.findLastIndex(c => cd(x, c).t === 'I'); if (i < 0) break; const [c] = G.splice(i, 1); Q.hand[Q.hand.indexOf(h)] = ncs(x, c); Q.grave.push(h); } };
P.M01410 = x => { for (const [Q, at] of [[x.me, next(x)], [x.foe, 0]]) { const h = handU(x, Q)[0], u = alive2(Q)[0]; if (h && u && room(x, Q) && x.len(u) === x.nlen(cd(x, h))) x.putAt(Q, at, x.takeHand(Q, h), { stun: true }); } };
P.M01417 = x => { [2, 1, 2, 1, 2].forEach((n, i) => { const u = nth(x, x.foe, i + 1); if (u) x.add([u], { hp: -n }); }); };
P.M01419 = x => { const a = x.A[0]; if (!a) return; const n = x.colored(a) ? x.own(a) : 0, b = x.B.find(u => u.lv - x.blank(u) === n); if (b) stop([a, b]); };
P.M01420 = x => { const u = x.A.find(v => !v.acted); if (!u) return; const a = x.colored(u) ? x.own(u) : 0, b = x.blank(u), p = nth(x, x.foe, 1); if (p) x.add([p], { hp: -a }); const q = nth(x, x.foe, 2); if (q) x.add([q], { hp: -b }); x.toDeck([u]); };
P.M01428 = x => { const m = x.magics(x.foe)[0]; if (m && (m.lv || 0) <= x.me.lp * 2) x.kill([m]); x.me.lp = 0; };
P.M01436 = x => { const [a, b] = x.B; if (!b) return; const p = x.raw(a, 'dp'), q = x.raw(b, 'dp'); x.set([b], { ap: p }); x.set([a], { ap: q }); };
AFTER.M01437 = (x, old) => { if (x.A.length >= 2) old(x); };
P.M01444 = x => { const h = handU(x, x.me)[0]; if (!h) return; const n = lvH(x, h); if (room(x, x.foe)) x.putAt(x.foe, end(x.foe), x.takeHand(x.me, h), { stun: true }); for (const m of x.hands(x.foe).filter(c => cd(x, c).t === 'M' && lvH(x, c) <= n)) if (room(x, x.me)) x.putAt(x.me, next(x), x.takeHand(x.foe, m)); };
P.M01450 = x => { const L = x.me.back.pop(); if (!L) return; x.me.grave.push(L); const n = x.nlen(cd(x, L)), h = handU(x, x.me).find(c => x.nlen(cd(x, c)) === n); if (h && room(x, x.me)) x.putAt(x.me, end(x.me), x.takeHand(x.me, h)); };
P.M01454 = x => { const n = x.me.soul.a.빛 || 0; if (n > 0) { x.pool(x.B, n); x.me.soul.a.빛 = 0; } };
AFTER.M01462 = (x, old) => { if (x.A.some(u => x.d(u).race === '에카마엘')) old(x); };
P.M01463 = x => { const a = top(x.A, u => u.lv), b = top(x.B, u => u.lv); if (!a || !b) return; if (a.lv < x.raw(b, 'hp')) { x.add([b], { hp: -a.lv }); return; } const it = b.item; b.item = null; x.me.grave.push(x.pull(b)); if (it) x.me.grave.push(it); };
P.M01469 = x => { for (let i = 0; i < 2 && x.handEmpty(x.me) && x.foe.grave.length; i++) x.addHand(x.me, ncs(x, x.foe.grave.pop())); };
P.M01493 = x => { const [a, b] = x.B; if (!b) return; const p = a.lv, q = b.lv; x.add([b], { hp: -p }); x.add([a], { hp: -q }); };

const DH = ['dp', 'hp'];
const upLv = (x, u, n) => { n = Math.min(n, 10 - u.lv); if (n > 0) { u.lvBack ??= u.lv; u.lv += n; } return Math.max(0, n); };   // 그 턴만 유소울 레벨 증가
P.M01512 = x => { const A = x.A, B = x.B; for (let i = 0; i < Math.min(A.length, B.length); i++) { const k = x.colors(A[i]).빛 || 0; if (k > 0) x.dmg([B[i]], Math.abs(k - x.raw(B[i], 'dp')), DH); } };
P.M01524 = x => { let n = 0; for (const u of x.A) if (x.skill(u) === '흡혈공격') { n += upLv(x, u, Math.min(x.colored(u), 10 - u.lv)); x.grant([u], '일반공격'); } if (n) x.dmg(x.B.slice(0, 2), n, DH); };
P.M01529 = x => { const u = x.B[0]; if (!u || !room(x, x.me)) return; const n = x.len(u), H = x.hands(x.foe).filter(h => cd(x, h).t === 'M' && lvH(x, h) < n); if (!H.length) return; x.putAt(x.me, end(x.me), x.takeHand(x.foe, H.reduce((m, h) => (lvH(x, h) > lvH(x, m) ? h : m))), { stun: true }); };
P.M01530 = x => { const u = x.B.find(v => Math.abs(x.raw(v, 'ap') - x.raw(v, 'hp')) >= 4); if (u) die(x, u); };
P.M01570 = x => { const u = x.B[0], n = Math.max(0, x.me.soul.t); if (!u || u.lv > n) return; die(x, u); x.me.soul.t = 0; };
P.M01578 = x => { const a = x.A[0]; if (!a || !room(x, x.me)) return; const b = x.B.find(v => [x.raw(a, 'ap'), x.raw(a, 'hp')].includes(x.raw(v, 'hp'))); if (!b) return; x.moveTo(b, x.me, end(x.me), false); x.moveTo(a, x.foe, end(x.foe), false); };
P.M01584 = x => { const f = u => { const k = x.colored(u); return k ? -Math.abs(Math.max(k, x.own(u)) - x.up(u)) : -u.lv; }; x.add(x.B, { ap: f, dp: f, hp: f }); };
P.M01596 = x => { const B = x.B; x.A.filter(u => x.d(u).at === '암흑').slice(0, 2).forEach((u, i) => { const n = x.raw(u, 'ap') + x.raw(u, 'dp') + x.raw(u, 'hp') - 1; x.set([u], { ap: 0, dp: 0, hp: 1 }); if (B[i] && n > 0) x.dmg([B[i]], n); }); };
P.M01619 = x => { const u = x.A[0], n = u ? x.raw(u, 'dp') : 0; if (n <= 0) return; die(x, u); x.dmg(x.B, n, DH); };
P.M01621 = x => { const u = x.A[0]; if (!u || !room(x, x.me)) return; const n = x.raw(u, 'ap'); die(x, u); const c = topU(x, x.me, (d, c) => (c.lvOv ?? d.lv) === n); if (c) x.putAt(x.me, next(x), c); };
P.M01629 = x => { const u = x.B.at(-1), h = handU(x, x.me)[0]; if (!u || !h || x.own(u) !== (x.me.soul.a.금속 || 0)) return; const i = x.me.hand.indexOf(h); x.me.hand[i] = ncs(x, x.pull(u)); x.me.grave.push(h); };
P.M01633 = x => { const n = x.me.lp; if (n <= 0 || !room(x, x.me)) return; const u = x.putAt(x.me, next(x), x.idOf('지저습격', 'U')); if (!u) return; u.base = { ...u.base, ap: x.me.back.length, hp: n }; x.status([u], '회피', 1); };
P.M01643 = x => { const A = x.A, B = x.B; for (let i = 0; i < Math.min(A.length, B.length); i++) { const d = Math.abs(x.raw(A[i], 'dp') - x.raw(B[i], 'dp')); if (d) x.add([B[i]], { hp: -d }); } };
P.M01656 = x => { let n = 0; for (const k of ALLAT) { n += Math.max(0, x.foe.soul.a[k] || 0); x.foe.soul.a[k] = 0; } x.me.soul.a.숲 = (x.me.soul.a.숲 || 0) + n; x.me.soul.t += n; };
P.M01659 = x => { let n = Math.min(x.B.length, x.me.soul.a.금속 || 0); for (const u of x.B) { const h = x.me.hand[u.slot]; if (n > 0 && h && cd(x, h).at === '금속' && lvH(x, h) > 0) { x.dmg([u], lvH(x, h)); n--; } } };
P.M01669 = x => { const f = d => d.race === '독', a = x.A.find(u => f(x.d(u))), h = handU(x, x.me).find(c => f(cd(x, c))), B = x.B; if (a && B[0]) x.dmg([B[0]], x.raw(a, 'ap'), DH); if (!h || !B.length || B.length <= 1 && a) return; x.dmg([B.at(-1)], handBase(x, h).ap, DH); (h.hm = h.hm || []).push({ s: 'ap', set: 0, perm: true }); };
P.M01671 = x => { const h = handU(x, x.me).find(c => cd(x, c).race === '골렘'), id = x.idOf('골렘의심장', 'I'); if (!h) return; { x.me.hand[x.me.hand.indexOf(h)] = newCard(x, id); x.me.grave.push(h); const m = x.magics(x.foe)[0]; if (m) { const i = m.slot; x.foe.field[i] = null; x.foe.grave.push(m.card); x.putAt(x.foe, i, x.idOf('낙석', 'M')); return; } } const u = x.A.find(v => x.d(v).race === '골렘' && !v.item); if (u) x.equip(u, id); };
P.M01579 = x => { const n = x.srcLv(), h = x.hands(x.foe).find(c => 'UM'.includes(cd(x, c).t) && lvH(x, c) < n); if (h && room(x, x.me)) { x.putAt(x.me, end(x.me), x.takeHand(x.foe, h), { stun: true }); return; } if (x.handEmpty(x.me)) x.addHand(x.me, gainH(x, self(x), 1)); };

// 수치·소울을 정해서 만든 유닛: v = {ap, dp, hp}, k = 유소울 {속성: 수}, up = 무소울(유지비)
const born = (x, Q, at, name, v, k, up, o = {}) => { const id = x.idOf(name, 'U'), n = Math.min(10, sum(Object.values(k), c => c) + up), u = x.putAt(Q, at, { id, k: x.S.uid++, made: true, costOv: { a: k, t: n }, lvOv: n, lvPerm: true }, o); if (!u) return null; u.base = { ...u.base, ...v }; u.lv = n; u.upd = up - (x.card(u.card).up || 0) + (u.handUp || 0); return u; };
const bestH = (x, Q, f = () => true) => handU(x, Q).filter(h => f(cd(x, h), h)).reduce((m, h) => (!m || lvH(x, h) > lvH(x, m) ? h : m), null);
P.M01685 = x => { for (const Q of [x.me, x.foe]) { const h = bestH(x, Q); if (!h || !room(x, Q)) continue; const u = x.putAt(Q, end(Q), x.takeHand(Q, h), { stun: false }); if (u && Q === x.me && x.d(u).n === '레아이이르') x.status([u], '중급강화', 2); } };
AFTER.M01689 = (x, old) => { if (x.A.some(u => x.d(u).race === '비스트')) old(x); };
P.M01699 = x => { const H = handU(x, x.me).filter(h => cd(x, h).race === '뮤턴트'), n = H.length; for (const h of H) toss(x, x.me, h); for (const [Q, at] of [[x.me, next(x)], [x.foe, 0]]) for (let i = Math.min(n, room(x, Q)); i > 0; i--) x.putAt(Q, at, x.idOf('볼케이노', 'M')); };
P.M01735 = x => { const t = u => x.d(u).aff === '트윙클', a = x.A.find(t), b = x.A.find(u => !t(u)); if (a && b) { const n = x.raw(a, 'ap') + x.raw(b, 'ap'); if (n > 0) x.pool(x.B.slice(0, 2), n, DH); } };
P.M01736 = x => { const n = x.srcLv(), u = room(x, x.me) ? x.B.find(v => x.own(v) === n) : null; if (u) { x.putAt(x.me, next(x), { ...u.card, k: x.S.uid++, made: true }); return; } const h = x.me.hand[0]; if (h) { x.me.hand[0] = gainH(x, self(x), 1, '빛'); x.me.grave.push(h); } };
P.M01752 = x => { const [a, b] = x.A; if (!b || room(x, x.foe) < 2) return; const n = a.lv + b.lv; x.moveTo(b, x.foe, end(x.foe), false); x.moveTo(a, x.foe, end(x.foe), false); let m = null; for (const u of alive2(x.foe)) if (u.lv >= (m ? m.lv : n)) m = u; if (m) x.moveTo(m, x.me, end(x.me), false); };
P.M01755 = x => { let ap = 0, hp = 0, a = 0, b = 0; const u = x.A.find(v => v.lv <= 5), h = handU(x, x.me).find(c => lvH(x, c) <= 5); if (u) { a = u.lv; ap += x.raw(u, 'ap'); hp += x.raw(u, 'hp'); die(x, u); } if (h) { const v = handBase(x, h); b = lvH(x, h); ap += v.ap; hp += v.hp; toss(x, x.me, h); } if (hp > 0 && room(x, x.me)) born(x, x.me, next(x), '극과극의영혼', { ap, hp }, { 빛: a }, b); };
P.M01756 = x => { const u = x.A[0], n = x.srcLv(); if (u && !(u.kills > 0)) { die(x, u); if (room(x, x.foe) && n < 10) { x.putAt(x.foe, 0, gainH(x, self(x), 1), { stun: false }); return; } } turnGain(x, x.foe, n, '빛'); };
P.M01767 = x => { const a = handU(x, x.foe)[0]; if (!a) return; for (const h of x.hands(x.foe)) if (h !== a && cd(x, h).t !== 'L') { x.foe.hand[x.foe.hand.indexOf(h)] = { ...a, k: x.S.uid++, made: true }; x.foe.grave.push(h); } };
P.M01768 = x => { x.A.forEach((u, i) => { const e = x.B[i]; if (e && x.d(u).race === '일루젼') { const n = x.coins(u); if (n) x.add([e], { ap: -n, hp: -n }); } }); };
P.M01771 = x => { x.me.soul.a.숲 = 2 * (x.me.soul.a.숲 || 0); };
P.M01795 = x => { if (x.B.length < 3) return; const c = ALLAT.map(a => x.B.filter(u => x.d(u).at === a).length); if (c.every(n => n === c[0])) return; const m = Math.max(...c), keep = [ALLAT[c.indexOf(m)], ALLAT[c.lastIndexOf(m)]]; for (const u of x.B) if (!keep.includes(x.d(u).at)) die(x, u); };
P.M01808 = x => { const E = x.A.filter(u => x.d(u).race === '에카마엘'), L = x.B.slice(0, E.length), n = L.length; if (!n) return; x.set(L, { ap: 0, hp: 1 }); x.status(E.slice(0, n), '데스', 2); };
P.M01811 = x => { const m = x.magics(x.foe)[0]; if (!m) return; const i = m.slot; x.foe.field[i] = null; x.foe.grave.push(m.card); x.putAt(x.foe, i, x.idOf('하울링피어', 'M')); many(x, '메리어플로', Math.min(room(x, x.me), x.B.length), 'U'); };
P.M01850 = x => { const take = Q => { const i = Q.grave.findLastIndex(c => c !== x.src && cd(x, c).t === 'M' && cd(x, c).n !== '깜짝시험'); return i < 0 ? null : Q.grave.splice(i, 1)[0]; }; for (const [Q, R] of [[x.me, x.foe], [x.foe, x.me]]) if (room(x, R)) { const c = take(Q); if (c) { x.putAt(R, end(R), c, { stun: true }); Q.nextSoul.t -= end(R); } } };
P.M01879 = x => { const h = x.hands(x.me)[0]; if (!h) return; const n = x.nlen(cd(x, h)), u = top(x.B.filter(v => x.len(v) === n), v => v.lv); if (!u) return; x.status([u], '표적', 2); if (u.lv <= 5 && !x.me.hand[0]) x.me.hand[0] = gainH(x, self(x), 1); };
P.M01883 = x => { const i = x.me.back.findIndex(L => cd(x, L).at === '대지'); if (i < 0) return; const ap = x.graveN(x.me, d => d.t === 'U'); x.me.grave.push(x.me.back.splice(i, 1)[0]); if (!room(x, x.me)) return; const b = x.turn % 10; let a = Math.trunc(x.turn / 10) % 10; if (a + b > 10) a = 10 - b; const u = born(x, x.me, next(x), '모래의형상화', { ap, dp: handU(x, x.me).length, hp: x.me.back.length + 1 }, { 대지: b }, a); if (u) x.status([u], '속박', 2); };
P.M01915 = x => { const a = x.hands(x.me)[0], b = x.hands(x.foe)[0], t1 = a && cd(x, a).t, t2 = b && cd(x, b).t, h = x.hands(x.me).find(c => cd(x, c).t === t2); if (h) toss(x, x.me, h); if (t1) for (const c of x.hands(x.foe).filter(c => cd(x, c).t === t1).slice(0, 2)) toss(x, x.foe, c); };
P.M01917 = x => { if (x.A.length >= 2) x.status(x.A.slice(0, 2), '합심', 3); };
P.M01918 = x => { if (x.B.length >= 2) x.status(x.B.slice(0, 2), '질투', 3); };

P.M01928 = x => { for (const Q of [x.me, x.foe]) { const L = alive2(Q), v = L.map(u => [u.lv, x.up(u)]).reverse(); L.forEach((u, i) => { const [n, up] = v[i]; x.paint(u, n); const at = x.d(u).at, c = Math.max(0, n - up); u.soulOv = { a: at && at !== '무' ? { [at]: c } : {}, t: n }; u.upd += up; }); } };
AFTER.M01976 = (x, old) => { const t = x.me.nextSoul.t; old(x); x.me.nextSoul.t = t; };
P.M01986 = x => { const n = x.B.length; for (const u of x.B) { const a = x.coins(u); x.coin([u], n); const d = x.coins(u) - a; if (d > 0) x.add([u], { hp: -d }); } const u = x.A[0]; if (u && n && [...x.hands(x.me), ...x.me.grave, ...x.magics(x.me).map(m => m.card)].some(c => cd(x, c).n === '전투혼란')) x.add([u], { dp: n }); };
P.M02017 = x => { const u = x.A.find(v => ['트윙클', '빛바람용병단'].includes(x.d(v).aff)), p = u ? x.raw(u, 'ap') : 0; const m = p > 0 ? x.magics(x.foe).find(c => (c.lv || 0) <= p) : null; if (m) { const n = x.nlen(cd(x, m.card)); x.moveTo(m, x.foe, 9, true); x.pool(x.B.slice(0, 2), n + p, DH); return; } if (x.srcLv() > 1 && x.handEmpty(x.me)) { const h = self(x); setH(h, { a: {}, t: 1 }, 1); x.addHand(x.me, h); } };
P.M02027 = x => { const c = {}; for (const d of [...handU(x, x.me).map(h => cd(x, h)), ...x.A.map(u => x.d(u))]) c[d.race] = (c[d.race] || 0) + 1; const m = Math.max(0, ...Object.values(c)); if (!m || c.고블린 !== m) return; const t = x.me.soul.t; let k = t + 1; if (k <= 0) return; for (const g of [...x.me.grave]) { if (!room(x, x.me)) break; const d = cd(x, g); if (d.t !== 'U' || d.race !== '고블린' || g === x.src || lvH(x, g) > k) continue; k -= lvH(x, g); x.ungrave(g); x.putAt(x.me, end(x.me), g); } x.me.soul.t = Math.max(0, t - (t + 1 - k)); };
P.M02036 = x => { if (x.A.length !== 1) return; stop(x.B.length === 2 ? x.B : x.A); };
P.M02038 = x => { const g = x.A.find(u => x.d(u).race === '자이언트'); if (!g) return; let n = x.raw(g, 'ap'); const o = x.A.find(u => u !== g && u.lv <= g.lv); if (o) { n += x.raw(o, 'hp'); die(x, o); } if (n > 0) x.pool(x.B.slice(0, 2), n, DH); };
P.M02045 = x => { const f = d => d.race === '스켈톤', h = handU(x, x.me).filter(c => f(cd(x, c))).length, n = h + x.A.filter(u => f(x.d(u))).length; if (n) x.dmg(x.B.slice(0, 6 - h), n, DH); };
P.M02057 = x => { const u = x.A.find(v => has(x, v, '장비')); if (!u || !x.handEmpty(x.foe)) return; if (u.item) { x.me.grave.push(x.takeOff(u)); } const n = x.st(u, 'ap'), c = x.handTo(u, x.foe); if (!c) return; ncs(x, c); if (n > 0) for (const h of handU(x, x.foe)) { if (handBase(x, h).hp <= n && !/[★▲]/.test((cd(x, h).st || '').split('/')[2] || '')) toss(x, x.foe, h); else (h.hm = h.hm || []).push({ s: 'hp', d: -n, perm: true }); } };
P.M02073 = x => { const n = Math.min(room(x, x.me), 2 * x.B.length), all = x.A.length && x.A.every(u => x.skill(u) === '치명공격'); for (let i = 0; i < n; i++) { const u = x.putAt(x.me, next(x), x.idOf('천년구렁이', 'U')); if (u && all) u.base = { ...u.base, ap: u.base.ap + 2 }; } };
P.M02092 = x => { const h = handU(x, x.me).find(c => cd(x, c).race === '슬라임'); if (!h) return; const n = lvH(x, h); toss(x, x.me, h); for (let i = Math.min(n, room(x, x.me)); i > 0; i--) { const u = x.putAt(x.me, next(x), x.idOf('트윈슬라임', 'U')); if (u) { x.status([u], '행운', 3); x.status([u], '중급불안정', 3); } } };
P.M02095 = x => { if (!room(x, x.me)) return; const G = [...x.foe.grave].reverse(), ok = c => cd(x, c).t === 'U' && (cd(x, c).eq || []).includes('야수') && lvH(x, c) >= 4, F = G.filter(ok); if (!F.length) return; const m = Math.min(...F.map(c => lvH(x, c))), k = F.findIndex(c => lvH(x, c) === m), b = G.slice(k).find(ok); if (!b) return; x.ungrave(b); const u = x.putAt(x.me, end(x.me), b); if (u) x.me.nextSoul.t -= x.own(u); };   // 원작은 'n번째 야수'의 번호를 소각장 위치로 씀
P.M02097 = x => { const h = x.hands(x.me).find(c => cd(x, c).t === 'I'); if (!h) return; const n = x.nlen(cd(x, h)); toss(x, x.me, h); const k = Math.min(n, x.me.grave.length); x.me.grave.splice(0, k); x.dmg(x.B.slice(0, 2), k + n); };
P.M02098 = x => { const f = d => d.race === '휴먼', u = x.A.find(v => f(x.d(v))), h = handU(x, x.me).find(c => f(cd(x, c))); if (!u || !h) return; const n = x.raw(u, 'dp') + handBase(x, h).ap; if (n > 0) x.pool(x.B, n); if (room(x, x.foe)) x.putAt(x.foe, end(x.foe), x.takeHand(x.me, h), { stun: true }); };

// ---------- 6. 세 번째 묶음 ----------
const upTurn = (u, n) => { n = Math.min(n, 10 - u.lv); if (n > 0) { u.updBack ??= u.upd || 0; u.lvBack ??= u.lv; u.upd = (u.upd || 0) + n; u.lv += n; } };   // 그 턴만 무소울(유지비) 레벨 증가
// 그 턴만 레벨 n 감소(1까지): 무소울부터, 그다음 유소울
const lvDown = (x, u, n) => { n = Math.min(n, u.lv - 1); if (n <= 0) return 0; const up = x.up(u), d = Math.min(n, up); u.lvBack ??= u.lv; u.updBack ??= u.upd || 0; u.upd = (u.upd || 0) - d; u.lv -= n; const c = x.colors(u); let r = n - d; if (r > 0 && Object.keys(c).length) { u.soulBack = u.soulBack || { v: u.soulOv }; for (const a of Object.keys(c)) { const q = Math.min(r, c[a]); c[a] -= q; r -= q; } u.soulOv = { a: c, t: u.lv }; } return n; };
// 방어 쪽 특수기술 이름(나머지는 공격 쪽)
// DEFSK는 data/def-skills.js
// 카드에는 일반공격·속성 이름만 적혔지만 원작에서 특수기술로 세는 유닛(공격/방어)
const HIDA = new Set('U06495 U07967 U07968 U07969 U07970 U07971 U07972 U07973 U08359 U08360 U08361 U08362 U08363 U08364 U08365 U08387 U08388 U08389 U08390 U08391 U03303 U06071 U06072 U06075 U06079 U06080 U06081 U06082 U06084 U06106 U06107 U06108 U06109 U06110 U06111 U06112 U06353 U06355 U06356 U06357 U06358 U06359 U06360 U06361 U06362 U06363 U06364 U06365 U06366 U06417 U06418 U06419 U06420 U06421 U06422 U06423 U06490 U06491 U06496 U06514 U06876 U06877 U06878 U06879 U06880 U06881 U06882 U07025 U07029 U07066 U07657 U07658 U07659 U07660 U07661 U07662 U07663 U08299 U08300 U08301 U08302 U08303 U08304 U08305 U08308 U08309 U08310 U08312 U08313 U08337 U08338 U08339 U08340 U08342 U08343 U08380 U08381 U08382 U08383 U08384 U08385 U08386 U08392 U08394 U08403 U08404 U08405 U08406 U08407 U08408 U08409 U08439 U08440 U08441 U08442 U08443 U08444 U08445 U08453 U08454 U08470 U08471 U08472 U08473 U08474 U08475 U08476 U08505 U08506 U08507 U08508 U08509 U08510 U08511 U08512 U08513 U08561 U08599 U08601 U08602 U08608 U08623 U08630'.split(' ')), HIDD = new Set('U03336 U03339 U04196 U05644 U05651 U05658 U05665 U05672 U05679 U05686 U05714 U05721 U05728 U05735 U05742 U05749 U05756 U06237 U06512 U06637 U06641 U06645 U06649 U06653 U06657 U06661 U07095 U07096 U07097 U07098 U07099 U07100 U07101 U07161 U07203 U07204 U07205 U07206 U07207 U07208 U07209 U07271 U07629 U07630 U07631 U07632 U07633 U07634 U07635 U07704 U08166 U08167 U08168 U08169 U08170 U08171 U08172 U08306 U08307 U08311 U08341 U08344 U08393 U08395 U08396 U08397 U08398 U08399 U08400 U08401 U08402 U08417 U08446 U08447 U08448 U08449 U08450 U08451 U08452 U08504 U08540 U08541 U08542 U08543 U08544 U08545 U08546 U08554 U08555 U08556 U08557 U08558 U08559 U08560 U08562 U08563 U08564 U08566 U08582 U08583 U08584 U08585 U08586 U08587 U08588 U08598 U08600 U08603 U08604 U08605 U08606 U08607 U08618 U08619 U08620 U08621 U08622 U08624 U08625 U08626 U08627 U08628 U08629 U08631 U08640 U08642 U08672 U08299 U08300 U08301 U08302 U08303 U08304 U08305 U08308 U08309 U08310 U08312 U08313 U08337 U08338 U08339 U08340 U08342 U08343 U08380 U08381 U08382 U08383 U08384 U08385 U08386 U08392 U08394 U08403 U08404 U08405 U08406 U08407 U08408 U08409 U08439 U08440 U08441 U08442 U08443 U08444 U08445 U08453 U08454 U08470 U08471 U08472 U08473 U08474 U08475 U08476 U08485 U08506 U08507 U08508 U08509 U08510 U08511 U08512 U08513 U08561 U08599 U08601 U08602 U08608 U08610 U08623 U08630 U08643 U08644 U08645 U08646 U08647 U08648 U08649 U08650 U08651 U08652 U08653 U08654 U08655 U08656 U08664 U08665 U08666 U08667 U08668 U08669 U08670'.split(' '));
const skills = (x, u) => (x.skill(u) || '').split('/').map(s => s.replace(/공격기술$/, '공격'));
const hasK = (x, u, n) => skills(x, u).includes(n);
// 카드 글로는 기술이 있어 보이지만 원작 자료에는 공격기술(NOA)·방어기술(NOD) 칸이 비어 있는 유닛
const NOA = new Set('U08485 U00428 U00672 U01468 U02723 U02724 U02727 U02731 U02733 U03177 U03336 U03339 U04045 U04047 U04048 U04049 U04050 U04101 U04102 U04103 U04104 U04106 U04107 U04109 U04110 U04111 U04196 U04677 U04883 U04884 U05644 U05651 U05658 U05665 U05672 U05679 U05686 U05714 U05721 U05728 U05735 U05742 U05749 U05756 U05767 U05773 U05778 U05808 U05809 U05813 U05814 U05868 U06512 U06594 U06905 U06906 U06907 U06908 U06909 U06910 U06911 U06987 U07039 U07065 U07703 U08671'.split(' ')), NOD = new Set('U03790 U04112 U04685 U04686 U06495 U06635 U06639 U06643 U06647 U06651 U06655 U06659 U07160 U07284 U07718 U07719 U07720 U07721 U07722 U07723 U07724'.split(' '));
const bare = u => !u.gsk && !u.sealed && !u.xsk?.length && !(u.item && !u.item.noSkill), skId = u => u.skillCard || (u.card || u).id;
const atkSk = (x, u) => { if (!u.gsk && !u.sealed && HIDA.has(skId(u))) return true; if (bare(u) && NOA.has(skId(u))) return false; return skills(x, u).some(s => s && s !== '일반공격' && s !== '포밍트랜스' && !DEFSK.has(s) && !ALLAT.includes(s)); };
const defSk = (x, u) => { if (!u.gsk && !u.sealed && HIDD.has(skId(u))) return true; if (bare(u) && NOD.has(skId(u))) return false; return skills(x, u).some(s => DEFSK.has(s)); };
const nameN = (x, L, n) => L.filter(c => cd(x, c).n === n).length;
const apCut = (x, L, n) => { if (n > 0) x.add(L, { ap: u => -Math.max(0, Math.min(n, x.raw(u, 'ap'))) }); };
P.M02105 = x => { const n = x.B.length; if (!n || !room(x, x.foe)) return; const H = handU(x, x.foe); if (!H.length) return; const h = n % 2 ? H.reduce((m, c) => (lvH(x, c) < lvH(x, m) ? c : m)) : H.reduce((m, c) => (lvH(x, c) > lvH(x, m) ? c : m)), k = lvH(x, h), B = x.B; x.putAt(x.foe, end(x.foe), x.takeHand(x.foe, h)); const e = B.find(u => u.lv <= k); if (e) die(x, e); };
P.M02112 = x => { const n = Math.abs((x.me.soul.a.물 || 0) - Math.max(0, x.foe.soul.t)), k = x.B.length; if (k && n) x.dmg(x.B.slice(0, 2), Math.ceil(n / k), DH); x.me.soul.a.물 = 0; };
P.M02124 = x => { const a = x.A.at(-1), b = x.B.at(-1); if (!a) return; x.status([a], '속박', 1); if (b) { x.status([b], '속박', 1); if (room(x, x.me)) x.moveTo(b, x.me, next(x)); } };
P.M02126 = x => { const n = 6 - x.hands(x.me).length; if (n > 0) { const L = x.A.filter(u => plain(x, u) && (x.colors(u).빛 || 0) > 0); x.add(L, { ap: n, hp: n }); x.status(L, '정화', 1); } };
P.M02129 = x => { const h = x.hands(x.me).find(c => cd(x, c).at === '암흑'); if (!h) return; const n = lvH(x, h); if (n <= 0 || !room(x, x.me)) return; toss(x, x.me, h); const k = x.me.grave.filter(c => c.id === 'M02128').length, id = ['U00163', 'U03012', 'U02074', 'U02623', 'U03899'][Math.min(4, k)]; for (let i = Math.min(n, room(x, x.me)); i > 0; i--) x.putAt(x.me, end(x.me), id); };
P.M02157 = x => { const a = x.A.length, b = x.B.length; if (a < b) return; x.phys(x.B.slice(0, a), a + 1); turnGain(x, x.me, b, '금속'); };
P.M02168 = x => { const k = nameN(x, [...x.hands(x.me), ...x.me.grave], '블러드플레임') + 1; x.status(x.A.filter(u => x.d(u).race === '데몬').slice(0, k + 1), '중급분노', k); };
P.M02190 = x => { const h = handU(x, x.me).find(c => cd(x, c).at === '빛'); if (h) { const n = handBase(x, h).dp + 1; toss(x, x.me, h); if (n > 0) x.dmg(x.B, n, DH); } const e = handU(x, x.foe)[0]; if (e) { const n = handBase(x, e).dp; toss(x, x.foe, e); apCut(x, alive2(x.me), n); } };
P.M02191 = x => { const n = x.hands(x.me).length, L = [...x.A.map(u => x.d(u)), ...handU(x, x.me).map(h => cd(x, h))]; let k = n - 1; if (L.length && L.every(d => d.race === '좀비')) k++; if (k <= 0) return; for (let i = Math.min(6 - n, room(x, x.me)); i > 0; i--) { const u = x.putAt(x.me, next(x), 'U00004'); if (u) u.base = { ...u.base, ap: k, hp: k }; } };
P.M02192 = x => { const a = x.A.find(u => x.d(u).at === '암흑'), f = x.A[0]; if (!a || x.len(a) !== x.B.length) return; for (const u of x.B) x.morphTo(u, f.card.id); };
P.M02193 = x => { const t = u => x.raw(u, 'ap') + x.raw(u, 'dp') + x.raw(u, 'hp'); for (let i = Math.max(x.A.length, x.B.length); i > 0; i--) { const a = nth(x, x.me, i), b = nth(x, x.foe, i); if (!a || !b) continue; const d = t(a) - t(b); if (d > 0) x.add([b], { hp: -d }); else if (d < 0) x.add([a], { hp: d }); } };

P.M02127 = x => { const h = handU(x, x.me).find(c => cd(x, c).aff === '스튜던트'); if (!h || !room(x, x.me)) return; const n = x.nlen(cd(x, h)), c = { id: h.id, k: x.S.uid++, made: true }; setH(c, { a: {}, t: n }, n); const u = x.putAt(x.me, next(x), c); if (u) { u.base = { ...u.base, ap: n, hp: n }; u.upd = -(x.card(u.card).up || 0) + (u.handUp || 0); } };
P.M02130 = x => { const n = x.A.length; if (!n) return; for (const u of x.B) lvDown(x, u, n); for (const u of x.A) upTurn(u, n); x.grant(x.A, '강한공포공격'); };
P.M02139 = x => { const L = x.me.back[0]; if (!L || !room(x, x.me)) return; const p = L.prodOv || cd(x, L).prod || { a: {} }, n = Math.min(room(x, x.me), p.a?.숲 || 0); if (n <= 0) return; many(x, '나무귀신', n, 'U'); x.me.back.shift(); x.me.grave.push(L); };
P.M02186 = x => { const a = x.A.at(-1), b = x.B.at(-1); if (!a || !b) return; const p = a.lv, q = b.lv; let k = 0; if (x.handEmpty(x.me)) { const c = x.handTo(b, x.me); if (c) { ncs0(x, c); k++; } } if (x.handEmpty(x.foe)) { const c = x.handTo(a, x.foe); if (c) { ncs0(x, c); k++; } } const n = Math.abs(p - q); if (n && k === 2) x.add(alive2(x.me), { ap: n, hp: n }); };

const paintDown = (x, u, n) => { let k = 0; while (k < n && u.lv > 1) { const c = x.colors(u), a = ALLAT.find(q => (c[q] || 0) > 0); if (!a) break; u.lvBack ??= u.lv; u.soulBack = u.soulBack || { v: u.soulOv }; const up = x.up(u); c[a]--; u.lv--; u.soulOv = { a: c, t: u.lv }; k++; } return k; };   // 그 턴만 유소울 감소
const minH = (x, Q) => handU(x, Q).reduce((m, h) => (!m || lvH(x, h) < lvH(x, m) ? h : m), null);
const lowU = L => L.reduce((m, u) => (!m || u.lv < m.lv ? u : m), null);
const selfHand = (x, n, at) => { if (x.handEmpty(x.me)) x.addHand(x.me, gainH(x, self(x), n, at)); };
P.M02212 = x => { const [a, b] = x.B; if (a && b && (x.d(a).race === x.d(b).race && x.d(a).race !== '없음' || x.d(a).aff === x.d(b).aff && x.d(a).aff !== '없음')) { x.handTo(a, x.foe); x.handTo(b, x.foe); return; } if (x.srcLv() < 4) selfHand(x, 1); };
P.M02214 = x => { const a = top(x.B, u => u.lv), b = lowU(x.B); if (!a) return; for (const u of a === b ? [a] : [b, a]) { x.status([u], '중급저주', 3); x.status([u], '중급블라인드', 3); } };
P.M02215 = x => { const u = x.A[0]; if (u) { upLv(x, u, x.len(u)); x.grant([u], '기선제압'); x.add([u], { ap: 1, hp: 1 }); } for (const v of [x.B[1], x.B[0]]) if (v) { const cut=Math.min(x.len(v),x.colored(v),Math.max(0,v.lv-1));
    const extra=cut-paintDown(x,v,cut);
    if(extra>0){
      v.lvBack??=v.lv; v.soulBack??={v:v.soulOv};
      v.lv-=extra; v.soulOv={a:x.colors(v),t:v.lv}; v.upNcs=true;
    } x.grant([v], '솔감소'); } };
P.M02222 = x => { const n = sum(x.magics(x.me), m => m.lv || 0) + (x.magics(x.me).some(m => m.slot === x.mslot) ? 0 : x.srcLv()); const L = x.B.filter(u => u.lv > n); x.set(L, { ap: n, dp: n, hp: n }); };
P.M02236 = x => { const B = x.B; if (B.length < 3) return; for (const u of [B.at(-1), B[0]]) x.morphTo(u, x.idOf('패러사이트웜', 'U')); x.status(B.slice(1, -1), '피어', 3); };
P.M02240 = x => { const u = x.A.find(v => x.d(v).race === '일루젼'); if (!u) return; let k = nameN(x, [...x.hands(x.me), ...x.me.grave], '리마인딩') + nameN(x, [...x.hands(x.me), ...x.me.grave], '환상의얼음성'); const n = Math.min(7, handU(x, x.me).filter(h => cd(x, h).race === '일루젼').length + (x.coinN(u, 'ap') || 0)); if (n > 0) for (const v of x.B.slice(0, k)) x.dmg([v], n, DH); x.me.grave = x.me.grave.filter(c => cd(x, c).n !== '리마인딩' || c === x.src); };
P.M02243 = x => { const n = x.A.filter(u => x.d(u).race === '페어리').length; if (!n) return; const k = nameN(x, [...x.hands(x.me), ...x.me.grave], '소울트위스트') + 2; for (const v of x.B.slice(0, k)) x.dmg([v], n + (v.st || []).length, DH); };
P.M02245 = x => { for (const u of x.B) { const a = x.me.field[u.slot]; if (a?.kind !== 'U') continue; const h = x.raw(a, 'hp'), d = a.lv - x.raw(u, 'dp'); x.add([u], d > 0 ? { ap: -h, hp: -d } : { ap: -h }); } };
P.M02249 = x => { const k = nameN(x, [...x.hands(x.me), ...x.me.grave], '샌드블레싱') + 1, n = x.A.filter(u => x.d(u).aff === '샌드').length; for (const v of x.B.slice(0, k)) x.dmg([v], n + x.len(v)); };
P.M02256 = x => { const u = x.A.find(v => x.colored(v) && x.own(v) > 0), h = handU(x, x.me).find(c => lvH(x, c) <= 6 && x.handColored(c) > 0); if (!u || !h || cd(x, h).at === x.d(u).at) return; const c = u.card, n = u.lv, v = x.tradeHand(u, x.me, h); if (v) { const d = Math.abs(n - v.lv); if (d) (c.hm = c.hm || []).push({ s: 'ap', d }, { s: 'hp', d }); } };
P.M02282 = x => { const a = x.A.find(u => x.d(u).race === '엔젤'); if (!a || !x.handTo(a, x.me)) return; const b = lowU(x.B); if (!b) return; x.status([b], '속박', 1); if (room(x, x.me)) x.moveTo(b, x.me, next(x)); };
P.M02289 = x => { const f = u => x.d(u).race === '엔젤', n0 = x.A.filter(f).length, n = n0 + (x.me.soul.t >= 2 ? 1 : 0); if (n) x.add(x.B, { ap: -n, hp: -n }); const u = x.A.find(v => f(v) && v.lv <= 5); if (u && room(x, x.me) && (x.d(u).dp ?? 0) < 50) x.putAt(x.me, end(x.me), { ...u.card, k: x.S.uid++, made: true }); };
P.M02303 = x => { const u = x.A[0], n = x.B.length; if (!u) return; x.status([u], '아이언실드', 3); if (n) x.add([u], { dp: -n }); x.status(x.B.slice(0, 1), '하급저주', 3); };
P.M02314 = x => { const L = x.me.field.slice(0, end(x.me) - 1).filter(c => c && c.slot !== x.mslot); let n = L.length; x.kill(L); const E = x.foe.field.filter(Boolean).slice(0, n); if (E.length) x.kill(E); };
P.M02319 = x => { const f = c => 'ME'.includes(cd(x, c).t), A = x.hands(x.me).filter(f), M = x.hands(x.foe).find(c => cd(x, c).t === 'M'), E = x.hands(x.foe).find(c => cd(x, c).t === 'E'), n = A.length + x.hands(x.foe).filter(f).length; if (!n) return; for (const [Q, L] of [[x.me, A], [x.foe, [M, E].filter(Boolean)]]) for (const h of L) { Q.hand[Q.hand.indexOf(h)] = ncs(x, newCard(x, x.idOf('폭풍우', 'M'))); Q.grave.push(h); } turnGain(x, x.me, n, '물'); };
P.M02327 = x => { const a = x.A[0], b = x.B[0]; if (!a || !b) return; const n = (x.coinN(a, 'dp') || 0) + x.len(b); if (n) x.pool(x.B.slice(0, 2), n); };

P.M02213 = x => { const L = x.B.filter(u => u.lv <= 6), t = top(L, u => x.raw(u, 'dp')); const two = x.A.length >= 2; stop(x.A.slice(0, 2)); if (!t || !two || x.me.grave.length < t.lv) return; const n = t.lv; if (room(x, x.me)) { x.status([t], '데스', 1); x.moveTo(t, x.me, end(x.me)); } drop(x.me, n); };

P.M02348 = x => { const I = x.hands(x.me).filter(h => cd(x, h).t === 'I'), U = handU(x, x.foe).filter(h => !h.gear), n = Math.min(I.length, U.length, room(x, x.me)); for (let i = 0; i < n; i++) { const it = takeOut(x.me, I[i]), u = x.putAt(x.me, end(x.me), { ...U[i], k: x.S.uid++, made: true }); if (u) x.equip(u, it.id); } };
P.M02350 = x => { const Q = x.foe, L = Q.hand.map((h, i) => (h && 'UM'.includes(cd(x, h).t) ? i : -1)).filter(i => i >= 0), F = x.me.field.filter(c => c && c.slot !== x.mslot); for (let k = 0; k < Math.min(L.length, F.length); k++) { const i = L[k], h = Q.hand[i], c = F[k]; if (c.kind === 'U' && cd(x, h).t === 'U') { x.tradeHand(c, Q, h); } else { const at = c.slot, k0 = c.card; if (c.item) k0.gear = c.item.id; x.me.field[at] = null; Q.hand[i] = k0; x.putAt(x.me, at, h); } if (Q.hand[i]) ncs0(x, Q.hand[i]); } };
P.M02355 = x => { const c = x.hands(x.me).find(h => cd(x, h).at === '암흑'); if (c) { const n = x.nlen(cd(x, c)); toss(x, x.me, c); const u = x.putAt(x.me, next(x), setHc(newCard(x, 'U02624'), { a: { 암흑: n }, t: n }, n)); if (u) { u.base = { ...u.base, ap: n, hp: n }; u.upd = -(x.card(u.card).up || 0) + (u.handUp || 0); x.status([u], '데스', 1); } } if (x.srcLv() < 4) selfHand(x, 1); };
P.M02359 = x => { const n = x.S.turn % 10, Q = x.foe; if (n > 0 && Q.grave.length >= n) { drop(Q, n); x.dmg(x.B.slice(0, 1), n); } const L = x.me.back[0]; if (!L || x.srcLv() >= x.nlen(cd(x, L)) || !x.handEmpty(x.me)) return; selfHand(x, 1, '불'); x.me.back.shift(); x.me.grave.push(L); };
P.M02362 = x => { for (const u of [...x.A, ...x.B]) { const df = defSk(x, u); if (atkSk(x, u)) x.status([u], '하급분노', 2); if (df) x.status([u], '테디어스', 2); } };
P.M02368 = x => { const h = x.hands(x.foe).find(c => 'ME'.includes(cd(x, c).t)); if (h && sum(Object.values((h.costOv || cd(x, h).cost || {}).a || {}), v => v) <= x.srcLv()) return void toss(x, x.foe, h); if (x.srcLv() < 5) selfHand(x, 1, '금속'); if (h) gainH(x, h, 1); };
P.M02369 = x => { const n = x.A.filter(u => hasK(x, u, '약화공격')).length, L = x.B.slice(0, x.me.hand.filter(h => !h).length); if (n) x.add(L, { ap: -n, dp: -n }); x.grant(L, '노화공격'); };
P.M02376 = x => { for (const u of x.A.filter(v => hasK(x, v, '흡혈공격'))) { x.add([u], { ap: 1, dp: 1, hp: 1 }); x.status([u], '뱀피릭', 2); } };
P.M02382 = x => { const t = top(x.A, u => u.lv); if (!t || t.slot < 1) return; x.status([t], '하급빙결', 3); const B = x.B; x.status(B.slice(0, 1), '상급빙결', 2); if (B.length > 1) x.status(B.slice(-1), '상급빙결', 2); };
P.M02394 = x => { const [a, b] = x.A; if (!b) return; stop([a, b]); if (!room(x, x.foe)) return; const e = x.B.at(-1); if (!e) return; const n = e.lv, at = x.d(e).at; if (x.handEmpty(x.me)) x.handTo(e, x.me);   /* 핸드가 꽉 차 못 옮겨도 소울은 생김(원작 0x681179) */ x.me.nextSoul.a[at] = (x.me.nextSoul.a[at] || 0) + n; x.foe.nextSoul.t += n; };
P.M02398 = x => { const f = d => d.aff === '루나틱', n = x.A.filter(u => f(x.d(u))).length; if (n) for (const v of x.B.slice(0, n + 1)) x.dmg([v], n * 2, DH); if (x.A.every(u => f(x.d(u))) && handU(x, x.me).every(h => f(cd(x, h)))) stN(x, x.A, 2, '광폭화', 2); };
P.M02401 = x => { const f = d => d.aff === '길단', A = x.A; if (A.length < 2 || !A.every(u => f(x.d(u))) || !handU(x, x.me).every(h => f(cd(x, h)))) return; const n = Math.min(25, x.len(A[0]) * x.coins(A.at(-1))); if (n > 0) x.pool(x.B, n); };
P.M02406 = x => { let s = 0; for (const u of x.A) { const v = hasK(x, u, '흡혈공격') ? 1 : hasK(x, u, '흡혈확산') ? 2 : hasK(x, u, '강한흡혈') ? 3 : 0; if (v) { x.add([u], { ap: v, hp: v }); s += 2 * v; } } if (s) x.pool(x.B, s, DH); };
P.M02407 = x => { const u = x.A.find(v => x.d(v).aff === '네크로멘서'); if (!u) return; const n = x.up(u); const lv = u.lv, c = { ...x.colors(u) }; c.암흑 = (c.암흑 || 0) + n; if (!x.handEmpty(x.me)) { u.soulOv = { a: c, t: lv }; u.upd = (u.upd || 0) - n; many(x, '스켈톤', n, 'U', 0); return; } const h = x.handTo(u, x.me); if (h) setH(h, { a: c, t: lv }, lv); many(x, '스켈톤', n, 'U', 0); };
P.M02408 = x => { const n = x.me.field.filter(Boolean).length, B = x.me.back; if (n > B.length) return; for (let i = 0; i < n; i++) { const [L] = B.splice(Math.min(i, B.length - 1), 1); if (L) x.me.grave.push(L); } for (let i = end(x.me); i < 5; i++) { const u = x.putAt(x.me, i, 'U00658', { stun: false }); if (u) { u.base = { ...u.base, hp: i }; u.card.baseOv = { ...(u.card.baseOv || {}), hp: i }; } } };
P.M02417 = x => { const lv = x.srcLv(); let k = 0; for (const u of x.B.slice(0, x.A.filter(v => x.eq(v, '장비')).length + 1)) { const d = lv - x.raw(u, 'dp'); if (d <= 0) continue; if (d >= x.raw(u, 'hp')) k++; x.add([u], { hp: -d }); } const h = x.me.hand[0]; if (!h) return; const v = Math.max(1, lv - k); x.me.grave.push(h); x.me.hand[0] = setHc(self(x), { a: { 금속: v }, t: v }, v); };
P.M02420 = x => { const u = x.A[0]; if (!u || !room(x, x.foe)) return; const n = x.colors(u).대지 || 0; if (x.d(u).aff === '사막왕국') x.status([u], '속박', 2); x.moveTo(u, x.foe, end(x.foe)); if (n) { x.add(alive2(x.foe).slice(0, 3), { ap: -n, dp: -n, hp: -n }); turnGain(x, x.me, n); } };

P.M02342 = x => { const L = x.foe.back.at(-1); if (!L) return; const p = L.prodOv || cd(x, L).prod || {}; x.dropLands(x.foe, l => l === L, 1); x.foe.lp += (p.t || 0) * 2; };
P.M02390 = x => { const n = x.hands(x.me).filter(c => GEM.has(cd(x, c).n)).length; if (!x.A.length) return; if (n) turnGain(x, x.me, n * x.A.length, '금속'); x.me.lp += 1; };

AFTER.M02372 = (x, old) => { const h = x.hands(x.me).find(c => cd(x, c).t === 'M'), b = x.me.grave.length; old(x); if (h) x.me.grave = x.me.grave.filter(c => c !== h); };

P.M02210 = x => { const u = x.A[0]; if (!u || !room(x, x.foe)) return; x.moveTo(u, x.foe, end(x.foe), true); x.status([u], '누명', 3); x.status([u], '잠입', 3); };
P.M02294 = x => { const t = top(x.B, u => u.kills || 0); if (t) for (const n of ['잠입', '광폭화', '누명']) x.status([t], n, 3); };
AFTER.M02380 = (x, old) => { const e = x.B[0], a = x.A[0]; if (e && (atkSk(x, e) || defSk(x, e))) { if (a) old(x); else if (x.srcLv() < 3) selfHand(x, 1, '불'); return; } if (x.srcLv() < 3) selfHand(x, 1, '불'); };
P.M02424 = x => { const L = handU(x, x.me).filter(h => cd(x, h).race === '유니콘'), s = { ap: 0, dp: 0, hp: 0 }; for (const h of L) { const b = handBase(x, h); for (const k in s) s[k] += b[k]; toss(x, x.me, h); } const n = L.length; if (s.hp <= 0 || !room(x, x.me)) return; const u = x.putAt(x.me, end(x.me), setHc(newCard(x, 'U05000'), { a: {}, t: n }, n)); if (u) { u.raceOv = '없음'; u.affOv = '없음'; u.base = { ...u.base, ...s }; u.upd = n - (x.card(u.card).up || 0) + (u.handUp || 0); } };
P.M02426 = x => { const n = Math.min(room(x, x.me) * 2, x.me.grave.length); if (n <= 0) return; drop(x.me, n); many(x, '라이프드레인', Math.ceil(n / 2), 'M'); };
P.M02431 = x => { const n = x.A.filter(u => x.d(u).race === '데몬').length; if (n) for (const u of [...x.B].reverse()) x.status([u], '데모닉', 3); };   // 원작은 수를 세지 않고 적 필드 전체에 검
P.M02435 = x => { const f = d => d.at === '숲', H = x.hands(x.me), n = H.length; if (!x.A.every(u => f(x.d(u))) || !handU(x, x.me).every(h => f(cd(x, h)))) return; for (const u of x.A.filter(v => v.lv <= 3)) { u.lvBack ??= u.lv; u.updBack ??= u.upd || 0; u.soulBack = u.soulBack || { v: u.soulOv }; u.upd = (u.upd || 0) - x.up(u); u.lv = n; u.soulOv = { a: { 숲: n }, t: n }; if (n) x.add([u], { ap: n === 6 ? 1 : 6 - n }); } };
AFTER.M02439 = (x, old) => { if (room(x, x.me) > 0 && x.hands(x.me).length) old(x); };
P.M02444 = x => { const u = x.A.find(v => x.d(v).at === '빛'), m = x.magics(x.foe)[0]; if (!u || !m) return; stop([u]); if (room(x, x.me)) x.putAt(x.me, next(x), { ...m.card, k: x.S.uid++, made: true }); };
P.M02447 = x => { const L = x.me.back.filter(l => cd(x, l).at === '암흑').slice(0, 2); if (L.length < 2) return; x.me.back = x.me.back.filter(l => !L.includes(l)); x.me.grave.push(...L); const n = x.foe.back.length; let at = end(x.me); if (at <= x.mslot) at = x.mslot + 1; for (const c of ['하프데드바디', '시체인간', '하이브좀비', '억척스런좀비']) { if (!room(x, x.me)) break; const u = x.putAt(x.me, at++, x.idOf(c, 'U')); if (u && par(u.lv, n)) stop([u]); } };
P.M02450 = x => { const u = x.A[0]; if (!u || x.d(u).at !== '불' || u.lv < 3 ) return; if (!x.handEmpty(x.me)) { x.vanish([u]); return; } const n = x.raw(u, 'ap') + x.raw(u, 'dp'), k = x.foe.hand.filter(h => !h).length + 1; const h = x.handTo(u, x.me); if (h) { const g = h.gear ? x.gearStats(h.gear) : {}; (h.hm = h.hm || []).push({ s: 'ap', set: -(g.ap || 0) }, { s: 'dp', set: -(g.dp || 0) }); } if (n > 0) x.pool(x.B.slice(0, k), n, DH); };
P.M02465 = x => { const t = x.B.find(u => u.item && cd(x, u.item).n === '연체도서장부'); if (t) { x.status([t], '속박', 1); if (room(x, x.me)) x.moveTo(t, x.me, next(x)); return; } const u = x.B[0]; if (!u) return; x.equip(u, 'I00882'); if (x.srcLv() <= x.S.turn % 10) selfHand(x, 1, '빛'); };
P.M02475 = x => { const a = x.A.find(u => !u.acted && !x.stun(u)), t = lowU(x.B); if (!a || !t) return; const n = Math.ceil(t.lv / 2); if (x.me.grave.length < n) return; drop(x.me, n); die(x, a); const v = lowU(x.B); if (v && room(x, x.me)) x.moveTo(v, x.me, next(x)); };
P.M02480 = x => { const A = x.A, n = A.length; if (!n) return; const s = k => Math.trunc((sum(A, u => x.raw(u, k)) + n - 1) / n); x.set(A, { ap: s('ap'), dp: s('dp'), hp: s('hp') }); };
P.M02496 = x => { const u = x.B.find(v => v.acted || x.stun(v)); if (u && room(x, x.me)) { x.moveTo(u, x.me, end(x.me)); u.acted = false; return; } if (x.handEmpty(x.me)) x.addHand(x.me, newCard(x, 'U03899')); };
AFTER.M02498 = (x, old) => { const a = x.hands(x.me)[0], b = x.hands(x.foe)[0]; old(x); if (a && b) { x.me.grave.push(a); x.foe.grave.push(b); } };
P.M02501 = x => { const G = ['I00469', 'I00470', 'I00471', 'I00472', 'I00473', 'I00866'], e = x.A.length && x.A.every(u => x.d(u).race === '드워프') ? 2 : 0; for (const u of x.B.filter(v => !v.item)) { const it = G[(100000 + +u.card.id.slice(1) + u.slot * 4) % 6]; x.equip(u, it); x.dmg([u], x.nlen(cd(x, { id: it })) - 1 + e, DH); } };
AFTER.M02524 = (x, old) => { const e = x.B[0]; if (e && e.lv <= x.me.grave.length) old(x); };

P.M02464 = x => { const a = x.A.find(u => u.lv >= 3 && x.d(u).aff === '샌드'); if (!a || !x.handEmpty(x.me)) return; const n = x.up(a), lv = a.lv, c = { ...x.colors(a) }, h = x.handTo(a, x.me); if (!h) return; setH(h, { a: c, t: lv - 1 }, lv - 1); let at = next(x); for (const m of ['모래회오리', '모래지옥', '샌드레이브', '샌드트랩'].slice(0, n)) { if (!room(x, x.me)) break; x.putAt(x.me, at++, x.idOf(m, 'M')); } };
P.M02508 = x => { const u = x.A.find(v => hasK(x, v, '자폭공격')); if (!u) return; const n = room(x, x.me), m = 5 - x.foe.field.filter(Boolean).length; x.grantOwn([u], '연쇄폭발', true, Infinity); if (n) x.add([u], { ap: n, hp: n }); if (m) u.mods.push({ s: 'rate', d: m * 0.05, until: 'turn' }); };

P.M02534 = x => { const h = x.hands(x.me)[0]; if (h) { x.me.hand[x.me.hand.indexOf(h)] = newCard(x, 'I01136'); x.me.grave.push(h); } const fire = id => (x.S.effects?.[id] || []).some(r => r[3] === 'grant_skill' && /화염공격/.test(r[4])) || cd(x, { id }).n === '폭탄화살'; let n = 0; for (const c of x.hands(x.me)) { const d = cd(x, c); if (d.t === 'I' && fire(c.id) || d.t === 'U' && c.gear && fire(c.gear.id || c.gear)) n++; } for (const u of x.A) if (u.item && fire(u.item.id)) n++; n = Math.min(8, n * 2); if (n) x.phys(x.B.slice(0, 3), n); };
P.M02533 = x => { const n = x.me.grave.filter(c => GEM.has(cd(x, c).n)).length, h = x.hands(x.me).length, k = Math.floor((7 - h) / 2); if (!n || !room(x, x.me)) return; born(x, x.me, end(x.me), '스켈톤머천트', { ap: n, dp: 1, hp: n }, { 암흑: k }, h); };
P.M02567 = x => { const n = 1 + x.A.filter(u => u.item).length; if (n > 1) for (const u of x.B) x.dmg([u], n, DH); if (n > 1 && x.handEmpty(x.me)) x.addHand(x.me, setHc(newCard(x, 'I00291'), { a: {}, t: 2 }, 2)); };
P.M02571 = x => { const n = x.A.filter(u => x.d(u).race === '유니콘').length; if (!n) return; if (n <= 3) { if (!room(x, x.me)) return; x.putAt(x.me, n === 3 ? end(x.me) : next(x), n === 3 ? 'M00507' : 'M00340'); } if ((x.me.soul.a.빛 || 0) >= 2) selfHand(x, 0); };
P.M02580 = x => { const n = x.srcLv(); if (x.B[0]) x.add([x.B[0]], { hp: -n }); for (let i = 0; i < n; i++) x.me.grave.push(newCard(x, 'L00001')); if (n < 3 && room(x, x.me) >= 2) selfHand(x, 1, '암흑'); };
P.M02588 = x => { const f = u => !(u.st || []).length; for (const u of x.A) if (f(u)) x.status([u], '질식', 3); for (const u of x.B) if (f(u)) x.status([u], '질식', 3); else if (u.st.some(s => s.name === '질식')) x.add([u], { ap: -2, dp: -2, hp: -2 }); };
P.M02589 = x => { const k = x.A.filter(u => x.d(u).at === '숲').length, lv = x.srcLv(), n = Math.abs(lv - 6); if (!k || !n) return; for (const u of x.B.slice(0, k + 1)) x.dmg([u], n, DH); if ((x.me.soul.a.숲 || 0) <= 0 || lv < 3 || !room(x, x.me)) return; const c = self(x), t = lv - 1, a = { ...(c.costOv || cd(x, c).cost).a }; if (a.숲) a.숲--; x.putAt(x.me, end(x.me), setHc(c, { a, t }, t), { stun: true }); };
AFTER.M02590 = (x, old) => { const h = handU(x, x.me).find(c => (cd(x, c).eq || []).includes('야수')); old(x); const i = h ? x.me.grave.findLastIndex(c => c.id === h.id) : -1; if (i >= 0) x.me.grave.splice(i, 1); };
P.M02592 = x => { const t = top(x.B, u => u.lv), B = x.B; if (!t) return; const n = x.up(t); if (n <= 0) return; for (const u of B.length > 1 ? [B[0], B.at(-1)] : B) x.dmg([u], n, DH); };
P.M02598 = x => { const A = x.A; if (A.length < 2 || !A.every(u => x.d(u).at === '빛')) return; for (const u of [...A, ...x.B]) if (x.raw(u, 'ap') >= 5) x.add([u], { hp: -u.lv }); };
P.M02618 = x => { const A = x.A, B = x.B; for (let i = 0; i < Math.min(A.length, B.length); i++) { const a = x.coins(A[i]), b = x.coins(B[i]), n = Math.abs(a - b); if (n) x.add([a > b ? A[i] : B[i]], { hp: -n }); } };
P.M02621 = x => { const m = x.magics(x.foe)[0]; if (!m || x.A.filter(u => x.d(u).aff === '트윙클').length < 2) return; const n = m.lv + 1; x.add(x.A, { ap: n, hp: n }); };
P.M02655 = x => { const i = x.me.grave.findLastIndex(c => cd(x, c).t === 'U' && cd(x, c).race === '비스트'); if (i < 0) return; const [c] = x.me.grave.splice(i, 1), u = x.putAt(x.me, end(x.me), c), n = u ? x.up(u) : cd(x, c).up || 0; if (n) x.add(alive2(x.me), { ap: n }); };
P.M02670 = x => { const u = x.A[0]; if (u) { x.status([u], '만취', 1); for (const v of [x.B[1], x.B[0]]) if (v) x.status([v], '만취', 2); } const n = x.me.soul.t; if (n > 0 && x.me.back.length < 10) { x.me.back.push(newCard(x, 'L00072')); x.me.soul.t = 0; } };
P.M02682 = x => { const f = d => d.aff === '루나틱'; if (!x.A.length || !x.A.every(u => f(x.d(u)))) return; const t = lowU(x.B); if (!t || !room(x, x.me)) return; x.status([t], '속박', 1); x.status([t], '광폭화', 1); x.moveTo(t, x.me, next(x)); t.acted = false; };

P.M02297 = x => { const A = x.A; if (!A.length) return; x.status(A, '질식', 2); if (!room(x, x.me)) return; const n = sum(x.A, u => u.lv), i = x.me.grave.findLastIndex(c => c !== x.src && cd(x, c).t === 'U' && lvH(x, c) <= n); if (i >= 0) x.putAt(x.me, end(x.me), x.me.grave.splice(i, 1)[0]); };
P.M02590 = x => { const h = handU(x, x.me).find(c => (cd(x, c).eq || []).includes('야수')); if (!h) return; const n = lvH(x, h); gone(takeOut(x.me, h)); const mk = () => { const c = newCard(x, 'U05581'); c.hm = [{ s: 'hp', set: n, perm: true }]; return c; }; if (x.handEmpty(x.me)) x.addHand(x.me, mk()); if (room(x, x.me)) { const u = x.putAt(x.me, end(x.me), mk()); if (u) u.base = { ...u.base, hp: n }; } };
P.M02704 = x => { const n = x.me.soul.a.숲 || 0; if (n <= 0) return; x.pool(x.B.slice(0, 2), n); const i = x.me.back.findIndex(L => cd(x, L).lp === 1); if (i >= 0) x.me.back[i] = newCard(x, 'L00072'); };
P.M02707 = x => { const n = sum(x.A.filter(u => x.d(u).aff === '노블'), u => x.up(u)); for (const u of x.B) if (u.lv === n) x.morphTo(u, 'U00142'); };
P.M02719 = x => { const n = x.me.back.filter(L => cd(x, L).at === '대지').length + x.A.filter(u => x.d(u).aff === '샌드').length, T = ['와판야', '샌드웜']; if (n) x.pool([...x.B].reverse(), n); for (const u of x.A) if (T.includes(x.d(u).n)) { permM(x, u, { ap: 1, hp: 1 }); x.resetTurn(u); } for (const h of handU(x, x.me)) if (T.includes(cd(x, h).n)) (h.hm = h.hm || []).push({ s: 'ap', d: 1, perm: true }, { s: 'hp', d: 1, perm: true }); };
P.M02722 = x => { const g = x.me.back.filter(L => cd(x, L).n === '묘지').length, n = g + x.A.filter(u => x.d(u).race === '좀비').length; if (n <= 0 || !room(x, x.me)) return; const u = x.putAt(x.me, end(x.me), 'U00004'); if (u) u.base = { ...u.base, ap: n, hp: n }; let k = Math.ceil(g / 2); x.me.back.forEach((L, i) => { if (k > 0 && cd(x, L).n === '묘지') { x.me.back[i] = newCard(x, 'L00005'); x.me.grave.push(L); k--; } }); };
P.M02726 = x => { const n = x.me.back.filter(L => cd(x, L).at === '불' && cd(x, L).n.includes('지옥')).length; if (n && x.B[0]) x.dmg([x.B[0]], n); };
P.M02730 = x => { const a = x.A.find(u => x.d(u).race === '페어리'); if (!a) return; const t = x.B.find(u => u.lv === a.lv); if (!t) return; x.status([t], '속박', 1); if (room(x, x.me)) x.moveTo(t, x.me, next(x)); };
P.M02732 = x => { const h = handU(x, x.me)[0]; if (!h || !(cd(x, h).eq || []).includes('야수')) return; const n = x.handUp(h) + 1, f = u => x.eq(u, '야수'), m = x.A.filter(u => f(u) && x.d(u).at === '숲').length; x.add(x.A.filter(f).slice(0, m), { ap: n }); };
P.M02734 = x => { if (!x.A.length || !x.A.every(u => ['브로커', '콜렉터'].includes(x.d(u).aff))) return; const h = handU(x, x.me)[0]; if (!h) return; const n = lvH(x, h), sp = () => newCard(x, 'I00401'); x.me.hand[x.me.hand.indexOf(gone(h))] = sp(); let k = 0; x.foe.hand.forEach((c, i) => { if (c && lvH(x, c) === n) { gone(c); x.foe.hand[i] = sp(); k++; } }); while (k-- > 0) x.me.grave.push(sp()); };
P.M02759 = x => { const u = x.A.find(v => hasRevenge(x, v));   /* 에크로바의 리벤지는 다른 기술(원작) */ if (!u) return; const n = u.lv; die(x, u); for (const v of x.B) if (v.lv <= n) die(x, v); };
P.M02768 = x => { const f = u => atkSk(x, u) || defSk(x, u), L = x.B.filter(f), n = L.length; if (!n) return; x.add(L, { ap: -n }); const a = x.A.find(u => x.d(u).at === '대지'); if (a) x.add([a], { ap: n, hp: n }); };
P.M02780 = x => { const n = x.A.filter(u => x.d(u).race === '엘프').length; if (n) x.status(x.B.slice(0, n + 1), '엘븐송', 2); };
P.M02785 = x => { const c = n => x.me.back.filter(L => cd(x, L).n === n).length, n = c('모래언덕') + c('깊은동굴'); let k = 0; while (room(x, x.me)) { const u = x.putAt(x.me, end(x.me), 'U03040'); if (!u) break; u.base = { ...u.base, ap: n }; k++; } k = Math.ceil(k / 2); x.me.back.forEach((L, i) => { if (k > 0 && ((L.prodOv || cd(x, L).prod || {}).t || 0) === 1) { x.me.back[i] = newCard(x, 'L00074'); x.me.grave.push(L); k--; } }); };
P.M02788 = x => { const L = x.A.filter(u => x.d(u).race === '버드').slice(0, 1); if (!L.length) return; let n = 0; for (const u of L) { const up = x.up(u), own = x.colored(u), at = x.d(u).at; u.upd = own - (x.card(u.card).up || 0) + (u.handUp || 0); u.soulOv = { a: { [at]: up }, t: u.lv }; u.card.costOv = { a: { [at]: up }, t: u.lv }; n = own; } if (n > 0) for (const v of x.B.slice(0, 3)) x.dmg([v], n, DH); };
P.M02800 = x => { const n = x.A.filter(u => x.eq(u, '야수')).length; if (n) for (const v of x.B.slice(0, 2)) x.set([v], { hp: Math.trunc(x.raw(v, 'hp') / n) }); };
P.M02807 = x => { const f = u => x.d(u).aff === '사막왕국', T = x.A.filter(f), h = T.filter(u => x.d(u).race === '휴먼').length; if (!h) return; x.add(x.B.slice(0, T.length - h + 1), { ap: -3 }); x.grant(x.B.slice(0, h + 1), '혼란공격'); };
P.M02808 = x => { const L = x.A.filter(u => x.d(u).race === '자이언트'); if (!L.length) return; const t = top(x.B, u => u.lv); if (t) x.status([t], '추락', 2); x.status(L, '하급강화', 2); };
P.M02809 = x => { const f = u => atkSk(x, u) || defSk(x, u), n = x.A.filter(u => !f(u)).length; if (n) x.add(x.B.filter(f), { ap: -n, hp: -n }); };
P.M02812 = x => { const u = x.A[0]; if (u) { const d = x.raw(u, 'dp'), t = x.B.find(v => x.raw(v, 'dp') === d); if (t && room(x, x.me)) { t.affOv = '클레제스츄악'; t.card.affOv = '클레제스츄악'; const dis = x.me.field[u.slot + 1]; die(x, u); x.moveTo(t, x.me, u.slot + 1); if (dis?.acted) t.acted = true; }   /* 발동 중인 이 마법 자리에 끼어들면 행동불능(원작) */ } for (const n of ['위험한결심', '끔찍한결말']) { const h = x.hands(x.me).find(c => cd(x, c).n === n && lvH(x, c) > 1); if (h) lessH(x, h); } };
P.M02813 = x => { const n = Math.min(11, x.me.soul.a.불 || 0); if (n <= 0) return; x.pool([...x.B].reverse(), n, ['hp']); x.me.soul.a.불 = 0; };
P.M02814 = x => { const M = x.hands(x.foe).filter(c => cd(x, c).t === 'M'), n = Math.min(M.length, room(x, x.foe), x.A.filter(u => x.d(u).at === '물').length); for (const h of M.slice(0, n)) x.putAt(x.foe, 0, takeOut(x.foe, h)); };

P.M02762 = x => { for (const u of x.A) { if (x.d(u).aff === '트윙클') continue; u.affOv = '트윙클'; u.card.affOv = '트윙클'; const n = x.raw(u, 'ap'), t = x.B.at(-1); if (t && n > 0) x.addT([t], { ap: -n }, 'n_turns:1'); } };
P.M02767 = x => { const L = x.A.filter(u => x.d(u).at === '금속' && x.eq(u, '장비')).slice(0, x.me.soul.a.금속 || 0); for (const u of L) { const i = u.slot; x.morphTo(u, 'U01361'); const v = x.me.field[i]; if (v?.kind === 'U') stLater(x, v, '금욕', 1); } };
P.M02811 = x => { for (const h of handU(x, x.me)) if (cd(x, h).aff === '마법학교') h.gsk = { name: '범인지목', rows: [], atk: true, left: 1, src: null, from: 'M02811' }; const i = x.me.grave.findLastIndex(c => cd(x, c).n === '수사진행'); if (i >= 0) { x.me.grave.splice(i, 1); if (x.handEmpty(x.me)) x.addHand(x.me, newCard(x, 'M02811')); } };

P.M02816 = x => { const a = handU(x, x.me)[0], b = top(handU(x, x.foe), h => lvH(x, h)); if (!a || !b || !room(x, x.me) || !room(x, x.foe)) return; takeOut(x.me, a); takeOut(x.foe, b); x.putAt(x.me, end(x.me), b); x.putAt(x.foe, end(x.foe), a); };
P.M02819 = x => { const A = x.A; if (!A.length) return; const k = A.filter(u => x.d(u).at === '암흑').length, all = A.every(u => EP12.has(u.card.id) && x.d(u).at === '암흑'); x.add(A, { ap: -1, hp: -1 }); if (!k) return; for (const u of x.B) x.dmg([u], k + 1 + (all ? 1 : 0), DH); };
P.M02828 = x => { const n = x.foe.hand[3] ? 2 : 3; for (const u of x.B.slice(0, 3)) x.dmg([u], n, DH); };
P.M02832 = x => { const n = x.B.length - x.me.field.filter(Boolean).length; if (n <= 0) return; const L = x.B.slice(-n); x.vanish(L.reverse()); let k = Math.ceil(L.length / 2); for (const h of x.hands(x.me)) if (k > 0 && cd(x, h).aff === '오나라') { gone(takeOut(x.me, h)); k--; } x.me.life += 1; };
P.M02833 = x => { const n = Math.min(x.handEmpty(x.me), x.A.filter(u => x.d(u).aff === '오나라').length); if (n <= 0) return; for (let i = 0, k = n; i < x.me.grave.length && k > 0;) if (cd(x, x.me.grave[i]).t === 'U' && x.me.grave[i] !== x.src) { x.addHand(x.me, x.me.grave.splice(i, 1)[0]); k--; } else i++; const h = x.hands(x.me).find(c => cd(x, c).n === '손오의기상'); if (h) lessH(x, h); };
P.M02836 = x => { const n = x.B.length + 1, L = x.A.filter(u => x.d(u).aff === '촉나라'); if (L.length) x.add(L, x.A.length > 2 ? { ap: n, hp: n } : { hp: n }); const h = x.hands(x.me).find(c => cd(x, c).n === '읍참마속'); if (h) setH(h, { a: { [cd(x, h).at]: 1 }, t: 1 }, 1); };
P.M02842 = x => { const n = x.A.filter(u => x.d(u).aff === '군웅').length, k = x.B.length; for (const u of x.B) if (x.raw(u, 'dp') < n) x.set([u], { hp: Math.trunc(x.raw(u, 'hp') / k) }); const h = x.hands(x.me).find(c => cd(x, c).n === '경국지색'); if (h) setH(h, { a: { [cd(x, h).at]: 1 }, t: 1 }, 1); };
P.M02844 = x => { const n = Math.min(5, x.me.back.filter(L => cd(x, L).n === '곤륜').length + x.A.filter(u => x.d(u).aff === '오나라').length); if (n > 0) for (const u of x.B) if (['ap', 'dp', 'hp'].some(k => '▲★'.includes(symOf(u, k) || 'x'))) permM(x, u, { ap: -n, hp: -n }); };
P.M02848 = x => { const G = x.me.grave, n0 = G.length; x.me.grave = G.filter(c => cd(x, c).n !== '스켈톤스크림'); const n = n0 - x.me.grave.length; if (!n) return; for (const u of x.A) if (u.lv < n) gearUp(x, u, 'I00296'); const t = x.B.find(u => u.lv > n); if (t) gearUp(x, t, 'I00001'); };
P.M02867 = x => { const a = x.A.find(u => x.d(u).race === '유니콘'); if (a) for (const u of x.B) if (u.lv > a.lv) x.status([u], '감전', x.has(u, '감전') ? 4 : 2); };
P.M02875 = x => { const t = lowU(x.B); if (!t) return; x.status([t], '속박', 1); if (!room(x, x.me)) return; x.moveTo(t, x.me, end(x.me)); t.acted = false; if (t.lv > 3) x.add(alive2(x.me).filter(u => u !== t), { ap: -2, hp: -2 }); };
P.M02886 = x => { let v = 0, n = 0; for (const u of x.A) if (x.d(u).race === '엘레멘탈') { const m = (u.coinEff || u.coin)?.ap; if (m && m.n) { v += m.per || 1; n += m.n; } } const [a, b] = x.B; if (b && n > 0) x.phys([b], n); if (a && v) x.add([a], { hp: -v }); };
P.M02890 = x => { const n = x.A.filter(u => x.eq(u, '장비')).length; if (!n) return; let k = 0; for (const h of x.hands(x.foe)) if (lvH(x, h) === n) { toss(x, x.foe, h); k++; } while (k-- > 0 && x.handEmpty(x.me)) x.addHand(x.me, newCard(x, 'U02285')); };
P.M02900 = x => { const B = x.me.back, f = L => cd(x, L).n === '모래언덕', n = B.filter(f).length, i = B.findLastIndex(L => !f(L)); if (i >= 0) { const L = B[i]; B[i] = newCard(x, 'L00026'); x.me.grave.push(L); } if (n && x.B[0]) x.add([x.B[0]], { hp: -n }); };
P.M02906 = x => { const f = d => d.race === '터틀', D = [...x.A.map(u => x.d(u)), ...handU(x, x.me).map(h => cd(x, h))], all = D.length > 0 && D.every(f); let n = Math.floor(Math.max(0, x.me.soul.a.물 || 0) / 4) + (all ? 1 : 0); while (n-- > 0 && room(x, x.me)) { const u = x.putAt(x.me, next(x), 'U05694'); if (u && all) permM(x, u, { ap: 1, hp: 1 }); } for (const a of ALLAT) x.me.soul.a[a] = 0; };
P.M02907 = x => { const u = x.B.find(v => v.lv <= 2); if (!u) return; const n = u.lv; if (x.handEmpty(x.me)) { const h = x.handTo(u, x.me); if (h) { ncs0(x, h); (h.hm = h.hm || []).push({ s: 'ap', d: 1 }, { s: 'dp', d: 1 }, { s: 'hp', d: 1 }); } } else x.vanish([u]); turnGain(x, x.me, n, '숲'); x.foe.nextSoul.t -= n; };
P.M02910 = x => { if (!x.A.every(u => x.d(u).race === '엔젤' || x.d(u).aff === '마르힐라')) return; const wreck = (Q, m) => { x.S.players[Q.i].field[m.slot] = null; Q.grave.push(m.card); }; const e = x.magics(x.foe)[0]; if (e) wreck(x.foe, e); let s = 0; for (const m of x.magics(x.me).filter(m => m.slot !== x.mslot)) { s += m.lv; wreck(x.me, m); } for (let i = s > 4 ? 2 : s > 0 ? 1 : 0; i > 0 && room(x, x.me); i--) x.putAt(x.me, end(x.me), 'U02570'); };
AFTER.M02913 = (x, old) => { if (x.A.some(u => x.d(u).race === '머메이드')) old(x); };
P.M02919 = x => { const h = handU(x, x.me)[0]; if (!h) return; toss(x, x.me, h); let b = -1; for (let i = x.foe.grave.length - 1; i >= 0; i--) { const c = x.foe.grave[i]; if (cd(x, c).t === 'U' && (b < 0 || lvH(x, c) > lvH(x, x.foe.grave[b]))) b = i; } if (b >= 0 && room(x, x.me)) x.putAt(x.me, end(x.me), x.foe.grave.splice(b, 1)[0]); };
P.M02922 = x => { const h = x.hands(x.me).find(c => cd(x, c).t === 'I'); if (h) { x.me.hand[x.me.hand.indexOf(gone(h))] = newCard(x, 'I00321'); x.me.grave.push(h); } x.phys(x.B.slice(0, x.handEmpty(x.me)), h ? 5 : 3); };
P.M02937 = x => { const k = x.A.filter(u => x.d(u).aff === '노블').length, n = x.hands(x.foe).length - 1; for (const u of x.B) if (u.card.id !== 'U00142') { if (n > 0) x.dmg([u], n, DH); } else if (k && room(x, x.me) && !u.item) { x.equip(u, k > 2 ? 'I00263' : 'I00669'); u.affOv = '노블'; u.card.affOv = '노블'; x.moveTo(u, x.me, end(x.me)); } };
P.M02948 = x => { const u = x.A[0]; if (!u) return; x.add([u], { ap: -x.hands(x.me).length }); const n = Math.abs(x.raw(u, 'ap')), [a, b] = x.B; if (a) x.set([a], { hp: n }); if (b && x.A.every(v => x.d(v).aff === '칭고르')) x.grant([b], '자폭공격'); };
P.M02951 = x => { const u = x.B.find(v => x.own(v) > 3); if (u) return void die(x, u); const t = top(x.B, v => v.lv); if (!t || !x.handEmpty(x.me)) return; addSoul(x, t, 1); selfHand(x, 1); };

P.M02952 = x => { const L = x.hands(x.me).filter(h => cd(x, h).t === 'L'); let n = L.length; for (const h of L) toss(x, x.me, h); if (!n) return; if (sum(x.A.filter(u => x.d(u).race === '엔젤'), u => u.lv) > 5 && x.me.back.length < 10) x.me.back.push(newCard(x, 'L00037')); for (const u of x.B.slice(-n).reverse()) x.morphTo(u, 'U00548'); };
P.M02961 = x => { const n = x.hands(x.me).filter(h => cd(x, h).at === '물').length; for (const u of x.B) if (x.own(u) === n) { x.add([u], { ap: -2, hp: -2 }); x.grant([u], '일반공격'); } };
P.M02962 = x => { const A = x.A, v = A.length < 4 ? 3 : 1; A.forEach((u, i) => { const w = x.d(u).race === '웜' ? 1 : 0; x.add([u], { ap: v + w, hp: (i === 3 ? 1 : 3) + w }); }); };
P.M02971 = x => { const u = x.A.find(v => x.d(v).race === '아바타'); if (!u) return; die(x, u); const i = x.me.back.findLastIndex(L => ((L.prodOv || cd(x, L).prod || {}).t || 0) === 1); if (i >= 0) { x.me.grave.push(x.me.back[i]); x.me.back[i] = newCard(x, 'L00092'); } };
P.M02986 = x => { const f = d => d.aff === '리빙', h = x.hands(x.me).find(c => f(cd(x, c))); if (!h) return; const n = Math.min(4, x.nlen(cd(x, h))); toss(x, x.me, h); const all = x.A.length > 0 && x.A.every(u => f(x.d(u))) && handU(x, x.me).every(c => f(cd(x, c))), u = x.A.find(v => f(x.d(v))); if (u) permM(x, u, { ap: n, hp: n }); if (all) x.add(x.B, { ap: -Math.ceil(n / 2), hp: -Math.ceil(n / 2) }); };
P.M02994 = x => { const b = u => ['비슐로', '비슬로'].includes(x.d(u).aff), n = x.A.filter(u => b(u) && x.d(u).race !== '드래곤').length; if (!n) return; for (const u of x.B.slice(0, 2)) permM(x, u, { ap: -n, hp: -n }); const d = x.A.find(u => b(u) && x.d(u).race === '드래곤'); if (d) permM(x, d, { ap: n, hp: n }); };
P.M02995 = x => { const D = [...x.A.map(u => x.d(u)), ...handU(x, x.me).map(h => cd(x, h))].filter(d => ['비슐로', '비슬로'].includes(d.aff)), c = L => D.filter(d => (d.eq || []).some(e => L.includes(e))).length, [a, b] = x.B, m = c(['장비', '마법']), k = c(['야수', '만능']); if (a && m) x.add([a], { ap: -m, hp: -m }); if (b && k) x.add([b], { ap: -k, hp: -k }); };
AFTER.M02999 = (x, old) => { if (x.A.some(u => x.d(u).race === '호드')) old(x); };
P.M03001 = x => { const n = x.foe.hand.filter(h => !h).length; for (const u of x.A.slice(0, 2)) { if (n) x.add([u], { ap: n, hp: n }); if (n && x.d(u).race === '애니멀') permM(x, u, { ap: n, hp: n }); u.raceOv = '크리처'; u.card.raceOv = '크리처'; } };
P.M03002 = x => { const f = u => x.d(u).aff === '사막왕국', all = x.A.length > 0 && x.A.every(f); for (const u of x.B) { const n = Math.abs(u.lv - 2 * x.up(u)) + 1 + (all ? 1 : 0); x.add([u], { ap: -n, hp: -n }); } x.add(x.A.filter(f), { ap: 2 }); };
P.M03005 = x => { for (const u of x.A.slice(0, 2)) { if (x.d(u).aff === '빛바람용병단' && !u.item) x.equip(u, 'I00331'); u.affOv = '빛바람용병단'; u.card.affOv = '빛바람용병단'; x.status([u], '중급생명회복', 3); } };
P.M03012 = x => { const cut = (u, k) => { const v = x.raw(u, k) - 2; u.mods.push({ s: k, set: v, until: 'turn', src: x.src.id }); if (k === 'hp') u.dmg = 0; u.mods.push({ s: 'sym:' + k, sym: '▼', v, until: 'turn', src: x.src.id }); }; for (const u of x.B) { const a = atkSk(x, u), d = defSk(x, u); if (a) cut(u, 'ap'); if (d) { cut(u, 'dp'); cut(u, 'hp'); } } };
P.M03028 = x => { const v = room(x, x.me); for (let i = 0; i < v; i++) { if (x.me.grave.length < 3 || !room(x, x.me)) break; const u = x.putAt(x.me, next(x), setHc(newCard(x, 'U00114'), { a: { 암흑: Math.max(0, 4 - v) }, t: Math.max(4, v) }, Math.max(4, v))); if (u) { const n = Math.floor(v / 2); u.upd = v - (x.card(u.card).up || 0) + (u.handUp || 0); if (n) permM(x, u, { ap: n, hp: n }); } drop(x.me, 3); } };
P.M03029 = x => { const u = x.A[0]; if (!u || !room(x, x.me)) return; x.add([u], { hp: -3 }); const i = x.me.grave.findLastIndex(c => c !== x.src && cd(x, c).t === 'M' && cd(x, c).at === '불'); if (i >= 0) x.putAt(x.me, end(x.me), x.me.grave.splice(i, 1)[0], { stun: true }); };
P.M03033 = x => { const n = x.S.turn % 10; if (n) { for (const u of x.B) { const a = Math.min(n, Math.max(0, x.raw(u, 'ap'))), d = Math.min(n - a, Math.max(0, x.raw(u, 'dp'))); if (a) x.add([u], { ap: -a }); if (d) x.add([u], { dp: -d }); } const m = Math.floor(n / 2); if (m) x.add(x.B.slice(0, 2), { hp: -m }); } if (n > 5 || x.srcLv() < 3 || !room(x, x.me)) return; const c = self(x); lessH(x, c); x.putAt(x.me, end(x.me), c, { stun: true }); };
P.M03036 = x => { const z = u => x.d(u).race === '좀비', k = Math.max(0, ...x.A.filter(z).map(u => x.up(u))), e = x.B.find(z); if (e && x.handEmpty(x.me)) { const h = x.handTo(e, x.me); if (h) ncs(x, h); } for (const u of alive2(x.foe).slice(0, k)) { x.set([u], { ap: Math.trunc(x.raw(u, 'ap') / 2), dp: Math.trunc(x.raw(u, 'dp') / 2) }); u.atOv = u.card.atOv = '암흑'; u.raceOv = u.card.raceOv = '좀비'; } };
P.M03046 = x => { const a = x.A.filter(u => hasK(x, u, '돌진공격')).length, b = x.A.filter(u => hasK(x, u, '실드어택')).length, k = a + b; if (!k) return; const T = x.B.slice(0, k + 1); if (a && b) for (const u of T) x.dmg([u], 4, DH); else x.phys(T, 4); };
AFTER.M03053 = (x, old) => { const h = handU(x, x.foe).at(-1); if (!h) { if (x.handEmpty(x.me)) { const c = newCard(x, 'M00753'); lessH(x, c); x.addHand(x.me, c); } return; } gone(h); old(x); if (h) x.foe.grave = x.foe.grave.filter(c => c !== h); };

P.M03013 = x => { const lv = x.srcLv(); for (const h of handU(x, x.foe)) { const s = String(cd(x, h).st || '').split('/'); if (s[0]?.includes('▲') || s[1]?.includes('▲')) h.hadd = { ...h.hadd, ap: (h.hadd?.ap || 0) - 2, dp: (h.hadd?.dp || 0) - 2 }; } for (const u of x.B) if (symOf(u, 'ap') === '▲' || symOf(u, 'dp') === '▲') permM(x, u, { ap: -2, dp: -2 }); x.addT(x.A, { ap: lv, hp: lv }, 'n_turns:1'); if (!x.me.back.some(L => Object.values((L.prodOv || cd(x, L).prod || {}).a || {}).some(v => v > 0))) selfHand(x, 1); };
P.M03014 = x => { const plain0 = u => !atkSk(x, u) && !defSk(x, u), n = x.A.filter(plain0).length; if (!n) return; const T = x.B.slice(0, 2); x.add(T, { ap: -n - 1, hp: -n - 1 }); x.grant(T.filter(u => x.live(u)), '일반공격'); const h = handU(x, x.me).find(c => (cd(x, c).sk || '일반공격') === '일반공격' && !HIDA.has(c.id) && !HIDD.has(c.id)); if (h) (h.hm = h.hm || []).push({ s: 'ap', d: n, perm: true }, { s: 'hp', d: n, perm: true }); };
P.M03017 = x => { const L = x.B.filter(u => ['매료공격', '기술간파', '환상봉인', '순화능력'].some(s => hasK(x, u, s))); x.grantOwn(L, '혼란공격', true, Infinity); for (let i = 0; i < L.length && x.handEmpty(x.me); i++) x.addHand(x.me, newCard(x, 'M00077')); };

P.M03055 = x => { const e = x.me.hand.filter(h => !h).length; if (!e) return; const u = x.foe.field[e - 1]; if (!u || u.kind !== 'U' || u.item) return; x.equip(u, 'I00076'); const lv = cd(x, { id: 'I00076' }).lv; if (u.lv < lv) { x.status([u], '데스', 1); x.status([u], '하급석화', 1); } else if (u.lv === lv) stop([u]); else { const it = u.item, up = x.up(u), h = x.handTo(u, x.me); if (h) { ncs(x, h); x.setHandUp(h, up); if (it) { const G = x.S.players[u.owner].grave, i = G.lastIndexOf(it); if (i >= 0) G.splice(i, 1); h.gear = it.id; } } } };   // 낀 아이템과 유지비는 그대로(원작)
P.M03058 = x => { const f = c => cd(x, c).t === 'I', n = x.foe.grave.some(f) || x.hands(x.foe).some(h => f(h) || h.gear) || x.B.some(u => u.item) ? 1 : 2; for (const u of x.B.filter(v => x.raw(v, 'hp') >= 6).slice(0, n)) { x.status([u], '스턴', 1); x.status([u], '추락', 1); } };
P.M03059 = x => { const n = {}; for (const u of x.B) n[u.card.id] = (n[u.card.id] || 0) + 1; for (const u of x.B) if (n[u.card.id] >= 2 && !u.item) { x.equip(u, x.idOf('불길한돌', 'I')); if (x.live(u)) x.status([u], '중급중독', 2); } let k = x.me.grave.filter(c => c !== x.src && cd(x, c).n === '친구만들기').length; for (const u of x.A) { if (k <= 0) break; if (u.item) continue; const i = x.me.grave.findLastIndex(c => c.id === 'I00005'); if (i < 0) break; x.me.grave.splice(i, 1); x.equip(u, 'I00005'); k--; } };
P.M03083 = x => { const a = x.A.find(u => x.d(u).aff === '연합국'), t = x.B[0]; if (!a || !t) return; x.add([t], { hp: -x.raw(a, 'hp') }); const u = x.A[1]; if (u && x.d(u).aff === '연합국') { x.add([u], { ap: 3, hp: 3 }); x.status([u], '라이즈업', 3); } };
P.M03086 = x => { const A = x.A, m = Math.min(A.length, x.handEmpty(x.me)); if (!m) return; const L = A.slice(-m).reverse(), all = L.every(u => x.d(u).aff === '크룩스교국'); for (const u of L) { const h = x.handTo(u, x.me); if (!h) continue; h.hsym = { ...h.hsym, hp: '' }; const b = handBase(x, h), g = h.gear ? x.gearStats(h.gear) : {}; for (const k of ['ap', 'hp']) { const v = Math.trunc((b[k] + (g[k] || 0) + m - 1) / m) - (g[k] || 0); if (v !== b[k]) (h.hm = h.hm || []).push({ s: k, d: v - b[k] }); } } many(x, '매직인플렉션', m, 'M'); if (all && room(x, x.me)) x.putAt(x.me, end(x.me), self(x), { stun: true }); };
P.M03087 = x => { stN(x, x.A.filter(u => x.d(u).aff === '크룩스교국'), 2, '중급강화', 2); const n = x.A.filter(u => (u.st || []).length).length; if (n) x.add(x.B, { ap: -n, hp: -n }); };
AFTER.M03095 = (x, old) => { const keep = x.me.hand[0]; if (!keep) return void old(x); const n = x.back(x.me, '창공'); if (n) { x.add(x.A.slice(0, 2), { ap: n, hp: n }); x.add(x.B.slice(0, 2), { ap: -n, dp: -n }); } };
P.M03099 = x => { const n = x.me.deck.length % 10; if (n && n === x.hands(x.me).length) x.add(x.A, { ap: n, hp: n }); if (!x.handEmpty(x.me)) return; const i = x.me.grave.findLastIndex(c => cd(x, c).n === '동과서의만남'); if (i < 0) return; x.me.grave.splice(i, 1); selfHand(x, 1); };
P.M03100 = x => { const u = x.A[0]; if (u) x.grantOwn([u], '치명공격', true, Infinity); const f = c => c !== x.src && ['치명독분사', '스네이크폴링'].includes(cd(x, c).n); let hp = 0; if (x.me.grave.filter(f).length >= 2) { hp = 3; for (let k = 0; k < 2; k++) x.me.grave.splice(x.me.grave.findLastIndex(f), 1); } for (const v of x.A) if (v === u || hasK(x, v, '치명공격')) permM(x, v, hp ? { ap: 3, hp } : { ap: 3 }); };
AFTER.M03109 = (x, old) => { const at = next(x), before = new Set(x.me.field.filter(Boolean)); old(x); const N = x.me.field.filter(u => u && !before.has(u)), g = N.find(u => x.d(u).n === '샌드가고일'), b = N.find(u => x.d(u).n === '바위정령'); if (g && b && g.slot > b.slot) { const i = g.slot, j = b.slot; x.me.field[j] = g; x.me.field[i] = b; g.slot = j; b.slot = i; } };
AFTER.M03112 = (x, old) => { if (room(x, x.me)) old(x); };
P.M03136 = x => { const L = x.A.filter(u => x.d(u).aff === '헬시리온'); if (L.length) { addSoul(x, L[0], 1); stN(x, L, 3, '용맹', 3); } const h = x.hands(x.me).find(c => cd(x, c).n === '예상밖의습격'); if (h && lvH(x, h) > 2) lessH(x, h); };
P.M03138 = x => { if (!x.A.length || !x.A.every(u => x.d(u).race === '비스트')) return; const i = x.me.grave.findLastIndex(c => cd(x, c).n === '괴수퇴치'); if (i < 0) return; x.me.grave.splice(i, 1); for (const u of x.B.slice(0, 3)) { x.status([u], '위축', 3); if (x.live(u)) x.status([u], '중급중독', 3); } };
AFTER.M03152 = (x, old) => { old(x); for (const n of ['버닝혼', '광포화']) { const h = x.hands(x.me).find(c => cd(x, c).n === n && lvH(x, c) > 1); if (h) lessH(x, h); } };

P.M03165 = x => { if (!x.pureSoul('암흑')) return; const h = x.hands(x.me).find(c => cd(x, c).t === 'M'); if (!h) return; const n = Math.floor(lvH(x, h) / 2); toss(x, x.me, h); const t = x.B.find(u => x.raw(u, 'ap') + x.raw(u, 'dp') + x.raw(u, 'hp') >= 9); if (t) x.morphTo(t, x.idOf('아포칼리움', 'U')); many(x, '데스스웜', Math.min(n, room(x, x.me)), 'M'); };
P.M03166 = x => { if (!x.pureSoul('불')) return; const n = x.me.soul.a.불 || 0; if (n > 0) x.pool([...x.B].reverse(), n >= 9 ? Math.min(12, n) : n, n >= 9 ? DH : ['hp']); x.me.soul.a.불 = 0; };
P.M03197 = x => { if (room(x, x.me)) x.putAt(x.me, next(x), 'M00025'); const h = x.hands(x.me).find(c => cd(x, c).t !== 'L'); if (!h) return; const k = x.handEmpty(x.foe), c = newCard(x, 'M00025'), n = Math.max(1, lvH(x, c) - k), a = { ...(cd(x, c).cost || {}).a }; a.대지 = Math.max(0, (a.대지 || 0) - k); setH(c, { a, t: n }, n); x.me.hand[x.me.hand.indexOf(h)] = c; x.me.grave.push(gone(h)); };
P.M03212 = x => { const v = top(x.A.filter(u => x.d(u).race === '리자드'), u => x.up(u)); if (!v) return; const n = x.up(v), t = x.B[0]; if (t) { if (n) x.add([t], { hp: -n * 2 }); if (n > 0) { const a = { ...x.colors(v) }, at = x.d(v).at; a[at] = (a[at] || 0) + 1; v.soulOv = { a, t: v.lv }; v.card.costOv = { a: { ...a }, t: v.lv }; v.upd = (v.upd || 0) - 1; } } if (v.card.id === 'U03591') x.status([v], '유니온', 4); };
P.M03247 = x => { if (x.A.length && x.A.every(u => x.d(u).aff === '로그')) { const t = x.B.at(-1), a = x.A.at(-1), n = x.raw(a, 'ap') + 1; if (t && n > 0) x.dmg([t], n, DH); } const i = x.me.grave.findLastIndex(c => cd(x, c).n === '극적인탈출'); if (i < 0) return; x.me.grave.splice(i, 1); if (!room(x, x.me)) return; const c = newCard(x, 'U02229'); setH(c, { a: { [cd(x, c).at]: 1 }, t: 1 }, 1); const u = x.putAt(x.me, next(x), c); if (u) u.upd = -(x.card(u.card).up || 0) + (u.handUp || 0); };
P.M03249 = x => { const f = d => d.aff === '위자드', H = handU(x, x.me), A = x.A; if (!A.length || !A.every(u => f(x.d(u))) || !H.every(h => f(cd(x, h)))) return; const upH = x.handUp; const n = Math.ceil((sum(H, upH) + sum(A, u => x.up(u))) * 1.5); if (n) for (const u of x.B.slice(-2).reverse()) x.dmg([u], n); for (const h of H) if (upH(h) >= 3) reduceHandUp(x,h,1); };
P.M03255 = x => { const L = x.A.filter(u => x.d(u).aff === '사막왕국'); let n = sum(L, u => u.lv) + 2, k = 0; for (const u of [...L].reverse()) x.toDeck([u]); for (const u of x.B) { if (n <= 0) break; const h = x.raw(u, 'hp'); if (h <= 0) continue; if (n >= h) k++; const d = Math.min(n, h); n -= d; x.add([u], { hp: -d }); } const N = []; for (let i = 0; i < Math.min(2, k) && room(x, x.me); i++) { const u = x.putAt(x.me, end(x.me), x.idOf('낙타창병', 'U')); if (u) N.push(u); } const i = x.me.grave.findLastIndex(c => cd(x, c).n === '낙타의돌격'); if (i >= 0) { x.me.grave.splice(i, 1); for (const u of N) x.equip(u, x.idOf('사막용수통', 'I')); } };
P.M03259 = x => { if (!x.A.length) return; const k = x.A.filter(u => hasK(x, u, '화염공격') || hasK(x, u, '광분공격')).length; x.add(x.B.slice(0, k + 1), { hp: -4 }); if (!room(x, x.me) || !k) return; const f = c => cd(x, c).n === '퓨리라이드'; if (x.me.grave.filter(f).length < 2) return; for (let i = 0; i < 2; i++) x.me.grave.splice(x.me.grave.findLastIndex(f), 1); x.putAt(x.me, next(x), 'U04880'); };
P.M03262 = x => { if (!x.A.length) return; const f = d => d.aff === '블라토브', k = Math.floor((x.A.filter(u => f(x.d(u))).length + handU(x, x.me).filter(h => f(cd(x, h))).length) / 2), n = x.S.turn % 10; if (n) for (const u of x.B.slice(0, k)) x.dmg([u], n, DH); if (n <= 4) { if (x.handEmpty(x.me)) x.addHand(x.me, newCard(x, 'M03262')); } else if (n <= 7) { const u = x.A.find(v => !v.item); if (u) x.equip(u, 'I00737'); } };
AFTER.M03284 = (x, old) => { const D = [...x.A.map(u => x.d(u)), ...handU(x, x.me).map(h => cd(x, h))]; if (!D.length || !D.every(d => d.race === '비스트')) return; for (const u of x.A.slice(0, 2)) if (!u.item) x.equip(u, u.lv <= 2 ? 'I00028' : 'I00764'); const f = d => ['괴수협공', '괴수포효'].includes(d.n), i = x.me.grave.findLastIndex(c => f(cd(x, c))); if (i < 0) return; x.me.grave.splice(i, 1); const h = handU(x, x.me).find(c => cd(x, c).race === '비스트' && lvH(x, c) >= 2); if (h) x.me.hand[x.me.hand.indexOf(h)] = newCard(x, x.idOf('포가튼', 'U')); };
AFTER.M03287 = (x, old) => { if (x.hands(x.me).length) old(x); };
AFTER.M03290 = (x, old) => { if (x.hands(x.me).some(h => cd(x, h).t === 'I' && cd(x, h).at === '금속')) old(x); };

P.M03293 = x => { for (const u of x.B) if (['매료공격', '기술간파', '환상봉인', '순화능력', '석화공격'].some(s => hasK(x, u, s))) { x.status([u], '중급망각', 2); const n = Math.ceil((u.st || []).length / 2); x.add([u], { ap: -n, dp: -n, hp: -n }); } };
AFTER.M03309 = (x, old) => { const f = d => d.aff === '가드', H = handU(x, x.me); if (!H.length || !H.every(h => f(cd(x, h))) || !x.A.every(u => f(x.d(u)))) return; const a = handU(x, x.me)[0], b = handU(x, x.foe).at(-1); if (a && b) { gone(a); gone(b); } old(x); };
P.M03320 = x => { if (x.me.back.length < x.foe.back.length) { x.foe.lp -= 1; x.me.lp += 1; } };
P.M03325 = x => { const f = d => d.aff === '그레미어', D = [...x.A.map(u => x.d(u)), ...handU(x, x.me).map(h => cd(x, h))], t = D.length && D.every(f) ? 1 : 2, u = x.B.at(-1); if (!u) return; const n = Math.ceil(u.lv / 2), G = c => c !== x.src && cd(x, c).t === 'U'; if (x.me.grave.filter(G).length < n) return; for (let i = 0; i < n; i++) x.me.grave.splice(x.me.grave.findLastIndex(G), 1); const j = x.foe.grave.findLastIndex(c => cd(x, c).t === 'U'); if (j < 0) return; const [c] = x.foe.grave.splice(j, 1), at = u.slot, it = u.item; x.foe.field[at] = null; x.foe.grave.push(u.card); const v = x.putAt(x.foe, at, c, { stun: true }); if (!v) { if (it) x.foe.grave.push(it); return; } if (it) { if (v.item) x.foe.grave.push(it); else x.equip(v, it.id, { card: it }); } v.affOv = v.card.affOv = '그레미어'; x.status([v], '속박', t); stLater(x, v, '어둠의침식', t); };
P.M03334 = x => { const f = c => ['타운포탈', '리콜'].includes(cd(x, c).n), h = x.hands(x.me).find(f); if (h) { x.me.hand[x.me.hand.indexOf(gone(h))] = newCard(x, x.idOf('표류', 'M')); x.me.grave.push(h); } else { if (x.me.grave.filter(f).length < 2) return; for (let i = 0; i < 2; i++) x.me.grave.splice(x.me.grave.findLastIndex(f), 1); } for (const u of x.B.slice(0, 2)) { if (x.up(u) > 0) { const lv = u.lv - 1; u.card.costOv = { a: { ...x.colors(u) }, t: lv }; u.card.lvOv = lv; u.card.lvPerm = true; } x.toDeck([u]); } };
P.M03335 = x => { const L = x.me.back.find(l => cd(x, l).at === '숲'); if (!L) return; const p = L.prodOv || cd(x, L).prod || { a: {}, t: 0 }, n = p.t || 0; L.prodOv = { a: { ...p.a }, t: 0 }; if (n) for (const u of x.A) permM(x, u, { ap: n, hp: n }); const f = d => d.race === '플랜트'; if (!room(x, x.me) || !x.A.length || !x.A.every(u => f(x.d(u))) || !handU(x, x.me).every(h => f(cd(x, h)))) return; const u = x.A.find(v => !v.acted && !x.stun(v)); if (u) { const at = u.slot; x.me.field[at] = null; x.me.grave.push(u.card); if (u.item) x.me.grave.push(u.item); x.putAt(x.me, at, x.idOf('뿌리침투', 'M')); } };
P.M03348 = x => { x.me.soul.t += x.handEmpty(x.me); x.foe.soul.t += x.handEmpty(x.foe); if (x.me.soul.t === x.foe.soul.t) { const c = x.foe.field.find(Boolean); if (c) { if (c.kind === 'U') x.vanish([c]); else { x.foe.field[c.slot] = null; x.foe.grave.push(c.card); } } } const f = d => d.race === '스피릿'; if (!x.A.length || !x.A.every(u => f(x.d(u)))) return; const u = x.A[0]; if (x.up(u) > 0) { u.lv--; u.upd = (u.upd || 0) - 1; } const h = handU(x, x.me).find(c => f(cd(x, c))); if (h) reduceHandUp(x,h,1); };
P.M03351 = x => { const isL = h => cd(x, h).t === 'L', h = x.hands(x.foe).find(c => !isL(c)); if (h) { x.foe.hand[x.foe.hand.indexOf(gone(h))] = newCard(x, 'L00139'); x.foe.grave.push(h); } const n = x.hands(x.foe).filter(isL).length + x.hands(x.me).filter(isL).length; if (n) x.add(x.B.slice(0, 3), { hp: -n }); const m = x.hands(x.me).find(isL); if (m) { x.me.hand[x.me.hand.indexOf(gone(m))] = newCard(x, 'U03502'); x.me.grave.push(m); } };
P.M03370 = x => { const n = x.hands(x.foe).length; if (n && x.B[0]) x.add([x.B[0]], { hp: -n }); const k = n - 1, f = c => cd(x, c).t === 'U' && cd(x, c).at === '암흑'; const m = Math.min(k, x.me.grave.filter(f).length); if (m <= 0) return; for (let i = 0; i < m; i++) x.me.grave.splice(x.me.grave.findLastIndex(f), 1); selfHand(x, 0); };
AFTER.M03375 = (x, old) => { if (room(x, x.me)) old(x); };
AFTER.M03376 = (x, old) => { if (room(x, x.me) && x.A.length > 1) old(x); };
P.M03387 = x => { if (!x.A.length || !x.A.every(u => x.d(u).aff === '위나라')) return; const [a, b] = x.B; if (x.hands(x.me).length !== x.hands(x.foe).length) { for (const u of [b, a]) if (u && x.handEmpty(x.foe)) x.handTo(u, x.foe); } else if (a) x.vanish([a]); };
P.M03391 = x => { if (!x.A.length || !x.A.every(u => x.d(u).aff === '오나라')) return; const u = x.A.at(-1); stLater(x, u, '데스', 4); const n = Math.min(25, x.raw(u, 'ap') + x.raw(u, 'dp') + x.raw(u, 'hp')); if (n > 0) x.pool(x.B.slice(0, 2), n); };

P.M03329 = x => { const A = x.A, a = A[0] && x.d(A[0]).aff; if (!a || a === '없음' || !A.every(u => x.d(u).aff === a)) return; const n = A.length, m = room(x, x.foe); x.add(x.B.slice(0, 3), { hp: -n }); if (m) x.add(A.slice(0, 3), { ap: m, hp: m }); };
AFTER.M03381 = (x, old) => { old(x); for (const u of x.B) for (const s of u.st || []) if (s.name === '추락' && s.left >= 90) s.left = s.total = Infinity; };

P.M03331 = x => { if (x.A.length < x.B.length) x.pool(x.B, sum(x.A, u => u.lv), DH); else stop(x.B); };
AFTER.M03382 = (x, old) => { const f = c => cd(x, c).n === '칠월칠석', n = x.me.grave.filter(f).length, b = new Set(x.me.hand); old(x); x.me.grave = x.me.grave.filter(c => !f(c)); let k = 0; x.me.hand.forEach((c, i) => { if (c && !b.has(c) && c.id === 'M03382') { if (n) k++; else x.me.hand[i] = null; } }); if (n && !k) selfHand(x, 0); };

P.M03409 = x => { const n = Math.min(room(x, x.me), x.B.length); if (n <= 0) return; const L = ['U03622', 'U05324', 'U03051', 'U03654']; for (let i = Math.min(4, n) - 1; i >= 0; i--) x.putAt(x.me, next(x), L[i]); x.me.life -= Math.floor(n / 2); };
P.M03411 = x => { x.grant(x.B, '일반공격'); const H = handU(x, x.foe); for (const h of H) h.gsk = { name: '일반공격', rows: [], atk: true, left: 1, src: null }; const h = H[0]; if (h && lvH(x,h)>1 && !reduceHandUp(x,h,1)) lessH(x,h); x.addOwn(x.A.filter(u => x.d(u).aff === '뮬도다'), '비범함'); };
AFTER.M03430 = (x, old) => { const i = x.me.grave.findIndex(c => cd(x, c).n === '저주과수확'); if (i < 0) return; if (x.A[0] && !x.A[0].item) old(x); else x.me.grave.splice(i, 1); };   // 못 끼워도 저주과수확은 사라짐(원작)
P.M03436 = x => { if (x.magics(x.me).some(m => m.slot !== x.mslot)) return; if (room(x, x.me)) x.putAt(x.me, end(x.me), 'U00920'); const A = alive2(x.me); if (A.length && A.every(u => skills(x, u).every(s => s === '치명공격'))) for (const u of A) permM(x, u, { ap: 2, hp: 1 }); };
P.M03440 = x => { const f = d => ['브로커', '콜렉터'].includes(d.aff); if (!x.A.length || !x.A.every(u => f(x.d(u))) || !handU(x, x.me).every(h => f(cd(x, h)))) return; const t = top(x.B, u => x.raw(u, 'hp')); if (!t) return; const n = x.up(t); die(x, t); for (const u of x.A.slice(0, n)) if (!u.item) x.equip(u, 'I00401'); };
P.M03445 = x => { const N = n => c => c !== x.src && cd(x, c).n === n, all = [...x.hands(x.me), ...x.me.grave, ...x.magics(x.me).filter(m => m.slot !== x.mslot).map(m => m.card)]; if (!all.some(N('폭풍우')) && !all.some(N('폭풍중의항해'))) return; const n = room(x, x.me) + room(x, x.foe); if (x.B.some(u => x.raw(u, 'hp') > n) && x.me.back.length < 10) x.me.back.push(newCard(x, 'L00015')); if (n) x.add([...x.A, ...x.B], { hp: -n }); };
P.M03446 = x => { let n = 1; for (const u of x.A) if (x.len(u) === u.lv) { x.set([u], { ap: x.raw(u, 'ap') * 2, hp: x.raw(u, 'hp') * 2 }); n++; } x.add(x.B.slice(0, 2), { hp: -n }); };
AFTER.M03448 = (x, old) => { if (x.magics(x.me).some(m => m.slot !== x.mslot)) return; if (!room(x, x.foe)) { for (const u of x.B) die(x, u); return; } old(x); };
P.M03451 = x => { const s = x.me.deck.length + x.hands(x.me).length; if (s > 13) return; for (let i = Math.min(2, room(x, x.me)); i > 0; i--) { const u = x.putAt(x.me, next(x), 'U04709'); if (u && s === 13) permM(x, u, { ap: 2, hp: 2 }); } for (let i = Math.min(2, x.handEmpty(x.me)); i > 0; i--) { const c = newCard(x, 'U04709'); if (s === 13) c.hm = [{ s: 'ap', d: 2, perm: true }, { s: 'hp', d: 2, perm: true }]; x.addHand(x.me, c); } };
P.M03456 = x => { const t = L => (L.prodOv || cd(x, L).prod || {}).t || 0, a = sum(x.me.back, t), b = sum(x.foe.back, t); if (a >= b) { if (room(x, x.me)) x.putAt(x.me, end(x.me), 'U00154'); return; } const L = top(x.foe.back, t); if (L) x.dropLands(x.foe, l => l === L, 1); };
P.M03468 = x => { if (x.pureSoul('물')) { const u = x.foe.field[2]; if (u?.kind === 'U') { const n = x.hands(x.foe).length; if (n) x.add([u], { ap: n, hp: n }); u.st = []; x.status([u], '속박', 1); if (room(x, x.me)) x.moveTo(u, x.me, next(x)); } } const a = x.hands(x.me)[0], b = x.hands(x.foe)[0]; if (a && b && par(lvH(x, a), lvH(x, b))) x.hero('워터소울'); };
P.M03475 = x => { const u = x.A[0]; if (!u) return; const M = c => c !== x.src && cd(x, c).t === 'M', n = Math.min(3, x.me.grave.filter(c => M(c) && cd(x, c).at === '물').length), at = u.slot; x.morphTo(u, 'U03440'); const v = x.me.field[at]; if (v?.kind === 'U' && n) permM(x, v, { ap: n, hp: n }); for (let i = 0; i < Math.max(1, n); i++) { const j = x.me.grave.findLastIndex(M); if (j >= 0) x.me.grave.splice(j, 1); } const k = x.me.back.findIndex(L => cd(x, L).n !== '심해'); if (k >= 0) { x.me.grave.push(x.me.back[k]); x.me.back[k] = newCard(x, x.idOf('심해', 'L')); } };
P.M03478 = x => { const h = handU(x, x.me)[0]; if (!h) return; const up = x.handUp(h); let n = Math.ceil(up / 2); if (lvH(x, h) >= 2 && cd(x, h).race === '놀') n = 3; x.me.hand[x.me.hand.indexOf(gone(h))] = newCard(x, 'L00090'); x.me.grave.push(h); n = Math.min(n, room(x, x.me)); for (const [i, id] of [[3, 'U02825'], [2, 'U03538'], [1, 'U04320']]) if (n >= i) x.putAt(x.me, next(x), id); };

P.M03449 = x => { const M = x.magics(x.me).filter(m => m.slot !== x.mslot), n = sum(M.filter(m => cd(x, m.card).at === '빛'), m => m.lv); if (n) x.add(x.B, { hp: -n }); const low = sum(x.A, u => u.lv) <= 7; for (const m of M) { const i = m.slot; if (low) { x.me.field[i] = null; x.me.grave.push(m.card); x.putAt(x.me, i, x.idOf('신의외침', 'M')); } else { x.me.field[i] = null; x.me.grave.push(m.card); } } };

P.M03479 = x => { const k = x.A.filter(u => x.d(u).at === '빛').length; let r = Math.min(k, room(x, x.foe)), n = 0; for (const h of x.hands(x.foe)) { if (r <= 0) break; if (cd(x, h).t !== 'M' || lvH(x, h) > k) continue; x.putAt(x.foe, 0, takeOut(x.foe, h)); n++; r--; } if (n) x.add(x.A, { ap: n + 1, hp: n + 1 }); };
P.M03485 = x => { const one = u => x.len(u) === 1; if (x.A.some(one)) { for (const u of x.A) if (one(u)) permM(x, u, { ap: 1, hp: 1 }); for (const h of handU(x, x.me)) if (x.nlen(cd(x, h)) === 1) (h.hm = h.hm || []).push({ s: 'ap', d: 1, perm: true }, { s: 'hp', d: 1, perm: true }); const n = Math.max(0, ...x.foe.field.filter(Boolean).map(c => x.nlen(cd(x, c.card)))); if (n) x.add(x.B.slice(0, 3), { hp: -n }); } const i = x.me.grave.findLastIndex(c => cd(x, c).n === '태초의점토'); if (i >= 0) { x.me.grave.splice(i, 1); turnGain(x, x.me, 1); } };
P.M03498 = x => { const f = d => d.aff === '미스트캐슬', k = x.A.filter(u => f(x.d(u))).length; if (k) x.status(x.B.slice(0, k), '프리즈', 1); let n = 0; for (; n < 5; n++) { const i = x.me.grave.findLastIndex(c => cd(x, c).t === 'U' && f(cd(x, c))); if (i < 0) break; x.me.grave.splice(i, 1); } const u = x.A.at(-1); if (!n || !u) return; const at = u.slot, v = Math.ceil(n / 2); x.morphTo(u, 'U04556'); const w = x.me.field[at]; if (w?.kind === 'U') permM(x, w, { ap: v, hp: v }); };
AFTER.M03503 = (x, old) => { if (x.A.some(u => x.d(u).aff === '머시너리')) old(x); };
P.M03514 = x => { const n = x.me.back.filter(L => cd(x, L).n === '숲의경계').length + 1, t = x.B.find(u => u.lv <= n); if (!t) return; const h = Math.max(...x.B.map(u => x.raw(u, 'hp'))); if (t.lv <= 3) { x.me.nextSoul.a.숲 = (x.me.nextSoul.a.숲 || 0) + 4; x.me.nextSoul.t += 1; } if (h > 0) x.dmg([t], h, DH); };
AFTER.M03521 = (x, old) => { const f = c => cd(x, c).n === '스컬컨버지', n = x.me.grave.filter(f).length; old(x); if (n && x.me.grave.filter(f).length === n) x.me.grave.splice(x.me.grave.findLastIndex(f), 1); };
P.M03529 = x => { const L = x.A.filter(u => x.d(u).race === '데몬'); for (const u of L) x.status([u], '스피시즈', u.lv >= 3 ? 2 : 3); const n = Math.ceil(L.length / 2); if (n) x.status(x.B.slice(0, n), '봉인', Infinity); };
P.M03540 = x => { let n = 0; for (const u of x.A) if (x.eq(u, '장비')) { x.status([u], '만취', 1); n++; } for (const u of x.B) { x.status([u], '만취', 4); n++; } if (!n || !room(x, x.me)) return; let b = -1; for (let i = x.me.grave.length - 1; i >= 0; i--) { const c = x.me.grave[i], d = cd(x, c); if (c === x.src || d.t !== 'U' || d.at !== '금속' || lvH(x, c) > n) continue; if (b < 0 || lvH(x, c) > lvH(x, x.me.grave[b])) b = i; } if (b < 0) return; const u = x.putAt(x.me, end(x.me), x.me.grave.splice(b, 1)[0], { stun: true }); if (u) stLater(x, u, '만취', 1); };
P.M03543 = x => { const up1 = h => { if (lvH(x, h) < 10 && cd(x, h).t !== 'L') gainH(x, h, 1, cd(x, h).at === '없음' ? undefined : cd(x, h).at); }, h = x.hands(x.me).find(c => cd(x, c).at === '암흑'); if (h) up1(h); for (const c of x.hands(x.foe).slice(0, 3)) up1(c); if (h) turnGain(x, x.me, x.handEmpty(x.foe)); summoning(x, '다크서머닝'); };
P.M03544 = x => { const F = x.A.filter(u => x.d(u).at === '불'); if (F.length) { x.pool(x.B.slice(0, 2), 6, DH); x.add(F.slice(0, 2), { ap: 1 }); } summoning(x, '파이어서머닝'); };
AFTER.M03546 = (x, old) => { if (x.A.some(u => x.d(u).at === '숲')) old(x); else summoning(x, '포레스트서머닝'); };
P.M03566 = x => { for (const h of x.hands(x.me).slice(0, 2)) { const c = newCard(x, 'U07620'); c.gear = 'I00005'; x.me.hand[x.me.hand.indexOf(gone(h))] = c; x.me.grave.push(h); } if (![...x.me.grave, ...x.hands(x.me)].some(c => cd(x, c).n === '친구만들기')) return; const h = minH(x, x.foe); if (!h || !room(x, x.me)) return; const u = x.putAt(x.me, end(x.me), takeOut(x.foe, h), { stun: true }); if (u) u.raceOv = u.card.raceOv = '아티팩트'; };
P.M03568 = x => { const u = x.A[0]; if (!u) return; const n = x.len(u); if (x.handEmpty(x.me)) x.handTo(u, x.me); let k = 0; for (const c of x.foe.field.filter(Boolean)) { if (k >= 2 || !x.handEmpty(x.foe)) break; if (c.lv >= n) continue; if (c.kind === 'U') x.handTo(c, x.foe); else { x.foe.field[c.slot] = null; x.addHand(x.foe, c.card); } k++; } if (k < 2) return; let m = x.magics(x.me).filter(v => v.slot !== x.mslot && ['타운포탈', '리콜'].includes(cd(x, v.card).n)).length; for (const h of x.hands(x.foe)) if (m-- > 0) toss(x, x.foe, h); };
P.M03570 = x => { const h = x.hands(x.me).find(c => cd(x, c).t === 'L'); if (h) { x.me.hand[x.me.hand.indexOf(gone(h))] = newCard(x, 'I00321'); x.me.grave.push(h); } const u = x.A.find(v => !v.item); if (u) x.equip(u, 'I00321'); const c = x.hands(x.me).find(v => ['방어진구축', '출진대기'].includes(cd(x, v).n)); if (c && room(x, x.me)) x.putAt(x.me, next(x), { ...c, k: x.S.uid++, made: true }); };

P.M03592 = x => { const a = x.A.filter(u => x.d(u).aff === '길단').at(-1); if (!a) return; const n = x.coinN(a, 'ap') || 0, T = x.B.slice(0, 2), alive = T.some(u => x.raw(u, 'hp') > n); if (n) x.add(T, { hp: -n }); const h = handU(x, x.foe)[0]; if (!alive || !h || !room(x, x.foe)) return; const u = x.putAt(x.foe, end(x.foe), takeOut(x.foe, h), { stun: true }); if (u) stLater(x, u, '중급망각', 2); };
AFTER.M03616 = (x, old) => { const t = x.foe.grave.findLast(c => cd(x, c).t === 'M'); if (x.A.some(u => x.d(u).race === '놀') && t && t.id !== 'M03616' && room(x, x.me)) old(x); };
AFTER.M03620 = (x, old) => { if (x.handEmpty(x.me)) old(x); };
P.M03629 = x => { const K = new Set(); for (const L of x.me.back) for (const [k, v] of Object.entries((L.prodOv || cd(x, L).prod || {}).a || {})) if (v > 0) K.add(k); if (K.size > 1 || !room(x, x.foe)) return; const h = x.hands(x.foe).find(c => 'UM'.includes(cd(x, c).t)); if (!h) return; const n = x.nlen(cd(x, h)); x.putAt(x.foe, end(x.foe), takeOut(x.foe, h), { stun: true }); x.add(alive2(x.foe).slice(0, 2), { ap: Math.min(0, n - 6), hp: -n }); };
P.M03638 = x => { if (![...x.A.map(u => u.card), ...x.hands(x.me)].some(c => c.id === 'U08022')) return; turnGain(x, x.me, 3, '암흑'); for (const id of ['U08008', 'U08015']) { const i = x.me.grave.findLastIndex(c => c.id === id); if (i >= 0 && x.handEmpty(x.me)) x.addHand(x.me, x.me.grave.splice(i, 1)[0]); } x.grant(x.B, '일반공격'); };
P.M03640 = x => { if (![...x.A.map(u => u.card), ...x.hands(x.me)].some(c => c.id === 'U08024')) return; for (const u of x.B.slice(0, 3)) x.dmg([u], 3, DH); const L = alive2(x.foe).filter(u => x.raw(u, 'hp') > 1), t = L.find(u => !(u.st || []).length) || L.find(u => !x.has(u, '질식')); if (t) x.status([t], '질식', 2); };
P.M03643 = x => { if (![...x.A.map(u => u.card), ...x.hands(x.me)].some(c => c.id === 'U08027')) return; let k = 0; for (const id of ['U08020', 'U08013']) { const i = x.me.grave.findLastIndex(c => c.id === id); if (i >= 0 && room(x, x.me)) { x.putAt(x.me, next(x), x.me.grave.splice(i, 1)[0]); k++; } } if (k) x.dropLands(x.me, () => true, 1); };
P.M03648 = x => { const n = x.S.turn % 10, t = x.B.find(u => x.raw(u, 'hp') > n); if (t) x.kill([t]); x.me.nextSoul.t -= 1; };
P.M03651 = x => { const B = x.B; if (!B[0]) return; const m = Math.max(...B.map(u => x.own(u))); x.add([B[0]], { hp: -(m + 1) }); if (B.length < 2) return; const t = top(B, u => x.up(u)); if (t.lv < 10) { t.upd = (t.upd || 0) + 1; t.lv++; } x.add([t], { hp: -(x.up(t) + 1) }); };

P.M03664 = x => { const n = Math.max(1, Math.floor([...x.A.map(u => x.d(u)), ...handU(x, x.me).map(h => cd(x, h))].filter(d => d.race === '캣').length / 2)); for (const u of x.B.slice(0, n)) x.morphTo(u, 'U00103'); };
P.M03667 = x => { const f = d => d.aff === '마르힐라', i = x.me.grave.findLastIndex(c => cd(x, c).t === 'U' && f(cd(x, c)) && (cd(x, c).sk || '').split('/').includes('페이트')); if (i < 0 || !x.handEmpty(x.me)) return; x.addHand(x.me, x.me.grave.splice(i, 1)[0]); const n = x.A.filter(u => f(x.d(u))).length + handU(x, x.me).filter(h => f(cd(x, h))).length + 1; if (x.B[0]) x.add([x.B[0]], { ap: -n, hp: -n }); };
P.M03670 = x => { const u = x.A.find(v => x.d(v).race === '펭귄'); if (!u) return; const n = u.lv; u.st = []; x.status([u], '속박', 1); if (room(x, x.foe)) x.moveTo(u, x.foe, end(x.foe), true); x.pool(alive2(x.foe).slice(0, 2), n, DH); };
AFTER.M03674 = (x, old) => { const f = c => cd(x, c).n === '운명의검출현', c = x.me.grave.findLast(f), i = x.me.grave.indexOf(c), n = x.me.grave.filter(f).length; old(x); if (c && x.me.grave.filter(f).length < n) x.me.grave.splice(Math.min(i, x.me.grave.length), 0, c); };
P.M03683 = x => { const c = x.me.field[0]; if (c?.kind === 'U') x.add([c], { hp: -(x.A.length + 1) }); x.grantOwn(x.A, '기술파괴', true, 1); };
P.M03684 = x => { const f = c => ['I01656', 'I01663'].includes(c.id); let n = x.me.grave.filter(f).length, k = 0; for (const u of x.B) { if (n <= 0 || !room(x, x.me)) break; if (u.lv > 3) continue; x.moveTo(u, x.me, next(x)); u.acted = false; n--; k++; } while (k-- > 0) x.me.grave.splice(x.me.grave.findLastIndex(f), 1); };
P.M03687 = x => { const f = c => ['고대숲의연꽃', '성장의우리'].includes(cd(x, c).n) && cd(x, c).t === 'I'; let k = 0; for (let i = 0; i < x.B.length; i++) { const j = x.me.grave.findLastIndex(f); if (j < 0) break; x.me.grave.splice(j, 1); k++; } if (!k) return; const L = x.B.slice(0, k + 1); stop(L); for (const h of x.hands(x.foe)) if (cd(x, h).t !== 'L') gainH(x, h, L.length, cd(x, h).at === '없음' ? undefined : cd(x, h).at); };
P.M03690 = x => { const f = c => ['황혼의검', '여명의검'].includes(cd(x, c).n) && cd(x, c).t === 'I', n = x.me.grave.filter(f).length; let k = 0; for (const u of x.B) { if (k >= n || !room(x, x.me)) break; const v = x.putAt(x.me, end(x.me), { ...u.card, k: x.S.uid++, made: true }); if (v) k++; } while (k-- > 0) x.me.grave.splice(x.me.grave.findLastIndex(f), 1); };
P.M03698 = x => { const A = x.A, B = x.B; for (let i = 0; i < Math.min(A.length, B.length); i++) if (B[i].lv > A[i].lv) x.tradeField(A[i], B[i]); if (x.me.soul.t > 0) x.hero('다크소울'); };
P.M03699 = x => { const u = x.B[0]; if (u && room(x, x.me)) x.moveTo(u, x.me, next(x)); if (x.me.soul.t > 0) x.hero('파이어소울'); };
P.M03701 = x => { const own = c => (c.kind === 'U' ? x.own(c) : Object.values((c.card.costOv || cd(x, c.card).cost || {}).a || {}).reduce((a, b) => a + b, 0)), t = top(x.foe.field.filter(Boolean), own); if (t) { const n = Math.floor(own(t) / 2); if (t.kind === 'U') x.kill([t]); else { x.foe.field[t.slot] = null; x.foe.grave.push(t.card); } x.me.nextSoul.t -= n; } if (x.me.soul.t > 0) x.hero('포레스트소울'); };
P.M03716 = x => { const n = x.magics(x.me).filter(m => m.slot !== x.mslot).length + 1; x.add(x.A.filter(u => x.d(u).race === '애니멀'), { ap: n * 2, hp: n * 4 }); };
P.M03718 = x => { const L = x.A.filter(u => x.d(u).race === '미어캣'), t = top(L, u => u.lv), S = L.filter(u => u !== t); stop(S); for (const u of x.B.slice(0, S.length + 1)) if (x.handEmpty(x.foe)) x.handTo(u, x.foe); else die(x, u); };
P.M03742 = x => { const w = d => d.race === '웜', V = x.A.filter(u => w(x.d(u))); x.addOwn(V, '흡혈공격'); if (V.length) x.add(V, { ap: 2 }); const H = handU(x, x.me), n = x.A.filter(u => V.includes(u) || hasK(x, u, '흡혈공격')).length + V.length + H.filter(h => (cd(x, h).sk || '').split('/').includes('흡혈공격')).length + H.filter(h => w(cd(x, h))).length; for (const u of x.B.slice(0, n)) x.set([u], { ap: 2 }); };
P.M03757 = x => { if (!x.A.length || !x.A.every(u => x.d(u).race === '뱀파이어')) return; const t = top(x.A, u => u.lv), n = x.up(t); stLater(x, t, '금욕', 2); if (n) x.add(x.B.slice(0, 3), { ap: -n, hp: -n }); };

P.M03763 = x => { const f = d => d.race === '유니콘', n = x.A.filter(u => f(x.d(u))).length + handU(x, x.me).filter(h => f(cd(x, h))).length; if (!n) return; let k = 2; for (const u of x.B) { if (k <= 0) break; if (u.lv >= n) continue; k--; x.status([u], '감전', 2); if (!x.live(u)) continue; if (x.handEmpty(x.foe)) x.handTo(u, x.foe); else die(x, u); } };
P.M03765 = x => { const L = x.A.filter(u => x.d(u).at === '불'), u = L.at(-1); if (u) { const k = Math.min(2, x.up(u)); if (k > 0) { const a = { ...x.colors(u) }; a.불 = (a.불 || 0) + k; u.soulOv = { a, t: u.lv }; u.card.costOv = { a: { ...a }, t: u.lv }; u.upd = (u.upd || 0) - k; } } const n = Math.min(12, sum(L, v => x.colors(v).불 || 0) * 2); if (n) x.pool(x.B, n, DH); x.hero('파이어켄드풀'); };
P.M03769 = x => { const own = h => { const k = h.costOv || cd(x, h).cost || { a: {}, t: 0 }, s = sum(Object.values(k.a || {}), v => v); return h.costOv && !s ? k.t || 0 : s; }, n = Math.floor(sum(x.A.filter(u => x.d(u).at === '대지'), u => x.own(u)) / 2), h = top(handU(x, x.foe).filter(c => own(c) <= n), own); if (h) toss(x, x.foe, h); const u = top(x.B, v => x.own(v)); if (u && x.handEmpty(x.foe)) x.handTo(u, x.foe); x.hero('어스켄드풀'); };
P.M03771 = x => { let k = 0; const h = x.hands(x.me).find(c => cd(x, c).t !== 'L' && lvH(x, c) > 2) && x.hands(x.me)[0]; if (h && cd(x, h).t !== 'L' && lvH(x, h) > 2) { lessH(x, h); k++; } const f = handU(x, x.foe)[0]; if (f && lvH(x, f) < 10) { gainH(x, f, 1, cd(x, f).at === '없음' ? undefined : cd(x, f).at); k++; } if (k) x.addT(x.A, { ap: k, hp: k }, 'n_turns:1'); if (x.A.some(u => x.d(u).n === '이계의복수자') && room(x, x.me)) x.putAt(x.me, end(x.me), self(x), { stun: true }); };
P.M03772 = x => { const n = {}; for (const c of [...x.foe.field.filter(Boolean).map(v => v.card), ...x.hands(x.foe)]) { const t = cd(x, c).t; n[t] = (n[t] || 0) + 1; } if (n.M && Object.entries(n).every(([k, v]) => k === 'M' || v < n.M) && x.A[0]) { die(x, x.A[0]); for (const m of x.magics(x.foe)) { x.foe.field[m.slot] = null; x.foe.grave.push(m.card); } for (const h of x.hands(x.foe)) if (cd(x, h).t === 'M') toss(x, x.foe, h); return; } for (const h of x.hands(x.foe)) if (cd(x, h).t === 'M' && lvH(x, h) < 10) gainH(x, h, 1); };
P.M03773 = x => { const u = x.A[0], pt = c => cd(x, c).dp ?? 0; if (u) { const n = pt(u.card); die(x, u); const mv = c => { if (c.kind === 'U') return x.handTo(c, x.me); x.foe.field[c.slot] = null; x.addHand(x.me, c.card); return c.card; }; const a = x.foe.field.find(c => c && pt(c.card) > n); if (a && x.handEmpty(x.me)) { const h = mv(a); if (h) ncs0(x, h); } const b = x.foe.field.find(c => c && pt(c.card) < n); if (b && room(x, x.me)) { if (b.kind === 'U') x.moveTo(b, x.me, end(x.me)); else { x.foe.field[b.slot] = null; x.putAt(x.me, end(x.me), b.card); } } } for (const h of x.hands(x.foe)) if (cd(x, h).t === 'M' && lvH(x, h) < 10) gainH(x, h, 1); };
P.M03780 = x => { const f = d => d.aff === '캐논슈터즈'; if (!x.A.some(u => ['U08436', 'U08429', 'U08422', 'U08255'].includes(u.card.id))) return; const L = x.A.filter(u => f(x.d(u))), n = L.length; if (!n) return; x.add(L, { ap: n }); const m = handU(x, x.me).filter(h => f(cd(x, h))).length, t = lowU(x.B.filter(u => u.lv <= m)); if (t && m) x.add([t], { ap: -m, hp: -m }); };
P.M03786 = x => { const f = d => d.race === '페어리', C = new Set(x.A.filter(u => f(x.d(u))).flatMap(u => Object.entries(x.colors(u)).filter(([, v]) => v > 0).map(([k]) => k))); if (C.size < 2) return; const n0 = x.me.grave.length; x.me.grave = x.me.grave.filter(c => !(cd(x, c).t === 'U' && f(cd(x, c)))); const n = Math.max(1, Math.min(3, Math.floor((n0 - x.me.grave.length) / 2))); for (const u of x.B.slice(0, n)) for (const s of ['중급망각', '중급중독', '중급블라인드']) if (x.live(u)) x.status([u], s, 4); };
P.M03789 = x => { const L = x.A.filter(u => x.d(u).aff === '나이트'), C = new Set(L.flatMap(u => Object.entries(x.colors(u)).filter(([, v]) => v > 0).map(([k]) => k))); if (C.size < 2) return; let v = 0, n = 0; for (const u of L) { const m = (u.coinEff || u.coin)?.ap; if (m && m.n > 0) { v += m.per || 1; n += Math.min(5, m.n); } } if (v) x.pool(x.B, v, DH); if (n) x.add([L[0]], { ap: n, hp: n }); };
P.M03793 = x => { const n = Math.max(0, ...x.A.filter(u => x.d(u).race === '애니멀').map(u => x.raw(u, 'ap'))); if (n) x.add(x.B.slice(0, 2), { ap: -n, dp: -n }); };
P.M03794 = x => { const L = x.A.filter(u => x.d(u).aff === '솔져' && (u.st || []).length); for (const u of L) { u.st = []; x.status([u], '중급스트랭스', 2); } const n = L.length; if (n) { x.add(x.A, { ap: n, hp: n }); x.add(x.B, { ap: -n, hp: -n }); } };
AFTER.M03796 = (x, old) => { const f = d => d.aff === '빛바람용병단'; if (x.A.some(u => f(x.d(u))) || handU(x, x.me).some(h => f(cd(x, h)))) old(x); };
P.M03798 = x => { let k = 0, d = x.A.length; const isL = h => cd(x, h).t === 'L', h = x.hands(x.me).find(c => !isL(c)); if (h) { d = Math.min(d, lvH(x, h) - 2); if (d > 0) { while (d-- > 0) lessH(x, h); k++; } } for (const c of x.hands(x.foe).filter(c => !isL(c)).slice(0, x.B.length)) if (lvH(x, c) < 10) { gainH(x, c, 1, cd(x, c).at === '없음' ? undefined : cd(x, c).at); k++; } if (k) x.add(x.A, { ap: k, hp: k }); };
AFTER.M03800 = (x, old) => { const b = new Set(x.me.field.filter(Boolean)); old(x); const u = x.me.field.find(v => v && !b.has(v) && v.kind === 'U' && x.d(v).n === '메사'); if (u) { u.soulOv = { a: { [x.d(u).at]: u.lv }, t: u.lv }; u.upd = -(x.card(u.card).up || 0) + (u.handUp || 0); } const L = x.me.back.at(-1), H = { 암흑: '다크소울', 불: '파이어소울', 물: '워터소울', 숲: '포레스트소울', 금속: '메탈소울', 대지: '어스소울', 빛: '세인트소울' }; if (L && H[cd(x, L).at]) x.hero(H[cd(x, L).at]); };
P.M03802 = x => { const n = Math.min(10, x.me.back.length + x.me.grave.filter(c => cd(x, c).t === 'L').length); if (n) { let s = 0; for (const u of x.B.slice(0, Math.ceil(n / 2))) { const S = ['ap', 'dp', 'hp'].filter(k => symOf(u, k)); s += S.length; if (S.length) { for (const k of S) u.mods.push({ s: 'symrm:' + k, syms: ['★', '▲'], until: 'turn' }); x.symbol([u], S.map(k => k + '=▼').join(';')); } x.dmg([u], n); } if (s && room(x, x.me)) { const u = x.putAt(x.me, end(x.me), 'U08488'); if (u) u.base = { ...u.base, ap: s, hp: s }; } } topSwap(x, 'I01714'); };
P.M03803 = x => { const kinds = D => ['장비', '마법', '야수', '만능'].filter(e => D.some(d => (d.eq || []).includes(e))).length, A = [...x.A.map(u => x.d(u)), ...handU(x, x.me).map(h => cd(x, h))], B = [...x.B.map(u => x.d(u)), ...handU(x, x.foe).map(h => cd(x, h))], n = kinds([...A, ...B]); if (n > 1) for (const u of x.B) x.set([u], { ap: Math.trunc(x.raw(u, 'ap') / n), hp: Math.trunc(x.raw(u, 'hp') / n) }); const k = kinds(A); if (k && room(x, x.me)) { const c = setHc(newCard(x, 'U08489'), { a: { 물: k }, t: k }, k), u = x.putAt(x.me, end(x.me), c); if (u) u.base = { ...u.base, ap: k, dp: k, hp: k }; } topSwap(x, 'I01715'); };
AFTER.M03804 = (x, old) => { old(x); topSwap(x, 'I01716'); };
AFTER.M03805 = (x, old) => { old(x); topSwap(x, x.idOf('파동조리기', 'I')); };

P.M03809 = x => { const f = d => d.race === '뮤턴트', h = handU(x, x.me).find(c => f(cd(x, c))); if (!h || !room(x, x.foe)) return; const n = lvH(x, h), c = newCard(x, 'U08494'); setH(c, { a: { [cd(x, c).at]: n }, t: n }, n); const u = x.putAt(x.foe, end(x.foe), c, { stun: true }); if (!u) return; u.base = { ...u.base, ap: n, hp: n }; u.upd = -(x.card(u.card).up || 0) + (u.handUp || 0); x.status([u], '속박', 3); const k = x.A.filter(v => f(x.d(v))).length, d = Math.floor(n / 2); if (k && d) x.add(alive2(x.foe).slice(0, k), { ap: -d, hp: -d }); };
AFTER.M03820 = (x, old) => { const n = x.hands(x.me).filter(h => cd(x, h).t === 'L' && cd(x, h).at === '대지').length + x.me.grave.filter(c => cd(x, c).t === 'L').length; if (n > 0) old(x); else x.me.grave.push(newCard(x, 'M03820')); };
P.M03821 = x => { const n = Math.ceil(x.handEmpty(x.me) / 2); for (const u of x.B) u.kills = (u.kills || 0) + n; const A = x.A, B = x.B; for (let i = 0; i < Math.min(A.length, B.length); i++) x.status([B[i]], x.d(A[i]).at === x.d(B[i]).at ? '정화' : '천벌', x.d(A[i]).at === x.d(B[i]).at ? 1 : 3); x.me.grave.push(newCard(x, 'M03821')); };
P.M03822 = x => { const f = d => d.at === '암흑', H = handU(x, x.me), s = sum(H, h => ((h.costOv || cd(x, h).cost || {}).a || {}).암흑 || 0) + sum(x.A, u => x.colors(u).암흑 || 0); if (s > 0) { const n = H.filter(h => f(cd(x, h))).length + x.A.filter(u => f(x.d(u))).length; let m = 0; for (const u of x.B) if (u.lv <= s) { m++; x.add([u], { ap: -Math.min(n, x.raw(u, 'ap')), dp: -Math.min(n, x.raw(u, 'dp')) }); } const u = x.A.find(v => f(x.d(v))); if (u && m) x.add([u], { ap: m, hp: m }); } slot1(x, '사그라든영혼'); };
P.M03823 = x => { slot1(x, 'M03830'); const f = c => cd(x, c).t === 'U' && cd(x, c).at === '불', n = Math.min(6, x.A.filter(u => x.d(u).at === '불').length + x.me.grave.filter(f).length); if (n) x.pool(x.B, n, ['hp']); for (let k = 0; k < 2; k++) backHand(x, c => f(c) && lvH(x, c) === 1); };
AFTER.M03824 = (x, old) => { old(x); slot1(x, '집사실격'); };
AFTER.M03827 = (x, old) => { old(x); slot1(x, '과격한지도'); };
AFTER.M03832 = (x, old) => { old(x); slot1(x, '씨앗'); };
AFTER.M03833 = (x, old) => { old(x); slot1(x, '씨앗'); };
P.M03826 = x => { const it = x.hands(x.me).find(h => cd(x, h).t === 'I'); if (it) takeOut(x.me, gone(it)); const h = handU(x, x.me)[0]; if (h) { const b = handBase(x, h), v = { ap: Math.trunc(b.ap / 2), dp: Math.trunc(b.dp / 2), hp: Math.trunc(b.hp / 2) }; toss(x, x.me, h); const u = lowU(x.A.filter(q => x.d(q).at === '금속')); if (u) { for (const k in v) u.base[k] += v[k];   /* 기호(★▲▼)와 상관없이 본래 수치가 오름(원작) */ if (it && !u.item) x.equip(u, it.id); else if (it) x.me.grave.push(it); } } slot1(x, '그릇된성장'); };
P.M03828 = x => { for (const u of x.A.filter(v => x.d(v).at === '빛')) { if (x.up(u) > 0) { u.lv--; u.upd = (u.upd || 0) - 1; } else { const n = x.colored(u); if (n) permM(x, u, { ap: n, hp: n }); } } for (const h of handU(x, x.me)) { if (cd(x, h).at !== '빛') continue; reduceHandUp(x,h,1); } slot1(x, '사소한실수'); };
P.M03830 = x => { const f = c => cd(x, c).t === 'U' && cd(x, c).at === '불' && lvH(x, c) === 1, n = Math.min(6, x.me.grave.filter(c => cd(x, c).t === 'U' && cd(x, c).at === '불').length); if (n) x.pool(x.B, n, DH); backHand(x, f); slot1(x, '씨앗'); };
P.M03840 = x => { const e = room(x, x.foe), n = e <= 1 ? e + 2 : e * 2; for (const u of x.B) x.dmg([u], n, DH); if (e <= 1) for (const u of alive2(x.foe)) permM(x, u, { dp: -3 }); };
P.M03841 = x => { const f = u => x.d(u).aff === '트윙클', a = x.A.find(f), b = x.A.find(u => !f(u)); if (a && b) { const n = x.raw(a, 'ap') + x.raw(b, 'ap'); if (n > 0) x.pool(x.B.slice(0, 2), n, DH); } if (room(x, x.me)) x.putAt(x.me, end(x.me), 'M01735', { stun: true }); };
P.M03843 = x => { const S = x.A.filter(u => x.d(u).race === '섀도우'), B = x.B, t = B.at(-1); let hit = 0; for (let i = Math.min(S.length, B.length) - 1; i >= 0; i--) { const a = S[i], b = B[i], v = k => Math.ceil(x.raw(a, k) / 2); if (x.raw(b, 'hp') <= v('hp')) hit++; x.add([b], { ap: -v('ap'), dp: -v('dp'), hp: -v('hp') }); } if (!hit && t && x.live(t)) die(x, t); };

P.M03813 = x => { const f = d => d.aff === '샌드', L = x.A.filter(u => f(x.d(u))).slice(0, 1), H = x.hands(x.me).filter(h => f(cd(x, h))).slice(0, 1), kd = L[0] && x.kind(L[0]), n = (L[0]?.lv || 0) + sum(H, h => lvH(x, h)); for (const u of L) die(x, u); for (const h of H) toss(x, x.me, h); if (!L.length || !H.length) return; if (n >= 8) { if (room(x, x.me)) { const u = x.putAt(x.me, end(x.me), 'U05994'); if (u) x.status([u], '중급스트렝스', 4); } return; } for (let i = x.handEmpty(x.me); i > 0 && room(x, x.me); i--) { const u = x.putAt(x.me, end(x.me), 'U03918'); if (!u) continue; x.status([u], '중급연합', 4); if (kd && kd === x.kind(u) && !x.live(L[0])) x.add([u], { ap: 1, hp: 1 }); } };   // 방금 파괴한 유닛도 같은 능력이면 이 턴 수에 들어감(원작)
P.M03832 = x => { const n = x.B.length; if (n) { const L = x.A.filter(u => x.d(u).at === '숲').slice(0, 3); for (const u of L) { x.add([u], { ap: n, hp: n }); x.symbol([u], 'ap=▲'); } const h = handU(x, x.me).filter(c => cd(x, c).at === '숲').reduce((m, c) => (!m || lvH(x, c) < lvH(x, m) ? c : m), null); if (h && L.length) (h.hm = h.hm || []).push({ s: 'dp', d: L.length }); } slot1(x, '씨앗'); };
P.M03844 = x => { const f = d => d.race === '드래곤', n = Math.max(1, Math.min(5, x.A.filter(u => f(x.d(u))).length + handU(x, x.me).filter(h => f(cd(x, h))).length)); let k = 0, t = null; for (const u of x.B.slice(0, n)) { if (!atkSk(x, u)) { if (!t) t = u; } else { x.grant([u], '일반공격'); k++; } } if (t) { die(x, t); k++; } for (k = Math.min(k, x.handEmpty(x.me)); k > 0; k--) x.addHand(x.me, newCard(x, 'M00101')); };
P.M03848 = x => { const f = d => d.race === '오크', D = [...x.A.map(u => x.d(u)), ...handU(x, x.me).map(h => cd(x, h))]; if (!mostOf(D, f)) return; const S = new Set([...x.A, ...x.B].map(u => u.lv).concat([x.me, x.foe].flatMap(Q => handU(x, Q).map(h => lvH(x, h))))); x.status(x.A.filter(u => f(x.d(u))).slice(0, S.size), '오키쉬', 3); const k = [...x.A, ...x.B].filter(u => (u.st || []).some(s => s.name === '오키쉬' || s.n === '오키쉬')).length; if (k) x.pool(x.B, k, DH); };
P.M03853 = x => { track(x); if (!x.magics(x.foe).length || !x.hands(x.foe).some(h => cd(x, h).t === 'M')) return; const L = foeM(x), p = L.reduce((m, v) => (!m || v.lv < m.lv ? v : m), null); if (!p) return; if (p.m) { x.foe.field[p.m.slot] = null; } else takeOut(x.foe, gone(p.card)); if (!x.handEmpty(x.me)) { x.foe.grave.push(p.card); return; } ncs(x, p.card); x.addHand(x.me, p.card); const d = Math.min(6, sum(x.magics(x.me).filter(m => m.slot !== x.mslot), m => m.lv || 0)); if (d > 0) for (const u of x.B.slice(0, p.lv)) x.dmg([u], d, DH); };
P.M03854 = x => { track(x); const s = sum(foeM(x), v => v.lv), e = x.foe.field.filter(c => c && c.lv <= s).reduce((m, v) => (!m || v.lv > m.lv ? v : m), null); if (!e) return; const n = e.lv + trk(x); x.morphTo(e, 'M00073'); if (n > 0) x.pool(x.B, n, ['hp']); };
P.M03855 = x => { track(x); const n = {}; for (const l of [...x.foe.field.filter(Boolean).map(v => v.lv), ...x.hands(x.foe).map(h => (cd(x, h).t === 'L' ? 0 : lvH(x, h)))]) n[l] = (n[l] || 0) + 1; const m = Math.max(0, ...Object.values(n)); let k = 0; for (const c of x.foe.field.filter(Boolean).slice(0, m)) { k++; if (c.lv < 10) { c.lv++; c.upd = (c.upd || 0) + 1; } } if (m) k += trk(x); if (k) for (const u of x.A.slice(0, 2)) permM(x, u, { ap: k, hp: k }); };
P.M03856 = x => { track(x); const L = foeM(x).map(v => v.lv); if (!L.length) return; const a = Math.max(...L), b = Math.min(...L); for (const u of x.A) permM(x, u, { ap: a, hp: b }); turnGain(x, x.me, a - b + trk(x)); };
P.M03857 = x => { track(x); const s = sum(foeM(x), v => v.lv), B = x.B, t = top(x.foe.field.filter(u => u && u.lv <= s), u => u.lv); if (!t) return; if (t.kind === 'U') die(x, t); const n = t.lv + trk(x), a = lowU(x.A); if (a) die(x, a); for (const u of B.filter(v => v !== t).slice(0, 2)) x.add([u], { hp: -n }); };
P.M03858 = x => { track(x); const k = foeM(x).length + 1, u = top(x.A.filter(v => x.up(v) > 0), v => x.up(v)); if (u) { const n = Math.min(k, x.up(u)), a = { ...x.colors(u) }, c = x.d(u).at; a[c] = (a[c] || 0) + n; u.soulOv = { a, t: u.lv }; u.card.costOv = { a: { ...a }, t: u.lv }; u.upd = (u.upd || 0) - n; } const n = trk(x) + Math.max(0, ...x.A.map(v => x.colored(v) ? x.own(v) : 0)), e = x.B[0]; if (e && n) x.add([e], { ap: -n, dp: -n, hp: -n }); };
P.M03859 = x => { track(x); const L = foeM(x), n = L.length ? Math.max(...L.map(v => v.lv)) + trk(x) : 0; if (n) x.add(x.B.slice(0, L.length), { hp: -n }); };
P.M03860 = x => { for (let i = 1; i >= 0; i--) { const h = x.me.hand[i], t = x.foe.field[i]; if (!h || cd(x, h).t !== 'U' || !t) continue; const n = Math.abs(t.lv - lvH(x, h)), c = t.card; x.foe.field[i] = null; if (t.item) x.foe.grave.push(t.item); x.me.hand[i] = c; ncs0(x, c); ncs0(x, h); const v = x.putAt(x.foe, i, h); if (v) v.upd = (v.upd || 0) - x.up(v); const u = x.A[i]; if (n && u) x.add([u], { ap: n, hp: n }); } };
// M03861: 이미 낀 아이템은 이어받음

P.M03845 = x => { const f = d => d.aff === '아르슬만', n = sum([...x.me.field.filter(Boolean)].filter(c => f(x.card(c.card))), c => c.lv || 0) + sum(x.hands(x.me).filter(h => f(cd(x, h))), h => lvH(x, h)); if (n <= 0) return; const G = x.foe.grave, L = [...G].reverse().filter(c => cd(x, c).t === 'U' && lvH(x, c) <= n), c = top(L, v => lvH(x, v)); if (!c) return; G.splice(G.indexOf(c), 1); const k = sum(Object.values((c.costOv || cd(x, c).cost || {}).a || {}), v => v); if (room(x, x.me)) x.putAt(x.me, end(x.me), c); if (k) x.add(x.me.field.filter(u => u?.kind === 'U'), { ap: k, hp: k }); };

export { reduceHandUp, sum, room, end, top, lowU, minH, handU, cd, lvH, setH, gainH, lessH, newCard, takeOut, gone, toss, self, die, stop, turnGain, addSoul, permM, stLater, symOf, atkSk, defSk, handBase, plain, topSwap, lvDown, paintDown, DH, alive2, ncs };
P.M00063 = x => { for (const u of x.A) { const P = x.me, i = u.slot, c = u.card; if (u.item) P.grave.push(u.item); P.field[i] = null; P.grave.push(c); x.putAt(P, i, 'U00005'); } };
P.M00116 = x => { const e = x.B[0]; if (!e) return; const n = x.raw(e, 'ap'); if (n) x.add([...x.B, ...x.A], { hp: -n }); };
P.M00149 = x => x.set(x.A, { dp: 2 });
P.M00153 = x => x.coinTurn(x.B, c => (c ? { ...c, op: '-' } : undefined));
P.M00223 = x => { for (const u of x.A) if (u.slot < 3) x.set([u], { dp: u.slot + 1 }); };
P.M00499 = x => { let n = Math.min(2, x.handEmpty(x.foe), x.foe.back.length); if (n <= 0) return; for (; n > 0; n--) x.addHand(x.foe, x.foe.back.pop()); x.foe.lp += 2; };
P.M00548 = x => { const G = x.foe.grave, n = Math.min(x.A.length, G.filter(c => cd(x, c).t === 'U').length); if (n <= 0) return; for (const u of x.A) upTurn(u, n); for (let k = n, i = G.length - 1; i >= 0 && k > 0; i--) if (cd(x, G[i]).t === 'U') { G.splice(i, 1); k--; } };
P.M00616 = x => { const mc = u => Math.max(0, ...['ap', 'dp', 'hp'].map(k => x.coinN(u, k))), n = Math.min(x.A.length, x.B.length); for (let i = 0; i < n; i++) { const a = mc(x.A[i]), b = mc(x.B[i]); if (a > b) stop([x.B[i]]); else if (a < b) stop([x.A[i]]); } };
AFTER.M00661 = (x, old) => { const L = x.hands(x.me).filter(h => cd(x, h).t !== 'L' && lvH(x, h) <= 1).map(h => [h, h.id, h.lvOv, h.costOv]); old(x); for (const [h, id, lv, c] of L) if (x.me.hand.includes(h) && h.id === id) { if (lv === undefined) { delete h.lvOv; delete h.costOv; } else { h.lvOv = lv; h.costOv = c; } } };
AFTER.M00675 = (x, old) => { if (x.A.some(u => u.kills > 0) && x.foe.grave.some(c => c.kills > 0)) old(x); };
P.M00682 = x => { for (const [L, Q] of [[x.B, x.foe], [x.A, x.me]]) for (const u of L) { const n = Math.min(x.colored(u), 10 - u.lv); if (n > 0) { upTurn(u, n); Q.nextSoul.t -= n; } } };
P.M00743 = x => { const a = x.A[0]; if (!a) return; const d = x.raw(a, 'dp'), t = x.B.find(v => x.raw(v, 'dp') === d); if (!t) { die(x, a); return; } const i = a.slot; if (a.item) x.me.grave.push(a.item); x.me.field[i] = null; x.me.grave.push(a.card); x.moveTo(t, x.me, i); };
AFTER.M00791 = (x, old) => { if (x.A.length > 1) old(x); };
P.M00795 = x => { const n = room(x, x.me) + room(x, x.foe); if (!room(x, x.me)) return; const u = x.putAt(x.me, next(x), 'U00030'); if (u) { u.base = { ...u.base, hp: n }; costF(x, u, {}, n); } };
P.M00800 = x => { let n = x.me.lp, j = 0; const kost = h => { const k = h.costOv || cd(x, h).cost || { a: {}, t: lvH(x, h) }; return { a: { ...k.a }, t: k.t }; }; for (let i = 0; i < x.me.hand.length && n > 0; i++) { const h = x.me.hand[i]; if (!h || cd(x, h).t === 'L') continue; while (j < x.foe.hand.length && (!x.foe.hand[j] || cd(x, x.foe.hand[j]).t === 'L')) j++; if (j >= x.foe.hand.length) break; const o = x.foe.hand[j], a = kost(h), b = kost(o), la = lvH(x, h), lb = lvH(x, o); setH(h, b, lb); setH(o, a, la); x.me.hand[i] = o; x.foe.hand[j] = h; j++; n--; } x.me.lp = x.me.lp - 2; };
AFTER.M00867 = (x, old) => { if (x.B.some(u => u.kills > 0)) old(x); };
P.M00935 = x => { const h = handU(x, x.me).find(c => cd(x, c).race === '펭귄'); let L; if (room(x, x.foe)) { if (h) { const n = x.nlen(cd(x, h)); x.putAt(x.foe, end(x.foe), x.takeHand(x.me, h), { stun: true }); L = x.foe.field.filter(u => u?.kind === 'U'); x.add(L, { dp: -n }); } } else return; L = x.foe.field.filter(u => u?.kind === 'U'); const k = L.filter(u => x.d(u).race === '펭귄').length; if (k) x.add(L, { hp: -k }); };
AFTER.M00951 = (x, old) => { const L = x.B.map(u => [u, x.raw(u, 'dp'), Math.ceil(Math.max(x.nlen(x.d(u)), 6 - x.nlen(x.d(u))) / 2)]); old(x); for (const [u, d, n] of L) { const k = d - n - x.raw(u, 'dp'); if (x.live(u) && k < 0) x.add([u], { dp: k }); } };
P.M01008 = x => { const S1 = idList('U', '1219 1972 5 214 348 54'), S2 = idList('U', '2022 1768 1131 1437 114 170'), S3 = idList('U', '1316 1818 280 1667 762 954'), u = x.A.find(v => (x.d(v).eq || []).length === 1 && x.d(v).eq[0] === '장비'); if (!u) return; const v = (cnt(x.foe) - cnt(x.me)) * 15 + x.me.soul.t * 10, h = x.hands(x.me).length, id = v < 30 ? S1[x.turn % 6] : (v >= 50 ? S3 : S2)[(h + v) % 6]; die(x, u); if (room(x, x.me)) x.putAt(x.me, next(x), id); };
P.M01027 = x => { const L6 = idList('U', '1390 282 1230 1408 375 787 331 2670'), L1 = idList('U', '1388 1276 1453 1557 1700 1659 1528 3008'), h = x.hands(x.me)[0]; if (!h || !room(x, x.me)) return; const i = { 암흑: 0, 불: 1, 물: 2, 숲: 3, 금속: 4, 대지: 5, 빛: 6 }[cd(x, h).at] ?? 7; toss(x, x.me, h); const n = sum(x.hands(x.foe), c => (cd(x, c).t === 'L' ? 0 : lvH(x, c))); x.putAt(x.me, next(x), (n > 0 && n % 2 ? L1 : L6)[i]); };
P.M01455 = x => { const pl = u => !atkSk(x, u) && !defSk(x, u), n = x.A.filter(pl).length; if (!n) return; for (const u of x.B.filter(v => !pl(v)).slice(0, n)) { x.grant([u], '일반공격'); x.add([u], { ap: -n }); u.mods.push({ s: 'rate', d: -n / 10, until: 'turn' }); } };
P.M01506 = x => { const t = top(x.B, u => x.raw(u, 'ap')); if (!t) return; const n = x.raw(t, 'ap'), d = 9 - n; for (const u of x.B) { if (x.raw(u, 'ap') === n) { x.set([u], { ap: 9 }); continue; } if (d <= 0) continue; const a = Math.min(d, x.raw(u, 'ap')), b = d - a > 0 ? Math.min(d, x.raw(u, 'dp')) : 0, c = Math.max(0, d - a - b); x.add([u], { ap: -a, dp: -b, hp: -c }); } };
AFTER.M01790 = (x, old) => { if (x.B.some(u => u.item) && x.A[0] && !x.A[0].item) old(x); };
P.M01838 = x => { const N = '첩보원의귀환', H = x.hands(x.foe).filter(h => ['U', 'M'].includes(cd(x, h).t)), h = H.find(c => (c.nameOv || cd(x, c).n) === N); if (h && room(x, x.me)) { x.putAt(x.me, end(x.me), x.takeHand(x.foe, h), { stun: true }); return; } const t = top(H, c => lvH(x, c)); if (t) t.nameOv = N; };
P.M01886 = x => { for (const L of [x.A, x.B]) { const t = top(L, u => u.lv); if (t) stLater(x, t, '금욕', 4); } };
P.M01977 = x => { for (const h of handU(x, x.foe)) if (!h.gear) h.gear = 'I00564'; for (const u of x.A) if (!u.item) x.equip(u, 'I00776'); const n = [...x.A, ...x.B].filter(u => u.item).length; x.me.lp += n; x.foe.lp += n; };
AFTER.M01989 = (x, old) => { if (x.hands(x.me).some(h => cd(x, h).t === 'L' && cd(x, h).at === '대지')) old(x); };
P.M01991 = x => { const G = x.foe.grave; let n = Math.min(2, room(x, x.foe)), s = 0; for (let i = 0; i < G.length && n > 0;) { if (cd(x, G[i]).t !== 'U') { i++; continue; } const c = G.splice(i, 1)[0], u = x.putAt(x.foe, 0, c); if (u) s += u.lv; n--; } if (s) x.add(x.A, { ap: 2 * s, hp: 2 * s }); };
P.M02010 = x => { const n = Q => Q.grave.filter(c => cd(x, c).t === 'U' && ((c.st || []).length || (c.hst || []).length)).length, a = n(x.me), b = n(x.foe); x.set(x.A, { ap: a }); if (b) x.pool(x.B, b, DH); };
P.M02015 = x => { const s = x.foe.soul.t, id = s <= 0 ? 'U03503' : s % 2 ? 'U01849' : 'U00040'; for (let n = room(x, x.foe); n > 0; n--) { const u = x.putAt(x.foe, end(x.foe), id); if (u) stLater(x, u, '속박', 1); } };
P.M02053 = x => { const u = x.A.find(v => x.d(v).race === '엘프'); if (!u || !x.handEmpty(x.me)) return; x.handTo(u, x.me); const t = x.B.at(-1); if (!t) return; stLater(x, t, '속박', 1); if (room(x, x.me)) x.moveTo(t, x.me, next(x)); };
P.M02076 = x => { let d = 0, h = 0; for (const u of x.A) { const c = u.coinEff || u.coin || {}; d = c.dp?.n || d; h = c.hp?.n || h;   // 원작은 앞 유닛의 수치가 다음 유닛으로 이어짐
  x.coinTurn([u], (q, k) => (k === 'ap' ? (q && d ? { ...q, n: Math.min(5, q.n + d) } : undefined) : q ? { ...q, n: 0 } : undefined)); if (h) x.add([u], { hp: h }); } };
P.M02428 = x => { for (const u of x.B) if (atkSk(x, u) || defSk(x, u)) { x.status([u], '망각', 2); x.me.grave.pop(); } };
P.M02968 = x => { let s = 0; for (const Q of [x.me, x.foe]) { const h = handU(x, Q)[0]; if (!h) continue; const d = cd(x,h); s += reduceHandUp(x,h,x.handUp(h)); h.hst = [...(h.hst || []).filter(q => !/열사/.test(q.name)), { name: d.at && d.at !== '없음' ? '열사' : '중급열사', turns: 2 }]; } const n = Math.ceil(s / 2); if (n && x.A[0]) x.add([x.A[0]], { ap: n, hp: n }); };
P.M03298 = x => { const n = Math.floor(x.turn / 10) + 1, G = x.foe.grave; if (!G.some(c => cd(x, c).t === 'I')) { for (let i = 0; i < n; i++) { const c = newCard(x, 'I00421'); setH(c, { a: {}, t: 3 }, 3); G.push(c); } return; } for (let k = 0; k < n && x.handEmpty(x.me); k++) { const i = G.findLastIndex(c => cd(x, c).t === 'I'); if (i < 0) break; x.addHand(x.me, ncs(x, G.splice(i, 1)[0])); } };
AFTER.M03420 = (x, old) => { if (handU(x, x.me).length) old(x); };
P.M03564 = x => { let n = x.A.filter(u => x.d(u).race === '에카마엘').length + 1; for (const u of x.B) { const d = x.raw(u, 'dp'); if (n <= 0 || d <= 0 || ['★', '▲'].includes(symOf(u, 'dp'))) continue; const b = Math.max(0, Math.min(d, u.base.dp)); if (b) permM(x, u, { dp: -b }); if (d > b) x.addT([u], { dp: b - d }, 'n_turns:1'); x.addT([u], { hp: Math.ceil(x.raw(u, 'hp') / d) - x.raw(u, 'hp') }, 'n_turns:1'); n--; } };

P.M03607 = x => { x.status(x.A.filter(u => x.d(u).race === '뮤턴트' && !(u.st || []).some(s => s.name === '돌연변이')), '돌연변이', 2); x.me.grave.push(newCard(x, 'M02557'), newCard(x, 'M02556')); };

P.M00085 = x => { x.set(x.A, { ap: 4, hp: 5 }); for (const u of x.A) u.eqOv = ['야수']; };
P.M00774 = x => { const L = x.me.back, a = L[0]; if (L.length <= 1 || !(x.prod(a).t > 0)) return; const b = L.pop(), n = x.prod(b).t, p = x.prod(a); x.me.grave.push(b); a.prodOv = { a: { ...p.a }, t: Math.min(9, p.t + n) }; };
P.M01947 = x => { const H = handU(x, x.me), n = H.length; if (n) x.add(x.A, { dp: -n }); for (const h of H) h.hst = [...(h.hst || []).filter(s => !/분노/.test(s.name)), { name: '하급분노', turns: 3 }]; };

P.M01028 = x => { for (const Q of [x.me, x.foe]) { const c = {}; for (const L of Q.back) { const a = cd(x, L).at; c[a] = (c[a] || 0) + 1; } const [a = 0, b = 0] = Object.values(c).sort((p, q) => q - p); for (let n = Math.min(Math.floor((a - b) / 3), room(x, Q)); n > 0; n--) x.putAt(Q, Q === x.me ? next(x) : 0, 'U00005'); } };
P.M03472 = x => { const u = x.A.at(-1); if (u && !u.item) { x.equip(u, ['I01227', 'I00352', 'I00773', 'I00612'][(x.foe.grave.length + 10 - x.foe.back.length + 6 - x.hands(x.me).length + cnt(x.me)) % 4]); x.status([u], '에그그로잉', 1); } const t = top(x.B, v => v.lv); if (t) { stop([t]); x.status([t], '중급망각', 3); } const a = x.hands(x.me)[0], b = x.hands(x.foe)[0]; if (a && b && par(lvH(x, a), lvH(x, b))) x.hero('세인트소울'); };

P.M03272 = x => { const L = x.B, n = L.length; if (!n) return; const t = L[(fSum(x, x.me) + lSum(x, x.foe) + fSum(x, x.foe)) % n], k = Math.floor(x.nlen(x.d(t)) / 2); if (x.handEmpty(x.foe)) x.handTo(t, x.foe); const F = x.foe.field.filter(u => u?.kind === 'U'); if (F.length > 1) x.add([F[0]], { ap: -k, hp: -k }); if (F.length) x.add([F.at(-1)], { ap: -k, hp: -k }); };


// ---------- 12-25 마법 다시 보기 ----------
// 원시의힘: 원작은 HP를 아군 필드 유닛 1·2에게 주는 것으로 보이나 한 경우가 설명되지 않아 카드 글대로(애니멀 1)
P.M03793 = x => { const L = x.A.filter(u => x.d(u).race === '애니멀'); if (!L.length) return; const n = Math.max(0, ...L.map(u => x.raw(u, 'ap'))), h = Math.max(0, ...L.map(u => x.raw(u, 'hp'))); if (n) x.add(x.B.slice(0, 2), { ap: -n, dp: -n }); if (h && L.find(u => x.raw(u, 'hp') === h).slot > 0) x.add(x.A.slice(0, 2), { hp: h }); };   // 원작: 체력은 아군 필드 유닛 1·2에게, 체력이 가장 높은 애니멀이 맨 앞 칸이면 발동 안 함
// 재력과시: 앞에서부터 짝지어 코인 수(가장 많은 것)를 비교. 원작은 아군이 적을 때 상대와 같은 칸 번호의 아군을 멈춤(원작 그대로)
P.M00616 = x => { const mc = u => Math.max(0, ...['ap', 'dp', 'hp'].map(k => x.coinN(u, k))), A = [...x.A], B = [...x.B]; for (let i = 0; i < Math.min(A.length, B.length); i++) { const a = mc(A[i]), b = mc(B[i]); if (a > b) stop([B[i]]); else if (a < b) { const u = x.me.field[B[i].slot]; if (u?.kind === 'U') stop([u]); } } };
// 봉인의결계: 양쪽을 따로 처리(백필드가 꽉 찬 쪽만 무효), 바뀐 유닛 카드는 소각장으로
P.M01571 = x => { for (const [Q, L] of [[x.foe, x.B], [x.me, x.A]]) { const u = L[0]; if (!x.A[0] && Q === x.me) continue; if (!u || Q.back.length >= x.S.opt.backfield) continue; const nm = { 암흑: '묘지', 불: '용암폭포', 물: '폭포', 숲: '요정의숲', 금속: '요새', 대지: '모래언덕', 빛: '창공' }[u.atOv || x.d(u).at]; if (!nm) continue; const c = u.card; if (u.item) Q.grave.push(u.item); Q.field[u.slot] = null; Q.grave.push(c); x.newLand(Q, nm); } };
// 장인의수리: 소각한 핸드 유닛은 소각장에도 남지 않음
AFTER.M02689 = (x, old) => { const G = x.me.grave, H = x.hands(x.me).slice(); old(x); for (const h of H) if (!x.hands(x.me).includes(h)) { const i = G.lastIndexOf(h); if (i >= 0) G.splice(i, 1); } };
// 촌장의주술: 암흑이 섞인 듀얼유닛 1 AP/HP 영구+1, 듀얼아이템 1을 낀 유닛의 아이템 AP/HP+1
AFTER.M03273 = (x, old) => { const dark = c => { const a = (c.costOv || cd(x, c).cost)?.a || {}; return Object.keys(a).filter(k => a[k] > 0).length >= 2 && a.암흑 > 0; }; const u = x.A.find(v => dark(v.card)), w = x.A.find(v => v.item && dark(v.item)), n = x.A.length; old(x); if (!n || !(x.A.length > n || u || w)) return; for (const v of [u, w]) if (v) x.addT([v], { ap: 1, hp: 1 }, 'permanent'); };
// 영혼을판아이: 필드에 자리가 없으면 적 무소울도 늘지 않음
AFTER.M00773 = (x, old) => { const N = x.foe.nextSoul, t = N.t, n = x.A.length; old(x); if (x.me.field.filter(u => u?.kind === 'U').length <= n) N.t = t; };

P.M00987 = x => { const L = x.me.back.slice(0, 2); if (L.length < 2) return; const n = L.reduce((s, l) => s + x.len(l), 0) + 2; for (const l of L) { x.me.back.splice(x.me.back.indexOf(l), 1); x.me.grave.push(l); } x.pool(x.B, n, ['dp', 'hp']); };
// 일대일대결: 아군 유닛 수를 넘는 뒤쪽 적 유닛을 행동불능
P.M00238 = x => { const n = x.A.length; if (n) stop(x.B.slice(n)); };
AFTER.M02861 = (x, old) => { const h = handU(x, x.me)[0]; if (h && cd(x, h).n !== '레아이이르') { if (['U03209', 'U06769', 'U07102'].includes(h.id)) x.status(x.B, '만취', 3); return; } old(x); };
// 꿈꾸는소녀들: 핸드의 윈디가 먼저
AFTER.M03520 = (x, old) => { const h = x.hands(x.me).find(c => cd(x, c).n === '윈디'); if (!h && !x.A.some(u => x.d(u).n === '윈디') && !room(x, x.me)) { x.add(x.B, { ap: -1, dp: -1, hp: -1 }); return; } if (!h || !x.A.some(u => x.d(u).n === '윈디')) return old(x); x.add(x.B, { ap: -1, dp: -1, hp: -1 }); h.hm = [...(h.hm || []), { s: 'ap', d: 3, perm: true }, { s: 'hp', d: 3, perm: true }]; };

AFTER.M02330 = (x, old) => { const B = x.foe.back.slice(), N = [x.me, x.foe].map(Q => Q.nextSoul.t); old(x); const l = B.find(l => !x.foe.back.includes(l)), at = l && cd(x, l).at; if (!at || !['암흑', '불', '물', '숲', '금속', '대지', '빛'].includes(at)) return; [x.me, x.foe].forEach((Q, i) => { const n = Q.nextSoul.t - N[i]; if (n > 0) Q.nextSoul.a[at] = (Q.nextSoul.a[at] || 0) + n; }); };
AFTER.M02172 = (x, old) => { const L = x.hands(x.me).map(c => [c, c.id]); old(x); const e = L.find(([c, id]) => c.id !== id && x.hands(x.me).includes(c)) || L.find(([c, id]) => id === 'L00051' && x.hands(x.me).includes(c)); if (e) x.me.grave.push(newCard(x, e[1])); };

// ---------- 이름 비교 함수를 되살려 처음 대조한 마법(12-25 밤) ----------
const ranked = (x, n) => x.A.find(u => x.d(u).n === n && x.d(u).rk);          // 'N랭크 이상'은 랭크 표시가 있는 카드만
const moreSoul = (x, l, n) => { const p = x.prod(l); if (p.t < 9) l.prodOv = { a: { ...p.a }, t: Math.min(9, p.t + n) }; };
const numOf = c => 'LUIME'.indexOf(String(c.id)[0]) * 100000 + (+String(c.id).slice(1) || 0);
const colorOfCast = x => sum(Object.values((x.src?.costOv || x.S.cards[x.src?.id]?.cost || {}).a || {}), v => v);
P.M02454 = x => { const w = ranked(x, '아이스엑서'), v = colorOfCast(x) + (w ? x.raw(w, 'dp') : 0), k = Math.ceil(x.hands(x.me).length / 2); if (v > 0) x.add(x.B.slice(0, k), { ap: -v, dp: -v, hp: -v }); };
P.M02457 = x => { const w = ranked(x, '인탱글러'), th = x.srcLv() + (w ? x.raw(w, 'hp') : 0), k = x.hands(x.me).filter(c => cd(x, c).at === '숲').length, v = x.handEmpty(x.me) + 1; x.add(x.B.filter(u => x.raw(u, 'hp') < th).slice(0, k), { ap: -v, dp: -v }); };
P.M02471 = x => {
  const n = [...x.hands(x.me), ...x.me.grave].filter(c => c.id === 'M02471').length + 1;
  if (!x.A.some(u => x.d(u).n === '네추럴마스터')) return void x.dmg(x.B.slice(0, n), 2, 'DP→HP');
  x.dmg(x.B, 2, 'DP→HP'); const l = x.me.back.filter(l => cd(x, l).at === '숲').at(-1); if (l) moreSoul(x, l, 1);
};
// 데스볼트: 타락천사가 있으면 백필드 첫 지형의 생성 무소울이 영구히 1 늘어남
P.M00834 = x => {
  const e = x.B.at(-1); if (!e) return; const k = e.kills || 0, fallen = x.A.some(u => x.d(u).n === '타락천사'); x.kill([e]);
  if (fallen) { if (x.me.back[0]) moreSoul(x, x.me.back[0], 1); return; }
  let n = k; for (const l of [...x.me.back]) if (n > 0 && cd(x, l).lp === 1) { delete l.prodOv; l.id = 'L00069'; n--; }
};
// 이름이 '아스크긴'인 유닛만
AFTER.M03312 = (x, old) => { const G = x.me.grave, hide = G.filter(c => cd(x, c).t === 'U' && cd(x, c).n !== '아스크긴'); if (!G.some(c => cd(x, c).t === 'U' && cd(x, c).n === '아스크긴')) { x.me.grave = hide.length ? G.filter(c => !hide.includes(c)) : G; old(x); x.me.grave = G; return; }
  const pick = G.filter(c => !hide.includes(c)); x.me.grave = [...pick]; old(x);   // 소속이 아니라 이름이 '아스크긴'인 유닛만 옴(원작 대조 1-1)
  const out = pick.filter(c => !x.me.grave.includes(c)), add = x.me.grave.filter(c => !pick.includes(c)); x.me.grave = [...G.filter(c => !out.includes(c)), ...add]; };
P.M02466 = x => {
  const g = ranked(x, '헤븐가이드'); if (!g) return; const I = ['I00003', 'I00964', 'I00853', 'I00646', 'I00238', 'I00389', 'I01096'];
  const base = numOf((x.foe.field.find(Boolean) || {}).card || { id: 'L0' }) + numOf((x.me.field.find(Boolean) || {}).card || { id: 'L0' }), L = [...x.B]; let left = Math.min(x.neutral(g), L.length), made = 0;
  for (let i = 0; i < L.length && left > 0; i++) if (!L[i].item) { x.equip(L[i], I[(base + (i + 1) * (x.me.back.length + 1)) % 7]); made++; left--; }
  const l = made && x.me.back.find(l => x.prod(l).t > 0); if (l) moreSoul(x, l, made);
};
P.M02687 = x => { const n = Math.ceil(x.A.filter(u => u.lv <= 2).length / 2)   /* 원작은 속성을 안 봄 */ + (x.hands(x.me).some(c => cd(x, c).n === '거대화') ? 1 : 0), L = x.B.slice(0, n); x.status(L, '추락', 2); x.grant(L, '일반공격'); };
AFTER.M03151 = (x, old) => { if (room(x, x.me) > 0) old(x); };
P.M03332 = x => {
  const u = x.A[0]; if (!u) return; const land = x.me.back.find(l => l.id === 'L00093'), i = x.me.grave.findLastIndex(c => cd(x, c).t === 'U');
  if (x.d(u).n === '도플갱어' && land && room(x, x.me) > 0) {
    if (i >= 0) { const [c] = x.me.grave.splice(i, 1); x.summonAt(c.id, 'last', { card: c, stun: true }); }
    delete land.prodOv; land.id = 'L00174'; return;
  }
  const n = x.up(u) + 1, F = x.me.field.filter(Boolean), k = (sum(x.foe.field.filter(Boolean), v => numOf(v.card)) + sum(F, v => v.lv || 0)) % 6, c = u.card, at = u.slot;
  x.morphTo(u, ['U00164', 'U04211', 'U04212', 'U04213', 'U04214', 'U04215'][k]); if (x.me.field[at] === u) return;
  c.hadd = { ...c.hadd, ap: (c.hadd?.ap || 0) + n, hp: (c.hadd?.hp || 0) + n }; if (!x.me.grave.includes(c)) x.me.grave.push(c);
};

// 마을축제: 넷 중 하나만 있어도 발동
P.M02958 = x => { if (x.A.some(u => ['스렌', '계약의복수자', '에린', '플레임댄서'].includes(x.d(u).n))) x.add(x.B.slice(1, -1), { ap: -6, hp: -6 }); };
// 사신의탐색: 저승사자가 있는 방어턴이면 적 1·2·3번은 1 대신 1·2·3 데미지. 인공체는 깎은 양의 합
P.M03487 = x => {
  const on = !x.attacking() && x.A.some(u => x.d(u).n === '저승사자'), B = [...x.B], n = x.A.length + sum(B.map((u, i) => (on && i < 3 ? i + 1 : 1)), v => v);
  x.add(x.A, { hp: -1 }); B.forEach((u, i) => x.add([u], { hp: -(on && i < 3 ? i + 1 : 1) }));
  if (room(x, x.me) <= 0) return; const old = new Set(x.me.field); x.summonAt('U00508', 'last', { stun: !on }); const u = x.me.field.find(v => v && !old.has(v)); if (u) { u.base.ap = n; u.base.hp = n; }
};
P.M02179 = x => {
  const n = [...x.hands(x.me), ...x.me.grave].filter(c => c.id === 'M02180' || cd(x, c).n === '미궁배회').length + 1, H = x.A.filter(u => (u.affOv || x.d(u).aff) === '헬시리온'), c0 = H[0]?.coin.ap, src = c0 && { ...c0, n: Math.max(0, Math.min(5, c0.n + (H[0].stCoin?.ap || 0))) }, T = x.B.slice(0, n);
  if (H.length) { x.coinTurn(T, () => (src ? { ...src } : null)); for (const u of T) u.stCoin = null; x.grant(H.slice(0, T.length), '일격필살'); }
  x.status(x.A.slice(0, n), '중급생명회복', 2);   // 헬시리온이 아니어도 앞에서부터(원작)
};
P.M01222 = x => { const W = { 장비: '야수', 야수: '마법', 마법: '장비' }, K = u => { const e = x.d(u).eq || []; return e.length === 1 ? e[0] : ''; }; x.A.forEach((a, i) => { const b = x.B[i], p = K(a), q = b && K(b); if (!b || !p || !q) return; const t = W[p] === q ? a : W[q] === p ? b : null; if (t) x.symbol([t], 'ap=★0'); }); };

// ── 드문 경우까지 맞춘 것(12-25 밤, 장면 14개씩) ──
const anySk = (x, u) => atkSk(x, u) || defSk(x, u);   // 특수기술 = 공격기술, 없으면 방어기술
const lostU = (x, u) => { const Q = x.S.players[u.owner]; Q.field[u.slot] = null; const L = Q.field.filter(Boolean); L.forEach((c, i) => { c.slot = i; }); for (let i = 0; i < Q.field.length; i++) Q.field[i] = L[i] || null; };   // 갈 자리가 없으면 그대로 사라짐(원작)
P.M00138 = x => {
  const u = x.A[0]; if (!u) return; const same = () => ({ ...u.card, k: x.S.uid++, made: true });
  if (u.card.id === 'U00019') { for (let n = room(x, x.me); n > 0; n--) x.putAt(x.me, end(x.me), same()); return; }
  if (x.d(u).race !== '슬라임' || u.lv > 4) return;
  for (let i = 0; i < 2 && room(x, x.me); i++) { const n = x.putAt(x.me, end(x.me), same()); if (n && u.item) x.equip(n, x.idOf('아쿠아봄', 'I')); }
};
P.M00175 = x => { const all = x.A.length > 0 && x.A.every(u => x.d(u).race === '골렘'), n = Math.min(room(x, x.me), x.me.back.length, 2), at = next(x); for (let i = 0; i < n; i++) { const u = x.putAt(x.me, at + i, 'U00040'); if (u) x.equip(u, 'I00027'); } const k = Math.max(0, n) - (all ? 1 : 0); if (k > 0) x.dropLands(x.me, () => true, k); };
P.M00321 = x => { for (const u of [...x.A]) { const e = u.eqOv || x.d(u).eq || []; if (!e.includes('장비') && !e.includes('마법')) continue; const at = u.slot; x.morphTo(u, 'U00345'); const v = x.me.field[at]; if (v?.kind === 'U') x.addOwn([v], '광분공격'); drop(x.me, 2); if (x.A.some(w => ['라오', '라오스크'].includes(x.d(w).n)) && x.handEmpty(x.me)) x.addHand(x.me, newCard(x, 'U00345')); } };
AFTER.M00696 = (x, old) => { const all = handU(x, x.me), T = all.filter(h => lvH(x, h) <= 3), G = x.me.grave, n = Math.min(all.length, G.filter(c => cd(x, c).t === 'U').length); for (let i = 0; i < n; i++) { const c = topU(x, x.me); if (!c) break; const h = T[i]; if (h) { const b = x.base(cd(x, c)); h.hm = [...(h.hm || []), ...['ap', 'dp', 'hp'].map(k => ({ s: k, set: b[k], perm: true }))]; } } };
P.M00791 = x => {
  const b = x.A.at(-1); if (x.A.length < 2) return; const back = ['U05566', 'U00745'].includes(b.card.id) || x.A.some(u => x.d(u).n === '티니아');
  x.set(x.A, Object.fromEntries(['ap', 'dp', 'hp'].map(k => [k, x.raw(b, k)]))); if (!back) x.status([b], '행동불능', 1); else if (x.handEmpty(x.me)) x.addHand(x.me, self(x));
};
P.M01075 = x => {
  if (room(x, x.foe)) { const c = topU(x, x.me); if (c) x.putAt(x.foe, end(x.foe), c); }
  const u = x.A[0]; if (u) { if (room(x, x.foe)) x.moveTo(u, x.foe, end(x.foe), false); else lostU(x, u); }
  if (room(x, x.me)) { const c = topU(x, x.foe); if (c) x.putAt(x.me, next(x), c); }
};
P.M01303 = x => {   // 무작위가 아니라 카드 수로 정해짐
  if (!room(x, x.me)) return; const L = idList('U', '1857 1237 1198 3114 902 1982 909 749 496 1910');
  const p = (cnt(x.foe) + x.hands(x.me).length + x.me.deck.length) % 10, q = (x.hands(x.foe).length + x.foe.deck.length + cnt(x.me)) % 5; x.putAt(x.me, next(x), L[([2, 5, 8].includes(p) ? 5 : 0) + q]);
};
AFTER.M01514 = (x, old) => { const s = x.me.soul, d = Math.floor((x.A.reduce((m, u) => Math.max(m, u.lv), 0) + x.srcLv() + (x.A.some(u => x.d(u).n === '파이어마스터') ? 2 : 0) + (handU(x, x.me).some(h => cd(x, h).n === '파이어마스터') ? 1 : 0)) / 3);
  if (room(x, x.me) > 0 && (s.a.불 || 0) >= d) return void old(x); const was = { a: { ...s.a }, t: s.t }, t = top(x.A, u => u.lv), lv = t && { lv: t.lv, upd: t.upd, lvBack: t.lvBack, updBack: t.updBack, soulOv: t.soulOv }, had = new Set(x.me.field); old(x); s.a = was.a; s.t = was.t; if (t && x.live(t)) Object.assign(t, lv); for (const c of x.me.field) if (c && !had.has(c) && c.card.id === 'M01514') lostU(x, c); };
P.M01515 = x => {
  const a = x.A[0]; if (!x.pureSoul('금속') || !a) return; const lv = a.lv, meta = x.both(x.me, '메탈마스터') > 0, at = next(x), made = [];
  while (room(x, x.me)) { const c = x.me.grave.findLast(c => c !== x.src && cd(x, c).t === 'U' && lvH(x, c) > lv); if (!c) break; x.me.grave.splice(x.me.grave.indexOf(c), 1); const u = x.putAt(x.me, at, c); if (!u) break; made.push(u); }
  const st = t => made.forEach(u => stLater(x, u, '금욕', t)); if (made.length === 1) st(meta ? Infinity : 1); else if (meta) st(1);
};
P.M01621 = x => { const u = x.A[0]; if (!u || !room(x, x.me)) return; const n = x.st(u, 'ap'), c = topU(x, x.me, (d, c) => lvH(x, c) === n); die(x, u); if (c) x.putAt(x.me, next(x), c); };
P.M01626 = x => { const e = x.B.at(-1); if (!e || x.A.filter(u => x.d(u).race === '독').length < x.B.length) return; die(x, e); const G = x.me.grave, i = G.findLastIndex(c => cd(x, c).n === '숲의폭군'), j = G.findLastIndex(c => cd(x, c).n === '새벽의늑대'); if (i < 0 && j < 0) return; G.splice(Math.max(i, j), 1); x.me.nextSoul.t += 2; x.me.nextSoul.a.숲 = (x.me.nextSoul.a.숲 || 0) + 2; };
P.M01667 = x => { const a = x.A.find(u => x.d(u).aff === '조커'); if (!a || !x.handEmpty(x.me)) return; x.toHand([a]); const t = x.B[0]; if (!t || !room(x, x.me)) return; const u = x.moveTo(t, x.me, next(x), false) || t; x.status([u], '속박', 1); };
AFTER.M02003 = (x, old) => { const f = s => String(s || '').split('/').includes('광분공격'), n = x.A.filter(u => f(x.skill(u))).length + handU(x, x.me).filter(h => f(cd(x, h).sk)).length; for (const e of x.B.slice(0, n)) { const d = x.st(e, 'hp') - 2; if (!d) continue; x.set([e], { hp: 2 }); x.add([e], { ap: Math.abs(d) }); } };
P.M01924 = x => { const t = top(x.B, u => x.up(u)); if (!t || x.up(t) <= 0) return; let n = Math.ceil(x.colored(t) / 2); die(x, t); for (const h of x.hands(x.me)) if (n-- > 0) { x.me.hand[x.me.hand.indexOf(h)] = newCard(x, 'L00086'); x.me.grave.push(h); } };
P.M02031 = x => {
  const c = handU(x, x.me).find(h => (cd(x, h).eq || []).includes('야수')); if (!c) return; const lv = lvH(x, c), n = sum(Object.values((c.costOv || cd(x, c).cost || {}).a || {}), v => v);   // 데미지는 핸드 유닛의 유소울(원작)
  c.hm = [...(c.hm || []), { s: 'ap', set: 1, perm: true }, { s: 'hp', set: 1, perm: true }]; const h = Math.max(1, Math.floor(lv / 2)); setH(c, { a: { 숲: h }, t: h }, h);
  for (const u of [...x.B]) if (u.lv <= lv) x.add([u], { hp: -n }); else { const m = x.neutral(u); if (m) x.add([u], { ap: -m }); }
};
P.M01679 = x => { const D = x.B.map(u => x.d(u)), r = new Set(D.map(d => d.race).filter(v => v !== '없음')).size, a = new Set(D.map(d => d.aff).filter(v => v !== '없음')).size; x.add(x.B, { ap: -r, hp: -a }); };
P.M03044 = x => {
  const n = x.A.filter(u => x.d(u).at === '금속').length, L = x.B.slice(0, n).map(u => [u, x.st(u, 'dp') + 1]); for (const [u, k] of L) x.add([u], { ap: -k, hp: -k });
  if (!x.A.length || !x.A.every(u => x.d(u).aff === '머시너리')) return; const u = x.A.find(v => x.d(v).n === '레아이이르'); if (u) x.status([u], '스피시즈', 3);
};
P.M03232 = x => {
  const h = handU(x, x.me).find(c => cd(x, c).aff === '다크로어'); if (!h || !room(x, x.me)) return; const lv = lvH(x, h); takeOut(x.me, h); x.putAt(x.me, end(x.me), h);
  const c = topU(x, x.me, (d, g) => d.aff === '다크로어' && lvH(x, g) <= lv); if (c && x.handEmpty(x.me)) x.addHand(x.me, c);
};
P.M03825 = x => {
  const n = Math.min(4, handU(x, x.foe).length + x.B.length), T = x.A.filter(u => x.d(u).at === '숲').slice(0, 3);
  if (n > 0) { x.symbol(T, 'ap=▲;dp=▲'); x.add(T, { ap: n, hp: n }); const c = handU(x, x.me).filter(h => cd(x, h).at === '숲').reduce((m, h) => (!m || lvH(x, h) < lvH(x, m) ? h : m), null);
    if (c) { if (T.length) c.hm = [...(c.hm || []), { s: 'dp', d: T.length, perm: true }]; reduceHandUp(x,c,1); } }
  slot1(x, '자금부족');
};
P.M02198 = x => { const u = x.A[0], c = x.me.hand[0]; if (!u) return; stop([u]); if (!c || cd(x, c).t === 'L') return; const a = u.lv, b = lvH(x, c), ka = x.d(u).at, kc = cd(x, c).at; costF(x, u, ALLAT.includes(ka) ? { [ka]: b } : {}, ALLAT.includes(ka) ? 0 : b); setH(c, ALLAT.includes(kc) ? { a: { [kc]: a }, t: a } : { a: {}, t: a }, a); };
P.M02208 = x => { const a = x.me.back[0]; if (!a) return; const i = x.foe.back.findIndex(L => L.id !== a.id); if (i < 0) return; const old = x.foe.back[i]; x.foe.back[i] = { ...a, k: x.S.uid++, made: true }; x.foe.grave.push(old); };
P.M02247 = x => { const n = x.A.filter(u => x.d(u).aff === '노블').length + [...x.hands(x.me), ...x.me.grave].filter(c => c.id === 'M02246' || cd(x, c).n === '바보인증').length; x.status(x.B.filter(u => u.lv < n), '행동불능', 1); };
AFTER.M02269 = (x, old) => { const c = x.hands(x.foe).find(h => ['M', 'E'].includes(cd(x, h).t)); if (c && !x.handEmpty(x.me)) { toss(x, x.foe, c); return; } old(x); };
P.M02483 = x => { const n = x.B.filter(u => anySk(x, u)).length, m = x.A.filter(u => !anySk(x, u)).length; if (n) x.add(x.B, { ap: -n }); if (m) x.add(x.A, { hp: m }); };
AFTER.M02565 = (x, old) => { if (room(x, x.me) > 0) return void old(x); const i = x.me.grave.findLastIndex(c => cd(x, c).t === 'U' && ['알파', '베타', '감마', '델타', '오메가'].includes(cd(x, c).n)); if (i >= 0) x.me.grave.splice(i, 1); };
P.M02570 = x => { const n = [...x.A.map(u => x.d(u)), ...handU(x, x.me).map(h => cd(x, h))].filter(d => d.at === '빛' || d.race === '아바타').length; if (n) x.add(x.B.slice(0, 3), { ap: -Math.ceil(n / 2), hp: -n }); };
P.M02660 = x => { const a = x.A[0]; if (!a || x.d(a).aff !== '위나라') return; const hero = x.A.find(u => x.d(u).n === '하북의영웅') === a, T = x.B.filter(u => anySk(x, u)).slice(0, 2); x.add(T, { ap: -4 }); if (hero) x.grant(T.filter(x.live), '솔감소'); };
P.M02689 = x => {
  const h = handU(x, x.me).find(c => cd(x, c).race === '크리처'); if (!h || !room(x, x.me)) return; const go = ['알파', '베타'].includes(cd(x, h).n), lv = lvH(x, h); takeOut(x.me, h);
  const e = x.B.find(u => u.lv === lv); if (!e) return; e.raceOv = '크리처'; x.moveTo(e, x.me, end(x.me), !go);
};
P.M02718 = x => { const a = x.A.find(u => ['암흑', '불', '물', '숲', '금속'].includes(x.d(u).at)); if (!a) return; const v = x.st(a, 'ap'), e = x.B.find(u => x.st(u, 'ap') === v); if (!e) return; if (x.handEmpty(x.foe)) x.toHand([e]); else lostU(x, e); if (room(x, x.me)) x.putAt(x.me, next(x), 'U02878'); };
P.M02810 = x => { const a = x.A.find(u => x.d(u).aff === '노블'); if (!a) return; const n = x.up(a), e = x.B.find(u => u.lv > n); if (!e) return; x.morphTo(e, 'U00142'); const k = x.foe.field.filter(u => u?.kind === 'U' && x.d(u).n === '농민').length; if (k) x.add(x.foe.field.filter(u => u?.kind === 'U'), { hp: -k }); };
P.M02838 = x => { const n = x.A.filter(u => x.d(u).aff === '촉나라').length; if (!n) return; x.symbol(x.A, 'ap=▲'); x.add(x.A, { ap: n, hp: Math.ceil(x.A.length / 2) }); };
P.M03026 = x => {
  const k = x.B.length, co = (u, s) => Math.max(0, ...['ap', 'dp', 'hp'].map(k => (u.coin[k]?.op === s ? u.coin[k].n : 0))); for (const u of [...x.B]) { const n = co(u, '-'); if (n) x.add([u], { hp: -n }); }
  if (k) x.add(x.A.filter(u => co(u, '+') > 0).slice(0, 2), { ap: k, hp: k });
};
AFTER.M02944 = (x, old) => { const had = new Set(x.A); old(x); const u = x.me.field.find(v => v?.kind === 'U' && !had.has(v)); if (u && x.me.field.filter(v => v?.kind === 'U' && x.d(v).aff === '미스트캐슬').length > 1) { u.acted = false; u.st = (u.st || []).filter(s => s.name !== '행동불능'); } };
AFTER.M03108 = (x, old) => { const h = x.me.hand[0], ok = h && cd(x, h).at === cd(x, x.src).at; old(x); if (h && !ok && x.me.hand[0]?.id === 'M03108' && x.me.hand[0] !== h) x.me.hand[0] = h; };
P.M03175 = x => {
  const f = d => d.race === '놀'; if (!x.A.length || !x.A.every(u => f(x.d(u)))) return; const h = handU(x, x.me).find(c => f(cd(x, c)) && lvH(x, c) >= 2); if (!h) return;
  x.me.hand[x.me.hand.indexOf(h)] = newCard(x, 'U05778'); x.me.grave.push(h); const n = handU(x, x.me).filter(c => f(cd(x, c))).length + x.A.filter(u => f(x.d(u))).length - 1; if (n > 0) x.dmg(x.B, n, ['dp', 'hp']);
  // 발동 뒤 내 필드·핸드의 카라얀은 모두 기본 AP·HP가 6이 됨(원작 0x6c9393)
  for (const u of x.A) if (x.live(u) && cd(x, u.card).n === '카라얀') { u.base = { ...u.base, ap: 6, hp: 6 }; u.mods = u.mods.filter(m => !(m.s === 'ap' || m.s === 'hp') || m.until === 'equip'); u.dmg = 0; }
  for (const c of handU(x, x.me)) if (cd(x, c).n === '카라얀') { c.hset = { ...c.hset, ap: 6, hp: 6 }; c.hm = (c.hm || []).filter(m => m.s !== 'ap' && m.s !== 'hp'); }
};
P.M03369 = x => {
  if (room(x, x.me) > 0) { const u = x.putAt(x.me, next(x), 'U02114'); if (u) x.equip(u, 'I00875'); const h = x.hands(x.me).find(c => ['U', 'I'].includes(cd(x, c).t)); if (h) lvCut(x, h, 2 - (cd(x, h).t === 'U' ? reduceHandUp(x, h, 2) : 0)); }
  const i = x.me.hand.findIndex(Boolean), n = i >= 0 && cd(x, x.me.hand[i]).n, to = n === '성탄절선물' ? 'U02116' : n === '마법눈덩이' ? 'U03739' : null;
  if (to) { const t = x.S.cards[to].lv; gone(x.me.hand[i]); x.me.hand[i] = { ...newCard(x, to), costOv: { a: {}, t }, lvOv: t, lvPerm: true }; x.setHandUp(x.me.hand[i], 0); }
};
const lvCut = (x, h, n) => { for (let i = 0; i < n && lvH(x, h) > 1; i++) lessH(x, h); };
P.M03381 = x => { const a = x.A[0], e = a && x.B.find(u => x.kind(u) !== x.kind(a)); let n = 0; if (e) { x.status([e], '추락', 99); for (const s of e.st || []) if (s.name === '추락') s.left = s.total = Infinity; n = Math.floor((x.len(e) + (x.d(a).race === '놀' ? 1 : 0)) / 2); } if (n) x.add(x.B.filter(u => !x.has(u, '추락')), { ap: -n, hp: -n }); };
P.M03415 = x => { const G = x.foe.grave, i = G.findLastIndex(c => cd(x, c).t === 'M' && cd(x, c).dp >= 50 && cd(x, c).dp <= 150); if (i >= 0 && room(x, x.me)) { const [c] = G.splice(i, 1); x.putAt(x.me, next(x), c); return; } const u = x.A.find(u => x.up(u) >= 1); if (u) u.upd = (u.upd || 0) - 1; };
P.M03420 = x => { const c = handU(x, x.me)[0]; if (!c) return; x.me.hand[x.me.hand.indexOf(c)] = { ...newCard(x, 'I01148'), costOv: { a: {}, t: 4 }, lvOv: 4, lvPerm: true }; x.me.grave.push(c); const u = x.A[0]; if (u) x.morphTo(u, 'U04112'); for (const Q of [x.me, x.foe]) { const L = Q.back.find(l => { const p = x.prod(l); return !p.t && !sum(Object.values(p.a || {}), v => v); }); if (L) x.dropLands(Q, v => v === L, 1); } };
const swapFirst = (x, old, h, n = x.me.grave.length) => { const i = x.me.hand.indexOf(h), id = h?.id; old(x); if (h && (x.me.hand[i] !== h || h.id !== id)) { gone(h); if (!x.me.grave.includes(h)) x.me.grave.splice(n, 0, newCard(x, id)); } };   // 핸드에서 바뀐 카드가 먼저 소각장으로
AFTER.M03437 = (x, old) => swapFirst(x, old, x.hands(x.me).find(c => cd(x, c).t === 'M' && ['시그마캐논포', '파이널퓨전'].includes(cd(x, c).n)));
AFTER.M03464 = (x, old) => { const h = x.hands(x.me)[0], hit = x.hands(x.foe).some(c => cd(x, c).t === 'M' && lvH(x, c) <= 3); old(x); if (hit && h && cd(x, { id: h.id }).n === '참전' && x.me.hand.includes(h)) { x.me.hand[x.me.hand.indexOf(h)] = newCard(x, h.id); } };
P.M03336 = x => {
  const id = 'U04028', same = x.hands(x.me).length === x.hands(x.foe).length, h = handU(x, x.me).find(c => cd(x, c).at === '금속' && lvH(x, c) <= 3), u = x.A.find(v => x.d(v).at === '금속' && v.lv <= 3);
  if (h) { if (h.id === id && !h.gear) h.gear = 'I00489'; else { x.me.hand[x.me.hand.indexOf(h)] = newCard(x, id); x.me.grave.push(h); } }
  if (u) { if (u.card.id === id && !u.item) x.equip(u, 'I00489'); else x.morphTo(u, id); }
  if (same) x.me.deck.unshift({ id: 'M03336', k: x.S.uid++, made: true, tmOv: '공격' });
};
AFTER.M03612 = (x, old) => { const n = x.me.grave.length, h = x.me.hand[0]; swapFirst(x, old, h && cd(x, h).t === 'M' && cd(x, h).race === '엘프' ? h : null); const G = x.me.grave, i = G.findLastIndex(c => c.id === 'M02053'), j = G.findLastIndex(c => c.id === 'M02286'); if (i >= n && j > i) [G[i], G[j]] = [G[j], G[i]]; };
P.M03119 = x => { x.B.forEach((u, i) => x.add([u], { hp: -(u.slot + 1) })); const f = d => d.n === '레아'; if (x.hands(x.me).some(h => f(cd(x, h))) || x.me.field.some(u => u?.kind === 'U' && f(x.d(u)))) { x.make('하이퍼캐논', 'last', 1); return; } const i = x.me.grave.findLastIndex(c => f(cd(x, c))); if (i >= 0) { const [c] = x.me.grave.splice(i, 1); if (room(x, x.me)) x.putAt(x.me, end(x.me), c); } };
P.M02851 = x => {
  const f = c => cd(x, c).n === '드래곤브레스', n = Math.min(6, x.magics(x.me).filter(m => f(m.card)).length + x.hands(x.me).filter(f).length + x.me.grave.filter(c => c !== x.src && f(c)).length); if (n <= 0) return;
  x.add(x.B.slice(0, 3), { hp: -n }); const dr = d => d.race === '드래곤'; if (handU(x, x.me).filter(h => dr(cd(x, h))).length + x.A.filter(u => dr(x.d(u))).length >= 2) return;
  const i = x.me.grave.findIndex(c => c !== x.src && f(c)); if (i >= 0) x.me.grave.splice(i, 1);
};
AFTER.M01518 = (x, old) => { const n = x.me.grave.length, ord = x.A.map(u => u.card); old(x); const G = x.me.grave, T = G.splice(n); G.push(...ord.filter(c => T.includes(c)), ...T.filter(c => !ord.includes(c))); };
AFTER.M01513 = (x, old) => { const S = [x.me, x.foe].map(Q => [Q, Q.grave.length, x.hands(Q)]); old(x); if (S.some(s => s[1] > s[0].grave.length)) return; for (const [Q, n, H] of S) { const T = Q.grave.splice(n), h = T.filter(c => H.includes(c)); Q.grave.push(...h.sort((a, b) => H.indexOf(b) - H.indexOf(a)), ...T.filter(c => !H.includes(c))); } };
P.M03787 = null; delete P.M03787;
P.M03845 = x => {
  const f = d => d.aff === '아르슬만', m = x.hands(x.me).length, n = x.srcLv() + sum(x.me.field.filter(c => c && f(cd(x, c.card))), c => c.lv || cd(x, c.card).lv || 0) + sum(x.me.hand.slice(0, m).filter(h => h && f(cd(x, h))), h => lvH(x, h)); if (n <= 0) return;
  const G = x.foe.grave, T = [...G].reverse(), isU0 = c => c && cd(x, c).t === 'U', U = Array.from({ length: T.filter(isU0).length }, (_, i) => T.slice(i).find(isU0)).filter(Boolean), c = top(U.filter(c => lvH(x, c) <= n), v => lvH(x, v)); if (!c) return; G.splice(G.indexOf(c), 1);
  const k = sum(Object.values((c.costOv || cd(x, c).cost || {}).a || {}), v => v); if (room(x, x.me)) x.putAt(x.me, end(x.me), c); if (k) x.add(x.me.field.filter(u => u?.kind === 'U'), { ap: k, hp: k });
};
AFTER.M03811 = x => {   // 뒤로 간 카드도 차례가 돌아오면 다시 비교(원작). 비교할 적이 없으면 0레벨로 봄
  const E = x.A.filter(u => x.d(u).race === '엘프'), F = () => x.foe.field.filter(Boolean); let gone = 0;
  for (let i = 0, n = Math.max(E.length, F().length); i < n; i++) { const a = E[i], L = F(), t = L[i - gone]; if (!a) continue;
    if (a.lv % 2 === (t ? t.lv % 2 : 0)) { if (t) { if (t.kind === 'U') x.status([t], '행동불능', 1); else t.acted = true; const O = [...L.filter(v => v !== t), t]; x.foe.field.fill(null); O.forEach((v, j) => { x.foe.field[j] = v; v.slot = j; }); } gone++; }
    else x.status(t?.kind === 'U' ? [a, t] : [a], '엘븐송', 3); }
};
P.M02185 = x => {
  const [a, b] = x.A, fire = u => u && x.d(u).at === '불', T = x.B.slice(0, 2), go = (u, e) => { const n = Math.abs(x.st(u, 'ap') - x.st(u, 'hp')), minus = Object.values(u.coin).some(o => o?.op === '-'); if (e) x.add([e], { hp: -n }); x.coinTurn([u], o => (o ? { ...o, op: '+' } : undefined)); if (!minus) { const v = Math.ceil(n / 2); if (v) x.add([u], { ap: v, hp: v }); } };
  if (b && !(fire(a) && fire(b))) return; if (b) go(b, T[1]); if (fire(a)) go(a, T[0]);
};
AFTER.M02122 = (x, old) => { const h = handU(x, x.me).find(c => cd(x, c).race === '비스트'); old(x); const i = x.me.grave.findLastIndex(c => cd(x, c).n === '포가튼'); if (i >= 0 && room(x, x.me)) { const [c] = x.me.grave.splice(i, 1); x.putAt(x.me, end(x.me), c); } };

// ── 코인·기술까지 비교해서 맞춘 것(12-25 밤) ──
const PLAIN_IT = new Set('00114 00167 00217 00272 00295 00298 00481 00488 00500 00510 00517 00521 00533 00540 00551 00555 00582 00606 00677 00685 00686 00688 00697 00731 00732 00740 00743 00755 00784 00804 00809 00845 00896 00951 00978 00987 00990 01008 01021 01028 01044 01051 01052 01053 01054 01055 01056 01062 01064 01069 01075 01112 01143 01156 01188 01192 01197 01204 01248 01249 01250 01251 01252 01253 01254 01269 01303 01524'.split(' ').map(n => 'I' + n));   // 일반공격을 부여하는 아이템: 기술을 전수·복사하면 일반공격
const itSk = u => { if (u.item && u.gsk == null && u.skOff !== u.item.k && PLAIN_IT.has(u.item.id)) return { gsk: { name: '일반공격', rows: [], atk: true, left: 1, src: null, from: u.item.id, solo: true }, sc: u.card.id, xsk: [], sealed: false }; const I = u.item && u.gsk == null && !(u.item.noSkill || u.skOff === u.item.k || u.item.skillCard || u.item.teach) ? ITEM_SKILL[u.item.id] : null; if (!I) return null; const [a, d] = I, g = n => ({ name: n, rows: [], atk: n === a, left: 1, src: null, from: u.item.id, solo: true }); return a || d ? { gsk: g(a || d), sc: u.card.id, xsk: a && d ? [{ name: d, from: u.item.id }] : [], sealed: false } : null; };   // 아이템에서 온 기술도 지금 기술로 셈(원작)
const skOf = u => itSk(u) || ({ gsk: u.gsk ? { ...u.gsk } : null, sc: u.skillCard || (u.card || u).id, xsk: (u.xsk || []).map(s => ({ ...s })), sealed: !!u.sealed });
const putSk = (u, s) => { u.gsk = s.gsk ? { ...s.gsk } : null; if (s.sc === u.card.id) delete u.skillCard; else u.skillCard = s.sc; u.xsk = s.xsk.map(v => ({ ...v })); u.sealed = s.sealed; if (u.item) u.skOff = u.item.k; };   // 장착한 아이템의 기술도 덮어씀(원작)
const SK3 = ['ap', 'dp', 'hp'], maxC = u => Math.max(0, ...SK3.map(k => (u.coin[k]?.per ? u.coin[k].n || 0 : 0)));
const coins = (x, u, f) => x.coinTurn([u], f);
AFTER.M01030 = (x, old0) => { const P1 = x.A.map((a, i) => [a, x.B[i]]).filter(p => p[1]).map(([a, b]) => [a, skOf(b)]); m1030(x, old0); for (const [a, s] of P1) if (x.live(a)) putSk(a, s); };
P.M00366 = x => { const c = handU(x, x.me)[0]; if (!c) return; const b = handBase(x, c), s = skOf(c); for (const u of x.A) { x.add([u], { ap: b.ap, hp: b.hp }); putSk(u, s); } toss(x, x.me, c); };
P.M00504 = x => { const L = x.A.map((a, i) => [a, x.B[i]]).filter(p => p[1]).map(([a, b]) => [a, b, skOf(a), skOf(b)]); for (const [a, b, p, q] of L) { putSk(a, q); putSk(b, p); } };
AFTER.M03743 = (x, old) => { if (handU(x, x.me).some(h => cd(x, h).aff === '뮬도다')) old(x); };
AFTER.M03732 = (x, old) => old(x);
P.M00153 = P.M01994 = x => { for (const u of x.B) { const n = Math.min(5, maxC(u)); if (n) coins(x, u, c => (c ? { ...c, op: '-' } : { op: '-', per: 1, n })); } };
P.M00785 = x => { for (const u of x.B) coins(x, u, c => (c ? { op: '-', per: Math.min(9, c.per * c.n), n: 1 } : undefined)); };
P.M00855 = x => { for (const u of [...x.A, ...x.B]) coins(x, u, c => (c ? { op: '-', per: 1, n: 4 } : undefined)); };
P.M00827 = x => { const u = x.A.find(v => v.lv >= 3); if (!u) return; const n = Math.min(room(x, x.me), maxC(u)); coins(x, u, c => (c ? null : undefined)); for (let i = 0; i < n; i++) x.putAt(x.me, next(x), 'U00346'); };
P.M00765 = x => { x.A.forEach((a, i) => { const b = x.B[i]; if (!b) return; const p = { ...a.coin }, q = { ...b.coin }; coins(x, a, (c, k) => q[k] || null); coins(x, b, (c, k) => p[k] || null); }); };
const coinAll = (x, u, d) => coins(x, u, c => { if (!c) return undefined; const n = Math.min(5, c.n + d); return n > 0 ? { ...c, n } : null; });
P.M00879 = x => { const e = x.B[0]; if (!e) return; const n = maxC(e); for (const u of x.A) coinAll(x, u, n - maxC(u)); };
P.M00583 = x => { let n = 0; for (const u of x.A) { const k = maxC(u); n += k; coinAll(x, u, -k); } for (; n > 0; n--) { const c = topU(x, x.foe); if (!c) break; x.me.grave.push(c); } };
P.M01058 = x => { const h = handU(x, x.me)[0]; if (!h) return; const n = lvH(x, h); toss(x, x.me, h); for (const u of [...x.A, ...x.B]) { const at = x.d(u).at, d = ['암흑', '불'].includes(at) ? n : ['금속', '빛'].includes(at) ? -n : 0; if (d) coinAll(x, u, d); } };
P.M01408 = x => { x.set(x.A, { ap: 0 }); for (const u of x.A) coins(x, u, (c, k) => (c && k === 'ap' ? { ...c, n: 5 } : undefined)); };
P.M00710 = x => { const n = x.B.length * 0.05; for (const u of x.A) u.mods.push({ s: 'rate', d: n, until: 'turn' }); for (const u of x.B) u.mods.push({ s: 'rate', d: -n, until: 'turn' }); };   // 개수가 아니라 앞면 확률
P.M01525 = x => { for (const u of x.A) if (x.d(u).at === '불') { const n = ['dp', 'hp'].reduce((s, k) => s + (u.coin[k]?.op === '-' ? u.coin[k].n : 0), 0); if (n) coins(x, u, (c, k) => (!c ? undefined : k === 'ap' ? { ...c, n: Math.min(5, c.n + n) } : c.op === '-' ? null : undefined)); } };
P.M03774 = x => {   // ×·= 코인은 그대로. 아군은 공격력·체력 코인만
  const go = (L, d, S) => { for (const u of L) { const e0 = Object.fromEntries(SK3.map(k => [k, u.coin[k] ? Math.max(0, Math.min(5, u.coin[k].n + (u.stCoin?.[k] || 0))) : 0])), c0 = u.coin; u.coin = Object.fromEntries(SK3.map(k => { const c = u.coin[k]; if (!c || !S.includes(k) || !'+-'.includes(c.op)) return [k, c]; const n = Math.min(5, c.n + (c.op === '+' ? d : -d)); return [k, n > 0 ? { ...c, n } : u.stCoin && e0[k] + (c.op === '+' ? d : -d) > 0 ? { ...c, n: 1 } : null]; })); if (u.stCoin) u.stCoin = Object.fromEntries(SK3.map(k => { const c = c0[k], h = c && S.includes(k) && '+-'.includes(c.op); return [k, h ? Math.max(0, Math.min(5, e0[k] + (c.op === '+' ? d : -d))) - (u.coin[k]?.n || 0) : u.stCoin[k] || 0]; })); } };   // 상태로 늘어난 코인까지 지금 값에서 계산
  go(x.A, 2, ['ap', 'hp']); go(x.B, -2, SK3);
};
AFTER.M03337 = (x, old) => { const u = x.A.filter(v => x.d(v).race === '놀').at(-1), c0 = u && Object.fromEntries(SK3.map(k => [k, u.coin[k] ? { ...u.coin[k] } : null])); old(x); if (u && x.live(u)) u.mods = u.mods.filter(m => !String(m.s).startsWith('coin_') || m.until !== 'perm'); if (u && x.live(u)) u.coin = Object.fromEntries(SK3.map(k => [k, c0[k] ? { ...c0[k], per: Math.min(5, c0[k].per + 1) } : c0[k]])); };

// ── 12판씩 돌려서 나온 드문 차이(12-25 밤) ──
const swU = (Q, a, b) => { const i = a.slot, j = b.slot; Q.field[i] = b; Q.field[j] = a; b.slot = i; a.slot = j; };
P.M00001 = x => { const n = x.A.length; x.add(x.B, { hp: -n }); x.add(x.A, { ap: -1, hp: -1 }); };   // 아군 수를 먼저 셈
P.M00335 = x => { const L = [...x.A]; for (let i = 0, j = L.length - 1; i < j; i++, j--) swU(x.me, L[i], L[j]); };
P.M00499 = x => { const n = Math.min(2, x.handEmpty(x.foe), x.foe.back.length); for (let i = 0; i < n; i++) { x.addHand(x.foe, x.foe.back.pop()); x.foe.lp += 1; } };   // 옮긴 장수만큼
P.M00566 = x => {
  const m = x.magics(x.foe)[0]; if (m) { x.kill([m]); return; } if (!x.handEmpty(x.me) || (x.me.soul.a.물 || 0) < 3) return;
  const l = x.me.back.shift(); if (l) x.me.grave.push(l); x.addHand(x.me, newCard(x, 'M00566')); x.me.soul.a.물 -= 3; x.me.soul.t -= 3;
};
P.M00653 = x => { for (const L of [x.A, x.B]) { const T = L.filter(u => L.some(v => v !== u && v.lv === u.lv)).map(u => [u, x.len(u)]); for (const [u, n] of T) x.add([u], { ap: -n, dp: -n, hp: -n }); } };   // 진영마다 따로
P.M00844 = x => { x.add(x.A, { ap: x.srcLv() }); const n = x.foe.soul.t; if (n % 2 !== 1 || !x.handEmpty(x.me)) return; const h = newCard(x, 'M00844'); h.lvOv = Math.min(10, n); h.lvPerm = true; x.addHand(x.me, h); };
AFTER.M00901 = (x, old) => { old(x); for (const h of handU(x, x.foe)) if (handBase(x, h).hp <= 0) toss(x, x.foe, h); };
P.M01079 = x => { if (!x.A.length) return; const L = x.A.map(u => u.lv), a = Math.min(...L), b = Math.max(...L); x.morph(x.A.filter(u => u.lv > a && u.lv < b), '리치'); };
P.M01135 = x => {
  const um = h => 'UM'.includes(cd(x, h).t); if (!x.hands(x.me).length) return; const a = x.hands(x.foe).find(um); if (a) { x.takeHand(x.foe, a); if (room(x, x.me)) x.putAt(x.me, next(x), a); else gone(a); }
  const b = x.hands(x.me).find(um); if (!b) return; x.takeHand(x.me, b); const n = lvH(x, b); setH(b, { a: {}, t: n }, n); if (x.handEmpty(x.foe)) x.addHand(x.foe, b); else gone(b);
};
P.M01191 = x => { if (!room(x, x.foe)) { const o = x.foe.field[0], c = o.card; lostU(x, o); x.foe.grave.push(c); } x.putAt(x.foe, 0, 'M00002'); };
P.M01360 = x => {
  const F = x.me.field.filter(Boolean), G = x.foe.field.filter(Boolean), H = x.hands(x.me), K = x.hands(x.foe), lv = c => (c.card === x.src ? x.srcLv() : c.lv || cd(x, c.card).lv || 0);
  x.kill(G.filter((g, i) => F[i] && lv(F[i]) === lv(g))); K.forEach((k, i) => { if (H[i] && lvH(x, H[i]) === lvH(x, k)) toss(x, x.foe, k); });
};
P.M01873 = x => { const n = x.foe.soul.t; x.status(x.B.filter(u => x.st(u, 'dp') === n), '속박', 1); };
P.M02020 = x => { const a = x.A[0]; if (!a) return; const n = x.colored(a); x.kill([a]); if (n) for (const u of x.B.slice(-n).reverse()) x.morph([u], '린'); };
P.M02027 = x => {
  if (!mostOf([...handU(x, x.me).map(h => cd(x, h)), ...x.A.map(u => x.d(u))], d => d.race === '고블린')) return; let k = x.me.soul.t + 1; if (k <= 0) return;
  for (const g of [...x.me.grave]) { if (!room(x, x.me)) break; const d = cd(x, g); if (d.t !== 'U' || d.race !== '고블린' || g === x.src || lvH(x, g) > k) continue; k -= lvH(x, g); x.me.soul.t -= lvH(x, g); x.ungrave(g); x.putAt(x.me, end(x.me), g); }   // 소울이 -1까지 내려갈 수 있음
};
P.M02082 = x => { const a = x.A[0]; if (a) x.status(x.B.filter(u => x.st(u, 'ap') === x.st(a, 'ap') || x.len(u) === x.len(a)), '행동불능', 1); };   // 소속은 안 봄

P.M02338 = x => {
  const e = x.B[0], lv = x.srcLv(); if (!e) { if (lv < 3 && room(x, x.me)) { const u = x.putAt(x.me, end(x.me), newCard(x, 'M02338'), { stun: true }); if (u) { u.lv = lv + 1; u.card.lvOv = lv + 1; u.card.lvPerm = true; } } return; }
  const at = x.d(e).at, k = e.soulOv || e.card.costOv || cd(x, e.card).cost || { a: {}, t: e.lv }, col = sum(Object.values(k.a || {}), v => v), mu = (k.t ?? e.lv) - col, ok = at === '없음' ? e.lv === 2 * x.up(e) : (k.a?.[at] || 0) === mu, Q = ok ? x.foe : x.me;
  if (ok) x.kill([e]); if (lv >= 3 || !room(x, Q)) return; const u = x.putAt(Q, end(Q), newCard(x, 'M02338'), { stun: true }); if (u) { u.lv = lv + 1; u.card.lvOv = lv + 1; u.card.lvPerm = true; }
};
AFTER.M02268 = (x, old) => {
  const a = x.A.find(u => x.d(u).at === '물' && x.eq(u, '야수')); if (!a || !x.handEmpty(x.me)) return; const lv = a.lv, nep = x.d(a).n === '넵튠', w = (a.soulOv || a.card.costOv || cd(x, a.card).cost)?.a?.물 || 0, c = a.card; old(x);
  if (!nep && x.me.hand.includes(c)) { const n = Math.floor((lv + 1) / 2); c.lvOv = n; c.lvPerm = true; c.costOv = { a: { 물: n }, t: n }; }   // 레벨의 절반(올림)만큼 물 유소울로 바뀜(원작)
};
AFTER.M03069 = (x, old) => { if (x.turn % 2 === 0) return old(x); const L = x.A.filter(u => SK3.every(k => !u.coin[k] || u.coin[k].op === '+')); for (const u of L) { const n = Math.max(0, ...SK3.map(k => u.coin[k]?.per ? x.coinN(u, k) : 0));   /* 상급강화로 늘어난 코인도 셈(원작) */ if (n) x.add([u], { ap: n }); } for (const u of L) coinAll(x, u, 1); };
AFTER.M03261 = (x, old) => { if (room(x, x.me)) old(x); };
P.M03282 = x => {
  const h = x.hands(x.me)[0], a = x.A.find(u => x.d(u).aff === '레인져'); if (!h || !a) return; const i = Math.max(0, lvH(x, h) - 1); if (i >= 5) return; const t = x.foe.field[i], v = x.st(a, 'ap'); if (t?.kind === 'U' && v) x.dmg([t], v, ['dp', 'hp']);
  if (!x.handEmpty(x.me)) return; const G = x.me.grave, j = G.findLastIndex(c => ['퀵드로우', '추격자의무장'].includes(cd(x, c).n)); if (j < 0) return;
  const [g] = G.splice(j, 1), n = Math.max(1, lvH(x, g) - 1), k = g.costOv || cd(x, g).cost; g.lvOv = n; g.lvPerm = true; g.costOv = { a: { ...k.a }, t: n }; x.me.deck.unshift(g);
};
P.M02411 = x => {
  let k = 5 - x.hands(x.me).length; const M = x.me.field.filter(c => c && c.kind !== 'X' && c.card !== x.src).slice(0, Math.max(0, k));
  M.forEach((u, i) => { const c = u.card; if (u.kind === 'U') { x.toHand([u]); if (i) c.hsym = { ...c.hsym, hp: '' }; } else { lostU(x, u); x.addHand(x.me, c); } });
  for (const u of x.foe.field.filter(Boolean).slice(0, M.length)) {   // 옮긴 장수만큼 앞에서부터
    if (Math.abs(u.lv % 2) !== 1) { lostU(x, u); x.foe.deck.splice(Math.floor(x.S.rng.next() * (x.foe.deck.length + 1)), 0, u.card); } else if (x.handEmpty(x.foe)) { if (u.kind === 'U') x.toHand([u]); else { lostU(x, u); x.addHand(x.foe, u.card); } }
  }
};
P.M03192 = x => {   // 내 소각장은 암흑 카드와 인첸트(원작은 인첸트를 속성과 상관없이 지움)
  const cut = (Q, f) => { let k = 0; for (let i = Q.grave.length - 1; i >= 0 && k < 6; i--) if (Q.grave[i] !== x.src && f(cd(x, Q.grave[i]))) { Q.grave.splice(i, 1); k++; } return k; };
  const a = cut(x.me, d => d.at === '암흑' || d.t === 'E'), b = cut(x.foe, d => d.t === 'U'), n = Math.min(10, Math.max(a, b) * 2); if (n) x.pool(x.B, n, ['dp', 'hp']);
};

const seed4 = x => fSum(x, x.me) + fSum(x, x.foe) + x.foe.back.length + x.hands(x.me).length;   // 원작이 '랜덤'을 정하는 합
AFTER.M03480 = x => {
  x.status(x.B, '코인탈취', 3); x.status(x.A, '코인지원', 3); if (!x.A.some(u => x.d(u).aff === '갬블러')) return; const b = seed4(x);
  for (const h of x.hands(x.foe)) { const d = cd(x, h); if ('MEI'.includes(d.t)) { const n = 4 + (b + cardNum(x, h) + (d.dp || 0)) % 4; setH(h, { a: {}, t: n }, n); } }
};
AFTER.M03538 = x => {
  if (!x.A.some(u => x.d(u).race === '엘레멘탈' || x.d(u).aff === '미스트캐슬')) return; const b = seed4(x), T = x.B.slice(0, 2);
  for (const u of T.reverse()) { u.st = []; x.status([u], ['하급빙결', '중급빙결', '동사'][(b + u.slot * 2) % 3], 2); } x.grantOwn(x.A.slice(0, 2), '방어이용');
};
P.M03578 = x => {
  if (!mostOf([...handU(x, x.me).map(h => cd(x, h)), ...x.A.map(u => x.d(u))], d => d.aff === '솔져')) return; const t = x.B[x.B.length % 2 ? 1 : 0]; if (!t) return;
  const n = Math.ceil(x.len(t) / 2); x.kill([t]); x.add(x.A, { ap: n, hp: n });   // 솔져만이 아니라 아군 전체
};
P.M03584 = x => { const n = Math.min(handU(x, x.me).length + x.A.length, x.B.length); if (n <= 0) return; x.add(x.B.slice(0, n - 1), { hp: -2 }); const u = x.B.filter(v => x.live(v) && x.st(v, 'hp') > 0)[n - 1]; if (u && n > 1) x.add([u], { hp: -2 * (n - 1) }); };   // 앞에서 죽으면 자리가 당겨져 마지막 유닛이 비켜 감
P.M03652 = x => { if (!x.handEmpty(x.foe)) return; const n = Math.min(15, sum(x.B.slice(0, x.handEmpty(x.foe)), u => x.len(u))), k = x.hands(x.foe).length; if (n) x.pool([...x.B].reverse(), n, ['dp', 'hp']); if (k && x.A[0]) x.add([x.A[0]], { ap: k, hp: k }); };
P.M03687 = x => {
  const n = x.B.length, f = c => ['고대숲의연꽃', '성장의우리'].includes(cd(x, c).n) && cd(x, c).t === 'I'; if (!n) return; let k = 0; for (let i = 0; i < n; i++) { const j = x.me.grave.findLastIndex(f); if (j < 0) break; x.me.grave.splice(j, 1); k++; }
  let m = n; if (k) { const L = x.B.slice(0, k + 1); stop(L); m = L.length; }   // 지운 것이 없으면 적 유닛 수만큼 핸드 소울이 늘어남
  for (const h of x.hands(x.foe)) if (cd(x, h).t !== 'L') gainH(x, h, m, cd(x, h).at === '없음' ? undefined : cd(x, h).at, 99);   // 10레벨을 넘을 수 있음(원작 0x5d90b6)
};
P.M03715 = x => {
  const at0 = x.me.hand.findIndex(c => c && cd(x, c).aff === '뮬도다'); if (at0 < 0) return; toss(x, x.me, x.me.hand[at0]);
  if (room(x, x.me)) { let m = at0, c = null; for (const g of [...x.me.grave].reverse()) if (g !== x.src && cd(x, g).t === 'U' && cd(x, g).aff === '뮬도다' && lvH(x, g) > m) { m = lvH(x, g); c = g; } if (c) { x.ungrave(c); x.putAt(x.me, next(x), c); } }   // 버린 카드의 핸드 번호보다 레벨이 높아야 함(원작 그대로)
  const e = handU(x, x.foe).find(h => { const s = cd(x, h).sk; return !h.gsk && (!s || s === '일반공격' || DEFSK.has(s)); }); if (e) toss(x, x.foe, e);
};
P.M03740 = x => {
  let k = 0; for (let i = x.me.grave.length - 1; i >= 0; i--) if (cd(x, x.me.grave[i]).aff === '노블') { x.me.grave.splice(i, 1); k++; }
  const n = Math.floor(k / 2); if (n <= 0) return; const A = [...x.A], B = [...x.B];
  for (let i = n - 1; i >= 0; i--) { const a = A[i], b = B[i]; if (!a || !b) continue; const p = x.st(a, 'ap'), q = x.st(b, 'ap'); if (p > q) x.dmg([b], p, ['dp', 'hp']); else if (p < q) { x.set([b], { ap: p }); x.set([a], { ap: q }); } }
};
P.M03783 = x => {
  const A = x.A.filter(u => x.d(u).race === '엔젤'), C = new Set(); for (const u of A) for (const [k, v] of Object.entries((u.soulOv || u.card.costOv || cd(x, u.card).cost || {}).a || {})) if (v > 0) C.add(k); if (C.size < 2) return;
  const lv = A.map(u => u.lv), lo = Math.min(...lv), hi = Math.max(...lv); if (A.length > 1) { x.kill(x.B.filter(u => u.lv >= lo && u.lv <= hi).slice(0, 2)); return; }
  const p = x.B.find(u => u.lv <= lo), q = x.B.find(u => u !== p); x.kill([p, q].filter(Boolean));
};
AFTER.M03831 = (x, old) => { old(x); if (!x.me.hand[0]) x.me.hand[0] = newCard(x, 'I01728'); };
AFTER.M03752 = (x, old) => { const f = c => cd(x, c).n === '워터마스터'; if (x.hands(x.me).some(f) || x.A.some(u => f(u.card))) x.status(x.B.slice(0, 2), '중급불안정', 2); else old(x); };
AFTER.M02436 = (x, old) => { if (x.turn >= 10) old(x); };

P.M00108 = x => { for (const u of x.A) { const k = x.up(u); if (k <= 0) continue; x.add([u], { ap: k }); const c = x.colors(u), at = x.d(u).at, n = upLv(x, u, k); if (n && at !== '없음') { u.soulBack ??= { v: u.soulOv }; u.soulOv = { a: { ...c, [at]: (c[at] || 0) + n }, t: u.lv }; } } };   // 무속성은 무소울이 늘어남
P.M00221 = x => { let d = 12; for (const u of x.B) for (const k of SK3) { const t = Math.min(d, x.st(u, k)); if (t <= 0) continue; d -= t; x.add([u], { [k]: -t }); } };   // ★·▲이라 안 깎여도 데미지는 그만큼 쓰임
P.M00700 = x => { const L = x.B.filter(u => anySk(x, u)), n = L.length + x.A.filter(u => anySk(x, u)).length; apCut(x, L, n); };
P.M00900 = x => {
  for (let i = 0; i < 5; i++) { const u = x.A[i], h = handU(x, x.me)[i]; if (!u || !h) break; const p = x.st(u, 'ap'), q = x.st(u, 'hp'), b = handBase(x, h), a0 = Math.max(0, b.ap), h0 = Math.max(0, b.hp); x.set([u], { ap: h0, hp: a0 }); h.hm = [...(h.hm || []), { s: 'ap', set: q }, { s: 'hp', set: p }]; if (p <= 0) toss(x, x.me, h); }
};
P.M00934 = x => { const M = [...x.me.hand], F = [...x.foe.hand]; for (let i = 0; i < 6; i++) if (F[i] && M[5 - i] && cd(x, F[i]).t === 'M') toss(x, x.foe, F[i]); for (const h of M) if (h) toss(x, x.me, h); };   // 마주보는 칸은 1번↔6번
AFTER.M00963 = (x, old) => { const t = x.foe.soul.t; if (t > 10 && t < 32) x.foe.soul.t = 0; old(x); x.foe.soul.t = t; };   // 적 소울이 10을 넘으면 원작에서는 못 찾음
P.M01007 = x => { const n = handU(x, x.me).filter(h => (cd(x, h).eq || []).includes('마법')).length; if (!n) return; for (const u of x.B) { x.add([u], { dp: n }); const v = x.st(u, 'dp'); if (v > 0) x.add([u], { hp: -v }); } };
P.M01364 = x => { const n = Math.min(room(x, x.me), handU(x, x.me).filter(h => cd(x, h).aff === '샌드').length); for (let i = 0; i < n; i++) x.putAt(x.me, next(x), newCard(x, 'M00026')); };
P.M01452 = x => { const n = x.foe.back.length - x.me.back.length; if (n <= 0) return; x.me.lp += n; const h = x.hands(x.me)[0]; if (h) { x.me.hand[x.me.hand.indexOf(h)] = newCard(x, 'L00053'); x.me.grave.push(h); } };
P.M01495 = x => { const n = sum(x.A, u => x.raw(u, 'dp')); if (n <= 0) return; const h = handU(x, x.me).find(h => lvH(x, h) <= n); if (!h) return; x.takeHand(x.me, h); if (room(x, x.me)) x.putAt(x.me, next(x), h); else gone(h); };
const nowA = x => x.me.field.filter(u => u?.kind === 'U');   // x.A는 발동 순간의 목록이라, 소환 뒤에는 이것을 씀
AFTER.M01527 = (x, old) => { const had = new Set(x.A); old(x); const u = nowA(x).find(v => !had.has(v)); if (u) { const Q = x.me, F = Q.field, L = F.filter(c => c && c !== u); L.push(u); for (let i = 0; i < F.length; i++) { F[i] = L[i] || null; if (F[i]) F[i].slot = i; } } };
P.M01624 = x => {
  const h = x.hands(x.me)[0]; if (h) { const n = lvH(x, h), i = x.me.deck.findIndex(c => cd(x, c).t === 'M' && lvH(x, c) === n); if (i >= 0) x.me.deck.unshift(...x.me.deck.splice(i, 1)); }
  if (x.me.soul.t > 0 && x.handEmpty(x.me)) { const c = newCard(x, 'M01624'); if (x.srcLv() !== cd(x, c).lv) { c.lvOv = x.srcLv(); c.lvPerm = true; } x.addHand(x.me, c); }
};
AFTER.M01681 = (x, old) => { const n = x.B.filter(u => x.st(u, 'hp') === 1).length; x.set(x.A.slice(0, n), { hp: 9 }); };
AFTER.M01727 = (x, old) => { if (x.me.back.length >= 2) old(x); };
P.M02045 = x => { const f = d => d.race === '스켈톤', h = handU(x, x.me).filter(c => f(cd(x, c))).length, n = h + x.A.filter(u => f(x.d(u))).length; for (const u of x.B.slice(0, 6 - h)) { const k = n - x.st(u, 'dp'); if (k > 0) x.add([u], { hp: -k }); } };   // DP는 깎지 않고 막기만
AFTER.M02180 = (x, old) => { const n = Math.min(x.B.length, 1 + [...x.hands(x.me), ...x.me.grave].filter(c => cd(x, c).n === '유물발굴').length); x.grant(x.B.slice(0, n), '솔감소'); x.status(x.A.filter(u => x.d(u).aff === '헬시리온').slice(0, n), '훈련', 3); };
P.M02437 = x => { const gr = d => d.at === '숲', a = x.A.find(u => x.d(u).race === '버그'); if (!a || !x.A.every(u => gr(x.d(u))) || !x.hands(x.me).filter(c => cd(x, c).t === 'U').every(c => gr(cd(x, c)))) return; const n = x.A.length, u = x.B.find(v => v.lv > a.lv); if (u) x.set([u], Object.fromEntries(SK3.map(k => [k, x.part(u, k, n, Math.floor)]))); };   // 필드·핸드 유닛이 모두 숲 속성(원작)
P.M02559 = x => { const a = x.A[0]; if (a && x.only(d => d.aff === '위자드')) x.pool(x.B.slice(0, x.S.opt.slots - cnt(x.me)), a.lv + x.len(a), DH); };
P.M02781 = x => { const u = x.A.find(v => x.d(v).at === '숲'); if (u) costF(x, u, { 숲: 2 }, 0); };
AFTER.M02852 = (x, old) => { if (room(x, x.me)) old(x); };
P.M03001 = x => { const n = x.handEmpty(x.foe); for (const u of x.A.slice(0, 2)) { if (n) { if (x.d(u).race === '애니멀') permM(x, u, { ap: n, hp: n }); else x.add([u], { ap: n, hp: n }); } u.raceOv = '크리처'; u.card.raceOv = '크리처'; } };
AFTER.M03156 = (x, old) => { const u = x.A.find(v => x.d(v).race === '캣'), b = u && ['★', '▼'].includes(x.symOf(u, 'dp')), n = u?.mods.length; old(x); if (b && x.live(u)) u.mods = u.mods.filter((m, i) => i < n || m.s !== 'dp'); };
AFTER.M03177 = (x, old) => { const one = x.B.length === 1 ? x.B[0] : null, h = one && x.raw(one, 'hp'); old(x); if (one && x.live(one)) { const d = h - x.raw(one, 'hp'); if (d > 0) x.add([one], { hp: -d }); } };   // 한 장이면 맨 앞이자 맨 뒤라 두 번
AFTER.M03230 = (x, old) => { const G = x.me.grave, two = !x.handEmpty(x.me) && G.filter(c => c !== x.src && cd(x, c).n === '홀리서클').length > 1; old(x); if (two) for (let k = 0; k < 2; k++) G.splice(G.findLastIndex(c => cd(x, c).n === '홀리서클'), 1); };

AFTER.M03461 = (x, old) => { const m = x.hands(x.foe).find(h => cd(x, h).t === 'M' && lvH(x, h) <= 3); if (!m) return old(x); toss(x, x.foe, m); const h = x.hands(x.me)[0]; if (h) { x.me.hand[x.me.hand.indexOf(h)] = newCard(x, 'M00724'); x.me.grave.push(h); } };
AFTER.M03503 = (x, old) => { if (!x.A.some(u => x.d(u).aff === '머시너리')) return; const full = !room(x, x.me), G = [...x.me.grave]; old(x); if (full && G.length === x.me.grave.length) x.me.grave.splice(0, G.length, ...G); };
AFTER.M03674 = x => {
  const G = x.me.grave, sw = c => cd(x, c).n === '운명의검출현', hi = f => { let b = null; for (let i = G.length - 1; i >= 0; i--) if (cd(x, G[i]).t === 'U' && f(G[i]) && (!b || lvH(x, G[i]) > lvH(x, b))) b = G[i]; return b; }; if (!G.some(sw)) return;
  const a = hi(c => c.fate || String(cd(x, c).sk || '').includes('페이트') || c.xsk?.some(s => s.name === '페이트')); if (a && room(x, x.me)) { G.splice(G.indexOf(a), 1); x.putAt(x.me, end(x.me), a); const i = G.findLastIndex(sw); if (i >= 0) G.splice(i, 1); }
  const b = hi(c => cd(x, c).aff === '마르힐라'); if (b) { b.xsk = [{ name: '페이트', from: 'M03674' }]; b.fate = true; }
};
AFTER.M03719 = (x, old) => { const n0 = x.A.length, f = d => d.race === '버드', c = () => nowA(x).filter(u => f(x.d(u))).length + handU(x, x.me).filter(h => f(cd(x, h))).length, a = c(); if (!mostOf([...handU(x, x.me).map(h => cd(x, h)), ...x.A.map(u => x.d(u))], d => d.race === '버드')) return; old(x); const k = Math.floor(c() / 2) - Math.floor(a / 2); if (k > 0) x.add(nowA(x).filter(u => f(x.d(u))), { ap: k, hp: k }); };   // 소환한 유닛까지 세어서 증가
{ const old = P.M03771; P.M03771 = x => { const on = x.A.some(u => x.d(u).n === '이계의복수자'); old(x); if (on) return; const i = x.me.grave.findLastIndex(c => c !== x.src && cd(x, c).n === '이계의복수자'); if (i >= 0) { x.me.grave.splice(i, 1); if (x.handEmpty(x.me)) x.addHand(x.me, self(x)); } }; }
P.M03795 = x => {
  const G = x.A.filter(u => x.d(u).race === '골렘'), t = x.B[0]; const n = sum(G, u => x.raw(u, 'dp')); if (n > 0 && t) x.add([t], { ap: -n, dp: -n, hp: -n });
  if (x.magics(x.me).some(m => m.card !== x.src) || !G.length) return; const g = G[0], c = x.colored(g), v = c * x.neutral(g), l = x.B.filter(u => x.live(u)).at(-1); if (v > 0 && l) x.add([l], { hp: -v });
};

const toSlot = (Q, u, i) => { const L = Q.field.filter(c => c && c !== u); L.splice(Math.min(i, L.length), 0, u); for (let j = 0; j < Q.field.length; j++) { Q.field[j] = L[j] || null; if (L[j]) L[j].slot = j; } };
P.M00087 = x => { const L = x.A.filter(u => x.eq(u, '장비')), n = L.length; if (!n) return; x.add(x.B, { hp: -n }); x.add(L, { ap: -n, dp: -n }); };   // AP·DP는 장비 유닛만 깎임
P.M00109 = x => { const n = x.B.filter(u => x.eq(u, '장비')).length; if (n) x.add(x.B, { hp: -n }); };
AFTER.M00214 = (x, old) => { const had = new Set(x.A), at = next(x); old(x); const u = nowA(x).find(v => !had.has(v)); if (u) toSlot(x.me, u, at); };
P.M00254 = x => { const L = x.B, z = L.length > 1 ? L.at(-1) : null; x.add(L.slice(0, 1), { hp: -3 }); if (z) x.add([z], { hp: -2 }); };
P.M00397 = x => { for (const u of [...x.A, ...x.B]) { const k = x.up(u); if (k <= 0) continue; x.add([u], { ap: -k }); const c = x.colors(u), at = x.d(u).at, n = upLv(x, u, k); if (n && at !== '없음') { u.soulBack ??= { v: u.soulOv }; u.soulOv = { a: { ...c, [at]: (c[at] || 0) + n }, t: u.lv }; } } };
AFTER.M00419 = (x, old) => { if (x.handEmpty(x.me)) old(x); else x.add(x.B.slice(0, 1), { hp: -3 }); };
P.M00630 = x => { if (!x.B.length || top(x.B, u => u.lv).slot >= x.me.grave.length) return; const n = Math.max(...x.B.map(u => u.lv)); for (let k = Math.ceil(n / 2); k > 0 && x.me.grave.length; k--) { const i = x.me.grave.findLastIndex(c => c !== x.src); if (i < 0) break; x.me.grave.splice(i, 1); } x.pool(x.B, n, ['hp']); };
AFTER.M00759 = (x, old) => { if (x.me.lp > 0) old(x); };
AFTER.M00752 = (x, old) => { if (x.handEmpty(x.me) + x.handEmpty(x.foe) > 0) old(x); };
P.M00679 = x => { for (const h of x.hands(x.foe)) if (cd(x, h).t === 'M' && (h.tmOv || cd(x, h).tm) === '공격') { gainH(x, h, 1); h.tmOv = '방어'; } };
AFTER.M00835 = (x, old) => { const n = x.me.grave.length, m = x.foe.grave.length; old(x); if (x.me.grave.length > n) x.me.grave.length = n; if (x.foe.grave.length > m) x.foe.grave.length = m; };   // 효과만 바뀌고 소각장에는 안 감
AFTER.M01087 = (x, old) => { if (handU(x, x.foe).length) old(x); };
AFTER.M01285 = (x, old) => { if (x.hands(x.me).filter(h => cd(x, h).at === '불').length >= 2) old(x); };
P.M01486 = x => { const a = x.A[0]; if (!a) return; const m = x.up(a), c = a.lv - m; x.me.nextSoul.t = (x.me.nextSoul.t || 0) + m; x.foe.nextSoul.t = (x.foe.nextSoul.t || 0) - c; x.kill([a]); };   // NCS는 유소울 쪽으로 셈(원작)

P.M00847 = x => {   // 연속한 장수만큼, 그 장수의 유닛에게만
  let n = 0, last = 0; for (const h of x.hands(x.me)) { const v = x.nlen(cd(x, h)); if (!n) n = 1; else if (v === last + 1) n++; else break; last = v; }
  if (n > 1) { x.add(x.A.slice(0, n), { ap: n }); x.add(x.B.slice(0, n), { dp: -n }); }
};
P.M00894 = x => { const n = x.handEmpty(x.me) + x.handEmpty(x.foe), u = x.B.find(v => v.lv === n); if (u && room(x, x.me)) { const v = x.putAt(x.me, end(x.me), { ...u.card, k: x.S.uid++, made: true }); if (v) x.cloneOn(v, u, false, true); } };   // 상태·아이템까지 그대로 복사(원작)
P.M01450 = x => { const L = x.me.back.pop(); if (!L) return; x.me.grave.push(L); const n = x.nlen(cd(x, L)), h = handU(x, x.me).find(c => x.nlen(cd(x, c)) === n); if (!h) return; x.takeHand(x.me, h); if (room(x, x.me)) x.putAt(x.me, end(x.me), h); else gone(h); };

P.M01084 = x => { const h = x.hands(x.me)[0]; if (!h) return; const n = x.nlen(cd(x, h)), e = [x.B[0], x.B.at(-1)].find(u => u && x.len(u) === n); if (!e) return; x.kill([e]); toss(x, x.me, h); };
AFTER.M01520 = (x, old) => { if (room(x, x.me)) return old(x); if (x.A[0]) x.status([x.A[0]], '데스', 2); };
P.M01592 = x => { const T = x.B.slice(0, 3); if (T.length < 3) return; const k = u => { const L = skills(x, u).filter(s => s && s !== '일반공격'); return L.find(s => !DEFSK.has(s)) || L[0] || '일반'; }, L = T.filter(u => T.some(v => v !== u && k(v) === k(u))); if (L.length) x.symbol(T, 'ap=★0;dp=▼;hp=▼'); };   // 두 장만 같아도 1~3번 모두(원작)
P.M01629 = x => { const u = x.B.at(-1), h = handU(x, x.me)[0]; if (!u || !h || x.colored(u) !== (x.me.soul.a.금속 || 0)) return; const i = x.me.hand.indexOf(h); x.me.hand[i] = ncs(x, x.pull(u)); x.me.grave.push(h); };
P.M01634 = x => { const h = x.hands(x.me)[0]; if (!h) return; const n = x.nlen(cd(x, h)); x.takeHand(x.me, h); x.me.deck.unshift(h); const u = x.foe.field.find(c => c && c.kind !== 'X' && x.nlen(cd(x, c.card)) === n); if (!u) return; const c = u.card; if (u.item) x.foe.grave.push(u.item); lostU(x, u); if (x.handEmpty(x.foe)) x.addHand(x.foe, c); };
P.M01691 = x => {
  const h = x.hands(x.me)[0], f = x.foe.field[0]; if (!h || !f || !lvH(x, h) || (f.lv || lvH(x, f.card)) !== lvH(x, h)) return; const c = f.card;
  if (x.handEmpty(x.foe) && f.kind === 'U' && room(x, x.me)) { x.addHand(x.foe, { ...c, k: x.S.uid++, made: true }); x.moveTo(f, x.me, 9, true); f.acted = true; return; } if (f.kind === 'U' && room(x, x.me)) { const u = x.clone(f, x.me, 9); if (u) u.acted = true; return; }   // 적 핸드로 가는 것이 복사본이고, 필드에 있던 유닛은 상태·능력치·아이템 그대로 내 필드로 옴(원작 0x645490)
  if (x.handEmpty(x.foe)) { if (f.item) x.foe.grave.push(f.item); lostU(x, f); x.addHand(x.foe, { ...c, k: x.S.uid++, made: true }); } if (room(x, x.me)) x.putAt(x.me, end(x.me), { ...c, k: x.S.uid++, made: true }, { stun: true });
};
AFTER.M01797 = (x, old) => { if (room(x, x.me)) return old(x); if (x.A[0]) x.kill([x.A[0]]); };
P.M01849 = x => { const L = x.A.filter(u => !anySk(x, u)); x.add(L, { ap: 1, dp: 1, hp: 1 }); for (const u of L) u.mods.push({ s: 'rate', d: 0.1, until: 'turn' }); };
P.M01878 = x => { let k = 0; for (const u of x.A) { const n = (u.st || []).length; if (n) { x.add([u], { ap: n, dp: n, hp: n }); k++; } } if (k === x.hands(x.me).length && x.handEmpty(x.me)) x.addHand(x.me, self(x)); };
P.M01919 = x => { const a = x.A[0]; if (!a) return; const n = x.hands(x.me).length, y = x.colored(a); x.phys([a], n); if (y > 0) for (const h of x.hands(x.me)) if (cd(x, h).t !== 'L' && lvH(x, h) > 1) { const r = isU(x, h) ? reduceHandUp(x, h, y) : 0; for (let i = r; i < y; i++) lessH(x, h); } };   // 유닛은 무소울부터
AFTER.M01990 = (x, old) => { if (handU(x, x.me).length) return old(x); const e = top(x.B, u => u.lv), f = c => cd(x, c).n === '레퀴엠'; if (e && [...x.me.field.filter(Boolean).map(c => c.card), ...x.hands(x.me), ...x.me.grave].some(f)) x.status([e], '정화', 2); };
P.M01258 = x => { const h = x.hands(x.me).find(c => cd(x, c).t === 'M' && cd(x, c).at === '불'); if (!h || !room(x, x.me)) return; x.takeHand(x.me, h); x.putAt(x.me, next(x), h); };

P.M02273 = x => { const a = x.A.find(u => x.eq(u, '장비') || x.eq(u, '마법')), b = x.A.find(u => x.eq(u, '야수')); if (!a) return; x.kill([a]); if (b) for (const s of ['광폭화', '하급행운', '코인증여']) x.status([b], s, 2); };
P.M02322 = x => { const k = x.A.length, L = x.B.filter(u => x.up(u) === k), a = x.A[0]; x.kill(L); if (a && L.length) { a.upd = (a.upd || 0) + L.length; a.lv = Math.min(10, a.lv + L.length); } };
AFTER.M02387 = (x, old) => { if (x.B.length > 1 && x.A.some(u => skills(x, u).includes('솔생성'))) old(x); };
AFTER.M02656 = (x, old) => { if (x.A.some(u => x.d(u).race === '유니콘')) old(x); };
AFTER.M02712 = (x, old) => { if (room(x, x.me)) old(x); };
P.M02799 = x => { const a = x.A.find(u => x.d(u).race === '펭귄'); if (!a) return; const u = x.B.find(v => v.lv > a.lv); if (!u) return; const i = u.slot; x.morphTo(u, 'U02808'); const n = x.foe.field[i]; if (n?.kind === 'U') x.grantOwn([n], '자폭공격', true); };
P.M02834 = x => { const n = x.hands(x.foe).filter(h => 'ME'.includes(cd(x, h).t)).length; for (const u of [...x.B].reverse()) if (u.lv <= n) { if (x.handEmpty(x.foe)) x.toHand([u]); else { if (u.item) x.foe.grave.push(u.item); lostU(x, u); } } };
AFTER.M02860 = (x, old) => { const h = x.hands(x.me).find(c => cd(x, c).aff === '칭고르'), n = h && lvH(x, h), k = h && h.costOv; old(x); if (h && n <= 1) { h.lvOv = n; if (k) h.costOv = k; else delete h.costOv; } };
P.M02931 = x => { const n = x.foe.back.length % 2 ? 4 : 3, b = mostOf([...handU(x, x.me).map(h => cd(x, h)), ...x.A.map(u => x.d(u))], d => d.aff === '레인져'); if (b) x.status(x.A.slice(0, 1), '클랜', 3); x.add(x.B.slice(0, 3), { hp: -(n + (b ? 1 : 0)) }); };

AFTER.M02964 = (x, old) => { if (x.A.some(u => x.d(u).n === '기가스XG') || room(x, x.me)) return old(x); const f = n => x.me.grave.findLastIndex(c => cd(x, c).n === n), i = f('기가스XG'); if (i >= 0) x.me.grave.splice(i, 1); const j = f('파이널퓨전'); if (j >= 0 && x.handEmpty(x.me)) x.addHand(x.me, x.me.grave.splice(j, 1)[0]); };
AFTER.M02997 = (x, old) => { const n = x.me.grave.length; old(x); if (x.me.grave.length < n && x.B.length && top(x.B, u => u.lv) === top(x.B, u => -u.lv)) x.status([top(x.B, u => u.lv)], '스턴', Infinity); };   // 최고이자 최저면 두 번
AFTER.M03066 = (x, old) => { const L = x.B.filter(u => x.up(u) === 0 && x.st(u, 'hp') >= 5).slice(0, 3).map(u => [u, u.lv, u.upd || 0]); old(x); for (const [u, n, k] of L) if (x.live(u)) { u.lv = Math.min(10, n + 3); u.upd = k + 3; } };
P.M03148 = x => { if (!x.pureSoul('빛')) return; for (const u of x.B) if (anySk(x, u)) x.add([u], { ap: -(x.len(u) - 1), hp: -1 }); const L = x.B.filter(u => ['▲', '★'].includes(x.symOf(u, 'ap'))); if (L.length) x.grant(L, '솔감소'); };
AFTER.M03171 = x => {   // 생성 유소울이 모두 빛일 때만 전체 발동(원작). 핸드가 꽉 차도 소각장 3장은 사라짐
  if (!x.pureSoul('빛')) return; const f = d => d.t === 'U' && d.at === '빛', t = x.B[0];
  if (t) x.add([t], { hp: -x.len(t) });
  if (x.graveN(x.me, f) >= 3) { const room = x.handEmpty(x.me); x.burn(x.me, f, 3); if (room) x.addHand(x.me, x.cardAt(x.idOf('갓보이스', 'M'), 2)); }
};
P.M03333 = x => { for (const u of [...x.A, ...x.B]) if (!u.kills) u.kills = 1; const a = x.A.find(u => x.d(u).at === '불'), n = (a?.kills || 0) + sum(x.B, u => u.kills || 0); if (x.B[0] && n) x.add([x.B[0]], { hp: -n }); };
AFTER.M03459 = (x, old) => { const m = x.hands(x.foe).find(h => cd(x, h).t === 'M' && lvH(x, h) <= 3); if (!m) return old(x); toss(x, x.foe, m); const h = x.hands(x.me)[0]; if (h) { x.me.hand[x.me.hand.indexOf(h)] = newCard(x, x.idOf('더블파이어', 'M')); x.me.grave.push(h); } };

P.M03595 = x => {
  if (x.attacking()) return; const f = c => cd(x, c).n === '심마의관', k = x.hands(x.me).filter(h => f(h) || (h.gear && x.S.cards[h.gear]?.n === '심마의관')).length + x.A.filter(u => u.item && f(u.item)).length + x.me.grave.filter(f).length, n = Math.ceil(k * 1.5); if (n <= 0) return;
  for (const u of x.B.filter(v => v.lv <= n)) { x.status([u], '데스', 1); if (!x.live(u) || !x.handEmpty(x.foe)) continue; const c = u.card, st = (u.st || []).find(q => q.name === '데스'); x.toHand([u]); if (st) c.hst = [...(c.hst || []), { name: '데스', turns: 1, src: 'M03595' }]; }
};
AFTER.M03628 = (x, old) => { if (x.handEmpty(x.foe)) return old(x); const u = x.foe.field.find(Boolean); if (x.attrKinds() <= 1 && u) { const n = Math.min(10, (u.lv || 0) + Math.max(0, x.me.lp)); u.upd = (u.upd || 0) + n - u.lv; u.lv = n; } };
AFTER.M03681 = (x, old) => { const ok = x.A.length && x.A.every(u => x.d(u).race === '드워프'), e = !x.me.hand[0]; old(x); if (ok && e && !x.me.hand[0]) { const L = x.me.back.shift(); if (L) x.me.grave.push(L); x.me.hand[0] = self(x); } };
P.M03710 = x => { const h = x.me.hand[0]; if (!h) return; const v = { L: { ap: 1, hp: 1 }, U: { ap: 2 }, I: { ap: 1, hp: 2 }, M: { hp: 2 }, E: { hp: 2 } }[cd(x, h).t]; for (const u of x.A) if (x.d(u).aff === '파소에') permM(x, u, v); };
P.M03738 = x => {
  const f = d => d.aff === '칭고르'; if (!x.A.length || !x.A.every(u => f(x.d(u))) || !handU(x, x.me).every(h => f(cd(x, h))) || !room(x, x.me)) return; const n = x.A.length, G = x.foe.grave; let c = null;
  for (let i = G.length - 1; i >= 0; i--) if (cd(x, G[i]).t === 'U' && lvH(x, G[i]) <= n && (!c || lvH(x, G[i]) > lvH(x, c))) c = G[i]; if (!c) return; G.splice(G.indexOf(c), 1); const u = x.putAt(x.me, next(x), c); if (u) { u.affOv = '칭고르'; u.card.affOv = '칭고르'; }
};
P.M03764 = x => {   // 내 유닛이 가진 암흑 유소울 합의 절반만큼 적 유닛의 제 속성 유소울을 무소울로(원작)
  let n = Math.floor(sum(x.A.map(u => x.colors(u).암흑 || 0), v => v) / 2), k = 0;
  for (const u of x.B) { if (n <= 0) break; const at = x.d(u).at, m = Math.min(n, x.colors(u)[at] || 0); if (m <= 0) continue; { const c = u.soulOv || u.card.costOv || x.card(u.card).cost || { a: {}, t: 0 }; u.soulOv = { a: { ...c.a, [at]: c.a[at] - m }, t: c.t - m }; u.upd = (u.upd || 0) + m; } n -= m; if (k < 2) u.acted = true; k++; }
};
P.M03769 = x => {
  const n = Math.floor(sum(x.A.filter(u => x.d(u).at === '대지'), u => x.colored(u)) / 2);
  // 핸드 유닛도 소환 시 적용될 레벨과 유지비로 NCS를 포함해 센다.
  const hv = x.handColored;
  const c = top(handU(x, x.foe).filter(h => hv(h) > 0 && hv(h) <= n), hv);
  if (c) toss(x, x.foe, c);
  const u = top(x.B.filter(v => x.colored(v) > 0), v => x.colored(v));
  if (u && x.handEmpty(x.foe)) x.toHand([u]); x.hero('어스소울');
};
AFTER.M03782 = (x, old) => { const had = new Set(x.A); old(x); const u = nowA(x).find(v => !had.has(v)); if (u) toSlot(x.me, u, 9); };
AFTER.M03785 = (x, old) => {
  const C = new Set(); for (const u of x.A) if (x.d(u).aff === '파이레트') for (const [k, v] of Object.entries(x.colors(u))) if (v > 0) C.add(k); if (C.size < 2) return; if (room(x, x.me) && room(x, x.foe)) return old(x);
  const best = (Q, f) => { let b = null; for (const g of [...Q.grave].reverse()) if (g !== x.src && cd(x, g).t === 'U' && f(cd(x, g)) && lvH(x, g) > (b ? lvH(x, b) : 0)) b = g; if (b) Q.grave.splice(Q.grave.indexOf(b), 1); return b; };
  const a = best(x.me, d => d.aff === '파이레트'), ra = room(x, x.me), rb = room(x, x.foe); x.kill([...x.A]); if (a && ra) x.putAt(x.me, end(x.me), a); const b = best(x.foe, () => true); x.kill([...x.B]); if (b && rb) x.putAt(x.foe, end(x.foe), b);
};

// ── 자주 다르던 마법(12-25 밤) ──
AFTER.M02346 = (x, old) => { const f = (d, lv, up) => d.at === '없음' && d.t === 'U' && lv === 2 * up, N = Q => Q.field.filter(c => c?.kind === 'U' && f(x.d(c), c.lv, x.up(c))), H = Q => x.hands(Q).filter(h => f(cd(x, h), lvH(x, h), cd(x, h).up || 0)), mr = x.A.some(u => ['U05091', 'U07317'].includes(u.card.id)), L = (mr ? [x.foe] : [x.me, x.foe]).map(Q => [Q, N(Q), H(Q)]); old(x); let k = 0; for (const [Q, F, G] of L) { for (const c of F) if (Q.field.includes(c)) { x.kill([c]); k++; } for (const h of G) if (Q.hand.includes(h)) { toss(x, Q, h); k++; } } if (mr && k) x.me.nextSoul.t += 2 * k; };   // 무속성은 NCS소울 수로 비교
P.M00051 = x => { const L = [...x.A]; let n = Math.floor(L.length / 2); for (const u of L) if (n > 0) { x.morphTo(u, 'U00082'); n--; } else x.kill([u]); };
P.M00097 = x => {
  let n = Math.min(room(x, x.me) + room(x, x.foe), Math.floor(x.me.grave.filter(c => c !== x.src && cd(x, c).t === 'U').length / 2));
  while (n > 0) { let go = false; for (const Q of [x.foe, x.me]) { if (n <= 0) break; if (!room(x, Q)) continue; x.putAt(Q, end(Q), newCard(x, 'U00275')); topU(x, x.me); topU(x, x.me); n--; go = true; } if (!go) break; }
};
P.M00349 = x => { for (const [Q, L] of [[x.foe, x.A], [x.me, x.B]]) { let k = x.handEmpty(Q); for (const u of [...L].reverse()) if (u.lv <= 2 && k > 0) { const c = u.card; if (u.item) x.S.players[u.owner].grave.push(u.item); lostU(x, u); if (x.addHand(Q, c) && c.hm) { c.hm = c.hm.filter(m => m.perm); if (!c.hm.length) delete c.hm; } k--; } } };
P.M00367 = x => {
  const a = x.A[0]; if (!a) return; const lv = a.lv, c = a.card, made = {}; for (const L of x.me.back) for (const [k, v] of Object.entries(x.prod(L).a || {})) made[k] = (made[k] || 0) + v;
  const n = Object.values(made).filter(v => v > 2).length; if (x.handEmpty(x.me)) x.toHand([a]); else { lostU(x, a); x.me.grave.push(c); if (a.item) x.me.grave.push(a.item); }
  if (n > 0) { const m = Math.min(10, lvH(x, c) + n), k = c.costOv || cd(x, c).cost || { a: {} }; c.hup = (c.hup || 0) + n; c.lvOv = m; c.lvPerm = true; c.costOv = { a: { ...k.a }, t: m }; }
  const t = top(x.B, u => u.lv); if (t && t.lv >= lv) x.kill([t]);
};
P.M00369 = x => {
  const a = x.A.find(u => x.d(u).at === '빛'); if (!a) return; if (x.handEmpty(x.me)) x.toHand([a]); else { const c = a.card; if (a.item) x.me.grave.push(a.item); lostU(x, a); }
  for (const Q of [x.me, x.foe]) { if (!room(x, x.me)) break; const c = topU(x, Q); if (!c) continue; const u = x.putAt(x.me, end(x.me), c); if (u) x.addT([u], { ap: 1, hp: 1 }, 'n_turns:1'); }
};
P.M00526 = x => { const L = x.A.filter(u => x.d(u).at === '숲').map(u => [u, x.A.filter(v => x.kind(v) === x.kind(u)).length]); for (const [u, k] of L) x.addT([u], { ap: k, hp: k }, 'n_turns:1'); x.grant(L.map(q => q[0]), '일반공격'); };
P.M00687 = x => { const n = x.me.soul.t; if (n <= 0 || !x.pureSoul('대지')) return; const L = x.B.filter(u => x.len(u) === n); if (!L.length) return; x.kill(L); const l = x.me.back.shift(); if (l) x.me.grave.push(l); };
P.M00770 = x => {
  const T = [[x.me, x.hands(x.me).find(h => cd(x, h).t === 'M'), next(x)], [x.foe, x.hands(x.foe).find(h => cd(x, h).t === 'M'), 0]], out = [];
  for (const [Q, h, at] of T) { if (!h || !room(x, Q)) continue; x.takeHand(Q, h); const m = x.putAt(Q, at, h); if (m) out.push([m, lvH(x, h), x.foe.soul.t]); }
  for (const [m, lv, n] of out) if (n > 0 && lv % 2 === n % 2) x.kill([m]);   // 각자 남은 소울과 홀짝이 같으면 파괴
};
P.M00819 = x => { const i = x.me.hand.findIndex(c => c && cd(x, c).t === 'I'), h = i >= 0 && x.foe.hand[i]; if (!h || cd(x, h).t !== 'U' || h.gear) return; const it = x.me.hand[i]; x.takeHand(x.foe, h); x.takeHand(x.me, it); if (!room(x, x.me)) return; const u = x.putAt(x.me, end(x.me), h); if (u) x.equip(u, it.id); };

P.M01239 = x => {
  if (!x.handEmpty(x.me)) return; const i = x.me.grave.findLastIndex(c => c !== x.src && cd(x, c).t === 'M'); let lv = 0;
  if (i >= 0) { const [c] = x.me.grave.splice(i, 1); x.addHand(x.me, gainH(x, c, 1)); lv = lvH(x, c); } if (lv <= x.handEmpty(x.me) && x.handEmpty(x.me)) x.addHand(x.me, newCard(x, 'M01239'));   // 소각장에 마법이 없어도 자신은 다시 생김
};
P.M01271 = x => { const N = ['파라오의신병', '미이라로드', '파라오', '피라큐브']; x.A.slice(0, 4).map((u, i) => [u, i]).reverse().forEach(([u, i]) => x.morphTo(u, x.idOf(N[i], 'U'))); };
P.M01478 = x => {   // 원작: 필드·핸드 카드 번호 합으로 아이템을 정함
  const fix = n => (!n || n === 788 ? 840 : n) + 200000, C = [...x.me.field, ...x.foe.field].filter(Boolean).map(c => c.card), H = [...x.hands(x.me), ...x.hands(x.foe)]; let a = fix(sum([...C, ...H], c => cardNum(x, c)) % 840);
  const id = () => 'I' + String(a - 200000).padStart(5, '0'), step = i => { a = fix((a * i + Math.floor(a / 10)) % 840); };
  for (const u of [...x.A]) if (!u.item) { const i = u.slot, q = id(); step(i); x.equip(u, q); }
  for (let i = 0; i < 6; i++) { const h = x.foe.hand[i]; if (!h || cd(x, h).t !== 'U' || h.gear) continue; h.gear = id(); step(i); }
};
AFTER.M01694 = (x, old) => { const h = x.hands(x.foe)[0], same = h && cd(x, h).n === '보물지도'; old(x); if (same) x.foe.grave.push(newCard(x, h.id)); };
P.M01764 = x => { const a = x.A.find(u => x.d(u).at === '불'), e = x.B.at(-1), v = e && x.st(e, 'ap'); if (a) x.pool(x.B, x.st(a, 'ap'), ['hp']); if (e && v) x.pool([...x.A].reverse(), v, ['hp']); };
P.M01829 = x => {
  const n = x.handEmpty(x.me), k = x.hands(x.foe).length, col = u => x.colored(u), e = x.B.find(u => col(u) === n);
  if (e) { if (e.item) x.foe.grave.push(e.item); lostU(x, e); x.foe.deck.splice(Math.floor(x.S.rng.next() * (x.foe.deck.length + 1)), 0, e.card); } for (const u of x.A) if (col(u) <= k) u.mods.push({ s: 'rate', d: 0.5, until: 'turn' });
};
P.M01927 = x => {
  const t = x.B[0]; if (!t) return; const n = x.handEmpty(x.me) + x.handEmpty(x.foe), k = x.len(t), lv = t.lv; if (n) x.add([t], { ap: -n, hp: -n }); const G = x.me.grave;
  if (x.srcLv() <= 1 || !x.handEmpty(x.me) || G.filter(c => c !== x.src && cd(x, c).t === 'U').length < k) return;   // 물속성이 아니어도 유닛 수만 채우면 됨
  let q = k; for (let i = 0; i < G.length - 1 && q > 0;) { if (cd(x, G[i]).t === 'U' && cd(x, G[i]).at === '물') { G.splice(i, 1); q--; } else i++; }   // 맨 아래부터, 맨 위 카드는 남음
  const c = newCard(x, 'M01927'), b = cd(x, c).cost?.a || {}; setH(c, { a: Object.keys(b).length ? { 물: lv } : {}, t: lv }, lv); x.addHand(x.me, c);
};
P.M01999 = x => { const F = x.me.field.filter(Boolean); let i = F.length - 1; while (i > 0 && !(F[i].kind === 'U' && x.eq(F[i], '마법'))) i--; if (i <= 0) return; const lv = F[i].lv; x.status(x.B.filter(v => v.lv < lv).slice(0, 2), '중급불안정', 3); };   // 원작: 맨 앞 칸(1번)은 보지 않음
AFTER.M02172 = (old => (x, o) => { if (x.hands(x.me).some(h => cd(x, h).t === 'L' && cd(x, h).at === '숲')) old(x, o); })(AFTER.M02172);
P.M02320 = x => { const lv = x.srcLv(); x.add(x.B.slice(0, lv), { ap: -lv, dp: -lv, hp: -lv }); let n = x.me.soul.a.물 || 0; if (n <= 0) return; x.me.soul.a.물 = 0; n = Math.min(10, n); if (!x.handEmpty(x.me) || lv >= 2) return; const c = newCard(x, 'M02320'); setH(c, { a: { 물: n }, t: n }, n); x.addHand(x.me, c); };
AFTER.M02354 = (x, old) => { const had = new Set(x.A); old(x); for (const u of nowA(x).filter(v => !had.has(v)).sort((p, q) => x.B.indexOf(p) - x.B.indexOf(q))) toSlot(x.me, u, 9); };
AFTER.M02365 = (x, old) => { if (handU(x, x.me).length > 1) old(x); };

P.M03052 = x => {
  if (!room(x, x.me)) return; const u = x.putAt(x.me, next(x), 'U03226'); if (!u) return; const i = (lSum(x, x.me) + lSum(x, x.foe) + fSum(x, x.me) + fSum(x, x.foe)) & 7, at = ['암흑', '불', '물', '숲', '금속', '대지', '빛', '없음'][i];
  u.atOv = at; const e = x.foe.field.find(c => c && c.kind !== 'X' && (c.kind === 'U' ? x.d(c) : cd(x, c.card)).at === at); if (e) x.kill([e]);
};
AFTER.M03110 = (x, old) => { const L = x.B.filter(u => ['★', '▲'].includes(x.symOf(u, 'dp'))).map(u => [u, [...u.mods], u.dmg]); old(x); for (const [u, m, d] of L) { u.mods = m; u.dmg = d; } };
P.M03056 = x => {
  const a = x.A.filter(u => !u.item).at(-1); if (!a) return; const T = [['I00468', '장비'], ['I00515', '마법'], ['I00537', '야수'], ['I00390', '만능']], [id, k] = T[(fSum(x, x.me) + fSum(x, x.foe)) & 3];
  x.equip(a, id); x.add(x.B.filter(u => x.eq(u, k)), { hp: -3 });
};

P.M03528 = x => {
  const extra = [...x.hands(x.me), ...x.me.grave].some(c => cd(x, c).n === '위험한결심') ? 1 : 0, T = ['돌연변이', '광폭화', '클랜'], my = x.me.field.filter(Boolean).length, en = x.foe.field.filter(Boolean).length, f = fSum(x, x.me) + fSum(x, x.foe);
  x.A.filter(u => x.d(u).aff === '클레제스츄악').slice(0, 2 + extra).forEach((u, i) => {   // 상태는 정해진 식으로 고름(원작)
    const v0 = SK3.map(k => x.st(u, k)); u.sym = { ...u.sym }; for (const k of SK3) if (['▼', '★'].includes(u.sym[k])) u.sym[k] = ''; SK3.forEach((k, j) => { const d = x.st(u, k) - v0[j]; if (d) x.add([u], { [k]: -d }); }); const h = x.foe.hand[u.slot], m = x.hands(x.me).length;
    const k = i === 0 ? en + my : i === 1 ? (h ? cardNum(x, h) + (cd(x, h).dp || 0) : -1) + f + x.foe.back.length + m : f + m + en; x.status([u], T[k % 3], 3);
  });
};
AFTER.M03572 = (x, old) => {
  if (x.attacking()) return; const f = c => cd(x, c).n.includes('평화선언'); let k = 0;
  for (const c of x.me.field.filter(c => c && c.kind !== 'X' && c.card !== x.src && f(c.card))) { x.morphTo(c, 'U05757'); k++; }
  for (const h of x.hands(x.me)) if (f(h)) { x.me.hand[x.me.hand.indexOf(h)] = newCard(x, 'U01147'); x.me.grave.push(h); k++; }
  if (k) stop(x.B.slice(-k)); let n = Math.ceil(k / 2); for (const c of x.foe.field.filter(Boolean)) if (n-- > 0) x.kill([c]);
};
P.M03594 = x => { const f = d => d.n.includes('평화선언'), F = x.me.field.filter(c => c && c.kind !== 'X' && c.card !== x.src).map(c => cd(x, c.card)).filter(f), n = F.some(d => d.n !== '거짓평화선언') ? 7 : F.length || x.hands(x.me).some(h => f(cd(x, h))) ? 3 : 0; if (n) x.add(x.B.slice(0, 3), { ap: -n, hp: -n }); };
P.M02061 = x => {
  const a = x.A.find(u => x.d(u).at === '빛'); if (!a || !x.handEmpty(x.me)) return; const up = x.up(a), y = x.colors(a).빛 || 0; x.toHand([a]);
  for (const [n, id] of [[up, 'M00177'], [y, 'M00340']]) for (let i = 0; i < n && room(x, x.me); i++) x.putAt(x.me, next(x), newCard(x, id));   // 무소울 쪽(라이트닝볼트)이 먼저
};

// 디스히어로: 마법 발동 뒤 적의 첫 히어로 능력 제거(카드 설명. 같은 묶음 중 이 5장만 빠져 있었음)
for (const id of ['M03458', 'M03459', 'M03461', 'M03462', 'M03464']) {
  const off = x => { x.foe.hero?.shift(); };
  if (P[id]) { const f = P[id]; P[id] = x => { f(x); off(x); }; } else { const a = AFTER[id]; AFTER[id] = (x, old) => { if (a) a(x, old); else old(x); off(x); }; }
}
export default P;

// ── 12-25 밤 11시: 한두 판씩 다르던 마법 ──
P.M00163 = x => {   // 빈칸마다 소각장 3장(맨 위부터)을 삭제하고 하나씩. 유지비 = 처음 빈칸 수
  const e = room(x, x.me); for (let i = 0; i < e && x.me.grave.length >= 3; i++) {
    const c = newCard(x, 'U00114'); setH(c, { a: { 암흑: Math.max(0, 4 - e) }, t: 4 }, 4); if (!x.putAt(x.me, next(x), c)) break;
    x.me.grave.splice(-3, 3); } };
P.M01997 = x => {   // 소환 수는 빈칸·지형 수·2 가운데 작은 것
  const golem = x.A.length > 0 && x.A.every(u => x.d(u).race === '골렘'), n = Math.min(2, room(x, x.me), x.me.back.length), at = next(x);
  for (let i = 0; i < n; i++) { const u = x.putAt(x.me, at, 'U00040'); if (u) x.equip(u, 'I00027'); }
  const k = n - (golem ? 1 : 0); if (k > 0) x.dropLands(x.me, () => true, k); };
// 화염의수호술 M02535: 원작 코드는 적이 아니라 아군 같은 번호 칸의 HP로 계산하는 오류가 있어 카드 글대로 둠
const AFF_NO = '조커 루나틱 노블 나이트 네크로멘서 비슐로 농트 드루이드 레인져 로드 리더 리빙 리퍼 마법학교 그레미어 머시너리 다크로어 모르토카 연합국 샌디언 뮬도다 미스트캐슬 크룩스교국 버서커 브로커 블라토브 빛바람용병단 사막왕국 산타클로스 샌드 샤른토 샤먼 서번트 세알요새 세일러 소드맨 솔져 스컬윙 스콜라 아스크긴 스토커 스튜던트 로그 아르슬만 아베마할즈 아처 어드바이저 북쪽바다 에카마엘 엔지니어 워리어 위자드 위치 이레제 칭고르 콜렉터 남쪽바다 클레릭 클레제스츄악 테이머 트레져헌터 트윙클 파소에 프리스트 마르힐라 에쿠보브 플레어 플로에모크 파이레트 카핀 헌터 헬시리온 가드 갬블러 길단 혼고에 라티노반 위나라 촉나라 오나라 군웅 폴라베어스 캐논슈터즈'.split(' ');
// ---- 12-26 마법 드문 차이 정리(원작 대조) ----
// 소속 수 비교: 같은 수면 원작 소속 번호가 앞선 쪽이 이김
const topAff = x => { const n = {}; for (const a of [...x.A.map(u => x.d(u).aff), ...handU(x, x.me).map(h => h.affOv ?? cd(x, h).aff)]) if (a && a !== '없음') n[a] = (n[a] || 0) + 1; let b = null, k = 0; for (const a of AFF_NO) if ((n[a] || 0) > k) { k = n[a]; b = a; } return b; };
P.M03796 = x => {   // 필드와 핸드에 각각, 아이템 없는 첫 유닛에게
  const band = d => d.aff === '빛바람용병단', put = (Q, L, f) => { const u = L.find(u => !u.item && f(x.d(u))); if (u) x.equip(u, 'I00331'); const h = handU(x, Q).find(h => !h.gear && f(cd(x, h))); if (h) h.gear = 'I00331'; };
  if (!x.A.some(u => band(x.d(u))) && !handU(x, x.me).some(h => band(cd(x, h)))) return;
  put(x.me, x.A, band); put(x.foe, x.B, () => true);
  const n = [...x.A, ...x.B].filter(u => u.item).length, v = x.B.filter(u => u.lv <= n).reduce((m, u) => (!m || u.lv > m.lv ? u : m), null);
  if (v) { const l = v.lv; die(x, v); turnGain(x, x.me, l); } };
P.M03476 = x => {   // HP를 받을 숲 유닛은 소멸 전 필드에서 첫 숲 유닛(소멸 대상이면 아무도 안 받음)
  const pick = L => L.filter(u => u.lv === 2 || u.lv === 3).slice(0, 2), t = x.A.find(u => x.d(u).at === '숲'), L = [...pick(x.A), ...pick(x.B)];
  x.vanish(L); const n = Math.floor(L.length / 2); if (n && t && !L.includes(t)) x.add([t], { hp: n }); };
P.M02779 = x => {   // 아군 핸드에 빈칸이 없으면 적 카드만 사라짐
  const a = x.A.find(u => x.d(u).race === '캣'); if (!a) return; const i = x.foe.hand.findIndex(h => h && lvH(x, h) === a.lv); if (i < 0) return;
  const h = x.foe.hand[i]; if (x.handEmpty(x.me)) { x.foe.hand[i] = null; ncs0(x, h); x.addHand(x.me, h); } else { h.gone = true; x.foe.hand[i] = null; } };
P.M03611 = x => {
  const n = x.A.filter(u => x.d(u).aff === '레인져').length, B = [...x.B], g = x.me.soul.t >= 3 ? Math.min(5, x.me.back.filter(L => cd(x, L).n === '가을의물든숲').length) : 0;
  x.set(B.slice(0, 2), { dp: 0 }); if (n) x.add(B.slice(0, 2), { hp: -n }); if (g && B[2]) x.add([B[2]], { hp: -g }); };
P.M02126 = x => { const n = 6 - x.hands(x.me).length; if (n > 0) { const L = x.A.filter(u => !atkSk(x, u) && (x.colors(u).빛 || 0) > 0); x.add(L, { ap: n, hp: n }); x.status(L, '정화', 1); } };   // 공격기술만 일반공격이면 됨
P.M01603 = x => {   // LP는 지형 카드의 LP
  const w = L => cd(x, L).at === '물', a = x.me.back.map((L, i) => i).filter(i => w(x.me.back[i]) && (cd(x, x.me.back[i]).lp || 0) > 0), b = x.foe.back.map((L, i) => i).filter(i => !w(x.foe.back[i]));
  if (a.length < 2 || b.length < 2) { turnGain(x, x.me, 2, '물'); return; }
  for (let k = 0; k < 2; k++) { const t = x.me.back[a[k]]; x.me.back[a[k]] = x.foe.back[b[k]]; x.foe.back[b[k]] = t; } };
AFTER.M03732 = ((f) => (x, old) => { if (topAff(x) === '라티노반') f(x, old); })(AFTER.M03732);
AFTER.M01460 = (x, old) => { const G = x.me.grave, had = new Set(G); old(x); const i = G.findLastIndex(c => !had.has(c) && x.card(c).t === 'I'); if (i >= 0) G.splice(i, 1); };   // 쓴 아이템은 소각장에 안 남음
AFTER.M02521 = (x, old) => { const c = [...x.foe.grave].reverse().find(c => x.card(c).t === 'M'), n = cnt(x.me); old(x); if (c && cnt(x.me) > n) { const i = x.foe.grave.indexOf(c); if (i >= 0) x.foe.grave.splice(i, 1); } };   // 적 소각장에서 꺼내 옴
AFTER.M00849 = (x, old) => { old(x); const L = x.B.filter(u => x.st(u, 'hp') <= 0); if (L.length) x.kill(L); };
// 12-26 챗GPT 검토로 찾아 원작 코드로 확인
P.M01655 = x => {   // 야수 유닛을 지금 능력치 그대로 복사
  const only = (u, e) => { const q = x.d(u).eq || []; return q.length === 1 && q[0] === e; }, a = x.A.find(u => only(u, '야수')); if (!a) return;
  const v = { ap: x.raw(a, 'ap'), dp: x.raw(a, 'dp'), hp: x.raw(a, 'hp') }, T = x.B.filter(u => only(u, '장비')).map(u => u.slot);
  for (const s of T) { const u = x.foe.field[s]; if (!u) continue; x.morphTo(u, a.card.id); const n = x.foe.field[s]; if (n && n !== u) for (const k of ['ap', 'dp', 'hp']) if (x.raw(n, k) !== v[k]) x.set([n], { [k]: v[k] }); } };
P.M02817 = x => { const n = room(x, x.me), s = x.B.slice(0, n).reduce((a, u) => a + x.len(u), 0); if (s > 0) x.pool(x.B, s, DH); };   // 데미지는 맨 앞부터 남는 만큼 뒤로 넘어감
export { putSk, skOf };

// ---------- 핸드 카드의 능력치·소울을 원작과 비교해 고친 것(1-1 저녁) ----------
const handAll = (x, n) => { for (const h of handU(x, x.me)) h.hm = [...(h.hm || []), { s: 'ap', d: n }, { s: 'hp', d: n }]; };
P.M01446 = x => handAll(x, 2);                                                  // 대책회의: 핸드 유닛 모두
P.M00704 = x => { const h = x.hands(x.me)[0]; if (h) toss(x, x.me, h); handAll(x, 3); };   // 파워플랜팅
P.M02429 = x => {                                                               // 라바케이지: 불소울이 무소울로(유지비가 그만큼 늘어남)
  const h = handU(x, x.me).find(c => cd(x, c).at === '불'); if (!h) return;
  const k = h.costOv || cd(x, h).cost || { a: {}, t: 0 }, n = k.a?.불 || 0, up = x.handUp(h), a = { ...k.a }; delete a.불;
  setH(h, { a, t: k.t }, lvH(x, h)); x.setHandUp(h, up + n); x.status(x.B.slice(0, n), '킨들링', 3);
};

// 1-1 저녁: 남은 드문 차이
P.M00562 = x => { const n = x.A.reduce((s, u) => s + x.up(u), 0); if (n) x.pool(x.B, n, ['dp', 'hp']); };
P.M01413 = x => { for (const u of x.B.slice()) if (x.blank(u) >= 4) x.morphTo(u, x.idOf('아포칼리움', 'U')); };   // 무소울 = 유소울이 아닌 전부(무속성 유닛은 레벨만큼)
