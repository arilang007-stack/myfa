# 카드 효과 분류 — 공통 규칙 (짧은 판)

주문서(`ORDER_NNN.md`)를 받으면 **이 파일을 먼저 끝까지** 읽고, 주문서에 적힌 효과만 분류한다. 이 파일은 `MASTER_INSTRUCTIONS.md`의 핵심만 줄인 것이며, 다르면 이 파일이 이긴다. 애매한 용어·규칙은 `data/effects/USER_CONFIRMED_RULES.md`를 용어로 검색한다(전체를 읽지 않는다).

## 0. 이렇게 일한다
1. 주문서에는 **원문이 이미 들어 있다.** `effects_unique.csv`를 열 필요 없다(번호 밀림 방지). effect_id는 주문서에 적힌 것을 그대로 복사한다.
2. 효과마다 효과문·능력_규칙설명·특수기술 **세 칸 전부** 읽고, **하나씩 직접 읽고** 분류한다. 키워드·스크립트로 자동 분류하지 않는다(스크립트는 검사에만).
3. 결과는 `data/effects/orders/results/ORDER_NNN_result.csv`로 저장한다(주문서에 파일 이름이 있다).
4. 저장 후 검사 스크립트를 실행할 수 있으면 실행한다: `python3 data/effects/tools/check_order.py data/effects/orders/source/ORDER_NNN_source.csv data/effects/orders/results/ORDER_NNN_result.csv` (FAIL이면 고쳐서 다시). **스크립트를 실행할 수 없는 환경이면 멈추지 말고 계속한다.** 대신 눈으로 직접 확인한다: 12열인지, ID가 주문서와 정확히 일치하는지(빠짐·초과 없음), 허용 값만 썼는지, source_span이 **같은 ID의 원문에** 글자 그대로 있는지, effect_no가 1부터 연속인지. 보고에 `검사: 스크립트 못 돌림(이유), 수동 확인함`이라고 그대로 적는다. 검사는 Claude가 따로 돌리므로 이것 때문에 작업을 중단하지 않는다.
5. `data/effects/PROGRESS.md` 맨 아래에 한 줄 추가: `ORDER_NNN 완료 / 행 수 / 검사 결과 / 불확실한 ID`. 그다음 **멈추고** 사용자에게 아래 형식으로만 보고한다. 다음 주문서는 사용자가 지시할 때만 시작한다.
   `ORDER_NNN 완료. 행 N, ID M/M, high/medium/low = a/b/c, other·unknown x%, 검사: 전체 통과(또는 FAIL 내용). 불확실: X0….`
6. `main` 브랜치는 읽기만. 작업은 `chatgpt-workspace`에만 저장한다.

## 1. CSV 형식 (12열 고정)
헤더 그대로: `effect_id,effect_no,source_span,trigger,condition,cost,target,operation,value,duration,confidence,note`
- 쉼표·큰따옴표가 든 칸은 큰따옴표로 감싸고 안의 `"`는 `""`. 가능하면 csv 모듈로 쓴다.
- 주문서의 effect_id는 **하나도 빠뜨리지 않는다.** 효과가 없는 항목(획득처 안내·글자 수 설명 등)도 `operation=none` 한 줄.
- 끝이 잘린 원문은 추측하지 말고 `unknown` + note `원문 잘림`.

## 2. 행 나누기·source_span
1. **한 행 = 동작 하나.** "A하고 B한다", "A 후 B", 대상이 둘이면 행을 나누고 effect_no를 1, 2, 3으로 올린다.
2. source_span은 **그 행이 근거로 삼은 구절만**, 원문에서 **글자 그대로** 복사한다(괄호·기호·숫자 포함, 요약·번역 금지). 원문 " / "는 카드 줄바꿈이므로 문장은 이어서 읽는다. span에서는 " / " 자리를 그대로 두거나 공백 없이 이어도 된다.
3. 행마다 서로 다른 구절이어야 한다. 원문 전체를 한 행에 통째로 넣으면 오류.
4. **원문에 없는 효과를 만들지 않는다.** 옆 카드·옆 효과 내용을 섞지 않는다. 한 effect_id는 그 칸의 원문만으로 판단.

