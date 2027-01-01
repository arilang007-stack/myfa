import { fairyCall } from './custom_r1.js';
import { pumpCost } from './pump_cost.js';
import { ARTIST } from './data/artist.js';
import RELEASE from './data/release.js';
import { gradeOf } from './custom_gr2.js';
import S2 from './custom_s2.js';
// 질문 답(12-23)으로 풀린 카드. x = effects.js customApi 도우미

const M = {};
export default M;
const slotCard = x => x.side.field[x.slot];
const slotMagic = x => { const m = slotCard(x); return m?.kind === 'M' ? m : null; };
const byName = (x, n, t) => x.idOf(n, t);

// 미스틱컴파스: 슬롯 마법 파괴, 파괴한 마법 레벨 절반(올림) 장수의 마법봉인
M.E00054 = { on: x => { const m = slotMagic(x); if (!m) return; const n = Math.ceil((m.lv || 0) / 2); x.kill([m]); if (n) x.make('마법봉인', 'next', n, false, x.side.i); } };
// 인퍼노게이트: 슬롯 마법 → 파이어볼, 크랙드데몬 소환
M.E00094 = { on: x => { const m = slotMagic(x); if (!m) return; const id = byName(x, '파이어볼', 'M'); x.side.grave.push(m.card); m.card = { id, k: x.S.uid++, made: true }; m.lv = x.S.cards[id].lv; x.make('크랙드데몬', 'next', 1); } };
// 불정령계: 불속성 엘레멘탈 → 무소울 전부 불유소울, 무소울이 없으면 정령의서클릿
M.E00188 = { on: x => {
  const u = x.su; if (!u || x.d(u).at !== '불' || x.d(u).race !== '엘레멘탈') return;
  const k = u.soulOv || u.card.costOv || x.d(u).cost || { a: {}, t: 0 }, neutral = k.t - Object.values(k.a).reduce((a, b) => a + b, 0);
  if (neutral > 0) { for (let i = 0; i < neutral; i++) x.toColor(u); }
  else x.equip(u, byName(x, '정령의서클릿', 'I'));
} };
// 크리스탈타워: 적 1번 슬롯 맨 위가 발록의성이면, 유지턴 수만큼의 아군 유닛이 아군 유닛 수만큼 AP/DP 감소
M.E00238 = { on: x => {
  const top = x.foe.ench?.[0]?.at(-1); if (!top || x.S.cards[top.card.id].n !== '발록의성') return;
  const n = x.A.length; x.add(x.A.slice(0, x.entry()?.keep || 0), { ap: -n, dp: -n });
} };
// 매립장소: 스피릿을 파괴하고 '스피릿' 최대 2장 (AP=HP=핸드 수, 레벨=파괴 레벨 절반 올림, 코인은 스피릿 그대로)
M.E00430 = { on: x => {
  const u = x.su; if (!u || x.d(u).race !== '스피릿') return;
  const lv = Math.ceil(u.lv / 2), n = x.hand(x.me).length, id = byName(x, '스피릿', 'U');
  x.kill([u]); if (x.live(u)) return;
  for (let i = 0; i < 2; i++) { const c = x.cardAt(id, lv), s = x.summonAt(c.id, 'next', { card: c }); if (!s) break; s.base.ap = n; s.base.hp = n; }
} };
// 독안개: 적 필드에 산성구름(슬롯 마법의 유소울 수), 마법 레벨 수만큼 아군에 더블디펜스
M.E00449 = { skills: { 더블디펜스: { on_damaged: x => S2.U02951.on_damaged(x) } }, on: x => {
  const m = slotMagic(x); if (!m) return;
  const d = x.S.cards[m.card.id], n = Object.values((m.card.costOv || d.cost)?.a || {}).reduce((a, b) => a + b, 0), lv = m.lv || 0;
  if (n) {   // '맨 앞에 생성' = 있던 카드를 뒤로 밀고 맨 앞(12-24 사용자)
    const old = new Set(x.foe.field); x.make('산성구름', 'empty', n, false, x.foe.i);
    for (const u of x.foe.field.filter(v => v && !old.has(v))) x.toFront(u);
  }
  x.grantOwn(x.A.slice(0, lv), '더블디펜스', false);
} };
// 다크포탈: 소각장 수 차이로 망각의숲 생성 또는 적 감소 + 아군 소각장 절반(올림)
M.E00457 = { on: x => {
  if (!x.su) return; const a = x.me.grave.length, b = x.foe.grave.length;
  if (a <= b) { const id = byName(x, '망각의숲', 'L'); for (let i = 0; i < b - a; i++) x.me.grave.push({ id, k: x.S.uid++, made: true }); return; }
  const d = a - b, [e1, e2] = x.B;
  if (e1) x.add([e1], { ap: -d, hp: -d });
  if (e2) x.add([e2], { ap: -d });
  x.me.grave.splice(0, x.me.grave.length - Math.ceil(x.me.grave.length / 2));
} };
// 나무에피는꽃: 유지턴 수만큼 아군 AP+2·환상봉인, 같은 수의 AP 기호 없는 적에게 ▼·공체력화
M.E00477 = { on: x => {
  if (!x.su) return; const n = x.entry()?.keep || 0, mine = x.A.slice(0, n), foes = x.B.slice(0, mine.length).filter(v => !x.symOf(v, 'ap'));   // 원작: 적은 AP+2를 받은 아군 수만큼만 앞에서부터
  x.add(mine, { ap: 2 }); x.grant(mine, '환상봉인');
  x.symbol(foes, 'ap_symbol=▼'); x.grant(foes, '공체력화');
} };
// 그리핀조련소: 슬롯 야수에게 적 필드 유닛 1의 공격·방어기술을 영구히
M.E00680 = { on: x => {   // 원작: 적 첫 유닛의 '능력 계열'에 맞는 봉쇄(공격)+압도(방어) 기술 한 쌍
  const u = x.su, f = x.B[0]; if (!u || !f || !x.eq(u, '야수')) return;
  const [a, d] = x.eq(f, '장비') ? ['무기봉쇄', '장비압도'] : x.eq(f, '마법') ? ['주문봉쇄', '주문압도'] : x.eq(f, '야수') ? ['야수조련', '야수압도'] : []; if (!a) return;
  x.grant([u], a, 'permanent'); if (u.gsk) u.gsk.add = true; x.addOwn([u], d); for (const s of u.xsk || []) if (s.name === d) s.add = true;
} };

