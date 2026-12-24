// S3a 점검 수정(마법). custom.js 맨 뒤에 덮어씀: 객체는 적힌 칸(activated·statuses·skills)만 바뀐다. 다른 파일 import 없음
const sum = a => a.reduce((n, v) => n + v, 0);
const hc = Q => Q.hand.filter(Boolean);
const ht = (x, Q, t) => hc(Q).filter(c => x.card(c).t === t);
const lv = (x, c) => c.lvOv ?? x.card(c).lv ?? 0;
const EP4_MAGIC = new Set(["M00001","M00002","M00003","M00004","M00005","M00006","M00007","M00008","M00009","M00010","M00011","M00012","M00013","M00014","M00015","M00016","M00017","M00018","M00019","M00020","M00021","M00022","M00023","M00024","M00025","M00026","M00027","M00028","M00029","M00030","M00031","M00032","M00033","M00034","M00035","M00036","M00037","M00038","M00039","M00040","M00041","M00042","M00043","M00044","M00045","M00046","M00047","M00048","M00049","M00050","M00051","M00052","M00053","M00054","M00055","M00056","M00057","M00058","M00059","M00060","M00061","M00062","M00063","M00064","M00065","M00066","M00067","M00068","M00069","M00071","M00072","M00073","M00074","M00075","M00076","M00077","M00078","M00079","M00080","M00081","M00082","M00083","M00084","M00085","M00086","M00087","M00088","M00089","M00090","M00091","M00092","M00093","M00094","M00095","M00096","M00097","M00098","M00099","M00100","M00101","M00102","M00103","M00104","M00105","M00106","M00107","M00108","M00109","M00110","M00111","M00112","M00113","M00114","M00115","M00116","M00117","M00118","M00119","M00120","M00121","M00122","M00123","M00124","M00125","M00126","M00127","M00128","M00129","M00130","M00131","M00132","M00133","M00134","M00135","M00136","M00137","M00138","M00139","M00140","M00141","M00142","M00143","M00144","M00145","M00146","M00147","M00148","M00149","M00150","M00152","M00153","M00154","M00155","M00156","M00157","M00158","M00159","M00160","M00161","M00162","M00163","M00164","M00165","M00166","M00167","M00168","M00169","M00170","M00171","M00172","M00173","M00174","M00175","M00176","M00177","M00178","M00179","M00180","M00181","M00182","M00183","M00184","M00185","M00186","M00187","M00188","M00189","M00190","M00191","M00192","M00193","M00194","M00195","M00196","M00197","M00198","M00199","M00200","M00201","M00202","M00203","M00204","M00206","M00207","M00208","M00209","M00210","M00211","M00213","M00214","M00215","M00216","M00217","M00218","M00219","M00220","M00221","M00222","M00223","M00224","M00225","M00226","M00227","M00228","M00229","M00230","M00231","M00232","M00233","M00234","M00235","M00238","M00240","M00241","M00242","M00243","M00244","M00245","M00246","M00247","M00248","M00249","M00271","M00272","M00273","M00274","M00275","M00276","M00277","M00278","M00279","M00280","M00281","M00282","M00283","M00284","M00285","M00286","M00287","M00288","M00289","M00290","M00291","M00292","M00293","M00294","M00295","M00296","M00297","M00298","M00299","M00300","M00301","M00302","M00303","M00304","M00305","M00306","M00307","M00308","M00309","M00310","M00311","M00312","M00313","M00314","M00315","M00316","M00317","M00318","M00319","M00320","M00321","M00322","M00323","M00324","M00325","M00326","M00327","M00328","M00329","M00330","M00331","M00332","M00333","M00334","M00335","M00336","M00337","M00338","M00339","M00340","M00341","M00342","M00343","M00344","M00345","M00346","M00347","M00348","M00349","M00350","M00351","M00352","M00353","M00354","M00355","M00356","M00357","M00358","M00359","M00360","M00361","M00362","M01992","M01993","M01994","M01995","M01996","M01997"]);
// 지금 유닛의 소환 소울(마법·상태로 바뀐 구성 포함)
const soulOf = (x, u) => u.soulOv || x.d(u).cost || { a: {}, t: 0 };
const colored = (x, u) => sum(Object.values(soulOf(x, u).a || {}));
// 지금 발동 중인 카드 자신은 소각장에서 세지도 지우지도 않음
const others = x => x.me.grave.filter(c => c !== x.src);
const burnOther = (x, f, n) => { const G = x.me.grave; let k = 0; for (let i = G.length - 1; i >= 0 && k < n; i--) if (G[i] !== x.src && f(x.card(G[i]))) { G.splice(i, 1); k++; } };
const graveTake = (x, names) => { const G = x.me.grave, i = G.findLastIndex(c => c !== x.src && names.includes(x.card(c).n)); if (i < 0) return false; G.splice(i, 1); return true; };
const toGrave = (x, Q, c) => { Q.hand[Q.hand.indexOf(c)] = null; Q.grave.push(c); };
const spawned = (Q, f) => { const was = new Set(Q.field); f(); return Q.field.filter(u => u && u.kind === 'U' && !was.has(u)); };
const P = {};

