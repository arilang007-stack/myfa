// V1조: 4차 카드 구현(유닛). custom_t.js 형식(x = effects.js 유닛 직접 코드 도우미). 해석은 assumptions.md
import S1 from './custom_s1.js';
import Y from './custom_y.js';
import L_ from './custom_l.js';
import S2 from './custom_s2.js';
import FU1 from './custom_fu1.js';
import P_ from './custom_p.js';
import X_ from './custom_x.js';
import FA3 from './custom_fa3.js';
const M = {};
const ids = s => s.split(/\s+/).filter(Boolean).map(v => 'U' + v);
const reg = (list, def) => { for (const id of ids(list)) M[id] = { ...(M[id] || {}), ...def }; };

// ---------- 5차 강화: 소환시·매턴 상대 핸드·필드 유닛의 강화 고유 능력(1~4차) 영구 제거 ----------
const strip5 = x => {
  for (const u of x.B) u.card.noEnh = true;
  for (const h of x.foe.hand) if (h && x.card(h).t === 'U') h.noEnh = true;
};
const regen = x => x.status([x.self], '하급생명회복', 2);
reg('03346 03347 03348 03349 03350 03351 03352', {
  on_summon: x => { regen(x); strip5(x); },
  turn_start: x => strip5(x),
});

// ---------- 6차 강화: 소환시·매턴 양측 핸드·필드 유닛의 상태 부여·섀도우 능력 영구 제거 ----------
const strip6 = x => {
  for (const u of [...x.A, ...x.B]) if (u !== x.self) u.card.noStSh = true;
  for (const P of [x.me, x.foe]) for (const h of P.hand) if (h && x.card(h).t === 'U') h.noStSh = true;
};
const sixth = { on_summon: strip6, turn_start: strip6 };
reg('06586 06587 06588 06589 06590 06591 06592', sixth);
// 매료공격: HP 데미지를 주지 못하면 상대 AP=0(다른 매료공격 카드와 같은 판정). 효과 행의 set_attack_power는 쓰지 않음
reg('06590', { drop: ['on_attack'], atkHit: x => { if (x.other && x.live(x.other) && !x.fx.hpDmg) x.set([x.other], { ap: 0 }); } });

// ---------- 방어강탈 + 6차 강화 ----------
const robber = S1.U05925;
reg('08185 08186 08187 08188 08189 08190 08191', { ...robber, ...sixth });

// ---------- 방어강탈 + 챕터 오라 ----------
const CHAPTER = [[3796, 3919], [3926, 4350], [4358, 5563], [5571, 5814], [5868, 6126], [6163, 6659], [6663, 6689], [6691, 7160], [7163, 7200], [7202, 7238], [7271, 7301], [7304, 7350], [7352, 7450], [7465, 7527], [7564, 7754], [7756, 7981], [7983, 8028], [8030, 8486], [8495, 8608], [8610, 8632], [8640, 8640], [8642, 8673]];
const isChapter = id => { const n = +id.slice(1); return id[0] === 'U' && CHAPTER.some(([a, b]) => n >= a && n <= b); };
reg('08499', { ...robber, passive: a => {
  const L = a.field().filter(t => t !== a.self && isChapter(t.card.id)); if (!L.length) return;
  const [ap, hp] = [[1, 0], [1, 1], [2, 1], [2, 2]][Math.min(4, L.length) - 1];
  for (const t of L) a.add({ ap, hp }, t);
}, skipRow: r => r[0] === 'passive' });

// ---------- 디토네이트 + 5차 강화 ----------
reg('07011 07013 07015 07017', { on_destroy: Y.U07012.on_destroy, on_summon: strip5, turn_start: strip5 });

// ---------- 체인징컬러 + 5차 강화 ----------
reg('06482', {
  on_summon: x => { L_.U07376.on_summon(x); strip5(x); },
  on_soul_cost: x => L_.U07376.on_soul_cost(x),
  turn_start: strip5,
});

