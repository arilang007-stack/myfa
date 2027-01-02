import { defSk } from './custom_o2.js';
import { temporaryHandDiscount } from './hand.js';
// Y조: 남은 유닛. 형식은 engine/custom_u.js 와 같음(x = effects.js unitCustom 도우미). import 없음.
const P = {};
const reg = (list, def) => { for (const v of list.split(/\s+/).filter(Boolean)) P['U' + v] = { ...def }; };
const noop = () => {};
const STATS = ['ap', 'dp', 'hp'];
const all = n => ({ ap: n, dp: n, hp: n });
const perm = (x, L, spec) => x.addT(L, spec, 'permanent');
const sum = a => a.reduce((n, v) => n + v, 0);
const upkeep = (x, u) => Math.max(0, (x.card(u.card).up || 0) + (u.upd || 0) - (u.handUp || 0));
const soulOf = (x, u) => { const d = x.card(u.card), k = u.soulOv || (u.ncs ? { a: {}, t: d.cost?.t || 0 } : u.card.costOv || d.cost) || { a: {}, t: 0 }; return { a: { ...k.a }, t: k.t + (u.neutralAdd || 0) }; };
const setSoul = (u, k) => { u.soulOv = k; delete u.neutralAdd; };
const newCard = (x, id, o) => ({ id, k: x.S.uid++, made: true, ...o });
const born = (x, name, where = 'last', stun = false, side = x.me.i) => { const F = x.S.players[side].field, old = new Set(F); x.make(name, where, 1, stun, side); return F.find(u => u && !old.has(u)) || null; };
const handUnit = x => x.me.hand.find(h => h && x.card(h).t === 'U');
const nextFoe = x => x.B.find(u => u !== x.other && u.slot > (x.other ? x.other.slot : -1));
// 기술을 영구히 부여(원래 공격기술 자리)
const grantPerm = (x, u, name) => { x.grant([u], name); if (u.gsk?.name === name) u.gsk.left = Infinity; };
const sealT = u => { if (u.sealed !== 'perm') u.sealed = 'turn'; };

// ---------- 뫼비우스 · 소울익스플로 ----------
const mobius = x => { if (x.ap < 1) return; const n = upkeep(x, x.self); if (n) x.add(x.B.filter(u => x.skill(u) !== '일반공격'), all(-n)); };
const soulExplo = x => { x.grant([...x.A, ...x.B].filter(u => u !== x.self && u.lv <= x.self.lv), '자폭공격'); };
reg('05130 05132 05134', { on_attack: mobius, on_destroy: soulExplo });

// ---------- 능력분쇄(섀도우 스킬로 받음) ----------
const crush = x => { const o = x.other; if (x.ap < 1 || !o || x.kind(o) !== x.kind(x.self)) return; sealT(o); x.kill([o]); x.fx.noCounter = true; };
reg('05296 05304 05312 05320', {
  on_attack: noop,
  shadow: [x => x.grantOwn([x.self], '능력분쇄'),
    x => { const h = handUnit(x); if (h) x.self.eqOv = [...(x.card(h).eq || [])]; },
    x => x.add(x.A.filter(u => x.kind(u) === x.kind(x.self)), all(1))],
  skills: { 능력분쇄: { on_attack: crush } },
});

// ---------- 리버스어택 ----------
const reverse = x => {
  const o = x.other; if (x.ap < 1 || !o || !o.sym) return;
  o.sym = { ...o.sym };
  for (const k of STATS) if (['▲', '★', '*'].includes(o.sym[k])) o.sym[k] = '▼';
  const spec = {}; for (const k of STATS) if (o.sym[k] === '▼') spec[k] = -2;
  if (Object.keys(spec).length) x.add([o], spec);
};
const toItem = x => { const n = x.d(x.self).n, id = x.idOf(n, 'I'); if (!id) return; x.kill([x.self]); if (x.self.dead) x.addHand(x.me, newCard(x, id)); };
reg('06382 06384 06386 06388', { on_attack: reverse, shadow: [toItem] });

