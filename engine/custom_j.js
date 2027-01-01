import { stN } from './stn.js';
import { ST_YES, ST_NO } from './stshadow.js';
import { mostOf } from './most.js';
import { DEFSK } from './data/def-skills.js';
// J조: 마법(피해·능력치·상태·이동). import 없음 — custom.js에 그대로 병합 가능
const DEF_ONLY = k => DEFSK.has(k);
const P_ = {};
const K3 = ['ap', 'dp', 'hp'], PHYS = ['dp', 'hp'];
const all3 = (v, k = K3) => Object.fromEntries(k.map(s => [s, v]));
const AH = v => ({ ap: v, hp: v });
const sum = (a, f) => a.reduce((n, u) => n + f(u), 0);
const maxBy = (a, f) => a.reduce((m, u) => m === undefined || f(u) > f(m) ? u : m, undefined);
const minBy = (a, f) => a.reduce((m, u) => m === undefined || f(u) < f(m) ? u : m, undefined);
const half = n => Math.floor(n / 2), ceil2 = n => Math.ceil(n / 2);
const DEF_SK = new Set('착란의춤 광기확산 클로버 아이템전수 폴리모프아더 권능 침투확산 영력지뢰 기력보조 계승된힘 루돌프의소원 자이언트킬링 서먼데스애쉬 실드오오라 그린그로우 크로스카운트 랜드루인 워킹우드 서먼빅버드 무지개솔변환 코인플레임 에코카피 시체부활 블러드스윕 기술방어 기선제압 헌신방어 코인양도 컨슘 매혹능력 마스터콜링 증오능력 달부수기 펭귄탈출기술 불길한예감 유전자변이 예측방어 랜드스크림 포이즌더스트 주시능력 스포트라이트 중급코인양도 격노 튜터 클로버 하트 스페이드 핫윈드 얼라이디펜스 레이셜디펜스 커즈드밀 룬워드 사기증진 씰브레이커 코인디펜스 소울익스플로 장비압도 야수압도 주문압도 환상압도 환상폭발 네이밍디펜스 데스메모리 돌연변이확산 비기전수 리사이클매직 연합국의의지 망명 그림자폭발 블러드밤 기술제거 빙결의대지 절대의지배자 차원의틈 방어자세 아르슬만축제 강한격노 구원자의인장 에피소드링크 소녀의장난감 희생봉인 반격준비 영혼의사슬 강한헌신방어 소울번 영웅적위업 캣송 타임리커버 글리터윈드'.split(' '));
const atkSk = (x, u) => !['일반공격', '일반방어'].includes(x.skill(u)) && !DEF_SK.has(x.skill(u));
const defSk = (x, u) => DEF_SK.has(x.skill(u));
const special = (x, u) => !['일반공격', '일반방어'].includes(x.skill(u));

// ---- 필드·핸드 ----
const F = P => P.field.filter(u => u && u.kind === 'U');   // 지금 필드의 유닛
const cards = P => P.field.filter(Boolean);                 // 지금 필드의 카드(마법 포함)
const hc = P => P.hand.filter(Boolean);
const nid = (x, n, t) => { const r = x.idOf(n, t); if (!r) throw new Error('없는 카드 ' + n); return r; };
const is = (x, c, t) => x.card(c).t === t;
const cost = (x, c) => c.costOv || x.card(c).cost || { a: {}, t: x.card(c).lv || 0 };
const ys = (x, c) => Object.values(cost(x, c).a || {}).reduce((n, v) => n + v, 0);
const lvOf = (x, c) => c.lvOv ?? x.card(c).lv ?? 0;
const nameOf = (x, o) => x.card(o.card || o).n;
const ln = (x, o) => x.nlen(x.card(o.card || o));
const self = x => x.src?.id;

// ---- 능력치 (기간 표기 없음 = 그 턴만) ----
const add = (x, L, spec) => x.addT(L, spec, 'n_turns:1');
const perm = (x, L, spec) => x.addT(L, spec, 'permanent');
const floor0 = (k, n) => (k === 'hp' ? Math.max(0, n) : n);   // AP·DP는 음수 가능, HP만 0까지
function set(x, L, spec, p = false) {
  const plan = L.filter(x.live).map(u => [u, Object.entries(spec).map(([k, v]) => [k, floor0(k, typeof v === 'function' ? v(u) : v)])]);
  for (const [u, kv] of plan) { for (const [k, v] of kv) { u.mods.push({ s: k, set: v, until: p ? 'perm' : 'turn' }); if (k === 'hp') u.dmg = 0; if (k === 'ap') u.apDmg = 0; if (k === 'dp') u.dpDmg = 0; }
    if (x.st(u, 'hp') <= 0) x.kill([u]); }
}
function sym(x, L, keys, s, p = false) {
  for (const u of L) if (x.live(u)) for (const k of keys) { const v = x.raw(u, k); u.mods = u.mods.filter(m => m.s !== 'sym:' + k); u.mods.push({ s: 'sym:' + k, sym: s, v, until: p ? 'perm' : 'turn' }); }
}
function unsym(x, L, keys, syms, p = false) {
  for (const u of L) if (x.live(u)) for (const k of keys) { u.mods = u.mods.filter(m => !(m.s === 'sym:' + k && syms.includes(m.sym))); u.mods.push({ s: 'symrm:' + k, syms, until: p ? 'perm' : 'turn' }); }
}
const clearSt = (x, L) => { for (const u of L) if (x.live(u) && u.st?.length) { u.st = []; } };
const perUnit = (x, L, f) => { const plan = L.map(u => [u, f(u)]); for (const [u, n] of plan) if (n) add(x, [u], all3(n)); };
const upAdd = (x, u, n) => { const cur = x.up(u), nv = Math.max(0, cur + n); u.upd = (u.upd || 0) + nv - cur; };
const grantP = (x, L, name) => { for (const u of L) if (x.live(u)) { x.grant([u], name); if (u.gsk?.name === name) u.gsk.left = Infinity; } };
const canEq = (x, u, id) => { const a = x.d(u).eq, b = x.S.cards[id].eq; return !a || !b || a.includes('만능') || b.includes('만능') || b.some(k => a.includes(k)); };
// 아이템이 없는 유닛에게만 장착
const equip = (x, u, item) => { if (!u || !x.live(u) || u.item) return false; x.equip(u, x.S.cards[item] ? item : nid(x, item, 'I')); return true; };

