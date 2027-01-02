import { pumpCost } from './pump_cost.js';
// GR1: 등급 판정이 필요한 유닛. 형식은 engine/custom_v1.js 와 같음(x = effects.js 직접 코드 도우미). 해석은 assumptions.md
import RAR from './data/rarity.js';
import Y from './custom_y.js';
import { stat } from './game.js';
const M = {};
const ids = s => s.split(/\s+/).filter(Boolean).map(v => 'U' + v);
const reg = (list, def) => { for (const id of ids(list)) M[id] = { ...(M[id] || {}), ...def }; };

// ---------- 등급 ----------
// 등급 판정: DB 레어도 코드 = 카드 그림에 인쇄된 등급(12-23)
// 코드 4 = 유니크(카드 그림에 UNIQUE로 인쇄, 12-23 확인). U06501·U06502만 그림이 EVENT.
const rar = id => { const c = RAR[id] ?? ''; return id === 'U06501' || id === 'U06502' ? '5' : c; };
const isUniq = id => rar(id) === '4' || rar(id) === '8';   // 이카젠은 유니크 범주(GR2와 동일)
const isEvent = id => rar(id) === '5' || rar(id) === '이벤트';
const epicOrSecret = id => rar(id) === '22' || rar(id) === '21';

// ---------- 공용 ----------
const STATS = ['ap', 'dp', 'hp'];
const all = n => ({ ap: n, dp: n, hp: n });
const MODS = ['lvOv', 'lvPerm', 'costOv', 'costAdd', 'lpOv', 'prodOv', 'prodKeep', 'hm', 'gsk', 'xsk', 'tmOv', 'gear', 'hst', 'hsym', 'hcoin', 'hset', 'hadd', 'hup', 'handTurn', 'hkills', 'hpT', 'noShadow', 'plain', 'raceOv', 'affOv', 'atOv', 'episodeBack', 'episodeUp', 'eqAny', 'noEnh', 'noStSh'];
// 핸드 카드를 다른 카드로 바꿈: 앞서 받은 변경은 없어짐
const turnInto = (card, id, extra = {}) => { for (const k of MODS) delete card[k]; Object.assign(card, { id, made: true }, extra); return card; };
const made = (x, id, extra = {}) => ({ id, k: x.S.uid++, made: true, ...extra });
const ncsOf = (x, id) => ({ a: {}, t: x.S.cards[id].cost?.t ?? x.S.cards[id].lv ?? 0 });
const handList = (x, P, f = () => true) => P.hand.filter(h => h && f(x.card(h), h));
const handUnit = (x, P, f) => handList(x, P, (d, h) => d.t === 'U' && (!f || f(d, h)))[0];
const unhand = (P, card) => { const i = P.hand.indexOf(card); if (i >= 0) P.hand[i] = null; return i >= 0; };
const born = (x, name, where = 'next', stun = false, side = x.me.i, cid) => { const F = x.S.players[side].field, old = new Set(F); x.make(name, where, 1, stun, side, cid); return F.find(u => u && !old.has(u)) || null; };
const has = (u, name) => !!u.st?.some(s => s.name === name);
const coinsOf = u => u.coinEff || u.coin || {};
const up = (x, u) => Math.max(0, (x.card(u.card).up || 0) + (u.upd || 0) - (u.handUp || 0));
const permHm = card => (card.hm || []).filter(m => m.perm);
const plus1 = (ap, hp) => [{ s: 'ap', d: ap, perm: true }, { s: 'hp', d: hp, perm: true }];
// 섀도우 스킬로 '추가' 부여하는 기술: 그 턴만
const addTurn = (x, name) => { const u = x.self; x.addOwn([u], name); const s = u.xsk?.find(s => s.name === name && s.from === u.card.id); if (s) s.turn = true; };

