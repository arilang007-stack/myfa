// Paired, deterministic battles. Disable combat skills on the equipped item in the control.
// No engine table or card definition is changed between each pair.
import fs from 'node:fs';
import assert from 'node:assert/strict';
import {newGame,act,actor,stat} from '../game.js';
import {ITEM_SKILL} from '../data/item-skills.js';

import {assertState} from './state_audit.mjs';
const read=n=>JSON.parse(fs.readFileSync(new URL('../data/'+n+'.json',import.meta.url)));
const cards=read('cards'),effects=read('effects'),abilities=read('abilities');
const rows=fs.readFileSync(new URL('../../gpt/app_audit_followup.csv',import.meta.url),'utf8').trim().split('\n').slice(1).map(r=>r.split(','));
const items=rows.filter(r=>r[1]==='기술 연결').map(r=>r[0]);
const units=rows.filter(r=>r[1]==='미판정').map(r=>r[0]);
assert.equal(items.length,70);assert.equal(units.length,84);
const plain={t:'U',lv:4,n:'검사',at:'불',race:'드래곤',aff:'로그',cost:{a:{불:2},t:4},up:2,coin:'0 / 0 / 0',st:'5 / 2 / 18'};
cards.earth={...plain,at:'대지'};cards.ally={...plain};cards.foe={...plain,at:'물',sk:'화염공격'};
function setup(side,n){
 const S=newGame({cards,effects,abilities,decks:[0,1].map(()=>Array(40).fill('L00007')),seed:21+n,options:{frontInsert:true}});
 S.attacker=side;S.phase='atk';
 const c=id=>({id,k:S.uid++});
 for(const p of S.players){
  p.soul={a:Object.fromEntries('불 물 숲 금속 대지 암흑 빛'.split(' ').map(a=>[a,12])),t:100};
  p.lp=25;p.back=Array.from({length:n%2?2:3},()=>c('L00007'));
  p.hand=[null,c('U07703'),c('M03603'),c('I00576'),null,null];p.grave=[c('U07703'),c('L00007'),c('M03603')];
 }
 function place(id,t='summon'){
  const p=S.players[actor(S)];p.hand[0]={...c(id),eqAny:true};
  act(S,{t,h:0,...(t==='terrain'?{}:{slot:0})});
 }
 return {S,c,place};
}
function outcome(S,events){
 const state=S.players.map(p=>[p.life,p.lp,p.soul,p.rate,p.nextSoul,p.hand,p.grave,p.deck,p.back,p.field.map(u=>u&&[u.card.id,u.lv,u.dmg,u.st,u.mods,u.kills,u.upd,u.coin,u.gsk,u.soulOv,u.rate,u.skillCard,u.item?.skillCard,u.artId,u.atOv,u.coinAdd,u.sealed])]);
 const battle=events.filter(e=>['hit','direct','destroy','status','transform','summon'].includes(e.e)).map(e=>[e.e,e.p,e.id,e.source?.stats,e.target?.stats,e.hp,e.dp,e.name]);
 return JSON.stringify([battle,state],(k,v)=>k==='noSkill'?undefined:v);
}
function fight(id,side,n,disable){
 const {S,place}=setup(side,n);
 for(let j=0;j<2;j++){
  const p=S.players[actor(S)];
  if(n>1)place('ally');
  place(p.i?'foe':'ally');
  if(!p.i)place(id,'item');
  const u=p.field[0];
  u.base.ap=[5,16,2,9][n];u.base.hp=[18,4,12,6][n];u.base.dp=[2,0,4,1][n];
  if(n===4){u.base.ap=9;u.base.hp=20;u.base.dp=3;u.coin.ap={n:2,v:1};}
  if(n===5){u.base.ap=j?1:30;u.base.hp=j?2:20;u.base.dp=0;}
  if(n===5&&p.i){u.lv=2;u.soulOv={a:{},t:2};}
  if(n===4&&p.i){u.base.dp=50;u.soulOv={a:{},t:4};}
  if(!p.i){p.grave.push({id:'U07703',k:S.uid++});p.hand[0]={id:'earth',k:S.uid++};}
  if(id==='I00893'||id==='I01512'||id==='I01382')p.back.forEach(h=>h.id=id==='I01382'?'L00010':'L00019');
  if(id==='I01173'&&!p.i)p.back.pop();
  if(id==='I01385')p.grave[0].id='I00576';
  if(id==='I01161'&&p.i){u.soulOv={a:{},t:4};u.upd=2;u.base.dp=0;u.base.hp=40;}
  if(!j)act(S,{t:'ready'});
 }
 const unit=S.players[0].field[0];
 assert.equal(unit.item.id,id);
 if(disable)unit.item.noSkill=true;
 const rates=[];
 const events=act(S,{t:'ready'},{captureReplay:true,onLocalHand:()=>{
  if(id==='I00369')for(const u of S.players[0].field)if(u&&u!==unit&&u.mods.some(m=>m.s==='rate'&&m.d===0.5))rates.push(1);
 }});assertState(S);
 return outcome(S,events)+String(rates.length>0);
}
const results={};
for(const id of items){
 const parts=[];
 for(const [side,name] of ITEM_SKILL[id].entries())if(name){
  let diff=false;
  for(let n=0;n<6&&!diff;n++)diff=fight(id,side,n,false)!==fight(id,side,n,true);
  parts.push([name,diff]);
 }
 results[id]=parts;
}
console.log('items',Object.values(results).filter(r=>r.some(x=>x[1])).length,Object.entries(results).filter(([id,r])=>!r.some(x=>x[1])).map(([id])=>id));
for(const id of units){
 const {S,place,c}=setup(0,0),[p,q]=S.players;
 place(id,id[0]==='L'?'terrain':'summon');
 const u=p.field[0];if(u){u.base.hp=35;u.base.ap=2;u.kills=1}
 p.hand[0]=c('U07703');
 const st=()=>u?.st?.map(s=>s.name).join();
 const before=[u?.lv,u?.upd,st()];
 act(S,{t:'ready'});place('foe');const v=q.field[0];v.base.ap=1;v.base.dp=0;v.base.hp=30;
 const events=act(S,{t:'ready'},{captureReplay:true});assertState(S);
 
 assert.ok(events.some(e=>e.e==='phase'&&e.phase==='battle'));
 results[id]=['전투 실행'];
 if(id==='U08206'){assert.ok(events.some(e=>e.e==='statusFire'&&e.name==='켄드제압'));results[id]=['켄드제압 발동 / 핸드 레벨은 test-soul42에서 검사'];}
 if(before[2]?.includes('레벨링')){assert.equal(u.lv,2);results[id]=['레벨 4→2'];}
 if(before[2]?.includes('소울링')){assert.equal(u.lv,4);assert.equal(u.soulOv.t,4);results[id]=['짝수 덱에서 소울 및 레벨 3→4'];}
 if(before[2]?.includes('브레스')){assert.equal(cards[p.hand[0].id].n,'드래곤브레스');results[id]=['킬 보유 시 첫 칸 드래곤브레스'];}
}
const heroNames=['사신짝수베기','파이어볼','프로즌커터','비스트그루핑','소드맨','사막의갈증','천상의힘부여','스켈톤그로잉','암살독구매','범핑터틀','사냥준비'];
for(const [i,id] of [...units.filter(i=>/^U0635[3-9]$/.test(i)),'U06417','U06418','U06419','U06420'].entries()){
 const {S,c,place}=setup(0,0),p=S.players[0];
 place(id);
 const h=abilities[id].hero;
 p.hero=[{...h,c:h.need,card:id}];
 if(i>=7){
  const key=i%2?'race':'aff',target=['스켈톤','로그','터틀','레인져'][i-7];
  const match=Object.keys(cards).find(k=>cards[k].t==='U'&&cards[k][key]===target);
  assert.ok(match,target);p.grave=[c(match)];
 }
 act(S,{t:'hero',k:0});assertState(S);
 const made=[...p.hand,...p.field.map(u=>u?.card)].filter(Boolean).map(t=>cards[t.id].n);
 assert.ok(made.includes(heroNames[i]),id);
 results[id]=['히어로 발동 후 '+heroNames[i]+' 생성'];
}
for(const up of [0,2,4])for(const dp of [0,20]){
 const {S,place}=setup(0,0),[p,q]=S.players;
 place('ally');place('I01161','item');act(S,{t:'ready'});place('foe');
 const t=q.field[0];t.upd=up-2;t.base.dp=dp;t.base.hp=40;
 const events=act(S,{t:'ready'});
 assert.equal(!!t.dead,up!==2,'I01161 up='+up+' DP='+dp);
 if(up===2)assert.equal(events.find(e=>e.e==='hit').target.stats[2],dp?40:34);
}
{
 const {S,place}=setup(0,0),[p,q]=S.players;
 place('ally');place('I01630','item');
 act(S,{t:'ready'});place('M00017','magic');place('foe');
 const ev=act(S,{t:'ready'});
 assert.ok(ev.some(e=>e.e==='magicGone'&&e.id==='M00017'));
 results.I01630=['칠색조의가호 발동 및 덱포인트 50 마법 제거'];
}
cards.beast={...plain,lv:7,eq:['야수'],cost:{a:{불:5},t:7},st:'1 / 0 / 30'};
for(const id of units.filter(i=>results[i][0]==='전투 실행'&&i[0]==='U')){
 const def=['U05806','U05807','U06715','U06796'].includes(id);
 const {S,place,c}=setup(+def,0),[p,q]=S.players;
 for(let j=0;j<2;j++){
  if(actor(S)===0){
   if(['U08524','U04201'].includes(id))place('U04586');
   place(id);const u=p.field[0];u.base.hp=def?3:34;u.base.ap=2;u.base.dp=0;
   u.coin={ap:null,dp:null,hp:null};u.sym={};u.kills=1;
   if(id==='U04885'){p.hand.fill(null);p.deck.length=1;}
  }else{
   place('beast');q.hand[0]=c('U06686');
   const v=q.field[0];if(def)v.base.ap=id==='U06796'?2:20;
   if(id==='U07049')v.sym={ap:'▲',dp:'▼',hp:'★'};
  }
  if(!j)act(S,{t:'ready'});
 }
 const u=p.field[0],v=q.field[0];
 const ev=act(S,{t:'ready'},{captureReplay:true});assertState(S);
 const hit=ev.find(e=>e.e==='hit');
 const checks={
  U00440:['야수 이동',p.field.includes(v)],U05403:['야수 이동',p.field.includes(v)],
  U03769:['피해 후 반격 방지',hit?.dmg>0&&ev.filter(e=>e.e==='hit').length===1],
  U08226:['피해 후 반격 방지',hit?.dmg>0&&ev.filter(e=>e.e==='hit').length===1],
  U04885:['스콜라 유닛 생성',p.hand.some(h=>h?.id==='U00895')],
  U05764:['홀리인첸트 상태 전환',u.st?.some(s=>s.name==='테이밍')],
  U05806:['파괴 후 마법변환',p.hand.some(h=>h?.id==='M02642')],
  U05807:['파괴 후 마법변환',p.hand.some(h=>h?.id==='M02643')],
  U06022:['광분공격 HP 1 및 공격력 증가',hit?.source.stats[2]===1&&hit.dmg===35],
  U06489:['세븐즈소울 추가 피해',hit?.dmg===4&&hit.source.stats[0]===2],
  U06715:['예지로 피해 방지',hit?.dmg===0&&hit.source.stats[0]===20],
  U06717:['상대 빙결 상태',v.st?.some(s=>s.name.includes('빙결'))],
  U06796:['피해 후 공격력 증가',ev.some(e=>e.e==='hit'&&e.source?.id===id&&e.source.stats[0]===4)],
  U07049:['상대 기호 제거',Object.values(v.sym).every(x=>!x)],
  U07757:['킬 1에서 홍과 장착',cards[u.item?.id]?.n==='홍과'],
  U07766:['데스 해제 후 소멸',u.dead],
  U08393:['적 핸드 특수기술 일반공격 전환',q.hand[0]?.gsk?.name==='일반공격'],
  U08524:['포식으로 다른 아군 제거',!p.field.some(t=>t?.card.id==='U04586')&&p.grave.some(h=>h.id==='U04586')]
 };
 if(checks[id]){
  const [label,ok]=checks[id];assert.ok(ok,id);results[id]=[label];
 }
 if(cards[id].sk==='리제너레이션'||id==='U08416'){
  assert.equal(hit.source.stats[0],2+cards[id].lv,id);
  assert.equal(hit.source.stats[2],34+cards[id].up,id);
  assert.equal(hit.dmg,hit.source.stats[0],id);
  results[id]=['AP·HP 증가 확인 / 별도 추가 피해 미관측'];
 }
}

