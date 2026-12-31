// Dependency-free UI wiring test. Uses a minimal DOM double, NOT a browser or a layout test.
import { readFile,writeFile,unlink } from 'node:fs/promises';
import assert from 'node:assert/strict';
let flightCount=0;
class El {
  constructor(tag='div'){this.tagName=tag.toUpperCase();this.children=[];this.dataset={};this.listeners={};this.className='';this.hidden=false;this._text='';}
  append(...items){this.children.push(...items);}
  replaceChildren(...items){this._text='';this.children=[...items];}
  set textContent(v){this._text=String(v);this.children=[];}
  get textContent(){return this._text+this.children.map(e=>e.textContent).join('');}
  get childElementCount(){return this.children.length;}
  addEventListener(k,f){this.listeners[k]=f;}
  setAttribute(k,v){this[k]=v;}
  removeAttribute(k){delete this[k];}
  click(detail=0){this.listeners.click?.({detail,preventDefault(){}});}
  getBoundingClientRect(){return {left:this.dataset.player==='1'?180:20,top:this.className==='replay-actor'?220:100,width:80,height:115};}
  animate(frames,options){assert.match(frames[0].transform,/^translate(?:X)?\(/);assert.ok(options.duration>0);flightCount++;}
  showModal(){this.open=true;this.mode="modal";}
  show(){this.open=true;this.mode="inline";}
  close(){this.open=false;}
}
const ids=['setup','deck','opponent','difficulty','start','load-status','start-form','battle','status','players-info','enemy','mine','turn-actions','heroes','shadows','events','result','restart','error','detail','detail-title','detail-body','detail-actions','close-detail','card-zoom','card-zoom-title','card-zoom-body','close-card-zoom','combat-replay','skip-replay','replay-speed','replay-progress','replay-title','replay-info','replay-cards','state-info','state-info-title','state-info-list'];
const nodes=Object.fromEntries(ids.map(id=>[id,new El()]));
nodes['combat-replay'].hidden=true;nodes.start.disabled=true;nodes.battle.hidden=true;nodes.error.hidden=true;nodes.result.hidden=true;
globalThis.document={getElementById:id=>nodes[id],createElement:tag=>new El(tag)};
globalThis.window={scrollTo(){}};
globalThis.localStorage={getItem:k=>k==='myfa.cardPresentation'?'original':null};
const wide={matches:false,addEventListener(k,f){this.change=f;}};
globalThis.matchMedia=q=>q.includes('prefers-reduced-motion')?{matches:false}:wide;
globalThis.confirm=()=>true;
let seed=20261226;
Object.defineProperty(globalThis,'crypto',{configurable:true,value:{getRandomValues(a){a[0]=++seed;return a;}}});
globalThis.fetch=async url=>({ok:true,json:async()=>JSON.parse(await readFile(url,'utf8'))});
const delay=ms=>new Promise(r=>setTimeout(r,ms));

const fixture=new URL('./.skills-ui-'+process.pid+'.mjs',import.meta.url);
const source=await readFile(new URL('./app.js',import.meta.url),'utf8');
try{
 await writeFile(fixture,source+'\n'+`import {hooks} from '../../engine/game.js';
window.runSkillFixture=(framed=false)=>{
 cardPresentation=framed?'simple':'original';
 myDeck=decks[0];enemyDeck=decks[1];level='normal';
 S=newGame({cards:structuredClone(baseCards),effects:structuredClone(baseEffects),abilities:structuredClone(abilities),decks:[0,1].map(()=>Array(50).fill('L00001')),options:{frontInsert:true}});
 S.attacker=0;const P=S.players[0],Q=S.players[1];P.soul={a:{암흑:99},t:99};
 const u=hooks(S).summon(P,'U00089',0,{});const v=hooks(S).summon(Q,'U00089',0,{});
 P.hand[0]={id:'I01358',k:S.uid++};const a=appActions(S).find(a=>a.t==='item'&&a.h===0);if(!a)throw Error('equip');
 const es=act(S,a,{captureReplay:true});hooks(S).equip(v,'I01402');
 $('setup').hidden=true;$('battle').hidden=false;render();
 const pair=(p)=>{const tile=$(p).children.find(x=>x.className==='field').children[0].children[0];const face=tile.children.find(x=>x.className.startsWith('card-face')||x.className.includes('framed-face'));if(framed)return face.children.find(x=>x.className==='frame-skill').textContent;const panel=face.children.find(x=>x.className==='unit-skills');return panel?.children.map(x=>x['aria-label'])||[];};
 const mine=pair('mine'),enemy=pair('enemy');
 openDetail({p:0,zone:'field',i:0});const detail=$('detail-body').textContent;$('detail').close();
 showReplayBoard(es.find(e=>e.board?.[0].field[0]?.view?.skills).board);const replay=pair('mine');
 P.grave.push(u.item);delete u.item;delete u.gsk;u.mods=u.mods.filter(m=>m.until!=='equip');render();
 const removed=pair('mine');
 P.field.fill(null);
 const ancient=hooks(S).summon(P,'U07335',0,{});
 hooks(S).equip(ancient,'I01047');
 ancient.st=[{name:'켄드제압',left:2},{name:'수면',left:1}];
 render();
 const ancientPair=pair('mine');
 const tile=$('mine').children.find(x=>x.className==='field').children[0].children[0];
 const face=tile.children.find(x=>x.className.startsWith('card-face')||x.className.includes('framed-face'));
 const state=face.children.find(x=>x.className===(framed?'frame-states':'unit-badges')).children.map(x=>x['aria-label']);
 openDetail({p:0,zone:'field',i:0});
 const ancientDetail=$('detail-body').textContent;
 if(framed){$('detail').close();openStateInfo({p:0,zone:'field',i:0},1);if($('state-info').hidden||!$('state-info-list').textContent.includes('수면남은 1턴')||$('state-info').open)throw Error('nonmodal state info');openStateInfo({p:0,zone:'field',i:0},0);if(!$('state-info-list').textContent.includes('켄드제압')||!$('state-info-list').textContent.includes('무소울 우선'))throw Error('switch state info');openStateInfo({p:0,zone:'field',i:0},0);if(!$('state-info').hidden)throw Error('toggle state info');}
 $('detail').close();
 delete ancient.item;delete ancient.gsk;ancient.st=[];render();
 const restored=pair('mine');
 return {mine,enemy,detail,replay,removed,ancientPair,state,ancientDetail,restored};
}
`);
 await import(fixture.href);for(let i=0;nodes.start.disabled&&i<500;i++)await delay(10);assert.equal(nodes.start.disabled,false);
 const r=window.runSkillFixture();
 assert.deepEqual(r.mine,['공격 기술: 디바이드어택','방어 기술: 기선제압']);
 assert.deepEqual(r.enemy,['공격 기술: 기술봉쇄','방어 기술: 자이언트킬링']);
 assert.match(r.detail,/공격 기술: 디바이드어택/);assert.match(r.detail,/방어 기술: 기선제압/);
 assert.deepEqual(r.replay,r.mine);assert.deepEqual(r.removed,[]);
 assert.deepEqual(r.ancientPair,['공격 기술: 환상제어']);
 assert.deepEqual(r.state,['켄드제압 · 남은 2턴','수면 · 남은 1턴']);
 assert.match(r.ancientDetail,/방어 기술: 일반방어/);
 assert.match(r.ancientDetail,/켄드제압 · 남은 2턴/);
 assert.deepEqual(r.restored,[]);
 const framed=window.runSkillFixture(true);
 assert.equal(framed.mine,'디바이드어택 / 기선제압');
 assert.equal(framed.enemy,'기술봉쇄 / 자이언트킬링');
 assert.equal(framed.replay,framed.mine);assert.equal(framed.ancientPair,'환상제어 / 일반방어');
 assert.deepEqual(framed.state,['켄드제압 · 남은 2턴','수면 · 남은 1턴']);
 assert.notEqual(framed.removed,framed.mine);assert.notEqual(framed.restored,framed.ancientPair);
 console.log('both sides, field, details, replay and item removal UI: original and framed passed');
}finally{await unlink(fixture);}

