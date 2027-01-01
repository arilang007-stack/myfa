import { openNext } from './nextslot.js';
// Z조: 지형·인첸트·아이템 직접 코드. import 없음 — engine/custom_z.js로 두고 custom.js 병합 목록에 넣어 사용 (engine.patch 필요)
// 지형 { soul(x), magicLand } / 인첸트 { on(x), end(x), skills } / 아이템 { on_attack, on_kill, on_defend, on_destroy }
const Z = {};
const K3 = ['ap', 'dp', 'hp'];
const AH = v => ({ ap: v, hp: v });

// ---------- 공통 ----------
const colOf = a => Object.values(a || {}).reduce((n, v) => n + v, 0);
const neuOf = p => Math.max(0, p.t);
const sc = x => x.side.field[x.slot] || null;                               // 슬롯 카드(유닛 또는 마법)
const isAt = (x, u, at) => !!u && x.d(u).at === at;
const hasEq = (x, u, ...e) => e.some(k => (x.d(u).eq || []).includes(k));
const skills = (x, u) => x.skill(u).split('/').map(s => s.replace(/(공격)?(기술|능력)$/, '$1'));
const cost = (x, c) => c.costOv || x.card(c).cost || { a: {}, t: x.card(c).lv || 0 };
const copyCoin = (u, f) => { u.coin = Object.fromEntries(K3.map(k => [k, u.coin?.[k] ? f({ ...u.coin[k] }, k) : null])); };
const resync = x => x.toBack([]);                                           // 상성·오라 다시 계산
const nextFree = (x, F) => openNext(x, F);          // 인첸트 '다음 위치' = 칸 뒤 첫 빈칸
// 인첸트를 같은 편 다음 슬롯으로(5번 칸이면 제자리). 옮긴 페이즈에는 다시 발동하지 않음
const slide = x => {
  const e = x.entry(), s = x.slot + 1; if (!e || e.keep <= 0 || s >= x.side.ench.length) return;
  const st = x.side.ench[x.slot]; st.splice(st.indexOf(e), 1); x.side.ench[s].push(e); e.ok = false;
};
// 유닛을 게임에서 삭제(처치로 치지 않음, 아이템은 소각장)
const exile = (x, u) => {
  if (!x.live(u)) return;
  const P = x.S.players[u.owner]; P.field[u.slot] = null; if (u.item) P.grave.push(u.item);
  x.S.log.push({ e: 'destroy', p: P.i, slot: u.slot, id: u.card.id, why: 'exile' });
  if (x.fx) x.fx.removed = true;
};
const foeAlive = x => x.other && x.live(x.other) ? x.other : null;
const gsk2 = (u, o) => { if (u?.gsk) Object.assign(u.gsk, o); };

// ============================== 지형 ==============================
const land = (soul, magic = true) => ({ soul, magicLand: magic });
const burn = (x, at) => { const s = x.me.soul; if ((s.a[at] || 0) < 1 || s.t < 1) return false; s.a[at]--; return true; };
const plain = x => x.setProd(x.land, {}, 1);                                  // 생성 무소울 1인 일반지형
const lpPlain = x => { if (x.me.lp >= 1) { x.me.lp -= 1; plain(x); } };
const ofAt = (x, L, at) => L.filter(u => x.d(u).at === at);
const coinMod = (x, u, k, n) => x.apply(u, 'modify_coin', `${k}_coin=${n > 0 ? '+' : ''}${n}`);
const attacking = x => x.S.attacker !== x.me.i;                              // 소울코스트 뒤 공수가 바뀜 = 다음 턴 내가 공격

