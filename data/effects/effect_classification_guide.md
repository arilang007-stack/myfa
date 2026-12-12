# 카드 효과 분류 작업 지시서 (챗GPT용)

## 배경과 역할

당신(챗GPT)이 맡을 일은 두 가지예요. 카드 효과문을 정해진 표 형식으로 분류하는 것(작업 1)과 게임 용어 사전을 만드는 것(작업 2)이에요.

- 프로젝트: 서비스가 끝난 온라인 카드게임을 혼자 하는 싱글플레이 버전으로 최대한 똑같이 다시 만들고 있어요.
- 분담: 카드 15,214장을 효과문이 같은 것끼리 묶은 파일 effects_unique.csv(9,363개)를 사용해요. 같은 효과문은 한 번만 분류하면 되고, 많이 쓰이는 효과부터 번호가 붙어 있어요. 사용자가 effect_id 범위(예: X00101~X00200)를 지정하면 그 범위만 처리해 주세요.
- 검증: 당신의 결과는 Claude가 스크립트로 자동 검사한 뒤 합쳐요. 형식이 조금만 어긋나도 검사에서 걸리니, 아래 형식과 허용 값을 정확히 지켜 주세요.
- 이 게임은 자료가 적어요. 모르는 걸 그럴듯하게 채우는 것보다 unknown으로 비워 두는 게 훨씬 도움이 돼요.
- 코드로 키워드를 뽑아 자동 분류하지 마세요. 효과문을 하나씩 읽고 판단해 주세요.

## 작업 1: 카드 효과 분류

지정된 범위의 효과마다 효과문을 읽고, 효과 하나당 한 줄씩 아래 형식의 CSV로 정리해 주세요. 함께 받은 pilot_X00001-X00100.csv가 정답 예시예요. 같은 방식으로 따라 해 주세요.

### 입력 파일 형식

effects_unique.csv의 열이에요. 판단은 효과문, 능력_규칙설명, 특수기술 세 칸을 모두 읽고 해 주세요. card_types와 sample_name은 해석을 돕는 참고용이에요.

| 열 | 내용 |
| --- | --- |
| effect_id | 효과 고유 번호 (X00001 …). 결과의 effect_id에 그대로 복사 |
| card_count | 이 효과문을 가진 카드 수 |
| card_types | 이 효과문을 가진 카드 종류 (유닛 / 마법 / 아이템 / 인첸트 / 지형) |
| sample_card_id, sample_name | 대표 카드 하나의 ID와 이름 |
| 효과문 | 원본 효과문 |
| 능력_규칙설명 | 원본 능력 규칙 설명 |
| 특수기술 | 원본 특수기술 |
| card_ids | 이 효과를 가진 카드 ID 전체. 읽지 않아도 돼요 |

효과문은 카드 이미지에서 옮긴 글이라 두 가지 버릇이 있어요.

- " / "는 카드 위 줄바꿈 자리예요. 문장 일부로 읽지 말고 이어서 읽어 주세요 (예: "HP가 1 감소 / 하고" = "HP가 1 감소하고").
- 끝이 잘린 효과문이 있어요 (예: "…무소울을 영구히 1 "). 잘린 부분은 추측하지 말고 unknown으로 두고 note에 "원문 잘림"이라고 적어 주세요.

### 출력 형식

파일 이름은 result_시작ID_끝ID.csv(예: result_X00101_X00200.csv)로 하고, 첫 줄(헤더)은 아래와 똑같이 써 주세요.

```csv
effect_id,effect_no,source_span,trigger,condition,cost,target,operation,value,duration,confidence,note
```

