// S1조: 2차 유닛 구현. custom_y.js와 같은 형식, custom.js의 기존 키와 키 단위로 병합
import K from './custom_k.js';
import N from './custom_n.js';
import P from './custom_p.js';
import Y from './custom_y.js';
import X from './custom_x.js';
import L from './custom_l.js';
import { CUSTOM } from './custom.js';
import { stat } from './game.js';

const O = {};
const reg = (ids, def) => { for (const id of ids.split(' ')) O['U' + id] = def; };
const pick = (from, k) => { const c = from[k]; if (!c) throw new Error('missing ' + k); return c; };
const noop = () => {};
const perm = (x, list, spec) => x.addT(list, spec, 'permanent');
const handUnit = x => x.me.hand.find(h => h && x.card(h).t === 'U');
const born = (x, name, where = 'last') => { const F = x.me.field, old = new Set(F); x.make(name, where, 1, false, x.me.i); return F.find(u => u && !old.has(u)) || null; };
const nextFoe = x => x.B.find(u => u !== x.other && u.slot > (x.other ? x.other.slot : -1));
const handStatus = (h, name, turns, src) => { h.hst = h.hst || []; if (!h.hst.some(s => s.name === name)) h.hst.push({ name, turns, src }); };

// ---------- 같은 글의 구현 재사용 ----------
reg('05056 05069', pick(K, 'U05049'));
reg('08032 08035 08038', pick(K, 'U08033'));
reg('07114', { drop: ['on_attack'], atkHit: pick(X, 'U00947').atkHit });
reg('07168', pick(L, 'U07163'));
reg('08353 08356', pick(K, 'U08354'));
reg('08359 08361 08364', pick(K, 'U08362'));
reg('08446 08450', pick(X, 'U08447'));

// ---------- 결계해제 ----------
const disenchant = {
  on_kill: x => { const h = x.foe.hand.find(h => h && x.card(h).t === 'U' && !(h.hst || []).some(s => s.name === '결계해제')); if (h) handStatus(h, '결계해제', 3, x.self.card.id); },
  on_status_start: () => 'table',
};
reg('03749 03755 03760 03765 03832 03836 03840 03844 04365 04379 04392 04407 04790 04805 04814 05648 05676', disenchant);
reg('05662', { ...disenchant, turn_start: noop });

// ---------- 트랜지션 ----------
const transition = (stName, byCount) => x => {
  if (x.stName === '추락') return 'table';
  if (x.stName !== stName) return false;
  const [skill, own] = byCount(x.hand(x.me).length);
  if (skill) x.grant([x.self], skill, 'n_turns:2');
  else x.grantOwn([x.self], own, true, 2);
};
const omega = own => n => n >= 1 && n <= 2 ? ['기술간파'] : n <= 4 && n >= 3 ? ['흡혈공격'] : n === 5 ? ['석화공격'] : [null, own];
const middle = own => n => n === 3 || n === 4 ? ['흡혈공격'] : n === 5 ? ['석화공격'] : [null, own];
reg('04044', {
  on_status_start: transition('트랜지션', omega('영혼추출')), on_kill: noop,
  skills: { 영혼추출: { on_kill: x => x.morph(x.B.filter(u => u !== x.other && u.lv >= x.self.lv), '고스트') } },
});
reg('04048', {
  on_kill: noop,
  on_status_start: transition('트랜지션', omega('웨폰콜링')),
  skills: { 웨폰콜링: { on_kill: x => {
    const G = x.me.grave;
    const g = [...G].reverse().find(c => { const d = x.S.cards[c.id]; return d.t === 'I' && d.at === '금속' && (c.lvOv ?? d.lv) <= x.self.lv; });
    if (!g) return;
    let used = false;
    for (const u of x.A.filter(u => u !== x.self && !u.item && x.live(u))) { x.equip(u, g.id); if (u.item?.id === g.id) used = true; }
    if (used) G.splice(G.indexOf(g), 1);
  } } },
});
reg('06797', {
  on_status_start: transition('중급트랜지션', middle('스펠클리닝')), on_kill: noop,
  skills: { 스펠클리닝: { on_kill: x => { while (x.discard(x.foe, d => (d.t === 'M' || d.t === 'E') && d.lv <= x.self.lv)); } } },
});
reg('06801', {
  on_status_start: transition('중급트랜지션', middle('부러진날개')), on_kill: noop,
  on_defend: x => { x.fx.reduce += x.other?.kills || 0; },   // 홀리디펜스
  skills: { 부러진날개: { on_kill: x => x.status(x.B.filter(u => u !== x.other && u.lv >= x.self.lv), '추락', 3) } },
});

