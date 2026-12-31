// S2조(2차 유닛). 형식은 engine/custom_y.js 와 같음(x = effects.js 유닛 직접 코드 도우미). 해석은 assumptions.md
// 글이 같은 기존 카드의 직접 코드를 그대로 쓰기 위해 형제 모듈을 import 함 → engine/ 안에 두어야 함
import K from './custom_k.js';
import N from './custom_n.js';
import PP from './custom_p.js';
import X from './custom_x.js';
import Y from './custom_y.js';
import { dispelMagic } from './data/card-types.js';
const P = {};
const reg = (list, def) => { for (const v of list.split(/\s+/).filter(Boolean)) P['U' + v] = { ...def }; };
const noop = () => {};
const STATS = ['ap', 'dp', 'hp'];
const all = n => ({ ap: n, dp: n, hp: n });
const newCard = (x, id, o) => ({ id, k: x.S.uid++, made: true, ...o });
const born = (x, name, where = 'last', stun = false, side = x.me.i) => { const F = x.S.players[side].field, old = new Set(F); x.make(name, where, 1, stun, side); return F.find(u => u && !old.has(u)) || null; };
const hu = (x, Pl) => Pl.hand.filter(c => c && x.card(c).t === 'U');
const hst = (c, name, turns = 1) => { c.hst = [...(c.hst || []).filter(s => s.name !== name), { name, turns }]; };
const lvOf = (x, c) => c.lvOv ?? x.card(c).lv ?? 0;
const nHand = x => x.hand(x.me).length;
const nameOf = (a, t) => a.card(t.card).n;
// 상성: 상대가 먼저 있었거나, 상대가 나중이면 다음 턴부터(synergy와 같은 규칙)
const partner = (a, name) => a.field().some(p => p !== a.self && nameOf(a, p) === name && (a.self.summonTurn < a.S.turn || p.seq > a.self.seq));
// 이미 상대 카드·아이템의 행이나 다른 규칙으로 처리되는 글만 남은 카드
const done = list => reg(list, { passive: noop });
// 상태 설명 행은 공통 상태 표가 처리
const table = () => 'table';
// 섀도우쉬프트: 종족·소속을 아군 핸드 유닛1의 것으로
const shift = x => { const h = hu(x, x.me)[0]; if (!h) return; const d = x.card(h); x.self.raceOv = h.raceOv || d.race; x.self.affOv = h.affOv || d.aff; };

// ---------- 결계해제 ----------
const unbind = x => { const c = hu(x, x.foe).find(c => !(c.hst || []).some(s => s.name === '결계해제')); if (c) hst(c, '결계해제', 3); };

// ---------- 핫섬머 ----------
reg('04118 04122 04127', { drop: ['on_destroy'], selfDie: x => { const n = x.mu(x.foe); if (n > 0) for (const c of hu(x, x.foe)) hst(c, '열사', n); } });

// ---------- 야수 이동(드래곤테이밍) ----------
P.U00440 = {
  atkHit: x => {
    const o = x.other, s = x.self; if (x.ap < 1 || !o || !x.live(o) || !(x.fx.hpDmg > 0 || x.fx.dpDmg > 0) || o.lv < s.lv || !x.eq(o, '야수') || x.st(o, 'hp') <= 0) return;
    if (x.me.field.every(Boolean)) return; x.moveTo(o, x.me, s.slot + 1);   // 바로 다음 위치에 끼워 넣음(원작)
  },
};

// ---------- 상성(자신이 받는 쪽) ----------
P.U00571 = { passive: a => { if (partner(a, '마그마웍')) a.add({ ap: 1 }); } };
P.U02901 = { passive: a => { if (partner(a, '욕망의군주')) a.coin({ ap: -1, dp: -1, hp: -1 }); } };
done('02488 03720 03730');

// ---------- 네추럴서먼 ----------
P.U01312 = { drop: ['on_destroy'], atkKill: x => { const o = x.other; if (!o) return; const c = hu(x, x.me).find(c => lvOf(x, c) <= o.lv); if (c) x.summonAt(c.id, 'last', {}); } };

// ---------- 포비든파워 · 포비든스탯 ----------
reg('01530 01532 01535 01675', {
  on_status_start: x => {
    if (x.stName !== '포비든파워') return false;
    const u = x.self;
    if (x.pureSoul(x.d(u).at)) x.add([u], { ap: 2, hp: 2 });
    else { const hp = x.st(u, 'hp'); x.add([u], { hp: Math.floor(hp / 2) - hp }); }
  },
});
P.U03222 = {
  drop: ['on_destroy'],
  selfDie: x => { if (x.me.deck.length < x.foe.deck.length) x.addHand(x.me, newCard(x, x.self.card.id)); },
  on_status_start: x => { if (x.stName !== '포비든스탯') return false; if (!x.pureSoul('숲')) x.add([x.self], { ap: -1, hp: -1 }); },
};