// ---------- 매혹능력(방어기술, 섀도우 스킬로 받음) ----------
const charm = x => { const k = x.killer; if (!k) return; const h = handUnit(x); if (!h) return; const d = x.card(h); h.costOv = h.costOv || d.cost; h.lvOv = h.lvOv ?? d.lv; h.lvPerm = true; h.id = k.card.id; h.made = true; for (const key of ['hm', 'gsk', 'gear', 'hst', 'hadd', 'hset', 'hsym', 'hcoin']) delete h[key]; x.carryTo(k, h); x.ungear(h, 'keep'); };
reg('06297 06299 06301 06303', { on_destroy: noop, shadow: [x => x.grantOwn([x.self], '매혹능력', false, 1)], skills: { 매혹능력: { on_destroy: charm } } });

// ---------- 프레시어스: 핸드 슬롯1에 전용 아이템 ----------
for (const [id, name] of [['06708', '흑광의검'], ['06710', '얼음단검'], ['06712', '도둑의열쇠'], ['06714', '십자가목걸이']])
  P['U' + id] = { on_attack: x => { const i = x.idOf(name, 'I'); if (x.ap >= 1 && i && !x.me.hand[0]) x.setHand(x.me, 0, { ...newCard(x, i), costOv: { a: { [x.card?.(x.self?.card)?.at || '암흑']: 1 }, t: 1 }, lvOv: 1, lvPerm: true, textOf: 'U' + id }); } };   // textOf: 유닛 카드 글의 수치

// ---------- 네임드어택: 상대 이름 수 절반(내림) 추가데미지 ----------
reg('07465 07467 07469 07471', { on_attack: x => { if (x.ap >= 1 && x.other) x.fx.bonus += Math.floor(x.len(x.other) / 2); } });

// ---------- 드래곤피어 · 드래곤컨슘 ----------
const consume = x => {
  if (x.stName !== '드래곤컨슘') return false;
  const u = x.self, k = u.kills || 0; if (!k) return;
  perm(x, [u], { ap: k, hp: k });
  const s = soulOf(x, u), at = x.d(u).at; s.a[at] = (s.a[at] || 0) + k; s.t += k; u.lv += k; setSoul(u, s); u.kills = 0;
};
for (const [id, name] of [['06202', '블러드아이'], ['06204', '포레스키퍼'], ['06206', '샌드스파이크']])
  P['U' + id] = { on_kill: x => { const u = born(x, name, 'last'); if (u) x.status([u], '드래곤컨슘', Infinity); }, on_soul_cost: noop, on_status_start: consume };

// ---------- 문명의발전: 핸드 카드(지형 제외) 레벨 1 감소(1턴) ----------
const cheaper = (x,h) => temporaryHandDiscount(h,x.card(h));
reg('06238 06240 06242 06244', { on_attack: x => { if (x.ap >= 1) for (const h of x.me.hand) if (h && x.card(h).t !== 'L') cheaper(x, h); } });

// ---------- 공포 · 음파 · 예측공격(선택지원 유닛 등) ----------
P.U07058 = { on_attack: x => { if (x.other && x.other.lv <= x.self.lv) x.add([x.self], { ap: 1 }); } };
P.U07060 = { on_attack: x => { if (x.ap < 1) return; const u = nextFoe(x); if (u) x.add([u], { ap: -2, dp: -2 }); } };
const predict = x => { const o = x.other; if (o && x.ap >= 1 && x.ap % 2 === x.raw(o, 'ap') % 2) x.set([o], { ap: 0 }); };
reg('07064 08416 08501', { on_attack: predict });
P.U07036 = { on_attack: x => { if (x.ap >= 1 && x.other && x.skill(x.other) !== '일반공격') x.fx.bonus += 1; } };

// ---------- 디토네이트: 핸드 슬롯1 → 그 카드 속성의 디스펠 마법 ----------
const DISPEL = { 암흑: '매직블랙홀', 불: '파이어플래쉬', 물: '스펠카운터', 숲: '이그조스트리', 금속: '성직자암살', 대지: '회오리장막', 빛: '천계의심판' };
const detonate = x => { const h = x.me.hand[0]; if (!h) return; const name = DISPEL[x.card(h).at], id = name && x.idOf(name, 'M'); if (id) x.setHand(x.me, 0, newCard(x, id)); };
reg('07012 07014 07016', { on_destroy: detonate });

