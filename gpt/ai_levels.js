// 준비 단계 하나를 진행한다. 전투와 상대의 비공개 정보 처리는 엔진에 맡긴다.
import { actor, legalActions, act, stat } from '../engine/game.js';
import { shadowCost, shadowReady, upkeepOf, freeEquip } from '../engine/effects.js';
import { unitStats, coinDelta } from '../engine/parse.js';

const unit = u => u?.kind === 'U';
const ready = { t: 'ready' };
const enemy = /^(enemy_field_unit|all_enemies|opponent|first_enemy|last_enemy)/;
const ally = /^(all_allies|ally_field_unit|first_ally|last_ally)/;

const levels = new Map([['쉬움','easy'],['보통','normal'],['어려움','hard'],
  ['easy','easy'],['normal','normal'],['hard','hard']]);

// 게임 난수열을 소비하지 않는다. 난이도와 무관하게 공개 정보와 내 핸드만 본다.
export function chooseAction(S, options = {}) {
  const level = levels.get(options.level ?? '보통');
  if (!level) throw new RangeError('지원하지 않는 난이도');
  if (S.phase === 'over') return null;
  const P = S.players[actor(S)], opponents = S.players[1-P.i].field.filter(unit);
  const easy = level === 'easy', hard = level === 'hard', actions = legalActions(S);
  const team = P.field.filter(unit), threat = opponents[0], attack = S.phase === 'atk';
  const income = P.back.reduce((n,c) => n + ((c.prodOv || S.cards[c.id].prod)?.t || 0), 0);
  const spare = easy ? 0 : income - team.reduce((n,u) => n + upkeepOf(S,u), 0);
  const count = P.hand.filter(Boolean).length;
  const info = a => S.cards[P.hand[a.h].id];
  const terrain = actions.filter(a => a.t === 'terrain');
  if (terrain.length) {
    const yieldOf = a => (P.hand[a.h].prodOv || info(a).prod)?.t || 0;
    return terrain.sort((a,b) => yieldOf(b)-yieldOf(a))[0];
  }
  // 유닛이 없는 핸드로 돌파하지 못할 때는 셔플한다.
  if (hard && count>=5 && P.life>5 && actions.some(a=>a.t==='shuffle') &&
      !P.hand.some(c=>c && S.cards[c.id].t==='U') && team.length<=1) return {t:'shuffle'};
  // 지형이 막혔거나 초반에 낼 유닛이 없을 때만 셔플 비용을 감수한다.
  if ((!easy || !P.back.length || !team.length && !P.hand.some(c => c && S.cards[c.id].t === 'U')) && P.life > 8 && count >= 5 && actions.some(a => a.t === 'shuffle') &&
      !actions.some(a => a.t === 'summon') &&
      (P.back.length < (hard ? 6 : 4) || (!team.length && !P.hand.some(c => c && S.cards[c.id].t === 'U'))))
    return { t:'shuffle' };

  // 같은 카드를 빈칸별로 중복 집계하지 않고 가장 좋은 배치만 남긴다.
  const candidates = new Map();
  const canFollow = (h, cost) => {
    const left = P.soul.t - cost;
    if (left < 0 || !P.field.filter(v => !v).slice(1).length) return false;
    const spent = P.hand[h].costOv || info({h}).cost;
    return P.hand.some((c,i) => {
      if (!c || i===h || S.cards[c.id].t !== 'U') return false;
      const need = c.costOv || S.cards[c.id].cost;
      return (need?.t || 0)+(c.costAdd || 0)<=left &&
        Object.entries(need?.a || {}).every(([k,n]) => (P.soul.a[k] || 0)-(spent?.a?.[k] || 0)>=n);
    });
  };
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
        const mean = k => easy ? base[k] : coinDelta(base[k],coin[k],[]) * (1-S.opt.coinRate) +
          coinDelta(base[k],coin[k],[1,1,1,1,1]) * S.opt.coinRate;
        const power = mean('ap'), body = mean('hp') + mean('dp');
        const loss = !easy && threat && stat(threat,'ap') >= body &&
          (!attack || power < stat(threat,'hp') + stat(threat,'dp'));
        const debt = easy ? 0 : Math.max(0,(d.up || 0)-Math.max(0,spare));
        score = 12 + power + body*.75 + (c.lvOv ?? d.lv ?? 0) - cost*.7 - debt*3;
        if (hard) {
          // 다음 유지비와 두 번째 소환 여력, 이번 턴 직접 피해 가능성을 함께 비교한다.
          const lv = c.lvOv ?? d.lv ?? 0;
          if (canFollow(a.h,cost)) score += 6;
          score -= debt;
          if (attack && !threat) score += lv*1.5;
          if (threat && attack && power >= stat(threat,'hp')+stat(threat,'dp')) score += 5;
          if (!attack && !threat && team.length && debt) score -= 16;

        }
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
        // 보충할 때 한 장마다 라이프를 지불한다. 우세하면 불필요한 소모를 줄인다.
        if (hard && !threat && !rows.some(r => /summon|generate_soul/.test(r[3]))) continue;
        if (hard && !removal && (team.length > opponents.length || P.life<=8)) score -= 6;
        if (hard && threat && removal && !team.length) score += 4;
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
        if (n >= (pump && !easy ? 2 : 1) || (pump && (!threat || u.acted))) continue;
        score = (pump ? 10 : 6) - (shadowCost(S,u,a.k)?.t || 0) - n*2;
        break;
      }
      case 'enchant': score = hard && P.life <= 6 ? 0 : 4 - cost*.5; break;
      default: continue;
    }
    const key = a.t==='summon' || a.t==='magic' ? a.t+'-'+a.h : a;
    if (score > (candidates.get(key)?.score ?? 0)) candidates.set(key,{a,score});
  }
  const ranked = [...candidates.values()].sort((a,b)=>b.score-a.score);
  if (!ranked.length) return ready;
  if (easy && ranked.length>1 && ranked[1].score>=ranked[0].score*.7 &&
      (options.random ?? Math.random)()<.25) return ranked[1].a;
  return ranked[0].a;
}

export function playTurn(S, opts = {}) {
  const me = actor(S);
  for (let i=0; S.phase!=='over' && actor(S)===me; i++) {
    const start = opts.onThink ? performance.now() : 0;
    const a = i>=40 ? ready : chooseAction(S,opts);
    opts.onThink?.(performance.now()-start,a);
    act(S,a);
    opts.afterAction?.(S,a);
    if (a.t==='ready') return;
  }
}
