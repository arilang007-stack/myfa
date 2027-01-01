// A2 점검 수정분: custom.js 맨 뒤에서 덮어씀 (Object.assign(CUSTOM, FIX))
const sum = (L, f) => L.reduce((n, v) => n + f(v), 0);
const fsoul = (x, u) => (u.soulOv || (u.ncs ? { a: {} } : u.card.costOv || x.d(u).cost) || { a: {} }).a || {};   // 필드 유소울
const soulN = (x, u) => x.colored(u);
const nameSum = (x, L) => sum(L, u => x.len(u));
const act = x => x.A.filter(u => u.acted || x.stun(u));
const first = (L, f) => L.find(f);
// "특수능력 유닛" = 일반공격·일반방어가 아닌 기술 보유 유닛 (custom_n·custom_q의 뫼비우스와 같게)
const special = x => u => !u.noAbility && x.skill(u).split('/').some(s => s !== '일반공격' && s !== '일반방어');
const mobius = x => { if (x.ap < 1) return; const n = x.up(x.self); if (n) x.add(x.B.filter(special(x)), { ap: -n, dp: -n, hp: -n }); };

// '상대 유닛' = 전투 상대
const mobiusAura = x => { const u = x.B.filter(special(x)).slice(0, 1); x.status(u, '망각', 1); x.status(u, '하급행운', 1); };
const dying = x => { const k = x.killer; if (!k) return; if (k.lv < x.self.lv) x.kill([k]); else if (k.lv > x.self.lv) x.status([k], '고갈', 3); };
// 레이지어택: 상대 DP 1이상 +2/+1, 2이상이면 +4/+2 (합산 아님)
const rage = x => { if (x.ap < 1 || !x.other) return; const dp = x.st(x.other, 'dp'); if (dp >= 1) x.add([x.self], dp >= 2 ? { ap: 4, hp: 2 } : { ap: 2, hp: 1 }); };

