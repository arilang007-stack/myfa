// 마법 효과 점검: node engine/test/noop_magic.mjs  → 한 번도 변화 없는 행(noop), 반대편만 바뀌는 행(wrongside). /tmp/noop_M.json
import fs from 'fs';
const R=new URL('../', import.meta.url).href;
const {newGame,act}=await import(R+'game.js');
const {supported,runEffects,synergy,enchantStateStart,statusTick}=await import(R+'effects.js');
const {handAdd}=await import(R+'hand.js');
const rd=f=>JSON.parse(fs.readFileSync(new URL(R+'data/'+f)));
const cards=rd('cards.json'),effects=rd('effects.json'),abil=fs.existsSync(new URL(R+'data/abilities.json'))?rd('abilities.json'):null;
const TYPE='M';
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
const snap=(S,p)=>{const P=S.players[p];return JSON.stringify([P.field,P.hand,P.back,P.grave,P.deck,P.ench,P.soul,P.life,P.lp,P.hero,P.nextSoul],(k,v)=>k==='k'||k==='seq'?undefined:v);};
const G=await import(R+'game.js');
function run(id,fx,sd,pool){
  const {S,mk}=build(sd,pool,fx); const hooks=G.hooks(S), me=rnd(2);
  synergy(S,hooks); runEffects(S,hooks,id,me,['activated'],{src:id}); synergy(S,hooks);
  return {me,p:[snap(S,0),snap(S,1)],all:JSON.stringify(S,(k,v)=>(k==='cards'||k==='effects'||k==='ab'||k==='abilities'||k==='log'||k==='uid')?undefined:v)};
}
const noop=[],wrong=[];let errs={},total=0;
const PART=+(process.argv[2]||0),N=+(process.argv[3]||1);
let done=0;const mine=(process.env.ONLY?process.env.ONLY.split(','):by('M')).filter((_,i)=>i%N===PART),t0=Date.now();
const save=()=>fs.writeFileSync('/tmp/noop_M'+PART+(process.env.ONLY?'r':'')+'.json',JSON.stringify({done,of:mine.length,total,noop,wrong,errs}));
for(const id of mine){
  if(done++%25===0){save();console.log('카드',done,'/',mine.length,'행',total,'변화없음',noop.length,'반대편',wrong.length,Math.round((Date.now()-t0)/1000)+'s');}
  const rows=effects[id]||[];
  for(let i=0;i<rows.length;i++){
    if(rows[i][0]!=='activated'||supported(rows[i],'M')!==true||(rows[i][7]||'').includes('B'))continue; total++;
    const target=rows[i][2];
    const want=/^(enemy_|all_enemies|opponent|last_enemy)/.test(target)?'foe':/^(ally_|all_allies|last_ally)/.test(target)?'me':null;
    const text=rows[i].join(' ')+' '+cards[id].n;
    const pool=names.filter(([u,n])=>(n.length>1&&text.includes(n))||((cards[u].race!=='없음'&&cards[u].race)&&text.includes(cards[u].race))||(cards[u].aff&&cards[u].aff!=='없음'&&text.includes(cards[u].aff))||(cards[u].at&&text.includes(cards[u].at))).map(x=>x[0]);
    const cut={...effects,[id]:rows.filter((_,j)=>j!==i)};
    let live=0,right=0,bad=0;
    for(let sd=1;sd<=+(process.env.SEEDS||30)&&live<4;sd++){ try{ const a=run(id,effects,sd,pool),b=run(id,cut,sd,pool);
        if(a.all!==b.all){live++; if(want){const w=want==='me'?a.me:1-a.me; if(a.p[w]!==b.p[w])right++; else if(a.p[1-w]!==b.p[1-w])bad++;}} }catch(e){errs[String(e.message).slice(0,80)]=(errs[String(e.message).slice(0,80)]||0)+1;} }
    const info=[id,cards[id].n,rows[i].slice(1,6).join(' | ')];
    if(!live)noop.push(info); else if(bad&&!right)wrong.push(info);
  }
}
done=mine.length;save();console.log('마법 행',total,'변화 없음',noop.length,'반대편만',wrong.length,'오류',JSON.stringify(Object.entries(errs).sort((a,b)=>b[1]-a[1]).slice(0,6)));
