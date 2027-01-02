import { pumpCost } from './pump_cost.js';
import { addTurnSkill, equipForTurn } from './shadow_helpers.js';
// Q조: 섀도우·히어로 능력 유닛 직접 코드. shadow[k] = abilities.json의 sh[k], hero = 히어로 능력, skills = x.grantOwn으로 준 기술
import { legendName } from './series.js';
const COLORS = ['불', '물', '숲', '금속', '대지', '빛', '암흑'];
const P = {};
const ids = s => s.split(/[\s,]+/).filter(Boolean).map(v => 'U' + v);
const reg = (list, def) => { for (const id of ids(list)) P[id] = def; };
const noop = () => {};
const at = (x, u) => x.d(u).at;
const self = x => x.self;
const others = x => x.A.filter(u => u !== x.self);
const others1 = x => others(x).slice(0, 1);
const up = (x, L, v, perm) => perm ? x.addT(L, v, 'permanent') : x.add(L, v);
const all3 = n => ({ ap: n, dp: n, hp: n });
const rate = (x, L, r) => { for (const u of L) if (x.live(u)) u.mods.push({ s: 'rate', d: r, until: 'turn' }); };
// 카드 이름(+속성) → ID
const idAt = (x, name, t, attr) => { const C = x.S.cards; const L = Object.keys(C).filter(k => C[k].n === name && C[k].t === t); return L.find(k => C[k].at === attr) || L[0]; };
// 핸드 카드 1(첫 칸부터) 소각 → 소각한 카드 자료
const burnHand = x => { const i = x.me.hand.findIndex(Boolean); if (i < 0) return null; const c = x.me.hand[i]; x.me.hand[i] = null; x.me.grave.push(c); return { d: x.card(c), lv: c.lvOv ?? x.card(c).lv ?? 0 }; };
const nextSummon = (x, id) => x.summonAt(id, 'next');
// 소울 구성
const soulOf = (x, u) => { const d = x.card(u.card), k = u.soulOv || (u.ncs ? { a: {}, t: d.cost?.t || 0 } : u.card.costOv || d.cost) || { a: {}, t: 0 }; return { a: { ...k.a }, t: k.t + (u.neutralAdd || 0) }; };
// 섀도우쉬프트: 자신의 속성소울 1 → 유지비(무소울) 1, 영구 공체+1. 유소울이 없으면 효과 없음
const shiftUpkeep = x => { const u = x.self, k = soulOf(x, u), a = at(x, u), c = k.a[a] > 0 ? a : Object.keys(k.a).find(c => k.a[c] > 0); if (!c) return; k.a[c]--; u.soulOv = k; delete u.neutralAdd; u.upd = (u.upd || 0) + 1; up(x, [u], { ap: 1, hp: 1 }, true); };
// 섀도우오라: 핸드 카드1 소각 → 레벨별 아이템 장착 / 유닛 / 마법 소환
const discardByLevel = (item, unit, magic) => x => { const c = burnHand(x); if (!c) return;
  if (c.lv <= 3) { const u = x.A.find(u => !u.item); if (u) x.equip(u, x.idOf(item, 'I')); }
  else x.make(c.lv <= 5 ? unit : magic, 'next', 1); };
// 장착 아이템 삭제(소각장) 후 아이템 레벨 절반(올림)만큼 영구 공체 증가
const eatItem = x => { const u = x.self; if (!u.item) return; const id = u.item.id, n = Math.ceil(x.ilv(u) / 2); u.mods = u.mods.filter(m => m.src !== id); if (u.gsk?.src === id) u.gsk = null; x.breakItem(u); up(x, [u], { ap: n, hp: n }, true); };
// 종족·소속·속성·직업이 아닌, 다른 아군 유닛의 종족/소속을 핸드 유닛1과 같게
const copyKin = x => { const h = x.me.hand.find(h => h && x.card(h).t === 'U'); if (!h) return; const d = x.card(h); x.self.raceOv = d.race; x.self.affOv = h.affOv ?? d.aff; return true; };
// 아군 필드 빈공간 2 이상이면 자신 제외 아군 전체: 홀수 레벨 하급강화, 짝수 레벨 하급생명회복 1턴
const levelStatus = x => { if (x.empty(x.me) < 2) return; for (const u of others(x)) x.status([u], u.lv % 2 ? '하급강화' : '하급생명회복', 1); };

// ---------- 페르조가무·뫼비우스 계열 ----------
const mobius = x => { if (x.ap < 1) return; const n = Math.max(0, (x.card(x.self.card).up || 0) + (x.self.upd || 0) - (x.self.handUp || 0)); if (n) x.add(x.B.filter(u => x.skill(u) !== '일반공격'), all3(-n)); };
const soulExplo = x => { x.grant([...x.A, ...x.B].filter(u => u.lv <= x.self.lv), '자폭공격'); };
P.U05120 = { on_attack: mobius, on_destroy: soulExplo, shadow: [x => { const u = x.B.filter(u => x.skill(u) !== '일반공격').slice(0, 1); x.status(u, '망각', 1); x.status(u, '하급행운', 1); }] };

// ---------- 섀도우펌핑 + 오라 ----------
P.U05187 = { shadow: [null, x => { const n = x.self.lv; x.add(x.B.slice(0, 3), { ap: -n, dp: -n }); x.kill([x.self]); }] };
P.U05198 = { shadow: [null, x => x.add(others1(x), all3(1))] };
const forestSoul = x => { const n = x.self.lv + 1; x.me.soul.a.숲 = (x.me.soul.a.숲 || 0) + n; x.me.soul.t += n; x.vanish([x.self]); };
reg('05200 05202', { shadow: [null, forestSoul] });
P.U05208 = { shadow: [null, x => x.coin(others1(x), 1)] };
P.U05211 = { shadow: [null, x => rate(x, others1(x), 0.1)] };

// ---------- 2차 강화 + 쉬프트 + 기술 부여 오라 ----------
const nextFoeAfter = x => x.B.find(u => u.slot > x.fx.foeSlot);
P.U05215 = P.U05216 = { shadow: [null, x => x.grantOwn([x.self], '시체폭발')], skills: { 시체폭발: { on_kill: x => { const n = x.other?.base?.hp || 0; if (n) x.pool(x.B, n, 'HP'); } } } };
P.U05217 = P.U05218 = { shadow: [null, x => x.grantOwn([x.self], '이블피어싱')], skills: { 이블피어싱: { on_kill: x => { const n = x.fx?.overkill || 0, u = x.fx && nextFoeAfter(x); if (n && u) x.hp([u], n); } } } };
const soulRecover = x => { const o = x.other; if (!o) return; const c = x.d(o).cost || { a: {}, t: 0 }; for (const [a, n] of Object.entries(c.a || {})) x.me.nextSoul.a[a] = (x.me.nextSoul.a[a] || 0) + n; x.me.nextSoul.t += c.t || 0; };
P.U05219 = { shadow: [null, x => x.grantOwn([x.self], '소울회수')], skills: { 소울회수: { on_kill: soulRecover } } };
P.U05220 = { on_kill: noop, shadow: [null, x => x.grantOwn([x.self], '소울회수')], skills: { 소울회수: { on_kill: soulRecover } } };
// 어스푸쉬(12-12 확정): AP1 이상·자신 AP>적 AP·데미지를 입힌 경우, 적을 일반기술+행동불능으로 만들고 맨 뒤로. 파괴되면 발동 안 함
const earthPush = x => { const o = x.other; if (!o || x.ap < 1 || !(x.fx.hpDmg > 0) || x.st(o, 'hp') <= 0 || !(x.ap > x.fx.ap0.get(o))) return; o.sealed = o.sealed || 'turn'; o.acted = true; x.fx.noCounter = true; x.toBack([o]); };
P.U05225 = P.U05226 = { shadow: [null, x => x.grantOwn([x.self], '어스푸쉬')], skills: { 어스푸쉬: { on_attack_post: earthPush } } };

