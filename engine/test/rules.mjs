// 확정 규칙 시험: node engine/test/rules.mjs
import { unitStats, coinDelta } from '../parse.js';
import fs from 'fs';
import { stat, newGame as newGame0, legalActions, act, canEquip, fxTransform } from '../game.js';
// 이 시험들은 칸을 띄워 놓고 확인하므로 당겨짐을 끔. 당겨짐은 맨 끝 시험에서 따로 봄
const newGame = o => newGame0({ ...o, options: { fixed: true, ...(o.options || {}) } });
import { synergy, initCards, parseCond, supported, runEffects, heroPoint, symOf, customApi, skillRows } from '../effects.js';
import { handAdd, handCount, handCards } from '../hand.js';
import { CUSTOM } from '../custom.js';
const synergyCheck = S => synergy(S, null);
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
  S.players.forEach((P, i) => { P.hand = Array(6).fill(null); (i ? h1 : h0).forEach((id, j) => { P.hand[j] = card(id); }); P.soul = { a: {}, t: 9 }; P.life = 50; P.back = [card('L'), card('L')]; });
  return S;
}
const put = (S, p, id, slot) => { const P = S.players[p], h = handAdd(P, card(id)); act(S, { t: S.cards[id].t === 'U' ? 'summon' : 'magic', h, slot }); };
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
  act(S, { t: 'enchant', h: 0 }); act(S, { t: 'enchant', h: 1 }); act(S, { t: 'enchant', h: 2 });   // 칸 고정: 낸 칸만 빔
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
  eq('E1(공격용) 방어턴엔 안 줄어 2턴 끝에 1턴 남음', S.players[1].ench[0].map(e => e.keep), [1]);
  for (let i = 0; i < 4; i++) { S.players[0].field = S.players[0].field.map(() => null); S.players[1].field = S.players[1].field.map(() => null); act(S, { t: 'ready' }); }
  eq('E1 두 번째 발동 턴 끝에 소각(깐 사람 소각장)', [S.players[1].ench[0].length, S.players[0].grave.some(c => c.id === 'E1')], [0, true]); }
// 유지비 못 내면 그 배틀 작동 안 함, 파괴 안 됨
{ const S = setup(['E1']); act(S, { t: 'enchant', h: 0 }); S.players[0].back = [];
  for (let i = 0; i < 4; i++) act(S, { t: 'ready' });
  eq('못 냄 → 작동 안 함', S.log.filter(e => /^enchant(Idle|Upkeep)?$/.test(e.e)).map(e => e.e), ['enchantUpkeep', 'enchantIdle']);
  eq('파괴 안 되고 유지턴만 줄어듦', S.players[1].ench[0].map(e => e.keep), [1]);
  for (let i = 0; i < 4; i++) act(S, { t: 'ready' });
  eq('유지턴 다 되면 소각', S.log.filter(e => e.e === 'enchantEnd').length, 1); }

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

// ---------- 3-2단계: 전투 중 특수기술 ----------
{
  let n = 0;
  // 공격 유닛(0번 플레이어 1번 칸) vs 방어 유닛(1번 플레이어 1번 칸) 한 번 싸움. 코인 없음(rate로 조절)
  function duel(a, d, { rate = 0.5, item = null, turn } = {}) {
    const ia = 'SA' + n, id = 'SD' + n, ii = 'SI' + n; n++;
    const U = (st, lv = 1, extra = {}) => ({ n: st, t: 'U', lv, st, coin: extra.coin || '0 / 0 / 0', up: 0, cost: { a: {}, t: 1 }, sk: extra.sk, eq: extra.eq });
    const S = setup();
    S.cards = { ...T, [ia]: U(a.st, a.lv, a), [id]: U(d.st, d.lv, d), [ii]: { n: '템', t: 'I', lv: 1, cost: { a: {}, t: 1 } } };
    S.effects = { [ia]: a.fx || [], [id]: d.fx || [], [ii]: item || [] };
    S.opt.coinRate = rate; if (turn) S.turn = turn;
    put(S, 0, ia, 0);
    if (item) { const h = handAdd(S.players[0], card(ii)); act(S, { t: 'item', h, slot: 0 }); }
    const A = S.players[0].field[0];
    act(S, { t: 'ready' }); put(S, 1, id, 0); const D = S.players[1].field[0];
    S.players.forEach(P => { P.back = []; });                         // 배틀 뒤 턴이 넘어가도 시험이 끝까지 가게
    act(S, { t: 'ready' });
    return { S, A, D, hits: S.log.filter(e => e.e === 'hit').map(e => [e.kind, e.dmg]), alive: [S.players[0].field[0] === A, S.players[1].field[0] === D] };
  }
  const row = (trig, cond, tgt, op, val, dur, flags = '') => [trig, cond, tgt, op, val, dur, 'T' + trig, flags];
  // 시험 뒤 상태는 소울코스트로 원상복구되므로 log와 직후 값으로 확인
  const live = (S, P, u, k) => (S.players[P].field[u.slot] === u ? stat(u, k) : null);

  // 흡혈: 3 데미지 → 자신 HP +2(올림). 반격 1 맞고 살아남음
  { const r = duel({ st: '3 / 0 / 2', fx: [row('on_attack', 'AP1 이상', 'self', 'modify_stats', 'hp=+(상대에게 준 HP 데미지의 50% 올림)', 'this_attack')] }, { st: '1 / 0 / 9' });
    eq('흡혈: 데미지 3, 반격 1', r.hits, [['attack', 3], ['counter', 1]]);
    eq('흡혈 HP 회복으로 생존', r.alive, [true, true]); }
  // 기본룰 ③: AP 0이면 상대에게 효과 없음 / AP 1 이상이면 약화
  for (const [ap, want] of [[0, [1, 1]], [1, [0, 0]]]) {
    const r = duel({ st: `${ap} / 0 / 9`, fx: [row('on_attack', '', 'opponent', 'modify_stats', 'ap=-1;dp=-1', 'n_turns:1')] }, { st: '1 / 1 / 9' });
    eq('약화공격 AP ' + ap, [r.S.log.find(e => e.e === 'hit' && e.kind === 'counter').dmg, r.S.log.filter(e => e.e === 'skill').length], [want[0], want[0] ? 0 : 1]); }
  // 기본룰 ⑤: 코인 던진 뒤 적용 → 상대 AP +3C1 앞면이어도 석화 AP=0 (반격 0)
  { const r = duel({ st: '1 / 0 / 9', fx: [row('on_attack', '', 'opponent', 'set_stats', 'ap=0', 'n_turns:1')] }, { st: '2 / 5 / 9', coin: '+3C1 / 0 / 0' }, { rate: 1 });
    eq('석화는 코인 뒤', r.hits, [['attack', 0], ['counter', 0]]); }
  // 방어무시 / 관통(방체 단계별) / 방어이용
  { const r = duel({ st: '4 / 0 / 9', fx: [row('on_attack', '', 'opponent', 'ignore_dp', 'HP 직접 공격', 'this_attack')] }, { st: '0 / 3 / 9' });
    eq('방어무시', r.hits[0], ['attack', 4]); }
  { const r = duel({ st: '4 / 0 / 9', fx: [row('on_attack', 'AP ≥ 1', 'opponent', 'pierce_dp', '', 'this_attack')] }, { st: '0 / 3 / 9' });
    eq('관통: DP 3 깎고 HP 1', [r.hits[0], r.S.log.filter(e => e.e === 'hit')[0].atk], [['attack', 1], 4]); }
  { const r = duel({ st: '2 / 0 / 9', fx: [row('on_attack', 'AP 1 이상 공격', 'self', 'set_attack_power', 'attack_power=자신 AP+상대 DP', 'this_attack')] }, { st: '0 / 3 / 9' });
    eq('방어이용: AP+DP로 HP 직접', r.hits[0], ['attack', 5]); }
  // 묶음 61: 일반 방어력 무시 규칙의 공백 표기와 AP=0 확인
  for(const label of ['HP 직접공격','HP직접공격','DP 무시 후 HP 직접공격']) {
    const fx=[row('on_attack','','opponent','ignore_dp',label,'this_attack')];
    const r=duel({st:'4 / 0 / 9',fx},{st:'0 / 8 / 9'});
    eq('61 방어 무시 '+label,r.hits[0],['attack',4]);
    eq('61 공격력 0 '+label,duel({st:'0 / 0 / 9',fx},{st:'0 / 8 / 9'}).hits[0],['attack',0]);
  }
  // 용맹(추가데미지 +1)은 상대 레벨이 같거나 높을 때만
  for (const [lv, want] of [[1, 3], [2, 3], [0, 2]]) {
    const r = duel({ st: '2 / 0 / 9', lv: 1, fx: [row('on_attack', '상대 레벨 ≥ 자신 레벨', 'self', 'add_bonus_damage', 'damage=+1', 'this_attack')] }, { st: '0 / 0 / 9', lv });
    eq('용맹 상대 레벨 ' + lv, r.hits[0][1], want); }
  // 추가데미지는 AP 0이어도 0(+N)
  { const r = duel({ st: '0 / 0 / 9', fx: [row('on_attack', '', 'self', 'add_bonus_damage', 'damage=+2', 'this_attack')] }, { st: '0 / 0 / 9' });
    eq('0(+2)', r.hits[0][1], 2); }
  // 장거리: HP 데미지를 주면 반격 없음, 못 주면 반격
  for (const [dp, want] of [[0, 1], [5, 2]]) {
    const r = duel({ st: '2 / 0 / 9', fx: [row('on_attack', '상대에게 데미지를 줌', 'opponent', 'no_counterattack', '반격받지 않음', 'this_attack')] }, { st: '1 / ' + dp + ' / 9' });
    eq('장거리 DP ' + dp, r.hits.length, want); }
  // 반격도 공격(12-18): 방어 유닛의 흡혈이 반격 때 발동, 공격 유닛의 방어기술(받는 데미지 -1)도 발동
  { const r = duel({ st: '1 / 0 / 9', fx: [row('on_defend', '방어시', 'self', 'reduce_damage_taken', '1', 'this_attack')] },
                   { st: '4 / 0 / 2', fx: [row('on_attack', 'AP1 이상', 'self', 'modify_stats', 'hp=+(상대에게 준 HP 데미지의 50% 올림)', 'this_attack')] });
    eq('반격: 받는 데미지 -1', r.hits, [['attack', 1], ['counter', 3]]);
    eq('반격 흡혈 기록', r.S.log.filter(e => e.e === 'skill' && e.p === 1).length, 1); }
  // 기술봉쇄: 상대 방어기술(받는 데미지 -2)이 먼저 봉쇄됨
  { const r = duel({ st: '3 / 0 / 9', fx: [row('on_attack', 'AP 1 이상', 'opponent', 'replace_skill', 'skill=일반공격', 'n_turns:1')] },
                   { st: '0 / 0 / 9', fx: [row('on_defend', '방어시', 'self', 'reduce_damage_taken', '2', 'this_attack')] });
    eq('기술봉쇄 → 감소 없음', r.hits[0], ['attack', 3]); }
  // 조롱(12-18): AP5로 AP10·HP10 공격 → HP 1, AP 14로 반격
  { const fx = [row('on_attack', 'AP 1 이상', 'opponent', 'set_stats', 'hp=1', 'n_turns:1', 'P'), row('on_attack', 'AP 1 이상', 'opponent', 'modify_stats', 'ap=+(감소한 HP)', 'n_turns:1', 'P')];
    const r = duel({ st: '5 / 0 / 20', fx }, { st: '10 / 0 / 10' });
    eq('조롱 반격 14', r.hits, [['attack', 5], ['counter', 14]]); }
  // ---------- 3-9: 전투 조건·값 긴 꼬리 ----------
  // 수식 값: 상대 AP를 내 AP의 절반(올림)만큼 깎고 그 수치만큼 내 AP에 더함 (AP5 → 상대 AP 4→1, 내 AP 5→8)
  { const r = duel({ st: '5 / 0 / 20', fx: [row('on_attack', '', 'opponent', 'modify_stats', 'ap=-(자신 AP/2, 올림)', 'n_turns:1'), row('on_attack', '', 'self', 'modify_stats', 'ap=+(감소한 적 AP 수치)', 'this_attack')] }, { st: '4 / 0 / 20' });
    eq('AP 절반 흡수: 내 AP 8로 공격, 상대 AP 1로 반격', r.hits, [['attack', 8], ['counter', 1]]); }
  { const r = duel({ st: '2 / 3 / 9', fx: [row('on_attack', 'AP ≥ 1', 'self', 'add_bonus_damage', 'damage=+(자신 DP-상대 DP);filter=피해량 가산', 'this_attack')] }, { st: '0 / 0 / 9' });
    eq('추가 데미지 = 자신 DP − 상대 DP (2+3)', r.hits[0][1], 5); }
  // 자신 파괴시 나를 파괴한 상대도 함께 파괴
  { const r = duel({ st: '5 / 0 / 9' }, { st: '0 / 0 / 2', fx: [row('on_destroy', '', 'opponent', 'destroy', '상대 유닛 함께 파괴', 'instant')] });
    eq('함께 파괴', r.alive, [false, false]); }
  // 대상 고르기: "자신과 같은 소속; 자신 제외" → 같은 소속 아군 1명만(자기 자신과 다른 소속은 빠짐)
  { const U9 = (n, aff, fx) => ({ n, t: 'U', lv: 1, aff, st: '2 / 0 / 9', coin: '0 / 0 / 0', up: 0, cost: { a: {}, t: 1 } });
    const S = setup(); S.cards = { ...T, QA: U9('가', '케이', 0), QB: U9('나', '케이'), QC: U9('다', '제트'), QF: U9('적', '없음') };
    S.effects = { QA: [row('on_attack', 'AP 1이상; 자신과 같은 소속; 자신 제외', 'all_allies', 'modify_stats', 'ap=+1;hp=+1', 'n_turns:1')] };
    initCards(S.cards, S.effects);
    put(S, 0, 'QA', 0); put(S, 0, 'QB', 1); put(S, 0, 'QC', 2); act(S, { t: 'ready' }); put(S, 1, 'QF', 0); S.players.forEach(P => { P.back = []; }); act(S, { t: 'ready' });
    eq('같은 소속 아군에게만(자신 제외) 1명', S.log.filter(e => e.e === 'skill').map(e => e.n), [1]); }
  // 조건·값이 읽히는지 (지원 범위 집계용)
  eq('히어로 포인트 조건', supported(row('on_defend', '블랙랜드 히어로포인트≥2', 'own_player', 'modify_hero_point', 'hero=블랙랜드 히어로포인트;count=-2', 'instant'), 'U'), true);
  eq('상태 이름만 적힌 값', supported(row('on_attack', 'AP1 이상', 'opponent', 'apply_status', '중급 중독', 'n_turns:3'), 'U'), true);
  eq('무소울 수 공격력', supported(row('on_attack', 'AP ≥ 1', 'self', 'set_attack_power', 'attack_power=자신 AP+상대 유닛 무소울 수', 'this_attack'), 'U'), true);
  eq('모르는 수식은 안 함', supported(row('on_attack', 'AP ≥ 1', 'self', 'modify_stats', 'ap=+(AP·HP 증가 수치)', 'this_attack'), 'U'), 'value');
  eq('대상 고르기 조건은 전체 대상일 때만', supported(row('on_attack', '자신과 같은 소속', 'self', 'modify_stats', 'ap=+1', 'n_turns:1'), 'U'), 'condition');

  // 3-23: 묶음 5 = 플레임뱀프·카운트(준 HP 데미지 절반 올림만큼 HP 회복)·광분의열매·광신도·블러드곡스(광분류)·설원경비대장(턴 1의 자리)·머슈르멘트(줄어든 DP+1만큼 HP)
  { const heal = v => duel({ st: '3 / 0 / 3', fx: [row('on_attack', 'AP ≥ 1', 'self', 'modify_stats', v, 'this_attack')] }, { st: '4 / 0 / 20' });
    eq('플레임뱀프: 3 피해 → HP +2 → HP 5로 반격 4를 버팀', heal('hp=+ceil(상대에게 준 HP 데미지×50%)').alive[0], true);
    eq('카운트: 같은 효과(준 HP 데미지의 50% 올림)', heal('hp=+(준 HP 데미지의 50%(올림))').alive[0], true);
    eq('회복 없으면 반격 4에 HP 3이 죽음(대조)', duel({ st: '3 / 0 / 3' }, { st: '4 / 0 / 20' }).alive[0], false); }
  { const fr = [row('on_attack', '', 'self', 'set_stats', 'hp=1', 'this_attack')];
    eq('광분의열매: HP 4→1(3 감소) → 추가 데미지 3 → 2+3=5', duel({ st: '2 / 0 / 4', fx: [...fr, row('on_attack', '', 'self', 'add_bonus_damage', 'damage=+(자신의 감소한 HP)', 'this_attack')] }, { st: '0 / 0 / 20' }).hits[0][1], 5);
    eq('광신도: 줄어든 HP 3만큼 AP 증가 → 5', duel({ st: '2 / 0 / 4', fx: [...fr, row('on_attack', '', 'self', 'modify_stats', 'ap=+(HP 감소량)', 'this_attack')] }, { st: '0 / 0 / 20' }).hits[0][1], 5);
    eq('블러드곡스: 한 줄로 HP=1 + 줄어든 3만큼 추가 데미지 → 5', duel({ st: '2 / 0 / 4', fx: [row('on_attack', '', 'self', 'set_stats', 'hp=1;filter=감소한 HP만큼 추가 피해', 'this_attack')] }, { st: '0 / 0 / 20' }).hits[0][1], 5); }
  eq('설원경비대장: 턴 13 → 1의 자리 3만큼 추가 데미지 → 2+3=5', duel({ st: '2 / 0 / 9', fx: [row('on_attack', 'AP ≥ 1', 'self', 'add_bonus_damage', 'damage=+(현재 Turn의 1의 자리 수);filter=피해량 가산', 'this_attack')] }, { st: '0 / 0 / 20' }, { turn: 13 }).hits[0][1], 5);
  { const mush = st => duel({ st, fx: [row('on_attack', 'AP 1 이상 공격, 자신의 DP가 0이 아님', 'self', 'set_stats', 'dp=0', 'this_attack'), row('on_attack', 'AP 1 이상 공격, 자신의 DP가 0이 아님', 'self', 'modify_stats', 'hp=+(감소한 DP+1)', 'this_attack')] }, { st: '4 / 0 / 20' });
    eq('머슈르멘트: DP 3→0(3 감소) → HP +4 → 반격 4를 버팀', mush('2 / 3 / 3').alive[0], true);
    eq('머슈르멘트: 원래 DP가 0이면 발동 안 함 → 반격 4에 죽음', mush('2 / 0 / 3').alive[0], false); }
  // 3-23: 묶음 6 = 혼돈의검(공격시 AP↔HP 교환)
  eq('혼돈의검: AP 2 / HP 6 → 교환으로 AP 6로 때림', duel({ st: '2 / 0 / 6', fx: [row('on_attack', 'AP ≥ 1', 'self', 'swap_stats', 'ap<->hp', 'this_attack')] }, { st: '0 / 0 / 20' }).hits[0][1], 6);
  // 광분: HP=1, 감소한 HP만큼 추가데미지
  { const r = duel({ st: '2 / 0 / 4', fx: [row('on_attack', '', 'self', 'set_stats', 'hp=1', 'this_attack'), row('on_attack', '', 'self', 'add_bonus_damage', 'damage=+(감소한 HP만큼 추가 데미지);filter=피해량 가산', 'this_attack')] }, { st: '0 / 0 / 9' });
    eq('광분 2(+3)', r.hits[0][1], 5); }
  // 아이템에 공격기술이 있으면 유닛 기술 대신 (기본룰 ②)
  { const r = duel({ st: '3 / 0 / 9', fx: [row('on_attack', '', 'self', 'add_bonus_damage', 'damage=+5', 'this_attack')] }, { st: '0 / 0 / 20' },
                   { item: [row('on_attack', '', 'opponent', 'ignore_dp', '', 'this_attack')] });
    eq('아이템 기술이 대체', r.hits[0][1], 3); }
  // 이번 전투만(this_attack) AP 변화는 전투 뒤 사라짐 / 처치 기술(적 1 파괴시)
  { const r = duel({ st: '3 / 0 / 5', fx: [row('on_attack', '', 'self', 'modify_stats', 'ap=+2', 'this_attack'), row('on_kill', '적 1 파괴시', 'self', 'modify_stats', 'hp=+2', 'n_turns:1')] }, { st: '0 / 0 / 4' });
    eq('처치 기술 발동', r.S.log.filter(e => e.e === 'skill').map(e => e.op), ['modify_stats', 'modify_stats']);
  }
  // 전투 중 변화는 배틀 동안 유지(12-18 사용자): 방어 유닛이 공격받을 때마다 AP+1 → 두 번째 반격은 AP 3
  { const S = setup(); const id = 'SDX', ia = 'SAX';
    S.cards = { ...T, [ia]: { n: 'a', t: 'U', lv: 1, st: '0 / 0 / 9', coin: '0 / 0 / 0', up: 0, cost: { a: {}, t: 1 } },
                [id]: { n: 'd', t: 'U', lv: 1, st: '1 / 0 / 20', coin: '0 / 0 / 0', up: 0, cost: { a: {}, t: 1 } } };
    S.effects = { [id]: [row('on_defend', '방어시', 'self', 'modify_stats', 'ap=+1', 'this_attack')] };
    put(S, 0, ia, 0); put(S, 0, ia, 1); act(S, { t: 'ready' }); put(S, 1, id, 0); S.players.forEach(P => { P.back = []; }); act(S, { t: 'ready' });
    eq('배틀 동안 누적', S.log.filter(e => e.e === 'hit' && e.kind === 'counter').map(e => e.dmg), [2, 3]);
    eq('다음 턴 원상복구', S.players[1].field[0].mods.length, 0); }
  // 솔생성: 다음 턴 자기 속성 소울 +1
  { const S0 = duel({ st: '1 / 0 / 9', at: '불', fx: [row('on_attack', 'AP 1 이상', 'own_player', 'generate_soul', '자신 속성 소울 1', 'n_turns:1')] }, { st: '0 / 0 / 9' });
    eq('솔생성 기록', S0.S.log.filter(e => e.e === 'skill' && e.op === 'generate_soul').length, 1); }
}

// ---------- 3-3단계: 지형 비용·무지개·2차 강화·자신 파괴시·상성 ----------
{
  const real = JSON.parse(fs.readFileSync(new URL('../data/cards.json', import.meta.url)));
  eq('무지개 = 7속성 각 1', Object.keys(real.L00092.prod.a).length, 7);
  eq('독도: LP 0 + 무소울 3', [real.L00084.lp, real.L00084.cost], [0, { a: {}, t: 3 }]);
  eq('지하납골당: 암흑 1 + 전체 3', real.L00144.cost, { a: { 암흑: 1 }, t: 3 });
  // 소울 2면 독도를 못 놓고, 3이면 놓으면서 3을 냄
  for (const [t, ok] of [[2, false], [3, true]]) {
    const S = setup(); S.cards = { ...T, DOK: real.L00084 }; const P = S.players[0];
    P.hand = [card('DOK')]; P.soul = { a: {}, t }; P.lp = 0;
    const can = legalActions(S).some(a => a.t === 'terrain'); eq('독도 소울 ' + t, can, ok);
    if (can) { act(S, { t: 'terrain', h: 0 }); eq('독도 지불(놓은 턴 생성 1)', P.soul.t, 1); }
  }
  // 2차 강화: 소울코스트 때 다음 턴 소울에 그 속성 1 + 전체 1
  { const S = setup(); S.cards = { ...T, TW: { n: '이와', t: 'U', at: '암흑', lv: 1, st: '0 / 0 / 9', coin: '0 / 0 / 0', up: 0, cost: { a: {}, t: 1 } } };
    S.effects = { TW: [['turn_start', '2차 강화 카드가 필드에 있음', 'own_player', 'generate_soul', 'type=무소울;count=+1;when=next_turn', 'while_on_field', 'Y1', ''],
                       ['turn_start', '2차 강화 카드가 필드에 있음', 'own_player', 'generate_soul', 'type=자속성 유소울;count=+1;when=next_turn', 'while_on_field', 'Y1', '']] };
    put(S, 0, 'TW', 0); const P = S.players[0]; P.back = []; act(S, { t: 'ready' }); act(S, { t: 'ready' });
    eq('2차 강화 다음 턴 소울', [P.soul.a.암흑 || 0, P.soul.t], [1, 1]); }
  // 자신 파괴시: 아군 다음 유닛 AP/DP/HP +1 / 파괴시킨 상대도 파괴
  { const S = setup(); S.cards = { ...T,
      DY: { n: '희생', t: 'U', lv: 1, st: '0 / 0 / 1', coin: '0 / 0 / 0', up: 0, cost: { a: {}, t: 1 } },
      BK: { n: '복수', t: 'U', lv: 1, st: '0 / 0 / 1', coin: '0 / 0 / 0', up: 0, cost: { a: {}, t: 1 } } };
    S.effects = { DY: [['on_destroy', '자신 파괴시', 'next_ally_field_unit', 'modify_stats', 'ap=+1;dp=+1;hp=+1', 'n_turns:1', 'Y2', '']],
                  BK: [['on_destroy', '자신 파괴시', 'opponent', 'destroy', '자신을 파괴시킨 적군 유닛 1 파괴', 'instant', 'Y3', '']] };
    put(S, 0, 'U', 0); put(S, 0, 'U', 1); S.players[0].field[0].base.ap = 3; S.players[0].field[1].base.ap = 3; act(S, { t: 'ready' });
    put(S, 1, 'DY', 0); put(S, 1, 'BK', 1); put(S, 1, 'V', 2); S.players.forEach(P => { P.back = []; }); act(S, { t: 'ready' });
    const D = S.log.filter(e => e.e === 'destroy').map(e => [e.p, S.cards[e.id].n]);
    eq('자신 파괴시 발동 순서', D, [[1, '희생'], [1, '복수'], [0, '유닛']]);
    eq('다음 유닛 +1 기록', S.log.filter(e => e.e === 'skill' && e.eff === 'Y2').length, 1); }
  // 상성: 있던 유닛은 상대가 들어오는 즉시, 새로 들어온 유닛은 다음 턴부터
  { const S = setup(); S.cards = { ...T,
      SI: { n: '시온', t: 'U', lv: 1, st: '1 / 0 / 5', coin: '0 / 0 / 0', up: 0, cost: { a: {}, t: 1 } },
      SE: { n: '시엔', t: 'U', lv: 1, st: '1 / 0 / 5', coin: '+C1 / 0 / 0', up: 0, cost: { a: {}, t: 1 } } };
    const syn = (id, who, v) => [['passive', '상성카드=' + who, 'self', 'modify_stats', v, 'while_on_field', id, '', [[who, '']]]];
    S.effects = { SI: syn('Y4', '시엔', 'ap=+1;hp=+1'), SE: [...syn('Y5', '시온', 'ap=+2'), ['passive', '상성카드=시온', 'self', 'modify_coin', 'ap_coin=+1;coin_rate=+10%', 'while_on_field', 'Y5', '', [['시온', '']]]] };
    put(S, 0, 'SI', 0); const si = S.players[0].field[0];
    put(S, 0, 'SE', 1); const se = S.players[0].field[1];
    eq('있던 시온은 즉시', [stat(si, 'ap'), stat(si, 'hp')], [2, 6]);
    eq('새로 온 시엔은 아직', stat(se, 'ap'), 1);
    S.players.forEach(P => { P.back = []; }); act(S, { t: 'ready' }); act(S, { t: 'ready' });
    eq('다음 턴 시엔도', [stat(se, 'ap'), se.coinEff && se.coinEff.ap.n, se.synRate], [3, 2, 0.1]);
    S.players[0].field[0] = null; synergyCheck(S);
    eq('상대가 떠나면 끝', stat(se, 'ap'), 1); }
  // 상성: 준비 단계에 상대가 파괴돼도 그 배틀까지 남고, 배틀 뒤 사라짐
  { const S = setup(); S.cards = { ...T, SI: { n: '시온', t: 'U', lv: 1, st: '1 / 0 / 5', coin: '0 / 0 / 0', up: 0, cost: { a: {}, t: 1 } }, SE: { n: '시엔', t: 'U', lv: 1, st: '1 / 0 / 5', coin: '0 / 0 / 0', up: 0, cost: { a: {}, t: 1 } } };
    S.effects = { SI: [['passive', '상성카드=시엔', 'self', 'modify_stats', 'hp=+1', 'while_on_field', 'Y4', '', [['시엔', '']]]] };
    put(S, 0, 'SI', 0); put(S, 0, 'SE', 1); const [si, se] = S.players[0].field;
    S.players[0].field[1] = null; S.players[0].left = [se]; synergyCheck(S);
    eq('파괴된 상대: 이번 턴 유지', stat(si, 'hp'), 6);
    S.players.forEach(P => { P.back = []; }); act(S, { t: 'ready' }); act(S, { t: 'ready' });
    eq('배틀 뒤 사라짐', stat(si, 'hp'), 5); }
}

// 마이너스 AP·DP의 절반: 크기를 나누고 부호 유지(내림 -3→-1, 올림 -3→-2) (12-24 사용자)
{ const S = setup(); S.cards = { ...T, N: { n: '음수', t: 'U', lv: 1, st: '5 / -3 / 8', coin: '0 / 0 / 0', up: 0, cost: { a: {}, t: 1 } } };
  put(S, 0, 'N', 0); const u = S.players[0].field[0]; u.mods.push({ s: 'dp', d: -3 - stat(u, 'dp'), until: 'perm' }); const x = customApi(S, { stat }, 0, 'n_turns:1', {});
  eq('절반 내림·올림', [x.part(u, 'dp', 2, Math.floor), x.part(u, 'dp', 2, Math.ceil), x.part(u, 'ap', 2, Math.floor), x.part(u, 'ap', 2, Math.ceil)], [-1, -2, 2, 3]); }

// ---------- 3-26: 상성이 거는 기호(DP ★)·주는 기술 ----------
{
  const U1 = (n, st, extra = {}) => ({ n, t: 'U', lv: 1, st, coin: '0 / 0 / 0', up: 0, cost: { a: {}, t: 1 }, race: '휴먼', aff: '없음', at: '불', ...extra });
  const S = setup(); S.cards = { ...T, KG: U1('크라이글', '1 / 3 / 9'), KZ: U1('카젤', '1 / 0 / 9'), LN: U1('린', '1 / 0 / 9'), ZA: U1('자크더애로우', '1 / 0 / 9'), SK: U1('기술원', '1 / 0 / 9', { sk: '시험공격' }) };
  const fx = {
    KG: [['passive', '상성카드=카젤', 'self', 'set_symbol', 'dp_symbol=★', 'while_on_field', 'Y9', '', [['카젤', '']]]],
    LN: [['passive', '상성유닛=자크더애로우', 'self', 'grant_skill', 'skill=시험공격', 'while_on_field', 'Y8', '', [['자크더애로우', '']]]],
    SK: [['on_attack', '', 'opponent', 'modify_stats', 'dp=-9', 'n_turns:1', 'K1', '']] };
  initCards(S.cards, fx); S.effects = fx;
  eq('상성 기호 행은 지원', [supported(fx.KG[0], 'U'), supported(fx.LN[0], 'U')], [true, true]);
  put(S, 0, 'KG', 0); const kg = S.players[0].field[0];
  eq('상대 없으면 기호 없음', [symOf(kg, 'dp'), stat(kg, 'dp')], ['', 3]);
  put(S, 0, 'KZ', 1); synergyCheck(S);
  eq('상성 카드가 오면 DP ★', symOf(kg, 'dp'), '★');
  kg.mods.push({ s: 'dp', d: 5, until: 'turn' });
  eq('★이면 DP가 안 변함', stat(kg, 'dp'), 3);
  S.players[0].field[1] = null; synergyCheck(S);
  eq('상대가 떠나면 기호도 사라짐', [symOf(kg, 'dp'), stat(kg, 'dp')], ['', 8]);
  put(S, 0, 'LN', 2); const ln = S.players[0].field[2];
  eq('기술 없음', ln.gsk || null, null);
  put(S, 0, 'ZA', 3); synergyCheck(S);
  eq('상성 유닛이 오면 기술 부여', ln.gsk && ln.gsk.name, '시험공격');
  synergyCheck(S);
  eq('다시 계산해도 1개', ln.gsk && ln.gsk.name, '시험공격');
  S.players[0].field[3] = null; synergyCheck(S);
  eq('상대가 떠나면 기술도 사라짐', ln.gsk || null, null);
}

// ---------- 3-3단계 2차: 비전투 조건 해석기 ----------
{
  const MC = { ...T,
    BS: { n: '늑대', t: 'U', lv: 2, at: '숲', race: '비스트', aff: '없음', eq: ['야수'], st: '3 / 0 / 9', coin: '0 / 0 / 0', up: 0, cost: { a: {}, t: 1 } },
    HU: { n: '병사', t: 'U', lv: 4, at: '불', race: '휴먼', aff: '레인져', eq: ['장비'], st: '3 / 0 / 9', coin: '0 / 0 / 0', up: 0, cost: { a: {}, t: 1 } },
    MG: { n: '시험마법', t: 'M', lv: 1, tm: '공격', cost: { a: {}, t: 1 } },
    SU: { n: '소환시', t: 'U', lv: 1, at: '빛', race: '엔젤', aff: '없음', st: '1 / 0 / 5', coin: '0 / 0 / 0', up: 0, cost: { a: {}, t: 1 } },
    EN: { n: '슬롯인첸트', t: 'E', lv: 1, tm: '공방', side: 'own', slot: 0, keep: '2', up: 0, cost: { a: {}, t: 1 } } };
  const R = (cond, target, op, value, dur = 'n_turns:1', id = 'Z1') => ['activated', cond, target, op, value, dur, id, ''];
  // 마법 하나 발동: 0번이 공격, 1번 필드에 유닛들. 반환 = 판
  const cast = (rows, mine = [], theirs = [], extra = s => s) => {
    const S = setup(); S.cards = MC; initCards(MC); S.effects = { MG: rows };
    mine.forEach((id, i) => put(S, 0, id, i + 1)); put(S, 0, 'MG', 0); act(S, { t: 'ready' });
    theirs.forEach((id, i) => put(S, 1, id, i));
    S.players.forEach(P => { P.back = []; }); extra(S);
    act(S, { t: 'ready' }); return S;
  };
  const ap = (S, p) => S.log.filter(e => e.e === 'effect' && e.n).flatMap(e => e.targets || []).filter(x => x[0] === p).map(x => x[1]);
  eq('조각 해석', [!!parseCond('야수능력; 레벨 ≤ 2'), parseCond('계정 레벨≥51')], [true, null]);
  // 대상 고르기: 야수능력만 / 야수능력 제외
  { const S = cast([R('야수능력', 'all_enemies', 'modify_stats', 'ap=-3'), R('야수능력 제외', 'all_enemies', 'modify_stats', 'ap=-1', 'n_turns:1', 'Z2')], [], ['HU', 'BS']);
    const hit = S.log.filter(e => e.e === 'effect').map(e => [e.eff, e.targets]);
    eq('야수능력 / 제외 나눔', hit, [['Z1', [[1, 1]]], ['Z2', [[1, 0]]]]); }
  // 번호 대상 + 조건 = 조건 맞는 유닛 중 1번
  { const S = cast([R('비스트 종족', 'enemy_field_unit_1', 'modify_stats', 'ap=-1')], [], ['HU', 'BS']);
    eq('조건 맞는 유닛 중 1번', ap(S, 1), [1]); }
  // 발동 조건: 아군 필드가 모두 레인저(레인져) 소속이면
  for (const [mine, want] of [[['HU'], 1], [['HU', 'BS'], 0]]) {
    const S = cast([R('아군 필드 유닛이 모두 레인저 소속', 'all_enemies', 'modify_stats', 'ap=-1')], mine, ['BS']);
    eq('모두 레인저 ' + mine.join('+'), S.log.filter(e => e.e === 'effect' && e.eff === 'Z1')[0].n, want); }
  // 앞 단계: 파괴 성공 / 실패 분기
  for (const [enemy, want] of [['BS', ['Z2']], ['HU', ['Z3']]]) {
    const S = cast([R('레벨 ≤ 2', 'enemy_field_unit_1', 'destroy', ''), R('앞 단계 파괴 성공', 'all_allies', 'modify_stats', 'ap=+1', 'n_turns:1', 'Z1'),
                    ['activated', '앞 단계 파괴 실패', 'all_allies', 'modify_stats', 'hp=+1', 'n_turns:1', 'Z1', '']], ['V'], [enemy]);
    const did = S.log.filter(e => e.e === 'effect' && e.n).map(e => e.op + ':' + (e.targets || []).length);
    eq('앞 단계 ' + enemy, did, enemy === 'BS' ? ['destroy:1', 'modify_stats:1'] : ['modify_stats:1']);
    eq('분기 결과 ' + enemy, S.log.filter(e => e.e === 'effect').map(e => e.cond === false ? '조건X' : e.n), enemy === 'BS' ? [1, 1, '조건X'] : [0, '조건X', 1]); }
  // 앞 단계가 지원 안 되는 연산이면 뒤 단계도 건너뜀
  { const S = cast([R('', 'all_enemies', 'card_rule', '봉인'), R('앞 단계 조건 충족', 'all_enemies', 'modify_stats', 'ap=-1')], [], ['BS']);
    eq('앞 단계 미지원 → 건너뜀', S.log.filter(e => e.e === 'skip').map(e => e.why), ['operation', 'step']); }
  // 백필드 지형 수 홀짝 / 남은 무소울
  { const S = cast([R('적 백필드 지형 수 홀수', 'all_enemies', 'modify_stats', 'ap=-1'), R('아군 남은 무소울≥100', 'all_enemies', 'modify_stats', 'ap=-1', 'n_turns:1', 'Z2')], [], ['BS'],
      S => { S.players[1].back = [card('L')]; });
    eq('홀짝·무소울', S.log.filter(e => e.e === 'effect').map(e => e.n), [1, 0]); }   // 적 백필드 1장(홀수) → 발동, 무소울 100 없음
  // 소환시 효과(on_summon): 자신 AP+2
  { const S = setup(); S.cards = MC; initCards(MC); S.effects = { SU: [['on_summon', '', 'self', 'modify_stats', 'ap=+2', 'permanent', 'Z5', '']] };
    put(S, 0, 'SU', 0); eq('소환시 자신 강화', stat(S.players[0].field[0], 'ap'), 3); }
  // 인첸트: 그 칸 유닛(slot_unit)에 효과, 조건 "비스트 종족"
  { const S = setup(['EN']); S.cards = MC; initCards(MC);
    S.effects = { EN: [['on_enchant', '비스트 종족', 'slot_unit', 'modify_stats', 'hp=+3', 'n_turns:1', 'Z6', '']] };
    put(S, 0, 'BS', 0); act(S, { t: 'enchant', h: 0 }); S.players.forEach(P => { P.back = []; });
    act(S, { t: 'ready' }); act(S, { t: 'ready' });                   // 깐 턴: 유지비 0이라 발동
    eq('인첸트 슬롯 유닛', S.log.filter(e => e.e === 'effect' && e.eff === 'Z6').map(e => e.n), [1]); }

  // ---------- 3-4단계: 지속 상태 ----------
  const evs = (S, k) => S.log.filter(e => e.e === k);
  // 하급중독 2턴: 부여 즉시 1번 → 소울코스트에 2번 → 다음 소울코스트에 해제
  { const S = cast([R('', 'enemy_field_unit_1', 'apply_status', 'status=하급중독', 'n_turns:2')], [], ['BS']);
    const u = S.players[1].field[0];
    eq('중독 발동 2번', evs(S, 'statusFire').length, 2);
    eq('중독 이번 턴 능력치', [stat(u, 'ap'), stat(u, 'hp')], [2, 8]);
    act(S, { t: 'ready' }); act(S, { t: 'ready' });
    eq('중독 해제', [evs(S, 'statusGone').map(e => e.why), u.st.length, stat(u, 'ap')], [['end'], 0, 3]); }
  // 행동불능 1턴: 그 턴 방어 못 함 → 공격 유닛이 라이프 직접 공격
  { const S = cast([R('', 'enemy_field_unit_1', 'apply_status', 'status=행동불능', 'n_turns:1')], ['HU'], ['BS']);
    eq('행동불능은 막지 못함', evs(S, 'direct').length, 1); }
  // 최대 3개, 4번째가 오면 가장 먼저 걸린 것이 사라짐 / 같은 상태는 교체
  { const S = cast([R('', 'enemy_field_unit_1', 'apply_status', 'status=하급행운', 'n_turns:3', 'A'), R('', 'enemy_field_unit_1', 'apply_status', 'status=휴식', 'n_turns:3', 'B'),
                    R('', 'enemy_field_unit_1', 'apply_status', 'status=하급강화', 'n_turns:3', 'C'), R('', 'enemy_field_unit_1', 'apply_status', 'status=휴식', 'n_turns:3', 'D'),
                    R('', 'enemy_field_unit_1', 'apply_status', 'status=석화', 'n_turns:3', 'E')], [], ['BS']);
    eq('상태 최대 3개', S.players[1].field[0].st.map(x => x.name), ['하급강화', '휴식', '석화']); }
  // 데스 2턴: 부여 턴·다음 턴 살아 있고, 그다음 소울코스트에 해제되며 소멸
  { const S = cast([R('', 'enemy_field_unit_1', 'apply_status', 'status=데스', 'n_turns:2')], [], ['BS']);
    eq('데스 아직', !!S.players[1].field[0], true);
    act(S, { t: 'ready' }); act(S, { t: 'ready' });
    eq('데스 해제시 소멸', S.players[1].field[0], null); }
  // 카드 자신의 상태 효과 행이 있으면 그것을 씀 (공통 표 대신)
  { const S = cast([R('', 'enemy_field_unit_1', 'apply_status', 'status=중급강화', 'n_turns:2', 'Z7'),
                    ['on_status_start', '중급강화상태 부여', 'self', 'modify_stats', 'ap=+5', 'n_turns:2', 'Z7', '']], [], ['BS']);
    eq('카드 상태 행', stat(S.players[1].field[0], 'ap'), 8); }
  // 상태 조건: 상태 없는 유닛만
  { const S = cast([R('', 'enemy_field_unit_1', 'apply_status', 'status=휴식', 'n_turns:3'), R('상태 없는 유닛', 'all_enemies', 'modify_stats', 'ap=-1', 'n_turns:1', 'Z2')], [], ['BS', 'HU']);
    eq('상태 없는 유닛만', S.log.filter(e => e.e === 'effect' && e.eff === 'Z2')[0].targets, [[1, 1]]); }

  // ---------- 3-4단계 2차: 기술 부여·생성·교체·장착 ----------
  { const MC2 = { ...MC, SK: { n: '칼잡이', t: 'U', lv: 1, at: '불', race: '휴먼', aff: '없음', sk: '시험공격', st: '1 / 0 / 5', coin: '0 / 0 / 0', up: 0, cost: { a: {}, t: 1 } },
                  IT: { n: '시험검', t: 'I', lv: 1, at: '무', cost: { a: {}, t: 1 } } };
    const FX = { SK: [['on_attack', '', 'opponent', 'modify_stats', 'dp=-9', 'n_turns:1', 'K1', '']] };
    const run = (rows, mine, theirs) => { const S = setup(); S.cards = MC2; initCards(MC2, { ...FX, MG: rows }); S.effects = { ...FX, MG: rows };
      mine.forEach((id, i) => put(S, 0, id, i + 1)); put(S, 0, 'MG', 0); act(S, { t: 'ready' });
      theirs.forEach((id, i) => put(S, 1, id, i)); S.players.forEach(P => { P.back = []; }); act(S, { t: 'ready' }); return S; };
    // 기술 표(그 기술만 가진 유닛 카드의 전투 행)로 기술 부여 → 공격 때 발동
    { const S = run([R('', 'all_allies', 'grant_skill', 'skill=시험공격', 'n_turns:1')], ['HU'], ['BS']);
      eq('기술 부여 후 발동', [S.log.filter(e => e.e === 'grantSkill').length, S.log.some(e => e.e === 'skill' && e.eff === 'K1')], [1, true]);
      eq('1턴 기술은 소울코스트에 사라짐', S.players[0].field[1] && S.players[0].field[1].gsk, null); }
    // 생성: 맨 뒤에 늑대 1, 행동불능
    { const S = run([R('', 'last_ally_field_unit', 'create_card', 'card=늑대;count=1;to=맨 뒤')], ['HU'], ['BS']);
      eq('맨 뒤 생성', S.players[0].field.map(x => x && S.cards[x.card.id].n), [null, '병사', '늑대', null, null]); }
    // 교체: 적 1번 유닛을 늑대로
    { const S = run([R('', 'enemy_field_unit_1', 'transform_card', '늑대')], [], ['HU']);
      eq('교체', S.cards[S.players[1].field[0].card.id].n, '늑대'); }
    { const S = run([R('', 'ally_field_unit_1', 'equip_card', '시험검 장착'), R('', 'ally_field_unit_1', 'transform_card', '늑대', 'instant', 'Z2')], ['HU'], []);
      const u = S.players[0].field[1]; eq('교체하면 아이템 없어짐', [S.cards[u.card.id].n, u.item || null, S.players[0].grave.some(g => g.id === 'IT')], ['늑대', null, true]); }
    // 장착: 아군 1번 유닛에 시험검
    { const S = run([R('', 'ally_field_unit_1', 'equip_card', '시험검 장착')], ['HU'], []);
      eq('효과 장착', S.players[0].field[1].item.id, 'IT'); }
  }

  // 상급강화: 모든 코인 +1은 그 턴만 (코인이 없는 능력치는 그대로)
  { const MC3 = { ...MC, CU: { n: '코인유닛', t: 'U', lv: 2, at: '불', race: '휴먼', aff: '없음', st: '3 / 0 / 5', coin: '+C2 / 0 / +C1', up: 0, cost: { a: {}, t: 1 } } };
    const S = setup(); S.cards = MC3; initCards(MC3, {}); S.effects = { MG: [R('', 'enemy_field_unit_1', 'apply_status', 'status=상급강화', 'n_turns:2')] };
    put(S, 0, 'MG', 0); act(S, { t: 'ready' }); put(S, 1, 'CU', 0); S.players.forEach(P => { P.back = []; }); act(S, { t: 'ready' });
    const u = S.players[1].field[0];
    eq('상급강화 코인 +1', [u.coinEff.ap.n, u.coinEff.dp, u.coinEff.hp.n], [3, null, 2]);
    act(S, { t: 'ready' }); act(S, { t: 'ready' });
    eq('상태가 끝나면 코인 원래대로', u.coinEff, null); }

  // ---------- 3-5단계: 필드 오라 ----------
  { const MC4 = { ...MC, AU: { n: '오라거북', t: 'U', lv: 2, at: '숲', race: '비스트', aff: '없음', st: '1 / 0 / 5', coin: '0 / 0 / 0', up: 0, cost: { a: {}, t: 0 } },
                  IT: { n: '시험검', t: 'I', lv: 1, at: '무', cost: { a: {}, t: 0 } } };
    const FXA = { AU: [['passive', '자신과 같은 종족, 자신 제외', 'all_allies', 'modify_stats', 'ap=+1;hp=+1', 'while_on_field', 'A1', ''],
                       ['passive', '아이템 장착=시험검', 'equipped_unit', 'modify_stats', 'ap=+2', 'while_equipped', 'A2', ''],
                       ['passive', '', 'all_allies', 'modify_coin', 'coin_rate=+20%', 'while_on_field', 'A3', '']] };
    const S = setup(); S.cards = MC4; initCards(MC4, FXA); S.effects = FXA;
    put(S, 0, 'AU', 0); put(S, 0, 'BS', 1); put(S, 0, 'HU', 2);
    synergy(S, null);
    const F = S.players[0].field;
    eq('같은 종족만, 자신 제외', [stat(F[0], 'ap'), stat(F[1], 'ap'), stat(F[1], 'hp'), stat(F[2], 'ap')], [1, 4, 10, 3]);
    // 아이템 조건: 오라거북이 시험검을 달면 +2
    F[0].item = { id: 'IT', k: 999 }; synergy(S, null);
    eq('아이템 장착 조건', stat(F[0], 'ap'), 3);
    eq('오라 코인 확률 +20%', [F[0].synRate, F[1].synRate, F[2].synRate], [0.2, 0.2, 0.2]);
    // 전투 중에 주는 유닛이 죽어도 그 턴은 유지
    S.inBattle = true; F[0] = null; synergy(S, null);
    eq('전투 중 죽어도 오라 유지', stat(F[1], 'ap'), 4);
    // 전투가 끝나면(다음 계산부터) 오라도 끝
    S.inBattle = false; synergy(S, null);
    eq('오라 주는 쪽이 사라지면 끝', stat(F[1], 'ap'), 3); }

  // 상성도 전투 중 상대가 죽으면 그 턴은 유지
  { const MC5 = { ...MC, SA: { n: '시온', t: 'U', lv: 1, at: '빛', race: '휴먼', aff: '없음', st: '1 / 0 / 5', coin: '0 / 0 / 0', up: 0, cost: { a: {}, t: 0 } },
                  SB: { n: '시엔', t: 'U', lv: 1, at: '빛', race: '휴먼', aff: '없음', st: '1 / 0 / 5', coin: '0 / 0 / 0', up: 0, cost: { a: {}, t: 0 } } };
    const FX5 = { SA: [['passive', '상성: 시엔', 'self', 'modify_stats', 'ap=+1', 'while_on_field', 'Y1', '', [['시엔', '']]]] };
    const S = setup(); S.cards = MC5; initCards(MC5, FX5); S.effects = FX5;
    put(S, 0, 'SA', 1); put(S, 0, 'SB', 0); synergy(S, null);   // 시온이 먼저 있었으므로 즉시
    const F = S.players[0].field;
    eq('상성 적용', stat(F[1], 'ap'), 2);
    S.inBattle = true; F[0] = null; synergy(S, null);
    eq('전투 중 상대 죽어도 상성 유지', stat(F[1], 'ap'), 2);
    S.inBattle = false; synergy(S, null);
    eq('전투 끝나면 상성 끝', stat(F[1], 'ap'), 1); }

  // ---------- 3-6단계: 섀도우·히어로 능력 ----------
  { const MC6 = { ...MC, SH: { n: '그림자', t: 'U', lv: 2, at: '암흑', race: '섀도우', aff: '없음', st: '2 / 0 / 5', coin: '0 / 0 / 0', up: 2, cost: { a: {}, t: 0 } },
                  HR: { n: '영웅', t: 'U', lv: 2, at: '물', race: '휴먼', aff: '없음', sk: '해일', st: '2 / 0 / 5', coin: '0 / 0 / 0', up: 0, cost: { a: {}, t: 0 } } };
    const FX6 = {
      SH: [['activated', '', 'self', 'modify_stats', 'ap=+1;hp=+1', 'n_turns:1', 'S1', 'S'],        // 0: 펌핑 ●(연속 +●)
           ['activated', '유지비>1', 'self', 'modify_upkeep', 'upkeep=-1', 'permanent', 'S1', 'S'],   // 1: 쉬프트 ○○ 1회성
           ['activated', '공격턴 사용', 'enemy_field_unit_1', 'modify_stats', 'ap=-2', 'n_turns:1', 'S1', 'S']],  // 2: 오라 ○, 공격턴만
      HR: [['on_attack', '', 'own_player', 'modify_hero_point', 'hero=히어로 능력 카운터;count=+1', 'instant', 'H1', ''],
           ['activated', '히어로 능력 2카운터 소비', 'own_player', 'generate_soul', 'type=물 유소울;count=+2;when=this_turn', 'instant', 'H1', 'H'],
           ['activated', '히어로 능력 2카운터 소비', 'own_player', 'generate_soul', 'type=무소울;count=+2;when=this_turn', 'instant', 'H1', 'H']] };
    const AB6 = { SH: { sh: [{ n: '펌핑', kind: '펌핑', c: { b: 1, o: 0 }, inc: { b: 1, o: 0 }, once: false, nr: false, rows: [0] },
                             { n: '유지비제거', kind: '쉬프트', c: { b: 0, o: 2 }, inc: null, once: true, nr: false, rows: [1] },
                             { n: '약화', kind: '오라', c: { b: 0, o: 1 }, inc: null, once: false, nr: false, rows: [2] }] },
                  HR: { sh: [], hero: { n: '해일의기원', need: 2, rows: [1, 2] }, hn: '해일의기원' } };
    const mk = () => { const S = setup(); S.cards = MC6; S.ab = AB6; initCards(MC6, FX6); S.effects = FX6; return S; };
    eq('섀도우 행은 trigger 통과', [supported(FX6.SH[0], 'U'), supported(['activated', '', 'self', 'modify_stats', 'ap=+1', 'n_turns:1', 'S1', ''], 'U')], [true, 'trigger']);
    { const S = mk(); put(S, 0, 'SH', 0); const P = S.players[0]; P.soul = { a: { 암흑: 3 }, t: 9 };
      const sh = () => legalActions(S).filter(a => a.t === 'shadow').map(a => a.k);
      eq('섀도우 버튼 3개', sh(), [0, 1, 2]);
      act(S, { t: 'shadow', slot: 0, k: 0 });
      eq('펌핑: 속성1+총1 지불, AP+1', [P.soul.a.암흑, P.soul.t, stat(P.field[0], 'ap')], [2, 8, 3]);
      act(S, { t: 'shadow', slot: 0, k: 0 });
      eq('연속 사용은 ● 하나 더', [P.soul.a.암흑, P.soul.t, stat(P.field[0], 'ap')], [0, 6, 4]);
      eq('속성 소울이 모자라면 못 씀', sh(), [1, 2]);
      act(S, { t: 'shadow', slot: 0, k: 1 });
      eq('쉬프트: 유지비 2→1, 1회성이라 사라짐', [P.field[0].upd, sh()], [-1, [2]]);
      eq('적이 없으면 오라는 대상 없음', (act(S, { t: 'shadow', slot: 0, k: 2 }), S.log.filter(e => e.e === 'effect' && e.eff === 'S1').at(-1).n), 0);
      act(S, { t: 'ready' }); put(S, 1, 'BS', 0);
      eq('상대 준비 차례에는 내 섀도우 없음', legalActions(S).some(a => a.t === 'shadow' && S.players[1].field[a.slot] !== S.players[1].field[0]), false);
      act(S, { t: 'ready' });
      eq('줄어든 유지비로 소울코스트', S.log.filter(e => e.e === 'upkeep' && e.p === 0).at(-1).up, 1);   // 소환한 턴 끝에도 냄(12-25 사용자)
      // 다음 턴: 연속 사용 수 초기화(● 하나로 다시)
      eq('다음 턴 연속 사용 초기화', P.field[0] ? P.field[0].shUse : null, {}); }
    { const S = mk(); put(S, 0, 'SH', 0); act(S, { t: 'ready' }); put(S, 1, 'SH', 0); S.players[1].soul = { a: { 암흑: 3 }, t: 9 };
      eq('방어턴엔 "공격턴 사용" 오라 효과 없음', (act(S, { t: 'shadow', slot: 0, k: 2 }), S.log.filter(e => e.e === 'effect' && e.eff === 'S1').at(-1).cond), false); }
    // 종족펌핑(같은 종족 아군 수만큼 공체) + 사용 후 섀도우 능력 제거
    { const S = mk(); S.effects = { ...FX6, SH: [...FX6.SH, ['activated', '', 'self', 'modify_stats', 'ap=+n;hp=+n;n=동일 종족 아군 필드 유닛 수(자신 제외)', 'n_turns:1', 'S2', 'S'],
                                              ['activated', '', 'self', 'remove_ability', '모든 섀도우 능력 제거', 'instant', 'S2', 'S']] };
      S.ab = { ...AB6, SH: { sh: [...AB6.SH.sh, { n: '종족펌핑', kind: '펌핑', c: { b: 0, o: 0 }, inc: null, once: false, nr: false, rows: [3, 4] }] } };
      put(S, 0, 'SH', 0); put(S, 0, 'SH', 1); put(S, 0, 'BS', 2);
      act(S, { t: 'shadow', slot: 0, k: 3 });
      eq('종족펌핑: 같은 종족 1장 → +1, 섀도우 모두 사라짐', [stat(S.players[0].field[0], 'ap'), legalActions(S).filter(a => a.t === 'shadow' && a.slot === 0).length], [3, 0]); }
    // 영웅적위업: 가진 히어로 능력 전부 +1 (12-18 사용자), 카드 글에 없는 필요 수는 _need
    { const S = mk(); S.ab = { ...AB6, _need: { 포레스켄드풀: 1 } }; const P = S.players[0], H = { ev: () => {} };
      heroPoint(S, H, 0, 'hero=포레스켄드풀;count=+1', 'MG', ''); heroPoint(S, H, 0, 'hero=해일의기원;count=+1', 'HR', '');
      heroPoint(S, H, 0, 'hero=아군 보유한 모든 히어로 능력 카운터;count=+1', 'HR', '');
      eq('영웅적위업 전체 +1, 포레스켄드풀 1카운터', P.hero.map(h => [h.n, h.c, h.need]), [['포레스켄드풀', 2, 1], ['해일의기원', 2, 2]]); }
    // 엔진 표 히어로 능력: 다크소울(1), 다크아레아(3), 포레스켄드풀(1), 마력흡수(2, 랭크 교체)
    { const MC7 = { ...MC6, SK1: { n: '스컬시티', t: 'L', lp: 1, prod: { a: { 암흑: 1 }, t: 1 } }, SK2: { n: '해골도시', t: 'L', lp: 1, prod: { a: { 암흑: 2 }, t: 2 } },
                    EN: { n: '에벨뷔트', t: 'U', rk: 'N', lv: 3, at: '빛', st: '1 / 0 / 3', coin: '0 / 0 / 0', up: 0, cost: { a: {}, t: 0 } },
                    EC: { n: '에벨뷔트', t: 'U', rk: 'C', lv: 4, at: '빛', st: '1 / 1 / 3', coin: '0 / 0 / 0', up: 0, cost: { a: {}, t: 0 } },
                    MZ: { n: '방마법', t: 'M', lv: 1, tm: '방어', cost: { a: {}, t: 2 } } };
      const S = mk(); S.cards = MC7; initCards(MC7, FX6); const P = S.players[0], H = { ev: () => {} };
      for (const v of ['다크소울', '다크아레아', '다크아레아', '다크아레아', '포레스켄드풀', '마력흡수', '마력흡수'])
        heroPoint(S, H, 0, `hero=${v};count=+1`, 'MG', '');
      eq('표 능력은 카드 없이도 버튼, 4번째 종류는 안 쌓임', legalActions(S).filter(a => a.t === 'hero').map(a => P.hero[a.k].n), ['다크소울', '다크아레아', '포레스켄드풀']);
      P.soul = { a: {}, t: 0 }; act(S, { t: 'hero', k: 0 });
      eq('다크소울: 암흑 1 + 총 1', [P.soul.a.암흑, P.soul.t], [1, 1]);
      P.back = [card('SK1')]; P.lp = 1; act(S, { t: 'hero', k: 1 });
      eq('다크아레아: LP 1 내고 스컬시티 → 해골도시', [P.lp, S.cards[P.back[0].id].n], [0, '해골도시']);
      S.players[1].hand = [card('MZ')]; act(S, { t: 'hero', k: 2 });
      eq('포레스켄드풀: 적 핸드 마법 무소울 +1', S.players[1].hand[0].costAdd, 1);
      P.hero = []; heroPoint(S, H, 0, 'hero=마력흡수;count=+2', 'MG', '');
      put(S, 0, 'EN', 0); act(S, { t: 'hero', k: 0 });
      eq('마력흡수: 필드 에벨뷔트 N → C', S.cards[P.field[0].card.id].rk, 'C');
      P.field[0] = null; P.grave = [card('EC')]; P.hand = []; P.hero[0].c = 2; act(S, { t: 'hero', k: 0 });
      eq('필드에 없으면 소각장 1 삭제 후 핸드에 N', [P.grave.length, P.hand.filter(Boolean).map(c => S.cards[c.id].rk)], [0, ['N']]); }
    // 히어로: 공격하면 카운터 +1, 2가 차면 버튼 → 물 유소울 2 + 무소울 2, 카운터 0
    { const S = mk(); put(S, 0, 'HR', 0); act(S, { t: 'ready' }); put(S, 1, 'K', 0); S.players.forEach(P => { P.back = []; }); act(S, { t: 'ready' });
      const P = S.players[0];
      eq('공격하면 히어로 카운터 +1', P.hero, [{ n: '해일의기원', c: 1, card: 'HR', need: 2 }]);
      P.hero[0].c = 2; S.phase = 'atk'; S.attacker = 0; P.soul = { a: {}, t: 0 };
      eq('카운터가 차면 히어로 버튼', legalActions(S).filter(a => a.t === 'hero'), [{ t: 'hero', k: 0 }]);
      act(S, { t: 'hero', k: 0 });
      eq('해일의기원: 물 2 + 총 2, 카운터 0', [P.soul.a.물, P.soul.t, P.hero[0].c], [2, 2, 0]); }
  }

  // ---------- 3-7단계: 기술 표 넓히기·솔감소·봉인·만능능력 ----------
  { const MC8 = { ...MC,
      P1: { n: '하나', t: 'U', lv: 1, at: '불', race: '휴먼', aff: '없음', sk: '알파', st: '1 / 0 / 5', coin: '0 / 0 / 0', up: 0, cost: { a: {}, t: 0 } },
      P2: { n: '둘', t: 'U', lv: 1, at: '불', race: '휴먼', aff: '없음', sk: '알파/베타', st: '1 / 0 / 5', coin: '0 / 0 / 0', up: 0, cost: { a: {}, t: 0 } },
      UV: { n: '만능이', t: 'U', lv: 1, at: '불', race: '휴먼', aff: '없음', eq: ['야수'], st: '1 / 0 / 5', coin: '0 / 0 / 0', up: 0, cost: { a: {}, t: 0 } },
      SW: { n: '칼', t: 'I', lv: 1, eq: ['장비'], cost: { a: {}, t: 0 } } };
    const FX8 = { P1: [['on_attack', '', 'opponent', 'modify_stats', 'dp=-1', 'n_turns:1', 'Q1', '']],
                  P2: [['on_attack', '', 'opponent', 'modify_stats', 'dp=-1', 'n_turns:1', 'Q2', ''], ['on_attack', '', 'self', 'modify_stats', 'ap=+3', 'this_attack', 'Q2', '']],
                  UV: [['passive', '', 'self', 'grant_skill', 'skill=만능능력', 'while_on_field', 'Q3', '']],
                  MG: [['activated', '', 'all_allies', 'grant_skill', 'skill=베타 공격기술', 'n_turns:1', 'Q4', '']] };
    eq('두 기술 카드에서 아는 기술 행을 빼면 다른 기술', [supported(FX8.MG[0], 'M'), supported(['activated', '', 'all_allies', 'grant_skill', 'skill=감마', 'n_turns:1', 'Q', ''], 'M')].map(String), ['value', 'value']);
    initCards(MC8, FX8);
    eq('베타 = 알파/베타 카드 행 - 알파 행', [supported(FX8.MG[0], 'M'), supported(['activated', '', 'all_allies', 'grant_skill', 'skill=감마', 'n_turns:1', 'Q', ''], 'M')], [true, 'value']);
    const S = setup(); S.cards = MC8; S.effects = FX8; put(S, 0, 'UV', 0); handAdd(S.players[0], card('SW'));
    eq('만능능력 유닛은 계열이 달라도 장착', legalActions(S).some(a => a.t === 'item'), true);
  }
  // 분노한로드(12-18 사용자): 기본은 일반공격, 섀도우 쓰면 그 턴만 봉인. 봉인 공격 = 상대 기술은 그 턴만 일반공격, 능력은 영구 제거
  { const MCa = { ...MC, RL: { n: '분노한로드', t: 'U', lv: 1, at: '암흑', race: '휴먼', aff: '없음', sk: '일반공격', st: '1 / 0 / 20', coin: '0 / 0 / 0', up: 0, cost: { a: {}, t: 0 } },
                  TG: { n: '기술자', t: 'U', lv: 1, at: '불', race: '휴먼', aff: '없음', sk: '시험공격', st: '0 / 0 / 20', coin: '0 / 0 / 0', up: 0, cost: { a: {}, t: 0 } } };
    const FXa = { RL: [['activated', '비용 ○', 'self', 'grant_skill', 'skill=봉인 공격기술', 'n_turns:1', 'X72', 'S'],
                       ['on_attack', 'AP 1 이상 공격시', 'opponent', 'replace_skill', 'skill=일반공격', 'n_turns:1', 'X72', 'G'],
                       ['on_attack', 'AP 1 이상 공격시', 'opponent', 'remove_ability', '섀도우·히어로·강화능력·상태부여', 'permanent', 'X72', 'G']],
                  TG: [['on_defend', '', 'self', 'modify_stats', 'dp=+1', 'n_turns:1', 'T1', '']] };
    const go = useSh => { const S = setup(); S.cards = MCa; S.effects = FXa; initCards(MCa, FXa);
      S.ab = { RL: { sh: [{ n: '봉인부여', kind: '스킬', c: { b: 0, o: 1 }, inc: null, once: false, nr: false, rows: [0] }] } };
      put(S, 0, 'RL', 0); if (useSh) act(S, { t: 'shadow', slot: 0, k: 0 }); act(S, { t: 'ready' });
      put(S, 1, 'TG', 0); S.players.forEach(Q => { Q.back = []; }); act(S, { t: 'ready' }); return S; };
    { const S = go(false), t = S.players[1].field[0];
      eq('섀도우 안 쓰면 일반공격(봉인 없음)', [!!t.sealed, !!t.noAbility], [false, false]); }
    { const S = go(true), t = S.players[1].field[0], r = S.players[0].field[0];
      eq('섀도우 쓰면 봉인: 상대 기술은 그 턴만, 능력은 영구', [t.sealed, t.noAbility, r.gsk], [undefined, true, null]);
      eq('봉인 때 상대 방어기술 안 나감', S.log.some(e => e.e === 'skill' && e.eff === 'T1'), false); }
  }
  // 봉인으로 능력이 없어진 유닛: 오라·히어로 카운터·만능능력도 없음
  { const MCb = { ...MC, AU: { n: '오라거북', t: 'U', lv: 2, at: '숲', race: '비스트', aff: '없음', eq: ['야수'], st: '1 / 0 / 5', coin: '0 / 0 / 0', up: 0, cost: { a: {}, t: 0 } } };
    const FXb = { AU: [['passive', '', 'all_allies', 'modify_stats', 'ap=+1', 'while_on_field', 'A1', ''], ['passive', '', 'self', 'grant_skill', 'skill=만능능력', 'while_on_field', 'A2', '']] };
    const S = setup(); S.cards = MCb; S.effects = FXb; initCards(MCb, FXb); put(S, 0, 'AU', 0); put(S, 0, 'BS', 1); synergy(S, null);
    const F = S.players[0].field, before = stat(F[1], 'ap');
    F[0].noAbility = true; synergy(S, null);
    eq('봉인: 오라 끝', [before, stat(F[1], 'ap')], [4, 3]);
    handAdd(S.players[0], card('I')); S.cards.I = { ...S.cards.I, eq: ['장비'] };
    eq('봉인: 만능능력 끝(야수 아닌 아이템 못 낌)', legalActions(S).some(a => a.t === 'item' && a.slot === 0), false); }
  { const S = setup(); S.cards = MC; initCards(MC, {}); S.effects = {}; const P = S.players[0];
    const R2 = ['on_attack', 'AP1 이상', 'own_player', 'generate_soul', 'type=무소울;count=-1;when=next_turn', 'instant', 'Z', ''];
    eq('솔감소 행 지원', supported(R2, 'U'), true);
    S.effects = { BS: [R2] }; initCards(MC, S.effects); put(S, 0, 'BS', 0); act(S, { t: 'ready' }); put(S, 1, 'HU', 0); S.players.forEach(Q => { Q.back = []; }); act(S, { t: 'ready' });
    eq('솔감소: 다음 턴 무소울 -1', P.soul.t, 0); }
  { const MC9 = { ...MC, BN: { n: '봉인자', t: 'U', lv: 1, at: '불', race: '휴먼', aff: '없음', st: '1 / 0 / 20', coin: '0 / 0 / 0', up: 0, cost: { a: {}, t: 0 } } };
    const FX9 = { BN: [['on_attack', 'AP 1 이상 공격시', 'opponent', 'remove_ability', '섀도우·히어로·강화능력·상태부여', 'permanent', 'B1', '']],
                  HU: [['activated', '', 'self', 'modify_stats', 'ap=+1', 'n_turns:1', 'S1', 'S']] };
    const S = setup(); S.cards = MC9; S.effects = FX9; initCards(MC9, FX9);
    S.ab = { HU: { sh: [{ n: 'x', kind: '펌핑', c: { b: 0, o: 1 }, inc: null, once: false, nr: false, rows: [0] }] } };
    put(S, 0, 'BN', 0); act(S, { t: 'ready' }); put(S, 1, 'HU', 0); S.players.forEach(Q => { Q.back = []; }); act(S, { t: 'ready' });
    const u = S.players[1].field[0];
    eq('봉인: 능력 제거 → 섀도우 버튼 없음', [!!u && u.noAbility, legalActions(S).some(a => a.t === 'shadow')], [true, false]); }

  // 소울코스트 순서(12-18 사용자): 지형 소울이 들어오고(특수지형 효과도 함께) → 유닛 유지비 → 다음 턴 인첸트 유지비
  { const MCs = { ...MC, UP: { n: '유지비2', t: 'U', lv: 2, at: '불', race: '휴먼', aff: '없음', st: '1 / 0 / 9', coin: '0 / 0 / 0', up: 2, cost: { a: {}, t: 0 } },
                  WL: { n: '무너지는성벽', t: 'L', lp: 1, prod: { a: { 불: 1 }, t: 1 } } };
    const FXs = { WL: [['turn_start', '다음 턴 소울 생성 후', 'own_player', 'modify_life', 'life=-1', 'instant', 'W1', '']] };
    const S = setup(); S.cards = MCs; S.effects = FXs; initCards(MCs, FXs);
    const P = S.players[0]; P.back = [card('L'), card('L'), card('WL')];
    put(S, 0, 'UP', 0); P.field[0].summonTurn = 0;                    // 지난 턴에 소환한 것으로
    P.soul = { a: {}, t: 0 };                                          // 이번 턴 소울을 다 씀
    act(S, { t: 'ready' }); S.players[1].back = []; act(S, { t: 'ready' });
    const up = S.log.filter(e => e.e === 'upkeep' && e.p === 0).at(-1);
    eq('남은 소울 0이어도 새로 들어온 소울 3으로 유지비 2', [up.paid, up.life], [2, -0]);
    eq('특수지형 효과(라이프 -1)는 소울이 들어올 때', S.log.some(e => e.e === 'life' && e.p === 0 && e.d === -1), true);
    eq('유지비 낸 뒤 남은 소울로 다음 턴', S.players[0].soul.t, 1); }
  // 핸드 채우기는 배틀 끝나고 유지비 낼 때 함께(12-18 사용자): 소울코스트 안에서 유지비 다음, 다음 턴 시작 전
  { const S = setup(['U']); S.players.forEach(P => { P.deck = Array.from({ length: 10 }, () => card('L')); });
    act(S, { t: 'summon', h: 0, slot: 0 }); act(S, { t: 'ready' }); act(S, { t: 'ready' });
    const ev = S.log.map(e => e.e === 'phase' ? e.phase : e.e).filter(x => ['soulCost', 'upkeep', 'draw', 'turn'].includes(x));
    eq('소울코스트: 유지비 → 핸드 채우기(양쪽) → 다음 턴', ev.slice(-6), ['soulCost', 'upkeep', 'draw', 'upkeep', 'draw', 'turn']);
    eq('핸드 6장', handCount(S.players[0]), 6); }
  // 셔플(12-18 사용자): 내 준비 차례에 1번, 라이프 -1, 카드를 낸 뒤에는 불가, 기본 무제한 턴(옵션으로 제한)
  { const S = setup(['U', 'U']); S.turn = 10; const P = S.players[0];
    P.deck = Array.from({ length: 10 }, () => card('L'));
    eq('10턴에도 셔플 가능(기본 무제한)', legalActions(S).some(a => a.t === 'shuffle'), true);
    act(S, { t: 'shuffle' });
    eq('셔플: 라이프 -1, 핸드 다시 받음, 그 턴 1번', [P.life, legalActions(S).some(a => a.t === 'shuffle')], [49, false]);
    const S2 = setup(['U', 'U']); act(S2, { t: 'summon', h: 0, slot: 0 });
    eq('카드를 낸 뒤에는 셔플 불가', legalActions(S2).some(a => a.t === 'shuffle'), false);
    const S3 = newGame({ cards: T, decks: [Array(40).fill('L'), Array(40).fill('L')], seed: 7, options: { shuffleTurns: 4 } }); S3.turn = 5;
    eq('옵션 4턴이면 5턴엔 불가', legalActions(S3).some(a => a.t === 'shuffle'), false); }
  // 처음 손패: LP 1 기본 지형이 나올 때까지 자동으로 다시 받음(라이프 그대로)
  { const TT = { ...T, SP: { n: '특수지형', t: 'L', lp: 2, prod: { a: { 불: 1 }, t: 1 } } };
    const deck = [...Array(45).fill('U'), ...Array(4).fill('SP'), 'L'];
    let ok = true;
    for (let seed = 1; seed <= 30; seed++) { const S = newGame({ cards: TT, decks: [deck, deck], seed });
      for (const P of S.players) if (!P.hand.filter(Boolean).some(c => c.id === 'L') || P.life !== 50) ok = false; }
    eq('처음 손패에 LP 1 지형(특수지형만으로는 다시 받음), 라이프 그대로', ok, true); }
  // ---------- 3-8단계: 턴 시작·소울코스트 효과 ----------
  { const MCt = { ...MC,
      TS: { n: '매턴오라', t: 'U', lv: 1, at: '숲', race: '비스트', aff: '없음', st: '1 / 0 / 9', coin: '0 / 0 / 0', up: 0, cost: { a: {}, t: 0 } },
      SC: { n: '성장', t: 'U', lv: 3, at: '물', race: '휴먼', aff: '없음', st: '1 / 0 / 9', coin: '0 / 0 / 0', up: 0, cost: { a: {}, t: 0 } },
      GT: { n: '성문', t: 'L', lp: 1, prod: { a: { 암흑: 1 }, t: 1 } },
      SB: { n: '이차', t: 'U', lv: 1, at: '불', race: '휴먼', aff: '없음', st: '1 / 0 / 9', coin: '0 / 0 / 0', up: 0, cost: { a: {}, t: 0 } } };
    const FXt = { TS: [['turn_start', '자신 제외', 'all_allies', 'modify_stats', 'ap=+2', 'while_on_field', 'T1', '']],
                  SC: [['on_soul_cost', '현재 레벨 < 4', 'self', 'modify_level', 'level=+1', 'permanent', 'T2', '']],
                  GT: [['on_soul_cost', '', 'own_player', 'modify_hero_point', 'hero=블랙랜드;count=+1', 'instant', 'T3', '']],
                  SB: [['turn_start', '2차 강화 카드가 필드에 존재', 'own_player', 'generate_soul', 'type=무소울;count=+1;when=next_turn', 'while_on_field', 'T4', '']] };
    const S = setup(); S.cards = MCt; S.effects = FXt; initCards(MCt, FXt);
    put(S, 0, 'TS', 0); put(S, 0, 'SC', 1); S.players[0].back = [card('GT')];
    act(S, { t: 'ready' }); act(S, { t: 'ready' });                    // 0번 공격 턴 끝 → 소울코스트
    const P = S.players[0], F = P.field;
    eq('소울코스트: 레벨 +1(4 미만일 때만), 성문 블랙랜드 +1', [F[1].lv, P.hero.map(h => [h.n, h.c])], [4, [['블랙랜드', 1]]]);
    eq('턴 시작: 자신 제외 아군 AP+2(그 턴만)', [stat(F[0], 'ap'), stat(F[1], 'ap')], [1, 3]);
    act(S, { t: 'ready' }); act(S, { t: 'ready' });
    eq('다음 소울코스트: 레벨 4면 더 안 오름, 턴 시작 효과는 다시 한 번만', [F[1].lv, stat(F[1], 'ap'), P.hero[0].c], [4, 3, 2]);
    F[0].noAbility = true; act(S, { t: 'ready' }); act(S, { t: 'ready' });
    eq('봉인된 유닛은 턴 시작 효과 없음', stat(F[1], 'ap'), 1);
    eq('2차 강화(존재) 행은 턴 시작에서 따로 안 돎', supported(FXt.SB[0], 'U'), true); }

  // ---------- 3-10: 마법 공통 장치 ----------
  { const MT = { ...T, MK: { n: '카운터', t: 'M', lv: 1, tm: '공격', cost: { a: {}, t: 1 } }, BH: { n: '구멍', t: 'M', lv: 1, tm: '공격', cost: { a: {}, t: 1 } },
                 JB: { n: '자폭', t: 'M', lv: 1, tm: '공격', cost: { a: {}, t: 1 } }, TH: { n: '던지기', t: 'M', lv: 1, tm: '공격', cost: { a: {}, t: 1 } } };
    const r = (tg, op, val, cond = '', eid = 'K') => ['activated', cond, tg, op, val, 'instant', eid, ''];
    const FX = { MK: [r('slot_card', 'destroy', 'target=적군 필드 마법1'), r('own_player', 'create_card', 'card=카운터;to=아군 핸드', '적 필드 마법 파괴 실패')],
                 BH: [r('all_allies', 'destroy', 'count=all'), r('all_enemies', 'destroy', 'count=all'), r('ally_backfield_terrain', 'destroy', 'count=4;order=front_to_back')],
                 JB: [r('all_allies', 'destroy', 'count=all'), r('all_enemies', 'destroy', 'count=아군 파괴 유닛 수', '아군 파괴 유닛 수만큼')],
                 TH: [r('all_enemies', 'deal_damage', 'hp=아군 유닛 수×2')] };
    const go = (mine, theirs, back0 = null) => { const S = setup(); S.cards = MT; S.effects = FX; initCards(MT, FX);
      mine.forEach((id, i) => id && put(S, 0, id, i)); if (back0) S.players[0].back = back0.map(card);
      act(S, { t: 'ready' }); theirs.forEach((id, i) => id && put(S, 1, id, i)); act(S, { t: 'ready' }); return S; };
    { const S = go(['MK'], ['D2']);
      eq('마법 카운터: 상대 방어 마법 파괴, 그 마법은 발동 안 함', [S.log.filter(e => e.e === 'magic').map(e => e.p), S.players[1].grave.some(c => c.id === 'D2')], [[0], true]); }
    { const S = go(['MK'], []);
      eq('파괴 실패 → 핸드에 재생성', S.log.some(e => e.e === 'toHand' && e.id === 'MK'), true); }
    { const S = go(['BH', 'V', 'V'], ['V', 'V'], ['L', 'L', 'L', 'L', 'L']);
      eq('블랙홀: 양쪽 유닛 전부 + 아군 지형 4개', [S.log.filter(e => e.e === 'destroy').length, S.log.filter(e => e.e === 'terrainGone' && e.p === 0).length], [4, 4]); }
    { const S = go(['JB', 'V', 'V'], ['V', 'V', 'V']);
      eq('자폭공격: 아군 2 파괴 → 적 앞에서부터 2', [S.log.filter(e => e.e === 'destroy' && e.p === 1).map(e => e.slot)], [[0, 1]]); }
    { const S = go(['TH', 'U', 'U'], ['V']);
      eq('수식 데미지: 아군 2명×2 = HP 4 데미지', S.log.find(e => e.e === 'effect' && e.id === 'TH').n, 1);
      eq('지원 범위: 수식 값', supported(r('all_enemies', 'deal_damage', 'hp=아군 유닛 수×2'), 'M'), true); }
    eq('지원 범위: 감소한 AP+DP 합', supported(['activated', '', 'enemy_field_unit_1', 'modify_stats', 'hp=+(감소한 AP+DP 합)', 'n_turns:1', 'x', ''], 'M'), true);
  }

  // ---------- 3-11: 기호 설정·제거·반전 ----------
  { const mk = (st, sym, mods) => ({ base: st, sym, mods, dmg: 0 });
    eq('★0: 앞서 오른 AP도 0으로 고정', stat(mk({ ap: 3, dp: 0, hp: 5 }, { ap: '', dp: '', hp: '' }, [{ s: 'ap', d: 2 }, { s: 'sym:ap', sym: '★', v: 0 }]), 'ap'), 0);
    eq('▲: 건 순간 값 아래로 안 내려감', stat(mk({ ap: 3, dp: 0, hp: 5 }, { ap: '', dp: '', hp: '' }, [{ s: 'sym:ap', sym: '▲', v: 3 }, { s: 'ap', d: -2 }]), 'ap'), 3);
    eq('▼: 건 순간 값 위로 안 올라감', stat(mk({ ap: 3, dp: 0, hp: 5 }, { ap: '', dp: '', hp: '' }, [{ s: 'sym:ap', sym: '▼', v: 3 }, { s: 'ap', d: 4 }]), 'ap'), 3);
    eq('카드 원래 ▲ 제거 → 내려감', stat(mk({ ap: 3, dp: 0, hp: 5 }, { ap: '▲', dp: '', hp: '' }, [{ s: 'symrm:ap', syms: ['▼', '★', '▲'] }, { s: 'ap', d: -2 }]), 'ap'), 1);
    const MT = { ...T, MS: { n: '대피', t: 'M', lv: 1, tm: '공격', cost: { a: {}, t: 1 } }, BIG: { n: '거인', t: 'U', lv: 1, st: '9 / 0 / 9', coin: '0 / 0 / 0', up: 0, cost: { a: {}, t: 1 } } };
    const FX = { MS: [['activated', '', 'all_allies', 'set_symbol', 'hp=★', 'n_turns:1', 'S1', '']] };
    const S = setup(); S.cards = MT; S.effects = FX; initCards(MT, FX);
    put(S, 0, 'MS', 0); put(S, 0, 'K', 1); act(S, { t: 'ready' }); put(S, 1, 'BIG', 0); act(S, { t: 'ready' });
    eq('HP ★: 반격 9를 맞아도 살아남음', S.log.some(e => e.e === 'destroy' && e.p === 0), false);
    eq('지원 범위: ▲,★를 ▼로', supported(['on_attack', 'AP1 이상; 상대 유닛 AP/DP에 ▲ 또는 ★ 기호', 'opponent', 'flip_symbol', '▲,★를 ▼로 변경', 'permanent', 'x', ''], 'U'), true);
    eq('지원 범위: 아이템 기호 제거', supported(['on_equip', '', 'equipped_unit', 'remove_symbol', 'symbol=▼,★', 'permanent', 'x', ''], 'I'), true);
  }

  // ---------- 3-12: 핸드 카드 대상 ----------
  { const MT = { ...T, HA: { n: '응원', t: 'U', lv: 1, race: '휴먼', st: '2 / 0 / 9', coin: '0 / 0 / 0', up: 0, cost: { a: {}, t: 1 } },
                 H3: { n: '삼렙', t: 'U', lv: 3, at: '불', race: '휴먼', st: '1 / 0 / 9', coin: '0 / 0 / 0', up: 0, cost: { a: { 불: 1 }, t: 3 } },
                 H9: { n: '딴종족', t: 'U', lv: 1, race: '엘프', st: '1 / 0 / 9', coin: '0 / 0 / 0', up: 0, cost: { a: {}, t: 1 } },
                 ML: { n: '레벨다운', t: 'M', lv: 1, tm: '공격', cost: { a: {}, t: 1 } } };
    const FX = { HA: [['on_attack', '자신과 종족이 같은 아군 유닛', 'ally_hand_all', 'modify_stats', 'ap=+1;hp=+1', 'hand_then_1turn', 'H1', '']],
                 ML: [['activated', '', 'ally_hand_all', 'modify_level', 'level=-1;filter=무소울부터, 최소 1레벨', 'instant', 'H2', '']] };
    const S = setup(); S.cards = MT; S.effects = FX; initCards(MT, FX);
    put(S, 0, 'ML', 0); put(S, 0, 'HA', 1); handAdd(S.players[0], card('H3')); handAdd(S.players[0], card('H9'));
    act(S, { t: 'ready' }); put(S, 1, 'V', 0); act(S, { t: 'ready' });
    const [h3, h9] = S.players[0].hand.filter(Boolean).filter(h => h.id === 'H3' || h.id === 'H9');
    eq('핸드: 같은 종족만 공체 +1(핸드에 남음)', [(h3.hm || []).length, (h9.hm || []).length], [2, 0]);
    eq('핸드 레벨 -1: 무소울부터, 3레벨 → 2레벨(불1+무1)', [h3.lvOv, h3.costOv], [2, { a: { 불: 1 }, t: 2 }]);
    eq('핸드 레벨 -1: 1레벨은 그대로(최소 1)', h9.lvOv, 1);
    eq('지원 범위: 적 핸드 카드 1 소각', supported(['on_kill', '', 'enemy_hand_card_one', 'destroy', '적 핸드 카드 1 소각', 'instant', 'x', ''], 'U'), true);
  }

  // ---------- 3-13: 파괴한 적 마법 레벨 · 핸드 아이템 교체 ----------
  { const MT = { ...T, KM: { n: '협상', t: 'M', lv: 1, tm: '공격', cost: { a: {}, t: 1 } },
                 EM: { n: '적마법', t: 'M', lv: 4, tm: '공방', cost: { a: {}, t: 4 } },
                 IT: { n: '낡은아이템', t: 'I', lv: 1, cost: { a: {}, t: 1 } }, IX: { n: '옵시디언', t: 'I', lv: 1, cost: { a: {}, t: 1 } } };
    const FX = { KM: [['activated', '', 'enemy_field_unit_1', 'destroy', 'card=적 필드 마법1;condition=마법 레벨≤아군 남은 무소울×2', 'instant', 'K1', ''],
                      ['activated', '조건 충족; 파괴한 적 마법 레벨≥4; 아군 핸드 아이템 존재', 'ally_hand_all', 'transform_card', 'item=옵시디언', 'instant', 'K1', ''],
                      ['activated', '조건 충족; 파괴한 적 마법 레벨≥4; 아군 핸드 아이템 없음', 'ally_hand_all', 'destroy', 'count=1;target=아군 핸드 카드', 'instant', 'K1', '']] };
    const S = setup(); S.cards = MT; S.effects = FX; initCards(MT, FX);
    for (const r of FX.KM) eq('지원 범위: 사신의협상 행 ' + r[6], supported(r, 'M'), true);
    eq('지원 범위: 생성 유소울이 모두 불속성', supported(['activated', '아군 백필드 생성 유소울이 모두 불속성', 'enemy_field_unit_1', 'destroy', 'card=적 필드 마법1;condition=마법 레벨≤아군 남은 무소울×2', 'instant', 'x', ''], 'M'), true);
    handAdd(S.players[0], card('IT')); handAdd(S.players[0], card('K')); S.players[1].soul.t = 9; S.players[0].soul.t = 4;
    put(S, 0, 'KM', 0); act(S, { t: 'ready' }); put(S, 1, 'EM', 0); S.players[0].soul.t = 2; act(S, { t: 'ready' });
    eq('남은 무소울 2×2=4 ≥ 마법 레벨 4: 파괴됨', S.players[1].field.some(x => x && x.kind === 'M'), false);
    eq('아이템이 있으면 1장만 옵시디언으로 교체', S.players[0].hand.filter(Boolean).filter(h => h.id === 'IX').length, 1);
    eq('다른 카드는 그대로', S.players[0].hand.filter(Boolean).some(h => h.id === 'K'), true);
  }

  // ---------- 3-14: 공격턴/방어턴 조건(사용자 확정: 주인의 턴 종류) ----------
  for (const c of ['공격턴', '방어턴']) eq('지원 범위: ' + c, typeof supported(['on_attack', c, 'self', 'modify_stats', 'ap=+1', 'this_attack', 'x', ''], 'U') === 'string', false);

  // ---------- 3-15: 준비턴 남은 무소울(사용자 확정: 공격하는 그 순간 값) ----------
  for (const [v, t] of [['ap=+(준비턴 남은 무소울)', 'modify_stats'], ['AP+(아군·적군 남은 무소울 합)', 'set_attack_power'], ['attack_power=AP+준비턴 잔여 무소울', 'set_attack_power']])
    eq('지원 범위: ' + v, supported(['on_attack', '준비턴', 'self', t, v, 'this_attack', 'x', ''], 'U'), true);
  { const MT = { ...T, HP: { n: '사제', t: 'U', lv: 1, st: '1 / 0 / 9', coin: '0 / 0 / 0', up: 0, cost: { a: {}, t: 1 }, sk: '일반공격' } };
    const FX = { HP: [['on_attack', '준비턴', 'self', 'modify_stats', 'ap=+(준비턴 남은 무소울)', 'this_attack', 'P1', '']] };
    const S = setup(); S.cards = MT; S.effects = FX; initCards(MT, FX);
    S.attacker = 0; put(S, 0, 'HP', 0); S.players[0].soul.t = 3; act(S, { t: 'ready' }); put(S, 1, 'V', 0); act(S, { t: 'ready' });
    eq('남은 무소울 3 → 공격 때 AP +3 (효과 실행)', S.log.some(e => e.e === 'skill' && e.id === 'HP'), true);
  }

  // ---------- 3-16: 자신 파괴시 핸드 1번 칸에 따라 생성 장소가 갈림 ----------
  { const MT = { ...T, NW: { n: '네웨토', t: 'U', lv: 1, st: '0 / 0 / 1', coin: '0 / 0 / 0', up: 0, cost: { a: {}, t: 1 } },
                 PA: { n: '후보A', t: 'U', lv: 1, st: '1 / 0 / 5', coin: '0 / 0 / 0', up: 0, cost: { a: {}, t: 1 } },
                 PM: { n: '후보마법', t: 'M', lv: 2, tm: '공격', cost: { a: { 불: 1 }, t: 2 } }, KL: { n: '킬러', t: 'U', lv: 1, st: '5 / 0 / 5', coin: '0 / 0 / 0', up: 0, cost: { a: {}, t: 1 } } };
    const FX = { NW: [['on_destroy', '아군 핸드 1번이 빈 공간', 'own_player', 'create_card', 'pool=후보마법;to=아군 핸드 1번;selection=random;grade=스페셜;count=1', 'instant', 'N1', ''],
                      ['on_destroy', '아군 핸드 1번이 비어 있지 않음', 'next_ally_field_unit', 'create_card', 'pool=후보A;grade=스페셜;count=1;status=행동불능', 'instant', 'N1', '']] };
    { initCards(MT, FX); for (const r of FX.NW) eq('지원 범위: 네웨토 행', supported(r, 'U'), true); }
    const run = hand => { const S = setup(); S.cards = MT; S.effects = FX; initCards(MT, FX); S.attacker = 1;
      put(S, 1, 'KL', 0); act(S, { t: 'ready' }); put(S, 0, 'NW', 0); for (const h of hand) handAdd(S.players[0], card(h)); act(S, { t: 'ready' }); return S; };
    { const S = run([]); S.players[0].hand = S.players[0].hand.filter(Boolean).filter(h => h.id === 'PM' || false);
      eq('마스터콜링 카드는 무소울만: 속성 요구 없이 총량 2 그대로', S.players[0].hand.filter(Boolean).find(h => h.id === 'PM').costOv, { a: {}, t: 2 });
      eq('핸드 비었을 때: 핸드에 후보마법 1장 생김(필드엔 소환 없음)', [S.log.some(e => e.e === 'toHand' && e.id === 'PM'), S.players[0].field.some(x => x && x.card && x.card.id === 'PA')], [true, false]); }
    { const S = run(['K']);
      eq('필드에 소환된 마스터콜링 유닛은 무소울 구성', S.players[0].field.find(x => x && x.card.id === 'PA').ncs, true);
      eq('핸드에 카드가 있으면: 후보A가 필드에 소환(행동불능), 핸드엔 안 생김', [S.log.some(e => e.e === 'toHand' && e.id === 'PM'), S.players[0].field.some(x => x && x.card && x.card.id === 'PA')], [false, true]); }
    { const S = setup(); S.cards = MT; S.effects = FX; initCards(MT, FX); S.attacker = 1;          // 1번 칸을 일부러 비우고 3번 칸에 카드
      put(S, 1, 'KL', 0); act(S, { t: 'ready' }); put(S, 0, 'NW', 0); S.players[0].hand[2] = card('K'); act(S, { t: 'ready' });
      eq('1번 칸만 비어 있으면(3번 칸에 카드): 핸드 1번 칸에 생성', [S.players[0].hand[0] && S.players[0].hand[0].id, S.players[0].hand[2].id, S.players[0].field.some(x => x && x.card && x.card.id === 'PA')], ['PM', 'K', false]); }
  }

  // ---------- 핸드 칸 고정(12-19 사용자 확정) ----------
  { const S = setup(['U', 'K', 'V', 'U']); const P = S.players[0], ks = P.hand.map(c => c && c.k);
    act(S, { t: 'summon', h: 2, slot: 0 });
    eq('3번 칸 카드를 내면 3번 칸만 빔, 나머지 제자리', P.hand.map(c => c && c.k), [ks[0], ks[1], null, ks[3], null, null]);
    eq('빈칸은 행동 목록에 안 나옴', legalActions(S).some(a => a.h === 2 && a.t !== 'swap'), false); }
  { const S = setup(['U', 'K', 'V']); const P = S.players[0];
    act(S, { t: 'summon', h: 0, slot: 0 }); const top = P.deck.slice(0, 4).map(c => c.k);
    act(S, { t: 'ready' }); act(S, { t: 'ready' });
    eq('핸드 채우기: 빈칸 중 앞 칸부터, 있던 카드는 제자리', P.hand.map(c => c && (c.id === 'L' ? c.k : c.id)), [top[0], 'K', 'V', top[1], top[2], top[3]]); }
  { const S = setup(['U', 'K', 'V', 'U', 'K', 'V']); const P = S.players[0];
    act(S, { t: 'swap', h: 0, to: 2 });
    eq('순서 바꾸기: 두 칸 맞바꿈', P.hand.map(c => c.id), ['V', 'K', 'U', 'U', 'K', 'V']);
    eq('순서만 바꾼 건 셔플을 막지 않음', legalActions(S).some(a => a.t === 'shuffle'), true);
    act(S, { t: 'burn', h: 5 });
    eq('카드를 버리면(6장이 그대로가 아님) 셔플 불가', legalActions(S).some(a => a.t === 'shuffle'), false);
    act(S, { t: 'swap', h: 1, to: 5 });
    eq('빈칸으로 옮기기', [P.hand[1], P.hand[5].id], [null, 'K']); }
  { const S = setup(['U', 'K']); const P = S.players[0]; P.deck = Array.from({ length: 10 }, () => card('L'));
    act(S, { t: 'shuffle' });
    eq('셔플하면 6칸 새로 받음', [P.hand.length, handCount(P)], [6, 6]); }


  // ---------- 3-17: 성장 유닛(3턴째 정해진 아이템 장착) · 핸드에서 소환 조건 ----------
  { const MG = { ...T, GU: { n: '성장유닛', t: 'U', lv: 1, at: '숲', race: '엘프', aff: '없음', st: '1 / 0 / 9', coin: '0 / 0 / 0', up: 0, cost: { a: {}, t: 1 } },
                 WS: { n: '우든스카프', t: 'I', lv: 1, cost: { a: {}, t: 1 } },
                 HS: { n: '핸드소환', t: 'U', lv: 1, at: '숲', race: '엘프', aff: '없음', st: '1 / 0 / 9', coin: '0 / 0 / 0', up: 0, cost: { a: {}, t: 1 } } };
    const FX = { GU: [['turn_start', '턴=3', 'self', 'equip_rule', 'item=우든스카프', 'instant', 'G1', ''],
                      ['on_equip', '', 'equipped_unit', 'modify_stats', 'ap=+1', 'while_equipped', 'G1', ''],
                      ['on_summon', '현재 턴 ≥ 3; 핸드에서 소환', 'self', 'equip_rule', 'item=우든스카프', 'instant', 'G1', '']],
                 WS: [['passive', '', 'equipped_unit', 'modify_stats', 'ap=+1', 'while_equipped', 'W1', '']],
                 HS: [['on_summon', '핸드에서 필드로 소환시', 'self', 'modify_stats', 'ap=+2', 'n_turns:1', 'H1', '']] };
    initCards(MG, FX);
    eq('지원 범위: 성장 유닛 3행(턴 시작·장착 중복 행·소환시)', FX.GU.map(r => supported(r, 'U')), [true, true, true]);
    eq('지원 범위: 핸드에서 필드로 소환시', supported(FX.HS[0], 'U'), true);
    eq('지원 범위: 아이템 착용 제한 없음', supported(['passive', '', 'self', 'equip_rule', '아이템 착용 제한 없음', 'while_on_field', 'x', ''], 'U'), true);
    const mk = turn => { const S = setup(); S.cards = MG; S.effects = FX; initCards(MG, FX); if (turn) S.turn = turn; return S; };
    { const S = mk(); put(S, 0, 'GU', 0); const u = S.players[0].field[0];
      eq('1턴에 소환: 아이템 없음', !!u.item, false);
      act(S, { t: 'ready' }); act(S, { t: 'ready' });                // 1턴 끝
      eq('2턴 시작: 아직 없음', !!S.players[0].field[0].item, false);
      act(S, { t: 'ready' }); act(S, { t: 'ready' });                // 2턴 끝 → 곧 3턴
      const v = S.players[0].field[0];
      eq('3턴이 되기 직전 소울코스트에 정해진 아이템 장착', [v.item && v.item.id, S.turn], ['WS', 3]);
      eq('장착한 아이템 효과가 적용(AP 1→2)', stat(v, 'ap'), 2); }
    { const S = mk(3); put(S, 0, 'GU', 0);
      eq('3턴 이후 핸드에서 소환하면 바로 장착', S.players[0].field[0].item && S.players[0].field[0].item.id, 'WS'); }
    { const S = mk(2); put(S, 0, 'GU', 0);
      eq('2턴 핸드 소환: 아직 아님', !!S.players[0].field[0].item, false); }
    { const S = mk(3); const u0 = put(S, 0, 'HS', 0), u = S.players[0].field[0];
      eq('핸드에서 소환하면 조건 충족 → 능력치 +2', stat(u, 'ap'), 3); }
  }

  { const MF = { ...T, PG: { n: '펭귄장군', t: 'U', lv: 3, at: '물', race: '펭귄', aff: '없음', st: '1 / 0 / 9', coin: '0 / 0 / 0', up: 0, cost: { a: {}, t: 1 } },
                 LI: { n: '낮은템', t: 'I', lv: 2, cost: { a: {}, t: 5 } }, HI: { n: '높은템', t: 'I', lv: 3, cost: { a: {}, t: 5 } } };
    const FXF = { PG: [['on_equip', '장착 아이템 레벨이 자신 레벨 미만', 'equipped_unit', 'equip_rule', '소울 비용 면제', 'instant', 'F1', '']] };
    eq('지원 범위: 소울 비용 면제', supported(FXF.PG[0], 'U'), true);
    const S = setup(); S.cards = MF; S.effects = FXF; initCards(MF, FXF); put(S, 0, 'PG', 0); S.players[0].soul = { a: {}, t: 0 };
    handAdd(S.players[0], card('LI')); handAdd(S.players[0], card('HI'));
    const L = legalActions(S).filter(a => a.t === 'item');
    eq('소울이 0이어도 낮은 레벨 아이템만 장착 가능', L.map(a => S.players[0].hand[a.h].id), ['LI']);
    act(S, L[0]); eq('소울 안 쓰고 장착', [S.players[0].field[0].item.id, S.players[0].soul.t], ['LI', 0]); }


  // ---------- 3-18: 파괴한 유닛 레벨 값 · 핸드 아이템 재생성 · 핸드에 생성(꽃밭) ----------
  { const MP = { ...T, PE: { n: '펭귄', t: 'U', lv: 3, at: '물', race: '펭귄', aff: '없음', st: '1 / 0 / 9', coin: '0 / 0 / 0', up: 0, cost: { a: {}, t: 1 } },
                 BE: { n: '큰유닛', t: 'U', lv: 1, at: '불', race: '휴먼', aff: '없음', st: '5 / 0 / 9', coin: '0 / 0 / 0', up: 0, cost: { a: {}, t: 1 } },
                 TH: { n: '투척', t: 'M', lv: 2, tm: '공격', cost: { a: {}, t: 1 } }, FL: { n: '꽃밭', t: 'L', lp: 1, prod: { a: { 숲: 1 }, t: 1 } },
                 BF: { n: '뷰티', t: 'U', lv: 1, at: '숲', race: '플랜트', aff: '없음', st: '0 / 0 / 1', coin: '0 / 0 / 0', up: 0, cost: { a: {}, t: 1 } },
                 AS: { n: '암살', t: 'M', lv: 1, tm: '공격', cost: { a: {}, t: 1 } } };
    const FX = { TH: [['activated', '적 필드 펭귄 종족 유닛 존재', 'enemy_field_unit_1', 'destroy', '적 필드 펭귄 유닛1 파괴', 'instant', 'T1', ''],
                      ['activated', '적 펭귄 유닛 파괴', 'all_enemies', 'modify_stats', 'ap=-(파괴 유닛 레벨);hp=-(파괴 유닛 레벨)', 'n_turns:1', 'T1', ''],
                      ['activated', '적 필드 펭귄 종족 유닛 없음; 아군 펭귄 유닛', 'all_allies', 'modify_stats', 'ap=+3;hp=+3', 'n_turns:1', 'T1', '']],
                 BF: [['on_destroy', '자신 파괴시', 'ally_empty_slot', 'create_card', '꽃밭 1장', 'instant', 'B1', '']],
                 AS: [['activated', '', 'slot_card', 'destroy', 'target=적군 필드 마법1', 'instant', 'A1', ''],
                      ['activated', '적 필드 마법1 파괴 실패', 'ally_hand_card_one', 'destroy', 'target=아군 핸드 아이템 카드1', 'instant', 'A1', ''],
                      ['activated', '앞 단계에서 파괴한 아군 핸드 아이템 카드 1', 'own_player', 'create_card', 'card=앞 단계에서 파괴한 아군 핸드 아이템 카드1;to=아군 핸드', 'instant', 'A1', '']] };
    initCards(MP, FX);
    eq('지원 범위: 강한펭귄투척·뷰티플라워·성직자암살', [...FX.TH, ...FX.BF, ...FX.AS].map((r, i) => supported(r, i < 3 ? 'M' : i < 4 ? 'U' : 'M')), Array(7).fill(true));
    { const S = setup(); S.cards = MP; S.effects = FX; initCards(MP, FX); S.attacker = 1;      // 시전자 = 공격자(1번), 적 = 0번
      put(S, 1, 'TH', 3); act(S, { t: 'ready' }); put(S, 0, 'BE', 0); put(S, 0, 'PE', 1); S.players.forEach(P => { P.back = []; }); act(S, { t: 'ready' });
      const fx = S.log.filter(e => e.e === 'effect' && e.eff === 'T1');
      eq('적 펭귄 파괴(레벨 3) 뒤 적 필드 유닛 전체 AP/HP -3, 아군 보너스는 안 줌', [S.players[0].field.filter(x => x && x.card.id === 'PE').length, fx.map(e => e.op + ':' + e.n + ':' + (e.cond === false))], [0, ['destroy:1:false', 'modify_stats:1:false', 'modify_stats:0:true']]); }
    { const S = setup(); S.cards = MP; S.effects = FX; initCards(MP, FX); S.attacker = 1;
      put(S, 1, 'PE', 0); put(S, 1, 'TH', 3); act(S, { t: 'ready' }); put(S, 0, 'BE', 0); S.players.forEach(P => { P.back = []; }); act(S, { t: 'ready' });
      const fx = S.log.filter(e => e.e === 'effect' && e.eff === 'T1');
      eq('적에 펭귄이 없으면 아군 펭귄 +3', fx.map(e => e.op + ':' + e.n + ':' + (e.cond === false)), ['destroy:0:true', 'modify_stats:0:true', 'modify_stats:1:false']); }
    { const S = setup(); S.cards = MP; S.effects = FX; initCards(MP, FX); S.attacker = 1;
      put(S, 1, 'BE', 0); act(S, { t: 'ready' }); put(S, 0, 'BF', 0);       // 방어자(0번) 뷰티플라워가 BE에게 맞아 죽음
      S.players.forEach(P => { P.back = []; }); act(S, { t: 'ready' });
      eq('뷰티플라워가 맞아 죽으면 핸드 빈칸 앞에서부터 꽃밭 1장', S.players[0].hand.filter(Boolean).map(h => h.id).filter(x => x === 'FL'), ['FL']); }
    { const S = setup(['U', 'I']); S.cards = MP; S.effects = FX; initCards(MP, FX); S.attacker = 0;
      const old = S.players[0].hand[1]; old.costAdd = 3;
      put(S, 0, 'AS', 0); act(S, { t: 'ready' }); act(S, { t: 'ready' });
      const P = S.players[0], nw = P.hand[1];
      eq('적 마법이 없어 실패 → 핸드 첫 아이템을 소각하고 새로 재생성(변경 없는 새 카드)', [P.grave.some(g => g.id === 'I' && g.k === old.k), nw && nw.id, nw && nw.k !== old.k, nw && nw.costAdd], [true, 'I', true, undefined]); }
  }

  { // 3-19: 마법봉인 = 적 필드 마법을 원본 카드로 적 핸드로
    const MB = { ...T, SE: { n: '봉인', t: 'M', lv: 1, tm: '공격', cost: { a: {}, t: 1 } }, EM: { n: '적마법', t: 'M', lv: 1, tm: '방어', cost: { a: {}, t: 1 } },
                 BE: { n: '큰유닛', t: 'U', lv: 1, at: '불', race: '휴먼', aff: '없음', st: '5 / 0 / 9', coin: '0 / 0 / 0', up: 0, cost: { a: {}, t: 1 } } };
    const FX = { SE: [['activated', '', 'enemy_field_unit_1', 'move_card', 'card=적 필드 마법1;to=적 핸드 빈공간', 'instant', 'S1', '']] };
    initCards(MB, FX);
    eq('지원 범위: 마법봉인', supported(FX.SE[0], 'M'), true);
    { const S = setup(); S.cards = MB; S.effects = FX; initCards(MB, FX); S.attacker = 1;
      put(S, 1, 'SE', 3); act(S, { t: 'ready' }); put(S, 0, 'EM', 0); S.players.forEach(P => { P.back = []; }); act(S, { t: 'ready' });
      const P0 = S.players[0];
      eq('적 필드 마법이 적 핸드로 돌아감', [P0.field.some(x => x && x.card.id === 'EM'), P0.hand.some(h => h && h.id === 'EM')], [false, true]); }
  }

  { // 3-19: 리절렉션 = 소각장 맨 위 유닛 소환(필드 맨 뒤), 빛 속성이면 양쪽 필드 유닛 AP/HP +2(그 턴)
    const RS = { ...T, RE: { n: '리절', t: 'M', lv: 1, tm: '공방', cost: { a: {}, t: 1 } },
                 LU: { n: '빛유닛', t: 'U', lv: 1, at: '빛', race: '휴먼', aff: '없음', st: '1 / 0 / 5', coin: '0 / 0 / 0', up: 0, cost: { a: {}, t: 1 } } };
    const FX = { RE: [['activated', '아군 소각장 맨 위 카드가 유닛', 'last_ally_field_unit', 'move_card', 'from=아군 소각장 맨 위;to=아군 필드 맨 뒤;count=1', 'instant', 'R1', ''],
                      ['activated', '앞 행에서 소환한 유닛이 빛 속성', 'both_sides', 'modify_stats', 'ap=+2;hp=+2', 'n_turns:1', 'R1', '']] };
    initCards(RS, FX);
    eq('지원 범위: 리절렉션', FX.RE.map(r => supported(r, 'M')), [true, true]);
    { const S = setup(); S.cards = RS; S.effects = FX; initCards(RS, FX); S.attacker = 0;
      S.players[0].grave.push({ id: 'LU', k: 999 });
      put(S, 0, 'RE', 3); act(S, { t: 'ready' }); act(S, { t: 'ready' });
      const P = S.players[0], u = P.field.find(x => x && x.kind === 'U');
      eq('소각장 맨 위 빛 유닛이 필드로, 소각장에서 빠짐', [!!u && u.card.id, P.grave.some(g => g.k === 999)], ['LU', false]); }
  }

  { // 3-19: 랜드트랩퍼 = 유닛에게 파괴되면 상대 LP -1 (마법 등 효과로 죽으면 발동 안 함)
    const LT = { ...T, LT: { n: '트랩퍼', t: 'U', lv: 1, at: '대지', race: '휴먼', aff: '없음', st: '0 / 0 / 1', coin: '0 / 0 / 0', up: 0, cost: { a: {}, t: 1 } },
                 BE: { n: '큰유닛', t: 'U', lv: 1, at: '불', race: '휴먼', aff: '없음', st: '5 / 0 / 9', coin: '0 / 0 / 0', up: 0, cost: { a: {}, t: 1 } } };
    const FX = { LT: [['on_destroy', '자신 파괴시, 상대 LP가 0보다 클 때', 'opponent', 'modify_lp', 'LP=-1', 'instant', 'L1', '']] };
    initCards(LT, FX);
    eq('지원 범위: 랜드트랩퍼', supported(FX.LT[0], 'U'), true);
    { const S = setup(); S.cards = LT; S.effects = FX; initCards(LT, FX); S.attacker = 1; S.players[1].lp = 4;
      put(S, 1, 'BE', 0); act(S, { t: 'ready' }); put(S, 0, 'LT', 0); S.players.forEach(P => { P.back = []; }); act(S, { t: 'ready' });
      eq('트랩퍼가 맞아 죽으면 상대(1번) LP 4 → 3', S.log.filter(e => e.e === 'lp').map(e => [e.p, e.lp]), [[1, 3]]); }
  }

  { // 3-19: 라이트스프링 = 적 필드 유닛 수만큼 적 전체 AP 감소(그 턴), 프로즌노바 = 각 유닛 유지비+1만큼
    const LS = { ...T, LS: { n: '라이트스프링', t: 'M', lv: 1, tm: '공격', cost: { a: {}, t: 1 } }, FN: { n: '노바', t: 'M', lv: 1, tm: '공격', cost: { a: {}, t: 1 } },
                 E1: { n: '적1', t: 'U', lv: 1, at: '불', race: '휴먼', aff: '없음', st: '5 / 0 / 9', coin: '0 / 0 / 0', up: 2, cost: { a: {}, t: 1 } },
                 E2: { n: '적2', t: 'U', lv: 1, at: '불', race: '휴먼', aff: '없음', st: '5 / 0 / 9', coin: '0 / 0 / 0', up: 0, cost: { a: {}, t: 1 } } };
    const FX = { LS: [['activated', '감소량=적군 필드 유닛 수', 'all_enemies', 'modify_stats', 'ap=-(적군 필드 유닛 수)', 'n_turns:1', 'LS1', '']],
                 FN: [['activated', '', 'all_enemies', 'modify_stats', 'ap=-(자신의 유지비+1)', 'n_turns:1', 'FN1', '']] };
    initCards(LS, FX);
    for (const [name, M, exp] of [['라이트스프링', 'LS', [2, 2]], ['프로즌노바', 'FN', [3, 1]]]) {
      const S = setup(); S.cards = LS; S.effects = FX; initCards(LS, FX); S.attacker = 1;
      let seen = null; const pu = S.log.push.bind(S.log); S.log.push = (...x) => { for (const e of x) if (e.e === 'effect' && e.eff === M + '1') seen = S.players[0].field.filter(Boolean).map(u => u.mods.filter(m => m.s === 'ap').reduce((t, m) => t + m.d, 0)); return pu(...x); };
      put(S, 1, M, 3); act(S, { t: 'ready' }); put(S, 0, 'E1', 0); put(S, 0, 'E2', 1); S.players.forEach(P => { P.back = []; }); act(S, { t: 'ready' });
      const ev = S.log.filter(e => e.e === 'effect' && e.eff === M + '1');
      eq(name + ': 적 유닛 AP 5 → ' + exp.join(','), [ev.map(e => e.n), seen], [[2], exp.map(x => -x)]);
    }
  }

  { // 3-20: 디스인첸트 = 필드의 디스인첸트 마법 수만큼 양 진영 첫 칸부터 인첸트 1장씩 파괴(발동 전)
    const DT = { ...T, DE: { n: '디스', t: 'M', lv: 2, tm: '공격', de: 1, cost: { a: {}, t: 1 } }, DD: { n: '디스방', t: 'M', lv: 2, tm: '방어', de: 1, cost: { a: {}, t: 1 } }, E4: { n: '적칸2공방', t: 'E', lv: 1, tm: '공방', side: 'foe', slot: 1, keep: '3', up: 0, cost: { a: {}, t: 1 } } };
    const run = (list) => {   // list = [[플레이어, 카드]]: 공격자 마법은 먼저, 방어자 마법은 공격자 레디 뒤
      const S = setup(['E1', 'E2', 'E4']); S.cards = DT; initCards(DT, {});
      act(S, { t: 'enchant', h: 0 }); act(S, { t: 'enchant', h: 1 }); act(S, { t: 'enchant', h: 2 });   // 상대 1·2칸, 내 2칸
      list.filter(x => x[0] === 0).forEach((x, i) => put(S, 0, x[1], i)); act(S, { t: 'ready' });
      list.filter(x => x[0] === 1).forEach((x, i) => put(S, 1, x[1], i)); act(S, { t: 'ready' });
      return [S.log.filter(e => e.e === 'disenchant').map(e => [e.field, e.slot]), S.players[1].ench.map(x => x.length), S.players[0].ench.map(x => x.length), S.players[0].grave.length];
    };
    eq('디스인첸트 1장(내 필드): 양쪽 첫 인첸트', run([[0, 'DE']]).slice(0, 3), [[[0, 1], [1, 0]], [0, 1, 0, 0, 0], [0, 0, 0, 0, 0]]);
    eq('디스인첸트 1장(방어자 필드에 있어도 셈)', run([[1, 'DD']]).slice(0, 2), [[[0, 1], [1, 0]], [0, 1, 0, 0, 0]]);
    eq('디스인첸트 2장(양 진영 1장씩): 양쪽 두 칸', run([[0, 'DE'], [1, 'DD']]).slice(0, 2), [[[0, 1], [1, 0], [1, 1]], [0, 0, 0, 0, 0]]);
  }

  { // 3-20: 양손무기투척 = 아군 첫 장비능력 유닛 AP만큼 적 맨앞·맨뒤에 방체 단계별(유닛 1장이면 1번만), 장비능력 유닛이 없으면 발동 안 함
    const TH = { ...T, TH: { n: '양손', t: 'M', lv: 1, tm: '공격', cost: { a: {}, t: 1 } },
      AX: { n: '장비병', t: 'U', lv: 1, st: '4 / 0 / 9', coin: '0 / 0 / 0', up: 0, eq: ['장비'], cost: { a: {}, t: 1 } },
      BE: { n: '야수병', t: 'U', lv: 1, st: '4 / 0 / 9', coin: '0 / 0 / 0', up: 0, eq: ['야수'], cost: { a: {}, t: 1 } },
      T1: { n: '적1', t: 'U', lv: 1, st: '1 / 2 / 9', coin: '0 / 0 / 0', up: 0, cost: { a: {}, t: 1 } } };
    const FX = { TH: [['activated', '아군 필드 장비능력 유닛 존재', 'both_sides', 'deal_damage', 'amount=아군 첫 장비능력 유닛 AP;targets=적 맨앞·맨뒤;type=방체 단계별', 'instant', 'TH1', '']] };
    const run = (mine, foes) => {
      const S = setup(); S.cards = TH; S.effects = FX; initCards(TH, FX);
      let snap = [[0, 0]].slice(1); const pu = S.log.push.bind(S.log);
      S.log.push = (...x) => { for (const e of x) if (e.e === 'effect' && e.eff === 'TH1') snap = S.players[1].field.map(u => u && u.kind === 'U' ? [u.dmg, u.dpDmg || 0] : null).filter(Boolean); return pu(...x); };
      mine.forEach((id, i) => put(S, 0, id, i)); put(S, 0, 'TH', 4); act(S, { t: 'ready' });
      foes.forEach((id, i) => put(S, 1, id, i * 2)); S.players.forEach(P => { P.back = []; }); act(S, { t: 'ready' });
      return snap;
    };
    eq('양손무기투척: 적 1장 = 1번만(앞 유닛은 먼저 유닛 공격으로 HP2, 마법으로 DP2+HP2)', run(['AX'], ['T1']), [[4, 2]]);
    eq('양손무기투척: 적 2장 = 맨앞·맨뒤 각각', run(['AX'], ['T1', 'T1']), [[4, 2], [2, 2]]);
    eq('양손무기투척: 장비능력 유닛 없으면 발동 안 함', run(['BE'], ['T1']), [[2, 0]]);
  }

  { // 3-20: 천계의심판 = 적 필드 마법1 파괴 후 그 칸 다음에 저스티스(마법) 생성, 뒤 카드는 밀림, 밀 빈칸이 없으면 생성 안 됨
    const CJ = { ...T, CJ: { n: '천계의심판', t: 'M', lv: 2, tm: '공격', cost: { a: {}, t: 1 } }, JU: { n: '저스티스', t: 'M', lv: 2, tm: '방어', cost: { a: {}, t: 1 } } };
    const FX = { CJ: [['activated', '', 'enemy_field_unit_1', 'destroy', 'target=적 필드 마법1', 'instant', 'CJ1', ''],
                      ['activated', '앞 단계 적 필드 마법1 파괴 후', 'next_enemy_field_unit', 'create_card', 'card=저스티스;count=1;to=적 필드 다음 위치', 'instant', 'CJ1', '']] };
    const run = foe => {
      const S = setup(); S.cards = CJ; S.effects = FX; initCards(CJ, FX);
      put(S, 0, 'CJ', 4); act(S, { t: 'ready' });
      foe.forEach((id, i) => { if (id) put(S, 1, id, i); }); S.players.forEach(P => { P.back = []; });
      act(S, { t: 'ready' });
      eq('저스티스 생성 위치 및 같은 전투 발동', S.log.filter(e=>e.id==='JU'&&['magicMade','magic'].includes(e.e)).map(e=>[e.e,e.slot]),foe[0]?[['magicMade',2],['magic',2]]:[]);
      return S.players[1].field.map(x => x ? (x.kind === 'M' ? 'M:' + CJ[x.card.id].n : 'U') : '-');
    };
    eq('천계의심판: [유닛,마법,-,유닛] → 저스티스 발동 후 칸 비움', run(['V', 'D2', null, 'V']).slice(0, 5), ['U', '-', '-', 'U', '-']);
    eq('천계의심판: [-,마법,유닛×3] → 밀 빈칸 없음, 생성 안 됨', run([null, 'D2', 'V', 'V', 'V']), ['-', '-', 'U', 'U', 'U']);
  }

  { // 3-20: 마법복제 = 바로 뒤 칸의 마법(마법복제 아님, 덱포인트 50 미만)을 복사해 그 칸에 생성, 뒤는 밀림, 빈칸 없으면 복사 안 됨
    const CP = { ...T, CP: { n: '마법복제', t: 'M', lv: 1, tm: '공격', dp: 45, cost: { a: {}, t: 1 } }, X2: { n: '작은마법', t: 'M', lv: 1, tm: '공격', dp: 30, cost: { a: {}, t: 1 } },
                 X3: { n: '큰마법', t: 'M', lv: 1, tm: '공격', dp: 60, cost: { a: {}, t: 1 } } };
    const FX = { CP: [['activated', '다음 위치 카드가 마법복제가 아님; 덱 포인트 < 50', 'ally_empty_slot', 'create_card', 'card=아군 필드 다음 위치의 마법 복사본;count=1;to=next_location', 'instant', 'CP1', '']] };
    const run = mine => {
      const S = setup(); S.cards = CP; S.effects = FX; initCards(CP, FX);
      mine.forEach((id, i) => { if (id) put(S, 0, id, i); }); S.players.forEach(P => { P.back = []; });
      act(S, { t: 'ready' }); act(S, { t: 'ready' });
      return S.log.filter(e => e.e === 'magic').map(e => CP[e.id].n);
    };
    eq('마법복제: 바로 뒤 마법 복사 → 두 번 발동', run(['CP', 'X2']), ['마법복제', '작은마법', '작은마법']);
    eq('마법복제: 덱포인트 60이면 복사 안 됨', run(['CP', 'X3']), ['마법복제', '큰마법']);
    eq('마법복제: 바로 뒤가 유닛이면 안 됨', run(['CP', 'V', 'X2']), ['마법복제', '작은마법']);
    eq('마법복제: 바로 뒤가 마법복제면 안 됨', run(['CP', 'CP']), ['마법복제', '마법복제']);
    eq('마법복제: 빈칸이 없으면 복사 안 됨', run(['CP', 'X2', 'V', 'V', 'V']), ['마법복제', '작은마법']);
  }

  { // 3-20: 종족번식 = 칸이 붙은 동일 유닛 둘이면 두 번째 유닛(+아이템)을 맨 뒤에 복사 소환, 사이에 빈칸이 있으면 안 생김
    const BR = { ...T, BR: { n: '종족번식', t: 'M', lv: 1, tm: '공방', cost: { a: {}, t: 1 } } };
    const FX = { BR: [['activated', '인접한 아군 유닛 2장이 동일 유닛', 'last_ally_field_unit', 'create_card', 'card=두번째 위치 유닛 복사본;count=1;to=맨 뒤', 'instant', 'BR1', '']] };
    const run = (mine, withItem) => {
      const S = setup(withItem ? ['I'] : []); S.cards = BR; S.effects = FX; initCards(BR, FX);
      mine.forEach((id, i) => { if (id) put(S, 0, id, i); });
      if (withItem) act(S, { t: 'item', h: 0, slot: 1 });
      put(S, 0, 'BR', 4); S.players.forEach(P => { P.back = []; });
      let snap = null; const pu = S.log.push.bind(S.log);
      S.log.push = (...x) => { for (const e of x) if (e.e === 'effect' && e.eff === 'BR1') snap = S.players[0].field.map(u => u ? (u.kind === 'M' ? 'M' : T[u.card.id].n + (u.item ? '+' + T[u.item.id].n : '')) : '-'); return pu(...x); };
      act(S, { t: 'ready' }); act(S, { t: 'ready' });
      return snap;
    };
    eq('종족번식: 마법이 맨 뒤 칸을 차지해 자리 없음', run(['U', 'U', null, 'K']).slice(0, 5), ['유닛', '유닛', '-', '약골', 'M']);
    eq('종족번식: 두 번째 유닛의 아이템도 복사', run(['U', 'U'], true), ['유닛', '유닛+칼', '-', '-', 'M']);
    eq('종족번식: 사이에 빈칸이 있으면 안 생김', run(['U', null, 'U']), ['유닛', '-', '유닛', '-', 'M']);
  }

  { // 3-21: 데스자르 = 자신 파괴시 "데스애쉬 1장"을 자기 뒤쪽 첫 빈칸에 생성
    const S = setup(); S.cards = { ...T, DZ: { n: '데스자르', t: 'U', lv: 1, st: '0 / 0 / 1', coin: '0 / 0 / 0', up: 0, cost: { a: {}, t: 1 } },
      DA: { n: '데스애쉬', t: 'U', lv: 1, st: '0 / 0 / 3', coin: '0 / 0 / 0', up: 0, cost: { a: {}, t: 1 } } };
    S.effects = { DZ: [['on_destroy', '자신 파괴시', 'next_ally_field_unit', 'create_card', '데스애쉬 1장', 'instant', 'DZ1', '']] }; initCards(S.cards, S.effects);
    put(S, 0, 'U', 0); S.players[0].field[0].base.ap = 3; act(S, { t: 'ready' });
    put(S, 1, 'DZ', 0); S.players.forEach(P => { P.back = []; }); act(S, { t: 'ready' });
    eq('데스자르: 파괴되면 다음 칸에 데스애쉬', S.players[1].field.map(u => u ? S.cards[u.card.id].n : '-').slice(0, 3), ['-', '데스애쉬', '-']); }

  { // 3-21: 소드포징 = 아군 필드에서 아이템을 장착한 유닛 전부 공방체 +1(그 아이템이 있는 동안 영구), 아이템 없는 유닛은 그대로
    const SF = { ...T, SF: { n: '소드포징', t: 'M', lv: 1, tm: '공격', cost: { a: {}, t: 1 } } };
    const FX = { SF: [['activated', '아군 필드에서 아이템을 장착한 유닛', 'equipped_unit', 'modify_stats', 'item_ap=+1;item_dp=+1;item_hp=+1', 'permanent', 'SF1', '']] };
    const S = setup(['I']); S.cards = SF; S.effects = FX; initCards(SF, FX);
    put(S, 0, 'U', 0); put(S, 0, 'U', 1); act(S, { t: 'item', h: 0, slot: 0 }); put(S, 0, 'SF', 4);
    const st = u => [stat(u, 'ap'), stat(u, 'dp'), stat(u, 'hp')];
    const b0 = [S.players[0].field[0], S.players[0].field[1]].map(st);
    let a1 = null; const pu = S.log.push.bind(S.log);
    S.log.push = (...x) => { for (const e of x) if (e.e === 'effect' && e.eff === 'SF1') a1 = [S.players[0].field[0], S.players[0].field[1]].map(st); return pu(...x); };
    act(S, { t: 'ready' }); put(S, 1, 'V', 0); act(S, { t: 'ready' });
    eq('소드포징: 아이템 유닛만 +1/+1/+1', a1.map((x, i) => x.map((v, j) => v - b0[i][j])), [[1, 1, 1], [0, 0, 0]]); }

  { // 3-21: 홀오브어비스 = 이름 글자 수가 적 핸드 카드 수와 같은 유닛은 제외, 나머지 적 전체 AP·DP 부호 반대로(음수, 그 턴)
    const HA = { ...T, HA: { n: '홀', t: 'M', lv: 1, tm: '공격', cost: { a: {}, t: 1 } },
      U2: { n: '가나', t: 'U', lv: 1, st: '5 / 3 / 9', coin: '0 / 0 / 0', up: 0, cost: { a: {}, t: 1 } }, U3: { n: '가나다', t: 'U', lv: 1, st: '5 / 3 / 9', coin: '0 / 0 / 0', up: 0, cost: { a: {}, t: 1 } } };
    const FX = { HA: [['activated', '적군 핸드 카드 수와 적군 필드 카드 이름 수가 일치하는 유닛 제외', 'all_enemies', 'set_stats', 'ap=-현재AP(부호 반전);dp=-현재DP(부호 반전)', 'n_turns:1', 'HA1', '']] };
    const S = setup(); S.cards = HA; S.effects = FX; initCards(HA, FX);
    put(S, 0, 'HA', 4); act(S, { t: 'ready' });
    put(S, 1, 'U2', 0); put(S, 1, 'U3', 1); S.players[1].hand = Array(6).fill(null); handAdd(S.players[1], card('L')); handAdd(S.players[1], card('L')); handAdd(S.players[1], card('L'));   // 적 핸드 3장
    let snap = null; const pu = S.log.push.bind(S.log);
    S.log.push = (...x) => { for (const e of x) if (e.e === 'effect' && e.eff === 'HA1') snap = S.players[1].field.slice(0, 2).map(u => [stat(u, 'ap'), stat(u, 'dp')]); return pu(...x); };
    act(S, { t: 'ready' });
    eq('홀오브어비스: 이름 2자는 음수, 이름 3자(=핸드 3장)는 제외', snap, [[-5, -3], [5, 3]]); }

  { // 3-21: 트랜스랭크 = S랭크는 소환 시 5턴 상태, 해제되면 한 단계 낮은 랭크(A→B)로 교체되며 다시 5턴, C가 되면 상태 없음
    const rk = (n, r, lv) => ({ n, t: 'U', rk: r, lv, st: '0 / 0 / 9', coin: '0 / 0 / 0', up: 0, cost: { a: {}, t: 1 } });
    const TR = { ...T, TS: rk('커시드', 'S', 1), TA: rk('커시드', 'A', 3), TB: rk('커시드', 'B', 6), TC: rk('커시드', 'C', 4) };
    const FX = { TS: [['on_summon', 'S랭크 카드', 'self', 'apply_status', 'status=트랜스랭크', 'n_turns:5', 'TS1', '']] };
    const S = setup(); S.cards = TR; S.effects = FX; initCards(TR, FX);
    put(S, 0, 'TS', 0); const seen = [];
    for (let i = 0; i < 120 && S.phase !== 'over'; i++) {
      const u = S.players[0].field[0]; const id = u && u.card.id;
      if (id && seen.at(-1)?.[0] !== id) seen.push([id, (u.st || []).map(x => x.name).join(',')]);
      S.players.forEach(P => { P.life = 50; while (P.deck.length < 20) P.deck.push(card('L')); }); act(S, { t: 'ready' });
    }
    eq('트랜스랭크: S → A → B → C 순서(C는 상태 없음)', seen, [['TS', '트랜스랭크'], ['TA', '트랜스랭크'], ['TB', '트랜스랭크'], ['TC', '']]); }

  { // 3-22: 하이파 = 자신 파괴시 아군 다음 유닛 코인 +1(그 턴만)
    const S = setup(); S.cards = { ...T, HY: { n: '하이파', t: 'U', lv: 1, st: '0 / 0 / 1', coin: '0 / 0 / 0', up: 0, cost: { a: {}, t: 1 } },
      CO: { n: '코인유닛', t: 'U', lv: 1, st: '1 / 0 / 9', coin: '+C1 / 0 / 0', up: 0, cost: { a: {}, t: 1 } } };
    S.effects = { HY: [['on_destroy', '', 'next_ally_field_unit', 'modify_coin', 'coin=+1', 'instant', 'HY1', '']] }; initCards(S.cards, S.effects);
    put(S, 0, 'U', 0); S.players[0].field[0].base.ap = 3; act(S, { t: 'ready' });
    put(S, 1, 'HY', 0); put(S, 1, 'CO', 1); S.players.forEach(P => { P.back = []; });
    let n = null; const pu = S.log.push.bind(S.log);
    S.log.push = (...x) => { for (const e of x) if (e.e === 'skip' && e.id === 'CO' && n == null) n = S.players[1].field[1].coinEff && S.players[1].field[1].coinEff.ap && S.players[1].field[1].coinEff.ap.n; return pu(...x); };
    act(S, { t: 'ready' });
    eq('하이파: 다음 유닛 AP 코인 1개 → 2개', n, 2); }

  { // 3-22: 연합공격(같은 능력 다른 아군 수) + 파이브플레임(싸운 적 제외 전체 HP 피해)
    const S = setup(); S.cards = { ...T, AL: { n: '연합', t: 'U', lv: 1, st: '2 / 0 / 9', coin: '0 / 0 / 0', up: 0, cost: { a: {}, t: 0 } },
      FF: { n: '파이브플레임', t: 'U', lv: 1, st: '0 / 0 / 1', coin: '0 / 0 / 0', up: 0, cost: { a: {}, t: 0 } } };
    const A = ['on_attack', '아군 필드 내 자신과 동일한 능력의 유닛 수', 'self', 'add_bonus_damage', 'damage=+(동일 능력 아군 유닛 수만큼);filter=피해량 가산', 'this_attack', 'X00030', ''];
    S.effects = { AL: [A], FF: [['on_destroy', '', 'all_enemies', 'deal_damage', '피해량=자신 코인 앞면 수; 적 전투 유닛 제외', 'instant', 'X00386', '']] }; initCards(S.cards, S.effects);
    put(S, 0, 'AL', 0); put(S, 0, 'AL', 1); put(S, 0, 'AL', 2); act(S, { t: 'ready' }); put(S, 1, 'U', 0); act(S, { t: 'ready' });
    const hit = S.log.find(e => e.e === 'hit' && e.kind === 'attack' && e.from === 0);
    eq('연합공격: 다른 같은능력 2명 → 2+2=4', hit && hit.atk, 4); }

  { // 3-22: 모래의바다 = 상대 덱 맨 위에 모래언덕을 (아군 프론트필드 빈칸 수)장 추가
    const SC = { ...T, SS: { n: '모래의바다', t: 'M', lv: 1, tm: '공격', cost: { a: {}, t: 1 } }, SD: { n: '모래언덕', t: 'U', lv: 1, st: '0 / 0 / 1', coin: '0 / 0 / 0', up: 0, cost: { a: {}, t: 1 } } };
    const FX = { SS: [['activated', '', 'enemy_player', 'deck_rule', 'add_to_top=모래언덕;count=아군 프론트필드 빈 공간 수', 'instant', 'SS1', '']] };
    const S = setup(); S.cards = SC; S.effects = FX; initCards(SC, FX);
    put(S, 0, 'SS', 4); put(S, 0, 'V', 0); act(S, { t: 'ready' });
    const before = S.players[1].deck.length; act(S, { t: 'ready' });
    const P1 = S.players[1], top = [...P1.deck, ...P1.hand].filter(x => x && x.id === 'SD').length;   // 같은 턴 끝 핸드 채우기로 뽑혔을 수 있어 핸드 포함
    eq('모래의바다: 빈칸 3칸(쓴 마법 칸은 차 있음) → 모래언덕 3장이 상대 덱·핸드로', top, 3); }

  { // 3-22: 플레어윈드 = 아군 남은 무소울 > 적 남은 무소울이면 피해 4 → 5
    const FC = { ...T, FW: { n: '플레어윈드', t: 'M', lv: 1, tm: '공격', cost: { a: {}, t: 1 } } };
    const FX = { FW: [['activated', '', 'all_enemies', 'deal_damage', 'damage=4;type=방체 단계별', 'instant', 'FW1', ''],
                      ['activated', '아군 남은 무소울 > 적 남은 무소울', 'self', 'add_bonus_damage', 'damage=+1', 'instant', 'FW2', '']] };
    const run = (my, foe) => {
      const S = setup(); S.cards = FC; S.effects = FX; initCards(FC, FX);
      put(S, 0, 'FW', 4); act(S, { t: 'ready' }); put(S, 1, 'U', 0); S.players[0].soul.t = my; S.players[1].soul.t = foe;
      let d = null; const pu = S.log.push.bind(S.log); S.log.push = (...x) => { for (const e of x) if (e.e === 'effect' && e.eff === 'FW1' && d == null) { const U1 = S.players[1].field[0]; d = U1 ? U1.dmg : null; } return pu(...x); };
      act(S, { t: 'ready' }); return d;
    };
    const a = run(5, 1), b = run(1, 5);
    eq('플레어윈드: 소울 많으면 피해 한 칸 더(5 > 4)', a - b, 1); }

  { // 3-22: 폴리모프 = 핸드 첫 비만능 유닛과 장착계열이 다른 적 유닛에게만 상태
    const mk = (n, eq) => ({ n, t: 'U', lv: 1, st: '5 / 0 / 9', coin: '0 / 0 / 0', up: 0, eq, cost: { a: {}, t: 1 } });
    const PC = { ...T, PM: { n: '폴리모프', t: 'M', lv: 1, tm: '공격', cost: { a: {}, t: 1 } }, QA: mk('장비유닛', ['장비']), QB: mk('마법유닛', ['마법']), QU: mk('만능유닛', ['만능']), QH: mk('핸드유닛', ['장비']) };
    const FX = { PM: [['activated', '만능 제외 아군 핸드 유닛 1과 능력이 다른 적군 필드 유닛', 'all_enemies', 'apply_status', 'status=폴리모프', 'n_turns:2', 'PM1', '']] };
    const S = setup(); S.cards = PC; S.effects = FX; initCards(PC, FX);
    handAdd(S.players[0], card('QU')); handAdd(S.players[0], card('QH'));
    put(S, 0, 'PM', 4); act(S, { t: 'ready' }); put(S, 1, 'QA', 0); put(S, 1, 'QB', 1);
    let hp = null; const pu = S.log.push.bind(S.log); S.log.push = (...x) => { for (const e of x) if (e.e === 'effect' && e.eff === 'PM1' && hp == null) hp = S.players[1].field.slice(0, 2).map(u => stat(u, 'hp')); return pu(...x); };
    act(S, { t: 'ready' });
    eq('폴리모프: 핸드 첫 비만능=장비 → 장비 유닛은 그대로(HP9), 마법 유닛은 HP2', hp, [9, 2]); }

  { // 3-22: 도깨비씨름(레벨 4 이상 적만 행동불능) + 숫자·기호 섞인 값(카룸무의외투)
    const mk = (n, lv) => ({ n, t: 'U', lv, st: '1 / 0 / 9', coin: '0 / 0 / 0', up: 0, cost: { a: {}, t: 1 } });
    const DC = { ...T, DG: { n: '도깨비씨름', t: 'M', lv: 1, tm: '공격', cost: { a: {}, t: 1 } }, L3: mk('삼렙', 3), L4: mk('사렙', 4) };
    const FX = { DG: [['activated', '레벨 ≥4', 'all_enemies', 'apply_status', 'status=행동불능;condition=level>=4', 'instant', 'DG1', '']] };
    const S = setup(); S.cards = DC; S.effects = FX; initCards(DC, FX);
    put(S, 0, 'DG', 4); act(S, { t: 'ready' }); put(S, 1, 'L3', 0); put(S, 1, 'L4', 1);
    let st = null; const pu = S.log.push.bind(S.log); S.log.push = (...x) => { for (const e of x) if (e.e === 'effect' && e.eff === 'DG1' && st == null) st = S.players[1].field.slice(0, 2).map(u => !!(u.st && u.st.some(x => x.name === '행동불능'))); return pu(...x); };
    act(S, { t: 'ready' });
    eq('도깨비씨름: 레벨3 유닛은 그대로, 레벨4 유닛만 상태', st, [false, true]);
    eq('값 섞임: ap=+1;dp=★1;hp=+3 지원', supported(['passive', '', 'equipped_unit', 'modify_stats', 'ap=+1;dp=★1;hp=+3', 'while_equipped', 'X', ''], 'I'), true); }

  { // 3-22: 마녀의선물 = 장비능력 유닛(아군·적군) 중 아이템 없는 유닛에게 저주과 장착
    const mk = (n, eq) => ({ n, t: 'U', lv: 1, st: '1 / 0 / 9', coin: '0 / 0 / 0', up: 0, eq, cost: { a: {}, t: 1 } });
    const WC = { ...T, WG: { n: '마녀의선물', t: 'M', lv: 1, tm: '공격', cost: { a: {}, t: 1 } }, AA: mk('장비A', ['장비']), AB: mk('마법B', ['마법']), SW: { n: '검', t: 'I', lv: 1, eq: ['장비'], cost: { a: {}, t: 0 } }, CU: { n: '저주과', t: 'I', lv: 1, eq: ['만능'], cost: { a: {}, t: 0 } } };
    const FX = { WG: [['activated', '장비를 착용한 아군·적군 유닛', 'both_sides', 'equip_card', 'card=저주과;scope=양 진영 장비 유닛', 'while_equipped', 'WG1', '']] };
    const S = setup(); S.cards = WC; S.effects = FX; initCards(WC, FX);
    put(S, 0, 'AA', 0); put(S, 0, 'AB', 1); put(S, 0, 'WG', 4); act(S, { t: 'ready' }); put(S, 1, 'AA', 0); put(S, 1, 'AA', 1);
    S.players[1].field[1].item = { id: 'SW', k: 999 };
    let it = null; const pu = S.log.push.bind(S.log); S.log.push = (...x) => { for (const e of x) if (e.e === 'effect' && e.eff === 'WG1' && it == null) it = [S.players[0].field[0], S.players[0].field[1], S.players[1].field[0], S.players[1].field[1]].map(u => u.item ? u.item.id : null); return pu(...x); };
    act(S, { t: 'ready' });
    eq('마녀의선물: 아군 장비유닛·적 장비유닛(맨몸)에 저주과, 마법유닛·이미 낀 유닛은 그대로', it, ['CU', null, 'CU', 'SW']); }

  { // 3-22: 사냥준비 = 레인져 소속 아군에게만 숲잠입(백필드 가을의물든숲 수만큼 AP/HP)
    const mk = (n, aff) => ({ n, t: 'U', lv: 1, st: '1 / 0 / 5', coin: '0 / 0 / 0', up: 0, aff, cost: { a: {}, t: 1 } });
    const HC = { ...T, HP: { n: '사냥준비', t: 'M', lv: 1, tm: '공격', cost: { a: {}, t: 1 } }, RG: mk('레인져유닛', '레인져'), XX: mk('타소속유닛', '기사단'), FO: { n: '가을의물든숲', t: 'L', lp: 1, prod: { a: { 숲: 1 }, t: 1 } } };
    const FX = { HP: [['activated', '레인져 소속', 'all_allies', 'apply_status', 'status=숲잠입;filter=AP/HP+(가을의물든숲 수)', 'n_turns:2', 'HP1', '']] };
    const S = setup(); S.cards = HC; S.effects = FX; initCards(HC, FX);
    put(S, 0, 'RG', 0); put(S, 0, 'XX', 1); put(S, 0, 'HP', 4); S.players[0].back = [card('FO'), card('FO')];
    let r = null; const pu = S.log.push.bind(S.log); S.log.push = (...x) => { for (const e of x) if (e.e === 'effect' && e.eff === 'HP1' && r == null) r = S.players[0].field.slice(0, 2).map(u => [stat(u, 'ap'), stat(u, 'hp')]); return pu(...x); };
    act(S, { t: 'ready' }); act(S, { t: 'ready' });
    eq('사냥준비: 레인져 유닛만 AP/HP +2(숲 2장), 타 소속은 그대로', r, [[3, 7], [1, 5]]); }

  { // 3-23: 매직인플렉션 = 양 진영 필드 마법 수(자기 자신 포함, 사용자 확정 12-19) ≥ 유닛 수이면 필드 카드 전부 각자 소각장으로
    const MC = { ...T, MI: { n: '매직인플렉션', t: 'M', lv: 3, tm: '공격', cost: { a: {}, t: 1 } } };
    const FX = { MI: [['activated', '양 진영 필드 마법 카드 수 ≥ 양 진영 필드 유닛 수', 'both_sides', 'move_card', 'condition=양 진영 필드 마법 카드 수≥양 진영 필드 유닛 수;from=양 진영 필드 카드 전체;to=각 소유자 소각장', 'instant', 'MI1', '']] };
    const runIt = foeMagic => {
      const S = setup(); S.cards = MC; S.effects = FX; initCards(MC, FX);
      put(S, 0, 'U', 0); put(S, 0, 'MI', 1); act(S, { t: 'ready' }); put(S, 1, 'V', 0); if (foeMagic) put(S, 1, 'D2', 1);
      let seen = null; const pu = S.log.push.bind(S.log); S.log.push = (...x) => { for (const e of x) if (e.e === 'effect' && e.eff === 'MI1' && seen == null) seen = S.players.map(P => P.field.filter(Boolean).length); return pu(...x); };
      act(S, { t: 'ready' });
      return seen;
    };
    eq('매직인플렉션: 적 마법 있음(자기 포함 2 ≥ 유닛 2) → 양쪽 필드 비어짐', runIt(true), [0, 0]);
    eq('매직인플렉션: 자기만(1 < 유닛 2)', runIt(false), [2, 1]);
    eq('매직인플렉션 지원', supported(FX.MI[0], 'M'), true); }

  { // 3-23: 블리자드스톰 = 아군 필드 빈 칸 수만큼 눈보라(마법)를 다음 칸에 생성, 뒤 카드는 밀림, 밀 칸이 없으면 멈춤
    const BC = { ...T, BS: { n: '블리자드', t: 'M', lv: 1, tm: '공격', cost: { a: {}, t: 1 } }, SN: { n: '눈보라', t: 'M', lv: 1, tm: '공방', cost: { a: {}, t: 1 } } };
    const FX = { BS: [['activated', '', 'ally_empty_slot', 'create_card', 'card=눈보라;count=아군 필드 빈 공간 수;to=다음 위치', 'instant', 'BS1', '']] };
    const run = mine => {
      const S = setup(); S.cards = BC; S.effects = FX; initCards(BC, FX);
      mine.forEach((id, i) => { if (id) put(S, 0, id, i); }); S.players.forEach(P => { P.back = []; });
      act(S, { t: 'ready' }); act(S, { t: 'ready' });
      return S.log.filter(e => e.e === 'magic').map(e => BC[e.id].n);
    };
    eq('블리자드스톰: 필드 5칸 중 자기 칸 뒤 4칸이 비어 눈보라 4장', run(['BS']), ['블리자드', '눈보라', '눈보라', '눈보라', '눈보라']);
    eq('블리자드스톰: 뒤 유닛은 밀려나고(칸 1~4에 유닛+눈보라 3장), 발동 4번', run(['BS', 'V', null, null]).length, 4);
    eq('블리자드스톰: 뒤가 꽉 차면 생성 없음', run(['BS', 'V', 'V', 'V', 'V']), ['블리자드']);
    eq('블리자드스톰 지원', supported(FX.BS[0], 'M'), true); }

  { // 3-23: 펭귄체인지 = 적 필드 첫 유닛이 아군 필드 첫 펭귄 유닛보다 레벨이 높으면 그 유닛을 펭귄매지션으로 교체하고 자폭공격 기술을 영구 부여
    const mk = (n, lv, race, sk) => ({ n, t: 'U', lv, at: '물', race, aff: '없음', sk: sk || '일반공격', st: '1 / 0 / 9', coin: '0 / 0 / 0', up: 0, cost: { a: {}, t: 1 } });
    const PC = { ...T, PC: { n: '펭귄체인지', t: 'M', lv: 2, tm: '공방', cost: { a: {}, t: 1 } }, PG: mk('펭귄병', 1, '펭귄'), E1: mk('낮은적', 1, '휴먼'), E3: mk('높은적', 3, '휴먼'), PM: mk('펭귄매지션', 5, '펭귄'), ZB: mk('폭탄병', 1, '휴먼', '자폭공격') };
    const FX = { PC: [['activated', '적 대상 레벨>아군 필드 펭귄 유닛1 레벨', 'enemy_field_unit_1', 'transform_card', '펭귄매지션;자폭공격기술', 'instant', 'PC1', '']],
                 ZB: [['on_attack', 'AP ≥ 1', 'opponent', 'modify_stats', 'dp=-9', 'n_turns:1', 'ZB1', '']] };
    const run = (mine, foe) => { const S = setup(); S.cards = PC; S.effects = FX; initCards(PC, FX);
      mine.forEach((id, i) => { if (id) put(S, 0, id, i); }); act(S, { t: 'ready' }); foe.forEach((id, i) => { if (id) put(S, 1, id, i); }); S.players.forEach(P => { P.back = []; });
      let r = null; const pu = S.log.push.bind(S.log); S.log.push = (...x) => { for (const e of x) if (e.e === 'effect' && e.eff === 'PC1' && r == null) { const u = S.players[1].field[0]; r = [PC[u.card.id].n, u.gsk ? u.gsk.name : null]; } return pu(...x); };
      act(S, { t: 'ready' }); return r; };
    eq('펭귄체인지: 높은 레벨 적 → 펭귄매지션 + 자폭공격', run(['PG', 'PC'], ['E3']), ['펭귄매지션', '자폭공격']);
    eq('펭귄체인지: 레벨이 낮거나 같은 적은 그대로(1 vs 1)', run(['PG', 'PC'], ['E1']), ['낮은적', null]);
    eq('펭귄체인지: 아군에 펭귄이 없으면 불발', run(['E1', 'PC'], ['E3']), ['높은적', null]);
    eq('펭귄체인지 지원', supported(FX.PC[0], 'M'), true); }

  { // 3-23: 분신술 = 레벨 3 이하 아군 첫 유닛을 파괴하고, 같은 유닛 2장을 아군 필드 앞 빈칸에 소환
    const mk = (n, lv) => ({ n, t: 'U', lv, at: '물', race: '휴먼', aff: '없음', sk: '일반공격', st: '1 / 0 / 9', coin: '0 / 0 / 0', up: 0, cost: { a: {}, t: 1 } });
    const BC = { ...T, BD: { n: '분신술', t: 'M', lv: 2, tm: '공방', cost: { a: {}, t: 1 } }, LO: mk('낮은유닛', 2), HI: mk('높은유닛', 4) };
    const FX = { BD: [['activated', '레벨 ≤3', 'ally_field_unit_1', 'destroy', 'count=1', 'instant', 'BD', ''],
                       ['activated', '앞 행에서 파괴한 유닛 복사', 'ally_empty_slot', 'create_card', 'card=파괴된 아군 유닛 복사본;count=2', 'instant', 'BD', '']] };
    const run = mine => { const S = setup(); S.cards = BC; S.effects = FX; initCards(BC, FX);
      mine.forEach((id, i) => { if (id) put(S, 0, id, i); }); act(S, { t: 'ready' }); S.players.forEach(P => { P.back = []; });
      let r = null; const pu = S.log.push.bind(S.log); S.log.push = (...x) => { for (const e of x) if (e.e === 'effect' && e.eff === 'BD' && e.op === 'create_card' && r == null) r = S.players[0].field.map(u => u && BC[u.card.id].n); return pu(...x); };
      act(S, { t: 'ready' }); return r; };
    eq('분신술: 레벨 2 유닛 파괴 → 같은 유닛 2장(앞 빈칸부터)', run(['LO', 'BD']), ['낮은유닛', '분신술', '낮은유닛', '낮은유닛', null]);
    eq('분신술: 레벨 4 유닛은 파괴 안 됨 → 복사 없음', run(['HI', 'BD']), ['높은유닛', '분신술', null, null, null]);
    eq('분신술 지원', [supported(FX.BD[0], 'M'), supported(FX.BD[1], 'M')], [true, true]); }

  { // 3-23: 장비제작(사용자 확정 12-19: 장착계열 달라도 생김) = 아군 첫 유닛의 장착 아이템 복사본이 아이템 없는 둘째 유닛에게 생겨 장착
    const mk = (n, eq) => ({ n, t: 'U', lv: 1, at: '물', race: '휴먼', aff: '없음', sk: '일반공격', st: '1 / 0 / 9', coin: '0 / 0 / 0', up: 0, eq, cost: { a: {}, t: 1 } });
    const EC = { ...T, EM: { n: '장비제작', t: 'M', lv: 3, tm: '공방', cost: { a: {}, t: 1 } }, EQ: mk('장비유닛', ['장비']), MG: mk('마법유닛', ['마법']), SW: { n: '검', t: 'I', lv: 1, eq: ['장비'], cost: { a: {}, t: 1 } } };
    const FX = { EM: [['activated', '아군 유닛 2 아이템 미장착', 'ally_field_unit_2', 'equip_card', 'card=아군 유닛 1의 장착 아이템 복사본', 'while_equipped', 'EM1', '']] };
    const run = (item1, item2) => { const S = setup(); S.cards = EC; S.effects = FX; initCards(EC, FX);
      put(S, 0, 'EQ', 0); put(S, 0, 'MG', 1); put(S, 0, 'EM', 2);
      if (item1) S.players[0].field[0].item = card('SW'); if (item2) S.players[0].field[1].item = card('I');
      act(S, { t: 'ready' }); S.players.forEach(P => { P.back = []; });
      let r = null; const pu = S.log.push.bind(S.log); S.log.push = (...x) => { for (const e of x) if (e.e === 'effect' && e.eff === 'EM1' && r == null) r = S.players[0].field.slice(0, 2).map(u => u.item ? u.item.id : null); return pu(...x); };
      act(S, { t: 'ready' }); return r; };
    eq('장비제작: 마법유닛에도 검 복사본 장착(계열 무시)', run(true, false), ['SW', 'SW']);
    eq('장비제작: 둘째가 이미 아이템이면 불발', run(true, true), ['SW', 'I']);
    eq('장비제작: 첫째에 아이템 없으면 불발', run(false, false), [null, null]);
    eq('장비제작 지원', supported(FX.EM[0], 'M'), true); }

  { // 3-23: 콜라이트닝 = 적 최고 HP 유닛 HP=1, 그 유닛을 뺀 적 유닛 중 앞에서부터 (아군 빈 칸 수−1)장에게 줄어든 HP만큼 물리 데미지
    const mk = (n, hp) => ({ n, t: 'U', lv: 1, at: '물', race: '휴먼', aff: '없음', sk: '일반공격', st: '0 / 0 / ' + hp, coin: '0 / 0 / 0', up: 0, cost: { a: {}, t: 1 } });
    const LC = { ...T, CL: { n: '콜라이트닝', t: 'M', lv: 5, tm: '공격', cost: { a: {}, t: 1 } }, H5: mk('체5', 5), H9: mk('체9', 9), H7: mk('체7', 7), MU: mk('내유닛', 20) };
    const FX = { CL: [['activated', '적 필드 최고 HP 유닛 1', 'all_enemies', 'set_stats', 'hp=1', 'n_turns:1', 'CL', ''],
                       ['activated', '', 'all_enemies', 'deal_damage', 'damage=최고 HP 유닛 HP 감소량; 대상 수=아군 필드 빈공간 수-1; 최고 HP 대상 제외;type=physical', 'instant', 'CL', '']] };
    const run = (mine, foe) => { const S = setup(); S.cards = LC; S.effects = FX; initCards(LC, FX);
      mine.forEach((id, i) => { if (id) put(S, 0, id, i); }); act(S, { t: 'ready' }); foe.forEach((id, i) => { if (id) put(S, 1, id, i); }); S.players.forEach(P => { P.back = []; });
      let r = null; const pu = S.log.push.bind(S.log); S.log.push = (...x) => { for (const e of x) if (e.e === 'effect' && e.eff === 'CL' && e.op === 'deal_damage' && r == null) r = S.players[1].field.slice(0, 3).map(u => u ? stat(u, 'hp') : null); return pu(...x); };
      act(S, { t: 'ready' }); return r; };
    eq('콜라이트닝: 빈 칸 1(마법 칸은 차 있음) → 대상 0장', run(['MU', 'MU', 'MU', 'CL'], ['H5', 'H9', 'H7']), [5, 1, 7]);
    eq('콜라이트닝: 빈 칸 5 → 대상 4장 한도(적 유닛 2장 모두 맞음)', run(['CL'], ['H5', 'H9', 'H7']), [null, 1, null]);
    eq('콜라이트닝: 빈 칸 1(마법 칸뿐) → 대상 0장, 최고 HP 유닛만 1', run(['MU', 'MU', 'MU', 'MU', 'CL'], ['H5', 'H9', 'H7']), [5, 1, 7]);
    eq('콜라이트닝 지원', [supported(FX.CL[0], 'M'), supported(FX.CL[1], 'M')], [true, true]); }

  { // 3-23: 불의가루 = 적 필드 유닛 중 AP가 자기 레벨보다 작은 유닛은 HP가 자기 DP로(DP 0이면 파괴, 사용자 확정)
    const mk = (n, lv, ap, dp, hp) => ({ n, t: 'U', lv, at: '물', race: '휴먼', aff: '없음', sk: '일반공격', st: ap + ' / ' + dp + ' / ' + hp, coin: '0 / 0 / 0', up: 0, cost: { a: {}, t: 1 } });
    const FC = { ...T, FD: { n: '불의가루', t: 'M', lv: 2, tm: '공격', cost: { a: {}, t: 1 } }, A: mk('약공3', 3, 1, 2, 8), B: mk('약공3방0', 3, 1, 0, 8), C: mk('강공', 2, 5, 3, 8), MU: mk('내유닛', 20, 0, 0, 20) };
    const FX = { FD: [['activated', '적군 필드 유닛 AP<자신의 Lv', 'all_enemies', 'set_stats', 'hp=각 대상 유닛의 DP;filter=AP<자신의 레벨', 'n_turns:1', 'FD', '']] };
    const run = foe => { const S = setup(); S.cards = FC; S.effects = FX; initCards(FC, FX);
      put(S, 0, 'FD', 0); act(S, { t: 'ready' }); foe.forEach((id, i) => { if (id) put(S, 1, id, i); }); S.players.forEach(P => { P.back = []; });
      let r = null; const pu = S.log.push.bind(S.log); S.log.push = (...x) => { for (const e of x) if (e.e === 'effect' && e.eff === 'FD' && r == null) r = S.players[1].field.slice(0, 3).map(u => u ? stat(u, 'hp') : null); return pu(...x); };
      act(S, { t: 'ready' }); return r; };
    eq('불의가루: AP<레벨 유닛은 HP=DP(2), AP 큰 유닛은 그대로, DP 0은 파괴', run(['A', 'C', 'B']), [2, 8, null]);
    eq('불의가루 지원', supported(FX.FD[0], 'M'), true); }

  { // 3-23: 묶음 5장 = 집중공격·공성전의함성·거래성립·뇌물의대가·군수물자보급
    const mk = (n, lv, ap, dp, hp, coin) => ({ n, t: 'U', lv, at: '물', race: '휴먼', aff: '없음', sk: '일반공격', st: ap + ' / ' + dp + ' / ' + hp, coin: coin || '0 / 0 / 0', up: 0, cost: { a: {}, t: 1 } });
    const BC = { ...T, ZJ: { n: '집중공격', t: 'M', lv: 2, tm: '공격', cost: { a: {}, t: 1 } }, GS: { n: '공성전의함성', t: 'M', lv: 2, tm: '방어', cost: { a: {}, t: 1 } }, GR: { n: '거래성립', t: 'M', lv: 2, tm: '방어', cost: { a: {}, t: 1 } }, BR: { n: '뇌물의대가', t: 'M', lv: 2, tm: '공격', cost: { a: {}, t: 1 } }, GM: { n: '군수물자보급', t: 'M', lv: 2, tm: '공격', cost: { a: {}, t: 1 } },
      SWd: { n: '검', t: 'I', lv: 1, cost: { a: {}, t: 0 } }, A3: mk('내3', 1, 3, 0, 9), A4: mk('내4', 1, 4, 0, 9), E1: mk('적1', 2, 1, 0, 9), E2: mk('적2', 3, 1, 0, 9), E3: mk('적3', 2, 1, 0, 9), C2: mk('코인2', 1, 1, 0, 9, '+C2 / 0 / 0'), C3: mk('코인0', 1, 1, 0, 9) };
    const FX = {
      ZJ: [['activated', '소수점 이하 반올림', 'enemy_field_unit_1', 'deal_damage', 'hp=round(아군 전체 AP 합/2)', 'instant', 'ZJ', '']],
      GS: [['activated', '적군 유닛 레벨 = 아군 핸드 카드 수', 'all_enemies', 'destroy', 'targets=레벨이 아군 핸드 카드 수와 같은 적군 유닛 전체', 'instant', 'GS', '']],
      GR: [['activated', '아군·적군 필드 유닛 수 합≤3', 'both_sides', 'apply_status', 'status=행동불능;target=양 진영 필드 유닛 전체', 'n_turns:1', 'GR', '']],
      BR: [['activated', '', 'all_enemies', 'deal_damage', 'damage=각 대상 자신의 코인 수;order=HP', 'instant', 'BR', '']],
      GM: [['activated', '아군 유닛 1 아이템 미장착; 핸드 아이템 1', 'ally_field_unit_1', 'equip_card', 'card=아군 핸드 아이템 1;from=ally_hand', 'while_equipped', 'GM', '']] };
    // me: 내 필드(0번 칸이 마법), foe: 적 필드, hand: 내 핸드, ev: 효과 이름. 효과가 일어난 순간의 적 필드 HP·상태·아이템을 돌려줌
    const run = (mag, mine, foe, hand, atkTurn) => { const S = setup(); S.cards = BC; S.effects = FX; initCards(BC, FX);
      if (!atkTurn) { S.attacker = 1; S.phase = 'atk'; foe.forEach((id, i) => put(S, 1, id, i)); act(S, { t: 'ready' }); }
      put(S, 0, mag, 0); mine.forEach((id, i) => put(S, 0, id, i + 1)); S.players[0].hand = Array(6).fill(null); (hand || []).forEach((id, i) => { S.players[0].hand[i] = card(id); });
      if (atkTurn) { act(S, { t: 'ready' }); foe.forEach((id, i) => put(S, 1, id, i)); }
      let r = null; const pu = S.log.push.bind(S.log); S.log.push = (...x) => { for (const e of x) if (e.e === 'effect' && e.eff === mag && r == null) r = { foe: S.players[1].field.slice(0, 3).map(u => u && u.kind === 'U' ? stat(u, 'hp') : null), st: S.players[1].field.slice(0, 3).map(u => u && u.st ? u.st.map(x => x.name).join() : ''), my: S.players[0].field.slice(1, 4).map(u => u && u.st ? u.st.map(x => x.name).join() : ''), item: S.players[0].field.slice(1, 3).map(u => u && u.item ? u.item.id : null), hand: S.players[0].hand.filter(Boolean).length }; return pu(...x); };
      act(S, { t: 'ready' }); return r; };
    eq('집중공격: 아군 AP 3+4=7 → 반올림 4, 적 첫 유닛만 9→5', run('ZJ', ['A3', 'A4'], ['E1', 'E2'], [], true)?.foe, [5, 9, null]);
    eq('공성전의함성: 핸드 2장 → 레벨 2인 적(적1·적3)만 파괴', run('GS', ['A3'], ['E1', 'E2', 'E3'], ['SWd', 'SWd'], false)?.foe, [null, 9, null]);
    eq('거래성립: 유닛 합 3 이하 → 양쪽 모두 행동불능', [run('GR', ['A3'], ['E1', 'E2'], [], false)?.st.slice(0, 2).join('|'), run('GR', ['A3'], ['E1', 'E2'], [], false)?.my[0]], ['행동불능|행동불능', '행동불능']);
    eq('거래성립: 유닛 합 4 → 발동 안 함', run('GR', ['A3', 'A4'], ['E1', 'E2'], [], false)?.st.join('|'), '||');
    eq('뇌물의대가: 코인 2인 적은 2, 코인 없는 적은 0 피해', run('BR', ['A3'], ['C2', 'C3'], [], true)?.foe, [7, 9, null]);
    eq('군수물자보급: 아이템 없는 첫 유닛에 핸드 아이템 장착, 핸드에서 빠짐', (r => [r?.item[0], r?.hand])(run('GM', ['A3'], ['E1'], ['SWd', 'SWd'], true)), ['SWd', 1]);
    eq('군수물자보급: 핸드에 아이템이 없으면 불발', (r => [r?.item[0], r?.hand])(run('GM', ['A3'], ['E1'], ['A4'], true)), [null, 1]);
    eq('묶음 5장 지원', ['ZJ', 'GS', 'GR', 'BR', 'GM'].map(k => supported(FX[k][0], 'M')), [true, true, true, true, true]); }

  { // 3-23: 묶음 2 = 희생방어·오우거마울·하이딩어택·고대유골발견
    const mk = (n, lv, ap, dp, hp) => ({ n, t: 'U', lv, at: '물', race: '휴먼', aff: '없음', sk: '일반공격', st: ap + ' / ' + dp + ' / ' + hp, coin: '0 / 0 / 0', up: 0, cost: { a: {}, t: 1 } });
    const B2 = { ...T, SB: { n: '희생방어', t: 'M', lv: 2, tm: '방어', cost: { a: {}, t: 1 } }, HA: { n: '하이딩어택', t: 'M', lv: 2, tm: '공격', cost: { a: {}, t: 1 } }, AB: { n: '고대유골발견', t: 'M', lv: 2, tm: '공격', cost: { a: {}, t: 1 } }, OG: { n: '오우거마울', t: 'I', lv: 1, cost: { a: {}, t: 1 } },
      SK: mk('스켈톤', 1, 1, 0, 3), A3: mk('내3', 1, 3, 0, 9), H3: mk('핸3', 3, 1, 0, 9), H2: mk('핸2', 2, 1, 0, 9), D5: mk('방5', 1, 1, 5, 9), E1: mk('적1', 2, 1, 0, 9), E2: mk('적2', 3, 1, 0, 9), E3: mk('적3', 2, 1, 0, 9) };
    const FX = {
      SB: [['activated', '', 'ally_field_unit_1', 'set_stats', 'ap=0', 'n_turns:1', 'SB', ''], ['activated', '증가량=앞 단계에서 감소한 AP', 'ally_field_unit_1', 'modify_stats', 'hp=+(감소된 AP)', 'n_turns:1', 'SB', '']],
      HA: [['activated', '피해량=아군 핸드 유닛 레벨 합;대상 수 최대 2', 'enemy_field_unit_1', 'deal_damage', 'damage=아군 핸드 유닛 레벨 합;order=AP→DP→HP', 'instant', 'HA', '']],
      AB: [['activated', '', 'ally_discard_pile', 'create_card', 'card=스켈톤;count=아군 소각장 지형 수+2;to=아군 소각장 맨 위', 'instant', 'AB', '']],
      OG: [['passive', '', 'equipped_unit', 'modify_stats', 'ap=★8;dp=0;hp=+1', 'while_equipped', 'OG', '']] };
    // 마법을 0번 칸에 놓고 효과가 다 끝난 순간(마지막 효과 기록)의 모습을 돌려줌
    const run = (mag, mine, foe, hand, grave, lastOp) => { const S = setup(); S.cards = B2; S.effects = FX; initCards(B2, FX);
      if (mag === 'SB') { S.attacker = 1; S.phase = 'atk'; foe.forEach((id, i) => put(S, 1, id, i)); act(S, { t: 'ready' }); put(S, 0, mag, 0); mine.forEach((id, i) => put(S, 0, id, i + 1)); }
      else { put(S, 0, mag, 0); mine.forEach((id, i) => put(S, 0, id, i + 1)); act(S, { t: 'ready' }); foe.forEach((id, i) => put(S, 1, id, i)); }
      S.players[0].hand = Array(6).fill(null); (hand || []).forEach((id, i) => { S.players[0].hand[i] = card(id); }); if (grave) S.players[0].grave = grave.map(id => card(id));
      let r = null; const pu = S.log.push.bind(S.log); S.log.push = (...x) => { for (const e of x) if (e.e === 'effect' && e.eff === mag && e.op === lastOp && r == null) { const u1 = S.players[0].field[1]; r = { my: u1 && u1.kind === 'U' ? [stat(u1, 'ap'), stat(u1, 'hp')] : null, foe: S.players[1].field.slice(0, 3).map(u => u ? stat(u, 'hp') : null), sk: S.players[0].grave.filter(x => x.id === 'SK').length }; } return pu(...x); };
      act(S, { t: 'ready' }); return r; };
    eq('희생방어: 첫 유닛 AP 3→0, 줄어든 3만큼 HP 9→12', run('SB', ['A3'], ['E1'], [], null, 'modify_stats')?.my, [0, 12]);
    eq('하이딩어택: 핸드 유닛 레벨 3+2=5 → 적 앞 2장 각각 5 피해(AP 1 먼저 깎고 HP 9→5), 셋째는 그대로', run('HA', ['A3'], ['E1', 'E2', 'E3'], ['H3', 'H2'], null, 'deal_damage')?.foe, [5, 5, 9]);
    eq('하이딩어택: 적이 1장뿐이면 1장만(피해 3: AP 1 + HP 2)', run('HA', ['A3'], ['E1'], ['H3'], null, 'deal_damage')?.foe, [7, null, null]);
    eq('고대유골발견: 소각장 지형 1장 → 스켈톤 3장', run('AB', ['A3'], ['E1'], [], ['L', 'A3'], 'create_card')?.sk, 3);
    eq('고대유골발견: 소각장에 지형 없으면 스켈톤 2장', run('AB', ['A3'], ['E1'], [], ['A3'], 'create_card')?.sk, 2);
    { const S = setup(['OG']); S.cards = B2; S.effects = FX; initCards(B2, FX); put(S, 0, 'D5', 0); act(S, { t: 'item', h: 0, slot: 0 }); const u = S.players[0].field[0];
      eq('오우거마울: AP ★8, 0은 변화 없음(DP 5 유지), HP +1', ['ap', 'dp', 'hp'].map(k => stat(u, k)), [8, 5, 10]); }
    { const FX2 = { OG: [['passive', '', 'equipped_unit', 'modify_stats', 'ap=+3;dp=0;hp=+1', 'while_equipped', 'OG', '']] }; const S = setup(['OG']); S.cards = B2; S.effects = FX2; initCards(B2, FX2); put(S, 0, 'D5', 0); act(S, { t: 'item', h: 0, slot: 0 }); const u = S.players[0].field[0];
      eq('아이템 "+3 / 0 / +1": DP 0은 변화 없음', ['ap', 'dp', 'hp'].map(k => stat(u, k)), [4, 5, 10]); }
    eq('묶음 2 지원', [['SB', 0], ['SB', 1], ['HA', 0], ['AB', 0]].map(([k, i]) => supported(FX[k][i], 'M')).concat(supported(FX.OG[0], 'I')), [true, true, true, true, true]); }

  { // 3-23: 묶음 3 = 무기투척·신병교육·시간의칼날·트리언트변신·거스트윈드 (+ 공방체 단계별 AP→DP→HP)
    const mk = (n, lv, ap, dp, hp, extra) => ({ n, t: 'U', lv, at: '물', race: '휴먼', aff: '없음', sk: '일반공격', st: ap + ' / ' + dp + ' / ' + hp, coin: '0 / 0 / 0', up: 0, cost: { a: { 불: lv }, t: lv }, ...(extra || {}) });
    const B3 = { ...T, WT: { n: '무기투척', t: 'M', lv: 2, tm: '공격', cost: { a: {}, t: 1 } }, NB: { n: '신병교육', t: 'M', lv: 2, tm: '공격', cost: { a: {}, t: 1 } }, TB: { n: '시간의칼날', t: 'M', lv: 2, tm: '공격', cost: { a: {}, t: 1 } }, TR: { n: '트리언트변신', t: 'M', lv: 2, tm: '공격', cost: { a: {}, t: 1 } }, GW: { n: '거스트윈드', t: 'M', lv: 2, tm: '공격', cost: { a: {}, t: 1 } },
      TT: mk('트리언트', 3, 2, 2, 7), W1: mk('무기꾼', 1, 4, 0, 9, { eq: ['장비'] }), M1: mk('마법꾼', 1, 1, 0, 9, { eq: ['마법'] }), P1: mk('평범', 1, 2, 0, 9), E1: mk('적1', 3, 2, 3, 9), E2: mk('적2', 2, 1, 0, 9), E3: mk('적3', 2, 1, 0, 9) };
    const FX = {
      WT: [['activated', '', 'enemy_field_unit_1', 'modify_stats', 'hp=-(아군 장비 유닛 1의 AP)', 'n_turns:1', 'WT', '']],
      NB: [['activated', '', 'all_allies', 'modify_stats', 'ap=+적군 필드 유닛1 Lv;hp=+각 아군 유닛의 유소울 수', 'n_turns:1', 'NB', '']],
      TB: [['activated', '피해량=현재 턴의 십의 자리수+일의 자리수', 'enemy_field_unit_1', 'deal_damage', 'damage=턴 십의 자리수+일의 자리수;order=DP→HP', 'instant', 'TB', '']],
      TR: [['activated', '아군 마법능력 유닛 1', 'ally_field_unit_1', 'transform_card', 'card=트리언트', 'instant', 'TR', '']],
      GW: [['activated', '', 'all_enemies', 'deal_damage', 'total=12;order=AP→DP→HP;from=적 필드 유닛 1부터, 남은 데미지는 다음 유닛으로', 'instant', 'GW', '']] };
    const snap = S => { const f = P => P.field.slice(1, 4).map(u => u && u.kind === 'U' ? [u.card.id, stat(u, 'ap'), stat(u, 'dp'), stat(u, 'hp')] : null); return { my: f(S.players[0]), foe: S.players[1].field.slice(0, 3).map(u => u && u.kind === 'U' ? [u.card.id, stat(u, 'ap'), stat(u, 'dp'), stat(u, 'hp')] : null) }; };
    const run = (mag, mine, foe, turn) => { const S = setup(); S.cards = B3; S.effects = FX; initCards(B3, FX); S.players.forEach(P => { P.soul = { a: { 불: 20 }, t: 60 }; });
      put(S, 0, mag, 0); mine.forEach((id, i) => put(S, 0, id, i + 1)); act(S, { t: 'ready' }); foe.forEach((id, i) => put(S, 1, id, i)); if (turn) S.turn = turn;
      let r = null; const pu = S.log.push.bind(S.log); S.log.push = (...x) => { for (const e of x) if (e.e === 'effect' && e.eff === mag && r == null) r = snap(S); return pu(...x); };
      act(S, { t: 'ready' }); return r; };
    eq('무기투척: 아군 장비능력 유닛 AP 4 → 적 첫 유닛 HP 9→5', run('WT', ['P1', 'W1'], ['E1'])?.foe[0], ['E1', 2, 3, 5]);
    eq('무기투척: 장비능력 유닛이 없으면 0', run('WT', ['P1'], ['E1'])?.foe[0], ['E1', 2, 3, 9]);
    eq('일반 효과 행 (실제 신병교육의 개별 처리와 구분): 적 첫 유닛 레벨 3만큼 AP, 각자 유소울 1만큼 HP', run('NB', ['P1', 'W1'], ['E1'])?.my.slice(0, 2), [['P1', 5, 0, 10], ['W1', 7, 0, 10]]);
    eq('시간의칼날: 턴 12 → 1+2=3 피해(DP 3 먼저 → HP 그대로)', (r => r?.foe[0])(run('TB', ['P1'], ['E1'], 12)), ['E1', 2, 0, 9]);
    eq('시간의칼날: 턴 9 → 0+9=9 피해(DP 3, HP 6)', (r => r?.foe[0])(run('TB', ['P1'], ['E1'], 9)), ['E1', 2, 0, 3]);
    eq('트리언트변신: 조건에 맞는 첫 유닛(마법꾼)만 변신', (r => r?.my.map(u => u && u[0]))(run('TR', ['P1', 'M1'], ['E1'])), ['P1', 'TT', null]);
    eq('트리언트변신: 마법능력 유닛이 없으면 불발', (r => r?.my.map(u => u && u[0]))(run('TR', ['P1'], ['E1'])), ['P1', null, null]);
    eq('거스트윈드: 합계 12를 앞에서부터(적1: AP2+DP3+HP9=14라 12 전부 받음 → AP0 DP0 HP2), 뒤는 그대로', run('GW', ['P1'], ['E1', 'E2'])?.foe, [['E1', 0, 0, 2], ['E2', 1, 0, 9], null]);
    eq('거스트윈드: 첫 유닛(AP1+HP9=10)이 파괴되면 남은 2가 다음 유닛으로(AP 1 → HP 1)', run('GW', ['P1'], ['E2', 'E3'])?.foe, [null, ['E3', 0, 0, 8], null]);
    eq('묶음 3 지원', ['WT', 'NB', 'TB', 'TR', 'GW'].map(k => supported(FX[k][0], 'M')), [true, true, true, true, true]); }

  { // 3-23: 묶음 4 = 어딜리시·슬림밸런스·지옥의경계·좀비의습격·어검술·배수의진·괴수퇴치·페어리소환·타임익스펠·데스티네이션·장비먹는나무·스펠리액션·생물연구소
    const mk = (n, lv, ap, dp, hp, extra) => ({ n, t: 'U', lv, at: '물', race: '휴먼', aff: '없음', sk: '일반공격', st: ap + ' / ' + dp + ' / ' + hp, coin: '0 / 0 / 0', up: 0, cost: { a: {}, t: 1 }, ...(extra || {}) });
    const names = { DL: '어딜리시', SL: '슬림밸런스', HB: '지옥의경계', ZS: '좀비의습격', EG: '어검술', BS: '배수의진', GS: '괴수퇴치', FS: '페어리소환', TE: '타임익스펠', DS: '데스티네이션', JM: '장비먹는나무', SR: '스펠리액션', SY: '생물연구소' };
    const B4 = { ...T, EM: { n: '마법세글자', t: 'M', lv: 2, tm: '공격', cost: { a: {}, t: 1 } }, IT: { n: '아이템', t: 'I', lv: 4, cost: { a: {}, t: 1 } }, IL: { n: '아이템작', t: 'I', lv: 3, cost: { a: {}, t: 1 } },
      A4: mk('내4', 1, 4, 0, 9), P1: mk('평범', 1, 2, 0, 9), BE: mk('비스트', 1, 1, 0, 9, { race: '비스트' }), FA: mk('페어리', 1, 1, 0, 9, { race: '페어리' }), CR: mk('크리처', 1, 1, 0, 9, { race: '크리처' }),
      E1: mk('적1', 3, 2, 3, 9), E2: mk('적2', 2, 1, 0, 9), E3: mk('길고긴이름의유닛', 2, 5, 0, 3), W1: mk('적무기', 2, 4, 0, 9, { eq: ['장비'] }) };
    Object.keys(names).forEach(k => { B4[k] = { n: names[k], t: 'M', lv: 2, tm: '공격', cost: { a: {}, t: 1 } }; });
    const R = (cond, tg, op, v, d, id) => ['activated', cond, tg, op, v, d || 'n_turns:1', id];
    const FX = { DL: [R('', 'all_enemies', 'swap_stats', 'ap<->dp', 0, 'DL')], SL: [R('각 적군 유닛의 AP와 HP 중 낮은 값', 'all_enemies', 'set_stats', 'ap=MIN(현재 AP,현재 HP);hp=MIN(현재 AP,현재 HP)', 0, 'SL')],
      HB: [R('', 'all_enemies', 'set_stats', 'hp=적군 핸드 카드 수;ap=아군 핸드 카드 수', 0, 'HB')], ZS: [R('', 'enemy_field_unit_1', 'deal_damage', 'physical_damage=아군 유닛 1 AP', 'instant', 'ZS')],
      EG: [R('장비 능력 보유 적군 유닛', 'all_enemies', 'modify_stats', 'hp=-(각 대상 자신의 AP)', 0, 'EG')], BS: [R('', 'all_allies', 'modify_coin', 'coin_rate=+(아군 유닛 수×10%)', 0, 'BS')],
      GS: [R('아군 필드 비스트 종족 유닛', 'all_allies', 'modify_stats', '비스트 종족 AP/HP 증가량=적 필드 유닛 수+1', 0, 'GS')], FS: [R('아군 필드 페어리 종족 유닛', 'all_allies', 'modify_stats', 'ap=+아군 남은 숲소울 수;hp=+아군 남은 숲소울 수', 0, 'FS')],
      TE: [R('적 유닛 레벨 > 현재 턴 수', 'all_enemies', 'destroy', '', 'instant', 'TE')], DS: [R('현재 턴 수 mod 적군 유닛 HP=0', 'all_enemies', 'destroy', 'selection=턴 수를 HP로 나눈 나머지가 0인 적군 유닛 전체', 'instant', 'DS')],
      JM: [R('아이템 레벨+유닛 레벨 ≥ 6', 'all_enemies', 'destroy', 'targets=조건을 만족하는 아이템 장착 적군 유닛', 'instant', 'JM')], SR: [R('적군 유닛 이름 글자 수 ≤ 적 마법 1 이름 글자 수', 'all_enemies', 'apply_status', 'status=행동불능', 0, 'SR')],
      SY: [R('', 'all_allies', 'set_stats', 'ap=7;hp=7;filter=아군 필드 크리처 종족 유닛', 0, 'SY')] };
    const one = u => u && u.kind === 'U' ? [u.card.id, stat(u, 'ap'), stat(u, 'dp'), stat(u, 'hp'), (u.st || []).map(x => x.name).join()] : null;
    const run = (mag, mine, foe, o = {}) => { const S = setup(); S.cards = B4; S.effects = FX; initCards(B4, FX); S.players.forEach(P => { P.soul = { a: { 불: 20 }, t: 60 }; });
      put(S, 0, mag, 0); mine.forEach((id, i) => put(S, 0, id, i + 1)); act(S, { t: 'ready' }); foe.forEach((id, i) => put(S, 1, id, i));
      if (o.turn) S.turn = o.turn; if (o.soul) S.players[0].soul = o.soul; if (o.mutate) o.mutate(S);
      let r = null; const pu = S.log.push.bind(S.log); S.log.push = (...x) => { for (const e of x) if (e.e === 'effect' && e.eff === mag && r == null) r = { my: S.players[0].field.slice(1, 4).map(one), foe: S.players[1].field.slice(0, 3).map(one) }; return pu(...x); };
      act(S, { t: 'ready' }); return r; };
    eq('어딜리시: 적 AP 2·DP 3이 서로 바뀜', run('DL', ['P1'], ['E1'])?.foe[0].slice(0, 4), ['E1', 3, 2, 9]);
    eq('슬림밸런스: AP·HP 중 낮은 값으로 둘 다(2/3/9 → 2/3/2, 5/0/3 → 3/0/3)', run('SL', ['P1'], ['E1', 'E3'])?.foe.slice(0, 2).map(u => u.slice(0, 4)), [['E1', 2, 3, 2], ['E3', 3, 0, 3]]);
    eq('지옥의경계: 적 HP=적 핸드 수 3, AP=내 핸드 수 2', run('HB', ['P1'], ['E1'], { mutate: S => { S.players[0].hand = [card('P1'), card('P1')].concat(Array(4).fill(null)); S.players[1].hand = [card('P1'), card('P1'), card('P1')].concat(Array(3).fill(null)); } })?.foe[0].slice(0, 4), ['E1', 2, 3, 3]);
    eq('좀비의습격: 아군 첫 유닛 AP 4 → 적 DP 3이 막고 HP 9→8', run('ZS', ['A4'], ['E1'])?.foe[0].slice(0, 4), ['E1', 2, 3, 8]);
    eq('어검술: 장비능력 적만 자기 AP만큼 HP 감소(4 → 5), 아닌 적은 그대로', run('EG', ['P1'], ['W1', 'E2'])?.foe.slice(0, 2).map(u => u.slice(0, 4)), [['W1', 4, 0, 5], ['E2', 1, 0, 9]]);
    eq('괴수퇴치: 비스트 유닛만 AP·HP +(적 유닛 수 2 + 1)', run('GS', ['BE', 'P1'], ['E1', 'E2'])?.my.slice(0, 2).map(u => u.slice(0, 4)), [['BE', 4, 0, 12], ['P1', 2, 0, 9]]);
    eq('페어리소환: 페어리 유닛만 AP·HP +(남은 숲소울 3)', run('FS', ['FA', 'P1'], ['E1'], { soul: { a: { 숲: 3 }, t: 9 } })?.my.slice(0, 2).map(u => u.slice(0, 4)), [['FA', 4, 0, 12], ['P1', 2, 0, 9]]);
    eq('타임익스펠: 턴 2 → 레벨 3인 적만 파괴(레벨 2는 남음)', run('TE', ['P1'], ['E1', 'E2'], { turn: 2 })?.foe.map(u => u && u[0]), [null, 'E2', null]);
    eq('데스티네이션: 턴 6 → HP가 6의 약수인 적(HP 3)만 파괴', run('DS', ['P1'], ['E1', 'E3'], { turn: 6 })?.foe.map(u => u && u[0]), ['E1', null, null]);
    eq('장비먹는나무: 아이템 레벨+유닛 레벨 ≥ 6인 적만 파괴(4+3=7 파괴, 3+2=5 남음)', run('JM', ['P1'], ['E1', 'E2'], { mutate: S => { S.players[1].field[0].item = { id: 'IT', k: 91 }; S.players[1].field[1].item = { id: 'IL', k: 92 }; } })?.foe.map(u => u && u[0]), [null, 'E2', null]);
    eq('스펠리액션: 적 마법 이름 5글자 이하 이름의 적만 행동불능', run('SR', ['P1'], ['E1', 'E3'], { mutate: S => { S.players[1].field[3] = { kind: 'M', card: { id: 'EM', k: 93 }, slot: 3, lv: 2, owner: 1, acted: false, placedTurn: 0 }; } })?.foe.slice(0, 2).map(u => u[4]), ['행동불능', '']);
    eq('생물연구소: 아군 크리처 유닛만 AP 7·HP 7', run('SY', ['CR', 'P1'], ['E1'])?.my.slice(0, 2).map(u => u.slice(0, 4)), [['CR', 7, 0, 7], ['P1', 2, 0, 9]]);
    eq('묶음 4 지원', Object.keys(FX).map(k => supported(FX[k][0], 'M')), Object.keys(FX).map(() => true)); }

  { // 3-23: 묶음 6 = 신의외침·지하드·리콜·불소나기
    const mk = (n, ap, dp, hp) => ({ n, t: 'U', lv: 1, at: '물', race: '휴먼', aff: '없음', sk: '일반공격', st: ap + ' / ' + dp + ' / ' + hp, coin: '0 / 0 / 0', up: 0, cost: { a: {}, t: 1 } });
    const B6 = { ...T, NG: { n: '신의외침', t: 'M', lv: 2, tm: '공격', cost: { a: {}, t: 1 } }, JH: { n: '지하드', t: 'M', lv: 2, tm: '공격', cost: { a: {}, t: 1 } }, RC: { n: '리콜', t: 'M', lv: 2, tm: '공격', cost: { a: {}, t: 1 } }, FS: { n: '불소나기', t: 'M', lv: 2, tm: '공격', cost: { a: {}, t: 1 } }, FA: { n: '파이어애로우', t: 'M', lv: 1, tm: '공격', cost: { a: {}, t: 1 } },
      A3: mk('내3', 3, 0, 9), E1: mk('가나다라', 1, 0, 9), E2: mk('적2', 1, 0, 9), E3: mk('적3', 1, 0, 9) };
    const FX = {
      NG: [['activated', '', 'enemy_field_unit_1', 'deal_damage', 'staged=적군 유닛1 카드 이름 글자 수', 'instant', 'NG', '']],
      JH: [['activated', '', 'all_enemies', 'deal_damage', 'N=max(0, 아군 핸드 카드 수 - 아군 필드 유닛 수);대상=적군 필드 유닛 앞에서 N장;damage=각각 N(HP)', 'instant', 'JH', '']],
      RC: [['activated', '', 'enemy_field_unit_1', 'move_card', 'to=상대방 덱 맨 위', 'instant', 'RC', '']],
      FS: [['activated', '아군 필드 빈 공간 수', 'ally_empty_slot', 'create_card', 'card=파이어애로우;count=아군 필드 빈 공간 수;to=next_location', 'instant', 'FS', '']] };
    const run = (mag, mine, foe, hand) => { const S = setup(); S.cards = B6; S.effects = FX; initCards(B6, FX);
      put(S, 0, mag, 0); mine.forEach((id, i) => put(S, 0, id, i + 1)); act(S, { t: 'ready' }); foe.forEach((id, i) => put(S, 1, id, i));
      S.players[0].hand = Array(6).fill(null); (hand || []).forEach((id, i) => { S.players[0].hand[i] = card(id); });
      let r = null; const pu = S.log.push.bind(S.log); S.log.push = (...x) => { for (const e of x) if (e.e === 'effect' && e.eff === mag && r == null) r = { foe: S.players[1].field.slice(0, 3).map(u => u ? stat(u, 'hp') : null), deck: S.players[1].deck[0] && S.players[1].deck[0].id, slot0: !!S.players[1].field[0] }; return pu(...x); };
      act(S, { t: 'ready' }); return { r, S }; };
    eq('신의외침: 이름 "가나다라" 4글자 → HP 9→5', run('NG', ['A3'], ['E1', 'E2'], []).r.foe[0], 5);
    eq('지하드: 핸드 3장 − 아군 유닛 1 = 2 → 적 앞 2장 각각 2 피해, 셋째는 그대로', run('JH', ['A3'], ['E1', 'E2', 'E3'], ['A3', 'A3', 'A3']).r.foe, [7, 7, 9]);
    eq('지하드: 핸드가 유닛 수 이하면 피해 없음', run('JH', ['A3'], ['E1', 'E2'], ['A3']).r.foe, [9, 9, null]);
    { const q = run('RC', ['A3'], ['E1', 'E2'], []); eq('리콜: 적 첫 유닛이 상대 덱 맨 위로(필드에서 사라짐)', [q.r.deck, q.r.slot0], ['E1', false]); }
    eq('불소나기: 불소나기 뒤에 파이어애로우가 생겨 발동', run('FS', [], [], []).S.log.filter(e => e.e === 'magic').length > 1, true);
  }
  { // 3-23: 불가침조약 = 아군 백필드 생성 유소울이 모두 금속이면 레벨 6 이하, 아니면 4 이하의 특수기술 보유 적 유닛이 행동불능(1턴)
    const mk = (n, lv, sk) => ({ n, t: 'U', lv, at: '물', race: '휴먼', aff: '없음', sk: sk || '일반공격', st: '0 / 0 / 9', coin: '0 / 0 / 0', up: 0, cost: { a: {}, t: 1 } });
    const NC = { ...T, NA: { n: '불가침조약', t: 'M', lv: 3, tm: '방어', cost: { a: {}, t: 1 } }, LM: { n: '쇠땅', t: 'L', lp: 1, prod: { a: { 금속: 1 }, t: 1 } }, S2: mk('기술2', 2, '시험공격'), S5: mk('기술5', 5, '시험공격'), S7: mk('기술7', 7, '시험공격'), N3: mk('평타3', 3) };
    const FX = { NA: [['activated', '아군 백필드 생성 유소울이 모두 금속소울이면 적 필드 레벨≤6 특수기술 보유 유닛; 아니면 레벨≤4 특수기술 보유 유닛', 'all_enemies', 'apply_status', 'status=행동불능;condition=레벨≤6 및 특수기술 보유', 'n_turns:1', 'NA1', '']] };
    const go = back => { const S = setup(); S.cards = NC; S.effects = FX; initCards(NC, FX);
      S.attacker = 1; S.phase = 'atk'; put(S, 1, 'S2', 0); put(S, 1, 'S5', 1); put(S, 1, 'S7', 2); put(S, 1, 'N3', 3); act(S, { t: 'ready' });
      put(S, 0, 'NA', 0); put(S, 0, 'V', 1); S.players[0].back = back.map(card);
      let r = null; const pu = S.log.push.bind(S.log); S.log.push = (...x) => { for (const e of x) if (e.e === 'effect' && e.eff === 'NA1' && r == null) r = S.players[1].field.slice(0, 4).map(u => !!(u.st && u.st.some(z => z.name === '행동불능'))); return pu(...x); };
      act(S, { t: 'ready' }); return r; };
    eq('불가침조약: 금속 지형만 → 레벨 6 이하 특수기술 유닛(2,5) 행동불능', go(['LM']), [true, true, false, false]);
    eq('불가침조약: 금속이 아니면 → 레벨 4 이하 특수기술(2)만', go(['L']), [true, false, false, false]);
    eq('불가침조약 지원', supported(FX.NA[0], 'M'), true); }

  { // 3-23: 듀얼 유닛·아이템(소환 소울 속성 2개 이상)을 핸드에서 버리면 구성 속성별 유소울 1씩 바로(사용자 확정 12-11), 한 속성이면 없음
    const DC = { ...T, DI: { n: '듀얼아이템', t: 'I', lv: 3, cost: { a: { 불: 1, 물: 2 }, t: 5 } }, SI: { n: '단색아이템', t: 'I', lv: 2, cost: { a: { 불: 2 }, t: 3 } },
                 DU: { n: '듀얼유닛', t: 'U', lv: 2, st: '1 / 0 / 5', coin: '0 / 0 / 0', up: 0, cost: { a: { 숲: 1, 빛: 1 }, t: 3 } } };
    const burn = id => { const S = newGame({ cards: DC, decks: [Array(40).fill('L'), Array(40).fill('L')], seed: 7 }); S.attacker = 0; S.phase = 'atk';
      const P = S.players[0]; P.hand = [card(id), null, null, null, null, null]; P.soul = { a: {}, t: 0 };
      act(S, { t: 'burn', h: 0 }); return [P.soul.a, P.soul.t]; };
    eq('듀얼 아이템 버리면 불·물 유소울 1씩(총 +2)', burn('DI'), [{ 불: 1, 물: 1 }, 2]);
    eq('듀얼 유닛 버리면 숲·빛 1씩', burn('DU'), [{ 숲: 1, 빛: 1 }, 2]);
    eq('한 속성 아이템은 없음', burn('SI'), [{}, 0]); }

  { // 3-23: 마력흡수나무 = 적 필드 마법1 레벨 ≤ 아군 필드 유닛1 레벨+1이면 파괴, 그 레벨만큼 아군 유닛1 HP 감소(1턴)
    const MC = { ...T, MA: { n: '마력흡수나무', t: 'M', lv: 2, tm: '방어', cost: { a: {}, t: 1 } } };
    const FX = { MA: [['activated', '적 필드 마법1 레벨 ≤ 아군 필드 유닛1 레벨+1', 'slot_card', 'destroy', 'target=적 필드 마법1', 'instant', 'MA', ''],
                       ['activated', '앞 단계에서 적 필드 마법 파괴 성공', 'ally_field_unit_1', 'modify_stats', 'hp=-(파괴한 적 필드 마법 레벨)', 'n_turns:1', 'MA', '']] };
    const run = foeMagic => { const S = setup(); S.cards = MC; S.effects = FX; initCards(MC, FX);
      S.attacker = 1; S.phase = 'atk'; put(S, 1, 'U', 0); put(S, 1, foeMagic, 1); act(S, { t: 'ready' });
      put(S, 0, 'MA', 0); put(S, 0, 'U', 1); S.players.forEach(P => { P.back = []; });
      let r = null; const pu = S.log.push.bind(S.log); S.log.push = (...x) => { for (const e of x) if (e.e === 'effect' && e.eff === 'MA' && e.op === 'modify_stats' && r == null) r = [S.players[1].field[1]?.kind === 'M' ? 'M' : null, stat(S.players[0].field[1], 'hp')]; return pu(...x); };
      act(S, { t: 'ready' }); return r; };
    eq('마력흡수나무: 레벨 2 마법(≤ 유닛 레벨1+1) 파괴, 내 유닛 HP 9-2', run('A2'), [null, 7]);
    eq('마력흡수나무: 레벨 3 마법은 파괴 못 함(HP 그대로)', run('A3'), ['M', 9]);
    eq('마력흡수나무 지원', [supported(FX.MA[0], 'M'), supported(FX.MA[1], 'M')], [true, true]); }

  { // 3-24: 묶음 7 = 마법 "다음 턴 소울 생성" 계열(오아시스발견·지친그림자·농지개척·아발론의섬광·시체소각 2행)
    const mk = (n, lv) => ({ n, t: 'U', lv, at: '물', race: '휴먼', aff: '없음', sk: '일반공격', st: '1 / 0 / 9', coin: '0 / 0 / 0', up: 0, cost: { a: {}, t: 1 } });
    const BC = { ...T, OA: { n: '오아시스발견', t: 'M', at: '물', lv: 2, tm: '공격', cost: { a: {}, t: 1 } }, JJ: { n: '지친그림자', t: 'M', at: '암흑', lv: 1, tm: '공격', cost: { a: {}, t: 1 } }, NJ: { n: '농지개척', t: 'M', at: '금속', lv: 1, tm: '공격', cost: { a: {}, t: 1 } }, AV: { n: '아발론의섬광', t: 'M', at: '빛', lv: 1, tm: '공격', cost: { a: {}, t: 1 } }, A3: mk('내3', 1), E1: mk('적1', 2), E2: mk('적2', 3) };
    const FX = {
      OA: [['turn_start', '다음 턴', 'own_player', 'generate_soul', 'type=물소울;count=3;when=next_turn', 'instant', 'OA', '']],
      JJ: [['turn_start', '다음 턴', 'own_player', 'generate_soul', 'type=암흑소울;count=적군 유닛 수;when=next_turn', 'instant', 'JJ', '']],
      NJ: [['turn_start', '다음 턴', 'own_player', 'generate_soul', 'type=금속소울;count=아군 유닛 수;when=next_turn', 'instant', 'NJ', '']],
      AV: [['turn_start', '적군 덱 수 > 아군 덱 수', 'own_player', 'generate_soul', 'type=빛소울;count=적군 덱 수-아군 덱 수;when=next_turn', 'instant', 'AV', '']] };
    const run = (mag, mine, foe, deckMe, deckFoe) => { const S = setup(); S.cards = BC; S.effects = FX; initCards(BC, FX);
      put(S, 0, mag, 0); mine.forEach((id, i) => put(S, 0, id, i + 1)); S.players[0].hand = Array(6).fill(null);
      if (deckMe != null) S.players[0].deck.length = deckMe; if (deckFoe != null) S.players[1].deck.length = deckFoe;
      let r = null; const pu = S.log.push.bind(S.log); S.log.push = (...x) => { for (const e of x) if (e.e === 'effect' && e.eff === mag && r == null) { const N = S.players[0].nextSoul; r = { a: { ...N.a }, t: N.t }; } return pu(...x); };
      act(S, { t: 'ready' }); foe.forEach((id, i) => put(S, 1, id, i)); act(S, { t: 'ready' }); return r; };
    eq('오아시스발견: 다음 턴 물 유소울 3 + 총 3', run('OA', ['A3'], ['E1']), { a: { 물: 3 }, t: 3 });
    eq('지친그림자: 적 유닛 2장 → 다음 턴 암흑 2', (r => r && [r.a.암흑, r.t])(run('JJ', ['A3'], ['E1', 'E2'])), [2, 2]);
    eq('농지개척: 아군 유닛 1장 → 금속 1', (r => r && [r.a.금속, r.t])(run('NJ', ['A3'], ['E1'])), [1, 1]);
    eq('아발론의섬광: 적 덱 30 > 아군 덱 25 → 빛 5', (r => r && [r.a.빛, r.t])(run('AV', ['A3'], ['E1'], 25, 30)), [5, 5]);
    eq('아발론의섬광: 덱이 같거나 적으면 발동 안 함', (r => r && [r.a.빛 || 0, r.t])(run('AV', ['A3'], ['E1'], 30, 30)), [0, 0]);
    eq('묶음 7 지원', ['OA', 'JJ', 'NJ', 'AV'].map(k => supported(FX[k][0], 'M')), [true, true, true, true]); }

  { // 3-24: 묶음 8 = 오데나사스·레비아탄(기술을 일반공격으로)·기억상실·크로스카운팅·대환란의징조
    const mk = (n, lv, ap, dp, hp, sk) => ({ n, t: 'U', lv, at: '물', race: '휴먼', aff: '없음', sk: sk || '일반공격', st: ap + ' / ' + dp + ' / ' + hp, coin: '0 / 0 / 0', up: 0, cost: { a: {}, t: 1 } });
    const B8 = { ...T, KS: { n: '기억상실', t: 'M', lv: 1, tm: '방어', cost: { a: {}, t: 1 } }, CC: { n: '크로스카운팅', t: 'M', lv: 2, tm: '공격', cost: { a: {}, t: 1 } }, DH: { n: '대환란의징조', t: 'M', lv: 2, tm: '공격', cost: { a: {}, t: 1 } },
      A3: mk('내3', 1, 3, 0, 9), A4: mk('내4', 1, 4, 0, 9), E1: mk('적1', 2, 1, 0, 9), E2: mk('적2', 3, 1, 2, 9), E3: mk('적3', 2, 1, 0, 9), SK: mk('기술자', 1, 0, 0, 20, '시험공격'),
      OD: mk('오데나사스', 1, 1, 0, 20, '기술봉쇄'), LV: mk('레비아탄', 1, 0, 0, 20, '기술방어'), AT: mk('공격수', 1, 1, 0, 20, '시험공격') };
    const FX = {
      KS: [['activated', '', 'all_enemies', 'replace_skill', 'skill=일반공격', 'n_turns:1', 'KS', '']],
      CC: [['activated', '', 'both_sides', 'deal_damage', 'damage=각 유닛의 AP;type=physical;pairing=같은 자리끼리 서로 동시에;count=min(아군·적군 유닛 수)', 'instant', 'CC', '']],
      DH: [['activated', '아군·적군 핸드 카드 수 합=6', 'all_enemies', 'deal_damage', 'damage=6;order=AP→DP→HP;count=아군 핸드 빈공간 수', 'instant', 'DH', '']],
      SK: [['on_defend', '', 'self', 'modify_stats', 'dp=+1', 'n_turns:1', 'T1', '']],
      AT: [['on_attack', '', 'self', 'modify_stats', 'dp=+1', 'n_turns:1', 'T2', '']],
      OD: [['on_attack', 'AP≥1', 'opponent', 'replace_skill', 'from=특수기술;to=일반기술', 'n_turns:1', 'X07062', '']],
      LV: [['on_defend', '', 'opponent', 'replace_skill', '특수기술을 일반공격 기술로 변경', 'n_turns:1', 'X06846', '']] };
    const run = (mag, mine, foe, hand0, hand1, atkTurn) => { const S = setup(); S.cards = B8; S.effects = FX; initCards(B8, FX);
      if (!atkTurn) { S.attacker = 1; S.phase = 'atk'; foe.forEach((id, i) => put(S, 1, id, i)); act(S, { t: 'ready' }); }
      put(S, 0, mag, 0); mine.forEach((id, i) => put(S, 0, id, i + 1)); S.players[0].hand = Array(6).fill(null); (hand0 || []).forEach((id, i) => { S.players[0].hand[i] = card(id); });
      if (atkTurn) { act(S, { t: 'ready' }); foe.forEach((id, i) => put(S, 1, id, i)); }
      S.players[1].hand = Array(6).fill(null); (hand1 || []).forEach((id, i) => { S.players[1].hand[i] = card(id); });
      let r = null; const pu = S.log.push.bind(S.log); S.log.push = (...x) => { for (const e of x) if (e.e === 'effect' && e.eff === mag && r == null) r = { foe: S.players[1].field.slice(0, 3).map(u => u && u.kind === 'U' ? stat(u, 'hp') : null), my: S.players[0].field.slice(1, 4).map(u => u && u.kind === 'U' ? stat(u, 'hp') : null), sealed: S.players[1].field.slice(0, 3).map(u => u && u.kind === 'U' ? u.sealed || null : null) }; return pu(...x); };
      act(S, { t: 'ready' }); return r; };
    eq('기억상실: 적 유닛 전부 그 턴만 기술 봉쇄', run('KS', ['A3'], ['E1', 'E2'], [], [], false)?.sealed, ['turn', 'turn', null]);
    eq('크로스카운팅: 같은 순번끼리 AP만큼 물리(적2 DP 2가 막음). 내3→적1 9-3, 내4→적2 9-(4-2), 내 유닛은 각 1(적2 AP 1)', run('CC', ['A3', 'A4'], ['E1', 'E2', 'E3'], [], [], true), { foe: [6, 7, 9], my: [8, 8, null], sealed: [null, null, null] });
    eq('크로스카운팅: 적이 더 적으면 적은 쪽 수만큼만', run('CC', ['A3', 'A4'], ['E1'], [], [], true)?.foe, [6, null, null]);
    eq('대환란의징조: 핸드 합 6, 내 빈칸 2 → 적 앞 2장에 6(AP1·HP 5): 9→4, 셋째 그대로', run('DH', ['A3'], ['E1', 'E3', 'E1'], ['A3', 'A3', 'A3', 'A3'], ['A3', 'A3'], true)?.foe, [4, 4, 9]);
    eq('대환란의징조: 핸드 합이 6이 아니면 발동 안 함', run('DH', ['A3'], ['E1', 'E3'], ['A3', 'A3', 'A3', 'A3'], ['A3'], true)?.foe, [9, 9, null]);
    const go = (atkId, defId) => { const S = setup(); S.cards = B8; S.effects = FX; initCards(B8, FX); put(S, 0, atkId, 0); act(S, { t: 'ready' }); put(S, 1, defId, 0); S.players.forEach(Q => { Q.back = []; }); act(S, { t: 'ready' }); return S; };
    eq('시험 기준: 방어기술 기술자는 평소 방어기술(T1)이 나감', go('A3', 'SK').log.some(e => e.e === 'skill' && e.eff === 'T1'), true);
    eq('오데나사스: AP 1 이상 공격시 상대 특수기술을 일반공격으로 → 방어기술 안 나감', go('OD', 'SK').log.some(e => e.e === 'skill' && e.eff === 'T1'), false);
    eq('레비아탄: 방어할 때 공격 쪽 특수기술을 일반공격으로 → 공격기술 안 나감', go('AT', 'LV').log.some(e => e.e === 'skill' && e.eff === 'T2'), false);
    eq('공격수 기본: 공격기술(T2)이 나감', go('AT', 'SK').log.some(e => e.e === 'skill' && e.eff === 'T2'), true);
    eq('묶음 8 지원', [FX.KS[0], FX.CC[0], FX.DH[0]].map(r => supported(r, 'M')).concat(supported(FX.OD[0], 'U'), supported(FX.LV[0], 'U')), [true, true, true, true, true]); }

  { // 3-24: 묶음 9 = 메이거스비젼·파워오브네임·호크맨의지원·동티·트릭스터 (+ 마법 "다음 위치" 생성은 마법 칸 바로 다음에 끼워 넣기)
    const mk = (n, lv, ap, dp, hp, extra) => ({ n, t: 'U', lv, at: '물', race: '휴먼', aff: '없음', sk: '일반공격', st: ap + ' / ' + dp + ' / ' + hp, coin: '0 / 0 / 0', up: 0, cost: { a: {}, t: 1 }, ...(extra || {}) });
    const B9 = { ...T, MV: { n: '메이거스비젼', t: 'M', lv: 2, tm: '공격', cost: { a: {}, t: 1 } }, PN: { n: '파워오브네임', t: 'M', lv: 2, tm: '공격', cost: { a: {}, t: 1 } }, HM: { n: '호크맨의지원', t: 'M', lv: 2, tm: '공격', cost: { a: {}, t: 1 } }, DT: { n: '동티', t: 'M', lv: 2, tm: '공격', cost: { a: {}, t: 1 } },
      W1: mk('위자1', 1, 3, 0, 9, { aff: '위자드' }), W2: mk('위자2', 1, 3, 0, 9, { aff: '위자드' }), A3: mk('내3', 1, 3, 0, 9), E1: mk('적1', 2, 1, 0, 9), E2: mk('적2', 3, 1, 0, 9), E3: mk('적3', 2, 1, 0, 9),
      HK: mk('호크파이터', 3, 3, 0, 3), GG: mk('객귀', 1, 1, 0, 1), WG: mk('원귀', 4, 0, 0, 5), HB: mk('혼백', 5, 4, 2, 6), TR: mk('트릭스터', 1, 1, 0, 5), AA: mk('엔젤릭아머', 1, 1, 0, 5) };
    const FX = {
      MV: [['activated', '아군 필드 위자드 소속 유닛 존재', 'enemy_field_unit_1', 'deal_damage', 'damage=아군 필드 위자드 소속 유닛 수×5;order=적군 필드 앞에서부터', 'instant', 'MV', '']],
      PN: [['activated', '대상 수=아군 필드 빈 공간 수', 'all_enemies', 'deal_damage', 'n=아군 필드 빈 칸 수;damage=적군 필드 앞에서 n장의 이름 글자 수 합;order=적군 1부터 DP→HP 단계별 소진', 'instant', 'PN', '']],
      HM: [['activated', '적군 덱 수 > 아군 덱 수', 'last_ally_field_unit', 'create_card', 'card=호크파이터;count=(적군 덱 수-아군 덱 수)*적군 필드 유닛 수;to=맨 뒤;action=가능', 'instant', 'HM', '']],
      DT: [['activated', '적군 필드 유닛 수=1 객귀;2~3 원귀;4~5 혼백', 'next_ally_field_unit', 'create_card', 'count=1;card_by_enemy_field_count=1:객귀;2-3:원귀;4-5:혼백;to=다음 위치', 'instant', 'DT', '']],
      TR: [['passive', '아군 필드에 엔젤릭아머 존재', 'self', 'modify_stats', 'ap=+1;hp=+1', 'while_on_field', 'TR', '']] };
    const run = (mag, mine, foe, deckMe, deckFoe) => { const S = setup(); S.cards = B9; S.effects = FX; initCards(B9, FX);
      put(S, 0, mag, 0); mine.forEach((id, i) => put(S, 0, id, i + 1)); S.players[0].hand = Array(6).fill(null);
      if (deckMe != null) S.players[0].deck.length = deckMe; if (deckFoe != null) S.players[1].deck.length = deckFoe;
      let r = null; const pu = S.log.push.bind(S.log); S.log.push = (...x) => { for (const e of x) if (e.e === 'effect' && e.eff === mag && r == null) r = { foe: S.players[1].field.slice(0, 3).map(u => u && u.kind === 'U' ? stat(u, 'hp') : null), my: S.players[0].field.map(u => u && u.kind === 'U' ? S.cards[u.card.id].n : null) }; return pu(...x); };
      act(S, { t: 'ready' }); foe.forEach((id, i) => put(S, 1, id, i)); act(S, { t: 'ready' }); return r; };
    eq('메이거스비젼: 위자드 2장 → 10, 적1(AP1+HP9)이 다 받고 적2는 그대로', run('MV', ['W1', 'W2'], ['E1', 'E2'])?.foe, [null, 9, null]);
    eq('메이거스비젼: 위자드 1장 → 5, 적1 AP1+HP4 → HP 5', run('MV', ['W1', 'A3'], ['E1', 'E2'])?.foe, [5, 9, null]);
    eq('메이거스비젼: 위자드가 없으면 발동 안 함', run('MV', ['A3'], ['E1'])?.foe, [9, null, null]);
    eq('파워오브네임: 빈칸 4 → 앞 3장 이름 글자 2+2+2=6을 DP→HP로 적1에 → HP 3', run('PN', ['A3'], ['E1', 'E2', 'E3'])?.foe, [3, 9, 9]);
    eq('호크맨의지원: 덱 차 1 × 적 유닛 2 = 호크파이터 2장을 맨 뒤에', run('HM', ['A3'], ['E1', 'E2'], 20, 21)?.my, [null, '내3', '호크파이터', '호크파이터', null]);
    eq('호크맨의지원: 적 덱이 더 많지 않으면 발동 안 함', run('HM', ['A3'], ['E1', 'E2'], 20, 20)?.my, [null, '내3', null, null, null]);
    eq('동티: 적 유닛 1장 → 객귀를 마법 칸 다음 칸에 끼워 넣고 뒤 카드는 밀림', run('DT', ['A3'], ['E1'])?.my, [null, '객귀', '내3', null, null]);
    eq('동티: 적 유닛 3장 → 원귀', run('DT', ['A3'], ['E1', 'E2', 'E3'])?.my, [null, '원귀', '내3', null, null]);
    { const S = setup(); S.cards = B9; S.effects = FX; initCards(B9, FX); put(S, 0, 'TR', 0);
      const a = stat(S.players[0].field[0], 'ap'); put(S, 0, 'AA', 1); synergy(S, null);
      eq('트릭스터: 엔젤릭아머가 아군 필드에 있으면 AP·HP +1', [a, stat(S.players[0].field[0], 'ap'), stat(S.players[0].field[0], 'hp')], [1, 2, 6]); }
    eq('묶음 9 지원', ['MV', 'PN', 'HM', 'DT'].map(k => supported(FX[k][0], 'M')).concat(supported(FX.TR[0], 'U')), [true, true, true, true, true]); }

  { // 3-24: 묶음 10 = 레니이닛(4턴째 성장 유닛 표기)·힘노틱크리처·그린루나·농민
    const mk = (n, race, ap, hp, coin) => ({ n, t: 'U', lv: 1, at: '숲', race, aff: '없음', sk: '일반공격', st: ap + ' / 0 / ' + hp, coin: coin || '0 / 0 / 0', up: 0, cost: { a: {}, t: 1 } });
    const B10 = { ...T, LN: mk('레니이닛', '페어리', 1, 4), SW: mk('섀도우울프', '비스트', 1, 4), YJ: { n: '야자열매', t: 'I', lv: 1, cost: { a: {}, t: 1 } }, PB: { n: '포이즌벌룬', t: 'I', lv: 1, cost: { a: {}, t: 1 } },
      HN: mk('힘노틱크리처', '크리처', 2, 9), C1: mk('같은종족', '크리처', 1, 9), H1: mk('다른종족', '휴먼', 1, 9), FA: mk('농민', '휴먼', 2, 3, '+C1 / 0 / 0'),
      LU: mk('그린루나', '엘프', 6, 4), G1: { n: '숲땅', t: 'L', lp: 1, prod: { a: { 숲: 1 }, t: 1 } }, G2: { n: '물땅', t: 'L', lp: 1, prod: { a: { 물: 1 }, t: 1 } } };
    const FX = {
      LN: [['turn_start', '성장 유닛; 소환 후 4턴째; 기존 아이템 미장착', 'self', 'equip_card', 'card=야자열매', 'while_equipped', 'X1', '']],
      SW: [['on_summon', '성장 유닛; 4턴째; 기존 아이템 미장착', 'self', 'equip_card', 'item=포이즌벌룬;turn=4;filter=기존 아이템 미장착 시', 'instant', 'X2', '']],
      HN: [['on_attack', 'AP ≥ 1', 'all_allies', 'modify_stats', 'ap=+1;hp=+1;condition=자신과 같은 종족;exclude=self', 'n_turns:1', 'X7170', '']],
      FA: [['on_summon', '핸드에서 필드로 소환시', 'self', 'apply_status', 'status=코인증여;turns=2', 'n_turns:2', 'X6712', ''], ['passive', '코인증여 상태', 'self', 'modify_coin', 'coin=+2', 'n_turns:2', 'X6712', '']],
      LU: [['on_status_start', '아군 백필드 생성 유소울 2종류 이상', 'self', 'modify_upkeep', 'upkeep=+2', 'permanent', 'X8621', '']] };
    initCards(B10, FX);
    eq('묶음 10 지원', [FX.LN[0], FX.SW[0], FX.HN[0], FX.FA[0], FX.FA[1], FX.LU[0]].map((r, i) => supported(r, 'U')), [true, true, true, true, true, true]);
    const mkS = turn => { const S = setup(); S.cards = B10; S.effects = FX; initCards(B10, FX); if (turn) S.turn = turn; return S; };
    { const S = mkS(4); put(S, 0, 'SW', 0); eq('섀도우울프(4턴 표기): 4턴 핸드 소환 → 바로 포이즌벌룬 장착', S.players[0].field[0].item && S.players[0].field[0].item.id, 'PB'); }
    { const S = mkS(3); put(S, 0, 'SW', 0); eq('섀도우울프: 3턴 핸드 소환 → 아직 아님', !!S.players[0].field[0].item, false); }
    { const S = mkS(); put(S, 0, 'LN', 0); for (let i = 0; i < 6; i++) act(S, { t: 'ready' });   // 3턴 끝 → 곧 4턴
      eq('레니이닛(턴 시작 표기): 4턴이 되기 직전 소울코스트에 야자열매 장착', [S.players[0].field[0] && S.players[0].field[0].item && S.players[0].field[0].item.id, S.turn], ['YJ', 4]); }
    { const S = mkS(); put(S, 0, 'HN', 0); put(S, 0, 'C1', 1); put(S, 0, 'H1', 2); act(S, { t: 'ready' });
      let r = null; const pu = S.log.push.bind(S.log); S.log.push = (...x) => { for (const e of x) if (e.e === 'skill' && e.eff === 'X7170' && r == null) r = S.players[0].field.slice(0, 3).map(u => u ? [stat(u, 'ap'), stat(u, 'hp')] : null); return pu(...x); };
      put(S, 1, 'U', 0); act(S, { t: 'ready' });
      eq('힘노틱크리처: 공격시 같은 종족 아군만 AP·HP +1(자신 제외)', r, [[2, 9], [2, 10], [1, 9]]); }
    { const S = mkS(); put(S, 0, 'FA', 0); const u = S.players[0].field[0];
      eq('농민: 핸드에서 소환하면 코인증여(코인 개수 +2)', u.st && u.st.map(x => x.name).join(), '코인증여'); }
    { const K = parseCond('아군 백필드 생성 유소울 2종류 이상', true), S = setup(); S.cards = B10;
      const c = (ids) => ({ S, me: { back: ids.map(id => ({ id })) } });
      eq('그린루나 조건: 속성 2종류 이상', [K.checks.every(f => f(c(['G1', 'G2']))), K.checks.every(f => f(c(['G1', 'G1']))), K.checks.every(f => f(c([])))], [true, false, false]); }
  }

  { // 3-24: 묶음 11 = 동귀비(DP 무시)·루요(빈칸 절반 피해 감소)·불씨의정령(DP에 막히면 무효)·포가튼(같은 종족 오라)·정령의춤
    const mk = (n, race, ap, dp, hp) => ({ n, t: 'U', lv: 1, at: '불', race, aff: '없음', sk: '일반공격', st: ap + ' / ' + dp + ' / ' + hp, coin: '0 / 0 / 0', up: 0, cost: { a: {}, t: 1 } });
    const B11 = { ...T, DG: mk('동귀비', '휴먼', 3, 0, 9), LY: mk('루요', '비스트', 0, 0, 9), BS: mk('불씨의정령', '엘레멘탈', 1, 0, 9), FG: mk('포가튼', '크리처', 2, 0, 9), C1: mk('같은종족', '크리처', 1, 0, 9), H1: mk('다른종족', '휴먼', 1, 0, 9),
      WALL: mk('방벽', '휴먼', 0, 5, 9), HIT: mk('때림', '휴먼', 4, 0, 9), P1: mk('요정1', '페어리', 1, 0, 9), P2: mk('요정2', '페어리', 1, 0, 9), E1: mk('적1', '휴먼', 1, 3, 9), E2: mk('적2', '휴먼', 1, 3, 9),
      JD: { n: '정령의춤', t: 'M', lv: 2, tm: '공격', cost: { a: {}, t: 1 } } };
    const FX = {
      DG: [['on_attack', 'AP 1 이상', 'opponent', 'ignore_dp', 'dp=무시', 'this_attack', 'D1', '']],
      LY: [['on_defend', '방어시', 'self', 'reduce_damage_taken', '(아군 필드 빈공간 수 절반(내림)만큼)', 'this_attack', 'D2', '']],
      BS: [['on_attack', 'AP 1 이상; DP에 막히면 무효', 'opponent', 'modify_stats', 'dp=-1;hp=-1', 'n_turns:1', 'D3', 'P']],
      FG: [['passive', '자신 제외', 'all_allies', 'modify_stats', 'ap=+1;hp=+1;condition=같은 종족;exclude=self', 'while_on_field', 'D4', '']],
      JD: [['activated', '아군 필드 페어리 종족 유닛 1개 이상', 'all_enemies', 'modify_stats', 'dp=-(아군 페어리 유닛 수+각 대상 상태 수);hp=-(아군 페어리 유닛 수+각 대상 상태 수)', 'n_turns:1', 'D5', '']] };
    initCards(B11, FX);
    eq('묶음 11 지원', [FX.DG[0], FX.LY[0], FX.BS[0], FX.FG[0]].map(r => supported(r, 'U')).concat(supported(FX.JD[0], 'M')), [true, true, true, true, true]);
    const fight = (atk, def) => { const S = setup(); S.cards = B11; S.effects = FX; initCards(B11, FX); put(S, 0, atk, 0); act(S, { t: 'ready' }); put(S, 1, def, 0); S.players.forEach(Q => { Q.back = []; });
      let r = null; const pu = S.log.push.bind(S.log); S.log.push = (...x) => { for (const e of x) if (e.e === 'phase' && e.phase === 'battleEnd' && r == null) { const d = S.players[1].field[0]; r = { d: d && stat(d, 'hp') }; } return pu(...x); };
      act(S, { t: 'ready' }); return r; };   // HP 피해는 소울코스트 때 회복하므로 배틀이 끝난 순간에 잼
    eq('동귀비: DP 무시 → 방벽(DP 5) 뒤 HP 9-3', fight('DG', 'WALL').d, 6);
    eq('일반 공격은 DP 5가 막음(대조)', fight('HIT', 'WALL').d, 9);
    eq('루요 방어: 빈칸 4 → 4 피해 중 2 감소 → HP 9-2', fight('HIT', 'LY').d, 7);
    { const S = setup(); S.cards = B11; S.effects = FX; initCards(B11, FX); put(S, 0, 'BS', 0); act(S, { t: 'ready' }); put(S, 1, 'E1', 0); S.players.forEach(Q => { Q.back = []; });
      let r = null; const pu = S.log.push.bind(S.log); S.log.push = (...x) => { for (const e of x) if (e.e === 'skill' && e.eff === 'D3' && r == null) r = 1; return pu(...x); }; act(S, { t: 'ready' });
      eq('불씨의정령: DP 3에 막혀 HP 피해가 없으면 효과 없음', r, null); }
    { const S = setup(); S.cards = B11; S.effects = FX; initCards(B11, FX); put(S, 0, 'BS', 0); act(S, { t: 'ready' }); put(S, 1, 'H1', 0); S.players.forEach(Q => { Q.back = []; });
      let r = null; const pu = S.log.push.bind(S.log); S.log.push = (...x) => { for (const e of x) if (e.e === 'skill' && e.eff === 'D3' && r == null) { const d = S.players[1].field[0]; r = [stat(d, 'dp'), stat(d, 'hp')]; } return pu(...x); }; act(S, { t: 'ready' });
      eq('불씨의정령: HP 피해가 들어가면 상대 DP-1·HP-1(HP 9-1-1)', r, [-1, 7]); }
    { const S = setup(); S.cards = B11; S.effects = FX; initCards(B11, FX); put(S, 0, 'FG', 0); put(S, 0, 'C1', 1); put(S, 0, 'H1', 2); synergy(S, null);
      eq('포가튼: 같은 종족 아군만 AP·HP +1(자신 제외)', S.players[0].field.slice(0, 3).map(u => [stat(u, 'ap'), stat(u, 'hp')]), [[2, 9], [2, 10], [1, 9]]); }
    { const S = setup(); S.cards = B11; S.effects = FX; initCards(B11, FX); put(S, 0, 'JD', 0); put(S, 0, 'P1', 1); put(S, 0, 'P2', 2); act(S, { t: 'ready' }); put(S, 1, 'E1', 0); put(S, 1, 'E2', 1); S.players[1].field[1].st = [{ name: '시험상태', turns: 1 }];
      let r = null; const pu = S.log.push.bind(S.log); S.log.push = (...x) => { for (const e of x) if (e.e === 'effect' && e.eff === 'D5' && r == null) r = S.players[1].field.slice(0, 2).map(u => [stat(u, 'dp'), stat(u, 'hp')]); return pu(...x); }; act(S, { t: 'ready' });
      eq('정령의춤: 요정 2 + 각 대상 상태 수(0, 1) → DP·HP 각 -2, -3', r, [[1, 7], [0, 6]]); }
  }

  { // 3-24: 묶음 12 = 워터스포어·치명독분사·사케크리에·정원관리사·귀혼부
    const mk = (n, race, ap, dp, hp, sk, coin) => ({ n, t: 'U', lv: 1, at: '숲', race, aff: '없음', sk: sk || '일반공격', st: ap + ' / ' + dp + ' / ' + hp, coin: coin || '0 / 0 / 0', up: 0, cost: { a: {}, t: 1 } });
    const B12 = { ...T, WS: { n: '워터스포어', t: 'M', lv: 2, tm: '공격', cost: { a: {}, t: 1 } }, PS: { n: '치명독분사', t: 'M', lv: 2, tm: '공격', cost: { a: {}, t: 1 } },
      MS: mk('내특수', '휴먼', 2, 0, 9, '시험공격'), MN: mk('내일반', '휴먼', 2, 0, 9), ES: mk('적특수', '휴먼', 5, 3, 9, '시험공격'), EN: mk('적일반', '휴먼', 5, 3, 9),
      K1: mk('치명1', '휴먼', 2, 0, 9, '치명공격'), K2: mk('치명2', '휴먼', 2, 0, 9, '치명공격'), E3: mk('적3', '휴먼', 4, 3, 9),
      SC: mk('사케크리에', '자이언트', 3, 0, 9, '자연의경고'), GG: mk('정원관리사', '페어리', 3, 0, 9, '클리브'), WK: mk('약한적', '휴먼', 1, 0, 1), NX: mk('다음적', '휴먼', 3, 3, 9), BX: { ...mk('야수적', '야수', 3, 3, 9), eq: ['야수'] }, FR: mk('마법개구리', '휴먼', 1, 0, 3),
      GH: mk('귀혼유닛', '휴먼', 1, 0, 5, null, '0 / 0 / +C3'), IT: { n: '귀혼부', t: 'I', lv: 1, cost: { a: {}, t: 1 } } };
    const FX = {
      WS: [['activated', '특수기술 보유 유닛 전체의 수만큼; AP는 0 미만으로 내려가지 않음', 'all_enemies', 'modify_stats', 'ap=-(아군+적군 필드 특수기술 보유 유닛 수);min_ap=0', 'n_turns:1', 'W1', '']],
      PS: [['activated', '', 'all_enemies', 'set_stats', 'ap=1;dp=0;hp=1;count=아군 치명기술 보유 유닛 수;from=적 필드 맨 앞부터', 'n_turns:1', 'P1', '']],
      SC: [['on_kill', '적 1 파괴시;대상은 야수가 아닌 행동 가능 다음 유닛', 'next_enemy_field_unit', 'transform_card', 'to=마법개구리', 'instant', 'S1', '']],
      GG: [['on_kill', '적 필드 유닛 1 파괴; 다음 유닛이 행동 가능', 'next_enemy_field_unit', 'modify_stats', 'ap=-2;dp=-2;hp=-2', 'n_turns:1', 'G1', '']],
      IT: [['passive', '', 'equipped_unit', 'modify_stats', 'ap=+3;dp=0;hp=+1', 'while_equipped', 'I1', ''], ['passive', '', 'equipped_unit', 'modify_coin', 'hp_coin=-1', 'while_equipped', 'I1', '']] };
    initCards(B12, FX);
    eq('묶음 12 지원', [FX.WS[0], FX.PS[0]].map(r => supported(r, 'M')).concat(supported(FX.SC[0], 'U'), supported(FX.GG[0], 'U'), supported(FX.IT[1], 'I')), [true, true, true, true, true]);
    const run = (mag, mine, foe) => { const S = setup(); S.cards = B12; S.effects = FX; initCards(B12, FX); put(S, 0, mag, 0); mine.forEach((id, i) => put(S, 0, id, i + 1)); act(S, { t: 'ready' }); foe.forEach((id, i) => put(S, 1, id, i));
      let r = null, hit = false; const pu = S.log.push.bind(S.log); S.log.push = (...x) => { { if (hit && r == null && x.some(e => e.e === 'hit' || e.e === 'phase')) r = S.players[1].field.slice(0, 3).map(u => u ? [stat(u, 'ap'), stat(u, 'dp'), stat(u, 'hp')] : null); for (const e of x) if (e.e === 'effect' && e.eff === mag.replace('WS', 'W1').replace('PS', 'P1')) hit = true; } return pu(...x); };
      act(S, { t: 'ready' }); return r; };
    eq('워터스포어: 양쪽 특수기술 유닛 2 → 적의 특수기술 유닛만 AP 5-2, 일반 유닛은 그대로', run('WS', ['MS', 'MN'], ['ES', 'EN']), [[3, 3, 9], [5, 3, 9], null]);
    eq('치명독분사: 아군 치명 2장 → 적 앞 2장이 AP1/DP0(HP1, 첫 장은 전투로 피해), 셋째는 그대로', run('PS', ['K1', 'K2'], ['ES', 'EN', 'E3']), [[1, 0, -1], [1, 0, 1], [4, 3, 9]]);
    const kill = (atk, victim, next) => { const S = setup(); S.cards = B12; S.effects = FX; initCards(B12, FX); put(S, 0, atk, 0); act(S, { t: 'ready' }); put(S, 1, victim, 0); put(S, 1, next, 1); S.players.forEach(Q => { Q.back = []; });
      let r = null; const pu = S.log.push.bind(S.log); S.log.push = (...x) => { for (const e of x) if (e.e === 'phase' && e.phase === 'battleEnd' && r == null) { const u = S.players[1].field[1]; r = u && { n: S.cards[u.card.id].n, s: [stat(u, 'ap'), stat(u, 'dp'), stat(u, 'hp')] }; } return pu(...x); }; act(S, { t: 'ready' }); return r; };
    eq('사케크리에: 처치 → 다음 적(야수 아님)이 마법개구리로', kill('SC', 'WK', 'NX')?.n, '마법개구리');
    eq('사케크리에: 다음 적이 야수면 그대로', kill('SC', 'WK', 'BX')?.n, '야수적');
    eq('정원관리사: 처치 → 다음 적 AP·DP·HP -2', kill('GG', 'WK', 'NX')?.s, [1, 1, 7]);
    { const S = setup(); S.cards = B12; S.effects = FX; initCards(B12, FX); put(S, 0, 'GH', 0); const u = S.players[0].field[0]; synergy(S, null); const before = u.coinAdd && u.coinAdd.hp || 0;
      handAdd(S.players[0], card('IT')); act(S, { t: 'item', h: S.players[0].hand.findIndex(x => x && x.id === 'IT'), slot: 0 }); synergy(S, null);
      eq('귀혼부: 장착 유닛 HP 코인 개수 -1', [before, S.players[0].field[0].coinAdd && S.players[0].field[0].coinAdd.hp], [0, -1]); }
  }
}
// 3-27: 공통 보드 연산 묶음 — 기존 시험 카드(T.A2, T.U 등)를 재사용한다.
{
  const rows = {"M00765":["activated","","both_sides","modify_coin","paired_slot_coin_count=swap","instant","X03626",""],"M00944":["activated","아군·적군 핸드의 지형 카드 전체;각 소유자의 소각장 맨 아래부터 마법 카드와 순서 대응","both_sides","swap_card","action=각 진영 핸드의 지형 카드를 순서대로, 같은 진영 소각장의 맨 아래(가장 오래된) 마법 카드와 자리 교환(지형 카드는 소각장으로 감); 소각장 마법이 모자라면 남은 지형 카드는 그대로","instant","X03805",""],"M01585":["activated","","all_enemies","move_card","pattern=좌우대칭;preserve_action_state=true","instant","X04445",""],"M03421":["activated","마법 발동 후","enemy_player","remove_ability","hero_ability=첫 번째 적 히어로 능력 제거","instant","X06272",""],"M03424":["activated","마법 발동 후","enemy_player","remove_ability","hero_ability=첫 번째 적 히어로 능력 제거","instant","X06275",""]};
  eq('공통 보드 연산 5개 행 지원', Object.values(rows).map(r => supported(r, 'M')), [true,true,true,true,true]);
  const prep = id => { const S = setup(); S.effects = { A2: [rows[id]] }; initCards(T, S.effects); put(S, 0, 'A2', 0); return S; };
  const effect = (S, id, read) => {
    let result = null; const push = S.log.push.bind(S.log);
    S.log.push = (...es) => { if (result === null && es.some(e => e.e === 'effect' && e.eff === rows[id][6])) result = read(); return push(...es); };
    act(S, { t: 'ready' }); return result;
  };
  { const S = prep('M00765'); put(S, 0, 'U', 1); put(S, 0, 'U', 2); put(S, 0, 'U', 3);
    act(S, { t: 'ready' }); put(S, 1, 'U', 1); put(S, 1, 'U', 2); put(S, 1, 'U', 4);
    const coin = (u, n) => { u.coin = { ap: n ? { op: '+', per: 2, n } : null, dp: null, hp: n ? { op: '-', per: 1, n } : null }; u.coinEff = null; };
    const [A,B] = S.players; [2,1,5].forEach((n,i) => coin(A.field[i+1], n)); coin(B.field[1],4); coin(B.field[2],0); coin(B.field[4],3);
    const counts = P => P.field.map(u => u && u.kind === 'U' ? Math.max(0,...Object.values(u.coinEff || u.coin).map(x => x?.n || 0)) : null);
    eq('코인 교환: 같은 슬롯만, 기본 코인 없는 능력치는 생성 안 됨', effect(S, 'M00765', () => [counts(A),counts(B)]), [[null,4,0,5,null],[null,2,0,null,3]]);
    eq('코인 교환: 다음 턴 임시 설정 삭제', S.players.every(P => P.field.filter(u=>u && u.kind==='U').every(u=>u.stCoinSet==null)), true);
  }
  { const S = prep('M00944'); act(S, { t: 'ready' }); const [A,B] = S.players;
    const a=[card('L'),card('I'),card('L'),card('L')], b=[card('L'),card('U')];
    A.hand=[a[0],null,a[1],a[2],a[3],null]; B.hand=[null,b[0],null,b[1],null,null];
    const ag=[card('U'),card('A3'),card('L'),card('D2')], bg=[card('D2'),card('U'),card('A3')]; A.grave=ag.slice(); B.grave=bg.slice();
    const snap=()=> ({ah:A.hand.map(x=>x?.k??null),bh:B.hand.map(x=>x?.k??null),ag:A.grave.slice(0,4).map(x=>x.k),bg:B.grave.map(x=>x.k)});
    eq('영역 교환: 앞 핸드 슬롯과 오래된 소각장 카드 순서, 부족한 경우 유지', effect(S,'M00944',snap), {
      ah:[ag[1].k,null,a[1].k,ag[3].k,a[3].k,null],bh:[null,bg[0].k,null,b[1].k,null,null],ag:[ag[0].k,a[0].k,ag[2].k,a[2].k],bg:[b[0].k,bg[1].k,bg[2].k]});
  }
  { const S=prep('M01585'); act(S,{t:'ready'}); put(S,1,'U',0); put(S,1,'V',2); put(S,1,'K',3);
    const P=S.players[1], original=P.field.slice(); original[0].acted=true;
    eq('좌우반전: 빈칸 포함, 카드 객체와 행동 상태 및 슬롯 번호 유지',effect(S,'M01585',()=>P.field.map((u,i)=>u ? [u===original[4-i],u.slot,!!u.acted] : null)),[null,[true,1,false],[true,2,false],null,[true,4,true]]);
  }
  for (const id of ['M03421','M03424']) {
    const S=prep(id); act(S,{t:'ready'}); const [A,B]=S.players;
    A.hero=[{n:'A',c:1}]; B.hero=[{n:'B1',c:2},{n:'B2',c:4},{n:'B3',c:6}];
    eq(`${id}: 상대 첫 능력만 제거`,effect(S,id,()=>[A.hero.map(h=>[h.n,h.c]),B.hero.map(h=>[h.n,h.c])]),[[['A',1]],[['B2',4],['B3',6]]]);
    const empty=prep(id); act(empty,{t:'ready'});
    eq(`${id}: 상대 보유 능력이 없으면 변화 없음`,effect(empty,id,()=>empty.players[1].hero.length),0);
  }
}
// 3-28: 공통 수식 엔진 — 기존 시험용 카드 정의를 그대로 사용한다.
{
  const rowOf=(expr)=>['activated','','all_enemies','modify_stats','ap=+('+expr+')','n_turns:1','FORMULA',''];
  const run=(expr,own=2,enemy=4)=>{
    const S=setup(), row=rowOf(expr);
    S.effects={A2:[row]}; initCards(T,S.effects);
    put(S,0,'A2',0); act(S,{t:'ready'}); put(S,1,'U',0);
    const [A,B]=S.players;
    A.hand=Array.from({length:6},(_,i)=>i<own?card('L'):null);
    B.hand=Array.from({length:6},(_,i)=>i<enemy?card('L'):null);
    let got=null; const push=S.log.push.bind(S.log);
    S.log.push=(...es)=>{ if(got===null&&es.some(e=>e.e==='effect'&&e.eff==='FORMULA')) got=stat(B.field[0],'ap'); return push(...es); };
    act(S,{t:'ready'}); return got;
  };
  eq('수식: 내 핸드 빈칸 4개',run('아군 핸드 빈 공간 수'),5);
  eq('수식: 상대 핸드 빈칸 2개',run('적군 핸드 빈 칸 수'),3);
  eq('수식: 양쪽 핸드 빈칸 합 6개',run('양쪽 핸드 빈 칸 수 합'),7);
  eq('수식: 양쪽 핸드 가득 참',run('아군+적군 핸드 빈 공간 수',6,6),1);
  eq('수식: 괄호·최솟값·최댓값 중첩',run('max(1,min(10,2*(아군 핸드 빈 칸 수-1)-1))'),6);
  eq('수식: 곱셈 우선 및 뺄셈 순서', [run('max(0,3-2*2)'),run('max(0,(3-2)*2)'),run('max(0,8-3-2)')],[1,3,4]);
  eq('수식: 알 수 없는 값·잘못된 구문은 미지원',
    ['max(1,알수없는값)','max(1,2,3)','max(1,2','min(,1)'].map(x=>supported(rowOf(x),'M')),['value','value','value','value']);
  {
    const S=setup(); S.effects={A2:[['activated','','last_enemy_field_unit','deal_damage','damage=양쪽 핸드 빈 공간 수;order=HP','instant','FORMULA_DAMAGE','']]}; initCards(T,S.effects);
    put(S,0,'A2',0); act(S,{t:'ready'}); put(S,1,'U',0); put(S,1,'U',2);
    const [A,B]=S.players; A.hand=[card('L'),null,card('L'),null,null,null]; B.hand=[card('L'),card('L'),null,card('L'),card('L'),null];
    let got=null; const push=S.log.push.bind(S.log);
    S.log.push=(...es)=>{if(got===null&&es.some(e=>e.e==='effect'&&e.eff==='FORMULA_DAMAGE'))got=[stat(B.field[0],'hp'),stat(B.field[2],'hp')];return push(...es);};
    act(S,{t:'ready'}); eq('수식: 피해는 선택된 대상에게만 적용',got,[9,3]);
  }
}
// 3-28: 공통 숫자 비교와 공격력 수식. 기존 시험용 카드 정의만 사용.
{
  const run=(cond,ownUnits=2,ownHand=2,enemyHand=4)=>{
    const S=setup(); S.effects={A2:[['activated',cond,'all_enemies','modify_stats','ap=+2','n_turns:1','NUMERIC','']]}; initCards(T,S.effects);
    put(S,0,'A2',0); for(let i=0;i<ownUnits;i++)put(S,0,'U',i+1);
    act(S,{t:'ready'}); put(S,1,'K',0); put(S,1,'U',2);
    const [A,B]=S.players;
    A.hand=Array.from({length:6},(_,i)=>i<ownHand?card('L'):null);
    B.hand=Array.from({length:6},(_,i)=>i<enemyHand?card('L'):null);
    B.field[2].base.dp=3;
    B.field[2].coin={ap:null,dp:null,hp:{op:'+',per:1,n:2}}; B.field[2].coinEff=null;
    let got=null; const push=S.log.push.bind(S.log); S.log.push=(...es)=>{if(got===null&&es.some(e=>e.e==='effect'&&e.eff==='NUMERIC'))got=[stat(B.field[0],'ap'),stat(B.field[2],'ap')];return push(...es);};
    act(S,{t:'ready'}); return got;
  };
  eq('공통 비교: HP 이하 대상만',run('HP ≤ 3'),[2,1]);
  eq('공통 비교: DP 초과 대상만',run('DP > 1'),[0,3]);
  eq('공통 비교: 현재 아군 유닛 수 조건 참/거짓',[run('아군 필드 유닛 수≥2',2),run('아군 필드 유닛 수≥2',1)],[[2,3],[0,1]]);
  eq('공통 비교: 아군 핸드 수의 경계',[run('아군 핸드 카드 수≤2',2,2),run('아군 핸드 카드 수≤2',2,3)],[[2,3],[0,1]]);
  eq('공통 비교: 상대 핸드 수의 경계',[run('적 핸드≥4장',2,2,4),run('적 핸드≥4장',2,2,3)],[[2,3],[0,1]]);
  eq('공통 비교: 해당 능력치 코인 없음',run('HP 코인 수=0'),[2,1]);
  for(const id of ['U','I']){
    const S=setup(); S.effects={[id]:[['on_attack','','self','set_attack_power','AP+DP','this_attack','POWER','']]}; initCards(T,S.effects);
    put(S,0,'U',0); S.players[0].field[0].base.dp=2;
    if(id==='I'){const h=handAdd(S.players[0],card('I'));act(S,{t:'item',h,slot:0});}
    act(S,{t:'ready'}); put(S,1,'V',0); act(S,{t:'ready'});
    eq('공통 공격 수식 '+id,S.log.find(e=>e.e==='hit'&&e.kind==='attack')?.atk,3);
  }
}
// 3-29: 공통 전투 수식의 입력 표기와 현재 전투 수치. 기존 시험 카드로만 확인.
{
  const run=(op,value,{selfDp=2,foeDp=3,foeAp=4,coin=0,rate=0,allies=false,item=false,cond='AP≥1'}={})=>{
    const S=setup(); S.cards={...T,U:{...T.U,at:'숲',aff:'시험소속'},V:{...T.V,at:'숲',aff:'시험소속'},K:{...T.K,at:'물',aff:'기타'}};
    S.effects={[item?'I':'U']:[['on_attack',cond,'self',op,value,'this_attack','FORMULA_COMBAT','']]}; initCards(S.cards,S.effects);
    S.opt.coinRate=rate;put(S,0,'U',0);const a=S.players[0].field[0];a.base.dp=selfDp;
    if(coin){a.coin={ap:{op:'+',per:1,n:coin},dp:null,hp:null};a.coinEff=null;}
    if(item){const h=handAdd(S.players[0],card('I'));act(S,{t:'item',h,slot:0});}
    if(allies){put(S,0,'V',1);put(S,0,'K',2);}
    act(S,{t:'ready'});put(S,1,'V',0);const b=S.players[1].field[0];b.base.dp=foeDp;b.base.ap=foeAp;
    let hp=null;const push=S.log.push.bind(S.log);S.log.push=(...es)=>{if(hp===null&&es.some(e=>e.e==='skill'&&e.eff==='FORMULA_COMBAT'))hp=stat(a,'hp');return push(...es);};
    act(S,{t:'ready'});const hit=S.log.find(e=>e.e==='hit'&&e.kind==='attack'&&e.from===0);
    return [hit?.atk,hit?.dmg,hp];
  };
  eq('전투 수식: 상대 DP 별칭과 절댓값',run('add_bonus_damage','damage=abs(자신 DP-적 DP)',{selfDp:2,foeDp:5}).slice(0,2),[4,0]);
  eq('전투 수식: 괄호 없는 현재 코인 앞면 수',run('modify_stats','ap=+자신 코인 앞면 수;hp=+자신 코인 앞면 수',{coin:2,rate:1,foeDp:0}),[5,5,11]);
  eq('전투 수식: 코인 전부 뒷면',run('modify_stats','ap=+자신 코인 앞면 수;hp=+자신 코인 앞면 수',{coin:2,rate:0,foeDp:0}),[1,1,9]);
  eq('전투 수식: 자신 제외 속성별 필드 수',run('modify_stats','ap=+(자신 제외 아군 필드 숲 속성 유닛 수);hp=+(자신 제외 아군 필드 숲 속성 유닛 수)',{allies:true,foeDp:0}),[2,2,10]);
  eq('전투 수식: 자신 제외 같은 소속 수',run('add_bonus_damage','damage=+(자신 제외 같은 소속 아군 필드 유닛 수);filter=피해량 가산',{allies:true,foeDp:0}).slice(0,2),[2,2]);
  eq('전투 수식: 명시적 AP 대입은 상대 방어 유지',run('set_attack_power','AP=상대 AP',{item:true,foeAp:4,foeDp:2}).slice(0,2),[4,2]);
  eq('전투 조건: 공격 AP 표기',run('modify_stats','ap=+2',{cond:'공격 AP≥1',foeDp:0}).slice(0,2),[3,3]);
}
// 3-30: 공통 순번 값과 개수 제한 피해. 기존 시험 카드만 사용.
{
  const run=(op,value,target='all_enemies',opts={})=>{
    const S=setup();S.cards={...T,K:{...T.K,n:'가 나 다 라'}};S.effects={A2:[['activated','',target,op,value,op==='deal_damage'?'instant':'n_turns:1','GENERIC_LIMIT','']]};initCards(S.cards,S.effects);
    put(S,0,'A2',0);put(S,0,'U',2);const a=S.players[0].field[2];a.base.ap=2;a.base.dp=3;a.base.hp=4;
    if(opts.second){put(S,0,'U',4);S.players[0].field[4].base.ap=5;}
    act(S,{t:'ready'});put(S,1,opts.firstWeak?'K':'U',0);put(S,1,'U',2);put(S,1,'U',4);
    const [A,B]=S.players;A.hand=Array.from({length:6},(_,i)=>i<(opts.hand??4)?card('L'):null);B.hand=Array.from({length:6},(_,i)=>i<3?card('L'):null);
    if(opts.dp)B.field[2].base.dp=2;
    let got=null;const push=S.log.push.bind(S.log);S.log.push=(...es)=>{if(got===null&&es.some(e=>e.e==='effect'&&e.eff==='GENERIC_LIMIT'))got=B.field.map(u=>u?[stat(u,'ap'),stat(u,'dp'),stat(u,'hp')]:null);return push(...es);};
    act(S,{t:'ready'});return got;
  };
  eq('순번 참조: 빈 필드 제외하고 두 번째 아군 AP',run('modify_stats','ap=+(아군 필드 유닛2 AP)','enemy_field_unit_1',{second:true})[0],[6,0,9]);
  eq('순번 참조: 존재하지 않는 대상의 수치 0',run('modify_stats','ap=+(아군 필드 유닛3 AP)','enemy_field_unit_1')[0],[1,0,9]);
  eq('순번 참조: 첫 아군 AP/DP/HP',run('modify_stats','ap=+(아군1 AP);dp=+(아군1 DP);hp=+(아군1 HP)','enemy_field_unit_1')[0],[3,3,13]);
  eq('제한 피해: 대상 수만큼 앞에서부터, 사이 빈 슬롯 제외',run('deal_damage','count=아군 핸드 빈 공간 수;damage=2;order=HP').filter(Boolean).map(x=>x[2]),[7,7,9]);
  eq('제한 피해: 핸드가 가득 차면 0장',run('deal_damage','count=아군 핸드 빈 공간 수;damage=2;order=HP','all_enemies',{hand:6}).filter(Boolean).map(x=>x[2]),[9,9,9]);
  eq('제한 피해: 먼저 선택한 순번 값은 파괴 후 바뀌지 않음',run('deal_damage','count=2;damage=적군 필드 유닛1 이름 글자 수;type=물리','all_enemies',{firstWeak:true,dp:true}),[[0,0,NaN],null,[1,2,7],null,[1,0,9]]);
  const row=['activated','','all_enemies','deal_damage','count=알수없는값;damage=1','instant','X',''];
  eq('제한 피해: 알 수 없는 수량 미지원',supported(row,'M')===true,false);
}
// 3-31: 공통 수량 제한을 상태·능력치에 재사용.
{
  const run=(op,value,cond='',n=1)=>{
    const S=setup();S.cards={...T,U:{...T.U,at:'금속'},V:{...T.V,at:'숲'}};S.effects={A2:[['activated',cond,'all_enemies',op,value,op==='apply_status'?'instant':'n_turns:1','LIMIT_GENERIC','']]};initCards(S.cards,S.effects);
    put(S,0,'A2',0);for(let i=0;i<n;i++)put(S,0,'U',i+1);
    act(S,{t:'ready'});put(S,1,'V',0);put(S,1,'V',2);put(S,1,'V',4);const B=S.players[1];let got=null;
    const push=S.log.push.bind(S.log);S.log.push=(...es)=>{if(got===null&&es.some(e=>e.e==='effect'&&e.eff==='LIMIT_GENERIC'))got=B.field.filter(Boolean).map(u=>[stat(u,'ap'),stat(u,'hp'),(u.st||[]).some(t=>t.name==='행동불능')]);return push(...es);};
    act(S,{t:'ready'});return got;
  };
  eq('수량 제한: 속성 개수만큼 능력치 변화',run('modify_stats','hp=-2;count=아군 필드 금속 속성 유닛 수','',2).map(x=>x[1]),[7,7,9]);
  eq('수량 제한: 전체 수의 차만큼 상태 적용',run('apply_status','status=행동불능;count=적군 유닛 수-아군 필드 유닛 수','적군 필드 유닛 수 > 아군 필드 유닛 수',1).map(x=>x[2]),[true,true,false]);
  eq('수량 제한: 수의 차가 0이면 미적용',run('apply_status','status=행동불능;count=적군 유닛 수-아군 필드 유닛 수','적군 필드 유닛 수 > 아군 필드 유닛 수',3).map(x=>x[2]),[false,false,false]);
  eq('수량 수식: 두 진영 유닛 수를 덧셈으로 계산',run('modify_stats','ap=+(아군유닛수+적군유닛수)','',1).map(x=>x[0]),[4,4,4]);
  const r=['activated','','all_enemies','apply_status','status=미등록상태;count=1','instant','X',''];
  eq('수량 제한: 미등록 상태 미지원',supported(r,'M')===true,false);
}
// 3-32: 공통 정수 반올림과 종류별 영역 수량. 기존 시험 카드만 사용.
{
  const run=expr=>{
    const S=setup();S.cards={...T,U:{...T.U,up:5}};S.effects={A2:[['activated','','all_enemies','modify_stats','ap=+('+expr+')','n_turns:1','ROUND','']]};initCards(S.cards,S.effects);
    put(S,0,'A2',0);put(S,0,'V',1);act(S,{t:'ready'});put(S,1,'U',0);put(S,1,'V',2);
    const [A,B]=S.players;A.hand=[card('A2'),null,card('D2'),card('L'),null,null];B.hand=[null,card('A3'),card('I'),null,null,null];
    B.field[0].base.dp=3;B.field[2].base.dp=2;
    let got=null;const push=S.log.push.bind(S.log);S.log.push=(...es)=>{if(got===null&&es.some(e=>e.e==='effect'&&e.eff==='ROUND'))got=stat(B.field[0],'ap');return push(...es);};
    act(S,{t:'ready'});return got;
  };
  eq('정수 수식: 올림·내림·절댓값',[run('ceil(5/2)'),run('floor(5/2)'),run('abs(아군필드유닛수-적군필드유닛수)')],[4,3,2]);
  eq('정수 수식: 대상 유지비',[run('ceil(자신 유지비 수/2)'),run('floor((AP+HP)/2)')],[4,6]);
  eq('정수 수식: 종류별 핸드 카드 수와 필드 합',[run('아군·적군 핸드 마법 수 합'),run('적군 필드 DP 합')],[4,6]);
  eq('정수 수식: 0으로 나누는 식 미지원',supported(['activated','','all_enemies','modify_stats','ap=+ceil(5/0)','n_turns:1','X',''],'M')===true,false);
  {
    const S=setup();S.cards={...T,U:{...T.U,up:5}};S.effects={A2:[
      ['activated','','all_enemies','apply_status','status=행동불능','n_turns:1','ENDROUND',''],
      ['on_status_end','행동불능 상태 해제','self','modify_stats','ap=+(ceil(자신 유지비 수/2));hp=+(ceil(자신 유지비 수/2))','permanent','ENDROUND','']]};
    initCards(S.cards,S.effects);put(S,0,'A2',0);act(S,{t:'ready'});put(S,1,'U',0);
    let got=null;const push=S.log.push.bind(S.log);S.log.push=(...es)=>{if(got===null&&es.some(e=>e.e==='effect'&&e.eff==='ENDROUND'&&e.op==='modify_stats')){const u=S.players[1].field[0];got=[stat(u,'ap'),stat(u,'hp')];}return push(...es);};
    act(S,{t:'ready'});eq('정수 수식: 상태 종료 후 영구 수치 변동',got,[4,12]);
  }
}
// 3-33: 공통 두 참조 수치 교환 및 구조화된 레벨 선택. 기존 시험 카드만 사용.
{
  const swap=expr=>{
    const S=setup();S.effects={A2:[['activated','','both_sides','swap_stats',expr,'n_turns:1','PAIR','']]};initCards(T,S.effects);
    put(S,0,'A2',0);put(S,0,'U',2);const a=S.players[0].field[2];a.base.ap=2;
    act(S,{t:'ready'});put(S,1,'V',3);const b=S.players[1].field[3];
    let got=null;const push=S.log.push.bind(S.log);S.log.push=(...es)=>{if(got===null&&es.some(e=>e.e==='effect'&&e.eff==='PAIR'))got=[stat(a,'ap'),stat(b,'hp'),a.mods.map(x=>x.until),b.mods.map(x=>x.until)];return push(...es);};
    act(S,{t:'ready'});return got;
  };
  eq('두 수치 교환: 순번과 빈칸, 원래 두 값을 동시에 교체',swap('ally1.ap<->enemy1.hp'),[9,2,['turn'],['turn']]);
  eq('두 수치 교환: 참조 대상 없으면 양쪽 모두 유지',swap('ally2.ap<->enemy1.hp'),[2,9,[],[]]);
  {
    const S=setup();S.effects={A2:[['activated','양 진영 필드 유닛 중 레벨 2 또는 3','both_sides','destroy','condition=level in {2,3}','instant','LEVELS','']]};initCards(T,S.effects);
    put(S,0,'A2',0);put(S,0,'U',1);put(S,0,'U',3);S.players[0].field[1].lv=2;
    act(S,{t:'ready'});put(S,1,'V',0);put(S,1,'V',2);S.players[1].field[0].lv=3;
    let got=null;const push=S.log.push.bind(S.log);S.log.push=(...es)=>{if(got===null&&es.some(e=>e.e==='effect'&&e.eff==='LEVELS'))got=S.players.map(P=>P.field.map(u=>u?.lv??null));return push(...es);};
    act(S,{t:'ready'});eq('레벨 목록 선택: 지정된 레벨만 양 진영에서 제거',got,[[2,0,null,1,null],[0,null,1,null,null]]);
  }
}
// 3-34: 공통 영역 이동. 이미 있는 시험 카드 객체를 그대로 옮긴다.
{
  const run=(cond,value,ids,occupied)=>{
    const S=setup();S.cards={...T,I:{...T.I,at:'불'},U:{...T.U,at:'물'}};
    S.effects={A2:[['activated',cond,'ally_discard_pile','move_card',value,'instant','ZONE','']]};initCards(S.cards,S.effects);
    put(S,0,'A2',0);act(S,{t:'ready'});const P=S.players[0];
    const old=ids.map(card);P.grave=old.slice();P.hand=Array.from({length:6},(_,i)=>i<occupied?card('L'):null);
    let got=null;const push=S.log.push.bind(S.log);S.log.push=(...es)=>{if(got===null&&es.some(e=>e.e==='effect'&&e.eff==='ZONE'))got={hand:handCards(P).map(x=>old.indexOf(x)).filter(i=>i>=0),grave:P.grave.map(x=>old.indexOf(x)),n:es.find(e=>e.e==='effect'&&e.eff==='ZONE').n};return push(...es);};
    act(S,{t:'ready'});return got;
  };
  const cond='아군 핸드 빈 공간; 최대 3장; 유닛 카드',value='to=ally_hand;count=min(3,핸드 빈 공간 수);order=소각장 아래부터';
  eq('영역 이동: 종류 일치, 오래된 객체부터 빈칸만큼 회수',run(cond,value,['I','U','V','K'],4),{hand:[1,2],grave:[0,3],n:2});
  eq('영역 이동: 가득 찬 핸드는 변경 없음',run(cond,value,['U'],6),{hand:[],grave:[0],n:0});
  eq('영역 이동: 속성 및 종류 일치',run('아군 소각장에 불속성 아이템 존재','card=불속성 아이템 1;from=소각장;to=아군 핸드 빈공간',['U','I','I'],0),{hand:[1],grave:[0,2],n:1});
  eq('영역 이동: 현재 발동한 카드를 제외',run('아군 핸드 빈 공간; 최대 3장; 마법 카드',value,['A2'],0),{hand:[0],grave:[],n:1});
  eq('영역 이동: 불일치 최대 수는 미지원',supported(['activated',cond,'ally_discard_pile','move_card',value.replace('min(3','min(2'),'instant','Z',''],'M')===true,false);
  const S=setup();S.effects={K:[['on_destroy','아군 소각장에 땅 존재','ally_discard_pile','move_card','card=땅;to=덱 맨 위','instant','ZONE_DECK','']]};initCards(T,S.effects);
  put(S,0,'K',2);act(S,{t:'ready'});put(S,1,'U',0);S.players[1].field[0].base.ap=5;
  const P=S.players[0],a=card('L'),b=card('I'),c=card('L');P.grave=[a,b,c];let got=null;
  const push=S.log.push.bind(S.log);S.log.push=(...es)=>{if(got===null&&es.some(e=>e.e==='toDeck'))got=[P.deck[0]===a,P.grave.includes(a),P.grave.includes(b),P.grave.includes(c)];return push(...es);};
  S.phase='atk';S.attacker=1;act(S,{t:'ready'});act(S,{t:'ready'});
  eq('영역 이동: 파괴 후 같은 이름의 오래된 객체를 덱 위로',got,[true,false,true,true]);
}
// 3-35: 영역 이동의 발동 원본 구분과 규칙 캐시 수명 점검.
{
  const S=setup(),P=S.players[0];
  const row=['activated','아군 핸드 빈 공간; 최대 3장; 마법 카드','ally_discard_pile','move_card','to=ally_hand;count=min(3,핸드 빈 공간 수);order=소각장 아래부터','instant','IDENTITY',''];
  S.effects={A2:[row]};initCards(T,S.effects);
  put(S,0,'A2',0);const source=P.field[0].card,old=card('A2'),later=card('A3');P.grave=[old];
  act(S,{t:'ready'});let got;
  const push=S.log.push.bind(S.log);S.log.push=(...es)=>{
    if(es.some(e=>e.e==='magic'&&e.id==='A2'))P.grave.push(later);
    if(es.some(e=>e.e==='effect'&&e.eff==='IDENTITY'))got=[handCards(P).includes(old),handCards(P).includes(later),handCards(P).includes(source),P.grave.includes(source)];
    return push(...es);
  };
  act(S,{t:'ready'});
  eq('영역 이동: 발동 원본 위치가 바뀌어도 원본만 제외',got,[true,true,false,false]);
  const named=['on_destroy','아군 소각장에 땅 존재','ally_discard_pile','move_card','card=땅;to=덱 맨 위','instant','CACHE',''];
  const fx={K:[named]};
  initCards(T,fx);eq('규칙 캐시: 이름 존재',supported(named,'U')===true,true);
  initCards({...T,L:{...T.L,n:'다른 땅'}},fx);eq('규칙 캐시: 목록 변경 후 이전 해석 재사용 금지',supported(named,'U')===true,false);
  initCards(T,fx);eq('규칙 캐시: 목록 복귀 후 재해석',supported(named,'U')===true,true);
}
// 3-36: 공통 수식 평가기 — 전투의 수량 참조에는 동일한 산술 문법 사용.
{
  const run=expr=>{
    const S=setup();S.effects={U:[['on_attack','AP≥1','self','modify_stats','ap=+('+expr+')','this_attack','MATH','']]};initCards(T,S.effects);
    put(S,0,'U',0);S.players[0].field[0].base.dp=2;
    act(S,{t:'ready'});put(S,1,'V',0);S.players[1].field[0].base.dp=0;
    act(S,{t:'ready'});return S.log.find(e=>e.e==='hit'&&e.kind==='attack'&&e.from===0)?.atk;
  };
  eq('수식 공통: 곱셈 우선순위',run('2+3*2'),9);
  eq('수식 공통: 괄호와 현재 스탯',run('(자신 DP+1)*2'),7);
  eq('수식 공통: 중첩 min/max 및 올림',run('max(2,min(4,ceil((자신 DP+3)/2)))'),4);
  eq('수식 공통: 내림과 음수 절댓값',run('floor(abs(2-7)/2)'),3);
  for(const expr of ['ceil(5/0)','(2+3','미등록값*2','5/0,올림']){
    const r=['on_attack','AP≥1','self','modify_stats','ap=+('+expr+')','this_attack','BAD_MATH',''];
    eq('수식 공통: 잘못된 입력 미지원 '+expr,supported(r,'U')===true,false);
  }
}
// 3-37: 일반 정수 연산, 구조화된 공통 조건, 잘못된 숫자 입력.
{
  const {parseDamage,parseStatValue}=await import('../effects.js');
  eq('값 검증: 초과 등호 거절',parseStatValue('ap=2=9'),null);
  eq('값 검증: 안전 정수 범위를 넘는 수치 거절',parseStatValue('ap=9007199254740992'),null);
  eq('값 검증: 중복 피해 키 거절',parseDamage('damage=1;damage=2'),null);
  eq('값 검증: 잘못된 피해 대입 거절',parseDamage('damage=2=3'),null);
  eq('값 검증: 유효 피해 보존',parseDamage('damage=2;type=physical'),{n:2,kind:'physical'});
  eq('값 검증: 기존 스탯 중복 마지막 값 처리 유지',parseStatValue('hp=+2;hp=+3'),{hp:{op:'+',v:3}});
  const run=(cond,value,hand=2)=>{
    const S=setup();S.effects={A2:[['activated',cond,'all_enemies','modify_stats',value,'n_turns:1','STATE_MATH','']]};initCards(T,S.effects);
    put(S,0,'A2',0);act(S,{t:'ready'});put(S,1,'V',0);put(S,1,'U',2);S.players[1].field[0].base.dp=3;S.players[1].field[2].base.dp=1;
    const [A,B]=S.players;A.hand=Array.from({length:6},(_,i)=>i<hand?card('L'):null);
    let got;const push=S.log.push.bind(S.log);S.log.push=(...es)=>{if(es.some(e=>e.e==='effect'&&e.eff==='STATE_MATH'))got=B.field.filter(Boolean).map(u=>[stat(u,'ap'),stat(u,'dp'),stat(u,'hp')]);return push(...es);};
    act(S,{t:'ready'});return got;
  };
  eq('공통 산술: 범위 제한과 양수 나머지',run('','ap=+clamp(9,1,4);hp=+mod(-5,3)'),[[4,3,10],[5,1,10]]);
  eq('공통 산술: 반올림',run('','ap=+round(5/2)'),[[3,3,9],[4,1,9]]);
  eq('공통 조건: 진영 수량 비교 후 개별 대상 필터',run('when(ally.hand>=2);target_if(target.dp>1)','hp=-2'),[[0,3,7],[1,1,9]]);
  eq('공통 조건: 전체 조건 불충족 시 변경 없음',run('when(ally.hand>=3);target_if(target.dp>1)','hp=-2'),[[0,3,9],[1,1,9]]);
  eq('공통 조건: 중첩 수식 비교와 부등호',run('when(mod(ally.hand,2)!=1);target_if(target.dp+target.ap>=3)','hp=-1'),[[0,3,8],[1,1,9]]);
  for(const cond of ['when(target.hp>1)','when(ally.unknown>0)','when(ally.hand>0>1)','target_if(target.unknown>0)'])
    eq('공통 조건: 잘못된 참조 거절 '+cond,supported(['activated',cond,'all_enemies','modify_stats','hp=-1','n_turns:1','INVALID',''],'M')===true,false);
  eq('공통 조건: 대상 필터를 영역 이동에 잘못 사용하는 경우 거절',supported(['activated','target_if(target.ap>0)','all_enemies','move_card','pattern=좌우대칭;preserve_action_state=true','instant','INVALID',''],'M')===true,false);
  for(const v of ['ap=+mod(3,0)','ap=+clamp(3,5,1)','ap=+round(3/0)','ap=+clamp(3,1,2,3)'])
    eq('공통 산술: 잘못된 범위 거절 '+v,supported(['activated','','all_enemies','modify_stats',v,'n_turns:1','INVALID',''],'M')===true,false);
}
// 3-38: 일반 엔진 상태 검사기의 정상/오류 사례.
{
  const {assertState}=await import('./state_audit.mjs');
  const fails=S=>{try{assertState(S);return false;}catch{return true;}};
  let S=setup();eq('상태 검사: 정상 게임',fails(S),false);
  S=setup();S.players[0].hand[0]=S.players[0].deck[0];eq('상태 검사: 같은 카드 객체 중복',fails(S),true);
  S=setup();S.players[0].hand[0]={...S.players[0].deck[0]};eq('상태 검사: 같은 카드 키 중복',fails(S),true);
  S=setup();put(S,0,'U',0);S.players[0].field[0].slot=2;eq('상태 검사: 필드 좌표 오류',fails(S),true);
  S=setup();S.players[0].life=NaN;eq('상태 검사: 비정상 수치',fails(S),true);
}
// 3-39: 공통 논리 조건 및 명시적 동시 값 평가. 기존 시험용 객체만 사용.
{
  const {playTurn}=await import('../ai.js');
  const pred=(cond,P=setup())=>{
    const K=parseCond(cond);if(!K)return null;
    const c={S:P,me:P.players[0],foe:P.players[1],H:{stat},turn:P.turn};
    return K.checks.every(f=>f(c));
  };
  eq('논리 조건: all의 조건 모두 참',pred('when(all(ally.hand=0,enemy.deck>0))'),true);
  eq('논리 조건: all의 일부 거짓',pred('when(all(ally.hand=0,enemy.deck=0))'),false);
  eq('논리 조건: any와 not의 중첩',pred('when(any(ally.hand>0,not(enemy.deck=0)))'),true);
  eq('논리 조건: 중첩 산술 쉼표 구분',pred('when(all(min(2,3)=2,mod(5,2)=1))'),true);
  for(const c of ['when(all(ally.hand=0))','when(not(ally.hand=0,enemy.deck=0))','when(any(ally.hand=0,unknown=1))','when(unknown○>1)'])
    eq('논리 조건: 잘못된 명시형은 미지원 '+c,pred(c),null);
  const run=(snapshot,cond='')=>{
    const S=setup();const value='damage=적군 필드 유닛 수;order=HP'+(snapshot?';snapshot=true':'');
    S.effects={A2:[['activated',cond,'all_enemies','deal_damage',value,'instant','SNAP','']]};initCards(T,S.effects);
    put(S,0,'A2',0);act(S,{t:'ready'});put(S,1,'K',0);put(S,1,'U',2);
    const B=S.players[1];let got=null;const push=S.log.push.bind(S.log);S.log.push=(...es)=>{if(es.some(e=>e.e==='effect'&&e.eff==='SNAP'))got=B.field.map(u=>u?stat(u,'hp'):null);return push(...es);};
    act(S,{t:'ready'});return got;
  };
  eq('동적 값 순차 평가: 기존 순서 유지',run(false),[null,null,8,null,null]);
  eq('동적 값 동시 평가: 첫 대상 소멸 전에 모든 값을 읽음',run(true),[null,null,7,null,null]);
  eq('동적 값 동시 평가: 전체 조건이 거짓이면 미적용',run(true,'when(ally.hand>99)'),[1,null,9,null,null]);
  eq('동적 값 동시 평가: 알 수 없는 식 거절',supported(['activated','','all_enemies','deal_damage','damage=unknown;snapshot=true','instant','SNAP',''],'M')===true,false);
  eq('동적 값 동시 평가: 비지원 트리거 거절',supported(['on_summon','','all_enemies','deal_damage','damage=적군 필드 유닛 수;snapshot=true','instant','SNAP',''],'U')===true,false);
  const S=setup();let observed=0;playTurn(S,{afterAction:(s,a)=>{if(s===S&&a.t)observed++;}});
  eq('상태 검사: 행동 후 콜백 실제 실행',observed>0,true);
}
{
  const S=setup();S.players[0].life=NaN;
  const c={S,me:S.players[0],foe:S.players[1],H:{stat}};
  eq('논리 조건: 비정상 값의 부정은 참이 되지 않음',parseCond('when(not(ally.life>0))').checks[0](c),false);
  eq('논리 조건: 상태 설명 처리에서 잘못된 명시 조건은 통과 금지',parseCond('when(unknown상태)',true),null);
}
// 3-40: 런타임 수치 검증. 안전 정수 밖의 결과는 상태에 쓰지 않는다.
{
  const run=(op,value)=>{
    const S=setup();S.effects={A2:[['activated','','all_enemies',op,value,op==='deal_damage'?'instant':'n_turns:1','NUMERIC_RUNTIME','']]};initCards(T,S.effects);
    put(S,0,'A2',0);act(S,{t:'ready'});put(S,1,'K',0);put(S,1,'U',2);const B=S.players[1];let got=null;
    const push=S.log.push.bind(S.log);S.log.push=(...es)=>{
      if(es.some(e=>e.e==='effect'&&e.eff==='NUMERIC_RUNTIME'))got=B.field.map(u=>u?[stat(u,'ap'),stat(u,'hp')]:null);
      return push(...es);
    };
    act(S,{t:'ready'});
    return {got,skip:S.log.filter(e=>e.e==='skip'&&e.eff==='NUMERIC_RUNTIME'&&e.why==='numeric_runtime').length,n:S.log.find(e=>e.e==='effect'&&e.eff==='NUMERIC_RUNTIME')?.n??0};
  };
  eq('수치 실행: 범위를 벗어난 피해는 중단하고 나머지 상태 보존',run('deal_damage','damage=9007199254740991*2'),{got:[[0,1],null,[1,9],null,null],skip:2,n:0});
  eq('수치 실행: 잘못된 능력치 변화는 기록 후 건너뜀',run('modify_stats','ap=+(9007199254740991*2)'),{got:[[0,1],null,[1,9],null,null],skip:2,n:0});
  eq('수치 실행: 순차 계산은 유효한 대상만 반영',run('deal_damage','damage=HP*2000000000000000'),{got:[[0,NaN],null,[1,9],null,null],skip:1,n:1});
  const snap=run('deal_damage','damage=HP*2000000000000000;snapshot=true');
  eq('수치 실행: 스냅샷에 비정상 값 하나라도 있으면 전체 적용 금지',[snap.skip,snap.n],[1,0]);
  {
    const S=setup();S.effects={U:[['on_attack','AP≥1','self','modify_stats','ap=+(9007199254740991*2)','this_attack','COMBAT_NUMERIC','']]};initCards(T,S.effects);
    put(S,0,'U',0);act(S,{t:'ready'});put(S,1,'V',0);act(S,{t:'ready'});
    eq('수치 실행: 전투 수식 오류가 공격력에 반영되지 않음',S.log.find(e=>e.e==='hit'&&e.kind==='attack'&&e.from===0)?.atk,1);
    eq('수치 실행: 전투 수식 오류 기록',S.log.some(e=>e.e==='skip'&&e.eff==='COMBAT_NUMERIC'&&e.why==='numeric_runtime'),true);
  }
}
// 3-41: 구조화된 공통 대상 선택. 새로운 카드 데이터 없이 시험.
{
  const run=(cond,hand=2,target='all_enemies',op='modify_stats',value='hp=-1')=>{
    const S=setup();S.effects={A2:[['activated',cond,target,op,value,op==='deal_damage'?'instant':'n_turns:1','SELECT','']]};initCards(T,S.effects);
    put(S,0,'A2',0);put(S,0,'U',1);act(S,{t:'ready'});put(S,1,'U',0);put(S,1,'V',2);put(S,1,'U',4);
    const [A,B]=S.players;A.hand=Array.from({length:6},(_,i)=>i<hand?card('L'):null);
    B.field[0].base.hp=5;B.field[2].base.hp=8;B.field[4].base.hp=8;
    B.field[0].base.dp=2;B.field[2].base.dp=0;B.field[4].base.dp=1;
    let got;const push=S.log.push.bind(S.log);S.log.push=(...es)=>{const e=es.find(e=>e.e==='effect'&&e.eff==='SELECT');if(e)got=e.targets||[];return push(...es);};
    act(S,{t:'ready'});return got;
  };
  eq('대상 선택: 최고 HP 동률은 원래 순서',run('select(highest.hp,2)'),[[1,2],[1,4]]);
  eq('대상 선택: 최저 DP',run('select(lowest.dp,2)'),[[1,2],[1,4]]);
  eq('대상 선택: 첫 빈칸 제외',run('select(first,2)'),[[1,0],[1,2]]);
  eq('대상 선택: 뒤에서부터',run('select(last,2)'),[[1,4],[1,2]]);
  eq('대상 선택: 동적 한도',run('select(highest.hp,ally.hand)',1),[[1,2]]);
  eq('대상 선택: 0장 한도',run('select(first,ally.hand)',0),[]);
  eq('대상 선택: 필터를 먼저 적용',run('target_if(target.dp>=1);select(highest.hp,1)'),[[1,4]]);
  eq('대상 선택: 양쪽 전체에서 가장 높은 HP',run('select(highest.hp,1)',2,'both_sides'),[[0,1]]);
  eq('대상 선택: 선택 후 동적 값 스냅샷',run('target_if(target.hp>=5);select(lowest.hp,2)',2,'all_enemies','deal_damage','damage=적군 필드 유닛 수;snapshot=true'),[[1,0],[1,2]]);
  for(const cond of ['select(highest.unknown,1)','select(first,-1)','select(first,1);select(last,1)','select(first,unknown)'])
    eq('대상 선택: 알 수 없는 선택 조건 거절 '+cond,supported(['activated',cond,'all_enemies','modify_stats','hp=-1','n_turns:1','INVALID',''],'M')===true,false);
  eq('대상 선택: 단일 위치 대상에 범위 선택 잘못 사용',supported(['activated','select(first,2)','enemy_field_unit_1','modify_stats','hp=-1','n_turns:1','INVALID',''],'M')===true,false);
}
// 3-42: 번갈아 실행되는 게임의 규칙 환경 분리.
{
  const fx={K:[['on_destroy','아군 소각장에 땅 존재','ally_discard_pile','move_card','card=땅;to=덱 맨 위','instant','CONTEXT','']]};
  const A=setup();A.effects=fx;initCards(A.cards,A.effects);
  put(A,0,'K',2);act(A,{t:'ready'});put(A,1,'U',0);A.players[1].field[0].base.ap=5;
  const old=card('L');A.players[0].grave=[old];
  const B=setup();B.cards={...T,L:{...T.L,n:'다른 땅'}};B.effects=fx;initCards(B.cards,B.effects);
  eq('게임 환경: 두 번째 목록에서 누락된 정의는 미지원',supported(fx.K[0],'U')===true,false);
  A.phase='atk';A.attacker=1;let received=false;const push=A.log.push.bind(A.log);A.log.push=(...es)=>{if(es.some(e=>e.e==='toDeck'))received=A.players[0].deck[0]===old;return push(...es);};
  act(A,{t:'ready'});act(A,{t:'ready'});
  eq('게임 환경: 다른 게임 실행 후 첫 게임 규칙 복귀',received,true);
  const {legalActions}=await import('../game.js');legalActions(B);
  eq('게임 환경: 다른 목록으로 전환하면 해당 규칙 재검사',supported(fx.K[0],'U')===true,false);
  legalActions(A);eq('게임 환경: 다시 전환해도 기존 규칙 복구',supported(fx.K[0],'U')===true,true);
}

// 묶음 20: 수량 변수, 지형 순번 범위, 능력 제한, 합계 피해와 지형 1개 파괴.
{
  const {runEffects,runSkills}=await import('../effects.js');
  const row=(cond,target,op,value,dur='n_turns:1',flag='')=>['activated',cond,target,op,value,dur,'B20',flag];
  const mk=()=>{const S=setup();S.cards={...T,U:{...T.U,race:'시험A',aff:'시험X',eq:['장비']},V:{...T.V,race:'시험B',aff:'시험X',eq:['마법']},K:{...T.K,race:'시험A',aff:'시험Y',eq:['야수']}};return S;};
  const hooks=S=>({stat,ev:e=>S.log.push(e),destroy:(P,u)=>{P.field[u.slot]=null;P.grave.push(u.card);}});
  {
    const S=mk(),r=row('동일 종족 아군 필드 유닛 수(자신 제외)=N','self','modify_stats','ap=+N;hp=+N','n_turns:1','S');
    S.effects={U:[r]};initCards(S.cards,S.effects);
    put(S,0,'U',0);put(S,0,'U',1);put(S,0,'V',2);act(S,{t:'ready'});put(S,1,'U',0);
    const u=S.players[0].field[0];runEffects(S,hooks(S),'U',0,['activated'],{self:u,src:'U',only:new Set([0])});
    eq('20 수량 변수: 자기 자신·다른 종족·적군 제외',[stat(u,'ap'),stat(u,'hp')],[2,10]);
    eq('20 수량 변수: 지원 판정',supported(r,'U'),true);
    S.players[0].field[1]=null;const before=stat(u,'ap');runEffects(S,hooks(S),'U',0,['activated'],{self:u,src:'U',only:new Set([0])});
    eq('20 수량 변수: 같은 종족 없으면 증가 없음',stat(u,'ap'),before);
    eq('20 수량 변수: 잘못된 값 지원 금지',supported(row(r[1],'self','modify_stats','ap=+unknown','n_turns:1','S'),'U')===true,false);
  }
  {
    const run=n=>{
      const S=mk(),r=row('','all_enemies','apply_status','status=행동불능;count=아군 6~10번째 지형 수;target_ability=장비·마법');
      S.effects={A2:[r]};initCards(S.cards,S.effects);act(S,{t:'ready'});
      put(S,1,'K',0);put(S,1,'U',1);put(S,1,'V',2);put(S,1,'U',4);
      S.players[0].back=Array.from({length:n},()=>card('L'));
      runEffects(S,hooks(S),'A2',0,['activated'],{src:'A2'});
      return S.players[1].field.map(u=>u?!!u.st?.some(x=>x.name==='행동불능'):null);
    };
    eq('20 개수+능력: 조건에 맞는 앞 2장만',run(7),[false,true,true,null,false]);
    eq('20 개수+능력: 범위에 지형 없으면 적용 없음',run(5),[false,false,false,null,false]);
    eq('20 개수+능력: 전체 범위보다 많아도 실제 대상만',run(10),[false,true,true,null,true]);
    eq('20 개수+능력: 알 수 없는 능력 거절',supported(row('','all_enemies','apply_status','status=행동불능;count=아군 6~10번째 지형 수;target_ability=unknown'),'M')===true,false);
  }
  {
    const S=mk(),r=row('','all_enemies','deal_damage','damage=아군 전체 유닛 유지비 합;type=방체 단계별;order=적군 유닛1부터','instant');
    S.cards.U={...S.cards.U,up:4};S.effects={A2:[r]};initCards(S.cards,S.effects);put(S,0,'U',0);act(S,{t:'ready'});put(S,1,'K',0);put(S,1,'V',2);put(S,1,'V',4);
    S.players[0].field[0].upd=2;const B=S.players[1];B.field[0].base.dp=2;B.field[2].base.dp=1;
    runEffects(S,hooks(S),'A2',0,['activated'],{src:'A2'});
    eq('20 합계 피해: 실제 유지비 6, 방어 먼저, 앞 유닛부터 소진',B.field.map(u=>u?[stat(u,'dp'),stat(u,'hp')]:null),[null,null,[0,7],null,[0,9]]);
    eq('20 합계 피해: 지원 판정',supported(r,'M'),true);
  }
  {
    const S=mk(),r=['on_destroy','자신 파괴시','ally_backfield_terrain','destroy','지형 1개','instant','B20T',''];
    S.effects={K:[r]};initCards(S.cards,S.effects);put(S,0,'K',0);const P=S.players[0],u=P.field[0],first=P.back[0],last=P.back[1];
    P.field[0]=null;
    runSkills(S,hooks(S),u,null,['on_destroy'],null,{ap0:new Map(),lost:new Map(),foeSlot:-1});
    eq('20 지형 파괴: 맨 앞 원본만 소각',[P.back[0]===last,P.grave.includes(first),P.back.length],[true,true,1]);
    eq('20 지형 파괴: 지원 판정',supported(r,'U'),true);
    P.back=[];runSkills(S,hooks(S),u,null,['on_destroy'],null,{ap0:new Map(),lost:new Map(),foeSlot:-1});
    eq('20 지형 파괴: 빈 백필드에 변화 없음',P.grave.length,1);
  }
}


// 묶음 21: 위치 지정 파괴, 상태 해제, 속성별 소환 비용 참조, 적 능력 1개 삭제.
{
  const {runEffects,runSkills}=await import('../effects.js');
  const hooks=S=>({stat,ev:e=>S.log.push(e),destroy:(P,u)=>{P.field[u.slot]=null;P.grave.push(u.card);}});
  {
    const run=(ids,slot)=>{
      const S=setup();const r=['on_enchant','슬롯 카드 종류가 적 핸드에 없음; 적 핸드 ≥4장','slot_card','destroy','','instant','B21E',''];
      S.effects={E1:[r]};initCards(S.cards,S.effects);act(S,{t:'ready'});put(S,1,'V',0);put(S,1,'D2',2);
      const P=S.players[1];P.hand=Array.from({length:6},(_,i)=>ids[i]?card(ids[i]):null);
      runEffects(S,hooks(S),'E1',0,['on_enchant'],{src:'E1',slotUnit:P.field[slot]});
      return [P.field[0]?.kind??null,P.field[2]?.kind??null,P.grave.length];
    };
    eq('21 슬롯 파괴: 다른 종류의 카드 4장, 실제 슬롯 유닛만 파괴',run(['L','L','L','L'],0),[null,'M',1]);
    eq('21 슬롯 파괴: 다른 종류의 카드 4장, 실제 슬롯 마법만 파괴',run(['L','L','L','L'],2),['U',null,1]);
    eq('21 슬롯 파괴: 같은 종류가 핸드에 있으면 불발',run(['U','L','L','L'],0),['U','M',0]);
    eq('21 슬롯 파괴: 핸드 부족',run(['L','L','L'],0),['U','M',0]);
    eq('21 슬롯 파괴: 빈 슬롯에서는 불발',run(['L','L','L','L'],1),['U','M',0]);
  }
  {
    const S=setup(),r=['activated','적 필드에 상태 보유 유닛 존재','enemy_field_unit_1','remove_status','status=all','instant','B21S','S'];
    S.effects={U:[r]};initCards(S.cards,S.effects);put(S,0,'U',0);act(S,{t:'ready'});put(S,1,'U',0);put(S,1,'V',2);put(S,1,'V',4);
    const P=S.players[1],u=P.field[2],v=P.field[4];
    u.st=[{name:'행동불능',left:1},{name:'데스',left:1}];u.mods=[{s:'ap',d:-1,until:'turn',src:'st'},{s:'ap',d:2,until:'turn',src:'other'}];v.st=[{name:'행동불능',left:2}];
    runEffects(S,hooks(S),'U',0,['activated'],{self:S.players[0].field[0],src:'U',only:new Set([0])});
    eq('21 해제: 첫 상태 유닛만 해제, 이미 오른 능력치는 그 턴 유지(원작)',[u.st.length,u.mods.map(x=>x.src),v.st.length], [0,['st','other'],1]);
    eq('21 해제: 해제 즉시 종료형 상태가 파괴를 발생시키지 않음',P.field[2]===u,true);
    eq('21 해제: 지원 판정',supported(r,'U'),true);
  }
  {
    const run=(withSecond,first=2,second=3)=>{
      const S=setup();S.cards={...T,U:{...T.U,at:'숲',cost:{a:{숲:first},t:first}},V:{...T.V,at:'숲',cost:{a:{숲:second},t:second}},K:{...T.K,at:'대지'}};
      S.effects={A2:[['activated','','all_enemies','deal_damage','damage=min(숲 유닛1 유소울×숲 유닛2 유소울,25);order=DP→HP;count=아군 필드 유닛 수','instant','B21D','']]};initCards(S.cards,S.effects);
      S.players[0].soul={a:{숲:100},t:100};S.players[1].soul={a:{숲:100},t:100};
      put(S,0,'U',0);if(withSecond)put(S,0,'V',2);act(S,{t:'ready'});put(S,1,'V',0);put(S,1,'V',2);put(S,1,'V',4);
      const P=S.players[1];P.field[0].base.hp=60;P.field[2].base.hp=60;P.field[4].base.hp=60;
      runEffects(S,hooks(S),'A2',0,['activated'],{src:'A2'});return P.field.filter(Boolean).map(u=>stat(u,'hp'));
    };
    eq('21 비용 수식: 2×3, 아군 수만큼 앞 대상 2장',run(true),[54,54,60]);
    eq('21 비용 수식: 둘째 유닛 부재에는 0',run(false),[60,60,60]);
    eq('21 비용 수식: 최대 25로 제한',run(true,6,6),[35,35,60]);
  }
  {
    const S=setup(),r=['on_destroy','적 필드 섀도우 능력 보유 유닛 1','all_enemies','remove_ability','ability=섀도우;count=1','permanent','B21A',''];
    S.effects={K:[r]};S.ab={V:{sh:[{c:{b:0,o:0}},{c:{b:0,o:0}}]}};initCards(S.cards,S.effects);
    put(S,0,'K',0);act(S,{t:'ready'});put(S,1,'U',0);put(S,1,'V',2);put(S,1,'V',4);
    const u=S.players[0].field[0],P=S.players[1],v=P.field[2],other=P.field[4];
    S.players[0].field[0]=null;
    runSkills(S,hooks(S),u,null,['on_destroy'],null,{ap0:new Map(),lost:new Map(),foeSlot:-1});
    eq('21 적 능력 삭제: 조건 만족 첫 유닛의 섀도우 능력 전부(사용자 확정 12-19)',[v.shGone,other.shGone??[]],[[0,1],[]]);
    runSkills(S,hooks(S),u,null,['on_destroy'],null,{ap0:new Map(),lost:new Map(),foeSlot:-1});
    eq('21 적 능력 삭제: 이미 삭제된 유닛은 건너뛰고 다음 유닛 전부',[v.shGone,other.shGone??[]],[[0,1],[0,1]]);
    runSkills(S,hooks(S),u,null,['on_destroy'],null,{ap0:new Map(),lost:new Map(),foeSlot:-1});
    eq('21 적 능력 삭제: 더 지울 능력이 없으면 변화 없음',[v.shGone,other.shGone??[]],[[0,1],[0,1]]);
    eq('21 적 능력 삭제: 지원 판정',supported(r,'U'),true);
  }
}


// 묶음 22: 실제 동적 수량·대상 한도·코인 개수 변동 회귀시험.
{
  const {runEffects}=await import('../effects.js');
  const row=(cond,target,op,value,dur='n_turns:1')=>['activated',cond,target,op,value,dur,'B22',''];
  const mk=()=>{
    const S=setup();
    S.cards={...T,U:{...T.U,n:'시험A',race:'시험종',sk:'일반공격',coin:'+C1 / 0 / +C1',cost:{a:{빛:1},t:1}},
      V:{...T.V,n:'시험B',race:'다른종',sk:'시험기술',coin:'0 / 0 / +C1'},
      K:{...T.K,n:'청색',race:'시험종',st:'0 / 0 / 9',coin:'+C1 / 0 / 0'}};
    S.players.forEach(p=>{p.soul={a:{빛:30},t:30};});return S;
  };
  const cast=(S,r)=>{
    S.effects={A2:[r]};initCards(S.cards,S.effects);
    runEffects(S,{stat,ev:e=>S.log.push(e),destroy:(P,u)=>{P.field[u.slot]=null;P.grave.push(u.card);}},'A2',0,['activated'],{src:'A2'});
  };
  {
    const S=mk();put(S,0,'U',0);put(S,0,'V',1);put(S,0,'K',2);act(S,{t:'ready'});put(S,1,'U',0);put(S,1,'V',2);
    const r=row('','all_enemies','modify_stats','AP-=일반공격 기술 보유 아군 수;HP 동일');
    cast(S,r);const B=S.players[1];eq('22 일반기술 수: 아군 일반공격 2장만 반영',B.field.filter(Boolean).map(u=>[stat(u,'ap'),stat(u,'hp')]),[[-1,7],[-2,7]]);
    eq('22 일반기술 수: 인식',supported(r,'M'),true);
  }
  {
    const S=mk();put(S,0,'U',0);put(S,0,'V',1);act(S,{t:'ready'});put(S,1,'V',0);put(S,1,'V',2);put(S,1,'V',4);
    const B=S.players[1];for(const u of B.field.filter(Boolean))u.base.dp=4;
    const r=row('','all_enemies','modify_stats','dp=-(적 필드 유닛 수-1);hp=-(적 필드 빈공간 수);count=아군 필드 빛소울 보유 유닛 수+1;selection=적군 필드 앞에서부터');
    cast(S,r);
    eq('22 빛 비용 수와 앞 순번: 2장만 방어·체력 감소',B.field.filter(Boolean).map(u=>[stat(u,'dp'),stat(u,'hp')]),[[2,7],[2,7],[4,9]]);
  }
  {
    const S=mk();put(S,0,'U',0);act(S,{t:'ready'});put(S,1,'K',0);put(S,1,'V',2);put(S,1,'V',4);
    const B=S.players[1];S.players[0].hand=Array.from({length:6},(_,i)=>i<4?card('L'):null);B.field[0].base.dp=1;
    const r=row('','all_enemies','deal_damage','방체 단계별=적 필드 유닛1 이름 수;대상 수=아군 핸드 빈공간 수','instant');
    cast(S,r);
    eq('22 이름 길이와 빈 핸드: 첫 이름 2글자, 앞 두 대상에 적용',B.field.filter(Boolean).map(u=>[stat(u,'dp'),stat(u,'hp')]),[[0,8],[0,7],[0,9]]);
  }
  {
    const S=mk();put(S,0,'U',0);put(S,0,'K',1);put(S,0,'V',2);const A=S.players[0];
    const r=row('아군 필드 시험종 종족 유닛','all_allies','modify_coin','ap_coin=+아군 필드 시험종 수;hp_coin=+아군 필드 시험종 수');
    S.inBattle=true;cast(S,r);
    eq('22 코인 수식: 전투 중 즉시 2개 증가·없는 코인은 생성하지 않음',A.field.slice(0,3).map(u=>[u.coinEff?.ap?.n??u.coin.ap?.n??0,u.coinEff?.hp?.n??u.coin.hp?.n??0]),[[3,3],[3,0],[0,1]]);
    S.inBattle=false;synergyCheck(S);
    eq('22 코인 수식: 재평가에서 중복 증가 없음',A.field[0].coinEff.ap.n,3);
    act(S,{t:'ready'});act(S,{t:'ready'});
    eq('22 코인 수식: 다음 턴 초기화',A.field[0]?.coinEff?.ap?.n??A.field[0]?.coin.ap?.n,1);
    eq('22 코인 수식: 여러 턴 표기는 미지원',supported([...r.slice(0,5),'n_turns:2',...r.slice(6)],'M')===true,false);
  }
  {
    const S=mk();put(S,0,'V',0);put(S,0,'U',1);put(S,0,'K',2);const A=S.players[0];
    cast(S,row('아군 필드 시험종 종족 유닛 1 이상','ally_field_unit_1','modify_stats','ap=+(시험종 종족 유닛 수);dp=+(시험종 종족 유닛 수);hp=+(시험종 종족 유닛 수)'));
    eq('22 종족 수: 같은 종족 두 장을 세고 첫 유닛에만 적용',[stat(A.field[0],'ap'),stat(A.field[0],'dp'),stat(A.field[0],'hp'),stat(A.field[1],'ap')],[2,2,11,1]);
  }
  {
    const run=mixed=>{
      const S=mk();put(S,0,'U',0);put(S,0,mixed?'V':'K',1);act(S,{t:'ready'});put(S,1,'V',0);
      S.players[0].hand=[card('U'),card('K'),card('V'),card('L'),null,null];
      cast(S,row('아군 필드 유닛이 모두 시험종 종족','all_enemies','deal_damage','damage=아군 핸드/필드 시험종 종족 유닛 수-1;order=DP→HP','instant'));
      return stat(S.players[1].field[0],'hp');
    };
    eq('22 핸드와 필드 종족 수: 필드 2장+핸드 2장-1',run(false),6);
    eq('22 핸드와 필드 종족 수: 필드에 다른 종족 있으면 불발',run(true),9);
  }
}


// 묶음 23: 기술 참조와 장착 조건, 개별 카드 객체의 영구 소속 변경.
{
  const {runEffects,runSkills,skillRows}=await import('../effects.js');
  const mk=()=>{
    const S=setup();S.cards={...T,U:{...T.U,aff:'시험A',sk:'시험공격',eq:['장비']},V:{...T.V,aff:'시험B',eq:['장비']},K:{...T.K,aff:'시험A'},I:{...T.I,n:'시험도구',eq:['장비']}};
    return S;
  };
  const attack=['on_attack','AP≥1','self','modify_stats','ap=+1','this_attack','B23ATK',''];
  const hooks=S=>({stat,ev:e=>S.log.push(e)});
  {
    const S=mk(),r=['activated','','all_enemies','grant_skill','skill=첫번째 아군 유닛의 특수기술','n_turns:1','B23M',''];
    S.effects={U:[attack],A2:[r]};initCards(S.cards,S.effects);
    put(S,0,'U',0);put(S,0,'V',1);act(S,{t:'ready'});put(S,1,'V',0);put(S,1,'K',2);
    runEffects(S,hooks(S),'A2',0,['activated'],{src:'A2'});
    const B=S.players[1];
    eq('23 기술 복사: 첫 아군의 실제 기술과 한 턴 지속',B.field.filter(Boolean).map(u=>[u.gsk?.name,u.gsk?.left,skillRows(S,u,['on_attack']).map(r=>r[6])]),[['시험공격',1,['B23ATK']],['시험공격',1,['B23ATK']]]);
    S.players[0].field[0].sealed='turn';B.field[0].gsk=null;B.field[2].gsk=null;
    runEffects(S,hooks(S),'A2',0,['activated'],{src:'A2'});
    eq('23 기술 복사: 봉쇄된 첫 유닛은 복사하지 않음',B.field.filter(Boolean).map(u=>u.gsk??null),[null,null]);
    eq('23 기술 복사: 지원 판정',supported(r,'M'),true);
  }
  {
    const S=mk(),r=['passive','아이템 장착=시험도구','equipped_unit','grant_skill','skill=시험공격','while_equipped','B23I',''];
    S.effects={U:[attack],V:[r]};initCards(S.cards,S.effects);put(S,0,'V',0);const u=S.players[0].field[0];u.item=card('I');
    synergyCheck(S);
    eq('23 장착 기술: 맞는 도구 장착 시 실제 기술 부여',[u.gsk?.name,u.gsk?.src,skillRows(S,u,['on_attack']).map(r=>r[6])],['시험공격','I',['B23ATK']]);
    u.sealed='turn';synergyCheck(S);
    eq('23 장착 기술: 다시 계산해도 봉쇄 해제하지 않음',u.sealed,'turn');
    u.item=null;synergyCheck(S);
    eq('23 장착 기술: 도구 제거 시 기술 해제',u.gsk,null);
    eq('23 장착 기술: 지원 판정',supported(r,'U'),true);
  }
  {
    const S=mk(),r=['on_destroy','자신 파괴시','ally_hand_unit_one','change_affiliation','자신과 같은 소속','permanent','B23A',''];
    S.effects={K:[r],A2:[['activated','아군 시험A 소속 유닛','all_allies','modify_stats','ap=+2','n_turns:1','B23AF','']]};initCards(S.cards,S.effects);
    put(S,0,'K',0);const P=S.players[0],u=P.field[0],h=card('V'),other=card('V');P.field[0]=null;P.hand=[card('L'),h,other,null,null,null];P.grave.push(u.card);
    runSkills(S,hooks(S),u,null,['on_destroy'],null,{ap0:new Map(),lost:new Map(),foeSlot:-1});
    eq('23 소속 변경: 첫 핸드 유닛 객체만 변경, 같은 ID 다른 카드 불변',[h.affOv,other.affOv??null,S.cards.V.aff],['시험A',null,'시험B']);
    act(S,{t:'summon',h:1,slot:0});act(S,{t:'summon',h:2,slot:1});
    runEffects(S,hooks(S),'A2',0,['activated'],{src:'A2'});
    eq('23 소속 변경: 소환 후 실제 효과 대상에 반영',[stat(P.field[0],'ap'),stat(P.field[1],'ap')],[2,0]);
    eq('23 소속 변경: 원래 카드 객체 보존',P.field[0].card===h,true);
    eq('23 소속 변경: 지원 판정',supported(r,'U'),true);
  }
}

// 묶음 24: 문법과 실제 발동 동작을 독립 시험 데이터로 검증.
{
  const {runEffects,runSkills}=await import('../effects.js');
  const setupR=(r,id='U')=>{const S=setup();S.cards={...T,U:{...T.U,st:'3 / 2 / 9'}};S.effects={[id]:[r]};initCards(S.cards,S.effects);return S;};
  const hooks=S=>({stat,ev:e=>S.log.push(e),destroy:(P,u,why)=>{P.field[u.slot]=null;S.log.push({e:'destroy',why});}});
  const fx=()=>({ap0:new Map(),lost:new Map(),hpDmg:0,noCounter:false,foeSlot:0});
  {
    const r=['passive','아이템 장착=칼','equipped_unit','set_stats','dp=0','while_equipped','B24A',''],S=setupR(r);
    put(S,0,'U',0);const u=S.players[0].field[0];u.item=card('I');synergyCheck(S);
    eq('24 장착 고정 수치',stat(u,'dp'),0);u.item=null;synergyCheck(S);eq('24 장착 해제 복원',stat(u,'dp'),2);eq('24 장착 지원',supported(r,'U'),true);
  }
  {
    const r=['on_attack','','self','set_stats','dp=기존 AP;ap=0','this_attack','B24B',''],S=setupR(r);
    put(S,0,'U',0);const u=S.players[0].field[0];runSkills(S,hooks(S),u,null,['on_attack'],'pre',fx());
    eq('24 수치 이동은 변경 전 값 사용',[stat(u,'ap'),stat(u,'dp')],[0,3]);eq('24 수치 이동 지원',supported(r,'U'),true);
  }
  {
    const r=['on_attack','AP1 이상, 상대에게 데미지를 주면','self','no_counterattack','','this_attack','B24C',''],S=setupR(r);
    put(S,0,'U',0);const u=S.players[0].field[0];const f=fx();runSkills(S,hooks(S),u,null,['on_attack'],'post',f);eq('24 피해 없으면 반격 허용',f.noCounter,false);
    f.hpDmg=1;runSkills(S,hooks(S),u,null,['on_attack'],'post',f);eq('24 피해 시 반격 방지',f.noCounter,true);eq('24 피해 조건 지원',supported(r,'U'),true);
  }
  {
    const r=['on_attack','','self','destroy','mode=소멸','instant','B24D',''],S=setupR(r);
    put(S,0,'U',0);const u=S.players[0].field[0];runSkills(S,hooks(S),u,null,['on_attack'],'post',fx());
    eq('24 자기 소멸 처리',[S.players[0].field[0],S.log.find(e=>e.e==='destroy')?.why],[null,'effect']);eq('24 소멸 지원',supported(r,'U'),true);
  }
  {
    const r=['activated','아군 아이템 장착 유닛','all_allies','set_symbol','hp=★','n_turns:1','B24E',''],S=setupR(r,'A2');
    put(S,0,'U',0);put(S,0,'V',1);const P=S.players[0];P.field[0].item=card('I');
    runEffects(S,hooks(S),'A2',0,['activated'],{src:'A2'});
    eq('24 장착 유닛만 대상',P.field.slice(0,2).map(u=>symOf(u,'hp')),['★','']);eq('24 장착 필터 지원',supported(r,'M'),true);
  }
}
// 묶음 25: 지속시간 표, 기존 코인 위치, 속성 자원.
{
  const {giveStatus,statusTick,runSkills,runEffects}=await import('../effects.js');
  const mk=(id,r)=>{const S=setup();S.cards={...T,U:{...T.U,at:'불',coin:'+C2 / 0 / +C5'}};S.effects={[id]:[r]};initCards(S.cards,S.effects);return S;};
  const hooks=S=>({stat,ev:e=>S.log.push(e)});
  {
    const r=['on_status_start','시험 상태; 남은 턴별 조건','self','modify_stats','table=1턴:HP+1;2턴이상:AP/DP+2,HP+3','n_turns:1','B25A',''],S=mk('U',r);
    put(S,0,'U',0);const u=S.players[0].field[0];giveStatus(S,hooks(S),u,'시험',3,'U',r[6]);
    eq('25 지속 표 상한 이상',[stat(u,'ap'),stat(u,'dp'),stat(u,'hp')],[3,2,12]);
    u.mods=[];statusTick(S,hooks(S));eq('25 지속 표 두 턴',[stat(u,'ap'),stat(u,'dp'),stat(u,'hp')],[3,2,12]);
    u.mods=[];statusTick(S,hooks(S));eq('25 지속 표 마지막 턴',[stat(u,'ap'),stat(u,'dp'),stat(u,'hp')],[1,0,10]);
    u.mods=[];statusTick(S,hooks(S));eq('25 지속 표 종료',[u.st.length,stat(u,'hp')],[0,9]);eq('25 표 지원',supported(r,'U'),true);
  }
  {
    const r=['activated','아군·적군 유닛의 AP/DP/HP에 코인이 부여된 위치','both_sides','modify_coin','coin=-C4;scope=AP/DP/HP에 코인이 있는 위치','n_turns:1','B25B',''],S=mk('A2',r);
    put(S,0,'U',0);act(S,{t:'ready'});put(S,1,'U',0);runEffects(S,hooks(S),'A2',0,['activated'],{src:'A2'});
    eq('25 양측 기존 코인만 감소',S.players.map(P=>{const a=P.field[0].coinEff;return [a.ap.n,a.dp,a.hp.n];}),[[0,null,1],[0,null,1]]);eq('25 코인 지원',supported(r,'M'),true);
  }
  {
    const r=['on_attack','AP 1 이상','own_player','generate_soul','자신과 동일한 속성 유소울=1','instant','B25C',''],S=mk('U',r);
    put(S,0,'U',0);const P=S.players[0],u=P.field[0],t=P.soul.t,a=P.soul.a['불']||0;
    runSkills(S,hooks(S),u,null,['on_attack'],'pre',{ap0:new Map(),lost:new Map(),foeSlot:-1});
    eq('25 속성 자원만 증가',[P.soul.a['불'],P.soul.t],[a+1,t]);eq('25 자원 지원',supported(r,'U'),true);
  }
}
// 묶음 26: 장착 상성, 고정 기호, 처치 대상 수치 및 복합 존재 조건.
{
  const {runEffects,runSkills}=await import('../effects.js');
  const mk=(id,r)=>{const S=setup();S.cards={...T,U:{...T.U,n:'시험유닛',rk:'N',race:'시험종',st:'3 / 2 / 9'},V:{...T.V,n:'시험유닛',rk:'A',race:'시험종'},K:{...T.K,lv:6,race:'시험종'}};S.effects={[id]:[r]};initCards(S.cards,S.effects);return S;};
  const hooks=S=>({stat,ev:e=>S.log.push(e),destroy:(P,u)=>{P.field[u.slot]=null;P.grave.push(u.card);}});
  {
    const r=['passive','상성카드=시험유닛N; 칼 장착','equipped_unit','modify_stats','ap=+2;hp=+2','while_equipped','B26A',''],S=mk('I',r);
    put(S,0,'U',0);put(S,0,'V',1);const [u,v]=S.players[0].field;u.item=card('I');v.item=card('I');
    runEffects(S,hooks(S),'I',0,['passive'],{unit:u,src:'I'});synergyCheck(S);
    eq('26 장착 상성 정확한 등급만 적용',[stat(u,'ap'),stat(v,'ap')],[5,0]);
    synergyCheck(S);eq('26 장착 상성 중복 방지',stat(u,'ap'),5);u.item=null;synergyCheck(S);eq('26 장착 상성 해제',stat(u,'ap'),3);eq('26 장착 상성 지원',supported(r,'I'),true);
    const rev=[...r];rev[1]='칼 장착; 상성카드=시험유닛';S.effects.I=[rev];u.item=card('I');synergyCheck(S);eq('26 조건 순서 또는 무등급',[stat(u,'ap'),stat(v,'ap')],[5,2]);
  }
  {
    const r=['passive','','equipped_unit','modify_stats','ap=+1;dp=0;hp=★6','while_equipped','B26B',''],S=mk('I',r);   // ★만 고정. '=6'은 값만(2027-01-01 정정)
    put(S,0,'U',0);const u=S.players[0].field[0];u.item=card('I');runEffects(S,hooks(S),'I',0,['passive'],{unit:u,src:'I'});
    eq('26 장착 중 고정 기호',[stat(u,'ap'),stat(u,'dp'),stat(u,'hp'),symOf(u,'hp')],[4,2,6,'★']);
    u.item=null;u.mods=u.mods.filter(m=>m.src!=='I');eq('26 장착 고정 해제',[stat(u,'ap'),stat(u,'hp'),symOf(u,'hp')],[3,9,'']);eq('26 장착 고정 지원',supported(r,'I'),true);
  }
  {
    const r=['on_kill','적 1 파괴시','all_enemies','modify_stats','ap=-(파괴된 유닛 DP);dp=-(파괴된 유닛 DP);hp=-(파괴된 유닛 DP)','n_turns:1','B26C',''],S=mk('U',r);
    put(S,0,'U',0);act(S,{t:'ready'});put(S,1,'U',0);put(S,1,'V',1);
    const P=S.players[0],Q=S.players[1],killed=Q.field[0],survivor=Q.field[1];Q.field[0]=null;
    runSkills(S,hooks(S),P.field[0],killed,['on_kill'],null,{ap0:new Map(),lost:new Map(),foeSlot:0});
    eq('26 처치 대상 수치 참조',[stat(survivor,'ap'),stat(survivor,'dp'),stat(survivor,'hp')],[-2,-2,7]);eq('26 처치 수치 지원',supported(r,'U'),true);
  }
  {
    const r=['activated','아군 핸드/필드에 시험유닛 존재 또는 아군 필드 6레벨 이상 시험종 존재 시','enemy_field_unit_2','destroy','count=1','instant','B26D',''];
    const run=(which)=>{const S=mk('A2',r);if(which==='hand')S.players[0].hand=[card('U'),null,null,null,null,null];if(which==='field')put(S,0,'K',0);
      act(S,{t:'ready'});put(S,1,'V',0);put(S,1,'V',1);runEffects(S,hooks(S),'A2',0,['activated'],{src:'A2'});return S.players[1].field[1]===null;};
    eq('26 복합 존재 조건 OR',[run('hand'),run('field'),run('none')],[true,true,false]);eq('26 복합 조건 지원',supported(r,'M'),true);
  }
}
// 묶음 27: 현재 수치 복사, 아군 속성, 순번 조건, 기술 개수, 감소량 전달.
{
  const {runEffects,runSkills}=await import('../effects.js');
  const mk=effects=>{const S=setup();S.cards={...T,U:{...T.U,st:'3 / 2 / 9',at:'불'},V:{...T.V,at:'불',lv:3},K:{...T.K,at:'물',lv:5}};S.effects=effects;initCards(S.cards,S.effects);return S;};
  const H=S=>({stat,ev:e=>S.log.push(e)});
  const fx=()=>({ap0:new Map(),lost:new Map(),foeSlot:0,bonus:0});
  {
    const r=['on_attack','','self','set_stats','dp=AP','this_attack','B27A',''],r2=[...r];r2[4]='ap=0';
    const S=mk({I:[r,r2]});put(S,0,'U',0);const u=S.players[0].field[0];u.item=card('I');
    runSkills(S,H(S),u,null,['on_attack'],'pre',fx());
    eq('27 장착 기술 수치 순서',[stat(u,'ap'),stat(u,'dp')],[0,3]);eq('27 수치 복사 지원',supported(r,'I'),true);
  }
  {
    const r=['passive','아군 필드 동일 속성 유닛; 자신 제외','all_allies','modify_stats','ap=+1;hp=+1','while_on_field','B27B',''];
    const S=mk({U:[r]});put(S,0,'U',0);put(S,0,'V',1);put(S,0,'K',2);synergyCheck(S);
    eq('27 자신 제외 동일 속성',S.players[0].field.slice(0,3).map(u=>stat(u,'ap')),[3,1,0]);eq('27 속성 오라 지원',supported(r,'U'),true);
  }
  {
    const r=['activated','아군 유닛 1,2,3 존재; 적 유닛 레벨 ≥ 아군 1·2·3 레벨 합','all_enemies','apply_status','status=행동불능','n_turns:1','B27C',''];
    const run=three=>{const S=mk({A2:[r]});put(S,0,'U',0);put(S,0,'U',2);if(three)put(S,0,'U',4);act(S,{t:'ready'});put(S,1,'U',0);put(S,1,'V',1);runEffects(S,H(S),'A2',0,['activated'],{src:'A2'});return S.players[1].field.slice(0,2).map(u=>!!u.acted);};
    eq('27 세 유닛 레벨 합 이상만 대상',run(true),[false,true]);eq('27 세 유닛 없으면 불발',run(false),[false,false]);eq('27 순번 합 지원',supported(r,'M'),true);
  }
  {
    const r=['on_attack','AP ≥ 1','self','add_bonus_damage','damage=+(count=동일 능력 아군 필드 유닛 수);filter=피해량 가산','this_attack','B27D',''];
    const S=mk({U:[r],V:[r]});put(S,0,'U',0);put(S,0,'V',1);put(S,0,'K',2);const P=S.players[0],f=fx();runSkills(S,H(S),P.field[0],null,['on_attack'],'pre',f);
    eq('27 동일 기술 다른 유닛 수',f.bonus,1);P.field[1].noAbility=true;const g=fx();runSkills(S,H(S),P.field[0],null,['on_attack'],'pre',g);eq('27 능력 제거된 카드는 제외',g.bonus,0);eq('27 개수 가산 지원',supported(r,'U'),true);
  }
  {
    const r=['on_attack','AP ≥ 1; 자신의 HP 감소','next_ally_field_unit','modify_stats','ap=+(감소한 HP);hp=+(감소한 HP)','n_turns:1','B27E',''],r0=['on_attack','AP ≥ 1','self','set_stats','hp=1','this_attack','B27E',''];
    const S=mk({I:[r0,r]});put(S,0,'U',0);put(S,0,'V',1);const [u,v]=S.players[0].field;u.item=card('I');
    runSkills(S,H(S),u,null,['on_attack'],'pre',fx());eq('27 앞 행 실제 HP 감소량 전달',[stat(u,'hp'),stat(v,'ap'),stat(v,'hp')],[1,8,17]);
    v.mods=[];runSkills(S,H(S),u,null,['on_attack'],'pre',fx());eq('27 감소 없는 경우 불발',[stat(v,'ap'),stat(v,'hp')],[0,9]);eq('27 감소량 조건 지원',supported(r,'I'),true);
  }
}
// 묶음 28: 피해량 조건, 이름 비교, 대상 상한, 핸드 소각 및 다음 턴 자원.
{
  const {runEffects,runSkills}=await import('../effects.js');
  const mk=effects=>{const S=setup();S.cards={...T,L:{...T.L,at:'숲'},U:{...T.U,n:'시험 유닛',lv:1},V:{...T.V,n:'막이',lv:3}};S.effects=effects;initCards(S.cards,S.effects);return S;};
  const H=S=>({stat,ev:e=>S.log.push(e),destroy:(P,u)=>{P.field[u.slot]=null;P.grave.push(u.card);}});
  {
    const r=['on_attack','공격시 HP 감소','self','add_bonus_damage','damage=+(감소한 HP)','this_attack','B28A',''],r0=['on_attack','','self','set_stats','hp=1','this_attack','B28A',''];
    const S=mk({I:[r0,r]});put(S,0,'U',0);const u=S.players[0].field[0];u.item=card('I');const f={ap0:new Map(),lost:new Map(),foeSlot:-1,bonus:0};
    runSkills(S,H(S),u,null,['on_attack'],'pre',f);eq('28 실제 감소량만 공격 가산',f.bonus,8);eq('28 HP 감소 조건 지원',supported(r,'I'),true);
  }
  {
    const r=['activated','적군 필드 유닛1 이름 글자 수 > 레벨','enemy_field_unit_1','destroy','','instant','B28B',''];
    const run=first=>{const S=mk({A2:[r]});act(S,{t:'ready'});put(S,1,first,0);put(S,1,'U',1);runEffects(S,H(S),'A2',0,['activated'],{src:'A2'});return S.players[1].field.slice(0,2).map(x=>x===null);};
    eq('28 이름 수 조건 첫 유닛만 적용',run('U'),[true,false]);eq('28 첫 유닛 불충족하면 다른 유닛 미선택',run('V'),[false,false]);eq('28 이름 조건 지원',supported(r,'M'),true);
  }
  {
    const r=['activated','아군 백필드 지형 전체가 숲 지형;적군 필드 유닛 HP>아군 백필드 지형 수','all_enemies','destroy','count=max2;filter=HP가 아군 백필드 지형 수보다 높은 적군 필드 유닛','instant','B28C',''];
    const run=mixed=>{const S=mk({A2:[r]});if(mixed)S.cards={...S.cards,L:{...S.cards.L,at:'물'}};initCards(S.cards,S.effects);
      act(S,{t:'ready'});put(S,1,'K',0);put(S,1,'U',1);put(S,1,'U',2);put(S,1,'U',3);runEffects(S,H(S),'A2',0,['activated'],{src:'A2'});return S.players[1].field.slice(0,4).map(x=>x===null);};
    eq('28 조건 맞는 앞 두 장만 파괴',run(false),[false,true,true,false]);eq('28 다른 속성 지형이면 불발',run(true),[false,false,false,false]);eq('28 대상 한도 지원',supported(r,'M'),true);
  }
  {
    const r=['activated','마법 레벨 ≤ 아군·적군 필드 유닛 수 합','enemy_hand_unit_one','destroy','count=아군 필드 빈 공간 수;target=적 핸드 마법;mode=소멸','instant','B28D',''];
    const run=enough=>{const S=mk({A2:[r]});const A=S.players[0],B=S.players[1];if(enough){for(let i=0;i<A.field.length-1;i++)put(S,0,'U',i);}
      B.hand=[card('U'),card('A2'),null,card('A3'),card('I'),null];runEffects(S,H(S),'A2',0,['activated'],{src:'A2',sourceCard:card('A2')});return [B.hand.map(h=>h?.id??null),B.grave.map(h=>h.id)];};
    eq('28 빈칸 한 개면 첫 마법 소각',run(true),[['U',null,null,'A3','I',null],['A2']]);
    eq('28 레벨 조건 불충족하면 불발',run(false),[['U','A2',null,'A3','I',null],[]]);eq('28 핸드 소각 지원',supported(r,'M'),true);
  }
  {
    const r=['turn_start','','own_player','generate_soul','type=대지소울;count=적군1 카드 이름 글자 수','instant','B28E',''];
    const S=mk({A2:[r]});act(S,{t:'ready'});put(S,1,'U',2);const A=S.players[0],t=A.nextSoul.t,a=A.nextSoul.a['대지']||0,now=A.soul.t;
    runEffects(S,H(S),'A2',0,['turn_start'],{src:'A2'});
    eq('28 다음 턴 자원에 이름 글자 수',[A.nextSoul.t-t,A.nextSoul.a['대지']-a,A.soul.t],[4,4,now]);eq('28 자원 수식 지원',supported(r,'M'),true);
  }
}
// 묶음 29: 장착 코인, 레벨 일치, 처치 수 차, 능력 존재 및 이전 피해 대상.
{
  const {runEffects,runSkills}=await import('../effects.js');
  const mk=effects=>{const S=setup();S.cards={...T,L:{...T.L,prod:{a:{불:1},t:1}},U:{...T.U,n:'시험 유닛',rk:'N',coin:'+C2 / 0 / 0',st:'6 / 6 / 12'},V:{...T.V,n:'막이',lv:2,st:'6 / 6 / 12'},K:{...T.K,n:'작은것',lv:1,st:'6 / 6 / 12'}};S.effects=effects;initCards(S.cards,S.effects);return S;};
  const H=S=>({stat,ev:e=>S.log.push(e),destroy:(P,u)=>{P.field[u.slot]=null;P.grave.push(u.card);}});
  {
    const r=['passive','칼 장착; 상성카드=시험 유닛N','equipped_unit','modify_coin','ap_coin=+1','while_equipped','B29A',''];
    const S=mk({I:[r]});put(S,0,'U',0);put(S,0,'K',1);const [u,v]=S.players[0].field;u.item=card('I');v.item=card('I');
    runEffects(S,H(S),'I',0,['passive'],{src:'I',unit:u});synergyCheck(S);
    eq('29 장착 코인 등급 일치',[u.coinEff.ap.n,v.coinEff?.ap??null],[3,null]);synergyCheck(S);eq('29 장착 코인 중복 없음',u.coinEff.ap.n,3);u.item=null;synergyCheck(S);
    eq('29 장착 코인 제거 시 복구',(u.coinEff||u.coin).ap.n,2);eq('29 장착 코인 지원',supported(r,'I'),true);
  }
  {
    const r=['activated','양 진영 필드에서 동일 레벨 유닛이 2장 이상','both_sides','modify_stats','sides=아군·적군 필드;condition=동일 레벨 유닛이 2장 이상;ap/dp/hp=-(각 대상 자신의 이름 글자 수)','n_turns:1','B29B',''];
    const S=mk({A2:[r]});put(S,0,'U',0);put(S,0,'V',1);act(S,{t:'ready'});put(S,1,'K',0);
    runEffects(S,H(S),'A2',0,['activated'],{src:'A2'});
    eq('29 같은 레벨만 각 이름 길이 감소',[...S.players[0].field.slice(0,2),S.players[1].field[0]].map(u=>[stat(u,'ap'),stat(u,'dp'),stat(u,'hp')]),[[2,2,8],[6,6,12],[3,3,9]]);eq('29 레벨 조건 지원',supported(r,'M'),true);
  }
  {
    const r=['activated','적군 유닛은 킬 수가 있음;감소량=|아군 유닛 1의 킬 수-각 적군 유닛의 킬 수|','all_enemies','modify_stats','ap=-절대값 차이;dp=-절대값 차이;hp=-절대값 차이','n_turns:1','B29C',''];
    const S=mk({A2:[r]});put(S,0,'U',0);S.players[0].field[0].kills=2;act(S,{t:'ready'});put(S,1,'U',0);put(S,1,'V',1);put(S,1,'K',2);const q=S.players[1].field;q[0].kills=5;q[1].kills=1;
    runEffects(S,H(S),'A2',0,['activated'],{src:'A2'});eq('29 처치 수 차와 0킬 제외',q.slice(0,3).map(u=>stat(u,'ap')),[3,5,6]);eq('29 킬 수 차 지원',supported(r,'M'),true);
  }
  {
    const r=['on_destroy','상대 유닛이 섀도우 능력 보유','opponent','destroy','상대 유닛','instant','B29D',''];
    const run=mode=>{const S=mk({U:[r]});put(S,0,'U',0);act(S,{t:'ready'});put(S,1,'V',0);const u=S.players[0].field[0],v=S.players[1].field[0];S.ab={V:{sh:mode==='none'?[]:[{c:{b:1,o:0}}]}};if(mode==='removed')v.shGone=[0];if(mode==='sealed')v.noAbility=true;
      S.players[0].field[0]=null;runSkills(S,H(S),u,v,['on_destroy'],null,{ap0:new Map(),lost:new Map(),foeSlot:0});return S.players[1].field[0]===null;};
    eq('29 능력 보유 여부',[run('yes'),run('none'),run('removed'),run('sealed')],[true,false,false,false]);eq('29 능력 조건 지원',supported(r,'U'),true);
  }
  {
    const r=['activated','아군 백필드 생성 유소울이 모두 불; 적 필드 데미지 대상 수=3; 아군 라이프>5','own_player','modify_life','life=-1','instant','B29E',''];
    const rows=[1,2,3].map(i=>['activated','아군 백필드 생성 유소울이 모두 불','enemy_field_unit_'+i,'deal_damage','damage=4;type=HP','instant','B29E','']);
    const run=(n,life)=>{const S=mk({A2:[...rows,r]});S.players[0].life=life;act(S,{t:'ready'});for(let i=0;i<n;i++)put(S,1,'U',i);runEffects(S,H(S),'A2',0,['activated'],{src:'A2'});return S.players[0].life;};
    eq('29 피해 받은 대상 수와 생명 조건',[run(3,9),run(2,9),run(3,5)],[8,9,5]);eq('29 대상 수 조건 지원',supported(r,'M'),true);
  }
}
// 묶음 30: 수량 제한, 다음 위치 소환, 단일 생성, 물리 슬롯, 무작위 장착.
{
  const {runEffects,runSkills}=await import('../effects.js');
  const mk=effects=>{const S=setup();S.cards={...T,U:{...T.U,n:'시험유닛',at:'금속',race:'시험종',eq:['장비']},V:{...T.V,at:'물',eq:['마법']},K:{...T.K,n:'작은것',at:'금속',race:'시험종'},I:{...T.I,eq:['장비']},J:{...T.I,n:'다른도구',eq:['마법']}};S.effects=effects;initCards(S.cards,S.effects);return S;};
  const H=S=>({stat,ev:e=>S.log.push(e),destroy:(P,u)=>{P.field[u.slot]=null;P.grave.push(u.card);},
    summon:(P,id,slot,o)=>{P.field[slot]={kind:'U',card:card(id),owner:P.i,slot,acted:!!o.stun,mods:[],st:[],base:{ap:0,dp:0,hp:9},coin:{},dmg:0};},
    canEquip:(u,d)=>canEquip(S.cards[u.card.id],d),equip:(u,id)=>{u.item=card(id);}});
  {
    const r=['activated','','all_enemies','deal_damage','damage=아군 필드+핸드 시험종 수 합;order=DP→HP;count=6-아군 핸드 시험종 수','instant','B30A',''];
    const S=mk({A2:[r]});put(S,0,'U',0);act(S,{t:'ready'});put(S,1,'V',0);put(S,1,'V',1);put(S,1,'V',2);
    S.players[0].hand=[card('U'),card('K'),card('U'),card('K'),null,null];runEffects(S,H(S),'A2',0,['activated'],{src:'A2'});
    eq('30 핸드 종족 수 제한과 합산 피해',S.players[1].field.slice(0,3).map(u=>stat(u,'hp')),[4,4,9]);eq('30 수량 제한 지원',supported(r,'M'),true);
  }
  {
    const r=['activated','','next_ally_field_unit','create_card','card=작은것;count=아군 핸드 금속 유닛 수;to=next','instant','B30B',''];
    const S=mk({A2:[r]});put(S,0,'V',1);const P=S.players[0];P.hand=[card('U'),card('K'),card('V'),card('I'),null,null];
    runEffects(S,H(S),'A2',0,['activated'],{src:'A2',mslot:0});
    eq('30 수량만큼 다음 위치 생성과 뒤 카드 이동',P.field.map(u=>u?.card.id??null),[null,'K','K','V',null]);eq('30 생성 후 핸드 유지',P.hand.filter(Boolean).length,4);eq('30 다음 위치 생성 지원',supported(r,'M'),true);
  }
  {
    const r=['on_destroy','','next_ally_field_unit','create_card','작은것 1','instant','B30C',''];
    const S=mk({U:[r]});put(S,0,'U',0);const P=S.players[0],u=P.field[0];P.field[0]=null;
    runSkills(S,H(S),u,null,['on_destroy'],null,{ap0:new Map(),lost:new Map(),foeSlot:-1});
    eq('30 단일 생성 표기',[P.field[0],P.field[1]?.card.id],[null,'K']);eq('30 생성 표기 지원',supported(r,'U'),true);
  }
  {
    const r=['activated','적 필드 슬롯 번호=아군 필드 빈 공간 수','slot_card','apply_status','status=행동불능','n_turns:1','B30D',''];
    const S=mk({A2:[r]});put(S,0,'U',0);put(S,0,'V',1);act(S,{t:'ready'});put(S,1,'V',0);put(S,1,'V',2);runEffects(S,H(S),'A2',0,['activated'],{src:'A2'});
    eq('30 슬롯 번호는 빈칸 포함 고정 위치',[!!S.players[1].field[0].acted,!!S.players[1].field[2].acted],[false,true]);eq('30 슬롯 상태 지원',supported(r,'M'),true);
  }
  {
    const r=['on_enchant','슬롯 유닛이 아이템 미장착','slot_unit','equip_card','item=랜덤','while_equipped','B30E',''];
    const S=mk({E2:[r]});put(S,0,'U',1);const u=S.players[0].field[1];runEffects(S,H(S),'E2',0,['on_enchant'],{src:'E2',slotUnit:u});
    eq('30 호환 아이템만 무작위 장착',u.item?.id,'I');const original=u.item;runEffects(S,H(S),'E2',0,['on_enchant'],{src:'E2',slotUnit:u});
    eq('30 이미 장착된 경우 교체 안 함',u.item===original,true);eq('30 무작위 장착 지원',supported(r,'E'),true);
    const S2=mk({E2:[r]});act(S2,{t:'enchant',h:handAdd(S2.players[0],card('E2'))});put(S2,0,'U',1);act(S2,{t:'ready'});act(S2,{t:'ready'});
    eq('30 실제 인첸트 경로 장착',S2.players[0].field[1]?.item?.id,'I');
  }
}
// 묶음 31: 원본 카드 선택, 빈 슬롯, 현재 레벨 및 행동 가능 대상.
{
  const {runEffects,runSkills}=await import('../effects.js');
  const mk=effects=>{const S=setup();S.cards={...T,A2:{...T.A2,at:'불',dp:20},A3:{...T.A3,at:'숲',dp:20},U:{...T.U,at:'숲',dp:30},V:{...T.V,at:'숲',dp:30,lv:2},K:{...T.K,n:'작은것',at:'숲',dp:30,lv:4}};S.effects=effects;initCards(S.cards,S.effects);return S;};
  const H=S=>({stat,ev:e=>S.log.push(e),summon:(P,id,slot)=>{P.field[slot]={kind:'U',card:card(id),owner:P.i,slot,mods:[],st:[],acted:false,lv:S.cards[id].lv};},transform:(u,id)=>{S.players[u.owner].field[u.slot]={...u,card:card(id)};}});
  {
    const r=['on_enchant','슬롯 불 마법; 레벨 < 아군 핸드 수; 덱포인트 <50','next_ally_field_unit','create_card','card=슬롯 마법 복사','instant','B31A',''];
    const S=mk({E2:[r]});put(S,0,'A2',0);put(S,0,'U',1);const P=S.players[0];P.hand=[card('U'),card('U'),card('V'),null,null,null];
    const source=P.field[0];runEffects(S,H(S),'E2',0,['on_enchant'],{src:'E2',slotUnit:source});eq('31 마법 복사 뒤 카드 이동',P.field.map(u=>u?.card.id??null),['A2','A2','U',null,null]);
    eq('31 원본 객체 유지와 새 객체',[P.field[0]===source,P.field[1].card===source.card],[true,false]);
    P.hand=[card('U'),null,null,null,null,null];runEffects(S,H(S),'E2',0,['on_enchant'],{src:'E2',slotUnit:source});eq('31 핸드 수 기준 미충족',P.field.filter(Boolean).length,3);eq('31 슬롯 복사 지원',supported(r,'E'),true);
  }
  {
    const r=['on_enchant','아군 필드 카드 ≥3장, 모두 같은 종류·숲속성·6레벨 이하·덱포인트 50 미만','last_ally_field_unit','create_card','card=슬롯 카드 복사;to=아군 필드 맨 뒤','instant','B31B',''];
    const S=mk({E2:[r]});put(S,0,'U',0);put(S,0,'V',1);put(S,0,'K',2);const P=S.players[0],source=P.field[1];
    runEffects(S,H(S),'E2',0,['on_enchant'],{src:'E2',slotUnit:source});eq('31 조건 충족 시 슬롯 유닛을 맨 뒤에 복사',P.field.map(u=>u?.card.id??null),['U','V','K','V',null]);
    S.cards.K={...S.cards.K,dp:50};runEffects(S,H(S),'E2',0,['on_enchant'],{src:'E2',slotUnit:source});eq('31 포인트 상한 미충족',P.field[4],null);eq('31 맨 뒤 복사 지원',supported(r,'E'),true);
  }
  {
    const r=['activated','','ally_hand_card_one','create_card','filter=불 속성 마법;to=next','instant','B31C',''];
    const S=mk({A3:[r]});put(S,0,'U',1);const P=S.players[0];P.hand=[card('V'),card('A3'),card('A2'),null,null,null];const original=P.hand[2];
    runEffects(S,H(S),'A3',0,['activated'],{src:'A3',mslot:0});eq('31 핸드 지정 속성 마법 복사와 원본 보존',[P.field[1].card.id,P.field[2].card.id,P.hand[2]===original],['A2','U',true]);eq('31 핸드 복사 지원',supported(r,'M'),true);
  }
  {
    const r=['on_equip','아군 필드 1·2레벨 유닛','all_allies','modify_stats','ap=+2;hp=+2','n_turns:1','B31D',''];
    const S=mk({I:[r]});put(S,0,'U',0);put(S,0,'V',1);put(S,0,'K',2);runEffects(S,H(S),'I',0,['on_equip'],{src:'I',unit:S.players[0].field[0]});eq('31 지정 레벨 집합만 강화',S.players[0].field.slice(0,3).map(u=>stat(u,'ap')),[3,2,0]);eq('31 레벨 집합 지원',supported(r,'I'),true);
  }
  {
    const r=['on_destroy','적 필드 행동가능 유닛','all_enemies','transform_card','to=작은것;count=1','instant','B31E',''];
    const S=mk({U:[r]});put(S,0,'U',0);act(S,{t:'ready'});put(S,1,'V',0);put(S,1,'V',1);put(S,1,'V',2);
    const P=S.players[0],Q=S.players[1],u=P.field[0];P.field[0]=null;Q.field[0].acted=true;
    runSkills(S,H(S),u,null,['on_destroy'],null,{ap0:new Map(),lost:new Map(),foeSlot:-1});eq('31 첫 행동 가능 유닛 하나만 교체',Q.field.slice(0,3).map(u=>u.card.id),['V','K','V']);eq('31 행동 가능 교체 지원',supported(r,'U'),true);
  }
}
// 묶음 32: 마법 교체, 같은 종류 다음 위치, 원본 카드 ID의 복사와 덱 반환.
{
  const {runEffects,runSkills}=await import('../effects.js');
  const mk=effects=>{const S=setup();S.cards={...T,L:{...T.L,prod:{a:{불:1},t:1}},A2:{...T.A2,n:'시험마법',lv:2},A3:{...T.A3,n:'새마법'},U:{...T.U,n:'동명이름',race:'시험종',dp:20,st:'4 / 0 / 9'},V:{...T.V,n:'동명이름',race:'시험종',dp:20,lv:2},K:{...T.K,race:'시험종',dp:60}};S.effects=effects;initCards(S.cards,S.effects);return S;};
  const H=S=>({stat,ev:e=>S.log.push(e),summon:(P,id,slot,o)=>{P.field[slot]={kind:'U',card:card(id),owner:P.i,slot,mods:[],st:[],acted:!!o.stun,lv:S.cards[id].lv};}});
  {
    const r=['activated','아군 백필드 생성 유소울이 모두 불소울; 적 필드 마법1 레벨 ≤ 아군 필드 유닛1 AP','enemy_field_unit_1','transform_card','card=적 필드 마법1→새마법','instant','B32A',''];
    const S=mk({A2:[r]});put(S,0,'U',0);act(S,{t:'ready'});put(S,1,'V',0);put(S,1,'D2',1);put(S,1,'D2',2);
    const Q=S.players[1];runEffects(S,H(S),'A2',0,['activated'],{src:'A2'});eq('32 첫 마법만 교체, 유닛 유지',Q.field.slice(0,3).map(u=>u.card.id),['V','A3','D2']);
    Q.field[1].lv=7;runEffects(S,H(S),'A2',0,['activated'],{src:'A2'});eq('32 마법 레벨 조건 미충족',Q.field[1].lv,7);eq('32 마법 교체 지원',supported(r,'M'),true);
  }
  {
    const r=['on_enchant','슬롯 카드와 같은 종류의 아군 필드 카드 중 다음 위치 1장(다른 종류 카드는 건너뜀)','next_ally_field_unit','transform_card','card=새마법','instant','B32B',''];
    const S=mk({E2:[r]});put(S,0,'U',0);put(S,0,'A2',1);put(S,0,'V',2);const P=S.players[0];P.field[2].item=card('I');
    runEffects(S,H(S),'E2',0,['on_enchant'],{src:'E2',slotUnit:P.field[0]});eq('32 같은 종류 다음 카드만 교체',[P.field[0].card.id,P.field[1].card.id,P.field[2].kind,P.field[2].card.id,P.grave.at(-1)?.id],['U','A2','M','A3','I']);eq('32 다음 종류 지원',supported(r,'E'),true);
  }
  {
    const r=['activated','아군 필드 5레벨 이하·엑포인트 50 미만 시험종 유닛 존재','ally_field_unit_1','create_card','조건에 맞는 시험종 유닛과 동일한 유닛 복사 소환','instant','B32C',''];
    const S=mk({A2:[r]});put(S,0,'K',0);put(S,0,'V',1);const P=S.players[0];const original=P.field[1].card;
    runEffects(S,H(S),'A2',0,['activated'],{src:'A2',mslot:2});eq('32 점수 제한 및 정확한 카드 ID 복사',[P.field[3]?.card.id,P.field[1].card===original],['V',true]);
    eq('32 복사 객체 분리',P.field[3].card===original,false);eq('32 조건 복사 지원',supported(r,'M'),true);
  }
  {
    const r=['activated','발동 마법 Lv<3','enemy_player','create_card','card=시험마법; soul=NCS;level=+1;to=random;shuffle_deck=true','instant','B32D',''];
    const S=mk({A2:[r]});const Q=S.players[1],n=Q.deck.length;
    runEffects(S,H(S),'A2',0,['activated'],{src:'A2',sourceCard:card('A2')});
    const x=Q.deck.find(h=>h.id==='A2');eq('32 상대 덱에 무속성 레벨 증가 카드',[Q.deck.length,x?.lvOv,x?.costOv],[n+1,3,{a:{},t:3}]);
    runEffects(S,H(S),'A2',0,['activated'],{src:'A2',sourceCard:x});eq('32 레벨 제한에서 재생성 중단',Q.deck.length,n+1);eq('32 덱 생성 지원',supported(r,'M'),true);
  }
  {
    const r=['on_destroy','자신 파괴시','next_ally_field_unit','create_card','적군 소각장 맨 위 유닛 1장','instant','B32E',''];
    const S=mk({U:[r]});put(S,0,'U',0);const P=S.players[0],Q=S.players[1],u=P.field[0];P.field[0]=null;const g=card('V');Q.grave.push(g);
    runSkills(S,H(S),u,null,['on_destroy'],null,{ap0:new Map(),lost:new Map(),foeSlot:-1});eq('32 소각장 원본 보존과 다음 위치 복사',[P.field[1]?.card.id,Q.grave.at(-1)===g],['V',true]);
    Q.grave.push(card('L'));runSkills(S,H(S),u,null,['on_destroy'],null,{ap0:new Map(),lost:new Map(),foeSlot:-1});eq('32 맨 위가 유닛이 아니면 불발',P.field[2],null);eq('32 소각장 생성 지원',supported(r,'U'),true);
  }
}
// 묶음 33: 같은 활성 능력의 다른 아군 수를 세는 전투 수식
{
  const {runSkills}=await import('../effects.js');
  const r=['on_attack','동일한 능력의 유닛 수(자신 제외)','self','modify_stats','hp=+(동일 능력 아군 유닛 수, 자신 제외)','this_attack','TEST33',''];
  const S=setup();S.cards={...T};S.effects={U:[r],V:[r]};initCards(S.cards,S.effects);
  put(S,0,'U',0);put(S,0,'V',1);put(S,0,'V',2);put(S,0,'K',3);act(S,{t:'ready'});put(S,1,'V',0);
  const P=S.players[0],u=P.field[0],foe=S.players[1].field[0],H={stat,ev:e=>S.log.push(e)};
  P.field[2].sealed='turn';const hp=stat(u,'hp');
  runSkills(S,H,u,foe,['on_attack'],'pre',{ap0:new Map(),lost:new Map()});
  eq('33 같은 활성 능력의 다른 아군만 합산',stat(u,'hp'),hp+1);
  P.field[1].noAbility=true;runSkills(S,H,u,foe,['on_attack'],'pre',{ap0:new Map(),lost:new Map()});
  eq('33 능력 제거된 아군과 상대는 제외',stat(u,'hp'),hp+1);
  eq('33 동일 능력 수식 지원',supported(r,'U'),true);
}
// 묶음 34: 상대의 현재 방어력 하한 조건
{
  const {runSkills}=await import('../effects.js');
  const r=['on_attack','상대 유닛이 DP1이상','self','modify_stats','ap=+2;hp=+1','this_attack','TEST34',''];
  const S=setup();S.cards={...T};S.effects={U:[r]};initCards(S.cards,S.effects);
  put(S,0,'U',0);act(S,{t:'ready'});put(S,1,'V',0);
  const u=S.players[0].field[0],foe=S.players[1].field[0],H={stat,ev:e=>S.log.push(e)};
  const fire=f=>runSkills(S,H,u,f,['on_attack'],'pre',{ap0:new Map(),lost:new Map()});
  const original=[stat(u,'ap'),stat(u,'hp')];
  fire(foe);fire(null);eq('34 방어 수치 미달 또는 상대 없음',[stat(u,'ap'),stat(u,'hp')],original);
  foe.mods.push({s:'dp',d:1,until:'turn'});fire(foe);
  eq('34 방어 수치 경계 충족 시 공격자 강화',[stat(u,'ap'),stat(u,'hp')],[original[0]+2,original[1]+1]);
  eq('34 상대 수치 조건 지원',supported(r,'U'),true);
}
// 묶음 35: 아군의 일시적 능력치 변화 복구, 자기 및 지속 효과 보존
{
  const {runSkills}=await import('../effects.js');
  const r=['on_attack','','all_allies','reset_stats','자신 제외 아군 전체 능력치 원상복구','instant','TEST35',''];
  const S=setup();S.cards={...T};S.effects={U:[r]};initCards(S.cards,S.effects);
  put(S,0,'U',0);put(S,0,'V',1);put(S,0,'V',2);act(S,{t:'ready'});put(S,1,'V',0);
  const [u,v,w]=S.players[0].field,foe=S.players[1].field[0];
  u.dmg=1;foe.dmg=2;v.dmg=3;v.apDmg=1;v.dpDmg=1;
  v.mods.push({s:'ap',d:2,until:'turn'},{s:'dp',d:2,until:'perm'},{s:'hp',d:1,until:'turns',turns:2},{s:'hp',d:2,until:'turn',src:'st'});
  w.mods.push({s:'hp',d:-3,until:'turn'});
  runSkills(S,{stat,ev:e=>S.log.push(e)},u,foe,['on_attack'],'pre',{ap0:new Map(),lost:new Map()});
  eq('35 일시 변화 및 피해 복구',[stat(v,'ap'),stat(v,'dp'),stat(v,'hp'),stat(w,'hp')],[0,2,12,9]);
  eq('35 자신과 적 피해 유지',[u.dmg,foe.dmg],[1,2]);eq('35 지속 효과 유지',v.mods.length,3);
  eq('35 복구 효과 지원',supported(r,'U'),true);
}
// 묶음 36: 상대 코인 전부 앞면이라는 조건의 표기 변형
{
  const {runSkills}=await import('../effects.js');
  const r=['on_attack','적 유니트 코인이 모두 앞 면','opponent','modify_stats','dp=-1','this_attack','TEST36',''];
  const S=setup();S.cards={...T};S.effects={U:[r]};initCards(S.cards,S.effects);
  put(S,0,'U',0);act(S,{t:'ready'});put(S,1,'V',0);
  const u=S.players[0].field[0],v=S.players[1].field[0];
  const H={stat,ev:e=>S.log.push(e)};
  const fire=f=>runSkills(S,H,u,f,['on_attack'],'pre',{ap0:new Map(),lost:new Map()});
  const n=stat(v,'dp');v.flips=[];fire(v);v.flips=[1,0];fire(v);fire(null);
  eq('36 코인이 없거나 섞여 있으면 미발동',stat(v,'dp'),n);
  v.flips=[1,1];fire(v);eq('36 모든 코인이 앞면일 때만 발동',stat(v,'dp'),n-1);
  delete v.flips;eq('36 조건 표기 지원',supported(r,'U'),true);
}
// 묶음 37: 필드 유닛의 영구 무소울 증가는 레벨과 무소울 수에 반영
{
  const {runSkills}=await import('../effects.js');
  const r=['on_destroy','','enemy_field_unit_1','modify_unit_soul','type=무소울;count=+1','permanent','TEST37',''];
  const q=['on_attack','','self','modify_stats','hp=+(상대 유닛 무소울 수)','this_attack','TEST37Q',''];
  const S=setup();S.cards={...T,V:{...T.V,cost:{a:{불:1},t:1}}};S.effects={U:[r],K:[q]};initCards(S.cards,S.effects);
  put(S,0,'U',0);put(S,0,'K',1);act(S,{t:'ready'});S.players[1].soul.a.불=2;put(S,1,'V',1);put(S,1,'V',2);
  const P=S.players[0],Q=S.players[1],u=P.field[0],k=P.field[1],a=Q.field[1],b=Q.field[2],H={stat,ev:e=>S.log.push(e)},fx={ap0:new Map(),lost:new Map()};
  const soul0=JSON.parse(JSON.stringify(Q.soul));P.field[0]=null;runSkills(S,H,u,b,['on_destroy'],null,fx);
  eq('37 첫 상대 유닛에만 영구 레벨 증가',[a.lv,b.lv],[2,1]);
  eq('37 속성 구성 및 플레이어 소울 불변',[S.cards.V.cost,Q.soul],[{a:{불:1},t:1},soul0]);
  const hp=stat(k,'hp');runSkills(S,H,k,a,['on_attack'],'pre',fx);eq('37 수량 참조에도 증분 반영',stat(k,'hp'),hp+1);
  eq('37 지원 판정',supported(r,'U'),true);
}
// 묶음 38: 생산 속성 종류 조건에 따른 능력 활성 여부
{
  const {runEffects,giveStatus,statusTick}=await import('../effects.js');
  const r=['on_status_start','아군 생성 유소울이 동일 속성 유소울만 생성하지 않음','self','remove_ability','능력 제거','instant','TEST38',''];
  const S=setup();S.cards={...T,L2:{...T.L,prod:{a:{불:1},t:1}}};S.effects={U:[r]};initCards(S.cards,S.effects);
  put(S,0,'U',0);put(S,0,'U',1);const P=S.players[0],[u,v]=P.field,H={stat,ev:e=>S.log.push(e)};
  giveStatus(S,H,u,'시험상태',3,'U','TEST38');eq('38 단일 생성 속성은 능력 유지',!!u.noAbility,false);
  P.back.push(card('L2'));statusTick(S,H);eq('38 복수 생성 속성은 능력 제거',u.noAbility,true);
  P.back=[];giveStatus(S,H,v,'시험상태',3,'U','TEST38');eq('38 생성 속성 없음은 단일 조건 불충족',v.noAbility,true);
  eq('38 기존 상태 자체 유지',u.st.length,1);eq('38 지원 판정',supported(r,'U'),true);
}
// 묶음 39: 전투 상대를 참조하여 핸드 카드 종류를 변경하되 원래 비용 유지
{
  const {runSkills}=await import('../effects.js');
  const r=['on_destroy','','ally_hand_unit_one','transform_card','파괴시킨 유닛으로 교체 (소울 유지)','instant','TEST39',''];
  const S=setup();S.cards={...T,V:{...T.V,lv:3,cost:{a:{불:1},t:3}}};S.effects={U:[r]};initCards(S.cards,S.effects);
  put(S,0,'U',0);act(S,{t:'ready'});S.players[1].soul.a.불=1;put(S,1,'V',0);
  const P=S.players[0],u=P.field[0],v=S.players[1].field[0],H={stat,ev:e=>S.log.push(e)},fx={ap0:new Map(),lost:new Map()};
  P.field[0]=null;P.hand=[card('L'),null,card('K'),card('U'),null,null];
  const h=P.hand[2];h.costOv={a:{물:1},t:2};h.lvOv=2;
  runSkills(S,H,u,null,['on_destroy'],null,fx);eq('39 상대 미존재시 무변경',h.id,'K');
  runSkills(S,H,u,v,['on_destroy'],null,fx);
  eq('39 핸드 첫 유닛만 교체하고 비용 유지',[h.id,h.lvOv,h.costOv,P.hand[3].id,P.hand[1]],[v.card.id,2,{a:{물:1},t:2},'U',null]);
  eq('39 원본 상대 카드 비용 불변',S.cards.V.cost,{a:{불:1},t:3});
  eq('39 지원 판정',supported(r,'U'),true);
}
// 묶음 40: 필드 유닛 이동은 카드 객체와 상태를 그대로 유지
{
  const {runSkills}=await import('../effects.js');
  const r=['on_destroy','상대 풀필드 아님','last_enemy_field_unit','move_card','필드 맨 뒤','instant','TEST40',''];
  const S=setup();S.cards={...T};S.effects={U:[r]};initCards(S.cards,S.effects);
  put(S,0,'U',0);act(S,{t:'ready'});put(S,1,'V',0);put(S,1,'V',1);put(S,1,'D2',2);
  const P=S.players[0],Q=S.players[1],u=P.field[0],v=Q.field[1],H={stat,ev:e=>S.log.push(e)},fx={ap0:new Map(),lost:new Map()};
  P.field[0]=null;v.dmg=1;v.item=card('I');v.acted=true;
  runSkills(S,H,u,Q.field[0],['on_destroy'],null,fx);
  eq('40 마지막 유닛을 전체 카드 다음 위치로 이동',Q.field.map(x=>x?.card.id??null),['V',null,'D2','V',null]);
  eq('40 객체 및 상태 보존',[Q.field[3]===v,v.slot,v.dmg,v.item.id,v.acted],[true,3,1,'I',true]);
  runSkills(S,H,u,Q.field[0],['on_destroy'],null,fx);runSkills(S,H,u,Q.field[0],['on_destroy'],null,fx);
  eq('40 마지막 공간 이후 이동 불가',v.slot,4);eq('40 이동 지원',supported(r,'U'),true);
}
// 묶음 41: 같은 이름의 지정 등급 유닛으로 교체
{
  const {runSkills}=await import('../effects.js');
  const r=['on_kill','동일한 이름의 S랭크 유닛 존재','self','transform_card','동일 이름 S랭크 유닛','instant','TEST41',''];
  const S=setup();S.cards={...T,U:{...T.U,n:'시험유닛',rk:'N'},V:{...T.V,n:'시험유닛',rk:'S'},K:{...T.K,n:'다른유닛',rk:'N'}};S.effects={U:[r],K:[r]};initCards(S.cards,S.effects);
  put(S,0,'U',0);put(S,0,'K',1);const P=S.players[0],u=P.field[0],k=P.field[1],calls=[];
  const H={stat,ev:e=>S.log.push(e),transform:(x,id)=>{calls.push(id);P.field[x.slot]={...x,card:card(id)};}},fx={ap0:new Map(),lost:new Map()};
  runSkills(S,H,k,null,['on_kill'],null,fx);eq('41 동일 이름 지정 등급이 없으면 불발',calls,[]);
  runSkills(S,H,u,null,['on_kill'],null,fx);eq('41 같은 이름 지정 등급으로 교체',[calls,P.field[0].card.id],[['V'],'V']);
  eq('41 지원 판정',supported(r,'U'),true);
}
// 묶음 42: 현재 유지비와 레벨 비교를 통한 대상 선별
{
  const {runSkills}=await import('../effects.js');
  const r=['on_destroy','적군 필드 유닛 레벨=자신 유지비','all_enemies','destroy','조건 일치 적군 필드 유닛 전체','instant','TEST42',''];
  const S=setup();S.cards={...T,U:{...T.U,up:1},V:{...T.V,lv:2,cost:{a:{},t:2}}};S.effects={U:[r]};initCards(S.cards,S.effects);
  put(S,0,'U',0);act(S,{t:'ready'});put(S,1,'K',0);put(S,1,'V',1);put(S,1,'V',2);
  const P=S.players[0],Q=S.players[1],u=P.field[0];u.upd=1;P.field[0]=null;
  const H={stat,ev:e=>S.log.push(e),destroy:(p,x)=>{p.field[x.slot]=null;}};
  Q.field[2].sym.hp='★';runSkills(S,H,u,Q.field[0],['on_destroy'],null,{ap0:new Map(),lost:new Map()});
  eq('42 현재 유지비와 일치하는 보호 없는 유닛만 선택',Q.field.map(x=>x?.card.id??null),['K',null,'V',null,null]);
  eq('42 지원 판정',supported(r,'U'),true);
}
// 묶음 43: 두 전투 유닛의 레벨 차이 절댓값
{
  const {runSkills}=await import('../effects.js');
  const r=['on_attack','AP≥1','self','modify_stats','ap=+(레벨 차이);hp=+(레벨 차이)','this_attack','TEST43',''];
  const S=setup();S.cards={...T};S.effects={U:[r]};initCards(S.cards,S.effects);
  put(S,0,'U',0);act(S,{t:'ready'});put(S,1,'V',0);
  const u=S.players[0].field[0],v=S.players[1].field[0],H={stat,ev:e=>S.log.push(e)};
  const fire=(a,b)=>{u.lv=a;v.lv=b;u.mods=[];runSkills(S,H,u,v,['on_attack'],'pre',{ap0:new Map(),lost:new Map()});return [stat(u,'ap'),stat(u,'hp')];};
  eq('43 동레벨 증감 없음',fire(2,2),[1,9]);eq('43 상대 레벨이 높음',fire(2,5),[4,12]);eq('43 아군 레벨이 높음',fire(4,2),[3,11]);
  eq('43 지원 판정',supported(r,'U'),true);
}
// 묶음 44: 양쪽 현재 방어력과 체력 합 비교
{
  const {runSkills}=await import('../effects.js');
  const r=['on_attack','AP1 이상; 상대 DP+HP > 자신의 DP+HP','opponent','modify_stats','ap=-(자신 유지비);hp=-(자신 유지비)','n_turns:1','TEST44',''];
  const S=setup();S.cards={...T,U:{...T.U,up:1}};S.effects={U:[r]};initCards(S.cards,S.effects);
  put(S,0,'U',0);act(S,{t:'ready'});put(S,1,'V',0);
  const u=S.players[0].field[0],v=S.players[1].field[0],H={stat,ev:e=>S.log.push(e)};
  const fire=()=>runSkills(S,H,u,v,['on_attack'],'pre',{ap0:new Map(),lost:new Map()});
  fire();eq('44 합계가 같으면 미발동',stat(v,'hp'),9);
  v.mods.push({s:'dp',d:2,until:'turn'});fire();eq('44 상대 합계가 높을 때만 실행',stat(v,'hp'),8);
  u.mods.push({s:'ap',set:0,until:'turn'});fire();eq('44 AP 미달은 불발',stat(v,'hp'),8);
  eq('44 지원 판정',supported(r,'U'),true);
}
// 묶음 45: 같은 속성의 핸드 유닛 및 아이템 수를 턴마다 집계
{
  const {runEffects}=await import('../effects.js');
  const r=['turn_start','같은 속성 유닛 또는 아이템이 핸드에 존재','self','modify_stats','ap=+(해당 카드 수+1);hp=+(해당 카드 수+1)','while_on_field','TEST45',''];
  const S=setup();S.cards={...T,U:{...T.U,at:'불'},V:{...T.V,at:'불'},I:{...T.I,at:'불'},K:{...T.K,at:'물'},A2:{...T.A2,at:'불'}};S.effects={U:[r]};initCards(S.cards,S.effects);
  put(S,0,'U',0);const P=S.players[0],u=P.field[0],H={stat,ev:e=>S.log.push(e)};
  const fire=()=>runEffects(S,H,'U',0,['turn_start'],{self:u,src:'U',tick:true});
  P.hand=[card('V'),card('I'),card('K'),card('A2'),null,null];fire();
  eq('45 대상 종류 및 속성만 집계',[stat(u,'ap'),stat(u,'hp')],[4,12]);
  eq('45 증감은 해당 턴만 유지',u.mods.every(m=>m.until==='turn'),true);
  u.mods=[];P.hand=[card('K'),card('A2'),null,null,null,null];fire();eq('45 일치 카드 없으면 미발동',stat(u,'ap'),1);
  eq('45 지원 판정',supported(r,'U'),true);
}
// 묶음 46: 상대 카드 포인트 하한 조건
{
  const {runSkills}=await import('../effects.js');
  const r=['on_defend','상대 덱포인트≥60','opponent','apply_status','status=스턴','n_turns:2','TEST46',''];
  const S=setup();S.cards={...T,V:{...T.V,dp:59}};S.effects={U:[r]};initCards(S.cards,S.effects);
  put(S,0,'U',0);act(S,{t:'ready'});put(S,1,'V',0);
  const u=S.players[0].field[0],v=S.players[1].field[0],H={stat,ev:e=>S.log.push(e)},fx={ap0:new Map(),lost:new Map()};
  runSkills(S,H,u,v,['on_defend'],null,fx);eq('46 하한 미달은 불발',v.st?.length||0,0);
  S.cards.V.dp=60;runSkills(S,H,u,v,['on_defend'],null,fx);
  eq('46 하한 도달 시 상태 발동',[v.st?.[0]?.name,!!v.acted],['스턴',false]);
  eq('46 지원 판정',supported(r,'U'),true);
}
// 묶음 47: 실제 방어 피해와 상대 속성 비용 수량의 내림
{
  const {runSkills}=await import('../effects.js');
  const r=['on_defend','','self','modify_stats','ap=+(방어 시 감소한 HP);hp=+(상대 유소울÷2 내림)','this_attack','TEST47',''];
  const S=setup();S.cards={...T,V:{...T.V,cost:{a:{불:3},t:4},lv:4,up:1}};S.effects={U:[r]};initCards(S.cards,S.effects);
  put(S,0,'U',0);act(S,{t:'ready'});S.players[1].soul.a.불=3;put(S,1,'V',0);
  const u=S.players[0].field[0],v=S.players[1].field[0],H={stat,ev:e=>S.log.push(e)},fx={ap0:new Map(),lost:new Map(),hpDmg:3};
  runSkills(S,H,u,v,['on_defend'],'pre',fx);eq('47 피해 적용 전에는 미발동',stat(u,'ap'),1);
  u.dmg=3;runSkills(S,H,u,v,['on_defend'],'post',fx);
  eq('47 피해량과 속성 수 절반 내림 반영',[stat(u,'ap'),stat(u,'hp')],[4,7]);
  eq('47 지원 판정',supported(r,'U'),true);
}
// 묶음 48: 설명이 붙은 아이템 이름과 다음 유닛의 빈 장착 슬롯
{
  const {runSkills}=await import('../effects.js');
  const r=['on_destroy','아군 필드 다음 유닛이 아이템 미장착','next_ally_field_unit','equip_card','시험장비 (AP+1/DP0/HP+2)','instant','TEST48',''];
  const S=setup();S.cards={...T,I:{...T.I,n:'시험장비'}};S.effects={U:[r]};initCards(S.cards,S.effects);
  put(S,0,'U',0);put(S,0,'A2',1);put(S,0,'V',2);put(S,0,'K',3);
  const P=S.players[0],u=P.field[0],v=P.field[2],k=P.field[3],H={stat,ev:e=>S.log.push(e),equip:(x,id)=>{x.item=card(id);}};
  P.field[0]=null;v.item=card('I');const first=v.item;
  runSkills(S,H,u,null,['on_destroy'],null,{ap0:new Map(),lost:new Map()});
  eq('48 기존 장착 시 건너뛰지 않음',[v.item===first,!!k.item],[true,false]);
  delete v.item;runSkills(S,H,u,null,['on_destroy'],null,{ap0:new Map(),lost:new Map()});
  eq('48 다음 유닛에만 아이템 장착',[v.item?.id,!!k.item],['I',false]);
  eq('48 지원 판정',supported(r,'U'),true);
}
// 묶음 49: 지정 상태 해제시에만 정해진 수의 핸드 카드 소각
{
  const {runEffects,statusTick}=await import('../effects.js');
  const r=['on_status_end','시험흡수 해제','ally_hand_card_one','discard_card','아군 핸드 최대 2장 소각','instant','TEST49',''];
  const S=setup();S.cards={...T};S.effects={U:[r]};initCards(S.cards,S.effects);
  put(S,0,'U',0);const P=S.players[0],u=P.field[0],H={stat,ev:e=>S.log.push(e)};
  P.hand=[card('L'),card('V'),null,card('I'),card('K'),null];const first=P.hand[1],second=P.hand[3];
  runEffects(S,H,'U',0,['on_status_end'],{self:u,stName:'다른상태',eid:'TEST49'});
  eq('49 다른 상태 해제는 불발',P.hand[1]===first,true);
  u.st=[{name:'시험흡수',left:0,src:'U',eid:'TEST49'}];statusTick(S,H);
  eq('49 앞에서 최대 두 카드만 소각 및 슬롯 보존',P.hand.map(h=>h?.id??null),['L',null,null,null,'K',null]);
  eq('49 원본 객체 소각장 이동',P.grave.slice(-2),[first,second]);
  eq('49 지원 판정',supported(r,'U'),true);
}
// 묶음 50: 조건 충족 유닛의 현재 수치에 배수 적용
{
  const {runSkills}=await import('../effects.js');
  const r=['on_destroy','AP 또는 HP가 5 이하인 수치가 있는 아군 필드 유닛','ally_field_unit_1','modify_stats','ap=×2;hp=×2','n_turns:1','TEST50',''];
  const S=setup();S.cards={...T,V:{...T.V,st:'6 / 0 / 9'},K:{...T.K,st:'4 / 0 / 8'}};S.effects={U:[r]};initCards(S.cards,S.effects);
  put(S,0,'U',0);put(S,0,'V',1);put(S,0,'K',2);put(S,0,'K',3);
  const P=S.players[0],u=P.field[0],v=P.field[1],k=P.field[2],w=P.field[3],H={stat,ev:e=>S.log.push(e)};
  P.field[0]=null;k.dmg=2;
  runSkills(S,H,u,null,['on_destroy'],null,{ap0:new Map(),lost:new Map()});
  eq('50 첫 일치 대상의 현재 AP·HP 두 배',[stat(v,'ap'),stat(k,'ap'),stat(k,'hp'),stat(w,'ap')],[6,8,12,4]);
  eq('50 피해와 기간 보존',[k.dmg,k.mods.every(m=>m.until==='turn')],[2,true]);eq('50 지원 판정',supported(r,'U'),true);
}
// 묶음 51: 모든 색 속성 생성은 다음 턴 속성 칸에만 예약
{
  const {runSkills}=await import('../effects.js');
  const r=['on_defend','','own_player','generate_soul','type=모든 속성;count=1;when=next_turn','instant','TEST51',''];
  const S=setup();S.cards={...T};S.effects={I:[r]};initCards(S.cards,S.effects);
  put(S,0,'U',0);const P=S.players[0],u=P.field[0],H={stat,ev:e=>S.log.push(e)},fx={ap0:new Map(),lost:new Map()};
  u.item=card('I');const before=JSON.parse(JSON.stringify(P.soul)),t=P.nextSoul.t;
  P.nextSoul.a.불=2;runSkills(S,H,u,null,['on_defend'],'pre',fx);
  eq('51 일곱 속성 예약량 누적',P.nextSoul.a,{불:3,물:1,숲:1,금속:1,대지:1,빛:1,암흑:1});
  eq('51 총 소울 및 이번 턴 자원 불변',[P.nextSoul.t,P.soul],[t,before]);
  eq('51 지원 판정',supported(r,'I'),true);
}
// 묶음 52: 방어력에 막힌 공격의 결과 조건
{
  const {runSkills}=await import('../effects.js');
  const r=['on_attack','AP≥1; 공격이 DP에 막힘','opponent','modify_stats','ap=-1;dp=-1','n_turns:1','TEST52',''];
  const S=setup();S.cards={...T,V:{...T.V,st:'2 / 2 / 9'}};S.effects={I:[r]};initCards(S.cards,S.effects);
  put(S,0,'U',0);act(S,{t:'ready'});put(S,1,'V',0);
  const u=S.players[0].field[0],v=S.players[1].field[0],H={stat,ev:e=>S.log.push(e)},fx={ap0:new Map(),lost:new Map(),through:true,hpDmg:0};u.item=card('I');
  runSkills(S,H,u,v,['on_attack'],'post',fx);eq('52 관통했으나 피해 감소된 경우 미발동',stat(v,'dp'),2);
  fx.through=false;runSkills(S,H,u,v,['on_attack'],'pre',fx);eq('52 결과 판정 전 미발동',stat(v,'dp'),2);
  runSkills(S,H,u,v,['on_attack'],'post',fx);eq('52 방어에 막힌 뒤에만 발동',[stat(v,'ap'),stat(v,'dp')],[1,1]);
  eq('52 지원 판정',supported(r,'I'),true);
}
// 묶음 53: 동일 능력 아군 필드 수량의 표기 변형
{
  const {runSkills}=await import('../effects.js');
  const r=['on_attack','AP≥1','self','modify_stats','hp=+(동일 능력 아군 필드 유닛 수, 자신 제외)','this_attack','TEST53',''];
  const S=setup();S.cards={...T};S.effects={U:[r],V:[r]};initCards(S.cards,S.effects);
  put(S,0,'U',0);put(S,0,'V',1);put(S,0,'V',2);put(S,0,'K',3);act(S,{t:'ready'});put(S,1,'V',0);
  const P=S.players[0],u=P.field[0],v=P.field[1],w=P.field[2],H={stat,ev:e=>S.log.push(e)};
  const fire=()=>runSkills(S,H,u,S.players[1].field[0],['on_attack'],'pre',{ap0:new Map(),lost:new Map()});
  w.sealed='turn';fire();eq('53 자신 상대 및 봉쇄 유닛 제외',stat(u,'hp'),10);
  v.noAbility=true;fire();eq('53 능력 제거 유닛 제외',stat(u,'hp'),10);
  eq('53 지원 판정',supported(r,'U'),true);
}
// 묶음 54: 전투 상대 슬롯의 맨 위 인첸트 하나를 소유자 소각장으로
{
  const {runSkills}=await import('../effects.js');
  const r=['on_destroy','','slot_enchant','destroy','적 필드 슬롯의 인첸트 1','instant','TEST54',''];
  const S=setup();S.cards={...T};S.effects={U:[r]};initCards(S.cards,S.effects);
  put(S,0,'U',0);act(S,{t:'ready'});put(S,1,'V',2);
  const P=S.players[0],Q=S.players[1],u=P.field[0],v=Q.field[2],H={stat,ev:e=>S.log.push(e)},fx={ap0:new Map(),lost:new Map(),foeSlot:2};
  P.field[0]=null;const a={card:card('E2'),owner:1},b={card:card('E1'),owner:0},other={card:card('E3'),owner:1};Q.ench[2]=[a,b];Q.ench[0]=[other];
  runSkills(S,H,u,null,['on_destroy'],null,fx);eq('54 상대가 없으면 불발',Q.ench[2].length,2);
  runSkills(S,H,u,v,['on_destroy'],null,fx);
  eq('54 상대 슬롯 맨 위 한 장만 제거',[Q.ench[2],Q.ench[0]],[[a],[other]]);eq('54 인첸트 소유자의 소각장',[P.grave.at(-1)===b.card,Q.grave.includes(b.card)],[true,false]);
  eq('54 지원 판정',supported(r,'U'),true);
}
// 묶음 55: 슬롯 인첸트 파괴 표기 변형
{
  const {runSkills}=await import('../effects.js');
  const r=['on_destroy','','slot_enchant','destroy','적 필드 슬롯 인첸트1 파괴','instant','TEST55',''];
  const S=setup();S.cards={...T};S.effects={U:[r]};initCards(S.cards,S.effects);
  put(S,0,'U',0);act(S,{t:'ready'});put(S,1,'V',1);
  const P=S.players[0],Q=S.players[1],u=P.field[0],v=Q.field[1],H={stat,ev:e=>S.log.push(e)};
  P.field[0]=null;const a={card:card('E2'),owner:1};Q.ench[1]=[a];
  runSkills(S,H,u,v,['on_destroy'],null,{ap0:new Map(),lost:new Map(),foeSlot:1});
  eq('55 표기 변형도 상대 슬롯 맨 위만 제거',[Q.ench[1].length,Q.grave.at(-1)===a.card],[0,true]);eq('55 지원 판정',supported(r,'U'),true);
}
// 묶음 56: 핸드 유닛 및 아이템의 비용 감소, 최소값과 우선순위
{
  const {runEffects}=await import('../effects.js');
  const r=['activated','','ally_hand_all','modify_unit_soul','유닛·아이템 소환소울-1; 무소울부터, 최소 1소울','instant','TEST56','S'];
  const S=setup();S.cards={...T,V:{...T.V,lv:3,cost:{a:{불:1},t:3}},I:{...T.I,lv:2,cost:{a:{물:2},t:2}}};S.effects={U:[r]};initCards(S.cards,S.effects);
  put(S,0,'U',0);const P=S.players[0],u=P.field[0],H={stat,ev:e=>S.log.push(e)};
  P.hand=[card('L'),card('V'),card('I'),card('A2'),card('K'),null];
  runEffects(S,H,'U',0,['activated'],{self:u,src:'U',only:new Set([0])});
  eq('56 무소울 우선 및 없으면 유소울 감소',P.hand.slice(1,3).map(h=>[h.lvOv,h.costOv]),[[2,{a:{불:1},t:2}],[1,{a:{물:1},t:1}]]);
  eq('56 지형 마법 제외 및 최소 비용',[P.hand[0].costOv,P.hand[3].costOv,P.hand[4].lvOv],[undefined,undefined,1]);
  eq('56 지원 판정',supported(r,'U'),true);
}
// 묶음 57: 상대 유닛 등급 하한 비교
{
  const {runSkills}=await import('../effects.js');
  const r=['on_attack','AP≥1; 상대 유닛 C랭크 이상','opponent','set_stats','ap=0;dp=0;hp=1','n_turns:1','TEST57',''];
  const S=setup();S.cards={...T,V:{...T.V,st:'2 / 2 / 9',rk:'N'}};S.effects={U:[r]};initCards(S.cards,S.effects);
  put(S,0,'U',0);act(S,{t:'ready'});put(S,1,'V',0);
  const u=S.players[0].field[0],v=S.players[1].field[0],H={stat,ev:e=>S.log.push(e)},fx={ap0:new Map(),lost:new Map()};
  const fire=()=>runSkills(S,H,u,v,['on_attack'],'pre',fx);
  fire();eq('57 하위 등급 제외',stat(v,'hp'),9);
  S.cards.V.rk=undefined;fire();eq('57 등급 없음 제외',stat(v,'hp'),9);
  S.cards.V.rk='C';fire();eq('57 경계 등급 포함',[stat(v,'ap'),stat(v,'dp'),stat(v,'hp')],[0,0,1]);
  v.mods=[];S.cards.V.rk='S';fire();eq('57 상위 등급 포함',stat(v,'hp'),1);eq('57 지원 판정',supported(r,'U'),true);
}
// 묶음 58: 공격 조건에서 현재 소속을 핸드 첫 유닛에 전달
{
  const {runSkills}=await import('../effects.js');
  const r=['on_attack','AP≥1','ally_hand_unit_one','change_affiliation','자신과 동일한 소속','permanent','TEST58',''];
  const S=setup();S.cards={...T,U:{...T.U,aff:'시험소속'}};S.effects={U:[r]};initCards(S.cards,S.effects);
  put(S,0,'U',0);const P=S.players[0],u=P.field[0],H={stat,ev:e=>S.log.push(e)};
  P.hand=[card('L'),card('I'),card('V'),card('K'),null,null];u.card.affOv='현재소속';
  const fire=n=>runSkills(S,H,u,null,['on_attack'],'pre',{ap0:new Map([[u,n]]),lost:new Map()});
  fire(0);eq('58 공격 하한 미달',P.hand[2].affOv,undefined);
  fire(1);eq('58 처음 유닛만 현재 소속 적용',[P.hand[2].affOv,P.hand[3].affOv,P.hand[1].affOv],['현재소속',undefined,undefined]);
  eq('58 지원 판정',supported(r,'U'),true);
}
// 묶음 59: 일반 대상 조건의 능력 보유 표기 공통 의미
{
  const {runSkills}=await import('../effects.js');
  const run=(label,mode)=>{
    const r=['on_attack',label,'opponent','set_stats','ap=0;dp=0;hp=2','n_turns:1','TEST59',''];
    const S=setup();S.cards={...T,V:{...T.V,st:'2 / 2 / 9'}};S.effects={U:[r]};initCards(S.cards,S.effects);
    put(S,0,'U',0);act(S,{t:'ready'});put(S,1,'V',0);const u=S.players[0].field[0],v=S.players[1].field[0];
    S.ab={V:{sh:mode==='none'?[]:[{c:{b:1,o:0}}]}};
    if(mode==='removed')v.shGone=[0];if(mode==='sealed')v.noAbility=true;
    runSkills(S,{stat,ev:e=>S.log.push(e)},u,v,['on_attack'],'pre',{ap0:new Map([[u,1]]),lost:new Map()});
    return [supported(r,'U'),stat(v,'hp')];
  };
  for(const label of ['상대 유닛이 섀도우 능력 보유','대상 유닛이 섀도우 능력 보유']){
    eq('59 능력 조건 표기 및 활성 상태 '+label,['yes','none','removed','sealed'].map(mode=>run(label,mode)),[[true,2],[true,9],[true,9],[true,9]]);
  }
}
// 묶음 60: 등급 비교의 자연어 및 기호 표기를 통일
{
  const {runSkills}=await import('../effects.js');
  const run=(label,rank)=>{
    const r=['on_attack','AP 1 이상; '+label,'opponent','set_stats','ap=0;dp=0;hp=3','n_turns:1','TEST60',''];
    const S=setup();S.cards={...T,V:{...T.V,st:'2 / 2 / 9',rk:rank}};S.effects={U:[r]};initCards(S.cards,S.effects);
    put(S,0,'U',0);act(S,{t:'ready'});put(S,1,'V',0);const u=S.players[0].field[0],v=S.players[1].field[0];
    runSkills(S,{stat,ev:e=>S.log.push(e)},u,v,['on_attack'],'pre',{ap0:new Map([[u,1]]),lost:new Map()});
    return [supported(r,'U'),stat(v,'hp')];
  };
  for(const label of ['상대 랭크>=C','대상 랭크≥C','상대 유닛 C랭크 이상'])
    eq('60 등급 하한 '+label,['N','C','A',undefined].map(rank=>run(label,rank)),[[true,9],[true,3],[true,3],[true,9]]);
  for(const label of ['상대 랭크<=C','대상 랭크≤C','대상 유닛 C랭크 이하'])
    eq('60 등급 상한 '+label,['N','C','A',undefined].map(rank=>run(label,rank)),[[true,3],[true,3],[true,9],[true,9]]);
}
// 묶음 62: 동일 소속의 아군 수를 사용하는 피해 감소 정규화
{
  const {runSkills}=await import('../effects.js');
  const r=['on_defend','자신 제외 동일 소속 아군 필드 유닛 수','self','reduce_damage_taken','(동일 소속 유닛 수)','this_attack','TEST62',''];
  const S=setup();S.cards={...T,U:{...T.U,aff:'A'},V:{...T.V,aff:'A'},K:{...T.K,aff:'B'}};S.effects={U:[r]};initCards(S.cards,S.effects);
  put(S,0,'U',0);put(S,0,'V',1);put(S,0,'K',2);act(S,{t:'ready'});put(S,1,'V',0);
  const P=S.players[0],u=P.field[0],v=S.players[1].field[0];
  const fire=()=>{const fx={ap0:new Map(),lost:new Map(),reduce:0};runSkills(S,{stat,ev:e=>S.log.push(e)},u,v,['on_defend'],'pre',fx);return fx.reduce;};
  eq('62 아군만 자신 제외',fire(),1);
  P.field[2].card.affOv='A';eq('62 현재 소속 적용',fire(),2);
  u.card.affOv='없음';eq('62 소속 없으면 0',fire(),0);
  eq('62 지원 판정',supported(r,'U'),true);
}
// 묶음 63: 일반 상태 제거 연산을 전투 효과에서도 재사용
{
  const {runSkills}=await import('../effects.js');
  const r=['on_attack','AP 1이상; 적 유닛이 상태 보유','opponent','remove_status','보유 상태','permanent','TEST63',''];
  const S=setup();S.cards={...T};S.effects={U:[r]};initCards(S.cards,S.effects);
  put(S,0,'U',0);act(S,{t:'ready'});put(S,1,'V',0);const u=S.players[0].field[0],v=S.players[1].field[0];
  v.st=[{name:'시험상태A',turns:2},{name:'시험상태B',turns:1}];v.mods=[{s:'ap',d:2,src:'st',until:'turn'},{s:'dp',d:1,src:'other',until:'turn'}];v.stCoin={ap:1,dp:0,hp:0};
  const fire=n=>runSkills(S,{stat,ev:e=>S.log.push(e)},u,v,['on_attack'],'pre',{ap0:new Map([[u,n]]),lost:new Map()});
  fire(0);eq('63 AP 조건 미달 상태 유지',v.st.length,2);
  fire(1);eq('63 상태만 제거 및 외부 효과 유지',[v.st.length,v.mods.some(m=>m.src==='st'),v.mods.some(m=>m.src==='other'),v.stCoin],[0,true,true,{ap:1,dp:0,hp:0}]);
  eq('63 상태 제거 이벤트',S.log.filter(e=>e.e==='statusGone').map(e=>[e.name,e.why]),[['시험상태A','remove'],['시험상태B','remove']]);
  const n=S.log.length;fire(1);eq('63 상태 없는 대상 변화 없음',S.log.length,n);
  eq('63 지원 판정',supported(r,'U'),true);
}
// 묶음 64: 일반 방어 단계별 피해 연산의 표기 변형
{
  const {runSkills}=await import('../effects.js');
  for(const text of ['DP에도 피해','상대 DP 감소','상대DP감소']){
    const r=['on_attack','AP 1 이상','opponent','pierce_dp',text,'this_attack','TEST64',''];
    const S=setup();S.cards={...T};S.effects={U:[r]};initCards(S.cards,S.effects);
    put(S,0,'U',0);act(S,{t:'ready'});put(S,1,'V',0);const u=S.players[0].field[0],v=S.players[1].field[0];
    const fire=n=>{const fx={ap0:new Map([[u,n]]),lost:new Map(),staged:false,ignoreDp:false};runSkills(S,{stat,ev:e=>S.log.push(e)},u,v,['on_attack'],'pre',fx);return [fx.staged,fx.ignoreDp];};
    eq('64 AP 미달 미발동 '+text,fire(0),[false,false]);eq('64 DP 먼저 피해 '+text,fire(1),[true,false]);
    eq('64 지원 판정 '+text,supported(r,'U'),true);
  }
}
// 묶음 65: 기존 동일 그룹 수량형 피해 감소에 종족 표기 추가
{
  const {runSkills}=await import('../effects.js');
  const r=['on_defend','자신 제외 동일 종족 아군 필드 유닛 수','self','reduce_damage_taken','(동일 종족 유닛 수)','this_attack','TEST65',''];
  const S=setup();S.cards={...T,U:{...T.U,race:'A',aff:'X'},V:{...T.V,race:'A',aff:'Y'},K:{...T.K,race:'B',aff:'X'}};S.effects={U:[r]};initCards(S.cards,S.effects);
  put(S,0,'U',0);put(S,0,'V',1);put(S,0,'K',2);act(S,{t:'ready'});put(S,1,'V',0);
  const P=S.players[0],u=P.field[0],v=S.players[1].field[0];
  const fire=()=>{const fx={ap0:new Map(),lost:new Map(),reduce:0};runSkills(S,{stat,ev:e=>S.log.push(e)},u,v,['on_defend'],'pre',fx);return fx.reduce;};
  eq('65 종족만 비교, 아군만 자신 제외',fire(),1);
  S.cards.K.race='A';eq('65 같은 종족 두 유닛',fire(),2);
  S.cards.U.race='없음';eq('65 종족 없음',fire(),0);
  eq('65 지원 판정',supported(r,'U'),true);
  const bad=[...r];bad[4]='(동일 소속 유닛 수)';eq('65 범위 불일치 미지원',supported(bad,'U')!==true,true);
}
// 묶음 66: 기존 능력치 교환과 명시적 후속 대입의 조합
{
  const {runSkills}=await import('../effects.js');
  const run=(label,stats='5 / 2 / 9')=>{
    const r=['on_attack','','self','swap_stats',label,'this_attack','TEST66',''];
    const S=setup();S.cards={...T,U:{...T.U,st:stats}};S.effects={U:[r]};initCards(S.cards,S.effects);put(S,0,'U',0);
    const u=S.players[0].field[0];runSkills(S,{stat,ev:e=>S.log.push(e)},u,null,['on_attack'],'pre',{ap0:new Map(),lost:new Map()});
    return [supported(r,'U'),stat(u,'ap'),stat(u,'dp'),stat(u,'hp')];
  };
  eq('66 교환 후 AP 0',run('AP와 DP 교환 후 AP=0'),[true,0,5,9]);
  eq('66 교환 후 DP 0',run('AP와 DP 교환 후 DP=0'),[true,2,0,9]);
  eq('66 교환만',run('AP↔DP'),[true,2,5,9]);
  eq('66 보호 수치 유지',run('AP와 DP 교환 후 AP=0','★5 / 2 / 9'),[true,5,5,9]);
}
// 묶음 67: 방어력 하한 조건의 일반 숫자 비교
{
  const {runSkills}=await import('../effects.js');
  const run=(cond,dp)=>{
    const r=['on_attack','AP 1 이상; '+cond,'self','modify_stats','ap=+1;hp=+2','this_attack','TEST67',''];
    const S=setup();S.cards={...T,V:{...T.V,st:`0 / ${dp??0} / 9`}};S.effects={U:[r]};initCards(S.cards,S.effects);
    put(S,0,'U',0);act(S,{t:'ready'});if(dp!=null)put(S,1,'V',0);const u=S.players[0].field[0],v=S.players[1].field[0];
    runSkills(S,{stat,ev:e=>S.log.push(e)},u,v,['on_attack'],'pre',{ap0:new Map([[u,1]]),lost:new Map()});
    return [supported(r,'U'),stat(u,'ap'),stat(u,'hp')];
  };
  for(const label of ['상대 DP1 이상','대상 DP가 1 이상','상대 DP>=1'])
    eq('67 DP 하한 '+label,[0,1,3,null].map(dp=>run(label,dp)),[[true,1,9],[true,2,11],[true,2,11],[true,1,9]]);
  eq('67 기존 0 하한 유지',run('상대 DP가0 이상',0),[true,2,11]);
}
// 묶음 68: 등록 상태의 이름 표기 및 실제 발동 상태 확인
{
  const {giveStatus}=await import('../effects.js');
  const r=['on_status_start','하급 강화','self','modify_stats','ap=+3;hp=+2','n_turns:1','TEST68',''];
  const run=name=>{
    const S=setup();S.cards={...T};S.effects={U:[r]};initCards(S.cards,S.effects);put(S,0,'U',0);const u=S.players[0].field[0];
    giveStatus(S,{stat,ev:e=>S.log.push(e)},u,name,2,'U',r[6]);
    return [supported(r,'U'),stat(u,'ap'),stat(u,'hp')];
  };
  eq('68 등록 상태 이름 정상 발동',run('하급강화'),[true,4,11]);
  eq('68 다른 상태에는 발동하지 않음',run('상급강화'),[true,1,9]);
  eq('68 미등록 이름 제외',parseCond('미등록 시험 이름',true),null);
  eq('68 비상태 행의 이름은 조건으로 읽지 않음',parseCond('하급 강화',false),null);
}
// 묶음 69: 기존 대상 능력 계열 조건의 표현 변형
{
  const {runSkills}=await import('../effects.js');
  const run=(label,eqs)=>{
    const r=['on_attack','AP 1 이상; '+label,'self','add_bonus_damage','damage=+3','this_attack','TEST69',''];
    const S=setup();S.cards={...T,V:{...T.V,eq:eqs}};S.effects={U:[r]};initCards(S.cards,S.effects);
    put(S,0,'U',0);act(S,{t:'ready'});if(eqs!=null)put(S,1,'V',0);const u=S.players[0].field[0],v=S.players[1].field[0];
    const fx={ap0:new Map([[u,1]]),lost:new Map(),bonus:0};runSkills(S,{stat,ev:e=>S.log.push(e)},u,v,['on_attack'],'pre',fx);return [supported(r,'U'),fx.bonus];
  };
  for(const label of ['상대 능력이 마법 능력','상대가 마법능력','대상 능력이 마법능력'])
    eq('69 능력 계열 비교 '+label,[['마법'],['야수','마법'],['장비'],[],null].map(eqs=>run(label,eqs)),[[true,3],[true,3],[true,0],[true,0],[true,0]]);
}
// 묶음 70: 기존 직접 피해 합산식의 방어력 대상 표기
{
  const {runSkills}=await import('../effects.js');
  const run=(label,dp)=>{
    const r=['on_attack','AP 1 이상','opponent','pierce_dp',label,'this_attack','TEST70',''];
    const S=setup();S.cards={...T,U:{...T.U,st:'3 / 0 / 9'},V:{...T.V,st:`0 / ${dp} / 9`}};S.effects={U:[r]};initCards(S.cards,S.effects);
    put(S,0,'U',0);act(S,{t:'ready'});put(S,1,'V',0);const u=S.players[0].field[0],v=S.players[1].field[0],fx={ap0:new Map([[u,3]]),lost:new Map(),ignoreDp:false,power:null};
    runSkills(S,{stat,ev:e=>S.log.push(e)},u,v,['on_attack'],'pre',fx);return [supported(r,'U'),fx.ignoreDp,fx.power];
  };
  for(const label of ['HP 직접 피해=DP+자신 AP','HP 직접 피해=상대 DP+자신 AP'])
    eq('70 직접 피해 합산 '+label,[0,2,7].map(dp=>run(label,dp)),[[true,true,3],[true,true,5],[true,true,10]]);
}
// 묶음 71: 일반 아군 수량의 능력치 대입
{
  const {runSkills}=await import('../effects.js');
  const r=['on_attack','AP 1이상','self','set_stats','dp=자신 제외 아군 필드 유닛 수','this_attack','TEST71',''];
  const S=setup();S.cards={...T,U:{...T.U,st:'2 / 7 / 9'}};S.effects={U:[r]};initCards(S.cards,S.effects);
  put(S,0,'U',0);put(S,0,'V',1);put(S,0,'K',2);act(S,{t:'ready'});put(S,1,'V',0);
  const P=S.players[0],u=P.field[0],v=S.players[1].field[0];
  const fire=()=>{u.mods=[];runSkills(S,{stat,ev:e=>S.log.push(e)},u,v,['on_attack'],'pre',{ap0:new Map([[u,2]]),lost:new Map()});return stat(u,'dp');};
  eq('71 다른 아군 두 유닛',fire(),2);
  P.field[2]={kind:'M',card:card('A2'),slot:2,owner:0};eq('71 비유닛 제외',fire(),1);
  P.field[1]=null;eq('71 자신 및 적군 제외',fire(),0);
  eq('71 지원 판정',supported(r,'U'),true);
}
// 묶음 72: 기존 전체 코인 조건에서 앞면·뒷면 비교
{
  const {runSkills}=await import('../effects.js');
  const run=(label,flips)=>{
    const r=['on_attack','AP 1 이상; '+label,'opponent','set_stats','dp=0','this_attack','TEST72',''];
    const S=setup();S.cards={...T,V:{...T.V,st:'0 / 5 / 9'}};S.effects={U:[r]};initCards(S.cards,S.effects);
    put(S,0,'U',0);act(S,{t:'ready'});put(S,1,'V',0);const u=S.players[0].field[0],v=S.players[1].field[0];u.flips=flips;
    runSkills(S,{stat,ev:e=>S.log.push(e)},u,v,['on_attack'],'pre',{ap0:new Map([[u,1]]),lost:new Map()});return [supported(r,'U'),stat(v,'dp')];
  };
  for(const label of ['자신의 코인이 모두 뒷면','자신의 코인 전부 뒷면'])
    eq('72 모두 뒷면 '+label,[[0,0],[false,false],[0,1],[1,1],[]].map(x=>run(label,x)),[[true,0],[true,0],[true,5],[true,5],[true,5]]);
  eq('72 기존 전체 앞면 유지',[[1,1],[1,0],[]].map(x=>run('자신의 코인 전부 앞면',x)),[[true,0],[true,5],[true,5]]);
}
// 묶음 73: 기존 다음 턴 속성 자원 예약의 자연어 표기
{
  const {runSkills}=await import('../effects.js');
  const run=(label,n)=>{
    const r=['on_attack','','own_player','generate_soul',label,'instant','TEST73',''];
    const S=setup();S.cards={...T};S.effects={U:[r]};initCards(S.cards,S.effects);put(S,0,'U',0);const P=S.players[0],u=P.field[0],before=JSON.stringify(P.soul),t=P.nextSoul.t;
    P.nextSoul.a.불=2;runSkills(S,{stat,ev:e=>S.log.push(e)},u,null,['on_attack'],'pre',{ap0:new Map(),lost:new Map()});
    eq('73 속성별 예약량 '+label,P.nextSoul.a,{불:2+n,물:n,숲:n,금속:n,대지:n,빛:n,암흑:n});
    eq('73 기존 총량·현재 자원 유지 '+label,[P.nextSoul.t,JSON.stringify(P.soul),supported(r,'U')],[t,before,true]);
  };
  run('다음 턴 모든 속성 유소울 각 1',1);run('다음턴 모든 속성 유소울 각 2',2);run('type=모든 속성;count=1;when=next_turn',1);
}
// 묶음 74: 기존 그룹 수량형 감소식의 필드 표기
{
  const {runSkills}=await import('../effects.js');
  const r=['on_defend','자신 제외 동일 소속 아군 필드 유닛 수','self','reduce_damage_taken','(동일 소속 필드 유닛 수)','this_attack','TEST74',''];
  const S=setup();S.cards={...T,U:{...T.U,aff:'A'},V:{...T.V,aff:'A'},K:{...T.K,aff:'B'}};S.effects={U:[r]};initCards(S.cards,S.effects);
  put(S,0,'U',0);put(S,0,'V',1);put(S,0,'K',2);act(S,{t:'ready'});put(S,1,'V',0);const P=S.players[0],u=P.field[0],v=S.players[1].field[0];
  const fire=()=>{const fx={ap0:new Map(),lost:new Map(),reduce:0};runSkills(S,{stat,ev:e=>S.log.push(e)},u,v,['on_defend'],'pre',fx);return fx.reduce;};
  eq('74 아군 필드만 자신 제외',fire(),1);P.field[1]=null;eq('74 적군 같은 소속 제외',fire(),0);
  eq('74 지원 판정',supported(r,'U'),true);
}
// 묶음 75: 기존 절반 피해 회복 수식의 표기 정규화
{
  const {runSkills}=await import('../effects.js');
  const run=(label,hpDmg)=>{
    const r=['on_attack','AP1 이상','self','modify_stats',label,'this_attack','TEST75',''];
    const S=setup();S.cards={...T};S.effects={U:[r]};initCards(S.cards,S.effects);put(S,0,'U',0);const u=S.players[0].field[0];
    runSkills(S,{stat,ev:e=>S.log.push(e)},u,null,['on_attack'],'post',{ap0:new Map([[u,1]]),lost:new Map(),hpDmg});return [supported(r,'U'),stat(u,'hp')];
  };
  for(const label of ['hp=+(상대에게 준 HP 피해의 50%(올림))','hp=+(상대에게 준 HP 데미지의 50% 올림)','hp=+(준 HP 데미지×50%, 올림)'])
    eq('75 회복량 올림 '+label,[0,1,2,3,4].map(x=>run(label,x)),[[true,9],[true,10],[true,10],[true,11],[true,11]]);
}
// 묶음 76: 일반 발동 유닛의 현재 수치만큼 대상 수치 증가
{
  const {runSkills}=await import('../effects.js');
  const r=['on_kill','적 1 파괴','next_ally_field_unit','modify_stats','ap=자신 AP만큼 증가','n_turns:1','TEST76',''];
  const S=setup();S.cards={...T,U:{...T.U,st:'3 / 0 / 9'}};S.effects={U:[r]};initCards(S.cards,S.effects);
  put(S,0,'U',0);put(S,0,'V',2);act(S,{t:'ready'});put(S,1,'V',0);const P=S.players[0],u=P.field[0],v=S.players[1].field[0],w=P.field[2];
  const fire=()=>runSkills(S,{stat,ev:e=>S.log.push(e)},u,v,['on_kill'],null,{ap0:new Map(),lost:new Map()});
  fire();eq('76 다음 아군 유닛만 증가',[stat(u,'ap'),stat(w,'ap'),stat(v,'ap')],[3,3,0]);
  u.mods.push({s:'ap',d:2,until:'turn'});fire();eq('76 발동 시 현재 수치 사용',stat(w,'ap'),8);
  P.field[2]=null;fire();eq('76 대상 없음 안전',stat(u,'ap'),5);
  eq('76 지원 판정',supported(r,'U'),true);
}
// 묶음 77: 기존 공격력 수식에서 현재값 및 곱셈 기호 표기
{
  const {runSkills}=await import('../effects.js');
  const run=(label,ap)=>{
    const r=['on_attack','AP1 이상','self','set_attack_power',label,'this_attack','TEST77',''];
    const S=setup();S.cards={...T,U:{...T.U,st:`${ap} / 0 / 9`}};S.effects={U:[r]};initCards(S.cards,S.effects);put(S,0,'U',0);const u=S.players[0].field[0],fx={ap0:new Map([[u,ap]]),lost:new Map(),power:null};
    runSkills(S,{stat,ev:e=>S.log.push(e)},u,null,['on_attack'],'pre',fx);return [supported(r,'U'),fx.power];
  };
  for(const label of ['공격 AP=(현재 AP-1)*2','(자신 AP-1)×2','공격 AP=(기존 AP-1)×2'])
    eq('77 공격력 계산 '+label,[0,1,3,5].map(ap=>run(label,ap)),[[true,null],[true,0],[true,4],[true,8]]);
}
// 묶음 78: 일반 양쪽 핸드 수량 비교와 기존 단일 카드 제거
{
  const {runSkills}=await import('../effects.js');
  const r=['on_destroy','아군 핸드 수=적군 핸드 수','enemy_hand_card_one','destroy','적 핸드 카드 1','instant','TEST78',''];
  const S=setup();S.cards={...T};S.effects={U:[r]};initCards(S.cards,S.effects);put(S,0,'U',0);const P=S.players[0],Q=S.players[1],u=P.field[0],land=card('L'),a=card('V'),b=card('I');
  P.hand=[card('L'),card('K'),null,null,null,null];Q.hand=[land,null,a,b,null,null];P.field[0]=null;
  const fire=()=>runSkills(S,{stat,ev:e=>S.log.push(e)},u,null,['on_destroy'],null,{ap0:new Map(),lost:new Map()});
  fire();eq('78 수량 다를 때 유지',Q.hand.filter(Boolean).length,3);
  P.hand[3]=card('I');fire();eq('78 앞쪽 비지형 한 장만 기존 객체 이동',[Q.hand[0]===land,Q.hand[2]===null,Q.hand[3]===b,Q.grave.at(-1)===a],[true,true,true,true]);
  Q.hand=[land,null,null,null,null,null];P.hand=[card('L'),null,null,null,null,null];const n=Q.grave.length;fire();eq('78 적격 카드 없을 때 유지',[Q.hand[0]===land,Q.grave.length],[true,n]);
  eq('78 지원 판정',supported(r,'U'),true);
}
// 묶음 79: 기존 공격력 대입식의 자연어 표기
{
  const {runSkills}=await import('../effects.js');
  const run=(label,ap)=>{
    const r=['on_attack','AP 1 이상','self','set_attack_power',label,'this_attack','TEST79',''];
    const S=setup();S.cards={...T,V:{...T.V,st:`${ap} / 2 / 9`}};S.effects={U:[r]};initCards(S.cards,S.effects);
    put(S,0,'U',0);act(S,{t:'ready'});put(S,1,'V',0);const u=S.players[0].field[0],v=S.players[1].field[0],fx={ap0:new Map([[u,1]]),lost:new Map(),power:null,ignoreDp:false};
    runSkills(S,{stat,ev:e=>S.log.push(e)},u,v,['on_attack'],'pre',fx);return [supported(r,'U'),fx.power,fx.ignoreDp];
  };
  for(const label of ['AP=상대 AP','공격력=상대 AP'])eq('79 공격력 대입 '+label,[0,3,7].map(ap=>run(label,ap)),[[true,0,false],[true,3,false],[true,7,false]]);
}
// 묶음 80: 일반 양측 능력치 비교의 기호 표기
{
  const {runSkills}=await import('../effects.js');
  const run=(label,dp)=>{
    const r=['on_attack','AP 1 이상; '+label,'opponent','modify_stats','hp=-1','n_turns:1','TEST80','P'];
    const S=setup();S.cards={...T,U:{...T.U,st:'3 / 0 / 9'},V:{...T.V,st:`0 / ${dp??0} / 9`}};S.effects={U:[r]};initCards(S.cards,S.effects);
    put(S,0,'U',0);act(S,{t:'ready'});if(dp!=null)put(S,1,'V',0);const u=S.players[0].field[0],v=S.players[1].field[0];
    runSkills(S,{stat,ev:e=>S.log.push(e)},u,v,['on_attack'],'post',{ap0:new Map([[u,3]]),lost:new Map()});return [supported(r,'U'),v?stat(v,'hp'):null];
  };
  for(const label of ['자신의 AP>상대 DP','자신의 AP가 상대 DP보다 높음'])eq('80 엄격 비교 '+label,[2,3,4,null].map(dp=>run(label,dp)),[[true,8],[true,9],[true,9],[true,null]]);
  eq('80 이상 경계 포함',[2,3,4].map(dp=>run('자신 AP>=대상 DP',dp)),[[true,8],[true,8],[true,9]]);
}
// 묶음 81: 일반 적 유닛 유지 비용과 아군 속성 자원량 비교
{
  const {runEffects}=await import('../effects.js');
  const r=['activated','적군 유닛 유지비 ≥ 아군 유소울 수','all_enemies','apply_status','status=행동불능','n_turns:1','TEST81',''];
  const S=setup();S.cards={...T,U:{...T.U,up:1},V:{...T.V,up:2},K:{...T.K,up:0}};S.effects={A2:[r]};initCards(S.cards,S.effects);
  put(S,0,'V',0);act(S,{t:'ready'});put(S,1,'U',0);put(S,1,'V',1);put(S,1,'K',2);const P=S.players[0],Q=S.players[1];Q.field[2].upd=3;
  P.soul={a:{불:1,물:1},t:8};runEffects(S,{stat,ev:e=>S.log.push(e)},'A2',0,['activated'],{src:'A2'});
  eq('81 유지비 경계 및 현재 변동 적용',Q.field.slice(0,3).map(u=>u.st?.some(s=>s.name==='행동불능')||false),[false,true,true]);
  eq('81 아군 제외',P.field[0].st?.length||0,0);eq('81 자원 불변',P.soul,{a:{불:1,물:1},t:8});
  eq('81 지원 판정',supported(r,'M'),true);
}
// 묶음 82: 대상별 능력치 코인 수 합산의 일반 피해 수식
{
  const {runEffects}=await import('../effects.js');
  const r=['activated','HP 코인 수=0','both_sides','deal_damage','damage=각 대상 유닛 AP 코인 수+DP 코인 수;target=아군·적군 필드 유닛 전체;order=HP','instant','TEST82',''];
  const S=setup();S.cards={...T,U:{...T.U,st:'2 / 3 / 12',coin:'+1C2 / +1C1 / 0'},V:{...T.V,st:'2 / 3 / 12',coin:'+1C3 / +1C2 / +1C1'},K:{...T.K,st:'2 / 3 / 12',coin:'+1C1 / +1C3 / 0'}};S.effects={A2:[r]};initCards(S.cards,S.effects);
  put(S,0,'U',0);act(S,{t:'ready'});put(S,1,'V',0);put(S,1,'K',1);const a=S.players[0].field[0],b=S.players[1].field[0],c=S.players[1].field[1];
  c.coinEff={...c.coin,ap:{op:'+',per:1,n:2}};
  runEffects(S,{stat,ev:e=>S.log.push(e)},'A2',0,['activated'],{src:'A2'});
  eq('82 HP 코인 없는 유닛별 합산 및 유효 코인 수',[a.dmg,b.dmg,c.dmg],[3,0,5]);eq('82 지원 판정',supported(r,'M'),true);
}
// 묶음 83: 대상별 현재 코인 수, 슬롯 번호 및 양쪽 대상 수량.
{
  const {runEffects}=await import('../effects.js');
  const run=(cond,target,op,value,dur)=>{
    const r=['activated',cond,target,op,value,dur,'TEST83',''];
    const S=setup();S.cards={...T,U:{...T.U,st:'2 / 3 / 12',coin:'+1C2 / +1C1 / 0',up:4},V:{...T.V,st:'2 / 3 / 12',coin:'+1C3 / +1C1 / 0',up:1},K:{...T.K,st:'2 / 3 / 12',coin:'0 / 0 / 0',up:2}};S.effects={A2:[r]};initCards(S.cards,S.effects);
    put(S,0,'U',0);put(S,0,'K',3);act(S,{t:'ready'});put(S,1,'U',0);put(S,1,'V',2);put(S,1,'K',3);
    const a=S.players[0].field[0],b=S.players[0].field[3],x=S.players[1].field[0],y=S.players[1].field[2],z=S.players[1].field[3];
    a.coinEff={...a.coin,ap:{op:'+',per:1,n:3}};
    runEffects(S,{stat,ev:e=>S.log.push(e)},'A2',0,['activated'],{src:'A2'});
    return {ok:supported(r,'M'),ap:[a,b,x,y,z].map(u=>stat(u,'ap')),hp:[a,b,x,y,z].map(u=>stat(u,'hp')),dmg:[a,b,x,y,z].map(u=>u.dmg)};
  };
  const a=run('','all_allies','modify_stats','ap=+(각 유닛의 보유 코인 수)','n_turns:1');
  eq('83 유효 코인 수 및 대상', [a.ok,a.ap],[true,[5,2,2,2,2]]);
  const b=run('','all_allies','modify_stats','ap=+(각 대상의 필드 슬롯 번호)','n_turns:1');
  eq('83 빈 슬롯 포함 번호',[b.ok,b.ap],[true,[3,6,2,2,2]]);
  const f=run('','all_enemies','set_stats','ap=각 대상의 필드 슬롯 번호','n_turns:1');
  eq('83 슬롯 번호 대입',[f.ok,f.ap],[true,[2,2,1,3,4]]);
  const c=run('대상별 코인 수≤2','all_enemies','modify_stats','hp=-3','n_turns:1');
  eq('83 코인 경계 및 적만',[c.ok,c.hp],[true,[12,12,9,12,9]]);
  const d=run('','both_sides','modify_stats','hp=-(아군·적군 필드 유닛 수 합);sides=아군·적군 필드 전체','n_turns:1');
  eq('83 양쪽 유닛 수',[d.ok,d.hp],[true,[7,7,7,7,7]]);
  const e=run('','all_enemies','deal_damage','damage=각 적군 유닛의 유지비와 코인 수의 차이;order=HP','instant');
  eq('83 유지비와 코인 차이',[e.ok,e.dmg],[true,[0,0,2,2,2]]);
}
// 묶음 84: 현재 능력치 곱셈, 고정 기호 및 숫자 비교 대상.
{
  const {runEffects,symOf}=await import('../effects.js');
  const run=(cond,target,op,value,dur,prepare)=>{
    const r=['activated',cond,target,op,value,dur,'TEST84',''];
    const S=setup();S.cards={...T,U:{...T.U,n:'가나',st:'3 / 2 / 9'},V:{...T.V,n:'다라',st:'6 / 2 / 10'},K:{...T.K,n:'마',st:'2 / 1 / 7'}};S.effects={A2:[r]};initCards(S.cards,S.effects);
    put(S,0,'U',0);put(S,0,'K',2);act(S,{t:'ready'});put(S,1,'V',0);put(S,1,'U',2);const P=S.players[0],Q=S.players[1],a=P.field[0],b=P.field[2],x=Q.field[0],y=Q.field[2];a.lv=2;b.lv=2;
    if(prepare)prepare(P,Q,a,b,x,y);
    runEffects(S,{stat,ev:e=>S.log.push(e),destroy:(p,u)=>{p.field[u.slot]=null;p.grave.push(u.card);}},'A2',0,['activated'],{src:'A2'});
    return {ok:supported(r,'M'),ap:[a,b,x,y].map(u=>stat(u,'ap')),hp:[a,b,x,y].map(u=>stat(u,'hp')),sym:[a,b,x,y].map(u=>symOf(u,'hp')),symAP:symOf(x,'ap'),alive:[Q.field[0]!==null,Q.field[2]!==null]};
  };
  const a=run('아이템 착용','all_allies','modify_stats','ap=×2','n_turns:1',(P,Q,a)=>{a.item=card('I');});
  eq('84 장비 착용 대상만 두 배',[a.ok,a.ap],[true,[6,2,6,3]]);
  const b=run('아군 필드 유닛 이름 글자 수=자신의 Lv','all_allies','modify_stats','ap=×2;hp=×2;filter=이름 글자 수와 레벨이 같은 유닛','n_turns:1');
  eq('84 이름 길이 일치 대상만 두 배',[b.ok,b.ap,b.hp],[true,[6,2,6,3],[18,7,10,9]]);
  const c=run('적군 필드 유닛 1','enemy_field_unit_1','set_stats','ap=★0','n_turns:1');
  eq('84 명시 고정값',[c.ok,c.ap,c.symAP],[true,[3,2,0,3],'★']);
  const d=run('아군 필드 유닛 Lv=아군 핸드 카드 수','all_allies','set_symbol','hp=★;filter=아군 핸드 카드 수와 레벨이 같은 유닛','n_turns:1',(P,Q,a,b)=>{P.hand=[card('L'),card('I'),null,null,null,null];b.lv=1;});
  eq('84 핸드 수와 대상 레벨',[d.ok,d.sym],[true,['★','','','']]);
  const e=run('적군 필드 유닛1 AP≤5','enemy_field_unit_1','destroy','','instant');
  eq('84 첫 유닛 조건 불충족 때 뒤 유닛 파괴 금지',[e.ok,e.alive],[true,[true,true]]);
  const f=run('적군 필드 유닛1 AP≤5','enemy_field_unit_1','destroy','','instant',(P,Q,a,b,x)=>{x.mods.push({s:'ap',d:-1,until:'turn'});});
  eq('84 첫 유닛 경계 포함',[f.ok,f.alive],[true,[false,true]]);
}
// 묶음 85: 진영별 자원 수량 비교 및 마주보는 슬롯 참조.
{
  const {runEffects}=await import('../effects.js');
  const run=(cond,target,op,value,dur,prepare)=>{
    const r=['activated',cond,target,op,value,dur,'TEST85',''];
    const S=setup();S.cards={...T,U:{...T.U,st:'3 / 2 / 12',eq:['마법']},V:{...T.V,st:'6 / 5 / 12'},K:{...T.K,st:'2 / 1 / 12',eq:['장비']}};S.effects={A2:[r]};initCards(S.cards,S.effects);
    put(S,0,'U',0);put(S,0,'K',2);act(S,{t:'ready'});put(S,1,'V',0);put(S,1,'U',1);put(S,1,'V',2);const P=S.players[0],Q=S.players[1],a=P.field[0],b=P.field[2],x=Q.field[0],y=Q.field[1],z=Q.field[2];
    x.lv=3;y.lv=4;z.lv=4;P.soul={a:{불:1},t:2};Q.soul={a:{불:2},t:5};
    if(prepare)prepare(P,Q,a,b,x,y,z);
    runEffects(S,{stat,ev:e=>S.log.push(e),destroy:(p,u)=>{p.field[u.slot]=null;p.grave.push(u.card);}},'A2',0,['activated'],{src:'A2'});
    return {ok:supported(r,'M'),ap:[a,b,x,y,z].map(u=>stat(u,'ap')),dmg:[a,b,x,y,z].map(u=>u.dmg),alive:[0,1,2].map(i=>Q.field[i]!==null)};
  };
  const a=run('대상=아군 필드 마법 능력 유닛과 같은 슬롯의 적군 유닛','all_enemies','set_stats','ap=0','n_turns:1');
  eq('85 같은 물리 슬롯 및 능력 조건',[a.ok,a.ap],[true,[3,2,0,3,6]]);
  const b=run('','all_allies','set_stats','ap=적군 필드 최고 AP','n_turns:1');
  eq('85 상대 최고 공격력 적용',[b.ok,b.ap],[true,[6,6,6,3,6]]);
  const b0=run('','all_allies','set_stats','ap=적군 필드 최고 AP','n_turns:1',(P,Q)=>Q.field.fill(null));
  eq('85 적 없으면 변화 없음',[b0.ok,b0.ap.slice(0,2)],[true,[3,2]]);
  const c=run('아군 필드 유닛 수=아군 남은 무소울 수','all_enemies','destroy','selection=적군 필드 최고 레벨 유닛1','instant');
  eq('85 무소울 비교와 최고 레벨 동률 앞쪽',[c.ok,c.alive],[true,[true,false,true]]);
  const c0=run('아군 필드 유닛 수=아군 남은 무소울 수','all_enemies','destroy','selection=적군 필드 최고 레벨 유닛1','instant',(P)=>P.soul.t=3);
  eq('85 조건 불충족',[c0.ok,c0.alive],[true,[true,true,true]]);
  const d=run('적군 필드 유닛 DP=적군 남은 소울 수','all_enemies','destroy','selection=DP와 적군 남은 소울 수가 같은 유닛 전체','instant');
  eq('85 적 총 소울 수와 대상 DP',[d.ok,d.alive],[true,[false,true,false]]);
  const e=run('','all_enemies','deal_damage','damage=abs(대응 아군 유닛 DP-적군 유닛 DP);matching=마주보는 슬롯;order=HP','instant');
  eq('85 대응 유닛만 피해 및 절댓값(n번째 유닛끼리, 12-25 원작)',[e.ok,e.dmg],[true,[0,0,3,2,0]]);
}
// 묶음 86: 능력 보유 및 수량 조건, 알려진 상태의 중복 수치.
{
  const {runEffects}=await import('../effects.js');
  const run=(cond,target,op,value,dur,prepare)=>{
    const r=['activated',cond,target,op,value,dur,'TEST86',''];
    const S=setup();S.cards={...T,U:{...T.U,st:'2 / 2 / 12',eq:['장비'],sk:'일반공격'},V:{...T.V,st:'3 / 2 / 12',eq:['마법'],sk:'일반공격'},K:{...T.K,st:'1 / 1 / 12',eq:['마법'],sk:'광분공격'}};S.effects={A2:[r],K:[['on_attack','','self','add_bonus_damage','damage=+1','this_attack','TEST86S','']]};initCards(S.cards,S.effects);
    put(S,0,'U',0);put(S,0,'V',1);act(S,{t:'ready'});put(S,1,'U',0);put(S,1,'V',1);put(S,1,'K',2);
    const P=S.players[0],Q=S.players[1],a=P.field[0],b=P.field[1],x=Q.field[0],y=Q.field[1],z=Q.field[2];x.lv=1;y.lv=2;z.lv=2;
    P.hand=[card('U'),card('V'),null,null,null,null];
    if(prepare)prepare(S,P,Q,a,b,x,y,z);
    runEffects(S,{stat,ev:e=>S.log.push(e),destroy:(p,u)=>{p.field[u.slot]=null;p.grave.push(u.card);}},'A2',0,['activated'],{src:'A2'});
    return {ok:supported(r,'M'),alive:[0,1,2].map(i=>Q.field[i]!==null),ap:[a,b].map(u=>stat(u,'ap')),hp:[a,b,x,y,z].map(u=>stat(u,'hp')),st:[a,b,x,y,z].map(u=>u.st?.map(s=>s.name)||[]),gsk:[a,b].map(u=>u.gsk?.name||null),rate:[a,b].map(u=>u.mods.filter(m=>m.s==='rate').map(m=>m.d))};
  };
  const a=run('아군 장비능력 유닛 수 ≥ 1; 적 마법능력','enemy_field_unit_1','destroy','count=1','instant');
  eq('86 마법 능력 첫 대상만',[a.ok,a.alive],[true,[true,false,true]]);
  const a0=run('아군 장비능력 유닛 수 ≥ 1; 적 마법능력','enemy_field_unit_1','destroy','count=1','instant',(S,P)=>P.field[0]=null);
  eq('86 필요 능력 없으면 미발동',[a0.ok,a0.alive],[true,[true,true,true]]);
  const a2=run('아군 장비능력 유닛 수 ≥ 2','ally_field_unit_1','set_symbol','ap=★0','n_turns:1',(S)=>{S.cards.V.eq=['장비'];});
  eq('86 장비 능력 두 장 경계',[a2.ok,a2.ap],[true,[0,3]]);
  const b=run('적군 필드 유닛 전체','all_enemies','apply_status','status=하급중독;ap=-1;dp=-1;hp=-1','n_turns:3');
  eq('86 상태 중복 수치 적용 없음',[b.ok,b.st,b.hp],[true,[[],[],['하급중독'],['하급중독'],['하급중독']],[12,12,11,11,11]]);
  const c=run('아군 AP ≤ 아군 유닛 수','all_allies','grant_skill','skill=광분공격','n_turns:1');
  eq('86 유닛 수 경계 대상',[c.ok,c.gsk],[true,['광분공격',null]]);
  const d=run('','all_allies','modify_coin','coin_rate=+(적군 필드 유닛 AP+DP+HP 수치 합)','n_turns:1');
  eq('86 능력치 합계 퍼센트',[d.ok,d.rate],[true,[[0.47],[0.47]]]);
}
// 묶음 87: 전투 수식 및 각 대상의 소환 자원·유닛 순번 참조.
{
  const {runEffects,runSkills}=await import('../effects.js');
  const combat=(r,prep,item=false)=>{
    const S=setup();S.cards={...T,U:{...T.U,st:'3 / 2 / 12'},V:{...T.V,st:'4 / 5 / 12'},K:{...T.K,st:'2 / 5 / 12'}};S.effects=item?{I:[r]}:{U:[r]};initCards(S.cards,S.effects);
    put(S,0,'U',0);act(S,{t:'ready'});put(S,1,'V',0);put(S,1,'K',2);const u=S.players[0].field[0],x=S.players[1].field[0],y=S.players[1].field[2];if(item)u.item=card('I');if(prep)prep(u,x,y);
    const fx={ap0:new Map([[u,stat(u,'ap')]]),lost:new Map(),power:null,ignoreDp:false,foeSlot:x.slot};
    runSkills(S,{stat,ev:e=>S.log.push(e)},u,x,['on_attack'],'pre',fx);
    return [supported(r,item?'I':'U'),fx.power,fx.ignoreDp,stat(x,'dp'),stat(y,'dp'),stat(y,'hp')];
  };
  const r1=['on_attack','AP ≥ 1','self','set_attack_power','AP+상대DP','this_attack','TEST87A',''];
  eq('87 공백 없는 기존 공격력 식',combat(r1),[true,8,true,5,5,12]);
  eq('87 장착 아이템의 공격 기술',combat(r1,null,true),[true,8,true,5,5,12]);
  eq('87 공격력 0일 때 장착 기술 미발동',combat(r1,u=>u.mods.push({s:'ap',d:-3,until:'turn'}),true),[true,null,false,5,5,12]);
  const r2=['on_attack','상대를 공격시','self','set_attack_power','attack_power=자신 AP+자신 DP×2','this_attack','TEST87B',''];
  eq('87 자기 DP 두 배 합산, 일반 방어 유지',combat(r2),[true,7,false,5,5,12]);
  eq('87 현재 자기 DP 사용',combat(r2,(u)=>u.mods.push({s:'dp',d:2,until:'turn'})),[true,11,false,5,5,12]);
  const r3=['on_attack','AP ≥ 1','next_enemy_field_unit','modify_stats','dp=-(자신 킬 수+1);hp=-(자신 킬 수+1)','n_turns:1','TEST87C',''];
  eq('87 0킬이어도 다음 유닛만 감소',combat(r3),[true,null,false,5,4,11]);
  eq('87 현재 킬 수 및 빈 슬롯 건너뛰기',combat(r3,(u)=>u.kills=2),[true,null,false,5,2,9]);
  const spell=(r,prep)=>{
    const S=setup();S.cards={...T,U:{...T.U,st:'2 / 2 / 12',cost:{a:{},t:1}},V:{...T.V,st:'3 / 2 / 12',cost:{a:{},t:2}},K:{...T.K,st:'1 / 1 / 12',cost:{a:{},t:1}}};S.effects={A2:[r]};initCards(S.cards,S.effects);
    put(S,0,'U',0);act(S,{t:'ready'});put(S,1,'U',0);put(S,1,'V',2);put(S,1,'K',3);const a=S.players[0].field[0],x=S.players[1].field[0],y=S.players[1].field[2],z=S.players[1].field[3];
    if(prep)prep(S,a,x,y,z);
    runEffects(S,{stat,ev:e=>S.log.push(e)},'A2',0,['activated'],{src:'A2'});
    return [supported(r,'M'),[a,x,y,z].map(u=>stat(u,'hp'))];
  };
  const r4=['activated','','all_enemies','modify_stats','hp=-(자신의 유소울 수)','n_turns:1','TEST87D',''];
  eq('87 각 대상의 7속성 유소울로 판정, NCS 제외(원작 12-31)',spell(r4,(S,a,x,y,z)=>{S.cards.U.cost={a:{불:1},t:3};S.cards.V.cost={a:{물:2,빛:1},t:4};S.cards.K.cost={a:{불:1},t:1};x.lv=3;x.upd=2;y.lv=4;y.upd=1;z.ncs=true;z.lv=1;z.upd=0;}),[true,[12,11,9,12]]);
  const r5=['activated','적 필드 홀수번째 유닛(1,3,5)','all_enemies','deal_damage','damage=현재 턴 수의 일의 자리 숫자;filter=적군 홀수번째 필드 유닛;order=HP','instant','TEST87E',''];
  eq('87 빈 슬롯 제외 홀수번째 유닛과 턴 끝자리',spell(r5,S=>S.turn=13),[true,[12,9,12,9]]);
  eq('87 턴 일의 자리 0',spell(r5,S=>S.turn=20),[true,[12,12,12,12]]);
}
// 묶음 88: 명시 기호 수치와 현재 능력치/피해량 산술.
{
  const {runEffects,runSkills}=await import('../effects.js');
  for(const [k,sym,n,expected] of [['AP','▲',5,5],['AP','▲',3,3],['DP','▼',3,3]]){
    const r=['passive','','equipped_unit','set_symbol',`symbol=${sym};filter=${k};amount=${n}`,'while_equipped','TEST88S',''];
    const S=setup();S.cards={...T,U:{...T.U,st:'2 / 6 / 12'}};S.effects={I:[r]};initCards(S.cards,S.effects);put(S,0,'U',0);const u=S.players[0].field[0];u.item=card('I');
    runEffects(S,{stat,ev:e=>S.log.push(e)},'I',0,['passive'],{unit:u,src:'I'});
    const key=k.toLowerCase();eq('88 기호 한계 '+sym+n,[supported(r,'I'),stat(u,key),symOf(u,key)],[true,expected,sym]);
    u.item=null;u.mods=u.mods.filter(m=>m.src!=='I');eq('88 장착 해제 '+sym+n,[stat(u,key),symOf(u,key)],[key==='ap'?2:6,'']);
  }
  const run=(r,prep,phase='pre')=>{
    const S=setup();S.cards={...T,U:{...T.U,st:'4 / 2 / 12'},V:{...T.V,st:'5 / 2 / 12'},K:{...T.K,st:'3 / 2 / 12'}};S.effects={U:[r]};initCards(S.cards,S.effects);
    put(S,0,'U',0);act(S,{t:'ready'});put(S,1,'V',0);put(S,1,'K',2);const u=S.players[0].field[0],x=S.players[1].field[0],y=S.players[1].field[2],fx={ap0:new Map([[u,4]]),lost:new Map(),hpDmg:0,foeSlot:0};
    if(prep)prep(u,x,y,fx);
    runSkills(S,{stat,ev:e=>S.log.push(e)},u,x,[r[0]],phase,fx);
    return [supported(r,'U'),stat(u,'ap'),stat(u,'hp'),stat(x,'ap'),stat(y,'ap')];
  };
  const r=['on_attack','AP3 이상','all_enemies','set_stats','ap=각 기존 수치÷2 올림','n_turns:1','TEST88A',''];
  eq('88 각 대상 현재 AP 절반, 자기 제외',run(r),[true,4,12,3,2]);
  const d=['on_defend','적군 유닛에게 공격받음','self','modify_stats','ap=+잃은 HP','this_attack','TEST88B',''];
  eq('88 피해량만큼 방어 후 상승',run(d,(u,x,y,fx)=>fx.hpDmg=3,'post'),[true,7,12,5,3]);
  eq('88 피해량 0',run(d,null,'post'),[true,4,12,5,3]);
  const c=['on_attack','','self','modify_stats','hp=+(체력코인 수(최대3))','this_attack','TEST88C',''];
  eq('88 유효 HP 코인 상한',run(c,u=>u.coinEff={...u.coin,hp:{op:'+',per:1,n:5}}),[true,4,15,5,3]);
  eq('88 코인 없으면 0',run(c),[true,4,12,5,3]);
}
// 묶음 89: 핸드 객체의 영구 속성 비용 교체 및 소속 변경.
{
  const {runSkills}=await import('../effects.js');
  const r=['on_attack','AP≥1','ally_hand_all','convert_soul','from=무소울;to=자신의 속성 유소울;count=1','permanent','TEST89A',''];
  const S=setup();S.cards={...T,U:{...T.U,at:'불',st:'3 / 0 / 12',cost:{a:{불:1},t:3}},V:{...T.V,at:'물',cost:{a:{물:1},t:1}},K:{...T.K,at:'무',cost:{a:{},t:2}}};S.effects={U:[r]};initCards(S.cards,S.effects);
  S.players[0].soul={a:{불:8},t:20};put(S,0,'U',0);const P=S.players[0],u=P.field[0],a=card('U'),b=card('V'),c=card('K'),d=card('A2');
  b.costAdd=1;P.hand=[a,null,b,d,c,null];
  const fire=(ap=3)=>runSkills(S,{stat,ev:e=>S.log.push(e)},u,null,['on_attack'],'pre',{ap0:new Map([[u,ap]]),lost:new Map()});
  fire(0);eq('89 AP0 비용 불변',a.costOv,undefined);
  fire();eq('89 대상의 고유 속성 및 총량 보존',[a.costOv,b.costOv,c.costOv,d.costOv,b.costAdd],[{a:{불:2},t:3},{a:{물:2},t:2},undefined,undefined,undefined]);
  fire();fire();eq('89 반복 교체의 무소울 바닥',[a.costOv,b.costOv,P.hand[0]===a,P.hand[1]],[{a:{불:3},t:3},{a:{물:2},t:2},true,null]);
  eq('89 DB 원본 불변',[S.cards.U.cost,S.cards.V.cost],[{a:{불:1},t:3},{a:{물:1},t:1}]);eq('89 비용 교체 지원',supported(r,'U'),true);
  const r2=['on_attack','AP 1 이상','ally_hand_unit_one','change_affiliation','affiliation=시험소속','permanent','TEST89B',''];
  S.cards={...S.cards,K:{...S.cards.K,aff:'시험소속'}};S.effects={U:[r2,['on_attack','AP 1 이상','ally_hand_unit_one','modify_stats','ap=+1','permanent','TEST89B','']]};initCards(S.cards,S.effects);
  P.hand=[d,null,b,a,c,null];fire();
  eq('89 핸드 첫 유닛의 소속과 후속 증가',[d.affOv,b.affOv,b.hm,a.affOv],[undefined,'시험소속',[{s:'ap',d:1,perm:true}],undefined]);
  eq('89 소속 변경 지원',supported(r2,'U'),true);
}
// 묶음 90: 공격의 단계별 방어와 후속 유닛 물리 피해.
{
  const {runSkills}=await import('../effects.js');
  const run=(r,ap=6,kills=4)=>{
    const S=setup();S.cards={...T,U:{...T.U,st:'6 / 2 / 12'},V:{...T.V,st:'3 / 2 / 12'},K:{...T.K,st:'2 / 2 / 12'}};S.effects={U:[r]};initCards(S.cards,S.effects);
    put(S,0,'U',0);act(S,{t:'ready'});put(S,1,'V',0);put(S,1,'K',2);
    const u=S.players[0].field[0],x=S.players[1].field[0],y=S.players[1].field[2],fx={ap0:new Map([[u,ap]]),lost:new Map(),foeSlot:0};
    u.kills=kills;u.mods.push({s:'ap',d:ap-6,until:'turn'});
    runSkills(S,{stat,ev:e=>S.log.push(e)},u,x,[r[0]],null,fx);
    return [supported(r,'U'),!!fx.staged,stat(x,'hp'),stat(y,'dp'),stat(y,'hp')];
  };
  const a=['on_attack','AP 1 이상','opponent','deal_damage','방체 단계별 피해','instant','TEST90A',''];
  eq('90 일반 공격 대신 단계별 공격',run(a),[true,true,12,2,12]);
  eq('90 AP0 단계별 공격 불가',run(a,0),[true,false,12,2,12]);
  const b=['on_destroy','자신 파괴시','next_enemy_field_unit','deal_damage','자신 AP만큼 물리데미지','instant','TEST90B',''];
  eq('90 파괴시 다음 적 유닛 물리 피해',run(b),[true,false,12,2,8]);
  const c=['on_attack','AP 1이상','next_enemy_field_unit','deal_damage','자신 KILL 수만큼 물리데미지','instant','TEST90C',''];
  eq('90 현재 킬 수 피해, 빈 슬롯 제외',run(c),[true,false,12,2,10]);
  eq('90 킬 수 0 피해 없음',run(c,6,0),[true,false,12,2,12]);
}
// 묶음 91: 파괴시 소각장 위쪽 유닛을 실제 핸드 빈칸으로 이동.
{
  const {runSkills}=await import('../effects.js');
  const r=['on_destroy','최대 2개; 아군 핸드 빈공간 있음','ally_discard_pile','move_card','소각장 맨 위 유닛 최대 2장을 아군 핸드 빈공간','instant','TEST91',''];
  const S=setup();S.effects={U:[r]};initCards(S.cards,S.effects);put(S,0,'U',0);
  const P=S.players[0],u=P.field[0],a=card('U'),b=card('V'),m=card('A2'),i=card('I'),f=card('K');
  P.field[0]=null;P.grave=[a,b,m,u.card,i];P.hand=[f,null,f,null,f,f];
  const fire=()=>runSkills(S,{stat,ev:e=>S.log.push(e)},u,null,['on_destroy'],null,{ap0:new Map(),lost:new Map()});
  fire();eq('91 위쪽 유닛 두 개 및 빈 슬롯만 사용',[supported(r,'U'),P.hand[1]===u.card,P.hand[3]===b,P.grave.map(x=>x.id)],[true,true,true,[a.id,m.id,i.id]]);
  fire();eq('91 핸드 가득 차면 불발',P.grave.map(x=>x.id),[a.id,m.id,i.id]);
  P.hand[2]=null;fire();eq('91 빈칸 1개면 1개만 이동',[P.hand[2]===a,P.grave.map(x=>x.id)],[true,[m.id,i.id]]);
  P.hand[4]=null;fire();eq('91 유닛 없는 소각장 불발',[P.hand[4],P.grave.map(x=>x.id)],[null,[m.id,i.id]]);
}
// 묶음 92: 상태 만료에 따른 장착, 아이템 효과의 중복 방지.
{
  const {runEffects,statusTick}=await import('../effects.js');
  const a=['on_summon','','self','apply_status','status=시험','n_turns:3','TEST92',''];
  const b=['on_status_end','시험 상태 해제','self','equip_card','칼 (○; AP+1/DP0/HP+2)','instant','TEST92',''];
  const c=['passive','칼 장착','equipped_unit','modify_stats','ap=+1;hp=+2','while_equipped','TEST92',''];
  const d=['passive','','equipped_unit','modify_stats','ap=+1;hp=+2','while_equipped','TEST92I',''];
  const S=setup();S.cards={...T};S.effects={U:[a,b,c],I:[d]};initCards(S.cards,S.effects);
  const H={stat,ev:e=>S.log.push(e),equip:(u,id)=>{u.item=card(id);runEffects(S,H,id,u.owner,['passive'],{unit:u,src:id});}};
  put(S,0,'U',0);const u=S.players[0].field[0];
  eq('92 장착 명세 검증',supported(b,'U'),true);
  eq('92 소환 후 남은 상태와 미장착',[u.st[0]?.left,!!u.item],[2,false]);
  statusTick(S,H);statusTick(S,H);eq('92 세 턴 동안 미장착',[u.st[0]?.left,!!u.item],[0,false]);
  statusTick(S,H);synergy(S,H);eq('92 만료 한 번 장착, 중복 없이 수치 적용',[u.st.length,u.item?.id,stat(u,'ap'),stat(u,'hp')],[0,'I',2,11]);
  statusTick(S,H);synergy(S,H);eq('92 다음 턴 중복 없음',[stat(u,'ap'),stat(u,'hp')],[2,11]);
  eq('92 다른 명세 지원하지 않음',supported([...b.slice(0,4),'칼 (○; AP+9/DP0/HP+2)',...b.slice(5)],'U'),'value');
  eq('92 상태 미지원 로그 없음',S.log.filter(e=>e.e==='skip'&&e.eff==='TEST92').length,0);
}
// 묶음 93: 상태 코인 확률의 중복되지 않는 적용.
{
  const {runEffects,statusTick}=await import('../effects.js');
  for(const [name,n] of [['하급행운',20],['하급저주',-20]]){
    const a=['on_summon','핸드에서 필드로 직접 소환','self','apply_status','status='+name,'n_turns:2','TEST93',''];
    const b=['passive',name+' 상태 보유','self','modify_coin','coin_rate='+(n>0?'+':'')+n+'%','n_turns:2','TEST93',''];
    const S=setup();S.effects={U:[a,b]};initCards(S.cards,S.effects);put(S,0,'U',0);
    const u=S.players[0].field[0],H={stat,ev:e=>S.log.push(e)};
    synergy(S,H);eq('93 직접 소환 '+name,[supported(b,'U'),u.st[0]?.left,u.mods.filter(m=>m.s==='rate').map(m=>m.d),u.aura.rate],[true,1,[n/100],0]);
    u.mods=[];statusTick(S,H);eq('93 두 번째 턴 '+name,u.mods.filter(m=>m.s==='rate').map(m=>m.d),[n/100]);
    u.mods=[];statusTick(S,H);eq('93 만료 '+name,[u.st.length,u.mods.length],[0,0]);
    runEffects(S,H,'U',0,['on_summon'],{self:u,unit:u,fromHand:false});eq('93 효과 소환 제외 '+name,u.st.length,0);
    eq('93 수치 불일치 비지원 '+name,supported([...b.slice(0,4),'coin_rate=+99%',...b.slice(5)],'U'),'duration');
  }
}
// 묶음 94: 3턴 상태, 아군 필드와 핸드의 동일 소속 수.
{
  const {statusTick,giveStatus}=await import('../effects.js');
  const r=['on_status_start','클랜 상태','self','modify_stats','동일 소속 유닛 수별 공방체 단계 증가(1~10)','while_on_field','TEST94',''];
  const S=setup();S.cards={...T,U:{...T.U,aff:'A'},V:{...T.V,aff:'A'},K:{...T.K,aff:'B'},I:{...T.I,aff:'A'}};S.effects={U:[r]};initCards(S.cards,S.effects);
  put(S,0,'U',0);put(S,0,'V',1);const P=S.players[0],u=P.field[0],H={stat,ev:e=>S.log.push(e)};
  P.hand=[card('V'),card('K'),card('I'),null,null,null];giveStatus(S,H,u,'클랜',3,'U','TEST94');
  eq('94 자신·아군 필드·핸드 유닛만 세기',[supported(r,'U'),stat(u,'ap'),stat(u,'dp'),stat(u,'hp')],[true,2,1,10]);
  u.mods=[];P.hand[1].affOv='A';P.hand[3]=card('V');statusTick(S,H);eq('94 현재 소속 변경 반영',[stat(u,'ap'),stat(u,'dp'),stat(u,'hp')],[3,1,11]);
  u.mods=[];P.hand=Array(6).fill(null);P.field[1]=null;statusTick(S,H);eq('94 남은 자신 한 장',[stat(u,'ap'),stat(u,'dp'),stat(u,'hp')],[2,0,9]);
  u.mods=[];statusTick(S,H);eq('94 상태 만료',[stat(u,'ap'),stat(u,'dp'),stat(u,'hp'),u.st.length],[1,0,9,0]);
  P.hand=Array.from({length:6},()=>card('V'));for(let j=1;j<5;j++)P.field[j]={...u,card:card('V'),slot:j};giveStatus(S,H,u,'클랜',3,'U','TEST94');eq('94 열 장 상한',[stat(u,'ap'),stat(u,'dp'),stat(u,'hp')],[5,3,12]);
}
// 묶음 95: 처치시 장착 및 마법 카드 생성.
{
  const {runSkills}=await import('../effects.js');
  const a=['on_kill','적 1 파괴','self','equip_card','칼(아이템)','instant','TEST95A',''];
  const b=['on_kill','적 1 파괴; 대상 아이템 미착용','enemy_field_unit_1','equip_card','칼','instant','TEST95B',''];
  const c=['on_kill','적 1 파괴','last_ally_field_unit','create_card','공2; 행동불능','instant','TEST95C',''];
  const S=setup();S.effects={U:[a,b,c]};initCards(S.cards,S.effects);
  put(S,0,'U',0);put(S,0,'V',2);act(S,{t:'ready'});put(S,1,'V',0);put(S,1,'V',1);put(S,1,'V',2);put(S,1,'V',3);
  const P=S.players[0],Q=S.players[1],u=P.field[0];Q.field[0].acted=true;Q.field[1].item=card('I');
  const H={stat,ev:e=>S.log.push(e),equip:(x,id)=>{x.item=card(id);}};
  const fire=()=>runSkills(S,H,u,null,['on_kill'],null,{ap0:new Map(),lost:new Map()});
  fire();eq('95 세 효과 지원',[a,b,c].map(r=>supported(r,'U')),[true,true,true]);
  eq('95 자기 장착 및 첫 행동가능 미착용 적',[u.item?.id,Q.field[0].item,Q.field[2].item?.id,Q.field[3].item],[ 'I',null,'I',null]);
  eq('95 맨 뒤 마법은 행동불능 및 빈 슬롯 유지',[P.field[1],P.field[3]?.card.id,P.field[3]?.acted],[null,'A2',true]);
  fire();eq('95 다음 적 선택 및 마지막 위치',[Q.field[3].item?.id,P.field[4]?.card.id],['I','A2']);
  while(P.field.findLastIndex(Boolean)<P.field.length-1)fire();
  const n=P.field.filter(Boolean).length;fire();eq('95 맨 뒤 빈칸 없으면 불발',P.field.filter(Boolean).length,n);
}
// 묶음 96: 공격력 합산은 공격 전, 자기 소멸은 공격 후; 양 진영에 기술 부여.
{
  const {runSkills}=await import('../effects.js');
  const a=['on_attack','','self','set_attack_power','AP+DP+HP 합계','this_attack','TEST96A','P'];
  const b=['on_attack','','self','destroy','자신;mode=소멸','instant','TEST96A','P'];
  const r=['on_destroy','대상 레벨<=자신 레벨','all_allies','grant_skill','skill=자폭공격;filter=양측 필드 대상','n_turns:1','TEST96B',''];
  const S=setup();S.cards={...T,U:{...T.U,lv:2},K:{...T.K,lv:3},Z:{...T.U,n:'시험폭발',sk:'자폭공격',st:'1 / 2 / ★9'}};S.effects={U:[r],Z:[a,b]};initCards(S.cards,S.effects);
  put(S,0,'U',0);put(S,0,'Z',1);act(S,{t:'ready'});put(S,1,'V',0);put(S,1,'K',1);
  const P=S.players[0],Q=S.players[1],u=P.field[0],z=P.field[1],x=Q.field[0],y=Q.field[1];P.field[0]=null;
  const H={stat,ev:e=>S.log.push(e),destroy:(p,t,why)=>{p.field[t.slot]=null;p.grave.push(t.card);S.log.push({e:'testDestroy',why});}};
  runSkills(S,H,u,x,['on_destroy'],null,{ap0:new Map(),lost:new Map()});
  eq('96 양측 낮은 레벨 유닛에 기술',[supported(r,'U'),z.gsk?.name,x.gsk?.name,y.gsk?.name],[true,'자폭공격','자폭공격',undefined]);
  const fx={ap0:new Map([[z,1]]),lost:new Map(),power:null,ignoreDp:false};
  runSkills(S,H,z,x,['on_attack'],'pre',fx);eq('96 공격 전 합산, 아직 살아 있음(12-25 원작: AP에 DP+HP를 더하고 상대 DP를 뺌)',[supported(a,'U'),supported(b,'U'),fx.res.t.hp,P.field[1]===z],[true,true,['-',12-stat(x,'dp')],true]);
  fx.last();eq('96 공격 후 자신 파괴(01-02 원작: 상대의 파괴시 효과까지 끝난 뒤)',P.field[1]===z,false);
}
// 묶음 97: 그룹별 이름 수, 핸드 장착계열 수, 상태 중복 및 소속 방어.
{
  const {runEffects,runSkills}=await import('../effects.js');
  const a=['activated','아군 필드 유닛 이름 첫 글자가 같은 유닛 존재','all_allies','modify_stats','ap=+N;dp=+N;hp=+N;N=이름 첫 글자가 같은 아군 필드 유닛 수','n_turns:1','TEST97A',''];
  const b=['activated','증가량=아군 핸드 마법 능력 유닛 수','all_enemies','modify_stats','dp=+(아군 핸드 마법 능력 유닛 수)','n_turns:1','TEST97B',''];
  const c=['activated','감소량=각 적군 유닛의 증가 후 DP','all_enemies','modify_stats','hp=-(각 대상 DP)','n_turns:1','TEST97B',''];
  const d=['activated','아군 필드 유닛 전체','all_allies','apply_status','status=하급행운;coin_rate=+20%','n_turns:4','TEST97D',''];
  const e=['on_defend','공격 유닛 소속이 있으면 피해 1 감소; 크룩스교국 소속이면 피해 2 감소','self','reduce_damage_taken','소속 존재=1; 크룩스교국=2','this_attack','TEST97E',''];
  const S=setup();S.cards={...T,U:{...T.U,n:'가나',eq:['마법'],st:'1 / 2 / 12'},V:{...T.V,n:'가다',eq:['장비'],st:'1 / 3 / 12'},K:{...T.K,n:'나가',st:'1 / 1 / 12'}};S.effects={A2:[a],A3:[b,c],D2:[d],U:[e]};initCards(S.cards,S.effects);
  put(S,0,'U',0);put(S,0,'V',1);put(S,0,'K',2);act(S,{t:'ready'});put(S,1,'U',0);put(S,1,'V',1);
  const P=S.players[0],Q=S.players[1],H={stat,ev:x=>S.log.push(x)},u=P.field[0],v=P.field[1],k=P.field[2],x=Q.field[0],y=Q.field[1];
  const fire=id=>runEffects(S,H,id,0,['activated'],{src:id});
  fire('A2');eq('97 이름 첫 글자 그룹만 강화',[u,v,k].map(t=>[stat(t,'ap'),stat(t,'dp'),stat(t,'hp')]),[[3,4,14],[3,5,14],[1,1,12]]);
  P.hand=[card('U'),card('U'),card('V'),card('A2'),null,null];fire('A3');eq('97 핸드 능력 수 및 증가 후 DP',[x,y].map(t=>[stat(t,'dp'),stat(t,'hp')]),[[4,8],[5,7]]);
  fire('D2');eq('97 상태 확률 한 번만 적용',[u.st[0]?.left,u.mods.filter(m=>m.s==='rate').map(m=>m.d)],[3,[0.2]]);
  const defend=aff=>{x.affOv=aff;const fx={ap0:new Map(),lost:new Map(),reduce:0};runSkills(S,H,u,x,['on_defend'],'pre',fx);return fx.reduce;};
  eq('97 소속 방어 분기',['없음','다른소속','크룩스교국'].map(defend),[0,1,2]);
  eq('97 지원 확인',[a,b,c,d].map(r=>supported(r,'M')).concat(supported(e,'U')),[true,true,true,true,true]);
}
// 묶음 98: 파괴된 유닛의 속성으로 양측 첫 비아이템 핸드를 교체.
{
  const {runSkills}=await import('../effects.js');
  const r=['on_destroy','아이템이 아닌 핸드카드; 파괴된 유닛 속성','both_sides','transform_card','핸드 카드 1을 속성별 지정 아이템으로 교체','instant','TEST98',''];
  const names=['속임수의반지','트리플스피어','지혜의투구','플로라의반지','유리가면','대지의건틀렛','영광의망토'];
  const S=setup();S.cards={...T,U:{...T.U,at:'불'},...Object.fromEntries(names.map((n,i)=>['J'+i,{...T.I,n}]))};S.effects={U:[r]};initCards(S.cards,S.effects);put(S,0,'U',0);
  const P=S.players[0],Q=S.players[1],u=P.field[0],a=card('V'),b=card('A2'),x=card('I'),y=card('I');
  P.hand=[x,null,a,card('K'),null,null];Q.hand=[null,y,b,card('L'),null,null];a.costAdd=3;a.hm=[{s:'ap',d:2}];
  const fire=()=>runSkills(S,{stat,ev:e=>S.log.push(e)},u,null,['on_destroy'],null,{ap0:new Map(),lost:new Map()});
  fire();eq('98 양측 첫 비아이템 슬롯만 교체',[supported(r,'U'),P.hand[0]===x,P.hand[1],P.hand[2].id,P.hand[2].k,P.hand[2].costAdd,P.hand[2].hm,Q.hand[2].id,Q.hand[3].id],[true,true,null,'J1',a.k,undefined,undefined,'J1','L']);
  S.cards.U.at='물';fire();eq('98 다른 속성, 아이템 건너뜀',[P.hand[3].id,Q.hand[3].id],['J2','J2']);
  S.cards.U.at='빛';fire();eq('98 비아이템 없는 핸드 불발',[P.hand[2].id,Q.hand[2].id],['J1','J1']);
  P.hand[5]=card('V');S.cards.U.at='무';fire();eq('98 무속성은 매핑 없음',P.hand[5].id,'V');
}
// 묶음 99: 파괴된 카드명 및 랭크에 대응한 다음 유닛 교체.
{
  const {runSkills}=await import('../effects.js');
  const r=['on_destroy','','next_ally_field_unit','transform_card','속성/카드명별 지정 유닛으로 교체','instant','TEST99',''];
  const names=['에스메랄다','룬블레이더','미스트레이디','페어리퀸','스니크솔져','코론','살리만'];
  const S=setup();S.cards={...T,U:{...T.U,n:'폭염장군',rk:'A'},...Object.fromEntries(names.map((n,i)=>['Y'+i,{...T.V,n}]))};S.effects={U:[r]};initCards(S.cards,S.effects);put(S,0,'U',0);put(S,0,'V',2);put(S,0,'V',3);
  const P=S.players[0],u=P.field[0],x=P.field[2],y=P.field[3],calls=[];P.field[0]=null;
  const H={stat,ev:e=>S.log.push(e),transform:(t,id)=>{calls.push([t.slot,id]);P.field[t.slot]={...t,card:card(id)};}};
  const fire=()=>runSkills(S,H,u,null,['on_destroy'],null,{ap0:new Map(),lost:new Map()});
  x.acted=true;fire();eq('99 다음 유닛 행동불능이면 건너뜀(12-24 사용자)',calls,[[3,'Y1']]);
  x.acted=false;fire();eq('99 빈 슬롯 지나 지정 카드로 교체',[supported(r,'U'),calls,P.field[1],P.field[2].card.id,P.field[3]===y],[true,[[3,'Y1'],[2,'Y1']],null,'Y1',false]);
  S.cards.U.n='북해의병사';fire();eq('99 카드명별 매핑',calls.at(-1),[2,'Y2']);
  S.cards.U.rk='B';fire();eq('99 해당 랭크 아니면 불발',calls.length,3);
}
// 묶음 100: 마법 대상 구별, 현재 수량 및 소각장 이동.
{
  const {runEffects}=await import('../effects.js');
  const rs=[
    ['activated','','all_allies','apply_status','status=행동불능;target=아군 필드 마법 카드','n_turns:1','TEST100A',''],
    ['activated','','both_sides','destroy','targets=아군 필드 유닛1;적 필드 마법1;mode=소멸','instant','TEST100B',''],
    ['activated','적군 유닛 Lv=아군 LP 또는 적군 LP','all_enemies','destroy','selection=레벨이 아군 또는 적군 LP와 같은 적군 필드 유닛 전체','instant','TEST100C',''],
    ['activated','피해량=적군 유닛 수','all_enemies','deal_damage','damage=적군 필드 유닛 수;target_condition=적군 장비 또는 마법 종류 유닛 각각','instant','TEST100D',''],
    ['activated','','all_enemies','deal_damage','damage=아군 최고 레벨 야수1 AP-(아군 필드 유닛 수+적군 필드 유닛 수);order=DP→HP','instant','TEST100E','']
  ];
  const run=(i,prep)=>{
    const S=setup();S.cards={...T,U:{...T.U,eq:['야수'],lv:3,st:'10 / 2 / 12'},V:{...T.V,eq:['장비'],lv:2,st:'2 / 2 / 12'},K:{...T.K,eq:['마법'],lv:1,st:'1 / 2 / ★12'}};S.effects={A3:[rs[i]]};initCards(S.cards,S.effects);
    put(S,0,'U',0);put(S,0,'A2',2);act(S,{t:'ready'});put(S,1,'V',0);put(S,1,'U',1);put(S,1,'K',2);put(S,1,'D2',3);
    const P=S.players[0],Q=S.players[1];if(prep)prep(P,Q);const H={stat,ev:e=>S.log.push(e),destroy:(p,u,why)=>{p.field[u.slot]=null;p.grave.push(u.card);}};
    runEffects(S,H,'A3',0,['activated'],{src:'A3'});return [supported(rs[i],'M'),P,Q];
  };
  let [ok,P,Q]=run(0);eq('100 아군 마법만 행동불능',[ok,P.field[0].acted,P.field[2].acted,Q.field[3].acted],[true,false,true,false]);
  [ok,P,Q]=run(1);eq('100 지정 카드만 소멸',[ok,P.field[0],P.grave.at(-1).id,Q.field[3],Q.grave.at(-1).id,Q.field[0].card.id],[true,null,'U',null,'D2','V']);
  [ok,P,Q]=run(2,(p,q)=>{p.lp=2;q.lp=1;});eq('100 레벨이 LP와 같아도 보호 HP 유지',[ok,Q.field[0],Q.field[1].card.id,Q.field[2].card.id],[true,null,'U','K']);
  [ok,P,Q]=run(3);eq('100 장비/마법 유닛에만 HP 피해 및 보호 HP',[ok,...Q.field.slice(0,3).map(t=>stat(t,'hp'))],[true,9,12,12]);
  [ok,P,Q]=run(4);eq('100 최고 레벨 야수 AP에서 양측 수 차감 후 단계별 피해',[ok,...Q.field.slice(0,3).map(t=>[stat(t,'dp'),stat(t,'hp')])],[true,[0,8],[0,8],[0,12]]);
}
// 묶음 101: 인첸트 페이즈 상태가 정확히 해당 슬롯의 맨 위만 제거.
{
  const {enchantStateStart,statusTick}=await import('../effects.js');
  const a=['on_summon','필드 소환','self','apply_status','status=결계해제','n_turns:3','TEST101',''];
  const b=['on_enchant','결계해제상태 보유; 인첸트카드 발동 페이즈','slot_enchant','destroy','슬롯 맨 위 인첸트카드 1','instant','TEST101',''];
  const S=setup();S.effects={U:[a,b]};initCards(S.cards,S.effects);put(S,0,'U',1);put(S,0,'V',2);const P=S.players[0],Q=S.players[1],H={stat,ev:e=>S.log.push(e)};
  const low={card:card('E2'),owner:0,keep:3,ok:true},top={card:card('E3'),owner:1,keep:3,ok:true},other={card:card('E2'),owner:0,keep:3,ok:true};
  P.ench[1]=[low,top];P.ench[2]=[other];enchantStateStart(S,H);
  eq('101 정확한 슬롯 맨 위만 실제 소유자 소각장',[supported(b,'U'),P.ench[1][0]===low,P.ench[1].length,P.ench[2][0]===other,Q.grave.at(-1)===top.card],[true,true,1,true,true]);
  statusTick(S,H);statusTick(S,H);statusTick(S,H);enchantStateStart(S,H);eq('101 만료 후 미제거',P.ench[1].length,1);
  const B=setup();B.effects={U:[a,b]};initCards(B.cards,B.effects);put(B,0,'U',1);B.players[0].ench[1]=[{card:card('E2'),owner:0,keep:3,ok:true},{card:card('E3'),owner:0,keep:3,ok:true}];
  act(B,{t:'ready'});act(B,{t:'ready'});
  const logs=B.log.filter(e=>e.e==='disenchant'||e.e==='enchant');eq('101 실제 페이즈에서 먼저 제거 후 아래 발동',logs.map(e=>[e.e,e.id]),[['disenchant','E3'],['enchant','E2']]);
}
// 묶음 102: 파괴시 다른 유닛 피해, 이름 비교 회수, 레벨 비교 복제.
{
  const {runSkills}=await import('../effects.js');
  const a=['on_destroy','자신을 파괴한 유닛 제외; 듀얼 아닌 아군 핸드 대지 지형 수','all_enemies','deal_damage','damage=듀얼이 아닌 아군 핸드 대지 지형 수;type=physical','instant','TEST102A',''];
  const b=['on_destroy','자신과 이름 수 동일; 전투 유닛 제외','enemy_hand_card_one','move_card','적 필드 유닛 1을 적 핸드 빈 공간으로 이동','instant','TEST102B',''];
  const c=['on_destroy','대상 상대 유닛 레벨 ≤ 자신 레벨','ally_field_unit_1','create_card','상대 핸드 유닛 1 복사','instant','TEST102C',''];
  const S=setup();S.cards={...T,U:{...T.U,n:'두 글',lv:2,st:'2 / 1 / 12'},V:{...T.V,n:'두자',lv:3,st:'1 / 1 / 12'},K:{...T.K,n:'한자',lv:1,st:'1 / 1 / 12'},L:{...T.L,at:'대지',prod:{a:{대지:1},t:1}},LD:{...T.L,at:'대지',prod:{a:{대지:1,물:1},t:2}}};S.effects={U:[a,b,c]};initCards(S.cards,S.effects);
  put(S,0,'U',0);put(S,0,'V',1);act(S,{t:'ready'});put(S,1,'V',0);put(S,1,'K',1);put(S,1,'V',2);
  const P=S.players[0],Q=S.players[1],u=P.field[0],x=Q.field[0],y=Q.field[1],z=Q.field[2];P.field[0]=null;y.item=card('I');
  P.hand=[card('L'),card('LD'),card('L'),null,null,null];const h=card('V');h.lvOv=1;Q.hand=[card('I'),null,card('V'),h,null,null];
  const H={stat,ev:e=>S.log.push(e),summon:(p,id,slot)=>{p.field[slot]={kind:'U',card:card(id),slot,owner:p.i};}};
  runSkills(S,H,u,x,['on_destroy'],null,{ap0:new Map(),lost:new Map()});
  eq('102 듀얼 제외 수량 및 전투 상대 제외',[stat(x,'hp'),stat(y,'hp'),stat(z,'hp')],[12,11,11]);
  eq('102 글자 수 비교 대상만 빈 핸드 슬롯으로 회수',[Q.field[1],Q.hand[1]?.id,Q.grave.at(-1)?.id,Q.field[0]===x],[null,'K','I',true]);
  eq('102 현재 핸드 레벨 비교 후 실제 복제 및 원본 유지',[P.field[2]?.card.id,Q.hand[3]===h,P.field[0],Q.hand[2]?.id],['K',true,null,'V']);
  eq('102 세 효과 지원',[a,b,c].map(r=>supported(r,'U')),[true,true,true]);
  S.effects={U:[c]};initCards(S.cards,S.effects);Q.hand[1]=null;
  runSkills(S,H,u,x,['on_destroy'],null,{ap0:new Map(),lost:new Map()});
  eq('102 높은 레벨 건너뛰고 현재 낮아진 레벨의 카드 복제',[P.field[3]?.card.id,Q.hand[3]===h],['V',true]);

}
// 묶음 103: 실제 DB 분류의 디스펠 마법만 무소울 비용 증가.
{
  const {runSkills}=await import('../effects.js');
  const {dispelMagic}=await import('../data/card-types.js');
  const [a,b]=[...dispelMagic];
  const r=['on_destroy','적 핸드 디스펠 타입 마법','enemy_hand_all','modify_upkeep','무소울=+2','instant','TEST103',''];
  const S=setup();S.cards={...T,[a]:{...T.A2,cost:{a:{불:1},t:1}},[b]:{...T.A2,cost:{a:{물:2},t:2}}};S.effects={U:[r]};initCards(S.cards,S.effects);put(S,0,'U',0);
  const P=S.players[0],Q=S.players[1],u=P.field[0],x=card(a),y=card(b),z=card('A2'),w=card('V');
  P.hand=[card(a),null,null,null,null,null];Q.hand=[x,null,y,z,w,null];y.costAdd=1;
  const fire=()=>runSkills(S,{stat,ev:e=>S.log.push(e)},u,null,['on_destroy'],null,{ap0:new Map(),lost:new Map()});
  fire();eq('103 실제 분류의 적 마법만 대상',[supported(r,'U'),x.costAdd,y.costAdd,z.costAdd,w.costAdd,P.hand[0].costAdd],[true,2,3,undefined,undefined,undefined]);
  fire();eq('103 반복 비용 누적 및 원래 속성 비용 보존',[x.costAdd,y.costAdd,S.cards[a].cost,S.cards[b].cost],[4,5,{a:{불:1},t:1},{a:{물:2},t:2}]);
  eq('103 데이터 분류 수',dispelMagic.size,103);
}
// 묶음 104: OR 상성과 킬 수에 따른 상태 장착.
{
  const {statusTick,runEffects}=await import('../effects.js');
  const a=['passive','상성아이템=칼 또는 상성유니트=유닛·막이','self','modify_stats','dp=+1','while_on_field','TEST104A',''];
  const b=['passive','상성카드=유닛','equipped_unit','modify_stats','dp=+1','while_equipped','TEST104I','',[['유닛','']]];
  const st=['on_summon','','self','apply_status','status=소드마스터','persistent','TEST104B',''];
  const r=['on_soul_cost','','self','equip_card','0킬 칼; 홀수 검2; 짝수 검3','while_equipped','TEST104B',''];
  const S=setup();S.cards={...T,J2:{...T.I,n:'검2'},J3:{...T.I,n:'검3'}};S.effects={U:[a,st,r],I:[b]};initCards(S.cards,S.effects);
  put(S,0,'U',0);put(S,0,'V',1);const P=S.players[0],u=P.field[0],v=P.field[1],calls=[];
  const H={stat,ev:e=>S.log.push(e),equip:(t,id)=>{calls.push(id);t.item=card(id);}};
  synergy(S,H);eq('104 같은 편 기존 유닛 상성',[supported(a,'U'),stat(u,'dp')],[true,1]);
  u.item=card('I');synergy(S,H);eq('104 아이템과 유닛 양쪽 상성 중복 없음',stat(u,'dp'),1);
  P.field[1]=null;synergy(S,H);eq('104 아이템 단독 상성',stat(u,'dp'),1);
  u.item=null;synergy(S,H);eq('104 양쪽 없으면 해제',stat(u,'dp'),0);
  eq('104 상태 장착 소환 당일 미발동',[supported(r,'U'),u.st[0]?.name,calls],[true,'소드마스터',[]]);
  runEffects(S,H,'U',0,['on_soul_cost'],{self:u,unit:u,tick:true});statusTick(S,H);
  u.kills=1;statusTick(S,H);u.kills=2;statusTick(S,H);
  eq('104 상태 코스트마다 0/홀/짝 장착',calls,['I','J2','J3']);
  u.st=[];statusTick(S,H);eq('104 상태 제거 후 불발',calls.length,3);
}
// 묶음 105: 원본 에피소드 필터, 유지비 우선 레벨 감소 및 원상복구.
{
  const {runSkills,upkeepOf}=await import('../effects.js');
  const {episodeOneToFifteen}=await import('../data/card-types.js');
  const r=['on_destroy','에피소드 1~15; 카드 레벨 최소 1','ally_hand_card_one','modify_level','level=-2;filter=유지비부터 감소','instant','TEST105',''];
  const id='U00001',S=setup();S.cards={...T,[id]:{...T.V,at:'불',lv:4,up:2,cost:{a:{불:2},t:4}}};S.effects={U:[r]};initCards(S.cards,S.effects);put(S,0,'U',0);
  const P=S.players[0],u=P.field[0],h=card(id);P.hand=[card('V'),null,h,null,null,null];
  const fire=()=>runSkills(S,{stat,ev:e=>S.log.push(e)},u,null,['on_destroy'],null,{ap0:new Map(),lost:new Map()});
  fire();eq('105 에피소드 및 유지비 우선 감소',[supported(r,'U'),episodeOneToFifteen(id),h.lvOv,h.episodeUp,h.costOv,P.hand[0].lvOv],[true,true,2,2,{a:{불:2},t:2},undefined]);
  fire();fire();eq('105 최소 레벨 1 및 이후 유소울 차감',[h.lvOv,h.episodeUp,h.costOv],[1,2,{a:{불:1},t:1}]);
  P.soul={a:{불:9},t:9};act(S,{t:'summon',h:2,slot:1});const v=P.field[1];eq('105 필드에 감소 레벨·유지비 반영',[v.lv,upkeepOf(S,v)],[1,0]);
  act(S,{t:'ready'});act(S,{t:'ready'});eq('105 다음 턴 원래 레벨·유지비',[v.lv,upkeepOf(S,v),v.card.episodeBack],[4,2,undefined]);
}
// 묶음 106: 명시된 카드 교체, 순번 강화, 핸드 이동과 후속 효과.
{
  const {runEffects}=await import('../effects.js');
  const a=['activated','야수능력','all_allies','modify_stats','ap=+(아군 야수 유닛 수);step=-1;order=필드 앞에서부터','n_turns:1','TEST106A',''];
  const b=['activated','적군 핸드 마법;무속성 마법 제외','enemy_hand_all','transform_card','암흑=라이프드레인;불=파이어월;물=눈보라;숲=함정;금속=백일몽;대지=모래지옥;빛=홀리힐;이벤트=마법눈덩이','permanent','TEST106B',''];
  const c=['activated','','all_allies','move_card','targets=아군 필드 유닛 전체;to=아군 핸드;order=왼쪽부터','instant','TEST106C',''];
  const c2=['activated','','ally_hand_all','modify_stats','ap=+1;hp=+1','hand_then_1turn','TEST106C',''];
  const d=['activated','킬 수가 있는 적군 필드 유닛 전체;각 증가량=자신의 킬 수 절반 올림','all_enemies','transform_card','card=순수한영혼;ap_bonus=ceil(자신의 킬 수/2)','instant','TEST106D',''];
  const e=['activated','','all_enemies','deal_damage','staged=적군 유닛1 HP;stat=HP;order=적군 맨 뒤부터','instant','TEST106E',''];
  const names=['라이프드레인','파이어월','눈보라','함정','백일몽','모래지옥','홀리힐','마법눈덩이'];
  const S=setup();S.cards={...T,U:{...T.U,eq:['야수'],st:'1 / 0 / 9'},V:{...T.V,eq:['야수'],st:'1 / 0 / 4'},K:{...T.K,st:'1 / 0 / 3'},A2:{...T.A2,at:'불'},A3:{...T.A3,at:'무'},PURE:{...T.U,n:'순수한영혼'},...Object.fromEntries(names.map((n,i)=>['Z'+i,{...T.A2,n}]))};S.effects={A2:[a],A3:[b],D2:[c,c2],Z0:[d],Z1:[e]};initCards(S.cards,S.effects);
  put(S,0,'U',0);put(S,0,'K',1);put(S,0,'V',3);act(S,{t:'ready'});put(S,1,'U',0);put(S,1,'V',1);put(S,1,'K',2);
  const P=S.players[0],Q=S.players[1],u=P.field[0],v=P.field[3],k=P.field[1],x=Q.field[0],y=Q.field[1],z=Q.field[2],H={stat,ev:t=>S.log.push(t),destroy:(p,t)=>{p.field[t.slot]=null;p.grave.push(t.card);},transform:(t,id)=>{Q.field[t.slot]={...t,card:card(id),mods:[],base:{ap:1,dp:0,hp:9}};}};
  const fire=id=>runEffects(S,H,id,0,['activated'],{src:id});
  fire('A2');eq('106 야수 순번 강화',[stat(u,'ap'),stat(k,'ap'),stat(v,'ap')],[3,1,2]);
  Q.hand=[card('A2'),card('A3'),card('V'),null,null,null];fire('A3');eq('106 속성 마법에만 교체',[Q.hand[0].id,Q.hand[1].id,Q.hand[2].id],['Z1','A3','V']);
  P.hand=[card('V'),null,card('I'),card('V'),card('V'),null];fire('D2');eq('106 실제 이동 두 장만 AP HP 증가',[P.field[0],P.field[1],P.field[3]===v,P.hand[1].hm?.length,P.hand[5].hm?.length,P.hand[0].hm],[null,null,true,2,2,undefined]);
  x.kills=3;y.kills=0;fire('Z0');eq('106 킬 보유 유닛만 교체 및 올림',[Q.field[0].card.id,stat(Q.field[0],'ap'),Q.field[1]===y],['PURE',3,true]);
  fire('Z1');eq('106 뒤부터 HP 순차 피해',[Q.field[2],Q.field[1],stat(Q.field[0],'hp')],[null,null,7]);
  eq('106 다섯 카드 지원',[a,b,c,c2,d,e].map(r=>supported(r,'M')),[true,true,true,true,true,true]);
}
// 묶음 107: 분배 피해, 카드 순서, 지형 교환 및 종족 버프.
{
  const {runEffects,runSkills}=await import('../effects.js');
  const a=['activated','','all_enemies','deal_damage','total=5;step=1;order=순차','instant','TEST107A',''];
  const b=['activated','','enemy_field_unit_1','move_card','일루젼 유닛 수 절반(올림)만큼 적 필드 카드를 순서대로 맨 뒤로 이동; 행동불능','instant','TEST107B',''];
  const c=['activated','','both_sides','apply_status','status=행동불능;count=상대 핸드 지형 수;targets=아군·적군 필드 유닛','n_turns:1','TEST107C',''];
  const d=['activated','아군 LP≠0;대상 지형 존재','both_sides','swap_card','ally=아군 백필드 물속성 지형1·2;enemy=적군 백필드 비물속성 지형1·2','instant','TEST107D',''];
  const d2=['activated','앞 단계 교환 실패','own_player','generate_soul','type=물;count=2;when=next_turn','instant','TEST107D',''];
  const e=['on_attack','AP≥1; 자신과 같은 종족; 자신 제외; 아군 핸드/필드 유닛','all_allies','modify_stats','ap=+1;hp=+1','n_turns:1','TEST107E',''];
  const S=setup();S.cards={...T,U:{...T.U,race:'일루젼',st:'2 / 0 / 12'},V:{...T.V,race:'일루젼',st:'2 / 0 / 12'},K:{...T.K,race:'기타',st:'2 / 0 / 12'},W:{...T.L,at:'물'},L:{...T.L,at:'불'}};S.effects={A2:[a],A3:[b],D2:[c],W:[d,d2],U:[e]};initCards(S.cards,S.effects);
  put(S,0,'U',0);put(S,0,'V',1);act(S,{t:'ready'});put(S,1,'U',0);put(S,1,'V',2);put(S,1,'K',3);put(S,1,'D2',4);
  const P=S.players[0],Q=S.players[1],u=P.field[0],v=P.field[1],x=Q.field[0],y=Q.field[2],z=Q.field[3],m=Q.field[4],H={stat,ev:t=>S.log.push(t)};
  const fire=id=>runEffects(S,H,id,0,['activated'],{src:id});
  fire('A2');eq('107 세 유닛 2,2,1 직접 피해',[stat(x,'hp'),stat(y,'hp'),stat(z,'hp')],[10,10,11]);
  fire('A3');eq('107 처음 카드 뒤로 이동 및 행동불능',[Q.field[0]===y,Q.field[1],Q.field[2]===z,Q.field[3]===m,Q.field[4]===x,x.acted],[true,null,true,true,true,true]);
  Q.hand=[card('L'),null,null,null,null,null];fire('D2');eq('107 상대 지형 한 장 기준 양쪽 첫 유닛',[u.acted,v.acted,y.acted,z.acted],[true,false,true,false]);
  P.lp=2;const a1=card('W'),a2=card('W'),b1=card('L'),b2=card('L');P.back=[a1,card('L'),a2];Q.back=[b1,card('W'),b2];
  fire('W');eq('107 선택된 지형 슬롯끼리 교환',[P.back[0]===b1,P.back[2]===b2,Q.back[0]===a1,Q.back[2]===a2],[true,true,true,true]);
  P.lp=0;P.nextSoul={a:{},t:0};fire('W');eq('107 실패시 다음 턴 물소울',[P.nextSoul.a.물,P.nextSoul.t],[2,2]);
  P.hand=[card('V'),card('K'),null,null,null,null];const run=ap=>runSkills(S,H,u,y,['on_attack'],'pre',{ap0:new Map([[u,ap]]),lost:new Map()});
  run(0);eq('107 AP0 미발동',P.hand[0].hm,undefined);run(2);eq('107 같은 종족 아군 필드 및 핸드만 강화',[stat(u,'ap'),stat(v,'ap'),P.hand[0].hm?.length,P.hand[1].hm],[2,3,2,undefined]);
  eq('107 지원 확인',[a,b,c,d].map(r=>supported(r,'M')).concat(supported(e,'U')),[true,true,true,true,true]);
}
// 묶음 108: 열사 상태 소울코스트마다 유소울에서 유지비 전환.
{
  const {giveStatus,statusTick,upkeepOf,runEffects}=await import('../effects.js');
  const r=['on_soul_cost','열사상태 보유','self','convert_soul','from=유소울;to=유지비;count=1','instant','TEST108',''];
  const m=['activated','','all_enemies','apply_status','status=열사;on_soul_cost=자신의 유소울 1개를 무소울로 교체','persistent','TEST108M',''];
  const S=setup();S.cards={...T,U:{...T.U,at:'불',lv:3,up:0,cost:{a:{불:3},t:3}}};S.effects={U:[r],A2:[m]};initCards(S.cards,S.effects);S.players[0].soul={a:{불:9},t:99};put(S,0,'U',0);
  const u=S.players[0].field[0],H={stat,ev:e=>S.log.push(e)};
  giveStatus(S,H,u,'열사',2,'U','TEST108');
  eq('108 즉시 미전환',[supported(r,'U'),supported(m,'M'),upkeepOf(S,u)],[true,true,0]);
  runEffects(S,H,'U',0,['on_soul_cost'],{self:u,tick:true});statusTick(S,H);
  eq('108 첫 코스트 전환',[upkeepOf(S,u),u.soulOv,u.lv],[1,{a:{불:2},t:3},3]);
  statusTick(S,H);eq('108 두 번째 코스트 종료',[upkeepOf(S,u),u.soulOv.a.불,u.st.length],[2,1,0]);
  statusTick(S,H);eq('108 종료 후 유지',upkeepOf(S,u),2);
  runEffects(S,H,'A2',1,['activated'],{src:'A2'});statusTick(S,H);statusTick(S,H);
  eq('108 마법 열사 및 유소울 0 하한',[upkeepOf(S,u),u.soulOv.a.불],[3,0]);
}
// 묶음 109: 무소울의 자속성 전환 및 응축.
{
  const {giveStatus,statusTick,upkeepOf,runSkills}=await import('../effects.js');
  const r=['on_kill','','all_allies','convert_soul','각 유닛 무소울 1을 자신 속성 유소울로; NCS는 유지비 먼저 변경','permanent','TEST109',''];
  const q=['on_soul_cost','응축상태 보유','equipped_unit','convert_soul','from=유지비;to=유소울;count=1','instant','TEST109I',''];
  const S=setup();S.cards={...T,U:{...T.U,at:'불',up:1,lv:3,cost:{a:{불:1},t:3}},V:{...T.V,at:'물',up:0,lv:2,cost:{a:{물:2},t:2}}};S.effects={U:[r],I:[q]};initCards(S.cards,S.effects);S.players[0].soul={a:{불:9,물:9},t:99};put(S,0,'U',0);put(S,0,'V',1);
  const [u,v]=S.players[0].field,H={stat,ev:e=>S.log.push(e)};v.ncs=true;
  const fire=()=>runSkills(S,H,u,null,['on_kill'],null,{ap0:new Map(),lost:new Map()});
  fire();eq('109 유지비 먼저 및 NCS 전환',[supported(r,'U'),supported(q,'I'),upkeepOf(S,u),u.soulOv,v.soulOv],[true,true,0,{a:{불:2},t:3},{a:{물:1},t:2}]);
  fire();fire();eq('109 무소울 부족 하한',[u.soulOv,v.soulOv,u.lv,v.lv],[{a:{불:3},t:3},{a:{물:2},t:2},3,2]);
  giveStatus(S,H,u,'열사',2,null,null);statusTick(S,H);statusTick(S,H);eq('109 열사로 2 유지비',upkeepOf(S,u),2);
  giveStatus(S,H,u,'응축',2,'I','TEST109I');eq('109 응축 즉시 미전환',upkeepOf(S,u),2);
  statusTick(S,H);statusTick(S,H);eq('109 두 번 응축',[upkeepOf(S,u),u.soulOv.a.불],[0,3]);
}
// 묶음 110: 피해량 산출 및 대상 제한.
{
  const {runEffects}=await import('../effects.js');
  const real=JSON.parse(fs.readFileSync(new URL('../data/effects.json',import.meta.url)));
  const ids=['M00637','M00915','M01019','M01307','M01728'];
  const S=setup();S.cards={...T,U:{...T.U,at:'숲',st:'5 / 0 / 7',sk:'특수'},V:{...T.V,at:'금속',st:'4 / 1 / 5',sk:'특수'},K:{...T.K,st:'1 / 1 / 1'},W:{...T.L,at:'물'},...Object.fromEntries(ids.map(id=>[id,T.A2]))};S.effects=Object.fromEntries(ids.map(id=>[id,real[id]]));initCards(S.cards,S.effects);
  put(S,0,'U',0);put(S,0,'U',2);act(S,{t:'ready'});put(S,1,'K',0);put(S,1,'V',1);put(S,1,'U',2);
  const P=S.players[0],Q=S.players[1],x=Q.field[0],y=Q.field[1],z=Q.field[2],H={stat,ev:e=>S.log.push(e),destroy:(p,u)=>{p.field[u.slot]=null;}};
  const fire=id=>runEffects(S,H,id,0,['activated'],{src:id});
  fire(ids[0]);eq('110 앞 적 HP로 다음 AP 감소',[stat(x,'ap'),stat(y,'ap'),stat(z,'ap')],[1,3,0]);
  P.field[0].mods.push({s:'ap',d:1});P.field[2].mods.push({s:'ap',d:1});fire(ids[1]);eq('110 숲 AP 합 단계 피해',[Q.field[0],Q.field[1],stat(z,'hp')],[null,null,7]);
  fire(ids[2]);eq('110 공체 합 절반 직접 피해',stat(z,'hp'),1);
  S.cards.W.at='불';P.back=[card('W'),card('W')];fire(ids[3]);S.cards.W.at='물';eq('110 불 지형 HP 피해(12-25 원작)',Q.field[2],null);
  put(S,1,'V',0);put(S,1,'K',1);P.hand=[card('V'),null,null,null,null,null];fire(ids[4]);eq('110 특수능력 1,2레벨 물리 피해',[stat(Q.field[0],'hp'),stat(Q.field[1],'hp')],[2,1]);
  eq('110 다섯 마법 지원',ids.map(id=>supported(real[id][0],'M')),[true,true,true,true,true]);
}
// 묶음 111: 능력치, 슬롯 앞 레벨 합, 레벨 파괴.
{
  const {runEffects}=await import('../effects.js');
  const real=JSON.parse(fs.readFileSync(new URL('../data/effects.json',import.meta.url)));
  const ids=['M00025','M00347','M00688','M01102','M02049','M01013','M01177'];
  const S=setup();S.cards={...T,U:{...T.U,lv:3,st:'7 / 4 / 12',sk:'특수'},V:{...T.V,lv:6,st:'6 / 3 / 20'},...Object.fromEntries(ids.map(id=>[id,T.A2]))};S.effects=Object.fromEntries(ids.map(id=>[id,real[id]]));initCards(S.cards,S.effects);
  put(S,0,'U',0);act(S,{t:'ready'});put(S,1,'U',0);put(S,1,'D2',1);put(S,1,'V',2);
  const P=S.players[0],Q=S.players[1],u=Q.field[0],v=Q.field[2],H={stat,ev:e=>S.log.push(e),destroy:(p,u)=>{p.field[u.slot]=null;}};
  const fire=id=>runEffects(S,H,id,0,['activated'],{src:id});
  fire(ids[0]);eq('111 지형 절반 HP 피해',[stat(u,'hp'),stat(v,'hp')],[11,19]);
  fire(ids[1]);eq('111 HP 반감',[stat(u,'hp'),stat(v,'hp')],[5,9]);
  fire(ids[2]);eq('111 특수기술 수 AP DP 감소',[stat(u,'ap'),stat(u,'dp'),stat(v,'ap'),stat(v,'dp')],[6,3,5,2]);
  Q.hand=[card('A3'),null,null,null,null,null];fire(ids[3]);eq('111 최고 핸드 마법 레벨',[stat(u,'hp'),stat(v,'hp')],[2,6]);
  fire(ids[4]);eq('111 앞 유닛·마법 레벨 합',[stat(u,'hp'),stat(v,'hp'),stat(v,'ap')],[2,1,0]);
  fire(ids[5]);eq('111 레벨6만 AP DP 0',[stat(u,'ap'),stat(v,'ap'),stat(v,'dp')],[6,0,0]);
  fire(ids[6]);eq('111 양측 레벨3 파괴',[P.field[0],Q.field[0],Q.field[2]===v],[null,null,true]);
  eq('111 일곱 마법 지원',ids.map(id=>supported(real[id][0],'M')),Array(7).fill(true));
}
// 묶음 112: 조건, 기호, 다음 턴 소울 및 교체.
{
  const {runEffects,stunned}=await import('../effects.js');
  const real=JSON.parse(fs.readFileSync(new URL('../data/effects.json',import.meta.url)));
  const ids=['M00324','M00596','M00620','M01077','M01000','M01003','M00509'];
  const S=setup();S.cards={...T,U:{...T.U,n:'긴 유닛 이름',lv:4,st:'4 / 1 / 20',eq:['마법']},V:{...T.V,n:'짧음',lv:3,st:'2 / 2 / 20'},PURE:{...T.V,n:'순수한영혼'},...Object.fromEntries(ids.map(id=>[id,T.A2]))};S.effects=Object.fromEntries(ids.map(id=>[id,real[id]]));initCards(S.cards,S.effects);
  put(S,0,'U',0);put(S,0,'V',1);act(S,{t:'ready'});put(S,1,'U',0);put(S,1,'V',1);put(S,1,'U',2);
  const P=S.players[0],Q=S.players[1],u=P.field[0],v=P.field[1],x=Q.field[0],y=Q.field[1],z=Q.field[2];
  const H={stat,ev:e=>S.log.push(e),destroy:(p,u)=>{p.field[u.slot]=null;},transform:(u,id)=>{Q.field[u.slot]={...u,card:card(id)};}};
  const fire=id=>runEffects(S,H,id,0,['activated'],{src:id});
  fire(ids[0]);eq('112 킬 없으면 불발',stat(x,'ap'),4);x.kills=1;fire(ids[0]);eq('112 킬 조건 전체 감소',[stat(x,'ap'),stat(y,'hp')],[2,19]);
  fire(ids[1]);eq('112 레벨4 HP>AP 행동불능',[stunned(x),stunned(y),stunned(z)],[true,false,true]);
  v.item=card('I');fire(ids[2]);eq('112 M00620 원작 계산(12-25)',[stat(u,'dp'),stat(v,'dp'),stat(x,'dp')],[1,2,-1]);
  fire(ids[3]);eq('112 마법계열 DP 고정',[stat(u,'dp'),symOf(u,'dp'),symOf(v,'dp')],[3,'★','']);
  P.lp=4;P.nextSoul={a:{},t:0};fire(ids[4]);eq('112 LP만큼 다음 턴',[P.nextSoul.t,P.soul.t],[4,7]);
  P.hand=[card('V'),null,null,null,null,null];Q.hand=[card('V'),card('V'),null,null,null,null];fire(ids[5]);eq('112 최장 이름 동률 HP 피해',[stat(x,'hp'),stat(y,'hp'),stat(z,'hp')],[10,19,10]);
  x.item=card('I');fire(ids[6]);eq('112 아이템 장착만 교체',[Q.field[0].card.id,Q.field[1]===y,Q.field[2]===z],['PURE',true,true]);
  eq('112 일곱 마법 지원',ids.map(id=>supported(real[id][0],'M')),Array(7).fill(true));
}
// 묶음 113: 슬롯·이름·레벨 기반 대상 선택
{
  const {runEffects,stunned}=await import('../effects.js');
  const real=JSON.parse(fs.readFileSync(new URL('../data/effects.json',import.meta.url)));
  const ids=['M00779','M00941','M01057','M01215','M00643'];
  const S=setup();S.cards={...T,U:{...T.U,n:'두글',lv:2,at:'암흑'},V:{...T.V,n:'한',lv:1},K:{...T.K,n:'세글자',lv:3},...Object.fromEntries(ids.map(id=>[id,T.A2]))};S.effects=Object.fromEntries(ids.map(id=>[id,real[id]]));initCards(S.cards,S.effects);
  put(S,0,'U',0);put(S,0,'U',1);act(S,{t:'ready'});put(S,1,'U',0);put(S,1,'V',2);put(S,1,'K',4);
  const P=S.players[0],Q=S.players[1],H={stat,ev:e=>S.log.push(e),destroy:(p,u)=>{p.field[u.slot]=null;}};
  const fire=id=>runEffects(S,H,id,0,['activated'],{src:id});
  P.soul.t=3;fire(ids[0]);eq('113 슬롯3 행동불능',[stunned(Q.field[0]),stunned(Q.field[2])],[false,true]);
  fire(ids[1]);eq('113 마지막 유닛 행동불능',stunned(Q.field[4]),true);
  P.hand=[card('U'),card('U'),null,null,null,null];fire(ids[2]);eq('113 이름2 파괴',Q.field[0],null);
  fire(ids[3]);eq('113 최저 레벨 파괴',Q.field[2],null);
  put(S,1,'V',0);put(S,1,'U',1);fire(ids[4]);eq('113 빈칸과 카드 수 중 작은 값 이하',[Q.field[0],Q.field[1],Q.field[4]?.lv],[null,null,3]);
  eq('113 지원 카드',ids.map(id=>supported(real[id][0],'M')),Array(5).fill(true));
}
// 묶음 114: 조건 소환 및 위치 지정
{
  const {runEffects}=await import('../effects.js'),real=JSON.parse(fs.readFileSync(new URL('../data/effects.json',import.meta.url)));
  const ids=['M00249','M01195','M00894','M00938','M01209'];
  const S=setup();S.cards={...T,U:{...T.U,lv:2},UNI:{...T.U,n:'유니콘'},DR:{...T.U,n:'화룡'},ROOT:{...T.U,n:'루트포레스트'},CALL:{...T.A2,n:'신의외침'},W:{...T.L,at:'불'},...Object.fromEntries(ids.map(id=>[id,T.A2]))};S.effects=Object.fromEntries(ids.map(id=>[id,real[id]]));initCards(S.cards,S.effects);
  const P=S.players[0],Q=S.players[1],H={stat,ev:e=>S.log.push(e),summon:(p,id,slot,o)=>{p.field[slot]={kind:'U',card:card(id),slot,owner:p.i,acted:!!o.stun,lv:S.cards[id].lv,mods:[],st:[],sym:{},base:{ap:1,dp:0,hp:1}};return p.field[slot];}};
  const fire=(id,slot=0)=>runEffects(S,H,id,0,['activated'],{src:id,mslot:slot});
  P.back.push(card('L'));fire(ids[0]);eq('114 지형 더 많으면 불발',P.field[1],null);
  P.back.pop();fire(ids[0]);eq('114 유니콘 다음 위치',P.field[1]?.card.id,'UNI');
  P.back=Array.from({length:9},()=>card('W'));fire(ids[1]);eq('114 불 지형9 화룡 맨 뒤(12-25 원작)',P.field.findLast(Boolean)?.card.id,'DR');
  H.summon(Q,'U',0,{});P.hand=Array.from({length:6},()=>card('I'));Q.hand=[card('I'),card('I'),card('I'),card('I'),null,null];fire(ids[2]);{const w=P.field.find(x=>x?.card.id==='U');eq('114 핸드 빈칸2 복사',[w?.card.id,w?.acted],['U',false]);}
  P.field.fill(null);Q.field[1]={kind:'M',card:card('A3'),lv:3,slot:1,owner:1};fire(ids[3]);eq('114 마법 레벨3 두 장 다음 위치',P.field.slice(1,3).map(x=>x?.card.id),['ROOT','ROOT']);
  P.field.fill(null);fire(ids[4]);eq('114 마법 4장 생성 및 원 슬롯 빈칸',P.field.map(x=>x?.card.id||null),[null,'CALL','CALL','CALL','CALL']);
  eq('114 지원 카드',ids.map(id=>supported(real[id][0],'M')),Array(5).fill(true));
}
// 묶음 115: 지형·핸드·덱 이동
{
  const {runEffects,giveStatus,stunned}=await import('../effects.js'),real=JSON.parse(fs.readFileSync(new URL('../data/effects.json',import.meta.url)));
  const ids=['M00902','M00884','M01469','M00189','M00873'];
  const S=setup();S.cards={...T,L0:{...T.L,lp:0},DUNE:{...T.L,n:'모래언덕'},...Object.fromEntries(ids.map(id=>[id,T.A2]))};S.effects=Object.fromEntries(ids.map(id=>[id,real[id]]));initCards(S.cards,S.effects);
  put(S,0,'U',0);put(S,0,'V',3);act(S,{t:'ready'});put(S,1,'U',0);put(S,1,'V',2);
  const P=S.players[0],Q=S.players[1],u=P.field[0],v=P.field[3],x=Q.field[0],y=Q.field[2],H={stat,ev:e=>S.log.push(e)};
  const fire=id=>runEffects(S,H,id,0,['activated'],{src:id});
  Q.back=[card('L0'),card('L'),card('L')];Q.hand=[card('A2'),null,null,null,null,null];fire(ids[0]);eq('115 LP0 제외 지형 한 장 교체',Q.back.map(x=>x.id),['L0','DUNE','L']);
  P.hand=[card('U'),card('I'),card('V'),null,null,null];fire(ids[1]);eq('115 핸드1 종류만 복제',P.hand.map(x=>x?.id||null),['U','I','U',null,null,null]);
  Q.grave=[card('I'),card('U')];fire(ids[2]);eq('115 소각장 위부터 NCS',[Q.grave.length,P.hand[3].id,P.hand[4].id,P.hand[3].costOv],[0,'U','I',{a:{},t:1}]);
  giveStatus(S,H,u,'행동불능',1,null,null);fire(ids[3]);eq('115 맨 뒤 행동가능',[P.field[2]===v,P.field[3]===u,u.slot,stunned(u),u.acted],[true,true,3,false,false]);
  x.kills=2;y.kills=1;const old=Q.deck.length;fire(ids[4]);eq('115 킬 수 일치 덱 회수',[Q.field[0],Q.field[2]===y,Q.deck.length,Q.deck.some(h=>h.id==='U')],[null,true,old+1,true]);
  eq('115 지원 카드',ids.map(id=>supported(real[id][0],'M')),Array(5).fill(true));
}
// 묶음 116: 수치·슬롯·종족 조건 피해
{
  const {runEffects}=await import('../effects.js'),real=JSON.parse(fs.readFileSync(new URL('../data/effects.json',import.meta.url)));
  const ids=['M00588','M01017','M01639','M01869','M02237','M02817'];
  const S=setup();S.cards={...T,U:{...T.U,n:'정령',st:'▲5 / 4 / 20',eq:['야수'],race:'엘레멘탈',coin:'+C2 / 0 / 0'},V:{...T.V,n:'적 하나',st:'3 / 1 / 20',eq:['장비']},K:{...T.K,n:'적둘',st:'2 / 1 / 20'},I:{...T.I,lv:5},R:{...T.A2,n:'재의의식'},...Object.fromEntries(ids.map(id=>[id,T.A2]))};S.effects=Object.fromEntries(ids.map(id=>[id,real[id]]));initCards(S.cards,S.effects);
  put(S,0,'U',0);act(S,{t:'ready'});put(S,1,'V',0);put(S,1,'K',1);
  const P=S.players[0],Q=S.players[1],u=P.field[0],x=Q.field[0],y=Q.field[1],H={stat,ev:e=>S.log.push(e),destroy:(p,u)=>{p.field[u.slot]=null;}};
  const fire=id=>runEffects(S,H,id,0,['activated'],{src:id});
  fire(ids[0]);eq('116 장비 HP>6 자신 AP 피해',[stat(x,'hp'),stat(y,'hp')],[17,20]);
  u.item=card('I');fire(ids[1]);eq('116 대칭 장착 레벨5 공방체',[stat(x,'ap'),stat(x,'dp'),stat(x,'hp'),stat(y,'hp')],[-2,-4,12,20]);x.mods.push({s:'ap',d:2,until:'perm'},{s:'dp',d:4,until:'perm'},{s:'hp',d:4,until:'perm'});
  fire(ids[2]);eq('116 AP 기호 유닛5 단계 피해',stat(x,'hp'),11);
  fire(ids[3]);eq('116 야수 AP5 양쪽 물리 피해',[stat(x,'hp'),stat(y,'hp')],[6,16]);
  P.grave=[card('R')];fire(ids[4]);eq('116 정령 이름2 코인2 공방체',[stat(x,'hp'),stat(y,'hp'),stat(y,'ap'),stat(y,'dp')],[2,15,0,0]);
  fire(ids[5]);eq('116 이름 합5 방체 단계',[Q.field[0],stat(y,'hp')],[null,12]);
  eq('116 지원 카드',ids.map(id=>supported(real[id][0],'M')),Array(6).fill(true));
}
// 묶음 117: 소각장·능력치 교환·마법 및 핸드 파괴
{
  const {runEffects}=await import('../effects.js'),real=JSON.parse(fs.readFileSync(new URL('../data/effects.json',import.meta.url)));
  const ids=['M01650','M03385','M02766','M01084','M02815'];
  const S=setup();S.cards={...T,U:{...T.U,n:'두글',sk:'흡혈공격',st:'3 / 0 / 9'},V:{...T.V,n:'다섯글자',st:'2 / 0 / 8'},K:{...T.K,n:'세글자'},A2:{...T.A2,dp:20},A3:{...T.A3,dp:50},D2:{...T.D2,dp:55},...Object.fromEntries(ids.map(id=>[id,T.A2]))};S.effects=Object.fromEntries(ids.map(id=>[id,real[id]]));initCards(S.cards,S.effects);
  put(S,0,'U',0);put(S,0,'V',1);act(S,{t:'ready'});put(S,1,'V',0);put(S,1,'D2',1);put(S,1,'D2',2);put(S,1,'K',4);
  const P=S.players[0],Q=S.players[1],u=P.field[0],v=P.field[1],x=Q.field[0],H={stat,ev:e=>S.log.push(e),destroy:(p,u)=>{p.field[u.slot]=null;}};
  const fire=(id,sourceCard)=>runEffects(S,H,id,0,['activated'],{src:id,sourceCard});
  const source=card(ids[0]);P.grave=[card('A3'),source];fire(ids[0],source);eq('117 소각장 이전 레벨3 흡혈만',[stat(u,'ap'),stat(u,'hp'),stat(v,'ap')],[6,12,2]);
  fire(ids[1]);eq('117 50DP 이상 첫 마법 파괴',[Q.field[1],Q.field[2]?.card.id,Q.grave.at(-1)?.id],[null,'D2','D2']);
  fire(ids[2]);eq('117 아군 AP와 적 HP 교환',[stat(u,'ap'),stat(x,'hp')],[8,6]);
  P.hand=[card('K'),null,null,null,null,null];fire(ids[3]);eq('117 이름 일치 뒤 유닛 및 핸드 파괴',[Q.field[4],P.hand[0],P.grave.at(-1)?.id],[null,null,'K']);
  Q.hand=[card('A3'),card('E1'),card('I'),card('A2'),card('A2'),null];fire(ids[4]);eq('117 레벨≤3 마법·인첸트 빈칸만큼',[...Q.hand.map(h=>h?.id||null)],[null,null,'I',null,'A2',null]);
  eq('117 지원 카드',ids.map(id=>real[id].every(r=>supported(r,'M')===true)),Array(5).fill(true));
}
// 묶음 118: 조건 소환·장착·복제
{
  const {runEffects}=await import('../effects.js'),real=JSON.parse(fs.readFileSync(new URL('../data/effects.json',import.meta.url)));
  const ids=['M01219','M01128','M01719','M01470','M00524'];
  const S=setup();S.cards={...T,U:{...T.U,race:'리자드'},V:{...T.V,race:'리자드'},G:{...T.K,n:'고블린자폭병'},COR:{...T.I,n:'푸른산호뿔'},...Object.fromEntries(ids.map(id=>[id,T.A2]))};S.effects=Object.fromEntries(ids.map(id=>[id,real[id]]));initCards(S.cards,S.effects);
  put(S,0,'U',0);put(S,0,'V',1);act(S,{t:'ready'});put(S,1,'K',0);put(S,1,'V',2);
  const P=S.players[0],Q=S.players[1],H={stat,ev:e=>S.log.push(e),summon:(p,id,slot,o)=>{p.field[slot]={kind:'U',card:card(id),slot,owner:p.i,acted:!!o.stun,lv:S.cards[id].lv,mods:[],coin:{},base:{ap:0,dp:0,hp:0},sym:{}};return p.field[slot];},equip:(u,id)=>u.item=card(id)};
  const fire=(id,mslot=0)=>runEffects(S,H,id,0,['activated'],{src:id,mslot});
  fire(ids[0]);eq('118 첫 리자드 복제',P.field[2]?.card.id,'U');
  Q.field[2].item=card('I');fire(ids[4]);eq('118 아이템 적 유닛 원본 복제 행동불능',[P.field[3]?.card.id,P.field[3]?.acted],['V',true]);
  fire(ids[3]);eq('118 리자드 전부 장착',P.field.slice(0,4).map(x=>x.item?.id),['COR','COR','COR','COR']);
  P.field.fill(null);Q.grave=[card('A3'),card('K')];fire(ids[1]);eq('118 적 소각장 맨 위 마법을 가져옴(12-25 원작)',[P.field.find(Boolean)?.card.id,Q.grave.length],['A3',1]);P.field.fill(null);
  P.hand=[card('L'),card('L'),null,null,null,null];Q.hand=Array(6).fill(null);fire(ids[2]);eq('118 지형 수 차이 소환',P.field.slice(1,3).map(x=>x?.card.id),['G','G']);
  eq('118 지원 카드',ids.map(id=>supported(real[id][0],'M')),Array(5).fill(true));
}
// 묶음 119: 필드 대칭·기호·핸드 교체
{
  const {runEffects}=await import('../effects.js'),real=JSON.parse(fs.readFileSync(new URL('../data/effects.json',import.meta.url)));
  const ids=['M00305','M01413','M01562','M03603','M00050'],names=['라이프드레인','파이어월','눈보라','함정','백일몽','모래지옥','홀리힐','마법눈덩이'];
  const S=setup();S.cards={...T,U:{...T.U,lv:2,eq:['야수']},V:{...T.V,lv:4,up:4,cost:{a:{},t:4}},APO:{...T.K,n:'아포칼리움'},A2:{...T.A2,at:'불'},...Object.fromEntries(names.map((n,i)=>['M'+i,{...T.A2,n}])),...Object.fromEntries(ids.map(id=>[id,T.A2]))};S.effects=Object.fromEntries(ids.map(id=>[id,real[id]]));initCards(S.cards,S.effects);
  put(S,0,'U',0);act(S,{t:'ready'});put(S,1,'U',0);put(S,1,'V',1);
  const P=S.players[0],Q=S.players[1],x=Q.field[0],y=Q.field[1],H={stat,ev:e=>S.log.push(e),transform:(u,id)=>Q.field[u.slot]={...u,card:card(id)}};
  const fire=id=>runEffects(S,H,id,0,['activated'],{src:id});
  y.acted=true;fire(ids[0]);eq('119 좌우 대칭과 행동 유지',[Q.field[1]===x,Q.field[0]===y,y.acted],[true,true,true]);
  fire(ids[4]);eq('119 첫 야수 레벨 이하 AP★0',[stat(x,'ap'),symOf(x,'ap'),symOf(y,'ap')],[0,'★','']);
  fire(ids[1]);eq('119 무소울4 이상 교체',[Q.field[0].card.id,Q.field[1]===x],['APO',true]);
  P.hand=[card('I'),null,null,null,null,null];Q.hand=[card('A2'),card('I'),null,null,null,null];fire(ids[2]);eq('119 핸드 수 불일치 불발',Q.hand[0].id,'A2');
  fire(ids[3]);eq('119 속성 마법만 교체',[Q.hand[0].id,Q.hand[1].id],['M1','I']);
  P.hand[1]=card('U');fire(ids[2]);eq('119 핸드 수 동일 전부 소각',[handCount(Q),Q.grave.slice(-2).map(h=>h.id)],[0,['M1','I']]);
  eq('119 지원 카드',ids.map(id=>supported(real[id][0],'M')),Array(5).fill(true));
}
// 묶음 120: 복합 마법의 대상 및 앞 단계 결과
{
  const {runEffects}=await import('../effects.js'),real=JSON.parse(fs.readFileSync(new URL('../data/effects.json',import.meta.url)));
  const ids=['M02530','M02926','M02253','M02768','M02100'];
  const S=setup();S.cards={...T,U:{...T.U,at:'빛',eq:['장비'],aff:'조커',sk:'조롱공격',st:'4 / 2 / 9'},V:{...T.V,at:'대지',aff:'조커',sk:'특수',st:'3 / 3 / 9'},K:{...T.K,aff:'가드',sk:'일반공격',st:'2 / 1 / 9'},W:{...T.L,at:'빛'},TW:{...T.U,aff:'트윙클'},...Object.fromEntries(ids.map(id=>[id,T.A2]))};S.effects=Object.fromEntries(ids.map(id=>[id,real[id]]));initCards(S.cards,S.effects);
  put(S,0,'U',0);put(S,0,'V',1);put(S,0,'K',2);act(S,{t:'ready'});put(S,1,'U',0);put(S,1,'V',1);put(S,1,'K',2);put(S,1,'D2',3);
  const P=S.players[0],Q=S.players[1],u=P.field[0],v=P.field[1],k=P.field[2],x=Q.field[0],y=Q.field[1],z=Q.field[2],H={stat,ev:e=>S.log.push(e),destroy:(p,u)=>{p.field[u.slot]=null;}};
  const fire=id=>runEffects(S,H,id,0,['activated'],{src:id});
  P.back=[card('W'),card('W'),card('W')];fire(ids[0]);eq('120 빛 장비 AP절반 대상2 지형 절반2',[stat(x,'ap'),stat(y,'dp'),stat(z,'ap')],[2,1,2]);
  fire(ids[3]);eq('120 실제 특수기술 적 AP 감소와 대지 강화',[stat(x,'ap'),stat(y,'ap'),stat(z,'ap'),stat(v,'ap'),stat(v,'hp')],[0,-1,2,5,11]);
  fire(ids[2]);eq('120 가드만 중급강화',[stat(k,'ap'),stat(k,'hp'),stat(u,'hp')],[4,11,9]);
  fire(ids[4]);eq('120 마법 레벨2 파괴 뒤 코인확률 +10%',[Q.field[3],u.mods.some(m=>m.s==='rate'&&m.d===0.1)],[null,true]);
  fire(ids[1]);eq('120 조롱공격 첫 적 변경 후 비조롱 한 장 피해',[Q.field[0],stat(y,'hp'),stat(z,'hp')],[null,9,9]);
  eq('120 지원 카드',ids.map(id=>real[id].every(r=>supported(r,'M')===true)),Array(5).fill(true));
}
// 묶음 121: 소비 후 후속 처리·계수 피해
{
  const {runEffects}=await import('../effects.js'),real=JSON.parse(fs.readFileSync(new URL('../data/effects.json',import.meta.url)));
  const ids=['M00556','M00615','M02752','M02764','M00927'];
  const S=setup();S.cards={...T,U:{...T.U,st:'3 / 0 / 12'},V:{...T.V,st:'4 / 1 / 10'},Z:{...T.U,sk:'치명공격'},LONG:{...T.I,n:'롱소드'},HELL:{...T.A2,n:'헬크로스'},...Object.fromEntries(ids.map(id=>[id,T.A2]))};S.effects={...Object.fromEntries(ids.map(id=>[id,real[id]])),Z:real.U00035};initCards(S.cards,S.effects);
  put(S,0,'U',0);act(S,{t:'ready'});put(S,1,'V',0);put(S,1,'V',2);put(S,1,'V',4);
  const P=S.players[0],Q=S.players[1],u=P.field[0],x=Q.field[0],y=Q.field[2],z=Q.field[4],H={stat,ev:e=>S.log.push(e),destroy:(p,u)=>{p.field[u.slot]=null;},equip:(u,id)=>u.item=card(id)};
  const fire=id=>runEffects(S,H,id,0,['activated'],{src:id});
  P.hand=Array(6).fill(null);P.nextSoul={a:{},t:0};fire(ids[0]);eq('121 핸드 비용 없으면 생성 불발',P.nextSoul.t,0);
  P.hand=[card('V'),card('I'),null,null,null,null];fire(ids[0]);eq('121 카드 소각 후 빛소울4',[P.nextSoul.a.빛,P.nextSoul.t,P.hand[0]],[4,4,null]);
  fire(ids[1]);eq('121 아이템 소각 성공 후 장착',[P.hand[1],u.item?.id],[null,'LONG']);
  S.turn=5;fire(ids[4]);eq('121 턴5 두번째 유닛 HP-5',[stat(x,'hp'),stat(y,'hp'),stat(z,'hp')],[10,5,10]);
  P.grave.push(card('HELL'),card('HELL'));fire(ids[3]);eq('121 헬크로스2 앞 두 유닛 방체4',[stat(x,'hp'),stat(y,'hp'),stat(z,'hp')],[7,2,10]);
  fire(ids[2]);eq('121 치명 기술 영구 부여 및 적 앞 한 장 변경',[u.gsk?.name,u.gsk?.left,stat(x,'ap'),stat(x,'hp'),stat(y,'hp')],['치명공격',Infinity,1,1,2]);
  eq('121 지원 카드',ids.map(id=>real[id].every(r=>supported(r,'M')===true)),Array(5).fill(true));
}
// 묶음 122: 필드 복제 및 소속·종족 처리
{
  const {runEffects}=await import('../effects.js'),real=JSON.parse(fs.readFileSync(new URL('../data/effects.json',import.meta.url)));
  const ids=['M02197','M03406','M03669','M01485','M03358'];
  const S=setup();S.cards={...T,U:{...T.U,at:'대지',race:'몬스터',aff:'크룩스교국',st:'3 / 2 / 12'},V:{...T.V,st:'4 / 3 / 10'},PVT:{...T.U,n:'프라이빗아이'},TAL:{...T.I,n:'탈렌티움'},...Object.fromEntries(ids.map(id=>[id,T.A2])),M03669:{...T.A2,n:'몬스터그로잉'}};S.effects=Object.fromEntries(ids.map(id=>[id,real[id]]));initCards(S.cards,S.effects);
  put(S,0,'U',0);act(S,{t:'ready'});put(S,1,'V',0);put(S,1,'V',1);put(S,1,'V',3);
  const P=S.players[0],Q=S.players[1],u=P.field[0],x=Q.field[0],y=Q.field[1],z=Q.field[3],H={stat,ev:e=>S.log.push(e),destroy:(p,u)=>{p.field[u.slot]=null;},equip:(u,id)=>u.item=card(id),summon:(p,id,slot,o)=>{p.field[slot]={kind:'U',card:card(id),slot,owner:p.i,acted:!!o.stun,lv:S.cards[id].lv};return p.field[slot];}};
  const fire=id=>runEffects(S,H,id,0,['activated'],{src:id});
  fire(ids[4]);eq('122 크룩스 단독 장착',[u.item?.id,stat(u,'ap'),stat(u,'hp')],['TAL',6,15]);
  P.hand=[card('U'),card('U'),null,null,null,null];fire(ids[1]);eq('122 대지 세 장 대상 봉쇄 감소 및 강화',[x.sealed,y.sealed,z.sealed,stat(x,'hp'),stat(u,'ap')],['turn','turn','turn',7,9]);
  P.field[2]={kind:'M',card:card('M03669'),slot:2,lv:2,owner:0};fire(ids[2]);eq('122 몬스터 수 절반 강화와 다른 마법 파괴',[stat(u,'ap'),P.field[2],P.grave.at(-1)?.id],[10,null,'M03669']);
  fire(ids[0]);eq('122 첫 적 카드 행동불능 복사',[P.field[1]?.card.id,P.field[1]?.acted],['V',true]);
  P.deck=[];fire(ids[3]);eq('122 덱+핸드≤10 빈칸 채움',[handCount(P),P.field.map(t=>t?.card.id)], [6,['U','V','PVT','PVT','PVT']]);
  eq('122 지원 카드',ids.map(id=>real[id].every(r=>supported(r,'M')===true)),Array(5).fill(true));
}
// 묶음 123: 슬롯 기준 인첸트 수치
{
  const {runEffects}=await import('../effects.js'),real=JSON.parse(fs.readFileSync(new URL('../data/effects.json',import.meta.url)));
  const ids=['E00169','E00228','E00229','E00232','E00020','E00046'];
  const S=setup();S.cards={...T,U:{...T.U,race:'일루젼',lv:2,st:'3 / 2 / 12',coin:'+C2 / 0 / 0'},V:{...T.V,st:'2 / 1 / 9'},...Object.fromEntries(ids.map(id=>[id,T.E1]))};S.effects=Object.fromEntries(ids.map(id=>[id,real[id]]));initCards(S.cards,S.effects);
  put(S,0,'U',0);put(S,0,'V',1);put(S,0,'V',3);act(S,{t:'ready'});put(S,1,'V',0);put(S,1,'V',1);put(S,1,'V',2);put(S,1,'D2',3);
  const P=S.players[0],Q=S.players[1],u=P.field[0],v=P.field[1],w=P.field[3],x=Q.field[0],y=Q.field[1],z=Q.field[2],H={stat,ev:e=>S.log.push(e),destroy:(p,u)=>{p.field[u.slot]=null;}};
  const fire=(id,slotUnit=u)=>runEffects(S,H,id,0,['on_enchant'],{src:id,slotUnit});
  fire(ids[0]);eq('123 일루전 코인수 강화',[stat(u,'ap'),stat(u,'hp')],[5,14]);
  P.hand=[card('I'),card('I'),card('I'),card('I'),null,null];fire(ids[1]);eq('123 빈 핸드2 AP 강화',[stat(u,'ap'),stat(v,'ap'),stat(w,'ap')],[7,4,2]);
  fire(ids[2]);eq('123 슬롯 레벨2 대상 AP DP 감소',[stat(u,'ap'),stat(v,'dp'),stat(w,'ap')],[5,-1,2]);
  fire(ids[3],Q.field[3]);eq('123 마법레벨2 적 강화',[stat(x,'dp'),stat(y,'hp'),stat(z,'hp')],[3,11,9]);
  S.turn=7;fire(ids[4]);eq('123 턴7 물리피해',stat(u,'hp'),7);
  fire(ids[5]);eq('123 공체차이2 미발동',[stat(u,'ap'),stat(u,'hp')],[5,7]);
  fire(ids[5],v);eq('123 공체차이≥3 변경',[stat(v,'ap'),stat(v,'hp')],[1,1]);
  eq('123 지원 카드',ids.map(id=>real[id].every(r=>supported(r,'E')===true)),Array(6).fill(true));
}
// 묶음 124: 슬롯 유닛 정보·지형과 아이템
{
  const {itemUp}=await import('../game.js'),{runEffects}=await import('../effects.js'),real=JSON.parse(fs.readFileSync(new URL('../data/effects.json',import.meta.url)));
  const ids=['E00007','E00009','E00015','E00043','E00045','E00396'];
  const S=setup();S.cards={...T,U:{...T.U,n:'두글',lv:3,up:1,cost:{a:{불:2},t:3},st:'5 / 4 / 12'},V:{...T.V,n:'두자',st:'5 / 2 / 12'},W:{...T.L,n:'파도지대'},...Object.fromEntries(ids.map(id=>[id,T.E1]))};S.effects=Object.fromEntries(ids.map(id=>[id,real[id]]));initCards(S.cards,S.effects);
  S.players[0].soul={a:{불:9},t:99};put(S,0,'U',0);put(S,0,'V',1);act(S,{t:'ready'});put(S,1,'V',0);put(S,1,'D2',2);
  const P=S.players[0],Q=S.players[1],u=P.field[0],v=P.field[1],x=Q.field[0],H={stat,itemUp,ev:e=>S.log.push(e),destroy:(p,u)=>{p.field[u.slot]=null;}};
  const fire=(id,slotUnit=u)=>runEffects(S,H,id,0,['on_enchant'],{src:id,slotUnit});
  P.nextSoul={a:{},t:0};fire(ids[0]);eq('124 유소울2 다음 빛소울',[P.nextSoul.a.빛,P.nextSoul.t],[2,2]);
  fire(ids[1]);eq('124 같은 이름 길이 적 AP HP 감소',[stat(x,'ap'),stat(x,'hp')],[2,9]);
  fire(ids[2],Q.field[2]);eq('124 슬롯 마법 레벨 HP 피해',[stat(u,'hp'),stat(v,'hp')],[10,10]);
  u.kills=2;fire(ids[3]);eq('124 슬롯 킬2 아군 공 감소',[stat(u,'ap'),stat(v,'ap')],[3,3]);
  Q.back=[card('W'),card('W')];fire(ids[4]);eq('124 파도지대2 방체 감소',[stat(u,'dp'),stat(u,'hp')],[2,8]);
  fire(ids[5]);eq('124 미장착 불발',stat(u,'ap'),3);u.item=card('I');fire(ids[5]);eq('124 아이템 장착 강화',[stat(u,'ap'),stat(u,'hp'),u.mods.some(m=>m.src==='I'&&m.until==='equip')],[7,14,true]);
  eq('124 지원 카드',ids.map(id=>real[id].every(r=>supported(r,'E')===true)),Array(6).fill(true));
}
// 묶음 125: 슬롯 마법 교체·회수 및 선택 장착
{
  const {runEffects}=await import('../effects.js'),real=JSON.parse(fs.readFileSync(new URL('../data/effects.json',import.meta.url)));
  const ids=['E00017','E00010','E00032','E00033','E00170','E00072'],names=['킬러나이프','크로스보우','핼버드','캐논','미스릴갑옷','투석기','발리스타','목조전차'];
  const S=setup();S.cards={...T,U:{...T.U,aff:'길단',lv:2},ACID:{...T.A2,n:'산성구름'},FIRE:{...T.A3,n:'지옥의화염'},...Object.fromEntries(names.map((n,i)=>['I'+i,{...T.I,n}])),...Object.fromEntries(ids.map(id=>[id,T.E1]))};S.effects=Object.fromEntries(ids.map(id=>[id,real[id]]));initCards(S.cards,S.effects);
  put(S,0,'U',0);act(S,{t:'ready'});put(S,1,'D2',0);put(S,1,'D2',1);
  const P=S.players[0],Q=S.players[1],u=P.field[0],H={stat,ev:e=>S.log.push(e),equip:(u,id)=>u.item=card(id)};
  const fire=(id,slotUnit)=>runEffects(S,H,id,0,['on_enchant'],{src:id,slotUnit,slot:slotUnit?.slot,field:slotUnit?.owner});
  P.hand=[card('L'),card('I'),null,null,null,null];fire(ids[0],u);eq('125 슬롯 유닛 있으면 미소각',P.hand[1].id,'I');fire(ids[0],null);eq('125 빈 슬롯 소각',P.hand[1],null);
  Q.hand=Array(6).fill(null);fire(ids[1],u);eq('125 레벨 일치 마법 회수',[Q.field[0],Q.hand[0].id],[null,'D2']);
  const m=Q.field[1];m.lv=3;m.acted=true;fire(ids[2],m);eq('125 홀수 마법 교체',[Q.field[1]?.card.id,Q.field[1]?.acted],['FIRE',true]);
  fire(ids[4],Q.field[1]);eq('125 3이하 마법 산성구름',Q.field[1]?.card.id,'ACID');
  Q.hand[1]=card('I');fire(ids[3],Q.field[1]);eq('125 레벨과 적 핸드 수 동일 마법 파괴',[Q.field[1],Q.grave.at(-1)?.id],[null,'ACID']);
  // E00072는 카드 번호로 정해진 목록에서 고름(12-25 원작 대조, 실제 카드로만 확인)
  eq('125 지원 카드',ids.map(id=>real[id].every(r=>supported(r,'E')===true)),Array(6).fill(true));
}
// 묶음 126: 슬롯 마법 레벨·유소울과 핸드
{
  const {runEffects}=await import('../effects.js'),real=JSON.parse(fs.readFileSync(new URL('../data/effects.json',import.meta.url)));
  const ids=['E00052','E00027','E00058','E00025','E00037'];
  const S=setup();S.cards={...T,U:{...T.U,lv:4,at:'불',cost:{a:{불:1},t:4}},V:{...T.V,lv:3,up:2,at:'금속',cost:{a:{금속:1},t:3},st:'5 / 2 / 12'},K:{...T.K,up:1},A3:{...T.A3,at:'금속',cost:{a:{금속:1},t:3}},...Object.fromEntries(ids.map(id=>[id,T.E1]))};S.effects=Object.fromEntries(ids.map(id=>[id,real[id]]));initCards(S.cards,S.effects);
  S.players[0].soul={a:{불:9,금속:9},t:99};put(S,0,'U',0);put(S,0,'A3',1);act(S,{t:'ready'});S.players[1].soul={a:{불:9,금속:9},t:99};put(S,1,'V',0);put(S,1,'K',1);
  const P=S.players[0],Q=S.players[1],u=P.field[0],m=P.field[1],v=Q.field[0],z=Q.field[1],H={stat,ev:e=>S.log.push(e),destroy:(p,u)=>{p.field[u.slot]=null;}};
  const fire=(id,slotUnit)=>runEffects(S,H,id,0,['on_enchant'],{src:id,slotUnit});
  Q.hand=[card('V'),card('K'),card('I'),null,null,null];fire(ids[1],u);eq('126 적 같은 종류 슬롯 레벨만큼 감소(원작)',[Q.hand[0].lvOv,Q.hand[2].lvOv],[1,undefined]);
  P.hand=[card('V'),card('A2'),card('K'),card('K'),card('U'),card('I')];fire(ids[2],u);eq('126 아군 같은 종류 유소울 증가',[P.hand[0].lvOv,P.hand[0].costOv.a.금속,P.hand[1].lvOv],[4,2,undefined]);
  fire(ids[3],m);eq('126 마법보다 낮은 레벨 최대3장 소각',P.hand.map(h=>h?.id),['V',undefined,undefined,undefined,'U','I']);
  fire(ids[4],m);eq('126 유소울 동일 적만 공체 감소',[stat(v,'ap'),stat(v,'hp'),stat(z,'hp')],[1,8,1]);
  Q.back=Array.from({length:S.opt.backfield-2},()=>card('L'));fire(ids[0],m);eq('126 빈 백필드 부족 미파괴',P.field[1]?.card.id,'A3');Q.back.pop();fire(ids[0],m);eq('126 빈 백필드3 마법 파괴',P.field[1],null);
  eq('126 지원 카드',ids.map(id=>real[id].every(r=>supported(r,'E')===true)),Array(5).fill(true));
}
// 묶음 127: 슬롯 마법 변환, 턴 수치, 소각장 및 물리 피해
{
  const {runEffects}=await import('../effects.js'),real=JSON.parse(fs.readFileSync(new URL('../data/effects.json',import.meta.url)));
  const ids=['E00130','E00137','E00138','E00139','E00168','E00120'];
  const S=setup();S.cards={...T,U:{...T.U,st:'4 / 3 / 12'},V:{...T.V,st:'2 / 1 / 12'},A3:{...T.A3,at:'물',cost:{a:{물:2},t:3}},BIG:{...T.A2,n:'빅어스'},...Object.fromEntries(ids.map(id=>[id,T.E1]))};S.effects=Object.fromEntries(ids.map(id=>[id,real[id]]));initCards(S.cards,S.effects);
  S.players[0].soul={a:{물:9},t:99};put(S,0,'U',0);put(S,0,'V',1);put(S,0,'A3',2);act(S,{t:'ready'});put(S,1,'D2',0);put(S,1,'D2',1);
  const P=S.players[0],Q=S.players[1],u=P.field[0],v=P.field[1],m=P.field[2],H={stat,ev:e=>S.log.push(e),destroy:(p,u)=>{p.field[u.slot]=null;}};
  const fire=(id,slotUnit)=>runEffects(S,H,id,0,['on_enchant'],{src:id,slotUnit,slot:slotUnit.slot});
  Q.grave=[card('L'),card('I'),card('L')];fire(ids[1],u);eq('127 적 소각장 지형2 HP 피해',stat(u,'hp'),10);
  P.nextSoul={a:{},t:0};fire(ids[2],m);eq('127 슬롯 마법 유소울2 다음 물소울',[P.nextSoul.a.물,P.nextSoul.t],[2,2]);
  S.turn=24;fire(ids[3],u);eq('127 턴24 방체2/4',[stat(u,'dp'),stat(u,'hp')],[2,4]);
  fire(ids[5],u);eq('127 슬롯 제외 아군 물리피해',[stat(u,'hp'),stat(v,'hp')],[4,9]);
  Q.field[0].lv=4;fire(ids[4],m);eq('127 첫 적 마법 레벨 초과시 다음 마법도 유지',Q.field.slice(0,2).map(x=>x?.card.id),['D2','D2']);Q.field[0].lv=3;fire(ids[4],m);eq('127 첫 적 마법 레벨 이하 파괴',[Q.field[0],Q.field[1]?.card.id],[null,'D2']);
  Q.hand=[card('I'),card('I'),card('I'),null,null,null];fire(ids[0],m);eq('127 같은 레벨 핸드 수 미변환',P.field[2]?.card.id,'A3');Q.hand[2]=null;fire(ids[0],m);eq('127 마법 레벨 초과 변환',P.field[2]?.card.id,'BIG');
  eq('127 지원 카드',ids.map(id=>real[id].every(r=>supported(r,'E')===true)),Array(6).fill(true));
}
// 묶음 128: 슬롯 레벨·수치와 앞 유닛
{
  const {runEffects}=await import('../effects.js'),real=JSON.parse(fs.readFileSync(new URL('../data/effects.json',import.meta.url)));
  const ids=['E00013','E00014','E00021','E00022','E00034'];
  const S=setup();S.cards={...T,U:{...T.U,lv:4,st:'5 / 3 / 12'},V:{...T.V,lv:2,st:'4 / 1 / 10'},A3:{...T.A3,cost:{a:{물:2},t:3}},...Object.fromEntries(ids.map(id=>[id,T.E1]))};S.effects=Object.fromEntries(ids.map(id=>[id,real[id]]));initCards(S.cards,S.effects);
  S.players[0].soul={a:{물:9},t:99};put(S,0,'U',0);put(S,0,'V',1);put(S,0,'A3',2);act(S,{t:'ready'});put(S,1,'V',0);put(S,1,'V',2);put(S,1,'U',4);
  const P=S.players[0],Q=S.players[1],u=P.field[0],v=P.field[1],m=P.field[2],x=Q.field[0],y=Q.field[2],z=Q.field[4],H={stat,ev:e=>S.log.push(e),destroy:(p,u)=>{p.field[u.slot]=null;}};
  const fire=(id,slotUnit)=>runEffects(S,H,id,0,['on_enchant'],{src:id,slotUnit});
  fire(ids[0],u);eq('128 적 1~3 레벨 차',[stat(x,'ap'),stat(y,'ap'),stat(z,'ap')],[2,2,5]);
  fire(ids[1],u);eq('128 적 앞 두 공방체 복사',[stat(x,'ap'),stat(y,'dp'),stat(y,'hp'),stat(z,'dp')],[5,3,12,3]);
  fire(ids[2],m);eq('128 슬롯 마법 레벨3 증가',[stat(x,'ap'),stat(y,'hp'),stat(z,'ap')],[8,15,8]);
  fire(ids[4],m);eq('128 슬롯 마법 색2 무1 증가',[stat(u,'hp'),stat(v,'ap')],[14,5]);
  fire(ids[3],u);eq('128 레벨4 행동불능',u.st.some(s=>s.name==='행동불능'),true);
  fire(ids[3],v);eq('128 레벨2 파괴',P.field[1],null);
  eq('128 지원 카드',ids.map(id=>real[id].every(r=>supported(r,'E')===true)),Array(5).fill(true));
}
// 묶음 129: 슬롯 비교 행동불능·장착
{
  const {runEffects}=await import('../effects.js'),real=JSON.parse(fs.readFileSync(new URL('../data/effects.json',import.meta.url)));
  const ids=['E00048','E00105','E00106','E00108','E00163'];const S=setup();
  S.cards={...T,U:{...T.U,lv:3,st:'4 / 2 / 5'},V:{...T.V,lv:3,st:'6 / 4 / 11'},K:{...T.K,lv:4,st:'5 / 3 / 9'},AM:{...T.I,n:'악마의아뮬렛'},...Object.fromEntries(ids.map(id=>[id,T.E1]))};
  S.effects=Object.fromEntries(ids.map(id=>[id,real[id]]));initCards(S.cards,S.effects);
  put(S,0,'U',0);put(S,0,'V',1);put(S,0,'K',2);act(S,{t:'ready'});put(S,1,'V',0);put(S,1,'K',2);
  const P=S.players[0],Q=S.players[1],u=P.field[0],v=P.field[1],w=P.field[2],x=Q.field[0],y=Q.field[2],H={stat,ev:e=>S.log.push(e),equip:(u,id)=>u.item=card(id)};
  const fire=id=>runEffects(S,H,id,0,['on_enchant'],{src:id,slotUnit:u}),st=t=>t.st?.some(s=>s.name==='행동불능')||false;
  fire(ids[0]);eq('129 HP5차 행동불능',[st(u),st(v),st(w),st(x),st(y)],[false,true,false,true,false]);
  for(const t of [u,v,w,x,y])t.st=[];fire(ids[1]);eq('129 슬롯 제외 레벨 이하',[st(u),st(v),st(w)],[false,true,false]);
  for(const t of [u,v,w,x,y])t.st=[];fire(ids[2]);eq('129 양측 같은 레벨만',[st(u),st(v),st(w),st(x),st(y)],[true,true,false,true,false]);
  fire(ids[3]);eq('129 빈 장착칸',u.item.id,'AM');u.item=card('I');fire(ids[3]);eq('129 기존 아이템 보존',u.item.id,'I');
  u.st=[];fire(ids[4]);eq('129 슬롯 행동불능 적 공방 감소',[st(u),stat(x,'ap'),stat(y,'dp')],[true,3,0]);
  eq('129 지원 카드',ids.map(id=>real[id].every(r=>supported(r,'E')===true)),Array(5).fill(true));
}
// 묶음 130: 슬롯 자원·기호·피해
{
  const {runEffects}=await import('../effects.js'),real=JSON.parse(fs.readFileSync(new URL('../data/effects.json',import.meta.url)));
  const ids=['E00040','E00057','E00067','E00070','E00079'];const S=setup();
  S.cards={...T,U:{...T.U,eq:['야수'],st:'4 / 0 / 12'},V:{...T.V,st:'5 / 2 / 12'},K:{...T.K,st:'★2 / 0 / 9'},ROCK:{...T.A2,n:'낙석'},POR:{...T.E1,n:'축복의초상화'},...Object.fromEntries(ids.map(id=>[id,T.E1]))};
  S.effects=Object.fromEntries(ids.map(id=>[id,real[id]]));initCards(S.cards,S.effects);
  put(S,0,'U',0);put(S,0,'K',1);act(S,{t:'ready'});put(S,1,'V',1);
  const P=S.players[0],Q=S.players[1],u=P.field[0],k=P.field[1],v=Q.field[1],H={stat,ev:e=>S.log.push(e),destroy:(p,u)=>{p.field[u.slot]=null;}};
  const fire=(id,slotUnit=u)=>runEffects(S,H,id,0,['on_enchant'],{src:id,slotUnit});
  Q.hand=Array(6).fill(null);fire(ids[0]);eq('130 DP0 낙석2',[Q.hand[0]?.id,Q.hand[1]?.id],['ROCK','ROCK']);
  fire(ids[1]);eq('130 적 물리 슬롯1이 비면 미발동',stat(v,'hp'),12);
  Q.field[0]=v;Q.field[1]=null;v.slot=0;fire(ids[1]);eq('130 야수 AP 방체 피해',[stat(v,'dp'),stat(v,'hp')],[0,10]);
  fire(ids[2]);eq('130 미장착 무피해',stat(v,'hp'),10);u.item=card('I');u.kills=2;fire(ids[2]);eq('130 장착 AP×킬2 HP피해',stat(v,'hp'),2);
  fire(ids[3],k);eq('130 기호 유닛 파괴',P.field[1],null);
  fire(ids[4]);eq('130 지정 인첸트 없으면 유지',P.field[0],u);Q.ench[0].push({card:card('POR')});fire(ids[4]);eq('130 적 지정 인첸트 맨 위 파괴',P.field[0],null);
  eq('130 지원 카드',ids.map(id=>real[id].every(r=>supported(r,'E')===true)),Array(5).fill(true));
}
// 묶음 131: 슬롯 수치·종족·백필드
{
  const {runEffects}=await import('../effects.js'),real=JSON.parse(fs.readFileSync(new URL('../data/effects.json',import.meta.url)));
  const ids=['E00116','E00119','E00135','E00141','E00147'];const S=setup();
  S.cards={...T,U:{...T.U,race:'엘프',aff:'연합국',st:'4 / 2 / 12'},V:{...T.V,race:'엘프',aff:'연합국',st:'5 / 1 / 9'},K:{...T.K,race:'인간',aff:'연합국',st:'2 / 1 / 9'},VINE:{...T.L,n:'넝쿨숲'},POUCH:{...T.E1,n:'대지의주머니'},...Object.fromEntries(ids.map(id=>[id,T.E1]))};
  S.effects=Object.fromEntries(ids.map(id=>[id,real[id]]));initCards(S.cards,S.effects);
  put(S,0,'U',0);put(S,0,'V',1);put(S,0,'A2',2);act(S,{t:'ready'});put(S,1,'V',0);put(S,1,'K',2);
  const P=S.players[0],Q=S.players[1],u=P.field[0],x=Q.field[0],y=Q.field[2],m=P.field[2],H={stat,ev:e=>S.log.push(e),destroy:(p,u)=>{p.field[u.slot]=null;}};
  const fire=(id,slotUnit=u)=>runEffects(S,H,id,0,['on_enchant'],{src:id,slotUnit});
  x.item=card('I');fire(ids[0]);eq('131 장착 적만 공방체 증가',[stat(x,'ap'),stat(x,'dp'),stat(x,'hp'),stat(y,'ap')],[9,3,21,2]);
  S.turn=24;fire(ids[2]);eq('131 턴24 동일 수치만 0',[stat(u,'ap'),stat(u,'dp'),stat(u,'hp')],[0,0,12]);
  P.back=[card('VINE'),card('L'),card('VINE')];fire(ids[3]);eq('131 마지막 넝쿨숲3 공체 고정',[stat(u,'ap'),stat(u,'hp')],[3,3]);
  P.hand=[card('V'),card('K'),card('I'),null,null,null];fire(ids[4]);eq('131 종족 또는 소속 중복 없이3',[stat(u,'ap'),stat(u,'hp')],[6,6]);
  fire(ids[1],m);eq('131 맨 위 지정 인첸트 없을 때',P.field[2],m);Q.ench[0].push({card:card('POUCH')});fire(ids[1],m);eq('131 지정 인첸트 마법 파괴',P.field[2],null);
  eq('131 지원 카드',ids.map(id=>real[id].every(r=>supported(r,'E')===true)),Array(5).fill(true));
}
// 묶음 132: 슬롯 교환과 소울·킬 계수
{
  const {runEffects}=await import('../effects.js'),real=JSON.parse(fs.readFileSync(new URL('../data/effects.json',import.meta.url)));
  const ids=['E00036','E00167','E00178','E00180','E00212'];const S=setup();
  S.cards={...T,U:{...T.U,eq:['야수'],at:'물',lv:3,cost:{a:{불:2},t:3},st:'4 / 2 / 12'},V:{...T.V,eq:['야수'],lv:4,st:'5 / 1 / 10'},K:{...T.K,eq:['장비'],lv:5,st:'8 / 1 / 9'},FIRE:{...T.A2,n:'산불'},...Object.fromEntries(ids.map(id=>[id,T.E1]))};
  S.effects=Object.fromEntries(ids.map(id=>[id,real[id]]));initCards(S.cards,S.effects);
  S.players[0].soul={a:{불:9},t:99};put(S,0,'U',0);put(S,0,'V',2);put(S,0,'K',4);act(S,{t:'ready'});put(S,1,'V',1);
  const P=S.players[0],Q=S.players[1],u=P.field[0],v=P.field[2],w=P.field[4],x=Q.field[1],H={stat,ev:e=>S.log.push(e),destroy:(p,u)=>{p.field[u.slot]=null;}};
  const fire=id=>runEffects(S,H,id,0,['on_enchant'],{src:id,slotUnit:u,slot:u.slot,mslot:u.slot,field:u.owner});
  v.acted=true;fire(ids[0]);eq('132 동일 능력 높은 레벨 교환',[u.slot,v.slot,v.acted,P.field[0]===v],[2,0,true,true]);
  fire(ids[2]);eq('132 최고 AP와 교환',[u.slot,w.slot,P.field[4]===u],[4,2,true]);
  P.hand=Array(6).fill(null);fire(ids[1]);eq('132 불 유소울2 산불 생성',[P.hand[0]?.id,P.hand[1]?.id,P.hand[2]],['FIRE','FIRE',null]);
  fire(ids[3]);eq('132 물 슬롯 HP12 적 DP 감소',stat(x,'dp'),-11);
  u.kills=3;fire(ids[4]);eq('132 킬3 레벨3 AP·HP 4씩 감소(원작 9÷2)',[stat(u,'ap'),stat(u,'dp'),stat(u,'hp')],[0,2,8]);
  x.lv=2;runEffects(S,H,ids[0],0,['on_enchant'],{src:ids[0],slotUnit:x,slot:x.slot,mslot:x.slot,field:x.owner});
  eq('132 적 슬롯에 깔면 적 필드 안에서만 교환(원작)',[x.owner,x.slot,v.owner,v.slot,P.field[0]===x,Q.field[1]===v],[1,1,0,0,false,false]);
  runEffects(S,H,ids[2],0,['on_enchant'],{src:ids[2],slotUnit:v,slot:v.slot,mslot:v.slot,field:v.owner});
  eq('132 깔린 편 필드의 최고 AP와 교환(원작)',[v.owner,v.slot,w.owner,w.slot,P.field[2]===v,Q.field[1]===w],[0,2,0,0,true,false]);
  eq('132 지원 카드',ids.map(id=>real[id].every(r=>supported(r,'E')===true)),Array(5).fill(true));
}
// 묶음 133: 슬롯 자원·턴·종류별 수치
{
  const {runEffects}=await import('../effects.js'),real=JSON.parse(fs.readFileSync(new URL('../data/effects.json',import.meta.url)));
  const ids=['E00198','E00206','E00197','E00254','E00301'];const S=setup();
  S.cards={...T,U:{...T.U,lv:5,up:2,cost:{a:{숲:2,빛:1},t:5},st:'6 / 3 / 12'},V:{...T.V,st:'5 / 2 / 10'},...Object.fromEntries(ids.map(id=>[id,T.E1]))};
  S.effects=Object.fromEntries(ids.map(id=>[id,real[id]]));initCards(S.cards,S.effects);
  S.players[0].soul={a:{숲:9,빛:9},t:99};put(S,0,'U',0);put(S,0,'V',1);put(S,0,'A3',2);act(S,{t:'ready'});put(S,1,'V',0);put(S,1,'V',2);put(S,1,'V',4);
  const P=S.players[0],Q=S.players[1],u=P.field[0],v=P.field[1],m=P.field[2],x=Q.field[0],y=Q.field[2],z=Q.field[4],H={stat,ev:e=>S.log.push(e),destroy:(p,u)=>{p.field[u.slot]=null;}};
  const fire=(id,slotUnit=u)=>runEffects(S,H,id,0,['on_enchant'],{src:id,slotUnit});
  S.turn=27;fire(ids[0]);eq('133 턴7 절반 올림',[stat(u,'ap'),stat(u,'hp')],[10,16]);
  fire(ids[1],m);eq('133 앞 둘 마법 레벨만큼 공방 감소',[stat(u,'ap'),stat(v,'dp')],[7,-1]);
  u.kills=2;fire(ids[2]);eq('133 슬롯 유닛 킬수 HP 감소',[stat(u,'hp'),stat(v,'hp')],[14,8]);fire(ids[2],m);eq('133 슬롯 마법 AP 감소',[stat(u,'ap'),stat(v,'ap')],[4,-1]);
  fire(ids[3]);eq('133 숲2 무2 적 앞 둘 감소',[stat(x,'ap'),stat(y,'dp'),stat(z,'ap')],[3,0,5]);
  fire(ids[4]);eq('133 빛1 슬롯 제외 공체 증가',[stat(u,'ap'),stat(v,'ap'),stat(v,'hp')],[4,0,9]);
  eq('133 지원 카드',ids.map(id=>real[id].every(r=>supported(r,'E')===true)),Array(5).fill(true));
}
// 묶음 134: 인첸트 위치 조건과 유닛 교체
{
  const {runEffects}=await import('../effects.js'),real=JSON.parse(fs.readFileSync(new URL('../data/effects.json',import.meta.url)));
  const ids=['E00281','E00287','E00288','E00236','E00193'];const S=setup();
  S.cards={...T,U:{...T.U,st:'4 / 2 / 12'},V:{...T.V,st:'5 / 1 / 10'},BAL:{...T.U,n:'발록'},NEW:{...T.U,n:'뉴트리엘'},CR:{...T.E1,n:'크리스탈타워'},...Object.fromEntries(ids.map(id=>[id,T.E1]))};
  S.effects=Object.fromEntries(ids.map(id=>[id,real[id]]));initCards(S.cards,S.effects);
  put(S,0,'U',0);put(S,0,'A2',2);act(S,{t:'ready'});put(S,1,'V',0);put(S,1,'D2',2);
  const P=S.players[0],Q=S.players[1],u=P.field[0],v=Q.field[0],m=P.field[2],H={stat,ev:e=>S.log.push(e),destroy:(p,u)=>{p.field[u.slot]=null;},transform:(u,id)=>{S.players[u.owner].field[u.slot]={...u,card:card(id),item:null};}};
  const fire=(id,slotUnit=u)=>runEffects(S,H,id,0,['on_enchant'],{src:id,slotUnit});
  fire(ids[2]);eq('134 아군 1번 인첸트 없으면 불발',stat(u,'ap'),4);
  P.ench[0].push({card:card('E1')});fire(ids[2]);eq('134 양측 마법2 공방체4 증가',[stat(u,'ap'),stat(u,'dp'),stat(u,'hp')],[8,6,16]);
  fire(ids[1],m);eq('134 슬롯 마법 레벨2 적 공체 증가',[stat(v,'ap'),stat(v,'hp')],[7,12]);
  fire(ids[3]);eq('134 적 인첸트 없으면 유지',P.field[0],u);Q.ench[0].push({card:card('CR')});fire(ids[3]);eq('134 지정 인첸트 발록 교체',P.field[0].card.id,'BAL');
  const b=P.field[0];fire(ids[4],b);eq('134 미장착 미변환',P.field[0],b);b.item=card('I');fire(ids[4],b);eq('134 장착 조건 뉴트리엘',P.field[0].card.id,'NEW');
  fire(ids[0],v);eq('134 아군1 인첸트 적 슬롯 파괴',Q.field[0],null);
  eq('134 지원 카드',ids.map(id=>real[id].every(r=>supported(r,'E')===true)),Array(5).fill(true));
}
// 묶음 135: 슬롯 레벨·동일 카드·지형 교체
{
  const {runEffects}=await import('../effects.js'),real=JSON.parse(fs.readFileSync(new URL('../data/effects.json',import.meta.url)));
  const ids=['E00175','E00219','E00264','E00274','E00162'];const S=setup();
  S.cards={...T,U:{...T.U,at:'불',lv:3,st:'4 / 2 / 12'},V:{...T.V,lv:2},L:{...T.L,at:'불'},W:{...T.L,at:'물'},DRY:{...T.L,n:'메마른대지',at:'대지'},SKY:{...T.L,n:'창공',at:'빛'},...Object.fromEntries(ids.map(id=>[id,T.E1]))};
  S.effects=Object.fromEntries(ids.map(id=>[id,real[id]]));initCards(S.cards,S.effects);
  put(S,0,'U',0);put(S,0,'V',1);put(S,0,'A3',2);act(S,{t:'ready'});put(S,1,'U',0);put(S,1,'D2',1);
  const P=S.players[0],Q=S.players[1],u=P.field[0],v=P.field[1],m=P.field[2],x=Q.field[0],y=Q.field[1],H={stat,ev:e=>S.log.push(e),destroy:(p,u)=>{p.field[u.slot]=null;}};
  const fire=(id,slotUnit)=>runEffects(S,H,id,0,['on_enchant'],{src:id,slotUnit});
  P.back=[card('L'),card('DRY'),card('W')];fire(ids[0],x);eq('135 다른 속성·메마른대지 제외',[...P.back.map(h=>h.id)],['L','DRY','DRY']);
  P.hand=[card('U'),card('V'),card('A3'),card('U'),null,null];fire(ids[3],m);eq('135 동일 레벨 앞2 창공 교체',P.hand.map(h=>h?.id),['SKY','V','SKY','U',undefined,undefined]);
  fire(ids[2],m);eq('135 마법 레벨 이상 행동불능',[u.st?.some(s=>s.name==='행동불능'),v.st?.some(s=>s.name==='행동불능')||false],[true,false]);
  fire(ids[1],y);eq('135 핸드 레벨 일치 적 마법 파괴',Q.field[1],null);
  fire(ids[4],x);eq('135 동일 아군 핸드·필드 및 적 슬롯 파괴',[P.field[0],Q.field[0],P.hand[3]],[null,null,null]);
  eq('135 지원 카드',ids.map(id=>real[id].every(r=>supported(r,'E')===true)),Array(5).fill(true));
}
// 묶음 136: 슬롯 종족·턴·레벨별 장착
{
  const {runEffects}=await import('../effects.js'),real=JSON.parse(fs.readFileSync(new URL('../data/effects.json',import.meta.url)));
  const ids=['E00087','E00174','E00299','E00332','E00485'],names=['제스터캡','거인의곤봉','거인의벨트','사막의보석','스컬건틀렛','스컬윙아머','스컬오닉스','저주과'];const S=setup();
  S.cards={...T,U:{...T.U,n:'두글',race:'자이언트',aff:'샌드',at:'암흑',lv:2},V:{...T.V,n:'두자'},...Object.fromEntries(names.map((n,i)=>['IT'+i,{...T.I,n}])),...Object.fromEntries(ids.map(id=>[id,T.E1]))};
  S.effects=Object.fromEntries(ids.map(id=>[id,real[id]]));initCards(S.cards,S.effects);
  put(S,0,'U',0);put(S,0,'V',1);put(S,0,'A2',2);act(S,{t:'ready'});put(S,1,'K',0);put(S,1,'V',1);
  const P=S.players[0],Q=S.players[1],u=P.field[0],v=P.field[1],m=P.field[2],x=Q.field[0],y=Q.field[1],H={stat,ev:e=>S.log.push(e),equip:(u,id)=>u.item=card(id)};
  const fire=(id,slotUnit=u)=>runEffects(S,H,id,0,['on_enchant'],{src:id,slotUnit});
  fire(ids[0]);eq('136 같은 이름길이 첫 적 장착',[x.item?.id,y.item?.id],['IT0',undefined]);
  fire(ids[1]);eq('136 자이언트 공격턴 곤봉',u.item.id,'IT1');S.attacker=1;fire(ids[1]);eq('136 방어턴 벨트',u.item.id,'IT2');
  fire(ids[2]);eq('136 샌드 지정 장착',u.item.id,'IT3');
  fire(ids[3]);eq('136 암흑 아이템 있으면 그대로(원작)',u.item.id,'IT3');u.item=null;fire(ids[3]);eq('136 암흑 레벨2 건틀렛 데스3',[u.item.id,u.st?.find(s=>s.name==='데스')?.total],['I00255',3]);u.lv=4;u.item=null;fire(ids[3]);eq('136 레벨4 윙아머',u.item.id,'I00588');u.lv=5;u.item=null;fire(ids[3]);eq('136 레벨5 오닉스',u.item.id,'I01067');
  fire(ids[4],m);eq('136 마법은 미장착 첫 적 저주과',y.item?.id,'IT7');fire(ids[4]);eq('136 유닛은 미장착 첫 아군 저주과',v.item?.id,'IT7');
  eq('136 지원 카드',ids.map(id=>real[id].every(r=>supported(r,'E')===true)),Array(5).fill(true));
}
// 묶음 137: 슬롯 마법·유지비·아이템 수·방어
{
  const {runEffects}=await import('../effects.js'),real=JSON.parse(fs.readFileSync(new URL('../data/effects.json',import.meta.url)));
  const ids=['E00361','E00482','E00529','E00564','E00578'];const S=setup();
  S.cards={...T,U:{...T.U,at:'불',eq:['장비'],up:2,st:'6 / 4 / 12'},V:{...T.V,at:'금속',st:'5 / 3 / 10'},K:{...T.K,st:'3 / 2 / 10'},...Object.fromEntries(ids.map(id=>[id,T.E1]))};
  S.effects=Object.fromEntries(ids.map(id=>[id,real[id]]));initCards(S.cards,S.effects);
  put(S,0,'U',0);put(S,0,'V',1);put(S,0,'A2',2);put(S,0,'K',4);act(S,{t:'ready'});put(S,1,'V',0);put(S,1,'K',2);
  const P=S.players[0],Q=S.players[1],u=P.field[0],v=P.field[1],m=P.field[2],w=P.field[4],x=Q.field[0],y=Q.field[2],H={stat,ev:e=>S.log.push(e),destroy:(p,u)=>{p.field[u.slot]=null;}};
  const fire=(id,slotUnit)=>runEffects(S,H,id,0,['on_enchant'],{src:id,slotUnit});
  Q.hand=[card('I'),card('U'),card('L'),null,null,null];fire(ids[0],m);eq('137 레벨2 아군 앞2 적 핸드3 공방 감소',[stat(u,'ap'),stat(v,'dp'),stat(w,'ap')],[3,0,3]);
  fire(ids[1],m);eq('137 첫 아군 레벨만큼 공체 감소',[stat(u,'ap'),stat(u,'hp'),stat(v,'hp')],[1,10,10]);
  u.upd=1;fire(ids[2],u);eq('137 불 장비 유지비3 HP 감소',[stat(x,'hp'),stat(y,'hp')],[7,10]);
  P.hand=[card('I'),card('I'),card('L'),null,null,null];fire(ids[3],v);eq('137 금속 핸드 아이템2+1 증가',[stat(v,'ap'),stat(v,'hp')],[5,13]);
  fire(ids[4],u);eq('137 슬롯 DP1 적 전체 공방 증가',[stat(x,'ap'),stat(y,'dp')],[6,3]);
  eq('137 지원 카드',ids.map(id=>real[id].every(r=>supported(r,'E')===true)),Array(5).fill(true));
}
// 묶음 138: 슬롯 능력·이름·핸드·아이템 레벨
{
  const {runEffects}=await import('../effects.js'),real=JSON.parse(fs.readFileSync(new URL('../data/effects.json',import.meta.url)));
  const ids=['E00539','E00551','E00622','E00624','E00647'];const S=setup();
  S.cards={...T,U:{...T.U,n:'두글',eq:['장비','야수'],race:'버드',lv:4,st:'5 / 3 / 12'},V:{...T.V,n:'두자',st:'4 / 2 / 12'},K:{...T.K,n:'세글자',st:'3 / 2 / 10'},I:{...T.I,lv:2},DRY:{...T.L,n:'메마른대지'},...Object.fromEntries(ids.map(id=>[id,T.E1]))};
  S.effects=Object.fromEntries(ids.map(id=>[id,real[id]]));initCards(S.cards,S.effects);
  put(S,0,'U',0);act(S,{t:'ready'});put(S,1,'V',0);put(S,1,'K',2);
  const P=S.players[0],Q=S.players[1],u=P.field[0],x=Q.field[0],y=Q.field[2],H={stat,ev:e=>S.log.push(e),destroy:(p,u)=>{p.field[u.slot]=null;}};
  const fire=id=>runEffects(S,H,id,0,['on_enchant'],{src:id,slotUnit:u});
  P.hand=[card('I'),card('I'),card('L'),null,null,null];fire(ids[0]);eq('138 장비 야수 AP HP 감소',[stat(u,'ap'),stat(u,'dp'),stat(u,'hp')],[2,3,9]);
  P.back=[card('DRY'),card('DRY'),card('DRY')];fire(ids[1]);eq('138 동일 이름수 메마른대지3 공방 감소',[stat(x,'ap'),stat(x,'dp'),stat(y,'ap')],[1,0,3]);
  fire(ids[2]);eq('138 이름 부족4 공체 증가',[stat(u,'ap'),stat(u,'hp')],[6,13]);
  fire(ids[3]);eq('138 버드 핸드3 빈칸3 증가',[stat(u,'ap'),stat(u,'hp')],[9,16]);
  fire(ids[4]);eq('138 미장착 미발동',stat(u,'ap'),9);u.item=card('I');fire(ids[4]);eq('138 아이템 레벨2 증가',[stat(u,'ap'),stat(u,'hp')],[11,18]);
  eq('138 지원 카드',ids.map(id=>real[id].every(r=>supported(r,'E')===true)),Array(5).fill(true));
}
// 묶음 139: 소속·유지비·지형·AP 하한
{
  const {runEffects}=await import('../effects.js'),real=JSON.parse(fs.readFileSync(new URL('../data/effects.json',import.meta.url)));
  const ids=['E00438','E00676','E00709','E00724','E00722'];const S=setup();
  S.cards={...T,U:{...T.U,aff:'길단',lv:3,up:1,cost:{a:{불:2},t:3},st:'6 / 2 / 15'},V:{...T.V,aff:'노블',lv:1,st:'3 / 2 / 10'},K:{...T.K,lv:5,st:'5 / 2 / 10'},I:{...T.I,lv:2},AUT:{...T.L,n:'가을의물든숲'},...Object.fromEntries(ids.map(id=>[id,T.E1]))};
  S.effects=Object.fromEntries(ids.map(id=>[id,real[id]]));initCards(S.cards,S.effects);
  S.players[0].soul.a.불=3;put(S,0,'U',0);put(S,0,'V',1);act(S,{t:'ready'});put(S,1,'K',0);put(S,1,'V',2);
  const P=S.players[0],Q=S.players[1],u=P.field[0],v=P.field[1],x=Q.field[0],y=Q.field[2],H={stat,ev:e=>S.log.push(e),destroy:(p,u)=>{p.field[u.slot]=null;}};
  const fire=(id,slotUnit=u)=>runEffects(S,H,id,0,['on_enchant'],{src:id,slotUnit});
  fire(ids[0]);eq('139 미장착 파괴 없음',Q.field[2],y);u.item=card('I');fire(ids[0]);eq('139 아이템2 이하 적만 파괴',[Q.field[0]===x,Q.field[2]],[true,null]);
  fire(ids[1]);eq('139 유소울2 유지비1 차1 피해(원작)',stat(u,'hp'),14);
  Q.back=[card('AUT'),card('AUT')];fire(ids[2]);eq('139 적 가을숲2 공체 감소',[stat(u,'ap'),stat(u,'hp')],[4,12]);
  fire(ids[3]);eq('139 슬롯 제외 AP 하한0',[stat(u,'ap'),stat(v,'ap')],[4,0]);
  fire(ids[4]);fire(ids[4],v);eq('139 노블 5 기타3 HP 증가',[stat(u,'hp'),stat(v,'hp')],[15,15]);
  eq('139 지원 카드',ids.map(id=>real[id].every(r=>supported(r,'E')===true)),Array(5).fill(true));
}
// 묶음 140: 실제 남은 인첸트 유지턴
{
  const {runEffects}=await import('../effects.js'),real=JSON.parse(fs.readFileSync(new URL('../data/effects.json',import.meta.url)));
  const ids=['E00044','E00411','E00419','E00422','E00456'];const S=setup();
  S.cards={...T,U:{...T.U,aff:'드루이드',lv:2,st:'5 / 2 / 18'},V:{...T.V,aff:'드루이드',st:'6 / 3 / 15'},...Object.fromEntries(ids.map(id=>[id,T.E1]))};
  S.effects=Object.fromEntries(ids.map(id=>[id,real[id]]));initCards(S.cards,S.effects);
  put(S,0,'U',0);act(S,{t:'ready'});put(S,1,'V',0);put(S,1,'V',2);put(S,1,'V',4);
  const P=S.players[0],Q=S.players[1],u=P.field[0],x=Q.field[0],y=Q.field[2],z=Q.field[4],H={stat,ev:e=>S.log.push(e),destroy:(p,u)=>{p.field[u.slot]=null;}};
  const fire=(id,keep)=>{P.ench[0]=[{card:card(id),owner:0,keep}];return runEffects(S,H,id,0,['on_enchant'],{src:id,slotUnit:u});};
  fire(ids[0],12);eq('140 유지턴 피해 상한9 물리피해',stat(u,'hp'),11);
  fire(ids[1],2);eq('140 유지턴2 방2 공체4 증가',[stat(u,'ap'),stat(u,'dp'),stat(u,'hp')],[9,4,15]);
  fire(ids[2],3);eq('140 DP4 적 3장 유지턴3 피해',[stat(x,'hp'),stat(y,'hp'),stat(z,'hp')],[12,12,12]);
  P.hand=[card('V'),card('V'),card('I'),null,null,null];fire(ids[3],2);eq('140 드루이드 핸드2 앞둘 HP 피해',[stat(x,'hp'),stat(y,'hp'),stat(z,'hp')],[10,10,12]);
  fire(ids[4],3);eq('140 레벨 불일치 미발동',stat(x,'ap'),6);fire(ids[4],2);eq('140 레벨 동일 유지턴2 앞둘 공방4 감소',[stat(x,'ap'),stat(y,'dp'),stat(z,'ap')],[2,-1,6]);
  eq('140 지원 카드',ids.map(id=>real[id].every(r=>supported(r,'E')===true)),Array(5).fill(true));
}
// 묶음 141: 잔여 유지턴 조건·강화·장착
{
  const {runEffects}=await import('../effects.js'),real=JSON.parse(fs.readFileSync(new URL('../data/effects.json',import.meta.url)));
  const ids=['E00380','E00251','E00643','E00493','E00492'];const S=setup();
  S.cards={...T,U:{...T.U,aff:'레인져',lv:3,st:'5 / 3 / 12'},V:{...T.V,st:'4 / 2 / 10'},W:{...T.L,at:'물'},MANE:{...T.I,n:'시서펜트갈기'},...Object.fromEntries(ids.map(id=>[id,T.E1]))};
  S.effects=Object.fromEntries(ids.map(id=>[id,real[id]]));initCards(S.cards,S.effects);
  put(S,0,'U',0);put(S,0,'V',1);put(S,0,'A2',2);act(S,{t:'ready'});put(S,1,'V',0);
  const P=S.players[0],Q=S.players[1],u=P.field[0],v=P.field[1],x=Q.field[0],H={stat,ev:e=>S.log.push(e),destroy:(p,u)=>{p.field[u.slot]=null;},equip:(u,id)=>u.item=card(id)};
  const fire=(id,k,t=u)=>{S.players[t.owner].ench[t.slot]=[{card:card(id),owner:0,keep:k}];return runEffects(S,H,id,0,['on_enchant'],{src:id,slotUnit:t});};
  fire(ids[0],3);eq('141 필드카드3+1-유지3 앞 하나 강화',[stat(u,'ap'),stat(v,'ap')],[8,4]);
  P.back=[card('W'),card('W'),card('W')];fire(ids[1],4);eq('141 합7 미장착',u.item,undefined);fire(ids[1],5);eq('141 합8 장착',u.item.id,'MANE');
  fire(ids[3],1,u);eq('141 레벨3 유지1 미발동',u.st?.some(s=>s.name==='행동불능')||false,false);fire(ids[3],2,u);eq('141 레벨3은 유지턴과 무관하게 미발동(원작: 레벨2 이하만)',u.acted||false,false);
  fire(ids[4],3);eq('141 레인져 강화3턴',[u.st.find(s=>s.name==='중급강화')?.total,stat(u,'ap')],[3,10]);
  fire(ids[2],2,x);eq('141 DP2 유지2 파괴 없음',Q.field[0],x);fire(ids[2],1,x);eq('141 DP2 유지1 파괴',Q.field[0],null);
  eq('141 지원 카드',ids.map(id=>real[id].every(r=>supported(r,'E')===true)),Array(5).fill(true));
}
// 묶음 142: 유지턴 레벨·카드 유형·공격코인
{
  const {runEffects}=await import('../effects.js'),real=JSON.parse(fs.readFileSync(new URL('../data/effects.json',import.meta.url)));
  const ids=['E00263','E00654','E00278','E00075','E00473'];const S=setup();
  S.cards={...T,U:{...T.U,at:'불',lv:5,up:2,cost:{a:{불:3},t:5},coin:'+C3 / 0 / 0',st:'5 / 2 / 12'},V:{...T.V,n:'두글',lv:2,st:'4 / 2 / 10'},A3:{...T.A3,at:'불',cost:{a:{불:1},t:3}},DEMON:{...T.U,n:'기월락'},...Object.fromEntries(ids.map(id=>[id,T.E1]))};
  S.effects=Object.fromEntries(ids.map(id=>[id,real[id]]));initCards(S.cards,S.effects);
  S.players[0].soul={a:{불:9},t:99};put(S,0,'U',0);put(S,0,'A3',1);act(S,{t:'ready'});put(S,1,'V',0);put(S,1,'D2',1);put(S,1,'V',3);
  const P=S.players[0],Q=S.players[1],u=P.field[0],m=P.field[1],x=Q.field[0],y=Q.field[1],z=Q.field[3],H={stat,ev:e=>S.log.push(e),destroy:(p,u)=>{p.field[u.slot]=null;},transform:(u,id)=>{S.players[u.owner].field[u.slot]={...u,card:card(id)};}};
  const fire=(id,k,t=u)=>{S.players[t.owner].ench[t.slot]=[{card:card(id),owner:0,keep:k}];return runEffects(S,H,id,0,['on_enchant'],{src:id,slotUnit:t});};
  P.hand=[card('I'),card('A3'),card('A3'),null,null,null];fire(ids[0],2,m);eq('142 첫 불 마법 레벨 최소1',[P.hand[1].lvOv,P.hand[2].lvOv],[1,undefined]);
  fire(ids[3],2,m);eq('142 같은 종류 레벨2 적 마법 행동불능',[y.acted,x.st?.length||0],[true,0]);
  fire(ids[3],2,u);eq('142 같은 종류 레벨2 적 유닛 행동불능',[x.st.some(s=>s.name==='행동불능'),z.st.some(s=>s.name==='행동불능')],[true,true]);
  fire(ids[4],1);eq('142 공격코인3 유지턴1 HP 피해',[stat(x,'hp'),stat(z,'hp')],[7,10]);
  fire(ids[1],4);eq('142 레벨 유지 차1 이름2 미파괴',Q.field[0],x);fire(ids[1],3);eq('142 차2 이름2 파괴',Q.field[0],null);
  fire(ids[2],4);eq('142 유소울3 유지4 불발',P.field[0],u);fire(ids[2],3);eq('142 유소울3 유지3 지정 교체',P.field[0].card.id,'DEMON');
  eq('142 지원 카드',ids.map(id=>real[id].every(r=>supported(r,'E')===true)),Array(5).fill(true));
}

// 묶음 143: 필드 맨 뒤 이동, 양방향 동시 교환
{
  const {runEffects}=await import('../effects.js'),real=JSON.parse(fs.readFileSync(new URL('../data/effects.json',import.meta.url)));
  const ids=['M00111','M00534','M02016','M02142','M02539'],S=setup();
  S.cards={...T,U:{...T.U,n:'거인',race:'자이언트',lv:4},V:{...T.V,n:'작은',race:'펭귄',lv:1,st:'4 / 1 / 10'},...Object.fromEntries(ids.map(id=>[id,T.A2]))};
  S.effects=Object.fromEntries(ids.map(id=>[id,real[id]]));initCards(S.cards,S.effects);
  put(S,0,'U',0);act(S,{t:'ready'});put(S,1,'V',0);put(S,1,'V',2);
  const P=S.players[0],Q=S.players[1],a=P.field[0],b=Q.field[0],d=Q.field[2],H={stat,ev:e=>S.log.push(e),destroy:(p,u)=>{p.field[u.slot]=null;}};
  const fire=id=>runEffects(S,H,id,0,['activated'],{src:id});
  fire(ids[0]);eq('143 첫 적 뒤 이동, 점유칸 유지',[Q.field[0]===d,Q.field[2]===b,b.slot],[true,true,2]);
  fire(ids[1]);eq('143 양쪽 첫 유닛 동시 교환',[P.field[0]===d,Q.field[0]===b,Q.field[2]===a,d.owner,a.owner],[true,true,true,0,1]);
  fire(ids[3]);eq('143 상태 없음 교환 실패',[P.field[0]===d,Q.field[0]===b],[true,true]);
  b.st=[{name:'행동불능',left:1}];fire(ids[3]);eq('143 상태 조건 동시 교환',[P.field[0]===b,Q.field[2]===d,b.owner,d.owner],[true,true,0,1]);
  P.hand=[card('V'),null,null,null,null,null];fire(ids[4]);eq('143 펭귄 DP 일치 이동',[P.field[1]===d,d.owner,d.acted],[true,0,true]);
  // 자이언트 조건은 새 필드에서 검증
  P.field=[a,null,null,null,null];a.owner=0;a.slot=0;Q.field=[b,null,null,null,null];b.owner=1;b.slot=0;b.st=[];
  fire(ids[2]);eq('143 자이언트 레벨 이름 일치 이동',[P.field[1]===b,Q.field[0],b.owner,b.acted],[true,null,0,true]);
  eq('143 지원 카드',ids.map(id=>real[id].every(r=>supported(r,'M')===true)),Array(5).fill(true));
}

// 묶음 144: 응축/열사 설명행은 기존 상태 틱에서만 처리.
{
 const {giveStatus,statusTick,upkeepOf,runEffects}=await import('../effects.js'),real=JSON.parse(fs.readFileSync(new URL('../data/effects.json',import.meta.url)));
 const ids=['I01046','I01047','I01049','I01050','U03508','U03509','U03510','U03511','U03512','U08178','U08179','U08181','U08182','U08183','U08184','U08330'];
 const S=setup();S.cards={...T,U:{...T.U,at:'불',up:2,lv:3,cost:{a:{불:1},t:3}}};
 const rows=[real.I01046,real.U03508,real.U08178].map(x=>x.find(r=>r[3]==='convert_soul'));
 S.effects={U:[rows[1],rows[2]],I:[rows[0]]};initCards(S.cards,S.effects);
 S.players[0].soul={a:{불:9},t:99};put(S,0,'U',0);const u=S.players[0].field[0],H={stat,ev:e=>S.log.push(e)};
 runEffects(S,H,'U',0,['on_soul_cost'],{self:u});eq('144 상태 없음 변환 금지',upkeepOf(S,u),2);
 giveStatus(S,H,u,'응축',2,null,null);runEffects(S,H,'U',0,['on_soul_cost'],{self:u});runEffects(S,H,'I',0,['on_soul_cost'],{self:u});statusTick(S,H);
 eq('144 응축 한 번만 전환',[upkeepOf(S,u),u.soulOv.a.불],[1,2]);statusTick(S,H);eq('144 응축 종료',[upkeepOf(S,u),u.soulOv.a.불],[0,3]);
 giveStatus(S,H,u,'열사',1,null,null);runEffects(S,H,'U',0,['on_soul_cost'],{self:u});statusTick(S,H);statusTick(S,H);
 eq('144 열사 한 번만 전환',[upkeepOf(S,u),u.soulOv.a.불],[1,2]);
 // 실제 데이터 지원 여부는 전체 카드로 초기화 후 확인
 const cards=JSON.parse(fs.readFileSync(new URL('../data/cards.json',import.meta.url)));initCards(cards,real);
 eq('144 전체 16장 지원',ids.map(id=>real[id].every(r=>supported(r,cards[id].t)===true)),Array(16).fill(true));
}

// 묶음 145: 실제 듀얼/1차 강화 카드의 소각 효과, 중복 발동 없음.
{
 const {runEffects}=await import('../effects.js'),real=JSON.parse(fs.readFileSync(new URL('../data/effects.json',import.meta.url))),cards=JSON.parse(fs.readFileSync(new URL('../data/cards.json',import.meta.url)));
 const ids=['I00377','I00378','I00379','I00380','I00381','I00382','I01483','I01484','I01485','I01486','I01487','I01488','I01489','U05600','U05897','U07954','U07955','U07956','U07957'];
 for(const id of ids){
   const S=newGame({cards:{...T,[id]:cards[id]},effects:{[id]:real[id]},decks:[Array(40).fill('L'),Array(40).fill('L')],seed:7});S.attacker=0;S.phase='atk';
   const P=S.players[0],d=cards[id],attrs=Object.keys(d.cost.a),expected=attrs.length>=2?Object.fromEntries(attrs.map(k=>[k,1])):{};
   const total=Object.keys(expected).length+(d.mark==='1'?1:0);
   P.hand=[card(id),null,null,null,null,null];P.soul={a:{},t:0};
   act(S,{t:'burn',h:0});runEffects(S,{ev:e=>S.log.push(e)},id,0,['on_discard'],{sourceCard:P.grave.at(-1)});
   eq('145 실제 소각 '+id,[P.soul.a,P.soul.t,P.grave.at(-1).id],[expected,total,id]);
 }
 initCards(cards,real);eq('145 전체 19장 지원',ids.map(id=>real[id].every(r=>supported(r,cards[id].t)===true)),Array(19).fill(true));
}

// 묶음 146: 상태 설명을 실제 공통 상태 틱으로 연결
{
 const {giveStatus,statusTick}=await import('../effects.js'),real=JSON.parse(fs.readFileSync(new URL('../data/effects.json',import.meta.url))),cards=JSON.parse(fs.readFileSync(new URL('../data/cards.json',import.meta.url)));
 const ids=['U04756','U04758','U04761','U05170','U05177','U05247','U05303','U05311','U05315','U05319','U06288','U06289','U06290','U06291','U06293','U06294','U07027','U07908'];
 const S=setup();S.cards={...T,U:{...T.U,aff:'A',eq:['장비','야수']},V:{...T.V,aff:'A',eq:['장비','마법']},K:{...T.K,aff:'B',eq:['마법']}};S.effects={};initCards(S.cards,S.effects);
 put(S,0,'U',0);put(S,0,'V',1);act(S,{t:'ready'});put(S,1,'K',0);
 const P=S.players[0],u=P.field[0],H={stat,ev:e=>S.log.push(e)},fresh=(name,n=3)=>{u.mods=[];u.st=[];giveStatus(S,H,u,name,n,null,null);return [stat(u,'ap'),stat(u,'dp'),stat(u,'hp')];};
 eq('146 중급분노',fresh('중급분노'),[4,-2,12]);eq('146 중급강화',fresh('중급강화'),[3,1,11]);eq('146 휴식',fresh('휴식'),[1,0,11]);
 u.kills=3;eq('146 광폭화 킬3',fresh('광폭화'),[6,0,14]);u.kills=4;u.mods=[];statusTick(S,H);eq('146 광폭화 재계산',stat(u,'ap'),7);
 eq('146 인커리지 절댓값',fresh('인커리지'),[2,0,10]);eq('146 장비오오라',fresh('장비오오라'),[3,0,11]);eq('146 마법오오라',fresh('마법오오라'),[2,0,10]);eq('146 야수오오라',fresh('야수오오라'),[2,0,10]);
 P.hand=[card('V'),card('K'),card('I'),null,null,null];eq('146 클랜 핸드 필드 자신 포함',fresh('클랜'),[2,1,10]);
 u.mods=[];P.hand=[];statusTick(S,H);eq('146 클랜 수 갱신',[stat(u,'ap'),stat(u,'dp'),stat(u,'hp')],[2,0,10]);
 initCards(cards,real);eq('146 실제 카드 전부 지원',ids.map(id=>real[id].every(r=>supported(r,'U')===true)),Array(18).fill(true));
}

// 묶음 147: 파괴 시 자신의 레벨 이하 양쪽 유닛에게 기술 부여(분리된 두 행).
{
 const {runSkills,statusTick}=await import('../effects.js'),cards=JSON.parse(fs.readFileSync(new URL('../data/cards.json',import.meta.url))),real=JSON.parse(fs.readFileSync(new URL('../data/effects.json',import.meta.url)));
 const ids=Array.from({length:14},(_,i)=>'U'+String(5013+i).padStart(5,'0'));
 const r=real[ids[0]].filter(r=>r[3]==='grant_skill');
 const a=['on_attack','','self','set_attack_power','AP+DP+HP 합계','this_attack','TEST147','P'],b=['on_attack','','self','destroy','자신;mode=소멸','instant','TEST147','P'];
 const S=setup();S.cards={...T,U:{...T.U,lv:2},K:{...T.K,lv:3},Z:{...T.U,sk:'자폭공격',lv:2}};S.effects={U:r,Z:[a,b]};initCards(S.cards,S.effects);
 put(S,0,'U',0);put(S,0,'Z',1);put(S,0,'K',2);act(S,{t:'ready'});put(S,1,'V',0);put(S,1,'K',1);
 const P=S.players[0],Q=S.players[1],u=P.field[0],z=P.field[1],x=Q.field[0],H={stat,ev:e=>S.log.push(e)};
 P.field[0]=null;runSkills(S,H,u,x,['on_destroy'],null,{ap0:new Map(),lost:new Map()});
 eq('147 양 진영 동일 이하 레벨만',[z.gsk?.name,P.field[2].gsk?.name,x.gsk?.name,Q.field[1].gsk?.name],['자폭공격',undefined,'자폭공격',undefined]);
 eq('147 두 행 중복 부여 없음',S.log.filter(e=>e.e==='grantSkill').length,2);
 statusTick(S,H);eq('147 한 턴 뒤 해제',[z.gsk,x.gsk],[null,null]);
 initCards(cards,real);eq('147 14장 지원',ids.map(id=>real[id].every(r=>supported(r,'U')===true)),Array(14).fill(true));
}

// 묶음 148: 처치/파괴 및 공격 시 필드 카드 생성
{
 const {runSkills}=await import('../effects.js'),real=JSON.parse(fs.readFileSync(new URL('../data/effects.json',import.meta.url))),cards=JSON.parse(fs.readFileSync(new URL('../data/cards.json',import.meta.url)));
 const ids=['U03516','U02116','U03256','U06662','U06650','U06654'],S=setup();
 const mk=(n,t='U',rk)=>({...T[t==='M'?'A2':t==='I'?'I':'U'],n,t,rk});
 S.cards={...T,HC:mk('헬크로스','M'),SN:mk('마법눈덩이','M'),P1:mk('펭귄솔져'),P2:mk('펭귄대장'),P3:mk('시프펭귄'),P4:mk('펭귄아처'),B:mk('악령퇴치자','U','B'),LIT:mk('빛의무녀'),C1:mk('캣히어로'),C2:mk('와일드캣'),C3:mk('아리에츠'),C4:mk('아리에츠','U','A'),CAT:{...T.L,n:'동물의휴식처'},OWL:mk('클락아울'),TOOL:mk('수리도구','I'),DARK:{...T.L,at:'암흑'},...Object.fromEntries(ids.map(id=>[id,T.U]))};
 S.effects=Object.fromEntries(ids.map(id=>[id,real[id].filter(r=>r[3]==='create_card')]));initCards(S.cards,S.effects);
 put(S,0,'U',0);const P=S.players[0],Q=S.players[1],u=P.field[0],H={stat,ev:e=>S.log.push(e),summon:(p,id,slot,o)=>p.field[slot]={kind:'U',card:card(id),owner:p.i,slot,acted:!!o.stun},equip:(u,id)=>u.item=card(id)};
 const fire=(id,tr)=>{u.card.id=id;runSkills(S,H,u,null,[tr],null,{ap0:new Map([[u,1]]),lost:new Map()});};
 fire(ids[0],'on_kill');eq('148 헬크로스 맨 뒤 행동불능',[P.field[1].card.id,P.field[1].acted],['HC',true]);
 P.soul.t=1;fire(ids[1],'on_attack');eq('148 남은소울1 마법 두 장',P.field.slice(2,4).map(x=>x?.card.id),['SN','SN']);
 P.field.fill(null);u.kills=3;fire(ids[2],'on_destroy');eq('148 펭귄 순서 및 킬 수',P.field.map(x=>x?.card.id||null),['P1','P2','P3',null,null]);
 P.field.fill(null);Q.hand=[null,card('DARK'),null,null,null,null];fire(ids[3],'on_destroy');eq('148 핸드 슬롯1 비어있으면 미발동',P.field[1],null);
 Q.hand[0]=card('DARK');fire(ids[3],'on_destroy');eq('148 암흑 핸드 악령퇴치자 B',P.field[1].card.id,'B');
 P.field.fill(null);P.back=Array.from({length:4},()=>card('CAT'));fire(ids[4],'on_destroy');eq('148 휴식처4 아리에츠 A',P.field[1].card.id,'C4');
 P.field.fill(null);P.grave=[card('I')];fire(ids[5],'on_destroy');eq('148 소각장 아이템 존재 장착 소환',[P.field[1].card.id,P.field[1].item.id],['OWL','TOOL']);
 initCards(cards,real);eq('148 여섯 카드 지원',ids.map(id=>real[id].every(r=>supported(r,'U')===true)),Array(6).fill(true));
}

// 묶음 149: 일반방어와 동일한 장착 방어기술은 특수 방어만 대체
{
 const {runEffects,skillRows}=await import('../effects.js'),real=JSON.parse(fs.readFileSync(new URL('../data/effects.json',import.meta.url))),cards=JSON.parse(fs.readFileSync(new URL('../data/cards.json',import.meta.url)));
 const ids=Array.from({length:12},(_,i)=>'I'+String(1526+i).padStart(5,'0'));
 const A=['on_attack','','self','modify_stats','ap=+1','this_attack','TEST149',''],D=['on_destroy','','next_ally_field_unit','modify_stats','hp=+1','n_turns:1','TEST149',''];
 const S=setup();S.cards={...T,...Object.fromEntries(ids.map(id=>[id,{...T.I,n:cards[id].n}]))};S.effects={U:[A,D],...Object.fromEntries(ids.map(id=>[id,real[id]]))};initCards(S.cards,S.effects);put(S,0,'U',0);const u=S.players[0].field[0],H={stat,ev:e=>S.log.push(e)};
 eq('149 장착 전 특수 방어',skillRows(S,u,['on_destroy']).length,1);
 for(const id of ids){u.item=card(id);u.mods=[];runEffects(S,H,id,0,['passive'],{unit:u,src:id});eq('149 장착 방어 대체 '+id,[u.gsk?.name,skillRows(S,u,['on_destroy']).length,skillRows(S,u,['on_attack']).length,stat(u,'hp')],['일반방어',0,0,10]);}   // 원작: 기술 주는 아이템은 공격기술도 같이 지움
 u.item=null;eq('149 제거 후 방어 복구',skillRows(S,u,['on_destroy']).length,1);
 initCards(cards,real);eq('149 전체 12장 지원',ids.map(id=>real[id].every(r=>supported(r,'I')===true)),Array(12).fill(true));
}

// 묶음 150: 코인 상태 수치 설명행, 중복 부여 방지
{
 const {giveStatus,statusTick,runEffects}=await import('../effects.js'),real=JSON.parse(fs.readFileSync(new URL('../data/effects.json',import.meta.url))),cards=JSON.parse(fs.readFileSync(new URL('../data/cards.json',import.meta.url)));
 const ids=['U04755','U04757','U04767','U04768','U04769','U04770','U04820','U04821','U04822'];
 const S=setup();S.cards={...T,U:{...T.U,coin:'+C1 / 0 / +C1'}};S.effects={U:ids.slice(0,3).map(id=>real[id].find(r=>r[0]==='passive'))};initCards(S.cards,S.effects);put(S,0,'U',0);const u=S.players[0].field[0],H={stat,ev:e=>S.log.push(e)};
 giveStatus(S,H,u,'중급저주',1,null,null);runEffects(S,H,'U',0,['passive'],{self:u});
 eq('150 중급저주 확률 한 번',[u.mods.filter(m=>m.s==='rate').length,u.mods.find(m=>m.s==='rate')?.d],[1,-0.3]);
 u.mods=[];statusTick(S,H);eq('150 한 턴 코인확률 종료',u.st.length,0);
 giveStatus(S,H,u,'하급행운',3,null,null);eq('150 하급행운 확률 +20%',u.mods.find(m=>m.s==='rate')?.d,0.2);
 giveStatus(S,H,u,'코인증여',3,null,null);runEffects(S,H,'U',0,['passive'],{self:u});eq('150 코인증여 중복 없음',[u.stCoin.ap,u.stCoin.hp,u.coinEff.ap.n,u.coinEff.hp.n],[2,2,3,3]);
 initCards(cards,real);eq('150 아홉 장 지원',ids.map(id=>real[id].every(r=>supported(r,'U')===true)),Array(9).fill(true));
}

// 묶음 151: 전투 장착(처치, 복사, 랜덤)
{
 const {runSkills}=await import('../effects.js'),real=JSON.parse(fs.readFileSync(new URL('../data/effects.json',import.meta.url))),cards=JSON.parse(fs.readFileSync(new URL('../data/cards.json',import.meta.url)));
 const ids=['U03299','U03304','U04195','U05012','U06236','U07188'],S=setup();
 const names=['산타의썰매','정령의갑주','고대의반지','고대의벨트','고대의신발','고대의검','고대의갑옷','고대의투구','용기의정령','지혜의정령','사랑의정령','산호창','거인의곤봉','붉은이슬','허수아비','모조단검'];
 S.cards={...T,...Object.fromEntries(names.map((n,i)=>['IT'+i,{...T.I,n}])),...Object.fromEntries(ids.map(id=>[id,T.U]))};S.effects=Object.fromEntries(ids.map(id=>[id,real[id].filter(r=>r[3]==='equip_card')]));initCards(S.cards,S.effects);
 put(S,0,'U',0);act(S,{t:'ready'});put(S,1,'V',0);const P=S.players[0],Q=S.players[1],u=P.field[0],v=Q.field[0],H={stat,ev:e=>S.log.push(e),equip:(u,id)=>u.item=card(id)};
 const fire=(id,tr,phase=null,ap=1)=>{u.card.id=id;runSkills(S,H,u,v,[tr],phase,{ap0:new Map([[u,ap]]),lost:new Map()});};
 Q.hand=[card('L'),card('IT4'),null,null,null,null];fire(ids[0],'on_attack','pre');eq('151 복사 적 핸드 유지',[u.item.id,Q.hand[1].id],['IT4','IT4']);
 fire(ids[1],'on_kill');eq('151 처치 썰매',u.item.id,'IT0');v.lv=7;fire(ids[2],'on_kill');eq('151 레벨6 이상 투구',u.item.id,'IT7');
 fire(ids[3],'on_attack','pre');eq('151 정령 랜덤 후보', ['IT8','IT9','IT10'].includes(u.item.id),true);
 fire(ids[4],'on_attack','pre');eq('151 선물 공격 전 없음',v.item,undefined);fire(ids[4],'on_attack','post');eq('151 공격 후 지정 후보',['IT11','IT12','IT13','IT14','IT15'].includes(v.item.id),true);
 fire(ids[5],'on_kill');eq('151 정령 갑주 장착',u.item.id,'IT1');fire(ids[3],'on_attack','pre',0);eq('151 AP0 미발동',u.item.id,'IT1');
 initCards(cards,real);eq('151 실제 6장 지원',ids.map(id=>real[id].every(r=>supported(r,'U')===true)),Array(6).fill(true));
}

// 묶음 152: 아스지어 상태는 소울코스트마다 코인 누적(최대5)
{
 const {giveStatus,statusTick,runEffects}=await import('../effects.js'),real=JSON.parse(fs.readFileSync(new URL('../data/effects.json',import.meta.url))),cards=JSON.parse(fs.readFileSync(new URL('../data/cards.json',import.meta.url)));
 const ids=['U03740','U03742','U03743','U03744','U03745'],S=setup();S.cards={...T,U:{...T.U,coin:'+C1 / 0 / -C2'}};S.effects={U:real[ids[0]].filter(r=>r[0]==='on_summon'||r[0]==='on_soul_cost')};initCards(S.cards,S.effects);put(S,0,'U',0);const u=S.players[0].field[0],H={stat,ev:e=>S.log.push(e)};
 eq('152 소환 즉시 증가 없음',[u.st[0].name,u.coinEff?.ap?.n??u.coin.ap.n],['아스지어',1]);
 runEffects(S,H,'U',0,['on_soul_cost'],{self:u,tick:true});statusTick(S,H);eq('152 코인1 누적, 중복 없음',[u.coinEff.ap.n,u.coinEff.dp,u.coinEff.hp.n],[2,null,3]);
 statusTick(S,H);eq('152 다음 코스트 누적',[u.coinEff.ap.n,u.coinEff.hp.n],[3,4]);for(let n=0;n<6;n++)statusTick(S,H);eq('152 코인 5 상한',[u.coinEff.ap.n,u.coinEff.hp.n],[5,5]);
 u.st=[];statusTick(S,H);synergy(S,null);eq('152 상태 해제 후 증가 유지',[u.coinEff.ap.n,u.coinEff.hp.n],[5,5]);
 initCards(cards,real);eq('152 다섯 장 지원',ids.map(id=>real[id].every(r=>supported(r,'U')===true)),Array(5).fill(true));
}

// 묶음 153: 고유 도플갱어, 무랭크 에피소드 판본 선택.
{
 const {runSkills}=await import('../effects.js'),real=JSON.parse(fs.readFileSync(new URL('../data/effects.json',import.meta.url))),cards=JSON.parse(fs.readFileSync(new URL('../data/cards.json',import.meta.url)));
 const ids=['U05898','U05899','U05900','U05901','U05902','U05904'],to=['U00492','U00493','U00494','U00495','U00496','U00498'];
 for(let j=0;j<ids.length;j++){
   const id=ids[j],n=to[j],S=setup();S.cards={...T,[id]:{...T.U,n:cards[id].n,sk:cards[id].sk},[n]:cards[n]};S.effects={[id]:real[id].filter(r=>r[3]==='transform_card')};initCards(S.cards,S.effects);
   put(S,0,id,0);put(S,0,'V',2);const P=S.players[0],u=P.field[0],v=P.field[2],H={stat,ev:e=>S.log.push(e),transform:(x,id)=>P.field[x.slot]={...x,card:card(id)}};
   P.field[0]=null;runSkills(S,H,u,null,['on_destroy'],null,{ap0:new Map(),lost:new Map()});eq('153 에피소드 교체 '+id,P.field[2].card.id,n);
   P.field[2]=v;const stolen={...u,card:card('U'),gsk:{rows:S.effects[id],atk:false}};runSkills(S,H,stolen,null,['on_destroy'],null,{ap0:new Map(),lost:new Map()});eq('153 복사 고유기술 미발동 '+id,P.field[2]===v,true);
 }
 initCards(cards,real);eq('153 실제 6장 지원',ids.map(id=>real[id].every(r=>supported(r,'U')===true)),Array(6).fill(true));
}

// 묶음 154: 자신 파괴 시 잔여 무소울만큼 양 진영 상태 부여
{
 const {runSkills,statusTick}=await import('../effects.js'),real=JSON.parse(fs.readFileSync(new URL('../data/effects.json',import.meta.url))),cards=JSON.parse(fs.readFileSync(new URL('../data/cards.json',import.meta.url)));
 const ids=['U04196','U04197','U04198'],S=setup();S.cards={...T,...Object.fromEntries(ids.map(id=>[id,T.U]))};S.effects=Object.fromEntries(ids.map(id=>[id,real[id].filter(r=>r[3]==='apply_status')]));initCards(S.cards,S.effects);
 put(S,0,'U',0);put(S,0,'V',1);act(S,{t:'ready'});put(S,1,'V',0);const P=S.players[0],Q=S.players[1],u=P.field[0],a=P.field[1],b=Q.field[0],H={stat,ev:e=>S.log.push(e)};
 P.field[0]=null;const fire=(id,n)=>{u.card.id=id;P.soul={a:{},t:n};runSkills(S,H,u,b,['on_destroy'],null,{ap0:new Map(),lost:new Map()});};
 fire(ids[0],0);eq('154 잔여0 미발동',a.st?.length||0,0);
 fire(ids[0],3);eq('154 아군 행운3',[a.st[0].name,a.st[0].total,b.st?.length||0],['하급행운',3,0]);
 fire(ids[1],2);eq('154 아군 강화2',[a.st[1].name,a.st[1].total,stat(a,'ap')],['하급강화',2,2]);
 fire(ids[2],4);eq('154 적군 저주4',[b.st[0].name,b.st[0].total],['하급저주',4]);
 statusTick(S,H);eq('154 다음 틱 남은 턴',b.st[0].left,2);
 initCards(cards,real);eq('154 실제 3장 지원',ids.map(id=>real[id].every(r=>supported(r,'U')===true)),Array(3).fill(true));
}

// 묶음 155: 열사 상태 설명의 조건 표기 변형
{
 const {runEffects,statusTick,upkeepOf}=await import('../effects.js'),real=JSON.parse(fs.readFileSync(new URL('../data/effects.json',import.meta.url))),cards=JSON.parse(fs.readFileSync(new URL('../data/cards.json',import.meta.url)));
 const ids=['U08331','U08333','U08334','U08335','U08336'],S=setup();S.cards={...T,U:{...T.U,at:'불',lv:3,up:0,cost:{a:{불:3},t:3}}};S.effects={U:real[ids[0]].filter(r=>r[0]==='on_summon'||r[0]==='on_soul_cost')};initCards(S.cards,S.effects);S.players[0].soul={a:{불:9},t:99};put(S,0,'U',0);const u=S.players[0].field[0],H={stat,ev:e=>S.log.push(e)};
 eq('155 열사와 휴식 즉시 부여, 소울 아직 그대로',[u.st.map(s=>s.name),upkeepOf(S,u),stat(u,'hp')],[['열사','휴식'],0,11]);
 runEffects(S,H,'U',0,['on_soul_cost'],{self:u,tick:true});statusTick(S,H);eq('155 첫 소울코스트 단 한 번',[upkeepOf(S,u),u.soulOv.a.불],[1,2]);
 runEffects(S,H,'U',0,['on_soul_cost'],{self:u,tick:true});statusTick(S,H);eq('155 열사 종료 후 더 변환 안 함',[upkeepOf(S,u),u.soulOv.a.불],[1,2]);
 initCards(cards,real);eq('155 전체 다섯 장 지원',ids.map(id=>real[id].every(r=>supported(r,'U')===true)),Array(5).fill(true));
}
// 묶음 156: 소각장에 새 카드 복사/생성
{
 const {runEffects,runSkills}=await import('../effects.js'),real=JSON.parse(fs.readFileSync(new URL('../data/effects.json',import.meta.url))),cards=JSON.parse(fs.readFileSync(new URL('../data/cards.json',import.meta.url)));
 const ids=['E00691','M00390','M00461','M00489','M00561','M03607','U03188','U05483'];
 initCards(cards,real);eq('156 실제 소각장 생성 8장',ids.map(id=>real[id].every(r=>supported(r,cards[id].t)===true)),Array(8).fill(true));
 const S=setup();S.cards={...cards,...T};S.effects=real;initCards(S.cards,real);
 put(S,0,'U',0);put(S,0,'V',1);act(S,{t:'ready'});put(S,1,'V',0);const P=S.players[0],Q=S.players[1],u=P.field[0],H={stat,ev:e=>S.log.push(e)};
 P.grave=[];Q.hand=[card('U'),null,card('V'),null,null,null];
 runEffects(S,H,ids[0],0,['on_enchant'],{slotUnit:u,slot:0});eq('156 슬롯 복사',P.grave.map(h=>h.id),['U']);
 runEffects(S,H,ids[2],0,['activated']);eq('156 적 핸드와 필드 복사',P.grave.map(h=>h.id),['U','U','V','V']);
 P.hand=[card('V'),null,null,null,null,null];runEffects(S,H,ids[3],0,['activated']);eq('156 소각장 아래 복사',P.grave[0].id,'V');
 const n=P.grave.length;runEffects(S,H,ids[1],0,['activated']);eq('156 필드 수 생성',P.grave.length-n,3);
 u.kills=2;const m=P.grave.length;runEffects(S,H,ids[4],0,['activated']);eq('156 킬 수 두 배',P.grave.length-m,4);
}
// 묶음 157: 흡혈 공격 표기
{
 const {runSkills}=await import('../effects.js'),real=JSON.parse(fs.readFileSync(new URL('../data/effects.json',import.meta.url))),cards=JSON.parse(fs.readFileSync(new URL('../data/cards.json',import.meta.url)));
 const ids=['I00350','I00383','I00392','I00426','I00486','I00663','I00709','I00842'];
 initCards(cards,real);eq('157 실제 8장',ids.map(id=>real[id].every(r=>supported(r,'I')===true)),Array(8).fill(true));
 const S=setup();S.cards={...T,I:{...T.U,t:'I'}};S.effects={I:real[ids[0]].filter(r=>r[0]==='on_attack')};initCards(S.cards,S.effects);put(S,0,'U',0);act(S,{t:'ready'});put(S,1,'V',0);
 const u=S.players[0].field[0],v=S.players[1].field[0],H={stat,ev:e=>S.log.push(e)};u.item=card('I');
 const fire=(ap,hpDmg)=>runSkills(S,H,u,v,['on_attack'],'post',{ap0:new Map([[u,ap]]),hpDmg,lost:new Map()});
 fire(0,3);eq('157 AP0 미발동',stat(u,'hp'),9);fire(1,0);eq('157 피해0',stat(u,'hp'),9);fire(1,3);eq('157 피해3 올림',stat(u,'hp'),11);
}
// 묶음 158: 치료능력 표기 변형
{
 const {runSkills}=await import('../effects.js'),real=JSON.parse(fs.readFileSync(new URL('../data/effects.json',import.meta.url))),cards=JSON.parse(fs.readFileSync(new URL('../data/cards.json',import.meta.url)));
 const ids=['I00309','I00802','I00945','I01552','U01210'];initCards(cards,real);eq('158 실제 5장',ids.map(id=>real[id].every(r=>supported(r,cards[id].t)===true)),Array(5).fill(true));
 const S=setup();S.cards={...T,I:{...T.U,t:'I'}};S.effects={I:real[ids[0]].filter(r=>r[3]==='reset_stats')};initCards(S.cards,S.effects);put(S,0,'U',0);put(S,0,'V',1);act(S,{t:'ready'});put(S,1,'V',0);
 const u=S.players[0].field[0],a=S.players[0].field[1],v=S.players[1].field[0],H={stat,ev:e=>S.log.push(e)};u.item=card('I');u.dmg=2;a.dmg=3;a.mods.push({s:'ap',d:-1,until:'turn'});
 const fire=ap=>runSkills(S,H,u,v,['on_attack'],'pre',{ap0:new Map([[u,ap]]),lost:new Map()});
 fire(0);eq('158 AP0 회복 안 함',a.dmg,3);fire(1);eq('158 다른 아군 회복',[u.dmg,a.dmg,a.mods.length],[2,0,0]);
}
// 묶음 159: 장착 유닛 레벨별 앞쪽 마법 생성
{
 const {runEffects}=await import('../effects.js'),real=JSON.parse(fs.readFileSync(new URL('../data/effects.json',import.meta.url))),cards=JSON.parse(fs.readFileSync(new URL('../data/cards.json',import.meta.url)));
 const ids=Array.from({length:7},(_,i)=>'I'+String(1177+i).padStart(5,'0'));initCards(cards,real);eq('159 실제 7장',ids.map(id=>real[id].every(r=>supported(r,'I')===true)),Array(7).fill(true));
 const S=setup();S.cards={...cards,...T};S.effects=real;initCards(S.cards,real);put(S,0,'U',0);put(S,0,'V',1);const P=S.players[0],u=P.field[0],v=P.field[1],H={stat,ev:e=>S.log.push(e)};
 const fire=lv=>{u.lv=lv;runEffects(S,H,ids[0],0,['on_equip'],{unit:u,src:ids[0]});};
 const nm=i=>P.field[i]&&P.field[i].card&&S.cards[P.field[i].card.id].n;   // 원작: 유닛 앞이 아니라 필드 맨 뒤
 fire(2);eq('159 레벨2 맨 뒤에 생성',[nm(2),u.slot,v.slot],['데스노트',0,1]);
 fire(4);eq('159 레벨4',nm(3),'마왕강림');
 fire(5);eq('159 레벨5',nm(4),'소울드레인');
 fire(2);eq('159 빈칸 없으면 유지',[nm(0)!=null,nm(4)],[true,'소울드레인']);
}
// 묶음 160: 더블체인은 첫 미장착 아군 한 명에게만 복사
{
 const {runEffects}=await import('../effects.js'),real=JSON.parse(fs.readFileSync(new URL('../data/effects.json',import.meta.url))),cards=JSON.parse(fs.readFileSync(new URL('../data/cards.json',import.meta.url)));
 const ids=Array.from({length:7},(_,i)=>'I'+String(1649+i).padStart(5,'0'));initCards(cards,real);eq('160 실제 7장',ids.map(id=>real[id].every(r=>supported(r,'I')===true)),Array(7).fill(true));
 const S=setup();S.cards={...cards,...T};S.effects=real;initCards(S.cards,real);put(S,0,'U',0);put(S,0,'V',1);put(S,0,'U',2);put(S,0,'V',3);
 const P=S.players[0],a=P.field[0],u=P.field[1],b=P.field[2],c=P.field[3],id=ids[0];u.item=card(id);a.item=card(id);
 const H={stat,ev:e=>S.log.push(e),equip:(v,id,o)=>{v.item=card(id);runEffects(S,H,id,0,['on_equip'],{unit:v,src:id,...o});}};
 runEffects(S,H,id,0,['on_equip'],{unit:u,src:id});eq('160 첫 미장착 유닛만',[a.item.id,b.item?.id,c.item?.id??null],[id,id,null]);
 runEffects(S,H,id,0,['on_equip'],{unit:b,src:id,skipDoubleChain:true});eq('160 복사 연쇄 금지',c.item??null,null);
}
// 156 추가 검증: 엘프 필수 조건은 생성 행에도 적용
{
 const {runEffects}=await import('../effects.js'),real=JSON.parse(fs.readFileSync(new URL('../data/effects.json',import.meta.url))),cards=JSON.parse(fs.readFileSync(new URL('../data/cards.json',import.meta.url)));
 const S=setup();S.cards={...cards,...T};S.effects=real;initCards(S.cards,real);const P=S.players[0],H={stat,ev:e=>S.log.push(e)};
 P.grave=[];runEffects(S,H,'M03612',0,['activated'],{src:'M03612'});eq('156 엘프 없으면 소각장 생성 안 함',P.grave.length,0);
}
// 묶음 161: 손에서 직접 버린 아이템의 아군 HP 증가
{
 const real=JSON.parse(fs.readFileSync(new URL('../data/effects.json',import.meta.url))),cards=JSON.parse(fs.readFileSync(new URL('../data/cards.json',import.meta.url)));
 const ids=Array.from({length:7},(_,i)=>'I'+String(1656+i).padStart(5,'0'));initCards(cards,real);eq('161 실제 7장',ids.map(id=>real[id].every(r=>supported(r,'I')===true)),Array(7).fill(true));
 const S=setup();S.cards={...cards,...T};S.effects=real;initCards(S.cards,real);put(S,0,'U',0);put(S,0,'V',1);const P=S.players[0],h=handAdd(P,card(ids[0]));
 act(S,{t:'burn',h});eq('161 아군 두 유닛 HP 증가',[stat(P.field[0],'hp'),stat(P.field[1],'hp')],[10,10]);eq('161 소각장 이동',P.grave.at(-1).id,ids[0]);
}
// 묶음 162: 장착 유닛 복제, 다음 칸 끼워넣기
{
 const {runEffects}=await import('../effects.js'),real=JSON.parse(fs.readFileSync(new URL('../data/effects.json',import.meta.url))),cards=JSON.parse(fs.readFileSync(new URL('../data/cards.json',import.meta.url)));
 const ids=Array.from({length:7},(_,i)=>'I'+String(1671+i).padStart(5,'0'));initCards(cards,real);eq('162 실제 7장',ids.map(id=>real[id].every(r=>supported(r,'I')===true)),Array(7).fill(true));
 const S=setup();S.cards={...cards,...T};S.effects=real;initCards(S.cards,real);put(S,0,'U',0);put(S,0,'V',1);const P=S.players[0],u=P.field[0],v=P.field[1];u.item=card(ids[0]);
 const H={stat,ev:e=>S.log.push(e),summon:(P,id,slot)=>P.field[slot]={...u,card:card(id),slot,item:null,mods:[],dmg:0}};
 const fire=lv=>{u.lv=lv;runEffects(S,H,ids[0],0,['on_equip'],{unit:u,src:ids[0]});};
 fire(3);eq('162 레벨3 미발동',v.slot,1);fire(2);eq('162 다음 칸 복제',[P.field[1].card.id,P.field[1].item,v.slot],['U',null,2]);
 P.field[3]={kind:'M',slot:3};P.field[4]={kind:'M',slot:4};fire(2);eq('162 필드 가득 차면 미발동',v.slot,2);
}
// 묶음 163: 지정 동명 아이템 핸드 생성
{
 const {runEffects}=await import('../effects.js'),real=JSON.parse(fs.readFileSync(new URL('../data/effects.json',import.meta.url))),cards=JSON.parse(fs.readFileSync(new URL('../data/cards.json',import.meta.url)));
 const ids=Array.from({length:7},(_,i)=>'M'+String(2637+i).padStart(5,'0'));initCards(cards,real);eq('163 실제 7장',ids.map(id=>real[id].every(r=>supported(r,'M')===true)),Array(7).fill(true));
 const S=setup();S.cards={...cards,...T};S.effects=real;initCards(S.cards,real);const P=S.players[0],H={stat,ev:e=>S.log.push(e)};P.hand=[card('U'),null,card('V'),null,null,null];
 runEffects(S,H,ids[0],0,['activated']);eq('163 첫 빈칸 동명 아이템',S.cards[P.hand[1].id].n,'에브게니아');eq('163 생성 아이템 능력치',real[P.hand[1].id][0][4],'ap=+2;hp=+2');
 P.hand=Array.from({length:6},()=>card('U'));runEffects(S,H,ids[1],0,['activated']);eq('163 핸드 가득 차면 생성 안 함',P.hand.map(h=>h.id),Array(6).fill('U'));
}
// 묶음 164: 테이밍 상태 매 턴 아군 수 적용
{
 const {runEffects,statusTick}=await import('../effects.js'),real=JSON.parse(fs.readFileSync(new URL('../data/effects.json',import.meta.url))),cards=JSON.parse(fs.readFileSync(new URL('../data/cards.json',import.meta.url)));
 const ids=Array.from({length:7},(_,i)=>'U'+String(3561+i).padStart(5,'0'));initCards(cards,real);eq('164 실제 7장',ids.map(id=>real[id].every(r=>supported(r,'U')===true)),Array(7).fill(true));
 const S=setup();S.effects={U:real[ids[0]].filter(r=>r[0]==='on_summon'||r[0]==='on_status_start')};initCards(S.cards,S.effects);put(S,0,'U',0);const P=S.players[0],u=P.field[0],H={stat,ev:e=>S.log.push(e)};
 eq('164 혼자일 때 공방0',[stat(u,'ap'),stat(u,'dp')],[0,0]);put(S,0,'V',1);
 u.mods=u.mods.filter(m=>m.until!=='turn');statusTick(S,H);eq('164 아군 1명 공체 증가',[stat(u,'ap'),stat(u,'hp')],[2,10]);
 u.mods=u.mods.filter(m=>m.until!=='turn');statusTick(S,H);eq('164 증가 누적 없음',[stat(u,'ap'),stat(u,'hp')],[2,10]);
}
// 묶음 165: 클라이맥스 덱 장수 십의 자리 갱신
{
 const {statusTick}=await import('../effects.js'),real=JSON.parse(fs.readFileSync(new URL('../data/effects.json',import.meta.url))),cards=JSON.parse(fs.readFileSync(new URL('../data/cards.json',import.meta.url)));
 const ids=Array.from({length:7},(_,i)=>'U'+String(6311+i).padStart(5,'0'));initCards(cards,real);eq('165 실제 7장',ids.map(id=>real[id].every(r=>supported(r,'U')===true)),Array(7).fill(true));
 const S=setup();S.effects={U:real[ids[0]].filter(r=>r[0]==='on_summon'||r[0]==='on_status_start')};initCards(S.cards,S.effects);const P=S.players[0];P.deck=Array.from({length:32},()=>card('V'));put(S,0,'U',0);const u=P.field[0],H={stat,ev:e=>S.log.push(e)};
 eq('165 소환 직후 덱32 HP-3',[stat(u,'hp'),u.st[0].total],[6,Infinity]);
 P.deck.length=19;u.mods=u.mods.filter(m=>m.until!=='turn');statusTick(S,H);eq('165 덱19 HP-1',[stat(u,'hp'),u.st.length],[8,1]);
 P.deck.length=9;u.mods=u.mods.filter(m=>m.until!=='turn');statusTick(S,H);eq('165 덱9 감소0',stat(u,'hp'),9);
}
// 묶음 166: 고유 로드리쉬 상태의 지정 유닛 생성
{
 const {runEffects}=await import('../effects.js'),real=JSON.parse(fs.readFileSync(new URL('../data/effects.json',import.meta.url))),cards=JSON.parse(fs.readFileSync(new URL('../data/cards.json',import.meta.url)));
 const ids=Array.from({length:7},(_,i)=>'U'+String(6981+i).padStart(5,'0'));initCards(cards,real);eq('166 실제 7장',ids.map(id=>real[id].every(r=>supported(r,'U')===true)),Array(7).fill(true));
 const S=setup();S.cards={...cards,...T};S.effects=real;initCards(S.cards,real);put(S,0,'U',0);act(S,{t:'ready'});put(S,1,'V',0);put(S,1,'V',1);const P=S.players[0],u=P.field[0],id=ids[0],eid=real[id].find(r=>r[0]==='on_status_start')[6];
 const H={stat,ev:e=>S.log.push(e),summon:(P,id,slot)=>{P.field[slot]={kind:'U',card:card(id),slot,owner:P.i};}};
 const fire=()=>runEffects(S,H,id,0,['on_status_start'],{self:u,eid,activeStatus:{name:'로드리쉬'}});
 u.card.id=id;fire();eq('166 적 2명 미발동',P.field[1],null);put(S,1,'V',2);u.card.id='U';fire();eq('166 복사 상태 미발동',P.field[1],null);u.card.id=id;fire();eq('166 적 3명 지정 소환',S.cards[P.field[1].card.id].n,'비르투스');
}
// 묶음 167: 낮은 레벨 아이템 장착비 면제 변형
{
 const {freeEquip,equipAll}=await import('../effects.js'),real=JSON.parse(fs.readFileSync(new URL('../data/effects.json',import.meta.url))),cards=JSON.parse(fs.readFileSync(new URL('../data/cards.json',import.meta.url)));
 const ids=['U01669','U02895','U02896','U02897','U02898','U02900','U03698','U04411','U04413','U04705','U05983','U07042','U07043','U07044','U07047','U07783','U07785','U07787','U07789'];
 initCards(cards,real);eq('167 실제 장착 변형',ids.map(id=>real[id].every(r=>supported(r,'U')===true)),Array(ids.length).fill(true));
 const S={cards,effects:real},u={card:{id:'U07783'},lv:4};eq('167 3차 만능 및 낮은 레벨 무료',[equipAll(S,u),freeEquip(S,u,{lv:3}),freeEquip(S,u,{lv:4})],[true,true,false]);
 u.noAbility=true;eq('167 능력 제거',[equipAll(S,u),freeEquip(S,u,{lv:3})],[false,false]);
 u.noAbility=false;u.card.id='U07042';eq('167 면제 표기 변형',freeEquip(S,u,{lv:3}),true);
}
// 묶음 168: 자신을 파괴한 유닛 상대 필드 맨 뒤 이동
{
 const {runSkills}=await import('../effects.js'),real=JSON.parse(fs.readFileSync(new URL('../data/effects.json',import.meta.url))),cards=JSON.parse(fs.readFileSync(new URL('../data/cards.json',import.meta.url)));
 const ids=Array.from({length:7},(_,i)=>'U'+String(8015+i).padStart(5,'0'));initCards(cards,real);eq('168 실제 7장',ids.map(id=>real[id].every(r=>supported(r,'U')===true)),Array(7).fill(true));
 const S=setup();S.cards={...T,U:cards[ids[0]]};S.effects={U:real[ids[0]].filter(r=>r[0]==='on_destroy')};initCards(S.cards,S.effects);
 S.players[0].soul={a:{암흑:99,불:99,물:99,숲:99,금속:99,대지:99,빛:99},t:99};put(S,0,'U',0);act(S,{t:'ready'});put(S,1,'V',0);put(S,1,'V',1);
 const P=S.players[0],Q=S.players[1],u=P.field[0],v=Q.field[0],w=Q.field[1],H={stat,ev:e=>S.log.push(e)};P.field[0]=null;
 const fire=()=>runSkills(S,H,u,v,['on_destroy'],null,{ap0:new Map(),lost:new Map()});
 fire();eq('168 처치 유닛만 맨 뒤로',[v.slot,v.acted,w.slot],[2,true,1]);
 Q.field=[v,w,{...w,slot:2},{...w,slot:3},{...w,slot:4}];v.slot=0;v.acted=false;fire();eq('168 풀필드 미발동',[v.slot,v.acted],[0,false]);
}
// 묶음 169: 자신 파괴 시 지정 마법 핸드 레벨 감소
{
 const {runSkills}=await import('../effects.js'),real=JSON.parse(fs.readFileSync(new URL('../data/effects.json',import.meta.url))),cards=JSON.parse(fs.readFileSync(new URL('../data/cards.json',import.meta.url)));
 const ids=Array.from({length:7},(_,i)=>'U'+String(8582+i).padStart(5,'0'));initCards(cards,real);eq('169 실제 7장',ids.map(id=>real[id].every(r=>supported(r,'U')===true)),Array(7).fill(true));
 const S=setup();S.cards={...cards,...T};S.effects={...real,U:real[ids[0]].filter(r=>r[0]==='on_destroy')};initCards(S.cards,S.effects);put(S,0,'U',0);const P=S.players[0],u=P.field[0],H={stat,ev:e=>S.log.push(e)};
 const find=n=>Object.keys(cards).find(id=>cards[id].n===n&&cards[id].t==='M'),a=card(find('마음속음영')),b=card(find('화룡의공포')),c=card('V');a.lvOv=3;a.costOv={a:{불:1},t:3};b.lvOv=1;b.costOv={a:{불:1},t:1};
 P.hand=[a,null,b,c,null,null];P.field[0]=null;runSkills(S,H,u,null,['on_destroy'],null,{ap0:new Map(),lost:new Map()});
 eq('169 무소울 우선',[a.lvOv,a.costOv],[2,{a:{불:1},t:2}]);eq('169 최소1 및 비대상',[b.lvOv,c.lvOv],[1,undefined]);eq('169 핸드 순서 보존',P.hand[2]===b,true);
}
// 묶음 170: 장착 중 DP★0 고정
{
 const {runEffects,symOf}=await import('../effects.js'),real=JSON.parse(fs.readFileSync(new URL('../data/effects.json',import.meta.url))),cards=JSON.parse(fs.readFileSync(new URL('../data/cards.json',import.meta.url)));
 const ids=['I00120','I00159','I00195','I00243','I00267','I00513'];initCards(cards,real);eq('170 실제 6장',ids.map(id=>real[id].every(r=>supported(r,'I')===true)),Array(6).fill(true));
 const S=setup();S.cards={...T,U:{...T.U,st:'1 / 3 / 9'},I:cards[ids[0]]};S.effects={I:real[ids[0]].filter(r=>r[4]==='dp=★0')};initCards(S.cards,S.effects);put(S,0,'U',0);const u=S.players[0].field[0],H={stat,ev:e=>S.log.push(e)};u.item=card('I');
 runEffects(S,H,'I',0,['passive'],{unit:u,src:'I'});eq('170 고정 0',[stat(u,'dp'),symOf(u,'dp')],[0,'★']);
 u.mods.push({s:'dp',d:5,until:'turn'});eq('170 상승 무효',stat(u,'dp'),0);
 u.mods=u.mods.filter(m=>m.src!=='I');u.item=null;eq('170 장착 해제 후 원래 기호',symOf(u,'dp'),'');
}
// 묶음 171: 연속공격 x 표기 변형
{
 const {runSkills}=await import('../effects.js'),real=JSON.parse(fs.readFileSync(new URL('../data/effects.json',import.meta.url))),cards=JSON.parse(fs.readFileSync(new URL('../data/cards.json',import.meta.url)));
 const ids=['I00149','I00544','I00989','I01043','I01258','I01346'];initCards(cards,real);eq('171 실제 6장',ids.map(id=>real[id].every(r=>supported(r,'I')===true)),Array(6).fill(true));
 const S=setup();S.effects={I:real[ids[0]].filter(r=>r[0]==='on_attack')};initCards(S.cards,S.effects);put(S,0,'U',0);act(S,{t:'ready'});put(S,1,'V',0);const u=S.players[0].field[0],v=S.players[1].field[0];u.item=card('I');u.mods=[];u.apDmg=0;u.flips=null;u.sym={};u.base.ap=4;
 const fire=ap=>{const fx={ap0:new Map([[u,ap]]),lost:new Map()};runSkills(S,{stat:(x,k)=>x===u&&k==='ap'?u.base.ap:stat(x,k),ev:e=>S.log.push(e)},u,v,['on_attack'],'pre',fx);return fx.power;};
 eq('171 AP4 공격력6',fire(4),6);eq('171 AP0 미발동',fire(0),undefined);u.base.ap=1;eq('171 AP1 공격력0',fire(1),0);
}
// 묶음 172: 하급연합 장착 상태의 동일 능력 유닛 수
{
 const {giveStatus,statusTick}=await import('../effects.js'),real=JSON.parse(fs.readFileSync(new URL('../data/effects.json',import.meta.url))),cards=JSON.parse(fs.readFileSync(new URL('../data/cards.json',import.meta.url)));
 const ids=Array.from({length:6},(_,i)=>'I'+String(1541+i).padStart(5,'0'));initCards(cards,real);eq('172 실제 6장',ids.map(id=>real[id].every(r=>supported(r,'I')===true)),Array(6).fill(true));
 const S=setup();S.cards={...T,U:{...T.U,eq:['야수']},V:{...T.V,eq:['장비']}};S.effects={};initCards(S.cards,S.effects);put(S,0,'U',0);put(S,0,'U',1);put(S,0,'V',2);const P=S.players[0],u=P.field[0],H={stat,ev:e=>S.log.push(e)};
 const hp0=stat(u,'hp');giveStatus(S,H,u,'하급연합',2,null,null);eq('172 동일 능력 아군1',stat(u,'hp'),hp0+1);
 P.field[1]=null;u.mods=u.mods.filter(m=>m.src!=='st');statusTick(S,H);eq('172 자신 제외 및 갱신',stat(u,'hp'),hp0);
}
// 묶음 173: 장착 AP 고정 수치
{
 const {runEffects,symOf}=await import('../effects.js'),real=JSON.parse(fs.readFileSync(new URL('../data/effects.json',import.meta.url))),cards=JSON.parse(fs.readFileSync(new URL('../data/cards.json',import.meta.url)));
 const ids=['I00220','I00247','I00260','I00330','I00739'];initCards(cards,real);eq('173 실제 5장',ids.map(id=>real[id].every(r=>supported(r,'I')===true)),Array(5).fill(true));
 const S=setup();S.cards={...T,I:cards[ids[0]]};S.effects={I:real[ids[0]].filter(r=>r[4]==='ap=★8')};initCards(S.cards,S.effects);put(S,0,'U',0);const u=S.players[0].field[0],H={stat,ev:e=>S.log.push(e)};u.item=card('I');
 runEffects(S,H,'I',0,['passive'],{unit:u,src:'I'});eq('173 AP8 고정',[stat(u,'ap'),symOf(u,'ap')],[8,'★']);u.mods.push({s:'ap',d:-5,until:'turn'});eq('173 감소 무효',stat(u,'ap'),8);
 u.mods=u.mods.filter(m=>m.src!=='I');u.item=null;eq('173 장착 해제',symOf(u,'ap'),'');
}
// 묶음 174: 증오/헌신 방어 조건 표기
{
 const {runSkills}=await import('../effects.js'),real=JSON.parse(fs.readFileSync(new URL('../data/effects.json',import.meta.url))),cards=JSON.parse(fs.readFileSync(new URL('../data/cards.json',import.meta.url)));
 const ids=['I00826','I01009','I01019','I01261','I01311'];initCards(cards,real);eq('174 실제 5장',ids.map(id=>real[id].every(r=>supported(r,'I')===true)),Array(5).fill(true));
 const S=setup();S.cards={...T,I:cards[ids[0]],J:cards[ids[1]]};S.effects={I:real[ids[0]].filter(r=>r[0]==='on_destroy'),J:real[ids[1]].filter(r=>r[0]==='on_destroy')};initCards(S.cards,S.effects);put(S,0,'U',0);put(S,0,'V',2);act(S,{t:'ready'});put(S,1,'V',0);put(S,1,'V',2);
 const P=S.players[0],Q=S.players[1],u=P.field[0],a=P.field[2],v=Q.field[0],b=Q.field[2],H={stat,ev:e=>S.log.push(e)};P.field[0]=null;
 const fire=(id,foe)=>{u.item=card(id);runSkills(S,H,u,foe,['on_destroy'],null,{ap0:new Map(),lost:new Map(),foeSlot:0});};
 const h=stat(b,'hp'),ah=stat(a,'hp');fire('I',null);eq('174 상대 없으면 미발동',stat(b,'hp'),h);fire('I',v);eq('174 상대 다음 유닛 HP-1',stat(b,'hp'),h-1);fire('J',v);eq('174 아군 다음 유닛 HP+1',stat(a,'hp'),ah+1);
}
// 묶음 175: 고유 매직스크롤 핸드 생성
{
 const {runSkills}=await import('../effects.js'),real=JSON.parse(fs.readFileSync(new URL('../data/effects.json',import.meta.url))),cards=JSON.parse(fs.readFileSync(new URL('../data/cards.json',import.meta.url)));
 const ids=['U05905','U05906','U05908','U05909','U05910'];initCards(cards,real);eq('175 실제 5장',ids.map(id=>real[id].every(r=>supported(r,'U')===true)),Array(5).fill(true));
 const S=setup();S.cards={...cards,...T,U:{...T.U,sk:'매직스크롤'}};S.effects={...real,U:real[ids[0]].filter(r=>r[0]==='on_destroy')};initCards(S.cards,S.effects);put(S,0,'U',0);act(S,{t:'ready'});put(S,1,'V',0);const P=S.players[0],u=P.field[0],v=S.players[1].field[0],H={stat,ev:e=>S.log.push(e)};P.field[0]=null;P.hand=[card('V'),null,null,null,null,null];
 const fire=foe=>runSkills(S,H,u,foe,['on_destroy'],null,{ap0:new Map(),lost:new Map()});
 fire(null);eq('175 상대 없으면 미발동',handCount(P),1);fire(v);eq('175 지정 마법 첫 빈칸',['라이프드레인','소울드레인','데스메리오트','네크로멘싱','영혼교체'].includes(S.cards[P.hand[1]?.id]?.n),true);
 P.hand=Array.from({length:6},()=>card('V'));fire(v);eq('175 핸드 가득 차면 미발동',P.hand.every(h=>h.id==='V'),true);
}
// 묶음 176: 공격 후 DP 기호 반전
{
 const {symOf,runSkills}=await import('../effects.js'),real=JSON.parse(fs.readFileSync(new URL('../data/effects.json',import.meta.url))),cards=JSON.parse(fs.readFileSync(new URL('../data/cards.json',import.meta.url)));
 const ids=['I00221','U04893','U04919','U08180'];initCards(cards,real);eq('176 실제 4장',ids.map(id=>real[id].every(r=>supported(r,cards[id].t)===true)),Array(4).fill(true));
 const S=setup();S.effects={U:real[ids[1]].filter(r=>r[3]==='flip_symbol')};put(S,0,'U',0);act(S,{t:'ready'});put(S,1,'V',0);const u=S.players[0].field[0],v=S.players[1].field[0],H={stat,ev:e=>S.log.push(e)};
 v.sym.dp='▲';const fx={ap0:new Map([[u,1]]),lost:new Map()};runSkills(S,H,u,v,['on_attack'],'pre',fx);eq('176 공격 전 미반전',symOf(v,'dp'),'▲');runSkills(S,H,u,v,['on_attack'],'post',fx);eq('176 공격 후 반전',symOf(v,'dp'),'▼');
 v.mods=[];v.sym.dp='★';runSkills(S,H,u,v,['on_attack'],'post',fx);eq('176 고정 유지',symOf(v,'dp'),'★');
}
// 묶음 177: 조롱공격 감소한 HP 조건
{
 const {runSkills}=await import('../effects.js'),real=JSON.parse(fs.readFileSync(new URL('../data/effects.json',import.meta.url))),cards=JSON.parse(fs.readFileSync(new URL('../data/cards.json',import.meta.url)));
 const ids=['I00349','I00370','I00512','I00643'];initCards(cards,real);eq('177 실제 4장',ids.map(id=>real[id].every(r=>supported(r,'I')===true)),Array(4).fill(true));
 const S=setup();S.effects={U:real[ids[0]].filter(r=>r[0]==='on_attack')};put(S,0,'U',0);act(S,{t:'ready'});put(S,1,'V',0);const u=S.players[0].field[0],v=S.players[1].field[0],H={stat,ev:e=>S.log.push(e)},a=stat(v,'ap'),h=stat(v,'hp');
 const fire=n=>runSkills(S,H,u,v,['on_attack'],'post',{ap0:new Map([[u,n]]),lost:new Map()});fire(0);eq('177 AP0 미발동',stat(v,'hp'),h);fire(1);eq('177 감소량만 AP 증가',[stat(v,'hp'),stat(v,'ap')],[1,a+h-1]);fire(1);eq('177 HP1 추가 증가 없음',stat(v,'ap'),a+h-1);
}
// 묶음 178: 기술간파 조건
{
 const {runSkills}=await import('../effects.js'),real=JSON.parse(fs.readFileSync(new URL('../data/effects.json',import.meta.url))),cards=JSON.parse(fs.readFileSync(new URL('../data/cards.json',import.meta.url)));
 const ids=['I00940','I00950','U05903','U06292'];initCards(cards,real);eq('178 실제 4장',ids.map(id=>real[id].every(r=>supported(r,cards[id].t)===true)),Array(4).fill(true));
 const S=setup();S.cards={...T,V:{...T.V,st:'3 / 2 / 9',sk:'일반공격'}};S.effects={U:real[ids[0]].filter(r=>r[0]==='on_attack')};put(S,0,'U',0);act(S,{t:'ready'});put(S,1,'V',0);const u=S.players[0].field[0],v=S.players[1].field[0],H={stat,ev:e=>S.log.push(e)},a=stat(v,'ap'),d=stat(v,'dp');
 const fire=()=>runSkills(S,H,u,v,['on_attack'],'pre',{ap0:new Map([[u,1]]),lost:new Map()});fire();eq('178 일반공격 미발동',[stat(v,'ap'),stat(v,'dp')],[a,d]);S.cards.V.sk='흡혈공격';v.sealed='turn';fire();eq('178 봉쇄 미발동',stat(v,'ap'),a);v.sealed=null;fire();eq('178 기술 보유 AP DP0',[stat(v,'ap'),stat(v,'dp')],[0,0]);
}
// 묶음 179: 1차 강화 표시와 실제 소각
{
 const {runEffects}=await import('../effects.js'),real=JSON.parse(fs.readFileSync(new URL('../data/effects.json',import.meta.url))),cards=JSON.parse(fs.readFileSync(new URL('../data/cards.json',import.meta.url)));
 const ids=['U08223','U08224','U08227','U08228','U08229'];initCards(cards,real);eq('179 실제 5장',ids.map(id=>real[id].every(r=>supported(r,'U')===true)),Array(5).fill(true));
 for(const id of ids){const S=newGame({cards:{...T,[id]:cards[id]},effects:{[id]:real[id]},decks:[Array(40).fill('L'),Array(40).fill('L')],seed:7});S.attacker=0;S.phase='atk';const P=S.players[0];P.hand=[card(id),null,null,null,null,null];P.soul={a:{},t:0};act(S,{t:'burn',h:0});runEffects(S,{ev:e=>S.log.push(e)},id,0,['on_discard'],{sourceCard:P.grave.at(-1)});eq('179 소각 무소울1 '+id,[P.soul.t,P.grave.at(-1).id],[1,id]);}
}
// 묶음 180: 다음 턴 모든 속성 유소울
{
 const {runSkills}=await import('../effects.js'),real=JSON.parse(fs.readFileSync(new URL('../data/effects.json',import.meta.url))),cards=JSON.parse(fs.readFileSync(new URL('../data/cards.json',import.meta.url)));
 const ids=['U01197','U03991','U06519','U07379'];initCards(cards,real);eq('180 실제 4장',ids.map(id=>real[id].every(r=>supported(r,'U')===true)),Array(4).fill(true));
 const S=setup();S.effects={U:real[ids[3]],V:real[ids[0]]};put(S,0,'U',0);act(S,{t:'ready'});put(S,1,'V',0);const P=S.players[0],Q=S.players[1],u=P.field[0],v=Q.field[0],H={stat,ev:e=>S.log.push(e)};
 P.nextSoul={a:{},t:0};Q.nextSoul={a:{},t:0};const now=JSON.stringify(P.soul),fire=n=>runSkills(S,H,u,v,['on_attack'],'pre',{ap0:new Map([[u,n]]),lost:new Map()});fire(0);eq('180 AP0 미발동',P.nextSoul,{a:{},t:0});fire(1);const a=Object.fromEntries(['불','물','숲','금속','대지','빛','암흑'].map(k=>[k,1]));eq('180 공격 다음 턴 7속성 및 무소울',P.nextSoul,{a,t:1});eq('180 현재 소울 불변',JSON.stringify(P.soul),now);runSkills(S,H,v,u,['on_defend'],'pre',{ap0:new Map([[v,0]]),lost:new Map()});eq('180 방어 AP0 다음 턴 7속성',Q.nextSoul,{a,t:1});
}
// 묶음 181: 연합공격 수량 문구 변형
{
 const {runSkills}=await import('../effects.js'),real=JSON.parse(fs.readFileSync(new URL('../data/effects.json',import.meta.url))),cards=JSON.parse(fs.readFileSync(new URL('../data/cards.json',import.meta.url)));
 const ids=['I01296','I01307','I01316','U05263','U03020','U03032','U03136','U03180'];initCards(cards,real);eq('181 실제 8장',ids.map(id=>real[id].every(r=>supported(r,cards[id].t)===true)),Array(8).fill(true));
 const S=setup();S.cards={...T,I:cards[ids[0]]};S.effects={U:real[ids[4]].filter(r=>r[0]==='on_attack'),I:real[ids[0]]};put(S,0,'U',0);put(S,0,'U',1);put(S,0,'V',2);act(S,{t:'ready'});put(S,1,'U',0);const P=S.players[0],u=P.field[0],v=S.players[1].field[0],H={stat,ev:e=>S.log.push(e)};P.field[2].item=card('I');
 const fire=()=>{const fx={ap0:new Map([[u,1]]),lost:new Map(),bonus:0};runSkills(S,H,u,v,['on_attack'],'pre',fx);return fx.bonus;};eq('181 다른 아군 2명(장착 포함)',fire(),2);P.field[1].sealed='turn';eq('181 봉쇄 제외',fire(),1);P.field[2].item=null;eq('181 자기 및 적 제외',fire(),0);
}
// 묶음 182: 특정 아이템 장착 상성
{
 const real=JSON.parse(fs.readFileSync(new URL('../data/effects.json',import.meta.url))),cards=JSON.parse(fs.readFileSync(new URL('../data/cards.json',import.meta.url)));
 const ids=['U02887','U03069','U03086'];initCards(cards,real);eq('182 실제 3장',ids.map(id=>real[id].every(r=>supported(r,'U')===true)),Array(3).fill(true));
 const S=setup();const id=ids[0];S.cards={...T,U:{...T.U,n:cards[id].n},I:cards.I00969,J:cards.I00964};S.effects={U:real[id],I:real.I00969,J:real.I00964};put(S,0,'U',0);const u=S.players[0].field[0],h=stat(u,'hp');u.item=card('I');synergyCheck(S);eq('182 양쪽 같은 상성 중복 없음',stat(u,'hp'),h+1);u.item=card('J');synergyCheck(S);eq('182 다른 아이템 미발동',stat(u,'hp'),h);u.item=null;synergyCheck(S);eq('182 제거 후 복귀',stat(u,'hp'),h);
 S.cards.U.n=cards[ids[1]].n;S.effects.U=real[ids[1]];u.item=card('J');const d=stat(u,'dp');synergyCheck(S);eq('182 유닛 장착 상성',stat(u,'dp'),d+1);u.item=null;synergyCheck(S);eq('182 상성 제거',stat(u,'dp'),d);
}
// 묶음 183: 2차 강화 소울코스트 표기
{
 const {secondBoost,runEffects}=await import('../effects.js'),real=JSON.parse(fs.readFileSync(new URL('../data/effects.json',import.meta.url))),cards=JSON.parse(fs.readFileSync(new URL('../data/cards.json',import.meta.url)));
 const ids=['U04696','U04697','U04699','U04701'];initCards(cards,real);eq('183 실제 4장',ids.map(id=>real[id].every(r=>supported(r,'U')===true)),Array(4).fill(true));
 const S=setup();S.cards={...T,U:{...T.U,at:'물'}};S.effects={U:real[ids[0]]};put(S,0,'U',0);const P=S.players[0],u=P.field[0],H={stat,ev:e=>S.log.push(e)};P.nextSoul={a:{},t:0};secondBoost(S,P,H);eq('183 유소울과 무소울 각1',P.nextSoul,{a:{물:1},t:1});const now=JSON.stringify(P.soul);runEffects(S,H,'U',0,['on_soul_cost'],{self:u,unit:u,tick:true});eq('183 중복 생성 없음',[P.nextSoul,JSON.stringify(P.soul)],[{a:{물:1},t:1},now]);u.noAbility=true;secondBoost(S,P,H);eq('183 능력 제거 미발동',P.nextSoul,{a:{물:1},t:1});
}
// 묶음 184: 전투 중 코인 확률 변동
{
 const {runSkills}=await import('../effects.js'),real=JSON.parse(fs.readFileSync(new URL('../data/effects.json',import.meta.url))),cards=JSON.parse(fs.readFileSync(new URL('../data/cards.json',import.meta.url)));
 const ids=['U00948','U05412','U07115','U03305'];initCards(cards,real);eq('184 실제 4장',ids.map(id=>real[id].every(r=>supported(r,'U')===true)),Array(4).fill(true));
 const S=setup();S.effects={U:real[ids[0]],V:real[ids[3]]};put(S,0,'U',0);put(S,0,'V',1);act(S,{t:'ready'});put(S,1,'U',0);put(S,1,'V',1);const P=S.players[0],Q=S.players[1],u=P.field[0],w=P.field[1],v=Q.field[0],z=Q.field[1],H={stat,ev:e=>S.log.push(e)},rate=x=>x.mods.filter(m=>m.s==='rate').reduce((n,m)=>n+m.d,0);
 const fire=n=>runSkills(S,H,u,v,['on_attack'],'pre',{ap0:new Map([[u,n]]),lost:new Map()});fire(0);eq('184 AP0 미발동',[rate(w),rate(z)],[0,0]);fire(1);eq('184 양 진영 확률 변화',[rate(u),rate(w),rate(v),rate(z)],[.2,.2,-.2,-.2]);
 P.field[1]=null;z.acted=true;runSkills(S,H,w,v,['on_destroy'],null,{ap0:new Map(),lost:new Map()});eq('184 파괴시 행동가능 적군만',[rate(v),rate(z)],[-.7,-.2]);eq('184 턴 종료 해제',v.mods.filter(m=>m.s==='rate').every(m=>m.until==='turn'),true);
}
// 묶음 185: 망각 3턴 기술 차단, 코인 수 감소
{
 const {giveStatus,statusTick,skillRows}=await import('../effects.js'),real=JSON.parse(fs.readFileSync(new URL('../data/effects.json',import.meta.url))),cards=JSON.parse(fs.readFileSync(new URL('../data/cards.json',import.meta.url)));
 const ids=['U05715','U05722','U05743','U07818'];initCards(cards,real);eq('185 실제 4장',ids.map(id=>real[id].every(r=>supported(r,'U')===true)),Array(4).fill(true));
 const S=setup();S.effects={U:real[ids[0]]};put(S,0,'U',0);const u=S.players[0].field[0],H={stat,ev:e=>S.log.push(e)};u.coin={ap:{n:2},dp:{n:1},hp:null};const count=()=>[u.coinEff?.ap?.n??u.coin.ap.n,u.coinEff?.dp?.n??u.coin.dp.n,skillRows(S,u,['on_attack','on_defend']).length];
 giveStatus(S,H,u,'망각',3,'U','X07983');eq('185 즉시 망각',[...count()],[1,0,0]);for(let i=0;i<2;i++){u.mods=u.mods.filter(m=>m.until!=='turn');statusTick(S,H);eq('185 유지 '+i,count(),[1,0,0]);}
 u.mods=u.mods.filter(m=>m.until!=='turn');statusTick(S,H);synergyCheck(S);eq('185 4턴째 코인 기술 복귀',count(),[2,1,3]);S.inBattle=true;giveStatus(S,H,u,'망각',3,'U','X07983');eq('185 배틀 중 즉시 코인 감소',count(),[1,0,0]);giveStatus(S,H,u,'망각',3,'U','X07983');eq('185 상태 갱신 중복 감소 없음',count(),[1,0,0]);
}
// 묶음 186: 플래툰어택
{
 const {runSkills}=await import('../effects.js'),real=JSON.parse(fs.readFileSync(new URL('../data/effects.json',import.meta.url))),cards=JSON.parse(fs.readFileSync(new URL('../data/cards.json',import.meta.url)));
 const ids=['U07255','U07261','U07267','U07269'];initCards(cards,real);eq('186 실제 4장',ids.map(id=>real[id].every(r=>supported(r,'U')===true)),Array(4).fill(true));
 const S=setup();S.cards={...T,U:{...T.U,aff:'A'},V:{...T.V,aff:'A'},K:{...T.K,aff:'B'},I:{...T.I,aff:'A'}};S.effects={U:real[ids[0]].filter(r=>r[0]==='on_attack')};put(S,0,'U',0);put(S,0,'V',1);put(S,0,'K',2);act(S,{t:'ready'});put(S,1,'V',0);const P=S.players[0],u=P.field[0],a=P.field[1],b=P.field[2],v=S.players[1].field[0],H={stat,ev:e=>S.log.push(e)};P.hand=[card('V'),null,card('K'),card('I'),null,null];const cur=()=>[u,a,b,v].map(x=>[stat(x,'ap'),stat(x,'hp')]);const old=cur();
 const fire=n=>runSkills(S,H,u,v,['on_attack'],'pre',{ap0:new Map([[u,n]]),lost:new Map()});fire(0);eq('186 AP0 미발동',cur(),old);fire(1);eq('186 같은 소속 다른 아군만',cur(),old.map((x,i)=>i===1?x.map(n=>n+1):x));eq('186 핸드 유닛만',P.hand.map(h=>h?.hm?.length||0),[2,0,0,0,0,0]);eq('186 핸드 효과 영구 아님',P.hand[0].hm.every(m=>!m.perm),true);
}
// 묶음 187: 게더마인드 소울코스트
{
 const {giveStatus,statusTick,upkeepOf,runEffects}=await import('../effects.js'),real=JSON.parse(fs.readFileSync(new URL('../data/effects.json',import.meta.url))),cards=JSON.parse(fs.readFileSync(new URL('../data/cards.json',import.meta.url)));
 const ids=['U06526','U06527','U06528','U06530'];initCards(cards,real);eq('187 실제 4장',ids.map(id=>real[id].every(r=>supported(r,'U')===true)),Array(4).fill(true));
 const S=setup();S.cards={...T,U:{...T.U,up:1}};S.effects={U:real[ids[0]]};put(S,0,'U',0);const u=S.players[0].field[0];u.mods=[];const H={stat,ev:e=>S.log.push(e)},a=stat(u,'ap'),h=stat(u,'hp'),back=()=>{u.upd=u.updBack||0;u.lv=u.lvBack??u.lv;u.soulOv=u.soulBack?.v;delete u.updBack;delete u.lvBack;delete u.soulBack;u.mods=u.mods.filter(m=>m.until!=='turn')};S.turn=12;giveStatus(S,H,u,'게더마인드',Infinity,'U','X08316');eq('187 소환 직후 비용 2 공체 2(12-25 원작)',[upkeepOf(S,u),stat(u,'ap'),stat(u,'hp')],[2,a+2,h+2]);back();statusTick(S,H);eq('187 다음 소울코스트도 그 턴만',[upkeepOf(S,u),stat(u,'ap'),stat(u,'hp')],[2,a+2,h+2]);S.turn=23;back();statusTick(S,H);eq('187 23턴 비용3 공체3',[upkeepOf(S,u),stat(u,'ap'),stat(u,'hp')],[3,a+3,h+3]);
}
// 묶음 188: 인첸트 유지턴 만료 파괴
{
 const real=JSON.parse(fs.readFileSync(new URL('../data/effects.json',import.meta.url))),cards=JSON.parse(fs.readFileSync(new URL('../data/cards.json',import.meta.url)));
 const ids=['E00060','E00611','E00639'];initCards(cards,real);eq('188 실제 3장',ids.map(id=>real[id].every(r=>supported(r,'E')===true)),Array(3).fill(true));
 const fire=(id,ok=true,keep=1)=>{const S=setup();S.cards={...T,E3:{...T.E3}};S.effects={E3:real[id]};put(S,0,'U',0);put(S,0,'V',1);put(S,0,'V',2);S.players[0].field[2].lv=2;S.players[0].ench[0]=[{card:card('E3'),owner:0,keep,ok,up:0,placedTurn:S.turn}];act(S,{t:'ready'});act(S,{t:'ready'});return S.players[0].field.slice(0,3).map(Boolean);};
 eq('188 만료 아군 전체 파괴',fire(ids[0]),[false,false,false]);eq('188 슬롯만 파괴',fire(ids[1]),[false,true,true]);eq('188 같은 레벨 다른 유닛만 파괴',fire(ids[2]),[true,false,true]);eq('188 미납 만료 미발동',fire(ids[0],false),[true,true,true]);eq('188 유지턴 남으면 미발동',fire(ids[0],true,2),[true,true,true]);
}
// 묶음 189: 지정 지형 수 인첸트
{
 const {runEffects}=await import('../effects.js'),real=JSON.parse(fs.readFileSync(new URL('../data/effects.json',import.meta.url))),cards=JSON.parse(fs.readFileSync(new URL('../data/cards.json',import.meta.url)));
 const ids=Array.from({length:7},(_,i)=>'E'+String(817+i).padStart(5,'0'));initCards(cards,real);eq('189 실제 7장',ids.map(id=>real[id].every(r=>supported(r,'E')===true)),Array(7).fill(true));
 const S=setup();S.cards={...T,L:{...T.L,n:'고대지하신전'},B:{...T.L,n:'다른 지형'}};S.effects={E3:real[ids[0]]};put(S,0,'U',0);const P=S.players[0],u=P.field[0],H={stat,ev:e=>S.log.push(e)},a=stat(u,'ap'),h=stat(u,'hp');P.back=[card('L'),card('B'),card('L')];runEffects(S,H,'E3',0,['on_enchant'],{slotUnit:u,src:'E3'});eq('189 지정 지형 2장 공체2',[stat(u,'ap'),stat(u,'hp')],[a+2,h+2]);
 P.ench[0]=[{card:card('E3'),owner:0,keep:1,ok:true,up:0,placedTurn:S.turn}];act(S,{t:'ready'});act(S,{t:'ready'});eq('189 만료 후 다음 턴 무소울2 추가',P.soul.t,5);eq('189 소각 1회',P.grave.filter(h=>h.id==='E3').length,1);
}
// 묶음 190: 핫윈드
{
 const {runSkills}=await import('../effects.js'),real=JSON.parse(fs.readFileSync(new URL('../data/effects.json',import.meta.url))),cards=JSON.parse(fs.readFileSync(new URL('../data/cards.json',import.meta.url)));
 const ids=['U04259','U04260','U04261','U04262'];initCards(cards,real);eq('190 실제 4장',ids.map(id=>real[id].every(r=>supported(r,'U')===true)),Array(4).fill(true));
 const S=setup();S.cards={...T,A2:{...T.A2,at:'불',cost:{a:{불:1},t:2}},E3:{...T.E3,at:'물',cost:{a:{물:1},t:1}}};S.effects={U:real[ids[0]].filter(r=>r[0]==='on_destroy')};put(S,0,'U',0);act(S,{t:'ready'});put(S,1,'V',0);const P=S.players[0],Q=S.players[1],u=P.field[0],v=Q.field[0],H={stat,ev:e=>S.log.push(e)};P.field[0]=null;Q.hand=[card('V'),null,card('A2'),card('E3'),null,null];
 const fire=foe=>runSkills(S,H,u,foe,['on_destroy'],null,{ap0:new Map(),lost:new Map()});fire(null);eq('190 상대 없이 미발동',Q.hand[2].costOv,undefined);fire(v);eq('190 첫 대상 유소울2',[Q.hand[2].costOv,Q.hand[2].lvOv,Q.hand[2].lvPerm],[{a:{불:3},t:4},4,true]);eq('190 나머지 카드 무변화',[Q.hand[0].costOv,Q.hand[3].costOv],[undefined,undefined]);Q.hand[2]=null;fire(v);eq('190 인첸트 유소울2',Q.hand[3].costOv,{a:{물:3},t:3});
}
// 묶음 191: 원문 명시 상성 상대 데이터 연결
{
 const real=JSON.parse(fs.readFileSync(new URL('../data/effects.json',import.meta.url))),cards=JSON.parse(fs.readFileSync(new URL('../data/cards.json',import.meta.url)));
 const ids=['I00965','I00966','I00967','I00968','I00973','I00975'];initCards(cards,real);eq('191 실제 6장',ids.map(id=>real[id].every(r=>supported(r,'I')===true)),Array(6).fill(true));
 const S=setup();S.cards={...T,U:{...T.U,n:'골렘제작자'},I:cards.I00967};S.effects={U:real.U03086,I:real.I00967};put(S,0,'U',0);put(S,0,'V',1);const P=S.players[0],u=P.field[0],v=P.field[1],a=stat(u,'ap'),b=stat(v,'ap');u.item=card('I');v.item=card('I');synergyCheck(S);eq('191 명시 상성만 및 중복 방지',[stat(u,'ap'),stat(v,'ap')],[a+1,b]);u.item=null;synergyCheck(S);eq('191 장착 해제',stat(u,'ap'),a);
}
// 묶음 192: 다음 턴 자기 속성 소울
{
 const {runSkills}=await import('../effects.js'),real=JSON.parse(fs.readFileSync(new URL('../data/effects.json',import.meta.url))),cards=JSON.parse(fs.readFileSync(new URL('../data/cards.json',import.meta.url)));
 const ids=['I00467','I00636','I00747'];initCards(cards,real);eq('192 실제 3장',ids.map(id=>real[id].every(r=>supported(r,'I')===true)),Array(3).fill(true));
 const S=setup();S.cards={...T,U:{...T.U,at:'물'}};S.effects={I:real[ids[0]]};put(S,0,'U',0);act(S,{t:'ready'});put(S,1,'V',0);const P=S.players[0],u=P.field[0],v=S.players[1].field[0],H={stat,ev:e=>S.log.push(e)};u.item=card('I');P.nextSoul={a:{},t:0};const now=JSON.stringify(P.soul);
 const fire=n=>runSkills(S,H,u,v,['on_attack'],'pre',{ap0:new Map([[u,n]]),lost:new Map()});fire(0);eq('192 AP0 미발동',P.nextSoul,{a:{},t:0});fire(1);eq('192 다음턴 속성1 총1',[P.nextSoul,JSON.stringify(P.soul)],[{a:{물:1},t:1},now]);
}
// 묶음 193: 장비 또는 야수 중급중독
{
 const {runSkills}=await import('../effects.js'),real=JSON.parse(fs.readFileSync(new URL('../data/effects.json',import.meta.url))),cards=JSON.parse(fs.readFileSync(new URL('../data/cards.json',import.meta.url)));
 const ids=['I01024','U03723','U03906'];initCards(cards,real);eq('193 실제 3장',ids.map(id=>real[id].every(r=>supported(r,id[0])===true)),Array(3).fill(true));
 const fire=(type,n)=>{const S=setup();S.cards={...T,V:{...T.V,eq:[type]}};S.effects={U:real[ids[2]]};put(S,0,'U',0);act(S,{t:'ready'});put(S,1,'V',0);const u=S.players[0].field[0],v=S.players[1].field[0],H={stat,ev:e=>S.log.push(e)};runSkills(S,H,u,v,['on_attack'],'post',{ap0:new Map([[u,n]]),lost:new Map()});return [!!v.st?.some(x=>x.name==='중급중독'),stat(v,'hp')];};
 eq('193 장비',fire('장비',1),[true,6]);eq('193 야수',fire('야수',1),[true,6]);eq('193 마법 제외',fire('마법',1),[false,9]);eq('193 AP0 제외',fire('장비',0),[false,9]);
}
// 묶음 194: 일반공격이 아닌 상대 추가 피해
{
 const {runSkills}=await import('../effects.js'),real=JSON.parse(fs.readFileSync(new URL('../data/effects.json',import.meta.url))),cards=JSON.parse(fs.readFileSync(new URL('../data/cards.json',import.meta.url)));
 const ids=['I01259','U04881','U05268'];initCards(cards,real);eq('194 실제 3장',ids.map(id=>real[id].every(r=>supported(r,id[0])===true)),Array(3).fill(true));
 const fire=(sk,ap,sealed=false)=>{const S=setup();S.cards={...T,V:{...T.V,sk}};S.effects={U:real[ids[2]]};put(S,0,'U',0);act(S,{t:'ready'});put(S,1,'V',0);const u=S.players[0].field[0],v=S.players[1].field[0];if(sealed)v.sealed='turn';const fx={ap0:new Map([[u,ap]]),lost:new Map(),bonus:0};runSkills(S,{stat,ev:e=>S.log.push(e)},u,v,['on_attack'],'pre',fx);return fx.bonus;};
 eq('194 특수기술',fire('광분공격',1),1);eq('194 일반공격',fire('일반공격',1),0);eq('194 AP0',fire('광분공격',0),0);eq('194 봉쇄',fire('광분공격',1,true),0);
}
// 묶음 195: 적 다음 턴 무소울 감소
{
 const {runEffects}=await import('../effects.js'),real=JSON.parse(fs.readFileSync(new URL('../data/effects.json',import.meta.url))),cards=JSON.parse(fs.readFileSync(new URL('../data/cards.json',import.meta.url)));
 const ids=['M00020','M00798','M01207'];initCards(cards,real);eq('195 실제 3장',ids.map(id=>real[id].every(r=>supported(r,'M')===true)),Array(3).fill(true));
 const S=setup();S.cards={...cards,...T,U:{...T.U,lv:4,cost:{a:{},t:4},up:4},V:{...T.V,up:2},L:{...T.L,n:'나무'},L2:{...T.L,n:'돌산'},L3:{...T.L,n:'바다밑'}};S.effects=real;const P=S.players[0],Q=S.players[1],H={stat,ev:e=>S.log.push(e)};
 Q.hand=[{...card('U'),lvOv:3,costOv:{a:{},t:3},episodeBack:{},episodeUp:1},card('V'),card('A2'),null,null,null];Q.back=[card('L'),card('L2'),card('L3')];P.nextSoul={a:{},t:0};Q.nextSoul={a:{불:1},t:0};const now=JSON.stringify(Q.soul);
 const fire=id=>runEffects(S,H,id,0,['activated'],{src:id});
 fire(ids[0]);eq('195 고정 감소',Q.nextSoul.t,-2);fire(ids[1]);eq('195 최고 유지비 감소',Q.nextSoul.t,-5);fire(ids[2]);eq('195 같은 이름 길이 지형 두 장',Q.nextSoul.t,-7);
 Q.hand.fill(null);Q.back=[];fire(ids[1]);fire(ids[2]);eq('195 대상 없음 및 현재 소울 불변',[Q.nextSoul,P.nextSoul,JSON.stringify(Q.soul)],[{a:{불:1},t:-7},{a:{},t:0},now]);
}
// 묶음 196: 추가 피해 수치 표기
{
 const {runSkills}=await import('../effects.js'),real=JSON.parse(fs.readFileSync(new URL('../data/effects.json',import.meta.url))),cards=JSON.parse(fs.readFileSync(new URL('../data/cards.json',import.meta.url)));
 const ids=['U07858','U07859','U07861'];initCards(cards,real);eq('196 실제 3장',ids.map(id=>real[id].every(r=>supported(r,'U')===true)),Array(3).fill(true));
 const fire=(id,lv,sk,ap=1)=>{const S=setup();S.cards={...T,V:{...T.V,sk}};S.effects={U:real[id]};put(S,0,'U',0);act(S,{t:'ready'});put(S,1,'V',0);const u=S.players[0].field[0],v=S.players[1].field[0];u.lv=2;v.lv=lv;const fx={ap0:new Map([[u,ap]]),lost:new Map(),bonus:0};runSkills(S,{stat,ev:e=>S.log.push(e)},u,v,['on_attack'],'pre',fx);return fx.bonus;};
 eq('196 용맹공격',[fire(ids[0],1),fire(ids[0],2),fire(ids[0],3),fire(ids[0],3,undefined,0)],[0,1,1,0]);
 eq('196 공포공격',[fire(ids[1],1),fire(ids[1],2),fire(ids[1],3)],[1,1,0]);
 eq('196 기술감지',[fire(ids[2],2,'광분공격'),fire(ids[2],2,'일반공격'),fire(ids[2],2,'광분공격',0)],[1,0,0]);
}
// 묶음 197: 다음 턴 자기 속성 소울 표기
{
 const {runSkills}=await import('../effects.js'),real=JSON.parse(fs.readFileSync(new URL('../data/effects.json',import.meta.url))),cards=JSON.parse(fs.readFileSync(new URL('../data/cards.json',import.meta.url)));
 const ids=['I00877','I00915'];initCards(cards,real);eq('197 실제 2장',ids.map(id=>real[id].every(r=>supported(r,'I')===true)),Array(2).fill(true));
 const fire=(id,at,n)=>{const S=setup();S.cards={...T,U:{...T.U,at}};S.effects={I:real[id]};put(S,0,'U',0);act(S,{t:'ready'});put(S,1,'V',0);const P=S.players[0],u=P.field[0],v=S.players[1].field[0];u.item=card('I');P.nextSoul={a:{},t:0};const now=JSON.stringify(P.soul);runSkills(S,{stat,ev:e=>S.log.push(e)},u,v,['on_attack'],'pre',{ap0:new Map([[u,n]]),lost:new Map()});return [P.nextSoul,JSON.stringify(P.soul)===now];};
 eq('197 불 속성',fire(ids[0],'불',1),[{a:{불:1},t:1},true]);eq('197 AP0',fire(ids[0],'불',0),[{a:{},t:0},true]);eq('197 무 속성',fire(ids[1],'무',1),[{a:{},t:1},true]);
}
// 묶음 198: 슬롯 상태 유무 분기
{
 const {runEffects}=await import('../effects.js'),real=JSON.parse(fs.readFileSync(new URL('../data/effects.json',import.meta.url))),cards=JSON.parse(fs.readFileSync(new URL('../data/cards.json',import.meta.url)));
 const ids=['E00617','E00740'];initCards(cards,real);eq('198 상태 분기 효과 지원',ids.map(id=>real[id].every(r=>supported(r,'E')===true)),[true,true]);
 const fire=(id,has)=>{const S=setup();S.cards={...T,E:cards[id]};S.effects={E:real[id]};put(S,0,'U',0);const u=S.players[0].field[0];u.st=has?[{name:'휴식',left:2}]:[];runEffects(S,{stat,ev:e=>S.log.push(e)},'E',0,['on_enchant'],{slotUnit:u});return u.st.filter(x=>x.name!=='휴식').map(x=>[x.name,x.total]);};
 eq('198 빈 상태 하급만',fire(ids[0],false),[['하급중독',2]]);eq('198 상태 중급만',fire(ids[0],true),[['중급중독',2]]);
 eq('198 빈 상태 망각 중급',fire(ids[1],false),[['망각',2],['중급중독',2]]);eq('198 상태 망각 상급',fire(ids[1],true),[['망각',2],['상급중독',2]]);
}
// 묶음 199: 마법 공격력 설정 표기
{
 const {runEffects}=await import('../effects.js'),real=JSON.parse(fs.readFileSync(new URL('../data/effects.json',import.meta.url))),cards=JSON.parse(fs.readFileSync(new URL('../data/cards.json',import.meta.url)));
 const ids=['M00062','M02770','M03034'];initCards(cards,real);eq('199 실제 3장',ids.map(id=>real[id].every(r=>supported(r,'M')===true)),[true,true,true]);
 const fire=id=>{const S=setup();S.cards={...T,U:{...T.U,eq:['장비'],up:2},V:{...T.V,eq:['야수'],up:0},A2:cards[id]};S.effects={A2:real[id]};put(S,0,'U',0);put(S,0,'V',1);act(S,{t:'ready'});put(S,1,'V',0);const a=S.players[0].field[0],b=S.players[0].field[1],v=S.players[1].field[0],before=[stat(a,'ap'),stat(a,'dp'),stat(b,'ap'),stat(v,'hp')];runEffects(S,{stat,ev:e=>S.log.push(e)},'A2',0,['activated']);return {before,after:[stat(a,'ap'),stat(b,'ap'),stat(v,'ap'),stat(v,'hp')]};};
 const a=fire(ids[0]);eq('199 장비 AP에 DP 더함',[a.after[0],a.after[1]],[a.before[0]+a.before[1],a.before[2]]);
 const b=fire(ids[1]);eq('199 양쪽 유지비로 설정',b.after.slice(0,3),[2,0,0]);
 const c=fire(ids[2]);eq('199 적 AP 고정0 HP 감소',c.after.slice(2),[0,c.before[3]-5]);
}
// 묶음 200: 상대 DP를 AP에 더한 직접 공격
{
 const {runSkills}=await import('../effects.js'),real=JSON.parse(fs.readFileSync(new URL('../data/effects.json',import.meta.url))),cards=JSON.parse(fs.readFileSync(new URL('../data/cards.json',import.meta.url))),ids=['U07478','U07583','U08212'];
 initCards(cards,real);eq('200 실제 3장',ids.map(id=>real[id].every(r=>supported(r,'U')===true)),[true,true,true]);
 const fire=(id,n)=>{const S=setup();S.effects={U:real[id]};put(S,0,'U',0);act(S,{t:'ready'});put(S,1,'V',0);const u=S.players[0].field[0],v=S.players[1].field[0],fx={ap0:new Map([[u,n]]),lost:new Map(),power:null};runSkills(S,{stat,ev:e=>S.log.push(e)},u,v,['on_attack'],'pre',fx);return [fx.power,!!fx.ignoreDp,stat(u,'ap')+Math.max(0,stat(v,'dp'))];};
 for(const id of ids){const a=fire(id,1);eq('200 직접 공격 '+id,a.slice(0,2),[a[2],true]);eq('200 AP0 제외 '+id,fire(id,0).slice(0,2),[null,false]);}
}
// 묶음 201: 파괴시 상대 섀도우 보유 판정
{
 const {runSkills}=await import('../effects.js'),real=JSON.parse(fs.readFileSync(new URL('../data/effects.json',import.meta.url))),cards=JSON.parse(fs.readFileSync(new URL('../data/cards.json',import.meta.url))),ids=['U06579','U06583','U06584'];initCards(cards,real);eq('201 실제 3장',ids.map(id=>real[id].every(r=>supported(r,'U')===true)),[true,true,true]);
 const fire=(mode)=>{const S=setup();S.effects={U:real[ids[0]]};put(S,0,'U',0);act(S,{t:'ready'});put(S,1,'V',0);const u=S.players[0].field[0],v=S.players[1].field[0];S.ab={V:{sh:mode==='none'?[]:[{c:{b:1,o:0}}]}};if(mode==='removed')v.shGone=[0];if(mode==='sealed')v.noAbility=true;let n=0;runSkills(S,{stat,ev:e=>S.log.push(e),destroy:(P,w)=>{if(w===v)n++;}},u,mode==='nofoe'?null:v,['on_destroy'],null,{ap0:new Map(),lost:new Map()});return n;};
 eq('201 상대 섀도우만 파괴',['yes','none','removed','sealed','nofoe'].map(fire),[1,0,0,0,0]);
}
// 묶음 202: 발동 유닛 레벨 기준 섀도우
{
 const {runEffects}=await import('../effects.js'),real=JSON.parse(fs.readFileSync(new URL('../data/effects.json',import.meta.url))),cards=JSON.parse(fs.readFileSync(new URL('../data/cards.json',import.meta.url))),ids=['U05188','U05189','U05190'];initCards(cards,real);eq('202 실제 3장',ids.map(id=>real[id].every(r=>supported(r,'U')===true)),[true,true,true]);
 const S=setup();S.effects={U:real[ids[0]]};put(S,0,'U',0);act(S,{t:'ready'});S.players[1].soul.t=30;for(let j=0;j<4;j++)put(S,1,'V',j);const P=S.players[0],u=P.field[0],Q=S.players[1];u.lv=2;const before=Q.field.slice(0,4).map(v=>[stat(v,'ap'),stat(v,'dp')]);let killed=false;const H={stat,ev:e=>S.log.push(e),destroy:(p,v)=>{if(v===u){killed=true;p.field[v.slot]=null;}}};runEffects(S,H,'U',0,['activated'],{self:u,src:'U',only:new Set([2,3,4,5])});eq('202 앞 3장 공방 감소 및 자기파괴',[Q.field.slice(0,4).map(v=>[stat(v,'ap'),stat(v,'dp')]),killed],[before.map((a,i)=>a.map(n=>i<3?n-2:n)),true]);
}
// 묶음 203: 장착 AP와 DP 고정
{
 const {runEffects,symOf}=await import('../effects.js'),real=JSON.parse(fs.readFileSync(new URL('../data/effects.json',import.meta.url))),cards=JSON.parse(fs.readFileSync(new URL('../data/cards.json',import.meta.url))),ids=['I00115','I00118'];initCards(cards,real);eq('203 실제 2장',ids.map(id=>real[id].every(r=>supported(r,'I')===true)),[true,true]);
 const fire=id=>{const S=setup();S.effects={I:real[id]};put(S,0,'U',0);const u=S.players[0].field[0],hp=stat(u,'hp');u.item=card('I');runEffects(S,{stat,ev:e=>S.log.push(e)},'I',0,['passive'],{unit:u,src:'I'});return [stat(u,'ap'),stat(u,'dp'),symOf(u,'ap'),symOf(u,'dp'),stat(u,'hp')===hp];};
 eq('203 공방 고정 HP 유지',ids.map(fire),[[9,0,'★','★',true],[8,0,'★','★',true]]);
}
// 묶음 204: 행동가능 첫 아군 공격력 증가
{
 const {runEffects}=await import('../effects.js'),real=JSON.parse(fs.readFileSync(new URL('../data/effects.json',import.meta.url))),cards=JSON.parse(fs.readFileSync(new URL('../data/cards.json',import.meta.url))),ids=['M00273','M00282'];initCards(cards,real);eq('204 실제 2장',ids.map(id=>real[id].every(r=>supported(r,'M')===true)),[true,true]);
 const fire=(id,acted,enemy=true)=>{const S=setup();S.effects={A2:real[id]};put(S,0,'U',0);put(S,0,'U',1);act(S,{t:'ready'});if(enemy)put(S,1,'V',0);const P=S.players[0],u=P.field[0],v=P.field[1],w=S.players[1].field[0];P.hand=[card('L'),null,card('L'),null,card('L'),null];u.acted=acted;v.acted=false;const before=[stat(u,'ap'),stat(v,'ap')],expected=id===ids[0]?3:w?Math.max(0,stat(w,'ap')):0;runEffects(S,{stat,ev:e=>S.log.push(e)},'A2',0,['activated']);return [[stat(u,'ap')-before[0],stat(v,'ap')-before[1]],expected];};
 for(const id of ids){const a=fire(id,false);eq('204 첫 유닛만 '+id,a[0],[a[1],0]);eq('204 행동완료 미발동 '+id,fire(id,true)[0],[0,0]);}eq('204 상대 없음',fire(ids[1],false,false)[0],[0,0]);
}
// 200번 전수 지원 집계에서 추가로 풀린 동일 문구 2장
{
 const {runSkills}=await import('../effects.js'),real=JSON.parse(fs.readFileSync(new URL('../data/effects.json',import.meta.url)));const fire=(id,n)=>{const S=setup();S.effects={U:real[id]};put(S,0,'U',0);act(S,{t:'ready'});put(S,1,'V',0);const u=S.players[0].field[0],v=S.players[1].field[0],fx={ap0:new Map([[u,n]]),lost:new Map(),power:null};runSkills(S,{stat,ev:e=>S.log.push(e)},u,v,['on_attack'],'pre',fx);return [fx.power,!!fx.ignoreDp,stat(u,'ap')+Math.max(0,stat(v,'dp'))];};
 for(const id of ['U08121','U08332']){const a=fire(id,1);eq('200 추가 방어이용 '+id,a.slice(0,2),[a[2],true]);eq('200 추가 AP0 '+id,fire(id,0).slice(0,2),[null,false]);}
}
// 묶음 205: 방어력 차이 추가 피해
{
 const {runSkills}=await import('../effects.js'),real=JSON.parse(fs.readFileSync(new URL('../data/effects.json',import.meta.url))),cards=JSON.parse(fs.readFileSync(new URL('../data/cards.json',import.meta.url))),ids=['I01294','I01318'];initCards(cards,real);eq('205 실제 2장',ids.map(id=>real[id].every(r=>supported(r,'I')===true)),[true,true]);
 const fire=(id,a,b,n)=>{const S=setup();S.effects={I:real[id]};put(S,0,'U',0);act(S,{t:'ready'});put(S,1,'V',0);const u=S.players[0].field[0],v=S.players[1].field[0],fx={ap0:new Map([[u,n]]),lost:new Map(),bonus:0};u.item=card('I');u.base.dp=a;v.base.dp=b;runSkills(S,{stat,ev:e=>S.log.push(e)},u,v,['on_attack'],'pre',fx);return fx.bonus;};
 eq('205 절대차이 및 AP조건',[fire(ids[0],1,5,1),fire(ids[1],5,1,1),fire(ids[0],3,3,1),fire(ids[1],5,1,0)],[4,4,0,0]);
}
// 묶음 206: 야수에게만 적용, 야수제압은 공격 후
{
 const {runSkills}=await import('../effects.js'),real=JSON.parse(fs.readFileSync(new URL('../data/effects.json',import.meta.url))),cards=JSON.parse(fs.readFileSync(new URL('../data/cards.json',import.meta.url))),ids=['I00959','I01063','I01193'];initCards(cards,real);eq('206 실제 3장',ids.map(id=>real[id].every(r=>supported(r,'I')===true)),[true,true,true]);
 const fire=(id,eqt,n,phase)=>{const S=setup();S.cards={...T,V:{...T.V,eq:[eqt]}};S.effects={I:real[id]};put(S,0,'U',0);act(S,{t:'ready'});put(S,1,'V',0);const u=S.players[0].field[0],v=S.players[1].field[0],before=['ap','dp','hp'].map(k=>stat(v,k)),fx={ap0:new Map([[u,n]]),lost:new Map(),bonus:0};u.item=card('I');runSkills(S,{stat,ev:e=>S.log.push(e)},u,v,['on_attack'],phase,fx);return [before,['ap','dp','hp'].map(k=>stat(v,k)),fx.bonus];};
 let a=fire(ids[0],'야수',1,'pre');eq('206 야수조련',a[1],[0,0,a[0][2]]);a=fire(ids[1],'야수',1,'pre');eq('206 제압 공격전 무변화',a[1],a[0]);eq('206 제압 공격후',fire(ids[1],'야수',1,'post')[1],[0,0,1]);
 a=fire(ids[1],'마법',1,'post');eq('206 마법 제외',a[1],a[0]);a=fire(ids[1],'야수',0,'post');eq('206 AP0 제외',a[1],a[0]);eq('206 야수 추가피해',[fire(ids[2],'야수',1,'pre')[2],fire(ids[2],'장비',1,'pre')[2]],[2,0]);
}
// 묶음 207: 준비턴 남은 소울 공격력 합산
{
 const {runSkills}=await import('../effects.js'),real=JSON.parse(fs.readFileSync(new URL('../data/effects.json',import.meta.url))),cards=JSON.parse(fs.readFileSync(new URL('../data/cards.json',import.meta.url))),ids=['I00346','I00376'];initCards(cards,real);eq('207 실제 2장',ids.map(id=>real[id].every(r=>supported(r,'I')===true)),[true,true]);
 const fire=(id,n,own)=>{const S=setup();S.effects={I:real[id]};put(S,0,'U',0);act(S,{t:'ready'});put(S,1,'V',0);const P=S.players[0],u=P.field[0],v=S.players[1].field[0];u.item=card('I');P.soul={a:{},t:n};S.attacker=own?0:1;const fx={ap0:new Map([[u,1]]),lost:new Map(),power:null};runSkills(S,{stat,ev:e=>S.log.push(e)},u,v,['on_attack'],'pre',fx);return [fx.power,stat(u,'ap'),P.soul.t];};
 for(const id of ids){const a=fire(id,3,true),b=fire(id,0,true);eq('207 남은 소울 가산 '+id,a,[a[1]+3,a[1],3]);eq('207 남은 소울 0 '+id,b,[b[1],b[1],0]);eq('207 상대 공격턴 제외 '+id,fire(id,3,false)[0],null);}
}
// 묶음 208: 첫 아군의 현재 공방체를 복제
{
 const {runEffects}=await import('../effects.js'),real=JSON.parse(fs.readFileSync(new URL('../data/effects.json',import.meta.url))),cards=JSON.parse(fs.readFileSync(new URL('../data/cards.json',import.meta.url))),ids=['M00083','M00084'];initCards(cards,real);eq('208 실제 2장',ids.map(id=>real[id].every(r=>supported(r,'M')===true)),[true,true]);
 const fire=(id,empty=false)=>{const S=setup();S.effects={A2:real[id]};if(!empty){put(S,0,'U',0);put(S,0,'V',1);put(S,0,'V',2);put(S,0,'V',3);}act(S,{t:'ready'});put(S,1,'V',0);put(S,1,'V',1);const P=S.players[0],Q=S.players[1],a=P.field[0],arr=[...P.field.slice(0,4),...Q.field.slice(0,2)].filter(Boolean),stats=u=>['ap','dp','hp'].map(k=>stat(u,k));if(a)a.base={ap:7,dp:4,hp:8};const before=arr.map(stats);runEffects(S,{stat,ev:e=>S.log.push(e)},'A2',0,['activated']);return [before,arr.map(stats)];};
 let [before,after]=fire(ids[0]);eq('208 적 첫 유닛만 복제',after,before.map((v,i)=>i===4?before[0]:v));[before,after]=fire(ids[1]);eq('208 아군 둘 셋만 복제',after,before.map((v,i)=>i===1||i===2?before[0]:v));[before,after]=fire(ids[0],true);eq('208 원본 없음 미발동',after,before);
}
// 묶음 209: 방어시 다음 턴 모든 속성 유소울
{
 const {runSkills}=await import('../effects.js'),real=JSON.parse(fs.readFileSync(new URL('../data/effects.json',import.meta.url))),cards=JSON.parse(fs.readFileSync(new URL('../data/cards.json',import.meta.url))),ids=['U00941','U03486'];initCards(cards,real);eq('209 실제 2장',ids.map(id=>real[id].every(r=>supported(r,'U')===true)),[true,true]);
 const fire=id=>{const S=setup();S.effects={U:real[id]};put(S,0,'U',0);act(S,{t:'ready'});put(S,1,'V',0);const P=S.players[0],u=P.field[0],v=S.players[1].field[0],before=JSON.stringify(P.soul);P.nextSoul={a:{불:2},t:3};runSkills(S,{stat,ev:e=>S.log.push(e)},u,v,['on_defend'],'pre',{ap0:new Map([[u,0]]),lost:new Map()});return [P.nextSoul,JSON.stringify(P.soul)===before];};
 for(const id of ids)eq('209 방어시 다음턴 7속성 '+id,fire(id),[{a:{불:3,물:1,숲:1,금속:1,대지:1,빛:1,암흑:1},t:4},true]);
}
// 묶음 210: AP 홀짝 예측
{
 const {runSkills}=await import('../effects.js'),real=JSON.parse(fs.readFileSync(new URL('../data/effects.json',import.meta.url))),cards=JSON.parse(fs.readFileSync(new URL('../data/cards.json',import.meta.url))),ids=['U03513','U03736'];initCards(cards,real);eq('210 실제 2장',ids.map(id=>real[id].every(r=>supported(r,'U')===true)),[true,true]);
 const fire=(id,a,b)=>{const S=setup();S.effects={U:real[id]};put(S,0,'U',0);act(S,{t:'ready'});put(S,1,'V',0);const u=S.players[0].field[0],v=S.players[1].field[0];u.base.ap=a;v.base.ap=b;runSkills(S,{stat,ev:e=>S.log.push(e)},u,v,['on_attack'],'pre',{ap0:new Map([[u,a]]),lost:new Map()});return stat(v,'ap');};
 eq('210 같은 홀짝 및 AP조건',[fire(ids[0],3,5),fire(ids[1],4,2),fire(ids[0],3,4),fire(ids[1],0,2)],[0,0,4,2]);
}
// 묶음 211: 공격복제, 상대 방어력은 정상 적용
{
 const {runSkills}=await import('../effects.js'),real=JSON.parse(fs.readFileSync(new URL('../data/effects.json',import.meta.url))),cards=JSON.parse(fs.readFileSync(new URL('../data/cards.json',import.meta.url))),ids=['U01143','U02611'];initCards(cards,real);eq('211 실제 2장',ids.map(id=>real[id].every(r=>supported(r,'U')===true)),[true,true]);
 const fire=(id,n,a)=>{const S=setup();S.effects={U:real[id]};put(S,0,'U',0);act(S,{t:'ready'});put(S,1,'V',0);const u=S.players[0].field[0],v=S.players[1].field[0];v.base.ap=a;const before=stat(u,'ap'),fx={ap0:new Map([[u,n]]),lost:new Map(),power:null};runSkills(S,{stat,ev:e=>S.log.push(e)},u,v,['on_attack'],'pre',fx);return [fx.power,!!fx.ignoreDp,stat(u,'ap')===before];};
 eq('211 공격력 복제 및 DP 정상',[fire(ids[0],1,8),fire(ids[1],1,0),fire(ids[0],0,8)],[[8,false,true],[0,false,true],[null,false,true]]);
}
// 묶음 212: 마주보는 상대와 AP 비교
{
 const {runSkills}=await import('../effects.js'),real=JSON.parse(fs.readFileSync(new URL('../data/effects.json',import.meta.url))),cards=JSON.parse(fs.readFileSync(new URL('../data/cards.json',import.meta.url))),ids=['U02921','U03091'];initCards(cards,real);eq('212 실제 2장',ids.map(id=>real[id].every(r=>supported(r,'U')===true)),[true,true]);
 const fire=(id,a,b,foe=true)=>{const S=setup();S.effects={U:real[id]};put(S,0,'U',0);act(S,{t:'ready'});put(S,1,'V',0);put(S,1,'V',1);const u=S.players[0].field[0],v=S.players[1].field[1];u.base.ap=a;S.players[1].field[0].base.ap=99;v.base.ap=b;const before=stat(u,'ap');runSkills(S,{stat,ev:e=>S.log.push(e)},u,foe?v:null,['on_attack'],'pre',{ap0:new Map([[u,a]]),lost:new Map()});return stat(u,'ap')-before;};
 eq('212 실제 대면 상대와 비교',[fire(ids[0],5,4),fire(ids[1],4,5),fire(ids[0],4,4),fire(ids[1],0,-1),fire(ids[0],5,4,false)],[3,0,0,0,0]);
}
// 묶음 213: HP 피해를 못 줬을 때 상대 AP 설정
{
 const {runSkills}=await import('../effects.js'),real=JSON.parse(fs.readFileSync(new URL('../data/effects.json',import.meta.url))),cards=JSON.parse(fs.readFileSync(new URL('../data/cards.json',import.meta.url))),ids=['U01088','U02894','U06821'];initCards(cards,real);eq('213 실제 3장',ids.map(id=>real[id].every(r=>supported(r,'U')===true)),[true,true,true]);
 const fire=(id,n,hpDmg,phase)=>{const S=setup();S.effects={U:real[id]};put(S,0,'U',0);act(S,{t:'ready'});put(S,1,'V',0);const u=S.players[0].field[0],v=S.players[1].field[0];v.base.ap=5;const fx={ap0:new Map([[u,n]]),lost:new Map(),hpDmg};runSkills(S,{stat,ev:e=>S.log.push(e)},u,v,['on_attack'],phase,fx);return stat(v,'ap');};
 for(const id of ids)eq('213 피해0 후 적용 '+id,[fire(id,0,0,'post'),fire(id,1,1,'post'),fire(id,1,0,'pre')],[0,5,5]);
}
// 묶음 214: 일반공격 전환 기간과 AP0 예외
{
 const {runSkills}=await import('../effects.js'),real=JSON.parse(fs.readFileSync(new URL('../data/effects.json',import.meta.url))),cards=JSON.parse(fs.readFileSync(new URL('../data/cards.json',import.meta.url))),ids=['U01086','U07854'];initCards(cards,real);eq('214 실제 2장',ids.map(id=>real[id].every(r=>supported(r,'U')===true)),[true,true]);
 const fire=(id,n)=>{const S=setup();S.effects={U:real[id]};put(S,0,'U',0);act(S,{t:'ready'});put(S,1,'V',0);const u=S.players[0].field[0],v=S.players[1].field[0],before=[stat(v,'ap'),stat(v,'hp')],fx={ap0:new Map([[u,n]]),lost:new Map()},H={stat,ev:e=>S.log.push(e)};runSkills(S,H,u,v,['on_attack'],'seal',fx);runSkills(S,H,u,v,['on_attack'],'pre',fx);return [v.sealed||null,stat(v,'ap')-before[0],stat(v,'hp')-before[1]];};
 eq('214 일반공격 일시/영구 및 AP조건',[fire(ids[0],1),fire(ids[0],0),fire(ids[1],0),fire(ids[1],1)],[['turn',0,0],[null,0,0],['perm',-3,-3],[null,0,0]]);
 eq('214 AP0 이하 짧은 표기',fire('U06873',0),['perm',-3,-3]);
}
// 묶음 215: AP-1 후 두 배 공격력
{
 const {runSkills}=await import('../effects.js'),real=JSON.parse(fs.readFileSync(new URL('../data/effects.json',import.meta.url))),cards=JSON.parse(fs.readFileSync(new URL('../data/cards.json',import.meta.url))),ids=['U03788','U03894','U03970','U04181'];initCards(cards,real);eq('215 실제 4장',ids.map(id=>real[id].every(r=>supported(r,'U')===true)),[true,true,true,true]);
 const fire=(id,a)=>{const S=setup();S.effects={U:real[id]};put(S,0,'U',0);act(S,{t:'ready'});put(S,1,'V',0);const u=S.players[0].field[0],v=S.players[1].field[0];u.base.ap=a;const fx={ap0:new Map([[u,a]]),lost:new Map(),power:null};runSkills(S,{stat,ev:e=>S.log.push(e)},u,v,['on_attack'],'pre',fx);return [fx.power,!!fx.ignoreDp,stat(u,'ap')];};
 for(const id of ids)eq('215 두 배 공격 '+id,[fire(id,4),fire(id,1),fire(id,0)],[[6,false,4],[0,false,1],[null,false,0]]);
}
// 묶음 216: DP 차이 추가 피해 표기
{
 const {runSkills}=await import('../effects.js'),real=JSON.parse(fs.readFileSync(new URL('../data/effects.json',import.meta.url))),cards=JSON.parse(fs.readFileSync(new URL('../data/cards.json',import.meta.url))),ids=['U06538','U07317'];initCards(cards,real);eq('216 실제 2장',ids.map(id=>real[id].every(r=>supported(r,'U')===true)),[true,true]);
 const fire=(id,a,b,n)=>{const S=setup();S.effects={U:real[id]};put(S,0,'U',0);act(S,{t:'ready'});put(S,1,'V',0);const u=S.players[0].field[0],v=S.players[1].field[0],fx={ap0:new Map([[u,n]]),lost:new Map(),bonus:0};u.base.dp=a;v.base.dp=b;runSkills(S,{stat,ev:e=>S.log.push(e)},u,v,['on_attack'],'pre',fx);return fx.bonus;};eq('216 DP 절대 차이',[fire(ids[0],1,5,1),fire(ids[1],5,1,1),fire(ids[0],3,3,1),fire(ids[1],5,1,0)],[4,4,0,0]);
}
// 묶음 217: 공격 후 DP 방향 기호 반전
{
 const {runSkills,symOf}=await import('../effects.js'),real=JSON.parse(fs.readFileSync(new URL('../data/effects.json',import.meta.url))),cards=JSON.parse(fs.readFileSync(new URL('../data/cards.json',import.meta.url))),ids=['U07393','U07594'];initCards(cards,real);eq('217 실제 2장',ids.map(id=>real[id].every(r=>supported(r,'U')===true)),[true,true]);
 const fire=(id,sym,n,phase)=>{const S=setup();S.effects={U:real[id]};put(S,0,'U',0);act(S,{t:'ready'});put(S,1,'V',0);const u=S.players[0].field[0],v=S.players[1].field[0];v.sym.dp=sym;runSkills(S,{stat,ev:e=>S.log.push(e)},u,v,['on_attack'],phase,{ap0:new Map([[u,n]]),lost:new Map()});return symOf(v,'dp');};eq('217 반전 및 조건',[fire(ids[0],'▲',1,'post'),fire(ids[1],'▼',1,'post'),fire(ids[0],'★',1,'post'),fire(ids[0],'▲',0,'post'),fire(ids[1],'▲',1,'pre')],['▼','▲','★','▲','▲']);
}
// 묶음 218: AP가 DP보다 높을 때 공격 후 방체 감소
{
 const {runSkills}=await import('../effects.js'),real=JSON.parse(fs.readFileSync(new URL('../data/effects.json',import.meta.url))),cards=JSON.parse(fs.readFileSync(new URL('../data/cards.json',import.meta.url))),ids=['U08128','U08590'];initCards(cards,real);eq('218 실제 2장',ids.map(id=>real[id].every(r=>supported(r,'U')===true)),[true,true]);
 const fire=(id,a,b,phase)=>{const S=setup();S.effects={U:real[id]};put(S,0,'U',0);act(S,{t:'ready'});put(S,1,'V',0);const u=S.players[0].field[0],v=S.players[1].field[0];u.base.ap=a;v.base.dp=b;const before=[stat(v,'dp'),stat(v,'hp')];runSkills(S,{stat,ev:e=>S.log.push(e)},u,v,['on_attack'],phase,{ap0:new Map([[u,a]]),lost:new Map()});return [stat(v,'dp')-before[0],stat(v,'hp')-before[1]];};eq('218 공격 후 비교 조건',[fire(ids[0],4,2,'post'),fire(ids[1],4,4,'post'),fire(ids[1],2,4,'post'),fire(ids[0],4,2,'pre'),fire(ids[0],0,-1,'post')],[[-1,-1],[0,0],[0,0],[0,0],[0,0]]);
}
// 묶음 219: 공격 피해를 주었을 때 반격 방지
{
 const {runSkills}=await import('../effects.js'),real=JSON.parse(fs.readFileSync(new URL('../data/effects.json',import.meta.url))),cards=JSON.parse(fs.readFileSync(new URL('../data/cards.json',import.meta.url))),ids=['U05253','U05275'];initCards(cards,real);eq('219 실제 2장',ids.map(id=>real[id].every(r=>supported(r,'U')===true)),[true,true]);
 const fire=(id,n,hpDmg,phase)=>{const S=setup();S.effects={U:real[id]};put(S,0,'U',0);act(S,{t:'ready'});put(S,1,'V',0);const u=S.players[0].field[0],v=S.players[1].field[0],fx={ap0:new Map([[u,n]]),lost:new Map(),hpDmg,noCounter:false};runSkills(S,{stat,ev:e=>S.log.push(e)},u,v,['on_attack'],phase,fx);return fx.noCounter;};for(const id of ids)eq('219 반격 방지 피해 조건 '+id,[fire(id,1,1,'post'),fire(id,1,0,'post'),fire(id,0,1,'post'),fire(id,1,1,'pre')],[true,false,false,false]);
}
// 묶음 220: 상대 마법 계열 판정
{
 const {runSkills}=await import('../effects.js'),real=JSON.parse(fs.readFileSync(new URL('../data/effects.json',import.meta.url))),cards=JSON.parse(fs.readFileSync(new URL('../data/cards.json',import.meta.url))),ids=['U05907','U06822'];initCards(cards,real);eq('220 실제 2장',ids.map(id=>real[id].every(r=>supported(r,'U')===true)),[true,true]);
 const fire=(id,type,n,phase)=>{const S=setup();S.cards={...T,V:{...T.V,eq:[type]}};S.effects={U:real[id]};put(S,0,'U',0);act(S,{t:'ready'});put(S,1,'V',0);const u=S.players[0].field[0],v=S.players[1].field[0],st=()=>['ap','dp','hp'].map(k=>stat(v,k)),before=st();runSkills(S,{stat,ev:e=>S.log.push(e)},u,v,['on_attack'],phase,{ap0:new Map([[u,n]]),lost:new Map()});return [before,st()];};let a=fire(ids[0],'마법',1,'pre');eq('220 마법 봉쇄',a[1],[0,0,a[0][2]]);eq('220 마법 제압',fire(ids[1],'마법',1,'post')[1],[0,0,1]);for(const s of [fire(ids[0],'야수',1,'pre'),fire(ids[1],'마법',1,'pre'),fire(ids[1],'마법',0,'post')])eq('220 제외',s[0],s[1]);
}
// 묶음 221: HP 피해의 절반 올림 흡혈
{
 const {runSkills}=await import('../effects.js'),real=JSON.parse(fs.readFileSync(new URL('../data/effects.json',import.meta.url))),cards=JSON.parse(fs.readFileSync(new URL('../data/cards.json',import.meta.url))),ids=['U03741','U03784'];initCards(cards,real);eq('221 실제 2장',ids.map(id=>real[id].every(r=>supported(r,'U')===true)),[true,true]);
 const fire=(id,n,hpDmg,phase)=>{const S=setup();S.effects={U:real[id]};put(S,0,'U',0);act(S,{t:'ready'});put(S,1,'V',0);const u=S.players[0].field[0],v=S.players[1].field[0],before=stat(u,'hp');runSkills(S,{stat,ev:e=>S.log.push(e)},u,v,['on_attack'],phase,{ap0:new Map([[u,n]]),lost:new Map(),hpDmg});return stat(u,'hp')-before;};for(const id of ids)eq('221 흡혈 조건 '+id,[fire(id,1,3,'post'),fire(id,1,4,'post'),fire(id,1,0,'post'),fire(id,0,3,'post'),fire(id,1,3,'pre')],[2,2,0,0,0]);
}
// 묶음 222: 같은 소속 핸드·필드 유닛만 공체 증가
{
 const {runSkills}=await import('../effects.js'),real=JSON.parse(fs.readFileSync(new URL('../data/effects.json',import.meta.url))),cards=JSON.parse(fs.readFileSync(new URL('../data/cards.json',import.meta.url))),ids=['U03432','U03437'];initCards(cards,real);eq('222 실제 2장',ids.map(id=>real[id].every(r=>supported(r,'U')===true)),[true,true]);
 for(const id of ids){const S=setup();S.cards={...T,U:{...T.U,aff:'A'},V:{...T.V,aff:'A'},K:{...T.K,aff:'B'},I:{...T.I,aff:'A'}};S.effects={U:real[id].filter(r=>r[0]==='on_attack')};put(S,0,'U',0);put(S,0,'V',1);put(S,0,'K',2);act(S,{t:'ready'});put(S,1,'V',0);const P=S.players[0],u=P.field[0],a=P.field[1],b=P.field[2],v=S.players[1].field[0],H={stat,ev:e=>S.log.push(e)};P.hand=[card('V'),null,card('K'),card('I'),null,null];const cur=()=>[u,a,b,v].map(x=>[stat(x,'ap'),stat(x,'hp')]),old=cur();const fire=n=>runSkills(S,H,u,v,['on_attack'],'pre',{ap0:new Map([[u,n]]),lost:new Map()});fire(0);eq('222 AP0 미발동 '+id,cur(),old);fire(1);eq('222 같은 소속만 '+id,cur(),old.map((x,i)=>i===1?x.map(n=>n+1):x));eq('222 핸드 유닛만 '+id,P.hand.map(h=>h?.hm?.length||0),[2,0,0,0,0,0]);}
}
// 묶음 223: 맞은 상대 킬수로 다음 위치 유닛 감소
{
 const {runSkills}=await import('../effects.js'),real=JSON.parse(fs.readFileSync(new URL('../data/effects.json',import.meta.url))),cards=JSON.parse(fs.readFileSync(new URL('../data/cards.json',import.meta.url))),ids=['U04819','U06506'];initCards(cards,real);eq('223 실제 2장',ids.map(id=>real[id].every(r=>supported(r,'U')===true)),[true,true]);
 const fire=(id,k,n,acted)=>{const S=setup();S.effects={U:real[id]};put(S,0,'U',0);act(S,{t:'ready'});put(S,1,'V',0);put(S,1,'V',1);put(S,1,'V',2);const u=S.players[0].field[0],[v,w,z]=S.players[1].field;v.kills=k;w.kills=8;w.acted=acted;const st=()=>[v,w,z].map(x=>['ap','dp','hp'].map(t=>stat(x,t))),before=st();runSkills(S,{stat,ev:e=>S.log.push(e)},u,v,['on_attack'],'pre',{ap0:new Map([[u,n]]),lost:new Map(),foeSlot:0});return st().map((a,i)=>a.map((x,j)=>x-before[i][j]));};const same=[[0,0,0],[0,0,0],[0,0,0]];for(const id of ids)eq('223 맞은 적 킬수만 '+id,[fire(id,2,1,false),fire(id,2,1,true),fire(id,2,0,false),fire(id,0,1,false)],[[[0,0,0],[-2,-2,-2],[0,0,0]],[[0,0,0],[0,0,0],[-2,-2,-2]],same,same]);
}
// 묶음 224: 상대 유닛 무소울 수만큼 공격 가산
{
 const {runSkills}=await import('../effects.js'),real=JSON.parse(fs.readFileSync(new URL('../data/effects.json',import.meta.url))),cards=JSON.parse(fs.readFileSync(new URL('../data/cards.json',import.meta.url))),ids=['U06767','U07414'];initCards(cards,real);eq('224 실제 2장',ids.map(id=>real[id].every(r=>supported(r,'U')===true)),[true,true]);
 const fire=(id,a,t,n,foe=true)=>{const S=setup();S.effects={U:real[id]};put(S,0,'U',0);act(S,{t:'ready'});put(S,1,'V',0);const u=S.players[0].field[0],v=S.players[1].field[0];v.soulOv={a:{불:a},t};v.lv=t;v.upd=t-a;S.players[1].soul.t=99;const fx={ap0:new Map([[u,n]]),lost:new Map(),bonus:0};runSkills(S,{stat,ev:e=>S.log.push(e)},u,foe?v:null,['on_attack'],'pre',fx);return fx.bonus;};for(const id of ids)eq('224 상대 유닛 무소울 '+id,[fire(id,2,5,1),fire(id,5,5,1),fire(id,0,4,0),fire(id,0,4,1,false)],[3,0,0,0]);
}
// 묶음 225: 쿨윈드 핸드 마법·인첸트 소환소울 감소
{
 const {runSkills}=await import('../effects.js'),real=JSON.parse(fs.readFileSync(new URL('../data/effects.json',import.meta.url))),cards=JSON.parse(fs.readFileSync(new URL('../data/cards.json',import.meta.url))),ids=Array.from({length:7},(_,i)=>'U0'+(4266+i));initCards(cards,real);eq('225 실제 7장',ids.map(id=>real[id].every(r=>supported(r,'U')===true)),Array(7).fill(true));
 const S=setup(['U','A3','E1']);S.effects={U:real[ids[0]]};put(S,0,'U',0);act(S,{t:'ready'});put(S,1,'V',0);
 const P=S.players[0],u=P.field[0],v=S.players[1].field[0];P.hand=[card('U'),card('A3'),card('E1'),null,null,null];const h=P.hand[1];h.costOv={a:{불:1},t:3};
 const fire=n=>runSkills(S,{stat,ev:e=>S.log.push(e)},u,v,['on_attack'],'pre',{ap0:new Map([[u,n]]),lost:new Map()});fire(0);eq('225 AP0',h.lvOv,undefined);fire(1);eq('225 무소울 우선',[h.lvOv,h.costOv,h.lvPerm,P.hand[2].lvOv],[2,{a:{불:1},t:2},true,undefined]);fire(1);eq('225 최저 2 및 첫 대상',[h.lvOv,P.hand[2].lvOv],[2,undefined]);
}
// 묶음 226: 대상 계열 표기 연결
{
 const {runSkills}=await import('../effects.js'),real=JSON.parse(fs.readFileSync(new URL('../data/effects.json',import.meta.url))),cards=JSON.parse(fs.readFileSync(new URL('../data/cards.json',import.meta.url))),ids=['U04087','U04095','U04252','U04159','U04166','U04232'];initCards(cards,real);eq('226 실제 카드',ids.map(id=>real[id].every(r=>supported(r,'U')===true)),Array(6).fill(true));
 const fire=(id,type,n)=>{const S=setup();S.cards={...T,V:{...T.V,st:'3 / 2 / 9',eq:[type]}};S.effects={U:real[id]};put(S,0,'U',0);act(S,{t:'ready'});put(S,1,'V',0);const u=S.players[0].field[0],v=S.players[1].field[0],fx={ap0:new Map([[u,n]]),lost:new Map(),bonus:0};runSkills(S,{stat,ev:e=>S.log.push(e)},u,v,['on_attack'],'pre',fx);return [fx.bonus,stat(v,'ap'),stat(v,'dp')];};
 for(const [i,id] of ids.entries()){const type=['야수','마법','장비','야수','장비','마법'][i];eq('226 대상 '+id,[fire(id,type,1),fire(id,'없음',1),fire(id,type,0)],[i<3?[2,3,2]:[0,0,0],[0,3,2],[0,3,2]]);}
}
// 묶음 227: 예측공격 홀짝 조건
{
 const {runSkills}=await import('../effects.js'),real=JSON.parse(fs.readFileSync(new URL('../data/effects.json',import.meta.url))),cards=JSON.parse(fs.readFileSync(new URL('../data/cards.json',import.meta.url))),ids=['I01291','I01686'];initCards(cards,real);eq('227 실제 2장',ids.map(id=>real[id].every(r=>supported(r,'I')===true)),[true,true]);
 const fire=(id,a,b,n)=>{const S=setup();S.effects={I:real[id]};put(S,0,'U',0);act(S,{t:'ready'});put(S,1,'V',0);const u=S.players[0].field[0],v=S.players[1].field[0];u.item=card('I');u.base.ap=a;v.base.ap=b;runSkills(S,{stat,ev:e=>S.log.push(e)},u,v,['on_attack'],'pre',{ap0:new Map([[u,n]]),lost:new Map()});return stat(v,'ap');};for(const id of ids)eq('227 홀짝 '+id,[fire(id,3,5,3),fire(id,2,4,2),fire(id,1,2,1),fire(id,0,2,0)],[0,0,2,2]);
}
// 묶음 228: 용의권능
{
 const {runSkills}=await import('../effects.js'),real=JSON.parse(fs.readFileSync(new URL('../data/effects.json',import.meta.url))),cards=JSON.parse(fs.readFileSync(new URL('../data/cards.json',import.meta.url))),ids=['I01648','U03058'];initCards(cards,real);eq('228 실제 2장',ids.map(id=>real[id].every(r=>supported(r,cards[id].t)===true)),[true,true]);
 const fire=(id,acted)=>{const S=setup();const item=id.startsWith('I');S.effects=item?{I:real[id]}:{U:real[id]};put(S,0,'U',0);act(S,{t:'ready'});put(S,1,'V',0);put(S,1,'V',1);put(S,1,'V',2);const u=S.players[0].field[0],[v,w,z]=S.players[1].field;if(item)u.item=card('I');w.acted=acted;runSkills(S,{stat,ev:e=>S.log.push(e)},u,v,['on_kill'],null,{ap0:new Map(),lost:new Map(),foeSlot:0});return [v,w,z].map(x=>x.st?.some(s=>s.name==='행동불능')||false);};for(const id of ids)eq('228 다음 유닛 '+id,[fire(id,false),fire(id,true)],[[false,true,false],[false,false,true]]);
}
// 묶음 229: 연합공격 동일 능력 문구
{
 const {runSkills}=await import('../effects.js'),real=JSON.parse(fs.readFileSync(new URL('../data/effects.json',import.meta.url))),cards=JSON.parse(fs.readFileSync(new URL('../data/cards.json',import.meta.url))),ids=['I00879','U03918','U04473','U06310'];initCards(cards,real);eq('229 실제 4장',ids.map(id=>real[id].every(r=>supported(r,cards[id].t)===true)),Array(4).fill(true));
 for(const id of ids){const S=setup();const item=id.startsWith('I');S.effects={U:real[item?ids[1]:id].filter(r=>r[0]==='on_attack'),I:real[ids[0]]};put(S,0,'U',0);put(S,0,'U',1);put(S,0,'V',2);act(S,{t:'ready'});put(S,1,'U',0);const P=S.players[0],u=P.field[0],v=S.players[1].field[0];if(item){u.card.id='V';u.item=card('I');}P.field[2].item=card('I');
 const fire=n=>{const fx={ap0:new Map([[u,n]]),lost:new Map(),bonus:0};runSkills(S,{stat,ev:e=>S.log.push(e)},u,v,['on_attack'],'pre',fx);return fx.bonus;};eq('229 아군만 '+id,[fire(1),fire(0)],[2,0]);P.field[1].noAbility=true;eq('229 능력 제거 '+id,fire(1),1);}
}
// 묶음 230: 상대 레벨 수치 비교
{
 const {runSkills}=await import('../effects.js'),real=JSON.parse(fs.readFileSync(new URL('../data/effects.json',import.meta.url))),cards=JSON.parse(fs.readFileSync(new URL('../data/cards.json',import.meta.url))),ids=['U08285','U08592','U08593'];initCards(cards,real);eq('230 실제 3장',ids.map(id=>real[id].every(r=>supported(r,'U')===true)),[true,true,true]);
 const fire=(id,a,b,n)=>{const S=setup();S.effects={U:real[id]};put(S,0,'U',0);act(S,{t:'ready'});put(S,1,'V',0);const u=S.players[0].field[0],v=S.players[1].field[0],fx={ap0:new Map([[u,n]]),lost:new Map(),bonus:0};u.lv=a;v.lv=b;runSkills(S,{stat,ev:e=>S.log.push(e)},u,v,['on_attack'],'pre',fx);return fx.bonus;};for(const [i,id] of ids.entries())eq('230 레벨 '+id,[fire(id,3,2,1),fire(id,3,3,1),fire(id,3,4,1),fire(id,3,3,0)],i===0?[2,2,0,2]:i===1?[1,1,0,1]:[0,1,1,0]);
}
// 묶음 231
{
 const {runSkills}=await import('../effects.js'),real=JSON.parse(fs.readFileSync(new URL('../data/effects.json',import.meta.url))),cards=JSON.parse(fs.readFileSync(new URL('../data/cards.json',import.meta.url))),
ids=['U05594','U08112'];initCards(cards,real);eq('231 실제 2장',ids.map(id=>real[id].every(r=>supported(r,'U')===true)),[true,true]);
 const fire=(id,acted)=>{const S=setup();S.effects={U:real[id]};put(S,0,'U',0);act(S,{t:'ready'});put(S,1,'V',0);put(S,1,'V',1);put(S,1,'V',2);const u=S.players[0].field[0],[v,w,z]=S.players[1].field;w.acted=acted;w.base={ap:3,dp:3,hp:9};const st=()=>['ap','dp','hp'].map(k=>stat(w,k));const before=st();runSkills(S,{stat,ev:e=>S.log.push(e)},u,v,[id===ids[0]?'on_kill':'on_attack'],null,{ap0:new Map([[u,1]]),lost:new Map(),foeSlot:0});return [st().map((x,i)=>x-before[i]),[v,w,z].map(x=>x.st?.some(s=>s.name==='행동불능')||false)];};eq('231 다음 유닛 수치',[fire(ids[0],false),fire(ids[0],true)],[[[-1,-1,-1],[false,false,false]],[[0,0,0],[false,false,false]]]);eq('231 다음 유닛 행동불능',[fire(ids[1],false),fire(ids[1],true)],[[[0,0,0],[false,true,false]],[[0,0,0],[false,false,true]]]);
}
// 묶음 232
{
 const {runSkills}=await import('../effects.js'),real=JSON.parse(fs.readFileSync(new URL('../data/effects.json',import.meta.url))),cards=JSON.parse(fs.readFileSync(new URL('../data/cards.json',import.meta.url))),
ids=['U07930','U05736'];initCards(cards,real);eq('232 실제 2장',ids.map(id=>real[id].every(r=>supported(r,'U')===true)),[true,true]);
 const fire=(id,n,hp,coins,phase)=>{const S=setup();S.effects={U:real[id].filter(r=>r[0]==='on_attack')};put(S,0,'U',0);act(S,{t:'ready'});put(S,1,'V',0);const u=S.players[0].field[0],v=S.players[1].field[0];u.coinEff={hp:{op:'+',per:1,n:coins}};const before=stat(u,'hp');runSkills(S,{stat,ev:e=>S.log.push(e)},u,v,['on_attack'],phase,{ap0:new Map([[u,n]]),lost:new Map(),hpDmg:hp});return stat(u,'hp')-before;};eq('232 절반 올림',[fire(ids[0],1,3,0,'post'),fire(ids[0],1,0,0,'post'),fire(ids[0],0,3,0,'post'),fire(ids[0],1,3,0,'pre')],[2,0,0,0]);eq('232 코인 상한',[fire(ids[1],1,0,2,'pre'),fire(ids[1],1,0,5,'pre'),fire(ids[1],1,0,0,'pre')],[2,3,0]);
}
// 묶음 233
{
 const {runSkills}=await import('../effects.js'),real=JSON.parse(fs.readFileSync(new URL('../data/effects.json',import.meta.url))),cards=JSON.parse(fs.readFileSync(new URL('../data/cards.json',import.meta.url))),
ids=['U08292','U07780','U07806'];initCards(cards,real);eq('233 실제 3장',ids.map(id=>real[id].every(r=>supported(r,'U')===true)),[true,true,true]);
 const fire=(id,a,b,type,n,phase)=>{const S=setup();S.cards={...T,V:{...T.V,eq:[type]}};S.effects={U:real[id]};put(S,0,'U',0);act(S,{t:'ready'});put(S,1,'V',0);const u=S.players[0].field[0],v=S.players[1].field[0],fx={ap0:new Map([[u,n]]),lost:new Map(),bonus:0};u.base.ap=a;v.base.ap=b;v.base.dp=3;runSkills(S,{stat,ev:e=>S.log.push(e)},u,v,['on_attack'],phase,fx);return [fx.bonus,stat(v,'ap'),stat(v,'dp'),stat(v,'hp')];};eq('233 홀짝',[fire(ids[0],3,5,'야수',3,'pre'),fire(ids[0],2,5,'야수',2,'pre')],[[0,0,3,9],[0,5,3,9]]);eq('233 야수 숙련',[fire(ids[1],1,3,'야수',1,'pre'),fire(ids[1],1,3,'장비',1,'pre')],[[2,3,3,9],[0,3,3,9]]);eq('233 마법 제압',[fire(ids[2],1,3,'마법',1,'post'),fire(ids[2],1,3,'마법',1,'pre')],[[0,0,0,1],[0,3,3,9]]);
}
// 묶음 234
{
 const {runSkills}=await import('../effects.js'),real=JSON.parse(fs.readFileSync(new URL('../data/effects.json',import.meta.url))),cards=JSON.parse(fs.readFileSync(new URL('../data/cards.json',import.meta.url))),
ids=['U07068','U08595'];initCards(cards,real);eq('234 실제 2장',ids.map(id=>real[id].every(r=>supported(r,'U')===true)),[true,true]);
 const fire=(id,turn,a,t,n)=>{const S=setup();S.effects={U:real[id]};put(S,0,'U',0);act(S,{t:'ready'});put(S,1,'V',0);const u=S.players[0].field[0],v=S.players[1].field[0],fx={ap0:new Map([[u,n]]),lost:new Map(),bonus:0};S.turn=turn;v.soulOv={a:{불:a},t};v.lv=t;v.upd=t-a;S.players[1].soul.t=99;const before=stat(u,'ap');runSkills(S,{stat,ev:e=>S.log.push(e)},u,v,['on_attack'],'pre',fx);return [fx.bonus,stat(u,'ap')-before];};eq('234 턴 일의자리',[fire(ids[0],17,1,5,1),fire(ids[0],20,1,5,1),fire(ids[0],17,1,5,0)],[[7,0],[0,0],[0,0]]);eq('234 상대 무소울 AP',[fire(ids[1],17,1,5,1),fire(ids[1],20,5,5,1),fire(ids[1],17,1,5,0)],[[0,4],[0,0],[0,0]]);
}
// 묶음 235: 컨슘
{
 const {runSkills}=await import('../effects.js'),real=JSON.parse(fs.readFileSync(new URL('../data/effects.json',import.meta.url))),cards=JSON.parse(fs.readFileSync(new URL('../data/cards.json',import.meta.url))),ids=['U03989','U04338','U06446','U06507','U07639'];initCards(cards,real);eq('235 실제 5장',ids.map(id=>real[id].every(r=>supported(r,'U')===true)),Array(5).fill(true));
 const fire=(id,lv,dmg)=>{const S=setup();S.effects={U:real[id]};put(S,0,'U',0);act(S,{t:'ready'});put(S,1,'V',0);const u=S.players[0].field[0],v=S.players[1].field[0];v.lv=lv;v.dmg=dmg;const before=stat(u,'hp');runSkills(S,{stat,ev:e=>S.log.push(e)},u,v,['on_kill'],null,{ap0:new Map([[u,1]]),lost:new Map(),foeSlot:0});return [stat(u,'hp')-before,u.mods.some(m=>m.s==='hp'&&m.until==='turn')];};for(const id of ids)eq('235 처치 HP '+id,[fire(id,2,10),fire(id,3,10)],[[9,true],[0,false]]);
}
// 묶음 236
{
 const {runSkills}=await import('../effects.js'),real=JSON.parse(fs.readFileSync(new URL('../data/effects.json',import.meta.url))),cards=JSON.parse(fs.readFileSync(new URL('../data/cards.json',import.meta.url))),
ids=['U03386','U05411'];initCards(cards,real);eq('236 실제 2장',ids.map(id=>real[id].every(r=>supported(r,'U')===true)),[true,true]);
 const fire=(id,a,b,done)=>{const S=setup();S.effects={U:real[id]};put(S,0,'U',0);act(S,{t:'ready'});put(S,1,'V',0);put(S,1,'V',1);const u=S.players[0].field[0],[v,w]=S.players[1].field;w.base={ap:5,dp:5,hp:9};w.acted=done;S.players[0].lp=a;S.players[1].lp=b;const st=()=>['ap','dp','hp'].map(k=>stat(w,k));const before=st();runSkills(S,{stat,ev:e=>S.log.push(e)},u,v,['on_kill'],null,{ap0:new Map([[u,1]]),lost:new Map(),foeSlot:0});return st().map((x,i)=>x-before[i]);};for(const id of ids)eq('236 절대 LP차 '+id,[fire(id,5,2,false),fire(id,2,5,false),fire(id,3,3,false),fire(id,5,2,true)],[[-3,-3,-3],[-3,-3,-3],[0,0,0],[0,0,0]]);
}
// 묶음 237
{
 const {runSkills}=await import('../effects.js'),real=JSON.parse(fs.readFileSync(new URL('../data/effects.json',import.meta.url))),cards=JSON.parse(fs.readFileSync(new URL('../data/cards.json',import.meta.url))),
ids=['I00768','I00818'];initCards(cards,real);eq('237 완전 지원 I00768',real[ids[0]].every(r=>supported(r,'I')===true),true);eq('237 I00818 실행행',real[ids[1]].filter(r=>['on_kill','on_destroy'].includes(r[0])).map(r=>supported(r,'I')),[true,true]);
 const fire=(id,acted)=>{const S=setup();S.effects={I:real[id]};put(S,0,'U',0);act(S,{t:'ready'});put(S,1,'V',0);put(S,1,'V',1);put(S,1,'V',2);const u=S.players[0].field[0],[v,w,z]=S.players[1].field;u.item=card('I');w.acted=acted;runSkills(S,{stat,ev:e=>S.log.push(e)},u,v,['on_kill'],null,{ap0:new Map([[u,1]]),lost:new Map(),foeSlot:0});return [v,w,z].map(x=>x.st?.some(s=>s.name==='행동불능')||false);};for(const id of ids)eq('237 다음 유닛 '+id,[fire(id,false),fire(id,true)],[[false,true,false],[false,false,true]]);
}
// 237 용의서약: 파괴시 다음 적 유닛 AP0
{
 const {runSkills}=await import('../effects.js'),real=JSON.parse(fs.readFileSync(new URL('../data/effects.json',import.meta.url)));
 const fire=(acted,foe)=>{const S=setup();S.effects={I:real.I00818};put(S,0,'U',0);act(S,{t:'ready'});put(S,1,'V',0);put(S,1,'V',1);const u=S.players[0].field[0],[v,w]=S.players[1].field;u.item=card('I');w.base.ap=3;w.acted=acted;runSkills(S,{stat,ev:e=>S.log.push(e)},u,foe?v:null,['on_destroy'],null,{ap0:new Map(),lost:new Map(),foeSlot:0});return stat(w,'ap');};eq('237 용의서약 조건',[fire(false,true),fire(true,true),fire(false,false)],[0,3,3]);
}
// 묶음 238
{
 const {runSkills}=await import('../effects.js'),real=JSON.parse(fs.readFileSync(new URL('../data/effects.json',import.meta.url))),cards=JSON.parse(fs.readFileSync(new URL('../data/cards.json',import.meta.url))),
ids=['U04918','U05417'];initCards(cards,real);eq('238 실제 2장',ids.map(id=>real[id].every(r=>supported(r,'U')===true)),[true,true]);
 const fire=(id,a,t,n)=>{const S=setup();S.effects={U:real[id]};put(S,0,'U',0);act(S,{t:'ready'});put(S,1,'V',0);const u=S.players[0].field[0],v=S.players[1].field[0];v.soulOv={a:{불:a},t};v.lv=t;v.upd=t-a;S.players[1].soul.a={불:99};const st=()=>['ap','hp'].map(k=>stat(u,k)),before=st();runSkills(S,{stat,ev:e=>S.log.push(e)},u,v,['on_attack'],'pre',{ap0:new Map([[u,n]]),lost:new Map()});return st().map((x,i)=>x-before[i]);};for(const id of ids)eq('238 유소울 절반 '+id,[fire(id,3,5,1),fire(id,4,5,1),fire(id,0,5,1),fire(id,3,5,0)],[[2,2],[2,2],[0,0],[0,0]]);
}
// 묶음 239
{
 const {runSkills}=await import('../effects.js'),real=JSON.parse(fs.readFileSync(new URL('../data/effects.json',import.meta.url))),cards=JSON.parse(fs.readFileSync(new URL('../data/cards.json',import.meta.url))),
ids=['I00558','I01045'];initCards(cards,real);eq('239 실제 2장',ids.map(id=>real[id].every(r=>supported(r,'I')===true)),[true,true]);
 const fire=(id,dmg,phase)=>{const S=setup();S.effects={I:real[id]};put(S,0,'U',0);act(S,{t:'ready'});put(S,1,'V',0);const u=S.players[0].field[0],v=S.players[1].field[0];u.item=card('I');const before=stat(u,'ap');runSkills(S,{stat,ev:e=>S.log.push(e)},u,v,['on_defend'],phase,{ap0:new Map([[u,0]]),lost:new Map(),hpDmg:dmg});return stat(u,'ap')-before;};for(const id of ids)eq('239 격노 '+id,[fire(id,4,'post'),fire(id,0,'post'),fire(id,4,'pre')],[4,0,0]);
}
// 묶음 240: 추가 피해 수식
{
 const {runSkills}=await import('../effects.js'),real=JSON.parse(fs.readFileSync(new URL('../data/effects.json',import.meta.url))),cards=JSON.parse(fs.readFileSync(new URL('../data/cards.json',import.meta.url))),ids=['U03394','U05415'];initCards(cards,real);eq('240 실제 2장',ids.map(id=>real[id].every(r=>supported(r,'U')===true)),[true,true]);
 const fire=(id,a,b,turn,n)=>{const S=setup();S.effects={U:real[id]};put(S,0,'U',0);act(S,{t:'ready'});put(S,1,'V',0);const u=S.players[0].field[0],v=S.players[1].field[0],fx={ap0:new Map([[u,n]]),lost:new Map(),bonus:0};u.base.dp=a;v.base.dp=b;S.turn=turn;runSkills(S,{stat,ev:e=>S.log.push(e)},u,v,['on_attack'],'pre',fx);return fx.bonus;};eq('240 DP 차이',[fire(ids[0],2,5,17,1),fire(ids[0],5,2,17,1),fire(ids[0],5,5,17,1),fire(ids[0],5,2,17,0)],[3,3,0,0]);eq('240 턴 일의자리',[fire(ids[1],2,5,17,1),fire(ids[1],2,5,20,1),fire(ids[1],2,5,17,0)],[7,0,0]);
}
// 묶음 241
{
 const {runSkills}=await import('../effects.js'),real=JSON.parse(fs.readFileSync(new URL('../data/effects.json',import.meta.url))),cards=JSON.parse(fs.readFileSync(new URL('../data/cards.json',import.meta.url))),
ids=['U03332','U04492','U05427'];initCards(cards,real);eq('241 실제 3장',ids.map(id=>real[id].every(r=>supported(r,'U')===true)),[true,true,true]);
 const fire=(id,done)=>{const S=setup();S.effects={U:real[id]};put(S,0,'U',0);put(S,0,'V',1);act(S,{t:'ready'});put(S,1,'V',0);put(S,1,'V',1);put(S,1,'V',2);const [u,w]=S.players[0].field,[v,x,y]=S.players[1].field;v.lv=3;x.lv=2;y.lv=3;w.acted=done;runSkills(S,{stat,ev:e=>S.log.push(e)},u,v,[id===ids[2]?'on_defend':'on_kill'],null,{ap0:new Map([[u,1]]),lost:new Map(),foeSlot:0});return [w,v,x,y].map(a=>(a.st||[]).map(s=>s.name));};eq('241 낮은 레벨만',fire(ids[0],false),[[],[],['행동불능'],[]]);eq('241 아군 다음',[fire(ids[1],false),fire(ids[1],true)],[[['하급분노'],[],[],[]],[[],[],[],[]]]);eq('241 공격자만',fire(ids[2],false),[[],['데스'],[],[]]);
}
// 묶음 242
{
 const {runSkills}=await import('../effects.js'),real=JSON.parse(fs.readFileSync(new URL('../data/effects.json',import.meta.url))),cards=JSON.parse(fs.readFileSync(new URL('../data/cards.json',import.meta.url))),
ids=['U07152','U07069'];initCards(cards,real);eq('242 실제 2장',ids.map(id=>real[id].every(r=>supported(r,'U')===true)),[true,true]);
 const fire=(id,n)=>{const S=setup();S.cards={...T,U:{...T.U,eq:['야수']},V:{...T.V,eq:['장비']}};S.effects={U:real[id]};put(S,0,'U',0);put(S,0,'V',1);act(S,{t:'ready'});put(S,1,'V',0);const P=S.players[0],[u,w]=P.field,v=S.players[1].field[0];P.hand=[card('I'),card('U'),card('V'),null,null,null];const st=()=>[u,w].map(x=>['ap','hp'].map(k=>stat(x,k))),before=st();runSkills(S,{stat,ev:e=>S.log.push(e)},u,v,['on_attack'],'pre',{ap0:new Map([[u,n]]),lost:new Map()});return [st().map((a,i)=>a.map((x,j)=>x-before[i][j])),P.hand.slice(0,3).map(h=>(h.hm||[]).map(m=>[m.s,m.d,m.perm]))];};eq('242 블레스',fire(ids[0],1),[[[0,0],[0,0]],[[],[['ap',1,false],['dp',1,false],['hp',1,false]],[]]]);eq('242 하울링',fire(ids[1],1),[[[1,1],[0,0]],[[],[['ap',1,false],['hp',1,false]],[]]]);eq('242 AP0',fire(ids[1],0),[[[0,0],[0,0]],[[],[],[]]]);
}
// 묶음 243
{
 const {runSkills}=await import('../effects.js'),real=JSON.parse(fs.readFileSync(new URL('../data/effects.json',import.meta.url))),cards=JSON.parse(fs.readFileSync(new URL('../data/cards.json',import.meta.url))),
ids=['U00441','U05397'];initCards(cards,real);eq('243 실제 2장',ids.map(id=>real[id].every(r=>supported(r,'U')===true)),[true,true]);
 const fire=(id,n)=>{const S=setup();S.effects={U:real[id]};put(S,0,'U',0);act(S,{t:'ready'});put(S,1,'V',0);put(S,1,'V',1);put(S,1,'V',2);const u=S.players[0].field[0],vs=S.players[1].field.slice(0,3);for(const v of vs)v.base.dp=20;const count=S.players.reduce((t,p)=>t+p.field.filter(x=>!x).length,0);runSkills(S,{stat,ev:e=>S.log.push(e)},u,vs[1],['on_attack'],'pre',{ap0:new Map([[u,n]]),lost:new Map(),foeSlot:1});return [vs.map(v=>stat(v,'dp')-20),count];};for(const id of ids){let [a,k]=fire(id,1);eq('243 다음 위치 '+id,a,[0,0,-k]);eq('243 AP0 '+id,fire(id,0)[0],[0,0,0]);}
}
// 묶음 244
{
 const {runSkills}=await import('../effects.js'),real=JSON.parse(fs.readFileSync(new URL('../data/effects.json',import.meta.url))),cards=JSON.parse(fs.readFileSync(new URL('../data/cards.json',import.meta.url))),
ids=['U05396','U06819'];initCards(cards,real);eq('244 실제 2장',ids.map(id=>real[id].every(r=>supported(r,'U')===true)),[true,true]);
 const fire=(id,lv)=>{const S=setup();S.cards={...T,V:{...T.V,n:'세 글자'}};S.effects={U:real[id]};put(S,0,'U',0);act(S,{t:'ready'});put(S,1,'V',0);const u=S.players[0].field[0],v=S.players[1].field[0];u.base.ap=5;u.base.dp=7;u.lv=3;v.lv=lv;runSkills(S,{stat,ev:e=>S.log.push(e)},u,v,['on_defend'],'pre',{ap0:new Map([[u,0]]),lost:new Map()});return [stat(u,'ap'),stat(u,'dp')];};eq('244 이름 글자수',fire(ids[0],4),[5,3]);eq('244 절반 올림',[fire(ids[1],2),fire(ids[1],3) ],[[3,4],[5,7]]);
}
// 묶음 245: 능력치 대입 표기
{
 const {runSkills}=await import('../effects.js'),real=JSON.parse(fs.readFileSync(new URL('../data/effects.json',import.meta.url))),cards=JSON.parse(fs.readFileSync(new URL('../data/cards.json',import.meta.url))),ids=['I00528','U03118','U03232'];initCards(cards,real);eq('245 실제 3장',ids.map(id=>real[id].every(r=>supported(r,cards[id].t)===true)),[true,true,true]);
 const fire=(id,n)=>{const S=setup();const item=id.startsWith('I');S.cards={...T,V:{...T.V,n:'세 글자'}};S.effects=item?{I:real[id]}:{U:real[id]};put(S,0,'U',0);put(S,0,'V',1);put(S,0,'V',2);act(S,{t:'ready'});put(S,1,'V',0);const u=S.players[0].field[0],v=S.players[1].field[0];if(item)u.item=card('I');u.base.ap=5;u.base.dp=7;runSkills(S,{stat,ev:e=>S.log.push(e)},u,v,[item?'on_defend':'on_attack'],'pre',{ap0:new Map([[u,n]]),lost:new Map()});return [stat(u,'ap'),stat(u,'dp')];};eq('245 이름 글자수',fire(ids[0],0),[5,3]);eq('245 공방어화',fire(ids[1],1),[0,5]);eq('245 방어지원',[fire(ids[2],1),fire(ids[2],0)],[[5,2],[5,7]]);
}
// 묶음 246
{
 const {runSkills}=await import('../effects.js'),real=JSON.parse(fs.readFileSync(new URL('../data/effects.json',import.meta.url))),cards=JSON.parse(fs.readFileSync(new URL('../data/cards.json',import.meta.url))),
ids=['U05467','U06274','I00810'];initCards(cards,real);eq('246 실제 3장',ids.map(id=>real[id].every(r=>supported(r,cards[id].t)===true)),[true,true,true]);
 const fire=(id,type,through,dmg,n,phase)=>{const S=setup();const item=id.startsWith('I');S.cards={...T,V:{...T.V,eq:[type]}};S.effects=item?{I:real[id]}:{U:real[id]};put(S,0,'U',0);act(S,{t:'ready'});put(S,1,'V',0);const u=S.players[0].field[0],v=S.players[1].field[0];if(item)u.item=card('I');v.base={ap:3,dp:4,hp:9};runSkills(S,{stat,ev:e=>S.log.push(e)},u,v,['on_attack'],phase,{ap0:new Map([[u,n]]),lost:new Map(),hpDmg:dmg,through});return ['ap','dp','hp'].map(k=>stat(v,k));};eq('246 주문제압',[fire(ids[0],'마법',true,1,1,'post'),fire(ids[0],'장비',true,1,1,'post'),fire(ids[0],'마법',true,1,1,'pre')],[[0,0,1],[3,4,9],[3,4,9]]);eq('246 화염공격',[fire(ids[1],'마법',true,1,1,'post'),fire(ids[1],'마법',false,0,1,'post')],[[3,3,8],[3,4,9]]);eq('246 매료',[fire(ids[2],'마법',false,0,0,'post'),fire(ids[2],'마법',true,1,1,'post')],[[0,4,9],[3,4,9]]);
}
// 묶음 247
{
 const {runSkills}=await import('../effects.js'),real=JSON.parse(fs.readFileSync(new URL('../data/effects.json',import.meta.url))),cards=JSON.parse(fs.readFileSync(new URL('../data/cards.json',import.meta.url))),
ids=['U06370','U06752'];initCards(cards,real);eq('247 실제 2장',ids.map(id=>real[id].every(r=>supported(r,'U')===true)),[true,true]);
 const fire=(id,n,dmg)=>{const S=setup();S.effects={U:real[id]};put(S,0,'U',0);act(S,{t:'ready'});put(S,1,'V',0);put(S,1,'V',1);put(S,1,'V',2);const u=S.players[0].field[0],vs=S.players[1].field.slice(0,3),v=vs[1];for(const x of vs)x.base={ap:5,dp:3,hp:9};const fx={ap0:new Map([[u,n]]),lost:new Map(),foeSlot:1},H={stat,ev:e=>S.log.push(e)};runSkills(S,H,u,v,['on_attack'],'pre',fx);v.dmg=dmg;runSkills(S,H,u,v,['on_attack'],'post',fx);return vs.map(x=>['ap','dp','hp'].map(k=>stat(x,k)));};eq('247 배틀필드 제외',fire(ids[0],1,0),[[2,0,6],[5,3,9],[2,0,6]]);eq('247 생존시 다음',[fire(ids[1],1,0),fire(ids[1],1,1)],[[[5,3,9],[5,3,1],[5,3,5]],[[5,3,9],[5,3,0],[5,3,9]]]);
}
// 묶음 248
{
 const {runSkills}=await import('../effects.js'),real=JSON.parse(fs.readFileSync(new URL('../data/effects.json',import.meta.url))),cards=JSON.parse(fs.readFileSync(new URL('../data/cards.json',import.meta.url))),
ids=['U07150','U06817'];initCards(cards,real);eq('248 실제 2장',ids.map(id=>real[id].every(r=>supported(r,'U')===true)),[true,true]);
 const fire=(id,n,h,lands,turn)=>{const S=setup();S.effects={U:real[id]};put(S,0,'U',0);act(S,{t:'ready'});put(S,1,'V',0);const P=S.players[0],u=P.field[0],v=S.players[1].field[0];u.base.ap=5;P.hand=Array.from({length:6},(_,i)=>i<h?card('U'):null);P.back=Array.from({length:lands},()=>card('L'));S.turn=turn;const st=()=>['ap','dp','hp'].map(k=>stat(u,k)),before=st();runSkills(S,{stat,ev:e=>S.log.push(e)},u,v,['on_attack'],'pre',{ap0:new Map([[u,n]]),lost:new Map()});return st().map((x,i)=>x-before[i]);};eq('248 핸드 절반',[fire(ids[0],2,5,0,1),fire(ids[0],1,5,0,1)],[[ -2,2,2],[0,0,0]]);eq('248 턴 지형 홀짝',[fire(ids[1],1,0,3,17),fire(ids[1],1,0,4,17),fire(ids[1],0,0,3,17)],[[2,0,2],[0,0,0],[0,0,0]]);
}
// 묶음 249
{
 const {runSkills}=await import('../effects.js'),real=JSON.parse(fs.readFileSync(new URL('../data/effects.json',import.meta.url))),cards=JSON.parse(fs.readFileSync(new URL('../data/cards.json',import.meta.url))),
ids=['U03545'];initCards(cards,real);eq('249 실제 카드',real[ids[0]].every(r=>supported(r,'U')===true),true);
 const fire=(ap,dp,sym='')=>{const S=setup();S.cards={...T,U:{...T.U,st:ap+' / 0 / 9'},V:{...T.V,st:'0 / '+sym+dp+' / 9'}};S.effects={U:real[ids[0]]};put(S,0,'U',0);act(S,{t:'ready'});put(S,1,'V',0);const u=S.players[0].field[0];let hp;const push=S.log.push.bind(S.log);S.log.push=(...es)=>{if(es.some(e=>e.e==='phase'&&e.phase==='battleEnd')&&hp===undefined)hp=stat(u,'hp');return push(...es);};act(S,{t:'ready'});return [hp,S.log.find(e=>e.e==='hit'&&e.kind==='attack')?.dmg];};eq('249 실제 방체 피해 흡혈',[fire(5,3),fire(2,3),fire(0,3),fire(3,3,'★')],[[12,2],[10,0],[9,0],[9,0]]);
}
// 묶음 250: 다음 위치 효과
{
 const {runSkills}=await import('../effects.js'),real=JSON.parse(fs.readFileSync(new URL('../data/effects.json',import.meta.url))),cards=JSON.parse(fs.readFileSync(new URL('../data/cards.json',import.meta.url))),ids=['I01157','I01176'];initCards(cards,real);eq('250 실제 2장',ids.map(id=>real[id].every(r=>supported(r,'I')===true)),[true,true]);
 const fire=(id,done)=>{const S=setup();S.effects={I:real[id]};put(S,0,'U',0);put(S,0,'V',1);act(S,{t:'ready'});put(S,1,'V',0);put(S,1,'V',1);const [u,w]=S.players[0].field,[v,x]=S.players[1].field;u.item=card('I');v.kills=2;x.base={ap:4,dp:5,hp:9};w.acted=x.acted=done;runSkills(S,{stat,ev:e=>S.log.push(e)},u,v,[id===ids[0]?'on_kill':'on_attack'],null,{ap0:new Map([[u,1]]),lost:new Map(),foeSlot:0});return [(w.st||[]).map(s=>s.name),['ap','dp','hp'].map(k=>stat(x,k))];};eq('250 파이어송',[fire(ids[0],false),fire(ids[0],true)],[[['하급분노'],[4,5,9]],[[],[4,5,9]]]);eq('250 다음 적',[fire(ids[1],false),fire(ids[1],true)],[[[],[2,3,7]],[[],[4,5,9]]]);
}
// 묶음 251
{
 const {runSkills}=await import('../effects.js'),real=JSON.parse(fs.readFileSync(new URL('../data/effects.json',import.meta.url))),cards=JSON.parse(fs.readFileSync(new URL('../data/cards.json',import.meta.url))),
ids=['U00561','U02560'];initCards(cards,real);eq('251 실제 2장',ids.map(id=>real[id].every(r=>supported(r,'U')===true)),[true,true]);
 const fire=(id,n)=>{const S=setup();S.effects={U:real[id]};put(S,0,'U',0);put(S,0,'V',1);act(S,{t:'ready'});put(S,1,'V',0);put(S,1,'V',1);const [u,w]=S.players[0].field,[v,x]=S.players[1].field;v.base.dp=3;x.base.dp=5;v.base.ap=x.base.ap=6;const st=()=>[u,w,v,x].map(a=>['ap','dp','hp'].map(k=>stat(a,k))),before=st();runSkills(S,{stat,ev:e=>S.log.push(e)},u,v,['on_attack'],'pre',{ap0:new Map([[u,n]]),lost:new Map()});return st().map((a,i)=>a.map((x,j)=>x-before[i][j]));};eq('251 전체 동일 DP',[fire(ids[0],1),fire(ids[0],0)],[[[0,0,0],[0,0,0],[-3,-3,0],[-3,-3,0]],Array(4).fill([0,0,0])]);eq('251 자신 HP(원작 12-26)',fire(ids[1],1),[[0,0,3],[0,0,0],[0,0,0],[0,0,0]]);
}
// 묶음 252
{
 const {runSkills}=await import('../effects.js'),real=JSON.parse(fs.readFileSync(new URL('../data/effects.json',import.meta.url))),cards=JSON.parse(fs.readFileSync(new URL('../data/cards.json',import.meta.url))),
ids=['I01159','U00940'];initCards(cards,real);eq('252 실제 2장',ids.map(id=>real[id].every(r=>supported(r,cards[id].t)===true)),[true,true]);
 const fire=(id,n,k)=>{const S=setup();const item=id.startsWith('I');S.cards={...T,U:{...T.U,at:'숲'},V:{...T.V,at:'숲'},K:{...T.K,at:'불'}};S.effects=item?{I:real[id]}:{U:real[id]};put(S,0,'U',0);put(S,0,'V',1);put(S,0,'K',2);act(S,{t:'ready'});put(S,1,'V',0);const u=S.players[0].field[0],v=S.players[1].field[0];if(item)u.item=card('I');v.kills=k;const st=()=>['ap','hp'].map(k=>stat(u,k)),before=st(),fx={ap0:new Map([[u,n]]),lost:new Map(),bonus:0};runSkills(S,{stat,ev:e=>S.log.push(e)},u,v,['on_attack'],'pre',fx);return [fx.bonus,...st().map((x,i)=>x-before[i])];};eq('252 숲 자신 제외',[fire(ids[0],1,5),fire(ids[0],0,5)],[[0,1,1],[0,0,0]]);eq('252 상대 킬',[fire(ids[1],1,4),fire(ids[1],0,4),fire(ids[1],1,0)],[[4,0,0],[4,0,0],[0,0,0]]);
}
// 묶음 253
{
 const {runSkills}=await import('../effects.js'),real=JSON.parse(fs.readFileSync(new URL('../data/effects.json',import.meta.url))),cards=JSON.parse(fs.readFileSync(new URL('../data/cards.json',import.meta.url))),
ids=['U05430','U06816'];initCards(cards,real);eq('253 실제 2장',ids.map(id=>real[id].every(r=>supported(r,'U')===true)),[true,true]);
 const fire=(id,n,a,soul,done,names)=>{const S=setup();S.cards={...T,L1:{...T.L,n:names[0]},L2:{...T.L,n:names[1]}};S.effects={U:real[id]};put(S,0,'U',0);act(S,{t:'ready'});put(S,1,'V',0);put(S,1,'V',1);const P=S.players[0],Q=S.players[1],u=P.field[0],[v,w]=Q.field;w.base.ap=a;if(id==='U06816')v.base.ap=Math.max(1,v.base.ap);w.acted=done;P.soul.t=soul;P.back=[card('L1')];Q.back=[card('L2')];const before=stat(u,'hp');runSkills(S,{stat,ev:e=>S.log.push(e)},u,v,[id===ids[0]?'on_attack':'on_defend'],'pre',{ap0:new Map([[u,n]]),lost:new Map(),foeSlot:0});return [stat(w,'ap'),stat(u,'hp')-before];};eq('253 홀짝 다음 대상',[fire(ids[0],1,3,5,false,['가','나']),fire(ids[0],1,3,4,false,['가','나']),fire(ids[0],1,3,5,true,['가','나'])],[[0,0],[3,0],[3,0]]);eq('253 이름 차이',[fire(ids[1],0,3,5,false,['가나다라','나']),fire(ids[1],0,3,5,false,['가','나'])],[[3,3],[3,1]]);
}
// 묶음 254
{
 const {runSkills}=await import('../effects.js'),real=JSON.parse(fs.readFileSync(new URL('../data/effects.json',import.meta.url))),cards=JSON.parse(fs.readFileSync(new URL('../data/cards.json',import.meta.url))),
ids=['U06683'];initCards(cards,real);eq('254 실제 카드',real[ids[0]].every(r=>supported(r,'U')===true),true);
 const fire=(n,done)=>{const S=setup();S.cards={...T,U:{...T.U,aff:'머시너리'},V:{...T.V,aff:'머시너리'},K:{...T.K,aff:'없음'}};S.effects={U:real[ids[0]]};put(S,0,'U',0);put(S,0,'V',1);put(S,0,'K',2);act(S,{t:'ready'});put(S,1,'V',0);put(S,1,'V',1);put(S,1,'V',2);const u=S.players[0].field[0],vs=S.players[1].field.slice(0,3);vs[0].acted=done;for(const v of vs)v.base.dp=5;const st=()=>vs.map(v=>['dp','hp'].map(k=>stat(v,k))),before=st();runSkills(S,{stat,ev:e=>S.log.push(e)},u,vs[0],['on_attack'],'pre',{ap0:new Map([[u,n]]),lost:new Map()});return st().map((a,i)=>a.map((x,j)=>x-before[i][j]));};eq('254 행동가능 첫 적',[fire(1,false),fire(1,true),fire(0,false)],[[[-2,-2],[0,0],[0,0]],[[0,0],[-2,-2],[0,0]],[[0,0],[0,0],[0,0]]]);
}
// 묶음 255
{
 const real=JSON.parse(fs.readFileSync(new URL('../data/effects.json',import.meta.url))),cards=JSON.parse(fs.readFileSync(new URL('../data/cards.json',import.meta.url))),ids=['U03337','U05606'];initCards(cards,real);
 eq('255 실제 2장',ids.map(id=>real[id].every(r=>supported(r,'U')===true)),[true,true]);
 const fire=(ap,done=false)=>{const S=setup();S.cards={...T,U:{...T.U,st:ap+' / 0 / 9'},K:{...T.K,st:'0 / 1 / 2'},V:{...T.V,st:'0 / 3 / 9'}};S.effects={U:real[ids[0]]};put(S,0,'U',0);act(S,{t:'ready'});put(S,1,'K',0);put(S,1,'V',1);const w=S.players[1].field[1];w.acted=done;let got;const push=S.log.push.bind(S.log);S.log.push=(...es)=>{if(es.some(e=>e.e==='phase'&&e.phase==='battleEnd')&&got===undefined)got=stat(w,'dp');return push(...es);};act(S,{t:'ready'});return got;};
 eq('255 실제 남은 피해와 음수 DP',[fire(8),fire(3),fire(2)],[ -2,3,3]);
 const {runSkills}=await import('../effects.js');const S=setup();S.effects={U:real[ids[0]]};put(S,0,'U',0);act(S,{t:'ready'});put(S,1,'K',0);put(S,1,'V',1);const u=S.players[0].field[0],[v,w]=S.players[1].field;w.acted=true;runSkills(S,{stat,ev:e=>S.log.push(e)},u,v,['on_kill'],null,{ap0:new Map(),lost:new Map(),foeSlot:0,overkill:6});eq('255 행동완료 대상 제외',stat(w,'dp'),0);
}
// 묶음 256
{
 const {runSkills}=await import('../effects.js'),real=JSON.parse(fs.readFileSync(new URL('../data/effects.json',import.meta.url))),cards=JSON.parse(fs.readFileSync(new URL('../data/cards.json',import.meta.url))), ids=['I00073','I00664','U03518','I00068','I00213'];initCards(cards,real);
 eq('256 실제 5장',ids.map(id=>real[id].every(r=>supported(r,cards[id].t)===true)),[true,true,true,true,true]);
 const affinity=(id,names,ranks)=>{const S=setup();S.cards={...T,U:{...T.U,n:names[0],rk:ranks[0]},V:{...T.V,n:names[1],rk:ranks[1]},K:{...T.K,n:names[2],rk:ranks[2]},I:{...T.I,n:cards[id].n}};S.effects={I:real[id]};const us=[];for(const [i,x] of ['U','V','K'].entries()){put(S,0,x,i);us.push(S.players[0].field[i]);}const before=us.map(u=>stat(u,'hp'));for(const u of us)u.item=card('I');synergyCheck(S);const first=us.map((u,i)=>stat(u,'hp')-before[i]);synergyCheck(S);const again=us.map((u,i)=>stat(u,'hp')-before[i]);us[0].item=null;synergyCheck(S);return [first,again,stat(us[0],'hp')-before[0]];};
 eq('256 두 상성 이름과 장착 해제',affinity(ids[0],['포레스트웜','트리트몬스터','일반'],['N','','']),[[1,1,0],[1,1,0],0]);
 eq('256 상성 대상 등급',affinity(ids[1],['오버로드렌더','오버로드렌더','일반'],['N','A','']),[[2,0,0],[2,0,0],0]);
 eq('256 추가 상성 대상', [affinity(ids[3],['히드라','데몬스네이크','일반'],['','','']),affinity(ids[4],['타락천사','다크엘프','일반'],['','',''])], [[[1,1,0],[1,1,0],0],[[1,1,0],[1,1,0],0]]);
 const S=setup();S.cards={...T,U:{...T.U,eq:['장비']},K:{...T.K,eq:['장비']},V:{...T.V,eq:['야수'],st:'3 / 2 / 9'}};S.effects={U:real[ids[2]]};put(S,0,'U',0);act(S,{t:'ready'});put(S,1,'K',0);put(S,1,'V',1);put(S,1,'K',2);const u=S.players[0].field[0],[k,v,w]=S.players[1].field;S.players[1].field[0]=null;runSkills(S,{stat,ev:e=>S.log.push(e)},u,k,['on_kill'],null,{ap0:new Map(),lost:new Map(),foeSlot:0});v.mods.push({s:'ap',d:5,until:'turn'});eq('256 야수만 공방 고정',[stat(v,'ap'),stat(v,'dp'),symOf(v,'ap'),symOf(v,'dp'),symOf(w,'ap')],[0,0,'★','★','']);
}
// 묶음 257
{
 const {runEffects}=await import('../effects.js'),real=JSON.parse(fs.readFileSync(new URL('../data/effects.json',import.meta.url))),cards=JSON.parse(fs.readFileSync(new URL('../data/cards.json',import.meta.url))),ids=['M00322','M00335'];initCards(cards,real);eq('257 실제 2장',ids.map(id=>real[id].every(r=>supported(r,'M')===true)),[true,true]);
 const S=setup();S.cards={...T,...Object.fromEntries(ids.map(id=>[id,T.A2]))};S.effects=Object.fromEntries(ids.map(id=>[id,real[id]]));put(S,0,'U',0);put(S,0,'V',1);put(S,0,'A2',3);const P=S.players[0],Q=S.players[1],a=P.field[0],b=P.field[1],m=P.field[3];a.acted=true;a.dmg=2;a.item=card('I');
 const H={stat,ev:e=>S.log.push(e)};runEffects(S,H,ids[1],0,['activated'],{src:ids[1]});eq('257 아군 유닛만 대칭, 상태 유지',[P.field[1]===a,a.slot,a.acted,a.dmg,a.item.id,P.field[0]===b,P.field[3]===m,b.slot===0],[true,1,true,2,'I',true,true,true]);
 const oldA=[card('K'),card(ids[0])],oldB=[card('L'),card('V')];P.grave=oldA;Q.grave=oldB;runEffects(S,H,ids[0],0,['activated'],{src:ids[0],sourceCard:oldA[1]});eq('257 소각장 순서와 카드 객체 교환',[P.grave===oldB,Q.grave===oldA,Q.grave[1].id],[true,true,ids[0]]);
}
// 묶음 258
{
 const {runEffects}=await import('../effects.js'),real=JSON.parse(fs.readFileSync(new URL('../data/effects.json',import.meta.url))),cards=JSON.parse(fs.readFileSync(new URL('../data/cards.json',import.meta.url))),ids=['M00508','M00349'];initCards(cards,real);eq('258 실제 2장',ids.map(id=>real[id].every(r=>supported(r,'M')===true)),[true,true]);
 const make=()=>{const S=setup();S.cards={...T,V:{...T.V,lv:2},K:{...T.K,lv:3},...Object.fromEntries(ids.map(id=>[id,T.A2]))};S.effects=Object.fromEntries(ids.map(id=>[id,real[id]]));return S;};
 const fire=(S,id)=>runEffects(S,{stat,ev:e=>S.log.push(e)},id,0,['activated'],{src:id});
 const S=make();act(S,{t:'ready'});put(S,1,'D2',1);put(S,1,'D2',3);const Q=S.players[1],old=Q.field[1].card,other=Q.field[3],h=card('A3');h.lvOv=4;Q.hand=[card('U'),null,h,card('D2'),null,null];const soul=Q.soul.t;fire(S,ids[0]);eq('258 첫 마법 슬롯과 레벨 교환',[Q.hand[2]===old,Q.field[1].card===h,Q.field[1].lv,Q.field[3]===other,Q.soul.t===soul],[true,true,4,true,true]);Q.hand=Array(6).fill(null);fire(S,ids[0]);eq('258 핸드 마법 없으면 유지',Q.field[1].card===h,true);
 const A=make();put(A,0,'U',0);put(A,0,'K',1);put(A,0,'V',2);act(A,{t:'ready'});put(A,1,'V',0);const [P,R]=A.players,u=P.field[0],v=P.field[2];v.item=card('I');v.card.hm=[{s:'ap',d:9}];R.hand=[card('L'),null,card('L'),card('L'),card('L'),card('L')];P.hand=Array(6).fill(null);fire(A,ids[1]);eq('258 상대 핸드 원본 이동/공간 제한(낀 아이템은 지닌 채로)',[R.hand[1].id,R.hand[1].hm??null,P.field[2],P.field[0]===u,P.field[1].card.id,R.hand[1].gear,P.hand[0].id,R.field[0]],[ 'V',null,null,true,'K','I','V',null]);
}
// 3-29 Claude 5장
{
 const real=JSON.parse(fs.readFileSync(new URL('../data/effects.json',import.meta.url))),cards=JSON.parse(fs.readFileSync(new URL('../data/cards.json',import.meta.url)));initCards(cards,real);
 const {runEffects}=await import('../effects.js'),ids=['M00228','M00199','E00778','I00818','U05207','L00119'];
 eq('3-29 실제 6장 지원',ids.map(id=>real[id].every(r=>supported(r,cards[id].t)===true)),ids.map(()=>true));
 const make=(x={})=>{const S=setup();S.cards={...T,U:{...T.U,st:'3 / 2 / 9',...x}};return S;};const H=S=>({stat,ev:e=>S.log.push(e)});
 for(const id of ['M00228','M00199']){const S=make();S.effects={[id]:real[id]};S.cards[id]=T.A2;put(S,0,'U',0);const u=S.players[0].field[0];u.item=card('I');u.dmg=4;u.st=[{name:'중급중독',turns:2}];u.mods.push({s:'ap',d:-2,until:'turn'},{s:'dp',d:1,until:'perm'},{s:'ap',d:1,until:'equip',src:'I'});runEffects(S,H(S),id,0,['activated'],{src:id});eq('3-29 원상태 '+id,[stat(u,'ap'),stat(u,'dp'),stat(u,'hp'),u.st.length],[4,3,9,id==='M00199'?1:0]);}
 {const S=make({at:'빛',up:1,cost:{a:{},t:3}});S.effects={E:real.E00778};S.cards.E=T.E2;const u0=(put(S,0,'U',1),S.players[0].field[1]);const f=()=>runEffects(S,H(S),'E',0,['on_enchant'],{src:'E',slotUnit:u0});f();eq('3-29 유지비→유소울',u0.soulOv,{a:{빛:1},t:3});}
 {const S=make({coin:'+C1 / 0 / +C1',at:'대지'});S.effects={L:real.L00119};S.cards={...S.cards,L:{...T.L,n:cards.L00119.n}};put(S,0,'U',0);const u=S.players[0].field[0];runEffects(S,H(S),'L',0,['on_soul_cost'],{src:'L'});eq('3-29 대지 코인 +1',[u.coin.ap.n,u.mods.filter(m=>m.s.startsWith('coin_')).map(m=>m.s+m.d).sort()],[1,['coin_ap1','coin_hp1']]);}
}
// 3-29 특수지형 효과가 소울코스트 원상복구 뒤에도 다음 턴 동안 남음
{
 const real=JSON.parse(fs.readFileSync(new URL('../data/effects.json',import.meta.url))),cards=JSON.parse(fs.readFileSync(new URL('../data/cards.json',import.meta.url)));
 const S=setup();S.cards={...T,U:{...T.U,st:'3 / 2 / 9',coin:'+C1 / 0 / +C2',at:'대지'},L2:{...T.L,n:cards.L00119.n,ps:'매직랜드'}};initCards(S.cards,real);S.effects={L2:real.L00119};put(S,0,'U',0);S.players[0].back=[card('L2'),card('L')];const u=S.players[0].field[0];
 const turn=()=>{const t=S.turn;for(let n=0;n<4&&S.turn===t;n++)act(S,{t:'ready'});return u.mods.map(m=>m.s+m.d+(m.fresh?'!':'')).sort();};
 eq('3-29 지형 코인 유지, 누적 없음',[turn(),turn()],[['coin_ap1','coin_hp1'],['coin_ap1','coin_hp1']]);
}
// 3-30 구름위다리: +코인 유닛 +10%, -코인만 있는 유닛 -10%
{
 const real=JSON.parse(fs.readFileSync(new URL('../data/effects.json',import.meta.url))),cards=JSON.parse(fs.readFileSync(new URL('../data/cards.json',import.meta.url)));
 const S=setup();S.cards={...T,U:{...T.U,st:'3 / 2 / 9',coin:'+C1 / 0 / 0',at:'빛'},V:{...T.V,coin:'-C1 / 0 / 0',at:'빛'},K:{...T.K,coin:'+C1 / 0 / 0',at:'불'},L2:{...T.L,n:cards.L00172.n,ps:'매직랜드'}};initCards(S.cards,real);S.effects={L2:real.L00172};put(S,0,'U',0);put(S,0,'V',1);put(S,0,'K',2);S.players[0].back=[card('L2'),card('L')];
 const t=S.turn;for(let n=0;n<4&&S.turn===t;n++)act(S,{t:'ready'});
 eq('3-30 구름위다리 코인율',S.players[0].field.slice(0,3).map(u=>u.mods.filter(m=>m.s==='rate').map(m=>m.d)),[[0.1],[-0.1],[]]);
}
// 3-31: 슬롯 유닛의 기술·상태를 보는 인첸트
{
  const F = JSON.parse(fs.readFileSync(new URL('../data/effects.json', import.meta.url)));
  const run = (id, sk, st = []) => {
    const cards = { ...JSON.parse(fs.readFileSync(new URL('../data/cards.json', import.meta.url))), ...T, W: { ...T.U, n: '기술유닛', sk }, 위치캣: T.V, [id]: { n: id, t: 'E', lv: 1, side: 'own', slot: 0, keep: '2', cost: { a: {}, t: 1 } } };
    const S = newGame({ cards, decks: [Array(40).fill('L'), Array(40).fill('L')], effects: F, seed: 7 });
    const u = { kind: 'U', card: { id: 'W', k: 1 }, slot: 0, base: { ap: 1, dp: 0, hp: 9 }, sym: { ap: '', dp: '', hp: '' }, coin: {}, mods: [], dmg: 0, kills: 0, owner: 0, lv: 1, summonTurn: 0, st: st.map(name => ({ name, turns: 2 })) };
    S.players[0].field[0] = u;
    runEffects(S, { ev: () => {}, stat: (x, k) => stat(x, k), destroy: () => {}, transform: () => { u.changed = true; }, summon: () => {}, equip: () => {} }, id, 0, ['on_enchant'], { slotUnit: u, src: id });
    return { u, ap: stat(u, 'ap'), sk: u.gsk?.name || sk, st: (u.st || []).map(x => x.name) };
  };
  eq('의문의방 저주공격 +3', [run('E00667', '저주공격').ap, run('E00667', '일반공격').ap], [4, 1]);
  eq('의문의방 부여', run('E00667', '일반공격').sk, '저주공격');
  eq('궁병훈련소 1회째는 장거리만', run('E00710', '일반공격').sk, '장거리공격');
  eq('궁병훈련소 장거리면 포인트블랭크', run('E00710', '장거리공격').sk, '포인트블랭크');
  eq('이름모를성 노화공격', run('E00458', '노화공격').st.includes('상급강화'), true);
  eq('프로즌트리 빙결 있음', run('E00476', '일반공격', ['중급빙결']).st.includes('행동불능'), true);
  eq('프로즌트리 빙결 없음', run('E00476', '일반공격').st, ['하급빙결']);
  eq('마녀용품점', [!!run('E00668', '일반공격', ['하급중독']).u.changed, !!run('E00668', '일반공격').u.changed], [true, false]);
}
// 3-32: 아쿠아에이드 (카드 +3 / =1 / 0) — HP는 그대로
{
  const C = JSON.parse(fs.readFileSync(new URL('../data/cards.json', import.meta.url))), F = JSON.parse(fs.readFileSync(new URL('../data/effects.json', import.meta.url)));
  const S = newGame({ cards: { ...C, ...T }, decks: [Array(40).fill('L'), Array(40).fill('L')], effects: F, seed: 7 });
  const u = { kind: 'U', card: { id: 'U', k: 1 }, slot: 0, base: { ap: 1, dp: 0, hp: 9 }, sym: { ap: '', dp: '', hp: '' }, coin: {}, mods: [], dmg: 0, kills: 0, owner: 0, lv: 1, summonTurn: 0 };
  S.players[0].field[0] = u;
  runEffects(S, { ev: () => {}, stat: (x, k) => stat(x, k) }, 'I01694', 0, ['passive'], { unit: u, src: 'I01694' });
  eq('아쿠아에이드', [stat(u, 'ap'), stat(u, 'dp'), stat(u, 'hp')], [4, 1, 9]);
}
// 3-34: 유닛 단순 이동(핸드·덱·필드 뒤)
{
  const C = JSON.parse(fs.readFileSync(new URL('../data/cards.json', import.meta.url))), F = JSON.parse(fs.readFileSync(new URL('../data/effects.json', import.meta.url)));
  const run = (id, trig, full = false, cost = null) => {
    const S = newGame({ cards: { ...C, ...T }, decks: [Array(40).fill('L'), Array(40).fill('L')], effects: F, seed: 7 });
    const mkU = slot => ({ kind: 'U', card: { id: 'U', k: slot + 1 }, slot, base: { ap: 1, dp: 0, hp: 9 }, sym: { ap: '', dp: '', hp: '' }, coin: {}, mods: [], dmg: 0, kills: 0, owner: 0, lv: 1, summonTurn: 0 });
    const P = S.players[0], a = mkU(0), b = mkU(1); P.field[0] = a; P.field[1] = b; if (cost) a.card.costOv = cost;
    P.hand = Array(6).fill(null); if (full) P.hand = Array.from({ length: 6 }, (_, i) => ({ id: 'L', k: 100 + i }));
    S.players[1].hand = Array(6).fill(null);
    const n = P.deck.length;
    runEffects(S, { ev: () => {}, stat: (x, k) => stat(x, k) }, id, 0, [trig], { src: id, slotUnit: a });
    return { gone: P.field[0] !== a, last: P.field[1] === a, mine: handCards(P).filter(h => h.id === 'U').length, foe: handCards(S.players[1]).filter(h => h.id === 'U').length, deck: P.deck.length - n, top: P.deck[0]?.id };
  };
  eq('히어로슬라이', [run('M00367', 'activated').mine, run('M00367', 'activated', true).gone], [1, true]);
  eq('버려진아이', run('M00398', 'activated').foe, 1);
  eq('마지막이별', [run('M01899', 'activated', false, { a: { 불: 1 }, t: 2 }).deck, run('M01899', 'activated').deck], [1, 0]);
  eq('축지법', run('M00647', 'activated').last, true);
  eq('리제너레이션', run('E00056', 'on_enchant').top, 'U');
}
// 3-35: 추락·상태 제거·소울링크 부활·튜터·듀얼 무료·포춘오오라
{
  const E = await import('../effects.js');
  const rd = f => JSON.parse(fs.readFileSync(new URL('../data/' + f, import.meta.url)));
  const C = rd('cards.json'), FX = rd('effects.json');
  const S = setup(); S.cards = { ...C, ...T }; S.effects = FX; initCards(S.cards, S.effects);
  const H = { ev: () => {}, stat: (x, k) => stat(x, k), summon: (P, id, slot, o) => { P.field[slot] = { kind: 'U', card: { id }, slot, owner: P.i, acted: !!o.stun, mods: [], base: { ap: 0, dp: 0, hp: 1 }, sym: {}, coin: {}, dmg: 0, lv: 1 }; } };
  put(S, 0, 'U', 0); put(S, 0, 'V', 1);
  const P = S.players[0], a = P.field[0], b = P.field[1];
  b.lv = 3; eq('최고레벨 대상', E.resolveTargets(S, 1, 'enemy_field_unit_highest_level', {})[0] === b, true);
  E.giveStatus(S, H, a, '추락', 2, 'x', 'x'); eq('추락 절반', stat(a, 'hp'), 4);
  const run = (me, foe, t) => E.runSkills(S, H, me, foe, t, null, { ap0: new Map(), lost: new Map(), foeSlot: foe?.slot ?? -1 });
  act(S, { t: 'ready' }); put(S, 1, 'U', 0); const f = S.players[1].field[0];
  f.st = [{ name: '소울링크', left: 2 }];
  b.card = { id: 'U07630', k: 1 }; P.field[1] = null; P.grave.push(b.card); run(b, f, ['on_destroy']);
  eq('소울링크 부활', [P.field[1]?.card.id, P.field[1]?.acted, P.grave.length], ['U07630', true, 0]);
  a.card = { id: 'U04188', k: 2 }; a.st = []; f.card = { id: 'U03346', k: 3 }; P.hand[0] = card('U'); run(a, f, ['on_defend']);
  eq('튜터', P.hand[0].gsk?.name, '방어이용');
  eq('듀얼 무료', [E.freeEquip(S, { card: { id: 'U07018' }, lv: 1 }, { lv: 3, cost: { a: { 암흑: 1, 물: 1 }, t: 3 } }), E.freeEquip(S, { card: { id: 'U07018' }, lv: 9 }, { lv: 2, cost: { a: { 암흑: 2 }, t: 2 } })], [true, false]);
}
// 3-36: 속성 아이템 전수·표적 이동·그 턴 레벨
{
  const E = await import('../effects.js');
  const rd = f => JSON.parse(fs.readFileSync(new URL('../data/' + f, import.meta.url)));
  const C = rd('cards.json'), FX = rd('effects.json');
  const S = setup(); S.cards = { ...C, ...T }; S.effects = FX; initCards(S.cards, S.effects);
  const H = { ev: () => {}, stat: (x, k) => stat(x, k) };
  put(S, 0, 'V', 0); put(S, 0, 'U', 1);
  const P = S.players[0], a = P.field[1];
  E.giveStatus(S, H, a, '표적', 3, 'x', 'x'); eq('표적 맨 앞', P.field[0] === a, true);
  a.card = { id: 'U05651', k: 1 }; P.hand = [card('U'), null, null, null, null, null];
  E.runSkills(S, H, a, null, ['on_destroy'], null, { ap0: new Map(), lost: new Map(), foeSlot: -1 });
  eq('아이템전수(불)', C[P.hand[0].gear]?.n, '번자켓');
}
// 3-37: 마법 수치 표현(킬 수·증가량 표기)
{
  const E = await import('../effects.js');
  const rd = f => JSON.parse(fs.readFileSync(new URL('../data/' + f, import.meta.url)));
  const C = rd('cards.json'), FX = rd('effects.json');
  const S = setup(); S.cards = { ...C, ...T }; S.effects = FX; initCards(S.cards, S.effects);
  const H = { ev: () => {}, stat: (x, k) => stat(x, k) };
  put(S, 0, 'U', 0); put(S, 0, 'V', 1);
  const a = S.players[0].field[0], b = S.players[0].field[1]; a.kills = 2;
  const hp = [stat(a, 'hp'), stat(b, 'hp')];
  E.runEffects(S, H, 'M00323', 0, ['activated'], {});
  eq('살인의추억 킬 수', [stat(a, 'hp') - hp[0], stat(b, 'hp') - hp[1]], [2, 0]);
}
// 3-38: 대상 레벨 비교 조건
{
  const E = await import('../effects.js');
  const S = setup(); put(S, 0, 'U', 0); const u = S.players[0].field[0]; u.lv = 3;
  const c = { S, H: { stat: (x, k) => stat(x, k) }, me: S.players[0], foe: S.players[1], self: null };
  eq('대상 레벨 비교', ['대상 레벨≤3', '대상 레벨<3'].map(x => E.parseCond(x).filters.every(f => f(c, u))), [true, false]);
}
// 3-39: 스턴 = AP-2·DP-1·HP-2 + 혼란공격 (사용자 확정 12-22)
{
  const E = await import('../effects.js');
  const rd = f => JSON.parse(fs.readFileSync(new URL('../data/' + f, import.meta.url)));
  const C = rd('cards.json'), FX = rd('effects.json');
  const S = setup(); S.cards = { ...C, ...T }; S.effects = FX; initCards(S.cards, S.effects);
  const H = { ev: () => {}, stat: (x, k) => stat(x, k) };
  put(S, 0, 'U', 0); const u = S.players[0].field[0];
  const b = ['ap', 'dp', 'hp'].map(k => stat(u, k));
  E.giveStatus(S, H, u, '스턴', 3, 'M02885', 'x');
  eq('스턴 수치·기술', [...['ap', 'dp', 'hp'].map((k, i) => stat(u, k) - b[i]), u.gsk?.name, !!u.acted], [-2, -1, -2, '혼란공격', false]);
  put(S, 0, 'V', 1); const v = S.players[0].field[1], c = ['ap', 'dp', 'hp'].map(k => stat(v, k));
  E.giveStatus(S, H, v, '스턴', 2, 'U07051', 'X00162');
  eq('본골렘이 건 스턴은 대상 자신에게', ['ap', 'dp', 'hp'].map((k, i) => stat(v, k) - c[i]), [-2, -1, -2]);
  act(S, { t: 'ready' }); put(S, 1, 'U', 0); const w = S.players[1].field[0], d = stat(u, 'ap'), e = stat(w, 'ap');
  E.giveStatus(S, H, w, '하급중독', 2, 'U07664', 'X00181');
  eq('건 쪽 유닛은 그대로, 중독된 유닛만 감소', [stat(u, 'ap') - d, stat(w, 'ap') - e], [0, -1]);
}
// 3-80: 유닛 → 필드 마법 교체(보물개봉 M02482, 이머전시퓨전 M03437)
{ const rd = f => JSON.parse(fs.readFileSync(new URL('../data/' + f, import.meta.url)));
  const C = rd('cards.json'), FX = rd('effects.json');
  const id = n => Object.keys(C).find(k => C[k].n === n);
  const S = setup(); S.cards = { ...C, ...T }; S.effects = FX; initCards(S.cards, S.effects);
  const H = { ev: () => {}, stat: (x, k) => stat(x, k) };
  put(S, 0, 'U', 0); S.players[1].field[0] = { kind: 'M', card: { id: 'M02577', k: 1 }, slot: 0, owner: 1, lv: 3, acted: false };
  const hooks = { ...H, transform: (u, to) => fxTransform(S, u, to) };
  runEffects(S, hooks, 'M02482', 0, ['activated'], { src: 'M02482' });
  const m = S.players[0].field[0];
  eq('보물개봉: 유닛이 적 마법 카드로', [m.kind, m.card.id, S.players[1].field[0]?.card.id], ['M', 'M02577', 'M02577']);
  put(S, 0, 'V', 1); S.players[0].hand[0] = { id: id('파이널퓨전'), k: 2 };
  runEffects(S, hooks, 'M03437', 0, ['activated'], { src: 'M03437' });
  const n = S.players[0].field[1];
  eq('이머전시퓨전: 핸드는 베타, 유닛은 울티밋퓨전 마법', [C[S.players[0].hand[0].id].n, n.kind, C[n.card.id].n], ['베타', 'M', '울티밋퓨전']);
}
// ---------- 유닛 직접 코드의 섀도우(능력별)·히어로·부여 기술 ----------
{ const L = f => JSON.parse(fs.readFileSync(new URL('../data/' + f, import.meta.url)));
  const cards = L('cards.json'), effects = L('effects.json'), abilities = L('abilities.json');
  const land = Object.keys(cards).find(i => cards[i].t === 'L');
  const run = id => { const S = newGame({ cards, effects, abilities, decks: [Array(40).fill(land), Array(40).fill(land)], seed: 7 });
    S.attacker = 0; S.phase = 'atk'; const P = S.players[0]; P.hand = Array(6).fill(null); P.hero = [];
    P.soul = { a: Object.fromEntries(['불', '물', '숲', '금속', '대지', '빛', '암흑'].map(c => [c, 30])), t: 300 };
    act(S, { t: 'summon', h: handAdd(P, card(id)), slot: 0 }); P.hand = Array(6).fill(null); P.hand[0] = card(id); return { S, P }; };
  { const { S, P } = run('U05506'); act(S, legalActions(S).find(a => a.t === 'shadow' && a.k === 0));
    eq('직접 코드 섀도우: 핸드 카드1 → 소울콜링', cards[P.hand[0].id].n, '소울콜링'); }
  { const { S, P } = run('U07967'); P.hero = [{ n: '다크파워', c: 1, need: 1, card: 'U07967' }];
    const u = P.field[0], ap = stat(u, 'ap'), hp = stat(u, 'hp'); act(S, { t: 'hero', k: 0 });
    eq('직접 코드 히어로: 암흑 유닛 AP/HP+1, 카운터 0', [stat(u, 'ap') - ap, stat(u, 'hp') - hp, P.hero[0].c], [1, 1, 0]); }
  { const { S, P } = run('U07340'); act(S, legalActions(S).find(a => a.t === 'shadow' && a.k === 0));
    eq('직접 코드 기술 추가 부여', P.field[0].xsk?.map(x => x.name), ['강한증오']); }
}
// R조: 아이템 직접 코드
{ const rd = f => JSON.parse(fs.readFileSync(new URL('../data/' + f, import.meta.url)));
  const C = rd('cards.json'), FX = rd('effects.json');
  const id = (n, t) => Object.keys(C).find(k => C[k].n === n && C[k].t === t);
  const mk = () => { const S = setup(); S.cards = { ...C, ...T }; S.effects = FX; initCards(S.cards, S.effects); return S; };
  // 아이템빌드업: 핸드에서 직접 장착할 때만 클랜 3턴
  for (const direct of [true, false]) {
    const S = mk(), noble = Object.keys(C).find(k => C[k].t === 'U' && C[k].aff === '노블');
    put(S, 0, 'U', 0); const u = S.players[0].field[0]; u.card = { id: noble, k: 1 };
    u.item = { id: 'I00308', k: 2 };
    runEffects(S, { ev: () => {}, stat: (x, k) => stat(x, k) }, 'I00308', 0, ['passive', 'on_equip'], { unit: u, src: 'I00308', direct });
    eq('윙부츠 빌드업 직접=' + direct, (u.st || []).map(s => s.name), direct ? ['클랜'] : []);
  }
  // 자폭공격 아이템: 능력치 합으로 공격하고 소멸
  { const S = mk(); put(S, 0, 'U', 0); act(S, { t: 'ready' }); put(S, 1, 'V', 0); act(S, { t: 'ready' });
    const S2 = mk(); put(S2, 0, 'U', 0); S2.players[0].field[0].item = { id: 'I00777', k: 3 }; act(S2, { t: 'ready' }); put(S2, 1, 'V', 0); act(S2, { t: 'ready' });
    eq('데스봄: 공격 후 소멸, 적 HP는 합(10)만큼', [S2.players[0].field[0], S2.players[1].field[0]], [null, null]);
  }
  // 상성 직접 코드: 장착 유닛 이름이 상성카드일 때만
  for (const [name, want] of [['조개병', 0], ['리자드맨', 1]]) {
    const S = mk(); put(S, 0, 'U', 0); const u = S.players[0].field[0];
    if (want) u.card = { id: id('리자드맨', 'U'), k: 4 };
    const a = stat(u, 'ap'); u.item = { id: 'I00047', k: 5 }; synergyCheck(S);
    eq('조개갑옷 상성 ' + name, stat(u, 'ap') - a, want);
  }
}
// 상태 시작/종료 시점의 유닛 직접 코드: 상태를 건 카드(src)의 코드를 부름
{ const S = setup(); S.cards = { ...T, ZZ: { ...T.U, n: '상태시험' } }; S.effects = { ZZ: [
    ['on_summon', '', 'self', 'apply_status', 'status=시험', 'n_turns:2', 'Z1', ''],
    ['on_status_start', '', 'self', 'modify_stats', 'ap=+5', 'n_turns:1', 'Z1', ''],
    ['on_status_end', '', 'self', 'destroy', '', 'instant', 'Z1', '']] };
  initCards(S.cards, S.effects);
  let start = 0, end = 0;
  CUSTOM.ZZ = { on_summon: x => x.status([x.self], '시험', 2), on_status_start: x => { start++; x.add([x.self], { ap: 1 }); }, on_status_end: x => { end++; x.add([x.self], { hp: 1 }); } };
  put(S, 0, 'ZZ', 0);
  const u = S.players[0].field[0];
  eq('직접 코드가 건 상태에 src·효과 ID가 남음', [u.st[0].src, u.st[0].eid], ['ZZ', 'Z1']);
  eq('상태 시작: 직접 코드만 실행(효과 행은 중복 실행 안 함)', [start, stat(u, 'ap')], [1, 2]);
  for (let i = 0; i < 4; i++) act(S, { t: 'ready' });
  eq('상태 종료: 직접 코드만 실행(파괴 행은 실행 안 함)', [start, end, S.players[0].field[0] === u], [2, 1, true]);
  delete CUSTOM.ZZ; }
{ const S = setup(); S.cards = { ...T, ZZ: { ...T.U, n: '상태시험' } }; S.effects = { ZZ: [
    ['on_summon', '', 'self', 'apply_status', 'status=하급강화', 'n_turns:1', 'Z2', ''],
    ['on_status_start', '', 'self', 'modify_stats', 'ap=+5', 'n_turns:1', 'Z2', '']] };
  initCards(S.cards, S.effects);
  CUSTOM.ZZ = { on_status_start: x => false };
  put(S, 0, 'ZZ', 0);
  eq('직접 코드가 false면 기존 효과 행대로', stat(S.players[0].field[0], 'ap'), 6);
  delete CUSTOM.ZZ; }
{ const S = setup(); S.cards = { ...T, ZZ: { ...T.U, n: '상태시험' } }; S.effects = { ZZ: [
    ['on_summon', '', 'self', 'apply_status', 'status=하급강화', 'n_turns:1', 'Z3', ''],
    ['on_status_start', '', 'self', 'modify_stats', 'ap=+5', 'n_turns:1', 'Z3', '']] };
  initCards(S.cards, S.effects);
  CUSTOM.ZZ = { on_status_start: x => 'table' };
  put(S, 0, 'ZZ', 0);
  eq("직접 코드가 'table'이면 공통 상태 표", stat(S.players[0].field[0], 'ap'), 3);
  delete CUSTOM.ZZ; }
// 3-106: 카드 글에 뜻이 적힌 상태
{ const {giveStatus,statusTick}=await import('../effects.js'); const H={ev(){},stat,destroy:(P,u)=>{P.field[u.slot]=null;P.grave.push(u.card);},summon:(P,id,slot)=>{const v={kind:'U',card:{id,k:k++},slot,owner:P.i,base:{ap:1,dp:0,hp:3},sym:{ap:'',dp:'',hp:''},coin:{},mods:[],dmg:0,lv:2,kills:0};P.field[slot]=v;return v;}};
  const S=setup(); initCards(S.cards,{}); S.effects={}; put(S,0,'U',0); put(S,0,'U',1); const [a,b]=S.players[0].field;
  giveStatus(S,H,a,'속박',1,null,null); eq('속박: 거는 턴에는 제자리',a.slot,0); statusTick(S,H); eq('속박: 다음 소울코스트에 상대편 필드로',[a.owner,S.players[1].field[a.slot]===a],[1,true]); { S.players[1].field[a.slot]=null; }
  const ap=stat(b,'ap'),hp=stat(b,'hp'); giveStatus(S,H,b,'환청',1,null,null); eq('환청: 공체 교환',[stat(b,'ap'),stat(b,'hp')],[hp,ap]);
  b.mods=[]; b.st=[]; giveStatus(S,H,b,'돌연변이',2,null,null); eq('돌연변이: 유지턴×2 증가',[stat(b,'ap')-ap,stat(b,'hp')-hp],[4,4]);
  b.mods=[]; b.st=[]; giveStatus(S,H,b,'고독',1,null,null); S.attacker=0; statusTick(S,H); eq('고독: 해제시 다른 아군 파괴',[S.players[0].field.includes(a),S.players[0].field.includes(b)],[false,true]); }
{ const {giveStatus,statusTick}=await import('../effects.js'); const real=JSON.parse(fs.readFileSync(new URL('../data/cards.json',import.meta.url))); const S=setup(); const C=real.cards||real; initCards(S.cards,{}); S.effects={}; put(S,0,'U',0); const u=S.players[0].field[0]; S.cards={...S.cards,...C}; u.card={id:'U00329',k:k++}; initCards(S.cards,{});
  const made=[]; const H={ev(){},stat,destroy(){},summon:(P,id,slot)=>{made.push(S.cards[id].n);return null;}};
  giveStatus(S,H,u,'검의부름',1,null,null); S.attacker=0; statusTick(S,H);
  const want={암흑:'데모닉나이트',불:'자일',물:'블루맨',숲:'킬러픽시',금속:'전장의광전사',대지:'오크',빛:'선더스피어맨'}[S.cards.U00329.at];
  eq('검의부름: 해제시 속성별 유닛 소환',made,want?[want]:[]); }
// Z조: 지형 직접 코드·생성량 변경, 인첸트 남은 유지턴, 게임에서 삭제는 처치가 아님
{ const S = setup(); S.cards = { ...T, ZL: { n: '마법땅', t: 'L', lp: 0 }, ZM: { n: '마법땅2', t: 'L', lp: 0 } }; S.effects = {};
  let ran = [];
  CUSTOM.ZL = { magicLand: true, soul: x => { ran.push('ZL'); x.setProd(x.land, { 불: 2 }, 2); } };
  CUSTOM.ZM = { magicLand: true, soul: x => { ran.push('ZM'); } };
  S.players[0].back = [card('ZL'), card('ZM')];
  for (let i = 0; i < 2; i++) act(S, { t: 'ready' });
  eq('지형 직접 코드: 매직랜드는 맨 앞 것만', ran, ['ZL']);
  for (let i = 0; i < 2; i++) act(S, { t: 'ready' });
  eq('일반지형이 된 뒤에는 다음 매직랜드가 작동', ran, ['ZL', 'ZM']);
  eq('바뀐 생성량으로 소울이 들어옴', S.players[0].soul.a.불, 2);
  delete CUSTOM.ZL; delete CUSTOM.ZM; }
{ const S = setup(); S.cards = { ...T, ZE: { ...T.E2, n: '삭제', tm: '공방', slot: 0, side: 'foe', keep: '5' } }; S.effects = {};
  put(S, 0, 'U', 0); act(S, { t: 'ready' }); put(S, 1, 'U', 0);
  CUSTOM.ZE = { on: x => x.grantOwn([x.su], '삭제방어', false, Infinity), skills: { 삭제방어: { on_defend: x => { x.S.players[x.self.owner].field[x.self.slot] = null; x.fx.removed = true; } } } };
  S.players[1].ench[0] = [{ card: { ...card('ZE'), keepOv: 5 }, owner: 0, keep: 5, up: 0, placedTurn: 0, ok: true, open: false }];
  const u = S.players[0].field[0];
  act(S, { t: 'ready' });
  eq('인첸트가 준 직접 코드 방어기술: 삭제, 처치 수 그대로', [S.players[1].field[0], u.kills], [null, 0]);
  delete CUSTOM.ZE; }
{ const S = setup([], []); const c = { ...card('E2'), keepOv: 2 }; S.players[0].hand[0] = c; S.players[0].soul = { a: {}, t: 5 };
  act(S, { t: 'enchant', h: 0 });
  eq('남은 유지턴(keepOv)을 이어받고 한 번만 씀', [S.players[0].ench[1][0]?.keep, c.keepOv], [2, undefined]); }
// ---------- 시점 직접 코드: atkSeal·atkHit·atkKill·drop·passive·turn_end, 킬 수 ----------
{ const S = setup(); S.cards = { ...T, ZZ: { ...T.U, n: '시점', st: '2 / 0 / 9' } }; S.effects = { ZZ: [['on_destroy', '', 'own_player', 'generate_soul', 'x', 'instant', 'Z4', '']] };
  initCards(S.cards, S.effects); const log = [];
  CUSTOM.ZZ = { atkHit: x => log.push(['hit', x.other.dmg]), turn_end: x => log.push(['end', x.turn]), passive: a => a.add({ ap: 1 }) };
  put(S, 0, 'ZZ', 0); act(S, { t: 'ready' }); put(S, 1, 'V', 0); act(S, { t: 'ready' });
  eq('유닛 상시 직접 코드 + 데미지 뒤 시점 + turn_end', log, [['hit', 3], ['end', 1]]);
  delete CUSTOM.ZZ; }
{ const S = setup(); S.cards = { ...T, ZZ: { ...T.U, n: '처치', st: '5 / 0 / 9' } }; S.effects = { ZZ: [['on_destroy', '', 'own_player', 'generate_soul', 'x', 'instant', 'Z5', '']] };
  initCards(S.cards, S.effects); let n = 0;
  CUSTOM.ZZ = { drop: ['on_destroy'], atkKill: () => n++ };
  put(S, 0, 'ZZ', 0); const u = S.players[0].field[0]; act(S, { t: 'ready' }); put(S, 1, 'K', 0); act(S, { t: 'ready' });
  eq('행 없는 처치 직접 코드', [n, u.kills], [1, 1]);
  delete CUSTOM.ZZ; }
{ const S = setup(); S.cards = { ...T, ZZ: { ...T.U, n: '되돌림', st: '1 / 0 / 9' } }; S.effects = { ZZ: [['on_attack', '', 'opponent', 'modify_stats', 'ap=-1', 'n_turns:1', 'Z6', '']] };
  initCards(S.cards, S.effects);
  CUSTOM.ZZ = { atkSeal: x => x.toDeck([x.other]) };
  put(S, 0, 'ZZ', 0); const u = S.players[0].field[0]; act(S, { t: 'ready' }); put(S, 1, 'V', 0); act(S, { t: 'ready' });
  eq('공격 중 덱으로 옮긴 상대는 킬이 아님', [u.kills, S.players[1].field[0]], [0, null]);
  delete CUSTOM.ZZ; }
// ---------- 사용자 확정 규칙 (실제 카드 데이터) ----------
{ const rd = f => JSON.parse(fs.readFileSync(new URL('../data/' + f, import.meta.url)));
  const C = rd('cards.json'), FX = rd('effects.json'); initCards(C, FX);
  const { runSkills } = await import('../effects.js');
  const sb = Object.keys(C).find(id => C[id].t === 'U' && C[id].sk === '방패파괴');
  const unit = (id, owner, dp) => ({ kind: 'U', card: { id, k: owner + 1 }, slot: 0, owner, base: { ap: 4, dp, hp: 20 }, sym: { ap: '', dp: '', hp: '' }, coin: {}, mods: [], dmg: 0, acted: false, lv: 1, kills: 0 });
  const hit = dp => { const S = newGame({ cards: C, effects: FX, decks: [Array(40).fill('L00071'), Array(40).fill('L00071')], seed: 3 }); S.effects = FX;
    const a = unit(sb, 0, 0), t = unit('U00329', 1, dp); S.players[0].field[0] = a; S.players[1].field[0] = t;
    const fx = { bonus: 0, reduce: 0, lost: new Map(), ap0: new Map([[a, 4]]), dp0: new Map([[t, dp]]) };
    runSkills(S, { ev: () => {}, stat, destroy: () => {} }, a, t, ['on_attack'], 'pre', fx);
    return fx.res.t.dp ? fx.res.t.dp[1] : stat(t, 'dp'); };
  eq('방패파괴: 양수 DP는 0, 음수 DP는 그대로', [hit(3), hit(-2)], [0, -2]);
  const U = (lv, ap) => ({ lv, v: { ap, dp: 0, hp: 1 }, mods: [] });
  const A = [U(1, 1), U(1, 2)], B = [U(1, 2), U(1, 2)]; let dead = [];
  CUSTOM.M00762({ A, B, foe: {}, empty: () => 1, kill: L => dead = L });
  eq('천계의빛: 아군·적군 각각 빈칸 수만큼', dead, [A[0], B[0]]);
  { let got; const cp = f => f; CUSTOM.M00417({ A, B: [B[0]], raw: (u, k) => u.v[k], set: (L, o) => got = o }); eq('동등한힘: 평균은 버림(12-25 원작)', got, { ap: 1, dp: 0, hp: 1 }); }
}
// ---------- 12-23 사용자 답 ----------
{ const rd = f => JSON.parse(fs.readFileSync(new URL('../data/' + f, import.meta.url)));
  const C = rd('cards.json'), FX = rd('effects.json'); initCards(C, FX);
  const { runEffects } = await import('../effects.js'); const { hooks } = await import('../game.js');
  const id = (n, t) => Object.keys(C).find(k => C[k].n === n && C[k].t === t);
  const S = newGame({ cards: C, effects: FX, decks: [Array(40).fill('L00071'), Array(40).fill('L00071')], seed: 3 }); S.effects = FX;
  const [P, Q] = S.players, run = m => runEffects(S, hooks(S), m, 0, ['activated'], { src: m });
  P.hand = [{ id: id('스퀘어가드', 'U'), k: 1 }, { id: 'L00071', k: 2 }, null, null, null, null];
  Q.hand = [{ id: id('티니아', 'U'), k: 3 }, null, null, null, null, null]; P.lp = 2;
  run('M00800');
  eq('대륙변경: 지형 빼고 맞바꿈·레벨 유지·LP-2', [P.hand[0].id, Q.hand[0].id, P.hand[0].lvOv, P.hand[1].id, P.lp], [id('티니아', 'U'), id('스퀘어가드', 'U'), C[id('스퀘어가드', 'U')].lv, 'L00071', 0]);
  const unit = (cid, o, slot) => (S.players[o].field[slot] = { kind: 'U', card: { id: cid, k: S.uid++ }, slot, owner: o, base: { ap: 2, dp: 0, hp: 20 }, sym: { ap: '', dp: '', hp: '' }, coin: {}, mods: [], dmg: 0, acted: false, lv: C[cid].lv, kills: 0, summonTurn: 0 });
  const jo = Object.keys(C).find(k => C[k].t === 'U' && C[k].sk === '조롱공격'), big = Object.keys(C).find(k => C[k].t === 'U' && C[k].lv === 5 && Object.values(C[k].cost?.a || {})[0] === 2);
  unit(jo, 0, 0); const e = unit(big, 1, 0);
  run('M01217');
  eq('공연의대가: 적 무소울 3 이동·HP 3 데미지', [e.lv, stat(e, 'hp')], [2, 17]);
  P.field = [null, null, null, null, null]; Q.field = [null, null, null, null, null]; P.hand = [null, null, null, null, null, null];
  const s = unit(id('스퀘어서번트', 'U'), 0, 0);
  run('M03158');
  eq('저격표식: 교체 대상이 없어도 AP+2·패황의발호', [stat(s, 'ap'), s.xsk?.map(k => k.name)], [4, ['패황의발호']]);
  // 서먼레전드·패황의발호: 상대 남은 소울로 장착 (12-23)
  const { legendName, pawangName } = await import('../series.js');
  const by = t => ({ foe: { soul: { t } } });
  eq('서먼레전드 소울 0~8', [0, 1, 2, 3, 4, 5, 6, 7, 8].map(t => legendName(by(t))), [null, '전설의반지', '전설의검', '전설의방패', '전설의갑옷', '전설의왕관', '전설의신발', '전설의목걸이', null]);
  eq('패황의발호 소울 0·1·7·8', [0, 1, 7, 8].map(t => pawangName(by(t))), [null, '패황의망토', '패황의전투마', null]);
  P.field = [null, null, null, null, null]; Q.soul = { a: {}, t: 2 };
  const s2 = unit(id('스퀘어서번트', 'U'), 0, 0); unit(jo, 1, 0); s2.xsk = [{ name: '패황의발호', from: 'M03158' }];
  const { CUSTOM: CU } = await import('../custom.js');
  let got = null;
  CU.M03158.skills.패황의발호.on_attack({ ap: 3, foe: Q, self: s2, idOf: (n) => n, equip: (u, i) => { got = i; } });
  eq('패황의발호: 상대 남은 소울 2 → 갑주', got, '패황의갑주');
}
// 12-24: 공격흡수·생명흡수는 상대의 ★ 기호를 무시하고 1 깎는다
{ const fx = JSON.parse(fs.readFileSync(new URL('../data/effects.json', import.meta.url))).U07095;
  for (const atk of [true, false]) {
    const S = setup(); S.cards = { ...T, U07095: { ...T.U, st: '1 / 0 / 9' }, ST: { ...T.V, st: '★0 / 0 / ★20' } }; S.effects = { U07095: fx }; initCards(S.cards, S.effects);
    put(S, 0, atk ? 'U07095' : 'ST', 0); act(S, { t: 'ready' }); put(S, 1, atk ? 'ST' : 'U07095', 0); act(S, { t: 'ready' });
    const x = S.players[atk ? 1 : 0].field[0];
    eq(atk ? '공격흡수는 AP 0을 안 깎음(27-01-01 확정)' : '생명흡수는 ★ HP도 깎음', stat(x, atk ? 'ap' : 'hp'), atk ? 0 : 19);
  }   const S = setup(); S.cards = { ...T, U07095: { ...T.U, st: '0 / 0 / 9' }, ST: { ...T.V, st: '★0 / 0 / ★1' } }; S.effects = { U07095: fx }; initCards(S.cards, S.effects);
  put(S, 0, 'ST', 0); act(S, { t: 'ready' }); put(S, 1, 'U07095', 0); act(S, { t: 'ready' });
  eq('생명흡수는 HP 1을 안 깎음(27-01-01 확정)', [S.players[0].field[0] && stat(S.players[0].field[0], 'hp'), S.players[0].grave.length], [1, 0]); }

// 12-24: 차원의작은신 중급 에카마엘 (지형 0개는 보너스 없음, 12-24 사용자 확정)
{ const fx = JSON.parse(fs.readFileSync(new URL('../data/effects.json', import.meta.url))).U05322.filter(r => r[0] === 'turn_start');
  const S = setup(); S.cards = { ...T, U05322: { ...T.U, st: '0 / 0 / 9' } }; S.effects = { U05322: fx }; initCards(S.cards, S.effects);
  S.players.forEach(P => { P.back = []; }); put(S, 0, 'U05322', 4); act(S, { t: 'ready' }); act(S, { t: 'ready' }); act(S, { t: 'ready' });
  const u = S.players[0].field.find(Boolean); eq('중급 에카마엘 지형 0 보너스 없음', u && [stat(u, 'ap'), stat(u, 'hp')], [0, 9]); }

// 12-24: 카드별 코드도 마이너스 AP·DP를 0으로 읽지 않음(비교·값 옮기기)
{ const { default: B } = await import('../custom_b.js');
  const id = Object.keys(B).find(k => String(B[k]).includes("ap: u => x.raw(u, 'dp'), dp: u => x.raw(u, 'ap')"));
  const fx = JSON.parse(fs.readFileSync(new URL('../data/effects.json', import.meta.url)))[id];
  const S = setup(); S.cards = { ...T, [id]: { ...T.A2, n: '교환' } }; S.effects = { [id]: fx }; initCards(S.cards, S.effects);
  act(S, { t: 'ready' }); put(S, 1, 'V', 0); const e = S.players[1].field[0]; e.mods.push({ s: 'dp', d: -3, until: 'turn' });
  runEffects(S, { ev: () => {}, stat, destroy: () => {} }, id, 0, ['activated'], { src: id });
  eq('AP↔DP 교환에서 마이너스 DP 유지', [stat(e, 'ap'), stat(e, 'dp')], [-3, 0]); }

// 12-24: 살아남은 방어 유닛은 앞 칸에 새 유닛이 생겨도 전투창에 남음 (첫 공격 유닛의 공격 뒤 앞 칸에 새 유닛)
{ const S = setup(); S.cards = { ...T, W: { ...T.V, n: '버팀' }, X: { ...T.U, n: '부름' } };
  put(S, 0, 'X', 0); put(S, 0, 'U', 1); act(S, { t: 'ready' }); put(S, 1, 'W', 1);
  const D = S.players[1], w = D.field[1]; let called = 0;
  CUSTOM.X = { on_attack: x => { called++; D.field[0] = { ...w, mods: [], slot: 0, dmg: 0 }; } };
  S.effects = { X: [['on_attack', '', 'self', 'custom', '', 'instant', 'X#1']] }; act(S, { t: 'ready' }); delete CUSTOM.X;
  eq('전투창 유지', [called, S.log.filter(e => e.e === 'hit' && e.kind === 'attack').map(e => e.slot)], [1, [1, 1]]); }

// 12-24: 방어 마법으로 행동불능이 된 공격 유닛은 직접 공격하지 않음(평화선언)
{ const fx = JSON.parse(fs.readFileSync(new URL('../data/effects.json', import.meta.url))).M00241;
  const S = setup(); S.cards = { ...T, M00241: { ...T.D2, n: '평화선언' } }; S.effects = { M00241: fx }; initCards(S.cards, S.effects);
  put(S, 0, 'U', 0); act(S, { t: 'ready' }); put(S, 1, 'M00241', 0); act(S, { t: 'ready' }); act(S, { t: 'ready' });
  eq('행동불능 공격 유닛은 직접 공격 안 함', [S.log.filter(e => e.e === 'magic').length, S.log.filter(e => e.e === 'direct').length], [1, 0]); }

// 12-24: 폭풍우의 빈 칸 수는 한 번만 셈(양쪽 피해가 같음)
{ const fx = JSON.parse(fs.readFileSync(new URL('../data/effects.json', import.meta.url))).M00015;
  const S = setup(); S.cards = { ...T, M00015: { ...T.A2, n: '폭풍우', tm: '공방' } }; S.effects = { M00015: fx }; initCards(S.cards, S.effects);
  put(S, 0, 'K', 1); put(S, 0, 'V', 2); act(S, { t: 'ready' }); S.players[1].hand = Array(6).fill(null); put(S, 1, 'M00015', 0); put(S, 1, 'V', 1);
  const got = []; const push = S.log.push.bind(S.log);
  S.log.push = e => { if (e.e === 'effect' && e.id === 'M00015' && !got.length) got.push(9 - stat(S.players[0].field[2], 'hp'), 9 - stat(S.players[1].field[1], 'hp')); return push(e); };
  act(S, { t: 'ready' });
  eq('폭풍우 양쪽 같은 피해', [got[0] > 0, got[0] === got[1]], [true, true]); }

// 12-24: 유닛 글의 아이템 설명 행은 아이템 수치와 겹쳐 두 번 붙지 않음(엘프소녀)
{ const E = JSON.parse(fs.readFileSync(new URL('../data/effects.json', import.meta.url)));
  const S = setup(['U05776', 'I00920']); S.cards = { ...T, U05776: { ...T.U, n: '엘프소녀', st: '2 / 1 / 3' }, I00920: { ...T.I, n: '우든스카프', eq: ['만능'] } };
  S.effects = { U05776: E.U05776.filter(r => r[1].startsWith('아이템 장착=')), I00920: E.I00920 }; initCards(S.cards, S.effects);
  act(S, { t: 'summon', h: 0, slot: 0 }); act(S, { t: 'item', h: 1, slot: 0 }); synergy(S, null);
  eq('엘프소녀 우든스카프 HP는 한 번만', stat(S.players[0].field[0], 'hp'), 4); }

// 12-24 사용자 확정: 니헤르베가 만든 흑광의검은 카드 글 수치(+2/+1/0), 원래 흑광의검은 자기 수치
{ const E = JSON.parse(fs.readFileSync(new URL('../data/effects.json', import.meta.url)));
  for (const made of [true, false]) {
    const S = setup(['U06708', 'I00673']); S.cards = { ...T, U06708: { ...T.U, n: '니헤르베', st: '7 / 1 / 4' }, I00673: { ...T.I, n: '흑광의검', eq: ['만능'] } };
    S.effects = { U06708: E.U06708.filter(r => r[1].startsWith('아이템 장착=')), I00673: E.I00673 }; initCards(S.cards, S.effects);
    act(S, { t: 'summon', h: 0, slot: 0 });
    const u = S.players[0].field[0], base = ['ap', 'dp', 'hp'].map(k => stat(u, k));
    if (made) CUSTOM.U06708.on_attack({ ap: 1, S, me: S.players[0], idOf: () => 'I00673', setHand: (P, i, c) => { P.hand[i] = c; } });
    const h = made ? 0 : 1; S.players[0].soul = { a: { 암흑: 9 }, t: 99 };
    act(S, { t: 'item', h, slot: 0 }); synergy(S, null);
    const got = ['ap', 'dp', 'hp'].map((k, i) => stat(u, k) - base[i]);
    if (made) eq('만든 흑광의검 +2/+1/0', got, [2, 1, 0]); else eq('원래 흑광의검은 자기 수치', got[0], 3);
  } }

// 12-24 2차 점검: 비아르트 양쪽 봉인 행, 4턴 성장 유닛의 필드 장착, 광기의암살자 감소 대상
{ const E = JSON.parse(fs.readFileSync(new URL('../data/effects.json', import.meta.url)));
  const F = Object.fromEntries(['U06612', 'U06613', 'U06267'].map(k => [k, E[k].map(r => [...r])])); initCards({}, F);
  eq('섀도우울프·페어닉스 4턴 행', ['U06612', 'U06613'].map(k => F[k].some(r => r[0] === 'turn_start' && r[3] === 'equip_rule')), [true, true]);
  eq('광기의암살자 감소는 상대 유닛', F.U06267.filter(r => r[3] === 'modify_stats' && r[0] === 'on_attack')[0][2], 'opponent'); }

// 12-24 사용자 확정: 섀도우스킬로 부여받는 기술제거는 쓴 뒤에만
{ const E = JSON.parse(fs.readFileSync(new URL('../data/effects.json', import.meta.url)));
  const F = { U07383: E.U07383.map(r => [...r]) }; initCards({}, F);
  eq('비아르트 방어 행은 부여용', F.U07383.filter(r => r[0] === 'on_defend').map(r => r[7].includes('G')), [true, true]); }

// 12-24 사용자 확정: 뮬도다 — 필드는 그 턴만, 핸드 유닛은 나온 턴까지
{ const S = setup(['U']); const a = { sealed: false }, h = { id: 'U', k: 1 };
  CUSTOM.U03329.on_kill({ B: [a], foe: { hand: [h, null] }, card: c => S.cards[c.id] });
  S.players[0].hand[0].sealHand = true; act(S, { t: 'summon', h: 0, slot: 0 });
  eq('뮬도다 필드·핸드', [a.sealed, h.sealHand, S.players[0].field[0].sealed], ['turn', true, 'turn']); }

// 12-24 사용자 확정: 포비든소울로 능력이 제거되면 커즈드밀도 없음
{ const E = JSON.parse(fs.readFileSync(new URL('../data/effects.json', import.meta.url)));
  const u = { card: { id: 'U04599' }, st: [{ name: '포비든소울' }] }, S = { effects: E };
  const n = () => skillRows(S, u, ['on_destroy']).length;
  const a = n(); u.noAbility = true; eq('전야 능력 제거 뒤 커즈드밀 없음', [a, n()], [1, 0]); }

// 12-24 묶음 검사: 조롱·제압은 이미 죽을 상대를 HP 1로 살리지 않음, 실드어택은 DP 차이의 크기, 코인양도는 같은 배틀의 다음 싸움부터
{ const E = JSON.parse(fs.readFileSync(new URL('../data/effects.json', import.meta.url)));
  const go = (id, me, foes, ids = [id]) => { const S = setup(); S.cards = { ...T, [id]: { ...T.U, n: id, eq: ['장비'], st: me }, W: { ...T.U, eq: ['장비'], coin: '+C2 / 0 / +C1', st: '2 / 0 / 60' } }; foes.forEach((st, i) => { S.cards['F' + i] = { ...T.U, eq: ['장비'], st }; });
    S.effects = Object.fromEntries([[id, E[id].map(r => [...r])]]); initCards(S.cards, S.effects); return S; };
  for (const id of ['U04709', 'U02048']) { const S = go(id, '5 / 0 / 9', ['1 / 1 / 2']); put(S, 0, id, 0); act(S, { t: 'ready' }); put(S, 1, 'F0', 0); act(S, { t: 'ready' }); eq(id + ' 처치한 상대는 살아나지 않음', S.players[1].field[0], null); }
  { const S = go('U05904', '5 / 1 / 9', ['0 / 3 / 9']); put(S, 0, 'U05904', 0); act(S, { t: 'ready' }); put(S, 1, 'F0', 0); act(S, { t: 'ready' }); eq('아크엔젤 실드어택: 상대 DP가 높아도 차이만큼', S.log.find(e => e.e === 'hit').dmg, 4); }
  { const S = go('U02408', '0 / 0 / 1', ['9 / 0 / 9', '3 / 0 / 9']); put(S, 0, 'F0', 0); put(S, 0, 'F1', 1); act(S, { t: 'ready' }); put(S, 1, 'U02408', 0); put(S, 1, 'W', 1); act(S, { t: 'ready' }); eq('코인양도: 다음 싸움에서 코인 3개', S.log.filter(e => e.e === 'coin').map(e => e.d.f.length)[1], 3); }
  eq('그림에만 적힌 기술 12장', ['U05295', 'U05299', 'U05303', 'U05307', 'U05311', 'U05315', 'U05319', 'U05775', 'U05776', 'U05777', 'U05779', 'U01328'].filter(k => !E[k].some(r => r[0] === 'on_attack')), []); }

// 12-24 마법 관찰표: 사신의협상 계열 7장 — 4레벨 이상 마법을 파괴했고 핸드에 아이템이 없으면 핸드 카드 1 소각
{ const E = JSON.parse(fs.readFileSync(new URL('../data/effects.json', import.meta.url))), C0 = JSON.parse(fs.readFileSync(new URL('../data/cards.json', import.meta.url)));
  const got = ['M03421', 'M03422', 'M03423', 'M03424', 'M03425', 'M03426', 'M03427'].map(id => { const S = setup(); S.cards = { ...C0, ...T, [id]: { ...C0[id], cost: { a: {}, t: 1 } }, M4: { n: '큰마법', t: 'M', lv: 4, tm: '공격', cost: { a: {}, t: 4 } }, L: { ...T.L, prod: { a: { [C0[id].at]: 1 }, t: 1 } } };
    S.effects = { [id]: E[id].map(r => [...r]) }; initCards(S.cards, S.effects); put(S, 0, 'M4', 0); S.players[0].field[0].card.tmOv = '방어'; put(S, 0, 'U', 1); act(S, { t: 'ready' }); S.players[1].hand[0] = card('U'); S.players[1].hand[1] = card('U'); S.players[1].hand[2] = card(id); act(S, { t: 'magic', h: 2, slot: 0 }); act(S, { t: 'ready' });
    return S.players[1].grave.filter(c => c.id === 'U').length; });
  eq('사신의협상 계열: 아이템 없으면 핸드 1장 소각', got, [1, 1, 1, 1, 1, 1, 1]); }

// 12-24 기술 묶음 검사(유닛 6,970장)에서 고친 것
{ const R = f => JSON.parse(fs.readFileSync(new URL('../data/' + f, import.meta.url))), E = R('effects.json'), C0 = R('cards.json');
  const go = (id, st, foe, o = {}) => { const S = setup(); S.cards = { ...C0, ...T, [id]: { ...C0[id], st, coin: '0 / 0 / 0', cost: { a: {}, t: 1 }, up: 0 }, F0: { ...T.U, eq: ['장비'], aff: '없음', race: '없음', st: foe }, F1: { ...T.U, st: '4 / 1 / 9' } }; S.effects = { [id]: E[id].map(r => [...r]) }; initCards(S.cards, S.effects);
    put(S, 0, id, 0); if (o.pair) put(S, 0, id, 1); act(S, { t: 'ready' }); put(S, 1, 'F0', 0); put(S, 1, 'F1', 1); act(S, { t: 'ready' }); return S; };
  const hit = S => S.log.find(e => e.e === 'hit').dmg;
  eq('솔생성은 AP 1 이상만, 속성+총 1', ['0 / 0 / 9', '2 / 0 / 9'].map(st => { const S = go('U00329', st, '0 / 0 / 9'); return S.log.filter(e => e.e === 'skill' && e.op === 'generate_soul').length; }), [0, 1]);
  eq('물구나무는 AP 1 이상만', hit(go('U01390', '0 / 0 / 9', '0 / 0 / 9')), 0);
  eq('연합공격은 자신을 세지 않음(타르칸·후우)', ['U06175', 'U07496'].map(id => hit(go(id, '5 / 0 / 9', '0 / 0 / 9'))), [5, 5]);
  eq('리에네트의 공격기술은 원작에서 방어무시(12-25)', hit(go('U07790', '5 / 0 / 9', '4 / 2 / 9')), 5);
  eq('순화능력은 데미지 뒤(은혜의신관·알프레드)', ['U08493', 'U06119'].map(id => hit(go(id, '5 / 0 / 20', '6 / 2 / 9'))), [3, 3]);
  eq('화염공격 DP 감소는 데미지 뒤(히드라·화염의악마)', ['U04696', 'U06121'].map(id => hit(go(id, '5 / 0 / 9', '0 / 2 / 9'))), [4, 4]);   // 데미지 3 + 화염 1 (원작은 한꺼번에)
  eq('하급중독공격은 데미지 뒤(케브에피)', hit(go('U06666', '5 / 0 / 9', '0 / 2 / 9')), 3);
  eq('섀도우로 받는 기술은 쓰기 전에 없음(페리오니크·본에고소드)', [hit(go('U07732', '5 / 0 / 9', '0 / 2 / 9')), go('U08134', '5 / 0 / 9', '0 / 2 / 9').log.some(e => e.op === 'generate_soul')], [3, false]);
  eq('아로스아벨 방어무시', hit(go('U04183', '5 / 0 / 9', '0 / 4 / 9')), 5); }

// 12-24: abilities.json이 가리키는 줄이 실제 섀도우·히어로 줄인지(효과 줄을 앞에 끼워 넣으면 어긋남)
{ const R = f => JSON.parse(fs.readFileSync(new URL('../data/' + f, import.meta.url))), E = R('effects.json'), A = R('abilities.json'), bad = [];
  for (const id in A) for (const i of [...(A[id].sh || []).flatMap(s => s.rows || []), ...(A[id].hero?.rows || [])]) if (E[id] && !/[SH]/.test(E[id][i]?.[7] || '')) bad.push(id);
  eq('능력표 줄 번호', [...new Set(bad)].slice(0, 10), []); }

// 12-24 인첸트 묶음 검사에서 나온 오류
{ const { observeE } = await import('../../tools/check2/observe_ench.mjs'), r = (id, n) => Object.fromEntries(observeE(id).res)[n] || '';
  eq('적 칸 인첸트 유지턴', [/우1 H7→5/.test(r('E00044', '맞는유닛')), /우4사라짐/.test(r('E00643', '큰유닛')), /변화 없음/.test(r('E00493', '맞는유닛')), /기월락/.test(r('E00278', '인첸트조건'))], [true, true, true, true]);
  eq('리제너레이션 상태 유지', /하급생명회복/.test(r('E00056', '맞는유닛')), true);
  eq('무기상의뒷문', /적1 H9→6/.test(r('E00563', '맞춤:SP/보석 13장')), true);
  eq('독성포자 마법', /적1 H/.test(r('E00140', '맞춤:유소울2(마법)')), true); }

// 12-24 아이템 묶음 검사에서 나온 오류
{ const { checkItem } = await import('../../tools/check2/observe_item.mjs'), C = await import('../../tools/check2/core.mjs');
  eq('아이템 수치', ['I00032', 'I00318', 'I00356', 'I01388', 'I01394', 'I00298', 'I00120'].flatMap(i => checkItem(i).bad.filter(b => /글:|했을/.test(b))), []);
  const wear = (id, o) => { const S = C.scene({ F: [[C.dummy({ eq: ['만능'], ...o })], []] }); C.equip(S, 0, id, 0); return C.unit(S, S.players[0].field[0]); };
  eq('숲의예언서', wear('I01211', { sk: '재생능력' }).sk, '강한재생'); eq('하피의깃털 호드', /스피시즈/.test(wear('I01403', { race: '호드' }).st), true);
  const S = C.scene({ F: [[C.dummy({ eq: ['만능'], n: '앞' }), C.byName('파동학자', 'U')[0]], []] }), h0 = C.unit(S, S.players[0].field[1]).hp; C.equip(S, 0, 'I01717', 1); eq('파동조리기 상성 한 번만', C.unit(S, S.players[0].field[1]).hp - h0, 3); }

// 12-24 유닛 섀도우 점검에서 나온 오류
{ const C = await import('../../tools/check2/core.mjs'), AT = ['불', '물', '대지', '숲', '빛', '암흑', '금속'];
  const use = (id, k = 0, times = 1, o = {}) => { const S = C.scene({ back: o.back || [], hand: o.h || [[], []], grave: o.g || [[], []], F: [[{ id }], o.b || []] }); S.phase = 'atk'; S.players.forEach(P => { P.soul = { a: Object.fromEntries(AT.map(a => [a, 40])), t: 200 }; });
    const cost = []; for (let i = 0; i < times; i++) { const t0 = S.players[0].soul.t; try { C.act(S, { t: 'shadow', slot: 0, k }); cost.push(t0 - S.players[0].soul.t); } catch { cost.push('X'); } } return { S, cost, u: S.players[0].field[0] }; };
  eq('섀도우 연속 비용은 두 번째부터 그대로', use('U05188', 0, 4).cost, [2, 3, 3, 3]);
  eq('빠졌던 섀도우 버튼', ['U07984', 'U08055', 'U08339', 'U08387', 'U08388', 'U05012', 'U07325', 'U08352', 'U07320', 'U05197'].map(id => use(id).cost[0]), [3, 2, 2, 3, 3, 1, 2, use('U08359').cost[0], 2, 2]);
  const up = [{ id: C.dummy({ n: '가', st: '▲5 / 2 / 9' }) }, { id: C.dummy({ n: '나', st: '▲4 / 2 / 9' }) }];
  eq('전의상실은 다음 ▲ 유닛으로', use('U08230', 0, 2, { b: up }).S.players[1].field.filter(Boolean).map(u => u.mods.some(m => m.s === 'symrm:ap')), [true, true]);
  eq('섀도우로 받는 기술은 카드 기술이 아님', ['U07338', 'U07974', 'U06774', 'U07754'].map(id => C.cards[id].sk), ['저주공격', '무한의제물', '일반공격', '수호일격/수호희생']);
  const f = [{ id: C.dummy({ n: '적', st: '5 / 2 / 9', sk: '흡혈공격', dp: 100 }) }];
  eq('절대의지 중급망각', use('U08149', 0, 1, { b: f }).S.players[1].field[0].gsk?.name, '일반공격'); }

// 12-24 유닛 상태·강화 점검에서 나온 오류
{ const C = await import('../../tools/check2/core.mjs'), d = C.dummy, st = (id, turn, back, o = {}) => { const S = C.scene({ turn, back: [back, ['ZL불']], F: [[{ id }], o.b || []], hand: [o.h || [], []] }); const u = S.players[0].field[0]; Object.assign(u, o.u || {}); u.acted = true; S.phase = 'atk'; C.turn(S); return S; };
  const sum = (id, back, o = {}) => { const S = C.scene({ turn: 5, back: [back, ['ZL불']], hand: [[...(o.h || []), id], []], F: [[], o.b || []] }); S.phase = 'atk'; S.players[0].soul = { a: Object.fromEntries(['불', '물', '대지', '숲', '빛', '암흑', '금속'].map(a => [a, 40])), t: 200 }; C.act(S, { t: 'summon', h: (o.h || []).length, slot: 0 }); return S; };
  const e = d({ n: '적', st: '3 / 1 / 9' }), F0 = S => S.players[0].field[0], L = (a, n) => Array(n).fill('ZL' + a);
  eq('쉐이프쉬프팅', ['U04180', 'U04184', 'U04186'].map(id => C.cards[F0(sum(id, L('불', 3), { b: [{ id: e }, { id: e }] })).card.id].n), ['라오', '다이엔', '미스골드']);   // 소환한 순간이 아니라 다음 소울코스트에 바뀜(12-25 원작)
  eq('레벨링 7턴', ['U04587', 'U04592'].map(id => F0(st(id, 6, L('불', 3))).lv), [7, 7]);
  eq('엔트 열매맺기(소환한 턴엔 안 함)', F0(sum('U04358', L('숲', 3))).item?.id, undefined);   // 다음 소울코스트부터(12-25 원작)
  eq('포비든파워는 걸 때 바로', ['U01531', 'U01674'].map(id => C.unit(sum(id, L(C.cards[id].at, 3)), F0(sum(id, L(C.cards[id].at, 3)))).ap - +C.cards[id].st.split(' / ')[0].replace(/\D/g, '')), [2, 2]);
  eq('3차 강화는 낮은 레벨 아이템 공짜', ['U01671', 'U01861'].map(id => { const S = C.scene({ F: [[{ id }], []], hand: [[d({ t: 'I', n: '템', lv: 1, eq: ['야수'], at: '물', cost: { a: { 물: 1 }, t: 1 } })], []] }); S.phase = 'atk'; S.players[0].soul = { a: {}, t: 0 }; return C.legalActions(S).some(a => a.t === 'item'); }), [true, true]);
  eq('5차 강화가 적 강화 제거(불그림자)', st('U07012', 5, L('불', 9), { b: [{ id: 'U01318' }] }).players[1].field[0].card.noEnh, true); }

// 12-24 사용자가 준 원문: 로어 마크 비용 ●(자신 속성 1), DP는 ★0. 마크드레인은 오블리비언보다 먼저, 봉인보다 늦게
{ const C = await import('../../tools/check2/core.mjs'); const cost = (id, at) => { const S = C.scene({ F: [[{ id }], [{ id: C.dummy({ st: '2 / ▲3 / 6' }) }]] }); const P = S.players[0]; P.soul = { a: { [at]: 1 }, t: 1 }; S.phase = 'atk';
    const can = C.legalActions(S).some(a => a.t === 'shadow'); if (can) C.act(S, { t: 'shadow', slot: 0, k: 0 }); const u = S.players[1].field[0]; return [can, P.soul.t, C.stat(u, 'ap'), C.stat(u, 'dp'), C.stat(u, 'hp'), u.mods.find(m => m.s === 'sym:dp')?.sym]; };
  for (const [id, at] of [['U08403', '암흑'], ['U08404', '불'], ['U08405', '물'], ['U08406', '숲'], ['U08407', '금속'], ['U08408', '대지'], ['U08409', '빛']]) eq('로어 마크 ' + id, cost(id, at), [true, 0, 2, 0, 6, '★']);
  eq('로어 마크는 다른 속성 소울로 못 씀', cost('U08403', '불')[0], false);
  const S = C.scene({ F: [[{ id: 'U07081' }], [{ id: 'U08409' }]] }), d = S.players[1].field[0], b = C.stat(d, 'ap'); d.mods.push({ s: 't', until: 'perm' }); d.mods.push({ s: 'hp', d: 40, until: 'perm' }); S.phase = 'atk'; C.act(S, { t: 'ready' }); if (S.phase === 'def') C.act(S, { t: 'ready' });
  eq('마크드레인은 오블리비언보다 먼저', [C.stat(d, 'ap') - b, d.st.some(s => s.name === '중급망각')], [2, true]); }

// 12-24 사용자 결정: 에리슈키갈 소속변경 = ○ 1
{ const C = await import('../../tools/check2/core.mjs');
  const f = (aff, n) => { const S = C.scene({ F: [[{ id: 'U07160' }], []], hand: [[C.dummy({ aff })], []] }), P = S.players[0]; P.soul = { a: {}, t: n }; S.phase = 'atk'; const b = C.unit(S, P.field[0]).aff; const can = C.legalActions(S).some(a => a.t === 'shadow' && a.k === 1); if (can) C.act(S, { t: 'shadow', slot: 0, k: 1 }); const e = C.unit(S, P.field[0]).aff; return [can, P.soul.t, e === b ? '그대로' : e]; };
  eq('소속변경 ○1', f('다크로어', 1), [true, 0, '다크로어']); eq('소속변경 소울 0이면 못 씀', f('다크로어', 0)[0], false); eq('세 소속이 아니면 안 바뀜', f('가드', 1)[2], '그대로'); }

// 12-24 사용자가 준 원문: 데우스마키나 기계신의등장 = ○○○
{ const C = await import('../../tools/check2/core.mjs');
  const f = n => { const S = C.scene({ F: [[{ id: 'U08395' }], []], grave: [[], ['U08403', 'U08404']] }), P = S.players[0]; P.soul = { a: {}, t: n }; S.phase = 'atk'; const can = C.legalActions(S).some(a => a.t === 'shadow'); if (can) C.act(S, { t: 'shadow', slot: 0, k: 0 }); return [can, P.soul.t, P.field.filter(u => u && u.card.id !== 'U08395').length]; };
  eq('기계신의등장 소울 2면 못 씀', f(2)[0], false); eq('기계신의등장 ○○○', f(3), [true, 0, 2]); }

// 12-24 사용자 확정: 사열식은 실제로 나온 수로 2 이하 판정
{ const C = await import('../../tools/check2/core.mjs'); const g = C.dummy({ aff: '가드' }), e = C.dummy();
  const f = (n, fill) => { const S = C.scene({ hand: [['M03527', ...Array(n).fill(g)], []], F: [Array(fill).fill({ id: e }), []] }); S.phase = 'atk'; C.act(S, { t: 'magic', h: 0, slot: fill }); S.phase = 'atk'; C.act(S, { t: 'ready' }); if (S.phase === 'def') C.act(S, { t: 'ready' }); const L = S.players[0].field.filter(u => u && C.cards[u.card.id].n === '세인트가디언'); return [L.length, L.filter(u => u.st?.some(s => s.name === '중급생명회복')).length]; };
  eq('사열식', [f(2, 0), f(3, 0), f(4, 3)], [[2, 2], [3, 0], [1, 1]]); }

// 12-24 사용자 확정: 크릭 화염공격도 DP에 막히면 무효(다른 화염공격 카드와 같은 결과)
{ const C = await import('../../tools/check2/core.mjs');
  const f = (id, dp) => { const S = C.scene({ F: [[{ id }], [{ id: C.dummy({ st: `0 / ${dp} / 9` }) }]] }), u = S.players[0].field[0]; u.mods.push({ s: 'ap', d: 6 - C.stat(u, 'ap'), until: 'perm' }); S.phase = 'atk'; S.log = []; C.act(S, { t: 'ready' }); if (S.phase === 'def') C.act(S, { t: 'ready' }); return S.log.find(e => e.e === 'hit' && e.kind === 'attack').dmg; };
  eq('크릭 화염공격', [6, 5, 4].map(d => f('U08433', d)), [0, 2, 3]); eq('다른 화염공격과 같음', [6, 5, 4].map(d => f('U08658', d)), [0, 2, 3]); }

// 네추럴블레스: 대상 마법의 레벨 ≤ 양쪽 유닛 수
{ const C = await import('../../tools/check2/core.mjs');
  const S = C.scene({ F: [[{ id: C.dummy() }], [{ id: C.dummy() }]], hand: [['M00409'], [C.dummy({ t: 'M', lv: 1 }), C.dummy({ t: 'M', lv: 2 }), C.dummy({ t: 'M', lv: 3 }), C.dummy()]] }); S.phase = 'atk'; C.act(S, { t: 'magic', h: 0, slot: 1 }); C.turn(S);
  eq('네추럴블레스는 레벨 2 이하 적 마법만', S.players[1].grave.map(c => S.cards[c.id].lv).sort(), [1, 2]); }

// 상성 보너스는 상대 카드가 있을 때만(메이·라바라파이마·리자드수험생)
{ const C = await import('../../tools/check2/core.mjs');
  const f = (...ids) => { const S = C.scene({ turn: 2, F: [ids, []] }); C.turn(S); const u = C.unit(S, S.players[0].field[0]); return [u.ap, u.dp, u.hp]; };
  eq('메이 상성', [f('U03328'), f('U03328', 'U02336')], [[8, 2, 7], [8, 3, 7]]); eq('라바라파이마 상성', [f('U03628'), f('U03628', 'U01159')], [[3, 0, 3], [5, 0, 3]]); eq('리자드수험생 혼자', f('U03234'), [2, 0, 1]);
  const S = C.scene({ F: [['U03234'], []] }); C.equip(S, 0, 'I00850', 0); const u = C.unit(S, S.players[0].field[0]); eq('수험생의거울 상성은 한 번만', [u.ap, u.dp, u.hp], [4, 0, 4]); }

// "N턴 추가 부여"는 남은 턴에 더함(키스멧·카르마·예지)
{ const C = await import('../../tools/check2/core.mjs');
  const f = (id, name) => { const S = C.scene({ F: [[id], [C.dummy({ st: '1 / 0 / 1' }), C.dummy({ st: '3 / 1 / 30' })]] }); let left; const push = S.log.push.bind(S.log); S.log.push = e => { if (e.e === 'phase' && e.phase === 'battleEnd') left = S.players[0].field[0]?.st?.find(s => s.name === name)?.left; return push(e); }; C.turn(S); return left; };
  eq('키스멧 추가 부여', ['U03590', 'U03591', 'U03593', 'U03595'].map(i => f(i, '키스멧')), [4, 4, 4, 4]); eq('카르마 추가 부여', ['U03589', 'U03592', 'U03594'].map(i => f(i, '카르마')), [2, 2, 2]);
  const S = C.scene({ F: [['U06715'], []] }); const P = S.players[0]; const b = P.field[0].st.find(s => s.name === '예지').left; S.phase = 'atk'; C.act(S, { t: 'shadow', slot: 0, k: 0 }); eq('미래예측은 예지 +1', P.field[0].st.find(s => s.name === '예지').left, b + 1); }

// 아이템 상성이 실제로 붙는지(장착으로 늘어난 AP/DP/HP가 상성 없는 유닛보다 큰 만큼)
{ const C = await import('../../tools/check2/core.mjs');
  const f = (u, it) => { const keep = C.cards[u]; C.cards[u] = { ...keep, eq: ['만능'] };
    const run = x => { const S = C.scene({ F: [[x], []] }); C.equip(S, 0, it, 0); const b = C.unit(S, S.players[0].field[0]); return [b.ap, b.dp, b.hp]; };
    const a = run(u), b = run(C.dummy({ n: '무관', st: keep.st, coin: keep.coin, eq: ['만능'], at: keep.at })); C.cards[u] = keep; return a.map((v, i) => v - b[i]); };
  eq('아이템 상성 라바소드·본쏘우·그린애플크림', [f('U05217', 'I00982'), f('U05216', 'I01074'), f('U05232', 'I01086')], [[3, 0, 1], [2, 0, 2], [2, 0, 1]]);
  eq('아이템 상성 검게변한바위·각성의열매', [f('U05234', 'I01117'), f('U05202', 'I01152')], [[1, 0, 0], [0, 1, 3]]);
  eq('아이템 상성 천도복숭아·마스터링·천상의은사', [f('U01307', 'I00484'), f('U03008', 'I00670'), f('U01866', 'I01011')], [[0, 0, 0], [2, 0, 0], [1, 0, 1]]); }

// 전투 중에 "코인 수를 N으로" 바꾸면 그 전투에 바로 반영(일확천금·협박)
{ const C = await import('../../tools/check2/core.mjs');
  const S = C.scene({ hand: [['M01408'], []], F: [[null, C.dummy({ coin: '+1C2 / 0 / +1C1', st: '2 / 0 / 20' })], [C.dummy({ st: '1 / 0 / 20' })]] }); S.phase = 'atk'; C.act(S, { t: 'magic', h: 0, slot: 0 });
  let got; const push = S.log.push.bind(S.log); S.log.push = e => { if (!got && e.e === 'coin') got = C.unit(S, S.players[0].field.find(u => u && u.kind === 'U')).c; return push(e); }; C.turn(S);
  eq('공격 코인만 5(원작 12-25)', got, '+1C5/0/+1C1'); }

// 칠월칠석 합 7은 자신도 셈(12-24 사용자): 자신1+아군3+적3
{ const C = await import('../../tools/check2/core.mjs'); const u = () => C.dummy({ st: '2 / 1 / 20' });
  const go = k => { const S = C.scene({ atk: 1, hand: [['M01211'], []], back: [Array(7).fill('ZL불'), ['ZL불']], F: [[null, ...Array.from({ length: k }, u)], [u(), u(), u()]] }); S.phase = 'def'; C.act(S, { t: 'magic', h: 0, slot: 0 });
    const push = S.log.push.bind(S.log); let hit = false; S.log.push = e => { if (e.e === 'phase' && e.phase === 'battleEnd') hit ||= S.players[1].field.some(x => x?.kind === 'M') || S.players[1].grave.some(c => S.cards[c.id].n === '홀리레인'); return push(e); }; C.turn(S); return hit; };
  eq('칠월칠석 합7', [go(3), go(4)], [true, false]); }

// 필드 카드 수를 세는 마법은 자신도 셈(12-24 사용자): 의문의행렬(아군2+적3+자신=6), 비틀그루핑 빈 공간
{ const C = await import('../../tools/check2/core.mjs'); const u = () => C.dummy({ st: '2 / 1 / 20' });
  const go = (id, n, m) => { const S = C.scene({ atk: 1, hand: [[id], []], F: [[null, ...Array.from({ length: n }, u)], Array.from({ length: m }, u)] }); S.phase = 'def'; C.act(S, { t: 'magic', h: 0, slot: 0 });
    const push = S.log.push.bind(S.log); let got; S.log.push = e => { if (!got && e.e === 'phase' && e.phase === 'battleEnd') got = S.players.map(P => P.field.filter(x => x && x.kind === 'U').map(x => C.unit(S, x))); return push(e); }; C.turn(S); return got; };
  eq('의문의행렬 합6은 자신 포함', go('M02044', 2, 3)[0].map(v => v.ap), [8, 8]); }

  { // 2차 1601~2600 점검에서 고친 것
    const C = await import('../../tools/check2/core.mjs');
    const id = n => C.byName(n)[0];
    const S = C.scene({ F: [[null, id('라푸시누'), C.dummy({})], [C.dummy({ st: '0/0/90' })]] });
    const names = () => (S.players[0].field[2].st || []).map(x => x.name).join();
    const { giveStatus } = await import('../effects.js');
    const u = S.players[0].field[2];
    for (const want of ['하급빙결', '중급빙결', '상급빙결', '상급빙결']) { giveStatus(S, { ev: () => {}, stat: () => 1, destroy: () => {} }, u, '빙결', 2); eq('빙결 단계 ' + want, names(), want); }
    const rows = JSON.parse((await import('fs')).readFileSync(new URL('../data/effects.json', import.meta.url))).U04256;
    eq('배틀프리스트: 견습생 몫 상성 행 없음', rows.filter(r => r[1] === '상성카드=트윙클견습생' && r[2] === 'self').length, 0);
  }
// 아이언월: AP+2/HP-2, 유닛 3 = 1~3번 전부(12-24 사용자)
{ const C = await import('../../tools/check2/core.mjs');
  const rows = JSON.parse((await import('fs')).readFileSync(new URL('../data/effects.json', import.meta.url))).M00573;
  eq('아이언월', rows.map(r => r[2] + ':' + r[4]), [1, 2, 3].map(n => 'ally_field_unit_' + n + ':ap=+2').concat([1, 2, 3].map(n => 'enemy_field_unit_' + n + ':hp=-2'))); }

// 1224 2차 점검: 매직뮤지션 아리아, 리에네트 응축, 람히르 상성
{ const C = await import('../../tools/check2/core.mjs');
  const sum = (id, back) => { const S = C.scene({ hand: [[id], []], back }); C.act(S, { t: 'summon', h: 0, slot: 0 }); return C.unit(S, S.players[0].field[0]); };
  eq('매직뮤지션 아리아 → 카룸무', sum('U04209', [['ZL불', 'ZL불', 'ZL물'], []]).n, '카룸무');
  eq('리에네트 응축', sum('U07790').st.startsWith('응축'), true);
  const S = C.scene({ F: [['U03926', C.byName('리틀람히르')[0]], [C.dummy({})]] }), v = C.unit(S, S.players[0].field[0]);
  eq('람히르 상성', [v.ap, v.hp], [8, 8]); }

// 코인 결과 HP 0: 공격 전에 파괴, 상대는 킬·피해 없음
{ const { newGame: NG, hooks: HK, act: AC } = await import('../game.js'), fs = await import('fs'), rd = n => JSON.parse(fs.readFileSync(new URL('../data/' + n + '.json', import.meta.url)));
  const cs = rd('cards'), fx = rd('effects'), D0 = { n: '시험', t: 'U', at: '불', lv: 1, up: 0, cost: { t: 0, a: {} }, st: '2 / 0 / 10', coin: '0 / 0 / 0', sk: '일반공격' };
  for (const p of [0, 1]) { const S = NG({ cards: { U99001: D0, U07813: cs.U07813 }, effects: { U07813: fx.U07813 || [] }, decks: [Array(30).fill('U99001'), Array(30).fill('U99001')], seed: 1, options: { coinRate: 0 } });
    S.attacker = 0; const H = HK(S); H.summon(S.players[p], 'U07813', 0, {}); const o = H.summon(S.players[1 - p], 'U99001', 0, {}); AC(S, { t: 'ready' }); const e = AC(S, { t: 'ready' });
    const i = e.findIndex(v => v.e === 'destroy' && v.id === 'U07813');
    eq('코인 HP0은 공격 전 파괴 ' + p, [i >= 0, e.slice(0, i).some(v => v.e === 'hit'), o.kills || 0], [true, false, 0]); } }

// 1차 강화: 버리면 표시 개수만큼 무소울(원작 카드 자료의 값과 카드 그림). 라리슈어만 3개
{
  const rd = n => JSON.parse(fs.readFileSync(new URL('../data/' + n + '.json', import.meta.url))), cs = rd('cards'), fx = rd('effects');
  const burn = (id, p, set = {}) => { const S = newGame({ cards: cs, effects: fx, decks: [Array(30).fill('L00007'), Array(30).fill('L00007')], seed: 1 }); S.attacker = p; S.phase = 'atk';
    const P = S.players[p], c = Object.assign(card(id), set); P.hand = [c, null, null, null, null, null]; P.soul = { a: {}, t: 6 }; act(S, { t: 'burn', h: 0 }); return [P.soul.t - 6, c]; };
  const dual = id => { const d = cs[id], n = Object.keys(d.cost?.a || {}).length; return 'UI'.includes(d.t) && n > 1 ? n : 0; }, M = Object.keys(cs).filter(k => cs[k].mark === '1');
  eq('1차 강화 장수', [M.length, M.filter(k => cs[k].markN).join()], [440, 'U06794']);
  eq('1차 강화 소각', M.filter(k => [0, 1].some(p => burn(k, p)[0] !== (k === 'U06794' ? 3 : 1) + dual(k))), []);
  eq('표시 없는 카드 소각', ['U04111', 'U05322', 'U05324', 'U05563', 'M02911', 'U07813'].map(k => burn(k, 0)[0]), [0, 0, 0, 0, 0, 0]);
  eq('1차 강화 부여·제거', [burn('U07813', 0, { boost1: true })[0], burn('U06794', 0, { boost1: true })[0], burn(M.find(k => k !== 'U06794' && !dual(k)), 0, { noEnh: true })[0], burn('U06794', 0, { noEnh: true })[0], burn('U06794', 1)[1].gsk?.name], [1, 3, 0, 3, '일반공격']);
}

// 전투에서 막는 쪽 기술이 걸리는 때(원작 대조 2027-01-01)
{ const C = await import('../../tools/check2/core.mjs'), { hooks: HK, strike: ST } = await import('../game.js');
  const hit = (a, d, p = 0) => { const S = C.scene({ atk: p, F: p ? [[d], [a]] : [[a], [d]] }); S.phase = 'atk'; HK(S); const A = S.players[p], D = S.players[1 - p], u = A.field[0], t = D.field[0]; ST(S, A, u, D, t, 'attack');
    return { u: ['ap', 'dp', 'hp'].map(k => C.stat(u, k)), t: ['ap', 'dp', 'hp'].map(k => C.stat(t, k)), us: u.sealed, ts: t.sealed }; };
  for (const p of [0, 1]) {
    const r = hit(C.dummy({ sk: '매료공격', st: '1 / 0 / 9' }), 'U08376', p);            // 니클라렌 기술제거: 매료공격이 먼저 발동(AP 0), 그 뒤 둘 다 영구 봉쇄
    eq('기술제거는 공격 기술 뒤에 ' + p, [r.t[0], r.us, r.ts], [0, 'perm', 'perm']);
    eq('기술방어는 공격 기술보다 먼저 ' + p, hit(C.dummy({ sk: '매료공격', st: '1 / 0 / 9' }), 'U01311', p).t[0], 6);
    eq('데미지 감소가 조롱공격 계산 앞에 ' + p, hit(C.dummy({ sk: '조롱공격', st: '4 / 0 / 9' }), 'U06818', p).t, [13, 1, 1]);   // 시리우스는 9/1/7로 시작: 4-1(감소)-1(DP)=2 → AP +4, HP 1
  }
  eq('짝수저주', [hit(C.dummy({ st: '4 / 0 / 9' }), 'U05392').t[2], hit(C.dummy({ st: '5 / 0 / 9' }), 'U05392').t[2]], [7, 2]); }

// 아이템 '=숫자'는 값만 정함(12-03 사용자): 고래꼬리 HP=6을 끼고 맞으면 깎임
{ const C = await import('../../tools/check2/core.mjs'), { hooks: HK, strike: ST, directEquip: DE } = await import('../game.js');
  for (const p of [0, 1]) { const a = C.dummy({ st: '4 / 0 / 9' }), d = C.dummy({ st: '8 / 2 / 4' }), S = C.scene({ atk: p, F: p ? [[d], [a]] : [[a], [d]] }); S.phase = 'atk'; HK(S);
    const A = S.players[p], D = S.players[1 - p], t = D.field[0], c = C.mk('I00095'); t.item = c; DE(S, D, t, c); const h = C.stat(t, 'hp'); S.phase = 'battle'; ST(S, A, A.field[0], D, t, 'attack'); eq('고정 체력 아이템도 피해를 받음 ' + p, [h, C.stat(t, 'hp')], [6, 4]); } }

{ const C = await import('../../tools/check2/core.mjs');   // 27-01-01: 매직랜드는 그 속성 유소울 1+무소울 1, 2차 강화가 글에 빠진 유닛
  eq('지형 비용', ['L00114', 'L00131', 'L00250', 'L00285'].map(k => C.cards[k].cost || null), [{ a: { 암흑: 1 }, t: 1 }, { a: { 암흑: 2, 불: 1 }, t: 2 }, null, { a: { 암흑: 1 }, t: 2 }]);
  const S = C.scene({ atk: 0, F: [['U06663'], []] }), { secondBoost } = await import('../effects.js'), { hooks: HK } = await import('../game.js'); S.players[0].nextSoul = { a: {}, t: 0 }; secondBoost(S, S.players[0], HK(S)); eq('이와데호아 2차 강화', S.players[0].nextSoul, { a: { 암흑: 1 }, t: 1 }); }

console.log(`규칙 시험 ${ok}개 통과, ${bad}개 틀림`);
