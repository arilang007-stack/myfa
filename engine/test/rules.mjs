// 확정 규칙 시험: node engine/test/rules.mjs
import { unitStats, coinDelta } from '../parse.js';
import { stat, newGame, legalActions, act, canEquip } from '../game.js';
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
// ---------- 2단계: 마법·아이템·인첸트 흐름 ----------
const T = {
  L: { n: '땅', t: 'L', lp: 1, prod: { a: { 암흑: 1 }, t: 1 } },
  U: { n: '유닛', t: 'U', lv: 1, st: '1 / 0 / 9', coin: '0 / 0 / 0', up: 0, cost: { a: {}, t: 1 } },
  V: { n: '막이', t: 'U', lv: 1, st: '0 / 0 / 9', coin: '0 / 0 / 0', up: 0, cost: { a: {}, t: 1 } },
  K: { n: '약골', t: 'U', lv: 1, st: '0 / 0 / 1', coin: '0 / 0 / 0', up: 0, cost: { a: {}, t: 1 } },
  A2: { n: '공2', t: 'M', lv: 2, tm: '공격', cost: { a: {}, t: 1 } }, A3: { n: '공3', t: 'M', lv: 3, tm: '공격', cost: { a: {}, t: 1 } },
  D2: { n: '방2', t: 'M', lv: 2, tm: '방어', cost: { a: {}, t: 1 } },
  I: { n: '칼', t: 'I', lv: 1, cost: { a: {}, t: 1 } },
  E1: { n: '적칸1공격', t: 'E', lv: 1, tm: '공격', side: 'foe', slot: 0, keep: '2', up: 1, cost: { a: {}, t: 1 } },
  E2: { n: '내칸2공방', t: 'E', lv: 1, tm: '공방', side: 'own', slot: 1, keep: '3', up: 0, cost: { a: {}, t: 1 } },
  E3: { n: '내칸2공방b', t: 'E', lv: 1, tm: '공방', side: 'own', slot: 1, keep: '1', up: 0, cost: { a: {}, t: 1 } },
};
let k = 900;
const card = id => ({ id, k: k++ });
function setup(h0 = [], h1 = []) {
  const S = newGame({ cards: T, decks: [Array(40).fill('L'), Array(40).fill('L')], seed: 7 });
  S.attacker = 0; S.phase = 'atk';
  S.players.forEach((P, i) => { P.hand = (i ? h1 : h0).map(card); P.soul = { a: {}, t: 9 }; P.life = 50; P.back = [card('L'), card('L')]; });
  return S;
}
const put = (S, p, id, slot) => { const P = S.players[p]; P.hand.push(card(id)); act(S, { t: S.cards[id].t === 'U' ? 'summon' : 'magic', h: P.hand.length - 1, slot }); };
const fired = S => S.log.filter(e => e.e === 'magic').map(e => `${e.p}:${T[e.id].n}`);
// 마법은 지금 턴과 맞는 것만 놓음
{ const S = setup(['D2', 'A2']); const L = legalActions(S).filter(a => a.t === 'magic');
  eq('공격턴엔 방어 마법 못 놓음', [...new Set(L.map(a => S.cards[S.players[0].hand[a.h].id].n))], ['공2']); }
// 동시 발동: 낮은 레벨 먼저, 같으면 공격 먼저
for (const [a, want] of [['A3', ['1:방2', '0:공3']], ['A2', ['0:공2', '1:방2']]]) {
  const S = setup(); put(S, 0, a, 0); act(S, { t: 'ready' }); put(S, 1, 'D2', 0); act(S, { t: 'ready' });
  eq('동시 발동 ' + a, fired(S), want);
  eq('발동 후 소각장 ' + a, [S.players[0].grave.length, S.players[1].grave.length, S.players[0].field[0], S.players[1].field[0]], [1, 1, null, null]);
}
// 유닛과 방어 마법이 만나면 마법 먼저, 그다음 방어 유닛과 전투
{ const S = setup(); put(S, 0, 'U', 0); act(S, { t: 'ready' }); put(S, 1, 'D2', 0); put(S, 1, 'V', 1); act(S, { t: 'ready' });
  const ev = S.log.filter(e => ['magic', 'coin', 'direct'].includes(e.e)).map(e => e.e);
  eq('마법 먼저 → 다음 카드와 전투', ev, ['magic', 'coin']); }
