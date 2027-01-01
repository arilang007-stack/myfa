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
};
// 0턴 발동(유지턴이 0이 될 때)
export const EN_END = {
  E00753: x => x.bestow([...x.A.slice(0, 3), ...x.B.slice(0, 3)], '페스티벌', 2, 'E00753'),
  // 대나무숲(번호 44)을 2장까지 파괴하고, 그 이름수 합만큼 능력치가 오른 팬더를 맨 뒤에 소환
  E00756: x => { let n = 0; for (let i = 0; i < 2; i++) { const L = x.me.back.find(l => l.id === 'L00044'); if (!L) break; n += x.nlen(x.card(L)); x.dropLands(x.me, l => l === L, 1); }
    const u = x.summonAt(nid(x, '팬더', 'U'), 'last'); if (u && n) { u.base.ap += n; u.base.hp += n; } },
  E00755: (x, old) => noSwap(x, old),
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
};
const uni = x => [...x.A.map(u => x.d(u)), ...x.me.hand.filter(Boolean).map(c => x.card(c))].filter(d => d.t === 'U' && d.race === '유니콘').length;
// 변이를 걸되 바뀌는 것은 다음 턴 시작
function later(u) { u.st = (u.st || []).filter(s => s.name !== '변이'); if (u.st.length >= 3) u.st.shift(); u.st.push({ name: '변이', left: 1, n: 0, total: 1 }); }
export const EN_U = { drop: ['on_destroy'], selfDie: x => { if (x.killer && x.live(x.killer)) later(x.killer); } };   // 유전자변이
