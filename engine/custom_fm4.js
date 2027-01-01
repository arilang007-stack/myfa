import { stN } from './stn.js';
import { skOf, putSk } from './custom_o2.js';
import { mostOf } from './most.js';
// M4 점검 수정분: custom.js에 덮어씀
const K3 = ['ap', 'dp', 'hp'];
const skills = (x, u) => String(x.skill(u)).split(/[\/,·]/).map(s => s.trim());
const hasSk = (x, u, ...n) => skills(x, u).some(s => n.includes(s));
const FIX = {};
// custom_w의 DISPEL(디스펠 타입 카드 목록) 사본
const DISPEL_W = new Set('E00010 E00032 E00033 E00042 E00047 E00050 E00052 E00054 E00076 E00088 E00093 E00109 E00119 E00130 E00149 E00168 E00170 E00171 E00219 E00226 E00249 E00255 E00259 E00265 E00321 E00328 E00331 E00342 E00370 E00387 E00427 E00471 E00693 E00729 E00791 E00798 M00190 M00222 M00325 M00339 M00350 M00365 M00381 M00410 M00477 M00500 M00518 M00563 M00566 M00593 M00628 M00657 M00690 M00702 M00770 M00794 M01162 M01225 M01251 M01304 M01319 M01422 M01428 M01614 M01623 M01631 M01634 M01671 M01682 M01713 M01726 M01750 M01811 M01852 M01982 M02002 M02009 M02014 M02017 M02041 M02066 M02100 M02149 M02155 M02200 M02262 M02274 M02328 M02346 M02367 M02371 M02791 M02910 M02929 M02957 M02959 M03043 M03047 M03073 M03076 M03139 M03142 M03217 M03218 M03219 M03220 M03221 M03222 M03223 M03234 M03236 M03256 M03258 M03286 M03348 M03382 M03385 M03386 M03407 M03421 M03422 M03423 M03424 M03425 M03426 M03427 M03453 M03504 M03516 M03524 M03550 M03561 M03579 M03585 M03598 M03658 M03772 M03773 M03836 M03710'.split(' '));
// 핸드 카드 객체를 아군 필드 맨 뒤에 행동불능으로 옮김(custom_j의 put과 같음)
const putLast = (x, c) => { const d = x.card(c), old = new Set(x.me.field); x.make(d.n, 'last', 1, false, x.me.i, c.id); const u = x.me.field.find(o => o && !old.has(o)); if (!u) return null;
  x.me.hand[x.me.hand.indexOf(c)] = null; u.card = c; u.acted = true; u.lv = c.lvOv ?? d.lv ?? 0; if (c.lvOv != null && !c.lvPerm) u.lvBack = d.lv || 0;
  for (const m of c.hm || []) u.mods.push({ s: m.s, ...(m.set != null ? { set: m.set } : { d: m.d }), until: m.perm ? 'perm' : 'turn', src: 'hand' }); if (c.gsk) u.gsk = { ...c.gsk }; return u; };
export default FIX;

