// node gpt/research/curve_play.mjs > curve_matches.json
import {fork} from 'node:child_process';
import fs from 'node:fs';
const {candidates}=JSON.parse(fs.readFileSync(new URL('./curve_results.json',import.meta.url)));
const decks=JSON.parse(fs.readFileSync(new URL('../../engine/data/decks.json',import.meta.url)));
const opponents={penguin:'8',vampire:'157',elf:'96',concert:'96',skeleton:'4',mist:'143',clj:'155'};
const jobs=candidates.flatMap(deck=>[0,1].map(seat=>({
 deck,seat,opponent:decks.find(d=>d.no===opponents[deck.profile]&&d.rule==='천포'),
 seed:271227,key:deck.no,stage:'pilot',variant:deck.curve
})));
if(jobs.some(j=>!j.opponent))throw Error('missing opponent');
const matches=[];
await Promise.all(Array.from({length:4},()=>new Promise((resolve,reject)=>{
 const child=fork(new URL('../ai_deck_experiment.mjs',import.meta.url),['worker']);
 const next=()=>child.send(jobs.shift()??null);
 child.on('message',m=>{matches.push(m);next()});
 child.on('error',reject);
 child.on('exit',code=>code===0?resolve():reject(Error('worker exit '+code)));
 next();
})));
if(matches.length!==2*candidates.length)throw Error('incomplete pilot');
console.log(JSON.stringify(matches.sort((a,b)=>a.key.localeCompare(b.key)||a.seat-b.seat)));
