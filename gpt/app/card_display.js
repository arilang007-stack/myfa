// The engine supplies the same public unit view for normal and replay boards.
export { publicUnitDisplay as unitDisplay } from '../../engine/game.js';

// Generated cards have synthetic engine IDs. Their definition can reference
// an existing card image; the engine stats/name remain those of the token.
export function cardArtId(cards,id){
  const valid=value=>typeof value==='string'&&/^[LUMIE]\d{5}$/.test(value);
  return valid(id)?id:valid(cards[id]?.img)?cards[id].img:null;
}

// Cost is read from the same engine function used by legalActions and pay.
import { costOf } from '../../engine/game.js';
export function changedHandCost(S,c){
  if(!c||!S.cards[c.id]?.cost)return null;
  const printed=S.cards[c.id].cost,actual=costOf(S,c);
  const colors=Object.entries(actual.a||{}).filter(([,n])=>n>0);
  const original=Object.entries(printed.a||{}).filter(([,n])=>n>0);
  if(actual.t===printed.t&&colors.length===original.length&&colors.every(([k,n])=>printed.a[k]===n))return null;
  return {total:actual.t,colors,ncs:original.length>0&&colors.length===0};
}
