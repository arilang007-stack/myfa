// U2 점검 수정. engine/custom.js의 CUSTOM[id]에 키 단위로 덮어씀. 다른 파일을 import하지 않음(도우미 x만 사용)
const sum = a => a.reduce((n, v) => n + v, 0);
const COLORS = ['불', '물', '숲', '금속', '대지', '빛', '암흑'];
// 필드 유닛의 지금 소울(바뀐 소울·NCS 반영)
const soulOf = (x, u) => { const d = x.card(u.card), k = u.soulOv || (u.ncs ? { a: {}, t: d.cost?.t || 0 } : u.card.costOv || d.cost) || { a: {}, t: 0 }; return { a: { ...k.a }, t: k.t + (u.neutralAdd || 0) }; };
const colored = k => sum(Object.values(k.a));
const P = {};
const put = (id, o) => { P[id] = { ...(P[id] || {}), ...o }; };

// ---------- c00 ----------
// 어드바이즈: 속성과 소속이 모두 맞아야 함(대지/헬시리온)
put('U06791', { on_destroy: x => { const d = x.d(x.self), id = x.idOf('아마포붕대', 'I'); if (id && d.at === '대지' && d.aff === '헬시리온') x.addHand(x.me, { id, k: x.S.uid++, made: true }); } });
// 소울이용: 무소울 수도 지금 값(유소울로 바꾼 만큼 줄어듦)
put('U06827', { on_attack: x => { if (x.ap < 1) return; const k = soulOf(x, x.self), n = Math.max(0, k.t - colored(k)); if (n) x.add([x.self], { ap: n }); } });
put('U06829', { on_attack: x => { if (x.ap < 1 || !x.other) return; const k = soulOf(x, x.other), c = colored(k); if (!c || k.t - c <= 0) x.kill([x.other]); } });
// 격노: 방어로 깎인 HP만큼 AP (카드 행 조건을 엔진이 못 읽어 동작 안 함)
put('U06796', { on_damaged: x => { const n = x.fx.hpDmg || 0; if (n) x.add([x.self], { ap: n }); } });
// '상대 유닛'은 전투 상대(적 1번 유닛이 아님)
put('U06832', { on_destroy: x => { if (x.killer?.st?.length) x.kill([x.killer]); } });
const dyingMessage = x => { const k = x.killer; if (!k) return; if (k.lv < x.self.lv) x.kill([k]); else if (k.lv > x.self.lv) x.status([k], '고갈', 3); };
put('U06756', { on_destroy: dyingMessage });
put('U06865', { on_destroy: dyingMessage });
put('U06872', { on_attack: x => { const t = x.other; if (x.ap >= 1 && t?.st?.length) x.set([t], { ap: 0, dp: 0, hp: 1 }); } });
// 연합공격: 같은 연합공격을 가진 다른 아군(복합 기술 표기 포함)
put('U06833', { on_attack: x => { if (x.ap < 1) return; x.fx.bonus += x.A.filter(u => u !== x.self && !u.sealed && !u.noAbility && x.skill(u).split('/').includes('연합공격')).length; } });
// 소울링디펜스: 상대 유닛 + 그 뒤 행동가능 유닛 1,2 (카드 행은 적 1번과 같은 유닛 두 번을 고름)
const soulingDef = x => {
  const c = x.colored(x.self), n = x.up(x.self), s = x.other ? x.other.slot : x.fx.foeSlot;
  if (x.other && c) x.add([x.other], { ap: -c, hp: -c });
  const L = x.B.filter(u => u.slot > s && !u.acted).slice(0, 2);
  if (n) { x.add(L, { ap: -n, hp: -n }); x.slay(L); }
};
for (const id of ['U06851', 'U06853', 'U06854', 'U06855', 'U06857']) put(id, { on_destroy: soulingDef });
// 소울링 상태 5레벨 이상: '유지비 1을 유소울로'는 유지비가 있어야 함
const soulingCost = x => {
  const u = x.self; if (!x.has(u, '소울링')) return;
  const odd = x.me.deck.length % 10 % 2 === 1, k = soulOf(x, u), at = x.d(u).at;
  if (u.lv >= 5) {
    if (odd) { if (x.up(u) <= 0 || !COLORS.includes(at) || k.t <= colored(k)) return; k.a[at] = (k.a[at] || 0) + 1; u.upd = (u.upd || 0) - 1; }
    else { const c = k.a[at] > 0 ? at : Object.keys(k.a).find(c => k.a[c] > 0); if (!c) return; k.a[c]--; u.upd = (u.upd || 0) + 1; }
  } else if (odd) { u.upd = (u.upd || 0) + 1; return; }
  else { if (COLORS.includes(at)) k.a[at] = (k.a[at] || 0) + 1; k.t++; u.lv++; if (u.lvBack != null) u.lvBack++; x.S.log.push({ e: 'level', p: u.owner, slot: u.slot, lv: u.lv }); }
  u.soulOv = k; delete u.neutralAdd;
};
for (const id of ['U06852', 'U06854', 'U06856']) put(id, { on_soul_cost: soulingCost });