// M02961: NCS는 무소울이 아니라 '유소울' 쪽 — 무소울 수가 같은 유닛까지 대상이 되던 것 제거
FIX.M02961 = x => { const n = x.me.hand.filter(c => c && x.card(c).at === '물').length, T = x.B.filter(u => x.colored(u) === n); x.grant(T, '일반공격'); x.add(T, { ap: -2, hp: -2 }); };
// M03004: "적 유닛1부터 HP 단계별"(1번만 맞던 것 → 넘침 이월)
FIX.M03004 = x => { const a = x.A.find(u => x.d(u).aff === '빛바람용병단'); if (a) x.pool(x.B, Math.min(10, x.st(a, 'ap')), ['hp']); };
// M03012: 기술이 둘(A/B)인 유닛은 기술별로 판정
FIX.M03012 = x => {
  const DEF_SK = new Set('자이언트킬링 서먼데스애쉬 실드오오라 그린그로우 크로스카운트 랜드루인 워킹우드 서먼빅버드 무지개솔변환 코인플레임 에코카피 시체부활 블러드스윕 기술방어 기선제압 헌신방어 코인양도 컨슘 매혹능력 마스터콜링 증오능력 달부수기 펭귄탈출기술 불길한예감 유전자변이 예측방어 랜드스크림 포이즌더스트 주시능력 스포트라이트 중급코인양도 격노 튜터 클로버 하트 스페이드 핫윈드 얼라이디펜스 레이셜디펜스 커즈드밀 룬워드 사기증진 씰브레이커 코인디펜스 소울익스플로 장비압도 야수압도 주문압도 환상압도 환상폭발 네이밍디펜스 데스메모리 돌연변이확산 비기전수 리사이클매직 연합국의의지 망명 그림자폭발 블러드밤 기술제거 빙결의대지 절대의지배자 차원의틈 방어자세 아르슬만축제 강한격노 구원자의인장 에피소드링크 소녀의장난감 희생봉인 반격준비 영혼의사슬 강한헌신방어 소울번 영웅적위업 캣송 타임리커버 글리터윈드'.split(' '));
  const sk = u => skills(x, u).filter(s => !['일반공격', '일반방어'].includes(s));
  const A = x.B.filter(u => sk(u).some(s => !DEF_SK.has(s))), D = x.B.filter(u => sk(u).some(s => DEF_SK.has(s)));
  const down = (L, keys, spec) => { x.add(L, spec); for (const u of L) if (x.live(u)) for (const k of keys) { const v = x.raw(u, k); u.mods = u.mods.filter(m => m.s !== 'sym:' + k); u.mods.push({ s: 'sym:' + k, sym: '▼', v, until: 'turn' }); } };
  down(A, ['ap'], { ap: -2 }); down(D, ['dp', 'hp'], { dp: -2, hp: -2 });
};
// M03013: 효과로 '부여된' ▲도 대상(카드 기본 ▲만 보던 것)
FIX.M03013 = x => {
  const symNow = (u, k) => { for (let i = u.mods.length - 1; i >= 0; i--) if (u.mods[i].s === 'sym:' + k) return u.mods[i].sym; const s = u.sym?.[k] || u.synSym?.[k] || ''; return s && u.mods.some(m => m.s === 'symrm:' + k && m.syms.includes(s)) ? '' : s; };
  for (const u of x.B) for (const k of ['ap', 'dp']) if (symNow(u, k) === '▲') u.base[k] -= 2;
  for (const c of x.foe.hand.filter(c => c && x.card(c).t === 'U')) { const st = String(x.card(c).st).split('/'); ['ap', 'dp'].forEach((k, i) => { if ((c.hsym?.[k] ?? st[i]?.trim()[0]) === '▲') c.hadd = { ...c.hadd, [k]: (c.hadd?.[k] || 0) - 2 }; }); }
  const l = x.srcLv(); x.add(x.A, { ap: l, hp: l });
  if (l < 2 && !x.me.back.some(L => Object.values((L.prodOv || x.card(L).prod)?.a || {}).reduce((n, v) => n + v, 0) > 0)) x.addHand(x.me, x.cardAt(x.src?.id, l + 1));
};
// M03016: 기술이 둘인 유닛도 광분/화염 보유로 셈
FIX.M03016 = x => {
  const g = x.A.filter(u => hasSk(x, u, '광분공격')).length, f = x.A.filter(u => hasSk(x, u, '화염공격')).length;
  if (g) x.add(x.A, { ap: g, hp: g }); if (f) x.hp(x.B.slice(0, f), 3);
  if (!x.me.hand[0] && f === g) x.me.deck.unshift(x.cardAt(x.idOf('퓨리라이드', 'M'), x.srcLv() + 1));
};
// M03017: 기술이 둘인 유닛도 대상
FIX.M03017 = x => {
  const L = x.B.filter(u => hasSk(x, u, '매료공격', '기술간파', '환상통인', '순화공격', '순화능력'));
  for (const u of L) if (x.live(u)) { x.grant([u], '혼란공격'); if (u.gsk?.name === '혼란공격') u.gsk.left = Infinity; }
  for (let i = 0; i < L.length; i++) x.give(x.me, '파이어실드');
};
// M03019: 상태를 지울 때 상태가 준 능력치·코인 변화도 지움
FIX.M03019 = x => {
  const L = x.B.filter(u => u.st?.length);
  if (L.length) for (const u of L) { u.st = []; }
  else x.give(x.me, '수정구의힘');
};
// M03022: 마법 '레벨'은 필드 위 현재 레벨
FIX.M03022 = x => { const m = x.magics(x.foe)[0]; if (!m) return x.give(x.me, '킬러나이프'); const lv = m.lv; if (lv > 1) x.hp(x.B.slice(0, lv - 1), lv + 1); };
// M03046·M03048: 기술이 둘인 유닛도 보유로 셈
FIX.M03046 = x => { const a = x.A.filter(u => hasSk(x, u, '돌진공격')), b = x.A.filter(u => hasSk(x, u, '실드어택')), L = x.B.slice(0, new Set([...a, ...b]).size + 1); if (a.length && b.length) x.dmg(L, 4, ['dp', 'hp']); else x.phys(L, 4); };
FIX.M03048 = x => {
  const n = x.A.filter(u => hasSk(x, u, '매료공격')).length; if (!n) return; const L = x.B.slice(0, n);
  for (const u of L) if (x.live(u)) for (const k of K3) { u.mods = u.mods.filter(m => !(m.s === 'sym:' + k && ['★', '▲'].includes(m.sym))); u.mods.push({ s: 'symrm:' + k, syms: ['★', '▲'], until: 'turn' }); }
  x.set(L, { ap: 0 }); x.add(L.filter(x.live), { hp: -3 });
};
// M03073: 지형의 '생성' 유소울은 바뀐 생성량(prodOv)까지 반영
FIX.M03073 = x => { if (x.me.back.some(L => Object.values(x.prod(L).a || {}).some(n => n > 0))) return; const m = x.magics(x.foe)[0]; if (!m) return; const c = m.card.costOv || x.card(m.card).cost; const n = Object.values(c?.a || {}).reduce((p, q) => p + q, 0); x.kill([m]); if (n) x.me.nextSoul.t -= n; };
// M03100: 기술이 둘인 유닛도 치명공격 보유
FIX.M03100 = x => { const a = x.A[0]; if (!a) return; x.grant([a], '치명공격'); if (a.gsk?.name === '치명공격') a.gsk.left = Infinity;
  const L = x.A.filter(u => hasSk(x, u, '치명공격')); x.addT(L, { ap: 3 }, 'permanent');
  const f = d => ['치명독분사', '스네이크폴링'].includes(d.n), idx = () => x.me.grave.map((c, i) => [c, i]).filter(([c]) => c !== x.src && f(x.card(c))).map(([, i]) => i);
  const I = idx(); if (I.length >= 2) { for (const i of I.slice(-2).reverse()) x.me.grave.splice(i, 1); x.addT(L, { hp: 3 }, 'permanent'); } };
