import { AFTER_DEF } from './effects.js';
import { CUSTOM } from './custom.js';
import { ATK } from './skills_o.js';
import { cardNum, atkSk, defSk } from './custom_o2.js';
import { stN } from './stn.js';
import { addTurnSkill } from './shadow_helpers.js';
// P2 점검(12-23): 점검 목록에 없던 카드 중 빠져 있던 효과. custom_v2.js 형식. x = effects.js customApi 도우미
import { gradeOf } from './custom_gr2.js';
const M = {};
const KS = ['ap', 'dp', 'hp'];
const HC = P => P.hand.filter(Boolean);
const cd = (x, c) => x.card(c);
const all = n => ({ ap: n, dp: n, hp: n });
const born = (x, f) => { const old = new Set(x.me.field); f(); return x.me.field.filter(u => u && !old.has(u) && u.kind === 'U'); };
const unsym = (x, L, syms) => { for (const u of L) for (const k of KS) if (syms.includes(x.symOf(u, k))) { u.mods = u.mods.filter(m => !(m.s === 'sym:' + k && syms.includes(m.sym))); u.mods.push({ s: 'symrm:' + k, syms, until: 'perm' }); } };

// ---------- 마법 ----------
// 슬라임빙의: '에피소드 슬라임' = 이름이 슬라임인 유닛으로 봄(추정). 코인 변경은 그 턴만
M.M00306 = x => { if (!x.A.some(u => u.card.id === 'U00019')) return; x.coinTurn(x.B, () => ({ op: 'x', per: 1, n: 2 })); };
M.M01229 = x => x.grant(x.A, '제압공격');
M.M01537 = x => { const a = x.A.slice().sort((p, q) => q.lv - p.lv)[0], e = x.B[0]; if (!a || !e) return;
  const d = Math.abs(a.lv - e.lv), at = x.d(e).at; e.lv = a.lv; e.soulOv = { a: at && at !== '무' && at !== '없음' ? { [at]: a.lv } : {}, t: a.lv }; x.me.nextSoul.t += d; };
M.M01748 = x => { let n = x.A.length; for (let i = x.me.grave.length - 1; i >= 0 && n > 0; i--) { const c = x.me.grave[i]; if (cd(x, c).t !== 'U' || !c.gst) continue;
  const u = x.summonAt(c.id, 'last', { card: c, stun: true }); if (!u) break; x.me.grave.splice(i, 1); n--; } };
// 급속진화: 중급 에카마엘 상태 3턴(지형 수 홀수 AP+3 HP+1 / 짝수 AP+1 HP+3). 덱에 넣을 때 1~6레벨 무작위
const eka = { on: x => { const n = x.me.back.filter(L => x.S.cards[L.id].race === '에카마엘').length, odd = n % 2 === 1 && x.me.back.length < x.S.opt.backfield;
  if (n) x.add([x.self], odd ? { ap: 3, hp: 1 } : { ap: 1, hp: 3 }); } };   // 지형 0개는 보너스 없음(12-24)
M.M01806 = {
  onDeck: (c, rng) => { const n = 1 + Math.floor(rng.next() * 6); c.lvOv = n; c.lvPerm = true; c.costOv = { a: {}, t: n }; },
  activated: x => { const L = x.A.filter(u => x.d(u).race === '에카마엘'); for (const u of L) if (u.st) u.st = u.st.filter(s => !s.name.includes('에카마엘')); x.status(L, '중급에카마엘', 3); },
  statuses: { 중급에카마엘: eka },
};
M.M01921 = x => { const a = x.A[0], e = x.B[0]; if (!a || !e || !x.eq(a, '마법')) return;
  if (x.eq(e, '마법')) x.kill([e]);
  else if (x.eq(e, '장비')) { e.acted = true; x.status([e], '속박', 1); }
  else if (x.eq(e, '야수')) e.acted = true; };
// 자아붕괴: 글의 '핸드 슬롯 10'은 핸드가 6칸이라 1번 칸의 오타로 봄(추정)
M.M02107 = x => { const n = x.back(x.me, '저주의땅'); for (const u of x.B) if (u.lv <= n) u.acted = true;
  if (!x.me.hand[0]) { const i = x.me.back.findIndex(L => x.S.cards[L.id].n === '저주의땅'); if (i < 0) return; x.me.grave.push(...x.me.back.splice(i, 1)); x.setHand(x.me, 0, { id: 'M02107', k: x.S.uid++, made: true }); } };
// 퀵캐스팅: 아군 필드 유닛을 (핸드 빈공간-1)장까지 핸드로, 옮긴 첫 유닛 외에는 HP ★▲ 제거 → 같은 수의 적 카드: 홀수 레벨은 핸드, 짝수는 덱 무작위 위치
M.M02411 = x => { const L = x.A.slice(0, Math.max(0, x.handEmpty(x.me) - 1)), cards = L.map(u => u.card); x.toHand(L);
  cards.forEach((c, i) => { if (i) c.hsym = { ...c.hsym, hp: '' }; });
  const n = L.filter(u => !x.live(u)).length; if (!n) return;
  const E = x.foe.field.filter(Boolean).slice();
  for (let i = E.length - 1; i > 0; i--) { const j = Math.floor(x.S.rng.next() * (i + 1)); [E[i], E[j]] = [E[j], E[i]]; }
  for (const u of E.slice(0, n)) {
    if (u.lv % 2) { if (x.handEmpty(x.foe) && x.addHand(x.foe, u.card)) { x.foe.field[u.slot] = null; if (u.item) x.foe.grave.push(u.item); } }
    else { x.foe.field[u.slot] = null; if (u.item) x.foe.grave.push(u.item); x.foe.deck.splice(Math.floor(x.S.rng.next() * (x.foe.deck.length + 1)), 0, u.card); }
  } };