// ---------- 드래곤피어 · 드래곤컨슘 ----------
for (const [id, name] of [['06203', '티니아의사병'], ['06207', '리틀엔젤']])
  reg(id, { on_kill: x => { const u = born(x, name); if (u) x.status([u], '드래곤컨슘', Infinity); }, on_soul_cost: noop, on_status_start: pick(Y, 'U06202').on_status_start });

// ---------- 유대 ----------
// 핸드+필드의 지정 이름 유닛 수(자신 제외): 첫째 AP, 둘째 HP, 셋째 AP·HP
const bond = (state, [a, h, both]) => ({
  on_status_start: x => x.stName === state,
  passive: s => {
    const u = s.self; if (!u.st?.some(t => t.name === state)) return;
    const names = [...s.field().filter(o => o !== u && o.kind === 'U').map(o => s.card(o).n), ...s.me.hand.filter(Boolean).map(c => s.card(c)).filter(d => d.t === 'U').map(d => d.n)];
    const n = w => names.filter(v => v === w).length;
    const ap = n(a) + n(both), hp = n(h) + n(both);
    if (ap) s.add({ ap }); if (hp) s.add({ hp });
  },
});
reg('08237', bond('상실의유대', ['스니치', '터스트', '게프']));
reg('08239', bond('북극의유대', ['트윈폴', '폴락', '폴칸']));
reg('08241', bond('기갑의유대', ['엉클빅', '레이어', '퍼렌']));
reg('08243', bond('뇌광의유대', ['버마', '네퍼', '티아']));
reg('08252', bond('폭염의유대', ['팔리시', '베니아', '디컨']));
reg('08254', bond('작은자의유대', ['닉키', '히트브로', '프린']));
reg('08256', bond('지저의유대', ['슬린', '드레일', '트론']));

// ---------- 핫섬머 ----------
reg('04115 04120 04124 04129', { on_destroy: x => {
  const turns = x.mu(x.foe); if (turns <= 0) return;
  for (const h of x.foe.hand) if (h && x.card(h).t === 'U') handStatus(h, '열사', turns, x.self.card.id);
} });

// ---------- 포밍트랜스 ----------
const FORM = { 암흑: '드래곤투스렛', 불: '이블슬라임', 물: '그릭', 숲: '큐티모스', 금속: '블레이드벅스', 대지: '골렘', 빛: '일루젼플라이' };
const forming = partner => ({ drop: ['on_attack'], atkHit: x => {
  const o = x.other;
  if (!x.self.item || x.card(x.self.item).n !== partner || x.ap < 1 || !o || !x.live(o) || o.lv < x.self.lv) return;
  const to = FORM[x.d(o).at]; if (to) x.morph([o], to);
} });
reg('03645', forming('속임수의반지'));
reg('03647', forming('지혜의투구'));
reg('03649', forming('유리가면'));
reg('03651', forming('영광의망토'));

// ---------- 네임드파워 ----------
const LORD = { 암흑: '로드메로웰리', 불: '로드파휴비트', 물: '로드시아나크', 숲: '로드웨이그피', 금속: '로드세베리프', 대지: '로드다위로알', 빛: '로드아리베프' };
reg('07466 07470', {
  on_attack: x => { if (x.ap >= 1 && x.other) x.fx.bonus += Math.floor(x.len(x.other) / 2); },
  on_status_start: x => { if (x.stName !== '네임드파워') return false; const n = Math.floor(x.len(x.self) / 2); if (n) x.add([x.self], { hp: n }); },
  on_status_end: x => {
    if (x.stName !== '네임드파워') return false;
    const name = LORD[x.d(x.self).at]; if (!name) return;
    x.self.nameOv = name;
    const n = Math.floor(x.len(x.self) / 2); if (n) perm(x, [x.self], { ap: n, hp: n });
  },
});

