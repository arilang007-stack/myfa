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


const fixture=new URL('./.fieldburn-ui-'+process.pid+'.mjs',import.meta.url);
const source=await readFile(new URL('./app.js',import.meta.url),'utf8');
try{
 await writeFile(fixture,source+'\n'+`window.runFieldBurnFixture=async()=>{
  myDeck=decks[0];enemyDeck=decks[1];level='normal';
  S=newGame({cards:structuredClone(baseCards),effects:structuredClone(baseEffects),abilities:structuredClone(abilities),decks:[0,1].map(()=>Array(50).fill('L00001')),options:{frontInsert:true}});
  S.attacker=0;const p=S.players[0];p.lp=99;p.soul={a:{불:99,물:99,빛:99,숲:99,금속:99,대지:99,어둠:99},t:999};
  function place(id,type){p.hand[0]={id,k:S.uid++};const a=appActions(S).find(x=>x.t===type&&x.h===0);if(!a)throw Error('placement '+id);act(S,a);}
  place('L00037','terrain');place('L00037','terrain');place('U04094','summon');place('U04582','summon');place('M02649','magic');
  p.field[1].item={id:'I01218',k:S.uid++}; // test attached item retirement
  const pinned={card:{id:'E00002',k:S.uid++},owner:0,keep:1,placedTurn:S.turn,ok:true,open:false};p.ench[1].push(pinned);
  const beforeSoul=JSON.stringify(p.soul),beforeLP=p.lp,beforeGrave=p.grave.length;
  $('setup').hidden=true;$('battle').hidden=false;render();
  const field=()=>$('mine').children.find(n=>n.className==='field');
  const lands=()=>$('mine').children.find(n=>n.className==='back-row').children[1];
  const burn=(tile,kind)=>{tile.click();const a=$('detail-actions').children.find(n=>n.dataset.action===kind);if(!a)throw Error('missing '+kind);a.click();};
  const original=p.field.map(u=>u?.card.id||null);const orderAfterMagic=original.slice(1);
  burn(field().children[0].children[0],'burnField');
  if(JSON.stringify(p.field.map(u=>u?.card.id||null))!==JSON.stringify([...orderAfterMagic,null]))throw Error('not compact');
  burn(field().children[0].children[0],'burnField');
  if(p.grave.length!==beforeGrave+3)throw Error('unit + gear not retired');
  if(p.ench[1][0]!==pinned)throw Error('enchant moved');
  if(S.log.some(e=>e.e==='destroy'&&e.p===0))throw Error('voluntary burn counted as destruction');
  const land=lands().children[0];if(!land.className.includes('drag-source'))throw Error('not draggable');
  burn(land,'burnTerrain');
  if(p.back.length!==1||p.grave.length!==beforeGrave+4)throw Error('terrain burn failed');
  if(JSON.stringify(p.soul)!==beforeSoul||p.lp!==beforeLP)throw Error('unexpected soul/LP refund');
  const log=$('events').textContent;
  if(!log.includes('필드 카드 소각')||!log.includes('지형 카드 소각'))throw Error('missing log');
  if(appActions(S).some(a=>a.t==='burnField'&&a.slot===4))throw Error('empty field burn');
  if(appActions(S).some(a=>a.t==='burnTerrain'&&a.slot===1))throw Error('empty land burn');
  S.phase='def';if(appActions(S).some(a=>['burnField','burnTerrain'].includes(a.t)))throw Error('opponent may not burn my cards');
  S.phase='over';if(appActions(S).length)throw Error('actions after over');
  return {grave:p.grave.length,land:p.back.length,field:p.field.filter(Boolean).map(u=>u.card.id),log};
 }`);
 await import(fixture.href);
 for(let i=0;nodes.start.disabled&&i<500;i++)await delay(10);
 assert.equal(nodes.start.disabled,false);
 const result=await window.runFieldBurnFixture();assert.equal(result.land,1);assert.equal(result.field.length,1);
 console.log('PASS: live engine + mock UI, voluntary magic/unit/item/terrain removal, compact field, slot enchant, no cost refund, log and action restrictions');
}finally{await unlink(fixture);}