// 램프개방
const lamp = {
  on: x => x.add([x.self], { ap: -2, dp: 2 }),
  end: x => { const u = x.self, genie = x.d(u).n.includes('지니'), id = x.idOf(genie ? '지니스' : '지니', 'U'); if (!id) return;
    const slot = u.slot, lv = x.S.cards[id].cost?.t ?? x.S.cards[id].lv ?? 0; x.morphTo(u, id); const n = x.me.field[slot]; if (!n || n === u) return;
    if (genie) x.status([n], '중급강화', 2); else n.soulOv = { a: { 대지: lv }, t: lv }; },
};
M.M02421 = { activated: x => x.status(x.A.filter(u => x.d(u).at === '대지'), '램프', 2), statuses: { 램프: lamp } };
// 입궁거부: 적 맨 뒤 유닛에게 도주(방어기술) 영구 부여
M.M02443 = {
  activated: x => { if (!x.A.length || !x.A.every(u => x.d(u).aff === '사막왕국')) return; const e = x.B[0]; if (e) x.add([e], { ap: -x.A.length });
    const t = x.B.at(-1); if (t) x.grantOwn([t], '도주', false, Infinity); },
  skills: { 도주: { on_defend: x => { const u = x.self; x.set([u], { ap: 1, hp: 1 }); x.toBack([u]); u.acted = false; u.gsk = null; x.grant([u], '일반공격', 'permanent'); } } },
};
// 쇼크앤드피어: 화염상태 = 남은 유지턴 절반(올림)만큼 공방체 감소, 해제시 공방체 절반(내림) 감소
const burning = {
  on: x => x.add([x.self], all(-Math.ceil((x.state.left + 1) / 2))),
  end: x => { const u = x.self; x.addT([u], Object.fromEntries(KS.map(k => [k, -Math.floor(x.st(u, k) / 2)])), 'permanent'); },
};
M.M03126 = { activated: x => {
  if (!x.A.length || !x.A.every(u => x.d(u).aff === '비슐로')) return;
  const lava = x.idOf('용암폭포', 'L'); const L = x.foe.back.find(l => x.S.cards[l.id].n !== '용암폭포'); if (L && lava) { const p = x.prod(L); L.id = lava; L.prodOv = { a: { ...p.a }, t: p.t }; }   // 이름만 바뀌고 생산은 그대로(원작)
  stN(x, x.B, x.back(x.foe, '용암폭포') + 1, '화염', 4); }, statuses: { 화염: burning } };
// M03401~M03407: ※ '51레벨 이상 계정' 지형 파괴는 계정 레벨이 없어 적용하지 않음(USER_CONFIRMED_RULES 3-78 '아직 안 한 것: 계정 레벨 조건')
M.M03401 = x => { const n = x.A.filter(u => x.d(u).at === '암흑').length * 2; if (n) x.hp(x.B.slice(0, 2), n);
  const i = x.me.grave.findLastIndex(c => cd(x, c).t === 'U' && (cd(x, c).dp || 0) < 40); if (i < 0) return; const c = x.me.grave[i];
  if (x.summonAt(c.id, 'last', { card: c, stun: true })) x.me.grave.splice(i, 1); };
M.M03403 = x => { const k = HC(x.me).filter(c => cd(x, c).at === '물').length - 1; if (k < 1) return;
  const mg = x.magics(x.foe).find(m => x.handEmpty(x.foe) > 0); let n = 3;
  if (mg && x.addHand(x.foe, mg.card)) { x.foe.field[mg.slot] = null; n = 2; }
  x.set(x.B.slice(0, n), Object.fromEntries(KS.map(s => [s, u => Math.floor(x.st(u, s) / k)]))); };
M.M03405 = x => { const u = x.A.filter(a => x.d(a).at === '금속').at(-1); if (!u) return; const n = x.st(u, 'ap'); const T = [...new Set([x.B[0], x.B.at(-1)].filter(Boolean))];
  if (!T.length) return; x.dmg(T, n, 'DP→HP'); const knife = x.idOf('킬러나이프', 'I'); if (n <= 8 && !u.item && knife) x.equip(u, knife); };
M.M03407 = x => { const n = HC(x.me).filter(c => cd(x, c).at === '빛').length + x.A.filter(u => x.d(u).at === '빛').length;
  const mg = x.magics(x.foe).find(m => m.lv <= n); if (!mg) return; x.foe.field[mg.slot] = null; x.foe.grave.push(mg.card);
  const L = x.B.filter(u => u.lv >= mg.lv); for (const u of L) u.acted = true;
  x.me.nextSoul.a.빛 = (x.me.nextSoul.a.빛 || 0) + L.length; x.me.nextSoul.t += L.length; };
M.M03529 = x => { const L = x.A.filter(u => x.d(u).race === '데몬'); if (!L.length) return; for (const u of L) x.status([u], '스피시즈', u.lv <= 2 ? 2 : 1);
  for (const e of x.B.slice(0, Math.ceil(L.length / 2))) { e.sealed = 'perm'; e.gsk = null; x.S.log.push({ e: 'sealed', p: e.owner, slot: e.slot }); } };
// 난관돌파: '쫄쫄말한핀톤' = 쫄딱망한핀톤(특이사항). 혈상의대가는 카드 DB에 없어 소각장에 있을 수 없음
M.M03643 = x => { if (!HC(x.me).some(c => cd(x, c).n === '루인패트롤') && !x.A.some(u => x.d(u).n === '루인패트롤')) return;
  let moved = 0;
  for (const name of ['협상의대가', '쫄딱망한핀톤']) { const i = x.me.grave.findLastIndex(c => cd(x, c).n === name && cd(x, c).t === 'U'); if (i < 0) continue; const c = x.me.grave[i];
    if (x.summonAt(c.id, 'next', { card: c })) { x.me.grave.splice(i, 1); moved++; } }
  if (moved) x.land(x.me); };
