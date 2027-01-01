import { stN } from './stn.js';
import CUSTOM_OE, { AFTER_E } from './custom_oe.js';
import CUSTOM_Q2 from './custom_q2.js';
import CUSTOM_R2 from './custom_r2.js';
// 3-54: 문장이 한 장뿐인 마법은 카드별로 직접 구현. x = effects.js가 만드는 도우미
// A/B 아군·적 필드 유닛(앞부터), kill 파괴, hp/dmg 피해, add 증감, set 지정(값이 함수면 유닛별, 적용 전에 모두 계산)
const all = (v, k = ['ap', 'dp', 'hp']) => Object.fromEntries(k.map(s => [s, v]));
const sum = (a, f) => a.reduce((n, u) => n + f(u), 0);
const mine = (x, n) => x.hand(x.me).some(d => d.n === n) || x.A.some(u => x.d(u).n === n) || x.magics(x.me).some(m => x.card(m.card).n === n);   // 아군 핸드/필드에 이름 n
// M03551~M03557: 적 마법 1 이름수만큼 적 1,2 방체 단계 피해 + LP 소모 없이 무소울 생성 지형 차이만큼(최대 2) 적 지형 파괴
function manaLands(x) {
  const m = x.magics(x.foe)[0];
  if (m) for (const e of x.B.slice(0, 2)) x.dmg([e], x.nlen(x.card(m.card)), ['dp', 'hp']);
  const ok = c => { const d = x.S.cards[c.id]; return !d.lp && d.prod && d.prod.t >= 1; };
  x.dropLands(x.foe, ok, Math.min(2, x.foe.back.filter(ok).length - x.me.back.filter(ok).length));
}
// M03339~M03345: 생성 유소울이 한 속성뿐이고 (남은 무소울, 적 핸드 유닛 1 레벨)의 홀짝이 다르면 LP+2, 아니면 마법 1장 맨 뒤 행동불능
function manaOdd(x, at, name) {
  if (!x.pureSoul(at)) return;
  const h = x.hand(x.foe).find(d => d.t === 'U');
  if (h && x.mu(x.me) % 2 !== h.lv % 2) x.me.life += 2; else x.make(name, 'last', 1, true);
}
// M03458~M03464: 적 핸드 3레벨 이하 마법 1 소각 → 아군 핸드 1을 name으로, 실패하면(지형 수 적 ≥ 아군) 적 LP0 지형 파괴
function burnMagic(x, name) {
  if (x.discard(x.foe, d => d.t === 'M' && d.lv <= 3)) x.swapHand(x.me, () => true, name, 1);
  else if (x.foe.back.length >= x.me.back.length) x.dropLands(x.foe, l => !x.card(l).lp, 1);
}
// ※ 발동후 속성 조건(아군 백필드 생성 유소울 1~2종) → 핸드 1번 카드를 1레벨 올린 NCS 자신으로. NCS로 쓴 것은 다시 안 생김
function ncsAgain(x, name) {
  const k = x.attrKinds(), id = x.idOf(name, 'M');
  if (id && !x.ncsCast() && k >= 1 && k <= 2 && x.me.hand[0] && x.hd(x.me.hand[0]).at === x.S.cards[id].at) x.setHand(x.me, 0, x.cardAt(id, x.S.cards[id].lv + 1, true));
}
// 앞 유닛부터 HP만큼씩 나눠 주는 단계별 HP 피해
function stepHp(x, n) { for (const u of x.B) { if (n <= 0) break; const k = Math.min(n, x.st(u, 'hp')); x.hp([u], k); n -= k; } }
const named = n => d => d.n === n;
// 에피소드 1·2의 대지 유닛(M02824)
const EP12_EARTH = new Set(["U00037", "U00038", "U00039", "U00040", "U00041", "U00042", "U00043", "U00044", "U00045", "U00050", "U00053", "U00058", "U00078", "U00092", "U00093", "U00094", "U00095", "U00104", "U00149", "U00150", "U00151", "U00152", "U00153", "U00154", "U00155", "U00156", "U00157", "U00162", "U00205", "U00206", "U00207", "U00208", "U00209", "U00210", "U00211", "U00212", "U00213", "U00253", "U00254", "U00255", "U00256", "U00257", "U00258", "U00259", "U00260", "U00261", "U00319", "U00320", "U00321", "U00322", "U00324", "U00325", "U00326", "U00327", "U00328", "U00344", "U00347", "U03925"]);
import CUSTOM_A from './custom_a.js';
import CUSTOM_B from './custom_b.js';
import CUSTOM_C from './custom_c.js';
import CUSTOM_D from './custom_d.js';
import CUSTOM_U from './custom_u.js';
import CUSTOM_M from './custom_m.js';
import CUSTOM_K from './custom_k.js';
import CUSTOM_N from './custom_n.js';
import CUSTOM_L from './custom_l.js';
import CUSTOM_G from './custom_g.js';
import CUSTOM_H from './custom_h.js';
import CUSTOM_I from './custom_i.js';
import CUSTOM_J from './custom_j.js';
import CUSTOM_P from './custom_p.js';
import CUSTOM_Y from './custom_y.js';
import CUSTOM_Z from './custom_z.js';
import CUSTOM_W from './custom_w.js';
import CUSTOM_X from './custom_x.js';
import CUSTOM_S1 from './custom_s1.js';
import CUSTOM_S4 from './custom_s4.js';
import CUSTOM_S2 from './custom_s2.js';
import CUSTOM_FU2 from './custom_fu2.js';
import CUSTOM_FO from './custom_fo.js';
import CUSTOM_IO from './custom_io.js';
import { SHADOW, STATES } from './custom_sh.js';
import { UNIT, SKIP, WRAP, ONE_LAND, ST_END, ST_ALL } from './custom_us.js';
import CUSTOM_FU1 from './custom_fu1.js';
import CUSTOM_FM1 from './custom_fm1.js';
import CUSTOM_FM2 from './custom_fm2.js';
import CUSTOM_FM3 from './custom_fm3.js';
import CUSTOM_FM4 from './custom_fm4.js';
import CUSTOM_S3 from './custom_s3.js';
import CUSTOM_FA3 from './custom_fa3.js';
import CUSTOM_FA1 from './custom_fa1.js';
import CUSTOM_FA4 from './custom_fa4.js';
import CUSTOM_FA2 from './custom_fa2.js';
import CUSTOM_FS3 from './custom_fs3.js';
import CUSTOM_T from './custom_t.js';
import CUSTOM_FTa from './custom_fta.js';
import CUSTOM_V2 from './custom_v2.js';
import CUSTOM_V1 from './custom_v1.js';
import CUSTOM_GR2 from './custom_gr2.js';
import CUSTOM_GR1 from './custom_gr1.js';
import CUSTOM_P2 from './custom_p2.js';
import CUSTOM_R1 from './custom_r1.js';
import CUSTOM_Q from './custom_q.js';
import CUSTOM_R from './custom_r.js';
import CUSTOM_O1 from './custom_o1.js';
import CUSTOM_O2, { AFTER } from './custom_o2.js';
import CUSTOM_XS from './custom_xs.js';
import CUSTOM_X3, { SHADOW_ADD, SAME, FORBID_ALL, FORBID_ENH, forbidAll, forbidEnh } from './custom_x3.js';
import { EN, EN_END, EN_STATES, EN_M, EN_U, EN_CRY } from './custom_en.js';

