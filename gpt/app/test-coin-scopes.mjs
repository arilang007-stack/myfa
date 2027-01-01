import assert from 'node:assert/strict';
import fs from 'node:fs';
import {newGame,act,hooks} from '../../engine/game.js';
import {captureReplayCoinScopes,replayFrames} from './replay_frames.js';
const make=(n,st,coin)=>({n,t:'U',at:'불',lv:1,up:0,cost:{t:0,a:{}},st,coin,sk:'일반공격'});
const defs={U99001:make('첫 공격','4 / 0 / 20','+C5 / +C2 / +C1'),U99002:make('두번째 공격','2 / 0 / 20','0 / 0 / 0'),U99003:make('방어','0 / 4 / 40','+C1 / +C4 / +C2')};
const order=['ap','dp','hp'], byCount=(f,counts)=>f.map((_,i)=>order.filter((k,j)=>counts[j]>i));
function scenario(side,rate,observe){
 const cards=structuredClone(defs),deck=Array(30).fill('U99002');
 const S=newGame({cards,effects:{},decks:[deck,deck],seed:123,options:{coinRate:rate}});
 S.attacker=side;const A=S.players[side],D=S.players[1-side],H=hooks(S);
 const a=H.summon(A,'U99001',0,{}),b=H.summon(A,'U99002',1,{}),d=H.summon(D,'U99003',0,{});
 // Simulate a legal effective count change independent of printed card data.
 d.coin={ap:{...d.coin.ap,n:3},dp:{...d.coin.dp,n:1},hp:{...d.coin.hp,n:4}};
 act(S,{t:'ready'});
 const counts=new WeakMap();
 const start=S.log.length;
 const events=act(S,{t:'ready'},{captureReplay:observe,onLocalHand:(board)=>{
   if(!observe)return;
   captureReplayCoinScopes(S,board);
   // Independently capture the public engine counts to compare against rendered labels.
   counts.set(board,board.flatMap(P=>P.field.filter(v=>v?.kind==='U').map(v=>{
     const u=S.players[P.p].field[v.engineSlot],coin=u.coinEff||u.coin;
     return [P.p,v.key,order.map(k=>coin[k]?.n||0)];
   })));
 }});
 return {S,events,counts,log:S.log.slice(start),frames:replayFrames(events,cards)};
}
for(const side of [0,1])for(const rate of [0,1]){
 const q=scenario(side,rate,true),plain=scenario(side,rate,false);
 assert.deepEqual(q.log,plain.log);assert.deepEqual(q.S.players,plain.S.players);
 const frames=q.frames.filter(f=>f.kind==='coin');assert.ok(frames.length>=2);
 assert.deepEqual(frames[0].cards[0].coinScopes,[['ap','dp','hp'],['ap','dp'],['ap'],['ap'],['ap']]);
 assert.deepEqual(frames[0].cards[1].coinScopes,[['ap','dp','hp'],['ap','hp'],['ap','hp'],['hp']]);
 assert.equal(frames[1].cards[1].rolled,false,'retained coin result');
 assert.deepEqual(frames[1].cards[0].coinScopes,[]);
 for(const f of frames)for(const v of f.cards){
   const row=q.counts.get(f.board).find(r=>r[0]===v.p&&r[1]===v.key);
   assert.deepEqual(v.coinScopes,byCount(v.f,row[2]));
 }
 assert.ok(q.log.every(e=>!Object.hasOwn(e,'coinScopes')));
}
const phantom={p:1,key:999,id:'U99001',f:[1,1],rolled:true};
assert.equal(replayFrames([{e:'coin',a:phantom}],defs)[0].cards[0].coinScopes,undefined,'do not guess from printed text when no snapshot');

// Actual replayCard DOM factory: fixed labels are siblings of the moving coin.
const app=fs.readFileSync(new URL('./app.js',import.meta.url),'utf8');
const css=fs.readFileSync(new URL('./style.css',import.meta.url),'utf8');
const source=app.slice(app.indexOf('function replayCard('),app.indexOf('// Decorative, event-driven effects'));
const mk=(tag,cls,text='')=>({tag,cls,text,dataset:{},children:[],setAttribute(k,v){this[k]=v;}});
const put=(el,...children)=>el.children.push(...children);
const render=new Function('mk','put','who',source+';return replayCard')(mk,put,n=>String(n));
const card=render({p:0,f:[1,0,1,0,1],rolled:false,coinScopes:[['ap','dp','hp'],['ap','dp'],['ap'],['ap'],['ap']]});
const row=card.children.find(n=>n.cls.startsWith('replay-coins'));assert.match(row.cls,/retained/);
assert.equal(row.children.length,5);
assert.deepEqual(row.children.map(c=>c.children[1].children.map(x=>x.text)),[['공','방','체'],['공','방'],['공'],['공'],['공']]);
for(const c of row.children){
 assert.equal(c.children[0].cls,'coin-mover');
 assert.equal(c.children[0].children[0].cls,'coin-disc');
 assert.equal(c.children[1].cls,'coin-scope');assert.match(c['aria-label'],/공격력/);
}
assert.match(css,/data-coin-phase="toss"\] \.replay-coins\.rolling \.coin-mover\{animation:arena-coin-lift/);
assert.doesNotMatch(css,/\.coin-scope\{[^}]*animation:/);
assert.match(app,/captureReplayCoinScopes\(S,board\)/);
console.log('PASS: both attack sides, all-heads/tails, actual modified coin counts, retained rolls, zero coins, no engine/log changes, fixed per-coin labels and no fallback guessing');
