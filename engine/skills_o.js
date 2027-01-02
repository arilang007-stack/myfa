import RAR from './data/rarity.js';
// 유닛 특수기술(12-25 원작 클라이언트와 자동 대조해 맞춘 것). 기술 이름 → 원작 계산식.
// k.ap/dp/hp = 공격 유닛, k.DP/AP/HP = 방어 유닛의 값(기술 시작 때). k.t = 방어 유닛이 한꺼번에 받을 결과 { ap:['-',1], hp:['=',1] }
// 데미지 = (AP*mul + div/2)/div + 추가 - DP. 방어기술은 mul/div/add/DP를 먼저 바꿈
export const ATK = {}, DEF = {}, KILL = new Set();   // KILL = 상대를 파괴한 뒤의 효과는 카드 행을 그대로 쓰는 기술
const T = Math.trunc;
export function mkK(x, fx, atkSide) {
  const me = atkSide ? x.self : x.other, foe = atkSide ? x.other : x.self, r = x.raw;
  const o = fx.o ||= { mul: 1, div: 1 };
  const k = {
    x, fx, o, me, foe, ap: r(me, 'ap'), dp: r(me, 'dp'), hp: r(me, 'hp') + (atkSide && fx.hpLag || 0), AP: r(foe, 'ap'), DP: o.DP ?? r(foe, 'dp'), HP: r(foe, 'hp') + (atkSide && fx.defLag ? 1 : 0), lv: me.lv, LV: foe.lv, t: {},
    A: atkSide ? x.A : x.B, B: atkSide ? x.B : x.A, P: atkSide ? x.me : x.foe, Q: atkSide ? x.foe : x.me,
    sym: s => x.symOf(foe, s), get safe() { const s = x.symOf(foe, 'hp'); return s === '★' || s === '▲'; },
    eq: (u, e) => x.eq(u, e),
    base: (add = 0, ap = k.ap) => T((ap * o.mul + T(o.div / 2)) / o.div) + add + (fx.bonus || 0),
    n: (add = 0, ap = k.ap) => k.base(add, ap) - k.DP,
    hit: n => { if (n > 0) k.t.hp = ['-', n]; return n; },
    mine: spec => k.self(spec),
    self: spec => { for (const [s, [op, v]] of Object.entries(spec)) if (op === '=') x.set([me], { [s]: v }); else if (v > 0) x.add([me], { [s]: op === '-' ? -v : v }); },   // 0 이하 증감은 없음(원작)
    each: (L, s, f, op = '-') => { for (const [u, v] of L.map(u => [u, f(u)])) if (op === '=') x.set([u], { [s]: v }); else x.add([u], { [s]: op === '-' ? -v : v }); },
    alive: n => n < k.HP || k.safe,
  };
  return k;
}
// 가장 흔한 꼴: AP 1 이상일 때 데미지를 주고, 상대가 살아남으면 f
const surv = f => k => { if (k.ap < 1) return; const n = k.n(); if (k.alive(n)) f(k, n); k.hit(n); };
const always = f => k => { if (k.ap < 1) return; f(k); k.hit(k.n()); };

ATK.치명공격 = k => { if (k.ap < 1) return; const n = k.n() * (k.x.has(k.foe, '허약') ? 2 : 1); if (n < k.HP) k.t.hp = ['=', 1]; else k.t.hp = ['-', k.n()]; };
ATK.약화공격 = surv(k => { k.t.ap = ['-', 1]; k.t.dp = ['-', 1]; });
ATK.속박공격 = surv(k => k.x.status([k.foe], '속박', 1));
ATK.석화공격 = surv(k => { k.t.ap = ['=', 0]; k.t.dp = ['+', 1]; });
ATK.저주공격 = surv(k => { k.t.ap = ['-', 2]; k.t.dp = ['-', 2]; });
ATK.혼란공격 = k => { if (k.ap < 1) return; const n = k.n(); if (!k.alive(n)) return void k.hit(n);
  const A = k.fx.ap0?.get(k.foe) ?? k.AP, H = k.fx.hp0?.get(k.foe) ?? k.HP, h = H - (k.safe ? 0 : Math.max(0, n));   // 방어기술·장착으로 늘기 전의 수치를 맞바꿈(원작)
  k.t.ap = ['=', h]; k.t.hp = ['=', k.sym('hp') === '▼' && h < A ? h : A]; if (k.t.hp[1] <= 0 && !k.safe) k.t.hp = ['-', 999]; };   // HP가 0이 되면 방어기술로 늘 틈 없이 파괴.
ATK.용맹공격 = k => { const a = k.lv > k.LV ? 0 : 1; if (a + k.ap > 0) k.hit(k.n(a)); };
ATK.공포공격 = k => { const a = k.lv < k.LV ? 0 : 1; if (a + k.ap > 0) k.hit(k.n(a)); };
ATK.재생능력 = k => { k.self({ hp: ['+', 1] }); if (k.ap > 0) k.hit(k.n()); };
ATK.광분공격 = k => { const a = k.hp - 1; k.self({ ap: ['+', a], hp: ['=', 1] }); if (a + k.ap > 0) k.hit(k.n(a)); };
ATK.조롱공격 = k => { if (k.ap < 1) return; k.fx.taunt = true; const n = Math.max(0, k.n()); if (n < k.HP) { k.t.ap = ['+', (k.safe ? k.HP : (/마크드레인|신념의관철/.test(k.x.skill(k.foe)) && k.fx.hp0?.get(k.foe) || k.HP) - n) - 1]; if (!k.safe) k.t.hp = ['=', 1]; } else { if (k.safe) k.t.ap = ['+', k.HP - 1]; k.hit(n); } };
ATK.연속공격 = k => { if (k.ap < 1) return; k.self({ ap: ['-', 1] }); const a = k.ap * 2 - 2; if (a > 0) k.hit(k.n(0, a)); };
ATK.매료공격 = k => { const n = k.n(); if (k.ap > 0 && n > 0) k.hit(n); else k.t.ap = ['=', 0]; };
ATK.자폭공격 = k => { const a = k.hp + k.dp; if (a + k.ap > 0) k.hit(k.n(a)); k.fx.last = () => { if (k.x.live(k.me)) k.x.vanish([k.me]); }; };   // 상대의 '자신 파괴시'까지 끝난 뒤에 사라짐(원작)
const block = e => k => { if (k.ap < 1) return; const n = k.n(); if (k.x.kind(k.foe) === e) { if (k.AP > 0) k.t.ap = ['=', 0]; if (k.DP > 0) k.t.dp = ['=', 0]; } k.hit(n); };
ATK.주문봉쇄 = block('마법'); ATK.무기봉쇄 = block('장비');
ATK.공격복제 = k => { if (k.AP > 0 && k.ap > 0) k.hit(k.AP - k.DP); };
const soul = (x, P, at, n = 1) => { if (at && at !== '무' && at !== '없음') P.nextSoul.a[at] = (P.nextSoul.a[at] || 0) + n; P.nextSoul.t += n; x.S.log.push({ e: 'skill', p: P.i, slot: x.self.slot, id: x.self.card.id, op: 'generate_soul', n }); };
ATK.솔생성 = k => { if (k.ap < 1) return; k.hit(k.n()); soul(k.x, k.P, k.x.d(k.me).at); };
ATK.방패파괴 = always(k => { if (k.DP > 0) k.t.dp = ['=', 0]; });
ATK.방어변환 = always(k => { k.t.dp = k.DP > 0 ? ['-', k.DP * 2] : ['+', -k.DP * 2]; });
ATK.방어이용 = k => { if (k.ap > 0) k.hit(k.base(0, k.DP + k.ap)); };
ATK.공방어화 = k => { k.self({ ap: ['=', 0], dp: ['=', k.ap] }); if (k.ap > 0) k.hit(k.n()); };
ATK.이블피어싱 = k => {
  if (k.ap < 1 || k.DP >= k.ap) return; const n = k.n(), over = n - k.HP;
  if (over > 0) { const u = k.B.find(u => u !== k.foe); if (u) k.x.hp([u], over - k.x.raw(u, 'dp')); } k.hit(n);
};
ATK.아이스브레스 = k => {
  if (k.ap <= 2) return; k.self({ ap: ['-', 3] }); k.each(k.B.filter(u => u.slot > k.foe.slot), 'ap', u => T((k.x.raw(u, 'ap') + 1) / 2)); if (k.DP < k.ap) k.hit(k.n());
};

// ---------- 45~164번 ----------
const ID = n => 'LUIME'[T(n / 100000)] + String(n % 100000).padStart(5, '0'), NO = u => +String(u.card.id).slice(1) || 0;
const room = (k, P) => Math.max(0, k.x.S.opt.slots - P.field.filter(Boolean).length);
const free = u => !u.acted, bare = u => !u.item;
const nx = (k, f = () => true) => k.B.find(u => u !== k.foe && f(u)), mate = (k, f = () => true) => k.A.find(u => u !== k.me && f(u));
const win = (k, n) => n >= k.HP && !k.safe;                       // 이번 데미지로 상대가 파괴됨
const put = (k, n, at = k.me.slot + 1, P = k.P) => room(k, P) > 0 && k.x.S.cards[ID(n)] ? k.x.putAt(P, at, ID(n)) : null;
const give = (k, u, n) => { const id = ID(n); if (!u || !k.x.S.cards[id]) return; const had = u.item; k.x.equip(u, id); noSyn(k, u, id, had); };
// 기술로 저절로 낀 아이템은 그 턴에 상성 보너스가 없음(원작)
export const noSyn = (k, u, id, had) => { const m = {}, nm = k.x.d(u).n;
  for (const r of k.x.S.effects[id] || []) if (r[0] === 'passive' && r[3] === 'modify_stats' && r[1].startsWith('상성카드=') && r[1].slice(5).split(/[,·]/).some(s => s.trim() === nm)) for (const [, s, v] of String(r[4]).matchAll(/(ap|dp|hp)=([+-]\d+)/g)) m[s] = (m[s] || 0) - +v;
  if (Object.keys(m).length) k.x.afterAttack(() => { if (k.x.live(u) && u.item && u.item !== had && u.item.id === id) { for (const q in m) if (m[q] < 0 && ['▲', '★'].includes(k.x.symOf(u, q))) { u.mods.push({ s: q, d: m[q], until: 'turn', force: true }); delete m[q]; } if (Object.keys(m).length) k.x.add([u], m); } }); };
const morph = (k, u, id) => k.x.S.cards[id] && k.x.morphTo(u, id);
const heads = u => (u.flips || []).filter(Boolean).length;
const skilled = (k, u) => !['일반공격', '', '없음', undefined].includes(k.x.skill(u));
const hurt = (k, u, n, s = 'hp') => { if (u && n > 0) k.x.add([u], { [s]: -n }); };
const wound = (k, u, n) => { if (u && n > 0) k.x.hp([u], n); };
const plus = f => k => { const a = f(k) || 0; if (a + k.ap > 0) k.hit(k.n(a)); };               // 조건에 맞으면 추가 데미지
const plus1 = f => k => { if (k.ap > 0) k.hit(k.n(f(k) || 0)); };
const onWin = f => k => { if (k.ap < 1) return; const n = k.n(); k.hit(n); if (win(k, n)) f(k, n); };      // 상대를 쓰러뜨릴 때
const first = f => k => { if (k.ap < 1) return; f(k, nx(k)); k.hit(k.n()); };                    // 뒤의 첫 적 유닛에게

