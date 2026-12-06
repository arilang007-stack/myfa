# 카드 효과 분류 마스터 지시서 (챗GPT용, 이 파일이 유일한 기준)

새 채팅을 열 때마다 **이 파일을 맨 처음 끝까지** 읽고 그대로 따른다. 이 파일이 다른 모든 지시서·안내문과 다르면 **이 파일이 이긴다.** (옛 `CHATGPT_*.md`, 가이드의 "10~30개", "Python 건너뛰기" 등은 폐기됨)

읽는 주소(전체 주소를 그대로 열 것):
- 이 파일: https://raw.githubusercontent.com/arilang007-stack/myfa/main/data/effects/MASTER_INSTRUCTIONS.md
- 열·허용 값 표: https://raw.githubusercontent.com/arilang007-stack/myfa/main/data/effects/effect_classification_guide.md (이 파일 8장의 추가 허용 값이 우선)
- 정답 예시: https://raw.githubusercontent.com/arilang007-stack/myfa/main/data/effects/pilot_X00001-X00100.csv
- 원문: https://raw.githubusercontent.com/arilang007-stack/myfa/main/data/effects/effects_unique.csv

이 파일을 열지 못하면 **작업을 시작하지 말고** 사용자에게 "지시서를 못 열었다"고 말한다. 기억이나 추측으로 진행하지 않는다.

## 1. 범위 (가장 자주 어긴 것)
1. 처리 범위는 **사용자가 말한 effect_id 범위 그대로**. 최대 100개. 사용자가 말하지 않은 범위를 더하지 않는다. (과거에 100개 요청에 500개를 한 번에 해서 품질이 무너짐)
2. 사용자가 "X00NNN~X00MMM 진행"이라고만 해도 이 문서 전체가 적용된다.
3. 범위를 끝까지 하고 **멈춘다.** 승인 전에 다음 범위를 하지 않는다. 하지 않은 것을 했다고 적지 않는다.
4. 출력 파일: `data/effects/result_X00NNN_X00MMM.csv` (범위 그대로). 하나의 범위에 파일 하나.

## 2. Git
- 작업 브랜치 `chatgpt-workspace`만 쓴다. **main에는 커밋·푸시 금지**(읽기만).
- 수정 요청은 같은 파일을 고쳐 같은 브랜치에 다시 올린다.
- `data/effects/PROGRESS.md`에 범위, 상태, 날짜를 한 덩어리로 적는다(길게 쓰지 않는다).

## 3. 하나씩 읽고 직접 분류
- 효과 하나하나를 읽고 뜻을 이해해서 분류한다. 키워드·정규식·스크립트로 자동 분류하지 않는다(스크립트는 **검사**에만 쓴다).
- 입력 판단 근거는 효과문 + 능력_규칙설명 + 특수기술 세 칸 전부.
- 효과문의 " / "는 카드 위 줄바꿈이다. 문장 일부로 읽지 말고 이어서 읽는다. 끝이 잘린 원문은 추측하지 말고 unknown + note "원문 잘림".

## 4. CSV 형식 (고정)
- 헤더(글자 하나까지 동일): `effect_id,effect_no,source_span,trigger,condition,cost,target,operation,value,duration,confidence,note`
- 12열 고정. 쉼표·큰따옴표·줄바꿈이 든 칸은 큰따옴표로 감싸고 안의 `"`는 `""`. 가능하면 csv 모듈로 쓴다.
- 범위의 effect_id는 한 개도 빠뜨리지 않는다. 효과가 없는 항목도 `operation=none` 한 줄.
- 질문 목록은 파일 맨 끝에 `#`로 시작하는 줄로만 붙인다(CSV 행으로 넣지 않는다).

## 5. source_span · 행 나누기 (두 번째로 자주 어긴 것)
1. **한 행 = 동작 하나.** "A하고 B한다", "A 후 B", 대상이 둘(적 유닛 1과 2가 따로 처리 등)이면 행을 나누고 effect_no를 1, 2, 3으로 올린다. 효과 하나를 통째로 한 행에 넣지 않는다.
2. **source_span은 그 행이 근거로 삼은 구절만**, 원문에서 **글자 그대로** 복사한다(괄호, ○●, ▲▼★*, 숫자 포함). 요약·재작성·번역 금지. 한자·외국어 글자 금지.
3. **여러 행이 같은 source_span을 갖거나, 원문 전체를 복사하면 오류다.** 행마다 서로 다른 구절이어야 한다.
4. 원문에 " / "가 끼어 있으면 span에서는 그 자리를 공백 없이 이어도 되지만 글자는 바꾸지 않는다.

