import fs from 'node:fs';
import { fork } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { newGame, actor, act, legalActions } from '../engine/game.js';
import { chooseAction as normalCandidate } from './ai_v4_candidate.js';
import { chooseAction as hardCandidate } from './ai_v3_hard_candidate.js';
const chooseAction=(S,options)=>(process.env.AI_HARD_CANDIDATE?hardCandidate:normalCandidate)(S,{...options,...(process.env.AI_RECOVERY==='1'?{economy:false,recovery:true}:{})});
import { chooseAction as chooseLegacyAction } from './ai_v3_candidate.js';
import { deckNos } from './app/deck_pool.js';
import { assertState } from '../engine/test/state_audit.mjs';
const N=+(process.argv[2]||40), level=process.argv[3]||'normal', workers=+(process.argv[4]||4);
const read=n=>JSON.parse(fs.readFileSync(new URL('../engine/data/'+n+'.json',import.meta.url)));
const expand=d=>d.cards.flatMap(([id,n])=>Array(n).fill(id));
function worker(offset){
 const cards=read('cards'),effects=read('effects'),abilities=read('abilities'),decks=read('decks').filter(d=>d.cards.every(([id])=>cards[id])&&(!process.env.AI_APP_DECKS||deckNos.includes(String(d.no))));
 const only=process.env.AI_GAME_IDS?new Set(process.env.AI_GAME_IDS.split(",").map(Number)):null;
 for(let g=offset;g<N;g+=workers){
  if(only&&!only.has(g))continue;
  const pair=Math.floor(g/2), a=process.env.AI_APP_DECKS?decks[pair%decks.length]:decks[(pair*37+17)%decks.length], b=process.env.AI_APP_DECKS?decks[(pair+1+Math.floor(pair/decks.length))%decks.length]:pair%2?a:decks[(pair*71+53)%decks.length], improved=g%2, seed=+(process.env.AI_SEED_BASE||1482000)+pair;
  const r={g,seed,decks:[a.no,b.no],improved,winner:null,turn:0,error:null,predictionErrors:0,stats:[0,1].map(()=>({n:0,ms:0,max:0,swap:0,burn:0,shuffle:0,forced:0})),first:null};
  let S;
  try{
   S=newGame({cards,effects,abilities,decks:[expand(a),expand(b)],seed,options:{frontInsert:true}});
   r.first=S.attacker;
   let prev='';
   let steps=0;
   while(S.phase!=='over'&&S.turn<200){
    const i=actor(S), key=[S.turn,S.phase,i].join(':');
    if(prev!==key){steps=0;prev=key;}
    const t=performance.now(), q=r.stats[i];
    const action=steps++>=40?(q.forced++,{t:'ready'}):(i===improved?chooseAction:chooseLegacyAction)(S,{level,onPredictionError(){r.predictionErrors++;}});
    const ms=performance.now()-t;q.n++;q.ms+=ms;q.max=Math.max(q.max,ms);if(['swap','burn','shuffle'].includes(action.t))q[action.t]++;
    if(!legalActions(S).some(a=>JSON.stringify(a)===JSON.stringify(action)))throw Error('illegal '+JSON.stringify(action));
    act(S,action);assertState(S);
   }
   r.winner=S.winner;r.turn=S.turn;
   if(S.phase!=='over')r.error='turn limit';
  }catch(e){r.error=e.message;r.turn=S?.turn;}
  process.send(r);
 }
}
if(process.argv[5]==='worker')worker(+process.argv[6]);
else{
 let finished=0;const rows=[],out=process.argv[5]||'/tmp/ai-strategy-'+level+'.jsonl';fs.writeFileSync(out,'');
 for(let i=0;i<workers;i++){
  const child=fork(fileURLToPath(import.meta.url),[String(N),level,String(workers),'worker',String(i)]);
  child.on('message',r=>{rows.push(r);fs.appendFileSync(out,JSON.stringify(r)+'\n');if(rows.length%10===0)console.log('progress',rows.length,N);});
  child.on('exit',code=>{if(code!==0)process.exitCode=1;if(++finished===workers){
   const valid=rows.filter(r=>!r.error&&r.winner!=null), wins=valid.filter(r=>r.winner===r.improved).length;
   console.log(JSON.stringify({level,total:rows.length,valid:valid.length,wins,losses:valid.length-wins,errors:rows.filter(r=>r.error).map(r=>({g:r.g,error:r.error})),predictionErrors:rows.reduce((n,r)=>n+r.predictionErrors,0),stats:[true,false].map(improved=>{const q=rows.map(r=>r.stats[improved?r.improved:1-r.improved]);return {improved,n:q.reduce((n,r)=>n+r.n,0),ms:q.reduce((n,r)=>n+r.ms,0),max:Math.max(...q.map(r=>r.max)),swap:q.reduce((n,r)=>n+r.swap,0),forced:q.reduce((n,r)=>n+r.forced,0)};})}));
  }});
 }
}
