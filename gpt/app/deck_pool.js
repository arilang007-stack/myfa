// Shared deck selection for UI and targeted AI benchmarks.
export const deckNos = ['2','4','5','8','20','38','92','96','98','106','108','116','118','119','120','122','123','124','126','128','129','135','137','143','148','150','153','157','159','178'];

// User-supplied deck (2026-12-27 screenshots). For five same-name versions,
 // the user approved highest deck points, then newest version on ties.
export const userDecks = [{
  no:'1001',name:'무속성 노말덱',rule:'노말',cards:[
    ["L00139",1],["L00140",1],["L00173",3],["L00262",1],["L00217",3],["L00141",1],["L00083",1],["L00142",1],["L00209",1],["L00084",1],
    ["U06295",1],["U07812",1],["U07813",1],["U07270",1],["U07271",1],["U08610",1],["U07378",1],["U07811",1],["U06686",1],["U08673",1],["U08089",1],["U08007",1],["U06520",1],["U08504",1],["U07703",1],["U07335",1],["U08640",1],["U08395",1],["U08206",1],["U07336",1],["U06794",1],["U07564",1],
    ["M03073",3],["M03550",1],["M02955",3],["M02954",1],["M01484",1],["M03272",1],["M03603",1],["M03705",1],["M03637",1],["M03465",1],
  ]
}];

// Keep the original benchmark pool and collected DB unchanged.
export function selectTestDecks(db,cards){
  const all=[...db,...userDecks];
  const normal=all.filter(d=>d.rule==='노말').map(d=>String(d.no));
  const byNo=new Map(all.map(d=>[String(d.no),d]));
  return [...new Set([...deckNos,...normal])].map(no=>byNo.get(no)).filter(d=>d&&d.cards.every(([id])=>cards[id]));
}