ATK.솔버스트 = k => { const a = k.P.soul.t; k.self({ ap: ['+', a] }); k.P.soul.t = 0; if (a + k.ap > 0) k.hit(k.n(a)); };
ATK.서먼라이팅 = onWin(k => put(k, 300177));
ATK.돌파공격 = k => { if (k.ap < 1) return; if (k.DP > 0) for (const u of k.B) if (u !== k.foe) k.x.add([u], { ap: -k.DP, dp: -k.DP }); k.hit(k.n()); };
ATK.순화능력 = always(k => { if (k.AP >= 5) { k.t.ap = ['=', 0]; k.t.dp = ['=', 0]; } });
ATK.관통무시 = k => { if (k.ap < 1) return; const b = k.base(), u = k.Q.field[k.foe.slot + 1]; if (!u) return void k.hit(b); if (u.kind === 'U') hurt(k, u, T((b + 1) / 2), 'dp'); if (k.alive(b)) k.t.dp = ['-', T((b + 1) / 2)]; k.hit(b); };
ATK.강한공포 = plus(k => k.lv < k.LV ? 0 : 2);
ATK.강한치명 = k => { if (k.ap < 1) return; const n = k.n(); if (k.AP > 1) k.t.ap = ['=', 1]; if (n < k.HP) k.t.hp = ['=', 1]; else k.hit(n); };
ATK.시체폭발 = k => { if (k.ap < 1 || k.DP >= k.ap) return; const n = k.n(); if (win(k, n)) { let v = k.HP; for (const u of k.B) { if (u === k.foe) continue; if (v < 0) break; const h = k.x.raw(u, 'hp'); wound(k, u, v); v -= h; } } k.hit(n); };
ATK.리크리에이트 = always(k => { if (k.me.item) return; const i = k.P.grave.findLastIndex(c => k.x.card(c).t === 'I'); if (i >= 0) { const [c] = k.P.grave.splice(i, 1); k.x.equip(k.me, c.id); } });
ATK.어스푸쉬 = k => { if (k.ap < 1) return; k.hit(k.n()); if (k.ap < k.AP && k.Q.field.filter(Boolean).length < 5) k.end = () => { if (!k.x.live(k.foe)) return; k.x.toBack([k.foe]); k.foe.acted = true; k.foe.sealed = k.foe.sealed || 'turn'; }; };
ATK.솔블래스트 = k => { if (k.ap < 1) return; const v = k.P.soul.t; k.P.soul.t = 0; const u = nx(k); if (v > 0 && u) wound(k, u, v - k.x.raw(u, 'dp')); k.hit(k.n()); };
ATK.강철화 = k => { if (k.ap < 1) return; if (k.ap > 1) k.self({ ap: ['-', 2], dp: ['+', 1], hp: ['+', 1] }); k.hit(k.n()); };
ATK.기술간파 = always(k => { if (skilled(k, k.foe)) { if (k.AP >= 0) k.t.ap = ['=', 0]; if (k.DP >= 0) k.t.dp = ['=', 0]; } });
ATK.서먼레전드 = always(k => { const n = [, 200424, 200545, 200546, 200548, 200547, 200549, 200333][k.Q.soul.t]; if (n && !k.me.item) give(k, k.me, n); });
ATK.컨슘 = k => { if (k.ap < 1 || k.DP >= k.ap) return; const n = k.n(); if (win(k, n) && k.LV <= 2) k.self({ hp: ['+', k.HP] }); k.hit(n); };
ATK.소울트렌스 = k => { if (k.ap < 1) return; const a = k.x.blank(k.foe); k.self({ ap: ['+', a] }); k.hit(k.n(a)); };
ATK.타임어택 = k => { if (k.ap < 1) return; const t = k.x.turn % 10; k.self({ ap: ['=', t] }); if (t) k.hit(k.n(0, t)); };
ATK.눈덩이던지기 = k => { if (k.ap < 1) return; k.hit(k.n()); for (let i = Math.min(k.P.soul.t * 2, room(k, k.P)); i > 0; i--) put(k, 301005); };
const conjure = (k, i, id) => { const c = k.x.card({ id }), t = c.lv ?? c.cost?.t ?? 0; k.P.hand[i] = { id, k: k.x.S.uid++, made: true, costOv: { a: {}, t } }; };
ATK.서먼매직 = always(k => { const i = k.P.hand.findIndex(Boolean); if (i < 0) return; let n = NO(k.foe) % 1000 + 300001; if (n === 300976 || n === 300239) n++; conjure(k, i, ID(n)); });
ATK.서먼아이템 = always(k => { if (k.P.hand[0]) conjure(k, 0, ID(NO(k.foe) % 775 + 200001)); });
ATK.멀티어택 = first((k, u) => wound(k, u, 1));
ATK['화염의사슬'] = first((k, u) => wound(k, u, 2));
ATK.음파공격 = first((k, u) => u && k.x.add([u], { ap: -2, dp: -2 }));
ATK.제압공격 = plus(k => k.ap > 0 && k.ap > k.AP ? 3 : 0);
ATK.코인적중 = k => { if (k.ap < 1) return; const n = k.n(); k.hit(n); if (heads(k.me) === heads(k.foe) && !win(k, n) && room(k, k.P)) k.end = () => { if (k.x.live(k.foe)) k.x.moveTo(k.foe, k.P, k.P.field.filter(Boolean).length, true); }; };
ATK.용의권능 = k => { if (k.ap < 1 || k.DP >= k.ap) return; const n = k.n(); if (win(k, n)) { const u = nx(k, free); if (u) u.acted = true; } k.hit(n); };
ATK.어둠의부름 = onWin(k => { if (k.P.grave.length < 4) return; k.P.grave.splice(-4); const u = put(k, k.LV % 2 ? 102273 : 101389); if (u) give(k, u, 200334); });   // 마왕의홀을 끼고 나옴
ATK.자연의경고 = onWin(k => { const u = nx(k, u => free(u) && !k.eq(u, '야수')); if (u) k.x.morph([u], '마법개구리'); });
ATK.무적의철갑 = onWin(k => { const u = mate(k, u => free(u) && bare(u)); give(k, u, [200321, 200237, 200108, 200147, 200592, 200104, 200144, 200263][Math.min(7, k.me.kills || 0)]); });
ATK.공격이용 = k => { if (k.ap < 1) return; const h = T((k.ap + 1) / 2), s = k.AP >= 0 ? 1 : -1, a = Math.min(Math.abs(k.AP), h); k.self({ ap: [s > 0 ? '+' : '-', a] }); k.t.ap = [s > 0 ? '-' : '+', a]; k.hit(k.n(0, k.ap + s * a)); };
const within = (k, L, w) => L.filter(u => { const e = k.x.d(u).eq || []; return e.length && e.every(q => k.eq(w, q)); }).length;
ATK.연합공격 = plus1(k => within(k, k.A, k.me) - 1);
ATK.연환공격 = k => { if (k.ap < 1) return; const u = mate(k); if (u) k.x.add([u], { ap: 1 }); k.hit(k.n()); };
ATK.기술감지 = plus(k => k.ap > 0 && skilled(k, k.foe) ? 1 : 0);
ATK.용의부름 = k => { if (k.ap < 1) return; const b = k.base(), n = b - k.DP; if (!k.me.item && k.lv <= k.LV && win(k, n)) give(k, k.me, [200768, 200817, 200818][(NO(k.foe) + k.HP + k.DP + k.AP + k.hp + k.dp + b) % 3]); k.hit(n); };
ATK.대지의일격 = plus(k => k.ap > 0 ? (k.P.lp || 0) * 2 : 0);
ATK.장비숙련 = plus(k => k.ap > 0 && k.eq(k.foe, '장비') ? 2 : 0);
ATK.비법전수 = k => { if (k.ap < 1) return; k.hit(k.n()); if (heads(k.me) === k.P.hand.filter(Boolean).length) put(k, [101436, 102670, 103234][(100000 + NO(k.foe)) % 3]); };
ATK.아쿠아봄어택 = onWin(k => { const u = k.B.find(u => bare(u) && free(u)); if (u && u !== k.foe) give(k, u, 200844); });
ATK.웨폰카피 = always(k => { const c = !k.me.item && k.Q.hand.find(c => c && k.x.card(c).t === 'I'); if (c) k.x.equip(k.me, c.id); });
ATK.복구능력 = k => { if (k.ap < 1) return; k.self({ ap: ['=', 0], dp: ['=', Math.max(k.dp, k.me.base.dp)], hp: ['=', Math.max(k.hp, k.me.base.hp)] }); k.hit(k.n()); };
ATK.디바이드어택 = k => { if (k.ap < 2) return; const b = k.base(), h = T((b + 1) / 2), u = nx(k); if (u) wound(k, u, b - h - k.x.raw(u, 'dp')); k.self({ ap: ['=', h] }); k.hit(h - k.DP); };
ATK.연발사격 = k => { if (k.ap < 1 || k.DP >= k.ap) return; const n = k.n(), o = n - k.HP; if (o > 0) hurt(k, nx(k), o, 'dp'); k.hit(n); };
ATK.복수공격 = onWin(k => { const v = k.foe.kills || 0, u = nx(k, free); if (u && v) { k.x.add([u], { ap: -v, dp: -v }); k.self({ ap: ['+', v], hp: ['+', v] }); } });
ATK.트립어택 = plus1(k => k.AP >= k.HP ? 0 : 2);
ATK.배척공격 = k => { if (k.ap < 1) return; let a = 0; if (k.x.kind(k.me) !== k.x.kind(k.foe)) { const s = k.x.symOf(k.me, 'ap'); if (s !== '★' && s !== '▼') a = 1; k.self({ ap: ['+', 1], hp: ['+', 1] }); } k.hit(k.n(a)); };
ATK.버닝퓨리 = onWin(k => { const u = mate(k, free); if (u) k.x.add([u], { ap: k.ap }); });
ATK.퀵샌드어택 = onWin(k => { const v = Math.abs(Math.max(0, k.P.lp || 0) - Math.max(0, k.Q.lp || 0)), u = nx(k, free); if (u && v) k.x.add([u], { ap: -v, dp: -v, hp: -v }); });

// ---------- 183~294번 ----------
const no = u => 'LUIME'.indexOf(u.card.id[0]) * 100000 + NO(u);
const affOf = (k, u) => u.affOv || u.card.affOv || k.x.d(u).aff, raceOf = (k, u) => u.raceOv || k.x.d(u).race;
const attr = (k, u) => k.x.d(u).at, landsOf = (k, P, at) => P.back.filter(c => k.x.card(c).at === at).length;
const hc = P => P.hand.filter(Boolean).length;
const handU = (k, P, f = () => true) => P.hand.find(h => h && k.x.hd(h).t === 'U' && f(h));
const gainHand = (h, spec) => { h.hm = h.hm || []; for (const [s, d] of Object.entries(spec)) if (d) h.hm.push({ s, d, perm: true }); };


