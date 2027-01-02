import { temporaryHandDiscount, permanentHandSoulChange, temporaryHandLevelChange } from './hand.js';
import { pumpCost } from './pump_cost.js';
// K조 유닛 직접 코드. 형식은 engine/custom_u.js 와 같음(x = effects.js unitCustom 도우미).
const COLORS = ['불', '물', '숲', '금속', '대지', '빛', '암흑'];
const sum = a => a.reduce((n, v) => n + v, 0);
const colored = k => sum(Object.values(k.a));
const attr = (x, u) => x.d(u).at;
const upkeep = (x, u) => Math.max(0, (x.card(u.card).up || 0) + (u.upd || 0) - (u.handUp || 0));
// 필드 유닛의 소울 구성(effects.js fieldSoulBase와 같음)
const soulOf = (x, u) => { const d = x.card(u.card), k = u.soulOv || (u.ncs ? { a: {}, t: d.cost?.t || 0 } : u.card.costOv || d.cost) || { a: {}, t: 0 }; return { a: { ...k.a }, t: k.t + (u.neutralAdd || 0) }; };
const setSoul = (u, k) => { u.soulOv = k; delete u.neutralAdd; };
const neutralOf = (x, u) => { const k = soulOf(x, u); return Math.max(0, k.t - colored(k)); };
// 레벨(유소울) +1
const levelUp = (x, u) => { const k = soulOf(x, u), at = attr(x, u); if (COLORS.includes(at)) k.a[at] = (k.a[at] || 0) + 1; k.t += 1; u.lv += 1; setSoul(u, k); };
// 무소울 1 → 자기 속성 유소울 1
const neutralToColor = (x, u) => { const k = soulOf(x, u), at = attr(x, u); if (!COLORS.includes(at) || k.t <= colored(k)) return false; k.a[at] = (k.a[at] || 0) + 1; setSoul(u, k); return true; };
// 유지비 1 → 속성 유소울 1 / 속성 유소울 1 → 유지비 1 (총 소울 수는 그대로)
const upkeepToColor = (x, u) => { if (upkeep(x, u) > 0 && neutralToColor(x, u)) u.upd = (u.upd || 0) - 1; };
const colorToUpkeep = (x, u) => { const k = soulOf(x, u), at = attr(x, u), c = k.a[at] > 0 ? at : Object.keys(k.a).find(c => k.a[c] > 0); if (!c) return; k.a[c]--; setSoul(u, k); u.upd = (u.upd || 0) + 1; };

// 핸드 카드 소환 소울 1 감소(무소울부터, 최소 1). 올린 뒤 1턴 지나면 원래대로(12-10 확정)
const cheaper = (x,h) => temporaryHandDiscount(h,x.card(h));
const dearer = (x,h,perm) => (perm?permanentHandSoulChange:temporaryHandLevelChange)(h,x.card(h),{delta:1});
const hLv = (x, h) => h.lvOv ?? (x.card(h).lv || 0);
const hand = P => P.hand.filter(Boolean);
const newCard = (x, id) => ({ id, k: x.S.uid++, made: true });

// 다음 적 유닛(전투 상대 뒤)
const nextFoe = (x, n = 1, ready = false) => { const s = x.other ? x.other.slot : -1; return x.B.filter(u => u !== x.other && u.slot > s && (!ready || !u.acted)).slice(0, n); };
const nextAlly = (x, ready = false) => x.A.find(u => u !== x.self && u.slot > x.self.slot && (!ready || !u.acted));
// 유닛을 만들고 그 객체를 돌려줌
const born = (x, name, where, stun = false, side = x.me.i, cid) => { const F = x.S.players[side].field, old = new Set(F); x.make(name, where, 1, stun, side, cid); return F.find(u => u && !old.has(u)) || null; };
// 필드 객체를 다른 진영 맨 뒤로
const cross = (x, u, P) => { if (!x.live(u)) return false; const i = P.field.findLastIndex(Boolean) + 1; if (i >= P.field.length) return false; x.S.players[u.owner].field[u.slot] = null; P.field[i] = u; u.owner = P.i; u.slot = i; return true; };
const permMod = (u, k, set) => u.mods.push({ s: k, set, until: 'perm' });
const permSym = (x, u, k, sym) => { const has = u.mods.some(m => m.s === 'sym:' + k) || u.sym?.[k] || u.synSym?.[k]; if (!has) u.mods.push({ s: 'sym:' + k, sym, v: x.raw(u, k), until: 'perm' }); };
const grantPerm = (x, u, name) => { x.grant([u], name); if (u.gsk?.name === name) u.gsk.left = Infinity; };
const allHeads = u => !!u?.flips?.length && u.flips.every(Boolean);
const heads = u => (u?.flips || []).filter(Boolean).length;