// ---- 만들기·옮기기 ----
// name(이름 또는 유닛 ID)을 n장 만들고 새로 생긴 필드 객체를 돌려줌
function born(x, name, where = 'next', n = 1, stun = false, side = x.me.i) {
  const byId = x.S.cards[name], G = x.S.players[side].field, old = new Set(G);
  x.make(byId ? byId.n : name, where, n, false, side, byId && byId.t === 'U' ? name : undefined);
  const out = G.filter(o => o && !old.has(o)); if (stun) for (const o of out) o.acted = true;
  return out;
}
const freeSlot = (G, where) => { const i = where === 'last' ? G.findLastIndex(Boolean) + 1 : G.findIndex(o => !o); return i >= 0 && i < G.length && !G[i] ? i : -1; };
function relocate(x, u, side, slot, stun) {
  if (!x.live(u)) return false;
  const G = x.S.players[side].field; if (G[slot] && G[slot] !== u) return false;
  x.S.players[u.owner].field[u.slot] = null; G[slot] = u; u.slot = slot; u.owner = side; if (stun) u.acted = true;
  return true;
}
const moveTo = (x, u, side, where = 'last', stun = false) => { const i = freeSlot(x.S.players[side].field, where); return i >= 0 && relocate(x, u, side, i, stun); };
// 카드 객체(핸드·소각장)를 필드에 놓음
function put(x, c, where = 'next', stun = false, side = x.me.i) {
  const d = x.card(c); let [u] = born(x, d.t === 'U' ? c.id : d.n, where, 1, stun, side); if (!u) return null;
  u.card = c; u.lv = c.lvOv ?? d.lv ?? 0;
  if (u.kind === 'U') {
    if (c.lvOv != null && !c.lvPerm) u.lvBack = d.lv || 0;
    for (const m of c.hm || []) u.mods.push({ s: m.s, ...(m.set != null ? { set: m.set } : { d: m.d }), until: m.perm ? 'perm' : 'turn', src: 'hand' });
    if (c.gsk) u.gsk = { ...c.gsk };
  }
  return u;
}
// 핸드 카드 → 소각장
const toss = (x, P, c) => { const i = P.hand.indexOf(c); if (i < 0) return false; P.hand[i] = null; P.grave.push(c); return true; };
// 소각장 맨 위(끝)부터 n장 꺼냄(발동 중인 자신 제외)
function take(x, P, f, n = 1) { const out = []; for (let i = P.grave.length - 1; i >= 0 && out.length < n; i--) { const c = P.grave[i]; if (c !== x.src && f(x.card(c), c)) { out.push(c); P.grave.splice(i, 1); } } return out; }
const gc = (x, P, f = () => true) => P.grave.filter(c => c !== x.src && f(x.card(c), c));
const named = (...n) => d => n.includes(d.n);
// 핸드+필드에서 이름이 조건에 맞는 것 수
const hf = (x, P, f) => [...hc(P).map(c => x.card(c)), ...cards(P).map(o => x.card(o.card))].filter(f).length;
// 필드 객체를 주인 핸드가 아닌 side 핸드로. ncs = 무소울
function toHandOf(x, u, P, ncs) {
  if (!x.live(u) || x.handEmpty(P) < 1) return false;
  const O = x.S.players[u.owner], c = u.card; O.field[u.slot] = null; if (u.item) O.grave.push(u.item);
  if (ncs) c.costOv = { a: {}, t: cost(x, c).t };
  return x.addHand(P, c);
}
const nextSoul = (P, at, n) => { if (at) P.nextSoul.a[at] = Math.max(0, (P.nextSoul.a[at] || 0) + n); P.nextSoul.t += n; };
// 새 카드 객체(레벨 지정, ncs)
const mk = (x, id, lv, ncs) => x.cardAt(id, lv ?? (x.S.cards[id].lv || 0), ncs);
Object.assign(P_, {
  M02996: x => { const mg = d => d.t === 'M' && d.n.includes('터틀');
    const c = hc(x.me).find(c => { const d = x.card(c); return (d.t === 'I' && d.at === '물') || (mg(d) && lvOf(x, c) >= 2); }); if (!c) return;
    const d = x.card(c), isM = d.t === 'M'; toss(x, x.me, c); let it = isM ? '얼음창' : c.id;
    if (isM) { const L = [...hc(x.me).map(h => x.card(h)).filter(d => d.t === 'U'), ...F(x.me).map(u => x.d(u))]; if (L.length && L.every(d => d.race === '터틀')) it = '오션스피어'; }
    for (const u of born(x, '터틀파이터', 'next', 2)) equip(x, u, it); },
  M02997: x => { const [c] = take(x, x.me, named('범핑터틀')); if (!c || !x.B.length) return; x.status([...new Set([maxBy(x.B, u => u.lv), minBy(x.B, u => u.lv)])], '스턴', Infinity); },
  M03000: x => { const L = x.A.filter(u => x.d(u).race === '크리처'); if (!x.A.length) return;
    const H = hc(x.me).filter(c => is(x, c, 'U') && x.card(c).race === '크리처'); add(x, L, { ap: 1, hp: 2 });
    for (const c of H) c.hm = [...(c.hm || []), { s: 'ap', d: 1, perm: false }, { s: 'hp', d: 2, perm: false }];
    x.pool(x.B.slice(0, 2), 3 * (L.length + H.length)); },
  M03001: x => { const n = x.handEmpty(x.foe); for (const u of x.A.slice(0, 2)) { if (n) (x.d(u).race === '애니멀' ? perm : add)(x, [u], AH(n)); if (x.live(u)) u.raceOv = '크리처'; } },
  M03002: x => { const all = x.A.length > 0 && x.A.every(u => x.d(u).aff === '사막왕국');
    const soul = u => u.ncs ? cost(x, u.card).t : x.colored(u);
    perUnit(x, [], () => 0); for (const [u, n] of x.B.map(u => [u, Math.abs(soul(u) - x.up(u)) + 1 + (all ? 1 : 0)])) add(x, [u], AH(-n));
    if (all) add(x, x.A.filter(u => x.d(u).aff === '사막왕국'), { ap: 2 }); },
  M03003: x => { const n = hc(x.me).filter(c => x.card(c).n === '왕자의함정').length + gc(x, x.me, named('왕자의함정')).length + 1; x.hp(x.B.slice(0, 2), n); },
  M03005: x => { const L = x.A.slice(0, 2), had = L.some(u => x.d(u).aff === '빛바람용병단'); for (const u of L) u.affOv = '빛바람용병단'; x.status(L, '중급생명회복', 3); if (had) for (const u of L) equip(x, u, '홀리스피어'); },
  M03007: x => { const a = x.A[0]; if (!a) return; const n = x.len(a), T = x.B.filter(u => x.len(u) === n).slice(0, 2); x.kill(T); const k = half(T.filter(u => !x.live(u)).length); if (k) x.kill(F(x.me).slice(0, k)); },
  M03011: x => { const n = hc(x.me).length, t = cards(x.foe).find(o => o.lv === n); if (!t) return; x.kill([t]); if (t.kind === 'U' && x.live(t)) return; const last = F(x.foe).at(-1); if (last && n) x.hp([last], n); },
  M03012: x => { const A = x.B.filter(u => atkSk(x, u)), D = x.B.filter(u => defSk(x, u)); add(x, A, { ap: -2 }); sym(x, A, ['ap'], '▼'); add(x, D, { dp: -2, hp: -2 }); sym(x, D, PHYS, '▼'); },
  M03014: x => { const plain = u => x.skill(u) === '일반공격', n = x.A.filter(plain).length; if (!n) return;
    const L = x.B.slice(0, 2); add(x, L, AH(-(n + 1))); x.grant(L.filter(x.live), '일반공격');
    const c = hc(x.me).find(c => is(x, c, 'U') && (c.gsk?.name || x.card(c).sk || '일반공격') === '일반공격'); if (c) c.hm = [...(c.hm || []), { s: 'ap', d: n, perm: true }, { s: 'hp', d: n, perm: true }]; },
  M03015: x => { const L = x.B.filter(u => special(x, u)); for (const u of L) add(x, [u], { ap: -(u.slot + 1), dp: -(u.slot + 1) }); if (L.length === 4) { const t = F(x.foe).at(-1); if (t) x.kill([t]); } },
  M03018: x => { const ok = d => d.t === 'U' && d.at === '물' && (d.eq || []).includes('장비');
    const c = hc(x.me).find(c => ok(x.card(c))), a = x.A.find(u => x.d(u).at === '물' && x.eq(u, '장비')); if (!c && !a) return;
    let n = 0, peng = true; if (c) { const d = x.card(c); n += x.nlen(d); peng = d.race === '펭귄'; toss(x, x.me, c); }
    if (a) { const d = x.d(a); x.kill([a]); if (!x.live(a)) { n += x.nlen(d); peng = peng && d.race === '펭귄'; } }
    if (!n) return; const [u] = born(x, nid(x, '펭귄전함대', 'U'), 'last'); if (!u) return; const v = Math.min(8, n); set(x, [u], AH(v), true); if (peng) u.kills = 2; },
  M03020: x => { const L = x.A.filter(u => x.d(u).at === '숲' && x.eq(u, '야수')); if (L.length < 2) return; const hi = maxBy(L, u => u.lv), lo = minBy(L, u => u.lv); if (hi.lv === lo.lv) return; add(x, [lo], AH(hi.lv)); perm(x, [hi], AH(ceil2(lo.lv))); },
  M03026: x => { const neg = u => Math.max(0, ...K3.map(k => u.coin[k]?.op === '-' ? u.coin[k].n : 0));
    for (const [u, n] of x.B.map(u => [u, neg(u)])) if (n) x.hp([u], n);
    const k = F(x.foe).length; if (k) add(x, x.A.filter(u => K3.some(s => u.coin[s] && u.coin[s].op !== '-' && u.coin[s].n > 0)).slice(0, 2), AH(k)); },
  M03028: x => { const e = x.empty(x.me); if (!e || gc(x, x.me).length < e * 3) return; take(x, x.me, () => true, e * 3);
    for (const u of born(x, '스컬기마병', 'next', e)) { upAdd(x, u, e - x.up(u)); if (half(e)) perm(x, [u], AH(half(e))); } },
  M03029: x => { const a = x.A[0]; if (!a) return; add(x, [a], { hp: -3 }); const [c] = take(x, x.me, d => d.t === 'M' && d.at === '불'); if (c && !put(x, c, 'last', true)) x.me.grave.push(c); },
  M03030: x => { const B = x.B.filter(u => x.st(u, 'hp') <= 5), A = x.A.filter(u => x.st(u, 'hp') <= 3); set(x, B, { ap: 0 }); sym(x, B, ['ap'], '★'); set(x, A, AH(5)); },
  M03032: x => { const c = hc(x.me).find(c => is(x, c, 'I')); if (!c) return; const d = x.card(c), L = x.A.filter(u => !u.item); const wide = d.at === '금속' && lvOf(x, c) <= 2; for (const u of wide ? L : L.slice(0, 1)) equip(x, u, c.id); },
  M03036: x => { const z = x.B.find(u => x.d(u).race === '좀비'); if (!z) return; const n = Math.max(0, ...x.A.filter(u => x.d(u).race === '좀비').map(u => x.up(u)));
    toHandOf(x, z, x.me, true); if (!n) return; const L = F(x.foe).slice(0, n); set(x, L, { ap: u => half(x.st(u, 'ap')), dp: u => half(x.st(u, 'dp')) }); for (const u of L) if (x.live(u)) { u.atOv = '암흑'; u.raceOv = '좀비'; } },
  M03037: x => { const t = maxBy(x.B, u => u.lv), n = hc(x.me).length + hc(x.foe).length + cards(x.me).length + cards(x.foe).length; if (!t) return; if (n === 13) moveTo(x, t, x.me.i); else x.dmg([t], 13); },
  M03038: x => { const N = named('메이', '메사', '메이의수호병', '메사의수호병', '불꽃의자매', '해변의메이', '해변의메사', '여름의메이', '여름의메사', '파티의자매', '전야의자매');
    const L = x.A.filter(u => N(x.d(u))); add(x, L, AH(2)); for (const c of hc(x.me)) if (is(x, c, 'U') && N(x.card(c))) c.hm = [...(c.hm || []), { s: 'ap', d: 2, perm: false }, { s: 'hp', d: 2, perm: false }]; for (const u of L) upAdd(x, u, -1); },
  M03042: x => { const a = x.A.find(u => x.d(u).at === '숲'), c = a && x.foe.hand[x.st(a, 'hp') - 1];
    if (c) { const lv = lvOf(x, c); toss(x, x.foe, c); if (x.B[0] && lv) x.hp([x.B[0]], lv); } else x.status(x.A.filter(u => x.d(u).n.includes('사보텐')), '중급생명회복', 2); },
  M03045: x => { clearSt(x, x.B); x.status(x.B.filter(u => x.eq(u, '장비')), '중급중독', 2); x.status(x.B.filter(u => x.eq(u, '마법')), '중급블라인드', 2); },
  M03046: x => { const a = x.A.filter(u => x.skill(u).split('/').includes('돌진공격')), b = x.A.filter(u => x.skill(u).split('/').includes('실드어택')), L = x.B.slice(0, a.length + b.length + 1); if (a.length && b.length) x.dmg(L, 4, PHYS); else x.phys(L, 4); },
  M03048: x => { const n = x.A.filter(u => x.skill(u).split('/').includes('매료공격')).length; if (!n) return; const L = x.B.slice(0, n); unsym(x, L, K3, ['★', '▲']); set(x, L, { ap: 0 }); add(x, L.filter(x.live), { hp: -3 }); },
  M03049: x => { const n = cards(x.me).filter(o => x.card(o.card).at === '빛').length + x.selfOut() + cards(x.foe).length; if (n === 7) x.dmg(x.B.slice(0, 3), 7, PHYS); else x.hp(x.B.slice(0, 2), 3); },
  M03052: x => { const [u] = born(x, '뮤즈에라토'); if (!u) return; const at = ['암흑', '불', '물', '숲', '금속', '대지', '빛'][Math.floor(x.S.rng.next() * 7)]; u.atOv = at; const t = cards(x.foe).find(o => (o.kind === 'U' ? x.d(o) : x.card(o.card)).at === at); if (t) x.kill([t]); },
  M03055: x => { const n = x.handEmpty(x.me), t = n && x.foe.field[n - 1]; if (!t || t.kind !== 'U' || !equip(x, t, '모래시계') || !x.live(t)) return; const il = x.ilv(t);
    if (t.lv < il) { x.status([t], '데스', 1); x.status([t], '스턴', 1); } else if (t.lv > il) toHandOf(x, t, x.me, true); else x.status([t], '행동불능', 1); },
  M03056: x => { const T = { 빅터소드: '장비', 크라우드로드: '마법', 황금사과: '야수', 헤일로: '만능' }, a = x.A.filter(u => !u.item).at(-1); if (!a) return;
    const L = Object.keys(T).filter(n => canEq(x, a, nid(x, n, 'I'))); if (!L.length) return; const it = L[Math.floor(x.S.rng.next() * L.length)]; if (equip(x, a, it)) x.hp(F(x.foe).filter(u => x.eq(u, T[it])), 3); },
  M03058: x => { const has = hc(x.foe).some(c => is(x, c, 'I')) || x.foe.field.some(u => u?.item) || x.foe.grave.some(c => is(x, c, 'I')); const L = x.B.filter(u => x.st(u, 'hp') >= 6).slice(0, has ? 1 : 2); x.status(L, '스턴', 1); x.status(L, '추락', 1); },
  M03059: x => { const n = {}; for (const u of x.B) n[u.card.id] = (n[u.card.id] || 0) + 1; const L = x.B.filter(u => n[u.card.id] >= 2); for (const u of L) equip(x, u, '불길한돌'); x.status(L.filter(x.live), '중급중독', 2);
    let k = gc(x, x.me, named('친구만들기')).length; for (const u of F(x.me).filter(u => !u.item)) { if (k <= 0) break; const [c] = take(x, x.me, named('오닉스')); if (!c) break; equip(x, u, c.id); k--; } },
  M03063: x => { const a = x.A.find(u => u.lv === 1 || u.lv === 2); if (!a) return; const slime = x.d(a).race === '슬라임'; x.kill([a]); if (x.live(a)) return;
    const E = F(x.foe), m = Math.max(0, ...E.map(u => u.kills || 0)); if (m) add(x, E.filter(u => (u.kills || 0) === m), AH(-2 * m)); if (slime) add(x, F(x.me), AH(3)); },
  M03065: x => { const n = x.back(x.me, '버섯숲'), turns = x.A.filter(u => x.d(u).race === '머슈룸').length;
    if (turns) for (const u of x.B.slice(0, n)) { const s = ['하급중독', '중급중독', '상급중독'].findIndex(s => x.has(u, s)); x.status([u], s < 0 ? '하급중독' : s === 0 ? '중급중독' : '상급중독', turns); }
    const [c] = take(x, x.me, named('버섯증식')); if (c) for (const u of x.A.filter(u => x.d(u).race === '머슈룸').slice(0, 2)) equip(x, u, '광분의열매'); },
  M03066: x => { const up = new Set(x.B.filter(u => x.up(u) === 0 && x.st(u, 'hp') >= 5).slice(0, 3)); const plan = x.B.slice(0, 3).map(u => [u, Math.max(1, x.up(u) + (up.has(u) ? 3 : 0) + half(x.colored(u)))]); for (const [u, n] of plan) x.hp([u], n); },
  M03067: x => { const n = gc(x, x.me, named('풀어택')).length; if (n) x.set(x.B.slice(0, n), { dp: -1 }); const k = take(x, x.foe, d => d.t === 'U', F(x.me).length + F(x.foe).length).length; if (k) x.pool(F(x.foe), k, PHYS); },
  M03068: x => { const E = cards(x.foe).slice(0, 2), a = x.A.slice(0, 2); if (E.length < 2 || !a.length || sum(E, o => o.lv) !== sum(a, u => u.lv)) return; a[0].acted = true; x.kill(E); },
  M03069: x => { if (x.turn % 2 === 0) { for (const u of x.B) { const keys = K3.filter(k => u.coin[k]?.op === '-'); if (!keys.length) continue; const n = Math.max(...keys.map(k => x.coinN(u, k))); if (n) x.hp([u], n); if (x.live(u)) for (const k of keys) u.mods.push({ s: 'coin_' + k, d: 1, until: 'turn' }); } }
    else { const L = x.A.filter(u => K3.some(k => u.coin[k]) && K3.every(k => u.coin[k]?.op !== '-')); for (const [u, n] of L.map(u => [u, x.coins(u)])) if (n) add(x, [u], { ap: n }); x.coin(L, 1); } },
  M03070: x => { const a = x.A.find(u => x.d(u).at === '대지'); if (!a) return; const base = a.soulOv || (a.ncs ? { a: {}, t: x.card(a.card).cost?.t || 0 } : a.card.costOv || x.card(a.card).cost) || { a: {}, t: 0 };
    const k = { a: { ...base.a }, t: base.t }, col = Object.values(k.a).reduce((p, q) => p + q, 0), n = Math.max(0, Math.min(2, x.up(a), k.t - col)); if (!n) return;
    k.a['대지'] = (k.a['대지'] || 0) + n; a.soulOv = k; upAdd(x, a, -n); add(x, [a], AH(n)); if (x.B[0]) add(x, [x.B[0]], AH(-n)); },
  M03071: x => { const a = x.A[0]; if (!a) return; const [c] = take(x, x.me, named('신중한조준')), k = c ? 1 : 0;
    add(x, x.B.filter(u => u.lv === a.lv), { ap: -(4 + k) }); add(x, F(x.foe).filter(u => x.len(u) === x.len(a)), { dp: -(2 + k), hp: -(2 + k) }); },
  M03072: x => { const m = Math.max(0, ...x.B.map(u => u.kills || 0)); if (!m) return; const L = x.B.filter(u => (u.kills || 0) === m); set(x, L, { ap: 1, dp: 0, hp: 1 }, true); x.status(L.filter(x.live), '열사', 3); },
  M03073: x => { if (x.me.back.some(L => Object.values(x.card(L).prod?.a || {}).some(n => n > 0))) return; const m = x.magics(x.foe)[0]; if (!m) return; const n = ys(x, m.card); x.kill([m]); if (n) x.me.nextSoul.t -= n; },
  M03075: x => { const n = hc(x.foe).length; x.kill(cards(x.foe).filter(o => o.lv === n).slice(0, 2)); if (x.A.filter(u => x.d(u).aff === '다크로어').length < 2) return; x.me.life += 1;
    const c = hc(x.me).find(c => (is(x, c, 'M') || is(x, c, 'E')) && x.card(c).aff === '다크로어'); if (c && lvOf(x, c) > 2) { const lv = lvOf(x, c) - 1, t = mk(x, c.id, lv); Object.assign(c, { lvOv: t.lvOv, lvPerm: true, costOv: t.costOv }); } },
  M03077: x => { const [a, b] = x.A; const dl = a && b && x.d(a).aff === '다크로어' && x.d(b).aff === '다크로어'; stN(x, x.B, 2, '하급석화', 2); if (a) x.grant([a], '혼란공격'); if (dl) x.grant([b], '순간의매력'); },
  M03079: x => { const t = maxBy(x.B, u => u.kills || 0); if (!t || !t.kills) return; const k = t.kills; t.kills = 0; x.status([t], '추락', k); x.status([t], '화염영혼', k);
    const a = x.A.filter(u => x.d(u).aff === '연합국').at(-1); if (a) { a.kills = (a.kills || 0) + k; const s = a.st?.find(s => s.name === '광폭화'); x.status([a], '광폭화', (s ? s.left : 0) + 2); } },
  M03081: x => { const A = x.A, allies = u => x.d(u).aff === '연합국', tal = u => u.item && x.card(u.item).n === '탈렌티움';
    set(x, [...A.filter(u => !allies(u)), ...x.B], AH(3)); set(x, A.filter(u => allies(u) && !tal(u)), AH(5)); x.status(x.B.filter(x.live), '중급망각', 1); },
  M03082: x => { const c = hc(x.me).find(c => is(x, c, 'U')); if (!c) return; const u = put(x, c, 'last', true); if (!u) return; x.me.hand[x.me.hand.indexOf(c)] = null; const n = x.up(u) - 1; if (n > 0) add(x, F(x.me).filter(o => o !== u && x.d(o).aff === '연합국'), AH(n)); },
  M03089: x => { const L = gc(x, x.foe, d => d.t === 'U' && d.lv <= 6); if (!L.length) return; const c = maxBy([...L].reverse(), c => x.card(c).lv), n = x.A.filter(u => x.d(u).aff === '네크로멘서').length;
    const at = x.foe.grave.indexOf(c); x.foe.grave.splice(at, 1); const u = put(x, c, 'next'); if (u) x.status([u], '데스', 2 + n + (x.d(u).aff === '네크로멘서' ? 1 : 0)); else x.foe.grave.splice(at, 0, c); },
  M03091: x => { const all = [...hc(x.me).map(c => x.card(c)).filter(d => d.t === 'U').map(d => ({ eq: d.eq, lv: d.lv })), ...x.A.map(u => ({ eq: x.d(u).eq, lv: u.lv }))].filter(o => (o.eq || []).includes('야수'));
    const big = [...hc(x.me).filter(c => x.card(c).t === 'U').map(c => c.lvOv ?? x.card(c).lv), ...x.A.map(u => u.lv)].some(v => v >= 6), n = all.length + (big ? 1 : 0);   // 6레벨 이상은 능력을 가리지 않고, 적 유닛이 1이면 두 번 맞음(원작 0x6c0a8a)
    if (n && x.B.length) { const L = [x.B[0], x.B.at(-1)]; x.hp([L[0]], n); if (x.live(L[1])) x.hp([L[1]], n); } },
  M03100: x => { const a = x.A[0]; if (!a) return; grantP(x, [a], '치명공격'); const L = x.A.filter(u => x.skill(u).split('/').includes('치명공격')); perm(x, L, { ap: 3 }); const f = named('치명독분사', '스네이크폴링'); if (gc(x, x.me, f).length >= 2) { take(x, x.me, f, 2); perm(x, L, { hp: 3 }); } },
  M03103: x => { const d = x.A.filter(u => x.d(u).race === '드래곤'); if (d.length) { const n = half(maxBy(d, u => u.lv).lv); if (n) { add(x, x.A.slice(0, 2), AH(n)); add(x, x.B.slice(0, 2), AH(-n)); } }
    const c = hc(x.me).find(c => x.card(c).n === '계약'); if (c) { const lv = Math.max(0, lvOf(x, c) - 2), t = mk(x, c.id, lv); Object.assign(c, { lvOv: t.lvOv, lvPerm: true, costOv: t.costOv }); }
    else if (x.handEmpty(x.me)) { const [g] = take(x, x.me, named('계약')); if (g) x.addHand(x.me, mk(x, g.id, 3)); } },
});
const symOf_ = (u, k) => { for (let i = u.mods.length - 1; i >= 0; i--) if (u.mods[i].s === 'sym:' + k) return u.mods[i].sym; return u.sym?.[k] || ''; };
// 다음 위치(발동한 마법 칸 뒤 첫 빈칸)로 필드 객체를 옮김: 자리 확인용 임시 마법을 놓았다가 치움
function moveNext(x, u, side = x.me.i, stun = false) {
  const n = x.S.log?.length, [d] = born(x, '파이어볼', 'next', 1, false, side); if (!d) return false;
  x.S.players[side].field[d.slot] = null; if (n != null) x.S.log.length = n;
  return relocate(x, u, side, d.slot, stun);
}
// 핸드 카드 레벨을 n 낮춤(최소 min) / 유소울 n 영구 증가
function lower(x, c, n, min = 2) { if (!c) return; const lv0 = lvOf(x, c), lv = Math.max(min, lv0 - n); if (lv >= lv0) return; const t = mk(x, c.id, lv); Object.assign(c, { lvOv: t.lvOv, lvPerm: true, costOv: t.costOv }); }
function upSoul(x, c, n) { const k = cost(x, c), at = x.card(c).at; Object.assign(c, { lvOv: lvOf(x, c) + n, lvPerm: true, costOv: { a: { ...k.a, [at]: (k.a[at] || 0) + n }, t: k.t + n } }); }
const byName = (x, n) => hc(x.me).find(c => x.card(c).n === n);
const unhero = x => { x.foe.hero?.shift(); };
// 듀얼카드 = 지형이 아니고 속성 소울 2종 이상
const isDual = d => !!d && d.t !== 'L' && Object.values(d.cost?.a || {}).filter(v => v > 0).length >= 2;
const fieldDual = x => x.A.some(u => isDual(x.card(u.card)) || (u.item && isDual(x.card(u.item)))) || x.magics(x.me).some(m => isDual(x.card(m.card)));
const anyDual = x => hc(x.me).some(c => isDual(x.card(c))) || fieldDual(x);
// ※ 발동후: 그 속성 소울이 든 듀얼유닛1·듀얼아이템1의 AP/HP 영구 +1
function dualBonus(x, at) {
  const ok = c => { const d = x.card(c); return isDual(d) && d.cost.a[at] > 0; };
  const u = F(x.me).find(v => ok(v.card)); if (u) perm(x, [u], AH(1));
  const w = F(x.me).find(v => v.item && ok(v.item)); if (w) for (const s of ['ap', 'hp']) w.mods.push({ s, d: 1, until: 'equip', src: w.item.id });
}
const humans = x => [...hc(x.me).map(c => ({ d: x.card(c), lv: lvOf(x, c) })), ...x.A.map(u => ({ d: x.d(u), lv: u.lv }))].filter(o => o.d.t === 'U' && o.d.race === '휴먼');
Object.assign(P_, {
  M03112: x => { const L = x.A.filter(u => x.d(u).aff === '루나틱'); if (!L.length) return; const s = sum(L, u => u.lv), t = x.B.find(u => u.lv < s); if (!t) return;
    x.status([t], '광폭화', L.length === x.A.length ? 3 : 1); if (!x.live(t)) return; t.affOv = '루나틱'; moveNext(x, t); },
  M03114: x => { const dok = () => F(x.me).filter(u => x.d(u).race === '독'); if (hc(x.me).some(c => x.card(c).n === '새벽의늑대') || gc(x, x.me, named('새벽의늑대')).length) x.status(dok().filter(u => sum(K3, k => x.raw(u, k)) <= 16).slice(0, 2), '중급강화', 2);
    const n = sum(dok(), u => x.st(u, 'ap')); x.pool(x.B.slice(0, 2), n); },
  M03121: x => { const n = x.A.filter(u => x.d(u).aff === '조커').length; if (!n) return; x.A.slice(0, 4).forEach((u, i) => u.mods.push({ s: 'rate', d: -(5 - i) / 10, until: 'turn' })); x.status(x.B.slice(0, n + 1), '중급망각', 2); },
  M03130: x => { const plant = d => d.t === 'U' && d.race === '플랜트'; if (!x.A.some(u => plant(x.d(u)))) return;
    const n = new Set([...x.A.map(u => x.d(u)), ...hc(x.me).map(c => x.card(c))].filter(plant).map(d => x.nlen(d))).size; const L = x.B.slice(0, 2); add(x, L, AH(-n)); const t = L.find(x.live); if (t) toHandOf(x, t, x.foe); },
  M03131: x => { if (x.A.length && x.A.every(u => x.d(u).aff === '레인져')) { const odd = x.foe.back.length % 2 === 0 ? 1 : 0, t = x.B.filter(u => u.lv % 2 === odd).at(-1); if (t) x.kill([t]); }
    lower(x, byName(x, '퀵드로우'), 1); lower(x, byName(x, '사냥준비'), 1); },
  M03137: x => { if (x.A.some(u => x.d(u).race === '비스트')) { for (const u of x.A) u.acted = true;
      const n = sum(hc(x.me).filter(c => is(x, c, 'U') && x.card(c).race === '비스트').slice(0, 2), c => lvOf(x, c)) + sum(x.A.filter(u => x.d(u).race === '비스트').slice(0, 2), u => u.lv); x.pool(x.B, n, PHYS); }
    for (const c of hc(x.me).filter(c => { const d = x.card(c); return d.t === 'U' && d.at === '대지' && d.race === '비스트' && lvOf(x, c) >= 6; }).slice(0, 2)) upSoul(x, c, 2); },
  M03139: x => { if (x.A.length && x.A.every(u => x.d(u).aff === '트윙클')) { const m = x.magics(x.foe)[0]; if (m) { if (m.lv) add(x, x.B, AH(-m.lv)); if (x.handEmpty(x.foe)) { x.foe.field[m.slot] = null; x.addHand(x.foe, m.card); } } }
    lower(x, byName(x, '트리플애로우'), 1); },
  M03141: x => { const bb = d => d.t === 'U' && d.aff === '빛바람용병단'; if (hc(x.me).filter(c => bb(x.card(c))).length + x.A.filter(u => bb(x.d(u))).length < 2) return;
    const a = x.A.find(u => u.item && x.card(u.item).n === '홀리스피어'); if (!a) return; x.breakItem(a); const L = x.B.slice(0, 3); set(x, L, { ap: 0, dp: 0 }); sym(x, L, ['ap', 'dp'], '★'); },
  M03143: x => { if (!x.pureSoul('불') || !x.handEmpty(x.me)) return; const L = x.me.back[0]; if (!L) return; const n = x.card(L).n; x.dropLands(x.me, l => l === L, 1); x.me.grave.splice(x.me.grave.indexOf(L), 1); x.addHand(x.me, L); x.hp(x.B, 4); if (n === '화룡의도시') add(x, x.B.filter(x.live), { dp: -1 }); },
  M03148: x => { if (!x.pureSoul('빛')) return; for (const u of x.B.filter(u => special(x, u))) { const n = x.len(u) - 1; add(x, [u], { ap: -n, hp: -1 }); }
    x.grant(F(x.foe).filter(u => ['▲', '★'].includes(symOf_(u, 'ap'))), '솔감소'); },
  M03153: x => { const L = x.A.filter(u => x.eq(u, '야수')); if (!L.length) return; let n = 0; for (const u of L) if (u.lv > 1) { n += u.lv - 1; if (u.lvBack == null) u.lvBack = u.lv; u.lv = 1; }
    const whale = L.filter(u => ['홀던', '모비딕'].includes(x.d(u).n)); if (whale.length) { for (const u of whale) equip(x, u, '아쿠아마린'); n += 2; } x.pool([...x.B].reverse(), n, ['hp']); },
  M03155: x => { const t = x.A.find(u => ['테이머', '드루이드'].includes(x.d(u).aff)); if (!t) return; const beasts = x.A.filter(u => u !== t && x.eq(u, '야수')), a = beasts.find(u => u.lv > t.lv), b = beasts.find(u => u.lv <= t.lv);
    if (a) { a.kills = (a.kills || 0) + 1; x.status([a], '광폭화', 4); } if (b) { b.kills = (b.kills || 0) + 1; x.status([b], '중급광폭화', 4); } },
  M03161: x => { const L = humans(x); if (!L.length) return; const a = new Set(L.map(o => o.d.at)).size, l = new Set(L.map(o => o.lv)).size; add(x, x.B, { ap: -(a + 1) }); x.dmg(x.B.filter(x.live), l, PHYS); },
  M03163: x => { if (!x.A.length || !x.A.every(u => x.d(u).race === '스켈톤')) return; const f = d => d.t === 'U' && d.race === '스켈톤' && d.lv <= 6, L = take(x, x.me, f, 7); if (L.length) x.pool(x.B, L.length * 2, PHYS); },
  M03166: x => { if (!x.pureSoul('불')) return; const n = x.me.soul.a.불 || 0; if (!n) return; const R = [...x.B].reverse(); if (n >= 9) x.pool(R, Math.min(12, n), PHYS); else x.pool(R, n, ['hp']); x.me.soul.t -= n; x.me.soul.a.불 = 0; },
  M03172: x => { if (!x.A.length || !x.A.every(u => x.d(u).race === '뱀파이어')) return; const n = x.B.length; if (!n) return; const a = maxBy(x.A, u => u.lv), hp = x.st(a, 'hp'); perm(x, [a], AH(n)); const up = x.st(a, 'hp') - hp; if (up > 0) x.hp(x.B, up); },
  M03173: x => { if (!x.A.length || !x.A.every(u => x.d(u).race === '엘프')) return; const has = n => !!byName(x, n) || gc(x, x.me, named(n)).length > 0; if (has('엘프의고향')) x.status(x.A, '엘븐송', 3); if (has('이방인포획')) x.status(x.B, '엘븐송', 3); },
  M03176: x => { if (anyDual(x)) { if (hc(x.foe).length % 2) { const t = cards(x.foe).find(o => o.lv <= 5); if (t) x.kill([t]); }
      else { const t = cards(x.foe).find(o => o.lv >= 2); if (t) { x.foe.field[t.slot] = null; if (t.item) x.foe.grave.push(t.item); x.foe.deck.unshift(t.card); } } } dualBonus(x, '암흑'); },
  M03178: x => { if (anyDual(x)) { const L = x.B.slice(0, 3); set(x, L, { ap: u => half(x.st(u, 'ap')), hp: u => half(x.st(u, 'hp')) }); const n = hc(x.foe).length; if (n) add(x, F(x.me).slice(0, 1), { hp: n }); } dualBonus(x, '물'); },
  M03179: x => { if (fieldDual(x)) x.dmg(x.B, Math.ceil(x.A.length * 1.5), PHYS); dualBonus(x, '숲'); },
  M03180: x => { if (!anyDual(x)) return; const o = x.B[1];   // '유닛 2' = 두 번째 유닛
    if (o && !x.B.some(u => u.item)) { x.kill([o]); const a = F(x.me)[0];
      if (o.lv <= 3 && a && !a.item) { const [c] = take(x, x.me, d => d.t === 'I'); if (c && !equip(x, a, c.id)) x.me.grave.push(c); } }
    dualBonus(x, '금속'); },
  M03181: x => { if (anyDual(x)) x.dmg(x.B, u => x.len(u) + half(x.colored(u))); dualBonus(x, '대지'); },
  M03182: x => { if (fieldDual(x) && x.B.length) { const t = minBy(x.B, u => u.lv), n = half(x.len(t)); x.kill([t]); if (!x.live(t) && n) add(x, F(x.foe), AH(-n)); } dualBonus(x, '빛'); },
  M03183: x => { add(x, x.B, { ap: -(x.A.length + 1) }); if (fieldDual(x)) x.grant(x.B, '일반공격'); },
  M03186: x => { const c = hc(x.me).find(c => is(x, c, 'U')); if (!c) return; const eq = x.card(c).eq || [], same = u => eq.some(k => x.eq(u, k)); set(x, x.B.filter(same), AH(1)); if (fieldDual(x)) x.grant(x.B.filter(u => x.live(u) && !same(u)), '일반공격'); },
  M03187: x => { const L = x.B.map(u => [u, u.st?.length || 0]).filter(p => p[1]); clearSt(x, x.B); for (const [u, n] of L) add(x, [u], AH(-n)); if (fieldDual(x)) x.status(L.map(p => p[0]).filter(x.live), '마력약화', 3); },
  M03192: x => { const a = take(x, x.me, d => d.at === '암흑', 6).length, b = take(x, x.foe, d => d.t === 'U', 6).length, n = Math.min(10, Math.max(a, b) * 2); if (n) x.pool(x.B, n, PHYS); },
  M03193: x => { const n = hf(x, x.me, d => d.t === 'U' && d.at === '불') + x.B.length; if (n) x.hp([...x.A, ...x.B], n); const L = x.me.back[0]; if (L) { x.dropLands(x.me, l => l === L, 1); x.me.grave.splice(x.me.grave.indexOf(L), 1); x.me.deck.unshift(L); } },
  M03194: x => { const n = ceil2(hf(x, x.me, d => d.t === 'U' && d.at === '물')), d = Math.min(6, x.srcLv()); if (n && d) x.dmg(x.B.slice(0, n), d, PHYS); },
  M03200: x => { const H = hc(x.me).filter(c => is(x, c, 'U')), A = x.A; const vamp = s => s === '흡혈공격';
    if (A.length && A.every(u => vamp(x.skill(u))) && H.every(c => vamp(c.gsk?.name || x.card(c).sk))) { add(x, A, AH(2)); for (const c of H) c.hm = [...(c.hm || []), { s: 'ap', d: 1, perm: false }, { s: 'hp', d: 1, perm: false }]; x.pool(x.B, A.length * 4 + H.length * 2); }
    lower(x, byName(x, '흡혈박쥐동굴'), 1); },
  M03201: x => { const m = s => s === '매료공격', H = hc(x.me).filter(c => is(x, c, 'U')); if (!H.length || !x.A.length || !H.every(c => m(c.gsk?.name || x.card(c).sk)) || !x.A.every(u => m(x.skill(u)))) return;
    let lv = 0; for (const u of x.B.slice(0, x.A.length)) if (moveTo(x, u, x.me.i, 'last', true)) lv += u.lv; if (lv >= 5 && x.me.back.length) x.land(x.me); },
  M03203: x => { const a = x.A.find(u => x.d(u).at === '불'), t = cards(x.foe)[0]; if (a && t) { const n = ln(x, t); if (x.len(a) === n) x.kill([t]); else x.hp(x.B.slice(0, 2), ceil2(n)); } unhero(x); },
  M03204: x => { const a = x.A.find(u => x.d(u).at === '물'), c = hc(x.foe)[0], k = x.empty(x.me); if (a && c && k) x.pool(x.B.slice(-k).reverse(), x.len(a) + x.nlen(x.card(c)), PHYS); unhero(x); },
  M03207: x => { const t = x.B[0]; if (t && x.handEmpty(x.foe)) { if (toHandOf(x, t, x.foe)) { const k = x.foe.hand.indexOf(t.card) + 1; if (k === 1) add(x, F(x.foe), AH(-2)); else { const h = maxBy(F(x.foe), u => u.lv); if (h) add(x, [h], AH(-(k + 1))); } } } unhero(x); },
  M03208: x => { for (const [u, n] of x.B.slice(0, 3).map(u => [u, x.st(u, 'hp') - u.lv])) if (n > 0) add(x, [u], AH(-n)); unhero(x); },
  M03210: x => { if (!byName(x, '저주과') && !x.A.some(u => u.item && x.card(u.item).n === '저주과')) return; const L = x.B.filter(u => !u.item); if (!L.length) return; const t = maxBy(L, u => x.up(u)); unsym(x, [t], K3, ['★', '▲', '▼'], true); equip(x, t, '저주과'); t.acted = true; },
});
// 핸드 카드에 줄 기술 객체(필드 빈칸에 임시 유닛을 놓고 부여해 얻음)
function skillObj(x, name) {
  const G = x.me.field; let i = G.findIndex(o => !o), real = null; if (i < 0) { i = G.findIndex(o => o.kind === 'U'); if (i < 0) return null; }
  real = G[i]; const tmp = { kind: 'U', card: { id: Object.keys(x.S.cards)[0], k: -1 }, owner: x.me.i, slot: i, mods: [], st: [] }; G[i] = tmp;
  const n = x.S.log?.length; x.grant([tmp], name); if (n != null) x.S.log.length = n; G[i] = real;
  return tmp.gsk ? { ...tmp.gsk, left: Infinity } : null;
}
const allU = (x, f) => { const L = [...hc(x.me).filter(c => is(x, c, 'U')).map(c => x.card(c)), ...x.A.map(u => x.d(u))]; return L.length > 0 && L.every(f); };
const fieldAll = (x, f) => x.A.length > 0 && x.A.every(u => f(x.d(u)));
const gone = (x, u) => { x.vanish([u]); return !x.live(u); };
const upg = (x, u, names, turns) => { const i = names.findIndex(s => x.has(u, s)); if (i < 0) x.status([u], names[0], turns); else if (i < names.length - 1) x.status([u], names[i + 1], turns); else if (names[i] === '상급강화') { const s = u.st.find(s => s.name === names[i]), n = 2; s.left = 0; x.status([u], names[i], n); } else u.st.find(s => s.name === names[i]).left += 2; };   // 상급강화는 2턴짜리로 한 번 더 걸림(원작)
const extend = (x, u, name, turns) => { const s = u.st?.find(s => s.name === name); x.status([u], name, (s ? s.left : 0) + turns); };
const magicsLv = (x, max) => x.magics(x.foe).find(m => m.lv <= max);
Object.assign(P_, {
  M03213: x => { const [c] = take(x, x.me, d => d.t === 'M' && d.n === '새벽의늑대'); if (!c || !x.B.length) return; x.status(x.B, '마력약화', 2); stN(x, x.A.filter(u => x.d(u).race === '독'), ceil2(x.B.length), '마력강화', 3); },
  M03214: x => { const n = new Set([...x.A.map(u => x.d(u)), ...hc(x.me).map(c => x.card(c))].filter(d => d.t === 'U' && d.aff === '칭고르').map(d => d.race)).size; const t = cards(x.foe).find(o => o.lv < n); if (t) moveNext(x, t); },
  M03219: x => { const m = magicsLv(x, 3); if (m) { const lv = m.lv; x.kill([m]); const e = x.B[0]; if (e && lv > 1) set(x, [e], { ap: u => x.part(u, 'ap', lv, Math.floor), dp: u => x.part(u, 'dp', lv, Math.floor), hp: u => Math.floor(x.st(u, 'hp') / lv) }); }
    else { const n = half(x.handEmpty(x.me) + x.handEmpty(x.foe)); if (n) nextSoul(x.me, '물', n); } },
  M03222: x => { const m = magicsLv(x, 3); if (m) { const lv = m.lv, at = m.slot; x.kill([m]); const e = x.B.find(u => u.slot > at); if (e && lv) x.pool([e], lv * 4); } else if (x.me.lp === 0) x.me.lp = 1; },
  M03223: x => { const m = magicsLv(x, 3); if (m) { const lv = m.lv; x.kill([m]); const t = x.foe.field[lv - 1]; if (t) { const F_ = x.foe.field, last = F_.findLastIndex(Boolean);
        if (t.slot !== last) { if (last + 1 < F_.length) relocate(x, t, x.foe.i, last + 1); else { for (let i = t.slot; i < F_.length - 1; i++) { F_[i] = F_[i + 1]; if (F_[i]) F_[i].slot = i; } F_[F_.length - 1] = t; t.slot = F_.length - 1; } }
        if (lv !== 1) t.acted = true; } }
    else { const c = x.me.hand[0]; if (!c) return; const t = x.card(c).t; if (t === 'L') return; lower(x, c, t === 'M' || t === 'E' ? 1 : 2); delete c.lvPerm; } },
  M03225: x => { let n = 0; for (let i = 0; i < 2; i++) { const L = x.me.back[0]; if (!L) break; n += ln(x, L); x.land(x.me); } if (n) x.pool(x.B, n, PHYS); },
  M03226: x => { for (const u of x.B) if (x.skill(u) !== '일반공격') { u.sealed = 'perm'; u.gsk = null; add(x, [u], { hp: -1 }); } },
  M03228: x => { const n = x.A.length; if (!n || x.B.length <= n) return; const L = x.B.slice(n); x.status(L, '행동불능', 1); add(x, [x.A[0]], { hp: L.length }); },
  M03229: x => { const t = cards(x.foe)[0]; if (!t) return; const n = ln(x, t); nextSoul(x.me, '대지', n); if (x.B[0]) x.hp([x.B[0]], ceil2(n)); },
  M03231: x => { for (const u of x.B) u.affOv = '연합국'; add(x, x.A, AH(2)); if (!fieldAll(x, d => d.aff === '다크로어')) return; const t = maxBy(x.B, u => u.lv); if (t) set(x, [t], AH(1));
    if (x.handEmpty(x.me)) { const [c] = take(x, x.me, d => d.t === 'M' && d.n === '은밀한협박'); if (c) x.addHand(x.me, c); } },
  M03234: x => { if (!x.A.some(u => x.d(u).aff === '연합국') || !allU(x, d => d.aff === '연합국')) return; const a = x.A.at(-1), n = x.magics(x.foe).length; a.kills = (a.kills || 0) + n; const m = x.magics(x.foe).find(m => m.lv <= a.kills); if (!m) return; x.kill([m]); x.frontMagic(nid(x, '파이어볼', 'M')); },
  M03236: x => { const k = d => d.aff === '크룩스교국'; if (!x.A.some(u => k(x.d(u))) || !allU(x, k)) return; const items = x.A.filter(u => u.item), M = x.magics(x.foe);
    M.slice(0, items.length).forEach((m, i) => { const il = x.ilv(items[i]); if (m.lv <= il) x.kill([m]); else if (x.handEmpty(x.foe)) { x.foe.field[m.slot] = null; x.addHand(x.foe, m.card); } }); },
  M03238: x => { const E = x.B.filter(u => u.st?.length).slice(0, 2), A = x.A.filter(u => x.d(u).aff === '연합국').slice(0, 2); add(x, E, AH(-4)); add(x, A, AH(3)); for (const u of A) if (x.live(u)) for (const s of u.st || []) if (['광폭화', '순교', '라이즈업'].includes(s.name)) s.left += 2; },
  M03252: x => { const t = maxBy(x.B, u => x.st(u, 'hp')); if (t) set(x, [t], AH(1)); const n = gc(x, x.me, d => d.t === 'M' && d.n === '포이즌레인').length + hc(x.me).filter(c => x.card(c).n === '포이즌레인').length + x.magics(x.me).filter(m => nameOf(x, m) === '포이즌레인').length; stN(x, x.A.filter(u => x.d(u).race === '버그'), n, '스피시즈', 3); },
  M03253: x => { const n = gc(x, x.me, d => d.n === '치열한백병전').length + hc(x.me).filter(c => x.card(c).n === '치열한백병전').length + x.magics(x.me).filter(m => nameOf(x, m) === '치열한백병전').length + 1;
    const L = x.A.filter(u => x.d(u).aff === '솔져').slice(0, n); x.status(L, '클랜', Infinity); for (const u of L) if (u.st) u.st = u.st.filter(s => s.name !== '데스'); },
  M03257: x => { const a = x.A.find(u => x.d(u).aff === '빛바람용병단' && u.item); if (!a) return; x.status([a], '행동불능', 1); x.hp(x.B.filter(u => u.lv <= a.lv), 6); x.hp(x.B.filter(u => u.lv > a.lv), 3); },
  M03258: x => { if (!fieldAll(x, d => d.aff === '마법학교')) return; let n = 0; for (const c of hc(x.foe).filter(c => is(x, c, 'M'))) if (toss(x, x.foe, c)) n++; for (const m of x.magics(x.foe)) { x.kill([m]); n++; }
    for (let i = 0; i < half(n); i++) x.land(x.me); if (x.turn >= 12 && x.handEmpty(x.me)) { const [c] = take(x, x.me, named('추억')); if (c) x.addHand(x.me, c); } },
  M03261: x => { const plant = d => d.t === 'U' && d.race === '플랜트'; if (!x.A.length) return; const n = new Set([...x.A.map(u => x.d(u)), ...hc(x.me).map(c => x.card(c))].filter(plant).map(d => x.nlen(d))).size;
    const L = x.B.filter(u => u.lv < n); if (!L.length) return; const t = maxBy(L, u => sum(K3, k => x.raw(u, k)));
    if (equip(x, t, '가시풀') && x.live(t)) { if (n >= 5 && t.gsk?.src === t.item.id) t.gsk = null; if (n >= 6) for (const s of ['ap', 'hp']) t.mods.push({ s, d: 1, until: 'equip', src: t.item.id }); }
    if (x.live(t)) { t.raceOv = '플랜트'; moveTo(x, t, x.me.i); } },
  M03263: x => { if (!x.B.length || !allU(x, d => d.race === '자이언트')) return; const n = sum(x.A, u => x.up(u)) + sum(hc(x.me).filter(c => is(x, c, 'U')), x.handUp);
    if (n) x.pool([maxBy(x.B, u => u.lv)], n, PHYS); const free = F(x.me).filter(u => !u.item); equip(x, free.find(u => u.lv <= 3), '거인의곤봉'); equip(x, free.find(u => u.lv >= 4), '거인의팔찌'); },
  M03264: x => { if (!allU(x, d => d.aff === '트윙클')) return; const [c] = take(x, x.foe, d => d.t === 'M'); if (!c) return; const n = x.nlen(x.card(c)); c.costOv = { a: {}, t: cost(x, c).t }; x.me.deck.unshift(c); add(x, x.B.slice(0, 2), AH(-n)); },
  M03272: x => { const L = x.B; if (!L.length || !x.handEmpty(x.foe)) return; const t = L[Math.floor(x.S.rng.next() * L.length)], n = half(x.len(t)); if (!toHandOf(x, t, x.foe)) return; const E = F(x.foe); if (n && E.length) add(x, [...new Set([E[0], E.at(-1)])], AH(-n)); },
  M03276: x => { for (const k of ['장비', '마법', '야수', '만능']) { const t = x.B.find(u => x.live(u) && x.eq(u, k)); if (t) x.hp([t], 4); } dualBonus(x, '숲'); },
  M03277: x => { const L = x.foe.back[0]; if (L) { const n = ln(x, L), A = x.A.filter(u => x.len(u) % 2 === n % 2); if (A.length) add(x, A, AH(n)); else { x.foe.back.shift(); x.foe.deck.unshift(L); } } dualBonus(x, '금속'); },
  M03282: x => { const c = x.me.hand[0], a = x.A.find(u => x.d(u).aff === '레인져'); if (c && a) { const lv = is(x, c, 'L') ? 1 : lvOf(x, c), t = x.foe.field[lv - 1], v = x.st(a, 'ap'); if (t?.kind === 'U' && v) x.dmg([t], v, PHYS); }
    const [g] = take(x, x.me, named('퀵드로우', '추격자의무장')); if (g) { lower(x, g, 1, 1); x.me.deck.unshift(g); } },
  M03285: x => { const big = u => (x.d(u).dp || 0) >= 60; for (const u of x.B.filter(big).slice(0, 2)) u.sealed = u.sealed === 'perm' ? 'perm' : 'turn';
    if (!x.A.some(big)) { const L = x.B.filter(big); unsym(x, L, K3, ['▲', '★']); set(x, L, { ap: u => half(x.st(u, 'ap')), dp: u => half(x.st(u, 'dp')), hp: u => half(x.st(u, 'hp')) }); } },
  M03291: x => { let k = 0; while (k < 2 && x.back(x.me, '대협곡')) { x.dropLands(x.me, l => x.card(l).n === '대협곡', 1); k++; } if (!k) return; x.vanish(x.B.slice(0, k)); const [c] = take(x, x.me, d => d.t === 'U' && d.n === '테미란'); if (c && !put(x, c, 'last')) x.me.grave.push(c); },
  M03292: x => { const L = x.B.filter(u => special(x, u)).slice(0, 3); unsym(x, L, K3, ['▲', '▼', '★']); add(x, L, { ap: -2, dp: -1, hp: -2 }); x.grant(L.filter(x.live), '솔생성'); },
  M03293: x => { const L = x.B.filter(u => ['매료공격', '기술간파', '환상봉인', '환상제어', '순환공격', '석화공격'].includes(x.skill(u))); if (!L.length) return; x.status(L, '중급망각', 2); add(x, L, all3(-ceil2(L.length))); },
  M03299: x => { if (!x.A.some(u => x.d(u).race === '자이언트') || !x.B.length) return; const t = maxBy(x.B, u => u.lv), n = ceil2(t.lv); x.toFront(t); if (n) nextSoul(x.me, '대지', n); },
  M03303: x => { if (!x.A.length || !allU(x, d => d.aff === '네크로멘서')) return; const [c] = take(x, x.foe, d => d.t === 'U'); if (!c) return; const u = put(x, c, 'last'); if (!u) { x.foe.grave.push(c); return; } u.atOv = '암흑'; u.affOv = '네크로멘서';
    const a = half(x.up(u)), b = half(x.colored(u)); if (a) x.me.nextSoul.t += a; if (b) x.foe.nextSoul.t += b; },
  M03304: x => { if (!allU(x, d => d.race === '드래곤') || x.magics(x.me).some(m => m.card !== x.src && nameOf(x, m) === '난폭한비행')) return; x.pool(x.B.slice(0, 2), 8, ['hp']); },
  M03305: x => { const k = gc(x, x.me, d => d.n === '인어의연주').length + hc(x.me).filter(c => x.card(c).n === '인어의연주').length + x.magics(x.me).filter(m => nameOf(x, m) === '인어의연주').length; if (!k) return;
    stN(x, x.A.filter(u => x.d(u).race === '머메이드'), 3, '중급강화', Math.min(4, k + 2)); const [c] = take(x, x.me, named('인어의연주')); if (c) x.me.deck.unshift(c); },
  M03308: x => { if (allU(x, d => d.race === '비스트')) stN(x, x.A, 2, '중급광폭화', 2); for (const c of hc(x.me).filter(c => x.card(c).n === '괴수포효')) lower(x, c, 1); },
  M03310: x => { let n = 0; for (const c of hc(x.me)) { const d = x.card(c); if (d.t === 'L' || d.at !== '암흑' || d.aff !== '위치' || lvOf(x, c) <= 1) continue; const k = cost(x, c), a = { ...k.a }, key = Object.keys(a).find(q => a[q] > 0); if (key) a[key]--; c.lvOv = lvOf(x, c) - 1; c.costOv = { a, t: Math.max(0, k.t - 1) }; n++; }
    if (n && x.B[0]) add(x, [x.B[0]], AH(-n)); },
  M03311: x => { const g = x.A.filter(u => x.d(u).race === '고블린'); if (!g.length) return; const bombs = x.B.filter(u => u.item && x.card(u.item).n === '술통폭탄'); let n = 1, t = 2;
    if (bombs.length) { const c = hc(x.foe)[0]; if (c) toss(x, x.foe, c); n++; if (bombs.some(u => x.skill(u).split('/').includes('자폭공격'))) t++; } x.status(g.slice(0, n), '광폭화', t); },
  M03314: x => { const n = new Set([...x.A.map(u => x.d(u)), ...hc(x.me).map(c => x.card(c))].filter(d => d.t === 'U' && d.aff === '칭고르').map(d => d.race)).size; const L = x.A.slice(0, 2);
    const c = hc(x.me).find(c => is(x, c, 'U') && x.card(c).aff === '칭고르'); if (c && put(x, c, 'last', true)) x.me.hand[x.me.hand.indexOf(c)] = null; if (n) x.status(L, '클랜', n); },
  M03317: x => { const k = new Set(cards(x.foe).map(o => ln(x, o))).size; x.me.nextSoul.t += k + 1; if ([0, 1, 9].includes(x.turn % 10) && k > 1) x.foe.nextSoul.t -= k - 1; },
  M03320: x => { if (x.me.back.length < x.foe.back.length) { x.foe.lp = Math.max(0, x.foe.lp - 1); x.me.lp += 1; } },
  M03324: x => { const k = take(x, x.foe, d => d.t === 'U', 5).length, n = k + x.empty(x.me), t = x.B.at(-1); if (t && n) x.hp([t], n); },
  M03326: x => { const a = x.A.find(u => x.d(u).at === '불'); if (!a) return; x.dmg(x.B.filter(u => u.lv < a.lv), 6, PHYS); if (a.lv > 1) { if (a.lvBack == null) a.lvBack = a.lv; a.lv = 1; } },
  M03333: x => { for (const u of [...x.A, ...x.B]) if (!u.kills) u.kills = 1; const a = x.A.find(u => x.d(u).at === '불'), n = (a?.kills || 0) + sum(x.B, u => u.kills || 0); if (a && x.B[0]) x.hp([x.B[0]], n); },
  M03337: x => { const a = x.A.filter(u => x.d(u).race === '놀').at(-1); if (!a) return; const n = x.coins(a); if (n) add(x, x.B.slice(0, 2), AH(-n)); perm(x, [a], AH(1)); for (const k of K3) if (a.coin[k]) a.mods.push({ s: 'coin_' + k, d: 1, until: 'perm' }); },
  M03347: x => { const a = x.A.find(u => x.d(u).at === '불'); if (!a) return; const v = x.st(a, 'ap'), n = Math.min(3, Math.floor(v / 10) % 10 + 1), d = v % 10; if (d) x.hp(x.B.slice(0, n), d); if (x.d(a).aff === '루나틱') x.status([a], '광폭화', 2); },
  M03349: x => { const n = hc(x.me).filter(c => is(x, c, 'U') && x.nlen(x.card(c)) === lvOf(x, c)).length + x.A.filter(u => x.len(u) === u.lv).length; set(x, x.B.slice(0, n), { ap: u => half(x.st(u, 'ap')), hp: u => half(x.st(u, 'hp')) });
    if (gc(x, x.me, named('의기투합')).length) { const c = hc(x.me).find(c => is(x, c, 'U')); if (c) { const v = x.nlen(x.card(c)), at = x.card(c).at; Object.assign(c, { lvOv: v, lvPerm: true, costOv: { a: { [at]: v }, t: v } }); } } },
  M03350: x => { const L = x.A.slice(0, 3), human = L.length && L.every(u => x.d(u).race === '휴먼'); for (const u of L) upg(x, u, ['하급강화', '중급강화', '상급강화'], 3); if (human) x.status(L, '하급스트랭스', 3); },
  M03356: x => { const n = 2 * x.A.filter(u => x.d(u).aff === '연합국').length; if (n) add(x, x.B, AH(-n)); for (const c of hc(x.me)) if (x.card(c).n === '인조흡혈신') c.tmOv = '공방'; },
  M03357: x => { const A = x.A.filter(u => x.d(u).aff === '연합국'); if (!A.length) return; const has = n => gc(x, x.me, named(n)).length > 0, L = x.B.slice(0, 3), m = has('메테오'), f = has('파이어볼'), v = has('볼케이노');
    if (m) add(x, L, { hp: -2 }); if (f) add(x, L, { dp: -2 }); if (v) add(x, L, { dp: -1, hp: -1 }); if (!m && !f && !v) for (const u of A.slice(0, 3)) { add(x, [u], { ap: 1 }); u.kills = (u.kills || 0) + 1; } },
  M03360: x => { const a = x.A.find(u => x.d(u).aff === '연합국' && u.item && x.card(u.item).n === '탈렌티움'); if (!a) return; const n = Math.min(10, x.st(a, 'ap')); if (n) x.pool(x.B, n, PHYS); const t = F(x.me).find(u => x.d(u).aff === '연합국'); if (t) extend(x, t, '라이즈업', 2); },
  M03361: x => { const m = x.magics(x.foe).length; if (m) add(x, x.B.slice(0, x.A.filter(u => x.d(u).aff === '연합국').length >= 2 ? 3 : 2), { dp: -4 * m }); },
  M03362: x => { const c = hc(x.me).find(c => !is(x, c, 'L')); if (!c) return; const n = x.nlen(x.card(c)), t = cards(x.foe).find(o => ln(x, o) === n); if (!['강제귀환', '소드플랜터', '신성연구회장', '클라리스'].includes(x.card(c).n)) toss(x, x.me, c); if (t) x.vanish([t]); if (t && t.kind === 'M' && x.foe.field[t.slot] === t) x.kill([t]); },
  M03363: x => { const L = x.A.filter(u => x.d(u).aff === '크룩스교국'); for (const u of L) { extend(x, u, '하급스트랭스', 2); const s = u.st?.find(s => s.name === '탈렌티움각성'); if (s) s.left = 1; } },
  M03364: x => { if (!allU(x, d => d.aff === '다크로어')) return; const n = half(x.A.length); if (n && x.foe.life > 1) x.foe.life = Math.max(1, x.foe.life - n); const k = hc(x.me).filter(c => is(x, c, 'U') && x.card(c).aff === '다크로어').length + 2; add(x, x.B, { ap: -k, dp: -k }); },
  M03365: x => { let n = 0; for (const c of hc(x.me).filter(c => x.card(c).n === '탈렌티움')) if (toss(x, x.me, c)) n++; const had = x.A.filter(u => u.item && x.card(u.item).n === '탈렌티움'); for (const u of had) { x.breakItem(u); n++; }
    for (const u of x.B.slice().reverse().filter(u => !u.item).slice(0, n)) equip(x, u, '심장석');
    for (const u of had.filter(u => x.d(u).aff === '다크로어')) { toColor(x, u, 2); add(x, [u], AH(2)); } },
  M03367: x => { const a = x.A.find(u => x.d(u).aff === '연합국'), t = maxBy(x.B, u => x.st(u, 'hp')); if (!a || !t) return; const p = x.st(a, 'hp'), q = x.st(t, 'hp'); set(x, [a], { hp: q }); set(x, [t], { hp: p }); if (p <= 3 && x.live(t)) { t.affOv = '크룩스교국'; x.toFront(t); } },
  M03368: x => { for (const u of [...x.A, ...x.B]) { u.sealed = 'perm'; u.gsk = null; u.noAbility = true; } },
  M03371: x => { const already = x.A.filter(u => x.skill(u).split('/').includes('저주공격')), g = skillObj(x, '저주공격'); grantP(x, [...x.A, ...x.B], '저주공격'); for (const u of [...x.A, ...x.B]) if (u.sealed === 'perm') u.sealed = false;
    if (g) for (const P of [x.me, x.foe]) for (const c of hc(P)) if (is(x, c, 'U')) { if (P === x.me && String(x.card(c).sk || '').split('/').includes('저주공격')) c.hm = [...(c.hm || []), { s: 'ap', d: 2 }, { s: 'hp', d: 2 }]; c.gsk = { ...g }; } add(x, already, AH(2)); },
  M03374: x => { if (!x.A.some(u => x.eq(u, '야수') && u.lv >= 4)) return; const a = x.empty(x.me) + x.empty(x.foe), b = x.handEmpty(x.me) + x.handEmpty(x.foe), [p, q] = x.B; if (p && a) x.hp([p], a); if (q && b) x.hp([q], b); },
  M03379: x => { const d = Math.abs(x.me.life - x.foe.life); if (d) { if (x.B[0]) x.hp([x.B[0]], d); return; } let k = 0; for (const c of hc(x.foe).slice(0, x.B.length)) if (toss(x, x.foe, c)) k++; if (k) nextSoul(x.me, '금속', k); },
  M03383: x => { const n = x.handEmpty(x.foe); if (n) nextSoul(x.me, '빛', n); if (x.me.life <= x.foe.life) x.me.life += 1; },
  M03386: x => { const wi = d => d.aff === '위나라', A = x.A.filter(u => wi(x.d(u))); x.status(A, '광폭화', 3); x.status(A, '고갈', 3); if (fieldAll(x, wi)) { const m = magicsLv(x, A.length); if (m) x.kill([m]); } },
  M03387: x => { if (!fieldAll(x, d => d.aff === '위나라')) return; if (hc(x.me).length !== hc(x.foe).length) { for (const u of x.B.slice(0, 2)) toHandOf(x, u, x.foe); } else if (x.B[0]) x.vanish([x.B[0]]); },
  M03388: x => { if (!allU(x, d => d.aff === '위나라')) return; const n = half(x.B.length); if (n) { x.me.life += n; x.me.nextSoul.t += n; } },
  M03390: x => { const a = hc(x.me).find(c => x.card(c).aff === '오나라'), b = hc(x.foe).find(c => !is(x, c, 'L')); if (!a) return; if (!b) return void toss(x, x.me, a); const diff = x.card(a).t !== x.card(b).t; toss(x, x.me, a); toss(x, x.foe, b); const o = cards(x.foe)[0];
    if (diff && o && x.handEmpty(x.foe)) { if (o.kind === 'U') toHandOf(x, o, x.foe); else { x.foe.field[o.slot] = null; x.addHand(x.foe, o.card); } } },
  M03391: x => { const o = d => d.aff === '오나라'; if (!fieldAll(x, o) || !hc(x.me).some(c => o(x.card(c)))) return; const a = x.A.at(-1); x.status([a], '데스', 4); const n = Math.min(25, sum(K3, k => x.raw(a, k))); if (n) x.pool(x.B.slice(0, 2), n); },
  M03396: x => { const g = d => d.aff === '군웅', n = hf(x, x.me, g) - 1;   /* 발동 중인 자신은 안 셈(원작) */ if (n) { add(x, x.A.filter(u => g(x.d(u))), AH(n)); if (x.B[0]) add(x, [x.B[0]], AH(-n)); }
    if (hf(x, x.me, d => ['여포', '여포봉선', '초선', '폐월초선'].includes(d.n)) && x.handEmpty(x.me)) {   // 넷 중 1장만 있으면 됨(12-25 원작 확인)
      const [c] = take(x, x.me, named('초절무쌍')); if (c) x.addHand(x.me, c); } },
  M03398: x => { if (!allU(x, d => d.aff === '오나라') || !x.back(x.me, '곤륜')) return; const a = x.A.length, b = x.B.length; x.vanish([...x.A, ...x.B]); const n = Math.floor((b - a) / 2); if (n <= 0) return; for (const c of hc(x.me).slice(0, n)) toss(x, x.me, c); x.dropLands(x.me, l => x.card(l).n === '곤륜', n); },
  M03399: x => { if (!fieldAll(x, d => d.aff === '오나라')) return; const n = x.back(x.me, '곤륜'); if (!n) return; x.hp(x.B.slice(0, n), 6); x.dropLands(x.me, l => x.card(l).n === '곤륜', 1); },
  M03400: x => { const a = x.A.find(u => !u.item); if (a) { sym(x, [a], ['ap'], '▲', true); equip(x, a, '초콜릿'); } if (hf(x, x.me, d => d.n === '로맨틱페어리')) { const t = x.B.at(-1); if (t) { equip(x, t, '초콜릿'); t.acted = true; } } },
});
// 핸드 1번끼리 레벨 홀짝이 같음
const sameLv = x => { const a = x.me.hand[0], b = x.foe.hand[0]; return !!a && !!b && lvOf(x, a) % 2 === lvOf(x, b) % 2; };
const lands = (x, n) => x.back(x.me, n);
const hfc = (x, ...n) => hf(x, x.me, named(...n));
Object.assign(P_, {
  M03410: x => { const d = x.pureSoul('불') ? 4 : 3; x.hp(x.B.slice(0, 2), d); if (x.me.life > x.foe.life && x.me.life > 1) x.me.life -= 1;
    const m = x.magics(x.me).find(m => nameOf(x, m) === '세알침탈'); if (m) x.me.field[m.slot] = null; },
  M03414: x => { if (x.A.length > 1) return; const k = half(x.turn % 10), L = cards(x.foe).slice(0, k); x.vanish(L.filter(o => o.kind === 'U')); x.kill(L.filter(o => o.kind === 'M'));
    const n = L.filter(o => x.foe.field[o.slot] !== o).length; for (const c of hc(x.me).slice(0, n)) toss(x, x.me, c); if (half(n)) x.foe.life += half(n); },
  M03416: x => { const n = x.me.back.filter(l => x.card(l).race === '에카마엘').length; if (!n) return; let d = Math.min(5, n);
    if (x.srcLv() >= 4) { const [c] = take(x, x.me, named('디멘션트리거')); if (c) d = Math.min(6, d + 1); } x.dmg(x.B, d, PHYS); },
  M03417: x => { const e = x.handEmpty(x.foe), dp = L => sum(L, u => x.d(u).dp || 0), d = hc(x.foe).length - 1 + (dp(x.A) < dp(x.B) ? 1 : 0);
    if (e && d > 0) x.hp(x.B.slice(0, e), d); const k = x.handEmpty(x.me), v = ceil2(hc(x.me).length); if (k && v) add(x, F(x.me).slice(0, k), { ap: v }); },
  M03429: x => { if (!allU(x, d => d.race === '뱀파이어')) return; const a = x.A.at(-1); if (!a) return; const n = x.up(a); if (!n) return; const L = x.B.slice(0, n); set(x, L, AH(2)); x.grant(L.filter(x.live), '일반공격'); toColor(x, a, 1); },
  M03434: x => { const n = gc(x, x.me, named('아침의환영', '환상의얼음성')).length + hfc(x, '아침의환영', '환상의얼음성'); if (!n) return; const L = x.A.filter(u => x.d(u).race === '일루젼').slice(0, n); if (x.attacking()) x.status(L, '상급강화', 2); else x.status(L, '상급스트랭스', 3); },
  M03441: x => { const bb = d => d.aff === '빛바람용병단', A = x.A.filter(u => u.item && bb(x.d(u))), n = x.magics(x.foe).length, T = x.B.slice(0, n), H = hc(x.me).filter(c => bb(x.card(c)));
    if (!T.length || !H.length || H.length < half(T.length)) return; perm(x, A, { ap: 1 }); x.vanish(T); for (const c of H.slice(0, half(T.filter(u => !x.live(u)).length))) toss(x, x.me, c); },
  M03442: x => { const a = x.A.filter(u => x.d(u).aff === '트윙클').at(-1); if (!a) return; const n = Math.min(5, half(x.st(a, 'ap'))); if (n) add(x, x.A.filter(u => x.d(u).aff === '빛바람용병단'), AH(n)); upAdd(x, a, -1); },
  M03444: x => { if (!x.me.back.length) return; x.land(x.me); let n = 5; const [c] = take(x, x.me, named('산불'));
    if (c) { n = 6; const H = hc(x.foe); if (H.length) toss(x, x.foe, minBy(H, h => is(x, h, 'L') ? 1 : lvOf(x, h))); } nextSoul(x.me, '불', n);
    const m = x.magics(x.me).find(m => nameOf(x, m) === '불의산'); if (m) x.me.field[m.slot] = null; },
  M03457: x => { const a = x.A[0]; if (!a) return; x.status([a], '중급분노', Infinity); const c = hc(x.foe).find(c => !is(x, c, 'L') && lvOf(x, c) === a.lv); if (c) toss(x, x.foe, c); },
  M03466: x => { if (x.pureSoul('암흑')) { const L = x.B.slice(-2).reverse(); x.status(L, '데스', 2); x.status(L, '중급중독', 2); x.status(L, '중급블라인드', 2); } if (sameLv(x)) x.hero('다크소울'); },
  M03469: x => { if (x.pureSoul('숲') && x.B.length) { const k = [...hc(x.me), ...hc(x.foe)].filter(c => ['L', 'U', 'I'].includes(x.card(c).t)).length, n = Math.max(3, k + 1); for (const u of [...new Set([x.B[0], x.B.at(-1)])]) add(x, [u], AH(-(n + (x.eq(u, '야수') ? 2 : 0)))); } if (sameLv(x)) x.hero('포레스트소울'); },
  M03473: x => { const n = Math.min(4, lands(x, '켈타인의성') + lands(x, '망자의휴식처')); if (!n) return; x.hp(x.B.slice(0, 2), n); add(x, x.A.filter(u => x.d(u).at === '암흑').slice(0, 2), { hp: n }); },
  M03479: x => { const n = x.A.filter(u => x.d(u).at === '빛').length; if (!n) return; let k = 0; for (const c of hc(x.foe).filter(c => is(x, c, 'M') && lvOf(x, c) <= n).slice(0, n)) { const [m] = born(x, x.card(c).n, 'empty', 1, false, x.foe.i); if (!m) break; m.card = c; m.lv = lvOf(x, c); x.foe.hand[x.foe.hand.indexOf(c)] = null; x.toFront(m); k++; } add(x, x.A, AH(k + 1)); },
  M03481: x => { let n = Math.min(10, sum([...x.A, ...x.B], u => u.kills || 0)); const [c] = take(x, x.me, named('살인누명')); if (c) n += 5; if (n) x.pool(x.B, n, PHYS); },
  M03482: x => { const more = hf(x, x.me, d => d.n === '환청' || (d.t === 'M' && (d.race === '머메이드' || d.n === '환청'))) > 0, L = x.B.slice(0, more ? 3 : 2); set(x, L, { ap: 0 }); sym(x, L, ['ap'], '▼'); x.hp(L.filter(x.live), 3); },
  M03485: x => { const one = d => d.t === 'U' && x.nlen(d) === 1; if (!x.A.some(u => one(x.d(u)))) return; perm(x, x.A.filter(u => one(x.d(u))), AH(1)); for (const c of hc(x.me)) if (one(x.card(c))) c.hm = [...(c.hm || []), { s: 'ap', d: 1, perm: true }, { s: 'hp', d: 1, perm: true }];
    const n = Math.max(0, ...cards(x.foe).map(o => ln(x, o))); if (n) x.hp(x.B.slice(0, 3), n); },
  M03486: x => { const four = d => x.nlen(d) === 4, n = hf(x, x.me, four); if (n) x.pool(x.B, n, ['hp']); const c = hc(x.foe).find(c => four(x.card(c))); if (c) toss(x, x.foe, c); },
  M03489: x => { const k = lands(x, '용궁'), v = Math.min(4, half(k)); if (v) add(x, x.A, AH(v)); if (k >= 1) nextSoul(x.me, '물', 2); if (k >= 2) x.me.lp += 1; },
  M03491: x => { const n = lands(x, '고성'); if (!n) return; for (const u of x.B.slice(0, Math.min(4, n))) u.sealed = u.sealed === 'perm' ? 'perm' : 'turn'; add(x, x.A.filter(u => x.d(u).at === '금속').slice(0, 2), AH(n)); },
  M03494: x => { const a = x.A[0]; if (!a) return; a.affOv = '갬블러'; let n = x.me.hand.filter((c, i) => c && !is(x, c, 'L') && lvOf(x, c) === i + 1).length; if (hfc(x, '웹오브디시트') || gc(x, x.me, named('웹오브디시트')).length) n++; if (n) add(x, x.B.slice(0, 2), AH(-n)); },
  M03497: x => { if (!fieldAll2(x, u => x.skill(u).split('/').includes('흡혈공격'))) return; const c = hc(x.foe).find(c => is(x, c, 'U'));
    if (c) { if (freeSlot(x.me.field, 'last') < 0) return; const u = put(x, c, 'last'); if (u) { x.foe.hand[x.foe.hand.indexOf(c)] = null; equip(x, u, '블러드로즈'); } } else equip(x, x.A[0], '피흘리는방패'); },
  M03501: x => { const v = Math.max(0, ...x.me.back.map(l => x.card(l).prod?.a?.숲 || 0)), R = x.A.filter(u => x.d(u).race === '래빗'); if (v) add(x, x.B.slice(0, 3 + R.length), AH(-v)); if (R.length) perm(x, R, AH(1)); },
  M03502: x => { const g = u => x.d(u).aff === '길단'; if (x.A.length < 2 || !g(x.A[0]) || !g(x.A.at(-1))) return; const L = x.B.slice(0, ceil2(x.A.filter(g).length)); set(x, L, AH(1)); x.grant(L.filter(x.live), '일반공격');
    for (const u of [x.A[0], x.A.at(-1)]) if (u.coin.ap?.op === '+') u.coin = { ...u.coin, ap: { ...u.coin.ap, per: 1, n: 5 } }; },
  M03503: x => { const a = x.A.find(u => x.d(u).aff === '머시너리'); if (a && x.B[0]) { const v = x.st(a, 'ap'); if (v) x.hp([x.B[0]], v); }
    const f = d => d.t === 'U' && ['U03549', 'U06683', 'U07103'].some(k => x.S.cards[k] === d); const [g] = take(x, x.me, f); if (g) { if (!put(x, g, 'last', true)) x.me.grave.push(g); return; }
    const c = hc(x.me).find(c => f(x.card(c))); if (c && put(x, c, 'last', true)) x.me.hand[x.me.hand.indexOf(c)] = null; },
  M03504: x => { const n = x.A.filter(u => x.d(u).aff === '사막왕국').length, t = n && x.foe.field[n - 1]; if (t) { if (t.kind === 'U') x.vanish([t]); else x.kill([t]); }
    const H = hc(x.me).filter(c => x.card(c).n === '신기루암살단'); for (const c of H) { lower(x, c, 2, 1); c.tmOv = '공방'; } if (!H.length && x.handEmpty(x.me)) { const [c] = take(x, x.me, named('신기루암살단')); if (c) x.addHand(x.me, c); } },
  M03507: x => { const n = ceil2(hf(x, x.me, d => d.t === 'U' && d.aff === '가드')), d = hc(x.foe).length; if (n && d) add(x, x.B.slice(0, n), AH(-d)); if (d <= 3) equip(x, F(x.me).find(u => x.d(u).aff === '가드'), '팔라딘실드'); },
  M03510: x => { const a = x.A.at(-1); if (a) grantP(x, [a], '리크리에이트'); if (hc(x.me).some(c => is(x, c, 'I'))) add(x, x.B.slice(0, 2), AH(-3)); },
  M03513: x => { const L = x.B.slice(0, lands(x, '왕궁폐허')); if (!L.length) return; add(x, L, { dp: -2, hp: -2 }); x.grant(L.filter(x.live), L.length <= 2 ? '솔감소' : '일반공격'); },
  M03514: x => { const n = lands(x, '숲의경계') + 1, t = x.B[0]; if (!t || t.lv > n) return; const d = Math.max(0, ...x.B.map(u => x.st(u, 'hp'))), lv = t.lv; x.dmg([t], d, PHYS); if (d > 0 && lv <= 3) { x.me.nextSoul.a.숲 = (x.me.nextSoul.a.숲 || 0) + 4; x.me.nextSoul.t += 5; } },
  M03515: x => { const k = lands(x, '세알성당') * 2; let lv = null, id = null; const h = hc(x.me).find(c => is(x, c, 'I') && lvOf(x, c) <= k);
    if (h) { lv = lvOf(x, h); id = h.id; } else { const u = x.A.find(u => u.item && x.ilv(u) <= k); if (u) { lv = x.ilv(u); id = u.item.id; } }
    if (!id || !equip(x, x.A.find(u => !u.item), id)) return; const E = cards(x.foe), t = E.find(o => o.lv === lv) || E.find(o => o.lv < lv); if (t) { if (t.kind === 'U') x.vanish([t]); else x.kill([t]); } },
  M03516: x => { const m = magicsLv(x, lands(x, '동트는사막') + 2); if (!m) return; const lv = m.lv; x.kill([m]); if (lv) x.dmg(x.B, lv, PHYS); },
  M03517: x => { const L = hc(x.me).slice(0, lands(x, '공성기지')); for (const c of L) { x.me.hand[x.me.hand.indexOf(c)] = null; x.me.deck.unshift(c); } x.me.life += L.length; const d = Math.abs(hc(x.me).length - hc(x.foe).length); if (d) add(x, x.B.slice(0, 3), AH(-d)); },
  M03520: x => { add(x, x.B, all3(-1)); const a = x.A.find(u => x.d(u).n === '윈디'), c = hc(x.me).find(c => x.card(c).n === '윈디');
    if (a) perm(x, [a], AH(3)); else if (c) c.hm = [...(c.hm || []), { s: 'ap', d: 3, perm: true }, { s: 'hp', d: 3, perm: true }]; else { const [g] = take(x, x.me, named('윈디')); if (g && !put(x, g, 'last')) x.me.grave.push(g); } },
  M03524: x => { const n = ceil2(hf(x, x.me, d => d.race === '엘프')), m = magicsLv(x, n); if (!m) return; const lv = m.lv; x.kill([m]); add(x, x.A.filter(u => x.d(u).race === '엘프').slice(0, 2), { ap: lv + 1 }); },
  M03530: x => { const M = x.A.filter(u => x.d(u).race === '머메이드'); if (x.attacking()) { const d = half(sum(M.slice(0, 2), u => x.st(u, 'hp'))), a = x.B[0], b = x.B.slice(1).find(u => x.has(u, '참')); if (d) x.hp([a, b].filter(Boolean), d); }
    else if (M.length) x.status(x.B.filter(u => u.lv < M[0].lv).slice(0, 2), '행동불능', 1); },
  M03532: x => { const n = new Set([...x.A.map(u => x.d(u)), ...hc(x.me).map(c => x.card(c))].filter(d => d.t === 'U' && d.aff === '칭고르').map(d => d.race)).size; const L = x.B.filter(u => u.lv <= n); if (!L.length) return; const t = maxBy(L, u => u.lv); t.affOv = '칭고르'; moveTo(x, t, x.me.i, 'last', true); },
  M03534: x => { const bb = d => d.aff === '빛바람용병단'; if (!fieldAll(x, bb)) return; const c = hc(x.me).find(c => bb(x.card(c))); if (!c) return; x.dmg(x.B.slice(0, 2), Math.min(4, lvOf(x, c) + 1), PHYS); lower(x, c, 1, 1); },
  M03542: x => { const k = new Set([...x.A.flatMap(u => x.d(u).eq || []), ...hc(x.me).filter(c => is(x, c, 'U')).flatMap(c => x.card(c).eq || [])]).size; if (k < 2) return; const L = x.B.filter(u => u.kills > 0);
    if (L.length) { const t = maxBy(L, u => u.kills); x.status([t], '천벌', 3); x.status([t], '감전', 3); }   // 천벌이 먼저(원작)
    else add(x, x.B, { dp: -1, hp: -2 }); },
});
// 필드 유닛이 모두(1장 이상)
function fieldAll2(x, f) { return x.A.length > 0 && x.A.every(f); }
// 유지비 n을 자기 속성 유소울로 영구히 변경
function toColor(x, u, n) { const at = x.card(u.card).at, base = u.soulOv || (u.ncs ? { a: {}, t: x.card(u.card).cost?.t || 0 } : u.card.costOv || x.card(u.card).cost) || { a: {}, t: 0 };
  const k = { a: { ...base.a }, t: base.t }, col = Object.values(k.a).reduce((p, q) => p + q, 0), m = Math.max(0, Math.min(n, x.up(u), k.t - col)); if (!m) return 0;
  k.a[at] = (k.a[at] || 0) + m; u.soulOv = k; upAdd(x, u, -m); return m; }
