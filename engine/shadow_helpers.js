// 이번 사용으로 추가된 기술만 턴 종료 정리 대상으로 표시한다.
export function addTurnSkill(x, name) {
  const u = x.self, before = new Set(u.xsk || []);
  x.addOwn([u], name);
  for (const s of u.xsk || []) if (!before.has(s) && s.name === name) s.turn = true;
}
