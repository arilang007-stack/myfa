import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {act,newGame,hooks,publicUnitDisplay} from '../../engine/game.js';
import {giveStatus,statusTick} from '../../engine/effects.js';
import {unitDisplay,statusDurationView,captureStatusViews} from './card_display.js';
import {describeState} from './state_info.js';
const cards={U99001:{n:'시험 유닛',t:'U',at:'불',lv:1,up:0,cost:{t:0,a:{}},st:'2 / 0 / 30',coin:'0 / 0 / 0',sk:'일반공격'},M99001:{n:'시험 마법',t:'M',at:'불',lv:1,cost:{t:0,a:{}}}};
const deck=Array(30).fill('U99001');
const fresh=(effects={})=>newGame({cards,effects,decks:[deck,deck],seed:123});
const status=(view,name)=>view.statuses.find(s=>s.name===name);
for(const p of [0,1]){
  const S=fresh(),H=hooks(S),u=H.summon(S.players[p],'U99001',0,{});
  giveStatus(S,H,u,'하급강화',3,null,null);
  const live=()=>status(unitDisplay(u,S),'하급강화');
  assert.equal(live().left,3);
  statusTick(S,H);assert.equal(live().left,2);
  statusTick(S,H);assert.equal(u.st[0].left,0);
  assert.equal(status(publicUnitDisplay(u,S),'하급강화').left,null,'old view incorrectly treated final active turn as indefinite');
  assert.equal(live().left,1);
  assert.equal(describeState(S,u,live()).duration,'이번 턴까지');
  statusTick(S,H);assert.equal(live(),undefined);
  giveStatus(S,H,u,'망각',Infinity,null,null);
  assert.equal(status(unitDisplay(u,S),'망각').left,null,'permanent state never marked last');
}
for(const side of [0,1]){
  const S=fresh({M99001:[['activated','','all_enemies','apply_status','status=하급강화;turns=1','n_turns:1','test']]});
  S.attacker=side;
  const A=S.players[side],B=S.players[1-side],u=hooks(S).summon(B,'U99001',0,{});u.acted=true;
  A.field[0]={kind:'M',card:{id:'M99001',k:S.uid++},owner:side,slot:0,lv:1,acted:false,placedTurn:S.turn};
  const views=new WeakMap();
  act(S,{t:'ready'});
  const events=act(S,{t:'ready'},{captureReplay:true,onLocalHand:board=>captureStatusViews(S,board,views)});
  const snapshots=events.filter(e=>e.e==='status'||e.e==='statusFire').map(e=>e.board[1-side].field.find(v=>v?.key===u.card.k)?.view).filter(Boolean);
  assert.ok(snapshots.length>=2);
  for(const v of snapshots)assert.equal(status(views.get(v),'하급강화').left,1,'exact active status at each replay instant');
  assert.equal(status(snapshots.at(-1),'하급강화').left,null,'engine replay board unchanged');
  assert.equal(views.get(events.find(e=>e.e==='magic').board[side].field[0]?.view),undefined,'not collecting spells');
}
const app=readFileSync(new URL('./app.js',import.meta.url),'utf8'),css=readFileSync(new URL('./style.css',import.meta.url),'utf8');
const src=app.slice(app.indexOf('function markStatusExpiry('),app.indexOf('function overlayFace('));
const mark=new Function(src+';return markStatusExpiry;')();
const badge=()=>({dataset:{},style:{setProperty(k,v){this[k]=v}}});
for(const [states,wanted] of [[[{left:1}],true],[[{left:2}],false],[[{left:null}],false],[[{left:3},{left:1}],true],[[{left:3},{left:null}],false]]){
  const b=badge();mark(b,states);assert.equal(b.dataset.last,String(wanted));
  assert.equal(b.style['--status-blink-delay']!=null,wanted);
}
assert.match(app,/markStatusExpiry\(b,\[state\]\)/);
assert.match(app,/markStatusExpiry\(more,all\.slice\(1\)\)/);
assert.match(app,/markStatusExpiry\(mark,more\?all\.slice\(4\):\[st\]\)/);
assert.match(app,/replayStatusViews\.get\(u\.view\)\|\|u\.view/);
assert.match(app,/replayStatusViews\.get\(snapshot\)\|\|snapshot/);
assert.match(css,/#combat-replay :is\(\.frame-state,\.unit-badge\.state,\.unit-badge\.state-more\)\[data-last="true"\]/);
assert.match(css,/animation:state-last-turn 1\.4s steps\(1,end\) infinite!important/);
assert.match(css,/@keyframes state-last-turn\{0%,100%\{opacity:1\}50%\{opacity:\.22\}\}/);
assert.doesNotMatch(css,/data-last[^\n]*animation:none/);
console.log('PASS status expiration: actual engine 3→2→1→removed, indefinite, both sides, synchronous replay, grouped marks, steady-phase visible blink CSS');
