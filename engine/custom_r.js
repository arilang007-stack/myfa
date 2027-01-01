// R조: 아이템 직접 코드. x = effects.js itemApi (x.self = 장착 유닛, x.other = 전투 상대, x.ap = 전투 시작 AP, x.fx = 이번 공격)
// engine/custom_r.js로 두고 custom.js 병합 목록에 넣어 사용 (engine.patch 필요)

// ---------- 공통 ----------
const newCard = (x, id) => ({ id, k: x.S.uid++, made: true });
const colorless = at => !at || at === '무' || at === '없음';
const foeU = x => x.ap >= 1 && x.other && x.live(x.other) ? x.other : null;
const mod = (x, u, spec, perm = false) => { if (u && x.live(u)) for (const [s, d] of Object.entries(spec)) if (d) u.mods.push({ s, d, until: perm ? 'perm' : 'turn', post: !!u.flips, src: x.item }); };
const sum3 = (x, u) => x.raw(u, 'ap') + x.raw(u, 'dp') + x.st(u, 'hp');
const after = x => { const s = x.other ? x.other.slot : x.fx.foeSlot; return x.B.filter(u => u.slot > s); };
const nextAlly = (x, f = () => true) => x.A.find(u => u !== x.self && u.slot > x.self.slot && f(u));
const handAt = (x, P, f) => P.hand.findIndex(h => h && f(x.card(h), h));

// 상성(장착 유닛 이름이 상대 카드일 때): 장착 중 적용
const partner = (names, f, rk) => ({ passive: x => { if (names.includes(x.name) && (!rk || x.rk === rk)) f(x); } });
const partnerIds = (ids, f) => ({ passive: x => { if (ids.includes(x.id)) f(x); } });
const merge = (...L) => Object.assign({}, ...L);

// 아이템빌드업(핸드에서 직접 장착할 때만): 조건이 맞으면 ▼·★ 기호 영구 제거 후 상태
const buildup = (match, status, turns = 3, strip = true) => ({ on_equip: x => {
  if (!x.direct || !match(x.d(x.self), x)) return;
  if (strip) x.apply(x.self, 'remove_symbol', 'symbol=▼,★', 'permanent');
  x.status([x.self], status, turns);
} });
const clan = (...L) => buildup(d => L.includes(d.aff), '클랜');
const species = (race, turns = 3) => buildup(d => d.race === race, '스피시즈', turns);

// 핸드에 상대 속성별 1레벨 유닛으로 교체 (포밍트랜스)
const FORM = { 암흑: '드래곤투스렛', 불: '이블슬라임', 물: '그릭', 숲: '큐티모스', 금속: '블레이드벅스', 대지: '골렘', 빛: '일루젼플라이' };
const forming = x => {
  const o = foeU(x); if (!o || o.lv < x.self.lv) return;
  const name = FORM[x.d(o).at], id = name && x.idOf(name, 'U');
  if (id) x.morphTo(o, id);
};
const isUnit = (S, u, name) => S.cards[u.card.id].n === name;
// 상성일 때만 공격기술이 포밍트랜스로 바뀜. base = 상성이 아닐 때의 아이템 공격기술
const formItem = (name, base) => ({
  atkIf: (S, u) => !!base || isUnit(S, u, name),
  on_attack: x => { if (x.name !== name && base) base(x); },
  on_hit: x => { if (x.d(x.self).n === name) forming(x); },
});
const formOnly = name => ({ atkIf: (S, u) => isUnit(S, u, name), on_hit: forming });
const curse = x => { const o = foeU(x); if (o) mod(x, o, { ap: -2, dp: -2 }); };
const sightBreak = x => { const o = foeU(x); if (o && x.skill(o) !== '일반공격') x.apply(o, 'set_stats', 'ap=0;dp=0'); };

// 자폭공격: AP+DP+HP로 공격한 뒤 소멸
const selfBomb = { on_attack: x => { x.fx.power = sum3(x, x.self); }, on_hit: x => x.vanish([x.self]) };

// 특능교체: 해당 공격기술 보유 유닛에게 직접 장착하면 새 기술을 영구 부여
const teach = (have, name, skill) => ({ noSkill: true, skill, on_equip: x => {
  if (!x.direct) return;
  const sk = x.skill(x.self).split('/').map(s => s.replace(/(공격)?(기술|능력)$/, '$1'));
  if (have.some(h => sk.includes(h))) x.teach(name);
} });
const hpCoinRegen = { on_attack: x => mod(x, x.self, { hp: Math.min(3, x.coinN(x.self, 'hp')) }) };