// 포비든소울: 일반공격 부여 + 강화능력 제거
const forbidden = x => {
  if (x.stName !== '포비든소울') return false;
  if (x.pureSoul(x.d(x.self).at)) return;
  x.grant([x.self], '일반공격');
  if (!x.self.noAbility) { x.self.noAbility = true; x.S.log.push({ e: 'abilityGone', p: x.self.owner, slot: x.self.slot }); }
};
for (const n of [877, 878, 879, 880, 881, 882]) put('U06' + n, { on_status_start: forbidden });
// 빅슬라임: 포비든소울(능력 제거)이 빠져 있었음
put('U06914', { on_status_start: x => { if (x.stName !== '포비든소울') return false; if (!x.pureSoul(x.d(x.self).at) && !x.self.noAbility) { x.self.noAbility = true; x.S.log.push({ e: 'abilityGone', p: x.self.owner, slot: x.self.slot }); } } });
// 섀도우오라(수호병): 구현 없었음
put('U06899', { shadow: [x => { const t = x.A.find(u => u !== x.self); if (!t) return; if (['메이의수호병', '메사의수호병'].includes(x.d(t).n)) x.addT([t], { ap: 1, hp: 1 }, 'permanent'); else x.morph([t], t.lv % 2 ? '메이의수호병' : '메사의수호병'); }] });
// 적성자: 탈렌티움이 아닌 아이템(이름수 절반 올림) 쪽이 동작하지 않았음
const adept = x => { const it = x.self.item; if (x.ap < 0 || !it) return; const d = x.card(it), n = d.n === '탈렌티움' ? 4 : Math.ceil(x.nlen(d) / 2); x.add([x.self], { ap: n, hp: n }); };
for (const n of [929, 930, 931, 932, 933, 934, 935]) put('U06' + n, { on_attack: adept });
// 핀테일: 처치 시 탈렌티움 장착·일반공격 변경이 동작하지 않았음
put('U06957', { on_kill: x => { const u = x.self, id = x.idOf('탈렌티움', 'I'); if (!x.live(u)) return; if (!u.item) x.equip(u, id); x.grant([u], '일반공격', 'persistent'); } });
// 차원의틈: '상대'는 자신을 파괴한 유닛(적 1번 유닛이 아님)
const rift = x => { const k = x.killer; if (!k || !x.live(k) || k.lv > x.self.lv + 2 || !x.handEmpty(x.S.players[k.owner])) return; x.toHand([k]); x.noTemp(k.card); };
for (const id of ['U06990', 'U06992', 'U06994', 'U06996', 'U06998', 'U07000', 'U07002']) put(id, { on_destroy: rift });
// 카드 글의 아이템 설명(+N)이 유닛 상시 행으로도 들어가 아이템 수치가 두 번 더해짐: 유닛 쪽 상시 행을 건너뜀(engine.patch 필요)
const itemDesc = r => r[0] === 'passive' && /장착/.test(r[1]) && /^modify_(stats|coin)$/.test(r[3]);
put('U06957', { skipRow: itemDesc });
for (const n of [974, 975, 976, 978, 979, 980]) put('U06' + n, { skipRow: itemDesc });
for (const n of ['U06543', 'U06544', 'U06545', 'U06546', 'U06547', 'U06548', 'U06549']) put(n, { skipRow: itemDesc });   // 탈렌티움 능력치는 아이템이 줌(두 번 적용되던 것)
for (const n of ['U05715', 'U07146']) put(n, { skipRow: r => r[0] === 'on_defend' });   // 증오확산은 skills_o.js MID가 두 대상을 모두 처리

// ---------- c02 ----------
// 선택지원: 증폭 상태의 AP+4/HP+3이 적용되지 않거나 첫 전투에 빠짐
const amp = {
  on_summon: x => x.status([x.self], x.attacking() ? '공격증폭' : '체력증폭', 2),
  on_status_start: x => { if (x.stName === '공격증폭') x.add([x.self], { ap: 4 }); else if (x.stName === '체력증폭') x.add([x.self], { hp: 3 }); else return false; },
};
for (const n of [58, 59, 60, 64]) put('U070' + n, amp);
// 차원붕괴: 레벨 영구 변경이 아님(※ 문장)
put('U07041', { on_kill: x => {
  const h = x.me.hand[0]; if (!h) return;
  const d = x.card(h), lv = h.lvOv ?? d.lv ?? 0; if (lv < 1) return;
  const T = lv <= 2 ? { 암흑: '스컬다이노', 불: '마그마드래곤', 물: '판타즈믹켈피', 숲: '레전드비스트', 금속: '메탈브레이커', 대지: '가루다', 빛: '선더유니콘', 무: '소울비스트' }
    : { 암흑: '타무흐라트', 불: '크롬크루아흐', 물: '흐레스벨그', 숲: '아르케이어스', 금속: '다이에나', 대지: '도스마누스', 빛: '엘리자벳골드', 무: '황혼의관찰자' };
  const id = x.idOf(T[d.at] || T.무, 'U'); if (!id) return;
  const c = x.cardAt(id, lv); delete c.lvPerm; const k0 = h.costOv || d.cost || { a: {}, t: lv }; c.costOv = { a: { ...k0.a }, t: k0.t }; x.setHandUp(c, d.t === 'U' ? x.hd(h).up ?? d.up ?? 0 : Math.max(0, k0.t - Object.values(k0.a || {}).reduce((a, b) => a + b, 0)));   /* 유닛이면 그 유닛의 유지비(원작) */ x.me.grave.push(h); x.setHand(x.me, 0, c);
} });
put('U07048', { on_attack: x => { if (x.ap < 1) return; const n = x.A.filter(u => u !== x.self && !u.noAbility && !u.sealed && x.skill(u).split('/').includes('연합방어')).length; if (n) x.add([x.self], { hp: n }); } });
// 공격흡수: 상대 AP 감소는 AP 1 이상 공격일 때만(기본룰 ③)
for (const id of ['U07095', 'U07099']) put(id, { on_attack: x => { const o = x.other; if (!o) return; if (x.ap >= 1) x.drain(o, 'ap'); if (o.lv < x.self.lv) x.addT([x.self], { ap: 1 }, 'permanent'); } });
// 아이템 설명 행의 이중 적용
for (const id of ['U07070', 'U07124']) put(id, { skipRow: itemDesc });
// 탈렌적성자: 아이템 없이 +3이 붙고, 공격기술이 '적성자'로 바뀌지 않았음
put('U07160', {
  skipRow: r => r[0] === 'passive' && r[2] === 'equipped_unit',
  on_kill: x => { const u = x.self; if (!x.live(u)) return; if (!u.item) x.equip(u, x.idOf('탈렌티움', 'I')); const f = () => { if (x.live(u) && u.gsk?.name !== '일반공격' && !u.sealed) x.grantOwn([u], '적성자', true, Infinity); }; if (x.fx) x.fx.last = f; else f(); },   // 상대 방어기술이 일반공격으로 바꿨으면 그대로(원작)
  skills: { 적성자: { on_attack: adept } },
});
// 전의상실: ▲ 기호가 있는 적의 ▲만 제거(카드 행은 적 1번의 ▼★▲ 전부)
const demoralize = x => { const u = x.B.find(u => ['ap', 'dp', 'hp'].some(k => x.symOf(u, k) === '▲')); if (u) for (const k of ['ap', 'dp', 'hp']) { u.mods = u.mods.filter(m => !(m.s === 'sym:' + k && m.sym === '▲')); u.mods.push({ s: 'symrm:' + k, syms: ['▲'], until: 'perm' }); } };
for (const n of [163, 164, 165, 166, 167, 168, 169]) put('U07' + n, { shadow: [demoralize] });
// 신앙의힘: 소속 표기는 '크룩스교국'
for (const id of ['U07172', 'U07174']) put(id, { on_destroy: x => {
  const k = x.killer; if (!k || !x.live(k)) return;
  x.status([k], '중급망각', 2);
  const L = [...x.hand(x.me).filter(d => d.t === 'U'), ...x.A.filter(u => u !== x.self).map(x.d)];
  if (L.every(d => d.aff === '크룩스교국')) { k.affOv = '다크로어'; k.card.affOv = '다크로어'; }
} });

