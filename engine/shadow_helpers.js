// 이번 사용으로 추가된 기술만 턴 종료 정리 대상으로 표시한다.
export function addTurnSkill(x, name) {
  const u = x.self, before = new Set(u.xsk || []);
  x.addOwn([u], name);
  for (const s of u.xsk || []) if (!before.has(s) && s.name === name) s.turn = true;
}

// 장착으로 생긴 무소울 1만 별도로 추적한다. 유지비 결제 뒤 장비는 유지한다.
export function equipForTurn(x, id) {
  const u = x.self;
  if (u.item || !id) return false;
  x.equip(u, id);
  if (u.item?.id !== id || u.lv >= 10) return;
  u.upd = (u.upd || 0) + 1;
  u.lv++;
  u.neutralAdd = (u.neutralAdd || 0) + 1;
  u.equipUpTurn = (u.equipUpTurn || 0) + 1;
}
export function clearEquipCost(u) {
  const n = u.equipUpTurn;
  if (!n) return;
  u.upd = (u.upd || 0) - n;
  u.lv = Math.max(0, u.lv - n);
  u.neutralAdd = Math.max(0, (u.neutralAdd || 0) - n);
  delete u.equipUpTurn;
}