// ---------- 마법 ----------
const token = (x, id, def) => { if (!x.S.cards[id]) { const n = def.n.replace(/[SN]$/, ''), b = Object.entries(x.S.cards).find(([k, v]) => k[0] === (def.t || 'U') && k[1] !== '_' && (v.n === def.n || v.n === n))?.[1]; if (b) def = { race: b.race, aff: b.aff, ...def }; if (def.up == null && def.cost) def = { ...def, up: Math.max(0, def.cost.t - Object.values(def.cost.a || {}).reduce((p, q) => p + q, 0)) }; } x.S.cards[id] = x.S.cards[id] || { race: '없음', aff: '없음', dp: null, sk: '일반공격', up: 0, ...def }; return id; };
const units = (x, P) => P.hand.filter(c => c && x.card(c).t === 'U');
const nameOfU = (x, u) => u.nameOv || x.d(u).n;

// 광분의의식: 적 킬수 있는 유닛 1의 킬수 2당 버서커, 적 맨 뒤 파이어월
M.M00867 = x => { const e = x.B.find(u => u.kills > 0), n = Math.floor((e?.kills || 0) / 2); if (n) x.make('버서커', 'next', n); x.make('파이어월', 'last', 1, false, x.foe.i); };
// 제물의식: 핸드 1 파괴, (턴+레벨)≥12면 6레벨 언커먼 아니면 1레벨 커먼 (같은 속성, 최근 10장 중 무작위)
M.M01027 = x => {
  const c = x.me.hand.find(Boolean); if (!c) return;
  const d = x.card(c), big = x.turn + (c.lvOv ?? d.lv ?? 0) >= 12;
  x.me.hand[x.me.hand.indexOf(c)] = null; x.me.grave.push(c);
  const COL = ['불', '물', '숲', '금속', '대지', '빛', '암흑'], at = COL.includes(d.at) ? d.at : COL[Math.floor(x.S.rng.next() * COL.length)];
  const pool = Object.keys(RELEASE).filter(id => { const u = x.S.cards[id]; return u && u.lv === (big ? 6 : 1) && u.at === at && gradeOf(id) === (big ? 'uncommon' : 'common'); })
    .sort((a, b) => RELEASE[b].localeCompare(RELEASE[a]) || b.localeCompare(a)).slice(0, 10);
  if (pool.length) { const id = pool[Math.floor(x.S.rng.next() * pool.length)]; x.summonAt(id, 'next'); }
};
// 스컬윙어설트: 암흑지형 4장당 스켈릭웜(+스컬윙어설트 수+1), 스컬아머킹이 있으면 소환수×2 강화·유지비 감소
M.M02468 = x => {
  const n = [...x.me.hand, ...x.me.grave].filter(c => c && x.card(c).n === '스컬윙어설트').length + 1;
  const want = Math.floor(x.me.back.filter(L => x.card(L).at === '암흑').length / 4), king = x.A.find(u => x.d(u).n === '스컬아머킹');
  let made = 0;
  for (let i = 0; i < want; i++) { const u = x.summonAt(x.idOf('스켈릭웜', 'U'), 'next'); if (!u) break; u.base.ap = n; u.base.hp = n; made++; }
  if (king && made) { x.addT([king], { ap: made * 2, hp: made * 2 }, 'permanent'); king.upd = (king.upd || 0) - made; }
};
// 리콜크래쉬: 핸드 타운포탈/리콜 → 표류, 없으면 소각장 2장 제거 후 적 1·2를 무소울 -1해 덱으로
M.M03334 = x => {
  const hit = d => d.n === '타운포탈' || d.n === '리콜', h = x.me.hand.find(c => c && hit(x.card(c)));
  if (h) { x.setHand(x.me, x.me.hand.indexOf(h), { id: x.idOf('표류', 'M'), k: h.k, made: true }); return; }
  if (x.graveN(x.me, hit) < 2) return;
  x.burn(x.me, hit, 2);
  const L = x.B.slice(0, 2);
  for (const u of L) { const c = u.card.costOv || x.card(u.card).cost || { a: {}, t: 0 }, col = Object.values(c.a).reduce((a, b) => a + b, 0); if (c.t > col) u.card.costOv = { a: { ...c.a }, t: c.t - 1 }; }
  x.toDeck(L);
};
// 짓궂은운명: 3레벨 이하 금속 유닛 핸드·필드 1장씩 메탈프릭S(이미 메탈프릭S면 무도회가면), 핸드 수가 같으면 공격 시점으로 덱 맨 위에 재생성
M.M03336 = x => {
  const same = x.me.hand.filter(Boolean).length === x.foe.hand.filter(Boolean).length;
  const id = token(x, 'T_METALFREAK', { t: 'U', n: '메탈프릭S', aff: '머시너리', at: '금속', lv: 3, cost: { a: { 금속: 1 }, t: 3 }, st: '▲1 / 1 / 6', coin: 'xC3 / 0 / +C2', sk: '치명공격', eq: ['장비'] });
  const fit = (d, lv) => d.at === '금속' && lv <= 3;
  const h = x.me.hand.find(c => c && x.card(c).t === 'U' && fit(x.card(c), c.lvOv ?? x.card(c).lv));
  const f = x.A.find(u => fit(x.d(u), u.lv));
  if (f) { if (nameOfU(x, f) === '메탈프릭S') x.equip(f, x.idOf('무도회가면', 'I')); else x.morphTo(f, id); }
  if (h && x.card(h).n !== '메탈프릭S') x.setHand(x.me, x.me.hand.indexOf(h), { id, k: x.S.uid++, made: true });
  if (same) x.me.deck.unshift({ id: 'M03336', k: x.S.uid++, made: true, tmOv: '공격' });
};
// 에인션트스컬: 스컬컨버지(자)가 핸드/소각장에 있으면 덱포 50 미만 스켈톤 +1/+1, 최저레벨 스켈톤 1을 강화된 "스켈톤"으로
M.M03521 = x => {
  if (![...x.me.hand, ...x.me.grave].some(c => c && x.card(c).n.startsWith('스컬컨버'))) return;
  const sk = x.A.filter(u => x.d(u).race === '스켈톤'); if (!sk.length) return;
  x.addT(sk.filter(u => x.d(u).dp != null && x.d(u).dp < 50), { ap: 1, hp: 1 }, 'permanent');
  const n = sk.length + units(x, x.me).filter(c => x.card(c).race === '스켈톤').length, low = sk.reduce((m, u) => u.lv < m.lv ? u : m), slot = low.slot;
  x.morphTo(low, token(x, 'T_SKELETON', { t: 'U', n: '스켈톤', race: '스켈톤', at: '암흑', lv: 3, cost: { a: { 암흑: 2 }, t: 3 }, st: '3 / 1 / 3', coin: '+C4 / 0 / 0', eq: ['장비'] }));
  const u = x.me.field[slot]; if (u) x.addT([u], { ap: n, hp: n }, 'permanent');
};
// 운명의숙적: 미어캣·헬시리온의 ★▼ 제거 후 유사 3턴, 전원 미어캣이고 무소울이 남으면 미어캣유술가
const kin = (x, u) => x.d(u).race === '미어캣' || x.d(u).aff === '헬시리온';
M.M03526 = {
  statuses: { 유사: { on: x => { const n = Math.min(4, [x.me, x.foe].reduce((a, P) => a + x.back(P, '모래언덕'), 0)) * (kin(x, x.self) ? 1 : -1); if (n) x.add([x.self], { ap: n, hp: n }); } } },
  activated: x => {
    const L = x.A.filter(u => kin(x, u));
    const bad = v => v === '★' || v === '▼';
    for (const u of L) { u.mods = u.mods.filter(m => !bad(m.sym)); for (const k of ['ap', 'dp', 'hp']) if (bad(u.sym[k])) u.mods.push({ s: 'symrm:' + k, syms: ['★', '▼'], until: 'perm', src: 'M03526' }); }   // 막혀 있던 보너스는 그 턴엔 되살아나지 않음(원작)
    x.bestow(L, '유사', 3, 'M03526');
    if (x.A.length && x.A.every(u => x.d(u).race === '미어캣') && x.mu(x.me) >= 1) x.summonAt('U06406', 'last');
  },
};
// 홀리스위프: 핸드·필드 라의복수자 수만큼 적 유닛을 순수한영혼으로
M.M03644 = x => {
  const n = units(x, x.me).filter(c => x.card(c).n === '라의복수자').length + x.A.filter(u => x.d(u).n === '라의복수자').length; if (!n) return;
  const id = 'U00548';   // 순수한영혼
  for (const u of x.B.slice(0, n)) x.morphTo(u, id);
};
// 진화의결과: 아너버클러(+금속 유닛 유소울 합 절반) 장착, 핸드 유닛 1에 리크리에이트 영구 부여, 메탈켄드풀 히어로 +1
M.M03768 = x => {
  const n = Math.ceil(x.A.filter(u => x.d(u).at === '금속').reduce((a, u) => a + x.colored(u), 0) / 2);
  if (x.A.length) {
    const u = x.A.reduce((m, v) => v.lv < m.lv ? v : m), id = x.idOf('아너버클러', 'I');
    x.equip(u, id); if (u.item?.id === id && n) u.mods.push({ s: 'ap', d: n, until: 'equip', src: id }, { s: 'hp', d: n, until: 'equip', src: id });
  }
  const c = units(x, x.me)[0], e = x.skillEntry('리크리에이트'); if (c && e) c.gsk = e;
  x.hero('메탈켄드풀');
};

