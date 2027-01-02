import assert from 'node:assert/strict';
import fs from 'node:fs';
import {newGame,actor,act} from '../../engine/game.js';
import {createReplayArchive} from './replay_archive.js';
const read=n=>JSON.parse(fs.readFileSync(new URL('../../engine/data/'+n+'.json',import.meta.url)));
const cards=read('cards'),effects=read('effects'),abilities=read('abilities');
class MemoryStorage{
  map=new Map();
  get length(){return this.map.size}
  key(i){return [...this.map.keys()][i]}
  getItem(k){return this.map.get(k)??null}
  setItem(k,v){this.map.set(k,String(v))}
  removeItem(k){this.map.delete(k)}
}
const storage=new MemoryStorage(),files=new Map(),requests=[];
const mockToken='github_pat_TEST_ONLY';
let next=0,mode='ok';
const fetchImpl=async(url,options)=>{
  assert.match(url,/^https:\/\/api\.github\.com\/repos\/arilang007-stack\/myfa\/contents\/gpt\/replays\//);
  assert.equal(options.headers.Authorization,'Bearer '+mockToken);
  assert.equal(options.credentials,'omit');assert.equal(options.redirect,'error');
  requests.push([url,options.method||'GET']);
  if(mode==='offline')throw Error('offline');
  if(mode==='denied')return {status:403,ok:false};
  if(options.method==='PUT'){
    const p=JSON.parse(options.body);assert.equal(p.branch,'chatgpt-engine');
    if(files.has(url))return {status:422,ok:false};
    files.set(url,p.content);
    if(mode==='lost'){mode='ok';throw Error('connection lost after write');}
    return {status:201,ok:true};
  }
  const content=files.get(url.split('?')[0]);return {ok:!!content,status:content?200:404,json:async()=>({encoding:'base64',content})};
};
const archive=()=>createReplayArchive({storage,fetchImpl,now:()=>new Date('2026-12-27T13:00:00Z'),makeId:()=>String(++next)});
const seed=2712,deckIds=[0,1].map(()=>Array(50).fill('L00001')),options={frontInsert:true,life:0};
const fresh=()=>newGame({cards,effects,abilities,decks:deckIds,seed,options});
const meta={seed,decks:deckIds,options,deckNumbers:['fixture','fixture'],level:'normal'};
const ready=(a,S)=>{
  const side=actor(S),before=S.log.length;act(S,{t:'ready'});a.record(S,side,{t:'ready'},before);
};
const tick=()=>new Promise(r=>setTimeout(r,0));
async function idle(a){for(let i=0;i<100&&a.state().sending;i++)await tick();assert.equal(a.state().sending,false);}
function pending(a,n){assert.equal(a.state().pending,n);assert.ok(!JSON.stringify([...storage.map]).includes(mockToken));}
let a=archive(),S=fresh();a.begin(meta,S);
ready(a,S);pending(a,0);assert.equal(requests.length,0);
ready(a,S);assert.equal(S.phase,'over');pending(a,1);
a.connect(mockToken);await idle(a);pending(a,0);assert.equal(files.size,1);
const record=JSON.parse(Buffer.from([...files.values()][0],'base64').toString());
assert.equal(record.status,'complete');assert.equal(record.seed,seed);assert.equal(record.actions.length,2);assert.equal(record.final.phase,'over');
const rerun=fresh();assert.deepEqual(record.opening,rerun.log);
for(const entry of record.actions){
  assert.equal(actor(rerun),entry.side);const before=rerun.log.length;act(rerun,entry.action);assert.deepEqual(JSON.parse(JSON.stringify(rerun.log.slice(before))),entry.events);
}
assert.equal(rerun.winner,record.final.winner);assert.equal(rerun.turn,record.final.turn);
// Refresh while a match is unfinished. The previous actions remain recoverable.
S=fresh();a.begin(meta,S);ready(a,S);a=archive();pending(a,1);
mode='offline';a.connect(mockToken);await idle(a);pending(a,1);
mode='ok';await a.flush();pending(a,0);assert.equal(files.size,2);
const interrupted=JSON.parse(Buffer.from([...files.values()][1],'base64').toString());
assert.equal(interrupted.status,'interrupted');assert.equal(interrupted.actions.length,1);
// Server saved the file, but the response disappeared: retry recognizes the same file.
S=fresh();a.begin(meta,S);mode='lost';ready(a,S);ready(a,S);await idle(a);pending(a,1);
await a.flush();pending(a,0);assert.equal(files.size,3);
// A forbidden request keeps the record and credential for retry.
S=fresh();a.begin(meta,S);mode='denied';ready(a,S);ready(a,S);await idle(a);pending(a,1);assert.equal(a.state().connected,true);
mode='ok';a.connect(mockToken);await idle(a);pending(a,0);assert.equal(files.size,4);
assert.ok([...files.values()].every(s=>!Buffer.from(s,'base64').toString().includes(mockToken)));
console.log('PASS: completed, interrupted, offline retry, duplicate response loss, authorization retry, exact engine replay; token not persisted');

// Completed summaries survive diagnostic upload, refresh and offline play.
// Do not display any action, hand, credential, full deck or opponent secret.
let history=a.history();
assert.equal(history.length,4);
assert.equal(history.filter(r=>r.status==='complete').length,3);
assert.equal(history.filter(r=>r.result==='interrupted').length,1);
assert.ok(history.every(r=>r.uploaded));
assert.deepEqual(archive().history(),history);
assert.ok(history.every(r=>!('actions' in r)&&!('final' in r)&&!('decks' in r)&&!('token' in r)));
const noTokenStorage=new MemoryStorage();
let local=createReplayArchive({storage:noTokenStorage,now:()=>new Date('2027-01-02T12:00:00Z'),makeId:()=>String(++next)});
S=fresh();local.begin(meta,S);ready(local,S);ready(local,S);assert.equal(local.history().length,1);assert.equal(local.history()[0].uploaded,false);
assert.deepEqual(createReplayArchive({storage:noTokenStorage}).history(),local.history());
// The older release only remembered the latest successful upload ID.
const legacy=new MemoryStorage();legacy.setItem('myfa.replay.v1.last',record.id);
const migrated=createReplayArchive({storage:legacy});let requestsMade=0;
await migrated.restoreLast(async id=>{requestsMade++;assert.equal(id,record.id);return record;});
assert.equal(migrated.history().length,1);assert.equal(migrated.history()[0].uploaded,true);
await migrated.restoreLast(async()=>{throw Error('already restored')});assert.equal(requestsMade,1);
console.log('PASS: local results survive upload/refresh/offline, last old record migration; no token or private replay data in summaries');