// ---------- 글이 같은 형제 카드(다른 조에서 구현한 것) ----------
const copy = (list, def) => { for (const id of ids(list)) M[id] = { ...def }; };
copy('05403', S2.U00440);
copy('06906 06908 06910', S2.U06905);
copy('06876 07025', P_.U06880);

// ---------- 네임드어택 · 네임드파워 ----------
const LORD = { 암흑: '로드메로웰리', 불: '로드파휴비트', 물: '로드시아나크', 숲: '로드웨이그피', 금속: '로드세베리프', 대지: '로드다위로알', 빛: '로드아리베프' };
reg('07468', {
  on_attack: x => { if (x.ap >= 1 && x.other) x.fx.bonus += Math.floor(x.len(x.other) / 2); },
  on_status_start: x => { if (x.stName !== '네임드파워') return false; const n = Math.floor(x.len(x.self) / 2); if (n) x.add([x.self], { hp: n }); },
  on_status_end: x => { if (x.stName !== '네임드파워') return false; const name = LORD[x.d(x.self).at]; if (!name) return; x.self.nameOv = name; const n = Math.floor(name.length / 2); if (n) x.addT([x.self], { ap: n, hp: n }, 'permanent'); },
});

// ---------- 프레시어스: 핸드 슬롯1에 전용 아이템 · 포비든소울(일반공격+강화능력 제거) · 쉬프트 ----------
for (const [id, name] of [['06709', '크림슨스태프'], ['06711', '에메랄드로드'], ['06713', '대지의지팡이']]) reg(id, {
  on_attack: x => { const i = x.idOf(name, 'I'); if (x.ap >= 1 && i && !x.me.hand[0]) x.setHand(x.me, 0, { id: i, k: x.S.uid++, made: true, costOv: { a: { [x.card?.(x.self?.card)?.at || '암흑']: 1 }, t: 1 }, lvOv: 1, lvPerm: true, textOf: 'U' + id }); },
  on_status_start: x => { if (x.stName !== '포비든소울') return false; if (!x.pureSoul(x.self.atOv || x.d(x.self).at)) { x.grant([x.self], '일반공격'); x.self.card.noEnh = true; } },
  shadow: FU1.U06708.shadow,
});

// ---------- 상성: 코인 기호 변경(effects.js synergy의 coinFix) ----------
const toPlus = (has, c) => has && c.ap?.op === '-' ? { ...c, ap: { ...c.ap, op: '+' } } : null;
// 린 → 자크더애로우 AP/HP+1(카드 행), 자크더애로우 → 린: 서먼애로우(적 파괴시 아군 필드 다음 위치에 리빙애로우 — U07751 카드 글의 정의)
M.U03182 = { atkKill: x => {
  if (x.self.gsk && !x.self.gsk.syn) return;
  if (x.A.some(p => p !== x.self && !p.noAbility && x.d(p).n === '자크더애로우' && (x.self.summonTurn < x.turn || p.seq > x.self.seq))) x.make('리빙애로우', 'next');
} };
M.U02976 = {};
reg('02966', { coinFix: (has, c) => toPlus(has('플리퍼'), c) });
reg('03178', { coinFix: (has, c) => toPlus(has('레이나'), c) });
const toTimes = (has, c) => has && c.hp ? { ...c, hp: { ...c.hp, op: 'x' } } : null;
reg('01787', { coinFix: (has, c) => toTimes(has('리름'), c) });
reg('03181', { coinFix: (has, c) => toTimes(has('페리온'), c) });

// ---------- 상성 행 바로잡기(effects.json은 그대로) ----------
const synAll = (name, row) => ['passive', `상성유닛=${name}인 아군 유닛에게만 적용`, 'all_allies', row[3], row[4], 'while_on_field', row[6], row[7] || '', [[name, '']]];
const synSelf = (name, row) => ['passive', `상성카드=${name}`, 'self', row[3], row[4], 'while_on_field', row[6], row[7] || '', [[name, '']]];
reg('03726', { rows: R => R.map(r => r[0] === 'passive' && r[2] === 'all_allies' ? synAll('리틀웨이텝', r) : r) });
reg('06056', { rows: R => R.map(r => r[0] !== 'passive' || r[2] !== 'affinity_partner' ? r : r[4] === 'ap=+1' ? synSelf('몽키어설트', r) : synAll('몽키어설트', r)) });