// ---------- 인첸트 ----------
const slotCard = x => x.side.field[x.slot] || null;
const keepN = x => x.entry()?.keep ?? 0;
// 왕좌의증표: 슬롯 유닛 코인 영구 제거, 그 수만큼 핸드 유닛 1의 코인 수 증가(최대 5)
M.E00129 = { on: x => { const u = x.su; if (!u) return; const n = x.coins(u); if (!n) return;
  u.coin = { ap: null, dp: null, hp: null }; delete u.coinBack; delete u.coinEff;
  const h = HC(x.me).find(c => cd(x, c).t === 'U'); if (!h) return; const now = x.handCoin(h), out = { ...h.hcoin };
  for (const k of KS) if (now[k]) out[k] = { ...now[k], n: Math.min(5, now[k].n + n) }; h.hcoin = out; } };
// 독성포자: 슬롯 유닛 유소울 수만큼의 (앞쪽) 아군 백필드 지형이 만드는 무소울 합 = 적 1,2 HP 피해
M.E00140 = { on: x => { const c = x.side?.field[x.slot]; if (!c) return;   // '슬롯 카드': 마법도 됨
  const n = c.kind === 'U' ? x.colored(c) : Object.values((c.card.costOv || x.card(c.card).cost)?.a || {}).reduce((m, v) => m + v, 0);
  const d = x.me.back.slice(0, n).reduce((a, L) => { const p = x.prod(L); return a + Math.max(0, p.t); }, 0);
  if (d) x.hp(x.B.slice(0, 2), d); } };
// 리제너레이션: 무한턴 하급생명회복을 지닌 채 아군 덱 맨 위로(다시 소환되면 상태가 적용됨. 상태를 지니지 않으면 글의 앞부분이 뜻이 없어서 Claude 판단)
M.E00056 = { on: x => { const u = x.su; if (!u) return; const P = x.S.players[u.owner]; if (P.field[u.slot] !== u) return;
  P.field[u.slot] = null; if (u.item) P.grave.push(u.item); P.deck.unshift({ id: u.card.id, k: x.S.uid++, hst: [{ name: '하급생명회복', turns: Infinity }] });
  x.S.log?.push({ e: 'toDeck', p: P.i, id: u.card.id }); } };
// 화염의강: 업화·누명 3턴, 다음 칸이 비어 있으면 이 인첸트를 복사 생성
M.E00375 = { on: x => { const u = x.su; if (u) x.status([u], '업화+누명', 3);
  const st = x.side.ench?.[x.slot + 1], e = x.entry(); if (st && !st.length && e) st.push({ card: { id: 'E00375', k: x.S.uid++, made: true }, owner: e.owner, keep: e.keep, up: x.S.cards.E00375.up || 0, placedTurn: x.turn, ok: false, open: false }); },
  statuses: { 누명: { on: x => { x.self.kills = (x.self.kills || 0) + 1; } } } };
// 세계수의의지: 플랜트 슬롯 유닛의 AC만큼 공체·HC만큼 레벨(숲 소울)인 트리언트를 소환하고 슬롯 유닛 코인 2개 영구 제거
M.E00505 = { on: x => { const u = x.su; if (!u || x.d(u).race !== '플랜트') return; const cn = k => (u.coin?.[k] ? Math.max(0, Math.min(5, u.coin[k].n + (u.stCoin?.[k] || 0))) : 0), ac = cn('ap'), hc = cn('hp'), id = x.idOf('트리언트', 'U'); if (!id) return;
  const t = born(x, () => x.make('트리언트', 'next', 1))[0];
  if (t) { t.base = { ...t.base, ap: ac, hp: ac }; t.lv = hc; t.soulOv = { a: { 숲: hc }, t: hc }; }
  const n = {}; for (const k of KS) n[k] = u.coin?.[k] ? { ...u.coin[k], n: Math.max(0, cn(k) - 2) } : u.coin?.[k]; u.coin = n; u.stCoin = null; delete u.coinBack; } };
// 피의투기장: 슬롯이 유닛이면 적 전체 HP를 적 필드 킬 수 합만큼 감소, 마법이면 다음 칸으로 인첸트 이동
M.E00544 = { on: x => { const c = slotCard(x); if (!c) return;
  if (c.kind === 'U') { const n = x.B.reduce((a, u) => a + (u.kills || 0), 0); if (n) x.hp([c], n); return; }
  const e = x.entry(), st = x.side.ench[x.slot], to = x.side.ench[x.slot + 1]; if (!e || !to) return; st.splice(st.indexOf(e), 1); to.push(e); e.moved = x.turn; } };
// 나무위의집: 호드 슬롯 유닛. 남은 유지턴 3: HP+3, 2: AP/HP+2, 1: 유칼카의숲 1의 생성 무소울 영구 +1
M.E00733 = { on: x => { const u = x.su; if (!u || x.d(u).race !== '호드' && x.d(u).aff !== '호드') return; const k = keepN(x);
  if (k >= 3) x.add([u], { hp: 3 }); else if (k === 2) x.add([u], { ap: 2, hp: 2 });
  else if (k === 1) { const L = x.me.back.find(L => x.S.cards[L.id].n === '유칼카의숲'); if (L) { const p = x.prod(L); x.setProd(L, p.a || {}, p.t + 1); L.prodKeep = true; } } } };
// 고대유적: 슬롯이 대지 마법이면 아군 대지 유닛 AP/HP + 마법 레벨 절반(올림). 만료 때 적 생성 무소울이 아군 이상이면 적 LP0 무소울 지형 1 파괴
const neutralProd = (x, P) => P.back.reduce((a, L) => { const p = x.prod(L); return a + Math.max(0, p.t); }, 0);
M.E00814 = {
  on: x => { const c = slotCard(x); if (!c || c.kind !== 'M' || x.S.cards[c.card.id].at !== '대지') return; const n = Math.ceil((c.lv || 0) / 2); if (n) x.add(x.A.filter(u => x.d(u).at === '대지'), { ap: n, hp: n }); },
  end: x => { if (neutralProd(x, x.foe) < neutralProd(x, x.me)) return;
    x.dropLands(x.foe, L => { const d = x.S.cards[L.id], p = x.prod(L); return !d.lp && p.t >= 1; }, 1); },
};
// ---------- 아이템 ----------
// 선셋플라워: 듀얼 오라(보유자 제외 아군 필드 듀얼 유닛 AP/DP/HP+1). 3~6차 강화·다른 오라 덮어쓰기는 미반영
const dual = d => Object.values(d.cost?.a || {}).filter(n => n > 0).length >= 2;
M.I01550 = { passive: x => { for (const u of x.field()) if (u !== x.self && u.item?.id !== 'I01550' && dual(x.card(u.card))) x.add({ ap: 1, dp: 1, hp: 1 }, u); } };
// 골든플라워 쥬엘샷: 적 1 파괴시 적 핸드의 아이템 없는 유닛 1에게 파괴된 유닛 레벨에 맞는 보석 장착
M.I01590 = { on_kill: x => { if (!x.other) return; const lv = x.other.lv; if (lv < 1) return;
  const id = x.idOf(lv === 1 ? '토파즈' : lv === 2 ? '사파이어' : lv <= 4 ? '에메랄드' : lv <= 6 ? '루비' : '다이아몬드', 'I'); const h = HC(x.foe).find(c => cd(x, c).t === 'U' && !c.gear); if (h && id) h.gear = id; } };
