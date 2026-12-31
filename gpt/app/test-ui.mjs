// Dependency-free UI wiring test. Uses a minimal DOM double, NOT a browser or a layout test.
import { readFile } from 'node:fs/promises';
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
  click(detail=0){if(this.disabled)return;this.listeners.click?.({detail,preventDefault(){}});}
  getBoundingClientRect(){return {left:this.dataset.player==='1'?180:20,top:this.className==='replay-actor'?220:100,width:80,height:115};}
  animate(frames,options){assert.match(frames[0].transform,/^translate(?:X)?\(/);assert.ok(options.duration>0);flightCount++;}
  showModal(){this.open=true;this.mode="modal";}
  show(){this.open=true;this.mode="inline";}
  close(){this.open=false;}
}
const ids=['setup','deck','opponent','difficulty','start','load-status','start-form','battle','status','players-info','enemy','mine','turn-actions','heroes','shadows','events','result','restart','error','detail','detail-title','detail-body','detail-actions','close-detail','card-zoom','card-zoom-title','card-zoom-body','close-card-zoom','combat-replay','skip-replay','replay-speed','replay-progress','replay-title','replay-info','replay-cards','replay-effects','archive-status','battle-archive-status','archive-token','archive-connect','archive-disconnect','archive-retry','archive-link'];
const nodes=Object.fromEntries(ids.map(id=>[id,new El()]));
nodes['combat-replay'].hidden=true;nodes.start.disabled=true;nodes.battle.hidden=true;nodes.error.hidden=true;nodes.result.hidden=true;
globalThis.document={getElementById:id=>nodes[id],createElement:tag=>new El(tag)};
globalThis.window={scrollTo(){}};
const wide={matches:false,addEventListener(k,f){this.change=f;}};
globalThis.matchMedia=q=>q.includes('prefers-reduced-motion')?{matches:false}:wide;
globalThis.confirm=()=>true;
let seed=20261226;
Object.defineProperty(globalThis,'crypto',{configurable:true,value:{getRandomValues(a){a[0]=++seed;return a;}}});
const replayStorage=new Map([['myfa.cardPresentation','original']]),uploaded=[];
Object.defineProperty(globalThis,'localStorage',{configurable:true,value:{
  get length(){return replayStorage.size;},key(i){return [...replayStorage.keys()][i];},
  getItem(k){return replayStorage.get(k)??null;},setItem(k,v){replayStorage.set(k,String(v));},removeItem(k){replayStorage.delete(k);}
}});
globalThis.fetch=async(url,options)=>{
  if(String(url).startsWith('https://api.github.com/repos/arilang007-stack/myfa/contents/gpt/replays/')){
    assert.equal(options.headers.Authorization,'Bearer github_pat_UI_TEST_ONLY');
    const data=JSON.parse(options.body);assert.equal(data.branch,'chatgpt-engine');
    uploaded.push(JSON.parse(Buffer.from(data.content,'base64').toString('utf8')));
    return {ok:true,status:201};
  }
  return {ok:true,json:async()=>JSON.parse(await readFile(url,'utf8'))};
};
const delay=ms=>new Promise(r=>setTimeout(r,ms));
const originalRandom=Math.random;Math.random=()=>.7;
const {valueOverlay,skillOverlay,battleEffect,handCostBadge,soulColumn,syncOpponentHand}=await import('./app.js');
// A replay may advance the hand count after the opponent has drawn. Both the
// heading and anonymous card backs must be updated, without exposing IDs.
{
  const title=new El(),row=new El();title.append(new El(),new El());
  syncOpponentHand(title,row,3,6);
  assert.equal(title.children[1].textContent,'3 / 6');
  assert.equal(row.children.filter(c=>c.className==='back').length,3);
  syncOpponentHand(title,row,6,6);
  assert.equal(title.children[1].textContent,'6 / 6');
  assert.equal(row.children.filter(c=>c.className==='back').length,6);
  assert.ok(row.children.every(c=>c.tagName==='DIV'&&!Object.keys(c.dataset).length));
}
assert.deepEqual(soulColumn({ncs:1,up:3}).children.map(e=>e.textContent),['N','','','']);
{
  const {liveSoulMarks}=await import('../../engine/game.js');
  const cards=JSON.parse(await readFile(new URL('../../engine/data/cards.json',import.meta.url),'utf8'));
  const S={cards};
  let reduced=0,fields=0;
  for(const [id,d] of Object.entries(cards)){
    const {t=0,a={}}=d.cost||{};
    assert.equal(liveSoulMarks(S,{id}),null,id);
    function check(m,total,attrs){
      assert.equal(m.total,total,id);
      const colors=Object.entries(attrs).filter(([,n])=>n>0);
      assert.deepEqual(m.colors,colors,id);
      const colored=colors.reduce((sum,[,n])=>sum+n,0);
      assert.equal(m.ncs+m.up,Math.max(0,total-colored),id);
      assert.ok(m.cover>=t,id);
      const col=soulColumn(m);
      assert.equal(col.dataset.total,String(total),id);
      const keys=col.children.filter(e=>e.dataset.soul).map(e=>e.dataset.soul);
      const compact=Math.max(total,colored)>10;
      assert.deepEqual(keys,[...colors,['NCS',m.ncs],['무',m.up]].flatMap(([k,n])=>Array(compact&&n?1:n).fill(k)),id);
    }
    check(liveSoulMarks(S,{id,costAdd:1}),t+1,a);
    if(t>0){
      const next={...a};
      if(Object.values(a).reduce((s,n)=>s+n,0)>=t)next[Object.keys(a).find(k=>a[k]>0)]--;
      check(liveSoulMarks(S,{id,costOv:{t:t-1,a:next}}),t-1,next);
      reduced++;
    }
    if(d.t==='U'){
      const u={kind:'U',card:{id},lv:t+1,soulOv:{a:{물:1},t:t+1}};
      check(liveSoulMarks(S,u.card,u),t+1,{물:1});
      fields++;
    }
  }
  console.log('Soul overlay cards',Object.keys(cards).length,'reductions',reduced,'field units',fields);
}