// ---------- 4차 강화 오오라(custom_x.js의 aura4와 같음) ----------
const AURA4 = new Set('02166 02167 02168 02169 02170 02171 02172 03703 03704 03705 03706 03707 03708 03709 05702 06628 06629 06630 06631 06632 06633 06634'.split(' ').map(v => 'U' + v));
const aura4 = a => {
  const n = a.me.back.length;
  for (const t of a.field()) {
    if (t === a.self || AURA4.has(t.card.id)) continue;
    a.add(n % 2 ? { ap: 2 } : { hp: 2 }, t);
    if (n >= a.S.opt.backfield) a.add({ ap: 1, hp: 1 }, t);
  }
};
reg('02167 02172 03705', { passive: aura4 });

// ---------- 더블디펜스: AP 절반(올림)만 받고 나머지는 다음 아군에게 ----------
const doubleDef = x => {
  const o = x.other; if (!o || x.fx.staged) return;
  const ap = Math.max(0, x.fx.power != null ? x.fx.power : x.st(o, 'ap')); if (!ap) return;
  const half = Math.ceil(ap / 2), dp = x.fx.ignoreDp ? 0 : x.st(x.self, 'dp');
  const now = Math.max(0, half + x.fx.bonus - dp - x.fx.reduce);
  if (now < x.fx.hpDmg) { x.self.dmg -= x.fx.hpDmg - now; x.fx.hpDmg = now; }
  const next = x.A.find(u => u.slot > x.self.slot);
  if (next && ap - half > 0) { x.phys([next], ap - half); x.slay([next]); }
};
reg('02951 02971 02984', { on_damaged: doubleDef });

// ---------- 플라워그로우: 핸드의 듀얼 아닌 숲 지형 LP·무소울 +1 ----------
reg('03341 05633', {
  drop: ['on_destroy'],
  selfDie: x => {
    for (const c of x.me.hand) {
      if (!c) continue; const d = x.card(c), pr = c.prodOv || d.prod, lp = c.lpOv ?? d.lp;
      if (d.t !== 'L' || d.at !== '숲' || !(lp > 0) || !pr || Object.keys(pr.a || {}).length > 1) continue;
      c.lpOv = lp + 1; c.prodOv = { a: { ...pr.a }, t: pr.t + 1 };
    }
  },
});

// ---------- 조커코인 · 울티밋플러그 · 밴딩어택 ----------
P.U03353 = { drop: ['on_kill'], atkKill: x => { if (!x.other) return; const u = x.B.find(u => u !== x.other && !u.acted); if (u) x.coinTurn([u], (c, k) => x.self.coin[k]); } };
P.U03519 = {
  drop: ['on_attack', 'on_kill', 'on_destroy'],
  passive: a => a.rate(-0.05),   // 카드 행의 코인 확률 +5%는 울티밋매터(아이템) 쪽 효과라 상쇄
  atkKill: x => {
    const id = x.idOf('울티밋매터', 'I'); if (!id) return;
    const c = hu(x, x.me).find(c => !c.gear); if (c) c.gear = id;
    if (x.live(x.self)) x.equip(x.self, id);
  },
};
P.U03622 = {
  on_attack: x => {
    if (x.ap < 1) return; const race = x.d(x.self).race;
    x.add(x.A.filter(u => u !== x.self && x.d(u).race === race), { ap: 1, hp: 1 });
    for (const c of hu(x, x.me)) if (x.card(c).race === race) c.hm = [...(c.hm || []), { s: 'ap', d: 1, perm: false }, { s: 'hp', d: 1, perm: false }];
  },
};

// ---------- 장거리공격(데미지를 주면 반격 없음) ----------
const longShot = x => { if (x.ap >= 1 && (x.fx.hpDmg > 0 || x.fx.dpDmg > 0)) x.fx.noCounter = true; };
P.U03769 = { atkHit: longShot };

// ---------- 결계해제 유닛 ----------
reg('03752 03756 03762 04371 04385 04399 04771 04783 04793 04811', { drop: ['on_kill'], atkKill: unbind, on_status_start: table });
reg('03834 03838 03842', { drop: ['on_kill'], atkKill: unbind });
P.U03846 = { on_status_start: table };

// ---------- 트랜지션 ----------
const TRANS = ['기술간파', '흡혈공격', '석화공격'];
const trans = x => {
  if (x.stName !== '트랜지션') return false;
  const n = nHand(x), name = n === 1 || n === 2 ? TRANS[0] : n === 3 || n === 4 ? TRANS[1] : n === 5 ? TRANS[2] : null, u = x.self;
  if (name) x.grant([u], name, 'n_turns:2');
  else if (u.gsk && !u.gsk.from && TRANS.includes(u.gsk.name)) u.gsk = null;
};
const empty6 = x => { const n = nHand(x); return x.has(x.self, '트랜지션') && (n === 0 || n === 6); };
P.U04046 = { on_status_start: trans, on_kill: x => { if (empty6(x)) for (const c of x.foe.hand.filter(c => c && ['M', 'E'].includes(x.card(c).t) && lvOf(x, c) <= x.self.lv)) { x.foe.hand[x.foe.hand.indexOf(c)] = null; x.foe.grave.push(c); } } };
P.U04050 = {
  on_status_start: trans,
  on_kill: x => {
    if (!empty6(x)) return;
    x.status(x.B.filter(u => u !== x.other && u.lv >= x.self.lv), '추락', 2);
    for (const c of hu(x, x.foe)) if (lvOf(x, c) >= x.self.lv) hst(c, '추락', 2);
  },
};