// ---------- 유닛 ----------
const reg = (ids, def) => { for (const id of ids.split(' ')) M['U' + id] = { ...(M['U' + id] || {}), ...def }; };
const perm = (x, u, v) => x.addT([u], v, 'permanent');
const handUnit = x => x.me.hand.find(h => h && x.card(h).t === 'U');
const colored = cost => Object.values(cost?.a || {}).reduce((a, b) => a + b, 0);

// 아스지어: 자신 파괴시 적 핸드 마법 1장을 일천sp로
reg('02271', { on_destroy: x => { const i = x.foe.hand.findIndex(h => h && x.card(h).t === 'M'); if (i >= 0) x.setHand(x.foe, i, { id: x.idOf('일천sp', 'I'), k: x.S.uid++, made: true }); } });

// 죽음의기사 레벨링: 턴의 1의 자리 = 레벨, 능력치는 그 턴만
const LV_STATS = { 1: [-1, -1, -1], 2: [-1, 0, -1], 3: [-1, 0, 0], 4: [0, 0, 0], 5: [0, 0, 1], 6: [0, 1, 1], 7: [1, 1, 1], 8: [1, 1, 2], 9: [1, 2, 2], 0: [2, 2, 2] };
reg('04586', { on_soul_cost: x => { const d = (x.S.turn + 1) % 10, [ap, dp, hp] = LV_STATS[d]; x.self.lv = d || 10; x.add([x.self], { ap, dp, hp }); } });