// ---------- 유닛 ----------
const gr = c => gradeOf(c?.id ?? c);
const nk = (x, id) => ({ id, k: x.S.uid++, made: true });
const special = x => u => x.skill(u) !== '일반공격';
const perm = (x, L, spec) => x.addT(L, spec, 'permanent');
const handUnits = (x, P) => P.hand.map((h, i) => [h, i]).filter(([h]) => h && cd(x, h).t === 'U');
const push = (h, spec) => { h.hm = [...(h.hm || []), ...Object.entries(spec).map(([s, d]) => ({ s, d, perm: true }))]; };

// 시온: 쥬엘샷(적 핸드 미착용 유닛에게 레벨별 보석) / 리턴밸류
M.U02950 = { drop: ['on_kill', 'on_destroy'], atkKill: x => M.I01590.on_kill(x), selfDie: x => x.kill(x.B.filter(u => u.item)) };
M.U03779 = { drop: ['on_kill', 'on_attack'], atkKill: x => x.equip(x.self, 'I00988') };
// 차원의작은신: 트라이브오라
M.U03661 = { passive: a => { const v = a.self.raceOv || a.d.race; for (const t of a.field()) if (t !== a.self && (t.raceOv || a.card(t.card).race) === v) a.add({ ap: 1, hp: 1 }, t); } };
M.U03328 = { drop: ['on_kill'], atkKill: x => {
  const id = 'U02336'; if (x.me.hand[0]) x.setHand(x.me, 0, x.cardAt(id, 1));
  const named = n => /^(메[이사](의수호병)?|(해변|여름)의메[이사]|불량학생메사|(전야|파티|불꽃)의자매)$/.test(n);   // 원작의 이름 목록
  for (const h of HC(x.me)) if (cd(x, h).t === 'U' && named(cd(x, h).n)) push(h, { ap: 1, hp: 1 });
  perm(x, x.A.filter(u => u !== x.self && named(x.d(u).n)), { ap: 1, hp: 1 });
} };
// 공격특수능력 빌려 쓰기
const borrow = (x, name) => { if (name && name !== '일반공격' && x.skillEntry(name)?.atk) { x.grant([x.self], name); return true; } return false; };
const handSkill = x => { for (const [h] of handUnits(x, x.me)) for (const s of String(cd(x, h).sk || '').split('/')) if (borrow(x, s)) return; };
// 그 전투 동안 c(카드나 유닛)의 공격기술 칸을 그대로 씀. 이름만으로 못 옮기는 기술(카드별 코드)도 되도록 기술 카드를 바꿈
const useCard = (x, id) => { const u = x.self; u.skillBack ||= { gsk: u.gsk ? { ...u.gsk } : null, skillCard: u.skillCard }; u.gsk = null; u.skillCard = id; u.defOff = x.S.turn; };   // 그 턴에는 방어기술이 없음(원작)
M.U03334 = { drop: ['on_attack'], atkSeal: x => { const o = x.other; if (x.ap < 1 || !o) return;
  if (x.skill(o).split('/')[0] === '기술봉쇄') { borrow(x, '기술봉쇄'); if (o.sealed !== 'perm') o.sealed = 'turn'; return; }
  if (!atkSk(x, o)) { x.self.gsk = { name: '일반공격', rows: [], atk: true, left: 1, src: null, used: true }; return; }
  const own = !o.gsk && !o.xsk?.length && !(o.item && !o.item.noSkill); if (own) { const id = o.skillCard || o.card.id; useCard(x, id); if (!AFTER_DEF.has(id) && id !== 'U06793' && !ATK[id] && !ATK[x.skill(o).split('/')[0]]) CUSTOM[id]?.atkSeal?.(x); } else borrow(x, x.skill(o).split('/')[0]); } };
