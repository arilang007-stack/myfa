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
// 아우에디케: 남은 무소울 0·1이면 자신 AP/HP+1(1이면 다른 아군 1도), 2 이상이면 +2씩
put(['U06670'], 0, x => { const n = x.me.soul.t, v = n >= 2 ? 2 : 1, o = x.A.find(u => u !== x.self); x.me.soul.t = 0; x.add([x.self], { ap: v, hp: v }); if (n && o) x.add([o], { ap: v, hp: v }); });
// 벨로로폰 계열: AP = (양쪽 필드 카드 번호 합 % 5) + 3 으로 영구
export const luckyAp = x => {
  const no = P => P.field.reduce((n, u) => n + (u ? 'LUIME'.indexOf(u.card.id[0]) * 100000 + (+String(u.card.id).slice(1) || 0) : 0), 0);
  const v = (no(x.me) + no(x.foe)) % 5 + 3, u = x.self; x.addT([u], { ap: v - x.raw(u, 'ap') }, 'permanent');
};
// 깨어난중재자: LP 2 이상이면 LP를 먼저 내고, 핸드 1번 칸이 비었을 때만 생성
put(['U06903'], 0, x => { if ((x.me.lp || 0) < 2) return; x.me.lp -= 2; if (!x.me.hand[0]) x.setHand(x.me, 0, { id: 'M02351', k: x.S.uid++, made: true }); });
// 샤일루어비스: 자신을 포함해 앞에서부터, 다음 턴부터 발동
put(['U07279'], 0, x => { const u = x.A.find(u => !x.has(u, '부활의그림자')); if (u) later(u, '부활의그림자', 4); });
// 여왕엘류이드 환상: 바꿀 핸드 카드가 없어도 망각은 건다
const mirage = x => {
  const id = 'U05934', i = x.me.hand.findIndex(h => h && h.id !== id); if (i >= 0) x.setHand(x.me, i, { id, k: x.S.uid++, made: true });
  const t = x.B.find(u => !(u.st || []).some(s => s.name === '중급망각')); if (t) x.status([t], '중급망각', 3);
};
put(['U07281', 'U08174'], 1, mirage);
// 바이스콜: 레벨 1~4인 첫 핸드 카드를 레벨별 바이스 유닛으로
put(['U08603'], 0, x => { const i = x.me.hand.findIndex(h => h && [1, 2, 3, 4].includes(h.lvOv ?? x.hd(h).lv)); if (i < 0) return; const h = x.me.hand[i]; x.setHand(x.me, i, { id: 'U0' + (8603 + (h.lvOv ?? x.hd(h).lv)), k: x.S.uid++, made: true }); });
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
  const lv = c => c.lvOv ?? x.card(c).lv ?? 0, room = x.empty(x.me), L = x.foe.grave.filter(c => x.card(c).t === 'U').sort((a, b) => lv(b) - lv(a)).slice(0, Math.min(2, room)); x.kill([x.self]);
  for (const c of L) if (x.summonAt(c.id, 'next', { card: c })) x.foe.grave.splice(x.foe.grave.indexOf(c), 1);
});
// 포비든 계열: 핸드 맨 앞 카드의 속성에 따라 정해진 카드로(무속성이면 그대로), 자신의 섀도우는 모두 사라짐
const BYAT = { 암흑: ['M00325', 2], 불: ['M00678', 2], 물: ['M02512', 3], 숲: ['사령관의부재', 2], 금속: ['M00221', 2], 대지: ['리절렉션', 3], 빛: ['M01369', 1] };
const byAttr = x => {
  const j = x.me.hand.findIndex(Boolean); if (j < 0) return; const h = x.me.hand[j], at = h.atOv || x.card(h).at, r = BYAT[at]; if (!r) return;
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
