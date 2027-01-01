import { cardNum, fSum } from './custom_o2.js';
// R2: 마법·인첸트·아이템 남은 카드 (custom_v2.js 형식, x = effects.js customApi 도우미)
import { pawangName } from './series.js';
import { gradeOf } from './custom_gr2.js';
const M = {};
const KS = ['ap', 'dp', 'hp'];
const sum = L => L.reduce((n, v) => n + v, 0);
const HC = P => P.hand.filter(Boolean);
const cd = (x, c) => x.card(c);
const ht = (x, P, t) => HC(P).filter(c => cd(x, c).t === t);
const hu = (x, P) => ht(x, P, 'U');
const lv = (x, c) => c.lvOv ?? cd(x, c).lv ?? 0;
const uname = (x, u) => u.nameOv || x.d(u).n;
const cname = (x, c) => c.nameOv || cd(x, c).n;
const nlen = (x, c) => x.nlen(cd(x, c));
const units = P => P.field.filter(u => u?.kind === 'U');
const gunits = (x, P) => P.grave.filter(c => cd(x, c).t === 'U');
const rnd = (x, n) => Math.floor(x.S.rng.next() * n);
const colorAt = at => at && at !== '무' && at !== '없음';
const find = (x, name, t = 'U', rk) => Object.keys(x.S.cards).find(k => x.S.cards[k].n === name && x.S.cards[k].t === t && (!rk || x.S.cards[k].rk === rk));
const newCard = (x, id, o = {}) => ({ id, k: x.S.uid++, made: true, ...o });
const toGraveHand = (P, c) => { const i = P.hand.indexOf(c); if (i < 0) return false; P.hand[i] = null; P.grave.push(c); return true; };
const costOf = (x, c) => c.costOv || cd(x, c).cost || { a: {}, t: cd(x, c).lv || 0 };
const colored = cost => sum(Object.values(cost?.a || {}));
const soulOf = (x, u) => u.soulOv || u.card.costOv || cd(x, u.card).cost || { a: {}, t: 0 };
const has = (u, n) => !!u?.st?.some(s => s.name === n);
// 카드 글에만 있는 토큰: 처음 쓸 때 이번 판의 카드 목록에 등록
const token = (x, id, def) => { if (!x.S.cards[id]) { const n = def.n.replace(/[SN]$/, ''), b = Object.entries(x.S.cards).find(([k, v]) => k[0] === (def.t || 'U') && k[1] !== '_' && (v.n === def.n || v.n === n))?.[1]; if (b) def = { race: b.race, aff: b.aff, ...def }; if (def.up == null && def.cost) def = { ...def, up: Math.max(0, def.cost.t - Object.values(def.cost.a || {}).reduce((p, q) => p + q, 0)) }; } x.S.cards[id] = x.S.cards[id] || { t: 'U', race: '없음', aff: '없음', at: '무', lv: 1, dp: null, eq: ['장비'], sk: '일반공격', ...def }; return id; };
// 상태를 걸되 첫 발동은 다음 소울코스트(다음턴 발동)
const delay = (x, u, name, turns) => { u.st = (u.st || []).filter(s => s.name.replace(/^(하급|중급|상급)/, '') !== name.replace(/^(하급|중급|상급)/, '')); if (u.st.length >= 3) u.st.shift(); u.st.push({ name, left: turns, n: 0, total: turns }); };
// 변이 즉시 적용. 교체된 새 유닛을 돌려줌
const mutate = (x, u, turns, keepItem) => {
  if (!x.live(u)) return null;
  const F = x.S.players[u.owner].field, slot = u.slot, item = keepItem ? u.item : null;
  if (item) u.item = null;
  const worn = item ? u.mods.filter(m => m.until === 'equip' || m.src === item.id) : [], rate = u.rate;
  x.status([u], '변이', turns);
  const n = F[slot];
  if (item && n) { n.item = item; if (n !== u) { n.mods.push(...worn); } const s = n.st?.find(s => s.name === '변이'); if (s) s.keepItem = true; }
  return n;
};
// 필드 카드를 side 편 필드의 맨 뒤/맨 앞으로. 자리가 없으면 false
const moveSide = (x, u, side, where = 'last', stun = false) => {
  if (!x.live(u)) return false;
  const F = x.S.players[side].field;
  let i;
  if (where === 'last') { i = F.findLastIndex(v => v && v !== u) + 1; if (i >= F.length) return false; x.S.players[u.owner].field[u.slot] = null; }
  else {
    x.S.players[u.owner].field[u.slot] = null;
    const hole = F.findIndex(v => !v);
    if (hole < 0) { F[u.slot] = u; return false; }
    for (let j = hole; j > 0; j--) { F[j] = F[j - 1]; if (F[j]) F[j].slot = j; }
    i = 0;
  }
  F[i] = u; u.slot = i; u.owner = side; if (stun) u.acted = true;
  return true;
};
// 속박(카드 글): 소울코스트마다(상태가 끝나는 소울코스트 포함) 상대 필드 맨 뒤로 이동 (custom_s3 와 같은 처리)
const later = x => { const S = x.S, u = x.self; (S.after = S.after || []).push(() => { const from = S.players[u.owner], to = S.players[1 - u.owner]; if (from.field[u.slot] !== u) return; const at = to.field.findLastIndex(Boolean) + 1; if (at >= to.field.length) return;
  from.field[u.slot] = null; S.log.push({ e: 'fieldMove', p: from.i, from: u.slot, to: at, toP: to.i }); u.owner = to.i; u.slot = at; to.field[at] = u; }); };
const bind = { on: x => { if (x.state.n > 1) later(x); }, end: later };
// 마법 카드를 필드에 놓음(where: 'next' = from 다음 빈칸, 'last' = 맨 뒤, 'front' = 맨 앞 빈칸부터)
const placeMagic = (x, side, card, where, from = -1, acted = false) => {
  const F = x.S.players[side].field;
  const i = where === 'last' ? F.findLastIndex(Boolean) + 1 : F.findIndex((v, j) => !v && j > from);
  if (i < 0 || i >= F.length || F[i]) return -1;
  F[i] = { kind: 'M', card, owner: side, slot: i, lv: card.lvOv ?? (x.S.cards[card.id].lv || 0), acted, placedTurn: x.S.turn };
  return i;
};
const emptyHand = P => P.hand.findIndex(c => !c);
// 유닛의 특수능력(기술)을 떠 두기/씌우기
const skillOfUnit = u => ({ gsk: u.gsk ? { ...u.gsk } : null, sc: u.skillCard || u.card.id });
const skillOfCard = c => ({ gsk: c.gsk ? { ...c.gsk } : null, sc: c.skillCard || c.id });
const putSkill = (u, s) => { u.gsk = s.gsk ? { ...s.gsk } : null; if (s.sc === u.card.id) delete u.skillCard; else u.skillCard = s.sc; delete u.sealed; if (u.item) u.skOff = u.item.k; };   // 장착한 아이템의 기술도 덮어씀(원작)
const putCardSkill = (c, s) => { if (s.gsk) c.gsk = { ...s.gsk }; else delete c.gsk; if (s.sc === c.id) delete c.skillCard; else c.skillCard = s.sc; };
// 유닛의 영구 AP/DP/HP(기본값·기호)
const bodyOfUnit = u => ({ base: { ...u.base }, sym: { ...u.sym } });
const bodyOfCard = (x, c) => { const b = x.base(x.S.cards[c.id]), sym = {}; String(cd(x, c).st || '').split('/').forEach((t, i) => { const m = t.trim().match(/^[▲▼★]/); if (m) sym[KS[i]] = m[0]; }); return { base: { ...b, ...c.hset }, sym: { ...sym, ...c.hsym } }; };
const putBody = (u, b) => { u.base = { ...b.base }; u.sym = { ...b.sym }; u.dmg = 0; };
const putCardBody = (c, b) => { c.hset = { ...b.base }; c.hsym = { ap: '', dp: '', hp: '', ...b.sym }; };
// 영구 능력치 증감
const perm = (x, L, spec) => x.addT(L, spec, 'permanent');
// 핸드 카드 능력치(수치)
const hstat = (x, c, k) => (bodyOfCard(x, c).base[k] || 0) + sum((c.hm || []).filter(m => m.s === k).map(m => m.d ?? 0));
// 카드 타입(12-25 원작 자료의 타입 칸 값 그대로: 11 빙결, 14 저주과, 22 화염광분)
const TYPE = {
  빙결: new Set('E00335 E00363 E00476 E00489 E00504 E00545 E00615 E00732 E00766 M02006 M02071 M02135 M02170 M02221 M02363 M02382 M02384 M02453 M02470 M02537 M03260 M03523 M03538 M03837 U04498 U06717 U07212'.split(' ')),
  저주과: new Set('E00485 I00211 M00786 M01163 M01522 M01898 M02128 M02315 M02581 M02849 M03210 M03430 M03605'.split(' ')),
  화염광분: new Set('E00810 M02631 M02795 M03016 M03259 M03496 M03537 M03608 M03677'.split(' ')),
};

// ---------- 공통 상태 ----------
// 어딕션: 자신의 이름 수만큼 AP/HP 증가, 해제시 파괴
const ADDICT = { on: x => { const n = x.len(x.self); x.add([x.self], { ap: n, hp: n }); }, end: x => x.vanish([x.self]) };
// 마녀의모자: 아군 필드 위치 소속 유닛 수만큼 HP 증가 + 마녀의저주 기술
const HAT = {
  on: x => { const n = x.A.filter(u => x.d(u).aff === '위치').length; if (n) x.add([x.self], { hp: n }); x.grantOwn([x.self], '마녀의저주', true, 2); },
  end: x => { if (x.self.gsk?.name === '마녀의저주') x.self.gsk = null; },
};
const CURSE = { on_attack_post: x => { const t = x.other; if (x.ap < 1 || !t || !x.live(t)) return; if (has(t, '변이')) x.kill([t]); else delay(x, t, '변이', 2); } };
const witch = activated => ({ activated, statuses: { 마녀의모자: HAT }, skills: { 마녀의저주: CURSE } });
const hat = (x, L, src, turns) => x.bestow(L, '마녀의모자', turns, src);
const allWitch = x => x.A.length > 0 && x.A.every(u => x.d(u).aff === '위치');

