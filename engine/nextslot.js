// 인첸트 '다음 위치' = 인첸트가 놓인 칸의 바로 다음 칸(뒤 카드는 한 칸씩 밀림, 12-25 원작 확인). 빈칸을 만들어 그 번호를 돌려줌(꽉 찼으면 -1)
export function openNext(x, F) {
  const n = F.length, free = F.findIndex(v => !v); if (free < 0) return -1;
  const L = F.filter(Boolean); for (let i = 0; i < n; i++) { F[i] = L[i] || null; if (F[i]) F[i].slot = i; }
  const to = Math.min((x.slot ?? -1) + 1 + (x.S.castMade || 0), L.length);
  for (let i = L.length; i > to; i--) { F[i] = F[i - 1]; F[i].slot = i; }
  F[to] = null; x.S.castMade = (x.S.castMade || 0) + 1; return to;
}