// ---------- 아이템 삭제 쉬프트 ----------
reg('05229 05230 05231 05235', { shadow: [eatItem] });

// ---------- 속성소울 → 유지비 쉬프트 + 핸드 소각 오라 ----------
P.U05248 = { shadow: [shiftUpkeep, discardByLevel('저주의인형', '다크플레임', '데스메리오트')] };
P.U05255 = { on_damaged: x => { const n = x.fx?.hpDmg || 0; if (n) x.add([x.self], { ap: n }); }, shadow: [shiftUpkeep, discardByLevel('피의망토', '그렉', '처절한결투')] };
P.U05262 = { shadow: [shiftUpkeep, discardByLevel('상어지느러미', '쇼커리자드', '표류')] };
P.U05269 = { shadow: [shiftUpkeep, discardByLevel('독장미채찍', '라이노크로스', '거대화')] };
P.U05276 = { shadow: [shiftUpkeep, discardByLevel('크로스보우', '메탈프릭', '괴수제압')] };
P.U05283 = { shadow: [shiftUpkeep, discardByLevel('바실리스크눈', '샌드피오', '추방결정')] };
P.U05290 = { shadow: [shiftUpkeep, discardByLevel('글래스소드', '트윙클디펜더', '소울블렛')] };

// ---------- 할로윈 ----------
// 매혹능력(방어기술): 자신 파괴시 파괴시킨 유닛으로 자신 핸드 유닛1 교체(소울은 원래 핸드 카드 것)
const charm = x => { const k = x.killer; if (!k) return; const h = x.me.hand.find(h => h && x.card(h).t === 'U'); if (!h) return; const d = x.card(h); if (h.id === k.card.id) x.me.grave.push({ id: h.id, k: x.S.uid++, made: true }); h.costOv = h.costOv || d.cost; h.lvOv = h.lvOv ?? d.lv; h.lvPerm = true; h.id = k.card.id; h.made = true; for (const key of ['hm', 'gsk', 'gear', 'hst', 'hadd', 'hset', 'hsym', 'hcoin']) delete h[key]; x.carryTo(k, h); x.ungear(h, 'keep'); };
P.U05321 = { shadow: [x => x.grantOwn([x.self], '매혹능력', false)], skills: { 매혹능력: { on_destroy: charm } } };
// 밴딩어택: AP1 이상 공격시 자신과 종족이 같은 아군 핸드·필드 유닛(자신 제외) AP/HP+1
const banding = x => { if (x.ap < 1) return; const r = x.d(x.self).race; if (!r || r === '없음') return; x.add(others(x).filter(u => x.d(u).race === r), { ap: 1, hp: 1 }); x.handMod(x.me, d => d.t === 'U' && d.race === r, { ap: 1, hp: 1 }); };
P.U05322 = { shadow: [x => x.grantOwn([x.self], '밴딩어택', true, 1), levelStatus], skills: { 밴딩어택: { on_attack: banding } } };
P.U05323 = { shadow: [copyKin, levelStatus] };

// ---------- 핸드 1 파괴 후 같은 속성의 특정 유닛 소환 ----------
const trade = name => x => { if (!burnHand(x)) return; const id = idAt(x, name, 'U', at(x, x.self)); if (id) nextSummon(x, id); };
for (const [id, name] of [['05440', '브루털페이스'], ['05447', '고블린라이더'], ['05454', '머메이드댄서'], ['05461', '정령의수목'], ['05468', '리빙캐논'], ['05475', '오크예언자'], ['05482', '소녀천사']]) reg(id, { shadow: [trade(name)] });

// ---------- 의문공격(적 필드 맨 뒤 유닛에게 부여) ----------
const doubt = x => { if (x.self.kind === 'U' && x.st(x.self, 'ap') % 2 === (x.turn % 10) % 2) x.toHand([x.self]); };
reg('05490 05491 05492 05493 05494 05495', { shadow: [x => x.grantOwn(x.B.slice(-1), '의문공격')], skills: { 의문공격: { on_attack: doubt } } });

// ---------- 핸드 카드1 → 마법 교체 ----------
const handToMagic = name => x => { const i = x.me.hand.findIndex(Boolean), id = x.idOf(name, 'M'); if (i >= 0 && id) x.setHand(x.me, i, { id, k: x.S.uid++, made: true }); };
for (const [id, name] of [['05506', '소울콜링'], ['05520', '얼음도끼투척'], ['05527', '침입자봉쇄'], ['05534', '투명잠입'], ['05541', '지배자의텃세'], ['05548', '도서전달']]) reg(id, { shadow: [handToMagic(name)] });

// ---------- 유지비1 영구 제거 + 다음 위치에 소환 ----------
const upkeepSummon = (name, rk) => x => { const u = x.self; if ((x.card(u.card).up || 0) + (u.upd || 0) - (u.handUp || 0) > 0) u.upd = (u.upd || 0) - 1; const C = x.S.cards, id = Object.keys(C).find(k => C[k].n === name && C[k].t === 'U' && (!rk || C[k].rk === rk)); if (id) nextSummon(x, id); };
for (const [id, name, rk] of [['05549', '섀도우위치'], ['05550', '룬메이커', 'N'], ['05551', '펭귄샤먼'], ['05552', '그린울프'], ['05553', '스파이크맨'], ['05554', '놀자폭병'], ['05555', '화이트워리어']]) reg(id, { shadow: [upkeepSummon(name, rk)] });

// ---------- 핸드의 같은 이름 유닛 AP/HP-3 → 자신 +3 ----------
const drainHand = x => { const name = x.d(x.self).n; const h = x.me.hand.find(h => h && x.card(h).t === 'U' && x.card(h).n === name); if (!h) return; const b = x.base(x.card(h)); const cur = k => (h.hm || []).filter(m => m.s === k).reduce((v, m) => m.set != null ? m.set : v + m.d, b[k]); if (cur('ap') <= 3 || cur('hp') <= 3) return; h.hm = [...(h.hm || []), { s: 'ap', d: -3 }, { s: 'hp', d: -3 }]; x.add([x.self], { ap: 3, hp: 3 }); };
reg('05564 05565 05566 05567 05568 05569 05570', { shadow: [drainHand] });

