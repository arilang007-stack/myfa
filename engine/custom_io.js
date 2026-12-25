// 아이템 장착 효과: 원작 계산과 다르던 것 (12-25 대조). custom.js에서 맨 마지막에 키 단위로 덮어씀
const FIX = {};
// 스킬서포트: 상태는 어떤 유닛에게든 붙고, 수치는 장착 유닛이 원래 그 기술을 가졌을 때만 같은 기술 가진 다른 아군(필드+핸드) 수만큼
for (const [id, turns] of [['I01226', 3], ['I01227', 3], ['I01228', 3], ['I01229', 3], ['I01230', 3], ['I01231', 3], ['I01232', 3], ['I01444', 4]]) {
  FIX[id] = { on_equip: x => { if (x.direct) x.bestow([x.self], '스킬서포트', turns, id); } };
}
// 차원의파편: 맨 뒤 프리지형(기본 지형) 1장을 차원의균열로 교체, 원래 지형은 소각장
const FREE = n => n >= 1 && n <= 47 || n >= 85 && n <= 91 || n === 262;
FIX.I01207 = { on_equip: x => {
  if (!x.direct) return;
  const i = x.me.back.findLastIndex(c => FREE(+c.id.slice(1))); if (i < 0) return;
  const old = x.me.back[i]; x.me.back[i] = { id: 'L00121', k: x.S.uid++, made: true }; x.me.grave.push(old);
} };
// 검의부름: 에피소드 유닛이면서 덱포인트 25 미만
const EPISODE = '1-498 548-1336 1380-2520 2571-3108 3131-3354 3376-3567 3597-3795 3920-3925 4351-4357 5564-5570 8062-8062 8068-8068'.split(' ').map(r => r.split('-').map(Number));
const episode = id => { const n = +id.slice(1); return id[0] === 'U' && EPISODE.some(([a, b]) => n >= a && n <= b); };
for (let i = 1556; i <= 1562; i++) FIX['I0' + i] = { on_equip: x => { const u = x.self; if (x.direct && x.d(u).dp < 25 && episode(u.card.id)) x.status([u], '검의부름', 2); } };
// 바이스서치: 아군 필드에 바이스가 없고 소각장에 있으면 장착 유닛을 그 카드로 교체(원래 유닛은 소각장), 아이템은 새 유닛에게
const VICE = 'U08603';
for (let i = 1734; i <= 1737; i++) FIX['I0' + i] = { on_equip: x => {
  if (!x.direct || x.A.some(u => u.card.id === VICE)) return;
  const j = x.me.grave.findLastIndex(c => c.id === VICE); if (j < 0) return;
  x.me.grave.splice(j, 1);
  const item = x.self.item, slot = x.self.slot, old = x.self.card;
  x.self.item = null; x.morphTo(x.self, VICE);
  const u = x.me.field[slot]; if (!x.me.grave.includes(old)) x.me.grave.push(old);
  if (u) x.equip(u, item.id);
} };
export default FIX;
