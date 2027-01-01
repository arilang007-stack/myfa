import { stN } from './stn.js';
import { mostOf } from './most.js';
import { symNow } from './custom_d.js';
// B조: 카드 생성·교체 마법. engine/custom.js CUSTOM에 병합해서 쓴다. x = effects.js customApi
const sum = (a, f) => a.reduce((n, u) => n + f(u), 0);
const T = 'n_turns:1', P_ = 'permanent';
// 지속을 분명히 해서 더하기/지정 (카드 글에 '영구'가 있으면 keep, 없으면 그 턴)
const mod = (x, L, spec) => x.addT(L, spec, T);
const keep = (x, L, spec) => x.addT(L, spec, P_);
const nb = v => Object.fromEntries(Object.entries(v).map(([k, n]) => [k, n]));
// 유닛 데이터: 핸드 유닛 + 필드 유닛
const hu = x => x.hand(x.me).filter(d => d.t === 'U');
const HF = x => [...hu(x), ...x.A.map(x.d)];
const idU = (x, name, rk) => Object.keys(x.S.cards).find(k => x.S.cards[k].n === name && x.S.cards[k].t === 'U' && (!rk || x.S.cards[k].rk === rk));
const fieldOf = P => P.field.filter(u => u && u.kind === 'U');
// 필드에 새 유닛 1. where: next(다음 위치) | last(맨 뒤) | empty(빈 공간 앞부터). 같은 이름이 여러 장이면 id로 맞춤
function born(x, id, where = 'next', { stun = false, P = x.me } = {}) {
  if (!id) return null;
  const old = new Set(P.field);
  if (!x.make(x.S.cards[id].n, where, 1, false, P.i, id)) return null;   // make(…, stun=true)는 유닛이면 항상 실패(effects.js cardArg) → 만든 뒤 행동불능 지정
  let u = P.field.find(v => v && v.kind === 'U' && !old.has(v));
  if (u && u.card.id !== id) { const at = u.slot; x.morphTo(u, id); u = P.field[at]; }
  if (u && stun) u.acted = true;
  return u;
}
const bornN = (x, name, where = 'next', o) => born(x, idU(x, name), where, o);
// '?' 능력치를 가진 채 생기는 유닛: 기본값을 정함
const setBase = (u, v) => { if (u) u.base = { ...u.base, ...v }; };
// 필드에 마법 카드 1장 (레벨·행동불능 지정)
function magicAt(x, name, where = 'next', { lv, stun = false, side = x.me, attr } = {}) {
  const old = new Set(side.field);
  if (!x.make(name, where, 1, stun, side.i)) return null;
  const m = side.field.find(v => v && v.kind === 'M' && !old.has(v));
  if (m && lv != null) { m.lv = lv; m.card = lvCard(x, m.card.id, lv, { attr }); }
  return m;
}
// 레벨을 바꾼 카드. attr = 늘어나는 레벨의 소울 속성(없으면 무소울)
function lvCard(x, id, lv, { attr, ncs = false } = {}) {
  const cd = x.S.cards[id], up = lv - (cd.lv || 0);
  if (!attr || up <= 0 || ncs) return x.cardAt(id, lv, ncs);
  const c0 = cd.cost || { a: {}, t: cd.lv || 0 };
  return { id, k: x.S.uid++, made: true, lvOv: lv, lvPerm: true, costOv: { a: { ...c0.a, [attr]: (c0.a[attr] || 0) + up }, t: c0.t + up } };
}
const toMyHand = (x, name, lv, o) => x.addHand(x.me, lvCard(x, x.idOf(name), lv, o));
// 마법 자신(M)을 핸드 빈 공간에 다시 만듦
const regen = (x, id, lv, o) => x.addHand(x.me, lvCard(x, id, lv, o));
// 소각장 (발동 중인 이 마법 자신은 빼고 셈)
const gv = (x, P, f) => P.grave.filter(c => c !== x.src && f(x.card(c), c));
const gn = (x, P, name) => gv(x, P, d => d.n === name).length;
const addGrave = (x, P, name, n = 1) => { const id = x.idOf(name); if (!id) return; for (let i = 0; i < n; i++) P.grave.push({ id, k: x.S.uid++, made: true }); };
// 맨 위(마지막)에서부터 n장 삭제, 삭제한 수
function cut(x, P, f, n) { let k = 0; for (let i = P.grave.length - 1; i >= 0 && k < n; i--) { const c = P.grave[i]; if (c !== x.src && f(x.card(c), c)) { P.grave.splice(i, 1); k++; } } return k; }
const top = (x, P, f) => [...P.grave].reverse().find(c => c !== x.src && f(x.card(c), c));
const takeGrave = (P, c) => { const i = P.grave.indexOf(c); if (i >= 0) P.grave.splice(i, 1); return i >= 0; };
// 핸드 칸 비우기
const unhand = (P, c) => { const i = P.hand.indexOf(c); if (i >= 0) P.hand[i] = null; };
// 백필드 지형 1장을 다른 지형으로 (f에 맞는 첫 장)
const swapL = (x, P, f, to, n = 1) => { for (let k = 0; k < n; k++) { const L = P.back.find(l => x.card(l).n !== to && f(x.card(l), l)); if (!L) return k; x.swapLand(P, x.card(L).n, to, 1); } return n; };
const resync = x => x.toBack([]);
const down = (x, u) => u.acted || x.stun(u);
const hi = (L, f = u => u.lv) => L.reduce((m, u) => !m || f(u) > f(m) ? u : m, null);
const lo = (L, f = u => u.lv) => L.reduce((m, u) => !m || f(u) < f(m) ? u : m, null);
const skillIs = (x, u, re) => re.test(x.skill(u));
const symKeys = ['ap', 'dp', 'hp'];
const each = (v, k = symKeys) => Object.fromEntries(k.map(s => [s, v]));
const low = d => Object.values(d.cost?.a || {}).reduce((n, v) => n + v, 0);       // 카드의 유소울
const neu = d => Math.max(0, (d.cost?.t || 0) - low(d));                           // 카드의 무소울
const castCost = x => x.src?.costOv || x.S.cards[x.src?.id]?.cost || { a: {}, t: 0 };
const isSP = d => d.t === 'I' && (/sp$/i.test(d.n) || ['탄자나이트', '다이아몬드', '루비', '에메랄드', '사파이어', '토파즈'].includes(d.n));
const grantsFire = (x, id) => (x.S.effects[id] || []).some(r => r[3] === 'grant_skill' && r[4].includes('화염공격'));

const grantP = (x, L, name) => { for (const u of L) { x.grant([u], name); if (u.gsk?.name === name) u.gsk.left = Infinity; } };
const rate = (x, u, n) => u.mods.push({ s: 'rate', d: n, until: 'turn', src: x.src?.id });
const prodNeu = d => d.prod ? d.prod.t : 0;
const slot1 = x => x.me.hand[0];
const newHandCard = (x, name, t) => ({ id: x.idOf(name, t), k: x.S.uid++, made: true });

// 1레벨 타워류: 유소울을 1 늘려 맨 뒤에 행동불능 재생성
const tower = (x, name) => magicAt(x, name, 'last', { lv: x.srcLv() + 1, stun: true, attr: x.S.cards[x.idOf(name, 'M')].at === '없음' ? undefined : x.S.cards[x.idOf(name, 'M')].at });
const isDual = d => !!d && d.t !== 'L' && Object.values(d.cost?.a || {}).filter(v => v > 0).length >= 2;
const hasDual = x => x.me.hand.some(c => c && isDual(x.card(c))) || x.A.some(u => isDual(x.card(u.card)) || (u.item && isDual(x.card(u.item))));
// ※ 발동후: 그 속성이 든 듀얼유닛 1·듀얼아이템 1의 AP/HP 영구 +1 (아이템은 장착해 있는 동안 유닛에 붙임)
function dualBonus(x, at) {
  const ok = c => { const d = x.card(c); return isDual(d) && d.cost.a[at] > 0; };
  const u = x.A.find(v => x.live(v) && ok(v.card)); if (u) keep(x, [u], { ap: 1, hp: 1 });
  const w = x.A.find(v => x.live(v) && v.item && ok(v.item)); if (w) for (const s of ['ap', 'hp']) w.mods.push({ s, d: 1, until: 'equip', src: w.item.id });
}
const EKA = x => Object.keys(x.S.cards).filter(k => x.S.cards[k].t === 'L' && x.S.cards[k].race === '에카마엘');
// 지형 1(맨 앞)을 무작위 에카마엘 지형으로. 바꾼 지형 데이터
function ekaSwap(x) {
  const L = x.me.back[0]; if (!L) return null; // 원작: 내 백필드 번호 합 + 적 필드 번호 합으로 정해짐
  const pool = ['L00121', 'L00122', 'L00123', 'L00124', 'L00125', 'L00126', 'L00127', 'L00128', 'L00173'], num = c => (/^[LUIME]\d{5}$/.test(c.id) ? 'LUIME'.indexOf(c.id[0]) * 1e5 + +c.id.slice(1) : 0);
  const k = x.me.back.reduce((n, c) => n + num(c), 0) + x.foe.field.reduce((n, c) => n + (c && c.kind !== 'X' ? num(c.card) : 0), 0); L.id = pool[k % 9]; resync(x); return x.card(L);
}
const isRaceOrAff = (d, v) => d.race === v || d.aff === v;

// 핸드 카드의 유소울 1 증가(지형 제외)
function upSoul(x, h) {
  if (!h) return; const d = x.card(h); if (d.t === 'L') return; const c = h.costOv || d.cost || { a: {}, t: d.lv || 0 }, at = d.at;
  if (at === '없음') return; Object.assign(h, { lvOv: (h.lvOv ?? d.lv) + 1, lvPerm: true, costOv: { a: { ...c.a, [at]: (c.a[at] || 0) + 1 }, t: c.t + 1 } });
}
// ※ 남은 무소울 1 이상 + 소환 소울이 모두 유소울 → 덱 맨 위에 NCS 자신, 히어로 +1, 남은 무소울 0
function summoning(x, id, hero) {
  const c = castCost(x), col = Object.values(c.a || {}).reduce((a, b) => a + b, 0), n = x.mu(x.me);
  if (x.ncsCast() || n < 1 || col !== c.t) return;
  x.me.deck.unshift(lvCard(x, id, x.srcLv(), { ncs: true })); x.hero(hero); x.me.soul.t -= n;
}

// 아군 핸드 최고 레벨 카드 1을 그 카드로 교체
function swapTop(x, name) { const L = x.me.hand.filter(Boolean); if (!L.length) return; const h = hi(L, c => c.lvOv ?? x.card(c).lv); x.setHand(x.me, x.me.hand.indexOf(h), { id: x.idOf(name), k: x.S.uid++, made: true }); }
// ※ 발동 후 핸드 슬롯 1이 비어 있으면 "씨앗" 생성
function seed(x) { if (!x.me.hand[0]) x.setHand(x.me, 0, { id: x.idOf('씨앗', 'I'), k: x.S.uid++, made: true }); }

