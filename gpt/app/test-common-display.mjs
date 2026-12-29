import assert from 'node:assert/strict';
import fs from 'node:fs';
import {newGame,act,localHandUnitDisplay,liveSoulMarks,publicUnitDisplay} from '../../engine/game.js';
import {replayFrames} from './replay_frames.js';
const read=n=>JSON.parse(fs.readFileSync(new URL('../../engine/data/'+n+'.json',import.meta.url)));
const cards=read('cards'),S=newGame({cards,effects:read('effects'),abilities:read('abilities'),
  decks:[0,1].map(()=>Array(50).fill('L00007')),seed:42,options:{frontInsert:true}});
const [P,Q]=S.players;
S.phase='atk';S.attacker=0;
let units=0,compared=0;
for(const [id,d] of Object.entries(cards)){
  if(d.t!=='U')continue;
  const card={id,k:S.uid++,hset:{ap:5,dp:2,hp:9},hsym:{ap:'',dp:'',hp:''},hm:[{s:'ap',d:2}],
    hcoin:{dp:{op:'+',per:2,n:3}},hkills:4,gsk:{name:'테스트',atk:true,once:true},costAdd:1};
  P.hand=[card,{id,k:S.uid++},null,null,null,null];
  const before=structuredClone(P.hand),seq=S.uid;
  const view=localHandUnitDisplay(S,card);
  assert.deepEqual(view.stats.map(s=>s.value),[7,2,9],id);
  assert.deepEqual(view.souls,liveSoulMarks(S,card));
  assert.equal(view.skills.attack,'테스트');
  assert.match(view.changes.join(' '),/DP \+2C3/);
  assert.equal(view.kills,4);
  assert.equal(localHandUnitDisplay(S,P.hand[1]),null);
  assert.deepEqual(P.hand,before);assert.equal(S.uid,seq);units++;
}
const unit=P.hand[0];
unit.sealHand=true;delete unit.gsk;unit.costOv={t:0,a:{}};delete unit.costAdd;
const preview=localHandUnitDisplay(S,unit);
assert.equal(preview.skills.attack,'봉쇄');
assert.equal(unit.sealHand,true);
P.soul={t:99,a:{}};
act(S,{t:'summon',slot:0,h:0});
assert.equal(unit.sealHand,undefined);
assert.equal(publicUnitDisplay(P.field[0],S).kills,preview.kills);
Q.hand[0]={...unit,k:S.uid++};
assert.equal(localHandUnitDisplay(S,Q.hand[0]),null);
const land={id:'L00007',k:S.uid++,prodOv:{t:4,a:{물:2}}};
P.back=[land];
const board=act(S,{t:'ready'},{captureReplay:true})[0].board;
land.prodOv.a.물=9;P.back.length=0;
assert.deepEqual(board[0].back[0].production,{t:4,a:{물:2}});
assert.ok(board.every(p=>!('hand' in p)));
assert.ok(S.log.every(e=>!('board' in e)));
for(const [id,d] of Object.entries(cards)){
  if(!d.cost)continue;
  const before={id,k:1,costOv:{t:4,a:{물:2,불:1}}};
  const copies=[{...before,k:2},null];
  const frames=(patch,event={e:'effect'})=>{
    const events=[{...event,board:[]}],hands=new WeakMap([[events,[before,...copies]],[events[0].board,[...copies,{...before,...patch}]]]);
    return replayFrames(events,cards,hands);
  };
  assert.equal(frames({costOv:{t:4,a:{불:1,물:2}}}).length,0);
  assert.equal(frames({k:3,costAdd:1}).length,0);
  assert.match(frames({costAdd:-2})[0].info,/총 4 → 2/);
  assert.equal(frames({costAdd:-2},{e:'handFx',p:0,id}).length,1);
  assert.match(frames({costAdd:1})[0].info,/총 4 → 5/);
  assert.match(frames({costOv:{t:4,a:{}}})[0].info,/속성 .* → 없음/);
  assert.match(frames({costOv:{t:4,a:{빛:3}}})[0].info,/속성 .* → 빛 3/);
  if(d.t==='U')assert.match(frames({hup:1})[0].info,/유지비/);
  compared++;
}
console.log({units,compared});
