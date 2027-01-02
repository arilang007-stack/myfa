import { defSk } from './custom_o2.js';
import { ATK as SK_ATK, DEF as SK_DEF, MID as SK_MID } from './skills_o.js';
import { temporaryHandLevelChange } from './hand.js';
// N조 유닛 직접 구현. x = effects.js customApi 도우미 (x.self 자신, x.other 전투 상대, x.ap 전투 시작 AP, x.fx 이번 공격)
const uid = x => x.S.uid++;
const newCard = (x, id) => ({ id, k: uid(x), made: true });
const rand = (x, L) => L[Math.floor(x.S.rng.next() * L.length)];
const att = x => x.ap >= 1;                                   // 상대에게 거는 효과는 AP 1 이상
const foeU = x => att(x) && x.other && x.live(x.other) ? x.other : null;
const heads = x => (x.self.flips || []).filter(Boolean).length;
const after = x => { const s = x.other ? x.other.slot : x.fx.foeSlot; return x.B.filter(u => u.slot > s); };   // 상대 유닛 다음의 적 유닛
// 증감(그 턴 / 영구). 싸우는 두 유닛은 game.js가 HP를 판정하고, 그 밖의 유닛은 HP 0이면 바로 파괴
function mod(x, u, spec, perm = false) {
  if (!u || !x.live(u)) return;
  for (const [s, d] of Object.entries(spec)) if (d) u.mods.push({ s, d, until: perm ? 'perm' : 'turn', post: !!u.flips, src: x.self.card.id });
  if (u !== x.self && u !== x.other && x.st(u, 'hp') <= 0) x.kill([u]);
}
const lvUp = (x, u, n) => { u.lv = Math.max(0, u.lv + n); if (u.lvBack != null) u.lvBack += n; x.S.log.push({ e: 'level', p: u.owner, slot: u.slot, lv: u.lv }); };
// 유닛의 소환 소울 구성(효과로 바뀐 것 포함)
function soulOf(x, u) {
  const d = x.card(u.card), k = u.soulOv || (u.ncs ? { a: {}, t: d.cost?.t || 0 } : u.card.costOv || d.cost) || { a: {}, t: 0 };
  return { a: { ...k.a }, t: k.t + (u.neutralAdd || 0) };
}
const colored = k => Object.values(k.a).reduce((a, b) => a + b, 0);
const neutral = (x, u) => { const k = soulOf(x, u); return Math.max(0, k.t - colored(k)); };
const COLORS = ['불', '물', '숲', '금속', '대지', '빛', '암흑'];
const setSoul = (u, k) => { u.soulOv = k; delete u.neutralAdd; };
// 무소울(=유지비) 1 → 자기 속성 유소울 1
function toColor(x, u) {
  const k = soulOf(x, u), at = x.d(u).at;
  if (k.t <= colored(k) || !COLORS.includes(at)) return;
  k.a[at] = (k.a[at] || 0) + 1; if (x.up(u) > 0) u.upd = (u.upd || 0) - 1; setSoul(u, k);
}
// 유소울 1 → 유지비(무소울) 1
function toUpkeep(x, u) {
  const k = soulOf(x, u), at = x.d(u).at, c = k.a[at] > 0 ? at : Object.keys(k.a).find(n => k.a[n] > 0);
  if (!c) return;
  k.a[c]--; u.upd = (u.upd || 0) + 1; setSoul(u, k);
}
// 유소울 1 증가(레벨도 1 증가)
function addColor(x, u) {
  const k = soulOf(x, u), at = x.d(u).at;
  if (COLORS.includes(at)) k.a[at] = (k.a[at] || 0) + 1; else k.a.없음 = (k.a.없음 || 0) + 1;   // 무속성 유닛은 무속성 NCS가 늘어 유지비는 그대로(원작)
  k.t += 1; setSoul(u, k); lvUp(x, u, 1);
}
// 지정한 ID의 유닛을 만들고 그 유닛을 돌려줌
function spawn(x, id, where, stun = false) {
  const before = new Set(x.me.field);
  x.make(x.S.cards[id].n, where, 1, stun, x.me.i, id);
  return x.me.field.find(u => u && !before.has(u)) || null;
}
// 핸드 카드 레벨 증감(무소울부터, 최소 1). 필드에 올린 뒤 1턴 지나면 원래대로
function handLv(x,h,d) {
  const cd=x.card(h);
  if(cd.t!=='L'&&cd.cost&&(h.lvOv??cd.lv)+d>=1)temporaryHandLevelChange(h,cd,{delta:d});
}
const handAddStat = (h, spec) => { h.hm = [...(h.hm || []), ...Object.entries(spec).filter(([, d]) => d).map(([s, d]) => ({ s, d, perm: false }))]; };
const handUnits = (x, P) => P.hand.filter(h => h && x.card(h).t === 'U');

