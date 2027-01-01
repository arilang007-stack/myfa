import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import { statusIconOf } from './status_icons.js';

const read=name=>fs.readFileSync(new URL(name,import.meta.url),'utf8');
const app=read('./app.js'),css=read('./style.css'),effects=JSON.parse(read('./card_effect_text.json'));
class El{
 constructor(tag,cls,text){this.tag=tag;this.cls=cls;this.textContent=text==null?'':String(text);this.children=[];this.dataset={};this.style={values:{},setProperty(k,v){this.values[k]=v}}}
 append(...nodes){this.children.push(...nodes)}
 replaceChildren(...nodes){this.children=[...nodes]}
 setAttribute(k,v){this[k]=v}
}
const cards={U00001:{n:'시험 유닛',t:'U',at:'불',lv:4,cost:{t:4,a:{불:2}},st:'2 / 1 / 5',coin:'+C1 / 0 / 0',sk:'일반공격'},M00001:{n:'시험 마법',t:'M',at:'물',lv:2,cost:{t:2,a:{물:2}}},L00001:{n:'시험 지형',t:'L',at:'무',lv:0,cost:{t:0,a:{}}}};
const ctx={statusIconOf,S:{cards},mk:(...a)=>new El(...a),put:(p,...n)=>p.append(...n),name:id=>cards[id]?.n,img:(id,cls)=>{const e=new El('img',cls);e.id=id;return e;},publicSkillNames:()=>({attack:'일반공격',defense:'일반방어'}),terrainProduction:()=>({t:1}),productionText:()=> '무 1',attachSouls:(face,art,id,marks)=>{face.marks=marks},cardEffectText:{M00001:'대상 효과 문구'}};
vm.createContext(ctx);
vm.runInContext(app.slice(app.indexOf('const cardTypes='),app.indexOf('// Only show an extra cost label')),ctx);
const find=(el,cls)=>el.cls===cls?el:el.children.map(c=>find(c,cls)).find(Boolean);
const plain=ctx.simpleFace({id:'U00001'},null,null);
assert.equal(find(plain,'frame-name').textContent,'시험 유닛');
assert.equal(find(plain,'frame-kill'),undefined);
assert.equal(find(ctx.simpleFace({id:'U00001'},{kills:0},null),'frame-kill'),undefined);
assert.deepEqual(find(plain,'frame-coins').children.map(r=>r.children.map(c=>c.textContent)),[['공','+','C1'],['방','',''],['체','','']]);
const live=ctx.simpleFace({id:'U00001'},{stats:[{key:'ap',value:7,tone:'up'},{key:'dp',value:0,tone:'down'},{key:'hp',value:3,tone:'down'}],skills:{attack:'변경 공격',defense:'변경 방어'},statuses:[{name:'상태',left:1}],kills:1,changes:['AP -C2','HP +2C2']},{total:3,colors:[['물',1]],ncs:2});
assert.equal(live.marks.total,3);
assert.equal(find(live,'frame-skill').textContent,'변경 공격 / 변경 방어');
assert.equal(find(find(live,'frame-stats').children[0],'frame-stat-number').textContent,'7');
assert.equal(find(live,'frame-stats').children[0].dataset.tone,'up');
assert.equal(find(live,'frame-state').dataset.last,'true');
assert.equal(find(live,'frame-kill').textContent,'K1');
const marked=ctx.simpleFace({id:'U00001'},{stats:[{key:'ap',value:12,symbol:'▲',tone:'up'},{key:'dp',value:1,symbol:'',tone:'same'},{key:'hp',value:-3,symbol:'',tone:'down'}],kills:4},null);
const stat=find(marked,'frame-stats');
assert.equal(stat.dataset.marked,'true');
assert.deepEqual(stat.children.map(r=>r.children.map(c=>c.textContent)),[['▲','12'],['','1'],['−','3']]);
assert.equal(stat.children[0]['aria-label'],'AP ▲12');
assert.equal(find(marked,'frame-kill').textContent,'K4');
assert.ok(parseFloat(stat.style.values['--stat-fit'])<8.8);

