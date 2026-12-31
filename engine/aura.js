// 오라 (12-25 원작 확인): 오라는 '상태'로 걸린다. 오라 유닛을 핸드에서 소환한 순간과 매 소울코스트에 1턴짜리 상태를 다시 걸어 준다.
// 그래서 오라 유닛이 그 턴에 파괴돼도 다음 소울코스트까지는 남고, 오라 유닛보다 나중에 나온 유닛은 다음 소울코스트부터 받는다.
// 같은 종류의 오라를 가진 유닛은 서로 받지 않고, 오라 유닛이 여럿이어도 한 번만 걸린다.
import { AURA, EP12, EP46, CHAPTER, NOT_LEGEND } from './data/aura-units.js';
import { ARTIST } from './data/artist.js';
AURA.T_XG4 = 2;                                             // 울티밋퓨전 4마리 이상
const STAY = new Set([2, 70]);                              // 6차 강화(상태·섀도우 능력 제거)에도 남는 오라
export const auraType = u => {
  if (!u || u.kind !== 'U') return 0; if (u.card.aura4) return 2; if (u.card.lead) return 19; if (u.noAbility || u.card.blank) return 0;
  const t = AURA[u.card.id] || 0; return u.card.noStSh && !STAY.has(t) || u.card.noEnh && t === 2 ? 0 : t;
};
const cd = (S, u) => S.cards[u.card.id];
const race = (S, u) => u.raceOv || u.card.raceOv || cd(S, u).race, aff = (S, u) => u.affOv || u.card.affOv || cd(S, u).aff, at = (S, u) => u.atOv || u.card.atOv || cd(S, u).at;
const has = v => v && v !== '없음' && v !== '무';
const colors = (S, u) => Object.values(cd(S, u).cost?.a || {}).filter(n => n > 0).length;
const artist = id => (ARTIST.SD.includes(id) ? 'SD' : ARTIST.NOX.includes(id) || id === 'U06627' ? 'NOX' : SG.has(id) ? 'SG' : null);
const SG = new Set();                                       // 07493~07499의 작가(직접 코드의 목록을 custom에서 넣어 줌)
export const setSG = L => { for (const id of L) SG.add(id); };
const half = (S, P) => (P.back.length >= S.opt.backfield ? 3 : P.back.length % 2 ? 2 : 1), GR = ['', '하급', '중급', '상급'];
const one = n => () => n, all = () => true;
// [종류들, 상태 이름, 받을 유닛(S, 받는 유닛, 오라 유닛), 오라 유닛마다 따로 보는지, 건 카드(상태 정의)]
const RULE = {
  2: [[2], (S, P) => GR[half(S, P)] + '오오라', all],
  22: [[22], (S, P) => GR[P.back.length % 2 ? 2 : 1] + '포춘', all],
  25: [[25], one('훈련오라'), all],
  27: [[27], one('에피소드오라'), (S, u) => EP12.has(u.card.id), 0, 'EP12'],
  28: [[28], one('에피소드오라'), (S, u) => EP46.has(u.card.id), 0, 'EP46'],
  39: [[39], one('챕터오라'), (S, u) => CHAPTER.has(u.card.id)],
  29: [[29], one('애트리뷰트'), (S, u, a) => at(S, u) === at(S, a)],
  18: [[18, 50], one('하급트라이브'), (S, u, a) => has(race(S, a)) && race(S, u) === race(S, a), 1],
  19: [[19], one('리더쉽'), (S, u, a) => has(aff(S, a)) && aff(S, u) === aff(S, a), 1],
  20: [[20], one('하급히어로'), (S, u, a) => u.lv < a.lv, 1, 'U06496'],
  65: [[65], one('레전드오라'), (S, u) => !NOT_LEGEND.has(u.card.id)],
  35: [[35], one('아티스트오라'), (S, u, a) => { const n = artist(a.card.id); return !!n && artist(u.card.id) === n; }, 1],
  70: [[70], one('이카젠오라'), all],
  68: [[68], one('황제의위엄'), (S, u) => at(S, u) === '금속'],
  72: [[72], one('듀얼'), (S, u) => colors(S, u) > 1],
  37: [[37, 38], one('중급트라이브'), (S, u, a) => has(race(S, a)) && race(S, u) === race(S, a), 1],
  33: [[33], one('패황의위엄'), all],
  34: [[34], one('하급히어로'), (S, u, a) => u.lv >= a.lv, 1, 'U06496'],
};
const ORDER = [2, 22, 25, 27, 28, 39, 29, 18, 19, 20, 65, 35, 70, 68, 72, 37, 33, 34], KEY = { 50: 18, 38: 37 };
const plain = n => n.replace(/^(하급|중급|상급)/, '');
function cast(S, P, k, give) {
  const [types, name, ok, each, src] = RULE[k], F = P.field.filter(u => u?.kind === 'U'), A = F.filter(u => types.includes(auraType(u)));
  for (const a of each ? A : A.slice(0, 1)) for (const u of F) if (!types.includes(auraType(u)) && !(u.card.noStSh && types.includes(AURA[u.card.id])) && P.field[u.slot] === u && ok(S, u, a)) give(u, name(S, P), src);
}
// 핸드에서 소환한 순간: 그 유닛이 가진 오라만, 아직 그 상태가 없는 유닛에게
export function auraSummon(S, u, giveStatus) {
  const t = auraType(u), k = KEY[t] || t; if (!RULE[k]) return;
  cast(S, S.players[u.owner], k, (v, name, src) => { if (!v.st?.some(s => plain(s.name) === plain(name))) giveStatus(v, name, src); });
}
// 소울코스트: 두 필드 모두 다시 걸어 둠(발동은 바로 뒤의 상태 처리에서 함께)
export function auraTurn(S, later) { for (const k of ORDER) for (const P of S.players) cast(S, P, k, later); }
// 자신에게 거는 것: [종류들, 상태 이름, 소환 때도 거는지, 턴]
const SELF = [[[4], () => '디바인오라', false, 1], [[32, 50], u => (['U05322', 'U05563'].includes(u.card.id) ? '중급' : '하급') + '에카마엘', true, 1], [[30], () => '클라이맥스', true, 1], [[31], () => '세이크리드', false, 1], [[23], () => '새크리파이스', true, Infinity], [[23], () => '유니온', true, Infinity]];
export function selfSummon(u, giveStatus) { const t = auraType(u); for (const [T, n, now, k] of SELF) if (now && T.includes(t)) giveStatus(u, n(u), k); }
export function selfTurn(S, later) { for (const [T, n, , k] of SELF) for (const P of S.players) for (const u of P.field) if (T.includes(auraType(u))) later(u, n(u), null, k); }
const handU = (S, u, ok) => S.players[u.owner].hand.filter(h => h && ok(S.cards[h.id].t) && (h.atOv || S.cards[h.id].at) === (u.atOv || S.cards[u.card.id].at)).length;
const ecLand = (S, u) => S.players[u.owner].back.filter(L => S.cards[L.id].race === '에카마엘').length;
// 상태의 실제 효과
export const AURA_ST = {
  디바인오라: { fn: ({ S, u, add }) => { const n = handU(S, u, t => t === 'U'); if (n) { add('ap', n); add('hp', n); } } },
  세이크리드: { fn: ({ S, u, add }) => { const n = handU(S, u, t => t === 'U' || t === 'I'); if (n) { add('ap', n + 1); add('hp', n + 1); } } },
  클라이맥스: { fn: ({ S, u, add }) => { const n = Math.floor(S.players[u.owner].deck.length / 10) % 10; if (n) { add('ap', -n); add('hp', -n); } } },
  하급에카마엘: { fn: ({ S, u, add }) => { const n = ecLand(S, u); if (n) add(n % 2 ? 'ap' : 'hp', 1); } },
  중급에카마엘: { fn: ({ S, u, add }) => { const n = ecLand(S, u); if (n) { add('ap', n % 2 ? 3 : 1); add('hp', n % 2 ? 1 : 3); } } },
  하급오오라: { d: { hp: 2 } }, 중급오오라: { d: { ap: 2 } }, 상급오오라: { d: { ap: 1, hp: 1 } },
  하급포춘: { rate: 0.2 }, 중급포춘: { fn: ({ u, add }) => { for (const k of ['ap', 'dp', 'hp']) if (u.coin[k] && u.coin[k].op !== '-') add('coin_' + k, 1); } },
  // 훈련 상태인 유닛만: 그 턴 자기 속성 유소울이 늘어 레벨 증가(백필드 짝수 +1, 홀수 +2, 9레벨까지)
  훈련오라: { fn: ({ S, u }) => { if (!u.st?.some(s => s.name === '훈련')) return; const odd = S.players[u.owner].back.length % 2, n = u.lv >= 9 ? 0 : odd && u.lv < 8 ? 2 : odd || u.lv < 9 ? 1 : 0; if (n) S.levelColor?.(u, n); } },
  하급트라이브: { d: { ap: 1, hp: 1 } }, 리더쉽: { d: { ap: 1, hp: 1 } }, 애트리뷰트: { d: { ap: 1, hp: 1 } }, 레전드오라: { d: { ap: 1, hp: 1 } }, 아티스트오라: { d: { ap: 1, hp: 1 } },
  듀얼: { d: { ap: 1, dp: 1, hp: 1 } }, 황제의위엄: { d: { ap: 2, hp: 2 } },
  중급트라이브: { fn: ({ S, u, add }) => { const odd = S.players[u.owner].back.length % 2; add('ap', odd ? 1 : 2); add('hp', odd ? 2 : 1); } },
  패황의위엄: { fn: ({ S, u, add }) => { if ((S.cards[u.card.id].dp || 0) < 60) for (const k of ['ap', 'dp', 'hp']) add(k, 1); } },
  에피소드오라: { fn: ({ S, u, s, add }) => { const T = s.src === 'EP46' ? EP46 : EP12, n = Math.min(4, S.players[u.owner].field.filter(v => v?.kind === 'U' && T.has(v.card.id)).length); step(n, add); } },
  // 자신을 뺀 챕터 유닛 수(오라 유닛도 셈, 원작)
  챕터오라: { fn: ({ S, u, add }) => step(Math.min(4, S.players[u.owner].field.filter(v => v !== u && v?.kind === 'U' && CHAPTER.has(v.card.id)).length), add) },
  // 이카젠 오라: 적 소각장 맨 위 유닛의 등급에 따라. 유닛이 없으면 AP+1
  이카젠오라: { fn: ({ S, u, add }) => { const g = S.players[1 - u.owner].grave.findLast(c => S.cards[c.id].t === 'U'), r = g && +S.rarity?.[g.id]; const [a, d, h] = !g ? [1, 0, 0] : [0, 1, 6].includes(r) ? [1, 0, 1] : [2, 3, 5].includes(r) ? [1, 1, 1] : [4, 21, 22].includes(r) ? [2, 0, 2] : r === 9 ? [3, 0, 3] : [1, 0, 0]; add('ap', a); if (d) add('dp', d); if (h) add('hp', h); } },
};
function step(n, add) { const v = [null, [1, 0], [1, 1], [2, 1], [2, 2]][n]; if (v) { add('ap', v[0]); if (v[1]) add('hp', v[1]); } }
