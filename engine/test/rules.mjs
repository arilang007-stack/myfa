// 확정 규칙 시험: node engine/test/rules.mjs
import { unitStats, coinDelta } from '../parse.js';
import { stat } from '../game.js';
let ok = 0, bad = 0;
const eq = (name, got, want) => { if (JSON.stringify(got) === JSON.stringify(want)) ok++; else { bad++; console.log('틀림', name, got, '≠', want); } };
// 콜티스 B/▼0/5: 백필드 3장이면 AP 3
eq('콜티스', unitStats({ st: 'B / ▼0 / 5', coin: '0 / 0 / 0' }, { B: 3, H: 4, F: 0, T: 1 }).base, { ap: 3, dp: 0, hp: 5 });
// 코인 공+2C1 / 0 / 체+C2: 1번 코인은 공·체, 2번은 체만
const u = { base: { ap: 3, dp: 0, hp: 2 }, sym: { ap: '', dp: '', hp: '' }, mods: [], dmg: 0,
  coin: unitStats({ st: '3 / 0 / 2', coin: '+2C1 / 0 / +C2' }, {}).coin };
eq('코인 앞뒤', [stat(u, 'ap', [1, 0]), stat(u, 'hp', [1, 0])], [5, 3]);
eq('코인 뒤앞', [stat(u, 'ap', [0, 1]), stat(u, 'hp', [0, 1])], [3, 3]);
// 슬라임 xC2: 앞면 0이면 0
eq('곱하기 0', coinDelta(2, { op: 'x', per: 1, n: 2 }, [0, 0]), 0);
eq('덮어쓰기', coinDelta(9, { op: '=', per: 3, n: 5 }, [1, 1, 0, 0, 0]), 6);
// ▲ AP는 -코인으로 내려가지 않음
const v = { ...u, sym: { ap: '▲', dp: '', hp: '' }, coin: { ap: { op: '-', per: 1, n: 1 }, dp: null, hp: null } };
eq('▲', stat(v, 'ap', [1]), 3);
console.log(`규칙 시험 ${ok}개 통과, ${bad}개 틀림`);
