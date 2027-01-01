import { stN } from './stn.js';
// S3조: 남은 마법 2차 구현. custom_w.js와 같은 형식(x = effects.js customApi). 직접 정의 상태는 statuses, 직접 정의 기술은 skills
const P = {};
// 카드 글에 '화염공격기술부여'라고 적힌 아이템 / '매직랜드'라고 적힌 지형 (cards_full.csv)
const FIRE_ITEMS = new Set(["I00617","I00742","I00761","I00852","I00884","I00926","I00936","I00964","I00999","I01016","I01027","I01084","I01136","I01227","I01256","I01299","I01313","I01320","I01685"]);
const MAGIC_LANDS = new Set(["L00114","L00115","L00116","L00117","L00118","L00119","L00120","L00152","L00153","L00154","L00155","L00156","L00157","L00158","L00166","L00167","L00168","L00169","L00170","L00171","L00172","L00188","L00189","L00190","L00191","L00192","L00193","L00194","L00195","L00196","L00197","L00198","L00199","L00200","L00201","L00209","L00248","L00249","L00250","L00251","L00252","L00253","L00254","L00278","L00279","L00280","L00281","L00282","L00283","L00284"]);
const KS = ['ap', 'dp', 'hp'];
const sum = a => a.reduce((n, v) => n + v, 0);
const all = v => ({ ap: v, dp: v, hp: v });
const hc = Q => Q.hand.filter(Boolean);
const ht = (x, Q, t) => hc(Q).filter(c => x.card(c).t === t);
const hu = (x, Q) => ht(x, Q, 'U');
const lv = (x, c) => c.lvOv ?? x.card(c).lv ?? 0;
const nm = (x, u) => x.d(u).n;
const newCard = (x, id, o = {}) => ({ id, k: x.S.uid++, made: true, ...o });
const hst = (c, src, name, turns) => { c.hst = [...(c.hst || []).filter(s => s.name !== name), { name, turns, src }]; };
const hadd = (c, o) => { c.hadd = { ...c.hadd }; for (const [k, d] of Object.entries(o)) if (d) c.hadd[k] = (c.hadd[k] || 0) + d; };
const smod = (u, k, v) => { if (v) u.mods.push({ s: k, d: v, until: 'turn', src: 'st' }); };   // 상태가 주는 증감
const prodOf = (x, L) => L.prodOv || x.card(L).prod || { a: {}, t: 0 };
const cost = (x, u) => ({ a: { ...(x.d(u).cost?.a || {}) }, t: x.d(u).cost?.t || 0 });
// 필드 유닛의 레벨을 그 턴만 바꿈
const lvTurn = (u, n) => { if (u.lvBack == null) u.lvBack = u.lv; u.lv = Math.max(1, n); };
// 아이템 카드의 능력치(장착 때 붙는 값). 핸드 아이템용
const itemStats = (x, c) => { const o = { ap: 0, dp: 0, hp: 0 }; for (const r of x.S.effects?.[c.id] || []) if (r[0] === 'passive' && !r[1] && r[2] === 'equipped_unit' && /^(modify|set)_stats$/.test(r[3])) for (const m of String(r[4]).matchAll(/(ap|dp|hp)=([+-]?\d+)/g)) o[m[1]] += +m[2]; for (const k of KS) o[k] += c.plus?.[k] || 0; return o; };
// 장착 중인 아이템이 지금 주고 있는 값
const wornStats = u => { const o = { ap: 0, dp: 0, hp: 0 }; for (const m of u.mods) if (u.item && m.src === u.item.id && o[m.s] != null) o[m.s] = m.set != null ? m.set : o[m.s] + m.d; if (u.item) for (const m of u.mods) if (m.src === u.item.id && /^sym:/.test(m.s) && m.v != null && !o[m.s.slice(4)] && itemSymVal(u, m.s.slice(4))) o[m.s.slice(4)] = m.v; return o; };
// 아이템의 ★·▲·▼에 숫자가 붙어 있으면 그 숫자
const itemSymVal = () => true;
// 그 턴만 코인 칸을 '-n' 코인으로
const minusCoin = (x, u, n) => x.coinTurn([u], () => ({ op: '-', per: 1, n: Math.min(5, n) }));

// 합계 n을 앞 유닛부터 AP → DP 순서로 나눠 깎음(그 턴)
const drain = (x, L, n) => { for (const u of L) { if (n <= 0) break; const a = Math.min(n, x.st(u, 'ap')); n -= a; const d = Math.min(n, x.st(u, 'dp')); n -= d; if (a || d) x.add([u], { ap: -a, dp: -d }); } };
// 승천
P.M00270 = {
  activated: x => { const n = hc(x.me).length, gold = x.A.some(u => /^골드드래곤/.test(nm(x, u)));
    x.add(x.B, { ap: -n }); if (gold) x.add(x.B.slice(0, 2), { hp: -n }); x.grantOwn(x.A, '소울회수'); },
  // 소울회수: 처치한 유닛의 소환 소울을 다음 턴 소울에 더함
  skills: { 소울회수: { on_kill: x => { if (!x.other) return; const k = cost(x, x.other), Q = x.me.nextSoul; for (const [a, v] of Object.entries(k.a)) Q.a[a] = (Q.a[a] || 0) + v; Q.t += k.t; } } },
};
// 홀리크로스
P.M00318 = x => { const n = (x.me.deck0 ?? 0) - x.me.deck.length; if (n > 0) drain(x, x.B.filter(u => !x.eq(u, '야수') && ['장비', '마법', '만능'].some(e => x.eq(u, e))), n); };
// 아이언메이든
P.M00501 = x => { for (const u of x.B.filter(u => u.item)) { const n = Math.max(...Object.values(wornStats(u)).map(Math.abs)); if (n > 0) x.add([u], all(-n)); } };
// 마신의도움
P.M00719 = x => { const G = x.me.grave, i = G.findLastIndex(c => x.card(c).t === 'U'); if (i < 0) return; const [c] = G.splice(i, 1), n = lv(x, c);
  for (const u of x.A) { lvTurn(u, n); x.soulTurn(u, { a: { 불: n }, t: n }); } };
// 다크블라인드: 두 핸드 마법의 효과(카드)를 바꾸고 레벨·비용·발동시점은 그대로
P.M00835 = x => { const a = ht(x, x.me, 'M')[0], b = ht(x, x.foe, 'M')[0]; if (!a || !b) return;
  const keep = c => { const d = x.card(c); return { lvOv: c.lvOv ?? d.lv, lvPerm: true, costOv: c.costOv || d.cost, tmOv: c.tmOv || d.tm }; };
  const ka = keep(a), kb = keep(b), id = a.id; a.id = b.id; b.id = id; Object.assign(a, ka); Object.assign(b, kb); a.gone = b.gone = true; };
// 코인배니싱
P.M00875 = x => { if (sum(x.B.map(x.coins)) % 2) { for (const u of x.B) if (x.coins(u)) minusCoin(x, u, x.coins(u)); } else x.coinTurn(x.B, o => (o ? null : undefined)); };
// 전투혼란
P.M01994 = x => { for (const u of x.B) if (x.coins(u)) minusCoin(x, u, x.coins(u)); };
// 드림워터
P.M00912 = {
  activated: x => x.status(x.A, '드림워터', 3),
  statuses: { 드림워터: { on: x => { const u = x.self; if (x.eq(u, '장비')) smod(u, 'ap', 3); if (x.eq(u, '마법')) smod(u, 'dp', 3); if (x.eq(u, '야수')) smod(u, 'hp', 3); } } },
};
// 다크프레셔
P.M01006 = x => { const n = Math.floor(x.me.back.filter(L => x.card(L).at === '암흑').length / 5), T = x.B.slice(0, n); if (!T.length) return;
  x.status(T, '데스', 1); const id = x.idOf('해골묘지', 'L'); let k = T.length;
  for (let i = x.me.back.length - 1; i >= 0 && k > 0; i--) { const L = x.me.back[i]; if ((L.lpOv ?? x.card(L).lp) !== 1 || L.id === id) continue; L.id = id; delete L.prodOv; delete L.lpOv; k--; } };
// 밀어내기
P.M01087 = {
  activated: x => { const c = hu(x, x.foe)[0]; if (c) hst(c, 'M01087', '회피', 1); x.status(x.B.slice(0, 1), '회피', 1); },
  statuses: { 회피: { end: x => x.toDeck([x.self]) } },
};
// 명인의손길
P.M01134 = x => { const id = x.idOf('글레디에이터', 'U'); if (!id) return; x.me.hand.forEach((c, i) => { if (c && x.card(c).t === 'I') { const set = {}; for (const r of x.S.effects?.[c.id] || []) if (r[0] === 'passive' && !r[1] && r[2] === 'equipped_unit') { if (/^(set|modify)_stats$/.test(r[3])) for (const m of String(r[4]).matchAll(r[3] === 'set_stats' ? /(ap|dp|hp)=([★▲▼]?)(\d+)/g : /(ap|dp|hp)=([★▲▼])(\d+)/g)) set[m[1]] = +m[3]; const q = r[3] === 'set_symbol' && String(r[4]).match(/filter=(AP|DP|HP);amount=(\d+)/); if (q) set[q[1].toLowerCase()] = +q[2]; } const add = itemStats(x, c); for (const k in set) add[k] = 0; x.setHand(x.me, i, newCard(x, id, { hadd: add, ...(Object.keys(set).length && { hset: set }) })); } }); };   // '=숫자' 아이템은 그 값으로
// 블랙워터폴: 중독은 이번 턴에 발동하지 않고 다음 소울코스트부터
P.M01141 = x => { const t = x.B[1]; if (!t) return; const T = x.B.slice(0, 3);   // 앞에서부터 유닛 3(사이에 마법이 있어도, 원작)
  x.hp([t], x.empty(x.me));
  for (const u of T) { if (!x.live(u)) continue; if (u.st?.some(s => s.name === '상급중독')) continue; u.st = (u.st || []).filter(s => !/중독$/.test(s.name)); if (u.st.length >= 3) u.st.shift(); u.st.push({ name: '중급중독', left: 2, src: null, eid: null, n: 0, total: 2 }); x.S.log.push({ e: 'status', p: u.owner, slot: u.slot, name: '중급중독', turns: 2 }); } };
// 명검의위력
P.M01318 = {
  activated: x => x.status(x.A.filter(u => x.eq(u, '장비')), '강철제련', 4),
  statuses: { 강철제련: { on: x => smod(x.self, 'ap', 2 * ht(x, x.me, 'I').length) } },
};
// 재료채취
P.M01380 = x => { for (const u of x.B) { if (u.lv >= 5) { const k = cost(x, u), at = x.d(u).at; k.a[at] = (k.a[at] || 0) + 2; k.t += 2; lvTurn(u, u.lv + 2); x.soulTurn(u, k); } else lvTurn(u, u.lv - 2); } };
// 중요물품분실
P.M01482 = x => { const u = x.A.find(u => u.item); if (!u) return; const s = wornStats(u); x.breakItem(u); x.add(x.B.slice(0, 2), { ap: -Math.abs(s.ap), dp: -Math.abs(s.dp), hp: -Math.abs(s.hp) }); };
// 숲의보호(M01583·M01627): 전투·기술로 파괴되면 맨 뒤에 다시 생성. 지형 6 이상이면 1장 파괴하고 기술 유지, 아니면 일반공격으로
const forestGuard = {
  on_destroy: x => { const u = x.self; if (x.why === 'status') return; const G = x.me.grave, i = G.lastIndexOf(u.card); if (i < 0) return; const id = u.card.id, from = u.gsk?.from, keep = x.me.back.length >= 6;
    const F = x.me.field, at = F.findLastIndex(Boolean) + 1; if (at >= F.length) return; G.splice(i, 1); if (keep) x.land(x.me);
    const v = x.summonAt(id, 'last'); const w = F[at]; if (!w || w.kind !== 'U') return; w.gsk = keep ? { name: '숲의보호', rows: [], atk: false, left: 1, src: null, from } : { name: '일반공격', rows: [], atk: true, left: Infinity, src: null }; },
};
const forest = x => u => x.d(u).at === '숲';
P.M01583 = { activated: x => { if (!x.A.length || !x.A.every(forest(x))) return; x.grantOwn(x.A, '숲의보호', false); x.add(x.A, all(1)); }, skills: { 숲의보호: forestGuard } };
P.M01627 = { activated: x => { const L = x.A.filter(forest(x)); x.grantOwn(L, '숲의보호', false); x.add(L, { ap: 2, hp: 2 }); }, skills: { 숲의보호: forestGuard } };
// 일루젼트렌스
const atkSide = (x, u) => (u.gsk ? u.gsk.atk : !(x.S.effects?.[u.card.id] || []).some(r => ['on_defend', 'on_damaged', 'on_destroy'].includes(r[0])) || (x.S.effects?.[u.card.id] || []).some(r => ['on_attack', 'on_kill'].includes(r[0])));
P.M01668 = {
  activated: x => { for (const u of x.A.filter(u => x.d(u).race === '일루젼')) if (atkSide(x, u)) x.addOwn([u], '일루젼트렌스'); else x.grantOwn([u], '일루젼트렌스', false, Infinity); },
  skills: { 일루젼트렌스: { on_destroy: x => { const c = hu(x, x.me).find(c => x.card(c).race === '일루젼'); if (c) hadd(c, { ap: x.self.base.ap, hp: x.self.base.hp }); } } },
};
// 꼭두각시춤
P.M01678 = x => { const G = x.me.grave, n = Math.min(2, Math.floor(G.filter(c => x.card(c).t === 'U' && (x.card(c).eq || []).includes('마법')).length / 5));
  x.status(x.B.slice(0, n), '속박', 1); x.me.grave = G.filter(c => x.card(c).t !== 'U'); };
// 사자의샘
P.M01689 = {
  activated: x => { const L = x.A.filter(u => x.d(u).race === '비스트'); x.grantOwn(L, '강한공포·기선제압', true, Infinity); for (const u of L) if (u.gsk) u.gsk.both = true; x.add(L, { ap: 1, dp: 1 });
    if (x.handEmpty(x.me) > x.handEmpty(x.foe)) { const G = x.me.grave, i = G.findLastIndex(c => x.card(c).t === 'U'); if (i >= 0 && x.handEmpty(x.me)) { const [c] = G.splice(i, 1); x.addHand(x.me, c); } } },
  skills: { '강한공포·기선제압': {
    on_attack: x => { if (x.other && x.other.lv <= x.self.lv) x.fx.bonus += 2; },
    on_defend: x => { if (x.other && x.other.lv <= x.self.lv) x.fx.reduce += 1; },
  } },
};

// ---------- 2 ----------
// 필드에 새로 생긴 유닛 목록
const spawned = (Q, f) => { const was = new Set(Q.field); f(); return Q.field.filter(u => u && u.kind === 'U' && !was.has(u)); };
// 적(또는 아군) 유닛을 아군 필드 다음 위치로 옮김
const capture = (x, u) => { if (!x.live(u) || u.owner === x.me.i) return false; const F = x.me.field, i = F.findIndex((v, j) => !v && j > (x.mslot ?? -1)), at = i >= 0 ? i : F.findIndex(v => !v); if (at < 0) return false;
  x.S.players[u.owner].field[u.slot] = null; x.S.log.push({ e: 'fieldMove', p: u.owner, from: u.slot, to: at }); u.owner = x.me.i; u.slot = at; F[at] = u; return true; };
const toHandFree = x => x.handEmpty(x.me) > 0;
// 함락
P.M01750 = x => { const m = x.magics(x.foe)[0]; if (!m) return; const n = x.me.grave.filter(c => x.card(c).t === 'I' && x.card(c).at === '금속').length, L = x.card(m.card).lv || 0;
  if (L > n * 2 || x.handEmpty(x.foe) <= 0) return; x.foe.field[m.slot] = null; x.addHand(x.foe, x.cardAt(m.card.id, Math.ceil(L / 2)));
  for (const u of x.A.filter(u => !u.item).slice(0, L)) { const i = x.me.grave.findIndex(c => x.card(c).t === 'I'); if (i < 0) break; const [c] = x.me.grave.splice(i, 1); x.equip(u, c.id); } };
