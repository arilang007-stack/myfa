import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import {cardNoteLines} from './card_notes.js';
import {unitCoinFormulas} from './detail_metadata.js';
const source=fs.readFileSync(new URL('deck-editor.html',import.meta.url),'utf8').split('<script>')[1].split('</script>')[0];
const cards={
 U03335:{n:'샤른토의기사',t:'U',at:'금속',race:'휴먼',aff:'나이트',eq:['장비'],lv:6,dl:1,dp:10,st:'5 / 2 / 5',coin:'+3C1 / -C1 / +C1',cost:{a:{금속:3},t:6},up:3,sk:'분투공격'},
 U06501:{n:'이벤트유닛',t:'U',at:'물',lv:4,dl:4,dp:4,cost:{a:{물:2,숲:1},t:4},st:'3 / 2 / 3',sk:'일반공격'},
 M00001:{n:'마법',t:'M',at:'불',lv:2,dl:4,dp:5,tm:'공격',cost:{a:{불:2},t:2}},
 I00001:{n:'아이템',t:'I',at:'금속',lv:1,dl:4,dp:2,eq:['장비'],cost:{a:{금속:1},t:1}},
 E00001:{n:'인챈트',t:'E',at:'암흑',lv:2,dl:4,dp:5,tm:'공방',keep:'3',cost:{a:{암흑:2},t:2}},
 L00001:{n:'지형',t:'L',at:'숲',dl:4,dp:1,lp:1,ps:'숲1,무1'}
};
const notes={U03335:['분투공격\nAP 1이상 공격시 자신 AP가 상대 AP보다 낮으면 AP+2 추가공격데미지.','',''],U06501:['부가설명 '.repeat(500),'','']};
const nodes=new Map();
function node(id){
 if(!nodes.has(id))nodes.set(id,{id,style:{},value:'',textContent:'',selectedIndex:0,checked:false,hidden:false,open:false,scrollTop:0,innerHTML:'',listeners:{},addEventListener(k,f){this.listeners[k]=f},showModal(){this.open=true},close(){this.open=false;this.listeners.close?.()},getBoundingClientRect(){return {left:0,top:0,right:100,bottom:100}}});
 return nodes.get(id);
}
const cardWords={U03335:'검수 원문 <그대로> & 문자',U06501:null,M00001:'마법 원문',I00001:'아이템 원문',E00001:'인챈트 원문',L00001:'지형 원문'};
const api={cards,cardWords,effects:{},textMap:{M00001:'마법 효과 설명',I00001:'아이템 효과 설명',E00001:'인챈트 효과 설명'},src:{no:'test',rule:'무제한',name:'테스트',cards:[]},close(){},save(){return true},gradeOf:id=>['U03335','U06501'].includes(id)?'event':'common',skillNames:id=>({attack:cards[id].sk,defense:'일반방어'}),noteLines:c=>cardNoteLines(cards[c.id],notes[c.id]),coinFormulas:unitCoinFormulas,effectLabel:(t,v)=>v};
const context=vm.createContext({window:{frameElement:{workshop:api}},document:{getElementById:node,querySelector:()=>node('main'),querySelectorAll:()=>[]},innerWidth:1224,innerHeight:924,fetch:async()=>({ok:true,json:async()=>({U03335:[13,'장비'],U06501:[301,''],M00001:[101,''],I00001:[501,''],E00001:[602,''],L00001:[601,'']})}),setTimeout,clearTimeout});
const run=s=>vm.runInContext(s,context);
run(source);
await new Promise(r=>setImmediate(r));
run("peek(D.findIndex(c=>c.id==='U03335'))");
const h=node('zoom').innerHTML;
assert.match(h,/샤른토의기사/);assert.match(h,/금속 3 · 무소울 3/);assert.doesNotMatch(h,/유지비/);
assert.match(h,/이벤트/);assert.match(h,/에피소드 13/);assert.match(h,/분투공격[\s\S]*AP\+2[\s\S]*부가설명[\s\S]*카드 문구/);
assert.match(h,/검수 원문 &lt;그대로&gt; &amp; 문자/);
assert.match(h,/\+3C1/);assert.match(h,/−C1/);assert.match(h,/\+C1/);
assert.ok(h.indexOf('종족')<h.indexOf('소속')&&h.indexOf('소속')<h.indexOf('능력'));
assert.equal(node('zoom').open,true);node('detail-plus').onclick();assert.equal(node('detail-count').textContent,1);assert.equal(node('detail-plus').disabled,true);assert.equal(node('zoom').open,true);
node('detail-minus').onclick();assert.equal(node('detail-count').textContent,0);assert.equal(node('detail-minus').disabled,true);
run('total=50;detailQty()');assert.equal(node('detail-plus').disabled,true);
run('total=0;points=995;limit=true;detailQty()');assert.equal(node('detail-plus').disabled,true);
run('limit=false;detailQty()');assert.equal(node('detail-plus').disabled,false);
node('detail-close').onclick();assert.equal(node('zoom').open,false);
node('rar').value='이벤트';run('render()');assert.equal(node('count').textContent,'2종');node('rar').value='';
assert.match(node('filters').innerHTML,/<select id="ability"[^>]*><option value="">전체<\/option><option>장비<\/option><\/select>/);
assert.doesNotMatch(node('filters').innerHTML,/<option>분투공격<\/option>/);
assert.match(node('filters').innerHTML,/<option>에피소드 EX1<\/option>/);assert.match(node('filters').innerHTML,/<option>챕터 1<\/option>/);assert.match(node('filters').innerHTML,/<option>챕터 EX1<\/option>/);assert.match(node('filters').innerHTML,/<option>챕터 EX2<\/option>/);assert.match(node('filters').innerHTML,/<option>킹덤스 1<\/option>/);
node('ability').value='장비';run('render()');assert.equal(node('count').textContent,'2종');node('ability').value='';
node('ep').value='에피소드 EX1';run('render()');assert.equal(node('count').textContent,'1종');node('ep').value='';
node('search').value='분투공격';run('render()');assert.equal(node('count').textContent,'1종');node('search').value='';
for(const id of ['M00001','I00001','E00001','L00001','U06501']){
 run("peek(D.findIndex(c=>c.id==='"+id+"'))");
 assert.match(node('zoom').innerHTML,/카드 문구/);
 if(cardWords[id])assert.ok(node('zoom').innerHTML.includes(cardWords[id]));
 if(id==='U06501')assert.match(node('zoom').innerHTML,/원본 카드 문구 없음/);
 if(id==='L00001')assert.match(node('zoom').innerHTML,/LP 1/);
 if(id==='E00001')assert.match(node('zoom').innerHTML,/유지 턴/);
 if(id==='U06501'){assert.match(node('zoom').innerHTML,/물 2 · 숲 1 · 무소울 1/);assert.match(node('zoom').innerHTML,/부가설명 부가설명 부가설명/);}
 node('detail-close').onclick();
}
assert.match(fs.readFileSync(new URL('deck-editor.html',import.meta.url),'utf8'),/\.detail-notes\{[^}]*overflow:auto/);
assert.match(fs.readFileSync(new URL('deck-editor.html',import.meta.url),'utf8'),/#grid\{grid-template-columns:repeat\(3,minmax\(0,1fr\)\)/);
console.log('PASS: 6 card types/examples, grade filter, notes, coin, mixed soul, card cap/50/1000/unlimited, modal controls (mock DOM)');

