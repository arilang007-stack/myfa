// Display only: descriptions of common engine statuses, never a second rule engine.
// Prefer an unambiguously linked DB effect row for card-specific variants.
const normal = s => String(s||'').replace(/\s+/g,'').replace(/상태$/,'');
const common = Object.freeze({
  "허약": "받는 데미지 2배",
  "하급중독": "AP 1 감소 · DP 1 감소 · HP 1 감소",
  "중급중독": "HP 3 감소",
  "상급중독": "AP 1 감소 · DP 2 감소 · HP 4 감소",
  "하급블라인드": "AP 2 감소",
  "중급블라인드": "AP 4 감소",
  "하급분노": "AP 4 증가 · DP 2 감소",
  "중급분노": "AP 3 증가 · HP 3 증가 · DP 2 감소",
  "하급저주": "코인 확률 20%p 감소",
  "중급저주": "코인 확률 30%p 감소",
  "하급행운": "코인 확률 20%p 증가",
  "중급행운": "코인 확률 30%p 증가",
  "하급강화": "AP 2 증가",
  "중급강화": "AP 2 증가 · HP 2 증가 · DP 1 증가",
  "상급강화": "AP 1 증가 · DP 1 증가 · HP 1 증가 · 코인 확률 10%p 증가 · 코인 개수 1 증가",
  "석화": "AP 0으로 변경 · DP 1 증가",
  "폴리모프": "AP 0으로 변경 · DP 0으로 변경 · HP 2로 변경",
  "휴식": "HP 2 증가",
  "하급생명회복": "HP 1 증가",
  "중급생명회복": "HP 2 증가",
  "상급생명회복": "HP 4 증가 · 체력 코인 1 증가",
  "하급스트랭스": "AP 1 증가 · HP 1 증가",
  "코인증여": "코인 개수 2 증가",
  "행동불능": "행동 불능",
  "스턴": "AP 2 감소 · DP 1 감소 · HP 2 감소 · 공격 기술: 혼란공격",
  "드림워터": "HP 3 증가",
  "화염": "AP 1 감소 · DP 1 감소 · HP 1 감소",
  "램프": "AP 2 감소 · DP 2 증가",
  "공격증폭": "AP 4 증가",
  "체력증폭": "HP 3 증가",
  "뱀피릭": "공격 기술: 흡혈확산 · 종족: 뱀파이어",
  "테디어스": "코인 확률 20%p 증가 · 공격 기술: 솔감소",
  "마력약화": "아군 핸드 마법·인챈트 수만큼 AP·HP 감소",
  "마력강화": "아군 핸드 마법·인챈트 수만큼 AP·HP 증가",
  "하급빙결": "AP 2 감소 · DP 2 증가 · HP 2 감소",
  "중급빙결": "AP 3 감소 · DP 3 증가 · HP 3 감소",
  "상급빙결": "AP 4 감소 · DP 4 증가 · HP 4 감소",
  "하급석화": "AP 0으로 변경 · DP 1 증가",
  "프리즈": "AP 0으로 변경 · DP 0으로 변경",
  "만취": "AP 3 감소 · DP 2 감소 · HP 1 증가 · 코인 확률 20%p 증가",
  "중급스트랭스": "AP 2 증가 · HP 2 증가",
  "상급스트랭스": "AP 3 증가 · HP 3 증가",
  "중급스트렝스": "AP 2 증가 · HP 2 증가",
  "상급스트렝스": "AP 3 증가 · HP 3 증가",
  "하급스트렝스": "AP 1 증가 · HP 1 증가",
  "라이즈업": "공격 기술: 라이즈업",
  "야수화": "특성: 야수",
  "마법화": "특성: 마법",
  "망각": "특수 공격·방어 기술 및 기존 코인 1개 억제",
  "하급오오라": "HP 2 증가",
  "중급오오라": "AP 2 증가",
  "상급오오라": "AP 1 증가 · HP 1 증가",
  "하급포춘": "코인 확률 20%p 증가",
  "하급트라이브": "AP 1 증가 · HP 1 증가",
  "리더쉽": "AP 1 증가 · HP 1 증가",
  "애트리뷰트": "AP 1 증가 · HP 1 증가",
  "레전드오라": "AP 1 증가 · HP 1 증가",
  "아티스트오라": "AP 1 증가 · HP 1 증가",
  "듀얼": "AP 1 증가 · DP 1 증가 · HP 1 증가",
  "황제의위엄": "AP 2 증가 · HP 2 증가",
  "중급망각": "일반공격 부여 · 양의 코인 감소 / 음의 코인 증가",
  "성장": "해제 시 성장 단계 변경 또는 지정 아이템 장착 (유닛별 효과)",
  "차원성장": "해제 시 AP 1 · HP 1 영구 증가",
  "그로잉": "발동 시 레벨 1 증가 (최대 10) · 턴에 따라 AP 또는 HP 1 영구 증가",
  "켄드제압": "아군 핸드 유닛·아이템·마법 레벨 1 영구 감소 (최소 2레벨, 무소울 우선)",
  "데스": "해제 시 유닛 파괴",
  "고갈": "해제 시 아이템 미장착 유닛 파괴",
  "회피": "해제 시 덱으로 복귀",
  "고독": "해제 시 자신 외 아군 필드 유닛 파괴",
  "정화": "해제 시 순수한영혼으로 변경",
  "화염영혼": "해제 시 지옥행인으로 변경",
  "트랜스랭크": "해제 시 한 단계 낮은 등급으로 변경",
  "훈련": "훈련 상태인 아군 필드 유닛 수만큼 AP·DP·HP 증가",
  "인커리지": "양측 필드 유닛 수의 차이만큼 공격력·체력 증가",
  "만석기원": "다음 턴 무소울 1 추가 획득",
  "클랜": "같은 소속 아군 필드·핸드 유닛 수에 따라 AP·DP·HP 증가",
  "하급연합": "동일 특성 조합의 다른 아군 필드 유닛 수만큼 AP·HP 증가",
  "유니온": "같은 종족의 다른 아군 수만큼 AP·HP, 같은 소속 수만큼 DP 증가",
  "누명": "킬 수 1 증가",
  "표적": "자신을 아군 필드 맨 앞으로 이동",
  "아이컨택": "받는 HP 데미지 2배",
  "능력제거": "유닛의 능력이 제거됨",
  "기술봉쇄": "특수 기술이 봉쇄됨",
  "잠입": "킬 수만큼 자신 외 아군 필드 유닛 AP·HP 감소",
  "패닉": "자신의 킬 수 × 2만큼 AP 감소",
  "업화": "자신의 킬 수 × 2만큼 HP 감소",
  "천벌": "킬 수 2 이상일 때 양의 AP·DP·HP를 킬 수로 나눈 올림값으로 변경",
  "변이": "다른 덱 구성 가능 유닛으로 무작위 변이",
  "금욕": "유지비만큼 무소울 획득",
  "환청": "AP와 HP 교환",
  "피어": "AP를 기존 DP로, DP를 기존 HP로, HP를 기존 AP로 변경",
  "검의부름": "해제 시 속성에 맞는 2레벨 유닛을 아군 빈 슬롯에 소환",
  "아스지어": "발동 시 기존 코인 개수 1 영구 증가 (최대 5)",
  "디바인오라": "아군 핸드 유닛 수만큼 AP·HP 증가",
  "클라이맥스": "자신의 덱 매수 십의 자리만큼 AP·HP 감소",
  "광폭화": "킬 수 + 2만큼 AP·HP 증가",
  "중급광폭화": "킬 수 + 2만큼 AP·HP 증가 · 광분공격 부여",
  "장비오오라": "아군 필드 장비 특성 유닛 수만큼 AP·HP 증가",
  "마법오오라": "아군 필드 마법 특성 유닛 수만큼 AP·HP 증가",
  "야수오오라": "아군 필드 야수 특성 유닛 수만큼 AP·HP 증가",
  "추락": "AP·DP·HP를 각각 절반으로 감소 (소수점 버림)",
  "숲잠입": "아군 가을의물든숲 지형 수만큼 AP·HP 증가 · 장거리공격 부여",
  "중급포춘": "감소 코인 외 기존 코인 개수 1 증가",
  "세이크리드": "아군 핸드 유닛·아이템 수 + 1만큼 AP, 해당 수만큼 HP 증가",
  "이카젠오라": "상대 소각장 위 유닛 등급에 따라 능력치 증가"
});
const timing = name => ['성장','차원성장','데스','고갈','회피','고독','정화','화염영혼','트랜스랭크','검의부름'].includes(name)?'상태 해제 시 발동':'상태 발동 시 적용';
// Presentation only. Translate DB tokens into player-facing language, not
// into game operations. Unknown encodings never leak as internal field names.
const ops={modify_stats:'능력치 변경',set_stats:'능력치 변경',modify_coin:'코인 변경',modify_level:'레벨 변경',modify_upkeep:'유지비 변경',modify_coin_rate:'코인 확률 변경',deal_damage:'피해',heal:'회복',destroy:'파괴',equip_card:'아이템 장착',transform_card:'카드 변환',apply_status:'상태 부여',grant_skill:'기술 부여',replace_skill:'기술 변경',gain_soul:'소울 획득',generate_soul:'소울 생성',remove_soul:'소울 감소',draw_card:'카드 획득',move_card:'카드 이동',create_card:'카드 생성',remove_ability:'능력 제거',change_race:'종족 변경',remove_status:'상태 해제',discard_card:'카드 소각',change_affiliation:'소속 변경',convert_soul:'소울 교체',change_card_name:'이름 변경',remove_symbol:'능력치 기호 제거',card_rule:'특수 규칙',remove_card:'카드 제거',equip_rule:'장착',summon_rule:'소환',modify_hero_point:'히어로 포인트 변경'};
const targets={self:'해당 유닛',equipped_unit:'장착 유닛',slot_enchant:'해당 슬롯의 인챈트',slot_card:'해당 슬롯의 카드',slot_unit:'해당 슬롯의 유닛',ally_hand_all:'아군 핸드 전체',ally_field_all:'아군 필드 전체',enemy_field_all:'적군 필드 전체',all_allies:'아군 전체',all_enemies:'적군 전체',enemy_field_unit_1:'적군 필드 첫 유닛',last_enemy_field_unit:'적군 필드 마지막 유닛',ally_hand_card_one:'아군 핸드 카드 1장',ally_hand_unit_one:'아군 핸드 유닛 1장',ally_empty_slot:'아군 빈 슬롯',ally_field_unit_1:'아군 필드 첫 유닛',ally_field_unit_2:'아군 필드 두 번째 유닛',ally_discard_pile:'아군 소각장',enemy_discard_pile:'적군 소각장',own_player:'아군',opponent:'적군',enemy_hand_card_one:'적군 핸드 카드 1장',enemy_hand_unit_one:'적군 핸드 유닛 1장',last_ally_field_unit:'아군 필드 마지막 유닛',ally_backfield_terrain:'아군 백필드 지형',enemy_field_unit_highest_level:'적군 필드 최고 레벨 유닛',enemy_hand_all:'적군 핸드 전체',ally_field_back:'아군 필드 맨 뒤'};
const fields={ap:'공격력',dp:'방어력',hp:'체력',coin_ap:'공격 코인',coin_dp:'방어 코인',coin_hp:'체력 코인',coin:'코인 수',skill:'기술',filter:'조건',status:'상태',type:'종류',count:'수량',when:'시점',kill_count:'킬 수',card:'카드',to:'이동 위치',from:'출발 위치',mode:'처리',level:'레벨',unit_by_attribute:'속성별 유닛',unit:'유닛',position:'위치',order:'순서',cost:'소울 비용',max:'최대',table:'적용 기준',duration_delta:'지속시간 변화',coin_rate:'코인 확률',terrain:'지형',items_by_element:'속성별 아이템',target:'대상',n:'기준 수량',damage:'피해량',random:'무작위',delete:'제거',exclude_grade:'제외 등급',retain_last_transformed_card:'마지막 변환 카드 유지',effective_duration:'적용 지속시간',name:'이름',mapping:'대응 관계',tie:'동률일 때',action:'행동',turns:'턴 수',selection:'선택',card_stats:'카드 능력치',card_skill:'카드 기술',upkeep:'유지비',item:'아이템',symbol:'능력치 기호',ability:'능력',scope:'범위',race:'종족',affiliation:'소속',hero:'히어로'};
const words={next_turn:'다음 턴',this_turn:'이번 턴',physical:'물리',true:'적용',false:'미적용',random:'무작위',available:'가능',all:'전체',instant:'즉시',permanent:'영구',persistent:'지속',while_on_field:'필드에 있는 동안',while_equipped:'장착 중',hand_then_1turn:'핸드 및 배치한 턴까지',...targets};
const detailUnknown='세부 조건은 카드 상세 설명을 확인해 주세요.';
function readableText(value){
  let s=String(value??'').trim();
  s=s.replace(/abs\s*\(\s*(?:적군|적) 필드 유닛 수\s*[-−]\s*아군 필드 유닛 수\s*\)/gi,'양측 필드 유닛 수의 차이')
    .replace(/적군[·ㆍ/ ]+아군 필드 유닛 수 차이/g,'양측 필드 유닛 수의 차이')
    .replace(/\bceil\s*\(\s*([^()]+?)\s*\/\s*2\s*\)/gi,'$1의 절반(올림)')
    .replace(/\bfloor\s*\(\s*([^()]+?)\s*\/\s*2\s*\)/gi,'$1의 절반(내림)')
    .replace(/\bLP\s*=\s*(\d+)/gi,'LP가 $1인')
    .replace(/\b([CBAS])\s*=\s*([+-]?\d+)/g,(_,rank,n)=>rank+'랭크 '+n)
    .replace(/\b([a-z][a-z0-9_]*)\s*=/gi,(all,key)=>fields[key.toLowerCase()]?fields[key.toLowerCase()]+': ':all)
    .replace(/\bn_turns:(\d+)\b/g,'$1턴')
    .replace(/\b(\d+) cards?\b/gi,'$1장').replace(/\ball cards\b/gi,'모든 카드')
    .replace(/\b(coin_ap|coin_dp|coin_hp|ap|dp|hp)\b/gi,k=>fields[k.toLowerCase()])
    .replace(/\b[a-z][a-z_]+\b/gi,k=>words[k.toLowerCase()]||k)
    .replace(/\s*([가-힣0-9 ]+)\s*≥\s*(\d+)/g,'$1 $2 이상')
    .replace(/\s*([가-힣0-9 ]+)\s*≤\s*(\d+)/g,'$1 $2 이하')
    .replace(/\s*([가-힣0-9 ]+)\s*>\s*(\d+)/g,'$1 $2 초과')
    .replace(/\s*([가-힣0-9 ]+)\s*<\s*(\d+)/g,'$1 $2 미만')
    .replace(/\s*=\s*/g,': ').replace(/;/g,' · ').replace(/\s+/g,' ').trim();
  // Remaining implementation identifiers are not understandable rules.
  if(/\b[a-z]+(?:_[a-z0-9]+)+\b/i.test(s)||/\b(?:abs|floor|ceil|Math)\s*\(/i.test(s)||/\b[a-z][a-z0-9_]*\s*:/i.test(s))return null;
  return s;
}
function deltaText(value){
  const s=String(value??'').trim(),m=s.match(/^([+\-−])\s*(.*)$/);
  if(!m)return null;
  const raw=m[2].replace(/^\((.*)\)$/,'$1');
  const text=readableText(raw);if(!text)return null;
  const amount=/^\d+(?:\.\d+)?(?:%)?$/.test(text)?text:text+'만큼';
  return {amount,verb:m[1]==='+'?'증가':'감소'};
}
function statText(entries,op){
  const groups=new Map(),other=[];
  for(const [key,val] of entries){
    const label=fields[key];if(!label)return null;
    const rank=String(val).match(/^[-−]\(랭크별:\s*(.+)\)$/);
    if(rank){const v=readableText(rank[1]);if(!v)return null;other.push(label+' 랭크별 감소 ('+v+')');continue;}
    const d=deltaText(val);
    if(d){const group=d.amount+'|'+d.verb;if(!groups.has(group))groups.set(group,{...d,names:[]});groups.get(group).names.push(label);}
    else{const v=readableText(val);if(!v)return null;other.push(label+' '+v+(/^\d+$/.test(v)?'으로 변경':op==='set_stats'?'으로 변경':''));}
  }
  return [...groups.values()].map(g=>g.amount.endsWith('만큼')?g.amount+' '+g.names.join('·')+' '+g.verb:g.names.join('·')+' '+g.amount+' '+g.verb).concat(other).join(' · ');
}
function rowDuration(dur){
  const n=String(dur||'').match(/^n_turns:(\d+)$/);
  return n?Number(n[1])===1?'해당 턴에 적용':n[1]+'턴 적용':dur==='permanent'?'영구 적용':dur==='while_on_field'?'필드에 있는 동안':dur==='while_equipped'?'장착 중':dur==='hand_then_1turn'?'핸드 및 배치한 턴까지':'';
}
function conditionText(raw,name,tr,dur){
  const parts=String(raw||'').split(';').map(v=>v.trim()).filter(Boolean).map(part=>{
    // Remove only the status-name/timing prefix; retain every actual qualifier.
    let s=part;
    if(name&&normal(s).startsWith(name))s=s.replace(new RegExp('^'+name.replace(/[.*+?^$${}()|[\]\\]/g,'\\$&')+'\\s*(?:상태)?\\s*(?:부여|적용|해제|발동)?\\s*(?:시)?\\s*[,·:]?\\s*'),'');
    if(!s||normal(s)===name)return '';
    return readableText(s)||detailUnknown;
  }).filter(Boolean);
  return [tr==='on_status_end'?'상태 해제 시':'상태 발동 시',parts.length?'조건: '+parts.join(' · '):'',rowDuration(dur)].filter(Boolean).join(' · ');
}
export function formatStatusRow(r,name=''){
  const [tr,cond,target,op,value,dur]=r;
  const pieces=String(value||'').split(';').map(s=>s.trim()).filter(Boolean);
  const entries=pieces.map(s=>{const m=s.match(/^([a-z][a-z0-9_]*?)=(.*)$/i);return m?[m[1].toLowerCase(),m[2]]:null;});
  const structured=entries.every(Boolean),p=structured?Object.fromEntries(entries):{};
  let effect='',complete=true;
  if(['modify_stats','set_stats'].includes(op)&&structured&&entries.length&&entries.every(([k])=>['ap','dp','hp','coin_ap','coin_dp','coin_hp'].includes(k))){
    effect=statText(entries,op)||'';
    if(effect&&target!=='self'&&target!=='equipped_unit'&&targets[target])effect=targets[target]+' '+effect;
  }else if(['generate_soul','gain_soul','remove_soul'].includes(op)&&structured&&p.type&&p.count&&entries.every(([k])=>['type','count','when'].includes(k))){
    const type=readableText(p.type),t=readableText(p.when),d=deltaText(p.count);
    const bare=readableText(p.count);
    if(type&&bare&&(!p.when||t)){
      const amount=d?.amount||(/^\d+$/.test(bare)?bare:bare+'만큼');
      const verb=op==='remove_soul'||d?.verb==='감소'?'감소':'추가 획득';
      effect=[t,type,amount,verb].filter(Boolean).join(' ');
      if(target!=='own_player'&&target!=='self'&&targets[target])effect=targets[target]+' '+effect;
    }
  }else if(['modify_coin','modify_level','modify_upkeep','modify_coin_rate','modify_hero_point'].includes(op)&&structured&&entries.length===1){
    const [k,v]=entries[0],d=deltaText(v);if(d&&fields[k])effect=[target==='self'?'':targets[target],fields[k],d.amount,d.verb].filter(Boolean).join(' ');
  }else if(['grant_skill','replace_skill','apply_status'].includes(op)&&structured&&entries.length===1&&(p.skill||p.status)){
    const s=readableText(p.skill||p.status);if(s)effect=[targets[target],s,op==='apply_status'?'상태 부여':op==='grant_skill'?'기술 부여':'기술로 변경'].filter(Boolean).join(' ');
  }
  if(!effect){
    // Keep Korean free-text rules and label any recognized structured fields.
    // Never substitute generic status text for an unverified card-specific row.
    const human=[];
    for(let i=0;i<pieces.length;i++){
      const e=entries[i];
      if(e){
        const [k,v]=e,field=fields[k],label=readableText(v);
        if(field&&label)human.push(field+': '+label);else complete=false;
      }else{
        const label=readableText(pieces[i]);
        if(label)human.push(label);else complete=false;
      }
    }
    effect=[targets[target]||'',ops[op]||'상태 효과',...human].filter(Boolean).join(' · ');
    if(!ops[op]||!targets[target]||(!human.length&&!['destroy','remove_ability'].includes(op)))complete=false;
    if(!complete)effect+=' · '+detailUnknown;
  }
  let condition=conditionText(cond,name,tr,dur);
  if(name==='인커리지'&&effect.includes('양측 필드 유닛 수의 차이')&&effect.includes('공격력')&&effect.includes('체력'))condition+=' · 예: 3대 1이면 공격력 +2, 체력 +2';
  if(!targets[target]||condition.includes(detailUnknown))complete=false;
  return {effect,condition,complete};
}
export function describeState(S,u,display){
  const name=normal(display.name), state=u?.st?.find(x=>normal(x.name)===name);
  const left=state?.left;
  const duration=Number.isFinite(left)?left>0?'남은 '+left+'턴':'이번 턴까지':display.left!=null?'남은 '+display.left+'턴':'지속';
  // A source group can define several different statuses; do not attach a row
  // to the wrong status merely because it belongs to the same effect group.
  const group=state?.src&&state.eid?(S?.effects?.[state.src]||[]).filter(r=>r[6]===state.eid):[];
  const applied=new Set(group.filter(r=>r[3]==='apply_status').flatMap(r=>String(r[4]).match(/status=([^;]+)/)?.[1]?.split(/[+,]/).map(normal)||[]));
  const rows=group.filter(r=>['on_status_start','on_status_end'].includes(r[0])&&(normal(r[1]).includes(name)||(applied.size===1&&applied.has(name)&&!String(r[1]).includes('상태'))));
  const known=Object.hasOwn(common,name)?common[name]:null;
  const details=rows.length?rows.map(r=>formatStatusRow(r,name)):known?[{effect:readableText(known)||detailUnknown,condition:name==='만석기원'?'발동 조건: 아군 백필드에 소원의달 존재':name==='인커리지'?'예: 3대 1이면 공격력 +2, 체력 +2':timing(name),complete:true}]:[{effect:'상태 효과의 상세 설명을 확인 중입니다.',condition:'확정된 설명 데이터 없음',complete:false}];
  return {name:display.name,duration,details,verified:details.every(v=>v.complete)};
}
// Anchor the card-edge panel to the pressed icon; always keep it in the viewport.
export function statePopupPosition(card,anchor,w,h,vw,vh,margin=9){
  const right=card.right??card.left+card.width,left=card.left;
  const cy=anchor.top+anchor.height/2,gap=10;
  let side=right+gap+w<=vw-margin?'right':left-gap-w>=margin?'left':(vw-right>=left?'right':'left');
  const x=Math.max(margin,Math.min(vw-w-margin,side==='right'?right+gap:left-gap-w));
  const y=Math.max(margin,Math.min(vh-h-margin,cy-h/2));
  return {x,y,side,arrow:Math.max(10,Math.min(h-10,cy-y))};
}