// 기선제압 6종 공통: 장착 유닛의 유지비를 모두 유소울로(무속성은 NCS)
const noUpkeep = x => {
  const u = x.self;
  if (!colorless(x.d(u).at)) while (x.upkeep(u) > 0 && x.toColor(u));
  const n = x.upkeep(u); if (n > 0) { u.upd = (u.upd || 0) - n; u.upNcs = true; }
};

// 자이언트킬링(기술봉쇄는 엔진 행이 처리)
const giantKill = { on_destroy: x => { const k = x.killer; if (k && x.live(k) && sum3(x, k) > 20) x.kill([k]); } };

// 삼국지 특수: 속성에 따라 소속을 영구 변경하고 클랜 1턴(기호 유지)
const KINGDOM = { 암흑: '위나라', 불: '위나라', 물: '오나라', 빛: '오나라', 숲: '촉나라', 금속: '촉나라', 대지: '군웅', 무: '군웅', 없음: '군웅' };
const threeKingdoms = { on_equip: x => {
  const aff = KINGDOM[x.d(x.self).at]; if (!x.direct || !aff) return;
  x.self.affOv = aff; x.status([x.self], '클랜', 1);
} };

// 중급강화 부여 대상
const CHAMPIONS = ['칠흑의마도사', '홍염의검사', '환상의마법사', '신록의연주자', '강철의주술사', '광풍의투사', '섬광의기사', '마스터킬러', '정의의용사', '승리의기사', '임페라토르', '알수없는기사'];
const champion = buildup(d => CHAMPIONS.includes(d.n), '중급강화');

// 적 필드 최고레벨 유닛(같으면 앞쪽)에게 직접 장착 시 효과 + 요리사 상성
const top = x => x.B.length ? x.B.reduce((a, b) => b.lv > a.lv ? b : a) : null;
const cook = (chef, f) => merge(partner([chef], x => x.add({ ap: 1, hp: 1 })), { on_equip: x => { if (x.direct) f(x); } });

// 바이스서치
const VICE = ['U08603', 'U08604', 'U08605', 'U08606', 'U08607'];
const vice = { on_equip: x => {
  if (!x.direct) return;
  const isVice = id => VICE.includes(id);
  if (x.A.some(u => isVice(u.card.id)) || x.me.hand.some(h => h && isVice(h.id))) return;
  const i = x.me.grave.findLastIndex(c => isVice(c.id)); if (i < 0) return;
  const [c] = x.me.grave.splice(i, 1), item = x.self.item, slot = x.self.slot;
  x.morphTo(x.self, c.id);
  const u = x.me.field[slot], j = x.me.grave.indexOf(item);
  if (j >= 0) x.me.grave.splice(j, 1);
  if (u) x.equip(u, item.id);
} };

const symbolItem = { on_equip: x => x.apply(x.self, 'set_symbol', 'ap=▼1;dp=▼1;hp=▼1', 'while_equipped') };
const lionRevive = x => { x.addHand(x.me, newCard(x, x.self.card.id)); };

// 조건에 따른 소환(파괴시): 다음 위치
const summonNext = (x, id, o) => id ? x.summonAt(id, 'next', o) : null;

