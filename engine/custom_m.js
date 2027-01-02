import { permanentHandSoulChange, temporaryHandDiscount } from './hand.js';
// M조 유닛 직접 코드. 키를 쓰면 그 카드의 해당 시점 effects.json 행 전부를 대신함.
// 에피소드 1~3 카드 번호 범위(data/cards_full.csv '에피소드' 열에서 뽑음)
import { pawangName, PAWANG_LATE } from './series.js';
const EP13 = [["I",1,309],["L",1,40],["M",1,69],["M",71,150],["M",152,204],["M",206,211],["M",213,235],["M",238,249],["M",1992,1997],["U",1,498],["U",3920,3925],["U",4351,4357]];
const ep13 = id => EP13.some(([p, a, b]) => id[0] === p && +id.slice(1) >= a && +id.slice(1) <= b);
const COLORS = ['불', '물', '숲', '금속', '대지', '빛', '암흑'];
const sum = o => Object.values(o || {}).reduce((a, b) => a + b, 0);
const atk = x => x.ap >= 1 && !!x.other;                       // 공격 쪽이 상대에게 거는 효과는 AP 1 이상
const newCard = (x, id) => ({ id, k: x.S.uid++, made: true });
const firstHand = (x, P, f) => P.hand.find(h => h && f(x.card(h), h));
const hand = P => P.hand.filter(Boolean);
const handHas = (x, P, name) => hand(P).some(h => x.card(h).n === name);
const room = P => P.hand.filter(Boolean).length < 6;
const affOf = (x, h) => h.affOv ?? x.card(h).aff;
// 핸드 유닛 능력치 변화(영구가 아니면 올린 그 턴까지)
const hm = (h, spec, perm = false) => { h.hm = h.hm || []; for (const [s, d] of Object.entries(spec)) if (d) h.hm.push({ s, d, perm }); };
// 핸드 카드 레벨 감소: 무소울부터, 최소 min (기존 핸드 레벨 감소 효과와 같은 episodeBack 방식)
const lowerHand = (x,h,min,permanent=false) => {
  const lv=h.lvOv??x.card(h).lv;
  if(!(permanent?permanentHandSoulChange(h,x.card(h),{min}):temporaryHandDiscount(h,x.card(h),min)))return;
  x.S.log.push({e:'handFx',p:x.me.i,id:h.id,op:'modify_level',fromLv:lv,toLv:h.lvOv});
};
// 필드 유닛의 소울 구성(유소울 a, 총량 t)
const soulOf = (x, u) => {
  const d = x.card(u.card), k = u.soulOv || (u.ncs ? { a: {}, t: d.cost?.t || 0 } : u.card.costOv || d.cost) || { a: {}, t: 0 };
  return { a: { ...k.a }, t: k.t + (u.neutralAdd || 0) };
};
const setSoul = (u, k) => { u.soulOv = k; delete u.neutralAdd; };
const colorOf = (x, u) => { const at = x.card(u.card).at; return COLORS.includes(at) ? at : null; };
const neutralOf = (x, u) => { const k = soulOf(x, u); return Math.max(0, k.t - sum(k.a)); };
const gainColored = (x, u) => {                                 // 속성 유소울 +1 (레벨 +1) 영구
  const at = colorOf(x, u), k = soulOf(x, u); if (at) k.a[at] = (k.a[at] || 0) + 1; k.t++; setSoul(u, k);
  u.lv++; if (u.lvBack != null) u.lvBack++;
  x.S.log.push({ e: 'level', p: u.owner, slot: u.slot, lv: u.lv });
};
const colorToUp = (x, u) => {                                   // 유소울 1 → 유지비 1
  const k = soulOf(x, u), at = k.a[colorOf(x, u)] > 0 ? colorOf(x, u) : Object.keys(k.a).find(a => k.a[a] > 0); if (!at) return;
  k.a[at]--; setSoul(u, k); u.upd = (u.upd || 0) + 1;
};
const upToColor = (x, u) => {                                   // 유지비 1 → 유소울 1
  const k = soulOf(x, u), at = colorOf(x, u); if (!at || x.up(u) <= 0 || k.t <= sum(k.a)) return;
  k.a[at] = (k.a[at] || 0) + 1; setSoul(u, k); u.upd = (u.upd || 0) - 1;
};
// 만들고 새로 생긴 유닛을 돌려줌
const spawn = (x, name, where, stun = false, cid) => {
  const before = new Set(x.me.field);
  x.make(name, where, 1, stun, x.me.i, cid);
  return x.me.field.find(u => u && !before.has(u)) || null;
};
const frailK = x => x.has(x.self, '허약') ? 2 : 1;
const healHit = (x, n) => { x.self.dmg -= Math.min(n * frailK(x), x.fx.hpDmg); };   // 데미지 뒤 시점의 '데미지 감소'

