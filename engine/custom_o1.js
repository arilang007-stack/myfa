// 12-25 원작 클라이언트 코드에서 확인한 효과(보류 카드). 다른 파일을 import하지 않음(도우미 x만 사용)
const P = {};
const NO = { U: 100000, I: 200000, M: 300000, E: 400000 };
const num = id => { const t = NO[id[0]], n = +id.slice(1); return t && n ? t + n : 0; };
const field = Q => Q.field.filter(Boolean);
const fresh = (x, id, o) => ({ id, k: x.S.uid++, made: true, ...o });

// 사랑의묘약: 판 상태로 14종 중 하나. 앞 7종은 수줍은고백, 뒤 7종은 조롱공격을 영구히 얻음
const POTION = ['U00566', 'U01346', 'U03075', 'U03206', 'U02098', 'U01031', 'U02611', 'U01218', 'U00707', 'U02285', 'U02639', 'U00823', 'U01178', 'U00599'];
const potion = x => {
  const g = x.me.grave.length;
  const n = (field(x.me).length + x.selfOut() + x.foe.back.length + field(x.foe).reduce((s, v) => s + num(v.card.id), 0) + g % 10 + g) % 14;
  const u = x.summonAt(POTION[n], 'next');
  if (u) { if (n < 7) x.grantOwn([u], '수줍은고백', true, Infinity); else x.grant([u], '조롱공격', 'permanent'); }
};

// 수줍은고백(AP 1 이상): 적 필드 최고 레벨 유닛 1에게 초콜릿 장착
P.M01616 = Object.assign(potion, { skills: { 수줍은고백: { on_attack: x => { const top = Math.max(...x.B.map(u => u.lv)), t = x.B.find(u => u.lv === top); if (x.ap >= 1 && t) x.equip(t, x.idOf('초콜릿', 'I')); } } } });

// 빅뱅: 아군 백필드 생성 유소울이 가장 많은 속성 하나 → 그 유닛 / 2속성 동률 → 공정한수호자 / 3속성 이상 → 심판자 / 유소울 없음 → 차원의괴수
const BANG = { 암흑: 'U06498', 불: 'U06499', 물: 'U06500', 숲: 'U06501', 금속: 'U06502', 대지: 'U06503', 빛: 'U06504' };
P.M03057 = x => {
  const s = {}; for (const L of x.me.back) for (const [k, v] of Object.entries(x.prod(L).a || {})) if (v > 0) s[k] = (s[k] || 0) + v;
  const top = Math.max(0, ...Object.values(s)), k = Object.keys(s).filter(a => s[a] === top);
  const u = x.summonAt(!k.length ? 'U06507' : k.length >= 3 ? 'U06506' : k.length === 2 ? 'U06505' : BANG[k[0]], 'next');
  if (u && x.B.length >= 2 && (x.card(u.card).up || 0) + (u.upd || 0) > 0) { u.upd = (u.upd || 0) - 1; u.lv -= 1; }
};

// 일곱검의주인: 25종 중 하나 장착(있던 아이템은 소각장). 이번 공격 데미지에는 새 아이템 수치가 들어가지 않음
const SWORDS = 'I00021 I00033 I00115 I00171 I00207 I00284 I00468 I00498 I00545 I00552 I00569 I00673 I00659 I00738 I00768 I00820 I00871 I00899 I01048 I01095 I01323 I01339 I01347 I01357 I01437'.split(' ');
const sword = x => { if (x.ap >= 1) x.equip(x.self, SWORDS[Math.floor(x.S.rng.next() * SWORDS.length)]); };
P.U06858 = { drop: ['on_attack'], atkHit: sword, skills: { 일곱검의주인: { on_attack_post: sword } }, shadow: [x => x.grantOwn([x.self], '일곱검의주인')] };

// 아레아 7종: 공격기술 '히어로'(공격시 그 히어로 카운터 +1)
for (const [i, n] of ['다크', '파이어', '워터', '포레스', '메탈', '어스', '홀리'].entries()) P['U0863' + (3 + i)] = { drop: ['unknown'], atkHit: x => x.hero(n + '아레아') };