// M03119: 레아가 있으면 하이퍼버스터(하이퍼캐논이 만드는 전용 유닛) 소환 — 미구현이었음
FIX.M03119 = x => { for (const u of [...x.B]) x.hp([u], u.slot + 1);
  if (x.hand(x.me).some(d => d.n === '레아') || x.me.field.some(u => u?.kind === 'U' && x.d(u).n === '레아')) { x.make('하이퍼캐논', 'last', 1); return; }
  const c = x.me.grave.find(c => x.card(c).n === '레아'); if (c && x.summonAt(c.id, 'last')) x.me.grave.splice(x.me.grave.indexOf(c), 1); };
// M03162: '발동후' 비상 생성은 나이트 유닛이 없어도 실행
FIX.M03162 = x => { const L = x.A.filter(u => x.d(u).aff === '나이트'); if (L.length) { for (const u of L.slice(0, 2)) if (u.coin.ap && u.coin.ap.op !== '-') u.coin = { ...u.coin, ap: { ...u.coin.ap, per: u.coin.ap.per + 1 } }; x.toBack([]); }
  if (!x.me.grave.some(c => c !== x.src && x.card(c).n === '비상')) { const id = x.idOf('비상', 'M'); if (id) for (let i = 0; i < 2; i++) x.me.grave.push({ id, k: x.S.uid++, made: true }); } };
// M03200·M03201: 기술이 둘인 유닛(카드·핸드)도 흡혈/매료 보유
const handSk = (x, c, n) => String(c.gsk?.name || x.card(c).sk || '').split(/[\/,·]/).map(s => s.trim()).includes(n);
FIX.M03200 = x => { const H = x.me.hand.filter(c => c && x.card(c).t === 'U'), A = x.A;
  if (A.length && A.every(u => hasSk(x, u, '흡혈공격')) && H.every(c => handSk(x, c, '흡혈공격'))) { x.add(A, { ap: 2, hp: 2 }); for (const c of H) c.hm = [...(c.hm || []), { s: 'ap', d: 1, perm: false }, { s: 'hp', d: 1, perm: false }]; x.pool(x.B, A.length * 4 + H.length * 2); }
  const c = x.me.hand.find(c => c && x.card(c).n === '흡혈박쥐동굴'); if (c) { const lv = c.lvOv ?? x.card(c).lv; if (lv > 2) { const t = x.cardAt(c.id, lv - 1); Object.assign(c, { lvOv: t.lvOv, lvPerm: true, costOv: t.costOv }); } } };
FIX.M03201 = x => { const H = x.me.hand.filter(c => c && x.card(c).t === 'U'); if (!H.length || !x.A.length || !H.every(c => handSk(x, c, '매료공격')) || !x.A.every(u => hasSk(x, u, '매료공격'))) return;
  let lv = 0; for (const u of x.B.slice(0, x.A.length)) { if (!x.live(u)) continue; const G = x.me.field, i = G.findLastIndex(Boolean) + 1; if (i >= G.length) break; x.foe.field[u.slot] = null; G[i] = u; u.slot = i; u.owner = x.me.i; u.acted = true; lv += u.lv; }
  if (lv >= 5 && x.me.back.length) x.land(x.me); };
// M03215: '상향·고정' 기호만 제거(▼까지 지우던 것)
FIX.M03215 = x => {
  const g = d => d.race === '골렘', hu = P => P.hand.filter(c => c && x.card(c).t === 'U'), H = hu(x.me).filter(c => g(x.card(c))), F = x.A.filter(u => g(x.d(u))); if (!H.length && !F.length) return;
  for (const c of H) c.hm = [...(c.hm || []), { s: 'dp', d: -1, perm: true }]; x.add(F, { dp: -1 }); let n = H.length + F.length;
  const syms = ['★', '▲'];
  for (const u of x.B) { if (n <= 0) break; u.mods = u.mods.filter(m => !(K3.some(k => m.s === 'sym:' + k) && syms.includes(m.sym))); for (const k of K3) u.mods.push({ s: 'symrm:' + k, syms, until: 'perm' }); x.grant([u], '일반공격'); n--; }
  for (const c of hu(x.foe)) { if (n <= 0) break; const st = String(x.card(c).st).split('/'); c.hsym = Object.fromEntries(K3.map((k, i) => [k, (c.hsym?.[k] ?? st[i]?.trim()[0]) === '▼' ? '▼' : ''])); c.gsk = { name: '일반공격', rows: [], atk: true, left: Infinity, src: null }; n--; }
};
// M03217·M03218: 마법 '레벨'은 필드 위 현재 레벨
FIX.M03217 = x => { const m = x.magics(x.foe).find(u => u.lv <= 3); if (!m) return x.give(x.me, '해골던지기'); const lv = m.lv; x.kill([m]); for (const u of x.B.filter(u => u.lv % 2 !== lv % 2)) x.dmg([u], lv + 1, ['dp', 'hp']); };
FIX.M03218 = x => { const m = x.magics(x.foe).find(u => u.lv <= 3); if (!m) return x.give(x.me, '파이어볼'); const lv = m.lv; x.kill([m]); x.hp(x.B.slice(0, 2), lv); };
// M03260: "아군 핸드 마법 1"은 핸드의 첫 마법(1번 칸 카드가 아니라)
FIX.M03260 = x => { const n = Math.min(2, x.B.filter(u => u.st?.some(s => s.name.endsWith('빙결'))).length), h = x.me.hand.find(c => c && x.card(c).t === 'M'), plus = h && ['스노우더스트', '아이스프레셔'].includes(x.card(h).n);
  for (let i = 0; i < n; i++) { const old = new Set(x.me.field); if (!x.make('윈드메이커', 'next', 1)) continue; const u = x.me.field.find(o => o && !old.has(o)); if (!u) continue; u.lv = 2; u.soulOv = { a: { 물: 2 }, t: 2 }; if (plus) x.equip(u, x.idOf('아쿠아마린', 'I')); } };
