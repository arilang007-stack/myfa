import assert from 'node:assert/strict';
import fs from 'node:fs';
import {newGame,act,hooks,publicSoul,publicTerrainSoul} from '../../engine/game.js';
import {replayFrames,replayActorAt,replayActorBefore,freshCoinRoll,COIN_TIMING,IMPACT_TIMING} from './replay_frames.js';
import {spellSound,frameSound,eventSound,actionSound} from './battle_audio.js';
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
const sourceCode=appSource.slice(appSource.indexOf('function replaySource('),appSource.indexOf('// Replay the local hand'));
const vacancyCode=appSource.slice(appSource.indexOf('let replaySources=[];'),appSource.indexOf('function replayInert('));
function node(cls=''){
  const el={cls,get className(){return this.cls;},dataset:{},style:{},children:[],open:false,hidden:false,textContent:'',
    classList:{contains:c=>cls.split(' ').includes(c),add(c){el.cls+=' '+c;}},
    setAttribute(k,v){this[k]=v;},
    replaceChildren(...children){this.children=children;for(const c of children)c.parentElement=this;},
    remove(){if(this.parentElement)this.parentElement.children=this.parentElement.children.filter(c=>c!==this);},
    querySelector(s){return this.children.find(c=>c.cls===s.slice(1));},
    getBoundingClientRect(){return {width:100,height:145,left:0,top:0};},
    animate(){assert.notEqual(this.children[0]?.dataset.action,'destroy','destroyed actor must not fly or scale');},
    close(){this.open=false;}};
  return el;
}
const runLoop=async(speed,skipKind=null,fixture=null,spellFX=false)=>{
  const {S,events,snapshots}=fixture||scenario();
  const frames=replayFrames(events,S.cards,snapshots);
  const nodes=new Map(),timeline=[];
  const $=id=>{if(!nodes.has(id))nodes.set(id,node());return nodes.get(id);};
  const stage=$('combat-replay');
  let board,clock=0;
  const callbacks={
    $,
    S,localHands:snapshots,replaySpeed:speed,gameId:1,
    closeCardZoom(){},closeShadowPicker(){},closeEnchantPicker(){},closeBoardPanel(){},
    syncReplaySpeed(){},replayInert(){},flashActorStats(){},markReplayChanges(){},markCastSlot(){},onLogUpdate(limit){timeline.push({type:'log-limit',kind:stage.dataset.kind,phase:stage.dataset.coinPhase,limit});},syncActorShadow(){},
    hideReplay(){stage.hidden=true;},
    replayFrames, freshCoinRoll, COIN_TIMING, IMPACT_TIMING,replayActorAt,replayActorBefore,
    showReplayBoard(b){board=b;for(const P of b||[]){
      const field=node('field');field.replaceChildren(...P.field.map((u,j)=>{
        const cell=node('field-slot');Object.assign(cell.dataset,{slotNumber:String(j+1),engineSlot:String(u?.engineSlot??-1),field:String(P.p),slot:String(j)});
        const tile=node(u?.kind==='hidden'?'back field-hidden':u?'card':'card empty');
        if(u?.id)Object.assign(tile.dataset,{publicCard:u.id,publicKey:String(u.key)});
        cell.replaceChildren(tile);return cell;
      }));$(P.p?'enemy':'mine').replaceChildren(field);
    }timeline.push({type:'board',kind:stage.dataset.kind,phase:stage.dataset.coinPhase,clock,board:b});},
    mk:(_,cls)=>node(cls),put:(el,...children)=>{el.children.push(...children);for(const c of children)c.parentElement=el;if(children.some(c=>c.dataset.slotEffect==='1'))timeline.push({type:'slot-fx',field:el.dataset.field,slot:el.dataset.slot});},
    replayCard(v,view){const c=node('replay-card');c.dataset.action=v.action||'';const stats=node('frame-stats');
      stats.textContent=(v.stats||[]).join('/');assert.deepEqual(v.stats,view?.stats?.map(s=>s.value)??v.stats);
      const art=node('card-face');art.replaceChildren(stats);c.replaceChildren(art,...(v.f?[node('replay-coins')]:[]));return c;},
    battleEffect(f){if(!f.fx)return null;const e=node('battle-fx');e.children=[node('fx-damage')];return e;},
    optionalSprites:async()=>spellFX?{
      hasSpellImpact:()=>true,
      beginSpellImpact(root,f,source,targets,ms){
        assert.ok(source);assert.ok(targets.length);
        timeline.push({type:'spell-flight',kind:f.kind,clock,ms,targets:targets.length});
        return {impact(ms){timeline.push({type:'spell-impact',kind:f.kind,clock,ms});},remove(){timeline.push({type:'spell-cleanup',kind:f.kind,clock});}};
      }
    }:null,window:{battleMedia:{effect(f,rate=1){const cue=frameSound(f);if(cue)timeline.push({rate,type:'sound',kind:stage.dataset.kind,phase:stage.dataset.coinPhase,clock,cue,board});}}},
    returnPair:async()=>{},
    pauseReplay:async(ms)=>{const vacant=[0,1].flatMap(p=>($(p?'enemy':'mine').children[0]?.children||[]).flatMap(cell=>{
      const original=cell.children[0],blank=cell.children.find(c=>c.dataset.replayVacant==='1');
      assert.equal(!!original.dataset.replaySource,!!blank,'vacated source must show numbered empty slot');
      if(blank){assert.equal(blank.cls,'card empty replay-vacant');return [{p,key:original.dataset.publicKey,id:original.dataset.publicCard,slot:Number(cell.dataset.engineSlot)}];}return [];
    }));
    const current=frames[Number($('replay-progress').textContent.split(' / ')[0])-1];
    if(current)for(const v of current.cards){
      if(v.action==='destroy')continue;
      const actual=board?.[v.p]?.field.find(u=>u&&(v.key!=null?u.key===v.key&&u.id===v.id:u.engineSlot===v.slot&&(u.id===v.id||u.kind==='hidden')));
      if(actual)assert.ok(vacant.some(x=>x.p===v.p&&x.slot===actual.engineSlot),'central actor must vacate its actual field slot: '+current.kind);
    }
    if(current?.kind==='enchant')assert.deepEqual(vacant,[],'enchant must not vacate any slot');
    timeline.push({type:'wait',kind:stage.dataset.kind,phase:stage.dataset.coinPhase,clock,ms,board,vacant,
      info:$('replay-info').textContent,actions:$('replay-cards').children.map(a=>a.children[0].dataset.action),
      centralFX:$('replay-effects').children.length,destroyLocal:$('replay-cards').children.map(a=>({action:a.children[0].dataset.action,fx:a.children.some(c=>c.cls.includes('destroy-local-fx'))})),players:$('replay-cards').children.map(a=>Number(a.dataset.player)),
      stats:$('replay-cards').children.map(a=>a.children[0].querySelector('.card-face')?.querySelector('.frame-stats')?.textContent)});
      clock+=ms;if(skipKind===stage.dataset.kind&&(skipKind!=='coin'||stage.dataset.coinPhase==='toss'))stop();},
    // Variables that the replay function mutates are supplied in its own closure below.
  };
  const factory=new Function(...Object.keys(callbacks),'let skipReplay=false,replaying=false,available=[],replayLogLimit=null;\nfunction updateBattleLog(){onLogUpdate(replayLogLimit);}\n'+sourceCode+vacancyCode+playSource+'\nreturn {run:playReplay,stop:()=>{skipReplay=true;},clear:clearReplaySources};');
  const {run,stop,clear}=factory(...Object.values(callbacks));
  await run(events,1);assert.equal(stage.hidden,true);clear();
  for(const p of [0,1])for(const cell of $(p?'enemy':'mine').children[0]?.children||[])assert.ok(cell.children.every(c=>!c.dataset.replaySource&&!c.dataset.replayVacant),'skip/end must clear temporary vacancy');
  for(const w of timeline.filter(x=>x.type==='wait'&&x.kind==='destroy')){
    assert.equal(w.centralFX,0,'do not duplicate destroy effect at the central stage');
    assert.equal(w.destroyLocal.filter(x=>x.fx).length,1);
    assert.ok(w.destroyLocal.find(x=>x.fx).action==='destroy','effect sits on the dying actor');
  }
  if(fixture)return timeline;
  const firstCoin=frames.find(f=>f.kind==='coin');
  const roll=timeline.find(x=>x.type==='wait'&&x.phase==='toss');
  const result=timeline.find(x=>x.type==='wait'&&x.phase==='result');
  assert.equal(roll.board,firstCoin.beforeBoard);
  const internalNumbers=(frame,board)=>frame.cards.slice().sort((a,b)=>a.p-b.p).map(v=>(stats(board,v)||[]).join('/'));
  assert.deepEqual(roll.stats,internalNumbers(firstCoin,firstCoin.beforeBoard),'card numbers stay unchanged during toss');
  assert.ok(timeline.some(x=>x.type==='sound'&&x.kind==='coin'&&x.phase==='toss'&&x.cue==='coin'));
  assert.equal(timeline.some(x=>x.type==='sound'&&x.kind==='coin'&&x.phase==='result'&&x.cue==='coin2'),skipKind!=='coin');
  assert.ok(timeline.every(x=>x.type!=='sound'||x.kind!=='coin'||x.cue==='mov'||x.phase==='toss'&&x.cue==='coin'||x.phase==='result'&&x.cue==='coin2'),'retained coins must be silent');assert.equal(roll.ms,(COIN_TIMING.spin+COIN_TIMING.stagger)/speed);
  if(skipKind==='coin'){assert.equal(result,undefined);return;}
  assert.equal(result.board,firstCoin.board);
  assert.equal(result.ms,COIN_TIMING.hold/speed);
  const tossCue=timeline.find(x=>x.type==='sound'&&x.phase==='toss'&&x.cue==='coin');
  const resultCue=timeline.find(x=>x.type==='sound'&&x.phase==='result'&&x.cue==='coin2');
  assert.equal(tossCue.clock,roll.clock);
  assert.equal(resultCue.clock,roll.clock+roll.ms);
  assert.equal(tossCue.rate,speed);assert.equal(resultCue.rate,speed);
  assert.deepEqual(result.stats,internalNumbers(firstCoin,firstCoin.board),'internal card numbers update when results appear');
  const firstHit=frames.find(f=>f.kind==='hit');
  const wind=timeline.find(x=>x.type==='wait'&&x.kind==='hit'&&x.actions.includes('strike'));
  assert.equal(wind.board,firstHit.beforeBoard);assert.equal(wind.info,'');
  assert.deepEqual(wind.stats,internalNumbers(firstHit,firstHit.beforeBoard),'internal HP is not changed before contact');
  assert.equal(wind.ms,IMPACT_TIMING.contact/speed);
  const impact=timeline.find(x=>x.type==='wait'&&x.kind==='hit'&&x.info===firstHit.info);
  if(skipKind==='hit'){assert.equal(impact,undefined);return;}
  assert.equal(impact.board,firstHit.board);assert.equal(impact.clock-wind.clock,IMPACT_TIMING.contact/speed);
  assert.deepEqual(impact.stats,internalNumbers(firstHit,firstHit.board),'internal HP changes at contact');
  assert.equal(wind.centralFX,0,'impact visuals must not start before contact');
  assert.equal(impact.centralFX,1,'impact visuals start with contact sound');
  const sound=timeline.find(x=>x.type==='sound'&&x.kind==='hit'&&x.cue!=='mov');
  assert.equal(sound.clock,impact.clock);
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
assert.match(css,/destroy-local-fx\[data-sprite-active\]/);
assert.match(css,/animation:none;visibility:hidden/);
assert.match(playSource,/put\(destroyedActor.el,effect\)/);
assert.match(playSource,/if\(v\.action==='destroy'\|\|previous\.has\(key\)\|\|reducedMotion\)continue/);
assert.match(appSource,/if\(!el\.animate\|\|v\.key==null\|\|v\.action==='destroy'/);
assert.match(css,/\.skill-label-ink\{[^}]*width:max-content/);
assert.doesNotMatch(css,/\.unit-skill-name\{[^}]*text-overflow:ellipsis/);
console.log('PASS skill-name fit in 20 size/text cases; destruction cut only, no destroyed-card FLIP/return');

function spellScenario({side=0,mode='attack',capture=true,enchant=false,levels=[1,1],destroy=false,extra=false,damage=false}={}){
  const cards={...structuredClone(defs),M99001:{n:'마법 시험',t:'M',at:'불',lv:levels[0],cost:{t:0,a:{}}},M99002:{n:'상대 마법 시험',t:'M',at:'물',lv:levels[1],cost:{t:0,a:{}}},M99003:{n:'비공개 추가 마법',t:'M',at:'빛',lv:4,cost:{t:0,a:{}}},E99001:{n:'인챈트 시험',t:'E',at:'불',lv:1,keep:2,up:0,cost:{t:0,a:{}}}};
  const deck=Array(30).fill('U99004');
  const effects=destroy?{M99001:[['activated','적 필드 마법1 레벨<아군·적군 핸드 빈공간 수','slot_card','destroy','적 필드 마법1','instant']]}:damage?{M99001:[['activated','','all_enemies','deal_damage','damage=2;order=HP','instant','damage']]}:{};
  const S=newGame({cards,effects,decks:[deck,deck],seed:123,options:{coinRate:1}});
  S.attacker=side;const A=S.players[side],D=S.players[1-side];
  const setSpell=(P,slot,id='M99001')=>{P.field[slot]={kind:'M',card:{id,k:S.uid++},owner:P.i,slot,lv:cards[id].lv,acted:false,placedTurn:S.turn};};
  if(mode==='held'){hooks(S).summon(A,'U99001',0,{});setSpell(A,1);hooks(S).summon(D,'U99002',0,{});}
  if(mode==='attack'){setSpell(A,0);hooks(S).summon(D,'U99002',0,{});}
  if(mode==='defend'){hooks(S).summon(A,'U99001',0,{});setSpell(D,0);}
  if(mode==='single')setSpell(A,0);
  if(mode==='waiting')setSpell(D,0);
  if(mode==='both'){setSpell(A,0);setSpell(D,0,'M99002');}
  if(destroy)for(const P of S.players)P.hand.fill(null);
  if(extra)setSpell(S.players[1],1,'M99003');
  if(enchant)D.ench[3].push({card:{id:'E99001',k:S.uid++},owner:A.i,keep:2,up:0,placedTurn:S.turn,ok:true,open:false});
  act(S,{t:'ready'});const snapshots=new WeakMap(),start=S.log.length;
  const events=act(S,{t:'ready'},{captureReplay:capture,onLocalHand:(board,hand)=>snapshots.set(board,hand)});
  return {S,events,snapshots,log:S.log.slice(start),frames:replayFrames(events,cards)};
}
for(const side of [0,1])for(const mode of ['attack','defend','held','single','waiting','both']){
  const s=spellScenario({side,mode}),plain=spellScenario({side,mode,capture:false});
  assert.deepEqual(s.log,plain.log,'magic presentation cannot modify ordinary log');
  assert.deepEqual(s.S.players,plain.S.players,'magic presentation cannot alter rules');
  assert.ok(s.log.every(e=>!Object.hasOwn(e,'castOpponent')&&!Object.hasOwn(e,'castDuel')));
  const spells=s.events.filter(e=>e.e==='magic');
  assert.ok(spells.length);
  for(const e of spells){
    const frame=s.frames.find(f=>f.kind==='magic'&&f.board===e.board);
    assert.ok(frame);
    assert.equal(frame.fx.source,e.p);
    assert.equal(frame.fx.target,undefined,'combat opponent does not imply actual target');
    assert.equal(frame.cards[0].id,e.id);
    const pair=['attack','defend','held'].includes(mode);
    assert.equal(frame.cards.length,pair||e.castDuel?.first?2:1);
    if(pair){
      assert.equal(e.castOpponent.p,1-e.p);
      assert.equal(frame.cards[1].key,e.castOpponent.key);
      assert.deepEqual(frame.cards[1].stats,stats(e.board,e.castOpponent));
    }else assert.equal(e.castOpponent,null);
  }
  if(mode==='held')assert.ok(s.events.findIndex(e=>e.e==='coin')<s.events.findIndex(e=>e.e==='magic'));
}
for(const side of [0,1]){
  const s=spellScenario({side,enchant:true}),plain=spellScenario({side,enchant:true,capture:false});
  assert.deepEqual(s.log,plain.log);assert.deepEqual(s.S.players,plain.S.players);
  const f=s.frames.find(f=>f.kind==='enchant');
  assert.ok(f);assert.deepEqual(f.cards,[]);
  assert.equal(f.slotCast.field,1-side);assert.equal(f.slotCast.p,side);assert.equal(f.slotCast.slot,3);
  const timeline=await runLoop(1,null,s);
  assert.ok(timeline.some(x=>x.type==='slot-fx'&&x.field===String(1-side)&&x.slot==='3'));
  assert.ok(timeline.some(x=>x.kind==='enchant'&&x.type==='wait'&&x.actions.length===0&&x.centralFX===0));
  assert.ok(timeline.some(x=>x.kind==='magic'&&x.type==='wait'&&x.players.join(',')==='0,1'));
}
assert.match(css,/--duel-card:min\(22vw,19\.5svh,195px\)/);
assert.match(css,/\.replay-actor\{\s*flex:0 0 var\(--duel-card\);width:var\(--duel-card\)/);
assert.match(css,/\.replay-message\{\s*position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset\(50%\)/);
assert.match(css,/\.battle-fx\[data-type=cast\]\[data-paired=true\]\[data-source="0"\]/);
assert.match(css,/\.field-slot>\.slot-enchant-fx/);
console.log('PASS spell confrontation: both players, held/first/defense/single/waiting/two spells, public identity, original engine state/log; slot enchant owner/field/empty-slot and no central FX');

for(const side of [0,1])for(const levels of [[1,1],[1,3],[3,1]]){
  const s=spellScenario({side,mode:'both',levels}),plain=spellScenario({side,mode:'both',levels,capture:false});
  assert.deepEqual(s.log,plain.log);assert.deepEqual(s.S.players,plain.S.players);
  const spells=s.events.filter(e=>e.e==='magic'), first=levels[1]<levels[0]?1-side:side;
  assert.deepEqual(spells.map(e=>e.p),[first,1-first]);
  const pre=s.frames.find(f=>f.kind==='magic-pair'),casts=s.frames.filter(f=>f.kind==='magic');
  assert.ok(pre&&s.frames.indexOf(pre)<s.frames.indexOf(casts[0]));
  assert.deepEqual(pre.cards.map(v=>v.p).sort(),[0,1]);
  assert.ok(pre.cards.every(v=>v.action===''));
  assert.equal(pre.fx,undefined);
  assert.equal(casts[0].cards.length,2);
  assert.equal(casts[0].cards.find(v=>v.action==='cast').p,first);
  assert.equal(casts[1].cards.length,1);assert.equal(casts[1].duelSide,1-first);
  const timeline=await runLoop(1,null,s);
  const arrive=timeline.findIndex(x=>x.kind==='magic-pair'&&x.type==='wait'&&x.players.join(',')==='0,1'&&x.actions.every(a=>!a)&&x.centralFX===0);
  const activate=timeline.findIndex(x=>x.kind==='magic'&&x.type==='wait');
  assert.ok(arrive>=0&&activate>arrive);
  assert.equal(timeline[activate].actions[first],'cast');assert.equal(timeline[activate].centralFX,1);
  const logStart=s.S.log.length-s.events.length,firstEvent=s.events.findIndex(e=>e.e==='magic');
  assert.equal(timeline.find(x=>x.type==='log-limit'&&x.kind==='magic-pair').limit,logStart+firstEvent);
  assert.equal(timeline.find(x=>x.type==='log-limit'&&x.kind==='magic').limit,logStart+firstEvent);
  assert.ok(timeline.some(x=>x.type==='log-limit'&&x.kind==='magic'&&x.limit===logStart+firstEvent+1));
  assert.deepEqual(timeline.filter(x=>x.type==='sound'&&x.kind==='magic-pair').map(x=>x.cue),['mov']);
  assert.deepEqual(timeline.filter(x=>x.type==='sound'&&x.kind==='magic').map(x=>x.cue),first===side?['spellfire','spellwater']:['spellwater','spellfire']);
}
for(const side of [0,1]){
  const s=spellScenario({side,mode:'both',levels:[1,2],destroy:true});
  assert.equal(s.events.filter(e=>e.e==='magic').length,1,'destroyed opposing magic cannot cast');
  const gone=s.events.find(e=>e.e==='magicGone');
  assert.ok(gone&&gone.revealedDestroyKey!=null);
  const death=s.frames.find(f=>f.kind==='destroy'&&f.board===gone.board);
  assert.ok(death&&death.cards[0].id==='M99002'&&death.cards[0].action==='destroy');
  assert.equal(death.duelSide,1-side);
  const plain=spellScenario({side,mode:'both',levels:[1,2],destroy:true,capture:false});
  assert.deepEqual(s.log,plain.log);assert.deepEqual(s.S.players,plain.S.players);
}
const extra=spellScenario({side:0,mode:'both',extra:true});
const pre=extra.frames.find(f=>f.kind==='magic-pair');
assert.ok(pre.board[1].field.some(u=>u?.kind==='hidden'&&u.engineSlot===1));
assert.ok(pre.cards.every(c=>c.id!=='M99003'));
console.log('PASS dual spell prelude and level/attacker order: 6 cases, both-side destruction cancellation, hidden unrelated spell, actual replay sequence');

assert.match(css,/\[data-replay-source\][\s\S]*?\.attached-item\{visibility:hidden\}/);
assert.match(css,/\.field-slot>\.replay-vacant\{[\s\S]*?position:absolute/);
console.log('PASS numbered empty source slots for real combat/magic replay frames, including deferred reveal, enchant and cleanup');

// Existing sound assets: sound selection is public-event-only and independent of game RNG.
const expected={암흑:'spell',불:'spellfire',물:'spellwater',숲:'spellforest',금속:'spelliron',대지:'spellearth',빛:'spelllight',없음:'bell2'};
for(const [at,cue] of Object.entries(expected))for(const kind of ['magic','enchant']){
  assert.equal(spellSound(at),cue);
  assert.equal(frameSound({kind,fx:{attribute:at}}),cue);
  assert.equal(eventSound({e:kind,id:'test'},{test:{at}}),cue);
}
assert.equal(spellSound('unknown'),'bell2');assert.equal(spellSound(undefined),'bell2');
for(const at of Object.keys(expected))for(const e of ['magicSet','enchantSet','magicMade','magicMoved']){
  assert.equal(eventSound({e,p:1,id:'test'},{test:{at}}),'cas','hidden placement must not expose attribute');
}
for(const [kind,cue] of Object.entries({'phase-battle':'battlestart',hit:'heavy_slash2',direct:'heavy_slash2',destroy:'de',summon:'cas',transform:'teleport',equip:'placement-equip',status:'bell',statusGone:'bell'}))assert.equal(frameSound({kind}),cue);
for(const [e,cue] of Object.entries({shadow:'shadow',hero:'pop',terrain:'placement-terrain',shuffle:'flip1',burn:'ct',burnField:'ct',burnTerrain:'ct',fieldSwap:'cas',handSwap:'cas',turn:'turnstart',end:'bell2'}))assert.equal(eventSound({e}),cue);
assert.equal(frameSound({kind:'coin',cards:[{rolled:false,f:[1]}]}),null);
assert.equal(frameSound({kind:'magic-pair'}),null);
for(const e of ['fieldSwap','handSwap']){
  assert.equal(frameSound({kind:e}),'cas');
  for(const p of [0,1])assert.equal(actionSound([{e,p}]),'cas');
}
assert.equal(eventSound({e:'draw',n:1}),'dec','drawing still uses its own sound');
assert.equal(actionSound([{e:'shuffle'}]),'flip1','shuffle sound unchanged');
assert.equal(frameSound({kind:'handFx',fx:{type:'soulUp'}}),'mup');
assert.equal(frameSound({kind:'handFx',fx:{type:'soulDown'}}),'mdown');
const example=[{e:'magic',id:'m'},{e:'hit'},{e:'turn'}];
assert.equal(actionSound(example,{m:{at:'물'}}),'turnstart');
assert.equal(actionSound(example,{m:{at:'물'}},true),'turnstart');
assert.equal(actionSound([{e:'hit'}],{},true),null);
assert.equal(actionSound([...example,{e:'end'}],{},true),'bell2');
console.log('PASS sound cue mapping: all eight attributes, magic/enchant, hidden placement, replay timing and no duplicate combat sound');

// Only local, still-present shadow abilities are captured at each public board.
{
  const cards=structuredClone(defs),deck=Array(30).fill('U99004');
  const abilities={U99001:{sh:[{n:'시험 능력',c:{b:1,o:1},rows:[]}]}};
  const S=newGame({cards,effects:{},abilities,decks:[deck,deck],seed:123});
  for(const P of S.players)hooks(S).summon(P,'U99001',0,{});
  act(S,{t:'ready'});
  const events=act(S,{t:'ready'},{captureReplay:true});
  const board=events.find(e=>e.board?.[0].field.some(u=>u?.id==='U99001')).board;
  const own=board[0].field.find(u=>u?.id==='U99001'),other=board[1].field.find(u=>u?.id==='U99001');
  assert.equal(own.shadowInfo.all[0].n,'시험 능력');
  assert.deepEqual(own.shadowInfo.rows[0].cost,{a:{불:1},t:2});
  assert.ok(!other||!Object.hasOwn(other,'shadowInfo'),'opponent shadow snapshot not exposed');
}
{
  const fake=(cls='',id='')=>({className:cls,id,children:[],attrs:new Set(),classList:{contains:c=>cls.split(' ').includes(c)},matches(sel){return sel.split(',').some(s=>this.classList.contains(s.slice(1)));},hasAttribute(k){return this.attrs.has(k);},setAttribute(k){this.attrs.add(k);},removeAttribute(k){this.attrs.delete(k);}});
  const ids=Object.fromEntries(['enemy','mine','status','turn-actions','board-options','battle-tools'].map(id=>[id,fake('',id)]));
  const field=fake('field'),cell=fake('field-slot'),card=fake('card'),shadow=fake('shadow-trigger'),hand=fake('hand');
  cell.children=[card,shadow];field.children=[cell];ids.mine.children=[field,hand];
  const controls=fake('status-controls'),settings=fake('media-settings'),log=fake('open-log'),mini=fake('mini-map'),hero=fake('open-hero');
  controls.children=[settings,log,mini,hero];ids.status.children=[fake('turn-banner'),controls];
  const logPanel=fake('history','log-panel'),inspector=fake('inspector');ids['battle-tools'].children=[logPanel,inspector];
  const source=appSource.slice(appSource.indexOf('const replayLocks='),appSource.indexOf('function hideReplay('));
  const lock=new Function('$',source+';return replayInert;')(id=>ids[id]);
  lock(true);
  for(const el of [settings,log,mini,hero,shadow,logPanel,ids.mine,ids.status,field,cell])assert.equal(el.hasAttribute('inert'),false);
  for(const el of [card,hand,inspector,ids.enemy,ids['turn-actions'],ids['board-options']])assert.equal(el.hasAttribute('inert'),true);
  lock(false);for(const el of [card,hand,hero,inspector,ids.enemy,ids['turn-actions']])assert.equal(el.hasAttribute('inert'),false);
}
{
  const source=appSource.slice(appSource.indexOf('function pauseReplay('),appSource.indexOf('// Use only the existing public board'));
  let clock=0,open=false,next=0;const timers=new Map();
  const factory=new Function('replayModalOpen','performance','setTimeout','clearTimeout','let releaseReplay=null,replayWaitSync=null;'+source+';return {pauseReplay,sync:()=>replayWaitSync?.(),skip:()=>releaseReplay?.()};');
  const api=factory(()=>open,{now:()=>clock},(fn,ms)=>{timers.set(++next,{fn,at:clock+ms});return next;},id=>timers.delete(id));
  const advance=ms=>{clock+=ms;for(const [id,t] of timers)if(t.at<=clock){timers.delete(id);t.fn();}};
  let resolved=false;const p=api.pauseReplay(400).then(()=>{resolved=true;});
  advance(100);open=true;api.sync();advance(3000);await Promise.resolve();assert.equal(resolved,false);
  open=false;api.sync();advance(299);await Promise.resolve();assert.equal(resolved,false);advance(1);await p;assert.equal(resolved,true);
  open=true;const skipped=api.pauseReplay(500);api.skip();await skipped;
}
assert.match(appSource,/replayLogLimit=logStart\+eventIndex\+\(deferred\|\|casting\|\|f.kind==='magic-pair'\?0:1\)/);
assert.match(appSource,/replaying&&replayLogLimit!=null\?S.log.slice\(0,replayLogLimit\):S.log/);
assert.match(css,/\.field-slot:has\(>\[data-replay-source\]\)>\.shadow-trigger\{display:none\}/);
console.log('PASS replay controls: local shadow snapshot, allowlisted buttons, paused clock/resume/skip, progress-limited log');

assert.equal(COIN_TIMING.spin,2000);assert.equal(COIN_TIMING.hold,820);
assert.match(css,/arena-coin calc\(2s \* var\(--anim-fast\)\)/);
assert.equal(frameSound({kind:'clashMove'}),'mov');assert.equal(frameSound({kind:'button'}),'pop');
assert.equal(frameSound({kind:'coin',coinStage:'result',cards:[{rolled:true,f:[1]}]}),'coin2');
assert.equal(frameSound({kind:'coin',coinStage:'result',cards:[{rolled:false,f:[1]}]}),null);
assert.equal(eventSound({e:'summon'}),'cas');assert.equal(eventSound({e:'destroy'}),'de');
assert.equal(eventSound({e:'burn'}),'ct');
assert.equal(spellScenario({side:0,mode:'both'}).frames.find(f=>f.kind==='magic-pair').ms,850);
assert.ok(spellScenario({side:0,mode:'both'}).frames.filter(f=>f.kind==='magic').every(f=>f.ms===1800));
// Exercise the real VFX factory without needing the browser or legacy sprite assets.
const effectSource=appSource.slice(appSource.indexOf('export function battleEffect('),appSource.indexOf('function syncReplaySpeed()')).replace('export function','function');
const makeEffect=new Function('mk','put',effectSource+';return battleEffect;')((tag,cls)=>{const e=node(cls);e.style={setProperty(k,v){this[k]=v;}};return e;},(parent,...children)=>parent.children.push(...children));
const elementNames={'불':'fire','물':'water','숲':'forest','대지':'earth','금속':'metal','빛':'light','암흑':'dark','없음':'neutral'};
for(const [attribute,element] of Object.entries(elementNames)){
  for(const type of ['cast','enchant']){
    const layer=makeEffect({fx:{type,attribute,source:0},cards:type==='cast'?[{},{}]:[]});
    assert.equal(layer.dataset.element,element);
    assert.ok(layer.cls.includes('elemental-fx'));
    assert.equal(layer.children.length,1);
    assert.equal(layer.children[0].cls,'element-orbit');
    assert.equal(layer.children[0].children.filter(x=>x.cls.startsWith('element-ring')).length,3);
    assert.ok(layer.children[0].children.some(x=>x.cls==='element-particle'&&x.style['--x']));
    assert.ok(css.includes('[data-element='+element+']'));
  }
}
for(const type of ['hit','direct','destroy','start'])assert.ok(!makeEffect({fx:{type},cards:[]}).cls.includes('elemental-fx'));
assert.match(appSource,/if\(effect&&!effect\.classList\.contains\('elemental-fx'\)\)/);
assert.match(appSource,/--element-duration', \(f\.ms\/frameSpeed\)/);
assert.match(css,/\.field-slot:has\(>\.elemental-fx\[data-slot-effect\]\)::after\{visibility:hidden\}/);
for(const side of [0,1])assert.equal(spellScenario({side,enchant:true}).frames.find(f=>f.kind==='enchant').ms,1400);
console.log('PASS elemental effects: 8 attributes x cast/enchant, legacy attack effects retained, replay duration and slot glow lifecycle wiring');
console.log('PASS user-confirmed sound roles and longer timing, exact toss and reveal cues');


/* Hidden payment projection is used during actual legal placements, not merely
   when the UI renders a fake card. Public terrain info remains visible. */
function secretSoulFixture({side=1, capture=true,burn=false,duel=false}={}){
  const cards={...structuredClone(defs),
    M99101:{n:'비공개 불 마법',t:'M',at:'불',lv:2,tm:'공방',cost:{t:2,a:{불:2}}},
    E99101:{n:'비공개 물 인챈트',t:'E',at:'물',lv:2,slot:1,side:'foe',keep:2,up:0,tm:'공방',cost:{t:2,a:{물:2}}},
    U99101:{...makeCard('공개 유닛','2 / 0 / 12'),cost:{t:1,a:{}}},
    L99101:{n:'공개 지형',t:'L',at:'불',lp:0,cost:{t:1,a:{}},prod:{t:1,a:{불:1}}}};
  const deck=Array(30).fill('U99004'),S=newGame({cards,decks:[deck,deck],effects:{},seed:123});
  S.attacker=side;
  const P=S.players[side],Q=S.players[1-side],viewer=1-side;
  P.soul={t:8,a:{불:4,물:4}};Q.soul={t:8,a:{불:4,물:4}};
  P.hand=['M99101','E99101','U99101','L99101'].map(id=>({id,k:S.uid++})).concat([null,null]);
  const go=a=>act(S,a,{captureReplay:capture});
  const shown=()=>publicSoul(S,side,viewer);
  const m=go({t:'magic',h:0,slot:0}).find(e=>e.e==='magicSet');
  assert.equal(P.soul.t,6);assert.deepEqual(shown(),{t:8,a:{불:4,물:4}});
  assert.deepEqual(publicSoul(S,side,side),P.soul);
  if(capture&&side===1){assert.equal(m.board[side].metrics.soul,8);assert.equal(m.board[side].field[0].kind,'hidden');assert.deepEqual(m.board[side].attributes,{불:4,물:4});}
  const e=go({t:'enchant',h:1}).find(e=>e.e==='enchantSet');
  assert.equal(P.soul.t,4);assert.deepEqual(shown(),{t:8,a:{불:4,물:4}});
  if(capture&&side===1){assert.equal(e.board[side].metrics.soul,8);assert.equal(e.board[viewer].ench[1][0].id,null);}
  if(burn){go({t:'burnField',slot:0});assert.equal(shown().t,8,'unrevealed removal must not disclose cost');}
  else if(!duel)go({t:'summon',h:2,slot:1});
  const prior=shown().t;
  go({t:'terrain',h:3});
  const land=S.log.findLast(e=>e.e==='terrain');
  assert.deepEqual(publicTerrainSoul(land),{before:prior,after:prior});
  assert.equal(shown().a.불,5,'public terrain production appears even with a hidden payment');
  assert.equal(shown().a.물,4);
  assert.equal(shown().t,burn||duel?8:7);
  go({t:'ready'});
  if(duel){Q.hand[0]={id:'M99101',k:S.uid++};go({t:'magic',h:0,slot:0});}
  const events=go({t:'ready'});
  if(capture&&side===1){
    const en=events.find(e=>e.e==='enchant');
    assert.ok(en);assert.equal(en.board[side].metrics.soul,burn||duel?6:5);
    assert.equal(en.board[side].attributes.물,2);
    if(!burn){
      const mag=events.find(e=>e.e==='magic');
      assert.ok(mag);assert.equal(mag.board[side].metrics.soul,duel?4:3);
      assert.equal(mag.board[side].attributes.불,3);
      if(duel)assert.ok(mag.castDuel?.first);
    }
  }
  assert.deepEqual(shown(),P.soul,'new income clears hidden spending from the prior turn');
  return {players:S.players,log:S.log};
}
for(const side of [0,1])for(const opts of [{},{burn:true},{duel:true}]){
  const a=secretSoulFixture({side,...opts,capture:true});
  const b=secretSoulFixture({side,...opts,capture:false});
  assert.deepEqual(a,b,'privacy presentation never changes engine state/log');
}
assert.match(appSource,/shownSoul=publicSoul\(S,i\)/);
assert.match(appSource,/soulChips\(shownSoul\.a,shownSoul\.t\)/);
assert.match(appSource,/soulChips\(P\.attributes,P\.metrics\.soul\)/);
{
  const code=appSource.slice(appSource.indexOf('function soulChips('),appSource.indexOf('// The opposing hand is visible'));
  const mk=(_tag,cls,value='')=>Object.assign(node(cls),{textContent:value});
  const render=new Function('mk','put',code+';return soulChips;')(mk,(parent,child)=>parent.children.push(child));
  const chips=(attributes,total)=>render(attributes,total).children.slice(1).map(el=>el.textContent);
  assert.deepEqual(chips({},5),['무 5']);
  assert.deepEqual(chips({불:3,물:4},5),['무 5','불 3','물 4']);
  assert.deepEqual(chips({불:0},0),['없음']);
  assert.deepEqual(chips({빛:2},0),['빛 2']);
  assert.equal(render({불:1,물:1,빛:1,암흑:1,숲:1,대지:1,금속:1},1).dataset.count,'8');
}
assert.match(appSource,/publicTerrainSoul\(e\)/);
console.log('PASS hidden soul privacy: paid spell/enchant, public unit/terrain, both viewers, reveal, dual reveal, hidden destruction, new income and capture/no-capture equivalence');

{
  // An enchant not eligible on its placement turn remains unrevealed.
  // Its next-turn upkeep is also hidden until the first real activation.
  const cards={...structuredClone(defs),
    E99102:{n:'다음 턴 발동 인챈트',t:'E',at:'물',lv:1,slot:1,side:'foe',keep:3,up:1,tm:'공격',cost:{t:2,a:{물:2}}},
    L99102:{n:'공개 물 지형',t:'L',lp:0,cost:{t:0,a:{}},prod:{t:8,a:{물:8}}}};
  const deck=Array(30).fill('U99004'),S=newGame({cards,decks:[deck,deck],effects:{},seed:123});
  S.attacker=1;const P=S.players[1];
  P.soul={t:8,a:{물:8}};P.back.push({id:'L99102',k:S.uid++});
  P.hand[0]={id:'E99102',k:S.uid++};
  act(S,{t:'enchant',h:0});assert.equal(publicSoul(S,1).t,8);
  act(S,{t:'ready'});act(S,{t:'ready'});
  assert.equal(S.players[0].ench[1][0].open,false);
  assert.equal(P.soul.t,7);assert.equal(publicSoul(S,1).t,8,'unrevealed upkeep at next income remains private');
  act(S,{t:'ready'});const events=act(S,{t:'ready'},{captureReplay:true});
  const reveal=events.find(e=>e.e==='enchant');
  assert.ok(reveal);assert.equal(reveal.board[1].metrics.soul,7);
}
console.log('PASS undisclosed enchant upkeep across turns; public income and exact reveal');

/* Empty slots render the top enchant without turning it into a public combatant.
   Snapshot art must never consult the current engine card or hidden lower stack. */
{
  const source=appSource.slice(appSource.indexOf('function slotEnchantFace('),appSource.indexOf('// Use the same engine-backed player information'));
  const clickable=[],faces=[];
  const m=(tag,cls,text='')=>{
    const e=node(cls);e.tag=tag;e.textContent=text;
    e.addEventListener=(type,fn)=>{if(type==='click')clickable.push(fn)};
    e.replaceWith=n=>{const parent=e.parentElement;parent.children[parent.children.indexOf(e)]=n;n.parentElement=parent;};
    return e;
  };
  const put=(p,...children)=>{p.children.push(...children);for(const c of children)c.parentElement=p;};
  const ctx={mk:m,put,btn:(label,fn,cls)=>m('button',cls,label),visibleEnchant:e=>e?.owner===0||e?.open===true,
    name:id=>id,liveSoulMarks:(_,c)=>{assert.ok(c.id);return 'live-marks';},S:{},
    cardPresentation:'simple',simpleFace:(c,view,marks,note,snapshot)=>{faces.push({id:c.id,marks,snapshot});return m('span','face')},
    costFace:()=>{throw Error('unexpected raw face')},dropTarget:(el,ref)=>{el.dataset.dropZone=ref.zone;el.dataset.dropPlayer=ref.p},
    openDetail:ref=>ctx.lastRef=ref,openAttachmentInfo(){},openEnchantPicker(){},$:()=>({dataset:{layout:'b'}})};
  const {slotEnchantFace,attachEnchant}=new Function(...Object.keys(ctx),source+';return {slotEnchantFace,attachEnchant};')(...Object.values(ctx));
  const own={owner:0,card:{id:'E001'}},hidden={owner:1,card:{id:'PRIVATE'}},open={owner:1,open:true,card:{id:'E002'}};
  for(const [side,stack,snapshot,expected] of [[0,[own],false,'E001'],[1,[own],false,'E001'],[0,[own,hidden],false,null],[1,[open],false,'E002'],
    [0,[{owner:1,id:null}],true,null],[1,[{owner:1,id:'E002',souls:['light']}],true,'E002']]){
    const cell=m('div','field-slot');const base=m('button','card empty');put(cell,base);
    const before=faces.length;attachEnchant(cell,side,0,stack,false,snapshot);
    const tile=cell.children[0];assert.ok(tile.cls.includes('enchant-slot-card'));assert.equal(tile.dataset.publicKey,undefined);assert.equal(tile.dataset.publicCard,undefined);
    assert.equal(cell.dataset.enchantCount,String(stack.length));assert.equal(faces.length-before,expected?1:0);
    if(expected)assert.equal(faces.at(-1).id,expected);else assert.ok(tile.cls.includes('enchant-slot-hidden'));
    if(!snapshot&&side===0)assert.equal(tile.dataset.dropZone,'field');
    if(snapshot)assert.equal(tile.dataset.dropZone,undefined);
    if(expected&&snapshot)assert.deepEqual(faces.at(-1).marks,['light']);
    const occupied=m('div','field-slot'),unit=m('button','card');put(occupied,unit);attachEnchant(occupied,side,0,stack,true,snapshot);
    assert.equal(occupied.children[0],unit);assert.equal(occupied.children.length,2);
  }
  const face=slotEnchantFace(0,2,[own,open],false);
  clickable.at(-1)();assert.deepEqual(ctx.lastRef,{p:0,zone:'enchant',i:2,j:1});
}
console.log('PASS empty enchant slot face: owner/public/hidden snapshot, top stack, drop target, occupied card and detail click');

for(const side of [0,1])for(const speed of [1,2]){
  const s=spellScenario({side,damage:true});
  const f=s.frames.find(f=>f.kind==='magic');assert.equal(f.spellTargets.length,1);
  const timeline=await runLoop(speed,null,s,true);
  const cast=timeline.find(x=>x.kind==='magic'&&x.type==='sound'&&x.cue==='spellfire');
  const fly=timeline.find(x=>x.type==='spell-flight'),hit=timeline.find(x=>x.type==='spell-impact'),done=timeline.find(x=>x.type==='spell-cleanup');
  assert.ok(cast&&fly&&hit&&done);
  assert.equal(fly.clock-cast.clock,684/speed);
  assert.equal(hit.clock-fly.clock,396/speed);
  assert.equal(done.clock-hit.clock,720/speed);
  assert.equal(fly.targets,1);
  assert.deepEqual(timeline.filter(x=>x.kind==='magic'&&x.type==='sound'&&x.cue!=='mov').map(x=>x.cue),['spellfire']);
  const result=timeline.find(x=>x.kind==='spell-result'&&x.type==='wait');
  const after=s.frames.find(x=>x.kind==='spell-result');
  assert.ok(result&&after,'spell stat result displayed before next turn');
  assert.equal(result.board,after.board);
  assert.ok(result.clock>=hit.clock,'no result before spell contact');
  assert.equal(result.ms,700/speed);
  assert.ok(result.vacant.some(x=>x.p===side&&x.slot===0),'caster slot remains vacant');
  assert.equal(result.centralFX,0,'no duplicate impact visual');
  assert.ok(!timeline.some(x=>x.kind==='spell-result'&&x.type==='sound'),'no duplicate spell sound');
  const skip=await runLoop(speed,'magic',s,true);
  assert.ok(!skip.some(x=>x.type==='spell-impact'));
}
console.log('PASS production spell sequence: cast sound -> windup -> flight -> impact -> cleanup at 1x/2x, no duplicate sound, skip');

// Check the actual atlas and renderer with a deterministic sprite clock, not
// a second reconstructed destruction animation. No network request may cause
// a late sprite to replace the already-running CSS fallback.
const {spriteFrames,playSprite,warmSprites}=await import('./battle_sprites.js');
const atlas=JSON.parse(fs.readFileSync(new URL('../../assets/fx/fx.json',import.meta.url),'utf8'));
const deathFrames=spriteFrames('destroy',atlas.destroy);
assert.equal(deathFrames.length,12);
assert.deepEqual(deathFrames[0],atlas.destroy.frames[4]);
assert.deepEqual(deathFrames.at(-1),atlas.destroy.frames[15]);
const deathFrame={kind:'destroy',fx:{type:'destroy',target:0},cards:[]};
const savedGlobals={Image:globalThis.Image,fetch:globalThis.fetch,requestAnimationFrame:globalThis.requestAnimationFrame,document:globalThis.document};
const requests=[],draws=[],ticks=[],clocks=[];
globalThis.fetch=async url=>({ok:true,json:async()=>String(url).endsWith('fx.json')?atlas:{}});
globalThis.Image=class{naturalWidth=1024;naturalHeight=512;set src(url){requests.push(url);queueMicrotask(()=>this.onload?.());}};
globalThis.requestAnimationFrame=fn=>{ticks.push(fn);return ticks.length;};
globalThis.document={createElement(){return {dataset:{},isConnected:false,hidden:false,setAttribute(){},
  getContext(){return {clearRect(){},drawImage(...args){draws.push(args.slice(1,5));}};},
  animate(_,opts){const c={currentTime:0,duration:opts.duration};clocks.push(c);return c;}};}};
const layer=()=>({dataset:{},isConnected:true,children:[],append(canvas){this.children.push(canvas);canvas.isConnected=true;}});
try{
  const cold=layer();await playSprite(cold,deathFrame,780);
  assert.equal(cold.children.length,0,'cold sprite must not start after the fallback');
  warmSprites();await new Promise(resolve=>setTimeout(resolve,0));
  for(const duration of [780,390]){
    const ready=layer();await playSprite(ready,deathFrame,duration);
    assert.equal(ready.children.length,1);assert.equal(ready.dataset.spriteActive,'1');
    assert.deepEqual(draws.at(-1),[512,0,128,170],'skip turning-card frames');
    const clock=clocks.at(-1);assert.ok(clock);assert.equal(clock.duration,duration*.92);
    clock.currentTime=clock.duration*.5;ticks.shift()(performance.now());
    assert.deepEqual(draws.at(-1),deathFrames[6].slice(2,4).concat([128,170]));
    clock.currentTime=clock.duration;ticks.shift()(performance.now());
    assert.equal(ready.children[0].hidden,true);
    assert.equal(ready.dataset.spriteActive,'1','face must not reappear after effect ends');
  }
}finally{for(const [key,value] of Object.entries(savedGlobals))if(value===undefined)delete globalThis[key];else globalThis[key]=value;}
console.log('PASS destruction atlas: single warmed sprite, first crack frame, no late load, 1x/2x clock and no face reappearance');