// 알리바이
P.M01775 = {
  activated: x => x.status(x.A.slice(0, 1), '정예', 3),
  statuses: { 정예: { on: x => { const u = x.self, s = x.state; if (s.val == null) s.val = Math.min(10, Math.max(0, ...Object.values(x.me.soul.a))); const n = s.val; if (!n) return; smod(u, 'ap', n); smod(u, 'hp', n); const k = cost(x, u), g = Math.min(n, 10 - u.lv); if (g <= 0) return; k.t += g; lvTurn(u, u.lv + g); x.soulTurn(u, k); if (!x.d(u).at || ['없음', '무'].includes(x.d(u).at)) { u.updBack ??= u.upd || 0; u.upd = (u.upd || 0) + g; } } } },
};
// 선전포고
P.M01800 = {
  activated: x => { const a = x.A[0]; if (!a) return; x.grantOwn([a, ...x.B.filter(u => u.lv > a.lv)], '결투공격', true, Infinity); },
  skills: { 결투공격: { on_attack: x => { if (x.ap >= 1 && x.other) x.fx.bonus += x.other.gsk?.name === '결투공격' ? 3 : -3; } } },
};
// 미흡한사령술
P.M01832 = {
  activated: x => x.grantOwn(x.A.slice(0, 1), '패러사이트', false),
  skills: { 패러사이트: { on_destroy: x => { const n = x.self.lv >= 5 ? 3 : x.self.lv >= 3 ? 2 : 1; x.make('패러사이트웜', 'next', n); } } },
};
// 일루젼디펜스: 방어하면 그 유닛을 게임에서 삭제(소각장에도 가지 않음)
const illusionDef = { on_defend: x => { const u = x.self; if (!x.live(u)) return; const Q = x.me; Q.field[u.slot] = null; u.dead = true; if (u.item) { Q.grave.push(u.item); x.S.log.push({ e: 'itemGone', p: Q.i, id: u.item.id }); } x.S.log.push({ e: 'destroy', p: Q.i, slot: u.slot, id: u.card.id, why: 'removed' }); } };
const ILL = '일루젼디펜스';
// 환영
P.M01840 = { activated: x => { const c = hu(x, x.me)[0]; if (!c) return; if (x.handNeutral(c) !== (x.me.soul.a.물 || 0)) return;
  x.grantOwn(spawned(x.me, () => x.summonAt(c.id, 'next')), ILL, false, Infinity); }, skills: { [ILL]: illusionDef } };
// 소울추출
P.M02029 = { activated: x => { if (x.A.length >= x.B.length) return; const u = x.A.findLast(u => !u.item); if (!u) return; x.grantOwn(spawned(x.me, () => x.summonAt(u.card.id, 'last')), ILL, false, Infinity); }, skills: { [ILL]: illusionDef } };
// 스피릿애로우
P.M03353 = { activated: x => { const L = x.A.filter(u => ['아바타', '스피릿'].includes(x.d(u).race)); if (!L.length) return; const n = new Set(L.map(u => x.d(u).at)).size; x.add(L, { ap: n, hp: n });
  const s = sum(L.map(u => u.lv)), t = x.B.filter(u => u.lv <= s).sort((a, b) => b.lv - a.lv)[0]; if (t) x.grantOwn([t], ILL, false); }, skills: { [ILL]: illusionDef } };
// 카운터킥
P.M03746 = { activated: x => { const me = x.A.find(u => x.d(u).race === '미어캣' && x.d(u).aff === '헬시리온'); if (!me) return;
  x.add([me], { hp: [...x.hand(x.me), ...x.A.map(x.d)].filter(d => d.t === 'U' && d.race === '미어캣').length }); x.grantOwn(x.B, ILL, false); }, skills: { [ILL]: illusionDef } };
// 뒤늦은도착
const contractHand = x => hc(x.me).find(c => c.hst?.some(s => s.name === '계약' && s.src === 'M01871'));
P.M01871 = {
  activated: x => { const c = hu(x, x.me)[0]; if (c) hst(c, 'M01871', '계약', 3); x.status(x.A.slice(0, 1), '계약', 3); x.status(x.A.slice(0, 1), '계약해지', 3); },
  statuses: {
    계약: { on: x => { const c = contractHand(x); if (c) smod(x.self, 'ap', x.base(x.card(c)).ap); } },
    계약해지: { end: x => { const u = x.self; if (!x.live(u)) return; x.vanishSelf = true; x.kill([u]); if (x.live(u)) return; const c = contractHand(x), F = x.me.field, at = F.findLastIndex(Boolean) + 1; if (!c || at >= F.length) return;
      x.me.hand[x.me.hand.indexOf(c)] = null; c.hst = c.hst.filter(s => s.name !== '계약'); if (!c.hst.length) delete c.hst; x.summonAt(c.id, 'last', { card: c }); const w = F[at]; if (w?.kind === 'U') { w.acted = false; x.handExtras(w, c); } } },
  },
};
// 욕망의시련
const giveCoin = n => ({ on_destroy: x => { const t = x.A.find(u => u !== x.self && u.slot > x.self.slot && !u.acted && !x.stun(u)); if (t) x.coin([t], n); } });
P.M01885 = { activated: x => { const u = x.A[0]; if (u) x.grantOwn([u], u.lv <= 3 ? '중급코인양도' : '상급코인양도', false); }, skills: { 중급코인양도: giveCoin(2), 상급코인양도: giveCoin(3) } };
// 색다른친구
P.M01930 = {
  activated: x => { if (x.A.length && x.A.every(u => x.d(u).at === '숲')) stN(x, x.A, 2, '우정', 2); },
  statuses: { 우정: { on: x => { const u = x.self, n = [...x.A, ...x.B].filter(v => v !== u && x.kind(v) !== x.kind(u)).length; smod(u, 'ap', n); smod(u, 'hp', n); } } },
};
// 댄스강습소
P.M01941 = {
  activated: x => { const L = x.A.filter(u => x.d(u).aff === '노블'); x.coinTurn(L, (o, k) => (k === 'ap' && o ? { ...o, op: 'x', n: Math.min(5, o.n + 1) } : undefined)); x.grantOwn(L, '매료공격'); },
  skills: { 매료공격: { on_attack_post: x => { if (x.other && x.live(x.other) && !x.fx.hpDmg && !x.fx.dpDmg) x.set([x.other], { ap: 0 }); } } },
};
// 폭약화
P.M01971 = x => { let n = x.A.filter(u => u.item).length + 1; for (const c of hu(x, x.foe)) { if (n <= 0) break; if (!c.gear) { c.gear = 'I00844'; n--; } } };
// 용의공포
P.M02004 = {
  activated: x => { const d = x.hand(x.me).find(d => d.t === 'U' && d.race === '드래곤'); if (d) x.status(x.B.filter(u => u.lv <= d.lv), '피어', 2); },
  statuses: { 피어: { on: x => { const u = x.self, b = { ap: x.raw(u, 'ap'), dp: x.raw(u, 'dp'), hp: x.raw(u, 'hp') }; u.mods.push({ s: 'ap', set: b.dp, until: 'turn', src: 'st' }, { s: 'dp', set: b.hp, until: 'turn', src: 'st' }, { s: 'hp', set: b.ap, until: 'turn', src: 'st' }); u.dmg = 0; } } },
};
// 골렘조종
P.M02015 = x => { const n = x.foe.soul.t, name = n === 0 ? '골렘' : n % 2 ? '콜로서스' : '스톤골렘'; x.status(spawned(x.foe, () => x.make(name, 'empty', 1, false, x.foe.i)), '속박', 1); };
// 이방인포획
P.M02053 = x => { const e = x.A.find(u => x.d(u).race === '엘프'); if (!e || !toHandFree(x)) return; x.toHand([e]); const t = x.B.at(-1); if (!t) return; x.status([t], '속박', 1); capture(x, t); };
// 버블팝
P.M02091 = {
  activated: x => x.status(x.B.slice(-1), '버블', 2),
  statuses: { 버블: { end: x => x.morphTo(x.self, 'M02091') } },
};
// 망각의고리
P.M02124 = x => { const a = x.A.at(-1), b = x.B.at(-1); if (!a) return; x.status([a], '속박', 1); if (b) { x.status([b], '속박', 1); capture(x, b); } };
// 얼루링세이렌
P.M02136 = x => { const s = sum(x.A.filter(u => x.d(u).race === '머메이드').map(u => u.lv)), t = x.B.find(u => u.lv < s); if (!t) return; x.status([t], '속박', 1); x.toBack([t]); t.acted = true; };
// 급속성장
const neu = (x, L) => prodOf(x, L).t;
const addNeu = (x, L, n) => { const p = prodOf(x, L); L.prodOv = { a: { ...p.a }, t: p.t + n }; };
P.M02172 = x => { const c = ht(x, x.me, 'L').find(c => x.card(c).at === '숲'); if (c) { c.id = x.idOf('고대의정글', 'L'); c.made = true; delete c.lpOv; delete c.prodOv; }
  const L = x.me.back.find(L => neu(x, L) >= 1); if (!L) return; let n = 1;
  if (x.mu(x.me) >= 1) { const d = ht(x, x.me, 'L').find(d => d !== c && x.card(d).at === '숲' && (d.lpOv ?? x.card(d).lp ?? 0) < 3); if (d) { x.me.hand[x.me.hand.indexOf(d)] = null; n++; } }
  addNeu(x, L, n); };

// ---------- 3 ----------
// 에피소드 1~4 마법 / 금속속성 유닛 (cards_full.csv의 에피소드 열)
const EP4_MAGIC = new Set(["M00001","M00002","M00003","M00004","M00005","M00006","M00007","M00008","M00009","M00010","M00011","M00012","M00013","M00014","M00015","M00016","M00017","M00018","M00019","M00020","M00021","M00022","M00023","M00024","M00025","M00026","M00027","M00028","M00029","M00030","M00031","M00032","M00033","M00034","M00035","M00036","M00037","M00038","M00039","M00040","M00041","M00042","M00043","M00044","M00045","M00046","M00047","M00048","M00049","M00050","M00051","M00052","M00053","M00054","M00055","M00056","M00057","M00058","M00059","M00060","M00061","M00062","M00063","M00064","M00065","M00066","M00067","M00068","M00069","M00071","M00072","M00073","M00074","M00075","M00076","M00077","M00078","M00079","M00080","M00081","M00082","M00083","M00084","M00085","M00086","M00087","M00088","M00089","M00090","M00091","M00092","M00093","M00094","M00095","M00096","M00097","M00098","M00099","M00100","M00101","M00102","M00103","M00104","M00105","M00106","M00107","M00108","M00109","M00110","M00111","M00112","M00113","M00114","M00115","M00116","M00117","M00118","M00119","M00120","M00121","M00122","M00123","M00124","M00125","M00126","M00127","M00128","M00129","M00130","M00131","M00132","M00133","M00134","M00135","M00136","M00137","M00138","M00139","M00140","M00141","M00142","M00143","M00144","M00145","M00146","M00147","M00148","M00149","M00150","M00152","M00153","M00154","M00155","M00156","M00157","M00158","M00159","M00160","M00161","M00162","M00163","M00164","M00165","M00166","M00167","M00168","M00169","M00170","M00171","M00172","M00173","M00174","M00175","M00176","M00177","M00178","M00179","M00180","M00181","M00182","M00183","M00184","M00185","M00186","M00187","M00188","M00189","M00190","M00191","M00192","M00193","M00194","M00195","M00196","M00197","M00198","M00199","M00200","M00201","M00202","M00203","M00204","M00206","M00207","M00208","M00209","M00210","M00211","M00213","M00214","M00215","M00216","M00217","M00218","M00219","M00220","M00221","M00222","M00223","M00224","M00225","M00226","M00227","M00228","M00229","M00230","M00231","M00232","M00233","M00234","M00235","M00238","M00240","M00241","M00242","M00243","M00244","M00245","M00246","M00247","M00248","M00249","M00271","M00272","M00273","M00274","M00275","M00276","M00277","M00278","M00279","M00280","M00281","M00282","M00283","M00284","M00285","M00286","M00287","M00288","M00289","M00290","M00291","M00292","M00293","M00294","M00295","M00296","M00297","M00298","M00299","M00300","M00301","M00302","M00303","M00304","M00305","M00306","M00307","M00308","M00309","M00310","M00311","M00312","M00313","M00314","M00315","M00316","M00317","M00318","M00319","M00320","M00321","M00322","M00323","M00324","M00325","M00326","M00327","M00328","M00329","M00330","M00331","M00332","M00333","M00334","M00335","M00336","M00337","M00338","M00339","M00340","M00341","M00342","M00343","M00344","M00345","M00346","M00347","M00348","M00349","M00350","M00351","M00352","M00353","M00354","M00355","M00356","M00357","M00358","M00359","M00360","M00361","M00362","M01992","M01993","M01994","M01995","M01996","M01997"]);
const EP4_METAL = new Set(["U00059","U00060","U00061","U00062","U00067","U00068","U00069","U00079","U00080","U00096","U00097","U00098","U00099","U00105","U00107","U00142","U00143","U00144","U00145","U00146","U00147","U00148","U00161","U00197","U00198","U00199","U00200","U00201","U00202","U00203","U00204","U00245","U00246","U00247","U00248","U00249","U00250","U00251","U00252","U00264","U00310","U00311","U00312","U00313","U00315","U00316","U00317","U00318","U00343","U00346","U00352","U00375","U00376","U00377","U00378","U00379","U00394","U00414","U00415","U00416","U00417","U00418","U00433","U00440","U00447","U00456","U00477","U00478","U00479","U00480","U00481","U00496","U00553","U00560","U00587","U00588","U00589","U00590","U00591","U00592","U00629","U00630","U00631","U00632","U00633","U00649","U00676","U00677","U00678","U00679","U00680","U00681","U00698","U00725","U00726","U00727","U00728","U00729","U00730","U00747","U03924","U04355","U05568"]);
// 유물발굴
P.M02179 = x => { const n = x.hand(x.me).filter(d => d.n === '미궁배회').length + x.grave(x.me, '미궁배회') + 1, H = x.A.filter(u => x.d(u).aff === '헬시리온'), src = (H[0]?.coinEff || H[0]?.coin)?.ap; if (!H.length) return;
  const T = x.B.slice(0, n); x.coinTurn(T, () => (src ? { ...src } : null)); const L = H.slice(0, T.length); x.grant(L, '일격필살'); x.status(L, '중급생명회복', 2); };
