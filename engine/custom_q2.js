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
