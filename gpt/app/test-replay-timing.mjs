import assert from 'node:assert/strict';
import fs from 'node:fs';
import {newGame,act,hooks} from '../../engine/game.js';
import {replayFrames,replayActorAt,replayActorBefore,freshCoinRoll,COIN_TIMING,IMPACT_TIMING} from './replay_frames.js';
const makeCard=(n,st,coin='0 / 0 / 0')=>({n,t:'U',at:'불',lv:1,up:0,cost:{t:0,a:{}},st,coin,sk:'일반공격',def:'일반방어'});
const defs={U99001:makeCard('공격 테스트','3 / 0 / 12','+2C1 / 0 / +1C1'),U99002:makeCard('방어 테스트','2 / 1 / 20','0 / +1C1 / 0'),U99003:makeCard('마무리 테스트','30 / 0 / 20'),U99004:makeCard('직접 테스트','1 / 0 / 10')};
function scenario({capture=true,side=0,rate=1,defend=true,second=true}={}){
  const cards=structuredClone(defs);
  const deck=Array(30).fill('U99004');
  const S=newGame({cards,effects:{},decks:[deck,deck],seed:123,options:{coinRate:rate}});
  S.attacker=side;const A=S.players[side],D=S.players[1-side];
  hooks(S).summon(A,'U99001',0,{});
  if(second)hooks(S).summon(A,'U99003',1,{});
  if(second)hooks(S).summon(A,'U99004',2,{});
  if(defend)hooks(S).summon(D,'U99002',0,{});
  act(S,{t:'ready'});
  const snapshots=new WeakMap();
  const start=S.log.length;
  const events=act(S,{t:'ready'},{captureReplay:capture,onLocalHand:(board,hand)=>snapshots.set(board,hand)});
  return {S,events,snapshots,log:S.log.slice(start),frames:replayFrames(events,cards)};
}
const stats=(board,v)=>replayActorAt(v,board).shown?.view?.stats.map(x=>x.value);
for(const side of [0,1]){
  for(const rate of [0,1]){
    const {events,frames,snapshots,S,log}=scenario({side,rate});
    const plain=scenario({side,rate,capture:false});
    assert.deepEqual(log,plain.log,'capture must not change engine events or results');
    assert.deepEqual(S.players,plain.S.players,'capture must not alter either player');
    assert.ok(log.every(e=>!Object.hasOwn(e,'beforeBoard')&&!Object.hasOwn(e,'board')));
    const coins=events.filter(e=>e.e==='coin'),hits=events.filter(e=>e.e==='hit'),directs=events.filter(e=>e.e==='direct');
    assert.ok(coins.length>=2&&hits.some(e=>e.kind==='counter')&&directs.length);
    const first=coins[0];
    assert.deepEqual(stats(first.beforeBoard,first.a),[3,0,12]);
    assert.deepEqual(stats(first.board,first.a),rate?[5,0,13]:[3,0,12]);
    assert.deepEqual(stats(first.beforeBoard,first.d),[2,1,20]);
    assert.deepEqual(stats(first.board,first.d),rate?[2,2,20]:[2,1,20]);
    assert.ok(snapshots.has(first.beforeBoard));
    for(const e of [...coins,...hits,...directs]){
      const f=frames.find(f=>f.kind===e.e&&f.board===e.board);
      assert.ok(f?.beforeBoard);
      assert.equal(f.board,e.board);
      for(const v of f.cards){
        assert.deepEqual(replayActorBefore(v,f.beforeBoard).stats,stats(f.beforeBoard,v));
        assert.deepEqual(v.stats,stats(f.board,v));
      }
      if(e.e==='hit'){
        const pre=stats(f.beforeBoard,e.target),post=stats(f.board,e.target);
        assert.equal(pre[2]-post[2],e.dmg,'HP changes only on hit reveal');
      }
      if(e.e==='direct')assert.equal(f.beforeBoard[e.p].metrics.life+e.life,f.board[e.p].metrics.life);
    }
    assert.equal(coins[1].d.rolled,false,'defender does not re-roll');
    assert.deepEqual(stats(coins[1].beforeBoard,coins[1].d),stats(coins[1].board,coins[1].d));
    assert.ok(freshCoinRoll(frames.find(f=>f.kind==='coin')));
  }
}
const only=scenario({defend:false,second:false});
assert.ok(only.frames.some(f=>f.kind==='direct'&&f.beforeBoard));
assert.ok(only.frames.every(f=>f.kind!=='coin'));
assert.ok(IMPACT_TIMING.contact>0&&IMPACT_TIMING.contact<850);
assert.ok(COIN_TIMING.spin+COIN_TIMING.stagger>0);
console.log('PASS real engine: both attack sides, heads/tails, retained coins, attack/counter, destruction/direct LIFE, unchanged engine state/log');

 // Exercise the production replay loop with a deterministic clock and minimal DOM.
 // This checks sequencing, not CSS pixels or browser animation rendering.
