// 효과 실행기 (3-1단계: 조건 없는 기본 효과만)
// 효과 행 = [trigger, condition, target, operation, value, duration, effect_id]  (engine/data/effects.json)
// 지원 안 하는 행은 실행하지 않고 'skip' 기록만 남김 → 단계마다 지원 범위를 넓힘.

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
  const [trigger, cond, target, op, value, dur] = row;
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
      const m = { s: k, until: d.until, turns: d.turns, src: ctx.src };
      if (v[k].op === '=') m.set = v[k].v; else m.d = v[k].v;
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
