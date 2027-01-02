import { MID } from './skills_o.js';
import { defSk } from './custom_o2.js';
import { permanentHandSoulChange } from './hand.js';
import { pumpCost } from './pump_cost.js';
import { equipForTurn } from './shadow_helpers.js';
// R1조: 남은 유닛 구현. custom_v1.js 형식(x = effects.js 직접 코드 도우미). 추정은 R1/assumptions.md
import { pawangName, PAWANG_LATE } from './series.js';
import { dispelMagic } from './data/card-types.js';
import { stat as unitStat } from './game.js';
const M = {};
export default M;
const ids = s => s.split(/\s+/).filter(Boolean).map(v => 'U' + v);
const reg = (list, def) => { for (const id of ids(list)) M[id] = { ...(M[id] || {}), ...def }; };
// 카드 행을 쓰지 않고 직접 코드만 쓰는 카드
const NOROWS = { skipRow: () => true, skipSyn: () => true, drop: ['on_attack', 'on_defend', 'on_damaged', 'on_kill', 'on_destroy'] };
const full = (list, def) => reg(list, { ...NOROWS, ...def });
const STATS = ['ap', 'dp', 'hp'];
const all = n => ({ ap: n, dp: n, hp: n });
const AH = n => ({ ap: n, hp: n });
const idOf = (x, name, t = 'U', rk) => Object.keys(x.S.cards).find(k => { const d = x.S.cards[k]; return d.n === name && d.t === t && (!rk || d.rk === rk); });
const made = (x, id, extra = {}) => ({ id, k: x.S.uid++, made: true, ...extra });
const lvOf = (x, h) => h.lvOv ?? x.card(h).lv ?? 0;
const hcards = P => P.hand.filter(Boolean);
const handOf = (x, P, f = () => true) => hcards(P).filter(h => f(x.card(h), h));
const freeHand = P => P.hand.findIndex((h, i) => i < 6 && !h);
const addHandC = (x, P, id, extra) => x.addHand(P, made(x, id, extra));
const firstFree = P => P.field.findIndex(u => !u);
const units = P => P.field.filter(u => u?.kind === 'U');
const newest = (x, side, fn) => { const F = x.S.players[side].field, old = new Set(F); fn(); return F.find(u => u && !old.has(u)) || null; };
const born = (x, name, where = 'next', stun = false, side = x.me.i, cid) => newest(x, side, () => x.make(name, where, 1, stun, side, cid));
// 지정한 카드 객체를 빈칸(empty)·맨 뒤(last)에 소환
const place = (x, card, where = 'empty', P = x.me, o = {}) => { const i = where === 'last' ? P.field.findLastIndex(Boolean) + 1 : firstFree(P); return x.summonIn(P, card, i, o); };
const colored = k => Object.values(k?.a || {}).reduce((a, b) => a + b, 0);
const costOfC = (x, h) => h.costOv || x.card(h).cost || { a: {}, t: 0 };
const skillName = (x, u) => x.skill(u);
const MODS = ['lvOv', 'lvPerm', 'costOv', 'costAdd', 'hm', 'gsk', 'xsk', 'tmOv', 'gear', 'hst', 'hsym', 'hcoin', 'hset', 'hadd', 'hup', 'handTurn', 'hkills', 'hpT', 'noShadow', 'plain', 'raceOv', 'affOv', 'atOv', 'eqAny', 'noEnh', 'noStSh', 'blank', 'enh1', 'enh2', 'enh3', 'enh5', 'aura4', 'teach', 'plus'];
const turnInto = (card, id, extra = {}) => { for (const k of MODS) delete card[k]; Object.assign(card, { id, made: true }, extra); return card; };
const turnHm = (card, spec) => { card.hm = [...(card.hm || []), ...Object.entries(spec).map(([s, d]) => ({ s, d }))]; };   // '영구' 없는 핸드 변화: 필드에 올린 그 턴까지
const handTurn = (x, P, f, spec) => { for (const h of handOf(x, P, f)) turnHm(h, spec); };
const permHm = (card, spec) => { card.hm = [...(card.hm || []), ...Object.entries(spec).map(([s, d]) => ({ s, d, perm: true }))]; };
const dropShadows = (x, u) => { u.shGone = [0, 1, 2, 3]; };
// 상태를 걸되 다음 소울코스트부터 발동(“바로 발동하지 않음”)
const delayed = (x, u, name, turns, src) => { if (!x.live(u) || u.card.noStSh) return; u.st = (u.st || []).filter(s => s.name.replace(/^(하급|중급|상급)/, '') !== name.replace(/^(하급|중급|상급)/, '')); if (u.st.length >= 3) u.st.shift(); u.st.push({ name, left: turns, src, eid: null, n: 0, total: turns }); };
// 히어로 공체표(생성 유소울이 모두 자신 속성일 때)
const heroBonus = n => { if (n <= 0) return [0, 0, 0]; if (n <= 5) return [1, 0, 0]; if (n <= 10) return [0, 0, 1]; if (n <= 15) return [1, 0, 1]; const v = [1, 1, 1]; for (let k = 17; k <= Math.min(30, n); k++) v[(k - 17) % 3] += 1; return v; };
const soulMade = (x, at) => x.me.back.reduce((s, L) => s + (x.prod(L).a?.[at] || 0), 0);
const heroState = { on: x => { const u = x.self, at = u.atOv || x.d(u).at; if (!x.pureSoul(at)) return; const [ap, dp, hp] = heroBonus(soulMade(x, at)); x.add([u], { ap, dp, hp }); } };
// 포비든소울
const forbid = { on: x => { const u = x.self, at = u.atOv || x.d(u).at; if (x.pureSoul(at)) return; x.grant([u], '일반공격'); u.card.noEnh = true; } };
const SG = new Set("06540 06541 06542 06543 06544 06545 06546 06547 06548 06549 06550 06551 06552 06553 06554 06555 06556 06557 06558 06559 06560 06561 06562 06563 06926 06927 06928 06929 06930 06931 06932 06933 06934 06935 06936 06937 06938 06939 06940 06941 06942 06943 06944 06945 06946 06947 06948 06949 06957 07160 07163 07164 07165 07166 07167 07168 07169 07170 07171 07172 07173 07174 07175 07176 07177 07178 07179 07180 07181 07182 07183 07493 07494 07495 07496 07497 07498 07499 07500 07501 07502 07503 07504 07505 07506 07909 07910 07911 07912 07913 07914 07915 08352 08353 08354 08355 08356 08357 08358 08359 08360 08361 08362 08363 08364 08365".split(' ').map(v => 'U' + v));   // 소드걸즈(에피소드 502) 유닛: 아티스트가 모두 같음(fmlunatic 부가설명)
export { SG };

// ======================= 영역확장 =======================
const landN = (x, names) => x.me.back.filter(L => names.includes(x.card(L).n)).length;
// 만드는 지형은 상태가 걸린 유닛의 속성으로 정해짐(원작). 스컬맘모스 글의 강자의왕국/고블린왕국은 오타이고 원작은 스컬시티/해골도시
const ZONE = { 암흑: ['스컬시티', '해골도시'], 불: ['강자의왕국', '고블린왕국'], 물: ['생환의도시', '갑골위문명'], 숲: ['숲의안식처', '세계수의그늘'], 금속: ['초복합연구실', '이동식연구소'], 대지: ['지나간자리', '솟아난호수'], 빛: ['클라우드시티', '구름도시'] };
const expand = (secret, event) => ({ end: x => {
  [secret, event] = ZONE[x.self.atOv || x.d(x.self).at] || [secret, event];
  if (x.me.back.length < x.S.opt.backfield) return void x.newLand(x.me, secret);
  const L = x.me.back.find(L => x.card(L).lp === 1), id = idOf(x, event, 'L');
  if (L && id) x.setLand(L, id);
} });
const regress = names => x => {
  const n = landN(x, names), i = x.me.grave.findLastIndex(c => x.card(c).t === 'U');
  if (!n || i < 0 || firstFree(x.me) < 0) return;
  const c = x.me.grave.splice(i, 1)[0], at = x.card(c).at;
  Object.assign(c, { hset: { ap: n, hp: n }, lvOv: n, lvPerm: true, costOv: { a: at && at !== '무' && at !== '없음' ? { [at]: n } : {}, t: n } });
  if (!place(x, c)) x.me.grave.push(c);
};
// 영역선포: 받는 데미지 -(지형 수/2 올림), 아군 핸드 유닛 AP+지형 수
const declare = names => x => { const n = landN(x, names); if (!n) return; x.fx.reduce += Math.ceil(n / 2); handTurn(x, x.me, d => d.t === 'U', { ap: n }); };
const zone = (id, land, count, def) => full(id, { on_summon: x => x.status([x.self], '영역확장', 1), statuses: { 영역확장: expand(...land) }, shadow: [regress(count)], ...def });

const SKULL = ['스컬시티', '해골도시'], KING = ['강자의왕국', '고블린왕국'], LIFE = ['생환의도시', '갑골위문명'], FOREST = ['숲의안식처', '세계수의그늘'], LAB = ['초복합연구실', '이동식연구소'], CLOUD = ['클라우드시티', '구름도시'], SAND = ['지나간자리', '솟아난호수'];
// 스컬맘모스: 본그로잉 / 영역선포. 영역확장·회귀의 지형도 스컬시티/해골도시(카드 글의 강자의왕국/고블린왕국은 오타, 원작 확인)
zone('08625', KING, KING, {
  atkSeal: x => {
    x.me.grave.push(made(x, idOf(x, '본타워', 'I')));
    const i = x.me.hand.findIndex(Boolean); if (i < 0) return;
    const k = x.me.grave.filter(c => x.card(c).n === '본타워').length + landN(x, SKULL);
    const h = x.cardAt(idOf(x, '본맘모스'), 3); delete h.lvPerm; h.hadd = { ap: k, hp: k }; x.setHand(x.me, i, h);
  },
  defPre: declare(SKULL),
});
// 고블린킹덤: 고블린어설트
zone('08626', KING, KING, {
  atkSeal: x => {
    const n = landN(x, KING), id = idOf(x, '고블린', 'U', 'C'), card = made(x, id, n ? { hadd: { ap: n, hp: n } } : {});
    if (hcards(x.me).some(h => h.id === id)) place(x, card, 'last'); else x.addHand(x.me, card);
  },
  defPre: declare(KING),
});
// 타이탄터틀: 수문장출현
zone('08627', ['생환의도시', '갑골위문명'], LIFE, {
  atkSeal: x => { const t = x.A.find(u => x.d(u).n === '터틀소드맨'), n = landN(x, LIFE);
    if (t) { if (n) x.addT([t], AH(n), 'permanent'); } else x.make('터틀소드맨', 'last'); },
  defPre: declare(LIFE),
});
// 월드트리: 세계수의아이
zone('08628', ['숲의안식처', '세계수의그늘'], FOREST, {
  atkSeal: x => {
    const id = idOf(x, '만드라로즈', 'U', 'B'), n = landN(x, FOREST);
    if (x.A.some(u => u.card.id === id)) return;
    const card = made(x, id);
    if (n) { const coin = x.handCoin(card), h = {}; for (const k of STATS) if (coin[k]) h[k] = { ...coin[k], n: Math.min(5, coin[k].n + n) }; card.hcoin = h; }
    place(x, card, 'last');
  },
  defPre: declare(FOREST),
});
// 연구소장페리: 기체배치
zone('08629', ['초복합연구실', '이동식연구소'], LAB, {
  atkSeal: x => {
    const id = idOf(x, '리빙발리스타'), h = hcards(x.me).find(c => c.id === id), u = x.A.find(v => v.card.id === id), n = landN(x, LAB);
    if (h && u) { if (n) { turnHm(h, { hp: n }); x.add([u], { hp: n }); } return; }
    if (!h) addHandC(x, x.me, id);
    if (!u) place(x, made(x, id));
  },
  defPre: declare(LAB),
});
// 투스샌드웜: 동족성장
zone('08630', ['지나간자리', '솟아난호수'], SAND, {
  atkSeal: x => {
    const id = idOf(x, '샌드웜', 'U', 'N'), t = x.A.find(u => u.card.id === id), n = landN(x, SAND) + 1;
    if (t) return void x.equip(t, idOf(x, '샌드웜가죽', 'I'));
    place(x, made(x, id, { hset: { ap: n, hp: n }, lvOv: n, lvPerm: true }), 'last');
  },
  defPre: declare(SAND),
});
// 맹약이행(지배된구름)
const oath = x => {
  const id = idOf(x, '카르티나'), h = hcards(x.me).find(c => x.card(c).n === '카르티나'), n = landN(x, CLOUD);
  if (h) { const d = x.card(h); if ((d.up || 0) + (h.hup || 0) > 0) h.hup = (h.hup || 0) - 1; return; }
  addHandC(x, x.me, id, n ? { hadd: { dp: n } } : {});
};
zone('08631', ['클라우드시티', '구름도시'], CLOUD, { atkSeal: oath, defPre: declare(CLOUD) });
full('08624', { atkSeal: oath, defPre: declare(CLOUD) });