// ---------- 성장 ----------
const growFirst = pick(X, 'U02853').turn_end, growMid = pick(X, 'U01870').turn_end;
// custom_x의 grow는 다음 이름이 고정이므로 같은 규칙을 이름만 바꿔 씀
const grow = (next, first) => x => {
  const u = x.self; if (!first && !u.growing) return false;
  const age = u.grownAt != null ? x.turn - u.grownAt : x.turn - u.summonTurn + 1;
  if (age < 3) return false;
  x.morph([u], next);
  const n = x.me.field[u.slot];
  if (n && n !== u && n.kind === 'U') { n.growing = true; n.grownAt = x.turn; n.summonTurn = u.summonTurn; }
};
for (const [id, next] of [['02857', '버서커'], ['02885', '템펠비스트'], ['02917', '킬러훼일']]) reg(id, { turn_end: grow(next, true), on_summon: noop });
for (const [id, next] of [['00222', '이블나이트'], ['01754', '록바르'], ['00230', '호러샤크']]) reg(id, { turn_end: grow(next, false) });

// ---------- 코스튬 · 콜드윈터 ----------
const frost = pick(P, 'U07231');
const COSTUME_ITEMS = ['블러드본랜스', '루비소드', '레드아이스링', '네추럴링', '생명의물약', '번개의모래', '그리핀석상'];
const ready = (x, u) => !u.acted && !x.stun(u);
reg('07224 07226 07228 07230', {
  on_destroy: frost.on_destroy, on_status_start: frost.on_status_start, on_soul_cost: noop,
  on_kill: x => {
    const u = x.self;
    if (u.costume) {
      const t = x.B.find(o => o !== x.other && o.slot > (x.other ? x.other.slot : -1) && ready(x, o));
      const id = x.idOf('저주받은단검', 'I'); if (t && id) x.equip(t, id);
    } else {
      const t = x.A.find(o => o.slot > u.slot && !o.item && ready(x, o));
      const id = x.idOf(COSTUME_ITEMS[Math.floor(x.S.rng.next() * COSTUME_ITEMS.length)], 'I'); if (t && id) x.equip(t, id);
    }
    u.costume = !u.costume;
  },
});

// ---------- 전력봉인 · 레이트섬머 ----------
reg('08657 08660 08663', { on_destroy: pick(K, 'U08658').on_destroy, on_status_start: pick(P, 'U07566').on_status_start });
reg('07574 07576 07578', { ...pick(P, 'U07566'), on_summon: x => {
  const id = x.idOf('스타폴', 'E'), F = x.foe; if (!id || !F.ench?.[0]) return;
  F.ench[0].push({ card: { id, k: x.S.uid++, made: true }, owner: x.placer ?? x.me.i, keep: 2, up: 0, placedTurn: x.turn, ok: true, open: false });
} });

// ---------- 능력분쇄(섀도우 쉬프트는 영구) ----------
{ const b = pick(Y, 'U05296'), sh = [...b.shadow];
  sh[1] = x => { const h = handUnit(x); if (h) { x.self.eqPerm = [...(x.card(h).eq || [])]; x.self.eqOv = [...x.self.eqPerm]; } };
  reg('05300 05316', { ...b, shadow: sh, passive: a => { if (a.self.eqPerm) a.self.eqOv = [...a.self.eqPerm]; } }); }

// ---------- 매혹능력 + 드로우카드 ----------
reg('06296 06300', { ...pick(Y, 'U06303'),
  on_summon: x => { const d = x.me.deck; if (d.length && x.me.hand.some(h => !h)) x.addHand(x.me, d.shift()); },   // '즉시 해제'라 소환 때 바로
});

// ---------- 방어강탈(강탈한 방어기술이 직접 코드면 그 코드를 이어 씀) ----------
const DEF_KEYS = ['on_defend', 'on_damaged', 'on_destroy'];
const stolen = key => x => CUSTOM[x.self.stolen]?.[key]?.(x);
const rob = x => {
  const o = x.other; if (x.ap < 1 || !o || o.sealed) return;
  const before = o.gsk;
  pick(N, 'U05946').on_attack(x);
  if (o.gsk === before) return;
  const cu = CUSTOM[o.card.id];
  const keys = [...DEF_KEYS.filter(k => cu?.[k]), ...(cu?.selfDie ? ['on_destroy'] : [])];
  if (!keys.length) return;
  x.self.stolen = o.card.id;
  x.self.gsk.rows = x.self.gsk.rows.filter(r => !keys.includes(r[0]));
  x.addOwn([x.self], '강탈방어');
};
const robber = { drop: ['on_attack'], atkSeal: rob, skills: { 강탈방어: {
  on_defend: stolen('on_defend'), on_damaged_post: stolen('on_damaged'),
  on_destroy: x => { const c = CUSTOM[x.self.stolen]; (c?.on_destroy || c?.selfDie)?.(x); },
} } };
reg('05925 05939 05960 05932 05946 05953 05967', robber);
reg('07010', { ...robber, passive: a => {
  for (const u of a.field()) if (Object.values(a.card(u).cost?.a || {}).filter(n => n > 0).length >= 2) a.add({ ap: 1, dp: 1, hp: 1 }, u);
} });

