// X조: 유닛 직접 코드(새 시점 키 atkSeal·atkHit·atkKill·selfDie·drop·passive·turn_end — engine.patch 필요). 해석은 assumptions.md
const P = {};
const noop = () => {};
const ids = s => s.split(/\s+/).map(v => 'U' + v);
const reg = (list, def) => { for (const id of ids(list)) P[id] = def; };
const num = id => +id.slice(1);
const inR = R => id => R.some(([a, b]) => num(id) >= a && num(id) <= b);
const nameOf = (a, t) => a.card(t.card).n;
// 상성: 받는 유닛(a.self)이 먼저 있었거나, 상대가 먼저면 다음 턴부터(synergy와 같은 규칙)
const partner = (a, name, rk) => a.field().some(p => p !== a.self && nameOf(a, p) === name && (!rk || a.card(p.card).rk === rk) && (a.self.summonTurn < a.S.turn || p.seq > a.self.seq));
const held = (a, ...names) => !!a.self.item && names.includes(a.S.cards[a.self.item.id].n);

// ---------- 처치 효과(행이 자신 파괴 시점으로 잘못 적힌 카드) ----------
const kill = f => ({ drop: ['on_destroy'], atkKill: f });
P.U00339 = kill(x => { x.make('스켈톤', 'next', 1); });
P.U00344 = kill(x => { x.make('낙석', 'next', 1, true); });
P.U00442 = kill(x => { x.make('라이트닝볼트', 'next', 1); });
P.U00558 = kill(x => { const o = x.other; if (!o) return; const c = x.d(o).cost || { a: {}, t: 0 }; for (const [a, n] of Object.entries(c.a || {})) x.me.nextSoul.a[a] = (x.me.nextSoul.a[a] || 0) + n; x.me.nextSoul.t += c.t || 0; });
reg('00942 07109', kill(x => { const n = x.other?.base?.hp || 0; if (n) x.pool(x.B, n, 'HP'); }));

// ---------- 4차 강화 오오라 ----------
const AURA4 = new Set(ids('02166 02167 02168 02169 02170 02171 02172 03703 03704 03705 03706 03707 03708 03709 05702 06628 06629 06630 06631 06632 06633 06634'));
const aura4 = a => {
  const n = a.me.back.length;
  for (const t of a.field()) {
    if (t === a.self || AURA4.has(t.card.id)) continue;
    a.add(n % 2 ? { ap: 2 } : { hp: 2 }, t);
    if (n >= a.S.opt.backfield) a.add({ ap: 1, hp: 1 }, t);
  }
};
reg('02166 02168 02171 03703 03706 03708 06630 06632 06634', { passive: aura4 });
P.U06628 = { passive: aura4, on_attack: x => { if (x.other && x.other.lv <= x.self.lv) x.fx.bonus += 1; } };

// ---------- 에피소드·챕터 오라: 자신을 뺀 해당 아군 유닛 수만큼 그 유닛들 공체 증가 ----------
const countAura = test => a => {
  const L = a.field().filter(t => t !== a.self && test(t.card.id)); if (!L.length) return;
  const [ap, hp] = [[1, 0], [1, 1], [2, 1], [2, 2]][Math.min(4, L.length) - 1];
  for (const t of L) a.add({ ap, hp }, t);
};
reg('06120 06122 06124 06126', { passive: countAura(inR([[1,261],[268,270],[272,275],[277,313],[315,322],[324,347],[3920,3925]])) });
reg('08496 08498 08500', { passive: countAura(inR([[3796,3919],[3926,4350],[4358,5563],[5571,5814],[5868,6126],[6163,6659],[6663,6689],[6691,7160],[7163,7200],[7202,7238],[7271,7301],[7304,7350],[7352,7450],[7465,7527],[7564,7754],[7756,7981],[7983,8028],[8030,8486],[8495,8608],[8610,8632],[8640,8640],[8642,8673]])) });

// ---------- 종족·소속 오라 ----------
const kin = (a, key) => { const v = a.d[key]; return !v || v === '없음' ? [] : a.field().filter(t => t !== a.self && a.card(t.card)[key] === v); };
reg('06268 06389', { passive: a => { for (const t of kin(a, 'race')) a.add({ ap: 1, hp: 1 }, t); } });
P.U07038 = { passive: a => { const even = a.me.back.length % 2 === 0; for (const t of kin(a, 'race')) a.add(even ? { ap: 2, hp: 1 } : { ap: 1, hp: 2 }, t); } };
P.U07254 = {
  passive: a => { for (const t of kin(a, 'aff')) a.add({ ap: 1, hp: 1 }, t); },
  on_defend: x => { const v = x.d(x.self).aff; if (v && v !== '없음') x.fx.reduce += x.A.filter(u => u !== x.self && x.d(u).aff === v).length; },
};

// ---------- 포춘 오오라 ----------
const FORTUNE = new Set(ids('05005 05006 05007 05008 05009 05010 05011 06271 06272 06391 07319 08098 08099 08100 08101 08102 08103 08104'));
const fortune = a => {
  const odd = a.me.back.length % 2;
  for (const t of a.field()) {
    if (FORTUNE.has(t.card.id)) continue;
    if (odd) a.coin(Object.fromEntries(['ap', 'dp', 'hp'].filter(k => t.coin[k] && t.coin[k].op !== '-').map(k => [k, 1])), t);
    else a.rate(0.2, t);
  }
};
P.U05006 = { passive: fortune };
P.U06272 = { passive: fortune, turn_start: () => false, atkSeal: x => { const o = x.other; if (o && x.ap <= 0) x.addT([o], { ap: -3, hp: -3 }, 'permanent'); } };