// ---- 카드 묶음 ----
const divine = x => { const at = x.d(x.self).at, n = hand(x.me).filter(h => x.card(h).t === 'U' && x.card(h).at === at).length; x.add([x.self], { ap: n, hp: n }); };
const stealStatus = x => {
  const o = x.other; if (!atk(x) || !o.st?.length) return;
  const s = o.st.shift();
  if (!o.st.length) { o.stCoin = null; o.stCoinSet = null; }
  x.S.log.push({ e: 'statusGone', p: o.owner, slot: o.slot, name: s.name, why: 'remove' });
  const n = x.mu(x.me); if (n > 0) x.status([x.self], s.name, n);
};
const partyKill = x => { for (const u of x.me.field) if (u && u.kind === 'U') gainColored(x, u); };
const moebius = x => { if (!atk(x)) return; const n = x.up(x.self); x.add(x.B.filter(u => x.live(u) && x.skill(u) !== '일반공격'), { ap: -n, dp: -n, hp: -n }); };
const soulExplo = x => x.grant([...x.A, ...x.B].filter(u => u !== x.self && x.live(u) && u.lv <= x.self.lv), '자폭공격');
const sameRaceField = x => { const r = x.d(x.self).race; return r && r !== '없음' ? x.A.filter(u => u !== x.self && x.live(u) && x.d(u).race === r) : []; };
const kitSoulRing = x => {
  const u = x.self; if (!x.has(u, '소울링')) return;
  const odd = (x.me.deck.length % 10) % 2 === 1;
  if (u.lv < 5) { if (odd) u.upd = (u.upd || 0) + 1; else gainColored(x, u); }
  else if (odd) upToColor(x, u); else colorToUp(x, u);
};
const episodeAttack = x => { if (x.ap >= 1) for (const h of hand(x.me)) if (x.card(h).t !== 'L' && ep13(h.id)) lowerHand(x, h, 1); };
const levelShift = x => { for (const h of hand(x.me)) if (x.card(h).t !== 'L') lowerHand(x, h, 1); };
const volume = x => {
  const u = x.self; if (!x.has(u, '볼륨셀렉트')) return;
  const n = Math.floor(x.handEmpty(x.me) / 2);
  x.add([u], { ap: n, hp: n });
  if (n <= 1) gainColored(x, u); else colorToUp(x, u);
};
const soulUseAtk = x => { if (x.ap >= 1) x.fx.bonus += neutralOf(x, x.self); };
const soulUseKill = x => {
  if (x.ap < 1) return;
  const u = x.self, at = colorOf(x, u); if (!at || neutralOf(x, u) <= 0) return;
  const k = soulOf(x, u); k.a[at] = (k.a[at] || 0) + 1; setSoul(u, k);
};
const randomAtk = x => {
  const a = ['장비', '마법', '야수'][Math.floor(x.S.rng.next() * 3)];
  x.self.eqOv = [a];
  if (atk(x) && x.eq(x.other, a)) x.status([x.other], '스턴', 2);
};
const clanDef = (x, big) => { const o = x.other; if (!o) return; const a = x.d(o).aff; if (a && a !== '없음') x.fx.reduce += big.includes(a) ? 2 : 1; };