// 아이템: 내 유닛에만, 1개, 유닛이 죽으면 같이 소각장
{ const S = setup(['I', 'I']); put(S, 0, 'K', 2); act(S, { t: 'ready' }); put(S, 1, 'V', 0); S.players[1].field[0].base.ap = 5;   // V가 다음에 공격해서 K를 죽이게
  S.phase = 'atk';                                           // 다시 0번 준비 차례로 (아이템 장착)
  eq('아이템은 내 유닛 칸에만', legalActions(S).filter(a => a.t === 'item').map(a => a.slot), [2, 2]);
  act(S, { t: 'item', h: 0, slot: 2 });
  eq('유닛당 1개', legalActions(S).filter(a => a.t === 'item').length, 0);
  S.attacker = 1; act(S, { t: 'ready' }); act(S, { t: 'ready' });
  eq('유닛 파괴 시 아이템도 소각장', S.players[0].grave.map(c => T[c.id].n), ['약골', '칼']); }
// 인첸트: 편·칸 고정, 맨 위만 발동, 턴 시작 유지비, 유지턴
{ const S = setup(['E1', 'E2', 'E3']);
  act(S, { t: 'enchant', h: 0 }); act(S, { t: 'enchant', h: 0 }); act(S, { t: 'enchant', h: 0 });
  eq('편 적 칸1 → 상대 1번 칸', [S.players[1].ench[0].length, S.players[0].ench[1].length], [1, 2]);
  act(S, { t: 'ready' }); act(S, { t: 'ready' });                    // 1턴 배틀: 내 공격턴
  const t1 = S.log.filter(e => e.e === 'enchant').map(e => T[e.id].n);
  eq('1턴: 맨 위(E3)만, 상대 필드 공격 인첸트는 상대 방어턴이라 안 함', t1, ['내칸2공방b']);
  eq('E3 유지턴 1 → 1턴 끝 소각, E2가 맨 위', [S.players[0].ench[1].map(e => T[e.card.id].n), S.players[0].grave.map(c => T[c.id].n)], [['내칸2공방'], ['내칸2공방b']]);
  // 2턴: 상대 공격턴 → 상대 필드의 E1 발동 차례. 깐 사람(0)이 턴 시작에 무소울 1 지불
  eq('2턴 시작 유지비 지불', S.log.filter(e => e.e === 'enchantUpkeep').map(e => [e.p, e.paid]), [[0, true]]);
  S.players[0].field = S.players[0].field.map(() => null); S.players[1].field = S.players[1].field.map(() => null);
  act(S, { t: 'ready' }); act(S, { t: 'ready' });
  const t2 = S.log.filter(e => e.e === 'enchant').slice(1).map(e => T[e.id].n);
  eq('2턴: E1·E2 발동', t2.sort(), ['내칸2공방', '적칸1공격'].sort());
  eq('E1 유지턴 2 → 2턴 끝 소각(깐 사람 소각장)', [S.players[1].ench[0].length, S.players[0].grave.length], [0, 2]); }
// 유지비 못 내면 그 배틀 작동 안 함, 파괴 안 됨
{ const S = setup(['E1']); act(S, { t: 'enchant', h: 0 }); S.players[0].back = [];
  for (let i = 0; i < 4; i++) act(S, { t: 'ready' });
  eq('못 냄 → 작동 안 함', S.log.filter(e => /^enchant(Idle|Upkeep)?$/.test(e.e)).map(e => e.e), ['enchantUpkeep', 'enchantIdle']);
  eq('파괴 안 되고 유지턴만 줄어 소각', S.log.filter(e => e.e === 'enchantEnd').length, 1); }

