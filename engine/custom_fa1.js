// A1 점검 수정분. custom.js 맨 뒤에 덮어씀(typeof v === 'function' ? v : {...CUSTOM[k], ...v}).
// rows(기존 행) = 실행 행 바로잡기(engine.patch의 initCards가 적용, effects.json 파일은 그대로). 여러 번 적용해도 같음.
const set = (rows, pick, to) => rows.map(r => (pick(r) ? to(r) : r));
const at = (r, i, v) => r.map((x, j) => (j === i ? v : x));
export const FIX = {};

// 연속공격: "AP 1 감소 후 x2" — 행이 AP를 먼저 1 깎고 다시 (AP-1)x2 를 해서 2가 깎였음
const rush = rows => rows.filter(r => !(r[0] === 'on_attack' && r[2] === 'self' && r[3] === 'modify_stats' && r[4] === 'ap=-1'));
for (const id of ['I00149', 'I00941', 'I01258', 'I01346']) FIX[id] = { rows: rush };

// 화염공격: "(DP에 막힐 시 무효)" — DP-1이 막혀도(공격 전에) 적용됐음. 유닛 화염공격과 같이 막히지 않았을 때 DP-1·HP-1
const fire = rows => {
  const hp = rows.find(r => r[0] === 'on_attack' && r[2] === 'opponent' && r[4] === 'hp=-1' && /막히지/.test(r[1]));
  return !hp ? rows : set(rows, r => r[0] === 'on_attack' && r[2] === 'opponent' && r[4] === 'dp=-1' && !/막히지/.test(r[1]), r => at(at(r, 1, hp[1]), 7, hp[7]));
};
for (const id of ['I01136', 'I01256', 'I01299', 'I01320', 'I00964', 'I01027', 'I01313', 'I01016', 'I00999', 'I01084']) FIX[id] = { rows: fire };

// 에린: 유닛 직접 코드(passive)와 아이템 상성 행이 같은 상성을 두 번 줬음 → 아이템 쪽만 남김
FIX.U04331 = { passive: () => {} };

// 글에는 있는데 행에 없는 것: 같은 형태의 상시 행을 더함
const add = (cond, op, value, partner) => rows => rows.some(r => r[1] === cond && r[3] === op && r[4] === value) ? rows
  : [...rows, ['passive', cond, 'equipped_unit', op, value, 'while_equipped', rows[0][6], '', ...(partner ? [[[partner, '']]] : [])]];
FIX.I00952 = { rows: add('', 'modify_coin', 'coin_rate=+5%') };                        // 봉인함 +5%
FIX.I01090 = { rows: add('', 'modify_coin', 'ap_coin=+2') };                           // 악령의악보 AC+2
FIX.I01081 = { rows: add('', 'modify_coin', 'ap_coin=+1') };                           // 할로윈로드 AC+1
FIX.I01045 = { rows: add('상성카드=고대의기사', 'modify_stats', 'hp=+1', '고대의기사') };
FIX.I01046 = { rows: add('상성카드=고대의기사', 'modify_stats', 'dp=+1', '고대의기사') };
FIX.I01047 = { rows: add('상성카드=고대의기사', 'modify_stats', 'ap=+1;hp=+1', '고대의기사') };

// 백곰가죽 "+2/=1/+2": AP가 +2가 아니라 2로 고정 설정돼 있었음
FIX.I00801 = { rows: rows => set(rows, r => r[3] === 'set_stats' && r[4] === 'ap=2', r => at(at(r, 3, 'modify_stats'), 4, 'ap=+2')) };
// 마나콜렉터 "0/0/=7": 0은 변화 없음인데 AP·DP를 0으로 만들었음
FIX.I01665 = { rows: rows => set(rows, r => r[3] === 'set_stats' && r[4] === 'ap=0;dp=0;hp=7', r => at(r, 4, 'hp=7')) };