// ---------- 트레져헌팅 유닛 ----------
const addDet = x => x.addOwn([x.self], '디토네이트');
const detSkill = { 디토네이트: { on_destroy: detonate } };
const loseLevel = (x, u) => { const k = soulOf(x, u); if (u.lv <= 1) return; if (k.t > 1) { const c = Object.keys(k.a).find(c => k.a[c] > 0); if (c) k.a[c]--; k.t--; setSoul(u, k); } else if (upkeep(x, u) > 0) u.upd = (u.upd || 0) - 1; else return; u.lv--; };
const sweep = x => { const o = x.other; if (x.ap < 1 || !o) return; loseLevel(x, o); if (o.lv <= x.self.lv) x.fx.bonus += 3; };
const sealFoes = x => { for (const u of x.B) { x.grant([u], '일반공격'); if (u.gsk) u.gsk.solo = true; } };   // 방어 기술도 함께 일반이 됨(원작)
P.U07320 = { on_attack: sweep };
P.U07327 = { on_attack: sweep, on_summon: sealFoes, shadow: [undefined, addDet], skills: detSkill };
P.U07323 = {
  on_kill: x => {
    for (const u of x.B) { const n = Math.min(2, x.st(u, 'dp') + 1); if (n > 0) x.add([u], { dp: -n }); }
    const a = x.A.find(u => u !== x.self && u.acted && u.lv <= x.self.lv); if (a) { a.acted = false; x.toBack([a]); }
  },
};
P.U07333 = {
  on_summon: sealFoes, shadow: [undefined, addDet], skills: detSkill,
  on_attack: x => {
    const o = x.other; if (x.ap < 1 || !o) return;
    const k = o.kills || 0;
    if (k >= 3) { const i = x.foe.hand.findIndex(h => h && x.card(h).t !== 'L'), id = x.idOf('승리의함성', 'M'); if (i >= 0 && id) x.setHand(x.foe, i, newCard(x, id)); }
    else x.fx.bonus += k + 1;
  },
};

// ---------- 드래곤브레스 ----------
const breath = x => {
  const u = x.self, id = x.idOf('용의숨결', 'I'); if (!id) return;
  if (u.item) return;   // 이미 아이템이 있으면 아무 일도 없음(원작)
  x.equip(u, id);
  if (u.item?.id !== id) return;
  x.addOwn([u], '디토네이트'); if (u.xsk?.length) u.xsk.at(-1).add = true;
  if (x.other && x.other.lv >= u.lv) u.mods.push({ s: 'ap', d: 1, until: 'perm', src: id }, { s: 'hp', d: 1, until: 'perm', src: id });
};
const grow = x => { if (x.stName !== '그로우쉬프트') return false; const u = x.self; u.upd = (u.upd || 0) + 1; perm(x, [u], all(1)); };
reg('07514 07516 07518 07520', { on_kill: breath, on_summon: x => x.status([x.self], '그로우쉬프트', 3), on_status_end: grow, skills: { 디토네이트: { on_destroy: x => { if (x.self.item && x.card(x.self.item).n === '용의숨결') detonate(x); } } } });

// ---------- 미스테리스톤: 맨 뒤 미장착 유닛에게 미스릴(적에게는 -) ----------
const mythril = x => {
  const id = x.idOf('미스릴', 'I'); if (!id) return;
  const back = L => [...L].reverse().find(u => u !== x.self && !u.item);
  const a = back(x.A); if (a) x.equip(a, id);
  const b = back(x.B); if (b) { x.equip(b, id); if (b.item?.id === id) for (const m of b.mods) if (m.src === id && m.d > 0) m.d = -m.d; }
};
reg('07878 07880 07882', { on_destroy: mythril });

