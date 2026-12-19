// 1행만 막힌 카드 목록(덱 장수순): node engine/test/gap_one.mjs [상위개수]
import fs from 'fs';
import { supported, initCards } from '../effects.js';
const rd = f => JSON.parse(fs.readFileSync(new URL('../data/' + f, import.meta.url)));
const cards = rd('cards.json'), decks = rd('decks.json'), effects = rd('effects.json');
initCards(cards, effects);
const TOP = +process.argv[2] || 30;
const use = {}; for (const d of decks) for (const [id, n] of d.cards) use[id] = (use[id] || 0) + (n || 1);
const out = [];
for (const id in use) {
  const bad = (effects[id] || []).filter(r => supported(r, cards[id].t) !== true);
  if (bad.length === 1) out.push([use[id], id, cards[id].n || cards[id].name, supported(bad[0], cards[id].t), bad[0]]);
}
out.sort((a, b) => b[0] - a[0]);
console.log('1행만 막힌 카드', out.length, '장');
for (const o of out.slice(0, TOP)) console.log(o[0], o[1], o[2], '|', o[3], '|', JSON.stringify(o[4]));