// ---------- 쉐이프쉬프팅: 아로스아벨 ↔ 엘더엘프 ----------
P.U04183 = {
  on_status_start: x => {
    if (x.stName !== '쉐이프쉬프팅') return false; if (x.S.summoning === x.self) return;   // 소환한 순간에는 바뀌지 않음(원작)
    const u = x.self, big = x.B.length > x.A.length, want = big ? 'U04354' : 'U04183';
    if (u.card.id === want) return;
    x.morphTo(u, want);
    const n = x.me.field[u.slot];
    if (n && n !== u && n.kind === 'U') x.status([n], '쉐이프쉬프팅', Infinity);
  },
};

// ---------- 글이 같은 기존 카드 코드 ----------
const same = (list, mod, id) => reg(list, mod['U' + id]);
same('05043 05063 05084', K, '05049');            // 리바이브
same('05308', Y, '05320');                        // 중급스트랭스 + 능력분쇄 섀도우
same('05932 05953 05967', N, '05946');            // 방어강탈
same('07164', K, '07166');
reg('07517', { ...Y.U07516, shadow: [shift] });                   // 드래곤브레스 + 그로우쉬프트 + 섀도우쉬프트
same('07651 07655', Y, '07652');                  // 랜드커넥트
same('08034 08036', K, '08033');                  // 호드키퍼류 리바이브
same('08352 08355 08357', K, '08354');
same('08360 08363 08365', K, '08362');
same('08442', N, '08443');
same('08448 08452', X, '08447');
reg('05641 05655 05669 05683 08078', { drop: ['on_kill'], atkKill: unbind, on_status_start: table });

// ---------- 매료(데미지를 못 주면 상대 AP=0) ----------
const charmAtk = x => { const o = x.other; if (o && x.live(o) && !(x.fx.hpDmg > 0 || x.fx.dpDmg > 0)) x.set([o], { ap: 0 }); };
P.U05859 = { ...PP.U05855, atkHit: charmAtk };

// ---------- 에피소드 오라(자신 제외 해당 에피소드 아군 유닛 수 1~4) ----------
const inR = R => id => R.some(([a, b]) => +id.slice(1) >= a && +id.slice(1) <= b);
const countAura = test => a => {
  const L = a.field().filter(t => t !== a.self && test(t.card.id)); if (!L.length) return;
  const [ap, hp] = [[1, 0], [1, 1], [2, 1], [2, 2]][Math.min(4, L.length) - 1];
  for (const t of L) a.add({ ap, hp }, t);
};
reg('06121 06125', { passive: countAura(inR([[1, 261], [268, 270], [272, 275], [277, 313], [315, 322], [324, 347], [3920, 3925]])) });
reg('06239 06243', { on_attack: Y.U06240.on_attack, passive: countAura(inR([[548, 1336], [5564, 5570]])) });

// ---------- 리버스어택 + 리멤브런스 ----------
P.U06385 = {
  ...Y.U06384,
  on_status_start: x => { if (x.stName !== '리멤브런스') return false; const n = x.state.total === Infinity ? 3 : Math.min(3, x.state.left + 1); x.add([x.self], { ap: n, hp: n }); },
  on_status_end: x => { if (x.stName !== '리멤브런스') return false; x.vanish([x.self]); },
  turn_start: () => false,
};

// ---------- 드로우카드(해제 때 덱 맨 위 1장) ----------
const draw = x => {
  if (x.stName !== '드로우카드') return false;
  const P2 = x.me; if (!P2.deck.length || !x.handEmpty(P2)) return;
  x.addHand(P2, P2.deck.shift());
};
reg('06298 06302', { ...Y.U06303, on_status_end: draw });

// ---------- 드래곤피어 · 드래곤컨슘 ----------
const consume = x => {
  if (x.stName !== '드래곤컨슘') return false;
  const u = x.self, k = u.kills || 0; if (!k) return;
  x.addT([u], { ap: k, hp: k }, 'permanent');
  const d = x.card(u.card), c0 = u.soulOv || u.card.costOv || d.cost || { a: {}, t: 0 }, s = { a: { ...c0.a }, t: c0.t + (u.neutralAdd || 0) };
  s.a[d.at] = (s.a[d.at] || 0) + k; s.t += k; u.lv += k; u.soulOv = s; delete u.neutralAdd; u.kills = 0;
};
for (const [id, name] of [['06201', '크립트좀비'], ['06205', '어릿광대']])
  P['U' + id] = { on_kill: x => { const u = born(x, name, 'last'); if (u) x.status([u], '드래곤컨슘', Infinity); }, on_soul_cost: () => {}, on_status_start: consume };

// ---------- 선택지원(U07062와 같음) ----------
P.U07063 = { ...PP.U07062 };

