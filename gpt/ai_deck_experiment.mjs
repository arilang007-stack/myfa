// Run: node gpt/ai_deck_experiment.mjs [output.json] [workers]
import fs from 'node:fs';
import {fork} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {newGame,actor,act,legalActions} from '../engine/game.js';
import {chooseAction} from './ai_v3_candidate.js';
import {assertState} from '../engine/test/state_audit.mjs';
import {PROFILES,createBuilder,expand,validateDeck} from './ai_deck_builder.mjs';

const read=n=>JSON.parse(fs.readFileSync(new URL('../engine/data/'+n+'.json',import.meta.url)));
const cards=read('cards'),effects=read('effects'),abilities=read('abilities'),decks=read('decks');
const byNo=new Map(decks.map(d=>[String(d.no),d]));
function play(job){
 const {deck,opponent,seat,seed}=job;
 const ids=seat===0?[expand(deck),expand(opponent)]:[expand(opponent),expand(deck)];
 let S,forced=0,predictionErrors=0;
 try{
  S=newGame({cards,effects,abilities,decks:ids,seed,options:{frontInsert:true}});let prev='',steps=0;
  while(S.phase!=='over'&&S.turn<200){
   const key=[S.turn,S.phase,actor(S)].join(':');if(prev!==key){prev=key;steps=0;}
   const action=steps++>=40?(forced++,{t:'ready'}):chooseAction(S,{level:'normal',onPredictionError(){predictionErrors++;}});
   if(!legalActions(S).some(x=>JSON.stringify(x)===JSON.stringify(action)))throw Error('illegal action');
   act(S,action);assertState(S);
  }
  if(S.phase!=='over')throw Error('turn limit');
  return {key:job.key,stage:job.stage,profile:deck.profile,variant:job.variant,opponent:opponent.no,seat,seed,won:S.winner===seat,turn:S.turn,forced,predictionErrors,error:null};
 }catch(e){return {key:job.key,stage:job.stage,profile:deck.profile,variant:job.variant,opponent:opponent.no,seat,seed,won:null,turn:S?.turn,forced,predictionErrors,error:e.message};}
}
if(process.argv[2]==='worker'){
 process.on('message',job=>{if(job===null)process.disconnect();else process.send(play(job));});
}else{
 const output=process.argv[2]||'gpt/ai_deck_experiment_results.json',workerCount=Math.max(1,Math.min(8,+(process.argv[3]||4)));
 const builder=createBuilder(cards,effects,decks);
 const result={seed:20261227,operator:'ai_v3_candidate.js normal (both seats)',pool:'registered decks',profiles:[],matches:[]};
 function checkpoint(){fs.writeFileSync(output,JSON.stringify(result,null,2)+'\n');}
 const opponents=['8','157','96','4','20','150','119','148','38'];
 const profiles=PROFILES.map((p,i)=>{
   const reference=builder.reference(p),other=byNo.get(opponents[(i+3)%opponents.length]);
   const hold=byNo.get(opponents[(i+5)%opponents.length]);
   const hold2=byNo.get(opponents[(i+7)%opponents.length]);
   const variants={a:builder.build(p,result.seed+i*31),b:builder.build(p,result.seed+i*31+1)};
   return {p,i,reference:reference.no,training:[reference.no,other.no],holdout:[hold.no,hold2.no],variants};
 });
 result.profiles=profiles;checkpoint();
 const jobs=(q,variant,stage,hold=false)=>(hold?q.holdout:q.training).flatMap((no,k)=>[0,1].map(seat=>({
   key:[q.p.key,variant,stage,k,seat].join(':'),stage,variant,deck:q.variants[variant],opponent:byNo.get(String(no)),seat,seed:(hold?1810000:1800000)+q.i*10+k
 })));
 function batch(queue){
  return new Promise((resolve,reject)=>{
   let next=0,done=0,failed=false;const children=[];
   const finish=()=>{for(const c of children)if(c.connected)c.send(null);resolve();};
   for(let i=0;i<Math.min(workerCount,queue.length);i++){
    const c=fork(fileURLToPath(import.meta.url),['worker']);children.push(c);
    let job;
    const send=()=>{if(next<queue.length){job=queue[next++];c.send(job);}else job=null;};
    c.on('message',r=>{result.matches.push(r);checkpoint();done++;if(done%12===0||done===queue.length)console.log('progress',queue[0].stage,done,queue.length);if(done===queue.length)finish();else send();});
    c.on('exit',code=>{if(!failed&&job&&done<queue.length){failed=true;for(const child of children)child.kill();reject(Error('worker ended '+code+' at '+job.key));}});
    send();
   }
  });
 }
 const evaluate=(q,v,stage)=>{const r=result.matches.filter(m=>m.profile===q.p.key&&m.variant===v&&m.stage===stage);return {wins:r.filter(m=>m.won===true).length,errors:r.filter(m=>m.error).length,games:r.length};};
 const better=(x,y)=>x.errors<y.errors||x.errors===y.errors&&x.wins>y.wins;
 await batch(profiles.flatMap(q=>['a','b'].flatMap(v=>jobs(q,v,'train'))));
 for(const q of profiles){
  q.initial=better(evaluate(q,'b','train'),evaluate(q,'a','train'))?'b':'a';
  q.variants.m=builder.mutate(q.variants[q.initial],q.p,result.seed+500+q.i);
 }
 checkpoint();
 await batch(profiles.flatMap(q=>jobs(q,'m','train')));
 for(const q of profiles){
  q.selected=better(evaluate(q,'m','train'),evaluate(q,q.initial,'train'))?'m':q.initial;
  q.trainingResult=evaluate(q,q.selected,'train');
 }
 checkpoint();
 await batch(profiles.flatMap(q=>jobs(q,q.selected,'holdout',true)));
 for(const q of profiles){
  q.holdoutResult=evaluate(q,q.selected,'holdout');
  validateDeck(q.variants[q.selected],cards,q.p);
 }
 result.complete=true;checkpoint();
 console.log('RESULT',JSON.stringify(profiles.map(q=>({profile:q.p.key,selected:q.selected,training:q.trainingResult,holdout:q.holdoutResult}))));
}
