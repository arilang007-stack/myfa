// AI끼리 자동 대결: node engine/test/selfplay.mjs [판수]
import fs from 'fs';
import { newGame } from '../game.js';
import { playTurn } from '../ai.js';
const cards = JSON.parse(fs.readFileSync(new URL('../data/cards.json', import.meta.url)));
const decks = JSON.parse(fs.readFileSync(new URL('../data/decks.json', import.meta.url)));
const effects = JSON.parse(fs.readFileSync(new URL('../data/effects.json', import.meta.url)));
const abilities = JSON.parse(fs.readFileSync(new URL('../data/abilities.json', import.meta.url)));
const expand = d => d.cards.flatMap(([id, n]) => Array(n).fill(id));
const N = +process.argv[2] || 500;
let turns = 0, why = {}, err = 0, wins = [0, 0, 0], fx = { effect: 0, skill: 0, skip: 0, shadow: 0, hero: 0, heroPoint: 0 };
for (let g = 0; g < N; g++) {
  const a = decks[g % decks.length], b = decks[(g * 7 + 3) % decks.length];
  try {
    const S = newGame({ cards, effects, abilities, decks: [expand(a), expand(b)], seed: g + 1 });
    while (S.phase !== 'over' && S.turn < 200) playTurn(S, { burnUnsupported: true });
    if (S.phase === 'over' && S.log.filter(e => e.e === 'end').length !== 1) throw new Error('끝 기록이 1개가 아님');
    for (const e of S.log) if (e.e in fx) fx[e.e]++;
    turns += S.turn; why[S.log.at(-1).why || 'limit'] = (why[S.log.at(-1).why || 'limit'] || 0) + 1;
    wins[S.winner === -1 ? 2 : S.winner ?? 2]++;
  } catch (e) { err++; if (err < 4) console.log('오류', g, e.message); }
}
console.log({ 판: N, 평균턴: (turns / N).toFixed(1), 끝난이유: why, 오류: err, 승: wins, 효과실행: fx.effect, 기술발동: fx.skill, 효과건너뜀: fx.skip, 섀도우: fx.shadow, 히어로: fx.hero, 히어로카운터: fx.heroPoint });
