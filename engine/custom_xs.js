// 12-31: 아이템·상태·필드 마법까지 있는 장면으로 원작과 대조해 고친 마법·인첸트(가장 나중에 등록)
const P = {};
const pureOf = x => { const s = {}; for (const L of x.me.back) for (const [k, v] of Object.entries(x.prod(L).a || {})) if (v > 0) s[k] = (s[k] || 0) + v; return Object.keys(s); };
const slotMagic = x => { const c = x.side.field[x.slot]; return c?.kind === 'M' ? c : null; };
// 필드 마법을 다른 마법으로 교체(원래 마법은 소각장, 같은 이름이어도 교체됨)
const swapMagic = (x, m, name) => { const F = x.S.players[m.owner].field, id = x.idOf(name, 'M'); x.S.players[m.owner].grave.push(m.card); F[m.slot] = { ...m, card: { id, k: x.S.uid++, made: true }, lv: x.S.cards[id].lv || 0 }; return F[m.slot]; };

P.M00183 = x => { const [a, b] = x.A; if (a?.item && b && !b.item) x.equip(b, a.item.id); };
P.M00381 = x => { const k = pureOf(x), a = x.A[0], m = x.magics(x.foe)[0]; if (k.length === 1 && k[0] === '불' && a && m && m.lv <= x.st(a, 'ap')) swapMagic(x, m, '파이어볼'); };
P.M00524 = x => { const e = x.B.find(u => u.item); if (e) x.clone(e, x.me, 9, { stun: true }); };
P.E00130 = { on: x => { const m = slotMagic(x); if (m && m.lv > x.hand(x.foe).length) swapMagic(x, m, '빅어스'); } };
P.E00360 = { on: x => { const u = x.su; if (u && !u.st?.length) for (const s of ['중급강화', '중급행운', '데스']) x.status([u], s, 1); } };
export default P;