// 아이템 장착 계열: 같은 계열끼리, 만능은 모두, 둘 겹친 카드는 하나라도 맞으면
eq('계열 같음', canEquip({ eq: ['장비'] }, { eq: ['장비'] }), true);
eq('계열 다름', canEquip({ eq: ['장비'] }, { eq: ['야수'] }), false);
eq('만능 유닛', canEquip({ eq: ['만능'] }, { eq: ['마법'] }), true);
eq('만능 아이템', canEquip({ eq: ['야수'] }, { eq: ['만능'] }), true);
eq('겹친 계열', canEquip({ eq: ['장비', '마법'] }, { eq: ['마법'] }), true);
// ---------- 3-1단계: 기본 효과 ----------
{
  const FX = {
    A2: [['activated', '', 'enemy_field_unit_1', 'deal_damage', 'damage=9;order=HP', 'instant', 'X1']],
    A3: [['activated', '', 'all_enemies', 'modify_stats', 'ap=-1', 'n_turns:2', 'X2'], ['activated', '', 'enemy_field_unit_2', 'deal_damage', 'damage=4;order=DP→HP', 'instant', 'X3']],
    I: [['passive', '', 'equipped_unit', 'modify_stats', 'ap=+2;hp=+1', 'while_equipped', 'X4'], ['passive', '', 'equipped_unit', 'set_stats', 'dp=5', 'while_equipped', 'X5']],
    D2: [['activated', '', 'enemy_field_unit_1', 'destroy', '', 'instant', 'X6'], ['activated', '?조건', 'all_enemies', 'destroy', '', 'instant', 'X7']],
  };
  const T2 = { ...T, S1: { n: '별', t: 'U', lv: 1, st: '0 / 3 / ★4', coin: '0 / 0 / 0', up: 0, cost: { a: {}, t: 1 } } };
  const mk = () => { const S = setup(); S.cards = T2; S.effects = FX; return S; };
  const hp = (S, p, s) => { const u = S.players[p].field[s]; return u && [u.base.hp - u.dmg, u.mods.length]; };
  // 마법 HP 피해 9: 적 1번 유닛(체 9) 파괴, 그다음 2번 유닛 K가 막음
  { const S = mk(); put(S, 0, 'A2', 0); act(S, { t: 'ready' }); put(S, 1, 'V', 0); act(S, { t: 'ready' });
    eq('마법 HP 데미지로 파괴', [S.players[1].field[0], S.log.filter(e => e.e === 'destroy').map(e => e.why)], [null, ['effect']]); }
  // 전체 AP-1 2턴 + 2번 유닛 방체 단계별 4 (DP3 → DP 3 깎고 HP 1)
  { const S = mk(); put(S, 0, 'A3', 0); act(S, { t: 'ready' }); put(S, 1, 'K', 0); put(S, 1, 'S1', 1); act(S, { t: 'ready' });
    const u = S.players[1].field[1];
    eq('방체 단계별: ★HP는 줄지 않음, 유닛 남음', [!!u, u && u.mods.length], [true, 1]);
    eq('2턴 디버프는 다음 턴에도 남음', u && u.mods[0].turns, 1); }
  // 아이템 장착: AP+2 HP+1, DP=5 고정
  { const S = setup(['I']); S.cards = T2; S.effects = FX; put(S, 0, 'U', 0); act(S, { t: 'item', h: 0, slot: 0 });
    const u = S.players[0].field[0];
    eq('아이템 수치', ['ap', 'dp', 'hp'].map(k => stat(u, k)), [3, 5, 10]); }
  // 파괴 / ★HP 유닛은 파괴 안 됨 / 조건 있는 행은 건너뜀
  for (const [who, alive] of [['K', false], ['S1', true]]) {
    const S = mk(); put(S, 0, 'U', 0); act(S, { t: 'ready' }); put(S, 1, 'D2', 0); put(S, 1, who, 1); act(S, { t: 'ready' });
    eq('파괴 ' + who, !!S.players[0].field[0], false);
    eq('조건 행 건너뜀 ' + who, S.log.filter(e => e.e === 'skip').map(e => e.why), ['condition']);
  }
}
console.log(`규칙 시험 ${ok}개 통과, ${bad}개 틀림`);
