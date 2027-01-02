// 유닛 직접 코드: { on_summon, on_destroy } — 적은 시점의 효과 행을 대신함. x.self = 유닛, x.killer = 파괴한 상대
const hc = (x, P, f) => P.hand.findIndex(h => h && f(x.card(h)));
const toHandCard = (x, P, i, name, t, ncs = false) => {
  const id = x.idOf(name, t);
  if (i >= 0 && id) x.setHand(P, i, x.cardAt(id, x.S.cards[id].lv || 0, ncs));
};
const nextAlly = x => x.A.find(u => u.slot > x.self.slot);
const equipFirst = (x, L, f, name) => { const u = L.find(u => !u.item && f(u.lv)); if (u) x.equip(u, x.idOf(name, 'I')); };
const LEGACY = { 암흑: '속임수의반지', 불: '트리플스피어', 물: '지혜의투구', 숲: '플로라의반지', 금속: '유리가면', 대지: '대지의건틀렛', 빛: '영광의망토' };
const legacy = x => {
  const at = x.card(x.self.card).at, name = LEGACY[at];
  // 무속성(차원의관찰자): 카드 글은 '마안석'이지만 원작은 적 핸드만 보물지도로 바꿈
  if (at === '없음' && x.self.card.id === 'U04111') return void toHandCard(x, x.foe, hc(x, x.foe, d => d.t !== 'I'), '보물지도', 'I');
  if (!name) return;
  for (const P of [x.me, x.foe]) toHandCard(x, P, hc(x, P, d => d.t !== 'I'), name, 'I');
};

const bloodBomb = x => { const i = x.me.hand.findIndex(Boolean); if (i >= 0) { x.me.grave.push(x.me.hand[i]); x.me.hand[i] = null; } if (x.killer) x.kill([x.killer]); };
// 솔블러싱은 NCS까지 총량으로 받되, 실제 속성만 해당 소울에 더한다.
const soulBlessing = x => {
  const k = x.killer;
  if (!k) return;
  x.me.nextSoul.t += x.colored(k);
  for (const [at,n] of Object.entries(x.colors(k))) if (n > 0) {
    x.me.nextSoul.a[at] = (x.me.nextSoul.a[at] || 0) + n;
  }
};
const selfToLand = x => { const i = hc(x, x.me, d => d.t === 'L'); if (i >= 0 && x.why !== 'status') x.setHand(x.me, i, x.cardAt(x.self.card.id, x.card(x.self.card).lv, false)); };
const wishMoon = x => { if (x.me.hand[0] && x.card(x.me.hand[0]).t === 'L') toHandCard(x, x.me, 0, '소원의달', 'L'); };

