// 유닛을 소환할 때와 턴이 바뀔 때의 효과 (12-25 원작 대조). custom.js에서 맨 마지막에 덮어씀
export const UNIT = {}, SKIP = {};
const put = (ids, o) => { for (const id of ids.split(' ')) UNIT['U' + id.replace('U', '')] = { ...UNIT['U' + id.replace('U', '')], ...o }; };
const skip = (ids, f) => { for (const id of ids.split(' ')) SKIP['U' + id.replace('U', '')] = f; };
const noop = () => {};
const later = (u, name, t, src) => { u.st = (u.st || []).filter(s => s.name.replace(/^(하급|중급|상급)/, '') !== name.replace(/^(하급|중급|상급)/, '')); if (u.st.length >= 3) u.st.shift(); u.st.push({ name, left: t, src, eid: null, n: 0, total: t + 1 }); };   // 다음 소울코스트부터 발동

// 그로잉: 상태가 혼자 처리(카드 글의 소울코스트 행은 그 상태의 설명)
put('05483 05484 05485 05486 05487 05488 05489 05490 05491 05492 05493 05494 05495 05496 07946 07947 07948 07949 07950 07951 07952', { on_soul_cost: noop });

// 성장 유닛: 소환한 뒤 두 번째 소울코스트가 끝날 때 다음 단계, 그 뒤 세 번째마다 한 단계 더. 바뀐 카드는 소각장에 가지 않음
const CHAIN = [["U02853", "U01870", "U01153"], ["U02857", "U00222", "U00616"], ["U02865", "U02036", "U00622"], ["U02871", "U03119", "U01288"], ["U02875", "U02352", "U00633"], ["U02885", "U01754", "U01659"], ["U02889", "U00936", "U01130"], ["U02902", "U02174", "U02852"], ["U02910", "U01777", "U02909"], ["U02917", "U00230", "U02918"], ["U02923", "U02919", "U00919"], ["U02928", "U00067", "U02927"], ["U02931", "U00419", "U01897"], ["U02938", "U01127", "U00426"], ["U03011", "U01539"], ["U03016", "U00401"], ["U03023", "U02286"], ["U03027", "U03028"], ["U03037", "U00146"], ["U03044", "U00420"], ["U03045", "U01036"]];
const grow = (first, step) => x => {
  const u = x.self, [, ...next] = first, id = next[step]; if (!id || !x.live(u)) return;
  const old = u.card; x.become(u, id); if (x.S.swapped) x.S.swapped = x.S.swapped.filter(([c]) => c !== old);
  const n = x.S.players[u.owner].field[u.slot]; if (n && next[step + 1]) later(n, '성장', 2, first[0] + '+');
};
for (const c of CHAIN) {
  put(c[0], { turn_end: noop, on_summon: x => x.status([x.self], '성장', 2), statuses: { 성장: { on: noop, end: grow(c, 0) } } });
  UNIT[c[0] + '+'] = { statuses: { 성장: { on: noop, end: grow(c, 1) } } };
  skip(c[0], r => r[3] === 'transform_card');
  if (c[2]) put(c[1], { turn_end: noop });
}
// 정해진 아이템을 끼는 성장 유닛: 두 번째(또는 세 번째) 소울코스트가 끝날 때. 이미 아이템이 있으면 끼지 않음
for (const [id, item, t] of [["U05773", "I00209", 2], ["U05774", "I00041", 2], ["U05775", "I00013", 2], ["U05776", "I00920", 2], ["U05777", "I00189", 2], ["U05778", "I00244", 2], ["U05779", "I00775", 2], ["U05808", "I00209", 2], ["U05809", "I00091", 2], ["U05810", "I00965", 2], ["U05811", "I00052", 2], ["U05812", "I00406", 2], ["U05813", "I00053", 2], ["U05814", "I00923", 2], ["U06612", "I00643", 3], ["U06613", "I00035", 3], ["U06614", "I00222", 3], ["U06615", "I01322", 3], ["U06616", "I00338", 3], ["U06617", "I00112", 3], ["U06618", "I00931", 3]]) {
  put(id, { on_summon: x => x.status([x.self], '성장', t), statuses: { 성장: { on: noop, end: x => { if (x.live(x.self) && !x.self.item) x.equip(x.self, item); } } } });
  skip(id, r => r[3] === 'equip_rule' && /^item=/.test(r[4]));
}

