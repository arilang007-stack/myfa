import assert from 'node:assert/strict';
import fs from 'node:fs';
import {newGame,hooks,act,strike} from '../game.js';
const read=n=>JSON.parse(fs.readFileSync(new URL('../data/'+n+'.json',import.meta.url)));
const cards=read("cards"),effects=read("effects"),abilities=read("abilities");
// Every partner, wrong partner, no item. Test new and existing statuses, including counterattacks.
const failures=[];
for(let i=0;i<7;i++)for(let j=-1;j<7;j++)for(const kill of [false,true])for(const stack of [false,true])for(const kind of ['attack','counter']){
 const id='U0'+(6958+i),item=j<0?null:'I0'+(1465+j);
 const S=newGame({cards,effects,abilities,decks:[0,1].map(()=>Array(45).fill('L00007')),seed:14});
 S.phase='atk';S.attacker=0;const [p,q]=S.players,H=hooks(S);
 const u=H.summon(p,id,0,{}),v=H.summon(q,'U00089',0,{});
 u.summonTurn=0;p.soul={a:{암흑:30,불:30,물:30,숲:30,금속:30,대지:30,빛:30},t:100};
 if(item){
  p.hand=[{id:item,k:S.uid++},null,null,null,null,null];act(S,{t:'item',h:0,slot:0});
  assert.equal(u.item.id,item);
 }
 const left=name=>u.st?.find(s=>s.name===name)?.left||0;
 if(stack)u.st=['키스멧','카르마'].map(name=>({name,left:2,total:3,n:1,src:null,eid:null}));
 const before=left('키스멧'),karma=left('카르마');
 u.base.ap=30;v.base={ap:1,dp:0,hp:kill?1:100};
 strike(S,p,u,q,v,kind);
 const delta=left('키스멧')-before;
 if(left('카르마')-karma!==(kill&&item?1:0)||!!v.dead!==kill||delta!==(kill?(j<0?2:i===j?3:0):0))failures.push({id,item,kill,delta,kind,stack,karma:left('카르마')-karma,dead:!!v.dead});
}
assert.deepEqual(failures,[]);
// Natural Karma Attack remains independent of equipped-item dispatch.
for(const id of ['U03589','U03592','U03594']){
 const S=newGame({cards,effects,abilities,decks:[0,1].map(()=>Array(45).fill('L00007')),seed:14});
 const [p,q]=S.players,H=hooks(S),u=H.summon(p,id,0,{}),v=H.summon(q,'U00089',0,{});
 u.base.ap=30;v.base={ap:1,dp:0,hp:1};strike(S,p,u,q,v,'attack');
 assert.equal(u.st.find(s=>s.name==='카르마')?.left,1,id);
 assert.ok(!u.st.some(s=>s.name==='키스멧'));
}
console.log("448 paired combat cases and 3 natural Karma attacks passed");