// 섀도우쉬프터: 스킬(페어리콜 또는 정령의도움 중 무작위, 그 턴), 쉬프트(하급강화 또는 하급생명회복 영구)
const SPIRITS = ['용기의정령', '지혜의정령', '사랑의정령'];
const pick = (x, L) => L[Math.floor(x.S.rng.next() * L.length)];
reg('05186', {
  shadowCost: pumpCost,
  shadow: [undefined,
    x => { x.grantOwn([x.self], pick(x, ['페어리콜', '정령의도움'])); },
    x => { x.bestow([x.self], pick(x, ['하급강화', '하급생명회복']), Infinity, 'U05186'); }],
  skills: { 페어리콜: { on_attack: x => fairyCall(x) }, 정령의도움: { on_attack: x => { if (x.ap >= 1) x.equip(x.self, x.idOf(pick(x, SPIRITS), 'I')); } } },
});

// 소울테이머: 처치시 핸드 유닛 1의 무소울 수만큼 n차 강화(기존 능력 제거)
const tame = x => {
  const h = handUnit(x); if (!h) return;
  const n = x.handUp(h); if (n < 1) return;
  for (const k of ['gsk', 'xsk', 'enh1', 'enh2', 'enh3', 'enh5', 'aura4']) delete h[k];
  Object.assign(h, { plain: true, noStSh: true, noShadow: true, blank: true, [['enh1', 'enh2', 'enh3', 'aura4', 'enh5'][Math.min(5, n) - 1]]: true });
};
const takeKin = x => { const h = handUnit(x); if (!h) return false; const d = x.card(h); x.self.raceOv = h.raceOv || d.race; x.self.affOv = h.affOv ?? d.aff; };
const cutUp = x => { x.self.upd = (x.self.upd || 0) - 1; };
const eatItem = x => { if (!x.self.item) return false; const n = Math.ceil((x.card(x.self.item).lv || 0) / 2); x.breakItem(x.self); perm(x, x.self, { ap: n, hp: n }); };
reg('05237 05238 05239 05240 05241', { on_kill: tame });
reg('05241', { shadow: [eatItem] });
const sh = o => ({ n: '', kind: '쉬프트', c: { b: 0, o }, inc: null, once: false, nr: false, rows: [] });
reg('05237', {
  ab: { sh: [sh(1), sh(2), sh(1)] }, shadow: [takeKin, cutUp, eatItem],
  on_summon: x => { const keep = Math.floor(x.S.rng.next() * 3); x.self.shGone = [0, 1, 2].filter(k => k !== keep); },
});

