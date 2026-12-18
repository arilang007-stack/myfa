// 280덱 사용량 가중 미지원 분석(모든 종류): node engine/test/gap_deck.mjs [상위개수]
// 한 행을 막는 원인 = 안 읽히는 조건 조각들 + (조건 뺀 뒤 남는 이유: 값/연산/대상/기간/시점).
// "단독 원인" = 그것 하나만 풀면 행이 풀리는 경우. 가중치 = 덱 안 장수(복사본 수) 합.
import fs from 'fs';
import { supported, initCards } from '../effects.js';
const rd = f => JSON.parse(fs.readFileSync(new URL('../data/' + f, import.meta.url)));
const cards = rd('cards.json'), decks = rd('decks.json'), effects = rd('effects.json');
initCards(cards, effects);
const TOP = +process.argv[2] || 30;
const use = {}; for (const d of decks) for (const [id, n] of d.cards) use[id] = (use[id] || 0) + (n || 1);
const norm = s => s.replace(/\d+/g, 'N');
const single = {}, any = {}; let blocked = 0, W = 0;
const add = (o, k, w) => { o[k] = (o[k] || 0) + w; };
for (const id in use) for (const r of effects[id] || []) {
  const t = cards[id].t, s = supported(r, t); if (s === true) continue;
  const w = use[id]; blocked += w;
  const bad = r[1].replace(/\s+/g, '').split(/[;,]/).filter(Boolean).filter(a => { const q = r.slice(); q[1] = a; return supported(q, t) === 'condition'; });
  const rc = r.slice(); rc[1] = ''; const base = supported(rc, t);
  const keys = bad.map(a => '조건 ' + norm(a));
  if (base !== true) keys.push(base === 'value' ? '값 ' + r[3] + ' | ' + norm(r[4]) : base === 'operation' ? '연산 ' + r[3] : base === 'target' ? '대상 ' + r[2] + ' / ' + r[3] : base === 'trigger' ? '시점 ' + r[0] + ' (' + t + ')' : base);
  if (!keys.length) keys.push('?' + s);
  for (const k of keys) add(any, k, w);
  if (keys.length === 1) add(single, keys[0], w);
}
const top = (o, n = TOP) => Object.entries(o).sort((a, b) => b[1] - a[1]).slice(0, n);
console.log('막힌 행(장수 가중)', blocked);
console.log('단독 원인(하나만 풀면 풀림) 상위', top(single));
console.log('전체 원인 상위', top(any));
