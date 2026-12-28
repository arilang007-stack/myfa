// The engine supplies the same public unit view for normal and replay boards.
export { publicUnitDisplay as unitDisplay } from '../../engine/game.js';

// Generated cards have synthetic engine IDs. Their definition can reference
// an existing card image; the engine stats/name remain those of the token.
export function cardArtId(cards,id){
  const valid=value=>typeof value==='string'&&/^[LUMIE]\d{5}$/.test(value);
  return valid(id)?id:valid(cards[id]?.img)?cards[id].img:null;
}