// 퀴르아: 창조의오른손(레벨별 골렘), 창조물의복종(골렘이 대신 피해), 창조물강화
const golem = x => x.A.find(u => u !== x.self && x.d(u).race === '골렘');
reg('06720', {
  on_kill: x => { const lv = x.other?.lv || 0; x.make(lv <= 3 ? '샌드가고일' : lv <= 6 ? '사이클롭골렘' : '에메스', 'next', 1); },
  drop: ['on_defend'],
  shadow: [x => {
    const u = x.A[0]; if (!u) return false;
    if (x.d(u).n === '퀴르아') x.status([u], '하급스트랭스', 1);
    else if (x.d(u).race === '골렘') x.bestow([u], '에메스', 2, 'U06720');
    else x.status([u], '중급강화', 1);
  }],
  states: { 에메스: { start: x => { const u = x.self; if (x.d(u).race !== '골렘' || u.item) return; const n = x.st(u, 'dp'); if (n) x.add([u], { ap: n, hp: n }); } } },
});

// 에녹: 성지화(단계별), 인첸트리저브
const SNOW = ['매직블랙홀', '파이어플래쉬', '스펠카운터', '이그조스트리', '성직자암살', '회오리장막', '천계의심판', '킬링타임', '화룡의분노', '프로즌노바', '그룹차징', '불가침조약', '지축변경', '그리핀출몰'];
reg('06721', {
  drop: ['on_attack'],
  atkSeal: x => {
    if (x.raw(x.self, 'ap') < 1) return;
    // 한 번의 공격에서 ①→②→③이 이어짐(12-24 사용자 확인)
    const E = x.me.ench[1], aur = x.idOf('희망의오로라', 'E'), hel = x.idOf('발키리투구', 'I');
    if (!E.some(e => e.card.id === aur)) { const d = x.S.cards[aur]; E.push({ card: { id: aur, k: x.S.uid++, made: true }, owner: x.placer ?? x.me.i, keep: +d.keep || 1, up: 0, placedTurn: x.S.turn, ok: true, open: false }); }
    if (x.self.item?.id !== hel) x.equip(x.self, hel);
    if (x.self.item?.id !== hel) return;
    x.make('비상', 'next', 1);
    const id = x.idOf('비상', 'M'); if (!x.me.hand.some(c => c && c.id === id)) x.addHand(x.me, { id, k: x.S.uid++, made: true });
  },
  shadow: [x => {
    const i = x.foe.hand.findIndex(c => c && SNOW.includes(x.card(c).n)); if (i < 0) return false;
    x.setHand(x.foe, i, { id: x.idOf('마법눈덩이', 'M'), k: x.S.uid++, made: true }); x.foe.nextSoul.t -= 1;
  }],
});