// ======================= 집사: 성장강화 · 개량종 · 씨앗 스킬 =======================
const isSeed = d => d.n === '씨앗' || d.n === '시작의씨앗';
const combatRows = (x, id) => (x.S.effects[id] || []).filter(r => ['on_attack', 'on_kill', 'on_defend', 'on_damaged', 'on_destroy'].includes(r[0]));
const butler = {
  atkSeal: x => { const t = x.A.find(u => u !== x.self); if (!t) return; x.add([t], { dp: 2 }); x.grant([t], '돌진공격'); },
  defPre: x => {
    const h = x.me.hand[0];
    if (!h) x.setHand(x.me, 0, made(x, idOf(x, '씨앗', 'I')));
    else if (isSeed(x.card(h))) h.plus = { ap: (h.plus?.ap || 0) + 1, hp: (h.plus?.hp || 0) + 1 };
  },
  shadow: ['시작의씨앗', '재능의씨앗', '씨앗파종'].map(name => x => { const u = x.self; x.addOwn([u], name); const s = u.xsk?.find(s => s.name === name); if (s) s.turn = true; }),
  skills: {
    시작의씨앗: { on_attack: x => { if (!x.me.hand[0]) x.setHand(x.me, 0, made(x, idOf(x, '시작의씨앗', 'I'), { enh1: true })); } },
    재능의씨앗: { on_attack_seal: x => {
      const o = x.B[0]; if (!o) return;                                 // 적 필드 유닛 1
      const name = skillName(x, o), rows = o.gsk?.rows?.length ? o.gsk.rows : combatRows(x, o.card.id);
      const entry = x.skillEntry(name) || (rows.length ? { name, rows, atk: true, both: true, left: Infinity, src: null } : null);
      o.gsk = { name: '일반공격', rows: [], atk: true, both: true, left: Infinity, src: null }; o.xsk = [];
      if (!x.me.hand[0]) x.setHand(x.me, 0, made(x, idOf(x, '씨앗', 'I'), entry && name !== '일반공격' ? { teach: entry } : {}));
    } },
    씨앗파종: { on_attack: x => {
      const it = x.self.item; if (!it || !isSeed(x.S.cards[it.id])) return;
      x.breakItem(x.self);
      for (const u of x.A.filter(u => u.lv <= 2)) x.equip(u, it.id, { card: { ...it, k: x.S.uid++, made: true }, ...(it.plus && { plus: it.plus }) });   // 영구 증가·1차강화·부여 기술까지 같은 씨앗
    } },
  },
};
full('08554 08555 08556 08557 08558 08559 08560', butler);

// ======================= 히어로 능력(카운터 +1) =======================
const counter = x => x.heroUp();
const hz = (id, def) => full(id, { atkSeal: counter, ...def });
const watchTurn = (x, id) => { x.me.watch = [...(x.me.watch || []).filter(w => w.turn === x.turn), { turn: x.turn, id }]; };
const inList = (x, card, list) => list.split(' ').includes(x.card(card).n);
const takeOver = (P, u, T) => { const i = T.field.findLastIndex(Boolean) + 1; if (i >= T.field.length || T.field[i]) return false; P.field[u.slot] = null; u.owner = T.i; u.slot = i; T.field[i] = u; return true; };
const actable = u => !u.acted;
// 소각장의주인: 이번 턴 내가 쓰는 암흑마법은 소각장 삭제 조건·비용 없이 발동
const NOGRAVE = {
  이별: x => { const a = x.A.find(actable), L = units(x.foe); if (!a) return; x.kill([a]); const t = [...L].sort((p, q) => p.lv - q.lv || p.slot - q.slot)[0]; if (t) takeOver(x.foe, t, x.me); },
  제물선택: x => { if (x.A.length < 2) return; x.stun(x.A[0]); x.stun(x.A[1]); const t = x.B.filter(u => u.lv <= 6).sort((p, q) => x.st(q, 'dp') - x.st(p, 'dp'))[0]; if (!t) return; x.status([t], '데스', 1); if (x.live(t)) takeOver(x.foe, t, x.me); },
  묘비낙하: x => { x.pool(x.B, Math.min(20, x.foe.grave.length), 'AP→DP→HP'); },
  영혼의벽: x => { const m = x.foe.field.find(u => u?.kind === 'M'); if (m) x.kill([m]); },
  끊임없는공격: (x, card) => { if (card.id !== 'M00419') return false; x.hp(x.B.slice(0, 1), 3); addHandC(x, x.me, card.id); },
};
hz('06071', { hero: x => watchTurn(x, 'U06071'), watch: (x, card, caster) => { const f = caster === x.me.i && NOGRAVE[x.card(card).n]; return !!f && f(x, card) !== false; } });
// 네크로멘서: 이번 턴 발동한 마법은 발동한 쪽 소각장에 같은 카드 1장 더
hz('06072', { hero: x => watchTurn(x, 'U06072'), watch: (x, card, caster) => { x.S.players[caster].grave.push(made(x, card.id)); return false; } });
// 혼돈의악마: 핸드 불속성 공격턴 마법 1 → 방어턴, 레벨 -1
hz('06073', { hero: x => {
  const h = hcards(x.me).find(h => { const d = x.card(h); return d.t === 'M' && (h.tmOv || d.tm) === '공격'; });   // 원작은 속성을 보지 않음
  if (!h) return;
  const c = x.cardAt(h.id, Math.max(0, lvOf(x, h) - 1)); Object.assign(h, { tmOv: '방어', lvOv: c.lvOv, costOv: c.costOv });
} });
// 파이어데몬: 아군 덱·핸드의 파이어볼은 영구히 "적 필드 유닛1,2,3 HP-3"
hz('06074', { hero: x => { for (const c of [...hcards(x.me), ...x.me.deck]) if (x.card(c).n === '파이어볼') c.ovw = 'U06074'; }, watch: x => { x.hp(x.B.slice(0, 3), 3); return true; } });
// 수호의노래 / 천사의보호: 이번 턴 적의 특정 마법 효과 바꿈
const foeMagic = (id, list, run) => ({ hero: x => watchTurn(x, id), watch: (x, card, caster) => { if (caster === x.me.i || !inList(x, card, list)) return false; run(x); return true; } });
hz('06075', foeMagic('U06075', '야칼의선택 플레어윈드 폴리모프 방어진분쇄 대지폭발 구원의빛', x => x.hp(x.A, 1)));
hz('06083', foeMagic('U06083', '반복되는죽음 화염의권능 대양의분노 자식보호 협곡의사투 히어로슬라이', x => x.hp(x.A.slice(0, 1), 2)));
// 머메이드송: 이번 턴 특정 물마법 단계별 데미지 +2. 작은신의유산: 특정 대지마법 물리데미지 → HP 데미지
const myMagic = (id, list, run) => ({ hero: x => watchTurn(x, id), watch: (x, card, caster) => { if (caster === x.me.i && inList(x, card, list)) run(x); return false; } });
hz('06076', myMagic('U06076', '메이거스비젼 미스트컨퓨전 프리징미러 인어의연주회', x => { x.S.stageBoost = 2; }));
hz('06081', myMagic('U06081', '낙석 공중낙석 대지폭발 샌드웜출현 드워프의용맹 슬링샷', x => { x.S.physToHp = true; }));
// 명검의위력: 핸드 금속 아이템 전체 2레벨·만능제한
hz('06080', { hero: x => { for (const h of handOf(x, x.me, d => d.t === 'I' && d.at === '금속')) { const c = x.cardAt(h.id, 2); Object.assign(h, { lvOv: c.lvOv, lvPerm: true, costOv: c.costOv, eqAny: true }); } } });
// 다섯바다의꿈: 적 핸드 마법 전체 5레벨
hz('06108', { hero: x => { for (const h of handOf(x, x.foe, d => d.t === 'M')) { const c = x.cardAt(h.id, 5); Object.assign(h, { lvOv: c.lvOv, lvPerm: true, costOv: c.costOv }); } } });
// 미러메이즈: 적 맨 뒤 유닛에 일루젼디펜스 2턴. 자신에게는 방어기술이 없음(12-26 원작 확인)
const goneOnDefend = x => { x.vanish([x.self]); x.S.players[x.self.owner].grave = x.S.players[x.self.owner].grave.filter(c => c !== x.self.card); };
hz('06492', {
  hero: x => { const t = units(x.foe).at(-1); if (t) x.status([t], '일루젼디펜스', 2); },
  statuses: { 일루젼디펜스: { on: x => x.addOwn([x.self], '일루젼디펜스'), end: x => { if (x.self.xsk) x.self.xsk = x.self.xsk.filter(s => s.name !== '일루젼디펜스'); } } },
  skills: { 일루젼디펜스: { on_defend: goneOnDefend } },
});
// 사보덴마치
hz('06493', { hero: x => { const u = born(x, x.S.rng.int(2) ? '사보덴레이디' : '사보덴워리어', 'empty'); if (u) x.toFront(u); } });
// 전투준비
hz('06494', { hero: x => { const t = x.A[0]; if (t) x.equip(t, ['I01153', 'I01338', 'I01345'][x.S.rng.int(3)]); } });
// 영웅의휘광: 아군 유닛1,2 하급히어로 2턴
hz('06496', { hero: x => x.status(x.A.slice(0, 2), '하급히어로', 2), statuses: { 하급히어로: heroState } });

// ======================= 랭크 히어로(N·C·B·A) =======================
const heroEntry = x => { if (x.fromHand) x.status([x.self], '히어로', 3); };
for (const [id, name] of [['06635', '마력흡수'], ['06639', '지옥의불길'], ['06643', '워터스트림'], ['06647', '위압의포효'], ['06651', '라이프콜렉트'], ['06655', '강렬한집중'], ['06659', '천상의벼락']])
  full(id, { atkSeal: x => x.hero(name), on_summon: heroEntry, statuses: { 히어로: heroState } });
