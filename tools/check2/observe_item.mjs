// 아이템 묶음 검사: ① 수치·코인·확률 ② 붙는 기술 이름과 싸움 결과 ③ 상성카드 보너스는 글을 읽어 자동 비교, ④ 나머지 글(※ 아이템빌드업 등)은 관찰표로 보여 줌.
// node tools/check2/observe_item.mjs <목록.json | 번호,번호>   (LIST=1 틀린 것만 한 줄씩, REST=1 나머지 글이 있는 카드의 관찰표, DUEL=1 기술 싸움까지)
import fs from 'fs';
import * as C from './core.mjs';
import { terms, show, fullS } from './observe.mjs';
import { delta } from './clauses.mjs';
import { SK, parts } from './skills.mjs';
import { duels } from './check.mjs';
const { cards, DB, scene, dummy, stat } = C, D = {}, d = o => (D[JSON.stringify(o)] ||= dummy(o));
const cn = s => { const m = (s || '').match(/([+-])1C(-?\d+)/); return m ? (m[1] === '-' ? -1 : 1) * m[2] : 0; }, KN = ['ap', 'dp', 'hp', 'ca', 'cd', 'ch', 'rate'], LB = ['AP', 'DP', 'HP', 'AP코인', 'DP코인', 'HP코인', '확률'];
const vec = u => { if (!u?.c) return Array(7).fill(NaN); const c = u.c.split('/').map(cn); return [u.ap, u.dp, u.hp, ...c, u.rate]; };
const flat = s => s.replace(/\s*\/?\s*\n\s*\/?\s*/g, '\n');
export function parse(id) {
  let t = DB[id].효과문.trim(); const m = t.match(/^\s*([+\-=★▲▼*]*\s*\d+)\s*\/\s*([+\-=★▲▼*]*\s*\d+)\s*\/\s*([+\-=★▲▼*]*\s*\d+)/); if (!m) return { none: 1, rest: t };
  const v = [1, 2, 3].map(i => { const s = m[i].replace(/\s/g, ''), n = +s.replace(/[^\d]/g, ''); return { sym: (s.match(/[★▲▼*=]/) || [''])[0], n: /-/.test(s) ? -n : n }; }), w = { ca: 0, cd: 0, ch: 0, rate: 0 };
  t = t.slice(m[0].length); t = t.replace(/^\s*([+-])C(\d)/, ' C$1$2'); for (;;) { const a = t.match(/^\s*[,/]?\s*([+-]\s*\d+)\s*%/), b = t.match(/^\s*[,/]?\s*(AC|DC|HC|C)\s*([+-]\s*\d+)/i); if (a) { w.rate += +a[1].replace(/\s/g, '') / 100; t = t.slice(a[0].length); } else if (b) { const n = +b[2].replace(/\s/g, ''); for (const k of { AC: ['ca'], DC: ['cd'], HC: ['ch'], C: ['ca', 'cd', 'ch'] }[b[1]]) w[k] += n; t = t.slice(b[0].length); } else break; }
  t = t.replace(/^[\s/,]+/, ''); const L = flat(t).split('\n'); let sk = []; const q = L[0] && !/^[※▶☆◈★]|빌드업|장착|유닛|[.:]/.test(L[0]) && L[0].replace(/\s/g, ''); if (q) { const S = q.split(/[/,]/).map(s => s.replace(/(?:특수)?(?:공격기술|방어기술|기술|능력|공격)?부여$/, x => (/^공격/.test(x) ? '공격' : '')).replace(/기술$/, '')); if (S.every(s => s.length >= 2 && s.length < 14)) { sk = S; L.shift(); } }
  return { v, w, sk, rest: L.join(' ').trim() };
}
const eqOf = id => (cards[id].eq || ['만능']);
const host = (id, o = {}) => d({ n: '시험유닛', st: '11 / 6 / 13', coin: '+C2 / +C2 / +C2', eq: ['만능'], lv: 3, cost: { a: { 불: 1 }, t: 3 }, up: 2, ...o });
const wearIt = (h, id, o = {}) => { const S = scene({ F: [[h, ...(o.mates || [])], []], hand: [[]], ...o.s }); const a = C.unit(S, S.players[0].field[0]); const u0 = S.players[0].field[0], ok = C.equip(S, 0, id, 0); return ok ? [a, C.unit(S, S.players[0].field.find(u => u === u0) || S.players[0].field[0]), S, u0] : null; };
const norm = s => s.replace(/공격$|능력$|기술$/, '').replace(/일루젼/g, '일루전').replace(/쉴드/g, '실드').replace('순환', '순화').replace(/^헌신방어$/, '헌신');
const ALIAS = { 순환: '순화능력', 헌신: '헌신방어', 공제력화: '공체력화', 숲의연합: '연합공격' }, sol = s => [s, ALIAS[s], s.replace(/공격$/, ''), s.replace(/능력$/, ''), s + '공격', s + '능력', s.replace(/공격$/, '능력')].find(k => k && k !== '숲의연합' && SK[k]) || s;
export function checkItem(id) {
  const bad = [], p = parse(id), b = DB[id], h = host(id); let r; try { r = wearIt(h, id); } catch (e) { return { id, p, bad: ['오류 ' + e.message.slice(0, 80)] }; }
  if (!r) return { id, p, bad: ['만능 유닛에 장착 안 됨'] }; if (!r[1]?.c) return { id, p, bad: ['장착 뒤 유닛이 바뀌거나 사라짐'] };
  const V0 = vec(r[0]), V1 = vec(r[1]), base = [11, 6, 13], tgt = (v, b0) => (v.sym ? v.n : b0 + v.n); if (p.none) { if (V0.join() !== V1.join()) bad.push('글 없는데 변화 ' + V1); return { id, p, bad, V1 }; }
  const want = p.v.map((v, i) => tgt(v, base[i]) - base[i]).concat([p.w.ca, p.w.cd, p.w.ch, p.w.rate]); const df = V1.map((v, i) => +(v - V0[i]).toFixed(3));
  want.forEach((w, i) => { if (Math.abs(w - df[i]) > 1e-6) bad.push(`${LB[i]} 글:${w} 실제:${df[i]}`); });
  { const b2 = [2, 1, 4], h2 = host(id, { st: '2 / 1 / 4', coin: '0 / 0 / 0' }), z = wearIt(h2, id), u = z?.[3]; if (!z?.[1]?.c) { if (tgt(p.v[2], 4) > 0) bad.push('약한 유닛이 사라짐'); } else p.v.forEach((v, i) => { const k = KN[i], w = tgt(v, b2[i]), g = z[1][k]; if (w !== g) bad.push(`약한 유닛 ${LB[i]} 글:${w} 실제:${g}`); if (v.sym && v.sym !== '=') for (const e of [3, -3]) { u.mods.push({ s: k, d: e, until: 'turn' }); const q = stat(u, k, null); u.mods.pop(); const W = v.sym === '▲' ? Math.max(w, w + e) : v.sym === '▼' ? Math.min(w, w + e) : v.n; if (q !== W) bad.push(`${LB[i]} ${v.sym}${v.n} ${e > 0 ? '+' : ''}${e} 했을 때 글:${W} 실제:${q}`); } }); }
  const have = [...(C.effects[id] || []).filter(x => /grant_skill|replace_skill/.test(x[3])).map(x => String(x[4]).replace(/^skill=/, '').split(';')[0]), r[1]?.sk || '', ...(r[1]?.xs || '').split(',')].flatMap(s => (s || '').split('/')).filter(Boolean).map(norm); for (const s of p.sk) if (!have.includes(norm(s))) bad.push(`기술 ${s} 안 붙음(${have})`); if (!p.sk.length && have.some(s => s !== '일반' && s !== '') && !p.rest) bad.push('글에 없는 기술 ' + have);
  if (process.env.DUEL && p.sk.length) { const S1 = p.sk.map(sol), nm = S1.join('/'), known = S1.every(s => SK[s]); if (known) { const h2 = dummy({ n: '시험유닛' + id, eq: ['만능'] }); C.BASE[h2] = cards[h2]; const q = duels(h2, nm, { item: id, textOf: id }); q.bad = q.bad.filter(x => !(x[0] === '코인앞' || x[0] === '동료')); if (q.bad.length) bad.push(`싸움(${nm}) ${q.bad.length}/${q.n}판 다름: ` + q.bad.slice(0, 2).map(x => x.join(' ')).join(' ‖ ').slice(0, 260)); } else bad.unknown = nm; }
  // 상성카드
  const syn = [], sc = b.상성카드.replace(/^.*->/, '').trim(), se = b.상성효과.replace(/코인률|코인 ?확률/g, '코인확률').toUpperCase().replace(/(?<!코인확률 ?)([+-]\s*\d+)\s*%/g, '코인확률$1%').replace(/^.*->/, '').trim(), sc2 = 0; void sc2; if (sc && se && !/[가-힣]{2,}/.test(se.replace(/코인확률/g, ''))) for (const raw of sc.split(/[,/]|\s\s+/).map(s => s.trim().replace(/\.$/, '')).filter(Boolean)) {
    const q = raw.replace(/\((?:EP|에피소드)\s*\d+\)/i, '').replace(/[\[\]\s]/g, '').match(/^(.*?)([NABCSHR])?$/); let L = C.byName(q[1] + (q[2] || ''), 'U'); if (!L.length) L = C.byName(q[1], 'U'); if (!L.length) { syn.push(raw + ': 카드 없음'); continue; }
    const w = delta(se), wv = KN.map(k => w[k] || 0), res = []; for (const uid of L.slice(0, 6)) { const keep = cards[uid], fx = C.effects[uid]; cards[uid] = { ...keep, st: '11 / 6 / 13', coin: '+C2 / +C2 / +C2', eq: ['만능'], sk: '일반공격', lv: 3 }; void fx; try { const z = wearIt(uid, id); const g = z && vec(z[1]).map((v, i) => +(v - vec(z[0])[i] - df[i]).toFixed(3)); res.push([uid, keep.rk, g]); } catch (e) { res.push([uid, keep.rk, 'E' + e.message.slice(0, 40)]); } finally { cards[uid] = keep; } }
    const good = res.filter(x => Array.isArray(x[2]) && x[2].every((v, i) => (p.v[i]?.sym && p.v[i].sym !== '▲' && p.v[i].sym !== '▼' ? true : Math.abs(v - wv[i]) < 1e-6))); if (!good.length) syn.push(`상성 ${raw}(${se}) 실제:${JSON.stringify(res[0][2])}`); }
  bad.push(...syn); return { id, p, bad, unknown: bad.unknown, df };
}
// 나머지 글(※ 아이템빌드업 등) 관찰: 조건이 맞는 유닛/안 맞는 유닛에게 장착했을 때 바뀐 것
export function restTable(id) {
  const m = terms(id), p = parse(id), t = m.t, n = L => L.length || 1, x = cards[id], own = ['불', '물', '대지', '숲', '빛', '암흑', '금속'].includes(x.at) ? x.at : '불', eq = eqOf(id).includes('만능') ? (m.eq.length ? m.eq : ['장비']) : eqOf(id);
  for (const [k, v] of [['위', '위나라'], ['촉', '촉나라'], ['오', '오나라']]) if (new RegExp(`(?:^|[^가-힣])${k}소속`).test(t)) m.aff.push(v);
  const sk = m.sk.map(s => s.replace(/기술$/, '')).filter(s => !p.sk.includes(s)), T = [];
  const H = (o = {}) => d({ n: '맞유닛', st: '4 / 3 / 9', coin: '+C2 / 0 / +C1', lv: 3, eq, race: m.race[(o.i || 0) % n(m.race)] || '사람', aff: m.aff[(o.i || 0) % n(m.aff)] || '모임', at: m.at[(o.i || 0) % n(m.at)] || own, sk: sk[0] || '일반공격', cost: { a: { [own]: 1 }, t: 3 }, up: 2, dp: 10, rk: 'N', ...o, i: undefined });
  const X = (o = {}) => d({ n: '딴유닛', st: '5 / 1 / 8', coin: '+C1 / 0 / 0', lv: 5, eq, race: '딴종족', aff: '딴소속', at: own === '금속' ? '숲' : '금속', cost: { a: {}, t: 5 }, up: 5, dp: 60, rk: '', ...o });
  const nid = m.names.map(v => C.byName(v)[0]).filter(Boolean), nu = nid.filter(v => cards[v].t === 'U').slice(0, 2), land = nid.filter(v => cards[v].t === 'L').slice(0, 2), etc = nid.filter(v => cards[v].t !== 'L').slice(0, 3);
  T.push(['맞음', H()], ['안맞음', X()]); for (let i = 1; i < Math.max(n(m.race), n(m.aff), n(m.at)) && i < 7; i++) T.push(['맞음' + (i + 1), H({ i })]);
  if (/기호/.test(t)) T.push(['기호유닛', H({ st: '▼4 / ★3 / ▲9' })]); if (/상태/.test(t)) T.push(['상태있음', H(), { st: 1 }]); if (/레벨/.test(t)) for (const lv of [1, 2, 4, 6]) T.push(['L' + lv, H({ lv, cost: { a: { [own]: 1 }, t: lv } })]);
  if (/무속성/.test(t)) T.push(['무속성', H({ at: '없음', cost: { a: {}, t: 3 } })]); for (const u of nu) T.push(['이름:' + cards[u].n, u]); if (/랭크/.test(t)) for (const rk of ['S', 'A', 'B', 'C']) T.push([rk + '랭크', H({ rk })]); if (/빈공간|빈 ?칸/.test(t)) T.push(['필드참', H(), { full: 1 }]);
  return { m, res: T.map(([nm, u, o = {}]) => { try {
    const S = scene({ back: [[...land, 'ZL' + own, 'ZL불', 'ZL물', 'ZL' + own], [...land, 'ZL물', 'ZL불']], hand: [[H({ lv: 2 }), X({ lv: 2 }), ...etc.slice(0, 2)], [X({ lv: 2 }), H({ lv: 2 }), ...etc.slice(0, 2)]], grave: [[H({ lv: 1 }), X({ lv: 1 }), ...etc], [H({ lv: 1 }), X({ lv: 1 }), ...etc]], deck: [[H(), ...Array(12).fill('ZL물')], [X(), ...Array(12).fill('ZL물')]], F: [[X({ lv: 4 }), u, H({ lv: 1 }), ...(o.full ? [X(), X()] : [])], [X({ lv: 2 }), H({ lv: 6 }), X({ lv: 4 })]] });
    const v = S.players[0].field[1]; v.kills = 3; if (o.st) { v.st = [{ name: '하급행운', left: 5, n: 0, total: 5 }]; } S.players[0].soul = { a: { [own]: 9 }, t: 20 }; S.players[1].soul = { a: { 불: 2 }, t: 4 };
    const h = S.players[0].hand.findIndex(c => !c); S.players[0].hand[h] = C.mk(id); S.phase = 'atk'; S.attacker = 0; S.players.forEach(P => { P.lp = 3; });
    const F = () => { const s = fullS(S); S.players.forEach((q, i) => { q.hand.forEach((c, k) => { if (c && i === 0 && k === h) s.H[i][k] = null; if (c && c.gear) s.H[i][k] += ' 장착' + (cards[c.gear.id || c.gear]?.n || ''); if (c?.hst) s.H[i][k] += ' 상태' + c.hst.map(z => z.name).join(); if (c?.lvOv != null) s.H[i][k] += ' L' + c.lvOv; if (c?.costOv) s.H[i][k] += ' 비용' + JSON.stringify(c.costOv).replace(/["{}]/g, ''); }); s.soul[i] = { ...q.soul.a, t: q.soul.t }; }); return s; };
    const A = F(); C.act(S, { t: 'item', h, slot: 1 }); const Z = F(); return [nm, show(A, Z, 0) || '변화 없음']; } catch (e) { return [nm, '오류 ' + e.message.slice(0, 70)]; } }) };
}
if (process.argv[1]?.endsWith('observe_item.mjs')) {
  const a = process.argv[2], ids = (fs.existsSync(a) ? JSON.parse(fs.readFileSync(a)) : a.split(',')).filter(i => i[0] === 'I'); let n = 0, rest = 0; const unk = {};
  if (process.env.REST) { console.log('판: 내 필드 2번 유닛에 장착. 맞는 유닛 4/3/9 L3(유1·무2) 코인C2/0/C1, 안맞음 5/1/8 L5(무5) · 내 1번 딴 L4, 3번 맞 L1 · 적 딴 L2, 맞 L6, 딴 L4'); for (const id of ids) { const p = parse(id); if (!p.rest && !p.none) continue; const r = restTable(id); console.log(`# ${DB[id].이름} ${id} | ${(DB[id].효과문 + ' ‖ ' + DB[id].능력_규칙설명).replace(/\s*\/?\s*\n\s*\/?\s*/g, ' ').replace(/마일리지상점이동/, '').slice(0, 520)}`); const G = new Map(); for (const [k, v] of r.res) G.set(v, [...(G.get(v) || []), k]); for (const [v, k] of G) console.log(` ${k.join('·')}| ${v.slice(0, 300)}`); } process.exit(); }
  for (const id of ids) { const r = checkItem(id); if (r.p.rest) rest++; if (r.unknown) unk[r.unknown] = (unk[r.unknown] || 0) + 1; if (r.bad.length) { n++; console.log(`${id} ${DB[id].이름} | ${r.bad.join(' ; ')}${process.env.LIST ? '' : ' | 글 ' + DB[id].효과문.replace(/\n/g, ' ').slice(0, 120)}`); } }
  console.log(`아이템 ${ids.length} / 다름 ${n} / 나머지 글 있음 ${rest} / 정답표에 없는 기술 ${Object.entries(unk).sort((x, y) => y[1] - x[1]).map(x => x.join('')).join(' ')}`);
}
