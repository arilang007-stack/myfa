// A3 점검: 카드 글과 effects.json 행이 다른 카드의 직접 코드. custom.js 맨 뒤에서
//   for (const [k, v] of Object.entries(CUSTOM_A3)) CUSTOM[k] = { ...(CUSTOM[k] || {}), ...v };
// 로 덮어쓴다(담당 카드에는 기존 직접 코드가 없음).
const P = {};
const STATS = ['ap', 'dp', 'hp'];

// 석화공격: 같은 DP+1 행이 두 번 있어 +2가 됨
P.U05194 = { on_attack: x => { const o = x.other; if (x.ap < 1 || !o) return; x.set([o], { ap: 0 }); x.add([o], { dp: 1 }); } };

// 포인트배리어: AP/HP -3은 1번 칸이 아니라 상대 유닛. 리더쉽오라: 같은 소속, 자신 제외(행에 조건이 없어 자신·타 소속까지 +1)
const barrier = {
  drop: ['on_attack'],
  atkSeal: x => { const o = x.other; if (!o || x.ap >= 1) return; o.sealed = 'perm'; x.S.log.push({ e: 'sealed', p: o.owner, slot: o.slot }); x.addT([o], { ap: -3, hp: -3 }, 'permanent'); },
  skipRow: r => r[0] === 'passive' && !r[1] && r[2] === 'all_allies',
  passive: a => { if (!a.d.aff || a.d.aff === '없음') return; for (const t of a.field()) if (t !== a.self && a.card(t).aff === a.d.aff) a.add({ ap: 1, hp: 1 }, t); },
};
for (const id of ['U06266', 'U06267', 'U06270']) P[id] = barrier;

// 강한증오는 섀도우로 받았을 때만. 행에 G 표시가 없어 받지 않아도 발동
for (const id of ['U07338', 'U07339', 'U07340', 'U07341', 'U07342', 'U07343', 'U07344']) P[id] = { drop: ['on_destroy'], skills: { 강한증오: { on_destroy: x => x.add(x.B, { ap: -1, hp: -1 }) } }, shadow: [x => x.addOwn([x.self], '강한증오')] };

// 기술무력화: 먼저 일반공격으로 바꾸면 "특수능력 보유" 조건이 거짓이 되어 AP/DP=0이 빠짐 → 한 번에 처리
P.U04890 = {
  drop: ['on_attack'],
  atkSeal: x => { const o = x.other; if (!o || x.ap < 1 || o.sealed || x.skill(o) === '일반공격') return; o.sealed = 'turn'; x.S.log.push({ e: 'sealed', p: o.owner, slot: o.slot }); x.set([o], { ap: 0, dp: 0 }); },
};

// ---------- 소환 때 "상태 부여 후 바로 해제" ----------
// 마크딜리트: 적 필드 유닛 전체의 기호(▼★▲) 영구 삭제
P.U08211 = { on_summon: x => { for (const u of x.B) { for (const k of STATS) { u.mods = u.mods.filter(m => m.s !== 'sym:' + k); u.mods.push({ s: 'symrm:' + k, syms: ['▼', '★', '▲'], until: 'perm' }); } x.S.log.push({ e: 'symbol', p: u.owner, slot: u.slot, op: 'remove_symbol', value: 'symbol=▼,★,▲' }); } } };
// 어스퀘이크: 자신 제외 아군 2 물리데미지. 다른 유닛이 없으면 자신 영구히 0/0/1
P.U05763 = {
  on_summon: x => {
    const u = x.self, others = x.A.filter(t => t !== u);
    if (others.length) { x.phys(others, 2); x.slay(others); return; }
    for (const [s, set] of [['ap', 0], ['dp', 0], ['hp', 1]]) u.mods.push({ s, set, until: 'perm' });
    u.dmg = 0;
  },
};
// 어스아머: 자신 제외 아군 영구히 AP+1, HP+1
P.U05770 = { on_summon: x => x.addT(x.A.filter(t => t !== x.self), { ap: 1, hp: 1 }, 'permanent') };

// ---------- 카드 글에만 있고 행이 없는 소환 상태 ----------
P.U05289 = { on_summon: x => x.status([x.self], '스피시즈', 3) };
P.U04126 = { on_summon: x => x.status([x.self], '훈련', Infinity) };

// 쉐이프쉬프팅: 적 필드 유닛이 더 많으면 변경 유닛, 아니면 기본 유닛(U04183과 같은 방식)
const shift = (base, alt) => x => {
  if (x.stName !== '쉐이프쉬프팅') return false; if (x.S.summoning === x.self) return;   // 소환한 순간에는 바뀌지 않음(원작)
  const u = x.self, want = x.B.length > x.A.length ? alt : base;
  if (u.card.id === want) return;
  x.morphTo(u, want);
  const n = x.me.field[u.slot];
  if (n && n !== u && n.kind === 'U') x.status([n], '쉐이프쉬프팅', Infinity);
};
const becomes = x => x.status([x.self], '쉐이프쉬프팅', Infinity);
P.U04181 = { on_summon: becomes, on_status_start: shift('U04181', 'U04352') };   // 아크데빌
P.U04182 = { on_summon: becomes, on_status_start: shift('U04182', 'U04353') };   // 타이탄
P.U04185 = { on_status_start: shift('U04185', 'U00748') };                       // 레스베르크

// 포비든소울: 생성 유소울이 자신과 같은 속성만이 아니면 능력 제거(U06877~882와 같은 처리)
P.U04335 = {
  on_status_start: x => {
    if (x.stName !== '포비든소울') return false;
    if (x.pureSoul(x.d(x.self).at)) return;
    x.grant([x.self], '일반공격');
    if (!x.self.noAbility) { x.self.noAbility = true; x.S.log.push({ e: 'abilityGone', p: x.self.owner, slot: x.self.slot }); }
  },
};