hz('06660', {});
full('06661', { atkSeal: counter, defPre: x => { if (x.self.heroDef) return; x.self.heroDef = true; x.heroAll(1); x.grant([x.self], '기선제압', 'permanent'); if (x.self.gsk) { x.self.gsk.add = true; x.self.gsk.fresh = x.S.fightNo ?? x.S.turn; } } });
full('06638', {
  atkSeal: x => { if (x.raw(x.self, 'ap') < 1) return; const t = x.other || x.B[0]; if (t) x.add([t], { ap: -2, dp: -2 }); },
  selfDie: x => { const c = x.self.card, i = x.me.grave.indexOf(c); if (i < 0 || freeHand(x.me) < 0) return; x.me.grave.splice(i, 1); c.hadd = { ap: (c.hadd?.ap || 0) - 1, hp: (c.hadd?.hp || 0) - 1 }; c.raceOv = '좀비'; x.addHand(x.me, c); },
});
full('06658', {
  atkSeal: x => { const t = x.other || x.B[0]; if (x.raw(x.self, 'ap') >= 1 && t && x.raw(t, 'dp') >= 1) x.add([x.self], { ap: 2, hp: 1 }); },
  selfDie: x => { const id = ['U04247', 'U03969', 'U01297', 'U06230'][Math.max(0, Math.min(3, x.me.lp))]; x.make(x.S.cards[id].n, 'next', 1, false, x.me.i, id); },
});

// ======================= 세력/결정 · 포비든소울 =======================
const forbidden = x => !!x.self.forbidden;
const faction = (cardId, lv, attr) => x => {
  const j = x.me.hand.findIndex(h => h && x.card(h).at && x.card(h).at !== '무' && x.card(h).at !== '없음');
  if (j < 0) return false;
  const c = x.cardAt(cardId, lv, true); Object.assign(c, { lvPerm: true, atOv: attr, costOv: { a: {}, t: lv } }); x.setHand(x.me, j, c); dropShadows(x, x.self);
};
const crystal = x => { x.add([x.self], x.attacking() ? { ap: 1 } : { hp: 1 }); };
const force = (id, cardId, lv, attr, def) => full(id, {
  on_summon: x => x.status([x.self], '포비든소울', Infinity),
  statuses: { 포비든소울: { on: x => {
    const u = x.self; u.forbidden = !x.pureSoul(u.atOv || x.d(u).at);
    if (!u.forbidden) { if (u.gsk?.forbid) u.gsk = null; return; }
    u.card.noEnh = true; x.grant([u], '일반공격', 'permanent'); if (u.gsk) u.gsk.forbid = true;
  } } },
  shadow: [faction(cardId, lv, attr), crystal], ...def,
});
const nextFoe = (x, not) => units(x.foe).find(u => u !== not && !u.acted);
force('07422', 'M00325', 2, '암흑', {
  atkKill: x => { if (forbidden(x) || !x.other) return; x.pool(units(x.foe).filter(u => u !== x.other), Math.max(0, unitStat(x.other, 'hp') + (x.other.dmg || 0)), 'HP'); },   // 맞기 전 체력치
  selfDie: x => { for (const u of x.A.filter(u => u !== x.self && u.lv <= 2).slice(0, 2)) x.morphTo(u, 'U04421'); },
});
force('07423', 'M00678', 2, '불', {
  atkSeal: x => { if (forbidden(x) || x.raw(x.self, 'ap') < 1) return; const t = x.A.find(u => x.d(u).at === '불' && !x.has(u, '돌연변이')); if (!t) return; delayed(x, t, '돌연변이', 2, null); x.add([x.self], AH(1)); },
  selfDie: x => { const i = x.me.hand.findIndex(Boolean); if (i < 0) return; x.me.grave.push(x.me.hand[i]); x.me.hand[i] = null; const k = x.killer || x.other; if (k) x.kill([k]); },
});
force('07424', 'M02512', 3, '물', {
  atkSeal: x => { if (!forbidden(x)) x.add([x.self], { ap: x.mu(x.me) + x.mu(x.foe) }); },
  defPre: x => { if (x.other) x.status([x.other], '하급블라인드', 2); },
});
force('07426', 'M00221', 2, '금속', {
  atkKill: x => { if (forbidden(x)) return; const t = nextFoe(x, x.other); if (t) x.hp([t], (x.self.kills || 0) + (x.fx?.overkill || 0)); },
  defPre: x => { if (x.other) x.set([x.self], { dp: x.len(x.other) }); },
});
force('07428', 'M01369', 1, '빛', {
  atkSeal: x => {
    const o = x.other || x.B[0]; if (forbidden(x) || !o || x.raw(x.self, 'ap') < 1) return;
    const k = o.kills || 0;
    if (k % 2) x.add(x.A, AH(k + 1)); else handTurn(x, x.me, d => d.t === 'U', AH(k + 1));
  },
  selfDie: x => {
    const i = x.me.hand.findIndex(Boolean); if (i < 0) return;
    x.me.grave.push(x.me.hand[i]);
    const c = x.cardAt('U00492', 4); delete c.lvPerm; c.costOv = { a: { 빛: 4 }, t: 4 }; x.setHandUp(c, 0); c.atOv = '빛';   // 4레벨이 모두 빛 유소울(원작)
    x.setHand(x.me, i, c);
  },
});

// ======================= 소드걸즈: 아티스트 오라 =======================
const aura = a => { for (const t of a.field()) if (t !== a.self && SG.has(t.card.id)) a.add(AH(1), t); };
const sg = (id, def) => full(id, { passive: aura, ...def });
const ripple = { atkKill: x => { const t = nextFoe(x, x.other); if (t) { x.add([t], all(-1)); x.slay([t]); } } };
sg('07493', { atkSeal: x => { const o = x.other || x.B[0]; if (o && o.lv <= x.self.lv) x.fx.bonus += 1; } });
sg('07494', ripple);
sg('07495', { selfDie: x => { const k = x.killer || x.other; if (k && k.st?.length) x.kill([k]); } });
sg('07496', { atkSeal: x => { if (x.raw(x.self, 'ap') < 1) return; const s = skillName(x, x.self); x.fx.bonus += x.A.filter(u => u !== x.self && skillName(x, u) === s).length; } });
sg('07497', { defPre: x => { x.fx.reduce += units(x.foe).filter(u => u.st?.length).length; } });
sg('07498', { defPre: x => { if (x.other && x.other.lv <= x.self.lv) x.fx.reduce += 1; } });
sg('07499', ripple);

// ======================= 수호방벽(판타지마스터 · 아스트라나간) =======================
const barrier = x => { x.add(x.A, { dp: 1 }); const h = handOf(x, x.me, d => d.t === 'U')[0]; if (h) permHm(h, { dp: 1 }); };
full('07754 08486', {
  on_summon: x => { if (!x.self.card.clone) x.status([x.self], '수호방벽', 4); },
  statuses: { 수호방벽: { on: x => { if (x.state.n > 1) barrier(x); }, end: barrier } },
  defPre: x => { if (x.other && x.other.lv <= x.self.lv) x.fx.reduce += 1; },   // 기선제압(카드 특수기술)
  atkSeal: x => { x.fx.noCounter = true; x.add([x.self], { dp: 1 }); x.fx.bonus += x.A.reduce((s, u) => s + x.st(u, 'dp'), 0); },
  selfDie: x => {
    if (x.self.card.clone) return;
    const L = x.A.filter(u => u !== x.self), n = L.reduce((s, u) => s + x.st(u, 'dp'), 0), fewer = L.length < units(x.foe).length;
    if (n) x.add(L, AH(n));
    if (fewer) { const i = x.foe.hand.findIndex(Boolean); if (i >= 0) { x.foe.grave.push(x.foe.hand[i]); x.foe.hand[i] = null; } }
  },
  shadow: [x => {
    const sum = x.A.reduce((s, u) => s + x.st(u, 'dp'), 0);
    if (!sum || firstFree(x.me) < 0) return false;
    x.set(x.A, { dp: 0 });
    const lv = Math.min(9, sum);
    place(x, made(x, x.self.card.id, { clone: true, hset: AH(sum), lvOv: lv, lvPerm: true, costOv: { a: {}, t: lv }, hup: lv - (x.d(x.self).up || 0) }));   // 유지비 = 레벨
  }],
});

// ======================= 생명흡수(창조주 · 천화) =======================
const drain = x => {
  const n = Math.ceil(hcards(x.me).length / 2), e = x.S.opt.hand - hcards(x.me).length;
  if (n) x.addT([x.self], { hp: n }, 'permanent');
  if (e > 0) x.add(x.B.slice(0, 2), { ap: -e, dp: -e });
};
full('08564 08672', {
  on_summon: x => x.status([x.self], '생명흡수', 4),
  statuses: { 생명흡수: { on: x => { if (x.state.n > 1) drain(x); }, end: drain } },
  atkSeal: x => { x.fx.noCounter = true; const o = x.other || x.B[0]; if (!o) return; const n = Math.min(...units(x.foe).map(u => x.st(u, 'ap'))); x.addT([o], { ap: n - x.st(o, 'ap') }, 'permanent'); },
  selfDie: x => {
    const n = hcards(x.foe).length, L = units(x.foe); if (!L.length) return;
    const hi = L.reduce((a, b) => (b.lv >= a.lv ? b : a)), lo = L.reduce((a, b) => (b.lv < a.lv ? b : a)), T = [...new Set([hi, lo])];
    if (n) { x.add(T, all(-n)); x.slay(T); }
    if (T.some(u => x.live(u))) { const i = x.foe.hand.findIndex(Boolean); if (i >= 0) { x.foe.grave.push(x.foe.hand[i]); x.foe.hand[i] = null; } }
  },
  shadow: [x => { const t = x.A[0]; if (!t) return false; for (const k of ['raceOv', 'affOv']) t.card[k] = t[k] = '없음'; x.grant([t], '기술봉쇄'); x.symOp([t], 'remove_symbol', 'symbol=▼,★,▲'); x.set([t], { ap: 7, dp: 1, hp: 1 }); x.symbol([t], '★'); dropShadows(x, x.self); }],
});

// ======================= 소울테이밍 =======================
const tame = x => {
  const h = x.me.hand.find(h => h && x.card(h).t === 'U'); if (!h) return;
  const n = x.handUp(h); if (n < 1) return;
  for (const k of ['gsk', 'xsk', 'enh1', 'enh2', 'enh3', 'enh5', 'aura4']) delete h[k];
  Object.assign(h, { plain: true, noStSh: true, noShadow: true, blank: true, [['enh1', 'enh2', 'enh3', 'aura4', 'enh5'][Math.min(5, n) - 1]]: true });
};
const handUnit = x => x.me.hand.find(h => h && x.card(h).t === 'U');
const raceAff = () => x => { const h = handUnit(x); if (!h) return false; const d = x.card(h), u = x.self;
  for (const [k, f] of [['raceOv', 'race'], ['affOv', 'aff']]) { u.card[k] = u[k] = h[k] || d[f]; } };
const kin = key => x => { const me = x.d(x.self)[key]; const n = x.A.filter(u => u !== x.self && (x.d(u)[key] || '없음') === (me || '없음')).length;   /* '없음'끼리도 같은 것으로 셈(원작) */ if (n) x.add([x.self], AH(n)); };
const tamer = { atkKill: tame };
full('04280', tamer);
full('05238', { ...tamer, shadow: [kin('race'), raceAff()] });
full('05239', { ...tamer, shadow: [kin('aff'), raceAff()] });
full('05240', { ...tamer, shadow: [x => { const u = x.self; if (x.S.cards[u.card.id].up + (u.upd || 0) <= 1) return false; u.upd = (u.upd || 0) - 1; }] });
full('05241', { ...tamer, shadow: [x => { const u = x.self; if (!u.item) return false; const n = Math.ceil(x.ilv(u) / 2); x.breakItem(u); x.addT([u], AH(n), 'permanent'); }] });

