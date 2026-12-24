// 기술 사전: 엔진과 따로, 카드 글만 보고 적은 "이렇게 되어야 한다". 기술 하나에 한 줄 → 그 기술을 가진 모든 카드를 같은 판으로 검사.
// a = 공격할 때(반격 포함) {seal, pre, post, kill}, d = 방어할 때 {seal, pre, post, die}. (me, foe, c)
// c: bonus 추가데미지, reduce 덜 받음, noDp DP 무시, pierce 방체 단계별, power 공격력 대신, hit 준 HP 데미지, through 막히지 않음
//    c.next(u) 같은 편 다음 유닛, c.mates(u) 같은 편 다른 필드 유닛, c.P(u) 그 편 번호, c.snap 판 전체(직접 고침), c.kill(u), c.turn
const on = (me, n = 1) => me.ap >= n;
const plain = u => { u.sk = '봉쇄'; u.skn = '일반공격'; };
const same = (c, me, k) => c.mates(me).filter(u => u[k] !== '없음' && u[k] === me[k]).length;
const zero = (f, hp) => { f.ap = 0; f.dp = 0; if (hp) f.hp = 1; };
const all = (u, n) => { if (u) { u.ap += n; u.dp += n; u.hp += n; } };
const rage = { a: { pre: (me, f, c) => { const n = me.hp - 1; me.hp = 1; if (/추가 ?데미지/.test(c.text)) c.bonus += n; else me.ap += n; } } };   // 글에 (추가데미지)가 있으면 AP는 그대로
const soul = (c, me, n) => { const N = c.snap.next[c.P(me)]; if (me.at && !['무', '없음'].includes(me.at)) N[me.at] = (N[me.at] || 0) + n; N.t += n; };
const allied = (c, me) => c.mates(me).filter(u => u.id === me.id && u.sk !== '봉쇄').length;   // 같은 능력을 가진 다른 아군(사용자 확정 12-19)
const seal = k => ({ a: { pre: (me, f) => { if (on(me) && f.eq.includes(k)) zero(f); } } });
const subdue = k => ({ a: { post: (me, f, c) => { if (c.ap0 >= 1 && f.eq.includes(k)) { zero(f); if (f.hp > 0) f.hp = 1; } } } });
const hand1 = (c, me, t) => { const H = c.snap.H[c.P(me)], i = H.findIndex(h => h && c.isUnit(h)); if (i >= 0) H[i] += t; };
export const SK = {
  일반공격: {},
  환상봉인: { a: { pre: (me, f) => { if (on(me) && f.st) zero(f); } } },
  환상제어: { a: { pre: (me, f) => { if (on(me) && f.st) zero(f, 1); } } },
  마법숙련: { a: { pre: (me, f, c) => { if (on(me) && f.eq.includes('마법')) c.bonus += 2; } } },
  강철화: { a: { pre: me => { if (on(me, 2)) { me.ap -= 2; me.dp++; me.hp++; } } } },
  얼라이디펜스: { d: { pre: (me, f, c) => { c.reduce += same(c, me, 'aff'); } } },
  레이셜디펜스: { d: { pre: (me, f, c) => { c.reduce += same(c, me, 'race'); } } },
  커즈드밀: { d: { die: (me, f) => { if (f) { f.soul++; f.lv++; } } } },
  화염공격: { a: { post: (me, f, c) => { if (c.ap0 >= 1 && c.through) { f.dp--; f.hp--; } } } },
  치명공격: { a: { pre: (me, f) => { if (on(me)) f.hp = 1; } } },
  조롱공격: { a: { post: (me, f, c) => { if (c.ap0 >= 1 && f.hp > 1) { f.ap += f.hp - 1; f.hp = 1; } } } },   // 사용자 확정: 데미지 뒤, 상대 AP에 더함
  공포공격: { a: { pre: (me, f) => { if (f.lv <= me.lv) me.ap++; } } },
  강한공포: { a: { pre: (me, f) => { if (f.lv <= me.lv) me.ap += 2; } } },
  용맹공격: { a: { pre: (me, f) => { if (f.lv >= me.lv) me.ap++; } } },
  기선제압: { d: { pre: (me, f, c) => { if (f.lv <= me.lv) c.reduce++; } } },
  레벨링프레셔: { d: { pre: (me, f, c) => { c.reduce += Math.max(0, me.lv - f.lv); } } },
  기술봉쇄: { a: { seal: (me, f) => { if (on(me)) plain(f); } } },
  기술무력화: { a: { pre: (me, f) => { if (on(me) && f.skn !== '일반공격') { plain(f); zero(f); } } } },
  기술방어: { d: { seal: (me, f) => plain(f) } },
  클리브: { a: { kill: (me, f, c) => all(c.next(f), -2) } },
  멀티어택: { a: { pre: (me, f, c) => { const n = c.next(f); if (on(me) && n) n.hp--; } } },
  연환공격: { a: { pre: (me, f, c) => { const n = c.next(me); if (on(me) && n) n.ap++; } } },
  코인양도: { d: { die: (me, f, c) => { const n = c.next(me); if (n) n.c = n.c.split('/').map(s => s.replace(/C(\d)/, (_, k) => 'C' + Math.min(5, +k + 1))).join('/'); } } },
  흡혈공격: { a: { post: (me, f, c) => { if (c.ap0 >= 1) me.hp += Math.ceil(c.hit / 2); } } },
  트라이브어택: { a: { pre: (me, f, c) => { if (on(me)) c.bonus += same(c, me, 'race'); } } },
  광분공격: rage,
  은폐공격: { a: { pre: me => { me.dp++; } } },
  실드어택: { a: { pre: (me, f, c) => { if (on(me)) c.bonus += Math.abs(me.dp - f.dp); } } },   // 사용자 확정: 차이의 크기
  분기공격: { a: { pre: (me, f) => { if (on(me) && f.dp >= 1) { me.ap += 2; me.hp++; } } } },
  장거리공격: { a: { post: (me, f, c) => { if (c.ap0 >= 1 && c.hit > 0) c.noCounter = true; } } },
  교국의기도: { d: { pre: (me, f, c) => { c.reduce += f.aff === '다크로어' ? 2 : f.aff !== '없음' ? 1 : 0; } } },
  망명: { d: { die: (me, f, c) => { const H = c.snap.H[c.P(me)], i = H.findIndex(h => h && c.isUnit(h)); if (i >= 0) { const p = H[i].split('|'); p[1] = me.aff; H[i] = p.join('|'); } } } },
  공방어화: { a: { pre: me => { me.dp = me.ap; me.ap = 0; } } },
  타임어택: { a: { pre: (me, f, c) => { if (on(me)) c.power = c.turn % 10; } } },
  관통공격: { a: { pre: (me, f, c) => { if (on(me)) c.pierce = true; } } },
  돌진공격: { a: { pre: me => { me.ap += me.dp; } } },
  헌신방어: { d: { die: (me, f, c) => all(c.next(me), 1) } },
  밴딩어택: { a: { pre: (me, f, c) => { if (!on(me)) return; for (const u of c.mates(me)) if (u.race === me.race) { u.ap++; u.hp++; } const H = c.snap.H[c.P(me)]; H.forEach((h, i) => { if (h && c.isUnit(h, me.race)) H[i] = h + 'ap+1 hp+1'; }); } } },
  프레셔: { d: { pre: (me, f, c) => { c.reduce += Math.floor((4 - c.mates(me).length) / 2); } } },
  하급중독공격: { a: { post: (me, f, c) => { if (c.ap0 < 1) return; if (!c.st0) { f.st = '하급중독:1'; all(f, -1); } else { f.ap--; f.dp--; if (c.through) f.hp--; } } } },
  매료공격: { a: { post: (me, f, c) => { if (c.hit <= 0) f.ap = 0; } } },
  방어이용: { a: { pre: (me, f, c) => { if (on(me)) { c.power = me.ap + f.dp; c.noDp = true; c.apAdd = f.dp; } } } },
  재생능력: { a: { pre: me => { me.hp++; } } },
  석화공격: { a: { pre: (me, f) => { if (on(me)) { f.ap = 0; f.dp++; } } } },
  희생공격: { a: { pre: (me, f, c) => { if (!on(me)) return; const n = me.hp - 1, a = c.next(me); me.hp = 1; if (a) { a.ap += n; a.hp += n; } } } },
  랜드브레이크: { d: { die: (me, f, c) => { c.snap.G[1 - c.P(me)].push(c.snap.B[1 - c.P(me)].shift()); } } },
  전주곡: { d: { die: (me, f, c) => { if (f && f.upk + f.soul === 0) c.kill(f); } } },
  환상폭발: { d: { die: (me, f, c) => { if (f && f.st) c.kill(f); } } },
  기술제거: { d: { seal: (me, f) => { plain(f); plain(me); } } },
  // ---- 12-24 추가분(카드 글의 가장 흔한 정의 기준) ----
  방어무시: { a: { pre: (me, f, c) => { c.noDp = true; } } },
  약화공격: { a: { pre: (me, f) => { if (on(me)) { f.ap--; f.dp--; } } } },
  저주공격: { a: { pre: (me, f) => { if (on(me)) { f.ap -= 2; f.dp -= 2; } } } },
  노화공격: { a: { pre: (me, f) => { if (on(me)) f.ap -= 2; } } },
  연속공격: { a: { pre: (me, f, c) => { if (on(me)) c.power = (me.ap - 1) * 2; } } },
  솔생성: { a: { pre: (me, f, c) => { if (on(me)) soul(c, me, 1); } } },
  솔감소: { a: { pre: (me, f, c) => { if (on(me)) { const N = c.snap.next[c.P(me)]; N.t--; } } } },
  혼란공격: { a: { pre: (me, f) => { if (on(me)) [f.ap, f.hp] = [f.hp, f.ap]; } } },
  물구나무: { a: { pre: me => { if (on(me)) [me.ap, me.hp] = [me.hp, me.ap]; } } },
  공체력화: { a: { pre: me => { me.hp = me.ap; me.ap = 0; } } },
  방패파괴: { a: { pre: (me, f) => { if (on(me) && f.dp > 0) f.dp = 0; } } },
  기술간파: { a: { pre: (me, f) => { if (on(me) && f.skn !== '일반공격') zero(f); } } },
  기술감지: { a: { pre: (me, f, c) => { if (on(me) && f.skn !== '일반공격') c.bonus++; } } },
  연합공격: { a: { pre: (me, f, c) => { if (on(me)) c.bonus += allied(c, me); } } },
  연합방어: { a: { pre: (me, f, c) => { if (on(me)) me.hp += allied(c, me); } } },
  약탈공격: { a: { pre: (me, f, c) => { if (on(me)) c.bonus += Math.abs(me.cc - f.cc); } } },
  순화능력: { a: { post: (me, f, c) => { if (c.ap0 >= 1 && c.fap >= 5) zero(f); } } },
  컨슘: { a: { kill: (me, f, c) => { if (f.lv <= 2) me.hp += c.fhp; } } },
  야수조련: seal('야수'), 주문봉쇄: seal('마법'), 무기봉쇄: seal('장비'),
  야수제압: subdue('야수'), 주문제압: subdue('마법'), 무기제압: subdue('장비'),
  장비숙련: { a: { pre: (me, f, c) => { if (on(me) && f.eq.includes('장비')) c.bonus += 2; } } },
  야수숙련: { a: { pre: (me, f, c) => { if (on(me) && f.eq.includes('야수')) c.bonus += 2; } } },
  환상압도: { d: { pre: (me, f, c) => { if (f.st) c.reduce += 2; } } },
  음파공격: { a: { pre: (me, f, c) => { const n = c.next(f); if (on(me) && n) { n.ap -= 2; n.dp -= 2; } } } },
  디펜브레스: { a: { pre: (me, f, c) => { if (on(me)) hand1(c, me, 'dp+1'); } } },
  어택브레스: { a: { pre: (me, f, c) => { if (on(me)) hand1(c, me, 'ap+1'); } } },
  공격복제: { a: { pre: (me, f, c) => { if (on(me)) c.power = f.ap; } } },
  투척공격: { a: { kill: (me, f, c) => all(c.next(f), -1) } },
  증오능력: { d: { die: (me, f, c) => { if (f) all(c.next(f), -1); } } },
  자폭공격: { a: { pre: (me, f, c) => { c.power = me.ap + me.dp + me.hp; }, post: (me, f, c) => c.kill(me) } },
  자이언트킬링: { d: { die: (me, f, c) => { if (f && f.ap + f.dp + f.hp > 20) c.kill(f); } } },
  플래툰어택: { a: { pre: (me, f, c) => { if (!on(me)) return; for (const u of c.mates(me)) if (u.aff === me.aff && me.aff !== '없음') { u.ap++; u.hp++; } const H = c.snap.H[c.P(me)]; H.forEach((h, i) => { if (h && c.isUnit(h) && me.aff !== '없음' && h.split('|')[1] === me.aff) H[i] = h + 'ap+1 hp+1'; }); } } },
  코인버스트: { a: { post: (me, f, c) => { if (c.ap0 >= 1 && me.cc > 0 && c.heads) c.kill(f); } } },
  일격필살: { a: { post: (me, f, c) => { if (c.ap0 >= 1 && f.cc > 0 && c.heads) c.kill(f); } } },
  코인디펜스: { d: { pre: (me, f, c) => { if (c.heads) c.reduce += me.cc; } } },
  소울번: { d: { die: (me, f, c) => { for (const u of c.snap.F[1 - c.P(me)].filter(Boolean)) if (u.lv === me.upk) c.kill(u); } } },
  뫼비우스: { a: { pre: (me, f, c) => { if (on(me)) for (const u of c.snap.F[1 - c.P(me)].filter(Boolean)) if (u.skn !== '일반공격') all(u, -me.upk); } } },
  소울익스플로: { d: { die: (me, f, c) => { for (const u of c.snap.F.flat().filter(Boolean)) if (u.lv <= me.lv) { u.sk = '자폭공격'; u.skn = '일반공격'; } } } },
  소울트렌스: { a: { pre: (me, f) => { if (on(me)) me.ap += f.w; } } },
  강한헌신방어: { d: { die: (me, f, c) => { for (const u of c.mates(me)) all(u, 1); } } },
  공격이용: { a: { pre: me => {}, seal: (me, f) => { const n = Math.min(Math.ceil(me.ap / 2), Math.max(0, f.ap)); f.ap -= n; me.ap += n; } } },
  차원의틈: { d: { die: (me, f, c) => { if (!f || f.gone || f.lv > me.lv + 2) return; const p = c.P(f), H = c.snap.H[p], i = H.indexOf(null); if (i < 0) return; H[i] = `${f.n}|${f.aff}|`; c.snap.F[p][f.i] = null; f.gone = true; } } },
  예측공격: { a: { pre: (me, f) => { if (on(me) && Math.abs(me.ap - f.ap) % 2 === 0) f.ap = 0; } } },
  탈피공격: { a: { pre: me => { if (on(me) && me.dp > 0) { me.hp += me.dp + 1; me.dp = 0; } } } },
  격노: { d: { post: (me, f, c) => { me.ap += c.hit; } } },
  방어흡수: { a: { pre: (me, f) => { if (on(me)) me.hp += Math.max(0, f.dp); } } },
  기술차단: { d: { die: (me, f, c) => { for (const u of c.snap.F[1 - c.P(me)].filter(Boolean).slice(0, 2)) { u.st = (u.st ? u.st + ',' : '') + '중급망각:1'; plain(u); } } } },
  중급중독공격: { a: { post: (me, f, c) => { if (c.ap0 >= 1 && (f.eq.includes('장비') || f.eq.includes('야수'))) { f.st = (f.st ? f.st + ',' : '') + '중급중독:2'; f.hp -= 3; } } } },
  희생봉인: { d: { die: (me, f, c) => { if (!f || f.gone) return; const L = c.snap.F[c.P(f)], last = L.findLastIndex(Boolean); if (L.every(Boolean) || last === f.i) return; if (last < 4) { L[last + 1] = f; L[f.i] = null; f.st = (f.st ? f.st + ',' : '') + '행동불능:0'; } } } },
  포인트배리어: { a: { pre: (me, f) => { if (me.ap <= 0) { plain(f); f.ap -= 3; f.hp -= 3; } } } },
  솔버스트: { a: { pre: (me, f, c) => { if (c.P(me) === c.atkP) me.ap += c.soulLeft[c.P(me)]; } } },
  리바이브: { d: { die: (me, f, c) => { const H = c.snap.H[c.P(me)], i = H.indexOf(null); if (me.upk > 0 && i >= 0) { H[i] = `${me.n}|${me.aff}|`; const G = c.snap.G[c.P(me)], k = G.lastIndexOf(me.n); if (k >= 0) G.splice(k, 1); } } } },
  랭크제압: { a: { pre: (me, f) => { if (on(me) && 'CBAS'.includes(f.rk || '-')) zero(f, 1); } } },
  다잉메세지: { d: { die: (me, f, c) => { if (!f) return; if (f.lv < me.lv) c.kill(f); else if (f.lv > me.lv) f.st = (f.st ? f.st + ',' : '') + '고갈:2'; } } },
  소울링어택: { a: { pre: (me, f, c) => { if (!on(me)) return; c.bonus += Math.ceil(me.a / 2); const n = c.next(f); if (n) n.hp -= me.upk; } } },
  소울링디펜스: { d: { die: (me, f, c) => { if (!f) return; f.ap -= me.a; f.hp -= me.a; let n = f; for (let i = 0; i < 2; i++) { n = c.next(n); if (!n) break; n.ap -= me.upk; n.hp -= me.upk; } } } },
  거인제압: { a: { pre: (me, f) => { if (on(me) && f.dp + f.hp >= f.lv + 5) zero(f, 1); } } },
  운명의끈: { d: { die: (me, f, c) => { if (f && f.dkp >= 60) c.kill(f); } } },
  // 카드 고유 기술
  숲의분노: { d: { die: (me, f, c) => { const p = c.P(me), B = c.snap.B; if (B[p].length < B[1 - p].length) { c.snap.G[1 - p].push(B[1 - p].shift()); if (B[p].length < 10) B[p].push('넝쿨숲'); } } } },
  '폴리모프아더/지배자': { d: { die: (me, f, c) => c.morph(c.next(me), { 어둠의지배자: '에스메랄다', 폭염장군: '룬블레이더', 북해의병사: '미스트레이디', 숲의전사: '페어리퀸', 친위대장: '스니크솔져', 협곡의주인: '코론', 신성한조력자: '살리만' }[me.n]) } },
  도플갱어: { d: { die: (me, f, c) => c.morph(c.next(me), me.n) } },
  리사이클매직: { d: { die: (me, f, c) => { const n = c.text.match(/특정 ?카드 ?1 ?\(([^)]+)\)/)?.[1], p = c.P(me), G = c.snap.G[p], i = G.indexOf(n); if (i >= 0) { G.splice(i, 1); c.snap.D[p].unshift(n); c.snap.D[p].length = 2; } } } },
  히든레인져: { a: { kill: (me, f, c) => { if (f.lv <= me.lv && c.snap.H[c.P(me)][0]) c.snap.H[c.P(me)][0] = '엘프레인져|레인져|'; } } },
  체인웨폰: { a: { kill: (me, f, c) => { me.item = c.foeItem || '헤비체인'; c.loose.push(me); } } },
  마녀의저주: { a: { pre: (me, f, c) => { if (!on(me)) return; if (/변이/.test(f.st)) c.kill(f); else f.st = (f.st ? f.st + ',' : '') + '변이:2'; } } },
  오픈스테이지: { a: { kill: (me, f, c) => { const G = c.snap.G[c.P(me)]; c.stage = true; c.G2 = [G, 2]; } } },
};
export const ALIAS = { '히든레인져/엘프레인져': '히든레인져', '체인웨폰/헤비체인': '체인웨폰', '서먼애로우': '일반공격' };
export const parts = sk => { if (SK[sk]) return [sk]; if (ALIAS[sk]) return [ALIAS[sk]]; return sk.split('/'); };
// 기준 전투: 전투 직전 판(snap)을 받아 카드 글대로 한 번 싸운 뒤의 판을 만듦
export function duel(pre, atkP, info, o) {
  const snap = structuredClone(pre), F = snap.F;
  F.forEach((L, p) => L.forEach((u, i) => { if (u) Object.assign(u, info(u), { p, i }); }));
  const c0 = { snap, atkP, heads: o.heads, soulLeft: o.soulLeft, turn: o.turn, text: o.text, foeItem: o.foeItem, isUnit: o.isUnit, affOf: o.affOf, loose: [], P: u => u.p,
    next: u => F[u.p].slice(u.i + 1).find(x => x && !x.off && !x.gone) || null, mates: u => F[u.p].filter(x => x && x !== u && !x.gone),
    kill: u => { if (u.gone) return; u.gone = true; F[u.p][u.i] = null; snap.G[u.p].push(u.n); if (u.item) snap.G[u.p].push(u.item); },
    morph: (u, n) => { if (u && n) { u.morph = n; } } };
  const run = (u, side, step, foe, c) => { for (const s of parts(u.skn)) SK[s]?.[side]?.[step]?.(u, foe, c); };
  const strike = (s, t) => { const c = Object.assign(c0, { bonus: 0, reduce: 0, noDp: false, pierce: false, power: null, apAdd: 0, hit: 0, through: false, noCounter: false, st0: t.st, fap: t.ap, fhp: t.hp });
    run(s, 'a', 'seal', t, c); run(t, 'd', 'seal', s, c); run(t, 'd', 'pre', s, c); run(s, 'a', 'pre', t, c); c.ap0 = s.ap;
    if (!t.gone && !s.gone) { const atk = Math.max(0, c.power ?? s.ap) + c.bonus, dp = c.noDp ? 0 : t.dp; let h = Math.max(0, atk - dp); if (c.pierce) { const d = Math.max(0, Math.min(dp, atk)); t.dp -= d; }
      c.through = atk > dp; h = atk <= 0 ? 0 : Math.max(0, h - c.reduce); t.hp -= h; c.hit = h; run(s, 'a', 'post', t, c); if (!t.gone && t.hp > 0) run(t, 'd', 'post', s, c); }
    c.fhp = t.hp > 0 ? t.hp : c.fhp;
    if (t.gone || t.hp <= 0) { c.kill(t); run(t, 'd', 'die', s, c); if (!s.gone) run(s, 'a', 'kill', t, c); return true; }
    if (s.gone) return true; if (s.hp <= 0) { c.kill(s); return true; } return c.noCounter; };
  const s = F[atkP].find(u => u && !u.off), t = F[1 - atkP].find(Boolean);
  const cb = [s, t].map(u => (o.heads ? u.cc : 0)); s.ap += cb[0]; t.ap += cb[1];
  if (!strike(s, t)) strike(t, s);
  s.ap -= cb[0]; t.ap -= cb[1];
  return { snap, stage: c0.stage, loose: c0.loose };
}
