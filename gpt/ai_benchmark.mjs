// Reproducible benchmark of the app AI: node gpt/ai_benchmark.mjs 500 8
import fs from 'node:fs';
import { fork } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { newGame, actor } from '../engine/game.js';
import { playTurn } from './ai_levels.js';
import { assertState } from '../engine/test/state_audit.mjs';
const read = n => JSON.parse(fs.readFileSync(new URL('../engine/data/'+n+'.json', import.meta.url)));
const prefix = new URL('./ai_benchmark_500', import.meta.url);
const N = Number(process.argv[2] || 500), workers = Number(process.argv[3] || 8);
const expand = d => d.cards.flatMap(([id,n]) => Array(n).fill(id));
const kinds = ['terrain','summon','magic','item','enchant','shadow','hero','swap','burn','shuffle','ready'];
function bench(start, step, selected=null) {
  const cards=read('cards'), effects=read('effects'), abilities=read('abilities');
  const decks=read('decks').filter(d=>d.cards.every(([id])=>cards[id]));
  for(const g of (selected || Array.from({length: Math.max(0,Math.ceil((N-start)/step))},(_,i)=>start+i*step))){
    const p=Math.floor(g/2), a=decks[(p*37+11)%decks.length];
    const b=p%2===0?a:decks[(p*71+43)%decks.length];
    const hard=g%2, seed=850000+p, levels=hard===0?['hard','normal']:['normal','hard'];
    const r={game:g+1,seed,deckA:a.no,deckB:b.no,hardSeat:hard,first:null,winner:null,turns:0,reason:'error',error:'',ms:0,stats:levels.map(level=>({level,n:0,ms:0,max:0,forced:0,...Object.fromEntries(kinds.map(k=>[k,0]))}))};
    const begin=performance.now();let S,lastAction;
    try {
      S=newGame({cards,effects,abilities,decks:[expand(a),expand(b)],seed,options:{frontInsert:true}});
      r.first=S.attacker;
      while(S.phase!=='over'&&S.turn<200){
        const i=actor(S), q=r.stats[i]; let steps=0;
        playTurn(S,{level:levels[i],onThink(ms,action){
          if(steps++>=40)q.forced++;
          q.n++;q.ms+=ms;q.max=Math.max(q.max,ms);q[action.t]=(q[action.t]||0)+1;
          lastAction=action;
        },afterAction:selected ? s=>assertState(s) : undefined});
        assertState(S);
      }
      r.turns=S.turn;r.winner=S.winner;
      r.reason=S.phase==='over'?(S.log.findLast(e=>e.e==='end')?.why||'end'):'limit';
    } catch(e){r.error=e.stack||String(e);if(S){r.turns=S.turn;r.phase=S.phase;r.lastAction=lastAction;if(selected){r.lastEvents=S.log.slice(-8);r.zones=S.players.map(p=>({hand:p.hand.map(c=>c&&[c.id,c.k]),grave:p.grave.map(c=>[c.id,c.k])}));}}}
    r.ms=performance.now()-begin;
    if(process.send)process.send(r);else console.log(JSON.stringify(r));
  }
}
function summarize(){
  const jsonl=fileURLToPath(prefix)+'.jsonl';
  const rows=fs.readFileSync(jsonl,'utf8').trim().split('\n').map(JSON.parse).sort((a,b)=>a.game-b.game);
  const cols=['game','seed','deckA','deckB','hardSeat','first','winner','turns','reason','error','ms'];
  const statCols=['n','ms','max','forced',...kinds];
  const csv=v=>v==null?'':typeof v==='number'?String(Math.round(v*1000)/1000):'"'+String(v).replaceAll('"','""').replaceAll('\n',' | ')+'"';
  const header=[...cols,...['hard','normal'].flatMap(l=>statCols.map(k=>l+'_'+k))];
  const records=rows.map(r=>[...cols.map(k=>r[k]),...['hard','normal'].flatMap(l=>statCols.map(k=>r.stats.find(q=>q.level===l)[k]))].map(csv).join(','));
  fs.writeFileSync(fileURLToPath(prefix)+'.csv',[header.join(','),...records].join('\n')+'\n');
  console.log('CSV:',rows.length,'games');
}
if(process.argv[2]==='--summarize')summarize();
else if(process.argv[2]==='--diagnose')bench(0,1,process.argv.slice(3).map(n=>Number(n)-1));
else if(process.argv[4]==='worker')bench(+process.argv[5],+process.argv[6]);
else {
  if(!Number.isInteger(N)||N<1||!Number.isInteger(workers)||workers<1)throw Error('invalid counts');
  const output=fileURLToPath(prefix)+'.jsonl';
  fs.writeFileSync(output,'');const begin=performance.now();
  let count=0, done=0;
  for(let w=0;w<Math.min(N,workers);w++){
    const child=fork(fileURLToPath(import.meta.url),[String(N),String(workers),'worker',String(w),String(workers)]);
    child.on('message',r=>{
      fs.appendFileSync(output,JSON.stringify(r)+'\n');
      if(++count%25===0||count===N)console.log('progress',count,N,'seconds',Math.round((performance.now()-begin)/1000));
    });
    child.on('exit',code=>{if(code){console.error('worker failed',w,code);process.exitCode=1;}if(++done===Math.min(N,workers)){summarize();if(count!==N){console.error('missing games',N-count);process.exitCode=1;}}});
  }
}