// M03287: "핸드 카드 1" 판정과 교체 대상을 같은 카드로
FIX.M03287 = x => { const h = x.me.hand.find(Boolean), hn = h && x.card(h).n, name = hn === '헬크로스' ? '불꽃의자매' : hn === '드래곤브레스' ? '프라티누스' : '더블파이어';
  if (h) x.setHand(x.me, x.me.hand.indexOf(h), { id: x.idOf(name), k: x.S.uid++, made: true }); x.make('더블파이어', 'next', 1); };
// M03293: 기술이 둘인 유닛도 대상
FIX.M03293 = x => { const L = x.B.filter(u => hasSk(x, u, '매료공격', '기술간파', '환상봉인', '환상제어', '순환공격', '석화공격')); if (!L.length) return; x.status(L, '중급망각', 2); const n = Math.ceil(L.length / 2); x.add(L, { ap: -n, dp: -n, hp: -n }); };
// M03295: 불 순속성이 아니면 발동 안 함, '실패'는 지형을 하나도 못 부순 경우
FIX.M03295 = x => { if (!x.pureSoul('불')) return; const n = Math.min(2, Math.floor(x.foe.lp / 3), x.foe.back.length); if (n <= 0) return x.give(x.me, '용암동굴입구'); for (let i = 0; i < n; i++) x.land(x.foe); };
// M03311: 기술이 둘인 유닛의 자폭공격도 인정
FIX.M03311 = x => { const g = x.A.filter(u => x.d(u).race === '고블린'); if (!g.length) return; const bombs = x.B.filter(u => u.item && x.card(u.item).n === '술통폭탄'); let n = 1, t = 2;
  if (bombs.length) { const c = x.foe.hand.find(Boolean); if (c) { x.foe.hand[x.foe.hand.indexOf(c)] = null; x.foe.grave.push(c); } n++; if (bombs.some(u => hasSk(x, u, '자폭공격'))) t++; } x.status(g.slice(0, n), '광폭화', t); };
// M03314: "이동시키고 아군 필드 유닛 1,2" → 이동한 뒤의 필드 기준
FIX.M03314 = x => { const n = new Set([...x.A.map(u => x.d(u)), ...x.me.hand.filter(Boolean).map(c => x.card(c))].filter(d => d.t === 'U' && d.aff === '칭고르').map(d => d.race)).size;
  const c = x.me.hand.find(c => c && x.card(c).t === 'U' && x.card(c).aff === '칭고르'); if (c) putLast(x, c);
  if (n) stN(x, x.me.field.filter(u => u && u.kind === 'U'), 2, '클랜', n); };
// M03371: 기술이 둘인 유닛도 '이미 저주공격'
FIX.M03371 = x => { const already = x.A.filter(u => hasSk(x, u, '저주공격')), g = x.skillEntry('저주공격'), all = [...x.A, ...x.B];
  for (const u of all) if (x.live(u)) { x.grant([u], '저주공격'); if (u.gsk?.name === '저주공격') u.gsk.left = Infinity; if (u.sealed === 'perm') u.sealed = false; }
  if (g) for (const P of [x.me, x.foe]) for (const c of P.hand) if (c && x.card(c).t === 'U') { if (P === x.me && String(x.card(c).sk || '').split('/').includes('저주공격')) c.hm = [...(c.hm || []), { s: 'ap', d: 2 }, { s: 'hp', d: 2 }]; c.gsk = { ...g }; } x.add(already, { ap: 2, hp: 2 }); };
// M03372: "다음 유닛"은 마법 뒤 칸의 행동 가능 유닛
FIX.M03372 = x => { const n = x.me.grave.filter(c => c !== x.src && x.card(c).n === '헬크로스').length; if (n) { const d = Math.min(5, n + 2), T = x.B.slice(0, n); x.phys(T, d); x.add(T, { dp: -1 }); }
  { const F = x.me.field, i = F.findIndex(m => m?.kind === 'M' && m.card !== x.src && m.card.id === 'M03372'); if (i >= 0) F[i] = null; }   // '헬크로스N'(신규 = 이 카드)이 필드에 또 있으면 1장 삭제, 소각장에도 안 감(12-25 사용자 해석)
  if ((x.me.soul.a.불 || 0) <= 2) { if (x.me.hand[0]) x.setHand(x.me, 0, { id: 'M01599', k: x.S.uid++, made: true }); }   /* 핸드 첫 칸이 비어 있으면 안 생김(원작 0x6db8b0) */   // 설명 '추가로 소환되는 헬크로스는 기존의 헬크로스'
  else { const at = x.S.log.findLast(e => e.e === 'magic' && e.p === x.me.i)?.slot ?? -1, a = x.me.field.find(u => u && u.kind === 'U' && u.slot > at && !u.acted && !x.stun(u)); if (a) x.morphTo(a, 'M01599'); } };