ATK.강한흡혈 = k => { if (k.ap < 1) return; const d = k.DP > 0 ? Math.min(k.DP, k.ap) : 0, n = k.n(); k.self({ hp: ['+', T((d + Math.min(n, k.HP) + 1) / 2)] }); if (d) k.t.dp = ['-', d]; k.hit(n); };
ATK.강한화염 = k => { if (k.ap < 1) return; const n = k.n(); if (n <= 0) return; k.t.ap = ['-', 1]; k.t.dp = ['-', 2]; k.hit(n + 1); };
ATK.초음파 = always(k => { const u = nx(k, free); if (u) k.x.add([u], { ap: -3, dp: -3 }); });
ATK.강한은폐 = k => { k.self({ dp: ['+', 2] }); if (k.ap > 0) k.hit(k.n()); };
ATK.용병단지휘 = always(k => { const u = nx(k, free), n = k.A.filter(a => affOf(k, a) === '머시너리').length; if (u && n) k.x.add([u], { dp: -n, hp: -n }); });
ATK.솔카운터 = k => { const a = k.P.soul.t + k.Q.soul.t; k.self({ ap: ['+', a] }); if (a + k.ap > 0) k.hit(k.n(a)); };
ATK.정령의도움 = always(k => { if (!k.me.item) give(k, k.me, (no(k.me) + no(k.foe) + k.P.field.filter(Boolean).length) % 3 + 200943); });
ATK.파이어송 = onWin(k => { const u = k.A.find(free); if (u) k.x.status([u], '하급분노', 3); });
ATK.숲의연합 = k => { if (k.ap < 1) return; const a = k.A.filter(u => attr(k, u) === '숲').length - (attr(k, k.me) === '숲' ? 1 : 0); k.self({ ap: ['+', a], hp: ['+', a] }); k.hit(k.n(a)); };
ATK.소울증오 = k => { if (k.ap < 1) return; if (!k.x.colored(k.foe) || !k.x.blank(k.foe)) k.t.hp = ['=', 0]; else if (k.DP < k.ap) k.hit(k.n()); };
ATK.소울이용 = k => {
  const a = k.x.blank(k.me); if (k.ap < 1) return; k.self({ ap: ['+', a] }); const n = k.n(a); k.hit(n);
  if (n > 0 && win(k, n) && a > 0) k.x.toColor(k.me);
};
ATK.연합방어 = k => { if (k.ap < 1) return; const n = k.A.filter(u => k.x.kind(u) === k.x.kind(k.me)).length - 1; k.self({ hp: ['+', n] }); k.hit(k.n()); };
ATK.기술무력화 = always(k => { if (skilled(k, k.foe)) { k.foe.sealed = k.foe.sealed || 'turn'; k.t.ap = ['=', 0]; k.t.dp = ['=', 0]; } });
ATK.블러드어택 = always(k => { const h = handU(k, k.P); if (h) gainHand(h, { ap: 3 }); });
ATK.더블소울 = always(k => soul(k.x, k.P, attr(k, k.me), 2));
ATK.클리브 = k => { if (k.ap < 1 || k.DP >= k.ap) return; const n = k.n(); if (win(k, n)) { const u = nx(k, free); if (u) k.x.add([u], { ap: -2, dp: -2, hp: -2 }); } k.hit(n); };
ATK.소울퓨리 = always(k => { const a = Math.abs(k.lv - k.LV); if (a) k.self({ ap: ['+', a], hp: ['+', a] }); });
ATK.흡혈확산 = k => { if (k.ap < 1 || k.DP >= k.ap) return; const n = k.n(); if (!k.safe) { const a = T((Math.min(n, k.HP) + 1) / 2); k.self({ ap: ['+', a], hp: ['+', a] }); } k.hit(n); };
ATK.장비강타 = plus1(k => k.x.kind(k.foe) === '장비' ? hc(k.P) : 0);
ATK.집단약화 = k => { if (k.ap < 1) return; for (const u of k.B) if (u !== k.foe) k.x.add([u], { ap: -1, dp: -1 }); const n = k.n(); if (n <= 0 && k.o.mul !== 0) return; k.t.ap = ['-', 1]; k.t.dp = ['-', 1]; k.hit(n); };
ATK.아이언클래드 = k => { if (k.ap > 1) { const v = T(hc(k.P) / 2); k.self({ ap: ['-', 2], dp: ['+', v], hp: ['+', v] }); } if (k.ap > 0) k.hit(k.n()); };
ATK.포인트블랭크 = k => { if (k.ap < 1) return; if (k.ap === 1) return void k.hit(k.n()); if (k.DP >= k.ap || k.safe) return; k.t.dp = ['-', k.base()]; k.hit(k.n()); k.fx.noCounter = true; };
ATK.소울컨퓨젼 = always(k => { const u = k.B.find(u => u.slot >= k.foe.slot && free(u) && Math.abs(k.x.raw(u, 'ap') % 2) === k.P.soul.t % 2); if (u && u !== k.foe) k.x.add([u], { ap: -k.x.raw(u, 'ap') }); });
ATK.길티컨션스 = always(k => { const v = (k.foe.kills || 0) + 1; if (v % 2 === 0) k.x.add(k.A.filter(u => u !== k.me), { ap: v, hp: v }); else for (const h of k.P.hand) if (h && k.x.hd(h).t === 'U') gainHand(h, { ap: v, hp: v }); });
ATK.랭크제압 = k => { if (k.ap < 1) return; const n = k.n(); if (!['N', undefined].includes(k.x.d(k.foe).rk) && k.HP - n > 0) { k.t = { ap: ['=', 0], dp: ['=', 0], hp: ['=', 1] }; } else k.hit(n); };
ATK.야수매료 = k => {
  if (k.ap < 1) return; const n = k.n(); k.hit(n); if (hc(k.P) >= k.P.hand.length || k.x.kind(k.me) !== '장비' || k.x.kind(k.foe) !== '야수' || k.HP <= n) return;
  k.end = () => { const c = k.foe.card, a = affOf(k, k.me); const lv = k.foe.lv; if (k.x.live(k.foe) && k.x.handTo(k.foe, k.P)) { c.affOv = a; c.costOv = { a: {}, t: lv }; c.lvOv = lv; c.lvPerm = true; k.x.setHandUp(c, 0); } };   // NCS 소울로 이동
};
ATK.미지의검술 = k => { if (k.ap < 1) return; const n = k.n(); k.hit(n); if (win(k, n) && !k.P.hand[0]) k.x.setHand(k.P, 0, { id: ID([, 201052, 201269, 201051, 201054, 201053, 201055][Math.min(k.LV, 7)] || 201056), k: k.x.S.uid++, made: true }); };
// 선물: 무작위가 아니라 (내 필드×3 + 적 필드 빈칸×2 + 2 + 내 지형 + 내 소각장×3 + 턴×2)를 5로 나눈 나머지로 정해짐(원작)
ATK.선물전달 = surv(k => { if (k.safe || k.foe.item) return; const c = P => k.fx.n0[P.i].f, N = k.fx.n0[k.P.i]; /* 방어기술로 늘기 전의 수(원작) */ const id = ID([200133, 200024, 200165, 200022, 200740][(c(k.P) * 3 + (5 - c(k.Q)) * 2 + 2 + N.b + (N.g + (k.P.grave.length > N.g || k.P.hand.filter(Boolean).length < N.h ? 1 : 0)) * 3 + k.x.S.turn * 2) % 5]); if (k.x.S.cards[id]) { k.x.equipNow(k.foe, id); noSyn(k, k.foe, id, null); } });   // 데미지가 들어가기 전에 장착(붉은이슬의 HP 4에서 데미지가 빠짐, 원작)
ATK.대지의왕 = plus1(k => { if (k.me.card.id !== 'U03220') return 0; let a = T(landsOf(k, k.P, '대지') / 3); if (a > 0 && !(k.P.back.length && k.P.back.every(c => k.x.card(c).at === '대지'))) a--; if (a > 0) k.self({ ap: ['+', a], hp: ['+', a] }); return Math.max(0, a); });
ATK.진실규명 = always(k => { if (k.x.blank(k.foe) > k.x.colored(k.foe)) { k.foe.nameOv = '유력용의자'; k.x.status([k.foe], '고독', 3); } });

// ---------- 297~398번 ----------
const fieldNo = (k, P) => P.field.filter(u => u && u !== k.me && u !== k.foe).reduce((n, u) => n + no(u), 0)   /* 싸우는 두 유닛은 필드에서 빠져 있음(원작) */, backNo = (k, P) => P.back.reduce((n, c) => n + (+String(c.id).slice(1)), 0);
ATK.영혼의강화 = k => {
  if (k.ap < 1) return; const G = k.P.grave, L = G.map((c, i) => i).filter(i => k.x.card(G[i]).t !== 'M').reverse();
  if (L.length >= 2) { for (const i of L.slice(0, 2)) G.splice(i, 1); k.x.addT([k.me], { ap: 1, hp: 1 }, 'permanent'); }
  k.hit(k.n(1));
};
ATK.킬어설트 = first((k, u) => { const v = (k.me.kills || 0) + 1; if (u) k.x.add([u], { dp: -v, hp: -v }); });
ATK.리버스어택 = k => {
  if (k.ap < 1) return; const low = s => k.sym(s) === '▼', d = low('dp') ? 2 : 0, L = {};
  for (const s of ['ap', 'dp', 'hp']) { if (low(s)) L[s] = -2; else if (['★', '▲'].includes(k.sym(s))) { const u = k.foe, v = k.x.raw(u, s); u.sym = { ...u.sym, [s]: '' }; u.mods = u.mods.filter(m => m.s !== 'sym:' + s && m.s !== 'symrm:' + s); u.mods.push({ s: 'sym:' + s, sym: '▼', v, until: 'perm' }); } }
  if (Object.keys(L).length) k.x.add([k.foe], L); k.hit(k.base() - (k.DP - d));
};
ATK.소울크로스 = k => { if (k.ap < 1) return; k.hit(k.n()); const u = nx(k, free), b = k.x.blank(k.foe); if (u) wound(k, u, Math.abs(k.x.up(k.foe) - (k.LV - b))); };   // 무소울(유지비)과 유소울의 차이, NCS는 어느 쪽에도 안 셈(원작)
ATK.아이컨택 = k => { if (k.ap < 1 || k.DP >= k.ap) return; const n = k.n(); if (win(k, n)) k.x.status(k.B.filter(u => u !== k.foe && free(u)).slice(0, 2), '아이컨택', 2); k.hit(n); };
ATK.헬파이어 = always(k => k.x.add(k.B.filter(u => u !== k.foe), { ap: -1, hp: -1 }));
ATK.아이스플로우 = k => { if (k.ap < 1) return; if (k.sym('dp') === '★') { const d = -1 - k.x.raw(k.foe, 'dp'); if (d) k.foe.mods.push({ s: 'dp', d, until: 'turn', force: true }); }   /* ★는 남고 수치만 -1(원작) */
  else if (k.sym('dp') === '▲') { unsym(k.foe, 'dp'); k.x.set([k.foe], { dp: -1 }); k.foe.mods.push({ s: 'sym:dp', sym: '★', v: -1, until: 'perm' }); }   /* ▲는 ★로 바뀜(원작) */ k.hit(k.base(0, k.ap + k.DP)); };
ATK.페이탈더스트 = k => { if (k.ap < 1) return; const n = k.n(); if (n < k.HP) { k.t.hp = ['=', 1]; hurt(k, k.B.find(u => u.slot > k.foe.slot), T((k.HP - 1) / 2)); } else k.hit(n); };
ATK.용의맹세 = k => { if (k.ap < 1) return; const b = k.base(); if (!k.me.item && k.lv <= k.LV) give(k, k.me, [200768, 200817, 200818][(NO(k.foe) + k.HP + k.DP + k.AP + k.hp + k.dp + b) % 3]); k.hit(b - k.DP); };
ATK.검은저울 = k => { if (k.ap < 1) return; const n = k.n(); if (k.AP < k.HP) k.x.set([k.foe], { ap: k.HP, hp: k.AP }); k.hit(n); };
ATK.공주의지휘 = k => { if (k.ap < 1) return; const a = attr(k, k.me) !== attr(k, k.foe) ? 2 : 0; if (a) k.self({ ap: ['+', 2] }); k.hit(k.n(a)); };
ATK.세력의지도자 = k => { if (k.ap < 1) return; const a = k.P.back.length % 2 === k.x.turn % 10 % 2 ? 2 : 0; if (a) k.self({ ap: ['+', 2], hp: ['+', 2] }); k.hit(k.n(a)); };
ATK.군주의위엄 = always(k => { const u = k.A.find(u => u.slot > k.me.slot && attr(k, u) === '빛'); if (u) k.x.status([u], '중급스트랭스', 2); });
const SWORDS = [21, 33, 115, 171, 207, 284, 468, 498, 545, 552, 569, 673, 659, 738, 768, 820, 871, 899, 1048, 1095, 1323, 1339, 1347, 1357, 1437];
ATK.일곱검의주인 = always(k => { const i = (backNo(k, k.P) + backNo(k, k.Q) + NO(k.foe)) % 25; k.x.afterAttack(() => { if (!k.x.live(k.me)) return; const id = ID(200000 + SWORDS[i]), S3 = ['ap', 'dp', 'hp'], m = {};
  if (k.me.item) { const v = S3.map(s => k.x.raw(k.me, s)); k.x.breakItem(k.me);   // 바꿔 낄 때 예전 아이템의 능력치는 그 턴 동안 남음(원작)
    const set = (k.x.S.effects[id] || []).filter(r => r[0] === 'passive' && !r[1]).map(r => String(r[4])).join(';');
    S3.forEach((s, j) => { const d = v[j] - k.x.raw(k.me, s); if (d && !new RegExp(s + '=[★1-9]').test(set)) m[s] = d; }); }
  give(k, k.me, 200000 + SWORDS[i]); if (Object.keys(m).length) k.x.add([k.me], m); }); });
ATK.오픈스테이지 = k => {
  if (k.ap < 1 || k.DP >= k.ap) return; const n = k.n(); k.hit(n); if (!win(k, n) || room(k, k.P) < 1) return;
  const G = k.P.grave, L = G.map((c, i) => i).filter(i => k.x.card(G[i]).t === 'U' && k.x.card(G[i]).aff === '조커').reverse(); if (L.length < 2) return; for (const i of L.slice(0, 2)) G.splice(i, 1);
  const s = k.Q.hand.filter(h => h && k.x.hd(h).t === 'U').length + fieldNo(k, k.P) + fieldNo(k, k.Q) + backNo(k, k.Q);
  put(k, [104710, 106252, 105335, 105688, 106085][s % 5]);
};
ATK.강한방어이용 = k => { if (k.ap < 1) return; k.x.set([k.foe], { dp: 0 }); k.hit(k.base(0, k.ap + k.DP)); };
ATK.하울링 = always(k => { const f = c => k.x.kind(c) === '야수'; k.x.add(k.A.filter(u => u !== k.me && f(u)), { ap: 1, hp: 1 }); for (const h of k.P.hand) if (h && k.x.hd(h).t === 'U' && [...(k.x.hd(h).eq || [])].sort().join() === '야수') gainHand(h, { ap: 1, hp: 1 }); });
ATK.인피닛슬래시 = k => { if (k.ap < 1) return; k.self({ ap: ['-', 1] }); const a = k.ap * 2 - 2, n = a > 0 ? k.n(0, a) : 0; if (a > 0) k.hit(n); if (n >= k.HP) { const u = k.B.find(u => u.slot > k.foe.slot); if (u) k.x.dmg([u], 3, 'DP→HP'); } };
// ---------- 12-25 저녁 대조 ----------
ATK.공격흡수 = k => { if (k.AP > 1 && (k.foe.base?.ap ?? 0) + (k.foe.mods || []).reduce((n, m) => n + (m.s === 'ap' && m.until === 'perm' ? m.d || 0 : 0), 0) > 1) k.x.addT([k.foe], { ap: -1 }, 'permanent'); let a = k.ap; if (k.lv > k.LV) { k.x.addT([k.me], { ap: 1 }, 'permanent'); a++; } if (a > 0) k.hit(k.n(k.o.mul === 0 ? 0 : a - k.ap)); };
// 웨폰세일: 상대가 아이템을 끼고 있으면 파괴, 아니면 살아남은 상대와 아이템 없는 첫 핸드 유닛에게 모조단검(-3/-3)
ATK.웨폰세일 = k => {
  if (k.ap < 1) return; const n = k.n(); k.hit(n); if (win(k, n)) return; if (k.foe.item) { k.t.hp = ['=', 0]; return; }
  const plus = { ap: -1, dp: -1 }; k.x.equip(k.foe, 'I00740', { plus }); const h = k.Q.hand.find(h => h && k.x.hd(h).t === 'U' && !h.gear); if (h) { h.gear = 'I00740'; h.gearPlus = plus; }
};
// 칠색음: 새 속성은 상대 카드 번호로 정해짐(번호를 7로 나눈 나머지)
ATK.칠색음 = always(k => { const at = ['암흑', '불', '물', '숲', '금속', '대지', '빛'][no(k.foe) % 7]; k.me.atOv = at; const i = k.Q.hand.findIndex(h => h && k.x.hd(h).at === at); if (i >= 0) { k.Q.grave.push(k.Q.hand[i]); k.Q.hand[i] = null; } });
// 성지화: 한 번 공격에 한 단계씩(오로라 → 투구 → 비상)
ATK.성지화 = always(k => {
  const E = k.P.ench[1], S = k.x.S, made = id => ({ id, k: S.uid++, made: true });
  if (!E.some(e => e.card.id === 'E00301')) { const d = S.cards.E00301; E.push({ card: made('E00301'), owner: k.x.placer ?? k.P.i, keep: +d.keep || 1, up: 0, placedTurn: S.turn, ok: true, open: false }); return; }
  if (!k.me.item) return void give(k, k.me, 201325);
  if (k.me.item.id !== 'I01325' || room(k, k.P) < 1) return;
  k.x.putAt(k.P, k.me.slot + 1, 'M02183'); if (!k.P.hand.some(c => c?.id === 'M02183') && k.P.hand.includes(null)) k.x.addHand(k.P, made('M02183'));
});
ATK.일곱개의탄창 = k => {
  if (k.ap < 1) return; const s = k.me.st?.find(s => s.name === '세븐즈소울'), v = s ? Math.min(7, s.left === Infinity ? 7 : s.left + 1) : 0, n = k.n(v);
  if (win(k, n)) k.x.status([k.me], '세븐즈소울', s ? v + 2 : 3); k.hit(n);
};

