// T조 점검 수정분. custom.js 맨 뒤에 덮어씀(카드별 { ...기존, ...수정 } 병합). import 없음
const F = {};
const put = (list, def) => { for (const id of list) F[id] = { ...(F[id] || {}), ...def }; };
const range = (p, a, b) => Array.from({ length: b - a + 1 }, (_, i) => p + String(a + i).padStart(5, '0'));
const handUnit = x => x.me.hand.find(h => h && x.card(h).t === 'U');

// 리제너레이션(풀제네레이트): '추가부여'인데 원래 공격기술을 덮어썼고, 행 실행은 HP 증가가 빠졌음 → 추가 기술로 직접 구현
// (증가수치만큼의 추가데미지는 questions.md)
const regenSkill = { 리제너레이션: { on_attack: x => {
  const u = x.self; if (x.ap < 1 || x.raw(u, 'ap') >= u.lv) return;
  const up = x.up(u); x.add([u], { ap: u.lv, hp: up });
} } };
const regenSummon = x => {
  if (!x.fromHand || !x.A.length) return;
  const L = [...x.A].sort((a, b) => a.lv - b.lv);
  for (const u of new Set([L[0], L.find(u => u.lv === L.at(-1).lv)])) x.addOwn([u], '리제너레이션');
};
put(range('U', 8410, 8415), { on_summon: regenSummon, skills: regenSkill });

// 탈피공격(U08413): DP=0을 먼저 적용한 뒤 조건(DP≠0)이 다시 검사돼 HP 증가가 빠졌음
put(['U08413'], { on_attack: x => {
  const u = x.self, dp = x.st(u, 'dp'); if (x.ap < 1 || dp < 1) return;
  x.add([u], { hp: dp + 1 }); x.set([u], { dp: 0 });
} });

// 괴팍한탐정: 핸드 유닛의 방어력 변경이 영구(hset)였음 → 필드에 올린 그 턴까지(hm)
put(['U08343'], { on_attack: x => {
  if (x.ap < 1) return; const n = x.A.length;
  x.set([x.self], { dp: n });
  const h = handUnit(x); if (h) h.hm = [...(h.hm || []).filter(m => !(m.s === 'dp' && m.set != null)), { s: 'dp', set: n }];
} });

// 매혹능력: '소울 제외' — 핸드 유닛의 소환 소울·레벨은 그대로(형제 U06303과 같게)
const charm = x => {
  const k = x.killer; if (!k) return; const h = handUnit(x); if (!h) return; const d = x.card(h);
  h.costOv = h.costOv || d.cost; h.lvOv = h.lvOv ?? d.lv; h.lvPerm = true; h.id = k.card.id; h.made = true;
  for (const key of ['hm', 'gsk', 'gear', 'hst', 'hadd', 'hset', 'hsym', 'hcoin']) delete h[key];
  x.carryTo(k, h); x.ungear(h, 'keep');   // 파괴시킨 유닛의 지금 능력치 그대로, 아이템은 빠짐(원작)
};
put(range('U', 8260, 8266), { skills: { 매혹능력: { on_destroy: charm } } });

// 이모탈리티: x.st가 0에서 잘려 '0 + 받은 피해'가 현재 HP가 됐음(큰 피해일수록 HP 폭증) → 피해 전 HP
const immortal = x => {
  const u = x.self, at = x.d(u).at, dmg = u.dmg || 0;
  u.dmg = 0; const ap = x.st(u, 'ap'), dp = x.st(u, 'dp'), hp = x.st(u, 'hp'); u.dmg = dmg;
  if (x.me.back.length < 6 || ap + dp + hp < 10 || !x.me.back.some(L => x.card(L).at === at)) return;
  x.dropLands(x.me, L => x.card(L).at === at, 1);
  const old = new Set(x.me.field); x.make(x.d(u).n, 'last', 1, false);
  const n = x.me.field.find(v => v && !old.has(v)); if (!n) return;
  n.base.hp = Math.max(1, hp + 2);
  x.grantOwn([n], '이모탈리티', false, Infinity);
};
put(range('U', 6958, 6964), { skills: { 이모탈리티: { on_destroy: immortal } } });

