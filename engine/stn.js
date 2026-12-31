// 앞에서부터 상태가 실제로 걸린 유닛만 세어 n명까지 거는 공통 함수(원작 공통 함수와 같은 방식)
// 이미 더 높은 등급이 걸려 있어 안 걸리면 수에 넣지 않고 다음 유닛으로 넘어간다.
export const stN = (x, L, n, name, t) => { for (const u of L) { if (n <= 0) break; const b = JSON.stringify(u.st?.map(s => [s.name, s.left]) || []); x.status([u], name, t); if (JSON.stringify(u.st?.map(s => [s.name, s.left]) || []) !== b || u.st?.some(s => s.name === name)) n--; } };