// ======================= 카핀: 소각장소환형 섀도우오라 =======================
const graveSummon = x => {
  const G = x.me.grave;
  if (G.length < 5) return;                                          // 5장을 소각할 수 없으면 아무 일 없음
  for (let i = 0; i < 5; i++) G.splice(Math.floor(x.S.rng.next() * G.length), 1);
  const pool = G.filter(c => ['U', 'M'].includes(x.card(c).t) && !isUniq(c.id) && rar(c.id) !== '8');
  const cost = handList(x, x.me)[0], F = x.me.field;
  if (!pool.length || !cost || F.every(Boolean)) return;
  const c = pool[Math.floor(x.S.rng.next() * pool.length)];
  // putAt은 빈칸을 먼저 당긴다. 시전자까지 남아 있을 카드 수가 삽입 위치다.
  const next = F.slice(0, x.self.slot + 1).filter(Boolean).length;
  const made = x.card(c).t === 'U' ? x.summonAt(c.id, 'next', { card: c }) : x.putAt(x.me, next, c);
  if (!made) return;
  G.splice(G.indexOf(c), 1);
  unhand(x.me, cost); G.push(cost);
};
// 코인버스트·소울번은 카드 행이 처리
reg('05108 05109 05110 05111 05112 05113 05114', { shadow: [graveSummon] });
// 뫼비우스·소울익스플로는 형제 카드(U05130) 코드
reg('05129 05131 05133 05135', { on_attack: Y.U05130.on_attack, on_destroy: Y.U05130.on_destroy, shadow: [graveSummon] });
reg('05130 05132 05134', { shadow: [graveSummon] });

// ======================= 영수: 베리어블어택 · 신비의영단 =======================
reg('08380 08381 08382 08383 08384 08385 08386', {
  on_attack: x => { const n = x.me.field.filter(u => u && u !== x.self && rar(u.card.id) !== rar(x.self.card.id)).length; if (n) x.add([x.self], { ap: n }); },
  on_defend: x => {
    const h = handUnit(x, x.me); if (!h) return;
    const t = x.B.find(u => x.d(u).dp > x.card(h).dp); if (t) turnInto(h, t.card.id);
  },
});

// ======================= 트릭 시리즈: 트릭카드 · 코인토스 · 트릭사이트 =======================
const trickCard = x => {
  if (!x.fromHand || x.self.card.noStSh || x.attrKinds() > 1) return false;
  const src = handUnit(x, x.foe, (d, h) => !['9', '8', '22'].includes(rar(h.id)) && !isUniq(h.id));
  if (!src) return;
  const id = src.id;
  for (const h of handList(x, x.foe, d => d.t === 'U')) if (h !== src) turnInto(h, id);
};
const trickSight = x => {
  const n = {}; for (const h of handList(x, x.foe)) { const t = x.card(h).t; n[t] = (n[t] || 0) + 1; }
  x.fx.reduce += Math.floor(Math.max(0, ...Object.values(n)) / 2);
};
const trick = (id, toss) => reg(id, { on_summon: trickCard, on_attack: toss, on_defend: trickSight });
const handCoins = (x, h) => x.handCoin(h);
const coinMax = c => Math.max(0, ...STATS.map(k => c[k]?.n || 0));
const coinTotal = c => STATS.reduce((n, k) => n + (c[k]?.n || 0), 0);
// 블랙코인토스
trick('08507', x => { const n = coinsOf(x.self).ap?.op === '-' ? coinsOf(x.self).ap.n : 0, h = handUnit(x, x.foe); if (n && h) { h.lvOv = (h.lvOv ?? x.card(h).lv) + n; h.hup = (h.hup || 0) + n; } });
// 버닝코인토스
trick('08508', x => {
  const h = handUnit(x, x.foe); if (!h) return;
  const dp = h.hset?.dp ?? x.base(x.card(h)).dp; h.hset = { ...h.hset, dp: -Math.abs(dp) || 0 };
  const c = handCoins(x, h).dp; if (c) h.hcoin = { ...h.hcoin, dp: { ...c, op: '-' } };
});
// 블루코인토스: 자신보다 코인 수가 많은 적 핸드 유닛 1
trick('08509', x => {   // 공·방·체 코인 가운데 가장 많은 수로 비교(원작)
  const mine = coinMax(coinsOf(x.self)), h = handUnit(x, x.foe, (d, h) => coinMax(handCoins(x, h)) > mine); if (!h) return;
  const c = handCoins(x, h); h.hcoin = { ...h.hcoin, ...Object.fromEntries(STATS.filter(k => c[k] && ['+', 'x', '×'].includes(c[k].op)).map(k => [k, null])) };
});
// 핸드 유닛 수치를 깎음: ★·▲가 붙은 수치도 깎임(원작)
const cutHand = (x, h, o) => { for (const k in o) h.hm = [...(h.hm || []), { s: k, d: -o[k], force: true, perm: true }]; };
// 그린코인토스
trick('08510', x => {
  const h = handUnit(x, x.foe, (d, h) => !!handCoins(x, h).hp?.n); if (!h) return;
  const n = handCoins(x, h).hp.n; cutHand(x, h, { ap: n, dp: n });
});
// 메탈코인토스
trick('08511', x => { const n = coinsOf(x.self).ap?.n || 0, h = handUnit(x, x.foe); if (n && h) cutHand(x, h, { ap: n }); });
// 랜드코인토스
trick('08512', x => {
  const h = handUnit(x, x.foe, (d, h) => coinTotal(handCoins(x, h)) > 0); if (!h) return;
  const c = handCoins(x, h), next = { ...h.hcoin };
  for (const k of STATS) {
    if (c[k]?.op === '+') next[k] = c[k].n > 2 ? { ...c[k], n: c[k].n - 2 } : null;
    else if (c[k]?.op === '-') next[k] = { ...c[k], n: Math.min(5, c[k].n + 2) };
  }
  h.hcoin = next;
});
// 빔코인토스: 영구 표기가 없어 그 카드를 필드에 올린 턴까지(12-10 확정 규칙)
trick('08513', x => {   // 코인 수가 자신보다 적은 유닛의 코인을 x1C1로(원작)
  const mine = coinMax(coinsOf(x.self)), h = handUnit(x, x.foe, (d, h) => { const n = coinMax(handCoins(x, h)); return n && n < mine; }); if (!h) return;
  const c = handCoins(x, h); h.hcoin = { ...h.hcoin, ...Object.fromEntries(STATS.filter(k => c[k]?.n).map(k => [k, { op: 'x', per: 1, n: 1 }])) };
});