// ---------- 완벽한위장 + 미스테리스톤 ----------
const disguise = x => {
  const top = key => { const n = new Map(); for (const u of x.A) { const v = key === 'race' ? u.raceOv || x.d(u).race : u.affOv || x.d(u).aff; n.set(v, (n.get(v) || 0) + 1); } return [...n].sort((a, b) => b[1] - a[1])[0]?.[0]; };
  const r = top('race'), f = top('aff'); if (r) x.self.raceOv = r; if (f) x.self.affOv = f;
};
reg('07879 07883', { ...Y.U07878, on_summon: disguise });

// ---------- 용의위압 + 컨슘 + 섀도우쉬프트 ----------
reg('08105 08109', {
  ...Y.U08106,
  shadow: [shift],
  on_summon: x => {
    const u = x.self, k = u.soulOv || u.card.costOv || x.d(u).cost || { a: {}, t: 0 }, col = Object.values(k.a || {}).reduce((a, b) => a + b, 0), neu = Math.max(0, k.t - col);
    for (const e of x.B) if (e.lv <= Math.floor(u.lv / 2)) { x.grant([e], '일반공격'); if (e.gsk) e.gsk.solo = true; }
    if (col) x.add(x.B.filter(e => e.lv <= neu), { ap: -col, dp: -col });
  },
});

// ---------- 트레져헌팅 유닛 ----------
const HUNT = ['시온', '시엔', '디아스', '프레야스타크', '탐험왕'];
const hunt = x => { if (x.stName !== '트레져헌팅') return false; born(x, HUNT[Math.floor(x.S.rng.next() * HUNT.length)], 'last'); };
const sealFoes = x => { for (const u of x.B) { x.grant([u], '일반공격'); if (u.gsk) u.gsk.solo = true; } };
const addDet = x => x.addOwn([x.self], '디토네이트');
const detSkill = Y.U07327.skills;
const coinUp = n => (c) => !c ? undefined : c.op === '+' ? { ...c, n: c.n + n } : c.op === '-' ? { ...c, n: Math.max(0, c.n - n) } : undefined;
P.U07322 = {
  on_status_end: hunt,
  on_kill: x => {
    const u = x.A.find(u => u !== x.self && !u.acted && u.slot > x.self.slot); if (u) x.coinTurn([u], coinUp(2));
    const c = hu(x, x.me)[0]; if (!c) return;
    const parts = String(x.card(c).coin || '').split('/').map(v => v.trim());
    STATS.forEach((k, i) => { const d = parts[i]?.startsWith('+') ? 1 : parts[i]?.startsWith('-') ? -1 : 0; if (d) c.hm = [...(c.hm || []), { s: 'coin_' + k, d, perm: true }]; });
  },
};
const hunter = more => ({ on_status_end: hunt, on_summon: sealFoes, shadow: [undefined, addDet], skills: detSkill, ...more });
P.U07328 = hunter({ atkHit: x => { const n = Math.ceil((x.fx.hpDmg || 0) / 2); if (x.ap >= 1 && n) x.add([x.self], { hp: n }); } });
P.U07330 = hunter({ on_kill: Y.U07323.on_kill });
P.U07332 = hunter({
  on_kill: x => {
    const o = x.other, u = x.self; if (!o || o.lv > u.lv) return;
    const n = Math.floor((o.base?.hp || 0) / 2); if (n) x.add([u], { hp: n });
    const d = x.card(u.card), c0 = u.soulOv || u.card.costOv || d.cost || { a: {}, t: 0 }, k = { a: { ...c0.a }, t: c0.t + (u.neutralAdd || 0) };
    if (Math.max(0, (d.up || 0) + (u.upd || 0) - (u.handUp || 0)) > 0) u.upd = (u.upd || 0) - 1;
    k.a[d.at] = (k.a[d.at] || 0) + 1; k.t++; u.soulOv = k; delete u.neutralAdd; u.lv++;
  },
});

// ---------- 장거리공격(HP에 데미지를 줄 때) ----------
P.U08226 = { atkHit: x => { if (x.ap >= 1 && x.fx.hpDmg > 0) x.fx.noCounter = true; } };

// ---------- 챕터 오라 ----------
P.U08495 = { passive: countAura(inR([[3796, 3919], [3926, 4350], [4358, 5563], [5571, 5814], [5868, 6126], [6163, 6659], [6663, 6689], [6691, 7160], [7163, 7200], [7202, 7238], [7271, 7301], [7304, 7350], [7352, 7450], [7465, 7527], [7564, 7754], [7756, 7981], [7983, 8028], [8030, 8486], [8495, 8608], [8610, 8632], [8640, 8640], [8642, 8673]])) };

// ---------- 볼륨셀렉트 ----------
P.U08482 = {
  on_soul_cost: () => {},
  on_status_start: x => {
    if (x.stName !== '볼륨셀렉트') return false;
    const u = x.self, n = Math.floor(x.handEmpty(x.me) / 2); if (n) x.add([u], { ap: n, hp: n });
    const d = x.card(u.card), c0 = u.soulOv || u.card.costOv || d.cost || { a: {}, t: 0 }, k = { a: { ...c0.a }, t: c0.t + (u.neutralAdd || 0) };
    if (n <= 1) { k.a[d.at] = (k.a[d.at] || 0) + 1; k.t++; u.lv++; }
    else { if (!(k.a[d.at] > 0)) return; k.a[d.at]--; k.t--; u.lv = Math.max(1, u.lv - 1); u.upd = (u.upd || 0) + 1; }
    u.soulOv = k; delete u.neutralAdd;
  },
};

