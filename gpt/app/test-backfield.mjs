// Focused terrain/enchant UI integration with actual engine/AI and deterministic test decks. NOT browser rendering.
import { readFile } from 'node:fs/promises';
import assert from 'node:assert/strict';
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
  showModal(){this.open=true;}
  close(){this.open=false;}
}
const ids=['setup','deck','opponent','difficulty','start','load-status','start-form','battle','status','players-info','enemy','mine','turn-actions','heroes','shadows','events','result','restart','error','detail','detail-title','detail-body','detail-actions','close-detail','enchant-picker','enchant-picker-title','enchant-picker-body','close-enchant-picker'];
const nodes=Object.fromEntries(ids.map(id=>[id,new El()]));
nodes.start.disabled=true;nodes.battle.hidden=true;nodes.error.hidden=true;nodes.result.hidden=true;
globalThis.document={getElementById:id=>nodes[id],createElement:tag=>new El(tag)};
globalThis.window={scrollTo(){}};
globalThis.confirm=()=>true;
let seed=20261226;
Object.defineProperty(globalThis,'crypto',{configurable:true,value:{getRandomValues(a){a[0]=++seed;return a;}}});
globalThis.fetch=async url=>({ok:true,json:async()=>{
  const data=JSON.parse(await readFile(url,'utf8'));
  if(String(url).endsWith('/decks.json'))for(const d of data){
    if(['2','8'].includes(String(d.no)))d.cards=[['L00007',12],['L00008',12],['L00011',12],['E00788',14]];
  }
  return data;
}});
const delay=ms=>new Promise(r=>setTimeout(r,ms));
const originalRandom=Math.random;Math.random=()=>.7;
await import('./app.js');