// 블러디레이지
const framed = { on: x => { x.self.kills = (x.self.kills || 0) + 1; } };   // 원작: 거는 즉시 1킬, 매턴 1킬
P.M02194 = { activated: x => { const u = x.A.find(u => x.d(u).at === '불'); if (!u) return; for (const n of ['광폭화', '누명', '데스']) if (x.live(u)) x.status([u], n, 3); }, statuses: { 누명: framed } };
// 자연의주술
P.M02223 = {
  activated: x => { if (x.turn % 2) x.status(x.A.slice(0, 2), '자연의주술', 1); else x.status(x.B.slice(0, 2), '자연의주술', 2); },
  statuses: { 자연의주술: { end: x => { const u = x.self; if (!x.live(u)) return; const Q = x.me; x.kill([u]); if (!x.live(u)) x.newLand(Q, '요정의도시'); } } },
};
// 장비파괴
P.M02227 = {
  activated: x => x.status(x.B, '장비파괴', 3),
  statuses: { 장비파괴: { on: x => { const u = x.self; if (!u.item) return; const d = x.card(u.item); smod(u, 'ap', -x.nlen(d)); smod(u, 'dp', -(u.item.lvOv ?? d.lv ?? 0)); } } },
};
// 길들이기
P.M02232 = x => { const t = x.B[0]; if (!t || !x.eq(t, '야수') || t.lv > (x.me.soul.a.빛 || 0)) return; x.status([t], '속박', 1); capture(x, t); };
// 천사의위로
P.M02282 = x => { const a = x.A.find(u => x.d(u).race === '엔젤'); if (!a || !toHandFree(x)) return; x.toHand([a]); const t = x.B.slice().sort((p, q) => p.lv - q.lv)[0]; if (t) { x.status([t], '속박', 1); capture(x, t); } };
// 유적의지킴이
P.M02288 = {
  activated: x => { const G = x.A.filter(u => x.d(u).race === '골렘'); for (const u of G.filter(u => !u.item)) x.status([u], '에메스', x.raw(u, 'dp') <= 2 ? 3 : 2);
    if (!G.length) return; const kinds = new Set(G.flatMap(u => x.d(u).eq || [])).size; x.dmg(x.B.slice(0, G.length + 1), G.length + kinds, 'DP→HP'); },
  statuses: { 에메스: { on: x => { const u = x.self; if (x.d(u).race !== '골렘' || u.item) return; const n = x.st(u, 'dp'); smod(u, 'ap', n); smod(u, 'hp', n); } } },
};
// 염탐
P.M02294 = {
  activated: x => { const t = x.B.slice().sort((p, q) => (q.kills || 0) - (p.kills || 0))[0]; if (t) for (const n of ['누명', '광폭화', '잠입']) if (x.live(t)) x.status([t], n, 3); },
  statuses: { 누명: framed, 잠입: { on: x => { const n = x.self.kills || 0; if (!n) return; for (const v of x.A.filter(v => v !== x.self)) { smod(v, 'ap', -n); smod(v, 'hp', -n); } for (const v of x.A) if (v !== x.self && x.st(v, 'hp') <= 0) x.kill([v]); } } },
};
// 속박의결계
P.M02295 = x => { const t = x.B[0]; if (!t) return; const G = x.me.grave; if (x.graveN(x.me, d => d.t === 'M') < t.lv) return; x.burn(x.me, d => d.t === 'M', t.lv); x.status([t], '속박', 1); };
// 안개의미로숲
P.M02343 = {
  activated: x => { const L = Math.ceil(x.me.back.length / 3), n = x.me.back.filter(c => x.card(c).at === '숲').length; if (!n) return;
    x.status(x.A.some(u => nm(x, u) === '작은요정') ? x.B.filter(u => u.lv >= x.A.length) : x.B.filter(u => u.lv >= L), '업보', n); },
  statuses: { 업보: { on: x => { const u = x.self, d = Math.abs((x.state.total === Infinity ? 9 : x.state.total) - x.st(u, 'ap')); smod(u, 'hp', -d); } } },
};
// 스며드는위험
P.M02345 = {
  activated: x => x.status(x.A.filter(forest(x)), '클론', 2),
  statuses: { 클론: { end: x => { const u = x.self; if (!x.live(u)) return; x.summonAt(u.card.id, 'last'); x.land(x.me); } } },
};
// 열번째실험자
const setNormal = (x, u, left = Infinity) => { u.gsk = { name: '일반공격', rows: [], atk: true, left, src: null }; };
P.M02357 = {
  activated: x => { const L = x.A.filter(u => x.skill(u).split('/').includes('증오능력')); if (!L.length) return; for (const u of x.B.slice(0, L.length + 1)) setNormal(x, u, 1); x.grantOwn(L, '증오확산', false); },
  // 방어시 자신을 공격한 유닛과 그 다음 행동 가능한 적 유닛 1은 AP/DP/HP -1
  skills: { 증오확산: { on_defend: x => { if (!x.other) return; const t = x.B.find(v => v !== x.other && !v.acted && !x.stun(v)); x.add([x.other, t].filter(Boolean), all(-1)); } } },
};
// 소년의지루함
P.M02362 = {
  activated: x => { for (const u of [...x.A, ...x.B]) { if (x.skill(u) === '일반공격') continue; x.status([u], atkSide(x, u) ? '하급분노' : '테디어스', 2); } },
  statuses: { 테디어스: { on: x => { x.grant([x.self], '솔감소', x.state.n === 1 ? 'n_turns:1' : 'n_turns:2'); smod(x.self, 'rate', 0.2); } } },
};
// 여신의분노
P.M02372 = x => { const c = ht(x, x.me, 'M').find(c => EP4_MAGIC.has(c.id)); if (!c) return; const at = x.card(c).at, n = Math.ceil(lv(x, c) / 2), slot = x.me.hand.indexOf(c);
  x.me.hand[slot] = null; let k = 0; for (let i = 0; i < x.me.hand.length && k < 2; i++) if (i !== slot && !x.me.hand[i]) { x.setHand(x.me, i, newCard(x, c.id, { lvOv: n, lvPerm: true, costOv: { a: { [at]: n }, t: n } })); k++; } };
// 환영검술
P.M02388 = x => { const u = x.A[0]; if (!u || !EP4_METAL.has(u.card.id)) return; const id = u.card.id, turns = x.me.field.filter(Boolean).length + x.selfOut() - 1;
  x.kill([u]); if (x.live(u) || turns <= 0) return; const made = []; for (let i = 0; i < x.me.field.length; i++) if (!x.me.field[i]) made.push(...spawned(x.me, () => x.make(x.S.cards[id].n, 'empty', 1, false, x.me.i, id))); x.status(made, '데스', turns); };
// 동쪽해안도시
const SEA = d => d.aff === '파이레트' || d.aff === '세일러';
P.M02399 = {
  activated: x => { const U = [...x.hand(x.me).filter(d => d.t === 'U'), ...x.A.map(x.d)]; if (!U.length || !U.every(SEA)) return; x.status(x.A, '약탈', 2);
    const n = x.A.length, c = hu(x, x.me).find(c => x.nlen(x.card(c)) <= n && x.card(c).aff === '파이레트'), F = x.me.field, at = F.findLastIndex(Boolean) + 1; if (!c || at >= F.length) return;
    x.me.hand[x.me.hand.indexOf(c)] = null; x.summonAt(c.id, 'last', { card: c }); const w = F[at]; if (w?.kind === 'U') x.handExtras(w, c); },
  statuses: { 약탈: {
    on: x => { const u = x.self, s = x.state; if (!s.sym0) s.sym0 = { ...u.sym }; for (const k of KS) if (u.sym[k] === '★' || u.sym[k] === '▼') u.sym = { ...u.sym, [k]: '' };
      x.coinTurn([u], o => (o && (o.op === '-' || o.op === '=') ? { ...o, op: '+' } : undefined)); const n = x.coins(u); smod(u, 'ap', n); smod(u, 'hp', n); },
    end: x => { if (x.state.sym0) x.self.sym = x.state.sym0; } } },
};
// 수련의폭포
const HEL = d => d.aff === '헬시리온';
P.M02402 = {
  activated: x => { const U = [...x.hand(x.me).filter(d => d.t === 'U'), ...x.A.map(x.d)]; if (!U.length || !U.every(HEL)) return; x.status(x.A, '용맹', 3);
    const n = sum(x.A.map(u => x.coinN(u, 'ap'))); x.pool(x.B.slice(0, 2), n, 'DP→HP'); },
  statuses: { 용맹: { on: x => { const n = x.colored(x.self); smod(x.self, 'ap', n); smod(x.self, 'hp', n); } } },
};
// 공주의침실
P.M02403 = {
  activated: x => { const U = [...x.hand(x.me).filter(d => d.t === 'U'), ...x.A.map(x.d)]; if (!U.length || !U.every(d => d.aff === '가드')) return;
    for (let k = Math.floor(x.me.back.length / 3); k > 0; k--) { const L = spawned(x.me, () => x.make('아르미람', 'last', 1, false, x.me.i, 'U01572')); if (!L.length) break; setNormal(x, L[0]); x.status(L, '빛의각성', 2); } },
  statuses: { 빛의각성: { on: x => { const u = x.self; u.mods.push({ s: 'dp', set: x.handEmpty(x.me), until: 'turn', src: 'st' }); smod(u, 'hp', hc(x.me).length); }, end: x => x.morphTo(x.self, 'U00601') } },
};
// 화염주입
P.M02409 = {
  activated: x => { x.status(x.A.filter(u => x.d(u).at === '불' && x.eq(u, '장비')), '화염무기', 3); x.status(x.B.slice(-1), '킨들링', 3); },
  statuses: {
    화염무기: { on: x => { smod(x.self, 'ap', 1); smod(x.self, 'hp', 1); x.grantOwn([x.self], '화염확산', true, x.state.n === 1 ? 1 : 2); } },
    킨들링: { on: x => { const v = 5 - (x.state.left + 1); if (v > 0) { smod(x.self, 'dp', -v); smod(x.self, 'hp', -v); } } },
  },
  skills: { 화염확산: { on_attack: x => { if (x.ap >= 1 && x.other && x.live(x.other)) x.add([x.other], x.has(x.other, '킨들링') ? all(-2) : { dp: -2 }); } } },
};
// 왕국의결혼식
P.M02420 = x => { const u = x.A[0]; if (!u) return; const F = x.foe.field, at = F.findLastIndex(Boolean) + 1; if (at >= F.length) return; const n = x.d(u).cost?.a?.대지 || 0, T = x.B.slice(0, 3), desert = x.d(u).aff === '사막왕국';
  x.me.field[u.slot] = null; x.S.log.push({ e: 'fieldMove', p: x.me.i, from: u.slot, to: at }); u.owner = x.foe.i; u.slot = at; F[at] = u;
  if (n) { x.add(T, all(-n)); x.me.nextSoul.t += n; } if (desert) x.status([u], '속박', 2); };

// ---------- 4 ----------
// 속박(카드 글): 소울코스트마다(상태가 끝나는 소울코스트 포함) 상대 필드 맨 뒤로 이동
const move = (S, u) => { const from = S.players[u.owner], to = S.players[1 - u.owner]; if (from.field[u.slot] !== u) return; const at = to.field.findLastIndex(Boolean) + 1; if (at >= to.field.length) return;
  from.field[u.slot] = null; S.log.push({ e: 'fieldMove', p: from.i, from: u.slot, to: at }); u.owner = to.i; u.slot = at; to.field[at] = u; };
const later = x => { const S = x.S, u = x.self; (S.after = S.after || []).push(() => move(S, u)); };
const bind = { on: x => { if (x.state.n > 1) later(x); }, end: later };
const nextAct = (x, L, u) => L.find(v => v !== u && v.slot > u.slot && !v.acted && !x.stun(v));
const neutralOf = k => (k?.t || 0) - sum(Object.values(k?.a || {}));
// 라바케이지
const kindle = { on: x => { const v = 5 - (x.state.left + 1); if (v > 0) { smod(x.self, 'dp', -v); smod(x.self, 'hp', -v); } } };
P.M02429 = {
  activated: x => { const c = hu(x, x.me).find(c => x.card(c).at === '불'); if (!c) return; const k = c.costOv || x.card(c).cost, n = k?.a?.불 || 0; if (!n) return; const a = { ...k.a }; delete a.불; c.costOv = { a, t: k.t }; x.status(x.B.slice(0, n), '킨들링', 3); },
  statuses: { 킨들링: kindle },
};
// 악마수업시간
P.M02431 = {
  activated: x => { const n = x.A.filter(u => x.d(u).race === '데몬').length; if (n) x.status(x.B.slice(-n), '데모닉', 3); },
  statuses: { 데모닉: { on: x => { const u = x.self; if (x.state.n === 1) x.state.race0 = u.raceOv || null; u.raceOv = '데몬'; const n = x.B.filter(v => x.d(v).race === '데몬').length; smod(u, 'dp', -n); },
    end: x => { if (x.state.race0) x.self.raceOv = x.state.race0; else delete x.self.raceOv; } } },
};
// 디멘션쉬프트
const relevel = (x, c, n) => { const d = n - lv(x, c), k = c.costOv || x.card(c).cost || { a: {}, t: 0 }, at = x.card(c).at, a = { ...k.a }; let t = k.t;
  if (d > 0) { if (at && at !== '무' && at !== '없음') a[at] = (a[at] || 0) + d; t += d; } else for (let i = d; i < 0; i++) { if (t > sum(Object.values(a))) t--; else { const key = Object.keys(a).find(q => a[q] > 0); if (!key) break; a[key]--; t--; } }
  c.lvOv = n; c.lvPerm = true; c.costOv = { a, t }; };
P.M02455 = {
  activated: x => { for (const Q of [x.me, x.foe]) { const c = hc(Q)[0]; if (!c) continue; const m = x.nlen(x.card(c)), at = x.card(c).at; c.lvOv = m; c.lvPerm = true; c.costOv = { a: at && at !== '무' && at !== '없음' ? { [at]: m } : {}, t: m }; if (x.card(c).t === 'U') x.setHandUp(c, 0);   /* 모두 자기 속성 소울이 됨(원작) */ if (Q === x.me && x.card(c).t === 'U') hst(c, 'M02455', '중급열사', 3); } },
  statuses: { 중급열사: { on: x => summerMid(x) } },
};
// 중급열사: 유소울(없으면 무소울) 1 제거, 유지비 +1, DP -1
const summerMid = x => { const u = x.self, k = cost(x, u); if (u.soulOv) { k.a = { ...u.soulOv.a }; k.t = u.soulOv.t; } if (k.t > 1) { const c = Object.keys(k.a).find(q => k.a[q] > 0); if (c) k.a[c]--; k.t--; u.soulOv = k; } u.upd = (u.upd || 0) + 1; x.add([u], { dp: -1 }); };
// 도서검색
P.M02465 = {
  activated: x => { const t = x.B.find(u => u.item?.id === 'I00882'); if (t) { x.status([t], '속박', 1); capture(x, t); return; }
    const u = x.B[0]; if (!u) return; x.equip(u, 'I00882'); const n = x.srcLv() + 1; if (n > x.turn % 10) return; const i = x.me.hand.findIndex(c => !c); if (i >= 0) x.setHand(x.me, i, x.cardAt('M02465', n)); },
  statuses: { 속박: bind },
};
// 무도회준비
P.M02500 = { activated: x => x.grantOwn(x.A.filter(u => x.eq(u, '장비')), '사교댄스', false), skills: { 사교댄스: { on_defend: x => { if (x.other && x.eq(x.other, '장비')) x.fx.noAp = true; } } } };
// 교감
P.M02515 = x => { const m = x.magics(x.foe)[0]; if (m) { if (m.card.id !== 'M02515') x.cast(m.card.id); return; } const n = Math.min(10, x.me.soul.a.금속 || 0), i = x.me.hand.findIndex(c => !c); if (n > 0 && i >= 0) x.setHand(x.me, i, x.cardAt('M02515', n)); };
// 음성장부기입
const SPGEM = (G => ({ has: s => G.has(String(s).toUpperCase()) }))(new Set(['오천만SP', '삼천만SP', '천만SP', '오백만SP', '삼백만SP', '백만SP', '오십만SP', '삼십만SP', '십만SP', '오만SP', '삼만SP', '일만SP', '오천SP', '삼천SP', '일천SP', '탄자나이트', '다이아몬드', '루비', '에메랄드', '사파이어', '토파즈'].map(s => s.toUpperCase())));   // 카드 이름은 '삼백만sp'처럼 소문자
const isGem = (x, c) => SPGEM.has(x.card(c).n.toUpperCase());
const broker = (x, u) => ['브로커', '콜렉터', '갬블러'].includes(x.d(u).aff);
P.M02544 = {
  activated: x => { const L = x.A.filter(u => broker(x, u)); for (let i = 0; i < L.length; i++) x.me.grave.push(newCard(x, 'I00401')); x.status(L.filter(u => !x.has(u, '재력충만')), '재력충만', 2); },
  statuses: { 재력충만: { on: x => { const u = x.self, n = Math.min(10, x.me.grave.filter(c => x.card(c).t === 'I' && isGem(x, c)).length); smod(u, 'ap', n); smod(u, 'hp', n); if (u.item && isGem(x, u.item)) smod(u, 'rate', 0.1); } } },
};
// 괴력발산
P.M02557 = x => { const U = [...x.hand(x.me).filter(d => d.t === 'U'), ...x.A.map(x.d)]; if (!U.length || !U.every(d => d.race === '뮤턴트')) return; x.status(x.A, '돌연변이', hc(x.me).length % 2 === hc(x.foe).length % 2 ? 3 : 1); };
// 여왕의명령
const POISON = { 하급중독: '중급중독', 중급중독: '상급중독', 상급중독: '상급중독' };
P.M02576 = {
  activated: x => { const G = x.A.filter(u => x.d(u).race === '버그'); x.addOwn(G, '동귀어진'); for (const u of G) for (const s of u.xsk || []) if (s.name === '동귀어진') s.turn = true; if (!x.A.some(u => x.d(u).aff === '로드')) return;
    for (const u of x.B.slice(0, 2)) { const old = u.st?.find(s => POISON[s.name]); if (old) u.st = u.st.filter(s => s !== old); x.status([u], old ? POISON[old.name] : '하급중독', 3); } },
  skills: { 동귀어진: { on_defend: x => { const u = x.self; if (!x.other || !x.live(u)) return; const n = sum(KS.map(k => x.raw(u, k))); x.fx.noAp = true; x.fx.bonus = 0; x.dmg([x.other], n, 'DP→HP'); x.vanish([u]); } } },
};
// 화염무기발견
P.M02584 = x => { let n = 0; x.me.hand.forEach((c, i) => { if (!c || !FIRE_ITEMS.has(c.id)) return; x.setHand(x.me, i, newCard(x, 'U03750', { gear: c.id, gearPlus: c.plus })); n++; });
  if (n) { x.me.nextSoul.a.불 = (x.me.nextSoul.a.불 || 0) + n; x.me.nextSoul.t += n; } };