// ---------- 히어로 ----------
const frontSummon = (x, id) => { const u = x.summonAt(id, 'last'); if (u) x.toFront(u); return u; };
P.U06077 = { hero: x => { const L = x.me.back[0]; if (!L) return; L.id = x.idOf('지배자의숲', 'L'); x.dropLands(x.me, () => false, 0); } };
P.U06078 = { hero: x => x.grantOwn(x.A.filter(u => at(x, u) === '숲'), '전략적은폐', false), skills: { 전략적은폐: { on_destroy: x => { x.me.deck.unshift({ id: x.self.card.id, k: x.S.uid++, made: true }); } } } };
P.U06079 = { hero: x => { const u = x.A[0], h = x.me.hand.find(h => h && x.card(h).t === 'I' && x.card(h).at === '금속'); if (u && h) x.equip(u, h.id); } };
// 빛 소울로 낼 수 있는(유소울 수만큼) 소각장 맨 위 유닛. 필드가 꽉 차도 소울은 내고 카드는 사라짐(원작)
P.U06084 = { hero: x => { const G = x.me.grave, need = c => Object.values((c.costOv || x.card(c).cost)?.a || {}).reduce((a, v) => a + v, 0), have = x.me.soul.a.빛 || 0; const i = G.findLastIndex(c => x.card(c).t === 'U' && need(c) > 0 && need(c) <= have && need(c) <= x.me.soul.t); if (i < 0) return; const card = G[i], n = need(card); x.me.soul.a.빛 = have - n; x.me.soul.t -= n; G.splice(i, 1); if (!x.me.field.every(Boolean)) frontSummon(x, card.id); x.me.nextSoul.t -= 1; } };
P.U06107 = { hero: x => { const L = x.me.back.find(c => ['불지옥의계곡', '불지옥'].includes(x.card(c).n)); if (L) x.swapLand(x.me, x.card(L).n, '유라카의불산'); } };
// 핸드 유닛을 소환 소울·레벨은 그대로 두고 다른 카드로
const keepSoul = (x, h, id) => { const d = x.card(h); if (h.id === k.card.id) x.me.grave.push({ id: h.id, k: x.S.uid++, made: true }); h.costOv = h.costOv || d.cost; h.lvOv = h.lvOv ?? d.lv; h.lvPerm = true; h.id = id; h.made = true; delete h.hm; };
P.U06111 = { hero: x => { const h = x.me.hand.find(h => h && x.card(h).t === 'U'); if (h) keepSoul(x, h, 'U00162'); } };
P.U06112 = { hero: x => { const L = x.me.hand.filter(h => h && x.card(h).t === 'U'); for (const h of L) h.affOv = '트윙클'; ['프링콘', '게르던'].forEach((name, i) => { const h = L[i], id = x.idOf(name, 'U'); if (h && id) { if (h.id === k.card.id) x.me.grave.push({ id: h.id, k: x.S.uid++, made: true }); for (const k of ['hm', 'affOv', 'costOv', 'lvOv', 'lvPerm', 'gsk']) delete h[k]; h.id = id; h.made = true; } }); } };

// ---------- 전체 -1 섀도우오라 계열 ----------
const allMinus = x => x.add(x.B, { ap: -1, dp: -1 });
P.U06281 = {
  on_attack: x => { if (x.ap < 1 || x.me.grave.length < 2) return; x.burn(x.me, () => true, 2); x.addT([x.self], { ap: 1, hp: 1 }, 'permanent'); },
  shadow: [allMinus, x => { const u = x.self; u.mods.push({ s: 'dp', set: 1, until: 'perm' }); u.coin = Object.fromEntries(Object.entries(u.coin).map(([k, c]) => [k, c && c.op === '-' ? { ...c, op: '+' } : c])); delete u.coinEff; }],
};
P.U06282 = { on_kill: x => { const i = x.me.hand.findIndex(h => h && ['M', 'E'].includes(x.card(h).t)), id = x.idOf('메테오', 'M'); if (i < 0 || !id) return; const h = x.me.hand[i], d = x.card(h); x.setHand(x.me, i, { id, k: x.S.uid++, made: true, costOv: h.costOv || d.cost, lvOv: h.lvOv ?? d.lv }); }, shadow: [allMinus] };
// 자신 뒤쪽 빈칸부터 마법 n장
const magicBehind = (x, name, n) => { const F = x.me.field, id = x.idOf(name, 'M'); for (let i = x.self.slot; id && i < F.length && n > 0; i++) if (!F[i]) { F[i] = { kind: 'M', card: { id, k: x.S.uid++, made: true }, owner: x.me.i, slot: i, lv: x.S.cards[id].lv || 0, acted: false, placedTurn: x.turn }; n--; } };
P.U06283 = { on_destroy: x => { const id = x.idOf('리콜', 'M'); for (let n = (x.me.soul.a.물 || 0) + 1; id && n > 0; n--) if (!x.putAt(x.me, x.self.slot, id)) break; },   // 쓰러진 자리 바로 뒤에 끼워 넣음(그 자리도 찬 것으로 셈, 원작)
  shadow: [allMinus] };
P.U06284 = { on_destroy: x => { x.foe.hand.forEach((h, i) => { if (!h) return; const t = x.card(h).t, name = t === 'M' ? '거미줄함정' : t === 'E' ? '산성구름' : null, id = name && x.idOf(name, 'M'); if (id) x.setHand(x.foe, i, x.cardAt(id, x.S.cards[id].lv || 0, true)); }); }, shadow: [allMinus] };
P.U06285 = { on_defend: x => { x.me.deck.unshift({ id: x.idOf('아너버클러', 'I'), k: x.S.uid++, made: true }); x.me.life += 1; if (!x.self.item) x.equip(x.self, x.idOf('장인의명검', 'I')); }, shadow: [allMinus] };
P.U06286 = { shadow: [allMinus] };

// ---------- 천하명궁 등: 종족·소속 쉬프트 + 고유 기술 ----------
const nextFoeReady = x => x.B.find(u => u.slot > x.fx.foeSlot && !u.acted);
reg('06321 06337 06342', { shadow: [copyKin] });
P.U06322 = { on_kill: x => { const n = x.other?.base?.hp || 0; if (n) x.pool(x.B, n, 'HP'); }, shadow: [copyKin] };
P.U06327 = { on_kill: x => { const n = x.fx?.overkill || 0, u = x.fx && nextFoeAfter(x); if (n && u) x.hp([u], n); }, shadow: [copyKin] };
P.U06331 = { on_destroy: x => { let best = null; for (const h of x.foe.hand) if (h && (!best || x.card(h).lv > x.card(best).lv)) best = h; if (best) x.addHand(x.me, x.cardAt(best.id, Math.max(1, (best.lvOv ?? x.card(best).lv) - 1), true)); }, shadow: [copyKin] };
P.U06332 = { on_kill: soulRecover, shadow: [copyKin] };
P.U06336 = { on_attack: x => { if (x.ap < 1) return; const u = nextFoeReady(x); if (u && x.st(u, 'ap') % 2 === x.mu(x.me) % 2) x.set([u], { ap: 0 }); }, shadow: [copyKin] };
// 자신 뒤쪽 빈칸에 마법(전투 중 처치·파괴)
const magicAfter = (name, stun) => x => { const F = x.me.field, id = x.idOf(name, 'M'); for (let i = x.self.slot + 1; id && i < F.length; i++) if (!F[i]) { F[i] = { kind: 'M', card: { id, k: x.S.uid++, made: true }, owner: x.me.i, slot: i, lv: x.S.cards[id].lv || 0, acted: !!stun, placedTurn: x.turn }; break; } };
P.U06347 = { on_kill: magicAfter('낙석', true), shadow: [copyKin] };
P.U06352 = { on_kill: magicAfter('라이트닝볼트'), shadow: [copyKin] };
const handPlus = (x, L, spec) => { for (const h of L) h.hm = [...(h.hm || []), ...Object.entries(spec).map(([s, d]) => ({ s, d }))]; };
const handUnits = (x, P) => P.hand.filter(h => h && x.card(h).t === 'U');
P.U06351 = { on_attack: x => { if (x.ap < 1 || !x.other) return; const k = x.other.kills || 0, v = { ap: k + 1, hp: k + 1 }; if (k % 2) x.add(x.A, v); else handPlus(x, handUnits(x, x.me), v); }, shadow: [copyKin] };

