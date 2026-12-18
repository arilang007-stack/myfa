// 효과 실행기 (3-1단계: 조건 없는 기본 효과 / 3-2단계: 전투 중 특수기술 — 맨 아래)
// 효과 행 = [trigger, condition, target, operation, value, duration, effect_id]  (engine/data/effects.json)
// 지원 안 하는 행은 실행하지 않고 'skip' 기록만 남김 → 단계마다 지원 범위를 넓힘.
import { coinCount } from './parse.js';

const STATS = ['ap', 'dp', 'hp'];

// "ap=+1;hp=-2" / "ap=0" / "dp=▲1" -> {ap:{op:'+',v:1}, ...}. 숫자가 아니면 null(지원 안 함)
export function parseStatValue(value) {
  const out = {};
  for (const kv of value.split(';')) {
    const [k, raw] = kv.split('=').map(s => (s || '').trim());
    if (!STATS.includes(k)) return null;
    const m = raw.match(/^([+\-])?(\d+)$/);
    if (!m) return null;
    out[k] = m[1] ? { op: '+', v: m[1] === '-' ? -+m[2] : +m[2] } : { op: '=', v: +m[2] };
  }
  return Object.keys(out).length ? out : null;
}

// 피해: hp=N / damage=N;order=HP|type=HP → HP 직접, order=DP→HP|type=방체 단계별 → DP부터, type=physical|physical_damage=N → DP가 막고 HP
export function parseDamage(value) {
  const kv = Object.fromEntries(value.split(';').map(s => s.split('=').map(x => (x || '').trim())));
  const keys = Object.keys(kv);
  let n, kind;
  if ('hp' in kv && keys.length === 1) { n = kv.hp; kind = 'hp'; }
  else if ('physical_damage' in kv && keys.length === 1) { n = kv.physical_damage; kind = 'physical'; }
  else if ('damage' in kv && keys.every(k => ['damage', 'order', 'type'].includes(k))) {
    n = kv.damage; const o = kv.order || kv.type || 'HP';
    kind = o === 'HP' ? 'hp' : /DP→HP|단계별/.test(o) ? 'staged' : o === 'physical' ? 'physical' : null;
  }
  if (!kind || !/^\d+$/.test(n || '')) return null;
  return { n: +n, kind };
}

const DUR = { n_turns: 'turn', instant: 'turn', permanent: 'perm', persistent: 'perm', while_equipped: 'equip' };
export function parseDuration(d) {
  if (d === 'n_turns:1' || d === 'instant') return { until: 'turn' };
  const m = d.match(/^n_turns:(\d+)$/);
  if (m) return { until: 'turns', turns: +m[1] };
  if (DUR[d]) return { until: DUR[d] };
  return null;                                              // this_attack 등은 전투 쪽(3-2)
}

const TARGETS = new Set(['self', 'equipped_unit', 'all_enemies', 'all_allies', 'last_enemy_field_unit', 'last_ally_field_unit',
  ...[1, 2, 3, 4, 5].flatMap(n => [`enemy_field_unit_${n}`, `ally_field_unit_${n}`])]);

// 이 행을 지금 엔진이 실행할 수 있나? (지원 범위 집계에도 씀)
export function supported(row) {
  const [trigger, cond, target, op, value, dur, , flags = ''] = row;
  if (flags.includes('B')) return true;                   // 지형 기본 규칙: game.js가 처리
  if (trigger === 'passive' && /^상성/.test(cond)) return synSupported(row);
  if (trigger === 'turn_start' && SECOND.test(cond)) return secondSoul(value) ? true : 'value';
  if (COMBAT.has(trigger)) { const c = combatRule(row); return typeof c === 'string' ? c : true; }
  if (cond) return 'condition';
  if (!TARGETS.has(target)) return 'target';
  if (op === 'modify_stats' || op === 'set_stats') {
    if (!parseStatValue(value)) return 'value';
    if (!parseDuration(dur)) return 'duration';
    return true;
  }
  if (op === 'deal_damage') return parseDamage(value) ? true : 'value';
  if (op === 'destroy') return /^(|count=1|상대 유닛 파괴)$/.test(value) ? true : 'value';
  if (op === 'modify_coin') return /^coin_rate=[+\-]\d+%$/.test(value) ? true : 'value';
  return 'operation';
}

