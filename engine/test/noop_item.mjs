// 작동 안 하는 아이템 효과 찾기: node engine/test/noop_item.mjs 0 ; ... 1  (절반씩. 의심 목록 /tmp/noop_I_0.json, _1.json)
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

const G=await import(R+'game.js');
function run(id,fx,sd,pool,steps){
  const {S,mk}=build(sd,pool,fx); const cd=cards[id];
  const hooks=G.hooks(S);
  const me=rnd(2); const P=S.players[me];
  const bearers=U.filter(u=>G.canEquip(cards[u],cd)); const fav=bearers.filter(u=>pool.includes(u));
  const want=bearers.length?(fav.length&&rnd(2)?pick(fav):pick(bearers)):null;
  const slot=rnd(3)===0?1:0;
  if(want){P.field[slot]=null; const sa=S.attacker; S.attacker=me; P.soul={a:{불:30,물:30,대지:30,숲:30,빛:30,암흑:30,금속:30,무:30},t:200}; try{act(S,{t:'summon',h:handAdd(P,mk(want)),slot})}catch(e){} S.attacker=sa;}
  const u=P.field.find(x=>x&&x.kind==='U'&&G.canEquip(cards[x.card.id],cd)); if(!u)return 'none'+sd;
  try{hooks.equip(u,id,{free:true})}catch(e){}
  if(rnd(3)===0)u.base={...u.base,hp:40};
  synergy(S,hooks);
  for(let i=0;i<steps&&S.winner==null;i++){const a=G.legalActions(S); if(!a.length)break; act(S,a[rnd(a.length)]);}
  return snap(S);
}
const out=[]; let errs={}, total=0, none=0;
const sig=new Set(); const all=by('I').filter(i=>{const k=JSON.stringify([(effects[i]||[]).map(r=>[r[0],r[1],r[2],r[3],r[4],r[5],r[7],r[8]]),cards[i].eq]); if(sig.has(k))return false; sig.add(k); return true;});
const part=+process.argv[2]; const list=all.filter((_,j)=>j%2===part); const from=0,to=list.length;
for(const id of list.slice(from,to)){
  const rows=effects[id]||[];
  for(let i=0;i<rows.length;i++){
    if(supported(rows[i],'I')!==true)continue; if((rows[i][7]||'').includes('B'))continue; const COMB=['on_attack','on_kill','on_defend','on_damaged','on_destroy'];
    if(rows[i][3]==='grant_skill'&&rows[i][5]==='while_equipped'&&rows.some(r=>COMB.includes(r[0])))continue;
    total++;
    const text=rows[i].join(' ')+' '+cards[id].n;
    const pool=names.filter(([u,n])=>(n.length>1&&text.includes(n))||(cards[u].race&&cards[u].race!=='없음'&&text.includes(cards[u].race))||(cards[u].at&&text.includes(cards[u].at))).map(x=>x[0]);
    const cut={...effects,[id]:rows.filter((_,j)=>j!==i)};
    let live=false;
    for(let sd=1;sd<=40&&!live;sd++){ try{ if(run(id,effects,sd,pool,4+sd%30)!==run(id,cut,sd,pool,4+sd%30))live=true; }catch(e){const m=String(e.message).slice(0,80);errs[m]=(errs[m]||0)+1;} }
    if(!live)out.push([id,cards[id].n,rows[i].slice(0,6).join(' | ')]);
  }
}
console.log('unique',all.length,'cards',list.length,'range',from,to,'supported rows',total,'no-op suspects',out.length,'errors',JSON.stringify(Object.entries(errs).sort((a,b)=>b[1]-a[1]).slice(0,4)));
fs.writeFileSync('/tmp/noop_I_'+part+'.json',JSON.stringify(out));
