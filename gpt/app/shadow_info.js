// Player-facing shadow information. No action validation or effect execution here.
import { formatStatusRow } from './state_info.js?v=20261231-statewords101';

const normalize=s=>String(s??'').replace(/[\s·ㆍ]/g,'');
const kindNorm=s=>normalize(s).replace('시프트','쉬프트');
const shadowWord='(?:섀도우|새도우|쉐도우)\\s*(스킬|오라|쉬프트|시프트|펌핑|능력)?';
const headRe=new RegExp(shadowWord,'i');
const generic=/가지고\s*있습니다|보유하고\s*있습니다|섀도우.+\d\s*종(?:을|의)|아이콘을?\s*클릭하여\s*사용/;
const introPrefix=/^(?:해당|이|본)?\s*(?:유닛|카드)[은는이가]?\s*$/;
const cleanSpace=s=>s.replace(/\s+/g,' ').trim();
const costGlyph=/[○●◯◎]/;
function cleanEffect(s){
  return cleanSpace(String(s||''))
    .replace(/^[\s:：,.\-–—]+/,'')
    .replace(/^(?:[○●◯◎]\s*)+(?:\+\s*(?:[○●◯◎]\s*)+)?[\s:：,.\-–—]*/,'')
    .replace(/^[\s:：,.\-–—]+/,'')
    .replace(/\s*[-–—]?\s*비용\s*[:：]\s*[^.。]+(?=\.|$)/g,'')
    .replace(/\.{2,}/g,'.').trim();
}
function candidates(raw){
  const segments=String(raw||'')
    .replace(/([^\n])([▶☆◆※]|●(?=\s*(?:섀도우|새도우|쉐도우))|★(?=\s*[가-힣A-Za-z][가-힣A-Za-z0-9\s·/()]{0,24}[:：]))/g,'$1\n$2')
    .split(/\r?\n/);
  const lines=[];
  for(const segment of segments){
    const line=segment.trim();if(!line)continue;
    const previous=lines.at(-1)||'',m=headRe.exec(line),p=headRe.exec(previous);
    if(p&&p.index<43&&!m&&!/^[▶☆★◆]|^[가-힣A-Za-z][가-힣A-Za-z0-9\s·/()]{0,24}[:：]/.test(line)){
      lines[lines.length-1]=previous+' '+line;
    }else lines.push(line);
  }
  const results=[];
  for(let line of lines){
    line=line.trim().replace(/^[▶☆★※◆●]\s*/,''); if(!line)continue;
    // Match headings, not introductory sentences that merely mention shadow.
    const m=headRe.exec(line);if(!m||m.index>42)continue;
    const prefix=line.slice(0,m.index).trim();
    if(introPrefix.test(prefix)||generic.test(line))continue;
    let rest=line.slice(m.index+m[0].length).trim();
    let label=prefix.replace(/[\s(（]+$/,'').replace(/형$/,'').trim();
    if(/[)）]$/.test(prefix))label='';
    const par=rest.match(/^[（(]([^()（）]*)[)）]/);
    if(par){
      const inner=par[1].split(/[,，]/)[0].trim();
      if(inner&&!costGlyph.test(inner)&&!/\d+\s*(?:속성|무)?소울/.test(inner))label=inner;
      rest=rest.slice(par[0].length).trim();
    }else if(/^[)）]/.test(rest))rest=rest.slice(1).trim();
    // Most headings end at a colon; cost glyphs/label preceding it are not effects.
    const sep=rest.search(/[:：]/);
    if(sep>=0&&sep<55){
      const head=rest.slice(0,sep).trim();
      const candidateLabel=head.replace(/^[\s,\-–—]+/,'').replace(/[（(][○●◯◎\s+]+[)）]/g,'').trim();
      if(!label&&candidateLabel&&!costGlyph.test(candidateLabel)&&!/비용|소울/.test(candidateLabel)&&candidateLabel.length<24)label=candidateLabel;
      rest=rest.slice(sep+1);
    }else{
      // For "섀도우스킬(이름) - ○○. 효과" the tail begins immediately.
      rest=rest.replace(/^[\s,\-–—]+/,'');
    }
    const description=cleanEffect(rest);
    if(!description||generic.test(description)||/^(?:오라|스킬|쉬프트|펌핑)?\s*(?:를|을)?\s*가지고\s*있/.test(description))continue;
    // A heading without effect is not evidence for a description.
    if(description.length<4)continue;
    results.push({label,kind:kindNorm(m[1]),description});
  }
  return results;
}
function resolveNotes(shadows,raw){
  const list=candidates(raw);
  const used=new Set(),resolved=shadows.map((sh,k)=>{
    const n=normalize(sh.n);
    if(!n)return null;
    const hits=list.map((v,i)=>({v,i})).filter(({v})=>(normalize(v.label)===n||normalize(v.label)===n+'부여'||(n.length>=2&&normalize(v.label).endsWith(n))));
    if(hits.length!==1||used.has(hits[0].i))return null;
    used.add(hits[0].i);return hits[0].v;
  });
  // Only use positional association when remaining counts and known kinds
  // agree. Never reuse a paragraph for a different named ability.
  // When an unnamed ability has a unique kind in both lists, use that kind
  // rather than assuming its UI order matches its printed order.
  for(let k=0;k<shadows.length;k++){
    if(resolved[k]||(shadows[k].n&&!/소울/.test(shadows[k].n))||!shadows[k].kind)continue;
    const kind=kindNorm(shadows[k].kind);
    if(shadows.filter((sh,j)=>!resolved[j]&&(!sh.n||/소울/.test(sh.n))&&kindNorm(sh.kind)===kind).length!==1)continue;
    const hits=list.map((v,i)=>({v,i})).filter(({v,i})=>!used.has(i)&&v.kind===kind);
    if(hits.length===1){resolved[k]=hits[0].v;used.add(hits[0].i);}
  }
  const rest=list.map((v,i)=>({v,i})).filter(x=>!used.has(x.i));
  const pending=resolved.map((v,k)=>v?null:k).filter(k=>k!=null);
  if(rest.length===pending.length&&pending.every((k,j)=>{
    const sh=shadows[k],v=rest[j].v;
    return (!sh.n||!v.label||normalize(sh.n)===normalize(v.label))&&
      (!sh.kind||!v.kind||kindNorm(sh.kind)===v.kind);
  }))pending.forEach((k,j)=>{resolved[k]=rest[j].v;});
  return resolved;
}
// Confirmed implementation differs from the older printed DB for this card.
// Its custom function and permanent-hand change helper are authoritative.
const verified=Object.freeze({
  U07336:[
    '장착 아이템을 삭제합니다. 유지비가 있으면 무소울 1개를 NCS로 영구 전환합니다. 원본 기준 공격력·체력 +2 (이번 턴). 장착 아이템이 없으면 효과 없음.',
    '내 핸드 유닛·아이템의 소환 소울 1 영구 감소 (무소울부터, 최소 1소울).'
  ]
});
export function describeShadows(id,shadows,entry,effects){
  const raw=Array.isArray(entry)?entry[0]:entry;
  const notes=resolveNotes(shadows,raw);
  return shadows.map((sh,k)=>{
    const note=notes[k],exact=verified[id]?.[k];
    const title=(sh.n&&!/^(?:자신속성|\d+속성|무)\s*\d*\s*소울$/.test(sh.n)?sh.n:'')||note?.label||(sh.kind?'섀도우'+sh.kind:'섀도우')+(shadows.length>1?' '+(k+1):'');
    if(exact)return {title:id==='U07336'?['아이템 삭제','소환 소울 감소'][k]:title,description:exact,source:'verified'};
    if(note)return {title,description:note.description,source:'note'};
    const rows=(sh.rows||[]).map(i=>effects?.[i]).filter(r=>Array.isArray(r)&&r[0]==='activated');
    const parts=rows.map(r=>{
      const result=formatStatusRow(r);
      const condition=result.condition.replace(/^상태 발동 시(?: · )?/,'');
      return [result.effect,condition].filter(Boolean).join(' · ');
    });
    return {title,description:parts.length?'DB 효과 참고: '+parts.join('\n'):'개별 효과 설명 확인 중입니다.',source:parts.length?'rows':'missing'};
  });
}
export function shadowCostLabel(cost){
  if(!cost)return '소울 비용 미확정';
  const attrs=Object.entries(cost.a||{}).filter(([,n])=>n>0).map(([k,n])=>k+' '+n);
  return (cost.t===0?'소울 소모 없음':'소울 '+cost.t+' 소모')+(attrs.length?' ('+attrs.join(' · ')+' 포함)':'');
}
export function shadowAvailability({action,open,cost,sh,u,k,soul,ready,payable,busy,failed}){
  if(action)return '사용 가능';
  if(failed)return '대전 오류';
  if(busy)return '처리 중';
  if(u.noAbility)return '능력 제거됨';
  if(sh.nr&&u.shUse?.[k])return '이번 턴 사용함';
  if(!sh.c||!cost)return '비용 미확정';
  if(!ready)return '내 준비 단계에 사용';
  if(!open)return '사용 불가';
  if(!payable){
    const shortages=[];
    if(soul.t<cost.t)shortages.push('소울 '+(cost.t-soul.t)+' 부족');
    for(const [attr,n] of Object.entries(cost.a||{})){
      const deficit=n-(soul.a?.[attr]||0);
      if(deficit>0)shortages.push(attr+' 소울 '+deficit+' 부족');
    }
    return shortages.join(' · ')||'소울 부족';
  }
  return '사용 불가';
}
