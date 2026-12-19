// 1행만 막힌 카드 목록
//   280덱 카드만(덱 장수순):      node engine/test/gap_one.mjs [상위개수]
//   전체 카드(12-19 사용자 결정): node engine/test/gap_one.mjs [상위개수] --all
//     정렬: 같은 막힌 효과(X번호)를 가진 카드가 많은 순(한 번 고치면 여러 장 풀림) → 덱 장수 많은 순
import fs from 'fs';
import { supported, initCards } from '../effects.js';
const rd = f => JSON.parse(fs.readFileSync(new URL('../data/' + f, import.meta.url)));
const cards = rd('cards.json'), decks = rd('decks.json'), effects = rd('effects.json');
initCards(cards, effects);
const ALL = process.argv.includes('--all');
const TOP = +process.argv.slice(2).find(a => /^\d+$/.test(a)) || 30;
const use = {}; for (const d of decks) for (const [id, n] of d.cards) use[id] = (use[id] || 0) + (n || 1);
const ids = ALL ? Object.keys(cards) : Object.keys(use);
const one = [];
for (const id of ids) {
  const bad = (effects[id] || []).filter(r => supported(r, cards[id].t) !== true);
  if (bad.length === 1) one.push([id, bad[0]]);
}
const share = {}; for (const [, r] of one) share[r[6]] = (share[r[6]] || 0) + 1;
const out = one.map(([id, r]) => [use[id] || 0, id, cards[id].n || cards[id].name, supported(r, cards[id].t), r, share[r[6]] || 1]);
out.sort((a, b) => (ALL ? b[5] - a[5] || b[0] - a[0] : b[0] - a[0] || b[5] - a[5]) || (a[1] < b[1] ? -1 : 1));
console.log((ALL ? '[전체 카드] ' : '[280덱 카드] ') + '1행만 막힌 카드', out.length, '장');
for (const o of out.slice(0, TOP)) console.log(o[0], o[1], o[2], '|', o[3], '|', JSON.stringify(o[4]), ALL ? '| 같은효과카드 ' + o[5] + '장' : '');
