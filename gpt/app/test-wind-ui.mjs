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
const ids=['setup','deck','opponent','difficulty','start','load-status','start-form','battle','status','players-info','enemy','mine','turn-actions','heroes','shadows','events','result','restart','error','detail','detail-title','detail-body','detail-actions','close-detail','card-zoom','card-zoom-title','card-zoom-body','close-card-zoom','combat-replay','skip-replay','replay-speed','replay-progress','replay-title','replay-info','replay-cards'];
const nodes=Object.fromEntries(ids.map(id=>[id,new El()]));
nodes['combat-replay'].hidden=true;nodes.start.disabled=true;nodes.battle.hidden=true;nodes.error.hidden=true;nodes.result.hidden=true;
globalThis.document={getElementById:id=>nodes[id],createElement:tag=>new El(tag)};
globalThis.window={scrollTo(){}};
const wide={matches:false,addEventListener(k,f){this.change=f;}};
globalThis.matchMedia=q=>q.includes('prefers-reduced-motion')?{matches:false}:wide;
globalThis.confirm=()=>true;
let seed=20261226;
Object.defineProperty(globalThis,'crypto',{configurable:true,value:{getRandomValues(a){a[0]=++seed;return a;}}});
globalThis.fetch=async url=>({ok:true,json:async()=>JSON.parse(await readFile(url,'utf8'))});
const delay=ms=>new Promise(r=>setTimeout(r,ms));

const fixture=new URL('./.wind-ui-'+process.pid+'.mjs',import.meta.url);
const source=await readFile(new URL('./app.js',import.meta.url),'utf8');
try {
  await writeFile(fixture,source+'\n'+"window.runWindFixture=async()=>{\n  myDeck=decks[0];enemyDeck=decks[1];level='normal';\n  S=newGame({cards:structuredClone(baseCards),effects:structuredClone(baseEffects),abilities:structuredClone(abilities),decks:[0,1].map(()=>Array(50).fill('L00001')),options:{frontInsert:true}});S.attacker=1;\n  const a=S.players[1],d=S.players[0];for(const p of [a,d])p.soul={a:{불:99,물:99},t:198};\n  function place(p,id){p.hand[0]={id,k:S.uid++};const action=appActions(S).find(x=>x.t===(S.cards[id].t==='M'?'magic':'summon')&&x.h===0);if(!action)throw Error('place '+id);act(S,action);}\n  place(a,'U02910');act(S,{t:'ready'});place(d,'M01680');place(d,'M02412');\n  $('setup').hidden=true;$('battle').hidden=false;render();\n  const events=act(S,{t:'ready'},{captureReplay:true});\n  render();\n  const finalId=S.players[1].field[0]?.card.id||null;\n  const change=events.find(e=>e.e==='transform'&&e.p===1&&e.id==='M00015');\n  showReplayBoard(change.board);\n  const first=$('enemy').children.find(x=>x.className==='field').children[0].children[0];\n  return {enemyId:finalId,uiId:first.dataset.publicCard||null,uiArt:first.children[0]?.src||null,casts:events.filter(e=>e.e==='magic'&&e.id==='M00015').length,log:$('events').textContent,frames:replayFrames(events,S.cards).filter(f=>f.kind==='transform').map(f=>f.info)};\n}\n");
  await import(fixture.href);
  for(let i=0;nodes.start.disabled&&i<500;i++)await delay(10);
  assert.equal(nodes.start.disabled,false);
  const r=await window.runWindFixture();
  assert.equal(r.enemyId,null);assert.equal(r.casts,2);
  assert.equal(r.uiId,'M00015');
  assert.ok(r.uiArt?.endsWith('/M00015.webp'));
  assert.equal(r.frames.length,2);
  assert.match(r.log,/상대 1번 · 폭풍우/);
  console.log('풍랑 엔진 결과·상대 필드 표시·전투 기록·연출 연결 통과');
}finally{await unlink(fixture);}

