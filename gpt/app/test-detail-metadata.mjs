import assert from 'node:assert/strict';
import fs from 'node:fs';
import {newGame,hooks,localHandUnitDisplay} from '../../engine/game.js';
import {unitDisplay} from './card_display.js';
import {detailMetadata,unitCoinFormulas} from './detail_metadata.js';
const read=p=>fs.readFileSync(new URL(p,import.meta.url),'utf8');
const cards=JSON.parse(read('../../engine/data/cards.json'));
const metadata=id=>detailMetadata(cards[id]).map(({label,value})=>[label,value]);
assert.deepEqual(metadata('U08513'),[['종족','엔젤'],['소속','마르힐라'],['덱포인트','50'],['랭크','N']]);
assert.deepEqual(metadata('M00169'),[['종류','마법'],['덱포인트','40']]);
assert.deepEqual(metadata('L00080'),[['종류','지형'],['덱포인트','3']]);
assert.deepEqual(metadata('I01520'),[['종류','아이템'],['소속','촉나라'],['덱포인트','15']]);
assert.deepEqual(metadata('E00575'),[['종류','인챈트'],['덱포인트','5']]);
assert.deepEqual(detailMetadata(null),[]);
let count=0;
for(const d of Object.values(cards)){
 const fields=detailMetadata(d);assert.ok(fields.every(f=>f.value!=='없음'&&f.value!==''));
 assert.equal(fields.find(f=>f.key==='dp')?.value,String(d.dp));
 assert.equal(fields.some(f=>f.key==='rk'),Boolean(d.rk));
 if(d.t!=='U')assert.ok(fields.some(f=>f.key==='type'));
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
const vars={S,detailMetadata,unitCoinFormulas,cardAt:()=>hidden?null:selected,enchantAt:()=>({keep:2}),closeStateInfo(){},$,mk,put,btn:(label,cb,cls)=>mk('button',cls,label),cardView:()=>unitDisplay(u,S),liveSoulMarks:()=>null,detailSoulLabel:()=>'',detailLiveFace:()=>mk('span'),cardEffectText:{},cardNotes:{},cardNoteLines:()=>[],publicSkillNames:()=>({attack:'일반공격',defense:'일반방어'}),actionsFor:()=>[],actionButton:v=>mk('button','',v.t),wideDetail:null};
const open=new Function(...Object.keys(vars),'let detailRef,detailKey;'+app.slice(app.indexOf('function openDetail('),app.indexOf('function dropTarget('))+';return openDetail')(...Object.values(vars));
const all=e=>[e,...e.children.flatMap(all)];
open({zone:'field',p:0,i:0});
assert.ok($('detail-metadata').children.length);
let tree=all($('detail-body'));
assert.deepEqual(tree.filter(x=>x.cls==='ux-coin-formula').map(x=>x.text),['−2C3','×C2']);
assert.equal(tree.filter(x=>x.cls==='ux-stat-value').length,3);
hidden=true;open({zone:'enchant',p:1,i:0,j:0});
assert.equal($('detail-title').textContent,'비공개 인챈트');
assert.equal($('detail-metadata').hidden,true);assert.deepEqual($('detail-metadata').children,[]);
assert.match(html,/id="detail-metadata"[^>]*hidden/);
assert.match(css,/\.ux-stat-value\{font-size:clamp\(18px,2\.1vw,30px\)/);
assert.match(css,/\.ux-coin-formula\{[^}]*color:#e0c492/);
assert.match(css,/\.detail-meta-field\{[^}]*flex:1 1 auto/);
console.log('PASS detail metadata for '+count+' cards, actual engine coin changes (including hand), grouped formulas, hidden enchant, production inspector DOM and responsive CSS');