try{
  for(let i=0;nodes.start.disabled&&i<500;i++)await delay(10);
  assert.equal(nodes.start.disabled,false);
  const walk=(node,p)=>[...(p(node)?[node]:[]),...node.children.flatMap(c=>walk(c,p))];
  const query=(node,zone)=>walk(node,e=>e.dataset.zone===zone);
  const action=(node,t)=>walk(node,e=>e.dataset.action===t)[0];
  const tiles=(p)=>query(nodes[p],'back');
  const checkLands=async p=>{
    for(const tile of tiles(p)){
      const pic=walk(tile,e=>e.tagName==='IMG');
      assert.equal(pic.length,1);
      assert.match(pic[0].src,/\/assets\/cards\/L\d{5}\.webp$/);
      const bytes=await readFile(new URL(pic[0].src));
      assert.ok(bytes.length>12&&bytes.toString('ascii',0,4)==='RIFF'&&bytes.toString('ascii',8,12)==='WEBP');
      assert.ok(walk(tile,e=>e.dataset.soul==='불').length);
      assert.match(tile.textContent,/무 1/);
      tile.click();assert.equal(nodes.detail.open,true);
      assert.match(nodes['detail-body'].textContent,/생산 불 1 · 무 1/); // current production is also accessible in the inspector
      assert.doesNotMatch(nodes['detail-body'].textContent,/엔진 데이터|효과 정보|등록된 효과 정보 없음/);
      assert.equal(walk(nodes['detail-body'],e=>e.className==='detail-image').length,1);
      assert.ok(walk(nodes['detail-body'],e=>e.tagName==='IMG').length);
      nodes['close-detail'].click();
    }
  };
  nodes.deck.value='2';nodes.opponent.value='8';nodes.difficulty.value='easy';
  nodes['start-form'].listeners.submit({preventDefault(){}});
  let placed=0,seenOwn=false,seenHidden=false,seenOpen=false;
  const checkEnchants=()=>{
    for(const side of ['mine','enemy'])for(const trigger of walk(nodes[side],e=>e.className==='enchant-trigger')){
      assert.equal(walk(trigger,e=>e.tagName==='IMG').length,0);
      // Only the public counter lives in the field; inspect every card through the picker.
      trigger.click();assert.equal(nodes['enchant-picker'].open,true);
      const cards=query(nodes['enchant-picker-body'],'enchant');
      assert.equal(cards.length,Number(trigger.dataset.enchantCount));
      for(let j=0;j<cards.length;j++){
      if(!nodes['enchant-picker'].open)trigger.click();
      const tile=query(nodes['enchant-picker-body'],'enchant')[j];
      assert.equal(Number(tile.dataset.index),0); // fixture enchant is designated slot 1
      const hidden=tile.className.includes('enchant-hidden');
      const pics=walk(tile,e=>e.tagName==='IMG');
      if(hidden){
        seenHidden=true;assert.equal(pics.length,0);assert.doesNotMatch(tile.textContent,/지옥의풍경|E00788/);
        tile.click();assert.equal(nodes['detail-title'].textContent,'비공개 인챈트');
        assert.doesNotMatch(nodes['detail-body'].textContent,/지옥의풍경|E00788/);
        assert.equal(walk(nodes['detail-body'],e=>e.tagName==='IMG').length,0);
      }else{
        if(side==='mine')seenOwn=true;else seenOpen=true;
        assert.equal(pics.length,1);assert.match(pics[0].src,/E00788\.webp$/);
        tile.click();assert.equal(nodes['detail-title'].textContent,'지옥의풍경');assert.equal(walk(nodes['detail-body'],e=>e.tagName==='IMG').length,1); // slot is already shown in field
      }
      nodes['close-detail'].click();
      }
      nodes['close-enchant-picker'].click();
    }
  };
  for(let n=0;n<18;n++){
    for(let i=0;!action(nodes['turn-actions'],'ready')&&i<500;i++){await delay(5);assert.equal(nodes.error.hidden,true);if(!seenHidden)checkEnchants();}
    const ready=action(nodes['turn-actions'],'ready');assert.ok(ready,'no ready');
    checkEnchants();
    for(const card of query(nodes.mine,'hand').filter(e=>e.className.includes('can-act'))){
      card.click();
      const terrain=action(nodes['detail-actions'],'terrain');
      if(terrain&&placed<3){
        const before=tiles('mine').length;
        nodes['close-detail'].click();
        card.click(1);assert.equal(nodes.detail.open,false);card.click(2);
        // No delay/await before verifying the new DOM: action must redraw immediately.
        assert.equal(tiles('mine').length,before+1);
        assert.equal(tiles('mine').length,++placed);
        console.log('내 지형 더블 클릭 직후 이미지 카드 '+placed+'장');
        await checkLands('mine');
        break;
      }
      nodes['close-detail'].click();
    }
    for(const card of query(nodes.mine,'hand').filter(e=>e.className.includes('can-act'))){
      card.click();const a=action(nodes['detail-actions'],'enchant');
      if(a){
        const count=()=>walk(nodes.mine,e=>e.className==='enchant-trigger').reduce((n,e)=>n+Number(e.dataset.enchantCount),0);
        const before=count();
        nodes['close-detail'].click();card.click(1);assert.equal(nodes.detail.open,false);card.click(2);
        assert.equal(count(),before+1);
        console.log('인챈트 더블 클릭 직후 지정 필드 숫자 표시');
        break;
      }nodes['close-detail'].click();
    }
    checkEnchants();await checkLands('enemy');
    if(placed===3&&tiles('enemy').length>=3&&seenOwn&&seenHidden&&seenOpen)break;
    ready.click();
  }
  assert.equal(placed,3);assert.equal(tiles('mine').length,3);assert.ok(tiles('enemy').length>=3);
  assert.ok(seenOwn,'own enchant never seen');assert.ok(seenHidden,'hidden enemy enchant never seen');assert.ok(seenOpen,'opened enemy enchant never seen');
  console.log('지형 3장 즉시 갱신, 상대 지형 '+tiles('enemy').length+'장, 소울 표시·확대 카드 정보·인챈트 앞뒷면 통과');
}finally{Math.random=originalRandom;}