export const CUSTOM = {
  M00035: x => x.set(x.A, { dp: x.mu(x.me) }),
  M00039: x => x.add(x.A.filter(u => x.eq(u, '장비')), { ap: x.me.soul.a.불 || 0 }),
  M00043: x => { if (x.empty(x.foe) >= 3) x.hp(x.B, 4); },
  M00056: x => x.kill(x.B.filter(u => u.lv > x.me.back.length)),
  M00079: x => x.hp(x.B.slice(0, x.empty(x.me)), 3),
  M00121: x => { const a = x.A.find(u => x.eq(u, '야수')), b = x.A.find(u => x.eq(u, '장비')); if (a && b) x.add([b], { ap: x.st(a, 'ap'), dp: x.st(a, 'dp'), hp: x.st(a, 'hp') }); },
  M00130: x => x.add(x.B, { dp: u => -x.colored(u) }),
  M00152: x => x.add(x.B, { dp: -(x.me.soul.a.물 || 0) }),
  M00188: x => { const n = x.hand(x.me).filter(d => d.t === 'I').length; x.vanish(x.B.filter(u => u.lv <= n)); },
  M00195: x => x.hp(x.B, [...x.A, ...x.B].filter(u => u.item).length),
  M00015: x => { const n = x.empty(x.me) + x.empty(x.foe); x.add([...x.A, ...x.B], { hp: -n }); },   // 빈 칸은 한 번만 센다
  M00208: x => x.set(x.B.slice(0, x.handEmpty(x.me)), Object.fromEntries(['ap', 'dp', 'hp'].map(k => [k, u => x.part(u, k, 2, Math.ceil)]))),
  M00246: x => { const a = x.A.find(u => x.eq(u, '야수')), b = x.A.find(u => x.eq(u, '장비') || x.eq(u, '마법')); if (a && b) x.add([a], { ap: x.st(b, 'ap') }); },
  M00261: x => x.kill(x.B.filter(u => u.lv <= 2 && (x.eq(u, '마법') || x.eq(u, '장비'))).slice(0, 1)),
  M00296: x => { const n = x.me.soul.a.빛 || 0; if (!n || !x.B[0]) return; x.me.soul.a.빛 = 0; x.me.soul.t -= n; x.add(x.B.slice(0, 1), all(-n)); },   // 남은 빛소울을 모두 씀(원작)
  M00302: x => { const a = x.A[0], e = x.B[0]; if (a?.item && e && e.lv <= x.ilv(a)) x.add([e], { hp: -x.st(a, 'ap') }); },
  M00332: x => { if (x.hand(x.me).some(d => d.n === '거미줄함정')) x.add(x.B, { ap: -3, dp: -3 }); },
  M00333: x => x.vanish(x.B.filter(u => (u.kills || 0) >= u.lv)),
  M00351: x => { const n = sum(x.A.filter(u => x.d(u).race === '머메이드'), u => x.st(u, 'hp')); x.set(x.B.filter(u => x.st(u, 'hp') <= n), { ap: 0 }); },
  M00357: x => { const a = x.A[0]; if (a && x.B.length) x.set([...new Set([x.B[0], x.B.at(-1)])], { ap: x.raw(a, 'ap'), dp: x.raw(a, 'dp'), hp: x.st(a, 'hp') }); },
  M00380: x => { for (const u of [...x.A, ...x.B]) u.kills = (u.kills || 0) * 2; },
  M00414: x => { const n = x.hand(x.foe).filter(d => d.t === 'L').length; if (n) x.add(x.B.slice(0, n), { hp: -n }); },
  M00428: x => x.kill(x.B.filter(u => u.lv > x.foe.back.length)),
  M00438: x => { if (!x.foe.grave.some(c => x.card(c).t === 'U')) x.kill(x.B.slice(0, 1)); },
  M00464: x => x.set(x.B.filter(u => u.lv === x.turn % 10), all(1)),
  M00494: x => x.kill(x.B.filter(u => u.item && x.ilv(u) > u.lv)),
  M00532: x => x.add(x.B.filter(u => u.item && x.ilv(u) > x.coins(u)), all(u => -x.coins(u))),
  M00549: x => { if (sum(x.A, u => u.lv) > sum(x.B, u => u.lv)) x.kill(x.B.slice(0, 1)); },
  M00569: x => x.add(x.A, { hp: u => Math.ceil(u.lv / 2) }),
  M00572: x => x.set(x.B.filter(u => x.raw(u, 'ap') + x.raw(u, 'dp') + x.st(u, 'hp') >= 15), { ap: 1, hp: 1 }),
  M00591: x => x.add(x.B.filter(u => x.up(u) >= 3), { ap: -x.A.length, hp: -x.A.length }),
  M00592: x => x.add(x.B.filter(u => x.st(u, 'hp') > x.raw(u, 'ap')), { hp: u => -x.st(u, 'ap') }),
  M00594: x => x.add(x.B.filter(u => (x.eq(u, '장비') || x.eq(u, '마법')) && x.st(u, 'hp') > x.raw(u, 'ap')), { hp: u => -u.lv }),
  M00597: x => { if (x.B.some(u => u.item)) x.set(x.B.filter(u => !u.item), { ap: 0 }); },
  M00605: x => x.add(x.B.filter(u => !u.item), { dp: u => -2 * x.st(u, 'dp'), hp: u => -2 * x.st(u, 'dp') }),
  M00612: x => { const seen = new Set(); x.kill(x.B.filter(u => seen.has(u.card.id) || !seen.add(u.card.id))); },
  M00649: x => { const i = x.me.hand.findIndex(c => !c), at = i < 0 ? x.me.hand.length : i; x.add(x.B.filter(u => u.slot === at), { hp: -5 }); },
  M00664: x => x.add(x.B.filter(u => u.lv <= 2), { hp: u => -x.st(u, 'ap') }),
  M00666: x => x.kill(x.B.filter(u => x.len(u) === x.turn % 10)),
  M00691: x => { const e = x.B[0]; if (e && x.A[0] && (x.eq(e, '마법') || x.eq(e, '야수'))) x.add([x.A[0]], { ap: x.len(e), hp: x.len(e) }); },
  M00698: x => x.set(x.B.filter(u => x.st(u, 'hp') > x.raw(u, 'ap')), { ap: 0 }),
  M00720: x => { const n = x.turn % 10; x.set([...x.A, ...x.B].filter(u => x.raw(u, 'ap') < n), { ap: u => n - x.st(u, 'ap') }); },
  M00730: x => { const n = sum(x.B, u => x.st(u, 'hp')) - sum(x.B, u => x.st(u, 'ap')); if (n > 0) x.pool(x.B, n, 'HP'); },
  M00732: x => x.dmg(x.B.filter(u => x.st(u, 'hp') > x.raw(u, 'ap')), u => u.lv, 'HP'),
  M00738: x => x.add(x.A.filter(u => x.st(u, 'hp') === x.turn % 10), { hp: u => x.st(u, 'hp') }),
  M00753: x => { if (x.me.soul.t + x.foe.soul.t === x.turn % 10) x.kill([...x.A, ...x.B]); },
  M00766: x => x.add(x.B.filter(u => x.len(u) < u.lv), all(u => x.len(u) - u.lv)),
  M00771: x => { const out = []; for (const a of x.A) { const b = x.B.find(u => u.slot === a.slot); if (!b) continue; const n = x.st(a, 'hp') + x.st(b, 'hp'); if (n >= x.foe.back.length) out.push(a, b); } x.kill(out); },
  M00775: x => { const n = x.hand(x.me).length - x.hand(x.foe).length; if (n > 0) x.dmg(x.B, n, 'HP'); },
  M00776: x => { const U = [...x.A, ...x.B]; x.add(U, all(u => U.filter(v => v.lv === u.lv).length)); },
  M00777: x => { const a = x.A[0]; if (a && x.A.length > x.B.length && x.B.length) { const top = x.B.reduce((m, u) => u.lv > m.lv ? u : m); x.dmg([top], x.st(a, 'ap'), 'HP'); } },
  M00782: x => { const n = x.mu(x.foe); x.vanish([...x.A, ...x.B].filter(u => u.lv <= n)); },
  M00793: x => x.add(x.A, { hp: x.empty(x.foe) }),
  M00801: x => x.add(x.B.filter(u => x.len(u) > x.raw(u, 'ap')), { hp: u => x.st(u, 'ap') - x.len(u) }),
  M00802: x => { const n = x.foe.soul.t; x.dmg(x.B.filter(u => x.colored(u) >= 1 && x.colored(u) <= n), n, 'HP'); },
  M00805: x => { const e = x.B[0]; if (e) x.dmg(x.B, Math.ceil(x.mu(x.foe) / Math.max(1, e.lv)), 'HP'); },
  M00825: x => x.add(x.B.filter(u => x.raw(u, 'ap') > x.st(u, 'hp')), all(u => x.st(u, 'hp') - x.st(u, 'ap'))),
  M00826: x => { const n = x.A.filter(u => x.eq(u, '장비')).length; x.add(x.B.filter(u => x.eq(u, '야수')), all(-n)); },
  M00840: x => { const h = x.hand(x.me).find(d => d.t === 'U'); if (h) x.set([...x.A, ...x.B].filter(u => x.len(u) === x.nlen(h)), x.base(h)); },
  M00857: x => { const n = x.hand(x.me).filter(d => d.t === 'U'); if (!n.length || !x.A.length) return; const big = n.reduce((m, d) => x.nlen(d) > x.nlen(m) ? d : m), small = x.A.reduce((m, u) => x.len(u) < x.len(m) ? u : m), b = x.base(big); x.set([small], { dp: b.dp, hp: b.hp }); },
  M00858: x => { const a = x.A[0]; if (!a) return; const k = u => [...(x.d(u).eq || [])].sort().join(); const n = x.B.filter(u => k(u) === k(a)).length; x.add([a], { dp: n, hp: n }); },
  M00859: x => x.add(x.B.filter(u => x.eq(u, '마법') || x.eq(u, '장비')), { ap: u => -x.coins(u) }),
  M00860: x => x.phys(x.B.slice(-1), 4),
  M00864: x => { if (x.B.length > 1 && x.len(x.B[0]) === x.len(x.B.at(-1))) x.kill([x.B[0], x.B.at(-1)]); },
  M00870: x => { const L = x.A.filter(u => x.d(u).race === '펭귄'), n = L.length; x.add(L, { ap: n }); x.set(L, { dp: u => x.raw(u, 'ap') }); },
  M00882: x => x.add([...x.A, ...x.B], { ap: u => x.d(u).cost?.a?.빛 || 0 }),
  M00887: x => { if (sum(x.B, u => x.st(u, 'ap')) > 0) x.set(x.A, { ap: Math.floor(sum(x.B, u => x.st(u, 'ap')) / x.B.length) }); },
  M00889: x => { if (x.A.length) x.set(x.A, { hp: Math.ceil(sum(x.A, u => x.st(u, 'hp') + x.raw(u, 'dp')) / (2 * x.A.length)) }); },
  M00891: x => { for (const u of [...x.A, ...x.B]) { const n = x.colored(u) - x.up(u); if (n > 0) x.set([u], { ap: n, hp: n }); } },
  M00903: x => x.add(x.A, { hp: u => u.kills || 0 }),
  M00904: x => x.phys(x.B.slice(0, x.A.length), x.A.filter(u => x.eq(u, '장비') || x.eq(u, '마법')).length),
  M00923: x => { const L = x.B.slice(1, -1); x.set(L, { hp: L.length }); },
  M00924: x => { const a = x.A[0]; if (a) x.dmg(x.B, u => Math.abs(x.len(a) - x.len(u)), 'HP'); },
  M00928: x => x.set(x.B, { ap: u => x.st(u, 'ap') % 2 ? x.st(u, 'ap') : x.st(u, 'ap') / 2, hp: u => x.st(u, 'hp') % 2 ? x.st(u, 'hp') : x.st(u, 'hp') / 2 }),
  M00939: x => { const e = x.B[0]; if (e) x.add(x.A, { ap: u => Math.abs(u.lv - e.lv) }); },
  M00942: x => { const n = x.B.filter(u => u.lv >= 3).length; if (n) x.set(x.B, Object.fromEntries(['ap', 'dp', 'hp'].map(k => [k, u => x.part(u, k, n, Math.ceil)]))); },
  M00947: x => { for (const [L, P] of [[x.A, x.me], [x.B, x.foe]]) x.add(L, { hp: -x.hand(P).filter(d => d.t === 'U').length }); },
  M00962: x => x.dmg(x.B.slice(-1), x.hand(x.me).filter(d => d.t === 'U' && (d.eq || []).includes('야수')).length + x.A.filter(u => x.eq(u, '야수')).length, 'HP'),
  M00964: x => { if (x.A[0] && x.B.length) x.dmg(x.B, Math.floor(x.st(x.A[0], 'ap') / x.B.length), 'HP'); },
  M00969: x => { if (x.A.length && x.B.length && Math.max(...x.A.map(u => u.lv)) < Math.max(...x.B.map(u => u.lv))) { const low = x.A.reduce((m, u) => u.lv < m.lv ? u : m); x.add(x.A, { ap: x.st(low, 'ap') }); } },
  M00970: x => x.add(x.A, { ap: u => u.lv }),
  M00975: x => x.add(x.A.filter(u => x.eq(u, '장비') || x.eq(u, '야수')), { hp: 3 }),
  M00997: x => x.symbol(x.B.filter(u => x.eq(u, '장비')), 'ap=★0'),
  M01009: x => { const f = x.me.soul.a.불 || 0, rest = Object.values(x.me.soul.a).reduce((n, v) => n + v, 0) - f; x.add(x.A, { ap: Math.max(0, Math.min(4, f - rest)) }); },
  M01020: x => { for (const u of x.A.filter(u => x.d(u).at === '금속').slice(0, 3)) { const n = Math.max(x.st(u, 'ap'), x.st(u, 'hp')); x.set([u], { ap: n, hp: n }); } },
  M01022: x => { const n = x.S.opt.backfield - x.me.back.length; x.kill(x.B.filter(u => u.lv === n)); },
  M01036: x => { const a = x.A.find(u => x.d(u).at === '물'); if (a) x.set([a], { dp: x.d(a).cost?.a?.물 || 0 }); },
  M01037: x => { const b = x.B.find(u => x.eq(u, '야수')); if (b) x.add(x.B.filter(u => x.eq(u, '장비') || x.eq(u, '마법')), { hp: -x.st(b, 'ap') }); },
  M01039: x => x.add(x.A.filter(u => x.eq(u, '장비')), { dp: x.me.back.filter(c => x.card(c).n === '가로수').length }),
  M01046: x => { const n = x.hand(x.me).filter(d => d.at === '빛').length; x.symbol(x.B.filter(u => x.raw(u, 'ap') <= n), 'ap=★0'); },
  M01070: x => x.add(x.A.filter(u => x.d(u).at === '금속'), { ap: [...x.hand(x.me), ...x.hand(x.foe)].filter(d => d.t === 'U').length }),
  M01083: x => x.addT(x.B, { ap: u => -2 * (u.kills || 0) }, 'n_turns:3'),
  M01095: x => { if (x.A.length) { const low = x.A.reduce((m, u) => x.raw(u, 'ap') < x.raw(m, 'ap') ? u : m); x.set([low], { ap: sum(x.A, u => u.lv) }); } },
  M01101: x => x.set(x.B.filter(u => x.up(u) > 0), { hp: u => Math.floor(x.st(u, 'hp') / x.up(u)) }),
  M01103: x => { if (x.A.filter(u => u.item).length > x.B.filter(u => u.item).length) x.kill(x.B.slice(0, 1)); },
  M01129: x => x.dmg(x.B.slice(1, 2), 7, 'DP→HP'),
  M01150: x => { const b = x.B.filter(u => x.eq(u, '야수')); if (b.length) { const n = Math.max(...b.map(u => u.lv)); x.kill(x.B.filter(u => u.lv < n).slice(0, 1)); } },
  M01156: x => x.set(x.B.filter(u => u.lv > 0 && (u.slot + 1) % u.lv === 0), { ap: 0, hp: 1 }),
  M01157: x => { const t = x.turn, n = [...String(t)].reduce((a, c) => a + +c, 0); x.vanish(x.B.filter(u => x.st(u, 'hp') === t % 10 || x.st(u, 'hp') === n)); },
  M01158: x => { const n = x.me.back.filter(c => x.card(c).n === '모래언덕').length; x.add(x.A.slice(0, 1), { dp: n, hp: n }); },
  M01161: x => x.dmg(x.B.filter(u => x.raw(u, 'dp') + x.st(u, 'hp') >= 6), u => x.st(u, 'ap'), 'DP→HP'),
  M01176: x => { const a = x.A.find(u => u.item); if (a) x.kill([...x.A, ...x.B].filter(u => u.lv === x.ilv(a))); },
  M01181: x => x.add(x.B, { hp: u => -x.up(u) }),
  M01226: x => { const n = [...x.hand(x.me), ...x.hand(x.foe)].filter(d => d.t === 'I').length + [...x.A, ...x.B].filter(u => u.item).length; x.add(x.B, { ap: -n, dp: -n }); },
  M01269: x => x.add([...x.A, ...x.B].filter(u => !u.item), { hp: -2 }),
  M01293: x => { const a = x.A.find(u => x.d(u).at === '숲' && u.lv >= 4); if (a) x.dmg(x.B.filter(u => x.len(u) === x.len(a)), x.st(a, 'ap'), 'HP'); },
  M01294: x => { if ((x.me.soul.a.금속 || 0) > sum(x.B, u => u.lv)) x.kill([...x.A, ...x.B]); },
  M01298: x => x.add(x.B.filter(u => (x.d(u).cost?.t || 0) - x.colored(u) > x.colored(u)), { ap: u => -((x.d(u).cost?.t || 0) - x.colored(u)), dp: u => -((x.d(u).cost?.t || 0) - x.colored(u)) }),
  M01305: x => x.set(x.B.filter(u => x.st(u, 'hp') > x.raw(u, 'ap')), { hp: u => x.len(u) }),
  M01313: x => { if (x.A.length) { const n = Math.max(...x.A.map(u => u.lv)); x.set(x.B.filter(u => u.lv >= n), { ap: 0 }); } },
  M01317: x => x.kill(x.B.filter(u => x.coins(u) >= x.len(u))),
  M01343: x => { if (x.B.length) { const low = x.B.reduce((m, u) => x.raw(u, 'ap') < x.raw(m, 'ap') ? u : m); if (x.raw(low, 'ap') <= 30) x.kill([low]); } },
  M01344: x => { if (x.mu(x.foe) === x.handEmpty(x.me)) x.kill([...x.A, ...x.B]); },
  M01351: x => { const out = [], f = u => x.raw(u, 'ap') + x.raw(u, 'dp') + x.st(u, 'hp'); x.A.forEach((a, i) => { const b = x.B[i]; if (b && f(a) + f(b) >= 21) out.push(a, b); }); x.kill(out); },
  M01361: x => x.kill([...x.A, ...x.B].filter(u => (x.d(u).cost?.t || 0) - x.colored(u) === x.colored(u))),
  M01363: x => { if (x.A.length >= 2) x.kill(x.B.filter(u => u.lv === x.A[0].lv + x.A[1].lv).slice(0, 1)); },
  M01376: x => x.dmg(x.B.filter(u => x.st(u, 'ap') % 2 !== x.st(u, 'hp') % 2), u => Math.min(x.st(u, 'ap'), x.st(u, 'hp')), 'HP'),
  M01381: x => { const n = Math.abs(x.hand(x.foe).length - x.hand(x.me).length); if (n) x.set(x.B, { hp: n }); },
  M01383: x => { if ([...x.hand(x.me), ...x.hand(x.foe)].filter(d => d.t === 'U' && (d.eq || []).includes('장비')).length + [...x.A, ...x.B].filter(u => x.eq(u, '장비')).length >= 7) x.dmg(x.B, 7, 'AP→DP→HP'); },
  M01385: x => { if (x.B.length >= 2 && new Set(x.B.map(u => x.d(u).race)).size === 1) x.set(x.B, { ap: x.empty(x.foe), hp: x.empty(x.foe) }); },
  M01388: x => { const h = x.hand(x.me), n = x.A.filter((u, i) => h[i] && x.nlen(h[i]) === x.len(u)).length; x.add(x.A, all(n)); },
  M00493: x => x.status(x.B.filter(u => x.up(u) >= x.colored(u)), '행동불능', 1),   // 각 적 유닛 자신의 유소울과 비교(12-24 사용자)
  // '적 행동가능 다음 유닛' = 행동 못 하는 유닛은 건너뛰고 그 뒤의 첫 행동가능 유닛(12-24 사용자). 초음파 계열 3장
  U03547: { on_attack: x => { if (x.ap < 1 || !x.other) return; const t = x.B.find(u => u !== x.other && u.slot > x.other.slot && !u.acted && !x.stun(u)); if (t) x.add([t], { ap: -3, dp: -3 }); } },
  U03653: { on_attack: x => { if (x.ap < 1 || !x.other) return; const t = x.B.find(u => u !== x.other && u.slot > x.other.slot && !u.acted && !x.stun(u)); if (t) x.add([t], { ap: -3, dp: -3 }); } },
  U06518: { on_kill: x => { const L = x.B.filter(u => u !== x.other && u.slot > (x.fx?.foeSlot ?? x.other?.slot ?? -1) && !u.acted && !x.stun(u)).slice(0, 2); if (L.length) x.status(L, '아이컨택', 2); } },
  M00354: x => { const a = x.A.find(u => x.eq(u, '장비')); if (!a) return; let n = x.st(a, 'ap'); if (x.d(a).at !== '금속') n = Math.ceil(n / 2); if (n > 0) x.dmg([...new Set([x.B[0], x.B.at(-1)].filter(Boolean))], n, ['dp', 'hp']); },
  M00178: x => { const c = x.me.grave.filter(c => c !== x.src).at(-1); if (!c || x.card(c).t !== 'U') return; const u = x.summonAt(c.id, 'last', { card: c }); if (!u) return; const k = x.me.grave.indexOf(c); if (k >= 0) x.me.grave.splice(k, 1); if (x.d(u).at === '빛') x.add([u], { ap: 2, hp: 2 }); },
  M01395: x => { for (const a of x.A.filter(u => x.skill(u).split('/').includes('흡혈공격'))) { const e = x.facing(a); if (e) x.dmg([e], Math.abs(a.lv - e.lv), 'HP'); } },
  M01411: x => x.dmg(x.B.slice(0, 2), Math.abs(x.hand(x.foe).length - x.turn % 10), 'DP→HP'),
  M01414: x => { if (x.A.length >= 3) { const n = sum(x.A.slice(0, 3), u => u.lv); x.kill(x.B.filter(u => u.lv === n)); } },
  M01417: x => x.B.slice(0, 5).forEach((u, i) => x.hp([u], i % 2 ? 1 : 2)),
  M01423: x => { const h = x.hand(x.me).find(d => d.t === 'U' && (d.eq || []).includes('야수')); if (h) x.add(x.A.filter(u => x.eq(u, '장비') || x.eq(u, '마법')), { ap: x.base(h).ap }); },
  M01426: x => x.add(x.B.filter(u => u.lv <= 5 && x.neutral(u) > x.colored(u)), all(u => -u.lv)),
  M01433: x => x.add(x.B.filter(u => x.raw(u, 'ap') <= u.lv), all(-2)),
  M01457: x => x.hp(x.B.slice(0, x.A.filter(u => x.d(u).race === '에카마엘').length), 5),   // 종족만 봄
  M01467: x => { if (x.A.length) { const t = x.A.reduce((m, u) => u.lv > m.lv ? u : m); x.pool(x.B, x.neutral(t) * (x.d(t).cost?.a?.불 || 0), 'AP→DP→HP'); } },
  M01488: x => { const n = x.A.length; x.hp([...x.A, ...x.B.slice(0, n)], 5); },
  M01491: x => { const n = x.hand(x.me).filter(d => d.t === 'U').length; x.kill(x.B.filter(u => u.lv < n)); },
  M01501: x => { if (x.A.filter(u => x.eq(u, '야수')).length > x.B.filter(u => x.eq(u, '장비')).length) x.kill(x.B.filter(u => x.eq(u, '장비')).slice(0, 1)); },
  M01502: x => x.kill(x.B.filter(u => x.raw(u, 'ap') === x.st(u, 'hp')).slice(0, 1)),
  M01510: x => { if (x.A.length) { const c = x.A.map(u => x.coins(u)); x.dmg(x.B, Math.max(...c) - Math.min(...c), 'DP→HP'); } },
  M01511: x => x.phys(x.B.filter(u => x.raw(u, 'ap') + x.raw(u, 'dp') <= x.st(u, 'hp')), x.me.back.filter(c => x.card(c).n === '바위지대').length),
  M01528: x => x.A.forEach((a, i) => { const e = x.B[i], n = e ? Math.abs(x.coins(a) - x.coins(e)) : 0; if (n) x.add([e], { ap: -n, dp: -n }); }),
  M01530: x => x.kill(x.B.filter(u => Math.abs(x.st(u, 'ap') - x.st(u, 'hp')) >= 40).slice(0, 1)),
  M01531: x => { for (const a of x.A.filter(u => x.d(u).race === '프로그')) { const e = x.B.find(u => u.slot === a.slot); if (e && e.lv % 2 === a.lv % 2) x.add([a], { ap: x.st(e, 'ap'), hp: x.st(e, 'hp') }); } },
  M01557: x => x.kill(x.B.filter(u => x.st(u, 'hp') === x.A.length)),
  M01636: x => { if (Math.abs(x.me.back.length - x.me.deck.length) <= 10) x.add(x.A, { ap: 3, hp: 3 }); },
  M01644: x => { const L = x.B.filter(u => u.kills > 0); x.hp(L, L.length); },
  M01647: x => { const n = x.foe.grave.length; x.add(x.B.filter(u => u.lv > n), { ap: u => n - u.lv, hp: u => n - u.lv }); },
  M01653: x => x.kill(x.B.filter(u => u.lv === x.raw(u, 'ap')).slice(0, 1)),
  M01661: x => { const e = x.B[0]; if (e) x.add(x.A, { ap: u => Math.abs(x.st(e, 'hp') - x.st(u, 'hp')) }); },
  M01662: x => { const n = x.hand(x.me).reduce((s, d) => s + (d.lv || 0), 0); x.kill(x.B.filter(u => x.st(u, 'hp') === n).slice(0, 1)); },
  M01681: x => x.set(x.A.slice(0, x.B.filter(u => x.st(u, 'hp') === 1).length), { hp: 8 }),
  M01695: x => { const n = x.hand(x.me).filter(d => d.t === 'U').length; if (n && x.A.length) x.hp(x.B, Math.abs(x.A.length - n)); },
  M01697: x => x.kill(x.B.filter(u => u.lv === (u.kills || 0))),
  M01701: x => { const a = x.A.find(u => !u.kills); if (a) x.set(x.B.filter(u => u.kills > 0), { ap: x.raw(a, 'ap'), hp: x.st(a, 'hp') }); },
  M01706: x => x.set(x.A.filter(u => x.d(u).race === '독').map(u => x.facing(u)).filter(Boolean), { ap: 0 }),
  M01712: x => x.pool(x.B, sum(x.A.filter(u => u.item && x.d(u).race === '골렘'), u => x.st(u, 'dp')), 'DP→HP'),
  M01720: x => x.dmg(x.B.filter(u => u.item && x.ilv(u) % 2 === u.lv % 2), u => x.ilv(u) + u.lv, 'HP'),
  M01722: x => { const n = x.handEmpty(x.me); x.add(x.B.filter(u => x.neutral(u) === n), { ap: u => -u.lv, hp: u => -u.lv }); },
  M01727: x => { const n = sum(x.me.back.slice(0, 2), c => x.nlen(x.card(c))); x.set(x.B.filter(u => x.raw(u, 'ap') > n), { ap: u => x.raw(u, 'dp'), hp: u => x.st(u, 'dp') }); },
  M01733: x => { const n = Math.floor(x.turn / 10) % 10; x.vanish(x.B.filter(u => u.lv <= n)); },
  M01768: x => { for (const a of x.A.filter(u => x.d(u).race === '일루젼')) { const e = x.facing(a), n = x.coins(a); if (e && n) x.add([e], { ap: -n, hp: -n }); } },
  M01788: x => x.phys1(x.B.filter(u => x.st(u, 'hp') > x.me.back.length), u => x.st(u, 'hp')),
  M01807: x => { const a = x.A.find(u => u.item && x.d(u).race === '에카마엘'); if (a) x.dmg(x.B.slice(0, Math.floor(a.lv / 2)), u => x.st(u, 'ap'), 'DP→HP'); },
  M01816: x => { if (x.B.length >= 2) x.dmg(x.B.slice(-1), sum(x.A.filter(u => x.d(u).aff === '루나틱'), u => x.st(u, 'ap')), 'DP→HP'); },
  M01846: x => x.set(x.B.slice(0, 1), { ap: u => x.up(u), hp: u => x.up(u) }),
  M01900: x => x.hp(x.B, 3 * x.A.filter(u => u.slot + 1 === (u.kills || 0)).length),
  M01913: x => { const a = x.A[0]; if (a) x.add(x.B.filter(u => /관통|방패파괴|방어이용|방어무시/.test(x.skill(u))), { ap: -x.st(a, 'dp'), hp: -x.st(a, 'dp') }); },
  M01966: x => { const n = x.me.back.length; x.kill(x.B.filter(u => x.raw(u, 'ap') === n || x.st(u, 'hp') === n).slice(0, 1)); },
  M01973: x => { if (x.A.filter(u => x.d(u).race === '버그').length >= 3 && x.B.length) x.kill([x.B.reduce((m, u) => u.lv > m.lv ? u : m)]); },
  M01974: x => x.add(x.B.filter(u => x.B.filter(v => x.len(v) === x.len(u)).length >= 2), { ap: u => -x.len(u) }),
  M02064: x => { const a = x.A[0]; if (a) x.kill(x.B.filter(u => x.stun(u) && u.lv < a.lv)); },
  M02078: x => { if (x.B.length) { const n = Math.abs(sum(x.B, u => x.len(u)) - sum(x.B, u => u.lv)), t = x.B.reduce((m, u) => u.lv > m.lv ? u : m); x.add([t], { ap: -n, hp: -n }); } },
  M02103: x => x.dmg(x.B.slice(0, 2), x.B.length + 1, 'DP→HP'),
  M02119: x => { if (x.A.length === 1 && x.B.length === 2) x.kill([...x.A, ...x.B]); },
  M02132: x => { const a = x.A.find(u => x.d(u).at === '불'); if (a) x.phys(x.B.slice(0, x.grave(x.me, '레드게일') + 1), x.d(a).cost?.a?.불 || 0); },
  M02134: x => { const n = x.hand(x.me).length - 1; if (n > 0) x.add(x.B.slice(0, x.grave(x.me, '물중독') + 1), { ap: -n, hp: -n }); },
  M02140: x => x.phys1(x.B.slice(0, x.grave(x.me, '비밀첩보활동') + 1), u => x.len(u)),
  M02152: x => x.add(x.B.filter(u => x.raw(u, 'dp') > 0), { ap: u => -x.st(u, 'dp'), hp: u => -x.st(u, 'dp') }),
  M02154: x => x.phys(x.B.slice(0, x.handEmpty(x.me)), x.hand(x.me).filter(d => d.t === 'M' || d.t === 'E').length + 1),
  M02159: x => x.add(x.B.slice(0, x.handEmpty(x.me)), { dp: u => -Math.abs(u.slot + 1 - x.len(u)), hp: u => -Math.abs(u.slot + 1 - x.len(u)) }),
  M02166: x => x.pool(x.B, sum(x.B.filter(u => x.raw(u, 'dp') <= 0), u => u.lv), 'DP→HP'),
  M02193: x => x.A.forEach(a => { const e = x.facing(a); if (!e) return; const f = u => x.raw(u, 'ap') + x.raw(u, 'dp') + x.st(u, 'hp'), p = f(a), q = f(e); if (p !== q) x.add([p < q ? a : e], { hp: -Math.abs(p - q) }); }),
  M02222: x => { const n = sum(x.magics(x.me), m => m.lv) + x.srcLv(); x.set(x.B.filter(u => u.lv > n), all(n)); },
  M02230: x => { const e = x.B[0]; if (e) { const n = Math.ceil(x.st(e, 'ap') / 2); x.add(x.B.slice(1), { ap: -n, dp: -n }); } },
  M02239: x => x.add(x.B.filter(u => u.slot + 1 === x.handEmpty(x.me)), { hp: -Math.ceil(x.A.length * 1.5) }),
  M02278: x => { for (const u of x.B.filter(u => u.lv >= 3)) { const n = (x.raw(u, 'ap') + x.st(u, 'hp')) % 10; x.set([u], { ap: n, hp: n }); } },
  M02304: x => { const n = x.hand(x.me).filter(d => d.t === 'U' && (d.sk || '').split('/').includes('장거리공격')).length + x.A.filter(u => x.skill(u).split('/').includes('장거리공격')).length; x.kill(x.B.filter(u => x.len(u) === n).slice(0, 1)); },
  M02327: x => { const a = x.A[0], e = x.B[0]; if (a && e) x.dmg(x.B.slice(0, 2), x.coinN(a, 'dp') + x.len(e), 'AP→DP→HP'); },
  M02332: x => { const a = x.A[0]; if (a) x.add(x.B.filter(u => u.lv === a.lv), { ap: -a.lv, hp: -a.lv }); },
  M02344: x => { const a = x.A[0], e = x.B[0]; if (a && e && a.lv < e.lv) x.add(x.B.slice(0, e.lv - a.lv), { hp: -x.st(a, 'hp') }); },
  M02366: x => { const n = sum(x.A.filter(u => /무기봉쇄|무기제압|장비숙련/.test(x.skill(u))), u => u.lv); x.kill(x.B.filter(u => u.lv < n).slice(0, 1)); },
  M02430: x => x.hp(x.B.filter(u => x.has(u, '킨들링')), x.A.length + x.magics(x.me).length + x.selfOut() + 1),
  M02437: x => { const a = x.A[0]; if (a && x.only(d => d.race === '버그')) { const n = x.A.length; for (const u of x.B.filter(u => u.lv > a.lv).slice(0, 1)) x.set([u], Object.fromEntries(['ap', 'dp', 'hp'].map(k => [k, x.part(u, k, n, Math.ceil)]))); } },
  M02440: x => { if (x.only(d => d.aff === '리빙')) x.pool(x.B, Math.ceil(sum(x.A, u => x.st(u, 'ap')) / 2), 'AP→DP→HP'); },
  M02445: x => x.set(x.A.filter(u => /무기봉쇄|무기제압|장비숙련/.test(x.skill(u))), { ap: x.S.opt.backfield - x.me.back.length + 1, hp: x.me.back.length + 1 }),
  M02497: x => { const lost = u => (u.dmg || 0) + (u.mods || []).reduce((s, m) => s + (m.s === 'hp' && m.d < 0 ? -m.d : 0), 0); x.add(x.B.filter(u => lost(u) > 0), { hp: u => -lost(u) }); },
  M02503: x => { if (x.A.length && x.A.every(u => x.d(u).at === '암흑' && x.eq(u, '야수'))) { const t = x.A.reduce((m, u) => u.lv > m.lv ? u : m); x.dmg(x.B.slice(0, x.d(t).cost?.a?.암흑 || 0), x.neutral(t), 'DP→HP'); } },
  M02519: x => { const n = x.back(x.me, '모래언덕'), m = x.A.filter(u => x.d(u).race === '미어캣').length, v = m + 1; if (!m) return; x.add(x.B.slice(0, n), { ap: -v, hp: -v }); },
  M02520: x => { const n = x.hand(x.me).length; x.symbol(x.B.filter(u => u.lv <= n), 'ap=★0;hp=★1'); },
  M02559: x => { const a = x.A[0]; if (a && x.only(d => d.aff === '위자드')) x.dmg(x.B.slice(0, x.empty(x.me)), a.lv + x.len(a), 'DP→HP'); },
  M02582: x => { if (x.A.some(u => u.slot === 3 && u.lv === 4) && x.B.length) x.kill([x.B.reduce((m, u) => u.lv > m.lv ? u : m)]); },
  M02592: x => { if (x.B.length) x.dmg(x.B.slice(-1), x.up(x.B.reduce((m, u) => u.lv > m.lv ? u : m)), 'DP→HP'); },
  M02610: x => { const n = x.A.filter(u => x.d(u).at === '물' && x.eq(u, '장비')).length; x.kill(x.B.filter(u => u.lv <= n).slice(0, 1)); },
  M02611: x => { const n = x.back(x.me, '꽃밭'); if (n) x.add(x.B.filter(u => u.lv % 2 === n % 2), { hp: -n }); },
  M02613: x => { if (x.A.length && x.A.every(u => x.d(u).race === '버그')) x.add(x.A, { ap: u => x.coins(u), hp: u => Math.max(0, 5 - x.coins(u)) }); },
  M02617: x => x.hp(x.B.filter(u => x.raw(u, 'ap') > x.st(u, 'hp')), 3),
  M02622: x => { if (x.A.length && x.A.every(u => x.d(u).aff === '프리스트')) x.A.slice(0, 4).forEach((u, i) => x.add([u], { hp: i + 2 })); },
  M02628: x => x.set(x.B.slice(0, x.A.length), { ap: u => u.slot + 1, hp: u => u.slot + 1 }),
  M02675: x => { const n = x.empty(x.me); x.hp(x.B.slice(0, n), n); },
  M02688: x => x.dmg(x.B.slice(0, 1), Math.min(15, sum(x.A.filter(u => x.d(u).race === '크리처'), u => x.len(u))), 'AP→DP→HP'),
  M02693: x => { if (x.pureSoul('암흑')) x.set(x.B.filter(u => x.st(u, 'hp') >= 6), { ap: u => x.neutral(u), hp: u => x.neutral(u) }); },
  M02714: x => x.add(x.A.filter(u => x.d(u).at === '암흑'), { ap: u => x.up(u) + 1, hp: u => x.up(u) + 1 }),
  M02721: x => x.pool(x.B, Math.ceil(sum(x.A.filter(u => x.d(u).race === '고스트'), u => u.lv) / 2) + x.B.filter(u => u.st?.length).length, 'HP'),
  M02726: x => x.dmg(x.B.slice(0, 1), x.me.back.filter(c => x.card(c).at === '물' && x.card(c).n.includes('지옥')).length, 'AP→DP→HP'),
  M02731: x => { if (x.A.some(u => x.d(u).aff === '로드' && x.d(u).race === '버그')) x.add(x.A.filter(u => x.d(u).aff !== '로드' && x.d(u).race === '버그'), { hp: x.back(x.me, '꽃밭') + 1 }); },
  M02732: x => { const h = x.hand(x.me).find(d => d.t === 'U'); if (h && h.at === '숲' && (h.eq || []).includes('야수')) x.add(x.A.filter(u => x.d(u).at === '숲' && x.eq(u, '야수')), { ap: Math.max(0, (h.cost?.t || 0) - Object.values(h.cost?.a || {}).reduce((n, v) => n + v, 0)) + 1 }); },
  M02736: x => { const a = x.A.find(u => x.d(u).race === '자이언트'); if (a) x.hp(x.B.slice(0, x.colored(a)), x.up(a)); },
  M02738: x => { if (x.A.some(u => x.d(u).at === '대지')) { const n = x.back(x.me, '모래언덕'); x.add(x.B.slice(0, x.A.filter(u => x.d(u).at === '대지').length + 1), { ap: -n, dp: -n }); } },
  M02741: x => { const L = x.foe.back[0]; if (L) x.hp(x.B.slice(0, 1), x.nlen(x.card(L))); },
  M02749: x => x.hp1(x.B.slice(0, x.A.filter(u => x.d(u).at === '물').length + 1), u => x.st(u, 'dp') + 1),
  M02751: x => x.pool(x.B, Math.abs(sum(x.B, u => u.lv) - sum(x.B, u => x.up(u))), 'DP→HP'),
  M02754: x => { const n = x.hand(x.me).length; x.add(x.A.filter(u => x.d(u).race === '크리처'), { ap: u => Math.abs(n - u.lv), hp: u => Math.abs(n - u.lv) }); },
  M02761: x => x.pool(x.B, sum(x.A.filter(u => x.d(u).aff === '프리스트').slice(0, 2), u => x.st(u, 'hp')), 'AP→DP→HP'),
  M02769: x => x.hp(x.B.slice(0, Math.ceil(x.A.filter(u => x.d(u).at === '빛').length / 2)), x.turn % 10),
  M02775: x => { if (x.foe.back.length >= 8) x.land(x.foe); },
  M02777: x => { const n = x.hand(x.me).filter(d => d.t === 'U' && d.at === '물' && (d.eq || []).includes('야수')).length + x.A.filter(u => x.d(u).at === '물' && x.eq(u, '야수')).length; x.dmg(x.B, n, 'AP→DP→HP'); },
  M02798: x => x.add(x.A.filter(u => x.d(u).race === '마린'), { ap: x.back(x.me, '물의근원지') + 1, hp: x.back(x.me, '물의근원지') + 1 }),
  M02801: x => { const n = new Set([...x.hand(x.me).filter(d => d.race === '플랜트'), ...x.A.map(u => x.d(u)).filter(d => d.race === '플랜트')].map(d => x.nlen(d))).size; x.add(x.A.filter(u => x.d(u).race === '플랜트'), { ap: n, hp: n }); },
  M02872: x => x.set(x.B.slice(0, x.handEmpty(x.me)), Object.fromEntries(['ap', 'dp', 'hp'].map(k => [k, u => x.part(u, k, 2, Math.floor)]))),
  M02958: x => { if (['스켄', '계약의복수자', '에린', '플레임댄서'].every(n => x.A.some(u => x.d(u).n === n))) x.add(x.B.slice(1, -1), { ap: -6, hp: -6 }); },
  M03027: x => x.set(x.B.filter(u => x.raw(u, 'ap') < x.st(u, 'hp') + x.raw(u, 'dp')), Object.fromEntries(['ap', 'dp', 'hp'].map(k => [k, u => x.part(u, k, 2, Math.floor)]))),
  M03004: x => { const a = x.A.find(u => x.d(u).aff === '빛바람용병단'); if (a) x.dmg(x.B.slice(0, 1), Math.min(10, x.st(a, 'ap')), 'HP'); },
  M03227: x => { const k = u => [...(x.d(u).eq || [])].sort().join(); x.add(x.A, { ap: u => x.A.filter(v => k(v) === k(u)).length, hp: u => x.A.filter(v => k(v) === k(u)).length }); },
  M00124: x => x.grant(x.A.filter(u => x.skill(u) === '일반공격'), '치명공격'),
  M00219: x => { const a = x.A[0], e = x.B[0]; if (a && e) { const p = x.st(a, 'ap'), q = x.st(e, 'ap'); if (p !== q) x.status([p < q ? a : e], '행동불능', 1); } },
  M00232: x => { const a = x.A[0]; if (a) x.grant(x.B.filter(u => u.lv >= a.lv), '광분공격'); },
  M00264: x => x.status(x.B.slice(0, 1), '행동불능', 1),
  M00373: x => x.A.forEach((a, i) => { const e = x.B[i]; if (!e) return; const p = x.st(a, 'ap'), q = x.st(e, 'ap'); if (p !== q) x.status([p > q ? a : e], '행동불능', 1); }),
  M00401: x => { const a = x.A[0]; if (a) x.status(x.B.filter(u => x.raw(u, 'ap') <= (a.kills || 0)), '행동불능', 1); },
  M00404: x => { x.stripItems(x.B); for (const u of x.B) if (u.item) x.breakItem(u); },   // 적 핸드가 차 있으면 소각장으로(원작)
  M00407: x => { const n = x.hand(x.me).filter(d => d.t === 'I').length; x.status([...x.A, ...x.B].filter(u => u.lv <= n), '행동불능', 1); },
  M00425: x => { if (x.magics(x.foe).length) x.status(x.B, '행동불능', 1); },
  M00475: x => x.toHand(x.B.slice(0, Math.floor(x.A.filter(u => u.lv <= 2).length / 2))),
  M00554: x => x.status(x.B.filter(u => x.raw(u, 'ap') + x.raw(u, 'dp') + x.st(u, 'hp') >= 12), '행동불능', 1),
  M00616: x => x.A.forEach((a, i) => { const e = x.B[i]; if (!e) return; const p = x.coins(a), q = x.coins(e); if (p !== q) x.status([p < q ? a : e], '행동불능', 1); }),
  M00644: x => { if (x.B.length < x.hand(x.me).filter(d => d.t === 'U').length) x.status([...x.A, ...x.B], '행동불능', 1); },
  M00703: x => x.toHand(x.B.filter(u => (x.eq(u, '장비') || x.eq(u, '야수')) && x.st(u, 'hp') > x.raw(u, 'ap')).slice(0, 1)),
  M00729: x => { const a = x.handEmpty(x.me), b = x.hand(x.me).length; x.status(x.B.filter(u => u.lv === a || u.lv === b), '행동불능', 1); },
  M00748: x => { if (!x.B.length) return; const f = x.B[0], t = x.B.reduce((m, u) => x.st(u, 'hp') > x.st(m, 'hp') ? u : m); if (t === f) return; const F = x.foe.field, i = f.slot, L = F.filter(c => c && c !== t); L.splice(L.indexOf(f), 0, t); L.forEach((c, k) => { F[k] = c; c.slot = k; }); },   // 맨 앞 '유닛' 앞으로(원작)
  M00760: x => { const m = x.magics(x.foe)[0]; if (m) x.status([...x.A, ...x.B].filter(u => u.lv <= m.lv), '행동불능', 1); },
  M00788: x => x.status(x.B.filter(u => (u.kills || 0) % 2 === u.lv % 2), '행동불능', 1),
  M00808: x => { const n = x.handEmpty(x.foe); x.toHand(x.B.filter(u => u.lv === n)); },
  M00866: x => x.status(x.B.filter(u => u.slot + 1 === x.me.soul.t), '행동불능', 1),
  M00899: x => x.status(x.B.filter(u => x.coins(u) > x.B.length), '행동불능', 1),
  M00910: x => x.status(x.A.filter(u => x.eq(u, '장비') || x.eq(u, '야수')), '하급분노', 3),
  M00919: x => x.status(x.A, '하급강화', 4),
  M00922: x => x.status(x.B.filter(u => x.eq(u, '장비') || x.eq(u, '마법')), '하급석화', 3),
  M00957: x => x.status(x.B, '중급저주', 3),
  M00959: x => x.grant(x.A.filter(u => x.eq(u, '마법')), '장거리공격'),
  M00971: x => x.toBack(x.B.filter(u => x.skill(u) !== '일반공격')),
  M00989: x => x.grant(x.B.filter(u => x.skill(u) === '일반공격'), '자폭공격'),
  M00996: x => { if (x.B.length >= 2) x.toDeck([x.B.reduce((m, u) => u.lv > m.lv ? u : m)]); },
  M01048: x => { if (x.B.length >= 2 && x.st(x.B[0], 'hp') + x.st(x.B[1], 'hp') <= 10) x.status([x.B.reduce((m, u) => u.lv > m.lv ? u : m)], '행동불능', 1); },
  M01115: x => { const L = x.me.back.at(-1); if (L) x.status(x.B.filter(u => x.len(u) === x.nlen(x.card(L))), '행동불능', 1); },
  M01133: x => x.A.forEach(a => { const e = x.facing(a); if (e && x.kind(a) !== x.kind(e)) x.status([a, e], '행동불능', 1); }),
  M01142: x => { const a = x.A[0], e = x.B[0]; if (a && e && a.lv > e.lv) { const n = x.mu(x.me); x.status(x.B.filter(u => u.lv <= n), '행동불능', 1); } },
  M01153: x => x.status(x.B.filter(u => x.st(u, 'hp') <= 3), '행동불능', 1),
  M01169: x => x.status(x.B.filter(u => x.eq(u, '장비')).slice(0, x.back(x.me, '바닷속풍경')), '행동불능', 1),
  M01250: x => { const L = x.me.back.map(c => x.card(c)).filter(d => d.at === '대지'), U = x.A.filter(u => x.d(u).at === '대지'); const n = U.filter((u, i) => L[i] && x.nlen(L[i]) === x.len(u)).length; x.status(x.B.slice(0, n), '행동불능', 1); },
  M01316: x => { if (x.A.length) { const n = Math.max(...x.A.map(u => u.lv)); x.status(x.B.filter(u => u.lv === n).slice(0, 1), '행동불능', 1); } },
  M01347: x => { const n = x.handEmpty(x.foe); x.toHand(x.B.filter(u => u.lv <= n)); },
  M01611: x => x.toHand(x.B.filter(u => x.neutral(u) > x.colored(u)).slice(0, 1)),
  M01617: x => { const n = x.hand(x.foe).filter(d => d.t === 'M').length; if (n) x.status(x.B, '데스', n); },
  M01628: x => { const a = x.A[0]; if (a) x.status(x.B.filter(u => u.lv > a.lv && x.raw(u, 'ap') < x.raw(a, 'ap')).slice(0, 1), '행동불능', 1); },
  M01715: x => { const n = sum(x.A.slice(0, 3), u => x.coins(u)); x.toHand(x.B.filter(u => x.raw(u, 'ap') + x.raw(u, 'dp') + x.st(u, 'hp') <= n)); },
  M01717: x => x.grant(x.A.filter(u => x.d(u).race === '뱀파이어').slice(0, 2), '속박공격'),
  M01848: x => x.status(x.A.filter(u => ['자이언트', '놀', '고블린'].includes(x.d(u).race)), '훈련', 2),
  M02082: x => { const a = x.A.find(u => x.d(u).aff === '마법학교'); if (a) x.status(x.B.filter(u => x.raw(u, 'ap') === x.raw(a, 'ap') || x.len(u) === x.len(a)), '행동불능', 1); },
  M02118: x => { if (x.A.length >= 2 && x.B.length >= 2) x.status([...x.A.slice(1), ...x.B.slice(1)], '행동불능', 1); },
  M02156: x => x.status(x.B.filter(u => x.eq(u, '야수') || x.eq(u, '장비')).slice(0, x.hand(x.me).length), '중급중독', x.hand(x.foe).filter(d => d.t === 'U').length + 1),
  M02211: x => { if (x.A.length >= 2) x.toDeck(x.B.filter(u => u.lv <= x.A.length).slice(0, 2)); },
  M02247: x => { if (!x.A.some(u => x.d(u).aff === '노블')) return; const n = x.both(x.me, '바보인증') + x.A.filter(u => x.d(u).aff === '노블').length; x.status(x.B.filter(u => u.lv < n), '행동불능', 1); },
  M02661: x => x.status(x.B.slice(0, Math.floor(x.me.back.length / 3)), '망각', 2),
  M02729: x => x.status(x.B.filter(u => u.st?.length), '행동불능', 1),
  M02760: x => { const n = x.A.filter(u => x.d(u).at === '빛').length; x.toHand(x.B.filter(u => u.lv <= n)); },
  M02834: x => { const n = x.hand(x.foe).filter(d => d.t === 'M' || d.t === 'E').length; x.toHand(x.B.filter(u => u.lv <= n).reverse()); },
  M02912: x => x.status(x.A.filter(u => ['데몬', '라이칸스롭'].includes(x.d(u).race) || x.d(u).aff === '루나틱'), '광폭화', 3),
  M02924: x => { const L = x.me.back[0]; if (L) x.status(x.B.filter(u => x.len(u) % 2 === x.nlen(x.card(L)) % 2), '스턴', 1); },
  M02975: x => x.status(x.B.slice(0, Math.min(2, x.A.filter(u => x.d(u).race === '아바타').length)), '행동불능', 1),
  M03604: x => x.status(x.A.filter(u => u.lv <= 2 && !x.has(u, '중급스트랭스') && !x.has(u, '상급스트랭스')), '하급스트랭스', 3),
  M00010: x => { const L = x.A.filter(u => u.lv <= 2), n = L.length; x.kill(L); if (n) x.add(x.A.filter(x.live), { ap: 2 * n, hp: 3 * n }); },
  M00027: x => x.kill([...x.A, ...x.B].filter(u => u.lv <= 2)),
  M00029: x => x.dmg([...x.A, ...x.B].filter(u => u.lv % 2), u => u.lv, 'HP'),
  M00069: x => { const L = x.A.filter(u => x.eq(u, '장비')); for (const u of L) { const n = Math.max(0, x.st(u, 'hp') - 1); x.set([u], { hp: 1 }); x.add([u], { ap: n }); } },
  M00071: x => x.dmg([...x.A, ...x.B].filter(u => u.lv % 2 === 0), u => u.lv, 'HP'),
  M00082: x => { for (const u of x.A.filter(u => x.eq(u, '장비'))) { const n = Math.max(0, x.st(u, 'hp') - 1); x.set([u], { hp: 1 }); x.add([u], { ap: n, dp: n }); } },
  M00106: x => { const a = x.A[0]; if (a) { const n = x.st(a, 'ap'); x.kill([a]); x.add(x.B, { dp: -n }); } },
  M00129: x => x.add(x.B.filter(u => x.up(u) >= 2), { ap: -2, hp: -2 }),
  M00147: x => { for (const u of x.B.filter(u => x.raw(u, 'dp') >= 1)) { const n = x.st(u, 'dp'); x.set([u], { dp: 0 }); x.hp([u], n); } },
  M00154: x => { const [a, b] = x.B; if (a && b) { const p = x.st(a, 'ap'), q = x.st(b, 'ap'); if (p !== q) x.kill([p < q ? a : b]); } },
  M00171: x => { const L = x.B.slice(0, 2); x.add(L, { dp: -3 }); x.hp(L, 2); },
  M00213: x => { const a = x.A[0]; if (!a) return; const n = x.st(a, 'hp'); x.kill([a]); const b = x.A.find(u => x.live(u) && x.eq(u, '야수')); if (b) x.add([b], { hp: n }); },
  M00216: x => { const a = x.A.find(u => u.item); if (a) { x.breakItem(a); x.hp(x.B.filter(u => !u.item), 3); } },
  M00225: x => { const n = x.mu(x.foe), u = x.B[n - 1]; if (u) { const d = Math.max(0, x.st(u, 'hp') - 1); x.set([u], { hp: 1 }); x.hp(x.B.filter(v => v !== u), d); } },
  M00247: x => { const n = x.empty(x.me); x.add(x.A, { ap: n }); if (n) for (const u of x.A) { if (u.lvBack == null) u.lvBack = u.lv; u.lv += n; } },
  M00262: x => { const a = x.A.find(u => x.eq(u, '장비')); if (a) { const n = x.st(a, 'ap') + 2 * x.st(a, 'dp'); x.add([a], { hp: n }); x.set([a], { ap: 0, dp: 0 }); } },
  M00275: x => x.hp(x.B.filter(u => u.slot === 1 || u.slot === 3), 3),
  M00283: x => { x.hp(x.B.filter(u => x.eq(u, '야수')), 3); x.hp(x.B.filter(u => !x.eq(u, '야수') && (x.eq(u, '장비') || x.eq(u, '마법'))), 2); },
  M00287: x => { x.add(x.B, { dp: -x.A.length }); const n = x.hand(x.me).filter(d => d.t === 'U').length; if (n) x.handMod(x.foe, d => d.t === 'U', { dp: -n }); },
  M00301: x => { const e = x.B[0], a = x.A[0]; if (e && a) x.kill([(x.raw(e, 'ap') + x.raw(e, 'dp') + x.st(e, 'hp')) % 2 ? a : e]); },
  M00313: x => { const a = x.A[0]; if (a) x.hp(x.B, Math.ceil(x.st(a, 'ap') / 2)); },
  M00341: x => { const n = Math.min(x.A.length, x.B.length); x.hp([...x.A.slice(0, n), ...x.B.slice(0, n)], x.turn % 10); },
  M00363: x => { if (x.B.length) x.phys([...x.A, ...x.B], Math.max(...x.B.map(u => x.st(u, 'ap')))); },
  M00368: x => x.pool(x.B, x.pureSoul('대지') ? 12 : 10, 'DP→HP'),
  M00370: x => { const L = x.A.slice().reverse().slice(0, x.handEmpty(x.me)); x.toHand(L); const n = L.filter(u => !x.live(u)).length; x.status(x.B.slice(0, n), '행동불능', 1); },
  M00374: x => { const n = x.hand(x.me).filter(d => d.t === 'I').length + x.A.filter(u => u.item).length; x.add(x.A, { ap: n }); x.add(x.B, { dp: -n }); },
  M00403: x => x.set(x.A, { ap: u => x.raw(u, 'ap') <= 4 ? x.raw(u, 'ap') * 2 : x.part(u, 'ap', 2, Math.ceil) }),
  M00423: x => { const d = x.turn % 10; if (d >= 1 && d <= 5) x.hp(x.B.filter(u => u.slot === d - 1), 6); else { const i = (d || 10) - 6; x.add(x.A.filter(u => u.slot === i), { ap: 6 }); } },
  M00441: x => { const h = x.hand(x.me).find(d => d.t === 'U'); if (h) x.kill(x.B.filter(u => u.lv === h.lv).slice(0, 1)); },
  M00460: x => { const a = x.A[0]; if (a) { const n = Math.max(0, x.st(a, 'hp') - 1); x.set([a], { hp: 1 }); x.dmg(x.B.slice(0, 3), n, 'DP→HP'); } },
  M00522: x => { const a = x.A[0]; if (a) { x.add([a], { ap: sum(x.A.slice(1), u => x.st(u, 'ap')) }); x.status(x.A.slice(1), '행동불능', 1); } const e = x.B[0]; if (e) x.add([e], { dp: sum(x.B.slice(1), u => x.st(u, 'dp')) }); },
  M00536: x => { const a = x.A[0]; if (!a) return; const k = x.kind(a); x.kill([a]); x.kill([...x.A, ...x.B].filter(u => x.live(u) && x.kind(u) === k)); },
  M00040: x => { if (x.landAt(x.me, '숲')) x.add(x.A.filter(x.live), { dp: 2 }); },
  M00551: x => { const a = x.A.find(u => x.eq(u, '장비')); if (a) { const n = x.len(a); x.kill([a]); x.add(x.B, { ap: -n }); } },
  M00565: x => { x.add(x.B.filter(u => x.len(u) % 2 === 0), { ap: u => -x.len(u) }); x.add(x.B.filter(u => x.len(u) % 2), { hp: u => -x.len(u) }); },
  M00595: x => { const a = x.A[0]; let n = 0; for (const u of x.B.slice(0, 2)) { const k = x.coins(u); if (k > 1) { n += k - 1; x.coinSet([u], 1); } } if (a && n) x.add([a], { hp: n }); },
  M00641: x => { const n = x.back(x.me, '가로수'); if (n) { x.add(x.A.slice(0, 1), { hp: n }); x.add(x.B.slice(0, 1), { hp: -n }); } },
  M00673: x => { if (x.mu(x.foe) <= 1) x.kill(x.B.slice(-1)); else x.status(x.A.slice(-1), '행동불능', 1); },
  M00676: x => { const e = x.B[0]; if (!e) return; const n = x.st(e, 'hp'); x.add(x.B, n % 2 ? { dp: -n } : { ap: -n }); },
  M00683: x => { const L = [...x.A, ...x.B]; x.add(L.filter(u => u.lv <= 2), { ap: 3 }); x.add(L.filter(u => u.lv >= 3), { ap: -2 }); },
  M00737: x => { const e = x.B[0]; if (!e) return; const n = x.coins(e); x.add([e], { hp: -n }); x.add(x.A.slice(0, 1), { ap: n }); },
  M00742: x => x.add(x.A.slice(0, 2), { ap: sum(x.B, u => x.st(u, 'dp')) }),
  M00752: x => { const n = x.handEmpty(x.me) + x.handEmpty(x.foe), L = x.B.filter(u => x.eq(u, '장비') || x.eq(u, '야수')); x.hp(L, n); x.status(L.filter(x.live), '행동불능', 1); },
  M00754: x => { const n = x.A.length + x.magics(x.me).length + 1, [a, b] = x.B; if (a) x.hp([a], n); if (b) x.hp([b], x.empty(x.me) - x.selfOut()); },
  M00759: x => { const odd = x.me.lp % 2; x.status(x.B.filter(u => u.lv % 2 === odd), '행동불능', 1); },
  M00769: x => { const a = x.A[0]; if (a) { x.add(x.A.slice(1), { hp: x.st(a, 'ap') }); x.set([a], { ap: 0 }); } },
  M00784: x => { const n = x.foe.soul.t; if (!n) return; x.set(x.B.filter(u => u.lv % 2 === n % 2), { ap: u => x.part(u, 'ap', 2, Math.ceil), hp: u => Math.ceil(x.st(u, 'hp') / 2) }); },
  M00828: x => { const m = x.magics(x.foe)[0]; if (m) x.add(x.A.slice(0, 2), { hp: x.nlen(x.card(m.card)) }); },
  M00883: x => x.B.slice(0, 3).forEach((u, i) => x.add([u], { dp: -(3 - i) })),
  M00906: x => { if (!x.B.length) return; const top = x.B.reduce((m, u) => x.raw(u, 'ap') > x.raw(m, 'ap') ? u : m), n = Math.floor(x.st(top, 'ap') / 2); x.add([top], { ap: -n }); x.add(x.B, { ap: -n }); },
  M00907: x => x.status(x.B, '하급저주', 3),
  M00911: x => { const L = [...x.A, ...x.B], v = L.filter(u => x.skill(u).split('/').includes('흡혈공격')), n = v.length; if (!n) return; x.hp(L.filter(u => !v.includes(u)), n); x.add(v, { hp: Math.ceil(n / 2) }); },
  M00913: x => x.status(x.B, '하급블라인드', 3),
  M00932: x => { const a = x.A[0]; if (a) x.add(x.B.slice(0, 2).filter(u => u.lv < a.lv), { ap: u => u.lv - a.lv }); },
  M00933: x => { const n = x.B.length; if (!n) return; x.set(x.B, { hp: u => Math.ceil(x.st(u, 'hp') / n) }); x.add(x.B.filter(x.live), { dp: n }); },
  M00940: x => { x.add(x.B, { dp: u => -(u.slot + 1) }); x.add(x.A, { dp: u => u.slot + 1 }); },
  M00974: x => { const n = x.handEmpty(x.me); x.add(x.A.slice(0, 2), { ap: n, dp: n }); },
  M00977: x => x.status(x.B.slice(0, 2).filter(u => u.lv <= 6), '데스', 3),
  M00979: x => { const n = x.empty(x.foe); if (n) x.set(x.B.slice(0, 2), { ap: u => x.part(u, 'ap', n, Math.ceil), hp: u => Math.ceil(x.st(u, 'hp') / n) }); },
  M00980: x => { if (x.A.length < 2) return; const hp = x.A.map(u => x.st(u, 'hp')); x.A.forEach((u, i) => x.add([u], { hp: hp[(i || hp.length) - 1] })); },
  M00982: x => { const L = x.B.slice(0, 2); for (const n of ['하급중독', '중급저주', '업화']) x.status(L, n, 3); },
  M00988: x => { for (const u of x.B.slice(0, 2)) { const a = x.st(u, 'ap'); x.set([u], { ap: Math.abs(a - x.st(u, 'hp')) <= 1 ? 0 : Math.ceil(a / 2) }); } },
  M00999: x => { const h = x.hand(x.me).find(d => d.t === 'U'); if (h) { const n = x.base(h).ap; x.add(x.B.slice(0, 1), { ap: -n, hp: -n }); } },
  M01011: x => { for (const u of x.A) { const n = Math.min(u.lv, x.st(u, 'ap')); x.add([u], { ap: -n, hp: n }); } },
  M01050: x => { const L = x.hand(x.me).filter(d => d.t === 'U'); if (!L.length) return; const top = Math.max(...L.map(d => d.lv)), d = x.discard(x.me, c => c.t === 'U' && c.lv === top); if (d) x.add(x.A, { ap: x.nlen(d) }); },
  M01051: x => { if (!x.A.length) return; const ap = Math.max(...x.A.map(u => x.st(u, 'ap'))), hp = Math.min(...x.A.map(u => x.st(u, 'hp'))); x.set(x.A, { ap, hp }); },
  M01055: x => { const n = x.foe.field.filter(Boolean).length; x.add(x.A.slice(0, 2), { ap: n }); },
  M01081: x => { const n = sum(x.A, u => x.st(u, 'dp')); if (!n) return; x.set(x.A, { dp: 0 }); x.pool(x.B.slice(0, 2), n, ['dp', 'hp']); },
  M01082: x => { const a = x.A[0]; if (a) { const n = x.st(a, 'ap'); x.kill([a]); x.dmg(x.B.slice(0, 3), n); } },
  M01089: x => { const a = x.A[0], e = x.B[0]; if (a) x.coin([a], -1); if (!e) return; x.coin([e], 1); const n = Math.ceil(x.st(e, 'ap') / 2); x.add(x.B.slice(-1), { ap: -n, hp: -n }); },
  M01100: x => { x.kill(x.B.filter(u => (x.raw(u, 'ap') + x.raw(u, 'dp') + x.st(u, 'hp')) % 2 === 0).slice(0, 1)); x.kill(x.A.filter(u => (x.raw(u, 'ap') + x.raw(u, 'dp') + x.st(u, 'hp')) % 2).slice(0, 1)); },
  M01124: x => { const a = x.A[0]; if (a) { const n = x.st(a, 'hp'); x.kill([a]); x.add(x.B.slice(0, 3), { ap: -n }); } },
  M01125: x => { const a = x.A[0], e = x.B[0]; if (a && e) { x.set([a], { ap: x.raw(e, 'ap') }); x.set([e], { ap: 0 }); } },
  M01130: x => { for (const [k, n] of [['장비', 3], ['마법', 2], ['야수', 1]]) x.add(x.B.filter(u => x.eq(u, k)), { hp: -n }); },
  M01180: x => { const n = sum(x.B, u => x.st(u, 'dp')), L = x.B[x.B.length - 1]; if (!n) return; let last = x.st(L, 'dp'); x.set(x.B, { dp: 0 }); last -= x.st(L, 'dp'); x.add(x.A, { ap: last, hp: last }); },   // ★·▲ DP는 안 내려가므로 준 만큼만
  M01182: x => { if (x.A.length) x.status([x.A.reduce((m, u) => x.raw(u, 'ap') < x.raw(m, 'ap') ? u : m)], '행동불능', 1); if (x.B.length) x.status([x.B.reduce((m, u) => x.raw(u, 'ap') > x.raw(m, 'ap') ? u : m)], '행동불능', 1); },
  M01216: x => { if (x.A.length + x.B.length === 5) x.add([...x.A, ...x.B], { hp: -5 }); },
  M01230: x => { const e = x.B[0]; if (!e) return; if (e.lv <= 5) x.vanish([e]); else x.kill(x.A.filter(u => u.lv <= 5).slice(0, 1)); },
  M01236: x => { const m = x.magics(x.foe)[0]; x.hp(x.B, m ? Object.values(x.card(m.card).cost?.a || {}).reduce((a, b) => a + b, 0) : 1); },
  M01242: x => { for (const [k, st] of [['장비', 'ap'], ['마법', 'dp'], ['야수', 'hp']]) { const L = x.B.filter(u => x.eq(u, k)), n = L.length + x.A.filter(u => x.eq(u, k)).length; if (n) x.add(L, { [st]: -n }); } },
  M01295: x => { for (const u of x.B) { const n = x.coins(u); if (n) { x.coinSet([u], 0); x.add([u], { dp: -n }); } } },
  M01296: x => { const e = x.B[0], a = x.A[x.A.length - 1]; if (!e || !a) return; const n = x.st(e, 'ap') - x.st(a, 'ap'); if (n > 0) x.hp([a], n); else if (n < 0) x.hp([e], -n); },
  M01325: x => x.add(x.A.slice(0, 2), { ap: x.hand(x.me).filter(d => d.t === 'U').length, dp: x.hand(x.me).filter(d => d.t === 'M').length }),
  M01341: x => { for (const u of x.B.slice(0, 2)) x.dmg([u], x.st(u, 'hp'), ['ap', 'dp', 'hp']); },
  M01389: x => { if (!x.B.length) return; let n = 0; for (const u of x.A) { const k = Math.min(3, x.st(u, 'ap')); n += k; if (k) x.add([u], { ap: -k }); } x.dmg([x.B.reduce((m, u) => u.lv > m.lv ? u : m)], n, ['dp', 'hp']); },
  M01406: x => { const [a, b] = x.B; if (!a || !b) return; const n = Math.abs(a.lv - b.lv); x.toFront(b); x.hp([a, b], n); },
  M01408: x => { x.set(x.A, { ap: 0 }); x.coinSet(x.A, 5); },
  M01416: x => x.add(x.B, { hp: u => x.st(u, 'hp') % 2 ? -3 : -1 }),
  M01430: x => { if (x.B.length < 2) return; const n = x.B.length - 1; x.toBack([x.B[0]]); x.add(x.B, { ap: -n }); },
  M01453: x => { x.status([...x.A.filter(u => u.slot % 2 === 1), ...x.B.filter(u => u.slot % 2 === 0)], '행동불능', 1); },
  M01458: x => { const n = x.A.filter(u => x.d(u).race === '에카마엘').length; if (n) x.add(x.B, { dp: -(n + 1), hp: -(n + 1), ap: -2 * n }); },
  M01459: x => { const L = x.A.filter(u => x.d(u).race === '에카마엘'), n = L.length; if (!n) return; x.add(L, all(n)); x.add(x.B, all(-Math.ceil(n / 2))); },
  M01490: x => { const [a, b] = x.A; if (!a || !b) return; const n = x.st(b, 'hp') - 1; if (n > 0) { x.set([b], { hp: 1 }); x.add([a], { hp: n }); } },
  M01509: x => { const c = k => x.A.filter(u => x.eq(u, k)).length + x.hand(x.me).filter(d => d.t === 'U' && (d.eq || []).includes(k)).length; x.add(x.B.slice(0, 3), { ap: -c('장비'), dp: -c('마법') }); },
  M01525: x => { for (const u of x.A.filter(v => x.d(v).at === '불')) { const c = u.coinEff || u.coin || {}; const n = ['dp', 'hp'].reduce((s, k) => s + (c[k]?.s === '-' ? c[k].n : 0), 0); if (n) x.coin([u], n); } },
  M01526: x => { const L = [...x.A, ...x.B]; x.kill(L.filter(u => (u.slot + 1) % 2 === x.st(u, 'hp') % 2)); },
  M01589: x => { x.add(x.A, { ap: 1 }); x.status(x.B, '하급분노', 2); },
  M01595: x => { const h = x.hand(x.me).length; let n = 0; for (let i = 0; i < h; i++) { if (!x.me.back.length) break; x.land(x.me); n++; } x.hp(x.B, h + n); },
  M01597: x => { if (!x.A.length || !x.B.length) return; const n = sum(x.B, u => x.st(u, 'ap')); x.pool(x.A, n, ['dp', 'hp']); x.set(x.B, { ap: 0 }); },
  M01609: x => { for (const u of x.A) { const n = x.st(u, 'dp'); if (n > 0) { x.add([u], { ap: n, hp: n }); x.set([u], { dp: 0 }); } } },
  M01610: x => { if (!x.A.length || !x.B.length) return; x.status([x.A[0], ...x.B.slice(0, 2)], '속박', 3); },
  M01619: x => { const a = x.A[0]; if (a) { const n = x.st(a, 'dp'); x.kill([a]); x.dmg(x.B, n, ['dp', 'hp']); } },
  M01638: x => { const E = x.B.filter(u => u.lv >= 3), F = x.A.filter(u => u.lv <= 3); x.add(E, { ap: -E.length, hp: -E.length }); x.add(F, { ap: F.length, hp: F.length }); },
  M01640: x => { const a = x.A[0]; if (!a) return; const n = x.st(a, 'dp'); x.set([a], { dp: 0 }); x.add(x.B.slice(0, 2), { ap: -n, hp: -n }); },
  M01660: x => { const a = x.A[0]; if (!a) return; const ap = x.st(a, 'ap'), hp = x.st(a, 'hp'); x.status([a], '행동불능', 1); x.add(x.B.filter(u => u.lv === a.lv), { ap: -ap, hp: -hp }); },
  M01663: x => { const plan = x.A.map(u => [u, x.facing(u)]).filter(p => p[1]); for (const [a, e] of plan) { const ap = x.st(e, 'ap'), n = Math.abs(ap - x.st(a, 'ap')); x.set([a], { ap }); x.hp([e], n); } },
  M01684: x => { if (!x.A.some(u => x.d(u).race === '독')) return; x.add(x.A.filter(u => x.d(u).race === '독'), { ap: 2, hp: 2 }); x.add(x.B.filter(u => x.d(u).race !== '독'), { ap: -1, hp: -1 }); },
  M01692: x => { const h = x.me.hand.filter(Boolean), at = t => { const c = h.find(c => x.card(c).t === t); return c && { lv: c.lvOv ?? x.card(c).lv ?? 0 }; }, m = at('M'), i = at('I'), L = x.A.filter(u => x.d(u).race === '휴먼'); if (m) x.add(L.filter(u => u.lv <= 3), { ap: m.lv, hp: m.lv }); if (i) x.add(L.filter(u => u.lv >= 4), { ap: i.lv, hp: i.lv }); },
  M01766: x => { const L = [...x.A, ...x.B]; x.add(L, { ap: u => x.st(u, 'ap'), hp: u => x.st(u, 'hp') }); },
  M01780: x => { const a = x.A.find(u => x.d(u).race === '휴먼'), b = x.A.find(u => x.d(u).race === '엔젤'); if (!a || !b) return; const v = u => ({ ap: x.st(u, 'ap'), hp: x.st(u, 'hp') }), p = v(a), q = v(b); x.add([a], q); x.add([b], p); },
  M01799: x => { if (!x.A.length) return; const a = x.A.reduce((m, u) => u.lv > m.lv ? u : m), n = x.st(a, 'hp') - Math.floor(x.st(a, 'hp') / 2); if (!n) return; x.add([a], { hp: -n }); x.add(x.B, { ap: -n }); },
  M01804: x => { const L = x.A.filter(u => x.d(u).race === '에카마엘'); x.add(L, { ap: u => (u.kills || 0) + 1, dp: u => (u.kills || 0) + 1 }); x.grant(L, '흡혈공격'); },
  M01827: x => { let n = 0; for (const u of x.A) { const k = x.coins(u); if (k) { n++; x.add([u], { dp: -k }); } } x.grant(x.B.slice(0, n), '방어이용'); },
  M01843: x => { const L = [...x.A, ...x.B]; x.set(L.filter(u => !x.neutral(u)), { ap: 0 }); x.set(L.filter(u => !x.colored(u)), { hp: 0 }); },
  M01851: x => { const L = [...x.A, ...x.B]; x.add(L, { ap: u => -x.colored(u), hp: u => -x.neutral(u) }); },
  M01905: x => { const a = x.A.find(u => x.d(u).at === '숲'); if (!a) return; const c = a.coinEff || a.coin || {}, p = x.coinN(a, 'ap'), q = x.coinN(a, 'hp'), [e, f] = x.B; if (e && p) x.hp([e], p); if (f && q) x.hp([f], q); },
  M01938: x => { const L = x.A.filter(u => x.d(u).race === '자이언트').slice(0, 2), es = x.B.slice(0, 2), n = sum(L, u => x.neutral(u)); x.hp(es, n); },
  M01942: x => { const plan = x.A.filter(u => x.d(u).aff === '조커').map(u => [u, x.facing(u), x.st(u, 'dp')]); for (const [a, e, n] of plan) { x.set([a], { dp: 0 }); if (e && n) x.add([e], { ap: -n, hp: -n }); } },
  M01983: x => { x.add(x.A.filter(u => !u.kills), { ap: 2 }); x.add(x.B.filter(u => u.kills), { dp: -2 }); },
  M01993: x => { x.add(x.B, { hp: -4 }); x.land(x.me); },
  M01996: x => { const a = x.A[0]; if (!a) return; x.status([a], '행동불능', 1); x.kill(x.B.filter(u => u.lv >= a.lv).slice(0, 1)); },
  M02038: x => { const g = x.A.find(u => x.d(u).race === '자이언트'); if (!g) return; const v = x.A.find(u => u.lv <= g.lv); if (!v) return; const n = x.st(v, 'hp') + x.raw(g, 'ap'); x.kill([v]); x.pool(x.B.slice(0, 2), n, ['dp', 'hp']); },
  M02044: x => { const n = x.selfOut() + x.me.field.filter(Boolean).length + x.foe.field.filter(Boolean).length === 6 ? 6 : -6; x.add(x.A, { ap: n, hp: n }); },
  M02076: x => { for (const u of x.A) { const c = u.coinEff || u.coin || {}, dp = c.dp?.n || 0, hp = c.hp?.n || 0; if (dp) x.coin([u], Math.min(5, dp)); if (hp) x.add([u], { hp }); } },
  M02087: x => { const odd = x.hand(x.foe).length % 2; const L = x.B.filter(u => (u.slot + 1) % 2 === odd); x.add(L, odd ? { hp: -4 } : { dp: -4 }); },
  M02115: x => { const L = x.A.filter(u => x.d(u).at === '숲'); x.add(L.filter(u => x.len(u) % 2), { hp: u => x.len(u) }); x.add(L.filter(u => x.len(u) % 2 === 0), { ap: u => x.len(u) }); },
  M02145: x => { const g = x.A.find(u => x.d(u).race === '자이언트'); if (g) { const n = x.colored(g) + x.len(g); x.kill([g]); x.pool(x.B, n, ['dp', 'hp']); } },
  M02181: x => { const t = u => x.raw(u, 'ap') + x.raw(u, 'dp') - x.st(u, 'hp'); x.add(x.A.filter(u => t(u) > 0), { ap: t, hp: t }); x.add(x.B.filter(u => t(u) < 0), { ap: t, hp: t }); },
  M02229: x => { const c = u => u.st?.length || 0, A = x.B.filter(u => c(u) === 1), B = x.B.filter(u => c(u) === 2), C = x.B.filter(u => c(u) === 3); x.add(A, { ap: -3, dp: -3 }); x.add(B, all(-3)); x.status(C, '행동불능', 1); },
  M02245: x => { const plan = x.B.map(u => [u, x.facing(u)]).filter(p => p[1]).map(([e, a]) => [e, x.st(a, 'hp'), a.lv]); for (const [e, hp, lv] of plan) { x.add([e], { ap: -hp }); x.phys([e], lv); } },
  M02275: x => { if (!x.B.length) return; const n = Math.max(...x.B.map(u => x.st(u, 'ap'))); x.phys([...x.A.slice(-1), ...x.B.slice(-1)], n); },
  M02296: x => { const a = x.A.find(u => x.d(u).race === '데몬'); if (a) x.phys([a, ...x.B.slice(0, 2)], x.len(a) + x.st(a, 'dp')); },
  M02310: x => { const a = x.A[0]; if (a) { const n = x.neutral(a); x.kill([a]); x.phys(x.B.slice(0, 2), n); } },
  M02318: x => { const a = x.A.find(u => x.d(u).at === '불'); if (a) { const n = x.len(a) + x.st(a, 'ap'); x.vanish([a]); x.pool(x.B, n, ['ap', 'dp', 'hp']); } },
  M02339: x => { for (const u of [...x.A, ...x.B]) { const n = x.coins(u); if (n) x.coinSet([u], n % 2 ? Math.min(5, n * 2) : 5); } },
  M02351: x => { for (const u of x.A.slice(0, 2)) { const n = Math.max(x.coinN(u, 'ap'), x.coinN(u, 'dp'), x.coinN(u, 'hp')); if (n) x.add([u], { ap: n, hp: n }); } },
  M02365: x => { const H = x.hand(x.me).filter(d => d.t === 'U'); if (!H.length || new Set(H.map(d => x.base(d).hp)).size !== 1) return; x.phys(x.B.slice(0, H.length), x.base(H[0]).hp); const n = Math.floor(H.length / 2); if (n) x.handMod(x.me, d => d.t === 'U', { hp: -n }); },
  M02376: x => { const L = x.A.filter(u => x.skill(u).split('/').includes('흡혈공격')); x.add(L, all(1)); x.status(L, '뱀피릭', 2); },
  M02392: x => x.status([...x.A, ...x.B.slice(0, 1)], '오키쉬', 2),
  M02427: x => { if (!x.onlyField(d => d.aff === '위치')) return; x.dmg(x.B.slice(0, 2), x.hand(x.me).filter(d => d.t === 'U').length + 1, ['dp', 'hp']); },
  M02483: x => { const n = x.B.filter(u => x.skill(u) !== '일반공격').length, m = x.A.filter(u => x.skill(u) === '일반공격').length; if (n) x.add(x.B, { ap: -n }); if (m) x.add(x.A, { hp: m }); },
  M02485: x => { const n = x.A.length - x.B.length; if (n) x.add(n > 0 ? x.A : x.B, { ap: Math.abs(n), hp: Math.abs(n) }); },
  M02487: x => { const n = x.foe.deck.length - x.me.deck.length; if (n > 0) x.pool(x.B, n, ['dp', 'hp']); else if (n < 0) x.add(x.A.slice(0, 1), { ap: -n, hp: -n }); },
  M02489: x => { x.add(x.A.filter(u => x.d(u).at === '금속'), { ap: 1, hp: 1 }); x.add(x.B, { ap: -1, hp: -1 }); },
  M02495: x => { const a = x.A[0]; if (x.A.length < 2) return; const n = x.len(a); x.status([a], '행동불능', 1); x.add(x.A.slice(1, 2), { ap: n, hp: n }); },
  M02499: x => { if (!x.A.length) return; const a = x.A.reduce((m, u) => u.lv > m.lv ? u : m); x.status([a], '행동불능', 1); const n = sum(x.A.filter(u => !x.stun(u)), u => u.lv); x.pool(x.B, n, ['dp', 'hp']); },
  M02514: x => { if (!x.B[0] || !x.stun(x.B[0])) return; ['하급중독', '중급중독', '상급중독'].forEach((n, i) => x.status(x.B.slice(i, i + 1), n, 2)); },
  M02523: x => { const a = x.A.length, b = x.B.length; x.add(x.A, { ap: a, hp: -a }); x.add(x.B, { ap: b, hp: -b }); },
  M02527: x => { const a = x.A[0]; if (a && x.d(a).at === '숲') { const n = x.st(a, 'hp'); x.kill([a]); x.add(x.B, { ap: -n }); } },
  M02538: x => { if (!x.B.length) return; const n = Math.max(...x.B.map(u => x.st(u, 'dp'))); x.add(x.B.slice(0, 2), all(-n)); },
  M02572: x => { if (!x.B.length) return; const n = Math.ceil(Math.max(...x.B.map(u => u.lv)) / 2); x.add(x.B.slice(0, 2), { ap: -n, dp: -n }); },
  M02595: x => { if (!x.onlyField(d => d.at === '대지')) return; x.hp(x.B, x.A.length); x.add(x.A, { ap: u => -x.len(u) }); },
  M02598: x => { if (x.A.length < 2 || !x.onlyField(d => d.at === '빛')) return; x.hp1([...x.A, ...x.B].filter(u => x.raw(u, 'ap') >= 50), u => u.lv); },
  M02602: x => { const e = x.B[x.B.length - 1]; if (!e) return; const n = x.st(e, 'hp') - 1; if (n > 0) { x.set([e], { hp: 1 }); x.add(x.A.slice(0, 1), { ap: n, hp: n }); } },
  M02618: x => { const plan = []; for (const a of x.A) { const e = x.facing(a); if (!e) continue; const p = x.coins(a), q = x.coins(e); if (p > q) plan.push([a, p]); else if (q > p) plan.push([e, q]); } for (const [u, n] of plan) x.add([u], { hp: -n }); },
  M02625: x => x.A.filter(u => x.d(u).at === '물').slice(0, 2).forEach((u, i) => { const e = x.B[i]; if (e) x.dmg([e], x.st(u, 'ap'), ['ap', 'dp', 'hp']); }),
  M02650: x => { const L = x.A.filter(u => x.d(u).race === '독'); x.add(L, x.magics(x.foe).length ? { ap: 4, hp: 4 } : { ap: 4 }); },
  M02665: x => { const a = x.A.find(u => x.d(u).aff === '오나라'), e = x.B[0]; if (!a || !e) return; x.hp([e], a.lv); if (x.live(e)) x.hp(x.B.slice(1), x.st(e, 'hp')); },
  M02683: x => { const a = x.A.find(u => x.d(u).aff === '루나틱'); if (!a) return; const n = x.st(a, 'hp') - 1; if (n > 0) { x.set([a], { hp: 1 }); x.pool([...x.B].reverse(), Math.min(12, n), ['hp']); } },
  M02723: x => x.pool(x.B, x.turn === 13 ? 13 : 4, ['hp']),
  M02737: x => { const a = x.A.find(u => x.d(u).race === '비스트'); if (!a) return; const n = x.raw(a, 'ap') + x.raw(a, 'dp') + x.st(a, 'hp'); x.status([a], '행동불능', 1); x.pool(x.B, n, ['ap', 'dp', 'hp']); },
  M02800: x => { const n = x.A.filter(u => x.d(u).at === '숲' && x.eq(u, '야수')).length; if (n > 1) x.set(x.B.slice(0, 2), { hp: u => Math.floor(x.st(u, 'hp') / n) }); },
  M02804: x => { if (!x.B.length) return; const n = Math.max(...x.B.map(u => x.colored(u))); x.add(x.A.filter(u => x.d(u).aff === '칭고르'), { hp: n, dp: Math.floor(n / 2) }); },
  M02824: x => { if (!x.onlyField(d => d.at === '대지')) return; x.phys(x.B, x.A.every(u => EP12_EARTH.has(u.card.id)) ? 3 + x.A.length : 3); },
  M02837: x => { x.hp(x.B.filter(u => x.eq(u, '마법')), 3); x.hp(x.B.filter(u => x.eq(u, '장비') && !x.eq(u, '마법')), 1); },
  M02853: x => { const n = x.A.filter(u => x.d(u).at === '물').length; if (n) x.add(x.B.slice(0, 2), { ap: -n, hp: -n }); },
  M02856: x => { x.status(x.A.filter(u => x.eq(u, '야수')), '마력강화', 2); x.status(x.B.filter(u => x.eq(u, '마법')), '마력약화', 2); },
  M02871: x => { const a = x.A[0]; if (!a) return; const n = x.st(a, 'hp') - 1; if (n > 0) { x.set([a], { hp: 1 }); x.hp(x.B.slice(0, 3), n); } },
  M02873: x => { const a = x.A.find(u => x.d(u).at === '대지'); if (!a) return; x.pool(x.B, x.raw(a, 'ap') + x.raw(a, 'dp') + x.st(a, 'hp'), ['dp', 'hp']); x.vanish([a]); },
  M02884: x => { const n = sum(x.A.filter(u => x.d(u).race === '좀비'), u => x.up(u)); if (n) x.dmg(x.B.slice(0, 2), n, ['ap', 'dp', 'hp']); },
  M02886: x => { const L = x.A.filter(u => x.d(u).race === '엘레멘탈'), p = sum(L, u => x.coinN(u, 'ap')), q = sum(L, u => x.coinN(u, 'dp')), [a, b] = x.B; if (a && p) x.hp([a], p); if (b && q) x.phys([b], q); },
  M02894: x => { const v = x.A.find(u => x.eq(u, '야수')); if (!v) return; const n = Math.ceil(v.lv / 2); x.add(x.A.filter(u => x.eq(u, '마법') || x.eq(u, '장비')).slice(0, 2), { ap: n, hp: n }); },
  M02902: x => x.A.filter(u => x.d(u).aff === '트윙클').slice(0, 3).forEach((u, i) => { const e = x.B[i]; if (e) x.dmg([e], x.st(u, 'ap'), ['dp', 'hp']); }),
  M02923: x => { const n = x.turn % 10; if (n) for (const e of x.B.slice(0, 2)) x.dmg([e], n, ['dp', 'hp']); },
  M02977: x => { const seen = new Map(); for (const u of x.B) { const a = x.st(u, 'ap'); seen.set(a, [...(seen.get(a) || []), u]); } const g = [...seen.values()].find(L => L.length > 1); if (g) x.set(g.slice(0, 2), { ap: 1, dp: 1, hp: 1 }); },
  M03031: x => { const L = x.A.filter(u => x.eq(u, '야수')), n = L.length; if (n) x.add(L, { dp: n, ap: 1, hp: 2 }); },
  M03083: x => { const L = x.A.filter(u => x.d(u).aff === '연합국'), e = x.B[0]; if (L[0] && e) x.hp([e], x.st(L[0], 'hp')); if (L[1]) { x.status([L[1]], '라이즈업', 3); x.add([L[1]], { ap: 3, hp: 3 }); } },
  M03094: x => { const n = x.A.filter(u => x.d(u).at === '대지').length + x.hand(x.me).filter(d => d.t === 'U' && d.at === '대지').length; const L = x.B.slice(0, n), lo = L.filter(u => x.raw(u, 'dp') <= 1), hi = L.filter(u => x.raw(u, 'dp') >= 2); x.phys(lo, 3); x.hp(hi, 4); },
  M03116: x => { if (!x.A.some(u => x.d(u).race === '놀')) return; stN(x, x.A.filter(u => x.d(u).race === '놀'), 2, '스피시즈', 3); const L = x.B.filter(u => x.skill(u) !== '일반공격').slice(0, 2); x.status(L, '추락', 3); x.status(L, '고갈', 3); },
  M03145: x => { if (!x.pureSoul('숲')) return; const L = x.B.filter(u => x.eq(u, '장비') || x.eq(u, '마법') || x.eq(u, '만능')); const R = x.B.filter(u => x.eq(u, '야수') && !L.includes(u)); x.phys(L, 6); x.phys(R, 2); },
  M03167: x => { if (!x.pureSoul('물')) return; const E = x.B.filter(u => x.len(u) % 2 === 0), O = x.B.filter(u => x.len(u) % 2); for (const u of E) x.dmg([u], Math.ceil(x.len(u) / 2), ['dp', 'hp']); x.hp1(O, u => x.len(u)); },
  M03224: x => { const e = x.B[0]; if (!e || !x.pureSoul('암흑')) return; const n = x.magics(x.me).length, d = x.st(e, 'hp') - n; if (d > 0) { x.set([e], { hp: n }); x.hp([...x.A, ...x.B.slice(1)], d); } },
  M03248: x => { if (!x.A.length || !x.only(d => d.race === '드래곤')) return; x.B.slice(0, 3).forEach((u, i) => x.hp([u], 4 - i)); const h = x.me.hand.find(c => c && x.card(c).t === 'U' && x.card(c).race === '드래곤'); if (h) x.handMod({ hand: [h] }, () => true, { ap: 1, hp: 1 }); },
  M03300: x => { if (!x.only(d => d.aff === '마르힐라')) return; for (const u of x.B.slice().reverse()) { const n = x.len(u) - u.lv; if (n > 0) x.dmg([u], n, ['dp', 'hp']); else if (!n && x.live(u)) x.toHand([u]); } },
  M03315: x => { if (!x.burn(x.me, d => d.n === '모래지옥', 1)) return; x.add(x.B.slice(0, 3), all(-3)); x.add(x.A.filter(u => x.d(u).aff === '샌드').slice(0, 1), all(1)); },
  M03355: x => { const has = u => x.d(u).aff && x.d(u).aff !== '없음', union = x.B.filter(u => x.d(u).aff === '연합국'); x.add(x.B.filter(u => !has(u)), { ap: -1, hp: -1 }); x.add(x.B.filter(has), { ap: -2, hp: -1 }); if (x.only(d => d.aff === '다크로어')) x.add(union, { ap: -2, hp: -2 }); },
  M03381: x => { const a = x.A[0]; if (!a) return; const e = x.B.find(u => x.kind(u) !== x.kind(a)); if (!e) return; x.status([e], '추락', 99); const n = Math.floor(x.len(e) / 2); if (n) x.add(x.B.filter(u => !x.has(u, '추락')), { ap: -n, hp: -n }); },
  M03393: x => { const n = Math.floor(x.A.filter(u => x.d(u).aff === '촉나라').length * 1.5); if (n) x.hp(x.B, n); const k = x.empty(x.me) * 2; if (k) x.add(x.A, { ap: k, hp: k }); },
  M03446: x => { const L = x.A.filter(u => x.len(u) === u.lv); if (!L.length) return; x.add(L, { ap: u => x.st(u, 'ap'), hp: u => x.st(u, 'hp') }); x.hp(x.B.slice(0, 2), L.length + 1); },
  M03541: x => { if (!x.A.length || !x.B.length) return; const n = Math.abs(Math.max(...x.B.map(u => x.len(u))) - Math.min(...x.A.map(u => x.len(u)))); x.dmg(x.B, Math.min(5, n + 1), ['dp', 'hp']); const k = Math.min(3, n); if (k) x.add(x.A, { ap: k, hp: k }); },
  M03551: manaLands, M03552: manaLands, M03553: manaLands, M03554: manaLands, M03555: manaLands, M03556: manaLands, M03557: manaLands,
  M03560: x => { const n = x.hand(x.me).filter(d => d.race === '에카마엘').length + x.A.filter(u => x.d(u).race === '에카마엘').length; if (!n) return; x.hp(x.B.slice(0, 1), n); x.add(x.A.filter(u => x.d(u).race === '에카마엘').slice(0, 1), { ap: n }); },
  M03564: x => { const L = x.B.slice(0, x.A.filter(u => x.d(u).race === '에카마엘').length + 1); for (const e of L) { const d = x.st(e, 'dp'); if (d > 0) { x.set([e], { dp: 0 }); x.addT([e], { hp: Math.ceil(x.st(e, 'hp') / d) - x.st(e, 'hp') }, 'n_turns:1'); } } },
  M03586: x => { const e = x.B[0]; if (!e) return; const n = x.len(e); x.status([e], '행동불능', 1); x.add(x.B.slice(-1), { ap: -n, hp: -n }); },
  M03587: x => { const n = x.magics(x.foe).length + 1, L = x.B.slice(0, n); x.status(L, '행동불능', 1); x.addT(x.A.slice(0, L.length), { ap: 1, hp: 1 }, 'permanent'); },
  M03646: x => { const n = x.handEmpty(x.me); if (!n) return; const L = x.B.slice(0, n); for (const s of ['마력약화', '패닉', '데스']) x.status(L, s, n); },
  M03647: x => { const L = x.B.slice(0, 3); x.grant(L, '일반공격'); x.add(L, all(-1)); },
  M03652: x => { const n = Math.min(15, sum(x.B.slice(0, x.handEmpty(x.foe)), u => x.len(u))), k = x.hand(x.foe).length; if (n) x.pool([...x.B].reverse(), n, ['dp', 'hp']); if (k) x.add(x.A.filter(u => x.d(u).at === '빛').slice(0, 1), { ap: k, hp: k }); },
  M03662: x => { const n = Math.min(8, Math.ceil(sum(x.A.filter(u => x.d(u).race === '고블린'), u => u.lv) / 2)); if (!n) return; x.hp(x.B.filter(u => u.slot === 2), n); x.hp(x.B.filter(u => u.slot === 1 || u.slot === 3), Math.ceil(n / 2)); },
  M03671: x => { const L = x.A.slice(0, 2); if (L.length < 2 || !L.every(u => x.d(u).aff === '드루이드')) return; const n = x.hand(x.me).length, k = x.handEmpty(x.me); if (n) x.add(L, { ap: n, hp: n }); if (k) x.hp(x.B.slice(0, 2), k); },
  M03716: x => { const n = x.magics(x.me).length + 1; x.add(x.A.filter(u => x.d(u).race === '애니멀'), { ap: 2 * n, hp: 4 * n }); },
  M03750: x => { const t = mine(x, '다크마스터') ? [2, 2, 1, 1, 1] : [3, 3, 2, 1, 1]; x.B.slice(0, 5).forEach((u, i) => x.status([u], '데스', t[i])); },
  M03751: x => { const L = x.B.slice(0, 3); if (mine(x, '파이어마스터')) x.status(L, '화염영혼', 0); else x.status(L, '화염', 2); },
  M03752: x => { if (mine(x, '워터마스터')) x.status(x.B.slice(0, 2), '중급불안정', 1); else x.status(x.B, '질식', 2); },
  M03753: x => { if (mine(x, '포레스마스터')) return x.status(x.B.slice(0, 3), '상급중독', 4); const high = x.B.some(u => x.has(u, '중급중독') || x.has(u, '상급중독')); x.status(x.B.filter(u => !x.has(u, '중급중독') && !x.has(u, '상급중독')), '하급중독', 4); if (high) x.add(x.B, all(-1)); },
  M03754: x => { const t = mine(x, '메탈마스터') ? [2, 1, 1] : [2, 2, 2]; x.B.slice(0, 3).forEach((u, i) => x.status([u], '고갈', t[i])); },
  M03755: x => { x.status(x.B, '아이컨택', 4); if (mine(x, '어스마스터')) x.status(x.B, '중급열사', 2); },
  M03756: x => { if (!x.B.length) return; const hi = Math.max(...x.B.map(u => u.lv)), lo = Math.min(...x.B.map(u => u.lv)); x.status(x.B.filter(u => u.lv === hi || u.lv === lo), '정화', mine(x, '세인트마스터') ? 1 : 2); },
  M03757: x => { if (!x.onlyField(d => d.race === '뱀파이어') || !x.A.length) return; const a = x.A.reduce((m, u) => u.lv > m.lv ? u : m); x.status([a], '금욕', 2); const n = x.up(a); if (n) x.add(x.B.slice(0, 3), { ap: -n, hp: -n }); },
  M03761: x => { const n = x.hand(x.me).filter(d => d.t === 'M' && d.aff === '길단').length + x.magics(x.me).filter(m => x.card(m.card).aff === '길단').length; if (!n) return; x.add(x.A.filter(u => x.d(u).aff === '길단'), { ap: n, hp: n }); x.add(x.B.slice(0, 2), { ap: -n, hp: -n }); },
  M03793: x => { const L = x.A.filter(u => x.d(u).race === '애니멀'); if (!L.length) return; const ap = Math.max(...L.map(u => x.st(u, 'ap'))), hp = Math.max(...L.map(u => x.st(u, 'hp'))); x.add(x.B.slice(0, 2), { ap: -ap, dp: -ap }); x.add(L.slice(0, 1), { hp }); },
  M03840: x => { const e = x.empty(x.foe), n = e <= 1 ? e + 2 : e * 2; x.dmg(x.B, n, ['dp', 'hp']); if (e <= 1) x.addT(x.B.filter(x.live), { dp: -3 }, 'permanent'); },
  M03124: x => { if (!x.only(d => d.aff === '로그')) return; const L = x.B.filter(u => x.has(u, '약점부여')); x.status(x.B.filter(u => !L.includes(u)), '약점부여', 3); if (L.length) x.add(L, { ap: -4, hp: -4 }); },
  M03164: x => { if (!x.onlyField(d => d.race === '페어리')) return; for (const s of ['중급블라인드', '중급중독', '중급망각']) x.status(x.B.filter(u => x.live(u)).slice(0, x.A.length + 1), s, 3); },
  M03327: x => { if (!x.onlyField(d => d.at === '물')) return; const [a, b] = x.B, n = x.mu(x.foe) * 2, k = (x.me.soul.a['물'] || 0) + 2; if (a && n) x.hp([a], n); if (b) x.hp([b], k); },
  M03453: x => { if (!x.pureSoul('물')) return; const L = x.magics(x.foe), n = Math.floor(sum(L, m => m.lv) / 2); for (const m of L) m.acted = true; if (n) x.add(x.B, { ap: -n, hp: -n }); },
  M03476: x => { const pick = L => L.filter(u => u.lv === 2 || u.lv === 3).slice(0, 2); const L = [...pick(x.A), ...pick(x.B)]; x.vanish(L); const n = Math.floor(L.filter(u => !x.live(u)).length / 2); if (n) x.add(x.A.filter(u => x.d(u).at === '숲').slice(0, 1), { hp: n }); },
  M00051: x => { const L = [...x.A]; x.vanish(L); const n = Math.floor(L.filter(u => !x.live(u)).length / 2); if (n) x.make('본맘모스', 'empty', n); },
  M00134: x => { for (let i = x.handEmpty(x.me); i > 0; i--) x.give(x.me, '진흙거인상'); },
  M00136: x => { const n = x.B.filter(u => x.eq(u, '야수')).length; if (n) x.make('퓨리울프', 'empty', n); },
  M00218: x => { const a = x.A.find(u => u.item); if (!a) return; x.status([a], '행동불능', 1); x.make('리빙소드', 'last', 2); },
  M00250: x => { if (x.A.length < 2) return; x.kill(x.A.slice(0, 2)); x.make('강시', 'next', 1); },
  M00457: x => { x.add(x.B, all(-1)); x.me.lp = Math.max(0, x.me.lp - 2); x.give(x.me, '모래늪'); },
  M00470: x => { const L = x.B.filter(u => x.eq(u, '야수')); x.hp(L, 3); x.hp(x.B.filter(u => !L.includes(u)), 1); if ((x.me.soul.a['숲'] || 0) >= 5) x.give(x.me, '깊은함정'); },
  M00580: x => x.make(x.mu(x.foe) === 0 ? '아머해츨링' : '프리즘드래곤', 'next', 1),
  M00599: x => { const e = x.B[x.B.length - 1]; if (e && e.lv >= 5) x.morph([e], '순수한영혼'); },
  M00633: x => { const L = [...x.A, ...x.B], k = Math.max(0, ...L.map(u => u.kills || 0)); if (k) x.morph(L.filter(u => u.kills === k), '지옥행인'); },
  M00652: x => { const h = x.hand(x.foe).find(d => d.t === 'U'); if (h) x.morph(x.B.filter(u => x.len(u) === x.nlen(h)), '어덜트베이비'); },
  M00660: x => { if (x.B.length < 2) return; const hi = x.B.reduce((m, u) => u.lv > m.lv ? u : m), lo = x.B.reduce((m, u) => u.lv < m.lv ? u : m); if (hi.lv - lo.lv >= 4) x.cloneOn(hi, lo); },   // 상태까지 그대로 복사
  M00671: x => { const L = []; for (const a of x.A) { const e = x.facing(a); if (e && x.len(a) === x.len(e)) L.push(a, e); } x.morph(L, '순수한영혼'); },
  M00689: x => { if (x.B.length < 2) return; const hi = x.B.reduce((m, u) => x.len(u) > x.len(m) ? u : m), lo = x.B.reduce((m, u) => x.len(u) < x.len(m) ? u : m); if (x.len(hi) > x.len(lo)) x.morphTo(hi, lo.card.id); },
  M00823: x => { if (!x.A.length) return; const n = sum(x.A, u => u.lv), e = x.B.find(u => u.lv === n); if (e) x.cloneOn(e, x.A.reduce((m, u) => u.lv > m.lv ? u : m)); },   // 상태까지 그대로 복사
  M00872: x => { const a = x.A[0], e = x.B[0]; if (a && e && x.kind(a) !== x.kind(e)) x.morphTo(e, a.card.id); },
  M00985: x => { const e = x.B.find(u => x.len(u) === 4); if (!e) return; x.kill([e]); if (!x.live(e)) x.make('하프데드바디', 'next', 1); },
  M01034: x => { const n = x.B.length; if (n > 2) x.make('해적선장', 'next', 1); else if (n) x.make('해적단원', 'empty', n); },
  M01079: x => { if (x.A.length < 3) return; const hi = x.A.reduce((m, u) => u.lv > m.lv ? u : m), lo = x.A.reduce((m, u) => u.lv < m.lv ? u : m); x.morph(x.A.filter(u => u !== hi && u !== lo), '리치'); },
  M01105: x => { const d = x.discard(x.me, c => c.t === 'U'); if (d) { const n = Math.floor(d.lv / 3); if (n) x.make('데빌헤드', 'next', n); } },
  M01393: x => { const e = x.B[x.B.length - 1]; const h = x.hand(x.foe).filter(d => d.t === 'U').sort((a, b) => a.lv - b.lv)[0]; if (e && h) x.morph([e], h.n); },
  M01404: x => { const L = x.foe.back[0]; if (!L) return; const n = x.card(L).lp || 0; x.land(x.foe); if (n) x.make('산적', 'last', n, false, x.foe.i); },
  M01415: x => { for (const u of x.A.filter(v => x.d(v).race === '스켈톤')) x.morph([u], u.lv <= 2 ? '본콜렉터' : u.lv <= 4 ? '본후커' : '본맘모스'); },
  M01421: x => { const c = x.me.hand.find(c => c && x.card(c).t === 'U'), h = c && x.card(c); if (h) for (const u of x.B.filter(u => x.len(u) === x.nlen(h) && x.kind(u) === [...(h.eq || [])].sort().join())) x.morphTo(u, c.id); },   // 이름이 같은 다른 카드가 아니라 핸드의 그 카드로
  M01429: x => { const L = x.B.filter(u => u.lv >= 6 && x.eq(u, '야수')); x.kill(L); for (const u of L) if (!x.live(u)) x.give(x.foe, '메마른대지'); },
  M01462: x => { if (x.A.filter(u => x.d(u).race === '에카마엘').length < x.B.length) x.morph([x.B.reduce((m, u) => u.lv > m.lv ? u : m)], '에르티마엘'); },
  M01536: x => { const n = x.mu(x.foe); if (n && x.B.length) x.morph([x.B.reduce((m, u) => u.lv > m.lv ? u : m)], n % 2 ? '이오' : '에리스'); },
  M01357: x => { const a = x.A.find(u => x.d(u).race === '프로그'); if (!a) return; const id = x.idOf('마법개구리', 'U'); for (const c of x.foe.hand) if (c && x.card(c).t === 'U' && (c.lvOv ?? x.card(c).lv) % 2 === a.lv % 2) { c.id = id; c.made = true; delete c.lvOv; delete c.costOv; delete c.lvPerm; } },
  M01641: x => x.swapHand(x.me, d => d.t === 'L', '함정'),
  M01767: x => { const h = x.hand(x.foe).find(d => d.t === 'U'); if (h) x.swapHand(x.foe, d => d.t !== 'L', h.n); },
  M01400: x => { for (const P of [x.me, x.foe]) { const L = P.back[P.back.length - 1]; if (!L) continue; const d = x.card(L); x.swapHand(P, h => x.nlen(h) === x.nlen(d), d.n); } },
  M01452: x => { const n = x.foe.back.length - x.me.back.length; if (n > 0) { x.me.lp += n; x.swapHand(x.me, () => true, '기암절벽', 1); } },
  M01615: x => { for (let i = x.mu(x.foe); i > 0; i--) x.give(x.me, '무지개발산'); },
  M01664: x => x.make(x.hand(x.foe).some(d => d.t === 'M') ? '행운의증표' : '골든램', 'next', 1),
  M01699: x => { let n = 0; while (x.discard(x.me, d => d.t === 'U' && d.race === '뮤턴트')) n++; if (n) { x.make('볼케이노', 'next', n); x.make('볼케이노', 'next', n, false, x.foe.i); } },
  M01763: x => x.morph(x.A.filter(u => (u.kills || 0) >= u.lv), '핏로드'),
  M01782: x => x.morph(x.B.filter(u => u.lv <= 4 && x.raw(u, 'ap') + x.raw(u, 'dp') + x.st(u, 'hp') - u.lv >= 7), '데브'),
  M01785: x => { const d = x.discard(x.me, c => c.t === 'L'); if (d) x.morph([...x.A, ...x.B].filter(u => x.len(u) === x.nlen(d)), '마그마애쉬'); },
  M01801: x => { const a = x.A[0], b = x.A[1]; if (a && b) for (const u of x.B.filter(u => u.lv === a.lv + b.lv)) x.cloneOn(u, a); },
  M01798: x => { const L = x.A.filter(u => x.d(u).race === '골렘'); if (!L.length) return; x.add(L, { dp: 3 }); x.make('매지션독', 'empty', L.length, false, x.foe.i); },
  M01649: x => { const n = x.back(x.me, '화룡의도시'); if (!n) return; x.morph(x.A.slice(0, n), '야크트'); x.swapLand(x.me, '화룡의도시', '피흐르는산'); },
  M01655: x => { const a = x.A.find(u => x.eq(u, '야수')); if (a) x.morph(x.B.filter(u => x.eq(u, '장비')), x.d(a).n); },
  M01645: x => { const n = x.hand(x.me).filter(d => d.t === 'U').length; if (n) x.morph(x.B.filter(u => (u.kills || 0) === n), '어덜트베이비'); },
  M01654: x => { const h = x.hand(x.me).find(d => d.t === 'U'), a = x.A[0], e = x.B[x.B.length - 1]; if (h && a && e) x.morph([e], x.kind(a) !== [...(h.eq || [])].sort().join() ? h.n : x.d(a).n); },
  M01746: x => { if (!x.me.back.length) return; x.dropLands(x.me, L => L === x.me.back[x.me.back.length - 1], 1); x.make('숲의길', 'next', 1); },
  M01556: x => { const n = Math.ceil(x.back(x.me, '호수유적') / 2); if (!n) return; x.make('유적의신비', 'next', n); x.swapLand(x.me, '호수유적', '인어기둥'); },
  M01601: x => { const n = Math.floor(x.back(x.me, '바닷속풍경') / 2); if (!n) return; x.make('폭풍우', 'last', n); x.swapLand(x.me, '바닷속풍경', '파도지대', n); },
  M01792: x => { const h = x.hand(x.me).find(d => d.t === 'U' && d.at === '숲' && (d.eq || []).includes('장비')); if (!h || !x.me.back.some(l => x.card(l).at === '숲')) return; const L = x.A.filter(u => x.eq(u, '마법') && x.d(u).at === '숲'); if (!L.length) return; x.morph(L, h.n); let k = L.length; for (const l of [...x.me.back]) { const d = x.card(l); if (k && d.at === '숲') { x.swapLand(x.me, d.n, '인어기둥'); k--; } } },
  M01881: x => { const k = u => u.kills || 0, top = L => L.reduce((m, u) => (!m || k(u) > k(m) ? u : m), null), a = top(x.A), b = top(x.B); if (a && (!b || k(a) > k(b)) && x.d(a).aff === '솔져') x.morph([a], '히어로'); },
  M01906: x => { const a = x.A.find(u => x.eq(u, '장비') || x.eq(u, '마법')); if (!a) return; const b = x.A.find(u => u !== a && x.eq(u, '야수') && u.lv < a.lv); if (b) x.morph([b], '가겐츄언'); },
  M01946: x => { const n = x.hand(x.me).filter(d => d.t === 'L').length; if (!n || !x.A.length) return; x.add(x.A.slice(0, 1), { dp: -n }); x.swapHand(x.me, d => d.t === 'L', '데빌헤드'); },
  M02020: x => { const a = x.A[0]; if (!a) return; const n = x.colored(a); x.kill([a]); if (!x.live(a) && n) x.morph(x.B.slice(-n), '린'); },
  M02161: x => { x.kill(x.B.slice(0, x.A.length).filter(u => (u.kills || 0) >= 1)); x.morph(x.A, '순수한영혼'); },
  M02192: x => { const a = x.A.find(u => x.d(u).at === '암흑'); if (a && x.len(a) === x.B.length) x.morph(x.B, x.d(a).n); },
  M02208: x => { const a = x.me.back[0], b = x.foe.back[0]; if (a && b && x.card(a).n !== x.card(b).n) x.swapLand(x.foe, x.card(b).n, x.card(a).n); },
  M02236: x => { if (x.B.length < 3) return; const e = [x.B[0], x.B[x.B.length - 1]], rest = x.B.filter(u => !e.includes(u)); x.morph(e, '패러사이트웜'); x.status(rest, '피어', 3); },
  M02267: x => { const L = []; if (x.A.length) L.push(x.A.reduce((m, u) => u.lv > m.lv ? u : m)); if (x.B.length) L.push(x.B[x.B.length - 1]); x.morph(L, '지옥행인'); },
  M02279: x => { const L = x.A.filter(u => x.eq(u, '야수')), at = L.map(u => u.slot); x.morph(L, '엘리프'); x.status(at.map(i => x.me.field[i]), '하급행운', 3); },
  M02307: x => { const e = x.B[0], a = x.A[x.A.length - 1]; if (!e || !a) return; x.phys([a], e.lv); x.morph([e], '엘리프'); },
  M02311: x => { const lo = x.A.filter(u => u.lv <= 2), hi = x.A.filter(u => u.lv >= 3); x.morph(lo, '수정유니콘'); x.morph(hi, '다이아유니콘'); },
  M02104: x => { const L = x.me.back.find(l => x.card(l).at === '빛' && x.card(l).n !== '창공'); if (!L) return; x.swapLand(x.me, x.card(L).n, '창공'); const n = x.back(x.me, '창공'); if (n) x.add(x.B.slice(0, 2), { ap: -n }); },
  M02432: x => { let n = 0; for (const name of ['눈보라', '환청', '얼음돌풍', '마인드컨트롤'].slice(0, x.empty(x.me))) n += x.make(name, 'next', 1); x.me.nextSoul.t -= Math.floor(n / 2); },
  M02916: x => x.status(x.A.filter(u => ['자이언트', '놀', '고블린'].includes(x.d(u).race)), '훈련', 3),
  M02447: x => { if (x.me.back.filter(L => x.card(L).at === '암흑').length < 2) return; x.dropLands(x.me, L => x.card(L).at === '암흑', 2); const names = ['하프데드바디', '시체인간', '하이브좀비', '억척스런좀비']; for (const n of names.slice(0, x.me.field.filter((u, i) => !u && i > (x.mslot ?? -1)).length).reverse()) x.make(n, 'next', 1, x.S.cards[Object.keys(x.S.cards).find(k => x.S.cards[k].n === n)]?.lv % 2 === x.foe.back.length % 2); },
  M02482: x => { const a = x.A[0], m = x.magics(x.foe)[0]; if (a && m) x.morphTo(a, m.card.id); },
  M02550: x => x.make(x.hand(x.me).length % 2 ? '정당한보상' : '매직피스트', 'next', 2),
  M02554: x => { const L = x.A.filter(u => x.d(u).race === '좀비'); x.grant(L, '자폭공격'); for (let i = L.length; i > 0; i--) x.give(x.me, '좀비'); },
  M02560: x => { const L = x.A.slice(0, 3); if (L.length === 3 && L.every(u => x.d(u).at === '물' && x.eq(u, '장비'))) x.morph(L.slice(1), x.d(L[0]).n); },
  M02563: x => { const n = x.back(x.me, '가로수') + 1; x.hp(x.B.slice(0, 2), n); x.swapLand(x.me, '가로수', '버섯숲'); },
  M02564: x => { const n = x.hand(x.me).filter(d => d.t === 'I' && d.at === '금속').length; if (n) x.morph(x.B.slice(0, n), '리빙소드'); if (n) x.swapHand(x.me, d => d.t === 'I' && d.at === '금속', '리빙소드', 1); },
  M02571: x => { const n = x.A.filter(u => x.d(u).race === '유니콘').length; if (n >= 3) x.make('노바', 'empty', 1); else if (n) x.frontMagic(x.idOf('체인라이트닝', 'M'));
    if ((x.me.soul.a.빛 || 0) >= 2) x.addHand(x.me, x.cardAt(x.idOf('유니콘스펠', 'M'), 2)); },
  M02600: x => { const L = x.A.filter(u => x.d(u).aff === '노블'); if (!L.length) return; const n = Math.ceil(sum(L, u => x.up(u)) / 2); x.morph(x.B.filter(u => u.lv <= n), '농민'); const k = x.foe.field.filter(u => u && u.kind === 'U').filter(u => x.d(u).n === '농민').length; if (k) x.add(x.A.slice(0, 1), { ap: k, hp: k }); },
  M02624: x => { const a = x.A.find(u => x.d(u).at === '불'); if (!a) return; const lv = a.lv, i = a.slot; x.morph([a], '이프리트'); if (x.me.field[i] !== a) x.addT([x.me.field[i]], { ap: lv, hp: lv }, 'permanent'); },
  M02703: x => { const n = x.back(x.me, '요정의숲'); if (!n) return; x.add(x.B, { ap: -n, dp: -n }); x.swapLand(x.me, '요정의숲', '꽃밭'); },
  M02735: x => { const a = x.A.find(u => x.d(u).aff === '솔져'); if (!a) return; const n = x.back(x.me, '곡창지대'), v = x.st(a, 'ap'); x.hp(x.B.filter(u => u.lv <= n), v); x.swapLand(x.me, '곡창지대', '경계초소'); },
  M02776: x => { const M = x.A.filter(u => x.d(u).race === '마린').length; if (!M) return; x.hp(x.B.slice(0, 2), M + x.back(x.me, '심해')); if (M >= 3) x.newLand(x.me, '심해'); },
  M02790: x => { if (mine(x, '순수한영혼')) { const e = x.B.reduce((m, u) => !m || u.lv > m.lv ? u : m, null); if (e) x.set(x.A.filter(u => u.lv === 1 && x.d(u).at === '빛'), { ap: x.raw(e, 'ap'), dp: x.raw(e, 'dp'), hp: x.st(e, 'hp') }); } else x.give(x.me, '순수한영혼'); },
  M02797: x => { const e = x.B[x.B.length - 1]; if (e && x.st(e, 'hp') >= 5) x.make(x.d(e).n, 'next', 1); },
  M02846: x => { const n = x.back(x.me, '곤륜'); if (n) x.hp(x.B.slice(0, 1), n); const L = x.me.back.find(l => x.card(l).n !== '곤륜'); if (L) x.swapLand(x.me, x.card(L).n, '곤륜'); },
  M02847: x => { const a = x.back(x.me, '묘지'), b = x.me.back.filter(l => x.card(l).n.includes('죽음')).length; if (a) x.hp(x.B.slice(0, 1), a); if (b && x.B[1]) x.hp([x.B[1]], b); x.swapLand(x.me, '묘지', '죽음의늪', Math.floor(a / 2)); },
  M03019: x => { const L = x.B.filter(u => u.st?.length); if (L.length) for (const u of L) u.st = []; else x.give(x.me, '수정구의힘'); },
  M03021: x => { const n = x.back(x.foe, '농장'); if (n) x.make('메뚜기떼', 'next', n); if (x.back(x.foe, '농장') <= 3) { const L = x.foe.back.find(l => x.card(l).n !== '농장' && x.card(l).lp >= 1); if (L) x.swapLand(x.foe, x.card(L).n, '농장'); } },
  M03022: x => { const m = x.magics(x.foe)[0]; if (!m) return x.give(x.me, '킬러나이프'); const lv = x.card(m.card).lv; if (lv > 1) x.hp(x.B.slice(0, lv - 1), lv + 1); },
  M03033: x => { const n = x.turn % 10; if (n) { const before = x.B.map(u => [u, x.raw(u, 'ap') + x.raw(u, 'dp')]); x.add(x.B, { ap: -n, dp: -n }); for (const [u, v] of before.slice(0, 2)) { const k = Math.floor((v - x.raw(u, 'ap') - x.raw(u, 'dp')) / 2); if (k) x.hp([u], k); } }
    const lv = x.srcLv(); if (n <= 5 && lv > 2) { const old = new Set(x.me.field); if (x.make('에인션트타임', 'last', 1)) for (const m of x.magics(x.me)) if (!old.has(m)) { m.lv = lv - 1; m.card = x.cardAt(m.card.id, lv - 1); } } },
  M03051: x => { x.hp(x.B, 1); if (x.burn(x.me, named('파이어볼'), 1)) x.make('파이어볼', 'next', 1); },
  M03095: x => { const n = x.back(x.me, '창공'); if (n) { x.add(x.A.slice(0, 2), { ap: n, hp: n }); x.add(x.B.slice(0, 2), { ap: -n, dp: -n }); }
    const f = d => ['천상의실잣기', '책찾기', '헤븐더스트'].includes(d.n); if (x.graveN(x.me, f) >= 1) { x.burn(x.me, f, 2); x.setHand(x.me, 0, x.cardAt(x.idOf('테일더스트', 'M'), 2)); } },
  M03101: x => { const n = Math.floor(x.me.back.filter(l => x.card(l).at === '금속').length / 3); if (!n) return; const bonus = x.graveN(x.me, named('치열한백병전')) >= 2, old = new Set(x.me.field); const k = x.make('반란농민', 'next', n);
    if (bonus) x.addT(x.me.field.filter(u => u && u.kind === 'U' && !old.has(u)), { ap: 1, hp: 1 }, 'permanent'); if (k > 1) x.add(x.B, { ap: -(k - 1), hp: -(k - 1) }); },
  M03105: x => { [3, 2, 2].forEach((n, i) => { if (x.B[i]) x.hp([x.B[i]], n); }); x.hero('더블파이어링'); ncsAgain(x, '카타스트로피'); },
  M03106: x => { const n = Math.ceil(x.handEmpty(x.me) / 2); if (n) x.add(x.B, { ap: -n, hp: -n }); x.hero('워터바인드'); ncsAgain(x, '심해의결투'); },
  M03110: x => { const plan = x.B.map(u => [u, x.raw(u, 'dp') + 1]); x.set(x.B, { dp: -1 }); for (const [u, n] of plan) if (n > 0) x.add([u], { ap: -n, hp: -Math.min(n, Math.max(0, x.st(u, 'hp') - 1)) }); x.hero('샤이닝스파크'); ncsAgain(x, '석양의포효'); },
  M03119: x => { for (const u of [...x.B]) x.hp([u], u.slot + 1);
    if (x.hand(x.me).some(named('레아')) || x.A.some(u => x.d(u).n === '레아')) return;   // 하이퍼캐논(유닛)은 카드 데이터가 없어 미구현
   
    else { const c = x.me.grave.find(c => x.card(c).n === '레아'); if (c && x.summonAt(c.id, 'last')) x.me.grave.splice(x.me.grave.indexOf(c), 1); } },
  M03125: x => { const n = 2 * (x.back(x.foe, '용암폭포') + x.foe.grave.filter(c => x.card(c).n === '용암폭포').length); if (n) x.add(x.B.slice(-1), { ap: -n, hp: -n }); x.make('미노망치병', 'last', 1); },
  M03135: x => { const e = x.B[0], a = x.A.find(u => x.d(u).aff === '리빙'); if (!e || !a) return; const ev = e.lv, av = a.lv; x.kill([e, a]); if (ev < av) x.make('리빙캐슬', 'last', 1, true); },
  M03171: x => { if (x.pureSoul('빛') && x.B[0]) x.hp([x.B[0]], x.len(x.B[0]));
    const f = d => d.t === 'U' && d.at === '빛'; if (x.graveN(x.me, f) >= 3 && x.handEmpty(x.me)) { x.burn(x.me, f, 3); x.addHand(x.me, x.cardAt(x.idOf('갓보이스', 'M'), 2)); } },
  M03184: x => { const dual = c => Object.values(x.card(c).cost?.a || {}).filter(v => v > 0).length >= 2, ok = x.me.field.some(u => u && (dual(u.card) || (u.item && dual(u.item)))) && x.A.length <= x.B.length;   // 필드의 마법 카드도 셈(원작)
   
    x.hp(x.B.slice(0, 2), 3); if (ok) x.make('파이어아이스', 'next', 1); },
  M03197: x => { x.make('어스퀘이크', 'next', 1); const i = x.me.hand.findIndex(c => c && x.card(c).t !== 'L' && x.card(c).n !== '어스퀘이크'), id = x.idOf('어스퀘이크', 'M'); if (i >= 0) x.setHand(x.me, i, x.cardAt(id, Math.max(1, x.S.cards[id].lv - x.handEmpty(x.foe)))); },
  M03217: x => { const m = x.magics(x.foe).find(u => x.card(u.card).lv <= 3); if (!m) return x.give(x.me, '해골던지기'); const lv = x.card(m.card).lv; x.kill([m]); for (const u of x.B.filter(u => u.lv % 2 !== lv % 2)) x.dmg([u], lv + 1, ['dp', 'hp']); },
  M03218: x => { const m = x.magics(x.foe).find(u => x.card(u.card).lv <= 3); if (!m) return x.give(x.me, '파이어볼'); const lv = x.card(m.card).lv; x.kill([m]); x.hp(x.B.slice(0, 2), lv); },
  M03230: x => { const h = x.hand(x.me); const n = x.A.filter((u, i) => h[i] && x.len(u) === x.nlen(h[i])).length; if (n) x.add(x.A, all(n));
    if (x.graveN(x.me, named('홀리서클')) >= 2 && x.handEmpty(x.me)) { x.burn(x.me, named('홀리서클'), 2); x.addHand(x.me, x.cardAt(x.idOf('홀리서클', 'M'), 2)); } },
  M03295: x => { if (!x.pureSoul('불')) return x.give(x.me, '용암동굴입구'); const n = Math.min(2, Math.floor(x.foe.lp / 3)); for (let i = 0; i < n; i++) x.land(x.foe); },
  M03319: x => { const h = x.hand(x.foe).find(d => d.t === 'M'); if (!h) return; const i = x.foe.hand.findIndex(c => c && x.card(c).t === 'M'), id = x.idOf('귀족의관', 'I'); x.setHand(x.foe, i, x.cardAt(id, 4, true)); if (h.lv > 1) x.hp(x.B, h.lv - 1); },
  M03339: x => manaOdd(x, '암흑', '조커의조롱'),
  M03340: x => manaOdd(x, '불', '파이어볼'),
  M03341: x => manaOdd(x, '물', '프로즌아머'),
  M03342: x => manaOdd(x, '숲', '종족번식'),
  M03343: x => manaOdd(x, '금속', '신병교육'),
  M03344: x => manaOdd(x, '대지', '샌드베리어'),
  M03345: x => manaOdd(x, '빛', '헤븐더스트'),
  M03352: x => { const n = Math.min(2, x.A.filter(u => x.d(u).at === '빛' && (x.raw(u, 'ap') === 7 || x.st(u, 'hp') === 7)).length); if (!n) return; const k = x.B.slice(0, n); x.morph(k, '샤먼캣'); if (k.length) x.add(x.A, all(k.length, ['ap', 'hp'])); },
  M03359: x => { stepHp(x, 3); const ok = c => ['크레바스', '탈렌티움'].includes(x.card(c).n) && x.card(c).t !== 'E' && (c.lvOv ?? x.card(c).lv) > 1;
    const c = x.me.hand.find(c => c && ok(c)) || x.A.map(u => u.item).find(i => i && ok(i)); if (!c) return;
    const lv = x.attacking() ? 1 : Math.max(1, (c.lvOv ?? x.card(c).lv) - 2); Object.assign(c, (({ lvOv, lvPerm, costOv }) => ({ lvOv, lvPerm, costOv }))(x.cardAt(c.id, lv)), { lvPerm: true }); x.make('백경러쉬', 'next', 1); },
  M03389: x => { if (!x.onlyField(d => d.aff === '위나라')) return; const h = x.hand(x.foe).find(d => d.t === 'U'); if (!h) return; const n = Math.min(12, x.base(h).hp * 2); stepHp(x, n);
    const lv = x.srcLv() - 1; if (n <= 6 && lv >= 1) x.addHand(x.me, x.cardAt(x.idOf('헌제의밀서', 'M'), lv)); },
  M03409: x => { let k = 0; for (const n of ['컨트롤러', '키뇨엘', '다키엘', '카르디엘'].slice(0, x.B.length).reverse()) k += x.make(n, 'next', 1); x.me.life = Math.max(Math.min(1, x.me.life), x.me.life - Math.floor(k / 2)); },
  M03432: x => { if (x.A.some(u => x.d(u).aff === '위자드')) { const old = new Set(x.me.field); x.make('리빙소드', 'next', x.handEmpty(x.foe)); for (const u of x.me.field) if (u && !old.has(u)) { x.grant([u], '자폭공격'); u.affOv = '위자드'; u.atOv = '불'; } } },
  M03437: x => { if (x.A.some(u => x.d(u).n === '베타') && x.hand(x.me).find(d => d.t === 'M' && (d.n === '시그마캐논포' || d.n === '파이널퓨전'))?.n === '시그마캐논포' || mine(x, '빅뱅') || x.me.grave.some(c => x.card(c).n === '빅뱅')) return; if (x.swapHand(x.me, d => d.t === 'M' && (d.n === '시그마캐논포' || d.n === '파이널퓨전'), '베타', 1) > 0 && x.A[0]) x.morph([x.A[0]], '울티밋퓨전'); },
  M03448: x => { if (x.magics(x.me).length === 0 && x.empty(x.foe) === 0) return x.kill(x.B); if (x.src?.tmOv === '공격') return;
    const i = x.me.hand.findIndex(Boolean), id = x.idOf('벼랑끝버티기', 'M'); if (i >= 0) x.setHand(x.me, i, { ...x.cardAt(id, x.S.cards[id].lv), tmOv: '공격' }); },
  M03458: x => burnMagic(x, '해골던지기'),
  M03459: x => burnMagic(x, '더블파이어'),
  M03461: x => burnMagic(x, '슬림밸런스'),
  M03462: x => burnMagic(x, '뇌물의대가'),
  M03464: x => burnMagic(x, '참전'),
  // 3-84: 생성·교체 마법
  M00053: x => { const n = Math.min(x.empty(x.foe), x.B.length); const k = x.make('불의정령', 'last', n); if (k) x.dropLands(x.me, () => true, k); },
  M00063: x => { const n = x.A.length; x.vanish(x.A); if (n) x.make('스켈톤', 'next', n); },
  M00131: x => { if (!x.me.back.some(c => x.card(c).n === '넝쿨숲')) return; x.dropLands(x.me, c => x.card(c).n === '넝쿨숲', 1); const n = Math.ceil(x.foe.back.length / 3); if (n) x.make('빈', 'next', n); },
  M00140: x => { if (x.empty(x.foe) >= 3) x.make('산불', 'empty', 1, false, x.foe.i); },
  M00161: x => { const metal = c => x.card(c).at === '금속', n = x.me.back.filter(metal).length; if (!n) return; x.make('농민', 'next', n); x.dropLands(x.me, metal, n); for (let i = 0; i < n; i++) x.newLand(x.me, '메마른대지'); },
  M00162: x => { const L = x.A.filter(u => u.item); for (const u of L) x.breakItem(u); if (L.length) x.make('아이언골렘', 'next', L.length); },
  M00163: x => { const e = x.me.field.filter((u, i) => !u && i > (x.mslot ?? -1)).length; if (!e || x.me.grave.length < 3 * e) return; x.burn(x.me, () => true, 3 * e); x.make('스컬기마병', 'next', e); },
  M00164: x => { let e = x.empty(x.me); for (const h of x.me.hand.filter(Boolean)) { const d = x.card(h); if (e > 0 && d.t === 'U' && d.lv <= 2 && x.summonAt(h.id, 'next')) { x.me.hand[x.me.hand.indexOf(h)] = null; e--; } } },
  M00197: x => { const n = x.hand(x.me).filter(d => d.t === 'L').length; if (!n) return; x.make('머드크립터', 'next', n); x.discard(x.me, d => d.t === 'L'); },
  M00203: x => { const n = x.A.length, old = x.A; if (!n) return; const k = x.make('데몬', 'last', n); if (k) x.hp(old, k + 1); },
  M00207: x => { const m = x.magics(x.foe)[0]; if (m) x.make(x.card(m.card).n, 'next', 1); },
  M00220: x => { if (x.B.some(u => x.eq(u, '장비'))) x.make('스핑크스', 'last', 1); },
  M00235: x => { if (!x.me.back.some(c => x.card(c).n === '버섯숲')) return; x.dropLands(x.me, c => x.card(c).n === '버섯숲', 1); const n = Math.floor((x.me.soul.a.숲 || 0) / 2); if (n) x.make('머슈룸맨', 'next', n); },
  M00293: x => { const n = x.me.back.slice(5, 10).length; if (!n) return; const k = x.make('어스엘레멘탈', 'next', n); x.me.nextSoul.a.대지 = (x.me.nextSoul.a.대지 || 0) - k; x.me.nextSoul.t -= k; },
  M00303: x => { const n = x.A.filter(u => x.eq(u, '마법')).length; if (n) x.make('파이어볼', 'last', n); },
  M00325: x => { const m = x.magics(x.foe)[0]; if (!m) return; x.hp(x.B, m.lv); x.morphTo(m, x.idOf('파이어볼', 'M')); },
  M00330: x => { const n = x.me.soul.a.숲 || 0; if (!n || !x.mu(x.me)) return; x.morph([...x.A, ...x.B].filter(u => u.lv === n), '페어리'); },
  M00338: x => { const n = x.hand(x.me).filter(d => d.t === 'I').length; if (!n) return; x.make('낙석', 'next', n); for (let i = 0; i < n; i++) x.discard(x.me, d => d.t === 'I'); },
  M00348: x => { const L = x.A.filter(u => x.eq(u, '장비')), a = L.filter(u => u.lv === 1), b = L.filter(u => u.lv === 2); x.morph(a, '파이어애로우'); x.morph(b, '파이어볼'); },
  M00355: x => x.morph(x.A.filter(u => x.eq(u, '장비') && u.lv <= 2 && u.kills >= 1), '베테랑솔져'),
  M00364: x => { x.hp(x.B, 1); const n = x.empty(x.me); if (n) x.make('파이어볼', 'next', n); },
  M00385: x => { const unit = d => d.t === 'U', lp1 = c => x.card(c).lp === 1; if (x.graveN(x.foe, unit) < 5) return; x.burn(x.foe, unit, 5); if (x.me.back.filter(lp1).length < 1) return; x.dropLands(x.me, lp1, 1); const c = x.me.back.find(lp1); if (c) x.swapLand(x.me, x.card(c).n, '고대의정글'); },
  M00399: x => { const k = x.A.length; if (!k || x.me.grave.length < 3 * k) return; x.burn(x.me, () => true, 3 * k); const at = x.A.map(u => u.slot); x.morph(x.A, '네크로멘서'); x.status(at.map(i => x.me.field[i]), '상급강화', 2); },
  M00418: x => { const L = x.A.filter(u => x.eq(u, '마법')); if (!L.length) return; let k = 0; for (const h of x.me.hand) if (h && k < L.length && x.card(h).t === 'L') { h.id = x.idOf('천공의과수원', 'L'); h.made = true; k++; } x.vanish(L); },
  M00419: x => { x.hp(x.B.slice(0, 1), 3); const unit = d => d.t === 'U'; if (x.graveN(x.me, unit) >= 4) { x.burn(x.me, unit, 4); x.give(x.me, '끊임없는공격'); } },
  M00426: x => { x.add(x.B, { dp: -1, hp: -1 }); if (x.turn <= 8) x.give(x.me, '롱블리자드'); },
  M03104: x => { const n = Math.floor((Math.floor(x.me.deck.length / 10) % 10 + x.me.grave.length % 10) / 2); if (n) { x.add(x.B.slice(0, 1), { ap: -n, hp: -n }); x.add(x.A.slice(0, 2), { ap: n, hp: n }); } x.hero('그레이브파워'); ncsAgain(x, '다크라이트닝'); },
  M03107: x => { const n = x.hand(x.me).length, m = x.handEmpty(x.me), one = k => x.B.find(u => x.eq(u, k)); if (n) x.hp([...new Set([one('야수'), one('장비')])].filter(Boolean), n); if (m) x.hp([...new Set([one('마법'), one('만능')])].filter(Boolean), m); x.hero('퀵폴리모프'); ncsAgain(x, '원샷원킬'); },
  M03109: x => { x.make('샌드가고일', 'next', 1); if (x.me.lp >= 1) x.summonAt(Object.keys(x.S.cards).find(k => x.S.cards[k].n === '바위정령' && x.S.cards[k].rk === 'N'), 'next'); x.hero('빅샌드트랩'); ncsAgain(x, '압도적인힘'); },
  // 3-87: 글의 "20이상"은 "2이상" (M02580 원문 사용자 확인, 12-22)
  M02580: x => { const lv = x.srcLv(); x.dmg(x.B.slice(0, 1), lv); for (let i = 0; i < lv; i++) x.me.grave.push({ id: x.idOf('묘지', 'L'), k: x.S.uid++, made: true }); if (lv < 3 && x.empty(x.me) >= 2) x.addHand(x.me, x.cardAt(x.idOf('해골부대준비', 'M'), lv + 1)); },
  M02612: x => { const n = x.me.back.filter(c => x.card(c).n === '푸른초원').length + 1; x.add(x.A.filter(u => x.d(u).at === '숲'), { ap: n, hp: n }); if (x.me.soul.t - Object.values(x.me.soul.a).reduce((s, v) => s + v, 0) >= 2) x.swapLand(x.me, '푸른초원', '요정의도시', 1); },
  M02615: x => { const n = x.A.filter(u => x.d(u).race === '크리처').length + 1; x.add(x.B.slice(0, 1), { ap: -n, hp: -n }); if (x.A.filter(u => x.d(u).aff === '블라토브').length >= 2) x.addHand(x.me, x.cardAt(x.idOf('시계병사수리', 'M'), x.srcLv())); },
  M02621: x => { if (x.A.filter(u => x.d(u).aff === '트윙클').length < 2) return; const n = x.magics(x.foe).reduce((a, m) => a + m.lv, 0) + 1; x.add(x.A, { ap: n, hp: n }); },
  M01590: x => { const have = new Set(x.A.flatMap(u => x.d(u).eq || [])); if (have.size < 2) return; const i = x.me.hand.findIndex(h => h && x.card(h).t === 'U' && (x.card(h).eq || []).length && !x.card(h).eq.some(e => have.has(e))); if (i >= 0 && x.summonAt(x.me.hand[i].id, 'last')) x.me.hand[i] = null; },
};