// ---------- 재생성(리바이브) ----------
// 지금 능력치 변화를 핸드 카드로 옮김(영구는 계속, 그 턴 변화는 다시 올린 턴까지만)
const carry = (u, S) => u.mods.filter(m => ['ap', 'dp', 'hp'].includes(m.s) && !(['st', 'syn', 'aura'].includes(m.src) && !(m.src === 'st' && S?.midHit?.u === u && !S.mods0.has(m)))   /* 쓰러뜨린 공격이 건 상태의 수치는 따라감(원작) */ && m.until !== 'equip' && !(u.item && m.src === u.item.id))
  .map(m => ({ s: m.s, ...(m.set != null ? { set: m.set } : { d: m.d }), perm: m.until === 'perm', ...(m.src === 'st' || S?.midHit?.u === u && S.mods0 && !S.mods0.has(m) && !m.late ? { fresh: true } : {}) }));
const reborn = (x, cost, upd, temp) => {
  const u = x.self, c = u.card, G = x.me.grave, i = G.indexOf(c);
  if (i >= 0) G.splice(i, 1);
  Object.assign(c, { costOv: cost, reviveUpd: upd, hm: carry(u, x.S).filter(m => temp || m.perm || m.fresh) });   // 그 턴만 바뀐 능력치는 빠짐(원작). 피닉스대학생만 그대로
  if (temp && u.item) { const j = G.indexOf(u.item); if (j >= 0) G.splice(j, 1); c.gear = u.item.id; }
  x.setHandUp(c, Math.max(0, (x.card(c).up || 0) + upd)); x.addHand(x.me, c);
};
const revive = x => {
  const u = x.self;
  if (x.why === 'status' && x.S.midHit?.u !== u || upkeep(x, u) < 1 || x.handEmpty(x.me) < 1) return false;
  const k = soulOf(x, u), at = attr(x, u);
  if (COLORS.includes(at)) { k.a[at] = (k.a[at] || 0) + 1; k.t = Math.max(k.t, colored(k)); }
  reborn(x, k, (u.upd || 0) - 1);
  return true;
};
const revived = x => { const c = x.self.card; if (c.reviveUpd != null) x.self.upd = c.reviveUpd; };
// 호드키퍼류: 아이템·상태도 유지
const reviveFull = x => {
  const u = x.self, c = u.card;
  if (!revive(x)) return;
  delete c.gear;   // 아이템은 소각장으로(원작)
  // 상태와 상태가 준 능력치·코인은 그대로(1-1 원작 확인)
  const L = (u.st || []).filter(s => s.left > 0); if (L.length) c.hst = L.map(s => ({ name: s.name, turns: s.left, keep: { ...s } }));
  c.hm = [...(c.hm || []), ...u.mods.filter(m => m.src === 'st').map(m => ({ s: m.s, ...(m.set != null ? { set: m.set } : { d: m.d }) })), ...Object.entries(u.stCoin || {}).filter(([k, d]) => d && u.coin[k]).map(([k, d]) => ({ s: 'coin_' + k, d }))];
};
const revivedFull = x => { revived(x); delete x.self.card.gear; };