// ---- 여러 카드가 함께 쓰는 것 ----
// 리더십 외 "디바인오라": 매턴 같은 속성의 핸드 유닛 수만큼 공/체
const divine = x => { const at = x.d(x.self).at, n = x.hand(x.me).filter(d => d.t === 'U' && d.at === at).length; x.add([x.self], { ap: n, hp: n }); };
// 환상훔치기
const stealStatus = x => {
  const o = foeU(x), s = o?.st?.[0]; if (!s) return;
  o.st = o.st.filter(v => v !== s);
  if (!o.st.length) { o.stCoin = null; }
  x.S.log.push({ e: 'statusGone', p: o.owner, slot: o.slot, name: s.name, why: 'remove' });
  const n = x.mu(x.me); if (n > 0) x.status([x.self], s.name, n);
};
// 비전이터
const visionEater = x => {
  const o = foeU(x); if (!o) return;
  const n = o.st?.length || 0;
  if (n === 1) { if (!x.foe.field.every(Boolean)) { x.grant([o], '일반공격'); x.toBack([o]); o.acted = true; } }   // 필드가 꽉 차 있으면 아무 일도 없음(원작)
 
  else if (n === 2) x.toDeck([o]);
  else if (n >= 3) x.kill([o]);
};
const specialUnit = (x, u) => !u.noAbility && x.skill(u).split('/').some(s => s !== '일반공격' && s !== '일반방어');
// 뫼비우스 / 소울익스플로
const mobius = x => { if (!att(x)) return; const n = x.up(x.self); if (n) for (const u of x.B.filter(u => specialUnit(x, u))) mod(x, u, { ap: -n, dp: -n, hp: -n }); };
const soulExplo = x => x.grant([...x.A, ...x.B].filter(u => u !== x.self && u.lv <= x.self.lv), '자폭공격');
// 방어강탈: 상대의 방어기술(기술방어 제외)을 영구히 빼앗음
const DEF = ['on_defend', 'on_damaged', 'on_destroy'], ATK = ['on_attack', 'on_kill'];
const stealDefense = x => {
  const o = foeU(x); if (!o || o.sealed) return;
  if (o.noDef || !defSk(x, o)) return;   // 방어기술이 없는 유닛
  const g = o.gsk, own = x.S.effects[o.card.id] || [];
  const rows = (g && (g.both || !g.atk) ? g.rows : own).filter(r => DEF.includes(r[0]) && !(r[7] || '').includes('G'));
  const name = g && !g.atk ? g.name : (x.card(o.card).sk || '일반공격'); if (name === '일반공격') return;   // 방어기술이 없는 유닛
  if (!rows.length || name.includes('기술방어')) return;
  { const n = name.split('/').at(-1); if (n === '리제너레이션' || n in SK_ATK && !(n in SK_DEF) && !(n in SK_MID)) return; }   // 공격기술은 못 빼앗음(원작)
  o.gsk = g && (g.atk || g.both)
    ? { name: g.name, rows: g.rows.filter(r => ATK.includes(r[0])), atk: true, both: true, left: g.left, src: null }
    : { name: '일반방어', rows: [], atk: false, left: Infinity, src: null };
  const s = x.self.gsk;
  x.self.gsk = s && (s.atk || s.both)
    ? { name: s.name, rows: [...s.rows.filter(r => ATK.includes(r[0])), ...rows], atk: true, both: true, left: s.left, src: null }
    : { name, rows: [...rows], atk: false, left: Infinity, src: null };
  x.self.gsk.add = o.gsk.add = true;   // 공격기술은 둘 다 그대로
};
// 플라잉샷(레아·루티): 앞면 수로 기술이 영구히 바뀜
const flyShot = x => { if (!att(x)) return 0; if (!x.self.flyShot) { const n = Math.min(3, heads(x)); if (n) x.self.flyShot = n; } return x.self.flyShot || 0; };
const drainAll = (x, L) => { for (const u of L) mod(x, u, { ap: -1, hp: -1 }); };
// 랜덤어택
const randomAttack = x => {
  const k = rand(x, ['장비', '마법', '야수']); x.self.eqOv = [k];
  const o = foeU(x); if (o && x.eq(o, k)) x.status([o], '스턴', 2);
};
// 그로잉
const growing = x => {
  const u = x.self; if (!x.has(u, '그로잉') || u.lv >= 10) return;
  lvUp(x, u, 1); mod(x, u, x.turn % 2 ? { ap: 1 } : { hp: 1 }, true);
};
// 신령
const SPIRIT = { 암흑: 'U01342', 불: 'U02530', 물: 'U01350', 숲: 'U01360', 금속: 'U01366', 대지: 'U02555', 빛: 'U00545' };
const spirit = x => { const id = SPIRIT[x.d(x.self).at]; if (id) spawn(x, id, 'last'); };
// 소울이용
const soulPower = x => { if (att(x)) x.fx.power = x.st(x.self, 'ap') + neutral(x, x.self); };
const soulBonus = x => { if (att(x)) x.fx.bonus += neutral(x, x.self); };
const soulKeep = x => toColor(x, x.self);
// 헤리티지
const heritage = x => { const h = x.me.hand[0]; if (h && x.card(h).t === 'U') h.gear = x.idOf((h.lvOv ?? x.card(h).lv) <= 3 ? '차원의파편' : '비밀의열쇠', 'I'); };
// 소울링
const soulRing = x => {
  const u = x.self; if (!x.has(u, '소울링')) return;
  const odd = (x.me.deck.length % 10) % 2 === 1;
  if (u.lv >= 5) { if (odd) toColor(x, u); else toUpkeep(x, u); }
  else if (odd) u.upd = (u.upd || 0) + 1; else addColor(x, u);
};
const soulRingAtkDown = x => {
  const k = soulOf(x, x.self), c = colored(k), n = x.up(x.self);
  if (x.other) mod(x, x.other, { ap: -c, hp: -c });
  for (const u of after(x).filter(u => !u.acted).slice(0, 2)) mod(x, u, { ap: -n, hp: -n });
};
// 켄드스케일 / 드릴콜렉터
const lastLandLen = (x, P) => P.back.length ? x.nlen(x.card(P.back.at(-1))) : 0;
const kendScale = x => { if (att(x)) x.fx.bonus += Math.abs(lastLandLen(x, x.me) - lastLandLen(x, x.foe)); };
const drill = x => {
  const lv = h => h.lvOv ?? x.card(h).lv;
  const a = handUnits(x, x.me).sort((p, q) => lv(p) - lv(q))[0], b = handUnits(x, x.foe).sort((p, q) => lv(q) - lv(p))[0];
  if (a) a.gear = x.idOf('드릴', 'I');
  if (b) b.gear = x.idOf('망가진드릴', 'I');
};
// 빛과그림자
const lightShadow = x => {
  if (!x.other) return;
  const n = x.other.lv, lv = h => h.lvOv ?? x.card(h).lv;
  const h = n % 2 ? handUnits(x, x.me).find(h => lv(h) > n) : handUnits(x, x.foe).find(h => lv(h) < n);
  if (h) h.gear = x.idOf(n % 2 ? '탈렌티움' : '심장석', 'I');
};
const creed = strong => x => { const a = x.other && x.d(x.other).aff; if (a && a !== '없음') x.fx.reduce += a === strong ? 2 : 1; };
// 체인징컬러: 아군 백필드가 가장 많이 생성하는 유소울 속성
const changeColor = x => {
  if (!x.has(x.self, '체인징컬러')) return;
  const n = {};
  for (const L of x.me.back) for (const [a, v] of Object.entries(x.card(L).prod?.a || {})) n[a] = (n[a] || 0) + v;
  const top = Math.max(0, ...Object.values(n));
  if (top && n[x.d(x.self).at] !== top) x.self.atOv = Object.keys(n).find(a => n[a] === top);
};
const fruit = x => { if (!x.has(x.self, '열매맺기')) return; const k = x.self.kills || 0; x.equip(x.self, x.idOf(k >= 3 ? '황금사과' : k ? '홍과' : '체력의사과', 'I')); };
// 베네눔 유니온
const unionBuff = x => {
  const u = x.self, d = x.d(u), L = x.A.filter(v => v !== u);
  if (!x.has(u, '유니온')) return;
  const r = L.filter(v => x.d(v).race === d.race).length, a = d.aff === '없음' ? 0 : L.filter(v => x.d(v).aff === d.aff).length;
  mod(x, u, { ap: r, hp: r, dp: a });
};
const venomStates = x => { x.status([x.self], '새크리파이스', Infinity); x.status([x.self], '유니온', Infinity); unionBuff(x); };

