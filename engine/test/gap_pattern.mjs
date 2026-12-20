// 막힌 효과를 '유형'(막힌 이유 + 연산 + 숫자 뺀 문구)으로 묶어서, 그 유형 하나만 고치면 완성되는 카드 수가 많은 순으로 보여 준다.
//   node engine/test/gap_pattern.mjs [상위개수]        (전체 카드 기준, 12-20 사용자 승인)
// 한 카드의 막힌 행이 모두 같은 유형일 때만 그 카드를 센다(= 유형 하나만 풀면 완전 지원).
import fs from 'fs';
import { supported, initCards } from '../effects.js';
const rd = f => JSON.parse(fs.readFileSync(new URL('../data/' + f, import.meta.url)));
const cards = rd('cards.json'), effects = rd('effects.json');
initCards(cards, effects);
const TOP = +process.argv.slice(2).find(a => /^\d+$/.test(a)) || 30;
const norm = s => String(s || '').replace(/\d+/g, '#').replace(/\s+/g, '');
const fld = { condition: 1, value: 4, operation: 3, target: 2, trigger: 0, duration: 5 };
const key = (r, s) => s + '|' + r[3] + '|' + norm(r[fld[s] ?? 1]).slice(0, 28);
const g = {}; let unsup = 0;
for (const id of Object.keys(cards)) {
  const bad = (effects[id] || []).map(r => [r, supported(r, cards[id].t)]).filter(([, s]) => s !== true);
  if (!bad.length) continue; unsup++;
  const ks = new Set(bad.map(([r, s]) => key(r, s)));
  if (ks.size === 1) { const k = [...ks][0]; (g[k] = g[k] || []).push([id, bad[0][0]]); }
}
const out = Object.entries(g).sort((a, b) => b[1].length - a[1].length);
const n = out.reduce((s, [, v]) => s + v.length, 0);
console.log('전체 미지원 카드', unsup, '장 | 한 유형만 풀면 완성되는 카드', n, '장 (유형', out.length, '개)');
for (const [k, v] of out.slice(0, TOP)) {
  console.log(String(v.length).padStart(3), '장', k);
  console.log('      예:', v.slice(0, 5).map(([id]) => id + ' ' + (cards[id].n || cards[id].name)).join(', '));
  console.log('      행:', JSON.stringify(v[0][1]).slice(0, 200));
}