const appSource=fs.readFileSync(new URL('./app.js',import.meta.url),'utf8');
const playSource=appSource.slice(appSource.indexOf('async function playReplay('),appSource.indexOf('function replayToggle('));
function node(cls=''){
  const el={cls,dataset:{},style:{},children:[],open:false,hidden:false,textContent:'',
    classList:{contains:c=>cls.split(' ').includes(c)},
    replaceChildren(...children){this.children=children;},
    querySelector(s){return this.children.find(c=>c.cls===s.slice(1));},
    getBoundingClientRect(){return {width:100,height:145,left:0,top:0};},
    animate(){assert.notEqual(this.children[0]?.dataset.action,'destroy','destroyed actor must not fly or scale');},
    close(){this.open=false;}};
  return el;
}
const runLoop=async(speed,skipKind=null)=>{
  const {S,events,snapshots}=scenario();
  const frames=replayFrames(events,S.cards,snapshots);
  const nodes=new Map(),timeline=[];
  const $=id=>{if(!nodes.has(id))nodes.set(id,node());return nodes.get(id);};
  const stage=$('combat-replay');
  let board,clock=0;
  const callbacks={
    $,
    S,localHands:snapshots,replaySpeed:speed,gameId:1,
    closeCardZoom(){},closeShadowPicker(){},closeEnchantPicker(){},closeBoardPanel(){},
    syncReplaySpeed(){},replayInert(){},clearReplaySources(){},markReplayChanges(){},markCastSlot(){},
    hideReplay(){stage.hidden=true;},
    replayFrames, freshCoinRoll, COIN_TIMING, IMPACT_TIMING,replayActorAt,replayActorBefore,
    showReplayBoard(b){board=b;timeline.push({type:'board',kind:stage.dataset.kind,phase:stage.dataset.coinPhase,clock,board:b});},
    replaySource(){return {origin:node('field-card')};},mk:(_,cls)=>node(cls),put:(el,...children)=>el.children.push(...children),
    replayCard(v,view){const c=node('replay-card');c.dataset.action=v.action||'';const stats=node('replay-stats');
      stats.textContent=(v.stats||[]).join('/');assert.deepEqual(v.stats,view?.stats?.map(s=>s.value)??v.stats);
      c.children=[stats,...(v.f?[node('replay-coins')]:[])];return c;},
    battleEffect(f){if(!f.fx)return null;const e=node('battle-fx');e.children=[node('fx-damage')];return e;},
    optionalSprites:async()=>null,window:{battleMedia:{effect(){}}},
    returnPair:async()=>{},
    pauseReplay:async(ms)=>{timeline.push({type:'wait',kind:stage.dataset.kind,phase:stage.dataset.coinPhase,clock,ms,board,
      info:$('replay-info').textContent,actions:$('replay-cards').children.map(a=>a.children[0].dataset.action),
      stats:$('replay-cards').children.map(a=>a.children[0].querySelector('.replay-stats')?.textContent)});
      clock+=ms;if(skipKind===stage.dataset.kind&&(skipKind!=='coin'||stage.dataset.coinPhase==='toss'))stop();},
    // Variables that the replay function mutates are supplied in its own closure below.
  };
  const factory=new Function(...Object.keys(callbacks),'let skipReplay=false,replaying=false,available=[],replaySources=[];\n'+playSource+'\nreturn {run:playReplay,stop:()=>{skipReplay=true;}};');
  const {run,stop}=factory(...Object.values(callbacks));
  await run(events,1);assert.equal(stage.hidden,true);
  const firstCoin=frames.find(f=>f.kind==='coin');
  const roll=timeline.find(x=>x.type==='wait'&&x.phase==='toss');
  const result=timeline.find(x=>x.type==='wait'&&x.phase==='result');
  assert.equal(roll.board,firstCoin.beforeBoard);assert.equal(roll.ms,(COIN_TIMING.spin+COIN_TIMING.stagger)/speed);
  if(skipKind==='coin'){assert.equal(result,undefined);return;}
  assert.equal(result.board,firstCoin.board);
  const firstHit=frames.find(f=>f.kind==='hit');
  const wind=timeline.find(x=>x.type==='wait'&&x.kind==='hit'&&x.actions.includes('strike'));
  assert.equal(wind.board,firstHit.beforeBoard);assert.equal(wind.info,'');
  assert.equal(wind.ms,IMPACT_TIMING.contact/speed);
  const impact=timeline.find(x=>x.type==='wait'&&x.kind==='hit'&&x.info===firstHit.info);
  if(skipKind==='hit'){assert.equal(impact,undefined);return;}
  assert.equal(impact.board,firstHit.board);assert.equal(impact.clock-wind.clock,IMPACT_TIMING.contact/speed);
  const direct=frames.find(f=>f.kind==='direct');
  const directWind=timeline.find(x=>x.type==='wait'&&x.kind==='direct'&&x.actions.includes('strike'));
  assert.equal(directWind.board,direct.beforeBoard);
  const directImpact=timeline.find(x=>x.type==='wait'&&x.kind==='direct'&&x.info===direct.info);
  assert.equal(directImpact.board,direct.board);
};
await runLoop(1);await runLoop(2);await runLoop(1,'coin');await runLoop(1,'hit');
console.log('PASS production replay loop: pre/result board and readouts, contact timing 1x/2x, skip during toss/attack');

