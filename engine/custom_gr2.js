// GR2: 등급(레어도)을 쓰는 마법·인첸트. x = effects.js customApi 도우미. custom.js가 있는 engine/ 기준 경로
import RARITY from './data/rarity.js';
const M = {};
// 레어도 4(유니크 또는 업그레이드 등이 섞임)의 실제 희귀도 — fmlunatic.com 상세검색(희귀도) 12-23 확인. 여기 없는 4는 업그레이드 취급
const UNIQ4 = new Set(["E00745", "E00746", "E00747", "E00748", "E00749", "E00750", "E00751", "I00363", "I00364", "I00365", "I00366", "I00367", "I00368", "I00369", "M00363", "M00364", "M00365", "M00366", "M00367", "M00368", "M00369", "M00623", "M00624", "M00625", "M00626", "M00627", "M00628", "M00629", "M00948", "M00949", "M00950", "M00951", "M00952", "M00953", "M00954", "M00977", "M00978", "M00979", "M00980", "M00981", "M00982", "M00983", "M03401", "M03402", "M03403", "M03404", "M03405", "M03406", "M03407", "U00339", "U00340", "U00341", "U00342", "U00343", "U00344", "U00390", "U00391", "U00392", "U00393", "U00394", "U00395", "U00396", "U00436", "U00437", "U00438", "U00439", "U00440", "U00441", "U00442", "U00556", "U00557", "U00558", "U00559", "U00560", "U00561", "U00562", "U00942", "U00943", "U00944", "U00945", "U00946", "U00947", "U00948", "U01529", "U01530", "U01531", "U01532", "U01533", "U01674", "U01675", "U02064", "U02065", "U02066", "U02067", "U02068", "U02069", "U02070", "U02787", "U02788", "U02789", "U02790", "U02791", "U02792", "U02793", "U03188", "U03189", "U03190", "U03191", "U03192", "U03193", "U03194", "U03218", "U03219", "U03220", "U03221", "U03222", "U03223", "U03224", "U03515", "U03516", "U03517", "U03518", "U03519", "U03520", "U03521", "U04767", "U04768", "U04769", "U04770", "U04820", "U04821", "U04822", "U05187", "U05188", "U05189", "U05190", "U05191", "U05192", "U05193", "U05194", "U05195", "U05196", "U05197", "U05198", "U05199", "U05200", "U05201", "U05202", "U05203", "U05204", "U05205", "U05206", "U05207", "U05208", "U05209", "U05210", "U05211", "U05212", "U05213", "U05214", "U05601", "U05602", "U05603", "U05604", "U05605", "U05606", "U05607", "U05630", "U05631", "U05632", "U05633", "U05634", "U05635", "U05636", "U05702", "U05898", "U05899", "U05900", "U05901", "U05902", "U05903", "U05904", "U05905", "U05906", "U05907", "U05908", "U05909", "U05910", "U05911", "U06628", "U06629", "U06630", "U06631", "U06632", "U06633", "U06634", "U06635", "U06636", "U06637", "U06638", "U06639", "U06640", "U06641", "U06642", "U06643", "U06644", "U06645", "U06646", "U06647", "U06648", "U06649", "U06650", "U06651", "U06652", "U06653", "U06654", "U06655", "U06656", "U06657", "U06658", "U06659", "U06660", "U06661", "U06662", "U06669"]);
const SPEC4 = new Set(["U04688", "U04689", "U04690", "U04691", "U04692", "U04693", "U04694", "U04695", "U04696", "U04697", "U04698", "U04699", "U04700", "U04701", "U05989", "U05990", "U05991", "U05992", "U05993", "U05994", "U05995"]);
const EVENT4 = new Set(["U06501", "U06502"]);
const EP12 = new Set(["U00001", "U00002", "U00003", "U00004", "U00005", "U00006", "U00007", "U00008", "U00009", "U00010", "U00011", "U00012", "U00013", "U00014", "U00015", "U00016", "U00017", "U00018", "U00019", "U00020", "U00021", "U00022", "U00023", "U00024", "U00025", "U00026", "U00027", "U00028", "U00029", "U00030", "U00031", "U00032", "U00033", "U00034", "U00035", "U00036", "U00037", "U00038", "U00039", "U00040", "U00041", "U00042", "U00043", "U00044", "U00045", "U00046", "U00047", "U00048", "U00049", "U00050", "U00051", "U00052", "U00053", "U00054", "U00055", "U00056", "U00057", "U00058", "U00059", "U00060", "U00061", "U00062", "U00063", "U00064", "U00065", "U00066", "U00067", "U00068", "U00069", "U00070", "U00071", "U00072", "U00073", "U00074", "U00075", "U00076", "U00077", "U00078", "U00079", "U00080", "U00081", "U00082", "U00083", "U00084", "U00085", "U00086", "U00087", "U00088", "U00089", "U00090", "U00091", "U00092", "U00093", "U00094", "U00095", "U00096", "U00097", "U00098", "U00099", "U00100", "U00101", "U00102", "U00103", "U00104", "U00105", "U00106", "U00107", "U00108", "U00109", "U00110", "U00111", "U00112", "U00113", "U00114", "U00115", "U00116", "U00117", "U00118", "U00119", "U00120", "U00121", "U00122", "U00123", "U00124", "U00125", "U00126", "U00127", "U00128", "U00129", "U00130", "U00131", "U00132", "U00133", "U00134", "U00135", "U00136", "U00137", "U00138", "U00139", "U00140", "U00141", "U00142", "U00143", "U00144", "U00145", "U00146", "U00147", "U00148", "U00149", "U00150", "U00151", "U00152", "U00153", "U00154", "U00155", "U00156", "U00157", "U00158", "U00159", "U00160", "U00161", "U00162", "U00163", "U00164", "U00165", "U00166", "U00167", "U00168", "U00169", "U00170", "U00171", "U00172", "U00173", "U00174", "U00175", "U00176", "U00177", "U00178", "U00179", "U00180", "U00181", "U00182", "U00183", "U00184", "U00185", "U00186", "U00187", "U00188", "U00189", "U00190", "U00191", "U00192", "U00193", "U00194", "U00195", "U00196", "U00197", "U00198", "U00199", "U00200", "U00201", "U00202", "U00203", "U00204", "U00205", "U00206", "U00207", "U00208", "U00209", "U00210", "U00211", "U00212", "U00213", "U00214", "U00215", "U00216", "U00217", "U00218", "U00219", "U00220", "U00221", "U00222", "U00223", "U00224", "U00225", "U00226", "U00227", "U00228", "U00229", "U00230", "U00231", "U00232", "U00233", "U00234", "U00235", "U00236", "U00237", "U00238", "U00239", "U00240", "U00241", "U00242", "U00243", "U00244", "U00245", "U00246", "U00247", "U00248", "U00249", "U00250", "U00251", "U00252", "U00253", "U00254", "U00255", "U00256", "U00257", "U00258", "U00259", "U00260", "U00261", "U00268", "U00269", "U00270", "U00272", "U00273", "U00274", "U00275", "U00277", "U00278", "U00279", "U00280", "U00281", "U00282", "U00283", "U00284", "U00285", "U00286", "U00287", "U00288", "U00289", "U00290", "U00291", "U00292", "U00293", "U00294", "U00295", "U00296", "U00297", "U00298", "U00299", "U00300", "U00301", "U00302", "U00303", "U00304", "U00305", "U00306", "U00307", "U00308", "U00309", "U00310", "U00311", "U00312", "U00313", "U00315", "U00316", "U00317", "U00318", "U00319", "U00320", "U00321", "U00322", "U00324", "U00325", "U00326", "U00327", "U00328", "U00329", "U00330", "U00331", "U00332", "U00333", "U00334", "U00335", "U00336", "U00337", "U00338", "U00339", "U00340", "U00341", "U00342", "U00343", "U00344", "U00345", "U00346", "U00347", "U03920", "U03921", "U03922", "U03923", "U03924", "U03925"]);
const UP3 = new Set('01667 01668 01669 01670 01671 01672 01673 01860 01861 01862 01863 01864 01865 01866 02064 02065 02066 02067 02068 02069 02070 02894 02895 02896 02897 02898 02899 02900 03346 03347 03348 03349 03350 03351 03352 03696 03697 03698 03699 03700 03701 03702 04408 04409 04410 04411 04412 04413 04414 04705 05229 05230 05231 05232 05233 05234 05235 05702 05982 05983 05984 05985 05986 05987 05988 05989 05990 05991 05992 05993 05994 05995 06482 06572 06573 06574 06575 06576 06577 06578 06586 06587 06588 06589 06590 06591 06592 06628 06629 06630 06631 06632 06633 06634 06708 06709 06710 06711 06712 06713 06714 07011 07012 07013 07014 07015 07016 07017 07042 07043 07044 07047 07783 07784 07785 07786 07787 07788 07789 07892 07893 07894 07895 07896 07897 07898 08185 08186 08187 08188 08189 08190 08191'.split(' ').map(v => 'U' + v));   // 3차 이상 강화 카드(3~6차, cards_full.csv의 'N차 강화' 글)