// 3-85: 생성·교체 마법 분담 구현
for (const [k, v] of Object.entries({ ...CUSTOM_A, ...CUSTOM_B, ...CUSTOM_C, ...CUSTOM_D, ...CUSTOM_U, ...CUSTOM_G, ...CUSTOM_L, ...CUSTOM_N, ...CUSTOM_K, ...CUSTOM_M, ...CUSTOM_H, ...CUSTOM_I, ...CUSTOM_J, ...CUSTOM_R })) if (!CUSTOM[k]) CUSTOM[k] = v;
for (const [k, v] of Object.entries({ ...CUSTOM_Q })) CUSTOM[k] = { ...(CUSTOM[k] || {}), ...v };
for (const [k, v] of Object.entries(CUSTOM_P)) CUSTOM[k] = { ...(CUSTOM[k] || {}), ...v };
for (const [k, v] of Object.entries(CUSTOM_Y)) CUSTOM[k] = typeof v === 'function' ? v : { ...(CUSTOM[k] || {}), ...v };
for (const [k, v] of Object.entries(CUSTOM_Z)) CUSTOM[k] = typeof v === 'function' ? v : { ...(CUSTOM[k] || {}), ...v };
for (const [k, v] of Object.entries(CUSTOM_W)) CUSTOM[k] = typeof v === 'function' ? v : { ...(CUSTOM[k] || {}), ...v };
for (const [k, v] of Object.entries(CUSTOM_X)) CUSTOM[k] = typeof v === 'function' ? v : { ...(CUSTOM[k] || {}), ...v };
for (const [k, v] of Object.entries(CUSTOM_S1)) CUSTOM[k] = typeof v === 'function' ? v : { ...(CUSTOM[k] || {}), ...v };
for (const [k, v] of Object.entries(CUSTOM_S4)) CUSTOM[k] = typeof v === 'function' ? v : { ...(CUSTOM[k] || {}), ...v };
for (const [k, v] of Object.entries(CUSTOM_S2)) CUSTOM[k] = typeof v === 'function' ? v : { ...(CUSTOM[k] || {}), ...v };
for (const [k, v] of Object.entries(CUSTOM_FU2)) CUSTOM[k] = typeof v === 'function' ? v : { ...(CUSTOM[k] || {}), ...v };
for (const [k, v] of Object.entries(CUSTOM_FO)) CUSTOM[k] = typeof v === 'function' ? v : { ...(CUSTOM[k] || {}), ...v };
for (const [k, v] of Object.entries(CUSTOM_FU1)) CUSTOM[k] = typeof v === 'function' ? v : { ...(CUSTOM[k] || {}), ...v };
for (const [k, v] of Object.entries(CUSTOM_FM1)) CUSTOM[k] = typeof v === 'function' ? v : { ...(CUSTOM[k] || {}), ...v };
for (const [k, v] of Object.entries(CUSTOM_FM2)) CUSTOM[k] = typeof v === 'function' ? v : { ...(CUSTOM[k] || {}), ...v };
for (const [k, v] of Object.entries(CUSTOM_FM3)) CUSTOM[k] = typeof v === 'function' ? v : { ...(CUSTOM[k] || {}), ...v };
for (const [k, v] of Object.entries(CUSTOM_FM4)) CUSTOM[k] = typeof v === 'function' ? v : { ...(CUSTOM[k] || {}), ...v };
for (const [k, v] of Object.entries(CUSTOM_S3)) CUSTOM[k] = typeof v === 'function' ? v : { ...(CUSTOM[k] || {}), ...v };
for (const [k, v] of Object.entries(CUSTOM_FA3)) CUSTOM[k] = typeof v === 'function' ? v : { ...(CUSTOM[k] || {}), ...v };
for (const [k, v] of Object.entries(CUSTOM_FA1)) CUSTOM[k] = typeof v === 'function' ? v : { ...(CUSTOM[k] || {}), ...v };
for (const [k, v] of Object.entries(CUSTOM_FA4)) CUSTOM[k] = typeof v === 'function' ? v : { ...(CUSTOM[k] || {}), ...v };
for (const [k, v] of Object.entries(CUSTOM_FA2)) CUSTOM[k] = typeof v === 'function' ? v : { ...(CUSTOM[k] || {}), ...v };
for (const [k, v] of Object.entries(CUSTOM_FS3)) CUSTOM[k] = typeof v === 'function' ? v : { ...(CUSTOM[k] || {}), ...v };
for (const [k, v] of Object.entries(CUSTOM_T)) CUSTOM[k] = typeof v === 'function' ? v : { ...(CUSTOM[k] || {}), ...v };
for (const [k, v] of Object.entries(CUSTOM_FTa)) CUSTOM[k] = typeof v === 'function' ? v : { ...(CUSTOM[k] || {}), ...v };
for (const [k, v] of Object.entries(CUSTOM_V2)) CUSTOM[k] = typeof v === 'function' ? v : { ...(CUSTOM[k] || {}), ...v };
for (const [k, v] of Object.entries(CUSTOM_V1)) CUSTOM[k] = typeof v === 'function' ? v : { ...(CUSTOM[k] || {}), ...v };
// M00498 썩어가는시체: 글의 '늑대가면+스월'은 스웜 (12-23 사용자 확인). 절반은 버림 처리(추정)
CUSTOM.M00498 = x => {
  const g = x.foe.grave, U = g.filter(c => x.card(c).t === 'U'), n = Math.floor(U.length / 2);
  for (let i = g.length - 1, k = 0; i >= 0 && k < n; i--) if (x.card(g[i]).t === 'U') { g.splice(i, 1); k++; }
  const item = Object.keys(x.S.cards).find(k => x.S.cards[k].n === '늑대가면' && x.S.cards[k].t === 'I');
  for (let i = 0; i < Math.floor(n / 3); i++) { const F = () => x.S.players[x.me.i].field.filter(Boolean), before = new Set(F()); x.make('스웜', 'last', 1); const u = F().find(u => !before.has(u)); if (u && !u.item) x.equip(u, item); }
};
for (const [k, v] of Object.entries(CUSTOM_GR2)) CUSTOM[k] = typeof v === 'function' ? v : { ...(CUSTOM[k] || {}), ...v };
for (const [k, v] of Object.entries(CUSTOM_GR1)) CUSTOM[k] = typeof v === 'function' ? v : { ...(CUSTOM[k] || {}), ...v };
for (const [k, v] of Object.entries(CUSTOM_P2)) CUSTOM[k] = typeof v === 'function' ? v : { ...(CUSTOM[k] || {}), ...v };
for (const [k, v] of Object.entries(CUSTOM_R1)) CUSTOM[k] = typeof v === 'function' ? v : { ...(CUSTOM[k] || {}), ...v };
for (const k of ['M01262', 'M01475', 'M01995']) delete CUSTOM[k];   // 기술 복사 일부만 됨
delete CUSTOM.E00472;   // 핸드 유닛 특수능력 2개면 부여가 빠짐(일부 구현)
for (const [k, v] of Object.entries(CUSTOM_R2)) CUSTOM[k] = typeof v === 'function' ? v : { ...(CUSTOM[k] || {}), ...v };
CUSTOM.U06861 = { ...(CUSTOM.U06861 || {}), on_attack: CUSTOM.U06748.on_attack };   // 같은 글(12-23)
for (const [k, v] of Object.entries(CUSTOM_Q2)) CUSTOM[k] = typeof v === 'function' ? v : { ...(CUSTOM[k] || {}), ...v };
for (const [k, v] of Object.entries(CUSTOM_X3)) CUSTOM[k] = typeof v === 'function' ? v : { ...(CUSTOM[k] || {}), ...v };
for (const [k, f] of Object.entries(AFTER)) { const old = CUSTOM[k]; const key = typeof old === 'function' ? null : ['activated', 'magic', 'cast'].find(q => typeof old?.[q] === 'function'); if (typeof old !== 'function' && !key) throw new Error('AFTER ' + k); CUSTOM[k] = key ? { ...old, [key]: x => f(x, old[key]) } : x => f(x, old); }   // 먼저 있던 코드를 돌리고 덧붙임
for (const L of [CUSTOM_O1, CUSTOM_O2, CUSTOM_XS]) for (const [k, v] of Object.entries(L)) CUSTOM[k] = typeof v !== 'function' ? { ...(CUSTOM[k] || {}), ...v } : CUSTOM[k] && typeof CUSTOM[k] === 'object' ? { ...CUSTOM[k], activated: v, magic: undefined, cast: undefined } : v;   // 상태·기술 정의는 그대로 두고 발동 효과만 바꿈
for (const [k, f] of Object.entries(CUSTOM_OE)) CUSTOM[k] = { ...(typeof CUSTOM[k] === 'object' ? CUSTOM[k] : {}), on: f };   // 인첸트: 상태·만료 효과는 그대로 두고 발동 효과만 바꿈
for (const [k, v] of Object.entries(CUSTOM_IO)) CUSTOM[k] = { ...(typeof CUSTOM[k] === 'object' ? CUSTOM[k] : {}), ...v };
delete CUSTOM.E00511.states;
for (const [k, f] of Object.entries(AFTER_E)) { const old = CUSTOM[k]?.on; if (!old) throw new Error('AFTER ' + k); CUSTOM[k] = { ...CUSTOM[k], on: x => f(x, old) }; }
for (const [id, [k, f]] of Object.entries(SHADOW_ADD)) { const L = [...(CUSTOM[id]?.shadow || [])]; L[k] = f; CUSTOM[id] = { ...CUSTOM[id], shadow: L }; }
for (const [id, o] of Object.entries(SHADOW)) { const L = [...(CUSTOM[id]?.shadow || [])]; for (const [k, f] of Object.entries(o)) L[k] = f; CUSTOM[id] = { ...CUSTOM[id], shadow: L }; }
for (const [id, o] of Object.entries(STATES)) CUSTOM[id] = { ...CUSTOM[id], states: { ...CUSTOM[id]?.states, ...o } };
for (const [ids, from, keys] of SAME) for (const id of ids.split(' ')) CUSTOM[id] = { ...(CUSTOM[id] || {}), ...Object.fromEntries(keys.map(k => [k, CUSTOM[from][k]])) };
{ const f = CUSTOM.U08206.on_soul_cost; CUSTOM.U08206 = { ...CUSTOM.U08206, on_soul_cost: undefined, on_status_start: x => (x.stName === '켄드제압' ? void f(x) : false) }; }   // 켄드제압: 걸 때 바로 한 번 포함 3번
for (const [ids, f] of [[FORBID_ALL, forbidAll], [FORBID_ENH, forbidEnh]]) for (const id of ids.split(' ')) { const old = CUSTOM[id]?.on_status_start; CUSTOM[id] = { ...(CUSTOM[id] || {}), on_status_start: x => (x.stName === '포비든소울' ? f(x) : old ? old(x) : false) }; }
// 네추럴블레스: 양쪽 필드 유닛 수 이하 레벨의 적 핸드 마법을 아군 필드 빈칸 수만큼 소각장으로(전에는 이 마법의 레벨로 조건을 봐서 거의 발동 안 함)
CUSTOM.M00409 = x => { const lim = x.A.length + x.B.length, n = x.me.field.filter(s => !s).length;
  for (const h of x.foe.hand.filter(h => h && x.card(h).t === 'M' && (h.lvOv ?? x.card(h).lv) <= lim).slice(0, n)) { x.foe.hand[x.foe.hand.indexOf(h)] = null; x.foe.grave.push(h); } };
