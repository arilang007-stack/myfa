import { permanentHandSoulChange } from './hand.js';
// 12-24 유닛 글 대조에서 찾은 섀도우 수정(버튼이 없거나, 비용·내용이 빠진 것). 다른 파일을 import하지 않음(도우미 x만 사용)
const P = {};
const reg = (ids, o) => { for (const n of ids.split(' ')) P['U' + n] = { ...(P['U' + n] || {}), ...o }; };
const sh = (n, kind, b, o, inc = null) => ({ n, kind, c: { b, o }, inc, once: false, nr: false, rows: [] });

// 봉인해제 ○○○: 사용할 때마다 AP/HP+2 (같은 글: 유아테브나 07983)
reg('07984', { ab: { sh: [sh('봉인해제', '펌핑', 0, 3)] }, shadow: [x => x.add([x.self], { ap: 2, hp: 2 })] });
// 섀도우쉬프트 ●●: 유지비 1 영구 제거, 하나 남을 때까지
const cutUpkeep = x => { const u = x.self; if (Math.max(0, (x.card(u.card).up || 0) + (u.upd || 0) - (u.handUp || 0)) <= 1) return false; u.upd = (u.upd || 0) - 1; };
reg('08055 08056 08057 08058', { ab: { sh: [sh('', '쉬프트', 2, 0)] }, shadow: [cutUpkeep] });
// 섀도우쉬프트 ○○: 핸드 유닛 1의 종족·소속으로 영구 변경 후 공체 +1 (같은 글: 08340)
const kinUp = x => { const h = x.me.hand.find(h => h && x.card(h).t === 'U'); if (!h) return false; const d = x.card(h); x.self.raceOv = h.raceOv || d.race; x.self.affOv = h.affOv ?? d.aff; x.addT([x.self], { ap: 1, hp: 1 }, 'permanent'); };
reg('08339', { statuses: { 코인지원: { on: x => x.coinTurn([x.self], o => (!o || (o.op !== '+' && o.op !== '-') ? undefined : { ...o, n: Math.max(0, Math.min(5, o.n + (o.op === '+' ? 1 : -1))) })) } }, ab: { sh: [sh('', '쉬프트', 0, 2)] }, shadow: [kinUp] });
// 섀도우드래곤: '기본코스트 1의 AP증가형 섀도우펌핑' (같은 글: 목격자 05035)
reg('05012', { ab: { sh: [sh('', '펌핑', 0, 1)] }, shadow: [x => x.add([x.self], { ap: 1 })] });
// 섀도우오라(1속성소울): 금욕 1턴 (같은 글: 08359~)
reg('08352 08353 08354 08355 08356 08357 08358', { ab: { sh: [sh('금욕', '오라', 1, 0)] }, shadow: [x => x.status([x.self], '금욕', 1)] });
// 여왕엘류이드 섀도우오라(환상) ●+++
const mirage = x => {
  const id = 'U05934', H = x.me.hand, i = H.findIndex(h => h && h.id !== id); if (i < 0) return false;
  x.setHand(x.me, i, { id, k: x.S.uid++, made: true });
  const t = x.B.find(u => !(u.st || []).some(s => s.name === '중급망각')); if (t) x.status([t], '중급망각', 3);
};
const inc = { b: 3, o: 0 };
reg('07281', { ab: { sh: [sh('변화', '오라', 1, 0, inc), sh('환상', '오라', 1, 0, inc)] } });
reg('08174', { ab: { sh: [sh('불안정한힘', '오라', 2, 0, { b: 2, o: 0 }), sh('환상', '오라', 1, 0, inc)] } });
// 트레져헌팅 섀도우: 글에 비용이 없는 샌디로키아는 같은 능력의 다른 카드(○○)를 따름(추정)
reg('07325', { ab: { sh: [sh('트레져헌팅', '오라', 0, 2)] }, shadow: [x => x.status([x.self], '트레져헌팅', 2)] });
// 섀도우오라(전의상실): ▲ 기호가 있는 적 1의 ▲만. 이미 없앤 유닛은 건너뜀
const demoralize = x => { const u = x.B.find(u => ['ap', 'dp', 'hp'].some(k => x.symOf(u, k) === '▲')); if (!u) return false; x.symOp([u], 'remove_symbol', 'symbol=▲', 'permanent'); };
reg('08230 08231 08232 08233 08234 08235 08236', { shadow: [demoralize] });
// 샤일루어비스 섀도우오라(그림자부활): 4턴, 바로 발동하지 않음
reg('07279', { shadow: [x => { const u = x.A.find(u => u !== x.self && !x.has(u, '부활의그림자')); if (!u) return false; u.st = u.st || []; if (u.st.length >= 3) u.st.shift(); u.st.push({ name: '부활의그림자', left: 4, src: 'U07279', eid: null, n: 0, total: 4 }); }] });
// 감마 섀도우오라(증거수집): 적 맨 뒤 유닛이 아이템이 없으면 증거자료 장착
const EVID = 'T_EVIDENCE';
reg('07582', { shadow: [x => {
  const u = x.B.at(-1); if (!u || u.item) return false;
  x.S.cards[EVID] = x.S.cards[EVID] || { t: 'I', n: '증거자료', at: '없음', race: '없음', aff: '없음', lv: 1, cost: { a: {}, t: 1 }, eq: ['만능'], st: '0 / 0 / 0' };
  x.S.effects[EVID] = x.S.effects[EVID] || []; x.equip(u, EVID);
}] });
// 전쟁의여신 섀도우오라 2종
reg('07336', { shadow: [
  x => {
    const u = x.self; if (!u.item) return false; x.breakItem(u);
    u.mods = u.mods.filter(m => ['aura', 'syn', 'st'].includes(m.src) || !['ap', 'hp'].includes(m.s)); u.dmg = 0; u.apDmg = 0;
    if (x.up(u) > 0) { u.upd = (u.upd || 0) - 1; u.upNcs = true; }
    x.add([u], { ap: 2, hp: 2 });
  },
  x => { for (const h of x.me.hand) if (h && 'UI'.includes(x.card(h).t)) permanentHandSoulChange(h,x.card(h)); },
] });

