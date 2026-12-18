// 280덱 마법(activated) 행이 안 되는 이유 분석: node engine/test/gap_magic.mjs [상위개수]
import fs from 'fs';
import { supported, initCards, parseCond } from '../effects.js';
const rd = f => JSON.parse(fs.readFileSync(new URL('../data/' + f, import.meta.url)));
const cards = rd('cards.json'), decks = rd('decks.json'), effects = rd('effects.json');
initCards(cards, effects);
const TOP = +process.argv[2] || 30;
const ids = [...new Set(decks.flatMap(d => d.cards.map(([id]) => id)))].filter(id => cards[id].t === 'M');
const norm = s => s.replace(/\d+/g, 'N');
const why = {}, atoms = {}, vals = {}, ops = {}, tgts = {}, trig = {}; let rows = 0, ok = 0, cardsFull = 0;
const deckUse = {}; for (const d of decks) for (const [id, n] of d.cards) deckUse[id] = (deckUse[id] || 0) + (n || 1);
const byCard = [];
for (const id of ids) { let bad = 0;
  for (const r of effects[id] || []) { rows++;
    const s = supported(r, 'M'); if (s === true) { ok++; continue; } bad++;
    why[s] = (why[s] || 0) + 1;
    if (s === 'trigger') trig[r[0]] = (trig[r[0]] || 0) + 1;
    if (s === 'condition') for (const a of r[1].split(';').map(x => x.trim()).filter(Boolean)) if (!parseCond(a, false)) atoms[norm(a)] = (atoms[norm(a)] || 0) + 1;
    if (s === 'value') { const k = r[3] + ' | ' + norm(r[4]); vals[k] = (vals[k] || 0) + 1; }
    if (s === 'operation') ops[r[3]] = (ops[r[3]] || 0) + 1;
    if (s === 'target') tgts[r[2] + ' / ' + r[3]] = (tgts[r[2] + ' / ' + r[3]] || 0) + 1;
  }
  if (!bad) cardsFull++; else byCard.push([id, cards[id].n, bad, deckUse[id]]);
}
const top = (o, n = TOP) => Object.entries(o).sort((a, b) => b[1] - a[1]).slice(0, n);
console.log({ 마법카드: ids.length, 전부되는카드: cardsFull, 행: rows, 지원: ok, 이유: why, 시점: trig });
console.log('조건 조각 상위', top(atoms)); console.log('값 상위', top(vals)); console.log('연산', top(ops)); console.log('대상/연산', top(tgts));
console.log('덱에 많이 쓰이는 안 되는 마법', byCard.sort((a, b) => b[3] - a[3]).slice(0, 25));