// ---------- 히어로: 필드 빈칸에 마법 소환 ----------
const put = (x, name, n = 1) => x.make(name, 'empty', n);
const landCount = (x, f) => x.me.back.filter(c => f(x.card(c))).length;
P.U06353 = { hero: x => put(x, landCount(x, d => d.at === '암흑') % 2 ? '사신홀수베기' : '사신짝수베기') };
P.U06354 = { hero: x => { const k = x.attrKinds(); if (x.pureSoul('불')) put(x, '파이어볼'); else if (k === 0 || k >= 2) put(x, '더블파이어'); } };
P.U06355 = { hero: x => { const n = Math.ceil(x.back(x.me, '물의근원지') / 2); if (n) x.add(x.A.slice(0, 1), { dp: n }); put(x, '프로즌커터'); } };
P.U06356 = { hero: x => { const c = burnHand(x); if (c) put(x, '비스트그루핑', c.lv <= 4 ? 1 : c.lv <= 7 ? 2 : 3); } };
P.U06357 = { hero: x => { const c = burnHand(x); if (!c) return; const t = c.d.t; if (t === 'I' || t === 'E') put(x, '포위공격'); put(x, '소드맨', t === 'U' || t === 'M' ? 2 : 1); } };
const heavier = (u, n) => { u.upd = (u.upd || 0) + n; u.lv += n; if (u.soulOv) u.soulOv = { a: { ...u.soulOv.a }, t: u.soulOv.t + n }; else u.neutralAdd = (u.neutralAdd || 0) + n; };   // 무소울 +n(유지비·레벨 함께)
P.U06358 = { hero: x => { const L = x.B; if (L.length === 1) heavier(L[0], 2); else if (L.length) for (const u of [L[0], L.at(-1)]) heavier(u, 1); put(x, '사막의갈증'); } };
P.U06359 = { hero: x => { const n = x.hand(x.me).length, e = x.handEmpty(x.me); if (n >= e) put(x, '천상의힘부여'); if (e >= n) put(x, '홀리힐'); } };

// ---------- 히어로: 소각장 1 소각 → 핸드에 마법 생성 ----------
const graveHero = (f, name) => x => { if (!x.burn(x.me, d => d.t === 'U' && f(d), 1) || x.handEmpty(x.me) < 1) return; x.give(x.me, name); };
P.U06417 = { hero: graveHero(d => d.race === '스켈톤', '스켈톤그로잉') };
P.U06418 = { hero: graveHero(d => d.aff === '로그', '암살독구매') };
P.U06419 = { hero: graveHero(d => d.race === '터틀', '범핑터틀') };
P.U06420 = { hero: graveHero(d => d.aff === '레인저' || d.aff === '레인져', '사냥준비') };
P.U06421 = { hero: graveHero(d => d.aff === '콜렉터', '재산강탈') };
P.U06422 = { hero: graveHero(d => d.race === '미어캣', '진지탈환') };
P.U06423 = { hero: graveHero(d => d.aff === '트윙클', '트윙클전송진') };
P.U06491 = { hero: x => { const u = x.A[0]; if (u) u.kills = (u.kills || 0) + 1; x.frontMagic(x.idOf('화룡의가호', 'M')); } };

// ---------- 소울크로스 부여 ----------
const soulCross = x => { if (x.ap < 1 || !x.other) return; const o = x.other, u = nextFoeReady(x), n = Math.abs(x.up(o) - (o.lv - x.neutral(o))); if (n && u) x.hp([u], n); };
reg('06396 06398 06400 06402 06404 06406 06408', { on_attack: noop, shadow: [x => x.grantOwn([x.self], '소울크로스')], skills: { 소울크로스: { on_attack: soulCross } } });

// ---------- 공체합에 따라 비용이 늘어나는 섀도우펌핑(1 → 11 이상 2 → 20 이상 3) ----------
const tierPump = x => x.add([x.self], { ap: 1, hp: 1 });
const firstUnit = (x, f) => x.me.hand.find(h => h && x.card(h).t === 'U' && f(x.card(h), h));
P.U06425 = { on_kill: x => { if (x.other) magicLast(x, x.other.lv <= x.self.lv ? '파이어볼' : '파이어링'); }, shadowCost: pumpCost, shadow: [tierPump] };
const magicLast = (x, name) => { const F = x.me.field, i = F.findLastIndex(Boolean) + 1, id = x.idOf(name, 'M'); if (id && i < F.length) F[i] = { kind: 'M', card: { id, k: x.S.uid++, made: true }, owner: x.me.i, slot: i, lv: x.S.cards[id].lv || 0, acted: true, placedTurn: x.turn }; };
reg('06426 06428 06429 06430', { shadowCost: pumpCost, shadow: [tierPump] });
P.U06427 = { on_kill: x => { const h = firstUnit(x, d => d.lv <= (x.other?.lv ?? 0)); if (h) x.summonAt(h.id, 'last'); }, shadowCost: pumpCost, shadow: [tierPump] };
P.U06439 = { on_kill: x => { const i = x.foe.hand.findIndex(h => h && x.card(h).t === 'U'); if (i >= 0) { x.foe.grave.push(x.foe.hand[i]); x.foe.hand[i] = null; } }, shadow: [x => x.add([x.self], { ap: 2, hp: 2 })] };
P.U06471 = { shadow: [x => x.add([x.self], { ap: 2 })] };

// ---------- 전설의기사 ----------
const AFF = { 전설의반지: 'hp', 전설의검: 'hp', 전설의방패: 'ap', 전설의갑옷: 'hp', 전설의왕관: 'ap', 전설의신발: 'dp', 전설의목걸이: 'ap' };
P.U01718 = { on_attack: x => { const n = legendName(x); if (x.ap < 1 || !n) return; const id = x.idOf(n, 'I'); if (id) x.equip(x.self, id); } };
P.U06472 = {
  on_attack: x => { const name = legendName(x); if (x.ap < 1 || !name) return; const s = AFF[name], id = x.idOf(name, 'I'); if (!id) return; const u = x.self; x.afterAttack(() => { if (!x.live(u)) return; x.equip(u, id); u.mods.push({ s, d: 1, until: 'equip', src: id }); }); },
  shadow: [x => { const n = x.B.every(u => u.lv <= x.self.lv) ? 2 : 1; x.add([x.self], { ap: n, hp: n }); }],
};