for(const id of ['U02166','U02171'])for(const n of [0,1]){
 const {S,place}=setup(0,n);place('ally');const t=S.players[0].field[0];place(id);
 assert.deepEqual([stat(t,'ap'),stat(t,'hp')],n?[5,20]:[7,18]);
 results[id]=['지형 2장 HP +2 / 3장 AP +2'];
}
{
 const {S,place}=setup(0,0);place('ally');const t=S.players[0].field[0];place('U05767');
 assert.ok(t.st.some(s=>s.name==='레비실드'));results.U05767=['다른 아군 레비실드 부여'];
}
{
 const {S,place}=setup(1,0);place('foe');const t=S.players[1].field[0];
 act(S,{t:'ready'});place('U08339');assert.ok(t.noAbility);results.U08339=['소환 시 적 최고레벨 능력 제거 / 코인지원 미확인'];
}
{
 const {S,place}=setup(0,0);place('U07281');act(S,{t:'ready'});place('ally');
 const t=S.players[1].field[0];t.base.hp=1;t.base.dp=0;
 const own=S.players[0].field[0];own.base.ap=20;
 act(S,{t:'ready'});assert.ok(S.players[0].field.some(u=>cards[u?.card.id]?.n==='미러크리스탈'));
 results.U07281=['처치 후 미러크리스탈 생성 / 코인 교체 미확인'];
}
// Boundaries missed by a generic full turn: inspect before turn cleanup.
import {hooks,strike,liveSoulMarks} from '../game.js';
import {giveStatus,runEffects,upkeepOf} from '../effects.js';
import {ATK} from '../skills_o.js';
const heroes=Object.keys(ATK).filter(id=>effects[id]?.some(r=>r[0]==='on_attack'&&r[3]==='modify_hero_point'));
assert.equal(heroes.length,99);
for(const id of heroes){
 const {S}=setup(0,0),[p,q]=S.players,h=hooks(S);
 const u=h.summon(p,id,0,{}),v=h.summon(q,'ally',0,{});
 strike(S,p,u,q,v,'attack');
 assert.deepEqual(p.hero.map(o=>[o.n,o.c]),[[abilities[id].hn,1]],id);
}
results.U06490=['공격 시 임뷰카오스 카운터 1'];
for(const n of [0,1,2]){
 const {S,c,place}=setup(0,0),p=S.players[0];p.back=[];
 if(n)place('L00225','terrain');
 if(n===2)p.back.push(c('L00121'));
 place('U06686');const u=p.field[0];
 assert.deepEqual(['ap','hp'].map(k=>stat(u,k)-u.base[k]),[+(n===1),+(n===2)]);
}
results.L00225=['에카마엘 지형 0·1·2장 희망의기사 AP·HP 대조'];
for(const id of ['U04201','U05760','U06988','U07628','U07755','U08642','U08339','U06509']){
 const {S,place,c}=setup(0,0),[p,q]=S.players,h=hooks(S);
 place('ally');place(id);
 const [u,a]=p.field;
 u.base.ap=4;u.base.hp=25;u.coin={};u.sym={};
 const v=h.summon(q,'foe',0,{});v.base.ap=6;
 if(id==='U04201')giveStatus(S,h,a,'용맹',3,'M02402');
 if(id==='U06988'||id==='U07628'){u.base.ap=40;q.hand[1]=c('U06686');}
 if(id==='U06509'){
  h.destroy(p,u,'battle',v);assert.ok(p.field.some(o=>o?.card.id==='M00055'));results[id]=['파괴 후 떠오르는섬 생성'];continue;
 }
 const ap=stat(u,'ap'),hp=stat(u,'hp');
 strike(S,p,u,q,v,'attack');
 const hit=S.log.find(e=>e.e==='hit');
 if(id==='U04201'){assert.deepEqual([stat(u,'ap')-ap,stat(u,'hp')-hp],[1,1]);results[id]=['상태 보유 아군 1명 AP·HP +1'];}
 if(id==='U05760'){assert.deepEqual(p.nextSoul,{a:{물:1},t:1});results[id]=['공격 시 다음 턴 물 소울 +1'];}
 if(id==='U06988'||id==='U07628'){assert.ok(p.field.some(o=>o?.card.id==='U06686'));assert.equal(q.hand[1].id,'U06686');results[id]=['처치 후 상대 핸드 유닛 복사 소환'];}
 if(id==='U07755'){assert.equal(hit.dmg,ap-2+1);results[id]=['상대 공격기술 1개 추가 피해 +1'];}
 if(id==='U08642'){assert.deepEqual(hit.target.stats.slice(0,2),[3,1]);assert.equal(hit.target.stats[2]+hit.dmg,9);results[id]=['능력치 합 18 이상인 상대 공방체 절반'];}
 if(id==='U08339'){assert.ok([a,u].every(o=>o.st?.some(s=>s.name==='코인지원')));results[id]=['소환 시 적 최고레벨 능력 제거 및 공격 시 아군 2명 코인지원'];}
}
{
 const {S,place}=setup(0,0);place('U04051');const u=S.players[0].field[0];
 act(S,{t:'ready'});act(S,{t:'ready'});
 assert.ok(u.st.some(s=>s.name==='랜덤코인'));assert.ok(u.stCoinSet>=1&&u.stCoinSet<=5);
 results.U04051=['소울코스트 시 랜덤코인 상태와 코인 수 1~5'];
}
{
 const {S}=setup(0,0),h=hooks(S),[p,q]=S.players;
 const a=h.summon(p,'ally',0,{}),targets=[0,1].map(i=>h.summon(q,'U00089',i,{}));
 runEffects(S,h,'M01948',0,['activated'],{src:'M01948'});
 assert.equal(a.gsk.name,'혼란공격');
 for(const u of targets)assert.deepEqual(u.coin.ap,{op:'x',per:1,n:1});
 results.U07281=['처치 후 미러크리스탈 생성 및 별도 발동 시 혼란공격·적 2명 ×C1'];
}
cards.metal={...plain,at:'금속'};
for(const id of ['I00818','I00924','I01731'])for(const off of [true,false]){
 const {S,place}=setup(0,0),h=hooks(S),[p,q]=S.players;
 place('metal');place('ally');place(id,'item');
 const [u,a]=p.field,v=h.summon(q,'foe',0,{}),w=h.summon(q,'foe',1,{});
 u.item.noSkill=off;
 if(id==='I00818'){
  u.base.ap=40;strike(S,p,u,q,v,'attack');assert.equal(!!w.acted,!off);
 }else{
  v.base.ap=40;strike(S,q,v,p,u,'attack');
  if(id==='I00924')assert.equal(a.item?.id==='I00924',!off);
  else assert.equal(p.hand.some(c=>c?.id==='ally'),!off);
 }
}
results.I00818[0][1]=true;
results.I00924[1][1]=true;
console.log('히어로 카운터',heroes.length,'종, 조건별 전투 및 사자부활 대조 통과');