// ======================= 매직체이서 (공격 기술은 카드 행) =======================
reg('08540 08541 08542 08543 08544 08545 08546', { on_destroy: x => {
  if (!x.burn(x.me, (d, c) => d.t === 'M' && ['3', '12', '13'].includes(rar(c.id)), 1) || !x.me.hand[0]) return;   // 핸드 첫 칸이 비어도 마법은 사라짐(원작)
  const old = x.self.card;
  x.setHand(x.me, 0, made(x, old.id, { hm: [...permHm(old), ...plus1(1, 1)] }));
} });

// ======================= 주엘박스 =======================
const gemOf = id => {
  const r = rar(id);
  if (r === '6') return '토파즈'; if (r === '0') return '사파이어'; if (r === '1') return '에메랄드'; if (r === '2') return '루비';
  if (r === '3' || isEvent(id) || isUniq(id)) return '다이아몬드';
  if (['21', '22', '9'].includes(r)) return '탄자나이트';
  return null;
};
const jewel = { on_kill: x => {
  const o = x.other, h = o && handUnit(x, x.foe), name = o && gemOf(o.card.id);
  if (h && name) turnInto(h, x.idOf(name, 'I'));
} };
const jewelry = (id, def) => reg(id, { ...def, drop: ['on_kill'], shadow: [x => addTurn(x, '주엘박스')], skills: { 주엘박스: jewel } });
// 오미너스문
jewelry('06844', { on_destroy: x => {
  const ready = u => !u.acted && !x.stun(u);
  for (const u of x.B.filter(ready)) u.mods.push({ s: 'rate', d: -0.5, until: 'turn', src: 'U06844' });
  for (const u of x.A.filter(ready)) {
    const next = { ...u.coin };
    for (const k of ['ap', 'hp']) if (next[k]?.op === '-') next[k] = null;
    u.coin = next; u.coinEff = null;
  }
} });
// 인세인디퓨전
jewelry('06845', { on_destroy: x => { const n = Math.max(0, ...x.B.map(u => u.kills || 0)); if (n) x.bestow(x.A.slice(0, n), '광폭화', 2, null); } });
// 엑서레센시
jewelry('06847', { on_destroy: x => {
  const h = handList(x, x.me, (d, h) => d.t === 'L' && d.at === '숲' && !dual(d) && (h.lpOv ?? d.lp ?? 0) !== 0)[0]; if (!h) return;
  const d = x.card(h), pr = h.prodOv || d.prod;
  x.addHand(x.me, made(x, h.id, { lpOv: (h.lpOv ?? d.lp) + 1, prodOv: { a: { ...pr.a }, t: pr.t + 1 }, prodKeep: true }));
} });
const dual = d => Object.values(d.prod?.a || {}).filter(n => n > 0).length > 1;
// 포어캐스팅
jewelry('06848', { on_destroy: x => {
  if (x.handEmpty(x.me) === x.handEmpty(x.foe)) return;
  const h = handList(x, x.foe, d => d.t !== 'L')[0], id = x.idOf('고양이조각상', 'I');
  if (h) turnInto(h, id, { costOv: ncsOf(x, id) });
} });
// 어스스크림
jewelry('06849', { on_destroy: x => {
  const n = Math.ceil(x.me.back.filter(L => { const d = x.card(L); return d.at === '대지' && !dual(d); }).length / 3);
  if (n) x.dmg(x.B.filter(u => u !== x.killer), n, 'DP→HP');
} });
// 데들리포이즌
jewelry('06850', { on_destroy: x => { if (x.killer && x.live(x.killer)) x.bestow([x.killer], '상급중독', 2, null); } });