// Icon selection is presentation only; the exact engine name/turn remain on the tile.
const iconFace=ctx.simpleFace({id:'U00001'},{statuses:[{name:'하급중독',left:1},{name:'상급빙결',left:2},{name:'켄드제압',left:3},{name:'만취',left:4},{name:'레벨링',left:5}]},null);
const marks=find(iconFace,'frame-states').children;
assert.deepEqual(marks.map(m=>find(m,'status-art')?.dataset.atlas??null),['100','100','102','100','100']);
assert.equal(find(marks[0],'status-art').dataset.row,'0');
assert.equal(find(marks[1],'status-art').dataset.col,'4');
assert.equal(marks[0]['aria-label'],'하급중독 · 남은 1턴');
assert.equal(marks[2]['aria-label'],'켄드제압 · 남은 3턴');
const grouped=ctx.simpleFace({id:'U00001'},{statuses:[{name:'행동불능',left:1},{name:'클랜',left:2},{name:'훈련',left:3}]},null);
assert.deepEqual(find(grouped,'frame-states').children.map(m=>find(m,'status-art')?.dataset.atlas),[undefined,'100','100']);
const over=ctx.simpleFace({id:'U00001'},{statuses:Array.from({length:6},(_,i)=>({name:'하급중독',left:i===5?1:3}))},null);
assert.equal(find(over,'frame-states').children[4].textContent,'+2');
assert.equal(find(over,'frame-states').children[4].dataset.stateIndex,'-1');
assert.equal(find(over,'frame-states').children[4].dataset.last,'true');
assert.match(css,/098_120x2000\.webp/);assert.match(css,/100_120x2420\.webp/);assert.match(css,/102_120x2000\.webp/);