// ---------- 거인제압 · 스킬커넥션 · 랜드커넥션 ----------
const hasDef = (x, u) => !!u.xsk?.length || (u.gsk && !u.gsk.atk) || (x.S.effects[u.card.id] || []).some(r => ['on_defend', 'on_damaged', 'on_destroy'].includes(r[0]));
const hasLC = u => u.xsk?.some(s => s.name === '랜드커넥션');
const reborn = (x, stun) => {
  const g = x.me.grave.indexOf(x.self.card); if (g < 0) return null;
  const card = x.me.grave.splice(g, 1)[0], u = x.summonAt(card.id, 'last', {});
  if (!u) { x.me.grave.splice(g, 0, card); return null; }
  u.acted = stun; return u;
};
const connect = x => {
  const a = x.A.find(u => u !== x.self && hasLC(u)); if (!a) return;
  a.xsk = a.xsk.filter(s => s.name !== '랜드커넥션');
  x.self.st = [];
  const u = reborn(x, false); if (u) { const n = x.hand(x.me).length; if (n) perm(x, [u], { ap: n, hp: n }); }
};
const linkDef = x => { x.fx.reduce += Math.floor(x.me.back.length / 5); };
const linkDie = x => {
  const dp = x.card(x.self.card).dp || 0; if (dp < 30 || dp >= 70) return;
  const i = x.me.back.findIndex(c => x.card(c).lp === 0); if (i < 0) return;
  const g = x.me.grave.indexOf(x.self.card); if (g < 0 || x.me.field.every(Boolean)) return;
  const [L] = x.me.back.splice(i, 1); x.me.grave.push(L); reborn(x, true);
};
reg('07650 07652 07654 07656', {
  on_destroy: connect, on_defend: noop,
  on_status_end: x => { if (x.stName !== '랜드커넥트') return false; x.addOwn(x.A.filter(u => u !== x.self && (u.noDef || !defSk(x, u))), '랜드커넥션'); },
  skills: { 랜드커넥션: { on_defend: linkDef, on_destroy: linkDie } },
});

// ---------- 컨슘: Lv2 이하 처치 시 상대 HP 흡수 ----------
const absorb = x => { const o = x.other; if (o && o.lv <= 2) { const n = o.base?.hp || 0; if (n) x.add([x.self], { hp: n }); } };
reg('06914 08106 08108 08110 08497', { on_kill: absorb });

// ---------- 트랜지션 ----------
const nHand = x => x.hand(x.me).length;
const strong = (x, u) => !!x.other && x.other.lv >= x.self.lv;
P.U04045 = { on_kill: x => { const n = nHand(x); if (x.has(x.self, '트랜지션') && (n === 0 || n === 6)) { const u = x.B.find(u => u !== x.other && u.lv >= x.self.lv); if (u) x.status([u], '속박', 1); } } };
P.U04047 = { on_kill: x => { const n = nHand(x); if (x.has(x.self, '트랜지션') && (n === 0 || n === 6)) x.morph(x.A.filter(u => u !== x.self && u.lv <= x.self.lv), '포그자이언트'); } };
P.U04049 = { on_kill: x => { const n = nHand(x); if (x.has(x.self, '트랜지션') && (n === 0 || n === 6)) x.make('스핑크스', 'last', 1, false); } };
const trans = puppet => x => {
  if (x.stName !== '중급트랜지션') return false;
  const n = nHand(x), name = n === 3 || n === 4 ? '흡혈공격' : n === 5 ? '석화공격' : null;
  if (name) x.grant([x.self], name, 'n_turns:2');
  else x.grantOwn([x.self], puppet, true, 2);
};
P.U06796 = {
  on_status_start: trans('인형술'), on_kill: noop,
  skills: { 인형술: { on_kill: x => { const u = x.B.find(u => u !== x.other && u.lv >= x.self.lv); if (!u) return; u.st = []; x.status([u], '응축', 1); x.status([u], '속박', 1); } } },
};
P.U06798 = {
  on_status_start: trans('신비의숲'), on_kill: noop,
  skills: { 신비의숲: { on_kill: x => { const u = born(x, '페어리퀸', 'last'); if (u) grantPerm(x, u, '재생능력'); } } },
};
P.U06800 = {
  on_status_start: trans('사막의수호자'), on_kill: noop,
  skills: { 사막의수호자: { on_kill: x => { const n = x.empty(x.me), u = born(x, '스핑크스', 'last'); if (u && n) perm(x, [u], { ap: n }); } } },
};

