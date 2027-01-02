import assert from 'node:assert/strict';
import {describeState} from './state_info.js';
import {statusIconOf} from './status_icons.js';
import fs from 'node:fs';
import {newGame,hooks,localHandUnitDisplay} from '../../engine/game.js';
import {unitDisplay} from './card_display.js';
import {detailMetadata,unitCoinFormulas} from './detail_metadata.js';
const read=p=>fs.readFileSync(new URL(p,import.meta.url),'utf8');
const cards=JSON.parse(read('../../engine/data/cards.json'));
const metadata=id=>detailMetadata(cards[id]).map(({label,value})=>[label,value]);
assert.deepEqual(metadata('U08513'),[['종족','엔젤'],['소속','마르힐라'],['능력','장비'],['랭크','N'],['덱포인트','50']]);
assert.deepEqual(metadata('U06974'),[['종족','라이칸스롭'],['소속','클레제스츄악'],['능력','야수'],['랭크','N'],['덱포인트','20']]);
assert.deepEqual(detailMetadata(cards.U08513,{raceOv:'라이칸스롭',affOv:'빛바람용병단',eqOv:['장비','마법']}).map(({value})=>value),['라이칸스롭','빛바람용병단','장비·마법','N','50']);
assert.deepEqual(detailMetadata(cards.U08513,{card:{affOv:'빛바람용병단'}})[1].value,'빛바람용병단');