Z.L00114 = land(x => {
  if (!burn(x, '암흑')) return false;
  for (const u of ofAt(x, x.A, '암흑').slice(0, 3)) if (u.coin.hp?.op === '-') coinMod(x, u, 'hp', -1);
});
Z.L00138 = land(x => { if (!burn(x, '숲')) return false; x.add(ofAt(x, x.A, '숲'), AH(1)); }, false);
// 아군 핸드 첫 X속성 유닛과 같은 종족(소속)의 아군 필드 X속성 유닛 +1
const kin = (at, key) => land(x => {
  const h = x.hand(x.me).find(d => d.t === 'U' && d.at === at), v = h?.[key];
  if (v && v !== '없음') x.add(ofAt(x, x.A, at).filter(u => x.d(u)[key] === v), AH(1));
  lpPlain(x);
});
Object.assign(Z, { L00152: kin('암흑', 'race'), L00153: kin('불', 'race'), L00154: kin('물', 'race'), L00155: kin('숲', 'race'), L00156: kin('금속', 'aff'), L00157: kin('대지', 'race'), L00158: kin('빛', 'aff') });
// 유소울 1 소각 → 다음 턴이 공격턴이면 atk, 방어턴이면 def. ※ 지형 7 이상·LP 1 이상이면 일반지형
const turnLand = (at, atk, def) => land(x => {
  if (!burn(x, at)) return false;
  (attacking(x) ? atk : def)(x);
  if (x.me.back.length >= 7) lpPlain(x);
});
const darkCoin = (x, n, k) => { for (const u of ofAt(x, x.A, '암흑').slice(0, n)) if (u.coin[k]?.op === '-') coinMod(x, u, k, (u.coin[k].per ?? 1) === 1 ? -2 : -1); };   // '코인 수치가 1' = 코인 한 개의 값이 1(원작)
Z.L00166 = turnLand('암흑', x => darkCoin(x, 1, 'ap'), x => darkCoin(x, 2, 'hp'));
Z.L00167 = turnLand('불', x => x.add(ofAt(x, x.A, '불').slice(0, 2), { ap: 1 }), x => x.add(ofAt(x, x.A, '불').slice(0, 1), { dp: 1 }));
Z.L00168 = turnLand('물', x => x.add(x.B.slice(0, 1), { dp: -1 }), x => x.add(x.B.slice(0, 2), { ap: -1 }));
Z.L00169 = turnLand('숲', x => x.add(ofAt(x, x.A, '숲').slice(0, 1), { ap: 1 }), x => x.add(ofAt(x, x.A, '숲').slice(0, 2), { hp: 1 }));
Z.L00170 = turnLand('금속', x => x.add(x.B.slice(0, 2), { dp: -1 }), x => x.add(x.B.slice(0, 1), { ap: -1 }));
const desert = x => { const u = ofAt(x, x.A, '대지')[0]; if (u) for (const k of ['ap', 'hp']) if (u.coin[k]?.op === '+') coinMod(x, u, k, (u.coin[k].per ?? 1) === 1 ? 2 : 1); };
Z.L00171 = turnLand('대지', desert, desert);
// 히어로 포인트 랜드
const heroLand = (at, name) => land(x => {
  if (!burn(x, at)) return false;
  x.heroAdd(name);
  if (x.heroCount(name) >= 30) plain(x);
});
Object.assign(Z, { L00188: heroLand('암흑', '블랙랜드'), L00189: heroLand('불', '레드랜드'), L00190: heroLand('물', '블루랜드'), L00191: heroLand('숲', '그린랜드'), L00192: heroLand('금속', '실버랜드'), L00193: heroLand('대지', '브라운랜드'), L00194: heroLand('빛', '골드랜드') });
// 생성 유소울이 모두 X: X 2소울, 라이프-1(최소 1), LP-1(0이면 다음 턴 LP 0) 후 일반지형
const pureLand = at => land(x => {
  if (!x.pureSoul(at)) return false;
  const N = x.me.nextSoul; N.a[at] = (N.a[at] || 0) + 2; N.t += 2;   // 바로 뒤에 들어오는 다음 턴 소울에 더함
  if (x.me.life > 1) x.me.life -= 1;
  x.me.lp -= 1; plain(x);
});
Object.assign(Z, { L00195: pureLand('암흑'), L00196: pureLand('불'), L00197: pureLand('물'), L00198: pureLand('숲'), L00199: pureLand('금속'), L00200: pureLand('대지'), L00201: pureLand('빛') });
// 적 히어로 카운터 삭제 후 X 유소울 2 지형
const bigLand = at => land(x => {
  for (const h of x.foe.hero || []) h.c = 0;
  x.setProd(x.land, { [at]: 2 }, 0);   // 유소울 2만(무소울 없음, 원작)
});
Object.assign(Z, { L00248: bigLand('암흑'), L00249: bigLand('불'), L00250: bigLand('물'), L00251: bigLand('숲'), L00252: bigLand('금속'), L00253: bigLand('대지'), L00254: bigLand('빛') });
// 아레아 지형(지형 교체는 히어로 능력 HERO_FX가 처리)
const area = name => land(x => { x.add(x.A.slice(0, 2), AH(1)); x.heroAdd(name); }, false);
Object.assign(Z, { L00278: area('다크아레아'), L00279: area('파이어아레아'), L00280: area('워터아레아'), L00281: area('포레스아레아'), L00282: area('메탈아레아'), L00283: area('어스아레아'), L00284: area('홀리아레아') });