// 함락: "변경되는 소울은 전부 유소울"(NCS 카드는 그대로)
P.M01750 = x => { const m = x.magics(x.foe)[0]; if (!m) return; const n = x.me.grave.filter(c => x.card(c).t === 'I' && x.card(c).at === '금속').length, d = x.card(m.card), L = d.lv || 0;
  if (L > n * 2 || x.handEmpty(x.foe) <= 0) return; const half = Math.ceil(L / 2), card = x.cardAt(m.card.id, half);
  if (sum(Object.values((m.card.costOv || d.cost)?.a || {})) > 0 && !['무', '없음'].includes(d.at)) Object.assign(card, { lvOv: half, lvPerm: true, costOv: { a: { [d.at]: half }, t: half } });
  x.foe.field[m.slot] = null; x.addHand(x.foe, card);
  for (const u of x.A.filter(u => !u.item).slice(0, L)) { const i = x.me.grave.findIndex(c => x.card(c).t === 'I'); if (i < 0) break; const [c] = x.me.grave.splice(i, 1); x.equip(u, c.id); } };

// 여신의분노: "핸드 마법카드 1"이 EP4 이하여야 함(뒤의 마법을 대신 고르지 않음). 소각 = 소각장
P.M02372 = x => { const c = ht(x, x.me, 'M')[0]; if (!c || !EP4_MAGIC.has(c.id)) return; const at = x.card(c).at, n = Math.ceil(lv(x, c) / 2), slot = x.me.hand.indexOf(c);
  toGrave(x, x.me, c); let k = 0; for (let i = 0; i < x.me.hand.length && k < 2; i++) if (i !== slot && !x.me.hand[i]) { x.setHand(x.me, i, { id: c.id, k: x.S.uid++, made: true, lvOv: n, lvPerm: true, costOv: { a: { [at]: n }, t: n } }); k++; } };

// 급속성장: 소각한 숲 지형은 소각장으로
const prodOf = (x, L) => L.prodOv || x.card(L).prod || { a: {}, t: 0 };
P.M02172 = x => { const c = ht(x, x.me, 'L').find(c => x.card(c).at === '숲'); if (c) { c.id = x.idOf('고대의정글', 'L'); c.made = true; delete c.lpOv; delete c.prodOv; }
  const L = x.me.back.find(L => prodOf(x, L).t - sum(Object.values(prodOf(x, L).a)) >= 1); if (!L) return; let n = 1;
  if (x.mu(x.me) >= 1) { const d = ht(x, x.me, 'L').find(d => d !== c && x.card(d).at === '숲' && (d.lpOv ?? x.card(d).lp ?? 0) < 3); if (d) { toGrave(x, x.me, d); n++; } }
  const p = prodOf(x, L); L.prodOv = { a: { ...p.a }, t: p.t + n }; };