// ---------- 대상 ----------
const units = P => P.field.filter(x => x && x.kind === 'U');      // 앞(1번)부터, 행동불능 여부 상관없음(12-18 확정)
export function resolveTargets(S, owner, target, ctx) {
  const me = S.players[owner], foe = S.players[1 - owner];
  let m;
  if (target === 'self') return ctx.self ? [ctx.self] : [];
  if (target === 'equipped_unit') return ctx.unit ? [ctx.unit] : [];
  if (target === 'all_enemies') return units(foe);
  if (target === 'all_allies') return units(me);
  if (target === 'last_enemy_field_unit') return units(foe).slice(-1);
  if (target === 'last_ally_field_unit') return units(me).slice(-1);
  if (target === 'opponent') return ctx.foe ? [ctx.foe] : [];
  // 다음 유닛 = 전투 상대(파괴됐으면 그 자리) 뒤 / 자신 뒤의 첫 유닛
  if (target === 'next_enemy_field_unit') { const s = ctx.foeSlot ?? (ctx.foe ? ctx.foe.slot : -1); return units(foe).filter(u => u.slot > s && u !== ctx.foe).slice(0, 1); }
  if (target === 'next_ally_field_unit') { const s = ctx.self ? ctx.self.slot : -1; return units(me).filter(u => u.slot > s).slice(0, 1); }
  if ((m = target.match(/^(enemy|ally)_field_unit_(\d)$/))) {
    const u = units(m[1] === 'enemy' ? foe : me)[+m[2] - 1];
    return u ? [u] : [];
  }
  return [];
}

// ---------- 실행 ----------
// hooks: { ev(e), destroy(P, u, why), stat(u,k) } — game.js가 넘김
export function runEffects(S, H, cardId, owner, triggers, ctx = {}) {
  const rows = (S.effects && S.effects[cardId]) || [];
  for (const row of rows) {
    if (!triggers.includes(row[0])) continue;
    if (row[8] || (row[7] || '').includes('B')) continue;            // 상성(synergy가 처리)·지형 기본 규칙
    const ok = supported(row);
    if (ok !== true) { H.ev({ e: 'skip', id: cardId, eff: row[6], op: row[3], why: ok }); continue; }
    const [, , target, op, value, dur] = row;
    const T = resolveTargets(S, owner, target, ctx);
    if (!T.length) { H.ev({ e: 'effect', id: cardId, eff: row[6], op, n: 0 }); continue; }
    for (const u of T) apply(S, H, u, op, value, dur, ctx);
    H.ev({ e: 'effect', id: cardId, eff: row[6], op, n: T.length, targets: T.map(u => [u.owner, u.slot]) });
  }
}

function apply(S, H, u, op, value, dur, ctx) {
  const P = S.players[u.owner];
  if (P.field[u.slot] !== u) return;                       // 앞 효과로 이미 사라짐
  if (op === 'modify_stats' || op === 'set_stats') {
    const v = parseStatValue(value), d = parseDuration(dur);
    for (const k in v) {
      const m = { s: k, until: d.until, turns: d.turns, src: ctx.src, post: !!u.flips };
      if (v[k].op === '=') { m.set = v[k].v; if (k === 'hp') u.dmg = 0; } else m.d = v[k].v;
      u.mods.push(m);
    }
    if (H.stat(u, 'hp') <= 0 && !hpProtected(u)) H.destroy(P, u, 'effect');
    return;
  }
  if (op === 'deal_damage') {
    const { n, kind } = parseDamage(value);
    if (kind === 'staged') {                                // DP부터 깎고 남은 만큼 HP
      const dp = Math.max(0, H.stat(u, 'dp')), toDp = Math.min(dp, n);
      if (toDp && u.sym.dp !== '★' && u.sym.dp !== '▲') u.dpDmg = (u.dpDmg || 0) + toDp;
      damageHp(u, n - toDp);
    } else if (kind === 'physical') damageHp(u, Math.max(0, n - Math.max(0, H.stat(u, 'dp'))));
    else damageHp(u, n);
    if (H.stat(u, 'hp') <= 0 && !hpProtected(u)) H.destroy(P, u, 'effect');
    return;
  }
  if (op === 'destroy') {
    if (!hpProtected(u)) H.destroy(P, u, 'effect');        // ★·▲ HP 유닛은 파괴 효과로도 안 사라짐(12-12 확정)
    return;
  }
  if (op === 'modify_coin') {
    const pct = +value.match(/([+\-]\d+)%/)[1];
    u.rate = (u.rate || 0) + pct / 100;                     // 3-1: 지속은 유닛이 필드에 있는 동안
  }
}
const hpProtected = u => u.sym.hp === '★' || u.sym.hp === '▲';
function damageHp(u, n) { if (n > 0 && !hpProtected(u)) u.dmg += n; }