// ---------- c03 ----------
// 아티팩트: 아이템 설명(+1/0/+1)이 아이템 없이도 붙음
for (const id of ['U07189', 'U07190', 'U07193']) put(id, { skipRow: r => r[0] === 'passive' && r[2] === 'equipped_unit' });
// 점령의깃발: 유지비 증가가 빠짐. 히어로 소환의 레벨 감소는 소환 비용도 감소
const LANDS = { U07203: '블랙', U07204: '레드', U07205: '블루', U07206: '그린', U07207: '실버', U07208: '브라운', U07209: '골드' };
const LAND_AT = { U07203: '암흑', U07204: '불', U07205: '물', U07206: '숲', U07207: '금속', U07208: '대지', U07209: '빛' };
for (const id of Object.keys(LANDS)) put(id, {
  on_defend: x => { const h = x.me.hero?.find(h => h.n === LANDS[id] + '랜드'); if (!h || h.c < 2) return; h.c -= 2; x.S.log.push({ e: 'heroPoint', p: x.me.i, name: h.n, c: h.c }); x.self.upd = (x.self.upd || 0) + 1; x.addT([x.self], { ap: 3, hp: 3 }, 'permanent'); },
  hero: x => {
    if (x.me.field.every(Boolean)) return;   // 자리가 없으면 레벨도 줄지 않음(원작)
    x.summonAt(id, 'empty');
    const c = x.me.hand.find(c => c && x.card(c).at === LAND_AT[id] && (c.lvOv ?? x.card(c).lv) >= 4); if (!c) return;
    const k = c.costOv || x.card(c).cost || { a: {}, t: 0 }, cost = { a: { ...k.a }, t: k.t };   // 비용이 없는 카드도 있음
    if (cost.t > sum(Object.values(cost.a))) cost.t--; else { const a = Object.keys(cost.a).find(a => cost.a[a] > 0); if (a) { cost.a[a]--; cost.t--; } }
    c.lvOv = (c.lvOv ?? x.card(c).lv) - 1; c.lvPerm = true; c.costOv = cost;
  },
});
// 저주받은단검 설명 행이 아이템과 이중 적용
for (const id of ['U07224', 'U07226', 'U07228', 'U07230']) put(id, { skipRow: itemDesc });
// 포비든소울의 '강화능력 제거' 누락(거인제압 계열)
for (const n of [231, 232, 233, 234, 235, 236, 237]) put('U07' + n, { on_status_start: x => {
  if (x.stName === '동사') { const d = x.card(x.self.card), k = soulOf(x, x.self); if (k.t > 1 && x.self.lv > 1) { const c = Object.keys(k.a).find(c => k.a[c] > 0); if (c) k.a[c]--; k.t--; x.self.lv--; x.self.soulOv = k; delete x.self.neutralAdd; } x.self.upd = (x.self.upd || 0) + 1; x.add([x.self], { ap: -2 }); return; }
  return forbidden(x);
} });
// 태양광휘부여: 핸드에서 소환하면 적 전체에 태양광휘(구현 없었음)
put('U07285', { on_summon: x => x.status(x.B, '태양광휘', 3) });
// 여왕엘류이드 섀도우오라(변화): 구현 없었음
put('U07281', { shadow: [x => {
  const m = x.me.field.find(m => m && m.kind === 'M'); if (!m) return; x.kill([m]);
  const t = [...x.B].sort((a, b) => b.lv - a.lv)[0]; if (t) x.status([t], '변이', 1);
  x.morphTo(x.self, 'U08174');
}] });
// 리제너레이션 증가분 추가데미지는 해석 질문. 블러드 회복 이중 적용(행 + atkHit)
put('U07328', { atkHit: () => {} });
// 트레져헌팅 상태 해제 소환이 빠짐
const hunt = x => { if (x.stName !== '트레져헌팅') return false; const L = ['시온', '시엔', '디아스', '프레야스타크', '탐험왕']; x.make(L[Math.floor(x.S.rng.next() * L.length)], 'last', 1, false); };
for (const id of ['U07320', 'U07323', 'U07327']) put(id, { on_status_end: hunt });