// ---------- 399~584번 ----------
const later = (k, u, name, t) => { u.st = (u.st || []).filter(s => s.name.replace(/^(하급|중급|상급)/, '') !== name.replace(/^(하급|중급|상급)/, '')); if (u.st.length >= 3) u.st.shift(); u.st.push({ name, left: t, src: null, eid: null, n: 0, total: t }); };   // 거는 턴에는 발동 안 함
const half = n => T((n + 1) / 2), colorUp = (k, u) => { const at = attr(k, u), a = k.x.colorsRaw(u); if (u.lv >= 10 || !at || at === '무') return; a[at] = (a[at] || 0) + 1; u.lv++; u.soulOv = { a, t: u.lv }; u.card.costOv = { a: { ...a }, t: u.lv }; u.card.lvOv = u.lv; u.card.lvPerm = true; };
const unsym = (u, s) => u.mods.push({ s: 'symrm:' + s, syms: ['★', '▲', '▼'], until: 'perm' });   // 원래 기호를 지움(지우지 않으면 새 기호가 안 붙음)
const swordless = (k, u) => { for (const s of ['ap', 'dp', 'hp']) if (['★', '▲'].includes(k.x.symOf(u, s))) { unsym(u, s); k.x.symbol([u], s + '=▼'); } };
const landCount = (P, ...ids) => P.back.filter(c => ids.includes(c.id)).length;
ATK.어둠의계승 = onWin(k => {
  if (k.LV % 2 === 0) { const v = Math.min(4, (k.me.kills || 0) + 2); k.self({ ap: ['+', v], hp: ['+', v] }); k.x.grantOwn([k.me], '어둠의부름'); k.me.darkSkip = true; return; }
  const h = k.P.hand[0]; if (!h) return; if (h.id === 'U06367') gainHand(h, { ap: 1, hp: 1 }); else k.P.hand[0] = { id: 'U06367', k: k.x.S.uid++, made: true };
});
ATK.매혹의화염 = onWin(k => {
  if (k.x.attacking()) { const u = k.B.find(u => u !== k.foe && free(u) && u.lv < k.x.blank(k.me)); if (u) morph(k, u, 'U00658'); return; }
  if (room(k, k.P)) k.x.putAt(k.P, k.P.field.filter(Boolean).length, k.P.grave.filter(c => c.id === 'M03372' || c.id === 'M01599').length < 2 ? 'M01277' : 'M01599');
});
ATK.자연의분노 = k => {
  if (k.ap < 1 || k.DP >= k.ap) return; k.hit(k.n()); const L = k.P.back.find(c => c.id === 'L00088'); if (L) k.x.setLand(L, 'L00018');
  put(k, L ? [, 101236, 105879, 105221, 100945, 100140, 104857, 100439][Math.min(k.LV, 8)] || 0 : 101236);
};
ATK.사형선고 = k => { if (k.ap < 1) return; const n = k.n(); k.x.grant([k.foe], '일반공격'); if (n < k.HP) k.t.hp = ['=', 1]; else k.hit(n); };
ATK.아티팩트 = onWin(k => { const i = NO(k.me) - 7187; if (!k.me.item && i >= 0 && i < 7) give(k, k.me, 201509 + i); });
ATK.제피엘의파편 = onWin(k => { if (k.P.hand[0]) return; const v = fieldNo(k, k.Q) + fieldNo(k, k.P) + hc(k.P) + backNo(k, k.Q); k.x.setHand(k.P, 0, { id: ID([100002, 100217, 101199, 101916, 105890, 107210, 302694, 103689, 105215][v % 9]), k: k.x.S.uid++, made: true }); });
ATK.기간틱브뤼즈 = k => { if (k.ap < 1) return; k.hit(k.n()); if (k.ap < k.HP + k.DP) k.x.status([k.foe], '추락', 2), k.x.status([k.foe], '봉인', 2); };
ATK.솔라디비니티 = always(k => k.x.status([k.foe], '태양광휘', 2));
ATK.파이어블러드 = k => { if (k.ap < 1) return; const n = k.n(); if (k.ap > k.DP) k.x.add([k.foe], { dp: -1, hp: -1 }); if (!k.safe) k.self({ hp: ['+', T((n + 1) / 2)] }); k.hit(n); };
ATK.마법화살 = onWin(k => { const u = k.A.find(u => u !== k.me && u.acted && u.lv <= k.lv); if (u) k.x.toBack([u]); for (const e of k.B) if (e !== k.foe) { const d = k.x.raw(e, 'dp'); if (d >= 0) k.x.add([e], { dp: d > 0 ? -2 : -1 }); } });
ATK.퍼니쉬먼트 = k => { if (k.ap < 1) return; let a = 0; const c = k.foe.kills || 0; if (c >= 3) { const i = k.Q.hand.findIndex(Boolean); if (i >= 0) k.Q.hand[i] = { id: 'M00191', k: k.x.S.uid++, made: true }; } else a = c + 1; k.hit(k.n(a)); };
ATK.알파게놈 = always(k => { const u = k.A.find(u => u !== k.me && attr(k, u) === '불'); if (u && !k.x.has(u, '돌연변이')) later(k, u, '돌연변이', 2); k.self({ ap: ['+', 1], hp: ['+', 1] }); });
ATK.화무 = always(k => { const L = k.A.filter(u => u !== k.me); if (L.length) { k.x.add(L, { ap: 1 }); k.self({ hp: ['+', L.length] }); } });
ATK.레이트섬머 = onWin(k => { const u = nx(k); if (u) later(k, u, '중급열사', 2); });
ATK.악마의힘 = k => { if (k.ap < 1) return; k.fx.dpWas = Math.min(k.DP, 0); const b = k.base(); for (const u of [k.foe, ...k.B.filter(u => u !== k.foe)].slice(0, 2)) { swordless(k, u); k.x.set([u], { dp: -3 }); } k.hit(b); };
ATK.U07662 = plus(k => k.x.st(k.me, 'dp'));   // 놀깃발병의 돌진공격: 자료에 효과가 빠져 있었음
ATK.미스틱더스트 = always(k => {
  const i = k.P.grave.findLastIndex(c => k.x.card(c).t === 'I' && k.x.card(c).at === '숲');
  if (i >= 0 && !k.me.item) { const [c] = k.P.grave.splice(i, 1); k.x.equip(k.me, c.id); return; }
  k.self({ ap: ['+', 1], hp: ['+', 1] }); const u = mate(k, free); if (u) k.x.add([u], { ap: 2, hp: 2 });
});
// 공격받은 유닛은 DP가 두 번 깎임(원작)
ATK.태양의일격 = k => { if (k.ap < 1) return; const d = ['★', '▲'].includes(k.sym('dp')) ? 0 : 1; if (d) { k.x.add([k.foe], { dp: -1 }); if (k.alive(k.n() + 1)) k.t.dp = ['-', 1]; } k.x.add(k.B.filter(u => u !== k.foe), { dp: -1 }); for (const h of k.Q.hand) if (h && k.x.hd(h).t === 'U') gainHand(h, { dp: -1 }); k.hit(k.n() + d); };
ATK.야생의해방 = always(k => { const u = k.B.filter(u => u !== k.foe).at(-1) || k.foe; if (u) k.x.status([u], '와일드니스', Infinity); });
ATK.랜덤어택 = k => { if (k.ap < 1) return; k.hit(k.n()); const q = k.fx.n0[k.Q.i], p = k.fx.n0[k.P.i], v = q.f + q.b + p.h + p.g + fieldNo(k, k.P) + fieldNo(k, k.Q); const e = ['장비', '마법', '야수'][v % 3]; k.me.eqOv = [e]; if (k.x.kind(k.foe) === e) { k.x.status([k.foe], '스턴', 2); k.x.S.oblit = k.foe; } };   // 자신의 능력도 그것으로 바뀜
ATK.대지의신념 = onWin(k => {
  const H = k.Q.hand; if (H.filter(c => c?.id === 'L00025').length < 2) { const i = H.findIndex(c => c && c.id !== 'L00025'); if (i >= 0) { k.Q.grave.push(H[i]); H[i] = { id: 'L00025', k: k.x.S.uid++, made: true }; } }
  const a = H.filter(c => c && k.x.card(c).t === 'L').length + 1; k.self({ ap: ['+', a], hp: ['+', a] });
});
ATK.전투경험 = onWin(k => colorUp(k, k.me));
ATK.마그마플레어 = k => { if (k.ap < 1) return; const n = k.n(); if (n > 0) { k.t.dp = ['-', 2]; k.hit(n + 2); } };   // 추가 2도 한꺼번에 들어가는 데미지(원작)
ATK.용술사의권능 = k => { const u = nx(k, free), had = new Set(k.Q.field); if (u) u.acted = true; if (!u) k.fx.last = () => { const v = k.Q.field.find(v => v && v.kind === 'U' && !had.has(v)); if (v) v.acted = true; }; k.hit(k.ap + Math.max(0, (k.fx.bonus || 0) + (k.fx.cut || 0)) - k.DP); };   // 데미지 감소를 모두 무시. 방어기술로 막 나온 유닛도 행동불능(원작)
ATK.본질의힘 = k => { const d = Math.abs(k.DP); k.x.grant([k.foe], '일반공격'); k.hit(k.n() + d); k.fx.noCounter = true; };
ATK.켄드드레인 = k => { if (k.ap < 1) return; const a = [...k.P.hand, ...k.Q.hand].filter(c => c && k.x.card(c).t === 'L').length; k.self({ ap: ['+', a], hp: ['+', a] }); k.hit(k.n(0, k.x.raw(k.me, 'ap'))); };
ATK.U08312 = k => { if (k.ap >= 4) {   /* 감전·낙뢰는 바로 발동 */ const u = k.A.find(u => u.slot > k.me.slot && free(u)), e = k.B.at(-1); if (u) k.x.status([u], '낙뢰', 1); if (e === k.foe) { k.x.statusQuiet(e, '감전', 0); k.x.grant([e], '일반공격'); } else if (e) k.x.bestow([e], '감전', 1, null);   /* 맞고 있는 상대에게 걸린 감전은 그 자리에서 발동하지 않음(원작) */ } if (k.ap > 0) k.hit(k.n()); };
ATK.U08380 = k => { const g = u => RAR[u.card.id] ?? '', a = k.A.filter(u => g(u) !== g(k.me)).length;   // 등급이 다른 유닛 수
  k.self({ ap: ['+', a] }); k.hit(k.n(a)); };
