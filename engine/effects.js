Warning: truncated output (original token count: 143789)
Total output lines: 6368

import { ITEM_SKILL } from './data/item-skills.js';
import { LATE, FLASH } from './data/summon-status.js';
import { AFF, AFF_KEEP } from './data/affinity.js';
import { auraTurn, auraSummon, selfTurn, selfSummon, AURA_ST } from './aura.js';
import RARITY from './data/rarity.js';
import { ATK, DEF, MID, KILL, mkK } from './skills_o.js';
import { SKILL_ADD } from './data/skill-add.js';
import { ARTIST } from './data/artist.js';
import { CUSTOM, STATUS_ALL } from './custom.js';
import { affinityPartners } from './data/affinity-partners.js';
import { dispelMagic, episodeOneToFifteen } from './data/card-types.js';
// 효과 실행기 (3-1단계: 조건 없는 기본 효과 / 3-2단계: 전투 중 특수기술 — 맨 아래)
// 효과 행 = [trigger, condition, target, operation, value, duration, effect_id]  (engine/data/effects.json)
// 지원 안 하는 행은 실행하지 않고 'skip' 기록만 남김 → 단계마다 지원 범위를 넓힘.
import { coinCount, unitStats } from './parse.js';
import { SIZE as HAND_SIZE, handCards, handCount, handFull, handAdd, handRemove, handNorm } from './hand.js';

const STATS = ['ap', 'dp', 'hp'];

// "ap=+1;hp=-2" / "ap=0" / "dp=▲1" -> {ap:{op:'+',v:1}, ...}. 숫자가 아니면 null(지원 안 함)
export function parseStatValue(value) {
  const out = {};
  for (const kv of value.split(';')) {
    const parts=kv.split('=').map(s=>s.trim());
    if(parts.length!==2)return null;
    const [k, raw]=parts;
    if (!STATS.includes(k)) return null;
    if (/^@-\d+$/.test(raw)) { out[k] = { op: '=', v: +raw.slice(1) }; continue; }   // 마이너스 값으로 '설정'(x.set, 12-23)
    const m = raw.match(/^([+\-])?(\d+)$/);
    if (!m||!Number.isSafeInteger(+m[2])) return null;
    out[k] = m[1] ? { op: '+', v: m[1] === '-' ? -+m[2] : +m[2] } : { op: '=', v: +m[2] };
  }
  return Object.keys(out).length ? out : null;
}

// 피해: hp=N / damage=N;order=HP|type=HP → HP 직접, order=DP→HP|type=방체 단계별 → DP부터, type=physical|physical_damage=N → DP가 막고 HP
export function parseDamage(value) {
  const pairs=value.split(';').map(s=>s.split('=').map(x=>x.trim()));
  if(pairs.some(p=>p.length!==2||!p[0])||new Set(pairs.map(p=>p[0])).size!==pairs.length)return null;
  const kv=Object.fromEntries(pairs);
  const keys = Object.keys(kv);
  let n, kind;
  if ('hp' in kv && keys.length === 1) { n = kv.hp; kind = 'hp'; }
  else if ('physical_damage' in kv && keys.length === 1) { n = kv.physical_damage; kind = 'physical'; }
  else if ('damage' in kv && keys.every(k => ['damage', 'order', 'type'].includes(k))) {
    n = kv.damage; const o = kv.order || kv.type || 'HP';
    kind = o === 'HP' ? 'hp' : /AP→DP→HP|^공방체/.test(o) ? 'staged3' : /DP→HP|단계별/.test(o) ? 'staged' : /^(physical|물리)$/.test(o) ? 'physical' : null;
  }
  if (!kind || !/^\d+$/.test(n || '')||!Number.isSafeInteger(+n)) return null;
  return { n: +n, kind };
}

const DUR = { n_turns: 'turn', instant: 'turn', permanent: 'perm', persistent: 'perm', while_equipped: 'equip' };
export function parseDuration(d) {
  if (d === 'n_turns:1' || d === 'instant') return { until: 'turn' };
  const m = d.match(/^n_turns:(\d+)$/);
  if (m) return { until: 'turns', turns: +m[1] };
  if (DUR[d]) return { until: DUR[d] };
  return null;                                              // this_attack 등은 전투 쪽(3-2)
}

// 엔진이 실행하는 비전투 시점: 마법 발동, 아이템 장착(passive·on_equip), 유닛 소환, 인첸트 발동
const RUN = new Set(['activated', 'passive', 'on_equip', 'on_summon', 'on_enchant', 'on_status_start', 'on_status_end', 'turn_start', 'on_soul_cost']);
const TICK = ['turn_start', 'on_soul_cost'];                       // 턴 시작·소울코스트(3-8): 필드 유닛·장착 아이템·백필드 지형
const COMBAT_T = ['on_attack', 'on_defend', 'on_kill', 'on_damaged', 'on_destroy'];
const TARGETS = new Set(['enemy_field_unit_highest_level', 'enemy_field_unit_lowest_level', 'self', 'equipped_unit', 'slot_unit', 'all_enemies', 'all_allies', 'both_sides', 'last_enemy_field_unit', 'last_ally_field_unit',
  ...[1, 2, 3, 4, 5].flatMap(n => [`enemy_field_unit_${n}`, `ally_field_unit_${n}`])]);

// 이 행을 지금 엔진이 실행할 수 있나? (지원 범위 집계에도 씀)
// t = 카드 종류(U/M/I/E/L). 주면 그 종류에서 엔진이 실제로 실행하는 시점인지도 봄(지원 범위 집계용)
const ST_T = ['on_status_start', 'on_status_end'];                // 상태를 건 카드의 상태 효과 행(3-4)
const RUN_BY = { M: ['activated', ...ST_T], I: ['passive', 'on_equip', ...COMBAT_T, ...ST_T, ...TICK], U: ['on_summon', ...COMBAT_T, ...ST_T, ...TICK], E: ['on_enchant', ...ST_T], L: [...TICK] };
function canonicalEffectRow(row){
  const [tr,cond,target,op,value]=row;
  // 계정 레벨은 최고 레벨로 봄(12-23 사용자): 51 이상 조건은 항상 참
  if(tr==='activated'&&cond==='계정 레벨≥51'&&op==='destroy')return [tr,'',target,op,'count=1;order=front_to_back',...row.slice(5)];
  if(tr==='on_enchant'&&target==='slot_unit'&&op==='grant_skill'&&cond==='미보유'&&value.startsWith('skill='))return [tr,'미보유 '+value.slice(6),...row.slice(2)];
  if(tr==='on_enchant'&&target==='slot_unit'&&op==='replace_skill'&&cond==='이미 장거리'&&value==='skill=포인트블랭크')return [tr,cond,target,'grant_skill',...row.slice(4)];
  if(tr==='activated'&&!cond&&['enemy_field_unit_1','ally_field_unit_2','ally_field_unit_3'].includes(target)&&op==='set_stats'&&value==='ap,dp,hp=아군 유닛 1과 동일'&&row[5]==='n_turns:1')
    return [tr,'아군 유닛 1 존재',target,op,'ap=아군유닛1AP;dp=아군유닛1DP;hp=아군유닛1HP',...row.slice(5)];

  if(tr==='activated'&&!cond&&/^enemy_field_unit_[123]$/.test(target)&&op==='modify_stats'&&value==='ap=-자신 레벨;dp=-자신 레벨'&&row[5]==='n_turns:1'&&row[7]?.includes('S'))
    return [tr,cond,target,op,'ap=-발동유닛레벨;dp=-발동유닛레벨',...row.slice(5)];

  if(tr==='activated'&&op==='set_attack_power'){
    if(target==='all_allies'&&cond==='장비능력'&&value==='AP=AP+자신의 DP'&&row[5]==='n_turns:1')return [tr,cond,target,'modify_stats','ap=+DP',...row.slice(5)];
    if(['all_allies','all_enemies'].includes(target)&&!cond&&value==='AP=자신의 유지비'&&row[5]==='instant')return [tr,cond,target,'set_stats','ap=자신의 유지비',...row.slice(5)];
    if(target==='all_enemies'&&!cond&&value==='AP=★=0'&&row[5]==='instant')return [tr,cond,target,'set_symbol','ap=★0',...row.slice(5)];
  }

  if(tr==='passive'&&target==='equipped_unit'&&op==='modify_stats'&&row[5]==='while_equipped'&&!row[8]){
    const names=cond.split(' 또는 '),stats=parseStatValue(value);
    if(names.length===2&&stats&&Object.values(stats).every(x=>x.op==='+')&&names.every(n=>cardArg('card='+n,'U')))
      return [tr,'상성카드='+names.join('·'),target,op,value,...row.slice(5,8),names.map(n=>[n,''])];
  }
  if(tr==='passive'&&cond==='상성 조건 충족'&&target==='affinity_partner'&&op==='modify_stats'&&row[5]==='while_equipped'&&affinityPartners[row[6]]){
    const name=affinityPartners[row[6]];
    return [tr,'상성카드='+name,'equipped_unit',op,value,...row.slice(5,8),[[name,'']]];
  }
  if(tr==='on_equip'&&target==='self'&&op==='modify_stats'&&row[5]==='while_equipped'&&/^아이템=[^;=]+$/.test(cond)&&cardArg('item='+cond.slice(4),'I'))
    return ['passive','아이템 장착='+cond.slice(4),target,op,value,...row.slice(5)];
  if(tr==='passive'&&!cond&&target==='equipped_unit'&&op==='modify_stats'&&row[5]==='while_equipped'&&(value==='dp=★0'||/^ap=★\d+(?:;dp=★0)?$/.test(value)))
    return [tr,cond,target,'set_symbol',value,...row.slice(5)];
  if(tr==='on_summon'&&!cond&&target==='self'&&op==='apply_status'&&value==='status=클라이맥스'&&row[5]==='n_turns:1')
    return [tr,cond,target,op,value,'persistent',...row.slice(6)];
  if(tr==='activated'&&!cond&&target==='enemy_hand_all'&&op==='transform_card'&&row[5]==='instant'&&value==='target=적군 핸드 마법 전체;mapping=암흑:라이프드레인,불:파이어월,물:눈보라,숲:함정,금속:백일몽,대지:모래지옥,빛:홀리힐,이벤트:마법눈덩이;exclude=무속성 마법')
    return [tr,'적군 핸드 마법;무속성 마법 제외',target,op,'암흑=라이프드레인;불=파이어월;물=눈보라;숲=함정;금속=백일몽;대지=모래지옥;빛=홀리힐;이벤트=마법눈덩이','permanent',...row.slice(6)];
  if(tr==='activated'&&!cond&&target==='all_enemies'&&op==='move_card'&&row[5]==='instant'&&value==='position=좌우 대칭')
    return [tr,cond,target,op,'pattern=좌우대칭;preserve_action_state=true',...row.slice(5)];
  if(tr==='activated'&&!cond&&target==='ally_empty_slot'&&op==='create_card'&&row[5]==='instant'&&/^card=[^;]+;count=아군 필드 빈 공간 수;to=next$/.test(value))
    return [tr,cond,target,op,value.replace(/;to=next$/,';to=next_location'),...row.slice(5)];

  if(tr==='passive'&&target==='equipped_unit'&&op==='modify_stats'&&row[5]==='while_equipped'&&value.includes('(고정)')){
    const parts=value.split(';');
    if(parts.every(x=>/^(ap|dp|hp)=(?:[+-]?\d+|\d+\(고정\))$/.test(x)))
      return [tr,cond,target,op,parts.map(x=>x.replace(/=(\d+)\(고정\)$/,'=★$1')).join(';'),...row.slice(5)];
  }
  if(tr==='turn_start'&&target==='own_player'&&op==='generate_soul'&&row[5]==='instant'&&!cond&&/^type=[^;]+;count=적군1 카드 이름 글자 수$/.test(value))
    return [tr,cond,target,op,value+';when=next_turn',...row.slice(5)];
  if(tr==='turn_start'&&target==='self'&&op==='modify_stats'&&row[5]==='while_on_field'&&cond.replace(/\s+/g,'')==='같은속성유닛또는아이템이핸드에존재'&&value==='ap=+(해당 카드 수+1);hp=+(해당 카드 수+1)')
    return [tr,cond,target,op,value.replaceAll('해당 카드 수','같은속성핸드유닛아이템수'),'n_turns:1',...row.slice(6)];
  if(tr==='activated'&&op==='apply_status'&&target==='all_allies'){
    const m=value.match(/^status=([^;]+);coin_rate=([+-]\d+)%$/);
    if(m&&STATUS[ST(m[1])]?.rate===+m[2]/100)return [tr,cond,target,op,'status='+m[1],...row.slice(5)];
  }
  if(tr==='activated'&&op==='modify_stats'&&target==='all_enemies'&&
    ((cond==='증가량=아군 핸드 마법 능력 유닛 수'&&value==='dp=+(아군 핸드 마법 능력 유닛 수)')||
     (cond==='감소량=각 적군 유닛의 증가 후 DP'&&value==='hp=-(각 대상 DP)')))
    return [tr,'',target,op,value,...row.slice(5)];
  if(tr==='activated'&&op==='modify_stats'&&target==='all_allies'&&cond==='아군 필드 유닛 이름 첫 글자가 같은 유닛 존재'&&value==='ap=+N;dp=+N;hp=+N;N=이름 첫 글자가 같은 아군 필드 유닛 수')
    return [tr,'',target,op,STATS.map(k=>k+'=+(같은 이름 첫 글자 아군 필드 유닛 수)').join(';'),...row.slice(5)];
  if(tr!=='activated')return row;
  if(op==='destroy'&&target==='all_enemies'&&row[5]==='instant'&&cond.replace(/\s+/g,'').endsWith(';적군필드유닛HP>아군백필드지형수')){
    const cap=value.match(/^count=max(\d+);filter=HP가 아군 백필드 지형 수보다 높은 적군 필드 유닛$/);
    if(cap)return [tr,cond,target,op,'count='+cap[1],...row.slice(5)];
  }
  let v=value;
  if(op==='deal_damage'&&target==='all_enemies'&&cond.replace(/\s+/g,'')==='적필드홀수번째유닛(1,3,5)'&&v==='damage=현재 턴 수의 일의 자리 숫자;filter=적군 홀수번째 필드 유닛;order=HP')
    v='damage=일의자리수;order=HP';
  if(op==='apply_status'&&target==='all_enemies'&&v==='status=하급중독;ap=-1;dp=-1;hp=-1')v='status=하급중독';
  if(op==='modify_coin'&&target==='all_allies'&&v==='coin_rate=+(적군 필드 유닛 AP+DP+HP 수치 합)')
    v='coin_rate=+(적군 필드 AP 합+적군 필드 DP 합+적군 필드 HP 합×1%)';
  if(op==='set_stats'&&target==='all_allies'&&!cond&&/^(?:ap|dp|hp)=적군 필드 최고 (?:AP|DP|HP)$/.test(v))
    return [tr,'적군 필드 유닛 수≥1',target,op,v,...row.slice(5)];
  if(op==='destroy'&&target==='all_enemies'&&cond.replace(/\s+/g,'')==='아군필드유닛수=아군남은무소울수'&&v==='selection=적군 필드 최고 레벨 유닛1')
    return [tr,cond+';select(highest.level,1)',target,op,'',...row.slice(5)];
  if(op==='destroy'&&target==='all_enemies'&&cond.replace(/\s+/g,'')==='적군필드유닛DP=적군남은소울수'&&v==='selection=DP와 적군 남은 소울 수가 같은 유닛 전체')v='';
  if(op==='deal_damage'&&target==='all_enemies'&&!cond&&v==='damage=abs(대응 아군 유닛 DP-적군 유닛 DP);matching=마주보는 슬롯;order=HP')
    return [tr,'마주보는 아군 유닛 존재',target,op,'damage=abs(대응 아군 유닛 DP-각 대상 DP);order=HP',...row.slice(5)];
  if(op==='set_stats'&&/^(?:ap|dp|hp)=★\d+(?:;(?:ap|dp|hp)=★\d+)*$/.test(v))return [tr,cond,target,'set_symbol',v,...row.slice(5)];
  if(op==='modify_stats'&&target==='all_allies'&&cond.replace(/\s+/g,'')==='아군필드유닛이름글자수=자신의Lv'&&v.endsWith(';filter=이름 글자 수와 레벨이 같은 유닛'))
    v=v.slice(0,-';filter=이름 글자 수와 레벨이 같은 유닛'.length);
  if(op==='set_symbol'&&target==='all_allies'&&cond.replace(/\s+/g,'')==='아군필드유닛Lv=아군핸드카드수'&&v.endsWith(';filter=아군 핸드 카드 수와 레벨이 같은 유닛'))
    v=v.slice(0,-';filter=아군 핸드 카드 수와 레벨이 같은 유닛'.length);
  if(op==='modify_stats'&&target==='both_sides'&&v.endsWith(';sides=아군·적군 필드 전체'))
    v=v.slice(0,-';sides=아군·적군 필드 전체'.length);
  if(op==='deal_damage'&&target==='both_sides'){
    const m=v.replace(/\s+/g,'').match(/^damage=각대상(?:유닛)?(AP|DP|HP)코인수\+(AP|DP|HP)코인수;target=아군·적군필드유닛전체;order=(HP|DP→HP|AP→DP→HP)$/);
    if(m)v=`damage=각대상${m[1]}코인수+각대상${m[2]}코인수;order=${m[3]}`;
  }
  if(tr==='activated'&&op==='deal_damage'&&target==='all_enemies'&&!cond){
    const group=v.match(/^damage=아군 필드\+핸드 ([^;]+) 수 합;order=(AP→DP→HP|DP→HP|HP);count=(\d+)-아군 핸드 \1 수$/);
    if(group&&known(group[1],'종족'))v='damage=아군 핸드/필드 '+group[1]+' 종족 유닛 수;order='+group[2]+';count='+group[3]+'-아군 핸드 '+group[1]+' 종족 유닛 수';
  }
  if(tr==='activated'&&op==='modify_stats'&&target==='both_sides'&&cond==='양 진영 필드에서 동일 레벨 유닛이 2장 이상'&&v==='sides=아군·적군 필드;condition=동일 레벨 유닛이 2장 이상;ap/dp/hp=-(각 대상 자신의 이름 글자 수)')
    v=STATS.map(k=>k+'=-(각 대상 자신의 이름 글자 수)').join(';');
  if(tr==='activated'&&op==='modify_stats'&&target==='all_enemies'&&cond==='적군 유닛은 킬 수가 있음;감소량=|아군 유닛 1의 킬 수-각 적군 유닛의 킬 수|'&&v==='ap=-절대값 차이;dp=-절대값 차이;hp=-절대값 차이')
    return [tr,'적군 유닛은 킬 수가 있음;아군 유닛1 존재',target,op,STATS.map(k=>k+'=-abs(아군 유닛1 킬 수-각 대상 킬 수)').join(';'),...row.slice(5)];
  if(op==='modify_stats'){
    const m=v.match(/^AP-=([^;]+);HP 동일$/);
    if(m)v='ap=-('+m[1]+');hp=-('+m[1]+')';
  }
  if(op==='deal_damage'){
    const m=v.match(/^방체 단계별=([^;]+);대상 수=([^;]+)$/);
    if(m)v='damage='+m[1]+';order=DP→HP;count='+m[2];
  }
  if(['modify_stats','deal_damage','apply_status'].includes(op)&&target==='all_enemies'&&v.includes(';count=')&&v.endsWith(';selection=적군 필드 앞에서부터'))
    v=v.slice(0,-';selection=적군 필드 앞에서부터'.length);
  if(op==='modify_coin'){
    const scope=value.match(/^coin=([+-])C(\d+);scope=AP\/DP\/HP에 코인이 있는 위치$/);
    if(target==='both_sides'&&scope&&row[5]==='n_turns:1'&&cond==='아군·적군 유닛의 AP/DP/HP에 코인이 부여된 위치')
      return [tr,'',target,op,STATS.map(k=>k+'_coin='+scope[1]+scope[2]).join(';'),...row.slice(5)];
    const group=cond.replace(/\s+/g,'').match(/^아군필드(.+?)(종족|소속)유닛$/);
    if(group&&known(group[1],group[2]))v=v.split(';').map(x=>{
      const m=x.match(/^(ap_coin|dp_coin|hp_coin|coin)=([+-])(.+)$/);
      return m&&m[3].replace(/\s+/g,'')==='아군필드'+group[1]+'수'
        ?m[1]+'='+m[2]+'아군필드'+group[1]+group[2]+'유닛수':x;
    }).join(';');
  }
  return v===value?row:[tr,cond,target,op,v,...row.slice(5)];
}
function bindGroupCount(row) {
  const [trigger,cond,target,op,value]=row;
  const m=cond.replace(/\s+/g,'').match(/^동일(종족|소속)아군필드유닛수\(자신제외\)=N$/);
  if(!m||trigger!=='activated'||target!=='self'||op!=='modify_stats'||!value.split(';').every(v=>/^(ap|dp|hp)=[+-]N$/.test(v)))return row;
  return [trigger,'',target,op,value.replace(/N/g,'(동일'+m[1]+'아군필드유닛수자신제외)'),...row.slice(5)];
}
// game.js의 burn 기본 규칙(듀얼·1차 강화)을 명시한 설명행.
function equipRuleVariant(row){
  const [tr,cond,target,op,value,dur]=row;
  if(target!=='self'||op!=='equip_rule')return null;
  if(tr==='passive'&&['3차 강화 유닛',''].includes(cond)&&value==='item_level_limit=none'&&['while_on_field','n_turns:1'].includes(dur))return 'all';
  if(['on_equip','passive'].includes(tr)&&dur==='while_on_field'&&
     ((value==='soul_cost=0'&&['장착 아이템 레벨<자신 레벨;3차 강화 유닛','장착 아이템 레벨<자신 레벨'].includes(cond))||
      (value==='소울 비용 0'&&cond==='장착 아이템 레벨이 자기 레벨 미만')))return 'free';
  return null;
}
function discardHpPlan(row,t=null){
  const [tr,cond,target,op,value,dur]=row;
  return (!t||t==='I')&&tr==='on_discard'&&cond==='아군 핸드에서 소각장으로 버릴 때'&&target==='all_allies'&&op==='modify_stats'&&value==='hp=+1'&&dur==='n_turns:1';
}
function discardSoulDescription(row,t=null){
  const [tr,cond,target,op,value,dur]=row;
  if(t&&!['I','U'].includes(t)||tr!=='on_discard'||target!=='own_player'||op!=='generate_soul'||dur!=='instant')return false;
  return (cond==='핸드에서 소각장으로 버릴 때'&&value==='유소울=소환 소울 구성 속성별 1')
    ||(cond==='핸드에서 소각장으로 버릴 경우'&&value==='type=소환 소울 구성 속성별 유소울;count=+1;when=this_turn')
    ||(cond==='자신의 핸드에서 소각장으로 이동'&&value==='type=무소울;count=1;usable=true')
    ||(cond==='해당 유닛 카드를 핸드에서 소각장으로 버림'&&value==='무소울=1;사용가능')
    ||(cond==='1차 강화 유닛이 핸드에서 소각장으로 이동'&&value==='무소울=1;usable=true');
}
// 1차 강화는 카드 mark=1의 소각 규칙이며 전투 기술 부여가 아니다.
function firstBoostDescription(row,t){
  const [tr,cond,target,op,value,dur]=row;
  return t==='U'&&tr==='passive'&&!cond&&target==='self'&&op==='grant_skill'&&value==='skill=1차 강화능력'&&dur==='while_on_field';
}
function forgetDescription(row){
  const [tr,cond,target,op,value,dur,eid]=row;
  if(target!=='self'||dur!=='n_turns:3'||!((op==='modify_coin'&&value==='coin=-1')||(op==='grant_skill'&&value==='skill=일반공격')))return false;
  return tr==='passive'&&cond==='망각상태 보유'||tr==='on_status_start'&&(['망각','상태=망각'].includes(cond)||!cond&&Object.values(GROUPS?.fx||{}).some(rs=>rs.some(r=>r[6]===eid&&r[3]==='apply_status'&&/^status=망각(?:;turns=3)?$/.test(r[4]))));
}
function gatherMindDescription(row){
  const [tr,cond,target,op,value,dur]=row;
  return tr==='on_soul_cost'&&cond==='게더마인드 상태 보유'&&target==='self'&&dur==='persistent'&&
    (op==='modify_upkeep'&&value==='유지비 증가량=현재 턴의 십의 자리수'||op==='modify_stats'&&value==='ap=+(자신의 유지비);hp=+(자신의 유지비)');
}
function expireDestroyPlan(row){
  const [tr,cond,target,op,value,dur]=row;
  if(tr!=='on_enchant_expire'||op!=='destroy'||dur!=='instant')return null;
  if(!cond&&!value&&['all_allies','slot_card'].includes(target))return target;
  if(cond==='슬롯 유닛 제외'&&target==='all_allies'&&value==='filter=레벨 = 슬롯 레벨')return 'sameLevel';
  return null;
}
function enchantLandPlan(row){
  const [tr,cond,target,op,value,dur]=row;
  if(dur!=='n_turns:1')return null;
  let m;
  if(tr==='on_enchant'&&cond==='슬롯 카드가 유닛'&&target==='slot_unit'&&op==='modify_stats'&&(m=value.match(/^ap=\+아군 ([^;]+) 수;hp=\+같음$/))&&cardArg(m[1],'L'))return {name:m[1],stats:true};
  if(tr==='on_enchant_expire'&&cond==='인첸트 유지턴=0'&&target==='own_player'&&op==='generate_soul'&&(m=value.match(/^type=무소울;count=\+아군 ([^;]+) 수;when=next_turn$/))&&cardArg(m[1],'L'))return {name:m[1],stats:false};
  return null;
}
// Slot-state branches use the state at entry, not state granted by an earlier branch.
function slotStateBranch(row){
  const [tr,cond,target,op,value,dur]=row;
  if(tr!=='on_enchant'||target!=='slot_unit'||op!=='apply_status'||! /^(?:슬롯 유닛 )?상태 (있음|없음)$/.test(cond)||!/^status=(?:하급중독|중급중독|상급중독|망각)(?:,(?:하급중독|중급중독|상급중독|망각))*$/.test(value)||!/^n_turns:[1-9]\d*$/.test(dur))return null;
  return {has:cond.endsWith('있음'),names:value.slice(7).split(','),turns:+dur.slice(8)};
}
// 3-36: 필드 유닛 레벨 ±N(그 턴만), 야수 능력 부여(그 턴만)
const turnLevelRow = r => r[0] === 'activated' && r[3] === 'modify_level' && r[5] === 'n_turns:1' && /^level=\+\d+$/.test(r[4]) && ['all_allies', 'ally_field_unit_1'].includes(r[2]) && (!r[1] || !!parseCond(r[1], false));
const turnAbilityRow = r => r[0] === 'activated' && r[3] === 'change_race' && r[4] === 'race=야수능력' && r[5] === 'n_turns:1' && ['all_allies', 'all_enemies'].includes(r[2]) && !r[1];
const attrEquipEndRow = r => r[0] === 'on_status_end' && !r[1] && r[2] === 'self' && r[3] === 'equip_card' && r[4] === '속성별 지정 아이템 장착';
export function supported(row, t = null) {
  row=canonicalEffectRow(bindGroupCount(row));
  const [trigger, cond, target, op, value, dur, , flags = ''] = row;
  // 명시적 대상 선택은 단순한 활성화 유닛 효과에서만 허용한다.
  if(/(?:^|;)\s*select\(/.test(cond)){
    const normal= (op==='modify_stats'||op==='set_stats')?parseStatValue(value)||snapshotPlan(row):
      op==='deal_damage'?parseDamage(value)||snapshotPlan(row):op==='apply_status'?STATUS[statusArg(value,dur)?.name]:op==='destroy'&&value==='';
    if(trigger!=='activated'||!['all_allies','all_enemies','both_sides'].includes(target)||!normal||!parseCond(cond)?.selection||(op==='deal_damage'||op==='destroy'?dur!=='instant':!parseDuration(dur)))return 'condition';
  }
  // 구조화된 대상 조건은 일반 대상 선택 경로에만 허용한다.
  if(/(?:^|;)\s*target_if\(/.test(cond)){
    const normal= (op==='modify_stats'||op==='set_stats')?parseStatValue(value)||snapshotPlan(row):
      op==='deal_damage'?parseDamage(value)||snapshotPlan(row):op==='apply_status'?statusArg(value,dur):null;
    if(!RUN.has(trigger)||!TARGETS.has(target)||!normal)return 'condition';
  }
  if(trigger==='on_enchant'&&target==='slot_enchant'&&op==='destroy'&&dur==='instant'&&cond==='결계해제상태 보유; 인첸트카드 발동 페이즈'&&value==='슬롯 맨 위 인첸트카드 1')return true;
  if(enchantLandPlan(row)||expireDestroyPlan(row)||gatherMindDescription(row)||forgetDescription(row)||(!t||t==='U')&&secondBoostRow(row)||firstBoostDescription(row,t)||soulStatusDescription(row)||discardSoulDescription(row,t)||discardHpPlan(row,t)||asjCoinDescription(row))return true;
  if(statusTable(row)||clanStatusPlan(row)||tamingStatusPlan(row)||climaxStatusPlan(row)||lordishPlan(row)||passiveStatusStats(row)||passiveStatusCoin(row))return true;
  if (flags.includes('B')) return true;                   // 지형 기본 규칙: game.js가 처리
  if (op === 'equip_rule' && target === 'self' && trigger === 'passive' && value === '아이템 착용 제한 없음') return true;   // 3-17: 장착 제한 없음(equipAll)
  if (op === 'grant_skill' && UNIV.test(value)) return true;     // 만능능력 = 아이템 장착 제한 없음(장착 규칙, game.js canEquip이 처리)
  if(itemPartnerPlan(row)||(!t||t==='U')&&equipRuleVariant(row))return true;
  if(swordStatusPlan(row))return true;
  if (trigger === 'passive' && /^상성/.test(cond)) return synSupported(row);
  // 상태 설명을 다시 적은 행("하급행운 상태"·"상태=하급중독" → 그 상태 효과): 공통 상태 표가 처리(3-12)
  if (trigger === 'passive' && target === 'self' && /^(modify_stats|modify_coin)$/.test(op)) { const sm = cond.replace(/\s+/g, '').match(/^(?:상태=)?(.+?)(?:상태)?$/); if (sm && STATUS[sm[1]]) return true; }
  if(trigger==='passive'&&target==='self'&&op==='modify_coin'&&/^n_turns:[1-9]\d*$/.test(dur)){
    const m=cond.replace(/\s+/g,'').match(/^(.+?)상태보유$/),n=value.match(/^coin_rate=([+-]\d+)%$/);
    if(m&&n&&STATUS[m[1]]?.rate===+n[1]/100)return true; // 상태 자체의 코인 확률과 동일한 설명 행
  }
  if (trigger === 'passive' && t === 'U' && !row[8]) return auraSupported(row);   // 유닛의 필드 오라(3-5)
  if (trigger === 'passive' && t === 'I' && op === 'modify_coin' && target === 'equipped_unit' && !row[8] && ITEM_COIN.test(row[4])) return auraSupported(row);   // 3-24: 아이템이 장착 유닛의 코인 개수를 바꿈(귀혼부)
  const ability = trigger === 'activated' && /[SH]/.test(flags);   // 섀도우·히어로 능력 행(3-6): 사용자가 쓸 때 실행
  if (t === 'U' && trigger === 'on_equip' && op === 'equip_rule' && value === '소울 비용 면제' && FREE_EQ.test(cond.replace(/\s+/g, ''))) return true;   // 3-17: game.js itemCost가 처리
  if (t === 'U' && dualFreeRow(row)) return true;
  if (t === 'U' && trigger === 'on_equip' && GROWTH.has(row[6])) return true;   // 3-17: 성장 유닛 카드에 다시 적힌 장착 아이템 효과 = 아이템 카드가 처리
  if (t === 'M' && trigger === 'turn_start' && !SECOND.test(cond)) return mtsOk(row);   // 3-24: 마법의 "다음 턴 소울 생성" 행(발동 때 다음 턴 소울 상자에 넣음)
  if (t && !ability && !(trigger === 'turn_start' && SECOND.test(cond)) && !RUN_BY[t].includes(trigger)) return 'trigger';
  if (trigger === 'turn_start' && SECOND.test(cond)) return secondSoul(value) ? true : 'value';
  if (COMBAT.has(trigger)) { const c = combatRule(row); return typeof c === 'string' ? c : true; }
  if (!RUN.has(trigger)) return 'trigger';                 // 엔진이 아직 이 시점에 효과를 실행하지 않음
  if(copySourcePlan(row)||fieldChangePlan(row)||graveCreatePlan(row)||equipMagicPlan(row)||doubleChain(row)||equipUnitCopy(row)||namedHandItem(row))return true;
  if (zoneTransfer(row)) return true;
  if (slotStateBranch(row)) return true;
  if (boardAction(row)) return true;                       // 공통 보드·플레이어·영역 연산
  if (cond && !parseCond(cond, ST_T.includes(trigger))) return 'condition';
  if(value.endsWith(';snapshot=true'))return snapshotPlan(row)?true:'value';
  if (op === 'add_bonus_damage' && t === 'M' && trigger === 'activated') return target === 'self' && /^damage=\+\d+$/.test(value) ? true : 'value';   // 3-22: 마법 "발동시 조건이면 데미지 +N"(플레어윈드): 같은 카드의 피해 행에 더함
  { const mx = magicSupported(row); if (mx !== undefined) return mx; }   // 3-10: 마법 공통 장치
  if (op === 'modify_hero_point') return target === 'own_player' && heroArg(value) ? true : 'value';
  if (op === 'modify_lp' || op === 'modify_life') return target === 'own_player' && /^(lp|life)=[+\-]\d+$/.test(value) ? true : 'value';
  if (op === 'remove_soul') return target === 'own_player' ? (soulArg(value.replace(/count=(\d)/, 'count=-$1')) ? true : 'value') : 'target';
  if (turnLevelRow(row) || turnAbilityRow(row)) return true;
  if (op === 'modify_level') return target === 'self' && /^level=[+\-]\d+$/.test(value) ? true : 'value';
  if (op === 'generate_soul') return target === 'own_player' ? (soulArg(value) ? true : 'value') : 'target';
  if (op === 'modify_upkeep') return target === 'self' ? (upkeepArg(value) ? true : 'value') : 'target';
  if (op !== 'create_card' && !TARGETS.has(target)) return 'target';
  if (op === 'change_race') return /^(permanent|persistent)$/.test(dur) && known(value.trim(), '종족') ? true : 'value';   // 3-19
  if (op === 'modify_stats' && mixSym(value)) return parseDuration(dur) ? true : 'duration';   // 3-22: 숫자와 기호가 섞인 값("ap=+1;dp=★1;hp=+3")
  if (op === 'modify_stats' || op === 'set_stats') {
    if (TICK.includes(trigger) && /^(while_on_field|while_equipped|persistent)$/.test(dur) && parseStatValue(value)) return true;   // 매 턴 다시 거는 효과 = 그 턴만
    if (!parseStatValue(value) && !(op === 'modify_stats' && target === 'self' && sameExpr(value))) return 'value';
    if (!parseDuration(dur)) return 'duration';
    return true;
  }
  if (op === 'deal_damage') return parseDamage(value) ? true : 'value';
  if (attrEquipEndRow(row)) return true;
  if (op === 'destroy') return /^(|count=1|상대 유닛 파괴|자신 파괴|targets=레벨이 아군 핸드 카드 수와 같은 적군 유닛 전체|selection=턴 수를 HP로 나눈 나머지가 0인 적군 유닛 전체|targets=조건을 만족하는 아이템 장착 적군 유닛)$/.test(value) ? true : 'value';
  if (op === 'remove_ability') return target === 'self' && (/섀도우/.test(value) || (ST_T.includes(trigger) && value === '능력 제거' && dur === 'instant')) ? true : 'operation';
  if (op === 'modify_coin' && /^coin=\+\d+$/.test(value) && dur === 'n_turns:1' && ['activated','on_soul_cost'].includes(trigger)) return true;   // 3-29: 그 턴만 코인 개수 +N
  if (op === 'modify_coin') return /^coin_rate=[+\-]\d+%$/.test(value) ? true : 'value';
  if (t === 'I' && op === 'grant_skill' && value === 'skill=용의서약' && target === 'equipped_unit' && dur === 'while_equipped') return true;   // 3-29: 효과는 같은 아이템의 on_destroy 행
  if (op === 'apply_status') return statusArg(value, dur) ? true : 'value';
  if(op==='remove_status')return value==='status=all'&&dur==='instant'&&TARGETS.has(target)?true:'value';
  if (op === 'grant_skill') { const n = skillArg(value); return n && GRANT_DUR.test(dur) && (!GROUPS || !GROUPS.fx || skillLib({ cards: GROUPS.src, effects: GROUPS.fx }).m[n] || selfGrant(GROUPS.fx, row[6])) ? true : 'value'; }
  if (op === 'create_card' && (target === 'ally_empty_slot' || target === 'next_ally_field_unit') && magicMakePlan(value)) return true;
  if (op === 'create_card') return CREATE_T.has(target) ? (cardArg(value, 'U') || poolIds(value) ? true : 'value') : 'target';
  if (op === 'transform_card') { const tg = value.match(XFORM_SK); if (tg) return cardArg(tg[1], 'U') && (!GROUPS || !GROUPS.fx || skillLib({ cards: GROUPS.src, effects: GROUPS.fx }).m[tg[2].replace(/기술$/, '')]) ? true : 'value'; return cardArg(value, 'U') ? true : 'value'; }   // 3-23: "카드;기술" = 교체 + 그 기술 부여(펭귄체인지)
  if (op === 'equip_card') return cardArg(value, 'I') ? true : 'value';
  if (op === 'equip_rule') return target === 'self' && /^item=/.test(value) && cardArg(value, 'I') ? true : 'value';   // 3-17: 성장 유닛(3턴째 정해진 아이템 장착)
  if (op === 'reset_stats' && trigger === 'activated' && target === 'all_allies' && RESTORE.test(value) && dur === 'instant') return true;   // 3-29: 큐어·오로라베리어
  if (op === 'convert_soul' && trigger === 'on_enchant' && target === 'slot_unit' && value === 'from=무소울1;to=자신 속성 유소울' && dur === 'permanent') return true;   // 3-29: 황금들판
  return 'operation';
}

// ---------- 대상 ----------
const units = P => P.field.filter(x => x && x.kind === 'U');      // 앞(1번)부터, 행동불능 여부 상관없음(12-18 확정)
// '행동가능 다음 유닛'이라고 적힌 효과(효과 ID + e 적군 / a 아군)
const READY_NEXT = new Set('X00055e X00152e X00166a X00166e X00169e X00233a X00251e X00315a X00415e X00420e X00422a X00441e X00465e X01929e X01972e X01973e X02022e X02054e X02072a X02311e X02481a X02565e X02567e X02671e X02707e X06736a X06736e X06990e X07050e X07095a X07131e X07144e X07150e X07152e X07199a X07209e X07263a X07328e X07391e X07677e X07708e X07744e X07875e X07891e X07896e X07910e X07911e X07951e X07966e X07975e X07983e X07989a X08204e X08206e X08272e X08279a X08451a X08475e X08520e X08521a X08610e X08628a X08643e X08654a X08654e X08724a X08731a X08779e X08780e X08787e X08789e X08821e X08864e X08865a X08866a X08912e X08951e X08982e X09002e X09004a X09072e X09146e X09157e X09174a X09175a X09196e X09203a X09223e X09224e X09298e X09318e X09405e X09417e X09432a X09432e'.split(' '));
const readyRow = (row, foe) => READY_NEXT.has(row[6] + (foe ? 'e' : 'a'));
const readyCtx = row => row[2].startsWith('next_') && readyRow(row, row[2] === 'next_enemy_field_unit') ? { ready: true, nth: +(row[1].match(/다음 행동가능 유닛(\d)$/)?.[1] || 1) } : null;
export function resolveTargets(S, owner, target, ctx) {
  const me = S.players[owner], foe = S.players[1 - owner];
  let m;
  if (target === 'self') return ctx.self ? [ctx.self] : [];
  if (target === 'equipped_unit') return ctx.unit ? [ctx.unit] : [];
  if (target === 'slot_unit') return ctx.slotUnit && ctx.slotUnit.kind === 'U' ? [ctx.slotUnit] : [];
  if (target === 'all_enemies') return units(foe);
  if (target === 'all_allies') return units(me);
  if (target === 'both_sides') return [...units(me), ...units(foe)];   // 3-19: 양 진영 필드 유닛 전부
  if (target === 'last_enemy_field_unit') return units(foe).slice(-1);
  if (target === 'enemy_field_unit_lowest_level') { const L = units(foe); return L.length ? [L.reduce((a, b) => (b.lv < a.lv ? b : a))] : []; }
  if (target === 'enemy_field_unit_highest_level') { const L = units(foe); return L.length ? [L.reduce((a, b) => (b.lv > a.lv ? b : a))] : []; }   // 3-35: 같은 레벨이면 앞쪽
  if (target === 'last_ally_field_unit') return units(me).slice(-1);
  if (target === 'opponent') return ctx.foe ? [ctx.foe] : [];
  // 다음 유닛 = 전투 상대(파괴됐으면 그 자리) 뒤 / 자신 뒤의 첫 유닛
  // ctx.ready = 글이 '행동가능 다음 유닛': 행동 못 하는 유닛은 건너뜀(12-24 사용자). nth = 다음 행동가능 유닛 1·2
  const rd = u => !ctx.ready || (!u.acted && !stunned(u)), nt = (ctx.nth || 1) - 1;
  if (target === 'next_enemy_field_unit') { const s = ctx.foeSlot ?? (ctx.foe ? ctx.foe.slot : -1); return units(foe).filter(u => u.slot > s && u !== ctx.foe && rd(u)).slice(nt, nt + 1); }
  if (target === 'next_ally_field_unit') { const s = ctx.self ? ctx.self.slot : -1; return units(me).filter(u => u.slot > s && rd(u)).slice(nt, nt + 1); }
  if ((m = target.match(/^(enemy|ally)_field_unit_(\d)$/))) {
    const snap = ctx.numSnap?.[m[1]];   // 1·2·3번을 함께 치는 마법: 앞 번호가 죽어도 번호는 발동 순간 그대로(12-24 점검)
    if (snap) { const v = snap[+m[2] - 1]; return v && S.players[v.owner].field[v.slot] === v ? [v] : []; }
    const u = units(m[1] === 'enemy' ? foe : me)[+m[2] - 1];
    return u ? [u] : [];
  }
  return [];
}

// ---------- 실행 ----------
// hooks: { ev(e), destroy(P, u, why), stat(u,k) } — game.js가 넘김
// 3-39: 상대에게 건 상태의 설명 행('중급망각 | enemy_field_unit_1 | 코인 변경')은 상태에 걸린 유닛 자신에게 적용한다
const FOE_TARGET = /^(opponent|enemy_field_unit_(\d|one|highest_level|lowest_level)|last_enemy_field_unit|all_enemies)$/;
function statusSelfRow(row, rows, name) {
  const [tr, cond, target, op] = row;
  if (tr !== 'on_status_start' && tr !== 'on_status_end') return row;
  if (!FOE_TARGET.test(target) || !['modify_stats', 'set_stats', 'modify_coin', 'grant_skill', 'replace_skill'].includes(op) || !cond.replace(/\s+/g, '').includes(name)) return row;
  const applied = rows.some(a => a[3] === 'apply_status' && a[6] === row[6] && FOE_TARGET.test(a[2]) && a[4].split(';')[0] === 'status=' + name);
  return applied ? [tr, cond, 'self', ...row.slice(3)] : row;
}
// 유닛에게서 아이템을 떼면 그 아이템이 주던 능력치·기술도 함께 없어짐(교체 장착 fxEquip과 같게)
function unwear(u) {
  const id = u.item.id; u.item = null; u.mods = u.mods.filter(m => m.src !== id); if (u.gsk?.src === id) u.gsk = null;
}
// 교체로 소각장에 넣은 원래 카드가 효과 안에서 다른 곳(핸드·덱·필드·백필드)으로도 옮겨졌으면 소각장 쪽을 뺌. 소각장에 두 번 들어간 것도 한 장으로
export function settleSwaps(S) {
  const L = S.swapped; if (!L) return; S.swapped = null;
  for (const [card, i] of L) {
    const g = i, at = g.lastIndexOf(card); if (at < 0) continue;
    const same = c => c && (c === card || c.k === card.k); let n = 0;
    for (const P of S.players) { for (const Z of [P.hand, P.deck, P.back, P.grave]) n += Z.filter(same).length; for (const u of P.field) if (u && u.kind !== 'X' && (same(u.card) || same(u.item))) n++; }
    if (n > 1) g.splice(at, 1);
  }
}
const AP1_ROWS = new Set(['X00076', 'X00036', 'X00077', 'X00086', 'X00080', 'X09419']);
// 지금 발동 중인 마법의 칸(앞 카드가 빠져 당겨지면 같이 바뀜)
// 마법이 '다음 위치'에 만드는 카드의 칸: 마법 바로 다음(여러 장이면 만든 순서대로), 뒤 카드는 한 칸씩 밀림. 자리가 없으면 -1 (12-25 원작 확인)
function compactSide(F) { let k = 0; for (let i = 0; i < F.length; i++) if (F[i]) { const u = F[i]; F[i] = null; F[k] = u; u.slot = k++; } }
function nextSlot(S, ctx, side, F) {
  const sr = S.shadowRun;   // 섀도우의 '다음 위치'도 자신 바로 뒤에 끼워 넣음(원작)
  if (sr && !S.castM) {
    if (side !== sr.u.owner) return F.findIndex((x, j) => !x && j > (ctx.mslot ?? -1));
    if (F.every(Boolean)) return -1;
    compactSide(F); const m = F.filter(Boolean).length, to = Math.min((F.indexOf(sr.u) < 0 ? sr.slot : sr.u.slot) + 1 + sr.made, m);
    for (let i = m; i > to; i--) { F[i] = F[i - 1]; F[i].slot = i; } F[to] = null; sr.made++; return to;
  }
  if (S.dying && !S.castM && side === S.dying.owner) {   // 파괴될 때의 '다음 위치' = 자신이 있던 자리 바로 뒤
    if (F.every(Boolean)) return -1; const d = S.dying, here = F.indexOf(d), at0 = here >= 0 ? here + 1 : F.slice(0, d.slot).filter(Boolean).length;
    compactSide(F); const m = F.filter(Boolean).length, to = Math.min(at0, m); for (let i = m; i > to; i--) { F[i] = F[i - 1]; F[i].slot = i; } F[to] = null; return to;
  }
  const b = castSlot(S, ctx); if (!S.castM || b == null || side !== S.castM.owner) return F.findIndex((x, j) => !x && j > (b ?? -1));
  const at = b + 1 + (S.castMade || 0), end = F.findIndex((x, i) => !x && i >= Math.min(at, F.filter(Boolean).length)); if (end < 0) return -1;
  const to = Math.min(at, end); for (let i = end; i > to; i--) { F[i] = F[i - 1]; if (F[i]) F[i].slot = i; }
  F[to] = null; S.castMade = (S.castMade || 0) + 1; return to;
}
const castSlot = (S, ctx) => (S.castM && ctx.sourceCard === S.castM.card ? S.castM.slot : ctx.mslot);
// 무속성만 생산하면 1종, 다른 속성과 섞이면 그 속성들만 센다. 비용과 생산량은 바꾸지 않는다.
export function productionKinds(S, P) {
  const colors = new Set();
  let neutral = false;
  for (const land of P.back) {
    const pr = land.prodOv || S.cards[land.id].prod;
    if (!pr) continue;
    for (const [at,n] of Object.entries(pr.a || {})) if (n > 0) colors.add(at);
    if (pr.t > 0) neutral = true;
  }
  return colors.size || Number(neutral);
}

export const handUnitUpkeep = (S,h) => Math.max(0, (S.cards[h.id].up || 0) + (h.hup || 0) - (h.episodeBack ? h.episodeUp || 0 : 0));

export function customApi(S, H, owner, dur, ctx = {}) {
  const me = S.players[owner], foe = S.players[1 - owner], c = condCtx(S, H, owner, {}, undefined), born0 = S.uid;
  // 핸드 유닛은 소환 시 적용될 유지비로 NCS를 구분한다. 지불 비용은 바꾸지 않는다.
  const handUp = h => handUnitUpkeep(S,h);
  const handColored = h => Math.max(0, (h.lvOv ?? S.cards[h.id].lv) - handUp(h));
  // 필드 유닛의 비용은 현재 소울 구성. 인쇄 정보는 S.cards에 유지한다.
  const d = u => {
    const base = cdOf(c, u);
    if (u.kind !== 'U' || !(u.soulOv || u.ncs || u.card.costOv || u.neutralAdd || u.lv !== base.lv)) return base;
    return { ...base, cost: { a: fieldSoulBase(S, u).a, t: u.lv ?? base.lv } };
  };
  const live = u => S.players[u.owner].field[u.slot] === u;
  const run = (L, spec, op, fmt) => {                 // 값을 모두 계산한 뒤 적용
    const plan = L.map(u => [u, Object.entries(spec).map(([k, v]) => [k, typeof v === 'function' ? v(u) : v])]);
    for (const [u, kv] of plan) { const val = fmt(kv); if (val && live(u)) apply(S, H, u, op, val, dur, {}); }
  };
  return {
    S, me, foe, turn: S.turn, get mslot() { return castSlot(S, ctx); }, A: fieldU(me), B: fieldU(foe), d, card: x => S.cards[x.id],
    raw: (u, k) => H.stat(u, k),
    // 능력치를 n으로 나눈 값: 마이너스는 크기를 나누고 부호 유지(-3의 절반: 내림 -1, 올림 -2)
    part: (u, k, n, round) => { const v = H.stat(u, k); return Math.sign(v) * round(Math.abs(v) / n) || 0; },   // 지금 값 그대로(AP·DP 마이너스 가능): 비교·합계·값 옮기기
    st: (u, k) => Math.max(0, H.stat(u, k)), eq: (u, e) => (d(u).eq || []).includes(e), len: u => nameLen(d(u)),
    up: u => upOf(c, u), colored: u => soulsOf(c, u).a,
    coins: u => coinCount(u.coinEff || u.coin || {}), ilv: u => (u.item && S.cards[u.item.id].lv) || 0,
    handUp, handColored,
    hand: P => handCd(c, P), handEmpty: P => Math.max(0, S.opt.hand - handCount(P)), empty: P => P.field.filter(x => !x).length,
    mu: P => Math.max(0, P.soul.t),   // 남은 무소울 = 총 소울(확정 규칙, 묶음 85 정정)
    kill: L => { for (const u of L) if (live(u)) { const P = S.players[u.owner]; if (u.kind === 'M') { P.field[u.slot] = S.casting ? { kind: 'X', card: u.card, owner: P.i, slot: u.slot, lv: 0, base: { ap: 0, dp: 0, hp: 0 }, sym: {}, st: [], mods: [], acted: true } : null; P.grave.push(u.card); H.ev({ e: 'magicGone', p: P.i, id: u.card.id, slot: u.slot }); } else if (!hpProtected(u)) H.destroy(P, u, 'effect'); } },
    vanish: L => { for (const u of L) if (live(u)) H.destroy(S.players[u.owner], u, 'effect'); },   // 소멸: ★·▲ HP도 사라짐
    // 'N번부터 단계별' 합계 피해: 앞 대상이 받고 남은 만큼 다음 대상으로
    pool: (L, n, o) => { const order = Array.isArray(o) ? o.map(k => k.toUpperCase()).join('→') : o || 'AP→DP→HP', keys = order.toLowerCase().split('→'); for (const u of L) { if (n <= 0) break; if (!live(u)) continue; const k = Math.min(n, keys.reduce((a, s) => a + Math.max(0, H.stat(u, s)), 0) + (keys.includes('dp') && keys.includes('hp') ? Math.min(0, H.stat(u, 'dp')) : 0)); if (k <= 0) continue; apply(S, H, u, 'deal_damage', `damage=${k};order=${order}`, 'instant', {}); n -= k; } },
    symbol: (L, v) => { for (const u of L) if (live(u)) apply(S, H, u, 'set_symbol', v, dur, {}); },
    onlyField: f => { const L = fieldU(me).map(d); return L.length > 0 && L.every(f); },
    add: (L, spec) => run(L, spec, 'modify_stats', kv => kv.filter(([, v]) => v).map(([k, v]) => `${k}=${v > 0 ? '+' : ''}${v}`).join(';')),
    // 공격흡수·생명흡수: ▲▼★ 무시, 하한 없음(AP -1, HP 0 → 파괴). 데미지가 아님(12-10 확정)
    drain: (u, k) => { if (!u || !live(u)) return; u.mods.push({ s: k, d: -1, until: 'perm', force: true, post: !!u.flips, src: ctx.src }); if (k === 'hp' && H.stat(u, 'hp') <= 0) H.destroy(S.players[u.owner], u, 'skill'); },
    addT: (L, spec, t) => { const keep = dur; dur = t; run(L, spec, 'modify_stats', kv => kv.filter(([, v]) => v).map(([k, v]) => `${k}=${v > 0 ? '+' : ''}${v}`).join(';')); dur = keep; },
    nlen: data => nameLen(data),
    dropLands: (P, f, n) => { for (let k = 0; k < n; k++) { const i = P.back.findIndex(f); if (i < 0) break; const [L] = P.back.splice(i, 1); P.grave.push(L); H.ev({ e: 'terrainGone', p: P.i, id: L.id }); synergy(S, null); } },
    // 3-73: 새로 만들기·바꾸기·핸드에서 버리기
    make: (name, where = 'next', n = 1, stun = false, side = owner, cid) => { if (dyingFull(S, S.players[side])) return; const has = t => Object.keys(S.cards).find(k => S.cards[k].n === name && S.cards[k].t === t), mg = !has('U') && has('M');
      if (mg) { const F = S.players[side].field; let k = 0; for (; k < n; k++) { const i = where === 'empty' ? F.findIndex(x => !x) : where === 'last' ? F.findLastIndex(Boolean) + 1 : nextSlot(S, ctx, side, F); if (i < 0 || i >= F.length || F[i]) break; F[i] = { kind: 'M', card: { id: mg, k: S.uid++, made: true }, owner: side, slot: i, lv: S.cards[mg].lv || 0, acted: stun, placedTurn: S.turn }; H.ev({ e: 'magicMade', p: side, id: mg, slot: i }); } return k; }
      const t = { next: 'next_ally_field_unit', last: 'last_ally_field_unit', empty: 'ally_empty_slot' }[where]; let made = 0; for (let i = 0; i < n; i++) made += createCard(S, H, side, t, `card=${name}${stun ? ';행동불능' : ''}`, { ...(side === owner ? ctx : {}), ...(cid && { copyId: cid }) }) || 0; return made; },
    become: (u, id) => { if (live(u)) H.transform(u, id, { since: born0 }); },
    morph: (L, name) => { const id = cardArg(name, 'U') || cardArg(name, 'M'); if (id) for (const u of L) if (live(u)) H.transform(u, id, { since: born0 }); },
    morphTo: (u, id) => { if (live(u)) H.transform(u, id, { since: born0 }); },
    give: (P, name) => { const id = Object.keys(S.cards).find(k => S.cards[k].n === name); if (id && !handFull(P)) { handAdd(P, { id, k: S.uid++, made: true }); H.ev({ e: 'toHand', p: P.i, id }); } },
    discard: (P, f) => { const h = handCards(P).find(c => f(cdOf({ S }, c))); if (!h) return null; const d = cdOf({ S }, h); handRemove(P, h); P.grave.push(h); return d; },
    swapHand: (P, f, name, n = 99) => { const id = Object.keys(S.cards).find(k => S.cards[k].n === name); if (!id) return 0; let k = 0; for (const h of handCards(P)) { if (k >= n) break; if (f(cdOf({ S }, h))) { h.id = id; h.made = true; k++; } } return k; },
    swapLand: (P, from, to, n = 1) => { const id = Object.keys(S.cards).find(k => S.cards[k].n === to); if (!id) return; let k = 0; for (const L of P.back) { if (k >= n) break; if (S.cards[L.id].n === from) { L.id = id; k++; } } if (k) synergy(S, null); },
    coin: (L, n) => { n = Math.max(-9, Math.min(9, n | 0)); if (!n) return; for (const u of L) if (live(u)) apply(S, H, u, 'modify_coin', ['ap', 'dp', 'hp'].map(k => `${k}_coin=${n > 0 ? '+' : ''}${n}`).join(';'), 'n_turns:1', {}); },
    coinSet: (L, n) => { for (const u of L) if (live(u)) apply(S, H, u, 'set_stats', `coin=${n}`, 'n_turns:1', {}); },
    // 3-81: 히어로 포인트·NCS 교체·재생성·지형 생성
    src: ctx.sourceCard, attacking: () => S.attacker === owner,
    // R1: 지정 칸에 소환(어느 편이든), 모든 히어로 카운터 증감
    summonIn: (P, card, i, o = {}) => dyingFull(S, P) ? null : (i < 0 || i >= P.field.length || P.field[i] ? null : H.summon(P, card.id, i, { ...o, card })),
    // 필드 at칸에 끼워 넣기(뒤 카드는 한 칸씩 밀림, 자리가 없으면 실패). 원작의 '필드 삽입'과 같음
    putAt: (P, at, card, o = {}) => { if (dyingFull(S, P)) return null; const F = P.field, n = F.findLastIndex(Boolean) + 1; compactSide(F); const m = F.filter(Boolean).length; if (m >= F.length || n < 0) return null; const i = Math.max(0, Math.min(at, m)); for (let j = m; j > i; j--) { F[j] = F[j - 1]; F[j].slot = j; } F[i] = null;
      const c0 = typeof card === 'string' ? { id: card, k: S.uid++, made: true } : card; if (S.cards[c0.id].t === 'M') { F[i] = { kind: 'M', card: c0, owner: P.i, slot: i, lv: c0.lvOv ?? S.cards[c0.id].lv ?? 0, acted: !!o.stun, placedTurn: S.turn }; H.ev({ e: 'magicMade', p: P.i, id: c0.id, slot: i }); return F[i]; }
      H.summon(P, c0.id, i, { ...o, card: c0 }); return F[i]; },
    // 레벨을 n으로 하고 전부 자기 속성 유소울로(유지비 0). perm이 아니면 그 턴만
    paint: (u, n, perm, at = d(u).at) => { if (!live(u)) return; n = Math.max(0, Math.min(10, n)); if (!perm) { u.lvBack ??= u.lv; u.soulBack = u.soulBack || { v: u.soulOv }; u.updBack ??= u.upd || 0; }
      u.lv = n; u.soulOv = { a: at && at !== '무' && at !== '없음' ? { [at]: n } : {}, t: n }; delete u.neutralAdd; u.upd = -(S.cards[u.card.id].up || 0) + (u.handUp || 0); },
    addUp: (u, n) => { n = Math.min(n, 10 - u.lv); if (live(u) && n) { u.upd = (u.upd || 0) + Math.max(-upkeepOf(S, u), n); } },
    // 필드 카드를 뽑아 다른 편(또는 같은 편) 필드 at칸에 끼워 넣음. stun: true 행동불능 / false 행동가능 / 없으면 그대로
    moveTo: (u, P, at, stun) => { const Q = S.players[u.owner]; if (!live(u) || P !== Q && P.field.filter(Boolean).length >= P.field.length) return null; Q.field[u.slot] = null; compactSide(Q.field); const F = P.field; compactSide(F); const m = F.filter(Boolean).length, i = Math.max(0, Math.min(at, m)); for (let j = m; j > i; j--) { F[j] = F[j - 1]; F[j].slot = j; } F[i] = u; u.slot = i; u.owner = P.i; if (stun != null) u.acted = stun; H.ev({ e: 'moved', p: P.i, slot: i, id: u.card.id }); synergy(S, null); return u; },
    // 필드 유닛을 어느 편 핸드로(빈칸 필요, 아이템은 소각장)
    handTo: (u, P, front) => { if (!live(u) || handFull(P)) return null; const Q = S.players[u.owner]; Q.field[u.slot] = null; if (S.casting) compactSide(Q.field); if (u.item) Q.grave.push(u.item); handAdd(P, u.card); H.ev({ e: 'toHand', p: P.i, id: u.card.id }); synergy(S, null); return u.card; },
    // 무속성 소울 수(무소울+NCS) = 레벨 - 유소울
    blank: u => soulsOf(c, u).w, colors: u => ({ ...fieldSoulBase(S, u).a }),
    // 필드 유닛과 핸드 카드 맞바꾸기(제자리), 두 유닛의 자리 맞바꾸기
    tradeHand: (u, P, h) => { const Q = S.players[u.owner], i = P.hand.indexOf(h), at = u.slot; if (i < 0 || !live(u)) return null; Q.field[at] = null; P.hand[i] = null; const v = H.summon(Q, h.id, at, { card: h }); P.hand[i] = u.card; if (u.item) Q.grave.push(u.item); H.ev({ e: 'toHand', p: P.i, id: u.card.id }); return S.players[u.owner].field[at]; },
    tradeField: (a, b) => { if (!live(a) || !live(b)) return; const [i, j, P, Q] = [a.slot, b.slot, a.owner, b.owner]; S.players[P].field[i] = b; S.players[Q].field[j] = a; a.slot = j; b.slot = i; a.owner = Q; b.owner = P; H.ev({ e: 'moved', p: P, slot: i, id: b.card.id }); synergy(S, null); },
    // 필드에서 뽑기(어디로 갈지는 부른 쪽이 정함)
    pull: u => { if (!live(u)) return null; const Q = S.players[u.owner]; Q.field[u.slot] = null; if (u.item) Q.grave.push(u.item); compactSide(Q.field); synergy(S, null); return u.card; },
    // 핸드에서 꺼내기
    takeHand: (P, h) => { handRemove(P, h); return h; }, hands: P => handCards(P), hd: h => cdOf({ S }, h),
    heroAll: n => heroPoint(S, H, owner, `hero=아군 보유한 모든 히어로 능력 카운터;count=+${n}`, ctx.src, ''),
    // 발동 중인 마법 자신도 '아군 필드 카드'로 셈(12-24 사용자): 필드에서 빠진 상태면 1
    selfOut: () => ctx.sourceCard && !me.field.some(v => v?.card === ctx.sourceCard) ? 1 : 0,
    srcLv: () => ctx.sourceCard?.lvOv ?? (S.cards[ctx.src]?.lv || 0),
    ncsCast: () => !!ctx.sourceCard?.costOv && !Object.values(ctx.sourceCard.costOv.a || {}).some(n => n > 0),
    idOf: (name, t) => Object.keys(S.cards).find(k => S.cards[k].n === name && (!t || S.cards[k].t === t)),
    hero: name => heroPoint(S, H, owner, `hero=${name};count=+1`, ctx.src, ''),
    attrKinds: () => productionKinds(S, me),
    hasColoredProduction: () => Object.values(prodOf(c, me)).some(n => n > 0),
    // 레벨을 바꾼 카드(오르면 무소울 비용 증가, 내리면 무소울부터 감소). ncs = 속성 요구 없음
    cardAt: (id, lv, ncs) => { const cd = S.cards[id], c0 = cd.cost || { a: {}, t: cd.lv || 0 }, cost = ncs ? { a: {}, t: c0.t } : { a: { ...c0.a }, t: c0.t }; let d = lv - (cd.lv || 0); cost.t += Math.max(0, d); for (; d < 0; d++) { const n = Object.values(cost.a).reduce((x, y) => x + y, 0); if (cost.t > n) cost.t--; else { const k = Object.keys(cost.a).find(x => cost.a[x] > 0); if (!k) break; cost.a[k]--; cost.t--; } } const h = { id, k: S.uid++, made: true }; if (ncs || lv !== cd.lv) Object.assign(h, { lvOv: lv, lvPerm: true, costOv: cost }); return h; },
    setHand: (P, i, card) => { handNorm(P); P.hand[i] = card; H.ev({ e: 'toHand', p: P.i, id: card.id }); },
    addHand: (P, card) => { if (handFull(P)) return false; handAdd(P, card); H.ev({ e: 'toHand', p: P.i, id: card.id }); return true; },
    graveN: (P, f) => P.grave.filter(c => f(S.cards[c.id], c)).length,
    burn: (P, f, n) => { let k = 0; for (let i = P.grave.length - 1; i >= 0 && k < n; i--) if (f(S.cards[P.grave[i].id], P.grave[i])) { P.grave.splice(i, 1); k++; } return k; },   // 소각장에서 완전 제거
    summonSlot: (card, i) => H.summon(me, card, i, {}),
    summonAt: (card, where, o = {}) => { if (dyingFull(S, me)) return null; const F = me.field, i = where === 'last' ? F.findLastIndex(Boolean) + 1 : nextSlot(S, ctx, me.i, F); if (i < 0 || i >= F.length || F[i]) return null; return H.summon(me, card, i, o); },
    frontMagic: id => { const F = me.field, at = F.findIndex(x => !x); if (at < 0) return false; for (let i = at; i > 0; i--) { F[i] = F[i - 1]; F[i].slot = i; } F[0] = { kind: 'M', card: { id, k: S.uid++, made: true }, owner, slot: 0, lv: S.cards[id].lv || 0, acted: false, placedTurn: S.turn }; H.ev({ e: 'magicMade', p: owner, id, slot: 0 }); synergy(S, null); return true; },
    newLand: (P, name) => { const id = Object.keys(S.cards).find(k => S.cards[k].n === name && S.cards[k].t === 'L'); if (!id || P.back.length >= S.opt.backfield) return false; P.back.push({ id, k: S.uid++, made: true }); H.ev({ e: 'terrain', p: P.i, id }); synergy(S, null); return true; },
    // 3-90: 필드 코인을 그 턴만 바꿈(f(칸, 능력치) → 새 칸|null|undefined=그대로), 핸드에서 나온 유닛의 저장값 적용
    coinTurn: (L, f) => { for (const u of L) if (live(u) && u.kind === 'U') { const n = {}; for (const k of STATS) { const v = f(u.coin[k], k, u); n[k] = v === undefined ? u.coin[k] : v; } u.coinBack = u.coinBack || u.coin; u.coin = n; const add = u.coinAdd; u.coinEff = add || u.stCoinSet != null ? Object.fromEntries(STATS.map(k => [k, n[k] ? { ...n[k], n: Math.max(0, Math.min(5, u.stCoinSet ?? n[k].n + (add?.[k] || 0))) } : null])) : null; } },
    handExtras: (u, card) => H.handExtras(u, card),
    soulTurn: (u, soul) => { if (!live(u)) return; u.soulBack = u.soulBack || { v: u.soulOv }; u.soulOv = soul; },
    // 건 카드(src)를 남겨 상태를 검: 그 카드의 states 정의가 쓰임
    bestow: (L, name, turns, src) => { if (muted(ctx.unit || ctx.self, ctx.unitSrc)) return; for (const u of L) if (live(u)) giveStatus(S, H, u, name, turns, src, null); },
    handCoin: h => ({ ...unitStats(S.cards[h.id], { B: me.back.length, H: handCount(me), F: me.field.filter(Boolean).length, T: S.turn }).coin, ...h.hcoin }),
    symOf: (u, k) => symOf(u, k),
    skillEntry: name => { const L = skillLib(S).m[name]; return L ? { name, rows: L.rows, atk: L.atk, left: Infinity, src: null } : null; },
    prod: L => L.prodOv || S.cards[L.id].prod || { a: {}, t: 0 },
    // 소각장에 간 아이템 원본 it 를 유닛들에게 옮겨 장착. 한 곳이라도 장착되면 원본은 소각장에서 뺌(유닛·소각장 중복 방지)
    regive(it, L) { this.afterAttack(() => { let got = false; for (const u of L) { const old = u.item; this.equip(u, it.id); if (u.item && u.item !== old) got = true; } if (got) this.ungrave(it); }); },
    ungrave: it => { for (const P of S.players) { const i = P.grave.indexOf(it); if (i >= 0) P.grave.splice(i, 1); } },
    live, breakItem: u => { if (u.item) { S.players[u.owner].grave.push(u.item); H.ev({ e: 'itemGone', p: u.owner, id: u.item.id }); unwear(u); synergy(S, null); } },
    landAt: (P, at) => { const i = P.back.findIndex(x => S.cards[x.id].at === at); if (i < 0) return false; const [L] = P.back.splice(i, 1); P.grave.push(L); H.ev({ e: 'terrainGone', p: P.i, id: L.id }); synergy(S, null); return true; },
    kind: u => [...(d(u).eq || [])].sort().join(), both: (P, n) => handCd(c, P).filter(x => x.n === n).length + P.grave.filter(x => S.cards[x.id].n === n).length,
    status: (L, name, turns) => {                     // 유닛 직접 코드가 건 상태는 건 카드(src)와 그 상태의 효과 ID를 남김
      if (muted(ctx.unit || ctx.self, ctx.unitSrc)) return;
      const src = ctx.unitSrc || (CUSTOM[ctx.src]?.statuses?.[name] || CUSTOM[ctx.src]?.states?.[name] ? ctx.src : null), row = src && (S.effects?.[src] || []).find(r => r[3] === 'apply_status' && statusArg(r[4], r[5])?.name === ST(name));
      for (const u of L) if (live(u)) giveStatus(S, H, u, name, turns, src, row ? row[6] : null); },
    grant: (L, name, dur = 'n_turns:1') => { for (const u of L) if (live(u)) grantSkill(S, H, u, name, dur, null); },
    grantOwn: (L, name, atk = true, left = 1) => { for (const u of L) if (live(u) && u.kind === 'U') { u.gsk = { name, rows: [], atk, left, src: null, from: ctx.src }; if (atk) u.sealed = false; H.ev({ e: 'grantSkill', p: u.owner, slot: u.slot, name, turns: left === Infinity ? -1 : left }); } },
    addOwn: (L, name) => { for (const u of L) if (live(u) && u.kind === 'U' && !u.xsk?.some(s => s.name === name && s.from === ctx.src)) { u.xsk = [...(u.xsk || []), { name, from: ctx.src }]; H.ev({ e: 'grantSkill', p: u.owner, slot: u.slot, name, turns: -1 }); } },
    stripItems: L => { for (const u of L) if (u.item && !handFull(foe)) { handAdd(foe, u.item); H.ev({ e: 'toHand', p: foe.i, id: u.item.id }); unwear(u); synergy(S, null); } },
    toHand: L => { for (const u of L) { const P = S.players[u.owner]; if (!live(u) || handFull(P)) continue; P.field[u.slot] = null; if (u.item) P.grave.push(u.item); handAdd(P, u.card); H.ev({ e: 'toHand', p: P.i, id: u.card.id }); } synergy(S, null); },
    toDeck: L => { for (const u of L) { const P = S.players[u.owner]; if (!live(u)) continue; P.field[u.slot] = null; if (u.item) P.grave.push(u.item); P.deck.unshift(u.card); H.ev({ e: 'toDeck', p: P.i, id: u.card.id }); } synergy(S, null); },
    toBack: L => { for (const u of L) { const F = S.players[u.owner].field; if (!live(u)) continue; const last = F.findLastIndex(Boolean); if (u.slot === last) continue; F[u.slot] = null; if (last + 1 < F.length) { F[last + 1] = u; u.slot = last + 1; } else { for (let i = u.slot; i < F.length - 1; i++) { F[i] = F[i + 1]; if (F[i]) F[i].slot = i; } F[F.length - 1] = u; u.slot = F.length - 1; } } synergy(S, null); },
    afterAttack: fn => H.afterAttack ? H.afterAttack(fn) : fn(),
    equip: (u, id, o) => { if (live(u) && id) H.equip(u, id, o || {}); },
    toNeutral: u => { if (live(u)) convertFieldSoul(S, H, u, false); },
    toColor: u => { if (live(u)) convertFieldSoul(S, H, u, true); },
    cast: id => { if ((S.castDepth || 0) > 1) return; S.castDepth = (S.castDepth || 0) + 1; try { runEffects(S, H, id, owner, ['activated'], { ...ctx, src: id, sourceCard: { ...ctx.sourceCard, id } }); } finally { S.castDepth--; if (!S.castDepth) delete S.castDepth; } },   // 다른 마법과 같은 효과
    handMod: (P, f, spec) => { let k = 0; for (const h of handCards(P)) if (f(cdOf({ S }, h))) { h.hm = h.hm || []; for (const [s, d] of Object.entries(spec)) h.hm.push({ s, d, perm: true }); k++; if (k >= (spec.max || 99)) break; } return k; },
    toFront: u => { const F = S.players[u.owner].field; if (!live(u) || !u.slot) return; for (let i = u.slot; i > 0; i--) { F[i] = F[i - 1]; if (F[i]) F[i].slot = i; } F[0] = u; u.slot = 0; synergy(S, null); },
    magics: P => P.field.filter(x => x && x.kind === 'M'), has: (u, n) => !!u.st?.some(s => s.name === n),
    only: f => { const L = [...handCd(c, me).filter(x => x.t === 'U'), ...fieldU(me).map(d)]; return L.length > 0 && L.every(f); },
    back: (P, n) => P.back.filter(x => S.cards[x.id].n === n).length,
    coinN: (u, k) => (u.coinEff || u.coin || {})[k]?.n || 0,
    pureSoul: at => { const a = prodOf(c, me); return (a[at] || 0) > 0 && Object.entries(a).every(([k, v]) => k === at || !(v > 0)); },   // 백필드 '생성' 유소울
    land: P => { const L = P.back.shift(); if (L) { P.grave.push(L); H.ev({ e: 'terrainGone', p: P.i, id: L.id }); synergy(S, null); } },
    hp1: (L, f) => { const plan = L.map(u => [u, f(u)]); for (const [u, n] of plan) if (n > 0 && live(u)) apply(S, H, u, 'deal_damage', `hp=${n}`, 'instant', {}); },
    skill: u => skNow(S, u), stun: u => stunned(u),
    // 마주보는 유닛 = 칸 번호가 아니라 유닛끼리 센 순서가 같은 상대 유닛(마법 카드는 세지 않음, 12-25 원작 확인)
    facing: u => fieldU(S.players[1 - u.owner])[fieldU(S.players[u.owner]).indexOf(u)] || null,
    // 유소울 합(NCS 포함) = 레벨 - 유지비
    own: u => Math.max(0, u.lv - upkeepOf(S, u)),
    neutral: u => soulsOf(c, u).w,
    grave: (P, n) => P.grave.filter(x => S.cards[x.id].n === n).length,
    phys1: (L, f) => { const plan = L.map(u => [u, f(u)]); for (const [u, n] of plan) if (n > 0 && live(u)) apply(S, H, u, 'deal_damage', `physical_damage=${n}`, 'instant', {}); },
    base: data => unitStats(data, { B: me.back.length, H: handCount(me), F: me.field.filter(Boolean).length, T: S.turn }).base,
    phys: (L, n) => { for (const u of L) if (n > 0 && live(u)) apply(S, H, u, 'deal_damage', `physical_damage=${n}`, 'instant', {}); },
    set: (L, spec) => run(L, spec, 'set_stats', kv => kv.map(([k, v]) => `${k}=${k === 'hp' ? Math.max(0, v) : v < 0 ? '@' + v : v}`).join(';')),
    dmg: (L, n, o) => { const order = Array.isArray(o) ? o.map(k => k.toUpperCase()).join('→') : o || 'AP→DP→HP'; const plan = L.map(u => [u, typeof n === 'function' ? n(u) : n]); for (const [u, v] of plan) if (v > 0 && live(u)) apply(S, H, u, 'deal_damage', `damage=${v};order=${order}`, 'instant', {}); },
    hp: (L, n) => { for (const u of L) if (n > 0 && live(u)) apply(S, H, u, 'deal_damage', `hp=${n}`, 'instant', {}); },
  };
}
// 상태를 건 카드의 직접 코드 { on_status_start, on_status_end }. x.self = 상태가 걸린 유닛, x.stName, x.state = {left, n, total}
// false = 그 상태는 맡지 않음 → 원래 처리(효과 행, 공통 상태 표). 'table' = 효과 행 대신 공통 상태 표
let ANY_ST = null;   // 상태는 누가 걸었든 똑같이 돎(12-25 원작 확인): 건 카드에 정의가 없으면 같은 이름 상태를 정의한 다른 카드 것을 씀
function anyStatus(name) { if (!ANY_ST) { ANY_ST = new Map(); for (const c of Object.values(CUSTOM)) for (const [n, d] of Object.entries(c?.statuses || {})) if (Object.keys(d).length && !ANY_ST.has(n)) ANY_ST.set(n, d); } return ANY_ST.get(name) || null; }
// 기술을 '추가'로 주는 상태: 반대쪽(공격·방어) 기술은 그대로 둠. 나머지 상태의 부여는 둘 다 바꿈
const ADDST = new Set('세력 중급광폭화 라이즈업 트랜지션 중급트랜지션 트랜스포메이션 차원의진화'.split(' '));
function statusHook(S, H, u, s, key) { const m = skillMark([u]), was = u.gsk, r = statusHook0(S, H, u, s, key); if (!ADDST.has(s.name)) soloSkills(m); if (u.gsk && u.gsk !== was && u.gsk.left === 2) u.gsk.left = 1; return r; }   // 상태가 주는 기술은 그 턴만(다음 소울코스트에 다시 걸림)
function statusHook0(S, H, u, s, key) {
  // any = 다른 카드에 정의된 같은 이름 상태. 건 카드에 제 처리가 있으면 그것이 먼저
  const run = own => { const g = own[key === 'on_status_start' ? 'on' : 'end']; if (g) unitCustom(S, H, s.src || u.card.id, u.owner, g, { self: u, unit: u, src: s.src || u.card.id, stName: s.name, state: s }); return true; };
  const any = !STATUS[s.name] && !(s.src && (CUSTOM[s.src]?.states?.[s.name] || (S.effects?.[s.src] || []).some(r => r[0].startsWith('on_status') && r[6] === s.eid))) && anyStatus(s.name);
  const own = STATUS_ALL[s.name] || s.src && CUSTOM[s.src]?.statuses?.[s.name] || !(S.cards[s.src]?.t === 'U' && CUSTOM[s.src]?.[key]) && any;          // 카드가 직접 정의한 상태 { on, end }
  if (own) return run(own);
  // 카드별 상태 정의 CUSTOM[id].states[이름] = { start, end } (건 카드 종류와 무관, 다른 카드의 같은 이름 상태에는 영향 없음)
  const f = s.src && (CUSTOM[s.src]?.states?.[s.name]?.[key === 'on_status_start' ? 'start' : 'end'] || S.cards[s.src]?.t === 'U' && CUSTOM[s.src]?.[key]);
  if (!f) return any ? run(any) : false;
  const r = unitCustom(S, H, s.src, u.owner, f, { self: u, unit: u, src: s.src, sourceCard: u.card.id === s.src ? u.card : undefined, stName: s.name, state: s });
  return r === 'table' ? r : r !== false || (any ? run(any) : false);
}
// 마법 발동 뒤: 히어로 능력 등이 걸어 둔 '이번 턴 마법 사용 시' 처리(P.magicHook = {turn, id}, CUSTOM[id].onMagic)
// R1: 이번 턴 히어로 능력이 마법 처리를 바꿈. P.watch = [{turn, id}], CUSTOM[id].watch(x, card, caster) → true면 원래 효과 대신
export function magicWatch(S, H, caster, card) {
  if (card.ovw && CUSTOM[card.ovw]?.watch) {   // 영구히 효과가 바뀐 마법 카드
    let done = false;
    unitCustom(S, H, card.ovw, caster, x => { done = CUSTOM[card.ovw].watch(x, card, caster) === true; return done; }, { src: card.ovw });
    if (done) return true;
  }
  for (const P of S.players) for (const w of P.watch || []) {
    if (w.turn !== S.turn) continue;
    let done = false; const f = CUSTOM[w.id]?.watch;
    if (f) unitCustom(S, H, w.id, P.i, x => { done = f(x, card, caster) === true; return done; }, { src: w.id });
    if (done) return true;
  }
  return false;
}
export function magicUsed(S, H, owner, card) {
  const h = S.players[owner].magicHook, f = h && h.turn === S.turn && CUSTOM[h.id]?.onMagic;
  if (f) unitCustom(S, H, h.id, owner, x => f(x, card), { src: h.id });
}
function unitCustom(S, H, cardId, owner, f, ctx) {
  const x = customApi(S, H, owner, 'n_turns:1', S.cards[cardId]?.t === 'U' ? { ...ctx, unitSrc: cardId } : ctx);
  x.stName = ctx.stName; x.state = ctx.state;
  x.fromHand = !!ctx.fromHand;                                  // 직접 코드의 '핸드에서 소환' 조건
  x.self = ctx.self || ctx.unit; x.killer = ctx.killer || null; x.why = ctx.why;
  x.other = ctx.other || null; x.fx = ctx.fx || null; x.ap = ctx.ap;   // 전투 시점: 상대 유닛, 이번 공격 정보(fx.bonus·fx.reduce), 자신의 시작 AP
  // 기술 표에 없는 기술을 직접 코드로 부여: 동작은 CUSTOM[cardId].skills[name] = { on_attack, on_attack_post, on_defend, … }. 기본은 그 턴만
  x.grantOwn = (L, name, atk = true, left = 1) => { for (const u of L) if (x.live(u) && u.kind === 'U') { u.gsk = { name, rows: [], atk, left, src: null, from: cardId }; if (atk) u.sealed = false; H.ev({ e: 'grantSkill', p: u.owner, slot: u.slot, name, turns: left === Infinity ? -1 : left }); } };
  // 직접 코드 기술을 '추가로' 부여(원래 기술은 그대로, 필드에 있는 동안). 동작은 grantOwn과 같은 skills[name]
  x.addOwn = (L, name) => { for (const u of L) if (x.live(u) && u.kind === 'U' && !u.xsk?.some(s => s.name === name && s.from === cardId)) { u.xsk = [...(u.xsk || []), { name, from: cardId }]; H.ev({ e: 'grantSkill', p: u.owner, slot: u.slot, name, turns: -1 }); } };
  x.slay = L => { for (const u of L) if (x.live(u) && u.kind === 'U' && H.stat(u, 'hp') <= 0 && !hpProtected(u)) H.destroy(S.players[u.owner], u, 'skill', x.self); };   // HP 0 이하를 기술로 파괴(자신 파괴 기술 발동)
  x.setLand = (L, id) => { L.id = id; delete L.prodOv; synergy(S, null); };
  x.shadowsOf = u => shadowsOf(S, u);
  x.setProd = (L, a, t) => { L.prodOv = { a: { ...a }, t }; synergy(S, null); };
  x.symOp = (L, op, v, d = 'instant') => { for (const u of L) if (x.live(u)) apply(S, H, u, op, v, d, {}); };
  x.heroUp = (n = 1, name = '카운터') => heroPoint(S, H, owner, `hero=${name};count=+${n}`, cardId, '');   // '카운터' = 이 카드의 히어로 능력
  const out = f(x);
  if (out === false) return false;
  const r = (S.effects[cardId] || [])[0] || [];
  H.ev({ e: 'effect', id: cardId, eff: r[6], op: r[3], n: 1 });
  return out;
}
// 지형·인첸트 직접 코드에 더하는 도우미
function extraApi(S, H, cardId, owner) {
  const live = u => S.players[u.owner].field[u.slot] === u;
  return {
    apply: (t, op, value, dur = 'n_turns:1') => apply(S, H, t, op, value, dur, { src: cardId }),
    stat: (t, k) => H.stat(t, k),
    upkeep: t => upkeepOf(S, t),
    soul: t => { const k = fieldSoulBase(S, t); return { a: { ...k.a }, t: k.t }; },
    setSoul: (t, soul) => { t.soulOv = soul; delete t.neutralAdd; },
    prod: L => L.prodOv || S.cards[L.id].prod || { a: {}, t: 0 },
    setProd: (L, a, t) => { L.prodOv = { a: { ...a }, t }; synergy(S, null); },
    setLand: (L, id) => { L.id = id; delete L.prodOv; synergy(S, null); },
    heroAdd: (name, n = 1) => heroPoint(S, H, owner, `hero=${name};count=+${n}`, cardId, ''),
    heroCount: name => (S.players[owner].hero || []).find(h => h.n === name)?.c || 0,
    reap: L => { for (const t of L) if (live(t) && t.kind === 'U' && H.stat(t, 'hp') <= 0 && !hpProtected(t)) H.destroy(S.players[t.owner], t, 'effect'); },
    summonOn: (P, card, slot, o) => H.summon(P, card, slot, o || {}),
    // 이 카드의 CUSTOM[id].skills[name] 동작을 가진 기술 부여(유닛 직접 코드의 grantOwn과 같음)
    grantOwn: (L, name, atk = true, left = 1) => { for (const u of L) if (live(u) && u.kind === 'U') { u.gsk = { name, rows: [], atk, left, src: null, from: cardId }; if (atk) u.sealed = false; H.ev({ e: 'grantSkill', p: u.owner, slot: u.slot, name, turns: left === Infinity ? -1 : left }); } },
    addOwn: (L, name) => { for (const u of L) if (live(u) && u.kind === 'U' && !u.xsk?.some(s => s.name === name && s.from === cardId)) { u.xsk = [...(u.xsk || []), { name, from: cardId }]; H.ev({ e: 'grantSkill', p: u.owner, slot: u.slot, name, turns: -1 }); } },
    // 기술 표의 두 기술을 한 유닛에 함께(공격+방어)
    grantPair: (u, atkName, defName) => { const m = skillLib(S).m, a = m[atkName], d = m[defName]; if (!a || !d || !live(u)) return false; u.gsk = { name: atkName + '/' + defName, rows: [...a.rows, ...d.rows], atk: true, both: true, left: 1, src: null }; u.sealed = false; H.ev({ e: 'grantSkill', p: u.owner, slot: u.slot, name: u.gsk.name, turns: 1 }); return true; },
  };
}
// ---------- 아이템 직접 코드: CUSTOM[아이템ID] = { on_equip, turn_start, on_soul_cost, passive, on_attack, on_hit, on_defend, on_damaged, on_kill, on_destroy } ----------
// x = customApi 도우미 + x.self(장착 유닛)·x.item·x.direct(핸드에서 직접 장착). 공격(on_attack·on_hit·on_kill)/방어(on_defend·on_damaged·on_destroy) 중
// 한 키라도 있으면 그 쪽 기술은 아이템 직접 코드가 대신함. atkIf(S,u)=false면 공격 쪽은 대신하지 않음. noSkill = 아이템의 전투 행을 기술로 쓰지 않음
// skill = 장착 때 유닛에게 영구 부여하는 기술(u.gsk.by = 아이템ID)
function itemApi(S, H, itemId, u, ctx) {
  const x = customApi(S, H, u.owner, 'n_turns:1', { ...ctx, self: u, src: itemId, mslot: u.slot });
  x.self = u; x.item = itemId; x.direct = !!ctx.direct; x.killer = ctx.killer || null; x.why = ctx.why; x.other = ctx.other || null; x.fx = ctx.fx || null; x.ap = ctx.ap;
  x.apply = (t, op, value, dur = 'n_turns:1') => apply(S, H, t, op, value, dur, { src: itemId });
  x.stat = (t, k) => H.stat(t, k);
  x.upkeep = t => upkeepOf(S, t);
  x.soul = t => { const k = fieldSoulBase(S, t); return { a: { ...k.a }, t: k.t }; };
  x.toColor = t => convertFieldSoul(S, H, t, true);
  x.toNeutral = t => convertFieldSoul(S, H, t, false);
  x.setSoul = (t, soul) => { t.soulOv = soul; delete t.neutralAdd; };
  x.reshape = (t, st, coin) => { const n = unitStats({ st, coin }, { B: 0, H: 0, F: 0, T: S.turn }); t.base = n.base; t.sym = n.sym; t.coin = n.coin; };
  x.summonOn = (P, id, slot, o) => H.summon(P, id, slot, o || {});
  x.reap = L => { for (const t of L) if (x.live(t) && H.stat(t, 'hp') <= 0 && !hpProtected(t)) H.destroy(S.players[t.owner], t, 'skill'); };
  x.teach = name => { u.gsk = { name, rows: [], atk: true, left: Infinity, src: null, by: itemId }; u.sealed = false; H.ev({ e: 'grantSkill', p: u.owner, slot: u.slot, name, turns: -1 }); };
  return x;
}
function itemCustom(S, H, itemId, u, f, ctx) {
  f(itemApi(S, H, itemId, u, ctx));
  const r = (S.effects[itemId] || [])[0] || [];
  H.ev({ e: 'effect', id: itemId, eff: r[6], op: r[3], n: 1 });
}
const ITEM_KEYS = { on_attack: ['on_attack', 'pre'], on_hit: ['on_attack', 'post'], on_kill: ['on_kill', null], on_defend: ['on_defend', 'pre'], on_damaged: ['on_damaged', 'post'], on_destroy: ['on_destroy', null] };
const ITEM_SIDE = { atk: ['on_attack', 'on_kill'], def: ['on_defend', 'on_damaged', 'on_destroy'] };
// 이번 시점에 돌릴 아이템 직접 코드를 고르고, 그 코드가 맡는 쪽의 기술 행은 뺌
function itemSkills(S, me, rows) {
  if (me.sealed || me.st?.some(s => s.name === '망각')) return { rows, list: [] };
  const list = [], g = me.gsk, iid = me.item?.id ?? me.absorbed;
  const take = (code, id, side) => {
    const keys = Object.keys(ITEM_KEYS).filter(k => code?.[k] && ITEM_SIDE[side].includes(ITEM_KEYS[k][0]));
    if (!keys.length || side === 'atk' && code.atkIf && !code.atkIf(S, me)) return;
    rows = rows.filter(r => !ITEM_SIDE[side].includes(r[0]));
    for (const k of keys) list.push({ id, f: code[k], trigger: ITEM_KEYS[k][0], phase: ITEM_KEYS[k][1] });
  };
  if (g?.by) take(CUSTOM[g.by]?.skill, g.by, 'atk');
  if (iid && CUSTOM[iid] && !me.item?.noSkill) for (const side of ['atk', 'def']) {
    const covered = g && g.src !== iid && (g.both || (g.atk ? 'atk' : 'def') === side);   // 다른 곳에서 얻은 기술이 우선
    if (!covered) take(CUSTOM[iid], iid, side);
  }
  return { rows, list };
}
export function runEffects(S, ...a) { const q = upkeepMark(S); S.fxDepth = (S.fxDepth || 0) + 1; try { return runEffects0(S, ...a); } finally { if (!--S.fxDepth) { settleSwaps(S); settleZones(S, q); settleUpkeep(S, q); } } }
// 원작에서는 유지비와 무소울(빈 구슬)이 같은 값 하나이고, 레벨 = 유소울 + 무소울(12-25 원작 확인).
// 효과가 끝났을 때 유지비만 바뀌었으면 레벨도, 레벨만 바뀌었으면 유지비도 같이 바꾼다. NCS 유닛의 무소울은 유지비가 아님
const paintOf = (S, u) => Object.values(fieldSoulBase(S, u).a).reduce((a, b) => a + b, 0);
function upkeepMark(S) { if (S.fxDepth) return null; const m = new Map(); for (const P of S.players) for (const u of P.field) if (u && u.kind === 'U') m.set(u, [upkeepOf(S, u), u.lv, paintOf(S, u), u.soulOv]); m.skills = /^[ME]/.test(S.castM?.card.id || '') && !SKILL_ADD.has(S.castM.card.id) ? skillMark(S.players.flatMap(P => P.field)) : null; m.zones = S.players.map(P => [P.hand, P.back].map(Z => [...Z].map(c => c && [c, c.id]))); return m; }
// 교체로 밀려난 핸드·지형 카드도 소각장으로 감(12-25 원작 확인): 같은 칸의 카드가 다른 카드로 바뀌었는데 원래 카드가 아무 데도 없으면 소각장에 넣음
// '부여'는 두 기술 칸을 다 바꿈: 새로 받은 기술에 solo 표시(반대쪽 기술은 일반이 됨)
const skillMark = L => new Map(L.filter(u => u?.kind === 'U').map(u => [u, [u.gsk, new Set(u.xsk || [])]]));
function soloSkills(m) {
  if (!m) return;
  for (const [u, [g, X]] of m) { if (u.gsk && u.gsk !== g && !u.gsk.both && !u.gsk.syn && !u.gsk.src && !u.gsk.add) u.gsk.solo = true; const N = (u.xsk || []).filter(s => !X.has(s) && !s.add); if (N.length) { const t = {}; for (const s of N) s.solo = t; } }   // 한꺼번에 받은 둘(공격+방어)은 서로 지우지 않음
}
function settleZones(S, m) {
  if (m) { soloSkills(m.skills); if (S.castM?.card.id[0] === 'M') for (const P of S.players) for (const u of P.field) if (u?.gsk?.name === '일반공격' && u.gsk.atk && !u.gsk.both && !u.gsk.src && !u.gsk.syn) u.gsk.solo ||= true; }
  if (!m || S.stTick) return; const all = new Set();
  for (const P of S.players) { for (const Z of [P.hand, P.back, P.grave, P.deck]) for (const c of Z) if (c) all.add(c); for (const u of P.field) if (u) { all.add(u.card); if (u.item) all.add(u.item); } for (const st of P.ench) for (const e of st) all.add(e.card); }
  const keys = new Set([...all].filter(Boolean).map(c => c.k));
  S.players.forEach((P, p) => m.zones[p].forEach((old, z) => { const Z = z ? P.back : P.hand;
    old.forEach((o, i) => { if (!o) return; if (o[0].gone) { delete o[0].gone; return; } const [c, id] = o, now = Z[i];   // gone: 원작에서 삭제하는 카드
      if (all.has(c) ? !(c.id !== id && Z.includes(c)) : !(now && now !== c && !old.some(v => v && v[0] === now) && (!z || Z.length === old.length))) return;
      // Replacement may retain the live card's key. Retire the old card with a fresh identity.
      const retired = c.id === id && !all.has(c) ? (keys.has(c.k) ? { ...c, k: S.uid++ } : c) : { id, k: S.uid++, made: c.made };
      keys.add(retired.k); all.add(retired); swapGrave(S, P).push(retired); }); }));
}
// 원작에서 교체된 적 카드가 쓴 사람(아군) 소각장으로 가는 마법
const SWAP_MINE = new Set('M02722 M02785 M02020 M02408 M02417 M00774 M03336 M03338 M02846 M02900 M02983 M01823 M03801 M03804 M03805 M03806 M03807 M02319 M02323 M01452 M01463 M03712 M03771 M03021 M03105 M03106 M03108 M03110 M03127 M03197 M01152 M03418 M03420 M03438 M03458 M03459 M03461 M03464 M03475 M03478 M00418 M02614 M01924 M02534 M02586 M01006 M01094 M01666 M01689 M03503 M03518 M03535 M03597 M02104 M02172 M00869 M03206 M03274 M03279 M03290'.split(' '));
export const swapGrave = (S, P) => (S.castM && SWAP_MINE.has(S.castM.card.id) ? S.players[S.castM.owner] : P).grave;
function settleUpkeep(S, m) {
  // 소울 구성을 통째로 정한 유닛(새로 만든 카드 포함): 유지비 = 남는 무소울
  const fit = (u, k) => { const a = Object.values(k.a || {}).reduce((x, y) => x + y, 0); if (a > 0 && k.t === u.lv) { u.upd = Math.max(0, k.t - a) - (S.cards[u.card.id].up || 0) + (u.handUp || 0); return true; } };
  if (m && S.castM) for (const P of S.players) for (const u of P.field) if (u?.kind === 'U' && !m.has(u) && u.card.costOv && !u.ncs && !m.zones.some(q => q[0].some(o => o && o[0] === u.card))) fit(u, u.card.costOv);
  if (m) for (const [u, [up, lv, c, ov]] of m) {
    if (S.players[u.owner].field[u.slot] !== u) continue;
    if (S.castM && u.soulOv && u.soulOv !== ov && upkeepOf(S, u) === up && lv === c + up && !u.neutralAdd) { const b = u.upd || 0; if (fit(u, u.soulOv)) { if (u.soulBack) u.updBack ??= b; continue; } }
    const du = upkeepOf(S, u) - up, dl = u.lv - lv, dc = paintOf(S, u) - c, ncs = lv - c - up, left = u.lv - paintOf(S, u) - upkeepOf(S, u);
    if (u.upNcs) { delete u.upNcs; continue; }                                  // 무속성: 유지비를 NCS로 바꿈(레벨 그대로)
    if (left === ncs || left >= 0 && left < ncs) continue;                      // 이미 맞음 / NCS 무소울이 유소울로 바뀐 경우
    const put = n => { u.lv = Math.max(0, u.lv + n); if (du && dl !== du) { if (u.soulOv) u.soulOv = { a: { ...u.soulOv.a }, t: u.soulOv.t + du }; else u.neutralAdd = (u.neutralAdd || 0) + du; } };
    if (!dl) put(dc + du); else if (dl === dc) put(du); else if (dl === du) put(dc);
    else if (!du && !u.ncs && S.castM && dl > dc && S.castM.card.id !== 'M00459') {   // 마법의 '레벨 증가'는 자기 속성 유소울이 느는 것(유지비 그대로, 12-25 원작 확인)
      const at = S.cards[u.card.id].at, k = fieldSoulBase(S, u), n = dl - dc; if (u.lvBack != null) u.soulBack = u.soulBack || { v: u.soulOv };
      u.soulOv = { a: { ...k.a, [at]: (k.a[at] || 0) + n }, t: k.t + (k.t < u.lv ? n : 0) }; delete u.neutralAdd;
    } else if (!du && !u.ncs) u.upd = (u.upd || 0) + Math.max(-upkeepOf(S, u), dl - dc);
    if (u.lv > 10) { let over = u.lv - 10; u.lv = 10;
      const k = u.soulOv && fieldSoulBase(S, u); if (k) for (const [at, n] of Object.entries(k.a)) { const cut = Math.min(over, Math.max(0, paintOf(S, u) - c), n); if (cut > 0) { k.a[at] -= cut; k.t -= cut; over -= cut; u.soulOv = k; delete u.neutralAdd; } }   // 늘던 유소울이 10에서 멈춤
      u.upd = (u.upd || 0) - Math.min(over, upkeepOf(S, u)); }   // 레벨(소울 합)은 10까지(12-25 원작 확인)
  }
}
function runEffects0(S, H, cardId, owner, triggers, ctx = {}) {
  initCards(S.cards,S.effects);
  const custom = CUSTOM[cardId] ?? CUSTOM[S.cards[cardId]?.alias];   // alias = 이름만 바뀐 카드의 원래 카드
  if (typeof custom === 'function' && triggers.includes('activated') && !ctx.expire && !ctx.eid && !ctx.only) {
    const r = (S.effects[cardId] || [])[0] || [];
    custom(customApi(S, H, owner, r[5] && r[5] !== 'instant' ? r[5] : 'n_turns:1', ctx));
    H.ev({ e: 'effect', id: cardId, eff: r[6], op: r[3], n: 1 });
    return;
  }
  // 지형 직접 코드: CUSTOM[지형ID] = { soul: x => ..., magicLand } — 소울코스트(지형 소울이 들어온 직후). x.land = 그 지형
  if (custom?.soul && ctx.land && S.cards[cardId]?.t === 'L' && !ctx.eid && !ctx.only) {
    const P = S.players[owner], L = ctx.land;
    // 생성량이 바뀐 지형(일반지형화)은 효과를 잃음. 매직랜드는 한 번의 소울코스트에 맨 앞의 것 하나만(앞 것이 일반지형이 되어도 뒤 것은 다음부터)
    if (!P.back.includes(L) || L.prodOv && !L.prodKeep || custom.magicLand && P.magicTurn === S.turn) return;
    if (custom.magicLand) P.magicTurn = S.turn;
    const x = customApi(S, H, owner, 'n_turns:1', ctx);
    x.land = L; Object.assign(x, extraApi(S, H, cardId, owner));
    if (custom.soul(x) !== false) { const r = (S.effects[cardId] || [])[0] || []; H.ev({ e: 'effect', id: cardId, eff: r[6], op: r[3], n: 1 }); }
    return;
  }
  // 마법 직접 코드 { activated, on_discard }: 버릴 때 효과가 있는 마법(3-90)
  if (custom && typeof custom === 'object' && !ctx.eid && !ctx.only && S.cards[cardId]?.t === 'M') {
    const t = ['activated', 'on_discard'].find(v => custom[v] && triggers.includes(v));
    if (t) { custom[t](customApi(S, H, owner, 'n_turns:1', ctx)); const r = (S.effects[cardId] || [])[0] || []; H.ev({ e: 'effect', id: cardId, eff: r[6], op: r[3], n: 1 }); return; }
  }
  // 인첸트 직접 코드: CUSTOM[id] = { on: x => ..., end: x => ... } (x.su = 슬롯 유닛, x.slot = 칸, x.side = 깔린 편)
  // 유닛 직접 코드: 해당 시점 키가 있으면 그 시점의 카드 행 대신 실행
  if (custom && typeof custom === 'object' && !ctx.eid && !ctx.only) for (const t of ['on_summon', 'turn_start', 'turn_end', 'on_soul_cost']) if (custom[t] && triggers.includes(t) && S.cards[cardId].t === 'U') {
    unitCustom(S, H, cardId, owner, custom[t], ctx);
    triggers = triggers.filter(v => v !== t);
    if (!triggers.length) return;
  }
  if (custom && typeof custom === 'object' && !ctx.eid && !ctx.only && S.cards[cardId]?.t === 'I') {
    const u = ctx.unit || ctx.self;
    for (const t of ['on_equip', 'turn_start', 'on_soul_cost']) if (custom[t] && triggers.includes(t)) {
      if (u && S.players[u.owner].field[u.slot] === u) itemCustom(S, H, cardId, u, custom[t], ctx);
      triggers = triggers.filter(v => v !== t);
    }
    if (!triggers.length) return;
  }
  if (custom && typeof custom === 'object' && (custom.on || custom.end) && !ctx.eid && !ctx.only) {
    const f = triggers.includes('on_enchant_expire') ? custom.end : triggers.includes('on_enchant') ? custom.on : null;
    if (f) {
      const x = customApi(S, H, owner, 'n_turns:1', ctx);
      x.slot = ctx.slot; x.side = S.players[ctx.field ?? owner]; x.placer = ctx.placer ?? owner;
      Object.assign(x, extraApi(S, H, cardId, owner));
      x.srcCard = ctx.sourceCard;
      x.entry = () => x.side.ench?.[x.slot]?.find(e => e.card === ctx.sourceCard) || null;   // 발동 중인 인첸트(깔린 정보: keep·owner)
      Object.defineProperty(x, 'su', { get: () => { const u = ctx.slot != null ? x.side.field[ctx.slot] : ctx.slotUnit; return u && u.kind === 'U' ? u : null; } });
      f(x);
      const r = (S.effects[cardId] || [])[0] || [];
      H.ev({ e: 'effect', id: cardId, eff: r[6], op: r[3], n: 1 });
    }
    if (triggers.includes('on_enchant') || triggers.includes('on_enchant_expire')) return;
  }
  const rows = (S.effects && S.effects[cardId]) || [];
  if (S.cards[cardId]?.t === 'M' && triggers.includes('activated') && !ctx.eid) {
    const snap = {};
    for (const [side, P] of [['enemy', S.players[1 - owner]], ['ally', S.players[owner]]]) {
      const R = rows.filter(r => r[0] === 'activated' && new RegExp(`^${side}_field_unit_\\d$`).test(r[2]));
      if (new Set(R.map(r => r[2])).size >= 2 && new Set(R.map(r => r[3])).size === 1) snap[side] = units(P);
    }
    if (snap.enemy || snap.ally) ctx = { ...ctx, numSnap: snap };
  }
  const slotHadState=!!ctx.slotUnit?.st?.length;
  if (ctx.slotUnit?.kind === 'U') ctx.slotSk0 = skNow(S, ctx.slotUnit);   // 3-31: 처리 전 기술
  const step = {}, kc = {}, damageTargets={};                                         // 효과 ID별
  let mbonus = 0;                                                   // 3-22: 마법의 "조건이면 피해 +N" 행은 같은 카드 피해 행에 미리 더함
  for (const r of rows) if (r[3] === 'add_bonus_damage' && r[0] === 'activated' && triggers.includes('activated') && supported(r, 'M') === true && S.cards[cardId].t === 'M') {
    const K0 = r[1] ? parseCond(r[1], false) : null, c0 = condCtx(S, H, owner, ctx, undefined); c0.turn = S.turn; c0.mslot = ctx.mslot;
    if (!K0 || K0.checks.every(f => f(c0))) mbonus += +r[4].match(/\d+/)[0];
  }
  for (let ri = 0; ri < rows.length; ri++) {
    let row = canonicalEffectRow(bindGroupCount(rows[ri]));
    if (ctx.stateApp && ctx.stName) row = statusSelfRow(row, rows, ctx.stName);
    if(row[0]==='activated'&&row[3]==='modify_stats'&&row[5]==='n_turns:1'&&rows.some(r=>r[6]===row[6]&&r[3]==='replace_skill'&&r[4]==='skill=일반공격;count=아군 핸드/필드 대지속성 유닛 수')){
      if(row[2]==='enemy_field_unit_1'&&row[4]==='ap=-적 필드 유닛 수;dp=-적 필드 유닛 수;hp=-적 필드 유닛 수')row=[...row.slice(0,4),row[4]+';scope=앞 단계 대상',...row.slice(5)];
      if(row[2]==='ally_field_unit_1'&&row[4]==='ap=+적 필드 유닛 수;hp=+적 필드 유닛 수')row=[...row.slice(0,4),row[4]+';scope=첫 대지 유닛',...row.slice(5)];
    }
    if(row[0]==='activated'&&row[1]===''&&row[2]==='all_enemies'&&row[3]==='set_stats'&&row[4]==='ap=1;hp=1'&&row[5]==='n_turns:1'&&rows.some(r=>r[6]===row[6]&&r[3]==='deal_damage'&&r[4]==='damage=3;order=HP;count=비조롱공격 조커 유닛 수'))
      row=[...row.slice(0,4),'ap=1;hp=1;count=조롱공격 조커 유닛 수',...row.slice(5)];

    if (CUSTOM[cardId]?.skipRow?.(row)) continue;                    // 직접 코드가 대신하는 행
    if (row[3] === 'apply_status' && muted(ctx.unit || ctx.self, cardId)) continue;
    if (ctx.only ? !ctx.only.has(ri) : /[SH]/.test(row[7] || '')) continue;   // 섀도우·히어로 행은 그 능력을 쓸 때만
    if (!triggers.includes(row[0])) continue;
    if (ctx.eid && row[6] !== ctx.eid) continue;                      // 상태 효과: 그 상태를 건 효과의 행만
    if (ctx.stName && otherStatusRow(rows, row, ctx.stName)) continue;   // 같은 효과의 다른 상태용 행
    if (ctx.stName && ctx.stName !== '각성' && row[1].startsWith('각성 상태')) continue;   // 같은 효과 ID의 각성 행이 '고갈' 대상에게도 실행되던 것 (A2 점검)
    // The field aura pass computes these from scratch on every equipment change.
    if (S.cards[cardId].t==='I' && itemCoinRow(row) && auraSupported(row)===true) continue;
    if (row[8] || itemPartnerPlan(row) || (row[7] || '').includes('B')) continue;            // 상성(synergy가 처리)·지형 기본 규칙
    if(gatherMindDescription(row))continue;
    if(S.cards[cardId].t==='U'&&secondBoostRow(row)||firstBoostDescription(row,S.cards[cardId].t)||soulStatusDescription(row)||discardSoulDescription(row,S.cards[cardId].t)||passiveStatusStats(row)||passiveStatusCoin(row)||asjCoinDescription(row))continue; // 상태 틱에서 전환
    if(swordStatusPlan(row)||equipRuleVariant(row))continue; // 상태 틱에서만 처리하여 중복 장착 방지
    if (row[0] === 'turn_start' && SECOND.test(row[1])) continue;     // 2차 강화: secondBoost가 처리
    if (attrEquipEndRow(row)) { const u = ctx.self, id = u && attrItem(S, u), ok = !!(id && S.players[u.owner].field[u.slot] === u); if (ok) H.equip(u, id); H.ev({ e: 'effect', id: cardId, eff: row[6], op: row[3], n: ok ? 1 : 0 }); continue; }
    const eid = row[6], ok = supported(row, S.cards[cardId].t === 'M' && (row[3] === 'add_bonus_damage' || row[0] === 'turn_start') ? 'M' : null);
    if (ok !== true) { H.ev({ e: 'skip', id: cardId, eff: eid, op: row[3], why: ok }); step[eid] = { skipped: true }; continue; }
    const [, cond, target, op, value, dur] = row;
    const slotBranch=slotStateBranch(row);
    if(slotBranch){
      const u=ctx.slotUnit,valid=u?.kind==='U'&&S.players[u.owner].field[u.slot]===u&&slotHadState===slotBranch.has;
      if(valid)for(const name of slotBranch.names)giveStatus(S,H,u,name,slotBranch.turns,cardId,eid);
      H.ev({e:'effect',id:cardId,eff:eid,op,n:valid?1:0});continue;
    }
    const landPlan=enchantLandPlan(row);
    if(landPlan){
      const P=S.players[owner],u=ctx.slotUnit,n=P.back.filter(x=>S.cards[x.id].n===landPlan.name).length;
      if(landPlan.stats&&u?.kind==='U'&&S.players[u.owner].field[u.slot]===u){
        for(const k of ['ap','hp'])mod(H,u,k,n,false,{until:'turn'});
      }else if(!landPlan.stats&&ctx.expire)P.soul.t+=n; // 만료는 다음 턴 소울이 들어온 뒤 실행.
      H.ev({e:'effect',id:cardId,eff:eid,op,n});continue;
    }
    const expire=expireDestroyPlan(row);
    if(expire){
      const P=S.players[owner],u=ctx.slotUnit;
      const valid=u&&S.players[u.owner].field[u.slot]===u;
      const T=expire==='slot_card'?(valid?[u]:[]):expire==='sameLevel'?(valid&&u.kind==='U'?fieldU(P).filter(x=>x!==u&&x.lv===u.lv):[]):fieldU(P);
      let n=0;for(const x of T)if(x.kind!=='U'||!hpProtected(x)){H.destroy(S.players[x.owner],x,'effect');n++;}
      H.ev({e:'effect',id:cardId,eff:eid,op,n});continue;
    }
    if(discardHpPlan(row,S.cards[cardId].t)){
      const P=S.players[owner],h=ctx.sourceCard,T=ctx.fromHand&&h?.id===cardId&&P.grave.includes(h)?fieldU(P):[];
      for(const u of T)mod(H,u,'hp',1,false,{until:'turn'});
      H.ev({e:'effect',id:cardId,eff:eid,op,n:T.length});continue;
    }
    const lord=lordishPlan(row);
    if(lord){
      const u=ctx.self,P=S.players[owner],Q=S.players[1-owner],at=P.field.findIndex(x=>!x);
      const valid=u&&u.card.id===cardId&&P.field[u.slot]===u&&ctx.activeStatus?.name==='로드리쉬'&&fieldU(Q).length>=3&&at>=0;
      if(valid)H.summon(P,lord,at,{});
      H.ev({e:'effect',id:cardId,eff:eid,op,n:valid?1:0});continue;
    }
    if(climaxStatusPlan(row)){
      const u=ctx.self,P=S.players[owner],valid=u&&P.field[u.slot]===u&&ctx.activeStatus?.name==='클라이맥스';
      if(valid){const n=Math.floor(P.deck.length/10)%10;for(const k of ['ap','hp'])mod(H,u,k,-n,false,{until:'turn'});}
      H.ev({e:'effect',id:cardId,eff:eid,op,n:valid?1:0});continue;
    }
    const tame=tamingStatusPlan(row);
    if(tame){
      const u=ctx.self,P=S.players[owner],valid=u&&P.field[u.slot]===u&&ctx.activeStatus?.name==='테이밍';
      if(valid){
        const n=fieldU(P).filter(x=>x!==u).length;
        if(tame==='buff'&&n)for(const k of ['ap','hp'])mod(H,u,k,n,false,{until:'turn'});
        if(tame==='alone'&&!n)for(const k of ['ap','dp'])mod(H,u,k,0,true,{until:'turn'});
      }
      H.ev({e:'effect',id:cardId,eff:eid,op,n:valid?1:0});continue;
    }
    if(clanStatusPlan(row)){
      const u=ctx.self,st=ctx.activeStatus,P=S.players[owner],aff=u&&cdOf({S},u).aff;
      const ok=!!(u&&st?.name==='클랜'&&P.field[u.slot]===u);
      if(ok){
        const members=[...fieldU(P).map(x=>cdOf({S},x)),...handCd({S},P)].filter(x=>x.t==='U'&&x.aff===aff).length;
        const n=Math.min(10,members);
        for(const [k,d] of [['ap',Math.floor((n+2)/3)],['hp',Math.floor((n+1)/3)],['dp',Math.floor(n/3)]])if(d)mod(H,u,k,d,false,{until:'turn'});
      }
      step[eid]={ok,n:ok?1:0,killed:0};H.ev({e:'effect',id:cardId,eff:eid,op,n:ok?1:0});continue;
    }
    const table=statusTable(row);
    if(table){
      const u=ctx.self,s=ctx.activeStatus,n=s?s.left+1:0;
      const stats=Number.isSafeInteger(n)&&(table.table.get(n)||table.tail!==null&&n>=table.tail&&table.table.get(table.tail));
      const ok=!!(u&&s&&s.name===table.name&&stats);
      if(ok)for(const [k,d] of Object.entries(stats))mod(H,u,k,d,false,{until:'turn'});
      step[eid]={ok,n:ok?1:0,killed:0};H.ev({e:'effect',id:cardId,eff:eid,op,n:ok?1:0});continue;
    }
    const K = cond&&!copySourcePlan(row)&&!fieldChangePlan(row)&&!['otherMonsterMagicDestroy','lastStatusPair','lastPairEnd','lastPenguin'].includes(boardAction(row)) ? parseCond(cond, ST_T.includes(row[0])) : null, prev = step[eid];
    // 앞 단계를 보는 행인데 앞 단계가 실행 안 됐으면(지원 안 함) 같이 건너뜀
    if(row[0]==='activated'&&target==='ally_hand_all'&&op==='modify_stats'&&value==='ap=+1;hp=+1'&&dur==='hand_then_1turn'&&prev?.returned){
      const P=S.players[owner],L=prev.returned.filter(h=>P.hand.includes(h));
      for(const h of L)handApply(S,H,owner,target,h,op,value,dur);
      step[eid]={ok:true,n:L.length,killed:0};H.ev({e:'effect',id:cardId,eff:eid,op,n:L.length});continue;
    }
    if (K && K.step && (!prev || prev.skipped)) { H.ev({ e: 'skip', id: cardId, eff: eid, op, why: 'step' }); step[eid] = { skipped: true }; continue; }
    const c = condCtx(S, H, owner, ctx, prev);
    if (prev?.lv) step['lv:' + eid] = prev.lv; else if (prev && step['lv:' + eid]) c.step = { ...c.step, lv: step['lv:' + eid] };   // 앞에서 파괴한 마법의 레벨은 뒤 행도 봄(이그조스트리 적 코인이 0이 되던 것)
    c.turn = row[0] === 'turn_start' ? S.turn + 1 : S.turn;           // 3-17: 턴 시작 효과는 소울코스트 때 미리 도는 것 → 곧 시작하는 턴 기준
    c.fromHand = !!ctx.fromHand; c.kc = kc[eid] || 0; c.mslot = ctx.mslot;c.damageTargets=damageTargets[eid]??=new Set();
    if (K && !K.checks.every(f => f(c))) { step[eid] = prev && /파괴한 적 마법 레벨/.test(cond) ? prev : { ok: false, n: 0, killed: 0 };   /* 사신의협상 계열: 아이템 있음/없음 갈래가 같은 '파괴한 마법'을 봄 */ H.ev({ e: 'effect', id: cardId, eff: eid, op, n: 0, cond: false }); continue; }
    if (op === 'add_bonus_damage' && row[0] === 'activated' && S.cards[cardId].t === 'M') { step[eid] = prev || { ok: true, n: 0, killed: 0 }; continue; }   // 위에서 미리 더함
    { const r = snapshotPlan(row)||K?.selection?null:magicRun(S, H, owner, row, c, ctx); if (r) { step[eid] = r; kc[eid] = (kc[eid] || 0) + (r.killed || 0); H.ev({ e: 'effect', id: cardId, eff: eid, op, n: r.n }); continue; } }   // 3-10
    if (['modify_hero_point', 'generate_soul', 'remove_soul', 'modify_lp', 'modify_life'].includes(op)) {      // 플레이어 대상(3-6, 3-8)
      const P = S.players[owner];
      if (op === 'modify_hero_point') heroPoint(S, H, owner, value, cardId, cond);
      else if (op === 'generate_soul') gainSoul(S, owner, value, ctx.self || null);
      else if (op === 'remove_soul') gainSoul(S, owner, value.replace(/count=(\d)/, 'count=-$1'), ctx.self || null);
      else if (op === 'modify_lp') P.lp = Math.max(0, P.lp + +value.split('=')[1]);
      else { P.life += +value.split('=')[1]; H.ev({ e: 'life', p: owner, d: +value.split('=')[1] }); }
      step[eid] = { ok: true, n: 1, killed: 0 }; H.ev({ e: 'effect', id: cardId, eff: eid, op, n: 1 }); continue;
    }
    if (op === 'create_card') {                                       // 생성: 대상 = 놓을 자리
      const made = createCard(S, H, owner, target, value, ctx);
      step[eid] = { ok: true, n: made, killed: 0 }; H.ev({ e: 'effect', id: cardId, eff: eid, op, n: made }); continue;
    }
    let T = K ? pickTargets(S, owner, target, ctx, K, c) : resolveTargets(S, owner, target, ctx);
    const levels=op==='destroy'&&levelList(value);if(levels)T=T.filter(u=>levels.has(u.lv));
    if (op === 'destroy' && value === 'count=아군 파괴 유닛 수') T = T.slice(0, (prev && prev.killed) || 0);   // 자폭공격: 앞 단계에서 파괴된 수만큼 앞에서부터(3-10)
    const limited=limitedEffect(row),plan=snapshotPlan(row),actualValue=limited?limited.value:plan?plan.value:value;
    if(limited){
      const n=limited.amount(c,null);
      if(!Number.isSafeInteger(n)){H.ev({e:'skip',id:cardId,eff:eid,op,why:'numeric_runtime'});step[eid]={skipped:true,ok:false,n:0,killed:0};continue;}
      if(limited.abilities)T=T.filter(u=>(cdOf(c,u).eq||[]).some(a=>limited.abilities.includes(a)));
      T=T.slice(0,Math.max(0,n));
    }
    const mv=magicValue(op,actualValue);
    // 명시적 스냅샷은 대상 전체의 동적 값을 첫 적용 전에 확정한다.
    const snapshot=(limited||plan)&&mv?T.map(u=>mv(c,u)):null;
    if(snapshot&&snapshot.some(v=>!validEvaluated(op,v))){
      H.ev({e:'skip',id:cardId,eff:eid,op,why:'numeric_runtime'});step[eid]={skipped:true,ok:false,n:0,killed:0};continue;
    }
    let killed=0,klv,kid,invalid=0;const applied=[];
    for(const [i,u] of T.entries()){
      const val=mv?(snapshot?snapshot[i]:mv(c,u)):(mbonus&&op==='deal_damage'?actualValue.replace(/damage=(\d+)/,(_,n)=>'damage='+(+n+mbonus)):actualValue);
      if((mv||mbonus&&op==='deal_damage')&&!validEvaluated(op,val)){
        H.ev({e:'skip',id:cardId,eff:eid,op,why:'numeric_runtime',target:[u.owner,u.slot]});invalid++;continue;
      }
      const was=S.players[u.owner].field[u.slot]===u,lv0=u.lv,id0=u.card.id;
      apply(S,H,u,op,val,dur,{...ctx,eid0:eid});applied.push(u);
      if(was&&op==='deal_damage'&&u.owner!==owner)c.damageTargets.add(u);
      if(was&&S.players[u.owner].field[u.slot]!==u){killed++;if(klv==null){klv=lv0;kid=id0;}}
    }
    step[eid]={ok:!invalid||applied.length>0,n:applied.length,killed,...(invalid&&!applied.length?{skipped:true}:{}),...(klv!=null?{lv:klv,kid}:{})};
    kc[eid]=(kc[eid]||0)+killed;
    H.ev({e:'effect',id:cardId,eff:eid,op,n:applied.length,...(applied.length?{targets:applied.map(u=>[u.owner,u.slot])}:{})});
  }
}

function validEvaluated(op,value){
  if(typeof value!=='string')return false;
  if(op==='deal_damage')return !!parseDamage(value);
  if(op==='modify_stats'||op==='set_stats'){
    const coin=value.match(/^coin=(\d+)$/);
    return !!parseStatValue(value)||op==='set_stats'&&!!coin&&Number.isSafeInteger(+coin[1]);
  }
  if(op==='modify_coin'){
    const m=value.match(/^coin_rate=([+-]\d+)%$/);return !!m&&Number.isSafeInteger(+m[1])||!!coinCountParts(value);
  }
  return false;
}
function apply(S, H, u, op, value, dur, ctx) {
  if (op === 'deal_damage' && typeof value === 'string') {
    if (S.physToHp && value.startsWith('physical_damage=')) value = value.replace('physical_damage=', 'hp=');
    if (S.stageBoost && /^damage=\d+;order=/.test(value)) value = value.replace(/\d+/, n => +n + S.stageBoost);
  }
  const P = S.players[u.owner];
  if (P.field[u.slot] !== u) return;                       // 앞 효과로 이미 사라짐
  if (op === 'apply_status') {
    const a = statusArg(value, dur);
    if (ctx.stateApp && ctx.stName === a.name) return;            // 상태 효과 행에 적힌 "이 상태를 건다"는 다시 걸지 않음
    giveStatus(S, H, u, a.name, a.turns, ctx.src, ctx.eid0); return;
  }
  if (op === 'reset_stats' && RESTORE.test(value)) {                 // 3-29: 받은 피해·그 턴/상태 변화·상태를 지움. 아이템·상성·오라·영구 변화는 유지
    for (const st of u.st || []) H.ev({ e: 'statusGone', p: u.owner, slot: u.slot, name: st.name, why: 'remove' });
    u.st = []; u.dmg = 0; u.apDmg = 0; u.dpDmg = 0; u.stCoin = null; u.stCoinSet = null;
    u.mods = u.mods.filter(m => m.until === 'perm' || m.until === 'equip' || ['syn', 'aura'].includes(m.src) || !!(u.item && m.src === u.item.id));
    synergy(S, null); return;
  }
  if (op === 'convert_soul' && value === 'from=무소울1;to=자신 속성 유소울') {   // 3-29: 카드 글은 "유지비1 → 속성 유소울"(DB의 무소울1과 다름, 카드 글을 따름)
    if (upkeepOf(S, u) > 0) convertFieldSoul(S, H, u, true);
    return;
  }
  if(op==='remove_status'&&value==='status=all'){
    const removed=u.st||[];
    if(!removed.length)return;
    u.st=[];u.mods=u.mods.filter(m=>m.src!=='st');u.stCoin=null;
    for(const st of removed)H.ev({e:'statusGone',p:u.owner,slot:u.slot,name:st.name,why:'remove'});
    synergy(S,null);return;
  }
  if (op === 'replace_skill') { if (u.sealed !== 'perm') u.sealed = 'turn'; H.ev({ e: 'sealed', p: u.owner, slot: u.slot }); return; }   // 3-24: 기억상실(마법): 그 턴만 특수기술을 일반공격으로
  if (op === 'grant_skill') { if (!UNIV.test(value)) grantSkill(S, H, u, skillArg(value), dur, ctx.src); return; }
  if (op === 'modify_level' && dur === 'n_turns:1') { if (u.lvBack == null) u.lvBack = u.lv; u.lv = Math.max(0, u.lv + +value.split('=')[1]); H.ev({ e: 'level', p: u.owner, slot: u.slot, lv: u.lv }); return; }   // 3-36: 그 턴만
  if (op === 'change_race' && value === 'race=야수능력') { u.eqOv = ['야수']; H.ev({ e: 'race', p: u.owner, slot: u.slot, race: '야수능력' }); return; }   // 3-36: 그 턴만 야수 능력
  if (op === 'modify_level') { u.lv = Math.max(0, u.lv + +value.split('=')[1]); H.ev({ e: 'level', p: u.owner, slot: u.slot, lv: u.lv }); return; }   // 레벨(유소울) 영구 증감(3-8)
  if (op === 'remove_ability' && value === '능력 제거') {
    if (!u.noAbility) { u.noAbility=true; synergy(S,null); H.ev({e:'abilityGone',p:u.owner,slot:u.slot}); }
    return;
  }
  if (op === 'remove_ability') {                                    // "사용 후 섀도우 능력 제거"(3-6): 자신의 섀도우 버튼이 모두 사라짐
    u.shGone = shadowsOf(S, u).map((_, k) => k); H.ev({ e: 'shadowGone', p: u.owner, slot: u.slot }); return;
  }
  if (op === 'modify_upkeep') {                                     // 자신의 유지비 영구 증감(3-6). 유지비는 0 아래로 안 내려감
    const a = upkeepArg(value), cur = upkeepOf(S, u), nv = Math.max(a.min, cur + a.d);
    u.upd = (u.upd || 0) + (nv - cur); H.ev({ e: 'upkeepChange', p: u.owner, slot: u.slot, up: nv }); return;
  }
  if (op === 'transform_card') {
    const tg = value.match(XFORM_SK);
    if (tg) { H.transform(u, cardArg(tg[1], 'U')); const nu = S.players[u.owner].field[u.slot]; if (nu && nu !== u) grantSkill(S, H, nu, tg[2].replace(/기술$/, ''), 'permanent', null); return; }   // 3-23: 새 유닛에게 기술 영구 부여
    H.transform(u, cardArg(value, 'U')); return;
  }
  if (op === 'equip_card') { if (/scope=양 진영 장비 유닛/.test(value) && u.item) return; H.equip(u, cardArg(value, 'I')); return; }
  if (op === 'equip_rule') { if (!u.item) H.equip(u, cardArg(value, 'I')); return; }
  if (op === 'change_race') { u.raceOv = value.trim(); H.ev({ e: 'race', p: u.owner, slot: u.slot, race: u.raceOv }); return; }   // 3-19: 영구 종족 변경
  if (op === 'set_stats' && /^coin=\d+$/.test(value)) { u.stCoinSet = +value.slice(5); battleCoin(S, u, 0); synergy(S, null); return; }   // 3-19: 코인 개수를 N으로(그 턴만)   // 3-17 Claude 판단: 이미 아이템이 있으면 장착 안 함
  if (SYM_OPS.has(op)) { symDo(H, u, op, value, dur, ctx.src); return; }   // 기호(3-11)
  if (op === 'swap_stats' && /^(ap<->dp|AP↔DP)$/.test(value)) {          // 3-23: 어딜리시(AP↔DP 교환, 그 턴만)
    const a = H.stat(u, 'ap'), dd = H.stat(u, 'dp'), d = parseDuration(dur) || { until: 'turn' };
    u.mods.push({ s: 'ap', set: dd, until: d.until, turns: d.turns, src: ctx.src }, { s: 'dp', set: a, until: d.until, turns: d.turns, src: ctx.src });
    return;
  }
  if (op === 'swap_stats') {                                        // AP↔HP 교환(3-10)
    const a = H.stat(u, 'ap'), h = H.stat(u, 'hp'), d = parseDuration(dur) || { until: 'turn' }; u.dmg = 0;
    u.mods.push({ s: 'ap', set: h, until: d.until, turns: d.turns, src: ctx.src }, { s: 'hp', set: a, until: d.until, turns: d.turns, src: ctx.src });
    if (H.stat(u, 'hp') <= 0 && !hpProtected(u)) H.destroy(P, u, 'effect');
    return;
  }
  if (op === 'modify_stats' && mixSym(value)) { const mx = mixSym(value); apply(S, H, u, op, mx.num, dur, ctx); symDo(H, u, 'set_symbol', mx.sym, dur, ctx.src); return; }   // 3-22
  if (op === 'modify_stats' || op === 'set_stats') {
    const b0 = { ap: H.stat(u, 'ap'), dp: H.stat(u, 'dp') };
    const v = parseStatValue(value) || sameExpr(value, S, u), d = (ctx.stateApp && /^n_turns:/.test(dur)) || (ctx.tick && /^(while_on_field|while_equipped|persistent)$/.test(dur)) ? { until: 'turn' } : parseDuration(dur);  // 상태 효과는 한 번 발동 = 그 턴
    for (const k in v) {
      const m = { s: k, until: d.until, turns: d.turns, src: ctx.src, post: !!u.flips };
      if (op === 'modify_stats' && v[k].op === '=' && v[k].v === 0) continue;   // 3-23(버그 수정): "+3 / 0 / +1"의 0은 그 능력치 변화 없음(set_stats "ap=0"만 0으로 바꿈)
      if (v[k].op === '=') { m.set = v[k].v; if (k === 'hp') u.dmg = 0; } else m.d = v[k].v;
      if (m.d != null && dur === 'permanent') m.force = true;   // 원작의 영구 증감은 원본 수치를 바꾸므로 기호에 안 막힘(12-25)
      if (m.d != null && /ignore_symbols=/.test(value)) m.force = true;   // 공격흡수·생명흡수: 상대의 ▲▼★ 무시(12-10 확정)
      u.mods.push(m);
    }
    u.lastCut = Math.max(0, b0.ap - H.stat(u, 'ap')) + Math.max(0, b0.dp - H.stat(u, 'dp'));   // 부푼몸: 감소한 AP+DP 합
    if (H.stat(u, 'hp') <= 0 && !hpProtected(u)) H.destroy(P, u, 'effect');
    return;
  }
  if (op === 'deal_damage') {
    const parsed=parseDamage(value);if(!parsed)return;const {n,kind}=parsed;
    if (kind === 'staged3') {                               // 3-23(사용자 확정 12-12 "공방체 단계별 = AP→DP→HP"): AP부터 깎고 남은 만큼 DP, 그다음 HP. ★·▲ 능력치는 안 깎임. 깎인 AP·DP는 그 턴이 끝나면 원래대로
      const ap = Math.max(0, H.stat(u, 'ap')), toAp = Math.min(ap, n), dp = H.stat(u, 'dp'), toDp = n - toAp > 0 ? Math.min(dp, n - toAp) : 0;
      if (toAp && symOf(u, 'ap') !== '★' && symOf(u, 'ap') !== '▲') u.apDmg = (u.apDmg || 0) + toAp;
      if (toDp > 0 && symOf(u, 'dp') !== '★' && symOf(u, 'dp') !== '▲') u.dpDmg = (u.dpDmg || 0) + toDp;
      damageHp(u, n - toAp - toDp);
    } else if (kind === 'staged') {                                // DP부터 깎고 남은 만큼 HP
      const dp = H.stat(u, 'dp'), toDp = n > 0 ? Math.min(dp, n) : 0;
      if (toDp > 0 && symOf(u, 'dp') !== '★' && symOf(u, 'dp') !== '▲') u.dpDmg = (u.dpDmg || 0) + toDp;
      damageHp(u, n - toDp);
    } else if (kind === 'physical') damageHp(u, n > 0 ? Math.max(0, n - H.stat(u, 'dp')) : 0);
    else damageHp(u, n);
    if (H.stat(u, 'hp') <= 0 && !hpProtected(u)) H.destroy(P, u, 'effect');
    return;
  }
  if (op === 'destroy') {
    if (!hpProtected(u)) H.destroy(P, u, 'effect');        // ★·▲ HP 유닛은 파괴 효과로도 안 사라짐(12-12 확정)
    return;
  }
  if (op === 'modify_coin') {
    const all=value.match(/^coin=(\+\d+)$/);                       // 3-29: coin=+N = 코인이 있는 능력치 전부
    const counts=coinCountParts(all?['ap','dp','hp'].map(k=>k+'_coin='+all[1]).join(';'):value);
    if(counts){
      for(const [k,n] of counts)if(u.coin[k]){
        u.mods.push({s:'coin_'+k,d:n,until:'turn',src:ctx.src});
        if(S.inBattle){u.coinAdd=u.coinAdd||{ap:0,dp:0,hp:0};u.coinAdd[k]+=n;}
      }
      if(S.inBattle){
        if(u.coinAdd)u.coinEff=Object.fromEntries(STATS.map(k=>[k,u.coin[k]?{...u.coin[k],n:Math.max(0,Math.min(5,u.stCoinSet??u.coin[k].n+u.coinAdd[k]))}:null]));
      }else synergy(S,null);
      return;
    }
    const pct = +value.match(/([+\-]\d+)%/)[1], d = parseDuration(dur);
    if (d && d.until !== 'perm' && d.until !== 'equip') { u.mods.push({ s: 'rate', d: pct / 100, until: d.until, turns: d.turns, src: ctx.src }); return; }   // n턴 = 그 턴(들)만(3-10)
    u.rate = (u.rate || 0) + pct / 100;                     // 3-1: 지속은 유닛이 필드에 있는 동안
  }
}
function mixSym(value) {   // "ap=+1;dp=★1;hp=+3" → {num:'ap=+1;hp=+3', sym:'dp=★1'}
  const num = [], sym = [];
  for (const p of value.split(';')) { if (/^(ap|dp|hp)=[★▲▼]\d*$/.test(p.trim())) sym.push(p.trim()); else if (/^(ap|dp|hp)=[+\-]\d+$/.test(p.trim()) || /^(ap|dp|hp)=0$/.test(p.trim())) num.push(p.trim()); else return null; }   // 3-23: 오우거마울("0"은 그 칸 변화 없음 표기, 다른 아이템과 같은 방식으로 읽음)
  return num.length && sym.length ? { num: num.join(';'), sym: sym.join(';') } : null;
}
const hpProtected = u => symOf(u, 'hp') === '★' || symOf(u, 'hp') === '▲';
export const frail = u => !!u.st?.some(s => s.name === '허약');
function damageHp(u, n) { if (n > 0 && !hpProtected(u)) u.dmg += frail(u) ? n * 2 : n; }

// ======================= 3-2단계: 전투 중 특수기술 =======================
// 근거: 게임기획.md 특수공격기술 기본룰(유닛 하나에 하나, 아이템 기술이 유닛 기술을 대체, 상대에게 효과는 AP 1 이상,
// 자기 능력치만 바꾸는 효과는 예외, 코인 던진 뒤 공격할 때 적용), 규칙설명.md 발동 순서(기술봉쇄 → 데미지 감소형 방어 →
// 데미지 증가형 공격 → 일반), "추가데미지는 AP에 더하는 공격치, AP가 0이어도 0(+N)".
// 12-18 사용자: 반격도 공격 → 반격하는 유닛의 공격기술, 반격받는 유닛의 방어기술 모두 발동.
// 12-18 사용자: 조롱공격 = 데미지를 준 뒤 상대 HP=1, 감소한 HP만큼 상대 AP 증가.
export const COMBAT = new Set(['on_attack', 'on_defend', 'on_kill', 'on_damaged', 'on_destroy']);   // on_destroy = 자신 파괴시(방어기술)
const ENEMY = /^(opponent|enemy_|all_enemies|next_enemy|last_enemy)/;
const STRIKER = new Set(['on_attack', 'on_kill']);                 // 공격하는 쪽 기술 (나머지는 공격받는 쪽)
const GE = /^(자신보다높거나같은레벨(을공격시?)?|(상대|대상|적|적군|공격자)레벨(≥|>=)(자신|아군)레벨|대상레벨이자신이상|상대레벨이자신레벨이상)$/;
const LE = /^(자신보다낮거나같은레벨(을공격시?)?|(상대|적|적군|공격자|공격한적유닛)레벨(≤|<=)(자신|아군)레벨|적군이아군보다이하레벨|적군레벨이아군(레벨)?이하|상대레벨이자신레벨이하)$/;

// 조건 한 조각. c = { S, me, foe, fx, ap0(u), stat(u,k) }
function condAtom(a) {
  let m;
  if (a === '') return { f: () => true };
  if ((m = a.match(/^(?:공격)?AP(?:≥|>=)?(\d+)(?:이상)?(?:으로)?(?:공격시?|공격)?$/))) { const n = +m[1]; return { f: c => c.ap0(c.me) >= n }; }
  if (a === 'AP0이하') return { f: c => c.ap0(c.me) <= 0, noGate: true };
  if (a === 'AP<자신레벨') return { f: c => c.ap0(c.me) < c.me.lv };
  if((m=a.match(/^아군핸드(?:카드)?수(=|>=|<=|≥|≤|>|<)적(?:군)?핸드(?:카드)?수$/)))
    return {f:c=>cmp(handCount(c.S.players[c.me.owner]),m[1],handCount(c.S.players[1-c.me.owner]))};
  if (/^(방어시|공격시|방어중|방어중피격|방어중HP감소량|적군유닛에게공격받음|적군유닛공격으로HP감소)$/.test(a)) return { f: () => true };
  if(/^(?:상대|대상)유닛이섀도우능력(?:을)?보유$/.test(a))return {foe:true,f:c=>!c.foe.noAbility&&shadowsOf(c.S,c.foe).some((_,i)=>!c.foe.shGone?.includes(i))};
  if (/^(적|적유닛|적필드유닛)1?파괴시?$/.test(a)) return { f: () => true };
  if ((m=a.match(/^(?:상대|대상)(?:유닛)?(?:([NCBAS])랭크(이상|이하)|랭크(>=|≤|<=|≥)([NCBAS]))$/))) {
    const order=['N','C','B','A','S'],min=order.indexOf(m[1]??m[4]),ge=['이상','>=','≥'].includes(m[2]??m[3]);
    return {foe:true,f:c=>{const n=order.indexOf(cdOf(c,c.foe).rk);return n>=0&&(ge?n>=min:n<=min);}};
  }
  if ((m=a.match(/^상대(?:의)?레벨수치가자신레벨수치(이하|이상)$/)))return {foe:true,f:c=>m[1]==='이하'?c.foe.lv<=c.me.lv:c.foe.lv>=c.me.lv};
  if (GE.test(a)) return { f: c => c.foe.lv >= c.me.lv, foe: true };
  if (LE.test(a)) return { f: c => c.foe.lv <= c.me.lv, foe: true };
  if (a === '조롱공격으로HP감소') return {foe:true,post:true,f:c=>(c.fx.lost.get(c.foe)||0)>0};
  if (/^(자신의HP감소|공격시HP감소)$/.test(a)) return {f:c=>(c.fx.lost.get(c.me)||0)>0};
  if (a === '자신파괴시') return { f: () => true };
  if (a === '동일한능력의유닛수(자신제외)') return { f: () => true }; // 수량은 효과 값에서 계산
  if (a === '아군필드내자신과동일한능력의유닛수') return { f: () => true };   // 3-22: 설명 문구(세는 일은 값 쪽)
  if (/^(?:공격시|공격이)?상대에게(?:데미지|피해)를주지못(한경우|함)$/.test(a)) return { f: c => c.fx.hpDmg === 0, post: true, noGate: true }; // 매료공격: "공격시"(AP 조건 없음)
  if (/^((상대에게|공격으로)데미지를(줌|준경우|주면)|HP피해발생)$/.test(a)) return { f: c => c.fx.hpDmg > 0, post: true };
  if (/^DP에막히지않(을때|음)$/.test(a)) return { f: c => c.fx.through, post: true };
  if((m=a.match(/^(?:상대|대상)DP(?:가)?(\d+)이상$/))||(m=a.match(/^(?:상대|대상)DP(?:>=|≥)(\d+)$/)))
    return {foe:true,f:c=>c.stat(c.foe,'dp')>=+m[1]};
  if (/^자신의DP가0이아님$/.test(a)) return { f: c => (c.fx.dp0 && c.fx.dp0.has(c.me) ? c.fx.dp0.get(c.me) : c.stat(c.me, 'dp')) !== 0 };   // 3-23: 공격 시작 때의 DP로 판단(앞 행이 DP를 0으로 바꿔도 같은 기술의 뒷 행은 그대로 발동, 머슈르멘트)
  // 상대가 특수기술(일반공격이 아닌 기술)을 가졌는지 — 봉쇄된 유닛은 일반공격
  if (a === '적군유닛이기술보유') return {foe:true,f:c=>!c.foe.sealed&&(skillRows(c.S,c.foe,['on_attack','on_defend','on_destroy','on_kill','on_damaged']).length>0||hasSkill(c,c.foe))};
  if (/^(적군기술보유유닛|적유닛이일반공격유닛이아님|상대가일반공격유닛이아님|상대가특수(능력|기술)(을)?보유)$/.test(a))
    return { f: c => !c.foe.sealed && !c.foe.st?.some(s=>s.name==='망각') && skNow(c.S, c.foe) !== '일반공격', foe: true };
  if ((m=a.match(/^상대(?:카드(?:종류)?)?=(야수|마법|장비)$/)))return {f:c=>(c.S.cards[c.foe.card.id].eq||[]).includes(m[1]),foe:true};
  if ((m=a.match(/^(?:상대|대상)(야수|마법|장비)$/)))return {f:c=>(c.S.cards[c.foe.card.id].eq||[]).includes(m[1]),foe:true};
  if ((m = a.match(/^(?:상대(?:의)?|대상)(?:가|능력이)(야수|마법|장비)(?:능력)?(?:이면)?$/))) return { f: c => (c.S.cards[c.foe.card.id].eq || []).includes(m[1]), foe: true };
  if ((m = a.match(/^상대AP가(\d+)이상$/))) return { f: c => c.stat(c.foe, 'ap') >= +m[1], foe: true };
  if ((m = a.match(/^(?:상대)?덱포인트(?:>=|≥)(\d+)$/))) return { f: c => (c.S.cards[c.foe.card.id].dp || 0) >= +m[1], foe: true };
  // ---- 3-3 2차에서 추가 ----
  if (/^(공격전|방어전|공격시점)$/.test(a)) return { f: () => true };
  if (a === '공격후') return { f: () => true, post: true };
  if ((m = a.match(/^(상대|대상)레벨(<|>)자신레벨$/))) return { f: c => cmp(c.foe.lv, m[2], c.me.lv), foe: true };
  if (/^상대LP가0보다(클때|큼|큰경우)$/.test(a)) return { f: c => c.S.players[c.foe.owner].lp > 0, foe: true };   // 3-19
  if (/^(상대|대상)레벨(≤|<=)자신레벨\+2$/.test(a)) return { f: c => c.foe.lv <= c.me.lv + 2, foe: true };   // 3-19
  if (/^적핸드빈공간(이)?(있음|존재)?$/.test(a)) return { f: c => !handFull(c.S.players[c.foe.owner]), foe: true };
  if (/^대상레벨이자신이하$/.test(a)) return { f: c => c.foe.lv <= c.me.lv, foe: true };
  if ((m = a.match(/^상대(의)?(AP|DP|HP)(가)?(≥|>=|=|>|<|≤)(\d+)(이상)?$/))) { const k = m[2].toLowerCase(), o = m[6] ? '≥' : m[4]; return { f: c => cmp(c.stat(c.foe, k), o, +m[5]), foe: true }; }
  if ((m = a.match(/^상대유닛이(AP|DP|HP)(\d+)이상$/))) { const k=m[1].toLowerCase(), n=+m[2]; return { f:c=>c.stat(c.foe,k)>=n, foe:true }; }
  if ((m = a.match(/^상대의(AP|DP|HP)가(\d+)이상$/))) { const k = m[1].toLowerCase(); return { f: c => c.stat(c.foe, k) >= +m[2], foe: true }; }
  if ((m = a.match(/^(자신의)?(AP|DP|HP)(>|≥|>=|=)(\d+)$/))) { const k = m[2].toLowerCase(); return { f: c => cmp(c.stat(c.me, k), m[3], +m[4]) }; }
  if (/^상대(유닛의)?공방체합(이)?(>20|20초과)$/.test(a)) return { f: c => ['ap', 'dp', 'hp'].reduce((t, k) => t + c.stat(c.foe, k), 0) > 20, foe: true };
  if ((m = a.match(/^(공격당한유닛이|상대유닛이|상대가)(야수|마법|장비)(또는(야수|마법|장비))?$/))) return { f: c => (c.S.cards[c.foe.card.id].eq || []).some(e => e === m[2] || e === m[4]), foe: true };
  if((m=a.match(/^자신의코인(?:이)?(?:전부|모두)(앞면|뒷면)$/))){
    const front=m[1]==='앞면';
    return {f:c=>(c.me.flips||[]).length>0&&c.me.flips.every(x=>front?!!x:x===0||x===false)};
  }
  if (/^(상대공격이|공격이)?DP에막히지않음$/.test(a)) return { f: c => c.fx.through, post: true };
  if (/^(?:공격이)?DP에막힘$/.test(a)) return { f: c => !c.fx.through, post: true };
  if (/^(?:자신의AP와적AP(?:의)?홀짝(?:동일|이같음)|자신과상대(?:의)?AP(?:의)?홀짝(?:이)?동일)$/.test(a)) return { f: c => (((c.stat(c.me, 'ap') % 2) + 2) % 2) === (((c.stat(c.foe, 'ap') % 2) + 2) % 2), foe: true };
  if(a==='자신AP>마주보는적1AP')return {f:c=>c.stat(c.me,'ap')>c.stat(c.foe,'ap'),foe:true};
  if (/^적유닛HP>자신AP$/.test(a)) return { f: c => c.stat(c.foe, 'hp') > c.stat(c.me, 'ap'), foe: true };
  if (/^자신(의)?AP가상대AP보다낮음$/.test(a)) return { f: c => c.stat(c.me, 'ap') < c.stat(c.foe, 'ap'), foe: true };
  if (/^자신의AP가상대DP보다(높음|높으면)$/.test(a)) return { f: c => c.stat(c.me, 'ap') > c.stat(c.foe, 'dp'), foe: true };
  if((m=a.match(/^자신(?:의)?(AP|DP|HP)(>=|<=|≥|≤|>|<|=)(?:상대|대상)(?:의)?(AP|DP|HP)$/)))
    return {foe:true,f:c=>cmp(c.stat(c.me,m[1].toLowerCase()),m[2],c.stat(c.foe,m[3].toLowerCase()))};
  if (a === 'DP에막히면무효') return { f: c => c.fx.hpDmg > 0, post: true };   // 3-24: 불씨의정령(DP에 막혀 HP 피해가 없으면 효과 없음)
  if (/^AP1이상공격하여상대에게데미지를줌$/.test(a)) return { f: c => c.ap0(c.me) >= 1 && c.fx.hpDmg > 0, post: true };
  if ((m = a.match(/^KILL(≥|>=)(\d+)$/))) return { f: c => (c.me.kills || 0) >= +m[2] };
  if (/^(상대가|적유닛이|적군이|대상)?(상태보유(유닛)?|보유상태있음)$/.test(a) || /^상대보유상태있음$/.test(a)) return { f: c => (c.foe.st || []).length > 0, foe: true };
  if (/^상대(가)?(보유)?상태(가)?없음$|^상대보유상태없음$/.test(a)) return { f: c => !(c.foe.st || []).length, foe: true };
  if ((m = a.match(/^(상대가|적유닛이|대상에게)(?:이미)?(.+?)상태(를)?(보유|있음)$/))) return { f: c => hasStatus(c.foe, m[2]), foe: true };
  if ((m = a.match(/^(상대에게|대상에게)(.+?)상태(가)?없음$/))) return { f: c => !hasStatus(c.foe, m[2]), foe: true };
  if (a === '상대풀필드아님') return { f: c => !c.S.players[c.foe.owner].field.every(Boolean), foe: true };
  return condAtom9(a);
}
const DUR_C = { this_attack: 'fight', 'n_turns:1': 'turn', instant: 'turn', permanent: 'perm', persistent: 'perm', while_on_field: 'perm' };
function combatDur(d) { const m = d.match(/^n_turns:(\d+)$/); return DUR_C[d] ? { until: DUR_C[d] } : m ? { until: 'turns', turns: +m[1] } : null; }
const coinsUp = u => (u.flips || []).reduce((a, b) => a + b, 0);
const same = (S,u,key)=>{
  const c={S},group=cdOf(c,u)[key];
  return group&&group!=='없음'?fieldU(S.players[u.owner]).filter(x=>x!==u&&cdOf(c,x)[key]===group).length:0;
};

// 능력치 변화 한 건. this_attack도 배틀이 끝날 때까지 유지되고 다음 턴(소울코스트)에 원상복구(12-18 사용자)
function mod(H, u, k, v, set, dur) {
  if(!Number.isSafeInteger(v))return;
  const until = dur.until === 'fight' ? 'turn' : dur.until;
  const m = { s: k, until, turns: dur.turns, post: !!u.flips };
  if (set) m.set = v; else m.d = v;
  if (set && k === 'hp') u.dmg = 0;                    // HP를 N으로 바꾸면 지금 HP가 N (받은 데미지는 이미 반영된 것으로)
  u.mods.push(m);
}

// 연산 → { phase: 'seal'|'pre'|'post', run(c, u, H) } 또는 안 되는 이유
function unionBonus(value){
  return ['damage=+(동일 능력 유닛 수)','damage=동일 능력 아군 필드 유닛 수','damage=동일 능력 아군 유닛 수','damage=+(아군 필드 내 동일 능력 유닛 수);filter=피해량 가산'].includes(value)||
    /^damage=\+\((동일한? 능력(의)? 아군 유닛 수(만큼)?)\)/.test(value)||
    /^damage=\+\((?:count=)?동일 능력 아군 필드 유닛 수\);filter=피해량 가산$/.test(value)||
    value==='damage=+(아군 필드 내 자신과 동일한 능력의 유닛 수);filter=피해량 가산';
}
let CUR_EFF = '';   // 지금 만들고 있는 전투 규칙의 효과 ID
function combatOp(trigger, target, op, value, dur, d0) {
  const effId = CUR_EFF;
  const striker = STRIKER.has(trigger);
  let m;
  if (op === 'replace_skill') {
    const rs = value.match(/^skill=([^;]+);filter=공격기술만 변경, 방어기술 유지$/);   // 코스튬리턴 등: 공격기술만 영구 교체 = 기술 부여(3-9)
    if (rs) return combatOp(trigger, target, 'grant_skill', 'skill=' + rs[1], dur, d0);
    if (!/^(skill=(일반공격|특수기술을 일반기술로 변경)|from=특수기술;to=일반기술|특수기술을 일반공격 기술로 변경|skill=특수기술을 일반공격기술로 변경)/.test(value)) return 'value';   // 3-24: 오데나사스·레비아탄 표기 변형
    return { phase: 'seal', run: (c, u) => { u.sealed = dur.until === 'perm' ? 'perm' : 'turn'; } };
  }
  if (op === 'move_card' && target === 'last_enemy_field_unit' && d0 === 'instant' && value === '필드 맨 뒤') {
    return {phase:'post',run:(c,u,H)=>{
      const F=c.S.players[u.owner].field,from=u.slot,to=F.findLastIndex(Boolean)+1;
      if(F[from]!==u||to>=F.length||F[to])return;
      F[from]=null;F[to]=u;u.slot=to;
      synergy(c.S,null);H.ev({e:'fieldMove',p:u.owner,from,to});
    }};
  }
  if (op === 'modify_unit_soul' && d0 === 'permanent' && /^type=무소울;count=\+[1-9]\d*$/.test(value)) {
    const n=+value.split('=')[2];
    if (!Number.isSafeInteger(n)) return 'value';
    return {phase:'pre',run:(c,u,H)=>{
      u.lv+=n; if(u.lvBack!=null)u.lvBack+=n;
      u.neutralAdd=(u.neutralAdd||0)+n;
      H.ev({e:'level',p:u.owner,slot:u.slot,lv:u.lv});
    }};
  }
  if (op === 'reset_stats' && target === 'all_allies' && value === '자신 제외 아군 전체 능력치 원상복구' && d0 === 'instant') {
    return { phase:'pre', run:(c,u,H)=>{
      if(u===c.me)return;
      u.mods=u.mods.filter(m=>!STATS.includes(m.s)||m.until!=='turn'||['st','syn','aura'].includes(m.src)||!!(u.item&&m.src===u.item.id));
      u.dmg=0;u.apDmg=0;u.dpDmg=0;
      if(H.stat(u,'hp')<=0&&!hpProtected(u))H.destroy(c.S.players[u.owner],u,'effect');
    }};
  }
  if (op === 'modify_stats' || op === 'set_stats') {
    if(trigger==='on_attack'&&target==='next_enemy_field_unit'&&op==='modify_stats'&&value==='ap=-(공격받은 적 유닛 킬 수);dp=-(공격받은 적 유닛 킬 수);hp=-(공격받은 적 유닛 킬 수)'&&d0==='n_turns:1')return {phase:'pre',run:(c,u,H)=>{const n=Math.max(0,c.foe?.kills||0);for(const k of STATS)mod(H,u,k,-n,false,dur);}};

    if(op==='set_stats'&&target==='all_enemies'&&(m=value.replace(/\s+/g,'').match(/^(ap|dp|hp)=각기존수치÷2(올림|내림)$/))){
      const k=m[1],round=m[2]==='올림'?Math.ceil:Math.floor;
      return {phase:'pre',run:(c,u,H)=>mod(H,u,k,Math.max(0,round(H.stat(u,k)/2)),true,dur)};
    }
    if(op==='modify_stats'&&target==='self'&&trigger==='on_defend'&&value.replace(/\s+/g,'')==='ap=+잃은HP')
      return {phase:'post',run:(c,u,H)=>mod(H,u,'ap',Math.max(0,c.fx.hpDmg||0),false,dur)};
    if (op === 'set_stats' && target === 'self') {
      const count=value.replace(/\s+/g,'').match(/^(ap|dp)=자신제외아군필드유닛수$/);
      if(count)return {phase:'pre',run:(c,u,H)=>mod(H,u,count[1],fieldU(c.S.players[u.owner]).filter(x=>x!==u).length,true,dur)};
      const parts=value.split(';').map(x=>x.match(/^(ap|dp|hp)=(?:(?:기존 )?(AP|DP|HP)|(\d+))$/));
      if(parts.every(Boolean)&&parts.some(x=>x[2])&&new Set(parts.map(x=>x[1])).size===parts.length)
        return {phase:'pre',run:(c,u,H)=>{const vals=parts.map(x=>[x[1],x[2]?H.stat(u,x[2].toLowerCase()):+x[3]]);for(const [k,n] of vals)mod(H,u,k,n,true,dur);}};
    }
    const v = parseStatValue(value);
    if (v) return { phase: 'pre', run: (c, u, H) => {
      const dying = target !== 'self' && v.hp && v.hp.op === '=' && H.stat(u, 'hp') <= 0 && !hpProtected(u);   // 이미 죽을 상대는 HP=1로 살아나지 않음(조롱공격 12-18 확정, 제압 계열도 같게)
      if (v.hp && v.hp.op === '=' ) c.fx.lost.set(u, Math.max(0, H.stat(u, 'hp') - v.hp.v));   // 광분·조롱: 감소한 HP 기억
      if (v.dp && v.dp.op === '=') { (c.fx.lostDp = c.fx.lostDp || new Map()).set(u, Math.max(0, H.stat(u, 'dp') - v.dp.v)); }   // 3-23: 머슈르멘트(바뀐 DP가 줄어든 만큼 기억)
      for (const k in v) {
        if (k === 'hp' && dying) continue;
        if (k === 'dp' && v[k].op === '=' && v[k].v === 0 && H.stat(u, 'dp') < 0 && shieldBreak(c.S).has(effId)) continue;   // 방패파괴: 음수 DP는 그대로(12-17 확정)
        mod(H, u, k, v[k].v, v[k].op === '=', dur);
      }
    } };
    if (/^hp=\+\((?:상대에게)?준HP(?:데미지|피해)(?:의50%(?:올림|\(올림\))|×50%,올림|의절반올림)\)$/.test(value.replace(/\s+/g,'')))
      return { phase: 'post', run: (c, u) => mod(null, u, 'hp', Math.ceil(c.fx.hpDmg / 2), false, dur) };
    if (op === 'set_stats' && value === 'hp=1;filter=감소한 HP만큼 추가 피해') return { phase: 'pre', run: (c, u, H) => {   // 3-23 블러드곡스(광분과 같음, 한 줄): HP를 1로 바꾸고 줄어든 만큼 추가 데미지
      const lost = Math.max(0, H.stat(u, 'hp') - 1); c.fx.lost.set(u, lost); mod(H, u, 'hp', 1, true, dur); c.fx.bonus += lost; } };
    if(trigger==='on_defend'&&target==='self'&&['ap=+감소한 HP','ap=+(깎인 HP 수치)'].includes(value))return {phase:'post',run:(c,u)=>mod(null,u,'ap',Math.max(0,c.fx.hpDmg||0),false,dur)};
    if(trigger==='on_attack'&&target==='next_enemy_field_unit'&&value==='hp=-(floor(상대 HP 감소량/2))')return {phase:'post',run:(c,u,H)=>mod(H,u,'hp',-Math.floor((c.fx.lost.get(c.foe)||0)/2),false,dur)};
    if(trigger==='on_attack'&&target==='self'&&value==='hp=+(준 DP·HP 데미지 합x50%, 올림)')return {phase:'post',run:(c,u)=>mod(null,u,'hp',Math.ceil(((c.fx.dpDmg||0)+(c.fx.hpDmg||0))/2),false,dur)};
    if (value === 'ap=+(감소한 HP)') {
      if (target === 'opponent') return { phase: 'post', run: (c, u) => mod(null, u, 'ap', c.fx.lost.get(u) || 0, false, dur) };  // 조롱
      if (striker) return { phase: 'pre', run: (c, u) => mod(null, u, 'ap', c.fx.lost.get(u) || 0, false, dur) };              // 광분
      return { phase: 'post', run: (c, u) => mod(null, u, 'ap', c.fx.hpDmg, false, dur) };                                       // 맞은 만큼
    }
    if (value === 'ap=+(자신 DP)') return { phase: 'pre', run: (c, u, H) => { c.fx.bonus += Math.max(0, H.stat(c.me, 'dp')); } };   // 돌진: 추가데미지
    if (value === 'hp=기존 AP') return { phase: 'pre', run: (c, u, H) => mod(null, u, 'hp', H.stat(u, 'ap'), true, dur) };
    if (value === 'AP-1 후 AP×2로 공격') return { phase: 'pre', run: (c, u, H) => { c.fx.power = (H.stat(c.me, 'ap') - 1) * 2; } };
    if (value === 'hp=+(상대에게 준 HP 데미지의 50%, 올림)' || value === 'hp=+ceil(상대에게 준 HP 데미지×50%)' || value === 'hp=+(준 HP 데미지의 50%(올림))' || value === 'hp=+(준 HP 데미지×50%, 올림)') return { phase: 'post', run: (c, u) => mod(null, u, 'hp', Math.ceil(c.fx.hpDmg / 2), false, dur) };
    if (value === 'hp=+자신의 코인 뜬 수') return { phase: 'pre', run: (c, u) => mod(null, u, 'hp', coinsUp(c.me), false, dur) };
    if(trigger==='on_kill'&&op==='modify_stats'&&target==='all_enemies'){
      const parts=value.split(';').map(x=>x.match(/^(ap|dp|hp)=([+-])\(파괴된 유닛 (AP|DP|HP)\)$/));
      if(parts.every(Boolean)&&new Set(parts.map(x=>x[1])).size===parts.length)
        return {phase:'post',run:(c,u,H)=>{if(c.foe)for(const p of parts)mod(H,u,p[1],(p[2]==='-'?-1:1)*Math.max(0,H.stat(c.foe,p[3].toLowerCase())),false,dur);}};
    }
    if(op==='modify_stats'&&(m=value.replace(/\s+/g,'').match(/^(ap|dp|hp)=자신(?:의)?(AP|DP|HP)만큼증가$/))){
      const k=m[1],source=m[2].toLowerCase();
      return {phase:trigger==='on_kill'||trigger==='on_destroy'?'post':'pre',run:(c,u,H)=>mod(H,u,k,Math.max(0,H.stat(c.me,source)),false,dur)};
    }
    const sf = statFormula(value);                                        // 3-9: 수식 값("ap=-(자신 유지비)" 등)
    if (sf) return { phase: sf.post ? 'post' : 'pre', run: (c, u, H) => {
      for(const it of sf.items){const v=it.sg*Math.max(0,it.f(c,H));
        if(!Number.isSafeInteger(v)){H.ev({e:'skip',id:c.me.card.id,eff:c.eid,op,why:'numeric_runtime'});continue;}
        mod(H,u,it.k,v,false,dur);if(it.k==='ap'&&v<0&&u===c.foe)c.fx.apCut=(c.fx.apCut||0)-v;
      } } };
    return 'value';
  }
  if (op === 'add_bonus_damage') {
    let f, bf;
    if ((m = value.match(/^damage=\+(\d+)(;|$)/))) { const n = +m[1]; f = () => n; }
    else if ((m = value.match(/^damage=\+\(추가 데미지 \+(\d+)\)/))) { const n = +m[1]; f = () => n; }
    else if ((m = value.match(/^damage=\+\((\d+) 추가 데미지\);filter=피해량 가산$/))) { const n = +m[1]; f = () => n; }
    else if (/^damage=(\+\(감소한 HP|\+\(자신의 감소한 HP|자신 HP 감소량|\+\(공격 전 HP-1\))/.test(value)) f = c => c.fx.lost.get(c.me) || 0;   // 광분
    else if (/코인 수 차이|abs\(자신 코인 수-상대 코인 수\)/.test(value)) f = c => Math.abs(coinCount(c.me.coin) - coinCount(c.foe.coin));   // X00410 확정
    else if (/자신 DP만큼/.test(value)) f = (c, H) => Math.max(0, H.stat(c.me, 'dp'));
    else if (/DP 수치 차이/.test(value)||value==='damage=+(자신 DP-상대 DP);filter=피해량 가산'||value==='damage=+(자신과 상대의 DP 차이);filter=피해량 가산'||value==='damage=+(DP 차이);filter=피해량 가산'||value==='damage=+(value=적DP-자신DP);filter=피해량 가산') f = (c, H) => Math.abs(H.stat(c.me, 'dp') - H.stat(c.foe, 'dp'));
    else if(['damage=+(턴 일의 자리 수만큼 추가 데미지);filter=피해량 가산','damage=+(Turn의 1의 자리수);filter=피해량 가산'].includes(value))f=c=>c.S.turn%10;
    else if(value==='damage=+(상대 무소울 수만큼 AP 추가);filter=피해량 가산')f=c=>c.foe?soulsOf(c,c.foe).w:0;
    else if(value==='damage=+(적군 유닛 Kill 수만큼);filter=피해량 가산')f=c=>Math.max(0,c.foe?.kills||0);
    else if (unionBonus(value)) f = c => fieldU(c.S.players[c.me.owner]).filter(x => x !== c.me && !x.noAbility && skillRows(c.S,x,['on_attack']).some(r=>r[3]==='add_bonus_damage'&&unionBonus(r[4]))).length;   // 3-22(사용자 확정 12-19 A): 연합공격 = 같은 능력 가진 다른 아군 유닛 수(자신 제외)
    else if ((bf = bonusFormula(value))) f = bf;                          // 3-9
    else return 'value';
    return {phase:'pre',run:(c,u,H)=>{const n=f(c,H);
      if(!Number.isSafeInteger(n)||!Number.isSafeInteger(c.fx.bonus+n)){H.ev({e:'skip',id:c.me.card.id,eff:c.eid,op,why:'numeric_runtime'});return;}
      c.fx.bonus+=n;
    }};
  }
  if (/^(|HP\s*직접\s*공격|DP\s*무시\s*후\s*HP\s*직접\s*공격|DP\s*무시,\s*HP\s*직접\s*공격|dp=무시)$/.test(value) && (op === 'ignore_dp' || (op === 'pierce_dp' && value)))
    return { phase: 'pre', run: c => { c.fx.ignoreDp = true; } };
  if (op === 'pierce_dp' || op === 'set_attack_power' || op === 'ignore_dp') {
    let f; value = value.replace(/^attack_power=/, '');
    if(op==='set_attack_power'&&/^(?:자신 )?AP\+준비턴에 남은 무소울(?: 수)?$/.test(value))value='AP+준비턴 잔여 무소울';
    // 명시적인 능력치 대입은 공격력만 교체하고 방어 규칙은 유지한다.
    const assign = op === 'set_attack_power' && value.replace(/\s+/g,'').match(/^(?:AP|공격력)=(자신|상대|적군|적)(AP|DP|HP)$/);
    if (assign) return { phase: 'pre', run: (c,u,H) => { const from=assign[1]==='자신'?c.me:c.foe; c.fx.power=from?H.stat(from,assign[2].toLowerCase()):0; } };
    if (op === 'pierce_dp' && /^(|DP에도피해|상대DP감소)$/.test(value.replace(/\s+/g,''))) return { phase: 'pre', run: c => { c.fx.staged = true; } };  // 관통 = 방체 단계별
    if (/자신 AP\+상대 DP|자신 AP에 상대 DP를 더해|^AP\+상대 DP$|^HP 직접 피해=(?:상대 )?DP\+자신 AP$|^상대 DP를 자신의 AP에 더해 HP 직접 공격$/.test(value)||/^(?:자신)?AP\+상대DP$/.test(value.replace(/\s+/g,''))) f = (c, H) => { c.fx.ignoreDp = true; return H.stat(c.me, 'ap') + (c.foe?Math.max(0, H.stat(c.foe, 'dp')):0); }; // 방어이용
    else if (value === '상대 AP') f = (c, H) => H.stat(c.foe, 'ap');   // 공격복제: 공격력만 대입, 상대 DP는 그대로 막는다(확정 규칙)
    else if (/AP\+DP\+HP/.test(value)) f = (c, H) => H.stat(c.me, 'ap') + H.stat(c.me, 'dp') + H.stat(c.me, 'hp');                    // 자폭
    else if ((/\((자신|기존) AP-1\)×2/.test(value)||/^(?:공격AP=)?\((?:자신|기존|현재)?AP-1\)[*×x]2$/.test(value.replace(/\s+/g,'')))) f = (c, H) => (H.stat(c.me, 'ap') - 1) * 2;                                                 // 연속
    else if (/Turn의 1의 자리/.test(value)) f = c => c.S.turn % 10;                                                                      // 타임어택
    else if (value === '자신 AP+상대 유닛 무소울 수') f = (c, H) => H.stat(c.me, 'ap') + soulsOf(c, c.foe).w;                             // 3-9
    else if (/^AP\+(준비턴 잔여 무소울|\(아군·적군 남은 무소울 합\))$/.test(value)) { const q = qty(value.replace(/^AP\+\(?|\)$/g, '').replace(/\s+/g, '')); if (!q) return 'value'; f = (c, H) => H.stat(c.me, 'ap') + q(c, H); }   // 3-15
    else if (op==='set_attack_power'&&/^(?:자신)?AP\+(?:자신)?DP[×*]2$/.test(value.replace(/\s+/g,''))) f=(c,H)=>H.stat(c.me,'ap')+2*Math.max(0,H.stat(c.me,'dp'));
    else if (/^(?:자신 )?AP\+(?:자신 )?DP$/.test(value)) f = (c, H) => H.stat(c.me, 'ap') + Math.max(0, H.stat(c.me, 'dp'));
    else return 'value';
    return { phase: 'pre', run: (c, u, H) => { c.fx.power = f(c, H); } };
  }
  if (SYM_OPS.has(op)) return symParse(op, value) && symDur(d0) ? { phase: 'pre', run: (c, u, H) => symDo(H, u, op, value, d0, c.src) } : 'value';   // 기호(3-11)
  if(op==='modify_coin'&&['on_attack','on_destroy'].includes(trigger)&&['all_allies','all_enemies'].includes(target)&&d0==='n_turns:1'&&(m=value.match(/^coin_rate=([+-]\d+)%$/))){
    const n=+m[1]/100;
    return {phase:trigger==='on_destroy'?'post':'pre',run:(c,u)=>u.mods.push({s:'rate',d:n,until:'turn',src:c.src})};
  }
  if (op === 'modify_coin' && /^coin=\+\d+$/.test(value)) {   // 3-22: 코인 개수 +N(그 턴만, 코인이 없는 능력치는 그대로) — 하이파(자신 파괴시 다음 유닛)
    const n = +value.slice(6);
    return { phase: 'pre', run: (c, u) => { const o = u.stCoin || { ap: 0, dp: 0, hp: 0 }; u.stCoin = { ap: o.ap + n, dp: o.dp + n, hp: o.hp + n }; battleCoin(c.S, u, n); synergy(c.S, null); } };
  }
  if (op === 'no_counterattack') return { phase: 'pre', run: c => { c.fx.noCounter = true; } };
  if (op === 'reduce_damage_taken') {
    if (striker) return 'trigger';
    let f;
    if (/^\d+$/.test(value)) { const n = +value; f = () => n; }
    else if (/^\(자신(의)? 코인 앞면 수\)$/.test(value)) f = c => coinsUp(c.me);
    else if (/같은 종족 유닛 수\(자신 제외\)/.test(value)) f = c => same(c.S, c.me, 'race');
    else if (/동일 소속 아군 필드 유닛 수\(자신 제외\)|자신 제외 동일 소속 필드 유닛 수/.test(value)) f = c => same(c.S, c.me, 'aff');
    else if (value === '(동일 소속 아군 유닛 수만큼)') f = c => same(c.S, c.me, 'aff');       // 3-9: 카드 글 "자신을 제외한 … 필드 유닛 수"
    else if (value === '(동일 종족 아군 유닛 수만큼)') f = c => same(c.S, c.me, 'race');
    else if (value === '(아군 필드 빈공간 수 절반(내림)만큼)') f = c => Math.floor(c.S.players[c.me.owner].field.filter(x => !x).length / 2);   // 3-24: 루요(발동 순간 아군 필드의 빈 칸 수 ÷ 2 내림)
    else return 'value';
    return { phase: 'pre', run: c => { c.fx.reduce += f(c); } };
  }
  if (op === 'transform_card' && target === 'next_enemy_field_unit' && trigger === 'on_kill' && (m = value.match(/^to=([^=;,·()]+)$/))) {   // 3-24: 사케크리에(처치시 다음 적 유닛을 다른 유닛으로 교체, 원본 카드 기준 능력치·상태 새로)
    const to = cardArg('card=' + m[1].trim(), 'U'); if (!to) return 'value';
    return { phase: 'post', run: (c, u, H) => { H.transform(u, to); } };
  }
  if(op==='swap_stats'&&(m=value.replace(/\s+/g,'').match(/^(?:AP↔DP|AP와DP교환|ap<->dp)(?:후(AP|DP)=0)?$/))){
    const zero=m[1]?.toLowerCase();
    return {phase:'pre',run:(c,u,H)=>{
      const a=H.stat(u,'ap'),dd=H.stat(u,'dp');
      mod(H,u,'ap',dd,true,dur);mod(H,u,'dp',a,true,dur);
      if(zero)mod(H,u,zero,0,true,dur);
    }};
  }
  if (op === 'swap_stats') return /^(AP↔HP|AP와 HP 교환|ap<->hp)$/.test(value) ? { phase: 'pre', run: (c, u, H) => {
    const a = H.stat(u, 'ap'), h = H.stat(u, 'hp'); u.dmg = 0; mod(null, u, 'ap', h, true, dur); mod(null, u, 'hp', a, true, dur);
  } } : 'value';
  // 능력 제거(봉인 등): 능력 = 섀도우·히어로·강화능력·상태부여(카드 원문 ※). 엔진은 그 유닛의 섀도우·2차 강화를 막음(3-7)
  // 기존 상태 제거 연산 재사용: 상태만 즉시 제거하고 별도 효과는 유지.
  if(op==='remove_status'&&/^(?:status=all|보유상태)$/.test(value.replace(/\s+/g,''))&&
      (d0==='instant'||d0==='permanent'))
    return {phase:'pre',run:(c,u,H)=>apply(c.S,H,u,op,'status=all','instant',{})};
  if (op === 'remove_ability') return /^(섀도우·히어로·강화능력·상태부여|능력 제거|유닛 능력 제거)$/.test(value) && dur.until === 'perm'
    ? { phase: 'post', run: (c, u, H) => { u.noAbility = true; H.ev({ e: 'abilityGone', p: u.owner, slot: u.slot }); } } : 'value';
  if (op === 'modify_hero_point') return target === 'own_player' && heroArg(value) ? { phase: 'post', run: (c, u, H) => { if (!c.me.noAbility) heroPoint(c.S, H, c.me.owner, value, c.me.card.id, ''); } } : 'value';   // 봉인된 유닛은 히어로 카운터 못 쌓음
  if(op==='generate_soul'&&target==='own_player'&&['instant','n_turns:1'].includes(d0)&&((m=value.match(/^type=모든 속성(?: 유소울)?;count=\+?([1-9]\d*);when=next_turn$/))||(m=value.replace(/\s+/g,'').match(/^다음턴모든속성유소울각([1-9]\d*)$/))||(trigger==='on_defend'&&(m=value.replace(/\s+/g,'').match(/^모든속성유소울각\+([1-9]\d*)$/))))&&Number.isSafeInteger(+m[1])){
    const n=+m[1];
    return {phase:'pre',run:c=>{
      const a=c.S.players[c.me.owner].nextSoul.a;
      for(const at of ['불','물','숲','금속','대지','빛','암흑'])a[at]=(a[at]||0)+n;
    }};
  }
  // 점검(A1): 아이템 솔생성 "자신 속성 유소울"도 유닛 솔생성과 같이 속성 소울 1(속성 1 + 총 1) — 카드 글 "자신의 속성 소울 1개"
  if (trigger === 'on_attack' && value === 'type=자신 속성 유소울;count=1;when=next_turn') value = 'type=자신 속성;count=1;when=next_turn';
  if (op === 'generate_soul' && target === 'own_player' && soulArg(value)) return { phase: 'pre', run: c => gainSoul(c.S, c.me.owner, value, c.me) };   // 솔감소 등(3-7)
  if (op === 'generate_soul') {
    if (target !== 'own_player' || !/^(자신의 속성 소울=1;when=next_turn|자신 속성 소울 1|자신 속성 유소울=1|type=자속성 유소울;count=\+1;when=next_turn|type=자신 속성;count=1;when=next_turn|type=자신의 속성;count=1;when=next_turn)$/.test(value)) return 'value';
    return { phase: 'pre', run: c => {                                // 솔생성: 다음 턴에 자기 속성 소울 1 (속성 1 + 총 1)
      const P = c.S.players[c.me.owner], at = c.S.cards[c.me.card.id].at;
      if (at && at !== '무' && at !== '없음') P.nextSoul.a[at] = (P.nextSoul.a[at] || 0) + 1;
      P.nextSoul.t += 1;
    } };
  }
  if (op === 'destroy') {
    if (target === 'self' && /^(?:자신;)?mode=소멸$/.test(value)) return { phase: 'post', run: (c,u,H)=>H.destroy(c.S.players[u.owner],u,'effect') };
    if (target === 'self' && /^자신 파괴;mode=소멸$/.test(value)) return { phase: 'post', run: (c, u, H) => H.destroy(c.S.players[u.owner], u, 'self') }; // 소멸은 ★·▲도
    if (/^자신을 파괴시킨 적군 유닛 1 파괴$/.test(value))
      return { phase: 'post', retarget: 'opponent', run: (c, u, H) => { if (!hpProtected(u)) H.destroy(c.S.players[u.owner], u, 'skill', c.me); } };
    if (trigger === 'on_destroy' && /^(상대 유닛 함께 파괴|함께 파괴|상대 유닛)$/.test(value))      // 3-9: 자신 파괴시 나를 파괴한 상대도 함께 파괴
      return { phase: 'post', retarget: 'opponent', run: (c, u, H) => { if (!hpProtected(u)) H.destroy(c.S.players[u.owner], u, 'skill', c.me); } };
    if (/^레벨=(자신 )?유지비인 적 (필드 )?유닛 전체 파괴$/.test(value) && target === 'all_enemies')
      return { phase: 'post', run: (c, u, H) => { if (u.lv === upOf(c, c.me) && !hpProtected(u)) H.destroy(c.S.players[u.owner], u, 'skill'); } };
    if (/^(|count=1|상대 유닛 파괴)$/.test(value)) return { phase: 'post', run: (c, u, H) => { if (!hpProtected(u)) H.destroy(c.S.players[u.owner], u, 'skill'); } };
    return 'value';
  }
  if (op === 'move_card' && trigger === 'on_destroy' && /^(원본 카드로 적 핸드 이동|적 핸드 빈공간; 원본 카드)$/.test(value))   // 3-19: 적 유닛이 원본 카드로 적 핸드로(사용자 확정 A)
    return { phase: 'post', retarget: 'opponent', run: (c, u, H) => {
      const Q = c.S.players[u.owner]; if (handFull(Q) || Q.field[u.slot] !== u) return;
      Q.field[u.slot] = null; if (u.item) { Q.grave.push(u.item); H.ev({ e: 'itemGone', p: Q.i, id: u.item.id }); }
      handAdd(Q, { id: u.card.id, k: c.S.uid++ }); H.ev({ e: 'bounce', p: Q.i, id: u.card.id });
    } };
  if (op === 'modify_lp' && target === 'opponent' && /^LP=-\d+$/i.test(value))   // 3-19: 나를 파괴한 상대 쪽 플레이어 LP 감소
    return { phase: 'post', retarget: 'opponent', run: (c, u, H) => { const Q = c.S.players[u.owner]; Q.lp = Math.max(0, Q.lp + +value.split('=')[1]); H.ev({ e: 'lp', p: Q.i, lp: Q.lp }); } };
  if (op === 'deal_damage' && trigger === 'on_attack' && target === 'opponent' && value === '방체 단계별 피해' && d0 === 'instant')
    return {phase:'pre',run:c=>{c.fx.staged=true;}};
  if (op === 'deal_damage' && ['on_attack','on_destroy'].includes(trigger) && target === 'next_enemy_field_unit' && d0 === 'instant' &&
      (m=value.replace(/\s+/g,'').match(/^자신(?:의)?(AP|KILL수)만큼물리데미지$/))) {
    const key=m[1];
    return {phase:trigger==='on_destroy'?'post':'pre',run:(c,u,H)=>{
      const n=Math.max(0,key==='AP'?H.stat(c.me,'ap'):(c.me.kills||0));
      if(Number.isSafeInteger(n))apply(c.S,H,u,op,'physical_damage='+n,'instant',{});
    }};
  }
  if (op === 'deal_damage' && value === 'damage=유지비;order=HP') return { phase: 'pre', run: (c, u, H) => apply(c.S, H, u, op, `damage=${upOf(c, c.me)};order=HP`, 'instant', {}) };   // 3-9
  if (op === 'deal_damage' && target === 'all_enemies' && value === '피해량=자신 코인 앞면 수; 적 전투 유닛 제외')   // 3-22: 파이브플레임(자신 파괴시, 싸운 적 유닛 빼고 적 전체 HP 피해)
    return { phase: 'post', run: (c, u, H) => { if (u !== c.foe) apply(c.S, H, u, op, `damage=${coinsUp(c.me)};order=HP`, 'instant', {}); } };
  if (op === 'deal_damage') return parseDamage(value) ? { phase: 'pre', run: (c, u, H) => apply(c.S, H, u, op, value, 'instant', {}) } : 'value';
  if (op === 'grant_skill') { const n = skillArg(value); return n && GRANT_DUR.test(d0) && (!GROUPS || !GROUPS.fx || skillLib({ cards: GROUPS.src, effects: GROUPS.fx }).m[n]) ? { phase: 'post', run: (c, u, H) => grantSkill(c.S, H, u, n, d0) } : 'value'; }
  if (op === 'apply_status') { const a = statusArg(value, d0); return a ? { phase: 'post', run: (c, u, H) => giveStatus(c.S, H, u, a.name, a.turns, c.src, c.eid) } : 'value'; }
  return 'operation';
}

let ruleCache = new WeakMap();
// 전투 기술 행 해석 (결과는 행마다 한 번만 만듦)
// 방패파괴 기술의 효과 ID 모음(카드 기술 칸이 방패파괴인 유닛의 'dp=0' 공격 행)
const SHIELD = new WeakMap();
function shieldBreak(S) {
  let set = SHIELD.get(S.cards);
  if (!set) {
    set = new Set();
    for (const id in S.cards) if (S.cards[id].sk === '방패파괴') for (const r of S.effects[id] || []) if (r[0] === 'on_attack' && r[4] === 'dp=0') set.add(r[6]);
    SHIELD.set(S.cards, set);
  }
  return set;
}
export function combatRule(row) {
  if (ruleCache.has(row)) return ruleCache.get(row);
  const r = buildRule(row); ruleCache.set(row, r); return r;
}
// 3-35: 전투 기술 묶음(소울링크 부활·튜터·상태 제거·장착)
// 속성별 정해진 아이템(카드 글). 속성 = 기술을 가진 유닛 자신의 속성
const ATTR_ITEM = { 암흑: '조커의마스크', 불: '번자켓', 물: '인어선수상', 숲: '마지막잎새', 금속: '헤비엑스', 대지: '거인의벨트', 빛: '샤이닝플라워' };
const ATTR_V = '속성별 지정 아이템 장착';
const attrItem = (S, u) => cardArg(ATTR_ITEM[S.cards[u.card.id].at] || '', 'I');
const TUTOR_C = '아군 핸드 슬롯 1번 카드가 유닛';
function rule335(row) {
  const [trigger, cond, target, op, value, d] = row;
  const own = (make, phase = 'post', gate = false, atoms = []) => ({ phase, atoms, tfs: [], gate, needFoe: false, target: 'own_player', make });
  if (trigger === 'on_destroy' && cond === '상대가 소울링크 상태 보유' && target === 'last_ally_field_unit' && op === 'move_card' && value === '자신을 아군 필드 맨 뒤에 행동불능 이동' && d === 'instant')
    return own((c, me, H) => {
      const P = c.S.players[me.owner], F = P.field, i = P.grave.indexOf(me.card);
      if (!c.foe || !hasStatus(c.foe, '소울링크') || i < 0 || F.every(Boolean)) return 0;
      let at = F.findLastIndex(Boolean) + 1;
      if (at >= F.length) { for (let k = F.findLastIndex(x => !x); k < F.length - 1; k++) { F[k] = F[k + 1]; if (F[k]) F[k].slot = k; } F[F.length - 1] = null; at = F.length - 1; }
      P.grave.splice(i, 1); H.summon(P, me.card.id, at, { stun: true }); return 1;
    });
  if (trigger === 'on_defend' && cond === TUTOR_C && target === 'ally_hand_unit_one' && op === 'grant_skill' && d === 'permanent' && (value === 'skill=공격한 유닛의 특수기술' || value === 'skill=공격기술 및 방어기술'))
    return own((c, me) => {
      if (value !== 'skill=공격한 유닛의 특수기술' || !c.foe) return 0;   // 둘째 행은 첫 행의 설명
      const h = c.S.players[me.owner].hand[0]; if (!h || c.S.cards[h.id].t !== 'U') return 0;
      const name = c.foe.gsk?.name || cdOf(c, c.foe).sk || '일반공격'; if (name === '일반공격' || c.foe.noAbility) return 0;
      const all = ['on_attack', 'on_kill', 'on_defend', 'on_damaged', 'on_destroy'], rows = skillRows(c.S, { ...c.foe, item: null, sealed: false, st: [] }, all).filter(r => !r[8]);
      if (!rows.length) return 0;
      h.gsk = { name, rows, atk: rows.some(r => r[0] === 'on_attack' || r[0] === 'on_kill'), both: true, left: Infinity, src: null }; return 1;
    }, 'pre');
  if (trigger === 'on_destroy' && !cond && target === 'ally_hand_unit_one' && op === 'equip_card' && value === ATTR_V)
    return own((c, me) => {
      const id = attrItem(c.S, me), h = handCards(c.S.players[me.owner]).find(x => c.S.cards[x.id].t === 'U'); if (!id || !h) return 0;
      h.gear = id; return 1;
    });
  if ((trigger === 'on_kill' || trigger === 'on_attack') && target === 'self' && op === 'equip_card') {
    const m = value.match(/^card=([^;]+)(;장착 후 일러스트 변경)?$/), id = m && cardArg(m[1], 'I');
    if (id && (trigger === 'on_kill' && /^적 1 파괴시$/.test(cond) && d === 'while_equipped' || trigger === 'on_attack' && cond === 'AP 1 이상 공격' && d === 'instant'))
      return own((c, me, H) => { if (me.item?.id === id) return 0; H.equip(me, id); return 1; }, 'post', trigger === 'on_attack');
  }
  if (trigger === 'on_destroy' && target === 'enemy_backfield_terrain' && op === 'destroy' && !cond && d === 'instant' && (value === 'count=1;condition=유소울 미생성' || value === '적 백필드 지형 중 유소울을 생성하지 않는 지형 1 파괴'))
    return own((c, me, H) => {
      const F = c.S.players[1 - me.owner], i = F.back.findIndex(L => !Object.values(c.S.cards[L.id].prod?.a || {}).some(n => n > 0));
      if (i < 0) return 0; const [L] = F.back.splice(i, 1); F.grave.push(L); H.ev({ e: 'landGone', p: F.i, id: L.id }); synergy(c.S, null); return 1;
    });
  if (trigger === 'on_destroy' && target === 'opponent' && op === 'apply_status' && value === 'status=표적' && d === 'n_turns:3' && cond === '적 필드에 표적상태 보유 유닛 없음')
    return { ...own((c, me, H) => { const t = c.foe; if (!t || fieldU(c.S.players[t.owner]).some(x => hasStatus(x, '표적'))) return 0; giveStatus(c.S, H, t, '표적', 3, c.src, c.eid); return 1; }), needFoe: true };
  if (trigger === 'on_attack' && target === 'opponent' && op === 'remove_status' && (value === 'status=해당 상태' && d === 'permanent' || value === '해당 상태 제거' && d === 'permanent' || value === 'status=전체' && d === 'instant') && /^AP ≥ 1(; 적 유닛이 상태보유 유닛)?$|^AP 1 이상(, 적 유닛이 상태보유| 공격)?$/.test(cond))
    return { ...own((c, me, H) => {
      const t = c.foe; if (!t?.st?.length) return 0;
      for (const s of t.st) H.ev({ e: 'statusGone', p: t.owner, slot: t.slot, name: s.name, why: 'removed' });
      t.st = []; t.mods = t.mods.filter(m => m.src !== 'st'); return 1;
    }, 'post', true), needFoe: true };
  if (trigger === 'on_attack' && target === 'self' && op === 'equip_card' && d === 'instant') {
    if (value === '아군 소각장 맨 위 아이템 1' && cond === 'AP 1 이상')
      return own((c, me, H) => {
        const P = c.S.players[me.owner], i = P.grave.findLastIndex(x => c.S.cards[x.id].t === 'I' && H.canEquip(me, c.S.cards[x.id]));
        if (i < 0) return 0; const [x] = P.grave.splice(i, 1); H.equip(me, x.id); return 1;
      }, 'pre', true);
    const m = value.match(/^by=공격한 적 유닛 레벨;1=([^;]+);2=([^;]+);3=([^;]+);4=([^;]+);5=([^;]+);6=([^;]+);7이상=([^;]+)$/);
    const ids = m && m.slice(1).map(n => cardArg(n, 'I'));
    if (ids && ids.every(Boolean) && cond === 'AP 1 이상으로 공격')
      return { ...own((c, me, H) => { if (!c.foe) return 0; const id = ids[Math.min(7, Math.max(1, c.foe.lv)) - 1]; H.equip(me, id); return 1; }, 'pre', true), needFoe: true };
  }
  return null;
}

function buildRule(row) {
  let [trigger, cond, target, op, value, d, , flags = ''] = row;
  CUR_EFF = row[6];
  // Change only the art of the live unit. Its card, stats and skills keep their identity.
  if (op === 'transform_card' && d === 'instant') {
    const genie = trigger === 'on_attack' && cond === 'AP ≥ 1' && target === 'self' && value === 'image=지니스';
    const gold = trigger === 'on_destroy' && cond === '자신 파괴' && target === 'all_enemies' && value === 'image=황금알';
    if (genie || gold) return {phase:'pre',atoms:[],tfs:[],gate:genie,needFoe:false,target,
      run:(c,u)=>{u.artId=genie?'U01031':'I00516';}};
  }
  { const r = rule335(row); if (r) return r; }
  if(trigger==='on_kill'&&target==='all_enemies'&&op==='modify_stats'&&cond==='대상은 적 필드 야수 유닛'&&value==='ap=×0;dp=×0'&&d==='n_turns:1'){
    const make=(c,me,H)=>{const T=fieldU(c.S.players[1-me.owner]).filter(u=>(cdOf(c,u).eq||[]).includes('야수'));for(const u of T)symDo(H,u,'set_symbol','ap=★0;dp=★0',d,c.src);return T.length;};
    return {phase:'post',atoms:[],tfs:[],gate:false,needFoe:true,target:'own_player',make};
  }

  if(trigger==='on_kill'&&target==='next_enemy_field_unit'&&op==='modify_stats'&&cond==='적 1 파괴'&&value==='DP 감소=남은 데미지(음수 가능)'&&d==='n_turns:1'){
    const make=(c,me,H)=>{const n=c.fx.overkill||0,u=nextFoe(c);if(!n||!u||u.acted||stunned(u))return 0;mod(H,u,'dp',-n,false,{until:'turn'});return 1;};
    return {phase:'post',atoms:[],tfs:[],gate:false,needFoe:true,target:'own_player',make};
  }

  if(trigger==='on_attack'&&target==='enemy_field_unit_1'&&op==='modify_stats'&&d==='n_turns:1'&&cond==='아군 필드 머시너리 소속 유닛 수'&&value==='dp=-(머시너리 소속 아군 수);hp=-(머시너리 소속 아군 수)'){
    const make=(c,me,H)=>{const n=fieldU(c.S.players[me.owner]).filter(u=>cdOf(c,u).aff==='머시너리').length,t=fieldU(c.S.players[1-me.owner]).find(u=>!u.acted&&!stunned(u));if(!t)return 0;for(const k of ['dp','hp'])mod(H,t,k,-n,false,{until:'turn'});if(H.stat(t,'hp')<=0&&!hpProtected(t))H.destroy(c.S.players[t.owner],t,'skill');return 1;};
    return {phase:'pre',atoms:[],tfs:[],gate:true,needFoe:false,target:'own_player',make};
  }

  if(trigger==='on_defend'&&target==='self'&&op==='modify_stats'&&d==='this_attack'&&cond==='방어시'&&value==='hp=+(아군·적군 백필드 맨 뒤 지형 이름 수 차이);filter=최소1'){
    return {phase:'pre',atoms:[],tfs:[],gate:false,needFoe:false,target:'self',run:(c,u,H)=>{const L=c.S.players.map(p=>p.back.at(-1));if(L.some(x=>!x))return;const N=L.map(x=>[...c.S.cards[x.id].n.replace(/\s+/g,'')].length);mod(H,u,'hp',Math.max(1,Math.abs(N[0]-N[1])),false,{until:'fight'});}};
  }

  if(trigger==='on_attack'&&target==='self'&&op==='modify_stats'&&d==='this_attack'&&cond==='AP ≥ 1'&&value==='ap=+(아군 숲 속성 유닛 수);hp=+(아군 숲 속성 유닛 수)')value='ap=+(자신 제외 아군 숲 속성 유닛 수);hp=+(자신 제외 아군 숲 속성 유닛 수)';

  if(trigger==='on_attack'&&op==='modify_stats'&&d==='n_turns:1'&&cond.replace(/\s+/g,'')==='AP1이상'&&((target==='all_enemies'&&value==='AP/DP=-공격 대상 DP')||(target==='all_allies'&&value==='hp=적군 DP만큼 증가'))){
    const enemy=target==='all_enemies',make=(c,me,H)=>{const n=Math.max(0,H.stat(c.foe,'dp')),T=fieldU(c.S.players[enemy?1-me.owner:me.owner]);for(const u of T)for(const k of enemy?['ap','dp']:['hp'])mod(H,u,k,enemy?-n:n,false,{until:'turn'});return T.length;};
    return {phase:'pre',atoms:[],tfs:[],gate:true,needFoe:true,target:'own_player',make};
  }

  if(trigger==='on_kill'&&target==='next_ally_field_unit'&&op==='apply_status'&&cond==='적 1 파괴; 대상이 행동 가능'&&value==='status=하급분노'&&d==='n_turns:3')cond='적 1 파괴; 다음 아군 유닛 행동 가능';
  if(trigger==='on_attack'&&target==='next_enemy_field_unit'&&op==='modify_stats'&&cond==='AP ≥ 1; 대상 유닛의 킬 수=N'&&value==='ap=-N;dp=-N;hp=-N'&&d==='n_turns:1'){cond='AP ≥ 1; 공격받은 적 유닛의 킬 수 기준';value='ap=-(공격받은 적 유닛 킬 수);dp=-(공격받은 적 유닛 킬 수);hp=-(공격받은 적 유닛 킬 수)';}

  if(trigger==='on_defend'&&target==='self'&&op==='set_stats'&&cond==='적군 유닛 이름수'&&value==='dp=적군 유닛 이름수'&&d==='this_attack'){cond='';value='dp=공격한 적 유닛의 이름 글자 수';}
  if(trigger==='on_attack'&&target==='self'&&op==='set_stats'&&d==='this_attack'){
    if(value==='dp=현재 AP;ap=0')value='dp=기존 AP;ap=0';
    if(value==='dp=자신을 제외한 아군 필드 유닛 수')value='dp=자신제외아군필드유닛수';
  }

  if(trigger==='on_defend'&&target==='self'&&op==='set_stats'&&d==='this_attack'&&!cond&&value==='dp=공격한 적 유닛의 이름 글자 수'){
    return {phase:'pre',atoms:[],tfs:[],gate:false,needFoe:true,target:'self',run:(c,u,H)=>mod(H,u,'dp',[...cdOf(c,c.foe).n.replace(/\s+/g,'')].length,true,{until:'fight'})};
  }
  if(trigger==='on_defend'&&target==='self'&&op==='set_stats'&&d==='this_attack'&&cond==='방어시; 상대 레벨<자신 레벨'&&value==='ap=각 기존 수치÷2 올림;dp=각 기존 수치÷2 올림'){
    return {phase:'pre',atoms:[{f:c=>c.foe.lv<c.me.lv}],tfs:[],gate:false,needFoe:true,target:'self',run:(c,u,H)=>{const a=Math.ceil(H.stat(u,'ap')/2),b=Math.ceil(H.stat(u,'dp')/2);mod(H,u,'ap',a,true,{until:'fight'});mod(H,u,'dp',b,true,{until:'fight'});}};
  }

  if(trigger==='on_attack'&&target==='all_enemies'&&op==='modify_stats'&&d==='n_turns:1'&&/^AP(?:≥|>=)?1(?:이상)?$/.test(cond.replace(/\s+/g,''))&&['DP 감소량=모든 필드 빈공간 수','dp=-(전체 필드 빈공간 수);filter=다음 위치부터'].includes(value)){
    const make=(c,me,H)=>{if(!c.foe)return 0;const n=c.S.players.reduce((t,P)=>t+empties(P),0),T=fieldU(c.S.players[1-me.owner]).filter(u=>u.slot>(c.fx.foeSlot??c.foe.slot));for(const u of T)mod(H,u,'dp',-n,false,{until:'turn'});return T.length;};
    return {phase:'pre',atoms:[],tfs:[],gate:true,needFoe:true,target:'own_player',make};
  }

  if(trigger==='on_attack'&&target==='ally_hand_unit_one'&&op==='modify_stats'&&d==='hand_then_1turn'&&cond==='AP 1 이상 공격; 아군 핸드 유닛 존재'&&value==='ap=+1;dp=+1;hp=+1')cond='AP ≥ 1';
  if(trigger==='on_attack'&&target==='all_allies'&&op==='modify_stats'&&d==='n_turns:1'&&cond==='AP 1 이상'&&value==='핸드·필드 야수 능력 유닛 AP=+1;HP=+1'){
    const make=(c,me,H)=>{const P=c.S.players[me.owner],T=fieldU(P).filter(u=>(cdOf(c,u).eq||[]).includes('야수')),hs=handCards(P).filter(h=>c.S.cards[h.id].t==='U'&&(c.S.cards[h.id].eq||[]).includes('야수'));for(const u of T)for(const k of ['ap','hp'])mod(H,u,k,1,false,{until:'turn'});for(const h of hs)handApply(c.S,H,me.owner,'ally_hand_all',h,op,'ap=+1;hp=+1','hand_then_1turn');return T.length+hs.length;};
    return {phase:'pre',atoms:[],tfs:[],gate:true,needFoe:false,target:'own_player',make};
  }

  if(trigger==='on_defend'&&target==='all_enemies'&&op==='apply_status'&&cond==='상대 유닛이 자신을 공격'&&value==='status=데스'&&d==='n_turns:2'){target='opponent';cond='방어시';}

  if(trigger==='on_destroy'&&target==='next_enemy_field_unit'&&op==='set_stats'&&cond==='자신 파괴'&&value==='ap=0'&&d==='instant'){cond='자신 파괴시; 다음 유닛이 행동 가능';d='n_turns:1';}

  if(trigger==='on_kill'&&target==='next_enemy_field_unit'&&op==='modify_stats'&&d==='n_turns:1'&&/^(?:적1파괴시|적유닛파괴)$/.test(cond.replace(/\s+/g,''))&&['ap=-LP차이;dp=-LP차이;hp=-LP차이','ap=-|아군 LP-적군 LP|;dp=-|아군 LP-적군 LP|;hp=-|아군 LP-적군 LP|'].includes(value)){
    cond='적 1 파괴시; 다음 유닛이 행동 가능';value='ap=-LP차이;dp=-LP차이;hp=-LP차이';
  }
  if(trigger==='on_kill'&&target==='self'&&op==='modify_stats'&&value==='파괴한 적 HP만큼 HP 증가'&&d==='n_turns:1')value='hp=+(파괴한 적 HP)';
  if(trigger==='on_attack'&&target==='self'&&op==='add_bonus_damage'&&cond==='상대 레벨 수치가 자신 레벨 수치 이상'&&value==='damage=+1;filter=피해량 가산')cond='AP ≥ 1; '+cond;
  if(trigger==='on_kill'&&target==='next_enemy_field_unit'&&op==='apply_status'&&d==='n_turns:1'&&['status=행동불능','status=행동불능;count=1'].includes(value)&&/^(?:적군(?:유닛)?1파괴시|적유닛1파괴)$/.test(cond.replace(/\s+/g,''))){cond='적 1 파괴시; 다음 유닛이 행동 가능';value='status=행동불능';}
  if(trigger==='on_attack'&&target==='next_enemy_field_unit'&&op==='modify_stats'&&cond==='AP ≥ 1; 공격받은 적 유닛의 킬 수 기준'&&value==='ap=-(공격받은 적 유닛 킬 수);dp=-(공격받은 적 유닛 킬 수);hp=-(공격받은 적 유닛 킬 수)'&&d==='n_turns:1'){cond='AP ≥ 1; 다음 유닛이 행동 가능';}
  if(trigger==='on_attack'&&target==='opponent'&&op==='set_attack_power'&&value==='attack_power=0'&&d==='n_turns:1'&&/^(?:공격시)?상대에게데미지를주지못(?:한경우|함)$/.test(cond.replace(/\s+/g,''))){op='set_stats';value='ap=0';}
  if(trigger==='on_attack'&&target==='opponent'&&op==='copy_ability'&&value==='상대 AP를 사용해 공격'&&d==='this_attack'){op='set_attack_power';value='AP=상대AP';}
  if(trigger==='on_attack'&&cond==='AP ≥ 1; 상대=야수'&&target==='opponent'&&op==='set_stats'&&value==='hp=1'&&d==='n_turns:1')flags+='P';
  if(trigger==='on_attack'&&target==='ally_hand_card_one'&&op==='modify_level'&&d==='permanent'&&cond==='AP ≥ 1'&&value==='level=-1;from=무소울 우선;filter=최대 2레벨'){
    const make=(c,me,H)=>{
      const h=handCards(c.S.players[me.owner]).find(h=>['M','E'].includes(c.S.cards[h.id].t));
      if(!h||(h.lvOv??c.S.cards[h.id].lv)<=2)return 0;
      handApply(c.S,H,me.owner,target,h,op,'level=-1;filter=무소울부터, 최소 2레벨',d);return 1;
    };
    return {phase:'pre',atoms:[],tfs:[],gate:true,needFoe:false,target:'own_player',make};
  }
  if(trigger==='on_destroy'&&target==='enemy_hand_card_one'&&op==='modify_level'&&d==='permanent'&&cond==='자신 파괴; 적 핸드 마법/인첸트 1장'&&value==='level=+2;soul_type=유소울'){
    const make=(c,me,H)=>{
      const P=c.S.players[1-me.owner],h=handCards(P).find(x=>['M','E'].includes(c.S.cards[x.id].t)&&['불','물','숲','금속','대지','빛','암흑'].includes(c.S.cards[x.id].at));
      if(!h)return 0;
      handApply(c.S,H,me.owner,target,h,op,value,d);return 1;
    };
    return {phase:'post',atoms:[],tfs:[],gate:false,needFoe:true,target:'own_player',make};
  }
  if(trigger==='on_attack'&&target==='all_allies'&&op==='modify_stats'&&d==='n_turns:1'&&/^(?:AP1이상공격;자신제외같은소속아군핸드·필드유닛|AP≥1;자신과같은소속;자신제외;아군핸드\/필드유닛)$/.test(cond.replace(/\s+/g,''))&&value==='ap=+1;hp=+1'){
    const make=(c,me,H)=>{
      const P=c.S.players[me.owner],aff=cdOf(c,me).aff;if(!aff||aff==='없음')return 0;
      const T=fieldU(P).filter(u=>u!==me&&cdOf(c,u).aff===aff);
      for(const u of T)for(const k of ['ap','hp'])mod(H,u,k,1,false,{until:'turn'});
      const hands=handCards(P).filter(h=>c.S.cards[h.id].t==='U'&&cdOf(c,h).aff===aff);
      for(const h of hands)handApply(c.S,H,me.owner,'ally_hand_all',h,op,value,'hand_then_1turn');
      return T.length+hands.length;
    };
    return {phase:'pre',atoms:[],tfs:[],gate:true,needFoe:false,target:'own_player',make};
  }
  if(trigger==='on_destroy'&&op==='modify_coin'&&d==='n_turns:1'&&
     ((target==='all_allies'&&cond==='자신 파괴'&&value==='coin_rate=+50%')||
      (target==='all_enemies'&&!cond&&value==='coin_rate=-50%;condition=행동가능 유닛'))){
    const enemy=target==='all_enemies',n=enemy?-0.5:0.5;
    return {phase:'post',atoms:[],tfs:enemy?[{tf:(c,u)=>!u.acted}]:[],gate:false,needFoe:true,target,
      run:(c,u)=>u.mods.push({s:'rate',d:n,until:'turn',src:c.src})};
  }
  if(trigger==='on_destroy'&&cond==='아군 핸드 빈공간 존재'&&target==='ally_empty_slot'&&op==='create_card'&&d==='instant'){
    const m=value.match(/^random_one=([^;]+);to=아군 핸드 빈공간$/),names=m?.[1].split(','),ids=names?.map(n=>cardArg(n,'M'));
    if(ids?.length===5&&ids.every(Boolean)&&new Set(ids).size===5){
      const make=(c,me,H)=>{const S=c.S,P=S.players[me.owner],cd=S.cards[me.card.id];
        if(c.src!==me.card.id||!cd.sk?.includes('매직스크롤')||handFull(P))return 0;
        const id=ids[Math.floor(S.rng.next()*ids.length)];
        handAdd(P,{id,k:S.uid++,made:true});H.ev({e:'toHand',p:me.owner,id});return 1;
      };
      return {phase:'post',atoms:[],tfs:[],gate:false,needFoe:true,target:'own_player',make};
    }
  }

  if(trigger==='on_destroy'&&cond==='자신 파괴'&&op==='modify_stats'&&d==='n_turns:1'&&
     ((target==='next_enemy_field_unit'&&value==='ap=-1;dp=-1;hp=-1')||(target==='next_ally_field_unit'&&value==='ap=+1;dp=+1;hp=+1'))){
    const sign=target==='next_enemy_field_unit'?-1:1;
    const make=(c,me,H)=>{
      if(!c.foe)return 0;
      const t=resolveTargets(c.S,me.owner,target,{self:me,foe:c.foe,foeSlot:c.fx.foeSlot,ready:READY_NEXT.has(c.eid+(target==='next_enemy_field_unit'?'e':'a'))})[0];
      if(!t)return 0;
      for(const k of STATS)mod(H,t,k,sign,false,{until:'turn'});
      if(H.stat(t,'hp')<=0&&!hpProtected(t))H.destroy(c.S.players[t.owner],t,'skill');
      return 1;
    };
    return {phase:'post',atoms:[],tfs:[],gate:false,needFoe:true,target:'own_player',make};
  }

  if(trigger==='on_destroy'&&cond==='자신파괴시'&&target==='ally_hand_all'&&op==='modify_level'&&d==='instant'){
    const m=value.match(/^level=-1;filter=아군 핸드 ([^;]+), 무소울부터 감소$/);
    const names=m?.[1].split('·');
    if(names?.length===7&&new Set(names).size===7&&names.every(n=>cardArg(n,'M'))){
      const make=(c,me,H)=>{const T=handCards(c.S.players[me.owner]).filter(h=>c.S.cards[h.id]?.t==='M'&&names.includes(c.S.cards[h.id].n));
        for(const h of T)handApply(c.S,H,me.owner,'ally_hand_all',h,'modify_level','level=-1','instant');return T.length;};
      return {phase:'post',atoms:[],tfs:[],gate:false,needFoe:false,target:'own_player',make};
    }
  }

  if(trigger==='on_destroy'&&target==='last_enemy_field_unit'&&op==='move_card'&&d==='instant'&&(cond==='자신 파괴시; 상대 필드 풀필드가 아닐 때'&&value==='행동불능으로 변경 후 상대 필드 맨 뒤로 이동'||cond==='자신 파괴시'&&value==='행동불능으로 변경 후 맨 뒤 이동')){
    const make=(c,me,H)=>{
      const u=c.foe,P=c.S.players[1-me.owner],F=P.field;
      if(!u||u.owner!==P.i||F[u.slot]!==u||F.every(Boolean))return 0;
      const from=u.slot,last=F.findLastIndex(Boolean);
      u.acted=true;
      if(from===last)return 1;
      F[from]=null;let at=F.findLastIndex(Boolean)+1;
      if(at>=F.length){const hole=F.findLastIndex(x=>!x);for(let i=hole;i<F.length-1;i++){F[i]=F[i+1];if(F[i])F[i].slot=i;}at=F.length-1;}
      F[at]=u;u.slot=at;synergy(c.S,null);H.ev({e:'fieldMove',p:P.i,from,to:at});return 1;
    };
    return {phase:'post',atoms:[],tfs:[],gate:false,needFoe:true,target:'own_player',make};
  }

  if(trigger==='on_attack'&&target==='all_allies'&&op==='reset_stats'&&d==='instant'&&
    ((cond==='AP ≥ 1'&&['','다른 아군 전체 능력치 원래대로'].includes(value))||
    (cond==='AP ≥ 1; 자신 제외'&&value==='stats=original')||(cond==='AP1 이상; 자신 제외'&&!value))){
    cond='AP ≥ 1';value='자신 제외 아군 전체 능력치 원상복구';
  }
  if(trigger==='on_attack'&&cond==='AP ≥ 1; 상대에게 준 HP 데미지'&&target==='self'&&op==='modify_stats'&&value==='hp=+(준 HP 데미지의 50%, 올림)'&&d==='this_attack'){
    cond='AP ≥ 1';value='hp=+(상대에게 준 HP 데미지의 50%, 올림)';
  }
  if(trigger==='on_kill'&&!cond&&target==='all_allies'&&op==='convert_soul'&&value==='각 유닛 무소울 1을 자신 속성 유소울로; NCS는 유지비 먼저 변경'&&d==='permanent'){
    const make=(c,me,H)=>fieldU(c.S.players[me.owner]).reduce((n,u)=>n+convertFieldSoul(c.S,H,u,true),0);
    return {phase:'post',atoms:[],tfs:[],gate:false,needFoe:false,target:'own_player',make};
  }
  // 수량의 범위가 조건·값으로 분리된 경우 기존 수량형 피해감소로 정규화.
  if(op==='reduce_damage_taken'&&target==='self'){
    const a=cond.replace(/\s+/g,'').match(/^자신제외동일(소속|종족)아군필드유닛수$/);
    const b=value.replace(/\s+/g,'').match(/^\(동일(소속|종족)(?:필드)?유닛수\)$/);
    if(a&&b&&a[1]===b[1]){cond='';value=`(동일 ${a[1]} 아군 유닛 수만큼)`;}
  }
  { const em = value.match(/^(.*?);condition=([^;]+);exclude=self$/);   // 3-24: 값 끝에 붙은 "condition=자신과 같은 종족;exclude=self" = 대상 고르기 조건(힘노틱크리처)
    if (em && target === 'all_allies') { value = em[1]; cond = (cond ? cond + ';' : '') + em[2] + ';자신제외'; } }
  if(trigger==='on_kill'&&target==='self'&&op==='transform_card'&&d==='instant'){
    const a=cond.replace(/\s+/g,'').match(/^동일한이름의([SABC])랭크유닛존재$/);
    const b=value.replace(/\s+/g,'').match(/^동일이름([SABC])랭크유닛$/);
    if(a&&b&&a[1]===b[1]){
      const make=(c,me,H)=>{
        const cd=c.S.cards[me.card.id];
        if(!cd||cd.rk===a[1]||c.S.players[me.owner].field[me.slot]!==me)return 0;
        const id=Object.keys(c.S.cards).find(k=>{const t=c.S.cards[k];return t.t==='U'&&t.n===cd.n&&t.rk===a[1];});
        if(!id)return 0;
        H.transform(me,id);return 1;
      };
      return {phase:'post',atoms:[],tfs:[],gate:false,needFoe:false,target:'own_player',make};
    }
  }
  if(trigger==='on_defend'&&target==='self'&&op==='reduce_damage_taken'&&d==='this_attack'&&
      cond==='공격 유닛 소속이 있으면 피해 1 감소; 크룩스교국 소속이면 피해 2 감소'&&value==='소속 존재=1; 크룩스교국=2'){
    return {phase:'pre',atoms:[],tfs:[],gate:false,needFoe:true,target:'self',run:c=>{
      const a=cdOf(c,c.foe).aff;c.fx.reduce+=a&&a!=='없음'?(inGroup(cdOf(c,c.foe),'크룩스교국','소속')?2:1):0;
    }};
  }
  if(trigger==='on_attack'&&target==='self'&&op==='set_attack_power'&&value==='AP+DP+HP 합계'&&d==='this_attack'&&!cond)
    return {phase:'pre',atoms:[],tfs:[],gate:false,needFoe:false,target:'self',run:(c,u,H)=>{c.fx.power=STATS.reduce((n,k)=>n+H.stat(u,k),0);}};
  const bothExplode=target==='all_allies'&&cond.replace(/\s+/g,'')==='대상레벨<=자신레벨'&&value==='skill=자폭공격;filter=양측 필드 대상';
  const splitExplode=['all_allies','all_enemies'].includes(target)&&cond.replace(/\s+/g,'')==='유닛레벨≤자신레벨'&&value==='skill=자폭공격';
  if(trigger==='on_destroy'&&op==='grant_skill'&&(bothExplode||splitExplode)&&d==='n_turns:1'&&GROUPS?.fx){
    const available=Object.keys(GROUPS.src).some(id=>GROUPS.src[id].sk==='자폭공격'&&(GROUPS.fx[id]||[]).some(r=>r[0]==='on_attack'&&r[3]==='destroy'&&r[4]==='자신;mode=소멸'));
    if(available){
      const make=(c,me,H)=>{
        const sides=bothExplode?c.S.players:[c.S.players[target==='all_allies'?me.owner:1-me.owner]];
        const ts=sides.flatMap(fieldU).filter(x=>x!==me&&x.lv<=me.lv);
        for(const u of ts)grantSkill(c.S,H,u,'자폭공격',d,null);
        return ts.length;
      };
      return {phase:'post',atoms:[],tfs:[],gate:false,needFoe:false,target:'own_player',make};
    }
  }

  const grave=graveCreatePlan(row);
  if(grave&&['kills','foeLevel'].includes(grave.kind)){
    const make=(c,me,H)=>{const n=grave.kind==='kills'?5*(me.kills||0):c.foe?.lv||0;
      return Number.isSafeInteger(n)&&n>0?addGraveCopies(c.S,H,c.S.players[me.owner],Array(n).fill(grave.id)):0;};
    return {phase:'post',atoms:[],tfs:[],gate:false,needFoe:grave.kind==='foeLevel',target:'own_player',make};
  }
  // 필드 생성: 원문에서 지정된 카드·순서·시점이 확정된 경우만.
  if(op==='create_card'&&d==='instant'){
    const post=make=>({phase:'post',atoms:[],tfs:[],gate:false,needFoe:false,target:'own_player',make});
    const rankId=(name,rank)=>Object.keys(GROUPS?.src||{}).find(id=>GROUPS.src[id].t==='U'&&GROUPS.src[id].n===name&&GROUPS.src[id].rk===rank);
    const next=(P,me)=>P.field.findIndex((x,i)=>i>me.slot&&!x);
    const last=P=>{const i=P.field.findLastIndex(Boolean)+1;return i<P.field.length?i:-1;};
    const magic=(c,H,P,id,slot,acted)=>{P.field[slot]={kind:'M',card:{id,k:c.S.uid++,made:true},owner:P.i,slot,lv:c.S.cards[id].lv||0,acted,placedTurn:c.S.turn};H.ev({e:'magicMade',p:P.i,id,slot});};
    if(trigger==='on_kill'&&target==='last_ally_field_unit'&&cond==='적 1 파괴시'&&value==='card=헬크로스;count=1;status=행동불능'&&cardArg('헬크로스','M')){
      return post((c,me,H)=>{const P=c.S.players[me.owner],i=last(P);if(i<0)return 0;magic(c,H,P,cardArg('헬크로스','M'),i,true);return 1;});
    }
    if(trigger==='on_attack'&&target==='next_ally_field_unit'&&cond==='AP1이상'&&value==='마법눈덩이 수=남은 소울×2, 다음 위치'&&cardArg('마법눈덩이','M')){
      return {...post((c,me,H)=>{const P=c.S.players[me.owner],n=Math.max(0,2*P.soul.t);let made=0;for(let i=me.slot+1;i<P.field.length&&made<n;i++)if(!P.field[i]){magic(c,H,P,cardArg('마법눈덩이','M'),i,false);made++;}return made;}),gate:true};
    }
    if(trigger==='on_destroy'&&target==='last_ally_field_unit'&&cond==='자신 파괴시'&&value==='cards=펭귄솔져>펭귄대장>시프펭귄>펭귄아처 순;count=자신 킬 수'){
      const ids=['펭귄솔져','펭귄대장','시프펭귄','펭귄아처'].map(n=>cardArg(n,'U'));
      if(ids.every(Boolean))return post((c,me,H)=>{const P=c.S.players[me.owner];let n=0;for(const id of ids.slice(0,Math.max(0,me.kills||0))){const i=last(P);if(i<0)break;H.summon(P,id,i,{});n++;}return n;});
    }
    if(trigger==='on_destroy'&&target==='next_ally_field_unit'&&cond==='자신 파괴시'){
      if(value==='card=적군 핸드 1번 카드 속성별: 암·불·물·대지=악령퇴치자B; 숲·금속·빛·무=빛의무녀'&&rankId('악령퇴치자','B')&&cardArg('빛의무녀','U'))
        return post((c,me,H)=>{const P=c.S.players[me.owner],h=c.S.players[1-me.owner].hand[0],at=h&&c.S.cards[h.id]?.at,i=next(P,me);if(i<0||!h)return 0;const id=['암흑','불','물','대지'].includes(at)?rankId('악령퇴치자','B'):['숲','금속','빛','무','무속성'].includes(at)?cardArg('빛의무녀','U'):null;if(!id)return 0;H.summon(P,id,i,{});return 1;});
      if(value==='캣송 효과: 아군 백필드에 동물의휴식처가 존재하면 조건에 따른 유닛 소환/필드변경'){
        const ids=[cardArg('캣히어로','U'),cardArg('와일드캣','U'),cardArg('아리에츠','U'),rankId('아리에츠','A')];
        if(ids.every(Boolean))return post((c,me,H)=>{const P=c.S.players[me.owner],n=P.back.filter(h=>c.S.cards[h.id]?.n==='동물의휴식처').length,i=next(P,me);if(i<0||!n)return 0;H.summon(P,ids[Math.min(n,4)-1],i,{});return 1;});
      }
      if(value==='타임리커버 효과: 아군 소각장에 아이템이 존재하면 조건에 따른 유닛 소환/필드변경'&&cardArg('클락아울','U')&&cardArg('수리도구','I'))
        return post((c,me,H)=>{const P=c.S.players[me.owner],i=next(P,me);if(i<0||!P.grave.some(h=>c.S.cards[h.id]?.t==='I'))return 0;const u=H.summon(P,cardArg('클락아울','U'),i,{});if(u&&P.field[i]===u)H.equip(u,cardArg('수리도구','I'));return 1;});
    }
  }


  if(trigger==='on_destroy'&&target==='next_ally_field_unit'&&op==='transform_card'&&d==='instant'&&GROUPS&&cond==='아군 필드 다음 위치 유닛 존재'){
    const m=value.match(/^card=([^;]+);card_type=에피소드 카드$/),name=m?.[1];
    // 랭크 미지정 에피소드 카드는 무랭크 판본으로 한정한다.
    const ids=name?Object.keys(GROUPS.src).filter(id=>episodeOneToFifteen(id)&&GROUPS.src[id].t==='U'&&GROUPS.src[id].n===name&&!GROUPS.src[id].rk):[];
    if(ids.length===1){
      const make=(c,me,H)=>{const S=c.S,cd=S.cards[me.card.id];
        // 고유특능: 다른 카드에 복사된 도플갱어는 발동하지 않는다.
        if(c.src!==me.card.id||cd.n!==name||!cd.sk?.split('/').includes('도플갱어'))return 0;
        const v=fieldU(S.players[me.owner]).find(x=>x.slot>me.slot);if(!v)return 0;H.transform(v,ids[0]);return 1;};
      return {phase:'post',atoms:[],tfs:[],gate:false,needFoe:false,target:'own_player',make};
    }
  }

  if(trigger==='on_destroy'&&cond==='자신 파괴'&&op==='apply_status'&&d==='variable_turns'){
    const m=value.match(/^status=(하급행운|하급강화|하급저주);turns=아군 (?:전투턴 )?남은 무소울 수$/);
    if(m&&((target==='all_allies'&&m[1]!=='하급저주')||(target==='all_enemies'&&m[1]==='하급저주'))){
      const make=(c,me,H)=>{const S=c.S,P=S.players[me.owner],turns=P.soul.t;
        if(!Number.isSafeInteger(turns)||turns<=0)return 0;
        const T=fieldU(S.players[target==='all_allies'?me.owner:1-me.owner]).filter(u=>u!==me);
        for(const u of T)giveStatus(S,H,u,m[1],turns,c.src,c.eid);return T.length;};
      return {phase:'post',atoms:[],tfs:[],gate:false,needFoe:false,target:'own_player',make};
    }
  }
  if(op==='equip_card'&&d==='instant'){
    const cc=cond.replace(/\s+/g,''),at=trigger==='on_attack'&&cc==='AP≥1',kill=trigger==='on_kill'&&['적1파괴시','적유닛1파괴'].includes(cc);
    const ready=(c,u)=>u&&c.S.players[u.owner].field[u.slot]===u;
    const equip=(c,H,u,id)=>{if(!id||!ready(c,u))return 0;H.equip(u,id);return 1;};
    const rule=(make,gate=false,phase='post',needFoe=false)=>({phase,atoms:[],tfs:[],gate,needFoe,target:'own_player',make});
    if(kill&&target==='self'){
      const id=cardArg(value,'I');
      if(id&&/^(?:card=)?[^;]+$/.test(value))return rule((c,me,H)=>equip(c,H,me,id));
      if(value==='레벨별 고대시리즈 아이템'){
        const ids=['고대의반지','고대의벨트','고대의신발','고대의검','고대의갑옷','고대의투구'].map(n=>cardArg(n,'I'));
        if(ids.every(Boolean))return rule((c,me,H)=>equip(c,H,me,ids[Math.min(6,c.foe?.lv||0)-1]),false,'post',true);
      }
    }
    if(at&&target==='self'&&value==='copy=enemy_hand_item_one')return rule((c,me,H)=>equip(c,H,me,handCards(c.S.players[1-me.owner]).find(h=>c.S.cards[h.id]?.t==='I')?.id),true,'pre');
    if(at){
      const m=target==='self'?value.match(/^item=([^;]+);selection=random$/):target==='opponent'?value.match(/^random_one=([^;]+)$/):null;
      const ids=m&&m[1].split(/[|,]/).map(n=>cardArg(n,'I'));
      if(ids?.length&&ids.every(Boolean))return rule((c,me,H)=>{const u=target==='self'?me:c.foe;if(!ready(c,u))return 0;return equip(c,H,u,ids[Math.floor(c.S.rng.next()*ids.length)]);},true,target==='self'?'pre':'post',target==='opponent');
    }
  }
  if(trigger==='on_kill'&&d==='instant'){
    const cc=cond.replace(/\s+/g,'');
    const item=value.match(/^([^();]+)\(아이템\)$/);
    if(target==='self'&&op==='equip_card'&&cc==='적1파괴'&&item&&cardArg(item[1],'I')){
      const id=cardArg(item[1],'I');
      return {phase:'post',atoms:[],tfs:[],gate:false,needFoe:false,target:'self',run:(c,u,H)=>H.equip(u,id)};
    }
    if(target==='enemy_field_unit_1'&&op==='equip_card'&&cc==='적1파괴;대상아이템미착용'&&cardArg(value,'I')){
      const id=cardArg(value,'I'),make=(c,me,H)=>{
        const u=fieldU(c.S.players[1-me.owner]).find(x=>!x.item&&!x.acted&&!stunned(x));if(!u)return 0;
        H.equip(u,id);return 1;
      };
      return {phase:'post',atoms:[],tfs:[],gate:false,needFoe:false,target:'own_player',make};
    }
    if(target==='last_ally_field_unit'&&op==='create_card'&&cc==='적1파괴'&&/^[^;]+; 행동불능$/.test(value)){
      const id=cardArg(value.split(';')[0],'M');
      if(id){
        const make=(c,me,H)=>{
          const P=c.S.players[me.owner],F=P.field,slot=F.findLastIndex(Boolean)+1;
          if(slot>=F.length)return 0;
          F[slot]={kind:'M',card:{id,k:c.S.uid++,made:true},owner:me.owner,slot,lv:c.S.cards[id].lv||0,acted:true,placedTurn:c.S.turn};
          H.ev({e:'magicMade',p:P.i,id,slot});return 1;
        };
        return {phase:'post',atoms:[],tfs:[],gate:false,needFoe:false,target:'own_player',make};
      }
    }
  }
  if(trigger==='on_destroy'&&target==='slot_enchant'&&op==='destroy'&&d==='instant'&&!cond&&/^적필드슬롯(?:의)?인첸트1(?:파괴)?$/.test(value.replace(/\s+/g,''))){
    const make=(c,me,H)=>{
      const P=c.S.players[1-me.owner],slot=c.fx.foeSlot??c.foe?.slot;
      if(c.foe?.owner!==P.i||!Number.isInteger(slot))return 0;
      const e=P.ench?.[slot]?.pop();if(!e)return 0;
      c.S.players[e.owner].grave.push(e.card);
      H.ev({e:'disenchant',field:P.i,slot,owner:e.owner,id:e.card.id});return 1;
    };
    return {phase:'post',atoms:[],tfs:[],gate:false,needFoe:true,target:'own_player',make};
  }
  if(trigger==='on_destroy'&&target==='ally_field_unit_1'&&op==='modify_stats'){
    const m=cond.replace(/\s+/g,'').match(/^AP또는HP가(\d+)이하인수치가있는아군필드유닛$/),v=value.match(/^ap=×([1-9]\d*);hp=×([1-9]\d*)$/),dur=combatDur(d);
    if(m&&v&&dur&&[+m[1],+v[1],+v[2]].every(Number.isSafeInteger)){
      const make=(c,me,H)=>{
        const u=fieldU(c.S.players[me.owner]).find(x=>H.stat(x,'ap')<=+m[1]||H.stat(x,'hp')<=+m[1]);
        if(!u)return 0;
        const a=H.stat(u,'ap'),h=H.stat(u,'hp'),av=a*(+v[1]-1),hv=h*(+v[2]-1);
        if(!Number.isSafeInteger(av)||!Number.isSafeInteger(hv))return 0;
        mod(H,u,'ap',av,false,dur);mod(H,u,'hp',hv,false,dur);return 1;
      };
      return {phase:'post',atoms:[],tfs:[],gate:false,needFoe:false,target:'own_player',make};
    }
  }
  if(trigger==='on_destroy'&&target==='next_ally_field_unit'&&op==='equip_card'&&d==='instant'&&cond.replace(/\s+/g,'')==='아군필드다음유닛이아이템미장착'){
    const m=value.match(/^([^();]+?)\s+\(AP[+\-]?\d+\/DP[+\-]?\d+\/HP[+\-]?\d+\)$/),id=m&&cardArg('item='+m[1].trim(),'I');
    if(id){
      const make=(c,me,H)=>{
        const u=fieldU(c.S.players[me.owner]).find(x=>x.slot>me.slot);
        if(!u||u.item)return 0;
        H.equip(u,id);return 1;
      };
      return {phase:'post',atoms:[],tfs:[],gate:false,needFoe:false,target:'own_player',make};
    }
  }
  if(trigger==='on_attack'&&target==='all_allies'&&op==='modify_stats'&&d==='n_turns:1'&&cond==='AP≥1; 자신과 같은 종족; 자신 제외; 아군 핸드/필드 유닛'&&value==='ap=+1;hp=+1'){
    const make=(c,me,H)=>{
      const P=c.S.players[me.owner],race=cdOf(c,me).race;let n=0;
      for(const u of fieldU(P))if(u!==me&&cdOf(c,u).race===race){apply(c.S,H,u,op,value,d,{});n++;}
      for(const h of handCards(P)){const cd=cdOf(c,h);if(cd.t==='U'&&cd.race===race){handApply(c.S,H,me.owner,'ally_hand_all',h,op,value,'hand_then_1turn');n++;}}
      return n;
    };
    return {phase:'pre',atoms:[],tfs:[],gate:true,needFoe:false,target:'own_player',make};
  }
  if(trigger==='on_destroy'&&target==='ally_hand_card_one'&&op==='modify_level'&&d==='instant'&&cond==='에피소드 1~15; 카드 레벨 최소 1'&&value==='level=-2;filter=유지비부터 감소'){
    const make=(c,me,H)=>{
      const P=c.S.players[me.owner],h=handCards(P).find(h=>episodeOneToFifteen(h.id)&&Number.isInteger(h.lvOv??c.S.cards[h.id]?.lv));
      if(!h)return 0;
      const cd=c.S.cards[h.id],lv=h.lvOv??cd.lv,base=h.costOv||cd.cost||{a:{},t:lv};
      const cost={a:{...base.a},t:base.t+(h.costAdd||0)},delta=Math.min(2,Math.max(0,lv-1),Math.max(0,cost.t));
      if(!delta)return 0;
      const neutral=Math.max(0,cost.t-Object.values(cost.a).reduce((a,b)=>a+b,0)),fromNeutral=Math.min(delta,neutral);
      const fromUp=Math.min(fromNeutral,Math.max(0,(cd.up||0)-(h.episodeUp||0)));
      for(let n=delta-fromNeutral;n>0;n--){const k=Object.keys(cost.a).find(k=>cost.a[k]>0);if(!k)break;cost.a[k]--;}
      cost.t-=delta;
      if(!h.episodeBack)h.episodeBack={lv:h.lvOv,perm:h.lvPerm,cost:h.costOv,add:h.costAdd};
      h.lvOv=lv-delta;h.costOv=cost;h.episodeUp=(h.episodeUp||0)+fromUp;delete h.costAdd;delete h.lvPerm;
      H.ev({e:'handFx',p:P.i,id:h.id,op});return 1;
    };
    return {phase:'post',atoms:[],tfs:[],gate:false,needFoe:false,target:'own_player',make};
  }
  if(trigger==='on_destroy'&&target==='enemy_hand_all'&&op==='modify_upkeep'&&d==='instant'&&cond==='적 핸드 디스펠 타입 마법'&&value==='무소울=+2'){
    const make=(c,me,H)=>{
      const Q=c.S.players[1-me.owner];let n=0;
      for(const h of handCards(Q)){
        if(c.S.cards[h.id]?.t!=='M'||!dispelMagic.has(h.id))continue;
        h.costAdd=(h.costAdd||0)+2;H.ev({e:'handFx',p:Q.i,id:h.id,op});n++;
      }
      return n;
    };
    return {phase:'post',atoms:[],tfs:[],gate:false,needFoe:false,target:'own_player',make};
  }
  if(trigger==='on_destroy'&&target==='both_sides'&&op==='transform_card'&&d==='instant'&&cond==='아이템이 아닌 핸드카드; 파괴된 유닛 속성'&&value==='핸드 카드 1을 속성별 지정 아이템으로 교체'){
    const names={암흑:'속임수의반지',불:'트리플스피어',물:'지혜의투구',숲:'플로라의반지',금속:'유리가면',대지:'대지의건틀렛',빛:'영광의망토'};
    if(Object.values(names).every(n=>cardArg(n,'I'))){
      const make=(c,me,H)=>{
        const id=cardArg(names[cdOf(c,me).at]||'','I');if(!id)return 0;
        let n=0;
        for(const P of [c.S.players[me.owner],c.S.players[1-me.owner]]){
          const slot=P.hand.findIndex(h=>h&&c.S.cards[h.id]?.t!=='I');if(slot<0)continue;
          const h=P.hand[slot];P.hand[slot]={id,k:h.k,made:true};H.ev({e:'handFx',p:P.i,id,op});n++;
        }
        return n;
      };
      return {phase:'post',atoms:[],tfs:[],gate:false,needFoe:false,target:'own_player',make};
    }
  }
  if(trigger==='on_destroy'&&target==='next_ally_field_unit'&&op==='transform_card'&&d==='instant'&&!cond&&value==='속성/카드명별 지정 유닛으로 교체'){
    const names={'어둠의지배자':'에스메랄다','폭염장군':'룬블레이더','북해의병사':'미스트레이디','숲의전사':'페어리퀸','친위대장':'스니크솔져','협곡의주인':'코론','신성한조력자':'살리만'};
    if(Object.values(names).every(n=>cardArg(n,'U'))){
      const make=(c,me,H)=>{
        const cd=cdOf(c,me),id=cd.rk==='A'&&cardArg(names[cd.n]||'','U');
        const u=fieldU(c.S.players[me.owner]).find(x=>x.slot>me.slot&&!x.acted&&!stunned(x));   // 행동가능 다음 유닛(건너뜀)
        if(!id||!u)return 0;
        H.transform(u,id);return 1;
      };
      return {phase:'post',atoms:[],tfs:[],gate:false,needFoe:false,target:'own_player',make};
    }
  }
  if(trigger==='on_destroy'&&target==='all_enemies'&&op==='deal_damage'&&d==='instant'&&cond==='자신을 파괴한 유닛 제외; 듀얼 아닌 아군 핸드 대지 지형 수'&&value==='damage=듀얼이 아닌 아군 핸드 대지 지형 수;type=physical'){
    const make=(c,me,H)=>{
      const P=c.S.players[me.owner],Q=c.S.players[1-me.owner];
      const n=handCd(c,P).filter(x=>x.t==='L'&&x.at==='대지'&&Object.keys(x.prod?.a||{}).length<=1).length;
      const ts=fieldU(Q).filter(u=>u!==c.foe);
      for(const u of ts)apply(c.S,H,u,op,'physical_damage='+n,'instant',{});
      return ts.length;
    };
    return {phase:'post',atoms:[],tfs:[],gate:false,needFoe:false,target:'own_player',make};
  }
  if(trigger==='on_destroy'&&target==='enemy_hand_card_one'&&op==='move_card'&&d==='instant'&&cond==='자신과 이름 수 동일; 전투 유닛 제외'&&value==='적 필드 유닛 1을 적 핸드 빈 공간으로 이동'){
    const make=(c,me,H)=>{
      const Q=c.S.players[1-me.owner];if(handFull(Q))return 0;
      const size=u=>Array.from(cdOf(c,u).n.replace(/\s+/g,'')).length;
      const u=fieldU(Q).find(x=>x!==c.foe&&size(x)===size(me));if(!u)return 0;
      Q.field[u.slot]=null;if(u.item){Q.grave.push(u.item);H.ev({e:'itemGone',p:Q.i,id:u.item.id});}
      handAdd(Q,{id:u.card.id,k:c.S.uid++});synergy(c.S,null);H.ev({e:'bounce',p:Q.i,id:u.card.id});return 1;
    };
    return {phase:'post',atoms:[],tfs:[],gate:false,needFoe:false,target:'own_player',make};
  }
  if(trigger==='on_destroy'&&target==='ally_field_unit_1'&&op==='create_card'&&d==='instant'&&cond==='대상 상대 유닛 레벨 ≤ 자신 레벨'&&value==='상대 핸드 유닛 1 복사'){
    const make=(c,me,H)=>{
      const P=c.S.players[me.owner],Q=c.S.players[1-me.owner];
      const h=handCards(Q).find(h=>{const d=c.S.cards[h.id];return d?.t==='U'&&(h.lvOv??d.lv??0)<=me.lv;});
      const slot=P.field.findIndex((u,i)=>i>me.slot&&!u);
      if(!h||slot<0)return 0;H.summon(P,h.id,slot,{});return 1;
    };
    return {phase:'post',atoms:[],tfs:[],gate:false,needFoe:false,target:'own_player',make};
  }
  if(trigger==='on_destroy'&&target==='ally_discard_pile'&&op==='move_card'&&d==='instant'&&
      cond.replace(/\s+/g,'')==='최대2개;아군핸드빈공간있음'&&
      value.replace(/\s+/g,'')==='소각장맨위유닛최대2장을아군핸드빈공간'){
    const make=(c,me,H)=>{
      const P=c.S.players[me.owner];let n=0;
      for(let i=P.grave.length-1;i>=0&&n<2&&!handFull(P);i--){
        const x=P.grave[i];if(c.S.cards[x.id]?.t!=='U')continue;
        P.grave.splice(i,1);handAdd(P,x);H.ev({e:'toHand',p:P.i,id:x.id});n++;
      }
      return n;
    };
    return {phase:'post',atoms:[],tfs:[],gate:false,needFoe:false,target:'own_player',make};
  }
  if(trigger==='on_destroy'&&target==='next_ally_field_unit'&&op==='create_card'&&d==='instant'&&value==='적군 소각장 맨 위 유닛 1장'&&cond.replace(/\s+/g,'')==='자신파괴시'){
    const make=(c,me,H)=>{const g=c.S.players[1-me.owner].grave.at(-1),d=g&&c.S.cards[g.id];if(d?.t!=='U')return 0;
      const P=c.S.players[me.owner],slot=P.field.findIndex((x,i)=>i>me.slot&&!x);if(slot<0)return 0;H.summon(P,g.id,slot,{});return 1;};
    return {phase:'post',atoms:[],tfs:[],gate:false,needFoe:false,target:'own_player',make};
  }
  if(trigger==='on_destroy'&&target==='all_enemies'&&op==='transform_card'&&d==='instant'&&cond.replace(/\s+/g,'')==='적필드행동가능유닛'){
    const m=value.match(/^to=([^;]+);count=1$/),id=m&&cardArg('card='+m[1],'U');
    if(id){
      const make=(c,me,H)=>{const u=fieldU(c.S.players[1-me.owner]).find(u=>!u.acted&&!stunned(u));if(!u)return 0;H.transform(u,id);return 1;};
      return {phase:'post',atoms:[],tfs:[],gate:false,needFoe:false,target:'own_player',make};
    }
  }
  if(trigger==='on_destroy'&&target==='all_enemies'&&op==='remove_ability'&&d==='permanent'&&
      /^(적군|적)필드섀도우능력보유유닛1$/.test(cond.replace(/\s+/g,''))&&value==='ability=섀도우;count=1'){
    const make=(c,me,H)=>{
      for(const u of fieldU(c.S.players[1-me.owner])){
        if(u.noAbility)continue;
        // 12-19 사용자 확정(B): 그 유닛의 섀도우 능력을 전부 영구 제거(첫 한 개만이 아님)
        const ks=[];shadowsOf(c.S,u).forEach((sh,i)=>{if(sh.c&&!(u.shGone||[]).includes(i))ks.push(i);});
        if(!ks.length)continue;
        for(const k of ks){(u.shGone=u.shGone||[]).push(k);H.ev({e:'shadowGone',p:u.owner,slot:u.slot,k});}
        return 1;
      }
      return 0;
    };
    return {phase:'post',atoms:[],tfs:[],gate:false,needFoe:false,target:'own_player',make};
  }
  if(trigger==='on_destroy'&&target==='ally_hand_unit_one'&&op==='transform_card'&&d==='instant'&&!cond&&value==='파괴시킨 유닛으로 교체 (소울 유지)'){
    const make=(c,me,H)=>{
      const id=c.foe?.card.id,cd=id&&c.S.cards[id],h=handTargets(c.S,me.owner,target,op)[0];
      if(cd?.t!=='U'||!h)return 0;
      const old=c.S.cards[h.id],k=h.costOv||old.cost||{a:{},t:old.lv||0};
      const cost={a:{...k.a},t:k.t+(h.costAdd||0)},lv=h.lvOv??old.lv??cost.t;
      h.id=id;h.costOv=cost;h.lvOv=lv;h.lvPerm=true;
      delete h.hm;delete h.affOv;delete h.costAdd;
      H.ev({e:'handFx',p:me.owner,id,op});return 1;
    };
    return {phase:'post',atoms:[],tfs:[],gate:false,needFoe:true,target:'own_player',make};
  }
  if(trigger==='on_attack'&&target==='ally_hand_all'&&op==='convert_soul'&&d==='permanent'&&
      /^AP(?:≥|>=)1$/.test(cond.replace(/\s+/g,''))&&value==='from=무소울;to=자신의 속성 유소울;count=1'){
    const make=(c,me,H)=>{
      let n=0;
      for(const h of handCards(c.S.players[me.owner])){
        const cd=c.S.cards[h.id];
        if(cd.t!=='U'||!['불','물','숲','금속','대지','빛','암흑'].includes(cd.at))continue;
        const base=h.costOv||cd.cost;if(!base)continue;
        const a={...base.a},total=base.t+(h.costAdd||0),colored=Object.values(a).reduce((sum,v)=>sum+v,0);
        if(!Number.isSafeInteger(total)||total<=colored)continue;
        a[cd.at]=(a[cd.at]||0)+1;h.costOv={a,t:total};delete h.costAdd;
        H.ev({e:'handFx',p:me.owner,id:h.id,op});n++;
      }
      return n;
    };
    return {phase:'pre',atoms:[],tfs:[],gate:true,needFoe:false,target:'own_player',make};
  }
  if(trigger==='on_attack'&&target==='ally_hand_unit_one'&&op==='change_affiliation'&&d==='permanent'&&/^AP(?:≥|>=)1$|^AP1이상$/.test(cond.replace(/\s+/g,''))){
    const m=value.match(/^affiliation=([^;=]+)$/);
    if(m&&known(m[1],'소속')){
      const make=(c,me,H)=>{
        const h=handTargets(c.S,me.owner,target,op)[0];if(!h)return 0;
        h.affOv=ALIAS[m[1]]||m[1];H.ev({e:'handAffiliation',p:me.owner,id:h.id,aff:h.affOv});return 1;
      };
      return {phase:'pre',atoms:[],tfs:[],gate:true,needFoe:false,target:'own_player',make};
    }
  }
  if(target==='ally_hand_unit_one'&&op==='change_affiliation'&&d==='permanent'&&
      ((trigger==='on_destroy'&&/^자신파괴(?:시)?$/.test(cond.replace(/\s+/g,'')))||
      (trigger==='on_attack'&&/^AP(?:≥|>=)1$/.test(cond.replace(/\s+/g,''))))&&
      /^자신과(?:같은|동일한)소속$/.test(value.replace(/\s+/g,''))){
    const make=(c,me,H)=>{
      const aff=cdOf(c,me).aff,h=handTargets(c.S,me.owner,target,op)[0];
      if(!aff||aff==='없음'||!h)return 0;
      h.affOv=aff;H.ev({e:'handAffiliation',p:me.owner,id:h.id,aff});return 1;
    };
    return {phase:trigger==='on_attack'?'pre':'post',atoms:[],tfs:[],gate:trigger==='on_attack',needFoe:false,target:'own_player',make};
  }
  // 구조화된 이름 조건과 값의 이름이 일치할 때만 기존 소각장 객체를 덱으로 이동.
  if(trigger==='on_destroy'&&target==='ally_discard_pile'&&op==='move_card'&&d==='instant'){
    const m=value.match(/^card=([^;]+);to=덱 맨 위$/);
    if(m&&cond.replace(/\s+/g,'')==='아군소각장에'+m[1].replace(/\s+/g,'')+'존재'&&(!GROUPS||nameId(m[1]))){
      const make=(c,me,H)=>{const P=c.S.players[me.owner],i=P.grave.findIndex(x=>c.S.cards[x.id]?.n===m[1]);
        if(i<0)return 0;const x=P.grave.splice(i,1)[0];P.deck.unshift(x);H.ev({e:'toDeck',p:P.i,id:x.id});return 1;};
      return {phase:'post',atoms:[],tfs:[],gate:false,needFoe:false,target:'own_player',make};
    }
  }
  if(op==='destroy'&&target==='all_enemies'&&value==='조건 일치 적군 필드 유닛 전체'&&cond.replace(/\s+/g,'')==='적군필드유닛레벨=자신유지비')value='';
  if(target==='enemy_hand_card_one'&&(op==='destroy'||op==='discard_card')&&/^적핸드카드1$/.test(value.replace(/\s+/g,'')))value='count=1';
  // 3-33: '자신 파괴'는 on_destroy 발동시점을 되풀이한 설명이라 조건에서 뺌
  const parts = cond.replace(/\s+/g, '').split(/[;,]/).filter(x => !(trigger === 'on_destroy' && /^자신파괴(시)?$/.test(x)));
  const atoms = (parts.length ? parts : ['']).map(condAtom);
  if (atoms.some(a => !a)) return 'condition';
  if (atoms.some(a => a.tf) && !/^all_/.test(target) && !HANDT.test(target)) return 'condition';
  if (op === 'create_card' && poolIds(value) && (target === 'own_player' || target === 'next_ally_field_unit')) {   // 3-16: 후보 목록에서 무작위 생성(자신 파괴시 등)
    const make = (c, me, H) => {
      if (target === 'next_ally_field_unit') return createCard(c.S, H, me.owner, target, value, { self: me });
      const P = c.S.players[me.owner], ids = poolIds(value); if (handFull(P)) return 0;
      const id = ids[Math.floor(c.S.rng.next() * ids.length)]; handAdd(P, { id, k: c.S.uid++, made: true, by: c.eid, costOv: ncsCost(c.S, id) }); H.ev({ e: 'toHand', p: me.owner, id }); return 1;
    };
    return { phase: flags.includes('P') || atoms.some(a => a.post) ? 'post' : 'pre', atoms, tfs: [], gate: false, needFoe: atoms.some(a => a.foe), target: 'own_player', make };
  }
  if (op === 'create_card' && target === 'next_ally_field_unit' && !poolIds(value) && GROUPS && cardArg(value, 'U')) {   // 3-21: 자신 파괴시 "이름 1장" 유닛 생성(데스자르 → 데스애쉬): 자신 뒤쪽 첫 빈칸
    const make = (c, me, H) => createCard(c.S, H, me.owner, target, value, { self: me });
    return { phase: flags.includes('P') || atoms.some(a => a.post) ? 'post' : 'pre', atoms, tfs: [], gate: false, needFoe: atoms.some(a => a.foe), target: 'own_player', make };
  }
  if (op === 'create_card' && target === 'ally_empty_slot' && !poolIds(value) && GROUPS) {   // 3-18: 유닛이 아닌 카드는 필드에 못 놓음 → 핸드 빈칸에 생성(뷰티플라워 "핸드 빈공간에 꽃밭 1장 생성")
    const mm = value.trim().match(/^(\S+?)( 1장| 생성)$/), id = mm && nameId(mm[1]);
    if (id && GROUPS.src[id].t !== 'U') {
      const make = (c, me, H) => { const P = c.S.players[me.owner]; if (handFull(P)) return 0; handAdd(P, { id, k: c.S.uid++, made: true, by: c.eid }); H.ev({ e: 'toHand', p: me.owner, id }); return 1; };
      return { phase: flags.includes('P') || atoms.some(a => a.post) ? 'post' : 'pre', atoms, tfs: [], gate: false, needFoe: atoms.some(a => a.foe), target: 'own_player', make };
    }
  }
  if (HANDT.test(target)) {                                         // 핸드 대상(3-12)
    if (!handParse(op, value, d)) return 'value';
    const gate = STRIKER.has(trigger) && (/^enemy_/.test(target) || target === 'ally_hand_unit_one' && d === 'hand_then_1turn' && /^(ap|dp)=\+1$/.test(value)) && !atoms.some(a => a.noGate);   // 어택/디펜브레스
    return { phase: flags.includes('P') || atoms.some(a => a.post) ? 'post' : 'pre', atoms, tfs: atoms.filter(a => a.tf), gate, needFoe: atoms.some(a => a.foe), target, hand: true, run: (c, h, H) => handApply(c.S, H, c.me.owner, target, h, op, value, d) };
  }   // 대상 고르기 조건은 전체 대상(all_*)일 때만
  if (target !== 'own_player' && target !== 'ally_backfield_terrain' && !TARGETS.has(target) && !['opponent', 'next_enemy_field_unit', 'next_ally_field_unit'].includes(target)) return 'target';
  const dur = combatDur(d);
  if (!dur) return 'duration';
  if (target === 'ally_backfield_terrain' && !(op === 'destroy' && /^(아군 백필드 지형 1 파괴|지형 1개)$/.test(value))) return 'target';
  const …43789 tokens truncated…HAND_SIZE - handCount(c.me)) + Math.max(0, HAND_SIZE - handCount(c.foe))],
  [/^아군\+적군필드특수기술보유유닛수$/, c => [...fieldU(c.me), ...fieldU(c.foe)].filter(u => hasSkill(c, u)).length],   // 3-24: 워터스포어
  [/^(아군(필드)?(유닛)?수|아군수)$/, c => fieldU(c.me).length],
  [/^(적(군)?(필드)?(유닛)?수|적군수)$/, c => fieldU(c.foe).length],
  [/^(아군·적군|아군적군|양쪽)?필드빈(공간|칸)수$|^남은빈공간$/, c => empties(c.me) + empties(c.foe)],
  [/^아군·적군필드빈(공간|칸)수$/, c => empties(c.me) + empties(c.foe)],
  [/^적(군)?필드빈(공간|칸)수$/, c => empties(c.foe)], [/^아군필드빈(공간|칸)수$/, c => empties(c.me)],
  [/^전투필드\d+칸중양쪽모두빈공간수$/, c => empties(c.me) + empties(c.foe)],   // 폭풍우: 아군 빈 칸 + 적군 빈 칸(12-18 사용자: 2칸씩이면 4)
  [/^감소한AP\+DP합$/, (c, u) => (u && u.lastCut) || 0],
  [/^파괴(된|한)?(적(군)?(필드)?)?(유닛|마법)1?(의)?레벨$/, c => c.step.lv || 0],   // 3-18: 앞 단계에서 파괴한 유닛·마법의 레벨
  [/^(현재|대상(자신)?의?)?(AP|DP|HP)$/, (c, u, m) => u ? c.H.stat(u, m[3].toLowerCase()) : 0],
  [/^적(군)?필드유닛수$/, c => fieldU(c.foe).length], [/^아군필드유닛수$/, c => fieldU(c.me).length],   // 3-19
  [/^자신의유지비\+(\d+)$/, (c, u, m) => (u ? upOf(c, u) : 0) + +m[1]], [/^자신의유지비$/, (c, u) => (u ? upOf(c, u) : 0)],   // 대상 유닛의 유지비
  [/^아군(필드)?([^+\-*×(),;=<>]+?)능력유닛수$/, (c, u, m) => fieldU(c.me).filter(x => skNow(c.S, x).split('/').some(k => k.startsWith(m[2]))).length],
  [/^아군핸드카드수$/, c => handCount(c.me)], [/^적(군)?핸드카드수$/, c => handCount(c.foe)],
  [/^감소된AP$/, (c, u) => (u && u.lastCut) || 0],   // 3-23: 희생방어(앞 단계가 줄인 AP, 같은 유닛)
  [/^아군핸드유닛레벨합$/, c => handCd(c, c.me).filter(d => d.t === 'U').reduce((t, d) => t + (d.lv || 0), 0)],   // 3-23: 하이딩어택
  [/^아군장비유닛1의AP$/, (c, u) => { const a = fieldU(c.me).find(x => (cdOf(c, x).eq || []).includes('장비')); return a ? Math.max(0, c.H.stat(a, 'ap')) : 0; }],   // 3-23: 무기투척(양손무기투척과 같은 "첫 장비능력 유닛")
  [/^적(군)?필드유닛1(의)?(Lv|레벨)$/, c => (fieldU(c.foe)[0] || {}).lv || 0],   // 3-23: 신병교육
  [/^각아군유닛의유소울수$/, (c, u) => (u ? soulsOf(c,u).a : 0)],   // 3-23: 신병교육(일반 유소울 수)
  [/^턴십의자리수$/, c => Math.floor((c.S.turn % 100) / 10)], [/^일의자리수$/, c => c.S.turn % 10],   // 3-23: 시간의칼날
  [/^아군유닛1(의)?(AP|DP|HP)$/, (c,u,m) => { const a = fieldU(c.me)[0]; return a ? Math.max(0,c.H.stat(a,m[2].toLowerCase())) : 0; }],   // 3-23: 좀비의습격
  [/^각대상(유닛)?(자신)?의?(AP|DP|HP)$/, (c, u, m) => (u ? c.H.stat(u, m[3].toLowerCase()) : 0)],   // 3-23: 어검술
  [/^아군남은(.+)소울수$/, (c, u, m) => (c.me.soul && c.me.soul.a && c.me.soul.a[m[1]]) || 0],   // 3-23: 페어리소환(속성 소울 수)
  [/^아군전체AP합$/, c => fieldU(c.me).reduce((t, x) => t + Math.max(0, c.H.stat(x, 'ap')), 0)],   // 3-23: 집중공격(필드 유닛의 현재 AP 합)
  [/^적(군)?유닛1카드이름글자수$/, c => { const u = fieldU(c.foe)[0]; return u ? c.S.cards[u.card.id].n.replace(/\s+/g, '').length : 0; }],   // 3-23: 신의외침(띄어쓰기 뺀 글자 수)
  [/^각대상(?:유닛)?(?:의)?(AP|DP|HP)코인수$/, (c,u,m)=>u?(u.coinEff||u.coin||{})[m[1].toLowerCase()]?.n||0:0],
  [/^각대상(유닛)?자신의코인수$/, (c, u) => (u ? coinCount(u.coinEff || u.coin) : 0)],   // 3-23: 뇌물의대가
];
MQ.push(
  [/^(아군|적군|적)(필드)?(유닛)?([1-9]\d*)(의)?(카드)?이름(?:글자)?수$/, (c,u,m) => {
    const x=fieldU(sideOf(c,m[1]))[+m[4]-1]; return x ? Array.from((cdOf(c,x).n||'').replace(/\s+/g,'')).length : 0;
  }],
  // 공통 순번 참조: 빈 슬롯을 제외한 유닛 순서, 없는 순번은 0.
  [/^(아군|적군|적)(필드)?(유닛)?([1-9]\d*)(의)?(AP|DP|HP|Lv|레벨|코인수)$/, (c,u,m) => {
    const x=fieldU(sideOf(c,m[1]))[+m[4]-1]; if(!x)return 0;
    return /^(Lv|레벨)$/.test(m[6]) ? x.lv : m[6]==='코인수' ? coinCount(x.coinEff||x.coin) : Math.max(0,c.H.stat(x,m[6].toLowerCase()));
  }],
  [/^적(군)?유닛수$/, c => fieldU(c.foe).length], [/^아군유닛수$/, c => fieldU(c.me).length],   // 3-24: 오아시스발견 계열
  [/^적군덱수$/, c => c.foe.deck.length], [/^아군덱수$/, c => c.me.deck.length],
  [/^아군(?!필드|핸드)([^\s+\-*×(),;=<>]+?)유닛수$/, (c, u, m) => fieldU(c.me).filter(x => inGroup(cdOf(c, x), m[1], '종족')).length],   // 3-24: 정령의춤(아군 페어리 유닛 수)
  [/^각대상(유닛)?상태수$/, (c, u) => (u && u.st ? u.st.length : 0)],
  [/^소각장유닛수$/, c => c.me.grave.filter(x => c.S.cards[x.id] && c.S.cards[x.id].t === 'U').length],
);
// 3-24 마법의 "다음 턴 소울 생성"(지친그림자·오아시스발견·농지개척·아발론의섬광·시체소각·희망의소식·버려진아이·혼령부활 1행): DB는 turn_start 시점이지만 값이 when=next_turn이라
// 마법을 발동한 순간에 다음 턴 소울 상자에 넣는다(Claude 판단). 개수 수식은 발동 순간 기준. 음수는 0.
const MTS_COND = /^(|다음 턴|적군 덱 수 > 아군 덱 수)$/;
function mtsOk(row) {
  const [, cond, target, op, value] = row;
  if (op !== 'generate_soul' || target !== 'own_player' || !MTS_COND.test(cond.trim())) return 'trigger';
  const m = value.match(/count=([^;]+);when=next_turn$/);
  if (!m || !soulArg(value.replace(/count=[^;]+/, 'count=1'))) return 'value';
  return /^\+?\d+$/.test(m[1]) || mexpr(m[1]) ? true : 'value';
}
// 기존 수식을 우선하고, 괄호·정수 사칙의 일부·최솟값/최댓값을 공통 문법으로 확장한다.
// 임의 문장이나 실행 가능한 코드를 해석하지 않는다. 모르는 피연산자가 있으면 null.
function safeNumeric(f){
  return f&&((...args)=>{const n=f(...args);return Number.isSafeInteger(n)?n:NaN;});
}
function mexpr(text) {
  return safeNumeric(legacyMexpr(text)||structuredMexpr(text.replace(/\s+/g,'')));
}
function expressionArgs(body){
  const args=[];let depth=0,at=0;
  for(let i=0;i<body.length;i++){const ch=body[i];if(ch==='(')depth++;else if(ch===')')depth--;else if(ch===','&&depth===0){args.push(body.slice(at,i));at=i+1;}}
  args.push(body.slice(at));return args;
}
function structuredMexpr(s, leaf = null) {
  if (!s || !balanced(s) || s.length > 512) return null;
  while (s[0] === '(' && s.endsWith(')') && balanced(s.slice(1, -1))) s = s.slice(1, -1);
  if (!s) return null;
  if (leaf) { const f=leaf(s); if(f)return f; }
  // 괄호 밖의 마지막 이항 연산부터 나누면 우선순위와 왼쪽 결합이 유지된다.
  const operator = chars => {
    let depth = 0, last = -1;
    for (let i = 0; i < s.length; i++) {
      const ch = s[i];
      if (ch === '(') depth++;
      else if (ch === ')') depth--;
      else if (depth === 0 && i > 0 && chars.includes(ch) && !'+-*×,'.includes(s[i-1])) last = i;
    }
    return last;
  };
  for (const chars of ['+-', '*×']) {
    const i = operator(chars);
    if (i < 0) continue;
    const a = structuredMexpr(s.slice(0, i),leaf), b = structuredMexpr(s.slice(i+1),leaf);
    if (!a || !b) return null;
    const op = s[i];
    return (c,u) => op === '+' ? a(c,u)+b(c,u) : op === '-' ? a(c,u)-b(c,u) : a(c,u)*b(c,u);
  }
  if (s[0] === '+' || s[0] === '-') {
    const a = structuredMexpr(s.slice(1),leaf); return a && ((c,u) => s[0] === '-' ? -a(c,u) : a(c,u));
  }
  const unary = s.match(/^(abs|ceil|floor|round)\((.*)\)$/i);
  if (unary) {
    const kind=unary[1].toLowerCase(), body=unary[2];
    if(kind==='abs') { const f=structuredMexpr(body,leaf); return f&&((c,u)=>Math.abs(f(c,u))); }
    // 양의 정수로 나누는 형태만 허용(0으로 나누는 식은 미지원).
    let depth=0,i=-1;
    for(let j=0;j<body.length;j++){const ch=body[j];if(ch==='(')depth++;else if(ch===')')depth--;else if(ch==='/'&&depth===0){if(i!==-1)return null;i=j;}}
    if(i<0||!/^\d+$/.test(body.slice(i+1))||+body.slice(i+1)<=0||!Number.isSafeInteger(+body.slice(i+1)))return null;
    const f=structuredMexpr(body.slice(0,i),leaf), n=+body.slice(i+1);
    return f&&((c,u)=>Math[kind](f(c,u)/n));
  }
  const fn=s.match(/^(min|max|clamp|mod)\((.*)\)$/i);
  if(fn){
    const name=fn[1].toLowerCase(),args=expressionArgs(fn[2]);
    if(name==='clamp'){
      if(args.length!==3||!args.slice(1).every(x=>/^-?\d+$/.test(x)&&Number.isSafeInteger(+x))||+args[1]>+args[2])return null;
      const f=structuredMexpr(args[0],leaf);return f&&((c,u)=>Math.min(+args[2],Math.max(+args[1],f(c,u))));
    }
    if(name==='mod'){
      if(args.length!==2||!/^\d+$/.test(args[1])||!Number.isSafeInteger(+args[1])||+args[1]<=0)return null;
      const f=structuredMexpr(args[0],leaf),n=+args[1];return f&&((c,u)=>((f(c,u)%n)+n)%n);
    }
    if(args.length!==2)return null;
    const fs=args.map(x=>structuredMexpr(x,leaf));if(fs.some(f=>!f))return null;
    return (c,u)=>Math[name](...fs.map(f=>f(c,u)));
  }
  if (/^\d+$/.test(s) && Number.isSafeInteger(+s)) return () => +s;
  if (/[+\-*×(),=;]/.test(s)) return null;
  if (leaf) return null;
  for (const [re,g] of MQ) { const m = s.match(re); if (m) return (c,u) => g(c,u,m); }
  return null;
}
function legacyMexpr(text) {
  let s = text.replace(/\s+/g, '');
  while (/^\(.*\)$/.test(s) && balanced(s.slice(1, -1))) s = s.slice(1, -1);
  for (const [re, g] of MQ) { const m = s.match(re); if (m) return (c, u) => g(c, u, m); }   // 통째로 한 양("감소한AP+DP합")
  let mm;
  if ((mm = s.match(/^(\d+)[×*x]min\((.+),(.+)\)$/))) { const a = mexpr(mm[2]), b = mexpr(mm[3]), k = +mm[1]; return a && b && ((c, u) => k * Math.min(a(c, u), b(c, u))); }
  const terms = s.split(/(?=[+\-])/); const fs = [];
  for (const t of terms) {
    const sg = t[0] === '-' ? -1 : 1, body = /^[+\-]/.test(t) ? t.slice(1) : t;
    const fac = body.split(/[×*]|x(?=\d)/); const ff = [];
    for (const f of fac) {
      if (/^\d+$/.test(f)) { ff.push(() => +f); continue; }
      let hit = null; for (const [re, g] of MQ) { const m = f.match(re); if (m) { hit = (c, u) => g(c, u, m); break; } }
      if (!hit) return null; ff.push(hit);
    }
    fs.push([sg, (c, u) => ff.reduce((a, g) => a * g(c, u), 1)]);
  }
  return fs.length ? (c, u) => fs.reduce((t, [sg, g]) => t + sg * g(c, u), 0) : null;
}
// 수식 값 → (c, u) => 숫자로 바꾼 값 문자열. 숫자로 이미 읽히는 값이면 null
function coinCountParts(value,expression=false){
  const parts=value.split(';'),result=[],seen=new Set();
  for(const part of parts){
    const m=part.match(/^(ap|dp|hp)_coin=([+-])(.+)$/);
    if(!m||seen.has(m[1]))return null;
    seen.add(m[1]);
    if(expression){const f=mexpr(m[3]);if(!f)return null;result.push([m[1],m[2],f]);}
    else{if(!/^\d+$/.test(m[3])||!Number.isSafeInteger(+m[3]))return null;result.push([m[1],m[2]==='-'?-Number(m[3]):Number(m[3])]);}
  }
  return result.length?result:null;
}
const nameLen = d => d?.nl ?? Math.floor([...(d?.n || '').replace(/\s+/g, '')].reduce((n, c) => n + (c.charCodeAt(0) > 127 ? 2 : 1), 0) / 2);   // 원작: 숫자·영문은 반 글자(13시의저주 = 5)
function unitQty(c,x,k){
  if(!x)return 0;
  if(k==='유지비')return upOf(c,x);
  if(k==='레벨')return x.lv||0;
  if(k==='이름글자수')return nameLen(cdOf(c,x));
  if(k==='킬수')return x.kills||0;
  return Math.max(0,c.H.stat(x,k.toLowerCase()));
}
// 3-37: '증가량/감소량=식', 'AP+=식', 'ap/dp=-식' 표기를 ap=±(식) 꼴로 바꾼다('단계별'은 다른 처리라 제외)
function normalizeStatValue(value){
  const out=[];
  for(const part of splitTop(value)){
    let m;
    if((m=part.match(/^\s*((?:AP|DP|HP)(?:\s*[·\/]\s*(?:AP|DP|HP))*)\s*(?:각각\s*)?(?:추가\s*)?(증가량|감소량|감소)\s*=\s*(.+)$/))){
      const sg=m[2]==='증가량'?'+':'-';
      for(const k of m[1].split(/[·\/]/))out.push(`${k.trim().toLowerCase()}=${sg}(${m[3]})`);
    }else if((m=part.match(/^\s*(AP|DP|HP)\s*([+\-])=\s*(.+)$/))) out.push(`${m[1].toLowerCase()}=${m[2]}(${m[3]})`);
    else if((m=part.match(/^\s*((?:ap|dp|hp)(?:\/(?:ap|dp|hp))+)=([+\-])(.+)$/))) for(const k of m[1].split('/'))out.push(`${k}=${m[2]}${m[3]}`);
    else out.push(part);
  }
  return out.join(';');
}
// 3-37: 피해 표기 정리('HP 피해량=식', '방체 단계별 피해량=식', '앞쪽부터/start=적군1'은 기본 순서라 뺀다)
function normalizeDamageValue(value){
  let v=value.replace(/절대값\(/g,'abs(').replace(/\|([^|]+)\|/g,'abs($1)');
  v=v.replace(/^HP ?(?:피해량)?=/,'hp=').replace(/^방체 단계별 피해량=([^;]+)/,'damage=$1;order=DP→HP').replace(/^공방체 단계별=([^;]+)/,'damage=$1;order=AP→DP→HP');
  const parts=v.split(';').map(x=>x.trim()).filter(x=>!/^(start=(1|적군 ?1|적 필드 유닛 ?1)|order=앞쪽부터)$/.test(x));
  return parts.map(x=>x.replace(/^type=(물리)$/,'type=physical')).join(';');
}
// 3-51: 카드별로 표기가 다른 능력치 지정 마법
function specialSet(value) {
  const empty = P => P.field.filter(x => !x).length, side = (c, u) => u.owner === c.me.i ? c.me : c.foe;
  const all = (k, n) => k.map(x => `${x}=${Math.max(0, n)}`).join(';');
  const first = (c, u, n) => fieldU(side(c, u)).indexOf(u) < n;
  switch (value) {
    case 'ally_dp=아군 필드 빈 공간 수;enemy_dp=적군 필드 빈 공간 수': return (c, u) => all(['dp'], empty(side(c, u)));
    case 'ally_unit_1.ap/dp/hp=아군 필드 빈 공간 수;enemy_unit_1.ap/dp/hp=적군 필드 빈 공간 수':
      return (c, u) => first(c, u, 1) ? all(['ap', 'dp', 'hp'], empty(side(c, u))) : 'ap=+0';
    case 'ally_unit_1_and_2.ap=적군 소각장 맨 위 유닛 HP;ally_unit_1_and_2.hp=적군 소각장 맨 위 유닛 HP':
      return (c, u) => { const top = [...c.foe.grave].reverse().find(x => c.S.cards[x.id].t === 'U');
        return top && u.owner === c.me.i && first(c, u, 2) ? all(['ap', 'hp'], parseInt(String(c.S.cards[top.id].st).split('/')[2], 10) || 0) : 'ap=+0'; };
    case 'ap=각 유닛 카드 이름 글자 수;hp=각 유닛 카드 이름 글자 수': return (c, u) => all(['ap', 'hp'], nameLen(cdOf(c, u)));
    case 'hp=아군 필드 빈 칸 수+적군 필드 빈 칸 수; 적군 필드 유닛 각각에 같은 값; 풀필드(빈 칸 0)여도 그대로 적용': return c => all(['hp'], empty(c.me) + empty(c.foe));
    case 'ap=게임 턴의 일의 자리 숫자': return c => all(['ap'], c.S.turn % 10);
    case 'dp=적군 필드 유닛 수;target=아군 필드 유닛 전체': return c => all(['dp'], fieldU(c.foe).length);
    case 'ap=기존 AP×기존 DP;target=아군·적군 필드 유닛 전체': return (c, u) => all(['ap'], c.H.stat(u, 'ap') * c.H.stat(u, 'dp'));
    case 'ap=평균(아군 필드 유닛 AP);dp=평균(아군 필드 유닛 DP);hp=평균(아군 필드 유닛 HP)': {
      let memo = null;
      return c => { const key = c.S.uid + ':' + c.S.turn + ':' + c.S.log.length; const a = fieldU(c.me);
        if (!memo || memo.S !== c.S || memo.c !== c) memo = { S: c.S, c, v: ['ap', 'dp', 'hp'].map(k => `${k}=${Math.floor(a.reduce((n, x) => n + c.H.stat(x, k), 0) / Math.max(1, a.length))}`).join(';') };
        return memo.v; };
    }
  }
  return null;
}
// 3-52: 카드별 능력치 증감 마법
function specialMod(value) {
  const L = ['ap', 'dp', 'hp'];
  const up = (k, n) => k.map(x => `${x}=+${Math.max(0, n)}`).join(';'), dn = (k, n) => k.map(x => `${x}=-${Math.max(0, n)}`).join(';'), no = 'ap=+0';
  const side = (c, u) => u.owner === c.me.i ? c.me : c.foe, idx = (c, u) => fieldU(side(c, u)).indexOf(u);
  const len = (c, x) => x ? nameLen(cdOf(c, x)) : 0, soul = P => P.soul.t;
  const coins = (c, P) => fieldU(P).filter(x => x.item).length;
  switch (value) {
    case 'hp=+(준비턴에 남은 무소울 수)': return c => up(['hp'], Math.max(0, c.me.soul.t - Object.values(c.me.soul.a).reduce((n, v) => n + v, 0)));
    case 'hp=-(적군 유닛1 레벨);exclude=적군 유닛1': return (c, u) => { const a = fieldU(c.foe)[0]; return a && u !== a ? dn(['hp'], a.lv || 0) : no; };
    case 'dp=-ceil(각 대상 자신의 AP/2);targets=양측 아이템 미착용 유닛': return (c, u) => u.item ? no : dn(['dp'], Math.ceil(c.H.stat(u, 'ap') / 2));
    case 'hp=-floor(각 대상 카드 이름 글자 수/2)': return (c, u) => u.item ? no : dn(['hp'], Math.floor(len(c, u) / 2));
    case 'ap=+(적군 필드 유닛1 카드 이름 글자 수);slots=아군 필드 유닛1·2': return (c, u) => idx(c, u) < 2 ? up(['ap'], len(c, fieldU(c.foe)[0])) : no;
    case 'ap=max(0,각 대상 AP-각 대상 레벨);dp=max(0,각 대상 DP-각 대상 레벨)': return (c, u) => dn(['ap', 'dp'], u.lv || 0);
    case 'ap=+(적군 핸드 첫 번째 카드 레벨);slots=아군 필드 유닛1·2·3': return (c, u) => { const h = handCd(c, c.foe)[0]; return idx(c, u) < 3 && h ? up(['ap'], h.lv || 0) : no; };
    case 'ap=+(적 필드 마법1 이름 글자 수);hp=+(적 필드 마법1 이름 글자 수)': return c => up(['ap', 'hp'], len(c, c.foe.field.find(x => x && x.kind === 'M')));
    case 'ally_ap=-(아군 남은 소울);enemy_ap=-(적군 남은 소울)': return (c, u) => dn(['ap'], soul(side(c, u)));
    case 'hp=-(턴 십의 자리수)': return c => dn(['hp'], Math.floor(c.S.turn / 10) % 10);
    case 'ap=-(아군 필드 아이템 착용 유닛 수×2);dp=-(아군 필드 아이템 착용 유닛 수×2);filter=적군 아이템 미착용 유닛': return (c, u) => u.item ? no : dn(['ap', 'dp'], 2 * coins(c, c.me));
    case 'ap=+아군 백필드 요정의도시 지형 수;hp=+아군 백필드 요정의도시 지형 수;filter=숲 속성 마법 능력 유닛':
      return (c, u) => { const d = cdOf(c, u); return d.at === '숲' && (d.eq || []).includes('마법') ? up(['ap', 'hp'], c.me.back.filter(x => cdOf(c, x).n === '요정의도시').length) : no; };
    case 'hp=+각 대상 유닛 자신의 숲 유소울 수': return (c, u) => up(['hp'], fieldSoulBase(c.S,u).a.숲 || 0);
    case 'ap=+아군 소각장 지형 수;hp=+아군 소각장 지형 수': return c => up(['ap', 'hp'], c.me.grave.filter(x => c.S.cards[x.id].t === 'L').length);
    case 'ap=-적군 필드 유닛 종족 수;hp=-적군 필드 유닛 소속 수': return c => { const n = k => new Set(fieldU(c.foe).map(x => cdOf(c, x)[k]).filter(v => v && v !== '없음')).size; return dn(['ap'], n('race')) + ';' + dn(['hp'], n('aff')); };
    case 'dp=+ceil(각 유닛 AP/2);filter=아군 필드 루나틱 소속 유닛': return (c, u) => cdOf(c, u).aff === '루나틱' ? up(['dp'], Math.ceil(c.H.stat(u, 'ap') / 2)) : no;
    case 'DP 감소=적 유닛과 아군 유닛1 이름 글자 수 차이': return (c, u) => { const a = fieldU(c.me)[0]; return a ? dn(['dp'], Math.abs(len(c, u) - len(c, a))) : no; };
    case 'ap=+(각 대상 이름 글자 수와 레벨 중 큰 값);hp=+(각 대상 이름 글자 수와 레벨 중 큰 값)': return (c, u) => up(['ap', 'hp'], Math.max(len(c, u), u.lv || 0));
    case 'AP·HP 감소량=슬롯 번호와 레벨이 일치하는 아군 필드 유닛 수': return c => dn(['ap', 'hp'], fieldU(c.me).filter(x => x.slot + 1 === x.lv).length);
  }
  return null;
}
// 3-53: 카드별 피해 수치 마법
function specialDamage(value) {
  const base = value.split(';')[0];
  const len = (c, x) => x ? nameLen(cdOf(c, x)) : 0, st = (c, x, k) => Math.max(0, c.H.stat(x, k)), sum = (a, f) => a.reduce((n, x) => n + f(x), 0);
  const mine = c => fieldU(c.me), foe = c => fieldU(c.foe), has = (c, x, e) => (cdOf(c, x).eq || []).includes(e);
  const hp = f => (c, u) => `damage=${Math.max(0, f(c, u))};order=HP`, st2 = f => (c, u) => `damage=${Math.max(0, f(c, u))};order=DP→HP`,
    st3 = f => (c, u) => `damage=${Math.max(0, f(c, u))};order=AP→DP→HP`;
  switch (base) {
    case 'damage=아군 필드 마법능력 유닛1의 레벨': return hp(c => mine(c).find(x => has(c, x, '마법'))?.lv || 0);
    case 'damage=아군 핸드 유닛의 장비·마법·야수 능력 종류 수': return hp(c => ['장비', '마법', '야수'].filter(e => handCd(c, c.me).some(d => d.t === 'U' && (d.eq || []).includes(e))).length);
    case 'amount=abs(아군 필드 유닛 이름 글자 수 합-적군 필드 유닛 이름 글자 수 합)': return st3(c => Math.abs(sum(mine(c), x => len(c, x)) - sum(foe(c), x => len(c, x))));
    case 'amount=적군 필드 최고 HP': return st2(c => Math.max(0, ...foe(c).map(x => st(c, x, 'hp'))));
    case 'damage=아군 핸드 야수 유닛의 유소울 수 합': return st3(c => sum(handCd(c, c.me).filter(d => d.t === 'U' && (d.eq || []).includes('야수')), d => Object.values(d.cost?.a || {}).reduce((n, v) => n + v, 0)));
    case 'damage=(아군 필드 유닛1 AP+적군 필드 유닛1 AP)의 일의 자리': return st2(c => ((mine(c)[0] ? st(c, mine(c)[0], 'ap') : 0) + (foe(c)[0] ? st(c, foe(c)[0], 'ap') : 0)) % 10);
    case 'damage=min(아군 백필드 에카마엘 지형 수,5)': return st2(c => Math.min(5, c.me.back.filter(x => cdOf(c, x).n.includes('에카마엘')).length));
    case 'damage=아군 필드 최고 DP 절댓값-적군 필드 최고 DP 절댓값': { const top = (c, a) => Math.max(0, ...a.map(x => Math.abs(c.H.stat(x, 'dp')))); return hp(c => top(c, mine(c)) - top(c, foe(c))); }
    case 'damage=아군 필드 비스트 종족 유닛들의 유소울 합': return hp(c => sum(mine(c).filter(x => cdOf(c, x).race === '비스트'), x => soulsOf(c,x).a));
    case 'damage=아군 전체 AP+DP 합-적 전체 AP 합': return st3(c => sum(mine(c), x => st(c, x, 'ap') + st(c, x, 'dp')) - sum(foe(c), x => st(c, x, 'ap')));
    case 'damage=아군 남은 대지소울-헬시리온 유닛1 레벨': return st2(c => (c.me.soul.a.대지 || 0) - (mine(c).find(x => cdOf(c, x).n.includes('헬시리온'))?.lv || 0));
    case 'damage=아군 필드 유닛1 이름 글자 수+아군 백필드 창공 수': return st3(c => len(c, mine(c)[0]) + c.me.back.filter(x => cdOf(c, x).n === '창공').length);
    case '방체 단계별 피해량=적 필드 유닛1·2 킬수 곱': return st2(c => (foe(c)[0]?.kills || 0) * (foe(c)[1]?.kills || 0));
    case '방체 단계별 피해=아군 유닛1과 적 유닛1의 레벨 차': return st2(c => mine(c)[0] && foe(c)[0] ? Math.abs((mine(c)[0].lv || 0) - (foe(c)[0].lv || 0)) : 0);
    case '방체 단계별 피해': return value === '방체 단계별 피해; 수치=행동불능 아군 유닛 수×2' ? st2(c => 2 * mine(c).filter(stunned).length) : null;
  }
  return null;
}
function magicValue(op, value) {
  if (op === 'deal_damage') { const f = specialDamage(value); if (f) return f; }
  if (op === 'modify_stats') { const f = specialMod(value); if (f) return f; }
  if (op === 'set_stats') { const f = specialSet(value); if (f) return f; }
  if(op==='modify_stats'){const n=normalizeStatValue(value);if(n!==value){if(parseStatValue(n))return ()=>n;value=n;}}
  if(op==='modify_coin'&&!coinCountParts(value)){
    const parts=coinCountParts(value,true);
    if(parts)return (c,u)=>parts.map(([k,sign,f])=>k+'_coin='+sign+Math.max(0,f(c,u))).join(';');
  }
  if (op === 'set_stats') { const mc = value.match(/^coin=(.+)$/); if (mc && !/^\d+$/.test(mc[1])) { const f = mexpr(mc[1]); return f && ((c, u) => 'coin=' + Math.max(0, Math.min(5, f(c, u)))); } }   // 3-19: 코인 개수 = 수식
  if (op === 'modify_stats' || op === 'set_stats') {
    if (parseStatValue(value)) return null;
    { const mw = value.match(/^ap=-\((.+)\);min_ap=0$/); if (mw) { const f = mexpr(mw[1]); return f && ((c, u) => `ap=-${Math.min(Math.max(0, f(c, u)), Math.max(0, c.H.stat(u, 'ap')))}`); } }   // 3-24: 워터스포어(AP는 0 아래로 안 내려감)
    const items = [];
    if (value === 'ap=MIN(현재 AP,현재 HP);hp=MIN(현재 AP,현재 HP)') return (c, u) => { const m = Math.max(0, Math.min(c.H.stat(u, 'ap'), c.H.stat(u, 'hp'))); return `ap=${m};hp=${m}`; };   // 3-23: 슬림밸런스
    { const mg = value.match(/^[^=;]*AP\/HP 증가량=(.+)$/); if (mg) { const f = mexpr(mg[1]); return f && ((c, u) => { const n = Math.max(0, f(c, u)); return `ap=+${n};hp=+${n}`; }); } }   // 3-23: 괴수퇴치("… AP/HP 증가량=식")
    for (const part of splitTop(value)) {
      let m;
      if(op==='modify_stats'&&(m=part.match(/^(ap|dp|hp)=×([2-9])$/))){
        const k=m[1],factor=+m[2];items.push([k,(c,u)=>{const d=c.H.stat(u,k)*(factor-1);return (d<0?'-':'+')+Math.abs(d);}]);continue;
      }
      if (op === 'set_stats' && (m = part.match(/^(ap|dp|hp)=([^+\-\d].*)$/))) { const f = mexpr(m[2]), k2 = m[1]; if (!f) return null; items.push([k2, (c, u) => String(Math.max(0, f(c, u)))]); continue; }   // 3-23: 지옥의경계(식으로 정한 값으로 바꿈)
      if ((m = part.match(/^(ap|dp)=-현재(AP|DP)\(부호 반전\)$/))) { const k2 = m[1]; items.push([k2, (c, u) => { const d = -2 * c.H.stat(u, k2); return (d < 0 ? '-' : '+') + Math.abs(d); }]); continue; }   // 3-21(사용자 확정 12-19 홀오브어비스): 부호가 반대로(음수)
      if ((m = part.match(/^(ap|dp|hp)=floor\((ap|dp|hp)\/(.+)\)$/))) { const f = mexpr(m[3]), k2 = m[2]; if (!f) return null; items.push([m[1], (c, u) => String(Math.trunc(c.H.stat(u, k2) / Math.max(1, f(c, u))))]); continue; }
      if ((m = part.match(/^(ap|dp|hp)=([+\-])(.+)$/)) && !/^\d+$/.test(m[3])) { const f = mexpr(m[3]), sg = m[2]; if (!f) return null; items.push([m[1], (c, u) => sg + Math.max(0, f(c, u))]); continue; }
      if ((m = part.match(/^(ap|dp|hp)=([+\-]?\d+)$/))) { const v = m[2]; items.push([m[1], () => v]); continue; }
      return null;
    }
    return items.length ? (c, u) => items.map(([k, g]) => `${k}=${g(c, u)}`).join(';') : null;
  }
  if (op === 'modify_coin') { const mc = value.match(/^coin_rate=([+\-])\((.+)×(\d+)%\)$/); if (mc) { const f = mexpr(mc[2]), pc = +mc[3]; return f && ((c, u) => `coin_rate=${mc[1]}${Math.max(0, f(c, u)) * pc}%`); } }   // 3-23: 배수의진
  if (op === 'modify_coin') { const m = value.match(/^coin_back_probability=([+\-])(\d+)%$/); return m && (() => `coin_rate=${m[1] === '+' ? '-' : '+'}${m[2]}%`); }   // 뒷면 확률 +N% = 코인 확률 -N%
  if (op === 'deal_damage') {
    { const n=normalizeDamageValue(value); if(n!==value){ if(parseDamage(n))return ()=>n; value=n; } }
    if (parseDamage(value)) return null;
    let m;
    if ((m = value.match(/^staged=(.+)$/))) { const f = mexpr(m[1]); return f && ((c, u) => `damage=${Math.max(0, f(c, u))};order=DP→HP`); }   // 3-23: 신의외침(방체 단계별 DP→HP)
    if ((m = value.match(/^hp=round\((.+)\/(\d+)\)$/))) { const f = mexpr(m[1]), k = +m[2]; return f && k > 0 && ((c, u) => `hp=${Math.max(0, Math.floor(f(c, u) / k + 0.5))}`); }   // 3-23: 집중공격(소수점 이하 반올림)
    if ((m = value.match(/^hp=(.+)$/))) { const f = mexpr(m[1]); return f && ((c, u) => `hp=${Math.max(0, f(c, u))}`); }
    if ((m = value.match(/^(damage|physical_damage)=([^;]+)(;(order|type)=.+)?$/))) { const f = mexpr(m[2]), rest = m[3] || ''; return f && parseDamage(`${m[1]}=1${rest}`) && ((c, u) => `${m[1]}=${Math.max(0, f(c, u))}${rest}`); }   // 숫자로 바꿨을 때 읽히는 꼴만
  }
  return null;
}
// 대상 수와 효과 값을 별개로 해석한다. 알려진 플레이어 수량 및 단순 합·차만 허용.
function snapshotPlan(row){
  const [trigger,,target,op,value,dur]=row;
  if(trigger!=='activated'||!['all_allies','all_enemies','both_sides'].includes(target)||!['modify_stats','set_stats','deal_damage'].includes(op)||!value.endsWith(';snapshot=true'))return null;
  const actual=value.slice(0,-';snapshot=true'.length);
  if(actual.includes('snapshot=')||actual.includes('count='))return null;
  if(op==='deal_damage'?dur!=='instant':!parseDuration(dur))return null;
  return magicValue(op,actual)?{value:actual}:null;
}
function limitedEffect(row) {
  const [trigger,,target,op,value,dur]=row;
  if(trigger!=='activated'||!['deal_damage','modify_stats','set_stats','apply_status','destroy'].includes(op)||!['all_allies','all_enemies'].includes(target))return null;
  if(op==='destroy')return dur==='instant'&&/^count=\d+$/.test(value)&&row[1].replace(/\s+/g,'').endsWith(';적군필드유닛HP>아군백필드지형수')?{amount:()=>+value.slice(6),value:'',abilities:null}:null;
  if(op==='deal_damage' ? dur!=='instant' : !parseDuration(dur))return null;
  const pieces=value.split(';').map(x=>x.trim()), counts=pieces.filter(x=>x.startsWith('count='));
  if(counts.length!==1)return null;
  const raw=counts[0].slice(6).replace(/\s+/g,'');
  const atom='(?:\\d+|(?:아군|적군|적)(?:핸드(?:카드수|빈(?:공간|칸)수)|(?:필드)?(?:'+AT+'속성)?유닛수|(?:필드)?'+AT+'소울보유유닛수|필드빈(?:공간|칸)수))';
  const range=/^(아군|적군|적)(?:백필드)?([1-9]\d*)~([1-9]\d*)번째지형수$/.exec(raw);
  const groupCount=raw.match(/^\d+-아군핸드(.+?)(종족|소속)유닛수$/);
  if(!new RegExp('^'+atom+'(?:[+-]'+atom+')*$').test(raw)&&!(range&&+range[2]<=+range[3]&&+range[3]<=10)&&!(groupCount&&known(groupCount[1],groupCount[2])))return null;
  const amount=mexpr(raw), parts=pieces.filter(x=>!x.startsWith('count='));
  const keys=parts.map(x=>x.split('=')[0]);
  if(new Set(keys).size!==keys.length||keys.includes('order')&&keys.includes('type'))return null;
  const filter=parts.find(x=>x.startsWith('target_ability='));
  let abilities=null;
  if(filter){
    if(op!=='apply_status'||!/^target_ability=(장비|마법|야수)(·(장비|마법|야수))*$/.test(filter))return null;
    abilities=filter.slice('target_ability='.length).split('·');
  }
  const actual=parts.filter(x=>x!==filter).join(';');
  const recognized=op==='deal_damage' ? parseDamage(actual)||magicValue(op,actual)
    : op==='apply_status' ? /^status=[^;]+(?:;turns=\d+)?$/.test(actual) && STATUS[statusArg(actual,dur)?.name]
    : parseStatValue(actual)||magicValue(op,actual);
  if(!amount||!recognized)return null;
  return {amount,value:actual,abilities};
}
// 교환은 두 유닛의 서로 다른 능력치에도 적용할 수 있다. 양쪽 원래 값을 먼저 읽는다.
function statPair(row) {
  const [tr,cond,target,op,value,dur]=row;
  if(tr!=='activated'||cond||target!=='both_sides'||op!=='swap_stats'||!/^n_turns:[1-9]\d*$/.test(dur))return null;
  const m=value.match(/^(ally|enemy)([1-9]\d*)\.(ap|dp|hp)<->(ally|enemy)([1-9]\d*)\.(ap|dp|hp)$/);
  return m&&{a:[m[1],+m[2]-1,m[3]],b:[m[4],+m[5]-1,m[6]],dur:parseDuration(dur)};
}
function runStatPair(S,H,c,row,ctx) {
  const p=statPair(row);if(!p)return null;
  const get=r=>fieldU(r[0]==='ally'?c.me:c.foe)[r[1]];
  const a=get(p.a),b=get(p.b);if(!a||!b)return {ok:true,n:0,killed:0};
  const ka=p.a[2],kb=p.b[2];if(a===b&&ka===kb)return {ok:true,n:0,killed:0};
  const av=H.stat(a,ka),bv=H.stat(b,kb);
  for(const [u,k,v] of [[a,ka,bv],[b,kb,av]]) {
    if(k==='hp')u.dmg=0;
    u.mods.push({s:k,set:v,until:p.dur.until,turns:p.dur.turns,src:ctx.src,post:!!u.flips});
  }
  let killed=0;
  for(const u of new Set([a,b]))if(H.stat(u,'hp')<=0&&!hpProtected(u)&&S.players[u.owner].field[u.slot]===u){H.destroy(S.players[u.owner],u,'effect');killed++;}
  return {ok:true,n:new Set([a,b]).size,killed};
}
function levelList(value) {
  const m=value.match(/^condition=level in \{(\d+(?:,\s*\d+)*)\}$/);return m&&new Set(m[1].split(',').map(Number));
}
const SWAP = /^(ap<->hp|AP↔HP|AP와 HP 교환|ap<->dp|AP↔DP)$/;
// 지원 여부(비전투). undefined = 이 장치와 상관없는 행
function orderedDamage(row){
  const [trigger,cond,target,op,value,dur]=row;
  if(trigger!=='activated'||cond||target!=='all_enemies'||op!=='deal_damage'||dur!=='instant')return null;
  const m=value.match(/^damage=([^;]+);type=(방체 단계별|공방체 단계별);order=적군 유닛1부터$/);
  const amount=m&&mexpr(m[1]);
  return amount?{amount,order:m[2]==='방체 단계별'?'DP→HP':'AP→DP→HP'}:null;
}
function copyFieldSkill(row){
  const [tr,cond,target,op,value,dur]=row;
  const m=value.match(/^skill=(첫번째|[1-9]\d*번째) (아군|적군) 유닛의 특수기술$/);
  return tr==='activated'&&!cond&&['all_allies','all_enemies','both_sides'].includes(target)&&op==='grant_skill'&&dur==='n_turns:1'&&m
    ?{index:m[1]==='첫번째'?0:parseInt(m[1],10)-1,side:m[2]}:null;
}
function handMagicDestroy(row){
  const [tr,cond,target,op,value,dur]=row;
  return tr==='activated'&&target==='enemy_hand_unit_one'&&op==='destroy'&&dur==='instant'&&
    cond.replace(/\s+/g,'')==='마법레벨≤아군·적군필드유닛수합'&&value==='count=아군 필드 빈 공간 수;target=적 핸드 마법;mode=소멸';
}
function nextUnitsByHand(row){
  const [tr,cond,target,op,value,dur]=row;
  if(tr!=='activated'||cond||target!=='next_ally_field_unit'||op!=='create_card'||dur!=='instant')return null;
  const m=value.match(new RegExp('^card=([^;]+);count=아군 핸드 '+AT+'(?:속성)? 유닛 수;to=next$'));
  const id=m&&cardArg('card='+m[1],'U');return id?{id,at:m[2],name:m[1]}:null;
}
function copySourcePlan(row){
  const [tr,cond,target,op,value,dur]=row;
  if(op!=='create_card'||dur!=='instant')return null;
  if(tr==='on_enchant'&&target==='next_ally_field_unit'&&value==='card=슬롯 마법 복사'){
    const m=cond.match(new RegExp('^슬롯 '+AT+' 마법; 레벨 < 아군 핸드 수; 덱포인트 <(\\d+)$'));
    if(m)return {kind:'slotMagic',at:m[1],dp:+m[2]};
  }
  if(tr==='on_enchant'&&target==='last_ally_field_unit'&&value==='card=슬롯 카드 복사;to=아군 필드 맨 뒤'){
    const m=cond.match(new RegExp('^아군 필드 카드 ≥(\\d+)장, 모두 같은 종류·'+AT+'속성·(\\d+)레벨 이하·덱포인트 (\\d+) 미만$'));
    if(m)return {kind:'fieldLast',count:+m[1],at:m[2],lv:+m[3],dp:+m[4]};
  }
  if(tr==='activated'&&target==='ally_hand_card_one'&&!cond){
    const m=value.match(new RegExp('^filter='+AT+' 속성 마법;to=next$'));
    if(m)return {kind:'handMagic',at:m[1]};
  }
  return null;
}
function fieldChangePlan(row){
  const [tr,cond,target,op,value,dur]=row;
  if(dur!=='instant')return null;
  if(tr==='activated'&&target==='enemy_field_unit_1'&&op==='transform_card'){
    const m=cond.match(new RegExp('^아군 백필드 생성 유소울이 모두 '+AT+'소울; 적 필드 마법1 레벨 ≤ 아군 필드 유닛1 AP$'));
    const v=value.match(/^card=적 필드 마법1→([^;]+)$/),id=v&&cardArg('card='+v[1],'M');
    if(m&&id)return {kind:'enemyMagic',at:m[1],id};
  }
  if(tr==='on_enchant'&&target==='next_ally_field_unit'&&op==='transform_card'&&cond==='슬롯 카드와 같은 종류의 아군 필드 카드 중 다음 위치 1장(다른 종류 카드는 건너뜀)'){
    const id=cardArg(value,'M');if(id)return {kind:'nextSame',id};
  }
  if(tr==='activated'&&target==='ally_field_unit_1'&&op==='create_card'){
    const m=cond.match(/^아군 필드 (\d+)레벨 이하·(?:덱|엑)포인트 (\d+) 미만 ([^;]+) 유닛 존재$/);
    if(m&&known(m[3],'종족')&&value==='조건에 맞는 '+m[3]+' 유닛과 동일한 유닛 복사 소환')return {kind:'groupCopy',lv:+m[1],dp:+m[2],group:m[3]};
  }
  if(tr==='activated'&&target==='enemy_player'&&op==='create_card'){
    const m=cond.match(/^발동 마법 Lv<(\d+)$/),v=value.match(/^card=([^;]+);\s*soul=NCS;level=\+1;to=random;shuffle_deck=true$/);
    const id=v&&cardArg('card='+v[1],'M');
    if(m&&id)return {kind:'deckCopy',lv:+m[1],id};
  }
  return null;
}
function namedHandItem(row){
  const [tr,cond,target,op,value,dur]=row;
  if(tr!=='activated'||cond!=='핸드에 빈공간 존재'||target!=='ally_empty_slot'||op!=='create_card'||dur!=='instant')return null;
  const m=value.match(/^card=([^;]+)\(아이템\);count=1;card_stats=ap=\+2;dp=0;hp=\+2$/),id=m&&cardArg(m[1],'I');
  // 생성 아이템 자체의 DB 장착 수치가 요청과 동일해야 함.
  const rs=id&&GROUPS?.fx?.[id];return rs?.length===1&&rs[0][0]==='passive'&&rs[0][2]==='equipped_unit'&&rs[0][3]==='modify_stats'&&rs[0][4]==='ap=+2;hp=+2'&&rs[0][5]==='while_equipped'?id:null;
}
function equipUnitCopy(row){
  const [tr,cond,target,op,value,dur]=row;
  return tr==='on_equip'&&cond==='장착한 유닛 레벨 2 이하'&&target==='next_ally_field_unit'&&op==='create_card'&&value==='card=장착 유닛 복사본;count=1;to=필드 다음 위치;item=미장착'&&dur==='instant';
}
function doubleChain(row){
  const [tr,cond,target,op,value,dur]=row;
  return tr==='on_equip'&&cond==='아이템 장착시'&&target==='ally_field_unit_1'&&op==='equip_card'&&value==='card=장착 아이템과 동일한 아이템'&&dur==='instant';
}
function equipMagicPlan(row){
  const [tr,cond,target,op,value,dur]=row;
  if(tr!=='on_equip'||cond!=='장착 유닛 레벨에 따라'||target!=='ally_empty_slot'||op!=='create_card'||dur!=='instant')return null;
  const m=value.match(/^Lv1-2=([^;]+);Lv3-4=([^;]+);Lv5\+=([^;]+);to=장착유닛 앞$/);
  const ids=m&&m.slice(1).map(n=>cardArg(n,'M'));return ids?.every(Boolean)?ids:null;
}
function graveCreatePlan(row){
  const [tr,cond,target,op,value,dur]=row;
  if(target!=='ally_discard_pile'||op!=='create_card'||dur!=='instant')return null;
  if(tr==='on_enchant'&&!cond&&value==='card=슬롯 카드 복사;count=1')return {kind:'slot'};
  if(tr==='activated'&&!cond){
    if(value==='copy=적군 핸드·필드 유닛 전체;to=아군 소각장 맨 위;order=맨 앞부터')return {kind:'enemyCopy'};
    if(value==='copy=아군 핸드 유닛 전체;to=아군 소각장 맨 아래;order=순서대로')return {kind:'handBottom'};
    const m=value.match(/^card=([^;]+);count=(아군\+적군 필드 유닛 수|아군 전체 유닛 킬 수 합×2|1);to=(소각장 위쪽|아군 소각장 맨 위|top)$/);
    if(m&&nameId(m[1]))return {kind:m[2],id:nameId(m[1])};
  }
  if(tr==='on_destroy'&&!cond&&value==='card=고스트;count=킬수x5;to=top'&&cardArg('고스트','U'))return {kind:'kills',id:cardArg('고스트','U')};
  if(tr==='on_kill'&&cond==='적 유닛 파괴'&&value==='card=죽음의대지;count=파괴된 적 유닛 레벨'&&cardArg('죽음의대지','L'))return {kind:'foeLevel',id:cardArg('죽음의대지','L')};
  return null;
}
function addGraveCopies(S,H,P,ids,bottom=false){
  const cards=ids.filter(id=>S.cards[id]).map(id=>({id,k:S.uid++,made:true}));
  if(bottom)P.grave.unshift(...cards);else for(const h of cards)P.grave.push(h);
  H.ev({e:'toGrave',p:P.i,n:cards.length});return cards.length;
}
function magicSupported(row) {
  if(nextUnitsByHand(row))return true;
  if(row[0]==='on_enchant'&&row[2]==='slot_unit'&&row[3]==='equip_card'&&row[4]==='item=랜덤'&&row[5]==='while_equipped'&&row[1]==='슬롯 유닛이 아이템 미장착')return true;
  if(row[0]==='activated'&&row[2]==='slot_card'&&row[3]==='apply_status'&&row[1]==='적 필드 슬롯 번호=아군 필드 빈 공간 수')return statusArg(row[4],row[5])?true:'value';
  if(handMagicDestroy(row))return true;
  if(copyFieldSkill(row))return true;
  const [, , target, op, value, dur] = row;
  if (isMagicKill(target, op, value)) return true;
  { const uk = op === 'destroy' && target === 'enemy_field_unit_1' && value.match(UNIT_KILL); if (uk) return known(uk[1], '') ? true : 'value'; }   // 3-18
  if (op === 'move_card' && target === 'both_sides' && row[0] === 'activated' && VANISH.test(value)) return true;   // 3-23: 매직인플렉션
  if (op === 'create_card' && target === 'own_player' && value === HAND_REGEN) return true;
  if (op === 'destroy' && /^(ally|enemy)_backfield_terrain$/.test(target)) return TERR.test(value) ? true : 'value';
  if (op === 'create_card' && target === 'own_player') { if (poolIds(value)) return true; const m = value.match(HAND_MAKE); return m && nameId(m[1]) ? true : 'value'; }
  if (op === 'remove_soul' && target === 'own_player' && SOUL_ALL.test(value.replace(/\s+(?=소울)/g, ''))) return true;
  if (op === 'deck_rule' && target === 'enemy_player' && SAND.test(value)) return nameId(value.match(SAND)[1]) ? true : 'value';   // 3-22: 모래의바다
  if (op === 'modify_lp' && target === 'enemy_player') return /^lp=[+\-]\d+$/.test(value) ? true : 'value';
  if (HANDT.test(target)) return handParse(op, value, dur) ? true : 'value';   // 핸드 대상(3-12)
  if (op === 'deal_damage' && THROW_AP.test(value)) return true;   // 3-20: 양손무기투척
  if (op === 'create_card' && target === 'ally_empty_slot' && COPY_MAGIC.test(value)) return true;   // 3-20: 마법복제
  if (op === 'create_card' && target === 'ally_empty_slot' && COPYKILL.test(value)) return true;   // 3-23: 분신술
  if (op === 'set_stats' && target === 'all_allies' && GFILT.test(value)) { const g = value.match(GFILT); return parseStatValue(g[1]) && known(g[2], g[3]) ? (parseDuration(dur) ? true : 'duration') : 'value'; }   // 3-23: 생물연구소(값 끝의 "filter=아군 필드 X 종족 유닛")
  if (op === 'deal_damage' && target === 'all_enemies' && value === GUST) return true;   // 3-23: 거스트윈드
  if (op === 'deal_damage' && target === 'enemy_field_unit_1' && value === HIDEV) return true;   // 3-23: 하이딩어택
  if (op === 'deal_damage' && target === 'all_enemies' && value === JIHAD) return true;   // 3-23: 지하드
  if (op === 'create_card' && target === 'next_ally_field_unit' && DONGTI.test(value)) return ['객귀', '원귀', '혼백'].every(n => cardArg('card=' + n, 'U')) ? true : 'value';   // 3-24: 동티
  if (op === 'create_card' && target === 'last_ally_field_unit' && HAWK.test(value)) return cardArg('card=' + value.match(HAWK)[1], 'U') ? true : 'value';   // 3-24: 호크맨의지원
  if (op === 'deal_damage' && target === 'enemy_field_unit_1' && MAGEV.test(value)) return true;   // 3-24: 메이거스비젼
  if (op === 'deal_damage' && target === 'all_enemies' && value === POWNAME) return true;   // 3-24: 파워오브네임
  if (op === 'replace_skill' && target === 'all_enemies' && value === 'skill=일반공격') return dur === 'n_turns:1' ? true : 'duration';   // 3-24: 기억상실
  if (op === 'set_stats' && target === 'all_enemies' && value === POISON) return parseDuration(dur) ? true : 'duration';   // 3-24: 치명독분사
  if (op === 'deal_damage' && target === 'both_sides' && value === CROSS) return true;   // 3-24: 크로스카운팅
  if (op === 'deal_damage' && target === 'all_enemies' && value === DOOM) return true;   // 3-24: 대환란의징조
  if (op === 'move_card' && target === 'enemy_field_unit_1' && value === 'to=상대방 덱 맨 위') return true;   // 3-23: 리콜
  if (op === 'create_card' && target === 'ally_discard_pile' && BONES.test(value)) return cardArg('card=스켈톤', 'U') ? true : 'value';   // 3-23: 고대유골발견
  if (op === 'equip_card' && target === 'ally_field_unit_1' && HANDEQ.test(value)) return true;   // 3-23: 군수물자보급
  if (op === 'equip_card' && target === 'ally_field_unit_2' && COPYITEM.test(value)) return true;   // 3-23: 장비제작
  if (target === 'all_enemies' && op === 'set_stats' && value === FIREDUST) return parseDuration(dur) ? true : 'duration';   // 3-23: 불의가루
  if (target === 'all_enemies' && op === 'set_stats' && value === 'hp=1' && row[1] === TOPHP) return parseDuration(dur) ? true : 'duration';   // 3-23: 콜라이트닝 1행
  if (target === 'all_enemies' && op === 'deal_damage' && TOPHP_DMG.test(value)) return true;   // 3-23: 콜라이트닝 2행
  if (op === 'create_card' && target === 'ally_empty_slot' && MAKE_MAGICS.test(value)) return cardArg('card=' + value.match(MAKE_MAGICS)[1], 'M') ? true : 'value';   // 3-23: 블리자드스톰
  if (op === 'modify_stats' && target === 'equipped_unit' && ITEMV.test(value)) return parseDuration(dur)?.until === 'perm' ? true : 'duration';   // 3-21: 소드포징
  if (op === 'create_card' && target === 'last_ally_field_unit' && value === BREED) return true;   // 3-20: 종족번식
  if (op === 'create_card' && target === 'next_enemy_field_unit' && FOE_MAGIC.test(value)) return cardArg('card=' + value.match(FOE_MAGIC)[1], 'M') ? true : 'value';   // 3-20: 천계의심판
  if (!TARGETS.has(target)) return undefined;
  if (SYM_OPS.has(op)) return symParse(op, value) ? (symDur(dur) ? true : 'duration') : 'value';   // 3-11
  if (op === 'move_card' && (MAGIC_BOUNCE.test(value) || MAGIC_REVIVE.test(value))) return true;   // 3-19: 적 필드 마법1을 적 핸드로
  if (op === 'destroy' && /^(count=all|target=(아군|적군?) 필드 유닛\s?1|count=아군 파괴 유닛 수)$/.test(value)) return true;
  if (op==='destroy'&&levelList(value)) return true;
  if (statPair(row)) return true;
  if (op === 'swap_stats') return SWAP.test(value) ? (parseDuration(dur) ? true : 'duration') : 'value';
  if(op==='modify_coin'&&coinCountParts(value,true))return row[0]==='activated'&&dur==='n_turns:1'?true:'duration';
  if (limitedEffect(row)||orderedDamage(row)) return true;
  if (magicValue(op, value)) return (op === 'deal_damage' || parseDuration(dur)) ? true : 'duration';
  return undefined;
}
// 실행: 처리했으면 앞 단계 결과 {ok, n, killed}, 아니면 null
// 소각장 맨 위 카드(지금 쓰는 마법 자신은 빼고)
const graveTop = (S, P, src) => { let i = P.grave.length - 1; if (i >= 0 && src && P.grave[i].id === src && S.cards[src] && S.cards[src].t === 'M') i--; return P.grave[i]; };
const nextMagic = c => { const x = c.mslot == null ? null : c.me.field[c.mslot + 1]; return x && x.kind === 'M' ? x : null; };
const FIREDUST = 'hp=각 대상 유닛의 DP;filter=AP<자신의 레벨';   // 3-23 불의가루
const TOPHP = '적 필드 최고 HP 유닛 1', TOPHP_DMG = /^damage=최고 HP 유닛 HP 감소량; 대상 수=아군 필드 빈공간 수-1; 최고 HP 대상 제외;type=physical$/;
const JIHAD = 'N=max(0, 아군 핸드 카드 수 - 아군 필드 유닛 수);대상=적군 필드 유닛 앞에서 N장;damage=각각 N(HP)';
const HIDEV = 'damage=아군 핸드 유닛 레벨 합;order=AP→DP→HP', BONES = /^card=스켈톤;count=아군 소각장 지형 수\+2;to=아군 소각장 맨 위$/;
const DONGTI = /^count=1;card_by_enemy_field_count=1:객귀;2-3:원귀;4-5:혼백;to=다음 위치$/;
const HAWK = /^card=([^;]+);count=\(적군 덱 수-아군 덱 수\)\*적군 필드 유닛 수;to=맨 뒤;action=가능$/;
const MAGEV = /^damage=아군 필드 (\S+) 소속 유닛 수×(\d+);order=적군 필드 앞에서부터$/;
const POWNAME = 'n=아군 필드 빈 칸 수;damage=적군 필드 앞에서 n장의 이름 글자 수 합;order=적군 1부터 DP→HP 단계별 소진';
// 3-24: 합계 피해를 적 필드 1번 유닛부터 채우고 남으면 다음 유닛으로(거스트윈드 방식). order: 'AP→DP→HP' 또는 'DP→HP'. 한 유닛이 받는 최대 = 깎일 수 있는 AP(+)DP+HP, ★·▲ HP 유닛은 전부 받음
function pooledDamage(S, H, foe, total, order, ctx, eid) {
  let rem = total, n = 0, killed = 0;
  const lim = (u, k) => (symOf(u, k) === '★' || symOf(u, k) === '▲' ? 0 : Math.max(0, H.stat(u, k)));
  for (const u of foe.field.filter(x => x && x.kind === 'U')) {
    if (rem <= 0) break;
    const cap = (order === 'DP→HP' ? 0 : lim(u, 'ap')) + lim(u, 'dp') + (hpProtected(u) ? Infinity : Math.max(0, H.stat(u, 'hp') + Math.min(0, H.stat(u, 'dp'))));
    const take = Math.min(rem, cap); rem -= take; n++;
    apply(S, H, u, 'deal_damage', `damage=${take};order=${order}`, 'instant', { ...ctx, eid0: eid }); if (foe.field[u.slot] !== u) killed++;
  }
  return { ok: true, n, killed };
}
const POISON = 'ap=1;dp=0;hp=1;count=아군 치명기술 보유 유닛 수;from=적 필드 맨 앞부터';
const CROSS = 'damage=각 유닛의 AP;type=physical;pairing=같은 자리끼리 서로 동시에;count=min(아군·적군 유닛 수)';
const DOOM = 'damage=6;order=AP→DP→HP;count=아군 핸드 빈공간 수';
const GUST = 'total=12;order=AP→DP→HP;from=적 필드 유닛 1부터, 남은 데미지는 다음 유닛으로';
const GFILT = /^(.+?);filter=아군 필드 (\S+) (종족|소속) 유닛$/;
const H0 = (c, u) => c.H.stat(u, 'hp');
const HANDEQ = /^card=아군 핸드 아이템 1;from=ally_hand$/;
const COPYITEM = /^card=아군 유닛 1의 장착 아이템 복사본$/;
const COPYKILL = /^card=파괴된 아군 유닛 복사본;count=(\d+)$/;
const MAKE_MAGICS = /^card=([^;]+);count=아군 필드 빈 공간 수;to=(다음 위치|next_location)$/;
const COPY_MAGIC = /^card=아군 필드 다음 위치의 마법 복사본;count=1;to=next_location$/;
// 3-21: 아이템 수치 영구 증가(소드포징). 아이템이 주는 공/방/체가 +N → 유닛 능력치에 +N, 그 아이템이 있는 동안만(아이템이 바뀌면 사라짐). Claude 판단
const ITEMV = /^item_(ap|dp|hp)=[+\-]\d+(;item_(ap|dp|hp)=[+\-]\d+)*$/;
const itemBoost = (u, value) => { if (!u.item) return 0; for (const p of value.split(';')) { const [k, v] = p.split('='); u.mods.push({ s: k.slice(5), d: +v, until: 'perm', src: u.item.id }); } return 1; };
const BREED = 'card=두번째 위치 유닛 복사본;count=1;to=맨 뒤';
// 종족번식(M00192, 사용자 확정 12-19): 칸이 딱 붙은(번호 연속) 동일 유닛 둘 → 앞에서부터 첫 쌍의 두 번째 유닛 기준. 동일 = 같은 카드(Claude 판단: 카드 ID가 같음)
const adjSame = c => { const F = c.me.field; for (let i = 0; i + 1 < F.length; i++) if (F[i] && F[i + 1] && F[i].kind === 'U' && F[i + 1].kind === 'U' && F[i].card.id === F[i + 1].card.id) return F[i + 1]; return null; };
const SAND = /^add_to_top=([^;]+);count=아군 프론트필드 빈 공간 수$/;
const FOE_MAGIC = /^card=([^;]+);count=1;to=적 필드 다음 위치$/;
const THROW_AP = /^amount=아군 첫 장비능력 유닛 AP;targets=적 맨앞·맨뒤;type=방체 단계별$/;
const VANISH = /^condition=양 진영 필드 마법 카드 수≥양 진영 필드 유닛 수;from=양 진영 필드 카드 전체;to=각 소유자 소각장$/;
const MAGIC_BOUNCE = /^card=적 필드 마법1;to=적 핸드 빈공간$/, MAGIC_REVIVE = /^from=아군 소각장 맨 위;to=아군 필드 맨 뒤;count=1$/;
// 공통 소각장 회수: 종류·속성·최대수가 명확한 형태만 지원한다.
function zoneTransfer(row) {
  const [tr,cond,target,op,value,dur]=row;
  if(tr!=='activated'||target!=='ally_discard_pile'||op!=='move_card'||dur!=='instant')return null;
  const a=cond.replace(/\s+/g,'').match(/^아군핸드빈공간;최대(\d+)장;(유닛|지형|아이템|마법)카드$/),
        b=value.replace(/\s+/g,'').match(/^to=ally_hand;count=min\((\d+),핸드빈공간수\);order=소각장아래부터$/);
  const types={유닛:'U',지형:'L',아이템:'I',마법:'M'};
  if(a&&b&&a[1]===b[1])return {count:+a[1],type:types[a[2]]};
  const c=cond.replace(/\s+/g,'').match(new RegExp('^아군소각장에'+AT+'속성(유닛|지형|아이템|마법)존재$')),
        d=value.replace(/\s+/g,'').match(new RegExp('^card='+AT+'속성(유닛|지형|아이템|마법)1;from=소각장;to=아군핸드빈공간$'));
  if(c&&d&&c[1]===d[1]&&c[2]===d[2])return {count:1,type:types[c[2]],at:c[1]};
  return null;
}
function runZoneTransfer(S,H,c,row) {
  const p=zoneTransfer(row);if(!p)return null;let n=0;
  const P=c.me,excluded=c.sourceCard;
  for(let i=0;i<P.grave.length&&n<p.count&&!handFull(P);){
    const x=P.grave[i],d=S.cards[x.id];if(x===excluded||d?.t!==p.type||p.at&&d.at!==p.at){i++;continue;}
    P.grave.splice(i,1);handAdd(P,x);H.ev({e:'toHand',p:P.i,id:x.id});n++;
  }
  return {ok:true,n,killed:0};
}
// 서로 다른 카드를 같은 연산으로 처리한다. 정의된 조건·대상·지속·값 형태만 허용한다.
function statusEndEquip(row){
  const [tr,cond,target,op,value,dur]=row;
  if(tr!=='on_status_end'||target!=='self'||op!=='equip_card'||dur!=='instant'||!GROUPS?.fx)return null;
  const a=cond.match(/^([^;]+?) 상태 해제$/),b=value.match(/^([^();]+?) \((○+); AP([+-]?\d+)\/DP([+-]?\d+)\/HP([+-]?\d+)\)$/);
  if(!a||!b)return null;
  const id=cardArg('item='+b[1],'I'),d=GROUPS.src[id];
  if(!d||d.cost?.t!==b[2].length||Object.values(d.cost.a||{}).some(v=>v))return null;
  const r=(GROUPS.fx[id]||[]).filter(x=>x[0]==='passive'&&!x[1]&&x[2]==='equipped_unit'&&x[3]==='modify_stats'&&x[5]==='while_equipped');
  if(r.length!==1)return null;
  const v=parseStatValue(r[0][4]);if(!v||STATS.some((k,i)=>(v[k]?.v||0)!==+b[i+3]||v[k]&&v[k].op==='='))return null;
  return {name:ST(a[1]),id,stats:r[0][4]};
}
function duplicateStatusItem(row,rows){
  if(row[0]!=='passive'||row[2]!=='equipped_unit'||row[3]!=='modify_stats'||row[5]!=='while_equipped')return false;
  return rows.some(x=>{const p=statusEndEquip(x);return p&&x[6]===row[6]&&row[1]===GROUPS.src[p.id].n+' 장착'&&row[4]===p.stats;});
}
// 현재 발동 중인 인첸트의 잔여 턴만 사용한다. 카드 기본 유지턴과 구분. 깐 사람은 안 따짐(상대 필드에 까는 카드는 깐 사람과 칸 주인이 다름).
function slotEnchantKeep(S,u,owner,src){
  const e=S.players[u.owner].ench[u.slot]?.at(-1);
  return e&&e.card.id===src&&Number.isInteger(e.keep)&&e.keep>0?e.keep:null;
}
// 3-34: 유닛 한 장을 핸드·덱·필드 뒤로 옮기는 단순 이동. 표에 적힌 값만 지원(문구를 넓게 해석하지 않음).
const MOVE_ALLY1 = {
  'to=아군 핸드 빈 공간':'hand', '아군 핸드로 이동':'hand', '아군 핸드 빈공간1':'hand', '아군 핸드 빈공간':'hand',
  'to=적 핸드':'foeHand', '적 핸드 빈공간1':'foeHand', '아군 덱 맨 아래':'deckBottom',
  'from=아군 필드 유닛1;to=아군 필드 맨 뒤':'back', '아군 필드 맨 뒤; 행동가능':'backReady',
};
function simpleMove(row) {
  const [tr, cond, target, op, value, dur] = row;
  if (op !== 'move_card' || cond || dur !== 'instant') return null;
  if (tr === 'activated' && target === 'ally_field_unit_1') return MOVE_ALLY1[value] || null;
  if (tr === 'on_enchant' && target === 'slot_unit' && value === 'to=아군 덱 맨 위') return 'deckTop';
  return null;
}
function runSimpleMove(S, H, to, u) {
  const no = { ok: false, n: 0, killed: 0 }; if (!u || u.kind !== 'U') return no;
  const P = S.players[u.owner], F = P.field; if (F[u.slot] !== u) return no;
  if (to === 'back' || to === 'backReady') {
    const last = F.findLastIndex(Boolean); for (let i = u.slot; i < last; i++) { F[i] = F[i + 1]; if (F[i]) F[i].slot = i; }
    F[last] = u; u.slot = last;
    if (to === 'backReady') { u.acted = false; u.st = (u.st || []).filter(x => x.name !== '행동불능'); }
  } else {
    const D = to === 'foeHand' ? S.players[1 - u.owner] : P;
    if ((to === 'hand' || to === 'foeHand') && handFull(D)) return no;      // 핸드가 가득 차면 그대로(추정)
    F[u.slot] = null;
    if (u.item) { P.grave.push(u.item); H.ev({ e: 'itemGone', p: P.i, id: u.item.id }); }   // 장착 아이템은 주인 소각장(추정)
    const h = { id: u.card.id, k: S.uid++ };
    if (to === 'deckTop') D.deck.unshift(h); else if (to === 'deckBottom') D.deck.push(h); else handAdd(D, h);
    H.ev({ e: to.startsWith('deck') ? 'toDeck' : 'bounce', p: D.i, id: h.id });
  }
  synergy(S, null); return { ok: true, n: 1, killed: 0 };
}
function boardAction(row) {
  const [trigger, cond, target, op, value, dur] = row;
  if (simpleMove(row)) return 'simpleMove';
  if(trigger==='activated'&&target==='enemy_player'&&op==='remove_soul'&&dur==='instant'){
    if(!cond&&/^type=무소울;count=-\d+;when=next_turn$/.test(value))return 'enemyNextNeutralFixed';
    if(cond==='감소량=적 핸드 유닛 중 최고 유지비'&&value==='type=무소울;count=-(적 핸드 최고 유지비);when=next_turn')return 'enemyNextNeutralUpkeep';
    if(!cond&&value==='type=무소울;count=-(이름 글자 수가 적군 지형1과 같은 적군 지형 수);when=next_turn')return 'enemyNextNeutralLandName';
  }
  if(trigger==='on_enchant'){
    if(target==='ally_hand_card_one'&&op==='modify_level'&&cond==='슬롯 마법이 불 속성'&&value==='level=-이 인첸트 유지턴;pick=불 마법1'&&dur==='hand_then_1turn')return 'slotKeepFireHandCut';
    if(target==='enemy_field_unit_1'&&op==='destroy'&&cond==='|슬롯 레벨-유지턴| ≥ 적1 이름수'&&!value&&dur==='instant')return 'slotKeepNameKill';
    if(target==='slot_unit'&&op==='transform_card'&&cond==='아군 1번 슬롯에 인첸트; 슬롯 유소울 ≥ 이 인첸트 유지턴'&&dur==='instant'&&cardArg(value,'U'))return 'slotKeepSoulTransform';
    if(target==='all_enemies'&&op==='apply_status'&&cond==='슬롯 카드와 같은 종류의 적 필드 카드 중 레벨 = 이 인첸트 유지턴'&&value==='status=행동불능'&&dur==='n_turns:1')return 'slotKeepKindStun';
    if(target==='all_enemies'&&op==='deal_damage'&&cond==='슬롯 불; 대상 수=유지턴'&&value==='hp=슬롯 공격코인 수;count=유지턴'&&dur==='instant')return 'slotKeepFireCoinDamage';
    if(target==='all_allies'&&op==='modify_stats'&&cond==='슬롯 카드가 유닛; 대상 수=아군 필드 카드 수+1-유지턴'&&value==='ap=+유지턴;hp=+유지턴;count=필드 카드 수+1-유지턴'&&dur==='n_turns:1')return 'slotKeepFieldBoost';
    if(target==='slot_unit'&&op==='equip_card'&&cond==='이 인첸트 유지턴 + 아군 백필드 물 지형 수 = 8'&&value==='item=시서펜트갈기'&&dur==='while_equipped'&&cardArg(value,'I'))return 'slotKeepWaterEquip';
    if(target==='slot_unit'&&op==='destroy'&&cond==='DP > 유지턴'&&!value&&dur==='instant')return 'slotKeepDefenseKill';
    if(target==='slot_unit'&&op==='apply_status'&&cond==='슬롯 레벨 ≤ 유지턴+1'&&value==='status=행동불능'&&dur==='n_turns:1')return 'slotKeepLevelStun';
    if(target==='slot_unit'&&op==='apply_status'&&cond==='슬롯 레인져 소속'&&value==='status=중급강화;turns=남은 유지턴'&&dur==='variable_turns')return 'slotKeepRangerBuff';
    if(target==='slot_unit'&&op==='deal_damage'&&!cond&&value==='physical=이 인첸트 유지턴;max=9'&&dur==='instant')return 'slotKeepPhysical';
    if(target==='slot_unit'&&op==='modify_stats'&&cond==='슬롯 카드가 유닛'&&value==='dp=+유지턴;ap=+유지턴×2;hp=+유지턴×2'&&dur==='n_turns:1')return 'slotKeepBoost';
    if(target==='all_enemies'&&op==='deal_damage'&&cond==='대상 수=슬롯 DP'&&value==='hp=유지턴;count=슬롯 DP'&&dur==='instant')return 'slotKeepDefenseDamage';
    if(target==='all_enemies'&&op==='deal_damage'&&cond==='슬롯 드루이드; 대상 수=유지턴'&&value==='hp=적 핸드 드루이드 유닛 수;count=유지턴'&&dur==='instant')return 'slotKeepDruidDamage';
    if(target==='all_enemies'&&op==='modify_stats'&&cond==='유지턴 = 슬롯 레벨; 대상 수=유지턴'&&value==='ap=-유지턴×2;dp=-유지턴×2;count=유지턴'&&dur==='n_turns:1')return 'slotKeepEqualCut';
    if(target==='enemy_field_unit_1'&&op==='destroy'&&cond==='슬롯 길단 소속·아이템 장착'&&value==='pick=레벨 ≤ 아이템 레벨 적 유닛1'&&dur==='instant')return 'slotGuildItemKill';
    if(target==='slot_unit'&&op==='deal_damage'&&cond==='값=|레벨-유지비|'&&value==='hp=|레벨-유지비|'&&dur==='instant')return 'slotUpkeepDifference';
    if(target==='slot_unit'&&op==='modify_stats'&&cond==='슬롯 카드가 유닛; 값=적 백필드 가을의물든숲 수'&&value==='ap=-수;hp=-수'&&dur==='n_turns:1')return 'slotEnemyAutumnCut';
    if(target==='all_allies'&&op==='modify_stats'&&!cond&&value==='ap=-슬롯 레벨;min=0;exclude=슬롯'&&dur==='n_turns:1')return 'slotAllyApFloor';
    if(target==='slot_unit'&&op==='modify_stats'&&dur==='n_turns:1'&&((cond==='노블 소속'&&value==='hp=+5')||(cond==='노블 아님'&&value==='hp=+3')))return 'slotNobleBoost';
    if(target==='slot_unit'&&op==='modify_stats'&&!cond&&value==='능력별(장비 AP/마법 DP/야수 HP)=-아군 핸드 수'&&dur==='n_turns:1')return 'slotAbilityHandCut';
    if(target==='all_enemies'&&op==='modify_stats'&&cond==='슬롯 유닛; 이름수가 같은 적 필드 유닛'&&value==='ap=-메마른대지 수;dp=-ceil(수/2)'&&dur==='n_turns:1')return 'slotNameLandCut';
    if(target==='slot_unit'&&op==='modify_stats'&&!cond&&value==='ap=+(6-이름수);hp=+(6-이름수)'&&dur==='n_turns:1')return 'slotNameLengthBoost';
    if(target==='slot_unit'&&op==='modify_stats'&&cond==='슬롯 버드'&&value==='ap=+아군 핸드 수;hp=+아군 핸드 빈공간'&&dur==='n_turns:1')return 'slotBirdHandBoost';
    if(target==='slot_unit'&&op==='modify_stats'&&cond==='슬롯 레벨 > 아이템 레벨'&&value==='ap=+아이템 레벨;hp=+아이템 레벨'&&dur==='n_turns:1')return 'slotItemLevelBoost';
    if(target==='all_allies'&&op==='modify_stats'&&cond==='슬롯 카드가 마법; 대상 수=마법 레벨'&&value==='ap=-적 핸드 수;dp=-적 핸드 수;count=마법 레벨'&&dur==='n_turns:1')return 'slotMagicHandCountCut';
    if(target==='ally_field_unit_1'&&op==='modify_stats'&&cond==='슬롯 카드가 마법'&&value==='ap=-마법 레벨;hp=-마법 레벨'&&dur==='n_turns:1')return 'slotMagicFirstCut';
    if(target==='enemy_field_unit_1'&&op==='modify_stats'&&cond==='슬롯 불 장비'&&value==='hp=-슬롯 유지비'&&dur==='n_turns:1')return 'slotFireUpkeepCut';
    if(target==='slot_unit'&&op==='modify_stats'&&cond==='슬롯 금속'&&value==='ap=+(핸드 아이템+1);hp=+(같음)'&&dur==='n_turns:1')return 'slotMetalItemBoost';
    if(target==='all_enemies'&&op==='modify_stats'&&cond==='슬롯 DP ≥1; 아군 필드 유닛 ≥1'&&value==='ap=+슬롯 DP;dp=+슬롯 DP'&&dur==='n_turns:1')return 'slotDefenseBoost';
    if(target==='enemy_field_unit_1'&&op==='equip_card'&&cond==='이름수가 슬롯 유닛과 같은 적 필드 유닛1'&&dur==='while_equipped'&&cardArg(value,'I'))return 'slotNameEquip';
    if(target==='slot_unit'&&op==='equip_card'&&dur==='while_equipped'&&['슬롯 유닛이 자이언트 종족; 공격턴','슬롯 유닛이 자이언트 종족; 방어턴','슬롯 유닛이 샌드 소속'].includes(cond)&&cardArg(value,'I'))return 'slotRaceEquip';
    if(target==='slot_unit'&&cond==='슬롯 암흑 유닛; 1~2 스컬건틀릿 / 3~4 스컬윙아머 / 5+ 스컬오닉스'&&['스컬건틀렛','스컬윙아머','스컬오닉스'].every(n=>cardArg(n,'I'))&&((op==='equip_card'&&value==='item=레벨별 스컬 아이템'&&dur==='while_equipped')||(op==='apply_status'&&value==='status=데스'&&dur==='n_turns:3')))return 'slotSkullEquip';
    if(op==='equip_card'&&dur==='while_equipped'&&cardArg('저주과','I')&&((target==='enemy_field_unit_1'&&cond==='슬롯 카드가 마법'&&value==='item=저주과;pick=아이템 미장착 적 유닛1')||(target==='ally_field_unit_1'&&cond==='슬롯 카드가 유닛'&&value==='item=저주과;pick=아이템 미장착 아군 유닛1')))return 'slotFruitEquip';
    if(target==='ally_backfield_terrain'&&op==='transform_card'&&cond==='슬롯 유닛과 다른 속성의 아군 백필드 지형'&&value==='card=메마른대지;count=1'&&dur==='instant'&&cardArg('메마른대지','L'))return 'slotDifferentLand';
    if(target==='slot_card'&&op==='destroy'&&cond==='아군 핸드에 슬롯 카드와 같은 레벨 카드 있음'&&!value&&dur==='instant')return 'slotHandMatchKill';
    if(target==='all_allies'&&op==='apply_status'&&cond==='레벨 ≥ 슬롯 마법 레벨'&&value==='status=행동불능'&&dur==='n_turns:1')return 'slotMagicLevelStun';
    if(target==='ally_hand_all'&&op==='transform_card'&&cond==='슬롯 카드가 마법; 슬롯 마법과 같은 레벨'&&value==='card=창공;pick=핸드 1,2'&&dur==='instant'&&cardArg('창공','L'))return 'slotSkyHand';
    if(target==='slot_unit'&&op==='destroy'&&!cond&&value==='also=아군 핸드·필드 동일 유닛'&&dur==='instant')return 'slotDuplicateKill';
    if(target==='slot_unit'&&op==='destroy'&&cond==='아군 1번 슬롯에 인첸트'&&!value&&dur==='instant')return 'slotOwnEnchantKill';
    if(target==='all_enemies'&&op==='modify_stats'&&cond==='아군 1번 슬롯에 인첸트'&&value==='ap=+슬롯 레벨;hp=+슬롯 레벨'&&dur==='n_turns:1')return 'slotOwnEnchantEnemyBoost';
    if(target==='slot_unit'&&op==='modify_stats'&&cond==='아군 1번 슬롯에 인첸트'&&value==='ap=dp=hp=+필드 마법 수×2'&&dur==='n_turns:1')return 'slotOwnEnchantMagicBoost';
    if(target==='slot_unit'&&op==='transform_card'&&dur==='instant'&&cardArg(value,'U')&&['적 1번 슬롯 맨 위가 크리스타타워','적 1번 슬롯 맨 위가 크리스탈타워','슬롯 유닛이 아이템 장착'].includes(cond))return 'slotUnitConditionalTransform';
    if(target==='slot_unit'&&op==='modify_stats'&&!cond&&value==='ap=+ceil(턴 일의자리/2);hp=+ceil(턴 일의자리/2)'&&dur==='n_turns:1')return 'slotHalfTurn';
    if(/^ally_field_unit_[12]$/.test(target)&&op==='modify_stats'&&cond==='슬롯 카드가 마법'&&value==='ap=-슬롯 마법 레벨;dp=-슬롯 마법 레벨'&&dur==='n_turns:1')return 'slotOrdinalMagicCut';
    if(target==='all_allies'&&op==='modify_stats'&&dur==='n_turns:1'&&((cond==='슬롯 카드가 유닛'&&value==='hp=-슬롯 킬수')||(cond==='슬롯 카드가 마법'&&value==='ap=-슬롯 마법 레벨')))return 'slotKindCut';
    if(target==='all_enemies'&&op==='modify_stats'&&cond==='대상 수=슬롯 숲 유소울 수'&&value==='ap=-슬롯 무소울;dp=-슬롯 무소울;count=슬롯 숲 유소울'&&dur==='n_turns:1')return 'slotForestCut';
    if(target==='all_allies'&&op==='modify_stats'&&cond==='값=슬롯 빛 유소울'&&value==='ap=+슬롯 빛유소울;hp=+슬롯 빛유소울;exclude=슬롯'&&dur==='n_turns:1')return 'slotLightBoost';
    if(target==='slot_unit'&&op==='move_card'&&dur==='instant'&&((cond==='자신보다 레벨 높고 능력 같은 아군 필드 유닛1'&&value==='swap_with=조건 맞는 아군 필드 유닛1')||(!cond&&value==='swap_with=아군 필드 최고 AP 유닛1')))return 'slotAllySwap';
    if(target==='ally_hand_all'&&op==='create_card'&&cond==='수=슬롯 유닛 불 유소울 수'&&value==='card=산불;count=슬롯 불유소울 수'&&dur==='instant'&&cardArg('산불','M'))return 'slotFireHand';
    if(target==='enemy_field_unit_1'&&op==='modify_stats'&&cond==='슬롯 유닛이 물속성'&&value==='dp=-슬롯 유닛 HP'&&dur==='n_turns:1')return 'slotWaterDefenseCut';
    if(target==='slot_unit'&&op==='deal_damage'&&!cond&&value==='staged=킬수×레벨'&&dur==='instant')return 'slotKillLevelDamage';
    if(target==='all_enemies'&&op==='modify_stats'&&!cond&&value==='ap=+슬롯AP;dp=+슬롯DP;hp=+슬롯HP;scope=아이템 장착 유닛'&&dur==='n_turns:1')return 'slotEquippedBoost';
    if(target==='slot_card'&&op==='destroy'&&cond==='적 1번 슬롯 맨 위가 대지의주머니; 슬롯 카드가 마법'&&!value&&dur==='instant')return 'slotPouchKill';
    if(target==='slot_unit'&&op==='set_stats'&&cond==='공방체 중 턴 십의자리 또는 일의자리와 같은 수치'&&value==='matching_stats=0'&&dur==='n_turns:1')return 'slotMatchingDigits';
    if(target==='slot_unit'&&op==='set_stats'&&cond==='슬롯 유닛이 엘프 종족'&&value==='ap=hp=아군 백필드 맨 뒤 넝쿨숲 슬롯 번호'&&dur==='n_turns:1')return 'slotElfVine';
    if(target==='slot_unit'&&op==='modify_stats'&&cond==='값=같은 종족 또는 소속인 아군 핸드+필드 유닛 수(자신 제외)'&&value==='ap=+해당 수;hp=+해당 수'&&dur==='n_turns:1')return 'slotKinBoost';
    if(target==='enemy_empty_slot'&&op==='create_card'&&cond==='수=2-슬롯 유닛 DP'&&value==='card=낙석;count=2-슬롯 DP;to=적 핸드 빈공간'&&dur==='instant'&&cardArg('낙석','M'))return 'slotRockHand';
    if(target==='enemy_field_unit_1'&&op==='deal_damage'&&cond==='슬롯 유닛이 야수; 적 1번 슬롯이 유닛'&&value==='staged=슬롯 유닛 AP'&&dur==='instant')return 'slotBeastDamage';
    if(target==='enemy_field_unit_1'&&op==='deal_damage'&&cond==='슬롯 유닛이 아이템 장착'&&value==='hp=슬롯 AP×킬수'&&dur==='instant')return 'slotKillDamage';
    if(target==='slot_unit'&&op==='destroy'&&!value&&dur==='instant'&&cond==='공방체에 기호 있음')return 'slotSymbolKill';
    if(target==='slot_unit'&&op==='destroy'&&!value&&dur==='instant'&&cond==='적 1번 슬롯 맨 위 인첸트가 축복의초상화')return 'slotPortraitKill';
    if(['all_allies','all_enemies'].includes(target)&&op==='apply_status'&&value==='status=행동불능'&&dur==='n_turns:1'&&['HP ≥ 슬롯 유닛 HP+5','레벨이 슬롯 유닛과 같음'].includes(cond))return 'slotCompareStun';
    if(target==='all_allies'&&op==='apply_status'&&value==='status=행동불능'&&dur==='n_turns:1'&&cond==='슬롯 유닛 제외; 레벨 ≤ 슬롯 유닛 레벨')return 'slotCompareStun';
    if(target==='slot_unit'&&op==='equip_card'&&cond==='슬롯 유닛 아이템 미장착'&&dur==='while_equipped'&&cardArg(value,'I'))return 'slotEmptyEquip';
    if(target==='all_enemies'&&op==='modify_stats'&&!cond&&value==='ap=-슬롯 레벨;dp=-슬롯 레벨'&&dur==='n_turns:1')return 'slotLevelEnemyCut';
    if(/^enemy_field_unit_[1-3]$/.test(target)&&op==='modify_stats'&&dur==='n_turns:1'&&cond==='각 적 유닛 레벨 ≤ 슬롯 유닛 레벨'&&value==='ap=-(슬롯 레벨-대상 레벨)')return 'slotOrdinalCut';
    if(/^enemy_field_unit_[12]$/.test(target)&&op==='set_stats'&&dur==='n_turns:1'&&!cond&&value==='ap=슬롯AP;dp=슬롯DP;hp=슬롯HP')return 'slotOrdinalCopy';
    if(/^enemy_field_unit_[1-3]$/.test(target)&&op==='modify_stats'&&dur==='n_turns:1'&&cond==='슬롯 카드가 마법'&&value==='ap=+슬롯 마법 레벨;hp=+슬롯 마법 레벨')return 'slotOrdinalMagic';
    if(/^ally_field_unit_[12]$/.test(target)&&op==='modify_stats'&&dur==='n_turns:1'&&cond==='슬롯 카드가 마법'&&value==='hp=+슬롯 마법 유소울 수;ap=+슬롯 마법 무소울 수')return 'slotOrdinalSouls';
    if(target==='slot_unit'&&((op==='destroy'&&cond==='슬롯 유닛 레벨 1~2'&&!value&&dur==='instant')||(op==='apply_status'&&cond==='슬롯 유닛 레벨 3~4'&&value==='status=행동불능'&&dur==='n_turns:1')))return 'slotLevelGate';
    if(target==='slot_unit'&&op==='deal_damage'&&!cond&&value==='hp=적 소각장 지형 수'&&dur==='instant')return 'slotGraveLandDamage';
    if(target==='own_player'&&op==='generate_soul'&&cond==='슬롯 카드가 마법'&&value==='type=물소울;count=+슬롯 마법 유소울 수;when=next_turn'&&dur==='n_turns:1')return 'slotMagicColoredSoul';
    if(target==='slot_unit'&&op==='set_stats'&&!cond&&value==='dp=턴 십의자리;hp=턴 일의자리'&&dur==='n_turns:1')return 'slotTurnDigits';
    if(target==='enemy_field_unit_1'&&op==='destroy'&&cond==='슬롯 카드가 마법'&&value==='card=적 필드 마법1'&&dur==='instant'&&row[6]==='X00654')return 'slotEnemyMagicDestroy';
    if(target==='all_allies'&&op==='deal_damage'&&!cond&&value==='physical=슬롯 유닛 AP;exclude=슬롯 유닛'&&dur==='instant')return 'slotOtherPhysical';
    if(target==='slot_card'&&op==='destroy'&&dur==='instant'&&cond==='슬롯 마법 레벨 ≤ 적 백필드 빈공간 수'&&!value)return 'slotMagicBackDestroy';
    if(target==='enemy_hand_all'&&op==='modify_level'&&cond==='적 핸드 카드 중 슬롯 카드와 종류가 같은 것'&&value==='level=-ceil(슬롯 레벨/2);min=1'&&dur==='hand_then_1turn')return 'slotHandLevelCut';
    if(target==='ally_hand_all'&&op==='modify_level'&&cond==='슬롯 카드와 종류가 같은 아군 핸드 카드'&&value==='summon_soul=+1(카드 속성 유소울)'&&dur==='hand_then_1turn')return 'slotHandLevelBoost';
    if(target==='ally_hand_all'&&op==='discard_card'&&cond==='슬롯 카드가 마법; 레벨 < 슬롯 마법 레벨'&&value==='type=마법·유닛;max=3'&&dur==='instant')return 'slotHandDiscard';
    if(target==='all_enemies'&&op==='modify_stats'&&cond==='슬롯이 금속 마법; 유소울 수가 같은 적 필드 유닛'&&value==='ap=-(슬롯 레벨+1);hp=-(슬롯 레벨+1)'&&dur==='n_turns:1')return 'slotMetalSoulCut';
    if(target==='slot_card'&&op==='transform_card'&&dur==='instant'&&['슬롯 마법이 홀수 레벨','슬롯 마법 레벨 ≤3','슬롯 마법 레벨 > 적 핸드 카드 수'].includes(cond)&&cardArg(value,'M'))return 'slotMagicTransform';
    if(target==='slot_card'&&op==='destroy'&&dur==='instant'&&cond==='슬롯 마법 레벨 = 적 핸드 카드 수'&&!value)return 'slotMagicHandDestroy';
    if(target==='enemy_field_unit_1'&&op==='move_card'&&dur==='instant'&&cond==='적 필드 마법1의 이름수 또는 레벨 = 슬롯 유닛'&&value==='card=적 필드 마법1;to=적 핸드 빈공간')return 'slotMagicBounce';
    if(target==='ally_hand_card_one'&&op==='destroy'&&dur==='instant'&&cond==='슬롯에 유닛이 없음'&&value==='count=1')return 'emptySlotDiscard';
    if(target==='slot_unit'&&op==='equip_card'&&dur==='while_equipped'&&cond==='슬롯 유닛이 길단 소속'&&/^item=랜덤\([^()]+\)$/.test(value)&&value.slice(8,-1).split('·').every(x=>cardArg(x,'I')))return 'slotGuildEquip';
    if(target==='own_player'&&op==='generate_soul'&&!cond&&value==='type=빛소울;count=+슬롯 유닛 유소울 수;when=next_turn'&&dur==='n_turns:1')return 'slotColoredSoul';
    if(target==='enemy_field_unit_1'&&op==='modify_stats'&&cond==='적 필드 유닛1 이름수 = 슬롯 유닛 이름수'&&value==='ap=-3;hp=-3'&&dur==='n_turns:1')return 'slotNameCut';
    if(target==='all_allies'&&op==='deal_damage'&&cond==='슬롯 카드가 마법'&&value==='hp=슬롯 마법 레벨'&&dur==='instant')return 'slotMagicHp';
    if(target==='all_allies'&&op==='modify_stats'&&!cond&&value==='ap=-슬롯 유닛 킬수'&&dur==='n_turns:1')return 'slotKillCut';
    if(target==='slot_unit'&&op==='modify_stats'&&!cond&&value==='dp=-적 백필드 파도지대 수;hp=-적 백필드 파도지대 수'&&dur==='n_turns:1')return 'slotWaveCut';
    if(target==='slot_unit'&&op==='modify_stats'&&!cond&&ITEMV.test(value)&&dur==='permanent')return 'slotItemBoost';
    if(target==='slot_unit'&&op==='modify_stats'&&cond==='슬롯 유닛이 일루전 종족'&&value==='ap=+코인수;hp=+코인수'&&dur==='n_turns:1')return 'slotIllusionCoins';
    if(target==='all_allies'&&op==='modify_stats'&&cond==='대상 수=아군 핸드 빈공간 수'&&value==='ap=+슬롯 코인수;count=아군 핸드 빈공간 수'&&dur==='n_turns:1')return 'slotCoinBoost';
    if(target==='all_allies'&&op==='modify_stats'&&cond==='대상 수=슬롯 레벨'&&value==='ap=-슬롯 레벨;dp=-슬롯 레벨;count=슬롯 레벨'&&dur==='n_turns:1')return 'slotLevelCut';
    if(target==='all_enemies'&&op==='modify_stats'&&cond==='대상 수=슬롯 마법 레벨'&&value==='dp=+2;hp=+2;count=슬롯 마법 레벨'&&dur==='n_turns:1')return 'slotMagicBoost';
    if(target==='slot_unit'&&op==='deal_damage'&&!cond&&value==='physical=게임 턴 일의자리수'&&dur==='instant')return 'slotTurnDamage';
    if(target==='slot_unit'&&op==='set_stats'&&cond==='슬롯 유닛 AP와 HP 차이 ≥3'&&value==='ap=1;hp=1'&&dur==='n_turns:1')return 'slotApHpDifference';
  }
  if(statusEndEquip(row))return 'statusEquip';
  if(trigger==='on_status_end'&&dur==='instant'&&target==='ally_hand_card_one'&&op==='discard_card'&&/^[^;]+ 해제$/.test(cond)&&/^아군 핸드 최대 [1-6]장 소각$/.test(value))return 'statusDiscard';
  if(trigger==='activated'&&target==='both_sides'&&op==='apply_status'&&!cond&&value==='status=행동불능;count=상대 핸드 지형 수;targets=아군·적군 필드 유닛'&&dur==='n_turns:1')return 'terrainStun';
  if(trigger==='activated'&&target==='all_allies'&&op==='modify_stats'&&cond==='야수능력'&&value==='ap=+(아군 야수 유닛 수);step=-1;order=필드 앞에서부터'&&dur==='n_turns:1')return 'beastStep';
  if(trigger==='activated'&&target==='ally_hand_all'&&op==='modify_stats'&&!cond&&value==='ap=+1;hp=+1'&&dur==='hand_then_1turn')return null;
  if(trigger==='activated'&&target==='enemy_hand_all'&&op==='transform_card'&&cond==='적군 핸드 마법;무속성 마법 제외'&&value==='암흑=라이프드레인;불=파이어월;물=눈보라;숲=함정;금속=백일몽;대지=모래지옥;빛=홀리힐;이벤트=마법눈덩이'&&dur==='permanent'&&value.split(';').every(x=>cardArg(x.split('=')[1],'M')))return 'attributeMagic';
  if(trigger==='activated'&&target==='all_allies'&&op==='apply_status'&&!cond&&value==='status=행동불능;target=아군 필드 마법 카드'&&dur==='n_turns:1')return 'magicStun';
  if(trigger==='activated'&&target==='next_enemy_field_unit'&&op==='modify_stats'&&!cond&&value==='ap=-(바로 앞 적 유닛의 마법 쓰기 전 HP) 를 각 적 유닛에게(맨 앞 유닛 제외); 모든 적 유닛 동시 계산'&&dur==='n_turns:1')return 'chainAp';
  if(trigger==='activated'&&dur==='n_turns:1'){
    if(op==='modify_stats'&&target==='all_enemies'&&cond==='적군 필드에 킬 수 1 이상인 유닛 존재'&&value==='ap=-2;dp=-2;hp=-1')return 'killGateDebuff';
    if(op==='apply_status'&&target==='all_enemies'&&cond==='적군 유닛 레벨≥4; HP>AP'&&value==='status=행동불능')return 'largeHpStun';
    if(op==='set_stats'&&target==='both_sides'&&cond==='아군·적군 아이템 미착용 유닛'&&value==='양 진영 각 대상의 DP=자신의 AP')return 'noItemDefense';
    if(op==='set_symbol'&&target==='all_allies'&&cond==='아군 필드 마법 유닛 전체'&&value==='dp=★3')return 'magicDefense';
  }
  if(trigger==='activated'&&dur==='n_turns:1'&&target==='all_enemies'){
    if(op==='set_stats'&&cond==='적군 HP ≥ 5'&&value==='hp=floor(현재 HP/2)')return 'halfEnemyHp';
    if(op==='modify_stats'&&!cond&&value==='ap/dp=-(특수기술 보유 적군 필드 유닛 수)')return 'skillCountDebuff';
    if(op==='modify_stats'&&cond==='피해량=적군 핸드 최고 레벨 마법 카드 레벨'&&value==='hp=-(적군 핸드 최고 레벨 마법 카드 레벨)')return 'handMagicHp';
    if(op==='modify_stats'&&!cond&&value==='ap=-(해당 유닛 앞 슬롯 전체 카드 레벨 합);hp=-(해당 유닛 앞 슬롯 전체 카드 레벨 합);filter=배틀 필드 마법 제외')return 'prefixLevelDebuff';
    if(op==='set_stats'&&cond==='적군 필드 유닛 레벨≥6'&&value==='ap=0;dp=0')return 'highLevelZero';
  }
  if(trigger==='activated'&&dur==='n_turns:1'&&op==='apply_status'){
    if(target==='slot_unit'&&cond==='슬롯 번호=아군 남은 무소울 수'&&value==='side=적군;status=행동불능')return 'soulSlotStun';
    if(target==='last_enemy_field_unit'&&cond==='적군 필드 맨 뒤 유닛'&&value==='status=행동불능')return 'lastStun';
  }
  if(trigger==='activated'&&dur==='n_turns:1'&&op==='modify_stats'&&target==='all_allies'&&!cond&&value==='ap=+아군 소각장 맨 위 카드 레벨;hp=+동일 수;filter=아군 필드 흡혈 유닛')return 'graveVampireBoost';
  if(trigger==='activated'&&dur==='while_equipped'&&op==='equip_card'&&target==='all_allies'&&cond==='리자드종족'&&/^card=[^;]+;filter=리자드 종족 유닛$/.test(value)&&cardArg(value.split(';')[0],'I'))return 'lizardEquip';
  if(trigger==='activated'&&dur==='n_turns:1'&&op==='set_symbol'&&target==='all_enemies'&&cond==='적군 레벨 ≤ 첫번째 아군 야수 레벨'&&value==='ap=★0')return 'beastLevelSymbol';
  if(trigger==='activated'&&dur==='n_turns:1'){
    if(target==='enemy_field_unit_1'&&op==='modify_stats'&&cond==='아군 필드 유닛1 빛속성 장비유닛'&&value==='ap=-(아군 빛속성 지형 수 절반(올림));dp=-(아군 빛속성 지형 수 절반(올림));count=아군 유닛 AP 절반(올림)')return 'lightEquipDebuff';
    if(target==='all_enemies'&&op==='set_stats'&&!cond&&value==='ap=1;hp=1;count=조롱공격 조커 유닛 수')return 'jokerTaunt';
    if(target==='all_enemies'&&op==='modify_stats'&&!cond&&value==='ap=-(특수기술 보유 적 유닛 수)')return 'skillApCut';
    if(target==='ally_field_unit_1'&&op==='modify_stats'&&!cond&&value==='ap=+(감소된 AP);hp=+(감소된 AP)')return 'earthCutBoost';
    if(target==='all_allies'&&op==='modify_coin'&&!cond&&value==='coin_rate=+(파괴 마법 레벨×5%)')return 'destroyedMagicCoin';
  }
  if(trigger==='activated'&&dur==='n_turns:3'&&op==='apply_status'&&target==='all_allies'&&!cond&&value==='status=중급강화;count=방패강타 카드 수+1')return 'guardBoost';
  if(trigger==='activated'&&dur==='while_equipped'&&op==='equip_card'&&target==='ally_field_unit_1'&&cond==='앞 단계에서 핸드 아이템 파괴 후'&&cardArg(value,'I'))return 'afterItemEquip';
  if(trigger==='activated'&&dur==='n_turns:1'){
    if(op==='modify_stats'&&target==='slot_unit'&&cond==='대상 순번=현재 턴 수;피해량=턴 일의 자리 수'&&value==='side=적군;hp=-(턴 일의 자리 수)')return 'turnIndexHp';
    if(op==='set_stats'&&target==='all_enemies'&&!cond&&value==='ap=1;hp=1;count=치명공격 보유 아군 유닛 수')return 'lethalCountSet';
  }
  if(trigger==='activated'&&dur==='while_equipped'&&op==='equip_card'&&target==='ally_field_unit_1'&&cond==='아군 필드 유닛 수=1; 해당 유닛 크룩스교국 소속'&&cardArg(value,'I'))return 'singleCruxEquip';
  if(trigger==='activated'&&dur==='permanent'&&op==='modify_stats'&&target==='all_allies'&&cond==='몬스터 종족 유닛'&&value==='ap=+floor((아군 핸드+필드 몬스터 종족 유닛 수)/2);hp=+floor((아군 핸드+필드 몬스터 종족 유닛 수)/2)')return 'monsterBoost';
  if(trigger==='activated'&&dur==='n_turns:1'&&!cond){
    if(op==='replace_skill'&&target==='enemy_field_unit_1'&&value==='skill=일반공격;count=아군 핸드/필드 대지속성 유닛 수')return 'earthSealCount';
    if(op==='modify_stats'&&target==='enemy_field_unit_1'&&value==='ap=-적 필드 유닛 수;dp=-적 필드 유닛 수;hp=-적 필드 유닛 수;scope=앞 단계 대상')return 'earthSealDebuff';
    if(op==='modify_stats'&&target==='ally_field_unit_1'&&value==='ap=+적 필드 유닛 수;hp=+적 필드 유닛 수;scope=첫 대지 유닛')return 'earthSealBuff';
  }
  if (trigger !== 'activated' || dur !== 'instant') return null;
  if(op==='move_card'){
    if(!cond&&target==='enemy_field_unit_1'&&value==='to=적군 필드 맨 뒤')return 'lastRotate';
    if(!cond&&target==='ally_field_unit_1'&&value==='to=적군 필드 맨 뒤')return 'lastPair';
    if(!cond&&target==='enemy_field_unit_1'&&value==='to=아군 필드 맨 뒤')return 'lastPairEnd';
    if(cond==='아군 필드 유닛1에 상태 없음; 적군 필드 유닛1에 상태 있음'){
      if(target==='ally_field_unit_1'&&value==='적군 필드 맨 뒤로 이동')return 'lastStatusPair';
      if(target==='enemy_field_unit_1'&&value==='아군 필드 맨 뒤로 이동')return 'lastPairEnd';
    }
    if(!cond&&target==='all_enemies'&&value==='아군 자이언트 유닛1 레벨 미만 및 이름수 일치; 아군 필드 맨 뒤; 행동불능')return 'lastGiant';
    if(cond==='아군 핸드·필드 유닛 모두 펭귄 종족; 아군 필드 펭귄 유닛1 이상'&&target==='enemy_field_unit_1'&&value==='DP가 아군 필드 펭귄 종족 유닛 수와 같은 적 유닛을 아군 필드 맨 뒤로 이동; 행동불능')return 'lastPenguin';
  }

  if(op==='transform_card'&&target==='all_enemies'&&cond==='적군 필드 유닛 무소울 비용≥4'&&value==='card=아포칼리움;filter=무소울 비용 4 이상'&&cardArg('아포칼리움','U'))return 'neutralCostTransform';
  if(op==='discard_card'&&target==='enemy_hand_all'&&cond==='아군 핸드 카드 수=적군 핸드 카드 수'&&value==='target=적군 핸드 전체')return 'equalHandDiscard';
  if(op==='create_card'&&target==='ally_empty_slot'&&cond==='적군 필드 카드1 레벨<아군·적군 핸드 카드 수 합'&&value==='적 필드 카드1 복사; 아군 필드 맨 뒤; 행동불능')return 'fieldFirstCopyLast';
  if(op==='create_card'&&target==='last_ally_field_unit'&&cond==='아군 덱 카드 수+아군 핸드 카드 수≤10'&&value==='card=프라이빗아이;count=1;to=아군 필드 맨 뒤'&&cardArg('프라이빗아이','U'))return 'lowDeckFill';
  if(op==='destroy'&&target==='all_allies'&&cond==='아군 필드에 자신을 제외한 몬스터그로잉 마법 존재'&&!value)return 'otherMonsterMagicDestroy';
  if(op==='generate_soul'&&target==='own_player'&&cond==='앞 단계 발동 후 다음 턴'&&/^type=[^;]+;count=\d+;when=next_turn$/.test(value)&&soulArg(value))return 'afterDiscardSoul';
  if(op==='deal_damage'&&target==='all_enemies'&&!cond&&value==='damage=헬크로스 카드 수+2;order=DP→HP;count=헬크로스 카드 수;filter=최대 5')return 'graveHellDamage';
  if(op==='deal_damage'&&target==='all_enemies'&&!cond&&value==='damage=3;order=HP;count=비조롱공격 조커 유닛 수')return 'jokerOtherDamage';
  if(op==='destroy'&&target==='slot_card'&&cond==='적 필드 마법1 레벨<아군·적군 핸드 빈공간 수'&&value==='적 필드 마법1')return 'handSpaceMagicDestroy';
  if(op==='destroy'&&target==='slot_card'&&!cond&&value==='적 필드 50 덱포인트 이상 마법1')return 'pointMagicDestroy';
  if(op==='swap_stats'&&target==='ally_field_unit_1'&&!cond&&value==='아군 AP↔적 유닛1 HP')return 'crossApHp';
  if(op==='destroy'&&target==='both_sides'&&cond==='아군 핸드 카드 1 이름 글자 수=적군 맨앞 또는 맨뒤 유닛 이름 글자 수'&&value==='target=일치한 적군 유닛 및 아군 핸드 카드 1')return 'endNameDestroy';
  if(op==='destroy'&&target==='enemy_hand_all'&&!cond&&value==='적 핸드 마법/인첸트;레벨≤양 진영 필드 유닛 수;수=아군 필드 빈공간 수;mode=소멸')return 'handMagicEnchantDestroy';
  if(op==='deal_damage'){
    if(target==='all_enemies'&&cond==='적군 유닛이 장비 또는 야수 능력 보유; HP>6'&&value==='damage=각 대상 자신의 AP;target=self')return 'ownApDamage';
    if(target==='all_enemies'&&cond==='대칭 슬롯의 적군 유닛이 아이템 미장착;피해량=대응 아군 아이템 레벨'&&value==='damage=대칭 아군 유닛 장착 아이템 레벨;order=AP→DP→HP')return 'pairedItemDamage';
    if(target==='all_enemies'&&cond==='아군 필드 유닛 중 AP 기호 보유'&&value==='damage=AP 기호 보유 아군 유닛1 AP;order=AP→DP→HP;start=적군 앞에서부터')return 'symbolApPool';
    if(target==='enemy_field_unit_1'&&cond==='적 필드 유닛 1,2의 AP합 ≤ 아군 필드 야수 유닛 1의 방체합'&&value==='damage=아군 야수 유닛 1 AP;type=physical')return 'beastPairDamage';
    if(target==='all_enemies'&&cond==='적 필드 유닛, 대상 수 = 핸드·소각장 재의의식 수+1'&&value==='damage=아군 엘레멘탈 유닛1 이름 글자 수+공격코인 수;order=AP→DP→HP;count=핸드·소각장 재의의식 수+1;start=적 필드 앞에서부터')return 'elementalDamage';
    if(target==='enemy_field_unit_1'&&!cond&&value==='damage=적 필드 유닛 이름 수 합;order=DP→HP;count=아군 필드 빈공간 수')return 'namePoolDamage';
  }
  if(op==='transform_card'&&target==='enemy_backfield_terrain'&&cond==='교체 수=적 핸드 마법 카드 수;대상=적군 백필드 LP≥1 지형'&&/^card=[^;]+;count=적 핸드 마법 카드 수$/.test(value)&&cardArg(value.split(';')[0],'L'))return 'handMagicTerrain';
  if(op==='move_card'&&target==='ally_hand_all'&&cond==='아군 핸드 1번 카드와 카드 종류(유닛·마법 등)가 같은 다른 아군 핸드 카드'&&value==='copy=핸드 1번 카드로 바꿈(같은 종류의 다른 핸드 카드 전부를 핸드 1번 카드와 같은 카드로 교체)')return 'sameTypeHandCopy';
  if(op==='move_card'&&target==='ally_empty_slot'&&cond==='아군 핸드 빈 공간≥2'&&value==='from=적군 소각장 맨 위 카드1·2;to=아군 핸드;count=2;soul=NCS')return 'graveNcsHand';
  if(op==='move_card'&&target==='ally_field_unit_1'&&!cond&&value==='to=아군 필드 맨 뒤;action=가능')return 'readyMoveLast';
  if(op==='move_card'&&target==='all_enemies'&&cond==='적군 유닛 킬 수=아군 필드 유닛 수'&&value==='to=적군 덱;condition=킬 수가 아군 유닛 수와 같음')return 'killCountDeck';
  if(op==='create_card'){
    if(target==='last_ally_field_unit'&&cond==='아군 필드 리자드 종족 유닛 수≥2'&&value==='card=첫 번째 리자드 유닛의 복사본;count=1;to=last')return 'lizardCopy';
    if(target==='enemy_field_unit_1'&&!cond&&value==='copy=적군 아이템 장착 유닛1;to=아군 필드 맨 뒤;status=행동불능')return 'equippedEnemyCopy';
    if(target==='enemy_discard_pile'&&cond==='적군 소각장 맨 위 마법 카드 1'&&value==='card=적군 소각장 맨 위 마법 1;to=아군 필드 다음 위치')return 'graveMagicCopy';
    if(target==='next_ally_field_unit'&&!cond&&value==='card=고블린 자폭병;count=abs(아군 핸드 지형 카드 수-적군 핸드 지형 카드 수);to=아군 필드 다음 위치'&&cardArg('고블린자폭병','U'))return 'terrainHandDifferenceSummon';
  }
  if(op==='create_card'){
    if(target==='next_ally_field_unit'&&cond==='아군 지형 수 ≤ 적군 지형 수'&&/^card=[^;]+;count=1;to=next_location$/.test(value)&&cardArg(value.split(';')[0],'U'))return 'terrainCountSummon';
    if(target==='last_ally_field_unit'&&cond==='아군 백필드 물 속성 지형 수=9'&&/^card=[^;]+;count=1;to=맨 뒤$/.test(value)&&cardArg(value,'U'))return 'waterNineSummon';
    if(target==='last_ally_field_unit'&&cond==='적군 필드 유닛 1 레벨=아군·적군 핸드 빈 공간 수의 합'&&value==='card=적군 필드 유닛 1 복사;to=아군 필드 맨 뒤;state=행동가능')return 'handSpaceCopy';
    if(target==='next_ally_field_unit'&&cond==='생성 수=ceil(적군 필드 마법 1 레벨/2)'&&/^card=[^;]+;count=ceil\(적군 필드 마법 1 레벨\/2\);to=아군 필드 다음 위치$/.test(value)&&cardArg(value.split(';')[0],'U'))return 'halfMagicSummon';
  }
  if(op==='destroy'&&target==='all_enemies'&&cond==='적군 유닛 레벨 ≤ min(아군 필드 빈 공간 수, 아군 필드 카드 수)'&&value==='condition=레벨이 위 기준 이하인 적군 유닛 전체')return 'huntLevel';
  if(op==='destroy'&&target==='enemy_field_unit_1'&&cond==='적군 유닛 이름 글자 수=아군 핸드 남은 암흑 카드 수'&&!value)return 'nameDestroy';
  if(op==='destroy'&&target==='enemy_field_unit_lowest_level'&&!cond&&value==='selection=최저 레벨 유닛 1')return 'lowestDestroy';
  if(op==='generate_soul'&&target==='own_player'&&cond==='생성량=아군 LP 수;적용 시점=다음 턴'&&value==='type=무소울;count=+아군 LP;when=next_turn')return 'lpNextSoul';
  if(op==='deal_damage'&&target==='all_enemies'&&cond==='피해량=아군·적군 핸드 빈 공간 수 합;대상=이름 글자 수가 가장 긴 적군 유닛 전체'&&value==='damage=아군·적군 핸드 빈 공간 수 합;order=HP')return 'longestNameHp';
  if(op==='transform_card'&&target==='all_enemies'&&cond==='아이템 장착 적군 유닛'&&value==='card=순수한영혼'&&cardArg('순수한영혼','U'))return 'itemTransform';
  if(op==='deal_damage'&&target==='all_enemies'&&!cond&&value==='hp=floor(아군 백필드 지형 수/2)')return 'earthquakeHp';
  if(op==='destroy'&&target==='both_sides'&&cond==='대상=아군·적군 필드의 레벨 3 또는 4 유닛'&&!value)return 'levelThreeFour';
  if(op==='deal_damage'&&target==='all_enemies'&&cond==='피해량=아군 필드 숲속성 유닛 1·2·3의 AP 합;적군 필드 유닛 1부터'&&value==='damage=아군 숲속성 유닛 1·2·3 AP 합;order=AP→DP→HP;start=적군 1')return 'forestChain';
  if(op==='deal_damage'&&target==='enemy_field_unit_1'&&cond==='피해량=floor(아군 필드 유닛 1 AP/2)+floor? (아군 필드 유닛 1 HP/2)'&&value==='damage=floor((아군 유닛 1 AP+아군 유닛 1 HP)/2);order=HP')return 'halfApHp';
  if(op==='deal_damage'&&target==='enemy_field_unit_1'&&!cond&&value==='damage=아군 백필드 물속성 지형 수-적군 필드 유닛 전체의 양수 DP 합;order=HP 단계별;start=적군1')return 'waterHpChain';
  if(op==='deal_damage'&&target==='all_enemies'&&cond==='적 필드 유닛 레벨 1 또는 2; 특수능력 보유'&&value==='damage=아군 핸드 금속 유닛1 AP;type=physical')return 'scoutDamage';
  if(op==='deal_damage'&&target==='all_enemies'&&!cond&&value==='total=5;step=1;order=순차')return 'fiveRoundDamage';
  if(op==='move_card'&&target==='enemy_field_unit_1'&&!cond&&value==='일루젼 유닛 수 절반(올림)만큼 적 필드 카드를 순서대로 맨 뒤로 이동; 행동불능')return 'illusionMove';
  if(op==='swap_card'&&target==='both_sides'&&cond==='아군 LP≠0;대상 지형 존재'&&value==='ally=아군 백필드 물속성 지형1·2;enemy=적군 백필드 비물속성 지형1·2')return 'terrainPair';
  if(op==='move_card'&&target==='all_allies'&&!cond&&value==='targets=아군 필드 유닛 전체;to=아군 핸드;order=왼쪽부터')return 'allyBounce';
  if(op==='transform_card'&&target==='all_enemies'&&cond==='킬 수가 있는 적군 필드 유닛 전체;각 증가량=자신의 킬 수 절반 올림'&&value==='card=순수한영혼;ap_bonus=ceil(자신의 킬 수/2)'&&cardArg('순수한영혼','U'))return 'killTransform';
  if(op==='deal_damage'&&target==='all_enemies'&&!cond&&value==='staged=적군 유닛1 HP;stat=HP;order=적군 맨 뒤부터')return 'reverseHpChain';
  if(op==='destroy'&&target==='both_sides'&&!cond&&value==='targets=아군 필드 유닛1;적 필드 마법1;mode=소멸')return 'dualVanish';
  if(op==='destroy'&&target==='all_enemies'&&cond==='적군 유닛 Lv=아군 LP 또는 적군 LP'&&value==='selection=레벨이 아군 또는 적군 LP와 같은 적군 필드 유닛 전체')return 'lpLevelDestroy';
  if(op==='deal_damage'&&target==='all_enemies'&&cond==='피해량=적군 유닛 수'&&value==='damage=적군 필드 유닛 수;target_condition=적군 장비 또는 마법 종류 유닛 각각')return 'abilityCountDamage';
  if(op==='deal_damage'&&target==='all_enemies'&&!cond&&value==='damage=아군 최고 레벨 야수1 AP-(아군 필드 유닛 수+적군 필드 유닛 수);order=DP→HP')return 'beastLevelDamage';
  if (op === 'modify_coin' && target === 'both_sides' && !cond && value === 'paired_slot_coin_count=swap') return 'coinSwap';
  if (op === 'move_card' && target === 'all_enemies' && !cond && value === 'pattern=좌우대칭;preserve_action_state=true') return 'mirror';
  if(trigger==='activated'&&op==='move_card'&&!cond&&dur==='instant'){
    if(target==='all_allies'&&value==='position=좌우 대칭')return 'allyUnitMirror';
    if(target==='both_sides'&&value==='swap=아군 소각장<->적군 소각장')return 'gravePileSwap';
    if(target==='enemy_field_unit_1'&&value==='swap=적군 필드 마법1↔적군 핸드 마법1')return 'enemyMagicSwap';
    if(target==='both_sides'&&value==='targets=아군·적군 필드 레벨 유닛1,2;to=상대 핸드;restore=원래 능력')return 'lowLevelCrossHand';

  }

  if (op === 'remove_ability' && target === 'enemy_player' && cond.replace(/\s+/g, '') === '마법발동후' && value === 'hero_ability=첫 번째 적 히어로 능력 제거') return 'heroRemove';
  if (op === 'swap_card' && target === 'both_sides'
    && cond === '아군·적군 핸드의 지형 카드 전체;각 소유자의 소각장 맨 아래부터 마법 카드와 순서 대응'
    && value === 'action=각 진영 핸드의 지형 카드를 순서대로, 같은 진영 소각장의 맨 아래(가장 오래된) 마법 카드와 자리 교환(지형 카드는 소각장으로 감); 소각장 마법이 모자라면 남은 지형 카드는 그대로') return 'zoneSwap';
  return null;
}
function runBoardAction(S, H, owner, row, c, ctx) {
  const action = boardAction(row); if (!action) return null;
  const me = S.players[owner], foe = S.players[1 - owner];
  if (action === 'simpleMove') return runSimpleMove(S, H, simpleMove(row), row[2] === 'slot_unit' ? c.slotUnit : fieldU(me)[0]);
  let n = 0;
  if(action.startsWith('enemyNextNeutral')){
    if(action==='enemyNextNeutralFixed')n=Number(row[4].match(/count=-(\d+)/)[1]);
    else if(action==='enemyNextNeutralUpkeep')n=Math.max(0,...handCards(foe).filter(h=>S.cards[h.id]?.t==='U').map(h=>handUnitUpkeep(S,h)));
    else if(action==='enemyNextNeutralLandName'){
      const len=h=>Array.from((S.cards[h.id]?.n||'').replace(/\s+/g,'')).length;
      if(foe.back.length)n=foe.back.filter(h=>len(h)===len(foe.back[0])).length;
    }
    if(!Number.isSafeInteger(n)||!Number.isSafeInteger(foe.nextSoul.t-n))return {ok:false,n:0,killed:0};
    foe.nextSoul.t-=n;return {ok:true,n:n?1:0,killed:0};
  }
  if(['lastRotate','lastPair','lastStatusPair','lastPairEnd','lastGiant','lastPenguin'].includes(action)){
    const no={ok:false,n:0,killed:0},yes=n=>({ok:true,n,killed:0});
    // 같은 점유칸을 유지하며, 첫 유닛을 제외한 카드의 상대 순서를 유지한다.
    const replaceLast=(P,u,v)=>{const slots=P.field.flatMap((x,i)=>x?[i]:[]),cards=P.field.filter(x=>x&&x!==u).concat(v);slots.forEach((i,j)=>{const x=cards[j];P.field[i]=x;x.slot=i;x.owner=P.i;});};
    if(action==='lastPairEnd')return c.step.pairMoved?yes(0):no;
    if(action==='lastRotate'){
      const u=fieldU(foe)[0];if(!u)return no;replaceLast(foe,u,u);synergy(S,null);return yes(1);
    }
    if(action==='lastPair'||action==='lastStatusPair'){
      const s=action==='lastStatusPair';   // 훈장수여: 조건에 맞는 첫 유닛끼리 (확정 규칙 46행)
      const a=fieldU(me).find(x=>!s||!x.st?.length),b=fieldU(foe).find(x=>!s||x.st?.length);if(!a||!b)return no;
      replaceLast(me,a,b);replaceLast(foe,b,a);synergy(S,null);return {...yes(2),pairMoved:true};
    }
    let u;
    if(action==='lastGiant'){
      const a=fieldU(me).find(x=>cdOf(c,x).race==='자이언트');
      if(a){const len=x=>Array.from(cdOf(c,x).n.replace(/\s+/g,'')).length;u=fieldU(foe).find(x=>x.lv<a.lv&&len(x)===len(a));}
    }else{
      const a=fieldU(me),all=[...a.map(x=>cdOf(c,x)),...handCd(c,me).filter(x=>x.t==='U')];
      if(a.length&&all.every(x=>x.race==='펭귄'))u=fieldU(foe).find(x=>H.stat(x,'dp')===a.length);
    }
    const last=me.field.findLastIndex(Boolean)+1;
    if(!u||last>=me.field.length)return no;
    foe.field[u.slot]=null;me.field[last]=u;u.owner=me.i;u.slot=last;u.acted=true;
    giveStatus(S,H,u,'행동불능',1,c.src,row[6]);synergy(S,null);return yes(1);
  }

  if(['slotKeepFireHandCut','slotKeepNameKill','slotKeepSoulTransform','slotKeepKindStun','slotKeepFireCoinDamage'].includes(action)){
    const u=ctx.slotUnit;if(!u||!['U','M'].includes(u.kind)||S.players[u.owner].field[u.slot]!==u)return {ok:false,n:0,killed:0};
    const k=slotEnchantKeep(S,u,owner,ctx.src);if(k===null)return {ok:false,n:0,killed:0};
    if(action==='slotKeepFireHandCut'){
      if(u.kind!=='M'||cdOf(c,u).at!=='불')return {ok:false,n:0,killed:0};const h=handCards(me).find(h=>S.cards[h.id].t==='M'&&S.cards[h.id].at==='불');
      if(!h)return {ok:false,n:0,killed:0};handApply(S,H,owner,'ally_hand_card_one',h,'modify_level','level=-'+k+';filter=무소울부터, 최소 1레벨',row[5]);return {ok:true,n:1,killed:0};
    }
    if(action==='slotKeepKindStun'){
      const T=foe.field.filter(v=>v?.kind===u.kind&&v.lv===k);
      for(const v of T)if(v.kind==='M')v.acted=true;else apply(S,H,v,'apply_status',row[4],row[5],ctx);
      return {ok:!!T.length,n:T.length,killed:0};
    }
    if(u.kind!=='U')return {ok:false,n:0,killed:0};
    if(action==='slotKeepNameKill'){
      const v=fieldU(foe)[0];if(!v||Math.abs(u.lv-k)<Array.from(cdOf(c,v).n.replace(/\s+/g,'')).length)return {ok:false,n:0,killed:0};
      H.destroy(foe,v,'effect');return {ok:true,n:1,killed:1};
    }
    if(action==='slotKeepSoulTransform'){
      if(!me.ench[0]?.length||soulsOf(c,u).a<k)return {ok:false,n:0,killed:0};
      H.transform(u,cardArg(row[4],'U'));return {ok:true,n:1,killed:0};
    }
    if(cdOf(c,u).at!=='불')return {ok:false,n:0,killed:0};const T=fieldU(foe).slice(0,k),d=(u.coinEff||u.coin)?.ap?.n||0;
    for(const v of T)apply(S,H,v,'deal_damage','hp='+d,'instant',ctx);return {ok:!!T.length,n:T.length,killed:T.filter(v=>foe.field[v.slot]!==v).length};
  }
  if(['slotKeepFieldBoost','slotKeepWaterEquip','slotKeepDefenseKill','slotKeepLevelStun','slotKeepRangerBuff'].includes(action)){
    const u=ctx.slotUnit;if(u?.kind!=='U'||S.players[u.owner].field[u.slot]!==u)return {ok:false,n:0,killed:0};
    const k=slotEnchantKeep(S,u,owner,ctx.src);if(k===null)return {ok:false,n:0,killed:0};
    if(action==='slotKeepWaterEquip'){
      if(k+me.back.filter(h=>S.cards[h.id].at==='물').length!==8)return {ok:false,n:0,killed:0};H.equip(u,cardArg(row[4],'I'));return {ok:true,n:1,killed:0};
    }
    if(action==='slotKeepDefenseKill'){
      if(H.stat(u,'dp')<=k)return {ok:false,n:0,killed:0};H.destroy(S.players[u.owner],u,'effect');return {ok:true,n:1,killed:1};
    }
    if(action==='slotKeepLevelStun'){
      if(u.lv>k+1)return {ok:false,n:0,killed:0};apply(S,H,u,row[3],row[4],row[5],ctx);return {ok:true,n:1,killed:0};
    }
    if(action==='slotKeepRangerBuff'){
      if(!['레인져','레인저'].includes(cdOf(c,u).aff))return {ok:false,n:0,killed:0};
      giveStatus(S,H,u,'중급강화',k,ctx.src,row[6]);return {ok:true,n:1,killed:0};
    }
    const T=fieldU(me).slice(0,Math.max(0,me.field.filter(Boolean).length+1-k));
    for(const v of T)apply(S,H,v,'modify_stats','ap=+'+k+';hp=+'+k,row[5],ctx);return {ok:!!T.length,n:T.length,killed:0};
  }
  if(['slotKeepPhysical','slotKeepBoost','slotKeepDefenseDamage','slotKeepDruidDamage','slotKeepEqualCut'].includes(action)){
    const u=ctx.slotUnit;if(u?.kind!=='U'||S.players[u.owner].field[u.slot]!==u)return {ok:false,n:0,killed:0};
    const k=slotEnchantKeep(S,u,owner,ctx.src);if(k===null)return {ok:false,n:0,killed:0};
    let T=[u],value;
    if(action==='slotKeepPhysical')value='physical_damage='+Math.min(9,k);
    if(action==='slotKeepBoost')value='dp=+'+k+';ap=+'+2*k+';hp=+'+2*k;
    if(action==='slotKeepDefenseDamage'){T=fieldU(foe).slice(0,Math.max(0,H.stat(u,'dp')));value='hp='+k;}
    if(action==='slotKeepDruidDamage'){if(cdOf(c,u).aff!=='드루이드')return {ok:false,n:0,killed:0};T=fieldU(foe).slice(0,k);value='hp='+handCd(c,foe).filter(v=>v.t==='U'&&v.aff==='드루이드').length;}
    if(action==='slotKeepEqualCut'){if(u.lv!==k)return {ok:false,n:0,killed:0};T=fieldU(foe).slice(0,k);value='ap=-'+2*k+';dp=-'+2*k;}
    for(const v of T)apply(S,H,v,row[3],value,row[5],ctx);return {ok:!!T.length,n:T.length,killed:T.filter(v=>S.players[v.owner].field[v.slot]!==v).length};
  }
  if(['slotGuildItemKill','slotUpkeepDifference','slotEnemyAutumnCut','slotAllyApFloor','slotNobleBoost'].includes(action)){
    const u=ctx.slotUnit;if(u?.kind!=='U'||S.players[u.owner].field[u.slot]!==u)return {ok:false,n:0,killed:0};
    if(action==='slotGuildItemKill'){
      if(cdOf(c,u).aff!=='길단'||!u.item)return {ok:false,n:0,killed:0};const lv=u.item.lvOv??S.cards[u.item.id].lv,v=fieldU(foe).find(v=>v.lv<=lv);
      if(!v)return {ok:false,n:0,killed:0};H.destroy(foe,v,'effect');return {ok:true,n:1,killed:1};
    }
    if(action==='slotAllyApFloor'){
      const T=fieldU(me).filter(v=>v!==u);
      for(const v of T)apply(S,H,v,'modify_stats','ap=-'+Math.min(u.lv,Math.max(0,H.stat(v,'ap'))),row[5],ctx);return {ok:!!T.length,n:T.length,killed:0};
    }
    let value;
    if(action==='slotUpkeepDifference')value='hp='+Math.abs(u.lv-upkeepOf(S,u));
    if(action==='slotEnemyAutumnCut'){const d=foe.back.filter(h=>S.cards[h.id].n==='가을의물든숲').length;value='ap=-'+d+';hp=-'+d;}
    if(action==='slotNobleBoost'){if((cdOf(c,u).aff==='노블')!==(row[1]==='노블 소속'))return {ok:false,n:0,killed:0};value=row[4];}
    apply(S,H,u,row[3],value,row[5],ctx);return {ok:true,n:1,killed:S.players[u.owner].field[u.slot]===u?0:1};
  }
  if(['slotAbilityHandCut','slotNameLandCut','slotNameLengthBoost','slotBirdHandBoost','slotItemLevelBoost'].includes(action)){
    const u=ctx.slotUnit;if(u?.kind!=='U'||S.players[u.owner].field[u.slot]!==u)return {ok:false,n:0,killed:0};
    const len=v=>Array.from(cdOf(c,v).n.replace(/\s+/g,'')).length;
    let T=[u],value;
    if(action==='slotAbilityHandCut'){
      const eq=cdOf(c,u).eq||[],d=handCount(me);value=[['장비','ap'],['마법','dp'],['야수','hp']].filter(([a])=>eq.includes(a)).map(([,k])=>k+'=-'+d).join(';');if(!value)return {ok:false,n:0,killed:0};
    }
    if(action==='slotNameLandCut'){const d=me.back.filter(h=>S.cards[h.id].n==='메마른대지').length;T=fieldU(foe).filter(v=>len(v)===len(u));value='ap=-'+d+';dp=-'+Math.ceil(d/2);}
    if(action==='slotNameLengthBoost'){const d=6-len(u);value='ap='+ (d>=0?'+':'')+d+';hp='+(d>=0?'+':'')+d;}
    if(action==='slotBirdHandBoost'){if(cdOf(c,u).race!=='버드')return {ok:false,n:0,killed:0};const d=handCount(me);value='ap=+'+d+';hp=+'+(HAND_SIZE-d);}
    if(action==='slotItemLevelBoost'){const d=u.item&& (u.item.lvOv??S.cards[u.item.id].lv);if(!Number.isInteger(d)||u.lv<=d)return {ok:false,n:0,killed:0};value='ap=+'+d+';hp=+'+d;}
    for(const v of T)apply(S,H,v,'modify_stats',value,row[5],ctx);return {ok:!!T.length,n:T.length,killed:T.filter(v=>S.players[v.owner].field[v.slot]!==v).length};
  }
  if(['slotMagicHandCountCut','slotMagicFirstCut','slotFireUpkeepCut','slotMetalItemBoost','slotDefenseBoost'].includes(action)){
    const u=ctx.slotUnit,magic=['slotMagicHandCountCut','slotMagicFirstCut'].includes(action);
    if(u?.kind!==(magic?'M':'U')||S.players[u.owner].field[u.slot]!==u)return {ok:false,n:0,killed:0};
    let T=[u],value;
    if(action==='slotMagicHandCountCut'){const d=handCount(foe);T=fieldU(me).slice(0,u.lv);value='ap=-'+d+';dp=-'+d;}
    if(action==='slotMagicFirstCut'){T=fieldU(me).slice(0,1);value='ap=-'+u.lv+';hp=-'+u.lv;}
    if(action==='slotFireUpkeepCut'){
      if(cdOf(c,u).at!=='불'||!(cdOf(c,u).eq||[]).includes('장비'))return {ok:false,n:0,killed:0};
      T=fieldU(foe).slice(0,1);value='hp=-'+upkeepOf(S,u);
    }
    if(action==='slotMetalItemBoost'){if(cdOf(c,u).at!=='금속')return {ok:false,n:0,killed:0};const d=handCards(me).filter(h=>S.cards[h.id].t==='I').length+1;value='ap=+'+d+';hp=+'+d;}
    if(action==='slotDefenseBoost'){const d=H.stat(u,'dp');if(d<1||!fieldU(me).length)return {ok:false,n:0,killed:0};T=fieldU(foe);value='ap=+'+d+';dp=+'+d;}
    for(const v of T)apply(S,H,v,row[3],value,row[5],ctx);return {ok:!!T.length,n:T.length,killed:T.filter(v=>S.players[v.owner].field[v.slot]!==v).length};
  }
  if(['slotNameEquip','slotRaceEquip','slotSkullEquip','slotFruitEquip'].includes(action)){
    const u=ctx.slotUnit,magic=action==='slotFruitEquip'&&row[1]==='슬롯 카드가 마법';if(u?.kind!==(magic?'M':'U')||S.players[u.owner].field[u.slot]!==u)return {ok:false,n:0,killed:0};
    let v=u,id=cardArg(row[4],'I');
    if(action==='slotNameEquip'){const len=v=>Array.from(cdOf(c,v).n.replace(/\s+/g,'')).length;v=fieldU(foe).find(v=>len(v)===len(u));}
    if(action==='slotRaceEquip'){
      if(row[1]==='슬롯 유닛이 샌드 소속'?cdOf(c,u).aff!=='샌드':cdOf(c,u).race!=='자이언트'||(row[1].endsWith('공격턴')!==(u.owner===S.attacker)))return {ok:false,n:0,killed:0};
    }
    if(action==='slotSkullEquip'){
      if(cdOf(c,u).at!=='암흑'||u.lv<1)return {ok:false,n:0,killed:0};
      if(row[3]==='apply_status'){apply(S,H,u,row[3],row[4],row[5],ctx);return {ok:true,n:1,killed:0};}
      id=cardArg(u.lv<=2?'스컬건틀렛':u.lv<=4?'스컬윙아머':'스컬오닉스','I');
    }
    if(action==='slotFruitEquip'){v=fieldU(magic?foe:me).find(v=>!v.item);id=cardArg('저주과','I');}
    if(!v||!id)return {ok:false,n:0,killed:0};H.equip(v,id);return {ok:true,n:1,killed:0};
  }
  if(['slotDifferentLand','slotHandMatchKill','slotMagicLevelStun','slotSkyHand','slotDuplicateKill'].includes(action)){
    const u=ctx.slotUnit;if(!u||!['U','M'].includes(u.kind)||S.players[u.owner].field[u.slot]!==u)return {ok:false,n:0,killed:0};
    if(action==='slotDifferentLand'){
      if(u.kind!=='U')return {ok:false,n:0,killed:0};const i=me.back.findIndex(h=>S.cards[h.id].n!=='메마른대지'&&S.cards[h.id].at!==cdOf(c,u).at);
      if(i<0)return {ok:false,n:0,killed:0};me.back[i]={id:cardArg('메마른대지','L'),k:S.uid++,made:true};return {ok:true,n:1,killed:0};
    }
    if(action==='slotHandMatchKill'){
      if(!handCards(me).some(h=>S.cards[h.id].t!=='L'&&(h.lvOv??S.cards[h.id].lv)===u.lv))return {ok:false,n:0,killed:0};
      const P=S.players[u.owner];if(u.kind==='U')H.destroy(P,u,'effect');else{P.field[u.slot]=null;P.grave.push(u.card);H.ev({e:'magicGone',p:P.i,id:u.card.id});}return {ok:true,n:1,killed:1};
    }
    if(action==='slotMagicLevelStun'){
      if(u.kind!=='M')return {ok:false,n:0,killed:0};const T=fieldU(me).filter(v=>v.lv>=u.lv);
      for(const v of T)apply(S,H,v,row[3],row[4],row[5],ctx);return {ok:!!T.length,n:T.length,killed:0};
    }
    if(action==='slotSkyHand'){
      if(u.kind!=='M')return {ok:false,n:0,killed:0};const T=handCards(me).filter(h=>S.cards[h.id].t!=='L'&&(h.lvOv??S.cards[h.id].lv)===u.lv).slice(0,2);
      for(const h of T)me.hand[me.hand.indexOf(h)]={id:cardArg('창공','L'),k:S.uid++,made:true};return {ok:!!T.length,n:T.length,killed:0};
    }
    if(u.kind!=='U')return {ok:false,n:0,killed:0};const F=fieldU(me).filter(v=>v!==u&&v.card.id===u.card.id),L=handCards(me).filter(h=>h.id===u.card.id);
    if(!F.length&&!L.length)return {ok:false,n:0,killed:0};
    for(const h of L){handRemove(me,h);me.grave.push(h);}for(const v of [...F,u])H.destroy(S.players[v.owner],v,'effect');n=F.length+L.length+1;
    return {ok:true,n,killed:n};
  }
  if(['slotOwnEnchantKill','slotOwnEnchantEnemyBoost','slotOwnEnchantMagicBoost','slotUnitConditionalTransform'].includes(action)){
    const u=ctx.slotUnit;if(!u||u.kind!=='U'&&(action!=='slotOwnEnchantEnemyBoost'||u.kind!=='M')||S.players[u.owner].field[u.slot]!==u)return {ok:false,n:0,killed:0};
    if(action==='slotUnitConditionalTransform'){
      const ok=row[1]==='슬롯 유닛이 아이템 장착'?!!u.item:S.cards[foe.ench[0]?.at(-1)?.card.id]?.n==='크리스탈타워';
      if(!ok)return {ok:false,n:0,killed:0};H.transform(u,cardArg(row[4],'U'));return {ok:true,n:1,killed:0};
    }
    if(!me.ench[0]?.length)return {ok:false,n:0,killed:0};
    if(action==='slotOwnEnchantKill'){H.destroy(S.players[u.owner],u,'effect');return {ok:true,n:1,killed:1};}
    const T=action==='slotOwnEnchantEnemyBoost'?fieldU(foe):[u],d=action==='slotOwnEnchantEnemyBoost'?u.lv:2*[...me.field,...foe.field].filter(v=>v?.kind==='M').length;
    const value='ap=+'+d+';hp=+'+d+(action==='slotOwnEnchantMagicBoost'?';dp=+'+d:'');
    for(const v of T)apply(S,H,v,'modify_stats',value,row[5],ctx);return {ok:!!T.length,n:T.length,killed:0};
  }
  if(['slotHalfTurn','slotOrdinalMagicCut','slotKindCut','slotForestCut','slotLightBoost'].includes(action)){
    const u=ctx.slotUnit,magic=action==='slotOrdinalMagicCut'||action==='slotKindCut'&&row[1]==='슬롯 카드가 마법';
    if(u?.kind!==(magic?'M':'U')||S.players[u.owner].field[u.slot]!==u)return {ok:false,n:0,killed:0};
    let T=[u],value;
    if(action==='slotHalfTurn'){const d=Math.ceil(S.turn%10/2);value='ap=+'+d+';hp=+'+d;}
    if(action==='slotOrdinalMagicCut'){T=fieldU(me).slice(+row[2].slice(-1)-1,+row[2].slice(-1));value='ap=-'+u.lv+';dp=-'+u.lv;}
    if(action==='slotKindCut'){T=fieldU(me);value=magic?'ap=-'+u.lv:'hp=-'+(u.kills||0);}
    if(action==='slotForestCut'){const d=soulsOf(c,u).w;T=fieldU(foe).slice(0,fieldSoulBase(S,u).a.숲||0);value='ap=-'+d+';dp=-'+d;}
    if(action==='slotLightBoost'){const d=fieldSoulBase(S,u).a.빛||0;T=fieldU(me).filter(v=>v!==u);value='ap=+'+d+';hp=+'+d;}
    for(const v of T)apply(S,H,v,'modify_stats',value,row[5],ctx);
    return {ok:!!T.length,n:T.length,killed:T.filter(v=>S.players[v.owner].field[v.slot]!==v).length};
  }
  if(['slotAllySwap','slotFireHand','slotWaterDefenseCut','slotKillLevelDamage'].includes(action)){
    const u=ctx.slotUnit;if(u?.kind!=='U'||S.players[u.owner].field[u.slot]!==u)return {ok:false,n:0,killed:0};
    if(action==='slotAllySwap'){
      const T=fieldU(me),eqKey=v=>[...(cdOf(c,v).eq||[])].sort().join('|'),v=row[1]?T.find(v=>v.lv>u.lv&&eqKey(v)===eqKey(u)):T.reduce((best,v)=>!best||H.stat(v,'ap')>H.stat(best,'ap')?v:best,null);
      if(!v||v===u)return {ok:false,n:0,killed:0};
      const a=u.slot,b=v.slot,P=S.players[u.owner],Q=S.players[v.owner];P.field[a]=v;Q.field[b]=u;v.slot=a;u.slot=b;v.owner=P.i;u.owner=Q.i;H.ev({e:'swap',p:owner,slots:[a,b],sides:[P.i,Q.i]});return {ok:true,n:2,killed:0};
    }
    if(action==='slotFireHand'){
      const count=fieldSoulBase(S,u).a.불||0,id=cardArg('산불','M');for(;n<count&&!handFull(me);n++)handAdd(me,{id,k:S.uid++,made:true});return {ok:!!n,n,killed:0};
    }
    if(action==='slotWaterDefenseCut'){
      const v=fieldU(foe)[0];if(cdOf(c,u).at!=='물'||!v)return {ok:false,n:0,killed:0};
      apply(S,H,v,row[3],'dp=-'+Math.max(0,H.stat(u,'hp')),row[5],ctx);return {ok:true,n:1,killed:0};
    }
    apply(S,H,u,'deal_damage','damage='+Math.max(0,(u.kills||0)*u.lv)+';order=AP→DP→HP','instant',ctx);
    return {ok:true,n:1,killed:S.players[u.owner].field[u.slot]===u?0:1};
  }
  if(['slotEquippedBoost','slotPouchKill','slotMatchingDigits','slotElfVine','slotKinBoost'].includes(action)){
    const u=ctx.slotUnit;if(u?.kind!==(action==='slotPouchKill'?'M':'U')||S.players[u.owner].field[u.slot]!==u)return {ok:false,n:0,killed:0};
    if(action==='slotPouchKill'){
      if(S.cards[foe.ench[0]?.at(-1)?.card.id]?.n!=='대지의주머니')return {ok:false,n:0,killed:0};
      const P=S.players[u.owner];P.field[u.slot]=null;P.grave.push(u.card);H.ev({e:'magicGone',p:P.i,id:u.card.id});return {ok:true,n:1,killed:1};
    }
    let T=[u],value;
    if(action==='slotEquippedBoost'){T=fieldU(foe).filter(v=>v.item);value=STATS.map(k=>k+'=+'+Math.max(0,H.stat(u,k))).join(';');}
    if(action==='slotMatchingDigits'){const digits=[Math.floor(S.turn/10)%10,S.turn%10];value=STATS.filter(k=>digits.includes(H.stat(u,k))).map(k=>k+'=0').join(';');if(!value)return {ok:false,n:0,killed:0};}
    if(action==='slotElfVine'){
      if(cdOf(c,u).race!=='엘프')return {ok:false,n:0,killed:0};
      const d=me.back.map(h=>S.cards[h.id].n).lastIndexOf('넝쿨숲')+1;if(!d)return {ok:false,n:0,killed:0};value='ap='+d+';hp='+d;
    }
    if(action==='slotKinBoost'){
      const d=cdOf(c,u),same=v=>{const q=cdOf(c,v);return q.t==='U'&&((d.race&&d.race!=='없음'&&q.race===d.race)||(d.aff&&d.aff!=='없음'&&q.aff===d.aff));};
      const n=[...fieldU(me).filter(v=>v!==u),...handCards(me)].filter(same).length;value='ap=+'+n+';hp=+'+n;
    }
    for(const v of T)apply(S,H,v,row[3],value,row[5],ctx);return {ok:!!T.length,n:T.length,killed:T.filter(v=>S.players[v.owner].field[v.slot]!==v).length};
  }
  if(['slotRockHand','slotBeastDamage','slotKillDamage','slotSymbolKill','slotPortraitKill'].includes(action)){
    const u=ctx.slotUnit;if(u?.kind!=='U'||S.players[u.owner].field[u.slot]!==u)return {ok:false,n:0,killed:0};
    if(action==='slotRockHand'){const count=Math.max(0,2-H.stat(u,'dp')),id=cardArg('낙석','M');for(;n<count&&!handFull(foe);n++)handAdd(foe,{id,k:S.uid++,made:true});return {ok:!!n,n,killed:0};}
    if(['slotSymbolKill','slotPortraitKill'].includes(action)){
      if(action==='slotSymbolKill'?!STATS.some(k=>symOf(u,k)):S.cards[foe.ench[0]?.at(-1)?.card.id]?.n!=='축복의초상화')return {ok:false,n:0,killed:0};
      H.destroy(S.players[u.owner],u,'effect');return {ok:true,n:1,killed:1};
    }
    const beast=action==='slotBeastDamage',v=beast?foe.field[0]:fieldU(foe)[0];
    if(v?.kind!=='U'||(beast?!(cdOf(c,u).eq||[]).includes('야수'):!u.item))return {ok:false,n:0,killed:0};
    const ap=Math.max(0,H.stat(u,'ap')),value=beast?'damage='+ap+';order=DP→HP':'hp='+ap*(u.kills||0);
    apply(S,H,v,'deal_damage',value,'instant',ctx);return {ok:true,n:1,killed:foe.field[v.slot]===v?0:1};
  }
  if(['slotCompareStun','slotEmptyEquip','slotLevelEnemyCut'].includes(action)){
    const u=ctx.slotUnit;if(u?.kind!=='U'||S.players[u.owner].field[u.slot]!==u)return {ok:false,n:0,killed:0};
    if(action==='slotEmptyEquip'){if(u.item)return {ok:false,n:0,killed:0};H.equip(u,cardArg(row[4],'I'));return {ok:true,n:1,killed:0};}
    const T=fieldU(row[2]==='all_allies'?me:foe).filter(v=>action==='slotLevelEnemyCut'||(row[1]==='HP ≥ 슬롯 유닛 HP+5'?H.stat(v,'hp')>=H.stat(u,'hp')+5:row[1]==='레벨이 슬롯 유닛과 같음'?v.lv===u.lv:v!==u&&v.lv<=u.lv));
    for(const v of T)apply(S,H,v,row[3],action==='slotLevelEnemyCut'?'ap=-'+u.lv+';dp=-'+u.lv:row[4],row[5],ctx);
    return {ok:!!T.length,n:T.length,killed:0};
  }
  if(action==='slotLevelGate'){
    const u=ctx.slotUnit;if(u?.kind!=='U'||S.players[u.owner].field[u.slot]!==u)return {ok:false,n:0,killed:0};
    const kill=row[3]==='destroy';if(kill?(u.lv<1||u.lv>2):(u.lv<3||u.lv>4))return {ok:false,n:0,killed:0};
    if(kill)H.destroy(S.players[u.owner],u,'effect');else apply(S,H,u,row[3],row[4],row[5],ctx);
    return {ok:true,n:1,killed:kill?1:0};
  }
  if(['slotOrdinalCut','slotOrdinalCopy','slotOrdinalMagic','slotOrdinalSouls'].includes(action)){
    const u=ctx.slotUnit,magic=['slotOrdinalMagic','slotOrdinalSouls'].includes(action);if(u?.kind!==(magic?'M':'U'))return {ok:false,n:0,killed:0};
    const v=fieldU(action==='slotOrdinalSouls'?me:foe)[+row[2].slice(-1)-1];if(!v)return {ok:false,n:0,killed:0};
    let value;
    if(action==='slotOrdinalCut'){if(v.lv>u.lv)return {ok:false,n:0,killed:0};value='ap=-'+(u.lv-v.lv);}
    if(action==='slotOrdinalCopy')value=STATS.map(k=>k+'='+H.stat(u,k)).join(';');
    if(action==='slotOrdinalMagic')value='ap=+'+u.lv+';hp=+'+u.lv;
    if(action==='slotOrdinalSouls'){const {a,w}=soulsOf(c,u);value='hp=+'+a+';ap=+'+w;}
    apply(S,H,v,row[3],value,row[5],ctx);return {ok:true,n:1,killed:S.players[v.owner].field[v.slot]===v?0:1};
  }
  if(['slotGraveLandDamage','slotMagicColoredSoul','slotTurnDigits','slotEnemyMagicDestroy','slotOtherPhysical'].includes(action)){
    const u=ctx.slotUnit,magic=['slotMagicColoredSoul','slotEnemyMagicDestroy'].includes(action);if(!u||u.kind!==(magic?'M':'U'))return {ok:false,n:0,killed:0};
    if(action==='slotMagicColoredSoul'){gainSoul(S,owner,'type=물소울;count='+soulsOf(c,u).a+';when=next_turn',null);return {ok:true,n:1,killed:0};}
    if(action==='slotEnemyMagicDestroy'){
      const m=foe.field.find(v=>v?.kind==='M');if(!m||m.lv>u.lv)return {ok:false,n:0,killed:0};
      foe.field[m.slot]=null;foe.grave.push(m.card);H.ev({e:'magicGone',p:foe.i,id:m.card.id});return {ok:true,n:1,killed:1};
    }
    let T=[u],value;
    if(action==='slotGraveLandDamage')value='hp='+foe.grave.filter(h=>S.cards[h.id]?.t==='L').length;
    if(action==='slotTurnDigits')value='dp='+Math.floor(S.turn/10)%10+';hp='+(S.turn%10);
    if(action==='slotOtherPhysical'){T=fieldU(me).filter(v=>v!==u);value='physical_damage='+Math.max(0,H.stat(u,'ap'));}
    for(const v of T)apply(S,H,v,row[3],value,row[5],ctx);
    return {ok:!!T.length,n:T.length,killed:T.filter(v=>S.players[v.owner].field[v.slot]!==v).length};
  }
  if(['slotHandLevelCut','slotHandLevelBoost','slotHandDiscard','slotMetalSoulCut'].includes(action)){
    const u=ctx.slotUnit;if(!u||!['U','M'].includes(u.kind))return {ok:false,n:0,killed:0};
    if(action==='slotMetalSoulCut'){
      if(u.kind!=='M'||cdOf(c,u).at!=='금속')return {ok:false,n:0,killed:0};
      const T=fieldU(foe).filter(v=>soulsOf(c,v).a===soulsOf(c,u).a),d=u.lv+1;
      for(const v of T)apply(S,H,v,'modify_stats','ap=-'+d+';hp=-'+d,row[5],ctx);
      return {ok:!!T.length,n:T.length,killed:T.filter(v=>foe.field[v.slot]!==v).length};
    }
    if(action==='slotHandDiscard'){
      if(u.kind!=='M')return {ok:false,n:0,killed:0};
      const T=handCards(me).filter(h=>['U','M'].includes(S.cards[h.id].t)&&(h.lvOv??S.cards[h.id].lv)<u.lv).slice(0,3);
      for(const h of T)handApply(S,H,owner,'ally_hand_all',h,'discard_card','','instant');
      return {ok:!!T.length,n:T.length,killed:T.length};
    }
    const cut=action==='slotHandLevelCut',P=cut?foe:me,T=handCards(P).filter(h=>S.cards[h.id].t===u.kind);
    for(const h of T)handApply(S,H,owner,cut?'enemy_hand_all':'ally_hand_all',h,'modify_level',cut?'level=-'+Math.ceil(u.lv/2)+';filter=무소울부터, 최소 1레벨':'level=+1;soul_type=유소울',row[5]);
    return {ok:!!T.length,n:T.length,killed:0};
  }
  if(action==='emptySlotDiscard'){
    if(ctx.slotUnit?.kind==='U')return {ok:false,n:0,killed:0};
    const h=handCards(me).find(h=>S.cards[h.id].t!=='L');if(!h)return {ok:false,n:0,killed:0};handRemove(me,h);me.grave.push(h);return {ok:true,n:1,killed:1};
  }
  if(action==='slotGuildEquip'){
    const u=ctx.slotUnit;if(u?.kind!=='U'||cdOf(c,u).aff!=='길단')return {ok:false,n:0,killed:0};
    const ids=row[4].slice(8,-1).split('·').map(x=>cardArg(x,'I'));H.equip(u,ids[Math.floor(S.rng.next()*ids.length)]);return {ok:true,n:1,killed:0};
  }
  if(action==='slotMagicBounce'){
    const u=ctx.slotUnit,m=foe.field.find(x=>x?.kind==='M'),len=x=>Array.from(cdOf(c,x).n.replace(/\s+/g,'')).length;
    if(u?.kind!=='U'||!m||handFull(foe)||(u.lv!==m.lv&&len(u)!==len(m)))return {ok:false,n:0,killed:0};
    foe.field[m.slot]=null;handAdd(foe,m.card);return {ok:true,n:1,killed:0};
  }
  if(['slotMagicTransform','slotMagicHandDestroy','slotMagicBackDestroy'].includes(action)){
    const u=ctx.slotUnit;if(u?.kind!=='M')return {ok:false,n:0,killed:0};const P=S.players[u.owner];
    if(P.field[u.slot]!==u)return {ok:false,n:0,killed:0};
    if(action==='slotMagicHandDestroy'||action==='slotMagicBackDestroy'){
      if(action==='slotMagicHandDestroy'?u.lv!==handCount(foe):u.lv>S.opt.backfield-foe.back.length)return {ok:false,n:0,killed:0};
      P.field[u.slot]=null;P.grave.push(u.card);H.ev({e:'magicGone',p:P.i,id:u.card.id});return {ok:true,n:1,killed:1};
    }
    if(row[1]==='슬롯 마법이 홀수 레벨'?u.lv%2!==1:row[1]==='슬롯 마법 레벨 ≤3'?u.lv>3:u.lv<=handCount(foe))return {ok:false,n:0,killed:0};
    const id=cardArg(row[4],'M'),slot=u.slot;
    P.field[slot]={kind:'M',card:{id,k:S.uid++,made:true},slot,owner:P.i,lv:S.cards[id].lv||0,acted:!!u.acted,placedTurn:S.turn};H.ev({e:'transform',p:P.i,slot,from:u.card.id,id});return {ok:true,n:1,killed:0};
  }
  if(['slotColoredSoul','slotNameCut','slotMagicHp','slotKillCut','slotWaveCut','slotItemBoost'].includes(action)){
    const u=ctx.slotUnit;if(!u||u.kind!==(action==='slotMagicHp'?'M':'U'))return {ok:false,n:0,killed:0};
    if(action==='slotColoredSoul'){const d=soulsOf(c,u).a;gainSoul(S,owner,'type=빛소울;count='+d+';when=next_turn',null);return {ok:true,n:1,killed:0};}
    if(action==='slotItemBoost')return {ok:true,n:itemBoost(u,row[4]),killed:0};
    let T=[u],value=row[4];
    if(action==='slotNameCut'){const len=x=>Array.from(cdOf(c,x).n.replace(/\s+/g,'')).length;T=fieldU(foe).filter(v=>len(v)===len(u)).slice(0,1);}
    if(action==='slotMagicHp'){T=fieldU(me);value='hp='+u.lv;}
    if(action==='slotKillCut'){T=fieldU(me);value='ap=-'+(u.kills||0);}
    if(action==='slotWaveCut'){const d=foe.back.filter(h=>S.cards[h.id].n==='파도지대').length;value='dp=-'+d+';hp=-'+d;}
    for(const v of T)apply(S,H,v,row[3],value,row[5],ctx);
    return {ok:true,n:T.length,killed:T.filter(v=>S.players[v.owner].field[v.slot]!==v).length};
  }
  if(['slotIllusionCoins','slotCoinBoost','slotLevelCut','slotMagicBoost','slotTurnDamage','slotApHpDifference'].includes(action)){
    const u=ctx.slotUnit;
    if(!u||u.kind!==(action==='slotMagicBoost'?'M':'U'))return {ok:false,n:0,killed:0};
    let T=[u],value=row[4],d=0;
    if(action==='slotIllusionCoins'){if(!['일루전','일루젼'].includes(cdOf(c,u).race))return {ok:false,n:0,killed:0};d=coinCount(u.coinEff||u.coin||{});value='ap=+'+d+';hp=+'+d;}
    if(action==='slotCoinBoost'){d=coinCount(u.coinEff||u.coin||{});T=fieldU(me).slice(0,HAND_SIZE-handCount(me));value='ap=+'+d;}
    if(action==='slotLevelCut'){d=u.lv;T=fieldU(me).slice(0,d);value='ap=-'+d+';dp=-'+d;}
    if(action==='slotMagicBoost'){T=fieldU(foe).slice(0,u.lv);value='dp=+2;hp=+2';}
    if(action==='slotTurnDamage')value='physical_damage='+(S.turn%10);
    if(action==='slotApHpDifference'&&Math.abs(H.stat(u,'ap')-H.stat(u,'hp'))<3)return {ok:false,n:0,killed:0};
    for(const v of T)apply(S,H,v,row[3],value,row[5],ctx);
    return {ok:true,n:T.length,killed:T.filter(v=>S.players[v.owner].field[v.slot]!==v).length};
  }
  if(action==='singleCruxEquip'){
    const T=fieldU(me);if(T.length!==1||cdOf(c,T[0]).aff!=='크룩스교국')return {ok:false,n:0,killed:0};
    H.equip(T[0],cardArg(row[4],'I'));return {ok:true,n:1,killed:0};
  }
  if(action==='monsterBoost'){
    const T=fieldU(me).filter(u=>cdOf(c,u).race==='몬스터'),d=Math.floor((T.length+handCd(c,me).filter(x=>x.t==='U'&&x.race==='몬스터').length)/2);
    for(const u of T)apply(S,H,u,'modify_stats','ap=+'+d+';hp=+'+d,'permanent',ctx);return {ok:true,n:T.length,killed:0};
  }
  if(action==='otherMonsterMagicDestroy'){
    const T=me.field.filter(u=>u?.kind==='M'&&u.card!==ctx.sourceCard&&S.cards[u.card.id].n==='몬스터그로잉');
    for(const u of T){me.field[u.slot]=null;me.grave.push(u.card);H.ev({e:'magicGone',p:me.i,id:u.card.id});}return {ok:true,n:T.length,killed:T.length};
  }
  if(action==='earthSealCount'){
    const E=fieldU(foe),count=fieldU(me).filter(u=>cdOf(c,u).at==='대지').length+handCd(c,me).filter(d=>d.t==='U'&&d.at==='대지').length,T=E.slice(0,count);
    for(const u of T)apply(S,H,u,'replace_skill','skill=일반공격',row[5],ctx);
    return {ok:true,n:T.length,killed:0,earthTargets:T,earthCount:E.length};
  }
  if(action==='earthSealDebuff'){
    const T=c.step?.earthTargets,d=c.step?.earthCount;if(!T||!Number.isSafeInteger(d))return {ok:false,n:0,killed:0};
    for(const u of T)if(foe.field[u.slot]===u)apply(S,H,u,'modify_stats','ap=-'+d+';dp=-'+d+';hp=-'+d,row[5],ctx);
    return {ok:true,n:T.length,killed:T.filter(u=>foe.field[u.slot]!==u).length,earthCount:d};
  }
  if(action==='earthSealBuff'){
    const u=fieldU(me).find(u=>cdOf(c,u).at==='대지'),d=c.step?.earthCount;if(!u||!Number.isSafeInteger(d))return {ok:false,n:0,killed:0};
    apply(S,H,u,'modify_stats','ap=+'+d+';hp=+'+d,row[5],ctx);return {ok:true,n:1,killed:0};
  }
  if(action==='fieldFirstCopyLast'){
    const u=foe.field.find(Boolean),F=me.field,slot=F.findLastIndex(Boolean)+1;
    if(!u||u.lv>=handCount(me)+handCount(foe)||slot>=F.length)return {ok:false,n:0,killed:0};
    if(u.kind==='U')H.summon(me,u.card.id,slot,{stun:true});
    else if(u.kind==='M'){F[slot]={kind:'M',card:{id:u.card.id,k:S.uid++,made:true},slot,owner,lv:S.cards[u.card.id].lv||0,acted:true,placedTurn:S.turn};H.ev({e:'magicMade',p:owner,id:u.card.id,slot});}
    else return {ok:false,n:0,killed:0};
    return {ok:true,n:1,killed:0};
  }
  if(action==='lowDeckFill'){
    if(me.deck.length+handCount(me)>10)return {ok:false,n:0,killed:0};
    const id=cardArg('프라이빗아이','U');
    while(!handFull(me)){handAdd(me,{id,k:S.uid++,made:true});n++;}
    for(let i=0;i<me.field.length;i++)if(!me.field[i]){H.summon(me,id,i,{});n++;}
    return {ok:true,n,killed:0};
  }
  if(action==='afterItemEquip'){
    const u=fieldU(me)[0],id=cardArg(row[4],'I');if(!u||!c.step?.hid)return {ok:false,n:0,killed:0};
    H.equip(u,id);return {ok:true,n:1,killed:0};
  }
  if(action==='afterDiscardSoul'){
    if(!c.step?.n)return {ok:false,n:0,killed:0};
    gainSoul(S,owner,row[4],null);return {ok:true,n:1,killed:0};
  }
  if(action==='turnIndexHp'){
    const T=fieldU(foe),u=T[(S.turn-1)%T.length],d=S.turn%10;
    if(!u)return {ok:false,n:0,killed:0};
    apply(S,H,u,'modify_stats','hp=-'+d,row[5],ctx);return {ok:true,n:1,killed:foe.field[u.slot]!==u?1:0};
  }
  if(action==='lethalCountSet'){
    const count=fieldU(me).filter(u=>!u.noAbility&&!u.sealed&&skNow(c.S,u).split('/').includes('치명공격')).length,T=fieldU(foe).slice(0,count);
    for(const u of T)apply(S,H,u,'set_stats','ap=1;hp=1',row[5],ctx);return {ok:true,n:T.length,killed:T.filter(u=>foe.field[u.slot]!==u).length};
  }
  if(action==='graveHellDamage'){
    const count=me.grave.filter(h=>S.cards[h.id].n==='헬크로스').length,T=fieldU(foe).slice(0,count),d=Math.min(5,count+2);
    for(const u of T)apply(S,H,u,'deal_damage','damage='+d+';order=DP→HP','instant',ctx);
    return {ok:true,n:T.length,killed:T.filter(u=>foe.field[u.slot]!==u).length};
  }
  if(action==='lightEquipDebuff'){
    const u=fieldU(me)[0];if(!u||cdOf(c,u).at!=='빛'||!(cdOf(c,u).eq||[]).includes('장비'))return {ok:false,n:0,killed:0};
    const T=fieldU(foe).slice(0,Math.max(0,Math.ceil(H.stat(u,'ap')/2))),d=Math.ceil(me.back.filter(h=>S.cards[h.id].at==='빛').length/2);
    for(const v of T)apply(S,H,v,'modify_stats','ap=-'+d+';dp=-'+d,row[5],ctx);return {ok:true,n:T.length,killed:0};
  }
  if(action==='jokerTaunt'||action==='jokerOtherDamage'){
    const isTaunt=u=>skNow(c.S,u).split('/').includes('조롱공격'),count=fieldU(me).filter(u=>cdOf(c,u).aff==='조커'&&(action==='jokerTaunt'?isTaunt(u):!isTaunt(u))).length,T=fieldU(foe).slice(0,count);
    for(const u of T)apply(S,H,u,action==='jokerTaunt'?'set_stats':'deal_damage',action==='jokerTaunt'?'ap=1;hp=1':'hp=3',row[5],ctx);
    return {ok:true,n:T.length,killed:T.filter(u=>foe.field[u.slot]!==u).length};
  }
  if(action==='guardBoost'){
    const count=1+[...handCards(me),...me.grave].filter(h=>S.cards[h.id].n==='방패강타').length,T=fieldU(me).filter(u=>cdOf(c,u).aff==='가드').slice(0,count);
    for(const u of T)giveStatus(S,H,u,'중급강화',3,ctx.src,row[6]);return {ok:true,n:T.length,killed:0};
  }
  if(action==='skillApCut'){
    const T=fieldU(foe).filter(u=>!u.noAbility&&hasSkill(c,u)),old=T.map(u=>H.stat(u,'ap'));let cut=0;
    for(const [i,u] of T.entries()){apply(S,H,u,'modify_stats','ap=-'+T.length,row[5],ctx);cut+=Math.max(0,old[i]-H.stat(u,'ap'));}
    return {ok:true,n:T.length,killed:0,cut};
  }
  if(action==='earthCutBoost'){
    const u=fieldU(me).find(u=>cdOf(c,u).at==='대지'),d=c.step?.cut;
    if(!u||!Number.isSafeInteger(d))return {ok:false,n:0,killed:0};
    apply(S,H,u,'modify_stats','ap=+'+d+';hp=+'+d,row[5],ctx);return {ok:true,n:1,killed:0};
  }
  if(action==='handSpaceMagicDestroy'){
    const u=foe.field.find(u=>u?.kind==='M'),space=HAND_SIZE*2-handCount(me)-handCount(foe);
    if(!u||u.lv>=space)return {ok:false,n:0,killed:0};
    foe.field[u.slot]=null;foe.grave.push(u.card);H.ev({e:'magicGone',p:foe.i,id:u.card.id});return {ok:true,n:1,killed:1,magicLevel:u.lv};
  }
  if(action==='destroyedMagicCoin'){
    const d=c.step?.magicLevel;if(!Number.isSafeInteger(d))return {ok:false,n:0,killed:0};
    const T=fieldU(me);for(const u of T)apply(S,H,u,'modify_coin','coin_rate=+'+(d*5)+'%',row[5],ctx);return {ok:true,n:T.length,killed:0};
  }
  if(action==='beastLevelSymbol'){
    const u=fieldU(me).find(u=>(cdOf(c,u).eq||[]).includes('야수'));if(!u)return {ok:false,n:0,killed:0};
    const T=fieldU(foe).filter(v=>v.lv<=u.lv);for(const v of T)apply(S,H,v,'set_symbol','ap=★0',row[5],ctx);return {ok:true,n:T.length,killed:0};
  }
  if(action==='neutralCostTransform'){
    const T=fieldU(foe).filter(u=>soulsOf(c,u).w>=4),id=cardArg('아포칼리움','U');
    for(const u of T)H.transform(u,id);return {ok:true,n:T.length,killed:0};
  }
  if(action==='equalHandDiscard'){
    if(handCount(me)!==handCount(foe))return {ok:false,n:0,killed:0};
    const T=handCards(foe);for(const h of T){handRemove(foe,h);foe.grave.push(h);}return {ok:true,n:T.length,killed:T.length};
  }
  if(action==='lizardEquip'){
    const id=cardArg(row[4].split(';')[0],'I'),T=fieldU(me).filter(u=>cdOf(c,u).race==='리자드');
    for(const u of T)H.equip(u,id);return {ok:true,n:T.length,killed:0};
  }
  if(action==='lizardCopy'||action==='equippedEnemyCopy'){
    const L=fieldU(me).filter(u=>cdOf(c,u).race==='리자드'),u=action==='lizardCopy'?(L.length>=2?L[0]:null):fieldU(foe).find(x=>x.item);
    if(!u)return {ok:false,n:0,killed:0};
    n=createCard(S,H,owner,'last_ally_field_unit',action==='equippedEnemyCopy'?'행동불능':'',{...ctx,copyId:u.card.id});
    return {ok:true,n,killed:0};
  }
  if(action==='graveMagicCopy'){
    const h=foe.grave.findLast(h=>S.cards[h.id].t==='M'),F=me.field,at=ctx.mslot==null?-1:ctx.mslot+1,end=F.findIndex((x,i)=>!x&&i>=at);
    if(!h||at<0||end<0)return {ok:false,n:0,killed:0};
    for(let i=end;i>at;i--){F[i]=F[i-1];if(F[i])F[i].slot=i;}
    F[at]={kind:'M',card:{id:h.id,k:S.uid++,made:true},slot:at,owner,lv:S.cards[h.id].lv||0,acted:false,placedTurn:S.turn};H.ev({e:'magicMade',p:owner,id:h.id,slot:at});
    return {ok:true,n:1,killed:0};
  }
  if(action==='terrainHandDifferenceSummon'){
    const count=Math.abs(handCd(c,me).filter(d=>d.t==='L').length-handCd(c,foe).filter(d=>d.t==='L').length);
    for(let i=0;i<count;i++){const k=createCard(S,H,owner,'next_ally_field_unit','고블린자폭병',{...ctx,mslot:ctx.mslot==null?undefined:ctx.mslot+i});if(!k)break;n+=k;}
    return {ok:true,n,killed:0};
  }
  if(action==='graveVampireBoost'){
    const h=me.grave.findLast(x=>x!==ctx.sourceCard),d=h?(h.lvOv??S.cards[h.id].lv??0):0;
    const T=fieldU(me).filter(u=>!u.noAbility&&!u.sealed&&skNow(c.S,u).split('/').some(s=>s.startsWith('흡혈')));
    for(const u of T)apply(S,H,u,'modify_stats','ap=+'+d+';hp=+'+d,row[5],ctx);
    return {ok:true,n:T.length,killed:0};
  }
  if(action==='pointMagicDestroy'){
    const m=foe.field.find(x=>x?.kind==='M'&&S.cards[x.card.id].dp>=50);if(!m)return {ok:false,n:0,killed:0};
    foe.field[m.slot]=null;foe.grave.push(m.card);H.ev({e:'magicGone',p:foe.i,id:m.card.id});return {ok:true,n:1,killed:1};
  }
  if(action==='crossApHp'){
    const a=fieldU(me)[0],b=fieldU(foe)[0];if(!a||!b)return {ok:false,n:0,killed:0};
    const ap=Math.max(0,H.stat(a,'ap')),hp=Math.max(0,H.stat(b,'hp'));
    apply(S,H,a,'set_stats','ap='+hp,'instant',ctx);apply(S,H,b,'set_stats','hp='+ap,'instant',ctx);
    return {ok:true,n:2,killed:foe.field[b.slot]!==b?1:0};
  }
  if(action==='endNameDestroy'){
    const h=me.hand[0],E=fieldU(foe);if(!h||!E.length)return {ok:false,n:0,killed:0};
    const len=x=>Array.from(cdOf(c,x).n.replace(/\s+/g,'')).length,u=[E[0],E.at(-1)].find(x=>len(x)===len(h));
    if(!u)return {ok:false,n:0,killed:0};
    handRemove(me,h);me.grave.push(h);if(!hpProtected(u)){H.destroy(foe,u,'effect');n++;}
    return {ok:true,n:1+n,killed:n};
  }
  if(action==='handMagicEnchantDestroy'){
    const lv=fieldU(me).length+fieldU(foe).length,T=handCards(foe).filter(h=>['M','E'].includes(S.cards[h.id].t)&&(h.lvOv??S.cards[h.id].lv)<=lv).slice(0,empties(me));
    for(const h of T){handRemove(foe,h);foe.grave.push(h);n++;}
    return {ok:true,n,killed:n};
  }
  if(['ownApDamage','pairedItemDamage','symbolApPool','beastPairDamage','elementalDamage','namePoolDamage'].includes(action)){
    const A=fieldU(me),E=fieldU(foe),len=u=>Array.from(cdOf(c,u).n.replace(/\s+/g,'')).length;
    if(action==='symbolApPool'){const u=A.find(u=>symOf(u,'ap'));return pooledDamage(S,H,foe,u?Math.max(0,H.stat(u,'ap')):0,'AP→DP→HP',ctx,row[6]);}
    if(action==='namePoolDamage'){return pooledDamage(S,H,foe,E.slice(0,empties(me)).reduce((n,u)=>n+len(u),0),'DP→HP',ctx,row[6]);}
    let T=E,values=[],order='HP';
    if(action==='ownApDamage'){T=E.filter(u=>(cdOf(c,u).eq||[]).some(a=>a==='장비'||a==='야수')&&H.stat(u,'hp')>6);values=T.map(u=>H.stat(u,'ap'));}
    if(action==='pairedItemDamage'){T=E.filter(u=>!u.item&&me.field[u.slot]?.kind==='U'&&me.field[u.slot].item);values=T.map(u=>S.cards[me.field[u.slot].item.id].lv||0);order='AP→DP→HP';}
    if(action==='beastPairDamage'){
      const u=A.find(u=>(cdOf(c,u).eq||[]).includes('야수'));T=E.slice(0,2);
      if(!u||T.reduce((n,v)=>n+Math.max(0,H.stat(v,'ap')),0)>H.stat(u,'dp')+H.stat(u,'hp'))return {ok:false,n:0,killed:0};
      values=T.map(()=>H.stat(u,'ap'));order='physical';
    }
    if(action==='elementalDamage'){
      const u=A.find(u=>cdOf(c,u).race==='엘레멘탈');if(!u)return {ok:false,n:0,killed:0};
      T=E.slice(0,1+[...handCards(me),...me.grave].filter(h=>S.cards[h.id].n==='재의의식').length);
      values=T.map(()=>len(u)+((u.coinEff||u.coin).ap?.n||0));order='AP→DP→HP';
    }
    for(const [i,u] of T.entries())apply(S,H,u,'deal_damage','damage='+Math.max(0,values[i])+';order='+order,'instant',{});
    return {ok:true,n:T.length,killed:T.filter(u=>foe.field[u.slot]!==u).length};
  }
  if(action==='handMagicTerrain'){
    const count=handCd(c,foe).filter(d=>d.t==='M').length,id=cardArg(row[4].split(';')[0],'L');
    for(let i=0;i<foe.back.length&&n<count;i++)if(S.cards[foe.back[i].id].lp>=1){foe.back[i]={id,k:S.uid++,made:true};n++;}
    synergy(S,null);return {ok:true,n,killed:0};
  }
  if(action==='sameTypeHandCopy'){
    const h=me.hand[0];if(!h)return {ok:false,n:0,killed:0};const t=S.cards[h.id].t;
    for(let i=1;i<me.hand.length;i++)if(me.hand[i]&&S.cards[me.hand[i].id].t===t){me.hand[i]={id:h.id,k:S.uid++,made:true};n++;}
    return {ok:true,n,killed:0};
  }
  if(action==='graveNcsHand'){
    if(HAND_SIZE-handCount(me)<2||foe.grave.length<2)return {ok:false,n:0,killed:0};
    for(let i=0;i<2;i++){const h=foe.grave.pop();handAdd(me,{id:h.id,k:h.k,costOv:ncsCost(S,h.id)});n++;}
    return {ok:true,n,killed:0};
  }
  if(action==='readyMoveLast'){
    const u=fieldU(me)[0];if(!u)return {ok:false,n:0,killed:0};
    const F=me.field,last=F.findLastIndex(Boolean);for(let i=u.slot;i<last;i++){F[i]=F[i+1];if(F[i])F[i].slot=i;}
    F[last]=u;u.slot=last;u.acted=false;u.st=(u.st||[]).filter(s=>s.name!=='행동불능');
    synergy(S,null);return {ok:true,n:1,killed:0};
  }
  if(action==='killCountDeck'){
    const count=fieldU(me).length,T=fieldU(foe).filter(u=>u.kills===count);
    for(const u of T){foe.field[u.slot]=null;if(u.item)foe.grave.push(u.item);foe.deck.unshift({id:u.card.id,k:S.uid++});n++;}
    if(n)S.rng.shuffle(foe.deck);synergy(S,null);return {ok:true,n,killed:0};
  }
  if(action==='terrainCountSummon'||action==='waterNineSummon'||action==='handSpaceCopy'||action==='halfMagicSummon'){
    if(action==='terrainCountSummon'&&me.back.length>foe.back.length||action==='waterNineSummon'&&me.back.filter(x=>S.cards[x.id].at==='물').length!==9)return {ok:false,n:0,killed:0};
    const src=fieldU(foe)[0];
    if(action==='handSpaceCopy'&&(!src||src.lv!==HAND_SIZE*2-handCount(me)-handCount(foe)))return {ok:false,n:0,killed:0};
    const count=action==='halfMagicSummon'?Math.ceil((foe.field.find(x=>x?.kind==='M')?.lv||0)/2):1;
    for(let i=0;i<count;i++){
      const k=createCard(S,H,owner,row[2],row[4].split(';')[0],{...ctx,...(action==='handSpaceCopy'?{copyId:src.card.id}:{}) ,mslot:ctx.mslot==null?undefined:ctx.mslot+i});
      if(!k)break;n+=k;
    }
    return {ok:true,n,killed:0};
  }
  if(action==='soulSlotStun'||action==='lastStun'){
    const u=action==='soulSlotStun'?foe.field[me.soul.t-1]:fieldU(foe).at(-1);
    if(u?.kind!=='U')return {ok:false,n:0,killed:0};
    giveStatus(S,H,u,'행동불능',1,ctx.src,row[6]);return {ok:true,n:1,killed:0};
  }
  if(['huntLevel','nameDestroy','lowestDestroy'].includes(action)){
    const own=action==='huntLevel'&&ctx.sourceCard&&!me.field.some(v=>v?.card===ctx.sourceCard)?1:0;
    const E=fieldU(foe),limit=Math.min(empties(me)-own,me.field.filter(Boolean).length+own),dark=handCd(c,me).filter(d=>d.at==='암흑').length;
    const T=action==='huntLevel'?E.filter(u=>u.lv<=limit):action==='nameDestroy'?E.filter(u=>Array.from(cdOf(c,u).n.replace(/\s+/g,'')).length===dark).slice(0,1):[...E].sort((a,b)=>a.lv-b.lv).slice(0,1);
    for(const u of T)if(!hpProtected(u)){H.destroy(foe,u,'effect');n++;}
    return {ok:true,n,killed:n};
  }
  if(action==='killGateDebuff'||action==='largeHpStun'||action==='noItemDefense'||action==='magicDefense'||action==='longestNameHp'){
    const E=fieldU(foe),A=fieldU(me),len=u=>Array.from(cdOf(c,u).n.replace(/\s+/g,'')).length;
    let T=E,value=row[4];
    if(action==='killGateDebuff'&&!E.some(u=>u.kills>=1))return {ok:false,n:0,killed:0};
    if(action==='largeHpStun')T=E.filter(u=>u.lv>=4&&H.stat(u,'hp')>H.stat(u,'ap'));
    if(action==='noItemDefense')T=[...A,...E].filter(u=>!u.item);
    if(action==='magicDefense')T=A.filter(u=>(cdOf(c,u).eq||[]).includes('마법'));
    if(action==='longestNameHp'){
      const max=Math.max(0,...E.map(len));T=E.filter(u=>len(u)===max);value='hp='+(HAND_SIZE*2-handCount(me)-handCount(foe));
    }
    const values=T.map(u=>action==='noItemDefense'?'dp='+Math.max(0,H.stat(u,'ap')):value);
    for(const [i,u] of T.entries())apply(S,H,u,row[3],values[i],row[5],ctx);
    return {ok:true,n:T.length,killed:T.filter(u=>S.players[u.owner].field[u.slot]!==u).length};
  }
  if(action==='lpNextSoul'){
    me.nextSoul.t+=Math.max(0,me.lp);return {ok:true,n:1,killed:0};
  }
  if(action==='itemTransform'){
    const id=cardArg('순수한영혼','U'),T=fieldU(foe).filter(u=>u.item);
    for(const u of T)H.transform(u,id);
    return {ok:true,n:T.length,killed:0};
  }
  if(action==='halfEnemyHp'||action==='skillCountDebuff'||action==='handMagicHp'||action==='prefixLevelDebuff'||action==='highLevelZero'||action==='earthquakeHp'){
    const T=fieldU(foe),skills=T.filter(u=>!u.noAbility&&hasSkill(c,u)).length,
      maxMagic=Math.max(0,...handCards(foe).filter(h=>S.cards[h.id].t==='M').map(h=>h.lvOv??S.cards[h.id].lv??0));
    const vals=T.map(u=>action==='halfEnemyHp'?Math.floor(H.stat(u,'hp')/2):action==='skillCountDebuff'?skills:action==='handMagicHp'?maxMagic:action==='prefixLevelDebuff'?foe.field.slice(0,u.slot).filter(Boolean).reduce((a,x)=>a+(x.lv||0),0):Math.floor(me.back.length/2));
    for(const [i,u] of T.entries()){
      const v=vals[i];if(action==='halfEnemyHp'&&H.stat(u,'hp')<5||action==='highLevelZero'&&u.lv<6)continue;
      const val=action==='halfEnemyHp'?'hp='+v:action==='skillCountDebuff'?'ap=-'+v+';dp=-'+v:action==='handMagicHp'?'hp=-'+v:action==='prefixLevelDebuff'?'ap=-'+v+';hp=-'+v:action==='highLevelZero'?'ap=0;dp=0':'hp='+v;
      if(foe.field[u.slot]===u){apply(S,H,u,row[3],val,row[5],ctx);n++;}
    }
    return {ok:true,n,killed:T.filter(u=>foe.field[u.slot]!==u).length};
  }
  if(action==='levelThreeFour'){
    const T=[...fieldU(me),...fieldU(foe)].filter(u=>u.lv===3||u.lv===4);
    for(const u of T){if(!hpProtected(u)){H.destroy(S.players[u.owner],u,'effect');n++;}}
    return {ok:true,n,killed:n};
  }
  if(action==='chainAp'){
    const T=fieldU(foe),hp=T.map(u=>Math.max(0,H.stat(u,'hp')));
    for(let i=1;i<T.length;i++)mod(H,T[i],'ap',-hp[i-1],false,{until:'turn'});
    return {ok:true,n:Math.max(0,T.length-1),killed:0};
  }
  if(action==='forestChain'){
    const total=fieldU(me).filter(u=>cdOf(c,u).at==='숲').slice(0,3).reduce((n,u)=>n+Math.max(0,H.stat(u,'ap')),0);
    return pooledDamage(S,H,foe,total,'AP→DP→HP',ctx,row[6]);
  }
  if(action==='halfApHp'){
    const u=fieldU(me)[0],v=fieldU(foe)[0];if(!u||!v)return {ok:false,n:0,killed:0};
    const d=Math.max(0,Math.floor((H.stat(u,'ap')+H.stat(u,'hp'))/2));
    apply(S,H,v,'deal_damage','hp='+d,'instant',{});return {ok:true,n:1,killed:foe.field[v.slot]!==v?1:0};
  }
  if(action==='waterHpChain'){
    const T=fieldU(foe);let rest=Math.max(0,me.back.filter(h=>S.cards[h.id].at==='물').length-T.reduce((n,u)=>n+Math.max(0,H.stat(u,'dp')),0)),killed=0;
    for(const u of T){if(!rest||hpProtected(u))break;const d=Math.min(rest,Math.max(0,H.stat(u,'hp')));if(!d)continue;
      apply(S,H,u,'deal_damage','hp='+d,'instant',{});rest-=d;n++;if(foe.field[u.slot]!==u)killed++;
    }
    return {ok:true,n,killed};
  }
  if(action==='scoutDamage'){
    const h=handCards(me).find(h=>S.cards[h.id].t==='U'&&S.cards[h.id].at==='금속');if(!h)return {ok:false,n:0,killed:0};
    const st=unitStats(S.cards[h.id],{B:me.back.length,H:handCount(me),F:me.field.filter(Boolean).length,T:S.turn});
    const d=Math.max(0,H.stat({...st,mods:(h.hm||[]).map(x=>({...x})),dmg:0},'ap'));
    const T=fieldU(foe).filter(u=>[1,2].includes(u.lv)&&!u.noAbility&&hasSkill(c,u));
    for(const u of T)apply(S,H,u,'deal_damage','physical_damage='+d,'instant',{});
    return {ok:true,n:T.length,killed:T.filter(u=>foe.field[u.slot]!==u).length};
  }
  if(action==='fiveRoundDamage'){
    const T=fieldU(foe);
    for(const [i,u] of T.entries()){
      const d=Math.floor(5/T.length)+(i<5%T.length?1:0);if(d){apply(S,H,u,'deal_damage','hp='+d,'instant',{});n++;}
    }
    return {ok:true,n,killed:T.filter(u=>foe.field[u.slot]!==u).length};
  }
  if(action==='illusionMove'){
    const F=foe.field,slots=F.map((x,i)=>x?i:-1).filter(i=>i>=0),cards=slots.map(i=>F[i]),count=Math.min(cards.length,Math.ceil(fieldU(me).filter(u=>cdOf(c,u).race==='일루젼'||cdOf(c,u).race==='일루전').length/2));
    const moved=cards.slice(0,count),rest=cards.slice(count).concat(moved);
    rest.forEach((x,i)=>{F[slots[i]]=x;x.slot=slots[i];});
    for(const u of moved){u.acted=true;if(u.kind==='U')giveStatus(S,H,u,'행동불능',1,null,null);}
    return {ok:true,n:moved.length,killed:0};
  }
  if(action==='terrainStun'){
    const count=handCd(c,foe).filter(x=>x.t==='L').length;
    const T=[...fieldU(me).slice(0,count),...fieldU(foe).slice(0,count)];
    for(const u of T)giveStatus(S,H,u,'행동불능',1,c.src,row[6]);return {ok:true,n:T.length,killed:0};
  }
  if(action==='terrainPair'){
    const a=me.back.map((x,i)=>S.cards[x.id].at==='물'?i:-1).filter(i=>i>=0).slice(0,2),
          b=foe.back.map((x,i)=>S.cards[x.id].at!=='물'?i:-1).filter(i=>i>=0).slice(0,2);
    if(me.lp===0||a.length<2||b.length<2)return {ok:false,n:0,killed:0};
    for(let i=0;i<2;i++){[me.back[a[i]],foe.back[b[i]]]=[foe.back[b[i]],me.back[a[i]]];n++;}
    synergy(S,null);return {ok:true,n,killed:0};
  }
  if(action==='beastStep'){
    const T=fieldU(me).filter(u=>(cdOf(c,u).eq||[]).includes('야수'));
    for(const [i,u] of T.entries())mod(H,u,'ap',T.length-i,false,{until:'turn'});
    return {ok:true,n:T.length,killed:0};
  }
  if(action==='attributeMagic'){
    const ids=Object.fromEntries(row[4].split(';').map(s=>{const [at,name]=s.split('=');return [at,cardArg(name,'M')];}));
    for(const [slot,h] of foe.hand.entries()){
      const d=h&&S.cards[h.id],id=d?.t==='M'&&ids[d.at];if(!id)continue;
      foe.hand[slot]={id,k:h.k,made:true};H.ev({e:'handFx',p:foe.i,id,op:row[3]});n++;
    }
    return {ok:true,n,killed:0};
  }
  if(action==='allyBounce'){
    const returned=[];
    for(const u of fieldU(me)){
      if(handFull(me))break;
      me.field[u.slot]=null;
      if(u.item){me.grave.push(u.item);H.ev({e:'itemGone',p:me.i,id:u.item.id});}
      const h={id:u.card.id,k:S.uid++};handAdd(me,h);returned.push(h);H.ev({e:'bounce',p:me.i,id:h.id});
    }
    synergy(S,null);return {ok:true,n:returned.length,killed:0,returned};
  }
  if(action==='killTransform'){
    const id=cardArg('순수한영혼','U');
    for(const u of fieldU(foe)){
      if(!(u.kills>0))continue;
      const bonus=Math.ceil(u.kills/2),slot=u.slot;H.transform(u,id);
      const x=foe.field[slot];if(x&&x!==u){mod(H,x,'ap',bonus,false,{until:'turn'});n++;}
    }
    return {ok:true,n,killed:0};
  }
  if(action==='reverseHpChain'){
    const T=fieldU(foe);let left=T.length?Math.max(0,H.stat(T[0],'hp')):0,killed=0;
    for(const u of T.reverse()){
      if(left<=0||hpProtected(u))break;
      const d=Math.min(left,Math.max(0,H.stat(u,'hp')));if(!d)continue;
      apply(S,H,u,'deal_damage','hp='+d,'instant',{});left-=d;n++;if(foe.field[u.slot]!==u)killed++;
    }
    return {ok:true,n,killed};
  }
  if(action==='magicStun'){
    for(const m of me.field)if(m?.kind==='M'){m.acted=true;n++;}return {ok:true,n,killed:0};
  }
  if(action==='dualVanish'){
    const u=fieldU(me)[0],m=foe.field.find(x=>x?.kind==='M');
    if(u){H.destroy(me,u,'effect');n++;}
    if(m){foe.field[m.slot]=null;foe.grave.push(m.card);H.ev({e:'magicGone',p:foe.i,id:m.card.id});n++;}
    return {ok:true,n,killed:n};
  }
  if(action==='lpLevelDestroy'){
    for(const u of fieldU(foe))if((u.lv===me.lp||u.lv===foe.lp)&&!hpProtected(u)){H.destroy(foe,u,'effect');n++;}
    return {ok:true,n,killed:n};
  }
  if(action==='abilityCountDamage'||action==='beastLevelDamage'){
    const T=fieldU(foe),A=fieldU(me);let damage=T.length;
    if(action==='beastLevelDamage'){
      const x=A.filter(u=>(cdOf(c,u).eq||[]).includes('야수')).sort((a,b)=>b.lv-a.lv)[0];
      if(!x)return {ok:true,n:0,killed:0};
      damage=Math.max(0,H.stat(x,'ap')-A.length-T.length);
    }
    for(const u of T){
      if(action==='abilityCountDamage'&&!(cdOf(c,u).eq||[]).some(k=>k==='장비'||k==='마법'))continue;
      apply(S,H,u,'deal_damage','damage='+damage+';order='+(action==='beastLevelDamage'?'DP→HP':'HP'),'instant',{});n++;
    }
    return {ok:true,n,killed:T.filter(u=>foe.field[u.slot]!==u).length};
  }
  if(action==='statusEquip'){
    const p=statusEndEquip(row),u=ctx.self||ctx.unit;
    if(ST(ctx.stName||'')!==p.name||!u||me.field[u.slot]!==u)return {ok:false,n:0,killed:0};
    H.equip(u,p.id);return {ok:true,n:1,killed:0};
  }
  if (action==='statusDiscard'){
    const name=row[1].replace(/ 해제$/,'').trim(),limit=+row[4].match(/최대 (\d+)장/)[1];
    if(ctx?.stName!==name)return {ok:false,n:0,killed:0};
    const L=handCards(me).filter(h=>S.cards[h.id]?.t!=='L').slice(0,limit);
    for(const h of L)if(handRemove(me,h)){me.grave.push(h);n++;H.ev({e:'handFx',p:owner,id:h.id,op:row[3]});}
    return {ok:true,n,killed:0};
  }
  if (action === 'coinSwap') {
    // 실제 배틀에서는 synergy를 다시 계산하지 않으므로 현재 코인에도 즉시 반영한다.
    const setCount = (u, count) => {
      u.stCoinSet = count;
      u.coinEff = Object.fromEntries(['ap', 'dp', 'hp'].map(k => [k, u.coin[k] ? { ...u.coin[k], n: count } : null]));
    };
    me.field.forEach((a, i) => {
      const b = foe.field[i]; if (!a || !b || a.kind !== 'U' || b.kind !== 'U') return;
      const an = coinCount(a.coinEff || a.coin), bn = coinCount(b.coinEff || b.coin);
      setCount(a, bn); setCount(b, an); n += 2;
    });
  } else if (action === 'mirror') {
    const last = foe.field.length - 1;
    foe.field.reverse();
    foe.field.forEach((x, i) => { if (x) { x.slot = i; if (i !== last - i) n++; } });
  } else if (action === 'allyUnitMirror') {
    // 유닛만 대칭 위치로 이동. 반대편 칸에 마법이 있으면 덮어쓰지 않는다.
    const F=me.field;
    for(let i=0,j=F.length-1;i<j;i++,j--){
      const a=F[i],b=F[j];if((a&&a.kind!=='U')||(b&&b.kind!=='U'))continue;
      F[i]=b;F[j]=a;if(a){a.slot=j;n++;}if(b){b.slot=i;n++;}
    }
  } else if (action === 'gravePileSwap') {
    n=me.grave.length+foe.grave.length;[me.grave,foe.grave]=[foe.grave,me.grave];
  } else if (action === 'enemyMagicSwap') {
    const m=foe.field.find(x=>x?.kind==='M'),i=foe.hand.findIndex(h=>h&&S.cards[h.id]?.t==='M');
    if(m&&i>=0){
      const h=foe.hand[i];foe.hand[i]=m.card;
      foe.field[m.slot]={kind:'M',card:h,slot:m.slot,lv:h.lvOv??(S.cards[h.id].lv||0),owner:foe.i,acted:false,placedTurn:S.turn};
      H.ev({e:'bounce',p:foe.i,id:m.card.id});H.ev({e:'magicSet',p:foe.i,id:h.id,slot:m.slot,hidden:true});n=2;
    }
  } else if (action === 'lowLevelCrossHand') {
    for(const [P,Q] of [[me,foe],[foe,me]])for(const u of fieldU(P)){
      if(![1,2].includes(u.lv)||handFull(Q))continue;
      P.field[u.slot]=null;
      if(u.item){P.grave.push(u.item);H.ev({e:'itemGone',p:P.i,id:u.item.id});}
      handAdd(Q,{id:u.card.id,k:S.uid++});H.ev({e:'bounce',p:Q.i,id:u.card.id});n++;
    }
    if(n)synergy(S,null);
  } else if (action === 'heroRemove') {
    const h = (foe.hero || []).shift();
    if (h) { n = 1; H.ev({ e: 'heroRemoved', p: foe.i, name: h.n }); }
  } else if (action === 'zoneSwap') {
    for (const P of [me, foe]) {
      // 소각장 순서와 핸드 슬롯을 보존하며 기존 카드 객체끼리만 교환한다.
      const g = P.grave.map((x, i) => ({ x, i })).filter(({ x }) => S.cards[x.id]?.t === 'M'
        && !(P === me && x === c.sourceCard));
      let k = 0;
      for (let i = 0; i < P.hand.length && k < g.length; i++) {
        const h = P.hand[i]; if (!h || S.cards[h.id]?.t !== 'L') continue;
        const { x, i: j } = g[k++]; P.hand[i] = x; P.grave[j] = h; n++;
      }
    }
  }
  return { ok: true, n, killed: 0 };
}
function magicRun(S, H, owner, row, c, ctx) {
  const [, , target, op, value] = row, me = S.players[owner], foe = S.players[1 - owner];
  const itemId=namedHandItem(row);
  if(itemId){
    if(handFull(me))return {ok:true,n:0,killed:0};
    handAdd(me,{id:itemId,k:S.uid++,made:true});H.ev({e:'toHand',p:owner,id:itemId});
    return {ok:true,n:1,killed:0};
  }
  if(equipUnitCopy(row)){
    const u=ctx.unit,F=me.field,no={ok:true,n:0,killed:0};
    if(!u||u.owner!==owner||F[u.slot]!==u||u.lv>2||!u.item)return no;
    const at=u.slot+1,end=F.findIndex((x,i)=>i>=at&&!x);
    if(end<0)return no;
    for(let i=end;i>at;i--){F[i]=F[i-1];if(F[i])F[i].slot=i;}
    F[at]=null;H.summon(me,u.card.id,at,{});
    return {ok:true,n:1,killed:0};
  }
  if(doubleChain(row)){
    const u=ctx.unit,v=fieldU(me).find(x=>x!==u&&!x.item),id=u?.item?.id;
    if(ctx.skipDoubleChain||!id||id!==ctx.src||!v||me.field[u.slot]!==u)return {ok:true,n:0,killed:0};
    H.equip(v,id,{skipDoubleChain:true});return {ok:true,n:1,killed:0};
  }
  const equipMagic=equipMagicPlan(row);
  if(equipMagic){
    const u=ctx.unit,F=me.field,no={ok:true,n:0,killed:0};
    if(!u||u.owner!==owner||F[u.slot]!==u||u.lv<1)return no;
    const id=equipMagic[u.lv<=2?0:u.lv<=4?1:2];
    let at=F.length;while(at>0&&!F[at-1])at--;   // 원작: 유닛 앞이 아니라 필드 맨 뒤에 놓임
    if(at>=F.length){at=F.findIndex(x=>!x);if(at<0)return no;}
    F[at]={kind:'M',card:{id,k:S.uid++,made:true},slot:at,owner,lv:S.cards[id].lv||0,acted:false,placedTurn:S.turn};
    H.ev({e:'magicMade',p:owner,id,slot:at});return {ok:true,n:1,killed:0};
  }
  const grave=graveCreatePlan(row);
  if(grave){
    // 같은 효과의 종족 필수 조건이 DB의 생성 행에는 생략된 경우.
    if(grave.kind==='1'&&['이방인포획','엘프의고향'].includes(S.cards[grave.id]?.n)&&!fieldU(me).some(u=>inGroup(cdOf(c,u),'엘프','종족')))return {ok:true,n:0,killed:0};
    let ids=[];
    if(grave.kind==='slot'){const u=ctx.slotUnit;if(u&&u.owner===owner&&me.field[u.slot]===u)ids=[u.card.id];}
    else if(grave.kind==='enemyCopy')ids=[...handCards(foe).filter(h=>S.cards[h.id].t==='U').map(h=>h.id),...fieldU(foe).map(u=>u.card.id)];
    else if(grave.kind==='handBottom')ids=handCards(me).filter(h=>S.cards[h.id].t==='U').map(h=>h.id);
    else {const n=grave.kind==='1'?1:grave.kind==='아군+적군 필드 유닛 수'?fieldU(me).length+fieldU(foe).length:grave.kind==='아군 전체 유닛 킬 수 합×2'?2*fieldU(me).reduce((a,u)=>a+(u.kills||0),0):0;
      if(Number.isSafeInteger(n)&&n>0)ids=Array(n).fill(grave.id);}
    return {ok:true,n:addGraveCopies(S,H,me,ids,grave.kind==='handBottom'),killed:0};
  }
  const change=fieldChangePlan(row);
  if(change){
    const no={ok:true,n:0,killed:0},yes={ok:true,n:1,killed:0};
    if(change.kind==='enemyMagic'||change.kind==='nextSame'){
      let u;
      if(change.kind==='enemyMagic'){
        const prod=Object.keys(prodOf(c,me)),a=fieldU(me)[0];u=foe.field.find(x=>x?.kind==='M');
        if(!a||!u||!prod.length||!prod.every(x=>x===change.at)||u.lv>H.stat(a,'ap'))return no;
      }else{
        const src=ctx.slotUnit;
        if(!src||src.owner!==owner||me.field[src.slot]!==src)return no;
        u=me.field.find(x=>x&&x.slot>src.slot&&x.kind===src.kind);if(!u)return no;
      }
      const P=S.players[u.owner],slot=u.slot;
      if(u.item)P.grave.push(u.item);
      P.field[slot]={kind:'M',card:{id:change.id,k:S.uid++,made:true},slot,owner:P.i,lv:S.cards[change.id].lv||0,acted:!!u.acted,placedTurn:S.turn};
      H.ev({e:'transform',p:P.i,slot,from:u.card.id,id:change.id});return yes;
    }
    if(change.kind==='groupCopy'){
      const u=fieldU(me).find(x=>x.lv<=change.lv&&cdOf(c,x).dp<change.dp&&inGroup(cdOf(c,x),change.group,'종족'));
      if(!u||c.mslot==null)return no;
      const n=createCard(S,H,owner,'next_ally_field_unit','card='+S.cards[u.card.id].n,{...ctx,copyId:u.card.id});
      return {ok:true,n,killed:0};
    }
    if(change.kind==='deckCopy'){
      const d=S.cards[ctx.src],lv=ctx.sourceCard?.lvOv??d?.lv;
      if(ctx.src!==change.id||!Number.isSafeInteger(lv)||lv>=change.lv||lv<0)return no;
      const h={id:change.id,k:S.uid++,made:true,lvOv:lv+1,lvPerm:true,costOv:{a:{},t:lv+1}};
      foe.deck.push(h);S.rng.shuffle(foe.deck);H.ev({e:'toDeck',p:foe.i,id:h.id});return yes;
    }
  }
  const sourceCopy=copySourcePlan(row);
  if(sourceCopy){
    const F=me.field;let id,at,source;
    if(sourceCopy.kind==='handMagic'){
      const h=handCards(me).find(x=>S.cards[x.id].t==='M'&&S.cards[x.id].at===sourceCopy.at);
      if(h&&Number.isInteger(c.mslot)){id=h.id;at=c.mslot+1;}
    }else{
      source=ctx.slotUnit;
      const d=source&&S.cards[source.card.id];
      if(source&&source.owner===owner&&F[source.slot]===source&&d){
        if(sourceCopy.kind==='slotMagic'&&source.kind==='M'&&d.at===sourceCopy.at&&source.lv<handCount(me)&&d.dp<sourceCopy.dp){id=source.card.id;at=source.slot+1;}
        if(sourceCopy.kind==='fieldLast'){
          const a=F.filter(Boolean);
          if(a.length>=sourceCopy.count&&a.every(x=>x.kind===source.kind&&S.cards[x.card.id].at===sourceCopy.at&&x.lv<=sourceCopy.lv&&S.cards[x.card.id].dp<sourceCopy.dp)){
            id=source.card.id;at=a.at(-1).slot+1;
          }
        }
      }
    }
    if(!id||!Number.isInteger(at)||at<0||at>=F.length)return {ok:true,n:0,killed:0};
    const end=F.findIndex((x,i)=>i>=at&&!x);
    if(end<0)return {ok:true,n:0,killed:0};
    for(let i=end;i>at;i--){F[i]=F[i-1];if(F[i])F[i].slot=i;}
    F[at]=null;
    if(S.cards[id].t==='U')H.summon(me,id,at,{});
    else{F[at]={kind:'M',card:{id,k:S.uid++,made:true},slot:at,owner,lv:S.cards[id].lv||0,acted:false,placedTurn:S.turn};H.ev({e:'magicMade',p:owner,id,slot:at});}
    return {ok:true,n:1,killed:0};
  }
  const nextUnits=nextUnitsByHand(row);
  if(nextUnits){
    const n=handCd(c,me).filter(d=>d.t==='U'&&d.at===nextUnits.at).length;
    if(c.mslot==null)return {ok:false,n:0,killed:0};
    let made=0;
    for(let i=0;i<n;i++){const k=createCard(S,H,owner,target,'card='+nextUnits.name,{...ctx,mslot:c.mslot+i});if(!k)break;made+=k;}
    return {ok:true,n:made,killed:0};
  }
  if(row[0]==='on_enchant'&&target==='slot_unit'&&op==='equip_card'&&value==='item=랜덤'&&row[1]==='슬롯 유닛이 아이템 미장착'){
    const u=ctx.slotUnit;
    if(!u||u.kind!=='U'||u.item||!H.canEquip)return {ok:true,n:0,killed:0};
    const ids=Object.keys(S.cards).sort().filter(id=>S.cards[id].t==='I'&&H.canEquip(u,S.cards[id]));
    if(!ids.length)return {ok:true,n:0,killed:0};
    H.equip(u,ids[Math.floor(S.rng.next()*ids.length)]);return {ok:true,n:1,killed:0};
  }
  if(row[0]==='activated'&&target==='slot_card'&&op==='apply_status'&&row[1]==='적 필드 슬롯 번호=아군 필드 빈 공간 수'){
    const u=foe.field[empties(me)-1],a=statusArg(value,row[5]);
    if(!u||u.kind!=='U'||!a)return {ok:true,n:0,killed:0};
    giveStatus(S,H,u,a.name,a.turns,ctx.src,row[6]);return {ok:true,n:1,killed:0};
  }
  if(handMagicDestroy(row)){
    const T=handCards(foe).filter(h=>S.cards[h.id].t==='M').slice(0,empties(me));
    for(const h of T)handApply(S,H,owner,'enemy_hand_all',h,'destroy','','instant');
    return {ok:true,n:T.length,killed:T.length};
  }
  const copied=copyFieldSkill(row);
  if(copied){
    const source=fieldU(sideOf(c,copied.side))[copied.index];
    if(!source||source.sealed)return {ok:true,n:0,killed:0};
    const name=(source.gsk?.name||cdOf(c,source).sk||'').split('/').find(n=>n&&n!=='일반공격'&&skillLib(S).m[n]);
    if(!name)return {ok:true,n:0,killed:0};
    const T=resolveTargets(S,owner,target,ctx);
    for(const u of T)grantSkill(S,H,u,name,row[5],ctx.src);
    return {ok:true,n:T.length,killed:0};
  }
  const ordered=orderedDamage(row);
  if(ordered){
    const amount=ordered.amount(c,null);
    if(!Number.isSafeInteger(amount)){H.ev({e:'skip',id:c.src,eff:row[6],op,why:'numeric_runtime'});return {ok:false,n:0,killed:0};}
    return pooledDamage(S,H,foe,Math.max(0,amount),ordered.order,ctx,row[6]);
  }
  const zone=runZoneTransfer(S,H,c,row);if(zone)return zone;
  const board = runBoardAction(S, H, owner, row, c, ctx); if (board) return board;
  const pair=runStatPair(S,H,c,row,ctx);if(pair)return pair;
  if (row[0] === 'turn_start' && op === 'generate_soul' && S.cards[ctx.src] && S.cards[ctx.src].t === 'M') {                  // 3-24: 다음 턴 소울 생성(마법)
    if (row[1].trim() === '적군 덱 수 > 아군 덱 수' && !(foe.deck.length > me.deck.length)) return { ok: false, n: 0, killed: 0 };
    const k = value.match(/count=([^;]+);when=next_turn$/)[1], f = /^\+?\d+$/.test(k) ? () => +k : mexpr(k);
    const amount=f(c,null);
    if(!Number.isSafeInteger(amount)){H.ev({e:'skip',id:c.src,eff:row[6],op,why:'numeric_runtime'});return {ok:false,n:0,killed:0,skipped:true};}
    gainSoul(S,owner,value.replace(/count=[^;]+/,'count='+Math.max(0,amount)),null);
    return { ok: true, n: 1, killed: 0 };
  }
  if (op === 'move_card' && row[0] === 'activated' && VANISH.test(value)) {   // 3-23: 양 진영 필드 카드(유닛·마법, 유닛의 아이템 포함)를 전부 각 주인의 소각장으로. '파괴'가 아니라 이동이라 파괴시 효과 없음(Claude 판단). 조건은 위에서 이미 검사
    let n = 0;
    for (const P of S.players) P.field.forEach((x, i) => {
      if (!x) return;
      if (x.kind === 'U' && x.item) P.grave.push(x.item);
      P.grave.push(x.card); P.field[i] = null; n++; H.ev({ e: 'vanish', p: P.i, slot: i, id: x.card.id });
    });
    return { ok: true, n, killed: 0 };
  }
  if (op === 'move_card' && MAGIC_REVIVE.test(value)) {            // 3-19: 소각장 맨 위 유닛을 새 카드로 필드 맨 뒤(마지막 유닛 다음 빈칸)에 소환. 빈칸 없으면 실패
    const top = graveTop(S, me, c.src), d = top && S.cards[top.id];
    if (!d || d.t !== 'U') return { ok: true, n: 0, killed: 0 };
    let last = -1; me.field.forEach((x, i) => { if (x) last = i; });
    const slot = me.field.findIndex((x, i) => !x && i > last); if (slot < 0) return { ok: true, n: 0, killed: 0 };
    me.grave.splice(me.grave.lastIndexOf(top), 1); H.summon(me, top.id, slot, {});
    return { ok: true, n: 1, killed: 0, sat: d.at };
  }
  if (op === 'move_card' && MAGIC_BOUNCE.test(value)) {            // 3-19: 적 필드 첫 마법을 원본 카드로 적 핸드로(꽉 차면 아무 일 없음)
    const m = foe.field.find(x => x && x.kind === 'M');
    if (!m || handFull(foe)) return { ok: true, n: 0, killed: 0 };
    foe.field[m.slot] = null; handAdd(foe, { id: m.card.id, k: S.uid++ }); H.ev({ e: 'bounce', p: foe.i, id: m.card.id });
    return { ok: true, n: 1, killed: 0 };
  }
  if(row[0]==='on_enchant'&&target==='slot_card'&&op==='destroy'&&value===''){
    const u=ctx.slotUnit;
    if(!u||S.players[u.owner].field[u.slot]!==u||u.kind==='U'&&hpProtected(u))return {ok:true,n:0,killed:0};
    H.destroy(S.players[u.owner],u,'effect');
    return {ok:true,n:1,killed:S.players[u.owner].field[u.slot]!==u?1:0};
  }
  if (isMagicKill(target, op, value)) {                            // 적 필드 마법 1(앞에서부터 첫 마법) 파괴
    const m = foe.field.find(x => x && x.kind === 'M');
    if (!m) return { ok: true, n: 0, killed: 0 };
    const kl = value.match(KILL_LV);                                 // 레벨 한도: 아군 남은 무소울 × N (넘으면 파괴 실패)
    if (kl && m.lv > me.soul.t * +kl[1]) return { ok: true, n: 0, killed: 0 };
    H.destroy(foe, m, 'effect'); return { ok: true, n: 1, killed: 1, lv: m.lv, slot: m.slot };
  }
  { const uk = op === 'destroy' && target === 'enemy_field_unit_1' && value.match(UNIT_KILL);
    if (uk) {
      const t = fieldU(foe).find(u => inGroup(cdOf(c, u), uk[1], ''));
      if (!t) return { ok: true, n: 0, killed: 0 };
      const lv = t.lv; if (!hpProtected(t)) H.destroy(foe, t, 'effect');
      const dead = foe.field[t.slot] !== t; return { ok: true, n: 1, killed: dead ? 1 : 0, ...(dead ? { lv } : {}) };
    } }
  if (op === 'create_card' && target === 'own_player' && value === HAND_REGEN) {
    const id = c.step.hid; if (!id || handFull(me)) return { ok: true, n: 0, killed: 0 };
    handAdd(me, { id, k: S.uid++, made: true }); H.ev({ e: 'toHand', p: owner, id }); return { ok: true, n: 1, killed: 0 };
  }
  if (op === 'destroy' && /^(ally|enemy)_backfield_terrain$/.test(target) && TERR.test(value)) {   // 앞(1번)부터
    const P = target.startsWith('ally') ? me : foe, n = +((value.match(/count=(\d+)/) || [])[1] || 1); let k = 0;
    for (; k < n && P.back.length; k++) { const L = P.back.shift(); P.grave.push(L); H.ev({ e: 'terrainGone', p: P.i, id: L.id }); }
    return { ok: true, n: k, killed: k };
  }
  if (op === 'create_card' && target === 'own_player') {           // 핸드에 새로 만듦(핸드가 꽉 차면 안 생김)
    const pl = poolIds(value), id = pl ? pl[Math.floor(S.rng.next() * pl.length)] : nameId(value.match(HAND_MAKE)[1]);
    if (!id || handFull(me)) return { ok: true, n: 0, killed: 0 };
    handAdd(me, { id, k: S.uid++, made: true, ...(pl ? { costOv: ncsCost(S, id) } : {}) }); H.ev({ e: 'toHand', p: owner, id });
    return { ok: true, n: 1, killed: 0 };
  }
  if (op === 'remove_soul' && target === 'own_player') {
    const m = value.replace(/\s+(?=소울)/g, '').match(SOUL_ALL); if (!m) return null;
    const n = me.soul.a[m[1]] || 0; me.soul.a[m[1]] = 0; me.soul.t = Math.max(0, me.soul.t - n);
    H.ev({ e: 'soulGone', p: owner, at: m[1], n }); return { ok: true, n: n ? 1 : 0, killed: 0 };
  }
  if (HANDT.test(target) && handParse(op, value, row[5])) {          // 핸드 대상(3-12)
    const K = row[1] ? parseCond(row[1], false) : null;
    const ok = h => !K || K.filters.every(f => { try { return f(c, h); } catch { return false; } });
    const pa = handParse(op, value, row[5]);
    const ok2 = pa.item ? (h => S.cards[h.id].t === 'I' && ok(h)) : ok;
    let L = handTargets(S, owner, target, op, ok2);
    if (pa.item || (pa.kill && /count=1/.test(value))) L = L.slice(0, 1);   // 3-13: 1장만
    const hid = L[0] && L[0].id;
    for (const h of L) handApply(S, H, owner, target, h, op, value, row[5]);
    return { ok: true, n: L.length, killed: 0, ...(hid && pa.kill && pa.item ? { hid } : {}) };   // 3-18: 파괴한 핸드 아이템 이름을 앞 단계 결과로
  }
  if (target === 'all_enemies' && op === 'set_stats' && value === FIREDUST) {   // 3-23 불의가루(사용자 확정 12-19: DP가 0이면 HP 0이 되어 파괴): 적 필드 유닛 중 AP가 자기 레벨보다 작은 유닛마다 HP를 자기 DP 값으로(그 턴만)
    const L = fieldU(foe).filter(u => H.stat(u, 'ap') < u.lv); let killed = 0;
    for (const u of L) { apply(S, H, u, 'set_stats', 'hp=' + Math.max(0, H.stat(u, 'dp')), row[5], { ...ctx, eid0: row[6] }); if (foe.field[u.slot] !== u) killed++; }
    return { ok: true, n: L.length, killed };
  }
  if (target === 'all_enemies' && op === 'set_stats' && value === 'hp=1' && row[1] === TOPHP) {   // 3-23 콜라이트닝 1행(Claude 판단): 적 필드에서 현재 HP가 가장 높은 유닛 1장(같으면 앞쪽)의 HP를 1로(그 턴만). 줄어든 HP를 다음 행으로 넘김
    const L = fieldU(foe); if (!L.length) return { ok: true, n: 0, killed: 0 };
    const top = L.reduce((b, u) => (H.stat(u, 'hp') > H.stat(b, 'hp') ? u : b)), before = H.stat(top, 'hp');
    apply(S, H, top, 'set_stats', 'hp=1', row[5], { ...ctx, eid0: row[6] });
    return { ok: true, n: 1, killed: 0, top, red: Math.max(0, before - H.stat(top, 'hp')) };
  }
  if (target === 'all_enemies' && op === 'deal_damage' && TOPHP_DMG.test(value)) {   // 3-23 콜라이트닝 2행(Claude 판단): 최고 HP 유닛을 뺀 적 유닛 중 앞에서부터 (아군 필드 빈 칸 수 − 1)장에게, 줄어든 HP만큼 물리 데미지. 빈 칸 수는 발동한 마법이 비운 칸까지 셈(폭풍우 등 기존 방식과 같음)
    const n = Math.max(0, empties(me) - 1), red = c.step.red || 0;
    const T = c.step.top ? fieldU(foe).filter(u => u !== c.step.top).slice(0, n) : []; let killed = 0;
    for (const u of T) { apply(S, H, u, 'deal_damage', `damage=${red};type=physical`, 'instant', { ...ctx, eid0: row[6] }); if (foe.field[u.slot] !== u) killed++; }
    return { ok: true, n: T.length, killed };
  }
  if (op === 'set_stats' && target === 'all_allies' && GFILT.test(value)) {   // 3-23 생물연구소(Claude 판단): 아군 필드 유닛 중 그 종족·소속인 유닛마다 값으로 바꿈(그 턴만)
    const g = value.match(GFILT), L = fieldU(me).filter(u => inGroup(cdOf(c, u), g[2], g[3]));
    for (const u of L) apply(S, H, u, 'set_stats', g[1], row[5], { ...ctx, eid0: row[6] });
    return { ok: true, n: L.length, killed: 0 };
  }
  if (op === 'deal_damage' && target === 'all_enemies' && value === GUST) {   // 3-23 거스트윈드(사용자 확정 12-17: 합계 12를 1번부터 넣고 남으면 다음 유닛으로. 한 유닛이 받는 양 = 깎일 수 있는 AP+DP+HP, 파괴되면 남은 양은 다음 유닛으로. ★·▲ HP 유닛은 전부 받음)
    let rem = 12, n = 0, killed = 0;
    for (const u of fieldU(foe)) {
      if (rem <= 0) break;
      const cap = (symOf(u, 'ap') === '★' || symOf(u, 'ap') === '▲' ? 0 : Math.max(0, H.stat(u, 'ap'))) + (symOf(u, 'dp') === '★' || symOf(u, 'dp') === '▲' ? 0 : Math.max(0, H.stat(u, 'dp'))) + (hpProtected(u) ? Infinity : Math.max(0, H.stat(u, 'hp')));
      const take = Math.min(rem, cap); rem -= take; n++;
      apply(S, H, u, 'deal_damage', `damage=${take};order=AP→DP→HP`, 'instant', { ...ctx, eid0: row[6] }); if (foe.field[u.slot] !== u) killed++;
    }
    return { ok: true, n, killed };
  }
  if (op === 'deal_damage' && target === 'enemy_field_unit_1' && value === HIDEV) {   // 3-23 하이딩어택(Claude 판단): 아군 핸드 유닛 레벨 합만큼, 적 필드 앞 2장에게 각각 방체 단계별 피해
    const n = handCd(c, me).filter(d => d.t === 'U').reduce((t, d) => t + (d.lv || 0), 0), T = fieldU(foe).slice(0, 2); let killed = 0;
    for (const u of T) { apply(S, H, u, 'deal_damage', `damage=${n};order=AP→DP→HP`, 'instant', { ...ctx, eid0: row[6] }); if (foe.field[u.slot] !== u) killed++; }
    return { ok: true, n: T.length, killed };
  }
  if (op === 'create_card' && target === 'last_ally_field_unit' && HAWK.test(value)) {   // 3-24 호크맨의지원(Claude 판단): (적 덱 수−아군 덱 수)×적 필드 유닛 수 장의 유닛을 맨 뒤에 행동 가능으로 한 장씩(빈칸 있는 만큼만)
    const k = Math.max(0, foe.deck.length - me.deck.length) * fieldU(foe).length; let made = 0;
    for (let i = 0; i < k && i < 5; i++) { const m1 = createCard(S, H, owner, target, 'card=' + value.match(HAWK)[1], ctx); if (!m1) break; made += m1; }
    return { ok: true, n: made, killed: 0 };
  }
  if (op === 'deal_damage' && target === 'enemy_field_unit_1' && MAGEV.test(value)) {   // 3-24 메이거스비젼(원문 "위자드소속 유닛 수×5만큼 적필드 유닛1부터 공방체 단계별 데미지", Claude 판단): 거스트윈드처럼 1번부터 채우고 남으면 다음 유닛
    const g = value.match(MAGEV), k = fieldU(me).filter(u => inGroup(cdOf(c, u), g[1], '소속')).length * +g[2];
    return pooledDamage(S, H, foe, k, 'AP→DP→HP', ctx, row[6]);
  }
  if (op === 'deal_damage' && target === 'all_enemies' && value === POWNAME) {   // 3-24 파워오브네임(원문 "아군 필드 빈공간수만큼의 적 이름수합으로 적 1부터 방/체 단계별 데미지", Claude 판단): 적 앞 n장의 이름 글자 수(띄어쓰기 뺀) 합을 DP→HP로 1번부터 이어받기
    const n = me.field.filter(x => !x).length, k = fieldU(foe).slice(0, n).reduce((t, u) => t + c.S.cards[u.card.id].n.replace(/\s+/g, '').length, 0);
    return pooledDamage(S, H, foe, k, 'DP→HP', ctx, row[6]);
  }
  if (op === 'set_stats' && target === 'all_enemies' && value === POISON) {   // 3-24 치명독분사(원문 "아군 치명기술 보유 유닛 수만큼의 적군은 =1/0/=1", Claude 판단): 적 필드 앞에서부터 그 수만큼의 유닛 능력치를 AP 1·DP 0·HP 1로(1턴). 치명기술 = 기술 이름에 '치명'이 들어간 것
    const k = fieldU(me).filter(u => /치명/.test(skNow(c.S, u))).length, T = fieldU(foe).slice(0, k);
    for (const u of T) apply(S, H, u, 'set_stats', 'ap=1;dp=0;hp=1', row[5], { ...ctx, eid0: row[6] });
    return { ok: true, n: T.length, killed: 0 };
  }
  if (op === 'deal_damage' && target === 'both_sides' && value === CROSS) {   // 3-24 크로스카운팅(원문 "아군,적군 유닛 같은 수만큼 각각 AP로 각각 물리 데미지", Claude 판단): 필드 유닛 앞에서부터 같은 순번끼리 짝, 짝 수 = 적은 쪽 유닛 수, AP는 발동 순간 값으로 정해 서로 동시에 물리 피해(DP가 막음)
    const A = fieldU(me), B = fieldU(foe), n = Math.min(A.length, B.length), ap = [...A.slice(0, n), ...B.slice(0, n)].map(u => Math.max(0, H.stat(u, 'ap')));
    let killed = 0;
    for (let i = 0; i < n; i++) {
      apply(S, H, B[i], 'deal_damage', `damage=${ap[i]};type=physical`, 'instant', { ...ctx, eid0: row[6] });
      apply(S, H, A[i], 'deal_damage', `damage=${ap[n + i]};type=physical`, 'instant', { ...ctx, eid0: row[6] });
      if (foe.field[B[i].slot] !== B[i]) killed++;
    }
    return { ok: true, n: 2 * n, killed };
  }
  if (op === 'deal_damage' && target === 'all_enemies' && value === DOOM) {   // 3-24 대환란의징조(Claude 판단): 적 필드 앞에서 (아군 핸드 빈칸 수)장의 유닛에게 각각 공방체 단계별 6 피해
    const n = 6 - handCount(me), T = fieldU(foe).slice(0, n); let killed = 0;
    for (const u of T) { apply(S, H, u, 'deal_damage', 'damage=6;order=AP→DP→HP', 'instant', { ...ctx, eid0: row[6] }); if (foe.field[u.slot] !== u) killed++; }
    return { ok: true, n: T.length, killed };
  }
  if (op === 'deal_damage' && target === 'all_enemies' && value === JIHAD) {   // 3-23 지하드(Claude 판단): N = 아군 핸드 카드 수 − 아군 필드 유닛 수(0 이상). 적 필드 앞 N장 유닛에게 각각 HP 직접 피해 N
    const n = Math.max(0, handCount(me) - fieldU(me).length), T = fieldU(foe).slice(0, n); let killed = 0;
    for (const u of T) { apply(S, H, u, 'deal_damage', `hp=${n}`, 'instant', { ...ctx, eid0: row[6] }); if (foe.field[u.slot] !== u) killed++; }
    return { ok: true, n: T.length, killed };
  }
  if (op === 'move_card' && target === 'enemy_field_unit_1' && value === 'to=상대방 덱 맨 위') {   // 3-23 리콜(Claude 판단): 적 필드 첫 유닛을 원본 카드로 그 주인의 덱 맨 위로(아이템은 소각장). 덱 맨 위 = 다음에 뽑는 카드
    const u = fieldU(foe)[0];
    if (!u) return { ok: true, n: 0, killed: 0 };
    foe.field[u.slot] = null; if (u.item) foe.grave.push(u.item);
    foe.deck.unshift({ id: u.card.id, k: S.uid++ }); H.ev({ e: 'toDeck', p: foe.i, id: u.card.id });
    return { ok: true, n: 1, killed: 0 };
  }
  if (op === 'create_card' && target === 'ally_discard_pile' && BONES.test(value)) {   // 3-23 고대유골발견(Claude 판단): 아군 소각장의 지형 카드 수+2장의 스켈톤 유닛 카드를 소각장 맨 위(끝)에 쌓음. 쓴 마법은 지형이 아니라 세지 않음
    const id = cardArg('card=스켈톤', 'U'), n = me.grave.filter(x => c.S.cards[x.id].t === 'L').length + 2;
    for (let i = 0; i < n; i++) me.grave.push({ id, k: S.uid++, made: true });
    H.ev({ e: 'toGrave', p: owner, id, n });
    return { ok: true, n, killed: 0 };
  }
  if (op === 'equip_card' && target === 'ally_field_unit_1' && HANDEQ.test(value)) {   // 3-23 군수물자보급(Claude 판단): 아이템 없는 아군 첫 유닛에 핸드 맨 앞 아이템을 소울 없이 장착(계열 무시, 장비제작과 같게). 핸드에서는 빠지고 소각장으로 가지 않음
    const a = fieldU(me)[0], h = handCards(me).find(x => c.S.cards[x.id].t === 'I');
    if (!a || a.item || !h) return { ok: true, n: 0, killed: 0 };
    handRemove(me, h); H.equip(a, h.id); return { ok: true, n: 1, killed: 0 };
  }
  if (op === 'equip_card' && target === 'ally_field_unit_2' && COPYITEM.test(value)) {   // 3-23 장비제작(사용자 확정 12-19: 장착계열이 달라도 생김): 아군 필드 첫 유닛의 아이템 복사본을 아이템 없는 둘째 유닛에 소울 없이 장착. 첫 유닛에 아이템이 없거나 둘째 유닛이 이미 끼고 있으면 불발
    const U = fieldU(me), a = U[0], b = U[1];
    if (!a || !b || !a.item || b.item) return { ok: true, n: 0, killed: 0 };
    H.equip(b, a.item.id); return { ok: true, n: 1, killed: 0 };
  }
  if (op === 'create_card' && target === 'ally_empty_slot' && COPYKILL.test(value)) {   // 3-23 분신술(Claude 판단): 앞 단계에서 파괴한 유닛과 같은 카드를 새 유닛으로 N장, 아군 필드 앞에서부터 빈칸에 소환(행동 가능). 장착 아이템·능력치 변화는 복사 안 함. 빈칸이 없으면 거기서 멈춤
    const id = c.step.kid, n = +value.match(COPYKILL)[1]; let made = 0;
    for (let i = 0; id && i < n; i++) { const slot = me.field.findIndex(x => !x); if (slot < 0 || !H.summon(me, id, slot, {})) break; made++; }
    return { ok: true, n: made, killed: 0 };
  }
  if (op === 'create_card' && target === 'ally_empty_slot' && MAKE_MAGICS.test(value)) {   // 3-23 블리자드스톰(Claude 판단): 아군 필드 빈 칸 수만큼 마법 카드를 쓴 칸 바로 다음 칸에 하나씩 생성, 뒤 카드는 한 칸씩 밀림, 밀 빈칸이 없으면 거기서 멈춤(천계의심판·마법복제와 같은 규칙). 빈 칸 수는 발동한 마법이 비운 칸까지 세도 결과가 같음(그 칸은 생성 위치보다 앞이라 뒤로 밀 수 없음)
    const id = cardArg('card=' + value.match(MAKE_MAGICS)[1], 'M'), F = me.field, at = c.mslot == null ? -1 : c.mslot + 1;
    let n = F.filter(x => !x).length, made = 0;
    while (id && at >= 0 && made < n) {
      const end = F.findIndex((x, i) => !x && i >= at); if (end < 0) break;
      for (let i = end; i > at; i--) { F[i] = F[i - 1]; if (F[i]) F[i].slot = i; }
      F[at] = { kind: 'M', card: { id, k: S.uid++, made: true }, slot: at, lv: S.cards[id].lv || 0, owner: me.i, acted: false, placedTurn: S.turn };
      H.ev({ e: 'magicMade', p: me.i, id, slot: at }); made++;
    }
    return { ok: true, n: made, killed: 0 };
  }
  if (op === 'create_card' && target === 'ally_empty_slot' && COPY_MAGIC.test(value)) {   // 3-20(사용자 확정 12-19): 바로 뒤 칸 마법을 복사해 그 칸에 생성, 뒤 카드는 한 칸씩 밀림, 빈칸이 없으면 복사 안 됨
    const x = nextMagic(c), F = me.field, at = c.mslot + 1, end = F.findIndex((y, i) => !y && i > at);
    if (!x || end < 0) return { ok: true, n: 0, killed: 0 };
    for (let i = end; i > at; i--) { F[i] = F[i - 1]; if (F[i]) F[i].slot = i; }
    F[at] = { kind: 'M', card: { id: x.card.id, k: S.uid++, made: true }, slot: at, lv: x.lv, owner: me.i, acted: false, placedTurn: S.turn };
    H.ev({ e: 'magicMade', p: me.i, id: x.card.id, slot: at });
    return { ok: true, n: 1, killed: 0 };
  }
  if (op === 'modify_stats' && target === 'equipped_unit' && ITEMV.test(value)) {   // 3-21: 아군 필드에서 아이템을 장착한 유닛 전부
    let n = 0; for (const u of fieldU(me)) n += itemBoost(u, value);
    return { ok: true, n, killed: 0 };
  }
  if (op === 'create_card' && target === 'last_ally_field_unit' && value === BREED) {   // 3-20: 두 번째 유닛과 같은 카드(+장착 아이템 복사)를 맨 뒤(마지막 카드 다음 빈칸)에 소환. 빈칸 없으면 안 생김
    const src = adjSame(c); let last = -1; me.field.forEach((x, i) => { if (x) last = i; });
    const slot = me.field.findIndex((x, i) => !x && i > last);
    if (!src || slot < 0) return { ok: true, n: 0, killed: 0 };
    const nu = H.summon(me, src.card.id, slot, {});
    if (nu && src.item) H.equip(nu, src.item.id);
    return { ok: true, n: nu ? 1 : 0, killed: 0 };
  }
  if (op === 'create_card' && target === 'next_enemy_field_unit' && FOE_MAGIC.test(value)) {   // 3-20(사용자 확정 12-19): 파괴된 마법 바로 다음 칸에 마법 카드 생성, 뒤 카드는 한 칸씩 밀림, 밀 빈칸이 없으면 생성 안 됨
    const id = cardArg('card=' + value.match(FOE_MAGIC)[1], 'M'), F = foe.field, at = c.step.slot == null ? -1 : c.step.slot + 1;
    const end = at < 0 ? -1 : F.findIndex((x, i) => !x && i >= at);
    if (!id || end < 0) return { ok: true, n: 0, killed: 0 };
    for (let i = end; i > at; i--) { F[i] = F[i - 1]; if (F[i]) F[i].slot = i; }
    F[at] = { kind: 'M', card: { id, k: S.uid++, made: true }, slot: at, lv: S.cards[id].lv || 0, owner: foe.i, acted: false, placedTurn: S.turn };
    H.ev({ e: 'magicMade', p: foe.i, id, slot: at });
    return { ok: true, n: 1, killed: 0 };
  }
  if (op === 'deal_damage' && THROW_AP.test(value)) {              // 3-20(사용자 확정 12-19): 아군 첫 (장비)능력 유닛의 현재 AP만큼, 적 맨앞·맨뒤 유닛에 방체 단계별. 유닛 1장뿐이면 1번만
    const src = fieldU(me).find(u => (cdOf(c, u).eq || []).includes('장비'));
    const L = fieldU(foe), T = L.length ? [...new Set([L[0], L[L.length - 1]])] : [];
    if (!src || !T.length) return { ok: true, n: 0, killed: 0 };
    const n = Math.max(0, H.stat(src, 'ap'));
    for (const u of T) apply(S, H, u, 'deal_damage', `damage=${n};type=방체 단계별`, 'instant', { src: c.src });
    return { ok: true, n: T.length, killed: 0 };
  }
  if (op === 'deck_rule' && target === 'enemy_player' && SAND.test(value)) {   // 3-22: 상대 덱 맨 위에 그 카드를 아군 프론트필드 빈칸 수만큼 추가(쓴 마법은 이미 비어 있음, Claude 판단)
    const id = nameId(value.match(SAND)[1]), n = me.field.filter(x => !x).length;
    for (let i = 0; i < n; i++) foe.deck.unshift({ id, k: c.S.uid++ });
    return { ok: true, n, killed: 0 };
  }
  if (op === 'modify_lp' && target === 'enemy_player') { foe.lp = Math.max(0, foe.lp + +value.split('=')[1]); return { ok: true, n: 1, killed: 0 }; }
  return null;
}
// 조건 조각(앞에 끼워 넣어 기존 규칙보다 먼저 봄)
COND_RULES.unshift(
  [/^특수기술보유유닛전체의수만큼$/, () => F((c, u) => hasSkill(c, u))],   // 3-24: 워터스포어(대상 = 특수기술 보유 유닛, 개수는 값 쪽)
  [/^AP는0미만으로내려가지않음$/, () => Ck(() => true)],
  [/^아군필드(\S+?)종족유닛(\d+)개이상$/, m => Ck(c => fieldU(c.me).filter(u => inGroup(cdOf(c, u), m[1], '종족')).length >= +m[2])],   // 3-24: 정령의춤
  [/^아군백필드생성유소울(\d+)종류이상$/, m => Ck(c => { const k = new Set(); for (const L of c.me.back) { const pa = ((c.S.cards[L.id] || {}).prod || {}).a || {}; for (const a in pa) if (pa[a] > 0) k.add(a); } return k.size >= +m[1]; })],   // 3-24: 그린루나(백필드 지형이 만드는 유소울의 속성 종류 수)
  [/^적군덱수>아군덱수$/, () => Ck(c => c.foe.deck.length > c.me.deck.length)],   // 3-24: 호크맨의지원
  [/^아군필드(\S+)소속유닛존재$/, m => Ck(c => fieldU(c.me).some(u => inGroup(cdOf(c, u), m[1], '소속')))],   // 3-24: 메이거스비젼
  [/^대상수=아군필드빈공간수$/, () => Ck(() => true)],   // 3-24: 파워오브네임(설명 문구, 세는 일은 값 쪽)
  [/^(적군필드유닛수=1객귀|2~3원귀|4~5혼백)$/, () => Ck(() => true)],   // 3-24: 동티(설명 문구, 값 쪽에서 고름)
  [/^아군필드에(\S+)존재$/, m => Ck(c => fieldU(c.me).some(u => c.S.cards[u.card.id].n === m[1]))],   // 3-24: 트릭스터(엔젤릭아머 등 이름이 있는 아군 필드 유닛)
  [/^아군·적군핸드카드수합=(\d+)$/, m => Ck(c => handCount(c.me) + handCount(c.foe) === +m[1])],   // 3-24: 대환란의징조
  // 3-23 매직인플렉션: 양 진영 필드 마법 수 ≥ 양 진영 필드 유닛 수. 사용자 확정 12-19: 지금 발동하는 자기 자신도 마법 1장으로 센다(효과 중에는 아직 필드에 있음)
  [/^양진영필드마법카드수(≥|>=)양진영필드유닛수$/, () => Ck(c => c.S.players.reduce((n, P) => n + P.field.filter(x => x && x.kind === 'M').length, 0) >= c.S.players.reduce((n, P) => n + fieldU(P).length, 0))],
  // 3-23 펭귄체인지: 적 필드 첫 유닛 레벨 > 아군 필드 첫 펭귄 종족 유닛 레벨(펭귄이 없으면 조건 불충족, Claude 판단)
  [/^적대상레벨>아군필드펭귄유닛1레벨$/, () => Ck(c => { const a = fieldU(c.foe)[0], b = fieldU(c.me).find(u => cdOf(c, u).race === '펭귄'); return !!a && !!b && a.lv > b.lv; })],
  [/^앞행에서파괴한유닛복사$/, () => ({ step: true, check: c => c.step.ok && c.step.killed > 0 && !!c.step.kid })],   // 3-23 분신술
  [/^아군유닛2아이템미장착$/, () => Ck(c => { const b = fieldU(c.me)[1]; return !!b && !b.item; })],
  [/^증가량=앞단계에서감소한AP$/, () => N],   // 3-23: 희생방어(값이 앞 단계 AP 감소량을 읽음)
  [/^(피해량=아군핸드유닛레벨합|대상수최대2)$/, () => N],   // 3-23: 하이딩어택(magicRun이 앞 2장을 고름)
  [/^피해량=현재턴의십의자리수\+일의자리수$/, () => N],   // 3-23: 시간의칼날
  [/^아군(장비|마법|야수)능력유닛1$/, m => F((c, u) => (cdOf(c, u).eq || []).includes(m[1]))],   // 3-23: 트리언트변신(조건에 맞는 첫 유닛이 대상)
  [/^각적군유닛의AP와HP중낮은값$/, () => N],   // 3-23: 슬림밸런스
  [/^장비능력보유적군유닛$/, () => F((c, u) => (cdOf(c, u).eq || []).includes('장비'))],   // 3-23: 어검술
  [/^적유닛레벨>현재턴수$/, () => F((c, u) => u.lv > c.S.turn)],   // 3-23: 타임익스펠
  [/^현재턴수mod적군유닛HP=0$/, () => F((c, u) => H0(c, u) > 0 && c.S.turn % H0(c, u) === 0)],   // 3-23: 데스티네이션(현재 HP로 나눈 나머지)
  [/^아이템레벨\+유닛레벨(≥|>=)(\d+)$/, m => F((c, u) => !!u.item && (c.S.cards[u.item.id].lv || 0) + u.lv >= +m[2])],   // 3-23: 장비먹는나무
  [/^적군유닛이름글자수≤적마법1이름글자수$/, () => F((c, u) => { const m = c.foe.field.find(x => x && x.kind === 'M'); return !!m && cdOf(c, u).n.replace(/\s+/g, '').length <= c.S.cards[m.card.id].n.replace(/\s+/g, '').length; })],   // 3-23: 스펠리액션
  [/^소수점이하반올림$/, () => N],   // 3-23: 집중공격(값이 이미 반올림)
  [/^적군유닛레벨=아군핸드카드수$/, () => F((c, u) => u.lv === handCount(c.me))],   // 3-23: 공성전의함성(쓴 마법은 이미 필드에서 빠져 핸드 수에 안 들어감)
  [/^아군·적군필드유닛수합(≤|<=)(\d+)$/, m => Ck(c => fieldU(c.me).length + fieldU(c.foe).length <= +m[2])],   // 3-23: 거래성립
  [/^아군유닛1아이템미장착$/, () => Ck(c => { const a = fieldU(c.me)[0]; return !!a && !a.item; })],   // 3-23: 군수물자보급
  [/^핸드아이템1$/, () => Ck(c => handCd(c, c.me).some(d => d.t === 'I'))],   // 3-23 장비제작
  [/^적군필드유닛AP<자신의Lv$/, () => N],   // 3-23 불의가루: magicRun이 AP<레벨 유닛을 직접 고름
  [/^적필드최고HP유닛1$/, () => N],   // 3-23 콜라이트닝: magicRun이 최고 HP 유닛을 직접 고름
  // 3-23 불가침조약: 아군 백필드 생성 유소울이 모두 금속이면 레벨≤6, 아니면 레벨≤4인 특수기술 보유 적 유닛(조건 두 조각 중 앞 조각이 둘 다 처리, 뒤 조각은 표시만)
  [/^아군백필드생성유소울이모두금속소울이면적필드레벨≤6특수기술보유유닛$/, () => F((c, u) => { const k = Object.keys(prodOf(c, c.me)), pure = k.length > 0 && k.every(x => x === '금속'); return u.lv <= (pure ? 6 : 4) && hasSkill(c, u); })],
  [/^아니면레벨≤4특수기술보유유닛$/, () => N],
  [/^S랭크카드$/, () => Ck(c => !!c.self && cdOf(c, c.self).rk === 'S')],
  [/^적군핸드카드수와적군필드카드이름수가일치하는유닛제외$/, () => F((c, u) => nameLen(cdOf(c, u)) !== handCount(c.foe))],   // 3-21 홀오브어비스: 이름 글자 수 = 적 핸드 카드 수인 유닛은 제외
  [/^아군필드에서아이템을장착한유닛$/, () => N],
  [/^인접한아군유닛2장이동일유닛$/, () => Ck(c => !!adjSame(c))],
  // 3-20 마법복제: 바로 뒤 칸(마법을 쓴 칸 +1)의 카드가 마법이고 마법복제가 아니며 덱포인트가 N 미만(사용자 확정 12-19: 바로 뒤 칸만 봄)
  [/^다음위치카드가마법복제가아님$/, (m, whole) => /^다음위치카드가마법복제가아님;덱포인트<\d+$/.test(whole) ? Ck(c => { const x = nextMagic(c); return !!x && c.S.cards[x.card.id].n !== '마법복제'; }) : null],
  [/^덱포인트<(\d+)$/, (m, whole) => /^다음위치카드가마법복제가아님;덱포인트<\d+$/.test(whole) ? Ck(c => { const x = nextMagic(c); return !!x && (c.S.cards[x.card.id].dp || 0) < +m[1]; }) : null],
  [/^아군필드(장비|마법|야수)능력유닛존재$/, m => Ck(c => fieldU(c.me).some(u => (cdOf(c, u).eq || []).includes(m[1])))],
  [/^앞단계실패분기조건충족후/, () => ({ step: true, check: c => c.step.ok })],
  [/^(적군?)?필드마법1?파괴실패$/, () => ({ step: true, check: c => !(c.step.ok && c.step.n > 0) })],
  [/^(앞단계(의)?(적군?)?(필드)?마법1?파괴(성공|후)(시)?|앞단계파괴성공시)$/, () => ({ step: true, check: c => c.step.ok && c.step.n > 0 })],
  [new RegExp('^(아군)?남은' + SOUL_AT + '소울(≥|>=)(\\d+)(개이상)?$'), m => Ck(c => (c.me.soul.a[m[2]] || 0) >= +m[4])],
  [/^적군유닛1레벨(≥|>=)아군유닛1레벨$/, () => Ck(c => { const a = fieldU(c.foe)[0], b = fieldU(c.me)[0]; return !!a && !!b && a.lv >= b.lv; })],
  [/^적군유닛1파괴조건충족$/, () => ({ step: true, check: c => c.step.ok })],
  [/^아군파괴유닛수만큼$/, () => ({ step: true, check: () => true })],
  [/^적(군)?필드유닛수(≥|>=)(\d+)$/, m => Ck(c => fieldU(c.foe).length >= +m[3])],
  [/^나눗셈기준=.+$/, () => N],
  [/^장비·마법·만능능력$/, () => N],
  [/^아군백필드지형수(≥|>=)(\d+)$/, m => Ck(c => c.me.back.length >= +m[2])],
  [new RegExp('^아군백필드생성유소울전체가' + SOUL_AT + '소울$'), m => Ck(c => { const k = Object.keys(prodOf(c, c.me)); return k.length > 0 && k.every(x => x === m[1]); })],
  // 3-16: 핸드 1번 칸이 비어 있음(칸 고정 12-19: 진짜 1번 칸을 봄; 사용자: 비어 있지 않으면 필드로 생성)
  [/^아군핸드1번(이|가)빈공간$/, () => Ck(c => !c.me.hand[0])], [/^아군핸드1번(이|가)(빈공간이아님|비어있지않음)$/, () => Ck(c => !!c.me.hand[0])],
  // 3-13: "생성 (유)소울이 모두 X속성/소울" 표기 변형(Claude 판단: 위와 같은 뜻)
  [new RegExp('^아군백필드생성(유)?소울(이|전체가)모두' + SOUL_AT + '(속성|소울)?$'), m => Ck(c => { const k = Object.keys(prodOf(c, c.me)); return k.length > 0 && k.every(x => x === m[3]); })],
  // 파괴한 적 마법 레벨 ≥N: 앞 단계에서 실제로 파괴했을 때만(3-13)
  [/^파괴한적(필드)?마법레벨(≥|>=)(\d+)$/, m => ({ step: true, check: c => c.step.ok && c.step.n > 0 && (c.step.lv || 0) >= +m[3] })],
);

// ======================= 3-11: 기호(★ 고정 · ▲ 상향 · ▼ 하향) 설정·제거·반전 (12-19) =======================
// 효과로 건 기호 = mods {s:'sym:ap', sym, v}: 건 순간의 값 v 기준으로 ★ = v로 고정, ▲ = v 아래로 안 내려감, ▼ = v 위로 안 올라감(game.js stat 맨 끝).
// "ap=★0"처럼 값이 있으면 그 값. 제거 = mods {s:'symrm:ap', syms}: 카드 원래 기호와 앞서 건 기호 중 그것만 없앰. 기간은 효과의 기간(그 턴/영구/장착 중).
const SYM_OPS = new Set(['set_symbol', 'remove_symbol', 'flip_symbol']);
const live = m => m.until !== 'turns' || m.turns > 0;
export function baseSym(u, k) {
  const s = u.sym[k] || (u.synSym && u.synSym[k]) || '';
  return s && u.mods.some(m => m.s === 'symrm:' + k && live(m) && m.syms.includes(s)) ? '' : s;
}
export function symOf(u, k) {
  return baseSym(u, k) || u.mods.find(m => m.s === 'sym:' + k)?.sym || '';
}
const KS = t => t === 'AP/DP/HP' ? ['ap', 'dp', 'hp'] : [t.toLowerCase()];
const SYMW = { 상향: '▲', 하향: '▼', 고정: '★' };
function symParse(op, v) {
  v = v.trim(); let m;
  if (op === 'set_symbol') {
    if (/^(ap|dp|hp)=/.test(v)) {
      const L = []; for (const p of v.split(';')) { const q = p.match(/^(ap|dp|hp)=([★▲▼])(\d+)?$/); if (!q) return null; L.push({ k: q[1], sym: q[2], v: q[3] != null ? +q[3] : null }); }
      return { set: L };
    }
    if ((m=v.match(/^symbol=([★▲▼]);filter=(AP|DP|HP);amount=(\d+)$/))&&Number.isSafeInteger(+m[3]))return {set:[{k:m[2].toLowerCase(),sym:m[1],v:+m[3]}]};
    if ((m = v.match(/^symbol=([★▲▼]);filter=(AP|DP|HP|AP\/DP\/HP)$/))) return { set: KS(m[2]).map(k => ({ k, sym: m[1], v: null })) };
    if ((m = v.match(/^stat=(AP|DP|HP);symbol=(상향|하향|고정)$/))) return { set: [{ k: m[1].toLowerCase(), sym: SYMW[m[2]], v: null }] };
    if ((m = v.match(/^(ap|dp|hp)_symbol=([★▲▼])$/))) return { set: [{ k: m[1], sym: m[2], v: null }] };
    return null;
  }
  if (op === 'remove_symbol') {
    if ((m = v.match(/^symbol=([▼★▲](?:,[▼★▲])*)(;filter=(AP|DP|HP))?$/))) return { rm: m[1].split(','), ks: m[3] ? KS(m[3]) : ['ap', 'dp', 'hp'] };
    if (/^(▼|symbol=▼\(AP\/DP\/HP\))$/.test(v)) return { rm: ['▼'], ks: ['ap', 'dp', 'hp'] };
    if (v === '하향·고정 기호 제거') return { rm: ['▼', '★'], ks: ['ap', 'dp', 'hp'] };
    return null;
  }
  if (op === 'flip_symbol') {
    if (v === '▲,★를 ▼로 변경') return { flip: { '▲': '▼', '★': '▼' }, ks: ['ap', 'dp'] };
    if (/^((?:상대 )?DP 기호 반전|dp=반대 기호|symbol=DP)$/.test(v)) return { flip: { '▲': '▼', '▼': '▲' }, ks: ['dp'] };
    return null;
  }
  return null;
}
function symDur(d) {
  if (d === 'this_attack') return { until: 'turn' };
  if (d === 'instant') return { until: 'turn' };
  if (d === 'while_on_field') return { until: 'perm' };
  return parseDuration(d);
}
function symDo(H, u, op, value, dur, src) {
  const a = symParse(op, value), d = symDur(dur); if (!a || !d) return;
  const base = { until: d.until, turns: d.turns, src };
  const set = (k, sym, v) => { const v0 = v != null ? v : H.stat(u, k); u.mods = u.mods.filter(m => m.s !== 'sym:' + k); if (v != null && sym !== '★') u.mods.push({ ...base, s: k, set: v });   // ▲N·▼N: N으로 정해지면서 기호가 붙음(사용자 12-03 확정)
    u.mods.push({ ...base, s: 'sym:' + k, sym, v: v0 }); };
  const rm = (k, syms) => { const v0 = H.stat(u, k); u.mods = u.mods.filter(m => !(m.s === 'sym:' + k && syms.includes(m.sym))); u.mods.push({ ...base, s: 'symrm:' + k, syms });
    const g = v0 - H.stat(u, k); if (g) u.mods.push({ ...base, s: k, d: g }); };   // 기호에 막혀 있던 변화는 기호를 지워도 돌아오지 않음(원작)
  if (a.set) for (const x of a.set) set(x.k, x.sym, x.v);
  if (a.rm) for (const k of a.ks) rm(k, a.rm);
  if (a.flip) for (const k of a.ks) { const cur = symOf(u, k), nw = a.flip[cur]; if (nw) { rm(k, [cur]); set(k, nw, null); } }
  H.ev({ e: 'symbol', p: u.owner, slot: u.slot, op, value });
}

// ======================= 3-12: 핸드 카드 대상 (12-19) =======================
// 12-10 확정: 핸드 카드(유닛·마법)의 능력치·레벨·소울 변경은 핸드에 있는 동안 유지, 필드에 올린 뒤 1턴 지나면 원래대로(hand_then_1turn).
// 핸드 카드 = {id, k, hm 능력치 변경 목록, lvOv 바뀐 레벨, costOv 바뀐 소환 비용, lvPerm 영구}. game.js makeUnit·costOf가 읽음.
// 대상: *_hand_all = 핸드 전체, *_hand_unit_one = 앞에서부터 첫 유닛, *_hand_card_one = 앞에서부터 첫 카드(지형 제외). 조건으로 고르면 맞는 것 중 첫 장.
const HANDT = /^(ally|enemy)_hand_(all|unit_one|card_one)$/;
function handTargets(S, owner, target, op, ok = () => true) {
  const m = target.match(HANDT); if (!m) return [];
  const P = S.players[m[1] === 'ally' ? owner : 1 - owner];
  const needU = m[2] === 'unit_one' || ['modify_stats', 'set_stats'].includes(op);
  const L = handCards(P).filter(h => { const t = S.cards[h.id].t; return (needU ? t === 'U' : op==='modify_unit_soul' ? ['U','I'].includes(t) : t !== 'L') && ok(h); });
  return m[2] === 'all' ? L : L.slice(0, 1);
}
const HAND_DUR = /^(hand_then_1turn|instant|n_turns:\d+|permanent|persistent|this_attack)$/;
const HAND_KILL = /^(|target=아군 핸드 아이템 카드1|count=1|count=1;target=아군 핸드 카드|target=아군 핸드 카드1|핸드 카드1 소각|적 핸드 카드 1 소각|아군 핸드 유닛1 파괴|소각|count=1;from=hand)$/;
function lvArg(v) {
  let m;
  if ((m = v.match(/^level=([+\-])(\d+)(?:;filter=무소울부터, 최소 (\d+)레벨)?$/))) return { d: (m[1] === '-' ? -1 : 1) * +m[2], min: m[3] != null ? +m[3] : 1 };
  if ((m = v.match(/^레벨-(\d+); 최소(\d+)$/))) return { d: -+m[1], min: +m[2] };
  if ((m = v.match(/^level=\+(\d+);soul_type=유소울$/))) return { d: +m[1], min: 1, attr: true };
  return null;
}
function handParse(op, value, dur) {
  if (!HAND_DUR.test(dur || '')) return null;
  if (op === 'modify_stats' || op === 'set_stats') return parseStatValue(value);
  if (op === 'modify_level') return lvArg(value);
  if(op==='modify_unit_soul'&&value==='유닛·아이템 소환소울-1; 무소울부터, 최소 1소울'&&dur==='instant')return {d:-1,min:1};
  if (op === 'destroy' || op === 'discard_card') return HAND_KILL.test(value.trim()) ? { kill: true, ...(/아이템/.test(value) ? { item: true } : {}) } : null;
  if (op === 'modify_game_turn') { const mm = value.trim().match(/^발동시점=(공방|공격|방어)턴$/); return mm ? { tm: mm[1] } : null; }   // 3-19: 핸드 마법의 발동시점 변경
  if (op === 'transform_card' && /^item=[^=;,·()]+$/.test(value.trim())) { const n = value.trim().slice(5); return nameId(n) ? { to: nameId(n), item: true } : null; }   // 3-13: 핸드 아이템 1장을 이 아이템으로
  if (op === 'transform_card') { const n = value.replace(/^(card|to)=/, '').trim(); return !/[=;,·()]/.test(n) && nameId(n) ? { to: nameId(n) } : null; }
  return null;
}
function handApply(S, H, owner, target, h, op, value, dur) {
  const P = S.players[/^ally/.test(target) ? owner : 1 - owner], a = handParse(op, value, dur); if (!a) return;
  const perm = /^(permanent|persistent)$/.test(dur);
  if (a.tm) h.tmOv = a.tm;
  else if (op === 'modify_stats' || op === 'set_stats') { h.hm = h.hm || []; for (const k in a) if (!(op === 'modify_stats' && a[k].op === '=' && a[k].v === 0)) h.hm.push({ s: k, ...(a[k].op === '=' ? { set: a[k].v } : { d: a[k].v }), perm }); }
  else if (op === 'modify_level' || op==='modify_unit_soul') {
    const cd = S.cards[h.id], c0 = h.costOv || cd.cost || { a: {}, t: cd.lv || 0 }, cost = { a: { ...(c0.a || {}) }, t: c0.t };
    let lv = h.lvOv ?? (cd.lv || 0);
    if (a.d < 0) for (let i = 0; i < -a.d && lv > a.min; i++) {      // 무소울부터 깎고, 없으면 속성 소울
      const attr = Object.values(cost.a).reduce((x, y) => x + y, 0);
      if (cost.t > attr) cost.t--; else { const k = Object.keys(cost.a).find(x => cost.a[x] > 0); if (!k) break; cost.a[k]--; cost.t--; }
      lv--;
    }
    else { if (a.attr && cd.at && cd.at !== '무' && cd.at !== '없음') cost.a[cd.at] = (cost.a[cd.at] || 0) + a.d; cost.t += a.d; lv += a.d; }
    h.costOv = cost; h.lvOv = lv; if (perm) h.lvPerm = true;
  } else if (a.kill) { if (handRemove(P, h)) P.grave.push(h); }   // 그 칸만 빔
  else if (a.to) { h.id = a.to; delete h.hm; delete h.lvOv; delete h.costOv; }
  H.ev({ e: 'handFx', p: P.i, id: h.id, op });
}
