// Compare matching runs. A registry hit is evidence of an alternate path, not proof of its effect.
import fs from 'node:fs';
import { AURA } from '../data/aura-units.js';
import { AFF } from '../data/affinity.js';
import { ITEM_SKILL } from '../data/item-skills.js';
const read=p=>JSON.parse(fs.readFileSync(p));
const [oldPath,newPath,out]=process.argv.slice(2);
const a=read(oldPath),b=read(newPath);
if(JSON.stringify(a.scope)!==JSON.stringify(b.scope)||a.runtime.attempts!==b.runtime.attempts||!a.runtime.attempts)throw Error('Run both audits with matching scope');
const unique=L=>[...new Set(L)];
const routes=id=>{
  if(['I00516','I00576'].includes(id))return '그림 변경 수정 및 재현 통과';
  if(['I00256','I01002','I01079','I01109','I01144'].includes(id))return '장착 유닛 쪽 상성 행';
  if(ITEM_SKILL[id])return '아이템 기술표 등록';
  if(AURA[id])return '오라 표 등록';
  if(id!=='U06730'&&AFF[id])return '상성 표 등록';
  return ({U02976:'린 쪽 처치 기술',U06730:'듀얼 소각 공통 처리',U06836:'필드 수 표기',U06841:'핸드 수 표기',L00225:'에카마엘 지형 설명 확인 필요'})[id]||'별도 확인';
};
const byPath={};
for(const id of unique(a.static.rowCandidates.filter(x=>!x.custom).map(x=>x.id)))(byPath[routes(id)]??=[]).push(id);
const key=e=>JSON.stringify([e.id,e.side,e.group,e.op,e.reason]);
function diff(left,right){
  const counts=new Map();
  for(const e of right)counts.set(key(e),(counts.get(key(e))||0)+1);
  return left.filter(e=>{const n=counts.get(key(e));if(!n)return true;counts.set(key(e),n-1);return false;});
}
const prior=a.runtime.skips,now=b.runtime.skips;
const remaining={};
for(const e of now){
  const group=e.id[0]+' / '+e.op+' / '+e.reason;
  const v=remaining[group]??={events:0,ids:[]};v.events++;if(!v.ids.includes(e.id))v.ids.push(e.id);
}
const summary={before:prior.length,after:now.length,beforeCards:unique(prior.map(x=>x.id)).length,afterCards:unique(now.map(x=>x.id)).length,
  removed:diff(prior,now).length,added:diff(now,prior).length,attempts:b.runtime.attempts,completed:b.runtime.completed,errors:b.runtime.errors.length};
fs.writeFileSync(out,JSON.stringify({summary,byPath,remaining,added:diff(now,prior),removed:diff(prior,now)},null,2)+'\n');
console.log(summary,Object.fromEntries(Object.entries(byPath).map(([k,v])=>[k,v.length])));