// ---------- 마법 ----------
// 천공섬발견: '천공의성' = 지형 천공의섬, '코크레이디' = 호크레이디(추정)
M.M00670 = x => { if (!x.me.back.some(L => x.S.cards[L.id].n === '천공의섬')) return; x.dropLands(x.me, L => x.S.cards[L.id].n === '천공의섬', 1); for (let i = 0; i < 2; i++) x.summonAt(find(x, '호크레이디'), 'last'); };   // '"코크레이디"2 유닛' = 2장
// 매직셉터: 아군 유닛1을 적 핸드 마법1의 복사본으로
M.M00731 = x => { const u = x.A[0], m = ht(x, x.foe, 'M')[0]; if (u && m && u.lv > lv(x, m)) x.morphTo(u, m.id); };
M.M00773 = x => {
  const F = x.me.field, T = x.S.turn, ten = Math.floor(T / 10) % 10, one = T % 10;
  const L = x.srcLv(), free = x.empty(x.me), ap = HC(x.me).length + HC(x.foe).length, hp = x.handEmpty(x.me) + x.handEmpty(x.foe);
  const atk = x.foe.field.filter(Boolean).length, he = x.empty(x.foe), n = free + L;
  const coin = `${atk ? '+C' + atk : '0'} / 0 / ${he ? '+C' + he : '0'}`;
  const id = token(x, `T_M00773_${free}_${L}_${ap}_${ten}_${hp}_${atk}_${he}`, { n: '영혼을판아이', at: '숲', lv: n, st: `${ap} / ${ten} / ${hp}`, coin, eq: ['마법'], cost: { a: free ? { 숲: free } : {}, t: n } });
  x.foe.nextSoul.t += L;                                    // 무소울 증가는 소환 성공 여부와 별개
  const u = x.summonAt(id, 'next'); if (u) u.kills = ten * one;
};
// 뒤엉킨무기: 핸드에서 붙어 있는 유닛 수로 각 유닛의 공방체를 나눔(내림)
M.M00901 = x => { const H = x.foe.hand, isU = c => c && cd(x, c).t === 'U';
  for (let i = 0; i < H.length;) { if (!isU(H[i])) { i++; continue; } let j = i; while (isU(H[j])) j++; const n = j - i;
    if (n > 1 && j < 6) for (let k = i; k < j; k++) { const c = H[k]; c.hm = [...(c.hm || []), ...KS.map(s => ({ s, d: Math.floor(hstat(x, c, s) / n) - hstat(x, c, s), perm: true })).filter(m => m.d)]; }
    i = j; } };
M.M00991 = x => { const u = x.A.find(v => x.eq(v, '장비') || x.eq(v, '마법')); if (u) mutate(x, u, 3, true); };   // 글에 턴이 없어 마법의 유지턴 3(12-12 확정)
// 스컬스트럭쳐: 스켈톤류 = 이름에 '스켈톤'이 든 유닛 중 무작위
// '장비 유닛' = 장비 능력
M.M01008 = x => { const u = x.A.find(v => x.eq(v, '장비')); if (!u) return; x.kill([u]); if (x.live(u)) return;
  const L = Object.keys(x.S.cards).filter(k => { const d = x.S.cards[k]; return d.t === 'U' && d.dp != null && d.n.includes('스켈톤'); });
  if (L.length) x.summonAt(L[rnd(x, L.length)], 'next'); };
