// 작동 안 하는 인첸트 효과 찾기: node engine/test/noop_enchant.mjs E  (의심 목록 /tmp/noop_E.json. 조건을 못 갖춘 것도 섞여 나오므로 직접 확인)
import fs from 'fs';
const R=new URL('../', import.meta.url).href;
const {newGame,act}=await import(R+'game.js');
const {supported,runEffects,synergy,enchantStateStart,statusTick}=await import(R+'effects.js');
const {handAdd}=await import(R+'hand.js');
const rd=f=>JSON.parse(fs.readFileSync(new URL(R+'data/'+f)));
const cards=rd('cards.json'),effects=rd('effects.json'),abil=fs.existsSync(new URL(R+'data/abilities.json'))?rd('abilities.json'):null;
const TYPE=process.argv[2]||'E';
const ids=Object.keys(cards), by=t=>ids.filter(i=>cards[i].t===t);
const U=by('U'),L=by('L'),M=by('M'),I=by('I'),E=by('E');
const names=U.map(i=>[i,cards[i].n,JSON.stringify(cards[i])]);
let seed=1; const rnd=n=>(seed=(seed*48271)%2147483647)%n; const pick=a=>a[rnd(a.length)];
const H={}; 
function build(sd,pool,fx,me){
  seed=sd*7919+1;
  const S=newGame({cards,decks:[Array(50).fill(L[0]),Array(50).fill(L[0])],effects:fx,abilities:abil,seed:sd});
  S.attacker=rnd(2); S.phase='atk'; S.turn=3+rnd(6);
  let k=900; const mk=id=>({id,k:k++});
  const big=()=>({a:{불:30,물:30,대지:30,숲:30,빛:30,암흑:30,금속:30,무:30},t:200});
  S.players.forEach((P,pi)=>{P.hand=Array(6).fill(null);P.soul=big();P.life=10+rnd(30);
    const n=2+rnd(4);
    for(let j=0;j<n&&j<P.field.length;j++){const mp=pool.filter(i=>cards[i].t==='M'),up=pool.filter(i=>cards[i].t==='U'); const id=rnd(3)===0?(mp.length&&rnd(2)?pick(mp):pick(M)):(up.length&&rnd(2))?pick(up):pick(U);
      try{const h=handAdd(P,mk(id)); const sa=S.attacker; S.attacker=pi; P.soul=big(); act(S,{t:cards[id].t==='M'?'magic':'summon',h,slot:j}); S.attacker=sa;}catch(e){}}
    P.field.forEach(u=>{if(!u||u.kind!=='U')return; if(rnd(3)===0){u.kills=rnd(3);} if(rnd(3)===0){try{G.hooks(S).equip(u,pick(pool.filter(i=>cards[i].t==='I').concat(I)),{free:true})}catch(e){}} if(rnd(2))u.dmg=rnd(3); if(rnd(4)===0)(u.st=u.st||[]).push({name:pick(['중독','마비','화상','빙결','침묵','결계']),turns:2}); });
    P.hand=Array(6).fill(null); for(let j=0;j<rnd(5);j++)P.hand[j]=mk(pick([...U,...M,...I,...L,...pool]));
    P.grave=Array.from({length:rnd(12)},()=>mk(rnd(2)&&pool.length?pick(pool):pick([...U,...M,...I,...E])));
    P.deck=Array.from({length:20},()=>mk(rnd(3)===0&&pool.length?pick(pool):pick([...U,...M,...L])));
    P.back=Array.from({length:rnd(8)},()=>mk(pick(L)));
  });
  return {S,mk};
}
const snap=S=>JSON.stringify(S,(k,v)=>(k==='cards'||k==='effects'||k==='ab'||k==='log')?undefined:typeof v==='function'?undefined:v);
const hooksStub=()=>{};
function run(id,fx,sd,pool){
  const {S,mk}=build(sd,pool,fx); hooks=G.hooks(S); const me=rnd(2), cd=cards[id];
  const slot=cd.slot??rnd(5); const F=S.players[cd.side==='foe'?1-me:me];
  const before=S.log.length;
  if(TYPE==='E'){F.ench[slot]=[{card:mk(id),owner:me,keep:+cd.keep||1,up:cd.up||0,placedTurn:S.turn-1,ok:true,open:true}]; if(rnd(2))F.ench[slot][0].keep=1+rnd(5); if(rnd(2)){const o=S.players[rnd(2)],os=rnd(5),eid=pool.filter(i=>cards[i].t==='E').length&&rnd(2)?pick(pool.filter(i=>cards[i].t==='E')):pick(E); (o.ench[os]===F.ench[slot]?0:o.ench[os].push({card:mk(eid),owner:o.i,keep:2,up:0,placedTurn:1,ok:true,open:true}));}
    const ctx={slotUnit:F.field[slot],src:id};
    force(S,id,F,slot,me,mk,sd); ctx.slotUnit=F.field[slot]; if(process.env.DBG&&sd<4)console.log(id,slot,F.i,me,F.field[slot]&&{k:F.field[slot].kind,n:cards[F.field[slot].card.id].n,st:F.field[slot].st,sk:cards[F.field[slot].card.id].sk}); synergy(S,hooks); runEffects(S,hooks,id,me,['on_enchant'],ctx); enchantStateStart(S,hooks); synergy(S,hooks); runEffects(S,hooks,id,me,['on_enchant_expire'],{...ctx,expire:true});}
  return snap(S);
}
const G=await import(R+'game.js'); let hooks;
const WANT={E00079:{foeE:'축복의초상화'},E00119:{foeE:'대지의주머니',m:1},E00236:{foeE:'크리스탈타워'},E00141:{u:'엘프',back:'넝쿨숲'},E00146:{dup:1},E00162:{dup:1},E00251:{water:1},E00333:{mat:'불'},E00458:{u:'노화공격'},E00476:{st:'빙결'},E00492:{u:'레인져'},E00598:{hp:1},E00606:{dp:1},E00667:{u:'저주공격'},E00668:{st:'중독'},E00670:{hp:1},E00710:{}};
const byName=n=>ids.find(i=>cards[i].n===n);
function force(S,id,F,slot,me,mk,sd){const w=WANT[id]; if(!w||process.argv[3]!=='w')return;
  const want=w.m||w.mat? M.filter(i=>!w.mat||cards[i].at===w.mat) : U.filter(i=>!w.u||JSON.stringify(cards[i]).includes(w.u)||JSON.stringify(effects[i]||[]).includes(w.u));
  if(want.length){F.field[slot]=null; const h=handAdd(S.players[F.i],mk(pick(want))); const sa=S.attacker; S.attacker=F.i; S.players[F.i].soul={a:{불:30,물:30,대지:30,숲:30,빛:30,암흑:30,금속:30,무:30},t:200}; try{act(S,{t:(w.m||w.mat)?'magic':'summon',h,slot})}catch(e){} S.attacker=sa;}
  const u=F.field[slot];
  if(w.st==='빙결')w.st='하급빙결';
  if(w.dup){for(const P of S.players){if(u){P.hand[0]=mk(u.card.id);}}}
  if(u&&u.kind==='U'){if(w.hp){u.base={...u.base,hp:150};u.dmg=0;} if(w.dp)u.base={...u.base,dp:40}; if(w.st)u.st=[{name:w.st,turns:2}]; if(w.dup){const n=S.players[F.i]; n.hand[0]=mk(u.card.id); n.hand[1]=mk(u.card.id);} }
  if(w.foeE)S.players[1-me].ench[0]=[{card:mk(byName(w.foeE)),owner:1-me,keep:2,up:0,placedTurn:1,ok:true,open:true}];
  if(w.back){const l=byName(w.back); if(l)S.players[me].back=[mk(l),mk(l),mk(l)];}
  if(w.water){const l=L.find(i=>cards[i].at==='물'); const k=F.ench[slot][0]?.keep||1; S.players[me].back=Array.from({length:Math.max(0,8-k)},()=>mk(l));}
}