// ---------- 드로우카드(소환 때 바로 해제 → 덱 맨 위 1장) ----------
const drawNow = x => { if (x.me.deck.length && x.handEmpty(x.me)) x.addHand(x.me, x.me.deck.shift()); };
for (const id of ['U06298', 'U06302']) { delete P[id].on_status_end; P[id].on_summon = drawNow; }

// ---------- 포인트블랭크 ----------
P.U05750 = { drop: ['on_attack'], atkHit: x => { const o = x.other; if (x.ap < 2 || !o || !(x.fx.hpDmg > 0 || x.fx.dpDmg > 0)) return; if (x.live(o)) x.add([o], { dp: -x.st(x.self, 'ap') }); x.fx.noCounter = true; } };

// ---------- 머메이드매직 ----------
// 핸드에 건 환청은 다음 소울코스트에 발동 → 대기 상태('환청대기')를 걸고 두 번째 발동 때 환청으로 바꿈
P.U05760 = {
  on_summon: x => {
    for (const u of x.B) if (u.sym && (u.sym.ap === '▼' || u.sym.hp === '▼')) x.status([u], '환청', 1);
    for (const c of hu(x, x.foe)) {
      const st = String(x.card(c).st || '').split('/').map(v => v.trim()), sym = c.hsym || {};
      if ((sym.ap ?? st[0]?.[0]) === '▲' || (sym.hp ?? st[2]?.[0]) === '▲') c.hst = [...(c.hst || []).filter(s => s.name !== '환청대기'), { name: '환청대기', turns: 2, src: 'U05760' }];
    }
  },
  on_status_start: x => { if (x.stName !== '환청대기') return false; if (x.state.n > 1) x.status([x.self], '환청', 1); },
};

// ---------- 마법변환(유닛 → 마법 → 아이템) ----------
const toMagic = (unit, magic, item, extra) => {
  P['U' + unit] = {
    ...extra, drop: ['on_destroy'],
    selfDie: x => { if (!x.handEmpty(x.me)) return; const i = x.me.grave.indexOf(x.self.card); if (i >= 0) x.me.grave.splice(i, 1); x.addHand(x.me, newCard(x, 'M' + magic)); },
  };
};
const give = (x, id) => x.addHand(x.me, newCard(x, id));
toMagic('05802', '02638');
toMagic('05804', '02640');
toMagic('05806', '02642', 'I01282', { atkHit: charmAtk });
P.M02638 = { activated: x => { const L = [...new Set([x.B[0], x.B.at(-1)].filter(Boolean))]; x.addT(L, { hp: -2 }, 'permanent'); x.kill(L.filter(u => x.st(u, 'hp') <= 0)); give(x, 'I01278'); } };
P.M02640 = { activated: x => { x.addT(x.A, { hp: 2 }, 'permanent'); give(x, 'I01280'); } };
P.M02642 = { activated: x => { x.addT(x.B, { ap: -1, dp: -1 }, 'permanent'); give(x, 'I01282'); } };
P.I01278 = { on_hit: x => { const o = x.other; if (x.ap < 1 || !o || !x.live(o) || !(x.fx.hpDmg > 0)) return; x.add([o], { dp: -1, hp: -1 }); x.reap([o]); } };
P.I01280 = { on_attack: x => { if (x.ap >= 1 && x.other) x.fx.power = x.st(x.other, 'ap'); } };
P.I01282 = { on_hit: charmAtk };

// ---------- 회피 ----------
P.U06021 = {
  on_soul_cost: () => {},
  on_status_start: x => { if (x.stName !== '회피') return false; const u = x.self; if (x.state.n === 1) u.upd = (u.upd || 0) - Math.max(0, (x.card(u.card).up || 0) + (u.upd || 0)); },
  on_status_end: x => { if (x.stName !== '회피') return false; x.toDeck([x.self]); },
};

// ---------- 진실규명 ----------
P.U06199 = {
  on_summon: disguise,
  on_attack: x => {
    const o = x.other; if (x.ap < 1 || !o) return;
    const k = o.soulOv || o.card.costOv || x.d(o).cost || { a: {} }, col = Object.values(k.a || {}).reduce((a, b) => a + b, 0);
    if (Math.max(0, (x.d(o).up || 0) + (o.upd || 0) - (o.handUp || 0)) > col) { o.nameOv = '유력용의자'; x.status([o], '고독', 2); }
  },
};

// ---------- 황폐화 + 섀도우쉬프트 ----------
P.U06346 = {
  drop: ['on_kill'], shadow: [shift],
  atkKill: x => { const n = Math.min(3, x.self.kills || 0); if (n) x.addHand(x.me, newCard(x, 'L00025', { lpOv: n, prodOv: { a: {}, t: n } })); },
};