// 중급 히어로: 히어로 공체(1~5:AP+1, 6~10:HP+1 …) + 같은 속성 유소울만 만드는 지형 수에 따른 코인
const heroBonus = n => {
  if (n <= 0) return [0, 0, 0];
  if (n <= 5) return [1, 0, 0];
  if (n <= 10) return [0, 0, 1];
  if (n <= 15) return [1, 0, 1];
  const v = [1, 1, 1];
  for (let k = 17; k <= Math.min(30, n); k++) v[(k - 17) % 3] += 1;
  return v;                                                        // [AP, DP, HP]
};
P.U05291 = {
  on_status_start: x => {
    if (x.stName !== '중급히어로') return false;
    const u = x.self, at = x.d(u).at, prod = L => (L.prodOv || x.S.cards[L.id].prod)?.a || {};
    const only = L => { const e = Object.entries(prod(L)).filter(([, v]) => v > 0); return e.length > 0 && e.every(([k]) => k === at); };
    if (x.pureSoul(at)) {
      const n = x.me.back.reduce((s, L) => s + (prod(L)[at] || 0), 0), [ap, dp, hp] = heroBonus(n);
      x.add([u], { ap, dp, hp });
    }
    const n = x.me.back.filter(only).length;
    const coin = n >= 10 ? { ap: 2, dp: 2, hp: 2 } : n >= 8 ? { ap: 2, hp: 2 } : n >= 6 ? { ap: 1, dp: 1, hp: 1 } : n >= 1 ? { ap: 1, hp: 1 } : {};
    for (const [k, d] of Object.entries(coin)) u.mods.push({ s: 'coin_' + k, d, until: 'turn', src: 'st' });
    if (n >= 10) u.mods.push({ s: 'rate', d: 0.05, until: 'turn', src: 'st' });
  },
};

// 상성효과(코인률+20%)는 상성카드 오데나사스가 있을 때만. 행에 상성 표시가 없어 항상 켜짐
P.U03474 = {
  skipRow: r => r[0] === 'passive' && r[4] === 'coin_rate=+20%' && !r[8],
  passive: a => { if (a.field().some(t => t !== a.self && a.card(t).n === '오데나사스')) a.rate(0.2); },
};

// 그림자제거: 카드 글에는 있는데 행이 없음. 섀도우를 가진 첫 적 유닛의 섀도우를 전부 영구 제거(U07809와 같게)
const unshadow = x => {
  for (const u of x.B) {
    const ks = (x.S.ab?.[u.card.id]?.sh || []).map((sh, i) => (sh.c && !(u.shGone || []).includes(i) ? i : -1)).filter(i => i >= 0);
    if (u.noAbility || !ks.length) continue;
    for (const k of ks) { (u.shGone = u.shGone || []).push(k); x.S.log.push({ e: 'shadowGone', p: u.owner, slot: u.slot, k }); }
    return;
  }
};
P.U07805 = { selfDie: unshadow };
P.U07808 = { selfDie: unshadow };

// 타임코인: 소울코스트 때 코인 수치의 앞자리(개당 수치)를 턴의 1의 자리로(0이면 1)
P.U04187 = {
  on_status_start: x => {
    if (x.stName !== '타임코인') return false;
    const u = x.self, per = x.turn % 10 || 1;
    u.coin = Object.fromEntries(STATS.map(k => [k, u.coin[k] ? { ...u.coin[k], per } : u.coin[k]]));
    if (u.coinEff) for (const k of STATS) if (u.coinEff[k]) u.coinEff[k] = { ...u.coinEff[k], per };
  },
};

// 섀도우쉬프트: "유지비가 하나 남을 때까지"(최소 1). 행에 하한이 없어 0까지 줄어듦
const upkeepShift = x => { const u = x.self; if ((x.card(u.card).up || 0) + (u.upd || 0) - (u.handUp || 0) > 1) u.upd = (u.upd || 0) - 1; };
for (const id of ['U06276', 'U06278', 'U05224']) P[id] = { shadow: [upkeepShift] };

// 포춘크래쉬: 자신의 포춘오오라도 제거(직접 코드가 오라를 맡아 제거 뒤에는 적용하지 않음)
const holdsFortune = (a, t) => (a.S.effects[t.card.id] || []).some(r => /포춘오오라 보유 유닛 제외/.test(r[1]));
P.U08099 = {
  skipRow: r => r[0] === 'passive' && r[2] === 'all_allies',
  passive: a => {
    if (a.self.noFortune) return;
    const odd = a.me.back.length % 2 === 1;
    for (const t of a.field()) {
      if (holdsFortune(a, t)) continue;
      if (!odd) { a.rate(0.2, t); continue; }
      for (const k of STATS) if (t.coin[k] && t.coin[k].op !== '-') a.coin({ [k]: 1 }, t);
    }
  },
  shadow: [x => { const u = x.self; u.noFortune = true; (u.shGone = u.shGone || []).push(0); x.add(x.A, { ap: 2, hp: 2 }); }],
};

// 기억주입: "다음 위치 행동가능 유닛"(행동 끝난 유닛이면 발동 안 함)
P.U08031 = {
  on_attack: x => {
    if (x.ap < 1) return;
    const s = x.other ? x.other.slot : -1, n = x.B.find(u => u.slot > s && u !== x.other);
    if (!n || n.acted) return;
    n.sealed = 'perm'; x.S.log.push({ e: 'sealed', p: n.owner, slot: n.slot });
  },
};

export default P;