// ===== 상태 효과가 빠져 있던 카드(같은 상태의 다른 카드는 되고 있었음) =====
// 레벨링: 끝자리 = 레벨. 1·2·3·0은 글, 4~9는 사용자 추정(죽음의기사 04586과 같은 표)
const LV = [[2, 2, 2], [-1, -1, -1], [-1, 0, -1], [-1, 0, 0], [0, 0, 0], [0, 0, 1], [0, 1, 1], [1, 1, 1], [1, 1, 2], [1, 2, 2]];
reg('04587 04588 04589 04590 04591 04592', { on_soul_cost: x => { const d = (x.S.turn + 1) % 10, [ap, dp, hp] = LV[d]; x.self.lv = d || 10; x.add([x.self], { ap, dp, hp }); } });
// 상승: 남은 턴 5 = AP ★, 4 = DP ★, 3 = HP 기호 삭제, 2 = AP ▲, 1 = DP ▲ (6 이상·0은 없음)
const RISE = { 5: 'ap_symbol=★', 4: 'dp_symbol=★', 3: 'hp_symbol=', 2: 'ap_symbol=▲', 1: 'dp_symbol=▲' };
reg('04470 04471 04472 04473 04474 04475 04476', { states: { 상승: { start: x => { const s = RISE[x.state.left]; if (x.state.left === 3) x.symOp([x.self], 'remove_symbol', 'symbol=▼,★,▲;filter=HP', 'n_turns:1'); else if (s) x.symbol([x.self], s); } } } });
// 쉐이프쉬프팅: 적 필드 유닛이 더 많으면 변경 유닛, 아니면 기본 유닛
const shift = (base, name) => x => {
  if (x.stName !== '쉐이프쉬프팅') return false; if (x.S.summoning === x.self) return;   // 소환한 순간에는 바뀌지 않음(원작)
  const u = x.self, want = x.B.length > x.A.length ? x.idOf(name, 'U') : base;
  if (!want || u.card.id === want) return;
  x.morphTo(u, want);
  const n = x.me.field[u.slot];
  if (n && n !== u && n.kind === 'U') { x.status([n], '쉐이프쉬프팅', Infinity); }
};
for (const [id, name] of [['U04180', '라오스크'], ['U04184', '실버드래곤'], ['U04186', '골드드래곤']]) P[id] = { on_status_start: shift(id, name) };
// 히어로 · 중급히어로
const heroBonus = n => { if (n < 1) return [0, 0, 0]; if (n <= 5) return [1, 0, 0]; if (n <= 10) return [0, 0, 1]; if (n <= 15) return [1, 0, 1]; const v = [1, 1, 1]; for (let k = 17; k <= Math.min(30, n); k++) v[(k - 17) % 3] += 1; return v; };
const heroSt = x => {
  if (!['히어로', '중급히어로'].includes(x.stName)) return false;
  const u = x.self, at = u.atOv || x.d(u).at, prod = L => (L.prodOv || x.S.cards[L.id].prod)?.a || {};
  if (x.pureSoul(at)) { const [ap, dp, hp] = heroBonus(x.me.back.reduce((s, L) => s + (prod(L)[at] || 0), 0)); x.add([u], { ap, dp, hp }); }
  if (x.stName !== '중급히어로') return;
  const n = x.me.back.filter(L => { const e = Object.entries(prod(L)).filter(([, v]) => v > 0); return e.length > 0 && e.every(([k]) => k === at); }).length;
  const coin = n >= 10 ? { ap: 2, dp: 2, hp: 2 } : n >= 8 ? { ap: 2, hp: 2 } : n >= 6 ? { ap: 1, dp: 1, hp: 1 } : n >= 1 ? { ap: 1, hp: 1 } : {};
  for (const [k, d] of Object.entries(coin)) u.mods.push({ s: 'coin_' + k, d, until: 'turn', src: 'st' });
  if (n >= 10) u.mods.push({ s: 'rate', d: 0.05, until: 'turn', src: 'st' });
};
reg('05036 05136 05380 05391 03734 03737', { on_status_start: heroSt });