M.U03387 = M.U05636 = { drop: ['on_attack'], atkSeal: x => { if (x.ap < 1) return; const h = handUnits(x, x.me)[0]?.[0], L = h ? String(cd(x, h).sk || '').split('/') : []; const hs = h && (h.skillCard || h.id), an = L[0]; if (an === '기술봉쇄' && x.other) { borrow(x, an); if (x.other.sealed !== 'perm') x.other.sealed = 'turn'; return; } if (h && !h.gsk && atkSk(x, { card: h, skillCard: h.skillCard }) && !['잠재공격', '일반공격'].includes(an)) { useCard(x, hs); return; } let got = ''; for (const s of L) if (!['잠재공격', '일반공격'].includes(s) && borrow(x, s)) { got = s; break; } x.self.gsk = { name: got || '일반공격', rows: [], atk: true, left: 1, src: null, used: true }; } };   // 핸드 첫 유닛의 공격기술로 바뀜(없으면 일반)
// 공격 기술 번호 → 이름(원작 번호 2~109)
const SKNO = ["", "", "방어무시", "치명공격", "관통공격", "약화공격", "석화공격", "흡혈공격", "돌진공격", "야수조련", "노화공격", "혼란공격", "용맹공격", "재생능력", "광분공격", "조롱공격", "연속공격", "공포공격", "매료공격", "자폭공격", "기술봉쇄", "주문봉쇄", "무기봉쇄", "은폐공격", "공격복제", "", "솔생성", "", "방패파괴", "방어변환", "킬트랜스", "저주공격", "방어이용", "장거리공격", "공체력화", "공방어화", "스컬라이징", "이블피어싱", "아이스브레스", "네추럴힐링", "모랄라이징", "스톤드로잉", "드래곤테이밍", "치료능력", "희생공격", "솔버스트", "쉐이킹", "서먼라이팅", "#48", "시체파기", "소울회수", "돌파공격", "", "", "순화능력", "관통무시", "야수제압", "강한공포", "강한치명", "아이템파괴", "", "시체폭발", "리크리에이트", "어스푸쉬", "행운훔치기", "네추럴서먼", "킬스매쉬", "솔블래스트", "강철화", "물구나무", "어택브레스", "디펜브레스", "기술간파", "서먼레전드", "#74", "#75", "무기제압", "주문제압", "매직인크리스", "중급중독공격", "컨슘", "소울트렌스", "#82", "일격필살", "분기공격", "타임어택", "정의의심판", "눈덩이던지기", "서먼매직", "멀티어택", "방어흡수", "투혼능력", "적토마소환", "패황의발호", "수집능력", "제압공격", "화염공격", "코인적중", "용의권능", "서먼아이템", "어둠의부름", "나락의화염", "분노의폭풍", "자연의경고", "대지의역사", "무적의철갑", "쥬엘샷", "공격이용", "연합공격", "은사의가르침"];
const SKIP = new Set([25, 27, 30, 52, 53, 60]);
// 스킬마스터리: 난수가 아니라 (적 핸드 카드 번호 합 + 상대 유닛 번호)를 110으로 나눈 나머지 번호의 기술(원작)
M.U03008 = { drop: ['on_attack'], atkSeal: x => { if (x.ap < 1) return;
  if (!x.other) return; let n = (x.foe.hand.reduce((s, c) => s + (c ? cardNum(x, c) : 0), 0) + (+x.other.card.id.slice(1) || 0)) % 110;
  if (n <= 0 || SKIP.has(n)) n -= 4; if (n <= 0) n = 1;
  const name = SKNO[n]; if (!name) return;
  if (name === '기술봉쇄') { borrow(x, name); if (x.other.sealed !== 'perm') x.other.sealed = 'turn'; return; }   // 방어기술보다 먼저
  if (borrow(x, name)) return; x.grantOwn([x.self], name, true, 1); if (name in ATK && !M.U03008.skills[name]) x.self.gsk.from = null; },
  skills: {   // 계산식 표에 이름으로 없는 기술
    드래곤테이밍: { on_attack_post: x => { const o = x.other, s = x.self; if (x.ap < 1 || !o || !x.live(o) || !(x.fx.hpDmg > 0 || x.fx.dpDmg > 0) || o.lv < s.lv || !x.eq(o, '야수') || x.st(o, 'hp') <= 0 || x.me.field.every(Boolean)) return; x.moveTo(o, x.me, s.slot + 1); } },
    정의의심판: { on_attack: x => { const o = x.other; if (x.ap < 1 || !(o?.kills > 0)) return; x.set([o], { ap: 0, dp: 0 }); x.toHand([o]); if (!x.live(o)) x.self.kills--; } },
    '#48': { on_attack: x => { if (x.ap < 1) return; x.fx.bonus += x.A.filter(u => u !== x.self && u.card.id === x.self.card.id).length; } },
    '#82': { on_attack: x => { if (x.ap >= 1 && x.other) x.fx.power = x.st(x.other, 'hp'); } },
  } };
// 라이즈업 상태 동안의 공격 효과
for (const id of ['U07176']) M[id] = { atkSeal: x => { if (x.ap < 1 || !x.has(x.self, '라이즈업')) return;
  const e = x.B.find(u => !u.acted), a = x.A.find(u => u !== x.self && !u.acted && u.slot > x.self.slot);
  if (e) x.add([e], { ap: -2, hp: -2 }); if (a) x.add([a], { ap: 2, hp: 2 }); } };
// 엑슬라
const SNOW = ['마법눈사람', '눈사람여왕', '눈꽃소녀', '눈사람병사'];
M.U07186 = { drop: ['on_kill', 'on_destroy'],
  atkKill: x => { for (const P of [x.me, x.foe]) { const i = P.hand.findIndex(Boolean); if (i >= 0) x.setHand(P, i, nk(x, 'U04531')); } },
  shadow: [x => addTurnSkill(x, '엑슬라')],
  skills: { 엑슬라: { on_destroy: x => { const i = x.me.hand.findIndex(h => h && SNOW.includes(cd(x, h).n)); if (i >= 0) x.setHand(x.me, i, nk(x, 'M01005'));
    const t = x.B.slice().sort((a, b) => b.lv - a.lv)[0]; if (t) x.morphTo(t, 'U04531'); } } },
};
M.U07187 = { on_defend: x => { const o = x.other; if (!o || x.self.item?.id !== 'I01509') return;   // 섀도우바이블을 낀 동안만
  o.atOv = '암흑'; const n = Math.max(1, Math.ceil(x.up(o) / 2)); x.add([o], { ap: -n, hp: -n }); } };
M.U07215 = { on_attack: x => { if (x.ap < 1 || !x.other) return; const g = gr(x.other.card);
  x.fx.bonus += ['legend', 'epic', 'secret'].includes(g) ? 1 : ['event', 'special', 'rare'].includes(g) ? 2 : ['uncommon', 'common'].includes(g) ? 3 : 0; } };
M.U05428 = { drop: ['on_kill'], atkKill: x => { if (!x.other) return;
  const h = HC(x.me).find(c => { const d = cd(x, c); return d.t === 'M' && d.at === '불' && (d.lv || 0) <= x.other.lv && gr(c) !== 'ikazen'; }); if (h) x.addHand(x.me, nk(x, h.id)); } };
