// M1 점검 수정분. custom.js에 덮어씀(함수 전체). M00681·M01096은 engine.patch(card.handTurn) 필요
const hc = P => P.hand.filter(Boolean);
const hu = (x, P) => hc(P).filter(c => x.card(c).t === 'U');
const addHm = (c, m) => { c.hm = [...(c.hm || []), m]; };
const addHst = (c, name, turns) => { c.hst = [...(c.hst || []).filter(s => s.name !== name), { name, turns }]; };
// 핸드 카드를 다른 카드로(저장해 둔 변경은 지움)
const turnCard = (c, id) => { c.id = id; c.made = true; for (const k of ['lvOv', 'lvPerm', 'costOv', 'hm', 'gsk', 'tmOv', 'gear', 'hst', 'hsym', 'hcoin', 'hset', 'hadd', 'hup', 'handTurn']) delete c[k]; };
const handStatus = (x, name) => { x.status(x.B, name, 3); for (const c of hu(x, x.foe)) addHst(c, name, 3); };

export default {
  // 핸드 1,2레벨 = 지금 레벨, 핸드에서 바뀐 값·아이템·상태를 가진 그 카드 그대로 소환
  M00164: x => { let e = x.empty(x.me); for (const h of hc(x.me)) { const d = x.card(h), lv = h.lvOv ?? d.lv; if (e <= 0 || d.t !== 'U' || lv > 2) continue;
      const u = x.putAt(x.me, (x.mslot ?? -1) + 1, h.id); if (!u) continue; x.me.hand[x.me.hand.indexOf(h)] = null; e--;
      u.card = h; u.lv = lv; if (h.lvOv != null && !h.lvPerm) u.lvBack = d.lv || 0;
      for (const m of h.hm || []) u.mods.push({ s: m.s, ...(m.set != null ? { set: m.set } : { d: m.d }), until: m.perm ? 'perm' : 'turn', src: 'hand' });
      if (h.gsk) u.gsk = { ...h.gsk }; x.handExtras(u, h); } },
  // 핸드 DP 감소에 '영구'가 없음 → 필드에 올린 턴까지
  M00287: x => { x.add(x.B, { dp: -x.A.length }); const n = hu(x, x.me).length; if (n) for (const c of hu(x, x.foe)) addHm(c, { s: 'dp', d: -n }); },
  // HP=1도 '영구'가 아님
  M00309: x => { const u = x.B[0]; if (!u || x.handEmpty(x.foe) < 1) return; const c = u.card, id = x.idOf('퓨리울프', 'U'); x.morphTo(u, id); const n = x.foe.field[u.slot]; if (!n || n === u) return; n.acted = true; if (x.addHand(x.foe, c)) addHm(c, { s: 'hp', set: 1 - (c.gear ? x.gearStats(c.gear).hp : 0) }); },
  // 아군1이 적 빈 필드로 실제 이동해야 함. 이동 못 하면 감소 없음
  M00313: x => { const a = x.A[0], j = x.foe.field.findIndex(v => !v); if (!a || j < 0) return; const n = x.st(a, 'ap'); x.me.field[a.slot] = null; x.foe.field[j] = a; a.owner = x.foe.i; a.slot = j; x.toHand([]); x.hp(x.B, Math.ceil(n / 2)); },
  // 핸드에 장착된 아이템(gear)을 가진 유닛도 모래언덕
  M00436: x => { const id = x.idOf('모래언덕', 'L'); for (const P of [x.me, x.foe]) for (const c of hc(P)) if (x.card(c).t === 'I' || x.card(c).t === 'U' && c.gear) turnCard(c, id); },
  // 핸드 유닛의 아이템·상태도 함께 복사
  M00484: x => { for (const [P, L] of [[x.me, x.A], [x.foe, x.B]]) { const h = hu(x, P)[0]; if (!h || !L.length) continue;
      for (const u of L) { x.morphTo(u, h.id); const n = P.field[u.slot]; if (!n || n === u) continue;
        for (const m of h.hm || []) n.mods.push({ s: m.s, ...(m.set != null ? { set: m.set } : { d: m.d }), until: m.perm ? 'perm' : 'turn', src: 'hand' });
        if (h.gsk) n.gsk = { ...h.gsk }; n.lv = h.lvOv ?? x.card(h).lv ?? 0; x.handExtras(n, { ...h }); }
      const i = P.hand.indexOf(h); if (i >= 0) { P.hand[i] = null; P.grave.push(h); } } },
  // ▷ 적 유닛이 더 적으면 아군도 그 수만큼만
  M00560: x => { const n = Math.min(x.A.length, x.B.length); x.addT([...x.A.slice(0, n), ...x.B.slice(0, n)], { dp: u => -x.len(u) }, 'n_turns:1'); },
  // 지형은 0레벨, 핸드의 일시 레벨 변경은 세지 않음(영구 레벨 기준)
  M00623: x => { let n = 0; x.me.hand.forEach((c, i) => { if (!c) return; const d = x.card(c), lv = d.t === 'L' ? 0 : c.lvPerm ? c.lvOv : (d.lv ?? 0); if (lv === i + 1) n++; }); if (x.attacking()) x.hp(x.B, Math.ceil(n * 1.5)); else if (x.pureSoul('암흑') && n) x.addT(x.A, { dp: n, hp: n }, 'n_turns:1'); },
  // 핸드 레벨 감소는 '영구'가 아님(lvPerm을 새로 붙이지 않음)
  M00661: x => { const down = c => { const lv = c.lvOv ?? x.card(c).lv ?? 0; if (lv <= 0) return; const k = c.costOv || x.card(c).cost || { a: {}, t: lv }, a = { ...k.a }, key = Object.keys(a).find(n => a[n] > 0); if (key) a[key]--; const un = x.card(c).t === 'U', up = un ? x.handUp(c) : 0, sm = Object.values(k.a || {}).reduce((p, q) => p + q, 0); c.costOv = { a, t: Math.max(0, k.t - 1) }; c.lvOv = lv - 1; if (un) x.setHandUp(c, sm > 0 || lv - up > 0 ? up : up - 1); };
    const green = x.pureSoul('숲'); for (const c of hc(x.me)) if (x.card(c).t !== 'L') down(c);
    const c = hc(x.me)[1]; if (green && c && x.card(c).t !== 'L' && x.card(c).at === '숲') { turnCard(c, x.src?.id); x.me.nextSoul.a.숲 = (x.me.nextSoul.a.숲 || 0) + 1; x.me.nextSoul.t += 1; } },
  // 핸드 AP=★0/HP=1은 필드에 올린 턴까지(engine.patch: handTurn)
  M00681: x => { const n = hc(x.me).length, T = hu(x, x.foe);
    if (T.length) { for (const c of T.filter(c => (c.lvOv ?? x.card(c).lv ?? 0) >= n)) { c.hset = { ...c.hset, ap: 0, hp: 1 }; c.hsym = { ...c.hsym, ap: '★' }; c.handTurn = true; } return; }
    const card = x.cardAt(x.src?.id, x.srcLv() + 1), old = x.me.hand[0]; if (old) x.me.grave.push(old); x.setHand(x.me, 0, card); },
  // '장비 능력'·'야수 능력'은 핸드의 유닛(아이템 카드가 아님)
  M00797: x => { const has = e => c => (x.card(c).eq || []).includes(e); const a = hu(x, x.me).find(has('장비')); if (!a) return; x.me.hand[x.me.hand.indexOf(a)] = null; x.me.grave.push(a);
    const u = hu(x, x.me).find(has('야수')), id = x.idOf('투석기', 'I'); if (u && id && !u.gear) u.gear = id; },
  // 코인 제거는 그 턴(다음 턴 원상복구)
  M00827: x => { const L = x.A.filter(u => u.lv >= 3), n = L.reduce((s, u) => s + x.coins(u), 0); x.coinSet(L, 0); if (n) x.make('리빙코인', 'next', n); },
  // 킬수 → 백필드 지형1의 생성 무소울(최대 9)과 아군1의 공/체 (방향이 반대였음)
  M00838: x => { const a = x.A[0], L = x.me.back[0]; if (!a || !L || (a.kills || 0) % 2 !== x.foe.soul.t % 2) return; const k = a.kills || 0, p = L.prodOv || x.card(L).prod || { a: {}, t: 0 }, col = Object.values(p.a || {}).reduce((s, v) => s + v, 0);
    L.prodOv = { a: { ...p.a }, t: Math.min(9, k) }; a.kills = 0; x.toHand([]); x.set([a], { ap: k, hp: k }); },
  // '핸드' 아이템 미장착 유닛에게 장착(필드 유닛이 아님)
  M00876: x => { const id = x.idOf('일만sp', 'I'); for (const P of [x.me, x.foe]) for (const c of hu(x, P)) if (id && !c.gear) c.gear = id; },
  // 필드뿐 아니라 핸드 유닛에게도
  M00907: x => handStatus(x, '하급저주'),
  M00913: x => handStatus(x, '하급블라인드'),
  // 아군 LP(랜드포인트) 감소. 라이프가 아님
  M00921: x => { const e = x.foe.field[x.foe.soul.t]; if (e?.kind === 'U') x.kill([e]); x.me.lp = Math.max(0, x.me.lp - 1); const n = x.me.field.filter(u => u && (x.card(u.card).n.includes('샌드웜') || u.item && x.card(u.item).n.includes('샌드웜'))).length + x.selfOut(); x.phys(x.foe.field.filter(u => u && u.kind === 'U'), n); },
  // -코인 제거는 그 턴
  M00955: x => { const neg = x.A.filter(u => ['ap', 'dp', 'hp'].some(k => u.coin[k]?.op === '-')); if (!neg.length) return; x.coinTurn(neg, o => (o?.op === '-' ? null : undefined)); x.make('다크조커', 'next', 1); },
  // 핸드 마법 유닛에게도
  M00959: x => { x.grant(x.A.filter(u => x.eq(u, '마법')), '장거리공격'); const g = x.skillEntry('장거리공격'); if (g) for (const c of hu(x, x.me)) if ((x.card(c).eq || []).includes('마법')) c.gsk = { ...g, left: 1 }; },
  // 유지턴(카드 아이콘): 데스 2, 지옥의불꽃 3, 질식 2
  M00977: x => x.status(x.B.slice(0, 2).filter(u => u.lv <= 6), '데스', 2),
  M00978: x => x.status(x.B.slice(0, 2), '지옥의불꽃', 3),
  M01012: x => x.status(x.B.slice(0, 3), '질식', 2),
  // 핸드 레벨 변경은 '영구'가 아님
  M01064: x => { const c = hu(x, x.foe)[0]; if (!c) return; const i = x.me.field.findIndex(v => !v); if (i >= 0) { x.make(x.card(c).n, 'empty', 1, false, x.me.i, c.id); const u = x.me.field[i]; if (u) { x.toFront(u); x.status([u], '데스', 1); } }
    const a = x.card(c).at; c.costOv = { a: { [a]: 1 }, t: 1 }; c.lvOv = 1; delete c.lvPerm; },
  M01074: x => { const lv = x.S.opt.backfield - x.me.back.length + 1; for (const P of [x.me, x.foe]) { const c = hu(x, P)[0]; if (!c) continue; const a = x.card(c).at; c.costOv = { a: { [a]: lv }, t: lv }; c.lvOv = lv; delete c.lvPerm; } },
  // 핸드에 준 공/방/체/코인은 필드에 올린 턴까지(engine.patch: handTurn)
  M01096: x => { const t = x.B.slice().sort((p, q) => q.lv - p.lv)[0]; if (!t) return; const st = Object.fromEntries(['ap', 'dp', 'hp'].map(k => [k, x.raw(t, k)])); for (const c of hu(x, x.me).slice(0, 2)) { const b = String(x.card(c).st).split('/'), o = {}; ['ap', 'dp', 'hp'].forEach((k, i) => { const m = b[i].match(/([▲▼★]?)\s*(-?\d+)/), v = m ? +m[2] : 0; o[k] = m?.[1] === '★' ? v : m?.[1] === '▲' ? Math.max(v, st[k]) : m?.[1] === '▼' ? Math.min(v, st[k]) : st[k]; }); c.hset = { ...c.hset, ...o }; c.hcoin = JSON.parse(JSON.stringify(t.coin)); c.handTurn = true; } },   // 핸드 유닛의 기호를 지킴
};
