// P조 유닛 직접 코드(상태 시작/종료 시점 포함). x = effects.js unitCustom 도우미.
// on_status_start/end: x.self = 상태가 걸린 유닛(x.me = 그 유닛의 편), x.stName, x.state. false = 원래 처리, 'table' = 공통 상태 표
const STATS = ['ap', 'dp', 'hp'];
const T = { 'ap': 0, 'dp': 1, 'hp': 2 };
const sum = a => a.reduce((n, v) => n + v, 0);
const st3 = v => ({ ap: v[0], dp: v[1], hp: v[2] });
const attr = (x, u) => x.d(u).at;
const perm = (x, L, spec) => x.addT(L, spec, 'permanent');
const permSet = (u, spec) => { for (const [s, set] of Object.entries(spec)) u.mods.push({ s, set, until: 'perm' }); };
const grantPerm = (x, u, name) => { x.grant([u], name); if (u.gsk?.name === name) { u.gsk.left = Infinity; u.gsk.add = true; } };
const giveOwn = (x, L, name, n) => x.status(L, name, n);
// 바로 발동하지 않는 상태(다음 소울코스트부터)
const silent = (x, u, name, turns, src) => { if (!x.live(u) || u.kind !== 'U') return; u.st = (u.st || []).filter(s => s.name.replace(/^(하급|중급|상급)/, '') !== name.replace(/^(하급|중급|상급)/, '')); if (u.st.length >= 3) u.st.shift(); u.st.push({ name, left: turns, src, eid: null, n: 0, total: turns }); };
const cardsOf = P => P.hand.filter(Boolean);
const handUnit = x => x.me.hand.find(h => h && x.card(h).t === 'U');
const nextAlly = x => x.A.find(u => u !== x.self && u.slot > x.self.slot);
const nextFoe = x => x.B.find(u => u !== x.other && u.slot > (x.other ? x.other.slot : -1));
const unitSlot = P => P.field.findIndex(v => !v);
const born = (x, id, where = 'empty', stun = false) => {
  if (!id) return null;
  const F = x.me.field, old = new Set(F);
  x.make(x.S.cards[id].n, where, 1, stun, x.me.i, id);
  return F.find(u => u && !old.has(u)) || null;
};
const soulOf = (x, u) => { const d = x.card(u.card), k = u.soulOv || (u.ncs ? { a: {}, t: d.cost?.t || 0 } : u.card.costOv || d.cost) || { a: {}, t: 0 }; return { a: { ...k.a }, t: k.t + (u.neutralAdd || 0) }; };
const setSoul = (u, k) => { u.soulOv = k; delete u.neutralAdd; };
const upkeep = (x, u) => Math.max(0, (x.card(u.card).up || 0) + (u.upd || 0) - (u.handUp || 0));
// 유소울/NCS 소울 1 제거(최소 1레벨)
const prodOf = (x, P) => { const a = {}; for (const L of P.back) for (const [k, v] of Object.entries(x.S.cards[L.id].prod?.a || {})) a[k] = (a[k] || 0) + v; return a; };

// ---------- 히어로(생성 유소울이 모두 같은 속성) ----------
const heroBonus = n => {
  if (n <= 0) return [0, 0, 0];
  if (n <= 5) return [1, 0, 0];
  if (n <= 10) return [0, 0, 1];
  if (n <= 15) return [1, 0, 1];
  let v = [1, 1, 1];
  for (let k = 17; k <= Math.min(30, n); k++) v[(k - 17) % 3] += 1;
  return v;
};
const hero = x => { if (x.stName !== '히어로') return false; const at = attr(x, x.self); if (x.pureSoul(at)) x.add([x.self], st3(heroBonus(prodOf(x, x.me)[at]))); };
const skin = x => { if (x.ap < 1) return; const n = x.st(x.self, 'dp'); x.set([x.self], { dp: 0 }); x.add([x.self], { hp: n + 1 }); };
const skin0 = x => { if (x.ap >= 1 && x.raw(x.self, 'dp') > 0) skin(x); };

// ---------- 랭크결박 ----------
const RANK = { S: 4, A: 3, B: 2, C: 1 };
const rankBind = x => { if (x.stName !== '랭크결박') return false; const n = RANK[x.d(x.self).rk] || 0; if (n) x.add([x.self], { ap: -n }); x.grant([x.self], '일반공격'); };
const bindTop = n => x => { const rk = u => RANK[x.d(u).rk] || 0, u = [...x.B].sort((a, b) => rk(b) - rk(a) || a.slot - b.slot)[0]; if (u) giveOwn(x, [u], '랭크결박', n); };
const bind3 = { on_summon: bindTop(3), on_status_start: rankBind };
const bind1 = { on_summon: bindTop(1), turn_start: bindTop(1), on_status_start: rankBind };

// ---------- 명예의부름 ----------
const honor = to => x => {                                    // 핸드 첫 유닛의 이름만 바꾸고(카드는 그대로), 그 이름의 핸드 유닛 전체 AP/HP +1(원작)
  if (x.stName !== '명예의부름') return false;
  if (x.d(x.self).n !== x.S.cards[x.state.src].n) return;
  const L = x.me.hand.filter(h => h && x.card(h).t === 'U'); if (L[0]) L[0].nameOv = to;
  for (const c of L) if ((c.nameOv || x.card(c).n) === to) c.hm = [...(c.hm || []), ...['ap', 'hp'].map(s => ({ s, d: 1, perm: true }))];
};
const honorCard = (to, extra = {}) => ({ ...extra, on_status_start: honor(to) });

// ---------- 제물 / 중급제물 ----------
const takeHand1 = x => { const c = x.me.hand[0]; if (!c) return null; x.me.hand[0] = null; x.me.grave.push(c); return x.card(c).t; };
const offer = x => {
  if (x.stName !== '제물') return false;
  const t = takeHand1(x), s = x.state;
  if (!t) { s.left -= 1; return; }
  s.left += t === 'E' ? 3 : 2;
  if (t === 'U') perm(x, [x.self], { ap: 1 }); else if (t === 'I') perm(x, [x.self], { dp: 1 }); else if (t === 'M') perm(x, [x.self], { hp: 1 });
};
const offer2 = x => {
  if (x.stName !== '중급제물') return false;
  const t = takeHand1(x), s = x.state;
  if (!t) { s.left -= 1; return; }
  s.left += 3;
  x.add([x.self], t === 'L' ? { ap: 1, hp: 1 } : t === 'U' ? { ap: 3 } : t === 'I' ? { ap: 2, hp: 2 } : { hp: 3 });
};
const offerEnd = name => x => { if (x.stName !== name) return false; x.vanish([x.self]); };
const offering = (extra = {}) => ({ ...extra, on_status_start: offer, on_status_end: offerEnd('제물') });
const offering2 = (extra = {}) => ({ ...extra, on_status_start: offer2, on_status_end: offerEnd('중급제물') });
const counterAtk = x => { const t = x.other; if (!t) return; const n = Math.ceil(x.ap / 2), before = x.st(t, 'ap'); x.add([t], { ap: -n }); x.add([x.self], { ap: before - x.st(t, 'ap') }); };
const predict = x => { const t = x.other; if (x.ap >= 1 && t && x.ap % 2 === x.raw(t, 'ap') % 2) x.set([t], { ap: 0 }); };