// ---------- 인연의아이: 적 핸드 최고레벨 카드 교체 ----------
const CHILD = { 암흑: '어린마왕', 불: '어린릭시아', 물: '어린조각가', 숲: '어린수풀', 금속: '어린파소에', 대지: '어린미르메', 빛: '어린탐정' };
const bond = x => {
  let at = -1, best = -1;
  x.foe.hand.forEach((h, i) => { if (!h) return; const v = h.lvOv ?? x.card(h).lv ?? 0; if (v > best) { best = v; at = i; } });
  if (at < 0) return;
  const name = CHILD[x.card(x.foe.hand[at]).at], id = name && x.idOf(name, 'U'); if (id) x.setHand(x.foe, at, newCard(x, id));
};
P.U08339 = { on_destroy: bond };
P.U08337 = {
  on_destroy: bond,
  on_attack: x => { if (x.ap < 1 || x.A.some(u => x.d(u).n === '아기해골전사')) return; const u = born(x, '아기해골전사', 'next'); if (u) x.status([u], '하급강화', 1); },
};

// ---------- 운명의퍼즐 유닛: 동전 · 후폭풍 ----------
const after = x => { const n = upkeep(x, x.self); const kl = x.killer; if (n) x.hp([kl, ...x.B.filter(u => u !== kl)].slice(0, kl ? 2 : 3).filter(u => u && x.B.includes(u)), n); };   // 공격한 유닛 + 맨 앞 유닛
const coinPerm = (u, k, d) => { if (u.coin?.[k]) u.mods.push({ s: 'coin_' + k, d, until: 'perm' }); };
P.U08397 = { on_attack: x => { for (const u of x.B.filter(u => u !== x.other && !u.acted && u.slot > (x.other ? x.other.slot : -1)).slice(0, 2)) { u.coin = { ...u.coin, dp: { n: 2, op: '-', per: 2 } }; x.coinTurn([u], (o, k) => (k === 'dp' ? { n: 2, op: '-', per: 2 } : undefined)); } }, on_destroy: after };
P.U08399 = {
  on_attack: x => {
    const L = x.A.map(u => Math.max(0, ...Object.values(u.coinEff || u.coin || {}).map(c => c?.n || 0).filter(n => n <= 5))); if (!L.length) return;   // 유닛마다 가장 많은 코인 수
    x.add(x.A.filter(u => u !== x.self), { ap: Math.min(...L), hp: Math.max(...L) });
  }, on_destroy: after,
};
P.U08401 = { on_attack: x => { const u = x.A.find(u => u !== x.self && u.slot > x.self.slot); if (u) for (const k of STATS) if (k !== 'dp' && u.coin?.[k]?.n && u.coin[k].op !== '-') u.coin = { ...u.coin, [k]: { ...u.coin[k], per: Math.min(9, (u.coin[k].per ?? 1) + 1) } }; }, on_destroy: after };   // 코인 수가 아니라 수치(+1C → +2C)

