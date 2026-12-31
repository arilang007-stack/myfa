// L조: 유닛 직접 코드. 적은 시점의 effects.json 행을 모두 대신함(빈 함수 = 상태·아이템 쪽에서 이미 처리하는 설명 행).
const noop = () => {};
const ATTRS = ['불', '물', '숲', '금속', '대지', '빛', '암흑'];
const sum = o => Object.values(o || {}).reduce((n, v) => n + v, 0);
const gate = x => x.ap >= 1;                                   // 공격 쪽이 적에게 거는 효과
const log = (x, e) => x.S.log.push(e);
const pick = (x, L) => L[Math.floor(x.S.rng.next() * L.length)];
const idBy = (x, name, t) => x.idOf(name, t);

// ---- 핸드 ----
const handU = (x, P, f = () => true) => P.hand.find(h => h && x.card(h).t === 'U' && f(x.card(h), h));
const hlv = (x, h) => h.lvOv ?? x.card(h).lv ?? 0;
const hcost = (x, h) => h.costOv || x.card(h).cost || { a: {}, t: x.card(h).lv || 0 };
// 핸드 유닛에게 아이템(필드에 올릴 때 장착)
const gear = (x, P, item, f = () => true) => {
  const h = handU(x, P, (d, c) => !c.gear && f(d, c)), id = idBy(x, item, 'I');
  if (h && id) { h.gear = id; log(x, { e: 'handFx', p: P.i, id: h.id, op: 'equip_card' }); }
};
// 핸드 카드를 새 카드로 교체(그 칸 그대로)
const replaceAt = (x, P, i, id) => { if (i >= 0 && id) x.setHand(P, i, { id, k: x.S.uid++, made: true }); };
// 핸드 카드 레벨 감소: 무소울부터, 최소 min
const lower = (x, P, h, n, min = 1) => {
  const c0 = hcost(x, h), cost = { a: { ...(c0.a || {}) }, t: c0.t }; let lv = hlv(x, h); const lv0 = lv;
  for (let i = 0; i < n && lv > min; i++, lv--) {
    if (cost.t > sum(cost.a)) cost.t--; else { const k = Object.keys(cost.a).find(k => cost.a[k] > 0); if (!k) break; cost.a[k]--; cost.t--; }
  }
  if (lv === lv0) return;
  h.costOv = cost; h.lvOv = lv; log(x, { e: 'handFx', p: P.i, id: h.id, op: 'modify_level' });
};

// ---- 필드 ----
// 이름의 카드를 만들고 새로 생긴 필드 객체를 돌려줌
const born = (x, name, where = 'next', n = 1, cid) => {
  const F = x.me.field, old = new Set(F);
  x.make(name, where, n, false, x.me.i, cid);
  return F.filter(o => o && !old.has(o));
};
const soulOf = (x, u) => {
  const d = x.card(u.card), k = u.soulOv || (u.ncs ? { a: {}, t: d.cost?.t || 0 } : u.card.costOv || d.cost) || { a: {}, t: 0 };
  return { a: { ...k.a }, t: k.t + (u.neutralAdd || 0) };
};
const setSoul = (u, k) => { u.soulOv = k; delete u.neutralAdd; };
const neutralOf = (x, u) => { const k = soulOf(x, u); return Math.max(0, k.t - sum(k.a)); };
const addLv = (x, u, n) => { u.lv += n; if (u.lvBack != null) u.lvBack += n; log(x, { e: 'level', p: u.owner, slot: u.slot, lv: u.lv }); };
// 속성 유소울(무속성이면 무소울) +1 = 레벨 +1
const soulUp = (x, u) => { const k = soulOf(x, u), at = x.card(u.card).at; if (ATTRS.includes(at)) k.a[at] = (k.a[at] || 0) + 1; k.t++; setSoul(u, k); addLv(x, u, 1); };
// 무소울 1 → 자속성 유소울(유지비 -1)
const toColor = (x, u) => {
  const k = soulOf(x, u), at = x.card(u.card).at;
  if (!ATTRS.includes(at) && x.up(u) > 0) { u.upd = (u.upd || 0) - 1; u.upNcs = true; return; }   // 무속성은 무소울이 NCS로
  if (!ATTRS.includes(at) || k.t <= sum(k.a)) return;
  k.a[at] = (k.a[at] || 0) + 1; if (x.up(u) > 0) u.upd = (u.upd || 0) - 1; setSoul(u, k);
  log(x, { e: 'soulConvert', p: u.owner, slot: u.slot, toColor: true });
};
// 자속성 유소울 1 → 유지비(무소울)
const toUpkeep = (x, u) => {
  const k = soulOf(x, u), at = x.card(u.card).at, key = k.a[at] > 0 ? at : Object.keys(k.a).find(n => k.a[n] > 0);
  if (!key) return;
  k.a[key]--; u.upd = (u.upd || 0) + 1; setSoul(u, k);
  log(x, { e: 'soulConvert', p: u.owner, slot: u.slot, toColor: false });
};
const heads = u => sum(u.flips || []);
const after = x => x.B.filter(u => u !== x.other && u.slot > x.fx.foeSlot && x.live(u));   // 적 필드 다음 유닛들

