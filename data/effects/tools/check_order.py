#!/usr/bin/env python3
"""사용법: python3 check_order.py ORDER_001_source.csv ORDER_001_result.csv
주문서 원문(source)과 결과 CSV를 대조해 필수 검사를 한다. FAIL이 하나라도 있으면 고쳐서 다시 돌린다."""
import csv,re,sys,collections
HDR='effect_id,effect_no,source_span,trigger,condition,cost,target,operation,value,duration,confidence,note'.split(',')
ALLOWED={"trigger": ["activated", "on_enchant", "on_enchant_expire", "on_attack", "on_damaged", "on_defend", "on_destroy", "on_discard", "on_equip", "on_kill", "on_soul_cost", "on_status_end", "on_status_start", "on_summon", "other", "passive", "turn_end", "turn_start", "unknown"], "target": ["affinity_partner", "all_allies", "all_enemies", "both_sides", "ally_backfield_terrain", "ally_discard_pile", "ally_empty_slot", "ally_field_unit_1", "ally_field_unit_2", "ally_field_unit_3", "ally_field_unit_4", "ally_field_unit_5", "ally_hand_all", "ally_hand_card_one", "ally_hand_unit_one", "enemy_backfield_terrain", "enemy_discard_pile", "enemy_empty_slot", "enemy_field_unit_1", "enemy_field_unit_2", "enemy_field_unit_3", "enemy_field_unit_4", "enemy_field_unit_5", "enemy_field_unit_highest_level", "enemy_field_unit_lowest_level", "enemy_hand_all", "enemy_hand_card_one", "enemy_hand_unit_one", "enemy_player", "equipped_unit", "game", "last_ally_field_unit", "last_enemy_field_unit", "next_ally_field_unit", "next_enemy_field_unit", "opponent", "other", "own_player", "previous_ally_field_unit", "self", "slot_card", "slot_enchant", "slot_unit", "unknown"], "operation": ["add_bonus_damage", "apply_status", "change_affiliation", "change_attribute", "change_ability", "change_card_name", "change_deck_point", "change_timing", "card_rule", "copy_ability", "copy_effect", "cosmetic", "remove_card", "swap_ability", "swap_card", "change_race", "convert_soul", "create_card", "deal_damage", "deck_rule", "destroy", "discard_card", "equip_card", "equip_rule", "flip_symbol", "generate_soul", "grant_skill", "ignore_dp", "modify_coin", "modify_enchant_duration", "modify_game_turn", "modify_hero_point", "modify_kill_count", "modify_level", "modify_life", "modify_lp", "modify_soul_production", "modify_spell_target_count", "modify_stats", "modify_unit_soul", "modify_upkeep", "move_card", "no_counterattack", "none", "other", "pierce_dp", "reduce_damage_taken", "remove_ability", "remove_hero_counter", "remove_soul", "remove_status", "remove_symbol", "replace_skill", "reset_kill_count", "reset_stats", "set_attack_power", "set_stats", "set_symbol", "summon_rule", "swap_stats", "transform_card", "unknown"], "duration": ["instant", "permanent", "persistent", "this_attack", "while_equipped", "while_on_field", "hand_then_1turn", "variable_turns"]}
def norm(s): return re.sub(r'[\s/"“”‘’\'(),.]+','',s)
src={}
for r in csv.DictReader(open(sys.argv[1],encoding='utf-8-sig')):
    src[r['effect_id']]=[r['효과문'],r['능력_규칙설명'],r['특수기술']]
lines=[l for l in open(sys.argv[2],encoding='utf-8-sig') if not l.startswith('#')]
rd=list(csv.reader(lines))
res={}
def rec(name,ok,detail=''): res[name]=(ok,detail)
rec('1 헤더 일치',rd[0][:12]==HDR and rd[0][12:] in ([],['발동시점']))
rows=[]; badcols=0
for r in rd[1:]:
    if not r or all(not c for c in r): continue
    if len(r) not in (12,13): badcols+=1; continue
    rows.append(dict(zip(HDR,r)))