// ---------- 등급 ----------
const CODE = { 0: 'common', 1: 'uncommon', 2: 'rare', 3: 'special', 5: 'event', 6: 'free', 8: 'ikazen', 9: 'legend', 21: 'secret', 22: 'epic', 이벤트: 'event' };
export const gradeOf = id => {
  const c = RARITY[id];
  if (c !== '4') return CODE[c] || '';
  return UNIQ4.has(id) ? 'unique' : SPEC4.has(id) ? 'special' : EVENT4.has(id) ? 'event' : 'upgrade';
};
// G(x 카드/유닛, '등급'…). 이카젠은 유니크 범주(카드 글: M01514·M02954)
const G = (c, ...L) => { const g = gradeOf(c?.card?.id ?? c?.id); return L.includes(g) || g === 'ikazen' && L.includes('unique'); };

const sum = L => L.reduce((n, v) => n + v, 0);
const HC = P => P.hand.filter(Boolean);
const cd = (x, c) => x.card(c);
const hu = (x, P) => HC(P).filter(c => cd(x, c).t === 'U');
const lv = (x, c) => c.lvOv ?? cd(x, c).lv ?? 0;
const fld = P => P.field.filter(Boolean);                       // 필드 카드(유닛+마법)
const units = P => P.field.filter(u => u?.kind === 'U');
const newCard = (x, id, o = {}) => ({ id, k: x.S.uid++, made: true, ...o });
const toGraveHand = (P, c) => { const i = P.hand.indexOf(c); if (i < 0) return false; P.hand[i] = null; P.grave.push(c); return true; };
const pick = (x, L) => L[Math.floor(x.S.rng.next() * L.length)];
const rareLand = x => x.me.back.some(L => G(L, 'rare'));
const nextSoul = (P, at, n = 1) => { if (at) P.nextSoul.a[at] = (P.nextSoul.a[at] || 0) + n; P.nextSoul.t += n; };
const equippable = (x, u, id) => { const a = x.d(u).eq || [], b = x.S.cards[id].eq || []; return !a.length || !b.length || a.includes('만능') || b.includes('만능') || b.some(e => a.includes(e)); };
const stunU = (x, u) => { u.acted = true; if (u.kind === 'U') x.status([u], '행동불능', 1); };
// 필드 카드를 side 편 필드 맨 뒤로. 자리가 없으면 false
const moveLast = (x, u, side, stun) => {
  if (!x.live(u)) return false;
  const F = x.S.players[side].field, i = F.findLastIndex(Boolean) + 1;
  if (i >= F.length) return false;
  x.S.players[u.owner].field[u.slot] = null; F[i] = u; u.slot = i; u.owner = side; if (stun) u.acted = true;
  x.toBack([]); return true;
};
// 쓰인 칸 다음의 빈칸에 마법 카드를 놓음
const magicNext = (x, card, acted) => {
  const F = x.me.field, i = F.findIndex((v, j) => !v && j > (x.mslot ?? -1));
  if (i < 0) return false;
  F[i] = { kind: 'M', card, owner: x.me.i, slot: i, lv: card.lvOv ?? (x.S.cards[card.id].lv || 0), acted, placedTurn: x.S.turn };
  return true;
};
const act = f => ({ activated: f });