// ======================= 3-2단계: 전투 중 특수기술 =======================
// 근거: 게임기획.md 특수공격기술 기본룰(유닛 하나에 하나, 아이템 기술이 유닛 기술을 대체, 상대에게 효과는 AP 1 이상,
// 자기 능력치만 바꾸는 효과는 예외, 코인 던진 뒤 공격할 때 적용), 규칙설명.md 발동 순서(기술봉쇄 → 데미지 감소형 방어 →
// 데미지 증가형 공격 → 일반), "추가데미지는 AP에 더하는 공격치, AP가 0이어도 0(+N)".
// 12-18 사용자: 반격도 공격 → 반격하는 유닛의 공격기술, 반격받는 유닛의 방어기술 모두 발동.
// 12-18 사용자: 조롱공격 = 데미지를 준 뒤 상대 HP=1, 감소한 HP만큼 상대 AP 증가.
export const COMBAT = new Set(['on_attack', 'on_defend', 'on_kill', 'on_damaged', 'on_destroy']);   // on_destroy = 자신 파괴시(방어기술)
const ENEMY = /^(opponent|enemy_|all_enemies|next_enemy|last_enemy)/;
const STRIKER = new Set(['on_attack', 'on_kill']);                 // 공격하는 쪽 기술 (나머지는 공격받는 쪽)
const GE = /^(자신보다높거나같은레벨(을공격시?)?|(상대|대상|적|적군|공격자)레벨(≥|>=)(자신|아군)레벨|대상레벨이자신이상|상대레벨이자신레벨이상)$/;
const LE = /^(자신보다낮거나같은레벨(을공격시?)?|(상대|적|적군|공격자|공격한적유닛)레벨(≤|<=)(자신|아군)레벨|적군이아군보다이하레벨|적군레벨이아군(레벨)?이하|상대레벨이자신레벨이하)$/;

// 조건 한 조각. c = { S, me, foe, fx, ap0(u), stat(u,k) }
function condAtom(a) {
  let m;
  if (a === '') return { f: () => true };
  if ((m = a.match(/^AP(?:≥|>=)?(\d+)(?:이상)?(?:으로)?(?:공격시?|공격)?$/))) { const n = +m[1]; return { f: c => c.ap0(c.me) >= n }; }
  if (a === 'AP0이하') return { f: c => c.ap0(c.me) <= 0 };
  if (a === 'AP<자신레벨') return { f: c => c.ap0(c.me) < c.me.lv };
  if (/^(방어시|공격시|방어중|방어중피격|적군유닛에게공격받음|적군유닛공격으로HP감소)$/.test(a)) return { f: () => true };
  if (/^(적|적유닛|적필드유닛)1?파괴시?$/.test(a)) return { f: () => true };
  if (GE.test(a)) return { f: c => c.foe.lv >= c.me.lv, foe: true };
  if (LE.test(a)) return { f: c => c.foe.lv <= c.me.lv, foe: true };
  if (a === '자신파괴시') return { f: () => true };
  if (/^상대에게데미지를주지못(한경우|함)$/.test(a)) return { f: c => c.fx.hpDmg === 0, post: true, noGate: true }; // 매료공격: "공격시"(AP 조건 없음)
  if (/^상대에게데미지를(줌|준경우)$/.test(a)) return { f: c => c.fx.hpDmg > 0, post: true };
  if (/^DP에막히지않(을때|음)$/.test(a)) return { f: c => c.fx.through, post: true };
  if (/^상대DP가0이상$/.test(a)) return { f: c => c.stat(c.foe, 'dp') >= 0 };
  if (/^자신의DP가0이아님$/.test(a)) return { f: c => c.stat(c.me, 'dp') !== 0 };
  // 상대가 특수기술(일반공격이 아닌 기술)을 가졌는지 — 봉쇄된 유닛은 일반공격
  if (/^(적군기술보유유닛|적유닛이일반공격유닛이아님|상대가특수(능력|기술)(을)?보유)$/.test(a))
    return { f: c => !c.foe.sealed && (c.S.cards[c.foe.card.id].sk || '일반공격') !== '일반공격', foe: true };
  if ((m = a.match(/^상대가(야수|마법|장비)(능력)?(이면)?$/))) return { f: c => (c.S.cards[c.foe.card.id].eq || []).includes(m[1]), foe: true };
  if ((m = a.match(/^상대AP가(\d+)이상$/))) return { f: c => c.stat(c.foe, 'ap') >= +m[1], foe: true };
  if ((m = a.match(/^덱포인트>=(\d+)$/))) return { f: c => (c.S.cards[c.foe.card.id].dp || 0) >= +m[1], foe: true };
  return null;
}
const DUR_C = { this_attack: 'fight', 'n_turns:1': 'turn', instant: 'turn', permanent: 'perm', persistent: 'perm', while_on_field: 'perm' };
function combatDur(d) { const m = d.match(/^n_turns:(\d+)$/); return DUR_C[d] ? { until: DUR_C[d] } : m ? { until: 'turns', turns: +m[1] } : null; }
const coinsUp = u => (u.flips || []).reduce((a, b) => a + b, 0);
const same = (S, u, key) => S.players[u.owner].field.filter(x => x && x.kind === 'U' && x !== u && S.cards[x.card.id][key] && S.cards[x.card.id][key] !== '없음' && S.cards[x.card.id][key] === S.cards[u.card.id][key]).length;