const CARDS = {
  M02460: x => { const e = x.B.at(-1), s = x.A.find(u => x.d(u).n === '스나이퍼' && x.d(u).rk), lv = x.srcLv(), own = Object.values(castCost(x).a || {}).reduce((a, b) => a + b, 0);
    const n = own + (s ? Math.max(...symKeys.map(k => x.coinN(s, k))) : 0);   /* 유닛의 코인 수 = 가장 큰 값 */ if (e && n) mod(x, [e], { ap: -n, hp: -n });
    if ((x.me.soul.a.금속 || 0) === lv) regen(x, 'M02460', lv + 1, { attr: '금속' }); },
  M02464: x => { const a = x.A.find(u => u.lv >= 3 && x.d(u).aff === '샌드'); if (!a) return; const n = x.neutral(a), c = a.card; x.toHand([a]); if (x.live(a)) return;
    for (const name of ['모래회오리', '모래지옥', '샌드레이브', '샌드트랩'].slice(0, n)) x.make(name, 'empty', 1);
    if (n > 0) { const now = x.cardAt(c.id, (c.lvOv ?? x.card(c).lv) - 1); Object.assign(c, { lvOv: now.lvOv ?? x.card(c).lv - 1, lvPerm: true, costOv: now.costOv }); } },
  M02469: x => { if (x.A.some(u => x.d(u).n === '인페르노스톤')) { const n = Math.ceil(sum(x.A, u => u.lv) / 2); x.dmg([...new Set([x.B[0], x.B.at(-1)])].filter(Boolean), n, 'DP→HP'); return; }
    const n = Math.min(3, x.hand(x.me).filter(d => d.n === '용암골렘출현').length + gn(x, x.me, '용암골렘출현') + 1); setBase(bornN(x, '블러드골렘'), { ap: n, hp: n }); },
  M02476: x => { const a = x.A[0]; if (!a || x.d(a).at !== '암흑' || a.lv > x.turn % 10) return; const u = born(x, a.card.id, 'last'); if (u) x.status([u], '데스', Math.floor(x.turn / 10) % 10 + 1); },
  M02478: x => { const e = x.B[0], lv = x.srcLv(), n = x.me.soul.a.불 || 0; if (e) mod(x, [e], { ap: -lv, hp: -lv }); if (lv === 3 && n > 0) regen(x, 'M02478', n, { attr: '불' }); },
  M02479: x => { const lv = x.srcLv(), e = x.B.find(u => u.lv === lv); if (e) { born(x, e.card.id); return; } const to = lv + (x.me.soul.a.불 || 0); if (lv < 10 && to < 10) regen(x, 'M02479', to, { attr: '불' }); },
  M02496: x => { const e = x.B.find(u => down(x, u)), at = x.me.field.findIndex(s => !s);
    if (!e || at < 0) { x.give(x.me, '그레트헨'); return; }
    x.foe.field[e.slot] = null; e.owner = x.me.i; e.slot = at; x.me.field[at] = e; e.acted = false; e.st = (e.st || []).filter(s => s.name !== '행동불능'); resync(x); },
  M02511: x => { const a = x.A.find(u => u.item), e = hi(x.B); if (!a || !e) return; const v = Object.fromEntries(symKeys.map(k => [k, x.raw(e, k)])); x.breakItem(a);
    const u = bornN(x, '수룡'); if (u) { setBase(u, v); x.status([u], '데스', 2); } },
  M02512: x => { const n = x.empty(x.me); if (n !== x.handEmpty(x.me)) return; for (const name of ['스웜', '싱글스웜', '자이언트스웜', '포이즌스웜'].slice(0, n)) bornN(x, name, 'empty'); },
  M02513: x => { const lv = x.srcLv(), k = x.A.length; x.pool(x.B, k + lv, 'DP→HP'); if (k === lv) regen(x, 'M02513', Math.min(10, lv + k), { attr: '숲' }); },
  M02516: x => { if (!x.only(d => d.race === '크리처') || !x.A.length) return; const L = [...x.A], lvs = new Map(L.map(u => [u, u.lv])); x.kill(L); const n = sum(L.filter(u => !x.live(u)), u => lvs.get(u)); if (!n) return;
    x.pool(x.B, Math.min(15, n), 'DP→HP'); const h = x.me.hand.find(c => c && x.card(c).t === 'U' && x.card(c).race === '크리처' && (c.lvOv ?? x.card(c).lv) <= n);
    if (h && born(x, h.id, 'empty')) unhand(x.me, h); },
  M02521: x => { if (!x.me.back.length || !x.me.back.every(l => x.card(l).at === '빛')) return; const c = top(x, x.foe, d => d.t === 'M'); if (c && x.card(c).n !== '안티스펠실드') x.make(x.card(c).n, 'next', 1); },
  M02524: x => { const e = x.B[0]; if (!e) return; const lv = e.lv, at = e.slot, my = x.srcLv(), hand = x.hand(x.me).length, to = x.idOf('저주의진혼곡', 'M');
    x.morphTo(e, to); const m = x.foe.field[at]; if (!m || m.kind !== 'M') return; m.lv = 1; m.card = x.cardAt(to, 1);
    cut(x, x.me, () => true, lv); if (my < hand) x.foe.deck.unshift(lvCard(x, 'M02524', my + 1, { ncs: true })); },
  M02526: x => { if (!x.B.length) return; const s = x.B.length % 2 ? '하급행운' : '하급저주';
    const names = x.only(d => d.aff === '파이레트') ? [['갑판원', 'B'], ['갑판원', 'A']] : [['갑판원', 'N'], ['갑판원', 'N']];
    for (const [n, rk] of names) { const u = born(x, idU(x, n, rk), 'empty'); if (u) x.status([u], s, 2); } },
  M02531: x => { if (!x.only(d => d.race === '스켈톤')) return; const a = x.A[0]; if (!a) return; const n = a.lv + x.len(a); x.kill([a]); if (x.live(a)) return;
    x.dmg(x.B.slice(0, 2), n, 'AP→DP→HP'); bornN(x, '스컬파이레트', 'last'); },
  M02532: x => { const n = x.back(x.me, '묘지'); if (n) x.pool(x.B.slice(0, 2), n, 'DP→HP'); swapL(x, x.me, d => d.n === '묘지', '죽음의늪', Math.floor(n / 2)); },
  M02533: x => { const k = Math.ceil(x.handEmpty(x.me) / 2), m = x.hand(x.me).length, s = gv(x, x.me, isSP).length, u = born(x, idU(x, '스켈톤머천트'), 'last'); if (!u) return;
    setBase(u, { ap: s, dp: 1, hp: s }); u.soulOv = { a: k ? { 암흑: k } : {}, t: k + m }; u.lv = k + m; u.upd = m - (x.S.cards[u.card.id].up || 0); },
  M02534: x => { x.swapHand(x.me, () => true, '폭탄화살', 1); const n = x.me.hand.filter(c => c && x.card(c).t === 'I' && grantsFire(x, c.id)).length + x.A.filter(u => u.item && grantsFire(x, u.item.id)).length;
    if (n) x.phys(x.B.slice(0, 3), Math.min(8, n * 2)); },
  M02540: x => { if (!x.A.some(u => x.d(u).race === '플랜트')) return; const P = HF(x).filter(d => d.race === '플랜트'); if (P.length < 2) return; const L = P.map(x.nlen), n = Math.max(...L) - Math.min(...L), es = x.B.slice(0, x.A.filter(u => x.d(u).race === '플랜트').length + 1);
    x.dmg(es, n, 'DP→HP'); if (es.every(x.live)) x.me.deck.unshift({ id: 'M02540', k: x.S.uid++, made: true }); },
  M02551: x => { if (x.empty(x.me) + x.empty(x.foe) < 5) return; const id = idU(x, '삼족오'); let mine = 0;
    for (const P of [x.me, x.foe]) while (born(x, id, 'empty', { P })) if (P === x.me) mine++; x.me.nextSoul.t -= mine + 1; },
  M02552: x => { const a = x.hand(x.me).length, b = x.hand(x.foe).length; if (a > b) { const n = gv(x, x.me, () => true).length; if (n) x.pool(x.B.slice(0, 2), n, 'AP→DP→HP'); } else if (a < b) bornN(x, '마인드돌', 'last'); },
  M02553: x => { const n = x.hand(x.me).filter(d => d.n === '마녀의실험').length + gn(x, x.me, '마녀의실험'), gear = x.B.filter(u => x.eq(u, '장비'));
    if (HF(x).some(d => ['메그나포', '천리안의마녀', '사바스', '블랙사바스'].includes(d.n))) x.hp(x.B.filter(u => !gear.includes(u)), 3);
    if (n) x.morph(gear.slice(0, n), '호러이글'); },
  M02558: x => { const a = x.A.find(u => !down(x, u)); if (!a) return; const at = a.slot; x.morphTo(a, idU(x, '윈드메이커', 'N')); x.status([x.me.field[at]], '하급저주', 1);
    x.make(x.mu(x.foe) % 2 ? '블리자드스톰' : '폭풍우', 'next', 1); },
  M02561: x => { const k = new Set(x.A.flatMap(u => x.d(u).eq || [])).size;
    if (k === 1) mod(x, x.A, { ap: 1, hp: 1 }); else if (k === 2) x.make('먹이사슬', 'next', 1); else if (k === 3) bornN(x, '고대숲메뚜기');
    else if (k >= 4) { mod(x, x.A, { ap: 1, hp: 1 }); mod(x, x.B, { ap: -1, hp: -1 }); regen(x, 'M02561', x.srcLv()); } },
  M02568: x => { const d = x.discard(x.me, c => c.t === 'U' && c.race === '비스트'); if (!d) return; x.phys(x.B.slice(0, 2), d.lv); if (x.A.length === 1 && x.d(x.A[0]).race === '비스트') x.swapHand(x.me, () => true, '최후의반격', 1); },
  M02573: x => { if (!x.A.some(u => x.d(u).aff === '네크로멘서') || !x.only(d => d.aff === '네크로멘서')) return; const k = cut(x, x.me, () => true, 5), u = bornN(x, '데스웜', 'last'); if (!u) return;
    setBase(u, { ap: x.me.back.filter(l => x.card(l).at === '암흑').length, hp: 2 * k });
    if (x.hand(x.me).some(d => d.n === '불사의주문')) { u.affOv = '네크로멘서'; x.status([u], '클랜', Infinity); } if (!k) x.kill([u]); },
  M02585: x => { const c = x.foe.field.find(Boolean); if (!c) return; const low4 = c.lv <= 4, P = low4 ? x.me : x.foe, e = x.handEmpty(P); if (!e) return;
    const id = idU(x, e <= 2 ? '아파스나토' : e <= 4 ? '마그마드래곤' : '레드드래곤'), d = x.S.cards[id];
    if (low4) { for (let i = 0; i < 2; i++) x.addHand(P, x.cardAt(id, d.lv)); } else { const h = x.cardAt(id, d.lv, true); x.setHandUp(h, 0); x.addHand(P, h); } },
  M02590: x => { const d = x.discard(x.me, c => c.t === 'U' && (c.eq || []).includes('야수')); if (!d) return; const id = idU(x, '아니마토'), n = d.lv;
    x.addHand(x.me, { id, k: x.S.uid++, made: true, hm: [{ s: 'hp', set: n, perm: true }] }); setBase(born(x, id, 'empty'), { hp: n }); },
  M02596: x => { const n = x.back(x.me, '모래언덕') + x.A.filter(u => x.d(u).race === '미어캣').length; if (n) mod(x, x.B, { ap: -n });
    x.set(x.B, { ap: u => x.raw(u, 'dp'), dp: u => x.raw(u, 'ap') });
    if (x.hand(x.me).some(d => d.n === '형제의모험') || gn(x, x.me, '형제의모험')) swapL(x, x.me, () => true, '모래언덕'); },
  M02597: x => { if (!x.me.back.length) return; x.land(x.me); const u = bornN(x, '워퍼실리티'); if (u) x.equip(u, x.idOf('모래향로', 'I')); },
  M02601: x => { const a = x.A[0]; if (!a?.item) return; const n = x.card(a.item).n;
    if (n === '알수없는문장') { const k = x.A.find(u => x.d(u).n === '알수없는기사'); if (k) keep(x, [k], { ap: 3, hp: 3 }); }
    else if (['알수없는반지', '알수없는벨트', '알수없는투구'].includes(n)) { const c = x.hand(x.me).filter(d => d.t === 'I' && d.n.startsWith('알수없는')).length + x.A.filter(u => u.item && x.card(u.item).n.startsWith('알수없는')).length; mod(x, x.B.slice(0, 3), { ap: -c, hp: -c }); }
    else if (['알수없는갑옷', '알수없는검', '알수없는신발'].includes(n)) x.hp(x.B.slice(-1), x.st(a, 'ap'));
    else return;
    if (!x.me.hand[0] && a.item) { x.me.deck.unshift(x.takeOff(a)); resync(x); regen(x, 'M02601', x.srcLv()); } },
  M02614: x => { const all = x.onlyField(d => d.aff === '머시너리'); const h = x.me.hand.find(c => c && (d => (d.t === 'I' && d.at === '금속') || (d.t === 'U' && d.aff === '머시너리'))(x.card(c))); if (!h) return;
    const i = x.me.hand.indexOf(h); x.setHand(x.me, i, all ? x.cardAt(x.idOf('그레이트헬름', 'I'), 2) : { id: x.idOf('체인플레이트', 'I'), k: x.S.uid++, made: true }); x.kill(x.B.slice(-1)); },
  M02626: x => { const g = x.A; if (!g.length || !g.every(u => x.d(u).at === '숲') || new Set(g.map(x.kind)).size !== 1) return; mod(x, g, { ap: g.length, hp: g.length });
    if (!x.me.hand[0]) { swapL(x, x.me, () => true, '푸른초원'); regen(x, 'M02626', x.srcLv()); } },
  M02645: x => { const a = x.A[0]; if (!a || !x.A.some(u => x.d(u).race === '뱀파이어')) return; a.upd = (a.upd || 0) + 1; const n = x.A.filter(u => x.d(u).race === '뱀파이어').length + 1, lv = x.srcLv();
    x.hp(x.B.slice(0, 2), n); if (x.up(a) >= 3 && lv < 3) magicAt(x, '성의통로', 'empty', { lv: lv + 1, stun: true }); },
  M02649: x => { const d = hu(x).find(c => c.race === '펭귄'); if (!d) return; const h = x.me.hand.find(c => c && x.card(c).t === 'U' && x.card(c).race === '펭귄'), p = born(x, h.id, 'last', { stun: true, P: x.foe }); if (!p) return;
    x.kill(x.B.filter(u => u.lv === p.lv && u !== p).slice(0, 2)); },
  M02655: x => { const c = top(x, x.me, d => d.t === 'U' && d.race === '비스트'); if (!c) return; takeGrave(x.me, c); const n = x.card(c).up || 0; if (born(x, c.id, 'last') && n) mod(x, fieldOf(x.me), { ap: n }); },
  M02658: x => { const ok = d => d.t === 'U' && ['C', 'B', 'A', 'S'].includes(d.rk);
    for (const P of [x.me, x.foe]) x.discard(P, ok);
    for (const L of [x.A, x.B]) { const u = L.find(v => ok(x.d(v))); if (u) x.kill([u]); }
    const lv = x.srcLv() - 1; if (lv >= 1 && fieldOf(x.me).some(u => ['시온', '시엔'].includes(x.d(u).n))) regen(x, 'M02658', lv); },
  M02677: x => { const L = x.me.hand.filter(c => c && x.card(c).aff === '오나라').slice(0, 2); if (L.length < 2) return; const units = L.filter(c => x.card(c).t === 'U').length, to = x.idOf('곤륜', 'L');
    for (const c of L) x.setHand(x.me, x.me.hand.indexOf(c), { id: to, k: x.S.uid++, made: true });
    const e = hi(x.B); if (!e) return; const u = x.clone(e, x.me, 99); if (!u) return; u.affOv = '오나라'; keep(x, [u], { ap: units, hp: L.length - units }); },
  M02686: x => { const n = x.A.filter(u => u.lv <= 2 && x.d(u).at === '숲').length; if (n) x.dmg(x.B.slice(0, 3), n, 'DP→HP'); if (cut(x, x.me, d => d.n === '거대화', 1)) x.make('그로잉사이즈', 'next', 1); },
  M02694: x => { const a = x.A[0]; if (!a) return; const n = x.A.length + x.B.length, bonus = ['U00002', 'U01199'].includes(a.card.id), at = a.slot;
    x.morphTo(a, idU(x, '제피엘의손')); const u = x.me.field[at]; setBase(u, { ap: n, hp: n }); if (bonus) keep(x, [u], { ap: 1, dp: 1, hp: 1 }); },
  M02704: x => { const n = x.me.soul.a.숲 || 0; if (n) x.pool(x.B.slice(0, 2), n, 'AP→DP→HP'); swapL(x, x.me, d => d.lp === 1, '푸른초원'); },
  M02705: x => { if (!x.pureSoul('금속') || x.B.some(u => u.item)) return; x.kill(x.B.slice(-1)); const id = x.idOf('병사의수통', 'I'); x.addHand(x.foe, x.cardAt(id, x.S.cards[id].lv, true)); },
  M02722: x => { const g = x.back(x.me, '묘지'), n = x.A.filter(u => x.d(u).race === '좀비').length + g; setBase(bornN(x, '좀비', 'empty'), { ap: n, hp: n }); swapL(x, x.me, d => d.n === '묘지', '죽음의대지', Math.ceil(g / 2)); },
  M02734: x => { if (!x.onlyField(d => ['브로커', '콜렉터'].includes(d.aff))) return; const h = x.me.hand.find(c => c && x.card(c).t === 'U'); if (!h) return; const lv = h.lvOv ?? x.card(h).lv, to = x.idOf('일만sp', 'I');
    x.setHand(x.me, x.me.hand.indexOf(h), { id: to, k: x.S.uid++, made: true }); let k = 0;
    for (const c of x.foe.hand.filter(Boolean)) if (x.card(c).t !== 'L' && (c.lvOv ?? x.card(c).lv) === lv) { x.setHand(x.foe, x.foe.hand.indexOf(c), { id: to, k: x.S.uid++, made: true }); k++; }
    addGrave(x, x.me, '일만sp', k); },
  M02739: x => { const n = Math.floor(sum(x.A.filter(u => x.d(u).aff === '트윙클'), u => x.st(u, 'ap')) / 2); const h = x.me.hand.find(c => c && x.card(c).t === 'U' && x.card(c).aff === '트윙클' && (c.lvOv ?? x.card(c).lv) <= n); if (!h) return;
    const u = born(x, h.id, 'empty'); if (u && h.hm) for (const m of h.hm) u.mods.push({ s: m.s, ...(m.set != null ? { set: m.set } : { d: m.d }), until: m.perm ? 'perm' : 'turn', src: 'hand' }); if (u && h.gear) x.equip(u, h.gear); },
  M02785: x => { const n = x.back(x.me, '모래언덕') + x.back(x.me, '깊은동굴'); let k = 0; for (;;) { const u = bornN(x, '미어캣방패병', 'empty'); if (!u) break; setBase(u, { ap: n }); k++; }
    swapL(x, x.me, d => d.n !== '깊은동굴' && prodNeu(d) === 1, '깊은동굴', Math.ceil(k / 2)); },
  M02787: x => { const n = x.back(x.me, '깊은동굴'); if (!n) return; x.dropLands(x.me, l => x.card(l).n === '깊은동굴', n);
    for (const name of n === 1 ? ['모래언덕'] : n === 2 ? ['기암절벽'] : ['모래언덕', '기암절벽']) x.newLand(x.me, name); },
  M02810: x => { const a = x.A.find(u => x.d(u).aff === '노블'); if (!a) return; const n = x.up(a), e = x.B.find(u => u.lv > n); if (!e) return; const id = idU(x, '농민'); x.morphTo(e, id);
    const k = fieldOf(x.foe).filter(u => u.card.id === id).length; if (k) x.hp(fieldOf(x.foe), k); },
  M02843: x => { const h = slot1(x); if (!h || x.card(h).n !== '일기당천') return; x.setHand(x.me, 0, newHandCard(x, '대장군의도끼', 'I'));
    const n = hu(x).filter(d => d.aff === '군웅').length; if (n) x.make('일기당천', 'empty', n); },
  M02850: x => { const g = new Map(); for (const u of x.B) g.set(u.lv, [...(g.get(u.lv) || []), u]); const L = [...g.values()].filter(a => a.length >= 2).map(a => a[0]);
    if (L.length) { x.kill(L); return; } const lv = x.srcLv(), i = x.me.hand.findIndex(Boolean); if (lv > 2 && i >= 0) x.setHand(x.me, i, lvCard(x, 'M02850', lv - 1)); },
  M02861: x => { const h = hu(x)[0]; if (!h) return; if (h.n === '레아이이르') bornN(x, '레아이이르', 'empty'); else if (['떠돌이용병', '꼬마흑기사', '스트라이더'].includes(h.n)) x.status(x.B, '만취', 3); },
  M02890: x => { const n = x.A.filter(u => x.d(u).at === '물' && x.eq(u, '장비')).length; let k = 0;
    for (const c of x.foe.hand.filter(Boolean)) if (x.card(c).t !== 'L' && (c.lvOv ?? x.card(c).lv) === n) { unhand(x.foe, c); x.foe.grave.push(c); k++; }
    for (let i = 0; i < k; i++) x.give(x.me, '펭귄해적'); },
  M02893: x => { const n = new Set(HF(x).filter(d => d.race === '플랜트').map(d => d.n)).size, lv = x.srcLv(); if (!n) return; const L = x.B.slice(0, 3); mod(x, L, { ap: -n, dp: -n }); x.symbol(L, 'ap=▼;dp=▼');
    if (n === 5 && lv > 2) regen(x, 'M02893', lv - 1); },
  M02900: x => { const n = x.back(x.me, '모래언덕'); if (n) x.hp(x.B.slice(0, 1), n); swapL(x, x.me, () => true, '모래언덕'); },
  M02901: x => { if (!x.A.some(u => x.d(u).race === '유니콘')) return; const all = x.only(d => d.race === '유니콘'); x.status(x.B.filter(u => x.skill(u) !== '일반공격'), '감전', all ? 3 : 2);
    if (all && slot1(x)) x.setHand(x.me, 0, { ...lvCard(x, 'M02901', 2), tmOv: '공격' }); },
  M02917: x => { const h = x.me.hand.find(c => c && x.card(c).t === 'M' && x.card(c).at === '빛'); if (!h) return; const name = x.card(h).n;
    const m = magicAt(x, name, 'last', { side: x.foe }); if (!m) return; unhand(x.me, h); const n = x.A.filter(u => x.d(u).aff === '마법학교').length;
    for (const c of x.foe.field.filter(Boolean).slice(0, n)) if (c !== m) x.morphTo(c, m.card.id); },
  M02922: x => { const has = x.me.hand.some(c => c && x.card(c).t === 'I'); if (has) x.swapHand(x.me, d => d.t === 'I', '킬러나이프', 1); const n = x.handEmpty(x.me); x.phys(x.B.slice(0, n), has ? 5 : 3); },
  M02927: x => { const R = x.A.filter(u => x.d(u).aff === '로그'); if (R.length < 2) return; const a = R.at(-1), first = R[0], n = x.st(a, 'ap'); if (x.B.length) x.dmg(x.B.slice(-1), n, 'DP→HP'); x.hp(x.B.slice(0, 1), x.st(first, 'ap'));
    if (x.onlyField(d => d.aff === '로그')) { const h = slot1(x); if (h && x.card(h).aff === '로그') x.setHand(x.me, 0, lvCard(x, 'M02927', x.srcLv() + 1)); } },
  M02929: x => { const c = x.back(x.me, '물의근원지'); if (!c) return; x.dropLands(x.me, l => x.card(l).n === '물의근원지', c); let n = Math.floor(c / 2);
    const marine = HF(x).filter(d => d.race === '마린').length, on = marine >= 3; if (on) n = Math.ceil(n / 2);
    x.kill(x.foe.field.filter(Boolean).slice(0, n)); if (on) swapL(x, x.me, d => d.n === '심해', '물의근원지', x.A.filter(u => x.d(u).race === '마린').length); },
  M02939: x => { const h = x.foe.hand.find(c => c && ['M', 'E'].includes(x.card(c).t)); if (h) x.setHand(x.foe, x.foe.hand.indexOf(h), newHandCard(x, '십만sp', 'I'));
    const a = x.A[0]; if (a) rate(x, a, slot1(x) ? 0.2 : -0.2);
    if (HF(x).some(d => d.n === '아스지어' || d.n === '리틀아스지어')) regen(x, 'M02939', x.srcLv() + 1); },
  M02941: x => { const a = x.A[0], e = x.B[0]; if (!a) return; const al = a.lv, el = e?.lv; const L = !e ? [a] : al < el ? [a] : al > el ? [e] : [a, e]; x.kill(L);
    if (L.includes(a) && !x.live(a)) addGrave(x, x.me, '마녀', al * 4);
    if (e && L.includes(e) && !x.live(e)) { const G = x.foe.grave, D = G.filter(c => c === e.card); x.foe.grave = G.filter(c => c !== e.card); cut(x, x.foe, d => d.t === 'U', el * 4); if (G[0] === e.card) x.foe.grave.unshift(...D); else x.foe.grave.push(...D); } },
  M02946: x => { if (!x.B.some(u => u.st?.length)) return; const bug = x.A.length > 0 && x.A.every(u => x.d(u).race === '버그'), L = bug ? x.B : x.B.slice(0, -1);
    for (const u of L) { u.st = []; } resync(x); x.status(L, '스턴', 3);
    if (bug && slot1(x)) x.setHand(x.me, 0, newHandCard(x, '포이즌레인', 'M')); },
  M02951: x => { const e = x.B.find(u => x.colored(u) >= 4); if (e) { x.kill([e]); return; } const t = hi(x.B); if (!t) return;
    const c = x.card(t.card), base = t.soulOv || t.card.costOv || c.cost || { a: {}, t: c.lv }; t.soulOv = { a: { ...base.a, [c.at]: (base.a[c.at] || 0) + 1 }, t: base.t + 1 }; t.lv += 1;
    regen(x, 'M02951', x.srcLv() + 1); },
  M02952: x => { let k = 0; for (const c of x.me.hand.filter(Boolean)) if (x.card(c).t === 'L') { unhand(x.me, c); x.me.grave.push(c); k++; }
    if (k) x.morph(x.B.slice(-k), '순수한영혼');
    if (sum(x.A.filter(u => x.d(u).race === '엔젤'), u => u.lv) >= 6) x.newLand(x.me, '성당내부'); },
  M02960: x => { const a = x.A[0]; if (!a) return; const turtle = x.d(a).race === '터틀', at = a.slot; x.morph([a], '터틀리아'); if (turtle) x.status([x.me.field[at]], '중급강화', 2);
    const n = fieldOf(x.me).filter(u => x.d(u).n === '터틀리아').length; if (n) x.make('아이스실드', 'next', n); },
  M02966: x => { const a = hi(x.A); if (!a) return; if (x.d(a).race === '자이언트') x.status([a], '행동불능', 1); else x.kill([a]);
    const f = x.B[0], b = x.B.length > 1 ? x.B.at(-1) : null; if (f) x.morphTo(f, x.idOf('풍화', 'M')); if (b) x.morphTo(b, x.idOf('공중낙석', 'M')); },
  M02969: x => { const m = x.magics(x.me).find(c => x.card(c.card).n !== '고귀한생명'); if (!m) return; const e = x.B.find(u => u.lv >= m.lv); if (e) x.kill([e]); x.morphTo(m, x.idOf('홀리레인', 'M')); },   // 맞는 적이 없어도 마법은 바뀜(원작)
  M02971: x => { const a = x.A.find(u => x.d(u).race === '아바타'); if (!a || !x.me.back.some(l => prodNeu(x.card(l)) === 1)) return; x.kill([a]);
    for (let i = x.me.back.length - 1; i >= 0; i--) if (prodNeu(x.card(x.me.back[i])) === 1) { x.me.back[i].id = x.idOf('파라다이스', 'L'); break; } resync(x); },
  M03008: x => { const a = x.A.at(-1), e = x.B[0]; if (!a || !e) return; const n = Math.abs(a.lv - e.lv); if (n) mod(x, x.B.slice(0, 2), { ap: -n, hp: -n });
    if (x.src?.tmOv === '공격') return; const h = x.me.hand.find(c => c && x.card(c).t === 'L'); if (h) x.setHand(x.me, x.me.hand.indexOf(h), { ...newHandCard(x, '서펜트라이딩', 'M'), tmOv: '공격' }); },
  M03009: x => { const L = x.B.filter(u => (u.kills || 0) >= 1 && Math.abs(u.lv - u.kills) % 2 === 0); if (L.length) { x.morph(L, '마법개구리'); return; }
    const n = x.B.length; if (n) for (const u of x.A) rate(x, u, n / 10); },
  M03010: x => { const a = x.A[0]; if (!a) return; const k = x.neutral(a), n = x.colored(a); if (k && n) mod(x, x.B.slice(0, k), { ap: -n, hp: -n });
    const lv = x.srcLv(); if (lv < 3 && x.hand(x.me).length < x.hand(x.foe).length) regen(x, 'M03010', lv + 1); },
  M03016: x => { const g = x.A.filter(u => x.skill(u).split('/').includes('광분공격')).length, f = x.A.filter(u => x.skill(u).split('/').includes('화염공격')).length;
    if (g) mod(x, x.A, { ap: g, hp: g }); if (f) x.hp(x.B.slice(0, f), 3);
    if (!slot1(x) && f === g) x.me.deck.unshift(lvCard(x, 'M03016', x.srcLv() + 1)); },
  M03017: x => { const L = x.B.filter(u => ['매료공격', '기술간파', '환상통인', '순화공격', '순화능력'].includes(x.skill(u))); grantP(x, L, '혼란공격'); for (let i = 0; i < L.length; i++) x.give(x.me, '파이어실드'); },
  M03023: x => { const t = hi(x.B); if (!t) return; if (t.item && x.card(t.item).n === '모조단검') {
      for (const c of x.foe.hand.filter(h => h && x.card(h).t === 'U').slice(0, 2)) { const id = x.idOf('모조단검', 'I'); x.setHand(x.foe, x.foe.hand.indexOf(c), x.cardAt(id, x.S.cards[id].lv, true)); } }
    else if (!x.B.some(u => u.item)) x.equip(t, x.idOf('모조단검', 'I')); },
  M03024: x => { const h = x.me.hand.find(Boolean), e = x.B[0]; if (!h || !e) return; const c = x.card(h); x.hp([e], (c.t === 'U' ? x.handColored(h) : low({ cost: h.costOv || c.cost })) + 1);
    if (x.live(e)) magicAt(x, '파괴되는다리', 'last', { lv: x.srcLv() + 1, stun: true }); },
  M03053: x => { const h = x.foe.hand.filter(c => c && x.card(c).t === 'U').at(-1); if (!h) return; const eq = x.card(h).eq || [], id = idU(x, '마법개구리');
    x.setHand(x.foe, x.foe.hand.indexOf(h), x.cardAt(id, x.S.cards[id].lv, true));
    const name = eq.some(e => e === '장비' || e === '마법') ? '통나무함정' : eq.some(e => e === '야수' || e === '만능') ? '함정' : null, n = x.mu(x.me); if (name && n) x.make(name, 'next', n); },
  M03060: x => { const L = x.A.filter(u => x.d(u).race === '좀비').slice(0, 2); if (!L.length) return; const z = gn(x, x.me, '좀비'), k = Math.floor(z / 2), at = L.map(u => u.slot); x.morph(L, '마스터좀비');
    if (k) keep(x, at.map(i => x.me.field[i]), { ap: k, hp: k }); cut(x, x.me, d => d.n === '좀비', Math.ceil(z / 2)); },
  M03076: x => { for (const u of [...x.A, ...x.B]) mod(x, [u], x.d(u).aff === '다크로어' ? { ap: 2 } : { dp: -1 });
    const n = x.A.filter(u => x.d(u).aff === '다크로어').length, m = x.magics(x.foe).find(c => c.lv <= n); if (!m) return;
    if (x.mu(x.me) > x.mu(x.foe)) x.morphTo(m, x.idOf('장난의대가', 'M')); else if (x.addHand(x.foe, m.card)) x.foe.field[m.slot] = null; },
  M03078: x => { const n = x.magics(x.me).filter(m => x.card(m.card).n === '밀실탐사').length + 1, D = x.A.filter(u => x.d(u).aff === '다크로어'), lv = x.srcLv();
    for (const u of D.slice(0, n)) { const s = u.st?.find(v => v.name === '클랜'); if (s) s.left += 2; else x.status([u], '클랜', 2); }
    if (lv < 4 && D.some(u => u.item && x.card(u.item).n === '탈렌티움')) magicAt(x, '밀실탐사', 'last', { lv: lv + 1, stun: true }); },
  M03092: x => { const lv = x.srcLv(); if (!x.foe.soul.t) regen(x, 'M03092', lv + 1); else { const low_ = x.B.filter(u => u.lv < lv), high = x.B.filter(u => u.lv >= lv); x.kill(low_); x.hp(high, lv); }
    const n = Math.ceil(lv / 2); mod(x, x.A.filter(u => x.d(u).aff === '레인져'), { ap: n }); },
  M03093: x => { const need = x.A.filter(u => x.d(u).aff === '칭고르').length >= 2 ? 13 : 14, f = u => x.raw(u, 'ap') + x.raw(u, 'dp') + x.st(u, 'hp'), mine = x.A.some(u => f(u) >= need), lv = x.srcLv();
    x.set(x.B.filter(u => f(u) >= need), { ap: 1, hp: 1 }); if (!mine && lv < 4) magicAt(x, '준비된매복', 'last', { lv: lv + 1, stun: true }); },
  M03098: x => { const c = { id: x.idOf('브륜힐트', 'I'), k: x.S.uid++, made: true, fire: true }; x.addHand(x.me, c); const fire = k => k.fire || grantsFire(x, k.id);
    let n = x.me.hand.filter(k => k && x.card(k).t === 'I' && fire(k)).length + x.A.filter(u => u.item && fire(u.item)).length;
    if (gn(x, x.me, '화염의길')) n += 1; if (n) mod(x, x.B, { ap: -n, hp: -n }); },
  M03099: x => { const n = x.hand(x.me).length; if (x.me.deck.length % 10 !== n) return; if (n) mod(x, x.A, { ap: n, hp: n }); if (cut(x, x.me, d => d.n === '동과서의만남', 1)) regen(x, 'M03099', x.srcLv() + 1); },
  M03115: x => { const lv = x.srcLv(), all = x.only(d => d.aff === '블라토브'); for (let i = 0; i < lv; i++) { const u = bornN(x, '타임키퍼'); if (!u) break; grantP(x, [u], '자폭공격'); if (all) keep(x, [u], { ap: 2, hp: 2, dp: 1 }); }
    if (lv < 3 && x.pureSoul('금속') && x.mu(x.me) >= 2 && slot1(x)) x.setHand(x.me, 0, lvCard(x, 'M03115', lv + 1)); },
  M03265: x => { if (x.srcLv() === 1) return tower(x, '워치타워'); const n = x.hand(x.foe).length + 1; mod(x, x.B.slice(0, 1), { ap: -n, hp: -n }); },
  M03266: x => { if (x.srcLv() === 1) return tower(x, '전투막사'); const e = x.B[0]; if (!e) return; grantP(x, [e], '자폭공격'); x.set([e], Object.fromEntries(symKeys.map(k => [k, u => x.part(u, k, 2, Math.floor)]))); },
  M03267: x => { if (x.srcLv() === 1) return tower(x, '멘탈타워'); const a = x.A[0]; if (!a) return; x.set([a], { dp: x.handEmpty(x.foe) }); const n = Math.ceil(x.hand(x.foe).length / 2); if (n) mod(x, [a], { hp: n }); },
  M03268: x => { if (x.srcLv() === 1) return tower(x, '풍차'); const L = x.B.slice(0, 3); x.grant(L, '일반공격'); mod(x, L, { ap: -2 }); },
  M03269: x => { if (x.srcLv() === 1) return tower(x, '아케인타워'); const e = x.B.at(-1); if (!e) return; e.sym = { ap: '', dp: '', hp: '' }; e.mods = e.mods.filter(m => !/^sym/.test(m.s)); e.synSym = null;
    x.set([e], { hp: 1 }); x.symbol([e], 'ap=★0;dp=★0'); },
  M03270: x => { if (x.srcLv() === 1) return tower(x, '금광'); if (x.magics(x.foe).length) { const L = [...new Set([x.B[0], x.B.at(-1)])].filter(Boolean); x.status(L, '행동불능', 1); for (const u of L) u.upd = (u.upd || 0) + 1; return; }
    const h = x.foe.hand.find(c => c && x.card(c).t === 'M'); if (h) x.setHand(x.foe, x.foe.hand.indexOf(h), x.cardAt(h.id, (h.lvOv ?? x.card(h).lv) + 2)); },
  M03271: x => { if (x.srcLv() === 1) return tower(x, '사관학교'); const a = x.A.find(u => u.item); if (a) mod(x, [a], { ap: 4, hp: 4 });
    const e = x.B.find(u => u.item); if (!e || x.handEmpty(x.me) < 1) return; const id = e.item.id; if (x.addHand(x.me, x.cardAt(id, Math.ceil((x.S.cards[id].lv || 0) / 2), true))) { x.takeOff(e); resync(x); } },
  M03273: x => { if (!x.A.length || !(hasDual(x) || x.only(d => d.aff === '클레제스츄악'))) return; const n = Math.ceil(x.B.length / 2); let k = 0; for (let i = 0; i < n; i++) if (bornN(x, '프라이트너')) k++; if (k) mod(x, x.B.slice(0, 1), { ap: -2 * k, hp: -2 * k }); },
  M03274: x => { const d = ekaSwap(x); if (!d) return dualBonus(x, '불'); const same = x.B.filter(u => { const at = x.d(u).at; return at === d.at || at === '없음'; }), other = x.B.filter(u => !same.includes(u));
    for (const [L, n] of [[same, 3], [other, 2]]) x.set(L, { ap: u => x.part(u, 'ap', n, Math.floor), hp: u => Math.floor(x.st(u, 'hp') / n) }); dualBonus(x, '불'); },
  M03279: x => { const d = ekaSwap(x); if (d) { const a = x.A.find(u => x.d(u).at === d.at); if (a) { x.status([a], '상급스트랭스', 3); x.status([a], '중급강화', 3); } x.status(x.A.filter(u => x.d(u).at !== d.at), '중급강화', 3); }
    dualBonus(x, '빛'); },
  M03280: x => { const n = hu(x).filter(d => d.aff === '네크로멘서').length, u = bornN(x, '섀도우멘서'); if (!u) return; if (n) keep(x, [u], { ap: n, hp: n });
    if (gn(x, x.me, '불사의주문')) { const h = x.st(u, 'hp'), e = hi(x.B); if (e) mod(x, [e], { ap: -h, hp: -h }); addGrave(x, x.me, '섀도우멘서', 5); } },
  M03284: x => { if (x.only(d => d.race === '비스트')) for (const u of x.A.slice(0, 2)) { const name = u.lv >= 1 && u.lv <= 3 ? '사자의가죽' : u.lv >= 4 && u.lv <= 6 ? '미라쥐젬' : null; if (name) x.equip(u, x.idOf(name, 'I')); }
    if (cut(x, x.me, d => d.n === '괴수협공' || d.n === '괴수포효', 1)) { const h = x.me.hand.find(c => c && (d => d.t === 'U' && d.race === '비스트' && (c.lvOv ?? d.lv) >= 2)(x.card(c))); if (h) x.setHand(x.me, x.me.hand.indexOf(h), newHandCard(x, '포가튼', 'U')); } },
  M03286: x => { const m = x.magics(x.foe)[0]; if (!m) return; const n = Math.floor(x.nlen(x.card(m.card)) / 2); if (x.back(x.me, '망각의숲') < n) return; swapL(x, x.me, d => d.n === '망각의숲', '묘지', n); x.morphTo(m, x.idOf('라이프드레인', 'M')); },
  M03287: x => { const h = slot1(x); const hn = h && x.card(h).n, name = hn === '헬크로스' ? '불꽃의자매' : hn === '드래곤브레스' ? '프라티누스' : '더블파이어';
    const i = x.me.hand.findIndex(Boolean); if (i >= 0) x.setHand(x.me, i, newHandCard(x, name)); x.make('더블파이어', 'next', 1); },
  M03288: x => { if (x.back(x.me, '바닷속풍경') < 2) return; for (let n = 2, i = x.me.back.length - 1; i >= 0 && n > 0; i--) if (x.me.back[i].id === 'L00013') { x.me.grave.push(...x.me.back.splice(i, 1)); n--; } x.newLand(x.me, '여신의설산'); const a = x.A.find(u => u.lv >= 3); if (!a) return;
    if (['티니아', '케이티'].includes(x.d(a).n)) x.equip(a, x.idOf('해룡의구슬', 'I')); else x.morphTo(a, idU(x, '티니아', 'N')); },
  M03290: x => { const h = x.me.hand.find(c => c && (d => d.t === 'I' && d.at === '금속')(x.card(c))); if (h) x.setHand(x.me, x.me.hand.indexOf(h), newHandCard(x, '뫼비우스의띠', 'I'));
    const c = top(x, x.me, d => d.t === 'U' && d.at === '금속'); if (c && born(x, c.id, 'last')) takeGrave(x.me, c); },
  M03294: x => { if (x.turn < 13) addGrave(x, x.me, '묘지', 4); else if (x.turn === 13) { for (let i = 0; i < 4; i++) x.newLand(x.me, '묘지'); } else for (let i = 0; i < 4; i++) x.give(x.me, '묘지'); },
  M03298: x => { const n = Math.floor(x.turn / 10) % 10 + 1;
    if (!x.foe.grave.some(c => x.card(c).t === 'I')) { const id = x.idOf('코끼리전투탑', 'I'); for (let i = 0; i < n; i++) x.foe.grave.push({ ...x.cardAt(id, 3) }); return; }
    for (let i = 0; i < n; i++) { const c = top(x, x.foe, d => d.t === 'I'); if (!c || !x.addHand(x.me, x.cardAt(c.id, c.lvOv ?? x.card(c).lv, true))) break; takeGrave(x.foe, c); } },
  M03301: x => { const e = x.B.find(u => u.item && x.card(u.item).n === '송편'); let dead = false; if (e) { x.kill([e]); dead = !x.live(e); }
    const id = x.idOf('송편', 'I'); for (const P of [x.me, x.foe]) { const u = fieldOf(P).filter(v => !v.item).at(-1); if (u) x.equip(u, id); }
    if (x.handEmpty(x.me) >= 3) x.me.deck.unshift(lvCard(x, 'M03301', x.srcLv() + (dead ? 1 : 0))); },
  M03302: x => { const a = x.A.find(u => u.lv >= 2); if (a) x.morph([a], '달토끼'); const id = x.idOf('소원의달', 'L'); for (const P of [x.me, x.foe]) if (P.back[0]) P.back[0].id = id; resync(x); },
  M03306: x => { if (!x.onlyField(d => d.aff === '레인져') || !x.A.length) return; const a = x.A[0], e = hi(x.B, u => x.st(u, 'hp')); if (!e) return; const gap = Math.abs(a.lv - e.lv); x.vanish([a, e]);
    if (gap <= 2) x.give(x.me, '가을의물든숲'); },
  M03309: x => { const f = x.foe.hand.filter(c => c && x.card(c).t === 'U').at(-1), m = x.me.hand.find(c => c && x.card(c).t === 'U');
    if (!x.only(d => d.aff === '가드') || !f || !m) { x.me.nextSoul.a.빛 = (x.me.nextSoul.a.빛 || 0) + 1; x.me.nextSoul.t += 1; return; }
    const i = x.me.hand.indexOf(m), j = x.foe.hand.indexOf(f), mine = { ...f, affOv: '가드' }, theirs = m, up = x.handUp(f); mine.costOv = { a: {}, t: f.lvOv ?? x.card(f).lv }; x.setHandUp(mine, up); const n = x.nlen(x.card(f));
    x.setHand(x.me, i, mine); x.setHand(x.foe, j, theirs); if (n) mod(x, x.A.filter(u => x.d(u).aff === '가드').slice(0, 2), { ap: n, hp: n }); },
  M03318: x => { const e = x.B[2], few = x.B.length <= 2; if (e) x.morph([e], '데스애쉬'); if (few) { const u = born(x, idU(x, '뱀파이어헌터'), 'last'); if (u) x.equip(u, x.idOf('저주의검', 'I')); } },
  M03328: x => { if (x.back(x.me, '동물의휴식처') < 2) return; const L = x.B.slice(0, 3), lv = x.srcLv(); if (!L.length) return; x.hp(L, lv + 1); if (L.every(x.live)) magicAt(x, '괴롭힘', 'last', { lv, stun: true }); },
  M03330: x => { const f = x.foe.hand.find(Boolean), m = x.me.hand.find(Boolean); if (!f || !m) return; const lv = c => (x.card(c).t === 'L' ? 0 : c.lvOv ?? x.card(c).lv ?? 0);
    if (lv(f) % 2 === lv(m) % 2) { const e = hi(x.B, u => x.st(u, 'hp')); if (e) x.morph([e], '이오'); } else bornN(x, '주피테르'); },
  M03346: x => { const n = 8 - x.A.filter(u => x.d(u).at === '암흑').length, klz = x.onlyField(d => d.aff === '클레제스츄악') && x.A.length > 0; const e = x.B.find(u => u.lv === n); if (e) x.vanish([e]);
    if (!klz) return; const t = x.B.find(u => x.live(u) && u.lv <= n && u.lv >= 2), a = x.A[0]; if (!t) return; const id = t.card.id, at = a.slot; x.vanish([t]); if (x.live(t)) return; x.morphTo(a, id); x.me.field[at].affOv = '클레제스츄악'; },
  M03354: x => { const e = x.B.find(u => u.lv <= 2); if (e) x.morphTo(e, x.idOf('장난의대가', 'M'));
    const L = x.A.filter(u => ['드레스업시온', '드레스업리온'].includes(x.d(u).n)); if (L.some(u => x.d(u).n === '드레스업시온') && L.some(u => x.d(u).n === '드레스업리온')) { x.kill([L.at(-1)]); bornN(x, '퓨전익스트림', 'last'); } },
  M03366: x => { const a = x.A.find(u => x.has(u, '라이즈업')); if (!a) return; const union = x.onlyField(d => d.aff === '연합국'), at = a.slot, was = x.d(a).n === '루세르리에';
    x.morph([a], was ? '변신레이나' : '루세르리에'); const u = x.me.field[at]; if (!was) x.status([u], '라이즈업', 7); if (union) x.status([u], '하급스트랭스', 7); },
  M03369: x => { const u = bornN(x, '펭귄산타'); if (u) x.equip(u, x.idOf('산타의썰매', 'I'));
    const i = x.me.hand.findIndex(Boolean), hn = i >= 0 && x.card(x.me.hand[i]).n, to = hn === '성탄절선물' ? '마법눈사람' : hn === '마법눈덩이' ? '눈사람여왕' : null;
    if (to) { const id = x.idOf(to); x.setHand(x.me, i, x.cardAt(id, x.S.cards[id].lv, true)); }
    const h = x.me.hand.find(c => c && ['U', 'I'].includes(x.card(c).t)); if (h) Object.assign(h, (({ lvOv, lvPerm, costOv }) => ({ lvOv, lvPerm, costOv }))(x.cardAt(h.id, Math.max(0, (h.lvOv ?? x.card(h).lv) - 2))), { lvPerm: true }); },
  M03370: x => { const e = x.B[0]; if (!e) return; const n = x.hand(x.foe).length; if (n) x.hp([e], n); const need = Math.max(0, n - 1); if (!n || gv(x, x.me, d => d.t === 'U' && d.at === '암흑').length < need) return;
    cut(x, x.me, d => d.t === 'U' && d.at === '암흑', need); x.addHand(x.me, { id: 'M03370', k: x.S.uid++, made: true }); },
  M03373: x => { const a = x.A[0], e = x.B[0]; if (a && e && a.lv === e.lv) { x.me.nextSoul.a.불 = (x.me.nextSoul.a.불 || 0) + 4; x.me.nextSoul.t += 4; } else regen(x, 'M03373', x.srcLv()); },
  M03375: x => { if (x.A.filter(u => x.d(u).race === '슬라임').length < 2) return; const e = hi(x.B, u => x.d(u).dp || 0); if (!e) return; e.raceOv = '슬라임';
    const u = born(x, e.card.id, 'last'); if (u) u.raceOv = '슬라임'; stN(x, x.A.filter(v => x.d(v).race === '슬라임'), 2, '하급저주', 2); },
  M03376: x => { const [a, b] = x.A; if (!a || !b) return;
    if (x.d(a).n === x.d(b).n) { const item = b.item?.id, v = { ap: x.st(b, 'ap') + 1, hp: x.st(b, 'hp') + 1, dp: x.raw(b, 'dp') }; const u = born(x, b.card.id, 'last'); if (!u) return; if (item) x.equip(u, item);
      keep(x, [u], { ap: v.ap - x.st(u, 'ap'), hp: v.hp - x.st(u, 'hp') }); return; }
    const e = x.B[0], n = x.handEmpty(x.foe); if (e && n) x.set([e], { ap: x.part(e, 'ap', n, Math.floor), hp: Math.floor(x.st(e, 'hp') / n) }); },
  M03384: x => { const L = x.foe.back.at(-1); if (!L) return; const len = x.nlen(x.card(L)); for (const s of [len, 6 - len]) { const c = s > 0 && x.foe.hand[s - 1]; if (c) { x.foe.hand[s - 1] = null; x.foe.grave.push(c); } }
    L.id = x.idOf('균열의경계', 'L'); resync(x); },
  M03392: x => { const h = x.me.hand.find(Boolean); if (!h) return; { unhand(x.me, h); x.me.grave.push(h); } const a = x.A[0]; if (!a) return;
    const c = gv(x, x.me, d => d.t === 'U' && d.aff === '촉나라').reverse().reduce((m, v) => !m || x.card(v).lv > x.card(m).lv ? v : m, null); if (!c) return; const at = a.slot; x.morphTo(a, c.id); takeGrave(x.me, c);
    const n = x.up(x.me.field[at]); if (n) mod(x, fieldOf(x.me).filter(u => x.d(u).aff === '촉나라'), { ap: n, hp: n }); },
  M03394: x => { const n = x.A.filter(u => x.d(u).aff === '촉나라').length, f = u => x.raw(u, 'ap') + x.raw(u, 'dp') + x.st(u, 'hp'), e = hi(x.B.filter(u => u.item), f);
    if (e && x.ilv(e) <= n) { const item = e.item.id, u = born(x, e.card.id, 'last'); if (u) { x.equip(u, item); return; } }
    const t = hi(x.B.filter(u => !u.item), f); if (t) x.equip(t, x.idOf('서촉지형도', 'I')); },
  M03395: x => { const h = x.foe.hand.find(c => c && x.card(c).t === 'U'); if (!h) return; const lv = h.lvOv ?? x.card(h).lv; x.setHand(x.foe, x.foe.hand.indexOf(h), newHandCard(x, '가려진하늘', 'L'));
    const n = Math.min(10, lv + HF(x).filter(d => d.aff === '촉나라').length); x.dmg(x.B.slice(0, 1), n, 'DP→HP'); },
  M03397: x => { const h = slot1(x); if (!h || !['일기당천', '초절무쌍', '미인연환지계'].includes(x.card(h).n)) return; x.me.hand[0] = null; x.me.grave.push(h);
    const n = HF(x).filter(d => d.aff === '군웅').length; if (n) x.make('일기당천', 'next', n); },
  M03412: x => { const d = c => x.card(c), h = x.me.hand.find(c => c && d(c).t === 'U' && d(c).dp < 15 && (c.lvOv ?? d(c).lv) === 1); if (!h) return; const n = x.handEmpty(x.foe); let k = 0;
    for (let i = 0; i < n; i++) if (born(x, h.id, 'last')) k++; if (k >= 3) x.me.life = Math.max(Math.min(1, x.me.life), x.me.life - 1); },
  M03418: x => { const h = x.me.hand.find(c => c && x.card(c).t === 'U'); if (!h) return; x.setHand(x.me, x.me.hand.indexOf(h), newHandCard(x, '용사의심장', 'I')); const n = hu(x).length + x.A.length;
    const u = bornN(x, '골든미믹', 'last'); if (u) { setBase(u, { ap: n, hp: n }); u.ncs = true; u.atOv = '없음'; } },
  M03419: x => { const colored = l => low({ cost: x.card(l).prod }), L = hi(x.me.back, colored); if (!L) return; const c = colored(L), ne = prodNeu(x.card(L)); x.dropLands(x.me, l => l === L, 1);
    const id = idU(x, '섀도우'), count = ne ? ne + 1 : 2; for (let i = 0; i < count; i++) { const u = born(x, id); if (!u) break; const add = Math.min(3, c); if (add) keep(x, [u], { ap: add }); u.ncs = true; u.atOv = '없음'; } },
  M03430: x => { const a = x.A[0]; if (a && cut(x, x.me, d => d.n === '저주과수확', 1)) { x.equip(a, x.idOf('저주과', 'I')); if (a.item) a.mods.push({ s: 'hp', d: 2, until: 'equip', src: a.item.id }); }
    if (cut(x, x.me, d => d.n === '타락한아낙', 1)) { const h = x.foe.hand.find(c => c && x.card(c).n !== '저주과'); if (h) x.setHand(x.foe, x.foe.hand.indexOf(h), newHandCard(x, '저주과', 'I')); x.me.life += 1; } },
  M03431: x => { if (x.only(d => d.aff === '루나틱')) { const L = x.A.filter(u => !u.kills).slice(0, 2); for (const u of L) u.kills = 1; x.status(L, '광폭화', 3); }
    if (cut(x, x.me, d => d.n === '버닝문', 1)) { const i = x.me.hand.findIndex(Boolean); if (i >= 0) x.setHand(x.me, i, newHandCard(x, '붉은달', 'M')); } },
  M03435: x => { if (!x.A.length || !x.only(d => d.aff === '레인져')) return; const L = x.me.back.shift(); if (!L) return; x.me.deck.unshift(L); resync(x); const n = x.card(L).n;
    if (n === '가을의물든숲') x.status(x.A, '숲잠입', 3); else if (n === '동물의휴식처') { const u = bornN(x, '흑표범', 'last'); if (u) u.affOv = '레인져'; }
    else { const c = top(x, x.me, d => d.t === 'M' && d.aff === '레인져'); if (c && x.addHand(x.me, c)) takeGrave(x.me, c); } },
  M03436: x => { if (x.magics(x.me).length) return; bornN(x, '정글보아뱀', 'last'); const L = fieldOf(x.me); if (L.length && L.every(u => x.skill(u).split('/').includes('치명공격'))) keep(x, L, { ap: 2, hp: 1 }); },
  M03443: x => { const lv = x.srcLv(); x.pool(x.B, lv * 2, 'HP'); if (lv >= 3) return; const h = [x.hand(x.me).length, x.hand(x.foe).length, x.handEmpty(x.me), x.handEmpty(x.foe)];
    const f = [x.me.field.filter(Boolean).length + x.selfOut(), x.foe.field.filter(Boolean).length, x.empty(x.me) - x.selfOut(), x.empty(x.foe)]; const k = [...h, ...f].filter(v => v === 4).length;
    if (k === 2) x.me.deck.unshift(lvCard(x, 'M03443', lv + 1)); else if (k >= 3) regen(x, 'M03443', lv + 1); },
  M03445: x => { const names = ['폭풍우', '폭풍중의항해']; if (!(x.hand(x.me).some(d => names.includes(d.n)) || x.magics(x.me).some(m => names.includes(x.card(m.card).n)) || gv(x, x.me, d => names.includes(d.n)).length)) return;
    const n = x.empty(x.me) + x.empty(x.foe), es = x.B; x.hp([...x.A, ...x.B], n); if (es.length && es.every(x.live)) x.newLand(x.me, '파도지대'); },
  M03449: x => { const n = sum(x.magics(x.me).filter(m => x.card(m.card).at === '빛'), m => m.lv), few = sum(x.A, u => u.lv) <= 7; x.hp(x.B, n);
    if (few) for (const m of x.magics(x.me)) x.morphTo(m, x.idOf('신의외침', 'M')); else x.kill(x.magics(x.me)); },
  M03451: x => { const k = x.me.deck.length + x.hand(x.me).length; if (k > 13) return; const id = idU(x, '다크조커', 'A'), plus = k === 13;
    const u = born(x, id); if (u && plus) keep(x, [u], { ap: 2, hp: 2 });
    x.addHand(x.me, { id, k: x.S.uid++, made: true, ...(plus ? { hm: [{ s: 'ap', d: 2, perm: true }, { s: 'hp', d: 2, perm: true }] } : {}) }); },
  M03455: x => { const h = x.me.hand.find(c => c && x.card(c).t === 'I'); if (!h) return; let n = h.lvOv ?? x.card(h).lv; x.setHand(x.me, x.me.hand.indexOf(h), newHandCard(x, '적진교란', 'M'));
    if (n <= 6) n += Math.ceil(n / 2); x.pool(x.B, n, 'HP'); },
  M03456: x => { const t = P => sum(P.back, l => Math.max(0, prodNeu(x.card(l))));
    if (t(x.foe) > t(x.me)) { const L = hi(x.foe.back, l => prodNeu(x.card(l))); x.dropLands(x.foe, l => l === L, 1); } else bornN(x, '골든미믹', 'last'); },
  M03465: x => { const id = x.idOf('에르티마엘', 'U'), dp = c => x.card(c).dp || 0;
    const f = hi(x.foe.field.filter(Boolean), m => dp(m.card)); let was = null; if (f) { was = f.kind === 'M' ? f.slot : null; x.morphTo(f, id); }
    const h = hi(x.foe.hand.filter(Boolean), dp); if (h) x.setHand(x.foe, x.foe.hand.indexOf(h), newHandCard(x, '에르티마엘', 'U'));
    x.land(x.me); },
  M03471: x => { if (!x.pureSoul('대지') || !x.empty(x.me)) return; const rune = x.idOf('켄의룬', 'I');
    const one = () => { const u = bornN(x, '스톤핸드'); if (u) x.equip(u, rune); };
    const h = slot1(x), extra = h && ['M', 'I', 'E'].includes(x.card(h).t); one(); if (extra) { x.setHand(x.me, 0, x.cardAt(rune, x.S.cards[rune].lv, true)); one(); }
    const a = x.hand(x.me)[0], b = x.hand(x.foe)[0]; if (a && b && (a.lv || 0) % 2 === (b.lv || 0) % 2) x.hero('어스소울'); },
  M03475: x => { const a = x.A[0]; if (!a) return; const water = d => d.t === 'M' && d.at === '물', n = Math.min(3, gv(x, x.me, water).length), at = a.slot;
    x.morphTo(a, idU(x, '일루젼이터')); if (n) keep(x, [x.me.field[at]], { ap: n, hp: n }); cut(x, x.me, water, n); swapL(x, x.me, d => d.n !== '심해', '심해'); },
  M03478: x => { const h = x.me.hand.find(c => c && x.card(c).t === 'U'); if (!h) return; const d = x.card(h), lv = h.lvOv ?? d.lv; let n = Math.ceil((d.up || 0) / 2);
    x.setHand(x.me, x.me.hand.indexOf(h), newHandCard(x, '황혼의광야', 'L')); if (lv >= 2 && d.race === '놀') n = 3;
    const ids = [idU(x, '대지의예언자', 'A'), idU(x, '놀시커'), idU(x, '놀자폭병')].slice(0, n); for (const id of ids.reverse()) born(x, id); },
  M03483: x => { const a = x.A.find(u => x.d(u).at === '숲'); if (!a) return; const n = Math.min(2, Math.ceil(x.st(a, 'hp') / 2)), m = HF(x).filter(d => (d.sk || '').split('/').includes('치명공격')).length, L = [];
    for (let i = 0; i < n; i++) { const u = bornN(x, '킬러비', 'last'); if (u) L.push(u); }
    for (const u of L.slice().reverse().slice(0, m)) x.equip(u, x.idOf('거목의뿌리', 'I')); },
  M03484: x => { if (!cut(x, x.me, d => d.n === '부유방패', 1)) return; const u = born(x, idU(x, '베테랑솔져', 'C'), 'last'); if (u) x.equip(u, x.idOf('타워실드', 'I'));
    for (const h of x.foe.hand.filter(Boolean)) if (x.card(h).t === 'U') h.gsk = { name: '일반공격', rows: [], atk: true, left: Infinity, src: null };
    grantP(x, x.B, '일반공격'); },
  M03487: x => { const had = x.A.some(u => x.d(u).n === '저승사자'), L = [...x.A, ...x.B], before = L.map(u => x.st(u, 'hp')); x.hp(L, 1);
    const n = L.reduce((s, u, i) => s + Math.max(0, before[i] - (x.live(u) ? x.st(u, 'hp') : 0)), 0), on = had && !x.attacking();
    if (on) x.B.slice(0, 3).forEach((u, i) => x.hp([u], i + 1));
    const u = born(x, idU(x, '저승사자'), 'last', { stun: !on }); if (u && n) setBase(u, { ap: n, hp: n }); },
  M03488: x => { const e = hi(x.B, u => x.st(u, 'hp')); if (e) { const at = e.slot; x.morph([e], '적룡'); const u = x.foe.field[at]; u.acted = false; x.toBack([u]); } x.give(x.me, '도깨비불'); },
  M03490: x => { const e = x.B.at(-1), n = x.me.soul.a.숲 || 0; if (!e || !n) return; const len = x.len(e), lv = e.lv, sy = symNow(e, 'hp'); x.dmg([e], n, 'AP→DP→HP'); if (x.live(e) || sy === '★' || sy === '▲') return;
    const t = x.foe.field.find(v => v && v !== e && v.kind === 'U' && x.live(v) && (x.len(v) === len || v.lv === lv)); if (!t) return; const at = t.slot; x.morphTo(t, x.idOf('나무꾼', 'U')); const u = x.foe.field[at]; u.acted = false; x.toBack([u]); },
  M03492: x => { const one = HF(x).some(d => x.nlen(d) === 1), n = Math.ceil(x.handEmpty(x.me) / 2); for (let i = 0; i < n; i++) { const u = bornN(x, '지령'); if (u) x.status([u], '코인증여', 1); }
    if (one) x.give(x.me, '놈'); },
  M03493: x => { const e = hi(x.B.filter(u => u.lv <= 6)); if (e) x.morph([e], '신선'); const a = hi(x.A); if (a) { const n = x.up(a), at = a.slot; x.morph([a], '신선'); if (n) keep(x, [x.me.field[at]], { ap: n, hp: n }); }
    const k = x.back(x.me, '곤륜'); if (k) keep(x, fieldOf(x.me).filter(u => x.d(u).n === '신선').slice(0, k), { ap: 1, hp: 1 }); },
  M03496: x => { const f = x.A.filter(u => x.skill(u).split('/').includes('화염공격')).length, g = x.A.filter(u => x.skill(u).split('/').includes('광분공격')).length;
    for (const [n, sk, spec] of [[f, '화염공격', { ap: 3 }], [g, '광분공격', { hp: 1 }]]) for (let i = 0; i < n; i++) { const u = bornN(x, '파이어래빗'); if (!u) break; grantP(x, [u], sk); keep(x, [u], spec); } },
  M03498: x => { const n = x.A.filter(u => x.d(u).aff === '미스트캐슬').length; if (n) x.status(x.B.slice(0, n), '프리즈', 1);
    const k = cut(x, x.me, d => d.t === 'U' && d.aff === '미스트캐슬', 5); const a = x.A.at(-1); if (!a) return; const at = a.slot, b = Math.ceil(k / 2);
    x.morphTo(a, idU(x, '시비숍', 'S')); if (b) keep(x, [x.me.field[at]], { ap: b, hp: b }); },
  M03500: x => { if (!x.A.some(u => x.d(u).race === '호드')) return; const mine = [...x.A], horde = mine.filter(u => x.d(u).race === '호드'); x.vanish(mine);
    const k = horde.filter(u => !x.live(u)).length, es = x.B.slice(0, k); x.vanish(es); const n = [...mine, ...es].filter(u => !x.live(u)).length;
    const u = bornN(x, '오우거치프', 'last'); if (u && n) x.status([u], '광폭화', n); },
  M03511: x => { const n = Math.min(x.A.length, x.B.length) * 2; if (n) x.pool(x.B, n, 'HP'); const a = x.A.at(-1); if (!a || a.lv < 2) return; const at = a.slot, k = Math.floor(x.back(x.me, '죽음의보루') / 2);
    x.morph([a], '라바좀비'); if (k) keep(x, [x.me.field[at]], { ap: k, hp: k }); },
  M03518: x => { const zero = l => x.card(l).lp === 0; if (x.foe.back.some(zero)) return x.dropLands(x.foe, zero, 1); const i = x.me.hand.findIndex(Boolean); if (i >= 0) x.setHand(x.me, i, x.cardAt(x.idOf('달토끼', 'U'), 1, true)); },
  M03522: x => { const a = x.A.find(u => x.d(u).race === '뮤턴트'); if (!a) return; const card = a.card; if (x.handEmpty(x.me)) { x.toHand([a]); if (x.live(a)) return; upSoul(x, card); } else { const at = x.d(a).at, k = { ...x.colors(a) }; if (a.lv < 10) { k[at] = (k[at] || 0) + 1; a.soulOv = { a: k, t: a.lv + 1 }; a.lv++; } }
    x.make('청홍의불꽃', 'next', 1); x.make('괴력발산', 'next', 1); },
  M03527: x => { const n = HF(x).filter(d => d.aff === '가드').length, L = []; for (let i = 0; i < n; i++) { const u = bornN(x, '세인트가디언', 'last'); if (u) L.push(u); } if (L.length <= 2) x.status(L, '중급생명회복', 2); },
  M03535: x => { const i = x.me.hand.findIndex(Boolean); if (i < 0) return; const id = x.idOf('이르베브', 'U'), h0 = x.me.hand[i], m = Math.min(3, (h0.lvOv ?? x.card(h0).lv ?? 0) + 1); x.setHand(x.me, i, x.cardAt(id, 2, true));
    const L = x.B.slice(0, m); /* 교체되기 전 카드의 레벨 + 1 */ x.hp(L, 2); x.set(L, { dp: 0 }); x.symbol(L, 'dp=▼0'); },
  M03540: x => { x.status(x.A.filter(u => x.eq(u, '장비')), '만취', 1); x.status(x.B, '만취', 4); const n = [...x.A, ...x.B].filter(u => x.has(u, '만취')).length;
    const c = gv(x, x.me, d => d.t === 'U' && d.at === '금속' && d.lv <= n).reverse().reduce((m, v) => !m || x.card(v).lv > x.card(m).lv ? v : m, null); if (!c) return;
    const u = born(x, c.id, 'last', { stun: true }); if (u) { takeGrave(x.me, c); x.status([u], '만취', 1); } },
  M03117: x => { const L = x.me.hand.filter(c => c && (x.card(c).t === 'I' || (x.card(c).t === 'U' && x.card(c).race === '엔젤'))), k = L.length;
    for (const c of L) { unhand(x.me, c); x.me.grave.push(c); } const n = x.back(x.me, '성당내부') + k; if (n) x.hp(x.B, n); if (k >= 2) born(x, idU(x, '람히르', 'N'), 'last'); },
  M03127: x => { swapL(x, x.me, d => d.n === '심해', '물의근원지'); swapL(x, x.me, d => d.n !== '물의근원지' && d.n !== '심해', '심해');
    const marine = d => d.t === 'U' && d.race === '마린', a = x.A.filter(u => marine(x.d(u))).length + x.back(x.me, '심해'); if (a) mod(x, x.B.slice(0, 3), { ap: -a });
    const b = x.hand(x.me).filter(marine).length + x.back(x.me, '물의근원지'); if (b) x.hp(x.B.slice(0, 3), b); },
  M03132: x => { const a = x.A.find(u => x.d(u).aff === '레인져'), e = x.B.at(-1); if (a && e) { x.hp([e], a.lv + x.back(x.me, '가을의물든숲')); if (x.live(e)) e.acted = true; }
    swapL(x, x.me, d => d.n === '요정의도시', '가을의물든숲'); },
  M03134: x => { if (!x.only(d => d.aff === '리빙')) return; const h = x.me.hand.find(c => c && x.card(c).t === 'U'); if (!h) return; const s = x.base(x.card(h));
    x.setHand(x.me, x.me.hand.indexOf(h), newHandCard(x, '리빙어택', 'M')); const es = x.B; if (es[0]) x.hp([es[0]], s.dp + s.hp); if (es[1]) x.hp([es[1]], s.ap); },
  M03144: x => { if (!x.pureSoul('물')) return; const lv = x.srcLv(), n = lv + x.empty(x.me) + x.empty(x.foe); x.pool(x.B, n, 'DP→HP'); if (!x.mu(x.foe) && lv === 4) magicAt(x, '안개의공허함', 'last', { lv: 3, stun: true }); },
  M03152: x => { const a = x.A.find(u => x.d(u).aff === '루나틱'); if (!a) return; const at = a.slot; x.morphTo(a, idU(x, a.lv % 2 ? '메이의수호병' : '메사의수호병')); const u = x.me.field[at]; u.affOv = '루나틱';
    for (const e of x.B.slice(0, Math.ceil(u.lv / 2))) { const n = x.coins(e); if (n) mod(x, [e], { ap: -n, hp: -n }); } },
  M03156: x => { const cats = x.A.filter(u => x.d(u).race === '캣'); if (!cats.length) return; const m = x.magics(x.foe)[0];
    if (m && m.lv % 2 !== cats.length % 2) { for (let i = 0; i < x.foe.hand.length; i++) if (x.foe.hand[i]) x.setHand(x.foe, i, x.cardAt(x.idOf('카투칸', 'U'), 2, true)); }
    else keep(x, [cats[0]], { ap: 1, dp: 1, hp: 1 }); },
  M03159: x => { if (!x.A.some(u => x.d(u).aff === '샌드')) return; const id = x.idOf('샌드스토커', 'U'); for (let k = x.handEmpty(x.me) - 1; k > 0; k--) x.addHand(x.me, { id, k: x.S.uid++, made: true });
    const n = x.hand(x.me).filter(d => d.n === '샌드스토커').length + Math.ceil(x.A.filter(u => x.d(u).n === '샌드스토커').length / 2); if (n) mod(x, x.B, { ap: -n, hp: -n }); },
  M03162: x => { const L = x.A.filter(u => x.d(u).aff === '나이트'); if (!L.length) return; for (const u of L.slice(0, 2)) if (u.coin.ap && u.coin.ap.op !== '-') u.coin = { ...u.coin, ap: { ...u.coin.ap, per: u.coin.ap.per + 1 } };
    resync(x); if (!gn(x, x.me, '비상')) addGrave(x, x.me, '비상', 2); },
  M03165: x => { if (!x.pureSoul('암흑')) return; const m = x.discard(x.me, d => d.t === 'M'); if (!m) return; const e = x.B.find(u => symKeys.reduce((n, k) => n + x.raw(u, k), 0) >= 9);
    if (e) x.morph([e], '아포칼리움'); const lv = Math.floor((m.lv || 0) / 2); if (lv) magicAt(x, '데스스웜', 'next', { lv }); },
  M03168: x => { if (!x.pureSoul('숲') || !x.A.length) return; const k = new Set(x.A.map(x.kind)).size, lv = x.srcLv(); mod(x, x.B.slice(0, x.A.length), { ap: -k, hp: -k }); if (k >= 3 && lv < 5) magicAt(x, '침입자발견', 'last', { lv: lv + 1, stun: true }); },
  M03177: x => { if (!hasDual(x)) return; const c = castCost(x), n = Math.max(0, c.t - Object.values(c.a || {}).reduce((a, b) => a + b, 0)), es = x.B, k = es.length;
    if (n && k) keep(x, [...new Set([es[0], es.at(-1)])], { hp: -n });
    if (!x.ncsCast() && (k === 3 || k === 4)) { const m = magicAt(x, '스러지는불길', 'next', { stun: k === 3 }); if (m) m.card = x.cardAt(m.card.id, m.lv, true); } dualBonus(x, '불'); },
  M03185: x => { const u = x.foe.field.find(Boolean); if (!u) return; const dual = x.A.some(v => isDual(x.card(v.card)) || (v.item && isDual(x.card(v.item))));
    const card = u.card, mine = dual && u.kind === 'U' && u.lv <= 3, P = mine ? x.me : x.foe; if (!x.handEmpty(P)) return;
    if (u.kind === 'U' && !mine) return x.toHand([u]);
    x.foe.field[u.slot] = null; if (u.item) x.foe.grave.push(u.item); x.addHand(P, mine ? x.cardAt(card.id, u.lv, true) : card); resync(x); },
  M03189: x => { const c = gv(x, x.me, d => d.t === 'U').reverse().find(v => !v.ncs && !(v.costOv && !Object.values(v.costOv.a || {}).some(n => n > 0))); if (!c) return;
    if (x.me.back.filter(l => x.card(l).at !== '없음').length < Math.floor((c.lvOv ?? x.card(c).lv) / 2)) return;
    const dual = x.A.some(v => isDual(x.card(v.card)) || (v.item && isDual(x.card(v.item)))), u = born(x, c.id, 'next', { stun: !dual }); if (!u) return; takeGrave(x.me, c);
    const n = x.B.length; if (dual && n) keep(x, [u], { ap: n, hp: n }); swapL(x, x.me, d => d.at !== '없음', '가뭄든황무지', Math.floor(u.lv / 2)); },
  M03191: x => { const e = x.handEmpty(x.me), names = e >= 4 ? ['파이어애로우', '집중공격', '포스애로우'] : e >= 2 ? ['파이어애로우', '집중공격'] : e === 1 ? ['파이어애로우'] : [];
    for (const n of names) magicAt(x, n, 'next'); const a = x.me.back.at(-1), b = x.foe.back.at(-1), lv = x.srcLv();
    if (!x.ncsCast() && a && b && x.len({ card: a }) + x.len({ card: b }) >= 11 && !x.me.hand[0]) x.setHand(x.me, 0, { ...x.cardAt('M03191', lv, true), tmOv: '방어' }); },
  M03196: x => { const h = slot1(x) || x.me.hand.find(Boolean); if (!h) return; const item = x.card(h).t === 'I'; x.setHand(x.me, x.me.hand.indexOf(h), newHandCard(x, '크로스보우병', 'U'));
    for (let i = 0; i < (item ? 3 : 2); i++) magicAt(x, item ? '육탄전' : '궁수지원', 'next'); },
  M03199: x => { if (!cut(x, x.me, d => d.n === '숲속의대피처' || d.n === '자폭공격', 1)) return; for (const u of x.A.filter(v => x.eq(v, '야수'))) { const n = u.lv <= 4 ? 2 : 3; keep(x, [u], { ap: n, hp: n }); }
    x.me.deck.unshift(newHandCard(x, x.me.hand[0] ? '자폭공격' : '숲속의대피처', 'M')); },
  M03202: x => { if (x.me.back.filter(l => x.card(l).n.includes('죽음')).length < 2) return; swapL(x, x.me, d => d.n.includes('죽음'), '묘지', 2); const n = x.turn % 10, e = x.B[0]; let dead = false; if (e && n) { x.dmg([e], n, 'AP→DP→HP'); dead = !x.live(e); }
    const u = bornN(x, '스컬스웜'); if (u && !dead) x.status([u], '광폭화', Infinity); (x.foe.hero || []).shift(); },
  M03220: x => { const m = x.magics(x.foe).find(v => v.lv <= 3); if (!m) { born(x, idU(x, '정글안내자', 'C'), 'last', { stun: true }); return; }
    const c = m.card.costOv || x.card(m.card).cost || { a: {} }, n = Object.values(c.a || {}).reduce((a, b) => a + b, 0) + 1; x.kill([m]); mod(x, x.A.filter(u => x.d(u).at === '숲'), { ap: n }); },
  M03232: x => { const h = x.me.hand.find(c => c && x.card(c).t === 'U' && x.card(c).aff === '다크로어'); if (!h) return; const u = born(x, h.id, 'last'); if (!u) return; unhand(x.me, h);
    const c = top(x, x.me, d => d.t === 'U' && d.aff === '다크로어' && d.lv <= u.lv); if (c && x.handEmpty(x.me)) { takeGrave(x.me, c); x.addHand(x.me, c); } },
  M03233: x => { if (!x.onlyField(d => d.aff === '연합국')) return; const a = x.A[0], n = a.lv + 1, at = a.slot; x.morph([a], '메테오'); mod(x, x.A.filter(u => u.slot > at && !down(x, u)).slice(0, 2), { ap: n, hp: n });
    const k = cut(x, x.me, d => d.n === '엘문도' && d.t === 'M', 99); x.me.nextSoul.t += k; },
  M03237: x => { const P = HF(x); if (!mostOf(P, d => d.aff === '연합국')) return; const c = gv(x, x.me, d => d.t === 'U' && d.aff === '연합국').reduce((m, v) => !m || x.card(v).lv > x.card(m).lv ? v : m, null); if (!c) return;
    const u = born(x, c.id, 'last'); if (!u) return; takeGrave(x.me, c); if (x.d(u).n !== '갓트') return; const v = hi(x.A.filter(w => w !== u && w.acted && x.d(w).aff === '연합국')); if (v) { mod(x, [v], { ap: 2 }); v.acted = false; } },
  M03239: x => { const e = x.B[1]; if (!e) return; const lv = e.lv, all = x.only(d => d.aff === '크룩스교국'); x.toDeck([e]); if (x.live(e)) return;
    const h = x.me.hand.find(c => c && x.card(c).t === 'U' && x.card(c).aff === '크룩스교국' && (c.lvOv ?? x.card(c).lv) <= lv + (all ? 3 : 0)); if (h && born(x, h.id, 'last')) unhand(x.me, h); },
  M03241: x => { if (!HF(x).some(d => d.aff === '다크로어')) return;
    if (x.only(d => d.aff === '다크로어')) { const L = x.B.filter(u => x.raw(u, 'ap') >= 3); x.symbol(L, 'ap=▼'); for (let i = 0; i < L.length; i++) bornN(x, '다섯번째별', 'last'); }
    const h = x.me.hand.find(c => c && ['M', 'E'].includes(x.card(c).t) && x.card(c).aff === '다크로어' && (c.lvOv ?? x.card(c).lv) > 2); if (h) x.setHand(x.me, x.me.hand.indexOf(h), x.cardAt(h.id, (h.lvOv ?? x.card(h).lv) - 1)); },
  M03243: x => { const n = x.A.filter(u => x.d(u).aff === '연합국').length, L = x.B.slice(0, n); for (const e of L) { if (e.lv % 2) x.morph([e], '글라시에'); else e.acted = true; }
    const k = cut(x, x.me, d => d.n === '리니아의세계' && d.t === 'M', 99); x.me.nextSoul.t += k; },
  M03245: x => { if (!x.A.length) return; const h = hi(x.foe.hand.filter(Boolean), c => c.lvOv ?? x.card(c).lv); if (!h) return; const n = h.lvOv ?? x.card(h).lv, nec = x.onlyField(d => d.aff === '네크로멘서');
    x.setHand(x.foe, x.foe.hand.indexOf(h), x.cardAt(x.idOf('하울링피어', 'M'), 1, true)); const mine = x.A.slice(0, 2), es = x.B.slice(0, 2);
    x.dmg(mine, nec ? Math.floor(n / 2) : n, 'DP→HP'); x.dmg(es, n, 'DP→HP'); },
  M03247: x => { if (!x.A.length) return; if (x.onlyField(d => d.aff === '로그') && x.B.length) x.dmg(x.B.slice(-1), x.st(x.A.at(-1), 'ap') + 1, 'DP→HP');
    if (cut(x, x.me, d => d.n === '극적인탈출', 1)) { const u = bornN(x, '릭시아'); if (u) u.lv = 1; } },
  M03250: x => { const P = HF(x); if (!P.length || !P.every(d => d.aff === '파이레트' || d.aff === '세일러')) return; const flag = x.A.some(u => ['흑해의해적', '해룡', '검은바다의용', '길탄'].includes(x.d(u).n));
    const ids = [idU(x, '해적단원', 'A') || idU(x, '해적단원'), idU(x, '블루맨'), idU(x, '해적포수')], n = x.B.length, L = [];
    for (let i = 0; i < n; i++) { const u = born(x, ids[i % 3], 'empty'); if (u) L.push(u); } if (flag) for (const u of L) x.equip(u, x.idOf('해적선깃발', 'I')); },
  M03251: x => { if (!HF(x).length) return; const all = x.only(d => d.race === '플랜트'), forest = d => d.t === 'L' && d.at === '숲';
    if (gv(x, x.me, forest).length >= 4) { const n = cut(x, x.me, forest, 4), u = bornN(x, '손드트리'); if (u) keep(x, [u], { ap: n, hp: n }); }
    if (all && cut(x, x.me, d => d.n === '번창하는숲', 1)) { x.addHand(x.me, newHandCard(x, '장생수', 'U')); bornN(x, '장생수', 'empty'); } },
  M03255: x => { const L = x.A.filter(u => x.d(u).aff === '사막왕국'); if (!L.length) return; const lvs = L.map(u => [u, u.lv]); x.toDeck(L); const n = sum(lvs.filter(([u]) => !x.live(u)), p => p[1]); const es = x.B; x.pool(es, n + 2, 'HP');
    const k = Math.min(2, es.filter(e => !x.live(e)).length); for (let i = 0; i < k; i++) bornN(x, '낙타창병'); },
  M03259: x => { const k = x.A.filter(u => /화염공격|광분공격/.test(x.skill(u))).length; if (!k) return; x.hp(x.B.slice(0, k + 1), 4); cut(x, x.me, d => d.n === '퓨리라이드', 2); bornN(x, '우르로키스'); },
  M03260: x => { const n = Math.min(2, x.B.filter(u => u.st?.some(s => s.name.endsWith('빙결'))).length); const h = slot1(x), plus = h && ['스노우더스트', '아이스프레셔'].includes(x.card(h).n);
    for (let i = 0; i < n; i++) { const u = born(x, x.idOf('윈드메이커', 'U')); if (!u) continue; u.lv = 2; u.soulOv = { a: { 물: 2 }, t: 2 }; if (plus) x.equip(u, x.idOf('아쿠아마린', 'I')); } },
  M03262: x => { if (!x.A.length) return; const k = Math.floor(HF(x).filter(d => d.aff === '블라토브').length / 2), n = x.turn % 10; if (k && n) x.dmg(x.B.slice(0, k), n, 'DP→HP'); if (n === 4) regen(x, 'M03262', x.srcLv()); },
  M03169: x => { if (!x.pureSoul('금속')) return; const h = slot1(x); if (!h) return; const t = x.card(h).t, beast = () => x.A.find(u => !u.item && x.eq(u, '야수'));
    if (t === 'U') { unhand(x.me, h); x.me.grave.push(h); const u = beast(); if (u) x.equip(u, x.idOf('투석기', 'I')); }
    else if (t === 'I') { x.setHand(x.me, 0, { id: idU(x, '속공의광부', 'N'), k: x.S.uid++, made: true }); const u = beast(); if (u) x.equip(u, x.idOf('코끼리전투탑', 'I')); } },
  M03205: x => { const n = Math.ceil((x.S.opt.backfield - x.me.back.length) / 2), L = []; if (!n) return; for (let i = 0; i < n; i++) { const u = born(x, idU(x, '휩머슈룸맨'), 'empty'); if (u) L.push(u); }
    const need = x.empty(x.foe), mush = d => d.t === 'U' && d.race === '머슈룸';
    if (L.length <= 2 && gv(x, x.me, mush).length >= need) { cut(x, x.me, mush, need); for (const u of L) x.equip(u, x.idOf('거대말벌침', 'I')); } (x.foe.hero || []).shift(); },
  M03801: x => { const k = HF(x).length; if (k) x.pool([...x.B].reverse().slice(0, k), Math.min(10, k * 2), 'HP'); if (fieldOf(x.foe).length) { const u = bornN(x, '배합술사', 'last'); if (u) grantP(x, [u], '기술간파'); }
    swapTop(x, '수상한향신료'); },
  M03803: x => { const L = [...hu(x), ...x.hand(x.foe).filter(d => d.t === 'U'), ...x.A.map(x.d), ...x.B.map(x.d)], k = new Set(L.map(d => [...(d.eq || [])].sort().join())).size; if (!k) return;
    x.set(x.B, { ap: u => x.part(u, 'ap', k, Math.floor), hp: u => Math.floor(x.st(u, 'hp') / k) }); const u = bornN(x, '거북요리사', 'last'); if (!u) return; setBase(u, { ap: k, dp: 1, hp: k }); u.lv = k; u.soulOv = { a: { 물: k }, t: k }; },
  M03804: x => { const n = new Set([...x.hand(x.me).map(d => d.t), ...x.me.field.filter(Boolean).map(v => x.card(v.card).t), ...(x.selfOut() ? ['M'] : [])]).size; if (!n) return; mod(x, x.A, { ap: n, hp: n });
    const k = Math.min(x.handEmpty(x.me), x.empty(x.me)), id = idU(x, '신록의무녀'); for (let i = 0; i < k; i++) { born(x, id, 'empty'); x.addHand(x.me, { id, k: x.S.uid++, made: true }); } },
  M03807: x => { const L = [...x.hand(x.me), ...x.me.field.filter(Boolean).map(v => x.card(v.card)), ...(x.selfOut() ? [{ ...x.card(x.src), lv: x.srcLv() }] : [])].filter(d => d.t !== 'L'), g = new Map(); for (const d of L) g.set(d.lv, (g.get(d.lv) || 0) + 1); if (!g.size) return;
    const [lv, c] = [...g.entries()].sort((a, b) => b[1] - a[1] || b[0] - a[0])[0], n = Math.min(12, lv * c); x.pool(x.B.slice(0, g.size), n, 'HP');
    if (n < 12) { const u = bornN(x, '은혜의신관', 'last'); setBase(u, { ap: 12 - n, hp: 12 - n }); } swapTop(x, '은혜의기운'); },
  M03815: x => { const c = x.back(x.me, '만월의밤'); if (!c) return; const e = x.foe.field.find(v => v && v.lv % 2 === c % 2 && v.lv <= 6); if (e) x.kill([e]); if (!e || x.live(e)) x.newLand(x.me, '만월의밤'); addGrave(x, x.me, '흐르는달', 1); },
  M03823: x => { const f = d => d.t === 'U' && d.at === '불' && d.lv === 1, n = Math.min(6, x.A.filter(u => f(x.d(u))).length + gv(x, x.me, f).length); if (n) x.pool(x.B, n, 'HP');
    for (const c of gv(x, x.me, f).reverse().slice(0, 2)) if (x.handEmpty(x.me)) { takeGrave(x.me, c); x.addHand(x.me, c); } },
  M03824: x => { const water = d => d.t === 'U' && d.at === '물', n = HF(x).filter(water).length; if (!n) return; const e = hi(x.B.filter(u => u.lv <= n)); if (e) x.set([e], { ap: u => x.part(u, 'ap', n, Math.floor), dp: u => x.part(u, 'dp', n, Math.floor), hp: u => Math.floor(x.st(u, 'hp') / n) });
    const a = lo(x.A.filter(u => water(x.d(u)))); if (a) mod(x, [a], { ap: x.st(a, 'ap'), hp: x.st(a, 'hp') }); },
  M03829: x => { const n = sum(x.A.slice(0, 2), u => (u.soulOv || x.d(u).cost)?.a?.암흑 || 0); if (n) mod(x, x.B.slice(0, 2), { ap: -n, dp: -n }); const a = n && lo(x.A.filter(u => x.d(u).at === '암흑')); if (a) mod(x, [a], { ap: 2, hp: 2 }); seed(x); },
  M03830: x => { const f = d => d.t === 'U' && d.at === '불' && d.lv === 1, L = gv(x, x.me, f), n = Math.min(6, L.length); if (n) x.pool(x.B, n, 'DP→HP'); if (L.length && x.handEmpty(x.me)) { takeGrave(x.me, L.at(-1)); x.addHand(x.me, L.at(-1)); } seed(x); },
  M03831: x => { const water = d => d.t === 'U' && d.at === '물', n = HF(x).filter(water).length, f = x.A.filter(u => water(x.d(u))).length; if (!f) return; const e = hi(x.B.filter(u => u.lv <= n)); if (e) x.set([e], { ap: u => x.part(u, 'ap', f, Math.floor), hp: u => Math.floor(x.st(u, 'hp') / f) });
    const a = lo(x.A.filter(u => water(x.d(u)))); mod(x, [a], { ap: x.st(a, 'ap'), hp: x.st(a, 'hp') }); },
  M03832: x => { const n = x.B.length; if (!n) return; const L = x.A.filter(u => x.d(u).at === '숲').slice(0, Math.min(3, n)); if (!L.length) return; mod(x, L, { ap: n, hp: n }); x.symbol(L, 'ap=▲');
    const h = lo(x.me.hand.filter(c => c && x.card(c).t === 'U' && x.card(c).at === '숲'), c => c.lvOv ?? x.card(c).lv); if (h) h.hm = [...(h.hm || []), { s: 'dp', d: L.length, perm: true }]; },
  M03834: x => { const a = lo(x.A.filter(u => x.d(u).at === '대지')), e = lo(x.B); if (!a || !e) return; const va = symKeys.map(k => x.raw(a, k)), ve = symKeys.map(k => x.raw(e, k)), sa = x.skill(a), se = x.skill(e);
    keep(x, [a], Object.fromEntries(symKeys.map((k, i) => [k, ve[i] - va[i]]))); keep(x, [e], Object.fromEntries(symKeys.map((k, i) => [k, va[i] - ve[i]]))); if (sa !== se) { grantP(x, [a], se); grantP(x, [e], sa); }
    mod(x, x.B.slice(0, 1), { dp: -(a.lv + e.lv) }); seed(x); },
  M03835: x => { const light = x.A.filter(u => x.d(u).at === '빛'); for (const u of light.filter(v => !x.up(v))) { const n = x.colored(u); mod(x, [u], { ap: n, hp: n }); } for (const u of light) u.upd = (u.upd || 0) - 1; seed(x); },
  M03836: x => { const a = x.A[0]; if (!a) return; const name = x.attrKinds() >= 2 ? '드래곤브레스' : x.pureSoul('불') ? '파이어실드' : null; if (!name) return;
    const m = x.magics(x.foe).find(v => v.lv <= x.raw(a, 'ap')); if (m) x.morphTo(m, x.idOf(name, 'M')); },
  M03841: x => { const t = x.A.find(u => x.d(u).aff === '트윙클'), o = x.A.find(u => x.d(u).aff !== '트윙클'), n = (t ? x.st(t, 'ap') : 0) + (o ? x.st(o, 'ap') : 0); if (n) x.pool(x.B.slice(0, 2), n, 'DP→HP'); magicAt(x, '트윙클포스', 'last', { stun: true }); },
  M03844: x => { const n = HF(x).filter(d => d.race === '드래곤').length, L = x.B.slice(0, n), t = L.find(u => x.skill(u) === '일반공격'); if (t) x.kill([t]);
    const rest = L.filter(u => u !== t); grantP(x, rest, '일반공격'); for (let i = 0; i < rest.length; i++) x.give(x.me, '드래곤브레스'); },
  M03845: x => { const f = d => d.aff === '아르슬만', L = [...x.hand(x.me), ...x.me.field.filter(Boolean).map(v => x.card(v.card))].filter(f); if (!L.length) return; const n = sum(L, d => d.lv || 0);
    const c = gv(x, x.foe, d => d.t === 'U' && d.lv <= n).reduce((m, v) => !m || x.card(v).lv > x.card(m).lv ? v : m, null); if (!c) return; const u = born(x, c.id, 'last'); if (!u) return; takeGrave(x.foe, c);
    const k = x.colored(u); if (k) mod(x, fieldOf(x.me), { ap: k, hp: k }); },
  M03846: x => { const frogs = x.A.filter(u => x.d(u).race === '프로그'); if (!frogs.length) return; const es = x.B, t = frogs.length === 1 ? es.slice(0, 1) : [...new Set([es[0], es.at(-1)])].filter(Boolean); x.morph(t, '마법개구리');
    let k = t.length; const m = x.hand(x.me).filter(d => d.t === 'M' && (d.race === '프로그' || d.aff === '프로그')).length, id = x.idOf('마법개구리', 'U'); let i = 0;
    for (let s = 0; s < x.foe.hand.length && i < m; s++) { const c = x.foe.hand[s]; if (c && x.card(c).t === 'M') { x.setHand(x.foe, s, { id, k: x.S.uid++, made: true }); i++; k++; } } if (k) mod(x, [frogs[0]], { ap: k, hp: k }); },
  M03853: x => { const fm = x.magics(x.foe), hm = x.foe.hand.filter(c => c && x.card(c).t === 'M'), n = fm.length + hm.length; if (!n) return;
    const all = [...fm.map(m => ({ lv: m.lv, m, card: m.card })), ...hm.map(c => ({ lv: c.lvOv ?? x.card(c).lv, card: c }))]; magicAt(x, '매직트랙커', 'last', { lv: n, stun: true });
    const p = lo(all, v => v.lv); if (x.handEmpty(x.me)) { if (p.m) x.foe.field[p.m.slot] = null; else unhand(x.foe, p.card); x.addHand(x.me, x.cardAt(p.card.id, p.lv, true)); resync(x); }
    const d = Math.min(6, sum(x.magics(x.me), m => m.lv)); if (d) x.dmg(x.B.slice(0, p.lv), d, 'DP→HP'); },
  M03854: x => { const fm = x.magics(x.foe), hm = x.foe.hand.filter(c => c && x.card(c).t === 'M'), n = fm.length + hm.length; if (!n) return; const s = sum(fm, m => m.lv) + sum(hm, c => c.lvOv ?? x.card(c).lv);
    const t = magicAt(x, '매직트랙커', 'last', { lv: n, stun: true }); const e = hi(x.foe.field.filter(v => v && v.lv <= s)); if (!e) return; const k = e.lv + (t ? t.lv : 0); x.morphTo(e, x.idOf('파이어애로우', 'M')); x.pool(x.B, k, 'HP'); },
  M03859: x => { const lvs = [...x.magics(x.foe).map(m => m.lv), ...x.foe.hand.filter(c => c && x.card(c).t === 'M').map(c => c.lvOv ?? x.card(c).lv)], n = lvs.length;
    const t = magicAt(x, '매직트랙커', 'last', { lv: n || 2, stun: true }); if (n) x.hp(x.B.slice(0, n), Math.max(...lvs) + (t ? t.lv : 0)); },
  M03861: x => { const ids = ['베리', '괴도산타', '산타걸', '퓨리산타', '블러드산타'].map(n => idU(x, n, 'N') || idU(x, n)); let mine = null; const l0 = fieldOf(x.me).at(-1), was0 = !!l0 && (l0.affOv || x.d(l0).aff) === '산타클로스';   // 원래 산타클로스였을 때만 양말
    for (const P of [x.me, x.foe]) { const u = fieldOf(P).at(-1); if (!u) continue; const at = u.slot; x.morphTo(u, ids[Math.min(5, Math.max(1, u.lv)) - 1]); if (P === x.me) mine = P.field[at]; }
    const santa = u => x.d(u).aff === '산타클로스', n = [...fieldOf(x.me), ...fieldOf(x.foe)].filter(santa).length; if (n) x.hp(fieldOf(x.foe).filter(u => !santa(u)), n);
    if (mine && x.live(mine) && was0 && santa(mine) && !mine.item) { x.equip(mine, x.idOf('성탄절양말', 'I')); if (mine.item) for (const s of ['ap', 'hp']) mine.mods.push({ s, d: 2, until: 'equip', src: mine.item.id }); } },
  M03569: x => { if (!x.onlyField(d => d.aff === '드루이드')) return; const L = x.me.back.find(l => { const d = x.card(l); return d.at === '숲' && d.n !== '푸른초원'; }); if (!L) return; const par = x.len({ card: L }) % 2;
    L.id = x.idOf('푸른초원', 'L'); resync(x); const t = x.foe.field.find(v => v && x.len(v) % 2 === par); if (!t) return; const n = Math.ceil(t.lv / 2); x.vanish([t]); if (n) keep(x, x.A.slice(0, 3), { ap: n, hp: n }); },
  M03570: x => { const h = x.me.hand.find(c => c && x.card(c).t === 'L'); if (!h) return; x.setHand(x.me, x.me.hand.indexOf(h), newHandCard(x, '킬러나이프', 'I'));
    const u = x.A.find(v => !v.item); if (u) x.equip(u, x.idOf('킬러나이프', 'I')); const c = x.me.hand.find(c => c && ['방어진구축', '출진대기'].includes(x.card(c).n)); if (c) magicAt(x, x.card(c).n, 'next'); },
  M03571: x => { const P = HF(x), a = x.A[0]; if (!a || !mostOf(P, d => d.aff === '샌드')) return; const up = x.up(a), at = a.slot, n = Math.min(3, up + Math.ceil(x.B.length / 2));
    x.morphTo(a, idU(x, '샌드클라우드')); keep(x, [x.me.field[at]], { hp: 3 }); if (n) mod(x, x.B, { ap: -n, hp: -n }); },
  M03572: x => { if (x.attacking()) return; const named = d => d.n.includes('평화선언'), L = x.me.field.filter(v => v && named(x.card(v.card))); let k = 0;
    for (const v of L) { const at = v.slot; x.morphTo(v, idU(x, '신성한조력자', 'S')); if (x.me.field[at] !== v) k++; }
    for (let i = 0; i < x.me.hand.length; i++) if (x.me.hand[i]) { x.setHand(x.me, i, newHandCard(x, '대신관', 'U')); k++; }
    if (!k) return; for (const e of x.B.slice(-k)) e.acted = true; x.kill(x.foe.field.filter(Boolean).slice(0, Math.ceil(k / 2))); },
  M03574: x => { const P = HF(x); if (!mostOf(P, d => d.race === '아티팩트')) return; const n = Math.min(8, x.mu(x.me) + x.A.filter(u => x.d(u).race === '아티팩트').length);
    const u = born(x, idU(x, '혼자남은친구'), 'last', { stun: true }); if (!u) return; setBase(u, { ap: n, hp: n }); grantP(x, [u], '트라이브어택'); const k = u.slot + 1; mod(x, x.B.slice(0, 2), { ap: -k, hp: -k }); },
  M03575: x => { const P = HF(x); if (!mostOf(P, d => d.race === '데몬')) return; x.newLand(x.me, '불지옥'); x.newLand(x.foe, '불지옥');
    const a = Math.ceil(x.me.back.length / 2), b = x.mu(x.me), t = x.B.find(e => e.lv === a), s = x.B.find(e => e.lv === b && e !== t); x.kill([t, s].filter(Boolean)); },
  M03576: x => { if (!x.A.length || !x.only(d => d.aff === '위자드')) return; const L = x.me.hand.filter(c => c && x.card(c).t === 'U' && x.card(c).aff === '위자드'); const h = lo(L, x.handUp); if (!h) return;
    const u = born(x, h.id, 'next'); if (!u) return; unhand(x.me, h); x.hp(x.B.slice(0, 2), x.up(u) + 1); },
  M03581: x => { const h = slot1(x), fm = x.magics(x.foe)[0];
    if (!h) { const u = x.foe.field.find(Boolean); if (!u || !x.handEmpty(x.foe)) return; if (u.kind === 'U') return x.toHand([u]); x.foe.field[u.slot] = null; x.addHand(x.foe, u.card); return resync(x); }
    const src = fm ? fm.card : x.foe.hand.find(c => c && x.card(c).t === 'M'); if (!src) return; const lv = fm ? fm.lv : src.lvOv ?? x.card(src).lv; x.setHand(x.me, 0, x.cardAt(src.id, Math.max(1, lv - 1), true)); },
  M03588: x => { const m = x.magics(x.me).find(v => x.card(v.card).n === '콥스컨스트럭'), h = x.me.hand.find(c => c && x.card(c).n === '콥스컨스트럭');
    if (m) m.acted = true; else if (h) x.setHand(x.me, x.me.hand.indexOf(h), newHandCard(x, '저주신상', 'I')); else return;
    for (let i = 0; i < 2; i++) { const u = born(x, idU(x, '좀비'), 'last'); if (u) x.status([u], '고갈', 2); } },
  M03590: x => { const L = x.A.filter(u => x.d(u).race === '일루젼').slice(0, 2); for (const s of L.slice().reverse()) { const u = born(x, s.card.id, 'next'); if (u) grantP(x, [u], '자폭공격'); } },
  M03593: x => { const P = HF(x); if (!mostOf(P, d => d.aff === '샌드', true)) return; const id = x.idOf('모래지옥', 'M');
    for (const i of [0, 1]) if (x.me.hand[i]) x.setHand(x.me, i, { ...lvCard(x, id, 1), tmOv: '공방' });
    const n = Math.min(20, x.me.back.length + x.foe.back.length + 5); x.pool(x.B, n, 'AP→DP→HP'); },
  M03597: x => { const ice = d => d.n === '얼음꽃', n = x.me.hand.filter(c => c && ice(x.card(c))).length + x.me.hand.filter(c => c?.gear && x.S.cards[c.gear]?.n === '얼음꽃').length + x.A.filter(u => u.item && ice(x.card(u.item))).length + gv(x, x.me, ice).length + 4;
    x.hp(x.B.slice(0, 1), n); if (x.handEmpty(x.me) && cut(x, x.me, ice, 1) && !x.ncsCast()) toMyHand(x, '아쿠아웨이브', x.srcLv(), { ncs: true }); },
  M03601: x => { const rune = d => d.n === '세인트룬', count = () => x.me.hand.filter(c => c && rune(x.card(c))).length + gv(x, x.me, rune).length, id = x.idOf('세인트룬', 'I');
    const L = x.A.filter(u => !u.item).slice(0, Math.min(2, count() + 1)); for (const u of L) x.equip(u, id); const k = L.filter(u => u.item).length; for (const e of x.B.slice(0, k)) e.acted = true;
    const m = Math.min(2, Math.ceil(count() / 2)); if (m) x.morph(x.B.slice(0, m), '순수한영혼'); },
  M03602: x => { if (x.attacking()) return; const orbs = ['암흑의구슬', '불의구슬', '물의구슬', '숲의구슬', '금속의구슬', '대지의구슬', '빛의구슬'];
    const have = new Set([...x.hand(x.me).map(d => d.n), ...x.A.filter(u => u.item).map(u => x.card(u.item).n), ...gv(x, x.me, () => true).map(c => x.card(c).n)]); if (!orbs.every(n => have.has(n))) return;
    x.vanish(x.B); x.kill(x.magics(x.foe)); x.me.grave = x.me.grave.filter(c => c === x.src); bornN(x, '프리즘드래곤', 'last'); },
  M03606: x => { const n = HF(x).filter(d => d.race === '스켈톤').length; if (n) mod(x, x.B.slice(0, 1), { ap: -n, hp: -n }); const k = cut(x, x.me, d => d.n === '스켈톤스크림', 99);
    for (let i = 0; i < Math.min(2, k); i++) regen(x, 'M03606', x.srcLv()); },
  M03608: x => { const names = ['블레이즈스탭', '정령의화염', '퓨리라이드', '화염의용술사', '버닝래빗', '불새의둥지', '불의노래', '퓨리파이어샷'], h = x.me.hand.find(c => c && names.includes(x.card(c).n)); if (!h) return;
    const n = Math.min(8, (h.lvOv ?? x.card(h).lv) * 2); x.hp(x.B.slice(0, 3), n); x.setHand(x.me, x.me.hand.indexOf(h), newHandCard(x, '폭탄화살', 'I')); },
  M03612: x => { if (!x.A.some(u => x.d(u).race === '엘프')) return; const h = slot1(x), extra = h && x.card(h).t === 'M' && x.card(h).race === '엘프';
    if (extra) x.setHand(x.me, 0, newHandCard(x, '나뭇잎모자', 'I')); x.status([...x.A.filter(u => x.d(u).race === '엘프'), ...x.B.slice(0, 2)], '엘븐송', extra ? 3 : 2);
    addGrave(x, x.me, '이방인포획'); addGrave(x, x.me, '엘프의고향'); },
  M03613: x => { const n = HF(x).filter(d => d.aff === '칭고르').length, L = x.A.filter(u => x.d(u).aff === '칭고르'); if (n) mod(x, L, { hp: n }); grantP(x, L, '광분공격');
    if (slot1(x)) x.setHand(x.me, 0, newHandCard(x, '용병단진격', 'M')); },
  M03617: x => { const n = Math.min(30, sum(x.A.filter(u => x.d(u).aff === '프리스트'), u => x.st(u, 'hp'))); if (!n) return; x.pool(x.B, n, 'AP→DP→HP'); const id = x.idOf('바이블', 'I'); x.foe.deck.unshift(x.cardAt(id, x.S.cards[id].lv, true)); },
  M03620: x => { if (x.handEmpty(x.me)) { const id = x.idOf('꽃다발', 'I'); x.addHand(x.me, { id, k: x.S.uid++, made: true, costOv: { a: {}, t: x.S.cards[id].lv } }); } bornN(x, '플레임댄서'); },
  M03621: x => { const n = x.me.deck.length; if (n >= 40) magicAt(x, '풋풋한사랑', 'next'); else if (n >= 30) magicAt(x, '어버이은혜', 'next'); else if (n >= 20) bornN(x, '휴일의길단');
    else if (n >= 10) magicAt(x, '행복한기억', 'next'); else bornN(x, '살리만선생님'); },
  M03628: x => { if (x.attrKinds() > 1) return; const u = x.foe.field.find(Boolean); if (!u || !x.handEmpty(x.foe)) return; const lv = Math.min(10, u.lv + Math.max(0, x.me.lp)), magic = u.kind === 'M';
    x.foe.field[u.slot] = null; if (u.item) x.foe.grave.push(u.item); if (magic) x.addHand(x.foe, x.cardAt(u.card.id, lv)); else { const c = u.card, up = x.up(u) + lv - u.lv, k = { a: { ...x.colors(u) }, t: lv }; x.addHand(x.foe, c); c.costOv = k; c.lvOv = lv; c.lvPerm = true; x.setHandUp(c, up); } resync(x);
    if (magic) { const i = x.me.hand.findIndex(Boolean); if (i >= 0) x.setHand(x.me, i, newHandCard(x, '모래지옥', 'M')); } },
  M03630: x => { const lp = l => x.card(l).lp >= 1; x.dropLands(x.me, lp, 1); const L = x.foe.back.find(lp); if (!L) return; const n = x.len({ card: L }); x.dropLands(x.foe, lp, 1);
    for (let i = Math.ceil(x.B.length / 2); i > 0; i--) { const u = bornN(x, '데스클라우드'); if (u) setBase(u, { hp: Math.min(8, x.st(u, 'hp') + n) }); } },
  M03657: x => { const k = d => d.n === '카투칸', n = Math.min(6, x.foe.hand.filter(c => c && k(x.card(c))).length + x.B.filter(u => k(x.d(u))).length + gv(x, x.foe, k).length);
    if (n) mod(x, x.A.filter(u => x.d(u).race === '캣'), { ap: n, hp: n }); x.foe.deck.unshift(x.cardAt(x.idOf('카투칸', 'U'), 2, true)); },
  M03661: x => { const w = d => d.race === '라이칸스롭'; if (!x.only(w)) return; const c = gv(x, x.me, d => d.t === 'U' && w(d) && d.lv >= 5).reduce((m, v) => !m || x.card(v).lv >= x.card(m).lv ? v : m, null); if (!c) return;
    const u = born(x, c.id, 'next'); if (!u) return; takeGrave(x.me, c); if (x.d(u).n !== '라오스크') return; const n = Math.ceil(u.lv / 2); mod(x, x.B.slice(0, 1), { ap: -n, hp: -n }); },
  M03663: x => { const L = x.A.filter(u => x.d(u).race === '슬라임' && !u.item), id = x.idOf('아쿠아봄', 'I'); for (const u of L) { x.equip(u, id); if (u.item) x.addHand(x.me, { id: u.card.id, k: x.S.uid++, made: true }); } },
  M03664: x => { const n = Math.floor(HF(x).filter(d => d.race === '캣').length / 2); if (n) x.morph(x.B.slice(0, n), '카투칸'); },
  M03672: x => { if (!x.only(d => d.aff === '농트')) return; const e = x.B.at(-1); if (e) x.morphTo(e, x.idOf('스윗드러밍', 'M')); },
  M03673: x => { const n = x.A.filter(u => x.d(u).aff === '라티노반').length, id = x.idOf('먼지의도끼', 'I'); for (let i = 0; i < n; i++) x.foe.deck.unshift({ id, k: x.S.uid++, made: true });
    const k = x.foe.hand.filter(c => c && c.id === id).length + gv(x, x.foe, d => d.n === '먼지의도끼').length; if (k) mod(x, x.B.slice(0, 2), { ap: -k }); },
  M03676: x => { const z = d => d.race === '좀비', k = x.A.filter(u => z(x.d(u))).length; if (k) x.morph(x.B.slice(0, k), '좀비'); const m = x.B.length; if (m) x.morph(x.A.filter(u => z(x.d(u))).slice(0, m), '좀비'); },
  M03677: x => { const sk = d => d.t === 'U' && /화염공격|광분공격/.test(d.sk || ''), h = x.me.hand.find(c => c && sk(x.card(c))); if (!h) return; const d = x.card(h), lv = h.lvOv ?? d.lv; unhand(x.me, h); x.me.grave.push(h);
    if (d.sk.includes('화염공격')) { magicAt(x, '퓨리라이드', 'next'); magicAt(x, '퓨리라이드', 'next'); } else { mod(x, x.A, { hp: lv }); grantP(x, x.A, '광분공격'); } },
  M03678: x => { const s = u => x.d(u).race === '슬라임', L = x.A.filter(u => s(u) && u.item); let k = 0; for (const u of L) { x.breakItem(u); if (x.addHand(x.me, { id: u.card.id, k: x.S.uid++, made: true })) k++; }
    if (k) { const T2 = x.A.filter(s); x.status(T2, '상급강화', k); x.status(T2, '하급스트랭스', k); } },
  M03679: x => { if (!x.A.length || !x.onlyField(d => d.race === '프로그')) return; const n = x.A.length, to = x.idOf('마법개구리', 'U');
    for (const v of x.foe.field.filter(v => v && v.lv % 2 === n % 2)) x.morphTo(v, to); },
  M03685: x => { const f = d => d.n === '업화의계약서' || d.n === '계약의검', n = gv(x, x.me, f).length, L = x.B.slice(0, n); if (!L.length) return; x.morph(L, '지옥행인'); cut(x, x.me, f, L.length); },
  M03690: x => { const f = d => d.n === '황혼의검' || d.n === '여명의검', L = x.B.slice(0, gv(x, x.me, f).length); let k = 0; for (const e of L.slice().reverse()) if (born(x, e.card.id, 'next')) k++; if (k) cut(x, x.me, f, k); },
  M03709: x => { const n = x.A.filter(u => x.d(u).race === '애니멀').length; if (n) x.hp(x.B.slice(0, 1), n); if (x.empty(x.me) === x.mu(x.me)) magicAt(x, '죽창투척', 'last', { stun: true }); },
  M03714: x => { const h = x.me.hand.find(c => c && x.card(c).t === 'U' && x.card(c).race === '몬스터'); if (!h) return; const lv = h.lvOv ?? x.card(h).lv; unhand(x.me, h); x.me.grave.push(h);
    mod(x, x.A.filter(u => x.d(u).race === '몬스터').slice(0, 1), { ap: lv, hp: lv }); mod(x, x.B.slice(0, 1), { ap: -lv, hp: -lv }); if (lv <= 4) regen(x, 'M03714', x.srcLv()); },
  M03715: x => { const h = x.me.hand.find(c => c && x.card(c).aff === '뮬도다'); if (!h) return; unhand(x.me, h); x.me.grave.push(h);
    const c = gv(x, x.me, d => d.t === 'U' && d.aff === '뮬도다').reduce((m, v) => !m || x.card(v).lv > x.card(m).lv ? v : m, null); if (c && born(x, c.id, 'next')) takeGrave(x.me, c);
    const e = x.foe.hand.find(c => c && x.card(c).t === 'U' && x.card(c).sk === '일반공격'); if (e) { unhand(x.foe, e); x.foe.grave.push(e); } },
  M03719: x => { const P = HF(x), n = P.filter(d => d.race === '버드').length; const h = x.me.hand.find(c => c && x.card(c).t === 'U' && x.card(c).race === '버드'); if (!h) return;
    const u = born(x, h.id, 'next'); if (u) grantP(x, [u], '용맹공격'); const k = Math.floor(n / 2); if (k) mod(x, fieldOf(x.me).filter(v => x.d(v).race === '버드'), { ap: k, hp: k }); },
  M03720: x => { let n = 0; for (const a of [...x.A]) { if (!['스니치', '터스트', '게프'].includes(x.d(a).n)) continue; const e = x.B.find(v => v.lv >= a.lv); if (e) { x.morphTo(a, e.card.id); n++; } }   // 이름이 같은 유닛이 여럿이면 모두, 적은 겹쳐도 됨(원작 0x5dc7d0)
    for (const e of x.B.slice(0, n)) mod(x, [e], { ap: -Math.floor(x.st(e, 'ap') / 2) }); },
  M03728: x => { const m = d => d.race === '몬스터', n = HF(x).filter(d => m(d)).length; if (!x.A.some(u => m(x.d(u)))) return; mod(x, x.A.filter(u => m(x.d(u))).slice(0, 1), { ap: n, hp: n });   // 필드에 몬스터가 없으면 핸드도 안 바뀜(원작 0x5dd5c9)
    const h = slot1(x); if (h && x.card(h).t === 'U' && m(x.card(h))) { x.me.hand[0] = null; regen(x, 'M03728', x.srcLv()); } },
  M03730: x => { const P = HF(x); if (!mostOf(P, d => d.race === '캣')) return; const c = x.A.find(u => x.d(u).race === '캣'); if (!c) return; c.acted = true;
    const e = x.B.find(v => v.lv > c.lv); if (e) x.morph([e], '카투칸'); const o = fieldOf(x.foe).find(v => x.d(v).n !== '카투칸'); if (o) o.acted = true; },
  M03775: x => { const met = d => d.n === '메트'; if (x.attrKinds() > 1 || !(x.hand(x.me).some(met) || x.A.some(u => met(x.d(u))) || gv(x, x.me, met).length)) return; const a = lo(x.A.filter(u => !met(x.d(u)))); if (!a) return;
    const at = a.slot, lv = a.lv; x.morphTo(a, idU(x, '메트')); const n = Math.abs(x.me.field[at].lv - lv); if (n) mod(x, fieldOf(x.me), { ap: n, hp: n }); },
  M03777: x => { if (!x.A.some(u => ['첸', '제너', '크릭', '디컨'].includes(x.d(u).n))) return; const a = x.A.find(u => x.d(u).race === '폭염족'), c = top(x, x.me, d => d.n === '디컨' && d.t === 'U'); if (!a || !c) return;
    const at = a.slot, n = x.hand(x.me).filter(d => d.t === 'U' && d.race === '폭염족').length; x.morphTo(a, c.id); takeGrave(x.me, c); if (n) keep(x, [x.me.field[at]], { ap: n }); },
  M03797: x => { const lv = x.srcLv(); mod(x, x.A, { ap: lv }); x.give(x.me, '성화봉송'); },
  M03799: x => { const k = x.handEmpty(x.me), e = hi(x.B.filter(u => u.lv <= k)); if (e) x.morph([e], '마법개구리'); const a = lo(x.A); if (a) { const at = a.slot; x.morphTo(a, idU(x, '사케크리에')); grantP(x, [x.me.field[at]], '일반공격'); }
    const L = x.me.back.at(-1); if (!L) return; const h = { 암흑: '다크소울', 불: '파이어소울', 물: '워터소울', 숲: '포레스트소울', 금속: '메탈소울', 대지: '어스소울', 빛: '세인트소울' }[x.card(L).at]; if (h) x.hero(h); },
  M03800: x => { const h = x.hand(x.me), n = Math.min(9, sum(h, d => d.lv || 0)); if (h.length && n) x.pool(x.B.slice(0, h.length), n, 'DP→HP'); const k = Math.ceil(x.handEmpty(x.me) / 2); if (!k) return;
    const u = bornN(x, '메사', 'last'); if (u) { setBase(u, { ap: k, dp: 2, hp: k }); u.lv = k; } },
};
export default CARDS;
