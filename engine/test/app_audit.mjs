// Fast, reproducible audit of the actual app/engine path. No card text interpretation.
// node engine/test/app_audit.mjs --out gpt/app_audit_result.json
import fs from 'node:fs';
import { performance } from 'node:perf_hooks';
import { newGame, act, actor } from '../game.js';
import { supported, initCards, shadowReady } from '../effects.js';
import { CUSTOM } from '../custom.js';
import { assertState } from './state_audit.mjs';
import { appActions } from '../../gpt/app/placement.js';
import { playTurn } from '../../gpt/ai_levels.js';

const args=process.argv.slice(2);
const option=(name,def)=>{const i=args.indexOf(name);return i<0?def:args[i+1];};
const number=(name,def)=>{const n=Number(option(name,def));if(!Number.isSafeInteger(n)||n<0)throw Error(name);return n;};
const read=n=>JSON.parse(fs.readFileSync(new URL('../data/'+n+'.json',import.meta.url)));
const cards=read('cards'),effects=read('effects'),abilities=read('abilities'),decks=read('decks');
const ids=Object.keys(cards).sort(), start=number('--start',0), limit=number('--limit',ids.length),
  seed=number('--seed',1), games=number('--games',0), staticOnly=args.includes('--static-only');
const only=option('--id',null);
if(only&&!cards[only])throw Error('unknown card: '+only);
const selected=only?[only]:ids.slice(start,start+limit), started=performance.now();
const report={scope:{totalCards:ids.length,selected:selected.length,start,seed,staticOnly,games,...(only?{id:only}:{})},
  static:{byType:{},rows:0,supportedRows:0,unsupportedWithCustom:0,unsupportedWithoutCustom:0,
    registeredCards:0,customWithoutDb:[],issues:[],rowCandidates:[],shadowCandidates:[]},
  runtime:{attempts:0,placed:0,completed:0,errors:[],blocked:[],skips:[],notObserved:[],observed:{},games:[]}};
const R=report.static,D=report.runtime, count=(o,k)=>o[k]=(o[k]||0)+1;
const customOf=id=>CUSTOM[id]??CUSTOM[cards[id]?.alias];
const hasCode=v=>typeof v==='function'||!!v&&typeof v==='object'&&Object.entries(v).some(([k,f])=>
  !['rows','skipRow','skipSyn','atkIf','shadowCost'].includes(k)&&(typeof f==='function'||['shadow','skills','statuses','states','skill'].includes(k)&&f&&Object.keys(f).length));
initCards(cards,effects); // same normalization as newGame; raw DB rows can differ.
const validSoul=s=>s&&Number.isFinite(s.t)&&s.t>=0&&s.a&&Object.values(s.a).every(n=>Number.isFinite(n)&&n>=0);
for(const id of ids){
  const d=cards[id], custom=hasCode(customOf(id));count(R.byType,d.t);
  if(custom) R.registeredCards++;
  if(d.t==='L'&&(!validSoul(d.prod)||d.prod.t===0))R.issues.push({id,kind:'terrain-production-review',ps:d.ps??null,prod:d.prod??null});
  if(d.cost&&!validSoul(d.cost))R.issues.push({id,kind:'invalid-cost'});
  for(const [index,row] of (effects[id]||[]).entries()){
    R.rows++;
    let result;try{result=supported(row,d.t);}catch(e){result='exception: '+e.message;}
    if(result===true)R.supportedRows++;
    else{
      if(custom)R.unsupportedWithCustom++;else R.unsupportedWithoutCustom++;
      R.rowCandidates.push({id,index,trigger:row[0],group:row[6],op:row[3],reason:String(result),custom});
    }
  }
  const sh=customOf(id)?.ab?.sh??abilities[id]?.sh;
  for(const [k,s] of (sh||[]).entries()){
    try{if(!shadowReady({ab:{[id]:{sh}},effects},id,k))R.shadowCandidates.push({id,k,reason:'not-ready'});}
    catch(e){R.shadowCandidates.push({id,k,reason:e.message});}
  }
}
R.customWithoutDb=Object.keys(CUSTOM).filter(id=>!cards[id]);
for(const id of Object.keys(effects))if(!cards[id])R.issues.push({id,kind:'effect-without-card'});