const toEnemyBack = (x, t) => { const G = x.foe.field, last = G.findLastIndex(Boolean); if (t.slot === last) return;
  if (last + 1 < G.length) relocate(x, t, x.foe.i, last + 1); else { for (let i = t.slot; i < G.length - 1; i++) { G[i] = G[i + 1]; if (G[i]) G[i].slot = i; } G[G.length - 1] = t; t.slot = G.length - 1; } };
const dead = (x, t) => x.foe.field[t.slot] !== t;
const vanishCard = (x, t) => { if (t.kind === 'U') x.vanish([t]); else x.kill([t]); };
const pure1 = x => x.attrKinds() === 1;
const heroClear = P => { for (const h of P.hero || []) h.c = 0; };
// 아군 핸드 + 필드 장착 + 소각장의 아이템 수
const items = (x, f) => hc(x.me).filter(c => f(x.card(c))).length + x.me.field.filter(u => u?.item && f(x.card(u.item))).length + gc(x, x.me, f).length;
const majority = (x, f) => { const L = [...hc(x.me).filter(c => is(x, c, 'U')).map(c => x.card(c)), ...x.A.map(u => x.d(u))]; return mostOf(L, f); };
// 소각장에서 조건에 맞는 카드를 n장까지 게임에서 삭제
const wipe = (x, P, f, n = 99) => take(x, P, f, n).length;
Object.assign(P_, {
  M03550: x => { const k = x.attrKinds(); if (k === 1) return; add(x, x.A, AH(2)); const n = x.A.length, any = x.mu(x.me) >= 1;
    const t = (any ? cards(x.foe) : x.magics(x.foe)).find(o => o.lv === n); if (t) x.kill([t]); if (any) heroClear(x.foe); },
  M03559: x => { const a = x.A.find(u => x.d(u).race === '에카마엘'), t = x.B[0]; if (a && t && t.lv < a.lv) { t.raceOv = '에카마엘'; moveTo(x, t, x.me.i); } },
  M03561: x => { const m = x.magics(x.foe)[0]; if (m && m.lv <= x.A.filter(u => x.d(u).race === '에카마엘').length) moveTo(x, m, x.me.i, 'last', true); },
  M03562: x => { if (x.turn < 6 || !x.handEmpty(x.foe)) return; const L = x.foe.back.at(-1); if (!L) return; const n = ln(x, L); x.foe.back.pop(); x.addHand(x.foe, L); add(x, x.A.filter(u => x.d(u).race === '에카마엘').slice(0, 2), AH(n)); },
  M03563: x => { const a = x.A.find(u => !u.item && x.d(u).race === '에카마엘'); if (!a || !equip(x, a, '전투식량')) return; const t = x.B.at(-1); if (t) x.vanish([t]); },
  M03565: x => { const eka = d => d.race === '에카마엘', n = ceil2(x.A.filter(u => eka(x.d(u))).length); if (!n) return; const L = x.B.filter(u => u.lv <= n); if (!L.length) return; x.status(L, '행동불능', 1);
    if (x.handEmpty(x.me)) { const [c] = take(x, x.me, d => d.t === 'U' && eka(d) && d.lv <= L.length); if (c) x.addHand(x.me, c); } },
  M03568: x => { const a = x.A[0]; if (!a) return; const n = x.len(a), T = cards(x.foe).filter(o => o.lv < n).slice(0, 2); if (!T.length) return;
    toHandOf(x, a, x.me); for (const t of T) { if (t.kind === 'U') toHandOf(x, t, x.foe); else if (x.handEmpty(x.foe)) { x.foe.field[t.slot] = null; x.addHand(x.foe, t.card); } }
    const k = x.magics(x.me).filter(m => ['타운포탈', '리콜'].includes(nameOf(x, m))).length; for (const c of hc(x.foe).slice(0, k)) toss(x, x.foe, c); },
  M03578: x => { if (!x.A.length || !majority(x, d => d.aff === '솔져') || !x.B.length) return; const t = x.B.length % 2 ? x.B[1] : x.B[0]; if (!t) return; const n = ceil2(x.len(t)); x.kill([t]); if (!x.live(t)) add(x, x.A.filter(u => x.d(u).aff === '솔져'), AH(n)); },
  M03579: x => { const H = x.A.filter(u => x.d(u).aff === '헬시리온'), n = H.length; if (!n) return; let k = 0; for (const P of [x.me, x.foe]) for (const m of x.magics(P)) if (m !== x.S.castM && m.lv <= n && x.handEmpty(P)) { P.field[m.slot] = null; x.addHand(P, m.card); k++; }
    for (const u of H.slice(0, k)) u.coin = { ...u.coin, ap: { op: '+', per: 9, n: 1 } }; },
  M03580: x => { if (!majority(x, d => d.aff === '빛바람용병단') || !x.B.length) return; const d = ceil2(x.len(minBy(x.B, u => u.lv))); if (d > 1) set(x, x.B.slice(0, 3), { ap: u => x.part(u, 'ap', d, Math.ceil), hp: u => Math.ceil(x.st(u, 'hp') / d) }); },
  M03582: x => { const c = hc(x.me).find(c => { const d = x.card(c); return d.t === 'L' && d.at === '불' && (d.lp || 0) <= 1; }); if (c && x.me.back.length < x.S.opt.backfield) { x.me.hand[x.me.hand.indexOf(c)] = null; x.me.back.push(c); }
    const t = x.B.at(-1); if (t && x.me.back.length) x.dmg([t], x.me.back.length, PHYS); },
  M03583: x => { let k = 0; for (const c of hc(x.foe).filter(c => is(x, c, 'M') || is(x, c, 'E')).slice(0, 2)) if (toss(x, x.foe, c)) k++; if (!k) return; x.kill(x.magics(x.me).filter(m => nameOf(x, m) !== '노파와물그릇').slice(0, k)); x.me.nextSoul.t -= k; },
  M03584: x => { const n = hf(x, x.me, d => d.t === 'U'), last = x.B.at(-1); if (!last) return; const L = x.B.slice(0, -1).slice(0, n); if (!L.length) return; x.hp(L, 2); x.hp([last], L.length * 2); },
  M03585: x => { const a = x.A.find(u => !u.item); if (a) { const [c] = take(x, x.me, d => d.t === 'I' && d.at === '금속' && d.lv <= 3); if (c && !equip(x, a, c.id)) x.me.grave.push(c); } const m = x.magics(x.foe)[0]; if (m) toEnemyBack(x, m); },
  M03589: x => { if (!majority(x, d => d.race === '고블린')) return; const [c] = x.me.field.some(o => !o) ? take(x, x.me, d => d.t === 'U' && d.race === '고블린') : []; if (c) { const u = put(x, c); if (!u) x.me.grave.push(c); else if (u.lv >= 4) x.status([u], '스피시즈', 2); }
    const t = x.B.find(u => u.item); if (t) x.vanish([t]); },
  M03591: x => { const L = x.A.filter(u => x.d(u).race === '버그').slice(0, 3); if (!L.length) return; const lord = L.some(u => x.d(u).aff === '로드'); add(x, L, all3(1)); x.pool([...x.B].reverse(), 3 * L.length, lord ? ['hp'] : PHYS); },
  M03592: x => { const a = x.A.filter(u => x.d(u).aff === '길단').at(-1), n = a ? x.coinN(a, 'ap') : 0; if (!n) return; const L = x.B.slice(0, 2); x.hp(L, n); if (!L.some(u => !dead(x, u))) return;
    const c = hc(x.foe).find(c => is(x, c, 'U')); if (c && freeSlot(x.foe.field, 'last') >= 0) { const u = put(x, c, 'last', true, x.foe.i); if (u) { x.foe.hand[x.foe.hand.indexOf(c)] = null; x.status([u], '중급망각', 2); } } },
  M03594: x => { const has = d => d.n.includes('평화선언'); if (!cards(x.me).some(o => has(x.card(o.card))) && !hc(x.me).some(c => has(x.card(c)))) return;
    const v = cards(x.me).some(o => { const d = x.card(o.card); return has(d) && d.n !== '거짓평화선언'; }) ? 7 : 3; add(x, x.B.slice(0, 3), AH(-v)); },
  M03600: x => { const stone = d => d.n === '괴수봉인석', n = items(x, stone) + 1, more = x.A.some(u => u.item && stone(x.card(u.item))) ? 1 : 0; add(x, x.B.slice(0, n), { dp: -3, hp: -(3 + more) }); },
  M03616: x => { const [c] = take(x, x.foe, d => d.t === 'M'); if (!c) return; const u = put(x, c); if (!u) { x.foe.grave.push(c); return; } const d = x.card(c), n = lvOf(x, c) + ((d.race && d.race !== '없음') || (d.aff && d.aff !== '없음') ? 1 : 0);
    const L = x.A.filter(u => x.d(u).race === '놀'); if (n) { add(x, L, AH(n)); x.coin(L.filter(x.live), n); } },
  M03622: x => { const L = x.foe.field.slice(0, 2).filter(u => u?.kind === 'U'), had = x.magics(x.foe).length > 0; set(x, L, { hp: u => Math.floor(x.st(u, 'hp') / 4) }); if (had) { heroClear(x.foe); x.me.nextSoul.t += 1; } },
  M03623: x => { if (!pure1(x)) return; const g = gc(x, x.me).length, a = Math.floor(g / 10) % 10, b = g % 10, [p, q] = x.B; if (p && a) x.hp([p], a); if (q && b) x.hp([q], b); if (b) wipe(x, x.me, () => true, b); },
  M03624: x => { if (!pure1(x)) return; const n = hc(x.me).length + hc(x.foe).length; if (n) x.pool(x.B.slice(0, 2), n, PHYS); const m = x.magics(x.me).find(m => nameOf(x, m) === '윤회의사슬'); if (m) x.kill([m]); },
  M03625: x => { if (!pure1(x)) return; const t = cards(x.foe)[0]; if (!t) return; const lv = t.lv; x.foe.field[t.slot] = null; if (t.item) x.foe.grave.push(t.item); x.foe.deck.unshift(t.card); const L = F(x.foe).slice(0, lv); unsym(x, L, ['ap'], ['▲', '★'], true); add(x, L, { ap: -3 }); },
  M03627: x => { if (!pure1(x) || !x.A.length) return; const A = x.A.slice(0, 3), d = Math.min(6, ceil2(sum(A, u => x.st(u, 'ap')))), E = x.B; if (d && E.length) x.hp([...new Set([E[0], E.at(-1)])], d); add(x, A, { ap: 1 }); },
  M03631: x => { if (x.B.length) { const t = maxBy(x.B, u => x.d(u).dp || 0), c = t.card; x.foe.field[t.slot] = null; if (t.item) x.foe.grave.push(t.item); c.hm = [{ s: 'ap', set: 0, perm: true }, { s: 'dp', set: 0, perm: true }, { s: 'hp', set: 1, perm: true }]; c.costOv = { a: {}, t: cost(x, c).t }; x.me.deck.unshift(c); } x.hero('파이어파워'); },
  M03632: x => { const t = cards(x.foe)[0]; if (t) { toEnemyBack(x, t); const d = Math.min(4, cards(x.foe).length); x.dmg(F(x.foe).filter(u => u !== t), d, PHYS); } x.hero('워터파워'); },
  M03634: x => { const H = hc(x.foe).slice(0, 4); x.B.slice(0, x.A.length).slice(0, 4).forEach((u, i) => { if (H[i]) x.dmg([u], x.nlen(x.card(H[i])), PHYS); }); x.hero('메탈파워'); },
  M03636: x => { const t = x.B[0]; if (t) { x.hp([t], 5); if (!dead(x, t) && F(x.foe).filter(u => x.live(u)).length > 1) x.pool(F(x.foe).reverse(), 9, ['hp']); } x.hero('세인트파워'); },
  M03638: x => { if (!hf(x, x.me, named('임페릴나이트'))) return; x.grant(x.B, '일반공격'); for (const n of ['희생자', '제물탐색자']) if (x.handEmpty(x.me)) { const [c] = take(x, x.me, d => d.t === 'U' && d.n === n); if (c) x.addHand(x.me, c); } nextSoul(x.me, '암흑', 3); },
  M03639: x => { if (!hf(x, x.me, named('리라텐위자드'))) return; const [a, b] = x.B; if (a) x.hp([a], 5); const n = Math.min(5, gc(x, x.me, named('블루플레임')).length); if (b && n) x.hp([b], n); },
  M03640: x => { if (!hf(x, x.me, named('아쿠아스피릿'))) return; x.dmg(x.B.slice(0, 3), 3, PHYS); const t = F(x.foe).find(u => !x.has(u, '질식')); if (t) x.status([t], '질식', 2); },
  M03641: x => { if (!hf(x, x.me, named('로케카에삭'))) return; const n = sum(x.A, u => x.up(u)) + sum(x.magics(x.me), m => Math.max(0, (m.lv || 0) - Object.values((m.card.costOv || x.card(m.card).cost || {}).a || {}).reduce((a, b) => a + b, 0))) + x.A.filter(u => x.d(u).n === '로케카에삭').length; if (n) x.pool(x.B, n, ['hp']); },
  M03648: x => { const d = x.turn % 10, t = x.B.find(u => x.st(u, 'hp') > d); if (!t) return; x.kill([t]); if (!x.live(t)) x.me.nextSoul.t -= 1; },
  M03650: x => { const t = x.B[0]; if (!t) return; if (x.foe.grave.some(c => is(x, c, 'I'))) x.vanish([t]); else { equip(x, t, '모조단검'); add(x, [t], { hp: -1 }); } },
  M03651: x => { const t = x.B[0]; if (!t) return; const soul = u => u.ncs ? cost(x, u.card).t : x.colored(u), n = Math.max(...x.B.map(soul)) + 1, many = x.B.length >= 2; x.hp([t], n); if (!many) return;
    const a = maxBy(F(x.foe), u => x.up(u)); if (!a) return; upAdd(x, a, 1); const b = maxBy(F(x.foe), u => x.up(u)); x.hp([b], x.up(b) + 1); },
  M03653: x => { if (freeSlot(x.me.field, 'last') < 0) return; const f = d => d.t === 'M' || d.t === 'U'; const c = hc(x.foe).find(c => f(x.card(c)));
    if (c) { if (put(x, c, 'last', true)) x.foe.hand[x.foe.hand.indexOf(c)] = null; return; } const [g] = take(x, x.foe, f); if (g && !put(x, g, 'last', true)) x.foe.grave.push(g); },
  M03655: x => { const L = x.A.filter(u => x.d(u).race === '고블린'), n = ceil2(L.length); if (!n) return; const done = [];
    for (const u of L) { const d = Math.min(n, 10 - u.lv); if (d <= 0) continue; const base = u.soulOv || (u.ncs ? { a: {}, t: x.card(u.card).cost?.t || 0 } : u.card.costOv || x.card(u.card).cost) || { a: {}, t: 0 }; u.soulOv = { a: { ...base.a, 불: (base.a.불 || 0) + d }, t: base.t + d }; u.lv += d; if (u.lvBack != null) u.lvBack += d; done.push(u); }
    grantP(x, done, '솔생성'); },
  M03659: x => { const axe = d => d.n === '먼지의도끼', n = ceil2(hf(x, x.me, d => d.t === 'U' && d.aff === '라티노반')), d = x.foe.field.filter(u => u?.item && axe(x.card(u.item))).length + gc(x, x.foe, axe).length + 2; if (n) add(x, x.B.slice(0, n), AH(-d)); wipe(x, x.foe, axe); },
  M03667: x => { if (x.handEmpty(x.me)) { const [c] = take(x, x.me, d => d.t === 'U' && d.aff === '마르힐라' && (d.sk || '').split('/').includes('페이트')); if (c) x.addHand(x.me, c); } const n = hf(x, x.me, d => d.t === 'U' && d.aff === '마르힐라') + 1; if (x.B[0]) add(x, [x.B[0]], AH(-n)); },
  M03668: x => { const c = [...x.me.grave].reverse().find(c => c !== x.src && is(x, c, 'U') && x.card(c).race === '스켈톤'); if (!c) return; const n = ceil2(hf(x, x.me, d => d.t === 'U' && d.race === '스켈톤')); if (n) x.hp(x.B.filter(u => u.lv <= x.card(c).lv), n); },
  M03675: x => { let n = 0; for (const P of [x.me, x.foe]) for (const c of P.hand.slice(0, 2).filter(Boolean)) { if (is(x, c, 'L')) n++; toss(x, P, c); } x.me.nextSoul.t += n; },
  M03680: x => { const a = x.A.find(u => x.d(u).aff === '솔져'), c = hc(x.me).find(c => is(x, c, 'U') && x.card(c).aff === '솔져'); if (!a || !c) return; const lv = a.lv, old = a.card, slot = a.slot, i = x.me.hand.indexOf(c);
    x.me.field[slot] = null; if (a.item) x.me.grave.push(a.item); const [d] = born(x, c.id, 'empty'); if (!d) { x.me.field[slot] = a; return; } relocate(x, d, x.me.i, slot); d.card = c; d.lv = lvOf(x, c); d.acted = a.acted; x.me.hand[i] = old; add(x, [d], AH(lv + 1)); },
  M03681: x => { if (!fieldAll(x, d => d.race === '드워프')) return; x.status(x.B.slice(0, x.A.length), '만취', 1);
    for (const u of x.A) { if (x.has(u, '상급강화')) x.status([u], '만취', 2); else if (x.has(u, '중급강화')) x.status([u], '상급강화', 2); else if (x.has(u, '하급강화')) x.status([u], '중급강화', 2); else x.status([u], '하급강화', 2); } },
  M03682: x => { if (!allU(x, d => d.aff === '노블')) return; const moved = [];
    for (const u of x.B.filter(u => x.d(u).n === '농민')) { u.affOv = '노블'; if (moveTo(x, u, x.me.i, 'empty')) moved.push(u); }
    while (freeSlot(x.me.field, 'empty') >= 0) { const [c] = take(x, x.foe, d => d.t === 'U' && d.n === '농민'); if (!c) break; c.affOv = '노블'; const u = put(x, c, 'empty'); if (!u) { x.foe.grave.push(c); break; } moved.push(u); }
    for (const u of moved) equip(x, u, '윙부츠'); x.status(moved, '클랜', 2); },
  M03684: x => { const f = named('소울리스스컬', '크루얼펜던트'), n = gc(x, x.me, f).length; let k = 0; for (const u of x.B.filter(u => u.lv <= 3).slice(0, n)) if (moveNext(x, u)) k++; if (k) wipe(x, x.me, f, k); },
  M03686: x => { const k = wipe(x, x.me, named('블루매직북', '마나콜렉터'), x.B.length); if (k) x.pool(x.B.slice(0, k), k * 8, PHYS); },
  M03687: x => { const k = wipe(x, x.me, named('고대숲의연꽃', '성장의우리'), x.B.length); if (!k) return; const L = x.B.slice(0, k + 1); x.status(L, '행동불능', 1); for (const c of hc(x.foe)) if (!is(x, c, 'L') && x.card(c).at !== '없음') upSoul(x, c, L.length); },
  M03689: x => { const f = named('에이션트본', '잊혀진조각상'), n = gc(x, x.me, f).length, L = x.B.slice(0, n); if (!L.length) return; for (const u of L) { x.foe.field[u.slot] = null; if (u.item) x.foe.grave.push(u.item); x.foe.deck.unshift(u.card); } x.me.nextSoul.t += L.length; wipe(x, x.me, f, L.length); },
});
// 핸드의 유닛(원본), 핸드 AP
const hu = (x, P) => hc(P).filter(c => is(x, c, 'U'));
const handAp = (x, c) => { let v = parseInt(String(x.card(c).st || '').split('/')[0].replace(/[^\d]/g, ''), 10) || 0; for (const m of c.hm || []) if (m.s === 'ap') v = m.set ?? v + m.d; return v; };
// 아군·적 핸드에 상태 부여 능력 또는 섀도우를 가진 유닛이 없음
const quiet = x => ![...hu(x, x.me), ...hu(x, x.foe), ...x.A.map(u => u.card), ...x.B.map(u => u.card)].some(c => ST_YES.has(c.id) || !ST_NO.has(c.id) && (x.S.ab?.[c.id]?.sh?.length || (x.S.effects[c.id] || []).some(r => r[3] === 'apply_status')));   // 원작은 필드 유닛도 봄
const meer = (x, u) => x.d(u).race === '미어캣';
const trio = (x, ...n) => { const on = x.A.filter(u => n.includes(x.d(u).n)); return on.length ? { on, k: hf(x, x.me, named(...n)) } : null; };
Object.assign(P_, {
  M03691: x => { if (!quiet(x)) return; const [c] = take(x, x.me, d => d.t === 'U'); if (c && !put(x, c, 'last')) x.me.grave.push(c); },
  M03692: x => { if (!quiet(x)) return; const n = hu(x, x.me).length + hu(x, x.foe).length; if (n) x.dmg(x.B.slice(0, 2), n, PHYS); },
  M03693: x => { if (!quiet(x)) return; const n = hu(x, x.me).length; if (n > 1) set(x, x.B, { ap: u => x.part(u, 'ap', n, Math.floor), dp: u => Math.trunc(x.raw(u, 'dp') / n), hp: u => Math.floor(x.st(u, 'hp') / n) }); },
  M03694: x => { if (!quiet(x)) return; let k = 0; for (const c of hu(x, x.foe)) if (toss(x, x.foe, c)) k++; x.me.nextSoul.t -= k; },
  M03695: x => { if (!quiet(x)) return; const [p, q] = x.B, a = x.A[0], h = hu(x, x.me)[0]; const n = a ? x.st(a, 'ap') : 0, m = h ? handAp(x, h) : 0; if (p && n) x.dmg([p], n, PHYS); if (q && m) x.dmg([q], m, PHYS); },
  M03696: x => { if (!quiet(x)) return; const L = x.B.slice(0, hu(x, x.me).length); set(x, L, { ap: 0, dp: 0 }); sym(x, L, ['ap', 'dp'], '★'); },
  M03697: x => { if (!quiet(x)) return; const n = hu(x, x.me).length; x.kill(x.B.filter(u => x.up(u) === n)); },
  M03698: x => { const G = x.me.field, H = x.foe.field; for (let i = 0; i < G.length; i++) { const a = G[i], b = H[i]; if (a?.kind === 'U' && b?.kind === 'U' && b.lv > a.lv) { G[i] = b; H[i] = a; b.owner = x.me.i; a.owner = x.foe.i; } } if (x.mu(x.me) >= 1) x.hero('다크소울'); },
  M03699: x => { const t = x.B[0]; if (t) moveTo(x, t, x.me.i, 'next'); if (x.mu(x.me) >= 1) x.hero('파이어소울'); },
  M03700: x => { for (const c of hc(x.foe).filter(c => is(x, c, 'M'))) if (put(x, c, 'last')) x.foe.hand[x.foe.hand.indexOf(c)] = null; if (x.mu(x.me) >= 1) x.hero('워터소울'); },
  M03701: x => { const t = maxBy(x.B.filter(u => x.colored(u) > 0), u => x.colored(u)); if (t) { const n = half(x.up(t)); x.kill([t]); if (!x.live(t)) x.me.nextSoul.t -= n; } if (x.mu(x.me) >= 1) x.hero('포레스트소울'); },
  M03702: x => { for (const c of hu(x, x.me).slice(0, x.B.length)) if (put(x, c)) x.me.hand[x.me.hand.indexOf(c)] = null; if (x.mu(x.me) >= 1) x.hero('메탈소울'); },
  M03703: x => { const a = x.me.back.length, b = x.me.lp; x.kill(x.B.filter(u => u.lv === a || u.lv === b)); if (x.mu(x.me) >= 1) x.hero('어스소울'); },
  M03704: x => { const c = hu(x, x.me)[0]; if (c) { const lv = lvOf(x, c); toss(x, x.me, c); const t = x.B.find(u => u.lv > lv); if (t) toHandOf(x, t, x.me, true); } if (x.mu(x.me) >= 1) x.hero('세인트소울'); },
  M03705: x => { const c = hu(x, x.me)[0]; if (!c) return; toss(x, x.me, c); for (const e of hu(x, x.foe).slice(0, 2)) { if (!x.handEmpty(x.me)) break; x.foe.hand[x.foe.hand.indexOf(e)] = null; e.costOv = { a: {}, t: cost(x, e).t }; x.addHand(x.me, e); } },
  M03707: x => { const L = x.A.filter(u => x.d(u).race === '몬스터'), a = L[0]; let n = 0; for (const u of L) if (x.up(u) > 0) { upAdd(x, u, -1); n++; } if (a && n) add(x, [a], AH(n)); },
  M03708: x => { for (let i = 0; i < 2 && x.handEmpty(x.me); i++) { const [c] = take(x, x.me, d => d.t === 'U' && d.aff === '뮬도다' && d.lv <= 5); if (!c) break; x.addHand(x.me, c); } },
  M03710: x => { const c = x.me.hand[0], L = x.A.filter(u => x.d(u).aff === '파소에'); if (!c) return; if (is(x, c, 'L')) perm(x, L, AH(1)); else if (is(x, c, 'U')) perm(x, L, { ap: 2 }); },
  M03711: x => { const a = x.A.find(u => meer(x, u)), t = x.B[0]; if (!a) return; x.status([a], '행동불능', 1); if (t) { x.foe.field[t.slot] = null; if (t.item) x.foe.grave.push(t.item); x.foe.deck.unshift(t.card); } },
  M03712: x => { if (!majority(x, d => d.race === '버드')) return; const a = x.A.find(u => x.d(u).race === '버드'), i = x.me.hand.findIndex(c => c && is(x, c, 'U') && x.card(c).race === '버드'); if (!a || i < 0) return; const c = x.me.hand[i], slot = a.slot; x.me.hand[i] = a.card; if (a.item) x.me.grave.push(a.item); x.me.field[slot] = null; const u = put(x, c); if (!u) return; relocate(x, u, x.me.i, slot); nextSoul(x.foe, null, ceil2(x.colored(u))); },
  M03718: x => { const M = x.A.filter(u => meer(x, u)); if (!M.length) return; const top = maxBy(M, u => u.lv), R = M.filter(u => u !== top); x.status(R, '행동불능', 1); for (const t of x.B.slice(0, R.length + 1)) if (!toHandOf(x, t, x.foe)) x.kill([t]); },
  M03721: x => { const g = trio(x, '팔리시', '베니아', '디컨'); if (!g) return; add(x, g.on, AH(g.k)); const L = x.B.filter(u => u.lv <= g.k); if (L.length) x.kill([minBy(L, u => u.lv)]); },
  M03722: x => { const g = trio(x, '트윈폴', '폴락', '폴칸'); if (!g) return; set(x, x.B.slice(0, ceil2(g.k)), { ap: u => x.part(u, 'ap', 3, Math.floor), hp: u => Math.floor(x.st(u, 'hp') / 3) }); },
  M03724: x => { const g = trio(x, '엉클빅', '레이어', '퍼렌'), t = maxBy(x.B, u => u.lv); if (g && t) x.hp([t], g.k * 4); },
  M03725: x => { const names = ['슬린', '드레일', '트론'], a = x.A[0]; if (!a || !names.includes(x.d(a).n) || x.me.lp <= 0) return; x.me.lp -= 1; for (const n of names) if (n !== x.d(a).n) { const [c] = take(x, x.me, named(n)); if (c && !put(x, c)) x.me.grave.push(c); } },
  M03727: x => { if (!majority(x, d => d.race === '섀도우')) return; const a = x.A.find(u => x.d(u).race === '섀도우'), c = hu(x, x.me).find(c => x.card(c).race === '섀도우'); if (a && c) x.morphTo(a, c.id); },
  M03729: x => { const c = hu(x, x.me).find(c => x.card(c).aff === '뮬도다'); if (!c) return; toss(x, x.me, c); const t = x.B.find(u => { const k = x.skill(u); return k === '일반공격' || !k.includes('/') && DEF_ONLY(k); }); if (t) moveTo(x, t, x.me.i, 'last', true); }   // 방어기술만 가진 유닛도 공격은 일반공격(원작)
   ,
});
const fireItem = (x, id) => ['I01548', 'I01685'].includes(id) || (x.S.effects[id] || []).some(r => r[3] === 'grant_skill' && r[4] === 'skill=화염공격');
const handHp = (x, c) => { let v = parseInt(String(x.card(c).st || '').split('/')[2]?.replace(/[^\d]/g, ''), 10) || 0; for (const m of c.hm || []) if (m.s === 'hp') v = m.set ?? v + m.d; return v; };
const skOf = (x, c) => c.gsk?.name || x.card(c).sk || '일반공격';
const HSEL = x => [...x.A.map(u => x.d(u)), ...hc(x.me).map(c => x.card(c)).filter(d => d.t === 'U')];
// 필드의 마법까지 포함해 소멸
const gone2 = (x, L) => { for (const t of L) if (t.kind === 'U') x.vanish([t]); else x.kill([t]); };
Object.assign(P_, {
  M03665: x => { unsym(x, [...x.A, ...x.B], K3, ['★', '▲', '▼'], true); const n = [x.me, x.foe].flatMap(P => gc(x, P, d => d.t === 'M')).filter(c => DISPEL.has(c.id)).length; const L = x.A.filter(u => x.live(u) && x.d(u).aff === '농트').slice(0, n); if (L.length) x.status(L, '상급스트랭스', 3); },
  M03733: x => { if (!majority(x, d => d.race === '버드')) return; const c = hu(x, x.me).find(c => x.card(c).race === '버드'); if (c && put(x, c)) x.me.hand[x.me.hand.indexOf(c)] = null; const n = [...F(x.me).map(u => x.d(u)), ...hu(x, x.me).map(c => x.card(c))].filter(d => d.race === '버드').length; if (n && x.B[0]) add(x, [x.B[0]], AH(-n)); },
  M03735: x => { if (!x.pureSoul('불')) return; const n = x.A.filter(u => u.item && fireItem(x, u.item.id)).length; if (!n) return; for (const t of x.B.slice(-n).reverse()) if (!toHandOf(x, t, x.foe)) x.kill([t]); },
  M03736: x => { const sp = d => d.race === '스피릿', a = x.A.find(u => sp(x.d(u))); if (!a) return; const key = d => [...(d.eq || [])].sort().join(), k = key(x.d(a)); const c = hu(x, x.me).find(c => sp(x.card(c)) && key(x.card(c)) !== k); if (c) add(x, x.A.filter(u => sp(x.d(u))).slice(0, 2), { ap: handAp(x, c), hp: handHp(x, c) }); },
  M03737: x => { const cr = s => s === '치명공격', n = x.A.filter(u => cr(x.skill(u))).length; const T = [...x.B.slice(0, Math.max(1, n))]; grantP(x, T, '치명공격'); const H = hu(x, x.foe).slice(0, Math.max(1, n)), g = H.length ? skillObj(x, '치명공격') : null; if (g) for (const c of H) c.gsk = { ...g };
    const k = x.A.filter(u => cr(x.skill(u))).length + hu(x, x.me).filter(c => cr(skOf(x, c))).length; if (k) add(x, x.A, AH(k)); },
  M03738: x => { const ch = d => d.aff === '칭고르', H = hu(x, x.me).map(c => x.card(c)); if (!H.length || !x.A.length || !H.every(ch) || !x.A.every(u => ch(x.d(u)))) return; const n = x.A.length; const L = gc(x, x.foe, d => d.t === 'U' && d.lv <= n).reverse(); const c = maxBy(L, c => x.card(c).lv); if (!c) return; const u = put(x, c); if (!u) return; x.foe.grave.splice(x.foe.grave.indexOf(c), 1); u.affOv = '칭고르'; },
  M03739: x => { const dw = d => d.race === '드워프'; if (!fieldAll(x, dw)) return; const n = HSEL(x).filter(dw).length, L = x.B.slice(0, n); if (!L.length) return; x.status(L, '만취', 1); const a = x.A[0]; if (a) add(x, [a], { dp: L.length }); },
  M03740: x => { const nb = d => d.aff === '노블', n = half(wipe(x, x.me, nb)); const A = x.A.filter(u => nb(x.d(u))).slice(0, n); A.forEach((a, i) => { const b = x.B[i]; if (!b || !x.live(b)) return; const p = x.st(a, 'ap'), q = x.st(b, 'ap'); if (p < q) { set(x, [a], { ap: q }); set(x, [b], { ap: p }); } else if (p > q) x.dmg([b], p - q, PHYS); }); },
  M03741: x => { const u = x.me.field[2]; if (!u || u.kind !== 'U' || x.d(u).race !== '좀비') return; const n = x.up(u); x.status([u], '스피시즈', Infinity); x.me.nextSoul.t += n; },
  M03742: x => { const W = x.A.filter(u => x.d(u).race === '웜'), v = s => s === '흡혈공격'; grantP(x, W, '흡혈공격'); add(x, W, { ap: 2 }); const n = x.A.filter(u => v(x.skill(u)) || x.d(u).race === '웜').length + hu(x, x.me).filter(c => v(skOf(x, c)) || x.card(c).race === '웜').length; set(x, x.B.slice(0, n), { ap: 2 }); },
  M03745: x => { if (!fieldAll(x, d => d.aff === '농트')) return; const n = 2 * [...hc(x.foe), ...cards(x.foe).map(o => o.card), ...x.foe.grave].filter(c => DISPEL.has(c.id)).length; if (n) add(x, x.B, { ap: -n, dp: -n }); },
  M03747: x => { const fa = s => s === '페이트'; const n = x.A.filter(u => fa(x.skill(u))).length + hu(x, x.me).filter(c => fa(skOf(x, c))).length + gc(x, x.me, d => d.t === 'U' && fa(d.sk)).length; const a = x.A[0]; if (a && n) add(x, [a], AH(n)); const m = x.A.filter(u => fa(x.skill(u))).length; set(x, x.B.slice(0, m), { ap: u => half(x.st(u, 'ap')), hp: u => half(x.st(u, 'hp')) }); },
  M03749: x => { if (!x.A.length) return; const an = d => d.race === '애니멀', L = x.A.filter(u => an(x.d(u))), H = hu(x, x.me).filter(c => an(x.card(c))); add(x, L, { ap: 1, hp: 2 }); for (const c of H) c.hm = [...(c.hm || []), { s: 'ap', d: 1, perm: false }, { s: 'hp', d: 2, perm: false }]; const n = 3 * (L.length + H.length); if (n) x.pool(x.B.slice(0, 2), n); },
  M03758: x => { if (!majority(x, d => d.aff === '비술로')) return; let k = 0; const i = x.foe.back.findIndex(l => x.card(l).n === '용암폭포'); if (i >= 0) { x.dropLands(x.foe, l => x.card(l).n === '용암폭포', 1); k++; } k += wipe(x, x.me, named('미노망치병'), 1); if (k) gone2(x, cards(x.foe).slice(0, k)); },
  M03760: x => { const dk = d => d.race === '독'; const n = [...hc(x.me).map(c => x.card(c)), ...cards(x.me).filter(o => o.card !== x.src).map(o => x.card(o.card))].filter(dk).length + 1; x.pool(x.B, n, ['hp']); grantP(x, [...x.A.filter(x.live).slice(0, 2), ...F(x.foe).slice(0, 2)], '광분공격'); },
  M03762: x => { const n = Math.ceil(wipe(x, x.me, named('워크라이')) * 1.5); if (!n) return; const L = [...x.A.slice(0, n), ...x.B.slice(0, n)]; if (L.length) x.status(L, '오키쉬', 2); },
  M03767: x => { let k = 0; for (const u of x.A) { if (x.d(u).at !== '숲') continue; const base = u.soulOv || (u.ncs ? { a: {}, t: x.card(u.card).cost?.t || 0 } : u.card.costOv || x.card(u.card).cost); if (!base) continue; const col = Object.values(base.a).reduce((p, q) => p + q, 0); if (base.t - col < 1) continue; u.soulOv = { a: { ...base.a, 숲: (base.a.숲 || 0) + 1 }, t: base.t }; k++; }
    if (k) { perm(x, x.A, AH(k)); for (const c of hu(x, x.me)) c.hm = [...(c.hm || []), { s: 'ap', d: k, perm: true }, { s: 'hp', d: k, perm: true }]; } x.hero('포레스켄드풀'); },
});
// cards_full.csv '특수'=디스펠 인 카드
const DISPEL = new Set('E00010 E00032 E00033 E00042 E00047 E00050 E00052 E00054 E00076 E00088 E00093 E00109 E00119 E00130 E00149 E00168 E00170 E00171 E00219 E00226 E00249 E00255 E00259 E00265 E00321 E00328 E00331 E00342 E00370 E00387 E00427 E00471 E00693 E00729 E00791 E00798 M00190 M00222 M00325 M00339 M00350 M00365 M00381 M00410 M00477 M00500 M00518 M00563 M00566 M00593 M00628 M00657 M00690 M00702 M00770 M00794 M01162 M01225 M01251 M01304 M01319 M01422 M01428 M01614 M01623 M01631 M01634 M01671 M01682 M01713 M01726 M01750 M01811 M01852 M01982 M02002 M02009 M02014 M02017 M02041 M02066 M02100 M02149 M02155 M02200 M02262 M02274 M02328 M02346 M02367 M02371 M02791 M02910 M02929 M02957 M02959 M03043 M03047 M03073 M03076 M03139 M03142 M03217 M03218 M03219 M03220 M03221 M03222 M03223 M03234 M03236 M03256 M03258 M03286 M03348 M03382 M03385 M03386 M03407 M03421 M03422 M03423 M03424 M03425 M03426 M03427 M03453 M03504 M03516 M03524 M03550 M03561 M03579 M03585 M03598 M03658 M03772 M03773 M03836 U04200 U07011 U07012 U07013 U07014 U07015 U07016 U07017 U07327 U07328 U07329 U07330 U07331 U07332 U07333 U07514 U07515 U07516 U07517 U07518 U07519 U07520 M03710'.split(' '));
const has1 = (x, ...n) => x.A.some(u => n.includes(x.d(u).n));
// 필드 유닛들의 유소울 종류가 2속성 이상
const two = (x, L) => new Set(L.flatMap(u => Object.entries(x.d(u).cost?.a || {}).filter(p => p[1] > 0).map(p => p[0]))).size >= 2;
const stOf = (x, c) => String(x.card(c).st || '').split('/').map(s => parseInt(s.replace(/[^\d]/g, ''), 10) || 0);
const hmAdd = (c, spec, perm) => { c.hm = [...(c.hm || []), ...Object.entries(spec).filter(p => p[1]).map(([s, d]) => ({ s, d, perm }))]; };
const coinShift = (u, d) => { const c = { ...u.coin }; for (const k of ['ap', 'hp']) { const e = c[k]; if (!e || (e.op !== '+' && e.op !== '-' && e.op !== 'x')) continue; c[k] = { ...e, n: Math.max(0, Math.min(5, e.n + (e.op === '-' ? -d : d))) }; } u.coin = c; };
const neutralUp = (x, c) => { const k = cost(x, c); c.costOv = { a: { ...k.a }, t: k.t + 1 }; };
const topLv = (x, P, f) => maxBy(gc(x, P, f).reverse(), c => x.card(c).lv || 0);
const revive = (x, P, c) => { const u = c && put(x, c, 'last', false, P.i); if (u) P.grave.splice(P.grave.indexOf(c), 1); return u; };
Object.assign(P_, {
  M03772: x => { const all = [...hc(x.foe), ...cards(x.foe).map(o => o.card)], n = {}; for (const c of all) n[x.card(c).t] = (n[x.card(c).t] || 0) + 1; const ok = n.M > 0 && Object.entries(n).every(([t, v]) => t === 'M' || v < n.M) && x.A.length > 0;
    if (ok) { x.kill([x.A[0], ...x.magics(x.foe)]); for (const c of hc(x.foe).filter(c => is(x, c, 'M'))) toss(x, x.foe, c); } else for (const c of hc(x.foe).filter(c => is(x, c, 'M'))) neutralUp(x, c); },
  M03773: x => { const a = x.A[0]; if (!a) return; const dp = x.card(a.card).dp || 0; x.kill([a]); if (x.live(a)) return; const E = cards(x.foe), dpo = o => x.card(o.card).dp || 0; const lo = E.find(o => dpo(o) < dp), hi = E.find(o => dpo(o) > dp);
    if (lo) moveTo(x, lo, x.me.i); if (hi) toHandOf(x, hi, x.me, true); for (const c of hc(x.foe).filter(c => is(x, c, 'M'))) neutralUp(x, c); },
  M03774: x => { for (const u of x.A) coinShift(u, 2); for (const u of x.B) coinShift(u, -2); },
  M03776: x => { if (!has1(x, '검은시녀', '검은성주', '언노운', '게프')) return; const nf = u => x.d(u).race === '노페이스'; for (const L of [x.A, x.B]) { const u = L.find(u => !nf(u)); if (u) u.raceOv = '노페이스'; }
    const n = [...x.A, ...x.B].filter(nf).length, T = x.B.filter(u => !nf(u)); if (n) add(x, T, AH(-n)); const L = T.filter(x.live); grantP(x, L, '자폭공격'); },
  M03778: x => { if (!has1(x, '아기곰', '빅폴', '폴런', '폴칸')) return; const pb = d => d.aff === '폴라베어스'; const n = x.A.filter(u => pb(x.d(u))).length; set(x, x.B.slice(0, n), { ap: u => half(x.st(u, 'ap')), hp: u => half(x.st(u, 'hp')) });
    const k = x.A.filter(u => pb(x.d(u))).length + hu(x, x.me).filter(c => pb(x.card(c))).length; if (k) x.pool(F(x.foe), k, ['hp']); },
  M03779: x => { if (!has1(x, '키린', '룩스', '로엔', '프린')) return; const w = d => d.t === 'U' && d.race === '위레브', k = wipe(x, x.me, w), W = x.A.filter(u => w({ ...x.d(u), t: 'U' })); if (!k) return; if (W[0]) add(x, [W[0]], AH(k)); const L = x.B.filter(u => u.lv <= W.length); if (L.length) add(x, [minBy(L, u => u.lv)], AH(-k)); },
  M03780: x => { if (!has1(x, '마렌', '골목대장', '에일', '퍼렌')) return; const cs = d => d.aff === '캐논슈터즈', A = x.A.filter(u => cs(x.d(u))), h = hu(x, x.me).filter(c => cs(x.card(c))).length; if (A.length + h) add(x, A, { ap: A.length + h }); const L = x.B.filter(u => u.lv <= h); if (h && L.length) add(x, [minBy(L, u => u.lv)], AH(-h)); },
  M03781: x => { if (!has1(x, '코볼', '코본', '드릴라', '크립톤', '트론')) return; const [c] = take(x, x.me, named('트론')); if (!c) return; const u = put(x, c, 'empty'); if (!u) { x.me.grave.push(c); return; } const n = hu(x, x.me).filter(c => x.card(c).race === '지저인').length, s = sum(K3, k => x.raw(u, k)); if (n && s) x.pool(x.B.slice(0, n), s); },
  M03783: x => { const A = x.A.filter(u => x.d(u).race === '엔젤'); if (!two(x, A)) return; const lv = A.map(u => u.lv), lo = Math.min(...lv), hi = Math.max(...lv), T = [];
    if (A.length === 1) { const p = x.B.find(u => u.lv >= lo); if (p) T.push(p); const q = x.B.find(u => u.lv <= lo && u !== p); if (q) T.push(q); } else for (let l = lo; l <= hi; l++) { const t = x.B.find(u => u.lv === l); if (t) T.push(t); } x.kill(T); },
  M03784: x => { const A = x.A.filter(u => x.d(u).race === '호드'), n = x.B.length; if (!two(x, A) || !n) return; x.status(A, '광폭화', n); for (const c of hu(x, x.me).slice(0, 2)) hmAdd(c, AH(A.length), false); },
  M03785: x => { if (!two(x, x.A.filter(u => x.d(u).aff === '파이레트'))) return; const a = revive(x, x.me, topLv(x, x.me, d => d.t === 'U' && d.aff === '파이레트')); const b = revive(x, x.foe, topLv(x, x.foe, d => d.t === 'U')); x.kill([...F(x.me), ...F(x.foe)].filter(u => u !== a && u !== b)); },
  M03786: x => { if (!two(x, x.A.filter(u => x.d(u).race === '페어리'))) return; const n = Math.min(3, half(wipe(x, x.me, d => d.t === 'U' && d.race === '페어리'))), L = x.B.slice(0, n); if (L.length) for (const s of ['중급망각', '중급중독', '중급블라인드']) x.status(L.filter(x.live), s, 4); },
  M03787: x => { const R = x.A.filter(u => x.d(u).aff === '로그'); if (!two(x, R)) return; const n = Math.max(...R.map(u => x.st(u, 'ap'))); if (x.B.length && n) add(x, [...new Set([maxBy(x.B, u => x.st(u, 'ap')), minBy(x.B, u => x.st(u, 'ap'))])], { hp: -n });   // 원작은 HP만 깎음
    const c = hu(x, x.foe)[0]; if (c) { const [a, b] = stOf(x, c), cur = (s, v) => (c.hm || []).reduce((p, m) => m.s === s ? m.set ?? p + m.d : p, v); c.hm = [...(c.hm || []), { s: 'ap', set: half(cur('ap', a)), perm: false }, { s: 'dp', set: half(cur('dp', b)), perm: false }]; } },
  M03788: x => { if (!two(x, x.A.filter(u => x.d(u).race === '비스트'))) return; const bs = d => d.t === 'U' && d.race === '비스트', g = topLv(x, x.me, bs); if (!g) return; const [ap, dp, hp] = stOf(x, g); const t = maxBy(x.B, u => u.lv); if (t) add(x, [t], { ap: -ap, dp: -dp, hp: -hp }); const c = hu(x, x.me).find(c => bs(x.card(c))); if (c) hmAdd(c, { ap, dp, hp }, false); },
  M03789: x => { const K = x.A.filter(u => x.d(u).aff === '나이트'); if (!two(x, K)) return; const n = sum(K, u => x.coinN(u, 'ap')); if (!n) return; x.pool(x.B, n, PHYS); if (x.live(K[0])) add(x, [K[0]], AH(n)); },
  M03790: x => { const ly = d => d.t === 'U' && d.race === '라이칸스롭', n = hu(x, x.me).filter(c => ly(x.card(c))).length, m = hc(x.me).filter(c => is(x, c, 'M')).length;
    for (let i = 0; i < 2 && x.me.field.some(o => !o); i++) { const [c] = take(x, x.me, d => ly(d) && d.lv <= n); if (!c) break; const u = put(x, c, 'empty'); if (!u) { x.me.grave.push(c); break; } if (m) x.status([u], '광폭화', m); } },
  M03791: x => { const n = 2 * x.A.filter(u => x.d(u).race === '고블린').length, L = x.B.slice(0, n); set(x, L, { ap: u => ceil2(x.st(u, 'ap')), hp: u => ceil2(x.st(u, 'hp')) }); grantP(x, L.filter(x.live), '자폭공격'); },
  M03792: x => { const wz = d => d.aff === '위자드', c = hu(x, x.me).find(c => wz(x.card(c))); if (!c) return; const lv = lvOf(x, c), col = ys(x, c), mu = cost(x, c).t - col; toss(x, x.me, c); add(x, x.A.filter(u => wz(x.d(u))).slice(0, 2), AH(lv));
    for (const n of [col, mu]) { if (!x.handEmpty(x.me)) break; const [m] = take(x, x.me, d => d.t === 'M' && wz(d) && d.lv === n); if (m) { m.tmOv = '공방'; x.addHand(x.me, m); } } },
  M03794: x => { const L = x.A.filter(u => x.d(u).aff === '솔져'), had = L.filter(u => u.st?.length); clearSt(x, had); const n = had.length; if (n) { add(x, x.A, AH(n)); add(x, x.B, AH(-n)); } if (L.length) x.status(L.filter(x.live), '중급스트랭스', 2); },
  M03795: x => { const G = x.A.filter(u => x.d(u).race === '골렘'), t = x.B[0]; if (!G.length || !t) return; const two_ = x.B.length > 1, n = sum(G, u => x.st(u, 'dp')); if (n) add(x, [t], all3(-n));
    if (!two_ || x.magics(x.me).some(m => m.card !== x.src && nameOf(x, m) !== '최후의수호')) return; const c = x.d(G[0]).cost || { a: {}, t: 0 }, col = Object.values(c.a || {}).reduce((p, q) => p + q, 0), v = col * (c.t - col), l = F(x.foe).at(-1); if (v && l) add(x, [l], { hp: -v }); },
  M03798: x => { let k = 0; const c = x.me.hand[0], n = x.A.length;
    if (c && n) { const lv0 = lvOf(x, c), lv = Math.max(2, lv0 - n); if (lv < lv0) { const q = cost(x, c), a = { ...q.a }; let d = lv0 - lv, t = q.t; for (const key in a) { const m = Math.min(d, a[key]); a[key] -= m; d -= m; t -= m; } Object.assign(c, { lvOv: lv, lvPerm: true, costOv: { a, t: Math.max(0, t - d) } }); k++; } }
    for (const e of hc(x.foe).filter(c => !is(x, c, 'L')).slice(0, x.B.length)) { const q = cost(x, e), at = x.card(e).at; e.costOv = { a: { ...q.a, [at]: (q.a[at] || 0) + 1 }, t: q.t + 1 }; k++; }
    if (k) add(x, x.A, AH(k)); },
});
const coinX = () => ({ ap: { op: 'x', per: 1, n: 2 }, dp: { op: 'x', per: 1, n: 2 }, hp: { op: 'x', per: 1, n: 2 } });
const attrOf = (x, u) => x.d(u).at;
Object.assign(P_, {
  M03810: x => { const tt = u => x.d(u).race === '터틀', a = x.A.filter(tt).at(-1); if (!a) return; x.status([a], '스턴', 1); const L = x.B.slice(0, x.A.filter(tt).length); if (L.length) x.status(L, '스턴', 3);
    const k = [...F(x.me), ...F(x.foe)].filter(u => x.has(u, '스턴')).length, H = hu(x, x.foe).slice(0, k), g = H.length ? skillObj(x, '혼란공격') : null; if (g) for (const c of H) c.gsk = { ...g }; },
  M03811: x => { const E = x.A.filter(u => x.d(u).race === '엘프'), T = cards(x.foe); E.forEach((a, i) => { const t = T[i]; if (!t || !x.live(a)) return; if (a.lv % 2 === t.lv % 2) { if (t.kind === 'U') x.status([t], '행동불능', 1); else t.acted = true; toEnemyBack(x, t); } else x.status(t.kind === 'U' ? [a, t] : [a], '엘븐송', 3); }); },
  M03812: x => { const bl = d => d.aff === '블라토브'; if (x.turn % 10 <= 4) { const n = x.A.filter(u => bl(x.d(u))).length + hu(x, x.me).filter(c => bl(x.card(c))).length, L = x.B.slice(0, n); grantP(x, L, '타임어택'); for (const u of L) if (x.live(u)) { x.coinTurn([u], (o, k) => (k === 'ap' ? { op: '=', per: 1, n: 1 } : undefined)); if (u.stCoin) u.stCoin = { ...u.stCoin, ap: 0 }; } }
    else { const n = Math.min(9, gc(x, x.me, d => d.t === 'M' || d.t === 'E').length); if (n) x.pool(x.B, n, ['hp']); } },
  M03817: x => { const L = [...gc(x, x.me, d => d.t === 'M' && d.at === '물' && d.lv >= 4), ...gc(x, x.foe, d => d.t === 'M' && d.lv >= 4)]; const n = L.length ? Math.max(...L.map(c => x.card(c).lv)) : 0; if (n) x.dmg(x.B.slice(0, 2), n, PHYS);
    if (x.src) { const t = mk(x, x.src.id, 8); Object.assign(x.src, { lvOv: 8, lvPerm: true, costOv: t.costOv }); } },
  M03818: x => { const n = x.A.filter(u => attrOf(x, u) === '숲').length; for (const t of x.B.slice(0, n)) { const base = t.soulOv || (t.ncs ? { a: {}, t: 0 } : t.card.costOv || x.card(t.card).cost); const col = Object.values(base?.a || {}).reduce((p, q) => p + q, 0); if (!col) continue; t.soulOv = { a: { 숲: col }, t: base.t }; x.status([t], '상급중독', Math.min(4, col)); } },
  M03819: x => { const it = d => d.t === 'I', n = ceil2([x.me, x.foe].reduce((s, P) => s + hc(P).filter(c => it(x.card(c))).length + gc(x, P, it).length, 0)); if (!n) return; add(x, x.A, AH(n));
    for (const u of x.B.filter(u => u.item)) { if (!x.handEmpty(x.me)) break; const c = u.item, lv = x.card(c).lv || 0; x.breakItem(u); const i = x.foe.grave.indexOf(c); if (i >= 0 && x.handEmpty(x.me)) { x.foe.grave.splice(i, 1); const t = cost(x, c).t; c.costOv = { a: { 금속: t }, t }; x.addHand(x.me, c); } if (lv && x.live(u)) add(x, [u], all3(-lv)); } },
  M03821: x => { const n = ceil2(x.handEmpty(x.me)); for (const u of x.B) u.kills = (u.kills || 0) + n; const G = x.me.field, H = x.foe.field; for (let i = 0; i < H.length; i++) { const a = G[i], b = H[i]; if (a?.kind === 'U' && b?.kind === 'U') { if (attrOf(x, a) !== attrOf(x, b)) x.status([b], '천벌', 3); else x.status([b], '정화', 1); } } },
  M03822: x => { const dk = d => d.t === 'U' && d.at === '암흑', D = x.A.filter(u => attrOf(x, u) === '암흑'), H = hu(x, x.me).filter(c => dk(x.card(c))); const soul = [...D.map(u => x.d(u)), ...H.map(c => x.card(c))].reduce((s, d) => s + (d.cost?.a?.암흑 || 0), 0); const k = D.length + H.length, L = x.B.filter(u => u.lv <= soul); if (k) add(x, L, { ap: -k, dp: -k });
    const a = D[0], n = F(x.foe).length; if (a && n) add(x, [a], AH(n)); },
  M03826: x => { const c = hu(x, x.me).find(c => x.card(c).at === '금속'); if (!c) return; const M = x.A.filter(u => attrOf(x, u) === '금속'), a = minBy(M, u => u.lv), it = hc(x.me).find(c => is(x, c, 'I')); const [ap, dp, hp] = String(x.card(c).st || '').split('/').map(s => parseInt(s.replace(/[^\d]/g, ''), 10) || 0);
    toss(x, x.me, c); if (it) toss(x, x.me, it); if (!a) return; perm(x, [a], { ap: half(ap), dp: half(dp), hp: half(hp) }); if (it && !a.item && x.live(a)) { x.me.grave.splice(x.me.grave.indexOf(it), 1); x.equip(a, it.id); } },
  M03837: x => { let n = ceil2(x.turn % 10), t = Math.floor(x.turn / 10) % 10 + 1; const fz = [...hc(x.me), ...cards(x.me).map(o => o.card)].some(c => c !== x.src && FROZEN.has(c.id)); if (fz) { n++; t++; } const L = x.B.slice(0, n);
    for (const u of L) { if (!x.live(u)) continue; const v = x.has(u, '상급빙결') || x.has(u, '중급빙결') ? '상급빙결' : '중급빙결'; x.status([u], v, t); if (fz && x.live(u)) x.status([u], '마법화', t); } },
  M03839: x => { const a = x.A.find(u => x.eq(u, '장비')); if (!a || !x.B.length) return; let v = x.st(a, 'ap') + x.colored(a); if (attrOf(x, a) !== '금속') v = ceil2(v); for (const u of new Set([x.B[0], x.B.at(-1)])) add(x, [u], { ap: -Math.min(v, x.st(u, 'ap')), hp: -Math.min(v, x.st(u, 'hp')) }); },
  M03843: x => { const S_ = x.A.filter(u => x.d(u).race === '섀도우'); if (!S_.length) return; let live = false; for (const a of S_) { const t = x.foe.field[a.slot]; if (!t || t.kind !== 'U') continue; const s = Object.fromEntries(K3.map(k => [k, -ceil2(x.st(a, k))])); add(x, [t], s); if (x.live(t)) live = true; } const l = F(x.foe).at(-1); if (live && l) x.kill([l]); },
  M03847: x => { const S_ = x.A.filter(u => x.d(u).aff === '솔져'), D = S_.filter(u => x.has(u, '데스')); for (const u of D) u.st = u.st.filter(s => s.name !== '데스'); const items_ = ['뫼비우스의띠', '그레이트헬름', '실버벨', '영주의깃발']; S_.slice(0, D.length).slice(0, 4).forEach((u, i) => equip(x, u, items_[i])); },
  M03848: x => { const orc = d => d.race === '오크'; if (!majority(x, orc)) return; const n = new Set([...F(x.me), ...F(x.foe)].map(u => u.lv).concat([x.me, x.foe].flatMap(P => hu(x, P).map(c => lvOf(x, c))))).size; const L = x.A.filter(u => orc(x.d(u))).slice(0, n); if (L.length) x.status(L, '오키쉬', 3);
    const k = [...F(x.me), ...F(x.foe)].filter(u => x.has(u, '오키쉬')).length; if (k) x.pool(F(x.foe), k, PHYS); },
  M03851: x => { const a = x.A[0]; if (!a) return; const t = x.B.filter(u => u.lv > a.lv && !u.item).reduce((m, u) => (!m || u.lv > m.lv ? u : m), null); if (!t) return; t.coin = coinX(); t.stCoin = null; equip(x, t, '초에봉파단지'); if (!x.live(t)) return; t.lv = 1; Object.assign(t.card, { lvOv: 1, lvPerm: true }); },
  M03852: x => { const H = hc(x.foe).filter(c => is(x, c, 'M')), M = x.magics(x.foe); if (new Set([...H.map(c => x.card(c).n), ...M.map(m => nameOf(x, m))]).size < 3) return; let k = 0; for (const c of H) if (toss(x, x.foe, c)) k++; for (const m of M) { x.kill([m]); k++; } x.foe.nextSoul.t += k; },
  M03860: x => { const d = []; for (let i = 0; i < 2; i++) { const c = x.me.hand[i], t = x.foe.field[i]; if (!c || !t || !is(x, c, 'U') || t.kind !== 'U') continue; const n = Math.abs(lvOf(x, c) - t.lv), e = t.card; c.costOv = { a: {}, t: cost(x, c).t }; e.costOv = { a: {}, t: cost(x, e).t };
      if (t.item) x.foe.grave.push(t.item); x.foe.field[i] = null; x.me.hand[i] = e; const u = put(x, c, 'empty', false, x.foe.i); if (u) relocate(x, u, x.foe.i, i); d[i] = n; }
    d.forEach((n, i) => { const u = F(x.me)[i]; if (n && u) add(x, [u], AH(n)); }); },
});
// cards_full.csv '특수'=빙결
const FROZEN = new Set('E00335 E00363 E00476 E00489 E00504 E00545 E00615 E00732 E00766 M02006 M02071 M02135 M02170 M02221 M02363 M02382 M02384 M02453 M02470 M02537 M03260 M03523 M03538 M03837 U04498 U06717 U07212'.split(' '));
export default P_;