// ======================= 변이 · 카오스 =======================
let UNITS = null;
const mutate = x => {
  const u = x.self, s = x.state, P = x.S.players[u.owner], slot = u.slot;
  UNITS = UNITS?.src === x.S.cards ? UNITS : { src: x.S.cards, L: Object.keys(x.S.cards).filter(k => x.S.cards[k].t === 'U') };
  const rest = (u.st || []).filter(t => t !== s);
  x.morphTo(u, UNITS.L[x.S.rng.int(UNITS.L.length)]);
  const n = P.field[slot]; if (n && n !== u && n.kind === 'U') n.st = [...rest, s];
};
const mutSt = { 변이: { on: mutate } };
const chaosSt = { 카오스: { on: x => { if (x.state.n > 1) x.self.kills = Math.max(0, (x.self.kills || 0) - 1); }, end: x => { if (!x.self.kills) x.kill([x.self]); } } };
full('03327', {
  atkSeal: x => {
    if (x.raw(x.self, 'ap') < 1) return;
    const L = handOf(x, x.foe, d => d.t === 'U'); if (!L.length) return;
    const hi = L.reduce((a, b) => (lvOf(x, b) > lvOf(x, a) ? b : a)), lo = L.reduce((a, b) => (lvOf(x, b) < lvOf(x, a) ? b : a));
    const put = (h, name) => { h.hst = [...(h.hst || []).filter(s => s.name !== name), { name, turns: 2, src: 'U03327' }]; };
    put(hi, '변이'); put(lo, '카오스');
  },
  statuses: { ...mutSt, ...chaosSt },
});
full('05632', { selfDie: x => { const k = x.killer || x.other; if (k) x.status([k], '변이', 1); }, statuses: mutSt });
full('05891', {
  skipSyn: undefined,
  atkSeal: x => { const t = x.other || x.B[0]; if (!t || x.raw(x.self, 'ap') < 1) return; if (x.has(t, '변이')) x.kill([t]); else delayed(x, t, '변이', 2, 'U05891'); },
  statuses: mutSt,
});

// ======================= 낱장 =======================
const tgt = x => x.other || x.B[0];
const atk1 = f => x => { if (x.raw(x.self, 'ap') < 1) return; return f(x, tgt(x)); };
const toGrave = (P, i) => { const c = P.hand[i]; if (!c) return null; P.hand[i] = null; P.grave.push(c); return c; };
const firstHand = (x, P, f = () => true) => P.hand.findIndex(h => h && f(x.card(h), h));
const PLAIN = '일반공격';
const upkeepNow = (x, u) => Math.max(0, (x.S.cards[u.card.id].up || 0) + (u.upd || 0) - (u.handUp || 0));
const plainPerm = (x, u) => { x.grant([u], PLAIN, 'permanent'); };
const ench = (x, fieldSide, slot, id, owner) => { const cd = x.S.cards[id]; x.S.players[fieldSide].ench[slot].push({ card: made(x, id), owner, keep: +cd.keep || 1, up: cd.up || 0, placedTurn: x.turn, ok: true, open: false }); };
const colorUp = (x, h) => {   // 유지비 1 → 자기 속성 유소울(무속성이면 NCS)
  if(x.handUp(h)<1)return false;
  const d=x.card(h), at=d.at;
  const convert=base=>{
    const a={...base.a};
    if(at&&at!=='무'&&at!=='없음')a[at]=(a[at]||0)+1;
    return {...base,a};
  };
  h.hup=(h.hup||0)-1;
  h.costOv=convert(costOfC(x,h));
  // A temporary level discount can expire while the card is in the deck.
  // Its saved cost must retain the permanent conversion too.
  if(h.episodeBack)h.episodeBack.cost=convert(h.episodeBack.cost||d.cost||{a:{},t:d.lv});
  return true;
};
const maxProd = x => { const a = {}; for (const L of x.me.back) for (const [k, v] of Object.entries(x.prod(L).a || {})) a[k] = (a[k] || 0) + v; return Object.entries(a).filter(([, v]) => v > 0).sort((p, q) => q[1] - p[1])[0]?.[0]; };
const colorSelf = x => { const k = maxProd(x); if (!k) return; x.self.atOv = k; x.self.card.atOv = k; };
const actAllies = x => x.A.filter(u => u !== x.self && !u.acted);
const randOf = (x, L) => L[x.S.rng.int(L.length)];
const byName = (x, name, t = 'U') => Object.keys(x.S.cards).filter(k => x.S.cards[k].n === name && x.S.cards[k].t === t);
const combatRows2 = (x, u) => (u.gsk?.rows?.length ? u.gsk.rows : u.gsk ? [] : combatRows(x, u.card.id));
const DEF = ['on_defend', 'on_damaged', 'on_destroy'];
const defRows = (x, u) => (u.noDef || u.noAbility ? [] : combatRows2(x, u).filter(r => DEF.includes(r[0])));
const hasDef = (x, u) => (u.gsk || x.d(u).sk !== '일반공격') && (defRows(x, u).length > 0 || (!u.gsk && !u.noDef && ['defPre', 'defHit', 'selfDie'].some(k => M[u.card.id]?.[k])));

// 복사공격: 데미지를 준 뒤 상대 카드로 교체. 아이템은 유지, 상태는 다음 소울코스트부터
const copy = atk1((x, o) => {
  if (!o || !x.live(x.self)) return;
  const z = x.fx.s0?.u === x.self ? x.fx.s0 : null, mine = z && !x.skill(o).includes('생명흡수') ? x.self.mods.filter(m => !z.mods.has(m) && m.d < 0 && m.src !== 'st') : [], got = z ? (x.self.st || []).filter(s => !z.st.has(s)) : [];   // 상대 방어기술이 건 것은 바뀐 뒤에도 남음(원작)
  const u = x.self, item = o.item, st = (o.st || []).map(s => ({ ...s })), slot = u.slot;
  x.morphTo(u, o.card.id);
  const n = x.me.field[slot]; if (!n || n === u) return;
  if (item && n.item) x.breakItem(n);                          // 상대에게 아이템이 있으면 자기 것은 버리고 바꿔 낌(원작)
  if (item) x.equip(n, item.id, { card: { ...item, k: x.S.uid++, made: true }, ...(item.plus && { plus: item.plus }) });
  if (o.noDef) n.noDef = true;   // 이미 써서 없어진 방어기술은 못 가져옴(원작)
  if (st.length) n.st = st;                                   // 상태는 다음 소울코스트부터
  n.mods.push(...mine.map(m => ({ ...m }))); if (got.length) n.st = [...(n.st || []), ...got];
});
full('03225', { atkHit: copy });
full('08522', { atkHit: copy, selfDie: x => { const t = x.A.find(u => u !== x.self && u.slot > x.self.slot); if (t) x.add([t], all(1)); } });
full('03521', {
  atkSeal: atk1((x, o) => { if (o) x.add([x.self], { ap: x.neutral(o) }); }),
  on_summon: x => x.status([x.self], '소울프레이', 2),
  turn_end: x => { x.self.leftLight = x.me.soul.a['빛'] || 0; },
  statuses: { 소울프레이: { on: x => { // 소환한 순간은 (비용을 내기 전 빛소울 - 자신의 레벨)만큼이고 3까지라는 제한도 없음(원작)
    const u = x.self, k = u.card.costOv || x.d(u).cost, n = x.state.n > 1 ? Math.min(3, u.leftLight || 0) : Math.max(0, (x.me.soul.a['빛'] || 0) + (k?.a?.['빛'] || 0) - u.lv); if (n) x.add([x.self], AH(n)); } } },
});
full('04199', { selfDie: x => { const n = x.mu(x.me), L = units(x.foe); if (n) x.status(L, '질식', n); } });
full('05034', {
  defHit: x => { if (x.fx.hpDmg > 0) x.add([x.self], { ap: x.fx.hpDmg }); },
  ab: { sh: [{ n: '페어리콜', kind: '스킬', c: { b: 0, o: 2 }, inc: null, once: false, nr: false, rows: [] }] },
  shadow: [x => { x.addOwn([x.self], '페어리콜'); const s = x.self.xsk?.find(s => s.name === '페어리콜'); if (s) s.turn = true; }],
  skills: { 페어리콜: { on_attack: fairyCall } },
});
export function fairyCall(x) {
    if (x.raw(x.self, 'ap') < 1 || x.me.grave.length < 3) return;
    const u = born(x, randOf(x, ['사랑의정령', '용기의정령', '지혜의정령']), 'next'); if (u) x.me.grave.splice(-3, 3);
}
full('05432', { atkKill: x => {
  const k = Math.min(3, x.self.kills || 0); if (!k) return;
  x.addHand(x.me, made(x, 'L00025', { lpOv: k, prodOv: { a: {}, t: k } }));
} });
full('06424', {
  atkKill: x => { const t = units(x.foe).filter(u => u !== x.other).at(-1); if (t) x.status([t], '카오스', 1); },
  statuses: chaosSt,
  shadowCost: pumpCost,
  shadow: [x => x.add([x.self], AH(1))],
});
full('05035', {
  atkSeal: atk1((x, o) => { if (o) o.sealed = o.sealed || 'turn'; }),
  ab: { sh: [{ n: '', kind: '펌핑', c: { b: 0, o: 1 }, inc: null, once: false, nr: false, rows: [] }] },
  shadow: [x => x.add([x.self], { ap: 1 })],
});
full('05499', {
  atkSeal: x => { const o = tgt(x); if (o && o.lv <= x.self.lv) x.add([x.self], { ap: 2 }); },
  defPre: x => { if (x.other && x.other.lv <= x.self.lv) x.fx.reduce += 1; },
  on_summon: x => x.status([x.self], '훈련', Infinity),
  passive: a => { if (!a.self.st?.some(s => s.name === '훈련')) return; const n = a.field().filter(u => u.st?.some(s => s.name === '훈련')).length; a.add({ ap: n, dp: n, hp: n }, a.self); },
  turn_start: x => { const n = x.me.back.length; for (const u of x.A) if (u !== x.self && x.has(u, '훈련')) { const k = n ? (n % 2 ? 2 : 1) : 0; u.lv += k - (u.lvAura || 0); u.lvAura = k; } },
});

// 혼령흡수: 데미지를 못 주면 상대 기술을 일반으로 바꾸고 가져옴
const absorb = x => {
  const o = x.other; if (!o || !x.live(o) || x.fx.hpDmg > 0 || x.fx.dpDmg > 0) return;
  const rows = combatRows2(x, o), name = skillName(x, o); if (!rows.length) return;
  plainPerm(x, o); o.noDef = true;
  const atk = rows.some(r => r[0] === 'on_attack' || r[0] === 'on_kill');
  x.self.gsk = { name, rows: [...rows], atk, both: atk, left: Infinity, src: null };
};
full('04776', { atkHit: absorb });
full('07352', { atkHit: absorb, shadow: [x => equipForTurn(x, 'I00390')] });