// ---------- 드래곤브레스 + 섀도우쉬프트 ----------
const raceShift = x => { const h = handUnit(x); if (!h) return; const d = x.card(h); x.self.raceOv = d.race; x.self.affOv = d.aff; };
reg('07515 07519', { ...pick(Y, 'U07514'), shadow: [raceShift] });

// ---------- 스킬커넥션 ----------
const hasDefense = (x, u) => !!u.xsk?.length || (u.gsk && !u.gsk.atk) || (x.S.effects[u.card.id] || []).some(r => DEF_KEYS.includes(r[0]));
reg('07653', { ...pick(Y, 'U07650'), on_summon: x => x.addOwn(x.A.filter(u => u !== x.self && !hasDefense(x, u)), '랜드커넥션') });

// ---------- 운명개척 + 완벽한위장 ----------
reg('07877 07881', { on_destroy: pick(Y, 'U07878').on_destroy, on_summon: x => {
  for (const [field, key] of [['race', 'raceOv'], ['aff', 'affOv']]) {
    const vals = x.A.map(u => x.d(u)[field]).filter(v => v && v !== '없음');
    if (!vals.length) continue;
    const count = v => vals.filter(w => w === v).length;
    let best = vals[0]; for (const v of vals) if (count(v) > count(best)) best = v;
    x.self[key] = best;
  }
} });

// ---------- 컨슘 + 용의위압 ----------
reg('08107 08111', {
  on_kill: pick(Y, 'U08106').on_kill,
  on_summon: x => {
    if (!x.fromHand) return;
    const half = Math.floor(x.self.lv / 2);
    for (const u of x.B.filter(u => u.lv <= half)) { x.grant([u], '일반공격'); if (u.gsk) u.gsk.solo = true; }
    const n = x.colored(x.self), limit = x.neutral(x.self);
    x.add(x.B.filter(u => u.lv <= limit), { ap: -n, dp: -n });
  },
  shadow: [raceShift],
});

// ---------- 처치 효과가 on_destroy 행으로만 있는 카드 ----------
reg('00340', { drop: ['on_destroy'], atkKill: x => { const n = x.fx.overkill || 0, u = nextFoe(x); if (n && u) x.phys([u], n); } });
reg('00556', { drop: ['on_destroy'], atkKill: x => {
  let n = (x.self.flips || []).filter(Boolean).length;
  const G = x.foe.grave;
  for (let i = 0; i < G.length && n > 0;) {
    if (x.S.cards[G[i].id].t !== 'U') { i++; continue; }
    x.me.grave.push(...G.splice(i, 1)); n--;
  }
} });
reg('01031', { drop: ['on_destroy'], atkKill: x => { const i = x.idOf('지니스의옷', 'I'); if (i && x.self.item?.id !== i) x.equip(x.self, i); } });

// ---------- 데미지 뒤 ----------
reg('04485', { drop: ['on_attack'], atkHit: x => {
  const o = x.other; if (!o || !x.live(o) || x.fx.hpDmg !== 0) return;
  x.status([o], '속박', 1); x.grant([o], '일반공격'); x.toBack([o]);
} });
reg('06130', { drop: ['on_attack'], atkHit: x => {
  if (x.ap < 2) return;
  if (x.other && x.live(x.other)) x.add([x.other], { dp: -x.ap });
  if (x.fx.through) x.fx.noCounter = true;
} });
reg('08298', { drop: ['on_attack'], atkHit: x => { if (x.ap >= 1 && x.fx.hpDmg >= 1) x.fx.noCounter = true; } });
reg('06508', { drop: ['on_attack'], atkHit: x => {
  const o = x.other; if (x.ap < 1 || !o || !x.live(o) || x.st(o, 'hp') <= 0 || !o.kills) return;
  x.set([o], { ap: 0, dp: 0 }); x.toHand([o]);   // 핸드가 꽉 차 못 옮겨도 AP·DP는 0(원작)
} });
reg('03303', {
  on_status_start: x => x.stName === '회피',
  on_status_end: x => { if (x.stName !== '회피') return false; x.toDeck([x.self]); },
  on_soul_cost: noop,
});