// ---------- 2차 강화 행의 표기 바로잡기 ----------
const second = r => r[0] === 'turn_start' && r[3] === 'generate_soul' && r[4] === '무소울1;유소울1' ? [...r.slice(0, 4), '무소울 1+유소울 1', ...r.slice(5)] : r;
reg('04279', { rows: R => R.map(second) });

// ---------- 포비든소울(능력 제거) + 여러 상성 ----------
reg('04332', {
  rows: R => R.map(r => r[4] === 'dp=+1;hp=+2;hp=+3' ? [...r.slice(0, 4), 'dp=+1;hp=+2', ...r.slice(5)]
    : /^(아쿠아쉴드|선장모자) 장착$/.test(r[1]) ? [r[0], '아이템 장착=' + r[1].split(' ')[0].replace('아쿠아쉴드', '아쿠아실드'), 'equipped_unit', ...r.slice(3)] : r),
  on_status_start: x => { if (x.stName !== '포비든소울') return false; if (!x.pureSoul(x.self.atOv || x.d(x.self).at) && !x.self.noAbility) { x.self.noAbility = true; x.S.log.push({ e: 'abilityGone', p: x.self.owner, slot: x.self.slot }); } },
});

// ---------- 합심상태 ----------
M.U04686 = { ...S2.U04685, synRows: [['passive', '상성유닛=수상한메이드인 아군 유닛에게만 적용', 'all_allies', 'modify_stats', 'ap=+1;hp=+1', 'while_on_field', 'V1a', '', [['수상한메이드', '']]]] };

// ---------- 파이어업킵(소환 즉시 해제) ----------
reg('05759', { on_summon: x => {
  const h = x.foe.hand.filter(c => c && x.card(c).t === 'U').sort((a, b) => (b.lvOv ?? x.card(b).lv) - (a.lvOv ?? x.card(a).lv))[0];
  if (h) h.hst = [...(h.hst || []).filter(s => s.name !== '속박'), { name: '속박', turns: 1 }];   // 속박은 항상 부여
  if (!h || (h.lvOv ?? x.card(h).lv) <= 2) x.status([x.self], '중급분노', Infinity);
} });

// ---------- 포춘 오오라 ----------
reg('05010', { passive: X_.U05006.passive, skipRow: r => r[0] === 'passive' });

// ---------- 마법변환(유닛 → 마법 → 아이템, custom_s2 toMagic과 같음) ----------
const toMagic = (unit, magic) => reg(unit, { drop: ['on_destroy'], selfDie: x => {
  if (!x.handEmpty(x.me)) return; const i = x.me.grave.indexOf(x.self.card); if (i >= 0) x.me.grave.splice(i, 1);
  x.addHand(x.me, { id: 'M' + magic, k: x.S.uid++, made: true });
} });
toMagic('05801', '02637'); toMagic('05803', '02639'); toMagic('05805', '02641'); toMagic('05807', '02643');

// ---------- 바이스폼(파괴시 아이템으로 핸드에) ----------
const viceForm = name => x => { const id = x.idOf(name, 'I'); if (id) x.addHand(x.me, { id, k: x.S.uid++, made: true }); };
reg('08604', { on_attack: x => { if (x.ap >= 1) x.fx.staged = true; }, on_destroy: viceForm('바이스캐논') });
reg('08606', { drop: ['on_attack'], atkHit: x => { if (x.ap >= 1 && x.fx.hpDmg > 0) x.fx.noCounter = true; }, on_destroy: viceForm('바이스플뤼겔') });