full('06484', {
  atkHit: atk1(x => { const n = Math.ceil((x.fx.hpDmg || 0) / 2); if (n) x.add([x.self], AH(n)); }),
  atkKill: x => { const o = x.other; if (!o) return; const n = Math.floor(x.colored(o) / 2); if (n) x.addT([x.self], AH(n), 'permanent'); },
  ab: { sh: [{ n: '', kind: '펌핑', c: { b: 0, o: 1 }, inc: null, once: false, nr: false, rows: [] }] },
  shadowCost: (S, u, k) => { if (!u.shUse?.[k]) return { a: {}, t: 1 }; const n = Math.max(0, unitStat(u, 'ap')); return { a: {}, t: n <= 5 ? 1 : n <= 9 ? 2 : 3 }; },
  shadow: [x => x.add([x.self], { ap: 1 })],
});
const 귀환 = '첩보원의귀환';
full('06515', {
  atkSeal: x => { const i = firstHand(x, x.me); if (i < 0) return; x.setHand(x.me, i, x.cardAt('M01838', x.S.cards.M01838.lv || 0, true)); },
  selfDie: x => { for (const h of handOf(x, x.foe, d => d.t !== 'L')) h.nameOv = 귀환; },
  ab: { sh: [{ n: '', kind: '오라', c: { b: 0, o: 3 }, inc: null, once: false, nr: false, rows: [] }] },
  shadow: [x => { const i = firstHand(x, x.me, d => d.at === '물'); if (i < 0) return false; x.setHand(x.me, i, made(x, 'M00566')); }],
});
full('06707', {
  atkHit: atk1((x, o) => { if (o && x.live(o) && x.raw(o, 'ap') >= 5) x.set([o], { ap: 0, dp: 0 }); }),
  selfDie: x => { x.status(x.A.filter(u => u !== x.self && !u.st?.length), '합심', 3); x.status(units(x.foe).filter(u => !u.st?.length), '질투', 3); },
  statuses: {
    합심: { on: x => x.addOwn([x.self], '합심공격'), end: x => { x.self.xsk = x.self.xsk?.filter(s => s.name !== '합심공격'); } },
    질투: { on: x => x.addOwn([x.self], '질투방어'), end: x => { x.self.xsk = x.self.xsk?.filter(s => s.name !== '질투방어'); } },
  },
  skills: {
    합심공격: { on_attack: x => { if (x.raw(x.self, 'ap') >= 1) x.fx.bonus += x.A.filter(u => u !== x.self && u.xsk?.some(s => s.name === '합심공격')).reduce((s, u) => s + x.st(u, 'ap'), 0); } },
    질투방어: { on_damaged: x => { const n = x.fx.hpDmg; if (n > 0) for (const u of x.A) if (u !== x.self && u.xsk?.some(s => s.name === '질투방어')) { x.hp([u], n); x.slay([u]); } } },
  },
});
full('06719', {
  atkSeal: atk1((x, o) => {
    if (!o) return;
    if (o.item) x.breakItem(o); else if (x.fx.kill !== true) { x.equip(o, 'I00740'); const h = handOf(x, x.foe, (d, h) => d.t === 'U' && !h.gear)[0]; x.self.spare = h ? h.k : null; }
  }),
  atkHit: x => { const k = x.self.spare; delete x.self.spare; if (k == null || !x.other || !x.live(x.other)) return; const h = hcards(x.foe).find(h => h.k === k); if (h) h.gear = 'I00740'; },
  shadow: [x => { const t = x.B.find(u => !u.item); if (!t) return false; x.status([t], '고갈', 2); }],
  statuses: { 고갈: { end: x => { if (!x.self.item) x.kill([x.self]); } } },
});
// 중급트랜지션: 상태가 발동할 때(소울코스트) 핸드 수에 따라 그 턴의 공격기술 결정(0~2·6장은 카드 고유의 처치 기술). 방어기술은 그대로
const transition = own => ({ 중급트랜지션: { on: x => { const n = hcards(x.me).length, name = n === 3 || n === 4 ? '흡혈공격' : n === 5 ? '석화공격' : null; if (name) x.grant([x.self], name, 'n_turns:2'); else x.grantOwn([x.self], own, true, 2); } } });
full('06799', {
  statuses: transition('무기의부름'),
  defPre: x => { if (x.other?.st?.length) x.fx.reduce += 2; },
  skills: { 무기의부름: { on_kill: x => {
    const it = x.me.grave.find(c => { const d = x.card(c); return d.t === 'I' && d.at === '금속' && (d.lv || 0) <= x.self.lv; });
    const others = x.A.filter(u => u !== x.self);
    if (it) x.regive(it, others); else if (others[0]) x.equip(others[0], 'I00078');
  } } },
});
full('06795', {
  statuses: transition('영혼탐색'),
  skills: { 영혼탐색: { on_kill: x => { for (const u of units(x.foe).filter(u => u !== x.other && u.lv >= x.self.lv)) x.morphTo(u, 'U02024'); } } },
  selfDie: x => x.status(units(x.foe).slice(0, 2), '중급망각', 2),
});
// 에카마엘
const isEc = d => d.race === '에카마엘';
const ecTick = x => { const n = x.me.back.filter(L => isEc(x.card(L))).length; if (n) x.add([x.self], n % 2 ? { ap: 1 } : { hp: 1 }); };
const discoverLand=x=>{
  const h=handUnit(x), d=h&&x.card(h), fromUp=h?x.handUp(h):0;
  if(x.self.noAbility)return;
  const reason=x.raw(x.self,'ap')<1?'ap':!h?'empty':fromUp<1?'upkeep':null;
  if(!reason)colorUp(x,h);
  if(x.me.i===0)x.S.log.push({e:'handFx',p:0,skill:'신천지발견',id:h?.id,reason,
    fromUp,toUp:reason?fromUp:fromUp-1,color:!d?.at||['무','없음'].includes(d.at)?'NCS':d.at});
};
full('06686', { atkSeal:discoverLand, turn_start:ecTick, on_summon:ecTick });
full('06843', {
  atkKill: x => {
    const h = handOf(x, x.me, d => d.t === 'U' && !isEc(d))[0]; if (h) h.raceOv = '에카마엘';
    const s = x.self.st?.find(s => s.name === '동일화'); if (s) { s.left += 2; s.total += 2; } else x.status([x.self], '동일화', 2);
  },
  statuses: { 동일화: { on: x => {
    const h = handOf(x, x.me, (d, h) => d.t === 'U' && (h.raceOv || d.race) === '에카마엘').length, f = x.A.filter(u => isEc(x.d(u))).length;
    x.add([x.self], { ap: h + f, hp: h });
  } } },
  turn_start: ecTick, on_summon: ecTick,
  passive: a => { const r = a.card(a.self).race; for (const t of a.field()) if (t !== a.self && a.card(t).race === r) a.add(AH(1), t); },
  shadow: [x => x.add(x.B, { ap: -1, dp: -1 })],
});
full('06898', {
  atkSeal: atk1(x => {
    const i = x.me.grave.findLastIndex(c => { const d = x.card(c); return d.t === 'U' && d.at === '암흑' && d.n !== '암흑광신도'; }); if (i < 0) return;
    const [c] = x.me.grave.splice(i, 1), n = Math.ceil((x.card(c).lv || 0) / 2);
    x.me.grave.push(made(x, 'U02273')); x.add([x.self], AH(n));
  }),
  defPre: x => { if (x.other && x.other.lv <= x.self.lv) x.fx.reduce += 1; },
  shadow: [x => { if (x.me.grave.filter(c => x.card(c).n === '암흑광신도').length < 2) return false; x.burn(x.me, d => d.n === '암흑광신도', 2); x.addT([x.self], AH(1), 'permanent'); }],
});
full('06900', {
  atkSeal: atk1((x, o) => { const t = units(x.foe).find(u => u !== o && !u.acted); if (t) x.add([t], { ap: -3, dp: -3 }); }),
  selfDie: x => ench(x, x.foe.i, 1, 'E00503', x.me.i),
  shadow: [x => { const t = units(x.foe).find(u => u.st?.length); if (!t) return false; t.st = []; }],
});
full('06901', {
  atkSeal: x => { const n = Math.min(3, x.coinN(x.self, 'hp')); if (n) x.add([x.self], { hp: n }); },
  selfDie: x => { for (const u of x.A.filter(u => u !== x.self && u.slot > x.self.slot && !u.acted && u.lv <= 2).slice(0, 2)) { const slot = u.slot, lv = u.lv, cost = costOfC(x, u.card), up = x.up(u); x.morphTo(u, 'U03597'); const n = x.me.field[slot]; if (n && n !== u) { Object.assign(n.base, { ap: 5, dp: 0, hp: 7 }); Object.assign(n.card, { lvOv: lv, lvPerm: true, costOv: cost }); n.lv = lv; n.upd = (n.upd || 0) + up - x.up(n); x.grant([n], '연합공격', 'permanent'); } } },   // 유지비도 원래 유닛 것(원작)
  shadow: [x => {
    const i = firstHand(x, x.me); if (i < 0) return false;
    const k = Math.ceil(x.me.back.filter(L => x.card(L).n.includes('숲')).length / 2) || 1;
    x.setHand(x.me, i, made(x, 'U00413', { gear: 'I00137', hset: { ap: k, hp: k } }));
    x.toColor(x.self);   // 유지비 1 → 유소울 1 (유지비 감소 포함)
  }],
});
full('06902', {
  passive: a => { for (const t of a.field()) if (t.kind !== 'M' && (t.atOv || a.card(t).at) === '금속') a.add({ ap: 2, hp: 2 }, t); },   // 황제의위엄(자신 포함)
  atkSeal: atk1(x => { x.fx.bonus += handOf(x, x.me, d => d.t === 'U' && d.at === '금속').length; }),
  shadow: [x => { const i = firstHand(x, x.me); if (i < 0) return false; const h = x.me.hand[i], d = x.card(h), lv = Math.max(1, lvOf(x, h)), k = h.costOv || d.cost || { a: {}, t: lv }, up = d.t === 'U' ? x.handUp(h) : Math.max(0, k.t - Object.values(k.a || {}).reduce((p, q) => p + q, 0)), c = x.cardAt('U03960', lv); Object.assign(c, { lvOv: lv, lvPerm: true, costOv: { a: { ...k.a }, t: k.t } }); x.setHandUp(c, d.t === 'L' ? 0 : up); x.setHand(x.me, i, c); }],   // 레벨과 소환 소울은 원래 카드 것 그대로(원작)
});
full('06903', {
  atkSeal: atk1((x, o) => { if (o) x.add([x.self], { hp: x.st(o, 'dp') }); }),
  on_summon: x => x.status([x.self], '중재', Infinity),
  statuses: { 중재: { on: x => { const k = x.self.kills || 0; if (!k) return; x.self.kills = 0; x.me.soul.a['대지'] = (x.me.soul.a['대지'] || 0) + 2 * k; x.me.soul.t += 2 * k; } } },
  shadow: [x => { if (x.me.lp < 2 || x.me.hand[0]) return false; x.me.lp -= 2; x.setHand(x.me, 0, made(x, 'M02351')); }],
});
full('06904', {
  atkSeal: atk1((x, o) => { if (o?.st?.length) x.set([o], { ap: 0, dp: 0, hp: 1 }); }),
  selfDie: x => { x.make('평화선언', 'next'); x.self.card.plain = true; },
  shadow: [x => { const t = [...x.B].sort((p, q) => x.st(q, 'ap') - x.st(p, 'ap'))[0]; if (!t) return false; x.set([t], { ap: 0 }); }],
});
full('06977', {
  atkSeal: atk1((x, o) => {
    if (!x.eq(x.self, '장비')) return;   // '장비' = 장비 능력 유닛(아이템 착용 아님)
    const beast = u => (x.d(u).eq || []).includes('야수') || x.d(u).race === '야수';
    const t = o && beast(o) ? o : units(x.foe).find(beast); if (!t || freeHand(x.me) < 0) return;
    const c = t.card, total = x.d(t).cost?.t || 0; x.foe.field[t.slot] = null; if (t.item) x.foe.grave.push(t.item);
    c.affOv = x.self.affOv || x.d(x.self).aff; c.costOv = { a: {}, t: total }; x.addHand(x.me, c);
  }),
  selfDie: x => { const h = x.me.hand[0]; if (!h || x.card(h).t !== 'U') return; h.gear = lvOf(x, h) <= 3 ? 'I00814' : 'I00598'; },
  on_summon: x => x.status([x.self], '열사', 2),
});