// 리빙어택
const arrow = { on_kill: x => x.make('리빙애로우', 'next', 1) };
P.M02593 = { activated: x => { const k = x.A.filter(u => x.d(u).aff === '리빙').length; if (k) x.hp(x.B.slice(0, 3), k + 1);   /* 리빙이 없으면 데미지 없음(원작 0x69424b) */ const c = hu(x, x.me)[0]; if (c) c.gsk = { name: '서먼애로우', rows: [], atk: true, left: Infinity, src: null, from: 'M02593' }; }, skills: { 서먼애로우: arrow } };
// 범인지목: AP 1 이상 공격 때 상대 이름수가 레벨 이상이면 마법학교 소속으로 바꿔 아군 필드로(행동불능)
const accuse = { on_attack: x => { const t = x.other; if (x.ap < 1 || !t || !x.live(t) || x.len(t) < t.lv || !x.me.field.includes(null)) return; t.affOv = '마법학교'; if (capture(x, t)) t.acted = true; } };
const school = d => d.aff === '마법학교';
// 수사진행
P.M02599 = { activated: x => { if (!x.A.length || !x.A.every(u => school(x.d(u))) || x.grave(x.me, '마법따라하기')) return; x.grantOwn(x.A.slice(0, 1), '범인지목', true, Infinity); }, skills: { 범인지목: accuse } };
// 연기연습
P.M02811 = {
  activated: x => { for (const c of hu(x, x.me).filter(c => school(x.card(c)))) c.gsk = { name: '범인지목', rows: [], atk: true, left: 1, src: null, from: 'M02811' };
    const i = x.me.grave.findIndex(c => x.card(c).n === '수사진행'); if (i < 0) return; x.me.grave.splice(i, 1); const at = x.me.hand.findIndex(c => !c); if (at >= 0) x.setHand(x.me, at, newCard(x, 'M02811')); },
  skills: { 범인지목: accuse },
};
// 고양이심문
P.M03338 = {
  activated: x => { x.grantOwn(x.A.filter(u => school(x.d(u))).slice(0, 1), '범인지목', true, Infinity); const c = ht(x, x.me, 'M').find(c => ['수사진행', '연기연습'].includes(x.card(c).n)); if (!c) return;
    x.setHand(x.me, x.me.hand.indexOf(c), newCard(x, 'U05285')); const t = x.B.slice().sort((p, q) => x.st(q, 'hp') - x.st(p, 'hp'))[0]; if (t) { x.set([t], { hp: 1 }); x.toDeck([t]); } },
  skills: { 범인지목: accuse },
};
// 한왕조찬탈·삼고초려: 등용
const WARLORD = { 암흑: '위', 불: '위', 숲: '촉', 금속: '촉', 물: '오', 빛: '오', 대지: '군웅' };
const hire = { end: x => { const u = x.self; if (!x.live(u)) return; const L = x.me.back[0]; if (L && WARLORD[x.card(L).at]) u.card.affOv = WARLORD[x.card(L).at]; const k = cost(x, u); u.card.costOv = { a: {}, t: k.t }; x.toDeck([u]); } };
P.M02659 = { activated: x => { if (x.me.grave.length < x.foe.grave.length) x.status(x.B.slice(-1), '등용', 1); }, statuses: { 등용: hire } };
P.M02671 = { activated: x => { const k = x.src?.costOv || x.S.cards.M02671.cost, n = neutralOf(k) + 1; x.status(x.B.filter(u => u.lv >= 3), '등용', n); }, statuses: { 등용: hire } };
// 거짓사망설
P.M02667 = { activated: x => x.status(x.B.filter(u => u.lv > Math.ceil(x.me.back.length / 2)).slice(0, 2), '회피', 1), statuses: { 회피: { end: x => x.toDeck([x.self]) } } };
// 혈판장의위험
P.M02676 = x => { const t = x.B.slice().sort((p, q) => q.lv - p.lv)[0]; if (t) x.status([t], '고독', 2); };
// 붉은송곳니
P.M02682 = { activated: x => { if (!x.A.length || !x.A.every(u => x.d(u).aff === '루나틱') || !x.me.field.includes(null)) return; const t = x.B.slice().sort((p, q) => p.lv - q.lv)[0]; if (!t) return;
  x.status([t], '속박', 1); x.status([t], '광폭화', 1); if (capture(x, t)) { x.toFront(t); t.acted = false; } }, statuses: { 속박: bind } };
// 망자의배
P.M02727 = { activated: x => { const L = x.A.filter(u => x.d(u).aff === '파이레트').slice(0, 2); x.addOwn(L, '망자의항해'); drain(x, x.B, sum(L.map(u => x.st(u, 'ap')))); },
  skills: { 망자의항해: { on_destroy: x => { x.addHand(x.me, x.cardAt('U04286', x.S.cards.U04286.lv, true)); } } } };
// 매혹의날개
P.M02730 = { activated: x => { const f = x.A.find(u => x.d(u).race === '페어리'), t = f && x.B.find(u => u.lv === f.lv); if (t) { x.status([t], '속박', 1); capture(x, t); } }, statuses: { 속박: bind } };
// 화산의영혼·영혼의소환
const LINK = '스피릿링크';
const link = { on_destroy: x => { const o = x.A.find(u => u !== x.self && u.gsk?.name === LINK); if (!o) return; const id = x.self.card.id; x.vanish([o]); x.summonAt(id, 'next'); } };
P.M02746 = { activated: x => { const L = x.A.filter(u => x.d(u).aff === '비슬로' || x.d(u).aff === '비슐로').slice(0, 2); if (!L.length) return; x.grantOwn([...L, ...x.B.slice(0, 2)], LINK, false, Infinity); }, skills: { [LINK]: link } };
P.M02747 = { activated: x => { const o = x.A.find(u => u.gsk?.name === LINK); if (!o) return; const c = hu(x, x.me).slice().sort((p, q) => lv(x, q) - lv(x, p))[0]; x.vanish([o]); if (!c) return;
  const F = x.me.field, at = F.findIndex(v => !v); if (at < 0) return; x.me.hand[x.me.hand.indexOf(c)] = null; const u = x.summonAt(c.id, 'next', { card: c }); if (u) { u.acted = false; x.handExtras(u, c); } }, skills: { [LINK]: link } };
// 대치
P.M02792 = {
  activated: x => { const V = x.A.filter(u => x.d(u).race === '뱀파이어'); if (!V.length) return; x.grantOwn(V.filter(u => !x.skill(u).split('/').includes('흡혈공격')), '흡혈확산공격', true, Infinity); const n = x.A.filter(u => x.skill(u).split('/').includes('흡혈확산공격')).length; x.status(x.B.slice(0, n + 1), '위축', 2); },
  statuses: { 위축: { on: x => { const u = x.self; smod(u, 'ap', -(x.state.left + 1)); u.mods.push({ s: 'sym:ap', sym: '▼', v: x.st(u, 'ap'), until: 'turn', src: 'st' }); } } },
  skills: { 흡혈확산공격: { on_attack_post: x => { const n = Math.ceil((x.fx.hpDmg || 0) / 2); if (x.ap >= 1 && n > 0 && x.live(x.self)) x.add([x.self], { ap: n, hp: n }); } } },
};
// 라이딩애니멀·순찰
const rideA = { on_attack: x => { if (x.ap < 1) return; const t = nextAct(x, x.A, x.self); if (t) x.add([t], { ap: x.self.lv, hp: x.self.lv }); } };
const rideD = { on_defend: x => { if (!x.other) return; const t = nextAct(x, x.B, x.other); if (t) x.add([t], { ap: -x.other.lv, hp: -x.other.lv }); } };
P.M02802 = { activated: x => { const animal = d => d.race === '애니멀'; const c = hu(x, x.me).find(c => animal(x.card(c))); if (c) c.gsk = { name: '라이딩어택', rows: [], atk: true, left: Infinity, src: null, from: 'M02802' };
  x.grantOwn(x.A.filter(u => animal(x.d(u))).slice(0, 1), '라이딩어택', true, Infinity); }, skills: { 라이딩어택: rideA } };
P.M02999 = { activated: x => { const L = x.A.filter(u => x.d(u).race === '호드').slice(0, 1); x.addOwn(L, '라이딩어택'); x.addOwn(L, '라이딩디펜스');
  if (x.handEmpty(x.me) >= 4) x.setHand(x.me, x.me.hand.findIndex(c => !c), newCard(x, 'M02999')); }, skills: { 라이딩어택: rideA, 라이딩디펜스: rideD } };
// 파워슬램
P.M02863 = { activated: x => { const c = hu(x, x.me).find(c => x.card(c).race === '자이언트'); if (!c || !x.foe.field.includes(null)) return; const L = spawned(x.foe, () => x.make(x.card(c).n, 'empty', 1, false, x.foe.i, c.id)); if (!L.length) return;
  x.me.hand[x.me.hand.indexOf(c)] = null; const t = L[0]; x.status([t], '속박', 1); const n = t.slot + 1; x.dmg([...x.A, ...x.B].filter(u => u !== t), n, 'DP→HP'); }, statuses: { 속박: bind } };
// 메이드심문
P.M02875 = { activated: x => { const t = x.B.slice().sort((p, q) => p.lv - q.lv)[0]; if (!t || !x.me.field.includes(null)) return; x.status([t], '속박', 1); if (!capture(x, t)) return; x.toBack([t]); t.acted = false;
  if (t.lv >= 4) x.add(x.A.filter(u => u !== t), { ap: -2, hp: -2 }); }, statuses: { 속박: bind } };
// 에피소드 3·4 유닛 (cards_full.csv의 에피소드 열)
const EP34 = new Set(["U00262","U00263","U00264","U00265","U00266","U00267","U00271","U00276","U00314","U00323","U00348","U00349","U00350","U00351","U00352","U00353","U00354","U00355","U00356","U00357","U00358","U00359","U00360","U00361","U00362","U00363","U00364","U00365","U00366","U00367","U00368","U00369","U00370","U00371","U00372","U00373","U00374","U00375","U00376","U00377","U00378","U00379","U00380","U00381","U00382","U00383","U00384","U00385","U00386","U00387","U00388","U00389","U00390","U00391","U00392","U00393","U00394","U00395","U00396","U00397","U00398","U00399","U00400","U00401","U00402","U00403","U00404","U00405","U00406","U00407","U00408","U00409","U00410","U00411","U00412","U00413","U00414","U00415","U00416","U00417","U00418","U00419","U00420","U00421","U00422","U00423","U00424","U00425","U00426","U00427","U00428","U00429","U00430","U00431","U00432","U00433","U00434","U00435","U00436","U00437","U00438","U00439","U00440","U00441","U00442","U00443","U00444","U00445","U00446","U00447","U00448","U00449","U00450","U00451","U00452","U00453","U00454","U00455","U00456","U00457","U00458","U00459","U00460","U00461","U00462","U00463","U00464","U00465","U00466","U00467","U00468","U00469","U00470","U00471","U00472","U00473","U00474","U00475","U00476","U00477","U00478","U00479","U00480","U00481","U00482","U00483","U00484","U00485","U00486","U00487","U00488","U00489","U00490","U00491","U00492","U00493","U00494","U00495","U00496","U00497","U00498","U00548","U00549","U00550","U00551","U00552","U00553","U00554","U00555","U00556","U00557","U00558","U00559","U00560","U00561","U00562","U00563","U00564","U00565","U00566","U00567","U00568","U00569","U00570","U00571","U00572","U00573","U00574","U00575","U00576","U00577","U00578","U00579","U00580","U00581","U00582","U00583","U00584","U00585","U00586","U00587","U00588","U00589","U00590","U00591","U00592","U00593","U00594","U00595","U00596","U00597","U00598","U00599","U00600","U00601","U00602","U00603","U00604","U00605","U00606","U00607","U00608","U00609","U00610","U00611","U00612","U00613","U00614","U00615","U00616","U00617","U00618","U00619","U00620","U00621","U00622","U00623","U00624","U00625","U00626","U00627","U00628","U00629","U00630","U00631","U00632","U00633","U00634","U00635","U00636","U00637","U00638","U00639","U00640","U00641","U00642","U00643","U00644","U00645","U00646","U00647","U00648","U00649","U00650","U00651","U00652","U00653","U00654","U00655","U00656","U00657","U00658","U00659","U00660","U00661","U00662","U00663","U00664","U00665","U00666","U00667","U00668","U00669","U00670","U00671","U00672","U00673","U00674","U00675","U00676","U00677","U00678","U00679","U00680","U00681","U00682","U00683","U00684","U00685","U00686","U00687","U00688","U00689","U00690","U00691","U00692","U00693","U00694","U00695","U00696","U00697","U00698","U00699","U00700","U00701","U00702","U00703","U00704","U00705","U00706","U00707","U00708","U00709","U00710","U00711","U00712","U00713","U00714","U00715","U00716","U00717","U00718","U00719","U00720","U00721","U00722","U00723","U00724","U00725","U00726","U00727","U00728","U00729","U00730","U00731","U00732","U00733","U00734","U00735","U00736","U00737","U00738","U00739","U00740","U00741","U00742","U00743","U00744","U00745","U00746","U00747","U00748","U00749","U04351","U04352","U04353","U04354","U04355","U04356","U04357","U05564","U05565","U05566","U05567","U05568","U05569","U05570"]);
export const ep34 = x => [...hu(x, x.me).map(c => c.id), ...x.A.map(u => u.card.id)].filter(id => EP34.has(id)).length >= 2;
// 지형격변
P.M02878 = x => { const put = c => { if (x.me.back.length >= x.S.opt.backfield) return false; x.me.back.push(c); x.S.log.push({ e: 'terrain', p: x.me.i, id: c.id }); return true; };
  const c = ht(x, x.me, 'L')[0]; if (!c) return; const i = x.me.hand.indexOf(c); if (!put(c)) return; x.me.hand[i] = null;
  if (!ep34(x)) return; const d = ht(x, x.me, 'L')[0]; if (d && put(newCard(x, d.id))) x.me.lp += 1; };
// 무기운반
P.M02880 = x => { const a = x.A[0]; if (!a?.item) return; const b = x.A.find(u => u !== a && !u.item); if (!b) return; const it = a.item, n = ep34(x) ? 3 : 1, plus = { ...it.plus, ap: (it.plus?.ap || 0) + n, hp: (it.plus?.hp || 0) + n };
  x.takeOff(a); x.equip(b, it.id, { plus }); };