// ---------- 히어로(루나틱 카드 글) ----------
P.U06495 = { hero: x => { if (!x.B.length) return; const top = x.B.reduce((m, u) => x.raw(u, 'ap') > x.raw(m, 'ap') ? u : m); x.status([top], '열사', 3); x.toNeutral(top); x.grantOwn(x.A.slice(0, 1), '환상폭발', false); }, skills: { 환상폭발: { on_destroy: x => { if (x.killer?.st?.length) x.kill([x.killer]); } } } };
P.U06514 = { hero: x => { const h = x.me.hand.find(h => h && x.card(h).t === 'U'), C = x.S.cards, id = Object.keys(C).find(k => C[k].n === '티니아' && C[k].rk === 'N'); if (h && id) keepSoul(x, h, id); } };
P.U06606 = { hero: x => { const id = x.idOf('파이어링', 'M'); const a = x.me.hand.findIndex(Boolean); if (a >= 0) x.setHand(x.me, a, x.cardAt(id, 2, true)); const b = x.foe.hand.findIndex(h => h && x.card(h).t !== 'L'); if (b >= 0) x.setHand(x.foe, b, x.cardAt(id, 5, true)); } };
P.U06608 = { hero: x => { const h = x.me.hand.find(h => h && x.card(h).t === 'U'); if (!h) return; const k = e => [...(e || [])].sort().join(), q = k(x.hd(h).eq); x.status(x.B.filter(u => k(u.eqOv || x.d(u).eq) === q).slice(0, 1), '폴리모프', 2); } };
const ncsSwap = (x, f, name, t) => { const i = x.foe.hand.findIndex(h => h && f(x.card(h))), id = x.idOf(name, t); if (i >= 0 && id) x.setHand(x.foe, i, x.cardAt(id, x.S.cards[id].lv || 0, true)); };
P.U06610 = { hero: x => { const zero = x.me.lp <= 0; ncsSwap(x, d => d.t === 'M' && d.n !== '모래지옥', '모래지옥', 'M'); if (zero) ncsSwap(x, d => d.t === 'U' && d.n !== '샌드스토커', '샌드스토커', 'U'); } };
P.U06611 = { hero: x => { const before = new Set(x.me.field); x.make('위스프', 'empty', 2); x.status(x.me.field.filter(u => u && !before.has(u)), '중급강화', 1); } };

// ---------- 탈렌티움 ----------
const TAL = x => x.idOf('탈렌티움', 'I');
reg('06543 06544 06545 06546 06547 06548 06549', {
  on_kill: x => { x.equip(x.self, TAL(x)); if (x.self.item?.id === TAL(x)) x.self.sealed = 'perm'; },
  shadow: [x => { const u = x.self; if (u.item?.id !== TAL(x)) return; const id = u.item.id; u.mods = u.mods.filter(m => m.src !== id); if (u.gsk?.src === id) u.gsk = null; x.breakItem(u); x.addT([u], { ap: 3, hp: 3 }, 'permanent'); }],
});

// ---------- 빙결·씨앗 ----------
P.U06717 = {
  on_attack: x => { if (x.ap < 1 || !x.other) return; const s = x.other.st?.find(s => s.name === '상급빙결'); if (s) s.left += 1; else x.status([x.other], '중급빙결', 2); },
  shadow: [x => x.make(x.attacking() ? '프로즌아머' : '프로즌', 'next', 1)],
};
P.U06718 = {
  on_attack: x => { if (x.ap < 5) return; const a = x.B.find(u => u !== x.other && u.item); if (a) x.status([a], '데스', 1); const b = x.B.find(u => u !== x.other && !u.item);   // 맞은 상대는 빼고(원작)
    if (b) x.equip(b, x.idOf('마비의씨앗', 'I'), { noStat: [{ s: 'ap', set: 4 }, { s: 'dp', d: -2 }, { s: 'hp', set: 4 }] }); },
  shadow: [
    x => { const id = x.idOf('마비의씨앗', 'I'); if (x.burn(x.foe, (d, c) => c.id === id, 1)) x.equip(x.self, x.idOf('가시나무갑옷', 'I')); },
    x => x.add(x.A.slice(0, 2), { ap: 1, hp: 1 }),
  ],
};
// 자신에게 기술제거 방어기술 영구 부여
P.U06779 = { shadow: [x => { x.self.sealed = false; x.grantOwn([x.self], '기술제거', false, Infinity); }], skills: { 기술제거: { on_defend_seal: x => { x.self.sealed = 'perm'; if (x.other) x.other.sealed = 'perm'; } } } };

// ---------- AP를 3~7 무작위로 영구 변경 ----------
const randAp = x => { x.self.mods.push({ s: 'ap', set: 3 + x.S.rng.int(5), until: 'perm' }); };
reg('06828 06831 06832', { shadow: [randAp] });
P.U06829 = { on_attack: x => { if (x.ap < 1 || !x.other) return; const c = x.d(x.other).cost || { a: {}, t: 0 }, col = Object.values(c.a || {}).reduce((n, v) => n + v, 0); if (!col || c.t - col <= 0) x.kill([x.other]); }, shadow: [randAp] };
P.U06830 = { on_attack: noop, shadow: [randAp] };
P.U06833 = { on_attack: x => { if (x.ap < 1) return; x.fx.bonus += others(x).filter(u => x.skill(u) === x.skill(x.self)).length; }, shadow: [randAp] };
P.U06834 = { on_destroy: x => { const k = x.killer; if (!k) return; const sh = x.S.ab[k.card.id]?.sh || []; if (!k.noAbility && sh.some((_, i) => !k.shGone?.includes(i))) x.kill([k]); }, shadow: [randAp] };


// ---------- 히켈딤·실렌반덴·파워즈·열정의홀던 ----------
const upkeepOfU = (x, u) => (x.card(u.card).up || 0) + (u.upd || 0) - (u.handUp || 0);
P.U07280 = {
  on_kill: x => { const u = x.self; if (upkeepOfU(x, u) <= 0) return; const k = soulOf(x, u), a = at(x, u); k.a[a] = (k.a[a] || 0) + 1; k.t = Math.max(k.t, Object.values(k.a).reduce((n, v) => n + v, 0)); u.soulOv = k; delete u.neutralAdd; u.upd = (u.upd || 0) - 1; x.make('악마의분노', 'last', 1); },
  shadow: [x => { const u = x.self, a = at(x, u), k = soulOf(x, u), c = k.a[a] > 0 ? a : Object.keys(k.a).find(c => k.a[c] > 0); const m = x.me.field.find(m => m && m.kind === 'M' && x.card(m.card).at === '불'); if (!c || !m) return; const n = Math.floor((m.lv ?? x.card(m.card).lv ?? 0) / 2); x.kill([m]); k.a[c]--; u.soulOv = k; delete u.neutralAdd; u.upd = (u.upd || 0) + 1; if (n) up(x, [u], { ap: n, hp: n }, true); }],
};
P.U07283 = {
  on_kill: x => { const d = Math.min(3, Math.floor(x.st(x.self, 'ap') / 3)); if (d <= 0) return; x.add([x.self], { ap: -d }); if (!x.fx) return; let n = d; for (const u of x.B.filter(u => u !== x.other && x.live(u))) { if (n <= 0) break; x.add([u], { ap: -n, hp: -n }); n--; } },
  shadow: [x => { x.add([x.self], { ap: 1 }); x.set([x.self], { dp: upkeepOfU(x, x.self) }); }],
};
const clearStatus = u => { u.st = []; };
P.U07285 = { shadow: [x => { const u = x.B.find(u => u.st?.some(s => s.name === '태양광휘')); if (!u) return; u.st = u.st.filter(s => s.name !== '태양광휘'); x.add([x.self], { ap: 3, hp: 3 }); x.self.upd = (x.self.upd || 0) + 1; }] };
P.U07301 = {
  on_destroy: x => { x.S.noKill = x.self; const h = x.me.hand[0]; if (!h || x.card(h).t !== 'U') return; x.me.hand[0] = { id: x.self.card.id, k: x.S.uid++, made: true }; x.burn(x.me, (d, c) => c.k === x.self.card.k, 1); x.summonAt('U07302', 'next'); },   // 열정의홀던을 쓰러뜨린 것은 킬로 세지 않음(원작)
  shadow: [x => { if (x.turn < 12) return; const u = x.self; u.upd = (u.upd || 0) + 2; up(x, [u], { ap: 2, dp: 1, hp: 2 }, true); x.grant([u], '기술파괴/기술방어', 'permanent'); }],
};