rec('1 모든 행 12열',badcols==0,f'{badcols}행 불량')
ids={r['effect_id'] for r in rows}
rec('2 ID 누락 없음',set(src)<=ids,'누락: '+','.join(sorted(set(src)-ids)[:20]))
rec('2 범위 밖 ID 없음',ids<=set(src),'범위밖: '+','.join(sorted(ids-set(src))[:20]))
bad=[(r['effect_id'],k,r[k]) for r in rows for k in('trigger','target','operation') if r[k] not in ALLOWED[k]]
rec('3 trigger/target/operation 허용 값',not bad,str(bad[:8]))
dur=re.compile(r'^(this_attack|instant|persistent|permanent|while_equipped|while_on_field|hand_then_1turn|variable_turns|n_turns:\d+)$')
bad=[(r['effect_id'],r['duration']) for r in rows if not(dur.match(r['duration']) or (r['duration']=='' and r['operation']=='none'))]
rec('4 duration 형식·빈칸',not bad,str(bad[:8]))
bad=[(r['effect_id'],r['source_span'][:30]) for r in rows if r['source_span'] and r['effect_id'] in src and not any(r['source_span'] in x or norm(r['source_span']) in norm(x) for x in src[r['effect_id']] if x)]
rec('5 source_span이 같은 ID 원문에 있음',not bad,str(bad[:8]))
shift=[]
for r in rows:
    s=r['source_span']; e=r['effect_id']
    if s and e in src and not any(s in x or norm(s) in norm(x) for x in src[e] if x) and any(s in x or norm(s) in norm(y) for o,v in src.items() if o!=e for y in v if y for x in [y]): shift.append(e)
rec('5b 다른 ID 원문을 베낀 행 없음(번호 밀림)',not shift,str(sorted(set(shift))[:8]))
cnt=collections.Counter(); [cnt.update([e]) for e in {(r['effect_id'],r['source_span']) and r['effect_id'] for r in rows}]
spans=collections.defaultdict(set)
for r in rows: spans[r['effect_id']].add(r['source_span'])
cnt={e:len(v) for e,v in spans.items()}
full=[r['effect_id'] for r in rows if cnt[r['effect_id']]>1 and len(r['source_span'])>40 and any(r['source_span'].strip()==x.strip() for x in src.get(r['effect_id'],[]) if x)]
by=collections.defaultdict(list)
for r in rows: by[r['effect_id']].append(r)
same=[e for e,rs in by.items() if len(rs)>1 and len({r['source_span'] for r in rs})==1 and len({(r['target'],r['operation'],r['value'],r['condition']) for r in rs})==1]
rec('6 원문 통째 span·완전 중복 행 없음',not full and not same,f'통째 {sorted(set(full))[:6]} 동일 {same[:6]}')
ou=sum(1 for r in rows if 'other' in(r['trigger'],r['target'],r['operation']) or 'unknown' in(r['trigger'],r['target'],r['operation']))
rec('7 other+unknown 10% 이하',ou<=0.10*max(len(rows),1),f'{ou}/{len(rows)}')
gap=[e for e,rs in by.items() if sorted(int(r['effect_no']) for r in rs if r['effect_no'].isdigit())!=list(range(1,len(rs)+1))]
rec('8 effect_no 1부터 연속',not gap,str(gap[:8]))
badc=[r['effect_id'] for r in rows if r['confidence'] not in('high','medium','low')]
rec('9 confidence 값',not badc,str(badc[:8]))
fail=0
for k,(ok,d) in res.items():
    print(('PASS ' if ok else 'FAIL ')+k+('' if ok else '  -> '+d)); fail+=not ok
print(f'행 {len(rows)}, ID {len(ids)}/{len(src)}, high {sum(r["confidence"]=="high" for r in rows)}, medium {sum(r["confidence"]=="medium" for r in rows)}, low {sum(r["confidence"]=="low" for r in rows)}')
print('전체 통과' if not fail else f'FAIL {fail}개 — 고쳐서 다시 실행')