// 브레스(고르툴 04879과 같은 글)
const breath = x => { if (!x.has(x.self, '브레스') || !x.me.hand[0] || !(x.self.kills > 0)) return; x.self.kills--; const id = x.idOf('드래곤브레스', 'M'); x.setHand(x.me, 0, x.cardAt(id, x.S.cards[id].lv, true)); };
reg('04880 04881', { on_soul_cost: breath });
// 스콜라: 킬수 1 줄이고 핸드 빈칸에 매지컬스태프(무소울, 중급생명회복 3턴). 소환 뒤 소울이 금속소울로 돌아오는 것은 무소울 그대로 둠
reg('04882 04885', { on_soul_cost: x => {
  if (!x.has(x.self, '스콜라') || !(x.self.kills > 0) || !x.handEmpty(x.me)) return;
  x.self.kills--; const c = x.cardAt('U00895', 1, true); c.st = [{ name: '중급생명회복', left: 3, src: x.self.card.id, eid: null, n: 0, total: 3 }]; x.addHand(x.me, c);
} });
reg('01531 01533 01674', { skipRow: r => r[0] === 'passive' && /포비든파워|생성 유소울/.test(r[1]) });
// 눈높이교육: 걸 때 바로 한 번, 그 뒤 매 소울코스트
reg('06522', { passive: undefined, on_status_start: x => {
  if (x.stName !== '눈높이교육') return false;
  const u = x.self, k = u.soulOv || x.d(u).cost || { a: {}, t: 0 }, n = Math.max(0, k.t + (u.neutralAdd || 0) - Object.values(k.a || {}).reduce((p, q) => p + q, 0));
  x.add(x.B.filter(o => o.lv <= n), { ap: -3, dp: -3 });
} });
reg('05702', { skipRow: r => r[0] === 'passive', skipSyn: r => r[0] === 'passive' });   // 기본 카드에는 4차 강화 오오라가 없음. 4마리 이상 합체(T_XG4)만 가짐(원작)
reg('08505', { skipRow: r => r[0] === 'on_soul_cost' });
// 열매맺기(엔트): 킬 0 체력의사과, 1~2 홍과, 3 이상 황금사과. 있으면 교체
reg('04358', { on_status_start: x => { if (x.stName !== '열매맺기') return false; const k = x.self.kills || 0; x.equip(x.self, x.idOf(k >= 3 ? '황금사과' : k ? '홍과' : '체력의사과', 'I')); } });
// 유대: 상태를 걸 때 바로 한 번, 그 뒤 매 소울코스트(형제 카드 08244~08250과 같게)
const bond = (ap, hp, both) => ({ passive: undefined, on_status_start: x => {
  if (!x.stName.endsWith('유대')) return false;
  const L = [...x.me.hand.filter(Boolean).map(c => x.card(c)), ...x.A.filter(u => u !== x.self).map(u => x.d(u))].filter(d => d.t === 'U');
  const n = v => L.filter(d => d.n === v).length, a = n(ap) + n(both), h = n(hp) + n(both); if (a || h) x.add([x.self], { ap: a, hp: h });
} });
reg('08252', bond('팔리시', '베니아', '디컨')); reg('08237', bond('스니치', '터스트', '게프')); reg('08239', bond('트윈폴', '폴락', '폴칸')); reg('08241', bond('엉클빅', '레이어', '퍼렌')); reg('08243', bond('버마', '네퍼', '티아'));

