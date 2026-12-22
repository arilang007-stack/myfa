// 핸드 카드에 저장한 값(아이템·상태·기호·다음 소울)이 적용되는지: node engine/test/hand_extras.mjs
import fs from 'fs';
import { newGame, legalActions, act, hooks, stat } from '../game.js';
const rd = f => JSON.parse(fs.readFileSync(new URL('../data/' + f, import.meta.url)));
const cards = rd('cards.json'), effects = rd('effects.json'), abilities = rd('abilities.json');
let ok = 0, bad = 0;
const eq = (name, got, want) => { if (JSON.stringify(got) === JSON.stringify(want)) ok++; else { bad++; console.log('틀림', name, got, '≠', want); } };
const T = { L: { n: '땅', t: 'L', lp: 1, prod: { a: {}, t: 1 } }, U: { n: '유닛', t: 'U', lv: 1, st: '3 / 0 / 5', coin: '0 / 0 / 0', up: 0, cost: { a: {}, t: 0 } }, I: { n: '장비', t: 'I', lv: 1, cost: { a: {}, t: 0 }, eq: ['만능'] } };
const setup = () => newGame({ cards: { ...cards, ...T }, effects, abilities, decks: [Array(40).fill('L'), Array(40).fill('L')], seed: 3 });
{ // 직접 소환: 상태·아이템·기호·유지비 증감
  const S = setup(), P = S.players[S.attacker ?? 0];
  P.hand = Array(6).fill(null);
  P.hand[0] = { id: 'U', k: 999, hst: [{ name: '데스', turns: 2 }], gear: 'I', hsym: { ap: '▲' }, hup: 2, hset: { hp: 7 }, hadd: { ap: -1 } };
  const a = legalActions(S).find(a => a.t === 'summon' && a.h === 0);
  eq('소환 가능', !!a, true);
  act(S, a);
  const u = P.field.find(u => u?.card.k === 999);
  eq('상태', u?.st?.map(s => s.name), ['데스']);
  eq('아이템', u?.item?.id, 'I');
  eq('기호·유지비', [u?.sym.ap, u?.upd], ['▲', 2]);
  eq('기본치', [u?.base.ap, u?.base.hp], [2, 7]);
}
{ // 그 턴만 바꾼 코인·소울 지불 면제 표시
  const S = setup(), H = hooks(S);
  H.summon(S.players[0], 'U', 0, {});
  const u = S.players[0].field[0];
  H.handExtras(u, { id: 'U', k: 1, gear: 'I' });
  eq('필드 유닛에 저장 아이템', u.item?.id, 'I');
  eq('AP', stat(u, 'ap'), 3);
}
console.log(`핸드 저장값 시험 ${ok}개 통과, ${bad}개 틀림`);
if (bad) process.exitCode = 1;
