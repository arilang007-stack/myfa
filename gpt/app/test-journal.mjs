import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {logCardId,resultFacts} from './ux_feedback.js';
const app=readFileSync(new URL('./app.js',import.meta.url),'utf8');
const section=(a,b)=>app.slice(app.indexOf(a),app.indexOf(b,app.indexOf(a)));
const nodes={};
function mk(tag,className='',label=''){
  return {tag,className,label,dataset:{},children:[],setAttribute(k,v){this[k]=v},
    addEventListener(k,f){this[k]=f},replaceChildren(...c){this.children=c},
    get textContent(){return [this.label,...this.children.map(c=>c.textContent)].join(' ')}};
}
const $=k=>nodes[k]??=mk(k);
const put=(el,...kids)=>el.children.push(...kids);
const btn=(label,click,cls)=>Object.assign(mk('button',cls,label),{click});
const cards={m:{n:'공개 마법',t:'M'},secret:{n:'비공개 카드',t:'M'},land:{n:'지형',lp:1},u:{t:'U'}};
const log=Array.from({length:24},(_,i)=>({e:'hit',slot:0,p:1,dmg:i}));
log.push({e:'turn',turn:2,attacker:1},{e:'status',p:1,slot:0,name:'중독',turns:2},
  {e:'magicSet',id:'secret',p:1},{e:'magic',id:'secret',p:1,hidden:true},
  {e:'magic',id:'m',p:0},{e:'destroy',id:'u',p:1});
const S={players:[{life:8},{life:0}],winner:0,cards,log,turn:2};
const vars={S,mk,$,put,btn,img:id=>mk('img','',id),who:p=>p?'상대':'나',name:id=>cards[id].n,
  boardMode:()=>false,refreshOverview(){},cardNoteLines:()=>[],cardNotes:{},cardEffectText:{},
  logCardId,resultFacts,productionText:p=>p,positionCardInfo(){},restart(){},start(){}};
const api=new Function(...Object.keys(vars),'let uxLogSelection,statePopupKey,replaying=true,replayLogLimit=28;'+
  section('function eventText(', 'function stopReplay(')+section('function visibleBattleLog(', 'function enemySpells(')+
  section('function terrainSummary(', 'function terrainTile(')+
  'function resultView(){const root={};'+section("const result=$('result');result.hidden", 'applyFeedback(root,before);')+
  '}return {updateBattleLog,turnGroups,terrainSummary,resultView,finish(){replaying=false}}')(...Object.values(vars));
api.updateBattleLog();
assert.doesNotMatch($('events').textContent,/공개 마법|비공개 카드|secret/);
assert.equal(api.turnGroups(log,'전투')[1].rows.length,24);
assert.equal(api.turnGroups(log,'상태')[0].rows.length,1);
api.finish();api.updateBattleLog();
$('log-tabs').children[2].click();
assert.match($('log-detail').textContent,/공개 마법/);
assert.doesNotMatch($('events').textContent,/비공개 카드|secret/);
$('log-tabs').children[4].click();
assert.equal($('log-detail').hidden,true);
assert.match($('events').textContent,/없습니다/);
api.terrainSummary(null,{p:0,i:0},{id:'land',lpOv:0},'무 2',false);
assert.match($('state-info-list').textContent,/생산 무 2 LP 소모 없음/);
S.phase='over';
for(const [winner,title] of [[0,'승리'],[1,'패배'],[null,'무승부']]){
  S.winner=winner;api.resultView();
  assert.ok($('result').textContent.includes(title));
  assert.match($('result').textContent,/전투 턴\s+2\s+상대 유닛 파괴\s+1\s+내 마법 사용\s+1/);
}
console.log('PASS journal privacy, replay cutoff, full history, filters, terrain LP, three outcomes and counts');