// 트레져헌팅 · 디토네이트
const HUNT = ['U02950', 'U02786', 'U06020', 'U04112', 'U03652'];
const DISPEL = { 암흑: '매직블랙홀', 불: '파이어플래쉬', 물: '스펠카운터', 숲: '이그조스트리', 금속: '성직자암살', 대지: '회오리장막', 빛: '천계의심판' };
const hunt = x => x.status([x.self], '트레져헌팅', 2);
const huntSt = { 트레져헌팅: { end: x => place(x, made(x, randOf(x, HUNT)), 'last') } };
const detonate = x => x.addOwn([x.self], '디토네이트');
const detSk = { on_destroy: x => { const h = x.me.hand[0]; if (!h) return; const n = DISPEL[x.card(h).at]; if (n) x.setHand(x.me, 0, made(x, byName(x, n, 'M')[0])); } };
const sealAll = x => { for (const u of units(x.foe)) u.sealed = u.sealed || 'turn'; };
full('07326', {
  atkSeal: atk1((x, o) => {
    if (!o) return;
    if ((o.kills || 0) >= 3) { const i = firstHand(x, x.foe, d => d.t !== 'L'); if (i >= 0) x.setHand(x.foe, i, made(x, 'M00191')); }
    else x.fx.bonus += (o.kills || 0) + 1;
  }),
  ab: { sh: [{ n: '트레져헌팅', kind: '오라', c: { b: 0, o: 2 }, inc: null, once: false, nr: false, rows: [] }] },
  shadow: [hunt], statuses: huntSt,
});
full('07329', {
  on_summon: sealAll, shadow: [hunt, detonate], statuses: huntSt, skills: { 디토네이트: detSk },
  atkKill: x => {
    const t = actAllies(x).find(u => u.slot > x.self.slot);
    if (t) x.coinTurn([t], c => (c ? { ...c, n: Math.max(0, Math.min(5, c.n + (c.op === '-' ? -2 : 2))) } : c));
    const h = handUnit(x); if (!h) return;
    const coin = x.handCoin(h), n = {}; for (const k of STATS) if (coin[k]) n[k] = { ...coin[k], n: Math.max(0, Math.min(5, coin[k].n + (coin[k].op === '-' ? -1 : 1))) };
    h.hcoin = n; h.handTurn = true;
  },
});
full('07331', {
  on_summon: sealAll, shadow: [hunt, detonate], statuses: huntSt, skills: { 디토네이트: detSk },
  atkSeal: atk1((x, o) => {
    const f = x.self.flips; if (!o || !f?.length || !f.every(Boolean)) return;
    x.kill([o]); x.addT([x.self], AH(1), 'permanent'); x.grant([x.self], '용맹공격');
  }),
});

// 패황
reg('07334', {
  skipRow: () => true, drop: NOROWS.drop,
  atkSeal: x => { const n = pawangName(x); if (x.raw(x.self, 'ap') < 1 || !n) return; x.afterAttack(() => { if (!x.live(x.self) || x.self.item) return;   // 이미 아이템이 있으면 그대로(원작)
    const k = PAWANG_LATE[n];
    x.equip(x.self, x.idOf(n, 'I')); if (k && x.self.item) x.add([x.self], { [k]: -1 }); }); },   // 낀 그 턴에는 이 네 가지만 상성 보너스가 없음(원작)
  on_summon: x => x.status(x.A.filter(u => u !== x.self && u.card.id !== 'U07334'), '패황의위엄', Infinity),
  statuses: { 패황의위엄: { on: x => { if ((x.d(x.self).dp || 0) < 60) x.add([x.self], all(1)); } } },
});
const stripSym = (x, L) => x.symOp(L, 'remove_symbol', 'symbol=▼,★,▲', 'permanent');
full('07353', {
  atkKill: x => { if (x.self.item) x.breakItem(x.self); x.equip(x.self, 'I00576'); },
  // 지니스의옷의 '지니스화'(그림 바꾸기) 행 때문에 카드 자신의 공격 시점 코드는 안 돌므로 공격 직전에 실행
  preAttack: x => { if (x.self.item?.id === 'I00576' && !x.self.gsk?.atk && x.other && x.raw(x.self, 'ap') >= 1) stripSym(x, [x.other]); },
  defPre: x => { if (x.other && x.other.lv <= x.self.lv) x.fx.reduce += 1; },
});
full('07565', {
  atkSeal: x => {
    const P = x.foe, p = firstHand(x, P, d => d.n === '판도라의상자');
    if (p >= 0) return void toGrave(P, p);
    const i = firstHand(x, P, (d, h) => lvOf(x, h) <= hcards(x.me).length); if (i >= 0) x.setHand(P, i, made(x, 'I00641'));
  },
  on_summon: x => { const i = x.me.grave.findLastIndex(c => (x.card(c).dp || 0) < 50); if (i < 0 || freeHand(x.me) < 0) return; const [c] = x.me.grave.splice(i, 1); x.addHand(x.me, c); },
  shadow: [x => x.status([x.self], '강림', 3)],
  statuses: { 강림: { end: x => { x.addT([x.self], all(1), 'permanent'); x.addOwn([x.self], '화신의권능'); } } },
  skills: { 화신의권능: { on_destroy: x => { const id = randOf(x, ['M03465', 'I01555']); x.addHand(x.me, made(x, id)); } } },
});
full('07706', {
  atkKill: x => { const t = nextFoe(x, x.other); if (t) x.status([t], '북해의저주', 3); },
  selfDie: x => {
    const n = x.me.back.filter(L => x.card(L).n === '바닷속풍경').length;
    if (!place(x, made(x, 'U07233', n ? { hadd: { ap: n, hp: n } } : {}), 'last')) return;   // 자리가 없으면 지형도 그대로(원작)
    const i = x.me.back.findIndex(L => x.card(L).n === '바닷속풍경'); if (i >= 0) x.me.deck.unshift(...x.me.back.splice(i, 1));
  },
  shadow: [x => delayed(x, x.self, '북해의바람', 2, 'U07706')],
  statuses: {
    북해의저주: { on: x => { const s = x.state, left = s.total === Infinity ? 7 : s.left + 1, n = Math.abs(4 - left); if (n) { x.add([x.self], { ap: -n, hp: -n }); x.slay([x.self]); } }, end: x => x.vanish([x.self]) },
    북해의바람: { end: x => place(x, made(x, randOf(x, byName(x, '북해의지배자')))) },
  },
});
full('07708', {
  atkKill: x => { const t = actAllies(x).find(u => u.slot > x.self.slot && !x.has(u, '중급강화')); if (!t) return; x.symOp([t], 'remove_symbol', 'symbol=▼,★', 'permanent'); x.status([t], '중급강화', 2); },
  selfDie: x => { const t = actAllies(x).find(u => x.d(u).at === '금속' && u.slot > x.self.slot); if (t) x.equip(t, 'I00924'); },
  shadow: [x => delayed(x, x.self, '생명의힘', 2, 'U07708')],
  statuses: { 생명의힘: { end: x => { x.equip(x.self, 'I00909'); ench(x, x.me.i, 1, 'E00269', x.me.i); } } },
});
full('07709', {
  skipSyn: undefined,
  atkSeal: x => { const o = tgt(x); if (o && x.raw(x.self, 'ap') <= 0) x.kill([o]); },
  defPre: x => { if (x.other && x.raw(x.other, 'ap') >= 5) { const old = new Set(x.self.mods); x.add([x.self], AH(1)); for (const m of x.self.mods) if (!old.has(m)) m.until = 'perm'; } },
  shadow: [x => delayed(x, x.self, '계승의식', 2, 'U07709')],
  statuses: { 계승의식: { end: x => { const u = born(x, '코론', 'empty'); if (u) x.status([u], '응축', 1); } } },
});
full('07710', {
  atkSeal: atk1(x => { x.add(units(x.foe), { dp: -1 }); handTurn(x, x.foe, d => d.t === 'U', { dp: -1 }); }),
  defPre: x => { x.self.gave = x.turn; x.add(x.A.filter(u => u !== x.self), AH(2)); },
  selfDie: x => { if (x.self.gave !== x.turn) x.add(x.A.filter(u => u !== x.self), AH(2)); handTurn(x, x.me, d => d.t === 'U', AH(2)); },
  ab: { sh: [{ n: '매직쉴드', kind: '오라', c: { b: 2, o: 0 }, inc: null, once: false, nr: false, rows: [] }] },
  shadow: [x => {
    const F = x.foe.field, m = F.findIndex(u => u?.kind === 'M'), u = F.findIndex(u => u?.kind === 'U'); if (m < 0 || u < 0) return false;
    [F[m], F[u]] = [F[u], F[m]]; F[m].slot = m; F[u].slot = u; x.add([x.self], AH(-1)); dropShadows(x, x.self);
  }],
});
full('07811', {
  atkSeal: atk1((x, o) => {
    const n = u => (u?.flips || []).filter(Boolean).length; if (!o || n(x.self) !== n(o)) return;
    x.stun(o); takeOver(x.foe, o, x.me);
  }),
  skipSyn: undefined,
});

// 근원의지혜 · 슬픈자의영광: 섀도우 전의상실 / 의문공격부여
const despair = x => { const t = units(x.foe).find(u => STATS.some(k => x.symOf(u, k) === '▲')); if (!t) return false; x.symOp([t], 'remove_symbol', 'symbol=▲', 'permanent'); };
const doubt = x => { const t = units(x.foe).at(-1); if (!t) return false; x.grantOwn([t], '의문공격', true, 1); };
const doubtSk = { 의문공격: { on_attack_seal: x => { if (freeHand(x.me) >= 0 && x.st(x.self, 'ap') % 2 === (x.turn % 10) % 2) x.toHand([x.self]); } } };
full('07976', { shadow: [despair, doubt], skills: doubtSk });
const wisdom = x => {
    const t = x.A.find(u => u !== x.self && !u.acted); if (!t) return;   // 자신 뒤가 아니라 맨 앞에서부터 행동가능한 첫 유닛
    const all = x.self.mods, M0 = x.S.mods0; if (M0 && x.S.midHit?.u === x.self && /^(관통공격|노화공격)(\/|$)/.test(x.skill(x.other) || '')) x.self.mods = all.filter(m => M0.has(m) || m.src === 'st');   // 관통공격·노화공격이 바꾼 수치는 복사되지 않음(원작)
    const stats = Object.fromEntries(STATS.map(k => [k, x.raw(x.self, k)])), slot = t.slot;
    const same = t.card.id === x.self.card.id; x.cloneOn(t, x.self); const n = x.me.field[slot]; x.self.mods = all; if (!n || n === t && !same) return;   // 자신을 상태·아이템까지 복사(원작)
    const diff = Object.fromEntries(STATS.filter(k => x.raw(n, k) !== stats[k]).map(k => [k, stats[k]])); if (Object.keys(diff).length) x.set([n], diff); plainPerm(x, x.self); if (x.self.gsk) { x.self.gsk.add = true; x.self.gsk.solo = false; } plainPerm(x, n); if (n.gsk) n.gsk.solo = true;   // 방어기술은 처음 유닛에 그대로 남음(원작)
  };
