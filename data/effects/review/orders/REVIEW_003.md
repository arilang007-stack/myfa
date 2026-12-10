# REVIEW_003 — 효과 15개 재검수 (X02807 ~ X02848, 종류: 지형)

이 작업은 **이미 만들어진 효과 표를 원문과 다시 대조해 틀린 곳을 찾는 일**이다. 새로 분류하는 일이 아니다. 이전 맥락은 없다고 생각하고 아래 순서를 **번호대로** 따른다.

## 순서
1. **`data/effects/review/REVIEW_RULES.md`를 끝까지 읽는다.** 판정 기준·오류 유형·출력 형식이 거기 있다. (읽지 않고 시작하면 결과를 쓸 수 없다.)
2. **`data/effects/orders/LITE_RULES.md`를 끝까지 읽는다.** 허용 값(trigger/target/operation/duration)과 확정 규칙이 거기 있다.
3. 이 파일 아래의 ID 블록을 **위에서부터 하나씩** 읽는다. 블록마다 REVIEW_RULES 3장의 순서(원문 조각 나누기 → 조각마다 대응 줄 찾기 → 줄 점검 → 판정)를 **실제로 수행**한다. 코드·키워드 검색으로 자동 판정하지 않는다.
4. ID마다 판정 한 줄을 `data/effects/review/results/REVIEW_003_verdict.csv`에 쓴다 (OK / FIX / ASK).
5. FIX인 ID는 **그 ID의 줄 전체를 고친 버전**으로 `data/effects/review/results/REVIEW_003_fixrows.csv`에 쓴다 (12열 표준 형식, REVIEW_RULES 6장).
6. 제출 전에 REVIEW_RULES 8장의 자체 점검을 한다.
7. `data/effects/PROGRESS.md` 맨 아래에 한 줄 추가하고, 작업 브랜치 `chatgpt-workspace`에만 저장한다(`main`은 읽기 전용). 그다음 **멈추고** 보고한다. 다음 주문서는 사용자가 지시할 때만 시작한다.

- 결과 파일 1: `data/effects/review/results/REVIEW_003_verdict.csv`
- 결과 파일 2: `data/effects/review/results/REVIEW_003_fixrows.csv` (FIX가 하나도 없으면 헤더만 있는 파일)
- 보고 형식(한 줄): `REVIEW_003 완료. ID 15/15, OK a / FIX b / ASK c, 불확실: X0….`
- 이 파일에 있는 ID만 다룬다. 다른 ID·다른 파일의 내용을 가져와 섞지 않는다.

## 줄 표기법
현재 줄은 `r번호 | source_span | trigger | condition | cost | target | operation | value | duration | confidence | note` 순서다. `∅`는 빈칸이다. 원문의 `/`는 카드 위 줄바꿈 자리이므로 문장을 이어서 읽는다.

---

### X02807 | 수해의궁전 | 지형 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: ▶ LP 소모 없이 숲 유소울1과 무소울3이 있다면 백필드에 소환할 수 있는 특수지형입니다. 숲 유소울2와 무소울1을 생성합니다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | LP 소모 없이 숲 유소울1과 무소울3이 있다면 백필드에 소환할 수 있는 특수지형입니다 | activated | 숲 유소울 1 및 무소울 3 보유 | ∅ | ally_backfield_terrain | summon_rule | LP 소모 없음;destination=백필드 | instant | high | 요구 속성 유소울 1 및 무소울 3의 보유 조건; 소모 비용으로 기재되지 않음
  - r2 | 숲 유소울2와 무소울1을 생성합니다 | passive | ∅ | ∅ | own_player | generate_soul | 숲유소울=2;무소울1 | while_on_field | high | ∅

### X02808 | 영웅의전당 | 지형 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: ▶ LP 소모 없이 금 유소울1과 무소울3이 있다면 백필드에 소환할 수 있는 특수지형입니다. 금 유소울2와 무소울1을 생성합니다
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | LP 소모 없이 금 유소울1과 무소울3이 있다면 백필드에 소환할 수 있는 특수지형입니다 | activated | 금 유소울 1 및 무소울 3 보유 | ∅ | ally_backfield_terrain | summon_rule | LP 소모 없음;destination=백필드 | instant | high | 요구 속성 유소울 1 및 무소울 3의 보유 조건; 소모 비용으로 기재되지 않음
  - r2 | 금 유소울2와 무소울1을 생성합니다 | passive | ∅ | ∅ | own_player | generate_soul | 금속유소울=2;무소울1 | while_on_field | high | ∅