// ---------- 운명의끈·강한증오(방어기술 추가 부여) ----------
reg('07306 07307 07308 07309 07310 07311 07312 07507 07508 07509 07510 07511 07512 07513', { shadow: [x => addTurnSkill(x, '운명의끈')], skills: { 운명의끈: { on_destroy: x => { const k = x.killer; if (k && (x.d(k).dp || 0) >= 60) x.kill([k]); } } } });
reg('07338 07340 07342', { shadow: [x => x.addOwn([x.self], '강한증오')], skills: { 강한증오: { on_destroy: x => x.add(x.B, { ap: -1, hp: -1 }) } } });

// ---------- 아이템 장착 + 유지비1 ----------
const equipUp = name => x => equipForTurn(x, x.idOf(name, 'I'));
for (const [id, name] of [['07347', '눈물꽃'], ['07349', '무도회가면'], ['07350', '미라쥐젬'], ['07351', '미라쥐젬']]) reg(id, { shadow: [equipUp(name)] });

// ---------- 디아이비 ----------
const soulingCost = x => { const u = x.self, odd = (x.me.deck.length % 10) % 2 === 1, a = at(x, u); const k = soulOf(x, u), sum = () => Object.values(k.a).reduce((n, v) => n + v, 0);
  if (u.lv < 5) { if (odd) { u.upd = (u.upd || 0) + 1; return; } k.a[a] = (k.a[a] || 0) + 1; k.t += 1; }
  else if (odd) { if (upkeepOfU(x, u) <= 0) return; u.upd = (u.upd || 0) - 1; k.a[a] = (k.a[a] || 0) + 1; k.t = Math.max(k.t, sum()); }
  else { const c = k.a[a] > 0 ? a : Object.keys(k.a).find(c => k.a[c] > 0); if (!c) return; k.a[c]--; u.upd = (u.upd || 0) + 1; }
  u.soulOv = k; delete u.neutralAdd; };
reg('07361 07362 07363 07364 07365 07366 07367', { on_soul_cost: soulingCost, shadow: [x => { if (upkeepOfU(x, x.self) > 1) x.self.upd = (x.self.upd || 0) - 1; }, x => { const u = x.B.find(u => u.st?.length); if (u) clearStatus(u); }] });

// ---------- 섀도우오라(투지) ----------
const fight = x => { const u = others(x).find(u => !u.acted && !x.stun(u) && (x.d(u).dp || 0) < 60); if (u) x.add([u], (x.d(u).dp || 0) < 40 ? { ap: 1, hp: 2 } : { ap: 2, hp: 1 }); };
reg('07368 07370 07371 07372 07374', { shadow: [fight] });
P.U07373 = { on_damaged: x => { const n = x.fx?.hpDmg || 0; if (n) x.add([x.self], { ap: n }); }, shadow: [fight] };


// ---------- 세그와흐(L7)·듀라한제너럴·침식의기사·마스터오브둠 ----------
const dragonMemory = x => { const k = x.self.kills || 0; if (k < 1) return; const id = k <= 2 ? x.idOf('용의심장', 'I') : x.idOf(k === 3 ? '고대의소환술' : k === 4 ? '용의약속' : k === 5 ? '에인션트파워' : '붉은용의숨결', 'M'); if (id && !x.me.hand[0]) x.setHand(x.me, 0, { id, k: x.S.uid++, made: true }); };
const peer = x => { const o = x.other; if (o && x.card(o.card) && o.lv < Math.ceil(x.self.lv / 2) && (x.d(o).dp || 0) >= 15) o.sealed = o.sealed || 'turn'; };
reg('07521 07522 07523 07524 07525 07526 07527', { on_kill: dragonMemory, on_defend: peer, shadow: [copyKin] });
const LOSTLAND = ['죽음의보루', '펜터론의방', '왕궁폐허', '숲의경계', '세알성당', '동트는사막', '공성기지'];
reg('07584 07585 07586 07587 07588 07589 07590', {
  on_destroy: x => { const k = x.killer; if (k && upkeepOfU(x, k) <= 0) x.kill([k]); },
  shadow: [x => { const n = Math.min(2, Math.floor(landCount(x, d => LOSTLAND.includes(d.n)) / 2)); if (n) x.add([x.self], { hp: n }); }],
});
const handUnit = x => x.me.hand.find(h => h && x.card(h).t === 'U');
reg('07675 07676 07677 07678 07679 07680 07681', { shadow: [
  x => { const h = handUnit(x); if (h) x.self.eqOv = [...(x.card(h).eq || [])]; },
  x => { const h = handUnit(x); if (!h) return; const e = x.card(h).eq || []; if (e.includes('만능') || e.length >= 3) x.status([x.self], '중급강화', 1); else if (e[0]) x.status([x.self], e[0] + '오오라', Infinity); },
] });
const purge = u => { if (!u?.st?.some(s => s.name !== '데스')) return; u.st = u.st.filter(s => s.name === '데스'); u.stCoin = null; };
P.U07704 = {
  on_attack: x => { const o = x.other; if (!o) return; const n = o.st?.length || 0, sc = o.stCoin; x.fx.bonus += 2 * n; purge(o); o.stCoin = sc; if (!n) {   /* 상태가 없던 상대에게만(원작) */ x.status([o], '데스', 3); x.status([o], '중급블라인드', 3); } },
  on_destroy: x => { const k = x.killer; if (!k) return; purge(k); x.status([k], '고갈', 2); },
  shadow: [x => { if (x.attacking()) return; const n = x.mu(x.foe); const at3 = (c, v) => x.add(x.A.slice(0, c), { hp: v }); if (n <= 0) at3(3, 2); else if (n === 1) at3(2, 1); else at3(1, 1); }],
};


// ---------- 자크더애로우 ----------
P.U07751 = { shadow: [x => x.grantOwn([x.self], '서먼애로우/기선제압')], skills: { '서먼애로우/기선제압': { on_kill: x => x.make('리빙애로우', 'next'), on_defend: x => { if (x.other && x.fx && x.other.lv <= x.self.lv) x.fx.reduce += 1; } } } };

// ---------- 응축 유닛 섀도우(AP상승·힘의집중) ----------
// 자기 공격 기술은 두고 공격 기술을 '추가' 부여
const addLib = (x, u, name) => { x.grant([u], name); if (u.gsk?.name === name) u.gsk.rows = [...(x.S.effects[u.card.id] || []).filter(r => ['on_attack', 'on_kill'].includes(r[0]) && !(r[7] || '').includes('G')), ...u.gsk.rows]; };
const apRise = x => { const u = x.self; u.mods = u.mods.filter(m => m.s !== 'sym:ap'); u.mods.push({ s: 'sym:ap', sym: '▲', v: x.st(u, 'ap'), until: 'turn' }); addLib(x, u, '기술봉쇄'); };
const focus = x => { const u = x.self, n = (u.st || []).filter(s => s.name !== '응축').length; if (!n) return; u.st = u.st.filter(s => s.name === '응축'); u.stCoin = null; x.add([u], { ap: n, hp: n }); };
reg('07790 07791 07792 07793 07795 07796', { shadow: [apRise, focus] });