// Observe custom callbacks reached through the real dispatch, without modifying engine files.
// A callback entry proves dispatch only, never that its internal conditions/effect succeeded.
let trace=null;
const excluded=new Set(['rows','skipRow','skipSyn','atkIf','shadowCost','coinFix','onDeck']);
const executable=new Set(['on','end','activated','magic','cast','atkSeal','atkHit','atkKill','selfDie','defPre','defHit','preAttack','soul','passive','watch','hero','turn_start','turn_end']);
function instrument(id,container,key,path){
  const fn=container[key];
  if(typeof fn!=='function')return;
  container[key]=function(...a){if(trace)trace.add(id+':'+path);return Reflect.apply(fn,this,a);};
}
for(const [id,v] of Object.entries(CUSTOM)){
  if(typeof v==='function'){instrument(id,CUSTOM,id,'activated');continue;}
  for(const [k,f] of Object.entries(v||{})){
    if(typeof f==='function'&&!excluded.has(k)&&(k.startsWith('on_')||executable.has(k)))instrument(id,v,k,k);
    if(k==='shadow'&&Array.isArray(f))for(const i of f.keys())instrument(id,f,i,'shadow.'+i);
  }
}

const plain=ids.find(id=>cards[id].t==='U'&&cards[id].lv===2&&!effects[id]&&!CUSTOM[id]&&cards[id].st&&cards[id].cost);
const land=ids.find(id=>cards[id].t==='L'&&cards[id].prod?.t===1&&!cards[id].cost&&!CUSTOM[id]);
const item=ids.find(id=>cards[id].t==='I'&&cards[id].cost?.t>=3&&!CUSTOM[id]);
const magic=ids.find(id=>cards[id].t==='M'&&cards[id].cost?.t>=3&&!CUSTOM[id]);
const colors=['불','물','숲','금속','대지','빛','암흑'];
const rich=P=>{P.lp=30;P.soul={a:Object.fromEntries(colors.map(k=>[k,60])),t:1000};};
const card=(S,id)=>({id,k:S.uid++});
const place=(S,id,kind)=>{
  const P=S.players[actor(S)];P.hand[0]=card(S,id);rich(P);
  const a=appActions(S).find(a=>a.t===kind&&a.h===0);
  if(!a)return false;act(S,a,{captureReplay:true});assertState(S);return true;
};
function probe(id,side){
  let stage='setup',S;trace=new Set();D.attempts++;
  try{
    const d=cards[id],kind={U:'summon',L:'terrain',M:'magic',E:'enchant',I:'item'}[d.t];
    S=newGame({cards,effects,abilities,decks:[Array(15).fill(land),Array(15).fill(land)],seed,options:{frontInsert:true}});
    S.attacker=side==='def'?1:0;S.phase='atk';
    for(const P of S.players){
      P.hand=[null,card(S,plain),card(S,item),card(S,magic),card(S,land),null];
      P.back=[card(S,land),card(S,land),card(S,land)];
    }
    // A real legal summon on both sides as a fixture. Subject gets slot 1 by app placement.
    for(let n=0;n<2;n++){
      const p=actor(S);
      if(!place(S,plain,'summon'))throw Error('fixture summon failed');
      if(p===0){
        stage='placement';
        // eqAny isolates effect dispatch from equipment compatibility; normal rules are tested elsewhere.
        if(d.t==='I')S.players[0].hand[0]={...card(S,id),eqAny:true};
        else S.players[0].hand[0]=card(S,id);
        rich(S.players[0]);
        const a=appActions(S).find(a=>a.t===kind&&a.h===0);
        if(!a){D.blocked.push({id,side,kind});return;}
        act(S,a,{captureReplay:true});D.placed++;assertState(S);
        // Exercise each available subject shadow once; later shadows may become unavailable.
        if(d.t==='U'){
          stage='shadow';
          const slot=S.players[0].field.findIndex(u=>u?.card.id===id);
          const available=slot<0?[]:appActions(S).filter(a=>a.t==='shadow'&&a.slot===slot);
          for(const k of available.map(a=>a.k)){
            const current=S.players[0].field.findIndex(u=>u?.card.id===id);
            const a=appActions(S).find(a=>a.t==='shadow'&&a.slot===current&&a.k===k);
            if(a){act(S,a,{captureReplay:true});assertState(S);}
          }
        }
      }
      stage=n?'battle':'ready';act(S,{t:'ready'},{captureReplay:true});assertState(S);
      if(S.phase==='over')break;
    }
    D.completed++;
  }catch(e){D.errors.push({id,side,stage,message:String(e.message),location:String(e.stack||'').split('\n').slice(1,3)});}
  finally{
    const logs=S?.log||[], paths=[...trace].filter(k=>k.startsWith(id+':'));
    const own=logs.filter(e=>e.id===id||e.source?.id===id||e.target?.id===id);
    const ev=own.filter(e=>['effect','skill','magic','enchant','shadow','handFx'].includes(e.e));
    for(const e of own.filter(e=>e.e==='skip'))D.skips.push({id,side,op:e.op,group:e.eff,reason:e.why});
    if(paths.length||ev.length){const o=D.observed[id]??={paths:[],events:{}};o.paths=[...new Set([...o.paths,...paths])];for(const e of ev)count(o.events,e.e);}
    else if((effects[id]?.length||hasCode(customOf(id)))&&cards[id].t!=='L')D.notObserved.push({id,side});
    trace=null;
  }
}

