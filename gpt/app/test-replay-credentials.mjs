import assert from 'node:assert/strict';
import {webcrypto} from 'node:crypto';
import {createReplayCredentials} from './replay_credentials.js';
import {createReplayArchive} from './replay_archive.js';
const sample='github_pat_TEST_ONLY_NOT_A_SECRET';
let encrypted;
const records={get:async()=>structuredClone(encrypted),set:async x=>{encrypted=structuredClone(x);},clear:async()=>{encrypted=undefined;}};
const credentials=()=>createReplayCredentials({crypto:webcrypto,records});
const local=new Map();
const storage={get length(){return local.size},key:i=>[...local.keys()][i],getItem:k=>local.get(k)??null,setItem:(k,v)=>local.set(k,String(v)),removeItem:k=>local.delete(k)};
const requests=[];let response=201;
const fetchImpl=async(url,options)=>{
 assert.equal(options.headers.Authorization,'Bearer '+sample);
 assert.match(url,/^https:\/\/api\.github\.com\/repos\/arilang007-stack\/myfa\/contents\/gpt\/replays\//);
 assert.equal(options.credentials,'omit');assert.equal(options.redirect,'error');
 const body=JSON.parse(options.body);assert.equal(body.branch,'chatgpt-engine');
 assert.ok(!Buffer.from(body.content,'base64').toString().includes(sample));requests.push(body);
 return {ok:response===201,status:response};
};
const archive=()=>createReplayArchive({storage,credentialStore:credentials(),fetchImpl,makeId:()=>webcrypto.randomUUID()});
const delay=()=>new Promise(r=>setTimeout(r,10));
async function until(f){for(let i=0;i<200&&!f();i++)await delay();assert.ok(f());}
const S={turn:1,phase:'atk',winner:null,players:[0,1].map(()=>({life:50,lp:0,soul:{t:0,a:{}},deck:[],hand:[],field:[],grave:[]})),log:[]};
const meta={seed:7,decks:[[],[]],options:{}};
let a=archive();await a.ready;
assert.equal(a.state().connected,false);
a.connect(sample);await until(()=>a.state().credentialStatus==='saved');
assert.ok(encrypted.key&&!encrypted.key.extractable);
assert.equal(encrypted.key.algorithm.name,'AES-GCM');assert.equal(encrypted.iv.length,12);
assert.ok(!Buffer.from(encrypted.ciphertext).includes(Buffer.from(sample)));
assert.equal(await credentials().load(),sample);
assert.ok(!JSON.stringify([...local]).includes(sample));
// Keep a game across refresh without uploading while playing.
a.begin(meta,S);a.record(S,0,{t:'ready'},0);assert.equal(requests.length,0);
a=archive();await a.ready;await until(()=>!a.state().sending&&a.state().pending===0);
assert.equal(a.state().connected,true);assert.equal(a.state().credentialStatus,'saved');
assert.equal(requests.length,1);
let rec=JSON.parse(Buffer.from(requests[0].content,'base64').toString());
assert.equal(rec.status,'interrupted');assert.equal(rec.actions.length,1);
// Expired credential is forgotten, and pending match data stays.
response=401;a.begin(meta,S);a.finish('abandoned',S);
await until(()=>!a.state().sending&&a.state().credentialStatus==='none');
assert.equal(a.state().connected,false);assert.equal(a.state().pending,1);assert.equal(encrypted,undefined);
// Reconnect once and flush, then deliberately disconnect and reopen.
response=201;a.connect(sample);await until(()=>a.state().credentialStatus==='saved'&&!a.state().pending&&!a.state().sending);
a.disconnect();await until(()=>a.state().credentialStatus==='none');
assert.equal(encrypted,undefined);
const b=archive();await b.ready;assert.equal(b.state().connected,false);
// A disconnect racing a save is still final.
b.connect(sample);b.disconnect();await until(()=>b.state().credentialStatus==='none');assert.equal(encrypted,undefined);
console.log('PASS: AES-GCM encrypted credential, restore on reload, automatic queued replay upload, expiry, disconnect, and save/disconnect race');
