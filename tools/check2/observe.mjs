// 마법 관찰표: 카드 글에서 종족·소속·속성·계열·기술·카드 이름을 뽑아 조건이 맞는 판/안 맞는 판을 만들고, 마법이 바꾼 것만 짧게 적음. 맞는지 판정은 사람(모델)이 카드 글과 비교.
// node tools/check2/observe.mjs <목록.json | 번호,번호>   (ROOT=다른 폴더면 그 엔진)
import fs from 'fs';
import * as C from './core.mjs';
const { cards, DB, scene, dummy, snap, text } = C;
const AT = ['불', '물', '대지', '숲', '빛', '암흑', '금속'], uniq = a => [...new Set(a)];
const col = k => uniq(Object.values(DB).filter(r => r.종류 === '유닛').map(r => r[k])).filter(v => v && v !== '없음').sort((a, b) => b.length - a.length);
const RACE = col('종족'), AFF = col('계열'), SKS = uniq(col('특수기술').flatMap(s => s.split('/'))).filter(s => s.length >= 4).sort((a, b) => b.length - a.length);
const NAMES = uniq(Object.values(DB).map(r => r.이름)).filter(n => n.length >= 3).sort((a, b) => b.length - a.length);
for (const a of AT) { cards['ZK' + a] = { n: '굵은땅' + a, t: 'L', at: a, race: '없음', lp: 1, prod: { a: { [a]: 1 }, t: 3 } }; C.effects['ZK' + a] = []; }
const D = {}, d = o => (D[JSON.stringify(o)] ||= dummy(o));
const LV1 = [2, 4, 6], ST1 = ['3 / 1 / 6', '4 / 2 / 7', '5 / 0 / 8'], LV2 = [1, 3, 5], ST2 = ['3 / 2 / 9', '4 / 1 / 8', '2 / 3 / 10'];
export function terms(id) {
  const main = DB[id].효과문.replace(/\s*\/?\s*\n\s*\/?\s*/g, '').replace(/ ?\/ ?(?=[가-힣])/g, ''), all = (main + ' ' + DB[id].능력_규칙설명).replace(/\s+/g, ' '), t = main.replace(/\s/g, '').replace(/트윈클/g, '트윙클').replace(/레인저/g, '레인져');
  const after = L => L.filter(v => new RegExp(v + "(?:종족|소속|유닛|이면|이고|카드|보유|유니트|지형)").test(t));
  let race = RACE.filter(v => new RegExp(v + '(?:종족|유닛|이면|,|카드)').test(t)), aff = AFF.filter(v => !race.includes(v) && new RegExp(v + '(?:소속|유닛)').test(t));
  const at = AT.filter(v => new RegExp(v + '(?:속성|유닛|소울)').test(t)), eq = ['장비', '마법', '야수'].filter(v => new RegExp(v + '(?:능력|유닛|/|계열)').test(t));
  let sk = SKS.filter(s => t.includes(s) || t.includes(s.replace(/공격$/, '기술'))); if (/특수기술/.test(t)) sk = ['시험기술'];
  const own = DB[id].이름, names = []; let q = (all).replace(/\s/g, ''); for (const n of NAMES) if (n !== own && q.includes(n.replace(/\s/g, '')) && !SKS.includes(n)) { names.push(n); q = q.split(n).join('|'); }
  return { t, race, aff, at, eq, sk, names: names.slice(0, 6), own };
}
export const fullS = S => { const s = snap(S); s.lp = S.players.map(q => q.lp); s.DD = S.players.map(q => q.deck.map(c => cards[c.id].n)); s.prod = S.players.map(q => q.back.map(L => { const v = L.prodOv || cards[L.id].prod; return v ? cards[L.id].n + JSON.stringify(v.a) + v.t : ''; })); s.turnAdd = S.turnAdd || 0; S.players.forEach((q, a) => q.field.forEach((u, i) => { const o = s.F[a][i]; if (o && u.kind === 'M') o.off = !!u.acted; if (o && u.kind === 'U') { o.sym = ['ap', 'dp', 'hp'].map(k => (u.mods.filter(v => v.s === 'sym:' + k).at(-1)?.sym) || u.sym?.[k] || '').join('') + u.mods.filter(v => /^sym/.test(v.s)).length; o.off = !!u.acted; o.at = u.atOv || ''; o.race = u.raceOv || ''; o.eq = (u.eqOv || []).join(); o.asoul = JSON.stringify(u.soulOv || ''); } })); return s; };
const short = u => (u.M ? '마법:' + u.M : u.n) + (u.off ? '[행불]' : '');
export function show(a, b, me) { const out = [], side = p => (p === me ? '우' : '적');
  for (const p of [me, 1 - me]) a.F[p].forEach((x, i) => { const y = b.F[p][i], nm = side(p) + (i + 1); if (!x && !y) return; if (!x) return out.push(`${nm}+${short(y)}(${y.M ? '' : [y.ap, y.dp, y.hp].join('/') + (y.st ? ' ' + y.st : '') + (y.item ? ' 템:' + y.item : '')})`); if (!y) return out.push(`${nm}사라짐`); if (x.id !== y.id || x.M !== y.M) return out.push(`${nm}→${short(y)}(${y.M ? '' : [y.ap, y.dp, y.hp].join('/') + (y.st ? ' ' + y.st : '') + (y.item ? ' 템:' + y.item : '')})`); if (x.M) { const c = []; if (x.lv !== y.lv) c.push(`L${x.lv}→${y.lv}`); if (x.off !== y.off) c.push('행불:' + y.off); if (c.length) out.push(nm + '마법 ' + c.join(' ')); return; }
    const c = []; for (const [k, l] of [['ap', 'A'], ['dp', 'D'], ['hp', 'H']]) if (x[k] !== y[k]) c.push(`${l}${x[k]}→${y[k]}`); if (x.rate !== y.rate) c.push(`확률${Math.round((y.rate - x.rate) * 100)}%`); if (x.c !== y.c) c.push(`코인${x.c}→${y.c}`); for (const [k, l] of [['st', '상태'], ['item', '템'], ['soul', '무소울'], ['up', '유지비'], ['lv', 'L'], ['sk', '기술'], ['xs', '추가기술'], ['sym', '기호'], ['off', '행불'], ['aff', '소속'], ['at', '속성'], ['race', '종족'], ['eq', '계열'], ['asoul', '유소울']]) if (x[k] !== y[k]) c.push(l + ':' + y[k]); if (c.length) out.push(nm + ' ' + c.join(' ')); });
  const list = (k, l) => [me, 1 - me].forEach(p => { const x = [...a[k][p]], y = [...b[k][p]]; if (JSON.stringify(x) === JSON.stringify(y)) return; if (k === 'H') return x.forEach((v, i) => { if (v !== y[i]) out.push(`${side(p)}핸드${i + 1}:${(v || '빈칸').split('|')[0]}→${y[i] ? y[i].replace('|없음|', ' ').replace(/\|/g, ' ') : '빈칸'}`); }); const add = y.slice(), del = []; for (const v of x) { const i = add.indexOf(v); if (i >= 0) add.splice(i, 1); else del.push(v); } if (add.length || del.length) out.push(`${side(p)}${l}${del.map(v => '-' + v).join('')}${add.map(v => '+' + v).join('')}`); else out.push(`${side(p)}${l}순서`); });
  list('H', ''); list('G', '소각'); list('B', '지형'); list('DD', '덱'); [me, 1 - me].forEach(p => { if (a.life[p] !== b.life[p]) out.push(`${side(p)}라이프${b.life[p] - a.life[p]}`); if (a.lp[p] !== b.lp[p]) out.push(`${side(p)}LP${a.lp[p]}→${b.lp[p]}`); for (const [k, l] of [['soul', '소울'], ['next', '다음소울']]) for (const e of uniq([...Object.keys(a[k][p]), ...Object.keys(b[k][p])])) { const v = (b[k][p][e] || 0) - (a[k][p][e] || 0); if (v) out.push(`${side(p)}${l} ${e === 't' ? '총' : e}${v > 0 ? '+' : ''}${v}`); } if (JSON.stringify(a.prod[p]) !== JSON.stringify(b.prod[p])) out.push(`${side(p)}지형생산 ${b.prod[p].filter((v, i) => v !== a.prod[p][i]).join(',')}`); });
  if (a.turnAdd !== b.turnAdd) out.push('다음턴수' + (b.turnAdd > 0 ? '+' : '') + b.turnAdd); return out.join('; '); }
