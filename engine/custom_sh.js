// 섀도우: 원작 계산과 다르던 것 (12-25 대조). [번호][몇 번째 섀도우] = 실행 함수. custom.js에서 맨 마지막에 덮어씀
export const SHADOW = {}, STATES = {};
const range = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => 'U' + String(a + i).padStart(5, '0'));
const put = (ids, k, f) => { for (const id of ids) (SHADOW[id] ||= {})[k] = f; };
const later = (u, name, t) => { const had = u.st?.find(s => s.name === name); u.st = (u.st || []).filter(s => s !== had); if (u.st.length >= 3) u.st.shift(); u.st.push({ name, left: t, src: u.card.id, eid: null, n: 0, total: t }); };   // 거는 턴에는 발동하지 않고 다음 턴부터
const plain = (x, u) => x.skill(u).split('/').every(s => ['일반공격', '일반방어', '', '없음'].includes(s.trim()));

// 특수기술(공격·방어)을 가진 첫 적에게 망각·하급행운
export const forget = x => { const u = x.B.find(u => !plain(x, u)); if (u) x.status([u], '망각+하급행운', 1); };
// 유지비 1까지만 제거
export const upkeepDown = x => { const u = x.self; if (x.up(u) > 1) u.upd = (u.upd || 0) - 1; };
// 섀도우쉬프터: 남은 소울(총+속성) 합이 짝수면 하급강화, 홀수면 하급생명회복. 가진 상태 모두 무한
put(['U05186'], 2, x => {
  const n = x.me.soul.t + Object.values(x.me.soul.a).reduce((a, b) => a + b, 0);
  x.bestow([x.self], n % 2 ? '하급생명회복' : '하급강화', Infinity, 'U05186'); for (const s of x.self.st || []) s.left = s.total = Infinity;
});
// 사이클론그릭: 상태 없는 다른 아군 1에게 미스틱 1턴(턴 10의 자리만큼 공방체)
put(['U05231'], 1, x => { const u = x.A.find(u => u !== x.self && !u.st?.length); if (u) x.bestow([u], '미스틱', 1, 'U05231'); });
STATES.U05231 = { 미스틱: { start: x => { const n = Math.floor(x.turn / 10) % 10; if (n) x.add([x.self], { ap: n, dp: n, hp: n }); if (x.turn % 10) x.rate?.((x.turn % 10) * 0.05); } } };
// 금욕: 다음 턴부터 발동
export const abstain = x => later(x.self, '금욕', 1);
// 아우에디케: 기본 비용을 제외한 소각량으로 강화 범위를 정한다
put(['U06670'], 0, x => {   // 비용 1을 낸 뒤 남은 무소울 0·1·2 이상 = 글의 1·2·3소울(원작 1-1)
  const n = x.me.soul.t; x.me.soul.t = 0;
  const v = n >= 2 ? 2 : 1, other = x.A.find(u => u !== x.self);
  x.add(n >= 1 && other ? [x.self, other] : [x.self], { ap: v, hp: v });
});
// 재현 가능한 난수로 AP를 3~7 중 하나로 정한다.
export const luckyAp = x => {
  const u = x.self, v = 3 + x.S.rng.int(5);
  x.addT([u], { ap: v - x.raw(u, 'ap') }, 'permanent');
};
// 깨어난중재자: LP 2 이상이면 LP를 먼저 내고, 핸드 1번 칸이 비었을 때만 생성
put(['U06903'], 0, x => { if ((x.me.lp || 0) < 2) return; x.me.lp -= 2; if (!x.me.hand[0]) x.setHand(x.me, 0, { id: 'M02351', k: x.S.uid++, made: true }); });
// 샤일루어비스: 자신을 포함해 앞에서부터, 다음 턴부터 발동
put(['U07279'], 0, x => { const u = x.A.find(u => !x.has(u, '부활의그림자')); if (u) later(u, '부활의그림자', 4); });
// 여왕엘류이드 환상: 핸드 교체에 성공한 경우에만 망각을 건다
const mirage = x => {
  const id = 'U05934', i = x.me.hand.findIndex(h => h && h.id !== id); if (i < 0) return; x.setHand(x.me, i, { id, k: x.S.uid++, made: true });
  const t = x.B.find(u => !(u.st || []).some(s => s.name === '중급망각')); if (t) x.status([t], '중급망각', 3);
};
put(['U07281', 'U08174'], 1, mirage);
// 바이스콜: 첫 핸드 카드가 레벨 1~4일 때만 교체
put(['U08603'], 0, x => { const i = x.me.hand.findIndex(Boolean); if (i < 0) return; const h = x.me.hand[i]; if (![1, 2, 3, 4].includes(h.lvOv ?? x.hd(h).lv)) return; x.setHand(x.me, i, { id: 'U0' + (8603 + (h.lvOv ?? x.hd(h).lv)), k: x.S.uid++, made: true }); });
// 아제르사크스: AP/HP만 영구 -1(DP는 그대로), 필드 빈칸이 있고 HP 2 이상일 때. 복사본은 바로 뒤, 연합공격, 섀도우 없음
put(['U06716'], 0, x => {
  const u = x.self; if (x.raw(u, 'hp') <= 1 || x.empty(x.me) < 1) return; x.addT([u], { ap: -1, hp: -1 }, 'permanent');
  const c = x.summonAt(u.card.id, 'next'); const n = c && c.kind === 'U' ? c : x.A.find(v => v !== u && v.slot === u.slot + 1); if (!n) return;
  x.set([n], { ap: x.raw(u, 'ap'), hp: x.raw(u, 'hp') }); x.grant([n], '연합공격', 'permanent'); n.shGone = [0];
});
// 프로이: 가시나무갑옷은 +3 / ★3 / 0
put(['U06718'], 0, x => {
  if (!x.burn(x.foe, (d, c) => c.id === 'I00183', 1) || x.self.item) return; const u = x.self, a = x.raw(u, 'ap'), h = x.raw(u, 'hp');
  x.equip(u, 'I01070'); x.add([u], { ap: a + 3 - x.raw(u, 'ap'), hp: h - x.raw(u, 'hp') }); x.symbol([u], 'dp=★3');
});
// 여왕엘류이드 변화: 부술 마법이 없어도 C랭크로 바뀜(원래 카드는 소각장)
put(['U07281'], 0, x => {
  const m = x.me.field.find(m => m && m.kind === 'M');
  if (m) { x.kill([m]); const t = [...x.B].sort((a, b) => b.lv - a.lv)[0]; if (t) x.status([t], '변이', 1); }
  const old = x.self.card; x.morphTo(x.self, 'U08174'); if (!x.me.grave.includes(old)) x.me.grave.push(old);
});
// 수호분신: 기호 없거나 ▼인 아군 DP 합 → 전체 DP 0, 합만큼의 공체를 가진 자신을 맨 뒤에 복사
put(['U08486', 'U07754'], 0, x => {
  const n = x.A.filter(u => !['★', '▲'].includes(x.symOf(u, 'dp'))).reduce((s, u) => s + x.raw(u, 'dp'), 0); if (n <= 0) return;
  x.set(x.A, { dp: 0 }); if (x.empty(x.me) < 1) return;
  const lv = Math.min(9, n), c = x.summonAt(x.self.card.id, 'last'), u = c && c.kind === 'U' ? c : x.A.at(-1); if (!u || u === x.self) return;
  x.addT([u], { ap: n - x.raw(u, 'ap'), hp: n - x.raw(u, 'hp') }, 'permanent'); u.lv = lv; u.soulOv = { a: {}, t: lv }; u.upd = lv - (x.d(u).up || 0); u.upNcs = true;
});
// 핸드 첫 유닛의 장착계열별 오오라(만능이면 중급강화) 4턴. 상태 중첩과 갱신은 공통 처리
const aura4 = x => {
  const u = x.self;
  const h = x.me.hand.find(h => h && x.card(h).t === 'U'); if (!h) return; const e = x.hd(h).eq || [];
  if (e.includes('만능') || e.length >= 3) x.status([u], '중급강화', 4); else if (e[0]) x.status([u], e[0] + '오오라', 4);
};
// 데우스마키나: 자신이 사라지기 전에 빈칸을 셈. 빈칸 수만큼만 적 소각장 최고 레벨 유닛을 데려옴
put(['U08395'], 0, x => {
  const lv = c => c.lvOv ?? x.card(c).lv ?? 0, room = x.empty(x.me), L = x.foe.grave.filter(c => x.card(c).t === 'U').reverse().sort((a, b) => lv(b) - lv(a)).slice(0, Math.min(2, room)); x.kill([x.self]);
  for (const c of L) if (x.summonAt(c.id, 'last', { card: c })) x.foe.grave.splice(x.foe.grave.indexOf(c), 1);
});
// 포비든 계열: 속성이 대응하는 첫 핸드 카드를 교체, 자신의 섀도우는 모두 사라짐
const BYAT = { 암흑: ['M00325', 2], 불: ['M00678', 2], 물: ['M02512', 3], 숲: ['사령관의부재', 2], 금속: ['M00221', 2], 대지: ['리절렉션', 3], 빛: ['M01369', 1] };
const byAttr = x => {
  x.self.shGone = [0, 1, 2]; const j = x.me.hand.findIndex(Boolean); if (j < 0) return; const h = x.me.hand[j], at = h.atOv || x.card(h).at, r = BYAT[at]; if (!r) return;   // 맨 앞 카드가 무속성이면 교체 없이 섀도우만 사라짐(원작)
  const id = /^M\d/.test(r[0]) ? r[0] : x.idOf(r[0], 'M'), c = x.cardAt(id, r[1], true); Object.assign(c, { lvPerm: true, atOv: at, costOv: { a: {}, t: r[1] } }); x.setHand(x.me, j, c);
  x.self.shGone = [0, 1, 2];
};
put('05094 05095 05096 05097 05098 05099 05100 05115 05116 05117 05118 05119 05120 05121'.split(' ').map(n => 'U' + n), 0, forget);
put('05215 05216 05217 05218 05219 05220 05221 05222 05223 05224 05225 05226 05227 05228 05240 06273 06274 06275 06276 06277 06278 06279 06981 06982 06983 06984 06985 06986 06987 07361 07362 07363 07364 07365 07366 07367 08053 08054 08055 08056 08057 08058 08059'.split(' ').map(n => 'U' + n), 0, upkeepDown);
put('06245 06246 06247 06248 06249 06250 06251 08352 08353 08354 08355 08356 08357 08358 08359 08360 08361 08362 08363 08364 08365'.split(' ').map(n => 'U' + n), 0, abstain);
put('06828 06829 06830 06831 06832 06833 06834'.split(' ').map(n => 'U' + n), 0, luckyAp);
put('07675 07676 07677 07678 07679 07680 07681'.split(' ').map(n => 'U' + n), 1, aura4);
put('07422 07423 07424 07425 07426 07427 07428'.split(' ').map(n => 'U' + n), 0, byAttr);