const out=[]; let errs={}, total=0;
for(const id of (process.argv[3]==='w'?(process.env.ONLY?process.env.ONLY.split(','):Object.keys(WANT)):by(TYPE))){
  const rows=effects[id]||[]; 
  for(let i=0;i<rows.length;i++){
    if(supported(rows[i],TYPE)!==true)continue; if((rows[i][7]||'').includes('B'))continue; total++;
    const text=rows[i].join(' ')+' '+cards[id].n;
    const pool=names.filter(([u,n,j])=>(n.length>1&&text.includes(n))||((cards[u].race!=='없음'&&cards[u].race)&&text.includes(cards[u].race))||(cards[u].at&&text.includes(cards[u].at))).map(x=>x[0]);
    const cut={...effects,[id]:rows.filter((_,j)=>j!==i)};
    let live=false;
    for(let sd=1;sd<=250&&!live;sd++){ try{ if(run(id,effects,sd,pool)!==run(id,cut,sd,pool))live=true; }catch(e){errs[String(e.message).slice(0,80)]=(errs[String(e.message).slice(0,80)]||0)+1;} }
    if(!live)out.push([id,cards[id].n,rows[i].slice(0,6).join(' | ')]);
  }
}
console.log('supported rows',total,'no-op suspects',out.length,'errors',JSON.stringify(Object.entries(errs).sort((a,b)=>b[1]-a[1]).slice(0,6)));
fs.writeFileSync('/tmp/noop_'+TYPE+(process.argv[3]||'')+'.json',JSON.stringify(out));