export function observe(id) {
  const m = terms(id), x = cards[id], def = x.tm === '방어', skill = m.sk[0], normal = /일반공격(?:보유|기술보유)/.test(m.t);
  const n = L => L.length || 1, kinds = Math.max(n(m.race), n(m.aff), n(m.sk), 1);
  const good = (i, st, lv) => d({ n: '맞' + 'ㄱㄴㄷㄹㅁ'[i % 5], race: m.race[i % n(m.race)] || '사람', aff: m.aff[i % n(m.aff)] || '모임', at: m.at[i % n(m.at)] || x.at, eq: m.eq.length ? m.eq : ['장비'], sk: normal ? '일반공격' : m.sk[i % n(m.sk)] || '일반공격', st, lv, coin: '+C2 / 0 / +C1', cost: { a: { [m.at[0] || x.at]: 1 }, t: lv }, up: 1, rk: 'N' });
  const bad = (i, st, lv) => d({ n: '딴' + 'ㄱㄴㄷㄹㅁ'[i % 5], race: '딴종족', aff: '딴소속', at: '무', eq: m.eq.includes('장비') ? ['야수'] : ['장비'], sk: normal ? '시험기술' : '일반공격', st, lv, coin: '+C1 / 0 / 0', cost: { a: {}, t: lv }, up: 0, rk: '' });
  const pick = (s, ST, LV) => [...s].map((c, i) => (c === '맞' ? good(i, ST[i % 3], LV[i % 3]) : c === '딴' ? bad(i, ST[i % 3], LV[i % 3]) : c === '마' ? d({ t: 'M', n: '시험마법', tm: '공방', lv: 2, at: '무', cost: { a: {}, t: 2 } }) : c === '대' ? d({ t: 'M', n: '큰마법', tm: '공방', lv: 4, at: '무', cost: { a: {}, t: 4 } }) : null));
  const nid = m.names.map(v => C.byName(v)[0]).filter(Boolean), land = nid.filter(v => cards[v].t === 'L'), etc = nid.filter(v => cards[v].t !== 'L'), own = 'ZL' + (AT.includes(x.at) ? x.at : '불'), fat = own.replace('ZL', 'ZK'), oth = 'ZL' + (x.at === '금속' ? '숲' : '금속');
  const it = d({ t: 'I', n: '시험템', lv: 2, at: m.at[0] || x.at, eq: ['만능'], cost: { a: {}, t: 2 } }), mg = d({ t: 'M', n: '핸드마법', lv: 3, tm: '공방', at: x.at, race: m.race[0] || '없음', aff: m.aff[0] || '없음', cost: { a: {}, t: 3 } }), G = i => good(i, '2 / 1 / 4', 2 + i), B = i => bad(i, '2 / 1 / 4', 3);
  const wantM = /적(?:군)?(?:필드)?(?:마법|카드)/.test(m.t);
  const P = [
    { n: '섞임', f: '맞딴맞', e: wantM ? '마딴딴' : '딴딴딴', hand: [G(0), B(0), it, mg], grave: [...etc, id, id, G(1), B(1)], back: [fat, ...land.slice(0, 2), ...Array(4).fill(own), fat], eb: [...land.slice(0, 2), 'ZK불', 'ZL물', 'ZL불'], elv: 1 },
    { n: '전부맞음', f: '맞맞맞', e: wantM ? '대딴' : '딴', hand: [G(0), G(1)], grave: [...etc, G(1)], back: Array(6).fill(own) },
    { n: '전부안맞음', f: '딴딴딴', e: '딴딴딴', hand: [B(0), B(1)], grave: [B(1)], back: Array(5).fill(oth), turn: 8 },
    { n: '맞1·적맞음', f: '맞', e: '맞맞맞', hand: [null, G(0)], grave: etc.slice(0, 1), back: [...land.slice(0, 1), own, own], turn: 2 },
    { n: '마법3번칸', slot: 2, f: '맞딴', e: '딴맞딴', hand: [G(0), it, mg, B(0)], grave: [...etc, id, G(1)], back: [...Array(4).fill(own), ...land.slice(0, 1)], eb: ['ZL불', 'ZL불', ...land.slice(0, 1)], eg: land },
  ];
  const nu = nid.filter(v => cards[v].t === 'U').slice(0, 4), nh = nid.filter(v => 'IM'.includes(cards[v].t)).slice(0, 3);
  if (nu.length || nh.length) P.push({ n: '이름판', fx: nu.length ? nu : null, f: '맞', e: wantM ? '마딴딴' : '딴딴딴', hand: nh.length ? [...nh, ...nh, ...nh].slice(0, 3) : [G(0)], grave: [], back: [...land.slice(0, 2), ...Array(4).fill(own)] });
  if (/소각장으로버릴/.test(m.t)) P.push({ n: '버리기', burn: true, f: '맞딴', e: '딴딴', hand: [G(0), B(0)], grave: [], back: Array(5).fill(own) });
  const res = P.map(p => { const slot = p.slot ?? 0, mine = p.fx || pick(p.f, ST1, LV1), F = slot ? (def ? [null, null, id, ...mine] : [...mine, id]) : [id, ...mine], foe = pick(p.e, ST2, LV2);
    try { const me = 0, S = scene({ atk: def ? 1 : 0, turn: p.turn ?? 5, back: [p.back, p.eb || Array(5).fill('ZL불')], hand: [p.hand, [d({ n: '적핸드', lv: 2 }), d({ n: '적핸드', lv: 2 })]], grave: [p.grave, [d({ n: '적무덤' }), ...(p.eg || [])]], F: [F, foe] });
      if (slot && !def) mine.forEach((_, i) => { S.players[0].field[i].acted = true; });
      for (const u of S.players[1].field) if (u?.kind === 'M') u.card.tmOv = def ? '방어' : '공격';   // 적 마법이 먼저 발동해 사라지지 않게(필드에 남아 있는 적 마법)
      S.players[0].soul = { a: { [x.at]: 3 }, t: 5 }; S.players[1].soul = { a: { 불: 2 }, t: 4 }; S.players.forEach(q => { q.lp = 3; });
const full = () => fullS(S);
      let A = null, Z = null; const L = S.log, push = L.push; L.push = e => { if (e.e === 'magic' && e.id === id && !A) { A = full(); } else if (A && !Z && (e.e === 'coin' || e.e === 'direct' || (e.e === 'magic') || (e.e === 'phase' && e.phase === 'battleEnd'))) { const F0 = S.players.map(q => q.field.map(u => u && u.flips)); S.players.forEach(q => q.field.forEach(u => u && delete u.flips)); Z = full(); S.players.forEach((q, a) => q.field.forEach((u, i) => { if (u && F0[a][i]) u.flips = F0[a][i]; })); if (e.e === 'direct') { Z.life[e.p] -= e.life; const o = Z.F[1 - e.p][e.from]; if (o) o.off = false; } } return push.call(L, e); };
      if (p.burn) { S.phase = def ? 'def' : 'atk'; const h = S.players[0].hand.findIndex(v => !v); S.players[0].hand[h] = C.mk(id); A = full(); C.act(S, { t: 'burn', h }); return [p.n, show(A, full(), me) || '변화 없음']; }
      C.turn(S); if (!A) return [p.n, '발동 안 됨']; if (!Z) Z = full(); return [p.n, show(A, Z, me) || '변화 없음']; } catch (e) { return [p.n, '오류 ' + e.message.slice(0, 80)]; } });
  return { id, n: m.own, m, res };
}
if (process.argv[1]?.endsWith('observe.mjs')) {
  const a = process.argv[2], ids = fs.existsSync(a) ? JSON.parse(fs.readFileSync(a)) : a.split(',');
  console.log('판: 우리 유닛 순서대로 3/1/6 L2, 4/2/7 L4, 5/0/8 L6 · 적 3/2/9 L1, 4/1/8 L3, 2/3/10 L5 · 내 남은 소울 5(자기속성 3), LP 3, 턴 5(전부안맞음 8, 맞1 2) · 마법은 1번 칸(마법3번칸 판은 3번)');
  const U = ['USER_CONFIRMED_RULES.md', '추정_통합.md'].flatMap(f => fs.readFileSync(new URL('../../data/effects/' + f, import.meta.url), 'utf8').split('\n'));
  for (const id of ids) { if (id[0] !== 'M') continue; const r = observe(id), m = r.m; console.log(`# ${r.n} ${id} [맞=${[...m.race, ...m.aff, ...m.at, ...m.eq, ...m.sk].join(',') || '-'}${m.names.length ? ' 이름=' + m.names.join(',') : ''}]`); if (!process.env.NOTXT) console.log(' 글| ' + (DB[id].효과문 + ' ‖ ' + DB[id].능력_규칙설명).replace(/\s+/g, ' ')); for (const l of U.filter(l => l.includes(id) && !/완전 지원/.test(l)).slice(0, 3)) console.log(' 확정| ' + l.slice(0, 260)); for (const [n, s] of r.res) console.log(` ${n}| ${s.slice(0, 420)}`); }
}