## 3. 허용 값 (이 밖의 값은 오류)
- trigger: `activated`, `on_attack`, `on_damaged`, `on_defend`, `on_destroy`, `on_discard`, `on_enchant`, `on_enchant_expire`, `on_equip`, `on_kill`, `on_soul_cost`, `on_status_end`, `on_status_start`, `on_summon`, `other`, `passive`, `turn_end`, `turn_start`, `unknown`
- target: `all_allies`, `all_enemies`, `ally_backfield_terrain`, `ally_discard_pile`, `ally_empty_slot`, `ally_field_unit_1`, `ally_field_unit_2`, `ally_field_unit_3`, `ally_field_unit_4`, `ally_field_unit_5`, `ally_hand_all`, `ally_hand_card_one`, `ally_hand_unit_one`, `enemy_backfield_terrain`, `enemy_discard_pile`, `enemy_empty_slot`, `enemy_field_unit_1`, `enemy_field_unit_2`, `enemy_field_unit_3`, `enemy_field_unit_4`, `enemy_field_unit_5`, `enemy_field_unit_highest_level`, `enemy_field_unit_lowest_level`, `enemy_hand_all`, `enemy_hand_card_one`, `enemy_hand_unit_one`, `enemy_player`, `equipped_unit`, `game`, `last_ally_field_unit`, `last_enemy_field_unit`, `next_ally_field_unit`, `next_enemy_field_unit`, `opponent`, `other`, `own_player`, `previous_ally_field_unit`, `self`, `slot_card`, `slot_enchant`, `slot_unit`, `unknown`
- operation: `add_bonus_damage`, `apply_status`, `change_affiliation`, `change_attribute`, `change_card_name`, `change_race`, `convert_soul`, `create_card`, `deal_damage`, `deck_rule`, `destroy`, `discard_card`, `equip_card`, `equip_rule`, `flip_symbol`, `generate_soul`, `grant_skill`, `ignore_dp`, `modify_coin`, `modify_enchant_duration`, `modify_game_turn`, `modify_hero_point`, `modify_kill_count`, `modify_level`, `modify_life`, `modify_lp`, `modify_soul_production`, `modify_spell_target_count`, `modify_stats`, `modify_unit_soul`, `modify_upkeep`, `move_card`, `no_counterattack`, `none`, `other`, `pierce_dp`, `reduce_damage_taken`, `remove_ability`, `remove_hero_counter`, `remove_soul`, `remove_status`, `remove_symbol`, `replace_skill`, `reset_kill_count`, `reset_stats`, `set_attack_power`, `set_stats`, `set_symbol`, `summon_rule`, `swap_stats`, `transform_card`, `unknown`
- duration: `instant`, `permanent`, `persistent`, `this_attack`, `while_equipped`, `while_on_field`, `hand_then_1turn`, `variable_turns`(턴 수가 상황에 따라 달라질 때, 정확한 수는 value에 적는다), `n_turns:숫자`, (지속 개념 없는 `none` 행만 빈칸)
- confidence: `high` / `medium` / `low`
- 맞는 값이 있으면 `other`를 쓰지 않는다. 정말 없을 때만 `other`+note에 원문 표현. other+unknown은 **전체 행의 10% 이하**.

## 4. 확정 규칙 (사용자 확인)
**지속시간(duration)**
- 별도 지속기간이 없으면 **사용한 턴에만 적용** → 수치·상태·기술이 턴을 넘겨 유지되면 `n_turns:1`. 원문에 "N턴"이 있으면 `n_turns:N`, "영구"는 `permanent`, "무한턴"은 `persistent`. **`persistent`를 기본값으로 쓰지 않는다.**
- 공격·방어하면서 **자기 자신**에게 건 수치 변화(용맹공격·재생·흡혈 등)는 전투가 끝나면 원상복구 → `this_attack`.
- **공격·방어 시 상대에게 거는 수치 변화·기술 변경도 그 턴만** → `n_turns:1`("무한턴" 명시만 persistent).
- 즉시 처리되는 피해·파괴·이동·소울 증감 등 일회성은 `instant`. 장착 중 `while_equipped`, 필드에 있는 동안 `while_on_field`은 원문이 그 조건을 말할 때만.
- 추가데미지·DP무시·DP도 깎음·반격 안 받음은 `this_attack`.
**소울·비용**
- 색 구슬 1개 = 속성 소울 1 + 총 소울 1 차감, 무(빈) 구슬 = 총 소울만 차감. 섀도우 비용 ○ 하나 = 소울 1, **● 하나 = 자신 속성 소울 1**. 원문에 없는 추가 비용을 만들지 않는다.
- 인첸트 유지비는 무소울 수. 이 주문서에는 인첸트 카드가 없다.
- **Life(플레이어 목숨)와 LP(지형 포인트)는 다른 자원.** `modify_life`는 Life, `modify_lp`는 LP.
**수치·코인·상성**
- 아이템 수치줄 `+1 / 0 / +2`는 AP/DP/HP 순서, target=`equipped_unit`, operation=`modify_stats`, duration=`while_equipped`. **`=N`은 값을 고정(`set_stats`)**, `▲N`/`▼N`은 올라가기만/내려가기만, `★N`은 아예 고정.
- **C = 코인, AC = AP코인, DC = DP코인, HC = HP코인.** 이 표기가 나오면 별도 행으로 `operation=modify_coin`, value 예 `coin=+1` / `ap_coin=+1` / `dp_coin=+1` / `hp_coin=-1`. `other` 금지.
- 용맹공격 = `add_bonus_damage` 1(AP 자체 변경 아님). 상성효과는 수치를 별도 행으로(condition에 `상성카드=이름`, duration `while_on_field`), "상성카드 : 이름" 줄은 `none` 행.
- 획득처·상점 안내(마일리지상점이동, 수집랭킹 등)·글자 수 설명 = `none`.
**대상 선택·소환**
- 대상 지정이 없으면 필드 **앞쪽 유닛부터**. 조건을 만족하는 대상이 여럿이면 그 안에서 앞쪽 우선. "N개"가 있으면 그 수만큼. "적 유닛 1,2"는 둘만(전체 아님). "맨 뒤 유닛"은 `last_*`, "다음 유닛"은 `next_*`(헷갈리지 않는다).
- 소환 마법: "다음 위치"(그 자리 카드의 행동 상태를 물려받음)와 "맨 뒤"(항상 행동 가능)를 구분해 note에 `다음 위치` 또는 `맨 뒤`.
- 효과 대상이 마법·인첸트 슬롯이면 `slot_card`/`slot_enchant`, 핸드 카드 1장이면 `ally_hand_card_one`/`enemy_hand_card_one`, 핸드 전체는 `ally_hand_all`(적 핸드 전체 허용 값이 없으면 `other`+note).
**확신도**
- 산식·기호(▲▼★*) 조작·조건부 변환·섀도우오라·상태 연동·슬롯 카드 기준 효과 등 **복합 효과는 `medium`** + note에 `복합`과 불확실한 점. 확실하지 않은데 high를 쓰지 않는다. 뜻을 모르는 용어는 추측하지 말고 `low`/`unknown` + note.
- medium/low 행도 **버리지 않고 모두 결과에 넣는다.** master에는 확신도와 상관없이 전부 들어간다.

