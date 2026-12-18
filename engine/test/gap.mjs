// 280덱 유닛 전투 행이 안 되는 이유 분석: node engine/test/gap.mjs [상위개수]
import fs from 'fs';
import { combatRule, COMBAT, initCards } from '../effects.js';
const rd = f => JSON.parse(fs.readFileSync(new URL('../data/' + f, import.meta.url)));
const cards = rd('cards.json'), decks = rd('decks.json'), effects = rd('effects.json');
initCards(cards, effects);
const TOP = +process.argv[2] || 25;
const ids = [...new Set(decks.flatMap(d => d.cards.map(([id]) => id)))].filter(id => cards[id].t === 'U');
const okAtom = new Map();
const atomOk = a => { if (!okAtom.has(a)) okAtom.set(a, combatRule(['on_attack', a, 'self', 'modify_stats', 'ap=+1', 'this_attack', 'x', '']) === true || combatRule(['on_attack', a, 'self', 'modify_stats', 'ap=+1', 'this_attack', 'x', '']).phase !== undefined); return okAtom.get(a); };
const norm = s => s.replace(/\d+/g, 'N');
let rows = 0, ok = 0; const why = {}, atoms = {}, vals = {}, ops = {}, tgts = {}, durs = {}; const bad = [];
for (const id of ids) for (const r of effects[id] || []) {
  if (!COMBAT.has(r[0])) continue; rows++;
  const res = combatRule(r);
  if (typeof res !== 'string') { ok++; continue; }
  const rc = r.slice(); rc[1] = '';
  const base = combatRule(rc);                                   // 조건 빼고 본 이유
  const bad_atoms = r[1].replace(/\s+/g, '').split(/[;,]/).filter(a => !atomOk(a));
  const reasons = new Set(); if (bad_atoms.length) reasons.add('condition'); if (typeof base === 'string') reasons.add(base);
  const key = [...reasons].sort().join('+'); why[key] = (why[key] || 0) + 1;
  for (const a of bad_atoms) atoms[norm(a)] = (atoms[norm(a)] || 0) + 1;
  if (base === 'value') { const k = r[3] + ' | ' + norm(r[4]); vals[k] = (vals[k] || 0) + 1; }
  if (base === 'operation') ops[r[3]] = (ops[r[3]] || 0) + 1;
  if (base === 'target') tgts[r[2]] = (tgts[r[2]] || 0) + 1;
  if (base === 'duration') durs[r[5]] = (durs[r[5]] || 0) + 1;
  bad.push({ r, bad_atoms, base });
}
const top = (o, n = TOP) => Object.entries(o).sort((a, b) => b[1] - a[1]).slice(0, n);
console.log({ 유닛전투행: rows, 지원: ok, 미지원: rows - ok });
console.log('이유별(조건/값/연산/대상/기간 조합):', top(why, 20));
console.log('안 되는 조건 조각 상위:', top(atoms));
console.log('안 되는 값(연산 | 값) 상위:', top(vals));
console.log('안 되는 연산:', top(ops)); console.log('안 되는 대상:', top(tgts)); console.log('안 되는 기간:', top(durs));
// 예상 효과: 상위 K개 조건 조각만 풀어도 완전히 풀리는 행 / 값 상위 K개
const atomRank = top(atoms, 1e9).map(x => x[0]), valRank = top(vals, 1e9).map(x => x[0]);
for (const K of [10, 25, 50, 100]) {
  const A = new Set(atomRank.slice(0, K)), V = new Set(valRank.slice(0, K));
  let n = 0; for (const b of bad) {
    if (b.base !== 'value' && b.base !== true && typeof b.base === 'string') continue;
    if (!b.bad_atoms.every(a => A.has(norm(a)))) continue;
    if (typeof b.base === 'string' && !V.has(b.r[3] + ' | ' + norm(b.r[4]))) continue;
    n++;
  }
  console.log(`조건 상위 ${K}·값 상위 ${K}를 풀면 +${n}행 (${(n / (bad.length) * 100).toFixed(0)}% of 미지원)`);
}
fs.writeFileSync('/tmp/gap_rows.json', JSON.stringify(bad.map(b => ({ id: b.r[6], r: b.r.slice(0, 6), atoms: b.bad_atoms, base: b.base }))));