// 두 번째 섀도우만 장착자에게 적용한다.
put(['U05206'], 1, x => x.add(x.A.filter(u => u.item), { ap: 1, hp: 1 }));

put(['U05207'], 1, x => {
  const u = x.A.find(v => v !== x.self);
  if (u) x.coin([u], 1);
});
put(['U05214'], 1, x => {
  const u = x.A.find(v => v !== x.self);
  if (u) u.mods.push({ s: 'rate', d: 0.1, until: 'turn', src: x.self.card.id });
});

// ---------- 1-1 원작 섀도우 930개 대조에서 고친 것 ----------
const U7 = (a, n = 7) => range(a, a + n - 1);
const pair = (x, u, name, left = 1) => { x.grantOwn([u], name, true, left); if (u.gsk) u.gsk = { ...u.gsk, both: true }; };   // 공격·방어 두 기술 칸을 한꺼번에 바꿈
// 같은 능력의 '다른' 아군만(자신 제외)
put(['U05296', 'U05300', 'U05304', 'U05308', 'U05312', 'U05316', 'U05320'], 2, x => x.add(x.A.filter(u => u !== x.self && x.kind(u) === x.kind(x.self)), { ap: 1, dp: 1, hp: 1 }));
// 매혹능력으로 '변경': 원래 기술은 없어짐
put([...range(6296, 6303), 'U05321', 'U07049'], 0, x => pair(x, x.self, '일반공격/매혹능력'));
// 무력화: 기술봉쇄(공격)와 씰브레이커(방어)를 함께
put(U7(7598), 0, x => pair(x, x.self, '기술봉쇄/씰브레이커'));
// 솔감소가 아닌 기술을 가진 첫 적 1. 방어기술도 없어짐
put([...U7(6410), 'U06990', 'U06992', 'U06994', 'U06996', 'U06998', 'U07000', 'U07002'], 0, x => {
  const u = x.B.find(u => !x.skill(u).split('/').includes('솔감소') && !plain(x, u)); if (u) pair(x, u, '솔감소/일반방어');
});
// 중급강화나 세 오오라 중 하나가 이미 있으면 아무 일도 없음
put(U7(7675), 1, x => { if (x.self.st?.some(s => ['중급강화', '마법오오라', '장비오오라', '야수오오라'].includes(s.name.replace(/ /g, '')))) return; aura4(x); });
// 적 마법을 빼서 첫 유닛 앞(유닛이 있던 칸)에 끼움: 나머지는 밀림
put(['U07710'], 0, x => {
  const F = x.foe.field, L = F.filter(Boolean), m = L.findIndex(u => u.kind === 'M'), u = L.findIndex(u => u.kind === 'U'); if (m < 0 || u < 0) return false;
  const a = L[m], b = L[u]; if (m > u) { L.splice(m, 1); L.splice(u, 0, a); } else { L.splice(u, 1); L.splice(m, 0, b); }
  for (let i = 0; i < F.length; i++) { F[i] = L[i] || null; if (F[i]) F[i].slot = i; } x.add([x.self], { ap: -1, hp: -1 }); x.self.shGone = [0, 1, 2];
});
// 핸드에 유닛이 없어도 공체 +1
put([...U7(8337), 'U08417'], 0, x => { const h = x.me.hand.find(h => h && x.card(h).t === 'U'), u = x.self; if (h) for (const [k, f] of [['raceOv', 'race'], ['affOv', 'aff']]) u.card[k] = u[k] = h[k] || x.card(h)[f]; x.add([u], { ap: 1, hp: 1 }); });
// 지형이 아닌 1~4레벨 첫 카드를 바이스 유닛으로, 원래 카드는 소각장으로
put(['U08603'], 0, x => { const lv = h => h.lvOv ?? x.hd(h).lv, i = x.me.hand.findIndex(h => h && x.card(h).t !== 'L' && lv(h) >= 1 && lv(h) <= 4); if (i < 0) return; const h = x.me.hand[i]; x.me.grave.push(h); x.setHand(x.me, i, { id: 'U0' + (8603 + lv(h)), k: x.S.uid++, made: true }); });
// 레비의의지: 12턴 이상이면 영구 강화, 기술은 기술파괴/기술방어로 영구 변경(전에는 두 기술이 안 들어갔음)
put(['U07301'], 0, x => { if (x.turn < 12) return; const u = x.self; u.upd = (u.upd || 0) + 2; x.addT([u], { ap: 2, dp: 1, hp: 2 }, 'permanent'); pair(x, u, '기술파괴/기술방어', Infinity); });
// 기술을 주는 섀도우는 공격·방어 두 칸을 함께 바꿈: 나머지 칸은 일반이 됨(원작)
const solo = (x, u, name, atk) => { if (!u) return; x.grantOwn([u], name, atk, 1); if (u.gsk) u.gsk.solo = true; };
const doubtLast = x => solo(x, x.B.at(-1), '의문공격', true);
put(U7(5490), 0, doubtLast); put(U7(7974), 1, doubtLast);
put(U7(6958), 0, x => solo(x, x.self, '이모탈리티', false));
put(['U05034'], 0, x => solo(x, x.self, '페어리콜', true));
// 환상: 핸드에 바꿀 카드가 없어도 망각은 걸림
for (const [id, k] of [['U07281', 1], ['U08174', 1]]) put([id], k, x => {
  const c = 'U05934', i = x.me.hand.findIndex(h => h && h.id !== c); if (i >= 0) x.setHand(x.me, i, { id: c, k: x.S.uid++, made: true });
  const t = x.B.find(u => !(u.st || []).some(s => s.name === '중급망각')); if (t) x.status([t], '중급망각', 3);
});