// ---------- 카드별 ----------
const pierce = x => { if (x.ap >= 1) x.fx.staged = true; };
const aura4 = new Set(['U02166', 'U02167', 'U02168', 'U02169', 'U02170', 'U02171', 'U02172', 'U03703', 'U03704', 'U03705', 'U03706', 'U03707', 'U03708', 'U03709', 'U06628', 'U06629', 'U06630', 'U06631', 'U06632', 'U06633', 'U06634']);
const aura = x => {
  const L = x.A.filter(u => u !== x.self && !aura4.has(u.card.id)), n = x.me.back.length;
  x.add(L, n % 2 ? { ap: 2 } : { hp: 2 });
  if (n >= (x.S.opt.backfield)) x.add(L, { ap: 1, hp: 1 });
};
const divine = x => { const n = x.hand(x.me).filter(d => d.t === 'U' && d.at === attr(x, x.self)).length; if (n) x.add([x.self], { ap: n, hp: n }); };
const coinMove = x => {
  const t = x.other;
  if (x.ap < 1 || !t || heads(x.self) !== heads(t) || !cross(x, t, x.me)) return;
  t.acted = true; x.fx.power = 0; x.fx.bonus = 0; x.fx.noCounter = true;
};
const stealStatus = x => {
  const t = x.other, s = t?.st?.[0];
  if (x.ap < 1 || !s) return;
  t.st = t.st.filter(v => v !== s);
  const n = x.mu(x.me);
  if (n > 0) x.status([x.self], s.name, n);
};
const winterParty = x => { for (const u of x.A) levelUp(x, u); };
const soulFeed = x => {
  const t = x.other, n = t?.st?.length || 0;
  if (x.ap < 1 || !n) return;
  if (n === 1) { x.grant([t], '일반공격'); x.toBack([t]); t.acted = true; }
  else if (n === 2) { x.toDeck([t]); if (!x.live(t)) x.self.kills = (x.self.kills || 0) - 1; }   // 덱으로 보낸 것은 킬이 아님(엔진이 1 더함)
  else if (n === 3) x.kill([t]);
};
const revenge = x => {
  const n = x.self.kills || 0; if (!n) return;
  x.add(nextFoe(x, 1, true), { ap: -n, dp: -n });
  x.add([x.self], { ap: n, hp: n });
};
const mobius = x => {
  const n = upkeep(x, x.self);
  if (x.ap >= 1 && n) x.add(x.B.filter(u => x.skill(u) !== '일반공격'), { ap: -n, dp: -n, hp: -n });
};
const soulExplo = x => x.grant([...x.A, ...x.B].filter(u => u.lv <= x.self.lv), '자폭공격');
const killAllHeads = x => { if (x.ap >= 1 && allHeads(x.other)) x.kill([x.other]); };
// 에피소드 1~3 (cards_full.csv의 에피소드 열, 지형 제외)
const EP13 = [['I', 1, 309], ['M', 1, 69], ['M', 71, 150], ['M', 152, 204], ['M', 206, 211], ['M', 213, 235], ['M', 238, 238], ['M', 240, 249], ['M', 1992, 1997], ['U', 1, 498], ['U', 3920, 3925], ['U', 4351, 4357]];
const ep13 = id => { const n = +id.slice(1); return EP13.some(([p, a, b]) => id[0] === p && n >= a && n <= b); };
const oldMagicAtk = x => { if (x.ap >= 1) for (const h of hand(x.me)) if (x.card(h).t !== 'L' && ep13(h.id)) cheaper(x, h); };
const levelShift = x => { for (const h of hand(x.me)) if (x.card(h).t !== 'L') cheaper(x, h); };
const soulRing = x => {
  const u = x.self; if (!x.has(u, '소울링')) return;
  const odd = x.me.deck.length % 10 % 2 === 1;
  if (u.lv >= 5) (odd ? upkeepToColor : colorToUpkeep)(x, u);
  else if (odd) u.upd = (u.upd || 0) + 1;
  else levelUp(x, u);
};
const drainStat = x => {
  if (x.ap >= 1 && x.other) x.drain(x.other, 'ap');
  if (x.other && x.other.lv < x.self.lv) x.addT([x.self], { ap: 1 }, 'permanent');
};
const drainLife = x => {
  if (x.other) x.drain(x.other, 'hp');
  if (x.other && x.other.lv < x.self.lv) x.addT([x.self], { hp: 1 }, 'permanent');
};
const random = (x, L) => L[Math.floor(x.S.rng.next() * L.length)];
const randomAttr = x => { x.self.atOv = random(x, COLORS); return x.self.atOv; };
const sevenSound = x => { if (x.ap >= 1) { const at = randomAttr(x); x.discard(x.foe, d => d.at === at); } };
const randomAttack = x => {
  const a = random(x, ['장비', '마법', '야수']); x.self.eqOv = [a];
  if (x.ap >= 1 && x.other && x.eq(x.other, a)) x.status([x.other], '스턴', 2);
};
const neutralPlus = x => { const n = neutralOf(x, x.self); if (x.ap >= 1 && n) x.fx.bonus += n; };
const neutralAp = x => { const n = neutralOf(x, x.self); if (x.ap >= 1 && n) x.add([x.self], { ap: n }); };
const soulUse = x => neutralToColor(x, x.self);
const tactic = (x, kind) => {
  const h = hand(x.me).find(h => x.card(h).t === 'U');
  if (!h) return;   // 핸드에 유닛이 없으면 아무 일도 없음. 적은 공격·방어기술 둘 다 일반으로
  h.gsk = { name: '일반공격', rows: [], atk: true, both: true, left: 1, src: null };
  x.grant(x.B, '일반공격');
};
const lastLandName = (x, P) => (P.back.length ? x.nlen(x.card(P.back.at(-1))) : 0);
const kendScale = x => { if (x.ap >= 1) x.fx.bonus += Math.abs(lastLandName(x, x.me) - lastLandName(x, x.foe)); };
const drill = x => {
  const pick = (P, better) => hand(P).filter(h => x.card(h).t === 'U' && !h.gear).reduce((a, h) => (!a || better(hLv(x, h), hLv(x, a)) ? h : a), null);
  const lo = pick(x.me, (a, b) => a < b), hi = pick(x.foe, (a, b) => a > b);
  if (lo) lo.gear = 'I01708';
  if (hi) hi.gear = 'I01711';
};
const volume = x => {
  const u = x.self; if (!x.has(u, '볼륨셀렉트')) return;
  const n = Math.floor(x.handEmpty(x.me) / 2);
  if (n) x.addT([u], { ap: n, hp: n }, 'permanent');
  if (n <= 1) levelUp(x, u); else colorToUpkeep(x, u);
};
const sealPower = x => {
  const k = x.killer;
  if (!k || !x.live(k) || k.lv > x.self.lv) return;
  permMod(k, 'ap', 0); permMod(k, 'dp', 0);
  x.status([k], '중급열사', 3);
  if (x.live(k)) { x.toBack([k]); k.acted = true; }
};
const DIVINE = { 암흑: '견야차', 불: '아그니', 물: '북해빙병', 숲: '팬더', 금속: '보라매', 대지: '몽식맥', 빛: '선학' };
const divineSpirit = x => { const n = DIVINE[attr(x, x.self)]; if (!n) return; const old = new Set(x.me.field); x.make(n, 'last', 1); if (n === '선학') { const u = x.me.field.find(u => u && !old.has(u)); if (u) x.paint(u, 2, true); } };   // 선학은 유소울 2로 나옴(원작)
const landSum = (x, a, b) => x.back(x.me, a) + x.back(x.me, b);
const territory = (x, a, b) => {
  const n = landSum(x, a, b); if (!n) return;
  x.fx.reduce += Math.ceil(n / 2);
  x.handMod(x.me, d => d.t === 'U', { ap: n });
  for (const h of hand(x.me)) if (x.card(h).t === 'U') h.hm[h.hm.length - 1].perm = false;
};