// 용의분노: 메가브레스가 소각한 적 핸드 유닛은 적 소각장으로
P.M03428 = { skills: { 메가브레스: { on_kill: x => { const c = ht(x, x.foe, 'U')[0]; if (c) toGrave(x, x.foe, c); } } } };

// 삼고초려: 유지턴 = 대상 유닛 "자신의" 무소울+1
P.M02671 = { activated: x => { for (const u of x.B.filter(u => u.lv >= 3)) { const k = soulOf(x, u); x.status([u], '등용', Math.max(0, k.t - sum(Object.values(k.a || {}))) + 1); } } };

// 어둠의침식·그림자연주: 지금 쓰는 카드 자신은 "소각장의 그림자연주/어둠의침식"이 아님
const gremia = x => x.A.filter(u => x.d(u).aff === '그레미어').length;
const darkCard = ['그림자연주', '어둠의침식'];
const stepHp = (x, n) => { for (const u of x.B) { if (n <= 0) break; const k = Math.min(n, x.st(u, 'hp')); if (k > 0) { x.hp([u], k); n -= k; } } };
P.M03149 = { activated: x => { const n = gremia(x); if (!n) return; x.status(x.B.slice(0, n), '어둠의침식', 3); const bonus = graveTake(x, darkCard) ? 1 : 0; stepHp(x, [...x.A, ...x.B].filter(u => (u.atOv || x.d(u).at) === '암흑').length + bonus); } };
P.M03150 = { activated: x => { let n = gremia(x); if (!n) return; let t = 2; if (graveTake(x, darkCard)) { n++; t++; } x.status(x.B.slice(0, n), '어둠의침식', t); } };

// 속박의결계·꼭두각시술: 소각장 마법을 셀 때 자신 제외
P.M02295 = { activated: x => { const t = x.B[0], isM = d => d.t === 'M'; if (!t || others(x).filter(c => isM(x.card(c))).length < t.lv) return; burnOther(x, isM, t.lv); x.status([t], '속박', 1); } };
P.M03090 = { activated: x => { const n = hc(x.foe).length, fire = d => d.t === 'M' && d.at === '불'; if (!n || others(x).filter(c => fire(x.card(c))).length < n) return; burnOther(x, fire, n);
  const T = x.B.slice(0, Math.ceil(n / 2)), turns = x.A.some(u => x.d(u).race === '아티팩트') ? 1 : 2; for (const u of T) { u.st = []; u.mods = u.mods.filter(m => m.src !== 'st'); } x.status(T, '속박', turns); } };
// 한왕조찬탈: 소각장 장수 비교에서 자신 제외
P.M02659 = { activated: x => { if (others(x).length < x.foe.grave.length) x.status(x.B.slice(-1), '등용', 1); } };

// 화염 해제: "영구"가 없으므로 절반 감소는 다음 턴만
const blaze = { on: x => { const n = Math.ceil((x.state.left + 1) / 2); for (const k of ['ap', 'dp', 'hp']) if (n) x.self.mods.push({ s: k, d: -n, until: 'turn', src: 'st' }); },
  end: x => { const u = x.self; if (x.live(u)) x.add([u], Object.fromEntries(['ap', 'dp', 'hp'].map(k => [k, -Math.floor(x.st(u, k) / 2)]))); } };
P.M03281 = { statuses: { 화염: blaze } };
P.M03816 = { statuses: { 화염: blaze } };