MID.근원의지혜 = k => {
  const x = k.x, me = x.self, F0 = x.me.field.slice(), st0 = new Set(me.st || []), m0 = new Set(me.mods), dd = me.dpDmg; if (/^관통공격/.test(x.skill(x.other) || '')) me.dpDmg = 0;
  wisdom(x); me.dpDmg = dd;
  const n = x.me.field.find((u, i) => u && u !== F0[i] && u.card.id === me.card.id) || x.me.field.find(u => u && u !== me && u.card.id === me.card.id); if (!n) return;
  (k.fx.tail ||= []).push(() => {   // 공격이 끝나며 붙은 상태도 새로 생긴 쪽에 함께 붙음(원작)
    const add = (me.st || []).filter(s => !st0.has(s) && !(n.st || []).some(t => t.name === s.name)); if (!add.length || !x.live(n)) return;
    n.st = [...(n.st || []), ...add.map(s => ({ ...s }))]; for (const m of me.mods) if (!m0.has(m) && m.src === 'st') n.mods.push({ ...m });
  });
};   // 공격기술 계산이 끝난 뒤의 자신을 복사(원작)
full('07980', {
  shadow: [despair, doubt], skills: doubtSk,
  defPre: x => { x.me.nextSoul.t += 1; },
  selfDie: x => { for (const id of ['U02108', 'U05379']) place(x, made(x, id)); const i = firstHand(x, x.me, d => d.t !== 'L'); if (i >= 0) x.setHand(x.me, i, made(x, 'L00038')); },
});
const lighten = x => { const h = x.me.hand[0]; if (h && x.card(h).t === 'U') colorUp(x, h); };
full('08090', {
  selfDie: x => { const h = x.me.hand[0]; if (!h || x.card(h).t !== 'U') return; const i = 0, at = x.me.field.findLastIndex(Boolean) + 1; if (x.summonIn(x.me, h, at, { stun: true })) x.me.hand[i] = null; },
  on_summon: x => x.status([x.self], '경량화', 4), statuses: { 경량화: { on: lighten } },
});
full('08125', { atkHit: atk1((x, o) => { if (o && x.live(o)) x.symOp([o], 'flip_symbol', 'dp=반대 기호'); }) });
const silent = { on_destroy: x => { for (let i = 0; i < x.foe.hand.length; i++) { const h = x.foe.hand[i]; if (h && 'ME'.includes(x.card(h).t)) toGrave(x.foe, i); } } };
full('08149', {
  atkSeal: x => { x.fx.noCounter = true; const o = tgt(x); if (!o) return; x.grant([o], PLAIN); x.fx.bonus += Math.abs(x.st(o, 'dp')); },
  selfDie: x => {
    toGrave(x.me, firstHand(x, x.me));
    const k = x.killer || x.other; if (k) x.kill([k]);
    const t = units(x.foe).find(u => u !== k); if (t) x.kill([t]);
    for (let n = 0, i = 0; i < x.foe.hand.length && n < 2; i++) { const h = x.foe.hand[i]; if (h && x.card(h).t === 'U') { toGrave(x.foe, i); n++; } }
  },
  on_summon: x => { const k = maxProd(x); if (!k) return; colorSelf(x); const c = x.self.card; c.costOv = { a: { [k]: 1 }, t: costOfC(x, c).t }; },   // NCS1 → 그 속성 유소울 1
  shadow: [
    x => { const t = units(x.foe).find(u => (x.d(u).dp || 0) >= 100 && !x.has(u, '중급망각')); if (!t) return false; x.status([t], '중급망각', 2); },
    x => { x.addOwn([x.self], '사일런트'); x.self.lv += 4; x.self.upNcs = true; x.addT([x.self], AH(4), 'permanent'); dropShadows(x, x.self); },
  ],
  skills: { 사일런트: silent },
});
full('08258', {
  atkKill: x => { const i = x.foe.back.findIndex(L => x.card(L).n.includes('매직랜드')); if (i >= 0) x.dropLands(x.foe, L => x.card(L).n.includes('매직랜드'), 1); else x.me.nextSoul.t += 1; },
  defPre: x => { const o = x.other; if (o && o.lv < x.self.lv) { o.sealed = 'perm'; o.noAbility = true; } },
  on_summon: x => {
    colorSelf(x); x.status([x.self], '체인징컬러', 1);
    if (!x.fromHand) return;
    const h = x.me.hand[0]; if (!h || x.card(h).t !== 'U' || lvOf(x, h) > upkeepNow(x, x.self) || firstFree(x.me) < 0) return;
    if (place(x, h)) x.me.hand[0] = null;
  },
  statuses: { 체인징컬러: { on: colorSelf, end: colorSelf } },
});
const CHILD = { 암흑: 'U08330', 불: 'U08331', 물: 'U08332', 숲: 'U08333', 금속: 'U08334', 대지: 'U08335', 빛: 'U08336' };
full('08342', {
  atkSeal: atk1((x, o) => { if (!o) return; x.symOp([o], 'remove_symbol', 'symbol=▼,★,▲;filter=AP', 'permanent'); x.set([o], { ap: 0 }); }),
  selfDie: x => {
    const L = handOf(x, x.foe); if (!L.length) return; const h = L.reduce((a, b) => (lvOf(x, b) > lvOf(x, a) ? b : a)), id = CHILD[x.card(h).at];
    if (id) turnInto(h, id);
  },
  on_summon: x => {
    if (!x.fromHand) return; const L = units(x.foe); if (!L.length) return; const top = Math.max(...L.map(u => u.lv));
    for (const u of L.filter(u => u.lv === top)) {
      const n = (skillName(x, u) !== PLAIN ? skillName(x, u).split('/').length : 0) + x.shadowsOf(u).length;
      plainPerm(x, u); u.noDef = true; u.shGone = [0, 1, 2, 3]; if (n) x.addT([u], AH(-n), 'permanent');
    }
  },
  shadow: [x => { if (raceAff()(x) === false) return false; x.add([x.self], AH(1)); }],
});
full('08351', {
  atkHit: atk1(x => { if (x.fx.hpDmg > 0) x.fx.noCounter = true; }),
  defPre: x => { if (x.other?.st?.length) x.fx.reduce += 2; },
  on_summon: x => {
    if (!x.fromHand) return; const n = { ap: 0, dp: 0, hp: 0 };
    for (const h of hcards(x.foe)) { const t = x.card(h).t; n[t === 'L' || t === 'M' ? 'ap' : t === 'I' ? 'dp' : 'hp']++; }
    x.addT([x.self], n, 'permanent');
  },
});
full('08454', {
  atkSeal: x => {
    const o = tgt(x); if (o && !x.symOf(o, 'ap')) x.symOp([o], 'set_symbol', 'ap=▼' + x.st(o, 'ap'), 'permanent');
    const mine = x.d(x.self).n, h = handOf(x, x.foe, d => d.t === 'M' && d.n !== mine)[0]; if (h) x.self.nameOv = x.card(h).n;
  },
  selfDie: x => { for (const u of units(x.foe)) { if (x.symOf(u, 'ap')) { x.symOp([u], 'remove_symbol', 'symbol=▼,★,▲;filter=AP', 'permanent'); x.addT([u], { ap: -x.st(u, 'ap') }, 'permanent'); } else x.set([u], { ap: 0 }); } },
});
// 손오공
full('08469', {
  on_summon: x => { if (!x.self.card.clone) delayed(x, x.self, '신모공', 1, 'U08469'); },
  statuses: { 신모공: { on: x => { const n = x.self.kills || 0; x.self.kills = 0; for (let i = 0; i < n && firstFree(x.me) >= 0; i++) place(x, made(x, 'U08469', { clone: true, noShadow: true, hset: { ap: 3, dp: 0, hp: 2 }, lvOv: 1, lvPerm: true, costOv: { a: {}, t: 1 } })); } } },
  atkSeal: atk1(x => { const s = skillName(x, x.self); x.fx.bonus += x.A.filter(u => u !== x.self && skillName(x, u) === s).length; }),
  selfDie: x => { const t = x.A.find(u => u !== x.self && u.slot > x.self.slot); if (t) x.coin([t], 1); },
  shadow: [x => {
    const i = firstHand(x, x.me); if (i < 0) return false; toGrave(x.me, i);
    const L = x.me.grave.filter(c => x.card(c).n === '손오공'); if (!L.length) return;
    const c = L.reduce((a, b) => (lvOf(x, b) > lvOf(x, a) ? b : a)); x.me.grave.splice(x.me.grave.indexOf(c), 1); x.addHand(x.me, c);
  }],
  skipSyn: undefined,
});
full('08506', {
  on_summon: x => delayed(x, x.self, '탐식의시간', 3, 'U08506'),
  statuses: { 탐식의시간: { on: x => { const it = x.self.item; if (!it) return; const n = Math.floor(x.len({ card: it }) / 2); x.breakItem(x.self); x.ungrave(it); if (n) x.add([x.self], AH(n)); } } },
  atkSeal: x => {
    const k = x.me.grave.filter(c => x.card(c).t === 'I').length; x.me.grave = x.me.grave.filter(c => x.card(c).t !== 'I');
    // 이미 낀 아이템은 부수지 않음(원작)
    if (!x.self.item) x.equipNow(x.self, 'I01727', { plus: k ? { ap: k, hp: k } : undefined });   // 이미 아이템이 있으면 그대로   // 방어력은 안 오름(원작)
  },
  defPre: x => { if (x.self.item) x.fx.reduce += 1; },
  shadow: [x => { x.addHand(x.me, made(x, 'I01727')); x.me.grave.push(made(x, 'I01727')); }],
});
full('08525', {
  atkSeal: atk1(x => { const n = x.neutral(x.self) - (x.self.card.ncsUp || 0); if (n > 0) x.add([x.self], { ap: n }); }),
  atkKill: x => { const c = x.self.card; if (x.neutral(x.self) > (c.ncsUp || 0)) { c.ncsUp = (c.ncsUp || 0) + 1; if (x.up(x.self) > 0) { x.self.upd = (x.self.upd || 0) - 1; x.self.upNcs = true; } } },   // 무속성: 유지비 1 → NCS(레벨 그대로, 원작)
  on_summon: x => { if (x.fromHand) x.status([x.self], '대력왕', 3); },
  statuses: { 대력왕: { on: x => {
    const t = x.A.filter(u => u !== x.self && upkeepNow(x, u) > 0).sort((p, q) => upkeepNow(x, p) - upkeepNow(x, q))[0]; if (!t) return;
    const n = upkeepNow(x, t); t.upd = (t.upd || 0) - n; x.self.upd = (x.self.upd || 0) + n;
  } } },
  skipSyn: undefined,
});
full('08562', {
  atkKill: x => {
    if (hcards(x.foe).some(h => x.card(h).n === '잭오랜턴')) return;
    const L = handOf(x, x.foe, d => d.t === 'M'); if (L.length) turnInto(L.reduce((a, b) => (lvOf(x, b) > lvOf(x, a) ? b : a)), 'I01729');
  },
  selfDie: x => { const L = handOf(x, x.me, d => d.t === 'U'); if (!L.length) return; const h = L.reduce((a, b) => (lvOf(x, b) < lvOf(x, a) ? b : a)); h.gear = 'I01729'; h.gearPlus = { ap: (x.self.kills || 0) + 1 }; },
});
const lordCall = (x, lv) => {
  if (x.me.grave.length < 4) return; x.me.grave.splice(-4, 4);
  const u = born(x, lv % 2 ? '암흑광신도' : '다크템플러', 'next'); if (u) x.equip(u, 'I00334');
};
full('08565', {
  atkKill: x => lordCall(x, x.other?.lv || 0),
  defPre: x => { if (x.other && x.other.lv <= x.self.lv) x.fx.reduce += 1; },
  shadow: [x => { for (const n of ['마왕의부름', '부활의의지']) { x.addOwn([x.self], n); const s = x.self.xsk?.find(s => s.name === n); if (s) s.turn = true; } x.equip(x.self, 'I00334'); }],
  skills: {
    마왕의부름: { on_attack: x => lordCall(x, x.other?.lv || 0) },
    부활의의지: { on_destroy: x => { for (const n of ['암흑광신도', '다크템플러']) { const i = x.me.grave.findLastIndex(c => x.card(c).n === n); if (i < 0 || firstFree(x.me) < 0) continue; const [c] = x.me.grave.splice(i, 1); place(x, c); } } },
  },
});
full('08602', {
  atkSeal: x => {   // 맞는 유닛의 방어기술 가운데 먼저 도는 것들은 이번 공격에는 나감(원작)
    const o = x.other; let n = 0;
    for (const u of units(x.foe)) { if (u.noDef || !defSk(x, u)) continue;
      if (u === o) { if (/^U08(199|20[0-5])$/.test(u.card.id)) continue;   // 한 번 쓰면 사라지는 방어기술: 이미 쓴 것으로 셈
        if (/(기선제압|켄드헬스다운|시공의단절|신념의관철|지옥의권세|프레셔|더블디펜스|유혹의목소리|끝없는단련|소울방어|개량종)$/.test(x.skill(u))) { n++; x.fx.last = () => { u.noDef = true; }; continue; } }
      u.noDef = true; n++; }
    if (n) x.add([x.self], AH(n));
  },
  selfDie: x => { const n = units(x.foe).filter(u => (u.noDef || !defSk(x, u)) && !(u === x.killer && /^(U06280|U07336|U08206)$/.test(u.card.id))).length;   /* 이번 공격으로 방어기술까지 얻는 유닛은 빠짐(원작) */ if (n) x.add(x.A.filter(u => u !== x.self), { hp: n }); },
  shadow: [x => (x.A[0] ? x.add([x.A[0]], { ap: 1 }) : false), x => (x.A[0] ? x.add([x.A[0]], { ap: 4 }) : false)],
});
full('08608', {
  atkSeal: x => { x.me.grave.push(made(x, 'I01738'), made(x, 'I01739')); x.fx.bonus += x.me.grave.filter(c => ['흑기사의검', '흑기사의전마'].includes(x.card(c).n)).length; },
  selfDie: x => {
    if (x.me.grave.some(c => c.id === 'I01738')) for (const u of x.A.filter(u => u !== x.self)) x.equip(u, 'I01738');
    if (x.me.grave.some(c => c.id === 'I01739')) for (const h of handOf(x, x.me, d => d.t === 'U')) h.gear = 'I01739';
  },
  on_summon: x => delayed(x, x.self, '흑기사의출현', 3, 'U08608'),
  statuses: { 흑기사의출현: {
    on: x => { const s = x.state, id = s.left === 2 ? 'I01739' : s.left === 1 ? 'I01738' : null; if (!id) return; if (x.self.item) x.breakItem(x.self); x.equip(x.self, id); },
    end: x => { const n = x.burn(x.me, d => d.n === '흑기사의검' || d.n === '흑기사의전마', 99); if (n) x.addT([x.self], AH(n), 'permanent'); },
  } },
});
// 방어강탈
const rob = atk1((x, o) => {
  if (!o) return; const rows = defRows(x, o); if (!rows.length) return;
  x.self.gsk = { name: skillName(x, o), rows: [...(x.self.gsk?.rows || []), ...rows], atk: false, left: Infinity, src: null }; o.noDef = true;
});
full('08641', { atkSeal: rob });
full('08640', {
  atkSeal: x => {
    const o = tgt(x);
    if (x.attacking()) { if (!o) return; const before = x.st(o, 'ap'); x.symOp([o], 'set_symbol', 'ap=▼2'); x.fx.bonus += Math.ceil(Math.max(0, before - x.st(o, 'ap')) / 2); }
    else { const t = units(x.foe).find(u => u !== o); if (t) x.set([t], { ap: x.part(t, 'ap', 2, Math.ceil) }); }
  },
  selfDie: x => {
    const k = x.killer || x.other;
    if (k) { const hset = Object.fromEntries(STATS.map(s => [s, x.raw(k, s)])); const c = made(x, 'U08641', { hset }); if (!place(x, c, 'last')) return;   /* 필드가 꽉 차면 핸드 레벨도 안 줄어듦(원작) */ { const u = x.me.field.find(u => u?.card === c); if (u) x.status([u], '아리스콜', 3); } }
    for (const h of hcards(x.me)) { const lv = lvOf(x, h); if (lv > 2) { const c = x.cardAt(h.id, lv - 1); Object.assign(h, { lvOv: lv - 1, costOv: c.costOv }); } }
  },
  statuses: { 아리스콜: { end: x => { const u = x.self, hset = Object.fromEntries(STATS.map(s => [s, x.raw(u, s)])), i = u.slot; x.vanish([u]); x.summonIn(x.me, made(x, 'U08640', { hset }), i); } } },
});
full('08632', { on_summon: x => {
  const mine = [...x.me.field.filter(u => u?.kind === 'M').map(u => u.card), ...hcards(x.me)];
  if (mine.some(c => dispelMagic.has(c.id))) return;
  const c = [...x.foe.field.filter(u => u?.kind === 'M').map(u => u.card), ...hcards(x.foe)].find(c => dispelMagic.has(c.id));
  if (c) c.costAdd = (c.costAdd || 0) + 3;
} });
full('08671', { selfDie: x => { const i = firstHand(x, x.me); if (i >= 0) x.setHand(x.me, i, made(x, 'M03369', { tmOv: '공방' })); } });
// 엔쉬너
const control = x => {
  const h = hcards(x.me).find(h => x.card(h).t !== 'L');
  const p = x.me.i, skill = '컨트롤카드';
  if (!h) { x.S.log.push({ e:'controlSkip', p, skill, reason:'empty' }); return; }
  const base = costOfC(x, h), fromCost = base.t + (h.costAdd || 0);
  const reason = x.raw(x.self, 'ap') < 1 ? 'ap' : fromCost <= 2 ? 'floor' : null;
  if (reason) {
    x.S.log.push({ e:'controlSkip', p, skill, id:h.id, reason, toCost:fromCost });
    return;
  }
  // 컨트롤카드의 소환 소울 감소는 해당 카드 인스턴스에 계속 남는다.
  const fromLv = lvOf(x,h);
  if (!permanentHandSoulChange(h,x.card(h),{min:2})) return;
  x.S.log.push({ e:'handFx', p, skill, id:h.id, op:'modify_level', fromLv, toLv:h.lvOv, fromCost, toCost:h.costOv.t });
};
const sacrifice = x => { const k = x.killer || x.other; if (!k || !x.live(k) || k.lv <= x.self.lv || !x.me.back.length) return; x.land(x.me); x.kill([k]); };
const evolve = x => x.status([x.self], '차원의진화', 3);
const evolveSt = { end: x => { x.self.upd = (x.self.upd || 0) + 1; x.addT([x.self], AH(2), 'permanent'); x.addOwn([x.self], '새크리파이스'); } };
full('07377', {
  atkSeal: control, shadow: [evolve], skills: { 새크리파이스: { on_destroy: sacrifice } },
  on_summon: x => { colorSelf(x); x.status([x.self], '체인징컬러', 1); },
  statuses: { 차원의진화: evolveSt, 체인징컬러: { on: colorSelf, end: colorSelf } },
});
full('08673', {
  atkSeal: control, shadow: [evolve], skills: { 새크리파이스: { on_destroy: sacrifice } },
  statuses: { 차원의진화: evolveSt },
  on_summon: x => { for (let n = 0; n < 2 && freeHand(x.me) >= 0 && x.me.deck.length; n++) x.addHand(x.me, x.me.deck.shift()); },
});
// 3338 · 3795
full('03338', { atkSeal: atk1(x => {
  const h = handOf(x, x.foe, (d, h) => d.t === 'U' && !h.hst?.length)[0]; if (!h) return;
  const pool = ['하급중독', '하급블라인드', '하급분노', '하급저주', '하급강화', '하급스트랭스', '하급석화', '하급빙결', '질식', '휴식', '표적', '코인증여'];
  h.hst = []; for (let i = 0; i < 3; i++) h.hst.push({ name: pool.splice(x.S.rng.int(pool.length), 1)[0], turns: 3, src: null });
}) });
const heroineAura = x => { if (!x.live(x.self)) return; const L = x.A.filter(u => u !== x.self && u.lv < x.self.lv); if (L.length) x.status(L, '히어로', 1); };
full('03795', {
  atkSeal: atk1((x, o) => { if (o && x.eq(o, '장비')) x.set([o], { ap: 0, dp: 0 }); }),
  on_summon: heroineAura, turn_start: heroineAura, statuses: { 히어로: heroState },
});
// 상성
full('03186', { preAttack: x => { if (x.A.some(u => x.d(u).n === '크루세이더')) x.addOwn([x.self], '순화공격'); else if (x.self.xsk) x.self.xsk = x.self.xsk.filter(s => s.name !== '순화공격'); },
  skills: { 순화공격: { on_attack_post: x => { const o = x.other; if (x.raw(x.self, 'ap') >= 1 && o && x.live(o) && x.raw(o, 'ap') >= 5) x.set([o], { ap: 0, dp: 0 }); } } } });
