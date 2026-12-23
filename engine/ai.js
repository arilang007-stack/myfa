// 시험용 단순 AI: 지형 1장 → 비싼 유닛부터 소환 → 아이템·마법·인첸트 → 히어로 → 남은 소울로 섀도우(효과를 다 아는 것, 턴마다 1번, 자기 파괴 제외)
// → (아직 못 쓰는 카드는 버림) → 레디
import { legalActions, act } from './game.js';
import { shadowReady } from './effects.js';
export function playTurn(S, opts = {}) {
  const me = S.phase === 'atk' ? S.attacker : 1 - S.attacker;
  const perform=a=>{act(S,a);opts.afterAction?.(S,a);};
  for (let guard = 0; guard < 50 && S.phase !== 'over'; guard++) {
    const cur = S.phase === 'atk' ? S.attacker : 1 - S.attacker;
    if (cur !== me) return;
    const L = legalActions(S), P = S.players[me], cd = a => S.cards[P.hand[a.h].id];
    const terr = L.find(a => a.t === 'terrain');
    if (terr) { perform(terr); continue; }
    const sum = L.filter(a => a.t === 'summon').sort((x, y) => (cd(y).lv || 0) - (cd(x).lv || 0) || x.slot - y.slot)[0];
    if (sum) { perform(sum); continue; }
    // 2단계: 남은 소울로 아이템 → 마법 → 인첸트 (효과는 아직 없음, 흐름 시험용)
    const use = ['item', 'magic', 'enchant'].map(t => L.find(a => a.t === t)).find(Boolean);
    if (use) { perform(use); continue; }
    const hero = L.find(a => a.t === 'hero');
    if (hero) { perform(hero); continue; }
    const sh = L.find(a => {
      if (a.t !== 'shadow') return false;
      const u = P.field[a.slot], id = u.card.id, rows = S.ab[id].sh[a.k].rows;
      return !(u.shUse && u.shUse[a.k]) && shadowReady(S, id, a.k) && !rows.some(i => S.effects[id]?.[i]?.[3] === 'destroy' && S.effects[id]?.[i]?.[2] === 'self');
    });
    if (sh) { perform(sh); continue; }
    if (opts.burnUnsupported) {
      const b = L.find(a => a.t === 'burn' && !['U', 'L'].includes(cd(a).t));
      if (b) { perform(b); continue; }
    }
    perform({ t: 'ready' }); return;
  }
}