// ---------- c04 ----------
for (const id of ['U07333']) put(id, { on_status_end: hunt });
// 장착 아이템 설명 행의 이중 적용(눈물꽃·무도회가면·미라쥐젬·레바테인)
for (const id of ['U07346', 'U07347', 'U07349', 'U07350', 'U07351']) put(id, { skipRow: itemDesc });
// 소울링(07361 계열): 유소울 증가에 레벨 상승이 빠짐, 디펜스 대상 오류
for (const n of [361, 362, 363, 364, 365, 366, 367]) put('U07' + n, { on_soul_cost: soulingCost, on_destroy: soulingDef });
// 하급중독공격: 상대에게 상태가 있으면 공방체 -1 쪽이 없었음
put('U07371', { on_attack: x => { if (x.ap >= 1 && x.other) x.fx.a2had = !!x.other.st?.length; }, atkHit: x => { const t = x.other; if (x.ap < 1 || !t || x.fx.a2had === undefined || !x.live(t)) return; if (x.fx.a2had) x.add([t], x.fx.through ? { ap: -1, dp: -1, hp: -1 } : { ap: -1, dp: -1 }); else x.status([t], '하급중독', 2); } });
// 로페츤·바람의여왕: 포비든소울, 섀도우오라(세력)
const faction = (name, lv) => x => {
  const i = x.me.hand.findIndex(c => c && !['무', '없음'].includes(x.card(c).at)), id = x.idOf(name, 'M'); if (i < 0 || !id) return;
  x.setHand(x.me, i, Object.assign(x.cardAt(id, lv, true), { lvPerm: true, atOv: x.d(x.self).at, costOv: { a: {}, t: lv } })); x.self.shGone = [0, 1];
};
// 섀도우는 남는다(글: 일반공격 부여, 강화능력 제거. 형제 카드 07422 등과 같게)
const forbidKeep = x => {
  if (x.stName !== '포비든소울') return false;
  const u = x.self, bad = !x.pureSoul(u.atOv || x.d(u).at); u.forbidden = bad;
  if (!bad) { if (u.gsk?.forbid) u.gsk = null; return; }
  u.card.noEnh = true; x.grant([u], '일반공격', 'permanent'); if (u.gsk) u.gsk.forbid = true;
};
put('U07425', { on_status_start: forbidKeep, shadow: [faction('사령관의부재', 2)] });
put('U07427', { on_status_start: forbidKeep, shadow: [faction('리절렉션', 3)] });
// 네임드파워: 상태 발동·해제 효과가 빠짐
const LORD = { 암흑: '로드메로웰리', 불: '로드파휴비트', 물: '로드시아나크', 숲: '로드웨이그피', 금속: '로드세베리프', 대지: '로드다위로알', 빛: '로드아리베프' };
for (const n of [465, 466, 467, 469, 470, 471]) put('U07' + n, {
  on_status_start: x => { if (x.stName !== '네임드파워') return false; const n = Math.floor(x.len(x.self) / 2); if (n) x.add([x.self], { hp: n }); },
  on_status_end: x => { if (x.stName !== '네임드파워') return false; const name = LORD[x.d(x.self).at]; if (!name) return; x.self.nameOv = name; const n = Math.floor(name.length / 2); if (n) x.addT([x.self], { ap: n, hp: n }, 'permanent'); },
});

// ---------- c05 ----------
// 드래곤브레스: 용의숨결의 기술봉쇄가 빠짐 + 종족소속변경 섀도우 일부 카드 누락
const breathLock = x => { if (x.ap >= 1 && x.self.item && x.card(x.self.item).n === '용의숨결' && x.other && x.other.sealed !== 'perm') x.other.sealed = 'turn'; };
const raceShift = x => { const h = x.me.hand.find(h => h && x.card(h).t === 'U'); if (!h) return; const d = x.card(h); x.self.raceOv = h.raceOv || d.race; x.self.affOv = h.affOv || d.aff; };
for (const n of [514, 515, 516, 517, 518, 519, 520]) put('U07' + n, { atkSeal: breathLock });
for (const n of [514, 516, 518, 519, 520]) put('U07' + n, { shadow: [raceShift] });
// 드래곤메모리: 1~2킬의 용의심장은 1레벨
for (const n of [521, 522, 523, 524, 525, 526, 527]) put('U07' + n, { atkKill: x => { const c = x.me.hand[0]; if (c && (x.self.kills || 0) <= 2 && x.card(c).n === '용의심장') x.setHand(x.me, 0, x.cardAt(c.id, 1, true)); } });
// 신령: ●●레벨(속성 유소울 2)로 생성
const DIVINE = { 암흑: '견야차', 불: '아그니', 물: '북해빙병', 숲: '팬더', 금속: '보라매', 대지: '몽식맥', 빛: '선학' };
for (const n of [543, 544, 545, 546, 547, 548, 549]) put('U07' + n, { on_destroy: x => {   // 어느 것이든 유소울 2(유지비 0)로 나옴(원작)
  const n = DIVINE[x.d(x.self).at], old = new Set(x.me.field); if (!n) return;
  x.make(n, 'last', 1); const u = x.me.field.find(u => u?.kind === 'U' && !old.has(u)); if (u) x.paint(u, 2, true);
} });
// 슬픈자의영광: 파괴될 때 두 장 모두 필드 맨 뒤에 소환(죽는 자리도 찬 것으로 셈, 원작)
put('U07980', { skipRow: r => r[0] === 'on_destroy' && r[3] === 'create_card', on_destroy: x => { for (const id of ['U02108', 'U05379']) x.putAt(x.me, 99, id); const h = x.me.hand.findIndex(c => c && x.card(c).t !== 'L'); if (h >= 0) { x.me.grave.push(x.me.hand[h]); x.setHand(x.me, h, x.cardAt('L00038', 0, true)); } } });
// 각인의결계에는 '상대 유닛 파괴'가 없음(그 글은 리벤지히트가 주는 리벤지의 설명, 원작)
put('U08311', { skipRow: r => r[0] === 'on_destroy' && r[3] === 'destroy' });
// 봉인: 상대 필드가 꽉 차 있으면(5장) 맨 뒤로 옮기지 않고 행동불능도 안 됨(원작)
for (let n = 8657; n <= 8663; n++) put('U0' + n, { skipRow: r => r[0] === 'on_destroy', on_destroy: x => {
  const k = x.killer; if (!k || !x.live(k) || k.lv > x.self.lv) return;
  const perm = (s, v) => k.mods.push({ s, set: v, until: 'perm', src: x.self.card.id }); perm('ap', 0); perm('dp', 0);
  x.status([k], '중급열사', 3); if (x.live(k) && x.foe.field.filter(Boolean).length < x.foe.field.length) { x.toBack([k]); k.acted = true; }
} });
// 메모리얼: 공격한 유닛이 첫째, 나머지 중 맨 뒤가 둘째(공격한 유닛뿐이면 두 번)
put('U05032', { skipRow: r => r[0] === 'on_destroy', on_destroy: x => {
  const n = [...x.me.hand, ...x.foe.hand].filter(Boolean).length, k = x.killer; if (!n || !k) return;
  const l = x.B.filter(u => u !== k).at(-1) || k; for (const u of [k, l]) if (x.live(u)) x.add([u], { ap: -n, hp: -n });
} });
// 질서: 상대 유닛은 감소 대상에서 제외
put('U07564', { on_attack: x => { x.add(x.A, { ap: 2, hp: 1 }); x.add(x.B.filter(u => u !== x.other), { ap: -1, hp: -1 }); } });
// 랜드커넥트 상태(즉시 해제)가 발동하지 않음
const hasDefSkill = (x, u) => !!u.xsk?.length || (u.gsk && !u.gsk.atk) || (x.S.effects[u.card.id] || []).some(r => ['on_defend', 'on_damaged', 'on_destroy'].includes(r[0]));
for (const n of [650, 651, 652, 654, 655, 656]) put('U07' + n, { on_summon: x => x.addOwn(x.A.filter(u => u !== x.self && !hasDefSkill(x, u)), '랜드커넥션') });