// 포비든파워: 생성 유소울이 자신의 속성 하나뿐이면 AP/HP+2, 아니면 HP가 절반만큼(내림) 줄어듦 → 홀수면 큰 쪽이 남음
const pure = x => { const s = new Set(); for (const l of x.me.back) for (const [k, v] of Object.entries((l.prodOv || x.S.cards[l.id].prod)?.a || {})) if (v > 0) s.add(k); return s.size === 1 && s.has(x.d(x.self).at); };
put('01529 01530 01531 01532 01533 01535 01674 01675', { passive: noop, on_status_start: x => { if (x.stName !== '포비든파워') return false; const u = x.self; if (pure(x)) x.add([u], { ap: 2, hp: 2 }); else x.add([u], { hp: -Math.floor(x.st(u, 'hp') / 2) }); } });
// 장착 아이템의 능력치를 적은 행이 아이템이 없어도 더해지던 것(아이템 카드가 처리)
for (const id of ['07187', '07188', '07191', '07192']) skip(id, r => r[0] === 'passive' && r[2] === 'equipped_unit');
// 황제의위엄: 같은 오라를 가진 유닛(자신 포함)은 빼고 금속 유닛만
put('06902', { passive: a => { for (const t of a.field()) if (t.kind !== 'M' && t.card.id !== 'U06902' && (t.atOv || a.card(t).at) === '금속') a.add({ ap: 2, hp: 2 }, t); } });
// 트랜스포메이션: 레벨 +1은 자기 속성 유소울이 느는 것(유지비 그대로)
export const levelColor = (x, u, n) => { const k = { a: x.colors(u) }, at = x.S.cards[u.card.id].at; if (u.lvBack == null) u.lvBack = u.lv; u.soulBack = u.soulBack || { v: u.soulOv }; u.lv += n; u.soulOv = { a: { ...k.a, [at]: (k.a[at] || 0) + n }, t: u.lv }; delete u.neutralAdd; };
put('06919 06920 06921 06922 06923 06924 06925', { on_status_start: x => {
  if (x.stName !== '트랜스포메이션') return false;
  const u = x.self, a = x.A.length, b = x.B.length;
  if (a >= b) { levelColor(x, u, 1); x.add([u], { ap: 1, hp: 1 }); }
  if (a <= b) x.grant([u], '기선제압');
} });

