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
const ids=['board-panel','board-title','board-options','board-content','board-close','battle-tools','hero-panel','log-panel','media-dialog','overview','overview-close','spell-list','spell-log-open','map-large','setup','deck','opponent','difficulty','start','load-status','start-form','battle','status','players-info','enemy','mine','turn-actions','heroes','shadows','events','result','restart','error','detail','detail-title','detail-body','detail-actions','close-detail','card-zoom','card-zoom-title','card-zoom-body','close-card-zoom','enchant-picker','enchant-picker-title','enchant-picker-body','close-enchant-picker','shadow-picker','shadow-picker-title','shadow-picker-body','close-shadow-picker','combat-replay','skip-replay','replay-speed','replay-progress','replay-title','replay-info','replay-cards'];
const nodes=Object.fromEntries(ids.map(id=>[id,new El()]));
nodes['combat-replay'].hidden=true;nodes.start.disabled=true;nodes.battle.hidden=true;nodes.error.hidden=true;nodes.result.hidden=true;
globalThis.document={getElementById:id=>nodes[id],createElement:tag=>new El(tag),querySelectorAll:()=>[]};
globalThis.window={scrollTo(){}};
const wide={matches:false,addEventListener(k,f){this.change=f;}};
globalThis.matchMedia=q=>q.includes('prefers-reduced-motion')?{matches:false}:wide;
globalThis.confirm=()=>true;
let seed=20261226;
Object.defineProperty(globalThis,'crypto',{configurable:true,value:{getRandomValues(a){a[0]=++seed;return a;}}});
globalThis.fetch=async url=>({ok:true,json:async()=>JSON.parse(await readFile(url,'utf8'))});
const delay=ms=>new Promise(r=>setTimeout(r,ms));