// M03432: 소환된 리빙소드의 '자폭공격'은 그 유닛의 성질(그 턴만 붙던 것)
FIX.M03432 = x => { if (!x.A.some(u => x.d(u).aff === '위자드')) return; const old = new Set(x.me.field); x.make('리빙소드', 'next', x.handEmpty(x.foe)); for (const u of x.me.field) if (u && !old.has(u)) { x.grant([u], '자폭공격'); if (u.gsk) u.gsk.left = Infinity; u.affOv = '위자드'; u.atOv = '불'; } };
// M03436: 기술이 둘인 유닛도 치명공격 보유로 판정
FIX.M03436 = x => { if (x.magics(x.me).length) return; const F = () => x.me.field.filter(u => u && u.kind === 'U'); const old = new Set(x.me.field); x.make('정글보아뱀', 'last', 1); const L = F(); if (L.length && L.every(u => hasSk(x, u, '치명공격'))) x.addT(L, { ap: 2, hp: 1 }, 'permanent'); };
// M03438: "발동전" 소각장 3장 — 발동 중인 자신은 세지 않음
FIX.M03438 = x => { const re = x.me.grave.filter(c => c !== x.src && x.card(c).n === '소울플레이팅').length; if (re >= 3) x.give(x.me, '리빙하트');
  const lv = c => c.lvOv ?? x.card(c).lv ?? 0, id = x.idOf('리빙소드', 'U');
  for (const c of x.me.hand.filter(c => c && x.card(c).t === 'I')) { const n = x.nlen(x.card(c)), heart = x.card(c).n === '리빙하트', h = x.cardAt(id, lv(c));
    const u = { id, k: x.S.uid++, made: true, lvOv: h.lvOv ?? lv(c), lvPerm: true, costOv: c.costOv || x.card(c).cost }, k = u.costOv; x.setHandUp(u, Math.max(0, k.t - Object.values(k.a || {}).reduce((p, q) => p + q, 0)));   // 소환 소울은 아이템 것 그대로, 공·체는 이름 수(원작)
    u.hset = { ap: n + (heart ? 2 : 0), hp: n + (heart ? 2 : 0), ...(heart && { dp: 1 }) }; x.me.hand[x.me.hand.indexOf(c)] = u; } };
// M03440: "파괴 후" — 파괴에 실패하면(★ 등) 장착하지 않음
FIX.M03440 = x => { if (!x.A.length || ![...x.me.hand.filter(Boolean).map(c => x.card(c)), ...x.A.map(x.d)].every(d => ['브로커', '콜렉터'].includes(d.aff))) return;
  const t = x.B.slice().sort((p, q) => x.st(q, 'hp') - x.st(p, 'hp'))[0]; if (!t) return; const n = x.up(t); x.kill([t]); if (x.live(t)) return;
  const id = x.idOf('일만sp', 'I') || x.idOf('일만SP', 'I'); for (const u of x.A.filter(u => !u.item && x.live(u)).slice(0, n)) x.equip(u, id); };
// M03476: 소멸된 유닛이 HP 증가 대상으로 뽑히던 것
FIX.M03476 = x => { const pick = L => L.filter(u => u.lv === 2 || u.lv === 3).slice(0, 2); const L = [...pick(x.A), ...pick(x.B)]; x.vanish(L); const n = Math.floor(L.filter(u => !x.live(u)).length / 2); if (n) x.add(x.A.filter(u => x.live(u) && x.d(u).at === '숲').slice(0, 1), { hp: n }); };
// M03483: 치명공격 유닛 수 — 기술이 둘인 유닛·부여받은 필드 유닛 포함
FIX.M03483 = x => { const a = x.A.find(u => x.d(u).at === '숲'); if (!a) return; const n = Math.min(2, Math.ceil(x.st(a, 'hp') / 2));
  const m = x.hand(x.me).filter(d => d.t === 'U' && String(d.sk || '').split(/[\/,·]/).includes('치명공격')).length + x.A.filter(u => hasSk(x, u, '치명공격')).length, L = [];
  for (let i = 0; i < n; i++) { const old = new Set(x.me.field); x.make('킬러비', 'last', 1); const u = x.me.field.find(o => o && !old.has(o)); if (u) L.push(u); }
  for (const u of L.slice().reverse().slice(0, m)) x.equip(u, x.idOf('거목의뿌리', 'I')); };
// M03496: 화염/광분공격 유닛 수 — 기술이 둘인 유닛 포함
FIX.M03496 = x => { const f = x.A.filter(u => hasSk(x, u, '화염공격')).length, g = x.A.filter(u => hasSk(x, u, '광분공격')).length;
  for (const [n, sk, spec] of [[f, '화염공격', { ap: 3 }], [g, '광분공격', { hp: 1 }]]) for (let i = 0; i < n; i++) { const old = new Set(x.me.field); x.make('파이어래빗', 'next', 1); const u = x.me.field.find(o => o && !old.has(o)); if (!u) break; x.grant([u], sk); if (u.gsk) u.gsk.left = Infinity; x.addT([u], spec, 'permanent'); } };