// ---------- c06 ----------
// 그로잉: 공통 상태 표와 직접 코드가 둘 다 성장시켜 2배
for (const id of ['U07946', 'U07950']) put(id, { on_soul_cost: () => {} });
// 컨센트레이트: 백필드 유소울이 1~2색이면 데스(해제시 소멸). 직접 코드가 반대 조건 + 소멸 차단
put('U07766', { on_summon: x => { const k = x.attrKinds(); if (k === 1 || k === 2) x.status([x.self], '데스', 1); }, on_status_end: () => false });
// 죽음의손짓: '적 소각장 1레벨 유닛 중 맨 위'
put('U07907', { on_kill: x => {
  if (!x.foe.hand.some(h => h && ['L', 'U'].includes(x.card(h).t) && (x.card(h).t === 'L' || (h.lvOv ?? x.card(h).lv) === 1))) return;   // 버릴 카드가 없으면 소환도 안 함(원작)
  const i = x.foe.grave.findLastIndex(c => x.card(c).t === 'U' && x.card(c).lv === 1);   // 방금 버린 카드는 대상이 아님
  x.discard(x.foe, d => d.t === 'L' || (d.t === 'U' && d.lv === 1)); if (i < 0) return;
  const before = new Set(x.me.field); x.make(x.card(x.foe.grave[i]).n, 'next', 1, false, x.me.i, x.foe.grave[i].id);
  if (x.me.field.some(u => u && !before.has(u))) x.foe.grave.splice(i, 1);
} });
// 응축 유닛 섀도우(힘의집중): 제거한 상태가 이미 준 효과는 남아야 함
const addLibSkill = (x, u, name) => { x.grant([u], name); if (u.gsk?.name === name) u.gsk.rows = [...(x.S.effects[u.card.id] || []).filter(r => ['on_attack', 'on_kill'].includes(r[0]) && !(r[7] || '').includes('G')), ...u.gsk.rows]; };
const apRise = x => { const u = x.self; u.mods = u.mods.filter(m => m.s !== 'sym:ap'); u.mods.push({ s: 'sym:ap', sym: '▲', v: x.st(u, 'ap'), until: 'turn' }); addLibSkill(x, u, '기술봉쇄'); };
const focus = x => { const u = x.self, n = (u.st || []).filter(s => s.name !== '응축').length; if (!n) return; u.st = u.st.filter(s => s.name === '응축'); x.add([u], { ap: n, hp: n }); };
for (const n of [790, 791, 792, 793, 794, 795, 796]) put('U07' + n, { shadow: [apRise, focus] });

// ---------- c07 ----------
// 소환되는 아츠카에삭은 ●○(2레벨)
// 헬파이어·적장목베기는 행동불능으로 소환
put('U07975', { on_kill: x => x.make('헬파이어', 'last', 1, true) });
for (const n of [39, 40, 41, 42, 43, 44, 45]) put('U080' + n, { on_destroy: x => x.make('적장목베기', 'last', 1, true) });