// 매직체이서
const chaser = { drop: ['on_destroy'], selfDie: x => { const i = x.me.grave.findLastIndex(c => cd(x, c).t === 'M' && gr(c) === 'special'); if (i < 0) return; x.me.grave.splice(i, 1);
  const h = nk(x, x.self.card.id); push(h, { ap: 1, hp: 1 }); x.setHand(x.me, 0, h); } };
for (let n = 8540; n <= 8546; n++) M['U0' + n] = chaser;
// 트릭카드(소환 시 바로 해제): 유소울 생성 1종류 이하면 적 핸드 유닛 전체를 1장으로 교체
const trick = x => { if (!x.fromHand || x.attrKinds() > 1) return; const L = handUnits(x, x.foe);
  const s = L.find(([h]) => !['legend', 'ikazen', 'epic'].includes(gr(h))); if (!s) return;
  for (const [h, i] of L) if (h !== s[0]) x.setHand(x.foe, i, nk(x, s[0].id)); };
const hc = (x, h) => x.handCoin(h);
const KS3 = ['ap', 'dp', 'hp'];
const coinToss = {
  U08507: x => { const n = x.self.coin?.ap?.op === '-' ? x.coinN(x.self, 'ap') : 0, L = handUnits(x, x.foe); if (n && L.length) { const h = L[0][0]; h.lvOv = (h.lvOv ?? x.card(h).lv) + n; h.hup = (h.hup || 0) + n; } },
  U08508: x => { const L = handUnits(x, x.foe); if (!L.length) return; const h = L[0][0], c = hc(x, h).dp; if (c) h.hcoin = { ...h.hcoin, dp: { ...c, op: '-' } }; },
  U08509: x => { const mine = KS3.filter(k => x.self.coin?.[k]).length; const t = handUnits(x, x.foe).find(([h]) => KS3.filter(k => hc(x, h)[k]).length > mine); if (!t) return;
    const c = hc(x, t[0]); t[0].hcoin = { ...t[0].hcoin, ...Object.fromEntries(KS3.filter(k => ['+', 'x', '×'].includes(c[k]?.op)).map(k => [k, null])) }; },
  U08510: x => { const t = handUnits(x, x.foe).find(([h]) => hc(x, h).hp); if (t) { const n = hc(x, t[0]).hp.n; push(t[0], { ap: -n, dp: -n }); } },
  U08511: x => { const n = x.coinN(x.self, 'ap'), L = handUnits(x, x.foe); if (n && L.length) push(L[0][0], { ap: -n }); },
  U08512: x => { const t = handUnits(x, x.foe).find(([h]) => KS3.some(k => hc(x, h)[k])); if (!t) return; const c = hc(x, t[0]), o = { ...t[0].hcoin };
    for (const k of KS3) if (c[k]?.op === '+') o[k] = { ...c[k], n: Math.max(0, c[k].n - 2) }; else if (c[k]?.op === '-') o[k] = { ...c[k], n: c[k].n + 2 }; t[0].hcoin = o; },
  U08513: x => { const mine = KS3.filter(k => x.self.coin?.[k]).length; const t = handUnits(x, x.foe).find(([h]) => { const n = KS3.filter(k => hc(x, h)[k]).length; return n && n < mine; }); if (!t) return;
    const c = hc(x, t[0]); t[0].hcoin = { ...t[0].hcoin, ...Object.fromEntries(KS3.filter(k => c[k]).map(k => [k, { op: 'x', per: 1, n: 1 }])) }; },
};
for (const id of Object.keys(coinToss)) M[id] = { drop: ['on_attack'], on_summon: trick };   // 코인토스 본체는 custom_gr1.js(두 군데에 있어 두 번 발동하던 것 정리)
// 뫼비우스 / 소울익스플로 + 소각장소환형 섀도우오라
const graveSummon = x => { const g = x.me.grave; if (g.length < 5) return; for (let i = 0; i < 5; i++) g.splice(Math.floor(x.S.rng.next() * g.length), 1);
  const L = g.filter(c => ['U', 'M'].includes(cd(x, c).t) && !['ikazen', 'unique'].includes(gr(c))); if (!L.length || !HC(x.me).length) return;
  const c = L[Math.floor(x.S.rng.next() * L.length)];
  const ok = cd(x, c).t === 'U' ? x.summonAt(c.id, 'next', { card: c }) : x.make(cd(x, c).n, 'next');
  if (!ok) return; g.splice(g.indexOf(c), 1); const h = HC(x.me)[0]; x.me.hand[x.me.hand.indexOf(h)] = null; g.push(h); };
for (const n of [5129, 5131, 5133, 5135]) M['U0' + n] = {
  on_attack: x => { if (x.ap < 1) return; const k = x.up(x.self); if (k) x.add(x.B.filter(special(x)), { ap: -k, dp: -k, hp: -k }); },
  on_destroy: x => x.grant([...x.A, ...x.B].filter(u => u !== x.self && u.lv <= x.self.lv), '자폭공격'),
  shadow: [graveSummon] };
for (let n = 5108; n <= 5114; n++) M['U0' + n] = { shadow: [graveSummon] };
M.U06716 = { on_attack: x => { if (x.ap >= 1 && x.other && x.raw(x.other, 'ap') > x.raw(x.self, 'ap')) x.fx.bonus += x.st(x.other, 'ap'); },
  shadow: [x => { const u = x.self; if (x.st(u, 'hp') <= 1) return; perm(x, [u], { ap: -1, dp: -1, hp: -1 });
    for (const c of born(x, () => x.summonAt(u.card.id, 'next', { card: nk(x, u.card.id) }))) { x.set([c], { ap: x.raw(u, 'ap'), dp: x.raw(u, 'dp'), hp: x.st(u, 'hp') }); x.grant([c], '연합공격', 'n_turns:99'); c.shGone = [0]; } }] };
