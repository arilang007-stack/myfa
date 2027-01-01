import { publicSkillNames } from './effects.js';
import { DEFSK } from './data/def-skills.js';
// 2027-01-01 밤: 조건에 맞춘 장면으로 인첸트를 원작과 비교해 고친 것. custom.js 맨 끝에서 합쳐져 앞의 것을 덮음
const cd = (x, o) => x.card(o?.card || o);
const ent = x => x.side.ench?.[x.slot]?.find(e => e.card === x.src) || null;
const keep = x => Math.max(0, ent(x)?.keep ?? 0);                 // 이번 턴 감소 전
const nid = (x, name, t) => Object.keys(x.S.cards).find(k => k[0] === t && /^\w\d{5}$/.test(k) && x.S.cards[k].n === name);
const lvOf = (x, c) => c.lvOv ?? x.card(c).lv ?? 0;
const mg = x => { const m = x.side.field[x.slot]; return m?.kind === 'M' ? m : null; };
const apOf = (x, c) => { let v = (c.hset?.ap ?? x.base(x.card(c)).ap) + (c.hadd?.ap || 0); for (const m of c.hm || []) if (m.s === 'ap') v = m.set != null ? m.set : v + m.d; return v; };
const half = (x, c) => { const d = x.card(c), k = d.cost; if (!k) return false; if (d.t === 'I') return HALF_I.has(c.id || c); return Object.values(k.a || {}).filter(Boolean).length > 1 && Object.values(k.a).reduce((a, b) => a + b, 0) + (d.t === 'U' ? d.up || 0 : 0) > (d.t === 'U' ? k.t : k.t - 1); };   // 반반 구슬 카드(원작 자료 44장)
const HALF_I = new Set(["I01105", "I01106", "I01107", "I01108", "I01109", "I01110"]);
const down = (x, h) => { if (!half(x, h)) return; h.lvOv = lvOf(x, h) - 1; h.lvPerm = true; if (h.costOv) h.costOv = { a: h.costOv.a, t: h.costOv.t - 1 }; };
const gone = (x, e) => { const st = x.side.ench[x.slot], i = st.indexOf(e); if (i >= 0) st.splice(i, 1); };
const topName = (x, P, i) => { const e = P.ench?.[i]?.at(-1); return e ? x.S.cards[e.card.id].n : ''; };
export const EN = {
  // 슬롯에 유닛이 있을 때만
  E00238: x => { if (!x.su || topName(x, x.foe, 0) !== '발록의성') return; const n = x.A.length; x.add(x.A.slice(0, keep(x)), { ap: -n, dp: -n }); },
  // 킬은 유지턴이 남아 있을 때만 0이 되고 옮겨 감
  E00122: (x, old) => { const u = x.su; if (u?.kills && keep(x) <= 1) return; old(x); },
  // 칸이 없어 헤븐즈레이를 못 달아도 킬은 1 줄어듦
  E00176: (x, old) => { const u = x.su, k = u?.kills || 0; old(x); if (k && u.kills === k) u.kills--; },
  // 아이템이 없을 때만 라바메이스 장착
  E00291: (x, old) => { const u = x.su, it = u?.item; if (!it) return old(x); const eq = x.equip; x.equip = () => {}; try { old(x); } finally { x.equip = eq; } },
  // 아래에 깔린 인첸트가 없으면 아무 일도 없음
  E00382: (x, old) => { const st = x.side.ench[x.slot] || [], i = st.indexOf(ent(x)); if (i <= 0 || !x.su) return; if (x.B.some(v => v !== x.su)) return old(x);
    for (const e of st.splice(0, i)) x.S.players[e.owner].grave.push(e.card); },   // 적 유닛이 없으면 아래 것만 파괴하고 그 자리에 남음
  // 데스 유지턴 = 복사하기 전의 빈칸 수
  E00345: (x, old) => { const n = x.empty(x.me), L = new Set(x.A); old(x); for (const v of x.me.field) if (v?.kind === 'U' && !L.has(v)) { v.st = (v.st || []).filter(s => s.name !== '데스'); if (n) x.status([v], '데스', n); } },
  // 대상의 능력치가 (아이템까지 합쳐) 슬롯 유닛과 같아짐
  E00339: (x, old) => { const u = x.su; if (!u?.item || x.d(u).at !== '금속') return; const v = x.side.field.slice(x.slot + 1).find(v => v?.kind === 'U' && x.d(v).at === '금속'); if (!v) return;
    const w = Object.fromEntries(['ap', 'dp', 'hp'].map(k => [k, x.raw(u, k)])); old(x); v.mods = v.mods.filter(m => !(m.s in w)); for (const k in w) { v.base[k] = w[k]; v.base[k] += w[k] - x.raw(v, k); } },
  // 레벨이 같은 유닛 → 다음 칸, 그다음 내 필드 유닛이 모두 머메이드면 레벨 이상인 마법·유닛 → 맨 앞
  E00657: x => { const m = mg(x); if (!m || cd(x, m).at !== '물') return;
    const put = (c, at) => x.empty(x.me) > 0 && x.putAt(x.me, at, { ...c, k: x.S.uid++, made: true });
    const a = x.foe.hand.find(c => c && x.card(c).t === 'U' && lvOf(x, c) === m.lv); if (a) put(a, x.slot + 1);
    const F = x.me.field.filter(v => v?.kind === 'U'); if (!F.length || !F.every(v => x.d(v).race === '머메이드')) return;
    const b = x.foe.hand.find(c => c && 'UM'.includes(x.card(c).t) && lvOf(x, c) >= m.lv); if (b) put(b, 0); },
  E00575: (x, old) => { if (x.su?.item && x.skill(x.su).split('/').some(s => s.startsWith('강한재생'))) return; old(x); },
  // 1레벨 유닛은 더 내려가지 않음
  E00592: (x, old) => { const u = x.su; if (!u?.item || u.lv > 1) return old(x); if (x.ilv(u) === u.lv) x.add([u], { ap: x.st(u, 'ap'), hp: x.st(u, 'hp') }); },
  // 핸드가 가득 차면 교체도 파괴도 없음. 늘어나는 1레벨은 그 속성 소울이라 유지비는 그대로
  E00792: x => { const eye = (x.me.ench?.[0] || []).at(-1), c = x.side.field[x.slot]; if (!eye || x.S.cards[eye.card.id].n !== '비스트아이' || eye.keep <= 0 || !c || !'UM'.includes(c.kind)) return;
    const i = x.me.hand.findIndex(Boolean);
    if (x.handEmpty(x.me) > 0 && i >= 0) { const h = x.cardAt(c.card.id, c.lv + 1); x.me.grave.push(x.me.hand[i]); x.setHand(x.me, i, h); if (c.kind === 'U') x.setHandUp(h, x.up(c)); x.kill([c]); }
    if (eye.keep >= 3) eye.keep -= 1; },
  // 아이템에 있는 AP·HP 수치의 크기가 커짐('='는 그 숫자가, '-'는 더 줄어듦)
  E00736: x => { if (x.su && x.d(x.su).aff === '빛바람용병단') itemMag(x, 1, true); },
  E00396: x => itemMag(x, 2),
  // 슬롯 유닛만, 지형은 번호 114(일반 등급) 영혼의집결지만
  E00612: x => { const u = x.su; if (!u || x.d(u).at !== '암흑') return; const L = x.me.back.find(l => l.id === 'L00114'); if (!L) return; const p = x.prod(L); x.setProd(L, p.a, p.t + 1); u.upd = (u.upd || 0) + 1; u.lv = Math.min(10, u.lv + 1); },
  // 파이어볼이 없어도 1번 슬롯에 인퍼노게이트가 있으면 불소울
  E00772: x => { const c = x.side.field[x.slot]; if (!c || (c.kind === 'U' ? x.d(c).at : cd(x, c).at) !== '불') return;
    const i = x.me.grave.findLastIndex(c => x.card(c).n === '파이어볼'); if (i >= 0) { x.me.grave.splice(i, 1); if (x.handEmpty(x.me) > 0) x.give(x.me, '버닝문'); }
    if (topName(x, x.me, 0) === '인퍼노게이트') { const N = x.me.nextSoul; N.a.불 = (N.a.불 || 0) + 1; N.t += 1; } },
  // 유지비 1이 빠진 만큼 레벨도 1만 줄어듦(NCS 구슬은 그대로)
  E00795: (x, old) => { const u = x.su, L = new Set(x.A), lv = u?.lv, up = u ? x.up(u) : 0; old(x); if (up > 0) for (const v of x.me.field) if (v?.kind === 'U' && !L.has(v) && v.lv !== lv - 1) { v.lv = lv - 1; v.card.lvOv = lv - 1; if (v.soulOv) v.soulOv.t = lv - 1; if (v.card.costOv) v.card.costOv.t = lv - 1; v.upd = (v.upd || 0) + up - 1 - x.up(v); } },
  // 유소울이 없는 유닛은 1 덜 줄어듦
  E00675: (x, old) => { const u = x.su; if (!u?.item) return; const none = !Object.values(x.colors(u)).some(n => n > 0), up = x.up(u), lv = u.lv; old(x); const d = up - x.up(u); if (none && d > 0) { u.upd += 1; u.lv = lv - d + 1; } },
  // 마법이면 가면 생성(핸드가 가득 차도 인첸트는 남음), 마법이 아니면 이 인첸트 파괴
  E00508: x => { if (mg(x)) { if (x.handEmpty(x.me) > 0) x.give(x.me, '무도회가면'); return; } const e = ent(x); if (e && e.keep > 1) { gone(x, e); x.S.players[e.owner].grave.push(e.card); } },
  // 필드는 불 유소울의 절반(올림), 핸드는 무소울 수만큼. 아이템이 있는 유닛은 건너뜀
  E00136: x => { const m = mg(x); if (!m) return; const c = m.card.costOv || cd(x, m).cost || { a: {}, t: m.lv }, red = c.a?.불 || 0, non = Math.max(0, m.lv - Object.values(c.a || {}).reduce((a, b) => a + b, 0)), id = nid(x, '블러드모스', 'I');
    for (const v of x.A.filter(v => x.eq(v, '마법') && !v.item).slice(0, Math.ceil(red / 2))) x.equip(v, id);
    for (const h of x.me.hand.filter(h => h && x.card(h).t === 'U' && (x.card(h).eq || []).includes('마법') && !h.gear).slice(0, non)) h.gear = id; },
  // 핸드로 간 유닛은 소울이 모두 NCS라 유지비 0
  E00455: (x, old) => { const H = new Set(x.me.hand); old(x); for (const h of x.me.hand) if (h && !H.has(h)) x.setHandUp(h, 0); },
  E00660: (x, old) => { const m = mg(x); if (m && cd(x, m).at === '숲' && !x.handEmpty(x.me)) { const L = x.me.back.find(L => x.card(L).n === '푸른초원'); if (L) swapLand(x, x.me, L, 'L00051'); return; }   // 핸드가 가득 차도 지형은 바뀜
    const B = x.me.back.map(L => L.id); old(x); x.me.back.forEach((L, i) => { if (L.id !== B[i] && x.card(L).n === '고대의정글') L.id = 'L00051'; }); },
  // 새로 단 화염의핵은 이번 턴 끝에 유지턴이 줄지 않음(다음 턴에 1턴 작동)
  E00151: (x, old) => { const e = ent(x), c = e?.card; old(x); if (e && e.card !== c) e.fresh = x.S.turn; },
  // ── 둘째 묶음: 첫 번에 발동했던 인첸트를 새 장면으로 다시 본 것 ──
  // 이미 아이템이 있는 유닛이면 아무 일도 없음(옮겨 가지도, 성벽돌파가 생기지도 않음)
  E00393: (x, old) => { if (!x.su?.item) old(x); },
  E00311: (x, old) => { if (!x.su?.item) old(x); },
  E00317: (x, old) => { if (!x.su?.item) noSwap(x, old); },
  E00567: (x, old) => noSwap(x, old),
  // 마법이면 다음 칸에 (슬롯 번호+1)턴짜리가 생기고 이번 턴에는 줄지 않음
  E00096: (x, old) => { const L = new Set(x.me.ench.flat()); old(x); for (const st of x.me.ench) for (const e of st) if (!L.has(e)) { e.keep = x.slot + 2; e.fresh = x.S.turn; } },
  // 다음 칸에 남은 유지턴 그대로 복사(2턴 이상 남았을 때만)
  E00740: x => { const u = x.su, e = ent(x); if (!u) return; const had = (u.st || []).length; x.status([u], '망각', 2); x.status([u], had ? '상급중독' : '중급중독', 2); if (!e || e.keep < 2 || x.slot + 1 >= x.side.ench.length) return;
    x.side.ench[x.slot + 1].push({ card: { ...e.card, k: x.S.uid++, made: true }, owner: e.owner, keep: e.keep, up: e.up || 0, placedTurn: x.turn, ok: false, open: false, moved: x.turn }); },
  // 꽃밭은 번호 19(일반 등급)만 셈
  E00324: x => { const u = x.su; if (!u) return; const B = x.foe.back, n = B.filter(l => l.id === 'L00019').length;
    if (u.lv <= n) { x.hp(x.A.slice(0, 2), n); const L = B.find(l => l.id !== 'L00019'); if (L) swapLand(x, x.foe, L, 'L00019'); } else { const L = B.find(l => l.id === 'L00019'); if (L) swapLand(x, x.foe, L, 'L00022'); } },
  // 종족이 없는 유닛끼리도 같은 종족으로 침
  E00154: (x, old) => { const u = x.su; if (!u) return; if (x.d(u).race !== '없음') return old(x); const h = x.me.hand.find(c => c && x.card(c).t === 'U' && x.card(c).race === '없음'); if (h) { const b = x.base(x.card(h)); x.set([u], { ap: b.ap, dp: b.dp, hp: b.hp }); } },
  // 적 유닛이 하나도 없으면 발동하지 않음. 0턴 발동의 페스티벌은 end
  E00753: (x, old) => { if (x.B.length) old(x); },
  // 상대 핸드가 파괴한 내 유닛 수보다 적을 때만 막힘
  E00429: x => { const m = mg(x); if (!m) return; const O = x.S.players[1 - x.side.i], us = Q => Q.field.filter(v => v?.kind === 'U'); let n = us(x.side).length; if (O.hand.filter(Boolean).length < n) return;
    x.kill([...us(x.side), ...us(O)]); x.side.lp += n; for (let i = 0; i < 6; i++) if (n > 0 && O.hand[i]) { x.side.grave.push(O.hand[i]); O.hand[i] = null; n--; } },
  // 기호(▲▼★)가 붙은 핸드 유닛도 오름
  E00596: x => { const u = x.su; if (!u || x.d(u).at !== '빛') return; const n = x.st(u, 'ap'); for (const c of x.me.hand.filter(c => c && x.card(c).t === 'U' && x.card(c).at === '빛').slice(0, 2)) { c.hset = { ...c.hset, ap: Math.min(15, apOf(x, c) + n) }; c.hm = (c.hm || []).filter(m => m.s !== 'ap'); if (c.hadd) c.hadd = { ...c.hadd, ap: 0 }; } },
  // 바로 아래부터 표류하는빙붕이 아닌 첫 인첸트를 파괴(소각장) → 이 카드가 핸드 첫 빈칸으로 → 파괴된 유지턴만큼 물소울. 핸드가 가득 찼거나 마지막 턴이면 파괴만
  E00055: x => { const st = x.side.ench[x.slot] || [], i = st.findIndex(e => e.card === x.src); if (i < 1) return;
    const t = st.slice(0, i).findLast(e => x.S.cards[e.card.id].n !== '표류하는빙붕'); if (!t) return;
    const me = st[i], k = t.keep; gone(x, t); x.S.players[t.owner].grave.push(t.card);
    if (me.keep <= 1 || !x.handEmpty(x.me)) return; gone(x, me); x.addHand(x.me, me.card); const N = x.me.nextSoul; N.a.물 = (N.a.물 || 0) + k; N.t += k; },
  // 1번 슬롯에서만, 바로 아래 것이 유형자표식이면 발동하지 않음
  E00061: (x, old) => { const st = x.side.ench[x.slot] || [], e = st[st.findIndex(e => e.card === x.src) - 1]; if (x.slot === 0 && e && x.S.cards[e.card.id].n !== '유형자표식') old(x); },
  // 무소울 = 유지비로 내는 구슬만(NCS는 안 셈)
  E00483: x => { const u = x.su; if (!u) return; let n = Math.abs(x.colored(u) - x.up(u)), k = 0; for (let i = 0; i < 6 && n > 0; i++) if (x.me.hand[i]) { x.me.grave.push(x.me.hand[i]); x.me.hand[i] = null; n--; k++; } x.me.nextSoul.t += k; },
  // 반반 구슬 카드는 구슬이 다시 칠해지면 레벨이 1 낮아짐(원작의 레벨 = 구슬 수 - 반반 1)
  E00078: (x, old) => { const u = x.su, l = u?.lv, c = x.colored(u || {}) ; old(x); if (u && half(x, u.card) && c) { u.lv = l - 1; u.upd = (u.upd || 0) + l - x.up(u); } },
  E00453: (x, old) => { const H = new Set(x.foe.hand); old(x); for (const h of x.foe.hand) if (h && !H.has(h)) down(x, h); },
  E00741: (x, old) => { const P = x.foe, H = new Set(P.hand); old(x); for (const h of P.hand) if (h && !H.has(h)) down(x, h); },
  // 변이는 상태만 걸리고 다음 턴 시작에 바뀜. 3레벨 이하는 핸드로
  E00069: x => { const u = x.su; if (!u) return; later(u); if (u.lv > 3 || !x.handEmpty(x.me)) return; const c = u.card; if (u.item) x.side.grave.push(u.item); x.side.field[u.slot] = null; x.addHand(x.me, c); },
  // 능력이 하나뿐인 유닛에게만 상태를 줌
  E00522: (x, old) => { const u = x.su; if (!u) return; const eq = x.d(u).eq || []; if (eq.length === 1 && eq[0] !== '만능') return old(x); const b = x.bestow, s = x.status; x.bestow = x.status = () => {}; try { old(x); } finally { x.bestow = b; x.status = s; } },
  // 상태 유지턴
  E00402: x => { const u = x.su, n = keep(x); if (u && x.d(u).aff === '위치' && n > 0) x.status(x.B.filter(v => v !== u).slice(0, n + 1), '야수화', n + 1); },
  E00370: (x, old) => turns(x, old, () => 2),
  E00606: (x, old) => turns(x, old, () => 2),
  // 기호: 숫자 앞의 ★까지 걸림. 다른 기호가 있어도 ★로
  E00658: (x, old) => { const u = x.su, k = u && x.st(u, 'hp') % 2 === 0; old(x); if (k) soft(x, [u], { ap: '★' }); },
  E00629: (x, old) => { const u = x.su, k = u && x.st(u, 'hp') >= 5; old(x); if (k) soft(x, [u], { ap: '★' }); },
  E00205: (x, old) => star(x, old), E00211: (x, old) => star(x, old),
  // 기술: 원래 공격기술은 그대로 두고 방어기술만 / 자폭공격은 방어기술까지 없앰
  E00133: (x, old) => { old(x); const u = x.su; if (u?.gsk?.name === '홀리디펜스') u.gsk.add = true; },
  E00184: x => { const u = x.su; if (!u || x.d(u).at !== '빛' || !x.eq(u, '장비')) return; x.grant([u], '기선제압'); for (const v of x.foe.field.filter(Boolean).slice(0, x.neutral(u))) if (v.kind === 'U') v.mods.push({ s: 'rate', d: -0.1, until: 'turn' }); },   // 마법 카드도 한 칸으로 셈
  E00221: (x, old) => { const k = x.su && x.coins(x.su), n = k ? x.A.filter(v => x.coins(v) === k).length : 0, had = new Map(x.B.map(v => [v, v.mods.length])); old(x); x.B.slice(n).forEach(v => { const i = v.mods.findLastIndex(m => m.s === 'rate'); if (i >= had.get(v)) v.mods.splice(i, 1); }); },   // 코인률도 코인이 늘어난 적만
};
// 0턴 발동(유지턴이 0이 될 때)
export const EN_END = {
  E00753: x => x.bestow([...x.A.slice(0, 3), ...x.B.slice(0, 3)], '페스티벌', 2, 'E00753'),
  // 대나무숲(번호 44)을 2장까지 파괴하고, 그 이름수 합만큼 능력치가 오른 팬더를 맨 뒤에 소환
  E00756: x => { let n = 0; for (let i = 0; i < 2; i++) { const L = x.me.back.find(l => l.id === 'L00044'); if (!L) break; n += x.nlen(x.card(L)); x.dropLands(x.me, l => l === L, 1); }
    const u = x.summonAt(nid(x, '팬더', 'U'), 'last'); if (u && n) { u.base.ap += n; u.base.hp += n; } if (u) { x.grant([u], '그린그로우', 'permanent'); if (u.gsk) u.gsk.add = true; } },
  E00755: (x, old) => noSwap(x, old),
  E00678: (x, old) => { old(x); for (const u of [...x.A, ...x.B]) if (u.gsk?.name === '자폭공격') u.gsk.solo = true; },   // 방어기술도 사라짐
};
// 조커 소속: 공·체 코인을 없애고 그 수만큼 공·체가 오름 / 그 밖: −코인 1 증가, +코인 1 감소
export const EN_STATES = { E00753: { 페스티벌: { start: x => { const u = x.self, k = { ap: 0, hp: 0 };
  if (x.d(u).aff === '조커') { x.coinTurn([u], (c, s) => { if (s === 'dp' || !c?.n) return undefined; k[s] = c.n; return { ...c, n: 0 }; }); x.add([u], k); }
  else x.coinTurn([u], c => c?.n ? { ...c, n: Math.max(0, Math.min(5, c.n + (c.op === '-' ? 1 : c.op === '+' ? -1 : 0))) } : undefined); } } } };