// 새로운돌조각
P.M02881 = x => { const c = hu(x, x.me)[0]; if (!c || !x.B.length) return; const s = x.base(x.card(c)); x.set([...new Set([x.B[0], x.B.at(-1)])], { ap: s.ap, dp: s.dp, hp: s.hp }); if (ep34(x) && !c.gear) c.gear = 'I00441'; };
// 경계
P.M02892 = { activated: x => x.status(x.A.filter(u => u.lv <= 2), '중급연합', 2), statuses: { 중급연합: { on: x => { const k = x.kind(x.self), n = x.A.filter(u => x.kind(u) === k).length; smod(x.self, 'ap', n); smod(x.self, 'hp', n); } } } };
// 암살독구매
P.M02928 = {
  activated: x => { const k = x.A.filter(u => x.d(u).aff === '로그').length; if (!k) return; for (const u of x.B.slice(0, k + 1)) if (x.has(u, '약점부여')) x.add([u], { ap: -4, hp: -4 }); else x.status([u], '약점부여', 3); },
  statuses: { 약점부여: { on: x => x.grantOwn([x.self], '약점노출', false, x.state.n === 1 ? 1 : 2) } },
  skills: { 약점노출: { on_defend: x => x.add([x.self], all(-2)) } },
};
// 망각의주문
P.M02940 = {
  activated: x => { const t = x.B.slice().sort((p, q) => q.lv - p.lv)[0]; if (!t) return; const lone = x.A.filter(u => x.d(u).aff === '네크로멘서').length >= 2; x.status([t], lone ? '고독' : '망각', 1); x.grantOwn(x.A, '환상폭발', false); },
  skills: { 환상폭발: { on_destroy: x => { const k = x.killer; if (k && x.live(k) && k.st?.length) x.kill([k]); } } },
};
// 시계탑광장
const timeD = { on_defend: x => { x.fx.reduce += Math.floor((x.turn % 10) / 3); } };
const timeGap = { on_attack: x => { if (x.ap >= 1) x.fx.bonus += x.turn % 10; } };
P.M02949 = { activated: x => { const L = x.A.filter(u => x.skill(u).split('/').includes('타임어택')), c = hu(x, x.me).find(c => x.card(c).sk === '타임어택'), gap = x.A.filter(u => x.d(u).aff === '블라토브').length >= 2;
  x.addOwn(L, '타임디펜스'); if (c) c.xsk = [{ name: '타임디펜스', from: 'M02949' }];
  if (!gap) return; x.grantOwn(L, '시간차공격', true, Infinity); if (c) c.gsk = { name: '시간차공격', rows: [], atk: true, left: Infinity, src: null, from: 'M02949' }; }, skills: { 타임디펜스: timeD, 시간차공격: timeGap } };
// 숙명
const RANK = { C: 1, B: 2, A: 3, S: 4 };
P.M02965 = {
  activated: x => { x.status(x.B.slice(0, 2), '랭크결박', 2); const n = x.B.filter(u => !u.st?.length).length; x.add(x.A, { ap: n, hp: n }); },
  statuses: { 랭크결박: { on: x => { const u = x.self; smod(u, 'ap', -(RANK[x.d(u).rk] || 0)); x.grant([u], '일반공격', x.state.n === 1 ? 'n_turns:1' : 'n_turns:2'); } } },
};
// 아르고나비스
P.M02968 = {
  activated: x => { let n = 0; for (const Q of [x.me, x.foe]) { const c = hu(x, Q)[0]; if (!c) continue; const up = Math.max(0, (x.card(c).up || 0) + (c.hup || 0)); c.hup = -(x.card(c).up || 0); n += up;
      const none = ['무', '없음'].includes(x.card(c).at); hst(c, 'M02968', none ? '중급열사' : '하급열사', 2); } const h = Math.ceil(n / 2); if (h) x.add(x.A.slice(0, 1), { ap: h, hp: h }); },
  statuses: { 하급열사: { on: x => x.toNeutral(x.self) }, 중급열사: { on: x => summerMid(x) } },
};
// 까마귀변신
P.M02981 = x => { const name = x.A.filter(u => x.d(u).aff === '위치').length <= 1 ? '이블크로우' : '이블크로우N', n = x.hand(x.me).filter(d => d.t === 'U' && d.aff === '위치').length; if (n) x.make('이블크로우', 'next', n, false, x.me.i, name === '이블크로우' ? 'U01429' : 'U05190'); };

// 앞에서 만든 카드 가운데 속박을 거는 것
for (const id of ['M01678', 'M02015', 'M02053', 'M02124', 'M02136', 'M02232', 'M02282', 'M02295', 'M02420']) {
  if (typeof P[id] === 'function') P[id] = { activated: P[id] };
  P[id].statuses = { ...P[id].statuses, 속박: bind };
}

// ---------- 5 ----------
const bisl = u => u === '비슬로' || u === '비슐로';
const hasSk = x => u => x.skill(u) !== '일반공격';
// 종류가 둘인 직접 코드 기술(공격+방어)
const pair = (x, L, name) => { x.grantOwn(L, name, true); for (const u of L) if (u.gsk?.name === name) u.gsk.both = true; };
// 베어폼
P.M02984 = {
  activated: x => x.status(x.A.slice(0, 2), '트랜스폼', x.A.length && x.A.every(u => x.d(u).aff === '드루이드') ? 4 : 2),
  statuses: { 트랜스폼: { on: x => { smod(x.self, 'ap', x.colored(x.self) + 1); smod(x.self, 'hp', x.neutral(x.self)); } } },
};
// 거래완료
const BROKER2 = ['브로커', '콜렉터'];
P.M02985 = {
  activated: x => { const K = x.A.filter(u => BROKER2.includes(x.d(u).aff)); let tried = 0, len = 0;
    if (K.length) { const n = hc(x.foe).length; for (const t of x.B.filter(u => u.lv === n)) { if (tried >= 2 || !x.me.field.includes(null)) break; tried++; if (t.item) continue; len = x.me.field.filter(Boolean).length; x.equip(t, 'I00401'); if (capture(x, t)) { x.toBack([t]); t.acted = true; } } }
    if (!tried || len === 3) x.status(K.slice(0, 1), '재력충만', 3); },   // 카드 3장이던 필드로 옮긴 때에도 부여됨(원작의 계산)
  statuses: { 재력충만: P.M02544.statuses.재력충만 },
};
// 아미스티스
P.M03035 = {
  activated: x => { const T = x.B.filter(u => x.up(u) === 0).slice(0, 2); for (const u of T) u.acted = true; x.status(T, '크리티컬데스', 1); },
  statuses: { 크리티컬데스: { end: x => { const u = x.self; if (!x.live(u)) return; const F = x.me.field, k = u.kills || 0, near = [F[u.slot - 1], F[u.slot + 1]].filter(v => v?.kind === 'U'); x.vanish([u]); if (k) x.status(near, '추락', k); } } },
};
// 아스크긴
const ASK = '아스크긴';
const askin = plus => ({ on: x => { const u = x.self, mine = x.d(u).aff === ASK, n = (Math.floor(x.me.deck.length / 10) % 10) + plus, v = mine ? n : -n; smod(u, 'ap', v); smod(u, 'hp', v); if (plus) for (const k of ['ap', 'dp', 'hp']) if (u.coin[k]?.op === (mine ? '+' : '-')) u.mods.push({ s: 'coin_' + k, d: 1, until: 'turn', src: 'st' }); } });
P.M03040 = {
  activated: x => { if (!x.A.length || !x.A.every(u => x.d(u).aff === ASK)) return; const n = x.hand(x.me).filter(d => d.n === '출정').length + x.grave(x.me, '출정') + 1;
    for (const u of [...x.A.slice(0, n), ...x.B.slice(0, n)]) x.status([u], u.st?.some(s => /^(하급|중급)아스크(긴|린)$/.test(s.name)) ? '중급아스크긴' : '하급아스크긴', 3); },
  statuses: { 하급아스크긴: askin(0), 중급아스크긴: askin(1) },
};
P.M03312 = {
  activated: x => { if (![...x.hand(x.me), ...x.A.map(x.d)].some(d => d.t === 'U' && d.aff === ASK)) return;
    const i = x.me.grave.findLastIndex(c => x.card(c).t === 'U' && x.card(c).aff === ASK), F = x.me.field, at = F.findLastIndex(Boolean) + 1;
    if (i >= 0 && at < F.length) { const [c] = x.me.grave.splice(i, 1); x.summonAt(c.id, 'last', { card: c }); const u = F[at]; if (u?.kind === 'U') { u.acted = false; x.status([u], '중급아스크긴', 3); } }
    if (Math.floor(x.me.deck.length / 10) % 10 <= 2) x.me.deck.unshift(newCard(x, 'U06767')); },
  statuses: { 중급아스크긴: askin(1) },
};
// 드래곤블러드
P.M03061 = {
  activated: x => { x.grantOwn(x.A, '괴수봉인'); if (x.A.some(u => bisl(x.d(u).aff))) x.add(x.A, { ap: 2 }); },
  skills: { 괴수봉인: { on_attack: x => { const t = x.other; if (x.ap < 1 || !t || !x.live(t)) return; const tot = u => sum(KS.map(k => x.raw(u, k))); if (tot(t) > tot(x.self)) x.set([t], { ap: 0, dp: 0 }); } } },
};
// 흡혈부작용: AP 1 이상 공격하면 준 HP 데미지의 절반(올림)만큼 자신의 HP 감소
const drawback = { on_attack_post: x => { const n = Math.ceil((x.fx.hpDmg || 0) / 2); if (x.ap >= 1 && n > 0 && x.live(x.self)) { x.hp([x.self], n); } } };
P.M03080 = { activated: x => { x.add(x.A.filter(u => x.d(u).aff === '연합국').slice(0, 2), { hp: 4 }); x.grantOwn(x.B, '흡혈부작용'); }, skills: { 흡혈부작용: drawback } };
P.M03111 = { activated: x => { const vamp = d => d.race === '뱀파이어', V = x.A.filter(u => vamp(x.d(u))); x.add([...V, ...x.B], { ap: 3 }); const n = V.length + x.hand(x.me).filter(d => d.t === 'U' && vamp(d)).length;
  x.grantOwn(x.B.slice(0, n), '흡혈부작용', true, V.some(u => x.d(u).aff === '노블') ? Infinity : 1); }, skills: { 흡혈부작용: drawback } };
// 로일학원
P.M03084 = {
  activated: x => { const u = x.A[0]; if (!u) return; x.coinTurn([u], () => null); x.set([u], { ap: 7, dp: 1, hp: 7 }); x.status([u], '순교', 1 + x.A.filter(v => x.d(v).aff === '연합국').length); },
  statuses: { 순교: { on: x => { const n = x.self.kills || 0; if (n) for (const v of x.A) { smod(v, 'ap', n); smod(v, 'hp', n); } }, end: x => x.morphTo(x.self, 'U00548') } },
};
// 소드플랜터
const apostate = { on_attack: x => { const it = x.self.item; if (!it) return; const d = x.card(it), n = d.n === '탈렌티움' ? 4 : Math.ceil(x.nlen(d) / 2); x.add([x.self], { ap: n, hp: n }); } };
P.M03088 = {
  activated: x => { for (const u of x.A.filter(u => u.item)) if (atkSide(x, u)) x.grantOwn([u], '적성자', true, Infinity); else x.addOwn([u], '적성자'); x.status(x.A.filter(u => !u.item && ['크롯스교국', '크룩스교국'].includes(x.d(u).aff)).slice(0, 1), '탈렌티움각성', 2); },
  statuses: { 탈렌티움각성: { end: x => { const u = x.self; if (!x.live(u)) return; x.equip(u, 'I01400'); if (u.item && u.gsk?.src === u.item.id) u.gsk = null; } } },
  skills: { 적성자: apostate },
};
// 꼭두각시술
P.M03090 = {
  activated: x => { const n = hc(x.foe).length, fire = d => d.t === 'M' && d.at === '불'; if (!n || x.graveN(x.me, fire) < n) return; x.burn(x.me, fire, n);
    const T = x.B.slice(0, Math.ceil(n / 2)), turns = x.A.some(u => x.d(u).race === '아티팩트') ? 1 : 2; for (const u of T) { u.st = []; } x.status(T, '속박', turns); },
  statuses: { 속박: bind },
};
// 봉인의힘
const seal = list => ({ on_defend: x => { if (x.other) x.fx.reduce += list.includes(x.d(x.other).at) ? 2 : 1; } });
P.M03096 = { activated: x => { const L = x.me.back[0]; if (!L) return; const name = ['암흑', '불', '물', '무', '없음'].includes(x.card(L).at) ? '봉인의방패' : '봉인의갑옷';
  for (const u of x.A.slice(0, 2)) { x.addOwn([u], name); if (['용인', '용의주술사'].includes(nm(x, u))) x.addT([u], { ap: 2, hp: 2 }, 'permanent'); } },
  skills: { 봉인의방패: seal(['숲', '금속', '대지', '빛']), 봉인의갑옷: seal(['암흑', '불', '물', '무', '없음']) } };
// 깊은고뇌
P.M03102 = {
  activated: x => { const L = x.A.filter(u => x.d(u).race === '자이언트'); for (const u of L) { u.sym = { ...u.sym }; for (const k of KS) if (u.sym[k] === '▼' || u.sym[k] === '★') u.sym[k] = ''; } x.status(L, '중급연합', 3);
    const F = x.me.field, at = F.findLastIndex(Boolean) + 1; if (at >= F.length) return; const tm = c => x.card(c).t === 'U' && x.card(c).n === '테미란';
    let c = x.me.hand.find(c => c && tm(c)); if (c) x.me.hand[x.me.hand.indexOf(c)] = null; else { const i = x.me.grave.findLastIndex(tm); if (i < 0) return; [c] = x.me.grave.splice(i, 1); }
    x.summonAt(c.id, 'last', { card: c }); if (F[at]?.kind === 'U') F[at].acted = true; },
  statuses: { 중급연합: P.M02892.statuses.중급연합 },
};
// 펭귄여왕투척
P.M03113 = {
  activated: x => { const c = hu(x, x.me).find(c => x.card(c).race === '펭귄'), F = x.foe.field, at = F.findLastIndex(Boolean) + 1; if (!c || at >= F.length) return; const queen = x.card(c).n === '아나스타샤';
    x.me.hand[x.me.hand.indexOf(c)] = null; x.make(x.card(c).n, 'last', 1, queen, x.foe.i, c.id); const t = F[at]; if (t?.kind !== 'U') return; if (!queen) t.acted = false; x.status([t], '속박', 1); x.hp(x.B.filter(u => u !== t), at + 1 + 1 + (queen ? 1 : 0)); },
  statuses: { 속박: bind },
};
// 에인션트파워
const consume = { on: x => { const u = x.self, k = u.kills || 0; if (!k) return; x.addT([u], { ap: k, hp: k }, 'permanent'); const s = u.soulOv || cost(x, u), at = x.d(u).at, a = { ...s.a }; if (a[at] != null || (at && at !== '무' && at !== '없음')) a[at] = (a[at] || 0) + k; u.soulOv = { a, t: s.t + k }; u.lv += k; u.kills = 0; } };
P.M03118 = {
  activated: x => { if (!x.foe.soul.t) { const L = spawned(x.me, () => x.make('아머해츨링', 'next', 1, false, x.me.i, 'U01198')); x.status(L, '드래곤컨슘', Infinity); x.status(L, '하급강화', Infinity); return; }
    const a = x.A.at(-1), b = x.B.at(-1); if (a) x.morphTo(a, 'U01197'); if (b) x.morphTo(b, 'U01198'); },
  statuses: { 드래곤컨슘: consume },
};
// 폭풍의마법
P.M03129 = {
  activated: x => { const L = x.A.filter(u => x.d(u).aff === '위자드').slice(0, 2); x.addOwn(L, '주문제압'); x.addOwn(L, '주문압도'); stN(x, x.B, 2, '마법화', 3);
    const c = ht(x, x.me, 'M').find(c => x.card(c).n === '아이스스피어');
    if (c) relevel(x, c, Math.max(1, lv(x, c) - 2)); else { const i = x.me.grave.findLastIndex(c => x.card(c).n === '아이스스피어'), at = x.me.hand.findIndex(c => !c); if (i >= 0 && at >= 0) x.setHand(x.me, at, x.me.grave.splice(i, 1)[0]); } },
  skills: {
    주문제압: { on_attack_post: x => { const t = x.other; if (x.ap >= 1 && t && x.live(t) && x.eq(t, '마법')) x.set([t], { ap: 0, dp: 0, hp: 1 }); } },
    주문압도: { on_defend: x => { if (x.other && x.eq(x.other, '마법')) x.fx.reduce += 2; } },
  },
};
// 호쾌한일격
P.M03136 = {
  activated: x => { const h = x.A.find(u => x.d(u).aff === '헬시리온'); if (h) { const s = h.soulOv || cost(x, h), at = x.d(h).at; h.soulOv = { a: { ...s.a, [at]: (s.a[at] || 0) + 1 }, t: s.t + 1 }; }
    stN(x, x.A, 3, '용맹', 3); const c = ht(x, x.me, 'M').find(c => x.card(c).n === '예상밖의습격'); if (c && lv(x, c) > 2) relevel(x, c, lv(x, c) - 1); },
  statuses: { 용맹: P.M02402.statuses.용맹 },
};
// 괴수의위압
P.M03138 = {
  activated: x => { if (!x.A.length || !x.A.every(u => x.d(u).race === '비스트')) return; const i = x.me.grave.findLastIndex(c => x.card(c).n === '괴수퇴치'); if (i < 0) return; x.me.grave.splice(i, 1);
    const T = x.B.slice(0, 3); x.status(T, '위축', 3); x.status(T, '중급중독', 3); },
  statuses: { 위축: P.M02792.statuses.위축 },
};
// 새장속의노래
const LBM = '빛바람용병단';
P.M03140 = x => { if ([...x.hand(x.me), ...x.A.map(x.d)].filter(d => d.t === 'U' && d.aff === LBM).length < 2) return; const t = x.B.slice().sort((p, q) => (q.kills || 0) - (p.kills || 0))[0], at = x.me.hand.findIndex(c => !c);
  if (!t || t.item || at < 0) return; const card = t.card, n = Math.ceil(t.lv / 2); x.foe.field[t.slot] = null; Object.assign(card, { affOv: LBM, lvOv: n, lvPerm: false, costOv: { a: {}, t: n }, gear: 'I01197', gearPlus: { ap: 2 } }); x.setHandUp(card, 0); x.setHand(x.me, at, card); };