full('03273', { onDeck: (card, rng, data, cards) => { const L = Object.keys(cards).filter(k => cards[k].t === 'U' && cards[k].lv === 1 && k !== 'U03273'); card.id = L[rng.int(L.length)]; } });
full('08204', {
  defPre: x => {
    x.self.noDef = true; const i = x.foe.hand.findIndex(Boolean); if (i < 0) return;   // 핸드가 비어도 방어기술은 없어짐(원작)
    const name = x.card(toGrave(x.foe, i)).n.replace(/\s/g, '');
    if (name.length % 2) { const L = [...x.foe.back].sort((p, q) => (x.card(q).lp ?? 1) - (x.card(p).lp ?? 1))[0]; if (L) x.dropLands(x.foe, c => c === L, 1); }
    else { const L = x.me.back[0]; if (L) { const p = x.prod(L), a = { ...p.a }, at = Object.keys(a)[0]; if (at) a[at] += 1; x.setProd(L, a, p.t + 1); } }
  },
  on_summon: x => {
    if (!x.fromHand) return;
    const c = costOfC(x, x.self.card), take = lv => { const i = x.me.grave.findLastIndex(g => x.card(g).t === 'U' && lvOf(x, g) === lv); return i < 0 ? null : x.me.grave.splice(i, 1)[0]; };
    if (firstFree(x.me) >= 0) { const g = take(colored(c)); if (g) place(x, g); }
    if (freeHand(x.me) >= 0) { const g = take(upkeepNow(x, x.self)); if (g) x.addHand(x.me, g); }
  },
});
// 에라이트나: 미스틱더스트 · 팜므파탈 · 페로몬(추종자)
const isFollower = u => u.gsk?.name === '추종자';
full('07707', {
  atkSeal: atk1(x => {
    const i = x.me.grave.findLastIndex(c => x.card(c).t === 'I' && x.card(c).at === '숲');
    if (i >= 0 && !x.self.item) {
      const c = x.me.grave[i]; x.afterAttack(() => { if (!x.live(x.self)) return; x.equip(x.self, c.id);
        if (x.self.item) { x.self.item.noSkill = true; x.ungrave(c); } }); return;
    }
    x.add([x.self], AH(1)); const t = actAllies(x).find(u => u.slot > x.self.slot); if (t) x.add([t], AH(2));
  }),
  selfDie: x => { const t = units(x.foe).find(isFollower); if (!t) return; t.st = []; delayed(x, t, '속박', 2, null); x.stun(t); x.toBack([t]); },
  shadow: [x => { if (units(x.foe).some(isFollower)) return false; const t = units(x.foe).find(u => u.lv >= 2); if (!t) return false; x.grantOwn([t], '추종자', true, 1); }],
  skills: { 추종자: { on_attack_seal: x => { if (x.other && x.d(x.other).aff === '로드') x.set([x.self], { ap: 0, dp: 0 }); } } },
});

// ======================= 레벨시너지 (계정 레벨 최고 = 71 이상: AP/HP -1, 12-23 사용자) =======================
// 2차 강화는 카드의 turn_start 소울 행을 secondBoost가 처리한다.
reg('07272 07273 07274 07275 07276 07277 07278', {
  skipRow: r => r[0] === 'on_status_start',
  on_summon: x => x.status([x.self], '레벨시너지', Infinity),
  statuses: { 레벨시너지: { on: x => {
    const u = x.self; u.forbidden = !x.pureSoul(u.atOv || x.d(u).at);
    if (u.forbidden) { u.card.noEnh = true; x.grant([u], '일반공격', 'permanent'); if (u.gsk) u.gsk.forbid = true; }
    else if (u.gsk?.forbid) u.gsk = null;
    if (!u.lvSyn) { u.lvSyn = true; x.addT([u], { ap: -1, hp: -1 }, 'permanent'); }
  } } },
});