// ---------- 형제 카드 직접 코드 그대로 ----------
copy('05236', FA3.U05291);                                            // 중급 히어로
copy('08478', S2.U08482);                                             // 볼륨셀렉트
reg('08478', { rows: R => R.map(r => r[3] === 'swap_stats' ? [...r.slice(0, 4), 'AP↔HP', ...r.slice(5)] : r) });
// 포비든파워: U01529는 효과 행에 '소환시 상태 부여'가 없어 직접 부여. 동일 속성이면 AP/HP+2, 아니면 HP 절반(custom_s1 형제 카드 U01531)
M.U01529 = { ...S1.U01531, on_summon: x => x.status([x.self], '포비든파워', Infinity), skipRow: r => r[0] === 'passive' };

// ---------- 관통공격 + 상성(카드 행) ----------
reg('06730', { rows: R => R.map(r => r[3] === 'pierce_dp' ? [...r.slice(0, 4), '', ...r.slice(5)] : r) });
M.U06836 = {};                                                        // F 표기 수치는 기존 규칙(parse.js), 화염공격은 카드 행

// ---------- 에피소드 1·2 오라 ----------
const EPI12 = [[1, 261], [268, 270], [272, 275], [277, 313], [315, 322], [324, 347], [3920, 3925]];
const epi12 = id => id[0] === 'U' && EPI12.some(([a, b]) => +id.slice(1) >= a && +id.slice(1) <= b);
reg('06123', { skipRow: r => r[0] === 'passive', passive: a => {
  const L = a.field().filter(t => t !== a.self && epi12(t.card.id)); if (!L.length) return;
  const [ap, hp] = [[1, 0], [1, 1], [2, 1], [2, 2]][Math.min(4, L.length) - 1];
  for (const t of L) a.add({ ap, hp }, t);
} });

// ---------- 고갈(파괴한 유닛 이하 레벨의 적 핸드 유닛) ----------
reg('08610', { drop: ['on_destroy'], selfDie: x => {
  const k = x.killer; if (!k) return;
  const h = x.foe.hand.find(c => c && x.card(c).t === 'U' && (c.lvOv ?? x.card(c).lv) <= k.lv);
  if (h) h.hst = [...(h.hst || []).filter(s => s.name !== '고갈'), { name: '고갈', turns: 1 }];
} });

// ---------- 기술파괴 + 섀도우오라 ----------
const breakSkills = x => {                                            // custom_s2와 같은 판정
  const o = x.other; if (x.ap < 1 || !o) return;
  const n = String(o.sealed ? '' : x.skill(o)).split('/').filter(v => v && v !== '일반공격' && v !== '일반방어').length;
  if (!n) return; x.fx.bonus += n; o.gsk = { name: '일반공격', rows: [], atk: true, both: true, left: 1, src: null }; o.sealed = 'turn';
};
reg('06670', { drop: ['on_attack'], atkSeal: breakSkills, shadow: [x => {
  const n = x.mu(x.me); if (!n) return;
  x.me.soul.t = 0; for (const k in x.me.soul.a) x.me.soul.a[k] = 0;
  const L = [x.self]; if (n >= 2) { const a = x.A.find(u => u !== x.self); if (a) L.push(a); }
  const v = n >= 3 ? 2 : 1; x.add(L, { ap: v, hp: v });
}] });
reg('06671', { drop: ['on_attack'], atkSeal: breakSkills,
  shadow: [x => { const t = x.B.reduce((m, u) => (!m || (u.kills || 0) > (m.kills || 0) ? u : m), null); if (t) x.status([t], '평온', 1); }],
  statuses: { 평온: { end: x => {
    const u = x.self, P = x.me, i = P.grave.findLastIndex(c => x.card(c).t === 'U'); if (i < 0) return;
    const [c] = P.grave.splice(i, 1), old = u.card, slot = u.slot;
    x.morphTo(u, c.id);
    if (P.field[slot] && P.field[slot] !== u) { P.field[slot].card = c; P.grave.push(old); } else P.grave.splice(i, 0, c);
  } } },
});

