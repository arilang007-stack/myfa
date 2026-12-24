// A4 점검 수정분. custom.js 맨 뒤에서 덮어씀(객체는 병합). synRows 는 engine.patch 가 있어야 동작.
const F = {};
const put = (ids, def) => { for (const id of ids.split(' ')) F[id] = { ...(F[id] || {}), ...def }; };
const syn = (partner, target, op, value, rk) => ['passive', target === 'self' ? `상성카드=${partner}` : `상성유닛=${partner}인 아군 유닛에게만 적용`, target, op, value, 'while_on_field', 'A4', '', [[partner, rk || undefined]]];
const st = (p, v) => syn(p, 'self', 'modify_stats', v), stA = (p, v) => syn(p, 'all_allies', 'modify_stats', v);
const co = (p, v) => syn(p, 'self', 'modify_coin', v), coA = (p, v) => syn(p, 'all_allies', 'modify_coin', v);
const plain = r => r[0] === 'passive' && !r[1] && r[2] === 'self';

// 상성 조건 없이 항상 적용되던 행
put('U03498', { skipRow: plain, synRows: [st('위자드독', 'ap=+1;hp=+1')] });
put('U03630', { skipRow: plain, synRows: [st('머메레이디', 'ap=+1;hp=+1')] });
put('U03641', { skipRow: plain, synRows: [st('불길한예언자', 'ap=+1;hp=+1')] });
put('U03305', { skipRow: r => plain(r) && r[3] === 'modify_coin', synRows: [co('리틀캣', 'coin_rate=+20%')] });
put('U04856', { skipRow: r => plain(r) && r[3] === 'modify_stats' });   // 상성 행과 중복

// 화살표 방향(A → B 는 B 가 받음)이 뒤집힌 행
const allSyn = r => r[0] === 'passive' && /^상성/.test(r[1]);
put('U05547', { skipSyn: allSyn, synRows: [st('가디스윈드', 'ap=+2;hp=+2'), stA('가디스윈드', 'hp=+1'), coA('가디스윈드', 'hp_coin=-1')] });
put('U05350', { skipSyn: allSyn, synRows: [st('아이스엑서', 'hp=+1'), co('아이스엑서', 'coin=-1'), stA('아이스엑서', 'ap=+2;hp=+2')] });
put('U05518', { skipSyn: allSyn, synRows: [st('블루워리어', 'ap=+2;hp=+2'), stA('블루워리어', 'hp=+1'), coA('블루워리어', 'coin=-1')] });
put('U06732', { skipSyn: allSyn, synRows: [co('빅앤트제너럴', 'coin=+1'), stA('빅앤트제너럴', 'dp=+1')] });
put('U06874', { skipSyn: r => allSyn(r) && r[1].includes('빨간모자상인') && r[3] === 'modify_coin', synRows: [coA('빨간모자상인', 'coin=+1')] });
put('U00400', { skipSyn: allSyn, synRows: [syn('이블크로우', 'all_allies', 'modify_stats', 'ap=+2;dp=+1;hp=+2'), coA('이블크로우', 'ap_coin=+1')] });
put('U02033', { skipSyn: r => allSyn(r) && r[2] === 'self' && r[3] === 'modify_coin', synRows: [co('아쿠아아이', 'ap_coin=+2')] });
// 담당 밖(U02033 의 짝): 루나틱비스트에게 HC+2 만 줘야 하는데 AC+2 까지 줌
put('U05194', { skipSyn: r => allSyn(r) && r[2] === 'all_allies' && r[3] === 'modify_coin', synRows: [coA('루나틱비스트', 'ap_coin=+2')] });

// 아이템 기술이 유닛 고유 기술로 적혀 아이템 없이도 발동
put('U07188', { drop: ['on_destroy'] });
put('U07191', { drop: ['on_attack'] });
// 담당 밖(실험기록일지 = 바롱 아티팩트): 상태 제거·무작위 상태 부여가 동작하지 않음
const LOG_STATES = ['하급중독', '하급블라인드', '데스', '변이', '질식', '하급불안정', '고갈', '열사', '망각', '업화'];
put('I01513', { on_attack: x => {
  const t = x.other; if (x.ap < 1 || !t || !x.live(t)) return;
  t.st = []; t.mods = t.mods.filter(m => m.src !== 'st');
  x.status([t], LOG_STATES[Math.floor(x.S.rng.next() * LOG_STATES.length)], 2);
} });

