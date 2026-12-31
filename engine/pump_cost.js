import { stat } from './game.js';

// 결제와 버튼 표시가 같은 가격을 쓴다.
export function pumpCost(S, u, k) {
  if (k !== 0) return null;
  if (!u.shUse?.[k]) return { a: {}, t: 1 };
  const sum = Math.max(0, stat(u,'ap')) + Math.max(0, stat(u,'hp'));
  return { a: {}, t: sum >= 20 ? 3 : sum >= 11 ? 2 : 1 };
}
