// 2차 점검 묶음 검사 공통 부분: 판 차리기, 전투 한 번, 전투 직후 상태 읽기. 엔진 코드를 고치지 않고 밖에서만 봄.
import fs from 'fs';
import { pathToFileURL } from 'url';
export const ROOT = process.env.ROOT || new URL('../../', import.meta.url).pathname;
const E = pathToFileURL(ROOT + '/engine/').href, rd = f => JSON.parse(fs.readFileSync(ROOT + '/engine/data/' + f));
const { newGame, act, stat, legalActions } = await import(E + 'game.js');
const { handAdd } = await import(E + 'hand.js');
export { stat, act, legalActions };
export const cards = rd('cards.json'), effects = rd('effects.json'), abil = rd('abilities.json');
// ---- DB(cards_full.csv) ----
export const DB = (() => {
  const s = fs.readFileSync(ROOT + '/data/cards_full.csv', 'utf8').replace(/^\ufeff/, ''), rows = []; let r = [], f = '', q = false;
  for (let i = 0; i < s.length; i++) { const c = s[i];
    if (q) { if (c === '"') { if (s[i + 1] === '"') { f += '"'; i++; } else q = false; } else f += c; }
    else if (c === '"') q = true; else if (c === ',') { r.push(f); f = ''; } else if (c === '\n') { r.push(f.replace(/\r$/, '')); rows.push(r); r = []; f = ''; } else f += c; }
  const h = rows[0], o = {}; for (const x of rows.slice(1)) if (x[0]) o[x[0]] = Object.fromEntries(h.map((k, i) => [k, x[i] ?? ''])); return o; })();
export const text = id => (DB[id].효과문 + '\n' + DB[id].능력_규칙설명).trim();
// ---- 시험용 더미 카드 ----
const AT = ['불', '물', '대지', '숲', '빛', '암흑', '금속'];
const U0 = { t: 'U', at: '무', race: '없음', aff: '없음', lv: 3, dl: 4, dp: 0, cost: { a: {}, t: 3 }, up: 0, sk: '일반공격', rk: '', eq: ['장비'], coin: '0 / 0 / 0', st: '4 / 1 / 9' };
let zn = 0;
export const dummy = (o = {}) => { const id = 'Z' + String(++zn).padStart(5, '0'); cards[id] = { ...U0, n: '더미' + zn, ...o }; effects[id] = o.fx || []; return id; };
for (const a of AT) { cards['ZL' + a] = { n: '땅' + a, t: 'L', at: a, race: '없음', lp: 1, prod: { a: { [a]: 1 }, t: 1 } }; effects['ZL' + a] = []; }
export const BASE = {}; for (const k in cards) BASE[k] = cards[k];
export const byName = (n, t) => { const m = n.match(/^(.*?)(N|A|B|C|S|H|R)?$/); let L = Object.keys(DB).filter(i => DB[i].이름 === n); if (!L.length && m) L = Object.keys(DB).filter(i => DB[i].이름 === m[1] && (!m[2] || DB[i].랭크 === m[2])); return t ? L.filter(i => i[0] === t) : L; };
const big = () => ({ a: Object.fromEntries(AT.map(a => [a, 90])), t: 900 });
let k = 5000; export const mk = id => ({ id, k: k++ });
/* 판 차리기. o: turn, atk(공격자), back:[[..],[..]] 지형 id, hand:[[..],[..]], deck, grave, coin, F:[[칸별],[칸별]] 칸={id, st, acted, item} */
export function scene(o = {}) {
  const S = newGame({ options: {fixed: o.fixed ?? !!o.F?.some(row => row?.some((v,i) => !v && row.slice(i+1).some(Boolean)))}, cards, decks: [0, 1].map(() => Array(40).fill('ZL불')), effects, abilities: abil, seed: o.seed || 5 });
  S.attacker = o.atk ?? 0; S.phase = 'atk'; S.turn = o.turn ?? 5; S.opt.coinRate = o.coin ?? 0; S.winner = null;
  S.players.forEach((P, i) => {
    P.field = Array(5).fill(null); P.ench = Array.from({ length: 5 }, () => []); P.hero = []; P.life = 50; P.lp = 0; P.grave = (o.grave?.[i] || []).map(mk);
    P.back = (o.back?.[i] || ['ZL불', 'ZL물']).map(mk); P.soul = big(); P.nextSoul = { a: {}, t: 0 }; P.hand = Array(6).fill(null);
    P.deck = (o.deck?.[i] || Array(20).fill('ZL불')).map(mk); (o.hand?.[i] || []).forEach((id, j) => { if (id) P.hand[j] = mk(id); }); });
  for (const p of [0, 1]) (o.F?.[p] || []).forEach((c, slot) => { if (c) place(S, p, c, slot); });
  for (const P of S.players) P.soul = big(), P.life = 50; S.snaps = []; watch(S); return S; }
