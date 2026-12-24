// 글이 같은 유닛끼리(자기 이름·속성·수치만 다름) 소환·턴·섀도우·히어로 동작이 같은지 비교. 다르면 한쪽이 빠졌을 가능성이 큼.
// node tools/check2/siblings.mjs [> 결과]   (전체 3~5분)
import * as C from './core.mjs';
import { observeU, txt } from './observe_unit.mjs';
const G = {};
const COL = /암흑|금속|대지|불|물|숲|빛/g;
for (const id in C.cards) { if (id[0] !== 'U' || !C.DB[id]) continue; const t = txt(id); if (t.length < 25) continue;
  const k = t.replaceAll(C.cards[id].n, '@').replace(/☆?\s*상성(효과|카드).*$/, '').replace(COL, '속').replace(/\([^)]*\)/g, '').replace(/[\s.,★☆▶※]/g, ''); if (/상성/.test(k)) continue; (G[k] ||= []).push(id); }
const sig = id => observeU(id).res.map(([a, b]) => a + ':' + b.replaceAll(C.cards[id].n, '@').replace(/([ADHL])(-?\d+)→(-?\d+)/g, (m, k, x, y) => k + (y - x >= 0 ? '+' : '') + (y - x)).replace(COL, '속').replace(/유소울:\S+/g, '유소울').replace(/\(-?\d+\/-?\d+\/-?\d+[^)]*\)/g, '()').replace(/코인\S+|기호:\S+|우핸드\d:[^;]*;?|우덱\S*|우소각\S*|종족:\S+|소속:\S+|[우적]라이프\S*|L:\d+/g, '').replace(/[;\s]+/g, ' ').trim()).join('\n');
let n = 0;
for (const k in G) { const L = G[k]; if (L.length < 2) continue; const S = {}; for (const id of L) { let s; try { s = sig(id); } catch (e) { s = '오류 ' + e.message; } (S[s] ||= []).push(id); } const V = Object.entries(S).sort((a, b) => b[1].length - a[1].length); if (V.length < 2) continue; n++;
  const base = new Set(V[0][0].split('\n')); console.log(`#${L.length} ${txt(L[0]).replace(/\s+/g, ' ').slice(0, 170)}`);
  for (const [s, ids] of V.slice(0, 5)) console.log('  ', ids.length + '장', ids.slice(0, 4).map(i => i + C.cards[i].n).join(' '), '|', (s === V[0][0] ? V[1][0].split('\n').length && s.split('\n').filter(x => !V[1][0].split('\n').includes(x)) : s.split('\n').filter(x => !base.has(x))).join(' // ').slice(0, 330)); }
console.log('다른 묶음', n);