// 에피소드 1~3 카드 ID 범위(지형 제외) — data/cards_full.csv 에피소드 열
const EP13 = [['I', 1, 309], ['M', 1, 69], ['M', 71, 150], ['M', 152, 204], ['M', 206, 211], ['M', 213, 235], ['M', 238, 238], ['M', 240, 249], ['M', 1992, 1997], ['U', 1, 498], ['U', 3920, 3925], ['U', 4351, 4357]];
const ep13 = id => EP13.some(([p, a, b]) => id[0] === p && +id.slice(1) >= a && +id.slice(1) <= b);

// 공격흡수 / 생명흡수
// 매직스크롤: (턴×3 + 상대 소울×2 + 필드 빈칸×3 + 필드 카드 수×2, 파괴되는 자신도 셈) ÷ 5의 나머지로 정해짐(원작)
const SCROLL = {"U05905": ["M00003", "M00105", "M00116", "M00399", "M00482"], "U05906": ["M00737", "M00101", "M00816", "M01215", "M01890"], "U05907": ["M00012", "M00544", "M00146", "M00208", "M02186"], "U05908": ["M00739", "M01130", "M00549", "M00568", "M00485"], "U05909": ["M00395", "M00573", "M00530", "M00264", "M02188"], "U05910": ["M00026", "M00148", "M00065", "M00455", "M00487"], "U05911": ["M00883", "M01161", "M00383", "M00460", "M01998"]};
export const scrollNo = x => { const f = Math.min(5, x.me.field.filter(Boolean).length + (x.me.field.includes(x.self) ? 0 : 1)); return (x.turn * 3 + x.foe.soul.t * 2 + (5 - f) * 3 + f * 2) % 5; };
const absorb = {
  on_attack: x => { const o = foeU(x); if (!o) return; x.drain(o, 'ap'); if (o.lv < x.self.lv) mod(x, x.self, { ap: 1 }, true); },
  on_defend: x => { const o = x.other; if (!o) return; x.drain(o, 'hp'); if (o.lv < x.self.lv) mod(x, x.self, { hp: 1 }, true); },
};