const skills=skillOverlay({skills:{attack:'디바이드어택',defense:'기선제압'}});
assert.deepEqual(skills.children.map(e=>[e.dataset.skill,e.textContent,e['aria-label']]),[['attack','공디바이드어택','공격 기술: 디바이드어택'],['defense','방기선제압','방어 기술: 기선제압']]);
assert.equal(skillOverlay({skills:null}),null);
const changed=skillOverlay({skills:{attack:'환상제어',defense:'일반방어'}},{attack:'고대의힘',defense:'일반방어'});
assert.deepEqual(changed.children.map(e=>e['aria-label']),['공격 기술: 환상제어']);
assert.equal(skillOverlay({skills:{attack:'일반공격',defense:'일반방어'}},{attack:'일반공격',defense:'일반방어'}),null);
assert.equal(skillOverlay({skills:{attack:'봉쇄',defense:'봉쇄'},statuses:[{name:'망각'}]}),null);
const hitFx=battleEffect({cards:[{},{}],fx:{type:'hit',source:1,target:0,damage:3,stat:'HP',counter:true}});
assert.equal(hitFx.dataset.source,1);assert.equal(hitFx.dataset.target,0);
assert.equal(hitFx.children[2].textContent,'HP −3');
assert.equal(battleEffect({cards:[]}),null);
const ncsBadge=handCostBadge({total:3,colors:[],ncs:true});
assert.equal(ncsBadge.textContent,'NCS · 총 3');
assert.match(ncsBadge['aria-label'],/속성 요구 없음/);
assert.equal(handCostBadge(null),null);
const sample=valueOverlay({stats:[{key:'ap',value:0,tone:'down'},{key:'dp',value:-1,tone:'down'},{key:'hp',value:2,tone:'down'}]});
assert.deepEqual(sample.children.map(e=>e.textContent),['0','-1','2']);
assert.deepEqual(sample.children.map(e=>e.children[1].dataset.digits),['1','1','1']);
assert.equal(sample.children[1].children[0].dataset.sign,'minus');
assert.match(sample.children[1]['aria-label'],/^DP -1/);
try {
  for(let i=0;nodes.start.disabled&&i<500;i++)await delay(10);
  assert.equal(nodes.start.disabled,false);
  assert.equal(nodes.deck.children.length,53);
  assert.equal(nodes.opponent.children.length,53);
  assert.equal(nodes.deck.children.filter(e=>e.textContent.includes('[노말]')).length,23);
  assert.equal(nodes.deck.children.filter(e=>e.textContent.includes('[천포]')).length,30);
  nodes['archive-token'].value='github_pat_UI_TEST_ONLY';nodes['archive-connect'].click();
  assert.equal(nodes['archive-token'].value,'');

  const walk=(node,p)=>[...(p(node)?[node]:[]),...node.children.flatMap(c=>walk(c,p))];
  const action=(el,t)=>walk(el,e=>e.dataset.action===t)[0];
  const quickCounts={summon:0,magic:0};let hiddenSeen=0;let replayChecks=0,coinSeen=0;const coinPhases=new Set();let notesSeen=0;let deathChecked=false,lastReplayFrame=null,lastReplayBoard=null;const zoomModes=new Set();let fieldZoomChecked=false;
  const roleSeen=new Set(),modeSeen=new Set();let resizeChecked=false;
  const matches=[['2','8','easy'],['8','38','normal'],['38','2','hard'],['11','16','normal'],['1001','16','normal']];
  for(const [idx,[d,o,level]] of matches.entries()){
    wide.matches=idx===1;
    nodes.deck.value=d;nodes.opponent.value=o;nodes.difficulty.value=level;nodes['start-form'].listeners.submit({preventDefault(){}});
    let clicks=0,ready=0,details=0,ability=0,waits=0,sizeChecked=false;
    while(nodes.result.hidden&&nodes.error.hidden&&clicks<800){
      if(!nodes['combat-replay'].hidden){
        assert.equal(nodes['combat-replay'].open,undefined,'no modal replay');assert.equal(nodes.battle.dataset.replaying,'1');assert.equal(nodes.mine.inert,'');
        assert.equal(walk(nodes.mine,e=>e.dataset.zone==='hand').length,6);
        assert.equal(walk(nodes.enemy,e=>e.dataset.zone==='hand').length,0);
        assert.ok(nodes['replay-title'].textContent);assert.match(nodes['replay-progress'].textContent,/\d+ \/ \d+/);
        assert.ok(!['phase-battleEnd','phase-soulCost','draw','upkeep','end'].includes(nodes['combat-replay'].dataset.kind),'post-combat popup');
        const frame=nodes['replay-progress'].textContent;
        const kind=nodes['combat-replay'].dataset.kind;
        const fx=nodes['replay-effects'].children[0];
        if(['phase-battle','hit','direct','magic','enchant','destroy'].includes(kind)){
          assert.ok(fx,'missing visual effect for '+kind);
          assert.equal(fx.dataset.type,({'phase-battle':'start',magic:'cast'})[kind]||kind);
        }else assert.equal(fx,undefined,'stale effect');
        const board=[nodes.mine,nodes.enemy].map(panel=>{
          const row=panel.children.find(e=>e.className==='field');
          const field=row.children.map(c=>c.children[0]);
          const occupied=field.filter(c=>!c.className.includes('empty'));
          assert.ok(!field.slice(occupied.length).some(c=>!c.className.includes('empty')),'replay field must stay compact');
          const grave=panel.children.find(e=>e.className==='back-row').children[0].children[1].textContent;
          return {keys:occupied.map(c=>c.dataset.publicKey).filter(k=>k!=null),grave:parseInt(grave,10)};
        });
        if(frame!==lastReplayFrame){
          if(nodes['combat-replay'].dataset.kind==='destroy'&&lastReplayBoard&&!deathChecked){
            const p=Number(nodes['replay-cards'].children[0].dataset.player);
            if(board[p].grave>lastReplayBoard[p].grave&&lastReplayBoard[p].keys.some(k=>!board[p].keys.includes(k)))deathChecked=true;
          }
          lastReplayFrame=frame;lastReplayBoard=board;
        }
        // Observe the real ordered engine event presentation until the first coin frame.
        if(nodes['replay-title'].textContent==='코인 판정'){
          const coinPhase=nodes['combat-replay'].dataset.coinPhase;
          if(coinPhase)coinPhases.add(coinPhase);
          if(coinPhase==='result')assert.ok(coinPhases.has('toss'),'coin result must follow toss');
          if(coinPhase==='toss')assert.ok(coinPhases.has('arrival'),'new coins must wait for arrival');
          assert.equal(nodes['replay-cards'].children.length,2);
          for(const actor of nodes['replay-cards'].children){
            assert.equal(actor.className,'replay-actor');const card=actor.children[0];
            assert.equal(walk(card,e=>e.className==='replay-art').length,1);
            assert.match(card.textContent,/AP .*DP .*HP /);
          }
          for(const coin of walk(nodes['replay-cards'],e=>e.className.startsWith('coin ')&&e.dataset.result)){assert.equal(walk(coin,e=>e.className.includes('coin-result')).length,1);}
          if(!coinSeen){nodes['replay-speed'].click();assert.equal(nodes['replay-speed'].textContent,'속도 2×');nodes['replay-speed'].click();assert.equal(nodes['replay-speed'].textContent,'속도 1×');}
          coinSeen++;
        }
        if(coinSeen&&deathChecked&&coinPhases.has('result')){
          nodes['skip-replay'].click();await delay(10);
          if(coinSeen&&nodes['combat-replay'].hidden){
            const toggle=walk(nodes.status,e=>e.dataset.control==='replay')[0];
            if(toggle?.textContent==='전투 연출 켜짐')toggle.click();
          }
        }
        replayChecks++;await delay(10);continue;
      }
      lastReplayFrame=null;lastReplayBoard=null;
      if(!action(nodes['turn-actions'],'ready')){await delay(10);assert.ok(++waits<20000,'AI did not return');continue;}
      const role=walk(nodes.status,e=>e.className.startsWith('turn-role '))[0];
      assert.ok(['내 공격턴','내 방어턴'].includes(role.textContent));roleSeen.add(role.textContent);
      const rail=nodes['players-info'];
      assert.equal(rail.hidden,!wide.matches);
      const scopes=wide.matches?rail.children:[nodes.enemy,nodes.mine];
      assert.equal(scopes.length,2);
      const [enemySummary,mineSummary]=scopes;
      assert.equal(walk(enemySummary,e=>e.dataset.summaryPlayer===1).length,1);
      assert.equal(walk(mineSummary,e=>e.dataset.summaryPlayer===0).length,1);
      for(const scope of scopes)for(const key of ['life','lp','soul','deck']){
        const metric=walk(scope,e=>e.dataset.stat===key)[0];assert.ok(metric);assert.ok(Number.isFinite(Number(metric.children[1].textContent)));
      }
      if(wide.matches)assert.equal(walk(nodes.mine,e=>e.dataset.stat==='life').length+walk(nodes.enemy,e=>e.dataset.stat==='life').length,0);
      const mr=walk(mineSummary,e=>e.className.startsWith('side-role '))[0];
      const er=walk(enemySummary,e=>e.className.startsWith('side-role '))[0];
      assert.equal('내 '+mr.textContent,role.textContent);assert.notEqual(mr.textContent,er.textContent);
      assert.equal(nodes.battle.dataset.cardSize,'large');
      if(!sizeChecked){
        const toggle=walk(nodes.status,e=>e.dataset.control==='card-size')[0];
        assert.ok(toggle);assert.equal(toggle.textContent,'카드 작게');
        const before=nodes.mine.children.slice();
        toggle.click();assert.equal(nodes.battle.dataset.cardSize,'compact');assert.equal(toggle.textContent,'카드 크게');
        toggle.click();assert.equal(nodes.battle.dataset.cardSize,'large');assert.equal(toggle.textContent,'카드 작게');
        assert.deepEqual(nodes.mine.children,before,'size toggle must not change game state or cards');
        sizeChecked=true;
      }
      assert.equal(walk(nodes.status,e=>e.className==='board-toggle').length,0);
      assert.equal(nodes.battle.dataset.both,undefined);
      for(const panel of [nodes.mine,nodes.enemy]){
        const sideName=panel===nodes.mine?'내':'상대';
        assert.ok(walk(panel,e=>e.className==='row-heading'&&e.textContent.includes(sideName+' 전투 필드')).length);
        assert.ok(walk(panel,e=>e.className==='row-heading'&&e.textContent.includes(sideName+' 지형 · 백필드')).length);
        const field=walk(panel,e=>e.className==='field')[0],back=walk(panel,e=>e.className==='back-row')[0];
        const order=panel.children.map(e=>e.className).filter(c=>['field','back-row','hand','opponent-hand-row'].includes(c));
        assert.deepEqual(order,panel===nodes.mine?['field','back-row','hand']:['opponent-hand-row','back-row','field'],'mirrored battle layout');
        assert.equal(back.children[0].className,'grave-zone');
        assert.equal(back.children[1].className,'land-list');
        assert.equal(back.children[0].dataset.dropZone,panel===nodes.mine?'grave':undefined);
        const occupancy=field.children.map(c=>!c.children[0].className.includes('empty'));
        assert.ok(!occupancy.slice(occupancy.filter(Boolean).length).some(Boolean),'gap in rendered field');
      }
      for(const back of walk(nodes.enemy,e=>e.className.includes('field-hidden'))){
        hiddenSeen++;assert.match(back.textContent,/뒷면/);assert.match(back['aria-label'],/비공개 카드/);
        assert.equal(walk(back,e=>e.tagName==='IMG').length,0);
        assert.ok(!back.className.includes('empty'));
      }
      assert.equal(walk(nodes.enemy,e=>e.className==='hand').length,1);
      const ownHand=walk(nodes.mine,e=>e.className==='hand')[0];
      assert.equal(ownHand.children.length,6);
      for(const [j,card] of ownHand.children.entries()){
        assert.equal(card.dataset.dropZone,'hand');assert.equal(card.dataset.dropIndex,j);assert.equal(card.dataset.dropPlayer,0);
      }
      const hiddenHand=walk(nodes.enemy,e=>e.className==='hand')[0];
      assert.ok(hiddenHand.children.every(e=>e.dataset.dropZone===undefined));
      assert.equal(walk(hiddenHand,e=>e.tagName==='IMG'||e.tagName==='BUTTON').length,0,'opponent hand leaked');
      let found,foundCard;
      const hand=walk(nodes.mine,e=>e.className==='hand')[0];
      for(const card of hand.children.filter(e=>!e.className.includes('empty'))){
        assert.equal(walk(card,e=>e.className==='name'||e.tagName==='SMALL').length,0,'hand printed name or cost duplicated');
        assert.equal(walk(card,e=>e.className==='art').length,1);
        assert.equal(walk(card,e=>e.className.includes('hand-cost-badge')).length,0);
        if(card.className.includes('can-act'))assert.match(card['aria-label'],/사용 가능/);
        assert.match(card['aria-label'],/카드 정보/);
      }
      for(const side of [nodes.mine,nodes.enemy]){
        for(const card of walk(side,e=>e.dataset.zone==='field'&&e.dataset.cardType==='U')){
          const numbers=walk(card,e=>e.className.startsWith('unit-value '));
          assert.deepEqual(numbers.map(e=>e.dataset.stat),['ap','dp','hp']);
          const panel=walk(card,e=>e.className==='unit-values');
          assert.equal(panel.length,1);
          assert.equal(Number(panel[0].dataset.digits),Math.max(...numbers.map(e=>e.textContent.length)));
          const kill=walk(card,e=>e.className==='unit-kill-marker');
          assert.equal(kill.length,1);assert.match(kill[0].textContent,/^킬 \d+$/);
          assert.equal(walk(card,e=>e.className==='unit-badges').flatMap(e=>walk(e,v=>v.className==='unit-kill-marker')).length,0);
          for(const cell of numbers){
            assert.deepEqual(cell.children.map(e=>e.className),['unit-symbol','unit-number']);
            assert.match(cell.children[0].textContent,/^[▲▼★-]?$/);
            assert.match(cell.children[1].textContent,/^-?\d+$/);
          }
          if(!fieldZoomChecked){
            card.click();assert.equal(nodes.detail.open,true);
            const trigger=walk(nodes['detail-body'],e=>e.className==='detail-zoom-trigger')[0];assert.ok(trigger);
            trigger.click();assert.equal(nodes['card-zoom'].open,true);
            assert.equal(walk(nodes['card-zoom-body'],e=>e.className==='zoom-image').length,1);
            assert.match(walk(nodes['card-zoom-body'],e=>e.className==='zoom-image')[0].src,/assets\/cards\/[^/]+\.webp$/);
            assert.equal(walk(nodes['card-zoom-body'],e=>e.className.startsWith('unit-value ')||e.className==='unit-kill-marker'||e.className==='live-souls').length,0);
            assert.deepEqual(walk(trigger,e=>e.className.startsWith('unit-value ')).map(e=>e.textContent),numbers.map(e=>e.textContent));
            nodes['card-zoom'].listeners.cancel({preventDefault(){}});assert.equal(nodes['card-zoom'].open,false);
            nodes['close-detail'].click();fieldZoomChecked=true;
          }
          assert.equal(walk(card,e=>e.className==='stats').length,0);
          for(const e of numbers)assert.match(e.textContent,/^[▲▼★]?-?\d+$/);
        }
        for(const card of walk(side,e=>e.dataset.zone==='field'&&!e.className.includes('empty'))){
          assert.equal(walk(card,e=>e.className==='name'||e.tagName==='SMALL'&&e.className!=='stats').length,0,'field printed name or cost duplicated');
        }
      }
      const candidates=hand.children.filter(e=>e.className.includes('can-act')).sort((a,b)=>Number(a.dataset.cardType!=='L')-Number(b.dataset.cardType!=='L'));
      for(const c of candidates){
        c.click();assert.equal(nodes.detail.open,true);details++;
        assert.doesNotMatch(nodes['detail-body'].textContent,/엔진 데이터|효과 정보 · 엔진|등록된 효과 정보 없음/);
        assert.equal(walk(nodes['detail-body'],e=>e.className==='detail-image').length,1);
        assert.equal(walk(nodes['detail-actions'],e=>e.dataset.action==='swap'&&e.dataset.hand!=null).length,0,'hand swap button in inspector');
        for(const box of walk(nodes['detail-body'],e=>e.className==='detail-text')) {
          assert.ok(box.children.every(e=>e.className.startsWith('detail-note')||['detail-effect','detail-skill-info','detail-state-info'].includes(e.className)||e.tagName==='BUTTON'),'duplicate detail metadata');
          if(box.children.some(e=>e.className==='detail-note-heading'))notesSeen++;
        }
        assert.equal(nodes.detail.mode,wide.matches?'inline':'modal');modeSeen.add(nodes.detail.mode);
        if(!zoomModes.has(nodes.detail.mode)){
          const trigger=walk(nodes['detail-body'],e=>e.className==='detail-zoom-trigger')[0];assert.ok(trigger);
          const image=walk(trigger,e=>e.className==='detail-image')[0];trigger.click();
          assert.equal(nodes['card-zoom'].open,true);assert.equal(nodes['card-zoom'].mode,'modal');
          assert.equal(nodes['card-zoom-title'].textContent,nodes['detail-title'].textContent);
          assert.match(walk(nodes['card-zoom-body'],e=>e.className==='zoom-image')[0].src,/assets\/cards\/[^/]+\.webp$/);
          assert.equal(walk(nodes['card-zoom-body'],e=>e.className.includes('hand-cost-badge')||e.className==='live-souls'||e.className==='unit-changes').length,0);
          assert.equal(walk(nodes['card-zoom-body'],e=>e.className==='zoom-image')[0].src,image.src); // unmodified mock art
          assert.equal(nodes.detail.open,true);
          nodes['close-card-zoom'].click();assert.equal(nodes['card-zoom'].open,false);assert.equal(nodes.detail.open,true);
          zoomModes.add(nodes.detail.mode);
        }
        if(wide.matches&&!resizeChecked){wide.matches=false;wide.change();assert.equal(nodes.detail.mode,'modal');wide.matches=true;wide.change();assert.equal(nodes.detail.mode,'inline');resizeChecked=true;}
        const placements=walk(nodes['detail-actions'],e=>['summon','magic'].includes(e.dataset.action));
        assert.ok(placements.length<=1,'multiple placement buttons for one card');
        if(placements.length){
          assert.equal(placements[0].textContent,'올리기');
          assert.equal(placements[0].dataset.slot,0,'placement not at first slot');
        }
        for(const t of ['terrain','summon','magic','item','enchant'])if(action(nodes['detail-actions'],t)){found=action(nodes['detail-actions'],t);break;}
        if(found){foundCard=c;break;}
        nodes['close-detail'].click();
      }
      if(found){
        const t=found.dataset.action;
        if(t==='summon'||t==='magic'){
          nodes['close-detail'].click();foundCard.click(1);assert.equal(nodes.detail.open,false);foundCard.click(2);quickCounts[t]++;
        }else found.click();
      }
      else if(ability<3&&(action(nodes.heroes,'hero')||action(nodes.shadows,'shadow'))){(action(nodes.heroes,'hero')||action(nodes.shadows,'shadow')).click();ability++;}
      else {action(nodes['turn-actions'],'ready').click();ready++;ability=0;}
      clicks++;
    }
    assert.equal(nodes.error.hidden,true,'UI error');assert.equal(nodes.result.hidden,false,'match did not end');assert.ok(details>0);
    assert.equal(nodes.detail.open,false);assert.equal(nodes['combat-replay'].hidden,true);assert.equal(nodes.mine.inert,undefined);assert.equal(nodes['replay-effects'].children.length,0);
    const exit=action(nodes['turn-actions'],'exit');
    assert.ok(exit,'completed match must show an active exit button');
    assert.equal(exit.textContent,'대전 종료');assert.ok(!exit.disabled);
    assert.equal(nodes.result.children.at(-1).textContent,'대기 화면으로');
    const exitButton=[exit,nodes.result.children.at(-1),nodes.restart][idx%3];
    exitButton.click();assert.equal(nodes.setup.hidden,false);assert.equal(nodes.battle.hidden,true);
    for(let i=0;uploaded.length<=idx&&i<100;i++)await delay(5);
    assert.equal(uploaded.length,idx+1,'completed match uploaded automatically');
    const saved=uploaded[idx];assert.equal(saved.status,'complete');assert.equal(saved.final.phase,'over');
    assert.deepEqual(saved.deckNumbers.map(String),[d,o]);assert.ok(saved.actions.length>0);
    assert.ok(!JSON.stringify([...replayStorage]).includes('github_pat_UI_TEST_ONLY'));
    assert.ok(!JSON.stringify(saved).includes('github_pat_UI_TEST_ONLY'));

    console.log(JSON.stringify({match:idx+1,deck:d,opponent:o,level,clicks,ready,details,result:nodes.result.children.map(x=>x.textContent).join(' | ')}));
    assert.equal(nodes['archive-token'].value,'');
  }
  assert.ok(quickCounts.summon>0&&quickCounts.magic>0);console.log("카드 크기 전환·더블 클릭 배치 통과:",quickCounts,"상대 뒷면 표시 확인",hiddenSeen);assert.ok(hiddenSeen>0);assert.ok(coinSeen>0,'no coin replay observed');assert.deepEqual([...coinPhases],['arrival','toss','result'],'coin presentation sequence');assert.ok(flightCount>0,'no field-to-clash animation');assert.ok(deathChecked,'no immediate death/grave update observed');console.log('전투 연출 코인 카드·수치 및 건너뛰기 통과',coinSeen,replayChecks,'카드 이동',flightCount);
  assert.ok(notesSeen>0,'no supplementary notes inspected');console.log('부가설명 확인',notesSeen,'핸드 교환 버튼 숨김');
  assert.equal(zoomModes.size,2);assert.ok(fieldZoomChecked);assert.equal(roleSeen.size,2);assert.equal(modeSeen.size,2);assert.ok(resizeChecked);console.log('공격·방어 표시와 넓은/좁은 카드 정보 전환 통과');
}finally{Math.random=originalRandom;}


