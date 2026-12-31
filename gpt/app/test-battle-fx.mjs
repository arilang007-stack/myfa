import assert from 'node:assert/strict';
import {replayFrames} from './replay_frames.js';
const defs={m:{n:'물 마법',t:'M',at:'물'},e:{n:'인챈트',t:'E',at:'암흑'},u:{n:'유닛',t:'U',at:'빛'}};
const a={id:'u',p:0,slot:0,stats:[3,1,5]},b={id:'u',p:1,slot:0,stats:[2,1,4]};
const frames=replayFrames([
 {e:'phase',phase:'battle'},{e:'magic',id:'m',p:0,slot:0},
 {e:'enchant',id:'e',owner:1,field:0,slot:0},
 {e:'hit',p:0,source:b,target:a,dmg:2,kind:'counter'},
 {e:'hit',p:1,source:a,target:b,dmg:0,kind:'attack'},
 {e:'direct',p:1,source:a,life:-3},
 {e:'destroy',p:1,id:'u',slot:0},
 {e:'magicMade',p:1,id:'m',slot:0},
 {e:'phase',phase:'battleEnd'},{e:'magic',p:0,id:'m',slot:0}
],defs);
assert.equal(frames.length,8);
assert.deepEqual(frames.map(f=>f.fx?.type),['start','cast','enchant','hit','hit','direct','destroy',undefined]);
assert.equal(frames[1].fx.attribute,'물');assert.equal(frames[2].fx.attribute,'암흑');
assert.deepEqual(frames[3].fx,{type:'hit',source:1,target:0,damage:2,stat:'HP',counter:true});
assert.equal(frames[4].fx.damage,0);
assert.equal(frames[5].fx.damage,3);assert.equal(frames[5].fx.stat,'LIFE');
assert.equal(frames[7].cards[0].id,null);assert.equal(frames[7].cards[0].hidden,true);
assert.ok(!JSON.stringify(frames[7]).includes('물 마법'));
console.log('전투 효과 순서·속성·실제 피해·숨은 카드 보호 통과');