// 하급중독공격(아이템): "있으면 공방체 1씩 감소(DP에 막힐시 공방 1씩)" — 막히면 공방체 감소와 공방 감소가 둘 다,
// 상태가 없는 상대도 막히면 공방이 더 깎였음. 같은 글의 유닛(U05894) 행처럼 조건을 나눔
// 둘 다 공격 판정 뒤에 차례로 보므로, "상태 있음" 행을 상태부여 행보다 앞에 둠(방금 건 중독에 다시 걸리지 않게)
const poison = rows => [...rows].sort((x, y) => (x[3] === 'apply_status') - (y[3] === 'apply_status')).map(r => {
  if (r[0] !== 'on_attack' || r[3] !== 'modify_stats') return r;
  if (r[4] === 'ap=-1;dp=-1;hp=-1') return at(at(r, 1, 'AP≥1; 상대 보유상태 있음; 공격이 DP에 막히지 않음'), 7, 'P');
  return r[4] === 'ap=-1;dp=-1' && !r[1].includes('보유상태') ? at(r, 1, 'AP≥1; 상대 보유상태 있음; 공격이 DP에 막힘') : r;
});
for (const n of [57, 58, 59, 60, 61, 62, 63]) FIX['I014' + n] = { rows: poison };

// ── 마법: 글의 대상 조건·대상 수가 행에 없던 것(직접 코드) ──
const race = (x, u) => x.d(u).race, aff = (x, u) => x.d(u).aff;
const top = L => (L.length ? [L.reduce((a, b) => (b.lv > a.lv ? b : a))] : []);
const smod = (u, k, v) => { if (v) u.mods.push({ s: k, d: v, until: 'turn', src: 'st' }); };
const soldiers = x => x.A.filter(u => aff(x, u) === '솔져' || aff(x, u) === '머시너리');
FIX.M02915 = { activated: x => { const L = soldiers(x); for (const s of ['데스', '광폭화', '하급강화']) x.status(L, s, 3); } };
FIX.M01910 = { activated: x => { const L = soldiers(x); for (const s of ['광폭화', '데스']) x.status(L, s, 3); } };
FIX.M03087 = { activated: x => {
  x.status(x.A.filter(u => aff(x, u) === '크록스교국').slice(0, 2), '중급강화', 2);
  const n = x.A.filter(u => u.st?.length).length; if (n) x.add(x.B, { ap: -n, hp: -n });
} };
const count = (x, f) => x.A.filter(f).length;
FIX.M02780 = { activated: x => { const n = count(x, u => race(x, u) === '엘프'); if (n) x.status(x.B.slice(0, n + 1), '엘븐송', 2); } };
FIX.M02706 = { activated: x => { const n = new Set(x.A.filter(u => aff(x, u) === '칭고르').map(u => race(x, u))).size; x.status(x.B.slice(0, n), '추락', 2); } };
FIX.M02889 = { activated: x => x.status(x.B.slice(0, count(x, u => aff(x, u) === '미스트캐슬')), '프리즈', 2) };
FIX.M02891 = { activated: x => x.status(x.B.slice(0, count(x, u => race(x, u) === '터틀')), '스턴', 2) };
FIX.M02796 = { activated: x => { const n = count(x, u => race(x, u) === '고블린'); if (n) x.status(x.B.filter(u => u.lv % 2 === n % 2), '추락', 1); } };
FIX.M01873 = { activated: x => {
  const n = x.foe.soul.t - Object.values(x.foe.soul.a).reduce((a, b) => a + b, 0);
  x.status(x.B.filter(u => x.raw(u, 'dp') === n), '속박', 1);
} };
FIX.M01886 = { activated: x => x.status([...top(x.A), ...top(x.B)], '금욕', 4) };
FIX.M01999 = { activated: x => {
  const m = x.A.filter(u => x.eq(u, '마법')).at(-1);
  if (m) x.status(x.B.filter(u => u.lv < m.lv).slice(0, 2), '중급불안정', 3);
} };
FIX.M01863 = { activated: x => {
  const g = x.A.find(u => race(x, u) === '자이언트'); if (!g) return;
  const L = x.B.filter(u => !x.has(u, '추락'));
  x.status([L.find(u => u.lv >= g.lv), L.find(u => u.lv < g.lv)].filter(Boolean), '추락', 2);
} };
// 슬라임진격: 유지턴 = 핸드 빈 공간 수 / 핸드 카드 수. 두 상태의 동작은 다른 카드(M03211·M02892)의 직접 정의와 같음
FIX.M03154 = {
  activated: x => {
    const [a, b] = x.A.filter(u => race(x, u) === '슬라임'), e = x.handEmpty(x.me), h = x.hand(x.me).length;
    if (a && e) x.status([a], '거대화', e);
    if (b && h) x.status([b], '중급연합', h);
  },
  statuses: {
    거대화: { on: x => { const u = x.self; smod(u, 'ap', x.st(u, 'ap')); smod(u, 'hp', x.st(u, 'hp')); if (u.lvBack == null) u.lvBack = u.lv; u.lv += 3; } },
    중급연합: { on: x => { const k = x.kind(x.self), n = x.A.filter(u => x.kind(u) === k).length; smod(x.self, 'ap', n); smod(x.self, 'hp', n); } },
  },
};
// 실력행사: 아이언실드 상태의 동작이 없었음(다른 카드의 같은 이름 정의와 같게). 시간이 안 적힌 DP 감소는 그 턴만
FIX.M02303 = {
  rows: rows => rows.map(r => (r[3] === 'modify_stats' && r[2] === 'all_enemies' ? at(r, 5, 'n_turns:1') : r)),
  states: { 아이언실드: {
    start: x => { const u = x.self, n = x.A.filter(a => x.kind(a) === x.kind(u)).length; x.add([u], { ap: n, dp: n, hp: n }); x.grant([u], '강철화', 'n_turns:2'); if (u.gsk) u.gsk.stateOf = '아이언실드'; },
    end: x => { if (x.self.gsk?.stateOf === '아이언실드') x.self.gsk = null; },
  } },
};
// 엑소시즘: 속죄 상태의 동작이 없었음(같은 이름의 인첸트 E00638 정의와 같게)
FIX.M02713 = { states: { 속죄: {
  start: x => { const k = x.self.kills || 0; if (k) x.add(x.A, { ap: -k, dp: -k }); },
  end: x => x.morphTo(x.self, 'U00548'),
} } };
// 섀도우비스트: "아군·적군 야수 유닛 수"가 세어지지 않아 피해 0
FIX.M00075 = { activated: x => { const L = [...x.A, ...x.B]; x.hp(L, L.filter(u => x.eq(u, '야수')).length); } };
// 마녀의총애: 위치 소속은 아군 피해에서 빠지고, 모두 위치 소속이면 4 대신 5(행은 9가 됨)
FIX.M02956 = { activated: x => {
  const n = x.only(d => d.aff === '위치') ? 5 : 4, L = x.B.slice(0, x.A.length), mine2 = x.A.filter(u => aff(x, u) !== '위치');
  x.hp(L, n); x.hp(mine2, 2);
} };
// 음침한광산: 뒤의 증가는 "드워프 종족 유닛 1"
FIX.M02988 = { activated: x => {
  const t = x.S.turn % 10;
  x.hp1(x.B.slice(0, 2), u => Math.abs(t - x.st(u, 'ap')));
  const d = x.A.find(u => race(x, u) === '드워프'); if (d && t) x.add([d], { ap: t, hp: t });
} };
// 합심·질투 상태의 기술이 없었음(같은 상태를 쓰는 유닛 U04685의 정의와 같게)
const holds = (u, name) => !!u.xsk?.some(t => t.name === name);
const gift = (kind, skill) => ({ on: x => x.addOwn([x.self], skill), end: x => { x.self.xsk = (x.self.xsk || []).filter(t => t.name !== skill); } });
const giftSkills = {
  합심공격: { on_attack: x => { if (x.ap < 1) return; const n = x.A.filter(u => u !== x.self && holds(u, '합심공격')).reduce((v, u) => v + x.st(u, 'ap'), 0); if (n) x.fx.bonus += n; } },
  질투방어: { on_damaged: x => { const o = x.other; if (!o) return; const n = Math.max(0, x.fx.power != null ? x.fx.power : x.st(o, 'ap')) + x.fx.bonus; if (!n) return; const L = x.A.filter(u => u !== x.self && holds(u, '질투방어')); x.phys(L, n); x.slay(L); } },
};
FIX.M01917 = { statuses: { 합심: gift('합심', '합심공격') }, skills: giftSkills };
FIX.M01918 = { statuses: { 질투: gift('질투', '질투방어') }, skills: giftSkills };
// 카르티나의창: 대상은 "아군 남은 빛소울(없으면 빛소울+1)과 유지비가 같은 적 유닛 1". 크리티컬데스 동작은 M03035 정의 + 추락
FIX.M01895 = {
  activated: x => {
    const n = x.me.soul.a.빛 || 0, t = x.B.find(u => x.up(u) === n) || x.B.find(u => x.up(u) === n + 1); if (!t) return;
    t.acted = true; x.status([t], '행동불능', 1); x.status([t], '크리티컬데스', 1);
  },
  statuses: { 크리티컬데스: { end: x => { const u = x.self; if (!x.live(u)) return; const F = x.me.field, k = u.kills || 0, near = [F[u.slot - 1], F[u.slot + 1]].filter(v => v?.kind === 'U'); x.vanish([u]); if (k) x.status(near, '추락', k); } } },
};
// 최후의화살: 조건이 언제나 거짓이라 발동하지 않았음. 이름 넷은 "하나라도 있으면"(questions.md)
FIX.M03447 = { activated: x => {
  const names = ['린', '성주의아들', '자크더애로우', '작은성주'];
  if (x.me.soul.t - Object.values(x.me.soul.a).reduce((a, b) => a + b, 0) < 1 || !x.A.some(u => names.includes(x.d(u).n)) || !x.B.length) return;
  const t = x.B.reduce((a, b) => (x.st(b, 'hp') > x.st(a, 'hp') ? b : a)); x.status([t], '표적', 1);
  const front = x.foe.field.find(u => u?.kind === 'U'); if (front) x.hp([front], x.handEmpty(x.me));
} };
// 매직랜드 L00115~120·172: 소각할 유소울이 없어도 발동해 소울이 음수가 됐고, "X속성 유닛" 대신 앞자리 유닛에게 걸렸음
// (다른 매직랜드의 직접 코드 custom_z.js와 같은 방식)
const burn = (x, k) => { const v = x.me.soul; if ((v.a[k] || 0) < 1 || v.t < 1) return false; v.a[k]--; v.t--; return true; };
const land = (k, f) => ({ magicLand: true, soul: x => { if (!burn(x, k)) return false; f(x, x.A.filter(u => x.d(u).at === k)); } });
FIX.L00115 = land('불', (x, L) => x.add(L.slice(0, 2), { ap: 1 }));
FIX.L00116 = land('물', x => x.add(x.B.slice(0, 2), { ap: -1 }));
FIX.L00117 = land('숲', (x, L) => x.add(L.slice(0, 2), { hp: 1 }));
FIX.L00118 = land('금속', x => x.add(x.B.slice(0, 1), { ap: -1, dp: -1 }));
FIX.L00119 = land('대지', (x, L) => { for (const u of L.slice(0, 1)) x.apply(u, 'modify_coin', 'coin=+1'); });
FIX.L00120 = land('빛', (x, L) => { for (const u of L.slice(0, 3)) x.apply(u, 'modify_coin', 'coin_rate=+10%'); });
FIX.L00172 = land('빛', (x, L) => {
  for (const u of L.slice(0, 3)) {
    const ops = Object.values(u.coin || {}).filter(c => c?.n).map(c => c.op);
    x.apply(u, 'modify_coin', `coin_rate=${ops.length && ops.every(o => o === '-') ? '-' : '+'}10%`);
  }
  if (x.me.back.length >= 7 && x.me.lp >= 1) { x.me.lp -= 1; x.setProd(x.land, {}, 1); }
});
// 소원의달: 지형 생성량(2)에 turn_start 행이 2를 더 줬음
FIX.L00083 = { rows: rows => rows.filter(r => r[0] !== 'turn_start') };

export default FIX;