// ======================= 환상압도 + 섀도우오라(반격). 데미지 감소는 카드 행 =======================
const strikeBack = x => {
  const t = x.B.find(u => epicOrSecret(u.card.id)); if (!t) return;
  if (t.sealed !== 'perm') t.sealed = 'turn';
  x.add([t], { ap: -1, dp: -1 });
};
const counterAb = { sh: [{ n: '반격', kind: '오라', c: { b: 0, o: 2 }, inc: { b: 0, o: 1 }, once: false, nr: false, rows: [] }] };
reg('06866 06867 06868 06869 06871', { drop: ['on_damaged'], ab: counterAb, shadow: [strikeBack] });
reg('06870', { drop: ['on_attack'], shadow: [strikeBack], atkSeal: x => { const o = x.other; if (x.ap >= 1 && o && o.sealed !== 'perm') o.sealed = 'turn'; } });

// ======================= 에카마엘: 사형선고 · 코로시온 · 인베이더 =======================
const ekaLands = (x, P) => P.back.filter(L => x.card(L).race === '에카마엘').length;
const invader = { on: x => {
  const u = x.self; if (!ekaLands(x, x.me)) return;
  x.add([u], { ap: 1, hp: 1 });
  const t = x.A.find(v => v !== u && x.d(v).race !== '에카마엘'); if (!t) return;
  t.raceOv = '에카마엘'; t.card.raceOv = '에카마엘';
  x.status([t], '하급에카마엘', Infinity);
} };
const lowEka = { on: x => { const n = ekaLands(x, x.me); if (n) x.add([x.self], n % 2 ? { ap: 1 } : { hp: 1 }); } };
// 침식 해제: 종족 에카마엘, AP/HP +1(영구) 뒤 건 쪽 핸드로
const erosion = { end: x => {
  const u = x.self; u.raceOv = '에카마엘'; u.card.raceOv = '에카마엘';
  if (!x.foe.hand.some((h, i) => !h && i < x.S.opt.hand) && x.handEmpty(x.foe) === 0) { x.addT([u], { ap: 1, hp: 1 }, 'permanent'); return; }
  const card = u.card; card.hm = [...permHm(card), ...plus1(1, 1)];
  x.me.field[u.slot] = null; if (u.item) x.me.grave.push(u.item);
  x.addHand(x.foe, card);
} };
reg('07132 07133 07134 07135 07136 07137 07138', {
  on_summon: x => x.status([x.self], '인베이더', Infinity),
  on_destroy: x => { const t = x.B.find(u => x.d(u).dp >= 60 && rar(u.card.id) !== '9'); if (t) x.status([t], '침식', 2); },
  statuses: { 인베이더: invader, 하급에카마엘: lowEka, 침식: erosion },
});
// 제르엘의 행: 사형선고가 한 행('filter=…')으로만 적혀 있고, 하급 에카마엘 상태 설명이 자신의 상시 행으로 들어가 있음
reg('07138', {
  skipRow: r => r[0] === 'passive',
  rows: R => R.flatMap(r => r[0] === 'on_attack' && r[4] === 'hp=1;filter=기술=일반공격'
    ? [[...r.slice(0, 4), 'hp=1', ...r.slice(5)], [r[0], r[1], r[2], 'replace_skill', 'skill=일반공격', ...r.slice(5)]] : [r]),
});

