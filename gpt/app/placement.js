// 배치와 비용, 순서 변경은 엔진이 제공하는 행동을 그대로 사용한다.
import { legalActions } from '../../engine/game.js';

export const isPlacement = a => a.t === 'summon' || a.t === 'magic';

export function appActions(S) {
  return legalActions(S);
}

export function appAIAction(S, choice) {
  if (!choice || !isPlacement(choice)) return choice;
  // AI의 카드 선택은 유지하며 현재 엔진에서 허용한 배치 행동을 사용한다.
  return appActions(S).find(a => a.t === choice.t && a.h === choice.h) ?? null;
}