// 능력치 변화 한 건. this_attack도 배틀이 끝날 때까지 유지되고 다음 턴(소울코스트)에 원상복구(12-18 사용자)
function mod(H, u, k, v, set, dur) {
  const until = dur.until === 'fight' ? 'turn' : dur.until;
  const m = { s: k, until, turns: dur.turns, post: !!u.flips };
  if (set) m.set = v; else m.d = v;
  if (set && k === 'hp') u.dmg = 0;                    // HP를 N으로 바꾸면 지금 HP가 N (받은 데미지는 이미 반영된 것으로)
  u.mods.push(m);
}

// 연산 → { phase: 'seal'|'pre'|'post', run(c, u, H) } 또는 안 되는 이유
function combatOp(trigger, target, op, value, dur) {
  const striker = STRIKER.has(trigger);
  let m;
  if (op === 'replace_skill') {
    if (!/^skill=(일반공격|특수기술을 일반기술로 변경)/.test(value)) return 'value';
    return { phase: 'seal', run: (c, u) => { u.sealed = dur.until === 'perm' ? 'perm' : 'turn'; } };
  }
  if (op === 'modify_stats' || op === 'set_stats') {
    const v = parseStatValue(value);
    if (v) return { phase: 'pre', run: (c, u, H) => {
      if (v.hp && v.hp.op === '=' ) c.fx.lost.set(u, Math.max(0, H.stat(u, 'hp') - v.hp.v));   // 광분·조롱: 감소한 HP 기억
      for (const k in v) mod(H, u, k, v[k].v, v[k].op === '=', dur);
    } };
    if (/^hp=\+\((상대에게 )?준 HP 데미지(의 50% 올림|×50%, 올림)\)$/.test(value))
      return { phase: 'post', run: (c, u) => mod(null, u, 'hp', Math.ceil(c.fx.hpDmg / 2), false, dur) };
    if (value === 'ap=+(감소한 HP)') {
      if (target === 'opponent') return { phase: 'post', run: (c, u) => mod(null, u, 'ap', c.fx.lost.get(u) || 0, false, dur) };  // 조롱
      if (striker) return { phase: 'pre', run: (c, u) => mod(null, u, 'ap', c.fx.lost.get(u) || 0, false, dur) };              // 광분
      return { phase: 'post', run: (c, u) => mod(null, u, 'ap', c.fx.hpDmg, false, dur) };                                       // 맞은 만큼
    }
    if (value === 'ap=+(자신 DP)') return { phase: 'pre', run: (c, u, H) => { c.fx.bonus += Math.max(0, H.stat(c.me, 'dp')); } };   // 돌진: 추가데미지
    if (value === 'hp=기존 AP') return { phase: 'pre', run: (c, u, H) => mod(null, u, 'hp', H.stat(u, 'ap'), true, dur) };
    if (value === 'AP-1 후 AP×2로 공격') return { phase: 'pre', run: (c, u, H) => { c.fx.power = (H.stat(c.me, 'ap') - 1) * 2; } };
    if (value === 'hp=+(상대에게 준 HP 데미지의 50%, 올림)') return { phase: 'post', run: (c, u) => mod(null, u, 'hp', Math.ceil(c.fx.hpDmg / 2), false, dur) };
    if (value === 'hp=+자신의 코인 뜬 수') return { phase: 'pre', run: (c, u) => mod(null, u, 'hp', coinsUp(c.me), false, dur) };
    return 'value';
  }
  if (op === 'add_bonus_damage') {
    let f;
    if ((m = value.match(/^damage=\+(\d+)(;|$)/))) { const n = +m[1]; f = () => n; }
    else if ((m = value.match(/^damage=\+\(추가 데미지 \+(\d+)\)/))) { const n = +m[1]; f = () => n; }
    else if (/^damage=(\+\(감소한 HP|자신 HP 감소량|\+\(공격 전 HP-1\))/.test(value)) f = c => c.fx.lost.get(c.me) || 0;   // 광분
    else if (/코인 수 차이|abs\(자신 코인 수-상대 코인 수\)/.test(value)) f = c => Math.abs(coinCount(c.me.coin) - coinCount(c.foe.coin));   // X00410 확정
    else if (/자신 DP만큼/.test(value)) f = (c, H) => Math.max(0, H.stat(c.me, 'dp'));
    else if (/DP 수치 차이/.test(value)) f = (c, H) => Math.abs(H.stat(c.me, 'dp') - H.stat(c.foe, 'dp'));
    else return 'value';
    return { phase: 'pre', run: (c, u, H) => { c.fx.bonus += f(c, H); } };
  }
  if (/^(|HP 직접 공격|DP 무시 후 HP 직접 공격)$/.test(value) && (op === 'ignore_dp' || (op === 'pierce_dp' && value)))
    return { phase: 'pre', run: c => { c.fx.ignoreDp = true; } };
  if (op === 'pierce_dp' || op === 'set_attack_power' || op === 'ignore_dp') {
    let f;
    if (op === 'pierce_dp' && /^(|DP에도 피해)$/.test(value)) return { phase: 'pre', run: c => { c.fx.staged = true; } };  // 관통 = 방체 단계별
    if (/자신 AP\+상대 DP|자신 AP에 상대 DP를 더해/.test(value)) f = (c, H) => { c.fx.ignoreDp = true; return H.stat(c.me, 'ap') + Math.max(0, H.stat(c.foe, 'dp')); }; // 방어이용
    else if (value === '상대 AP') f = (c, H) => { c.fx.ignoreDp = true; return H.stat(c.foe, 'ap'); };                                     // 공격복제
    else if (/AP\+DP\+HP/.test(value)) f = (c, H) => H.stat(c.me, 'ap') + H.stat(c.me, 'dp') + H.stat(c.me, 'hp');                    // 자폭
    else if (/\((자신|기존) AP-1\)×2/.test(value)) f = (c, H) => (H.stat(c.me, 'ap') - 1) * 2;                                                 // 연속
    else if (/Turn의 1의 자리/.test(value)) f = c => c.S.turn % 10;                                                                      // 타임어택
    else return 'value';
    return { phase: 'pre', run: (c, u, H) => { c.fx.power = f(c, H); } };
  }
  if (op === 'no_counterattack') return { phase: 'pre', run: c => { c.fx.noCounter = true; } };
  if (op === 'reduce_damage_taken') {
    if (striker) return 'trigger';
    let f;
    if (/^\d+$/.test(value)) { const n = +value; f = () => n; }
    else if (/^\(자신(의)? 코인 앞면 수\)$/.test(value)) f = c => coinsUp(c.me);
    else if (/같은 종족 유닛 수\(자신 제외\)/.test(value)) f = c => same(c.S, c.me, 'race');
    else if (/동일 소속 아군 필드 유닛 수\(자신 제외\)|자신 제외 동일 소속 필드 유닛 수/.test(value)) f = c => same(c.S, c.me, 'aff');
    else return 'value';
    return { phase: 'pre', run: c => { c.fx.reduce += f(c); } };
  }
  if (op === 'swap_stats') return value === 'AP↔HP' ? { phase: 'pre', run: (c, u, H) => {
    const a = H.stat(u, 'ap'), h = H.stat(u, 'hp'); u.dmg = 0; mod(null, u, 'ap', h, true, dur); mod(null, u, 'hp', a, true, dur);
  } } : 'value';
  if (op === 'generate_soul') {
    if (target !== 'own_player' || !/^(자신 속성 소울 1|자신 속성 유소울=1|type=자속성 유소울;count=\+1;when=next_turn|type=자신 속성;count=1;when=next_turn)$/.test(value)) return 'value';
    return { phase: 'pre', run: c => {                                // 솔생성: 다음 턴에 자기 속성 소울 1 (속성 1 + 총 1)
      const P = c.S.players[c.me.owner], at = c.S.cards[c.me.card.id].at;
      if (at && at !== '무') P.nextSoul.a[at] = (P.nextSoul.a[at] || 0) + 1;
      P.nextSoul.t += 1;
    } };
  }
  if (op === 'destroy') {
    if (target === 'self' && /^자신 파괴;mode=소멸$/.test(value)) return { phase: 'post', run: (c, u, H) => H.destroy(c.S.players[u.owner], u, 'self') }; // 소멸은 ★·▲도
    if (/^자신을 파괴시킨 적군 유닛 1 파괴$/.test(value))
      return { phase: 'post', retarget: 'opponent', run: (c, u, H) => { if (!hpProtected(u)) H.destroy(c.S.players[u.owner], u, 'skill', c.me); } };
    if (/^(|count=1|상대 유닛 파괴)$/.test(value)) return { phase: 'post', run: (c, u, H) => { if (!hpProtected(u)) H.destroy(c.S.players[u.owner], u, 'skill'); } };
    return 'value';
  }
  if (op === 'deal_damage') return parseDamage(value) ? { phase: 'pre', run: (c, u, H) => apply(c.S, H, u, op, value, 'instant', {}) } : 'value';
  return 'operation';
}

const ruleCache = new WeakMap();
// 전투 기술 행 해석 (결과는 행마다 한 번만 만듦)
export function combatRule(row) {
  if (ruleCache.has(row)) return ruleCache.get(row);
  const r = buildRule(row); ruleCache.set(row, r); return r;
}
function buildRule(row) {
  const [trigger, cond, target, op, value, d, , flags = ''] = row;
  const atoms = cond.replace(/\s+/g, '').split(/[;,]/).map(condAtom);
  if (atoms.some(a => !a)) return 'condition';
  if (target !== 'own_player' && target !== 'ally_backfield_terrain' && !TARGETS.has(target) && !['opponent', 'next_enemy_field_unit', 'next_ally_field_unit'].includes(target)) return 'target';
  const dur = combatDur(d);
  if (!dur) return 'duration';
  if (target === 'ally_backfield_terrain' && !(op === 'destroy' && /^아군 백필드 지형 1 파괴$/.test(value))) return 'target';
  const o = target === 'ally_backfield_terrain'
    ? { phase: 'post', run: (c) => { const P = c.S.players[c.me.owner]; const L = P.back.shift(); if (L) { P.grave.push(L); c.S.log.push({ e: 'terrainGone', p: P.i, id: L.id }); } } }  // 앞(1번)부터
    : combatOp(trigger, target, op, value, dur);
  if (typeof o === 'string') return o;
  const phase = o.phase === 'seal' ? 'seal' : (flags.includes('P') || atoms.some(a => a.post)) ? 'post' : o.phase;
  // 기본룰 ③: 공격하는 쪽이 상대(적)에게 거는 효과는 AP 1 이상일 때만 (매료공격처럼 "데미지를 못 줬을 때"는 예외)
  const gate = STRIKER.has(trigger) && ENEMY.test(target) && !atoms.some(a => a.noGate);
  const needFoe = atoms.some(a => a.foe) || (o.retarget || target) === 'opponent';
  return { phase, atoms, gate, needFoe, target: o.retarget || target, run: o.run };
}

// 유닛의 지금 기술 행: 기술 봉쇄면 없음, 아이템에 공격(방어)기술이 있으면 유닛의 공격(방어)기술을 대체 (기본룰 ②)
export function skillRows(S, u, triggers) {
  if (u.sealed || !S.effects) return [];
  const own = S.effects[u.card.id] || [], it = u.item ? (S.effects[u.item.id] || []) : [];
  const A = ['on_attack', 'on_kill'], D = ['on_defend', 'on_damaged', 'on_destroy'];
  const iA = it.some(r => A.includes(r[0])), iD = it.some(r => D.includes(r[0]));
  return [...own.filter(r => triggers.includes(r[0]) && !(iA && A.includes(r[0])) && !(iD && D.includes(r[0]))),
          ...it.filter(r => triggers.includes(r[0]))];
}

// me의 기술 중 phase에 해당하는 행 실행 (phase null = 전부, on_kill용). fx = 이번 한 번의 공격 정보
export function runSkills(S, H, me, foe, triggers, phase, fx) {
  const c = { S, me, foe, fx, ap0: u => (fx.ap0.has(u) ? fx.ap0.get(u) : H.stat(u, 'ap')), stat: H.stat };
  for (const row of skillRows(S, me, triggers)) {
    if (me.sealed) return;                                        // 앞에서 봉쇄됨
    const R = combatRule(row);
    if (typeof R === 'string') { if (phase === 'seal' || phase === null) H.ev({ e: 'skip', id: me.card.id, eff: row[6], op: row[3], why: R }); continue; }
    if (phase && R.phase !== phase) continue;
    if (R.gate && c.ap0(me) < 1) continue;
    if (R.needFoe && !foe) continue;                               // 상대가 없는 경우(마법으로 파괴 등)
    if (!R.atoms.every(a => a.f(c))) continue;
    const T = R.target === 'own_player' || R.target === 'ally_backfield_terrain' ? [me] : resolveTargets(S, me.owner, R.target, { self: me, foe, foeSlot: fx.foeSlot });
    for (const u of T) {
      if (S.players[u.owner].field[u.slot] !== u && u !== me) continue;   // 자기 자신은 파괴된 뒤에도(자신 파괴시) 기준점
      R.run(c, u, H);
      // 전투 밖 유닛(다음 유닛 등)은 HP가 0 이하면 바로 파괴. 싸우는 두 유닛은 game.js가 데미지 뒤에 판정
      if (u !== me && u !== foe && S.players[u.owner].field[u.slot] === u && H.stat(u, 'hp') <= 0 && !hpProtected(u)) H.destroy(S.players[u.owner], u, 'skill');
    }
    H.ev({ e: 'skill', p: me.owner, slot: me.slot, id: me.card.id, eff: row[6], op: row[3], n: T.length });
  }
}

// ---------- 2차 강화능력: 소울코스트 때 그 유닛 속성의 유소울 1과 무소울 1 생성(다음 턴 소울에 더함) ----------
// 지형 표기 "1속성소울(1유소울+1무소울)"과 같이 유소울 = 속성 칸, 무소울 = 전체 칸
const SECOND = /^2차\s*강화 카드가 필드에 있(음|으면)/;
function secondSoul(v) {
  if (v === 'type=무소울;count=+1;when=next_turn') return { a: 0, t: 1 };
  if (v === 'type=자속성 유소울;count=+1;when=next_turn') return { a: 1, t: 0 };
  if (v === '무소울 1+유소울 1') return { a: 1, t: 1 };
  return null;
}
export function secondBoost(S, P, H) {
  for (const u of P.field) {
    if (!u || u.kind !== 'U' || !S.effects) continue;
    for (const r of S.effects[u.card.id] || []) {
      if (r[0] !== 'turn_start' || !SECOND.test(r[1])) continue;
      const g = secondSoul(r[4]); if (!g) continue;
      const at = S.cards[u.card.id].at;
      if (g.a && at && at !== '무' && at !== '없음') P.nextSoul.a[at] = (P.nextSoul.a[at] || 0) + g.a;
      P.nextSoul.t += g.t;
      H.ev({ e: 'effect', id: u.card.id, eff: r[6], op: 'generate_soul', n: 1 });
    }
  }
}

// ---------- 상성 (원작 도움말 + 12-17 확정) ----------
// 받는 쪽: 상성카드=X + self → 자신이 받음(X가 아군 필드에 있을 때) / 상성유닛=X + all_allies → 아군 필드의 X가 받음
// 아이템 상성(상성카드=X + equipped_unit) → 장착한 유닛이 X이면 받음
// 시점: 이미 필드에 있던 유닛은 상대가 소환되는 즉시 받고, 새로 소환된 유닛은 다음 턴부터(시온·시엔 예). 중복 적용 없음.
// 상대 카드가 필드를 떠나면 효과도 사라짐(while_on_field). 코인 개수 변화는 그 능력치에 코인이 있을 때만(없을 때는 미확인 → skip)
const SYN_C = /^(coin_rate=[+\-]\d+%|(ap_coin|dp_coin|hp_coin|coin)=[+\-]\d+)(;(coin_rate=[+\-]\d+%|(ap_coin|dp_coin|hp_coin|coin)=[+\-]\d+))*$/;
function synSupported(row) {
  const [trig, cond, target, op, value] = row;
  if (!row[8]) return 'condition';
  if (!['self', 'all_allies', 'equipped_unit'].includes(target)) return 'target';
  if (op === 'modify_stats') return parseStatValue(value) && !Object.values(parseStatValue(value)).some(x => x.op === '=') ? true : 'value';
  if (op === 'modify_coin') return SYN_C.test(value) ? true : 'value';
  return 'operation';
}
const isPartner = (S, u, ps) => { const cd = S.cards[u.card.id]; return ps.some(([n, rk]) => cd.n === n && (!rk || cd.rk === rk)); };
export function synergy(S, H) {
  const all = S.players.flatMap(P => P.field.filter(x => x && x.kind === 'U'));
  for (const u of all) { u.mods = u.mods.filter(m => m.src !== 'syn'); u.synRate = 0; u.coinAdd = null; }
  const give = (r, row) => {
    const value = row[4];
    if (row[3] === 'modify_stats') { const v = parseStatValue(value); for (const k in v) r.mods.push({ s: k, d: v[k].v, until: 'syn', src: 'syn' }); return; }
    for (const kv of value.split(';')) {
      const [k, x] = kv.split('=');
      if (k === 'coin_rate') { r.synRate += +x.replace('%', '') / 100; continue; }
      r.coinAdd = r.coinAdd || { ap: 0, dp: 0, hp: 0 };
      for (const s of k === 'coin' ? ['ap', 'dp', 'hp'] : [k.slice(0, 2)]) r.coinAdd[s] += +x;
    }
  };
  for (const u of all) {
    const field = S.players[u.owner].field.filter(x => x && x.kind === 'U');
    const ready = (r, s) => r.summonTurn < S.turn || s.seq > r.seq;      // 받는 쪽이 먼저 있었으면 즉시
    for (const row of (S.effects && S.effects[u.card.id]) || []) {
      if (row[0] !== 'passive' || synSupported(row) !== true) continue;
      if (row[2] === 'self') { if (field.some(p => p !== u && isPartner(S, p, row[8]) && ready(u, p))) give(u, row); }
      else if (row[2] === 'all_allies') for (const p of field) if (p !== u && isPartner(S, p, row[8]) && ready(p, u)) give(p, row);
    }
    if (u.item) for (const row of (S.effects && S.effects[u.item.id]) || [])
      if (row[0] === 'passive' && row[2] === 'equipped_unit' && synSupported(row) === true && isPartner(S, u, row[8])) give(u, row);
  }
  // 코인 개수 변화 적용본 (코인이 없는 능력치는 그대로)
  for (const u of all) {
    if (!u.coinAdd) { u.coinEff = null; continue; }
    u.coinEff = {};
    for (const k of ['ap', 'dp', 'hp']) {
      const c = u.coin[k];
      u.coinEff[k] = c ? { ...c, n: Math.max(0, Math.min(5, c.n + u.coinAdd[k])) } : null;
      if (!c && u.coinAdd[k] && H) H.ev({ e: 'skip', id: u.card.id, op: 'modify_coin', why: 'no_coin' });
    }
  }
}