// ---------- c08 ----------
// 용의위압: 일부 카드는 발동 자체가 없었고(06·08·10), 05·09는 효과 소환에도 발동
const overawe = x => {
  if (!x.fromHand) return;
  const u = x.self, k = u.soulOv || u.card.costOv || x.d(u).cost || { a: {}, t: 0 }, col = Object.values(k.a || {}).reduce((a, b) => a + b, 0), neu = Math.max(0, k.t - col);
  for (const e of x.B) if (e.lv <= Math.floor(u.lv / 2)) { x.grant([e], '일반공격'); if (e.gsk) e.gsk.solo = true; }
  if (col) x.add(x.B.filter(e => e.lv <= neu), { ap: -col, dp: -col });
};
for (const n of ['105', '106', '108', '109', '110']) put('U08' + n, { on_summon: overawe });
const unitInHand2 = x => x.me.hand.find(h => h && x.card(h).t === 'U');
for (const n of ['106', '108', '110']) put('U08' + n, { shadow: [x => { const h = unitInHand2(x); if (!h) return; const d = x.card(h); x.self.raceOv = h.raceOv || d.race; x.self.affOv = h.affOv || d.aff; }] });
// '핸드에서 필드로 소환될 때'만 발동해야 하는 효과가 효과 소환에도 발동
for (const n of [192, 193, 194, 195, 196, 197, 198]) put('U08' + n, { on_summon: x => { if (x.fromHand) x.discard(x.me, d => d.t === 'M'); } });
const chainHand = x => {
  if (!x.fromHand) return;
  const k = soulOf(x, x.self), col = Object.values(k.a).reduce((a, b) => a + b, 0), up = x.up(x.self);
  const find = lv => x.me.grave.findLastIndex(c => x.card(c).t === 'U' && x.card(c).lv === lv);
  let i = find(col);
  if (i >= 0 && x.me.field.some(v => !v)) { const [c] = x.me.grave.splice(i, 1); if (!x.summonAt(c.id, 'empty')) x.me.grave.push(c); }
  i = find(up);
  if (i >= 0 && x.handEmpty(x.me) > 0) { const [c] = x.me.grave.splice(i, 1); x.addHand(x.me, c); }
};
for (const n of [199, 200, 201, 202, 203, 205]) put('U08' + n, { on_summon: chainHand });
put('U08207', { on_summon: x => { if (x.fromHand) x.make('산타의방문', 'empty', 1); } });
for (const n of [215, 216, 217, 218, 219, 220, 221]) put('U08' + n, { on_summon: x => {
  if (!x.fromHand) return;
  const c = x.me.hand[0], up = x.up(x.self);
  if (!c || x.card(c).t !== 'U' || (c.lvOv ?? x.card(c).lv) > up) return;
  const u = x.summonAt(c.id, 'empty'); if (!u) return;
  x.me.hand[0] = null; x.add([u], { ap: up });
} });
put('U08222', { on_summon: x => {
  const t = x.B.at(-1); if (!x.fromHand || !t) return;
  const n = x.cloneOn(x.self, t); if (!n?.item) return;   // 능력치·코인·상태·아이템까지 그대로. 단 따라온 아이템의 능력치는 그 턴에는 안 붙음(원작)
  const K = ['ap', 'dp', 'hp'], v = K.map(k => x.raw(n, k)), M0 = n.mods, id = n.item.id; n.mods = M0.filter(m => m.src !== id); const w = K.map(k => x.raw(n, k)); n.mods = M0;
  const d = {}; K.forEach((k, i) => { if (v[i] !== w[i]) d[k] = w[i] - v[i]; }); if (Object.keys(d).length) x.add([n], d);
} });
// 크루콜링: 핸드 카드가 옮겨갈 때 장착 아이템·부여 기술·레벨이 사라짐
put('U08176', { on_destroy: x => {
  const h = x.me.hand[0]; if (!h) return; const d = x.card(h), lv = h.lvOv ?? d.lv;
  if (d.t !== 'U' || (h.affOv ?? d.aff) !== x.d(x.self).aff || lv > x.self.lv) return;
  const before = new Set(x.me.field); x.make(d.n, 'next', 1, false, x.me.i, h.id);
  const u = x.me.field.find(v => v && !before.has(v)); if (!u) { x.me.hand[0] = null; return; }   // 자리가 없으면 핸드 카드만 사라짐(원작)
  x.me.hand[0] = null; u.card = h; u.lv = lv; if (h.lvOv != null && !h.lvPerm) u.lvBack = d.lv || 0;
  for (const m of h.hm || []) u.mods.push({ s: m.s, ...(m.set != null ? { set: m.set } : { d: m.d }), until: m.perm ? 'perm' : 'turn', src: 'hand' });
  if (h.gsk) u.gsk = { ...h.gsk };
  if (h.gear) x.equip(u, h.gear);
} });
// 여왕엘류이드(불안정한힘): 섀도우 미구현(환상은 능력 데이터 없음)
put('U08174', { shadow: [x => {
  const m = x.me.field.find(m => m && m.kind === 'M'); if (!m) return; x.kill([m]);
  const t = [...x.B].sort((a, b) => b.lv - a.lv)[0]; if (t) x.status([t], '하급불안정', 1);
}] });

// ---------- c09 ----------
// 동조의주술·카오스스카이·고백준비·영혼지배: '핸드에서 필드로 소환될 때'만
for (const n of [230, 231, 232, 233, 234, 235, 236]) put('U08' + n, { on_summon: x => { if (!x.fromHand) return; const h = x.me.hand.find(h => h && x.card(h).t === 'U'); if (!h) return; const d = x.card(h); x.self.raceOv = h.raceOv || d.race; x.self.affOv = h.affOv ?? d.aff; } });
put('U08259', { on_summon: x => { if (x.fromHand) x.make('수줍은고백', 'empty', 1); } });
for (const n of [278, 279, 280, 281, 282, 283, 284]) put('U08' + n, { on_summon: x => { if (x.fromHand && x.pureSoul(x.d(x.self).at)) x.make('시스카이', 'empty', 1); } });
for (const n of [306, 307, 308, 309, 310, 311, 313, 314]) put('U08' + n, { on_summon: x => { if (x.fromHand) x.status(x.B, '영혼각인', 1); } });
// 전의상실: '▲ 기호가 있는' 유닛을 골라야 함(맨 앞 유닛 고정이 아님)
const hasUp = u => u && u.kind === 'U' && (Object.values({ ...u.sym, ...u.synSym }).includes('▲') || u.mods.some(m => m.s.startsWith('sym:') && m.sym === '▲'));
for (const n of [230, 231, 232, 233, 234, 235, 236]) put('U08' + n, { shadow: [x => { const u = x.B.find(hasUp); if (!u) return; for (const k of ['ap', 'dp', 'hp']) { u.mods = u.mods.filter(m => !(m.s === 'sym:' + k && m.sym === '▲')); u.mods.push({ s: 'symrm:' + k, syms: ['▲'], until: 'perm' }); } }] });
// 환상제거(공격) 미동작
put('U08255', { on_attack: x => { const t = x.other; if (x.ap < 1 || !t || !t.st?.length) return; t.st = []; } });
// 네 군주: 핸드에서 소환한 순간, 자신을 뺀 같은 소속 아군 유닛에게 영구로(원작. 카드 글에는 없음)
for (const [id, aff, v] of [['U05836', '위나라', { ap: 1, dp: -1, hp: 1 }], ['U05837', '촉나라', { hp: 1 }], ['U05838', '오나라', { ap: 1 }], ['U05839', '군웅', { dp: 1 }]])
  put(id, { on_summon: x => { if (!x.fromHand) return; const L = x.A.filter(u => u !== x.self && x.d(u).aff === aff); if (L.length) x.addT(L, v, 'permanent'); } });