if(!staticOnly)for(const [i,id] of selected.entries()){
  const d=cards[id],side=d.tm==='방어'?'def':d.tm==='공격'?'atk':(i%2===0?'atk':'def');
  probe(id,side);
  if(args.includes('--both')&&['U','I','E'].includes(d.t))probe(id,side==='atk'?'def':'atk');
  if((i+1)%1000===0)console.error('cards',i+1,'/',selected.length,'errors',D.errors.length);
}
for(let g=0;g<games;g++){
  try{
    const expand=d=>d.cards.flatMap(([id,n])=>Array(n).fill(id));
    const S=newGame({cards,effects,abilities,decks:[expand(decks[g%decks.length]),expand(decks[(7*g+3)%decks.length])],seed:seed+g,options:{frontInsert:true}});
    while(S.phase!=='over'&&S.turn<150){playTurn(S,{level:'normal'});assertState(S);}
    D.games.push({g,turn:S.turn,over:S.phase==='over',winner:S.winner});
  }catch(e){D.games.push({g,error:e.message});}
}
report.elapsedSec=Math.round((performance.now()-started)/100)/10;
report.summary={cards:ids.length,types:R.byType,registeredCards:R.registeredCards,rows:R.rows,supportedRows:R.supportedRows,
  unsupportedWithCustom:R.unsupportedWithCustom,unsupportedWithoutCustom:R.unsupportedWithoutCustom,
  staticIssues:R.issues.length,shadowCandidates:R.shadowCandidates.length,attempts:D.attempts,placed:D.placed,completed:D.completed,
  runtimeErrors:D.errors.length,blocked:D.blocked.length,skips:D.skips.length,observedCards:Object.keys(D.observed).length,
  notObserved:D.notObserved.length,elapsedSec:report.elapsedSec};
const out=option('--out','app_audit_result.json');fs.writeFileSync(out,JSON.stringify(report)+'\n');
console.log(JSON.stringify(report.summary));
console.log('report:',out);
if(D.errors.length||D.games.some(g=>g.error))process.exitCode=1;