// 라리슈어: 전쟁의주인(상대 핸드 마법을 내 필드 맨 뒤에 행동불능). 균형의수호자(최상위 기술방어)는 game.js
reg('06794', {
  drop: ['on_kill', 'on_defend'],
  atkKill: x => {
    const i = x.foe.hand.findIndex(c => c && x.card(c).t === 'M'), F = x.me.field, at = F.findLastIndex(Boolean) + 1;
    if (i < 0 || at >= F.length || F.some(c => c?.kind === 'M')) return;   // 내 필드에 이미 마법이 있으면 안 가져옴(원작)
    const c = x.foe.hand[i]; x.foe.hand[i] = null; x.foe.grave.push({ ...c, k: x.S.uid++ });   // 원본은 상대 소각장으로, 내 필드에는 복사본(원작)
    F[at] = { kind: 'M', card: c, owner: x.me.i, slot: at, lv: c.lvOv ?? (x.card(c).lv || 0), acted: true, placedTurn: x.S.turn };
  },
});

// 테자로샤: 차원연결, 차원의틈, 중급 차원봉쇄(짝/홀)
const seal = parity => ({
  on_summon: x => x.bestow([x.self], '중급차원봉쇄', 1, x.self.card.id),
  states: { 중급차원봉쇄: { end: x => {
    const kinds = new Set(x.me.back.flatMap(L => Object.entries(x.prod(L).a || {}).filter(([, v]) => v > 0).map(([k]) => k))); if (kinds.size >= 2) return;
    const m = x.magics(x.foe).find(m => m.lv % 2 === parity), i = x.foe.hand.findIndex(c => !c); if (!m || i < 0) return;
    x.foe.field[m.slot] = null; x.setHand(x.foe, i, m.card);
  } } },
  drop: ['on_kill', 'on_destroy'],
  atkKill: x => {
    const n = x.me.hand.filter(Boolean).length, c = x.foe.hand.find(c => c && x.card(c).t === 'U' && (c.lvOv ?? x.card(c).lv) <= n); if (!c) return;
    const F = x.me.field, u = x.summonAt(c.id, 'last', { card: { ...c, k: x.S.uid++, made: true }, stun: true }); if (!u) return;
    x.grant([x.self], '기술봉쇄', 'permanent');
    x.me.nextSoul.t -= Math.floor(colored(c.costOv || x.card(c).cost) / 2);
  },
  selfDie: x => {
    const t = x.killer, i = x.foe.hand.findIndex(c => !c); if (!t || i < 0 || !x.live(t) || t.lv > x.self.lv + 2) return;
    x.foe.field[t.slot] = null; if (t.item) x.foe.grave.push(t.item); x.setHand(x.foe, i, { id: t.card.id, k: t.card.k });
  },
});
reg('06988', seal(0)); reg('07628', seal(1));