// ---------- 블리츠 / 금욕 ----------
const blitz = x => {
  if (x.stName === '금욕') return 'table';
  if (x.stName !== '블리츠') return false;
  const at = attr(x, x.self), P = x.me, i = P.hand.findIndex(h => h && x.card(h).t === 'U' && x.card(h).at === at && (h.lvOv ?? x.card(h).lv) <= x.self.lv);
  if (i >= 0 && x.summonAt(P.hand[i].id, 'last')) P.hand[i] = null;
};
const blitzEnd = x => { if (x.stName !== '블리츠') return false; };
const blitzCard = (extra = {}) => ({ ...extra, on_status_start: blitz, on_status_end: blitzEnd });
const abstain = (extra = {}) => ({ ...blitzCard(extra), on_soul_cost: () => {} });
const unionAtk = x => { if (x.ap < 1) return; const k = x.kind(x.self), n = x.A.filter(u => u !== x.self && x.skill(u) === x.skill(x.self)).length; if (n) x.fx.bonus += n; };

// ---------- 포비든소울 ----------
const impure = x => !x.pureSoul(attr(x, x.self));
const forbid = x => { if (x.stName !== '포비든소울') return false; if (impure(x)) x.grant([x.self], '일반공격'); };
const forbidAll = x => {
  if (x.stName !== '포비든소울') return false;
  if (impure(x) && !x.self.noAbility) { x.self.noAbility = true; x.S.log.push({ e: 'abilityGone', p: x.self.owner, slot: x.self.slot }); }
};
const rmSym = x => { const t = x.other; if (x.ap < 1 || !t || t.kind !== 'U') return; for (const k of ['ap', 'dp']) { t.mods = t.mods.filter(m => !(m.s === 'sym:' + k && m.sym === '▲')); t.mods.push({ s: 'symrm:' + k, syms: ['▲'], until: 'perm' }); } };

// ---------- 트랜스포메이션 ----------
const transform = x => {
  if (x.stName !== '트랜스포메이션') return false;
  const u = x.self, a = x.A.length, b = x.B.length;
  if (a >= b) { if (u.lvBack == null) u.lvBack = u.lv; u.lv += 1; x.add([u], { ap: 1, hp: 1 }); }
  if (a <= b) x.grant([u], '기선제압');
};
// ---------- 와일드니스 / 테이밍 ----------
const wild = x => {
  const u = x.self, n = x.A.filter(v => v !== u).length;
  if (x.stName === '와일드니스') x.add([u], n ? { ap: -n, hp: -n } : { ap: 1, dp: 1 });
  else if (x.stName === '테이밍') { if (n) x.add([u], { ap: n, hp: n }); else x.set([u], { ap: 0, dp: 0 }); }
  else return false;
};
// ---------- 코러스 ----------
const chorus = x => {
  if (x.stName !== '코러스') return false;
  const u = x.self, n = x.A.filter(v => v !== u && v.card.id === u.card.id).length;
  if (n === 1) x.add([u], { ap: 1 });
  else if (n === 2) { x.add([u], { ap: 1, hp: 1 }); x.grant([u], '기술제거'); }
  else if (n >= 3) { x.add([u], { ap: 3, hp: 3 }); x.grant([u], '환상폭발'); }
};
// ---------- 돌연변이 ----------
const mutate = x => { if (x.stName !== '돌연변이') return false; const n = x.state.total === Infinity ? 3 : x.state.total; x.add([x.self], { ap: n * 2, hp: n * 2 }); };
const table = () => 'table';
const tableFor = (...names) => x => names.includes(x.stName) ? 'table' : false;

// ---------- 랜드블레싱 ----------
const bless = x => {
  if (x.stName === '중급망각') return 'table';
  if (x.stName !== '랜드블레싱') return false;
  const n = x.foe.back.filter(L => !x.card(L).lp).length; if (n) x.add([x.self], { ap: n, hp: n });
};
const revenge = x => { const k = x.killer, n = x.me.back.filter(L => x.card(L).lp === 1).length; if (k && n) x.pool([k], n, 'DP→HP'); };
const landCard = (extra = {}) => ({ ...extra, on_destroy: revenge, on_status_start: bless });

// ---------- 인커리지 ----------
const binder = x => { const k = x.killer; if (!k || !x.live(k)) return; k.st = []; giveOwn(x, [k], '속박', 1); };
const courage = { on_destroy: binder, on_status_start: tableFor('인커리지') };

