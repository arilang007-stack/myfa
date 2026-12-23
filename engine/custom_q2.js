import RELEASE from './data/release.js';
import { gradeOf } from './custom_gr2.js';
import S2 from './custom_s2.js';
// 질문 답(12-23)으로 풀린 카드. x = effects.js customApi 도우미

const M = {};
export default M;
const slotCard = x => x.side.field[x.slot];
const slotMagic = x => { const m = slotCard(x); return m?.kind === 'M' ? m : null; };
const byName = (x, n, t) => x.idOf(n, t);

// 미스틱컴파스: 슬롯 마법 파괴, 파괴한 마법 레벨 절반(올림) 장수의 마법봉인
M.E00054 = { on: x => { const m = slotMagic(x); if (!m) return; const n = Math.ceil((m.lv || 0) / 2); x.kill([m]); if (n) x.make('마법봉인', 'next', n, false, x.side.i); } };
// 인퍼노게이트: 슬롯 마법 → 파이어볼, 크랙드데몬 소환
M.E00094 = { on: x => { const m = slotMagic(x); if (!m) return; const id = byName(x, '파이어볼', 'M'); m.card = { id, k: x.S.uid++, made: true }; m.lv = x.S.cards[id].lv; x.make('크랙드데몬', 'next', 1); } };
// 불정령계: 불속성 엘레멘탈 → 무소울 전부 불유소울, 무소울이 없으면 정령의서클릿
M.E00188 = { on: x => {
  const u = x.su; if (!u || x.d(u).at !== '불' || x.d(u).race !== '엘레멘탈') return;
  const k = u.soulOv || u.card.costOv || x.d(u).cost || { a: {}, t: 0 }, neutral = k.t - Object.values(k.a).reduce((a, b) => a + b, 0);
  if (neutral > 0) { for (let i = 0; i < neutral; i++) x.toColor(u); }
  else x.equip(u, byName(x, '정령의서클릿', 'I'));
} };
// 크리스탈타워: 적 1번 슬롯 맨 위가 발록의성이면, 유지턴 수만큼의 아군 유닛이 아군 유닛 수만큼 AP/DP 감소
M.E00238 = { on: x => {
  const top = x.foe.ench?.[0]?.at(-1); if (!top || x.S.cards[top.card.id].n !== '발록의성') return;
  const n = x.A.length; x.add(x.A.slice(0, x.entry()?.keep || 0), { ap: -n, dp: -n });
} };
// 매립장소: 스피릿을 파괴하고 '스피릿' 최대 2장 (AP=HP=핸드 수, 레벨=파괴 레벨 절반 올림, 코인은 스피릿 그대로)
M.E00430 = { on: x => {
  const u = x.su; if (!u || x.d(u).race !== '스피릿') return;
  const lv = Math.ceil(u.lv / 2), n = x.hand(x.me).length, id = byName(x, '스피릿', 'U');
  x.kill([u]); if (x.live(u)) return;
  for (let i = 0; i < 2; i++) { const c = x.cardAt(id, lv), s = x.summonAt(c.id, 'next', { card: c }); if (!s) break; s.base.ap = n; s.base.hp = n; }
} };
// 독안개: 적 필드에 산성구름(슬롯 마법의 유소울 수), 마법 레벨 수만큼 아군에 더블디펜스
M.E00449 = { skills: { 더블디펜스: { on_damaged: x => S2.U02951.on_damaged(x) } }, on: x => {
  const m = slotMagic(x); if (!m) return;
  const d = x.S.cards[m.card.id], n = Object.values((m.card.costOv || d.cost)?.a || {}).reduce((a, b) => a + b, 0), lv = m.lv || 0;
  if (n) x.make('산성구름', 'empty', n, false, x.foe.i);
  x.grantOwn(x.A.slice(0, lv), '더블디펜스', false);
} };
// 다크포탈: 소각장 수 차이로 망각의숲 생성 또는 적 감소 + 아군 소각장 절반(올림)
M.E00457 = { on: x => {
  if (!x.su) return; const a = x.me.grave.length, b = x.foe.grave.length;
  if (a <= b) { const id = byName(x, '망각의숲', 'L'); for (let i = 0; i < b - a; i++) x.me.grave.push({ id, k: x.S.uid++, made: true }); return; }
  const d = a - b, [e1, e2] = x.B;
  if (e1) x.add([e1], { ap: -d, hp: -d });
  if (e2) x.add([e2], { ap: -d });
  x.me.grave.splice(0, x.me.grave.length - Math.ceil(x.me.grave.length / 2));
} };
// 나무에피는꽃: 유지턴 수만큼 아군 AP+2·환상봉인, 같은 수의 AP 기호 없는 적에게 ▼·공체력화
M.E00477 = { on: x => {
  if (!x.su) return; const n = x.entry()?.keep || 0, mine = x.A.slice(0, n), foes = x.B.filter(v => !x.symOf(v, 'ap')).slice(0, n);
  x.add(mine, { ap: 2 }); x.grant(mine, '환상봉인');
  x.symbol(foes, 'ap_symbol=▼'); x.grant(foes, '공체력화');
} };
// 그리핀조련소: 슬롯 야수에게 적 필드 유닛 1의 공격·방어기술을 영구히
M.E00680 = { on: x => {
  const u = x.su, t = x.B[0]; if (!u || !t || !(x.eq(u, '야수') || x.d(u).race === '야수')) return;
  u.gsk = t.gsk ? { ...t.gsk, left: Infinity } : null; u.skillCard = t.skillCard || t.card.id; delete u.sealed;
} };