// 같은 글인데 한쪽만 구현된 것: [받는 카드들, 주는 카드, 항목들]
export const SAME = [
  ['U07012 U07014 U07016', 'U07011', ['on_summon', 'turn_start']],   // 5차 강화(적 1~4차 강화 능력 제거)
  ['U01529 U01531 U01533 U01674', 'U01530', ['on_status_start', 'passive']],   // 포비든파워: 걸 때 바로 한 번
  ['U08397 U08399 U08401', 'U08396', ['on_summon', 'on_destroy', 'statuses']],   // 운명의퍼즐 · 후폭풍
  ['U06297 U06299 U06301 U06303', 'U06296', ['on_summon']],   // 드로우카드
  ['U08505', 'U08506', ['on_summon', 'statuses', 'on_soul_cost']],   // 탐식의시간(다음 턴부터 3턴, 그 턴만 증가)
];
// 포비든소울(다른 상태는 원래 처리로). 글이 두 가지: '능력을 제거' / '일반공격을 부여하고, 강화능력을 제거'
const pureOf = x => x.pureSoul(x.self.atOv || x.d(x.self).at);
export const FORBID_ALL = 'U04333 U04334';
export const FORBID_ENH = 'U06708 U06709 U06710 U06711 U06712 U06713 U06714 U06722 U06723 U06724 U06725 U06726 U06727 U06728 U06876 U06877 U06878 U06879 U06880 U06881 U06882 U07025 U07231 U07232 U07233 U07234 U07235 U07236 U07237';
export const forbidAll = x => { if (pureOf(x) || x.self.noAbility) return; x.self.noAbility = true; x.S.log.push({ e: 'abilityGone', p: x.self.owner, slot: x.self.slot }); };
export const forbidEnh = x => { const u = x.self; if (pureOf(x)) { if (u.gsk?.forbid) u.gsk = null; return; } u.card.noEnh = true; x.grant([u], '일반공격', 'permanent'); if (u.gsk) u.gsk.forbid = true; };
export const SHADOW_ADD = { U07281: [1, mirage], U08174: [1, mirage] };
export default P;