// ---------- 상성(받는 쪽·아이템 쪽 행에 없는 것만) ----------
P.U01171 = { passive: a => { if (held(a, '야수반지', '그린맨의자켓')) a.add({ ap: 1 }); } };
P.U02964 = { passive: a => { if (partner(a, '캡틴잭')) { a.coin({ ap: 1 }); a.rate(0.15); } } };
P.U03128 = { passive: a => { if (partner(a, '컨빅터')) a.add({ dp: 1, hp: 1 }); } };
// ---------- 카드의 남은 행이 이미 다른 행·상태·능력치 계산으로 처리되는 것 ----------
reg('01501 06436 03556 03716 03721 03727 05571 05292 06835 06837 06840 06022', { passive: noop });

// ---------- 성장 유닛: 3턴마다 다음 단계 ----------
const grow = (next, first) => x => {
  const u = x.self; if (!first && !u.growing) return false;
  const age = u.grownAt != null ? x.turn - u.grownAt : x.turn - u.summonTurn + 1;
  if (age < 3) return false;
  x.morph([u], next);
  const n = x.me.field[u.slot];
  if (n && n !== u && n.kind === 'U') { n.growing = true; n.grownAt = x.turn; n.summonTurn = u.summonTurn; }
};
for (const [id, next] of [['U02853', '슬레지어'], ['U02865', '미뤼미르'], ['U02875', '마물사냥꾼'], ['U02889', '선샤인레이디'], ['U02910', '카시아'], ['U02928', '위자드'], ['U03037', '전투멧돼지']]) P[id] = { turn_end: grow(next, true) };
// 중간 단계: 성장해 온 유닛(growing)만 이어서 자람. 직접 소환한 유닛은 그대로
for (const [id, next] of [['U01870', '고스트로드'], ['U02036', '빙검의여신'], ['U02352', '히어로'], ['U00936', '세라핌'], ['U01777', '프엠시카'], ['U00067', '베테랑위자드']]) P[id] = { turn_end: grow(next, false) };

// ---------- 데미지 뒤 ----------
P.U00947 = { atkHit: x => { const o = x.other; if (!o || x.ap < 1 || !(x.fx.hpDmg > 0) || x.st(o, 'hp') <= 0 || !(x.ap > x.fx.ap0.get(o))) return; o.sealed = o.sealed || 'turn'; o.acted = true; x.fx.noCounter = true; x.toBack([o]); } };
P.U04201 = {
  atkHit: x => { const n = x.A.filter(u => u.st?.length).length; if (x.ap >= 1 && n) x.add([x.self], { ap: n, hp: n }); },
  on_defend: x => { x.fx.reduce += x.B.filter(u => u.st?.length).length; },
};
P.U07147 = {
  atkHit: x => { const n = Math.ceil((x.fx.hpDmg || 0) / 2); if (x.ap >= 1 && n) x.add([x.self], { ap: n, hp: n }); },
  drop: ['on_destroy'],
  selfDie: x => { const i = x.foe.ench.findIndex(s => s.length); if (i < 0) return; const e = x.foe.ench[i].pop(); x.S.players[e.owner].grave.push(e.card); x.S.log.push({ e: 'disenchant', field: x.foe.i, slot: i, owner: e.owner, id: e.card.id }); },
};
const kend = {
  drop: ['on_attack'],
  atkHit: x => { x.addT([x.self], { ap: x.raw(x.self, 'ap') > 1 ? -1 : 0 }, 'permanent'); if (x.other && x.live(x.other)) x.add([x.other], { ap: -2 }); },
  on_defend: x => { if (x.st(x.self, 'hp') > 1) x.addT([x.self], { hp: -1 }, 'permanent'); const o = x.other; if (o && x.live(o)) { x.add([o], { hp: -1 }); x.slay([o]); } },
  shadow: [x => {
    const u = x.self, up = Math.max(0, (x.card(u.card).up || 0) + (u.upd || 0) - (u.handUp || 0)), stated = !!u.st?.length;
    u.mods = u.mods.filter(m => ['aura', 'syn'].includes(m.src) || (m.src === 'st' && m.s === 'dp') || (u.item && m.src === u.item.id));   // 상태는 남지만 이미 받은 공·체 보너스는 사라짐(원작)
    u.dmg = 0; u.apDmg = 0; u.dpDmg = 0;
    if (!stated) { u.gsk = null; delete u.sealed; }
    x.addT([u], { ap: up, hp: up }, 'permanent');
    u.upd = (u.upd || 0) + 1;
  }],
};
reg('08447 08449 08451', kend);
P.U07339 = {
  drop: ['on_destroy'],
  on_attack: x => { x.fx.power = x.raw(x.self, 'ap') + x.raw(x.self, 'dp') + x.st(x.self, 'hp'); },
  atkHit: x => x.vanish([x.self]),
  selfDie: x => { if (!x.self.hate) return; x.add(x.B, { ap: -1, hp: -1 }); x.slay(x.B); },
  shadow: [x => { x.self.hate = true; }],
};

// ---------- 방어기술보다 먼저 ----------
const special = (x, o) => o && !['일반공격', '일반방어', '없음'].includes(x.skill(o)) && !o.sealed;
P.U05406 = { drop: ['on_attack'], atkSeal: x => { const o = x.other; if (x.ap < 1 || !special(x, o)) return; o.sealed = 'turn'; x.set([o], { ap: 0, dp: 0 }); } };
P.U06529 = { drop: ['on_attack'], atkSeal: x => { const o = x.other; if (x.ap >= 1 && special(x, o)) o.sealed = 'turn'; } };

export default P;
