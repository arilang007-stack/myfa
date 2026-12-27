// Shared deck selection for UI and targeted AI benchmarks.
export const deckNos = ['2','4','5','8','20','38','92','96','98','106','108','116','118','119','120','122','123','124','126','128','129','135','137','143','148','150','153','157','159','178'];

// Keep the existing benchmark pool unchanged; append DB-classified normal decks for the UI.
export function selectTestDecks(db,cards){
  const normal=db.filter(d=>d.rule==='노말').map(d=>String(d.no));
  const byNo=new Map(db.map(d=>[String(d.no),d]));
  return [...new Set([...deckNos,...normal])].map(no=>byNo.get(no)).filter(d=>d&&d.cards.every(([id])=>cards[id]));
}