// ---------- 인첸트 ----------
M.E00329 = { on: x => { const u = x.su; if (u && !G(u, 'uncommon')) x.frontMagic(x.idOf('솔스트라이크', 'M')); } };
M.E00417 = { on: x => { const m = x.side.field[x.slot]; if (!m || m.kind !== 'M' || cd(x, m.card).at !== '불' || G(m, 'unique')) return;
  if ((m.card.lvOv ?? m.lv) < (x.me.soul.a.불 || 0)) x.addHand(x.me, newCard(x, m.card.id)); } };
M.E00435 = { on: x => { const u = x.su; if (!u || x.d(u).at !== '숲' || !G(u, 'free', 'common', 'uncommon')) return;
  const F = x.me.field; let i = F.findIndex((v, j) => !v && j > x.slot); if (i < 0) return;
  const c = x.summonOn(x.me, u.card.id, i); if (c) nextSoul(x.me, null, -Math.floor(c.lv / 2)); } };
M.E00510 = { on: x => { const u = x.su; if (!u || x.d(u).at !== '대지') return;
  const id = pick(x, Object.keys(x.S.cards).filter(k => { const d = x.S.cards[k]; return d.t === 'I' && d.at === '대지' && d.lv === 1 && gradeOf(k) === 'common' && equippable(x, u, k); }));
  if (!id) return; x.equip(u, id); const e = x.B.slice().sort((p, q) => q.lv - p.lv || p.slot - q.slot)[0]; if (e) x.equip(e, id); } };