// ---------- 헤리티지 + 열사 ----------
reg('06975', { on_destroy: pick(N, 'U06976').on_destroy, on_soul_cost: noop });
reg('06979', { on_destroy: pick(N, 'U06976').on_destroy, on_soul_cost: noop, on_attack: pick(Y, 'U07064').on_attack });

// ---------- 포비든파워 ----------
const forbidden = {
  on_status_start: x => x.stName === '포비든파워',
  passive: a => {
    const u = a.self; if (!u.st?.some(s => s.name === '포비든파워')) return;
    const soul = {};
    for (const l of a.me.back) for (const [k, v] of Object.entries((l.prodOv || a.S.cards[l.id].prod)?.a || {})) if (v > 0) soul[k] = (soul[k] || 0) + v;
    const at = a.d.at, kinds = Object.keys(soul);
    if (kinds.length === 1 && kinds[0] === at) a.add({ ap: 2, hp: 2 });
    else { const h = stat(u, 'hp'); a.add({ hp: Math.floor(h / 2) - h }); }
  },
};
reg('01531 01533', forbidden);
reg('01674', forbidden);

// ---------- 포비든소울 ----------
const forbidAll = x => {
  if (x.stName !== '포비든소울') return false;
  const at = x.d(x.self).at, A = {};
  for (const l of x.me.back) for (const [k, v] of Object.entries((l.prodOv || x.S.cards[l.id].prod)?.a || {})) if (v > 0) A[k] = 1;
  const k = Object.keys(A);
  if (!(k.length === 1 && k[0] === at) && !x.self.noAbility) { x.self.noAbility = true; x.S.log.push({ e: 'abilityGone', p: x.self.owner, slot: x.self.slot }); }
};
const ITEM_BONUS = { 석류석목걸이: [{ ap: 2, hp: 2 }], 꽃신: [{ ap: 1, hp: 2 }, { dp: -1 }] };
reg('04331', { on_status_start: forbidAll, on_soul_cost: noop, passive: a => {
  const b = a.self.item && ITEM_BONUS[a.card(a.self.item).n]; if (b) { a.add(b[0]); if (b[1]) a.coin(b[1]); }
} });
reg('06912', { drop: ['on_attack'], on_status_start: forbidAll, atkHit: x => { if (x.ap >= 1 && x.fx.hpDmg > 0) x.add([x.self], { hp: Math.ceil(x.fx.hpDmg / 2) }); } });

// ---------- 눈높이교육 ----------
reg('06522', {
  on_status_start: x => x.stName === '눈높이교육',
  passive: a => {
    const u = a.self; if (!u.st?.some(s => s.name === '눈높이교육')) return;
    const n = Math.max(0, (a.d.cost?.t || 0) - Object.values(a.d.cost?.a || {}).reduce((x, y) => x + y, 0));
    for (const o of a.foe.field) if (o && o.kind === 'U' && o.lv <= n) a.add({ ap: -3, dp: -3 }, o);
  },
});

// ---------- 선택지원 ----------
const AMP = { '공격증폭(+4)': { ap: 4 }, '체력증폭(+3)': { hp: 3 } };
reg('07059', {
  on_summon: x => x.status([x.self], x.attacking() ? '공격증폭(+4)' : '체력증폭(+3)', 2),
  on_status_start: x => x.stName in AMP,
  passive: a => { for (const s of a.self.st || []) if (AMP[s.name]) a.add(AMP[s.name]); },
});

// ---------- 상성(아군 상대 카드 강화) ----------
reg('03157', { passive: a => {
  for (const u of a.field()) if (u !== a.self && /^힘노틱크리[처쳐]$/.test(a.card(u).n)) { a.add({ hp: 1 }, u); a.rate(0.1, u); }
} });

export default O;
