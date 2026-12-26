// node gpt/edge_cases.mjs 또는 node gpt/edge_cases.mjs magic M00027 1
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';

const [group, filter, variant] = process.argv.slice(2);
const groups = ['limits','empty','destroy','chain','magic','shadow'];
if (!group) {
  for (const name of groups) {
    const r = spawnSync(process.execPath, [fileURLToPath(import.meta.url),name],
      {stdio:'inherit',timeout:120000,killSignal:'SIGKILL'});
    if (r.status!==0) {
      console.error(name,r.error?.message || r.signal || r.status);
      process.exitCode=1;
    }
  }
} else {
  assert(groups.includes(group));
  const G = await import('../engine/game.js');
  const E = await import('../engine/effects.js');
  const {handAdd} = await import('../engine/hand.js');
  const db = Object.fromEntries(['cards','effects','abilities'].map(k =>
    [k,JSON.parse(readFileSync(new URL('../engine/data/'+k+'.json',import.meta.url)))]));
  const base = G.newGame({...db,seed:1,decks:[0,1].map(()=>Array(50).fill('U02910'))});
  let S,P,Q,H,checked=0;
  const card = id => ({id,k:S.uid++});
  const summon = (p,i,id='U02910') => H.summon(p,id,i,{});
  function reset(mode=0) {
    S={...base,log:[],players:structuredClone(base.players),turn:3,phase:'atk',attacker:0};
    [P,Q]=S.players;
    H=G.hooks(S);
    for (const p of S.players) {
      p.deck=[];
      p.hand=['U02910','I00001','M00027','L00011','U02910','U02910'].map(id=>mode===2?null:card(id));
      if(mode===1) for(let i=p.i?0:1;i<5;i++) summon(p,i);
    }
  }
  function cast(id) {
    S.inBattle=true;
    P.field[0]={kind:'M',card:card(id),slot:0,lv:S.cards[id].lv,owner:0,acted:false};
    G.fireMagic(S,P,P.field[0]);
    S.inBattle=false;
  }
  function check() {
    for(const p of S.players) {
      assert.equal(p.hand.length,6);
      assert.equal(p.field.length,5);
      p.field.forEach((u,i)=>{ if(u){assert.equal(u.slot,i);assert.notEqual(u.kind,'X');} });
    }
    assert.equal(S.casting||0,0);
    assert.equal(S.fxDepth||0,0);
    checked++;
  }
  if(group==='limits'){
    reset(1);
    summon(P,0);
    P.soul={a:{불:10},t:10};
    const before=P.hand.slice(), line=P.field.slice();
    assert(!G.legalActions(S).some(a=>['summon','magic'].includes(a.t)));
    assert.equal(summon(P,2),null);
    assert.equal(handAdd(P,card('U02910')),-1);
    assert.deepEqual(P.hand,before);
    assert.deepEqual(P.field,line);
    check();
  } else if(group==='empty'){
    for(const both of [false,true]){
      reset();
      P.hand[0]=null;
      if(both) Q.hand[0]=null;
      G.act(S,{t:'ready'});
      G.act(S,{t:'ready'});
      assert.equal(S.phase,'over');
      assert.equal(S.log.at(-1).why,'nodraw');
      assert.equal(S.winner,both?0:1);
      check();
    }
  } else if(group==='destroy'){
    reset(1);
    const victims=S.players.flatMap(p=>p.field.filter(Boolean).map(u=>u.card.k));
    cast('M00027');
    assert.equal(victims.length,9);
    const grave=S.players.flatMap(p=>p.grave.map(c=>c.k));
    for(const k of victims) assert.equal(grave.filter(v=>v===k).length,1);
    assert.equal(S.log.filter(e=>e.e==='destroy').length,9);
    check();
  } else if(group==='chain'){
    reset();
    const a=summon(P,0,'U05400'), b=summon(Q,0,'U05400');
    H.destroy(P,a,'skill',b);
    assert.deepEqual(S.log.filter(e=>e.e==='destroy').map(e=>e.why),['skill','effect']);
    assert.equal(S.depth,0);
    check();
    reset();
    const first=summon(P,0);
    summon(P,1); summon(P,2);
    H.equip(first,'I01649');
    assert.equal(P.field.filter(u=>u?.item?.id==='I01649').length,2);
    check();
  } else {
    // 0은 가득 찬 핸드, 1은 필드도 가득 참, 2는 빈 핸드. 덱은 모두 비운다.
    // 마법은 배치 후 발동 지점을 직접 호출하고 섀도우는 합법 행동만 사용한다.
    for(const id of Object.keys(group==='magic'?db.cards:base.ab)){
      if(filter && filter!==id) continue;
      if(db.cards[id]?.t!==(group==='magic'?'M':'U')) continue;
      const keys=group==='magic'?[0]:Object.keys(base.ab[id].sh||[]).map(Number);
      for(const k of keys) for(const mode of [0,1,2]){
        if(variant!=null && +variant!==mode) continue;
        try {
          reset(mode);
          if(group==='magic') cast(id);
          else {
            const u=summon(P,0,id);
            P.soul={a:{[db.cards[id].at]:10},t:10};
            if(!E.shadowOpen(S,u,k)||!G.canPay(P,E.shadowCost(S,u,k))) continue;
            G.act(S,{t:'shadow',slot:0,k});
          }
          check();
        } catch(e) {
          console.error(group,id,mode,'k',k,e);
          process.exitCode=1;
        }
      }
    }
    assert(checked>0,'실행 대상 없음');
  }
  console.log(group,'검사 통과',checked);
}