// Skill names: measure the actual unwrapped ink, including the longest combinations,
// at combat/compact/full card widths. This is a deterministic DOM metric test, not a screenshot.
const fitSource=appSource.slice(appSource.indexOf('function fitSkillLabel('),appSource.indexOf('function effectFaceText('));
const units=c=>/[\x00-\x7f]/.test(c)?(/\s/.test(c)?.35:.6):1;
for(const w of [54,80,106,184,280])for(const value of ['일반공격 / 일반방어','매료공격 / 달콤한초콜릿','궁극의방어구파괴 / 균형의수호자','특수능력의아주긴이름 / 특수방어능력의아주긴이름']){
  let size=0;
  const label={isConnected:true,clientWidth:Math.floor(w*.736),clientHeight:Math.floor(w*.115),
    style:{setProperty(k,v){assert.equal(k,'--skill-fit');size=parseFloat(v);}},setAttribute(k,v){this[k]=v;}};
  const mk=(_,cls,content)=>({cls,content,get scrollWidth(){return Math.ceil(Array.from(content).reduce((s,c)=>s+units(c),0)*size*w/100);},get scrollHeight(){return Math.ceil(size*w/100);}});
  const fit=new Function('mk','put','textWidthUnits','requestAnimationFrame','getComputedStyle',fitSource+';return fitSkillLabel;')(
    mk,(el,child)=>{el.child=child;},units,fn=>fn(),()=>({paddingLeft:'0.2px',paddingRight:'0.2px',paddingTop:0,paddingBottom:0}));
  fit(label,value);
  assert.equal(label.child.content,value);
  assert.equal(label['aria-label'],value);
  assert.ok(label.child.scrollWidth<=label.clientWidth-1.4,'skill width '+w+' '+value);
  assert.ok(label.child.scrollHeight<=label.clientHeight,'skill height '+w+' '+value);
}
const css=fs.readFileSync(new URL('./style.css',import.meta.url),'utf8');
assert.match(css,/\.replay-card\[data-action="destroy"\]\{animation:arena-destroy-cut [^}]+steps\(1,end\)/);
const cut=css.match(/@keyframes arena-destroy-cut\{([^\n]+)\}/)?.[1];
assert.ok(cut&&cut.includes('visibility:visible')&&cut.includes('visibility:hidden'));
assert.doesNotMatch(cut,/transform|scale|opacity|filter|translate/);
assert.match(playSource,/if\(v\.action==='destroy'\|\|previous\.has\(key\)\|\|reducedMotion\)continue/);
assert.match(appSource,/if\(!el\.animate\|\|v\.key==null\|\|v\.action==='destroy'/);
assert.match(css,/\.skill-label-ink\{[^}]*width:max-content/);
assert.doesNotMatch(css,/\.unit-skill-name\{[^}]*text-overflow:ellipsis/);
console.log('PASS skill-name fit in 20 size/text cases; destruction cut only, no destroyed-card FLIP/return');