// M03497: 흡혈공격 판정 — 기술이 둘인 유닛 포함
FIX.M03497 = x => { if (!x.A.length || !x.A.every(u => hasSk(x, u, '흡혈공격'))) return; const c = x.foe.hand.find(c => c && x.card(c).t === 'U' && !c.gear);   // gear = 핸드에서 아이템을 장착한 유닛(대상 아님)
  if (c) { const old = new Set(x.me.field); x.make(x.card(c).n, 'last', 1, false, x.me.i, c.id); const u = x.me.field.find(o => o && !old.has(o)); if (!u) return;
    u.card = c; u.lv = c.lvOv ?? x.card(c).lv ?? 0; if (c.lvOv != null && !c.lvPerm) u.lvBack = x.card(c).lv || 0; for (const m of c.hm || []) u.mods.push({ s: m.s, ...(m.set != null ? { set: m.set } : { d: m.d }), until: m.perm ? 'perm' : 'turn', src: 'hand' }); if (c.gsk) u.gsk = { ...c.gsk };
    x.foe.hand[x.foe.hand.indexOf(c)] = null; x.equip(u, x.idOf('블러드로즈', 'I')); } else if (!x.A[0].item) x.equip(x.A[0], x.idOf('피흘리는방패', 'I')); };
// M03514: "~레벨 이하인 적 필드 유닛 1" — 맨 앞이 아니라 조건에 맞는 첫 유닛
FIX.M03514 = x => { const n = x.me.back.filter(l => x.card(l).n === '숲의경계').length + 1, t = x.B.find(u => u.lv <= n); if (!t) return; const d = Math.max(0, ...x.B.map(u => x.st(u, 'hp'))), lv = t.lv; x.dmg([t], d, ['dp', 'hp']); if (d > 0 && lv <= 3) { x.me.nextSoul.a.숲 = (x.me.nextSoul.a.숲 || 0) + 4; x.me.nextSoul.t += 5; } };
// M03560: 에카마엘 '유닛' 수(핸드의 에카마엘 마법·지형까지 세던 것)
FIX.M03560 = x => { const eka = u => x.d(u).race === '에카마엘'; const n = x.hand(x.me).filter(d => d.t === 'U' && d.race === '에카마엘').length + x.A.filter(eka).length; if (!n) return; x.hp(x.B.slice(0, 1), n); x.add(x.A.filter(eka).slice(0, 1), { ap: n }); };
// M03564: DP 감소는 영구(HP 나누기는 그 턴)
FIX.M03564 = x => { const L = x.B.slice(0, x.A.filter(u => x.d(u).race === '에카마엘').length + 1); for (const e of L) { const d = x.st(e, 'dp'); if (d > 0) { x.addT([e], { dp: -d }, 'permanent'); x.addT([e], { hp: Math.ceil(x.st(e, 'hp') / d) - x.st(e, 'hp') }, 'n_turns:1'); } } };
// M03566: 핸드 '교체'는 원래 카드를 소각장에 보내지 않음
FIX.M03566 = x => { for (const i of [0, 1]) if (x.me.hand[i]) { const c = { id: x.idOf('하운트로드', 'U'), k: x.S.uid++, made: true, gear: x.idOf('오닉스', 'I') }; x.setHand(x.me, i, c); }
  if (![...x.me.hand.filter(Boolean), ...x.me.grave].some(c => x.card(c).n === '친구만들기')) return; const lv = c => c.lvOv ?? x.card(c).lv ?? 0;
  const c = x.foe.hand.filter(c => c && x.card(c).t === 'U').sort((p, q) => lv(p) - lv(q))[0]; if (!c) return; const o = x.summonAt(c.id, 'last'); if (!o) return; x.foe.hand[x.foe.hand.indexOf(c)] = null; o.card = c; o.raceOv = '아티팩트'; o.acted = true; };
// M03613: 영구 표시가 없는 광분공격 부여는 그 턴만(확정 규칙)
FIX.M03613 = x => { const n = x.hand(x.me).filter(d => d.t === 'U' && d.aff === '칭고르').length + x.A.filter(u => x.d(u).aff === '칭고르').length, L = x.A.filter(u => x.d(u).aff === '칭고르'); if (n) x.add(L, { hp: n }); x.grant(L, '광분공격');
  if (x.me.hand[0]) x.setHand(x.me, 0, { id: x.idOf('용병단진격', 'M'), k: x.S.uid++, made: true }); };
// M03667: 페이트 보유 판정 — 기술이 둘인 유닛 포함
FIX.M03667 = x => { const mar = d => d.t === 'U' && d.aff === '마르힐라';
  if (x.me.hand.some(c => !c)) for (let i = x.me.grave.length - 1; i >= 0; i--) { const c = x.me.grave[i], d = x.card(c); if (c !== x.src && mar(d) && String(d.sk || '').split(/[\/,·]/).includes('페이트')) { if (x.addHand(x.me, c)) x.me.grave.splice(i, 1); break; } }
  const n = x.hand(x.me).filter(mar).length + x.A.filter(u => mar(x.d(u))).length + 1; if (x.B[0]) x.add([x.B[0]], { ap: -n, hp: -n }); };