// 천상의군주: 천상의검(카드 DB에 없는 아이템이라 처음 쓸 때 등록)
const SWORD = 'T_SKYSWORD';
const sword = x => {
  x.S.cards[SWORD] = x.S.cards[SWORD] || { t: 'I', n: '천상의검', at: '빛', race: '없음', aff: '없음', lv: 2, cost: { a: {}, t: 2 }, eq: ['만능'] };
  x.S.effects[SWORD] = x.S.effects[SWORD] || [['on_equip', '', 'equipped_unit', 'modify_stats', 'ap=+1;dp=+1;hp=+1', 'while_equipped', 'T', '']];
  return SWORD;
};
M[SWORD] = { on_kill: x => perm(x, x.self, { ap: 1 }) };
reg('07703', {
  shadow: [x => x.equip(x.self, sword(x)), undefined],
});
M.U07703.shadow[1] = x => {
  if (x.self.item?.id !== SWORD) return false;
  const m = x.magics(x.foe)[0];
  if (m) x.setHand(x.me, 0, x.cardAt(m.card.id, x.card(m.card).lv || 0, true));
  x.breakItem(x.self);
  if (x.up(x.self) > 0) { cutUp(x); x.self.upNcs = true; }
};

// 판타지마스터: 기술파괴 추가 피해, 한계구현
reg('07755', {
  atkSeal: x => { if (x.raw(x.self, 'ap') < 1 || !x.other) return; x.fx.bonus += x.skill(x.other).split('/').filter(s => s && !/^일반(공격|방어)$/.test(s)).length; },
  drop: ['on_destroy'],
  selfDie: x => {
    if (x.me.hand[0]) { x.addHand(x.me, { id: x.idOf('시작의소녀', 'U'), k: x.S.uid++, made: true }); return; }
    if (!x.me.hand.some(c => !c)) return;
    const u = x.A.find(u => u !== x.self && !u.acted && !u.item); if (u) x.equip(u, x.idOf('용의조각상', 'I'));
  },
});

// 마스터 4종: 강자의환영(유소울을 없애고 5레벨 무소울 복제, 섀도우 없음)
const phantom = x => {
  const u = x.self, c = u.soulOv || u.card.costOv || x.card(u.card).cost; if (colored(c) < 1) return false;
  const F = x.me.field, i = F.findIndex(v => !v); if (i < 0) return false;
  u.soulOv = { a: {}, t: c.t - colored(c) };
  x.summonIn(x.me, { id: u.card.id, k: x.S.uid++, made: true, lvOv: 5, lvPerm: true, costOv: { a: {}, t: 5 }, noStSh: true }, i);
};
reg('08387 08388 08389 08390 08391 08392 08393', { ab: { sh: [{ n: '강자의환영', kind: '쉬프트', c: { b: 0, o: 3 }, inc: null, once: false, nr: false, rows: [] }] }, shadow: [phantom] });
// 마스터 7명 힘의원천: skills_o.js
// 빛의예지의 핸드 쪽: 적 핸드에서 일반공격이 아닌 첫 유닛의 기술도 일반공격으로(필드 상대는 카드 행). 핸드에 있는 동안 유지, 필드에 올라와 한 턴 지나면 원래대로(12-24 사용자 확인)
reg('08393', { atkSeal: x => {
  if (x.raw(x.self, 'ap') < 1) return;
  const special = h => h && x.card(h).t === 'U' && !/^(일반공격)?$/.test(h.gsk?.name ?? x.card(h).sk ?? '');
  const h = x.foe.hand.find(special); if (h) h.gsk = { name: '일반공격', rows: [], atk: true, left: 1, src: null, once: true };
} });