ATK.U08391 = k => { const n = k.n(); k.self({ ap: ['+', 1], dp: ['=', 3] }); k.hit(n); };
ATK.U08470 = k => { if (k.ap < 1) return; const a = half(k.Q.grave.filter(c => k.x.card(c).t === 'M').length); if (a > 0) k.self({ ap: ['+', a] }); k.hit(k.n(0, k.x.raw(k.me, 'ap'))); };
ATK.U03599 = k => { if (k.ap < 1) return; const n = k.n(); if (!k.me.item) { const i = (NO(k.me) + NO(k.foe) + 200000 + k.P.field.filter(Boolean).length) % 3; give(k, k.me, 200943 + i); k.x.afterAttack(() => { if (k.x.live(k.me) && k.me.item) k.x.add([k.me], { [['ap', 'dp', 'hp'][i]]: -1 }); });   /* 저절로 끼는 것은 그 턴에 상성이 없음(원작) */ } k.hit(n); };   // 정령은 정해진 식
ATK.거인제압 = k => { if (k.ap < 1) return; const n = k.n(), big = k.HP + k.DP >= k.LV + 5; if (big) { if (k.AP > 0) k.t.ap = ['=', 0]; if (k.DP > 0) k.t.dp = ['=', 0]; } if (big && n < k.HP) k.t.hp = ['=', 1]; else k.hit(n); };
// ---------- 12-25 밤: 원작 코드를 한 번 더 읽고 맞춘 유닛 기술 ----------
ATK.마법숙련 = k => { if (k.ap > 0) k.hit(k.n(k.x.eq(k.foe, '마법') ? 2 : 0)); };
ATK.U08346 = k => { if (k.ap < 1) return; const n = k.n(), m = k.x.eq(k.foe, '마법'); if (m) { if (k.AP > 0) k.t.ap = ['=', 0]; if (k.DP > 0) k.t.dp = ['=', 0]; } if (m && n < k.HP) k.t.hp = ['=', 1]; else k.hit(n); };
ATK.포인트배리어 = k => { if (k.ap > 0) return void k.hit(k.n()); k.x.grant([k.foe], '일반공격', 'permanent'); k.x.addT([k.foe], { ap: -3, hp: -3 }, 'permanent'); };
ATK.칠흑의저주 = k => { if (k.ap < 1) return; k.x.addT([k.foe], { ap: -2, dp: -2 }, 'permanent'); k.hit(k.n()); };   // 데미지는 깎기 전 DP로
ATK.U06706 = k => {   // 초콜릿: 최고 레벨 유닛. 그 유닛이 이번 공격으로 파괴되면 나머지 중 최고 레벨
  if (k.ap < 1) return; const n = k.n(), L = [...k.B.filter(u => u !== k.foe && free(u)), k.foe], top = L => L.reduce((m, u) => !m || u.lv > m.lv || u === k.foe && u.lv === m.lv ? u : m, null); let u = top(L);
  if (k.HP <= n) { const M = L.filter(v => v !== k.foe), l = Math.max(0, ...M.map(v => v.lv)); u = M.find(v => v.lv === l); }
  if (u && !u.item) { give(k, u, 200655); const m0 = new Set(u.mods);   // 방어기술이 올린 AP는 초콜릿(AP 0) 위에 더해짐(원작)
    (k.fx.tail ||= []).push(() => { if (!k.x.live(u) || u.item?.id !== 'I00655') return; const d = u.mods.reduce((a, m) => a + (!m0.has(m) && m.s === 'ap' && m.d > 0 && !m.late ? m.d : 0), 0); if (d && k.x.raw(u, 'ap') < d) k.x.add([u], { ap: d }); }); }
  k.hit(n); };
ATK.U06717 = k => {
  if (k.ap < 1) return; const n = k.n(), s = k.foe.st?.find(s => s.name === '상급빙결');
  if (s) s.left += 1; else k.x.status([k.foe], '중급빙결', 2); k.hit(n); };
ATK.U07708 = k => {
  if (k.ap < 1) return; const n = k.n();
  if (n > 0 && win(k, n)) { const u = k.A.find(u => free(u) && u !== k.me); if (u && !k.x.has(u, '중급강화')) { k.x.symOp([u], 'remove_symbol', 'symbol=▼,★', 'permanent'); k.x.status([u], '중급강화', 2); } }
  k.hit(n); };
ATK.U08340 = k => {   // 암흑/금속: 피닉스스톰이 있으면 버리고 데미지, 없고 상대가 살아남으면 데미지 대신 2/1/2
  if (k.ap < 1) return; const n = k.n(), i = k.Q.hand.findIndex(c => c && k.x.card(c).n === '피닉스스톰');
  if (i >= 0) { k.Q.grave.push(k.Q.hand[i]); k.Q.hand[i] = null; } else if (n < k.HP) { Object.assign(k.t, { ap: ['=', 2], dp: ['=', 1], hp: ['=', 2] }); return; }
  k.hit(n); };
ATK.U08507 = k => { const c = k.me.coin?.ap, n = k.x.coinN ? k.x.coinN(k.me, 'ap') : c?.n || 0, h = c?.op === '-' && handU(k, k.Q); if (h) { h.hup = (h.hup || 0) + n; const d = k.x.hd(h), lv = Math.min(10, (h.lvOv ?? d.lv) + n), q = h.costOv || d.cost || { a: {} }; h.costOv = { a: { ...q.a }, t: lv }; h.lvOv = lv; h.lvPerm = true; } if (k.ap > 0) k.hit(k.n()); };
ATK.U08547 = k => { const u = mate(k); if (u) { k.x.add([u], { dp: 2 }); k.x.grant([u], '돌진공격'); if (u.gsk) u.gsk.add = true; } k.hit(k.n()); };   // 추가부여: 방어기술은 그대로
ATK.U08563 = k => { const w = k.B.find(u => u.item?.id === 'I01729'); if (w) k.x.set([w], { hp: 0 }); else { const u = k.B.find(bare); if (u) k.x.afterAttack(() => { if (!k.x.live(u)) return; const a = k.x.raw(u, 'ap'), h = k.x.raw(u, 'hp'); k.x.equip(u, 'I01729'); k.x.afterAttack(() => { if (!k.x.live(u)) return; for (const [s, v] of [['ap', a], ['hp', h]]) { const d = v - k.x.raw(u, s); if (d) u.mods.push({ s, d, force: true, until: 'turn', src: 'I01729' }); } }); }); } k.hit(k.n()); };
ATK.U08566 = always(k => { for (let i = Math.min(k.P.soul.t + 1, room(k, k.P)); i > 0; i--) put(k, 301005); });
ATK.U08599 = always(k => { k.P.nextSoul.t = half(k.LV); });
ATK.U08623 = k => {
  const w = k.A.find(u => u.card.id === 'U00162'), v = landCount(k.P, 'L00290', 'L00283') + 1;
  if (w) { if (!w.item) k.x.equip(w, 'I00758'); } else { const u = room(k, k.P) ? k.x.putAt(k.P, k.P.field.filter(Boolean).length, 'U00162') : null; if (u) { u.base = { ...u.base, ap: v, hp: v }; u.lv = Math.min(10, v); u.soulOv = { a: { 대지: u.lv }, t: u.lv }; u.upd = -(k.x.d(u).up || 0); } }
  k.hit(k.n());
};
ATK.U08640 = k => {
  let a = 0; if (!k.x.attacking()) { const u = nx(k, free); if (u) k.x.set([u], { ap: half(k.x.raw(u, 'ap')) }); }
  else { const v = k.AP - 2, up = ['★', '▲'].includes(k.sym('ap')); if (up) unsym(k.foe, 'ap'); k.x.symOp([k.foe], 'set_symbol', up ? 'ap=▼' + k.AP : 'ap=▼2');   /* ▲·★였던 AP는 숫자는 그대로 ▼만 됨(원작) */
    if (v > 0) a = half(v); }
  k.hit(k.n(a));
};
ATK.U08642 = k => { if (k.HP + k.DP + k.AP >= 18) k.x.set([k.foe], { ap: half(k.AP), dp: half(k.DP), hp: half(k.HP) }); k.hit(k.n()); };

// ---------- 앞쪽 번호 중 남은 것 ----------
ATK.스컬라이징 = onWin(k => put(k, 100005));
ATK.스톤드로잉 = onWin(k => put(k, 300032));
ATK.네추럴힐링 = k => { if (k.ap < 1) return; k.x.add(k.A.filter(u => u !== k.me), { hp: 1 }); for (const h of k.P.hand) if (h && k.x.hd(h).t === 'U') gainHand(h, { hp: 1 }); if (k.DP < k.ap) k.hit(k.n()); };
ATK.모랄라이징 = k => { if (k.ap > 1) { k.self({ ap: ['-', 2] }); k.x.addT(k.A.filter(u => u !== k.me), { ap: 1 }, 'permanent'); } if (k.ap > 0 && k.DP < k.ap) k.hit(k.n()); };
ATK.희생공격 = k => { if (k.ap < 1) return; const u = mate(k), v = k.hp - 1; if (u) { k.x.add([u], { ap: v, hp: v }); k.self({ hp: ['=', 1] }); } if (k.DP < k.ap) k.hit(k.n()); };

// ---------- 방어기술: 데미지 셈 앞(DEF) · 데미지가 정해진 뒤 들어가기 직전(MID) ----------
// 여기서 k.me = 공격 유닛, k.foe = 방어(이 기술의 주인), k.P/k.A = 공격 쪽, k.Q/k.B = 방어 쪽. k.dead = 이번 데미지로 파괴됨, k.lost = 잃을 HP
export const MID = {};
const permOf = (u, s) => (u.base?.[s] ?? 0) + (u.mods || []).reduce((n, m) => n + (m.s === s && m.until === 'perm' ? m.d || 0 : 0), 0);
// 생명흡수(원작, 2027-01-01 사용자 확정): 자신 HP+1은 공격기술 계산 앞, 상대 HP-1은 계산 뒤. 상대의 HP(상태로 오른 몫은 빼고)가 1 이하면 안 줄어듦
DEF.생명흡수 = k => { if (k.lv < k.LV) k.x.addT([k.foe], { hp: 1 }, 'permanent'); };
MID.생명흡수 = k => { if (permOf(k.me, 'hp') - (k.me.dmg || 0) > 1) k.x.drain(k.me, 'hp'); if (k.lv < k.LV && k.fx.res?.t.hp?.[0] === '=') k.fx.res.t.hp = ['=', k.fx.res.t.hp[1] - 1]; };   // 공격기술이 HP를 숫자로 정하면 그 숫자가 됨(영구 +1은 다음 턴부터 보임)
// 데미지 직전에 늘어나는 내 능력치: 공격기술이 그 능력치를 어떤 값으로 '정하는' 중이면 그 값에 더함(원작)
const onTop = (k, m) => { k.fx.top = true; if (k.fx.taunt) m = { ...m, ap: 0 }; const t = k.fx.res?.t, add = {}; for (const s in m) if (t?.[s]?.[0] === '=') t[s] = ['=', t[s][1] + m[s]]; else add[s] = m[s]; if (Object.keys(add).length) k.x.add([k.foe], add); };
const own = k => k.B.filter(u => u !== k.foe), die = f => Object.assign(k => { if (k.dead) f(k); }, { die: true });
const equipAs = (k, u, id, d) => k.x.afterAttack(() => { if (!k.x.live(u)) return; const S = ['ap', 'dp', 'hp'], a = S.map(s => k.x.raw(u, s)); k.x.equip(u, id); const m = {}; S.forEach((s, i) => { const v = a[i] + d[i] - k.x.raw(u, s); if (v) m[s] = v; }); for (const q in m) if (m[q] < 0 && ['▲', '★'].includes(k.x.symOf(u, q))) { u.mods.push({ s: q, d: m[q], until: 'turn', force: true }); delete m[q]; } if (Object.keys(m).length) k.x.add([u], m); });   // ▲·★ 수치도 낮춤(원작)
const born = (k, n, end) => put(k, n, end ? k.Q.field.filter(Boolean).length : k.foe.slot + 1, k.Q);
const COLORS = ['암흑', '불', '물', '숲', '금속', '대지', '빛'];
MID.솔리스톨 = die(k => { k.Q.nextSoul.t += k.LV; for (const [a, n] of Object.entries(k.x.colors(k.foe))) k.Q.nextSoul.a[a] = (k.Q.nextSoul.a[a] || 0) + n; });
MID.서먼데스애쉬 = die(k => born(k, 100218)); MID.서먼빅버드 = die(k => born(k, 100077));
MID.블러드퓨리 = k => { if (k.safe) return; const u = k.B.find(u => u.slot > k.foe.slot && k.x.raw(u, 'hp') > 0); if (u && k.lost > 0) k.x.add([u], { ap: k.lost }); };
MID.무지개솔변환 = k => { for (const a of COLORS) k.Q.nextSoul.a[a] = (k.Q.nextSoul.a[a] || 0) + 1; };
MID.에코카피 = die(k => { if (room(k, k.Q) < 1) return; const h = handU(k, k.P, h => (h.lvOv ?? k.x.hd(h).lv) <= k.LV && h.id !== 'U00944'); if (h) k.x.putAt(k.Q, k.foe.slot + 1, { ...h, k: k.x.S.uid++, made: true }); });
MID.네이밍디펜스 = k => { k.after = { dp: k.x.len(k.me) }; };
MID.체인징밸류 = die(k => { const H = k.P.hand, i = H.findIndex(h => h && k.x.card(h).t === 'M'); if (i < 0) return; const lv = H[i].lvOv ?? k.x.hd(H[i]).lv; k.P.grave.push(H[i]); H[i] = { id: ID([200454, 200399, 200400, 200401, 200416][lv] || 200564), k: k.x.S.uid++, made: true }; });
DEF.더블디펜스 = k => { if (k.B.length < 2) return; k.o.div = 2; const u = own(k)[0]; if (u) wound(k, u, T(k.ap / 2)); };
MID.저승길안내 = die(k => { const H = k.P.hand; H.forEach((h, i) => { if (!h || k.x.hd(h).t !== 'U' || (h.lvOv ?? k.x.hd(h).lv) > 3 || (h.lvOv ?? k.x.hd(h).lv) < 1) return; k.P.grave.push(h); H[i] = { id: 'U01379', k: k.x.S.uid++, made: true, costOv: { a: {}, t: k.x.card({ id: 'U01379' }).lv || 1 } }; }); });
MID.상황예측 = die(k => { for (const u of k.A) if (u !== k.me && free(u) && k.x.raw(u, 'dp') === heads(k.foe)) u.acted = true; });
MID.비파연주 = die(k => { const u = k.A.find(u => bare(u) && free(u) && u.lv >= 5); if (u && u === k.me) equipAs(k, u, 'I00978', [0, 0, 0]); else give(k, u, 200978); });   // 공격한 유닛은 그 턴 능력치가 그대로(원작)
for (const n of ['장비', '마법', '야수']) DEF[(n === '마법' ? '주문' : n) + '압도'] = k => { if (k.x.eq(k.me, n)) k.fx.bonus -= 2; };
DEF.기선제압 = k => { const g = k.foe.gsk; if (g?.fresh != null && g.fresh === (k.x.S.fightNo ?? k.x.S.turn)) return;   // 이번 방어에서 막 받은 기술은 다음 전투부터(원작)
  if (k.LV >= k.lv) k.fx.bonus -= 1; };