// 차원의이동(사용자 확정 12-19)
M.M01106 = x => {
  const a = x.A[0]; if (!a) return; const u = x.B.find(v => v.lv > a.lv); if (!u) return;
  const pool = Object.keys(x.S.cards).filter(k => k !== u.card.id && x.S.cards[k].t === 'U' && x.S.cards[k].dp != null);
  const id = pool[rnd(x, pool.length)], total = soulOf(x, u).t;
  x.foe.field[u.slot] = null; if (u.item) x.foe.grave.push(u.item);
  x.foe.deck.unshift({ id, k: x.S.uid++, made: true, costOv: { a: {}, t: total }, hst: [{ name: '변이', turns: 1, delay: true }] });
};
M.M01126 = x => {
  if (!x.A.length) return;
  const i = x.me.grave.findLastIndex(c => cd(x, c).n === '바다의경고' && c !== x.src), boost = i >= 0;
  if (boost) x.me.grave.splice(i, 1);
  const L = [...x.A, ...x.B.slice(0, x.A.length)];
  for (const u of L) if (boost) mutate(x, u, 3); else delay(x, u, '변이', 2);
};
// 정신침투: 공방체(기본값·기호)와 특수능력을 서로 교체
// 지속 표기 없는 교환·복사는 그 턴만(12-23 사용자): 바꾸기 전 값을 저장
const turnOnly = u => { u.baseBack ||= { ...u.base }; u.symBack ||= { ...u.sym }; u.coinBack ||= structuredClone(u.coin); u.skillBack ||= { gsk: u.gsk ? { ...u.gsk } : null, skillCard: u.skillCard }; };
const turnOnlyCard = (x, c) => { c.swapBack ||= { gsk: c.gsk ? { ...c.gsk } : null, skillCard: c.skillCard, hset: c.hset && { ...c.hset }, hsym: c.hsym && { ...c.hsym }, body: bodyOfCard(x, c) }; };
// 원작: 기호는 각자 그대로 두고, 지금 수치만 맞바꿈(★·▲·▼는 자기 기호가 허락할 때만 바뀜)
const symGo = (sym, o, n) => (sym === '★' || (sym === '▲' && n < o) || (sym === '▼' && n > o) ? o : n);
const nowOf = (x, u) => Object.fromEntries(KS.map(k => [k, x.raw(u, k)]));
const swapUnits = (x, a, b) => { const A = nowOf(x, a), B = nowOf(x, b); turnOnly(a); turnOnly(b); const sa = skillOfUnit(a), sb = skillOfUnit(b); x.set([a], B); x.set([b], A); putSkill(a, sb); putSkill(b, sa); };
M.M01262 = x => { const a = x.A.slice().sort((p, q) => q.lv - p.lv || p.slot - q.slot)[0]; if (!a) return; const b = x.B.find(v => v.lv >= a.lv); if (b) swapUnits(x, a, b); };
// 무기의영혼화: 아이템의 공방체·코인·특수능력을 흡수하고 다시 장착 가능
M.M01281 = x => { for (const u of x.A.filter(v => v.item)) {
    x.resetTurn(u); x.sync?.();   // 그 턴 증감은 흡수하지 않음(원작)
  const id = u.item.id, st = KS.map(k => x.raw(u, k)), coin = { ...u.coin }, add = u.coinAdd;
  const eff = u.coinEff ? { ...u.coinEff } : null, rate = u.rate;
  x.breakItem(u);
  KS.forEach((k, i) => { const d = st[i] - x.raw(u, k); if (d) u.mods.push({ s: k, d, until: 'perm', src: 'absorb' }); });
  if (eff) u.coin = Object.fromEntries(KS.map(k => [k, eff[k] || coin[k]]));
  if (rate) u.rate = rate;
  u.absorbed = id;
} };
M.M01291 = x => {
  const a = x.A.filter(u => x.eq(u, '야수')).sort((p, q) => p.lv - q.lv || p.slot - q.slot)[0];
  const b = x.B.filter(u => x.eq(u, '장비') || x.eq(u, '마법')).sort((p, q) => q.lv - p.lv || p.slot - q.slot)[0];
  if (!a || !b) return; const slot = a.slot; x.morphTo(a, b.card.id); const n = x.me.field[slot]; if (n && n !== a) mutate(x, n, 2);
};
// 핸드 유닛과 필드 유닛의 공방체·특수능력 교환
const swapHandField = (x, c, u) => {
  const a = Object.fromEntries(KS.map(k => [k, hstat(x, c, k)])), b = nowOf(x, u), g = bodyOfCard(x, c).sym; turnOnlyCard(x, c); turnOnly(u); const sa = skillOfCard(c), sb = skillOfUnit(u);
  x.set([u], a); c.hset = Object.fromEntries(KS.map(k => [k, symGo(g[k], a[k], b[k])])); if (c.hm) c.hm = c.hm.filter(m => !KS.includes(m.s)); putCardSkill(c, sb); putSkill(u, sa);
};
M.M01328 = x => { const c = hu(x, x.me).find(c => cd(x, c).at === '암흑'); if (!c) return; const u = x.B.find(v => x.len(v) === nlen(x, c)); if (u) swapHandField(x, c, u); };
M.M01473 = x => { const c = hu(x, x.me)[0], u = x.B.slice().sort((p, q) => q.lv - p.lv || p.slot - q.slot)[0]; if (c && u) swapHandField(x, c, u); };
M.M01377 = x => {
  const c = hu(x, x.foe)[0], s = c && skillOfCard(c);   // 적 핸드에 유닛이 없어도 AP는 오름(원작)
  if (c) for (const u of x.A) { putSkill(u, s); if (u.item) u.item.skillCard = s.sc; }
  x.addT(x.A, { ap: 1 }, 'n_turns:1');                          // 기간이 안 적힌 증감 = 그 턴만(12-22 확정)
};
M.M01475 = x => { const c = hu(x, x.me)[0]; if (!c) return; const s = skillOfCard(c); for (const u of x.A.filter(u => x.skill(u) === '일반공격')) putSkill(u, s); };
// 소울리버스: 유소울/NCS소울 ↔ 유지비
M.M01434 = x => {
  const skip=(d,lv)=>d.t==='U'&&!colorAt(d.at)&&lv<=2;
  // Swap the two portions, keeping the total and the level unchanged.
  const cost=(d,t,up)=>({a:up&&colorAt(d.at)?{[d.at]:up}:{},t});
  for(const u of [...x.A,...x.B]){
    const d=x.d(u);
    if(skip(d,u.lv))continue;
    const up=x.up(u),col=Math.max(0,u.lv-up);   // NCS도 유소울 쪽으로 셈(원작)
    u.soulOv=cost(d,u.lv,up);
    u.upd=(u.upd||0)+col-up;
    delete u.soulBack;delete u.neutralAdd;
    u.upNcs=true;
  }
  for(const P of [x.me,x.foe])for(const h of HC(P)){
    const d=cd(x,h);
    if(d.t==='L'||skip(d,lv(x,h)))continue;
    const k=costOf(x,h),t=k.t+(h.costAdd||0);
    const up=d.t==='U'?x.handUp(h):Math.max(0,t-colored(k));
    const nu=t-up;
    h.costOv=cost(d,t,up);delete h.costAdd;if(d.t==='U')x.setHandUp(h,nu);
  }
};
// 마법물약제작
M.T_M01582 = x => { const n = colored(x.src?.costOv), L = x.srcLv(); x.phys(x.B.slice(0, n), L); };
M.M01582 = x => {
  const u = x.A.find(v => x.d(v).at === '숲' && (x.eq(v, '장비') || x.eq(v, '마법'))); if (!u) return;
  const k = soulOf(x, u), c = colored(k), level = u.lv;
  const id = token(x, 'T_M01582', { t: 'M', n: '마법물약', at: '숲', lv: level, tm: '공격', cost: { a: { 숲: c }, t: level } });
  if (!x.addHand(x.me, newCard(x, id, { lvOv: level, lvPerm: true, costOv: { a: c ? { 숲: c } : {}, t: level } }))) return;
  x.morphTo(u, find(x, '스네일레이디'));
};
M.M01576 = x => {
  const adj = (c, d) => { const k = costOf(x, c), a = { ...k.a }; let t = k.t + d; if (d < 0 && colored(k) >= k.t) { const at = Object.keys(a).find(v => a[v] > 0); if (at) a[at]--; }
    const n = { ...c, k: x.S.uid++, made: true, lvOv: Math.max(1, lv(x, c) + d), lvPerm: true, costOv: lv(x, c) + d < 1 ? k : { a, t: Math.max(0, t) } }; return n; };
  const a = HC(x.me)[0], b = HC(x.foe)[0];
  if (a && cd(x, a).t !== 'L' && emptyHand(x.me) >= 0) x.setHand(x.me, emptyHand(x.me), adj(a, -1));
  if (b && cd(x, b).t !== 'L' && emptyHand(x.foe) >= 0) x.setHand(x.foe, emptyHand(x.foe), adj(b, 1));
  if (x.src) Object.assign(x.src, { lvOv: 6, lvPerm: true, costOv: { a: { 불: 3 }, t: 6 } });
};
// 아이템 표기 영구 변경
const metalItems = x => ht(x, x.me, 'I').filter(c => cd(x, c).at === '금속');
M.M01630 = x => { for (const c of metalItems(x)) if (lv(x, c) <= 4) c.flip = (+c.flip || 0) + 1; };   // 다시 쓰면 한 단계 더(-→=→+), 되돌아가지 않음
M.M01642 = x => { for (const c of metalItems(x)) if ((x.S.effects[c.id] || []).some(r => r[3] === 'modify_coin')) c.coinPlus = true; };
// 지저습격
M.M01633 = {
  activated: x => {
    const ap = x.me.back.length, hp = Math.max(0, x.me.lp);
    const id = token(x, `T_M01633_${ap}_${hp}`, { n: '지저습격', at: '대지', lv: 5, st: `${ap} / 0 / ${hp}`, coin: '0 / +C1 / 0', cost: { a: { 대지: 2 }, t: 5 } });
    const u = x.summonAt(id, 'next'); if (u) x.bestow([u], '회피', 1, 'M01633');
  },
  statuses: { 회피: { end: x => x.toDeck([x.self]) } },
};
// 물방울속진실: 상성이 적힌 유닛이 아닌 아군 필드 유닛1·핸드 유닛1에게 서로의 상성(공방체+1)
const hasSyn = (x, id) => !!x.S.cards[id].syn || (x.S.effects[id] || []).some(r => r[0] === 'passive' && /상성/.test(r[1]));
M.M01652 = x => {
  const u = x.A.find(v => !hasSyn(x, v.card.id)); if (!u) return;
  const c = hu(x, x.me).find(c => !hasSyn(x, c.id) && c.id !== u.card.id); if (!c) return;
  u.card.pair = [...(u.card.pair || []), { k: c.k, n: 1 }]; x.resetTurn(u); c.pair = [...(c.pair || []), { k: u.card.k, n: 1 }];
};
// '흘리할' = 홀리힐, '파이어윌' = 파이어월(추정)
M.M01665 = x => { const n = ht(x, x.me, 'M').filter(c => cd(x, c).at === '빛').length; if (n) x.make('홀리힐', 'next', n); };
M.M01721 = x => { const n = x.A.filter(u => x.skill(u).split('/').includes('화염공격')).length; if (n) x.make('파이어월', 'next', n); };
M.M01729 = x => { const u = x.A.find(v => x.d(v).race === '크리처'); if (!u) return; for (const e of x.B.filter(v => v.lv > u.lv).slice(0, 2)) mutate(x, e, 1); };
// 그녀의흔적
M.M01776 = x => {
  const L = x.me.back[0]; if (!L) return; const n = x.nlen(x.S.cards[L.id]);
  const T = x.B.filter(u => x.len(u) === n).slice(0, Math.max(0, x.S.opt.backfield - x.foe.back.length));   // 빈칸이 있는 만큼 앞에서부터
  for (const u of T) {
    const d = x.d(u), id = token(x, 'T_EARTH_' + u.card.id, { t: 'L', n: d.n, at: '대지', lp: 1, lv: 1, prod: { a: { 대지: 1 }, t: 1 }, cost: null, img: u.card.id });
    x.foe.field[u.slot] = null; if (u.item) x.foe.grave.push(u.item); x.foe.grave.push(u.card); x.foe.back.push({ id, k: x.S.uid++, made: true });
  }
};
// 용암분사: '볼케터' = 볼케터틀
const fireLand = (x, c) => cd(x, c).t === 'L' && cd(x, c).at === '불';
M.M01787 = x => {
  const H = HC(x.me).filter(c => fireLand(x, c)), id = find(x, '볼케터틀');
  if (!H.length) { if (x.landAt(x.me, '불')) x.summonAt(id, 'next'); return; }
  for (const c of H) toGraveHand(x.me, c);
  for (let i = 0; i < H.length; i++) x.summonAt(id, 'next');
};
// 모래의형상화
M.M01883 = {
  activated: x => {
    if (!x.me.back.some(L => x.S.cards[L.id].at === '대지')) return; x.landAt(x.me, '대지');
    const T = x.S.turn, a = T % 10, b = Math.floor(T / 10) % 10, total = Math.min(10, a + b);
    const ap = gunits(x, x.me).length, dp = hu(x, x.me).length, hp = x.me.back.length;
    const id = token(x, `T_M01883_${total}_${ap}_${dp}_${hp}`, { n: '모래형상', at: '대지', race: '골렘', lv: total, st: `${ap} / ${dp} / ${hp}`, coin: '0 / 0 / 0', eq: ['야수'], sk: '돌진공격', cost: { a: { 대지: Math.min(a, total) }, t: total } });
    x.S.effects[id] = x.S.effects[id] || (x.skillEntry('돌진공격')?.rows || []);
    const u = x.summonAt(id, 'next'); if (u) x.bestow([u], '속박', 2, 'M01883');
  },
  statuses: { 속박: bind },
};
// 뱃사람의미신 ('10이상'은 뒤의 0이 손상된 것 = 1이상, 12-22 확정)
M.M01903 = x => {
  for (const u of x.A) if (x.d(u).at === '물' && x.up(u) >= 1) u.soulGen = { a: 1, t: 1 };
  for (const c of hu(x, x.me)) if (cd(x, c).at === '물' && Math.max(0, (cd(x, c).up || 0) + (c.hup || 0)) >= 1) c.boost1 = true;
};
// 흉내내기
M.M01995 = x => {
  const s = x.A.find(u => x.eq(u, '장비') || x.eq(u, '마법')); if (!s) return;
  const sk = skillOfUnit(s), ap = x.st(s, 'ap'), cn = Math.max(0, ...KS.map(k => (s.coinEff || s.coin)[k]?.n || 0));
  for (const u of x.A.filter(u => u !== s && x.eq(u, '야수'))) {
    turnOnly(u); putSkill(u, sk); x.set([u], { ap });
    x.coinTurn([u], o => (o && cn ? { ...o, n: cn } : null));   // 자기 코인 모양에 가장 많은 코인 수(원작)
  }
};
// 영혼태우기
M.M02024 = x => {
  for (const P of [x.me, x.foe]) {
    let best = -1; P.grave.forEach((c, i) => { if (cd(x, c).t === 'U' && (best < 0 || (cd(x, c).lv || 0) < (cd(x, P.grave[best]).lv || 0))) best = i; });
    const F = P.field, at = F.findLastIndex(Boolean) + 1; if (best < 0 || at >= F.length) continue;
    const [c] = P.grave.splice(best, 1);
    const n = P === x.me ? x.summonAt(c.id, 'last', { card: c }) : (() => { x.make(x.S.cards[c.id].n, 'last', 1, false, P.i, c.id); return F[at]; })();
    if (n) mutate(x, n, 3);
  }
};
// 칠링터치: '빙결상태' = 하급빙결(추정)
M.M02071 = x => { const H = hu(x, x.foe); if (!H.length) return;
  for (const c of H) c.hst = [...(c.hst || []).filter(s => s.name !== '하급빙결'), { name: '하급빙결', turns: 3 }];
  const u = x.foe.field[H.length - 1]; if (u?.kind === 'U') x.status([u], '행동불능', 3); };   // 턴이 안 적혀 마법 유지턴 3