// ---------- 자폭공격 + 섀도우오라(투지) ----------
reg('07369', {
  rows: R => R.flatMap(r => r[3] === 'add_bonus_damage' ? [
    [r[0], '', 'self', 'set_attack_power', 'AP+DP+HP 합계', 'this_attack', r[6], r[7] || ''],
    [r[0], '', 'self', 'destroy', '자신 파괴;mode=소멸', 'this_attack', r[6], r[7] || ''],
  ] : [r]),
  shadow: [x => { const t = x.A.find(u => u !== x.self && !u.acted && !x.stun(u)); if (!t) return; const p = x.d(t).dp || 0;
    if (p < 40) x.add([t], { ap: 1, hp: 2 }); else if (p < 60) x.add([t], { ap: 2, hp: 1 }); }],
});

// ---------- 히어로 능력 ----------
reg('06082', { hero: x => { for (const u of x.A) u.nameOv = '라'; x.addT(x.A, { hp: 1 }, 'permanent'); } });

reg('06490', { hero: x => { const t = x.B[0]; if (!t) return; x.status([t], '카오스', 1); x.add([t], { ap: -4, dp: -4 }); },
  statuses: { 카오스: { end: x => { const u = x.self; u.kills = Math.max(0, (u.kills || 0) - 1); if (!u.kills) x.kill([u]); } } } });

copy('05497', FA3.U05291);                                            // 중급 히어로(솔버스트는 카드 행)

// ---------- 흡혈 + 섀도우(마법교체) ----------
reg('05513', {
  rows: R => R.map(r => r[0] === 'on_attack' && r[3] === 'modify_stats' ? [...r.slice(0, 4), 'hp=+(준 HP 데미지x50%, 올림)', ...r.slice(5)] : r),
  shadow: [x => { const i = x.me.hand.findIndex(Boolean), id = x.idOf('레드레이지', 'M'); if (i >= 0 && id) x.setHand(x.me, i, { id, k: x.S.uid++, made: true }); }],
});

// ---------- 리벤지(상태 → 방어기술) ----------
reg('05868', {
  drop: ['on_destroy'],
  on_summon: x => { const t = x.A.filter(u => x.d(u).race === '오크').sort((a, b) => b.lv - a.lv)[0]; if (t) x.status([t], '리벤지', Infinity); },
  statuses: { 리벤지: { on: x => x.grantOwn([x.self], '리벤지', false, Infinity) } },
  skills: { 리벤지: { on_destroy: x => { const k = x.killer; if (k && k.lv <= x.self.lv) x.kill([k]); } } },
});

// ---------- 딥카오스는 섀도우 비용 단계를 엔진이 못 해 제외. 히어로: 배틀타워 ----------
reg('06609', { hero: x => {
  const i = x.me.hand.findIndex(h => h && x.card(h).t === 'U'), id = x.idOf('미스틱슬라임', 'U'), gear = x.idOf('코끼리전투탑', 'I');
  if (i >= 0 && id && gear) x.setHand(x.me, i, { id, k: x.S.uid++, made: true, gear });
} });

// ---------- 적 파괴시: 핸드 슬롯1 교체 / 적 핸드 마법 소각 ----------
reg('07348', { drop: ['on_kill'], atkKill: x => { const o = x.other, id = x.idOf('엘프레인져', 'U'); if (o && id && o.lv <= x.self.lv && x.me.hand[0]) x.setHand(x.me, 0, x.cardAt(id, 1)); } });
reg('07983', { drop: ['on_kill'], atkKill: x => { x.discard(x.foe, d => d.t === 'M' || d.t === 'E'); },
  ab: { sh: [{ n: '봉인해제', kind: '펌핑', c: { b: 0, o: 3 }, inc: null, once: false, nr: false, rows: [1] }] } });