assert.deepEqual(metadata('M00169'),[['종류','마법'],['덱포인트','40']]);
assert.deepEqual(metadata('L00080'),[['종류','지형'],['덱포인트','3']]);
assert.deepEqual(metadata('I01520'),[['종류','아이템'],['소속','촉나라'],['덱포인트','15']]);
assert.deepEqual(metadata('E00575'),[['종류','인챈트'],['덱포인트','5']]);
assert.deepEqual(detailMetadata(null),[]);
let count=0;
for(const d of Object.values(cards)){
 const fields=detailMetadata(d);assert.ok(fields.every(f=>f.value!==''));
 assert.equal(fields.find(f=>f.key==='dp')?.value,String(d.dp));
 if(d.t==='U'){
   assert.deepEqual(fields.map(f=>f.key),['race','aff','ability','rk','dp']);
   assert.equal(fields[2].value,d.eq.join('·'));
   assert.equal(fields[3].value,d.rk||'—');
 }else{
   assert.ok(fields.every(f=>f.value!=='없음'));
   assert.equal(fields.some(f=>f.key==='rk'),Boolean(d.rk));
   assert.ok(fields.some(f=>f.key==='type'));
 }
 count++;
}
assert.deepEqual(detailMetadata({t:'M',dp:0}),[{key:'type',label:'종류',value:'마법'},{key:'dp',label:'덱포인트',value:'0'}]);
assert.deepEqual(unitCoinFormulas(cards.U08513),{ap:'+2C4',dp:'',hp:''});
assert.deepEqual(unitCoinFormulas(cards.U02638),{ap:'+C5',dp:'+C2',hp:'+C1'});
assert.deepEqual(unitCoinFormulas(cards.U02638,{changes:['AP +1C2 · DP 코인 없음 · HP x2C3']}),{ap:'+C2',dp:'',hp:'×2C3'});
assert.deepEqual(unitCoinFormulas({t:'U',st:'F+CH / 0 / 1',coin:'0 / 0 / 0'}),{ap:'+CH',dp:'',hp:''});
const deck=Array(30).fill('U02638'),S=newGame({cards:{U02638:cards.U02638},effects:{},decks:[deck,deck],seed:123});
const u=hooks(S).summon(S.players[0],'U02638',0,{});
assert.deepEqual(unitCoinFormulas(cards.U02638,unitDisplay(u,S),u),{ap:'+C5',dp:'+C2',hp:'+C1'});
u.coinEff={ap:{op:'-',per:2,n:3},dp:null,hp:{op:'x',per:1,n:2}};
const before=structuredClone(S.players);
assert.deepEqual(unitDisplay(u,S).coinFormulas,{ap:'−2C3',dp:'',hp:'×C2'});
assert.deepEqual(unitCoinFormulas(cards.U02638,unitDisplay(u,S),u),{ap:'−2C3',dp:'',hp:'×C2'});
assert.deepEqual(S.players,before,'display must not mutate actual engine state');
// Exercise a real local-hand override, not a guessed printed formula.
const hand=S.players[0].hand.find(Boolean);
if(hand){
 hand.hcoin={ap:{op:'+',per:2,n:3},dp:null};
 const old=structuredClone(S.players);
 const view=localHandUnitDisplay(S,hand);
 assert.ok(view?.changes?.length>0);
 const f=unitCoinFormulas(cards.U02638,view);
 assert.equal(f.ap,'+2C3');
 assert.equal(f.dp,'');
 assert.deepEqual(S.players,old);
}
// Production detail open path with engine view, metadata and zero coins.
// The mock DOM intentionally has no browser geometry; CSS is tested separately.
const app=read('./app.js'),css=read('./duel.css'),html=read('./index.html');
const mk=(tag,cls='',text='')=>({tag,cls,text,dataset:{},children:[],replaceChildren(){this.children=[];},get childElementCount(){return this.children.length},setAttribute(k,v){this[k]=v;},showModal(){this.open=true;}});
const put=(e,...kids)=>e.children.push(...kids),nodes={},$=id=>nodes[id]??=mk('div');
let selected=u.card,hidden=false;
const vars={S,detailMetadata,unitCoinFormulas,describeState,statusArt:n=>statusIconOf(n)?mk('span','status-art'):null,cardAt:()=>hidden?null:selected,enchantAt:()=>({keep:2}),closeStateInfo(){},$,mk,put,btn:(label,cb,cls)=>mk('button',cls,label),cardView:()=>unitDisplay(u,S),liveSoulMarks:()=>null,detailSoulLabel:()=>'',detailLiveFace:()=>mk('span'),cardEffectText:{},cardWords:JSON.parse(read('./card_words.json')),cardNotes:{},cardNoteLines:()=>[],publicSkillNames:()=>({attack:'일반공격',defense:'일반방어'}),actionsFor:()=>[],actionButton:v=>mk('button','',v.t),wideDetail:null};
const open=new Function(...Object.keys(vars),'let detailRef,detailKey;'+app.slice(app.indexOf('function openDetail('),app.indexOf('function dropTarget('))+';return openDetail')(...Object.values(vars));
const all=e=>[e,...e.children.flatMap(all)];
open({zone:'field',p:0,i:0});
assert.equal($('detail-metadata').children.length,5);
assert.equal(all($('detail-body')).find(x=>x.cls==='detail-note card-original-wording').text,vars.cardWords.U02638);
assert.deepEqual($('detail-metadata').children.map(n=>n.dataset.key),['race','aff','ability','rk','dp']);
u.eqOv=['장비','마법'];u.affOv='클레제스츄악';
open({zone:'field',p:0,i:0});
assert.equal($('detail-metadata').children[2].children[1].text,'장비·마법');
assert.equal($('detail-metadata').children[1].children[1].text,'클레제스츄악');
delete u.eqOv;delete u.affOv;
open({zone:'field',p:0,i:0});
let tree=all($('detail-body'));
assert.deepEqual(tree.filter(x=>x.cls==='ux-coin-formula').map(x=>x.text),['−2C3','×C2']);
assert.equal(tree.filter(x=>x.cls==='ux-stat-value').length,4);
assert.equal(tree.filter(x=>x.cls==='ux-stat-value').at(-1).text,0);
assert.equal(tree.filter(x=>x.cls==='detail-state-entry').length,0);
// A real field view with three engine statuses and two public state flags.
u.st=[{name:'하급중독',left:0},{name:'상급빙결',left:1},{name:'인커리지',left:2}];
u.noAbility=true;u.sealed='turn';u.kills=2;
u.mods.push({s:'dp',d:-3,until:'turn'});
const snapshot=structuredClone(S.players);
open({zone:'field',p:0,i:0});tree=all($('detail-body'));
assert.deepEqual(tree.filter(x=>x.cls==='detail-state-name').map(x=>x.text),['하급중독','상급빙결','인커리지','능력 제거','기술 봉쇄']);
assert.deepEqual(tree.filter(x=>x.cls==='detail-state-turn').map(x=>x.text),['이번 턴까지','남은 2턴','남은 3턴','지속','이번 턴까지']);
assert.equal(tree.filter(x=>x.cls==='detail-state-entry').length,5);
assert.ok(tree.filter(x=>x.cls==='detail-state-effect').every(x=>x.text));
assert.equal(tree.filter(x=>x.cls==='ux-stat-value').at(-1).text,2);
assert.equal(tree.filter(x=>x.cls==='ux-stat-prefix')[1].text,'−');
assert.deepEqual(tree.filter(x=>x.cls==='ux-stat-aligned')[1].children.map(x=>x.cls),['ux-stat-prefix','ux-stat-number']);
assert.equal(tree.filter(x=>x.cls==='ux-stat-number')[1].text,String(Math.abs(unitDisplay(u,S).stats[1].value)));
assert.deepEqual(S.players,snapshot);
u.st=[];u.noAbility=false;u.sealed=false;u.kills=0;
open({zone:'field',p:0,i:0});
assert.equal(all($('detail-body')).filter(x=>x.cls==='detail-state-entry').length,0);
hidden=true;open({zone:'enchant',p:1,i:0,j:0});
assert.equal($('detail-title').textContent,'비공개 인챈트');
assert.equal($('detail-metadata').hidden,true);
assert.ok(!all($('detail-body')).some(x=>x.cls==='detail-note card-original-wording'));assert.deepEqual($('detail-metadata').children,[]);
assert.match(html,/id="detail-metadata"[^>]*hidden/);
assert.match(css,/\.ux-stat-value\{font-size:clamp\(18px,2\.1vw,30px\)/);
assert.match(css,/\.ux-stat-aligned\{[^}]*position:relative;display:inline-flex/);
assert.match(css,/\.ux-stat-prefix\{[^}]*right:calc\(100% \+ \.12em\)/);
assert.match(css,/\.ux-coin-formula\{[^}]*color:#e0c492/);
assert.match(css,/\.detail-meta-field\{[^}]*flex:1 1 auto/);
assert.match(css,/#detail\[data-unit=yes\] #detail-metadata\{\s*display:grid;grid-template-columns:repeat\(5,minmax\(0,1fr\)\)/);
assert.match(css,/calc\(100cqw \/ var\(--meta-chars,1\)\)/);

console.log('PASS detail metadata for '+count+' cards, actual engine coin changes (including hand), grouped formulas, hidden enchant, production inspector DOM and responsive CSS');