// 오라: 상태로 거는 것(aura.js)으로 바꾸면서 카드별 상시 효과는 뺌
import { AURA } from './data/aura-units.js';
const AURA_ROW = r => r[0] === 'passive' && !/상성/.test(r[1]) && (/^(all_allies|ally_field_unit_\d)$/.test(r[2]) || /동일종족 아군 유닛/.test(r[1]));
for (const [id, t] of Object.entries(AURA)) if (![23, 25].includes(t) && !(t === 32 || t === 50 || t === 4 || t === 30 || t === 31)) { skip(id, AURA_ROW); UNIT[id] = { ...UNIT[id], passive: undefined }; }
put('07334 07394 07395 07396 07397 07398 07399 07400 03795', { on_summon: noop, turn_start: noop, on_soul_cost: noop });
import { SG } from './custom_r1.js';
import { setSG } from './aura.js';
setSG(SG);
put('05499', { turn_start: noop }); skip('05499', r => r[0] === 'passive');
put('05499', { passive: undefined });
// 자신에게 거는 상태(디바인오라·에카마엘·클라이맥스·세이크리드·새크리파이스+유니온)도 aura.js가 맡음
for (const [id, t] of Object.entries(AURA)) {
  if (t === 32 || t === 50) skip(id, r => /에카마엘 지형/.test(r[1]) || r[3] === 'apply_status' && /에카마엘/.test(r[4]) || t === 50 && AURA_ROW(r));
  if (t === 4 || t === 31 || t === 30) skip(id, r => r[0] === 'turn_start' || r[3] === 'apply_status' && /클라이맥스/.test(r[4]) || r[0] === 'on_status_start');
  if (t === 23) skip(id, r => r[3] === 'apply_status' && /새크리파이스|유니온/.test(r[4]));
  if (t === 4 || t === 31) UNIT[id] = { ...UNIT[id], turn_start: noop };
  if (t === 23) UNIT[id] = { ...UNIT[id], on_summon: noop, on_soul_cost: noop };
}
put('06686 06843', { turn_start: noop, on_summon: noop }); put('03661 06843', { passive: undefined });
// 케이지: 발동할 때마다(소환 때 포함) 자신 외 훈련 상태가 2 이상이면 훈련, 아니면 중급강화 1턴
put('06950 06951 06952 06953 06954 06955 06956', { on_soul_cost: noop, statuses: { 케이지: { on: x => { const n = x.A.filter(u => u !== x.self && x.has(u, '훈련')).length; x.bestow([x.self], n >= 2 ? '훈련' : '중급강화', 1, null); } } } });
// 영혼각인: 풀릴 때, 건 쪽에 각인 계열 기술 유닛이 있으면 첫 유닛과의 레벨 차이만큼 AP/HP 감소
const ENGRAVE = id => id >= 'U08299' && id <= 'U08314';   // 쏜즈소울·각인의결계·반격각인 방어기술을 가진 유닛
const engraved = { on: noop, end: x => { const e = x.B.find(u => ENGRAVE(u.card.id)); const n = e ? Math.abs(e.lv - x.self.lv) : 0; if (n) x.add([x.self], { ap: -n, hp: -n }); } };
for (const n of [306, 307, 308, 309, 310, 311, 312, 313, 314]) put('08' + n, { on_summon: x => { if (x.fromHand) x.bestow(x.B, '영혼각인', 1, x.src?.id || 'U08' + n); }, statuses: { 영혼각인: engraved } });