// ---------- 유대 ----------
const bond = (apName, hpName, bothName) => ({
  on_status_start: x => {
    if (!x.stName.endsWith('유대')) return false;
    const L = [...cardsOf(x.me).map(c => x.card(c)), ...x.A.filter(u => u !== x.self).map(u => x.d(u))].filter(d => d.t === 'U');
    const n = name => L.filter(d => d.n === name).length, a = n(apName) + n(bothName), h = n(hpName) + n(bothName);
    if (a || h) x.add([x.self], { ap: a, hp: h });
  },
  on_destroy: x => { const k = x.killer; if (k && x.live(k)) { k.neutralAdd = (k.neutralAdd || 0) + 1; k.lv += 1; } },
});
// ---------- 계승준비 ----------
const heir = {
  on_status_start: x => { if (x.stName !== '계승준비') return false; const u = x.self; u.kills = (u.kills || 0) + 1; if (u.kills >= 3) perm(x, [u], { ap: 1, hp: 1 }); },
  on_destroy: x => { const L = x.A.filter(u => u !== x.self), n = Math.min(5, sum(L.map(u => u.kills || 0)) + (x.self.kills || 0)); if (n) perm(x, L, { ap: n, hp: n }); },   // 쓰러지는 자신의 킬 수도 셈(원작)
};
// ---------- 업킵류(소환과 동시에 해제) ----------
const zeroOne = x => permSet(x.self, { ap: 0, dp: 0, hp: 1 });
const landSwap = (from, to) => x => { if (x.me.back.some(L => x.card(L).n === from)) x.swapLand(x.me, from, to, 1); else zeroOne(x); };
const shadowCopy = x => { for (const u of x.A) if (u !== x.self) x.cloneOn(u, x.self, true); };   // 아이템은 이어받음(원작)
// ---------- 소울체인지 ----------
const soulSwap = x => {
  const u = x.B.find(v => v.lv >= 2); if (!u) return;
  const up = upkeep(x, u), c = Math.max(0, u.lv - up), at = attr(x, u);   // 유지비가 아닌 소울은 NCS까지 모두 유소울로 셈. 무속성 유닛도 바뀌고 레벨은 그대로(원작)
  setSoul(u, { a: up && at !== '없음' && at !== '무' ? { [at]: up } : {}, t: u.lv }); u.upd = (u.upd || 0) + c - up; u.upNcs = true;
};
const soulChange = { on_summon: soulSwap };
// ---------- 차원성장 / 리턴 / 강림 / 죄의시계 ----------
const grow = { on_status_end: x => { if (x.stName !== '차원성장') return false; perm(x, [x.self], { ap: 1, hp: 1 }); } };
const trail = name => ({ on_status_end: x => {
  if (x.stName !== '트레져헌팅') return false;
  const L = ['시온', '시엔', '디아스', '프레야스타크', '탐험왕'], id = x.idOf(L[Math.floor(x.S.rng.next() * L.length)], 'U');
  born(x, id, 'last');
}, ...name });
// ---------- 마력고갈 / 혼박의사슬 / 소울그리드 / 동조 / 전략파악 ----------
const drainMagic = x => { x.discard(x.me, d => d.t === 'M'); };
const fromGrave = (x, lv) => x.me.grave.findLastIndex(c => x.card(c).t === 'U' && x.card(c).lv === lv);
const chain = x => {
  const k = soulOf(x, x.self), n = sum(Object.values(k.a)), up = upkeep(x, x.self);
  let i = fromGrave(x, n);
  if (i >= 0 && unitSlot(x.me) >= 0) { const [c] = x.me.grave.splice(i, 1); if (!x.summonAt(c.id, 'empty')) x.me.grave.push(c); }
  i = fromGrave(x, up);
  if (i >= 0 && x.handEmpty(x.me) > 0) { const [c] = x.me.grave.splice(i, 1); x.addHand(x.me, c); }
};
// 방어시 한 번 쓰고 방어기술 영구 삭제
const once = f => x => { if (x.self.defUsed) return; x.self.defUsed = true; f(x); x.self.noDef = true; };   // 쓴 방어기술은 영구히 없어짐
const burn1 = (x, f = () => true) => x.discard(x.foe, f);
const takeFoe = (x, pick) => { const c = pick(x.foe.hand.filter(Boolean)); if (!c || unitSlot(x.me) < 0) return; const i = x.foe.hand.indexOf(c); if (born(x, c.id, 'last', true)) x.foe.hand[i] = null; };
const defender = f => ({ on_summon: chain, on_defend: once(f) });
const smallCastle = x => { x.fx.reduce += x.A.filter(u => u !== x.self && u.lv === 1).length; };
const soulGreed = x => {
  const c = x.me.hand[0], up = upkeep(x, x.self);
  if (!c || x.card(c).t !== 'U' || (c.lvOv ?? x.card(c).lv) > up) return;
  const u = x.summonAt(c.id, 'empty'); if (!u) return;
  x.me.hand[0] = null; x.add([u], { ap: up });
};
const castle = { on_summon: soulGreed, on_defend: smallCastle };
const sync = x => { const h = handUnit(x); if (!h) return; const d = x.card(h); x.self.raceOv = h.raceOv || d.race; x.self.affOv = h.affOv ?? d.aff; };
const mithril = x => {
  const id = x.idOf('미스릴', 'I'); if (!id) return;
  for (const u of x.A) if (u !== x.self && !u.item) x.equip(u, id);
  for (const h of cardsOf(x.me)) if (x.card(h).t === 'U' && !h.gear) h.gear = id;
};
const unity = { on_summon: sync, on_destroy: mithril };
const scan = x => {
  const n = t => cardsOf(x.foe).filter(c => t.includes(x.card(c).t)).length, a = n(['L', 'M']), d = n(['I']), h = n(['U', 'E']);
  if (a || d || h) perm(x, [x.self], { ap: a, dp: d, hp: h });
};
// ---------- 켄드리와인드 ----------
const rewind = x => {
  const e = x.empty(x.me), want = e >= 3 ? ['U', 'I', 'M'] : e === 2 ? ['U', 'I'] : e === 1 ? ['U'] : [];
  let n = 0;
  for (const t of want) {
    if (x.handEmpty(x.me) < 1) break;
    const i = x.me.grave.findLastIndex(c => c !== x.self.card && x.card(c).t === t && (x.card(c).dp || 0) <= 100);
    if (i < 0) continue;
    const [c] = x.me.grave.splice(i, 1); x.addHand(x.me, c); n++;
  }
  if (n) { x.add([x.self], { ap: -n, hp: -n }); x.me.nextSoul.t -= n; }
};
const powerUp = x => { const L = x.A.filter(u => u !== x.self && u.lv < x.self.lv).slice(0, 2); if (L.length) perm(x, L, { ap: 2, hp: 2 }); };

// ---------- 영혼각인 계열 ----------
const ENGRAVE = /쏜즈소울|각인의결계|반격각인/;
const engraveEnd = x => {
  if (x.stName !== '영혼각인') return false;
  const e = x.B.find(u => ENGRAVE.test(x.d(u).sk || ''));
  if (e) { const n = Math.abs(e.lv - x.self.lv); if (n) x.add([x.self], { ap: -n, hp: -n }); }
};
const dominate = x => giveOwn(x, x.B, '영혼각인', 1);
const thorn = x => { if (x.raw(x.self, 'ap') <= 4) x.set([x.self], { ap: 8 }); };
const thornCard = { on_defend: thorn, on_status_end: engraveEnd };
const ward = x => {
  const t = x.other; if (!t || t.kind !== 'U' || !x.has(t, '영혼각인')) return;
  const v = STATS.map(k => x.raw(t, k)), i = v.indexOf(Math.max(...v)), k = STATS[i], n = k === 'hp' ? Math.min(3, v[i] - 1) : 3;
  if (n > 0) perm(x, [t], { [k]: -n });
};
const soulAtk = f => x => { if (x.ap >= 4) f(x); };
const engraver = (atk, extra = {}) => ({ on_attack: soulAtk(atk), on_defend: ward, on_summon: dominate, on_status_end: engraveEnd, ...extra });
const nextReady = x => x.A.find(u => u !== x.self && u.slot > x.self.slot && !u.acted);
// ---------- 뇌광검기 ----------
const bolt = x => {
  if (x.stName === '영혼각인') return false;
  if (x.stName === '낙뢰') { const n = x.state.left + 1; x.add([x.self], { ap: n * 3, hp: n }); return; }
  return false;
};