// 주둔의밤
M.M02205 = x => {
  const u = x.A.at(-1), I = ht(x, x.me, 'I'); if (!u) return;
  const sc = u.skillCard || u.card.id;
  if (x.skill(u) !== '일반공격') for (const c of I) { if (u.gsk) c.teach = { ...u.gsk }; else c.skillCard = sc; }
  if (I.length >= 2 && x.src && emptyHand(x.me) >= 0) {
    const i = x.me.grave.indexOf(x.src); if (i >= 0) x.me.grave.splice(i, 1);
    x.setHand(x.me, emptyHand(x.me), x.cardAt(x.src.id, x.srcLv() + 1));
  }
};
// 위장잠입: '수명상태' = 누명(추정)
M.M02210 = {
  activated: x => { const u = x.A[0]; if (!u || !moveSide(x, u, x.foe.i, 'last', true)) return; x.bestow([u], '누명', 3, 'M02210'); x.bestow([u], '잠입', 3, 'M02210'); },
  statuses: {
    누명: { on: x => { x.self.kills = (x.self.kills || 0) + 1; } },
    잠입: { on: x => { const n = x.self.kills || 0; if (n) x.add(x.A.filter(v => v !== x.self), { ap: -n, hp: -n }); } },
  },
};
// 연구성공
M.M02334 = {
  activated: x => {
    const master = x.A.some(u => x.d(u).n === '은룡섬의주인');
    const L = x.A.filter(u => x.d(u).at === '암흑' && !(master && x.d(u).n === '은룡섬의주인'));
    if (!master && !x.empty(x.me)) return;
    const turns = master ? x.empty(x.me) + 1 : 1, id = find(x, '소울뮤턴트');
    for (const u of L) { const slot = u.slot; x.morphTo(u, id); const n = x.me.field[slot]; if (n && n !== u) x.bestow([n], '어딕션', turns, 'M02334'); }
  },
  statuses: { 어딕션: ADDICT },
};
M.M02336 = x => { const L = [...x.A, ...x.B]; if (!L.length) return; const top = Math.max(...L.map(u => u.lv)); for (const u of L) if (u.lv < top) mutate(x, u, 3); };
// 정탐: '다이몬트' = 다이론트(추정)
M.M02352 = x => {
  const n = Math.floor(x.me.back.filter(L => x.S.cards[L.id].at === '빛').length / 3), st = x.A.some(u => x.d(u).n === '스쿨핸디맨') ? '하급저주' : '하급행운';
  for (let i = 0; i < n; i++) { const u = x.summonAt(find(x, '다이론트'), 'next'); if (u) x.status([u], st, 3); }
};
// 따분한오후: '악화공격'은 어느 카드에도 없는 기술 → 노화공격의 오타로 봄(추정)
M.M02369 = x => {
  const n = x.A.filter(u => x.skill(u).split('/').some(s => s === '악화공격' || s === '노화공격')).length, L = x.B.slice(0, x.handEmpty(x.me));
  if (n) x.add(L, { ap: -n, dp: -n }); x.grant(L, '노화공격', 'n_turns:1');
};
M.M02377 = witch(x => {
  if (!allWitch(x)) return;
  const e = x.B.filter(u => u.kills > 0).sort((p, q) => q.kills - p.kills || p.slot - q.slot)[0] || x.B[0];
  const at = x.pureSoul('암흑') ? 1 : 0;
  if (e) mutate(x, e, 2);
  hat(x, x.A.slice(0, 1 + at), 'M02377', 2);
});
const metalOnly = x => { const L = [...x.A.map(x.d), ...hu(x, x.me).map(c => cd(x, c))]; return L.length > 0 && L.every(d => d.at === '금속'); };
M.M02438 = x => { if (!metalOnly(x)) return; const a = x.A[0], b = x.B.at(-1); if (a) mutate(x, a, 3); if (b) mutate(x, b, 3); };
M.M02449 = x => {
  const L = [...x.A.map(x.d), ...hu(x, x.me).map(c => cd(x, c))];
  if (!L.length || !L.every(d => d.aff === '위치') || x.B.length < 2) return;
  const hi = x.B.slice().sort((p, q) => q.lv - p.lv || p.slot - q.slot)[0], lo = x.B.slice().sort((p, q) => p.lv - q.lv || p.slot - q.slot)[0];
  x.status([lo], '중급블라인드', L.length + 1); mutate(x, hi, L.length + 1);
};
// 지배자의텃세
M.M02463 = x => {
  const own = colored(x.src?.costOv || x.S.cards.M02463.cost);
  const g = x.A.find(u => x.d(u).n === '광산지배자' && ['N', 'C', 'B', 'A', 'S'].includes(x.d(u).rk));
  const u = x.B.find(v => v.lv < own + (g?.lv || 0)); if (!u) return;
  const n = mutate(x, u, 2); if (!n || !x.live(n)) return;
  const s = n.st?.find(s => s.name === '변이'), card = n.card; x.foe.field[n.slot] = null; if (n.item) x.foe.grave.push(n.item);
  if (s) card.hst = [{ name: '변이', turns: s.left, delay: true }];
  x.foe.deck.unshift(card);
};
// 포메이션제로
const GREEK = ['알파', '베타', '감마', '델타', '오메가'];
M.M02565 = {
  activated: x => {
    const i = x.me.grave.findLastIndex(c => cd(x, c).t === 'U' && GREEK.includes(cd(x, c).n)); if (i < 0 || x.me.field.findLastIndex(Boolean) + 1 >= x.me.field.length) return;
    const [c] = x.me.grave.splice(i, 1), me = x.summonAt(c.id, 'last', { card: newCard(x, c.id) }); if (!me) { x.me.grave.push(c); return; }
    const L = units(x.me).filter(u => u !== me && GREEK.includes(x.d(u).n)), who = x.S.cards[c.id].n;
    if (who === '알파') perm(x, L, { hp: 1 });
    if (who === '베타') for (const u of L) { u.sym = { ...u.sym, ap: '▲' }; }
    if (who === '감마') for (const u of L) u.upd = (u.upd || 0) - Math.min(1, x.up(u));
    if (who === '델타') x.add(x.B, { ap: -(L.length + 1) });   // 소환된 유닛도 셈(원작)
    if (who === '오메가') x.bestow(L, '트랜지션', Infinity, 'M02565');
  },
  // 트랜지션: 아군 핸드 카드 수에 따른 공격기술(1~2 기술간파, 3~4 흡혈공격, 5 석화공격 — 0·6장은 유닛마다 다른 기술이라 없음)
  statuses: { 트랜지션: { on: x => { const n = HC(x.me).length, sk = n >= 1 && n <= 2 ? '기술간파' : n <= 4 && n >= 3 ? '흡혈공격' : n === 5 ? '석화공격' : null; if (sk) x.grant([x.self], sk, 'n_turns:2'); } } },
};
// 울티밋퓨전
const XG = { 2: [4, 6, 1], 3: [6, 7, 2], 4: [8, 8, 3] };
const xgId = (x, n) => {
  const [level, v, c] = XG[n], id = token(x, 'T_XG' + n, { n: '기가스XG', nl: 4, at: '금속', lv: level, up: 3, st: `${v} / 2 / ${v}`, coin: `+C${c} / 0 / +C${c}`, sk: '기술봉쇄기술', eq: ['장비'], cost: { a: {}, t: level } });
  x.S.effects[id] = x.S.effects[id] || (x.S.effects.U05702 || []).filter(r => ['on_attack', 'on_defend', 'on_damaged'].includes(r[0]));
  return id;
};
M.M02577 = x => {
  const have = new Set([...x.A.map(x.d), ...hu(x, x.me).map(c => cd(x, c))].map(d => d.n).filter(n => GREEK.includes(n)));
  const n = Math.min(4, have.size), u = x.A[0]; if (n < 2 || !u) return; x.morphTo(u, xgId(x, n));
};
const division = { selfDie: x => { const n = Math.floor((x.self.kills || 0) / 2), order = ['베타', '알파', '델타', '감마']; for (let i = 0; i < n; i++) x.summonAt(find(x, order[i % 4]), 'last'); } };
M.T_XG3 = { ...division };
M.T_XG4 = { ...division, passive: a => { const n = a.me.back.length; if (n >= a.S.opt.backfield) a.add({ ap: 1, hp: 1 }); else a.add(n % 2 ? { ap: 2 } : { hp: 2 }); }, rows: r => r };
// 추억: 조건부 이서리얼
M.M02579 = x => {
  const school = u => u.aff === '마법학교';
  if (!x.A.length || !x.A.every(u => school(x.d(u)))) return;
  const fu = x.A.length, hand = hu(x, x.me).filter(c => school(cd(x, c))).length, half = Math.floor(x.me.back.length / 2);
  const merlin = [...x.A.map(x.d), ...hu(x, x.me).map(c => cd(x, c)), ...x.me.grave.map(c => cd(x, c))].some(d => d.n === '메를린');
  const coin = `+C${Math.min(3, fu)} / 0 / +C${Math.min(3, fu)}`, total = fu + hand + 2;
  const id = token(x, `T_M02579_${fu}_${hand}_${half}`, { n: merlin ? '이서리얼샷' : '이서리얼', at: '빛', lv: total, st: `${fu + half} / ${hand} / ${fu + half}`, coin, sk: '기선제압', cost: { a: { 빛: fu }, t: total } });
  x.S.effects[id] = x.S.effects[id] || (x.skillEntry('기선제압')?.rows || []);
  const u = x.summonAt(id, 'next'); if (!u) return; if (!merlin) return;
  x.statusQuiet(u, '그로잉', Infinity);   // 그 자리에서는 아직 자라지 않음
  const i = x.me.grave.findLastIndex(c => cd(x, c).n === '메를린' && cd(x, c).t === 'U'), F = x.me.field;
  if (i >= 0 && F.findLastIndex(Boolean) + 1 < F.length) { const [c] = x.me.grave.splice(i, 1); x.summonAt(c.id, 'last', { card: c }); }
};
// 프리징미러: '여신의성산' = 여신의설산(추정)
M.M02586 = x => {
  const n = x.me.back.filter(L => x.S.cards[L.id].at === '물').length; if (n) x.pool(x.B, n, 'AP→DP→HP');
  if ((x.me.soul.a.물 || 0) >= 3 && x.me.back.length) { const L = x.me.back[0]; L.id = find(x, '여신의설산', 'L'); delete L.prodOv; }
};
// 검은궁수소문
M.M02653 = {
  activated: x => {
    const names = ['린', '자크더애로우', '작은성주', '성주의아들'];
    const own = x.A.find(u => names.includes(x.d(u).n)); if (own) { if (!own.item) x.equip(own, find(x, '킬러나이프', 'I')); x.dmg(x.B.slice(0, 2), 4, 'DP→HP'); }   // 원작: 칼은 넷 중 맨 앞 아군이 장착
    const z = x.A.find(u => x.d(u).n === '자크더애로우'); if (!z) return;
    z.atOv = '암흑'; x.grantOwn([z], '이블애로우', true, Infinity);   // 공격기술이 이블애로우로 영구 변경
    if ([...x.A.map(x.d), ...hu(x, x.me).map(c => cd(x, c))].some(d => ['린', '작은성주', '성주의아들'].includes(d.n))) perm(x, [z], { ap: 3, hp: 3 });
  },
  skills: { 이블애로우: { on_kill: x => { const n = Math.ceil(x.B.filter(u => u !== x.other && x.live(u)).length / 2), F = x.me.field; for (let k = 0; k < n; k++) { const i = F.findIndex((v, j) => !v && j > x.self.slot); if (i < 0 || !x.summonIn(x.me, newCard(x, find(x, '이블애로우')), i)) break; } } } },   // 다음 위치
};
// 플로트
M.M02765 = x => {
  const u = x.B.at(-1); if (!u) return; const k = emptyHand(x.foe);
  if (k < 0) { x.kill([u]); return; }
  const n = x.me.hand[0] ? mutate(x, u, 2) || u : u;           // 변이 2턴: 1번째는 지금, 남은 1턴은 들고 감(차원의이동과 같음)
  const left = n.st?.find(s => s.name === '변이')?.left, card = n.card;
  x.foe.field[n.slot] = null; if (n.item) x.foe.grave.push(n.item);
  if (left) card.hst = [{ name: '변이', turns: left, delay: true }];
  x.setHand(x.foe, k, card);
};
// 컨트롤데스: 지형 파괴로 바뀐 블랙홀
M.T_M03050 = x => { x.kill([...x.A, ...x.B]); x.dropLands(x.me, () => true, 1); };
M.M03050 = x => {
  const at = n => x.me.grave.findLastIndex(c => cd(x, c).n === n && cd(x, c).t === 'M');
  if (at('매직블랙홀') < 0 || at('블랙홀') < 0) return;
  x.me.grave.splice(at('매직블랙홀'), 1); x.me.grave.splice(at('블랙홀'), 1);
  const h = x.me.hand[0];
  if (!h) { const t = x.foe.field.find(Boolean); if (t) x.kill([t]); return; }
  const src = find(x, '블랙홀', 'M'), d = x.S.cards[src], total = d.lv || 2;
  const id = token(x, 'T_M03050', { ...d, n: '블랙홀', cost: { a: {}, t: total } });
  x.me.hand[0] = newCard(x, id, { costOv: { a: {}, t: total } });
};
// 최종공중요새: 파소에연금술
const alchemy = x => {
  const n = x.me.deck.length, name = n >= 31 ? '브론즈히포' : n >= 21 ? '풀아머라이노' : n >= 10 ? '파소에피닉스' : '아포피스';
  const u = x.self, slot = u.slot, up = x.A.some(v => x.d(v).aff === '파소에'); x.morphTo(u, find(x, name));
  const t = x.me.field[slot]; if (t && t !== u && up) perm(x, [t], { ap: 2, hp: 2 });
};
M.M03054 = {
  activated: x => {
    const u = x.A.at(-1); if (!u) return;
    if (has(u, '파소에연금술')) { u.st = u.st.filter(s => s.name !== '파소에연금술'); const s = x.S.players[u.owner].field; if (s[u.slot] === u) alchemy(Object.assign(Object.create(x), { self: u })); }
    else x.bestow([u], '파소에연금술', 3, 'M03054');
    const L = x.srcLv();
    if (L >= 4 || x.mu(x.me) < 1 || !x.src) return;
    const i = x.me.grave.indexOf(x.src); if (i >= 0) x.me.grave.splice(i, 1);
    if (placeMagic(x, x.me.i, x.cardAt(x.src.id, L + 1), 'last', -1, true) < 0) x.me.grave.push(x.src);
  },
  statuses: { 파소에연금술: { on: () => {}, end: alchemy } },
};
// 황금과권력
M.M03108 = {
  activated: x => {
    if (HC(x.me).length % 2) { const u = x.A[0]; if (!x.empty(x.me)) {} else if (u) { u.eqOv = ['장비']; u.eqPerm = ['장비']; x.add([u], { ap: 1 }); } if (x.empty(x.me)) x.make('무기투척', 'next', 1); }
    else { const u = x.A.find(v => !v.item); if (u) x.equip(u, find(x, '마법의자', 'I')); x.hero('배틀타워'); const h = (x.me.hero || []).find(h => h.n === '배틀타워'); if (h) { h.card = 'M03108'; h.need = 2; } }
    const kinds = new Set(x.me.back.flatMap(L => Object.entries(x.prod(L).a || {}).filter(([, v]) => v > 0).map(([k]) => k)));
    if (x.ncsCast() || kinds.size > 2 || !x.me.hand[0]) return;
    const L = x.srcLv() + 1; x.me.hand[0] = newCard(x, 'M03108', { lvOv: L, lvPerm: true, costOv: { a: {}, t: L } });
  },
  hero: x => { const c = hu(x, x.me)[0]; if (!c) return; const i = x.me.hand.indexOf(c); x.me.hand[i] = newCard(x, find(x, '미스틱슬라임'), { gear: find(x, '코끼리전투탑', 'I') }); },
};
// 어둠의마법
M.M03122 = witch(x => {
  const i = x.me.grave.findLastIndex(c => ['역병의실험', '마녀의실험'].includes(cd(x, c).n)); if (i < 0) return;
  x.me.grave.splice(i, 1);
  const e = x.B[0]; if (!e) return; const level = e.lv; x.kill([e]); if (x.live(e) || level > 4) return;
  hat(x, x.A.filter(u => x.d(u).aff === '위치').slice(0, 2), 'M03122', 3);
});
M.M03123 = x => {
  const n = x.A.filter(u => x.d(u).aff === '위치').length; if (!n) return;
  const L = x.B.slice(0, n), used = new Set();
  const pick = e => { const u = L.find(v => !used.has(v) && x.eq(v, e)); if (u) used.add(u); return u; };
  const eq = pick('장비'), all = pick('만능'), mg = pick('마법'), bs = pick('야수'), id = find(x, '호러이글');
  for (const u of [eq, all]) if (u) x.morphTo(u, id);
  for (const u of [mg, bs]) if (u) mutate(x, u, 2);
};
// 데스서펜트
M.M03190 = x => {
  const u = x.A.find(v => v.lv >= 2); if (!u) return;
  const kinds = new Set(x.me.back.flatMap(L => Object.entries(x.prod(L).a || {}).filter(([, v]) => v > 0).map(([k]) => k)));
  if (kinds.size <= 1) {
    const at = x.d(u).at, id = token(x, 'T_SERPENTN_' + at, { n: '시서펜트N', at, lv: 8, st: '8 / 0 / 9', coin: '+C3 / +C2 / 0', eq: ['야수'], cost: { a: colorAt(at) ? { [at]: 4 } : {}, t: 8 }, img: 'U00089' });
    x.morphTo(u, id);
    for (const e of x.B.slice(0, 2)) {
      const big = e.lv >= 3 && e.lv <= 5; if (!(e.lv <= 2 || big)) continue;
      const s = big ? token(x, 'T_SKEL', { n: '스켈톤', at: '암흑', race: '스켈톤', lv: 3, st: '3 / 1 / 3', coin: '+C4 / 0 / 0', cost: { a: { 암흑: 2 }, t: 3 }, img: 'U00005' })
        : token(x, 'T_SKELN', { n: '스켈톤N', at: '암흑', race: '스켈톤', lv: 2, st: '0 / 1 / 5', coin: '+2C3 / 0 / -C3', cost: { a: { 암흑: 2 }, t: 2 }, img: 'U04359' });
      x.morphTo(e, s);
    }
  }
  const a = x.me.back.at(-1), b = x.foe.back.at(-1);
  if (x.ncsCast() || (a ? x.nlen(x.S.cards[a.id]) : 0) + (b ? x.nlen(x.S.cards[b.id]) : 0) < 11 || x.me.hand[0]) return;
  const i = x.me.grave.indexOf(x.src); if (i >= 0) x.me.grave.splice(i, 1);
  x.setHand(x.me, 0, newCard(x, 'M03190', { costOv: { a: {}, t: x.srcLv() }, tmOv: '공격' }));
};
// 몽환의거울
M.M03332 = x => {
  const u = x.A[0]; if (!u) return;
  const L = Object.keys(x.S.cards).filter(k => x.S.cards[k].t === 'U' && x.S.cards[k].n === '도플갱어');
  if (x.d(u).n === '도플갱어') {
    const land = x.me.back.find(l => x.S.cards[l.id].n === '켈타인의성'), i = x.me.grave.findLastIndex(c => cd(x, c).t === 'U');
    if (!land || i < 0 || x.me.field.findLastIndex(Boolean) + 1 >= x.me.field.length) return;
    const [c] = x.me.grave.splice(i, 1); x.summonAt(c.id, 'last', { card: c, stun: true }); land.id = find(x, '어둠의균열', 'L'); delete land.prodOv;
    return;
  }
  // 영구히 늘어난 공체는 원래 카드에 남고, 원래 카드는 소각장으로
  const n = x.up(u) + 1, c = u.card, at = u.slot;
  x.morphTo(u, L[rnd(x, L.length)]); if (x.me.field[at] === u) return;
  c.hadd = { ...c.hadd, ap: (c.hadd?.ap || 0) + n, hp: (c.hadd?.hp || 0) + n }; x.me.grave.push(c);
};
// 추격
M.M03408 = x => {
  const same = x.me.back.length === x.foe.back.length, u = x.summonAt(find(x, same ? '잉그롯테' : '라테프트'), 'next');
  if (u) x.equip(u, find(x, '마스터링', 'I'));
  const L = x.srcLv();
  const i = x.me.hand.findIndex(Boolean);
  if (same && L === 4 && i >= 0) x.me.hand[i] = x.cardAt('M03408', L - 1);
};
// 환영등장 / 부족의의식: 디스히어로 = 적의 첫 히어로 능력 제거
const rite = name => x => {
  x.foe.hero?.shift();
  const c = ht(x, x.foe, 'M').find(c => lv(x, c) <= 3);
  if (c) { toGraveHand(x.foe, c);
    const h = HC(x.me)[0]; if (h) x.me.hand[x.me.hand.indexOf(h)] = newCard(x, find(x, name, 'M')); return; }
  if (x.foe.back.length >= x.me.back.length) x.dropLands(x.foe, L => (x.S.cards[L.id].lp ?? 1) === 0, 1);
};
M.M03460 = rite('반복되는형상');
M.M03463 = rite('샌드일루젼');
M.M03495 = witch(x => {
  if (!allWitch(x)) return;
  for (const e of x.B.slice().reverse().slice(0, 2)) { const n = mutate(x, e, 3); if (n && x.live(n)) x.status([n], '행동불능', 3); }
  const i = x.me.grave.findLastIndex(c => c !== x.src && cd(x, c).t === 'M' && cd(x, c).aff === '위치'); if (i < 0) return;
  x.me.grave.splice(i, 1); hat(x, x.A.slice(0, 2), 'M03495', 3);
});
// 멱살잡이
M.M03506 = x => {
    if (!x.empty(x.me)) return;   // 복사로 자리가 차면 뒤 효과도 없음(원작)
  const n = [...units(x.me).map(x.d), ...HC(x.me).map(c => cd(x, c)).filter(d => d.t !== 'M')].filter(d => x.nlen(d) === 4).length;
  if (n < 4) return;
  const cnt = x.me.field.filter(Boolean).length, h = x.foe.hand[cnt], num = (h ? cardNum(x, h) + (cd(x, h).dp || 0) : -1) + fSum(x, x.me) + fSum(x, x.foe) + x.foe.back.length + HC(x.me).length;
  const pick = num % 3, id = pick === 1 ? 'U03437' : find(x, pick ? '예비신부' : '알베르트');   // 0 알베르트, 1 다르낙스, 2 예비신부(원작 식)
  const t = x.summonAt(id, 'next'); if (t && pick === 1) { t.card.nameOv = '다르낙스'; x.grantOwn([t], '일반공격', true, Infinity); }   // 비스카운트를 이름만 바꿔 소환, 기술 없음(원작)
  const e = x.foe.field.find(v => v?.kind === 'U'); if (e) x.hp([e], 4);
};
// 꿈속의문: '펜터존의방' = 펜터론의방(추정)
M.M03512 = x => {
  const n = x.me.back.filter(L => x.S.cards[L.id].n === '펜터론의방').length, u = n && x.foe.field[n - 1], c = hu(x, x.me)[0];
  if (!u || u.kind !== 'U' || !c) return;
  const turns = x.up(u) + 1; x.vanish([u]); toGraveHand(x.me, c);
  const t = x.summonAt(find(x, '루베릭'), 'next'); if (t) x.status([t], '하급강화', turns);
};
// 빙요의노래
const FROST = ['하급빙결', '중급빙결', '상급빙결'];
M.M03523 = x => {
  const others = [...x.A.flatMap(u => [u.card, u.item]), ...x.me.field.filter((v, i) => v?.kind === 'M' && i !== x.mslot).map(v => v.card), ...x.me.ench.flat().map(e => e.card)].filter(Boolean);
  if (!others.some(c => TYPE.빙결.has(c.id) && c !== x.src)) return;
  for (const u of x.B.slice(0, x.A.length + hu(x, x.me).length + 1)) {
    const cur = FROST.findLastIndex(s => has(u, s));          // 가장 높은 빙결에서 한 단계 위
    if (cur < 0) x.status([u], '하급빙결', 2); else x.status([u], FROST[Math.min(2, cur + 1)], 2);
  }
};
// 리빙캐논개량
M.M03525 = x => {
  const n = ht(x, x.me, 'I').length;
  const t = x.foe.field.filter(v => v && v.lv <= n).sort((p, q) => q.lv - p.lv || p.slot - q.slot)[0]; if (!t) return;
  x.vanish([t]); if (t.kind === 'M') x.kill([t]); if (x.live(t)) return;
  x.me.grave.push(newCard(x, 'M03438'));
  for (const c of ht(x, x.me, 'I')) {
    const v = nlen(x, c) + 1, level = lv(x, c), cost = costOf(x, c);
    x.me.hand[x.me.hand.indexOf(c)] = newCard(x, find(x, '리빙캐논'), { lvOv: level, lvPerm: true, costOv: cost, hset: { ap: v, dp: 0, hp: v }, hsym: { ap: '★', dp: '★', hp: '' } });
    for (const h of ht(x, x.me, 'U')) if (h.costOv === cost) x.setHandUp(h, Math.max(0, (cost.t ?? level) - Object.values(cost.a || {}).reduce((p, q) => p + q, 0)));   // 유지비 = 원래 카드의 무소울
  }
};
// 불의노래
const fireUnit = (x, sk) => /화염공격|광분공격/.test(sk);
M.M03537 = x => {
  const cards = [...HC(x.me), ...x.me.field.filter(Boolean).map(v => v.card)];
  if (!cards.some(c => c !== x.src && cd(x, c).n !== '불의노래' && TYPE.화염광분.has(c.id))) return;   // 유닛은 타입이 없어 세지 않음(원작)
  const fire = x.skillEntry('화염공격'); if (!fire) return;
  const add = (own, ownName) => ({ name: (ownName && ownName !== '일반공격' ? ownName + '/' : '') + '화염공격', rows: [...own, ...fire.rows], atk: true, left: Infinity, src: null });
  const atkRows = id => (x.S.effects[id] || []).filter(r => ['on_attack', 'on_kill'].includes(r[0]));
  for (const u of x.A) if (!fireUnit(x, x.skill(u))) u.gsk = add(u.gsk?.atk ? u.gsk.rows : atkRows(u.skillCard || u.card.id), x.skill(u));
  for (const c of hu(x, x.me)) if (!fireUnit(x, cd(x, c).sk || '')) c.gsk = add(atkRows(c.skillCard || c.id), cd(x, c).sk);
  const n = x.me.back.length; if (n) for (const u of x.B.slice().reverse()) { const left = n - (x.used || 0); if (left <= 0) break; const k = Math.min(left, Math.max(0, x.st(u, 'hp'))); if (k) x.hp([u], k); x.used = (x.used || 0) + k; }
};
// 이카젠의눈
M.M03573 = x => {
  const H = HC(x.foe);
  for (let i = 0; i < Math.min(H.length, x.me.back.length); i++) {
    const L = x.me.back[i], id = L.id, name = cname(x, H[i]);
    L.id = token(x, `T_NAME_${id}_${H[i].id}`, { ...x.S.cards[id], n: name, img: id, alias: x.S.cards[id].alias || id });
    if (x.S.effects[id]) x.S.effects[L.id] = x.S.effects[id];      // 이름만 바뀌고 지형 효과는 그대로
  }
  x.me.nextSoul.t += Math.ceil(x.handEmpty(x.foe) / 2);
};
// 수상한과일
M.M03605 = x => {
  const cards = [...HC(x.me), ...HC(x.foe), ...[...x.me.field, ...x.foe.field].filter(Boolean).map(v => v.card)];
  if (cards.filter(c => c !== x.src && TYPE.저주과.has(c.id)).length < 3) return;
  x.set(x.B, { ap: 0, dp: 0 }); x.add(x.B, { hp: -4 });
  const c = hu(x, x.me).find(c => !c.gear); if (c) c.gear = find(x, '저주과', 'I');   // 핸드 유닛에게 장착
};
// 신제품등장
M.T_RECIPE = { on: x => { const u = x.su; if (!u) return; x.equip(u, find(x, '파동조리기', 'I')); const e = x.B[0]; if (e) x.add([e], { ap: -u.lv, dp: -u.lv }); } };
M.M03805 = x => {
  const n = Math.min(3, [...HC(x.me), ...x.me.grave].filter(c => ['I', 'E'].includes(cd(x, c).t)).length + x.me.ench.flat().filter(e => e.owner === x.me.i).length);
  const u = x.summonAt(find(x, '파동학자'), 'last'); if (u && n) perm(x, [u], { ap: n, hp: n });
  const id = token(x, 'T_RECIPE', { t: 'E', n: '파동조리법', at: '금속', lv: 3, side: 'own', slot: 1, keep: '2', up: 0, tm: '공방', cost: { a: { 금속: 3 }, t: 3 } });
  x.S.effects[id] = x.S.effects[id] || [];
  x.me.ench[1].push({ card: newCard(x, id), owner: x.placer ?? x.me.i, keep: 2, up: 0, placedTurn: x.S.turn, ok: true, open: false });
};
// 유사의무법자
M.M03813 = x => {
  const sand = d => d.aff === '샌드';
  const c = HC(x.me).find(c => sand(cd(x, c))), u = x.A.find(v => sand(x.d(v)));
  if (!c || !u) return;   // 원작: 핸드와 필드에 다 있어야 하고 두 카드의 레벨을 더함
  const level = lv(x, c) + u.lv; toGraveHand(x.me, c); x.vanish([u]);
  if (level >= 8) {
    const id = token(x, 'T_SANDWORM_A', { n: '샌드웜A', at: '대지', lv: 8, st: '7 / 1 / 8', coin: '+3C1 / +C1 / +2C1', eq: ['야수'], cost: { a: { 대지: 6 }, t: 8 } });
    const t = x.summonAt(id, 'last'); if (t) x.status([t], '중급스트렝스', 4);
  } else {
    const L = []; for (let i = 0, n = x.handEmpty(x.me); i < n; i++) { const t = x.summonAt(find(x, '미니샌드웜'), 'last'); if (t) L.push(t); }
    if (L.length) x.bestow(L, '중급연합', 4, 'M03813');          // 전부 소환한 뒤 부여(수를 똑같이 셈)
  }
};
M.M03813 = { activated: M.M03813, statuses: { 중급연합: { on: x => { const k = x.kind(x.self), n = k ? x.A.filter(u => x.kind(u) === k).length : 0; if (n) x.add([x.self], { ap: n, hp: n }); } } } };

