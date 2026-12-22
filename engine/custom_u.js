// 유닛 직접 코드: { on_summon, on_destroy } — 적은 시점의 효과 행을 대신함. x.self = 유닛, x.killer = 파괴한 상대
const hc = (x, P, f) => P.hand.findIndex(h => h && f(x.card(h)));
const toHandCard = (x, P, i, name, t, ncs = false) => {
  const id = x.idOf(name, t);
  if (i >= 0 && id) x.setHand(P, i, x.cardAt(id, x.S.cards[id].lv || 0, ncs));
};
const nextAlly = x => x.A.find(u => u.slot > x.self.slot);
const equipFirst = (x, L, f, name) => { const u = L.find(u => !u.item && f(u.lv)); if (u) x.equip(u, x.idOf(name, 'I')); };
const LEGACY = { 암흑: '속임수의반지', 불: '트리플스피어', 물: '지혜의투구', 숲: '플로라의반지', 금속: '유리가면', 대지: '대지의건틀렛', 빛: '영광의망토' };
const legacyNone = { U04111: '마안석' };   // 무속성은 차원의관찰자만
const legacy = x => {
  const at = x.card(x.self.card).at, name = LEGACY[at] || (at === '없음' && legacyNone[x.self.card.id]);
  if (!name) return;
  for (const P of [x.me, x.foe]) toHandCard(x, P, hc(x, P, d => d.t !== 'I'), name, 'I');
};

export default {
  U00391: { on_destroy: x => { const u = nextAlly(x); if (u && x.self.dmg > 0) x.add([u], { ap: x.self.dmg }); } },
  U00396: { on_destroy: x => { const n = x.card(x.self.card).cost?.t || 0; x.me.nextSoul.t += n; } },
  U00436: { on_destroy: x => { const k = x.killer; if (k && k.lv < x.self.lv) x.make(x.card(k.card).n, 'next', 1); } },
  U00945: { on_destroy: x => { const i = hc(x, x.me, d => d.t === 'L'); if (i >= 0 && x.why !== 'status') x.setHand(x.me, i, x.cardAt(x.self.card.id, x.card(x.self.card).lv, false)); } },
  U02014: { on_destroy: x => { const k = x.killer; if (!k) return; for (const [at, n] of Object.entries(x.card(k.card).cost?.a || {})) { x.me.nextSoul.a[at] = (x.me.nextSoul.a[at] || 0) + n; x.me.nextSoul.t += n; } } },
  U03189: { on_destroy: x => { const n = x.self.kills || 0; if (n) x.addT(x.B.slice(0, n), { hp: -3 }, 'permanent'); } },
  U03190: { on_destroy: x => { let n = x.self.kills || 0; for (let i = 0; i < x.foe.hand.length && n > 0; i++) if (x.foe.hand[i]) { toHandCard(x, x.foe, i, '파도지대', 'L'); n--; } } },
  U03196: { on_destroy: x => { const i = x.me.hand.findIndex(Boolean); if (i >= 0 && x.card(x.me.hand[i]).t === 'L') toHandCard(x, x.me, i, '소원의달', 'L'); } },
  U03296: { on_destroy: x => toHandCard(x, x.foe, hc(x, x.foe, d => d.t === 'U' && d.lv <= 3), '지옥행인', 'U', true) },
  U03711: { on_destroy: x => equipFirst(x, x.A, lv => lv <= 4, '소교의춤부채') },
  U03735: { on_destroy: x => equipFirst(x, x.B, lv => lv >= 5, '대교의비파') },
  U04109: { on_destroy: legacy },
  U04111: { on_destroy: legacy },
};