| 열 | 쓰는 법 |
| --- | --- |
| effect_id | 입력의 effect_id를 그대로 복사 |
| effect_no | 같은 효과문 안에서 효과 순번 1, 2, 3 … |
| source_span | 이 줄이 근거로 삼은 원문 구절을 글자 그대로 복사 (요약 금지) |
| trigger | 언제 발동하는지. 아래 허용 값 중 하나 |
| condition | 발동 조건을 짧은 한국어로 (예: AP ≥ 1; 상대가 야수). 여러 개면 세미콜론으로 구분. 없으면 빈칸 |
| cost | 발동 비용을 짧은 한국어로 (예: 2LP; 무소울 2). 없으면 빈칸 |
| target | 누구에게. 아래 허용 값 중 하나 |
| operation | 무엇을. 아래 허용 값 중 하나 |
| value | 얼마나. 예: ap=+1;dp=-1 / hp=1 / skill=일반공격 / status=하급중독. 원문이 식이면 그대로 (예: hp=+(상대 DP)) |
| duration | 얼마 동안. 아래 허용 값 중 하나 |
| confidence | high / medium / low |
| note | 판단 근거, 애매한 점, 허용 값에 없는 원문 용어. 없으면 빈칸 |

### 허용 값

이 목록에 없는 값은 쓰지 마세요. 맞는 게 없으면 other를 쓰고 note에 원문 표현을 적어 주세요. 판단할 수 없으면 unknown이에요.

| 열 | 허용 값 |
| --- | --- |
| trigger | on_attack (공격시), on_status_start (상태 발동시), on_status_end (상태 해제시), on_soul_cost (소울코스트시), on_defend (방어시), on_damaged (피해를 받을 때), on_destroy (자신 파괴시), on_kill (적 파괴시), on_summon (소환시), on_equip (장착시), on_discard (핸드에서 버릴 때), turn_start, turn_end, activated (섀도우스킬·LP 사용 등 직접 쓰는 능력), passive (상시), other, unknown |
| target | last_enemy_field_unit (적 필드 맨 뒤 유닛), last_ally_field_unit (아군 필드 맨 뒤 유닛), enemy_field_unit_1, enemy_field_unit_2, ally_field_unit_1, ally_field_unit_2, ally_hand_all (아군 핸드 전체), slot_enchant (슬롯의 인첸트), ally_discard_pile (아군 소각장), enemy_discard_pile (적 소각장), self (자신. 아이템이면 장착 유닛), opponent (지금 싸우는 상대 유닛), next_enemy_field_unit (적 필드 다음 유닛), next_ally_field_unit (아군 필드 다음 유닛), ally_hand_unit_one, enemy_hand_unit_one, enemy_hand_all (적 핸드 전체; 2026-12-10 추가), all_allies, all_enemies, equipped_unit (아이템 장착 유닛), own_player (자신 플레이어: 소울·덱 등), enemy_player, other, unknown |
| operation | remove_status (상태 제거), deal_damage (직접 데미지), modify_level (레벨 증감), transform_card (카드 교체·변경), move_card (카드 이동), create_card (카드 생성·소환), modify_stats (AP/DP/HP 증감, 예: ap=+1;dp=-1), set_stats (값으로 설정, 예: ap=0;hp=1), swap_stats (예: ap<->hp), set_attack_power (공격 수치 자체를 바꿈, 예: AP+DP), add_bonus_damage (추가데미지), ignore_dp (DP 무시 직접공격), pierce_dp (DP도 깎음), no_counterattack (반격 안 받음), reduce_damage_taken (받는 피해 감소), reset_stats (능력치 원래대로), destroy, generate_soul, modify_coin, modify_upkeep (유닛의 무소울·유지비), apply_status, grant_skill (기술 부여), replace_skill (기술을 바꿈), remove_ability, flip_symbol (기호 반전), remove_symbol, change_affiliation (소속 변경), modify_life (플레이어 라이프 증감; LP와 별도 자원), modify_hero_point (지정 히어로 포인트 증감), remove_hero_counter (지정 플레이어의 히어로 카운터 삭제), discard_card (핸드·소각장 카드 삭제), equip_card (카드를 유닛에 장착), reset_kill_count (대상 유닛의 누적 킬 수 초기화; value 예: kill_count=0), change_attribute (대상 카드/유닛의 속성 변경; value에 변경할 속성), equip_rule, summon_rule, deck_rule, none (게임 효과 없음: 획득처·글자수 등 정보), other, unknown |
| duration | this_attack, instant, persistent (원문에 '무한턴'), permanent (원문에 '영구'), n_turns:N, while_equipped, while_on_field, 빈칸 (지속 개념 없음). 사용자 확정 기본값: 별도 지속기간이 없으면 사용 턴만 적용하므로 턴을 넘겨 유지되는 변화는 n_turns:1. 원문에 2턴·3턴 등 명시 시 해당 숫자, '영구' 명시 시 permanent, '무한턴' 명시 시 persistent. persistent를 기본값으로 쓰지 않음. |