M.E00582 = { on: x => { const u = x.su; if (!u || !G(u, 'free')) return; const n = x.len(u); x.add([u], { ap: n, hp: Math.max(0, 6 - n) }); } };
M.E00641 = { on: x => { const m = x.side.field[x.slot]; if (!m || m.kind !== 'M' || G(m, 'unique')) return;
  const h = hu(x, x.me).find(c => cd(x, c).at === '불'); if (h) x.setHand(x.me, x.me.hand.indexOf(h), newCard(x, m.card.id)); } };
M.E00701 = { on: x => { const m = x.side.field[x.slot]; if (!m || m.kind !== 'M' || G(m, 'unique', 'legend', 'secret') || !x.handEmpty(x.me)) return;
  if (!x.addHand(x.me, m.card)) return; x.side.field[x.slot] = null; x.me.deck.unshift(newCard(x, m.card.id)); } };

// ---------- 마법 ----------
M.M00568 = act(x => { if (!x.A.length) return; const max = sum(x.A.slice(0, 2).map(u => u.lv));
  const h = hu(x, x.me).find(c => cd(x, c).at === '숲' && lv(x, c) <= max && !G(c, 'unique', 'secret') && !['C', 'B', 'A', 'S'].includes(cd(x, c).rk));
  if (!h) return; const c = { ...structuredClone(h), k: x.S.uid++, made: true }, u = x.summonAt(c.id, 'last', { card: c });
  if (u) x.handExtras(u, c); });

M.M01514 = act(x => { if (!x.pureSoul('불') || !x.A.length) return;
  const top = x.A.slice().sort((p, q) => q.lv - p.lv || p.slot - q.slot)[0];
  let n = top.lv + x.srcLv();
  const fm = x.A.filter(u => x.d(u).n === '파이어마스터');
  if (fm.length) { n += 2; x.addT(fm, { ap: 1, hp: 1 }, 'permanent'); for (const u of fm) u.soulGen = { a: 1, t: 1 }; }   // 유소울1+무소울1 = 속성 구슬 1개(secondBoost 표기)
  if (hu(x, x.me).some(c => cd(x, c).n === '파이어마스터')) n += 1;
  x.pool(x.B, n, 'HP');
  x.kill(x.magics(x.me).filter(m => m.card.id === 'M01514' && m.lv >= 3));
  const d = Math.floor(n / 3), s = x.me.soul, k = Math.min(d, s.a.불 || 0);
  s.a.불 = (s.a.불 || 0) - k; s.t = Math.max(0, s.t - k);
  if (x.live(top)) top.lv = Math.max(0, top.lv - d);
  magicNext(x, x.cardAt('M01514', 2), true); });

M.M01855 = act(x => { const D = u => x.d(u).race === '데몬'; let n = Math.ceil(x.A.filter(D).length / 2);
  if (x.A.length && x.A.every(D) && x.burn(x.me, (d, c) => d.t === 'M' && d.race === '데몬' && G(c, 'special'), 1)) n += 1;
  for (const u of x.B.slice(0, n)) x.morphTo(u, (u.kills || 0) >= 3 ? 'U00018' : 'U02281'); });

M.M02022 = act(x => { const u = x.A[0]; if (!u) return; const g = gradeOf(u.card.id); x.toHand([u]); if (x.live(u)) return;
  const e = x.B.find(v => gradeOf(v.card.id) === g); if (e) moveLast(x, e, x.me.i, true); });

M.M02041 = act(x => { const u = x.A.at(-1); if (!u) return; const g = gradeOf(u.card.id); x.kill([u]); if (x.live(u)) return;
  const e = fld(x.foe).find(v => gradeOf(v.card.id) !== g); if (e) x.kill([e]); });

M.M02184 = act(x => { const c = x.me.hand[0]; if (!c) return; const d = cd(x, c);
  if (d.n === '카오스스크림' || G(c, 'unique') || d.at !== '암흑' || !['U', 'M'].includes(d.t) || lv(x, c) > (x.me.soul.a.암흑 || 0)) return;
  if (d.t === 'M') { if (magicNext(x, c, false)) x.me.hand[0] = null; return; }
  const u = x.summonAt(c.id, 'next', { card: c }); if (u) { x.me.hand[0] = null; x.handExtras(u, c); } });

