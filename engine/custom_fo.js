import { openNext } from './nextslot.js';
// O 점검 수정분: custom.js에 키 단위로 덮어씀 (CUSTOM[id] = { ...CUSTOM[id], ...fix[id] })
const K3 = ['ap', 'dp', 'hp'];
const FIX = {};
// E00156: 핸드 유닛에 준 일반공격도 (필드에 나온) 1턴만
FIX.E00156 = { on: x => {
  const u = x.su; if (!u) return;
  const k = x.kind(u);
  x.grant(x.B.filter(v => v !== u && x.kind(v) !== k), '일반공격');
  for (const h of x.foe.hand) if (h && x.card(h).t === 'U' && [...(x.card(h).eq || [])].sort().join() !== k) h.gsk = { name: '일반공격', rows: [], atk: true, left: 1, src: null };
} };
// E00204: 코인 변화는 그 턴만
FIX.E00204 = { on: x => {
  const u = x.su; if (!u || x.d(u).aff !== '파이레트') return;
  x.coinTurn([u], () => null);
  x.coinTurn(x.B.filter(v => v !== u).slice(0, 2), (c, k) => (k === 'dp' || !c ? c : { ...c, op: '-' }));
} };
// E00262: 기호 제거·코인 부호는 그 턴만
FIX.E00262 = { on: x => {
  const u = x.su; if (!u || x.d(u).aff !== '클레제스츄악') return;
  x.apply(u, 'remove_symbol', 'symbol=▼,★,▲');
  x.coinTurn([u], c => (c && c.op !== '+' ? { ...c, op: '+' } : c));
  const last = x.B.at(-1); if (last) x.hp([last], Math.floor(x.st(u, 'ap') / 2));
} };
// E00298: 공격코인 =C1은 그 턴만
FIX.E00298 = { on: x => {
  const c = x.side.field[x.slot]; if (c?.kind !== 'U') return;
  const L = x.A.slice(0, 2);
  x.coinTurn(L, (cell, k) => (k === 'ap' ? { op: '=', per: 1, n: 1 } : cell));
  x.grant(L, '타임어택');
} };
// E00269: 리빙 목록 (U04313은 3레벨, U03368 메탈워치캣 누락)
const LIVING = { 1: ['U00059', 'U00061', 'U00346', 'U02248', 'U02498', 'U02647'], 2: ['U00144', 'U00824', 'U01065', 'U01463', 'U01702', 'U02598', 'U02763', 'U02878', 'U03368'], 3: ['U00630', 'U00726', 'U03087', 'U03480', 'U03725', 'U04313'], 4: ['U03036', 'U03500'], 5: ['U04310'], 6: ['U01513'] };
FIX.E00269 = { on: x => {
  const u = x.su; if (!u?.item) return;
  const lv = x.ilv(u); x.breakItem(u);
  const L = LIVING[lv], id = L && L[Math.floor(x.S.rng.next() * L.length)];
  const at = openNext(x, x.me.field);
  if (id && at >= 0) x.summonOn(x.me, id, at);
} };
// E00400: 코인 +로 변경은 그 턴만, -뿐 아니라 ×·=도 +로
FIX.E00400 = { on: x => {
  const u = x.su; if (!u || x.d(u).aff !== '가드') return;
  x.coinTurn([u], (c, k) => (k !== 'dp' && c && c.op !== '+' ? { ...c, op: '+' } : c));
  x.add([u], { ap: 1, hp: 1 });
  const e = x.entry(), s = x.slot + 1; if (!e || e.keep <= 0 || s >= x.side.ench.length) return;
  const st = x.side.ench[x.slot]; st.splice(st.indexOf(e), 1); x.side.ench[s].push(e); e.ok = false;
} };
// E00462: 마법일 때는 적 핸드+필드의 펭귄 수 (필드 누락)
FIX.E00462 = { on: x => {
  const c = x.side.field[x.slot]; if (!c) return;
  const f = x.B.filter(e => x.d(e).race === '펭귄').length;
  const n = c.kind === 'U' ? f : f + x.hand(x.foe).filter(d => d.t === 'U' && d.race === '펭귄').length;
  if (!n) return;
  const F = x.foe.field, old = new Set(F);
  x.make('펭귄솔져', 'last', 1, false, x.foe.i);
  const t = F.find(o => o && !old.has(o)); if (t) { Object.assign(t.base, { ap: n, hp: n }); x.toBack([]); }
} };
// E00496: 기호 제거는 그 턴만
FIX.E00496 = { on: x => {
  const u = x.su; if (!u || x.d(u).aff !== '사막왕국') return;
  x.apply(u, 'remove_symbol', 'symbol=▼,★');
  x.status([u], u.lv % 2 ? '중급강화' : '상급강화', 2);
} };
// E00498: 코인 부호 +는 그 턴만
FIX.E00498 = { on: x => {
  const u = x.su; if (!u || x.d(u).aff !== '노블') return;
  const n = x.len(u); x.add([u], { ap: n, hp: n });
  x.coinTurn([u], c => (c ? { ...c, op: '+' } : c));
  x.status([u], '데스', 1);
} };
// E00508: 핸드가 가득 차 무도회가면 생성에 실패해도 인첸트 파괴
FIX.E00508 = { on: x => {
  if (x.side.field[x.slot]?.kind === 'M' && x.handEmpty(x.me) > 0) { x.give(x.me, '무도회가면'); return; }
  const e = x.entry(); if (!e || e.keep <= 0) return;
  const st = x.side.ench[x.slot]; st.splice(st.indexOf(e), 1); x.S.players[e.owner].grave.push(e.card);
} };
// E00436: 핸드로 간 슬롯 유닛은 '아군 필드 독 유닛 수'에서 빠짐
FIX.E00436 = { on: x => {
  const u = x.su; if (!u || x.d(u).race !== '독') return;
  x.status([u], '광폭화', 2);
  if (x.handEmpty(x.me) < 1) return;
  const lv = u.lv; x.side.field[u.slot] = null; if (u.item) x.S.players[u.owner].grave.push(u.item); x.addHand(x.me, u.card);
  const n = x.A.filter(v => v !== u && x.d(v).race === '독').length;
  if (n) x.add(x.B.filter(v => v !== u).slice(0, Math.ceil(lv / 2)), { ap: -n, dp: -n });
} };
// E00548: '증가되는 레벨은 모두 숲 소울' — 기존은 늘어난 레벨이 무소울로 들어감
FIX.E00548 = { on: x => {
  const m = x.side.field[x.slot]; if (!m || m.kind !== 'M' || x.S.cards[m.card.id].at !== '숲') return;
  const n = x.back(x.me, '버섯숲') * 2, lv = m.lv, id = m.card.id;
  if (n) {
    if (!x.empty(x.me)) return;   // 필드가 꽉 차면 마법도 그대로 있음(원작)
    const F = x.me.field, old = new Set(F);
    x.make(lv >= 5 ? '혼머슈룸맨' : lv >= 3 ? '머슈룸킹' : '머슈룸맨', 'next', 1, false, x.me.i);
    const t = F.find(u => u && !old.has(u)); if (t) { Object.assign(t.base, { hp: n }); x.toBack([]); }
  }
  if (x.handEmpty(x.me) < 1) return;
  const h = x.cardAt(id, lv + 1), up = lv + 1 - (x.S.cards[id].lv || 0);
  if (h.costOv && up > 0) h.costOv.a.숲 = (h.costOv.a.숲 || 0) + up;
  const s = x.side.field.find(o => o && o.card === m.card); if (s) x.side.field[s.slot] = null;
  x.addHand(x.me, h);
} };
// E00592: 지속 표기 없음 → 레벨·소울 감소도 그 턴만(기존은 영구)
FIX.E00592 = { on: x => {
  const u = x.su; if (!u || !u.item || x.ilv(u) !== u.lv) return;
  x.add([u], { ap: x.st(u, 'ap'), hp: x.st(u, 'hp') });
  const b = u.soulOv || (u.ncs ? { a: {}, t: x.card(u.card).cost?.t || 0 } : u.card.costOv || x.card(u.card).cost) || { a: {}, t: 0 };
  const a = { ...b.a }; let t = b.t + (u.neutralAdd || 0);
  if (t > Object.values(a).reduce((n, v) => n + v, 0)) t--; else { const k = Object.keys(a).find(k => a[k] > 0); if (k) { a[k]--; t--; } }
  x.soulTurn(u, { a, t: t - (u.neutralAdd || 0) });
  if (u.lvBack == null) u.lvBack = u.lv; u.lv = Math.max(0, u.lv - 1);
} };
// E00612: 글은 '암흑속성 유닛'인데 암흑 마법도 발동했음
FIX.E00612 = { on: x => {
  const c = x.side.field[x.slot]; if (!c || c.kind !== 'U' || x.d(c).at !== '암흑') return;
  const L = x.me.back.find(l => x.card(l).n === '영혼의집결지'); if (!L) return;
  const p = x.prod(L); x.setProd(L, p.a, p.t + 1);
  c.upd = (c.upd || 0) + 1;
} };
// E00648: 적 필드에 까는 카드인데 '깐 사람 소유 유닛'만 검사해 절대 발동하지 않았음 → 슬롯 유닛이 있는 필드 기준
FIX.E00648 = { on: x => {
  const u = x.su; if (!u) return; const F = x.side.field.filter(v => v && v.kind === 'U'); if (!F.includes(u) || F.length < 3) return;
  const L = F.map(v => v.lv); if (u.lv === Math.min(...L) || u.lv === Math.max(...L)) x.kill([u]);
} };
// E00700: '영구히'는 AP/HP+1에만. 기호 제거는 그 턴만
FIX.E00700 = { on: x => { const u = x.su; if (!u || x.d(u).race !== '유니콘') return; x.apply(u, 'remove_symbol', 'symbol=★,▼'); x.addT([u], { ap: 1, hp: 1 }, 'permanent'); } };
// E00764: 적 코인 부호 변경은 그 턴만(기존은 영구)
FIX.E00764 = { on: x => {
  const u = x.su; if (!u) return; const D = d => Object.values(d.cost?.a || {}).filter(v => v > 0).length >= 2;
  if (D(x.d(u))) x.coinTurn(x.B.slice(0, 2), c => (c ? { ...c, op: '-' } : c));
  if (u.item && D(x.card(u.item)) && x.B[0]) { const n = x.coins(x.B[0]); if (n) x.add([u], { ap: n, hp: n }); }
} };
// 아이템 상성 이중 적용: 상대 유닛의 효과 행(또는 유닛 직접 코드)이 이미 같은 상성을 주는데 아이템 코드가 한 번 더 더함 → 아이템 쪽 코드 제거
// 단 라바소드·본쏘우·그린애플크림·검게변한바위·각성의열매·생일파티는 유닛 쪽이 주지 않아(유닛 행은 필드 유닛만 봄) 아이템 코드를 그대로 둔다
for (const id of ['I00256', 'I01002', 'I01079', 'I01109', 'I01144', 'I01149']) FIX[id] = { passive: null };
// 전쟁의여신 N은 유닛 행이 적용, 그 외 랭크만 아이템 코드로
FIX.I01356 = { passive: x => { if (x.name === '전쟁의여신' && x.rk !== 'N') x.coin({ dp: 1 }); } };
FIX.I01357 = { passive: x => { if (x.name === '전쟁의여신' && x.rk !== 'N') x.coin({ hp: 1 }); } };
// 데드마크: 호러브링거 상성(DP/HP+1)이 어디에도 없었음
FIX.I00971 = { passive: x => { if (x.name === '호러브링거') x.add({ dp: 1, hp: 1 }); } };
// 약속의검/무적의철갑: '행동 가능한' 다음 유닛만
FIX.I00871 = { on_kill: x => {
  const L = ['킬러나이프', '크로스보우', '핼버드', '캐논', '미스릴갑옷', '투석기', '발리스타', '목조전차'];
  const u = x.A.find(u => u !== x.self && u.slot > x.self.slot && !u.item && !u.acted && !x.stun(u));
  if (u) x.equip(u, x.idOf(L[Math.min(7, Math.max(0, x.self.kills - 1))], 'I'));
} };
// 마녀의비약: '일반공격기술부여'가 빠져 있었음(효과 행에도 없음)
FIX.I01149 = { passive: null, on_equip: x => { const u = x.self; x.grant([u], '일반공격'); if (u.gsk) { u.gsk.src = 'I01149'; u.gsk.left = Infinity; } } };
// 스킬서포트 아이템빌드업: 핸드에서 직접 장착할 때만(다른 빌드업과 같음) — 강제 장착에도 걸렸음
for (const [id, skill, turns] of [['I01226', '저주공격', 3], ['I01227', '화염공격', 3], ['I01228', '방어이용', 3], ['I01229', '치명공격', 3], ['I01230', '용맹공격', 3], ['I01231', '석화공격', 3], ['I01232', '관통공격', 3], ['I01444', '기술봉쇄', 4]])
  FIX[id] = { on_equip: x => { const u = x.self; if (x.direct && (x.d(u).sk || '일반공격').split('/').includes(skill)) x.bestow([u], '스킬서포트', turns, id); } };