// 유년의기억: 적 최고레벨 유닛의 기술·섀도우 삭제 + 삭제 수만큼 공체 감소 (+ 08337의 종족소속 섀도우)
const childhood = x => {
  if (!x.fromHand || !x.B.length) return;
  const top = Math.max(...x.B.map(u => u.lv));
  for (const u of x.B.filter(u => u.lv === top)) {
    if (u.noAbility) continue;
    const n = String(x.card(u.card).sk || '').split(/[\/ ]+/).filter(s => s && !['일반공격', '일반방어', '없음'].includes(s)).length + (x.S.ab?.[u.card.id]?.sh?.length || 0);
    u.noAbility = true; u.gsk = null; u.xsk = [];
    if (n) x.addT([u], { ap: -n, hp: -n }, 'permanent');
  }
};
for (const id of ['U08337', 'U08339']) put(id, { on_summon: childhood });
put('U08337', { shadow: [x => { const h = x.me.hand.find(h => h && x.card(h).t === 'U'); if (!h) return; const d = x.card(h); x.self.raceOv = h.raceOv || d.race; x.self.affOv = h.affOv || d.aff; x.add([x.self], { ap: 1, hp: 1 }); }] });

// ---------- c10 ----------
// 전략파악: 핸드 소환 때만
const scanHand = x => {
  if (!x.fromHand) return;
  const n = t => x.foe.hand.filter(c => c && t.includes(x.card(c).t)).length, a = n(['L', 'M']), d = n(['I']), h = n(['U', 'E']);
  if (a || d || h) x.addT([x.self], { ap: a, dp: d, hp: h }, 'permanent');
};
for (const i of [345, 346, 347, 348, 349, 350]) put('U08' + i, { on_summon: scanHand });
// 주문제압: 상대가 '마법 능력' 유닛이면 공격 후 AP·DP 0, HP 1 (직접 코드는 마법 카드를 파괴)
put('U08346', { on_attack: () => {}, atkHit: x => { const t = x.other; if (x.ap >= 1 && t?.kind === 'U' && x.eq(t, '마법') && x.live(t)) x.set([t], { ap: 0, dp: 0, hp: 1 }); } });
// 켄드리와인드: 핸드 소환 때만
const rewind = x => {
  if (!x.fromHand) return;
  const e = x.empty(x.me), want = e >= 3 ? ['U', 'I', 'M'] : e === 2 ? ['U', 'I'] : e === 1 ? ['U'] : [];
  let n = 0;
  for (const t of want) {
    if (x.handEmpty(x.me) < 1) break;
    const i = x.me.grave.findLastIndex(c => c !== x.self.card && x.card(c).t === t && (x.card(c).dp || 0) <= 100);
    if (i < 0) continue;
    const [c] = x.me.grave.splice(i, 1); x.addHand(x.me, c); n++;
  }
  if (n) { x.add([x.self], { ap: -n, hp: -n }); x.me.nextSoul.t -= n; }
};
for (let i = 470; i <= 476; i++) put('U08' + i, { on_summon: rewind });
// 차원교차: 핸드 소환 때만
put('U08514', { on_summon: x => {
  if (!x.fromHand) return;
  const a = {}; for (const L of x.me.back) for (const [k, v] of Object.entries(x.card(L).prod?.a || {})) a[k] = (a[k] || 0) + v;
  const e = Object.entries(a).filter(([, v]) => v > 0), c = x.foe.hand[0], L = x.me.back[0];
  if (e.length <= 1 && c && L && !(e.length && x.card(c).at === e[0][0])) x.foe.hand[0] = { id: L.id, k: x.S.uid++, made: true };
} });
// 마인유니언: 핸드 유닛에 장착된 드릴·클리어키도 셈
put('U08453', { on_defend: x => { const K = ['드릴', '클리어키']; x.fx.reduce += x.me.hand.filter(h => h && (K.includes(x.card(h).n) || (h.gear && K.includes(x.S.cards[h.gear].n)))).length; } });
// 드릴/망가진드릴 장착 효과 이중 적용
for (let i = 439; i <= 445; i++) put('U08' + i, { skipRow: itemDesc });
// 풀제네레이트 미구현(직접 코드가 다른 카드 것이었음)
put('U08416', { on_summon: x => {
  if (!x.fromHand || !x.A.length) return;
  const L = [...x.A].sort((a, b) => a.lv - b.lv);
  const rows = (x.S.effects.U07306 || []).filter(r => r[0] === 'on_attack');
  for (const u of new Set([L[0], L.find(u => u.lv === L.at(-1).lv)])) u.gsk = { name: '리제너레이션', rows, atk: true, left: Infinity, src: null };
} });
// 챕터 오라 누락(컨슘·예측공격 챕터 카드)
const CHAPTER = [[3796, 3919], [3926, 4350], [4358, 5563], [5571, 5814], [5868, 6126], [6163, 6659], [6663, 6689], [6691, 7160], [7163, 7200], [7202, 7238], [7271, 7301], [7304, 7350], [7352, 7450], [7465, 7527], [7564, 7754], [7756, 7981], [7983, 8028], [8030, 8486], [8495, 8608], [8610, 8632], [8640, 8640], [8642, 8673]];
const isChapter = id => { const n = +id.slice(1); return id[0] === 'U' && CHAPTER.some(([a, b]) => n >= a && n <= b); };
const chapterAura = a => {
  const L = a.field().filter(t => t !== a.self && isChapter(t.card.id)); if (!L.length) return;
  const [ap, hp] = [[1, 0], [1, 1], [2, 1], [2, 2]][Math.min(4, L.length) - 1];
  for (const t of L) a.add({ ap, hp }, t);
};
for (const id of ['U08497', 'U08501']) put(id, { passive: chapterAura });
// 연합공격 추가데미지 / 분기공격이 빠짐
put('U08498', { on_attack: x => { if (x.ap >= 1) x.fx.bonus += x.A.filter(u => u !== x.self && !u.noAbility && (x.S.effects[u.card.id] || []).some(r => r[0] === 'on_attack' && r[3] === 'add_bonus_damage' && r[4].includes('동일'))).length; } });
put('U08500', { on_attack: x => { if (x.ap >= 1 && x.other && x.raw(x.other, 'dp') >= 1) x.add([x.self], { ap: 2, hp: 1 }); } });