// ---------- 커즈드밀(히어로 파워) ----------
const cursedMeal = attr => ({ on_attack: x => x.heroUp(1), on_destroy: x => { const k = x.killer; if (k && x.live(k)) { k.neutralAdd = (k.neutralAdd || 0) + 1; k.lv += 1; } }, hero: x => x.add(x.A.filter(u => at(x, u) === attr).slice(0, 2), { ap: 1, hp: 1 }) });
for (const [id, a] of [['07967', '암흑'], ['07968', '불'], ['07969', '물'], ['07970', '숲'], ['07971', '금속'], ['07972', '대지'], ['07973', '빛']]) reg(id, cursedMeal(a));

// ---------- 아바크라자크·워렉카가르 ----------
const unUp = x => { const u = x.B.find(u => ['ap', 'dp', 'hp'].some(k => x.symOf(u, k) === '▲')); if (u) for (const k of ['ap', 'dp', 'hp']) { u.mods = u.mods.filter(m => !(m.s === 'sym:' + k && m.sym === '▲')); u.mods.push({ s: 'symrm:' + k, syms: ['▲'], until: 'perm' }); } };
const giveDoubt = x => x.grantOwn(x.B.slice(-1), '의문공격');
const doubtSkills = { 의문공격: { on_attack: doubt } };
P.U07974 = {
  on_attack: x => { if (x.ap < 1) return; if (x.foe.grave.filter(c => x.card(c).t === 'U').length < 4) return; x.burn(x.foe, d => d.t === 'U', 4); const u = x.fx && x.B.find(v => v !== x.other && !v.acted && !x.stun(v)), id = x.idOf('데브', 'U');   // 다음 유닛이 아니라 맨 앞부터 행동 가능한 유닛(원작)
   if (u && id) x.morphTo(u, id); },
  shadow: [unUp, giveDoubt], skills: doubtSkills,
};
P.U07975 = { on_kill: x => x.make('헬파이어', 'last', 1), shadow: [unUp, giveDoubt], skills: doubtSkills };


// ---------- 의문공격 마왕급(07977~07979) ----------
const stillOn = x => x.me.field[x.self.slot] === x.self;
const perm = (u, spec) => { for (const [s, v] of Object.entries(spec)) u.mods.push({ s, set: v, until: 'perm' }); };
P.U07977 = {
  on_attack: x => { if (x.ap < 1) return; if (x.A.some(u => x.d(u).n === '아츠카에삭')) { x.add([x.self], { ap: 2, hp: 2 }); return; } const u = x.putAt(x.me, x.self.slot + 1, x.cardAt(x.idOf('아츠카에삭', 'U'), 2)); if (u) { perm(u, { ap: 3, dp: 1, hp: 3 }); u.lv = 2; u.soulOv = { a: { 숲: 1 }, t: 2 }; u.upd = (u.upd || 0) + 1 - x.up(u); } },
  shadow: [unUp, giveDoubt], skills: doubtSkills,
};
P.U07978 = { on_attack: x => { if (x.other) x.status([x.other], '고갈', 1); }, shadow: [unUp, giveDoubt], skills: doubtSkills };
P.U07979 = {
  on_kill: x => { const H = x.me === x.foe ? [] : x.foe.hand, id = x.idOf('메마른대지', 'L'); if (id && H.filter(h => h && x.card(h).n === '메마른대지').length < 2) { const i = H.findIndex(h => h && x.card(h).n !== '메마른대지'); if (i >= 0) x.setHand(x.foe, i, { id, k: x.S.uid++, made: true }); } const n = H.filter(h => h && x.card(h).t === 'L').length + 1; x.add([x.self], { ap: n, hp: n }); },
  shadow: [unUp, giveDoubt], skills: doubtSkills,
};

// ---------- 컨슘 + 특정 유닛 파괴 섀도우 ----------
const consume = x => { const o = x.other; if (o && o.lv <= 2) { const n = o.base?.hp || 0; if (n) x.add([x.self], { hp: n }); } };
const named = (x, name) => others(x).find(u => x.d(u).n === name);
const consumeWith = f => ({ on_kill: consume, shadow: [f] });
const sacrifice = (names, f) => x => { for (let i = 0; i < names.length; i++) { const u = named(x, names[i]); if (u) { x.kill([u]); f(x, i, u); return; } } };
const sacrificeAll = (names, f) => x => { const L = names.map(n => n === x.d(x.self).n ? x.self : named(x, n)); if (L.every(Boolean)) { x.kill(L); f(x); } };
P.U08022 = consumeWith(sacrifice(['희생자', '제물탐색자'], (x, i) => up(x, [x.self], { ap: i + 1, hp: i + 1 }, true)));
P.U08023 = consumeWith(sacrifice(['퍼밀리어버드', '아너위치'], (x, i) => x.make('블루플레임', 'last', i + 1)));
P.U08024 = consumeWith(sacrifice(['호수의주인', '루레이웨'], (x, i) => { if (i) x.status(x.B, '질식', 2); else { const L = x.B.filter(u => x.skill(u) !== '일반공격').slice(0, 2); x.add(L, { ap: -2 }); x.grant(L, '일반공격'); } }));
P.U08025 = consumeWith(sacrificeAll(['도토리투척병', '레이지휩'], x => x.make('로케카에삭', 'last')));
P.U08026 = consumeWith(sacrificeAll(['파소에아처', '파소에가디언', '철갑룡'], x => x.summonAt('U08029', 'last')));
P.U08028 = consumeWith(x => { if (!x.me.hand.some(h => !h)) return; sacrifice(['매지컬아처', '피어스발탄'], (x, i, victim) => victim.dead && x.addHand(x.me, i ? x.cardAt('U08028', 3, false) : { id: 'U08028', k: x.S.uid++, made: true }))(x); });

// ---------- 속성 유소울 → 유지비 쉬프트 ----------
reg('08081 08082 08083 08084 08085 08086 08087', { shadow: [shiftUpkeep] });
reg('08039 08040 08041 08042 08043 08044 08045', { on_destroy: x => x.make('적장목베기', 'last', 1), shadow: [shiftUpkeep] });

// ---------- 툴세트 / 툴로드 ----------
const toolSet = name => x => { const u = x.A.find(u => u.slot > x.self.slot), id = x.idOf(name, 'I'); x.kill([x.self]); if (u && id) x.equip(u, id); };
const toolLoad = name => x => { const id = x.idOf(name, 'I'); x.kill([x.self]); if (id && x.me.hand.some(h => !h)) x.addHand(x.me, { id, k: x.S.uid++, made: true }); };
for (const [id, a, b] of [['08152', '크루얼펜던트', '소울리스스컬'], ['08153', '계약의검', '업화의계약서'], ['08154', '마나콜렉터', '블루매직북'], ['08155', '성장의우리', '고대숲의연꽃'], ['08156', '비밀의동상', '동상의열쇠'], ['08157', '잊혀진조각상', '에이션트본'], ['08158', '여명의검', '황혼의검']]) reg(id, { shadow: [toolSet(a), toolLoad(b)] });

// ---------- 마인스피릿 ----------
reg('08166 08167 08168 08169 08170 08171 08172', {
  on_attack: x => { if (x.ap < 1) return; const n = x.hand(x.me).filter(d => d.t === 'L').length; if (n) x.add([x.self], { ap: n, hp: n }); },
  on_destroy: x => { const i = x.foe.hand.findIndex(Boolean); if (i < 0) return; x.foe.grave.push(x.foe.hand[i]); x.foe.hand[i] = null; },
  shadow: [x => { const i = x.me.hand.findIndex(h => h && x.card(h).t === 'L'), id = x.idOf('곡괭이', 'I'); if (i >= 0 && id) x.setHand(x.me, i, { id, k: x.S.uid++, made: true }); }],
});