## 4-2. ORDER_001 검토에서 나온 보완 (2026-12-10)
- 원문이 "적 필드 유닛 1,2" / "아군 필드 유닛 1,2"처럼 **둘 이상을 각각** 지정하면 행을 나눠 `enemy_field_unit_1`, `enemy_field_unit_2`로 적는다(unit_1 하나에 뭉치지 않는다). 마법이 지정하는 수만큼의 대상은 `all_enemies`/`all_allies`로 두고 value에 수식을 쓴다.
- `condition`에 "조건 충족" 같은 모호한 말을 쓰지 않는다. 원문 조건을 짧게 그대로 적는다(예: `적 필드 유닛 1,2의 AP합 ≤ 아군 야수 유닛1 방체합`).
- 마법이 **기술·상태·수치**를 부여할 때 지속 표기가 없으면 `n_turns:1`이다. `while_on_field`는 원문이 "필드에 있는 동안"이라고 할 때만, `permanent`는 "영구"가 있을 때만.
- 지형의 **생성 소울 수 변경**처럼 맞는 operation이 없는 것을 `modify_stats`로 적지 않는다(`other` + note에 원문 표현).
- "A와 B가 증가"처럼 AP와 LV(레벨)가 함께 나오면 가능하면 `modify_stats`(AP)와 `modify_level`(LV)로 나눈다.

## 4-3. ORDER_002~004 검토에서 나온 보완 (2026-12-10)
- **발동 조건은 반드시 `condition` 열에 쓴다.** 원문에 "~면", "~이면", "~존재시", "~없으면", "~이하일 때", "실패시", "~경우"가 있으면 그 조건을 짧은 한국어로 condition에 적는다(예: `아군 필드에 화염공격기술 유닛 존재`). value나 note에만 쓰고 condition을 비워 두면 오류다. 조건이 없으면 빈칸.
- **source_span은 단어 중간에서 끊지 않는다.** 원문 줄바꿈(" / ") 자리에서 낱말이 잘려도, span은 줄바꿈을 건너 이어서 적는다(`괴된 아이템`처럼 앞 글자가 빠지거나 `드 카드 1과`처럼 어색하게 시작하지 않는다). 해당 구절이 시작하는 단어부터 적는다.
- **확신도를 전부 medium으로 쓰지 않는다.** 효과가 한 가지 동작이고 대상·수치·조건이 원문에 분명하면 `high`를 쓴다(예: "적 필드 유닛 1을 파괴", "아군 유닛 전체 AP+2"). 산식·"~만큼"·기호 조작·조건 분기·소환 위치 등이 얽힌 것만 `medium`, 뜻을 모르면 `low`. 한 주문서에서 high가 한 개도 없으면 다시 점검한다.
- "발동 조건" 자체를 `operation=none` 행으로 만들지 않는다(조건은 condition 열).

## 5. 자주 틀린 것
- 다른 카드의 효과를 붙이거나 효과를 지어냄 / 줄·순서로 원문을 찾음(번호 밀림 +20이 실제로 있었다)
- 효과 전체를 한 행에 넣고 span에 원문 전체 복사 / 행을 나누지 않음
- 대상이 있는데 `other`로 도망감 / 쉼표가 든 칸을 따옴표로 감싸지 않음
- `=N`을 modify로, 상대 디버프를 persistent로, C/AC/DC/HC를 other로 적음
- 검사를 안 돌리고 "통과"라고 보고함

## operation 추가 (12-17)
change_ability(능력 종류 변경), change_deck_point, change_timing(마법 시점 변경), card_rule(조건·규칙 설명 문장), copy_ability, copy_effect, cosmetic(일러스트만), remove_card(소멸·소각·삭제), swap_ability(특수능력·상태 교환), swap_card(카드 맞교환)

## target 추가 (12-17)
both_sides(아군·적군 양쪽에 함께 적용·1:1 비교; 범위는 value에), affinity_partner(상성 효과를 받는 상대 카드)
