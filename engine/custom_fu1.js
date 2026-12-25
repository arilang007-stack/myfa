const AURA4 = new Set('02166 02167 02168 02169 02170 02171 02172 03703 03704 03705 03706 03707 03708 03709 05702 06628 06629 06630 06631 06632 06633 06634'.split(' ').map(v => 'U' + v));
const aura4 = a => {
  const n = a.me.back.length;
  for (const t of a.field()) {
    if (t === a.self || AURA4.has(t.card.id)) continue;
    a.add(n % 2 ? { ap: 2 } : { hp: 2 }, t);
    if (n >= a.S.opt.backfield) a.add({ ap: 1, hp: 1 }, t);
  }
};

// 트랜지션: 핸드 1~2/3~4/5장 지정 공격기술 (custom_s2 의 U04046 과 같은 처리)
const TRANS = ['기술간파', '흡혈공격', '석화공격'];
const trans = x => {
  if (x.stName !== '트랜지션') return false;
  const n = x.hand(x.me).length, name = n === 1 || n === 2 ? TRANS[0] : n === 3 || n === 4 ? TRANS[1] : n === 5 ? TRANS[2] : null, u = x.self;
  if (name) x.grant([u], name, 'n_turns:2');
  else if (u.gsk && !u.gsk.from && TRANS.includes(u.gsk.name)) u.gsk = null;
};
// 비전이터
const visionEat = x => {
  const t = x.other, n = t?.st?.length || 0; if (x.ap < 1 || !n) return;
  if (n === 1) { x.grant([t], '일반공격'); x.toBack([t]); t.acted = true; } else if (n === 2) x.toDeck([t]); else x.kill([t]);
};
const unionStates = x => {
  const u = x.self; x.status([u], '새크리파이스', Infinity); x.status([u], '유니온', Infinity);
  if (!x.has(u, '유니온')) return;
  const d = x.d(u), L = x.A.filter(v => v !== u), r = L.filter(v => x.d(v).race === d.race).length, a = d.aff === '없음' ? 0 : L.filter(v => x.d(v).aff === d.aff).length;
  if (r || a) x.add([u], { ap: r, hp: r, dp: a });
};
const union = { on_summon: unionStates, on_soul_cost: unionStates };
// 길드전사 섀도우 쉬프트: 핸드 유닛 1번의 능력으로 영구변경
const guildShift = x => { const h = x.me.hand.find(h => h && x.card(h).t === 'U'); if (h) { x.self.eqPerm = [...(x.card(h).eq || [])]; x.self.eqOv = [...x.self.eqPerm]; } };
const abilityShift = {
  shadow: [x => x.grantOwn([x.self], '능력분쇄'), guildShift, x => x.add(x.A.filter(u => x.kind(u) === x.kind(x.self)), { ap: 1, dp: 1, hp: 1 })],
  passive: a => { if (a.self.eqPerm) a.self.eqOv = [...a.self.eqPerm]; },
};
// 공격이용: 적 AP를 자신 AP 절반(올림)만큼 낮추고 실제 감소분만 흡수
const absorbAp = x => { const o = x.other; if (x.ap < 1 || !o) return; const n = Math.ceil(x.st(x.self, 'ap') / 2), before = x.st(o, 'ap'); x.add([o], { ap: -n }); const d = before - x.st(o, 'ap'); if (d > 0) x.add([x.self], { ap: d }); };
const honor = to => x => {
  if (x.stName !== '명예의부름') return false;
  if (x.d(x.self).n !== x.S.cards[x.state.src].n) return;
  const h = x.me.hand.find(h => h && x.card(h).t === 'U'), id = x.idOf(to, 'U');
  if (h && id) { h.id = id; h.made = true; delete h.costOv; delete h.lvOv; }
  for (const c of x.me.hand.filter(Boolean)) if (x.card(c).t === 'U' && x.card(c).n === to) c.hm = [...(c.hm || []), ...['ap', 'hp'].map(s => ({ s, d: 1, perm: true }))];
};
// 문명의발전(에피소드 4~6): 핸드의 EP4~6 카드만 레벨 감소 + 에피소드 오라(자신 제외, 1~4)
const EP46 = [['I', 317, 477], ['M', 271, 629], ['U', 548, 1336], ['U', 5564, 5570]];
const ep46 = id => EP46.some(([p, a, b]) => id[0] === p && +id.slice(1) >= a && +id.slice(1) <= b);
const civ = {
  on_attack: x => {
    if (x.ap < 1) return;
    for (const h of x.me.hand) {
      if (!h || !ep46(h.id) || x.card(h).t === 'L') continue;
      const d = x.card(h), c0 = h.costOv || d.cost || { a: {}, t: d.lv || 0 }, cost = { a: { ...(c0.a || {}) }, t: c0.t }, lv = h.lvOv ?? (d.lv || 0);
      if (lv <= 1) continue;
      if (cost.t > Object.values(cost.a).reduce((s, v) => s + v, 0)) cost.t--;
      else { const k = Object.keys(cost.a).find(k => cost.a[k] > 0); if (!k) continue; cost.a[k]--; cost.t--; }
      h.costOv = cost; h.lvOv = lv - 1;
    }
  },
  passive: a => {
    const L = a.field().filter(t => t !== a.self && ep46(t.card.id)); if (!L.length) return;
    const [ap, hp] = [[1, 0], [1, 1], [2, 1], [2, 2]][Math.min(4, L.length) - 1];
    for (const t of L) a.add({ ap, hp }, t);
  },
};