// ======================= 챔피언: 섀도우(아바타카피 · 봉인) =======================
const copyDef = { on_destroy: x => {
  const u = x.A.filter(u => u !== x.self).at(-1); if (!u) return;
  const n = x.d(u).n, id = Object.keys(x.S.cards).find(k => x.S.cards[k].t === 'U' && x.S.cards[k].n === n && rar(k) === '3');
  if (id && id !== u.card.id) x.morphTo(u, id);
} };
const sealState = { on: x => {
  const u = x.self; u.sealed = 'perm'; u.gsk = null; u.xsk = [];
  if (!u.noAbility) { u.noAbility = true; x.S.log.push({ e: 'abilityGone', p: u.owner, slot: u.slot }); }
  u.card.noStSh = true; u.card.noEnh = true;
} };
const sealShadow = x => {
  x.self.upd = (x.self.upd || 0) + 1;
  const t = x.B.filter(u => !has(u, '봉인') && rar(u.card.id) !== '9' && u.lv < 10).sort((a, b) => x.d(b).dp - x.d(a).dp)[0];
  if (t) x.status([t], '봉인', Infinity);
};
const champion = (id, def) => reg(id, { ...def, shadow: [x => addTurn(x, '아바타카피'), sealShadow], skills: { ...def.skills, 아바타카피: copyDef }, statuses: { 봉인: sealState } });
// 아이바: 어둠의계승 → 어둠의부름
champion('07125', {
  on_kill: x => {
    const o = x.other; if (!o) return;
    if (o.lv % 2) {
      const h = x.me.hand[0]; if (!h) return;
      if (x.card(h).n === '휴디케프') h.hm = [...(h.hm || []), ...plus1(1, 1)];
      else x.setHand(x.me, 0, made(x, x.idOf('휴디케프', 'U')));
      return;
    }
    const n = Math.min(4, (x.self.kills || 0) + 2); x.add([x.self], { ap: n, hp: n });
    x.grantOwn([x.self], '어둠의부름'); x.self.darkSkip = true;   // 바꾼 그 처치에는 발동 안 함
  },
  skills: { 어둠의부름: { on_kill: x => {
    if (x.self.darkSkip) { delete x.self.darkSkip; return; }
    if (!x.other || x.me.grave.length < 4) return;
    x.burn(x.me, () => true, 4);
    const u = born(x, x.other.lv % 2 ? '암흑광신도' : '다크템플러');
    if (u) x.equip(u, x.idOf('마왕의홀', 'I'));
  } } },
});
// 메사: 매혹의화염
champion('07126', { on_kill: x => {
  if (x.S.attacker === x.me.i) {
    const n = up(x, x.self), t = x.B.find(u => !u.acted && !x.stun(u) && u.lv < n);
    if (t) x.morph([t], '불나방');
  } else if (x.grave(x.me, '헬크로스') >= 2) x.make('헬크로스', 'last', 1, true);
  else x.make('더블파이어', 'last', 1);
} });
// 유캔골: 용맹의폭풍
champion('07127', { on_kill: x => {
  const h = handList(x, x.foe, d => d.t === 'M')[0], snow = x.idOf('눈보라', 'M');
  if (h) turnInto(h, snow, { costOv: ncsOf(x, snow) });
  if (!x.me.hand[0]) x.setHand(x.me, 0, x.cardAt(x.idOf('블리자드스톰', 'M'), 3));
} });
// 사케크리에: 자연의분노
const PLANTS = ['U01236', 'U05879', 'U05221', 'U00945', 'U00140', 'U04857', 'U00439'];   // 롯트~에인션트엔트 = 1~7레벨
champion('07128', { on_attack: x => {
  if (x.ap < 1 || !x.other) return;
  let id = PLANTS[0];
  if (x.me.back.some(L => x.card(L).n === '가을의물든숲')) {
    x.swapLand(x.me, '가을의물든숲', '요정의숲'); id = PLANTS[Math.max(1, Math.min(7, x.other.lv)) - 1];
  }
  x.make(x.S.cards[id].n, 'next', 1, false, x.me.i, id);
} });
// 길단: 전장의슬픔
champion('07129', {
  skipRow: r => r[0] === 'passive',                                  // 전투식량·비밀의열쇠 수치 설명 행(아이템 카드가 처리)
  on_attack: x => {
    if (x.ap < 1 || !x.other) return;
    if (x.other.lv % 2) {
      const t = x.A.find(u => !u.item); if (!t) return;
      const n = x.A.filter(u => u.item && x.S.cards[u.item.id].n === '전투식량').length;
      x.equip(t, x.idOf('전투식량', 'I'), n ? { plus: { ap: n, hp: n } } : {});
    } else if (!handList(x, x.foe, d => d.n === '비밀의열쇠').length) {
      const h = handList(x, x.foe, d => d.t !== 'L')[0]; if (h) turnInto(h, x.idOf('비밀의열쇠', 'I'));
    }
  },
});
// 테미란: 대지의타락
champion('07130', { on_kill: x => {
  const B = x.foe.back, dry = x.idOf('가뭄든황무지', 'L'), other = L => x.card(L).n !== '가뭄든황무지';
  const L = B.slice(0, 5).find(other), named = L || B.find(other);
  if (named) { const n = Math.ceil(x.nlen(x.card(named)) / 2); x.add([x.self], { ap: n, hp: n }); }
  if (L) { x.swapLand(x.foe, x.card(L).n, '가뭄든황무지'); delete L.prodOv; }
  x.grant([x.self], '돌진공격');   // 지속 표기 없음 → 그 턴만
} });
// 프링콘: 평화의갈구
champion('07131', { on_kill: x => {
  const o = x.other; if (!o) return;
  if (o.lv >= x.self.lv) { x.make('게르던', 'last'); return; }
  if (x.B.some(u => x.d(u).n === '평화의비둘기')) return;
  const room = x.foe.field.filter(v => !v).length - 1;   // 쓰러지는 유닛이 아직 칸을 차지함(원작)
  for (let i = 0; i < Math.min(2, room); i++) { const u = born(x, '평화의비둘기', 'last', true, x.foe.i); if (u) u.upd = 2 - (x.card(u.card).up || 0); }
} });