### 추가 operation 정의 (2026-12-10 사용자 승인)

- `reset_kill_count`: 드래곤컨슘 등 효과로 누적된 대상 유닛의 킬 수를 0으로 초기화한다. value는 `kill_count=0` 형식이다.
- `change_attribute`: 대상 카드/유닛의 속성을 지정한 속성으로 변경한다. value에는 속성의 근거/선택 기준을 그대로 기록한다. 예: `attribute=아군 백필드 지형 최다 생성 유소울 속성`.

### 분류 규칙

1. 효과가 둘 이상이면 줄을 나눠요. "A하고 B한다"는 effect_no 1, 2 두 줄이에요.
2. 입력의 모든 effect_id가 결과에 최소 한 줄은 나와야 해요. 실행할 효과가 없는 것(설명뿐인 것)은 operation=none 한 줄로 써 주세요.
3. 원문에 없는 수치나 대상을 추측해서 채우지 마세요. 원문이 애매하면 unknown으로 두고 note에 이유를 적어 주세요.
4. 상태이상은 operation=apply_status로 쓰고, value에 status=원문 이름을 적어요 (예: status=하급중독). 상태의 뜻이 원문에 있으면 note에 짧게 적어 주세요.
5. 아이템의 "+1 / 0 / +2" 같은 수치는 AP/DP/HP 순서로 보고 target=equipped_unit, operation=modify_stats, duration=while_equipped로 써요.
6. **지속기간 우선 규칙(사용자 확정)**: 별도 지속기간이 없는 효과는 아군·적군 대상 구분 없이 사용 턴만 적용하므로 n_turns:1로 써요. 원문에 'N턴'이 있으면 n_turns:N, '무한턴'이면 persistent, '영구'이면 permanent예요. 공격·방어 중 자신(target=self)에게 적용되어 전투 종료 시 원상복구되는 수치 변화는 this_attack으로 써요. 용맹공격은 AP 변경이 아니라 target=opponent, operation=add_bonus_damage, value=1이에요.
7. **소환 위치**: '다음 위치에 소환'은 마법이 놓인 칸 바로 뒤(그 자리 카드의 행동상태를 물려받음), '맨 뒤에 소환'은 마지막 카드 뒤(항상 행동 가능)예요. 효과문에 어느 쪽인지 적혀 있으면 note에 '다음 위치' 또는 '맨 뒤'를 적어 주세요. 소환 후 '행동불능'이면 다음 턴부터 사용 가능해요.
8. confidence는 원문만 보고 확실하면 high, 해석이 조금 필요하면 medium, 추측이 섞였으면 low예요. 효과마다 따로 판단해 주세요.

원작에만 있는 개념(슬롯 유닛, 백필드 지형, ▲기호, 무소울 등)이 허용 값에 없으면 other로 쓰세요. 그리고 결과 끝 질문 목록에 "허용 값 추가 후보: 용어 / 추정한 뜻 / 나온 effect_id" 형식으로 모아 주세요.

### 예시

