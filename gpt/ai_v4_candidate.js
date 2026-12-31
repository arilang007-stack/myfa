// 준비 단계 하나를 진행한다. 전투와 상대의 비공개 정보 처리는 엔진에 맡긴다.
import { makeRng } from '../engine/rng.js';
import { hooks, actor, legalActions, act, stat } from '../engine/game.js';
import { shadowCost, shadowReady, upkeepOf, freeEquip } from '../engine/effects.js';
import { unitStats, coinDelta } from '../engine/parse.js';

const unit = u => u?.kind === 'U';
const ready = { t: 'ready' };
const enemy = /^(enemy_field_unit|all_enemies|opponent|first_enemy|last_enemy)/;
const ally = /^(all_allies|ally_field_unit|first_ally|last_ally)/;

const levels = new Map([['쉬움','easy'],['보통','normal'],['어려움','hard'],
  ['easy','easy'],['normal','normal'],['hard','hard']]);

// 게임 난수열을 소비하지 않는다. 난이도와 무관하게 공개 정보와 내 핸드만 본다.
export function chooseLegacyAction(S, options = {}) {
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
  if (hard && P.back.length>=2 && P.life>5 && actions.some(a=>a.t==='shuffle') && team.length<=1 && !P.hand.some(c=>c && S.cards[c.id].t==='U')) return {t:'shuffle'};
  if (terrain.length) {
    const yieldOf = a => (P.hand[a.h].prodOv || info(a).prod)?.t || 0;
    return terrain.sort((a,b) => yieldOf(b)-yieldOf(a))[0];
  }
  // 구조화 복사가 없는 환경에서는 기존 평가식을 유지한다.
  if (hard && typeof structuredClone === 'function' && S.cards.U02910) return plan(S,P,actions);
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

// 보통·어려움의 전략을 분리 시험할 수 있도록 이전 정책도 유지한다.
const formations = new WeakMap();
export function chooseAction(S, options = {}) {
  const level = levels.get(options.level ?? '보통');
  if (level === 'easy' || S.phase === 'over' || typeof structuredClone !== 'function' || !S.cards.U02910)
    return chooseLegacyAction(S,options);
  if (!level) throw new RangeError('지원하지 않는 난이도');
  const P=S.players[actor(S)], actions=legalActions(S);
  const key=formationKey(S,P), cached=formations.get(S);
  if(cached?.key===key)return nextSwap(P,cached.order,actions)||ready;
  const early=resourceChoice(S,P,actions,level);
  if(early)return early;
  const greedy=chooseLegacyAction(S,options);
  const playable=actions.some(a=>['summon','magic','item','hero','shadow','enchant'].includes(a.t));
  if (greedy.t==='shuffle' && P.life>5 && P.deck.length>2 && (level!=='normal'||!playable))return greedy;
  if (greedy.t==='shuffle' && (level!=='normal'||!playable))return ready;
  // A paid redraw must not bypass a legal battle plan.
  const fallback=greedy.t==='shuffle'?ready:greedy;
  if(level==='normal'&&options.recovery&& !playable){
    const recovery=blockedHandChoice(S,P,actions);
    if(recovery)return recovery;
  }
  if (!actions.some(a=>a.t==='swap'?a.slot!=null:!['ready','shuffle','burn'].includes(a.t))
      && (P.life<=5 || P.hand.filter(Boolean).length<6 || P.back.length<5))return ready;
  try {
    return safeSimulation(S,()=>{
      const a=level==='normal' ? tacticalChoice(S,P,fallback,options.economy!==false) : greedy;
      if(a.t!=='ready')return a;
      const burn=discardChoice(S,P,actions);
      if(burn)return burn;
      const order=formationOrder(S,P,actions);
      formations.set(S,{key,order});
      return nextSwap(P,order,actions)||ready;
    });
  } catch(e) {
    options.onPredictionError?.(e);
    return fallback;
  }
}
// 자원 정책에는 내 핸드와 공개된 필드·지형·장수만 쓴다.
function resourceChoice(S,P,actions,level){
  const terrain=actions.filter(a=>a.t==='terrain');
  const hand=P.hand.filter(Boolean), income=prod(S,P);
  if(terrain.length){
    const demand={};
    for(const c of hand){
      const d=S.cards[c.id];
      if(d.t==='L')continue;
      for(const [k,n] of Object.entries((c.costOv||d.cost)?.a||{}))
        demand[k]=Math.max(demand[k]||0,n-(P.soul.a[k]||0));
    }
    const rating=a=>{
      const c=P.hand[a.h],d=S.cards[c.id],pr=c.prodOv||d.prod;
      let value=pr?.t||0;
      for(const [k,n] of Object.entries(pr?.a||{}))value+=.8*Math.min(n,demand[k]||0);
      return value-.06*(c.lpOv??d.lp??0)-.15*((c.costOv||d.cost)?.t||0);
    };
    return terrain.sort((a,b)=>rating(b)-rating(a))[0];
  }
  const shuffle=actions.find(a=>a.t==='shuffle');
  if(shuffle && P.life>9 && hand.length===6 && P.deck.length>=8 && income<5 &&
     !hand.some(c=>S.cards[c.id].t==='L') && !actions.some(a=>a.t==='summon'&&(level==='normal'||income>=3)))
    return shuffle;
}

// A completely blocked early hand may exchange one unusable card for a draw.
// Do not burn playable cards, scarce terrain, or additional cards after a hole opens.
function blockedHandChoice(S,P,actions){
  if(P.life<=12||P.back.length>=5||P.deck.length<8||P.hand.filter(Boolean).length!==6)return null;
  if(P.field.filter(unit).length>=2)return null;
  const income=prod(S,P), colors={};
  for(const l of P.back)for(const [k,n] of Object.entries((l.prodOv||S.cards[l.id].prod)?.a||{}))colors[k]=(colors[k]||0)+n;
  const units=P.hand.filter(c=>S.cards[c.id].t==='U');
  const rank=a=>{
    const c=P.hand[a.h],d=S.cards[c.id],cost=c.costOv||d.cost;
    if(d.t==='L'||S.effects?.[c.id]?.some(r=>r[0]==='on_discard'))return -Infinity;
    if(d.t==='U'&&units.length<=1)return -Infinity;
    const deficit=Math.max(0,(cost?.t||0)+(c.costAdd||0)-income-1);
    const mismatch=Object.entries(cost?.a||{}).reduce((n,[k,v])=>n+Math.max(0,v-(colors[k]||0)),0);
    const duplicate=P.hand.filter(x=>x.id===c.id).length-1;
    return deficit+2*mismatch+duplicate*.6+(d.t==='I'&&!P.field.some(unit)?3:0);
  };
  const ranked=actions.filter(a=>a.t==='burn').map(a=>({a,score:rank(a)})).sort((a,b)=>b.score-a.score);
  return ranked[0]?.score>=2?ranked[0].a:null;
}

// 핸드가 이미 비었으면 추가 보충 비용을 감수하지 않는다.
// 초과 지형이나 당장 쓸 곳 없는 중복 장비 한 장만 교체한다.
function discardChoice(S,P,actions){
  if(P.life<=5||P.deck.length<5||P.hand.filter(Boolean).length!==6||P.back.length<5)return null;
  const burns=actions.filter(a=>a.t==='burn');
  const surplus=burns.filter(a=>S.cards[P.hand[a.h].id].t==='L');
  if(P.back.length>=S.opt.backfield || (prod(S,P)>=8&&surplus.length>=3))
    return surplus.find(a=>!S.effects?.[P.hand[a.h].id]?.length);
  if(!P.field.some(unit)&&!P.hand.some(c=>S.cards[c.id].t==='U')){
    const items=burns.filter(a=>S.cards[P.hand[a.h].id].t==='I');
    if(items.length>=2)return items.find(a=>!S.effects?.[P.hand[a.h].id]?.some(r=>r[0]==='on_discard'));
  }
  return null;
}

function safeSimulation(S,fn) {
  const saved=[S.cards,S.effects].filter(Boolean).map(db=>[
    db,new Map(Object.keys(db).filter(k=>k.startsWith('T_')).map(k=>[k,db[k]]))
  ]);
  try{return fn();}
  finally {
    for(const [db,old] of saved){
      for(const k in db)if(k.startsWith('T_')&&!old.has(k))delete db[k];
      for(const [k,v] of old)db[k]=v;
    }
  }
}
// 같은 공개 정보, 같은 가상 난수에서 실제 준비 행동의 결과를 비교한다.
function tacticalChoice(S,P,greedy,economy) {
  const me=P.i, start=copyBoard(S,publicBoard(S,me),97+S.turn);
  const candidates=comboOrders(start,me);
  if(!candidates.length)return greedy;
  const selected=[], add=a=>{
    if(a&&a.t!=='ready'&&!selected.some(b=>JSON.stringify(b)===JSON.stringify(a)))selected.push(a);
  };
  add(greedy);
  for(const kind of ['summon','magic','item','hero','shadow','enchant'])add(candidates.find(a=>a.t===kind));
  for(const a of candidates)if(selected.length<10)add(a);
  const value=b=>(rollout(S,b,me,0,true,economy)+rollout(S,b,me,1,true,economy))/2;
  let best=value(start), choice=ready;
  const beam=[];
  for(const a of selected){
    const child=copyBoard(S,start,97+S.turn);
    act(child,a);
    const score=value(child)+(a.t==='summon'?1:0);
    if(score>best+.05){best=score;choice=a;}
    beam.push({b:child,a,score});
  }
  // 두 행동을 묶으면 이득인 조합도 평가한다 (소환 후 마법·아이템 등).
  for(const {b,a} of beam.sort((x,y)=>y.score-x.score).slice(0,2)){
    const next=comboOrders(b,me);
    const follow=[...new Set([next.find(x=>x.t==='summon'),next.find(x=>x.t==='magic'),next.find(x=>x.t==='item'),next.find(x=>x.t==='enchant'||x.t==='shadow'||x.t==='hero'),...next.slice(0,2)].filter(Boolean))];
    for(const f of follow){
      const child=copyBoard(S,b,97+S.turn);act(child,f);
      const score=value(child)+(f.t==='summon'?1:0);
      if(score>best+.1){best=score;choice=a;}
    }
  }
  return choice;
}
const formationKey=(S,P)=>[S.turn,S.phase,P.i,...P.field.filter(Boolean).map(u=>u.card.k).sort((a,b)=>a-b)].join(':');
const fieldOrder=P=>P.field.filter(Boolean).map(u=>u.card.k);
function nextSwap(P,order,actions) {
  const slots=P.field.flatMap((u,i)=>u?[i]:[]);
  const i=slots.findIndex((slot,j)=>P.field[slot].card.k!==order[j]);
  if(i<0)return null;
  const j=slots.findIndex(slot=>P.field[slot].card.k===order[i]);
  return actions.find(a=>a.t==='swap'&&a.slot===Math.min(slots[i],slots[j])&&a.to===Math.max(slots[i],slots[j]));
}
function formationOrder(S,P,actions){
  const current=fieldOrder(P), occupied=P.field.filter(Boolean);
  if(!actions.some(a=>a.t==='swap'&&a.slot!=null))return current;
  const me=P.i, start=copyBoard(S,publicBoard(S,me),97+S.turn);
  const strength=u=>u.lv*1.5+stat(u,'ap')+stat(u,'hp')*.7+stat(u,'dp')*.6;
  const sorted=sign=>occupied.slice().sort((a,b)=>unit(a)!==unit(b)?(unit(a)?1:-1):unit(a)?sign*(strength(a)-strength(b)):0).map(u=>u.card.k);
  const orders=[current,sorted(1),sorted(-1)];
  for(let i=0;i<current.length;i++)for(let j=i+1;j<current.length;j++){
    const order=current.slice();[order[i],order[j]]=[order[j],order[i]];orders.push(order);
  }
  const seen=new Set(), units=new Map(occupied.map(u=>[u.card.k,u]));
  const preference=order=>{
    let n=0, score=0;
    for(const id of order){if(unit(units.get(id)))n++;else score-=n*.18;}
    if(S.phase==='def'){const first=order.find(id=>unit(units.get(id)));if(first!=null)score-=strength(units.get(first))*.025;}
    return score;
  };
  let best=-Infinity, result=current;
  for(const order of orders){
    if(seen.has(order.join(',')))continue;seen.add(order.join(','));
    const b=copyBoard(S,start,97+S.turn), p=b.players[me];
    let a;
    for(let i=0;i<current.length&&(a=nextSwap(p,order,legalActions(b)));i++)act(b,a);
    const score=(rollout(S,b,me,0)+rollout(S,b,me,1))/2+preference(order);
    if(score>best+.05){best=score;result=order;}
  }
  return result;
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


// 새로 생성한 판만 전개한다. 숨겨진 카드, 원본 로그, 실제 난수 상태를 가져오지 않는다.
function publicBoard(S, me) {
  let uid=1000000;
  const dummy=()=>({id:'U02910',k:uid++});
  const players=S.players.map(p=>{
    const mine=p.i===me;
    return {i:p.i,life:p.life,lp:p.lp,back:p.back,grave:mine?p.grave:[],
      field:p.field.map(u=>mine||unit(u)?u:null),
      hand:mine?p.hand:Array.from({length:p.hand.length},(_,i)=>i<p.hand.filter(Boolean).length?dummy():null),
      deck:Array.from({length:p.deck.length},dummy),deck0:p.deck0,
      ench:p.ench.map(stack=>stack.filter(e=>e.owner===me)),soul:mine?p.soul:{a:{},t:0},
      nextSoul:mine?p.nextSoul:{a:{},t:0},shuffled:true,placed:true,hero:mine?p.hero:[]};
  });
  return {players,uid,turn:S.turn,phase:S.phase,attacker:S.attacker,winner:null};
}
function copyBoard(S,b,seed) {
  const {players,uid,turn,phase,attacker,winner}=b;
  return {...structuredClone({players,uid,turn,phase,attacker,winner}),
    opt:S.opt,cards:S.cards,effects:S.effects,ab:S.ab,log:[],rng:makeRng(seed)};
}
const prod=(S,p)=>p.back.reduce((n,c)=>n+((c.prodOv||S.cards[c.id].prod)?.t||0),0);
function scoreSide(S,p,economy=false) {
  let score=p.life, income=prod(S,p);
  const upkeep=p.field.filter(unit).reduce((n,u)=>n+upkeepOf(S,u),0);
  score-=Math.max(0,upkeep-income)*1.8;
  if(p.life<=5)score-=(6-p.life)*1.5;
  for (const u of p.field) if(unit(u)) {
    const read=k=>(stat(u,k,[])+stat(u,k,[1,1,1,1,1]))/2;
    score+=1.5+u.lv*.88+.62*Math.min(13,read('ap'))+.22*Math.min(16,read('hp')+read('dp'))-.42*upkeepOf(S,u);
  }
  // Net production determines next-turn ability to defend or use support cards.
  return score+Math.min(7,income)*.85+(economy?Math.min(8,Math.max(0,income-upkeep))*.85:0);
}
function evaluate(S,me,economy=false) {
  if(S.winner!=null)return S.winner===me?150:-150;
  return scoreSide(S,S.players[me],economy)-scoreSide(S,S.players[1-me],economy);
}
// 공개된 생산량과 유지비로 예상한 상대 추가 유닛. 실제 상대 카드와 무관하다.
function addGuard(S,p,amount) {
  const i=p.field.indexOf(null);
  if(i<0||amount<1||!S.cards.U02910)return;
  const lv=Math.min(5,amount);
  const t=hooks(S).summon(p,'U02910',i,{});
  if(t) {
    t.lv=lv;t.upd=Math.floor(lv/2)-1;t.base={ap:lv+1,dp:lv>=3?1:0,hp:lv+1};t.coin={};
  }
}
// 이번 전투 후 공수가 바뀐 다음 전투까지 진행한다. 가상 난수는 후보끼리 공유한다.
function rollout(S,b,me,scenario,prepare=false,economy=prepare) {
  const s=copyBoard(S,b,12347*S.turn+scenario*71839);
  if(s.phase==='over')return evaluate(s,me,economy);
  const p=s.players[me],q=s.players[1-me];
  if(prepare)prepareMagic(s,p,scenario);
  if(s.phase==='atk'){
    act(s,ready);
    const mana=prod(s,q)+1-q.field.filter(unit).reduce((sum,u)=>sum+upkeepOf(s,u),0);
    if(scenario%2) addGuard(s,q,mana);
  }
  act(s,ready);
  const now=evaluate(s,me,economy);
  if(s.phase==='over')return now;
  addGuard(s,q,q.soul.t+1);
  if(!(scenario%2)) addGuard(s,p,p.soul.t+1);
  act(s,ready);act(s,ready);
  return now*.78+evaluate(s,me,economy)*.22;
}
// Forecast a formation the AI can legally reach before ready. Magic first;
// in one defensive scenario try weaker blockers ahead of valuable units.
function prepareMagic(S,P,scenario){
  const occupied=P.field.filter(Boolean);
  if(occupied.length<2)return;
  const strength=u=>u.lv*1.5+stat(u,'ap')+stat(u,'hp')*.7+stat(u,'dp')*.6;
  const order=occupied.slice().sort((a,b)=>{
    if(unit(a)!==unit(b))return unit(a)?1:-1;
    return scenario&&S.phase==='def'&&unit(a)?strength(a)-strength(b):0;
  }).map(u=>u.card.k);
  for(let i=0;i<occupied.length;i++){
    const a=nextSwap(P,order,legalActions(S));if(!a)break;act(S,a);
  }
}
// Score only which legal candidates to examine earlier. The engine rollout
// still decides their actual value. No deck order or opposing hand identities.
function comboOrders(S,me){
  const P=S.players[me], team=P.field.filter(unit).map(u=>S.cards[u.card.id]);
  const ownHand=P.hand.filter(c=>c&&S.cards[c.id]?.t==='U').map(c=>S.cards[c.id]);
  const ownMagic=[...P.hand.filter(Boolean),...P.field.filter(u=>u?.kind==='M').map(u=>u.card)]
    .filter(c=>S.cards[c.id]?.t==='M');
  const matches=(rows,defs)=>rows.some(r=>{
    const txt=String(r[1]||'')+' '+String(r[4]||'');
    return defs.some(d=>[d.race,d.aff,d.n].some(x=>x&&x!=='없음'&&x.length>=2&&txt.includes(x)));
  });
  const score=a=>{
    const c=P.hand[a.h], d=c&&S.cards[c.id],rows=d?(S.effects?.[c.id]||[]):[];
    if(a.t==='summon'){
      // Give a candidate that enables known spell conditions a chance in the search.
      const links=ownMagic.filter(m=>matches(S.effects?.[m.id]||[],[d])).length;
      return 2+Math.min(3,links)*.7+(team.some(t=>t.race===d.race&&d.race!=='없음')?.35:0);
    }
    if(a.t==='magic'||a.t==='enchant'){
      return 2+(matches(rows,team)?1.6:0)+(matches(rows,ownHand)?.7:0);
    }
    if(a.t==='item')return 2+(matches(rows,[S.cards[P.field[a.slot].card.id]])?1.6:0);
    return 2;
  };
  return orders(S,me).sort((a,b)=>score(b)-score(a));
}
function orders(b,me) {
  const seen=new Set(), out=[];
  const actions=legalActions(b);
  const order={hero:0,summon:1,magic:2,shadow:3,item:4,enchant:5};
  const priority=a=>10*(order[a.t]??6)+(a.t==='summon'?Math.abs(a.slot-1):a.slot??0);
  for(const a of actions.sort((x,y)=>priority(x)-priority(y))){
    if (!['summon','item','magic','hero','shadow','enchant'].includes(a.t))continue;
    if (a.t==='shadow' && b.players[me].field[a.slot].shUse?.[a.k])continue;
    if(a.t==='summon'||a.t==='magic'){
      const pos=b.players[me].field.slice(0,a.slot).filter(Boolean).length;
      const key=a.h+'-'+pos;
      if (a.t==='magic' && pos>0 && seen.has(a.h+'-0')) continue;
      if(seen.has(key))continue;
      seen.add(key);
    }
    out.push(a);
  }
  return out;
}
function plan(S,P,actions) {
  const me=P.i, q=S.players[1-me];
  const shuffle=actions.find(a=>a.t==='shuffle');
  if (shuffle && P.life>6 && !actions.some(a=>a.t==='summon') &&
      (P.back.length<4 || !P.field.some(unit) && !P.hand.some(c=>c && S.cards[c.id].t==='U'))) return shuffle;
  if(!actions.some(a=>['summon','item','magic','shadow','hero','enchant'].includes(a.t)))return ready;
  // 엔진은 카드 사전의 객체 동일성으로 초기화를 판단한다. 가상 전투에서
  // 추가한 임시 카드가 실제 대전에 남지 않도록 사전을 복구한다.
  const saved=[S.cards,S.effects].filter(Boolean).map(db=>[
    db, new Map(Object.keys(db).filter(k=>k.startsWith('T_')).map(k=>[k,db[k]]))
  ]);
  try {
    return search(S,P,q,shuffle);
  } finally {
    for(const [db,old] of saved) {
      for(const k in db) if(k.startsWith('T_') && !old.has(k)) delete db[k];
      for(const [k,v] of old) if(db[k]!==v) db[k]=v;
    }
  }
}

// 각 단계의 상위 두 순서를 연장하고 첫 행동만 실행한 뒤 다시 판단한다.
function search(S,P,q,shuffle) {
  const me=P.i;
  const start=copyBoard(S,publicBoard(S,me),S.turn+97);
  const value=b=>[0,1,2,3].reduce((sum,i)=>sum+rollout(S,b,me,i),0)/4;
  let best=value(start), choice=ready, beam=[{b:start}], tested=0;
  for(let depth=0;depth<3 && tested<13;depth++){
    const next=[];
    for(const {b,first} of beam){
      for(const a of orders(b,me).slice(0,depth===0?7:4)){
        if(tested++>=13)break;
        const child=copyBoard(S,b,97+S.turn+depth);
        act(child,a);
        const score=value(child) + .04*(depth+1) + (a.t==='summon' ? 1 : 0);
        if(score>best){best=score;choice=first||a;}
        if(child.phase!=='over')next.push({b:child,first:first||a,score});
      }
    }
    if (!next.length) break;
    beam=next.sort((a,b)=>b.score-a.score).slice(0,2);
  }
  if (choice===ready && shuffle && P.life>4 && (P.field.filter(unit).length<=1 || q.field.some(unit))) return shuffle;
  return choice;
}