// 포춘 오오라(06271만 오라 구현이 빠져 있었음)
const FORTUNE = new Set('05005 05006 05007 05008 05009 05010 05011 06271 06272 06391 07319 08098 08099 08100 08101 08102 08103 08104'.split(' ').map(n => 'U' + n));
const fortune = a => {
  const odd = a.me.back.length % 2;
  for (const t of a.field()) {
    if (FORTUNE.has(t.card.id)) continue;
    if (odd) a.coin(Object.fromEntries(['ap', 'dp', 'hp'].filter(k => t.coin[k] && t.coin[k].op !== '-').map(k => [k, 1])), t);
    else a.rate(0.2, t);
  }
};

// 리멤브런스(06385만 구현돼 있었음)
const remember = {
  on_status_start: x => { if (x.stName !== '리멤브런스') return false; const n = x.state.total === Infinity ? 3 : Math.min(3, x.state.left + 1); x.add([x.self], { ap: n, hp: n }); },
  on_status_end: x => { if (x.stName !== '리멤브런스') return false; x.vanish([x.self]); },
  turn_start: () => false,
};

// 연합공격: 같은 연합공격을 지닌 '다른' 아군 유닛 수만큼(확정 규칙, 자신 제외)
const unionAtk = x => { if (x.ap >= 1) x.fx.bonus += x.A.filter(u => u !== x.self && x.live(u) && !u.noAbility && !u.sealed && (x.skill(u) || '').split('/').includes('연합공격')).length; };   // '동일한 능력' = 연합공격(사용자 확정 12-19), 장비·마법·야수 계열이 아님

// 프레시어스 4장: 포비든소울(일반공격 부여)과 섀도우쉬프트가 빠져 있었음. 포비든소울 처리는 U06722 계열과 같은 방식
const precious = {
  on_status_start: x => { if (x.stName !== '포비든소울') return false; if (!x.pureSoul(x.self.atOv || x.d(x.self).at)) x.grant([x.self], '일반공격'); },
  shadow: [x => { const u = x.self; if (!u.item) return; const id = u.item.id, lv = x.card(u.item).lv || 0; u.mods = u.mods.filter(m => m.src !== id); if (u.gsk?.src === id) u.gsk = null; x.breakItem(u); const n = Math.ceil(lv / 2); if (n) x.addT([u], { ap: n, hp: n }, 'permanent'); }],
};