// ---- 공통 기술 ----
// 환상훔치기
const steal = x => {
  const o = x.other, s = gate(x) && o && o.st?.[0]; if (!s) return;
  o.st = o.st.slice(1);
  if (!o.st.length) { o.stCoin = null; }
  log(x, { e: 'statusGone', p: o.owner, slot: o.slot, name: s.name, why: 'remove' });
  const n = x.mu(x.me); if (n > 0) x.status([x.self], s.name, n);
};
// 비전이터
const vision = x => {
  const o = x.other, n = (gate(x) && o && x.live(o) && o.st?.length) || 0;
  if (n === 1) { if (!x.foe.field.every(Boolean)) { x.grant([o], '일반공격'); x.toBack([o]); o.acted = true; } }   // 필드가 꽉 차 있으면 아무 일도 없음(원작)
 
  else if (n === 2) x.toDeck([o]);
  else if (n >= 3) x.kill([o]);
};
// 윈터파티
const winterParty = x => { for (const u of x.A) if (x.live(u)) { soulUp(x, u); if (!x.d(u).at || x.d(u).at === '없음') u.upNcs = true; } };   // 무속성은 NCS로 레벨만 오름
const growNothing = { on_soul_cost: noop };                  // 그로잉 상태가 처리
// 탈피공격
const molt = x => {
  if (!gate(x)) return;
  const d0 = x.st(x.self, 'dp'); if (d0 <= 0) return;
  x.set([x.self], { dp: 0 });
  const cut = d0 - x.st(x.self, 'dp'); if (cut > 0) x.add([x.self], { hp: cut + 1 });
};
// 공격이용
const useAttack = x => {
  const o = x.other; if (!gate(x) || !o) return;
  const n = Math.ceil(x.st(x.self, 'ap') / 2), before = x.st(o, 'ap');
  x.add([o], { ap: -n });
  const d = before - x.st(o, 'ap'); if (d > 0) x.add([x.self], { ap: d });
};
// 헤리티지
const heritage = x => {
  const h = x.me.hand[0]; if (!h || x.card(h).t !== 'U') return;
  const id = hlv(x, h) <= 3
    ? Object.keys(x.S.cards).find(k => x.S.cards[k].n === '차원의파편' && x.S.cards[k].lv === 1)
    : idBy(x, '비밀의열쇠', 'I');
  if (id) h.gear = id;
};
const absorb = {                                              // 공격흡수·생명흡수
  on_attack: x => {
    const o = x.other; if (!o) return;
    if (gate(x)) x.drain(o, 'ap');
    if (o.lv < x.self.lv) x.addT([x.self], { ap: 1 }, 'permanent');
  },
  on_defend: x => {
    const o = x.other; if (!o) return;
    x.drain(o, 'hp');
    if (o.lv < x.self.lv) x.addT([x.self], { hp: 1 }, 'permanent');
  },
};
const ripOff = x => {                                         // 빛과그림자
  const o = x.other; if (!o) return;
  if (o.lv % 2) gear(x, x.me, '탈렌티움', (d, h) => hlv(x, h) > o.lv);
  else gear(x, x.foe, '심장석', (d, h) => hlv(x, h) < o.lv);
};
const affGuard = special => x => {
  const aff = x.other && x.d(x.other).aff;
  if (aff && aff !== '없음') x.fx.reduce += aff === special ? 2 : 1;
};
const coinGuard = x => { x.fx.reduce += heads(x.self); };
const randomAttack = {                                        // 랜덤어택
  on_attack: x => {
    const k = pick(x, ['장비', '마법', '야수']); x.self.eqOv = [k];
    log(x, { e: 'race', p: x.self.owner, slot: x.self.slot, race: k + '능력' });
    const o = x.other; if (gate(x) && o && (x.d(o).eq || []).includes(k)) x.status([o], '스턴', 2);
  },
};
const kendScale = {                                           // 켄드스케일 / 드릴콜렉터
  on_attack: x => {
    const a = x.me.back.at(-1), b = x.foe.back.at(-1);
    if (gate(x) && a && b) x.fx.bonus += Math.abs(x.nlen(x.card(a)) - x.nlen(x.card(b)));
  },
  on_destroy: x => {
    for (const [P, item, sg] of [[x.me, '드릴', 1], [x.foe, '망가진드릴', -1]]) {
      const L = P.hand.filter(h => h && x.card(h).t === 'U' && !h.gear);
      if (!L.length) continue;
      const best = L.reduce((m, h) => (hlv(x, h) - hlv(x, m)) * sg < 0 ? h : m);
      const id = idBy(x, item, 'I'); if (id) best.gear = id;
    }
  },
};
const sevens = u => { const s = u.st?.find(s => s.name === '세븐즈소울'); return s ? Math.min(7, s.left === Infinity ? 7 : s.left + 1) : 0; };
const recolor = x => {                                        // 체인징컬러
  const a = {}; for (const L of x.me.back) for (const [k, v] of Object.entries(x.card(L).prod?.a || {})) a[k] = (a[k] || 0) + v;
  const best = Object.keys(a).filter(k => a[k] > 0).sort((p, q) => a[q] - a[p])[0];
  if (best) { x.self.atOv = best; log(x, { e: 'attribute', p: x.self.owner, slot: x.self.slot, at: best }); }
};
// 에피소드 1~3 카드(data/cards_full.csv의 에피소드 열, 지형 제외)
const EP13 = [['I', 1, 309], ['M', 1, 69], ['M', 71, 150], ['M', 152, 204], ['M', 206, 211], ['M', 213, 235], ['M', 238, 238], ['M', 240, 249], ['M', 1992, 1997], ['U', 1, 498], ['U', 3920, 3925], ['U', 4351, 4357]];
const ep13 = id => EP13.some(([p, a, b]) => id[0] === p && +id.slice(1) >= a && +id.slice(1) <= b);
const ancient = {                                             // 고대의태동 / 레벨쉬프트
  on_attack: x => { if (gate(x)) for (const h of x.me.hand) if (h && x.card(h).t !== 'L' && ep13(h.id)) lower(x, x.me, h, 1); },
  on_destroy: x => { for (const h of x.me.hand) if (h && x.card(h).t !== 'L') lower(x, x.me, h, 1); },
};