### X02809 | 사막궁전 | 지형 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: ▶ LP 소모 없이 대지 유소울1과 무소울3이 있다면 백필드에 소환할 수 있는 특수지형입니다. 대지 유소울2와 무소울1을 생성합니다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | LP 소모 없이 대지 유소울1과 무소울3이 있다면 백필드에 소환할 수 있는 특수지형입니다 | activated | 대지 유소울 1 및 무소울 3 보유 | ∅ | ally_backfield_terrain | summon_rule | LP 소모 없음;destination=백필드 | instant | high | 요구 속성 유소울 1 및 무소울 3의 보유 조건; 소모 비용으로 기재되지 않음
  - r2 | 대지 유소울2와 무소울1을 생성합니다 | passive | ∅ | ∅ | own_player | generate_soul | 대지유소울=2;무소울1 | while_on_field | high | ∅

### X02810 | 천공섬의성당 | 지형 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: ▶ LP 소모 없이 빛 유소울1과 무소울3이 있다면 백필드에 소환할 수 있는 특수지형입니다. 빛 유소울2와 무소울1을 생성합니다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | LP 소모 없이 빛 유소울1과 무소울3이 있다면 백필드에 소환할 수 있는 특수지형입니다 | activated | 빛 유소울 1 및 무소울 3 보유 | ∅ | ally_backfield_terrain | summon_rule | LP 소모 없음;destination=백필드 | instant | high | 요구 속성 유소울 1 및 무소울 3의 보유 조건; 소모 비용으로 기재되지 않음
  - r2 | 빛 유소울2와 무소울1을 생성합니다 | passive | ∅ | ∅ | own_player | generate_soul | 빛유소울=2;무소울1 | while_on_field | high | ∅

### X02818 | 심연의동굴 | 지형 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: ▶ 두가지 색을 가진 유소울 표시는 두가지 유소울을 생성하는 유소울 표시입니다. 즉, 심연의동굴은 암흑유소울2, 대지유소울1, 무소울2를 생성하는 지형입니다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 암흑유소울2, 대지유소울1, 무소울2 | passive | ∅ | ∅ | own_player | generate_soul | 암흑유소울2;대지유소울1;무소울2 | while_on_field | high | 지형의 생성 소울 구성 설명

### X02819 | 원한의처형장 | 지형 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: ▶ 두가지 색을 가진 유소울 표시는 두가지 유소울을 생성하는 유소울 표시입니다. 즉, 원한의처형장은 불유소울2, 금속유소울1, 무소울2를 생성하는 지형입니다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 불유소울2, 금속유소울1, 무소울2 | passive | ∅ | ∅ | own_player | generate_soul | 불유소울2;금속유소울1;무소울2 | while_on_field | high | 지형의 생성 소울 구성 설명

### X02820 | 먹구름낀바다 | 지형 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: ▶ 두가지 색을 가진 유소울 표시는 두가지 유소울을 생성하는 유소울 표시입니다. 즉, 먹구름낀바다는 물유소울2, 암흑유소울1, 무소울2를 생성하는 지형입니다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 물유소울2, 암흑유소울1, 무소울2 | passive | ∅ | ∅ | own_player | generate_soul | 물유소울2;암흑유소울1;무소울2 | while_on_field | high | 지형의 생성 소울 구성 설명

### X02821 | 숲속야영지 | 지형 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: ▶ 두가지 색을 가진 유소울 표시는 두가지 유소울을 생성하는 유소울 표시입니다. 즉, 숲속야영지는 숲유소울2, 불유소울1, 무소울2를 생성하는 지형입니다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 숲유소울2, 불유소울1, 무소울2 | passive | ∅ | ∅ | own_player | generate_soul | 숲유소울2;불유소울1;무소울2 | while_on_field | high | 지형의 생성 소울 구성 설명

### X02822 | 연금술공방 | 지형 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: ▶ 두가지 색을 가진 유소울 표시는 두가지 유소울을 생성하는 유소울 표시입니다. 즉, 연금술공방은 금속유소울2, 빛유소울1, 무소울2를 생성하는 지형입니다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 금속유소울2, 빛유소울1, 무소울2 | passive | ∅ | ∅ | own_player | generate_soul | 금속유소울2;빛유소울1;무소울2 | while_on_field | high | 지형의 생성 소울 구성 설명

### X02823 | 용머리바위 | 지형 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: ▶ 두가지 색을 가진 유소울 표시는 두가지 유소울을 생성하는 유소울 표시입니다. 즉, 용머리바위는 대지유소울2, 물유소울1, 무소울2를 생성하는 지형입니다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 대지유소울2, 물유소울1, 무소울2 | passive | ∅ | ∅ | own_player | generate_soul | 대지유소울2;물유소울1;무소울2 | while_on_field | high | 지형의 생성 소울 구성 설명

