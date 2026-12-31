// Display only: descriptions of common engine statuses, never a second rule engine.
// Prefer an unambiguously linked DB effect row for card-specific variants.
const normal = s => String(s||'').replace(/\s+/g,'').replace(/상태$/,'');
const statNames={ap:'AP',dp:'DP',hp:'HP',coin_ap:'공격 코인',coin_dp:'방어 코인',coin_hp:'체력 코인'};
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
  "인커리지": "양쪽 필드 유닛 수 차이만큼 AP·HP 증가",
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
const ops={modify_stats:'능력치',modify_coin:'코인',modify_level:'레벨',modify_coin_rate:'코인 확률',deal_damage:'데미지',heal:'회복',destroy:'파괴',equip_card:'아이템 장착',transform_card:'변환',apply_status:'상태 부여',grant_skill:'기술 부여',gain_soul:'소울 획득',draw_card:'카드 획득'};
const targets={self:'해당 유닛',ally_hand_all:'아군 핸드 전체',ally_field_all:'아군 필드 전체',enemy_field_all:'상대 필드 전체'};
function dbRow(r){
  const [tr,cond,target,op,value,dur]=r;
  const val=String(value||'').replace(/\b(ap|dp|hp|coin_ap|coin_dp|coin_hp)=([+-]?\d+)/gi,(_,k,n)=>statNames[k.toLowerCase()]+' '+(n.startsWith('+')?n.slice(1)+' 증가':n.startsWith('-')?n.slice(1)+' 감소':n+'으로 변경')).replace(/;/g,' · ');
  return {effect:[targets[target]||'',ops[op]||op,val].filter(Boolean).join(' '),condition:[tr==='on_status_end'?'상태 해제 시':'상태 발동 시',cond,dur==='permanent'?'영구 적용':dur==='n_turns:1'?'해당 턴에 적용':null].filter(Boolean).join(' · ')};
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
  const details=rows.length?rows.map(dbRow):known?[{effect:known,condition:timing(name)}]:[{effect:'상태 효과의 상세 설명을 확인 중입니다.',condition:'확정된 설명 데이터 없음'}];
  return {name:display.name,duration,details,verified:!!(rows.length||known)};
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