// 마스터리
P.M03147 = {
  activated: x => { const S1 = x.A.filter(hasSk(x)), S0 = x.A.filter(u => !hasSk(x)(u)); x.add(S1, { ap: 2, dp: 1 }); x.grant(S1, '돌진공격'); x.add(S0, { ap: 2, hp: 2 }); pair(x, S0, '기술파괴·그림자폭발'); },
  skills: { '기술파괴·그림자폭발': {
    on_attack_seal: x => { const t = x.other; if (x.ap < 1 || !t || !x.live(t)) return; const n = x.skill(t) === '일반공격' ? 0 : x.skill(t).split('/').filter(s => s !== '일반공격').length; if (!n) return; setNormal(x, t, 1); x.fx.bonus += n; },
    on_destroy: x => { const k = x.killer; if (k && x.live(k) && (x.S.ab?.[k.card.id]?.sh || []).some((_, i) => !k.shGone?.includes(i))) x.kill([k]); },
  } },
};

// ---------- 6 ----------
// 핸드 카드 하나 고르기·버리기
const graveTake = (x, names) => { const i = x.me.grave.findLastIndex(c => names.includes(x.card(c).n)); if (i < 0) return false; x.me.grave.splice(i, 1); return true; };
// 앞 유닛부터 HP만큼씩 나눠 주는 단계별 HP 피해
const stepHp = (x, n) => { for (const u of x.B) { if (n <= 0) break; const k = Math.min(n, x.st(u, 'hp')); if (k > 0) { x.hp([u], k); n -= k; } } };
// 어둠의침식: AP/DP/HP -1, 속성을 영구히 암흑으로, 어둠의침식 공격기술
const ERODE = '어둠의침식';
const erode = { on: x => { const u = x.self; for (const k of KS) smod(u, k, -1); u.atOv = '암흑'; x.grantOwn([u], ERODE, true, x.state.n === 1 ? 1 : 2); } };
const erodeSk = { on_attack: x => { if (x.ap >= 1 && x.live(x.self)) x.addT([x.self], { ap: -1 }, 'permanent'); } };
const gremia = x => x.A.filter(u => x.d(u).aff === '그레미어').length;
const darkCard = ['그림자연주', '어둠의침식'];
P.M03149 = {
  activated: x => { const n = gremia(x); if (!n) return; stN(x, x.B, n, ERODE, 3); const bonus = graveTake(x, darkCard) ? 1 : 0; stepHp(x, [...x.A, ...x.B].filter(u => x.d(u).at === '암흑').length + bonus); },
  statuses: { [ERODE]: erode }, skills: { [ERODE]: erodeSk },
};
P.M03150 = {
  activated: x => { let n = gremia(x); if (!n) return; let t = 2; if (graveTake(x, darkCard)) { n++; t++; } stN(x, x.B, n, ERODE, t); },
  statuses: { [ERODE]: erode }, skills: { [ERODE]: erodeSk },
};
// 가면의그림자
P.M03325 = {
  activated: x => { const t = x.B.at(-1); if (!t) return; const n = Math.ceil(t.lv / 2); if (x.graveN(x.me, d => d.t === 'U') < n) return; const i = x.foe.grave.findLastIndex(c => x.card(c).t === 'U'); if (i < 0) return;
    x.burn(x.me, d => d.t === 'U', n); const [c] = x.foe.grave.splice(i, 1), at = t.slot; x.morphTo(t, c.id); const u = x.foe.field[at]; if (u?.kind !== 'U') return; u.acted = true; u.affOv = '그레미어'; x.status([u], ERODE, 2); x.status([u], '속박', 2); },
  statuses: { [ERODE]: erode, 속박: bind }, skills: { [ERODE]: erodeSk },
};
// 골렘라이징
const golem = x => u => x.d(u).race === '골렘';
P.M03160 = {
  activated: x => { const extra = graveTake(x, ['유적지의석상']) ? 1 : 0; for (const u of x.A.filter(golem(x)).slice(0, 1 + extra)) if (u.item?.id === 'I00027') x.status([u], '중급에메스', 2 + extra); else x.equip(u, 'I00027'); },
  statuses: { 중급에메스: { on: x => { const u = x.self; if (x.d(u).race !== '골렘') return; const n = x.st(u, 'dp'); smod(u, 'ap', n); smod(u, 'hp', n); } } },
};
// 또다른선택
P.M03170 = {
  activated: x => { if (!x.pureSoul('대지')) return; const T = [...x.A.slice(0, 1), ...x.B.slice(0, 2)]; for (const u of T) { u.st = []; } x.status(T, '속박', 3);
    if (x.A.length < x.B.length) { const u = x.B[0]; x.toBack([u]); u.acted = true; } },
  statuses: { 속박: bind },
};
// 오버히트
const anyCard = (x, n) => [...x.hand(x.me), ...x.A.map(x.d), ...x.me.grave.map(x.card)].some(d => d.n === n) || x.A.some(u => u.item && x.card(u.item).n === n);
P.M03174 = {
  activated: x => { if (!x.A.length || !x.A.every(u => x.d(u).race === '크리처')) return; const L = x.A.slice(0, 3); x.status(L, '폭주', 4); x.grantOwn(L, '소울컨슘');
    if (!anyCard(x, '디페퍼스족쇄')) return; const t = x.B.slice().sort((p, q) => (q.kills || 0) - (p.kills || 0))[0]; if (t) x.status([t], '잠입', 1); },
  statuses: { 잠입: P.M02294.statuses.잠입 },
  skills: { 소울컨슘: { on_attack: x => { if (x.ap < 1 || !x.other) return; const n = Math.ceil(x.colored(x.other) / 2); if (n) x.add([x.self], { ap: n, hp: n }); } } },
};
// 글로우그로잉·거대생물출현: 거대화
const giant = { on: x => { const u = x.self, ap = x.st(u, 'ap'), hp = x.st(u, 'hp'); smod(u, 'ap', ap); smod(u, 'hp', hp); lvTurn(u, u.lv + 3); } };
P.M03211 = { activated: x => x.status(x.A.filter(u => x.d(u).race === '아티팩트' && u.item && x.st(u, 'hp') <= 7).slice(0, 1), '거대화', 3), statuses: { 거대화: giant } };
P.M03759 = { activated: x => { const a = x.A.find(u => x.d(u).race === '마린'), b = x.B[0]; if (!a || !b) return; x.vanish([a, b]); x.status(spawned(x.me, () => x.make('시저크랩', 'next', 1, false, x.me.i, 'U02344')), '거대화', Infinity); }, statuses: { 거대화: giant } };
// 보고
P.M03212 = {
  activated: x => { const t = x.B[0], up = Math.max(0, ...x.A.filter(u => x.d(u).race === '리자드').map(u => x.up(u))); if (!t) return; if (x.d(t).aff === '아스크긴') x.status([t], '유니온', 4); x.hp([t], up * 2); if (x.live(t) && x.up(t) > 0) x.toColor(t); },
  statuses: { 유니온: { on: x => { const u = x.self, others = x.A.filter(v => v !== u), r = others.filter(v => x.d(v).race === x.d(u).race).length, a = others.filter(v => x.d(v).aff === x.d(u).aff).length; smod(u, 'ap', r); smod(u, 'hp', r); smod(u, 'dp', a); } } },
};
// 천사의성창
P.M03216 = {
  activated: x => { if (!x.A.length || !x.A.every(u => x.d(u).race === '엔젤') || !x.me.field.includes(null)) return; const i = x.me.back.findIndex(c => x.card(c).n === '성당내부'); if (i < 0) return;
    const [L] = x.me.back.splice(i, 1); x.me.grave.push(L); x.S.log.push({ e: 'terrainGone', p: x.me.i, id: L.id }); x.status(spawned(x.me, () => x.make('엔젤나이트', 'next', 1, false, x.me.i, 'U00424')), '디바인', 4); },
  statuses: { 디바인: { on: x => { const u = x.self; u.mods.push({ s: 'sym:hp', sym: '★', v: x.st(u, 'hp'), until: 'turn', src: 'st' }); x.grantOwn([u], '디바인디펜스', false, x.state.n === 1 ? 1 : 2); } } },
  skills: { 디바인디펜스: { on_defend: x => { const o = x.other; if (o && x.raw(o, 'ap') > Math.min(8, x.raw(x.self, 'dp') + x.st(x.self, 'hp'))) illusionDef.on_defend(x); } } },
};
// 바다의부름·신속한탐험: 듀얼 카드(지형 제외, 두 속성 이상의 소환 소울)
const dual = d => d.t !== 'L' && Object.values(d.cost?.a || {}).filter(v => v > 0).length >= 2;
const hasDual = x => [...x.hand(x.me), ...x.A.map(x.d), ...x.A.filter(u => u.item).map(u => x.card(u.item))].some(dual);
const dualBoost = (x, at) => { const ok = d => dual(d) && (d.cost.a[at] || 0) > 0; const u = x.A.find(u => ok(x.d(u))); if (u) x.addT([u], { ap: 1, hp: 1 }, 'permanent');
  const w = x.A.find(u => u.item && ok(x.card(u.item))); if (w) { w.item.plus = { ...w.item.plus, ap: (w.item.plus?.ap || 0) + 1, hp: (w.item.plus?.hp || 0) + 1 }; for (const k of ['ap', 'hp']) w.mods.push({ s: k, d: 1, until: 'perm', src: w.item.id }); } };
P.M03275 = {
  activated: x => { if (hasDual(x)) { const u = x.foe.field[x.handEmpty(x.me) - 1]; if (u?.kind === 'U') { const at = u.slot; x.morphTo(u, 'U04609'); const v = x.foe.field[at]; if (v?.kind === 'U') x.status([v], '속박', 1); } } dualBoost(x, '물'); },
  statuses: { 속박: bind },
};
P.M03278 = {
  activated: x => { const F = x.foe.field, at = F.findLastIndex(Boolean) + 1; if (hasDual(x) && at < F.length) { x.make('골든미이라', 'last', 1, false, x.foe.i, 'U04828'); const t = F[at]; if (t?.kind === 'U') { x.status([t], '속박', 1); x.hp(F.filter(u => u?.kind === 'U'), at + 1); } } dualBoost(x, '대지'); },
  statuses: { 속박: bind },
};
// 검은재의날개
P.M03281 = {
  activated: x => { const U = [...x.hand(x.me).filter(d => d.t === 'U'), ...x.A.map(x.d)]; if (!U.length || !U.every(d => bisl(d.aff))) return; stN(x, x.B, 3, '화염', 3); x.foe.grave.push(newCard(x, 'L00008')); },
  statuses: { 화염: { on: x => { const n = Math.ceil((x.state.left + 1) / 2); for (const k of KS) smod(x.self, k, -n); }, end: x => { const u = x.self; if (x.live(u)) x.addT([u], Object.fromEntries(KS.map(k => [k, -Math.floor(x.st(u, k) / 2)])), 'permanent'); } } },
};
// 전리품분배
const MERC = '머시너리';
P.M03283 = x => { if (!x.A.length || !x.A.every(u => x.d(u).aff === MERC)) return;
  for (const u of x.A.filter(u => !u.item).slice(0, 2)) x.equip(u, 'I00561');   // 장착이 먼저(▼ DP에는 아이템 DP가 안 붙음)
  for (const u of x.A) { u.sym = { ...u.sym }; for (const k of KS) if (u.sym[k] === '▼') u.sym[k] = ''; }
  for (const c of hu(x, x.me)) { const f = String(x.card(c).st || '').split('/'); KS.forEach((k, i) => { if (String(f[i]).trim().startsWith('▼')) c.hsym = { ...c.hsym, [k]: '' }; }); }
  for (const c of ht(x, x.me, 'I').slice(0, 2)) c.plus = { ...c.plus, ap: (c.plus?.ap || 0) + 1, hp: (c.plus?.hp || 0) + 1 }; };
// 웜의습격
P.M03297 = {
  activated: x => { if (!graveTake(x, ['웜의분노'])) return; x.hp(x.B.slice(0, 3), 4); const t = x.A.filter(u => x.d(u).race === '웜' && !x.has(u, '그린웜성장')).sort((p, q) => p.lv - q.lv)[0]; if (t) x.status([t], '그린웜성장', 3); },
  statuses: { 그린웜성장: { on: x => { const n = Math.min(3, x.state.left + 1); smod(x.self, 'ap', n); smod(x.self, 'hp', n); }, end: x => x.morphTo(x.self, 'U00160') } },
};
// 지옥불의수호
P.M03321 = {
  activated: x => { const u = x.A[0]; if (!u) return; x.grant([u], '화염공격', 'permanent'); x.status([u], '불의수호자', 2); },
  statuses: { 불의수호자: { end: x => { if (!x.me.field.includes(null)) return; if (x.B.length <= 2) x.make('알렉퀸', 'next', 1, false, x.me.i, 'U02957'); else x.status(spawned(x.me, () => x.make('파이어히어로', 'next', 1, false, x.me.i, 'U03665')), '중급스트렝스', 3); } } },
};
// 양탈쓴늑대
P.M03377 = {
  activated: x => { if (x.A.length !== x.handEmpty(x.foe)) return; x.foe.hand.forEach((c, i) => { if (!c) return; const k = x.S.cards.I00019.cost || { a: {}, t: 0 }; x.setHand(x.foe, i, newCard(x, 'I00019', { costOv: { a: {}, t: k.t }, eqAny: true })); });
    x.grantOwn(x.A.filter(u => x.eq(u, '야수')), '아이템인스톨'); },
  skills: { 아이템인스톨: { on_attack: x => { if (x.ap < 1) return; const c = ht(x, x.foe, 'I')[0]; if (!c || !x.live(x.self)) return; x.foe.hand[x.foe.hand.indexOf(c)] = null; x.equip(x.self, c.id); } } },
};
// 눈물
P.M03378 = {
  activated: x => { const blat = d => d.aff === '블라토브', U = [...x.hand(x.me).filter(d => d.t === 'U'), ...x.A.map(x.d)];
    const n = x.A.filter(u => blat(x.d(u))).length + (U.length && U.every(blat) ? 1 : 0); stN(x, x.B, n, '타임디버프', 2);
    const t = x.turn % 10; if (t >= 7) x.S.turnAdd = (x.S.turnAdd || 0) - 2; else if (t <= 3) x.S.turnAdd = (x.S.turnAdd || 0) + 2; },
  statuses: { 타임디버프: { on: x => { const n = Math.ceil((x.turn % 10) / 2); smod(x.self, 'ap', -n); smod(x.self, 'hp', -n); } } },
};
// 대양의슬픔·무기력 (소속 '뮬도다')
const uncommon = { on_defend: x => { const o = x.other; if (o && x.skill(o) === '일반공격') x.add([o], { ap: -3, dp: -3 }); } };
const UNC = '비범함', MUL = '뮬도다';
const giveUnc = (c, src) => { if (!c.xsk?.some(s => s.name === UNC)) c.xsk = [...(c.xsk || []), { name: UNC, from: src }]; };
const handNormal = c => { c.gsk = { name: '일반공격', rows: [], atk: true, left: 1, src: null }; };
P.M03411 = {
  activated: x => { for (const u of x.B) setNormal(x, u, 1); for (const c of hu(x, x.foe)) handNormal(c); const c = hc(x.foe)[0]; if (c && lv(x, c) > 1) { relevel(x, c, lv(x, c) - 1); c.lvPerm = false; }
    x.addOwn(x.A.filter(u => x.d(u).aff === MUL), UNC); for (const c of hu(x, x.me)) if (x.card(c).aff === MUL) giveUnc(c, 'M03411'); },
  skills: { [UNC]: uncommon },
};
P.M03743 = {
  activated: x => { const c = hu(x, x.me).find(c => x.card(c).aff === MUL); if (c) giveUnc(c, 'M03743'); const n = hu(x, x.me).filter(c => x.card(c).sk === UNC || c.xsk?.some(s => s.name === UNC)).length;
    x.addOwn(x.A.filter(u => x.d(u).aff === MUL).slice(0, n), UNC); for (const u of x.B) setNormal(x, u); },
  skills: { [UNC]: uncommon },
};