const P = {
  U03662: { on_status_start: hero }, U03665: { on_status_start: hero }, U03688: { on_status_start: hero },
  U03710: { on_attack: skin, on_status_start: hero },
  U07540: { on_status_start: tableFor('클랜') }, U06516: { on_status_start: tableFor('스피시즈') },

  U05842: bind3, U05846: bind3, U05850: bind3, U05854: bind3, U05858: bind3, U05862: bind3, U05866: bind3,
  U05843: bind1, U05847: bind1, U05851: bind1, U05855: bind1, U05863: bind1,
  U05867: { ...bind1, on_attack: x => { if (x.ap >= 1) x.set([x.self], { dp: x.A.length - 1 }); } },
  U06607: { on_status_start: rankBind },

  U06113: honorCard('다르마라자'), U06114: honorCard('카오스제너럴'),
  U06115: honorCard('소울메이즈', { on_attack: counterAtk }),
  U06116: honorCard('가이아', { on_attack: skin0 }), U06117: honorCard('파소에'), U06118: honorCard('사라센'),
  U06119: honorCard('포', { atkHit: x => { if (x.ap >= 1 && x.other && x.raw(x.other, 'ap') >= 5) x.set([x.other], { ap: 0, dp: 0 }); } }),
  U07031: honorCard('가이아', { on_attack: skin0 }), U07033: honorCard('가이아', { on_attack: skin0 }),

  U03977: offering(), U03978: offering(), U03979: offering({ on_attack: counterAtk }),
  U03980: offering({ on_attack: skin }), U03981: offering(), U03982: offering({ on_attack: predict }), U03983: offering(),
  U06457: offering2({ on_damaged: x => { if (x.other && x.other.lv <= x.self.lv && x.fx.hpDmg > 0) x.self.dmg = Math.max(0, x.self.dmg - 1); } }),
  U06458: offering2(), U06459: offering2({ on_attack: counterAtk }), U06460: offering2({ on_attack: skin0 }),
  U06461: offering2(), U06462: offering2({ on_attack: predict }), U06463: offering2(),

  U06170: blitzCard(), U06171: blitzCard(), U06172: blitzCard(), U06173: blitzCard(), U06174: blitzCard(), U06176: blitzCard(),
  U06175: blitzCard({ on_attack: unionAtk }),
  U06245: abstain(), U06246: abstain(), U06247: abstain(), U06248: abstain(), U06249: abstain(), U06251: abstain(),
  U06250: abstain({ on_attack: unionAtk }),

  U06877: { on_status_start: forbid }, U06878: { on_status_start: forbid }, U06879: { on_status_start: forbid },
  U06880: { on_status_start: forbid }, U06881: { on_status_start: forbid }, U06882: { on_status_start: forbid },
  U06722: { on_attack: rmSym, on_status_start: forbid }, U06723: { on_attack: rmSym, on_status_start: forbid }, U06724: { on_attack: rmSym, on_status_start: forbid },
  U06725: { on_attack: rmSym, on_status_start: forbid }, U06726: { on_attack: rmSym, on_status_start: forbid }, U06727: { on_attack: rmSym, on_status_start: forbid },
  U06728: { on_attack: rmSym, on_status_start: forbid },
  U06913: { on_status_start: forbidAll }, U06915: { on_status_start: forbidAll }, U06916: { on_status_start: forbidAll },
  U06917: { on_status_start: forbidAll }, U06918: { on_status_start: forbidAll },

  U06919: { on_status_start: transform }, U06920: { on_status_start: transform }, U06921: { on_status_start: transform },
  U06922: { on_status_start: transform }, U06923: { on_status_start: transform }, U06924: { on_status_start: transform }, U06925: { on_status_start: transform },

  U07711: { on_status_start: wild }, U07712: { on_status_start: wild }, U07713: { on_status_start: wild }, U07714: { on_status_start: wild },
  U07715: { on_status_start: wild }, U07716: { on_status_start: wild }, U07717: { on_status_start: wild },
  U07718: { on_status_start: chorus }, U07719: { on_status_start: chorus }, U07720: { on_status_start: chorus }, U07721: { on_status_start: chorus },
  U07722: { on_status_start: chorus }, U07723: { on_status_start: chorus }, U07724: { on_status_start: chorus },

  U05892: { on_status_start: mutate }, U08494: { on_status_start: mutate },
  U05893: { on_status_start: tableFor('참') }, U03992: { on_status_start: tableFor('불안정') }, U04043: { on_status_start: tableFor('광폭화') },
  U05165: { on_status_start: x => { if (x.stName !== '어딕션') return false; const n = x.len(x.self); x.add([x.self], { ap: n, hp: n }); }, on_status_end: offerEnd('어딕션') },

  U06572: { on_status_start: tableFor('중급망각') }, U06573: { on_status_start: tableFor('중급망각') }, U06574: { on_status_start: tableFor('중급망각') },
  U06575: { on_status_start: tableFor('중급망각') }, U06576: { on_status_start: tableFor('중급망각') }, U06577: { on_status_start: tableFor('중급망각') },
  U06578: { on_status_start: tableFor('중급망각') }, U08576: { on_status_start: tableFor('중급망각') },
  U06534: {
    on_attack: x => { const t = x.other; if (x.ap < 1 || !t || t.kind !== 'U') return; if (t.st?.length) x.add([t], { ap: -1, dp: -1, hp: -1 }); else giveOwn(x, [t], '하급중독', 2); },
    on_status_start: tableFor('중급망각', '하급중독'),
  },
  ...Object.fromEntries([['U07170', '다크로어', '연합국'], ['U07175', '다크로어', '연합국'], ['U07172', '크룩스', '다크로어'], ['U07174', '크룩스', '다크로어']].map(([id, all, to]) => [id, {
    on_destroy: x => {
      const k = x.killer; if (!k || !x.live(k)) return;
      giveOwn(x, [k], '중급망각', 2);
      const L = [...cardsOf(x.me).map(c => x.card(c)).filter(d => d.t === 'U'), ...x.A.filter(u => u !== x.self).map(u => x.d(u))];
      if (L.every(d => d.aff === all)) { k.affOv = to; k.card.affOv = to; }
    },
    on_status_start: tableFor('중급망각'),
  }])),

  U07429: landCard(), U07431: landCard(), U07432: landCard(), U07433: landCard(), U07434: landCard(), U07435: landCard(),

  U07899: courage, U07900: courage, U07901: courage, U07902: courage, U07903: courage, U07904: courage, U07905: courage,
  U08007: {
    on_status_start: tableFor('인커리지'),
    on_kill: x => {
      const id = x.self.card.id;
      if (x.mu(x.me) <= x.mu(x.foe) || x.A.some(u => u !== x.self && u.card.id === id)) return;
      const u = born(x, id, 'last', true); if (!u) return;
      u.raceOv = '에카마엘'; x.me.soul = { a: {}, t: 0 };
    },
  },

  U08244: bond('스니치', '터스트', '게프'), U08245: bond('팔리시', '베니아', '디컨'), U08246: bond('트윈폴', '폴락', '폴칸'),
  U08247: bond('닉키', '히트브로', '프린'), U08248: bond('엉클빅', '레이어', '퍼렌'), U08249: bond('슬린', '드레일', '트론'), U08250: bond('버마', '네퍼', '티아'),
  U08664: heir, U08665: heir, U08666: heir, U08667: heir, U08668: heir, U08669: heir, U08670: heir,

  U03713: { on_status_end: x => { if (x.stName !== '데스') return false; } },
  U03732: { on_status_end: x => { if (x.stName !== '정화') return false; } },
  U05896: { on_status_end: x => { if (x.stName !== '고갈') return false; } },
  U05158: { on_status_end: x => { if (x.stName !== '클론') return false; born(x, x.self.card.id, 'empty'); x.land(x.me); } },
  U05758: { on_summon: x => { const i = x.me.hand.findIndex(Boolean), id = x.idOf('다크로브', 'I'); if (i < 0) zeroOne(x); else if (id) x.setHand(x.me, i, x.cardAt(id, 3)); } },
  U05761: { on_summon: landSwap('요정의숲', '푸른초원') }, U05768: { on_summon: landSwap('푸른초원', '요정의숲') },
  U05762: { on_summon: x => { const n = cardsOf(x.me).filter(c => x.card(c).t === 'I').length; if (n) perm(x, [x.self], { ap: n, dp: n, hp: n }); } },
  U05765: { on_summon: x => { const short = x.me.grave.length < 10; x.burn(x.me, () => true, 10); if (short) zeroOne(x); } },
  U05771: {
    on_summon: x => giveOwn(x, x.A.slice(0, 2).filter(u => u !== x.self), '엔젤폼', 1),   // 자신은 안 걸림(원작)
    on_status_end: x => {
      if (x.stName !== '엔젤폼') return false;
      const u = x.self, lv = u.lv, s = u.slot;
      x.morphTo(u, Object.keys(x.S.cards).find(k => x.S.cards[k].n === '수호천사' && x.S.cards[k].rk === 'B'));
      const v = x.me.field[s]; if (v && v !== u && lv >= 3) perm(x, [v], { ap: 1, dp: 1, hp: 1 });
    },
  },
  U06483: { on_summon: shadowCopy }, U07443: { on_summon: shadowCopy },
  U06520: {
    on_status_end: x => x.stName === '데스',
    on_summon: x => { const k = x.attrKinds(); if (k >= 1 && k <= 2) giveOwn(x, [x.self], '데스', 1); },
    on_attack: x => { if (x.ap >= 1) { x.add([x.self], { dp: -2, hp: -2 }); x.fx.bonus += 4; } },
  },
  U07766: { on_status_end: x => x.stName === '데스', on_summon: x => { const k = x.attrKinds(); if (k === 0 || k >= 3) giveOwn(x, [x.self], '데스', 1); } },
  U05895: { on_attack: x => { if (x.ap < 1) return; for (const u of [x.self, nextAlly(x)]) if (u) u.st = (u.st || []).filter(s => s.name !== '데스'); } },

  U06739: soulChange, U06743: soulChange, U06747: soulChange, U06751: soulChange, U06755: soulChange, U06759: soulChange, U06763: soulChange,

  U07104: { on_status_end: x => {
    if (x.stName !== '기가스') return false;
    const n = x.me.deck.length, name = n >= 41 ? x.d(x.self).n : n >= 31 ? '베타' : n >= 21 ? '감마' : n >= 11 ? '델타' : '기가스XG';
    const id = n >= 41 ? x.self.card.id : n >= 11 && n <= 20 ? Object.keys(x.S.cards).find(k => x.S.cards[k].n === '델타' && x.S.cards[k].rk === 'C') : x.idOf(name, 'U');
    born(x, id, 'last');
  } },
  U07321: trail(),
  U07324: trail({ on_attack: x => {
    const u = x.self; if (x.ap < 1 || !x.other || !u.flips?.length || !u.flips.every(Boolean)) return;
    x.kill([x.other]); perm(x, [u], { ap: 1, hp: 1 }); grantPerm(x, u, '용맹공격');
  } }),
  U07939: grow, U07940: grow, U07941: grow, U07942: grow,
  U07039: {
    on_status_end: x => { if (x.stName !== '리턴') return false; x.self.split = true; perm(x, [x.self], { ap: 2, hp: 2 }); },
    on_destroy: x => {
      if (!x.self.split) return;
      const half = Object.fromEntries(STATS.map(k => [k, x.part(x.self, k, 2, Math.ceil)]));
      if (x.st(x.self, 'hp') <= 0) half.hp = Math.ceil((x.self.base.hp || 0) / 2);
      const u = born(x, x.idOf('작은도주', 'U'), 'empty'); if (u) permSet(u, half);
    },
  },
  U07040: {
    on_kill: x => { const s = x.self.st?.find(s => s.name === '죄의시계'); if (!s) return; s.left -= 1; perm(x, [x.self], { ap: 1, hp: 1 }); },
    on_status_end: x => { if (x.stName !== '죄의시계') return false; const n = (x.self.kills || 0) + 1; x.hp(x.A.filter(u => u !== x.self), n); x.vanish([x.self]); },
  },
  U07564: {
    on_status_end: x => { if (x.stName !== '강림') return false; x.self.avatar = true; perm(x, [x.self], { ap: 1, dp: 1, hp: 1 }); },
    on_destroy: x => { if (x.self.avatar) x.give(x.me, x.S.rng.next() < 0.5 ? '용사의습격' : '용의보주'); },
  },
  U07335: {
    on_summon: x => { if (x.A.some(u => u !== x.self && (x.d(u).dp || 0) >= 40)) perm(x, [x.self], { hp: 1 }); else perm(x, [x.self], { ap: 3, hp: 1 }); },
    on_kill: x => ancientGear(x),
  },
  U04195: { on_kill: x => ancientGear(x) },
  U05665: {
    on_status_end: x => { if (x.stName !== '카운팅이큅') return false; const id = gearOf(x); if (id) x.equip(x.self, id); },
    on_destroy: x => { const h = handUnit(x), id = gearOf(x); if (h && id) h.gear = id; },
  },

  U08192: { on_summon: drainMagic }, U08193: { on_summon: drainMagic }, U08194: { on_summon: drainMagic }, U08195: { on_summon: drainMagic },
  U08196: { on_summon: drainMagic }, U08197: { on_summon: drainMagic }, U08198: { on_summon: drainMagic },

  U08199: defender(x => {
    burn1(x);
    const i = x.foe.grave.findLastIndex(c => x.card(c).t === 'U'); if (i >= 0 && born(x, x.foe.grave[i].id, 'next')) x.foe.grave.splice(i, 1);
  }),
  // 적 소각장 맨 위 '유닛'(위에 마법이 있어도)을 가져와 바로 다음 자리에 끼워 넣음(원작)
  U01309: { on_destroy: x => { const i = x.foe.grave.findLastIndex(c => x.card(c).t === 'U'); if (i >= 0 && x.me.field.includes(null) && x.putAt(x.me, x.self.slot, x.foe.grave[i].id)) x.foe.grave.splice(i, 1); } },
  U08200: defender(x => { burn1(x); const h = handUnit(x), id = x.idOf('메테오', 'M'); if (h && id) x.setHand(x.me, x.me.hand.indexOf(h), x.cardAt(id, 2)); }),
  U08201: defender(x => {
    const i = x.foe.hand.findIndex(c => c && x.card(c).t === 'M'); if (i < 0) return;
    const F = x.me.field, at = F.findLastIndex(Boolean) + 1;
    const c = x.foe.hand[i]; x.foe.hand[i] = null; if (at >= F.length) return;   // 자리가 없으면 카드만 사라짐(원작)
    F[at] = { kind: 'M', card: c, owner: x.me.i, slot: at, lv: c.lvOv ?? (x.card(c).lv || 0), acted: true, placedTurn: x.turn, publicResult: true };
    x.S.log.push({ e: 'magicMoved', p: x.me.i, fromPlayer: x.foe.i, slot: at, id: c.id, publicResult: true, source: 'U08201' });
  }),
  U08202: defender(x => takeFoe(x, L => L.filter(c => x.card(c).t === 'U').sort((a, b) => x.card(b).lv - x.card(a).lv)[0])),
  U08203: defender(x => { burn1(x); const h = handUnit(x), id = x.idOf('투석기', 'I'); if (h && id) h.gear = id; }),
  U08205: defender(x => {
    burn1(x); const L = x.A.filter(u => u !== x.self); if (L.length) perm(x, L, { ap: 1, hp: 1 });
    for (const h of cardsOf(x.me)) if (x.card(h).t === 'U') h.hm = [...(h.hm || []), { s: 'ap', d: 1, perm: true }, { s: 'hp', d: 1, perm: true }];
  }),

  U08215: castle, U08216: castle, U08217: castle, U08218: castle, U08219: castle, U08220: castle, U08221: castle,
  U08222: { on_summon: x => {
    const t = x.B.at(-1); if (!t) return;
    const s = x.self.slot; x.morphTo(x.self, t.card.id);
    const u = x.me.field[s]; if (!u) return;
    u.kills = t.kills || 0; u.st = (t.st || []).map(v => ({ ...v }));
    if (t.item) x.equip(u, t.item.id);
  } },
  U08230: unity, U08231: unity, U08232: unity, U08233: unity, U08234: unity, U08235: unity, U08236: unity,
  U08259: { on_summon: x => { x.make('수줍은고백', 'empty', 1); } },

  U08278: sky(), U08279: sky(), U08280: sky(), U08281: sky(), U08282: sky(), U08283: sky(), U08284: sky(),

  U08299: thornCard, U08300: thornCard, U08301: thornCard, U08302: thornCard, U08303: thornCard, U08304: thornCard, U08305: thornCard,
  U08306: engraver(x => {
    const t = x.other; if (!t || t.kind !== 'U') return;
    const n = Math.abs(x.len(x.self) - x.len(t));
    if (n) x.fx.bonus += n; else x.set([t], { ap: x.part(t, 'ap', 2, Math.floor), hp: Math.floor(x.st(t, 'hp') / 2) });
  }),
  U08307: engraver(x => { const u = x.B.find(u => u !== x.other && u.slot > (x.other ? x.other.slot : -1) && !u.acted); if (u) x.hp([u], 4); }),
  U08308: engraver(x => {
    const t = x.other; if (x.fx && t) { const o = x.fx.o ||= { mul: 1, div: 1 }; o.DP ??= x.raw(t, 'dp'); }
    const last = x.foe.field.filter(Boolean).at(-1);   // 적 필드 맨 뒤 카드가 기호 있던 유닛이면 맞는 유닛의 그 수치도 같은 값(AP는 -2)이 됨(원작)
    const copyTo = (k, v) => { const d = v - x.raw(t, k); if (d) t.mods.push({ s: k, d, force: true, until: 'turn', src: 'U08308' }); };
    for (const u of x.B) {
      for (const k of STATS) {
        if (!['▲', '▼', '★'].includes(x.symOf(u, k))) continue;
        const v = x.raw(u, k); u.mods = u.mods.filter(m => m.s !== 'sym:' + k); u.sym = { ...u.sym, [k]: '▼' }; const d = v - (k === 'ap' ? 2 : 0) - x.raw(u, k); if (d) u.mods.push({ s: k, d, force: true, until: 'perm', src: 'U08308' });   // AP에 기호가 있던 유닛만 AP-2
        if (t && u !== t && u === last && k !== 'hp') copyTo(k, k === 'ap' ? v - 2 : v);
      }
    }
  }),
  U08309: engraver(x => {
    const n = x.B.filter(u => u.st?.length).length; if (n) x.add([x.self], { ap: n, hp: n });
    const t = x.other; if (t?.st?.length) { t.st = []; }
  }),
  U08310: engraver(x => { const d = x.turn % 10; if (d <= 4) { if (x.other) x.add([x.other], { ap: -4 }); } else x.fx.bonus += Math.floor(d / 2); }),
  U08311: engraver(x => { const u = nextReady(x); if (!u) return; x.grantOwn([u], '리벤지', false, Infinity); if (u.gsk?.name === '리벤지') u.gsk.add = true; }, {}),   // 공격기술은 그대로
  // 라쉬레트(12-23 확인: 낙뢰·감전 각 1턴)
  U08312: engraver(x => { const u = nextReady(x); if (u) x.status([u], '낙뢰', 1); const e = x.B[x.B.length - 1]; if (e) x.status([e], '감전', 1); }, {
    statuses: { 낙뢰: {
      on: x => { const v = x.state.left + 1; for (const [k, d] of [['ap', 3 * v], ['hp', v]]) x.add([x.self], { [k]: d }); },
      end: x => { if (!x.live(x.self)) return; x.add([x.self], { ap: -1, dp: -1, hp: -1 }); x.grant([x.self], '일반공격'); } } } }),
  U08313: engraver(x => {
    const [a, b] = x.B; if (!a || !b) return;
    const p = x.d(a), q = x.d(b);
    if (!(p.race === q.race && p.race !== '없음') && !(p.aff === q.aff && p.aff !== '없음')) return;
    for (const u of [a, b]) { u.raceOv = '없음'; u.affOv = '없음'; }
    if (x.fx && x.other) { const o = x.fx.o ||= { mul: 1, div: 1 }; o.DP ??= x.raw(x.other, 'dp'); }   // 데미지는 깎이기 전 DP로 셈(원작)
    x.add([a, b], { ap: -1, dp: -1 });
  }),

  U08345: { on_summon: scan }, U08347: { on_summon: scan }, U08348: { on_summon: scan }, U08349: { on_summon: scan },
  U08346: { on_summon: scan, on_attack: x => { const t = x.other; if (x.ap >= 1 && t?.kind === 'M') x.kill([t]); } },
  U08350: { on_summon: scan, on_attack: x => { const t = x.other; if (t && x.S.ab?.[t.card.id]?.sh?.length) x.fx.bonus += 2; } },

  U08470: { on_summon: rewind }, U08471: { on_summon: rewind }, U08472: { on_summon: rewind }, U08473: { on_summon: rewind },
  U08474: { on_summon: rewind }, U08475: { on_summon: rewind }, U08476: { on_summon: rewind },

};
// ---------- 뒤에 추가한 묶음 ----------
const majority = map => x => {
  const e = Object.entries(prodOf(x, x.me)).filter(([, v]) => v > 0).sort((a, b) => b[1] - a[1]);
  if (!e.length || (e[1] && e[1][1] === e[0][1])) return;
  const id = map[e[0][0]] && x.idOf(map[e[0][0]], 'U'); if (id) x.morphTo(x.self, id);
};
const majorStatus = (name, map) => ({ on_status_start: x => { if (x.stName !== name) return false; majority(map)(x); } });
const lateSummer = x => {
  if (x.stName !== '중급열사') return false;
  return;   // 실제 효과는 custom_us.js ST_ALL
};
const holiday = x => {
  const h = x.me.hand.filter(c => c && x.card(c).t === 'U' && (c.lvOv ?? x.card(c).lv) >= 3).sort((a, b) => (b.lvOv ?? x.card(b).lv) - (a.lvOv ?? x.card(a).lv))[0];
  if (!h) return;
  const at = x.card(h).at, color = at && at !== '무' && at !== '없음';
  h.costOv = { a: color ? { [at]: 2 } : {}, t: 2 }; h.lvOv = 2; delete h.lvPerm;
};
const summer = { on_kill: x => { const u = x.B.find(u => u !== x.other && u.slot > (x.other ? x.other.slot : -1)); if (u) silent(x, u, '중급열사', 2, x.self.card.id); }, on_destroy: holiday, on_status_start: lateSummer };
const frost = {
  on_destroy: x => { const k = x.killer; if (k && x.live(k)) silent(x, k, '동사', x.self.lv <= 4 ? 1 : 2, x.self.card.id); },
  on_soul_cost: () => {},
  on_status_start: x => {
    if (x.stName === '동사') return;   // custom_us.js ST_ALL
    return forbid(x);
  },
};
// ---------- 케이지(철새용병단) ----------
const BIRDS = ['캐리온크로우', '패러키트', '스패로우', '만다린덕', '크레인', '데저트이글', '펠리컨'];
const flock = {
  on_soul_cost: x => {
    if (!x.has(x.self, '케이지')) return;
    const n = x.A.filter(u => u !== x.self && x.has(u, '훈련')).length;
    giveOwn(x, [x.self], n >= 2 ? '훈련' : '중급강화', 1);
  },
  on_status_start: x => x.stName === '케이지' ? true : x.stName === '훈련' || x.stName === '중급강화' ? 'table' : false,
  on_destroy: x => {
    const c = x.me.hand[0]; if (!c || x.card(c).t === 'U') return;
    const at = x.card(c).at, id = Object.keys(x.S.cards).find(k => { const d = x.S.cards[k]; return d.t === 'U' && d.rk === 'C' && d.at === at && BIRDS.includes(d.n); });
    if (id) x.setHand(x.me, 0, x.cardAt(id, x.S.cards[id].lv));
  },
};
const inspire = x => {
  const u = x.self, aff = x.d(u).aff;
  for (const v of x.A) if (v !== u) { const d = x.d(v), n = (d.aff === aff ? 2 : 1) + ((d.dp || 0) >= 40 ? 0 : 1); x.add([v], { ap: n, hp: n }); }
};
const command = x => {
  if (x.ap < 1) return;
  const aff = x.d(x.self).aff, n = Math.ceil([...cardsOf(x.me).map(c => x.card(c)).filter(d => d.t === 'U'), ...x.A.filter(u => u !== x.self).map(u => x.d(u))].filter(d => d.aff === aff).length / 2);
  if (n) x.add([x.self], { ap: n, hp: n });
};
const general = { on_summon: inspire, on_attack: command };
const support = {
  on_summon: x => giveOwn(x, [x.self], x.attacking() ? '공격증폭' : '체력증폭', 2),
  on_status_start: x => { if (x.stName === '공격증폭') x.add([x.self], { ap: 4 }); else if (x.stName === '체력증폭') x.add([x.self], { hp: 3 }); else return false; },
};
const ekam = u => { u.raceOv = '에카마엘'; u.affOv = '에카마엘'; u.card.affOv = '에카마엘'; };
const riseFrom = who => x => {
  const P = who(x);
  for (let n = 0; n < 2; n++) {
    const i = P.grave.findLastIndex(c => x.card(c).t === 'U' && x.card(c).lv === 1 && c !== x.self.card); if (i < 0) break;
    if (!born(x, P.grave[i].id, 'last')) break;
    P.grave.splice(i, 1);
  }
};
const lv1Guard = x => { x.fx.reduce += x.A.filter(u => u !== x.self && u.lv === 1).length; };