// ---------- 마법 ----------
const token = (x, id, def) => { x.S.cards[id] = x.S.cards[id] || { race: '없음', aff: '없음', dp: null, sk: '일반공격', up: 0, ...def }; return id; };
const units = (x, P) => P.hand.filter(c => c && x.card(c).t === 'U');
const nameOfU = (x, u) => u.nameOv || x.d(u).n;

// 광분의의식: 적 킬수 있는 유닛 1의 킬수 2당 버서커, 적 맨 뒤 파이어월
M.M00867 = x => { const e = x.B.find(u => u.kills > 0), n = Math.floor((e?.kills || 0) / 2); if (n) x.make('버서커', 'next', n); x.make('파이어월', 'last', 1, false, x.foe.i); };
// 제물의식: 핸드 1 파괴, (턴+레벨)≥12면 6레벨 언커먼 아니면 1레벨 커먼 (같은 속성, 최근 10장 중 무작위)
M.M01027 = x => {
  const c = x.me.hand.find(Boolean); if (!c) return;
  const d = x.card(c), big = x.turn + (c.lvOv ?? d.lv ?? 0) >= 12;
  x.me.hand[x.me.hand.indexOf(c)] = null; x.me.grave.push(c);
  const COL = ['불', '물', '숲', '금속', '대지', '빛', '암흑'], at = COL.includes(d.at) ? d.at : COL[Math.floor(x.S.rng.next() * COL.length)];
  const pool = Object.keys(RELEASE).filter(id => { const u = x.S.cards[id]; return u && u.lv === (big ? 6 : 1) && u.at === at && gradeOf(id) === (big ? 'uncommon' : 'common'); })
    .sort((a, b) => RELEASE[b].localeCompare(RELEASE[a]) || b.localeCompare(a)).slice(0, 10);
  if (pool.length) { const id = pool[Math.floor(x.S.rng.next() * pool.length)]; x.summonAt(id, 'next'); }
};
// 스컬윙어설트: 암흑지형 4장당 스켈릭웜(+스컬윙어설트 수+1), 스컬아머킹이 있으면 소환수×2 강화·유지비 감소
M.M02468 = x => {
  const n = [...x.me.hand, ...x.me.grave].filter(c => c && x.card(c).n === '스컬윙어설트').length + 1;
  const want = Math.floor(x.me.back.filter(L => x.card(L).at === '암흑').length / 4), king = x.A.find(u => x.d(u).n === '스컬아머킹');
  let made = 0;
  for (let i = 0; i < want; i++) { const u = x.summonAt(x.idOf('스켈릭웜', 'U'), 'next'); if (!u) break; u.base.ap += n; u.base.hp += n; made++; }
  if (king && made) { x.addT([king], { ap: made * 2, hp: made * 2 }, 'permanent'); king.upd = (king.upd || 0) - made; }
};
// 리콜크래쉬: 핸드 타운포탈/리콜 → 표류, 없으면 소각장 2장 제거 후 적 1·2를 무소울 -1해 덱으로
M.M03334 = x => {
  const hit = d => d.n === '타운포탈' || d.n === '리콜', h = x.me.hand.find(c => c && hit(x.card(c)));
  if (h) { x.setHand(x.me, x.me.hand.indexOf(h), { id: x.idOf('표류', 'M'), k: h.k, made: true }); return; }
  if (x.graveN(x.me, hit) < 2) return;
  x.burn(x.me, hit, 2);
  const L = x.B.slice(0, 2);
  for (const u of L) { const c = u.card.costOv || x.card(u.card).cost || { a: {}, t: 0 }, col = Object.values(c.a).reduce((a, b) => a + b, 0); if (c.t > col) u.card.costOv = { a: { ...c.a }, t: c.t - 1 }; }
  x.toDeck(L);
};
// 짓궂은운명: 3레벨 이하 금속 유닛 핸드·필드 1장씩 메탈프릭S(이미 메탈프릭S면 무도회가면), 핸드 수가 같으면 공격 시점으로 덱 맨 위에 재생성
M.M03336 = x => {
  const same = x.me.hand.filter(Boolean).length === x.foe.hand.filter(Boolean).length;
  const id = token(x, 'T_METALFREAK', { t: 'U', n: '메탈프릭S', at: '금속', lv: 3, cost: { a: { 금속: 1 }, t: 3 }, st: '▲1 / 1 / 6', coin: 'xC3 / 0 / +C2', sk: '치명공격', eq: ['장비'] });
  const fit = (d, lv) => d.at === '금속' && lv <= 3;
  const h = x.me.hand.find(c => c && x.card(c).t === 'U' && fit(x.card(c), c.lvOv ?? x.card(c).lv));
  const f = x.A.find(u => fit(x.d(u), u.lv));
  if (f) { if (nameOfU(x, f) === '메탈프릭S') x.equip(f, x.idOf('무도회가면', 'I')); else x.morphTo(f, id); }
  if (h && x.card(h).n !== '메탈프릭S') x.setHand(x.me, x.me.hand.indexOf(h), { id, k: x.S.uid++, made: true });
  if (same) x.me.deck.unshift({ id: 'M03336', k: x.S.uid++, made: true, tmOv: '공격' });
};
// 에인션트스컬: 스컬컨버지(자)가 핸드/소각장에 있으면 덱포 50 미만 스켈톤 +1/+1, 최저레벨 스켈톤 1을 강화된 "스켈톤"으로
M.M03521 = x => {
  if (![...x.me.hand, ...x.me.grave].some(c => c && x.card(c).n.startsWith('스컬컨버'))) return;
  const sk = x.A.filter(u => x.d(u).race === '스켈톤'); if (!sk.length) return;
  x.addT(sk.filter(u => x.d(u).dp != null && x.d(u).dp < 50), { ap: 1, hp: 1 }, 'permanent');
  const n = sk.length + units(x, x.me).filter(c => x.card(c).race === '스켈톤').length, low = sk.reduce((m, u) => u.lv < m.lv ? u : m), slot = low.slot;
  x.morphTo(low, token(x, 'T_SKELETON', { t: 'U', n: '스켈톤', race: '스켈톤', at: '암흑', lv: 3, cost: { a: { 암흑: 2 }, t: 3 }, st: '3 / 1 / 3', coin: '+C4 / 0 / 0', eq: ['장비'] }));
  const u = x.me.field[slot]; if (u) x.addT([u], { ap: n, hp: n }, 'permanent');
};
// 운명의숙적: 미어캣·헬시리온의 ★▼ 제거 후 유사 3턴, 전원 미어캣이고 무소울이 남으면 미어캣유술가
const kin = (x, u) => x.d(u).race === '미어캣' || x.d(u).aff === '헬시리온';
M.M03526 = {
  statuses: { 유사: { on: x => { const n = Math.min(4, [x.me, x.foe].reduce((a, P) => a + x.back(P, '모래언덕'), 0)) * (kin(x, x.self) ? 1 : -1); if (n) x.add([x.self], { ap: n, hp: n }); } } },
  activated: x => {
    const L = x.A.filter(u => kin(x, u));
    const bad = v => v === '★' || v === '▼';
    for (const u of L) { for (const k of ['ap', 'dp', 'hp']) if (bad(u.sym[k])) u.sym[k] = ''; u.mods = u.mods.filter(m => !bad(m.sym)); }
    x.bestow(L, '유사', 3, 'M03526');
    if (x.A.length && x.A.every(u => x.d(u).race === '미어캣') && x.mu(x.me) >= 1) x.summonAt('U06406', 'last');
  },
};
// 홀리스위프: 핸드·필드 라의복수자 수만큼 적 유닛을 순수한영혼으로
M.M03644 = x => {
  const n = units(x, x.me).filter(c => x.card(c).n === '라의복수자').length + x.A.filter(u => x.d(u).n === '라의복수자').length; if (!n) return;
  const id = 'U00548';   // 순수한영혼
  for (const u of x.B.slice(0, n)) x.morphTo(u, id);
};
// 진화의결과: 아너버클러(+금속 유닛 유소울 합 절반) 장착, 핸드 유닛 1에 리크리에이트 영구 부여, 메탈켄드풀 히어로 +1
M.M03768 = x => {
  const n = Math.ceil(x.A.filter(u => x.d(u).at === '금속').reduce((a, u) => a + x.colored(u), 0) / 2);
  if (x.A.length) {
    const u = x.A.reduce((m, v) => v.lv < m.lv ? v : m), id = x.idOf('아너버클러', 'I');
    x.equip(u, id); if (u.item?.id === id && n) u.mods.push({ s: 'ap', d: n, until: 'equip', src: id }, { s: 'hp', d: n, until: 'equip', src: id });
  }
  const c = units(x, x.me)[0], e = x.skillEntry('리크리에이트'); if (c && e) c.gsk = e;
  x.hero('메탈켄드풀');
};
