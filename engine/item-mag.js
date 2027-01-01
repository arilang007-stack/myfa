// 아이템에 적힌 AP·HP 숫자를 1 키움: '='는 그 숫자가, '-'는 더 줄고, '+'와 빈 칸은 늘어남(원작)
export function dualItemUp(x, u, n = 1) {
  const id = u.item?.id, g = {}; if (!id) return;
  for (const k of ['ap', 'hp']) { const m = u.mods.find(m => m.until === 'equip' && m.src === id && m.s === k); if (m && m.set == null && m.d < 0) u.mods.push({ s: k, d: -n, until: 'equip', src: id }); else g[k] = n; }
  if (Object.keys(g).length) x.itemUp(u, g, true);
  x.resetTurn(u);   // 아이템이 바뀌면 이번 턴의 증감(상태 포함)은 풀리고 다시 계산됨(원작)
}
