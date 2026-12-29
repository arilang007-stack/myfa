// 핸드 = 칸 고정 6칸(12-19 사용자 확정). P.hand는 길이 opt.hand(6)의 배열, 빈칸은 null.
// 카드를 내면 그 칸만 비고 나머지는 제자리(당겨지지 않음). 채우기·생성은 빈칸 중 앞 칸부터.
// 시험 코드가 짧은 배열을 넣어도 동작하도록, 칸 수는 항상 SIZE 기준으로 본다.
export const SIZE = 6;
export const handCards = P => P.hand.filter(Boolean);                 // 칸 순서대로 카드만
export const handCount = P => P.hand.reduce((n, c) => n + (c ? 1 : 0), 0);
export const handFree = P => { for (let i = 0; i < SIZE; i++) if (!P.hand[i]) return i; return -1; };
export const handFull = P => handFree(P) < 0;
export function handNorm(P) { const h = Array(SIZE).fill(null); for (let i = 0; i < SIZE; i++) h[i] = P.hand[i] || null; P.hand = h; return P.hand; }
// 빈칸 중 앞 칸에 넣음. 넣은 칸 번호(0부터), 자리가 없으면 -1
export function handAdd(P, card) { const i = handFree(P); if (i < 0) return -1; handNorm(P); P.hand[i] = card; return i; }
// 칸 비우기(카드를 돌려줌)
export function handTake(P, i) { handNorm(P); const c = P.hand[i]; P.hand[i] = null; return c; }
// 이 카드가 있던 칸을 비움
export function handRemove(P, card) { const i = P.hand.indexOf(card); return i >= 0 ? handTake(P, i) : null; }

// One temporary hand-level discount, retained until the existing episode restore
// path expires it. Snapshot both level and payment so restoring a level cannot
// leave a cheaper card in later zones; preserve any prior permanent changes.
export function temporaryHandDiscount(card, def, min=1) {
  const lv=card.lvOv??def.lv,base=card.costOv||def.cost||{a:{},t:lv};
  if(!Number.isInteger(lv)||lv<=min)return false;
  const cost={a:{...(base.a||{})},t:base.t+(card.costAdd||0)};
  if(cost.t<=0)return false;
  const colored=()=>Object.values(cost.a).reduce((n,v)=>n+v,0);
  if(cost.t<=colored()){
    const k=Object.keys(cost.a).find(k=>cost.a[k]>0);if(!k)return false;cost.a[k]--;
  }
  cost.t--;
  if(!card.episodeBack)card.episodeBack={lv:card.lvOv,perm:card.lvPerm,cost:card.costOv,add:card.costAdd};
  const upkeep=Math.max(0,(def.up||0)+(card.hup||0)-(card.episodeUp||0));
  const cut=Math.max(0,upkeep-Math.max(0,cost.t-colored()));
  if(cut)card.episodeUp=(card.episodeUp||0)+cut;
  card.lvOv=lv-1;card.costOv=cost;delete card.costAdd;delete card.lvPerm;
  return true;
}