// 하피의깃털: 다른 빌드업과 같이 핸드에서 직접 장착할 때만
FIX.I01403 = { on_equip: x => { const u = x.self; if (!x.direct || x.d(u).race !== '호드') return; x.apply(u, 'remove_symbol', 'symbol=▼,★', 'permanent'); x.status([u], '스피시즈', 3); x.toBack([]); } };
// 팡팡큐브·변이의물약·상징의깃발: 아이템빌드업은 직접 장착 때만
FIX.I01421 = { on_equip: x => { if (x.direct) x.bestow([x.self], ['하급팡팡', '중급팡팡', '상급팡팡'][Math.floor(x.S.rng.next() * 3)], 1, 'I01421'); } };
FIX.I01430 = { on_equip: x => { if (!x.direct || !x.A.every(a => x.d(a).aff === '로그')) return; x.apply(x.self, 'remove_symbol', 'symbol=▼,★', 'permanent'); x.status([x.self], '돌연변이', 2); x.toBack([]); } };
FIX.I01431 = { on_equip: x => { if (!x.direct || !x.A.every(a => x.d(a).aff === '파이레트')) return; x.apply(x.self, 'remove_symbol', 'symbol=▼,★', 'permanent'); x.bestow([x.self], '약탈', 2, 'I01431'); x.toBack([]); } };
FIX.I01480 = { on_equip: x => { if (!x.direct) return; const u = x.self; u.raceOv = '에카마엘'; u.affOv = '에카마엘'; x.bestow([u], '중급에카마엘', Infinity, 'I01480'); } };
// 검의부름 6+1종: 직접 장착 때만 (에피소드 ID 범위·조건은 원본 코드 그대로)
const EPISODE = '1-3485 3487-3795 3920-3925 4351-4357 5564-5570 5815-5867 6127-6162 7239-7270 7528-7563 9001'.split(' ').map(r => r.split('-').map(Number));
const isEpisode = id => { const n = +id.slice(1); return EPISODE.some(([a, b = a]) => n >= a && n <= b); };
for (let i = 1556; i <= 1562; i++) FIX['I0' + i] = { on_equip: x => { const u = x.self; if (x.direct && x.d(u).dp <= 25 && isEpisode(u.card.id)) x.status([u], '검의부름', 2); } };
// 세력의 지원 7종: 직접 장착 때만 + 세력지원이 핸드뿐 아니라 필드의 같은 속성 유닛에게도 (상태 시작·해제는 원본 코드 유지)
for (let i = 1581; i <= 1587; i++) {
  const id = 'I0' + i;
  FIX[id] = {
    on_equip: x => { if (x.direct) x.bestow([x.self], '세력', 3, id); },
    skills: { 세력지원: { on_destroy: x => {
      const at = x.d(x.self).at;
      for (const h of x.me.hand) if (h && x.card(h).t === 'U' && x.card(h).at === at) h.hm = [...(h.hm || []), { s: 'ap', d: 1 }, { s: 'hp', d: 1 }];
      x.add(x.A.filter(v => v !== x.self && x.d(v).at === at), { ap: 1, hp: 1 });
    } } },
  };
}
// 렐릭파워 7종: 직접 장착 때만
for (let i = 1605; i <= 1611; i++) {
  const id = 'I0' + i;
  FIX[id] = { on_equip: x => { const u = x.self; if (!x.direct || !(x.d(u).dp <= 20)) return; x.bestow([u], '렐릭파워', 3, id); x.status([u], '중급스트랭스', 3); } };
}
// 탈렌티움세검: 카드 글의 "크록스교국"은 유닛 DB의 소속 표기(크룩스교국·크롯스교국)와 달라 한 번도 발동하지 않음
FIX.I01565 = { on_equip: x => { const u = x.self; if (!x.direct || !['크룩스교국', '크롯스교국', '크록스교국'].includes(x.d(u).aff)) return; x.apply(u, 'remove_symbol', 'symbol=▼,★', 'permanent'); x.status([u], '클랜', 3); } };
export default FIX;