// ---------- 미스틱 ----------
P.U05151 = {
  on_status_start: x => {
    if (x.stName !== '미스틱') return false;
    const n = Math.floor(x.turn / 10) % 10, m = x.turn % 10;
    if (n) x.add([x.self], all(n));
    if (m) x.self.mods.push({ s: 'rate', d: m * 0.05, until: 'turn', src: 'st' });
  },
};

// ---------- 섀도우쉬프트(아이템 삭제 → 공체 증가) ----------
const itemShift = x => {
  const u = x.self; if (!u.item) return; const n = Math.ceil((x.ilv(u) || 0) / 2);
  x.breakItem(u); if (n) x.addT([u], { ap: n, hp: n }, 'permanent');
};
const itemName = a => a.self.item ? a.S.cards[a.self.item.id].n : null;
P.U05232 = { shadow: [itemShift], passive: a => { if (itemName(a) === '그린애플크림') a.add({ ap: 2, hp: 1 }); } };
P.U05234 = { shadow: [itemShift], passive: a => { if (itemName(a) === '검게변한바위') { a.add({ ap: 1 }); a.coin({ ap: 1, dp: 1, hp: 1 }); } } };

// ---------- 상태 글만 남은 카드(공통 상태 표가 처리) ----------
done('07080 07189');

// ---------- 매료만 남은 카드 ----------
P.U07024 = { atkHit: charmAtk };

// ---------- 섬광의검술 + 각성 ----------
P.U06865 = {
  on_attack: x => { const o = x.other; if (o && x.ap >= 1 && x.raw(o, 'ap') > x.ap) x.fx.power = x.st(o, 'ap'); },
  on_status_end: x => {
    if (x.stName !== '각성') return false;
    const u = x.self, n = Math.ceil(Math.max(0, (x.card(u.card).up || 0) + (u.upd || 0) - (u.handUp || 0)) / 2);
    if (n) x.addT([u], { ap: n, hp: n }, 'permanent');
  },
};

// ---------- 프리퍼레이션 + 어벤져 ----------
const AVENGE = { 카쉬톨: '나이트메어', 딜리엄: '메두사', 머메이드퀸: '블루머메이드', 요정여왕: '버서크울프', 공녀의기사: '와일드엘리펀', 데어의지배자: '라이번', 축복의천사: '천상의기사' };
const prepare = {
  turn_start: () => {},
  on_status_start: x => { if (x.stName !== '프리퍼레이션') return false; const n = x.state.left + 1 >= 3 ? 1 : 2; x.add([x.self], { ap: n, hp: n }); x.grant([x.self], '기술봉쇄'); },
  on_status_end: x => { if (x.stName !== '프리퍼레이션') return false; x.grantOwn([x.self], '어벤져', true, Infinity); },
  skills: { 어벤져: { on_attack_post: x => {
    const o = x.other; if (x.ap < 1 || !o || !x.live(o) || (x.self.kills || 0) < 2 || x.st(o, 'hp') <= 0) return;
    const name = AVENGE[x.d(x.self).n], id = name && x.idOf(name, 'U'); if (id) x.morphTo(o, id);
  } } },
};
reg('06905 06907 06909 06911', prepare);

// ---------- 디펜브레스 · 용병단후퇴 · 케이지 ----------
const MERC = { 암흑: 'U06950', 불: 'U06951', 물: 'U06952', 숲: 'U06953', 금속: 'U06954', 대지: 'U06955', 빛: 'U06956' };
P.U06956 = {
  drop: ['on_destroy'],
  selfDie: x => { const c = x.me.hand[0]; if (!c || x.card(c).t === 'U') return; const id = MERC[x.card(c).at]; if (id) x.setHand(x.me, 0, newCard(x, id)); },
  on_soul_cost: () => {},
  on_status_start: x => { if (x.stName !== '케이지') return false; const n = x.A.filter(u => u !== x.self && x.has(u, '훈련')).length; x.status([x.self], n >= 2 ? '훈련' : '중급강화', 1); },
};

// ---------- 오픈스테이지 + 리더쉽오라 ----------
const JOKERS = ['U04710', 'U06252', 'U05335', 'U05688', 'U06085'];
P.U06972 = {
  drop: ['on_kill'],
  atkKill: x => {
    const isJ = (d, c) => d.t === 'U' && d.aff === '조커'; if (x.graveN(x.me, isJ) < 2) return;
    x.burn(x.me, isJ, 2); x.summonAt(JOKERS[Math.floor(x.S.rng.next() * JOKERS.length)], 'next', {});
  },
  passive: a => { const v = a.d.aff; if (v) for (const t of a.field()) if (t !== a.self && a.card(t.card).aff === v) a.add({ ap: 1, hp: 1 }, t); },
};

