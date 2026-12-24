// 2차 점검 묶음 검사: node tools/check2/check.mjs <카드번호 목록 파일(json) | 번호,번호…> [결과.json]
import fs from 'fs';
import * as C from './core.mjs';
import { SK, ALIAS, parts, duel } from './skills.mjs';
import { CLAUSES, SPECIAL } from './clauses.mjs';
const { cards, effects, DB, BASE, scene, dummy, snap, turn, text } = C;
const clean = s => s.replace(/\s+/g, '');
const RACE0 = '시험종족', AFF0 = '시험소속';
// ---------- 판 묶음(모든 유닛 공통) ----------
const D = {}; const d = o => (D[JSON.stringify(o)] ||= dummy(o));
const Lnd = (a, n) => Array(n).fill('ZL' + a);
function duelScenes(x) {
  const r = x.race === '없음' ? RACE0 : x.race, a = x.aff === '없음' ? AFF0 : x.aff, W = o => d({ st: '3 / 2 / 9', ...o }), mate = d({ st: '2 / 1 / 6', race: r, aff: a }), none = d({ st: '2 / 1 / 6' });
  const base = { me: '5 / 1 / 8', foe: W({}), foe2: d({ st: '1 / 1 / 7' }), ally: [none] };
  const atk = {
    기본: {}, 막힘: { foe: W({ st: '3 / 9 / 9' }) }, 적낮은레벨: { foe: W({ lv: 2 }) }, 적높은레벨: { foe: W({ lv: 4 }) }, 적상태: { foe: { id: W({}), st: '더미' } }, 막힘상태: { foe: { id: W({ st: '3 / 9 / 9' }), st: '더미' } },
    적변이: { foe: { id: W({}), st: '변이' } }, 적기술: { foe: W({ sk: '시험기술' }) }, 적마법계열: { foe: W({ eq: ['마법'] }) }, 적야수: { foe: W({ eq: ['야수'] }) }, 공0: { me: '0 / 1 / 8' }, 공1: { me: '1 / 1 / 8', foe: W({ st: '3 / 0 / 9' }) }, 방0: { foe: W({ st: '3 / 0 / 9' }) },
    처치: { foe: W({ st: '3 / 1 / 2' }) }, 처치높은레벨: { foe: W({ st: '3 / 1 / 2', lv: 5 }) }, 처치적아이템: { foe: W({ st: '3 / 1 / 2' }), hand2: ['I00598'] }, 같은편: { ally: [mate, mate, none], hand: [mate, none, 'I00598'] }, 공1상태: { me: '1 / 1 / 8', foe: { id: W({ st: '3 / 0 / 9' }), st: '더미' } }, 턴7: { turn: 7 }, 턴10: { turn: 10 }, 적강함: { foe: W({ st: '7 / 2 / 9' }) }, 처치낮은레벨: { foe: W({ st: '3 / 1 / 2', lv: 2 }) }, 적랭크: { foe: W({ rk: 'B' }) }, 적소울: { foe: W({ cost: { a: { 물: 1 }, t: 3 }, up: 2 }) }, 코인수: { mc: '+C1 / 0 / 0', foe: W({ coin: '+C3 / 0 / 0' }) }, 코인앞: { coin: 1, only: /코인버스트|일격필살|코인디펜스|^일반공격$/, mc: '+C2 / 0 / 0', foe: W({ coin: '+C3 / 0 / 0' }) }, 동료: { only: /연합/, ally: ['X', 'X', none] }, 적둘다기술: { foe: W({ sk: '시험기술' }), foe2: W({ sk: '시험기술', st: '1 / 1 / 7' }) }, 반격사망: { foe: W({ st: '30 / 2 / 9' }) }, 혼자: { ally: [], foe2: null },
  };
  const def = {
    방어기본: {}, 방어같은편: { ally: [mate, mate, none] }, 방어적높음: { foe: W({ lv: 4 }) }, 방어적낮음: { foe: W({ lv: 2 }) }, 적소속: { foe: W({ aff: '다른소속' }) }, 다크로어: { foe: W({ aff: '다크로어' }) }, 방어적기술: { foe: W({ sk: '시험기술' }) },
    파괴됨: { foe: W({ st: '30 / 2 / 9' }) }, 방어적상태: { foe: { id: W({ st: '6 / 2 / 9' }), st: '더미' } }, 방어코인앞: { coin: 1, only: /코인디펜스|코인버스트|일격필살/, mc: '+C2 / 0 / 0', foe: W({ st: '6 / 2 / 9' }) }, 파괴됨약함: { foe: W({ st: '12 / 0 / 5' }) }, 파괴됨유지비같음: { foe: W({ st: '30 / 2 / 9', lv: 1 }), foe2: d({ st: '1 / 1 / 7', lv: 1 }) }, 파괴됨높음: { foe: W({ st: '30 / 2 / 9', lv: 6 }) }, 파괴됨조금높음: { foe: W({ st: '30 / 2 / 9', lv: 5 }) }, 파괴됨덱포: { foe: W({ st: '30 / 2 / 9', dp: 70 }) }, 파괴됨셋: { foe: W({ st: '30 / 2 / 9' }), foe2: d({ st: '1 / 1 / 7' }), foe3: d({ st: '2 / 1 / 6', lv: 5 }) }, 파괴됨코인: { foe: W({ st: '30 / 2 / 9' }), ally: [d({ st: '2 / 1 / 6', coin: '+C2 / 0 / +C1' }), none] }, 파괴됨지형적음: { foe: W({ st: '30 / 2 / 9' }), back2: 4 }, 파괴됨지형많음: { foe: W({ st: '30 / 2 / 9' }), back2: 1 }, 파괴됨유지비: { foe: W({ st: '30 / 2 / 9', up: 2 }) }, 파괴됨상태: { foe: { id: W({ st: '30 / 2 / 9' }), st: '더미' } }, 파괴됨혼자: { foe: W({ st: '30 / 2 / 9' }), ally: [], foe2: null }, 파괴됨핸드: { foe: W({ st: '30 / 2 / 9' }), hand: ['I00598', none, mate] },
  };
  const out = []; for (const [n, o] of Object.entries(atk)) out.push({ n, atk: 0, ...base, ...o }); for (const [n, o] of Object.entries(def)) out.push({ n, atk: 1, ...base, foe: W({ st: '6 / 2 / 9' }), ...o }); return out;
}
const norm = (s, loose = []) => ({ F: s.F.map(L => L.map(u => u && (u.morph ? { n: u.morph } : { n: u.n, ap: u.ap, dp: u.dp, hp: u.hp, st: u.st, item: u.item, soul: u.soul, c: u.c, aff: u.aff, sk: u.sk === '봉쇄' || u.sk === '일반공격' ? '봉쇄' : u.sk }))), H: s.H, G: s.G, B: s.B, D: s.D, life: s.life, next: s.next.map(n => Object.entries(n).filter(e => e[1]).map(e => e.join('')).sort().join(' ')) });
function diff(want, got, w) {
  const out = [], K = (p, a, b) => { if (a !== b) out.push(`${p} 글:${a ?? '-'} 실제:${b ?? '-'}`); };
  want.F.forEach((L, p) => L.forEach((u, i) => { const g = got.F[p][i], nm = `${p === w.me ? '아군' : '적'}${i + 1}`; if (!u || !g) return K(nm, u?.n, g?.n); if (u.n !== g.n) return K(nm, u.n, g.n); if (Object.keys(u).length === 1 || w.skip?.some(x => x[0] === p && x[1] === i)) { if (u.item) K(nm + ' 아이템', u.item, g.item); return; }
    for (const k of Object.keys(u)) { if (k === 'st' && /\*/.test(u.st)) { K(nm + ' 상태', u.st.split(':')[0], g.st.split(':')[0]); continue; } if (k === 'sk' && u.n && w.skNoise) continue; K(nm + ' ' + { ap: 'AP', dp: 'DP', hp: 'HP', st: '상태', item: '아이템', soul: '무소울증가', c: '코인', aff: '소속', sk: '기술' }[k], u[k], g[k]); } }));
  for (const k of ['H', 'G', 'B', 'D']) want[k].forEach((L, p) => K((p === w.me ? '아군' : '적') + { H: '핸드', G: '소각장', B: '지형', D: '덱위' }[k], JSON.stringify(L), JSON.stringify(got[k][p])));
  want.next.forEach((v, p) => K((p === w.me ? '아군' : '적') + '다음소울', v, got.next[p])); want.life.forEach((v, p) => K('라이프' + p, v, got.life[p])); return out;
}
// 유닛 X(또는 아이템을 든 더미)를 모든 판에서 싸우게 하고 기술 사전과 비교
export function duels(id, sk, o = {}) {
  const x = BASE[id], bad = [], small = [], T = text(o.textOf || id); let n = 0;
  const named = [...T.matchAll(/특정 ?카드 ?1 ?\(([^)]+)\)/g)].map(m => m[1]), grave = [...named.flatMap(v => C.byName(v).slice(0, 1)), ...(sk.includes('오픈스테이지') ? [d({ n: '조커하나', aff: '조커' }), d({ n: '조커둘', aff: '조커' }), d({ n: '조커셋', aff: '조커' })] : [])];
  const grow = /성장 ?유닛/.test(T) && !o.item;
  for (const s of duelScenes(x)) {
    if (grow) { if (s.turn) continue; s.turn = 2; }
    if (s.only && !sk.split('/').some(k => s.only.test(k))) continue;
    const mya = ['불', '물', '대지', '숲', '빛', '암흑', '금속'].includes(x.at) ? { [x.at]: 2 } : {};
    cards[id] = { ...x, st: s.me, coin: s.mc || '0 / 0 / 0', lv: 3, sk: x.sk, cost: { a: mya, t: 3 }, up: 1 }; const at = 'ZL' + (['불', '물', '대지', '숲', '빛', '암흑', '금속'].includes(x.at) ? x.at : '불');
    try {
      const S = scene({ turn: s.turn, atk: s.atk, coin: s.coin, back: [Array(2).fill(at), Array(s.back2 ?? 2).fill('ZL물')], hand: [s.hand || [], s.hand2 || []], grave: [grave, []], F: [[{ id, item: o.item }, ...s.ally.map(v => (v === 'X' ? id : v))], [s.foe, s.foe2, s.foe3].filter(Boolean)] });
      S.players[0].soul = { a: {}, t: 2 }; S.players[1].soul = { a: {}, t: 3 }; turn(S); if (!S.first) { bad.push([s.n, '싸움이 없음']); continue; } n++;
      const U = v => Object.keys(cards).find(i => cards[i].n === v);
      const isUnit = (h, race) => { const i = U(h.split('|')[0]); return cards[i]?.t === 'U' && (!race || cards[i].race === race); };
      const r = duel(S.pre, s.atk, u => ({ race: cards[u.id].race, eq: cards[u.id].eq || [], upk: cards[u.id].up || 0, at: cards[u.id].at, rk: cards[u.id].rk, dkp: cards[u.id].dp || 0, a: Object.values(cards[u.id].cost?.a || {}).reduce((p, q) => p + q, 0), w: (cards[u.id].cost?.t || 0) - Object.values(cards[u.id].cost?.a || {}).reduce((p, q) => p + q, 0), cc: Math.max(0, ...(cards[u.id].coin || '').split('/').map(v => +(v.match(/C(\d)/)?.[1] || 0))), skn: u.sk === '봉쇄' ? '일반공격' : u.id === id ? sk : cards[u.id].sk === '시험기술' ? '시험기술' : '일반공격' }),
        { turn: s.turn ?? 5, heads: s.coin === 1, soulLeft: [2, 3], text: T, isUnit, affOf: v => cards[U(v)]?.aff, foeItem: (s.hand2 || []).length ? cards[s.hand2[0]].n : null });
      const w = { me: 0, skip: r.loose.map(u => [u.p, u.i]) }, W = norm(r.snap), Gx = norm(S.first);
      if (r.stage) { const g = Gx.G[0], j = W.G[0].filter(v => /^조커/.test(v)).length - g.filter(v => /^조커/.test(v)).length; if (j === 2) W.G[0] = g; const i = Gx.F[0].findIndex((u, k) => u && !W.F[0][k]); if (i >= 0 && ['다크조커', '퀘스천걸', '그레이브가드', '갬블러조커', '시간의조커'].includes(Gx.F[0][i].n)) { Gx.F[0][i] = null; W.F[0].forEach((u, k) => { if (u && Gx.F[0][k]) { u.ap = Gx.F[0][k].ap; u.hp = Gx.F[0][k].hp; } }); } }
      const e = diff(W, Gx, w); if (e.length) (e.every(v => /^아군1 AP /.test(v)) ? small : bad).push([s.n, e.slice(0, 4).join(' / ')]);
    } catch (e) { bad.push([s.n, '실행 오류 ' + e.message]); } finally { cards[id] = x; }
  }
  return { n, bad, small };
}
// ---------- 카드 한 장 ----------
const DEFS = s => new RegExp('[★▶]?\\s*' + s.replace(/[/()]/g, '\\$&') + '(?:\\((?:공격|방어)기술\\))?\\s*[:：]?');
export function check(id) {
  const r = { id, n: DB[id].이름, ok: [], bad: [], unseen: [] }, x = BASE[id], b = DB[id], t = id[0];
  const add = (what, e) => (e && e.length ? r.bad.push([what, e]) : r.ok.push(what));
  // 1) 기본 값: DB와 엔진 자료
  const stat0 = []; const cmp = (k, a, v) => { if (clean(String(a ?? '')) !== clean(String(v ?? ''))) stat0.push(`${k} DB:${a} 엔진:${v}`); };
  cmp('속성', b.속성 === '없음' ? '' : b.속성, x.at === '없음' || x.at === '무' ? '' : x.at); cmp('레벨', b.레벨, x.lv); if (t === 'U') { cmp('종족', b.종족, x.race); cmp('소속', b.계열, x.aff); cmp('공방체', b.공방체표기, x.st); cmp('코인', b.코인, x.coin); cmp('기술', b.특수기술, x.skx || x.sk); cmp('계열', b.장착계열, (x.eq || []).join('|')); }
  if (t === 'E' || t === 'M') cmp('발동', b.발동시점, x.tm); if (t === 'E') { cmp('유지턴', b.유지턴, x.keep); cmp('편', b.편, x.side === 'foe' ? '적' : '아군'); cmp('칸', b.칸, x.slot + 1); }
  add('기본 값', stat0);
  // 2) 기술
  let T = text(id);
  if (t === 'U') { const sk = b.특수기술, miss = parts(sk).filter(s => !SK[s]);
    if (miss.length) r.unseen.push('기술 ' + miss.join(',')); else if (!process.env.NODUEL) { const q = duels(id, SPECIAL[id]?.sk || sk, {}); add('기술 ' + sk + ` (${q.n}판)`, q.bad); if (q.small.length) r.small = `${sk}: ${q.small.length}판에서 데미지는 맞고 싸운 뒤 자기 AP 숫자만 다름 (${q.small[0].join(' ')})`; } }
  // 3) 글 조각: 아는 문장은 검사하고 지움. 남는 글 = 안 본 글
  const env = { id, x, b, T, d, dummy, duels, SK, parts, add, r, ...C };
  for (const c of [...(SPECIAL[id] ? [SPECIAL[id]] : []), ...CLAUSES]) { if (c.types && !c.types.includes(t)) continue;
    for (let g = 0; g < 12; g++) { const m = T.match(c.re); if (!m) break; try { const res = c.run ? c.run(m, env) : null; if (res) for (const [w, e] of res) add(w, e); } catch (e) { r.bad.push([c.name || String(c.re), ['검사 실행 오류 ' + e.message + ' ' + (e.stack || '').split('\n')[1]]]); }
      T = T.slice(0, m.index) + '\n' + T.slice(m.index + m[0].length); if (!m[0] || c === SPECIAL[id]) break; } }
  if (t === 'U') for (const s of new Set([b.특수기술, ...parts(b.특수기술), ...b.특수기술.split('/')])) { const m = T.match(DEFS(s)); if (m) { const rest = T.slice(m.index + m[0].length), e = rest.search(/\n\s*(?:[★▶☆※◆]|[가-힣]{2,8}\s*\n|[가-힣]{2,8}\s*:)|[▶☆※]|★ (?!$)/); T = T.slice(0, m.index) + (e >= 0 ? rest.slice(e) : ''); } }
  const left = T.replace(/[\s★▶☆※◆/.·,]+/g, ' ').trim(); if (left.length > 1) r.unseen.push('글: ' + left.slice(0, 160));
  return r;
}
if (process.argv[1]?.endsWith('check.mjs')) {
  const a = process.argv[2], ids = fs.existsSync(a) ? JSON.parse(fs.readFileSync(a)) : a.split(','), t0 = Date.now();
  const R = ids.map(i => { try { return check(i); } catch (e) { return { id: i, n: DB[i]?.이름, ok: [], bad: [['검사 자체 오류', [e.message + (e.stack || '').split('\n')[1]]]], unseen: [] }; } });
  const bad = R.filter(r => r.bad.length), un = R.filter(r => r.unseen.length);
  console.log(`카드 ${R.length} / 걸림 ${bad.length} / 안 본 글 있음 ${un.length} / 다 봄·이상 없음 ${R.filter(r => !r.bad.length && !r.unseen.length).length} / ${((Date.now() - t0) / 1000).toFixed(1)}초`);
  for (const r of bad) { console.log(`■ ${r.n}(${r.id})`); for (const [w, e] of r.bad) console.log('  -', w, '|', e.slice(0, 3).map(x => (Array.isArray(x) ? x.join(': ') : x)).join(' ‖ ').slice(0, 420), e.length > 3 ? `… 외 ${e.length - 3}` : ''); }
  for (const r of R) if (r.small) console.log(`△ ${r.n}(${r.id}) ${r.small}`);
  if (!process.env.Q) for (const r of un) console.log(`□ ${r.n}(${r.id})`, r.unseen.join(' ; '));
  if (process.argv[3]) fs.writeFileSync(process.argv[3], JSON.stringify(R, null, 1));
}