export function place(S, p, c, slot) {
  if (typeof c === 'string') c = { id: c };
  const P = S.players[p], keep = P.hand; P.hand = keep.slice(); let h = P.hand.findIndex(x => !x); const lent = h < 0 ? P.hand[5] : null; if (h < 0) { h = 5; P.hand[5] = null; }
  const ph = S.phase, need = p === S.attacker ? 'atk' : 'def'; S.phase = need; P.soul = big(); P.hand[h] = mk(c.id);
  act(S, { t: cards[c.id].t === 'M' ? 'magic' : 'summon', h, slot }); if (lent) P.hand[h] = lent; S.phase = ph;
  const u = P.field[slot]; if (!u) return null; if (c.old !== false && u.kind === 'U') u.summonTurn = S.turn - 1; if (c.item) equip(S, p, c.item, slot);
  if (c.st) u.st = [{ name: c.st, left: 5, n: 0, total: 5 }]; if (c.acted) u.acted = true; return u; }
export function equip(S, p, id, slot) { const P = S.players[p], ph = S.phase; S.phase = p === S.attacker ? 'atk' : 'def'; P.soul = big(); const h = P.hand.findIndex(x => !x); P.hand[h] = mk(id);
  try { act(S, { t: 'item', h, slot }); } catch (e) { P.hand[h] = null; S.phase = ph; return false; } S.phase = ph; return true; }
export function enchant(S, owner, id) { const P = S.players[owner], ph = S.phase; S.phase = owner === S.attacker ? 'atk' : 'def'; P.soul = big(); const H = P.hand; P.hand = [mk(id), null, null, null, null, null]; act(S, { t: 'enchant', h: 0 }); P.hand = H; S.phase = ph; }
const V = v => (v === Infinity ? '∞' : v);
export const unit = (S, u) => u && (u.kind === 'M' ? { M: cards[u.card.id].n, lv: u.lv, off: !!u.acted } : { n: cards[u.card.id].n, id: u.card.id, ap: stat(u, 'ap', null), dp: stat(u, 'dp', null), hp: stat(u, 'hp', null), rate: +(((u.rate || 0) + (u.synRate || 0) + u.mods.reduce((a, m) => a + (m.s === 'rate' ? m.d : 0), 0)).toFixed(3)),
  c: ['ap', 'dp', 'hp'].map(s => { const c = (u.coinEff || u.coin)?.[s]; return c ? c.op + c.per + 'C' + c.n : '0'; }).join('/'), st: (u.st || []).map(s => s.name + ':' + V(s.left)).join(',') || '', item: u.item ? cards[u.item.id].n : '', soul: u.neutralAdd || 0, lv: u.lv, up: u.upd || 0,
  sk: u.sealed || u.noAbility ? '봉쇄' : u.gsk?.name || '', na: !!u.noAbility, xs: (u.xsk || []).map(s => s.name).join(','), aff: u.affOv || cards[u.card.id].aff });
const hc = c => c && [cards[c.id].n, c.affOv || cards[c.id].aff, (c.hm || []).map(m => m.s + (m.set != null ? '=' + m.set : (m.d > 0 ? '+' : '') + m.d)).join(' ')].join('|');
export const snap = S => ({ F: S.players.map(P => P.field.map(u => unit(S, u))), H: S.players.map(P => P.hand.map(hc)), G: S.players.map(P => P.grave.map(c => cards[c.id].n)), B: S.players.map(P => P.back.map(c => cards[c.id].n)),
  D: S.players.map(P => P.deck.slice(0, 2).map(c => cards[c.id].n)), life: S.players.map(P => P.life), hero: S.players.map(P => P.hero.map(h => h.n + h.c)), soul: S.players.map(P => ({ ...P.soul.a, t: P.soul.t })), next: S.players.map(P => ({ ...P.nextSoul.a, t: P.nextSoul.t })) });
function watch(S) { const L = S.log, push = L.push.bind(L); let coins = 0; L.push = e => { if (e.e === 'coin' && ++coins === 2) S.first ||= snap(S); if (e.e === 'phase' && e.phase === 'battle') S.pre = snap(S); if (e.e === 'phase' && e.phase === 'battleEnd') { S.first ||= snap(S); S.endB = snap(S); } return push(e); }; }
// 전투 한 턴. first = 첫 싸움(반격까지) 직후, endB = 배틀 끝, 돌려주는 S는 다음 턴 시작
export function turn(S) { S.first = S.endB = null; S.phase = 'atk'; act(S, { t: 'ready' }); if (S.phase === 'def') act(S, { t: 'ready' }); return S; }