export default {
  U00562: { on_attack: x => { const o = foeU(x); if (o && o.item) x.kill([o]); } },
  U02216: { turn_start: divine },
  U02220: { turn_start: divine },
  U02571: { on_attack: x => { const n = heads(x), h = x.foe.hand.find(h => h && x.card(h).t !== 'L' && (h.lvOv ?? x.card(h).lv) === n); if (h) x.addHand(x.me, newCard(x, h.id)); } },
  U02788: { on_destroy: x => {
    if (!x.me.hand[0]) {
      const [n, t] = rand(x, [['트윈볼케이노', 'M'], ['플레어윈드', 'M'], ['피닉스스톰', 'M'], ['킨타노의갈망', 'M'], ['플레어플래그', 'I']]);
      x.setHand(x.me, 0, newCard(x, x.idOf(n, t)));
    } else {
      const u = spawn(x, x.idOf(rand(x, ['히드라', '아크데빌', '인페르노스톤', '드래곤로드', '레드드래곤', '라리크', '연화', '메사']), 'U'), 'next', true);
      if (u) u.ncs = true;
    }
  } },
  U02841: { on_kill: x => {
    const items = ['킬러나이프', '크로스보우', '핼버드', '캐논', '미스릴갑옷', '투석기', '발리스타', '목조전차'];
    const u = x.A.find(u => u.slot > x.self.slot && !u.item && !u.acted);
    if (u) x.equip(u, x.idOf(items[Math.max(0, Math.min(7, x.self.kills - 1))], 'I'));
  } },
  U02883: { on_attack: x => { x.fx.bonus += x.st(x.self, 'dp'); } },
  U03193: {
    on_attack: x => { if (att(x)) x.fx.bonus += x.me.lp * 2; },
    on_destroy: x => { const n = x.self.kills || 0; if (n) x.status(x.A.filter(u => u !== x.self).slice(0, n), '하급행운', 3); },
  },
  U03220: { on_attack: x => {
    let n = Math.floor(x.me.back.filter(c => x.card(c).at === '대지').length / 3);
    if (!x.pureSoul('대지')) n = Math.max(0, n - 1);
    x.fx.bonus += n; mod(x, x.self, { hp: n });
  } },
  U03300: { on_attack: x => {
    if (!att(x)) return;
    const u = x.self; x.set([u], { ap: 0 });
    u.dmg = 0; u.dpDmg = 0;
    u.mods = u.mods.filter(m => !((m.s === 'dp' || m.s === 'hp') && m.d < 0 && !['syn', 'aura'].includes(m.src) && m.src !== u.item?.id));
    for (const k of ['dp', 'hp']) mod(x, u, { [k]: Math.max(0, u.base[k] - x.st(u, k)) });
  } },
  U03354: { on_attack: x => { if (!att(x)) return; x.fx.power = x.hand(x.foe).length; x.set([x.self], { hp: x.hand(x.me).length }); } },
  U03381: { on_destroy: x => { const n = heads(x); x.status(x.B.filter(u => x.raw(u, 'dp') === n), '행동불능', 1); } },
  U03514: { on_attack: x => { if (x.S.attacker !== x.self.owner) return; x.fx.power = x.st(x.self, 'ap') + x.mu(x.me); } },
  U03687: { on_destroy: x => { const n = heads(x), u = x.A.find(u => u.slot > x.self.slot && !u.acted); if (n && u) x.status([u], '하급행운', n); } },
  U04074: { on_attack: x => { if (!att(x)) return; const d = x.st(x.self, 'dp'); if (!d) return; x.set([x.self], { dp: 0 }); mod(x, x.self, { hp: d + 1 }); } },
  U04208: { on_attack: x => { const o = foeU(x); if (o) x.fx.power = x.st(x.self, 'ap') + neutral(x, o); } },
  U04363: { on_attack: stealStatus },
  U04384: { on_attack: stealStatus },
  U04422: { on_attack: stealStatus },
  U04450: { on_attack: stealStatus },
  U04477: { on_soul_cost: x => { const k = x.self.kills || 0; if (x.has(x.self, '순교') && k) x.add(x.A, { ap: k, hp: k }); } },
  U04527: { on_attack: soulPower, on_kill: soulKeep },
  U04621: { on_kill: x => { for (const u of x.A) addColor(x, u); } },
  U04632: { on_attack: visionEater },
  U04660: { on_attack: visionEater },
  U04879: { on_soul_cost: x => {
    if (!x.has(x.self, '브레스') || !x.me.hand[0] || !(x.self.kills > 0)) return;
    x.self.kills--;
    const id = x.idOf('드래곤브레스', 'M');
    x.setHand(x.me, 0, x.cardAt(id, x.S.cards[id].lv, true));
  } },
  U05028: {
    on_summon: venomStates,
    on_soul_cost: venomStates,
    on_destroy: x => { const n = x.foe.field.reduce((a, c) => a + (c ? x.nlen(x.card(c.card)) : 0), 0); const k = x.killer; x.pool(k && /^자폭공격/.test(x.skill(k) || '') ? x.B.filter(u => u !== k) : k && x.B.includes(k) ? [k, ...x.B.filter(u => u !== k)] : x.B, n, 'AP→DP→HP'); },   // 공격한 유닛부터, 남으면 앞에서부터
  },
  U05123: { on_attack: mobius, on_destroy: soulExplo },
  U05127: { on_attack: mobius, on_destroy: soulExplo },
  U05395: { on_kill: x => { const u = after(x).find(u => !u.acted && !x.eq(u, '야수')); if (u) x.morphTo(u, x.idOf('마법개구리', 'U')); } },
  U05402: { on_kill: x => { if (!x.other) return; const h = handUnits(x, x.me).find(h => (h.lvOv ?? x.card(h).lv) <= x.other.lv); if (h) spawn(x, h.id, 'last'); } },
  U05486: { on_soul_cost: growing },
  U05767: {
    on_destroy: x => {
      const i = x.me.grave.findIndex(c => x.card(c).t === 'U' && x.card(c).n === '레비아탄');
      if (i < 0) return;
      const c = x.me.grave[i];
      if (spawn(x, c.id, 'next')) x.me.grave.splice(x.me.grave.indexOf(c), 1);
    },
    states: { 레비실드: { start: x => { x.grant([x.self], '기술방어'); if (x.self.gsk) x.self.gsk.solo = true; } } },   // 받은 유닛의 두 기술 칸이 일반공격/기술방어로(원작)
  },
  U05911: {
    on_attack: x => { const o = foeU(x); if (o) x.fx.power = x.st(x.self, 'ap') + neutral(x, o); },
    on_destroy: x => { const i = scrollNo(x); x.addHand(x.me, newCard(x, SCROLL.U05911[i])); },
  },
  U05946: { on_attack: stealDefense },
  U06166: {
    on_attack: x => { if (att(x)) for (const h of x.me.hand) if (h && ep13(h.id)) handLv(x, h, -1); },
    on_destroy: x => { for (const h of x.me.hand) if (h) handLv(x, h, -1); },
  },
  U06198: {
    on_attack: x => {
      const o = foeU(x); if (!o) return;
      const sum = u => ['ap', 'dp', 'hp'].reduce((a, k) => a + x.raw(u, k), 0);
      if (sum(o) > sum(x.self)) x.set([x.self], { ap: x.raw(o, 'ap'), dp: x.raw(o, 'dp'), hp: x.st(o, 'hp') });
    },
    on_summon: x => { x.status([x.self], '체인징컬러', Infinity); changeColor(x); },
    on_soul_cost: changeColor,
  },
  U06214: { on_defend: x => { x.fx.reduce += x.other?.kills || 0; } },
  U06280: { on_attack: x => { const o = foeU(x); if (!o) return; const a = x.st(o, 'ap'), h = x.st(o, 'hp'); if (a !== h) x.equip(x.self, x.idOf(a > h ? '여신의검' : '여신의투구', 'I')); } },
  U06381: { on_defend: x => { x.fx.reduce += Math.floor(x.attrKinds() / 2); } },
  U06481: {
    on_attack: x => {
      if (!att(x)) return;
      const aff = x.d(x.self).aff;
      for (const u of x.A) if (u !== x.self && x.d(u).aff === aff) mod(x, u, { ap: 1, hp: 1 });
      for (const h of handUnits(x, x.me)) if (x.card(h).aff === aff) handAddStat(h, { ap: 1, hp: 1 });
    },
    on_soul_cost: x => { const aff = x.d(x.self).aff; x.add(x.A.filter(u => u !== x.self && x.d(u).aff === aff), { ap: 1, hp: 1 }); },
  },
  U06487: { on_destroy: x => {
    if (x.up(x.self) < 1) return;
    const u = spawn(x, x.self.card.id, 'last', true);
    if (!u) return;
    u.upd = (x.self.upd || 0) - 1;
    mod(x, u, { ap: -2, hp: -2 });
  } },
  U06511: { on_attack: x => {
    if (!att(x) || !x.other) return;
    x.fx.bonus += Math.abs(x.st(x.self, 'dp') - x.st(x.other, 'dp'));
    mod(x, x.self, { hp: x.st(x.self, 'dp') });
  } },
  U06552: { on_defend: creed('다크로어') },
  U06564: {
    on_attack: x => { if (att(x) && !x.me.hand[0]) x.setHand(x.me, 0, newCard(x, x.idOf('마법눈덩이', 'M'))); },
    on_destroy: x => {
      x.discard(x.me, d => d.n === '마법눈덩이');   // 눈덩이가 없어도 눈사람은 나옴(원작)
      const k = x.self.kills || 0;
      for (const n of k >= 3 ? ['눈사람여왕', '눈사람병사', '마법눈사람'] : k ? ['눈사람병사', '마법눈사람'] : ['마법눈사람']) x.addHand(x.me, newCard(x, x.idOf(n, 'U')));
    },
  },
  U06593: { on_defend: x => {
    const n = x.hand(x.me).length;
    if (x.raw(x.self, 'ap') === n || x.st(x.self, 'hp') === n) { const v = Math.ceil(n / 2); mod(x, x.self, { ap: v, hp: v }); }
  } },
  U06642: { on_destroy: x => {
    if (!x.me.back.some(c => x.card(c).n === '불지옥의계곡')) return;
    x.swapLand(x.me, '불지옥의계곡', '용암동굴입구', 1);
    const u = spawn(x, x.idOf('헬피닉스', 'U'), 'last');
    if (u) x.status([u], '열사', 2);
  } },
  U06685: { on_kill: x => { if (x.other && x.card(x.other.card).sk && specialUnit(x, x.other)) x.morphTo(x.self, x.idOf('평화의비둘기', 'U')); } },
  U06689: { on_attack: x => {
    const m = flyShot(x);
    if (m) drainAll(x, m === 3 ? x.B.filter(u => u !== x.other) : after(x).slice(0, m));
  } },
  U06756: { on_kill: x => { const u = after(x)[0]; if (u) x.dmg([u], 3, 'DP→HP'); } },
  U06790: { on_destroy: x => { const d = x.d(x.self); if (d.at === '금속' && d.aff === '길단') x.addHand(x.me, newCard(x, x.idOf('기사단심문', 'M'))); } },
  U06804: { on_destroy: x => { const d = x.d(x.self); if (d.at === '빛' && d.aff === '가드') x.addHand(x.me, newCard(x, x.idOf('단장임명', 'M'))); } },
  U06852: { on_destroy: soulRingAtkDown, on_soul_cost: soulRing },
  U06856: { on_destroy: soulRingAtkDown, on_soul_cost: soulRing },
  U06873: { on_defend: x => { const r = x.d(x.self).race; x.fx.reduce += x.A.filter(u => u !== x.self && x.d(u).race === r).length; } },
  U06976: { on_destroy: heritage, on_soul_cost: () => {} },   // 열사는 statusTick이 처리
  U06980: { on_destroy: heritage, on_soul_cost: () => {} },
  U07019: { on_attack: x => { if (x.other && x.other.lv <= x.self.lv) mod(x, x.self, { ap: 1 }); } },
  U07048: { on_attack: x => { if (att(x)) mod(x, x.self, { hp: x.A.filter(u => u !== x.self && !u.noAbility && x.skill(u).split('/').includes('연합방어')).length }); } },
  U07095: absorb,
  U07099: absorb,
  U07103: { on_kill: x => {
    if (x.mu(x.me) < 1) return;
    x.me.soul.t--;
    const u = spawn(x, x.idOf('펌프킨헤드', 'U'), 'next');
    if (u) { u.lv = 1; u.ncs = true; u.soulOv = { a: {}, t: 1 }; u.atOv = '없음'; u.upd = (u.upd || 0) - x.up(u); }   // NCS 1이라 유지비 0
  } },
  U07124: {
    on_attack: x => { const o = foeU(x); if (o && x.card(o.card).dp >= 60) x.equip(x.self, x.idOf('용의조각상', 'I')); },
    on_defend: x => { const o = x.other; if (o && x.card(o.card).dp >= 60) { o.sealed ||= 'turn'; x.add([o], { ap: -2 }); } },
  },
  U07165: { on_kill: lightShadow, on_defend: creed('다크로어') },
  U07169: { on_kill: lightShadow, on_defend: creed('크룩스교국') },
  U07210: { on_kill: x => {
    if (!x.me.hand[0]) x.setHand(x.me, 0, newCard(x, rand(x, ['M02694', 'U05890', 'U01199', 'U00002', 'U01916', 'U00217', 'U07210', 'U03689', 'U05215'])));
  } },
  U07304: {
    on_attack: x => {
      const m = flyShot(x), o = x.other;
      if (m) drainAll(x, m === 3 ? x.B : [o, ...after(x).slice(0, m)].filter(Boolean));
    },
    on_destroy: x => { const i = x.me.hand.findIndex(Boolean); if (i >= 0) x.setHand(x.me, i, newCard(x, x.idOf('레아', 'U'))); },
  },
  U07544: {
    on_attack: x => {
      if (!att(x)) return;
      let sum = 0;
      for (const u of x.A) if (u !== x.self) { const a = x.st(u, 'ap'); mod(x, u, { ap: 1 }); sum += Math.max(0, x.st(u, 'ap') - a); }
      mod(x, x.self, { hp: sum });
    },
    on_destroy: spirit,
  },
  U07548: {
    on_attack: x => { if (att(x) && x.other) mod(x, x.self, { ap: Math.floor(x.nlen(x.d(x.other)) / 2), dp: 1 }); },
    on_destroy: spirit,
  },
  U07665: { on_attack: soulBonus, on_kill: soulKeep },
  U07669: { on_attack: soulBonus, on_kill: soulKeep },
  U07673: { on_attack: x => {
    const n = new Set(x.hand(x.me).map(d => d.t)).size;
    if (n === 2 || n === 3) x.fx.bonus += 1;
    const o = foeU(x);
    if (n >= 4 && o) { x.status([o], '중급망각', 3); x.status([o], '중급블라인드', 3); }
  } },
  U07757: {
    on_attack: x => { mod(x, x.self, { hp: 1 }); },
    on_summon: x => { x.status([x.self], '열매맺기', Infinity); x.status([x.self], '체인징컬러', Infinity); changeColor(x); fruit(x); },
    on_soul_cost: x => { changeColor(x); fruit(x); },
  },
  U07864: { on_attack: randomAttack },
  U07868: { on_attack: randomAttack },
  U07872: { on_attack: randomAttack },
  U07876: { on_attack: randomAttack },
  U07946: { on_soul_cost: growing },
  U07950: { on_soul_cost: growing },
  U08054: { on_destroy: x => {
    const u = x.A.find(u => u !== x.self && u.slot > x.self.slot && x.d(u).race === '고블린');
    if (!u) return; const k = u.soulOv || x.card(u.card).cost, at = x.card(u.card).at;   // 레벨은 자기 속성 유소울 1로 오름(무소울 유지비 그대로)
    u.soulOv = { a: { ...k.a, [at]: (k.a[at] || 0) + 1 }, t: k.t + 1 }; lvUp(x, u, 1); mod(x, u, { ap: 1, hp: 1 }, true);
  } },
  U08225: { on_attack: stealDefense },
  U08439: { on_attack: kendScale, on_destroy: drill },
  U08443: { on_attack: kendScale, on_destroy: drill },
  U08480: {
    on_attack: x => { const o = foeU(x); if (o && Math.abs(x.st(x.self, 'ap') - x.st(o, 'ap')) % 2 === 0) x.set([o], { ap: 0 }); },
    on_soul_cost: x => {
      const u = x.self; if (!x.has(u, '볼륨셀렉트')) return;
      const n = Math.floor(x.handEmpty(x.me) / 2);
      mod(x, u, { ap: n, hp: n });
      if (n <= 1) addColor(x, u); else toUpkeep(x, u);
    },
  },
  U08502: {
    on_attack: x => {
      if (!att(x)) return;
      const at = x.d(x.self).at;
      if (COLORS.includes(at)) x.me.nextSoul.a[at] = (x.me.nextSoul.a[at] || 0) + 1;
      x.me.nextSoul.t += 1;
    },
    on_defend: x => { for (const a of COLORS) x.me.nextSoul.a[a] = (x.me.nextSoul.a[a] || 0) + 1; x.me.nextSoul.t += COLORS.length; },
  },
  U08523: {
    on_attack: x => { if (att(x) && x.other) x.fx.power = x.st(x.self, 'ap') + (x.other.kills || 0); },
    on_defend: x => { x.fx.reduce += x.other?.kills || 0; },
  },
  U08566: {
    on_attack: x => {
      if (!att(x)) return;
      const id = x.idOf('마법눈덩이', 'M'), F = x.me.field;
      for (let i = x.self.slot + 1, n = x.mu(x.me) + 1; i < F.length && n > 0; i++) if (!F[i]) {
        F[i] = { kind: 'M', card: newCard(x, id), owner: x.me.i, slot: i, lv: x.S.cards[id].lv || 0, acted: false, placedTurn: x.turn }; n--;
        x.S.log.push({ e: 'magicMade', p: x.me.i, id, slot: i });
      }
    },
    on_destroy: x => { const id = x.idOf('마법돌눈덩이', 'M'); for (const m of x.magics(x.me)) if (x.card(m.card).n === '마법눈덩이') x.morphTo(m, id); },
  },
  U08599: {
    on_attack: x => { if (x.other) x.me.nextSoul.t += Math.ceil(x.up(x.other) / 2); },
    on_destroy: x => {
      const c = [...x.me.grave].reverse().find(c => { const d = x.card(c); return d.t === 'U' && d.aff === '스튜던트' && d.n !== x.card(x.self.card).n && d.lv <= x.self.lv; });
      if (c) spawn(x, c.id, 'last');
    },
  },
  U08618: {
    on_attack: x => {
      x.me.grave.push(newCard(x, x.idOf('본타워', 'I')));
      const i = x.me.hand.findIndex(Boolean); if (i < 0) return;
      const n = x.graveN(x.me, d => d.n === '본타워') + x.back(x.me, '스컬시티') + x.back(x.me, '해골도시');
      const h = x.cardAt(x.idOf('본맘모스', 'U'), 3, false); delete h.lvPerm;
      h.hm = [{ s: 'ap', d: n, perm: true }, { s: 'hp', d: n, perm: true }];
      x.setHand(x.me, i, h);
    },
    on_defend: x => { const n = x.back(x.me, '스컬시티') + x.back(x.me, '해골도시'); x.fx.reduce += Math.ceil(n / 2); for (const h of handUnits(x, x.me)) handAddStat(h, { ap: n }); },
  },
  U08622: {
    on_attack: x => {
      const id = x.idOf('리빙발리스타', 'U'), n = x.back(x.me, '초복합연구실') + x.back(x.me, '이동식연구소');
      const h = x.me.hand.find(c => c && c.id === id), f = x.A.find(u => u.card.id === id);
      if (h && f) { handAddStat(h, { hp: n }); mod(x, f, { hp: n }); return; }
      if (!h) x.addHand(x.me, newCard(x, id));
      if (!f) spawn(x, id, 'empty');
    },
    on_defend: x => { const n = x.back(x.me, '초복합연구실') + x.back(x.me, '이동식연구소'); x.fx.reduce += Math.ceil(n / 2); for (const h of handUnits(x, x.me)) handAddStat(h, { ap: n }); },
  },
};