// ---------- 7 ----------
const units = x => [...x.hand(x.me).filter(d => d.t === 'U'), ...x.A.map(x.d)];
const allIn = (x, f) => { const U = units(x); return U.length > 0 && U.every(f); };
const clearSt = u => { u.st = []; };
// 용의분노
P.M03428 = {
  activated: x => { const u = x.A[0]; if (!u) return; x.addT([u], { ap: 1, hp: 1 }, 'permanent'); x.grantOwn([u], '메가브레스', true, Infinity); },
  skills: { 메가브레스: { on_kill: x => { const c = ht(x, x.foe, 'U')[0]; if (c) x.foe.hand[x.foe.hand.indexOf(c)] = null; } } },
};
// 슬라임증식
P.M03433 = {
  activated: x => { const S0 = x.A.filter(u => x.d(u).race === '슬라임'), t = S0.at(-1); if (!t) return; x.status([t], '하급중독', 1); x.status([t], '복사', 1); x.status(x.B.slice(0, S0.length), '상급중독', 2); },
  statuses: { 복사: { end: x => { const u = x.self; if (x.live(u)) x.summonAt(u.card.id, 'last'); } } },
};
// 오크의용맹
P.M03439 = {
  activated: x => { if (!allIn(x, d => d.race === '오크')) return; const L = x.A.slice(0, 2); if (!L.length) return; x.addOwn(L, '리벤지'); stepHp(x, sum(L.map(u => u.lv))); },
  skills: { 리벤지: { on_destroy: x => { const k = x.killer; if (k && x.live(k) && k.lv <= x.self.lv) x.kill([k]); } } },
};
// 사호노의운명
P.M03450 = x => { const none = d => (d.at === '무' || d.at === '없음') && (d.dp || 0) >= 60;
  if ([...x.hand(x.me), ...x.A.map(x.d), ...x.magics(x.me).filter(m => m.slot !== x.mslot).map(m => x.card(m.card))].some(none)) return;
  const T = [...ht(x, x.foe, 'M'), ...ht(x, x.foe, 'E')].sort((p, q) => (x.card(q).dp || 0) - (x.card(p).dp || 0))[0];
  if (T) { x.foe.hand[x.foe.hand.indexOf(T)] = null; x.foe.grave.push(T); return; }
  const eka = x.me.back.filter(L => x.card(L).race === '에카마엘'); if (eka.length < 2) return; const L = eka.find(L => neu(x, L) === 1); if (L) addNeu(x, L, 1); };
// 용숨결흡수
const flameSk = P.M02409.skills.화염확산;
P.M03467 = {
  activated: x => { if (x.pureSoul('불')) { x.status(x.B.slice(0, x.handEmpty(x.foe)), '킨들링', 3); const L = x.A.slice(0, 2); x.add(L, { ap: 3, hp: 3 }); x.addOwn(L, '화염확산'); }
    const a = hc(x.me)[0], b = hc(x.foe)[0]; if (a && b && lv(x, a) % 2 === lv(x, b) % 2) x.hero('파이어소울'); },
  statuses: { 킨들링: kindle }, skills: { 화염확산: flameSk },
};
// 초음파세뇌
P.M03468 = {
  activated: x => { if (!x.pureSoul('물')) return; const t = x.foe.field[2]; if (t?.kind !== 'U' || !x.me.field.includes(null)) return; const n = hc(x.foe).length; x.add([t], { ap: n, hp: n }); clearSt(t); x.status([t], '속박', 1); capture(x, t); },
  statuses: { 속박: bind },
};
// 소중한부화
const EGG = { I01227: '피닉스', I00352: '티라노', I00773: '파소에피닉스', I00612: '샌드비스트' };
P.M03472 = {
  activated: x => { const u = x.A.at(-1); if (u && !u.item) { const ids = Object.keys(EGG); x.equip(u, ids[Math.floor(x.S.rng.next() * ids.length)]); x.status([u], '에그그로잉', 1); }
    const t = x.B.slice().sort((p, q) => q.lv - p.lv)[0]; if (t) { t.acted = true; x.status([t], '중급망각', 3); } },
  statuses: { 에그그로잉: { end: x => { const u = x.self, name = u.item && EGG[u.item.id]; if (!name || !x.live(u)) return; const L = spawned(x.me, () => x.make(name, 'empty', 1)); for (const v of L) v.atOv = '빛'; } } },
};
// 포획의마법
P.M03477 = { activated: x => { const c = hu(x, x.foe)[0], F = x.foe.field, at = F.findLastIndex(Boolean) + 1; if (!c || at >= F.length) return; const n = Math.min(5, lv(x, c) + 2);
  x.foe.hand[x.foe.hand.indexOf(c)] = null; x.make(x.card(c).n, 'last', 1, false, x.foe.i, c.id); const t = F[at]; if (t?.kind !== 'U') return; x.status([t], '중급열사', 1); x.dmg(x.B.filter(u => u !== t), n, 'DP→HP'); },
  statuses: { 중급열사: { on: x => summerMid(x) } } };
// 웹오브디시트: 코인탈취(+는 줄고 -는 늘어남)·코인지원(반대)
const coinShift = d => ({ on: x => x.coinTurn([x.self], o => { if (!o || (o.op !== '+' && o.op !== '-')) return undefined; const n = Math.max(0, Math.min(5, o.n + (o.op === '+' ? d : -d))); return { ...o, n }; }) });
const steal = coinShift(-1), aid = coinShift(1);
P.M03480 = {
  activated: x => { x.status(x.B, '코인탈취', 3); x.status(x.A, '코인지원', 3); if (!x.A.some(u => x.d(u).aff === '갬블러')) return;
    for (const c of hc(x.foe).filter(c => ['M', 'E', 'I'].includes(x.card(c).t))) { const n = 4 + Math.floor(x.S.rng.next() * 4); Object.assign(c, { lvOv: n, lvPerm: true, costOv: { a: {}, t: n } }); } },
  statuses: { 코인탈취: steal, 코인지원: aid },
};
// 선장의명령
P.M03499 = {
  activated: x => { const L = x.A.filter(u => x.d(u).aff === '파이레트'); if (!L.length) return; x.status(L, x.attacking() ? '공격증폭' : '체력증폭', 1);
    const c = hc(x.foe).find(c => lv(x, c) === L.length); if (c) x.setHand(x.foe, x.foe.hand.indexOf(c), newCard(x, 'I00635', { lvOv: 5, lvPerm: true, costOv: { a: {}, t: 5 }, eqAny: true })); },
  statuses: { 공격증폭: { on: x => smod(x.self, 'ap', 4) }, 체력증폭: { on: x => smod(x.self, 'hp', 3) } },
};
// 마법의그림책
const BOOK = '그림책';
P.M03509 = {
  activated: x => { const t = x.B[0]; if (!t || t.lv >= 6) return; for (const u of spawned(x.me, () => x.clone(t, x.me, (x.mslot ?? -1) + 1))) { x.addT([u], { ap: 2, hp: 2 }, 'n_turns:1'); pair(x, [u], BOOK); if (u.gsk?.name === BOOK) u.gsk.left = Infinity; } },
  skills: { [BOOK]: {
    on_attack: x => { if (x.ap < 1) return; const c = hu(x, x.me).find(c => !c.gear); if (c) c.gear = 'I00716'; },
    on_destroy: x => { const c = hu(x, x.me).find(c => c.gear === 'I00716'), F = x.me.field, at = F.findLastIndex(Boolean) + 1; if (!c || at >= F.length) return; x.me.hand[x.me.hand.indexOf(c)] = null; x.summonAt(c.id, 'last', { card: c }); const u = F[at]; if (u?.kind === 'U') { u.acted = false; x.handExtras(u, c); } },
  } },
};
// 좌절금지
const PIERCE = '방어이용·기선제압';
P.M03519 = {
  activated: x => { const L = x.A.slice(0, 3); x.status(L, '코인지원', 4); x.status(L, '하급강화', 1); x.status(L, '하급생명회복', 1); if (!x.me.hand[0]) return; const u = x.A.at(-1); if (!u) return; pair(x, [u], PIERCE); if (u.gsk?.name === PIERCE) u.gsk.left = Infinity; },
  statuses: { 코인지원: aid },
  skills: { [PIERCE]: {
    on_attack: x => { if (x.ap < 1 || !x.other) return; x.fx.bonus += Math.max(0, x.st(x.other, 'dp')); x.fx.ignoreDp = true; },
    on_defend: x => { if (x.other && x.other.lv <= x.self.lv) x.fx.reduce += 1; },
  } },
};
// 끔찍한결말
P.M03528 = x => { const extra = [...x.hand(x.me), ...x.me.grave.map(x.card)].some(d => d.n === '위험한결심') ? 1 : 0;
  for (const u of x.A.filter(u => x.d(u).aff === '클레제스츄악').slice(0, 2 + extra)) { u.sym = { ...u.sym }; for (const k of KS) if (u.sym[k] === '▼' || u.sym[k] === '★') u.sym[k] = ''; x.status([u], ['돌연변이', '광폭화', '클랜'][Math.floor(x.S.rng.next() * 3)], 3); } };
// 동화의힘
P.M03531 = { activated: x => { const P0 = units(x).filter(d => d.race === '플랜트'), n = Math.min(6, new Set(P0.map(d => x.nlen(d))).size + 1); x.hp(x.B.slice(0, 2), n); x.status(x.A.filter(u => x.d(u).race === '플랜트').slice(0, 1), '코인지원', Infinity); }, statuses: { 코인지원: aid } };
// 소년의마음
const confess = { on_attack_post: x => { const t = x.other; if (x.fx.hpDmg || x.fx.dpDmg || !t || !x.live(t) || !x.me.field.includes(null)) return; clearSt(t); x.status([t], '속박', 1); if (capture(x, t)) { x.toBack([t]); t.acted = false; } } };
P.M03558 = {
  activated: x => { if (x.attrKinds() === 1) return; const u = x.A[0]; if (!u || u.item) return; { x.equip(u, 'I00655'); x.grantOwn([u], '고백', true, Infinity); } const t = x.B.slice().sort((p, q) => x.st(q, 'hp') - x.st(p, 'hp'))[0]; if (t) x.status([t], '표적', 1); },
  statuses: { 속박: bind }, skills: { 고백: confess },
};
// 괴력발산
const MUT = '뮤턴트';
P.M03567 = x => { if (x.A.filter(u => x.d(u).race === MUT).length < 2) return; for (const u of x.A) u.raceOv = MUT; for (const c of hu(x, x.me)) c.raceOv = MUT;
  if (hc(x.me).length % 2 === hc(x.foe).length % 2) x.status(x.A, '돌연변이', 3); else x.status(x.A.filter(u => !x.has(u, '돌연변이')), '돌연변이', 2); };
// 운명의검출현·운명의심판: 페이트
const fateSk = { on_destroy: x => { x.addT(x.A.filter(u => u !== x.self && x.d(u).aff === '마르힐라').slice(0, 2), { ap: 1, hp: 1 }, 'permanent'); } };
P.M03660 = { activated: x => { const L = x.A.filter(u => x.d(u).aff === '마르힐라').slice(0, 2); x.addOwn(L, '페이트'); for (const u of L) u.card.fate = true; }, skills: { 페이트: fateSk } };
P.M03674 = {
  activated: x => { const G = x.me.grave; if (!graveTake(x, ['운명의검출현'])) return;
    const top = f => G.map((c, i) => [c, i]).filter(([c]) => x.card(c).t === 'U' && f(c)).sort((a, b) => lv(x, b[0]) - lv(x, a[0]))[0];
    const a = top(c => c.fate || String(x.card(c).sk || '').includes('페이트') || c.xsk?.some(s => s.name === '페이트'));
    if (a && x.me.field.includes(null)) { G.splice(a[1], 1); const L = spawned(x.me, () => x.summonAt(a[0].id, 'last', { card: a[0] })); for (const u of L) x.handExtras(u, a[0]); }
    const b = top(c => x.card(c).aff === '마르힐라'); if (b) { b[0].xsk = [{ name: '페이트', from: 'M03674' }]; b[0].fate = true; } },
  skills: { 페이트: fateSk },
};
// 부족전술자랑
P.M03666 = x => { const n = {}; for (const d of units(x)) n[d.aff] = (n[d.aff] || 0) + 1; if (!n.라티노반 || n.라티노반 < Math.max(...Object.values(n))) return; const u = x.A.find(u => x.d(u).aff === '라티노반' && !u.acted); if (!u) return; u.acted = true;
  for (const t of x.B.filter(u => !u.item).slice(0, 2)) x.equip(t, 'I00193', { plus: { ap: -5, dp: 1, hp: -4 } }); };
// 펭귄스크럼
P.M03670 = {
  activated: x => { const u = x.A.find(u => x.d(u).race === '펭귄'), F = x.foe.field, at = F.findLastIndex(Boolean) + 1; if (!u || at >= F.length) return; const T = x.B.slice(0, 2); clearSt(u); x.status([u], '속박', 1);
    x.me.field[u.slot] = null; x.S.log.push({ e: 'fieldMove', p: x.me.i, from: u.slot, to: at }); u.owner = x.foe.i; u.slot = at; F[at] = u; u.acted = true; x.pool(T, u.lv, 'DP→HP'); },
  statuses: { 속박: bind },
};

// ---------- 8 ----------
const most = (x, aff) => { const n = {}; for (const d of units(x)) n[d.aff] = (n[d.aff] || 0) + 1; return !!n[aff] && n[aff] >= Math.max(...Object.values(n)); };
// 상반된운명
const fakeFate = { on_destroy: x => { x.addT(x.B.filter(u => x.d(u).aff === '마르힐라'), { ap: 2, hp: 2 }, 'permanent'); } };
P.M03849 = {
  activated: x => { const M = x.A.filter(u => x.d(u).aff === '마르힐라'); if (!M.length) return; const n = M.length;
    x.addOwn(x.B.slice(0, n), '페이크페이트'); for (const c of hu(x, x.foe).slice(0, n)) c.xsk = [...(c.xsk || []).filter(s => s.name !== '페이크페이트'), { name: '페이크페이트', from: 'M03849' }];
    const F = ['페이트', '페이크페이트'], has = (sk, xsk) => [...String(sk || '').split('/'), ...(xsk || []).map(s => s.name)].some(k => F.includes(k)) ? 1 : 0;
    const k = sum([x.me, x.foe].flatMap(Q => [...hu(x, Q).map(c => has(x.card(c).sk, c.xsk)), ...Q.field.filter(u => u?.kind === 'U').map(u => has(x.skill(u), u.xsk))])); if (k) x.add(M.slice(0, 1), { ap: k, hp: k }); },
  skills: { 페이크페이트: fakeFate },
};
// 투척분쇄
P.M03732 = x => { if (!most(x, '라티노반')) return; for (const u of x.B) if (!u.item) x.equip(u, 'I00193'); else { x.breakItem(u); u.mods = u.mods.filter(m => !m.src || m.src === 'st' || x.S.cards[m.src]?.t !== 'I'); if (u.gsk?.src && x.S.cards[u.gsk.src]?.t === 'I') u.gsk = null; x.equip(u, 'I00193', { plus: { ap: -5, dp: 1, hp: -4 } }); } };
// 비밀의공포
P.M03688 = {
  activated: x => { const key = c => ['동상의열쇠', '비밀의동상'].includes(x.card(c).n), T = x.B.slice(0, x.me.grave.filter(key).length); let k = 0;
    for (const u of T) { if (u.item) { clearSt(u); x.status([u], '속박', 1); } else x.status([u], '고갈', 1); k++; }
    for (let i = x.me.grave.length - 1; i >= 0 && k > 0; i--) if (key(x.me.grave[i])) { x.me.grave.splice(i, 1); k--; } },
  statuses: { 속박: bind },
};
// 섀도우블룸·어비스프레셔: 마음의그림자(남은 턴 수만큼, 최대 3, AP·DP 감소)
const gloom = { on: x => { const n = Math.min(3, x.state.left + 1); smod(x.self, 'ap', -n); smod(x.self, 'dp', -n); } };
const shadow = d => d.race === '섀도우';
P.M03706 = {
  activated: x => { const a = x.A.find(u => shadow(x.d(u))); if (!a) return; const n = x.len(a); for (const c of hu(x, x.foe).filter(c => x.nlen(x.card(c)) === n)) hst(c, 'M03706', '마음의그림자', 3); x.status(x.B.filter(u => x.len(u) === n), '마음의그림자', 3); },
  statuses: { 마음의그림자: gloom },
};
P.M03713 = x => { if (!x.A.length || !x.A.every(u => shadow(x.d(u)))) return; const T = x.B, marked = T.filter(u => x.has(u, '마음의그림자')).map(u => u.card.id);
  x.add(T, { ap: -3, hp: -3 }); for (const id of marked) for (const u of spawned(x.me, () => x.summonAt(id, 'last'))) { u.atOv = '암흑'; u.raceOv = '섀도우'; } };
