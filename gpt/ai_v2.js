// 준비 단계 하나를 진행한다. 전투와 상대의 비공개 정보 처리는 엔진에 맡긴다.
import { actor, legalActions, act, stat } from '../engine/game.js';
import { shadowCost, shadowReady, upkeepOf, freeEquip } from '../engine/effects.js';
import { unitStats, coinDelta } from '../engine/parse.js';

const unit = u => u?.kind === 'U';
const ready = { t: 'ready' };
const enemy = /^(enemy_field_unit|all_enemies|opponent|first_enemy|last_enemy)/;
const ally = /^(all_allies|ally_field_unit|first_ally|last_ally)/;

function choose(S, P, opponents, actions) {
  const team = P.field.filter(unit), threat = opponents[0], attack = S.phase === 'atk';
  const income = P.back.reduce((n,c) => n + ((c.prodOv || S.cards[c.id].prod)?.t || 0), 0);
  const spare = income - team.reduce((n,u) => n + upkeepOf(S,u), 0);
  const count = P.hand.filter(Boolean).length;
  const info = a => S.cards[P.hand[a.h].id];
  const terrain = actions.filter(a => a.t === 'terrain');
  if (terrain.length) {
    const yieldOf = a => (P.hand[a.h].prodOv || info(a).prod)?.t || 0;
    return terrain.sort((a,b) => yieldOf(b)-yieldOf(a))[0];
  }
  // 지형이 막혔거나 초반에 낼 유닛이 없을 때만 셔플 비용을 감수한다.
  if (P.life > 8 && count >= 5 && actions.some(a => a.t === 'shuffle') &&
      !actions.some(a => a.t === 'summon') &&
      (P.back.length < 4 || (!team.length && !P.hand.some(c => c && S.cards[c.id].t === 'U'))))
    return { t:'shuffle' };

  let best = ready, high = 0;
  for (const a of actions) {
    const u = P.field[a.slot], c = P.hand[a.h], d = c && info(a);
    const cost = ((c?.costOv || d?.cost)?.t || 0) + (c?.costAdd || 0);
    let score;
    switch (a.t) {
      case 'hero': {
        const h = P.hero[a.k];
        const rows = (S.ab[h.card]?.hero?.rows || []).map(i => S.effects[h.card]?.[i]);
        if (!threat && rows.length && rows.every(r => enemy.test(r?.[2]))) continue;
        score = /소울/.test(h.n) ? 90 : 14;
        break;
      }
      case 'summon': {
        const {base,coin} = unitStats(d, {B:P.back.length%10,H:count-1,
          F:P.field.filter(Boolean).length+1,T:S.turn});
        // 코인이 모두 뒤집힌 값과 기본 결과 사이를 평균 확률로 보간한다.
        const mean = k => coinDelta(base[k],coin[k],[]) * (1-S.opt.coinRate) +
          coinDelta(base[k],coin[k],[1,1,1,1,1]) * S.opt.coinRate;
        const power = mean('ap'), body = mean('hp') + mean('dp');
        const loss = threat && stat(threat,'ap') >= body &&
          (!attack || power < stat(threat,'hp') + stat(threat,'dp'));
        const debt = Math.max(0,(d.up || 0)-Math.max(0,spare));
        score = 12 + power + body*.75 + (c.lvOv ?? d.lv ?? 0) - cost*.7 - debt*3;
        if (loss) score -= team.length ? 10 : 4;
        // 앞쪽에 마법 한 칸을 남기고, 불리한 유닛은 뒤에 둔다.
        score -= (loss ? 4-a.slot : Math.abs(a.slot-1))*.2;
        break;
      }
      case 'magic': {
        const rows = (S.effects[c.id] || []).filter(r => r[0]==='activated');
        if (!attack && !threat) continue;
        if (rows.length && rows.every(r => enemy.test(r[2]) && !threat ||
          ally.test(r[2]) && !team.length)) continue;
        if (!team.length && !threat && !rows.some(r => /summon|draw|generate_soul/.test(r[3]))) continue;
        const removal = rows.some(r => /destroy|damage/.test(r[3]) && enemy.test(r[2]));
        score = 5 + (threat && removal ? 7 + opponents.length : 0) - cost*.5 - a.slot*.3;
        break;
      }
      case 'item':
        score = 7 + u.lv + (threat && stat(u,'hp')+stat(u,'dp') <= stat(threat,'ap') ? 3 : 0)
          - (freeEquip(S,u,d) ? 0 : cost);
        break;
      case 'shadow': {
        const id = u.card.id, sh = S.ab[id].sh[a.k], n = u.shUse?.[a.k] || 0;
        if (!shadowReady(S,id,a.k)) continue;
        const rows = sh.rows.map(i => S.effects[id]?.[i]).filter(Boolean);
        if (rows.some(r => r[2]==='self' && r[3]==='destroy')) continue;
        if (rows.length && !threat && rows.every(r => enemy.test(r[2]))) continue;
        const pump = sh.kind === '펌핑' && rows.some(r => r[3]==='modify_stats');
        if (n >= (pump ? 2 : 1) || (pump && (!threat || u.acted))) continue;
        score = (pump ? 10 : 6) - (shadowCost(S,u,a.k)?.t || 0) - n*2;
        break;
      }
      case 'enchant': score = 4 - cost*.5; break;
      default: continue;
    }
    if (score > high) { high=score; best=a; }
  }
  return best;
}

export function playTurn(S, opts = {}) {
  const me = actor(S);
  for (let i=0; S.phase!=='over' && actor(S)===me; i++) {
    const foes = S.players[1-me].field.filter(unit);
    const a = i>=40 ? ready : choose(S,S.players[me],foes,legalActions(S));
    act(S,a);
    opts.afterAction?.(S,a);
    if (a.t==='ready') return;
  }
}