// ---------- 상태로 바뀌거나 상태가 남는 유닛(12-25 원작 대조) ----------
const quiet = f => x => { x.S.stTick = (x.S.stTick || 0) + 1; try { return f(x); } finally { x.S.stTick--; } };   // 스스로 모습이 바뀔 때 원래 카드는 소각장에 가지 않음
export const WRAP = Object.fromEntries('U07451 U07452 U07453 U07454 U07455 U07456 U07457 U08222'.split(' ').map(id => [id, quiet]));
WRAP.U06482 = f => x => { f(x); x.status([x.self], '체인징컬러', Infinity); };
const landColors = x => { const a = {}; for (const L of x.me.back) { const p = x.prod(L); for (const k in p.a) a[k] = (a[k] || 0) + p.a[k]; } return Object.entries(a).filter(([, n]) => n > 0).sort((p, q) => q[1] - p[1]); };
const topColor = x => { const L = landColors(x); return !L.length || (L[1] && L[1][1] === L[0][1]) ? null : L[0][0]; };
const AT = ['암흑', '불', '물', '숲', '금속', '대지', '빛'];
// 아리아·듀엣·트리오·삼고초려: 바뀐 뒤에도 상태가 남아, 매 소울코스트마다 가장 많은 유소울의 유닛으로 다시 바뀜
for (const [id, st, to] of [
  ['U04209', '아리아', ['U04202', 'U04203', 'U04204', 'U04205', 'U04206', 'U04207', 'U04208']],
  ['U04677', '듀엣', ['U04678', 'U04679', 'U04680', 'U04681', 'U04682', 'U04683', 'U04684']],
  ['U05086', '트리오', ['U05087', 'U05088', 'U05089', 'U05090', 'U05091', 'U05092', 'U05093']],
  ['U06127', '삼고초려', ['사마의중달', '하후돈원양', '주유공근', '관우운장', '조운자룡', '마초맹기', '손책백부']]]) {
  const on = x => {
    const u = x.self, k = topColor(x), t = k && to[AT.indexOf(k)], c = t && (/^U\d/.test(t) ? t : x.idOf(t, 'U')); if (!c || u.card.id === c) return;
    const S = x.S, slot = u.slot, own = u.owner; quiet(() => x.morphTo(u, c))(x); const n = S.players[own].field[slot];
    if (n?.kind === 'U') later(n, st, Infinity, id);
  };
  put(id, { on_status_start: () => false, statuses: { [st]: { on } } });
}
// 만부부당: 상태로 남고, 발동할 때마다 적 필드 최고 랭크 유닛에게 랭크결박 1턴
const RK = { N: 0, C: 1, B: 2, A: 3, S: 4 }, rk = (x, u) => RK[x.d(u).rk] || 0;
const bound = { on: x => { const n = rk(x, x.self); if (n) x.add([x.self], { ap: -n }); x.grant([x.self], '일반공격'); } };
const MAN = '05843 05847 05851 05855 05859 05863 05867';
for (const n of MAN.split(' ')) {
  put(n, { turn_start: noop, on_summon: x => x.status([x.self], '만부부당', Infinity), on_status_start: () => false, statuses: { 랭크결박: bound, 만부부당: { on: x => { const u = [...x.B].sort((a, b) => rk(x, b) - rk(x, a) || a.slot - b.slot)[0]; if (u) x.bestow([u], '랭크결박', x.state.n > 1 && x.S.attacker === x.self.owner ? 2 : 1, 'U' + n); } } } });
  skip(n, r => /랭크결박/.test(r[4]) || /랭크결박/.test(r[1]));
}
// 회피: 소울코스트에 발동하면 바로 덱으로
put('06021', { on_status_start: () => false, statuses: { 회피: { on: x => x.toDeck([x.self]), end: noop } } });
// 프리퍼레이션은 5턴(남은 턴 3 이상이면 +1, 2 이하면 +2)
put('06905 06906 06907 06908 06909 06910 06911', { on_summon: x => x.status([x.self], '프리퍼레이션', 5) });
for (let n = 6905; n <= 6911; n++) skip('0' + n, r => r[0] === 'on_summon' && /프리퍼레이션/.test(r[4]));
// 중급제물: 핸드 슬롯 1을 먹고 얻는 능력치는 영구. 빈 칸이면 1턴 더 줄고, 남은 턴이 없으면 그 자리에서 소멸
const eat = x => {
  const s = x.state, c = x.me.hand[0], t = c && x.card(c).t;
  if (!t) { if (s.left > 0) s.left--; else x.vanish([x.self]); return; }
  x.me.hand[0] = null; x.me.grave.push(c); s.left += 3;
  x.addT([x.self], t === 'L' ? { ap: 1, hp: 1 } : t === 'U' ? { ap: 3 } : t === 'I' ? { ap: 2, hp: 2 } : { hp: 3 }, 'permanent');
};
put('06457 06458 06459 06460 06461 06462 06463', { on_status_start: () => false, statuses: { 중급제물: { on: eat, end: x => x.vanish([x.self]) } } });
// 볼륨셀렉트: 핸드 빈칸 절반만큼 그 턴 AP/HP. 1 이하면 유소울이 1개 이하일 때만 유소울+1, 2 이상이면 유소울 1개를 유지비로
const volume = { on: x => {
  const u = x.self, n = Math.floor(x.handEmpty(x.me) / 2); if (n) x.add([u], { ap: n, hp: n });
  const d = x.card(u.card), c = u.soulOv || u.card.costOv || d.cost || { a: {}, t: 0 }, k = { a: { ...c.a }, t: c.t }, sum = Object.values(k.a).reduce((a, b) => a + b, 0), at = u.atOv || d.at;
  if (n <= 1) { if (sum > 1 || !AT.includes(at)) return; k.a[at] = (k.a[at] || 0) + 1; k.t++; u.lv++; u.soulOv = k; return; }
  const z = AT.find(a => k.a[a] > 0); if (!z) return; k.a[z]--; u.soulOv = k; u.upd = (u.upd || 0) + 1;
} };
put('08477 08478 08479 08480 08481 08482 08483', { on_soul_cost: noop, on_status_start: () => false, statuses: { 볼륨셀렉트: volume } });
// 속박 스니악: 소환 즉시, 그리고 매 소울코스트마다 반대편 필드 맨 뒤로(자리가 없으면 그대로)
const cross = x => { const u = x.self, S = x.S, P = S.players[1 - u.owner], i = P.field.findLastIndex(Boolean) + 1; if (i >= P.field.length) return; S.players[u.owner].field[u.slot] = null; P.field[i] = u; u.owner = P.i; u.slot = i; };
put('04479', { on_summon: x => { const u = x.self; x.status([u], '훈련', 6); x.bestow([u], '속박', 3, 'U04479'); }, on_soul_cost: noop, statuses: { 속박: { on: cross, end: noop } } });
// 개별
put('06956', { on_status_start: () => false }); skip('06956', r => r[0] === 'passive');
put('07754 08486', { statuses: { 수호방벽: { on: x => { x.add(x.A, { dp: 1 }); const h = x.me.hand.find(c => c && x.card(c).t === 'U'); if (h) h.hm = [...(h.hm || []), { s: 'dp', d: 1, perm: true }]; }, end: noop } } });
put('05766', { on_summon: x => { x.bestow(x.A.filter(u => u !== x.self), '중급분노', 2, 'U05766'); x.bestow([x.self], '두려움', 2, 'U05766'); }, statuses: { 두려움: { on: x => { const n = x.A.filter(u => x.has(u, '중급분노')).length; if (n) x.add([x.self], { ap: -n, dp: -n }); } } } });
put('05767', { on_summon: x => x.bestow(x.A.filter(u => u !== x.self), '레비실드', 2, 'U05767') });
put('05868', { on_summon: x => { const t = x.A.filter(u => x.d(u).race === '오크').sort((a, b) => b.lv - a.lv)[0]; if (t) x.bestow([t], '리벤지', 3, 'U05868'); }, statuses: { 리벤지: { on: x => x.grantOwn([x.self], '리벤지', false, 1) } } });
put('06482', { on_soul_cost: noop, statuses: { 체인징컬러: { on: x => { const k = topColor(x) || landColors(x)[0]?.[0]; if (k) x.self.atOv = k; } } } });
put('06795 06799', { on_summon: x => x.status([x.self], '중급트랜지션', Infinity) });
put('07938', { on_summon: x => x.status([x.self], '차원성장', 3), statuses: { 차원성장: { on: noop, end: x => x.addT([x.self], { ap: 1, hp: 1 }, 'permanent') } } });
put('07039', { on_summon: x => x.bestow([x.self], '죄악의실험', 3, 'U07039'), statuses: { 죄악의실험: { on: noop, end: x => { x.self.split = true; x.addT([x.self], { ap: 2, hp: 2 }, 'permanent'); } } } }); skip('07039', r => r[3] === 'apply_status');
put('08469', { on_summon: x => { if (!x.self.card.clone) later(x.self, '신모공', 3, 'U08469'); } });
// 듀얼 1레벨 유닛은 필드에서도 1레벨, 유지비 0(원작 실행으로 다시 확인 12-25)
// 테자로샤: 소환 즉시 발동하고 바로 해제
put('06988 07628', { on_summon: x => x.bestow([x.self], '중급차원봉쇄', 1, x.self.card.id) });
// 레벨링: 다음 턴 번호의 끝자리(0은 10)가 레벨. 레벨이 오르면 유소울이 늘고, 내리면 유지비부터 줄어듦. 능력치는 그 턴만
const LVST = [[2, 2, 2], [-1, -1, -1], [-1, 0, -1], [-1, 0, 0], [0, 0, 0], [1, 0, 0], [1, 0, 1], [1, 1, 1], [2, 1, 1], [2, 1, 2]];
put('04586 04587 04588 04589 04590 04591 04592', { on_soul_cost: x => {
  const u = x.self, d = x.card(u.card), t = (x.S.turn + 1) % 10, [ap, dp, hp] = LVST[t], k = { a: { ...d.cost?.a }, t: 0 };
  u.lv = t || 10; let n = u.lv - (d.lv || 0), up = 0; const at = u.atOv || d.at;
  if (n > 0) k.a[at] = (k.a[at] || 0) + n;
  else { up = -Math.min(-n, d.up || 0); n -= up; for (const a of AT) while (n < 0 && k.a[a] > 0) { k.a[a]--; n++; } }
  k.t = u.lv; u.soulOv = k; u.upd = (u.upd || 0) - (u.lvUp || 0) + up; u.lvUp = up; x.add([u], { ap, dp, hp });
} });
// 원작의 종족·소속 번호 순서
export const RACE_NO = '없음 골렘 독 뱀파이어 일루젼 휴먼 엔젤 크리처 놀 버드 좀비 고스트 스켈톤 머미 섀도우 아티팩트 몬스터 하피 고블린 그리핀 나이트메어 데몬 드래곤 드워프 라이노 라이언 라이칸스롭 래빗 렛 리자드 마리오네트 마린 머메이드 머슈룸 뮤턴트 호드 오우거 미어캣 배트 버그 비스트 셀 스네이크 스콜피온 스파이더 스피릿 슬라임 아바타 아이 애니멀 마스터 앤트 에이프 에카마엘 엘레멘탈 엘프 오크 와이번 웜 유니콘 자르 자이언트 지니 카우 캣 캥거루 켄타우르스 터틀 트리언트 페어리 머신 펭귄 폭스 프로그 플랜트 피닉스 호크맨 샤크 노페이스 폭염족 위레브 지저인 뇌광인'.split(' '), AFF_NO = '없음 조커 루나틱 노블 나이트 네크로멘서 비슐로 농트 드루이드 레인져 로드 리더 리빙 리퍼 마법학교 그레미어 머시너리 다크로어 모르토카 연합국 샌디언 뮬도다 미스트캐슬 크룩스교국 버서커 브로커 블라토브 빛바람용병단 사막왕국 산타클로스 샌드 샤른토 샤먼 서번트 세알요새 세일러 소드맨 솔져 스컬윙 스콜라 아스크긴 스토커 스튜던트 로그 아르슬만 아베마할즈 아처 어드바이저 북쪽바다 에카마엘 엔지니어 워리어 위자드 위치 이레제 칭고르 콜렉터 남쪽바다 클레릭 클레제스츄악 테이머 트레져헌터 트윙클 파소에 프리스트 마르힐라 에쿠보브 플레어 플로에모크 파이레트 카핀 헌터 헬시리온 가드 갬블러 길단 혼고에 라티노반 위나라 촉나라 오나라 군웅 폴라베어스 캐논슈터즈'.split(' ');
// 완벽한위장: 자신을 뺀 아군 필드에서 가장 많은 종족·소속으로(없음은 세지 않음. 같으면 맨 앞 유닛 것, 맨 앞 유닛 것이 아니면 번호가 앞선 것 — 원작)
export const disguise = x => {
  const O = x.A.filter(u => u !== x.self); if (!O.length) return;
  for (const [f, key, NO] of [['race', 'raceOv', RACE_NO], ['aff', 'affOv', AFF_NO]]) {
    const V = O.map(u => u[key] || x.d(u)[f]), n = v => V.filter(w => w === v).length, no = v => { const i = NO.indexOf(v); return i < 0 ? 999 : i; };
    const L = [...new Set(V.filter(v => v && v !== '없음'))].sort((a, b) => n(b) - n(a) || (b === V[0]) - (a === V[0]) || no(a) - no(b));
    x.self[key] = L[0] || '없음';
  }
};
put('06199 06200 07877 07878 07879 07880 07881 07882 07883', { on_summon: disguise });
// 지배자의숲·아레아(히어로) 지형도 매직랜드와 함께 셈: 한 번의 소울코스트에 이 가운데 맨 앞 지형 하나만 발동(원작)
export const ONE_LAND = 'L00138 L00278 L00279 L00280 L00281 L00282 L00283 L00284'.split(' ');
// 상성을 카드 행이 다른 말로 한 번 더 적어 둔 것(보너스는 data/affinity.js가 줌)
put('02964 03128 03157 03474', { passive: undefined });

