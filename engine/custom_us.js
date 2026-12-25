// 유닛을 소환할 때와 턴이 바뀔 때의 효과 (12-25 원작 대조). custom.js에서 맨 마지막에 덮어씀
export const UNIT = {}, SKIP = {};
const put = (ids, o) => { for (const id of ids.split(' ')) UNIT['U' + id.replace('U', '')] = { ...UNIT['U' + id.replace('U', '')], ...o }; };
const skip = (ids, f) => { for (const id of ids.split(' ')) SKIP['U' + id.replace('U', '')] = f; };
const noop = () => {};
const later = (u, name, t, src) => { u.st = (u.st || []).filter(s => s.name !== name); if (u.st.length >= 3) u.st.shift(); u.st.push({ name, left: t, src, eid: null, n: 0, total: t + 1 }); };   // 다음 소울코스트부터 발동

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
for (const [id, t] of Object.entries(AURA)) if (![4, 23, 25, 30, 31, 32].includes(t)) { skip(id, AURA_ROW); UNIT[id] = { ...UNIT[id], passive: undefined }; }
put('07334 07394 07395 07396 07397 07398 07399 07400 03795', { on_summon: noop, turn_start: noop, on_soul_cost: noop });
import { SG } from './custom_r1.js';
import { setSG } from './aura.js';
setSG(SG);
put('05499', { turn_start: noop }); skip('05499', r => r[0] === 'passive');
put('05499', { passive: undefined });
