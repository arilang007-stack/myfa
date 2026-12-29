// Recheck IDs missing from the earlier trace. Input is an array of unit IDs.
import fs from 'node:fs';
import {newGame,hooks,act,strike,soulCost,stat} from '../game.js';
import {synergy,freeEquip,equipAll} from '../effects.js';
const read=n=>JSON.parse(fs.readFileSync(new URL('../data/'+n+'.json',import.meta.url)));
const cards=read('cards'),effects=read('effects'),abilities=read('abilities');
const ids=JSON.parse(fs.readFileSync(process.argv[2]||new URL('./conditional_ids.json',import.meta.url)));
const results={}, names=new Map();
for(const [id,d] of Object.entries(cards))if(d.t==='U'||d.t==='I')names.set(d.n+'|'+(d.rk||''),id);
const items=Object.entries(cards).filter(([,d])=>d.t==='I'&&d.n);
for(const id of ids){
 const rows=effects[id]||[],tr=[...new Set(rows.map(r=>r[0]))],hits=new Set(),errors=[];
 let attempts=0;
 const test=(label,fn)=>{
  attempts++;try{
   const S=newGame({cards,effects,abilities,decks:[0,1].map(()=>Array(45).fill(label==='deck'?id:'L00007')),seed:14});
   const [p,q]=S.players,H=hooks(S),c=id=>({id,k:S.uid++});
   S.phase='atk';S.attacker=0;if(label!=='deck')p.hand=[c(id),c('U00089'),c('M00015'),null,null,null];p.life=q.life=100;
   const start=S.log.length;
   if(fn(S,p,q,H,c)||S.log.slice(start).some(e=>e.id===id&&['skill','effect'].includes(e.e)&&e.n>0))hits.add(label);
  }catch(e){errors.push([label,e.message])}
 };
 if(tr.includes('on_discard'))test('discard',(S,p)=>{const t=JSON.stringify(p.soul);act(S,{t:'burn',h:0});return t!==JSON.stringify(p.soul)});
 for(const trigger of ['on_attack','on_defend','on_destroy','on_kill']){
  if(!tr.includes(trigger))continue;
  for(const target of ['U02976','U07336','U00089','U03166','U06841']){
   test(trigger,(S,p,q,H,c)=>{
    const u=H.summon(p,id,0,{}),v=H.summon(q,target,0,{});
    p.hand[0]=null;u.summonTurn=0;
    H.summon(p,id==='U07179'?id:'U00001',1,{});H.summon(q,id==='U03376'?id:'U00089',1,{});
    p.soul.t=4;u.kills=2;q.grave=[c('U00089')];p.grave=['M01714','M01717','M01732'].map(c);
    q.ench[0]=[{owner:1,card:c('E00007'),keep:2}];
    q.hand=[c('M00690'),null,null,null,null,null];
    u.base.ap=30;v.base={ap:15,dp:3,hp:30};
    v.st=[{name:'하급빙결',left:2,total:2,n:0}];u.flips=v.flips=[true,true,true,true,true];
    if(trigger==='on_destroy'){H.destroy(p,u,'battle',v)}
    else if(trigger==='on_defend')strike(S,q,v,p,u,'attack');
    else {if(trigger==='on_kill'){v.base.hp=1;v.base.dp=0}strike(S,p,u,q,v,'attack')}
   });if(hits.has(trigger))break;
  }
 }
 for(const n of [1,2])if(tr.some(t=>['turn_start','on_soul_cost','on_status_start'].includes(t)))test('terrain'+n,(S,p,q,H,c)=>{
  const u=H.summon(p,id,0,{});u.summonTurn=0;p.hand[0]=null;p.back=Array.from({length:n},()=>c('L00225'));
  const before=['ap','dp','hp'].map(k=>stat(u,k));soulCost(S);return before.some((v,i)=>stat(u,['ap','dp','hp'][i])!==v);
 });
 if(rows.some(r=>r[3]==='equip_rule'||r[0]==='on_equip'))test('equipment',(S,p,q,H)=>{
  const u=H.summon(p,id,0,{});p.hand[0]=null;
  return equipAll(S,u)&&freeEquip(S,u,{t:'I',lv:u.lv-1})&&!freeEquip(S,u,{t:'I',lv:u.lv});
 });
 const partners=new Set(rows.flatMap(r=>r[8]||[]).map(([name,rank])=>names.get(name+'|'+rank)).filter(Boolean));
 for(const r of rows)for(const m of r[1].matchAll(/(?:장착=|^)([^ ;=]+)(?: 장착|$)/g)){const x=names.get(m[1]+'|');if(x&&cards[x].t==='I')partners.add(x)}
 for(const r of rows)for(const [name,rank] of r[8]||[])if(!rank)for(const k of ['N','C','B','A']){const n=names.get(name+'|'+k);if(n)partners.add(n)}
 if(tr.includes('on_summon'))test('summon',(S,p)=>{
  p.soul={a:{암흑:30,불:30,물:30,숲:30,금속:30,대지:30,빛:30},t:100};
  act(S,{t:'summon',h:0,slot:0});return p.field[0]?.st.some(s=>s.name.endsWith('에카마엘'));
 });
 const aura=id==='U06295'?['U02271','애트리뷰트']:id==='U06679'?['U00005','트라이브']:
  ['U06120','U06122','U06124','U06126'].includes(id)?['U00089','에피소드오라']:null;
 if(aura)test('aura',(S,p,q,H)=>{
  const v=H.summon(p,aura[0],0,{});
  p.soul={a:{암흑:30,불:30,물:30,숲:30,금속:30,대지:30,빛:30},t:100};
  act(S,{t:'summon',h:0,slot:1});return v.st.some(s=>s.name.endsWith(aura[1]));
 });
 for(const r of rows)for(const [x,d] of items)if(r[1].split(/[ ;]/).includes('아이템='+d.n)||r[1].includes('='+d.n+' 또는')||r[1].endsWith('='+d.n))partners.add(x);
 for(const x of partners)test('partner',(S,p,q,H)=>{
  const u=H.summon(p,id,0,{});p.hand[0]=null;u.summonTurn=0;
  const v=cards[x].t==='U'?H.summon(p,x,1,{}):null;if(v)v.summonTurn=0;else H.equip(u,x);
  synergy(S,H);return [u,v].some(w=>w&&(w.mods.some(m=>['syn','aura'].includes(m.src))||w.gsk?.syn||w.synRate||w.coinAdd||w.synSym||w.coinEff));
 });
 if(id==='U03273')test('deck',(S,p)=>p.deck.length+p.hand.filter(Boolean).length===45&&[...p.deck,...p.hand].filter(Boolean).every(c=>c.id!==id&&cards[c.id].lv===1&&cards[c.id].t==='U'));
 if(!attempts)test("initial",(S,p,q,H)=>{H.summon(p,id,0,{});synergy(S,H)});
 results[id]={attempts,tr,hits:[...hits],errors};
}
console.log(JSON.stringify(results));
