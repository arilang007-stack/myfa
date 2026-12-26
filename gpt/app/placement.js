// 앱의 배치 선택 방식만 제한한다. 실제 소환, 비용, 효과, 턴 처리는 엔진이 맡는다.
import { actor, legalActions } from '../../engine/game.js';

export const isPlacement = a => a.t === 'summon' || a.t === 'magic';

export function appActions(S) {
  const actions = legalActions(S);
  if (S.phase === 'over') return actions;
  const first = S.players[actor(S)].field.findIndex(card => !card);
  return actions.filter(a => !isPlacement(a) || a.slot === first);
}

export function appAIAction(S, choice) {
  if (!choice || !isPlacement(choice)) return choice;
  // AI의 카드 선택은 유지하고, 칸만 엔진이 허용한 맨 앞 빈칸으로 제한한다.
  return appActions(S).find(a => a.t === choice.t && a.h === choice.h) ?? null;
}