```csv
effect_id,effect_no,source_span,trigger,condition,cost,target,operation,value,duration,confidence,note
X00012,1,상대의 DP를 자신의 AP에 더해,on_attack,AP ≥ 1,,self,set_attack_power,AP+상대DP,this_attack,high,
X00012,2,HP를 직접 공격한다,on_attack,AP ≥ 1,,opponent,ignore_dp,,this_attack,high,
X00016,1,AP1 이상으로 공격시 상대에게 준 HP 데미지의 50%를(올림) 자신의 HP에 더한다,on_attack,AP ≥ 1; 공격 후,,self,modify_stats,"hp=+(준 HP 데미지x50%, 올림)",persistent,high,최대치 제한 없이 더하는 것으로 보임
X00032,1,0 / 0 / +1,passive,,,equipped_unit,modify_stats,ap=0;dp=0;hp=+1,while_equipped,medium,AP/DP/HP 순서로 가정
X00058,1,마일리지상점이동,passive,,,self,none,,,high,획득처 정보. 게임 효과 없음
X00078,1,"적 1파괴시, 결계해제상태가 없는 적 핸드 유닛 1에게 결계해제상태를 3턴간 부여",on_kill,결계해제상태가 없는 유닛,,enemy_hand_unit_one,apply_status,status=결계해제,n_turns:3,high,
```

X00001~X00100 전체 예시는 pilot_X00001-X00100.csv에 있어요.

## 작업 2: 용어 사전

효과문에 나오는 게임 용어(상태이상, 키워드 능력, 스탯 이름 등)를 모아 뜻을 정리해 주세요. 결과 파일 이름은 glossary.csv예요.

```csv
term,category,meaning,evidence,confidence,example_card_ids
```

| 열 | 쓰는 법 |
| --- | --- |
| term | 원문에 나온 용어 그대로 (예: 하급중독) |
| category | status (상태이상) / keyword (키워드 능력) / stat (스탯·자원) / rule (게임 규칙 용어) / other |
| meaning | 이 용어가 게임에서 하는 일. 한두 문장 |
| evidence | 뜻의 근거. 함께 받은 자료의 어느 부분인지, 또는 여러 카드의 효과문에서 추론했는지 |
| confidence | high / medium / low |
| example_card_ids | 이 용어가 나오는 카드 ID나 effect_id 2~3개, 세미콜론으로 구분 |

1. 뜻은 함께 받은 자료(카드 효과문, 규칙 설명, 사용자가 준 자료)에서만 가져와요. 일반 카드게임 상식으로 채우지 마세요.
2. 근거가 없으면 meaning을 비우고 confidence=low로 두세요. 사용자가 직접 확인할 거예요.
3. 같은 용어가 카드마다 다르게 쓰이면 meaning에 두 뜻을 모두 적고 confidence=low로 두세요.

## 공통 규칙과 제출 방법

결과는 CSV만 내고, 확인이 필요한 점은 맨 끝에 질문 목록으로 따로 적어 주세요.

1. 결과는 CSV 코드 블록 하나로 주세요. 파일로 만들 수 있으면 UTF-8 CSV 파일로 주셔도 돼요.
2. 헤더 줄은 이 문서와 글자 하나까지 같아야 해요. 열 순서를 바꾸거나 열을 추가하지 마세요.
3. 값 안에 쉼표나 큰따옴표가 있으면 그 칸 전체를 큰따옴표로 감싸고, 안의 큰따옴표는 두 번("") 써 주세요.
4. 지정된 범위를 끝까지 처리한 뒤 "처리한 효과 수 / 입력 효과 수"를 한 줄로 적어 주세요. 다 못 했으면 어디까지 했는지 마지막 effect_id를 알려 주세요.
5. 판단이 안 서는 공통 문제(예: '자신'이 유닛인지 플레이어인지)는 매 줄 추측하지 말고, 질문 목록에 한 번만 적어 주세요.