// ---------- 인첸트 ----------
M.E00069 = { on: x => {
  const u = x.su; if (!u) return; const u0 = u.card, low = u.lv <= 3, n = mutate(x, u, 1);
  if (!low || !n || !x.live(n)) return;
  const P = x.side, i = emptyHand(P); if (i < 0) return; P.field[n.slot] = null; if (n.item) P.grave.push(n.item); x.setHand(P, i, u0);   // 돌아온 것은 원래 카드
} };
M.E00210 = { on: x => { const m = x.side.field[x.slot], h = ht(x, x.foe, 'M')[0]; if (m?.kind === 'M' && h && x.srcCard) x.srcCard.nameOv = cd(x, h).n; } };
// 데이트현장
const together = { on_attack: x => { if (x.ap < 1) return; x.fx.bonus += sum(x.A.filter(u => u !== x.self && has(u, '합심')).map(u => x.st(u, 'ap'))); } };
const jealous = { on_damaged: x => { const d = x.fx.hpDmg; if (!d) return; x.hp(x.A.filter(u => u !== x.self && has(u, '질투')), d); x.slay(x.A.filter(u => u !== x.self && has(u, '질투'))); } };
M.E00242 = {
  on: x => {
    const u = x.su; if (!u) return;
    if (!has(u, '합심')) { const t = x.A.find(v => x.kind(v) === x.kind(u)); if (t) x.bestow([t], '합심', 3, 'E00242'); return; }
    const a = x.B[0]; if (!a) return; const b = x.B.find(v => v !== a && x.kind(v) === x.kind(a)); if (b) x.bestow([b], '질투', 3, 'E00242');
  },
  statuses: {
    합심: { on: x => x.grantOwn([x.self], '합심공격', true, 2) },
    질투: { on: x => x.addOwn([x.self], '질투방어'), end: x => { x.self.xsk = (x.self.xsk || []).filter(s => s.name !== '질투방어'); } },
  },
  skills: { 합심공격: together, 질투방어: jealous },
};
// 예배당: 글의 '적'은 깔린 필드 주인 기준(= 인첸트를 건 쪽)
const moveEnch = (x, toSide, slot) => {
  const e = x.entry(); if (!e) return; const st = x.side.ench[x.slot]; st.splice(st.indexOf(e), 1);
  e.movedTurn = x.S.turn; x.S.players[toSide].ench[slot].push(e);
};
const movedNow = x => x.entry()?.movedTurn === x.S.turn;
M.E00413 = { statuses: { 속박: bind }, on: x => {
  if (movedNow(x)) return; const u = x.su, keep = x.entry()?.keep || 0, to = 1 - x.side.i;
  if (u && u.lv <= keep) { if (x.S.players[to].field.every(Boolean)) { x.status([u], '속박', 1); return; } if (moveSide(x, u, to, 'front')) { x.status([u], '속박', 1); return; } }
  moveEnch(x, to, 0);
} };
M.E00415 = { on: x => {
  if (movedNow(x)) return; const u = x.su; if (!u) return;
  if (x.d(u).at === '암흑') x.bestow([u], '어딕션', 2, 'E00415'); else x.status([u], '하급중독', 2);
  moveEnch(x, 1 - x.side.i, 0);
}, statuses: { 어딕션: ADDICT } };
M.E00459 = { on: x => {
  if (movedNow(x)) return;
  const t = x.side.field[x.slot]; if (!t) return; const n = Math.ceil(t.lv / 2); x.kill([t]); if (x.live(t)) return;
  let burnt = 0; for (const c of HC(x.me).slice(0, n)) { toGraveHand(x.me, c); burnt++; }
  const sumHand = HC(x.me).length + HC(x.foe).length;
  const id = token(x, 'T_E00459_' + sumHand, { n: '크레이지캐', at: '불', lv: 4, st: `${sumHand} / 0 / ${sumHand}`, coin: '0 / 0 / 0', cost: { a: { 불: 2 }, t: 4 } });
  for (let i = 0; i < burnt; i++) x.summonOn(x.me, id, x.me.field.findIndex(v => !v));
  if (x.slot + 1 < x.side.ench.length) moveEnch(x, x.side.i, x.slot + 1);
} };
// 신비한오로라: '홀리윌' = 홀리월(추정)
M.E00469 = { on: x => {
  const u = x.su; if (!u || x.d(u).race !== '유니콘') return; x.status([u], '행동불능', 1);
  const n = x.A.filter(v => x.d(v).race === '유니콘').length, id = find(x, '홀리월', 'M');
  for (let i = 0; i < n; i++) if (!x.frontMagic(id)) break;
} };
M.E00472 = { on: x => {
  const u = x.su, c = x.me.hand[0];
  if (!u || !c || cd(x, c).t !== 'U' || cd(x, c).at !== '암흑' || x.d(u).at !== '암흑' || u.st?.length || c.hst?.length) return;
  const s = skillOfCard(c); x.status([u], '데스', 2);
  putSkill(u, s); u.xsk = [];   // 원작: 일반공격 유닛이면 슬롯 유닛의 기술도 일반이 됨
} };
M.E00542 = witch(null); delete M.E00542.activated;
M.E00542.on = x => {
  const u = x.su; if (!u || x.d(u).aff !== '위치') return;
  const e = x.B.find(v => x.up(v) === u.lv); if (e) mutate(x, e, 3);
  hat(x, [u], 'E00542', 3);
};
// 장판파의위용
const poison = { on_attack_post: x => { const t = x.other; if (x.ap >= 1 && t && x.live(t) && (x.eq(t, '마법') || x.eq(t, '만능'))) x.status([t], '상급중독', 3); } };
const spellGuard = { on_defend: x => { if (x.other && x.eq(x.other, '마법')) x.fx.reduce += 2; } };
M.E00603 = {
  on: x => {
    const u = x.su; if (!u || x.d(u).aff !== '촉나라') return;   // 마법화까지 모두 슬롯 촉나라 유닛이 있을 때
    x.grantOwn([u], '상급중독공격', true, 1);
    if (u.item && x.S.cards[u.item.id].aff === '촉나라') {      // 장착 아이템에 영구 부여(아이템을 따라감)
      const L = ['상급중독공격', '주문압도'].map(name => ({ name, from: 'E00603' }));
      u.item.xsk = L;
      u.xsk = [...(u.xsk || []).filter(s => s.from !== 'E00603'), ...L.map(s => ({ ...s, ik: u.item.k }))];
      if (u.gsk?.name === '상급중독공격') u.gsk = null;
    }
    for (const e of x.B.slice(0, 2)) x.status([e], '마법화', 3);
  },
  skills: { 상급중독공격: poison, 주문압도: spellGuard },
};
// 모비딕의둥지
M.E00755 = {
  on: x => {
    const u = x.su; if (!u || !x.eq(u, '야수')) return;
    x.bestow([u], '언테임드', 2, 'E00755');
    if (['모비딕베이비', '모비딕'].includes(x.d(u).n)) x.bestow([u], '모비딕', 2, 'E00755');
  },
  end: x => { const u = x.A.filter(v => x.eq(v, '야수')).sort((p, q) => q.lv - p.lv || p.slot - q.slot)[0]; if (u) x.equip(u, find(x, '고래뼈', 'I')); },
  statuses: {
    언테임드: { on: x => { const L = [...x.A.map(u => [x.d(u), u.lv]), ...hu(x, x.me).map(c => [cd(x, c), lv(x, c)])].filter(([d]) => (d.eq || []).includes('야수'));
      const a = L.filter(([, v]) => v <= 3).length, h = L.length - a; x.add([x.self], { ap: a, hp: h }); } },
    모비딕: { on: x => { x.add([x.self], { ap: 1, hp: 1 }); x.grantOwn([x.self], '초음파', true, 2); },
      end: x => { if (x.self.gsk?.name === '초음파') x.self.gsk = null; if (x.d(x.self).n === '모비딕베이비') x.morphTo(x.self, find(x, '모비딕')); } },
  },
  skills: { 초음파: { on_attack: x => { if (x.ap < 1 || !x.other) return; const t = x.foe.field.find((v, i) => i > x.other.slot && v?.kind === 'U' && !v.acted); if (t) x.add([t], { ap: -3, dp: -3 }); } } },
};
// 잊혀진감옥
M.E00759 = {
  on: x => {
    const u = x.su; if (!u || x.d(u).aff !== '프리스트') return;
    x.status([u], '행동불능', 1);
    const id = u.lv <= 3 ? find(x, '주시자', 'U', 'C') : u.lv <= 5 ? find(x, '악령퇴치자', 'U', 'A') : find(x, '메시아');
    const F = x.me.field, i = F.findLastIndex(Boolean) + 1; if (!id || i >= F.length) return;
    const t = x.summonOn(x.me, id, i, { stun: true }); if (t) x.bestow([t], '순교', 2, 'E00759');
  },
  end: x => perm(x, x.A.filter(u => x.d(u).n === '순수한영혼'), { ap: 4, hp: 4 }),
  statuses: { 순교: {
    on: x => { const n = x.self.kills || 0; if (x.state.n > 1 && n) x.add(x.A, { ap: n, hp: n }); },
    end: x => x.morphTo(x.self, find(x, '순수한영혼')),
  } },
};
// 0턴 발동 공통: 적 생성 무소울이 아군 이상이면 적 백필드의 LP=0·무소울 1 이상 생성 지형 1 파괴
const neutralProd = (x, L) => { const p = x.prod(L); return p.t; };
const zeroTurn = x => {
  const total = P => sum(P.back.map(L => neutralProd(x, L)));
  if (total(x.foe) >= total(x.me)) x.dropLands(x.foe, L => (x.S.cards[L.id].lp ?? 1) === 0 && neutralProd(x, L) >= 1, 1);
};
M.E00809 = {
  on: x => {
    const c = x.side.field[x.slot]; if (!c) return;
    const d = x.S.cards[c.card.id];
    if (!(d.t === 'U' ? (d.sk || '일반공격') === '일반공격' : GENERAL.has(c.card.id))) return;
    const t = x.B.find(v => v.lv >= c.lv + 1 && v.lv <= c.lv + 3); if (t) x.hp([t], HC(x.foe).length + (x.entry()?.keep || 0));
    x.reap(t ? [t] : []);
  },
  end: zeroTurn,
};
const GENERAL = new Set('E00258 E00388 E00608 E00809 M01455 M01475 M01849 M02126 M02483 M03014 M03147'.split(' '));
M.E00810 = {
  on: x => {
    const c = x.side.field[x.slot]; if (!c) return;
    const d = x.S.cards[c.card.id];
    if (!(TYPE.화염광분.has(c.card.id) || d.t === 'U' && fireUnit(x, d.sk || ''))) return;
    if (x.attacking()) { const F = x.me.field, i = F.findLastIndex(Boolean) + 1; if (i < F.length) x.summonOn(x.me, find(x, '유니차르'), i); }
    else { const L = x.B.slice(0, 2); x.add(L, { ap: -2, hp: -2 }); x.reap(L); }
  },
  end: zeroTurn,
};