export default {
  U00245: { on_attack: pierce },
  U00437: { on_destroy: x => {
    const k = x.killer; if (!k) return;
    let n = x.st(k, 'ap');
    for (const u of x.B.filter(u => u !== k)) { const d = x.st(u, 'dp'), h = x.st(u, 'hp'); if (n <= d) break; x.phys([u], Math.min(n, d + h)); n -= d + h; if (n <= 0) break; }
  } },
  U01314: { on_destroy: x => {
    const n = Math.min(15, x.me.lp + x.foe.lp + Math.ceil(x.me.back.filter(c => x.card(c).at === '대지').length / 2));
    if (n > 0) x.pool(x.B.filter(u => u !== x.killer), n, 'DP→HP');
  } },
  U02170: { turn_start: aura },
  U02217: { turn_start: divine },
  U02221: { turn_start: divine },
  U02677: { on_attack: coinMove },
  U02837: { on_kill: x => {
    const t = x.other; if (!t || x.me.grave.length < 4) return;
    x.me.grave.splice(-4, 4);
    const u = born(x, t.lv % 2 ? '암흑광신도' : '다크템플러', 'next');
    if (u) x.equip(u, 'I00334');
  } },
  U02842: { on_kill: x => { const L = x.me.back[x.turn % 10 - 1]; if (L) { L.id = x.idOf('기암절벽', 'L'); L.made = true; } } },
  U02962: { on_attack: x => {
    const t = x.other; if (x.ap < 1 || !t) return;
    const before = x.st(t, 'ap'), n = Math.ceil(x.st(x.self, 'ap') / 2);
    x.add([t], { ap: -n });
    x.fx.bonus += Math.max(0, before - x.st(t, 'ap'));
  } },
  U03166: { on_attack: x => {
    if (x.ap < 1) return;
    for (const h of hand(x.me)) {
      const d = x.card(h); if (d.t === 'L') continue;
      if (permanentHandSoulChange(h,d,{coloredOnly:true})) return;
    }
  } },
  U03194: {
    on_attack: x => {
      const t = x.other; if (x.ap < 1 || !t || !(t.kills >= 1)) return;
      x.toBack([t]); t.acted = true;
      const P = x.S.players[t.owner], s = t.slot;
      x.morph([t], '순수한영혼');
      const n = P.field[s];
      if (n && n !== t) { n.acted = true; x.self.kills = (x.self.kills || 0) - 1; }   // 교체는 킬이 아님(엔진이 1 더함)
    },
    on_destroy: x => { x.foe.nextSoul.t -= x.self.kills || 0; },
  },
  U03221: { on_kill: x => { const n = x.mu(x.me) + (x.pureSoul('불') ? 1 : 0); if (n > 0) x.addT(x.B.slice(0, n), { hp: -3 }, 'permanent'); } },
  U03226: { on_attack: sevenSound },
  U03302: { on_attack: x => {
    if (x.ap < 2) return;
    const n = Math.floor(x.st(x.self, 'ap') / 2), e = nextFoe(x);
    x.add([x.self], { ap: -n });
    x.hp(e, n);
  } },
  U03331: { on_kill: x => {
    if (x.A.length > x.B.length) return;
    const u = x.A.find(u => u !== x.self && u.acted);
    if (u) { x.toBack([u]); u.acted = false; }
  } },
  U03339: { on_destroy: x => { const n = x.self.kills || 0, L = x.A.filter(u => u !== x.self); if (n) x.add(L, { hp: n }); x.grant(L, '광분공격'); } },
  U03377: { on_kill: revenge },
  U03383: { on_kill: x => { if (x.hand(x.foe).length >= x.hand(x.me).length) x.make('폭우', 'last', 1, true); } },
  U03522: { on_kill: x => { if (x.other) x.foe.nextSoul.t -= upkeep(x, x.other); } },
  U03704: { turn_start: aura },
  U03775: { on_kill: x => { const h = hand(x.foe).find(h => x.card(h).t === 'M'); if (h) dearer(x, h, false); } },
  U04085: { on_defend: x => { const a = x.d(x.self).aff; if (a && a !== '없음') x.fx.reduce += x.A.filter(u => u !== x.self && x.d(u).aff === a).length; } },
  U04370: { on_attack: stealStatus },
  U04391: { on_attack: stealStatus },
  U04430: { on_attack: stealStatus },
  U04457: { on_attack: stealStatus },
  U04479: {
    on_summon: x => {
      const u = x.self;
      x.status([u], '훈련', 6); x.status([u], '속박', 3);
      cross(x, u, x.foe);
    },
    on_soul_cost: x => {
      const u = x.self, s = u.st?.find(s => s.name === '속박');
      if (!s || s.left <= 0 || u.boundTurn === x.turn) return;
      if (cross(x, u, x.foe)) u.boundTurn = x.turn;
    },
  },
  U04615: { on_kill: winterParty },
  U04623: { on_kill: winterParty },
  U04640: { on_attack: soulFeed },
  U04667: { on_attack: soulFeed },
  U04789: { on_destroy: x => {
    const id = x.idOf('풍생수', 'U'), t = x.card({ id }).cost?.t || 0;
    const a = born(x, '풍생수', 'next'); if (a) setSoul(a, { a: { 물: t }, t });
    const b = born(x, '풍생수', 'next', false, x.foe.i); if (b) setSoul(b, { a: {}, t });
  } },
  U05029: { on_destroy: x => { const n = x.back(x.me, '물의근원지') + 1; x.add(x.B, { ap: -n, dp: -n, hp: -n }); } },
  U05049: { on_destroy: revive, on_summon: revived },
  U05077: { on_destroy: revive, on_summon: revived },
  U05124: { on_attack: mobius, on_destroy: soulExplo },
  U05128: { on_attack: mobius, on_destroy: soulExplo },
  U05274: { on_attack: killAllHeads },
  U05398: { on_attack: x => { const n = x.mu(x.me) + x.mu(x.foe); if (n) x.add([x.self], { ap: n }); } },
  U05407: { on_defend: x => { const t = x.other; if (t) x.hp(x.B.filter(u => u !== t), x.coins(t)); } },
  U05431: { on_kill: x => {
    if ((x.self.kills || 0) % 2) { const u = nextFoe(x, 1, true)[0]; if (u) for (const k of ['ap', 'dp', 'hp']) permSym(x, u, k, '▼'); }
    else { const u = nextAlly(x); if (u) for (const k of ['ap', 'dp']) permSym(x, u, k, '▲'); }
  } },
  U05487: { on_soul_cost: () => {} },   // 그로잉 상태(공통 상태 표)가 처리
  U05664: { on_defend: x => { const r = x.d(x.self).race; if (r && r !== '없음') x.fx.reduce += x.A.filter(u => u !== x.self && x.d(u).race === r).length; } },
  U05772: { on_kill: x => {
    if (x.me.hand[0]) return;
    const n = ['벨트', '문장', '반지', '검', '신발', '갑옷', '투구'][Math.max(1, Math.min(7, x.self.lv)) - 1];
    x.setHand(x.me, 0, newCard(x, x.idOf('알수없는' + n, 'I')));
  } },
  U06019: {
    on_destroy: x => {
      const u = x.self, k = soulOf(x, u);
      if (x.why === 'status' && x.S.midHit?.u !== u || k.t - colored(k) < 1 || x.handEmpty(x.me) < 1) return;
      reborn(x, k, (u.upd || 0) + 1, true);
    },
    on_summon: revived,
    turn_start: () => {},   // 그 턴 변화의 초기화는 핸드로 옮길 때 '그 턴만'으로 표시해 둠
  },
  U06163: { on_attack: oldMagicAtk, on_destroy: levelShift },
  U06167: { on_attack: oldMagicAtk, on_destroy: levelShift },
  U06237: {
    on_kill: x => { if (x.burn(x.me, d => d.n === '마법눈덩이', 1)) x.addT([x.self], { ap: 1, hp: 1 }, 'permanent'); },
    on_destroy: x => { const n = x.handEmpty(x.me); if (n) x.make('마법눈덩이', 'empty', n); },
  },
  U06367: { on_kill: x => {
    const t = x.other; if (!t || x.graveN(x.me, d => d.t === 'U') < 3) return;
    x.burn(x.me, d => d.t === 'U', 3);
    const u = t.lv % 2 ? born(x, '저주의성기사', 'next', false, x.me.i, 'U03994') : born(x, '다크프리스트', 'next', false, x.me.i, 'U04833');
    if (u) x.equip(u, 'I00819');
  } },
  U06441: { on_kill: x => { const u = x.A.find(u => u !== x.self && !u.item); if (u) x.equip(u, 'I00006'); } },
  U06488: { on_kill: x => { x.self.upd = (x.self.upd || 0) + 1; x.me.life += 1; } },
  U06505: { on_defend: x => { x.fx.reduce += Math.floor(new Set(x.me.back.map(c => x.card(c).at).filter(a => COLORS.includes(a))).size / 2); } },
  U06513: {
    shadowCost: pumpCost,
    on_defend: x => { if (x.other) x.other.sealed = x.other.sealed === 'perm' ? 'perm' : 'turn'; },
    on_summon: x => {
      const at = attr(x, x.self), h = hand(x.me).find(h => x.card(h).t === 'U' && x.card(h).at === at && hLv(x, h) <= x.self.lv);
      if (!h) return;
      const i = x.me.hand.indexOf(h); x.me.hand[i] = null;
      if (!x.summonAt(h.id, 'last')) x.me.hand[i] = h;
    },
  },
  U06531: { on_attack: pierce },
  U06554: { on_defend: x => { const a = x.other && x.d(x.other).aff; if (a && a !== '없음') x.fx.reduce += a === '다크로어' ? 2 : 1; } },
  U06594: { on_destroy: x => { const h = hand(x.me).find(h => x.card(h).t === 'U' && !h.gear); if (h) h.gear = 'I01409'; } },
  U06646: { on_destroy: x => {
    const n = x.handEmpty(x.me);
    const [name, id] = n === 0 ? ['환상낚시꾼', 'U04642'] : n <= 2 ? ['미스틱세이지', 'U05579'] : n <= 4 ? ['워터비스트', 'U03946'] : ['듀드티', 'U03547'];
    x.make(name, 'last', 1, false, x.me.i, id);
  } },
  U06735: { on_attack: x => { if (x.ap >= 1 && x.other && x.self.flips?.length && !heads(x.self)) x.set([x.other], { ap: 0 }); } },
  U06764: {
    on_attack: x => {
      if (x.ap < 1 || !x.other) return;
      const n = x.st(x.other, 'ap');
      if (n > x.raw(x.self, 'ap')) x.fx.power = n;   // 상대 AP로 공격. DP는 그대로 막음(원작)
    },
    on_destroy: x => { const k = x.killer; if (!k) return; if (k.lv < x.self.lv) x.kill([k]); else if (k.lv > x.self.lv) x.status([k], '고갈', 3); },
  },
  U06791: { on_destroy: x => { if (attr(x, x.self) === '대지' || x.d(x.self).aff === '헬시리온') x.addHand(x.me, newCard(x, x.idOf('아마포붕대', 'I'))); } },
  U06818: { on_defend: x => { if (x.other) x.fx.reduce += x.eq(x.other, '마법') ? 2 : 1; } },
  U06853: { on_soul_cost: soulRing },
  U06857: { on_soul_cost: soulRing },
  U06973: {
    on_defend: x => { const r = x.d(x.self).race; if (r && r !== '없음') x.fx.reduce += x.A.filter(u => u !== x.self && x.d(u).race === r).length; },
    on_kill: x => {
      const mine = hand(x.me).find(h => x.card(h).race === '에카마엘');
      const h = mine || hand(x.foe).filter(h => x.card(h).t === 'U').reduce((a, h) => (!a || hLv(x, h) < hLv(x, a) ? h : a), null);
      if (!h) return;
      for (const k of ['hm', 'lvOv', 'lvPerm', 'costOv', 'gear', 'gsk']) delete h[k];
      h.id = mine ? 'M03416' : 'U02893'; h.made = true;
    },
  },
  U07022: { on_attack: killAllHeads },
  U07070: { on_kill: x => { const h = hand(x.foe).find(h => x.card(h).t === 'I'); x.equip(x.self, h ? h.id : 'I00745'); } },
  U07096: { on_attack: drainStat, on_defend: drainLife },
  U07100: { on_attack: drainStat, on_defend: drainLife },
  U07106: {
    on_attack: coinMove,
    on_destroy: x => { const u = nextAlly(x, true), n = heads(x.self); if (u && n) x.status([u], '하급행운', n); },
  },
  U07166: {
    on_kill: x => {
      const t = x.other; if (!t) return;
      const odd = t.lv % 2, h = hand(odd ? x.me : x.foe).find(h => x.card(h).t === 'U' && !h.gear && (odd ? hLv(x, h) > t.lv : hLv(x, h) < t.lv));
      if (h) h.gear = odd ? 'I01400' : 'I01506';
    },
    on_defend: x => { const a = x.other && x.d(x.other).aff; if (a && a !== '없음') x.fx.reduce += a === '크룩스교국' ? 2 : 1; },
  },
  U07190: { on_kill: x => { if (x.self.item?.id !== 'I01512') x.equip(x.self, 'I01512'); }, on_defend: () => {} },   // 방어 감소는 선플라워(생명의꽃)를 낀 동안 아이템 행이 처리
  U07211: { on_kill: revenge },
  U07305: {
    on_attack: x => {
      const u = x.self;
      if (x.ap < 1) return;
      const m = u.shotMode || Math.min(3, heads(u));
      if (!m) return;
      u.shotMode = m;
      x.add(m === 3 ? x.B : [x.other, ...nextFoe(x, m)].filter(Boolean), { ap: -1, hp: -1 });
    },
    on_destroy: x => { const h = hand(x.me)[0]; if (!h) return; for (const k of ['hm', 'lvOv', 'lvPerm', 'costOv', 'gear', 'gsk']) delete h[k]; h.id = 'U06689'; h.made = true; },
  },
  U07337: {
    on_kill: x => { if (!x.self.item) x.equip(x.self, 'I00719'); },
    // 적 필드 카드 수 + 자신의 앞면 수가 짝수면 대지의전사, 홀수면 하늘의용사(원작). 적 필드가 꽉 차 있으면 없음. 내 필드가 꽉 차 있으면 맨 뒤 카드가 행동불능
    on_destroy: x => { const n = x.foe.field.filter(Boolean).length; if (n >= x.foe.field.length) return;
      const F = () => x.me.field.filter(u => u && u !== x.self).length, b = F(); x.make(['대지의전사', '하늘의용사'][(n + (x.self.flips || []).filter(Boolean).length) % 2], 'last', 1, true);
      if (F() === b) { const u = x.me.field.findLast(u => u && u !== x.self); if (u) u.acted = true; } },
  },
  U07375: {
    on_kill: x => {
      const id = x.self.card.id;
      if (x.me.soul.t <= x.foe.soul.t || x.A.some(u => u !== x.self && u.card.id === id)) return;
      const u = x.clone(x.self, x.me, 9, { stun: true });   // 자신 복사: 장착 아이템·능력치까지(원작)
      if (u) { u.kills = Math.max(0, (u.kills || 0) - 1); u.raceOv = '에카마엘'; x.me.soul.t = 0; }
    },
    on_summon: x => { x.status([x.self], '체인징컬러', 1); changingColor(x); },
    on_soul_cost: x => { if (x.has(x.self, '체인징컬러')) changingColor(x); },
  },
  U07545: {
    on_kill: x => { const h = hand(x.me).find(h => x.card(h).t === 'U' && !h.gear); if (h) h.gear = 'I00728'; },
    on_destroy: divineSpirit,
  },
  U07549: {
    on_attack: x => {
      if (x.ap < 1) return;
      const n = x.back(x.me, '곤륜'), h = hand(x.foe).find(h => x.card(h).t !== 'L' && hLv(x, h) <= n);
      if (h) dearer(x, h, true);
    },
    on_destroy: divineSpirit,
  },
  U07666: { on_attack: neutralPlus, on_kill: soulUse },
  U07670: { on_attack: neutralPlus, on_kill: soulUse },
  U07812: { on_attack: sevenSound },
  U07865: { on_attack: randomAttack },
  U07869: { on_attack: randomAttack },
  U07873: { on_attack: randomAttack },
  U07884: { on_attack: x => {
    if (!allHeads(x.self)) grantPerm(x, x.self, '혼란공격');
    else if (x.ap >= 1 && x.other) grantPerm(x, x.other, '혼란공격');
  } },
  U07947: { on_soul_cost: () => {} },   // 그로잉 상태가 처리
  U07951: { on_soul_cost: () => {} },
  U08033: { on_attack: neutralAp, on_kill: soulUse, on_destroy: reviveFull, on_summon: revivedFull },
  U08037: { on_attack: neutralAp, on_kill: soulUse, on_destroy: reviveFull, on_summon: revivedFull },
  U08148: { on_destroy: x => {
    if (x.killer) x.killer.atOv = '암흑';
    const u = nextAlly(x); if (u) u.atOv = '암흑';
    x.addHand(x.me, newCard(x, 'L00236'));
  } },
  U08354: { on_attack: x => tactic(x, '일반방어'), on_defend: x => tactic(x, '일반공격') },
  U08358: { on_attack: x => tactic(x, '일반방어'), on_defend: x => tactic(x, '일반공격') },
  U08362: { on_attack: x => tactic(x, '일반방어'), on_defend: x => tactic(x, '일반공격'), on_soul_cost: () => {} },   // 금욕 상태는 공통 상태 표
  U08440: { on_attack: kendScale, on_destroy: drill },
  U08444: { on_attack: kendScale, on_destroy: drill },
  U08477: { on_soul_cost: volume },
  U08481: { on_soul_cost: volume },
  U08505: {
    on_soul_cost: x => {
      const u = x.self; if (!x.has(u, '탐식의시간') || !u.item) return;
      const it = u.item, n = Math.floor(x.nlen(x.card(it)) / 2);
      u.mods = u.mods.filter(m => m.src !== it.id);
      if (u.gsk?.src === it.id) u.gsk = null;
      u.item = null;
      if (n) x.addT([u], { ap: n, hp: n }, 'permanent');
    },
    on_attack: x => {
      const u = x.self, n = x.burn(x.me, d => d.t === 'I', 999);
      if (u.item) return;
      x.equipNow(u, 'I01727');
      if (u.item && n) u.mods.push({ s: 'ap', d: n, until: 'equip', src: 'I01727' }, { s: 'hp', d: n, until: 'equip', src: 'I01727' });
    },
  },
  U08524: {
    on_kill: x => {
      const t = x.other; if (!t || t.lv > 2) return;
      const d = t.dmg; t.dmg = 0; const n = x.st(t, 'hp'); t.dmg = d;
      if (n) x.add([x.self], { hp: n });
    },
    on_soul_cost: x => {
      if (!x.has(x.self, '끔찍한포식')) return;
      const u = x.A.find(u => u !== x.self); if (!u) return;
      const n = Math.ceil(x.nlen(x.d(u)) / 2);
      x.kill([u]);
      if (!x.live(u) && n) x.addT([x.self], { ap: n, hp: n }, 'permanent');
    },
  },
  U08577: { on_defend: x => { x.fx.reduce += x.B.filter(u => u.st?.length).length; } },
  U08600: {
    on_attack: pierce,
    on_destroy: x => {
      x.foe.grave.push(newCard(x, 'U00103'));
      const h = hand(x.me).find(h => { const d = x.card(h); return d.t === 'U' && (d.race === '캣' || d.aff === '스튜던트'); });
      const n = Math.min(3, x.grave(x.foe, '카투칸'));
      if (h && n) (h.hm = h.hm || []).push({ s: 'ap', d: n, perm: false }, { s: 'hp', d: n, perm: false });
    },
  },
  U08619: {
    on_attack: x => {
      const n = landSum(x, '강자의왕국', '고블린왕국');
      if (!hand(x.me).some(h => h.id === 'U04218')) {
        const c = newCard(x, 'U04218');
        if (n) c.hm = [{ s: 'ap', d: n, perm: true }, { s: 'hp', d: n, perm: true }];
        x.addHand(x.me, c);
      } else {
        const u = born(x, '고블린', 'last', false, x.me.i, 'U04218');
        if (u && n) x.addT([u], { ap: n, hp: n }, 'permanent');
      }
    },
    on_defend: x => territory(x, '강자의왕국', '고블린왕국'),
  },
  U08623: {
    on_attack: x => {
      const w = x.A.find(u => u.card.id === 'U03925');
      if (w) { if (w.item?.id !== 'I00758') x.equip(w, 'I00758'); return; }
      const n = landSum(x, '지나간자리', '솟아난호수') + 1, u = born(x, '샌드웜', 'last', false, x.me.i, 'U03925');
      if (u) { u.lv = n; u.base.ap = n; u.base.hp = n; u.dmg = 0; }
    },
    on_defend: x => territory(x, '지나간자리', '솟아난호수'),
  },
  U08658: { on_destroy: sealPower },
  U08662: { on_destroy: sealPower },
};

// 아군 백필드 지형이 가장 많이 생성하는 유소울 속성으로 영구 변경
function changingColor(x) {
  const n = {};
  for (const L of x.me.back) for (const [k, v] of Object.entries(x.card(L).prod?.a || {})) if (v > 0) n[k] = (n[k] || 0) + v;
  const max = Math.max(0, ...Object.values(n));
  if (max && n[attr(x, x.self)] !== max) x.self.atOv = Object.keys(n).find(k => n[k] === max);
}