// ---------- 에네퍼브렌 ----------
const highest = (x, st) => x.B.filter(u => !u.st?.some(s => s.name === st)).sort((a, b) => b.lv - a.lv).slice(0, 1);
const oblivion = x => x.status(highest(x, '중급망각'), '중급망각', 1);
const tenacious = x => { const o = x.other; if (!o?.st?.length) return; const a = x.st(o, 'ap'); x.add([o], { ap: -2, hp: -2 }); x.fx.reduce += Math.max(0, 2 - (a - x.st(o, 'ap'))); };   // AP가 ★여도 데미지 계산에서는 2 줄어듦(원작)
P.U08173 = { on_defend: tenacious, shadow: [oblivion] };
P.U07282 = { on_defend: tenacious, shadow: [x => { const u = highest(x, '표적'); x.status(u, '표적', 1); x.grant(u, '일반공격'); x.morphTo(x.self, 'U08173'); }] };


// ---------- 손패·소각장 계열(08394·08403·08417·08603) ----------
const symNow = (u, k) => [...u.mods].reverse().find(m => m.s === 'sym:' + k)?.sym ?? (u.sym?.[k] || u.synSym?.[k] || '');
const setSym = (x, u, k, sym, v) => { const val = v ?? x.raw(u, k); u.sym = { ...u.sym, [k]: '' }; u.mods = u.mods.filter(m => m.s !== 'sym:' + k); u.mods.push({ s: 'sym:' + k, sym, v: val, until: 'perm' }); };
P.U08394 = {
  on_attack: x => { if (x.ap < 1 || !x.me.hand[0]) return; const t = x.card(x.me.hand[0]).t; if (t === 'L') return; const G = x.foe.grave; for (let i = G.length - 1; i >= 0; i--) if (x.card(G[i]).t === t) { const n = G[i].lvOv ?? x.card(G[i]).lv ?? 0; G.splice(i, 1); if (n) x.add([x.self], { ap: n }); return; } },
  on_destroy: x => { if (!x.me.hand.some(h => !h)) return; const colored = c => Object.values((c.costOv || x.card(c).cost)?.a || {}).reduce((a, v) => a + v, 0); let best = null; for (const c of x.foe.grave) if (colored(c) > 0 && (!best || colored(c) >= colored(best))) best = c; if (!best) return; x.foe.grave.splice(x.foe.grave.indexOf(best), 1); const c = x.cardAt(best.id, best.lvOv ?? x.card(best).lv, true); if (x.card(best).t === 'U') x.setHandUp(c, x.card(best).up || 0); x.addHand(x.me, c); },
  shadow: [copyKin],
};
reg('08403 08404 08405 08406 08407 08408 08409', {
  on_attack: x => { if (x.ap < 1 || !x.other) return; for (const k of ['ap', 'dp', 'hp']) if (['★', '▲', '▼'].includes(symNow(x.other, k))) setSym(x, x.other, k, '▼'); },
  on_defend: x => { if (!x.other) return; const n = ['ap', 'dp', 'hp'].filter(k => symNow(x.other, k)).length; if (n) { const old = new Set(x.self.mods); x.add([x.self], { ap: n, hp: n }); for (const m of x.self.mods) if (!old.has(m)) m.until = 'perm'; } },
  shadow: [x => { const u = x.B[0]; if (u) { u.mods.push({ s: 'symrm:dp', syms: ['★', '▲', '▼'], until: 'perm' }); setSym(x, u, 'dp', '★', 0); } }],
});
P.U08417 = {
  on_attack: x => { if (x.ap < 1) return; const u = x.A.find(u => u.slot > x.self.slot && !u.acted), n = x.hand(x.me).filter(d => d.t === 'M').length; if (u && n) { x.add([u], { ap: n, hp: n }); if (x.other) x.add([x.other], { ap: n }); } },   // 원작은 상대 AP도 같은 수만큼 오름
  on_destroy: x => { const id = x.idOf('메테오리턴', 'M'); if (!id) return; x.burn(x.me, d => d.n === '메테오리턴', x.me.grave.length); if (x.me.hand.some(h => !h)) x.addHand(x.me, { id, k: x.S.uid++, made: true }); },
  shadow: [x => { if (copyKin(x)) x.add([x.self], { ap: 1, hp: 1 }); }],
};
const VICE = ['바이스캐논', '바이스스피어', '바이스플뤼겔', '바이스베리어'];
const isVice = (x, u) => u.item && VICE.includes(x.S.cards[u.item.id].n);
P.U08603 = {
  on_attack: x => { if (x.self.item) return; const c = [...x.me.hand, ...x.me.grave].find(c => c && x.card(c).t === 'I' && VICE.includes(x.card(c).n)); if (c) x.equip(x.self, c.id); },
  on_destroy: x => { if (isVice(x, x.self)) x.me.hand[0] = { id: 'U08603', k: x.S.uid++, made: true }; },
  shadow: [
    x => { const i = x.me.hand.findIndex(Boolean); if (i < 0) return; const h = x.me.hand[i], lv = h.lvOv ?? x.card(h).lv; if (lv >= 1 && lv <= 4) x.setHand(x.me, i, { id: 'U0' + (8603 + lv), k: x.S.uid++, made: true }); },
    x => { const u = x.self; if (!isVice(x, u)) return; const id = u.item.id, lv = x.ilv(u), st = String(x.S.cards[id].st || '').split('/').map(v => parseInt(v.replace(/[^\d-]/g, ''), 10) || 0); u.mods = u.mods.filter(m => m.src !== id); x.breakItem(u); u.lv += Math.ceil(lv / 2); up(x, [u], { ap: Math.ceil(st[0] / 2), hp: Math.ceil(st[2] / 2) }, true); },
  ],
};

// ---------- 적성자·촉매·점령의깃발·디케·와판야 ----------
const equipSelfGrow = x => { const u = x.self; if (u.item) return; x.status([u], '고갈', 2); x.add([u], { ap: 2, hp: 2 }); };
reg('06929 06930 06931 06932 06933 06934 06935', { shadow: [equipSelfGrow] });
P.U06957 = { shadow: [x => { const u = x.self; if (!u.item || x.S.cards[u.item.id].n !== '탈렌티움') return; const id = u.item.id; u.mods = u.mods.filter(m => m.src !== id); x.breakItem(u); up(x, [u], { ap: 3, hp: 3 }, true); }] };
P.U07160 = {
  on_attack: noop,
  shadow: [unUp, x => { const h = x.me.hand.find(h => h && x.card(h).t === 'U'); if (!h) return; const aff = h.affOv ?? x.card(h).aff; if (['연합국', '다크로어', '크룩스교국'].includes(String(aff).replace(/\s/g, ''))) x.self.affOv = aff; }],
};
P.U07202 = {
  on_attack: x => { const o = x.other; if (x.ap < 1 || !o) return; const k = soulOf(x, o), c = Object.values(k.a).reduce((n, v) => n + v, 0); if (c <= 0 || k.t - c <= 0) x.kill([o]); },
  on_defend: x => { const n = x.B.filter(u => x.skill(u) !== '일반공격').length; if (n) x.add([x.self], { ap: n, hp: n }); },
  shadow: [copyKin],
};
P.U07029 = { hero: P.U06111.hero };

P.U07794 = { on_attack: x => { if (x.other && x.other.lv >= x.self.lv) x.add([x.self], { ap: 1 }); }, shadow: [apRise, focus] };

export default P;