// ---------- 아이템 ----------
// 아이올라이트: 데미지를 못 주면 상대를 일반공격·방어로 만들고 상대의 특수능력을 가져옴
M.I01170 = { on_hit: x => {
  const u = x.self, t = x.other; if (!t || !x.live(t) || x.fx.hpDmg) return;
  const s = skillOfUnit(t), normal = !s.gsk && (x.S.cards[s.sc].sk || '일반공격') === '일반공격';
  t.gsk = null; t.skillCard = find(x, '스켈톤');
  if (!normal) u.item.skillCard = s.sc;
} };
// 심해의홀: 장착시 유지비를 모두 유소울로 / 워터스플래쉬 + 기선제압
const uncost = x => {
  const u = x.self, up = x.up(u); if (!up) return;
  const k = soulOf(x, u), at = x.d(u).at, a = { ...k.a }; { const c = colorAt(at) ? at : '없음'; a[c] = (a[c] || 0) + up; }   // 무속성이면 NCS로(레벨은 그대로)
  u.soulOv = { a, t: k.t + up }; u.upd = (u.upd || 0) - up;
};
M.I01360 = {
  on_equip: uncost,
  on_kill: x => { const t = x.B.find(v => x.live(v) && !v.item && !v.acted); if (!t) return;
    const id = token(x, 'T_AQUABOMB', { t: 'I', n: '변형된아쿠아봄', at: '물', lv: 1, sk: null, eq: null, cost: { a: {}, t: 1 } });
    x.S.effects[id] = x.S.effects[id] || [];
    x.equip(t, id); for (const k of KS) t.mods.push({ s: k, d: -1, until: 'equip', src: id }); t.mods.push({ s: 'coin_hp', d: 2, until: 'equip', src: id });
    x.grant([t], '자폭공격', 'permanent'); },
  on_defend: x => { if (x.other && x.other.lv <= x.self.lv) x.fx.reduce += 1; },
};
// 아이템 직접 코드는 효과 행보다 먼저 돌아서, 새로 바뀐 유닛에는 아이템 능력치를 여기서 붙임
const shift = (id, hp) => ({ on_equip: x => { const u = x.self, n = mutate(x, u, 1, true); if (n && n !== u) n.mods.push({ s: 'hp', d: hp, until: 'equip', src: id }); } });
M.I01479 = shift('I01479', 1);
M.I01482 = shift('I01482', 2);

