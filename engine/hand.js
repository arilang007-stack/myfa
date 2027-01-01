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
  const colored=()=>Object.values(cost.a).reduce((n,v)=>n+v,0),neutral=cost.t>colored();
  if(!neutral){
    const k=Object.keys(cost.a).find(k=>cost.a[k]>0);if(!k)return false;cost.a[k]--;
  }
  cost.t--;
  if(!card.episodeBack)card.episodeBack={lv:card.lvOv,perm:card.lvPerm,cost:card.costOv,add:card.costAdd};
  const upkeep=Math.max(0,(def.up||0)+(card.hup||0)-(card.episodeUp||0));
  const cut=Math.max(neutral?Math.min(1,upkeep):0,upkeep-Math.max(0,cost.t-colored()));   // 무소울부터: NCS가 있어도 유지비가 먼저 줄어듦
  if(cut)card.episodeUp=(card.episodeUp||0)+cut;
  card.lvOv=lv-1;card.costOv=cost;delete card.costAdd;delete card.lvPerm;
  return true;
}

// Permanent hand soul changes and temporary discounts may overlap on the same
// instance. Apply permanent changes to the saved baseline too, never to the
// printed definition. Recalculate upkeep from available neutral souls.
export function permanentHandSoulChange(card, def, {delta=-1,min=1,coloredOnly=false,attr=false}={}) {
  const sum = a => Object.values(a).reduce((n,v)=>n+v,0);
  const change = (lv0,c0,add) => {
    let lv=lv0??def.lv;
    const base=c0||def.cost||{a:{},t:lv};
    const cost={a:{...(base.a||{})},t:base.t+(add||0)};
    if(!Number.isInteger(lv))return null;
    if(delta<0){
      let n=0;
      while(n < -delta && lv>min && cost.t>min){
        if(coloredOnly||cost.t<=sum(cost.a)){
          const k=Object.keys(cost.a).find(k=>cost.a[k]>0);
          if(!k)break;
          cost.a[k]--;
        }
        cost.t--;lv--;n++;
      }
      if(!n)return null;
    }else if(delta>0){
      if(attr&&def.at&&!['무','없음'].includes(def.at))cost.a[def.at]=(cost.a[def.at]||0)+delta;
      cost.t+=delta;lv+=delta;
    }else return null;
    return {lv,cost};
  };
  const cur=change(card.lvOv,card.costOv,card.costAdd);
  if(!cur)return false;
  const back=card.episodeBack;
  const prior=back?change(back.lv,back.cost,back.add):cur;
  if(!prior)return false; // no permanent change can be applied to the baseline
  const baseUp=Math.max(0,(def.up||0)+(card.hup||0));
  const permanentUp=delta<0?Math.min(baseUp,Math.max(0,prior.cost.t-sum(prior.cost.a))):baseUp;
  if(def.t==='U'&&delta<0&&permanentUp!==baseUp)card.hup=(card.hup||0)+permanentUp-baseUp;
  card.lvOv=cur.lv;card.costOv=cur.cost;delete card.costAdd;
  if(back){
    Object.assign(back,{lv:prior.lv,cost:prior.cost,perm:true,add:undefined});
    card.episodeUp=def.t==='U'?Math.max(0,permanentUp-Math.max(0,cur.cost.t-sum(cur.cost.a))):0;
    delete card.lvPerm;
  }else card.lvPerm=true;
  return true;
}

// Temporary increases use the same restoration snapshot as decreases. The
// permanent level and payment are restored together after field use.
export function temporaryHandLevelChange(card,def,{delta,min=1,attr=false}={}) {
  if(delta<0){
    let changed=false;
    for(let i=0;i< -delta;i++)if(temporaryHandDiscount(card,def,min))changed=true;else break;
    return changed;
  }
  const lv=card.lvOv??def.lv,base=card.costOv||def.cost||{a:{},t:lv};
  if(!(delta>0)||!Number.isInteger(lv))return false;
  const cost={a:{...(base.a||{})},t:base.t+(card.costAdd||0)+delta};
  if(attr&&def.at&&!['무','없음'].includes(def.at))cost.a[def.at]=(cost.a[def.at]||0)+delta;
  if(!card.episodeBack)card.episodeBack={lv:card.lvOv,perm:card.lvPerm,cost:card.costOv,add:card.costAdd};
  card.lvOv=lv+delta;card.costOv=cost;delete card.costAdd;delete card.lvPerm;
  if(card.episodeUp)card.episodeUp=Math.max(0,(def.up||0)+(card.hup||0)-Math.max(0,cost.t-Object.values(cost.a).reduce((n,v)=>n+v,0)));
  return true;
}
