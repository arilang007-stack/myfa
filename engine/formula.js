// Whitelisted integer formulas for custom card effects. No eval or JavaScript execution.
const LIMIT = 1_000_000;
const VARIABLES = new Set([
  'ally_units', 'enemy_units', 'ally_hand', 'enemy_hand', 'ally_deck', 'enemy_deck',
  'turn', 'target_ap', 'target_dp', 'target_hp', 'target_level',
]);
const bound = n => Number.isFinite(n) ? Math.max(-LIMIT, Math.min(LIMIT, Math.trunc(n))) : 0;

// Returns a function of the numeric environment, or null for any invalid formula.
// Arithmetic: +, -, *, unary +/-, parentheses, min(a,b), max(a,b), abs(a).
export function compileFormula(source) {
  if (typeof source !== 'string' || source.length > 256) return null;
  const t = []; const re = /\s*(\d+|[a-z_][a-z_0-9]*|[()+*,\-])/gy;
  const s = source.trim();
  while (re.lastIndex < s.length) {
    const m = re.exec(s);
    if (!m || t.length >= 64) return null;
    t.push(m[1]);
  }
  let pos = 0;
  const take = x => { if (t[pos] !== x) return false; pos++; return true; };
  const need = x => { if (!take(x)) throw new Error('invalid formula'); };
  const fail = () => { throw new Error('invalid formula'); };
  function atom() {
    if (take('(')) { const a = expr(); need(')'); return a; }
    const key = t[pos++];
    if (!key) fail();
    if (/^\d+$/.test(key)) {
      const n = Number(key);
      if (!Number.isSafeInteger(n) || n > LIMIT) fail();
      return () => n;
    }
    if (VARIABLES.has(key)) return env => bound(env[key]);
    if (key === 'abs') { need('('); const a = expr(); need(')'); return env => Math.abs(a(env)); }
    if (key === 'min' || key === 'max') {
      need('('); const a = expr(); need(','); const b = expr(); need(')');
      return key === 'min' ? env => Math.min(a(env), b(env)) : env => Math.max(a(env), b(env));
    }
    return fail();
  }
  function unary() {
    if (take('+')) return unary();
    if (take('-')) { const a = unary(); return env => -a(env); }
    return atom();
  }
  function product() {
    let a = unary();
    while (take('*')) { const left = a, right = unary(); a = env => bound(left(env) * right(env)); }
    return a;
  }
  function expr() {
    let a = product();
    while (t[pos] === '+' || t[pos] === '-') {
      const op = t[pos++], left = a, right = product();
      a = op === '+' ? env => bound(left(env) + right(env)) : env => bound(left(env) - right(env));
    }
    return a;
  }
  try {
    const f = expr();
    return pos === t.length ? env => bound(f(env)) : null;
  } catch { return null; }
}
