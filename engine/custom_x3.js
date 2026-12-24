// 12-24 유닛 글 대조에서 찾은 섀도우 수정(버튼이 없거나, 비용·내용이 빠진 것). 다른 파일을 import하지 않음(도우미 x만 사용)
const P = {};
const reg = (ids, o) => { for (const n of ids.split(' ')) P['U' + n] = { ...(P['U' + n] || {}), ...o }; };
const sh = (n, kind, b, o, inc = null) => ({ n, kind, c: { b, o }, inc, once: false, nr: false, rows: [] });

// 봉인해제 ○○○: 사용할 때마다 AP/HP+2 (같은 글: 유아테브나 07983)
reg('07984', { ab: { sh: [sh('봉인해제', '펌핑', 0, 3)] }, shadow: [x => x.add([x.self], { ap: 2, hp: 2 })] });
// 섀도우쉬프트 ●●: 유지비 1 영구 제거, 하나 남을 때까지
const cutUpkeep = x => { const u = x.self; if (Math.max(0, (x.card(u.card).up || 0) + (u.upd || 0) - (u.handUp || 0)) <= 1) return false; u.upd = (u.upd || 0) - 1; };
reg('08055 08056 08057 08058', { ab: { sh: [sh('', '쉬프트', 2, 0)] }, shadow: [cutUpkeep] });
// 섀도우쉬프트 ○○: 핸드 유닛 1의 종족·소속으로 영구 변경 후 공체 +1 (같은 글: 08340)
const kinUp = x => { const h = x.me.hand.find(h => h && x.card(h).t === 'U'); if (!h) return false; const d = x.card(h); x.self.raceOv = h.raceOv || d.race; x.self.affOv = h.affOv ?? d.aff; x.addT([x.self], { ap: 1, hp: 1 }, 'permanent'); };
reg('08339', { ab: { sh: [sh('', '쉬프트', 0, 2)] }, shadow: [kinUp] });
// 섀도우드래곤: '기본코스트 1의 AP증가형 섀도우펌핑' (같은 글: 목격자 05035)
reg('05012', { ab: { sh: [sh('', '펌핑', 0, 1)] }, shadow: [x => x.add([x.self], { ap: 1 })] });
// 섀도우오라(1속성소울): 금욕 1턴 (같은 글: 08359~)
reg('08352 08353 08354 08355 08356 08357 08358', { ab: { sh: [sh('금욕', '오라', 1, 0)] }, shadow: [x => x.status([x.self], '금욕', 1)] });
// 여왕엘류이드 섀도우오라(환상) ●+++
const mirage = x => {
  const id = 'U05934', H = x.me.hand, i = H.findIndex(h => h && h.id !== id); if (i < 0) return false;
  x.setHand(x.me, i, { id, k: x.S.uid++, made: true });
  const t = x.B.find(u => !(u.st || []).some(s => s.name === '중급망각')); if (t) x.status([t], '중급망각', 3);
};
const inc = { b: 3, o: 0 };
reg('07281', { ab: { sh: [sh('변화', '오라', 1, 0, inc), sh('환상', '오라', 1, 0, inc)] } });
reg('08174', { ab: { sh: [sh('불안정한힘', '오라', 2, 0, { b: 2, o: 0 }), sh('환상', '오라', 1, 0, inc)] } });
// 트레져헌팅 섀도우: 글에 비용이 없는 샌디로키아는 같은 능력의 다른 카드(○○)를 따름(추정)
reg('07325', { ab: { sh: [sh('트레져헌팅', '오라', 0, 2)] }, shadow: [x => x.status([x.self], '트레져헌팅', 2)] });
// 섀도우오라(전의상실): ▲ 기호가 있는 적 1의 ▲만. 이미 없앤 유닛은 건너뜀
const demoralize = x => { const u = x.B.find(u => ['ap', 'dp', 'hp'].some(k => x.symOf(u, k) === '▲')); if (!u) return false; x.symOp([u], 'remove_symbol', 'symbol=▲', 'permanent'); };
reg('08230 08231 08232 08233 08234 08235 08236', { shadow: [demoralize] });
// 샤일루어비스 섀도우오라(그림자부활): 4턴, 바로 발동하지 않음
reg('07279', { shadow: [x => { const u = x.A.find(u => u !== x.self && !x.has(u, '부활의그림자')); if (!u) return false; u.st = u.st || []; if (u.st.length >= 3) u.st.shift(); u.st.push({ name: '부활의그림자', left: 4, src: 'U07279', eid: null, n: 0, total: 4 }); }] });
// 감마 섀도우오라(증거수집): 적 맨 뒤 유닛이 아이템이 없으면 증거자료 장착
const EVID = 'T_EVIDENCE';
reg('07582', { shadow: [x => {
  const u = x.B.at(-1); if (!u || u.item) return false;
  x.S.cards[EVID] = x.S.cards[EVID] || { t: 'I', n: '증거자료', at: '없음', race: '없음', aff: '없음', lv: 1, cost: { a: {}, t: 1 }, eq: ['만능'], st: '0 / 0 / 0' };
  x.S.effects[EVID] = x.S.effects[EVID] || []; x.equip(u, EVID);
}] });
// 전쟁의여신 섀도우오라 2종
reg('07336', { shadow: [
  x => {
    const u = x.self; if (!u.item) return false; x.breakItem(u);
    u.mods = u.mods.filter(m => ['aura', 'syn', 'st'].includes(m.src) || !['ap', 'hp'].includes(m.s)); u.dmg = 0; u.apDmg = 0;
    if (x.up(u) > 0) u.upd = (u.upd || 0) - 1;
    x.addT([u], { ap: 2, hp: 2 }, 'permanent');
  },
  x => { for (const h of x.me.hand) if (h && 'UI'.includes(x.card(h).t)) { const c = h.costOv || x.card(h).cost || { a: {}, t: 0 }; if (c.t <= 1) continue; const a = { ...c.a }, col = Object.values(a).reduce((n, v) => n + v, 0); if (c.t <= col) { const k = Object.keys(a).find(k => a[k] > 0); if (k) a[k]--; } h.costOv = { a, t: c.t - 1 }; } },
] });
export const SHADOW_ADD = { U07281: [1, mirage], U08174: [1, mirage] };
export default P;