// ======================= 그 밖 =======================
// 플로스: 매직리콜(소환 즉시 해제). 기술봉쇄는 카드 행
reg('05769', { on_summon: x => {
  if (x.self.card.noStSh) return false;
  const G = x.me.grave, i = G.findLastIndex(c => x.card(c).t === 'M' && rar(c.id) !== '3' && !isUniq(c.id));
  if (i >= 0 && x.me.hand.filter(h => !h).length > 1) x.addHand(x.me, G.splice(i, 1)[0]);   // 빈칸이 둘 이상일 때만(원작)
} });
// 체페란트: 시공의단절 · 레전드오라
const cut = x => {
  if (!x.other) return;
  const id = x.other.card.id, r = rar(id);
  x.fx.reduce += isUniq(id) || epicOrSecret(id) ? 3 : ['2', '3', '5', '이벤트'].includes(r) ? 2 : ['6', '0', '1'].includes(r) ? 1 : 0;
};
const legendAura = a => { for (const t of a.field()) if (!isUniq(t.card.id) && !epicOrSecret(t.card.id)) a.add({ ap: 1, hp: 1 }, t); };
// 기술파괴: 특수기술을 일반공격으로 바꾸고 그 수만큼 추가 데미지(방어기술보다 먼저)
const breaker = x => {
  const t = x.other; if (x.ap < 1 || !t || !x.live(t) || t.sealed || has(t, '망각')) return;
  const n = x.skill(t).split('/').filter(s => s !== '일반공격' && s !== '일반방어').length; if (!n) return;
  t.sealed = 'turn'; x.fx.bonus += n;
};
reg('06440', { skipRow: r => r[0] === 'passive', passive: legendAura, on_defend: cut });
reg('08567', { skipRow: r => r[0] === 'passive', passive: legendAura, on_defend: cut, drop: ['on_attack'], atkSeal: breaker });
// 매의부족샤먼: 가치감정
const WORTH = { 9: 1, 22: 1, 21: 1, 5: 2, 이벤트: 2, 3: 2, 2: 2, 1: 3, 0: 3 };
reg('07215', { on_attack: x => { if (x.ap >= 1 && x.other) x.fx.bonus += WORTH[rar(x.other.card.id)] || 0; } });
// 미지의여왕: 여왕의부름 + 섀도우펌핑(공체합에 따라 1~3소울)
reg('06510', {
  on_kill: x => {
    const G = x.me.grave, i = G.findLastIndex(c => x.card(c).t === 'M' && !isUniq(c.id) && rar(c.id) !== '9');
    if (i >= 0 && !x.me.hand[0]) x.setHand(x.me, 0, G.splice(i, 1)[0]);
  },
  shadowCost: pumpCost,
  shadow: [x => x.add([x.self], { ap: 1, hp: 1 })],
});
// 이미테이트
const imitate = x => {
  const o = x.other; if (!o) return;
  const h = handList(x, x.me, (d, h) => d.t === 'M' && d.at === '불' && (h.lvOv ?? d.lv ?? 0) <= o.lv && !isUniq(h.id))[0];
  if (h) x.addHand(x.me, { ...h, k: x.S.uid++, made: true });
};
reg('05428', { on_kill: imitate });
reg('06326', {
  on_kill: imitate,
  shadow: [x => {
    const h = handUnit(x, x.me); if (!h) return;
    const d = x.card(h), u = x.self, race = h.raceOv || d.race, aff = h.affOv ?? d.aff;
    u.raceOv = u.card.raceOv = race; u.affOv = u.card.affOv = aff;
  }],
});
// 공주마마 · 몽실아가씨
const seal = (x) => {                                                // 공주의하사품(자신 파괴시)
  if (!x.A.length || x.A.every(u => x.d(u).n === '공주마마')) return;
  const t = [...x.A].sort((a, b) => b.lv - a.lv)[0], id = x.killer?.card.id;
  const n = !id ? 0 : isEvent(id) || rar(id) === '4' ? 1 : ['21', '22', '9'].includes(rar(id)) ? 2 : 0;
  x.equip(t, x.idOf('용의인장', 'I'), n ? { plus: { ap: n, hp: n } } : {});
};
reg('06626', {
  skipRow: r => r[0] === 'passive', drop: ['on_attack'],
  atkHit: x => { if (x.other && x.live(x.other) && !x.fx.hpDmg) x.set([x.other], { ap: 0 }); },
  on_destroy: seal,
});
const COLORS = ['암흑', '불', '물', '숲', '금속', '대지', '빛'];
reg('07775', {
  skipRow: r => r[0] === 'passive', on_destroy: seal,
  on_attack: x => {
    if (x.ap < 1) return;
    const pool = COLORS.filter(a => a !== x.d(x.self).at), at = pool[Math.floor(x.S.rng.next() * pool.length)];
    x.self.atOv = at;
    const h = handList(x, x.foe, (d, h) => (h.atOv || d.at) === at)[0];
    if (h && unhand(x.foe, h)) x.foe.grave.push(h);
  },
});
// 툼스톤: 묘비명파멸(히어로). 공격기술(카운터 +1)은 카드 행
reg('06106', {
  hero: x => { x.me.magicHook = { turn: x.turn, id: 'U06106' }; },
  onMagic: (x, card) => {
    if (isUniq(card.id) || rar(card.id) === '8') return false;
    const G = x.me.grave;
    if (G.filter(c => c !== card).length < 3) return false;
    for (let i = G.length - 1, n = 0; i >= 0 && n < 3; i--) if (G[i] !== card) { G.splice(i, 1); n++; }
    x.addHand(x.me, made(x, card.id));
  },
});
// 설산의여왕
reg('06842', {
  on_destroy: x => { const t = x.B.find(u => epicOrSecret(u.card.id)); if (t) x.kill([t]); },
  shadow: [x => x.add(x.A, { ap: 2, hp: 2 })],
});
// 카드수집가
const RANKED = ['C', 'B', 'A', 'S'];
const WANT = [null, (d, id) => rar(id) === '2', (d, id) => isEvent(id), d => RANKED.includes(d.rk), (d, id) => rar(id) === '3', (d, id) => ['21', '9'].includes(rar(id))];
reg('06018', {
  skipRow: r => r[0] === 'passive',
  ab: { sh: [{ n: '', kind: '펌핑', c: { b: 0, o: 1 }, inc: null, once: false, nr: false, rows: [] }] },
  shadow: [x => x.coin([x.self], 1)],
  on_attack: x => {
    if (x.ap < 1) return;
    const want = WANT[Math.min(5, x.coins(x.self))]; if (!want) return;
    const src = handList(x, x.foe, (d, h) => want(d, h.id))[0], i = x.me.hand.findIndex(Boolean); if (!src || i < 0) return;
    const d = x.card(src);
    x.setHand(x.me, i, made(x, src.id, d.t === 'L' ? {} : { costOv: ncsOf(x, src.id) }));
  },
});
// 정원의소녀: 개화하는소질 · 만개하는재능
reg('08561', {
  on_attack: x => { if (x.burn(x.me, (d, c) => isEvent(c.id) && d.t !== 'I', 1)) x.addT([x.self], { ap: 1 }, 'permanent'); },
  on_destroy: x => {
    const G = x.me.grave, i = G.findLastIndex(c => c !== x.self.card && isEvent(c.id));
    if (i < 0 || !x.handEmpty(x.me)) return;
    const c = G.splice(i, 1)[0], lv = c.lvOv ?? x.card(c).lv ?? 0;
    x.addHand(x.me, c); x.me.nextSoul.t -= Math.ceil(lv / 2);
  },
});
// 데우스마키나: 기계신의평정 · 기계신의힘 · 섀도우쉬프트
reg('08395', {
  drop: ['on_attack'],                                              // 방어기술까지 없애므로 다른 기술 봉쇄처럼 방어기술보다 먼저
  on_attack: x => {   // 데미지 감소 같은 앞 단계 방어기술은 그대로 나가고, 그 뒤 방어기술만 사라짐(원작)
    if (x.other) x.S.oblit = x.other;
    for (const u of x.B) { u.sealed = 'perm'; u.gsk = null; u.xsk = []; }
    x.grantOwn([x.self], '기술파괴', true, Infinity); if (x.self.gsk) x.self.gsk.add = true; for (const s of x.self.xsk || []) if (s.name === '기술파괴') s.add = true;   // 방어기술은 그대로
  },
  skills: { 기술파괴: { on_attack_seal: breaker } },
  on_destroy: x => {
    const h = handList(x, x.foe, (d, h) => rar(h.id) !== '9').sort((a, b) => x.card(b).dp - x.card(a).dp)[0];
    if (h && unhand(x.foe, h)) x.foe.grave.push(h);
  },
  shadow: [x => {
    x.vanish([x.self]);
    const G = x.foe.grave;
    const pick = G.map((c, i) => ({ c, i, d: x.card(c) })).filter(e => e.d.t === 'U').sort((a, b) => (b.d.lv || 0) - (a.d.lv || 0) || b.i - a.i).slice(0, 2);
    for (const { c, d } of pick) { if (!x.empty(x.me)) break; G.splice(G.indexOf(c), 1); x.make(d.n, 'empty', 1, false, x.me.i, c.id); }
  }],
});
// 태고의괴수: 고대의힘축척 · 고대의압력 · 고대의재림
const force = { on: x => {
  if (x.state.n < 2) return;                                         // 걸 때가 아니라 소울코스트 때
  const n = x.me.back.filter(L => { const d = x.card(L); return d.at !== '없음' && d.at !== '무' && ((d.lp || 0) >= 2 || rar(L.id) === '2' || rar(L.id) === '21'); }).length;
  if (n) x.add([x.self], { ap: n, hp: n });
  const dry = x.idOf('가뭄든황무지', 'L');
  for (const L of x.foe.back) if (x.card(L).lp === 2) { L.id = dry; delete L.prodOv; }
} };
reg('08642', {
  on_summon: x => x.status([x.self], '고대의힘축척', 2),
  statuses: { 고대의힘축척: force },
  on_attack: x => {
    const o = x.other; if (!o || STATS.reduce((n, k) => n + Math.max(0, x.st(o, k)), 0) < 18) return;
    x.set([o], Object.fromEntries(STATS.map(k => [k, x.part(o, k, 2, Math.ceil)])));
  },
  on_destroy: x => {
    const u = x.self, card = u.card, dmg = u.dmg; u.dmg = 0; const cur = { ap: x.st(u, 'ap'), dp: x.st(u, 'dp') + (u.dpDmg || 0), hp: x.st(u, 'hp') }; u.dmg = dmg; if (cur.hp === 1) return;
    const i = x.me.grave.indexOf(card); if (i < 0) return;
    const old = card.hset;
    card.hset = Object.fromEntries(STATS.map(k => [k, Math.floor(cur[k] / 2)]));
    x.me.grave.splice(i, 1);
    const v = x.summonAt(card.id, 'last', { card, stun: true }); if (!v) { card.hset = old; x.me.grave.splice(i, 0, card); }
    else v.st = (u.st || []).map(s => ({ ...s }));   // 그때의 수치 절반, 상태도 그대로(원작)
  },
});

export default M;