// M03677: 영구 표시 없는 광분공격 부여는 그 턴만
FIX.M03677 = x => { const sk = d => d.t === 'U' && /화염공격|광분공격/.test(d.sk || ''), h = x.me.hand.find(c => c && sk(x.card(c))); if (!h) return; const d = x.card(h), lv = h.lvOv ?? d.lv; x.me.hand[x.me.hand.indexOf(h)] = null; x.me.grave.push(h);
  if (d.sk.includes('화염공격')) { x.make('퓨리라이드', 'next', 1); x.make('퓨리라이드', 'next', 1); } else { x.add(x.A, { hp: lv }); x.grant(x.A, '광분공격'); } };
// M03454: '야수 종족'이라는 종족은 데이터에 없어 발동 불가였음 → 야수 능력(x.eq) 유닛
FIX.M03454 = x => { const n = x.me && x.foe.hand.filter(Boolean).length, no = ['공체력화', '공방어화', '물구나무'], lv = c => c.lvOv ?? x.card(c).lv ?? 0;
  const c = x.me.hand.find(c => c && x.card(c).t === 'U' && (x.card(c).eq || []).includes('야수') && lv(c) <= n && x.card(c).dp < 50 && !no.some(s => (x.card(c).sk || '').includes(s))); if (!c) return; c.hsym = { ...c.hsym, ap: '▲' };
  const i = x.me.hand.indexOf(c), o = x.summonAt(c.id, 'next'); if (!o) return; x.me.hand[i] = null; o.card = c; o.sym = { ...o.sym, ap: '▲' }; const v = Math.ceil(x.st(o, 'ap') / 2); x.add(x.B.slice(0, 1), { ap: -v, hp: -v }); };
// M03731: 소속 오타 '놈트' → 데이터의 '농트'(아무것도 안 되던 것)
FIX.M03731 = x => { const P = [...x.hand(x.me).filter(d => d.t === 'U'), ...x.A.map(x.d)]; if (!mostOf(P, d => d.aff === '농트')) return; const id = x.idOf('성직자암살', 'M');
  for (const S of [x.me, x.foe]) { const c = S.hand.find(Boolean); if (c) S.grave.push(c), S.hand[S.hand.indexOf(c)] = { id, k: x.S.uid++, made: true, costOv: { a: {}, t: x.S.cards[id].cost.t } }; }
  const n = [...x.me.grave, ...x.foe.grave].filter(c => DISPEL_W.has(c.id)).length; if (n) x.add(x.A.filter(u => x.d(u).aff === '농트'), { ap: n }); };
// M03737: 기술 2개 유닛의 치명공격 판정 / 영구 표시 없는 필드 부여는 그 턴만(핸드 카드 부여는 유지)
FIX.M03737 = x => { const n = x.A.filter(u => hasSk(x, u, '치명공격')).length; const T = x.B.slice(0, Math.max(1, n)); x.grant(T, '치명공격');
  const H = x.foe.hand.filter(c => c && x.card(c).t === 'U').slice(0, Math.max(1, n)), g = H.length ? x.skillEntry('치명공격') : null; if (g) for (const c of H) c.gsk = { ...g };
  const has = s => String(s || '').split(/[\/,·]/).includes('치명공격');
  const k = x.A.filter(u => hasSk(x, u, '치명공격')).length + x.me.hand.filter(c => c && x.card(c).t === 'U' && has(c.gsk?.name || x.card(c).sk)).length; if (k) x.add(x.A, { ap: k, hp: k }); };
// M03742: 흡혈공격 유닛 수 — 기술이 둘인 유닛 포함
FIX.M03742 = x => { const W = x.A.filter(u => x.d(u).race === '웜'); for (const u of W) { x.grant([u], '흡혈공격'); if (u.gsk) u.gsk.left = Infinity; } x.add(W, { ap: 2 });
  const has = s => String(s || '').split(/[\/,·]/).includes('흡혈공격'); const n = x.A.filter(u => hasSk(x, u, '흡혈공격') || x.d(u).race === '웜').length + x.me.hand.filter(c => c && x.card(c).t === 'U' && (has(c.gsk?.name || x.card(c).sk) || x.card(c).race === '웜')).length; x.set(x.B.slice(0, n), { ap: 2 }); };
// M03747: 페이트 유닛 수 — 기술이 둘인 유닛 포함
FIX.M03747 = x => { const has = s => String(s || '').split(/[\/,·]/).includes('페이트'), f = () => x.A.filter(u => hasSk(x, u, '페이트')).length;
  const n = f() + x.me.hand.filter(c => c && x.card(c).t === 'U' && has(c.gsk?.name || x.card(c).sk)).length + x.me.grave.filter(c => c !== x.src && x.card(c).t === 'U' && has(x.card(c).sk)).length;
  if (x.A[0] && n) x.add([x.A[0]], { ap: n, hp: n }); x.set(x.B.slice(0, f()), { ap: u => x.part(u, 'ap', 2, Math.floor), hp: u => Math.floor(x.st(u, 'hp') / 2) }); };