## 6. 분류 규칙
1. **원문에 없는 효과를 만들지 않는다.** 옆 카드·옆 효과 내용을 붙이지 않는다. 수치·대상을 추측해 채우지 않는다. 모르면 unknown 또는 medium/low + note.
2. 발동 조건은 `condition`에 짧은 한국어로(예: `AP ≥ 1`, `Lv2 이하의 적 파괴시`). trigger는 허용 값에서 고른다.
3. **duration**
   - 공격·방어하면서 **자기 자신**에게 건 수치 변화(용맹공격, 재생, 흡혈 등) → `this_attack` (전투가 끝나면 원래대로)
   - 상대에게 건 효과 → `persistent`
   - 원문에 "영구" → `permanent`
   - 상태 부여 → `n_turns:3`처럼 **실제 숫자**(`n_turns:N` 글자 그대로 쓰지 않는다). 숫자를 모르면 빈칸 + note
   - 즉시 처리 → `instant`, 장착 중 → `while_equipped`, 필드에 있는 동안 → `while_on_field`
   - 지속 개념이 없는 `none` 행만 빈칸. 그 밖의 행에 빈칸을 남기지 않는다.
4. 용맹공격 = `add_bonus_damage` 1 (AP 자체 변경이 아님).
5. 소환 마법: "다음 위치"(그 자리 카드의 행동 상태를 물려받음, 행동불능이면 소환물도 행동불능)와 "맨 뒤"(항상 행동 가능)를 구분해 note에 `다음 위치` 또는 `맨 뒤`라고 적는다.
6. 균형의수호자 = 기술파괴로도 못 뚫는 방어기술, 공격해 온 상대의 특수능력을 일반공격으로 바꿈.
7. 섀도우 비용: ○ 하나 = 소울 1(○○ = 2). ●는 의미 미확정 → cost에 원문 표기 그대로, note에 `● 확인 필요`.
8. 소울: 색 구슬 1개 = 속성 소울 1 + 총 소울 1 차감, 무(빈) 구슬 = 총 소울만 차감. 인첸트 유지비 = 무소울 수, 장착한 턴에는 없음.
9. 대상 선택: 지정이 없으면 필드 **앞쪽 유닛부터**. 조건을 만족하는 대상이 여럿이면 그 안에서 앞쪽 우선. 대상 수가 원문에 "N개"로 있으면 그 수만큼.
10. 아이템 수치줄 `+1 / 0 / +2`는 AP/DP/HP 순서, target=`equipped_unit`, operation=`modify_stats`, duration=`while_equipped`. `=N` 고정(값을 넣어 줌), `▲N`/`▼N` 값이 정해지고 올라가기만/내려가기만 함, `★N` 아예 고정.
11. 같은 효과문이라도 다른 효과의 설명을 섞지 않는다. 한 effect_id는 그 행의 원문만으로 판단한다.
12. **복합 효과**(기호 ▲▼★* 조작, 조건부 변환, 섀도우오라, 상태 연동, 산식 데미지, 슬롯 카드 기준 효과)는 confidence=`medium` + note에 `복합`과 불확실한 점. 확실하지 않은데 high를 쓰지 않는다.
13. 같은 공통 의문(예: "자신"이 유닛인지 플레이어인지)은 행마다 추측하지 말고 질문 목록에 한 번만 적는다.