// ---------- 기타 ----------
P.U07041 = {
  on_kill: x => {
    const h = x.me.hand[0]; if (!h) return;
    const d = x.card(h), lv = h.lvOv ?? d.lv ?? 0; if (lv < 1) return;
    const T = lv <= 2 ? { 암흑: '스컬다이노', 불: '마그마드래곤', 물: '판타즈믹켈피', 숲: '레전드비스트', 금속: '메탈브레이커', 대지: '가루다', 빛: '선더유니콘', 무: '소울비스트' }
      : { 암흑: '타무흐라트', 불: '크롬크루아흐', 물: '흐레스벨그', 숲: '아르케이어스', 금속: '다이에나', 대지: '도스마누스', 빛: '엘리자벳골드', 무: '황혼의관찰자' };
    const id = x.idOf(T[d.at] || T.무, 'U'); if (id) { const c = x.cardAt(id, lv); const k0 = h.costOv || d.cost || { a: {}, t: lv }; c.costOv = { a: { ...k0.a }, t: k0.t }; x.setHandUp(c, d.t === 'U' ? x.hd(h).up ?? d.up ?? 0 : Math.max(0, k0.t - Object.values(k0.a || {}).reduce((a, b) => a + b, 0)));   /* 유닛이면 그 유닛의 유지비 */ x.me.grave.push(h); x.setHand(x.me, 0, c); }   // 비용(색·무소울)은 원래 카드 것 그대로(원작)
  },
};
P.U07345 = { on_kill: x => { const id = x.idOf('펌프킹', 'U'); if (id && x.me.hand[0] && x.other && x.other.lv <= x.self.lv) x.setHand(x.me, 0, x.cardAt(id, 1)); } };
P.U06899 = {
  on_kill: x => { if (x.other) x.make(x.other.lv <= 4 ? '파이어볼' : '메테오', 'last', 1, true); },
  on_destroy: x => {
    let n = 0;
    for (let i = x.me.grave.length - 1; i >= 0; i--) { const name = x.card(x.me.grave[i]).n; if (name === '파이어볼' || name === '메테오') { n += name.length; x.me.grave.splice(i, 1); } }
    if (n) x.pool(x.B, n, 'AP→DP→HP');
  },
};
const NCS = { 암흑: '커즈드리치', 불: '이프리트로드', 물: '실버레아', 숲: '벨리타', 금속: '필살의검사', 대지: '달론의키메라', 빛: '달론의수녀', 무: '영광의티아라' };
P.U06897 = { on_kill: x => { if (!x.other || x.me.hand[0]) return; const at = x.d(x.other).at, name = NCS[at] || (at === '없음' ? NCS.무 : null), id = name && (x.idOf(name, 'U') || x.idOf(name, 'I')); if (id) x.setHand(x.me, 0, x.cardAt(id, x.S.cards[id].lv || 0, true)); } };
P.U06872 = { on_defend: x => { if (x.other?.kills) x.fx.reduce += x.other.kills; } };
P.U06827 = {
  on_attack: x => { if (x.ap >= 1) { const n = x.neutral(x.self); if (n) x.add([x.self], { ap: n }); } },
  on_kill: x => { const u = x.self, k = soulOf(x, u), at = x.d(u).at; if (at !== '무' && k.t > sum(Object.values(k.a))) { k.a[at] = (k.a[at] || 0) + 1; setSoul(u, k); } },
};
P.U06287 = { on_attack: x => { if (x.ap < 1) return; const u = x.A.find(u => u !== x.self && u.lv <= 3); if (u) x.status([u], '빛의각성', 1); } };
P.U06271 = { on_attack: x => { const o = x.other; if (!o || x.ap > 0) return; o.sealed = 'perm'; perm(x, [o], { ap: -3, hp: -3 }); } };
P.U06341 = {
  on_kill: x => {
    const odd = (x.self.kills || 0) % 2 === 1;
    const u = odd ? x.B.find(u => u !== x.other && !u.acted && u.slot > (x.other ? x.other.slot : -1)) : x.A.find(u => u !== x.self && u.slot > x.self.slot);
    if (!u) return; u.sym = { ...u.sym };
    for (const k of odd ? STATS : ['ap', 'dp']) if (!u.sym[k]) u.sym[k] = odd ? '▼' : '▲';
  },
};
P.U07336 = { on_attack: x => { const o = x.other; if (x.ap < 1 || !o) return; const a = x.st(o, 'ap'), h = x.st(o, 'hp'); if (a === h) return; const id = x.idOf(a > h ? '여신의투구' : '여신의검', 'I'); if (id) x.equip(x.self, id); } };
const suspect = x => !!x.other && (x.other.nameOv === '유력용의자' || x.d(x.other).n === '유력용의자' || (x.other.item && x.card(x.other.item).n === '증거자료'));
P.U07582 = {
  on_attack: x => { if (!suspect(x)) return; x.fx.bonus += 3; x.me.nextSoul.t += 2; },
  on_defend: x => { if (suspect(x)) x.fx.reduce += 3; },
};
P.U07425 = {
  on_destroy: x => {
    if (x.foe.back.length >= x.me.back.length) x.newLand(x.me, '로페츤의숲');
    else x.me.nextSoul.a.숲 = (x.me.nextSoul.a.숲 || 0) + 2, x.me.nextSoul.t += 2;
  },
};
P.U07427 = {
  on_kill: x => {
    const o = x.other; if (!o) return;
    const n = (x.d(o).sk || '일반공격').split('/').filter(s => s !== '일반공격').length;
    for (const id of n > 1 ? ['U05796', 'U02553'] : n ? ['U02553'] : []) x.putAt(x.me, x.self.slot + 1, id === 'U05796' ? { id, k: x.S.uid++, made: true, lvOv: 2, costOv: { a: { 대지: 1 }, t: 2 } } : id);   /* 샌드페어리는 ●○ 2레벨 */   // 자신 바로 뒤: 지령, 샌드페어리 차례
    coinPerm(x.self, 'ap', 1);
  },
  on_defend: x => { if (x.other && x.self.lv > x.other.lv) x.fx.reduce += x.self.lv - x.other.lv; },
};
P.U07981 = {
  on_attack: x => { const id = x.idOf('페아하르', 'I'); if (id && x.self.item?.id !== id) x.equip(x.self, id); },
  on_destroy: x => {
    const id = x.idOf('페아하르', 'I'); if (x.self.item?.id !== id && !x.me.grave.some(c => c.id === id)) return;
    const g = x.me.grave.indexOf(x.self.card); if (g < 0) return;
    const [card] = x.me.grave.splice(g, 1), u = x.summonAt(card.id, 'last', {});
    if (!u) { x.me.grave.splice(g, 0, card); return; }
    u.acted = true; u.sealed = 'perm';
  },
};
P.U07984 = { on_attack: x => { if (x.ap < 1) return; const L = x.B.filter(u => u !== x.other); x.add(L, { dp: -1, hp: -1 }); x.grant(L, '일반공격'); } };
P.U07281 = P.U08174 = { on_kill: x => x.make('미러크리스탈', 'last', 1, true) };
P.U00946 = {
  on_attack: x => {
    if (x.ap < 1) return;
    for (let i = x.me.grave.length - 1; i >= 0; i--) if (x.card(x.me.grave[i]).t === 'I') { const [c] = x.me.grave.splice(i, 1); x.equip(x.self, c.id); return; }
  },
};
P.U03707 = { on_attack: x => { if (x.ap >= 1 && x.other && x.eq(x.other, '장비')) x.set([x.other], { ap: 0, dp: 0 }); } };
P.U03599 = { on_attack: x => { if (x.ap < 1) return; const id = x.idOf(['용기의정령', '지혜의정령', '사랑의정령'][Math.floor(x.S.rng.next() * 3)], 'I'); if (id) x.equip(x.self, id); } };
P.U05630 = { on_kill: x => { const u = x.B.find(u => u !== x.other && !u.acted), c = x.self.coinEff || x.self.coin; if (u) x.coinTurn([u], (o, k) => (c?.[k] ? { ...c[k] } : null)); } };   // 지금 자신의 코인 그대로, 그 턴만
P.U08605 = { on_destroy: x => { const id = x.idOf('바이스스피어', 'I'); if (id) x.addHand(x.me, newCard(x, id)); } };
// 어드바이즈: 글에 적힌 조합만(불/로그 → 변이의물약, 불/뮤턴트 → 괴력발산)
const advise = (kind, val, name, t) => x => { const d = x.d(x.self), id = x.idOf(name, t); if (id && d.at === '불' && d[kind] === val) x.addHand(x.me, newCard(x, id)); };
P.U06788 = { on_destroy: advise('aff', '로그', '변이의물약', 'I') };
P.U06802 = { on_destroy: advise('race', '뮤턴트', '괴력발산', 'M') };

export default P;