// 아이템이 이미 있는 유닛은 건너뜀
function noSwap(x, old) { const eq = x.equip; x.equip = (u, ...a) => u?.item ? undefined : eq(u, ...a); try { old(x); } finally { x.equip = eq; } }
function swapLand(x, P, L, id) { L.id = id; L.made = true; for (const k of ['lvOv', 'lvPerm', 'costOv', 'hm', 'gsk', 'tmOv']) delete L[k]; }
// '=숫자'는 그 숫자가, '+'·빈 칸은 오르고, '-'는 up이면 덜 줄고 아니면 더 줄어듦
function itemMag(x, n, up) {
  const u = x.su, id = u?.item?.id; if (!id) return; const g = { ap: n, hp: n };
  for (const k of ['ap', 'hp']) if (u.mods.some(m => m.src === id && m.until === 'equip' && m.s === k && m.set != null)) { x.itemUp(u, { [k]: n }); delete g[k]; }
  if (up) for (const k in g) if (u.mods.some(m => m.src === id && m.until === 'equip' && m.s === k && m.d < 0)) { u.mods.push({ s: k, d: n, until: 'equip', src: id }); delete g[k]; }   // 이 카드는 '-' 수치를 덜 줄어들게 함
  if (Object.keys(g).length) x.itemUp(u, g, true); if (!up) x.resetTurn(u);   // 명인의대장간은 이번 턴 증감이 풀리고 다시 계산됨(원작)
}
// ── 마법: 드물게 다르던 것을 150판씩 다시 본 것 ──
export const EN_M = {
  // 반반 구슬은 한 칸 더 세고, 반반 구슬 카드가 받으면 한 칸 덜 셈
  M01928: x => { for (const P of [x.me, x.foe]) { const L = P.field.filter(u => u?.kind === 'U'), v = L.map(u => [u.lv, x.up(u), half(x, u.card) ? 1 : 0]).reverse(); L.forEach((u, i) => { const [n, up, h] = v[i], at = x.d(u).at, c = Math.max(0, n - up + h), lv = n + h - (half(x, u.card) ? 1 : 0); x.paint(u, lv); u.soulOv = { a: at && at !== '무' && at !== '없음' ? { [at]: c } : {}, t: lv }; u.upd += up; }); } },
  M01434: (x, old) => { const F = [...x.A, ...x.B], H = [...x.me.hand, ...x.foe.hand], l = new Map(F.map(u => [u, x.up(u)])); old(x); for (const u of F) if (half(x, u.card) && u.soulOv) { const up = x.up(u); u.lv -= 1; u.soulOv.t -= 1; u.upd = (u.upd || 0) + up - x.up(u); } for (const c of H) if (c && half(x, c)) { const n = x.card(c).t === 'U' ? x.handUp(c) : 0; down(x, c); if (x.card(c).t === 'U') x.setHandUp(c, n); } },
  // 무속성 카드에 붙는 1레벨은 NCS라 유지비가 그대로
  M02963: x => { for (const P of [x.me, x.foe]) { const c = P.hand.find(Boolean); if (!c || lvOf(x, c) >= 10) continue; const d = x.card(c), col = !['없음', '무', undefined, ''].includes(d.at), up = d.t === 'U' ? x.handUp(c) : 0, k = c.costOv || d.cost || { a: {}, t: lvOf(x, c) };
      c.lvOv = lvOf(x, c) + 1; c.lvPerm = true; c.costOv = { a: col ? { ...k.a, [d.at]: (k.a?.[d.at] || 0) + 1 } : { ...k.a }, t: k.t + 1 }; if (d.t === 'U') x.setHandUp(c, up); }
    const N = x.me.nextSoul; N.a.숲 = (N.a.숲 || 0) + 3; N.t += 3; },
  // 비교할 적이 없으면 언제나 엘븐송
  M03811: x => { const E = x.A.filter(u => x.d(u).race === '엘프'), F = () => x.foe.field.filter(Boolean); let back = 0;
    for (let i = 0, n = Math.max(E.length, F().length); i < n; i++) { const a = E[i], L = F(), t = L[i - back]; if (!a) continue;
      if (t && a.lv % 2 === t.lv % 2) { if (t.kind === 'U') x.status([t], '행동불능', 1); else t.acted = true; const O = [...L.filter(v => v !== t), t]; x.foe.field.fill(null); O.forEach((v, j) => { x.foe.field[j] = v; v.slot = j; }); back++; }
      else x.status(t?.kind === 'U' ? [a, t] : [a], '엘븐송', 3); } },
  // 감전(방체 -2)으로 HP가 0이 되면 그 자리에서 파괴. 핸드가 가득 차 파괴하게 되면 거기서 끝남
  M03763: x => { const n = uni(x); let k = 2; for (const u of x.B) { if (k <= 0) break; if (u.lv >= n) continue; k--; x.status([u], '감전', 2); if (!x.live(u)) continue; if (x.raw(u, 'hp') <= 0) { x.kill([u]); continue; } if (x.handEmpty(x.foe)) x.handTo(u, x.foe); else { x.kill([u]); k--; } } },
  // ── 27-01-01 밤: 아이템을 이미 낀 유닛·상태 이름·기술·기호까지 대조해 고친 것 ──
  // 아이템이 이미 있는 유닛은 건너뜀(낀 것은 그대로)
  M01063: (x, old) => noSwap(x, old), M01791: (x, old) => noSwap(x, old), M01935: (x, old) => noSwap(x, old), M02859: (x, old) => noSwap(x, old), M02848: (x, old) => noSwap(x, old), M01460: (x, old) => noSwap(x, old),
  M00786: x => { const id = nid(x, '저주과', 'I'); for (const u of [...x.B, ...x.A]) if (!u.item && (x.d(u).eq || []).join() === '장비') x.equip(u, id); },
  M01936: x => { const c = x.me.hand.find(c => c && x.card(c).t === 'U'); if (!c) return; const n = x.handNeutral(c), lv = lvOf(x, c), id = nid(x, '사막의망루', 'I'); x.me.hand[x.me.hand.indexOf(c)] = null; x.me.grave.push(c); for (const u of x.A.filter(u => !u.item && u.lv <= lv).slice(0, n)) x.equip(u, id); },
  M03847: x => { const S = x.A.filter(u => x.d(u).aff === '솔져'), D = S.filter(u => x.has(u, '데스')); for (const u of D) u.st = u.st.filter(s => s.name !== '데스');
    S.filter(u => !u.item).slice(0, Math.min(4, D.length)).forEach((u, i) => x.equip(u, nid(x, ['뫼비우스의띠', '그레이트헬름', '실버벨', '영주의깃발'][i], 'I'))); },
  // 아이템을 가진 첫 유닛 → 아이템이 없는 첫 유닛
  M00183: x => { const a = x.A.find(u => u.item), b = x.A.find(u => !u.item); if (a && b) x.equip(b, a.item.id); },
  M00311: x => { if (x.A.length < 2) return; const a = x.A.find(u => u.item), b = x.A.find(u => !u.item); if (!a || !b) return; const it = a.item; x.breakItem(a); x.regive(it, [b]); },
  M00231: x => { const L = x.A.filter(u => x.eq(u, '장비') || x.eq(u, '마법')); if (L[0]) x.set([L[0]], { hp: 1 }); const b = L.slice(1).find(u => !u.item); if (b) x.equip(b, nid(x, '심장관통단검', 'I')); },
  M00686: x => { const c = x.foe.hand.find(c => c && x.card(c).t === 'I'), a = x.A.find(u => !u.item); if (c && a) x.equip(a, c.id); },
  // 받을 유닛이 없어도 아이템은 사라짐
  M00202: (x, old) => { const a = x.A.find(u => u.item); if (a && !x.B.some(u => !u.item)) x.breakItem(a); else old(x); },
  M00215: (x, old) => { const e = x.B.find(u => u.item); if (e && !x.A.some(u => !u.item)) x.breakItem(e); else old(x); },
  // 핸드 유닛이 양쪽 다 있고, 적 핸드 유닛에 아이템이 없을 때만 자폭공격
  M02849: x => { const U = P => P.hand.find(c => c && x.card(c).t === 'U'), a = U(x.me), b = U(x.foe), id = nid(x, '저주과', 'I'), ok = b && !b.gear; if (ok) b.gear = id; if (a && !a.gear) a.gear = id; if (a && ok) x.grant(x.B.filter(u => u.lv <= lvOf(x, b)), '자폭공격'); },
  // 기호
  M00836: (x, old) => { old(x); soft(x, x.A, { ap: '★' }); },
  M00149: (x, old) => { old(x); soft(x, x.A, { ap: '★', dp: '★' }); },
  M01198: (x, old) => { const sy = x.symbol; x.symbol = () => {}; try { old(x); } finally { x.symbol = sy; } soft(x, x.B, { dp: '▼', hp: '▼' }); },   // 폭포가 없어도 기호는 걸림
  M02520: x => { const n = x.hand(x.me).length; for (const u of x.B.filter(u => u.lv <= n)) { const f = (k, v) => (['▲', '★'].includes(x.symOf(u, k)) ? x.raw(u, k) : v), a = f('ap', 0), h = f('hp', 1); hard(x, u, 'ap', '★', a); hard(x, u, 'hp', '★', h); } },   // 이미 ▲·★면 숫자는 그대로
  M02541: (x, old) => { const u = x.B[0]; old(x); if (u && x.live(u)) hard(x, u, 'ap', '▲'); },
  M03262: (x, old) => { const eq = x.equip, a = x.A[0]; x.equip = (u, id) => { if (a && !a.item) eq(a, id); }; try { old(x); } finally { x.equip = eq; } },   // 1번 유닛만
  M02632: x => { for (const u of x.B) for (const k of ['ap', 'dp', 'hp']) { const v = x.raw(u, k); hard(x, u, k, '▼', ['★', '▲'].includes(x.symOf(u, k)) ? v : v - 1); } },
  // 킬
  M01164: (x, old) => { const k = x.A.map(u => u.kills); old(x); x.A.forEach((u, i) => { u.kills = i ? k[i] : 0; }); },
  M01741: (x, old) => { const k = x.A.map(u => u.kills || 0), n = x.B.filter(u => !['★', '▲'].includes(u.sym?.dp)).length; old(x); x.A.forEach((u, i) => { if ((u.kills || 0) > k[i]) u.kills = k[i] + n; }); },   // DP를 못 줄이는 적은 세지 않음
  M01814: (x, old) => { const k = x.A.map(u => [u, u.kills]), L = new Set(x.me.field); old(x); if (!x.me.field.some(u => u && !L.has(u))) for (const [u, n] of k) u.kills = n; },   // 하나도 못 부르면 킬은 그대로
  M00838: (x, old) => { const a = x.A[0], k = a?.kills, L = x.me.back[0], p = L?.prodOv; old(x); if (a && k && L && (x.card(L).prod?.t !== 1) && a.kills === 0) { a.kills = k; if (p) L.prodOv = p; else delete L.prodOv; } },   // 무소울 1을 만드는 지형만
  // 속성·능력·종족
  M00743: (x, old) => { const B = new Set(x.B); old(x); const u = x.me.field.find(v => B.has(v)); if (u) u.atOv = '암흑'; },
  M00648: (x, old) => { const n = Math.min(x.A.length, x.B.length), L = n ? [...x.A.slice(-n), ...x.B.slice(0, n)] : []; old(x); for (const u of L) if (x.live(u)) u.eqOv = ['마법']; },
  M03806: (x, old) => { const L = new Set(x.me.field); old(x); for (const u of x.me.field) if (u && !L.has(u) && x.d(u).n === '주류창고지기') u.atOv = '대지'; },
  // 상태
  M02092: x => { const c = x.me.hand.find(c => c && x.card(c).t === 'U' && x.card(c).race === '슬라임'); if (!c) return; const n = lvOf(x, c), id = nid(x, '트윈슬라임', 'U'); x.me.hand[x.me.hand.indexOf(c)] = null; x.me.grave.push(c);
    for (let i = 0; i < n; i++) { const u = x.summonAt(id, 'next'); if (!u) break; x.status([u], '하급행운', 3); if (x.live(u)) x.status([u], '중급불안정', 3); } },
  M02453: x => freeze(x, x.B.slice(0, Math.ceil(x.turn % 10 / 2)), x.A.some(u => ['주문봉쇄', '주문제압', '주문압도', '마법숙련'].some(s => skl(x, u).includes(s)))),
  M02484: x => { const n = x.A.filter(u => x.d(u).at === '숲').length + 1, t = 6 - Math.min(5, x.A.length + x.me.field.filter(m => m?.kind === 'M').length + x.selfOut()); for (const u of x.B.slice(0, n)) { const h = x.has(u, '상급중독') || x.has(u, '중급중독') ? 2 : x.has(u, '하급중독') ? 1 : u.lv >= 7 ? 2 : u.lv >= 4 ? 1 : 0; x.status([u], ['하급중독', '중급중독', '상급중독'][h], t); } },
  M02537: x => { if (!x.A.length || !x.A.every(u => x.d(u).at === '물')) return; for (const u of [...x.A, ...x.B]) { const o = u.st?.find(s => s.name === '상급빙결'), d = x.raw(u, 'dp'); x.status([u], o || d >= 3 ? '상급빙결' : d === 2 ? '중급빙결' : '하급빙결', o ? o.left + 3 : 3); } },
  M02170: (x, old) => { const st = x.status, f = d => d.aff === '미스트캐슬', n = [...x.me.field.filter(Boolean).map(u => x.card(u.card)), ...x.me.hand.filter(Boolean).map(c => x.card(c)), ...(x.selfOut() ? [x.card(x.src)] : [])].filter(f).length; x.status = (L, s, t) => st(L, s, Math.ceil(n / 2)); try { old(x); } finally { x.status = st; } },   // 이 카드 자신도 셈
  M03837: (x, old) => { const st = x.status; x.status = (L, s, t) => st(L, s, t + 1); try { old(x); } finally { x.status = st; } },
  M03121: x => { x.A.slice(0, 4).forEach((u, i) => u.mods.push({ s: 'rate', d: -(5 - i) / 10, until: 'turn' })); const n = x.A.filter(u => x.d(u).aff === '조커').length; if (n) x.status(x.B.slice(0, n + 1), '중급망각', 2); },   // 확률은 조커가 없어도 줄어듦
  M03366: (x, old) => { const a = x.A.find(u => x.has(u, '라이즈업')), i = a?.slot; old(x); const u = a && x.me.field[i]; if (u?.kind === 'U' && x.me.field.every(v => v?.kind !== 'U' || x.d(v).aff === '연합국') && !x.has(u, '하급스트렝스') && !x.has(u, '하급스트랭스')) x.status([u], '하급스트렝스', 7); },   // 교체한 뒤의 필드로 봄
  M03604: x => x.status(x.A.filter(u => u.lv <= 2 && !u.st?.some(s => /스트[렝랭]스$/.test(s.name))), '하급스트렝스', 3),
  M03434: (x, old) => { const t = new Set(x.A.flatMap(u => u.st || [])); old(x); for (const u of x.A) if (u.st?.some(s => !t.has(s) && /스트[렝랭]스$/.test(s.name))) u.st = u.st.filter(s => !t.has(s) || !/스트[렝랭]스$/.test(s.name)); },
  // 그 밖
  M02486: x => { for (const l of x.me.back.filter(l => l.id === 'L00117')) { const p = x.prod(l), t = Math.min(9, p.t + 1); x.setProd(l, p.a, t); x.pool(x.B, t, 'DP→HP'); } },   // 크루네의숲 전부
  M02772: x => { const a = x.A[0]; if (!a) return; a.raceOv = '라이칸스롭'; const n = x.back(x.me, '만월의밤'); if (n) x.add(x.A.slice(0, 2), { hp: n }); },   // 종족은 안 봄
  M03021: x => { const n = x.back(x.foe, '농장'), id = nid(x, '메뚜기떼', 'M'); for (let i = 0; i < n && x.empty(x.me) > 0; i++) x.putAt(x.me, 1, { id, k: x.S.uid++, made: true }); if (n > 3) return;   // 언제나 2번 슬롯에
    const l = x.foe.back.find(l => x.card(l).n !== '농장' && x.card(l).lp >= 1); if (l) x.swapLand(x.foe, x.card(l).n, '농장'); },
  M03402: x => { const F = x.A.filter(u => x.d(u).at === '불'); if (F.length) { x.dmg(x.B, 5, 'HP'); const u = F.at(-1); if (u && !u.dead) u.acted = true; } const L = x.me.back.shift(); if (L) x.me.grave.push(L); },   // 행동불능은 불속성 맨 뒤 유닛
  M00853: x => { const n = x.foe.hand.filter(Boolean).length; for (const u of x.B.slice(0, x.handEmpty(x.foe))) if (x.symOf(u, 'ap')) { const v = x.raw(u, 'ap'), g = x.symOf(u, 'ap'); if (g === '▼' && n < v || g === '▲' && n > v) x.set([u], { ap: n }); } else u.mods.push({ s: 'ap', set: n, until: 'turn', src: x.src?.id }, { s: 'sym:ap', sym: '★', v: n, until: 'turn', src: x.src?.id }); },   // 기호가 이미 있으면 그대로
  M01613: x => { for (const [L, f, g] of [[x.B, u => -x.neutral(u), '▼'], [x.A, u => x.colored(u), '▲']]) for (const u of L) { const n = f(u); if (!n) continue; const had = x.symOf(u, 'ap'); x.add([u], { ap: n }); if (!had && x.live(u)) soft(x, [u], { ap: g }); } },
  M02316: (x, old) => { const H = x.me.hand, L = H.map((c, i) => [c, i]).filter(([c]) => c && x.card(c).t === 'L'), no = L.length && (x.me.grave.length < x.srcLv() || !(x.handEmpty(x.me) > 0)); if (!no) return old(x); for (const [, i] of L) H[i] = null; try { old(x); } finally { for (const [c, i] of L) H[i] = c; } },   // 소각장이 이 마법 레벨보다 적거나 핸드가 가득 차면 바꾸지 않음
  M02735: (x, old) => { const n = x.back(x.me, '곡창지대'); if (n && !x.A.some(u => x.d(u).aff === '솔져')) x.swapLand(x.me, '곡창지대', '경계초소'); else old(x); },
  M02959: x => { const F = x.foe.field, m = F.find(v => v?.kind === 'M'); if (!m) return; m.acted = true; const L = F.filter(v => v && v !== m); L.push(m); F.fill(null); L.forEach((v, i) => { F[i] = v; v.slot = i; }); if (L.length === 5 && x.B[0]) x.kill([x.B[0]]); },
  M03512: x => { const n = x.back(x.me, '펜터론의방'); if (!n) return; const u = x.foe.field.filter(Boolean)[n - 1], t = u?.kind === 'U' ? x.up(u) + 1 : 0; if (t) x.vanish([u]);
    const i = x.me.hand.findIndex(c => c && x.card(c).t === 'U'); if (i >= 0) { x.me.grave.push(x.me.hand[i]); x.me.hand[i] = null; } const v = x.summonAt(nid(x, '루베릭', 'U'), 'next'); if (v && t) x.status([v], '하급강화', t); },   // 해당 슬롯에 유닛이 없어도 소환은 됨
  M03575: (x, old) => { if (x.me.back.length >= 10) { const k = x.kill; x.kill = () => {}; try { old(x); } finally { x.kill = k; } return; } const mu = x.mu; x.mu = P => P.soul.t; try { old(x); } finally { x.mu = mu; } },
  M03819: x => { const it = c => c && x.card(c).t === 'I', n = Math.ceil([x.me, x.foe].reduce((s, P) => s + P.hand.filter(it).length + P.grave.filter(it).length, 0) / 2); if (!n) return; x.add(x.A, { ap: n, hp: n });
    for (const u of x.B.filter(u => u.item)) { const c = u.item, lv = lvOf(x, c); if (x.handEmpty(x.me) > 0) { x.takeOff(u); const t = (c.costOv || x.card(c).cost || { t: lv }).t; c.costOv = { a: { 금속: t }, t }; x.addHand(x.me, c); } if (lv && x.live(u)) x.add([u], { ap: -lv, dp: -lv, hp: -lv }); } x.me.grave.push({ id: 'M03819', k: x.S.uid++, made: true }); },   // 핸드가 가득 차면 아이템은 남고 수치만 깎임
  M03833: x => { const H = x.me.hand, out = t => { const i = H.findIndex(c => c && x.card(c).t === t); if (i < 0) return 0; x.me.grave.push(H[i]); H[i] = null; return 1; }, n = out('I') + out('L'); if (n) { const T = x.A.filter(u => x.d(u).at === '금속').slice(0, 2); x.addT(T, { ap: n * 2, hp: n * 2 }, 'permanent'); x.grant(T, '리크리에이트', 'permanent'); }
    if (!H[0]) x.setHand(x.me, 0, x.cardAt(nid(x, '씨앗', 'U') || nid(x, '씨앗', 'M') || nid(x, '씨앗', 'I'), x.card(nid(x, '씨앗', 'U') || nid(x, '씨앗', 'M') || nid(x, '씨앗', 'I')).lv)); },   // 지형은 속성을 안 봄
  M02389: (x, old) => { const H = new Set(x.me.hand); old(x); for (const c of x.me.hand) if (c && x.card(c).n === '아이언골렘' && c.hm?.some(m => m.s === 'ap' && m.set != null) && !c.hm.some(m => m.s === 'hp')) c.hm.push({ s: 'hp', set: c.hm.find(m => m.s === 'ap').set, perm: true }); void H; },
  M00197: (x, old) => { if (x.empty(x.me) > 0) old(x); },
  // 기술: 공격·방어를 함께 가진 유닛은 둘 다 옮김
  M00160: (x, old) => { const s = x.A.find(u => x.eq(u, '장비') || x.eq(u, '마법')), L = s ? x.A.filter(u => u !== s && x.eq(u, '야수')) : [], k = s && unitSk(x, s); old(x); for (const u of L) if (x.live(u)) setSk(x, u, k, 1); },
  M02380: (x, old) => { const e = x.B[0], a = x.A[0], k = e && a && unitSk(x, e); old(x); if (k && (k[0] !== '일반공격' || k[1] !== '일반방어')) { setSk(x, a, k, Infinity); e.gsk = null; e.xsk = []; e.sealed = 'perm'; e.noDef = true; } },
  M01574: x => { const c = x.me.hand.find(c => c && x.card(c).t === 'U' && x.card(c).race === '스켈톤'); if (!c) return; const v = { ap: apOf(x, c), dp: hv(x, c, 'dp'), hp: hv(x, c, 'hp') }, k = cardSk(x, c);
    x.me.hand[x.me.hand.indexOf(c)] = null; x.me.grave.push(c); const a = x.A.find(u => x.d(u).race === '스켈톤'); if (!a) return; x.add([a], v); if (x.live(a)) setSk(x, a, k, 1); },   // 공격·방어기술 둘 다 태운 유닛 것으로(없으면 일반)
  // 방어기술은 그대로 두고 공격기술만 줌
  M03683: (x, old) => { old(x); for (const u of x.A) if (u.gsk?.name === '기술파괴') u.gsk.add = true; },
  M02565: (x, old) => { old(x); for (const u of x.A) if (u.st?.some(s => s.name === '트랜지션' && s.src === 'M02565') && u.gsk) u.gsk.add = true; },
  M03088: (x, old) => { const L = x.A.filter(u => u.item); old(x); for (const u of L) { u.sealed = false; if (u.item) u.item.noSkill = true; } },   // 낀 아이템의 기술은 공격·방어 모두 사라짐
  M02029: x => { if (x.A.length >= x.B.length || !(x.empty(x.me) > 0)) return; const u = x.A.findLast(u => !u.item), n = u && x.clone(u, x.me, 9); if (n) { x.grantOwn([n], '일루젼디펜스', false, Infinity); n.gsk.solo = true; } },   // 상태까지 복사, 공격은 일반공격
  M00908: x => { x.set(x.A.filter(u => x.d(u).race === '스켈톤'), { ap: 7, dp: 2, hp: 6 }); },   // 기호는 옮기지 않음
  M01281: (x, old) => { const L = x.A.filter(u => u.item).map(u => [u, ['ap', 'dp', 'hp'].map(k => x.symOf(u, k))]); old(x); for (const [u, y] of L) if (x.live(u)) ['ap', 'dp', 'hp'].forEach((k, i) => { if (y[i] && !x.symOf(u, k)) u.mods.push({ s: 'sym:' + k, sym: y[i], v: x.raw(u, k), until: 'perm', src: 'absorb' }); }); },
  M03316: (x, old) => { old(x); const all = [...x.A.map(u => x.d(u)), ...x.me.hand.filter(Boolean).map(c => x.card(c)).filter(d => d.t === 'U')].every(d => d.race === '유니콘'); if (all) for (const u of x.A) { const i = u.mods.findLastIndex(m => m.s === 'rate' && m.d === 0.2 && m.until === 'turn'); if (i >= 0) u.mods.splice(i, 1); } },   // 모두 유니콘이면 코인률은 오르지 않음
  M03375: x => { const sl = u => x.d(u).race === '슬라임'; if (x.A.filter(sl).length < 2 || !(x.empty(x.me) > 0)) return; const e = x.B.reduce((m, u) => (!m || (x.d(u).dp || 0) > (x.d(m).dp || 0) ? u : m), null); if (!e) return;
    const n = x.clone(e, x.me, 9); if (n) n.raceOv = '슬라임'; x.status(x.A.filter(sl).slice(0, 2), '하급저주', 2); },   // 상태·아이템까지 복사, 종족은 복사본만 바뀜
  // 알수없는 아이템이 아니어도 덱으로 돌아가고 이 마법이 다시 생김
  M02601: (x, old) => { const a = x.A[0], it = a?.item; old(x); if (!it || a.item !== it || x.me.hand[0] || x.card(it).n.startsWith('알수없는')) return; x.me.deck.unshift(x.takeOff(a)); const c = x.cardAt('M02601', x.srcLv()); x.setHand(x.me, 0, c); },
  // 상태·능력치까지 복사. 슬라임이 아니면 아이템만 아쿠아봄으로
  M00138: x => { const u = x.A[0]; if (!u) return; const all = u.card.id === 'U00019'; if (!all && (x.d(u).race !== '슬라임' || u.lv > 4)) return;
    for (let i = 0; i < (all ? 5 : 2) && x.empty(x.me) > 0; i++) { const n = x.clone(u, x.me, 9); if (!n) break; if (n.item && !all) { const id = n.item.id; n.item = null; n.mods = n.mods.filter(m => m.src !== id); if (n.gsk?.src === id) n.gsk = null; x.equip(n, nid(x, '아쿠아봄', 'I')); } } },
};