// 컨슘: initCards 행 교정은 engine.patch. 포징어택: 핸드 "아이템" 1
put('U03385', { on_kill: x => {
  const h = x.me.hand.find(c => c && x.card(c).t === 'I');
  if (h) h.hm = [...(h.hm || []), ...['ap', 'dp', 'hp'].map(s => ({ s, d: 1, perm: true }))];
} });

// 희생봉인: 나를 파괴한 상대를 행동불능 + 상대 필드 맨 뒤로(상대 풀필드면 무효)
put('U05924 U05931 U05938 U05945 U05952 U05959 U05966', { on_destroy: x => {
  const k = x.killer; if (!k || !x.live(k) || x.foe.field.every(Boolean)) return;
  x.status([k], '행동불능', 1); x.toBack([k]);
} });

// 빠져 있던 능력
put('U07806 U07807', { selfDie: x => {
  const keys = u => (x.S.ab?.[u.card.id]?.sh || []).map((s, i) => i).filter(i => !(u.shGone || []).includes(i));
  const u = x.B.find(v => !v.noAbility && keys(v).length);
  if (u) u.shGone = [...(u.shGone || []), ...keys(u)];
} });
put('U07943 U07944', { on_summon: x => x.status([x.self], '차원성장', 3),
  on_status_end: x => { if (x.stName !== '차원성장') return false; x.addT([x.self], { ap: 1, hp: 1 }, 'permanent'); } });
put('U08113 U08114 U08115 U08116 U08117 U08118 U08119', { on_summon: x => { if (x.fromHand) for (let i = 0; i < 2; i++) x.discard(x.me, () => true); } });
const BOND = { 암흑: ['상실의유대', '스니치', '터스트', '게프'], 불: ['폭염의유대', '팔리시', '베니아', '디컨'], 물: ['북극의유대', '트윈폴', '폴락', '폴칸'],
  숲: ['작은자의유대', '닉키', '히트브로', '프린'], 금속: ['기갑의유대', '엉클빅', '레이어', '퍼렌'], 대지: ['지저의유대', '슬린', '드레일', '트론'], 빛: ['뇌광의유대', '버마', '네퍼', '티아'] };
const bondStates = Object.fromEntries(Object.values(BOND).map(([name, a, h, b]) => [name, { start: x => {
  const L = [...x.me.hand.filter(Boolean).map(c => x.card(c)), ...x.A.filter(u => u !== x.self).map(u => x.d(u))].filter(d => d.t === 'U');
  const n = w => L.filter(d => d.n === w).length, ap = n(a) + n(b), hp = n(h) + n(b);
  if (ap || hp) x.add([x.self], { ap, hp });
} }]));
put('U08425 U08426 U08427 U08428 U08429 U08430 U08431', { states: bondStates, on_summon: x => {
  if (!x.fromHand) return;
  const u = [...x.A].sort((a, b) => a.lv - b.lv || a.slot - b.slot)[0], b = u && BOND[x.d(u).at];
  if (b) x.bestow([u], b[0], 3, x.self.card.id);
} });
put('U06615', { on_summon: x => { if (x.fromHand && x.turn >= 4 && !x.self.item) x.equip(x.self, x.idOf('야자열매', 'I')); } });
const doubt = x => { if (x.self.kind === 'U' && x.st(x.self, 'ap') % 2 === (x.turn % 10) % 2) x.toHand([x.self]); };
put('U05496', { shadow: [x => x.grantOwn(x.B.slice(-1), '의문공격')], skills: { 의문공격: { on_attack: doubt } } });

// 세이크리드: 상태가 이미 올려 주는데 턴 시작 행이 한 번 더 올림
put('U06672 U06673 U06674 U06675 U06676 U06677 U06678', { skipRow: r => r[0] === 'turn_start' && r[3] === 'modify_stats' });