export default {
  // ---------- 상성 ----------
  I00023: partner(['스파이더퀸', '웹드래곤', '스파이더마담'], x => { x.add({ ap: 1, dp: 1 }); x.rate(0.05); }),
  I00047: partner(['리자드맨', '리자드맨궁수', '리자드워리어', '리자드커맨더', '리자드로드', '리자드랜서', '리자드모너치'], x => x.add({ ap: 1 })),
  I00075: partner(['하누마트', '파스주', '아그나슈', '파라오', '이집트매지션', '야누비스', '스핑크스'], x => x.add({ ap: 1 })),
  I00114: partner(['스피릿', '혼스피릿', '다크스피릿'], x => x.rate(0.05)),
  I00130: partner(['환영의주술사'], x => x.add({ ap: 2, hp: 1 }), 'N'),
  I00191: partner(['메탈버드', '메탈크로', '메탈브레이커'], x => x.add({ ap: 2, hp: 1 })),
  I00208: partner(['스켈톤', '켄타스켈톤', '마스터스켈톤', '다크스켈톤', '스켈톤커맨더', '스켈톤솔져', '제너럴스켈톤'], x => x.add({ ap: 1 })),
  I00217: partner(['빅앤트제너럴'], x => x.add({ ap: 1, dp: 1, hp: 1 })),
  I00256: partner(['이블크로우'], x => { x.add({ ap: 2, hp: 2 }); x.coin({ dp: -1 }); }, 'N'),
  I00976: partner(['브로큰노움'], x => x.add({ ap: 1, hp: 2 })),
  I00982: partner(['데블코볼드'], x => { x.add({ ap: 3, hp: 1 }); x.coin({ ap: 1 }); }, 'N'),
  I01002: partner(['영주'], x => x.add({ ap: 3, hp: 2 }), 'N'),
  I01074: partner(['호러브링거'], x => { x.add({ ap: 2, hp: 2 }); x.coin({ dp: -1 }); }, 'N'),
  I01079: partner(['태양신의전령'], x => { x.add({ ap: 1, dp: 1, hp: 1 }); x.coin({ ap: 1, dp: 1, hp: 1 }); }, 'N'),
  I01086: partner(['풀블룸만드라'], x => x.add({ ap: 2, hp: 1 }), 'N'),
  I01087: partner(['소드댄서'], x => { x.add({ hp: 1 }); x.coin({ ap: 1, dp: 1, hp: 1 }); }, 'N'),
  I01109: partner(['워락커맨더'], x => x.add({ dp: 1, hp: 3 }), 'N'),
  I01117: partner(['어스홀더'], x => { x.add({ ap: 1 }); x.coin({ ap: 1, dp: 1, hp: 1 }); }, 'N'),
  I01144: partner(['허밍세이렌'], x => { x.add({ ap: 1, hp: 1 }); x.coin({ ap: 1, dp: 1, hp: 1 }); }, 'N'),
  I01149: partner(['이블크로우'], x => { x.add({ ap: 2, hp: 2 }); x.coin({ dp: -1 }); }, 'N'),
  I01152: partner(['메탈팬더'], x => x.add({ dp: 1, hp: 3 }), 'N'),
  I01233: partner(['꼬마대장'], x => x.add({ ap: 1, hp: 1 })),
  I01262: partnerIds(['U00492', 'U04351'], x => { x.add({ ap: 1, hp: 1 }); x.coin({ hp: -1 }); }),
  I01263: partnerIds(['U00493', 'U04352'], x => { x.add({ ap: 1, hp: 1 }); x.coin({ dp: -1 }); }),
  I01264: partnerIds(['U00494', 'U04353'], x => x.add({ ap: 1, hp: 2 })),
  I01265: partnerIds(['U00495', 'U04354'], x => { x.add({ ap: 1, hp: 1 }); x.coin({ ap: 1 }); }),
  I01266: partnerIds(['U00496', 'U04355'], x => x.add({ ap: 2, hp: 1 })),
  I01267: partnerIds(['U00497'], x => x.add({ ap: 2, hp: 1 })),
  I01268: partnerIds(['U00498', 'U04357'], x => x.add({ ap: 1, hp: 2 })),
  I01289: partner(['야심찬군웅'], x => { x.coin({ ap: 1 }); x.rate(0.1); }, 'S'),
  I01338: partner(['젠'], x => x.add({ ap: 1 })),
  I01464: partner(['흉성의군주'], x => x.coin({ ap: 1, dp: 1, hp: 1 })),

  // ---------- 포밍트랜스 ----------
  I00491: formOnly('스카이키퍼'),
  I00616: formOnly('에코로드'),
  I00660: formOnly('퍼스트타임'),
  I00736: formOnly('타락한군주'),
  I00778: formItem('카핀페너메', curse),
  I00828: formItem('북해의왕', sightBreak),
  I00831: formOnly('미라쥐골렘'),

  // ---------- 아이템빌드업: 클랜·스피시즈 ----------
  I00308: clan('노블'), I00439: clan('드루이드'), I00566: species('고블린'), I00567: species('머메이드'),
  I00607: merge(clan('클레제스츄악'), { on_attack: x => { const o = foeU(x); if (o && (x.eq(o, '장비') || x.eq(o, '야수'))) x.status([o], '중급중독', 3); } }),
  I00611: species('크리처'), I00612: clan('샌드'),
  I01198: clan('네크로멘서'), I01199: species('엘레멘탈'), I01200: clan('미스트캐슬'), I01201: species('페어리'), I01202: clan('리빙'),
  I01203: species('자이언트'), I01204: species('유니콘'), I01205: species('에카마엘', 4),
  I01216: species('스켈톤'), I01217: clan('루나틱'), I01218: species('펭귄'), I01219: species('독'), I01220: clan('솔져'),
  I01221: species('놀'), I01222: clan('나이트'),
  I01349: species('뱀파이어'), I01350: clan('로그'), I01351: species('마린'), I01352: species('플랜트'), I01353: clan('칭고르'),
  I01354: clan('헬시리온'), I01355: species('엔젤'),
  I01411: species('아티팩트'), I01412: species('데몬'), I01413: species('스피릿'), I01414: species('버그'), I01415: species('애니멀'),
  I01416: species('비스트'), I01417: clan('빛바람용병단'), I01429: clan('그레미어'), I01433: clan('블라토브'), I01434: species('미어캣'),
  I01435: clan('마르힐라', '마르할라'), I01445: species('아바타', 4), I01446: species('휴먼', 4),
  I01498: species('라이칸스롭'), I01499: species('뮤턴트'), I01500: clan('위자드'), I01501: species('엘프'), I01502: clan('길단'),
  I01503: clan('사막왕국'), I01504: clan('트윙클'), I01517: clan('위나라'), I01518: clan('위나라'), I01519: clan('오나라'),
  I01520: clan('촉나라'), I01521: clan('촉나라'), I01522: clan('군웅'), I01523: clan('오나라'),
  I01563: clan('다크로어'), I01564: clan('연합국'), I01565: clan('크록스교국', '크룩스교국', '크롯스교국'), I01566: clan('클레제스츄악'),
  I01567: species('드래곤'), I01568: clan('샤먼'), I01569: species('머슈룸'), I01570: clan('칭고르'), I01571: clan('헬시리온'),
  I01572: clan('가드'), I01591: clan('위치'), I01592: clan('비슐로', '비슬로'), I01593: species('터틀'), I01594: species('애니멀'),
  I01595: clan('머시너리'), I01596: species('골렘'), I01597: clan('마법학교'), I01598: species('좀비'), I01599: species('몬스터'),
  I01600: species('일루젼'), I01601: species('호드'), I01602: species('크리처'), I01603: clan('샌드'), I01604: clan('프리스트'),
  I01747: clan('갬블러'), I01748: species('엘레멘탈'), I01749: clan('뮬도다'), I01750: species('프로그'), I01751: clan('농트'),
  I01752: clan('라티노반'), I01753: species('버드'),

  // ---------- 기술봉쇄 + 자이언트킬링 ----------
  I01402: merge(clan('그레미어'), giantKill), I01404: merge(species('머메이드'), giantKill), I01405: merge(clan('레인져'), giantKill),
  I01406: merge(clan('머시너리'), giantKill), I01407: merge(clan('브로커'), giantKill), I01408: merge(clan('프리스트'), giantKill),

  // ---------- 그 밖의 빌드업 ----------
  I01395: { ...buildup((d) => d.aff === '위치' && colorless(d.at), '중급생명회복', Infinity, false), rows: L => L.filter(r => !(r[1] || '').includes('중급생명회복 상태 보유')) },   // 상태가 이미 HP+2를 주므로 같은 내용의 행은 뺌
  I01443: buildup(d => colorless(d.at), '하급스트랭스', Infinity, false),
  I01436: champion, I01437: champion, I01438: champion, I01439: champion, I01440: champion, I01441: champion, I01442: champion,
  I01573: threeKingdoms, I01574: threeKingdoms, I01575: threeKingdoms, I01576: threeKingdoms, I01577: threeKingdoms,
  I01578: threeKingdoms, I01579: threeKingdoms, I01580: threeKingdoms,
  I01206: { on_equip: x => { if (x.direct) x.me.lp = Math.max(0, x.me.lp - 1); } },
  I01207: { on_equip: x => {
    if (!x.direct) return;
    const i = x.me.back.findLastIndex(c => !x.card(c).lp), id = x.idOf('차원의균열', 'L');
    if (i >= 0 && id) x.me.back[i].id = id;
  } },

  // ---------- 특능교체 ----------
  I01208: teach(['자폭공격'], '연쇄폭발', { on_attack: x => {
    const L = x.B.slice(0, 3); x.pool(L, sum3(x, x.self), 'DP→HP'); x.reap(L); x.vanish([x.self]);
  } }),
  I01209: teach(['화염공격'], '화염확산', { on_attack: x => { const o = foeU(x); if (o) mod(x, o, x.has(o, '킨들링') ? { ap: -2, dp: -2, hp: -2 } : { dp: -2 }); } }),
  I01210: teach(['약화공격'], '집단약화', { on_attack: x => { if (x.ap >= 1) x.add(x.B, { ap: -1, dp: -1 }); } }),
  I01211: teach(['재생공격', '재생'], '강한재생', hpCoinRegen),
  I01212: teach(['강철화', '강철화공격'], '아이언클래드', { on_attack: x => {
    if (x.ap < 2) return; const n = Math.floor((x.hand(x.me).length) / 2); mod(x, x.self, { ap: -2, dp: n, hp: n });
  } }),
  I01213: teach(['관통공격'], '포인트블랭크', { on_hit: x => {
    const o = foeU(x); if (x.ap < 2 || !x.fx.through) return; x.fx.noCounter = true; if (o) mod(x, o, { dp: -x.st(x.self, 'ap') });
  } }),
  I01214: teach(['어택브레스', '디펜브레스'], '블레스', { on_attack: x => {
    if (x.ap < 1) return;
    const i = handAt(x, x.me, d => d.t === 'U'); if (i < 0) return;
    const h = x.me.hand[i]; h.hm = [...(h.hm || []), { s: 'ap', d: 1 }, { s: 'dp', d: 1 }, { s: 'hp', d: 1 }];
  } }),

  // ---------- 응축 부여 + 궁극기 ----------
  I01356: {
    on_equip: x => { if (x.direct) x.status([x.self], '응축', 2); },
    on_soul_cost: () => {},                                   // 전환은 응축 상태가 처리
    passive: x => { if (x.name === '전쟁의여신') x.coin({ dp: 1 }); },
    on_defend: x => {
      const i = handAt(x, x.me, () => true);
      if (i >= 0) { x.me.deck.unshift(x.me.hand[i]); x.me.hand[i] = null; }
      x.fx.reduce += x.hand(x.me).length;
    },
  },
  I01357: {
    on_equip: x => { if (x.direct) x.status([x.self], '응축', 2); },
    on_soul_cost: () => {},
    passive: x => { if (x.name === '전쟁의여신') x.coin({ hp: 1 }); },
    on_attack: x => {
      if (x.ap < 1) return;
      const i = handAt(x, x.foe, () => true);
      if (i >= 0) { x.foe.deck.unshift(x.foe.hand[i]); x.foe.hand[i] = null; }
      x.fx.power = x.st(x.self, 'ap') + x.hand(x.foe).length;
    },
  },

  // ---------- 유지비 → 유소울 + 기선제압 ----------
  I01358: { on_equip: noUpkeep, on_attack: x => {
    if (x.ap < 2) return; const n = Math.floor(x.st(x.self, 'ap') / 2), t = after(x).slice(0, 1);
    mod(x, x.self, { ap: -n }); x.dmg(t, n); x.reap(t);
  } },
  I01359: { on_equip: noUpkeep },
  I01361: merge({ on_equip: noUpkeep }, hpCoinRegen),
  I01362: { on_equip: noUpkeep },
  I01363: { on_equip: noUpkeep },
  I01364: { on_equip: noUpkeep },

  // ---------- 요리 ----------
  I01713: cook('배합술사', x => { const t = top(x); if (t) x.set([t], { ap: x.part(t, 'ap', 2, Math.ceil), hp: Math.ceil(x.st(t, 'hp') / 2) }); }),
  I01714: cook('악마요리사', x => { const t = top(x); if (t) x.add([t], { dp: -x.st(t, 'ap') }); }),
  I01715: cook('거북요리사', x => { const t = top(x); if (!t) return; while (x.toNeutral(t)); const n = t.lv - x.up(t); if (n > 0) { t.upd = (t.upd || 0) + n; t.soulOv = { a: {}, t: t.lv }; } }),   // NCS도 유지비로
  I01717: { on_equip: x => {
    if (!x.direct) return;
    const i = handAt(x, x.me, d => d.t === 'U');
    if (i >= 0) { const h = x.me.hand[i]; h.hm = [...(h.hm || []), { s: 'ap', d: 3 }]; }
    x.add(x.A.slice(0, 1), { ap: 3 });
  } },
  I01719: cook('은혜의신관', x => { const t = top(x); if (t) x.add([t], { ap: -t.lv }); }),
  I01729: { on_equip: x => { if (x.direct && x.upkeep(x.self) > 0) x.self.upd = (x.self.upd || 0) - 1; } },
  I01738: { on_equip: x => {
    if (!x.direct) return;
    const u = x.self, saved = u.mods; u.mods = saved.filter(m => m.src !== x.item);
    const ap = x.st(u, 'ap'), hp = x.st(u, 'hp'); u.mods = saved;
    const dark = x.d(u).n === '다크트루퍼';
    x.add([u], dark ? { ap, hp } : { ap });
    if (dark) x.apply(u, 'modify_level', `level=+${u.lv}`, 'n_turns:1');
  } },
  I01739: { on_equip: x => {
    if (!x.direct) return;
    const k = x.soul(x.self); let n = 0, left = Object.values(k.a).reduce((a, b) => a + b, 0);
    const min = x.upkeep(x.self) > 0 ? 0 : 1;   // 유지비가 있으면 유소울을 전부, 없으면 1개만 남김(원작)
    for (const at in k.a) while (k.a[at] > 0 && left > min) { k.a[at]--; k.t--; left--; n++; }
    if (n) x.setSoul(x.self, k);
    const count = x.d(x.self).n === '다크트루퍼' ? x.empty(x.me) : n;
    if (count) x.make('어둠기사', 'empty', count);
  } },
  I01630: { on_equip: x => { if (x.direct) x.make('칠색조의가호', 'empty', 1); } },

  // ---------- 바이스 ----------
  I01734: vice, I01735: vice, I01736: vice, I01737: vice,

  // ---------- 공격기술 ----------
  I00239: { on_hit: x => { const o = foeU(x); if (o) x.apply(o, 'flip_symbol', 'dp=반대 기호'); } },
  I00294: { on_attack: x => { const n = x.A.filter(u => u !== x.self && x.d(u).n === x.d(x.self).n).length; mod(x, x.self, { ap: n }); } },
  I00342: selfBomb, I00772: selfBomb, I00777: selfBomb, I00844: selfBomb,
  I00578: { on_attack: x => { if (x.ap >= 1) x.make('무지개발산', 'last', 1); } },
  I00610: { on_attack: x => { const o = foeU(x); if (o) x.fx.power = x.st(o, 'hp'); } },
  I00641: { on_attack: x => {
    if (x.ap < 1) return;
    const i = handAt(x, x.me, () => true); if (i < 0) return;
    const L = Object.keys(x.S.cards).filter(k => { const d = x.S.cards[k]; return d.t === 'M' && !Object.values(d.cost?.a || {}).some(n => n > 0); });
    if (L.length) x.setHand(x.me, i, newCard(x, L[Math.floor(x.S.rng.next() * L.length)]));
  } },
  I00853: { on_attack: x => {
    const o = foeU(x); if (!o) return;
    const n = Math.min(x.st(o, 'ap'), Math.ceil(x.st(x.self, 'ap') / 2));
    mod(x, o, { ap: -n }); mod(x, x.self, { ap: n });
  } },
  I00875: { on_attack: x => {
    if (x.ap < 1) return;
    const a = x.handEmpty(x.me), b = x.handEmpty(x.foe), id = x.idOf('성탄절선물', 'I');
    for (const P of a < b ? [x.me] : b < a ? [x.foe] : [x.me, x.foe]) x.addHand(P, newCard(x, id));
  } },
  I00988: { on_attack: x => {
    if (x.ap < 1) return;
    x.fx.power = x.hand(x.foe).length; x.set([x.self], { hp: x.hand(x.me).length });
  } },
  I01022: { on_attack: x => {
    const d = x.st(x.self, 'dp'); if (x.ap < 1 || d < 1) return;
    x.set([x.self], { dp: 0 }); mod(x, x.self, { hp: d + 1 });
  } },
  I01048: {
    on_attack: x => { const o = foeU(x); if (o) x.fx.power = x.st(x.self, 'ap') + x.neutral(o); },
    passive: x => { if (x.name === '고대의기사') x.add({ dp: 1 }); },
  },
  I01065: { on_attack: x => { x.fx.power = x.raw(x.self, 'ap') + x.raw(x.self, 'dp'); } },
  I01133: { on_attack: x => { const o = foeU(x); if (o) x.fx.power = x.st(x.self, 'ap') + x.neutral(o); } },
  I01142: { on_attack: x => { if (x.ap >= 1) x.fx.power = Math.max(0, x.st(x.self, 'ap') - 1) * 2; } },
  I01158: { on_attack_post: x => {   // 데미지를 준 뒤에 빙결(빙결의 DP 증가가 이번 데미지를 막지 않음)
    const o = foeU(x); if (!o || x.ap < 1) return;
    const next = x.has(o, '상급빙결') || x.has(o, '중급빙결') ? '상급빙결' : x.has(o, '하급빙결') ? '중급빙결' : '하급빙결';
    o.st = (o.st || []).filter(s => !/빙결$/.test(s.name));
    x.status([o], next, 2);
  } },
  I01161: { on_attack: x => { const o = foeU(x); if (o && (x.colored(o) === 0 || x.neutral(o) === 0)) x.kill([o]); } },
  I01422: { on_attack: x => {
    const n = (x.self.flips || []).filter(Boolean).length;
    const i = handAt(x, x.foe, (d, h) => d.t !== 'L' && (h.lvOv ?? d.lv) === n);
    if (i >= 0) x.addHand(x.me, newCard(x, x.foe.hand[i].id));
  } },
  I01514: { on_attack: x => {
    const h = x.me.hand[0]; if (x.ap < 1 || !h) return;
    const d = x.card(h); if (d.t !== 'U' || d.at !== '대지') return;
    const n = Math.min(4, x.base(d).dp + 1); mod(x, x.self, { ap: n, hp: n });
  } },
  I01698: { on_attack: x => { const o = foeU(x); if (o) x.fx.power = x.st(o, 'ap'); } },

  // ---------- 처치 ----------
  I01104: { on_kill: x => {
    const map = { 암흑: 'I01097', 불: 'I01098', 물: 'I01099', 숲: 'I01100', 금속: 'I01101', 대지: 'I01102', 빛: 'I01103' };
    const u = nextAlly(x, u => !u.item), id = u && map[x.d(u).at];
    if (id) x.equip(u, id);
  } },
  I00806: { on_kill: x => {
    const i = handAt(x, x.me, d => d.t === 'U'); if (i >= 0 && !x.me.hand[i].gear) x.me.hand[i].gear = x.item;
  } },
  I00867: { on_kill: x => {
    if (!x.other || x.me.grave.length < 4) return;
    x.burn(x.me, () => true, 4);
    const before = new Set(x.A);
    x.make(x.other.lv % 2 ? '암흑광신도' : '다크템플러', 'next', 1);
    const u = x.me.field.find(u => u && u.kind === 'U' && !before.has(u) && u !== x.self);
    if (u) x.equip(u, x.idOf('마왕의홀', 'I'));
  } },
  I00868: { on_kill: x => { if (x.other) x.make(x.other.lv <= x.self.lv ? '파이어볼' : '파이어링', 'last', 1, true); } },
  I00869: { on_kill: x => {
    const i = handAt(x, x.foe, d => d.t === 'M'), mine = x.me.hand.find(Boolean);
    if (i >= 0 && mine) x.setHand(x.foe, i, newCard(x, mine.id));
  } },
  I00870: { on_kill: x => { const u = after(x).find(u => !x.stun(u) && !u.acted && !x.eq(u, '야수')); if (u) x.morph([u], '마법개구리'); } },
  I00871: { on_kill: x => {
    const L = ['킬러나이프', '크로스보우', '핼버드', '캐논', '미스릴갑옷', '투석기', '발리스타', '목조전차'];
    const u = nextAlly(x, u => !u.item && !x.stun(u));
    if (u) x.equip(u, x.idOf(L[Math.min(7, Math.max(0, x.self.kills - 1))], 'I'));
  } },
  I00872: { on_kill: x => {
    const c = x.me.back[(x.turn % 10) - 1], id = x.idOf('기암절벽', 'L');
    if (c && id) c.id = id;
  } },
  I00971: { on_kill: x => { if (x.other && x.other.lv <= 2) mod(x, x.self, { hp: Math.max(0, x.fx.hpDmg - (x.fx.overkill || 0)) }); } },

  // ---------- 파괴·방어 ----------
  I00363: { on_destroy: x => { const n = x.burn(x.me, d => d.t === 'U', 999); x.me.nextSoul.t += n; } },
  I00364: { on_destroy: x => { x.make('파이어볼', 'next', 1); } },
  I00365: { on_destroy: x => { const u = x.B.find(u => !x.stun(u) && !u.acted); if (u) x.status([u], '행동불능', 1); } },
  I00367: { on_destroy: x => x.land(x.foe) },
  I00368: { on_destroy: lionRevive },
  I00873: { on_destroy: x => { if (x.killer) x.morph([x.killer], '평화의비둘기'); } },
  I00893: { on_destroy: x => { if (x.why !== 'status' && x.landAt(x.me, '숲')) x.summonAt(x.self.card.id, 'last'); } },
  I00924: { on_destroy: x => { const u = nextAlly(x, u => x.d(u).at === '금속' && !x.stun(u) && !u.acted); if (u) x.regive(x.self.item, [u]); } },
  I01171: { on_destroy: x => x.status(x.A.filter(u => u !== x.self && u.lv <= x.self.lv), '광폭화', 2) },
  I01172: { on_destroy: x => {
    const id = x.idOf('풍생수', 'U'), t = x.S.cards[id].cost?.t || 0;
    const a = summonNext(x, id); if (a) x.setSoul(a, { a: { 물: t }, t });
    const slot = x.foe.field.findIndex((u, i) => !u && i > x.self.slot);
    const b = slot >= 0 ? x.summonOn(x.foe, id, slot) : null; if (b) x.setSoul(b, { a: {}, t });
  } },
  I01173: { on_destroy: x => { if (x.me.back.length < x.foe.back.length) { x.land(x.foe); x.newLand(x.me, '넝쿨숲'); } } },
  I01175: { on_destroy: x => x.status(x.A.filter(u => u !== x.self && u.lv <= x.self.lv), '훈련', 2) },
  I01382: { on_destroy: x => {
    if (!x.back(x.me, '불지옥의계곡')) return;
    x.swapLand(x.me, '불지옥의계곡', '용암동굴입구');
    const u = x.summonAt(x.idOf('헬피닉스', 'U'), 'next'); if (u) x.status([u], '열사', 2);
  } },
  I01383: { on_destroy: x => {
    const n = x.handEmpty(x.me);
    const u = summonNext(x, n === 0 ? 'U04642' : n <= 2 ? 'U05579' : n <= 4 ? 'U03946' : 'U03547');
    if (u && n >= 5) x.reshape(u, '6 / 1 / 6', '+2C2 / +C1 / 0');
  } },
  I01384: { on_destroy: x => {
    const n = x.back(x.me, '동물의휴식처');
    if (n) summonNext(x, ['U02643', 'U01289', 'U02924', 'U04078'][Math.min(4, n) - 1]);
  } },
  I01385: { on_destroy: x => {
    if (!x.me.grave.some(c => x.card(c).t === 'I' && c !== x.self.item)) return;
    const u = summonNext(x, x.idOf('클락아울', 'U')); if (u) x.equip(u, x.idOf('수리도구', 'I'));
  } },
  I01386: { on_destroy: x => { summonNext(x, ['U04247', 'U03969', 'U01297', 'U06230'][Math.min(3, x.me.lp)]); } },
  I01387: { on_destroy: x => {
    const h = x.foe.hand[0]; if (!h) return;
    summonNext(x, ['숲', '금속', '빛', '무', '없음'].includes(x.card(h).at) ? 'U00887' : 'U04097');
  } },
  I01409: { on_destroy: x => {
    const u = x.summonAt('U06594', 'last');
    if (u) u.gsk = { name: '일반공격', rows: [], atk: true, left: Infinity, src: null };
  } },
  I00524: { on_defend: x => { if (x.other && x.st(x.other, 'ap') % 2 === 0) x.fx.reduce += 1e6; } },
  I00525: { on_defend: x => {
    const o = x.other; if (!o) return;
    const L = x.B.filter(u => u !== o), n = x.coins(o); x.dmg(L, n); x.reap(L);
  } },
  I00526: { on_defend: x => { const n = x.B.filter(u => x.skill(u) !== '일반공격').length; mod(x, x.self, { ap: n, hp: n }); } },
  I00527: { on_defend: x => mod(x, x.self, { hp: (x.self.flips || []).filter(Boolean).length }) },
  I00529: { on_defend: x => { if (x.other && x.self.lv > x.other.lv) x.fx.reduce += x.self.lv - x.other.lv; } },
  I00530: { on_defend: x => { if (x.other && x.raw(x.other, 'ap') <= Math.floor((x.raw(x.self, 'dp') + x.st(x.self, 'hp')) / 2)) x.fx.reduce += 1e6; } },
  I00562: { on_damaged: x => { if (x.live(x.self)) { x.status([x.self], '행동불능', 1); x.toBack([x.self]); } } },
  I01508: { on_destroy: x => {
    let n = x.self.kills || 0; const id = x.idOf('성탄절선물', 'I');
    x.foe.hand.forEach((h, i) => { if (h && n > 0) { x.setHand(x.foe, i, newCard(x, id)); n--; } });
  } },
  I01509: { on_defend: x => {
    const o = x.other; if (!o || !x.live(o)) return;
    o.atOv = '암흑';
    const n = Math.max(1, Math.ceil(x.upkeep(o) / 2)); mod(x, o, { ap: -n, hp: -n });
  } },
  I01510: { on_destroy: x => { summonNext(x, 'U07201'); } },
  I01512: { on_defend: x => { x.fx.reduce += Math.floor(x.back(x.me, '꽃밭') / 2); } },
  I01547: { on_destroy: x => {
    const k = x.soul(x.self);
    for (const [at, n] of Object.entries(k.a)) x.me.nextSoul.a[at] = (x.me.nextSoul.a[at] || 0) + n;
    x.me.nextSoul.t += k.t;
  } },
  I01548: { on_destroy: x => { const u = x.B.find(u => !x.stun(u) && !u.acted); if (u) x.status([u], '행동불능', 1); } },
  I01554: { on_defend: x => {
    const n = x.hand(x.me).length;
    if (x.raw(x.self, 'ap') === n || x.st(x.self, 'hp') === n) mod(x, x.self, { ap: Math.ceil(n / 2), hp: Math.ceil(n / 2) });
  } },
  I01614: { on_destroy: x => {
    const u = x.summonAt('U03508', 'last', { stun: true, ncs: true });
    if (u) { u.lv = 1; x.reshape(u, '4 / 0 / 3', '-C2 / 0 / -C1'); x.setSoul(u, { a: {}, t: 1 }); }
  } },
  I01639: { on_destroy: x => {
    const u = x.summonAt(x.self.card.id, 'last', { stun: true });
    if (u) u.gsk = { name: '일반공격', rows: [], atk: true, left: Infinity, src: null };
  } },
  I01712: { on_destroy: x => { const u = nextAlly(x); if (u) x.regive(x.self.item, [u]); } },
  I01731: merge(symbolItem, { on_destroy: lionRevive }),
  I01733: symbolItem,
};