export default {
  U06708: precious, U06710: precious, U06712: precious, U06714: precious,
  U06605: { on_status_start: x => { if (x.stName !== '그레이브파워') return false; const n = Math.floor((x.me.grave.length % 10) / 2); if (n) x.add([x.self], { ap: n, hp: n }); x.self.mods.push({ s: 'coin_hp', d: -1, until: 'turn' }); } },   // HC-1 = HP 코인 -1
  // 전설 아이템의 상성 보너스는 아이템 쪽 상성 행이 이미 주므로 직접 더하지 않음(두 번 적용됨)
  U06472: { on_attack: x => { if (x.ap < 1 || !x.other || x.other.lv < 1) return; const name = ['전설의반지', '전설의방패', '전설의갑옷', '전설의목걸이', '전설의왕관', '전설의신발', '전설의검'][Math.min(7, x.other.lv) - 1], id = x.idOf(name, 'I'); if (!id) return; const u = x.self; if (u.item) u.mods = u.mods.filter(m => m.src !== u.item.id); x.equip(u, id); } },
  U06525: { on_summon: x => x.status([x.self], '게더마인드', Infinity), on_damaged: x => { if (x.other && x.other.lv <= x.self.lv && x.fx.hpDmg > 0) x.self.dmg = Math.max(0, x.self.dmg - 1); } },
  U06487: { on_destroy: x => {   // 재생성 유닛의 공체 -2는 그 턴만이 아니라 계속(죽을 때마다 누적)
    if (x.up(x.self) < 1 || x.me.field.filter(u => u && u !== x.self).length >= 4) return;   // 자신까지 5칸이 차 있으면 못 나옴
    const old = new Set(x.me.field);
    x.make(x.card(x.self.card).n, 'last', 1, true, x.me.i, x.self.card.id);
    const u = x.me.field.find(o => o && !old.has(o)); if (!u) return;
    u.upd = (x.self.upd || 0) - 1; u.reco = (x.self.reco || 0) + 1; u.lv = Math.max(1, u.lv - u.reco);   // 유지비가 줄면 레벨도 줄어듦
    x.addT([u], { ap: -2 * u.reco, hp: -2 * u.reco }, 'permanent');
  } },
  U06175: { on_attack: unionAtk }, U06250: { on_attack: unionAtk },
  U06337: { on_attack: x => { x.add(x.A, { hp: 1 }); for (const h of x.me.hand) if (h && x.card(h).t === 'U') h.hm = [...(h.hm || []), { s: 'hp', d: 1 }]; } },
  U06342: { atkHit: x => { if (x.ap >= 2) x.addT([x.self], { ap: -1 }, 'permanent'); } },   // '자신 제외' 영구 AP+1
  U06382: remember, U06384: remember, U06386: remember, U06388: remember,
  U06271: { passive: fortune, turn_start: () => false },
  U06280: { skipSyn: r => r[0] === 'passive' && /장착/.test(r[1]), on_attack: x => { const o = x.other; if (!o || x.ap < 1) return; const a = x.st(o, 'ap'), h = x.st(o, 'hp'); if (a !== h) x.equip(x.self, x.idOf(a > h ? '여신의검' : '여신의투구', 'I')); } },
  U06238: civ,
  U06239: civ,
  U06240: civ,
  U06242: civ,
  U06243: civ,
  U06244: civ,

  // 공포공격: 효과 행(on_attack)의 조건이 엔진에서 해석되지 않아 AP+1이 실행되지 않음
  U01530: { on_attack: x => { if (x.other && x.other.lv <= x.self.lv) x.fx.bonus += 1; } },
  // 4차 강화 오오라: 형제 카드처럼 상시 적용(턴 시작 1회 적용 행은 쓰지 않음)
  U02170: { turn_start: () => false, passive: aura4 },
  U03704: { turn_start: () => false, passive: aura4 },
  // 오오라 행의 조건이 엔진에서 해석되지 않아 전혀 적용되지 않음
  U03707: { passive: aura4 },
  // 상성: '기계병사 → 힘노틱크리처 : HP+1, 코인률+10%' (받는 쪽이 새로 들어왔으면 다음 턴부터)
  U03157: { passive: a => { for (const u of a.field()) if (u !== a.self && /^힘노틱크리[처쳐]$/.test(a.card(u).n) && (u.summonTurn < a.S.turn || a.self.seq > u.seq)) { a.add({ hp: 1 }, u); a.rate(0.1, u); } } },
  // 힘노틱크리처의 '아군에게' 상성 행은 기계병사에게 HP+1·코인률까지 줌(카드 글: 기계병사는 AP+1만, 기계병사 행에 이미 있음)
  U03435: { skipSyn: r => r[2] === 'all_allies' },
  // 상성 '야누스가면 HP+1': 유닛 쪽 조건 없는 상시 hp=+1 행은 가면 없이도 적용됨(가면 쪽 행이 이미 +1을 줌)
  U03354: { skipSyn: r => r[0] === 'passive' && r[1] === '' && r[3] === 'modify_stats' },
  // 정령 아이템 능력치는 아이템 자체가 주므로 유닛 쪽 상시 행은 중복. 상성(용기 AP+1·지혜 DP+1·사랑 HP+1)은 상대가 아이템이라 상성 처리에서 안 걸림
  U03599: {
    skipSyn: r => r[0] === 'passive' && r[3] !== 'grant_skill',
    passive: a => {
      const n = a.self.item && a.card(a.self.item).n;
      const v = { 용기의정령: { ap: 1 }, 지혜의정령: { dp: 1 }, 사랑의정령: { hp: 1 } }[n];
      if (v) a.add(v);
    },
  },
  // 전용 아이템 상성: 아이템 쪽 상성 행과 유닛 쪽 '장착' 행이 같은 보너스라 두 번 적용됨
  U03687: { skipSyn: r => r[0] === 'passive' && /장착$/.test(r[1]) },
  U03711: { skipSyn: r => r[0] === 'passive' && /장착$/.test(r[1]) },
  U03735: { skipSyn: r => r[0] === 'passive' && /장착$/.test(r[1]) },
  // 상성 아이템 장착 보너스: 아이템 쪽(아이템 상성 행·직접 코드)이 이미 주므로 유닛 쪽 '장착' 행을 쓰면 두 번 적용됨
  ...Object.fromEntries('04333 05198 05200 05202 05216 05217 05219 05225 05229 05230 05231 05235 05571'.split(' ').map(n =>
    ['U' + n, { skipSyn: r => r[0] === 'passive' && /장착/.test(r[1]) }])),
  // 같은 이유: 유닛 직접 코드의 상시 보너스가 아이템 직접 코드와 겹침
  U05232: { passive: () => {} },
  U05234: { passive: () => {} },
  U04045: { on_status_start: trans }, U04047: { on_status_start: trans }, U04049: { on_status_start: trans },
  // 상태 둘의 해제 행이 조건(status=…)을 무시하고 함께 실행됨: 고갈 해제(D.end)에서는 변신하지 않게
  U04477: { on_status_end: x => { if (x.stName === '순교') x.morphTo(x.self, x.idOf('순수한영혼', 'U')); } },
  U04479: { on_status_start: x => x.stName === '훈련' ? 'table' : false },                 // 훈련 행이 실행되지 않음 → 상태표(훈련·속박) 사용
  // 혼령매료: '아군 필드 맨뒤로 이동' = 적 유닛을 내 필드로 (전에는 상대 필드 안에서만 뒤로 감)
  U04485: { atkHit: x => {
    const o = x.other; if (!o || !x.live(o) || x.fx.hpDmg !== 0) return;
    x.status([o], '속박', 1); x.grant([o], '일반공격');
    const P = x.me, i = P.field.findLastIndex(Boolean) + 1;
    if (x.live(o) && i < P.field.length) { x.S.players[o.owner].field[o.slot] = null; P.field[i] = o; o.owner = P.i; o.slot = i; }
  } },
  // 핸드·덱 이동/교체는 game.js 가 킬로 세지 않으므로(fx.removed) 킬 수를 빼면 -1 이 됨
  U02115: { on_attack: x => { const o = x.other; if (x.ap < 1 || !(o?.kills > 0)) return; x.set([o], { ap: 0, dp: 0 }); x.toHand([o]); } },
  U03194: { on_attack: x => {
    const t = x.other; if (x.ap < 1 || !t || !(t.kills >= 1)) return;
    x.toBack([t]); t.acted = true;
    const P = x.S.players[t.owner], s = t.slot;
    x.morph([t], '순수한영혼');
    const n = P.field[s];
    if (n && n !== t) n.acted = true;
  } },
  U04640: { on_attack: x => visionEat(x) }, U04667: { on_attack: x => visionEat(x) },
  U04653: { on_attack: x => { if (x.ap >= 1) x.fx.noCounter = x.fx.noCounter || x.other?.st?.length === 1; visionEat(x); } },
  // 유니온 상태(동일 종족 수만큼 AP/HP, 동일 소속 수만큼 DP, 자신 제외)가 베네눔에만 구현돼 있었음
  U05027: union, U05029: union, U05030: union,
  // '상대 유닛이 장비/야수면' = 공격 대상만 (행이 all_enemies 라 적 전체에 걸렸음)
  U05215: { on_attack: x => { const o = x.other; if (x.ap >= 1 && o && (x.eq(o, '장비') || x.eq(o, '야수'))) x.status([o], '중급중독', 3); } },
  // 섀도우 쉬프트 '영구변경'이 다음 턴에 사라짐(eqOv 는 턴 끝에 지워짐) → 05300·05316 과 같은 방식
  U05296: abilityShift, U05304: abilityShift, U05308: abilityShift, U05312: abilityShift, U05320: abilityShift,
  // 핸드 유닛 +1 행은 밴딩어택 설명인데 평소 공격에도 실행됨 → 트라이브어택(추가데미지)만
  U05322: { on_attack: x => { if (x.ap < 1) return; const r = x.d(x.self).race; x.fx.bonus += x.A.filter(u => u !== x.self && x.d(u).race === r).length; } },
  // 그로잉 상태(상태 표)와 카드의 on_soul_cost 행이 함께 실행돼 2배로 성장
  U05486: { on_soul_cost: () => {} }, U05490: { on_soul_cost: () => {} }, U05491: { on_soul_cost: () => {} }, U05492: { on_soul_cost: () => {} }, U05493: { on_soul_cost: () => {} }, U05494: { on_soul_cost: () => {} }, U05495: { on_soul_cost: () => {}, on_attack: x => absorbAp(x) },
  // 공격이용: '감소된 수치만큼' 더해야 하는데 적 AP가 덜 줄어도 AP 절반을 그대로 더함
  U05527: { on_attack: x => absorbAp(x) },
  U05468: { on_attack: x => absorbAp(x) },
  // 실드어택: DP '차이'는 절댓값(USER_CONFIRMED_RULES) — 행이 (자신-상대)라 상대 DP가 크면 더해지지 않았음
  U05851: { on_attack: x => { if (x.ap >= 1 && x.other) x.fx.bonus += Math.abs(x.st(x.self, 'dp') - x.st(x.other, 'dp')); } },
  // '상대 유닛에게' 거는 상태가 행에는 all_enemies → 공격 대상에게만
  U05893: { on_attack: x => { if (x.ap >= 1 && x.other) x.status([x.other], '참', 2); } },
  U05896: { on_attack: x => { if (x.ap >= 1 && x.other) x.status([x.other], '고갈', 3); } },
  U06021: { on_attack: x => { const o = x.other; if (x.ap < 1 || !o) return; o.st = []; o.mods = o.mods.filter(m => m.src !== 'st'); o.stCoin = null; x.status([o], '속박', 2); } },
  // 돌연변이 해제 감소(-2/-2)가 상태표와 카드 행에서 두 번 적용됨
  U05892: { on_status_end: x => { if (x.stName !== '돌연변이') return false; } },
  // 명예의부름 '공체' +1 = AP·HP (DP까지 올리고 있었음)
  U06113: { on_status_start: honor('다르마라자') }, U06114: { on_status_start: honor('카오스제너럴') }, U06115: { on_status_start: honor('소울메이즈') }, U06116: { on_status_start: honor('가이아') }, U06117: { on_status_start: honor('파소에') }, U06118: { on_status_start: honor('사라센') }, U06119: { on_status_start: honor('포') },
};
