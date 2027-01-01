// Display labels only. Charge, thresholds and actions belong to the engine.
const elements={다크:'암흑',파이어:'불',워터:'물',포레스트:'숲',포레스:'숲',메탈:'금속',어스:'대지',세인트:'빛',홀리:'빛'};
const lands={다크:'스컬시티 → 해골도시',파이어:'강자의왕국 → 고블린왕국',워터:'생환의도시 → 갑골위문명',포레스:'숲의안식처 → 세계수의그늘',메탈:'초복합연구실 → 이동식연구소',어스:'지나간자리 → 솟아난호수',홀리:'클라우드시티 → 구름도시'};
const summons={다크:'U05324',파이어:'U05325',워터:'U05326',포레스:'U05327',포레스트:'U05327',메탈:'U05328',어스:'U05329',세인트:'U05330'};
const ranks={마력흡수:'에벨뷔트',지옥의불길:'플랜로어',워터스트림:'워터드래곤',위압의포효:'루루아라크',라이프콜렉트:'무명의괴도',강렬한집중:'뉴제',천상의벼락:'케를랑'};
export function heroInfo({n,card},cards,notes){
  const prefix=n.replace(/(소울|서머닝|아레아)$/,'');
  const element=elements[prefix]||cards[card]?.at;
  if(n.endsWith('소울')&&elements[prefix])return {element,icon:'soul',text:'이번 턴 '+element+' 소울 +1'};
  if(n.endsWith('아레아')&&lands[prefix])return {element,icon:'land',text:'LP 1 소모 · '+lands[prefix]};
  if(n.endsWith('서머닝')&&summons[prefix])return {element,icon:'gate',text:cards[summons[prefix]].n+' 소환 · 공격력과 체력 영구 +1'};
  let text;
  if(ranks[n])text=ranks[n]+' 등급 1단계 상승. 필드에 없으면 소각장에서 1장 삭제 후 빈 핸드에 N등급 생성.';
  else if(n==='포레스켄드풀')text='상대 핸드의 모든 마법에 무소울 비용 +1';
  else{
    const line=(notes[card]?.[0]||'').split(/[★▶\n]/).find(s=>/\(히어로[^)]*카운터\)/.test(s)||s.trim().startsWith(n+' :')&&!s.includes('카운터 수가'));
    text=line?.replace(/^.*?\(히어로[^)]*카운터\)|^[^:：]+[:：]/,'').replace(/^\s*[:：]?\s*(사용시,?\s*)?/,'').trim();
  }
  return {element,icon:'crown',text:text||'효과 정보 없음'};
}
export const heroSnapshot=players=>players.map(p=>p.hero.map(({n,c,need,card})=>({n,c,need,card})));
export const charged=h=>h.need>0&&h.c>=h.need;