// ---------- 전력봉인 ----------
reg('08659', { drop: ['on_destroy'], selfDie: x => {
  const k = x.killer; if (!k || !x.live(k) || k.lv > x.self.lv) return;
  x.addT([k], { ap: -x.st(k, 'ap'), dp: -x.st(k, 'dp') }, 'permanent'); x.status([k], '중급열사', 3); k.acted = true; x.toBack([k]);
} });

// ---------- 주문제압 + 아이언실드 ----------
reg('04760', { statuses: { 아이언실드: {
  on: x => { const u = x.self, n = x.A.filter(a => x.kind(a) === x.kind(u)).length; x.add([u], { ap: n, dp: n, hp: n }); x.grant([u], '강철화', 'n_turns:1'); },
} } });
M.U06841 = {};                                                        // 순화능력: 카드 행, H 수치는 기존 규칙

// ---------- 기술파괴 · 역사의보복 · 체인징컬러 ----------
reg('07378', {
  drop: ['on_attack', 'on_destroy'], atkSeal: breakSkills,
  on_summon: x => L_.U07376.on_summon(x), on_soul_cost: x => L_.U07376.on_soul_cost(x),
  selfDie: x => {
    const life = x.me.life;
    if (life >= 21) x.me.nextSoul.t += 2;
    else if (life >= 6) { const i = x.foe.hand.findIndex(c => c && x.card(c).t !== 'L'), id = x.idOf('비밀의열쇠', 'I'); if (i >= 0 && id) x.setHand(x.foe, i, { id, k: x.S.uid++, made: true }); }
    else x.me.life += 2;
  },
});

// ---------- 포밍트랜스(상성 아이템 장착 때) ----------
const FORM = { 암흑: '드래곤투스렛', 불: '이블슬라임', 물: '그릭', 숲: '큐티모스', 금속: '블레이드벅스', 대지: '골렘', 빛: '일루젼플라이' };
const forming = x => { const o = x.other; if (x.ap < 1 || !o || !x.live(o) || o.lv < x.self.lv) return; const id = x.idOf(FORM[o.atOv || x.d(o).at], 'U'); if (id) x.morphTo(o, id); };
const itemName = x => (x.self.item ? x.S.cards[x.self.item.id].n : null);
for (const [id, item] of [['03646', '트리플스피어'], ['03648', '플로라의반지'], ['03650', '대지의건틀렛']]) reg(id, { drop: ['on_attack'], atkSeal: x => { if (itemName(x) === item) forming(x); } });
const HUNT = { 암흑: '속임수의반지', 불: '트리플스피어', 물: '지혜의투구', 숲: '플로라의반지', 금속: '유리가면', 대지: '대지의건틀렛', 빛: '영광의망토', 없음: '보물지도' };
reg('03652', { drop: ['on_attack'], atkSeal: x => {
  if (Object.values(HUNT).includes(itemName(x))) return forming(x);
  const c = x.me.hand[0]; if (x.ap < 1 || !c) return; const id = x.idOf(HUNT[x.card(c).at], 'I'); if (id) x.setHand(x.me, 0, { id, k: x.S.uid++, made: true });
} });

// ---------- 합동과제 ----------
reg('07674', { drop: ['on_destroy'], selfDie: x => {
  const stu = d => d.aff === '스튜던트';
  for (const u of x.A) if (u !== x.self && stu(x.d(u))) {
    if (x.up(u) >= 1) { u.upd = (u.upd || 0) - 1; const d = x.d(u), c0 = u.soulOv || u.card.costOv || d.cost || { a: {}, t: 0 }, k = { a: { ...c0.a }, t: c0.t + 1 }; if (d.at !== '무' && d.at !== '없음') k.a[d.at] = (k.a[d.at] || 0) + 1; u.soulOv = k; }
    x.addT([u], { ap: 2, hp: 2 }, 'permanent');
  }
  for (const c of x.me.hand) if (c && x.card(c).t === 'U' && stu(x.card(c))) {
    const d = x.card(c);
    if ((d.up || 0) + (c.hup || 0) >= 1) { c.hup = (c.hup || 0) - 1; const c0 = c.costOv || d.cost || { a: {}, t: 0 }, k = { a: { ...c0.a }, t: c0.t + 1 }; if (d.at !== '무' && d.at !== '없음') k.a[d.at] = (k.a[d.at] || 0) + 1; c.costOv = k; }
    c.hm = [...(c.hm || []), { s: 'ap', d: 2, perm: true }, { s: 'hp', d: 2, perm: true }];
  }
} });