// ---------- c11 ----------
// 전력봉인이 거는 중급열사의 상태 효과가 08658·08662에는 없었음
for (const id of ['U08658', 'U08662']) put(id, { on_status_start: x => {
  if (x.stName !== '중급열사') return false;
  const u = x.self, k = soulOf(x, u);
  if (k.t > 1 && u.lv > 1) { const c = Object.keys(k.a).find(c => k.a[c] > 0); if (c) k.a[c]--; k.t--; u.lv--; u.soulOv = k; delete u.neutralAdd; }
  u.upd = (u.upd || 0) + 1; x.add([u], { dp: -1 });
} });
// '핸드에서 필드로 소환될 때' 상태 부여(카드 행은 효과 소환에도 부여)
put('U08206', { on_summon: x => { if (x.fromHand) x.status([x.self], '켄드제압', 3); } });
put('U08524', { on_summon: x => { if (x.fromHand) x.status([x.self], '끔찍한포식', 1); } });
for (let i = 664; i <= 670; i++) put('U08' + i, { on_summon: x => { if (x.fromHand) x.status([x.self], '계승준비', 5); } });
put('U07285', { on_summon: x => { if (x.fromHand) x.status(x.B, '태양광휘', 3); } });
// ---------- 12-25 밤: 원작 방어기술 코드와 맞춤 ----------
// 핫윈드: 적 핸드의 첫 마법·인첸트 카드 레벨과 그 카드 속성 소울 +2(영구)
for (const n of ['U04259', 'U04260', 'U04261', 'U04262', 'U04263', 'U04264', 'U04265']) put(n, { on_destroy: x => {
  const h = x.foe.hand.find(c => c && ['M', 'E'].includes(x.card(c).t)); if (!h) return;
  const d = x.card(h), q = h.costOv || d.cost || { a: {}, t: d.lv || 0 }, at = d.at; h.costOv = { a: at === '없음' ? { ...q.a } : { ...q.a, [at]: (q.a[at] || 0) + 2 }, t: q.t + 2 };
  h.lvOv = Math.min(10, (h.lvOv ?? d.lv) + 2); h.lvPerm = true;
} });
// 기술차단: 파괴한 유닛이 먼저, 그다음 앞에서부터(원작의 '유닛 1, 2' 차례)
for (const n of [...Array.from({ length: 7 }, (_, i) => 'U0' + (6532 + i)), ...Array.from({ length: 7 }, (_, i) => 'U0' + (6572 + i)), 'U06795', 'U07049', 'U08576']) put(n, { on_destroy: x => {
  const k = x.killer; x.status([...(k && x.B.includes(k) ? [k] : []), ...x.B.filter(u => u !== k)].slice(0, 2), '중급망각', 2);
} });
// 힘의계승: 자신보다 레벨이 낮은 아군을 앞에서부터 2명
for (let n = 8470; n <= 8476; n++) put('U0' + n, { on_destroy: x => x.addT(x.A.filter(u => u !== x.self && u.lv < x.self.lv).slice(0, 2), { ap: 2, hp: 2 }, 'permanent') });
// 악마의할로윈: 소각장 맨 위 아이템을 소각하고, 덱포인트가 가장 높은 적(자신을 파괴한 유닛은 빼고, 원작)
put('U07671', { on_destroy: x => {
  if (!x.burn(x.me, d => d.t === 'I', 1)) return;
  const t = x.B.filter(u => u !== x.killer && u !== x.other).reduce((m, u) => !m || (x.d(u).dp || 0) > (x.d(m).dp || 0) ? u : m, null); if (!t) return;
  t.st = []; x.status([t], '상급중독', 1); x.statusQuiet(t, '변이', 3);   // 변이는 다음 소울코스트부터 발동(원작)
} });

export default P;
// ---------- 1-1: 방어 기술 100판 비교에서 나온 것 ----------
const fullOf = P => P.field.filter(Boolean).length >= P.field.length;   // 쓰러지는 유닛도 아직 한 칸을 차지함(원작)
// 펭귄탈출: 쓰러지는 유닛까지 쳐서 필드가 꽉 차면 더 안 나옴
put('U03256', { on_destroy: x => {
  const L = ['펭귄솔져', '펭귄대장', '시프펭귄', '펭귄아처'].slice(0, x.self.kills || 0), here = x.me.field.includes(x.self) ? 0 : 1;
  const room = x.me.field.length - x.me.field.filter(Boolean).length - here; for (const n of L.slice(0, Math.max(0, room))) x.make(n, 'last', 1);
} });
// 타임리커버: 필드가 꽉 차 클락아울이 못 나오면 바로 뒤 유닛이 수리도구를 낌(원작). 나오는 경우는 카드 행 그대로
put('U06654', { selfDie: x => {
  if (!x.me.grave.some(c => x.card(c).t === 'I')) return;
  const F = x.me.field, here = F.includes(x.self) ? 0 : 1; if (F.filter(Boolean).length + here < F.length) return;
  const n = F.find(v => v && v !== x.self && v.slot === x.self.slot + 1); if (n?.kind === 'U') x.equip(n, x.idOf('수리도구', 'I'));
} });
// 주시능력: 이름 글자 수가 같은 첫 카드(마법도 셈)를 그 주인 핸드로(공격한 유닛 제외)
put('U03376', { on_destroy: x => {
  const P = x.foe, len = c => x.nlen(x.card(c)), t = P.field.find(c => c && c.kind !== 'X' && c !== x.killer && len(c.card) === len(x.self.card));
  if (!t || !P.hand.some(h => !h)) return;
  if (t.kind === 'U') { x.toHand([t]); x.ungear(t.card, 'reset', P); } else { P.field[t.slot] = null; x.addHand(P, t.card); }
} });