// ---------- 12-23 사용자 확인: 순환공격=순화공격, 강한공포충격=강한공포, 금록=금욕, 일반SP=일만sp ----------
// 아발론의영광
M.M02636 = {
  activated: x => {
    if (!x.pureSoul('빛')) return;   // '생성 유소울' = 백필드 지형이 만드는 유소울(카드 설명, 12-24)
    let n = x.me.back.length;
    for (const u of x.B) { if (n <= 0) break; const d = Math.min(n, x.st(u, 'hp')); x.hp([u], d); n -= d; }
    x.dropLands(x.me, () => true, 1);
  },
  on_discard: x => { const L = x.A.filter(u => x.d(u).at === '빛'); x.add(L, { ap: 1 }); x.grant(L, '순화능력'); },
};
// 조여드는공포
M.M02130 = x => {
  const n = x.A.length; if (!n) return;
  for (const [L, d] of [[x.B, -n], [x.A, n]]) for (const u of L) { if (u.lvBack == null) u.lvBack = u.lv; u.lv = Math.max(1, u.lv + d); }
  x.grant(x.A, '강한공포');
};
// 무사훈련
M.M02767 = x => {
  const L = x.A.filter(u => x.d(u).at === '금속' && x.eq(u, '장비')).slice(0, x.me.soul.a.금속 || 0);
  if (!L.length) return;
  const slots = L.map(u => u.slot);
  x.morph(L, '싸울아비');
  x.status(slots.map(i => x.me.field[i]).filter(u => u && x.d(u).n === '싸울아비'), '금욕', 1);
};
// 갑옷벗기기
M.M02566 = x => {
  const e = x.B.length ? x.B.reduce((m, u) => u.lv > m.lv ? u : m) : null;
  const id = x.idOf('일만sp', 'I');
  for (const u of [...x.A.slice(0, 2), e]) if (u && !u.item && x.live(u)) x.equip(u, id);
  if (e && x.live(e)) { const d = -Math.ceil(e.lv / 2); x.add([e], { ap: d, dp: d }); }
};
// 어둠의문
M.E00556 = { on: x => {
  const u = x.su; if (!u || !['브로커', '갬블러'].includes(x.d(u).aff)) return;
  const id = x.idOf('일만sp', 'I');
  if (u.item?.id === id) for (let i = 0; i < 3; i++) x.me.grave.push({ id, k: x.S.uid++, made: true });
  else x.equip(u, id);
} };