### X02824 | 초록의대지 | 지형 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: ▶ 두가지 색을 가진 유소울 표시는 두가지 유소울을 생성하는 유소울 표시입니다. 즉, 초록의대지는 빛유소울2, 숲유소울1, 무소울2를 생성하는 지형입니다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 빛유소울2, 숲유소울1, 무소울2 | passive | ∅ | ∅ | own_player | generate_soul | 빛유소울2;숲유소울1;무소울2 | while_on_field | high | 지형의 생성 소울 구성 설명

### X02826 | 정령의고향 | 지형 | 카드 1장
- 효과문: 소울코스트시 불유소울 1을 소각. 공격턴 발동시 불속성 유닛 1,2의 AP+1. 방어턴 발동시 불속성 유닛 1의 DP+1. / ※ 발동후 아군 백필드 지형 7이상,남은 LP1 이상이면 LP-1후 생성 무소울 1인 일반지형으로 변경.
- 능력_규칙설명: 마일리지상점이동 / ▶ 해당 지형은 매직랜드입니다. / ▶ 매직랜드는 백필드에 다수 존재하더라도 맨 앞의 매직랜드만 발동합니다. / ▶ 무소울 생성 지형으로 변경되는 경우 매직랜드 기능이 삭제됩니다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 소울코스트시 불유소울 1을 소각 | on_soul_cost | ∅ | ∅ | own_player | remove_soul | type=불유소울;count=1 | instant | high | 매직랜드: 백필드 첫번째 매직랜드만 발동하며 중첩 적용되지 않음
  - r2 | 불속성 유닛 1 | on_attack | ∅ | ∅ | ally_field_unit_1 | modify_stats | ap=+1 | n_turns:1 | high | 매직랜드: 백필드 첫번째 매직랜드만 발동하며 중첩 적용되지 않음
  - r3 | 2의 AP+1. | on_attack | ∅ | ∅ | ally_field_unit_2 | modify_stats | ap=+1 | n_turns:1 | high | 매직랜드: 백필드 첫번째 매직랜드만 발동하며 중첩 적용되지 않음
  - r4 | 불속성 유닛 1의 DP+1 | on_defend | ∅ | ∅ | ally_field_unit_1 | modify_stats | dp=+1 | n_turns:1 | high | 매직랜드: 백필드 첫번째 매직랜드만 발동하며 중첩 적용되지 않음
  - r5 | 아군 백필드 지형 7이상,남은 LP1 이상이면 LP-1후 | on_soul_cost | 아군 백필드 지형 7 이상; 남은 LP ≥ 1 | ∅ | own_player | modify_lp | lp=-1 | instant | high | 발동 후 일반지형 전환 조건
  - r6 | 생성 무소울 1인 일반지형으로 변경 | on_soul_cost | 아군 백필드 지형 7 이상; 남은 LP ≥ 1 | ∅ | ally_backfield_terrain | transform_card | card=일반지형;generate_soul=무소울1 | instant | high | 변환 후 매직랜드 효과 종료; 기간정리1210:R1

### X02827 | 인어의바다 | 지형 | 카드 1장
- 효과문: 소울코스트시 물유소울 1을 소각. 공격턴 발동시 적 필드 유닛 1의 DP-1. 방어턴 발동시 적 필드 유닛 1,2의 AP-1. / ※ 발동후 아군 백필드 지형 7이상,남은 LP1 이상이면 LP-1후 생성 무소울 1인 일반지형으로 변경.
- 능력_규칙설명: 마일리지상점이동 / ▶ 해당 지형은 매직랜드입니다. / ▶ 매직랜드는 백필드에 다수 존재하더라도 맨 앞의 매직랜드만 발동합니다. / ▶ 무소울 생성 지형으로 변경되는 경우 매직랜드 기능이 삭제됩니다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 소울코스트시 물유소울 1을 소각 | on_soul_cost | ∅ | ∅ | own_player | remove_soul | type=물유소울;count=1 | instant | high | 매직랜드: 백필드 첫번째 매직랜드만 발동하며 중첩 적용되지 않음
  - r2 | 적 필드 유닛 1의 DP-1 | on_attack | ∅ | ∅ | enemy_field_unit_1 | modify_stats | dp=-1 | n_turns:1 | high | 매직랜드: 백필드 첫번째 매직랜드만 발동하며 중첩 적용되지 않음
  - r3 | 적 필드 유닛 1 | on_defend | ∅ | ∅ | enemy_field_unit_1 | modify_stats | ap=-1 | n_turns:1 | high | 매직랜드: 백필드 첫번째 매직랜드만 발동하며 중첩 적용되지 않음
  - r4 | 2의 AP-1. | on_defend | ∅ | ∅ | enemy_field_unit_2 | modify_stats | ap=-1 | n_turns:1 | high | 매직랜드: 백필드 첫번째 매직랜드만 발동하며 중첩 적용되지 않음
  - r5 | 아군 백필드 지형 7이상,남은 LP1 이상이면 LP-1후 | on_soul_cost | 아군 백필드 지형 7 이상; 남은 LP ≥ 1 | ∅ | own_player | modify_lp | lp=-1 | instant | high | 발동 후 일반지형 전환 조건
  - r6 | 생성 무소울 1인 일반지형으로 변경 | on_soul_cost | 아군 백필드 지형 7 이상; 남은 LP ≥ 1 | ∅ | ally_backfield_terrain | transform_card | card=일반지형;generate_soul=무소울1 | instant | high | 변환 후 매직랜드 효과 종료; 기간정리1210:R1

