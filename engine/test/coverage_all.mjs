// 전체 카드(덱 안/밖) 효과 지원 범위: node engine/test/coverage_all.mjs  (full=효과 전부 됨, noeff=효과 없음, part=일부만 됨)
import fs from 'fs';
import { supported, initCards } from '../effects.js';
import { CUSTOM } from '../custom.js';
const rd = f => JSON.parse(fs.readFileSync(new URL('../data/' + f, import.meta.url)));
const cards = rd('cards.json'), decks = rd('decks.json'), effects = rd('effects.json');
initCards(cards, effects);
const deck = new Set(decks.flatMap(d => d.cards.map(([id]) => id)));
const st = {all:{n:0,noeff:0,full:0,part:0,rows:0,ok:0}, deck:{n:0,noeff:0,full:0,part:0,rows:0,ok:0}, rest:{n:0,noeff:0,full:0,part:0,rows:0,ok:0}};
for (const id in cards) {
  const rs = effects[id] || [];
  let ok = 0; for (const r of rs) if (typeof CUSTOM[id] === 'function' || (CUSTOM[id] && (cards[id].t === 'E' || CUSTOM[id][r[0]])) || supported(r, cards[id].t) === true) ok++;
  for (const k of ['all', deck.has(id) ? 'deck' : 'rest']) {
    const s = st[k]; s.n++; s.rows += rs.length; s.ok += ok;
    if (!rs.length) s.noeff++; else if (ok === rs.length) s.full++; else s.part++;
  }
}
console.log(st);