// ---------- 일해라 · 절해라 ----------
reg('08344', { drop: ['on_kill', 'on_destroy'],
  atkKill: x => { const t = x.A.find(u => u !== x.self && u.lv < x.self.lv && (u.acted || x.stun(u))); if (t) { x.set([t], { hp: 1 }); t.acted = false; if (t.st) t.st = t.st.filter(s => s.name !== '행동불능'); } },
  selfDie: x => {
    const lv = c => c.lvOv ?? x.card(c).lv ?? 0; let best = -1;
    x.foe.hand.forEach((c, i) => { if (c && x.card(c).t === 'U' && (best < 0 || lv(c) > lv(x.foe.hand[best]))) best = i; });
    const id = x.idOf('전투식량', 'I'); if (best >= 0 && id) x.setHand(x.foe, best, { id, k: x.S.uid++, made: true, costOv: { a: {}, t: 2 }, eqAny: true });
  },
});

// ---------- 용시리즈 아이템 ----------
const DRAGON = { 용의수호검: 'dp', 용의계약서: 'ap', 용의심장: 'hp' };
const dragonEquip = x => {
  const names = Object.keys(DRAGON), id = x.idOf(names[Math.floor(x.S.rng.next() * names.length)], 'I'), u = x.self; if (!id) return;
  if (u.item) x.breakItem(u); x.equip(u, id); u.dragonItem = u.item?.id;
};
reg('03059', { atkKill: x => { if (x.other && x.other.lv >= x.self.lv) dragonEquip(x); } });
reg('06805', {
  drop: ['on_attack'], atkSeal: x => { if (x.ap >= 1 && x.other && x.other.lv >= x.self.lv) dragonEquip(x); },
  skipRow: r => r[0] === 'passive', passive: a => { const u = a.self; if (u.item && u.item.id === u.dragonItem) a.add({ [DRAGON[a.S.cards[u.item.id].n]]: 1 }); },
});

// ---------- 아티팩트 / 제물의식 ----------
reg('07192', {
  drop: ['on_kill', 'on_attack'],
  atkKill: x => { const id = x.idOf('제식용나이프', 'I'); if (id && !x.self.item) x.equip(x.self, id); },
  atkSeal: x => { const c = x.me.hand[0]; if (x.ap < 1 || !c || x.card(c).t !== 'U' || x.card(c).at !== '대지') return;
    const n = Math.min(4, (parseInt(String(x.card(c).st).split('/')[1].replace(/[^0-9]/g, ''), 10) || 0) + 1); x.fx.bonus += n; x.add([x.self], { hp: n }); },
});

// ---------- 기간틱브뤼즈(추락·봉인) + 포스오버 ----------
reg('07284', {
  rows: () => [],                                                    // 행은 쓰지 않음(상태 해석 시 함께 실행되는 것 방지)
  atkSeal: x => { const o = x.other; if (x.ap < 1 || !o || x.raw(o, 'dp') + x.st(o, 'hp') <= x.ap) return; x.status([o], '추락', 2); x.status([o], '봉인', 2); },
  statuses: { 봉인: { on: x => { const u = x.self; u.gsk = { name: '일반공격', rows: [], atk: true, both: true, left: 1, src: null }; u.card.noStSh = true; u.card.noEnh = true; } } },
  shadow: [x => { const t = x.B.reduce((m, u) => ((u.st?.length || 0) > (m?.st?.length || 0) ? u : m), null); if (!t) return; const n = t.st.length; t.st = []; x.add([x.self], { ap: n, hp: n }); }],
});

export default M;