export default {
  U00560: { on_defend: x => { const o = x.other; if (o && o.lv >= x.self.lv && x.eq(o, '야수')) x.fx.reduce += 999; } },
  U02115: { on_attack: x => {
    const o = x.other; if (!atk(x) || !(o.kills > 0)) return;
    x.set([o], { ap: 0, dp: 0 });
    x.toHand([o]);
    if (!x.live(o)) x.self.kills--;   // 핸드 이동은 킬이 아님(game.js가 사라진 상대를 킬로 셈)
  } },
  U02215: { turn_start: divine },
  U02219: { turn_start: divine },
  U02520: { on_attack: x => {
    const n = pawangName(x); if (!(x.ap >= 1) || !n) return;
    const u = x.self, k = PAWANG_LATE[n], id = x.idOf(n, 'I'); x.equip(u, id);
    x.afterAttack(() => { if (k && x.live(u) && u.item?.id === id) x.add([u], { [k]: -1 }); });   // 낀 그 턴에는 상성 보너스가 늦음(원작)
  } },
  U02787: { on_destroy: x => {
    const pick = L => L[Math.floor(x.S.rng.next() * L.length)];
    if (!x.me.hand[0]) {
      const n = pick(['해골투척', '영혼교체', '홀오브어비스', '야칼의선택', '데스코덱']), id = x.idOf(n);
      if (id) x.setHand(x.me, 0, x.cardAt(id, x.S.cards[id].lv || 0, true));
    } else {
      const u = spawn(x, pick(['본드래곤', '타락천사', '스컬아머킹', '둠로드', '스컬둠터틀', '하데스', '흑련', '아이바']), 'next', true);
      if (u) u.ncs = true;
    }
  } },
  U02839: { on_kill: x => {
    const i = x.foe.hand.findIndex(h => h && x.card(h).t === 'M'), h = hand(x.me)[0];
    if (i >= 0 && h) { const c = { ...h, k: x.S.uid++, made: true }; if (x.card(h).t === 'U') { const n = h.lvOv ?? x.card(h).lv; c.costOv = { a: {}, t: n }; c.lvOv = n; c.lvPerm = true; x.setHandUp(c, n); } x.setHand(x.foe, i, c); }   // 복사본의 소울은 모두 무소울(원작)
  } },
  U03192: {
    on_attack: x => { if (x.ap >= 1) x.fx.bonus += hand(x.me).filter(h => ['I', 'M'].includes(x.card(h).t)).length; },
    on_destroy: x => {
      const id = x.self.card.id;
      if (x.self.item) { x.addHand(x.me, newCard(x, id)); return; }
      const i = x.me.hand.findIndex(h => h && x.card(h).t === 'I'); if (i < 0) return;
      const cd = x.S.cards[id], cost = { a: { ...cd.cost.a }, t: cd.cost.t }, at = Object.keys(cost.a).find(a => cost.a[a] > 0);
      const h = newCard(x, id);
      if (at) { cost.a[at]--; cost.t--; Object.assign(h, { lvOv: cd.lv - 1, lvPerm: true, costOv: cost }); }
      x.setHand(x.me, i, h);
    },
  },
  U03219: { on_kill: x => {
    const t = x.A.find(u => u.slot > x.self.slot && x.live(u) && !u.acted && !x.stun(u)); if (!t) return;
    const slot = t.slot, water = x.pureSoul('물');
    x.morphTo(t, x.self.card.id);
    const u = x.me.field[slot];
    if (u && u !== t && !water) colorToUp(x, u);
  } },
  U03224: { on_attack: x => {
    if (x.ap < 1) return;
    const metal = x.pureSoul('금속'), u = spawn(x, '전투마', 'next'); if (!u) return;
    const same = x.other && x.raw(x.other, 'ap') === x.raw(u, 'ap');
    if (!metal) x.status([u], '데스', 1);
    if (same) x.equip(u, x.idOf('철제안장', 'I'));
  } },
  U03298: { on_destroy: x => {
    let n = x.self.kills || 0;
    for (let i = 0; i < x.me.hand.length && n > 0 && x.me.back.length < x.S.opt.backfield; i++) {
      const h = x.me.hand[i]; if (!h || x.card(h).t !== 'L' || x.card(h).lp !== 1) continue;
      x.me.hand[i] = null; x.me.back.push(h); x.S.log.push({ e: 'terrain', p: x.me.i, id: h.id }); n--;
    }
  } },
  U03345: { on_attack: x => {
    if (!atk(x) || x.raw(x.other, 'ap') < x.st(x.self, 'hp')) return;
    const i = x.me.back.findIndex(L => x.card(L).n === '파도지대'); if (i < 0) return;   // 바꿀 파도지대가 있을 때만 상대 AP/DP=0(원작). 바꾼 지형은 소각장으로
    x.me.grave.push(x.me.back[i]); x.me.back[i] = { id: x.idOf('바닷속풍경', 'L'), k: x.S.uid++, made: true };
    x.set([x.other], { ap: 0, dp: 0 });
  } },
  U03380: { on_attack: x => { if (x.ap >= 1 && x.other && x.kind(x.other) !== x.kind(x.self)) x.add([x.self], { ap: 1, hp: 1 }); } },
  U03402: { on_attack: x => {
    const dp = x.st(x.self, 'dp'); if (x.ap < 1 || dp <= 0) return;
    x.set([x.self], { dp: 0 }); x.add([x.self], { hp: dp + 1 });
  } },
  U03617: { on_attack: x => {
    if (!atk(x)) return;
    const n = Math.ceil(x.st(x.self, 'ap') / 2), before = x.st(x.other, 'ap');
    x.add([x.other], { ap: -n });
    x.add([x.self], { ap: before - x.st(x.other, 'ap') });
  } },
  U03746: { on_attack: x => { if (atk(x)) x.fx.bonus += x.neutral(x.other); } },
  U04051: { drop: ['on_soul_cost'], states: { 랜덤코인: { start: x => x.coinSet([x.self], 1 + (x.me.grave.length + x.foe.grave.length + 10 - x.foe.back.length) % 5) } } },   // 두 소각장 장수 + 상대 백필드 빈칸(원작)
  U04333: { on_soul_cost: x => {
    if (x.has(x.self, '포비든소울') && !x.pureSoul(x.d(x.self).at) && !x.self.noAbility) { x.self.noAbility = true; x.S.log.push({ e: 'abilityGone', p: x.self.owner, slot: x.self.slot }); }
  } },
  U04405: { on_attack: stealStatus },
  U04443: { on_attack: stealStatus },
  U04468: { on_destroy: x => {
    const f = x.self.flips; if (!f) return;
    const up = sum(f), id = x.idOf('양수험생', 'U');
    for (const [P, n] of [[x.foe, up], [x.me, f.length - up]]) {
      let k = n;
      for (let i = 0; i < P.hand.length && k > 0; i++) if (P.hand[i]) { x.setHand(P, i, x.cardAt(id, x.S.cards[id].lv, false)); k--; }
    }
  } },
  U04519: { on_attack: x => { if (atk(x) && (x.colored(x.other) === 0 || x.neutral(x.other) === 0)) x.kill([x.other]); } },
  U04583: { on_defend: x => { const a = x.d(x.self).aff; if (a && a !== '없음') x.fx.reduce += x.A.filter(u => u !== x.self && x.d(u).aff === a).length; } },
  U04847: { on_damaged: x => { const a = x.d(x.self).aff; if (a && a !== '없음') healHit(x, x.A.filter(u => u !== x.self && x.d(u).aff === a).length); } },
  U04619: { on_kill: partyKill },
  U04627: { on_kill: partyKill },
  U04653: { on_attack: x => {
    const o = x.other; if (!atk(x)) return;
    const n = o.st?.length || 0;
    if (n === 1) { x.grant([o], '일반공격'); o.acted = true; x.toBack([o]); x.fx.noCounter = true; }
    else if (n === 2) { x.toDeck([o]); if (!x.live(o)) x.self.kills--; }
    else if (n === 3) x.kill([o]);
  } },
  U04763: { on_attack: x => { if (atk(x)) x.fx.bonus += x.neutral(x.other); } },
  U05027: {
    on_kill: x => { const id = x.idOf('죽음의대지', 'L'); for (let i = 0; i < (x.other?.lv || 0); i++) x.me.grave.push(newCard(x, id)); },
    on_destroy: x => {
      let n = 0; if (x.me.grave.length < 3) return;
      x.burn(x.me, d => { n += x.nlen(d); return true; }, 3);
      const from = x.killer && x.B.includes(x.killer) ? x.killer.slot : 0;
      const L = x.B.filter(u => x.live(u)); x.pool([...L.filter(u => u.slot >= from), ...L.filter(u => u.slot < from)], n, 'AP→DP→HP');   // 공격한 유닛부터 뒤로, 남으면 맨 앞부터(원작)
    },
  },
  U05122: { on_attack: moebius, on_destroy: soulExplo },
  U05126: { on_attack: moebius, on_destroy: soulExplo },
  U05393: { on_kill: x => { if (x.other) x.make(x.other.lv <= x.self.lv ? '파이어볼' : '파이어링', 'last', 1, true); } },
  U05401: { on_defend: x => { const n = x.B.filter(u => x.live(u) && x.skill(u) !== '일반공격').length; x.add([x.self], { ap: n, hp: n }); } },
  U05405: { on_defend: x => { const n = hand(x.me).filter(h => x.card(h).t === 'M').length; x.add([x.self], { ap: n, hp: n }); x.grant([x.self], '재생능력'); } },
  U05419: { on_defend: x => { if (x.other && x.raw(x.other, 'ap') <= (x.raw(x.self, 'dp') + x.st(x.self, 'hp')) / 2) x.fx.reduce += 999; } },
  U05433: { on_attack: x => {
    if (!atk(x)) return;
    const k = x.other.kills || 0, n = k + 1;
    if (k % 2) x.add(x.A.filter(x.live), { ap: n, hp: n });
    else for (const h of hand(x.me)) if (x.card(h).t === 'U') hm(h, { ap: n, hp: n });
  } },
  U05626: { on_attack: x => { if (atk(x)) x.fx.staged = true; } },
  U06165: { on_attack: episodeAttack, on_destroy: levelShift },
  U06169: { on_attack: episodeAttack, on_destroy: levelShift },
  U06373: { on_defend: x => { const n = hand(x.me).length; x.add([x.self], { ap: n, hp: n }); x.grant([x.self], '재생능력'); } },
  U06453: {
    on_attack: x => { const k = x.kind(x.self); if (x.ap >= 1 && k) x.fx.bonus += x.A.filter(u => u !== x.self && x.live(u) && !u.noAbility && x.kind(u) === k).length; },
    on_defend: x => { if (x.other?.st?.length) x.fx.reduce += 2; },
  },
  U06486: { on_destroy: x => {
    const is = L => x.card(L).n === '동물의휴식처'; if (!x.me.back.some(is)) return;
    x.dropLands(x.me, is, 1);
    const n = x.me.back.length; if (!n) return;
    const u = spawn(x, '숲지킴이', 'last'); if (u) { u.base.ap = n; u.base.hp = n; }
  } },
  U06525: { on_damaged: x => { if (x.other && x.other.lv <= x.self.lv) healHit(x, 1); } },
  U06550: { on_defend: x => clanDef(x, ['연합국']) },
  U06556: { on_defend: x => clanDef(x, ['크룩스교국', '크롯스교국']) },
  U06669: { on_soul_cost: x => { const at = colorOf(x, x.self); if (at) x.me.soul.a[at] = (x.me.soul.a[at] || 0) + 1; x.me.soul.t += 1; } },
  U06688: {
    on_kill: x => {
      x.addT(x.A.filter(u => x.live(u) && x.d(u).n === '라테프트'), { ap: 1, hp: 1 }, 'permanent');
      for (const h of hand(x.me)) if (x.card(h).n === '라테프트') hm(h, { ap: 1, hp: 1 }, true);
    },
    on_destroy: x => {
      if ((x.self.kills || 0) < 2 || !room(x.me)) return;
      const G = x.me.grave;
      let i = G.findLastIndex(c => c !== x.self.card && x.card(c).t === 'U' && ['라테프트', '잉그롯테'].includes(x.card(c).n));
      if (i < 0) i = G.lastIndexOf(x.self.card);
      if (i < 0) return;
      const [c] = G.splice(i, 1); x.addHand(x.me, newCard(x, c.id));
    },
  },
  U06715: { on_defend: x => {
    const s = x.self.st?.find(s => s.name === '예지');
    if (!x.other || !s || s.left <= 0 || x.raw(x.other, 'ap') < 6) return;
    s.left--; x.fx.reduce += Math.max(0, x.st(x.other, 'ap') - x.st(x.self, 'dp'));   // 추가 데미지는 그대로
  } },
  U06748: { on_attack: x => {
    const o = x.other; if (!atk(x)) return;
    x.fx.bonus += x.st(o, 'dp'); x.fx.ignoreDp = true;
    if (['★', '▲'].includes(o.sym.dp)) o.sym = { ...o.sym, dp: '' };
    o.mods = o.mods.filter(m => !(m.s === 'sym:dp' && ['★', '▲'].includes(m.sym)));
    o.mods.push({ s: 'dp', set: -1, until: 'perm', post: !!o.flips });
  } },
  U06789: { on_destroy: x => { const d = x.d(x.self); if (d.at === '물' && d.race === '일루젼') x.addHand(x.me, newCard(x, 'U04724')); } },   // 윈드메이커A
  U06803: { on_destroy: x => { const d = x.d(x.self); if (d.at === '물' && d.race === '펭귄') x.addHand(x.me, newCard(x, x.idOf('펭귄방패', 'I'))); } },
  U06851: { on_soul_cost: kitSoulRing },
  U06855: { on_soul_cost: kitSoulRing },
  U07037: {
    on_attack: x => {
      if (x.ap < 1) return;
      const r = x.d(x.self).race; if (!r || r === '없음') return;
      x.add(sameRaceField(x), { ap: 1, hp: 1 });
      for (const h of hand(x.me)) if (x.card(h).t === 'U' && x.card(h).race === r) hm(h, { ap: 1, hp: 1 });
    },
    on_defend: x => { x.fx.reduce += sameRaceField(x).length; },
  },
  U07098: {
    on_attack: x => {
      const o = x.other; if (!atk(x)) return;
      x.drain(o, 'ap');
      if (o.lv < x.self.lv) x.addT([x.self], { ap: 1 }, 'permanent');
    },
    on_defend: x => {
      const o = x.other; if (!o) return;
      x.drain(o, 'hp');
      if (o.lv < x.self.lv) x.addT([x.self], { hp: 1 }, 'permanent');
    },
  },
  U07102: { on_attack: x => {
    if (x.ap < 1) return;
    const u = x.A.find(u => u !== x.self && x.live(u) && x.d(u).n === '상냥한천사'); if (u) x.add([u], { ap: 3, hp: 3 });
    const h = firstHand(x, x.me, d => d.t === 'U' && d.n === '상냥한천사'); if (h) hm(h, { ap: 1, hp: 1 });
  } },
  // 방어·파괴 행은 장착 아이템 왕의성배(성배의축복)의 기술 설명 → 유닛 자체 효과 없음(아이템 행이 처리)
  U07193: { on_kill: x => x.equip(x.self, x.idOf('왕의성배', 'I')), on_defend: () => {}, on_destroy: () => {} },
  U07286: {
    on_kill: x => { const h = x.foe.hero?.shift(); if (h) x.S.log.push({ e: 'heroPoint', p: x.foe.i, name: h.n, c: 0 }); },
    on_destroy: x => {
      const a = hand(x.me)[0], b = hand(x.foe)[0];
      const odd = h => !h || x.card(h).t === 'L' ? 0 : (h.lvOv ?? x.card(h).lv) % 2;
      if (odd(a) !== odd(b)) return;
      const c = [...x.me.grave].reverse().find(c => c !== x.self.card && x.card(c).t === 'U'); if (!c) return;
      if (spawn(x, x.card(c).n, 'last', false, c.id)) x.me.grave.splice(x.me.grave.indexOf(c), 1);
    },
  },
  U07325: { on_kill: x => {
    const o = x.other; if (!o || o.lv > x.self.lv) return;
    const d = o.dmg; o.dmg = 0; const hp = x.st(o, 'hp'); o.dmg = d;
    x.add([x.self], { hp: Math.floor(hp / 2) });
    if (x.up(x.self) > 0) x.self.upd = (x.self.upd || 0) - 1;
    gainColored(x, x.self);
  } },
  U07346: { on_kill: x => { if (x.other && x.other.lv <= x.self.lv && x.me.hand[0]) x.setHand(x.me, 0, x.cardAt(x.idOf('레바테인', 'I'), 1, false)); } },
  U07547: {
    on_attack: x => {
      const o = x.other; if (!atk(x)) return;
      if (['석화', '매료', '순화', '기술간파', '환상봉인', '환상제어'].some(s => x.skill(o).startsWith(s))) x.kill([o]);
    },
    atkHit: x => { const o = x.other; if (atk(x) && o && x.live(o) && x.st(o, 'hp') > 0) x.add([o], { ap: -2 }); },   // 쓰러뜨리지 못했을 때만, 데미지 뒤에(원작)
    on_destroy: x => {
      const n = { 암흑: '견야차', 불: '아그니', 물: '북해빙병', 숲: '팬더', 금속: '보라매', 대지: '몽식맥', 빛: '선학' }[x.d(x.self).at]; if (!n) return;
      const u = spawn(x, n, 'last'); if (u) u.lv = 2;
    },
  },
  U07664: { on_attack: soulUseAtk, on_kill: soulUseKill },
  U07668: { on_attack: soulUseAtk, on_kill: soulUseKill },
  U07756: { on_kill: x => {
    const id = x.idOf('산타복', 'I');
    if (x.self.item?.id !== id) return x.equip(x.self, id);
    const u = x.A.find(u => u !== x.self && x.live(u) && !u.acted && !x.stun(u) && !u.item); if (u) x.equip(u, id);
  } },
  U07803: { atkHit: x => {   // 조롱공격은 데미지 뒤, 살아 있는 상대만(12-18 사용자 확정)
    if (!atk(x) || !x.other || !x.live(x.other)) return;
    const h = x.st(x.other, 'hp'); if (h <= 1) return;
    x.set([x.other], { hp: 1 }); x.add([x.other], { ap: h - 1 });
  } },
  U07863: { on_attack: randomAtk },
  U07867: { on_attack: randomAtk },
  U07871: { on_attack: randomAtk },
  U07875: { on_attack: randomAtk },
  U07945: { on_destroy: x => { const k = x.killer; if (k && x.live(k) && k.lv <= x.self.lv + 2) { x.toHand([k]); x.noTemp(k.card); } } },
  U07949: { on_soul_cost: () => {} },   // 성장은 '그로잉' 상태가 처리(effects.js STATUS) — 행은 그 상태의 설명
  U08030: {
    on_attack: x => { if (!x.foe.grave.some(c => x.card(c).t === 'I')) x.fx.bonus += 2; },
    on_destroy: x => {
      const i = x.foe.grave.findLastIndex(c => x.card(c).t === 'I'); if (i < 0 || !room(x.me)) return;
      const [c] = x.foe.grave.splice(i, 1); x.addHand(x.me, x.cardAt(c.id, x.card(c).lv, true));
    },
  },
  U08053: { on_destroy: x => {
    x.swapLand(x.me, '켈타인의성', '만월의밤');
    const n = x.back(x.me, '만월의밤'), u = x.A.find(u => u.slot > x.self.slot && x.live(u));
    if (u) x.add([u], { ap: n, hp: n });
  } },
  U08101: { on_attack: x => { if (atk(x)) { const a = x.st(x.other, 'ap'), h = x.st(x.other, 'hp'); x.set([x.other], { ap: h, hp: a }); } } },
  U08176: {
    on_attack: x => {
      if (x.ap < 1) return;
      const h = firstHand(x, x.me, d => d.t === 'U'); if (!h) return;
      h.affOv = x.d(x.self).aff; hm(h, { ap: 1 });
    },
    on_destroy: x => {
      const h = x.me.hand[0]; if (!h) return;
      const d = x.card(h);
      if (d.t !== 'U' || affOf(x, h) !== x.d(x.self).aff || (h.lvOv ?? d.lv) > x.self.lv) return;
      const u = spawn(x, d.n, 'next', false, h.id); if (!u) return;
      x.me.hand[0] = null;
      for (const m of h.hm || []) u.mods.push({ s: m.s, ...(m.set != null ? { set: m.set } : { d: m.d }), until: m.perm ? 'perm' : 'turn', src: 'hand' });
    },
  },
  U08206: {
    on_kill: x => {
      const lv = x.other?.lv; if (!(lv >= 1)) return;
      x.equip(x.self, x.idOf(lv <= 2 ? '제압의길' : lv <= 4 ? '제압의권위' : lv <= 6 ? '제압의권능' : '제압의보호', 'I'));
    },
    on_soul_cost: x => { if (x.has(x.self, '켄드제압')) for (const h of hand(x.me)) if (['U', 'I', 'M'].includes(x.card(h).t)) lowerHand(x, h, 2, true); },
  },
  U08453: {
    on_attack: x => {
      if (x.ap < 1) return;
      const n = !handHas(x, x.me, '드릴') ? '드릴' : !handHas(x, x.me, '클리어키') ? '클리어키' : null;
      if (n) x.addHand(x.me, newCard(x, x.idOf(n, 'I')));
    },
    on_defend: x => { x.fx.reduce += hand(x.me).filter(h => ['드릴', '클리어키'].includes(x.card(h).n)).length; },
  },
  U08479: { on_soul_cost: volume },
  U08483: { on_soul_cost: volume },
  U08563: {
    on_attack: x => {
      if (!atk(x)) return;
      const id = x.idOf('잭오랜턴', 'I'), t = x.B.find(u => x.live(u) && u.item?.id === id);
      if (t) return x.kill([t]);
      const u = x.B.find(u => x.live(u) && !u.item); if (u) x.equip(u, id);
    },
    on_destroy: x => {
      const id = x.idOf('잭오랜턴', 'I'), n = x.burn(x.foe, (d, c) => c.id === id, 99);
      if (n) x.addT(x.B.filter(x.live), { ap: -n, dp: -n }, 'permanent');
    },
  },
  U08598: {
    on_attack: x => { if (atk(x)) x.fx.staged = true; },
    on_destroy: x => {
      x.foe.grave.push(newCard(x, x.idOf('카투칸', 'U')));
      const n = Math.min(3, x.grave(x.foe, '카투칸'));
      const h = firstHand(x, x.me, (d, h) => d.t === 'U' && (d.race === '캣' || affOf(x, h) === '스튜던트'));
      if (h) hm(h, { ap: n, hp: n });
    },
  },
  U08607: { on_destroy: x => { x.addHand(x.me, newCard(x, x.idOf('바이스베리어', 'I'))); } },
  U08621: {
    on_attack: x => {
      if (x.A.some(u => x.d(u).n === '만드라로즈' && x.d(u).rk === 'B')) return;
      const n = x.back(x.me, '숲의안식처') + x.back(x.me, '세계수의그늘');
      const u = spawn(x, '만드라로즈', 'last', false, 'U03881'); if (!u || !n) return;
      for (const k of ['ap', 'dp', 'hp']) if (u.coin[k]) u.mods.push({ s: 'coin_' + k, d: n, until: 'perm' });
    },
    on_defend: x => {
      const n = x.back(x.me, '숲의안식처') + x.back(x.me, '세계수의그늘');
      x.fx.reduce += Math.ceil(n / 2);
      for (const h of hand(x.me)) if (x.card(h).t === 'U') hm(h, { ap: n });
    },
  },
};
