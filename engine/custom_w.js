import { stN } from './stn.js';
import { mostOf } from './most.js';
import { putSk, skOf } from './custom_o2.js';
// W조: 남은 마법 + 핸드 카드·지형·그 턴 코인 저장 기능. customApi(x) 사용
const M = {};
const KS = ['ap', 'dp', 'hp'];
const sum = a => a.reduce((n, v) => n + v, 0);
const hc = P => P.hand.filter(Boolean);
const ht = (x, P, t) => hc(P).filter(c => x.card(c).t === t);
const hu = (x, P) => ht(x, P, 'U');
const lv = (x, c) => c.lvOv ?? x.card(c).lv ?? 0;
const hst = (c, name, turns = 1) => { c.hst = [...(c.hst || []).filter(s => s.name !== name), { name, turns }]; };
const gear = (x, c, name) => { const id = x.S.cards[name] ? name : x.idOf(name, 'I'); if (!id || c.gear) return false; c.gear = id; return true; };
const hmod = (c, s, v, set = false, perm = true) => { c.hm = [...(c.hm || []), { s, ...(set ? { set: v } : { d: v }), perm }]; };
const hset = (c, o) => { c.hset = { ...c.hset, ...o }; };
const hadd = (c, k, d) => { c.hadd = { ...c.hadd, [k]: (c.hadd?.[k] || 0) + d }; };
const castSlot = x => x.S.log.findLast(e => e.e === 'magic' && e.p === x.me.i)?.slot ?? -1;
const toss = (P, c) => { const i = P.hand.indexOf(c); if (i < 0) return false; P.hand[i] = null; P.grave.push(c); return true; };
const prodOf = (x, L) => L.prodOv || x.card(L).prod || { a: {}, t: 0 };
const neu = (x, L) => prodOf(x, L).t;                 // 지형의 생성 무소울
const setNeu = (x, L, n) => { const p = prodOf(x, L); L.prodOv = { a: { ...p.a }, t: Math.max(0, Math.min(9, n)) }; };
const equip = (x, u, name) => { const id = x.S.cards[name] ? name : x.idOf(name, 'I'); if (u && id && x.live(u) && !u.item) x.equip(u, id); };
const selfId = x => x.src?.id;
const nextSoul = (P, at, n) => { if (at) P.nextSoul.a[at] = (P.nextSoul.a[at] || 0) + n; P.nextSoul.t += n; };
const coinT = (x, L, f) => x.coinTurn(L, f);
const onCoin = (x, L, keys, f) => coinT(x, L, (o, k) => (o && keys.includes(k) ? f(o) : undefined));
const sign = op => o => ({ ...o, op });
const rev = o => ({ ...o, op: o.op === '+' ? '-' : o.op === '-' ? '+' : o.op });
const enchantOn = (x, F, slot, name, keep) => {
  const id = x.idOf(name, 'E'); if (!id || slot >= F.ench.length) return false;
  F.ench[slot].push({ card: { id, k: x.S.uid++, made: true }, owner: x.placer ?? x.me.i, keep, up: x.S.cards[id].up || 0, placedTurn: x.S.turn, ok: true, open: false });
  return true;
};
Object.assign(M, {
  M00095: x => coinT(x, x.B, o => (o ? { ...o, op: 'x' } : undefined)),
  M00145: x => { x.foe.nextAll = '물'; },
  M00159: x => { x.S.upDouble = x.S.turn; },
  M00174: x => coinT(x, x.A, o => (o ? { ...o, op: '+', n: Math.min(5, o.n + 2) } : undefined)),
  M00271: x => coinT(x, [...x.A, ...x.B], o => (o ? rev(o) : undefined)),
  M00315: x => { x.me.nextAll = '대지'; x.me.nextN = x.turn; },
  M00358: x => { x.S.turnAdd = (x.S.turnAdd || 0) + 4; },
  M00367: x => { const a = x.A[0]; if (!a) return; const t = x.B.filter(u => u.lv >= a.lv).sort((p, q) => q.lv - p.lv)[0]; if (t) x.kill([t]);
    const made = {}; for (const L of x.me.back) for (const [k, v] of Object.entries(prodOf(x, L).a)) made[k] = (made[k] || 0) + v;
    const n = Object.values(made).filter(v => v >= 3).length, card = a.card; card.hup = (a.upd || 0) + n; a.upd = card.hup;
    if (x.handEmpty(x.me)) x.toHand([a]); else if (t && !x.live(t)) { x.me.field[a.slot] = null; x.me.grave.push(card); if (a.item) x.me.grave.push(a.item); } },
  M00378: x => { const n = sum(x.A.map(x.up)); x.me.soul.a.물 = (x.me.soul.a.물 || 0) + n; x.me.soul.t += n; x.S.turnAdd = (x.S.turnAdd || 0) - 1; },
  M00387: x => { const n = x.me.back.length; x.S.turnAdd = (x.S.turnAdd || 0) + (n <= 5 ? n : -(Math.min(10, n) - 5)); },
  M00422: x => { x.add(x.A, { hp: -1 }); for (const u of x.A) u.upFree = true; },
  M00466: x => coinT(x, x.A, (o, k, u) => (u.coin.ap ? (k === 'ap' ? null : { ...u.coin.ap }) : undefined)),
  M00581: x => onCoin(x, x.B.filter(u => u.lv >= 6), KS, sign('=')),
  M00668: x => { for (const c of hu(x, x.foe)) c.hsym = { ...c.hsym, ap: '★' }; },
  M00681: x => { const n = hc(x.me).length, T = hu(x, x.foe);
    if (T.length) { for (const c of T.filter(c => lv(x, c) >= n)) { hset(c, { ap: 0, hp: 1 }); c.hsym = { ...c.hsym, ap: '★' }; } return; }
    const card = x.cardAt(selfId(x), x.srcLv() + 1), old = x.me.hand[0]; if (old) x.me.grave.push(old); x.setHand(x.me, 0, card); },
  M00693: x => { const c = hu(x, x.me)[0]; if (!c) return; hst(c, '데스', 1); const ap = parseInt(String(x.card(c).st).replace(/^[▲▼★*]/, ''), 10) || 0;
    for (let i = x.foe.grave.length - 1; i >= 0; i--) { const g = x.foe.grave[i], d = x.card(g); if (d.t === 'M' && lv(x, g) <= ap) { if (x.make(d.n, 'next', 1)) x.foe.grave.splice(i, 1); break; } } },
  M00774: x => { const L = x.me.back.at(-1); if (!L || x.me.back.length < 2) return; const n = neu(x, L), T = x.me.back[0]; if (n <= 0 || neu(x, T) <= 0) return;
    x.me.back.pop(); x.me.grave.push(L); setNeu(x, T, neu(x, T) + n); },
  M00785: x => coinT(x, x.B, o => (o ? { ...o, per: Math.min(9, o.n + o.per), op: '-' } : undefined)),
  M00797: x => { const a = ht(x, x.me, 'I').find(c => (x.card(c).eq || []).includes('장비')); if (!a) return; toss(x.me, a);
    const u = hu(x, x.me).find(c => (x.card(c).eq || []).includes('야수')); if (u) gear(x, u, '투석기'); },
  M00806: x => onCoin(x, x.B, KS, sign('-')),
  M00836: x => { x.set(x.A, { ap: 9 }); coinT(x, x.A, (o, k) => (k === 'hp' ? { op: 'x', per: 1, n: 1 } : undefined)); },
  M01045: { activated: x => { const n = x.handEmpty(x.me); if (!n) return; x.addHand(x.me, { id: selfId(x), k: x.S.uid++, made: true, costOv: { a: {}, t: n }, stone: n }); },
    on_discard: x => { const n = x.src?.stone; if (n) x.me.soul.t += n; } },
  M01080: x => onCoin(x, x.A, ['hp'], sign('+')),
  M01086: x => onCoin(x, x.A.slice(0, 2), ['ap'], sign('x')),
  M01096: x => { const t = x.B.slice().sort((p, q) => q.lv - p.lv)[0]; if (!t) return; const st = Object.fromEntries(KS.map(k => [k, x.raw(t, k)]));
    for (const c of hu(x, x.me).slice(0, 2)) { hset(c, st); c.hcoin = JSON.parse(JSON.stringify(t.coin)); } },
  M01104: x => onCoin(x, x.A.filter(u => x.d(u).at === '불'), ['ap'], o => ({ ...o, per: Math.min(9, o.per * 2) })),
  M01113: x => { const c = hu(x, x.me)[0]; if (c) hst(c, '코인증여', 3); },
  M01127: x => { const L = x.A.filter(u => x.d(u).race === '리자드'); x.add(L, { ap: 1, hp: 1 }); coinT(x, L, o => (o ? (o.op === '-' ? null : o.op === '+' ? { ...o, n: Math.min(5, o.n + 1) } : o) : undefined)); x.add(x.B, { ap: -1 }); },
  M01163: x => { const n = x.A.filter(u => x.eq(u, '마법')).length; for (const c of hu(x, x.foe).slice(0, n)) gear(x, c, '저주과'); },
  M01257: x => { const L = x.A.filter(u => x.d(u).aff === '위치'); onCoin(x, L, KS, o => (o.op === '-' ? { ...o, op: '+' } : o)); for (const u of L) u.mods.push({ s: 'rate', d: L.length / 10, until: 'turn' }); },
  M01301: x => coinT(x, x.A.filter(u => x.d(u).at === '빛'), (o, k) => (k === 'ap' ? { op: 'x', per: 1, n: 3 } : undefined)),
  M01304: x => { const m = x.magics(x.foe)[0];
    if (m) { const n = x.card(m.card).lv || 0; x.kill([m]); coinT(x, x.B.slice(0, n), (o, k) => (k === 'hp' ? { op: '-', per: 1, n: 1 } : undefined)); }
    else x.add(x.A.slice(0, x.B.length), { ap: -1 }); },
  M01326: x => { const H = hu(x, x.me).slice(0, 2); for (const c of H) hst(c, '데스', 2); stN(x, x.B, H.length, '데스', 2); },
  M01334: x => { const pg = d => d.race === '펭귄'; for (const c of hu(x, x.me).filter(c => pg(x.card(c)))) hst(c, '하급행운', 3); x.status(x.A.filter(u => pg(x.d(u))), '하급행운', 3); },
  M01342: x => { for (const c of ht(x, x.foe, 'L')) c.lpOv = 2; },
  M01360: x => { for (let i = 0; i < x.me.field.length; i++) { const a = x.me.field[i], b = x.foe.field[i]; if (a && b && a.lv === b.lv) x.vanish([b]); }
    x.foe.hand.forEach((c, i) => { const a = x.me.hand[i]; if (a && c && lv(x, a) === lv(x, c)) x.foe.hand[i] = null; }); },
  M01378: x => { const n = new Set(x.A.flatMap(u => x.d(u).eq || [])).size; for (const u of x.B.slice(0, 2)) x.dmg([u], n + 1, 'DP→HP'); if (n === 3) x.make(selfId(x), 'last', 1, true); },
  M01379: x => { const L = x.foe.back.find(l => sum(Object.values(prodOf(x, l).a)) > 0); if (!L) return; const p = prodOf(x, L), n = sum(Object.values(p.a)); L.prodOv = { a: {}, t: p.t }; nextSoul(x.me, null, n); },
  M01471: x => { for (const c of ht(x, x.me, 'L')) if ((c.lpOv ?? x.card(c).lp) === 1) c.lpOv = 0; for (const c of ht(x, x.foe, 'L')) c.lpOv = 1; },
  M01472: x => { const id = x.idOf('넝쿨숲', 'L'); const m = x.me.hand[0] && !x.me.hand[1] ? 1 : 2; for (const P of [x.me, x.foe]) for (const i of [0, 1]) if (i < m && P.hand[i]) x.setHand(P, i, { id, k: x.S.uid++, made: true });
    const U = [...hu(x, x.me).map(c => x.card(c)), ...x.A.map(x.d)];
    if (x.A.length && U.every(d => d.race === '플랜트') && x.handEmpty(x.me)) { const c = { id: x.idOf('빈', 'U'), k: x.S.uid++, made: true }; gear(x, c, '넝쿨단검'); x.addHand(x.me, c); } },
  M01478: x => { const items = Object.keys(x.S.cards).filter(k => x.S.cards[k].t === 'I'), rnd = () => items[Math.floor(x.S.rng.next() * items.length)];
    for (const u of x.A) if (!u.item) x.equip(u, rnd()); for (const c of hu(x, x.foe)) if (!c.gear) c.gear = rnd(); },
  M01484: x => { const made = {}; for (const L of x.me.back) for (const [k, v] of Object.entries(prodOf(x, L).a)) if (v > 0) made[k] = 1; if (Object.keys(made).length === 1) return;
    const n = x.magics(x.foe).length; x.kill([...x.magics(x.me), ...x.magics(x.foe)]); const T = x.B.slice().reverse().slice(0, n);
    if (x.B.length === x.handEmpty(x.foe)) x.kill(T); else x.toHand(T); },
  M01522: x => { const L = x.A.filter(u => !u.acted && !x.stun(u)).slice(0, 2); if (x.A.length < 2) return; for (const u of L) u.acted = true;
    let n = 0; for (const c of hu(x, x.foe)) if (gear(x, c, '저주과')) n++; nextSoul(x.me, '암흑', n * 2); },
  M01546: x => { const n = x.A.filter(u => x.d(u).race === '에카마엘').length; if (!n) return; onCoin(x, x.A, KS, sign('+')); x.add(x.A, { ap: n, dp: n, hp: n }); },
  M01588: x => { if (!x.me.back.length || !x.me.back.every(L => x.card(L).at === '대지')) return; for (const i of [4, 9]) { const L = x.me.back[i]; if (L && neu(x, L) > 0) setNeu(x, L, neu(x, L) + 1); } },
  M01594: x => { const k = sum(Object.values((x.src?.costOv || x.S.cards[selfId(x)].cost)?.a || {})); x.phys(x.B.slice(0, k), x.srcLv()); },
  M01683: x => { const c = ht(x, x.me, 'L').find(c => x.card(c).at === '숲'); if (!c || (c.lpOv ?? x.card(c).lp) === 0) return;
    setNeu(x, c, neu(x, c) + x.empty(x.me)); c.lpOv = (c.lpOv ?? x.card(c).lp ?? 1) + x.B.length + 1; },
  M01705: x => { const n = x.A.filter(u => x.d(u).race === '페어리' && u.kills).length; if (!n) return; x.me.lp += n; x.foe.nextSoul.t -= n; },
  M01787: x => { x.hasFire = 0; },
  M01793: x => { for (const [P, max] of [[x.me, 4], [x.foe, 5]]) { const c = ht(x, P, 'L').find(c => neu(x, c) >= 1); if (c) setNeu(x, c, Math.min(max, P.field.filter(u => u?.kind === 'U').length)); } },
  M01818: x => { const n = x.A.filter(u => x.d(u).aff === '위자드').length; for (let i = 0; i < n; i++) enchantOn(x, x.foe, i, '알파오션', 2); },
  M01822: x => { const L = [...x.A, ...x.B]; coinT(x, L, (o, k) => (k === 'ap' ? { op: 'x', per: 1, n: 1 } : undefined)); x.grant(L, '방어무시'); },
  M01859: x => { const E = x.A.filter(u => x.d(u).race === '엘프'); const t = x.foe.field[E.length - 1]; if (!E.length || t?.kind !== 'U') return; t.acted = true; x.add(E, { ap: t.lv }); },
  M01870: x => { const u = x.A[0]; if (!u) return; const n = x.up(u); x.kill([u]); if (x.live(u)) return; const L = x.me.back.find(l => neu(x, l) === 1); if (L) setNeu(x, L, n); },
  M01874: x => { for (const P of [x.me, x.foe]) for (const c of hu(x, P)) if (lv(x, c) >= 4) c.hup = Math.min(lv(x, c), x.nlen(x.card(c))) - (x.card(c).up || 0); },
  M01882: x => { const n = ht(x, x.me, 'I').length; for (let i = 0; i < n; i++) enchantOn(x, x.foe, i, '워블림프', 3); },
  M01894: x => { const L = ht(x, x.me, 'L'), n = L.length; x.add(x.B.slice(0, n), { ap: -2, hp: -2 }); x.add(x.A.slice(0, n), { ap: 2, hp: 2 });
    if (n >= 2) { const i = x.me.hand.indexOf(L[0]), c = { id: x.idOf('이', 'U'), k: x.S.uid++, made: true }; gear(x, c, '사막의별'); x.me.grave.push(L[0]); x.setHand(x.me, i, c); x.make(selfId(x), 'next', 1); } },
  M01911: x => { const free = c => { const k = c.costOv || x.card(c).cost || { a: {}, t: 0 }, col = sum(Object.values(k.a || {})); return [k, k.t - Math.max(col, 1)]; };
    const c = hc(x.me).find(c => ['M', 'E'].includes(x.card(c).t) && x.card(c).at === '대지' && free(c)[1] > 0); if (!c) return;   // 무소울이 있는 첫 카드, 지형이 없어도 레벨은 내려감(원작 0x657a59)
    const T = ht(x, x.me, 'L').find(l => x.card(l).at === '대지' && neu(x, l) >= 1), [k, n] = free(c); c.costOv = { a: { ...k.a }, t: k.t - n }; c.lvOv = k.t - n; c.lvPerm = true; if (T) setNeu(x, T, Math.min(9, neu(x, T) + n)); },
  M01948: x => { if (x.A[0]) x.grant([x.A[0]], '혼란공격'); onCoin(x, x.B.slice(0, 2), ['ap'], o => ({ ...o, op: 'x', per: 1, n: 1 })); },
  M01975: x => { const u = x.idOf('용기사지망생', 'U'); for (const c of ht(x, x.me, 'I').filter(c => x.card(c).at === '금속' && lv(x, c) <= 5)) x.me.hand[x.me.hand.indexOf(c)] = { id: u, k: x.S.uid++, made: true, gear: c.id }; },
  M01977: x => { for (const c of hu(x, x.foe)) gear(x, c, '오만sp'); for (const u of x.A) equip(x, u, '십만sp'); for (const [P, L] of [[x.me, x.A], [x.foe, x.B]]) P.lp += L.filter(u => u.item).length; },
  M02007: x => { const L = x.A.filter(u => x.d(u).aff === '파이레트'); coinT(x, L, o => (o ? { ...o, op: '+', n: Math.min(5, o.n + 1) } : undefined)); for (const u of L) u.mods.push({ s: 'rate', d: -L.length * 0.05, until: 'turn' }); },
  M02094: x => { const u = x.B[0]; if (!u) return; const at = x.d(u).at, up = x.up(u); x.kill([u]); if (x.live(u)) return; if (x.newLand(x.foe, '꽃밭')) x.foe.back.at(-1).prodOv = { a: { [at]: 1 }, t: up }; },
  M02120: x => { for (const u of x.A.filter(u => u.item && x.d(u).at === '금속')) { const c = u.item, d = x.card(c), a = u.lv, b = c.lvOv ?? d.lv;
    u.lv = b; u.card.lvOv = b; u.card.lvPerm = true; c.lvOv = a; c.lvPerm = true; const n = Math.abs(x.len(u) - x.nlen(d)); x.addT([u], { ap: n, hp: n }, 'permanent'); } },
  M02128: x => { const c = hu(x, x.me).find(c => !c.gear); if (c) gear(x, c, '저주과'); const n = x.grave(x.me, '던져진미끼') + 1; for (const u of x.B.filter(u => !u.item).slice(0, n)) equip(x, u, '저주과'); },
  M02173: x => { const keep = x.grave(x.me, '맹독분사') + x.hand(x.me).filter(d => d.n === '맹독분사').length + 1, n = x.A.filter(u => x.d(u).race === '버그').length;
    for (const u of x.B.slice(0, n)) x.status([u], x.has(u, '중급중독') || x.has(u, '상급중독') ? '상급중독' : '중급중독', keep);
    for (const c of hu(x, x.foe)) hst(c, c.hst?.some(s => /중독/.test(s.name)) ? '중급중독' : '하급중독', keep); },
  M02185: x => { const A = x.A.slice(0, 2); if (!A.length || !A.every(u => x.d(u).at === '불')) return;
    const n = A.map(u => Math.abs(x.st(u, 'ap') - x.st(u, 'hp'))), minus = A.some(u => Object.values(u.coin).some(o => o?.op === '-'));
    A.forEach((u, i) => { if (x.B[i]) x.hp([x.B[i]], minus ? n[i] : Math.ceil(n[i] / 2)); });
    onCoin(x, A, KS, sign('+')); if (!minus) A.forEach((u, i) => { const v = Math.ceil(n[i] / 2); x.add([u], { ap: v, hp: v }); }); },
  M02196: x => { const n = sum([x.me, x.foe].flatMap(P => P.ench.flat().map(e => e.keep))); if (n) x.hp(x.B.slice(0, 1), n); },
  M02216: x => { const lim = x.handEmpty(x.foe) + x.empty(x.foe), n = hc(x.foe).length + x.foe.field.filter(Boolean).length, T = x.B.filter(u => u.lv < lim); if (!T.length || !n) return;
    x.phys(T, n); const L = x.foe.back.at(-1); if (L) setNeu(x, L, neu(x, L) + 1); },
  M02250: x => { const n = x.grave(x.me, '하나의제안') + x.hand(x.me).filter(d => d.n === '하나의제안').length + 1, L = x.A.filter(u => x.d(u).aff === '샌드').slice(0, n);
    coinT(x, L, (o, k, u) => (o ? { ...o, per: Math.min(9, o.per + x.colored(u)) } : undefined)); x.status(L, '하급행운', 3); },
  M02277: x => { const a = x.A[0]; if (!a) return; const L = x.B.filter(u => u.lv <= a.lv); onCoin(x, L, ['ap'], sign('-')); x.status(L, '망각', 2); },
  M02347: x => { const id = x.idOf('슬리그의술', 'I'), cost = { a: {}, t: x.S.cards[id].cost.t }, add = (P, n) => { for (let i = 0; i < n; i++) P.deck.unshift({ id, k: x.S.uid++, made: true, costOv: cost }); };
    add(x.me, x.me.field.filter(Boolean).length + x.selfOut()); add(x.foe, x.empty(x.me)); x.foe.lp += 1; },
});
delete M.M01787;
const fr = (x, L) => L.filter(Boolean);
const addSoulU = (x, u, at, n) => { const c = x.S.cards[u.card.id], k = u.soulOv || u.card.costOv || c.cost || { a: {}, t: 0 }; u.soulOv = { a: { ...k.a, [at]: (k.a?.[at] || 0) + n }, t: k.t + n }; };
const ep = (c, fromUp = 0) => { if (!c.episodeBack) c.episodeBack = { lv: c.lvOv, perm: c.lvPerm, cost: c.costOv, add: c.costAdd }; c.episodeUp = (c.episodeUp || 0) + fromUp; };
const skillOf = (x, c) => c.gsk?.name || x.card(c).sk || '일반공격';
Object.assign(M, {
  M02349: x => { const a = x.A.find(u => x.d(u).at === '대지'); if (!a) return; a.acted = true; const up = x.up(a), n = x.len(a) + up;
    if (x.A.some(u => x.d(u).n === '늙은지니')) x.pool(x.B, n, 'DP→HP'); else x.pool(x.B, n, 'AP→DP→HP');
    a.upd = (a.upd || 0) - up; if (up) addSoulU(x, a, '대지', up); },
  M02381: x => { for (const u of [...x.A, ...x.B]) { const n = u.lv % 2 ? 1 : 2; coinT(x, [u], () => ({ op: 'x', per: 1, n })); } },
  M02434: x => { const d = x.turn % 10; if (d % 2 === 0) { x.S.turnAdd = (x.S.turnAdd || 0) + x.empty(x.me); return; } const k = x.burn(x.me, () => true, d); if (k) x.hp(x.B.slice(-1), k); },
  M02466: x => { const g = x.A.find(u => x.d(u).n === '헤븐가이드' && x.d(u).rk); if (!g) return; const pool = ['흑마법서', '버닝북', '거래의증거', '숲의언약서', '왕실마법서', '마법의책', '선더바이블'];
    let k = 0; for (const u of x.B.filter(u => !u.item).slice(0, x.neutral(g))) { equip(x, u, pool[Math.floor(x.S.rng.next() * pool.length)]); if (u.item) k++; }
    const L = x.me.back.find(l => neu(x, l) >= 1); if (L && k) setNeu(x, L, neu(x, L) + k); },
  M02471: x => { const n = x.grave(x.me, '만남의길') + x.hand(x.me).filter(d => d.n === '만남의길').length + 1;
    if (x.A.some(u => x.d(u).n === '네추럴마스터')) { x.dmg(x.B, 2, 'DP→HP'); const L = x.me.back.at(-1); if (L) setNeu(x, L, neu(x, L) + 1); } else x.dmg(x.B.slice(0, n), 2, 'DP→HP'); },
  M02486: x => { const L = x.me.back.find(l => x.card(l).n === '크루네의숲'); if (!L) return; setNeu(x, L, neu(x, L) + 1); x.pool(x.B, neu(x, L), 'DP→HP'); },
  M02491: x => { const u = x.A.find(u => x.d(u).at === '대지' && !u.acted && !x.stun(u)); if (!u) return; u.acted = true; const L = x.me.back.at(-1); if (L) setNeu(x, L, neu(x, L) + 1); x.me.lp += 1; },
  M02517: x => { coinT(x, x.B, o => (o ? { op: '+', per: 1, n: 5 } : undefined)); for (const u of x.B) u.mods.push({ s: 'rate', d: -0.2, until: 'turn' }); },
  M02581: x => { const c = hu(x, x.me)[0]; if (c) gear(x, c, '저주과'); const n = x.A.filter(u => u.item && x.card(u.item).n === '저주과').length; if (n) x.hp(x.B, n); },
  M02583: x => { const a = x.A[0]; if (!a) return; const k = a.kills || 0;
    if (k >= 4) { x.add(x.B.slice(0, 2), { ap: -(k + 1), hp: -(k + 1) }); a.kills = k - 1; return; }
    if (k <= 3) { for (const u of x.A) u.kills = (u.kills || 0) + 1; if (x.srcLv() > 1) x.addHand(x.me, x.cardAt(selfId(x), x.srcLv() - 1)); } },
  M02589: x => { if (!x.A.length) return; const n = x.A.filter(u => x.d(u).at === '숲').length + 1; x.dmg(x.B.slice(0, n), Math.abs(x.srcLv() - 6), 'DP→HP');
    if ((x.me.soul.a.숲 || 0) >= 1 && x.srcLv() > 1) { const old = new Set(x.me.field); x.make(selfId(x), 'empty', 1, true); for (const o of x.me.field) if (o && !old.has(o)) { const c = x.cardAt(selfId(x), x.srcLv() - 1); o.card = c; o.lv = c.lvOv ?? o.lv; } } },
  M02603: x => { const U = [...hu(x, x.me).map(c => x.card(c)), ...x.A.map(x.d)]; if (!U.length || !U.every(d => d.aff === '네크로멘서')) return;
    const k = x.burn(x.me, () => true, 10), t = x.B.at(-1); if (!k || !t) return; const l = t.lv; x.hp([t], k); if (!x.live(t)) { const id = x.idOf('네크로멘서', 'U'); for (let i = 0; i < l; i++) x.me.grave.push({ id, k: x.S.uid++, made: true }); } },
  M02630: { activated: x => { const c = hu(x, x.me).find(c => x.card(c).at === '암흑'); if (!c) return; const n = x.nlen(x.card(c)); x.add(x.A, { hp: n }); const s = skillOf(x, c); if (s !== '일반공격') { const g0 = x.A.map(u => u.gsk); x.grant(x.A, s); x.A.forEach((u, i) => { if (u.gsk === g0[i]) putSk(u, { gsk: c.gsk || null, sc: c.id, xsk: [], sealed: false }); }); } else x.grantOwn(x.A, '일반공격', true, 1); },
    on_discard: x => { const id = x.idOf('묘지', 'L'); for (const P of [x.me, x.foe]) for (let i = 0; i < 5; i++) P.grave.push({ id, k: x.S.uid++, made: true }); } },
  M02631: { activated: x => { const n = x.B.length + Math.floor(x.A.filter(u => /화염|광분/.test(x.skill(u))).length / 2); x.dmg(x.B, n, 'DP→HP'); },
    on_discard: x => x.add(x.A.filter(u => x.d(u).at === '불'), { dp: 1 }) },
  M02632: { activated: x => { for (const u of x.B) { const spec = {}; for (const k of KS) { const s = u.sym?.[k]; if (!s || s === '▼') spec[k] = -1; } x.add([u], spec); x.symbol([u], 'ap=▼;dp=▼;hp=▼'); } },
    on_discard: x => { const c = hc(x.me).find(c => x.card(c).t === 'M' && x.card(c).at === '물'); if (c && lv(x, c) > 1) x.me.hand[x.me.hand.indexOf(c)] = x.cardAt(c.id, lv(x, c) - 1); } },
  M02634: { activated: x => { for (const u of x.B) { const s = x.colored(u), e = x.neutral(u) ? 0 : 1; x.add([u], { ap: -s - e, hp: -s - e, dp: -Math.max(0, s - 1) - e }); } },
    on_discard: x => { for (const c of ht(x, x.me, 'I').filter(c => x.card(c).at === '금속')) if (lv(x, c) > 1) x.me.hand[x.me.hand.indexOf(c)] = x.cardAt(c.id, Math.max(1, lv(x, c) - 2)); } },
  M02635: { activated: x => { const L = x.B.filter(u => !['일반공격', '일반방어'].includes(x.skill(u))); x.grant(L, '일반공격'); x.set(L, { ap: 2 }); },
    on_discard: x => x.add(x.B, { ap: -1, dp: -1 }) },
  M02670: x => { x.status(x.A.slice(0, 1), '만취', 1); x.status(x.B.slice(0, 2), '만취', 2); if (x.me.soul.t >= 1 && x.newLand(x.me, '푸른초원')) { x.me.soul.t = 0; x.me.soul.a = {}; } },
  M02709: x => { const c = hu(x, x.me).find(c => x.card(c).at === '대지'); if (!c) return; const up = x.handUp(c); if (!up) return; x.hp(x.B.slice(0, 1), up);
    const h = Math.floor(up / 2); if (!h) return; ep(c, h); const k = c.costOv || x.card(c).cost; c.costOv = { a: { ...k.a, 대지: (k.a?.대지 || 0) + h }, t: k.t + h }; },
  M02773: x => { for (const P of [x.me, x.foe]) for (const c of hu(x, P)) if (x.nlen(x.card(c)) === 6) gear(x, c, '악마의아뮬렛'); x.addT(x.A.filter(u => u.item && x.card(u.item).n === '악마의아뮬렛'), { ap: 1, hp: 1 }, 'permanent'); },
  M02774: x => { const has = s => (s || '').split('/').includes('스피릿링크'); let n = x.A.filter(u => has(x.skill(u))).length;
    for (let i = x.foe.grave.length - 1; i >= 0 && n > 0; i--) { const c = x.foe.grave[i]; if (x.card(c).t === 'U' && has(x.card(c).sk) && x.summonAt(c.id, 'next')) { x.foe.grave.splice(i, 1); n--; } } },
  M02841: x => { const h = hu(x, x.foe)[0], f = x.B[0]; const n = (h ? x.nlen(x.card(h)) : 0) + (f ? x.len(f) : 0); if (f && n) x.pool([f], n, 'AP→DP→HP');
    if (x.A.length >= 2 && x.A.every(u => x.d(u).aff === '군웅') && x.srcLv() < 3 && x.me.soul.t >= x.handEmpty(x.foe)) { const old = new Set(x.me.field); x.make(selfId(x), 'last', 1, true);
      for (const o of x.me.field) if (o && !old.has(o)) { const c = x.cardAt(selfId(x), 3); o.card = c; o.lv = c.lvOv ?? 3; } } },
  M02849: x => { const a = hu(x, x.me)[0], b = hu(x, x.foe)[0]; if (a) gear(x, a, '저주과'); if (!b) return; gear(x, b, '저주과'); x.grant(x.B.filter(u => u.lv <= lv(x, b)), '자폭공격'); },
  M02897: x => { const T = ['리빙코인', '리빙골드코인'].map(n => x.A.find(u => x.d(u).n === n)).filter(Boolean); if (!T.length) return; for (const c of T) { c.coin = {}; c.coinEff = null; } coinT(x, x.B, o => (o ? { op: 'x', per: 1, n: 1 } : undefined)); },
  M02925: x => { const jk = x.A.filter(u => x.d(u).aff === '조커'), two = jk.length >= 2, v = two ? 3 : 4, T = x.B.slice(0, x.A.length); x.set(T, { ap: v, dp: v, hp: v }); coinT(x, T, () => ({ op: '-', per: 1, n: 3 })); if (two && T.length) x.status(jk, '망각', 1); },
  M02930: x => { const n = x.me.back.filter(l => x.card(l).n === '물의근원지').length; for (const u of x.A.filter(u => x.d(u).race === '마린' && !u.item).slice(0, n)) equip(x, u, '상어지느러미'); },
  M02933: x => { const L = x.A.filter(u => ['브로커', '콜렉터'].includes(x.d(u).aff)); if (!L.length) return; coinT(x, L, o => (o ? { ...o, op: '+', n: Math.min(5, o.n + L.length) } : undefined));
    for (const u of [...x.A, ...x.B]) x.hp([u], 5 - x.coins(u)); },
  M02938: x => { const a = x.A.find(u => x.d(u).aff === '노블'); if (!a) return; const up = x.up(a); x.hp(x.B.slice(0, 2), up + 1); if (up) { a.upd = (a.upd || 0) - 1; addSoulU(x, a, x.d(a).at, 1); } },
  M02945: x => { x.S.turnAdd = (x.S.turnAdd || 0) + (x.me.hand[0] ? -2 : 3);   // 기술은 핸드와 상관없이 부여(원작)
     x.grant(x.A.filter(u => u.lv <= 3), '타임어택'); },
  M02970: x => { coinT(x, x.B, (o, k) => (k === 'hp' ? { op: '-', per: 1, n: 4 } : undefined)); const av = d => d.race === '아바타';
    x.addT(x.A.filter(u => av(x.d(u))), { ap: 1 }, 'permanent'); for (const c of hu(x, x.me).filter(c => av(x.card(c)))) hmod(c, 'ap', 1); },
});
const AF = (x, a) => [...hu(x, x.me).map(c => x.card(c)), ...x.A.map(x.d)].every(d => d.aff === a);
Object.assign(M, {
  M02974: x => { const c = hu(x, x.me).find(c => x.card(c).race === '아바타'); if (!c) return; const s = skillOf(x, c); x.grant(x.A, s); if (s === '일반공격') x.vanish(x.B.slice(0, 1)); },
  M02978: x => { let n = 0; for (const c of hu(x, x.me)) if (c.hcoin?.hp !== null && !/^\s*0\s*$/.test(String(x.card(c).coin || '0/0/0').split('/')[2] || '0')) { c.hcoin = { ...c.hcoin, hp: null }; n++; }
    const F = x.A.filter(u => u.coin.hp); coinT(x, F, (o, k) => (k === 'hp' ? null : undefined)); n += F.length;
    if (n) x.add(x.B.slice(0, 3), { ap: u => -Math.min(n, x.st(u, 'ap')) }); },
  M02993: x => { const t = x.B.slice().sort((p, q) => q.lv - p.lv)[0]; if (t) x.status([t], '하급석화', 3); if (!x.A.some(u => x.d(u).race === '아티팩트')) return;
    const c = hu(x, x.me).find(c => x.card(c).race === '아티팩트'); if (c) gear(x, c, '오닉스'); else x.give(x.me, '오닉스'); },
  M03013: x => { for (const u of x.B) for (const k of ['ap', 'dp']) if (u.sym?.[k] === '▲') u.base[k] -= 2;
    for (const c of hu(x, x.foe)) { const st = String(x.card(c).st).split('/'); ['ap', 'dp'].forEach((k, i) => { if ((c.hsym?.[k] ?? st[i]?.trim()[0]) === '▲') { hadd(c, k, -2); } }); }
    const l = x.srcLv(); x.add(x.A, { ap: l, hp: l }); if (l < 2 && !x.me.back.some(L => sum(Object.values(prodOf(x, L).a)) > 0)) x.addHand(x.me, x.cardAt(selfId(x), l + 1)); },
  M03025: x => { const L = x.foe.back.find(l => neu(x, l) >= 1 && (x.card(l).lp || 0) >= 2); if (L) setNeu(x, L, 0); else x.give(x.me, '기암절벽'); },
  M03064: x => { let n = 0; for (const u of x.B) if (x.S.ab?.[u.card.id]?.sh?.length) { u.shGone = x.S.ab[u.card.id].sh.map((_, k) => k); n++; }
    for (const c of hu(x, x.foe)) if (x.S.ab?.[c.id]?.sh?.length) { c.noShadow = true; n++; } x.status(x.A, '중급강화', 1 + n); },
  M03085: x => { if (![...hu(x, x.me).map(c => x.card(c)), ...x.A.map(x.d)].every(d => d.aff === '크룩스교국')) return;
    const i = x.me.hand.findIndex(c => !c), t = x.foe.field[i]; if (i >= 0 && t?.kind === 'U') { t.acted = true; enchantOn(x, x.foe, i, '성역의결계', 2); }
    if (hc(x.me).length <= 3) { const c = hu(x, x.me).find(c => x.card(c).aff === '크룩스교국'); if (c) x.me.hand[x.me.hand.indexOf(c)] = { id: x.idOf('성역의문', 'M'), k: x.S.uid++, made: true }; } },
  M03151: x => { const f = x.foe.field.find(Boolean); if (!f) return; const names = ['메이', '메사', '메이의수호병', '메사의수호병', '불꽃의자매', '해변의메이', '해변의메사', '여름의메이', '여름의메사', '파티의자매', '전야의자매', '불량학생메사'];
    const rel = hu(x, x.me).some(c => names.includes(x.card(c).n)) || x.A.some(u => names.includes(x.d(u).n));
    const name = f.lv % 2 ? '메이의수호병' : '메사의수호병', l = x.card({ id: x.idOf(name, 'U') }).lv;
    if (rel) x.morph(x.B.filter(u => u.lv < l).sort((p, q) => q.lv - p.lv).slice(0, 2), '파이어애로우'); x.make(name, 'next', 1); },
  M03188: x => { const t = Math.floor(x.turn / 10) % 10 + x.turn % 10, dual = o => Object.values(x.card(o).cost?.a || {}).filter(v => v > 0).length >= 2;
    const both = x.A.some(u => dual(u.card) || (u.item && dual(u.item))); x.hp(x.B.slice(0, 1), both ? t : Math.ceil(t / 2)); if (both) x.S.turnAdd = (x.S.turnAdd || 0) + 2; },
  M03206: x => { const L = x.me.back.find(l => x.card(l).at === '금속'); if (L) { const nm = x.nlen(x.card(L)), n = nm * Math.max(0, 6 - nm); if (n) x.dmg([...new Set([x.B[0], x.B.at(-1)])].filter(Boolean), n, 'DP→HP'); }
    const T = x.me.back.find(l => x.card(l).at === '금속' && (x.card(l).lp || 0) >= 1); if (T) { T.id = x.idOf('가려진하늘', 'L'); delete T.prodOv; } x.foe.hero.shift(); },
  M03209: x => { if (x.me.back.some(L => Object.values(prodOf(x, L).a).some(v => v > 0)) && !x.me.back.some(L => (x.card(L).lp || 0) >= 2 && Object.values(prodOf(x, L).a).filter(v => v > 0).length >= 2)) return;
    const pool = ['데스네이션', '악마의분노', '차원의이동', '네추럴블레스', '몰이사냥', '노예구매', '신의심판', '고대의소환술'], name = pool[Math.floor(x.S.rng.next() * pool.length)];
    if (!x.make(name, 'next', 1)) return; const f = x.foe.back[0]; if (f && x.card(f).at === x.card({ id: x.idOf(name, 'M') }).at) for (const c of hc(x.me).filter(c => x.card(c).t !== 'U')) toss(x.me, c); },
  M03215: x => { const g = d => d.race === '골렘', H = hu(x, x.me).filter(c => g(x.card(c))), F = x.A.filter(u => g(x.d(u))); if (!H.length && !F.length) return;
    for (const c of H) hmod(c, 'dp', -1); x.add(F, { dp: -1 }); let n = H.length + F.length;
    for (const u of x.B) { if (n <= 0) break; const K = ['ap', 'dp', 'hp'], v0 = K.map(k => x.st(u, k)); u.sym = { ...u.sym, ap: '', dp: '', hp: '' }; K.forEach((k, j) => { const d = x.st(u, k) - v0[j]; if (d) x.add([u], { [k]: -d }); }); x.grant([u], '일반공격'); n--; }
    for (const c of hu(x, x.foe)) { if (n <= 0) break; c.hsym = { ap: '', dp: '', hp: '' }; c.gsk = { name: '일반공격', rows: [], atk: true, left: Infinity, src: null }; n--; } },
  M03242: x => { const u = x.A.find(u => x.d(u).aff === '다크로어'); if (!u) return; if (!u.item) return equip(x, u, '탈렌티움'); if (x.card(u.item).n !== '탈렌티움') return;
    equip(x, x.A.find(u => !u.item), '탈렌티움'); const c = hu(x, x.me).find(c => !c.gear); if (c) gear(x, c, '탈렌티움'); },
  M03249: x => { const H = hu(x, x.me); if (!x.A.length || !(H.every(c => x.card(c).aff === '위자드') && x.A.every(u => x.d(u).aff === '위자드'))) return;
    const upH = c => Math.max(0, (x.card(c).up || 0) + (c.hup || 0)), n = Math.floor((sum(H.map(upH)) + sum(x.A.map(x.up))) * 1.5);
    for (const u of x.B.slice(-2)) x.pool([u], n, 'AP→DP→HP'); for (const c of H) if (upH(c) >= 3) c.hup = (c.hup || 0) - 1; },
});
// ※ 서머닝: 남은 무소울 1 이상 + 소환 소울이 모두 유소울이면 덱 맨 위에 NCS 재생성, 히어로 카운터 +1, 남은 무소울 0
export function summoning(x, hero) {
  const c = x.src?.costOv || x.S.cards[selfId(x)].cost;
  if (x.me.soul.t < 1 || x.ncsCast() || c.t !== sum(Object.values(c.a || {}))) return;
  x.me.deck.unshift({ id: selfId(x), k: x.S.uid++, made: true, costOv: { a: {}, t: c.t } }); x.hero(hero); x.me.soul.t = 0;   // 원작은 무소울만 0
}
const attrMade = x => { const m = {}; for (const L of x.me.back) for (const [k, v] of Object.entries(prodOf(x, L).a)) if (v > 0) m[k] = (m[k] || 0) + v; return m; };
const noSym = (u, syms) => { u.sym = Object.fromEntries(Object.entries(u.sym || {}).map(([k, v]) => [k, syms.includes(v) ? '' : v])); };
const noSymHand = (x, c, syms) => { const st = String(x.card(c).st || '').split('/'); KS.forEach((k, i) => { const s = c.hsym?.[k] ?? st[i]?.trim()[0]; if (syms.includes(s === '*' ? '★' : s)) c.hsym = { ...c.hsym, [k]: '' }; }); };
const remade = (x, name, lvNew, where, stun) => { const old = new Set(x.me.field); x.make(name, where, 1, stun); for (const o of x.me.field) if (o && !old.has(o)) { const c = x.cardAt(x.S.cards[name] ? name : x.idOf(name), lvNew); o.card = c; o.lv = c.lvOv ?? o.lv; } };
Object.assign(M, {
  M03289: x => { const n = x.me.back.length; if (n && x.me.back.every(L => x.card(L).at === '숲')) { const T = x.B.filter(u => x.st(u, 'hp') > n).slice(0, 2); if (T.length) return x.morph(T, '그린맨'); }
    const c = ht(x, x.me, 'L')[0]; if (c) setNeu(x, c, neu(x, c) + 1); },
  M03313: x => { for (const c of hu(x, x.me).filter(c => x.card(c).race === '독').slice(0, 2)) c.hsym = { ...c.hsym, ap: '▲' };
    if (!x.burn(x.me, d => d.n === '울프트래핑', 99)) return; const c = ht(x, x.foe, 'M')[0]; if (c && x.make(x.card(c).n, 'next', 1)) x.foe.hand[x.foe.hand.indexOf(c)] = null; },
  M03316: x => { if (!x.A.some(u => x.d(u).race === '유니콘')) return; const H = hu(x, x.me), all = H.every(c => x.card(c).race === '유니콘') && x.A.every(u => x.d(u).race === '유니콘');
    for (const u of x.A.slice(0, 1)) noSym(u, ['▼', '★']);
    x.addT(x.A, { ap: all ? 4 : 3, hp: all ? 4 : 3 }, 'n_turns:1'); for (const u of x.A) u.mods.push({ s: 'rate', d: 0.2, until: 'turn' }); if (all) for (const c of H) { hmod(c, 'ap', 1); hmod(c, 'hp', 1); } },
  M03322: x => { const L = x.foe.back[0]; if (!L || !x.handEmpty(x.foe)) return; x.foe.back.shift(); x.addHand(x.foe, L); const n = x.nlen(x.card(L));
    x.hp(x.B.slice(0, 1), Math.max(0, 6 - n)); x.pool(x.B.slice(1, 2), n, 'DP→HP'); },
  M03335: x => { if (!x.A.some(u => x.d(u).race === '플랜트')) return; const L = x.me.back.find(l => x.card(l).at === '숲' && neu(x, l) > 0); if (L) { const n = neu(x, L); setNeu(x, L, 0); x.addT(x.A, { ap: n, hp: n }, 'permanent'); }
    const U = [...hu(x, x.me).map(c => x.card(c)), ...x.A.map(x.d)]; if (U.every(d => d.race === '플랜트')) x.morph(x.A.filter(u => !u.acted && !x.stun(u)).slice(0, 1), '뿌리침투'); },
  M03348: x => { for (const P of [x.me, x.foe]) P.soul.t += x.handEmpty(P); const f = x.foe.field.find(Boolean); if (x.me.soul.t === x.foe.soul.t && f) x.vanish([f]);
    if (x.A.length && x.A.every(u => x.d(u).race === '스피릿')) { const c = hu(x, x.me).find(c => x.card(c).race === '스피릿'); if (c && (x.card(c).up || 0) + (c.hup || 0) > 0) c.hup = (c.hup || 0) - 1; const u = x.A[0]; if (x.up(u)) u.upd = (u.upd || 0) - 1; } },
  M03372: x => { const n = x.grave(x.me, '헬크로스'); if (n) { const d = Math.min(5, n + 2), T = x.B.slice(0, n); x.phys(T, d); x.add(T, { dp: -1 }); }
    if ((x.me.soul.a.불 || 0) <= 2) x.setHand(x.me, 0, { id: selfId(x), k: x.S.uid++, made: true }); else { const a = x.A.find(u => !u.acted && !x.stun(u)); if (a) x.morph([a], '헬크로스'); } },
  M03380: x => { for (const u of x.B.slice(0, 2)) x.set([u], { ap: x.part(u, 'ap', 2, Math.floor), dp: x.part(u, 'dp', 2, Math.floor) });
    const m = x.me.field.find((o, i) => o && i > castSlot(x)); if (m?.kind === 'M' && x.card(m.card).at === '대지') x.pool(x.B, m.lv * 3, 'AP→DP→HP'); },
  M03382: x => { const n = [x.me, x.foe].map(P => P.back.length); if (n.includes(7)) x.kill(x.magics(x.foe).slice(0, 1)); if (x.A.length + x.B.length === 7) x.vanish(x.B.slice(-1));
    if (hc(x.me).length + hc(x.foe).length === 7) for (const c of hc(x.foe).slice(0, 2)) if (x.card(c).t !== 'L') Object.assign(c, x.cardAt(c.id, 7), { k: c.k }); },
  M03415: x => { for (let i = x.foe.grave.length - 1; i >= 0; i--) { const d = x.card(x.foe.grave[i]); if (d.t !== 'M') continue; if (d.dp >= 50 && d.dp <= 150 && x.make(d.n, 'next', 1)) return; break; }
    const u = x.A.find(u => x.up(u) >= 1); if (u) u.upd = (u.upd || 0) - 1; },
  M03438: x => { const re = x.grave(x.me, selfId(x) && x.S.cards[selfId(x)].n); if (re >= 3) x.give(x.me, '리빙하트');
    const id = x.idOf('리빙소드', 'U'); for (const c of ht(x, x.me, 'I')) { const n = x.nlen(x.card(c)), heart = x.card(c).n === '리빙하트', h = x.cardAt(id, lv(x, c));
      const u = { id, k: x.S.uid++, made: true, lvOv: h.lvOv ?? lv(x, c), lvPerm: true, costOv: h.costOv }; hmod(u, 'ap', n + (heart ? 2 : 0), true); hmod(u, 'hp', n + (heart ? 2 : 0), true); if (heart) hmod(u, 'dp', 1); x.me.hand[x.me.hand.indexOf(c)] = u; } },
  M03440: x => { if (!x.A.length || ![...hu(x, x.me).map(c => x.card(c)), ...x.A.map(x.d)].every(d => ['브로커', '콜렉터'].includes(d.aff))) return;
    const t = x.B.slice().sort((p, q) => x.st(q, 'hp') - x.st(p, 'hp'))[0]; if (!t) return; const n = x.up(t); x.kill([t]); for (const u of x.A.filter(u => !u.item).slice(0, n)) equip(x, u, '일만sp'); },
  M03454: x => { const n = hc(x.foe).length, no = ['공체력화', '공방어화', '물구나무'];
    const c = hu(x, x.me).find(c => x.card(c).race === '야수' && lv(x, c) <= n && x.card(c).dp < 50 && !no.some(s => (x.card(c).sk || '').includes(s))); if (!c) return; c.hsym = { ...c.hsym, ap: '▲' };
    const i = x.me.hand.indexOf(c), old = new Set(x.me.field), o = x.summonAt(c.id, 'next'); if (!o) return; x.me.hand[i] = null; o.card = c; o.sym = { ...o.sym, ap: '▲' }; const v = Math.ceil(x.st(o, 'ap') / 2); x.add(x.B.slice(0, 1), { ap: -v, hp: -v }); },
  M03470: x => { const A = attrMade(x); if (!x.A.length || Object.keys(A).join() !== '금속') return; const u = x.A.at(-1); if (u.item) x.addT([u], { ap: 2, hp: 2 }, 'permanent'); else equip(x, u, '용병의망토');
    const n = Math.min(3, x.up(u) + 1); x.add(x.B, { ap: -n, hp: -n }); },
  M03539: x => { if (!x.A.some(u => x.d(u).race === '호드' || x.d(u).aff === '드루이드')) return; const n = x.B.length, f = hc(x.foe).find(c => x.card(c).t !== 'L' && lv(x, c) === n); if (f) toss(x.foe, f);
    const lim = x.A.length + 1, c = hc(x.me).find(c => ['U', 'M'].includes(x.card(c).t) && x.card(c).n !== '보호의숲' && x.card(c).dp <= 50 && lv(x, c) <= lim); if (c) x.putAt(x.me, (x.mslot ?? -1) + 1, c.id); },
  M03543: x => { const up = (P, c) => { if (c && x.card(c).t !== 'L') P.hand[P.hand.indexOf(c)] = x.cardAt(c.id, lv(x, c) + 1); };
    up(x.me, hc(x.me).find(c => x.card(c).at === '암흑')); for (const c of hc(x.foe).slice(0, 3)) up(x.foe, c); nextSoul(x.me, null, x.handEmpty(x.foe)); summoning(x, '다크서머닝'); },
  M03544: x => { const F = x.A.filter(u => x.d(u).at === '불'); if (!F.length) return; x.add(F.slice(0, 2), { ap: 1 }); x.pool(x.B.slice(0, 2), 6, 'DP→HP'); summoning(x, '파이어서머닝'); },
  M03545: x => { const u = x.A.filter(u => x.d(u).at === '물').sort((p, q) => x.st(p, 'ap') - x.st(q, 'ap'))[0];
    if (u) { if (!u.item) { equip(x, u, '소드피쉬혼'); x.addT([u], { ap: 1, hp: 1 }, 'permanent'); } x.add(x.B.filter(b => b.lv <= u.lv), { ap: -1, dp: -1, hp: -1 }); } summoning(x, '워터서머닝'); },
  M03546: x => { if (!x.A.length) return; x.add(x.A.filter(u => x.d(u).at === '숲').slice(0, 1), { ap: 1, hp: 1 }); const t = x.B.slice().sort((p, q) => x.st(q, 'hp') - x.st(p, 'hp'))[0];
    if (t) x.set([t], { ap: x.part(t, 'ap', 3, Math.floor), hp: Math.floor(x.st(t, 'hp') / 3) }); summoning(x, '포레스서머닝'); },
  M03547: x => { const n = Math.min(4, x.foe.field.filter(Boolean).length); x.add(x.A.filter(u => x.d(u).at === '금속').slice(0, 3), { ap: n, hp: n }); summoning(x, '메탈서머닝'); },
  M03548: x => { const E = x.A.filter(u => x.d(u).at === '대지'); if (E.length) { x.status([...new Set([E[0], E.at(-1)])], '중급스트렝스', 3); nextSoul(x.foe, null, -Math.ceil(x.up(E.at(-1)) / 2)); } summoning(x, '어스서머닝'); },
  M03549: x => { const A = attrMade(x), top = Math.max(0, ...Object.values(A)); if (top && A.빛 === top && x.B.length) { const T = x.B, n = T.length; T.forEach((u, i) => { const k = Math.floor(7 / n) + (i < 7 % n ? 1 : 0); if (k) x.dmg([u], k, 'DP→HP'); }); } summoning(x, '세인트서머닝'); },
});
const DISPEL = new Set('E00010 E00032 E00033 E00042 E00047 E00050 E00052 E00054 E00076 E00088 E00093 E00109 E00119 E00130 E00149 E00168 E00170 E00171 E00219 E00226 E00249 E00255 E00259 E00265 E00321 E00328 E00331 E00342 E00370 E00387 E00427 E00471 E00693 E00729 E00791 E00798 M00190 M00222 M00325 M00339 M00350 M00365 M00381 M00410 M00477 M00500 M00518 M00563 M00566 M00593 M00628 M00657 M00690 M00702 M00770 M00794 M01162 M01225 M01251 M01304 M01319 M01422 M01428 M01614 M01623 M01631 M01634 M01671 M01682 M01713 M01726 M01750 M01811 M01852 M01982 M02002 M02009 M02014 M02017 M02041 M02066 M02100 M02149 M02155 M02200 M02262 M02274 M02328 M02346 M02367 M02371 M02791 M02910 M02929 M02957 M02959 M03043 M03047 M03073 M03076 M03139 M03142 M03217 M03218 M03219 M03220 M03221 M03222 M03223 M03234 M03236 M03256 M03258 M03286 M03348 M03382 M03385 M03386 M03407 M03421 M03422 M03423 M03424 M03425 M03426 M03427 M03453 M03504 M03516 M03524 M03550 M03561 M03579 M03585 M03598 M03658 M03772 M03773 M03836 M03710'.split(' '));
const has = (x, P, n) => x.grave(P, n) + x.hand(P).filter(d => d.n === n).length;
const items = (x, P, n) => has(x, P, n) + hc(P).filter(c => c.gear && x.S.cards[c.gear].n === n).length + P.field.filter(u => u?.item && x.card(u.item).n === n).length + P.field.filter(u => u?.kind === 'U' && x.d(u).n === n).length;
const born = (x, name, where = 'next', stun = false) => { const old = new Set(x.me.field); x.make(name, where, 1, stun); return x.me.field.find(o => o && !old.has(o)); };
const allHF = (x, P) => [...hu(x, P).map(c => x.card(c)), ...P.field.filter(u => u?.kind === 'U').map(x.d)];
const most = (x, f) => { const L = allHF(x, x.me); return mostOf(L, f); };
const toHandNcs = (x, c) => { c.costOv = { a: {}, t: (c.costOv || x.card(c).cost || { t: lv(x, c) }).t }; return c; };
const magicsHF = (x, P) => [...ht(x, P, 'M').map(c => lv(x, c)), ...x.magics(P).map(m => m.lv)];
const tracker = x => { const o = born(x, '매직트랙커', 'last', true); if (o) { const n = magicsHF(x, x.foe).length; o.lv = n; o.card = x.cardAt(o.card.id, n); } };
const colored = (x, c) => sum(Object.values((c.costOv || x.card(c).cost)?.a || {}));
const toUp = (x, u, n) => { const k = u.soulOv || u.card.costOv || x.card(u.card).cost || { a: {}, t: 0 }, a = { ...k.a }; let m = 0; for (const at in a) { const d = Math.min(a[at], n - m); a[at] -= d; m += d; } if (m) { u.soulOv = { a, t: k.t - m }; u.upd = (u.upd || 0) + m; } return m; };
Object.assign(M, {
  M03566: x => { for (const i of [0, 1]) if (x.me.hand[i]) { const c = { id: x.idOf('하운트로드', 'U'), k: x.S.uid++, made: true }; gear(x, c, '오닉스'); x.me.grave.push(x.me.hand[i]); x.setHand(x.me, i, c); }
    if (!has(x, x.me, '친구만들기')) return; const c = hu(x, x.foe).sort((p, q) => lv(x, p) - lv(x, q))[0]; if (!c) return; const old = new Set(x.me.field), o = x.summonAt(c.id, 'last'); if (!o) return; x.foe.hand[x.foe.hand.indexOf(c)] = null; o.card = c; o.raceOv = '아티팩트'; o.acted = true; },
  M03577: x => { if (!x.A.length || !most(x, d => d.race === '페어리')) return; const c = hc(x.foe)[0]; if (!c) return; const n = x.nlen(x.card(c)), id = x.idOf('요정의날개', 'I');
    x.foe.hand[x.foe.hand.indexOf(c)] = { id, k: x.S.uid++, made: true, costOv: { a: {}, t: x.S.cards[id].cost.t } }; x.add(x.B.slice(0, 2), { ap: -n, hp: -n }); if (n <= 3) enchantOn(x, x.me, 1, '사랑의씨앗', +x.S.cards[x.idOf('사랑의씨앗', 'E')].keep || 1); },
  M03595: x => { const n = Math.ceil(items(x, x.me, '심마의관') * 1.5); for (const u of x.B.filter(u => u.lv <= n)) if (x.handEmpty(x.foe)) { const c = u.card; x.toHand([u]); hst(c, '데스', 1); } },
  M03596: x => { const m = x.me.field.find((o, i) => o?.kind === 'M' && i > castSlot(x)); if (m) equip(x, x.A.find(u => u.lv === m.lv && !u.item), '볼케닉코어');
    const h = x.hand(x.me).filter(d => d.n === '볼케닉코어').length, n = items(x, x.me, '볼케닉코어') - x.grave(x.me, '볼케닉코어'), T = x.B.slice(0, h >= 1 || x.grave(x.me, '볼케닉코어') >= 2 ? 3 : 2); if (n > 0) x.dmg(T, n, 'DP→HP'); },
  M03598: x => { const c = hu(x, x.me).find(c => !c.gear); if (c) gear(x, c, '신록의악기'); const n = items(x, x.me, '신록의악기') * 2, f = x.foe.field.find(c => c && c.lv <= n); if (f) x.vanish([f]); },   // 원작: 조건에 맞는 첫 카드
  M03599: x => { const n = items(x, x.me, '플레이트아머') + 1; let k = 0; for (let i = 0; i < n; i++) if (born(x, '퀵실버')) k++; if (k <= 2) { const c = hu(x, x.me).find(c => !c.gear); if (c) gear(x, c, '플레이트아머'); } },
  M03609: x => { const F = x.A.filter(u => x.d(u).race === '머메이드'); if (!F.length) return; const b = x.B[0]; if (b) { const n = Math.min(6, Math.abs(sum(F.map(u => u.lv)) - b.lv)); if (n) x.dmg(x.B.slice(0, 2), n, 'DP→HP'); } for (const c of hu(x, x.foe).slice(0, 2)) hst(c, '참', 2); },
  M03610: x => { const u = x.A.find(u => x.d(u).race === '마린'); if (!u) return; equip(x, u, '거대문어발'); if (x.handEmpty(x.me)) { const c = u.card, it = u.item; if (it) { c.gear = it.id; u.item = null; } x.toHand([u]); }
    const o = born(x, '시옥토퍼스', 'last'); if (o) x.status([o], '스피시즈', Infinity); },
  M03614: x => { const u = x.A.find(u => x.d(u).aff === '브로커' && !u.item); if (!u) return; equip(x, u, '일만sp'); const n = hc(x.foe).length + 1; x.hp(x.B.filter(b => b.lv <= u.lv), n); },
  M03629: x => { if (Object.keys(attrMade(x)).length > 1) return; const c = hc(x.foe).find(c => ['U', 'M'].includes(x.card(c).t)); if (!c) return; const G = x.foe.field, i = G.findLastIndex(Boolean) + 1; if (i >= G.length) return;
    const d = x.card(c); if (d.t === 'U') { const o = x.S.players[x.foe.i] && born(x, c.id, 'last', true); if (!o) return; x.me.field[o.slot] = null; o.owner = x.foe.i; o.slot = i; o.card = c; G[i] = o; } else G[i] = { kind: 'M', card: c, owner: x.foe.i, slot: i, lv: lv(x, c), acted: true, placedTurn: x.S.turn };
    x.foe.hand[x.foe.hand.indexOf(c)] = null; const n = x.nlen(d), T = x.B.slice(0, 2); x.hp(T, n); x.add(T, { ap: -Math.max(0, 6 - n) }); },
  M03633: x => { let n = 0; for (let i = 0; i < 2; i++) if (x.addHand(x.me, { id: x.idOf('늑대이빨', 'I'), k: x.S.uid++, made: true })) n++; const d = Math.ceil(n * 1.5); if (d) x.dmg(x.B.slice(0, 2), d, 'DP→HP'); x.hero('포레스트파워'); },
  M03635: x => { const t = x.B[0], n = hc(x.foe).length; if (t && n) x.set([t], { ap: x.part(t, 'ap', n, Math.floor), hp: Math.floor(x.st(t, 'hp') / n) }); if (!t || x.live(t)) { const c = hc(x.foe).sort((p, q) => x.card(q).dp - x.card(p).dp)[0]; if (c && x.handEmpty(x.me)) { x.foe.hand[x.foe.hand.indexOf(c)] = null; x.addHand(x.me, toHandNcs(x, c)); } } },
  M03654: x => { const lyc = d => d.race === '라이칸스롭'; for (const c of hu(x, x.me).filter(c => lyc(x.card(c)))) { const s = c.hsym?.ap ?? String(x.card(c).st).trim()[0]; if (['★', '▼', '*'].includes(s)) c.hsym = { ...c.hsym, ap: '▲' }; }
    const F = x.A.filter(u => lyc(x.d(u))); for (const u of F) if (['★', '▼'].includes(u.sym?.ap)) u.sym = { ...u.sym, ap: '▲' }; const n = Math.min(5, x.back(x.me, '만월의밤')); if (n) x.add(F.slice(0, 2), { ap: n, hp: n }); },
  M03656: x => { const n = Math.ceil(allHF(x, x.me).filter(d => d.race === '슬라임').length / 2), L = ['얼음창', '고드름창', '투명검']; hu(x, x.me).filter(c => !c.gear).slice(0, Math.min(n, 3)).forEach((c, i) => gear(x, c, L[i])); },
  M03658: x => { const m = x.magics(x.foe).find(m => DISPEL.has(m.card.id)), t = x.B[0]; if (x.A.some(u => x.d(u).aff === '농트') && m && t) x.kill([m, t]); else x.foe.grave.push({ id: selfId(x), k: x.S.uid++, made: true }); },
  M03731: x => { if (!most(x, d => d.aff === '놈트')) return; const id = x.idOf('성직자암살', 'M'); for (const P of [x.me, x.foe]) { const c = hc(P)[0]; if (c) P.hand[P.hand.indexOf(c)] = { id, k: x.S.uid++, made: true, costOv: { a: {}, t: x.S.cards[id].cost.t } }; }
    const n = [...x.me.grave, ...x.foe.grave].filter(c => DISPEL.has(c.id)).length; if (n) x.add(x.A.filter(u => x.d(u).aff === '놈트'), { ap: n }); },
  M03763: x => { const n = allHF(x, x.me).filter(d => d.race === '유니콘').length; for (const u of x.B.filter(u => u.lv < n).slice(0, 2)) { if (x.handEmpty(x.foe)) { const c = u.card; x.toHand([u]); hst(c, '감전', 2); } else x.kill([u]); } },
  M03764: x => { let n = sum(x.A.filter(u => x.d(u).at === '암흑').map(u => Math.floor(x.colored(u) / 2))), k = 0; for (const u of x.B) { if (n <= 0) break; const m = toUp(x, u, n); n -= m; if (m && k < 2) { u.acted = true; k++; } } },
  M03765: x => { const F = x.A.filter(u => x.d(u).at === '불'); if (!F.length) return; const l = F.at(-1); toUp(x, l, Math.min(2, x.up(l))); const n = Math.min(12, 2 * sum(F.map(u => sum(Object.values((u.soulOv || u.card.costOv || x.card(u.card).cost)?.a || {}))))); if (n) x.pool(x.B, n, 'DP→HP'); },
  M03766: x => { const n = Math.ceil(sum(x.A.filter(u => x.d(u).at === '물').map(x.colored)) * 1.5), a = x.A[0]; if (!a || !n) return; x.add([a], { ap: n, hp: n }); const t = x.B.slice().sort((p, q) => x.colored(q) - x.colored(p))[0]; if (t) x.add([t], { ap: -n, hp: -n }); },
  M03769: x => { const n = Math.floor(sum(x.A.filter(u => x.d(u).at === '대지').map(x.colored)) / 2); const c = hc(x.foe).filter(c => x.card(c).t !== 'L' && colored(x, c) <= n).sort((p, q) => colored(x, q) - colored(x, p))[0]; if (c) toss(x.foe, c);
    const t = x.B.slice().sort((p, q) => x.colored(q) - x.colored(p))[0]; if (t) x.toHand([t]); },
  M03770: x => { const n = sum(x.A.filter(u => x.d(u).at === '빛').map(x.colored)); for (const c of hu(x, x.foe).filter(c => lv(x, c) <= n)) { hmod(c, 'ap', -lv(x, c), false, false); hmod(c, 'dp', -lv(x, c), false, false); }
    const T = x.B.filter(u => u.lv <= n); x.add(T, { ap: u => -u.lv, dp: u => -u.lv }); for (const u of x.B) if (x.colored(u)) x.add([u], { hp: -x.colored(u) }); },
  M03771: x => { let k = 0; const c = hc(x.me)[0]; if (c && x.card(c).t !== 'L' && lv(x, c) > 2) { x.me.hand[x.me.hand.indexOf(c)] = x.cardAt(c.id, lv(x, c) - 1); k++; } const f = hu(x, x.foe)[0]; if (f) { x.foe.hand[x.foe.hand.indexOf(f)] = x.cardAt(f.id, lv(x, f) + 1); k++; }
    if (k) x.add(x.A, { ap: k, hp: k }); if (x.A.some(u => x.d(u).n === '이계의복수자')) x.make('이계의복수자', 'last', 1, true); const i = x.me.grave.findIndex(g => x.card(g).n === '이계의복수자'); if (i >= 0) { const [gv] = x.me.grave.splice(i, 1); x.addHand(x.me, { id: gv.id, k: x.S.uid++, made: true }); } },
  M03796: x => { const band = '빛바람용병단'; const u = x.A.find(u => x.d(u).aff === band); if (u) equip(x, u, '홀리스피어'); else { const c = hu(x, x.me).find(c => x.card(c).aff === band); if (c) gear(x, c, '홀리스피어'); }
    const t = x.B[0]; if (t) equip(x, t, '홀리스피어'); else { const c = hu(x, x.foe)[0]; if (c) gear(x, c, '홀리스피어'); }
    const n = [...x.A, ...x.B].filter(o => o.item).length, v = x.B.filter(b => b.lv <= n).sort((p, q) => q.lv - p.lv)[0]; if (v) { const l = v.lv; x.kill([v]); if (!x.live(v)) nextSoul(x.me, null, l); } },
  M03806: x => { const n = Math.floor(new Set([...hc(x.me).map(c => x.nlen(x.card(c))), ...x.me.field.filter(Boolean).map(u => x.nlen(x.card(u.card))), ...(x.selfOut() ? [x.nlen(x.card(x.src))] : [])]).size / 2), L = x.me.back.at(-1); if (!L || !n || neu(x, L) >= 9) return;
    const before = neu(x, L); setNeu(x, L, before + n); const up = neu(x, L) - before, T = x.B.slice(0, up); x.status(T, '만취', 2); const o = born(x, '주류창고지기', 'last'); if (o && T.length) x.addT([o], { ap: T.length, hp: T.length }, 'permanent');
    const c = hc(x.me).filter(c => x.card(c).t !== 'L').sort((p, q) => lv(x, q) - lv(x, p))[0]; if (c) x.me.hand[x.me.hand.indexOf(c)] = { id: x.idOf('오크통', 'I'), k: x.S.uid++, made: true }; },
  M03814: x => { if (!most(x, d => d.aff === '프리스트')) return; let n = 0; for (const u of [...x.A, ...x.B]) if (u.st?.length) { u.st = []; n++; }
    const h = hu(x, x.foe).filter(c => lv(x, c) < n).sort((p, q) => lv(x, q) - lv(x, p))[0]; if (h && x.handEmpty(x.me)) { x.foe.hand[x.foe.hand.indexOf(h)] = null; toHandNcs(x, h); h.affOv = '프리스트'; hst(h, '중급강화', 2); x.addHand(x.me, h); }
    const f = x.B.filter(u => u.lv < n).sort((p, q) => q.lv - p.lv)[0], G = x.me.field, i = G.findIndex(o => !o); if (f) f.card.affOv = f.affOv = '프리스트'; if (f && i >= 0) { x.foe.field[f.slot] = null; f.owner = x.me.i; f.slot = i; G[i] = f; f.ncs = true; f.upNcs = true; f.soulOv = { a: {}, t: f.lv }; x.status([f], '중급강화', 2); } },
  M03825: x => { const n = Math.min(4, x.foe.field.filter(u => u?.kind === 'U').length + hu(x, x.foe).length), T = x.A.filter(u => x.d(u).at === '숲').slice(0, 3); if (n && T.length) { x.add(T, { ap: n, hp: n }); x.symbol(T, 'ap=▲;dp=▲');
      const c = hu(x, x.me).filter(c => x.card(c).at === '숲').sort((p, q) => lv(x, p) - lv(x, q))[0]; if (c) { hmod(c, 'dp', T.length); if ((x.card(c).up || 0) + (c.hup || 0) > 0) c.hup = (c.hup || 0) - 1; } }
    if (!x.me.hand[0]) x.setHand(x.me, 0, { id: x.idOf('씨앗', 'I'), k: x.S.uid++, made: true }); },
  M03827: x => { const a = x.A.filter(u => x.d(u).at === '대지').sort((p, q) => p.lv - q.lv)[0], b = x.B.slice().sort((p, q) => q.lv - p.lv)[0];
    if (a && b) { const A = Object.fromEntries(KS.map(k => [k, x.raw(a, k)])), B = Object.fromEntries(KS.map(k => [k, x.raw(b, k)])), sa = x.skill(a), sb = x.skill(b), n = a.lv + b.lv; x.set([a], B); x.set([b], A); { const ka = skOf(a), kb = skOf(b); putSk(a, kb); putSk(b, ka); } const o = x.B.find(u => u !== b); if (o) x.pool([o], n, 'AP→DP→HP'); }
    if (!x.me.hand[0]) x.setHand(x.me, 0, { id: x.idOf('씨앗', 'I'), k: x.S.uid++, made: true }); },
  M03828: x => { for (const u of x.A.filter(u => x.d(u).at === '빛' && !x.up(u))) { const n = x.colored(u); if (n) x.addT([u], { ap: n, hp: n }, 'permanent'); }
    for (const u of x.A.filter(u => x.d(u).at === '빛')) if (x.up(u)) u.upd = (u.upd || 0) - 1; for (const c of hu(x, x.me).filter(c => x.card(c).at === '빛')) if ((x.card(c).up || 0) + (c.hup || 0) > 0) c.hup = (c.hup || 0) - 1;
    if (!x.me.hand[0]) x.setHand(x.me, 0, { id: x.idOf('사소한실수', 'M'), k: x.S.uid++, made: true }); },
  M03833: x => { const a = ht(x, x.me, 'L').find(c => x.card(c).at === '금속'), b = ht(x, x.me, 'I')[0]; let n = 0; for (const c of [a, b]) if (c && toss(x.me, c)) n++; if (!n) return; const T = x.A.filter(u => x.d(u).at === '금속').slice(0, 2); x.addT(T, { ap: n * 2, hp: n * 2 }, 'permanent'); x.grant(T, '리크리에이트', 'permanent'); },
  M03838: { activated: x => { const n = hc(x.me).length + 1, v = (x.me.soul.a.숲 || 0) >= 1 ? 3 : 2; x.add(x.B.slice(0, n), { ap: -v, dp: -v, hp: -v }); }, on_discard: x => x.add(x.A.filter(u => x.d(u).at === '숲'), { ap: 1, hp: 1 }) },
  M03850: x => { const a = x.A.slice().sort((p, q) => q.lv - p.lv)[0]; if (!a) return; const F = x.B.filter(u => u.lv < a.lv && !u.item), H = hu(x, x.foe).filter(c => lv(x, c) < a.lv && !c.gear);
    const f = F.sort((p, q) => q.lv - p.lv)[0], h = H.sort((p, q) => lv(x, q) - lv(x, p))[0], x1 = { op: 'x', per: 1, n: 1 }, coin = { ap: x1, dp: x1, hp: x1 };
    if (f && (!h || f.lv >= lv(x, h))) { x.resetTurn(f); f.coin = { ...coin }; f.coinEff = null; equip(x, f, '에봉파항아리'); f.lv = 1; if (x.d(f).at === '없음') f.upd = (f.upd || 0) - x.up(f); } else if (h) { Object.assign(h, x.cardAt(h.id, 1), { k: h.k }); h.hcoin = coin; gear(x, h, '에봉파항아리'); } },
  M03855: x => { const n = new Set([...hc(x.foe).filter(c => ['U', 'M'].includes(x.card(c).t)).map(c => lv(x, c)), ...x.foe.field.filter(Boolean).map(u => u.lv)]).size; tracker(x); for (const u of x.B.slice(0, n)) u.upd = (u.upd || 0) + 1; },
  M03856: x => { const L = magicsHF(x, x.foe); tracker(x); if (L.length) x.addT(x.A, { ap: Math.max(...L), hp: Math.min(...L) }, 'permanent'); },
  M03857: x => { const n = sum(magicsHF(x, x.foe)); tracker(x); const t = x.B.filter(u => u.lv <= n).sort((p, q) => q.lv - p.lv)[0], a = x.A.slice().sort((p, q) => p.lv - q.lv)[0]; x.kill([t, a].filter(Boolean)); },
  M03858: x => { const n = magicsHF(x, x.foe).length + 1; tracker(x); const u = x.A.slice().sort((p, q) => x.up(q) - x.up(p))[0]; if (!u) return; const m = Math.min(n, x.up(u)); if (!m) return; u.upd = (u.upd || 0) - m;
    const at = x.d(u).at, k = u.soulOv || u.card.costOv || x.card(u.card).cost || { a: {}, t: 0 }; u.soulOv = { a: at && at !== '무' && at !== '없음' ? { ...k.a, [at]: (k.a?.[at] || 0) + m } : { ...k.a }, t: k.t + m }; },
});
export default M;