M.M02371 = act(x => { const ms = x.magics(x.me).filter(m => m.card.id !== 'M02371' || G(m, 'free'));
  if (ms.some(m => !G(m, 'free'))) return; x.kill(ms); const n = ms.filter(m => !x.live(m)).length * 2; x.kill(fld(x.foe).slice(0, n)); });

M.M02375 = act(x => { const B = u => G(u, 'free') ? 2 : G(u, 'common') ? 3 : G(u, 'uncommon') ? 4 : G(u, 'special', 'unique') ? 5 : 0;
  const L = x.A.filter(u => EP12.has(u.card.id)); x.add(L, { ap: B, hp: B }); });

M.M02418 = act(x => {
  const G = (u, ...L) => { const id = u.card.id; let g = gradeOf(id); if (g === 'upgrade') g = Object.keys(x.S.cards).filter(k => x.S.cards[k].n === x.S.cards[id].n).map(gradeOf).find(v => v && v !== 'upgrade') || g; return L.includes(g) || (g === 'ikazen' && L.includes('unique')); };
  if (fld(x.me).some(u => G(u, 'secret', 'epic', 'legend') || ['A', 'S'].includes(cd(x, u.card).rk))) return;
  // 업그레이드 카드도 카드마다 등급이 있음(12-23 사용자). 같은 이름의 원본 카드가 있으면 그 등급, 없으면 0점(등급 자료 없음)
  const P = u => G(u, 'common', 'uncommon') ? 1 : G(u, 'rare', 'special', 'event') ? 3 : G(u, 'unique', 'secret', 'epic') ? 5 : G(u, 'legend') ? 7 : 0;
  const R = u => ({ C: 1, B: 1, A: 2, S: 2 })[x.d(u).rk] || 0;
  x.dmg(x.B, u => P(u) + R(u), 'DP→HP'); });

M.M02442 = act(x => { const low = u => G(u, 'free', 'common'), v = u => G(u, 'free') ? 4 : G(u, 'common') ? 2 : 0;
  x.add(x.A.slice(0, 2), { ap: v, hp: v }); const n = x.A.filter(low).length; if (n) x.add(x.B.slice(0, 2).filter(u => !low(u)), { ap: -n }); });

M.M02459 = act(x => { const n = HC(x.me).filter(c => cd(x, c).at === '금속').length; if (!n) return;
  const u = x.B.find(e => e.lv >= n); if (!u || u.item) return;
  const id = pick(x, Object.keys(x.S.cards).filter(k => { const d = x.S.cards[k]; return d.t === 'I' && d.at === '금속' && gradeOf(k) === 'common' && equippable(x, u, k); }));
  if (!id) return; x.equip(u, id); const it = u.item; if (!it) return;
  if (!x.handEmpty(x.foe)) { moveLast(x, u, x.me.i, false); return; }
  const c = u.card; x.toHand([u]); if (x.live(u)) return; x.ungrave(it); c.gear = id; x.phys(x.B, x.S.cards[id].lv || 0); });

M.M02509 = act(x => { const L = x.me.grave.filter(c => { const d = cd(x, c); return d.t === 'M' && d.at === '물' && d.n !== '마법영창' && G(c, 'common', 'uncommon', 'rare'); });
  if (!L.length || !x.handEmpty(x.me)) return; const c = pick(x, L), n = Math.ceil(lv(x, c) / 2);
  if (!x.addHand(x.me, c)) return; x.me.grave.splice(x.me.grave.indexOf(c), 1); nextSoul(x.me, null, n); nextSoul(x.foe, null, n); });

M.M02944 = act(x => { const a = x.B[0]; if (!a) return; const b = x.B.slice(1).find(v => gradeOf(v.card.id) === gradeOf(a.card.id)); if (!b) return;
  const stun = x.A.filter(u => x.d(u).aff === '미스트캐슬').length < 2;
  if (moveLast(x, b, x.me.i, stun) && !stun) b.acted = !!x.stun(b); });

M.M02953 = act(x => { x.add(x.A.filter(u => G(u, 'free', 'common', 'uncommon', 'rare')), { ap: 2, hp: 2 });
  x.add(x.B.filter(u => G(u, 'unique', 'special', 'secret', 'legend')), { ap: -2, hp: -2 }); });

M.M02954 = act(x => { const e = fld(x.foe).find(v => G(v, 'unique', 'secret', 'epic')); if (e) x.kill([e]); });