export default {
  U00438: {
    on_destroy: x => {
      x.make('폭풍우', 'last', 1);
      const L = x.me.back.filter(c => x.card(c).lp === 1 && x.card(c).n !== '파도지대').slice(0, 3);
      for (const c of L) x.swapLand(x.me, x.card(c).n, '파도지대', 1);
    },
  },
  U01315: {
    on_attack: x => {
      if (!gate(x)) return;
      const n = x.mu(x.me), u = after(x)[0];
      if (u && n > 0) x.phys([u], n);
      x.me.soul = { a: {}, t: 0 };
    },
  },
  U02218: {
    turn_start: x => {
      const at = x.card(x.self.card).at, n = x.hand(x.me).filter(d => d.t === 'U' && d.at === at).length;
      if (n) x.add([x.self], { ap: n, hp: n });
    },
  },
  U02786: {
    on_attack: x => {
      if (!gate(x) || !x.me.hand[0]) return;
      const pool = Object.keys(x.S.cards).filter(k => { const d = x.S.cards[k]; return d.t === 'I' && d.cost && !sum(d.cost.a) && d.eq?.includes('만능'); });
      if (pool.length) replaceAt(x, x.me, 0, pick(x, pool));
    },
  },
  U02838: {
    on_kill: x => {
      if (!x.other) return;
      for (const u of born(x, x.other.lv <= x.self.lv ? '파이어볼' : '파이어링', 'last')) u.acted = true;
    },
  },
  U02843: { on_destroy: x => { if (x.killer && x.live(x.killer)) x.morph([x.killer], '평화의비둘기'); } },
  U03039: {
    on_attack: x => {
      const o = x.other; if (!gate(x) || !o) return;
      const n = Math.ceil(x.st(x.self, 'ap') / 2), before = x.st(o, 'ap');
      x.add([o], { ap: -n });
      x.fx.bonus += before - x.st(o, 'ap');
    },
  },
  U03191: { on_attack: x => { if (gate(x) && x.other && x.raw(x.self, 'ap') < x.raw(x.other, 'ap')) x.toDeck([x.other]); } },
  U03218: {
    on_destroy: x => {
      const names = { 장비: '하프데드바디', 마법: '데스핸드', 야수: '데스호넷', 만능: '데스스피릿' };
      for (const u of x.B.slice(0, x.pureSoul('암흑') ? 3 : 2)) {
        const k = Object.keys(names).find(k => x.d(u).eq?.includes(k));
        if (k) x.morph([u], names[k]);
      }
    },
  },
  U03223: {
    on_defend: x => {
      const a = x.other; if (!a) return;
      const n = Math.min(x.pureSoul('빛') ? 6 : 3, Math.abs(x.st(a, 'ap') - x.hand(x.me).length));
      if (n > 0) x.hp([a], n);                                // 상대가 죽으면 그 공격 데미지는 들어오지 않음
    },
  },
  U03264: {
    on_attack: x => {
      if (!gate(x) || x.hand(x.me).length !== heads(x.self)) return;
      const pool = Object.keys(x.S.cards).filter(k => x.S.cards[k].t === 'U' && x.S.cards[k].n.endsWith('수험생'));
      const id = pick(x, pool);
      if (id) x.make(x.S.cards[id].n, 'empty', 1, false, x.me.i, id);
    },
  },
  U03333: {
    on_defend: x => {
      const n = x.hand(x.me).filter(d => d.t === 'M').length;
      if (n) x.add([x.self], { ap: n, hp: n });
      x.grant([x.self], '재생능력');
    },
  },
  U03379: {
    on_destroy: x => {
      const h = x.me.hand.find(h => h && x.card(h).t === 'I');
      if (h) lower(x, x.me, h, Math.ceil(hlv(x, h) / 2));
    },
  },
  U03534: { on_attack: molt },
  U07316: { on_attack: molt },
  U03739: {
    on_attack: x => {
      if (!gate(x)) return;
      let n = x.mu(x.me) * 2; const id = idBy(x, '마법눈덩이', 'M'), F = x.me.field;
      for (let i = x.self.slot + 1; i < F.length && n > 0; i++) if (!F[i]) {
        F[i] = { kind: 'M', card: { id, k: x.S.uid++, made: true }, owner: x.me.i, slot: i, lv: x.S.cards[id].lv || 0, acted: false, placedTurn: x.turn };
        log(x, { e: 'magicMade', p: x.me.i, id, slot: i }); n--;
      }
    },
    on_destroy: x => {
      const n = Math.floor(x.burn(x.me, d => d.n === '마법눈덩이', 99) / 3);
      if (n) x.make('마법눈사람', 'next', n);
    },
  },
  U03926: { on_defend: x => { x.fx.reduce += x.other?.kills || 0; } },
  U04112: {
    on_kill: x => {
      if (!x.other) return;
      const at = x.card(x.other.card).at;
      const name = { 암흑: '속임수의반지', 불: '트리플스피어', 물: '지혜의투구', 숲: '플로라의반지', 금속: '유리가면', 대지: '대지의건틀렛', 빛: '영광의망토' }[at] || '보물지도';
      gear(x, x.me, name);
    },
  },
  U04200: {
    on_destroy: x => {
      const h = x.me.hand[0]; if (!h) return;
      const name = { 암흑: '매직블랙홀', 불: '파이어플래쉬', 물: '스펠카운터', 숲: '이그조스트리', 금속: '성직자암살', 대지: '회오리장막', 빛: '천계의심판' }[x.card(h).at];
      if (name) replaceAt(x, x.me, 0, idBy(x, name, 'M'));
    },
  },
  U04378: { on_attack: steal },
  U04398: { on_attack: steal },
  U04436: { on_attack: steal },
  U04464: { on_attack: steal },
  U04532: {
    on_destroy: x => {
      let n = x.self.kills || 0; const id = idBy(x, '성탄절선물', 'I');
      for (let i = 0; i < x.foe.hand.length && n > 0; i++) if (x.foe.hand[i]) { replaceAt(x, x.foe, i, id); n--; }
    },
  },
  U04617: { on_kill: winterParty },
  U04625: { on_kill: winterParty },
  U04646: { on_attack: vision },
  U04675: { on_attack: vision },
  U04798: {
    on_destroy: x => {
      if (x.me.back.length >= x.foe.back.length) return;
      x.land(x.foe); x.newLand(x.me, '넝쿨숲');
    },
  },
  U05009: { on_attack: useAttack },
  U05030: { on_destroy: x => { const n = x.A.filter(u => u !== x.self).length + 1; x.kill(x.B.filter(u => u.lv <= n)); } },
  U05125: {
    on_attack: x => {
      const n = x.up(x.self); if (!gate(x) || !n) return;
      x.add(x.B.filter(u => x.skill(u) !== '일반공격'), { ap: -n, dp: -n, hp: -n });
    },
    on_destroy: x => { x.grant([...x.A, ...x.B].filter(u => u !== x.self && u.lv <= x.self.lv), '자폭공격'); },
  },
  U05227: { on_attack: x => { if (x.S.attacker !== x.self.owner) return; x.fx.power = x.st(x.self, 'ap') + x.mu(x.me); } },
  U05392: { on_defend: x => { if (x.other && x.st(x.other, 'ap') % 2 === 0) x.fx.reduce += 999; } },
  U05399: {
    on_kill: x => {
      if (x.me.grave.length < 4) return;
      x.burn(x.me, () => true, 4);
      const item = idBy(x, '마왕의홀', 'I');
      for (const u of born(x, pick(x, ['암흑광신도', '다크템플러']), 'next')) x.equip(u, item);
    },
  },
  U05404: { on_defend: x => { if (x.other && x.self.lv > x.other.lv) x.fx.reduce += x.self.lv - x.other.lv; } },
  U05409: { on_defend: x => { const n = heads(x.self); if (n) x.add([x.self], { hp: n }); } },
  U05602: {
    on_attack: x => {
      if (x.ap < 2) return;
      const before = x.st(x.self, 'ap');
      x.add([x.self], { ap: -Math.floor(before / 2) });
      const d = before - x.st(x.self, 'ap'), u = after(x)[0];
      if (u && d > 0) x.hp([u], d);
    },
  },
  U06020: { on_attack: x => { if (gate(x)) gear(x, x.foe, '낡은지도'); } },
  U06164: ancient,
  U06168: ancient,
  U06369: {
    on_kill: x => {
      const src = x.foe.hand.find(h => h && ['M', 'E'].includes(x.card(h).t));   // 원작은 NCS인지 보지 않음
      const i = x.me.hand.findIndex(Boolean);
      if (src && i >= 0) { x.me.grave.push(x.me.hand[i]); x.setHand(x.me, i, { ...src, k: x.S.uid++, made: true }); }
    },
  },
  U06442: {
    on_kill: x => { const u = x.A.find(u => u !== x.self && !u.item && x.live(u)); if (u) x.equip(u, idBy(x, '할로윈', 'I')); },
    on_destroy: x => {
      const f = d => d.n === '할로윈' && d.t === 'I';
      if (x.graveN(x.me, f) < 2) return;
      x.burn(x.me, f, 2);
      x.make(x.card(x.self.card).n, 'last', 1, false, x.me.i, x.self.card.id);
    },
  },
  U06485: {
    on_defend: x => {
      const n = x.B.length - 1; if (n <= 0) return;
      for (const u of born(x, '슬라임', 'last')) { u.base = { ...u.base, ap: n, dp: n, hp: n }; u.lv = n; }
    },
  },
  U06489: {
    on_attack: x => { if (gate(x)) x.fx.bonus += sevens(x.self); },
    on_kill: x => { if (x.live(x.self)) x.status([x.self], '세븐즈소울', Math.min(7, sevens(x.self) + 2)); },
    on_defend: x => { x.fx.reduce += Math.ceil(sevens(x.self) / 2); },
  },
  U06517: {
    on_kill: x => { x.foe.nextSoul.t -= 1; },
    on_defend: x => { if (x.other) x.fx.reduce += Math.floor(sum(soulOf(x, x.other).a) / 2); },
  },
  U06539: {
    on_attack: x => {
      if (!gate(x)) return;
      const i = x.me.hand.findIndex(Boolean);
      const pool = Object.keys(x.S.cards).filter(k => { const d = x.S.cards[k]; return d.t === 'M' && d.cost && !sum(d.cost.a); });
      if (i >= 0 && pool.length) replaceAt(x, x.me, i, pick(x, pool));
    },
  },
  U06555: { on_defend: affGuard('연합국') },
  U06687: {
    on_kill: x => {
      x.addT(x.A.filter(u => x.d(u).n === '잉그롯테' && x.live(u)), { ap: 1, hp: 1 }, 'permanent');
      for (const h of x.me.hand) if (h && x.card(h).n === '잉그롯테') h.hm = [...(h.hm || []), { s: 'ap', d: 1, perm: true }, { s: 'hp', d: 1, perm: true }];
    },
    on_destroy: x => {
      const P = x.me; if ((x.self.kills || 0) < 2 || x.hand(P).length >= x.S.opt.hand) return;
      let i = P.grave.findLastIndex(c => c !== x.self.card && x.card(c).t === 'U' && ['라테프트', '잉그롯테'].includes(x.card(c).n));
      if (i < 0) i = P.grave.indexOf(x.self.card);
      if (i < 0) return;
      const [c] = P.grave.splice(i, 1);
      x.addHand(P, { id: c.id, k: x.S.uid++, made: true });
    },
  },
  U06706: {
    on_attack: x => {
      if (!gate(x)) return;
      const u = x.B.filter(u => x.live(u)).reduce((m, u) => !m || u.lv > m.lv ? u : m, null);
      if (u) x.equip(u, idBy(x, '초콜릿', 'I'));
    },
    on_destroy: x => {
      const slot = x.foe.ench.findIndex(s => s.length); if (slot < 0) return;
      const e = x.foe.ench[slot].pop(); x.S.players[e.owner].grave.push(e.card);
      log(x, { e: 'disenchant', field: x.foe.i, slot, owner: e.owner, id: e.card.id });
    },
  },
  U06736: {
    on_destroy: x => {
      const keys = u => (x.S.ab[u.card.id]?.sh || []).map((s, i) => i).filter(i => !(u.shGone || []).includes(i));
      const u = x.killer && x.live(x.killer) && keys(x.killer).length ? x.killer : x.B.find(u => x.live(u) && keys(u).length);
      if (!u) return;
      u.shGone = [...(u.shGone || []), ...keys(u)];
      log(x, { e: 'shadowGone', p: u.owner, slot: u.slot });
    },
  },
  U06772: { on_defend: coinGuard, on_soul_cost: noop },       // 아스지어 코인 증가는 상태가 처리
  U06792: { on_destroy: x => x.give(x.me, '비상') },
  U06854: {
    on_soul_cost: x => {
      const u = x.self; if (!x.has(u, '소울링')) return;
      const odd = x.me.deck.length % 2 === 1;
      if (u.lv >= 5) { if (odd) toColor(x, u); else toUpkeep(x, u); }
      else if (odd) { u.upd = (u.upd || 0) + 1; log(x, { e: 'upkeepChange', p: u.owner, slot: u.slot, up: x.up(u) }); }
      else soulUp(x, u);
    },
  },
  U06974: {
    on_kill: x => {
      const o = x.other; if (!o || o.lv > 2) return;
      const d = o.dmg; o.dmg = 0; const n = x.st(o, 'hp'); o.dmg = d;
      if (n) x.add([x.self], { hp: n });
    },
    on_destroy: heritage,
    on_soul_cost: noop,                                       // 열사 상태가 처리
  },
  U06978: { on_attack: useAttack, on_destroy: heritage, on_soul_cost: noop },
  U07072: {
    on_attack: x => {
      if (!gate(x) || !x.other) return;
      const k = x.other.kills || 0, n = k + 1;
      if (k % 2) x.add(x.A.filter(u => x.live(u)), { ap: n, hp: n });
      else for (const h of x.me.hand) if (h && x.card(h).t === 'U') h.hm = [...(h.hm || []), { s: 'ap', d: n }, { s: 'hp', d: n }];
    },
  },
  U07097: absorb,
  U07101: absorb,
  U07163: { on_kill: ripOff, on_defend: affGuard('연합국') },
  U07167: { on_kill: ripOff, on_defend: affGuard('다크로어') },
  U07173: {
    on_destroy: x => {
      const k = x.killer; if (!k || !x.live(k)) return;
      x.status([k], '중급망각', 2);
      const L = [...x.hand(x.me).filter(d => d.t === 'U'), ...x.A.map(x.d), x.d(x.self)];
      if (L.every(d => d.aff === '연합국')) k.affOv = '크룩스교국';
    },
  },
  U07214: { on_attack: x => { const o = x.other; if (!gate(x) || !o) return; o.kills = (o.kills || 0) + 1; x.status([o], '업화', 1); } },
  U07376: {
    on_summon: x => { x.status([x.self], '체인징컬러', 1); recolor(x); },
    on_soul_cost: x => { if (x.has(x.self, '체인징컬러')) recolor(x); },
    on_kill: x => {
      const i = x.foe.back.findIndex(c => x.card(c).ps === '매직랜드');
      if (i >= 0) x.dropLands(x.foe, c => x.card(c).ps === '매직랜드', 1); else x.me.nextSoul.t += 1;
    },
    on_defend: x => {
      const o = x.other; if (!o || o.lv >= x.self.lv) return;
      o.sealed = 'perm'; o.noAbility = true;
      log(x, { e: 'abilityGone', p: o.owner, slot: o.slot });
    },
  },
  U07546: {
    on_attack: x => {
      const n = Math.ceil(x.back(x.me, '대나무숲') / 2), u = after(x).find(u => !u.acted);
      if (gate(x) && u && n) x.add([u], { ap: -n, dp: -n, hp: -n });
    },
    on_destroy: x => {
      const at = x.card(x.self.card).at;
      const name = { 암흑: '견야차', 불: '아그니', 물: '북해빙병', 숲: '팬더', 금속: '보라매', 대지: '몽식맥', 빛: '선학' }[at];
      if (name) for (const u of born(x, name, 'last')) { u.lv = 2; u.soulOv = { a: { [at]: 2 }, t: 2 }; }
    },
  },
  U07627: {
    on_destroy: x => {
      const h = handU(x, x.me), id = x.killer?.card.id;
      if (!h || !id || x.S.cards[id].t !== 'U') return;
      const k = hcost(x, h), cost = { a: { ...k.a }, t: k.t + (h.costAdd || 0) }, lv = hlv(x, h);
      h.id = id; h.costOv = cost; h.lvOv = lv; h.lvPerm = true; delete h.hm; delete h.affOv; delete h.costAdd;
      log(x, { e: 'handFx', p: x.me.i, id, op: 'transform_card' });
    },
  },
  U07667: {
    on_attack: x => { if (gate(x)) x.fx.bonus += neutralOf(x, x.self); },
    on_kill: x => toColor(x, x.self),
  },
  U07786: { on_defend: x => { if (x.other?.st?.length) x.fx.reduce += 2; } },
  U07813: { on_destroy: x => x.dropLands(x.foe, c => !sum(x.card(c).prod?.a), 1) },
  U07866: randomAttack,
  U07870: randomAttack,
  U07874: randomAttack,
  U07937: { on_kill: x => gear(x, x.me, '카네이션') },
  U07948: growNothing,
  U07952: growNothing,
  U08089: {
    on_kill: x => soulUp(x, x.self),
    on_destroy: x => {
      const h = handU(x, x.me, (d, c) => hlv(x, c) < x.self.lv); if (!h) return;
      for (const u of born(x, x.card(h).n, 'last', 1, h.id)) {
        u.card = { ...h, k: u.card.k, made: true }; u.lv = hlv(x, h); u.acted = true;
        for (const m of h.hm || []) u.mods.push({ s: m.s, ...(m.set != null ? { set: m.set } : { d: m.d }), until: m.perm ? 'perm' : 'turn', src: 'hand' });
        if (h.gsk) u.gsk = { ...h.gsk };
      }
    },
  },
  U08175: {
    on_attack: x => {
      const h = handU(x, x.me), aff = x.d(x.self).aff;
      if (!gate(x) || !h) return;
      if (aff && aff !== '없음') h.affOv = aff;
      h.hm = [...(h.hm || []), { s: 'ap', d: 1 }];
      log(x, { e: 'handAffiliation', p: x.me.i, id: h.id, aff: h.affOv });
    },
    on_destroy: x => {
      const h = x.me.hand[0]; if (!h || x.card(h).t !== 'U') return;
      if ((h.affOv ?? x.card(h).aff) !== x.d(x.self).aff || hlv(x, h) > x.self.lv) return;
      x.me.hand[0] = null;   // 자리가 없어도 핸드 카드는 사라짐(원작)
      for (const u of born(x, x.card(h).n, 'next', 1, h.id)) {
        x.me.hand[0] = null; u.card = h; u.lv = hlv(x, h);
        if (h.lvOv != null && !h.lvPerm) u.lvBack = x.card(h).lv || 0;
        for (const m of h.hm || []) u.mods.push({ s: m.s, ...(m.set != null ? { set: m.set } : { d: m.d }), until: m.perm ? 'perm' : 'turn', src: 'hand' });
        if (h.gsk) u.gsk = { ...h.gsk };
        if (h.gear) x.equip(u, h.gear);
      }
    },
  },
  U08441: kendScale,
  U08445: kendScale,
  U08521: { on_attack: x => { if (gate(x)) x.fx.staged = true; } },
  U08580: { on_destroy: x => { const k = x.killer; if (k && x.live(k) && x.B.length < x.S.opt.slots) { x.toBack([k]); k.acted = true; } } },
  U08601: {
    on_attack: x => { if (x.other) x.me.nextSoul.t += Math.ceil(x.up(x.other) / 2); },
    on_destroy: x => {
      const c = [...x.me.grave].reverse().find(c => c !== x.self.card && x.card(c).t === 'U' && x.card(c).aff === '스튜던트' && x.card(c).lv <= x.self.lv);
      if (c) x.make(x.card(c).n, 'last', 1, false, x.me.i, c.id);
    },
  },
  U08620: {
    on_attack: x => {
      const n = x.back(x.me, '생환의도시') + x.back(x.me, '갑골위문명');
      const t = x.A.find(u => x.d(u).n === '터틀소드맨' && x.live(u));
      if (!t) x.make('터틀소드맨', 'last', 1); else if (n) x.addT([t], { ap: n, hp: n }, 'permanent');
    },
    on_defend: x => {
      const n = x.back(x.me, '생환의도시') + x.back(x.me, '갑골위문명'); if (!n) return;
      x.fx.reduce += Math.ceil(n / 2);
      for (const h of x.me.hand) if (h && x.card(h).t === 'U') h.hm = [...(h.hm || []), { s: 'ap', d: n }];
    },
  },
};