// 오르브웨크
const special = s => String(s || '').split('/').filter(v => v && !['일반공격', '일반방어', '없음'].includes(v)).length;
const strip = u => { u.st = []; u.mods = u.mods.filter(m => m.src !== 'st'); u.stCoin = null; u.stCoinSet = null; };
P.U06793 = {
  drop: ['unknown'],
  // 혼돈의주관자(AP 1 이상): 기술파괴 + 킬 1 이상 상대 상태 제거 + 킬 2 이상 상대 능력 제거 + 킬 3 이상 적 행동가능 다음 유닛 AP/HP-1(4 이상 -2) + 킬 5 이상 차원의균열·사호노폭발
  atkSeal: x => {
    const t = x.other, k = x.self.kills || 0; if (x.ap < 1 || !t) return;
    x.fx.bonus += t.sealed || t.noAbility ? 0 : special(x.skill(t));
    t.sealed = t.sealed || 'turn';
    if (k >= 1) strip(t);
    if (k >= 2) t.noAbility = true;
    if (k >= 3) { const v = x.B.find(v => v.slot > t.slot && !v.acted && !x.stun(v)), n = k >= 4 ? 2 : 1; if (v) x.add([v], { ap: -n, hp: -n }); }
    if (k < 5) return;
    const RIFT = 'L00121', BLAST = 'M01920', has = L => L.some(c => c && c.id === BLAST);
    if (x.me.back.some(L => L.id === RIFT)) {
      if (has(field(x.me).map(v => v.card)) || has(x.me.hand) || has(x.me.grave)) return;
      const i = x.me.hand.findIndex(Boolean); if (i < 0) return;
      x.me.grave.push(x.me.hand[i]); x.setHand(x.me, i, fresh(x, BLAST));
    } else {
      const i = x.me.back.findIndex(L => (x.card(L).lp || 0) >= 2); if (i < 0) return;
      x.me.grave.push(x.me.back[i]); x.me.back[i] = fresh(x, RIFT);
    }
  },
  // 균열의방관자: 자신 파괴시, 킬 2 이하이고 아군 핸드 1번 칸에 카드가 있으면 그 카드를 소각장으로 보내고 그 자리에 자신(원본, 킬 수 유지)을 생성
  selfDie: x => {
    const k = x.self.kills || 0, h = x.me.hand[0]; if (k > 2 || !h) return;
    x.ungrave(x.self.card); x.me.grave.push(h);
    x.setHand(x.me, 0, fresh(x, x.self.card.id, k ? { hkills: k } : {}));
  },
};
// 라이트닝어택(글과 원작 코드가 달라 원작을 따름, 12-25 사용자 기준): 아군 필드에 유니콘 유닛 1 이상이면
//  적 특수기술 유닛 전체 감전 2턴(핸드 유닛이 1장 이상이고 모두 유니콘이면 3턴, 필드는 안 봄)
//  + 핸드 유니콘의벼락 1장(2레벨 이상)의 빛소울·레벨 -1 + 3레벨 이상으로 썼으면 핸드 1번 칸을 공격턴 2레벨 라이트닝어택으로 교체
P.M02901 = x => {
  if (!x.A.some(u => x.d(u).race === '유니콘')) return;
  const H = x.me.hand, units = H.filter(c => c && x.card(c).t === 'U'), all = units.length > 0 && units.every(c => (c.raceOv || x.card(c).race) === '유니콘');
  x.status(x.B.filter(u => special(x.skill(u)) > 0), '감전', all ? 3 : 2);
  const b = H.find(c => c && x.card(c).n === '유니콘의벼락');
  if (b) { const d = x.card(b), lv = b.lvOv ?? d.lv, c = b.costOv || d.cost; if (lv > 1 && (c.a.빛 || 0) > 0) Object.assign(b, { lvOv: lv - 1, lvPerm: true, costOv: { a: { ...c.a, 빛: c.a.빛 - 1 }, t: c.t - 1 } }); }
  if (x.srcLv() > 2 && H[0]) { const old = H[0], c = x.cardAt('M02901', 2); x.me.grave.push(old); x.setHand(x.me, 0, { ...c, k: x.S.uid++, made: true, lvPerm: true, tmOv: '공격' }); }
};
export default P;