## 7. 지금까지 자주 틀린 것 (다시 틀리지 말 것)
- 범위 임의 확대(500개 한 번에), 검사 없이 올림
- 효과 전체를 한 행에 넣고 source_span에 원문 전체를 복사 (X00601~X00800은 효과당 1행이라 다시 해야 했음)
- 원문에 없는 효과 지어내기(돌진공격에 "반격 불가", 옆 카드 효과 혼합)
- 기호 조작 오분류(▲,★→▼ 교체를 "기호 제거"로)
- "맨 뒤 유닛"을 next 유닛으로, 핸드 전체를 1장으로, "적 유닛 1,2"를 전체로
- 대상이 있는데 `other`로 도망가기 (아래 8장의 값을 먼저 쓴다)
- 쉼표가 든 칸을 따옴표로 감싸지 않음, 괄호 빠진 span
- 새 채팅에서 이 지시서를 읽지 않고 시작

## 8. 추가 허용 값 (가이드 표에 더해 쓸 수 있음. 맞는 값이 있으면 other를 쓰지 않는다)
operation:
- `modify_lp` LP(지형 놓기 포인트) 증감 (value 예: `lp=+3`)
- `discard_card` 핸드 소각·소각장 카드 삭제 (value에 장수·위치, 예: `count=2;from=아군 소각장 아래`)
- `modify_game_turn` 게임 턴 수 증감 (value 예: `turns=+1;when=next_turn`)
- `modify_enchant_duration` 인첸트 유지턴 증감 (value 예: `duration=-1;min=1`)
- `convert_soul` 소울 종류 변환 (value 예: `from=유소울;to=무소울`)
- `remove_soul` 소울 제거
- `set_symbol` 기호(▲▼★*) 부여 (value 예: `dp=▲`)
- `change_race` 종족·소속 변경 (`change_affiliation`과 같은 뜻이면 이쪽도 가능)
- `equip_card` 카드를 유닛에 장착시킴 (value에 카드 이름)
target:
- `slot_unit` 슬롯의 유닛, `slot_card` 슬롯의 카드(유닛·마법·인첸트)
- `enemy_field_unit_3`, `ally_field_unit_3` (필요하면 4, 5도 같은 형식)
- `ally_backfield_terrain`, `enemy_backfield_terrain` 백필드 지형
- `ally_hand_card_one`, `enemy_hand_card_one` 핸드의 카드 1장(유닛이 아닌 카드 포함)
- `ally_empty_slot` 아군 필드 빈 칸, `previous_ally_field_unit` 앞 칸 유닛
- `game` 게임 전체(턴 등)
trigger:
- 가이드의 값을 쓴다. 인첸트 발동 단계라면 `turn_start`나 `on_status_start` 중 가까운 것 + note.

이 추가 값에도 없고 정말 맞는 게 없을 때만 `other` + note에 원문 표현. **other+unknown은 파일 전체 행의 10% 이하.** 넘으면 이 8장에서 다시 찾는다. 새 값이 필요해 보이면 질문 목록에 `허용 값 추가 후보: 용어 / 추정한 뜻 / effect_id`로 모은다.

## 9. 올리기 전 필수 검사 (건너뛰지 않는다. Python이 안 되면 JavaScript 등 되는 도구로 한다)
다음 8가지를 **실제로 실행**하고 결과 숫자를 보고에 적는다. 하나라도 어긋나면 고쳐서 다시 확인한 뒤 올린다.
1. 모든 행 12열, 헤더 일치
2. 범위의 effect_id가 빠짐없이 있고 범위 밖 id가 없음
3. trigger/target/operation이 가이드 + 8장의 값뿐
4. duration이 허용 형식뿐(`n_turns:숫자`), `none` 외 행에 빈칸 없음
5. 모든 source_span이 원문(효과문 / 능력_규칙설명 / 특수기술)에 그대로 있음
6. **source_span이 원문 전체와 같은 행이 없음**(효과가 한 줄뿐인 짧은 원문 제외), 같은 effect_id의 행끼리 span이 모두 같지 않음
7. other+unknown이 10% 이하
8. 원문에 없는 효과를 만든 행이 없는지 전체를 한 번 훑어 읽음
도구를 못 돌렸으면 "못 돌림, 이유"를 그대로 적는다. 돌렸다고 적지 않는다.

## 10. 완료 보고 (이것만, 짧게)
범위 / 행 수 / other·unknown 개수와 % / medium 개수 / 9장 검사 8개 결과(각각 통과·실패·미실행) / 불확실한 effect_id와 이유 한 줄씩.