// ---------- 기술파괴 · 차원의틈 · 차원봉쇄(짝) · 솔감소 ----------
const breakSkills = x => {
  const o = x.other; if (x.ap < 1 || !o) return;
  const n = String(o.sealed ? '' : x.skill(o)).split('/').filter(v => v && v !== '일반공격' && v !== '일반방어').length;
  if (!n) return; x.fx.bonus += n; o.gsk = { name: '일반공격', rows: [], atk: true, both: true, left: 1, src: null }; o.sealed = 'turn';
};
const blockEven = x => {
  if (x.attrKinds() >= 2 || !x.handEmpty(x.foe)) return;
  const m = x.foe.field.find(u => u && u.kind === 'M' && u.lv > 0 && u.lv % 2 === 0); if (!m) return;
  const lv = m.lv - 1; x.foe.field[m.slot] = null; x.addHand(x.foe, x.cardAt(m.card.id, lv));
  const n = Math.ceil(m.lv / 2); if (n) { x.add([x.self], { hp: -n }); x.slay([x.self]); }   // 줄기 전 레벨로 셈(원작)
};
const soulCut = x => { if (x.ap >= 1) x.me.nextSoul.t -= 1; };
reg('06990 06992 06994 06996 06998 07000 07002', {
  drop: ['on_attack'], atkSeal: breakSkills, on_summon: blockEven,
  shadow: [x => x.grantOwn(x.B.filter(u => x.skill(u) !== '일반공격' && !x.skill(u).split('/').includes('솔감소')), '솔감소', true, 1)],
  skills: { 솔감소: { on_attack: soulCut } },
});

// ---------- 기호제거 + 매혹능력 섀도우 ----------
P.U07049 = {
  atkSeal: x => { const o = x.other; if (o && x.ap >= 1) o.sym = { ap: '', dp: '', hp: '' }; },
  shadow: Y.U06303.shadow, skills: Y.U06303.skills,
};

// ---------- 오블리비언 · 혼의정수 ----------
const essence = x => x.self.st?.find(s => s.name === '혼의정수');
reg('07082 07084 07086', {
  on_summon: x => { x.status([x.self], '혼의정수', 1); x.addOwn([x.self], '혼의정수'); },
  on_status_start: x => x.stName === '중급망각' ? 'table' : x.stName === '혼의정수' ? undefined : false,
  on_soul_cost: x => { if (essence(x)?.left > 0) x.me.nextSoul.t += 1; },
  skills: { 혼의정수: { on_defend: x => { const s = essence(x), n = s ? s.left : 0; if (x.other) x.fx.reduce += x.other.lv <= n ? 2 : 1; } } },
  shadow: [x => { const s = essence(x); if (s) { s.left++; s.total++; } else x.status([x.self], '혼의정수', 2); }],
});

// ---------- 포비든코스트 ----------
P.U07090 = {
  atkHit: charmAtk,
  on_status_start: x => { if (x.stName !== '포비든코스트') return false; if (x.attrKinds() >= 2) x.self.upd = (x.self.upd || 0) + 2; },
};

// ---------- 방어무시(상성: 퓨리코볼트) ----------
P.U07748 = { passive: a => { if (partner(a, '퓨리코볼드')) { a.add({ ap: 1 }); a.coin({ dp: -1 }); } } };

// ---------- 컨슘 · 강한헌신방어 · 수호하는힘 ----------
P.U08027 = {
  ...Y.U08106,
  shadow: [x => {
    const u = x.A.find(u => u !== x.self && ['쫄딱망한핀톤', '협상의대가'].includes(x.d(u).n)); if (!u) return;
    const n = x.d(u).n === '협상의대가' ? 2 : 1, L = x.me.back.at(-1); x.kill([u]); if (!L) return;
    const pr = L.prodOv || x.card(L).prod || { a: {}, t: 0 }; L.prodOv = { a: { ...pr.a }, t: pr.t + n };
  }],
};

// ---------- 이미지카피 · 기타슬래핑 · 유지비 제거 ----------
const cutUpkeep = x => { const u = x.self; if (Math.max(0, (x.card(u.card).up || 0) + (u.upd || 0) - (u.handUp || 0)) > 1) u.upd = (u.upd || 0) - 1; };
P.U08055 = {
  drop: ['on_destroy'], shadow: [cutUpkeep],
  selfDie: x => {
    const item = d => d.t === 'I'; if (x.graveN(x.me, item) < 4) return;
    x.burn(x.me, item, 4);
    const u = x.summonAt(x.self.card.id, 'last', {}); if (!u) return;
    u.acted = true; u.gsk = { name: '일반공격', rows: [], atk: true, both: true, left: Infinity, src: null };
  },
};
P.U08057 = {
  drop: ['on_destroy'], shadow: [cutUpkeep],
  selfDie: x => { for (const Q of [x.me, x.foe]) if (x.handEmpty(Q)) x.addHand(Q, newCard(x, 'M03658')); },
};
P.M03658 = { activated: x => {
  if (!x.A.some(u => x.d(u).aff === '농트')) return;
  const m = x.foe.field.find(u => u && u.kind === 'M' && dispelMagic.has(u.card.id)), u = x.B[0];
  if (m && u) x.kill([m, u]); else x.foe.grave.push(newCard(x, 'M03658'));
} };

// ---------- 4차 오오라·상성 설명 행만 남은 카드 ----------
reg('06631', { passive: aura4 });
done('06623 06838');   // 06623: 상성 행(syn)과 같은 글. 06838: F 수치는 능력치 계산이 처리
same('07252', X, '07254');   // 얼라이디펜스 + 리더쉽오라