// ============================== 인첸트 ==============================
Z.E00002 = { on: x => {
  const u = x.su; if (!u) return;
  const n = x.len(u); x.kill([u]); if (x.live(u)) return;
  const L = x.me.back.find(l => x.nlen(x.card(l)) === n);
  if (L) { const p = x.prod(L); x.setProd(L, p.a, p.t + 1); }
} };
Z.E00018 = { on: x => { if (x.su) x.grantOwn([x.su], '숲의보호', false); }, skills: { 숲의보호: { on_destroy: x => {
  const u = x.self, P = x.me, i = P.grave.indexOf(u.card), slot = P.field.findLastIndex(Boolean) + 1;
  if (i < 0 || slot >= P.field.length) return;
  const keep = P.back.length >= 6, gsk = u.gsk;
  if (keep) x.land(P);
  P.grave.splice(i, 1);
  const n = x.S.players[P.i].field[slot] ? null : x.summonAt(u.card.id, 'last');
  if (!n) { P.grave.push(u.card); return; }
  n.card = u.card;
  n.gsk = keep ? gsk && { ...gsk } : { name: '일반공격', rows: [], atk: true, both: true, left: Infinity, src: null };
} } } };
Z.E00028 = { on: x => {
  const e = x.entry(); if (!e) return;
  const st = x.side.ench[x.slot], below = st.splice(0, st.indexOf(e));
  for (const b of below) {                                                   // 맨 아래 카드가 덱 맨 위에서 가장 아래로
    const c = b.card, k = cost(x, c);
    c.costOv = { a: {}, t: k.t }; c.lvOv = c.lvOv ?? x.card(c).lv; c.lvPerm = true; c.keepOv = b.keep;
  }
  x.foe.deck.unshift(...below.map(b => b.card));
} };
Z.E00064 = { on: x => {
  const u = x.su; if (!u) return;
  u.raceOv = '뱀파이어';
  x.add([u], { dp: 1, hp: 1 });
  x.grant([u], '흡혈공격');
  if (x.only(d => d.race === '뱀파이어')) x.addOwn([u], '흡혈확산');
}, skills: { 흡혈확산: { on_attack_post: x => { if (x.ap >= 1 && x.fx.hpDmg > 0) x.add([x.self], AH(Math.ceil(x.fx.hpDmg / 2))); } } } };
// 발매 이전(에피소드 1~14) 이레제 소속 5레벨 이하 유닛(이레제 제외)
const IREJE = 'U01605 U01631 U02453 U02455 U02456 U02500 U03157 U03423'.split(' ');
Z.E00059 = { on: x => { const u = x.su; if (u) x.morphTo(u, IREJE[Math.floor(x.S.rng.next() * IREJE.length)]); } };
Z.E00166 = { on: x => {
  const c = sc(x); if (!c || c.kind !== 'M' || x.foe.back.length >= x.S.opt.backfield) return;
  const at = x.card(c.card).at, k = cost(x, c.card), neutral = Math.max(0, k.t - colOf(k.a)), color = ['불', '물', '숲', '금속', '대지', '빛', '암흑'].includes(at);
  const id = x.idOf('번티드라일락', 'L'); if (!id) return;
  const L = { id, k: x.S.uid++, made: true };
  x.foe.back.unshift(L); x.setProd(L, color ? { [at]: 1 } : {}, neutral);
} };
Z.E00099 = { on: x => {
  const c = sc(x); if (!c) return;
  const at = c.kind === 'U' ? x.d(c).at : x.card(c.card).at;
  for (const P of [x.me, x.foe]) {
    const L = P.back.find(l => { const a = Object.entries(x.prod(l).a || {}).filter(([, v]) => v > 0); return a.length && !a.some(([k]) => k === at); });
    if (L) x.setProd(L, {}, 1);
  }
} };
Z.E00133 = { on: x => {
  const u = x.su; if (!u) return;
  if (u.gsk?.atk) x.addOwn([u], '홀리디펜스'); else x.grantOwn([u], '홀리디펜스', false, Infinity);
}, skills: { 홀리디펜스: { on_defend: x => { if (x.other) x.fx.reduce += x.other.kills || 0; } } } };
Z.E00134 = { on: x => {
  const u = x.su; if (!u) return;
  const G = x.foe.grave, i = G.findLastIndex(c => x.card(c).t === 'U' && x.card(c).race === '좀비' && (c.lvOv ?? x.card(c).lv) <= u.lv);
  const slot = x.foe.field.findLastIndex(Boolean) + 1;
  if (i < 0 || slot >= x.foe.field.length) return;
  const [c] = G.splice(i, 1), n = x.summonOn(x.foe, c.id, slot);
  if (!n) { G.push(c); return; }
  n.card = c; x.grantOwn([n], '패러사이트', false, 1); if (n.gsk) n.gsk.both = true;   // 원래 기술은 둘 다 사라짐(원작)
}, skills: { 패러사이트: { on_destroy: x => { const lv = x.self.lv; x.make('패러사이트웜', 'next', lv >= 5 ? 3 : lv >= 3 ? 2 : 1); } } } };
Z.E00142 = { on: x => {
  const u = x.su; if (!u) return;
  const n = colOf(x.soul(u).a), L = x.me.back.find(l => { const p = x.prod(l); return colOf(p.a) === n && neuOf(p) >= 1; });
  if (L) x.setProd(L, x.prod(L).a, Math.ceil(x.upkeep(u) / 2));
} };
Z.E00144 = { on: x => {
  const u = x.su; if (!u) return;
  const L = x.B.filter(e => x.kind(e) === x.kind(u) && x.skill(e) !== '일반공격');
  x.grantOwn(L, '일루전디펜스', false, Infinity);
  for (const e of L) gsk2(e, { both: true });
}, skills: { 일루전디펜스: { on_defend: x => exile(x, x.self) } } };
Z.E00177 = { on: x => {
  const u = x.su; if (!u || x.d(u).aff !== '프리스트') return;
  x.grant([u], '치료능력'); x.add(x.A, { dp: 1, hp: 2 });
} };
Z.E00204 = { on: x => {
  const u = x.su; if (!u || x.d(u).aff !== '파이레트') return;
  copyCoin(u, () => null);
  for (const e of x.B.slice(0, 2)) copyCoin(e, (c, k) => (k === 'dp' ? c : { ...c, op: '-' }));
  resync(x);
} };
Z.E00262 = { on: x => {
  const u = x.su; if (!u || x.d(u).aff !== '클레제스츄악') return;
  for (const k of K3) { u.mods = u.mods.filter(m => m.s !== 'sym:' + k); u.mods.push({ s: 'symrm:' + k, syms: ['★', '▲', '▼'], until: 'perm', src: 'E00262' }); }
  copyCoin(u, c => (c.op === '-' ? { ...c, op: '+' } : c));
  resync(x);
  const last = x.B.at(-1); if (last) x.hp([last], Math.floor(x.st(u, 'ap') / 2));
} };
// 발매 이전(에피소드 1~15, 101~102) 금속 리빙 유닛: 레벨별
const LIVING = { 1: ['U00059', 'U00061', 'U00346', 'U02248', 'U02498', 'U02647'], 2: ['U00144', 'U00824', 'U01065', 'U01463', 'U01702', 'U02598', 'U02763', 'U02878'], 3: ['U00630', 'U00726', 'U03087', 'U03480', 'U03725'], 4: ['U03036', 'U03500'], 5: ['U04310', 'U04313'], 6: ['U01513'] };
const oneOf = (x, L) => L[Math.floor(x.S.rng.next() * L.length)];
Z.E00269 = { on: x => {
  const u = x.su; if (!u?.item || !x.empty(x.side)) return;
  const lv = x.ilv(u); x.breakItem(u);
  const id = LIVING[lv] && oneOf(x, LIVING[lv]), at = nextFree(x, x.me.field);
  if (id && at >= 0) x.summonOn(x.me, id, at);
} };
Z.E00283 = { on: x => {
  const u = x.su; if (!u || !x.me.ench[0].some(e => x.card(e.card).at === '금속')) return;
  u.soulGen = { a: 2, t: 2 };
} };
Z.E00305 = { on: x => {
  const u = x.su; if (!u) return;
  const lv = u.lv, at = x.d(u).at; x.kill([u]); if (x.live(u)) return;
  const L = x.me.back.find(l => neuOf(x.prod(l)) === 1); if (!L) return;
  const color = ['불', '물', '숲', '금속', '대지', '빛', '암흑'].includes(at);
  x.setProd(L, color ? { [at]: 2 } : {}, lv);
} };
Z.E00315 = { on: x => {
  const u = x.su; if (!u) return;
  const s = x.soul(u), at = Object.keys(s.a).find(k => s.a[k] > 0); if (!at) return;
  const n = s.t - colOf(s.a);
  if (n > 0) { s.a[at] += n; x.setSoul(u, s); }
  x.status([u], '행동불능', 1);
} };
Z.E00388 = { on: x => {
  const u = x.su; if (!u || !isAt(x, u, '암흑') || x.skill(u) !== '일반공격') return;
  x.grantPair(u, '흡혈공격', '격노'); x.add([u], AH(1));
} };
Z.E00400 = { on: x => {
  const u = x.su; if (!u || x.d(u).aff !== '가드') return;
  copyCoin(u, (c, k) => (k !== 'dp' && c.op === '-' ? { ...c, op: '+' } : c));
  resync(x); x.add([u], AH(1)); slide(x);
} };
Z.E00408 = { on: x => {
  const u = x.su; if (!u || x.d(u).race !== '엘프') return;
  u.upd = (u.upd || 0) + 2;
  const L = x.me.back.find(l => neuOf(x.prod(l)) === 1);
  if (L) { const p = x.prod(L); x.setProd(L, p.a, p.t + 1); }
} };
// 에피소드 1~15, 1레벨 대지속성 아이템
const EARTH1 = 'I00024 I00025 I00029 I00075 I00112 I00151 I00154 I00156 I00195 I00197 I00198 I00199 I00241 I00243 I00244 I00274 I00288 I00322 I00354 I00422 I00497 I00648 I00839 I00951 I00986'.split(' ');
Z.E00495 = { on: x => {
  const u = x.su; if (!u) return;
  const id = oneOf(x, EARTH1); x.equip(u, id);
  if (u.item?.id === id) x.foe.nextSoul.t += Math.max(0, x.nlen(x.S.cards[id]) - 1);
} };
Z.E00504 = { on: x => {
  const u = x.su; if (!u) return;
  const L = x.A.filter(a => a.lv <= u.lv);
  x.add(L, { ap: 1, dp: 1, hp: 1 }); x.grantOwn(L, '빙결공격');
}, skills: { 빙결공격: { on_attack_post: x => { const o = foeAlive(x); if (o && x.ap >= 1) x.status([o], '하급빙결', 2); } } } };
const poisonHit = (eq, st) => ({ on_attack_post: x => { const o = foeAlive(x); if (o && x.ap >= 1 && hasEq(x, o, ...eq)) x.status([o], st, 3); } });
const HIGH_POISON = poisonHit(['마법', '만능'], '상급중독');
Z.E00590 = { on: x => {
  const u = x.su; if (!u || !isAt(x, u, '숲')) return;
  const sk = skills(x, u);
  if (sk.includes('중급중독공격')) x.grantOwn([u], '상급중독공격', true, Infinity);
  else if (x.skill(u) === '일반공격') x.grantOwn([u], '중급중독공격', true, Infinity);
}, skills: { 중급중독공격: poisonHit(['장비', '야수'], '중급중독'), 상급중독공격: HIGH_POISON } };
Z.E00595 = { on: x => {
  const u = x.su; if (!u || !isAt(x, u, '빛') || !hasEq(x, u, '야수')) return;
  x.grantOwn([u], '마법매료');
  const e = x.B.at(-1); if (e) x.status([e], '마법화', 3);
}, skills: { 마법매료: { on_attack: x => {
  const o = foeAlive(x); if (!o || x.ap < 1 || !hasEq(x, x.self, '야수') || !hasEq(x, o, '마법')) return;
  const c = o.card, k = cost(x, c);
  if (x.me.hand.filter(Boolean).length >= x.S.opt.hand) return;
  c.costOv = { a: {}, t: k.t }; c.affOv = x.d(x.self).aff;
  const P = x.S.players[o.owner]; P.field[o.slot] = null; if (o.item) P.grave.push(o.item);
  x.addHand(x.me, c); x.fx.removed = true;
} } } };
Z.E00612 = { on: x => {
  const c = sc(x); if (!c || (c.kind === 'U' ? x.d(c).at : x.card(c.card).at) !== '암흑') return;
  const L = x.me.back.find(l => x.card(l).n === '영혼의집결지'); if (!L) return;
  const p = x.prod(L); x.setProd(L, p.a, p.t + 1);
  if (c.kind === 'U') c.upd = (c.upd || 0) + 1;
} };
Z.E00626 = { on: x => {
  const u = x.su; if (!u || !skills(x, u).some(s => s === '노화공격' || s === '약화공격')) return;
  x.grantOwn([u], '집단약화', true, Infinity);
}, skills: { 집단약화: { on_attack: x => { if (x.ap >= 1) x.add(x.B, { ap: -1, dp: -1 }); } } } };
Z.E00629 = { on: x => { const u = x.su; if (u && x.st(u, 'hp') >= 5) x.set([u], { ap: 0 }); } };
Z.E00658 = { on: x => { const u = x.su; if (u && x.st(u, 'hp') % 2 === 0) x.set([u], { ap: 0 }); } };
Z.E00705 = { on: x => {
  const u = x.su; if (!u) return;
  if (skills(x, u).includes('스피릿링크')) {
    if (x.foe.hand.filter(Boolean).length >= x.S.opt.hand) return;
    const c = u.card, k = cost(x, c), P = x.S.players[u.owner];
    c.costOv = { a: {}, t: k.t };
    P.field[u.slot] = null; if (u.item) P.grave.push(u.item);
    x.addHand(x.foe, c); resync(x);
  } else x.grantOwn([u], '스피릿링크', false, Infinity);
}, skills: { 스피릿링크: { on_destroy: x => {
  const o = x.A.find(a => a !== x.self && a.gsk?.name === '스피릿링크'); if (!o) return;
  x.kill([o]); if (!x.live(o)) x.summonAt(x.self.card.id, 'next');
} } } };
Z.E00715 = { on: x => { const u = x.su; if (u && hasEq(x, u, '장비')) x.grantOwn([u], '라이딩어택'); }, skills: { 라이딩어택: { on_attack: x => {
  if (x.ap < 1) return;
  const a = x.A.find(v => v.slot > x.self.slot && !v.acted && !x.stun(v));
  if (a) x.add([a], AH(x.self.lv));
} } } };
Z.E00725 = { on: x => {
  const u = x.su, a = x.me.field[0]; if (!u || !a || a === u) return;
  if (a.kind === 'M') x.grantOwn([u], '일루전디펜스', false);
  else if (u.lv > a.lv) x.cloneOn(u, a);
}, skills: { 일루전디펜스: { on_defend: x => exile(x, x.self) } } };
const dual = d => Object.values(d.cost?.a || {}).filter(v => v > 0).length >= 2;
Z.E00764 = { on: x => {
  const u = x.su; if (!u) return;
  if (dual(x.d(u))) { for (const e of x.B.slice(0, 2)) copyCoin(e, c => ({ ...c, op: '-' })); resync(x); }
  if (u.item && dual(x.card(u.item)) && x.B[0]) { const n = x.coins(x.B[0]); if (n) x.add([u], AH(n)); }
} };
Z.E00780 = { on: x => {
  const c = sc(x); if (!c) return;
  if (c.kind === 'M') { const e = x.B[0]; if (e) x.hp([e], c.lv || 0); return; }
  const e = x.entry(); if (!e || !dual(x.d(c))) return;
  x.add([c], AH(e.keep + 2));
  e.card.tmOv = '공격'; e.card.tmEnch = true;
} };
const zeroLand = x => {                                                        // ※ 0턴: 적 생성 무소울 ≥ 아군이면 LP0·무소울 생성 지형 1 파괴
  const sum = P => P.back.reduce((n, L) => n + neuOf(x.prod(L)), 0);
  if (sum(x.foe) >= sum(x.me)) x.dropLands(x.foe, L => !x.card(L).lp && neuOf(x.prod(L)) >= 1, 1);
};
Z.E00816 = { on: x => {
  const c = sc(x); if (!c || !['무', '없음', '', undefined].includes(c.kind === 'U' ? x.d(c).at : x.card(c.card).at)) return;
  const L = x.me.hand.filter(h => h && x.card(h).t !== 'L' && colOf(cost(x, h).a) > 0).slice(0, 2);
  for (const h of L) { const k = cost(x, h); h.costOv = { a: {}, t: k.t }; }
  if (!L.length && x.A[0]) { x.grantOwn([x.A[0]], '소울체인지/기선제압', true, Infinity); gsk2(x.A[0], { both: true }); }
}, end: zeroLand, skills: { '소울체인지/기선제압': {
  on_attack: x => {
    if (x.ap < 1) return;
    const h = x.me.hand.find(h => h && x.card(h).t !== 'L' && colOf(cost(x, h).a) > 0);
    if (h) h.costOv = { a: {}, t: cost(x, h).t };
  },
  on_defend: x => { if (x.other && x.other.lv <= x.self.lv) x.fx.reduce += 1; },
} } };

// ============================== 아이템 ==============================
Z.I00366 = { on_destroy: x => { x.me.lp += x.self.lv; } };
const neutralOf = (x, u) => { const s = x.soul(u); return Math.max(0, s.t - colOf(s.a)); };
Z.I01162 = {
  on_attack: x => { if (x.ap >= 1) x.fx.power = x.st(x.self, 'ap') + neutralOf(x, x.self); },
  on_kill: x => { if (x.live(x.self)) x.toColor(x.self); },
};
Z.I01589 = {
  on_defend: x => {
    if (!x.other) return;
    const ap = x.st(x.other, 'ap'), rest = Math.floor(ap / 2);
    x.fx.reduce += rest;
    const n = x.A.find(u => u.slot > x.self.slot);
    if (n && rest) { x.hp([n], rest); x.reap([n]); }
  },
};

export default Z;