assert.deepEqual(find(live,'frame-coins').children.map(r=>r.children.map(c=>c.textContent)),[['공','−','C2'],['방','',''],['체','+','2C2']]);
for(let n=1;n<=6;n++){
 const face=ctx.simpleFace({id:'U00001'},{statuses:Array.from({length:n},(_,i)=>({name:'상태'+i,left:i+1}))},null);
 const rack=find(face,'frame-states');assert.equal(rack.dataset.count,String(Math.min(5,n)));assert.equal(rack.children.length,Math.min(5,n));
}
const spell=ctx.simpleFace({id:'M00001'},null,{total:1,colors:[]});
assert.equal(find(spell,'frame-effect').textContent,'대상 효과 문구');
assert.equal(spell.marks.total,1);
assert.equal(find(spell,'frame-stats'),undefined);
assert.match(find(ctx.simpleFace({id:'L00001'},null,null),'frame-terrain').textContent,/생산 무 1/);
assert.ok(Object.keys(effects).length>5000);
// Every DB effect stays complete, including the three cards in the report.
for(const [id,content] of Object.entries(effects)){
  const el=ctx.effectFaceText(content);
  assert.equal(el.textContent,content,id);
  assert.equal(el['aria-label'],content,id);
  const size=parseFloat(el.style.values['--effect-fit']);
  assert.ok(size>=2&&size<=7.5,id);
}
for(const id of ['M03272','M03550','M03073']){
  const el=ctx.effectFaceText(effects[id]);assert.equal(el.textContent,effects[id]);
  assert.ok(parseFloat(el.style.values['--effect-fit'])<7.5,id);
}
assert.doesNotMatch(css,/\.frame-effect\{[^}]*line-clamp/);
assert.match(css,/\.enchant-emblem::before\{content:"◆"/);
assert.match(css,/\.frame-stats\[data-marked=true\]/);
assert.match(css,/\.attachment-body\{display:grid/);

assert.ok(Object.keys(effects).every(k=>/^[MIE]\d+$/.test(k)));
assert.match(app,/cardEffectText\[c\.id\].*detail-effect/);
assert.match(app,/if\(ref\.zone==='hand'\)return ref\.p===0\?/);
assert.match(css,/detail-card-layout\{display:grid/);
assert.match(css,/detail-card-layout \.detail-zoom-trigger[^{}]+\{[^}]*overflow:hidden;flex:none/);
assert.match(css,/framed-face\.simple-face\{display:block;[^}]*aspect-ratio:100\/142/);
// Approved compact item/enchant popup, real metadata, and opponent privacy.
const panel=new El('aside','state-info'),list=new El('div','state-info-list');panel.hidden=true;
const board=new El('section','battle');board.dataset.layout='b';
Object.assign(ctx,{
 $:id=>({'state-info':panel,'state-info-list':list,battle:board}[id]),
 window:{innerWidth:1200,innerHeight:800},replaying:false,
 cardNoteLines:()=>['상성효과: AP +1'],cardNotes:{},visibleEnchant:e=>e.owner===0||e.open===true,
 costFace:(c,cls)=>new El('img',cls,c.id),btn:(label,fn,cls)=>Object.assign(new El('button',cls,label),{click:fn}),
 openDetail:()=>{}
});
cards.E00001={n:'시험 인챈트',t:'E',tm:'공방'};cards.E00002={n:'비공개 이름',t:'E'};cards.I00001={n:'시험 아이템',t:'I'};
ctx.cardEffectText.E00001='슬롯 유닛 HP +2';ctx.cardEffectText.I00001='AP 6으로 변경';
ctx.S.players=[
 {field:[{card:{id:'U00001'},item:{id:'I00001'}}],ench:[[{card:{id:'E00001'},owner:0,keep:2,up:0}]]},
 {field:[],ench:[[{card:{id:'E00002'},owner:1,open:false,keep:2,up:1},{card:{id:'E00001'},owner:1,open:true,keep:1,up:0}]]}
];
const anchor=new El('button','enchant-trigger');
ctx.openAttachmentInfo(0,0,'enchant',anchor);assert.equal(panel.hidden,false);assert.equal(panel.dataset.kind,'enchant');
assert.equal(find(list,'state-info-name').textContent,'시험 인챈트');
assert.equal(find(list,'state-info-duration').textContent,'남은 2턴');
assert.equal(find(list,'state-info-effect').textContent,'슬롯 유닛 HP +2');
assert.match(find(list,'state-info-condition').textContent,/공방 발동.*유지비 없음/);
ctx.openAttachmentInfo(0,0,'enchant',anchor);assert.equal(panel.hidden,true);
ctx.openAttachmentInfo(1,0,'enchant',anchor);
assert.ok(list.children.some(e=>e.textContent==='비공개 인챈트'));assert.equal(list.children.length,2);
assert.equal(find(list,'state-info-name').textContent,'시험 인챈트');
ctx.openAttachmentInfo(0,0,'item',anchor);assert.equal(panel.dataset.kind,'item');
assert.equal(find(list,'state-info-name').textContent,'시험 아이템');
assert.equal(find(list,'state-info-effect').textContent,'AP 6으로 변경');
assert.ok(find(list,'attachment-art-button'));
console.log('Simple face: printed/live stats, cost, skills, coin change, statuses, spell text, terrain, privacy and detail layout assertions passed (DOM fixture/static).');

// Native frame geometry is inferred from the source illustration edge, not
// a card ID, attribute, or rarity. Includes old and modern cards of all types.
for(const geometry of ['classic','modern']){
 const pixels=new Uint8ClampedArray(285*405*4),edge=geometry==='classic'?35:17;
 for(let y=62;y<248;y++)for(let x=edge+1;x<285;x++){
   const i=(y*285+x)*4;pixels[i]=pixels[i+1]=pixels[i+2]=200;
 }
 assert.equal(ctx.nativeFrameGeometry(pixels),geometry);
 for(const t of ['U','M','L','I','E']){
   const b=ctx.nativeTitleBox(geometry,t);
   assert.ok(b.x>=38&&b.y>=3&&b.x+b.w<=265&&b.y+b.h<=38,geometry+' '+t);
   if(t==='U'&&geometry==='modern')assert.ok(b.x+b.w<=223);
   pixels.fill(210);assert.equal(ctx.nativeFrameInk(pixels,b,geometry==='classic'),geometry==='classic'?'dark':'light');
   pixels.fill(25);assert.equal(ctx.nativeFrameInk(pixels,b,geometry==='classic'),'light');
 }
}
cards.L00019={n:'꽃밭',t:'L',at:'숲',lp:1,prod:{a:{숲:1},t:1}};
cards.L00084={n:'독도',t:'L',at:'없음',lp:0,cost:{a:{},t:3},prod:{a:{},t:1}};
assert.equal(ctx.landCostLabel(cards.L00084),'무소울 3 필요');
assert.equal(ctx.landCostLabel({cost:{t:3,a:{물:2}}}),'물소울 2 · 무소울 1 필요');
assert.equal(ctx.landCostLabel(cards.L00019),'');
assert.match(find(ctx.simpleFace({id:'L00019'},null,null),'frame-terrain').textContent,/LP 1 소모/);
assert.match(find(ctx.simpleFace({id:'L00084'},null,null),'frame-terrain').textContent,/무소울 3 필요\nLP 소모 없음/);
assert.match(css,/\.framed-face\[data-native-title=true\] \.frame-name\{[^}]*color:transparent/);
assert.match(css,/\.framed-face\[data-native-title\]::before\{display:none\}/);
console.log('Native frame: classic/modern geometry, all card types, bounded title/rank, light/dark ink, terrain cost and LP fixture passed.');