// 인공여신제작
P.M03717 = {
  activated: x => { x.status(x.A.filter(u => x.d(u).aff === '파소에'), '독창적연금술', 3); for (const c of hu(x, x.me).filter(c => x.card(c).aff === '파소에')) hst(c, 'M03717', '독창적연금술', 3); },
  statuses: { 독창적연금술: { on: x => { if (x.state.n < 2 && !x.state.late) return; const c = x.me.hand[0]; if (!c) return; const t = x.card(c).t; x.addT([x.self], t === 'L' ? { ap: 1, hp: 1 } : t === 'U' ? { ap: 2 } : t === 'I' ? { ap: 1, hp: 2 } : { hp: 2 }, 'permanent'); } } },
};
// 위레브러쉬
const TRIO = ['닉키', '히트브로', '프린'];
P.M03723 = {
  activated: x => { const L = x.A.filter(u => TRIO.includes(nm(x, u))); x.status(x.B.slice(0, L.length), '반목', 1); for (const u of L) x.addHand(x.me, newCard(x, u.card.id)); },
  statuses: { 반목: { on: x => { const U = [...x.hand(x.foe).filter(d => d.t === 'U'), ...x.B.map(x.d)], n = k => U.filter(d => d.n === k).length; smod(x.self, 'ap', -(n('닉키') + n('프린'))); smod(x.self, 'hp', -(n('히트브로') + n('프린'))); } } },
};
// 낙뢰의힘·번개의춤
const bolt = {
  on: x => { const v = x.state.left + 1; smod(x.self, 'ap', 3 * v); smod(x.self, 'hp', v); },
  end: x => { const u = x.self; if (!x.live(u)) return; x.add([u], all(-1)); x.grant([u], '일반공격'); },
};
P.M03726 = {
  activated: x => { const L = x.A.filter(u => ['버마', '네퍼', '티아'].includes(nm(x, u))); x.status(L, '낙뢰', 2); const n = L.filter(u => x.has(u, '낙뢰')).length, t = x.B.slice().sort((p, q) => q.lv - p.lv)[0]; if (n && t) x.status([t], '감전', n * 2); },
  statuses: { 낙뢰: bolt },
};
P.M03782 = {
  activated: x => { if (!x.A.some(u => ['글렌', '광뢰전사', '아트로', '티아'].includes(nm(x, u)))) return; x.status(x.A.filter(u => x.d(u).race === '뇌광인' && !x.has(u, '낙뢰')), '낙뢰', 1);
    const n = x.A.filter(u => x.has(u, '낙뢰')).length, c = hu(x, x.foe).filter(c => lv(x, c) <= n).sort((p, q) => lv(x, q) - lv(x, p))[0]; if (!c || !x.me.field.includes(null)) return;
    x.foe.hand[x.foe.hand.indexOf(c)] = null; for (const u of spawned(x.me, () => x.summonAt(c.id, 'next', { card: c }))) { x.handExtras(u, c); x.status([u], '낙뢰', 3); } },
  statuses: { 낙뢰: bolt },
};
// 희비교차
const GAM = '갬블러';
P.M03734 = {
  activated: x => { const n = units(x).filter(d => d.aff === GAM).length; if (!n) return; const A = x.A.filter(u => x.d(u).aff !== GAM).slice(0, n), B = x.B.filter(u => x.d(u).aff !== GAM).slice(0, n);
    for (const u of [...A, ...B]) u.affOv = GAM; x.status(B, '추락', 3); x.status(x.A, '코인지원', 3); for (const u of x.A) u.mods.push({ s: 'rate', d: 0.3, until: 'turn' }); },
  statuses: { 코인지원: aid },
};
// 개구리의슬픔
const unite = '합심공격', envy = '질투방어';
P.M03744 = {
  activated: x => { if (!x.A.length || !x.A.every(u => x.d(u).race === '프로그')) return; if (![...x.hand(x.foe), ...x.B.map(x.d), ...x.foe.grave.map(x.card), ...x.magics(x.foe).map(m => x.card(m.card))].some(d => d.n === '마법개구리')) return;
    x.status(x.A.filter(u => !x.has(u, '질투')), '합심', 3); x.status(x.B.slice(0, 3), '질투', 3); },
  statuses: {
    합심: { on: x => x.grantOwn([x.self], unite, true, x.state.n === 1 ? 1 : 2) },
    질투: { on: x => { const u = x.self; if (u.st.some(s => s.name === '합심')) { u.st = u.st.filter(s => s.name !== '합심'); if (u.gsk?.name === unite) u.gsk = null; } x.grantOwn([u], envy, false, x.state.n === 1 ? 1 : 2); } },
  },
  skills: {
    [unite]: { on_attack: x => { if (x.ap < 1) return; x.fx.bonus += sum(x.A.filter(u => u !== x.self && u.gsk?.name === unite).map(u => x.st(u, 'ap'))); } },
    [envy]: { on_defend: x => { if (x.other) x.phys(x.A.filter(u => u !== x.self && u.gsk?.name === envy), x.st(x.other, 'ap')); } },
  },
};
// 행복한연인
P.M03748 = x => { if (x.attrKinds() > 1 || !x.A[0]) return; const t = x.B.filter(u => u.lv > x.A[0].lv).sort((p, q) => q.lv - p.lv)[0]; if (!t) return; x.status([t], '고독', 1);
  for (const u of x.B.filter(u => u !== t)) { const d = Math.abs(t.lv - u.lv); if (d) x.add([u], { ap: -d, dp: -d }); } };
// 무빙볼케이노
P.M03809 = {
  activated: x => { const c = hu(x, x.me).find(c => x.card(c).race === MUT), F = x.foe.field, at = F.findLastIndex(Boolean) + 1; if (!c || at >= F.length) return; const n = lv(x, c), b = x.base(x.card(c)), k = x.A.filter(u => x.d(u).race === MUT).length, T = x.B.slice(0, k);
    x.make('무빙볼케이노', 'last', 1, true, x.foe.i, 'U08494'); const v = F[at]; if (v?.kind !== 'U') return; v.lv = n; v.card.lvOv = n; v.card.lvPerm = true; v.base = { ap: b.ap, dp: 0, hp: b.hp }; x.status([v], '속박', 3);
    const d = Math.floor(n / 2); if (d) x.add(T, { ap: -d, hp: -d }); },
  statuses: { 속박: bind },
};
// 살아있는운석
const blaze = P.M03281.statuses.화염;
const fix = (x, u, k, sym) => u.mods.push({ s: 'sym:' + k, sym, v: x.raw(u, k), until: 'turn' });
P.M03816 = {
  activated: x => { const L = x.A.filter(u => x.d(u).at === '불'); for (const u of L) fix(x, u, 'ap', '▲'); const T = x.B.slice(0, L.length); for (const u of T) for (const k of ['ap', 'dp']) { const o = x.symOf(u, k); if (o && o !== '▼') { u.mods = u.mods.filter(m => m.s !== 'sym:' + k); u.mods.push({ s: 'symrm:' + k, syms: o, until: 'turn' }); } fix(x, u, k, '▼'); } x.status(T, '화염', 1); },
  statuses: { 화염: blaze },
};
// 끝없는시련
P.M03820 = {
  activated: x => { const earth = c => x.card(c).t === 'L' && x.card(c).at === '대지', n = Math.ceil([...hc(x.me), ...x.me.grave].filter(earth).length / 2), k = Math.floor(x.me.back.filter(L => x.card(L).at === '대지').length / 3), T = x.B.slice(0, k);
    if (n) x.addT(T, all(-n), 'permanent'); x.status(T, '중급열사', 1); },
  statuses: { 중급열사: { on: x => summerMid(x) } },
};
// 괴수협공 ('포가른' 유닛은 카드 목록에 없음)
P.M02122 = x => { const c = hu(x, x.me).find(c => x.card(c).race === '비스트'); if (!c) return; const n = lv(x, c); x.me.hand[x.me.hand.indexOf(c)] = null; x.me.grave.push(c); x.phys([...new Set([x.B[0], x.B.at(-1)].filter(Boolean))], n); };

// ---------- 9 ----------
const plusItem = (u, n) => { u.item.plus = { ...u.item.plus, ap: (u.item.plus?.ap || 0) + n, hp: (u.item.plus?.hp || 0) + n }; for (const k of ['ap', 'hp']) u.mods.push({ s: k, d: n, until: 'perm', src: u.item.id }); };
// 화염의길
P.M02646 = x => { const a = x.A.find(u => u.item && FIRE_ITEMS.has(u.item.id));
  if (a) { const L = a.item.lvOv ?? x.card(a.item).lv ?? 0, t = x.B.find(u => u.lv % 2 === L % 2); if (t) { x.kill([t]); if (!x.live(t) && x.handEmpty(x.me)) { const it = a.item; x.takeOff(a); const n = Math.max(1, L - 1); it.lvOv = n; it.lvPerm = true; const k = x.card(it).cost || { a: {}, t: L }; if (n < L) it.costOv = x.cardAt(it.id, n).costOv || k; x.addHand(x.me, it); } } }
  for (const u of x.A) if (u.item && FIRE_ITEMS.has(u.item.id)) plusItem(u, 1);
  for (const c of hc(x.me)) if (FIRE_ITEMS.has(c.id)) c.plus = { ...c.plus, ap: (c.plus?.ap || 0) + 1, hp: (c.plus?.hp || 0) + 1 }; };
// 미궁탈출
P.M03420 = x => { const c = hu(x, x.me)[0]; if (c) x.setHand(x.me, x.me.hand.indexOf(c), x.cardAt('I01148', x.S.cards.I01148.lv, true));
  const u = x.A[0]; if (u) x.morphTo(u, 'U04112');
  for (const Q of [x.me, x.foe]) { const L = Q.back.find(L => MAGIC_LANDS.has(L.id)); if (L) x.dropLands(Q, v => v === L, 1); } };
// 깊은좌절
const guardFirst = { on_defend: x => { if (x.other && x.other.lv <= x.self.lv) x.fx.reduce += 1; } };
P.M02215 = {
  activated: x => { const u = x.A[0]; if (u) { const n = x.len(u); lvTurn(u, Math.min(10, u.lv + n)); x.add([u], { ap: 1, hp: 1 }); x.grantOwn([u], '기선제압', false); }
    for (const t of x.B.slice(0, 2)) { const k = cost(x, t); let n = x.len(t); for (const a of Object.keys(k.a)) { const d = Math.min(n, k.a[a]); k.a[a] -= d; k.t -= d; n -= d; } x.soulTurn(t, k); x.grant([t], '솔감소'); } },
  skills: { 기선제압: guardFirst },
};

// ---------- 10 ----------
// 기술파괴: AP 1 이상 공격 때 상대 특수기술을 (그 턴) 일반공격으로 바꾸고 그 수만큼 추가 데미지. 방어기술보다 먼저
const breaker = P.M03147.skills['기술파괴·그림자폭발'].on_attack_seal;
P.M03683 = { activated: x => x.grantOwn(x.A, '기술파괴'), skills: { 기술파괴: { on_attack_seal: breaker } } };
// 겨울의숨결
const frostbite = { on: x => { const u = x.self, k = u.soulOv ? { a: { ...u.soulOv.a }, t: u.soulOv.t } : cost(x, u); if (k.t > 1) { const c = Object.keys(k.a).find(q => k.a[q] > 0); if (c) k.a[c]--; k.t--; u.soulOv = k; } u.upd = (u.upd || 0) + 1; x.add([u], { ap: -2 }); } };
const pierce = { on_attack: x => { if (x.ap < 1 || !x.other) return; x.fx.bonus += Math.max(0, x.st(x.other, 'dp')); x.fx.ignoreDp = true; } };
P.M03538 = {
  activated: x => { if (!x.A.some(u => x.d(u).race === '엘레멘탈' || x.d(u).aff === '미스트캐슬')) return;
    for (const u of x.B.slice(0, 2)) { clearSt(u); x.status([u], ['하급빙결', '중급빙결', '동사'][Math.floor(x.S.rng.next() * 3)], 2); } x.grantOwn(x.A.slice(0, 2), '방어이용'); },
  statuses: { 동사: frostbite }, skills: { 방어이용: pierce },
};
// 의문의최면
P.M01667 = { activated: x => { const a = x.A.find(u => x.d(u).aff === '조커'); if (!a || !toHandFree(x)) return; x.toHand([a]); const t = x.B[0]; if (t) { x.status([t], '속박', 1); capture(x, t); } }, statuses: { 속박: bind } };
// 바다의선물: 같은 칸의 적 핸드 유닛에게 아이템을 착용시키고 적 필드 맨 뒤로
P.M00819 = x => { const i = x.me.hand.findIndex(c => c && x.card(c).t === 'I'), c = x.foe.hand[i], F = x.foe.field, at = F.findLastIndex(Boolean) + 1; if (i < 0 || !c || x.card(c).t !== 'U' || at >= F.length) return; const it = x.me.hand[i];
  x.me.hand[i] = null; x.foe.hand[i] = null; x.make(x.card(c).n, 'last', 1, false, x.foe.i, c.id); const u = F[at]; if (u?.kind === 'U') x.equip(u, it.id); };
// 저주의저울질
P.M00184 = x => { const a = x.A[0]; if (!a) return; const n = a.lv; for (const u of x.B) { const at = x.d(u).at, c = at && at !== '무' && at !== '없음'; lvTurn(u, n); x.soulTurn(u, { a: c ? { [at]: n } : {}, t: n }); const k = x.up(u); if (!c && k > 0) { u.updBack ??= u.upd || 0; u.upd = (u.upd || 0) - k; u.upNcs = true; } } };   // 무속성은 전부 NCS
// 강남이교 ('주유-소교'·'손책-대교' 유닛은 카드 목록에 없음)
P.M02679 = { activated: x => { const n = x.me.back.filter(c => x.card(c).n === '곤륜').length; if (!n) return; const t = x.B.find(u => u.lv <= n); if (t) x.status([t], '위축', 3); }, statuses: { 위축: P.M02792.statuses.위축 } };
// 피버: 팡팡 상태
const PANG = ['하급팡팡', '중급팡팡', '상급팡팡'];
const hatch = (name, id, next) => ({ end: x => { if (!x.me.field.includes(null)) return; const L = spawned(x.me, () => x.make(name, 'last', 1, false, x.me.i, id)); if (next) x.status(L, next, 2); } });
P.M03120 = {
  activated: x => { const best = Math.max(-1, ...x.A.flatMap(u => (u.st || []).map(s => PANG.indexOf(s.name)))); const t = x.A.find(u => !u.st?.some(s => PANG.includes(s.name))); if (t) x.status([t], PANG[Math.min(2, best + 1)], 2); },
  statuses: { 하급팡팡: hatch('청개구리', 'U05659'), 중급팡팡: hatch('마법다람쥐', 'U03322', '하급팡팡'), 상급팡팡: hatch('거대북극곰', 'U03153', '중급팡팡') },
};

export default P;
