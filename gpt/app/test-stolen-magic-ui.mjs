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


const fixture=new URL('./.steal-ui-'+process.pid+'.mjs',import.meta.url);
const source=await readFile(new URL('./app.js',import.meta.url),'utf8');
const record=JSON.parse(await readFile(process.argv[2]||new URL('../replays/20261227131709354-308965bc-64db-4836-9ad5-4fd57638a7dd.json',import.meta.url),'utf8'));
try{
 await writeFile(fixture,source+'\n'+`window.runStealFixture=(r)=>{
  myDeck=decks[0];enemyDeck=decks[1];level=r.level;
  S=newGame({cards:structuredClone(baseCards),effects:structuredClone(baseEffects),abilities:structuredClone(abilities),decks:r.decks,seed:r.seed,options:r.options});
  $('setup').hidden=true;$('battle').hidden=false;
  const results=[];let moveFrames;
  for(let i=0;i<r.actions.length;i++){
   const before=S.log.length;
   if(actor(S)!==r.actions[i].side)throw Error('actor '+i);
   const events=act(S,r.actions[i].action,{captureReplay:true});
   // This archived game predates forced spells ignoring their printed role.
   if(i===91){
    const cast=events.filter(e=>e.e==='magic'&&e.id==='M01895'&&e.p===1);
    if(cast.length!==1||S.players[1].field.some(u=>u?.card.id==='M01895'))throw Error('forced cast missing');
    render();
    if(!$('events').textContent.includes('카르티나의창'))throw Error('cast missing from history');
    break;
   }
   const old=events.filter(e=>e.e!=='magicMoved').map(({board,...e})=>e);
   // The archived game paid the tenth terrain bonus only on the next income.
   const expected=structuredClone(r.actions[i]);
   if(i===69||i===83){
    const event=expected.events[0], before=i===69?4:9;
    event.soul={before,produced:S.cards[event.id].prod,bonus:1,after:before+2};
   }
   if(i>=69&&i<=80)expected.after.players[0].soul.t++;
   if(i>=83)expected.after.players[1].soul.t++;
   if(JSON.stringify(old)!==JSON.stringify(expected.events))throw Error('events '+i);
   const stamp={turn:S.turn,phase:S.phase,winner:S.winner,players:S.players.map(p=>({life:p.life,lp:p.lp,soul:p.soul,deck:p.deck.length,hand:p.hand.map(c=>c?.id||null),field:p.field.map(u=>u?{id:u.card?.id,kind:u.kind,lv:u.lv,acted:u.acted}:null),grave:p.grave.length}))};
   if(JSON.stringify(stamp)!==JSON.stringify(expected.after))throw Error('state '+i);
   if(i===81){moveFrames=replayFrames(events,S.cards).filter(f=>f.kind==='magicMoved');}
   if([17,81,85].includes(i)){
    render();const cell=$('enemy').children.find(x=>x.className==='field').children[0].children[0];
    let detail=null;if(i===81){cell.click();detail=$('detail-title').textContent;$('close-detail').click();}
    results.push({i,id:cell.dataset.publicCard||null,label:cell['aria-label'],detail,log:$('events').textContent});
   }
  }
  return {results,moveFrames};
 }`);
 await import(fixture.href);
 for(let i=0;nodes.start.disabled&&i<500;i++)await delay(10);
 assert.equal(nodes.start.disabled,false);
 const {results,moveFrames}=window.runStealFixture(record);
 assert.equal(results[0].id,null);assert.match(results[0].label,/비공개 카드/);
 for(const r of results.slice(1))assert.equal(r.id,'M01895');
 assert.equal(results[1].detail,'카르티나의창');
 assert.match(results[1].log,/나 핸드 → 상대 .*카르티나의창 마법 이동/);
 assert.equal(results.length,3);
 assert.equal(moveFrames.length,1);const f=moveFrames[0];assert.equal(f.cards[0].id,'M01895');
 assert.ok(f.board[1].field.some(u=>u?.id==='M01895'));
 console.log('91 actions with terrain bonuses and updated forced cast on action 92; stolen magic revealed, details, log, replay & hidden ordinary magic passed');
}finally{await unlink(fixture);}