DEF.U07161 = k => { const a = k.me.affOv ?? k.x.d(k.me).aff; if (a && a !== '없음') k.fx.bonus -= a === '크룩스교국' ? 2 : 1; };   // 카드 글엔 없지만 원작엔 있는 방어기술
for (let n = 8387; n <= 8393; n++) DEF['U0' + n] = k => { k.x.make(['순수한어둠', '원죄의화염', '대양의시초', '태초의기운', '미지원소발견', '최초의풍화', '창조의빛'][n - 8387], 'empty', 1, true, k.x.S.players.indexOf(k.Q)); k.x.grant([k.foe], '기선제압', 'permanent'); if (k.foe.gsk) { k.foe.gsk.add = true; k.foe.gsk.fresh = k.x.S.fightNo ?? k.x.S.turn; } };   // 힘의원천: 바뀐 기술은 다음 전투부터
DEF.코인디펜스 = k => { k.fx.bonus -= heads(k.foe); };
MID.웨폰그라비티 = die(k => { for (const u of k.A) k.x.add([u], { ap: -u.lv, hp: -u.lv }); });
MID.증오확산 = k => { const t = k.A.find(u => u !== k.me && free(u)); k.x.add([k.me, t].filter(Boolean), { ap: -1, dp: -1, hp: -1 }); };   // 공격한 유닛 + 앞에서부터 행동 가능한 첫 유닛(원작·카드 글)
MID.눈덩이제작 = die(k => { if (['U06564', 'U07184'].includes(k.foe.card.id)) return; for (let n = Math.min(k.x.handEmpty(k.Q), room(k, k.Q)); n > 0; n--) born(k, 301005, true); });
ATK.U07184 = ATK.U06564 = k => { if (k.ap < 1) return; const n = k.n(); if (!k.P.hand[0]) k.P.hand[0] = { id: 'M01005', k: k.x.S.uid++, made: true }; k.hit(n); };   // 핸드 첫 칸이 비었을 때만
DEF.일곱개의총신 = k => { const s = k.foe.st?.find(s => s.name === '세븐즈소울'); if (s) k.fx.bonus -= half(Math.min(7, s.left === Infinity ? 7 : s.left + 1)); };
MID.데스메모리 = k => later(k, k.me, '데스', 1);   // 공격한 유닛 하나에게만, 1턴(원작)
ATK.함정발동 = onWin(k => { const u = k.B.find(u => u !== k.foe && free(u)); if (u) k.x.set([u], { hp: 1 }); });   // 앞에서부터 행동 가능한 첫 유닛(원작 0x4dc985)
DEF.켄드헬스다운 = k => { if (k.HP > 1) { k.x.addT([k.foe], { hp: -1 }, 'permanent'); } k.x.add([k.me], { hp: -1 }); };   // 데미지보다 먼저(원작 0x4d5a7a). 공격기술의 '살아남았나·쓰러뜨렸나' 셈은 줄기 전 HP로
ATK.애시드브레스 = k => { if (k.ap < 1) return; const n = k.n(); k.hit(n); if (n < k.HP || k.safe) return; const d = k.DP; if (d) k.x.add(k.B.filter(u => u !== k.foe), { ap: -d, dp: -d, hp: -d }); };   // 파괴될 유닛의 파괴시 효과(소환 등)보다 먼저
DEF.짝수저주 = k => { if (k.ap % 2) return; k.o.mul = 0; k.dp0 = Math.max(0, k.DP); };   // 기본 데미지만 0, 추가 데미지는 받음(원작 0x4d3b43)
// 아래 둘은 공격 쪽 기술의 결과와 합쳐짐: 상대가 내 AP를 0으로 만들어도 그 위에 적용(원작 0x4c266e, 0x4cfc96)
MID.쏜즈소울 = k => { if (k.x.raw(k.foe, 'ap') > 4) return; if (k.fx.res) delete k.fx.res.t.ap; k.x.set([k.foe], { ap: 8 }); if (!k.x.symOf(k.foe, 'ap')) k.x.symbol([k.foe], 'ap=★'); };
MID.소녀의장난감 = die(k => { const u = own(k)[0]; if (u && bare(u)) equipAs(k, u, 'I01400', String(k.x.d(u).sk).includes('소녀의장난감') ? [0, 0, 0] : [1, 0, 2]); });
MID.학살의춤 = die(k => {
  if (k.foe.card.id !== 'U08149') return; const i = k.Q.hand.findIndex(Boolean); if (i < 0) return; k.Q.grave.push(k.Q.hand[i]); k.Q.hand[i] = null;
  k.x.set([k.me], { hp: 0 }); const u = mate(k); if (u) k.x.set([u], { hp: 0 });
  for (let n = 0; n < 2; n++) { const j = k.P.hand.findIndex(h => h && k.x.hd(h).t === 'U'); if (j < 0) break; k.P.grave.push(k.P.hand[j]); k.P.hand[j] = null; }
});
DEF.영혼탐식 = k => {
  const i = k.P.hand.findIndex(Boolean); if (i >= 0) { k.P.grave.push(k.P.hand[i]); k.P.hand[i] = null; }
  const j = k.P.grave.findLastIndex(c => k.x.card(c).t === 'U'); if (j >= 0 && room(k, k.Q)) { const [c] = k.P.grave.splice(j, 1); k.x.putAt(k.Q, k.foe.slot + 1, c); }
  k.foe.noDef = true;
};
DEF.집행 = k => {
  if (!k.x.has(k.me, '영혼각인')) return; const u = k.me;
  if (k.ap >= k.dp && k.ap >= k.hp) k.x.addT([u], { ap: -3 }, 'permanent'); else if (k.dp > k.ap && k.dp >= k.hp) k.x.addT([u], { dp: -3 }, 'permanent');
  const v = Math.min(3, k.hp - 1); if (v > 0) k.x.addT([u], { hp: -v }, 'permanent');
};
MID.U08314 = k => { if (k.me.st?.[0]?.name === '영혼각인') k.x.set([k.me], { hp: 0 }); };
MID.U08387 = k => { const i = COLORS.indexOf(attr(k, k.foe)); if (i >= 0) born(k, 303750 + i, true); };
MID.수호희생 = die(k => {
  const v = k.B.reduce((n, u) => n + k.x.raw(u, 'dp'), 0); k.x.add(own(k), { ap: v, hp: v });
  if (k.B.length < k.A.length) { const i = k.P.hand.findIndex(Boolean); if (i >= 0) { k.P.grave.push(k.P.hand[i]); k.P.hand[i] = null; } }
});
MID.풍요로운대지 = die(k => { if (room(k, k.Q)) k.x.putAt(k.Q, k.Q.field.filter(Boolean).length, 'M00055'); });
DEF.절대의지배자 = k => { if (k.lv >= k.LV) return; for (const [s, v] of [['ap', k.ap], ['dp', k.dp]]) if (half(v) !== v) k.me.mods.push({ s, d: half(v) - v, until: 'turn', force: true }); };   // ▲·★도 절반이 됨(원작)

// ---------- 카드마다 다른 기술(이름은 같아도 원작 번호가 다름) ----------
// 방어강탈: 데미지는 보통 공격과 같고, 상대의 방어기술을 가져옴(상대는 일반방어)
const ability = (k, u, d) => k.x.addT([u], d, 'permanent');
ATK.U08341 = k => { if (k.ap < 1) return; const u = mate(k, free); if (u) ability(k, u, { ap: 1, hp: 1 }); k.x.grant([k.me], '강철화'); if (k.me.gsk) k.me.gsk.add = true; if (k.DP < k.ap) k.hit(k.n()); };
ATK.U08504 = onWin(k => { const B = k.P.back; for (let i = B.length - 1; i >= 0; i--) if (k.x.card(B[i]).at) { const p = k.x.prod(B[i]); if (p.t === 1) { k.P.grave.push(B[i]); B[i] = { id: 'L00083', k: k.x.S.uid++, made: true }; k.x.grant([k.me], '솔생성'); if (k.me.gsk) k.me.gsk.add = true; break; } } });
ATK.U08315 = always(k => { const u = k.B.slice().sort((p, q) => p.lv - q.lv || (q === k.foe) - (p === k.foe))[0]; if (u) k.x.status([u], '스턴', 1); });   // 적 최저레벨 유닛
ATK.U08619 = k => {
  const v = landCount(k.P, 'L00286', 'L00279'), c = { id: 'U04218', k: k.x.S.uid++, made: true };
  if (k.P.hand.some(h => h?.id === 'U04218')) { const u = room(k, k.P) ? k.x.putAt(k.P, k.P.field.filter(Boolean).length, c) : null; if (u && v) k.x.add([u], { ap: v, hp: v }); }
  else if (k.x.handEmpty(k.P) > 0) { if (v) gainHand(c, { ap: v, hp: v }); k.x.addHand(k.P, c); }
  k.hit(k.n());
};
ATK.U08621 = k => { if (!k.A.some(u => u.card.id === 'U03881') && room(k, k.P)) { const v = landCount(k.P, 'L00288', 'L00281'), u = k.x.putAt(k.P, k.P.field.filter(Boolean).length, 'U03881'); if (u && v) k.x.coin([u], v); } k.hit(k.n()); };
ATK.기사의귀감 = k => {
  if (k.ap < 1) return; k.hit(k.n()); if (k.me.card.id !== 'U03224' || !room(k, k.P)) return; const B = k.P.back, pure = B.length && B.every(c => k.x.card(c).at === '금속');
  const u = put(k, 100251); if (!u) return; if (!pure) k.x.status([u], '데스', 1); else if (k.AP === k.ap) k.x.equip(u, 'I00374');
};
ATK.심해의신비 = k => {
  if (k.ap < 1 || k.DP >= k.ap) return; const n = k.n(); k.hit(n); if (k.me.card.id !== 'U03219' || !win(k, n)) return;
  const u = mate(k, free); if (!u) return; const i = u.slot, P = k.P; k.x.cloneOn(u, k.me);
  const v = P.field[i], B = P.back; if (v) k.x.resetTurn(v); if (v && !(B.length && B.every(c => k.x.card(c).at === '물'))) k.x.toNeutral(v);
};
ATK.전장의슬픔 = k => {
  if (k.ap < 1 || k.DP >= k.ap) return; k.hit(k.n());
  if (k.LV % 2 === 0) { const H = k.Q.hand; if (H.some(c => c?.id === 'I00598')) return; const i = H.findIndex(c => c && k.x.card(c).t !== 'L'); if (i >= 0) { k.Q.grave.push(H[i]); H[i] = { id: 'I00598', k: k.x.S.uid++, made: true }; } return; }
  const u = k.A.find(bare), n = k.A.filter(a => a.item?.id === 'I00233').length; if (u) { k.x.equip(u, 'I00233'); if (n) k.x.add([u], { ap: n, hp: n }); }
};