// M03758: 소속 오타 '비술로' → 데이터의 '비슐로'(아무것도 안 되던 것)
FIX.M03758 = x => { const P = [...x.hand(x.me).filter(d => d.t === 'U'), ...x.A.map(x.d)]; if (!mostOf(P, d => d.aff === '비슐로')) return; let k = 0;
  if (x.foe.back.some(l => x.card(l).n === '용암폭포')) { x.dropLands(x.foe, l => x.card(l).n === '용암폭포', 1); k++; }
  for (let i = x.me.grave.length - 1; i >= 0; i--) if (x.me.grave[i] !== x.src && x.card(x.me.grave[i]).n === '미노망치병') { x.me.grave.splice(i, 1); k++; break; }
  for (const t of x.foe.field.filter(Boolean).slice(0, k)) if (t.kind === 'U') x.vanish([t]); else x.kill([t]); };
// M03791: 영구 표시 없는 자폭공격 부여는 그 턴만
FIX.M03791 = x => { const n = 2 * x.A.filter(u => x.d(u).race === '고블린').length, L = x.B.slice(0, n); x.set(L, { ap: u => x.part(u, 'ap', 2, Math.ceil), hp: u => Math.ceil(x.st(u, 'hp') / 2) }); x.grant(L.filter(x.live), '자폭공격'); };
// M03812: 영구 표시 없는 타임어택 부여는 그 턴만(코인 =C1 변경은 질문)
FIX.M03812 = x => { const bl = d => d.aff === '블라토브'; if (x.turn % 10 <= 4) { const n = x.A.filter(u => bl(x.d(u))).length + x.me.hand.filter(c => c && x.card(c).t === 'U' && bl(x.card(c))).length, L = x.B.slice(0, n); x.grant(L, '타임어택'); x.coinTurn(L, (o, k) => (k === 'ap' && o ? { op: '=', per: 1, n: 1 } : undefined)); }   // 그 턴만, 공격코인이 있는 유닛만(원작 0x5e8935)
  else { const n = Math.min(9, x.me.grave.filter(c => c !== x.src && ['M', 'E'].includes(x.card(c).t)).length); if (n) x.pool(x.B, n, ['hp']); } };
// M03825: 씨앗 생성은 설명 속 다른 카드(자금부족)의 효과 — 이 카드 글에는 없음
FIX.M03825 = x => { const n = Math.min(4, x.foe.field.filter(u => u?.kind === 'U').length + x.foe.hand.filter(c => c && x.card(c).t === 'U').length), T = x.A.filter(u => x.d(u).at === '숲').slice(0, 3); if (!n || !T.length) return;
  x.add(T, { ap: n, hp: n }); x.symbol(T, 'ap=▲;dp=▲'); const lv = c => c.lvOv ?? x.card(c).lv ?? 0; const c = x.me.hand.filter(c => c && x.card(c).t === 'U' && x.card(c).at === '숲').sort((p, q) => lv(p) - lv(q))[0];
  if (c) { c.hm = [...(c.hm || []), { s: 'dp', d: T.length, perm: true }]; if ((x.card(c).up || 0) + (c.hup || 0) > 0) c.hup = (c.hup || 0) - 1; } };
// M03827: 씨앗 생성은 다음 단계 카드(과격한지도)의 효과 — 이 카드 글에는 없음
FIX.M03827 = x => { const a = x.A.filter(u => x.d(u).at === '대지').sort((p, q) => p.lv - q.lv)[0], b = x.B.slice().sort((p, q) => q.lv - p.lv)[0]; if (!a || !b) return;
  const A = Object.fromEntries(K3.map(k => [k, x.raw(a, k)])), B = Object.fromEntries(K3.map(k => [k, x.raw(b, k)])), sa = x.skill(a), sb = x.skill(b), n = a.lv + b.lv; x.set([a], B); x.set([b], A); { const ka = skOf(a), kb = skOf(b); putSk(a, kb); putSk(b, ka); } const o = x.B.find(u => u !== b); if (o) x.pool([o], n, 'AP→DP→HP'); };
// M03834: 영구 표시 없는 능력치·기술 교체는 그 턴만
FIX.M03834 = x => { const low = L => L.slice().sort((p, q) => p.lv - q.lv)[0], a = low(x.A.filter(u => x.d(u).at === '대지')), e = low(x.B); if (!a || !e) return; const va = K3.map(k => x.raw(a, k)), ve = K3.map(k => x.raw(e, k)), sa = x.skill(a), se = x.skill(e);
  x.add([a], Object.fromEntries(K3.map((k, i) => [k, ve[i] - va[i]]))); x.add([e], Object.fromEntries(K3.map((k, i) => [k, va[i] - ve[i]]))); { const ka = skOf(a), ke = skOf(e); putSk(a, ke); putSk(e, ka); }
  x.add(x.B.slice(0, 1), { dp: -(a.lv + e.lv) }); if (!x.me.hand[0]) x.setHand(x.me, 0, { id: x.idOf('씨앗', 'I'), k: x.S.uid++, made: true }); };
// M03844: 영구 표시 없는 일반공격 부여는 그 턴만
FIX.M03844 = x => { const n = x.hand(x.me).filter(d => d.t === 'U' && d.race === '드래곤').length + x.A.filter(u => x.d(u).race === '드래곤').length, L = x.B.slice(0, n), t = L.find(u => x.skill(u) === '일반공격'); if (t) x.kill([t]);
  const rest = L.filter(u => u !== t); x.grant(rest, '일반공격'); for (let i = 0; i < rest.length; i++) x.give(x.me, '드래곤브레스'); };