// 상태만 붙고 효과가 없던 것
const forbidden = x => {
  if (x.stName !== '포비든소울') return false;
  if (x.pureSoul(x.d(x.self).at)) return;
  x.grant([x.self], '일반공격');
  if (!x.self.noAbility) { x.self.noAbility = true; x.S.log.push({ e: 'abilityGone', p: x.self.owner, slot: x.self.slot }); }
};
put('U04330 U04336', { on_status_start: forbidden });
const unionStates = x => {
  const u = x.self; x.status([u], '새크리파이스', Infinity); x.status([u], '유니온', Infinity);
  if (!x.has(u, '유니온')) return;
  const d = x.d(u), L = x.A.filter(v => v !== u), r = L.filter(v => x.d(v).race === d.race).length, a = d.aff === '없음' ? 0 : L.filter(v => x.d(v).aff === d.aff).length;
  if (r || a) x.add([u], { ap: r, hp: r, dp: a });
};
put('U05031 U05032 U05033', { on_summon: unionStates, on_soul_cost: unionStates });
const heroBonus = n => {
  if (n <= 0) return {};
  if (n <= 5) return { ap: 1 };
  if (n <= 10) return { hp: 1 };
  if (n <= 15) return { ap: 1, hp: 1 };
  const v = { ap: 1, dp: 1, hp: 1 };
  for (let k = 17; k <= Math.min(30, n); k++) v[['ap', 'dp', 'hp'][(k - 17) % 3]] += 1;
  return v;
};
const made = x => { const a = {}; for (const L of x.me.back) { const p = x.prod(L); for (const k in p.a) a[k] = (a[k] || 0) + p.a[k]; } return a; };
put('U03736', { on_status_start: x => { if (x.stName !== '히어로') return false; const at = x.d(x.self).at; if (x.pureSoul(at)) x.add([x.self], heroBonus(made(x)[at])); } });
const majority = (stName, map) => x => {
  if (x.stName !== stName) return false;
  const L = Object.entries(made(x)).filter(([, n]) => n > 0).sort((a, b) => b[1] - a[1]);
  if (!L.length || (L[1] && L[1][1] === L[0][1])) return;
  const id = map[L[0][0]]; if (id && x.self.card.id !== id) x.morphTo(x.self, id);
};
const AT7 = ['암흑', '불', '물', '숲', '금속', '대지', '빛'], seven = ids => Object.fromEntries(AT7.map((a, i) => [a, ids[i]]));
put('U04677', { on_status_start: majority('듀엣', seven(['U04678', 'U04679', 'U04680', 'U04681', 'U04682', 'U04683', 'U04684'])) });
put('U05086', { on_status_start: majority('트리오', seven(['U05087', 'U05088', 'U05089', 'U05090', 'U05091', 'U05092', 'U05093'])) });

// 커즈드밀: "공격한 적 유닛"의 무소울 +1 (적 필드 1번이 아니라 나를 파괴한 유닛)
// 포비든소울: 생성 유소울이 자신 속성만이 아니면 능력 제거(전야 시리즈)
put('U04593 U04595 U04597 U04599 U04601 U04603 U04605 U04614 U04616 U04618 U04620 U04622 U04624 U04626 U07436 U07437 U07438 U07439 U07440 U07441 U07442', { on_status_start: x => { if (x.stName !== '포비든소울') return false; if (!x.pureSoul(x.d(x.self).at) && !x.self.noAbility) { x.self.noAbility = true; x.S.log.push({ e: 'abilityGone', p: x.self.owner, slot: x.self.slot }); } } });
put('U04593 U04595 U04597 U04599 U04601 U04603 U04605 U04614 U04616 U04618 U04620 U04622 U04624 U04626 U07436 U07437 U07438 U07439 U07440 U07441 U07442', { on_destroy: x => { const k = x.killer; if (k && x.live(k)) { k.neutralAdd = (k.neutralAdd || 0) + 1; k.lv += 1; } } });

export default F;