for (const [k, v] of Object.entries(UNIT)) CUSTOM[k] = { ...(CUSTOM[k] || {}), ...v, ...(v.statuses ? { statuses: { ...CUSTOM[k]?.statuses, ...v.statuses } } : {}) };
export const STATUS_ALL = ST_ALL;
for (const [k, [n, w]] of Object.entries(ST_END)) { const st = CUSTOM[k].statuses; CUSTOM[k] = { ...CUSTOM[k], statuses: { ...st, [n]: { ...st[n], end: w(st[n].end) } } }; }
for (const id of ONE_LAND) CUSTOM[id] = { ...CUSTOM[id], magicLand: true };
for (const [k, w] of Object.entries(WRAP)) CUSTOM[k] = { ...CUSTOM[k], on_summon: w(CUSTOM[k].on_summon) };
for (const [k, f] of Object.entries(SKIP)) { const old = CUSTOM[k]?.skipRow; CUSTOM[k] = { ...(CUSTOM[k] || {}), skipRow: r => f(r) || !!old?.(r) }; }
// 자신 파괴시 효과가 두 군데(on_destroy·selfDie)에 적혀 두 번 도는 유닛: 하나만 남김(12-26 원작 대조로 on_destroy 쪽이 맞음)
for (const id in CUSTOM) if (CUSTOM[id].on_destroy && CUSTOM[id].selfDie) { const { selfDie, ...rest } = CUSTOM[id]; CUSTOM[id] = rest; }
CUSTOM.U07108.on_destroy = CUSTOM.U06848.on_destroy;   // 같은 기술(포어캐스팅)