// 마법의그림책: "6레벨 미만인 적 필드 유닛 1" = 조건에 맞는 첫 유닛. AP/HP+2는 영구 표기가 없어 그 턴만
P.M03509 = { activated: x => { const t = x.B.find(u => u.lv < 6); if (!t) return; for (const u of spawned(x.me, () => x.summonAt(t.card.id, 'next'))) { x.add([u], { ap: 2, hp: 2 }); x.grantOwn([u], '그림책', true, Infinity); if (u.gsk?.name === '그림책') u.gsk.both = true; } } };

// 스피릿링크: "파괴"(▲·★ HP는 파괴되지 않음, 파괴 못 하면 재생성 없음)
const LINK = '스피릿링크';
const link = { on_destroy: x => { const o = x.A.find(u => u !== x.self && u.gsk?.name === LINK); if (!o) return; const id = x.self.card.id; x.kill([o]); if (!x.live(o)) x.summonAt(id, 'next'); } };
P.M02746 = { skills: { [LINK]: link } };
P.M02747 = { activated: x => { const o = x.A.find(u => u.gsk?.name === LINK); if (!o) return; x.kill([o]); if (x.live(o)) return;
  const c = ht(x, x.me, 'U').sort((p, q) => lv(x, q) - lv(x, p))[0]; if (!c || !x.me.field.includes(null)) return; x.me.hand[x.me.hand.indexOf(c)] = null; const u = x.summonAt(c.id, 'next', { card: c }); if (u) { u.acted = false; x.handExtras(u, c); } }, skills: { [LINK]: link } };

// 용맹·트랜스폼: "자신의 유소울"은 지금 소울 구성(호쾌한일격의 유소울 +1 포함)
const brave = { on: x => { const n = colored(x, x.self); if (n) for (const s of ['ap', 'hp']) x.self.mods.push({ s, d: n, until: 'turn', src: 'st' }); } };
P.M02402 = { statuses: { 용맹: brave } };
P.M03136 = { statuses: { 용맹: brave } };
P.M02984 = { statuses: { 트랜스폼: { on: x => { const u = x.self, k = soulOf(x, u), c = colored(x, u), m = Math.max(0, k.t - c); u.mods.push({ s: 'ap', d: c + 1, until: 'turn', src: 'st' }); if (m) u.mods.push({ s: 'hp', d: m, until: 'turn', src: 'st' }); } } } };

// 시계탑광장: "추가 부여" — 핸드 유닛의 다른 추가 기술을 지우지 않음
const addSk = (c, name, from) => { c.xsk = [...(c.xsk || []).filter(s => s.name !== name), { name, from }]; };
P.M02949 = { activated: x => { const L = x.A.filter(u => x.skill(u).split('/').includes('타임어택')), c = ht(x, x.me, 'U').find(c => x.card(c).sk === '타임어택'), gap = x.A.filter(u => x.d(u).aff === '블라토브').length >= 2;
  x.addOwn(L, '타임디펜스'); if (c) addSk(c, '타임디펜스', 'M02949');
  if (!gap) return; x.grantOwn(L, '시간차공격', true, Infinity); if (c) c.gsk = { name: '시간차공격', rows: [], atk: true, left: Infinity, src: null, from: 'M02949' }; } };
// 운명의심판: 마찬가지
P.M03674 = { activated: x => { const G = x.me.grave; if (!graveTake(x, ['운명의검출현'])) return;
  const top = f => G.map((c, i) => [c, i]).filter(([c]) => x.card(c).t === 'U' && f(c)).sort((a, b) => lv(x, b[0]) - lv(x, a[0]))[0];
  const a = top(c => c.fate || String(x.card(c).sk || '').includes('페이트') || c.xsk?.some(s => s.name === '페이트'));
  if (a && x.me.field.includes(null)) { G.splice(a[1], 1); const L = spawned(x.me, () => x.summonAt(a[0].id, 'next', { card: a[0] })); for (const u of L) x.handExtras(u, a[0]); }
  const b = top(c => x.card(c).aff === '마르힐라'); if (b) { addSk(b[0], '페이트', 'M03674'); b[0].fate = true; } } };

export default P;