// ---------- 유닛 전체 대조에서 나온 것 ----------
ATK.흡혈공격 = k => { if (k.ap < 1 || k.DP >= k.ap) return; const n = k.n(); if (!k.safe) k.self({ hp: ['+', half(Math.min(n, k.HP))] }); k.hit(n); };
ATK.공체력화 = k => { k.self({ ap: ['=', 0], hp: ['=', k.ap] }); if (k.ap > 0) k.hit(k.n()); };
ATK.물구나무 = k => { if (k.ap < 1) return; k.self({ ap: ['=', k.hp], hp: ['=', k.ap] }); k.hit(k.n()); };
ATK.야수조련 = block('야수');
ATK.방어무시 = k => { if (k.ap > 0) k.hit(k.base()); };
ATK.투척공격 = onWin(k => { const u = nx(k, free); if (u) k.x.add([u], { ap: -1, dp: -1, hp: -1 }); });
ATK.뫼비우스 = k => {
  if (k.ap < 1) return; const v = k.x.blank(k.me), n = k.n(); if (v) for (const u of k.B) if (u !== k.foe && skilled(k, u)) k.x.add([u], { ap: -v, dp: -v, hp: -v });
  if (skilled(k, k.foe)) { k.t.ap = ['-', v]; k.t.dp = ['-', v]; k.hit(v + Math.max(0, n)); } else k.hit(n);
};
// 이름과 원작 기술 번호가 다른 카드
const SAME = (list, name) => { for (const n of list.split(' ')) ATK['U' + n] = ATK[name]; };
SAME('08381 08382 08383 08384 08385 08386', 'U08380'); SAME('08471 08472 08473 08474 08475 08476', 'U08470');
SAME('08548 08549 08550 08551 08552 08553 08554 08555 08556 08557 08558 08559 08560', 'U08547'); SAME('08601', 'U08599'); SAME('08626', 'U08619'); SAME('08628', 'U08621'); SAME('08630', 'U08623');
SAME('07657', '저주공격'); SAME('07658', '광분공격'); SAME('07659', '강한공포'); SAME('07660', '치명공격'); SAME('07661', '주문봉쇄'); SAME('07663', '기술감지'); SAME('07790', '방어무시');
SAME('07351', '흡혈공격'); SAME('03733 06504 06662', '연합공격'); SAME('03544 06498 07443', '공포공격');
ATK.코스튬체인지 = onWin(k => {
  const id = [200377, 200378, 200343, 200380, 200381, 200346, 200292], L = k.me.costume ? k.B : k.A, w = k.me.costume ? k.foe : k.me;
  const s = [...k.P.field, ...k.Q.field].reduce((n, u) => n + (u ? no(u) : 0), 0) + [...k.P.hand, ...k.Q.hand].reduce((n, c) => n + (c ? no({ card: c }) : 0), 0);
  const u = L.find(u => u.slot > w.slot && free(u) && bare(u)); if (u) give(k, u, k.me.costume ? 201516 : id[s % 7]); k.me.costume = !k.me.costume;
});
for (const n of ['U08388', 'U08389', 'U08390', 'U08391', 'U08392', 'U08393']) MID[n] = MID.U08387;
// ---------- 아이템에만 있는 기술(이름표가 없는 것은 원작 번호 '#번호')과 아이템 대조에서 나온 것 (12-25) ----------
const inHand = (k, h) => { const o = h.costOv || k.x.hd(h).cost || { a: {}, t: 0 }, t = o.t || 0; if (t >= 10) return; h.costOv = { a: { ...o.a }, t: t + 1 }; h.lvOv = (h.lvOv ?? k.x.hd(h).lv ?? t) + 1; };   // 핸드 카드 무소울·레벨 +1
const quiet = (u, name, n) => { const s = u.st?.find(s => s.name === name); if (s) { s.left += n; s.total += n; } else u.st = [...(u.st || []).slice(-2), { name, left: n, total: n, src: null, eid: null, n: 0 }]; };   // 상태를 걸기만 하고 바로 발동하지 않음
ATK['#75'] = k => { if (k.ap < 1) return; put(k, 300180); k.hit(k.n()); };
ATK.매직인크리스 = onWin(k => { if (k.ap > k.DP) for (const h of k.Q.hand) if (h && k.x.card(h).t === 'M') inHand(k, h); });
ATK.약탈공격 = plus1(k => Math.abs(k.x.coins(k.me) - k.x.coins(k.foe)));
ATK.카르마어택 = onWin(k => quiet(k.me, '카르마', 1));
ATK['#223'] = onWin(k => { const u = k.A.find(bare), i = COLORS.indexOf(attr(k, u || k.me)); if (u) give(k, u, 201097 + (i < 0 ? 7 : i)); });
ATK['#296'] = k => {
  if (k.ap < 1) return; const H = k.Q.hand, i = H.findIndex(Boolean); let n = 0;
  if (i >= 0) { const [h] = H.splice(i, 1, null); k.Q.deck.unshift(h); n = H.filter(Boolean).length; k.self({ ap: ['+', n] }); }
  k.hit(k.n(n));
};
ATK['#307'] = onWin(k => { const u = k.B.find(u => bare(u) && free(u)); if (u) equipAs(k, u, 'I00844', [-1, -1, -1]); });
ATK['#393'] = k => { if (k.ap < 1) return; const v = Math.min(4, (k.me.kills || 0) + 1), n = k.n(); k.self({ ap: ['+', v], hp: ['+', v] }); k.me.kills = (k.me.kills || 0) + 1; k.hit(n); };
ATK['#394'] = onWin(k => { if (k.ap <= k.DP) return; const u = k.B.find(u => u.slot > k.foe.slot && free(u) && Object.values(k.x.colors(u)).some(n => n > 0)); if (!u) return; k.x.toNeutral(u); k.x.grant([u], '솔생성', 'permanent'); });
const PLAGUE = ['하급중독', '하급블라인드', '데스', '변이', '질식', '하급불안정', '고갈', '열사', '망각', '업화'];
ATK['#414'] = k => {
  if (k.ap < 1) return; const s = P => P.field.reduce((n, u) => n + (u ? no(u) : 0), 0), b = P => P.back.reduce((n, c) => n + no({ card: c }), 0);
  const i = (s(k.P) + b(k.Q) + k.Q.hand.filter(Boolean).length) % 10; k.foe.st = []; quiet(k.foe, PLAGUE[i], 2); k.hit(k.n());
};
MID['#17'] = die(k => { const G = k.Q.grave, n = G.filter(c => k.x.card(c).t === 'U').length; if (!n) return; k.Q.grave = G.filter(c => k.x.card(c).t !== 'U'); k.Q.nextSoul.t += n; });
MID['#18'] = die(k => born(k, 300007));
MID['#19'] = die(k => { const u = k.A.find(u => u.slot > k.me.slot); if (u) u.acted = true; });
DEF.서먼슬라임 = k => { k.fx.slime = k.A.length - 1; };
MID.서먼슬라임 = k => { const n = Math.max(k.fx.slime || 0, k.A.length - 1); if (n <= 0 || room(k, k.Q) < 1) return; const x = k.x, Q = k.Q; (k.fx.tail ||= []).push(() => { if (Q.field.filter(Boolean).length >= 5) return; const u = x.putAt(Q, Q.field.filter(Boolean).length, x.idOf('슬라임', 'U')); if (u) { u.base = { ...u.base, ap: n, dp: n, hp: n }; u.lv = n; } }); };   // 수는 공격 전에 세고, 공격기술 계산 뒤에 나와서 그 공격의 광역 효과는 안 받음(원작)
MID.코인플레어 = k => { const x = k.x, me = k.me; (k.fx.tail ||= []).push(() => { const n = x.coins(me); for (const u of x.S.players[me.owner].field.filter(u => u && u.kind !== 'M' && u !== me)) hurt(k, u, Math.min(n, Math.max(0, x.raw(u, 'hp')))); }); };   // 공격 쪽 효과가 다 끝난 뒤(새로 소환된 유닛도 맞음, 원작)
MID.파워트렌스 = die(k => { const u = k.B.find(u => u !== k.foe && attr(k, u) === '금속' && bare(u) && free(u)); if (u) give(k, u, 200924); });
MID['#371'] = die(k => { const u = k.B.find(u => u !== k.foe && bare(u) && free(u)); if (u) give(k, u, 201712); });
MID.헌신방어 = die(k => { const u = k.B.find(u => u.slot > k.foe.slot && k.x.raw(u, 'hp') > 0); if (u) k.x.add([u], { ap: 1, dp: 1, hp: 1 }); });
MID.글리터윈드 = die(k => { const h = k.P.hand.find(Boolean), at = h && attr(k, { card: h }); if (!h) return;   // 핸드가 비면 아무 일도 없음. 무속성 카드는 빛·숲·금속처럼 빛의무녀(원작)
  born(k, ['암흑', '불', '물', '대지'].includes(at) ? 104097 : 100887); });
MID['#327'] = die(k => { if (room(k, k.Q) < 1) return; const u = k.x.putAt(k.Q, k.Q.field.filter(Boolean).length, { ...k.foe.card, k: k.x.S.uid++, made: true }, { stun: true }); if (u) { u.acted = true; k.x.grant([u], '일반공격', 'permanent'); } });
DEF['#258'] = k => {
  const L = k.Q.hand.filter(h => h && k.x.hd(h).t === 'U'), has = h => { const g = h.gsk; if (g && (g.both || !g.atk)) return true; const p = String(k.x.hd(h).sk || '').split('/').map(s => s.trim()); return p.length === 2 ? !!p[1] && p[1] !== '일반방어' : p[0] in DEF || p[0] in MID; };
  const n = L.filter(has).length, u = L.find(h => !has(h)); if (u) u.gsk = { name: '헌신방어', rows: [], atk: false, left: Infinity, src: null };
  k.x.set([k.foe], { dp: n }); k.dp0 = k.DP = n;
};
ATK.화염공격 = k => { if (k.ap < 1) return; const n = k.n(); if (n > 0) { k.t.dp = ['-', 1]; k.hit(n + 1); } };
MID.바다의지원 = die(k => {
  const u = born(k, 100523); if (u) k.x.paint(u, u.lv, true, '물');
  const v = put(k, 100523); if (v) { v.soulOv = { a: {}, t: v.lv }; v.upd = v.lv - (k.x.card({ id: 'U00523' }).up || 0); }
});
MID.숲의분노 = die(k => { if (k.P.back.length <= k.Q.back.length) return; k.P.back.pop(); if (k.Q.back.length < 10) k.Q.back.push({ id: 'L00022', k: k.x.S.uid++, made: true }); });
// 카드 글에 적힌 기술이 상태·아이템으로 받아야 생기는 것이고, 타고난 공격기술은 없는 유닛(12-26 원작 확인)
for (const n of ['04685', '04686', '04687', '05773', '05808']) ATK['U' + n] = k => k.hit(k.n());
// 공격하면 히어로 카운터만 오르는 유닛: 피해는 일반공격과 같음(원작 기술 번호 282)
for (const n of '06071 06072 06073 06074 06075 06076 06077 06078 06079 06080 06081 06082 06083 06084 06106 06107 06108 06109 06110 06111 06112 06353 06354 06355 06356 06357 06358 06359 06360 06361 06362 06363 06364 06365 06366 06417 06418 06419 06420 06421 06422 06423 06490 06491 06492 06493 06494 06495 06496 06514 06605 06606 06607 06608 06609 06610 06611 06635 06636 06637 06639 06640 06641 06643 06644 06645 06647 06648 06649 06651 06652 06653 06655 06656 06657 06659 06660 06661 06876 06877 06878 06879 06880 06881 06882 07025 07029 07203 07204 07205 07206 07207 07208 07209 07629 07630 07631 07632 07633 07634 07635 07967 07968 07969 07970 07971 07972 07973 08633 08634 08635 08636 08637 08638 08639'.split(' ')) ATK['U' + n] = k => {
  // This direct attack replaces the row dispatcher. Apply only an explicit attack counter.
  if (!k.me.noAbility && k.x.S.effects['U'+n]?.some(r=>r[0]==='on_attack'&&r[3]==='modify_hero_point')) k.x.heroUp();
  if (n >= 8633 && n <= 8639 && !k.me.noAbility) k.x.hero(k.x.S.cards['U0' + (+n)].n);   // 아레아 7종은 카드 글(효과 행)이 없음
  if (k.ap > 0) k.hit(k.n());
};
ATK.진로변경 = k => { if (k.ap < 1) return; const n = k.n(), B = k.x.me.back, i = k.foe && k.x.raw(k.foe, 'ap') >= k.x.st(k.me, 'hp') ? B.findIndex(L => k.x.card(L).n === '파도지대') : -1;
  if (i >= 0) { k.x.me.grave.push(B[i]); B[i] = { id: k.x.idOf('바닷속풍경', 'L'), k: k.x.S.uid++, made: true }; k.t.ap = ['=', 0]; k.t.dp = ['=', 0]; } k.hit(n); };   // 바꿀 파도지대가 있을 때만