for (const [k, f] of Object.entries(EN)) { const old = CUSTOM[k]?.on || (() => {}); CUSTOM[k] = { ...CUSTOM[k], on: x => f(x, old) }; }   // 27-01-01 인첸트
for (const [k, f] of Object.entries(EN_END)) { const old = CUSTOM[k]?.end || (() => {}); CUSTOM[k] = { ...CUSTOM[k], end: x => f(x, old) }; }
for (const [k, f] of Object.entries(EN_M)) { const c = CUSTOM[k], o = typeof c === 'function' ? c : c?.activated || c?.on; if (!o && f.length > 1) throw new Error('EN_M ' + k); CUSTOM[k] = !c || typeof c === 'function' ? x => f(x, o) : { ...c, [c.activated ? 'activated' : 'on']: x => f(x, o) }; }
for (const k of ['U03340', 'U05632']) CUSTOM[k] = { ...CUSTOM[k], ...EN_U };
for (const k of ['U05431', 'U06341']) CUSTOM[k] = { ...CUSTOM[k], ...EN_CRY };
CUSTOM.U07329 = { ...CUSTOM.U07329, atkKill: CUSTOM.U07322.on_kill };   // 사기고취: x·= 코인은 안 바뀜
delete CUSTOM.E00758.end;   // 0턴 발동은 on 안에서 처리함(두 번 소환되던 것)
for (const [k, o] of Object.entries(EN_STATES)) CUSTOM[k] = { ...CUSTOM[k], states: { ...CUSTOM[k]?.states, ...o } };
// 활성화 행을 일반 처리기로 실행할 수 없는 섀도우. 비용 증가는 sh.inc에서 처리한다.
CUSTOM.U06287.shadow = [x => x.add(x.B, { ap: -1, dp: -1 })];
CUSTOM.U06341.shadow = [x => {
  const h = x.me.hand.find(h => h && x.card(h).t === 'U');
  if (!h) return;
  x.self.raceOv = h.raceOv ?? x.card(h).race;
  x.self.affOv = h.affOv ?? x.card(h).aff;
}];
CUSTOM.U06872.shadow = CUSTOM.U06870.shadow;
CUSTOM.U07983.shadow = [x => x.add([x.self], { ap: 2, hp: 2 })];