// 루스: 홀리인첸트 해제 → 시크릿 상태 8종 중 1종 3턴
const SECRET = ['응축', '테이밍', '아스지어', '제물', '트랜지션', '상승', '그로잉', '새크리파이스'];
const union = x => { const u = x.self, d = x.d(u), L = x.A.filter(v => v !== u), r = L.filter(v => x.d(v).race === d.race).length, a = d.aff === '없음' ? 0 : L.filter(v => x.d(v).aff === d.aff).length; if (r || a) x.add([u], { ap: r, hp: r, dp: a }); };
reg('05764', { states: {
  홀리인첸트: { end: x => { const F = P => P.field.filter(Boolean).length, q = 2 * (F(x.foe) + x.foe.back.length) + 5 * x.foe.hand.filter(Boolean).length + 3 * x.me.back.length, s = SECRET[Math.trunc((+x.self.card.id.slice(1) || 0) / (q || 1)) & 7];   /* 난수가 아니라 정해진 식(원작) */ x.statusQuiet(x.self, s, 3); { const t = x.self.st?.find(t => t.name === s); if (t) t.src = 'U05764'; }   /* 다음 턴부터 발동 */ if (s === '새크리파이스') x.bestow([x.self], '유니온', 3, 'U05764'); } },
  유니온: { start: union },
  테이밍: { start: x => { const n = x.A.filter(v => v !== x.self).length; if (n) x.add([x.self], { ap: n, hp: n }); else x.set([x.self], { ap: 0, dp: 0 }); } },
  제물: {
    start: x => { const c = x.me.hand[0], s = x.state; if (!c) { s.left -= 1; return; } x.me.hand[0] = null; x.me.grave.push(c); const t = x.card(c).t; s.left += t === 'E' ? 3 : 2; if (t === 'U') perm(x, x.self, { ap: 1 }); else if (t === 'I') perm(x, x.self, { dp: 1 }); else if (t === 'M') perm(x, x.self, { hp: 1 }); },
    end: x => x.vanish([x.self]),
  },
  트랜지션: { start: x => { const n = x.hand(x.me).length, name = n === 1 || n === 2 ? '기술간파' : n === 3 || n === 4 ? '흡혈공격' : n === 5 ? '석화공격' : null; if (name) x.grant([x.self], name, 'n_turns:2'); } },
  상승: { start: x => { const left = x.state.left; if (left === 3) x.symOp([x.self], 'remove_symbol', 'symbol=▼,★,▲;filter=HP', 'n_turns:1'); else if (left === 2) x.symbol([x.self], 'ap_symbol=▲'); else if (left === 1) x.symbol([x.self], 'dp_symbol=▲'); } },
} });

// 기가스XG(4차): 울티밋디비전
reg('05702', { drop: ['on_destroy'], selfDie: x => { const n = Math.floor((x.self.kills || 0) / 2), order = ['베타', '알파', '델타', '감마']; for (let i = 0; i < n; i++) x.summonAt(x.idOf(order[i % 4], 'U'), 'last'); } });

// 녹스: 서먼녹스(핸드 1번 슬롯 소각 후 지정 20종 중 1장 행동가능 소환)
reg('06627', { drop: ['on_kill'], atkKill: x => {
  if (!x.me.hand[0] || !x.me.field.some(v => !v)) return;
  x.me.grave.push(x.me.hand[0]); x.me.hand[0] = null;
  x.summonAt(pick(x, ARTIST.NOX20), 'next');
} });

// 영광의티아라·공훈훈장: 장착 유닛의 작가가 SD면 글로리어스 4턴(3렙 이하 유소울+2·HP+1, 4렙 이상 유지비-1·AP+1)
const glory = id => ({
  on_equip: x => {
    const u = x.self; if (!u || !ARTIST.SD.includes(u.card.id) || u.st?.some(s => s.name === '글로리어스')) return;
    if (u.lv <= 3) {
      const base = u.soulOv || u.card.costOv || x.card(u.card).cost, a = { ...base.a }, at = x.d(u).at;
      if (at && at !== '무' && at !== '없음') a[at] = (a[at] || 0) + 2;
      u.glorySoul = { prev: u.soulOv }; u.soulOv = { a, t: base.t + 2 };
      x.add([u], { hp: 1 }, 'n_turns:4');
    } else { u.upd = (u.upd || 0) - 1; u.gloryUp = true; x.add([u], { ap: 1 }, 'n_turns:4'); }
    x.bestow([u], '글로리어스', 4, id);
  },
  statuses: { 글로리어스: { end: x => {
    const u = x.self;
    if (u.glorySoul) { u.soulOv = u.glorySoul.prev; delete u.glorySoul; }
    if (u.gloryUp) { u.upd = (u.upd || 0) + 1; delete u.gloryUp; }
  } } },
});
M.I01455 = glory('I01455'); M.I01456 = glory('I01456');