// ---------- 12-23 사용자 확인 ----------
// 남은자의슬픔: 대상 이름의 유닛이 행동불능되면, 파괴한 적을 NCS소울로 아군 핸드에
M.M01466 = x => {
  const a = x.A[0]; if (!a) return;
  x.status([a], '행동불능', 1);
  const L = x.B.filter(u => Math.abs(u.lv - a.lv) === 1);
  x.kill(L);
  if (!['스렌', '계약의복수자', '에린', '플레임댄서'].includes(x.d(a).n)) return;
  for (const u of L.reverse()) {   // 뒤에서부터 핸드로(원작)
    const i = x.foe.grave.indexOf(u.card); if (x.live(u) || i < 0) continue;
    const c = x.foe.grave[i];
    const h = Object.assign(c, { costOv: { a: {}, t: x.d(u).cost?.t ?? u.lv } }); x.setHandUp(h, 0); if (x.addHand(x.me, h)) { x.foe.grave.splice(x.foe.grave.indexOf(h), 1); x.carry(u); }
  }
};
// 깜짝시험: 마법이 놓인 필드의 주인이 다음 턴 무소울 감소
M.M01850 = x => {
  for (const [from, to] of [[x.me, x.foe], [x.foe, x.me]]) {
    const c = [...from.grave].reverse().find(c => c !== x.src && x.card(c).t === 'M' && x.card(c).n !== '깜짝시험'); if (!c) continue;
    const was = new Set(to.field);
    x.make(x.card(c).n, 'last', 1, true, to.i);
    const m = to.field.find(v => v && !was.has(v)); if (!m) continue;
    from.grave.splice(from.grave.indexOf(c), 1);
    to.nextSoul.t -= m.slot + 1;
  }
};
// 마그마케이브: 파괴한 유닛의 킬수만큼 마그마애쉬
M.E00376 = { on: x => {
  const u = x.su; if (!u || x.d(u).at !== '불') return;
  const n = u.kills || 0; x.kill([u]); if (n && !x.live(u)) x.make('마그마애쉬', 'next', n);
} };
// 오아시스생성
M.E00566 = { on: x => {
  const u = x.su; if (!u || x.d(u).at !== '대지') return;
  const n = Math.ceil(x.me.back.filter(L => x.S.cards[L.id].n === '오아시스').length / 2); if (!n) return;
  x.me.lp += n;
  x.me.nextSoul.a.대지 = (x.me.nextSoul.a.대지 || 0) + n; x.me.nextSoul.t += n;
  x.S.turnAdd = (x.S.turnAdd || 0) + n;
} };
// 대지의속박: 파괴한 적의 슬롯 번호와 같은 번호의 아군 백필드 지형 파괴
M.M01073 = x => {
  if (!x.B.length) return;
  const e = x.B.reduce((m, u) => u.lv > m.lv ? u : m), n = x.me.back.filter(L => x.S.cards[L.id].at === '대지').length;
  if (!n || e.lv > n) return;
  const slot = e.slot; x.hp([e], n);
  const L = x.me.back[slot]; if (!x.live(e) && L) x.dropLands(x.me, v => v === L, 1);
};

// 오장원의별: DP(촉나라 아이템이면 AP도) 부호를 마이너스로
M.E00605 = { on: x => {
  const u = x.su; if (!u || x.d(u).aff !== '촉나라') return;
  const mine = x.raw(u, 'dp'), neg = v => -Math.abs(v);
  const hi = x.B.filter(v => x.raw(v, 'dp') > mine).slice(0, 2);
  const lo = u.item && x.S.cards[u.item.id].aff === '촉나라' ? x.B.filter(v => x.raw(v, 'dp') <= mine).slice(0, 2) : [];
  for (const v of hi) x.set([v], { dp: neg(x.raw(v, 'dp')) });
  for (const v of lo) x.set([v], { ap: neg(x.raw(v, 'ap')), dp: neg(x.raw(v, 'dp')) });
} };
// 유황비: 이름이 같은 지형끼리·유닛끼리 센 장수
M.M01309 = x => {
  const same = names => names.filter(n => names.indexOf(n) !== names.lastIndexOf(n)).length;
  const n = same(x.me.back.map(L => x.S.cards[L.id].n)) + same(x.A.map(u => x.d(u).n));
  if (n) x.hp(x.B, n);
};

// ---------- 12-23 사용자 답으로 구현 ----------
// 대륙변경: 지형을 뺀 양쪽 핸드 카드를 앞에서부터 LP 수만큼 1:1로 맞바꿈, 각 자리의 레벨·소환 소울은 유지, 그다음 LP-2
M.M00800 = x => {
  const pick = P => P.hand.map((c, i) => [c, i]).filter(([c]) => c && cd(x, c).t !== 'L').slice(0, Math.max(0, x.me.lp));
  const A = pick(x.me), B = pick(x.foe);
  const keep = c => ({ lvOv: lv(x, c), lvPerm: true, costOv: c.costOv || cd(x, c).cost || { a: {}, t: lv(x, c) } });
  for (let i = 0; i < Math.min(A.length, B.length); i++) {
    const [a, s] = A[i], [b, t] = B[i], ka = keep(a), kb = keep(b);
    x.setHand(x.me, s, { ...b, ...ka }); x.setHand(x.foe, t, { ...a, ...kb });
  }
  x.me.lp = Math.max(0, x.me.lp - 2);
};
// 공연의대가: 조롱공격 아군과 마주 보는 적의 무소울(유지비)을 그 아군에게 이동(적 레벨 최소 1), 옮긴 수만큼 적 HP 데미지. 그 턴만
M.M01217 = x => {
  const soul = u => u.soulOv || (u.ncs ? { a: {}, t: x.d(u).cost?.t || 0 } : u.card.costOv || x.d(u).cost) || { a: {}, t: 0 };
  const move = (u, n) => { const k = soul(u); x.soulTurn(u, { a: { ...k.a }, t: k.t + n }); if (u.lvBack == null) u.lvBack = u.lv; u.lv = Math.max(0, u.lv + n); };
  for (const a of x.A.filter(u => x.skill(u).split('/').includes('조롱공격'))) {
    const e = x.B.find(u => u.slot === a.slot);
    if (!e) continue;
    const k = soul(e), n = Math.min(k.t - sum(Object.values(k.a)), k.t - 1);
    if (n <= 0) continue;
    move(e, -n); move(a, n); x.hp([e], n);
  }
};
// 저격표식: 적의 아이템 없는 유닛 1·아이템 장착 유닛 1을 스퀘어맨으로 교체(원래 카드는 아군 핸드에 NCS소울로).
// 그 뒤 아군 핸드/필드의 '스퀘어' 유닛에게 패황의발호와 AP+2(그 턴) — 교체 대상이 없어도 발동(사용자 확정)
M.M03158 = { skills: { 패황의발호: { on_attack: x => {
  const n = pawangName(x); if (!(x.ap >= 1) || !n) return;
  x.equip(x.self, x.idOf(n, 'I'));
} } }, activated: x => {
  const sq = c => cname(x, c).includes('스퀘어');
  if (!units(x.me).some(u => uname(x, u).includes('스퀘어')) && !hu(x, x.me).some(sq)) return;
  const id = find(x, '스퀘어맨');
  for (const u of [x.B.find(u => !u.item), x.B.find(u => u.item)]) {
    if (!u || !id || !x.handEmpty(x.me)) continue;
    const old = u.card, it = u.item;
    x.morphTo(u, id);
    const k = old.costOv || cd(x, old).cost || { a: {}, t: cd(x, old).lv || 0 };
    const up = x.handUp(old), h = { ...old, k: x.S.uid++, made: true, costOv: { a: {}, t: k.t } }; x.setHandUp(h, up); x.addHand(x.me, h); x.carryTo(u, h); x.ungear(h, 'keep'); if (it) for (const [s, d] of Object.entries(x.gearStats(it.id))) if (d) h.hm = [...(h.hm || []), { s, d }];   // 유소울만 NCS로, 유지비는 그대로(원작)
  }
  const L = x.A.filter(u => uname(x, u).includes('스퀘어'));
  const gift = { name: '패황의발호', from: 'M03158', turn: true };
  for (const u of L) u.xsk = [...(u.xsk || []).filter(s => s.name !== gift.name), { ...gift }];
  x.add(L, { ap: 2 });
  for (const c of hu(x, x.me).filter(sq)) c.turnGift = { turn: x.S.turn, ap: 2, skill: { ...gift } };
} };

export default M;
