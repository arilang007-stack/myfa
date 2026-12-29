import fs from 'node:fs';
import assert from 'node:assert/strict';
import {newGame,hooks,act,stat,soulCost} from '../game.js';
import {runEffects} from '../effects.js';
const read=n=>JSON.parse(fs.readFileSync(new URL('../data/'+n+'.json',import.meta.url)));
const cards=read('cards'),effects=read('effects'),abilities=read('abilities');
function fresh(){
 const S=newGame({cards,effects,abilities,decks:[0,1].map(()=>Array(50).fill('L00007')),seed:34});
 S.phase='atk';S.attacker=0;const [p,q]=S.players;p.life=q.life=100;
 p.soul={a:{암흑:30,불:30,물:30,숲:30,금속:30,대지:30,빛:30},t:100};
 p.hand.fill(null);q.hand.fill(null);return {S,p,q,H:hooks(S),c:id=>({id,k:S.uid++})};
}
const stats=u=>[stat(u,'ap'),stat(u,'hp')];
for(const id of ['U03056','U06686','U00089']){
 const {S,p,q,c}=fresh();p.hand[0]=c(id);act(S,{t:'summon',h:0,slot:0});const u=p.field[0];
 q.back=[c('L00225')];p.back=[];const base=stats(u);
 for(const n of [0,1,2,1,0]){
  p.back=[c('L00225'),c('L00121')].slice(0,n);soulCost(S);S.turn++;
  assert.deepEqual(stats(u),id==='U00089'||n===0?base:[base[0]+(n%2),base[1]+(n===2?1:0)],id+' '+n);
 }
}
{
 const {S,p,q,H}=fresh();const a=H.summon(p,'U00089',0,{}),b=H.summon(p,'U00566',1,{}),enemy=H.summon(q,'U06841',0,{});
 const old=[stats(a),stats(b)];runEffects(S,H,'M01477',0,['activated'],{src:'M01477'});
 assert.deepEqual([stats(a),stats(b)],old.map(([ap,hp])=>[ap+2,hp+1]));
}