const fixture=new URL('./.audit-'+process.pid+'.mjs',import.meta.url);
const source=await readFile(new URL('./app.js',import.meta.url),'utf8');
try{
 await writeFile(fixture,source+'\n'+`
import {hooks as testHooks} from '../../engine/game.js';
window.auditOverview=()=>{
 const start=S.log.length;
 S.log.push({e:'turn',turn:3},{e:'magicSet',p:1,id:'M00008'},{e:'magic',p:0,id:'M00008'},{e:'magic',p:1,id:'M03705'},...Array(200).fill({e:'phase'}),{e:'turn',turn:7},{e:'magic',p:1,id:'M03705'});
 const history=enemySpells();S.log.length=start;
 const mask=occupancy({hand:[null,{id:'secret'},null],back:[],field:[null,{}],ench:[[{id:'secret'}],[]]},1);
 return [history,mask];
};
window.auditInit=()=>{
  level='normal';myDeck=decks[0];enemyDeck=decks[1];
  S=newGame({cards:baseCards,effects:baseEffects,abilities,decks:[0,1].map(()=>Array(50).fill('L00007')),seed:4,options:{frontInsert:true}});
  S.attacker=0;S.phase='atk';
  const [P,Q]=S.players;
  const c=id=>({id,k:S.uid++});
  P.hand.fill(null);Q.hand.fill(null);
  P.hand[0]={...c('U00019'),hset:{ap:12},hkills:3,sealHand:true,costOv:{a:{},t:2},lvOv:2};
  P.hand[1]={...c('M03705'),tmOv:'공격'};
  P.hero=[{n:'워터소울',need:1,c:1,card:null}];
  const u=testHooks(S).summon(P,'U07287',0,{});
  u.lv=3;u.upd=2;P.soul={a:{},t:0};
  Q.hand[0]=c('M03705');Q.field[0]={kind:'M',owner:1,slot:0,card:c('M03705'),lv:3,acted:true};
  Q.ench[0].push({owner:1,card:c('E00788'),open:false,keep:2,up:0,ok:true});
  $('setup').hidden=true;$('battle').hidden=false;render();
  window.auditState=()=>[P.hero[0].c,P.soul.t,P.soul.a.물,u.shUse?.[0]];
  window.auditReveal=()=>{Q.ench[0][0].open=true;render()};
  window.auditReplay=()=>{
    P.back=[{...c('L00007'),prodOv:{a:{물:3},t:4}}];
    const board=recordedAct({t:'ready'},true)[0].board;
    P.back.length=0;P.hand[0].hkills=99;
    showReplayBoard(board);
  };
  window.auditDirect=()=>{
    Q.field.fill(null);Q.ench[0]=[];S.phase='def';S.attacker=0;
    const old=Q.life;
    const events=act(S,{t:'ready'},{captureReplay:true});
    const e=events.find(v=>v.e==='direct');
    showReplayBoard(e.board);
    return [old+e.life,Number([...$('enemy').children,...$('players-info').children].find(el=>el.dataset.summaryPlayer===1).children[1].children[0].children[1].textContent)];
  };
};

window.auditEnchantRack=()=>{
 const [P,Q]=S.players,c=id=>({id,k:S.uid++});
 P.ench[2]=[{owner:1,card:c('E00788'),open:false,keep:9,up:7,ok:false},{owner:0,card:c('E00788'),open:false,keep:3,up:0,ok:true}];
 render();
 const rack=()=>Array.from($('mine').children).find(el=>el.className==='field').children[2];
 const trigger=()=>rack().children.find(el=>el.className==='enchant-trigger');
 const cell=Array.from($('mine').children).find(el=>el.className==='field').children[2];
 const emptyLayout=[cell.dataset.enchantCount,cell.children[0]['aria-hidden'],trigger().textContent];
 testHooks(S).summon(P,'U00089',2,{});
 render();
 const occupied=Array.from($('mine').children).find(el=>el.className==='field').children[2];
 const occupiedLayout=[occupied.dataset.enchantCount,occupied.children[0].dataset.publicCard,trigger().textContent];
 testHooks(S).destroy(P,P.field[2],'effect');
 P.field[2]=null;render();
 window.auditEnchantReplay=()=>{
   S.phase='atk';S.attacker=0;
   const board=recordedAct({t:'ready'},true)[0].board;
   showReplayBoard(board);
   return [rack(),replaySource({field:0,slot:2,id:'E00788'}).origin===rack(),board[0].ench[2][0]];
 };
 const targets=[];
 for(const side of ['own','foe']){
   const id=Object.keys(S.cards).find(id=>S.cards[id].t==='E'&&(side==='foe'?S.cards[id].side==='foe':S.cards[id].side!=='foe'));
   if(!id)throw Error('enchant fixture missing');
   P.hand[0]=c(id);available=[{t:'enchant',h:0}];
   const dest=enchantDestination(S,0,P.hand[0]), t=dragTargets({p:0,zone:'hand',i:0})[0];
   const cell=Array.from($(dest.field?'enemy':'mine').children).find(el=>el.className==='field').children[dest.slot];
   targets.push(t?.element===cell&&t.ref.zone==='enchant');
 }
 trigger().click();
 return [$('enchant-picker-body').children.slice(),targets,emptyLayout,occupiedLayout];
};
window.auditProduction=()=>{
 const [P]=S.players,c=id=>({id,k:S.uid++});
 const lands=Object.entries(S.cards).filter(([id,d])=>d.t==='L');
 // Re-expand every rendered token and compare the actual production map.
 for(const [id,d] of lands){
   const pr=terrainProduction(S,c(id)),parts=productionParts(pr);
   if(!pr)continue;
   const a={};let t=0;
   for(const [key,n] of parts){
     if(key==='무')t=n;
     else if(key==='무지개')for(const k of terrainColors)a[k]=(a[k]||0)+n;
     else a[key]=(a[key]||0)+n;
   }
   if(t!==pr.t||Object.entries(pr.a||{}).some(([k,n])=>(a[k]||0)!==n)||Object.entries(a).some(([k,n])=>n!==(pr.a||{})[k]))throw Error('production '+id);
 }
 P.back=[c('L00092'),c('L00121'),c('L00129'),{...c('L00092'),prodOv:{a:{암흑:1,불:1,물:3,숲:1,금속:1,대지:1,빛:1},t:4}}];
 render();
 const row=()=>Array.from($('mine').children).find(x=>x.className==='back-row').children[1];
 const tiles=row().children.slice();
 const board=recordedAct({t:'ready'},true)[0].board;
 showReplayBoard(board);
 return [lands.length,tiles,row().children.slice()];
};
window.auditThreeShadows=()=>{
 const [P]=S.players;P.field.fill(null);const u=testHooks(S).summon(P,'U05296',0,{});
 P.soul={a:{암흑:1},t:1};S.phase='atk';S.attacker=0;render();
 return appActions(S).filter(a=>a.t==='shadow').map(a=>a.k);
};
window.auditDecks=()=>{
 const [P,Q]=S.players;
 const pool=process.argv.includes('--all')?new Set(Object.keys(baseCards)):new Set(decks.flatMap(d=>d.cards.map(([id])=>id)));
 P.soul={a:Object.fromEntries(['물','불','숲','대지','금속','빛','암흑'].map(at=>[at,99])),t:99};P.lp=99;
 P.hand.fill(null);P.field.fill(null);Q.field.fill(null);
 testHooks(S).summon(P,'U00089',0,{});
 let checks=0;
 for(const phase of ['atk','def']){
  S.phase=phase;S.attacker=phase==='atk'?0:1;
  for(const id of pool){
   P.hand[0]={id,k:S.uid++};
   const expected=appActions(S).filter(a=>a.h===0&&a.t!=='swap').map(a=>[a.t,a.slot]).sort();
   available=appActions(S);
   openDetail({p:0,zone:'hand',i:0});
   const buttons=Array.from($('detail-actions').children).map(b=>[b.dataset.action,b.dataset.slot]).sort();
   if(JSON.stringify(expected)!==JSON.stringify(buttons)||$('detail-title').textContent!==S.cards[id].n)throw Error(id+' '+phase);
   $('detail').close();checks++;
  }
 }
 return {decks:decks.length,unique:pool.size,checks};
};
`);
 await import(fixture.href);
 for(let i=0;nodes.start.disabled&&i<500;i++)await delay(10);
 assert.equal(nodes.start.disabled,false);
 const walk=(e,p)=>[...(p(e)?[e]:[]),...e.children.flatMap(c=>walk(c,p))];
 const first=(root,cls)=>walk(nodes[root],e=>e.className.split(' ').includes(cls))[0];
 const action=(root,t)=>walk(nodes[root],e=>e.dataset.action===t)[0];
 for(const mode of [false,true]){
  wide.matches=mode;window.auditInit();
  assert.equal(nodes.battle.dataset.layout,mode?'b':undefined);
  if(mode){
    assert.ok(nodes['board-options'].children.includes(nodes.restart));
    for(const key of ['log','hero','log']){
      first('status','open-'+key).click();
      assert.ok(nodes['board-panel'].open);
      assert.equal(nodes['board-content'].children.at(-1),nodes[key+'-panel']);
      nodes['board-close'].click();
      assert.ok(!nodes['board-panel'].open);
    }
  }
  const [history,mask]=window.auditOverview();
  assert.deepEqual(history,[{turn:7,id:'M03705'},{turn:3,id:'M03705'}]);
  assert.deepEqual(mask[0][1].map(x=>x[0]),[true,false,false]);
  assert.deepEqual(mask.map(([label])=>label),['핸드','필드']);
  assert.deepEqual(mask[1][1],[[true,false],[false,true]]);
  assert.ok(!JSON.stringify(mask).includes('secret'));
  assert.equal(walk(nodes.enemy,e=>e.tagName==='IMG').length,0);
  first('mine','shadow-trigger').click();
  assert.match(nodes['shadow-picker-body'].textContent,/소울 부족/);
  nodes['shadow-picker'].close();
  assert.equal(first('status','mini-map').children.length,2);
  assert.deepEqual(first('status','mini-map').children.map(side=>side.children.length),[2,2]);
  nodes['map-large'].id='map-large';
  first('status','mini-map').click();assert.equal(nodes.overview.open,true);
  assert.doesNotMatch(nodes['map-large'].textContent,/지형/);
  assert.match(nodes['map-large'].textContent,/핸드.*필드.*필드.*핸드/);
  assert.match(nodes['spell-list'].textContent,/없습니다/);nodes.overview.close();
  assert.match(nodes.mine.textContent,/Lv 3 · 유지비 2/);
  assert.equal(walk(first('mine','hand'),e=>e.className.includes('hand-cost-badge')).length,0);
  assert.ok(walk(first('mine','hand').children[0],e=>e.className==='live-souls').length);
  assert.match(first('mine','hand').children[1].textContent,/발동 공격/);
  first('mine','hand').children[1].click();
  assert.match(nodes['detail-body'].textContent,/발동 공격/);nodes.detail.close();
  action('heroes','hero').click();
  assert.deepEqual(window.auditState().slice(0,3),[0,1,1]);
  assert.equal(action('heroes','hero'),undefined);
  const shadow=first('mine','shadow-trigger');assert.ok(shadow);
  assert.equal(shadow.dataset.shadowReady,'1');shadow.click();
  assert.equal(nodes['shadow-picker'].open,true);
  const choices=nodes['shadow-picker-body'].children;
  assert.equal(choices.length,1);assert.equal(choices[0].disabled,false);
  assert.match(choices[0].textContent,/봉인부여/);choices[0].click();
  assert.equal(nodes['shadow-picker'].open,false);
  assert.deepEqual(window.auditState(),[0,0,1,1]);
  assert.match(nodes.events.textContent,/워터소울/);assert.match(nodes.events.textContent,/봉인부여/);
  first('enemy','enchant-trigger').click();assert.equal(nodes['enchant-picker'].open,true);first('enchant-picker-body','enchant-hidden').click();assert.equal(nodes['detail-title'].textContent,'비공개 인챈트');
  assert.doesNotMatch(nodes['detail-body'].textContent,/유지비/);nodes.detail.close();
  window.auditReveal();first('enemy','enchant-trigger').click();first('enchant-picker-body','enchant-card').click();assert.match(nodes['detail-body'].textContent,/유지비 0/);nodes.detail.close();
  const hand=first('mine','hand').children[0];
  assert.match(hand.textContent,/킬 3/);assert.match(hand.textContent,/기술 봉쇄/);
  hand.click();assert.match(nodes['detail-body'].textContent,/킬 3/);
  first('detail-body','detail-zoom-trigger').click();
  assert.match(nodes['card-zoom-body'].textContent,/킬 3/);
  assert.match(nodes['card-zoom-body'].textContent,/NCS/);nodes['close-card-zoom'].click();nodes.detail.close();
  window.auditReplay();
  assert.match(first('mine','hand').children[0].textContent,/킬 3/);
  assert.match(first('mine','land-list').textContent,/물 3.*무 4/);
  window.auditInit();
  const [expected,actual]=window.auditDirect();assert.equal(actual,expected);
 }
 window.auditInit();const [stack,targets,emptyLayout,occupiedLayout]=window.auditEnchantRack();
 assert.deepEqual(emptyLayout,['2',undefined,'2']);assert.deepEqual(occupiedLayout,['2','U00089','2']);
 assert.equal(walk(nodes.mine,e=>e.className.includes('enchant-card')).length,0);
 assert.deepEqual(targets,[true,true]);
 assert.equal(stack.length,2);assert.equal(stack[0].dataset.stack,1);assert.equal(stack[0].dataset.enchantTop,'1');assert.equal(stack[1].dataset.stack,0);
 assert.equal(stack[0].dataset.publicEnchant,'E00788');assert.match(stack[0].textContent,/3/);
 assert.equal(stack[1].dataset.publicEnchant,undefined);assert.equal(stack[1].dataset.enchantInactive,undefined);assert.equal(walk(stack[1],e=>e.tagName==='IMG').length,0);
 stack[0].click();assert.equal(nodes['detail-title'].textContent,'지옥의풍경');nodes.detail.close();
 const [rack,sourceMatched,hidden]=window.auditEnchantReplay();
 assert.equal(sourceMatched,true);assert.deepEqual(hidden,{owner:1,id:null});
 assert.equal(rack.dataset.enchantCount,'2');
 assert.equal(rack.children.find(e=>e.className==='enchant-trigger').textContent,'2');
 assert.equal(walk(rack,e=>e.dataset.publicEnchant!=null).length,0);
 console.log('인챈트 고정 슬롯·겹침 순서·양측 드래그 대상·공개 스냅샷 및 발동 위치 통과');
 window.auditInit();const [landCount,liveLands,replayLands]=window.auditProduction();
 for(const list of [liveLands,replayLands]){
  assert.equal(list[0].children[2].textContent,'무지개 1무 2');
  assert.equal(list[1].children[2].textContent,'무지개 1무 1');
  assert.equal(list[2].children[2].textContent,'무지개 1');
  assert.equal(list[3].children[2].textContent,'무지개 1물 2무 4');
 }
 console.log('지형 '+landCount+'종 생산 표시 및 무지개 변경/리플레이 통과');
 window.auditInit();const expected=window.auditThreeShadows();
 const trigger=first('mine','shadow-trigger');assert.equal(trigger.dataset.shadowCount,'3');
 trigger.click();const options=nodes['shadow-picker-body'].children;
 assert.equal(options.length,3);assert.deepEqual(options.filter(x=>!x.disabled).map(x=>Number(x.dataset.ability)),expected);
 assert.match(options[0].textContent,/능력분쇄/);
 assert.equal(options[2].disabled,true);nodes['close-shadow-picker'].click();
 window.auditInit();console.log(window.auditDecks());
}finally{await unlink(fixture);}