// 카르마 아이템 + 상성 유닛: 아이템 기술이 유닛의 처치 기술을 대신해 '강한키스멧(3턴)'이 전혀 안 나왔음
const PARTNER = { I01465: 'U06958', I01466: 'U06959', I01467: 'U06960', I01468: 'U06961', I01469: 'U06962', I01470: 'U06963', I01471: 'U06964' };
const bump = (x, name, n) => { const u = x.self, s = u.st?.find(v => v.name === name); if (s) { s.left += n; s.total += n; } else silent(x, u, name, n, u.card.id); };
const silent = (x, u, name, turns, src) => { if (!x.live(u)) return; u.st = u.st || []; if (u.st.length >= 3) u.st.shift(); u.st.push({ name, left: turns, src, eid: null, n: 0, total: turns }); };   // 전투 중에 걸리면 다음 소울코스트부터 발동(원작)
for (const [item, unit] of Object.entries(PARTNER)) put([item], { on_kill: x => {
  bump(x, '카르마', 1);
  if (x.self.card.id === unit) bump(x, '키스멧', 3);
} });

// 고스트엠블럼: 일반공격 변경만 되고 상대 AP/DP=0이 빠졌음. 방어기술보다 먼저 봉쇄해야 해서 추가 기술(seal 단계)로
const UP3 = new Set('01667 01668 01669 01670 01671 01672 01673 01860 01861 01862 01863 01864 01865 01866 02064 02065 02066 02067 02068 02069 02070 02894 02895 02896 02897 02898 02899 02900 03696 03697 03698 03699 03700 03701 03702 04408 04409 04410 04411 04412 04413 04414 04705 05229 05230 05231 05232 05233 05234 05235 05982 05983 05984 05985 05986 05987 05988 05989 05990 05991 05992 05993 05994 05995 06572 06573 06574 06575 06576 06577 06578 06708 06709 06710 06711 06712 06713 06714 07042 07043 07044 07047 07783 07784 07785 07786 07787 07788 07789 07892 07893 07894 07895 07896 07897 07898'.split(' ').map(v => 'U' + v));
put(['I01491'], {
  on_equip: x => {   // custom_t의 페널티(열사·데스)를 그대로 두고 기술 부여를 더함
    if (UP3.has(x.self.card.id)) { x.status([x.self], '열사', 3); x.toNeutral(x.self); x.status([x.self], '데스', 3); }
    x.addOwn([x.self], '기술무력화');
  },
  skills: { 기술무력화: { on_attack_seal: x => {
    const o = x.other;
    if (x.self.item?.id !== 'I01491' || x.ap < 1 || !o || o.sealed || x.skill(o) === '일반공격') return;
    o.sealed = 'turn'; x.set([o], { ap: 0, dp: 0 });
  } } },
});

// 침식: 핸드로 옮기면 '영구' 종족 변경·AP/HP+1이 사라졌음 → 카드에 남김
const erosion = { end: x => {
  const u = x.self, card = u.card;
  u.raceOv = '에카마엘'; x.addT([u], { ap: 1, hp: 1 }, 'permanent'); x.toHand([u]);
  if (x.live(u)) return;
  card.raceOv = '에카마엘';
  card.hadd = { ...card.hadd };
  for (const k of ['ap', 'hp']) if (!['★', '▼'].includes(u.sym?.[k])) card.hadd[k] = (card.hadd[k] || 0) + 1;
} };
put(range('U', 7725, 7731), { statuses: { 침식: erosion } });

// 혼의정수: 소울코스트의 무소울 1이 nextSoul에 들어가 한 턴 늦게 생겼음(이때는 이미 소울이 채워진 뒤) → 바로 더함
put(['U07081', 'U07083', 'U07085', 'U07087'], { on_soul_cost: x => {
  if (x.self.st?.find(s => s.name === '혼의정수')?.left > 0) x.me.soul.t += 1;
} });

// 키스멧어택·카르마어택·미래예측 "N턴 추가 부여": 남은 턴에 더함(교체가 아님). 데이터 행(turns=+N)은 같은 상태를 새 턴 수로 덮어써서 직접 코드로
const extra = (ids, name, n) => put(ids, { skipRow: r => r[0] === 'on_kill' && r[4].startsWith(`status=${name};turns=+`), on_kill: x => bump(x, name, n) });
extra(['U03590', 'U03591', 'U03593', 'U03595'], '키스멧', 2);
extra(['U03589', 'U03592', 'U03594'], '카르마', 1);
put(['U06715'], { shadow: [x => { if (x.self.st?.some(v => v.name === '예지')) bump(x, '예지', 1); else x.status([x.self], '예지', 1); }] });

export default F;
