// 섀도우 있는 유닛 전체의 글과 실제 동작을 같은 것끼리 묶어 /tmp/shadow.txt에 적음 (1분)
import {observeU,txt} from './observe_unit.mjs';import * as C from './core.mjs';import fs from 'fs';
const S=C.scene({});const g={};
for(const id in C.cards){if(id[0]!=='U'||!C.DB[id]||!(S.ab[id]?.sh||[]).length)continue;
 const t=txt(id);const nm=C.cards[id].n;const P=t.replaceAll(nm,'@').split(/(?=[★☆▶※◆]|(?:섀도우|새도우)\s?(?:스킬|오라|쉬프트|펌핑))/);const key=P.filter(s=>/섀도우|새도우/.test(s));
 const nms=[...key.join('').matchAll(/([가-힣]+)\s?상태/g)].map(m=>m[1]).filter(w=>w.length>1);
 const segs=P.filter(s=>/섀도우|새도우/.test(s)||nms.some(w=>s.replace(/^[★☆▶※]\s*/,'').startsWith(w))).join('').replace(/해당 유닛은 /g,'');
 const R=observeU(id).res.filter(x=>/^섀도우/.test(x[0])).map(x=>[x[0].replace('섀도우',''),x[1].replaceAll(nm,'@')]);let r='';
 for(let i=0;i<R.length;i+=2)r+=`  =${R[i][0].replace(' 1번째','')}: ${R[i][1]}${R[i+1][1]===R[i][1]?'':' // '+R[i+1][1]}\n`;
 const k=segs+'\n'+r;(g[k]||=[]).push(id+nm);}
const L=Object.entries(g).sort((a,b)=>b[1].length-a[1].length);
fs.writeFileSync('/tmp/shadow.txt',L.map(([k,v])=>`#${v.length} ${v.slice(0,3).join(' ')}\n${k}`).join('\n\n'));
console.log(L.length,fs.statSync('/tmp/shadow.txt').size);
