// Display-only view of a public unit. Rules and current values stay in the engine.
import { stat } from '../../engine/game.js';
import { symOf } from '../../engine/effects.js';
export function unitDisplay(u) {
  if(u?.kind!=='U')return null;
  const stats=['ap','dp','hp'].map(key=>{
    const value=stat(u,key), base=u.base[key], delta=value-base;
    return {key,value,base,delta,symbol:symOf(u,key),tone:delta>0?'up':delta<0?'down':'same'};
  });
  const statuses=(u.st||[]).filter(s=>s.name).map(s=>({name:s.name,left:Number.isFinite(s.left)&&s.left>0?s.left:null}));
  if(u.noAbility&&!statuses.some(s=>s.name==='능력 제거'))statuses.push({name:'능력 제거',left:null});
  if(u.sealed&&!statuses.some(s=>s.name==='봉인'||s.name==='망각'))statuses.push({name:'기술 봉쇄',left:null});
  return {stats,statuses,kills:u.kills??0,hasUp:stats.some(s=>s.delta>0),hasDown:stats.some(s=>s.delta<0)};
}