M.U06842 = { drop: ['on_destroy'], selfDie: x => { const t = x.B.find(u => ['epic', 'secret'].includes(gr(u.card))); if (t) x.kill([t]); },
  shadow: [x => x.add(x.A, { ap: 2, hp: 2 })] };
M.U06870 = { drop: ['on_attack'], atkSeal: x => { if (x.ap >= 1 && x.other) x.grant([x.other], '일반공격', 'n_turns:99'); },
  shadow: [x => { const t = x.B.find(u => ['epic', 'secret'].includes(gr(u.card))); if (!t) return; x.grant([t], '일반공격', 'n_turns:1'); x.add([t], { ap: -1, dp: -1 }); }] };
M.U05233 = { shadow: [x => { const u = x.self; if (!u.item) return; const n = Math.ceil((x.card(u.item).lv || 0) / 2); x.breakItem(u); perm(x, [u], { ap: n, hp: n }); }] };
// 주엘박스: 파괴한 상대 등급에 따라 적 핸드 유닛 1장을 보석으로
const GEM = { free: 'I00473', common: 'I00472', uncommon: 'I00471', rare: 'I00470', special: 'I00469', event: 'I00469', ikazen: 'I00469', unique: 'I00469', secret: 'I00866', epic: 'I00866', legend: 'I00866' };
const jewel = { shadow: [x => addTurnSkill(x, '주엘박스')], skills: { 주엘박스: { on_kill: x => { if (!x.other) return; const id = GEM[gr(x.other.card)], t = handUnits(x, x.foe)[0]; if (id && t) x.setHand(x.foe, t[1], nk(x, id)); } } } };
for (let n = 6844; n <= 6850; n++) M['U0' + n] = { ...jewel };
Object.assign(M.U06844, { drop: ['on_destroy', 'on_kill'], selfDie: x => {
  x.coinTurn(x.B.filter(u => !u.acted), c => c && { ...c, rate: Math.floor((c.rate ?? 50) / 2) });
  x.coinTurn(x.A.filter(u => !u.acted && u !== x.self), (c, k) => k !== 'dp' && c?.op === '-' ? null : undefined); } });
M.U06848.selfDie = x => { if (HC(x.me).length === HC(x.foe).length) return; const h = HC(x.foe).find(c => cd(x, c).t !== 'L'); if (h) x.setHand(x.foe, x.foe.hand.indexOf(h), x.cardAt('I00792', 3, true)); };
M.U06849.selfDie = x => { const n = Math.ceil(x.me.back.filter(L => { const a = Object.entries(x.prod(L).a || {}).filter(([, v]) => v > 0); return a.length === 1 && a[0][0] === '대지'; }).length / 3); if (n) x.dmg(x.B.filter(u => u !== x.killer), n, 'DP→HP'); };
M.U06850.selfDie = x => { if (x.killer) x.status([x.killer], '상급중독', 2); };
for (const n of [6848, 6849, 6850]) M['U0' + n].drop = ['on_destroy', 'on_kill'];
M.U06845.drop = M.U06846.drop = ['on_kill'];
// 아쿠아비홀더: 자신을 파괴시킨 유닛이 자신 레벨 이하면 내 필드 맨 뒤에 그대로 복사(변이 1턴, 행동불능)
M.U06846.selfDie = x => { const k = x.killer; if (!k || k.lv > x.self.lv) return; const n = x.clone(k, x.me, 99, { stun: true }); if (n && !n.st?.some(s => s.name === '변이')) (n.st ??= []).push({ name: '변이', left: 1, n: 0, total: 1 }); };
M.U07279 = { drop: ['on_kill'],
  atkKill: x => { const n = x.me.back.filter(L => x.card(L).n === '묘지').length; if (!n) return; const b = x.base(x.S.cards.U06612); const h = nk(x, 'U06612'); push(h, { ap: n - b.ap, hp: n - b.hp }); x.addHand(x.me, h); },
  statuses: { 부활의그림자: { on: x => { if (!x.A.some(u => u.card.id === 'U07279')) x.morphTo(x.self, 'U07279'); } } },
  shadow: [x => { const t = x.A.find(u => u !== x.self && !x.has(u, '부활의그림자')); if (t) x.status([t], '부활의그림자', 4); }] };
M.U07705 = { atkSeal: x => { if (x.ap < 1) return; for (const u of x.B.slice(0, 2)) { for (const k of KS) if (['▲', '★'].includes(x.symOf(u, k))) { u.sym = { ...u.sym, [k]: '▼' }; } u.mods.push({ s: 'dp', set: -3, until: 'perm', post: !!u.flips }); } },
  on_defend: x => { if (!x.other) return; const n = Math.abs(x.st(x.other, 'dp')); x.add([x.self], { ap: n, hp: n }); },
  shadow: [x => x.status(x.A.filter(u => u !== x.self && !x.has(u, '중급분노')).slice(0, 2), '중급분노', 1)] };
M.U08056 = { drop: ['on_destroy'], selfDie: x => { const n = x.graveN(x.foe, d => d.t === 'U' && d.n === '카투칸'); if (!n) return;
  for (const u of born(x, () => x.summonAt('U03170', 'last', { card: nk(x, 'U03170'), stun: true }))) x.set([u], { ap: n, hp: n }); } };
M.U08058 = { drop: ['on_destroy'], selfDie: x => { const t = x.B.filter(u => !u.item).sort((a, b) => b.lv - a.lv)[0]; if (t) x.equip(t, 'I00193', { card: { id: 'I00193', k: x.S.uid++, made: true, textOf: 'U08058' } }); } };
M.U08380 = { on_attack: x => { if (x.ap < 1) return; const g = gr(x.self.card); x.fx.bonus += x.A.filter(u => u !== x.self && gr(u.card) !== g).length; },
  on_defend: x => { const f = () => { const t = handUnits(x, x.me)[0]; if (!t) return; const e = x.B.find(u => (x.card(u.card).dp || 0) > (cd(x, t[0]).dp || 0)); if (e) x.setHand(x.me, t[1], nk(x, e.card.id)); }; if (x.fx) (x.fx.tail ||= []).push(f); else f(); }   /* 공격 쪽의 '적 파괴시'까지 다 끝난 뒤(원작) */ };
