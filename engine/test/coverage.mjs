// 280덱 카드 효과 지원 범위: node engine/test/coverage.mjs
import fs from 'fs';
import { supported, initCards } from '../effects.js';
const rd = f => JSON.parse(fs.readFileSync(new URL('../data/' + f, import.meta.url)));
const cards = rd('cards.json'), decks = rd('decks.json'), effects = rd('effects.json');
initCards(cards, effects);
const ids = new Set(decks.flatMap(d => d.cards.map(([id]) => id)));
const why = {}; let rows = 0, ok = 0, full = 0, byType = {};
for (const id of ids) {
  const rs = effects[id] || []; let all = true;
  for (const r of rs) { rows++; const s = supported(r, cards[id].t); if (s === true) ok++; else { all = false; why[s] = (why[s] || 0) + 1; } }
  const t = cards[id].t; byType[t] ??= [0, 0]; byType[t][1]++; if (all) { full++; byType[t][0]++; }
}
console.log({ 카드: ids.size, 효과전부지원카드: full, 효과행: rows, 지원행: ok, 비율: (ok / rows * 100).toFixed(1) + '%', 안되는이유: why, 종류별: byType });