Object.assign(P, {
  U06127: majorStatus('삼고초려', { 암흑: '사마의중달', 불: '하후돈원양', 물: '주유공근', 숲: '관우운장', 금속: '조운자룡', 대지: '마초맹기', 빛: '손책백부' }),
  U04209: majorStatus('아리아', { 암흑: '은룡', 불: '카룸무', 물: '해룡', 숲: '크루네', 금속: '한량장군', 대지: '오델론', 빛: '엘리온' }),
  U06605: { on_status_start: x => {
    if (x.stName !== '그레이브파워') return false;
    const n = Math.floor((x.me.grave.length % 10) / 2); if (n) x.add([x.self], { ap: n, hp: n });
    const h = x.me.hero?.find(h => h.n === '그레이브파워'); if (h) h.c = Math.max(0, h.c - 1);
  } },
  U07430: landCard({ on_attack: x => { const t = x.other; if (x.ap >= 1 && t?.st?.length) { t.st = []; } } }),
  U06814: { on_attack: x => { const t = x.other; if (x.ap >= 1 && t?.kind === 'U' && x.raw(t, 'ap') < x.st(t, 'hp')) x.set([t], { hp: x.st(t, 'ap') }); }, on_status_start: tableFor('중급디바') },
  U06815: { on_attack: x => { const t = x.other; if (x.ap >= 1 && t && x.d(t).at !== attr(x, x.self)) x.add([x.self], { ap: 2 }); }, on_status_start: tableFor('중급디바') },
  U07061: support, U07062: support,
  U07566: summer, U07567: summer, U07568: summer, U07569: summer, U07570: summer, U07571: summer, U07572: summer,
  U07231: frost, U07232: frost, U07233: frost, U07234: frost, U07235: frost, U07236: frost, U07237: frost,
  U07528: general, U07529: general, U07530: general, U07531: general, U07532: general, U07533: general, U07534: general,
  U06950: { ...flock, on_attack: x => { if (x.ap >= 1 && x.other && x.other.flips?.length && x.other.flips.every(Boolean)) x.kill([x.other]); } },
  U06951: flock, U06952: flock, U06954: flock, U06955: flock,
  U06953: { ...flock, on_attack: x => { const n = Math.min(3, x.coinN(x.self, 'hp')); if (n) x.add([x.self], { hp: n }); } },
  U07543: {
    on_kill: x => { const u = x.B.filter(u => u !== x.other).at(-1); if (u) silent(x, u, '업보', 3, x.self.card.id); },
    on_status_start: x => {
      if (x.stName !== '업보') return false;
      const left = x.state.total === Infinity ? 9 : x.state.left + 1, n = Math.abs(left - x.st(x.self, 'ap')); if (n) x.add([x.self], { hp: -n });
    },
    on_destroy: x => {
      const name = { 암흑: '견야차', 불: '아그니', 물: '북해빙병', 숲: '팬더', 금속: '보라매', 대지: '몽식맥', 빛: '선학' }[attr(x, x.self)]; if (!name) return;
      const u = born(x, x.idOf(name, 'U'), 'last'); if (u) { u.lv = 2; u.soulOv = { a: { [attr(x, u)]: 2 }, t: 2 }; }
    },
  },
  U07906: {
    on_summon: riseFrom(x => x.me), on_defend: lv1Guard,
    on_kill: x => { const h = x.me.hand.find(c => c && x.card(c).t === 'U' && (c.lvOv ?? x.card(c).lv) === 1); if (h) born(x, h.id, 'next'); },
  },
  U07907: {
    on_summon: riseFrom(x => x.foe), on_defend: lv1Guard,
    on_kill: x => {
      x.discard(x.foe, d => d.t === 'L' || (d.t === 'U' && d.lv === 1));
      const c = x.foe.grave.at(-1); if (c && x.card(c).t === 'U' && x.card(c).lv === 1 && born(x, c.id, 'next')) x.foe.grave.pop();
    },
  },
  U08177: {
    on_attack: x => { if (x.ap < 1) return; const n = [...cardsOf(x.me), ...cardsOf(x.foe)].filter(c => x.card(c).t === 'L').length; if (n) x.add([x.self], { ap: n, hp: n }); },
    on_destroy: x => { if (x.killer) x.kill([x.killer]); x.land(x.me); x.discard(x.foe, () => true); },
    on_summon: x => { const id = x.idOf('곡괭이', 'I'); if (id) for (const u of x.A) if (u !== x.self && !u.item) x.equip(u, id); },
  },
  U08514: {
    on_summon: x => {
      const e = Object.entries(prodOf(x, x.me)).filter(([, v]) => v > 0), c = x.foe.hand[0], L = x.me.back[0];
      if (e.length <= 1 && c && L && !(e.length && x.card(c).at === e[0][0])) x.foe.hand[0] = { id: L.id, k: x.S.uid++, made: true };
    },
    on_attack: x => {
      const a = ['장비', '마법', '야수'][Math.floor(x.S.rng.next() * 3)], t = x.other;
      x.self.eqOv = [a];
      if (t?.kind === 'U' && x.eq(t, a)) giveOwn(x, [t], '스턴', 2);
    },
    on_destroy: x => { const k = x.killer; if (k && (x.d(k).dp || 0) >= 60) x.kill([k]); },
  },
  U08207: {
    on_destroy: x => {
      const id = x.idOf('성탄절선물', 'I'); if (!id) return;
      let n = x.self.kills || 0;
      for (let i = 0; i < x.foe.hand.length && n > 0; i++) if (x.foe.hand[i]) { x.setHand(x.foe, i, x.cardAt(id, x.S.cards[id].lv)); n--; }
    },
    on_summon: x => { x.make('산타의방문', 'empty', 1); },
  },
  U08485: {
    on_summon: x => { const h = x.foe.hand.find(c => c && x.card(c).t === 'U'); if (h) { h.raceOv = '에카마엘'; h.affOv = '에카마엘'; } },
    on_destroy: x => {   // 원작: 모두 종족·소속을 바꾼 뒤의 수로 한꺼번에 계산(도중에 죽는 유닛도 셈)
      for (const u of x.B) ekam(u);
      x.S.ekN = [...cardsOf(x.foe).map(c => [x.card(c), c.affOv]), ...x.B.map(u => [x.d(u), u.affOv])].filter(([d, aff]) => d.t === 'U' && (d.race === '에카마엘' || (aff ?? d.aff) === '에카마엘')).length;
      for (const u of x.B) giveOwn(x, [u], '영력침투', 2); delete x.S.ekN;
    },
    on_status_start: x => {
      if (x.stName !== '영력침투') return false;
      ekam(x.self);
      const L = [...cardsOf(x.me).map(c => [x.card(c), c.affOv]), ...x.A.map(u => [x.d(u), u.affOv])];
      const n = L.filter(([d, aff]) => d.t === 'U' && (d.race === '에카마엘' || (aff ?? d.aff) === '에카마엘')).length, m = x.S.ekN ?? n;
      if (m) x.add([x.self], { ap: -m, hp: -m });
    },
  },
  U08504: {
    on_status_start: x => { if (x.stName !== '만석기원') return false; if (x.me.back.some(L => x.card(L).n === '소원의달')) x.me.nextSoul.t += 1; },
    on_kill: x => {
      const i = x.me.back.findLastIndex(L => x.card(L).lp === 1), id = x.idOf('소원의달', 'L');
      if (i < 0 || !id) return;
      x.me.back[i] = { ...x.me.back[i], id }; grantPerm(x, x.self, '솔생성');
    },
    on_destroy: x => { x.swapLand(x.me, '소원의달', '소원의보름달', 1); },
  },
  U08314: {
    on_attack: soulAtk(x => { x.set([x.self], { dp: 4 }); if (!x.self.awake) grantPerm(x, x.self, '실드어택'); }),
    on_defend: x => { const t = x.other; if (x.self.awake || t?.kind !== 'U' || !x.has(t, '영혼각인')) return; x.self.awake = true; x.kill([t]); },
    on_summon: dominate, on_status_end: engraveEnd,
  },
});
// ---------- 숙련(장착계열) + 히어로서포트 / 라이트닝버그 ----------
const heroHeld = x => { if (!String(x.stName).includes('히어로')) return false; const at = attr(x, x.self); if (x.pureSoul(at)) x.add([x.self], st3(heroBonus(prodOf(x, x.me)[at]))); };
const skilled = kind => ({ on_attack: x => { if (x.ap >= 1 && x.other && x.eq(x.other, kind)) x.fx.bonus += 2; }, on_status_start: heroHeld });
for (const [id, kind] of [['U07394', '마법'], ['U07395', '장비'], ['U07396', '장비'], ['U07397', '마법'], ['U07398', '야수'], ['U07399', '장비'], ['U07400', '야수']]) P[id] = skilled(kind);
P.U03702 = {
  on_attack: x => { const t = x.other; if (t && x.ap >= 1 && (x.eq(t, '장비') || x.eq(t, '야수'))) x.status([t], '중급중독', 3); },
  on_status_start: () => 'table',
};

// 고대의힘: 파괴한 유닛 레벨에 따른 고대시리즈 장착. 신발만 상성 보너스가 그 턴에는 아직 없음(원작 1-1)
const ancientGear = x => {
  if (!x.other) return;
  const u = x.self, n = ['고대의반지', '고대의벨트', '고대의신발', '고대의검', '고대의갑옷', '고대의투구'][Math.min(6, Math.max(1, x.other.lv)) - 1], id = x.idOf(n, 'I');
  if (!id) return; const had = u.item; x.equip(u, id);
  if (n === '고대의신발') x.afterAttack(() => { if (x.live(u) && u.item && u.item !== had && u.item.id === id) x.add([u], { ap: -1, hp: -1 }); });
};
export default P;

function sky() {
  return { on_summon: x => { if (x.pureSoul(attr(x, x.self))) x.make('시스카이', 'empty', 1); } };
}
function gearOf(x) {
  const name = { 암흑: '조커의마스크', 불: '번자켓', 물: '인어선수상', 숲: '마지막잎새', 금속: '헤비엑스', 대지: '거인의벨트', 빛: '샤이닝플라워' }[attr(x, x.self)];
  return name && x.idOf(name, 'I');
}
