import assert from 'node:assert/strict';
import {describeState,statePopupPosition} from './state_info.js?v=20261231-state96';
const u={st:[{name:'중급중독',left:2}]};
const d=describeState({},u,{name:'중급중독',left:2});
assert.equal(d.duration,'남은 2턴');assert.equal(d.details[0].effect,'HP 3 감소');assert.equal(d.verified,true);
u.st[0].left=0;assert.equal(describeState({},u,{name:'중급중독',left:null}).duration,'이번 턴까지');
u.st[0].left=Infinity;assert.equal(describeState({},u,{name:'중급중독',left:null}).duration,'지속');
assert.equal(describeState({},u,{name:'검증없는상태',left:1}).verified,false);
const S={effects:{M00001:[['on_magic','','enemy','apply_status','status=중급중독','n_turns:2','X1'],['on_status_start','','self','modify_stats','hp=-5','n_turns:1','X1']]}};
u.st[0]={name:'중급중독',left:1,src:'M00001',eid:'X1'};
assert.match(describeState(S,u,{name:'중급중독',left:1}).details[0].effect,/HP 5 감소/);
for(const x of [0,200,850,1000])for(const y of [0,350,690]){
 const pos=statePopupPosition({left:x,right:x+100},{top:y,height:20},330,150,1200,720);
 assert.ok(pos.x>=9&&pos.x+330<=1191&&pos.y>=9&&pos.y+150<=711);
}
assert.equal(statePopupPosition({left:900,right:1050},{top:300,height:20},330,150,1200,720).side,'left');
console.log('State info: actual duration, common/DB text, unknown fallback, card-edge position and bounds passed.');