const turns = (x, old, f) => { const st = x.status; x.status = (L, s, t) => st(L, s, f(t)); try { old(x); } finally { x.status = st; } };
const star = (x, old) => { const sy = x.symbol; x.symbol = (L, v) => { if (v !== 'ap=★') return sy(L, v); for (const u of L) hard(x, u, 'ap', '★'); }; try { old(x); } finally { x.symbol = sy; } };
// 기호를 무엇이 있든 덮어씀(영구)
const hard = (x, u, k, sym, v = x.raw(u, k)) => { u.sym = { ...u.sym, [k]: '' }; u.mods = u.mods.filter(m => m.s !== 'sym:' + k && m.s !== 'symrm:' + k); u.mods.push({ s: 'sym:' + k, sym, v, until: 'perm', src: x.src?.id }); };
const soft = (x, L, s) => { for (const u of L) for (const k in s) if (!x.symOf(u, k)) u.mods.push({ s: 'sym:' + k, sym: s[k], v: x.raw(u, k), until: 'turn', src: x.src?.id }); };   // 기호가 이미 있으면 그대로
const skl = (x, u) => unitSk(x, u);
const hv = (x, c, k) => { let v = (c.hset?.[k] ?? x.base(x.card(c))[k]) + (c.hadd?.[k] || 0); for (const m of c.hm || []) if (m.s === k) v = m.set != null ? m.set : v + m.d; return v; };
// [공격기술, 방어기술]
const cardSk = (x, c) => { const s = c.gsk?.name || x.card(c).sk || '', a = s.split('/').map(v => v.trim()); return a.length > 1 ? a : !s || s === '일반공격' || s === '일반방어' ? ['일반공격', '일반방어'] : DEFSK.has(s) ? ['일반공격', s] : [s, '일반방어']; };
const unitSk = (x, u) => { const n = publicSkillNames(x.S, u), f = (v, d) => (!v || ['봉쇄', '없음', '이름 미등록', '일반방어 효과'].includes(v) ? d : v); return [f(n?.attack, '일반공격'), f(n?.defense, '일반방어')]; };
const setSk = (x, u, [a, d], left) => { u.xsk = (u.xsk || []).filter(s => s.ik); if (a === '일반공격' && d !== '일반방어') { x.grantOwn([u], d, false, left); u.gsk.solo = true; return; } x.grantOwn([u], a, true, left); if (d === '일반방어') { u.gsk.solo = true; return; } u.gsk.add = true; x.addOwn([u], d); for (const s of u.xsk) if (s.name === d) { s.add = true; if (left !== Infinity) s.turn = true; } };
// 중급빙결(이미 빙결이면 한 단계 위) 유지턴 = 턴 십의 자리 + 2, 마법화까지 걸면 +1
const freeze = (x, L, mg) => { const t = Math.floor(x.turn / 10) % 10 + (mg ? 3 : 2); for (const u of L) { x.status([u], x.has(u, '중급빙결') || x.has(u, '상급빙결') ? '상급빙결' : '중급빙결', t); if (mg && x.live(u)) x.status([u], '마법화', t); } };
const uni = x => [...x.A.map(u => x.d(u)), ...x.me.hand.filter(Boolean).map(c => x.card(c))].filter(d => d.t === 'U' && d.race === '유니콘').length;
// 변이를 걸되 바뀌는 것은 다음 턴 시작
function later(u) { u.st = (u.st || []).filter(s => s.name !== '변이'); if (u.st.length >= 3) u.st.shift(); u.st.push({ name: '변이', left: 1, n: 0, total: 1 }); }
export const EN_U = { drop: ['on_destroy'], selfDie: x => { if (x.killer && x.live(x.killer)) later(x.killer); } };   // 유전자변이
// 히어로크라잉: 이번에 올린 킬은 빼고 홀짝을 봄. 홀수면 적 다음 유닛 ▼, 짝수면 아군 다음 유닛 ▲(AP·DP), 기호가 없는 곳만
export const EN_CRY = { on_kill: x => { const k = Math.max(0, (x.self.kills || 0) - 1), F = k % 2 ? x.foe.field : x.me.field, from = k % 2 ? x.other?.slot ?? -1 : x.self.slot, u = F.find((v, i) => v?.kind === 'U' && v !== x.other && i > from && !v.acted); if (!u) return;
  for (const s of k % 2 ? ['ap', 'dp', 'hp'] : ['ap', 'dp']) if (!x.symOf(u, s)) hard(x, u, s, k % 2 ? '▼' : '▲'); } };