M.M03006 = act(x => { const n = fld(x.foe).length, sk = d => d.race === '스켈톤';
  const k = x.A.length && x.A.every(u => sk(x.d(u))) && [...HC(x.me), ...x.me.grave].some(c => sk(cd(x, c)) && G(c, 'special')) ? 2 : 1;
  if (n) { x.add(x.A.slice(0, k), { ap: n, hp: n }); x.add(x.B.slice(0, k), { ap: -n, hp: -n }); }
  x.me.grave.push(newCard(x, 'U06679')); });

M.M03039 = act(x => { if (fld(x.me).length + fld(x.foe).length <= 6) {
    const big = x.handEmpty(x.me) + x.handEmpty(x.foe) === 6, u = x.summonAt('U00179', 'next');
    if (u && big) x.addT([u], { ap: 6, hp: 6 }, 'permanent'); }
  if (rareLand(x)) nextSoul(x.me, '불'); });

M.M03041 = act(x => { const s = L => sum(L.filter(u => x.eq(u, '야수')).map(u => u.lv)), n = Math.min(12, Math.abs(s(x.A) - s(x.B)));
  if (n) x.pool(x.B.slice().reverse(), n, 'DP→HP'); if (rareLand(x)) nextSoul(x.me, '물'); });

M.M03043 = act(x => { if (!x.handEmpty(x.foe)) return;                 // 적 핸드 빈공간 없으면 발동하지 않음
  const n = x.A.filter(u => x.d(u).at === '숲').length, e = fld(x.foe).find(v => v.lv <= n);
  if (e && x.handEmpty(x.foe)) { const l = e.lv;
    if (e.kind === 'U') x.toHand([e]); else if (x.addHand(x.foe, e.card)) x.foe.field[e.slot] = null;
    if (!x.live(e) && l) x.add(x.B, { ap: -l, hp: -l }); }
  if (rareLand(x)) nextSoul(x.me, '숲'); });

M.M03047 = act(x => { if (x.turn >= 15) { const L = [x.foe.field[1], x.foe.field[3]].filter(Boolean); x.vanish(L.filter(u => u.kind === 'U')); x.kill(L.filter(u => u.kind === 'M')); }
  if (rareLand(x)) nextSoul(x.me, '대지'); });

const critDeath = x => { const u = x.self; if (!x.live(u)) return; const F = x.me.field, k = u.kills || 0, near = [F[u.slot - 1], F[u.slot + 1]].filter(v => v?.kind === 'U'); x.vanish([u]); if (k) x.status(near, '추락', k); };
M.M03074 = {
  activated: x => { const A = x.A; if (A.length < 2) return; const g = gradeOf(A[0].card.id), norm = g === 'ikazen' ? 'unique' : g;
    if (!A.every(u => G(u, norm))) return;
    const T = x.B.slice(0, A.length - 1); for (const u of T) u.st = [];
    const S = { free: ['데스', 1], common: ['데스', 1], uncommon: ['추락', 2], event: ['추락', 2], rare: ['스턴', 2], special: ['스턴', 2], unique: ['크리티컬데스', 1], legend: ['크리티컬데스', 1], secret: ['고갈', 2], epic: ['고갈', 2] }[norm];
    if (S) x.status(T, S[0], S[1]); },
  statuses: { 크리티컬데스: { end: critDeath } },
};

M.M03133 = act(x => { const u = x.A.find(v => x.d(v).aff === '머시너리');
  if (u?.item) { x.breakItem(u); x.equip(u, 'I01167'); const n = x.A.filter(v => v.item).length * 3; x.dmg(x.B.slice(0, 2), n, 'DP→HP'); }
  for (const c of HC(x.me).filter(c => { const d = cd(x, c); return d.t === 'M' && d.aff === '머시너리' && G(c, 'rare'); }).slice(0, 2)) c.tmOv = '공방'; });

M.M03142 = act(x => { if (!x.pureSoul('암흑')) return; const e = fld(x.foe).find(v => G(v, 'special', 'secret', 'epic')); if (!e) return;
  if (e.kind === 'M') x.kill([e]); else x.add([e], { ap: -4, hp: -4 }); });

M.M03146 = act(x => { if (!x.pureSoul('금속')) return;
  const h = HC(x.foe).find(c => G(c, 'special', 'secret', 'epic')); if (h) x.setHand(x.foe, x.foe.hand.indexOf(h), x.cardAt('M00859', x.S.cards.M00859.lv, true));
  const e = fld(x.foe).find(v => G(v, 'special', 'secret', 'epic')); if (e) { stunU(x, e); x.toBack([e]); } });