// ---------- 상태가 풀릴 때(12-25 원작 대조) ----------
// 바뀐 원래 카드가 소각장에 가는 상태: 그린웜성장·파소에연금술·평온 (정화·화염영혼은 effects.js)
const toGraveEnd = f => x => { const t = x.S.stTick; x.S.stTick = 0; try { return f(x); } finally { x.S.stTick = t; } };
export const ST_END = { M03297: ['그린웜성장', toGraveEnd], M03054: ['파소에연금술', toGraveEnd], U06671: ['평온', toGraveEnd] };
// 상태는 누가 걸었든 똑같이 돈다(원작). ST_ALL에 있는 상태는 카드별 옛 정의보다 먼저 씀(effects.js statusHook)
const insertAfter = (x, u, id) => {   // u 바로 뒤에 끼워 넣기
  const F = x.me.field, L = F.filter(Boolean); if (L.length >= F.length) return null;
  const at = L.indexOf(u) + 1; F.fill(null); L.forEach((v, i) => { const j = i < at ? i : i + 1; F[j] = v; v.slot = j; });
  return x.S && x.summonSlot(id, at);
};
const smod = (u, o) => { for (const [k, v] of Object.entries(o)) if (v) u.mods.push({ s: k, d: v, until: 'turn', src: 'st' }); };   // 상태가 주는 증감
const newest = (x, id) => { const F = x.me.field, old = new Set(F.filter(Boolean)); x.summonAt(id, 'last'); return F.find(v => v && v.kind === 'U' && !old.has(v)) || null; };
const soulToUp = x => {               // 유소울(없으면 NCS) 1 → 유지비 1. 레벨은 그대로, 바꿀 것이 없으면 false
  const u = x.self, d = x.card(u.card), k0 = u.soulOv || (u.ncs ? { a: {}, t: d.cost?.t || 0 } : u.card.costOv || d.cost) || { a: {}, t: 0 }, k = { a: { ...k0.a }, t: k0.t + (u.neutralAdd || 0) };
  const c = Object.keys(k.a).find(q => k.a[q] > 0), up = Math.max(0, (d.up || 0) + (u.upd || 0) - (u.handUp || 0));
  if (!c && u.lv - up <= 0) return false;            // NCS = 레벨 - 유소울 - 유지비
  if (c) k.a[c]--; u.soulOv = k; delete u.neutralAdd; u.upd = (u.upd || 0) + 1; return true;
};
const KARMA = [[1, 0, 0], [1, 1, 0], [1, 1, 1], [2, 1, 1], [2, 2, 1], [2, 2, 2], [3, 2, 2], [3, 3, 2], [3, 3, 3]];
const leftNow = x => x.state.left === Infinity ? 9 : x.state.left + 1;
const eat1 = x => {                   // 제물(하급): 핸드 1을 먹고 영구 능력치. 빈 칸이면 1턴 더 줄고, 남은 턴이 없으면 그 자리에서 소멸
  const s = x.state, c = x.me.hand[0], t = c && x.card(c).t;
  if (!t) { if (s.left > 0) s.left--; else x.vanish([x.self]); return; }
  x.me.hand[0] = null; x.me.grave.push(c); s.left += t === 'E' ? 3 : 2;
  if (t === 'U' || t === 'I' || t === 'M') x.addT([x.self], t === 'U' ? { ap: 1 } : t === 'I' ? { dp: 1 } : { hp: 1 }, 'permanent');
};
const hatchOf = (id, st) => ({ on: noop, end: x => { if (!x.empty(x.me)) return; const u = newest(x, id); if (u && st) x.bestow([u], st, 2, 'M03120'); } });
export const ST_ALL = {
  작위부여: { on: x => { x.self.dpOv = 60; }, end: x => { delete x.self.dpOv; } },
  속박: { on: x => { const S = x.S, u = x.self; (S.after = S.after || []).push(() => { const P = S.players[u.owner], Q = S.players[1 - u.owner], at = Q.field.findLastIndex(Boolean) + 1; if (P.field[u.slot] !== u || at >= Q.field.length) return;
    P.field[u.slot] = null; S.log.push({ e: 'fieldMove', p: P.i, from: u.slot, to: at, toP: Q.i }); u.owner = Q.i; u.slot = at; Q.field[at] = u; }); }, end() {} },   // 소울코스트마다 상대 필드 맨 뒤로(원작: 유지턴 수만큼)
  중급열사: { on: x => { if (soulToUp(x)) smod(x.self, { dp: -1 }); }, end: noop },
  동사: { on: x => { if (soulToUp(x)) smod(x.self, { ap: -2 }); }, end: noop },
  화염: { on: x => { const n = Math.ceil(leftNow(x) / 2); smod(x.self, { ap: -n, dp: -n, hp: -n }); },
    end: x => { const u = x.self; x.addT([u], Object.fromEntries(['ap', 'dp', 'hp'].map(k => [k, -Math.floor(Math.max(0, x.st(u, k)) / 2)])), 'permanent'); } },
  카르마: { on: x => { const [a, d, h] = KARMA[Math.min(9, Math.max(1, leftNow(x))) - 1]; smod(x.self, { ap: -a, dp: -d, hp: -h }); }, end: noop },
  업보: { on: x => { const d = Math.abs(leftNow(x) - x.st(x.self, 'ap')); if (d) smod(x.self, { hp: -d }); }, end: noop },
  클론: { on: noop, end: x => { const u = x.self; if (!x.live(u) || !x.me.back.length || !x.empty(x.me)) return; x.land(x.me); insertAfter(x, u, u.card.id); } },
  불의수호자: { on: noop, end: x => { if (!x.empty(x.me)) return; if (x.B.length <= 2) { newest(x, 'U02957'); return; } const u = newest(x, 'U03665'); if (u) x.bestow([u], '중급강화', 3, null); } },
  하급팡팡: hatchOf('U05659', null), 중급팡팡: hatchOf('U03322', '하급팡팡'), 상급팡팡: hatchOf('U03153', '중급팡팡'),
  데모닉: { on: x => { const u = x.self; u.raceOv = '데몬'; const n = x.B.filter(v => (v.raceOv || x.d(v).race) === '데몬').length; if (n) smod(u, { dp: -n }); }, end: noop },   // 종족은 풀린 뒤에도 데몬
  제물: { on: eat1, end: x => x.vanish([x.self]) },
  침식: { on: noop, end: x => { const u = x.self; u.raceOv = '에카마엘'; x.addT([u], { ap: 1, hp: 1 }, 'permanent'); if (x.handEmpty(x.foe)) x.handTo(u, x.foe); } },
};