### X02829 | 전투요새 | 지형 | 카드 1장
- 효과문: 소울코스트시 금속유소울 1 소각. 공격턴 발동시 적 필드 유닛 1,2의 DP-1. 방어턴 발동시 적 필드 유닛 1의 AP-1. / ※ 발동후 아군 백필드 지형 7이상,남은 LP1 이상이면 LP-1후 생성 무소울 1인 일반지형으로 변경.
- 능력_규칙설명: 마일리지상점이동 / ▶ 해당 지형은 매직랜드입니다. / ▶ 매직랜드는 백필드에 다수 존재하더라도 맨 앞의 매직랜드만 발동합니다. / ▶ 무소울 생성 지형으로 변경되는 경우 매직랜드 기능이 삭제됩니다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 소울코스트시 금속유소울 1 소각 | on_soul_cost | ∅ | ∅ | own_player | remove_soul | type=금속유소울;count=1 | instant | high | 매직랜드: 백필드 첫번째 매직랜드만 발동하며 중첩 적용되지 않음
  - r2 | 적 필드 유닛 1 | on_attack | ∅ | ∅ | enemy_field_unit_1 | modify_stats | dp=-1 | n_turns:1 | high | 매직랜드: 백필드 첫번째 매직랜드만 발동하며 중첩 적용되지 않음
  - r3 | 2의 DP-1. | on_attack | ∅ | ∅ | enemy_field_unit_2 | modify_stats | dp=-1 | n_turns:1 | high | 매직랜드: 백필드 첫번째 매직랜드만 발동하며 중첩 적용되지 않음
  - r4 | 적 필드 유닛 1의 AP-1 | on_defend | ∅ | ∅ | enemy_field_unit_1 | modify_stats | ap=-1 | n_turns:1 | high | 매직랜드: 백필드 첫번째 매직랜드만 발동하며 중첩 적용되지 않음
  - r5 | 아군 백필드 지형 7이상,남은 LP1 이상이면 LP-1후 | on_soul_cost | 아군 백필드 지형 7 이상; 남은 LP ≥ 1 | ∅ | own_player | modify_lp | lp=-1 | instant | high | 발동 후 일반지형 전환 조건
  - r6 | 생성 무소울 1인 일반지형으로 변경 | on_soul_cost | 아군 백필드 지형 7 이상; 남은 LP ≥ 1 | ∅ | ally_backfield_terrain | transform_card | card=일반지형;generate_soul=무소울1 | instant | high | 변환 후 매직랜드 효과 종료; 기간정리1210:R1

### X02848 | 사호노 | 지형 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 마일리지상점이동 / ▶ 2LP와 2무소울을 소모하여, 백필드에 소환할 수 있는 특수지형입니다.▶ 에카마엘과 관련하여 특별한 효과를 발휘합니다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 마일리지상점이동 | passive | ∅ | ∅ | self | none | ∅ | instant | high | 획득처 정보; 기간정리1210:R4b
  - r2 | 2LP와 2무소울을 소모하여, 백필드에 소환할 수 있는 특수지형입니다 | activated | 백필드에 소환시 | 2LP+2무소울 | ally_backfield_terrain | summon_rule | destination=백필드 | instant | high | ∅
  - r3 | 에카마엘과 관련하여 특별한 효과를 발휘합니다. | on_soul_cost | 자기 진영의 에카마엘 지형 수 홀수/짝수 판정 | ∅ | other | modify_stats | 홀수=ap=+1;짝수=hp=+1 | n_turns:1 | high | 사용자 확정: 에카마엘 상태는 자기 진영의 에카마엘 지형 수가 홀수이면 AP+1; 짝수이면 HP+1이며 매턴 소울코스트 시 갱신. 상대 진영 지형은 집계하지 않음. 희망의기사는 에카마엘 종족 유닛이며 다른 유닛으로 변하지 않음
