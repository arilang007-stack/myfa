// 카드 표기 해석: 공방체 "▲3 / ★0 / B", 코인 "+2C1 / 0 / -C1"
// 근거: 규칙_코인표기.md, USER_CONFIRMED_RULES.md(B/H/T/F, 기호 ▲▼★)

const SYM = /^[▲▼★*]/;

// 글자 값: B=백필드 지형 수, H=핸드 수, F=필드 카드 수, T=소환 턴 일의 자리
function letterVal(s, ctx) {
  if (s === '' || s == null) return 1;
  if (/^\d+$/.test(s)) return +s;
  const m = { B: ctx.B, H: ctx.H, F: ctx.F, T: ctx.T % 10 }[s];
  return m ?? 0;
}

// "3", "▲3", "B", "F+CH"(기본값 부분만) -> {v, sym}
export function parseStat(tok, ctx) {
  tok = (tok || '0').trim();
  let sym = '';
  if (SYM.test(tok)) { sym = tok[0] === '*' ? '★' : tok[0]; tok = tok.slice(1); }
  const base = tok.split(/[+\-x=]/)[0];
  return { v: base === '' ? 0 : letterVal(base, ctx), sym };
}

// 코인 한 칸: "+2C1" "-C3" "xC2" "=3C5" "+FC1" "CH" "0" -> {op, per, n} 또는 null
export function parseCoin(tok, ctx) {
  tok = (tok || '').trim();
  const m = tok.match(/^([+\-x×=]?)([0-9BHFT]*)C([0-9BHFT]+)$/i);
  if (!m) return null;
  const op = m[1] === '×' ? 'x' : (m[1] || '+');
  return { op, per: letterVal(m[2], ctx), n: Math.min(5, letterVal(m[3], ctx)) };
}

// 유닛 카드 -> 소환 시점 기본 능력치·기호·코인
export function unitStats(card, ctx) {
  const st = (card.st || '0 / 0 / 0').split('/');
  const cn = (card.coin || '0 / 0 / 0').split('/');
  const keys = ['ap', 'dp', 'hp'], base = {}, sym = {}, coin = {};
  keys.forEach((k, i) => {
    const s = parseStat(st[i], ctx); base[k] = s.v; sym[k] = s.sym;
    // 공방체 자리에 "F+CH"처럼 코인이 붙은 경우도 코인으로 읽음
    const inline = (st[i] || '').match(/[+\-x=]\d*[BHFT]?C[0-9BHFT]+/);
    coin[k] = parseCoin(cn[i], ctx) || (inline ? parseCoin(inline[0], ctx) : null);
  });
  return { base, sym, coin };
}

// 코인 결과 적용. flips = [0/1,...] (최대 5). N번째 코인은 코인 수가 N 이상인 능력치를 모두 맡음
export function coinCount(coin) {
  return Math.max(0, ...['ap', 'dp', 'hp'].map(k => (coin[k] ? coin[k].n : 0)));
}
export function coinDelta(value, c, flips) {
  if (!c) return value;
  let k = 0;
  for (let i = 0; i < c.n; i++) k += flips[i] ? 1 : 0;
  switch (c.op) {
    case '+': return value + c.per * k;
    case '-': return value - c.per * k;
    case 'x': return value * (c.per * k);
    case '=': return c.per * k;
  }
  return value;
}