export default {
  // 뮬도다(12-24 사용자 확정): 필드 유닛은 그 턴만, 핸드 유닛은 필드에 나온 턴이 끝날 때까지 일반공격
  U03329: { on_kill: x => { for (const u of x.B) if (u.sealed !== 'perm') u.sealed = 'turn'; for (const c of x.foe.hand) if (c && x.card(c).t === 'U') c.sealHand = true; } },
  U00391: { on_destroy: x => { const u = nextAlly(x); if (u && x.self.dmg > 0) x.add([u], { ap: x.self.dmg }); } },
  U00396: { on_destroy: x => { const n = x.card(x.self.card).cost?.t || 0; x.me.nextSoul.t += n; } },
  U00436: { on_destroy: x => { const k = x.killer; if (k && k.lv < x.self.lv) x.make(x.card(k.card).n, 'next', 1); } },
  U00945: { on_destroy: selfToLand },
  U02014: { on_destroy: soulBlessing },
  U03189: { on_destroy: x => { const n = Math.max(1, x.self.kills || 0); x.addT(x.B.slice(0, n), { hp: -3 }, 'permanent');   // 킬이 없어도 첫 유닛에게는 들어감(원작)
    } },
  U03190: { on_destroy: x => { let n = x.self.kills || 0; for (let i = 0; i < x.foe.hand.length && n > 0; i++) if (x.foe.hand[i]) { toHandCard(x, x.foe, i, '파도지대', 'L'); n--; } } },
  U03196: { on_destroy: wishMoon },
  U03296: { on_destroy: x => toHandCard(x, x.foe, hc(x, x.foe, d => d.t === 'U' && d.lv <= 3), '지옥행인', 'U', true) },
  U03711: { on_destroy: x => equipFirst(x, x.A, lv => lv <= 4, '소교의춤부채') },
  U03735: { on_destroy: x => equipFirst(x, x.B, lv => lv >= 5, '대교의비파') },
  U04109: { on_destroy: legacy },
  U04111: { on_destroy: legacy },
  // 3-91
  U05400: { on_destroy: x => { if (x.killer) x.kill([x.killer]); x.dropLands(x.me, () => true, 1); } },
  U05408: { on_destroy: x => { const d = x.hand(x.foe).find(d => d.t === 'U' && d.lv <= x.self.lv); if (d) x.make(d.n, 'next', 1); } },
  U05410: { on_destroy: x => { const u = x.B.find(u => !u.acted), n = x.st(x.self, 'ap'); if (u && n > 0) x.phys([u], n); } },
  U05413: { on_destroy: x => { const k = x.killer; if (k && k.lv < x.self.lv) x.make(x.card(k.card).n, 'next', 1); } },
  U05429: { on_destroy: x => { let best = null; for (const h of x.foe.hand) if (h && (!best || x.card(h).lv > x.card(best).lv)) best = h; if (best) x.addHand(x.me, x.cardAt(best.id, Math.max(1, x.card(best).lv - 1), true)); } },
  U05382: { on_destroy: x => { const L = x.B.filter(u => u !== x.killer && u.lv >= x.self.lv); if (L.length) x.set(L, { ap: 0 }); } },
  U05637: { on_destroy: x => { for (const P of [x.me, x.foe]) toHandCard(x, P, hc(x, P, () => true), '개미핥기', 'U', true); } },
  U05742: { on_destroy: x => { const u = x.A.find(u => u.slot > x.self.slot && !u.acted); if (u) x.morphTo(u, x.idOf('스니크솔져', 'U')); } },
  U06368: { on_destroy: bloodBomb },
  U08029: { on_destroy: bloodBomb },
  U06372: { on_destroy: x => { const n = Math.min(15, x.me.lp + x.foe.lp + x.me.back.filter(c => x.card(c).at === '대지').length), L = x.B.filter(u => u !== x.killer); if (n > 0 && L.length) x.pool(L, n, 'DP→HP'); } },
  U06509: { on_destroy: x => { x.make('떠오르는섬', 'last', 1, true); } },
  U06512: { on_destroy: x => { if (!x.me.hand.some(h => h && x.card(h).t === 'U')) return; x.discard(x.me, d => d.t === 'U'); const u = x.B.at(-1) || x.killer; if (u) x.kill(u === x.killer && x.B.at(-2) ? [u, x.B.at(-2)] : [u]);   /* 공격자가 맨 뒤면 그 앞 유닛까지(원작) */ for (let i = x.foe.hand.length - 1; i >= 0; i--) { const h = x.foe.hand[i]; if (h && x.card(h).t === 'U') { x.foe.hand[i] = null; x.foe.grave.push(h); break; } } } },
  U06773: { on_destroy: x => soulBlessing(x) },
  U07050: { on_summon: x => { const at = x.card(x.self.card).at, i = hc(x, x.me, d => d.t === 'U' && d.at === at && d.lv <= x.self.lv); if (i >= 0 && x.summonAt(x.me.hand[i].id, 'last')) x.me.hand[i] = null; } },
  U07108: { on_destroy: x => { const n = P => P.hand.filter(Boolean).length; if (n(x.me) !== n(x.foe)) toHandCard(x, x.foe, hc(x, x.foe, d => d.t !== 'L'), '고양이조각상', 'I', true); } },
  U07112: { on_destroy: x => selfToLand(x) },
  U07185: { on_destroy: x => { if (x.me.hand[0]) { if (x.me.field.filter(v => v && v !== x.self).length + 1 >= x.S.opt.slots) return;   // 죽는 자신까지 세어 빈칸이 없으면 그대로
      x.me.hand[0] = null; x.make(x.card(x.self.card).n, 'last', 1, true); } else { const n = Math.floor(x.turn / 10) % 10 + 1; x.me.nextSoul.t += n; } } },
  U07238: { on_destroy: x => wishMoon(x) },
  U08503: { on_destroy: x => wishMoon(x) },
  U07271: { on_destroy: x => toHandCard(x, x.foe, hc(x, x.foe, () => true), '초콜릿', 'I') },
  U07758: { on_destroy: x => { if (x.me.hand[0] && x.card(x.me.hand[0]).t === 'L') toHandCard(x, x.me, 0, '괴도산타', 'U'); } },
  U08059: { on_destroy: x => { const L = x.A.filter(u => u !== x.self && x.d(u).aff === '마르힐라').slice(0, 2); if (L.length) x.addT(L, { ap: 1, hp: 1 }, 'permanent'); } },
};
