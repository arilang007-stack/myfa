// Isolate item buildup by varying the number of matching units, keeping equipment unchanged.
import fs from 'node:fs';
import assert from 'node:assert/strict';
import {newGame,act,stat} from '../game.js';
import {assertState} from './state_audit.mjs';
const read=p=>JSON.parse(fs.readFileSync(new URL(p,import.meta.url)));
const [cards,effects,abilities]=['cards','effects','abilities'].map(k=>read('../data/'+k+'.json'));
const ids=read('../../gpt/app_audit_delta.json').remaining['I / modify_stats / value'].ids;
ids.push('I00308');
const alias={I00308:'노블',I01221:'놀',I01565:'크룩스교국',I01592:'비슐로',I01749:'뮬도다',I01751:'농트'};
const skill={I01226:'저주공격',I01227:'화염공격',I01228:'방어이용',I01229:'치명공격',I01230:'용맹공격',I01231:'석화공격',I01232:'관통공격',I01444:'기술봉쇄'};
const plain={t:'U',lv:3,at:'불',n:'시험',race:'없음',aff:'없음',cost:{a:{},t:0},up:0,coin:'0 / 0 / 0',st:'5 / 4 / 12'};
for(const id of ids){
  const row=effects[id].find(r=>r[3]==='apply_status');
  const type=row[4].slice(7).split(';')[0],key=skill[id]?'sk':type==='클랜'?'aff':'race';
  const match=skill[id]||alias[id]||row[1].split('=')[1]||'위나라';
  cards['test'+id]={...plain,[key]:match};
}
function equip(id,count){
  const S=newGame({cards,effects,abilities,seed:22,decks:[0,1].map(()=>Array(30).fill('L00262'))});
  const p=S.players[0];S.attacker=0;S.phase='atk';p.soul={a:Object.fromEntries('불 물 숲 대지 금속 암흑 빛'.split(' ').map(k=>[k,50])),t:500};
  p.hand=Array.from({length:6},(_,i)=>i<=count?{id:'test'+id,k:S.uid++}:null);
  act(S,{t:'summon',h:0,slot:0});p.hand[0]={id,k:S.uid++,eqAny:true};
  act(S,{t:'item',h:0,slot:0});assertState(S);
  const u=p.field[0];return {status:u.st?.map(s=>s.name),stats:['ap','dp','hp'].map(k=>stat(u,k))};
}
const failures=[];
for(const id of ids){
  const a=equip(id,0),b=equip(id,2),expected=skill[id]?[1,0,1]:[0,1,1];
  const delta=b.stats.map((v,i)=>v-a.stats[i]);
  const name=effects[id].find(r=>r[3]==='apply_status')[4].slice(7).split(';')[0];
  if(!b.status?.includes(name)||delta.some((v,i)=>v!==expected[i]))failures.push({id,name,delta,status:b.status});
}
console.log(ids.length,failures.length,failures.slice(0,10));assert.equal(failures.length,0);
import {synergy} from '../effects.js';
const group=read('../../gpt/app_audit_delta.json').remaining;
const pairIds=[...new Set(['modify_stats','modify_coin'].flatMap(k=>group['I / '+k+' / condition'].ids))].filter(id=>!['I00308','I01550'].includes(id));
const partners={I00976:'브로큰노움'};
const pairs=[];
for(const id of pairIds){
 const rows=effects[id].filter(r=>r[1]&&['modify_stats','modify_coin'].includes(r[3])&&['passive','on_equip'].includes(r[0])&&['equipped_unit','affinity_partner'].includes(r[2]));
 const raw=partners[id]||rows[0][1].split('대상=').at(-1).replace(/^(장착 유닛이 |장착 유닛=|상성카드[= ])/,'').split(/,| 또는 /)[0];
 const name=raw.replace(/\(EP3\)$|[NS]$/,'');
 const unit=Object.keys(cards).find(i=>cards[i].t==='U'&&cards[i].n===name&&(!/[NS]$/.test(raw)||cards[i].rk===raw.at(-1)));
 if(!unit){console.log('missing',id,raw);continue;}
 const expected={};
 // Include independent, unconditional item coin bonuses when comparing against an empty slot.
 for(const r of effects[id].filter(r=>r[0]==='passive'&&!r[1]&&r[3]==='modify_coin'&&!r[4].includes('rate'))){
   for(const kv of r[4].split(';')){
     const [k,v]=kv.split('=');
     for(const prop of k==='coin'?['ap_coin','dp_coin','hp_coin']:[k])if(rows.some(row=>row[3]==='modify_coin'&&(row[4].includes(prop+'=')||row[4].startsWith('coin='))))expected[prop]=Number(v);
   }
 }
 for(const row of rows)for(const kv of row[4].split(';')){
   const [k,v]=kv.split('=');
   for(const prop of k==='coin'?['ap_coin','dp_coin','hp_coin']:[k])expected[prop]=(expected[prop]||0)+parseFloat(v);
 }
 const S=newGame({cards,effects,abilities,seed:22,decks:[0,1].map(()=>Array(30).fill('L00262'))});
 const p=S.players[0];S.attacker=0;S.phase='atk';p.soul={a:Object.fromEntries('불 물 숲 대지 금속 암흑 빛'.split(' ').map(k=>[k,50])),t:500};
 p.hand[0]={id:unit,k:S.uid++};act(S,{t:'summon',h:0,slot:0});
 const u=p.field[0];
 const collect=()=>Object.fromEntries(Object.keys(expected).map(k=>[k,k==='coin_rate'?Math.round(100*u.synRate):k.endsWith('_coin')?u.coinAdd?.[k.slice(0,2)]||0:u.mods.filter(m=>m.s===k&&['aura','syn'].includes(m.src)).reduce((s,m)=>s+m.d,0)]));
 synergy(S,null);const base=collect();u.item={id,k:S.uid++};synergy(S,null);const actual=collect();
 for(const k in actual)actual[k]-=base[k];
 if(JSON.stringify(expected)!==JSON.stringify(actual))console.log('mismatch',id,unit,expected,actual);
 else pairs.push(id);
}
assert.equal(pairs.length,pairIds.length);console.log('pairs',pairs.length);
import {ITEM_SKILL} from '../data/item-skills.js';
import {skillName} from '../effects.js';
cards.testSingle=plain;
cards.testDual={...plain,cost:{a:{불:1,물:1},t:2}};
function field(units){
 const S=newGame({cards,effects,abilities,seed:19,decks:[0,1].map(()=>Array(30).fill('L00262'))});
 const p=S.players[0];S.attacker=0;S.phase='atk';p.soul={a:Object.fromEntries('불 물 숲 대지 금속 암흑 빛'.split(' ').map(k=>[k,50])),t:500};
 function place(id,t,slot){
   p.hand[0]={id,k:S.uid++,eqAny:true};act(S,{t,h:0,slot});assertState(S);
 }
 units.forEach((id,i)=>place(id,'summon',i));
 return {S,p,attach:id=>place(id,'item',0)};
}
const grant=group['I / grant_skill / value'].ids;
for(const id of grant){
 const {S,p,attach}=field(['testSingle','testDual','testSingle']);
 const [u,v,w]=p.field;
 const stats=t=>['ap','dp','hp'].map(k=>stat(t,k));
 const before=stats(v),other=stats(w);
 attach(id);
 if(id==='I01550'){
   assert.deepEqual(stats(v),before.map(x=>x+1));assert.deepEqual(stats(w),other);
 }else{
   const pair=ITEM_SKILL[id];assert.ok(pair,id);
   for(const [i,name] of pair.entries())if(name)assert.equal(skillName(S,u,i===0),name,id);
 }
}
console.log('skill table and dual aura',grant.length);
for(const id of group['U / modify_coin / no_coin'].ids){
 const {S,p}=field([id]);synergy(S,null);const u=p.field[0];
 assert.ok(u.st.some(s=>s.name==='코인증여'));
 for(const k of ['ap','dp','hp'])assert.equal(u.coinEff[k]?.n??null,u.coin[k]?Math.min(5,u.coin[k].n+2):null,id+' '+k);
}
console.log('coin gift',group['U / modify_coin / no_coin'].ids.length);
{
 const {S,p}=field(['U07790']);
 assert.ok(p.field[0].st.some(s=>s.name==='응축'));
 act(S,{t:'ready'});act(S,{t:'ready'});
 assert.equal(S.log.filter(e=>e.e==='soulConvert'&&e.toColor).length,1);
}
for(const id of ['I00616','I00831','I01731','I01733','I01479','I01482','I01630',...group['U / status / status:마크딜리트'].ids,'U08315']){
 const name=effects[id][0]&&effects[id].find(r=>r[1].startsWith('상성아이템='))?.[1].split('=')[1];
 const unit=name?Object.keys(cards).find(i=>cards[i].n===name):'testSingle';
 const {S,p,attach}=field([unit]);
 const u=p.field[0];
 if(id.startsWith('I'))attach(id);
 else {
   p.field[0]=null;S.players[1].field[0]=u;u.owner=1;u.sym={ap:'▲',dp:'▼',hp:'★'};
   p.hand[0]={id,k:S.uid++};act(S,{t:'summon',h:0,slot:0});
 }
 if(name){
   cards.testEnemy={...plain,lv:8,st:'1 / 0 / 30'};
   act(S,{t:'ready'});
   const q=S.players[1];q.hand[0]={id:'testEnemy',k:S.uid++};
   act(S,{t:'summon',h:0,slot:0});
   const events=act(S,{t:'ready'});
   assert.ok(events.some(e=>e.e==='transform'));assert.equal(cards[q.field[0].card.id].n,'이블슬라임');
 }else if(id.startsWith('I017')){
   for(const k of ['ap','dp','hp'])assert.ok(u.mods.some(m=>m.s==='sym:'+k&&m.sym==='▼'&&m.v===1&&m.until==='equip'));
 }else if(id.startsWith('I014')){
   const v=p.field[0];assert.notEqual(v.card.id,unit);assert.equal(v.item.id,id);
   assert.ok(v.st.some(s=>s.name==='변이'&&s.keepItem));
   assert.equal(v.mods.filter(m=>m.s==='hp'&&m.src===id).reduce((a,m)=>a+m.d,0),id==='I01479'?1:2);
 }else if(id==='I01630')assert.equal(cards[p.field[1].card.id].n,'칠색조의가호');
 else if(id==='U08315')assert.ok(u.st.some(s=>s.name==='스턴'));
 else for(const k of ['ap','dp','hp'])assert.ok(u.mods.some(m=>m.s==='symrm:'+k&&m.until==='perm'&&m.syms.includes(u.sym[k])));
}
import {ARTIST} from '../data/artist.js';
for(const id of ['I01455','I01456'])for(const low of [true,false]){
 const unit=ARTIST.SD.find(i=>cards[i]?.t==='U'&&(cards[i].lv<=3)===low);
 const {p,attach}=field([unit]);const u=p.field[0],up=u.upd||0,base=u.soulOv||cards[unit].cost;
 attach(id);
 assert.ok(u.st.some(s=>s.name==='글로리어스'));
 if(low)assert.equal(u.soulOv.t,base.t+2);else assert.equal(u.upd,up-1);
}
const all=[...new Set(Object.values(group).flatMap(x=>x.ids))].sort();
const result=new Set([...ids,...pairs,'I01550','I00616','I00831','I01731','I01733','I01479','I01482','I01455','I01456',
 ...group['U / modify_coin / no_coin'].ids,...group['U / status / status:마크딜리트'].ids,'U08315','U07790']);
const classify=id=>result.has(id)?'결과 확인':grant.includes(id)?'기술 연결':id==='I01630'?'생성 확인':'미판정';
const counts={};
for(const id of all)counts[classify(id)]=(counts[classify(id)]||0)+1;
console.log(counts,all.filter(i=>i.startsWith('I')&&classify(i)==='미판정'),grant.filter(i=>result.has(i)));
if(process.argv.includes('--csv')){
 const lines=all.map(id=>[id,classify(id),Object.keys(group).filter(k=>group[k].ids.includes(id)).join(' | ')].join(','));
 fs.writeFileSync(new URL('../../gpt/app_audit_followup.csv',import.meta.url),'카드ID,확인범위,기존기록\n'+lines.join('\n')+'\n');
}