const poisonAtk = {
  on_attack: x => { if (x.ap < 1 || !x.other) return; x.fx.a2had = !!x.other.st?.length; },   // 상태 부여는 다른 상태 부여 공격기술처럼 데미지 뒤(그랑과 같게)
  atkHit: x => { if (x.ap < 1 || !x.other || x.fx.a2had === undefined) return; if (!x.fx.a2had) { if (x.live(x.other)) x.status([x.other], '하급중독', 2); return; } if (x.other) x.add([x.other], x.fx.through ? { ap: -1, dp: -1, hp: -1 } : { ap: -1, dp: -1 }); },
};
// 영체화(페리오니크 계열): 처음엔 방어무시, 이미 방어무시면 방어이용을 영구 부여
const spirit = { shadow: [x => x.grant([x.self], ['방어무시', '방어이용'].includes(x.self.gsk?.name) ? '방어이용' : '방어무시', 'permanent')] };
export default {
  U07732: spirit, U07733: spirit, U07734: spirit, U07735: spirit, U07736: spirit, U07737: spirit, U07738: spirit,
  // 문실러: 클라이맥스 줄이 상대에게 건 중급중독의 효과로 잘못 쓰이던 것 분리
  U06314: { rows: R => R.map(r => (r[0] === 'on_status_start' ? ['passive', r[1], r[2], r[3], r[4], r[5], r[6], 'B'] : r)), on_status_start: x => { if (x.stName !== '클라이맥스') return false; const n = Math.floor(x.me.deck.length / 10) % 10; if (n) x.add([x.self], { ap: -n, hp: -n }); } },
  U06760: { on_attack: rage, on_destroy: dying },
  U06864: { on_attack: rage },

  // ── 조건에 맞는 유닛 중 첫 번째 (확정 규칙 46·871행) ──
  M00094: x => { const L = x.A.filter(u => x.eq(u, '장비')); if (L.length < 2) return; x.symbol(L.slice(0, 2), 'ap=★0'); x.kill(x.B.slice(0, 1)); },
  M00176: x => { const a = x.A[0]; if (!a) return; const e = first(x.B, u => u.lv >= a.lv); if (!e) return; x.kill([e]); x.status([a], '행동불능', 1); },
  M00217: x => { const u = first(x.A, v => !v.item), i = x.me.hand.findIndex(h => h && x.card(h).t === 'I'); if (!u || i < 0) return; const h = x.me.hand[i]; x.me.hand[i] = null; x.equip(u, h.id); },
  M00655: x => { const id = x.idOf('악마의아뮬렛', 'I'); for (const u of x.A.slice(0, 3).filter(v => x.len(v) === 6 && !v.item)) x.equip(u, id); },
  M01898: x => { const t = [...x.B].reverse().find(u => !u.item); if (!t) return; x.equip(t, x.idOf('저주과', 'I')); x.status(x.A, '하급저주', 2); },

  // ── 수량이 0 또는 다르게 계산되던 것 ──
  M00089: x => { const n = x.empty(x.me) + x.empty(x.foe); x.add([...x.A, ...x.B], { dp: -n }); },
  M00263: x => { x.add(x.B, { ap: -x.A.filter(u => !x.eq(u, '야수')).length }); },
  M00995: x => { const n = sum(x.A.slice(1), u => x.st(u, 'dp')); x.add(x.B.slice(0, 2), { ap: -n, dp: -n }); },
  M01244: x => { const s = u => fsoul(x, u).숲 || 0; x.add(x.A, { ap: s, hp: u => Math.floor(s(u) / 2) }); },
  M02619: x => { if (!x.A.length || !x.A.every(u => x.d(u).aff === '사막왕국')) return; const h = x.A.filter(u => x.d(u).race === '휴먼').length; x.add(x.A, { ap: h, hp: x.A.length - h }); },
  M00663: x => { x.add(x.B, { ap: u => -Math.min(u.lv, x.st(u, 'ap')), dp: u => -Math.min(u.lv, x.st(u, 'dp')) }); },
  M01688: x => { x.add(x.B, { ap: u => -Math.abs(x.st(u, 'hp') - x.st(u, 'dp')), dp: u => -Math.abs(x.st(u, 'hp') - x.st(u, 'ap')) }); },

  // ── "N번부터 단계별" 합계 피해 (확정 규칙 532행) ──
  M01111: x => x.pool(x.B, Math.floor(x.turn / 10) % 10 + x.turn % 10, 'DP→HP'),
  M01231: x => x.pool(x.B, Math.abs(nameSum(x, x.A) - nameSum(x, x.B)), 'AP→DP→HP'),
  M01273: x => x.pool(x.B, Math.max(0, ...x.B.map(u => x.st(u, 'hp'))), 'DP→HP'),
  M01333: x => x.pool(x.B, sum(x.hands(x.me).filter(h => x.hd(h).t === 'U' && (x.hd(h).eq || []).includes('야수')), x.handColored), 'AP→DP→HP'),
  M01382: x => x.pool(x.B, ((x.A[0] ? x.st(x.A[0], 'ap') : 0) + (x.B[0] ? x.st(x.B[0], 'ap') : 0)) % 10, 'DP→HP'),
  M01445: x => x.pool(x.B, sum(x.A, u => soulN(x, u)) - sum(x.B, u => soulN(x, u)), 'DP→HP'),
  M01507: x => { const a = x.A.at(-1), e = x.B[0]; if (a && e) x.pool(x.B, x.st(a, 'ap') - x.st(e, 'ap'), 'DP→HP'); },
  M01544: x => x.pool(x.B, sum(x.A.filter(u => x.d(u).race === '에카마엘'), u => u.lv), 'DP→HP'),
  M01725: x => { const g = x.A.filter(u => x.d(u).at === '숲'); if (g.length < 2) return; x.pool(x.B.slice(0, x.A.length), Math.min(25, soulN(x, g[0]) * soulN(x, g[1])), 'AP→DP→HP'); },
  M01754: x => x.pool(x.B, (x.B[0]?.kills || 0) * (x.B[1]?.kills || 0), 'DP→HP'),
  M01897: x => { const a = x.A[0], e = x.B[0]; if (a && e) x.pool(x.B, Math.abs(a.lv - e.lv), 'DP→HP'); },
  M01943: x => x.pool(x.B, 2 * act(x).length, 'DP→HP'),
  M02033: x => x.pool(x.B, sum(x.A, u => x.raw(u, 'ap') + x.raw(u, 'dp')) - sum(x.B, u => x.st(u, 'ap')), 'AP→DP→HP'),
  M02079: x => { const h = first(x.A, u => x.d(u).aff === '헬시리온'); if (!h) return; x.add([h], { ap: x.len(h), hp: x.len(h) }); x.pool(x.B, (x.me.soul.a.대지 || 0) - h.lv, 'DP→HP'); },
  M02233: x => x.pool([...x.B].reverse(), (x.A[0] ? x.len(x.A[0]) : 0) + x.back(x.me, '창공'), 'AP→DP→HP'),
  M02700: x => { const e = x.B.at(-1); if (e) x.pool(x.B, Math.abs(sum(x.A.filter(u => x.d(u).race === '머메이드'), u => u.lv) - e.lv), 'HP'); },
  M02728: x => x.pool(x.B, Math.ceil(sum(x.A.filter(u => x.d(u).race === '머메이드'), u => x.st(u, 'hp')) / 2), 'AP→DP→HP'),
  M02757: x => { if (!x.A.length) return; x.pool([...x.B].reverse(), Math.abs(nameSum(x, x.A) - nameSum(x, x.B.slice(0, x.A.length))), 'HP'); },
  M02914: x => x.pool(x.B, sum(x.me.hand.filter(h => h && x.card(h).t === 'U'), h => h.lvOv ?? x.card(h).lv), 'AP→DP→HP'),

  // ── "N만큼의 유닛" 수 제한 ──
  M02146: x => { const L = x.B.slice(0, x.graveN(x.me, d => d.n === '새들의반란') + 1); x.grant(L, '일반공격'); x.add(L, { ap: u => -x.len(u), dp: u => -x.len(u) }); },
  M02177: x => { const v = u => Math.max(x.len(u), u.lv); x.add(x.A.filter(u => x.d(u).aff === '길단').slice(0, x.both(x.me, '은밀한거래') + 1), { ap: v, hp: v }); },
  M02183: x => { const h = x.both(x.me, '홀리윈드'), up = x.hand(x.foe).length, dn = Math.max(0, x.hand(x.me).length - 1); x.add(x.A.filter(u => x.d(u).aff === '나이트').slice(0, h), { ap: up, hp: up }); x.add(x.B.slice(0, h + 1), { ap: -dn, dp: -dn }); },
  M02243: x => { const f = x.A.filter(u => x.d(u).race === '페어리').length; if (!f) return; const v = u => -(f + (u.st?.length || 0)); x.add(x.B.slice(0, x.both(x.me, '소울트위스트') + 2), { dp: v, hp: v }); },
  M02249: x => { const s = x.A.filter(u => x.d(u).aff === '샌드').length, v = u => -(s + x.len(u)); x.add(x.B.slice(0, x.both(x.me, '샌드블레싱') + 1), { ap: v, dp: v, hp: v }); },
  M02710: x => { const v = u => -x.st(u, 'dp'); x.add(x.B.slice(0, x.A.filter(u => x.d(u).aff === '헬시리온').length), { ap: v, dp: v, hp: v }); },

  // ── 대상 거름(종족·소속·속성·능력·특수기술)이 빠지던 것 ──
  M01315: x => x.grant(x.A.filter(u => x.d(u).at === '숲'), '치명공격'),
  M01700: x => { const L = x.A.filter(u => x.d(u).aff === '루나틱'); x.add(L, { dp: u => Math.ceil(x.st(u, 'ap') / 2) }); x.grant(L, '연속공격'); },
  M02707: x => { const up = new Set(x.A.filter(u => x.d(u).aff === '노블').map(u => x.up(u))); x.morph(x.B.filter(u => up.has(u.lv)), '농민'); },
  M02809: x => { const n = x.A.filter(u => x.skill(u) === '일반공격').length; x.add(x.B.filter(u => x.skill(u) !== '일반공격'), { ap: -n, hp: -n }); },
  M02836: x => { const n = x.B.length + 1; x.add(x.A.filter(u => x.d(u).aff === '촉나라'), x.A.length >= 3 ? { ap: n, hp: n } : { hp: n }); },
  M02898: x => { x.addT(x.A.filter(u => x.d(u).race === '놀').slice(0, 2), { ap: 1, hp: 1 }, 'permanent'); const t = x.B.at(-1); if (t && x.A.length) x.status([t], '고갈', x.A.length); },
  M02905: x => { const v = u => (u.kills || 0) + 1; x.add(x.A.filter(u => x.d(u).at === '불'), { ap: v, hp: v }); x.add(x.B, { ap: u => -v(u), hp: u => -v(u) }); },
  M02972: x => { const n = x.attrKinds(); x.add(x.A.filter(u => x.d(u).race === '아바타'), { ap: n, hp: n }); for (const h of x.hands(x.me)) if (x.hd(h).t === 'U' && x.hd(h).race === '아바타') h.hm = [...(h.hm || []), { s: 'ap', d: n }, { s: 'hp', d: n }]; },   // 핸드의 아바타도
  M02973: x => { const L = x.A.filter(u => x.d(u).race === '아바타'); x.grant(L, '밴딩어택'); x.addT(L, { hp: 1 }, 'permanent'); x.handMod(x.me, d => d.t === 'U' && d.race === '아바타', { hp: 1 }); },
  M03195: x => { const n = x.handEmpty(x.me) + x.handEmpty(x.foe); x.add(x.B.filter(u => ['마법', '야수', '만능'].some(e => x.eq(u, e))), { ap: -n, hp: -n }); },

  // ── 뒤 단계가 실행되지 않던 것 ──
  M02289: x => { const n = x.A.filter(u => x.d(u).race === '엔젤').length; x.add(x.B, { ap: -n, hp: -n }); const u = first(x.A, v => x.d(v).race === '엔젤' && v.lv <= 5 && x.d(v).dp < 50); if (u) x.make(x.d(u).n, 'last', 1, false, u.owner, u.card.id); },
  M02697: x => { const i = x.me.grave.findIndex(c => x.card(c).t === 'I' && x.card(c).at === '불'); if (i < 0) return; if (x.addHand(x.me, x.me.grave[i])) x.me.grave.splice(i, 1); x.add(x.B.slice(0, 2), { ap: -3, hp: -3 }); },
  M02983: x => { const h = x.me.hand.find(c => c && x.card(c).t === 'U' && x.card(c).race === '엘레멘탈'); if (!h) return; const d = x.card(h); h.id = x.idOf('정령의서클릿', 'I'); h.made = true;
    const both = d.n === '냉염의정령'; if (both || d.at === '물') x.add(x.A.slice(0, 3), { ap: 3, hp: 3 }); if (both || d.at === '불') x.add(x.B.slice(0, 3), { ap: -2, hp: -2 }); },
  // ── 뫼비우스: "특수능력" 거름이 빠지던 카드 ──
  U05020: { on_attack: mobius },
  U05021: { on_attack: mobius },
  U05022: { on_attack: mobius },
  U05023: { on_attack: mobius },
  U05024: { on_attack: mobius },
  U05025: { on_attack: mobius },
  U05026: { on_attack: mobius },
  U05115: { on_attack: mobius, shadow: [mobiusAura] },
  U05116: { on_attack: mobius, shadow: [mobiusAura] },
  U05117: { on_attack: mobius, shadow: [mobiusAura] },
  U05118: { on_attack: mobius, shadow: [mobiusAura] },
  U05119: { on_attack: mobius, shadow: [mobiusAura] },
  U05121: { on_attack: mobius, shadow: [mobiusAura] },
  U07821: { on_attack: mobius },
  U07822: { on_attack: mobius },
  U07823: { on_attack: mobius },
  U07824: { on_attack: mobius },
  U07825: { on_attack: mobius },
  U07826: { on_attack: mobius },
  U07827: { on_attack: mobius },
  // 태세킬러: 코인 +1은 "자신 제외" 첫 유닛
  U05210: { shadow: [null, x => x.coin(x.A.filter(u => u !== x.self).slice(0, 1), 1)] },
  // 바리데기: "자신을 제외한 행동 가능한, 유지비가 가장 많은 유닛"
  U07605: { on_attack: x => { if (x.ap < 1) return; const t = x.A.filter(u => u !== x.self && !u.acted && !x.stun(u)).reduce((b, u) => (!b || x.up(u) > x.up(b) ? u : b), null); if (t) for (const n of ['하급강화', '하급생명회복', '하급히어로']) x.status([t], n, 2); } },
  // 증오확산: 적 1번이 아니라 자신을 공격한 유닛 + 앞에서부터 행동 가능한 첫 유닛(원작) (custom_s3과 같게)
  U07146: { on_defend: x => { if (!x.other) return; const t = x.B.find(v => v !== x.other && !v.acted && !x.stun(v)); x.add([x.other, t].filter(Boolean), { ap: -1, dp: -1, hp: -1 }); } },
  // 「자신 제외한 아군 필드 유닛 1」 오라
  U05209: { shadow: [null, x => x.coin(x.A.filter(u => u !== x.self).slice(0, 1), 1)] },
  U05212: { shadow: [null, x => { for (const u of x.A.filter(u => u !== x.self).slice(0, 1)) u.mods.push({ s: 'rate', d: 0.1, until: 'turn', src: x.src?.id }); }] },
  U05213: { shadow: [null, x => { for (const u of x.A.filter(u => u !== x.self).slice(0, 1)) u.mods.push({ s: 'rate', d: 0.1, until: 'turn', src: x.src?.id }); }] },
  // 「적 필드 행동가능 다음 유닛」: 행동불능·행동완료 유닛은 건너뜀
  U08112: { on_attack: x => { const t = x.B.find(u => x.other && u.slot > x.other.slot && !u.acted && !x.stun(u)); if (t) x.status([t], '행동불능', 1); } },
  // 하급중독공격: 「상대 보유상태 없으면 하급중독, 있으면 감소(DP에 막히면 공방만)」 — 둘 중 하나만
  U05894: poisonAtk, U06666: poisonAtk, U07341: poisonAtk, U06534: poisonAtk,
  // 더블소울: 글은 「다음턴 생성 소울 +2 (자신의 속성)」
  U04925: { on_attack: x => { if (x.ap < 1) return; const at = x.d(x.self).at; if (at && at !== '무') x.me.nextSoul.a[at] = (x.me.nextSoul.a[at] || 0) + 2; x.me.nextSoul.t += 2; } },
};