M.M03157 = act(x => { const hum = d => d.race === '휴먼'; const n = hu(x, x.me).filter(c => hum(cd(x, c))).length + x.A.filter(u => hum(x.d(u))).length; if (!n) return;
  const score = u => [
    (!u.sealed && !['일반공격', '없음', '일반방어'].includes(x.skill(u))) || !!u.xsk?.length,
    !u.card.noStSh && !!x.S.ab?.[u.card.id]?.sh?.length,
    UP3.has(u.card.id),
    !!u.st?.length,
    ['A', 'S'].includes(x.d(u).rk),
    ['ap', 'dp', 'hp'].some(k => x.symOf(u, k) === '▲'),
    !G(u, 'free', 'common', 'uncommon'),
  ].filter(Boolean).length;
  x.add(x.B.slice(0, n), { ap: u => -score(u), hp: u => -score(u) }); });

M.M03198 = act(x => { const g = x.me.grave;
  let best = null; for (let i = g.length - 1; i >= 0; i--) { const c = g[i]; if (cd(x, c).t === 'U' && !G(c, 'unique') && (!best || lv(x, c) > lv(x, best))) best = c; }
  if (!best) return; const need = Math.ceil(lv(x, best) / 2), light = c => c !== best && cd(x, c).t === 'U' && cd(x, c).at === '빛';
  if (g.filter(light).length < need || x.me.field.findLastIndex(Boolean) + 1 >= x.me.field.length) return;
  g.splice(g.indexOf(best), 1); const u = x.summonAt(best.id, 'last', { card: best }); if (!u) { g.push(best); return; }
  x.burn(x.me, (d, c) => light(c), need); });

M.M03221 = act(x => { const m = x.magics(x.foe).find(v => v.lv <= 3);
  if (m) { const l = m.lv; x.kill([m]); if (!x.live(m)) { const h = HC(x.foe).find(c => (cd(x, c).t === 'L' ? 0 : lv(x, c)) === l); if (h) toGraveHand(x.foe, h); } return; }
  const metal = c => cd(x, c).t === 'I' && cd(x, c).at === '금속';
  if (HC(x.me).some(c => cd(x, c).t === 'I')) {                  // 핸드에 아이템이 있으면 복사(시크릿 아닌 금속), 없을 때만 소각장에서
    const h = HC(x.me).find(c => metal(c) && !G(c, 'secret'));
    if (h) x.addHand(x.me, { ...structuredClone(h), k: x.S.uid++, made: true });
    return; }
  const i = x.me.grave.findLastIndex(metal); if (i >= 0 && x.handEmpty(x.me)) x.addHand(x.me, x.me.grave.splice(i, 1)[0]); });

M.M03235 = act(x => { const cr = d => d.aff === '크룩스교국', mine = x.A.filter(u => cr(x.d(u))); if (!mine.length) return;
  const theirs = x.B.slice(0, mine.length + 2), all = [...mine, ...theirs];
  for (const u of all) stunU(x, u);
  if ([...hu(x, x.me).map(c => cd(x, c)), ...x.A.map(x.d)].every(cr)) x.status(all.filter(u => G(u, 'epic', 'unique', 'legend')), '프리즈', 2); });

M.M03240 = act(x => { for (const u of x.A.filter(v => x.d(v).aff === '크룩스교국' && !v.item)) {
    if (x.has(u, '탈렌티움각성')) { x.addT([u], { ap: 3, hp: 3 }, 'permanent'); continue; }
    const it = x.me.grave.findLast(c => cd(x, c).t === 'I' && (cd(x, c).lv || 0) <= 3 && !G(c, 'secret', 'unique', 'legend'));
    if (it) x.regive(it, [u]); } });

M.M03246 = act(x => { if (!x.A.length || !x.only(d => d.aff === '위치')) { fail(x); return; }
  const a = x.A.find(u => x.eq(u, '야수')), e = x.B.find(u => G(u, 'secret', 'epic', 'legend'));
  if (a && e) x.morphTo(a, e.card.id); else fail(x); });
function fail(x) {
  for (const c of HC(x.me)) { if (!['마녀양성', '역병의실험', '마녀의실험'].includes(cd(x, c).n)) continue;
    const l = lv(x, c); if (l <= 2) continue; const k = c.costOv || cd(x, c).cost, a = { ...k.a };
    let t = k.t; if (t > Object.values(a).reduce((n, v) => n + v, 0)) t--; else { const at = Object.keys(a).find(n => a[n] > 0); if (at) { a[at]--; t--; } }
    Object.assign(c, { lvOv: l - 1, lvPerm: true, costOv: { a, t } }); }
}