// ---------- 나락의불꽃 ----------
P.U07171 = { drop: ['on_destroy'], atkKill: x => x.make('파이어볼', 'last', 1, true) };

// ---------- 레이셜디펜스 · 기선제압(상시 행) ----------
P.U04898 = { on_damaged: x => { const r = x.d(x.self).race, n = x.A.filter(u => u !== x.self && x.d(u).race === r).length; const back = Math.min(n, x.fx.hpDmg || 0); if (back) { x.self.dmg -= back; x.fx.hpDmg -= back; } } };
const firstStrikeDef = { 기선제압: { on_defend: x => { if (x.other && x.other.lv <= x.self.lv) x.fx.reduce += 1; } } };
const addGuard = x => x.addOwn([x.self], '기선제압');
P.U04278 = { on_summon: addGuard, skills: firstStrikeDef };
P.U04469 = {
  skills: firstStrikeDef,
  on_status_start: x => { if (x.stName !== '코인증여' && x.stName !== '하급저주') return false; if (x.stName === '코인증여') addGuard(x); return 'table'; },
};

// ---------- 경국지색 ----------
P.U04530 = { drop: ['on_kill'], atkKill: x => { const u = x.other && x.B.find(u => u.slot > x.other.slot); if (u) x.coinTurn([u], () => ({ op: 'x', per: 1, n: 1 })); } };

// ---------- 합심 · 질투 ----------
const holds = (u, name) => !!u.xsk?.some(s => s.name === name);
const jointAtk = x => { if (x.ap < 1) return; const n = x.A.filter(u => u !== x.self && holds(u, '합심공격')).reduce((v, u) => v + x.st(u, 'ap'), 0); if (n) x.fx.bonus += n; };
const jealousDef = x => {
  const o = x.other; if (!o) return; const n = Math.max(0, x.fx.power != null ? x.fx.power : x.st(o, 'ap')) + x.fx.bonus; if (!n) return;
  const L = x.A.filter(u => u !== x.self && holds(u, '질투방어')); x.phys(L, n); x.slay(L);
};
const giftSkills = { 합심공격: { on_attack: jointAtk }, 질투방어: { on_damaged: jealousDef } };
const giftStatus = {
  on_status_start: x => { if (x.stName === '합심') x.addOwn([x.self], '합심공격'); else if (x.stName === '질투') x.addOwn([x.self], '질투방어'); else return false; },
  on_status_end: x => { const name = x.stName === '합심' ? '합심공격' : x.stName === '질투' ? '질투방어' : null; if (!name) return false; x.self.xsk = (x.self.xsk || []).filter(s => s.name !== name); },
};
const gift = x => { const free = L => L.filter(u => !u.st?.length); const a = free(x.A), b = free(x.B); x.status(a, '합심', 3); x.status(b, '질투', 3); };
P.U04685 = { ...giftStatus, skills: giftSkills };
P.U04687 = { drop: ['on_destroy'], selfDie: gift, ...giftStatus, skills: giftSkills };
P.U06705 = { drop: ['on_destroy'], selfDie: gift, atkHit: charmAtk, ...giftStatus, skills: giftSkills };

// ---------- 성장 유닛 3단계(custom_x.js의 grow와 같음. U03119·U01127은 가운데 단계) ----------
const growTo = (next, first) => x => {
  const u = x.self; if (!first && !u.growing) return false;
  const age = u.grownAt != null ? x.turn - u.grownAt : x.turn - u.summonTurn + 1;
  if (age < 3) return false;
  x.morph([u], next);
  const n = x.me.field[u.slot];
  if (n && n !== u && n.kind === 'U') { n.growing = true; n.grownAt = x.turn; n.summonTurn = u.summonTurn; }
};
P.U02871 = { turn_end: growTo('포레스템프터', true) };
P.U03119 = { turn_end: growTo('체시아', false) };
P.U02938 = { turn_end: growTo('천상의검사', true) };
P.U01127 = { turn_end: growTo('발탄', false) };

// ---------- 유대 (형제 구현 custom_p U08244~08250과 같은 방식: 상태 적용 시점에 핸드·필드 이름 수) ----------
for (const [id, a, h, b] of [['U08238', '팔리시', '베니아', '디컨'], ['U08240', '닉키', '히트브로', '프린'], ['U08242', '슬린', '드레일', '트론'],
  ['U08251', '스니치', '터스트', '게프'], ['U08253', '트윈폴', '폴락', '폴칸'], ['U08255', '엉클빅', '레이어', '퍼렌'], ['U08257', '버마', '네퍼', '티아']]) {
  P[id] = { on_status_start: x => {
    if (!x.stName.endsWith('유대')) return false;
    const L = [...x.me.hand.filter(Boolean).map(c => x.card(c)), ...x.A.filter(u => u !== x.self).map(u => x.d(u))].filter(d => d.t === 'U');
    const n = name => L.filter(d => d.n === name).length, ap = n(a) + n(b), hp = n(h) + n(b);
    if (ap || hp) x.add([x.self], { ap, hp });
  } };
}

export default P;