for(const id of units.filter(id=>cards[id].sk==='리제너레이션'||id==='U08416')){
 const diffs=[];
 for(const ap of [0,cards[id].lv-1,cards[id].lv]){
 const {S,place}=setup(0,0),[p,q]=S.players,h=hooks(S);
 place(id);const u=p.field[0],v=h.summon(q,'ally',0,{});
 u.base.ap=ap;u.base.hp=34;u.coin={};u.sym={};v.base.dp=0;v.base.hp=75;
 strike(S,p,u,q,v,'attack');
 const hit=S.log.find(e=>e.e==='hit');diffs.push([hit?.source.stats[0]-ap,hit?.source.stats[2]-34,hit?.dmg-ap]);
 }
 const gain=[cards[id].lv,cards[id].up,cards[id].lv];
 assert.deepEqual(diffs,[gain,gain,[0,0,0]],id);
 results[id]=['AP 0·레벨 직전·동일 대조, 증가 AP로 피해 / 별도 추가 피해 미관측'];
}

assert.equal(Object.keys(results).length,155);
const table=['카드ID,카드명,검사 범위,결과'];
const counts={};
for(const id of Object.keys(results).sort()){
 const r=results[id],item=items.includes(id);
 if(item)assert.ok(r.some(x=>x[1]),id);
 const kind=item?'장착 기술 대조':r[0]==='전투 실행'?'판정 보류':r[0].includes(' / 별도')||r[0].includes('미확인')?'부분 확인':'결과 확인';
 counts[kind]=(counts[kind]||0)+1;
 const note=id==='I01161'?'소울증오 파괴 판정 수정 후 6조건 통과':item?r.map(([name,ok])=>name+(ok?' 전투 결과 차이':' 차이 미관측')).join(' / '):r[0];
 table.push([id,cards[id].n,kind,note].map(v=>'"'+v.replaceAll('"','""')+'"').join(','));
}
console.log(counts,units.filter(i=>results[i][0]==='전투 실행'));
if(process.argv.includes('--csv'))fs.writeFileSync(new URL('../../gpt/app_audit_combat.csv',import.meta.url),table.join('\n')+'\n');