const GEMS = { 토파즈: ['free', 'common'], 사파이어: ['uncommon'], 에메랄드: ['rare'], 루비: ['special'], 다이아몬드: ['event'], 탄자나이트: ['epic', 'secret'] };
M.M03254 = act(x => { const ok = d => d.aff === '브로커' || d.aff === '콜렉터'; if (!x.A.length || !x.A.every(u => ok(x.d(u)))) return;
  const sp = u => { const n = u.item && cd(x, u.item).n; return !!n && (/SP$/i.test(n) || n in GEMS); };
  x.add(x.B.filter(u => u.item), { ap: -5, hp: -5 }); x.add(x.A.filter(sp), { ap: 5, hp: 5 });
  for (const u of x.B.filter(v => !v.item)) { if (!x.live(u)) continue;
    const name = pick(x, Object.keys(GEMS)), id = x.idOf(name, 'I'); x.equip(u, id); const it = u.item;
    if (!it || !G(u, ...GEMS[name]) || !x.handEmpty(x.me)) continue;
    const c = u.card, cost = c.costOv || cd(x, c).cost || { t: u.lv };
    x.foe.field[u.slot] = null; c.gear = id; c.affOv = '브로커'; c.costOv = { a: {}, t: cost.t }; x.addHand(x.me, c); x.toBack([]); } });

M.M03256 = act(x => { if (!x.A.length) return; const c = x.me.hand[0];
  if (c && cd(x, c).t === 'M' && cd(x, c).race === '골렘' && G(c, 'special')) { x.setHand(x.me, 0, newCard(x, x.idOf('골렘의심장', 'I'))); const m = x.magics(x.foe)[0]; if (m) x.kill([m]); return; }
  const n = Math.min(15, sum(x.A.filter(u => x.d(u).race === '골렘').slice(0, 2).map(u => x.st(u, 'dp') + x.st(u, 'hp'))));
  if (n) x.pool(x.B.slice(0, 2), n, 'AP→DP→HP'); });

M.M03296 = act(x => { const h = HC(x.foe).find(c => cd(x, c).t === 'M' && G(c, 'special'));
  if (h && magicNext(x, h, false)) { x.foe.hand[x.foe.hand.indexOf(h)] = null; return; }
  nextSoul(x.me, '물'); });

// 서먼레전드: 공격한 적 유닛 레벨에 따른 전설 아이템(U01718 원문 행과 같은 표)
const LEGEND = ['전설의반지', '전설의방패', '전설의갑옷', '전설의목걸이', '전설의왕관', '전설의신발', '전설의검'];
M.M03508 = {
  activated: x => { if (!x.B.length) return; const dp = u => u.dpOv ?? x.d(u).dp ?? 0;
    const a = x.B.filter(u => dp(u) < 60).length, b = x.B.length - a, big = x.B.some(u => G(u, 'epic', 'legend'));
    const n = Math.ceil(x.handEmpty(x.me) / 2); let last = null;
    for (let i = 0; i < n; i++) { const c = x.cardAt('U02051', x.S.cards.U02051.lv, true), u = x.summonAt(c.id, 'next', { card: c }); if (!u) break;
      u.atOv = '무'; u.base.ap += a; u.base.hp += b; last = u; }
    if (last && big) { x.addT([last], { ap: 3, hp: 3 }, 'permanent'); x.addOwn([last], '서먼레전드'); } },
  skills: { 서먼레전드: { on_attack: x => { const t = x.other; if (x.ap < 1 || !t) return; const id = x.idOf(LEGEND[Math.min(7, Math.max(1, t.lv)) - 1], 'I'); if (id) x.equip(x.self, id); } } },
};

M.M03533 = act(x => { const n = Math.max(1, x.B.length + sum(x.magics(x.foe).map(m => m.lv)));
  for (const u of x.A.filter(v => x.d(v).race === '골렘' && x.st(v, 'hp') <= 2).slice(0, 2)) { u.mods.push({ s: 'hp', set: n, until: 'perm' }); u.dmg = 0; }
  for (const c of HC(x.me)) { const d = cd(x, c); if (d.t === 'M' && d.race === '골렘' && G(c, 'special')) c.tmOv = '공방'; } });

M.M03637 = act(x => { if (x.attacking()) return; const dp = u => u.dpOv ?? x.d(u).dp ?? 0;
  const t = x.B.filter(u => !G(u, 'legend')).sort((p, q) => dp(q) - dp(p) || p.slot - q.slot)[0]; if (!t) return;
  const l = t.lv; x.kill([t]); if (!x.live(t)) for (const u of x.B.filter(v => v.lv < l)) stunU(x, u); });

export default M;