ATK.U08387 = k => { if (k.ap > 0) k.hit(k.base() + Math.abs(k.x.raw(k.foe, 'dp'))); };   // 마이너스로 바뀐 DP만큼은 추가 데미지(원작)
ATK.U08387.seal = k => { if (k.ap < 1) return; const v = -Math.abs(k.DP) || -2; k.foe.mods.push({ s: 'dp', set: v, until: 'perm', post: !!k.foe.flips }); k.fx.dp0?.set(k.foe, v); };
ATK.업화의공포 = k => { k.t.dp = ['-', 1]; k.hit(k.n() + 1 + Math.abs(k.me.lv - k.foe.lv)); };
ATK.무구소환 = k => { if (k.ap < 1) return; const n = k.n(), a = k.AP, h = k.HP; k.hit(n); if (a !== h) k.x.equip(k.me, k.x.idOf(a > h ? '여신의검' : '여신의투구', 'I')); };   // 피해는 장착 전 AP로
// ---- 12-26 튼튼한 상대로 다시 대조해 고친 방어기술 ----
MID.크로스카운트 = die(k => { const u = k.A.find(u => u.slot > k.me.slot), n = u ? k.AP - k.x.raw(u, 'dp') : 0; if (n > 0) k.x.add([u], { hp: -n }); });   // 공격한 유닛 바로 다음 유닛
MID.실드오오라 = die(k => { const d = k.fx.dpWas ?? k.x.raw(k.foe, 'dp') + (k.foe.dpDmg || 0); if (d > 0 || k.me.card.id !== 'U08387') for (const u of k.B) if (u.slot > k.foe.slot) k.x.add([u], { dp: d }); const o = k.A.find(u => u.slot > k.me.slot); if (o) k.x.add([o], { ap: -d }); });   // 뒤에 있는 아군 모두
MID.기술흡수 = k => { if (k.dead) return; const n = k.A.filter(u => skilled(k, u)).length; if (n) onTop(k, { ap: n, hp: n }); };   // 이 공격으로 파괴될 때는 못 막음
MID.혼의전수 = die(k => { for (const u of k.B) if (u !== k.foe) for (const s of ['ap', 'hp']) u.mods.push({ s, d: 1, until: 'perm', force: true, src: k.foe.card.id }); });   // 기호(▼★)도 무시하고 오름
const MCM = [301183, 200524, 300482, 300076, 301889, 301184, 200525, 300483, 300103, 301890, 301185, 200526, 300484, 300153, 301891, 301186, 200527, 300485, 300160, 301892, 301187, 200528, 300486, 300176, 301893, 301188, 200529, 300487, 300175, 301894, 301189, 200530, 300488, 301189, 301895], MCU = [102837, 102564, 102215, 101909, 101309, 100743, 100492, 100159, 102838, 102565, 102216, 101910, 101310, 100744, 100493, 100085, 102839, 102566, 102217, 101911, 101311, 100745, 100494, 100089, 102840, 102567, 102218, 101912, 101312, 100746, 100495, 100160, 102841, 102568, 102219, 101913, 101313, 100747, 100496, 100161, 102842, 102569, 102220, 101914, 101314, 100748, 100497, 100162, 102843, 102570, 102221, 101915, 101315, 100749, 100498, 100498];
MID.마스터콜링 = die(k => {   // 무작위가 아니라 자신 속성과 공격한 유닛 번호로 정해짐
  const a = Math.max(0, COLORS.indexOf(k.x.d(k.foe).at)), no = NO(k.me) % 100000;
  if (!k.Q.hand[0]) { k.x.setHand(k.Q, 0, { id: ID(MCM[5 * a + no % 5]), k: k.x.S.uid++, made: true }); return; }
  if (room(k, k.Q) < 1) return; const u = k.x.putAt(k.Q, k.foe.slot + 1, { id: ID(MCU[8 * a + (no & 7)]), k: k.x.S.uid++, made: true }); if (u) u.acted = true;
});
MID.데스미로잉 = die(k => { if (k.me.lv < k.foe.lv && room(k, k.Q) > 0) { const n = k.x.putAt(k.Q, k.foe.slot + 1, k.me.card.id); if (n) k.x.cloneOn(n, k.me, false, true); } });   // 능력치·상태·아이템·코인까지 그대로 복사(원작)
MID.영혼의사슬 = die(k => { for (let n = 0; n < 2; n++) { const G = k.Q.grave, i = G.findLastIndex(c => k.x.card(c).t === 'U'), e = k.Q.hand.findIndex(h => !h); if (i < 0 || e < 0) return; k.x.setHand(k.Q, e, G.splice(i, 1)[0]); } });   // 자신은 아직 소각장에 없음
MID.영혼의사슬.now = true;   // 이 기술만 '적 파괴시'보다 먼저(원작)
MID.리플렉션실드 = k => { if (k.dead) return; const n = k.Q.hand.filter(h => h && k.x.hd(h).t === 'M').length; if (n) onTop(k, { ap: n, hp: n }); k.x.grant([k.foe], '재생능력'); if (k.foe.gsk) k.foe.gsk.solo = true; };   // 핸드 마법 수. 이 공격으로 파괴될 때는 못 막음
const toRegen = k => { k.x.grant([k.foe], '재생능력'); if (k.foe.gsk?.name === '재생능력') k.foe.gsk.solo = true; };   // 방어기술은 없어지고 재생능력만 남음
MID.리플렉션아머 = k => { if (k.dead) return; const n = k.Q.hand.filter(Boolean).length; if (!n) { toRegen(k); return; } onTop(k, { ap: n, hp: n }); toRegen(k); };   // 이 공격으로 파괴될 때는 못 막음
MID.평화의상징 = die(k => k.x.morphTo(k.me, 'U00689'));   // 자신을 파괴한 유닛을 평화의비둘기로
DEF.U06720 = k => { const g = k.B.find(u => u !== k.foe && k.x.d(u).race === '골렘'); if (!g || !(k.ap > 0)) return; k.fx.bonus -= 999; wound(k, g, k.ap); };   // 창조물의복종: 자신의 방어와 상관없이 공격력 전부를 골렘이 받음
MID.강한격노 = k => { if (k.dead) return; onTop(k, { ap: k.lost, hp: T(k.x.colored(k.me) / 2) }); };   // 이 공격으로 파괴될 때는 못 막음
MID.크루콜링 = die(k => {   // 핸드 첫 칸 유닛(같은 소속, 자신 레벨 이하)이 자신 바로 뒤로. 자리가 없으면 그 카드는 사라짐
  const h = k.Q.hand[0]; if (!h || k.x.hd(h).t !== 'U' || (h.affOv ?? k.x.hd(h).aff) !== k.x.d(k.foe).aff || (h.lvOv ?? k.x.hd(h).lv) > k.foe.lv) return;
  k.Q.hand[0] = null; if (room(k, k.Q) > 0) k.x.putAt(k.Q, k.foe.slot + 1, h);
});
// ---- 12-26 튼튼한 상대로 다시 대조해 고친 공격기술 ----
ATK.진두지휘 = k => {   // 데미지는 오르기 전 공격력으로
  const n = k.n(); if (!(k.ap > 0)) return; const aff = k.x.d(k.me).aff;
  const c = k.A.filter(u => u !== k.me && k.x.d(u).aff === aff).length + k.P.hand.filter(h => h && k.x.hd(h).t === 'U' && (h.affOv ?? k.x.hd(h).aff) === aff).length, m = Math.ceil(c / 2);
  if (m) k.x.add([k.me], { ap: m, hp: m }); k.hit(n);
};
ATK.신검장착 = k => { const n = k.n(); if (k.ap > 0) k.hit(n); if (!k.me.item) give(k, k.me, 201639); };   // 장착은 데미지를 정한 뒤
ATK.U08338 = k => { const n = k.n(); if (!(k.ap > 0)) return; const f = k.B.find(u => u !== k.foe && free(u)); k.x.status([k.foe, f].filter(Boolean), '약점부여', 2); k.hit(n); if (n - 2 < k.HP) { const S = k.x.S; S.noKill = k.foe; k.fx.last = () => { if (S.noKill === k.foe) S.noKill = null; }; } };   // 데미지가 아니라 약점으로 쓰러지면 처치 수에 안 셈(원작)   // 상대 + 맨 앞 행동가능 유닛
ATK.엑스웨폰 = k => { const n = k.n(), over = n - k.HP; if (!(n > 0)) return; if (over > 0 && !k.safe) { const u = k.B.find(u => u !== k.foe && free(u)); if (u) k.x.hp([u], over + (k.me.kills || 0)); } k.hit(n); };   // 맨 앞 행동가능 유닛
// ---------- 12-31 2차 점검(상태·아이템이 붙은 장면) ----------
ATK.방어지원 = always(k => k.self({ dp: ['=', k.P.field.filter(Boolean).length - 1] }));   // 필드 마법도 셈
ATK.치료능력 = always(k => { for (const u of k.A) if (u !== k.me) k.x.resetTurn(u); });      // 상태로 늘어난 수치도 풀림
ATK.환상제어 = k => { if (k.ap < 1) return; const n = k.n(); if (!k.foe.st?.length) return void k.hit(n); k.t.ap = ['=', 0]; k.t.dp = ['=', 0]; if (n < k.HP) k.t.hp = ['=', 1]; else k.hit(n); };
ATK.환상봉인 = always(k => { if (k.foe.st?.length) { k.t.ap = ['=', 0]; k.t.dp = ['=', 0]; } });   // 데미지는 원래 DP로
ATK.쉐이킹 = always(k => { const e = 2 * k.x.S.opt.slots - [k.P, k.Q].reduce((n, P) => n + P.field.filter(Boolean).length, 0); for (const u of k.B) if (u !== k.foe) hurt(k, u, e, 'dp'); });
ATK.환상훔치기 = always(k => { const s = k.foe.st?.[0]; if (!s) return; k.foe.st = k.foe.st.slice(1);
  k.x.S.log.push({ e: 'statusGone', p: k.foe.owner, slot: k.foe.slot, name: s.name, why: 'remove' });
  k.x.statusQuiet(k.me, s.name, k.x.mu(k.P)); });   // 훔친 상태는 그 자리에서 발동하지 않음
DEF.U06637 = k => { const u = k.foe; if (u.heroDef) return; u.heroDef = true; k.x.heroAll(1); k.x.grant([u], '기선제압', 'permanent'); if (u.gsk) { u.gsk.add = true; u.gsk.fresh = k.x.S.fightNo ?? k.x.S.turn; } };   // 영웅적위업: 공격기술은 그대로
SAME('06499', '환상제어');
// 무기·야수·마법제압: 이미 0보다 낮은 수치는 그대로, AP 0은 상대의 격노(맞고 AP 상승)보다 나중
const subdue = E => k => { if (k.ap < 1) return; const n = k.n(); if (!k.eq(k.foe, E)) return void k.hit(n); if (k.AP > 0) k.t.ap = ['=', 0]; if (k.DP > 0) k.t.dp = ['=', 0]; if (n < k.HP) k.t.hp = ['=', 1]; else k.hit(n);
  const t = k.foe; k.x.afterAttack(() => { if (!k.fx.top && k.x.live(t) && k.x.raw(t, 'ap') > 0) k.x.set([t], { ap: 0 }); }); };
ATK.무기제압 = subdue('장비'); ATK.야수제압 = subdue('야수'); ATK.주문제압 = subdue('마법');
ATK.심판 = always(k => { const u = nx(k, free), n = k.foe.kills || 0; if (u && n) k.x.add([u], { ap: -n, dp: -n, hp: -n }); });   // 맨 앞에서부터 행동 가능한 유닛
MID.워킹우드 = die(k => { if (born(k, 100052)) k.x.dropLands(k.Q, () => true, 1); });   // 자리가 없어 못 나오면 지형도 그대로(원작)
ATK.적성자 = always(k => { const it = k.me.item; if (!it) return; const n = k.x.card(it).n === '탈렌티움' ? 4 : Math.ceil(k.x.nlen(k.x.card(it)) / 2); k.self({ ap: ['+', n], hp: ['+', n] }); });   // 늘어난 AP는 이번 데미지에 안 들어감(원작)
// ---------- 12-31 전체 유닛 대조 ----------
ATK.U08339 = always(k => { for (const u of [...k.A]) for (const n of ['코인지원', '중급행운', '하급저주']) k.x.status([u], n, 1); });   // 자신도 받음
ATK.탈피공격 = k => { if (k.ap < 1) return; const n = k.n(), d = k.dp; if (d > 0) k.self({ dp: ['=', 0], hp: ['+', d + 1] }); k.hit(n); };   // 상태로 늘어난 DP도 셈
// 탈렌티움소드: 상대를 쓰러뜨리고 아이템이 없으면 탈렌티움을 끼고 공격·방어기술이 영구히 일반으로
ATK.탈렌티움소드 = onWin(k => { if (k.me.item) return; give(k, k.me, 201400); k.x.afterAttack(() => { if (k.x.live(k.me)) k.x.grant([k.me], '일반공격', 'permanent'); }); });
MID.스포트라이트 = die(k => { if (!k.A.some(u => k.x.has(u, '표적'))) k.x.statusQuiet(k.me, '표적', 3); });   // 공격한 유닛에게. 앞으로 나오는 것은 다음 턴부터(원작)
// 킬스매쉬: 앞에서부터 행동 안 한 첫 적(공격받은 유닛 제외)에게 자기 킬 수만큼 물리 데미지(원작)
ATK.킬스매쉬 = always(k => { const u = nx(k, free), v = u ? (k.me.kills || 0) - k.x.raw(u, 'dp') : 0; if (v > 0) wound(k, u, v); });
// 방어자세: 스턴은 붙기만 하고 그 자리에서는 발동하지 않음(능력치는 다음 소울코스트부터, 원작)
DEF.방어자세 = k => { if ((k.x.d(k.me).dp || 0) >= 60) k.x.statusQuiet(k.me, '스턴', 2); };
// 혼의정수: 상대 레벨이 혼의정수 상태 유지턴 이하면 2, 아니면 1 덜 받음(상태가 없어도 1, 어떻게 나온 유닛이든)
DEF.혼의정수 = k => { const s = k.me.st?.find(s => s.name === '혼의정수'); k.fx.bonus -= s && k.foe.lv <= s.left ? 2 : 1; };