M.U08561 = { drop: ['on_attack', 'on_destroy'], on_attack: undefined, on_destroy: undefined,   // 예전 코드가 같이 돌아 두 번 발동하던 것을 막음
  atkSeal: x => { const i = x.me.grave.findLastIndex(c => gr(c) === 'event'); if (i < 0) return; x.me.grave.splice(i, 1); perm(x, [x.self], { ap: 1 }); },
 
  selfDie: x => { const i = x.me.grave.findLastIndex(c => gr(c) === 'event' && c !== x.self.card); if (i < 0) return; const [c] = x.me.grave.splice(i, 1); if (!x.addHand(x.me, c)) x.me.grave.push(c);
    /* 핸드가 가득 차도 무소울은 줄어듦(원작) */
    x.me.nextSoul.t -= Math.ceil((cd(x, c).lv || 0) / 2);   // 다음 턴 수입에서 빠짐
    } };
M.U08661 = { drop: ['on_destroy'], selfDie: x => { const k = x.killer; if (!k || k.lv > x.self.lv) return; x.set([k], { ap: 0, dp: 0 }); x.status([k], '중급열사', 3); k.acted = true; x.toBack([k]); } };
M.U08395 = { drop: ['on_destroy'], atkHit: x => { x.grant([x.self], '기술파괴', 'n_turns:99'); if (x.self.gsk) x.self.gsk.add = true; },
  selfDie: x => { const L = HC(x.foe).filter(c => gr(c) !== 'legend').sort((a, b) => (cd(x, b).dp || 0) - (cd(x, a).dp || 0)); if (L[0]) { x.foe.hand[x.foe.hand.indexOf(L[0])] = null; x.foe.grave.push(L[0]); } },
  shadow: [x => { const L = x.foe.grave.filter(c => cd(x, c).t === 'U').sort((a, b) => (cd(x, b).lv || 0) - (cd(x, a).lv || 0)).slice(0, 2); x.kill([x.self]);
    for (const c of L) if (x.summonAt(c.id, 'next', { card: c })) x.foe.grave.splice(x.foe.grave.indexOf(c), 1); }] };

for (let n = 8381; n <= 8386; n++) M['U0' + n] = M.U08380;
// 마스터 계열: 공격 효과만(방어의 '속성별 특정 마법'은 글에 없고 섀도우쉬프트 항목도 없음)
const fixDp = (o, v) => { o.mods.push({ s: 'dp', set: v, until: 'perm', post: !!o.flips }); };
M.U08387 = { drop: ['on_attack'] };   // 어둠의낙인은 skills_o.js
M.U08388 = { on_attack: x => { const o = x.other; if (!o) return; x.add([o], { dp: -1 }); x.fx.bonus += Math.abs(x.self.lv - o.lv); } };
M.U08389 = { on_attack: x => { x.fx.bonus += x.B.reduce((n, u) => n + Math.max(0, x.st(u, 'dp')), 0); } };
M.U08390 = { on_attack: x => { const n = Math.ceil(x.A.length / 2); x.me.nextSoul.a.숲 = (x.me.nextSoul.a.숲 || 0) + n; x.me.nextSoul.t += n; } };
M.U08391 = { atkHit: x => { x.set([x.self], { dp: 3 }); x.add([x.self], { ap: 1 }); } };
// 침식 / 인베이더 (에카마엘 코로시온)
const ekaN = x => x.me.back.filter(L => x.card(L).race === '에카마엘').length;
const corrosion = { drop: ['on_destroy'], selfDie: x => { const t = x.B.find(u => gr(u.card) !== 'legend' && (x.card(u.card).dp || 0) >= 60); if (t) x.status([t], '침식', 2); },
  statuses: {
    침식: { end: x => { const u = x.self; u.raceOv = '에카마엘'; perm(x, [u], { ap: 1, hp: 1 }); x.toHand([u]); } },
    인베이더: { on: x => { if (!ekaN(x)) return; x.add([x.self], { ap: 1, hp: 1 }); const t = x.A.find(u => x.d(u).race !== '에카마엘'); if (t) { t.raceOv = '에카마엘'; x.status([t], '하급에카마엘', Infinity); } } },
  } };
for (let n = 7132; n <= 7138; n++) M['U0' + n] = corrosion;
const BOOK = '방어무시 치명공격 흡혈공격 광분공격 조롱공격 연속공격 기술봉쇄 은폐공격 솔생성 방어이용 장거리공격 강한공포 기술간파 소울트렌스 멀티어택 화염공격 천부적재능 투척공격 하급중독공격 순간의매력'.split(' ');
// 원작: 양쪽 필드 유닛 번호 합 + 내 백필드 지형 번호 합을 20으로 나눈 나머지 번째 기술
const cardNo = id => ({ U: 1, I: 2, M: 3, E: 4, L: 5 }[id[0]] || 0) * 100000 + Number(id.slice(1));
M.U07065 = { statuses: { 어택스킬북: { on: x => { const n = [...x.me.field, ...x.foe.field].filter(Boolean).reduce((v, u) => v + cardNo(u.card.id), 0) + x.me.back.reduce((v, c) => v + cardNo(c.id), 0); x.grant([x.self], BOOK[n % 20], 'n_turns:99'); } } } };
M.U07672 = { drop: ['on_kill', 'on_destroy'],
  atkKill: x => { const t = x.A.find(u => u !== x.self && !u.item); if (t) x.equip(t, 'I00006'); },
  selfDie: x => { if (!x.burn(x.me, d => d.t === 'I', 1)) return; const L = HC(x.foe).sort((a, b) => (cd(x, b).dp || 0) - (cd(x, a).dp || 0)); if (L[0]) x.setHand(x.foe, x.foe.hand.indexOf(L[0]), x.cardAt('I00006', x.S.cards.I00006.lv || 1, true)); } };
M.U07671 = { drop: ['on_kill'], atkKill: M.U07672.atkKill };
export default M;
