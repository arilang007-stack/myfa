# REVIEW_130 — 효과 30개 재검수 (X08099 ~ X08131, 종류: 유닛)

이 작업은 **이미 만들어진 효과 표를 원문과 다시 대조해 틀린 곳을 찾는 일**이다. 새로 분류하는 일이 아니다. 이전 맥락은 없다고 생각하고 아래 순서를 **번호대로** 따른다.

## 순서
1. **`data/effects/review/REVIEW_RULES.md`를 끝까지 읽는다.** 판정 기준·오류 유형·출력 형식이 거기 있다. (읽지 않고 시작하면 결과를 쓸 수 없다.)
2. **`data/effects/orders/LITE_RULES.md`를 끝까지 읽는다.** 허용 값(trigger/target/operation/duration)과 확정 규칙이 거기 있다.
3. 이 파일 아래의 ID 블록을 **위에서부터 하나씩** 읽는다. 블록마다 REVIEW_RULES 3장의 순서(원문 조각 나누기 → 조각마다 대응 줄 찾기 → 줄 점검 → 판정)를 **실제로 수행**한다. 코드·키워드 검색으로 자동 판정하지 않는다.
4. ID마다 판정 한 줄을 `data/effects/review/results/REVIEW_130_verdict.csv`에 쓴다 (OK / FIX / ASK).
5. FIX인 ID는 **그 ID의 줄 전체를 고친 버전**으로 `data/effects/review/results/REVIEW_130_fixrows.csv`에 쓴다 (12열 표준 형식, REVIEW_RULES 6장).
6. 제출 전에 REVIEW_RULES 8장의 자체 점검을 한다.
7. `data/effects/PROGRESS.md` 맨 아래에 한 줄 추가하고, 작업 브랜치 `chatgpt-workspace`에만 저장한다(`main`은 읽기 전용). 그다음 **멈추고** 보고한다. 다음 주문서는 사용자가 지시할 때만 시작한다.

- 결과 파일 1: `data/effects/review/results/REVIEW_130_verdict.csv`
- 결과 파일 2: `data/effects/review/results/REVIEW_130_fixrows.csv` (FIX가 하나도 없으면 헤더만 있는 파일)
- 보고 형식(한 줄): `REVIEW_130 완료. ID 30/30, OK a / FIX b / ASK c, 불확실: X0….`
- 이 파일에 있는 ID만 다룬다. 다른 ID·다른 파일의 내용을 가져와 섞지 않는다.

## 줄 표기법
현재 줄은 `r번호 | source_span | trigger | condition | cost | target | operation | value | duration | confidence | note` 순서다. `∅`는 빈칸이다. 원문의 `/`는 카드 위 줄바꿈 자리이므로 문장을 이어서 읽는다.

---

### X08099 | 푸른삼연성 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 다섯바다의꿈(공격기술) : 공격시 해당 히어로가 지닌 히어로 능력 카운터 수가 1 상승합니다. / ★ 다섯바다의꿈(히어로, 3카운터) : 사용시, 적 핸드 마법 전체는 5레벨이 된다. / ▶ 좌측 히어로 창을 클릭한 후 자신의 메인페이즈에 활성화된 버튼을 눌러 사용이 가능합니다(물속성 히어로 레벨 11이상 필요). / ▶ 히어로 특수능력은 고유능력으로 복사의 대상이 되지 않습니다.
- 특수기술: 일반공격
- 현재 줄(검토 대상):
  - r1 | 공격시 해당 히어로가 지닌 히어로 능력 카운터 수가 1 상승합니다 | on_attack | ∅ | ∅ | own_player | modify_hero_point | hero_point=히어로 능력 카운터;value=+1 | instant | high | 사용자 확인: 히어로 능력 카운터 증감은 기존 히어로 포인트 증감과 같은 개념; 기간정리1210:R1
  - r2 | 사용시, 적 핸드 마법 전체는 5레벨이 된다 | activated | 히어로 능력 카운터 3 | ∅ | enemy_player | modify_level | level=5 | n_turns:1 | medium | 적 핸드 마법 전체 대상 전용 target 값 없음

### X08100 | 라플레시아 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 거대화(공격기술) : 공격시 해당 히어로가 지닌 히어로 능력 카운터 수가 1 상승합니다. / ★ 거대화(히어로, 3카운터) : 사용시, 아군 덱과 핸드에 위치한 모든 거대화 마법의 효과를 영구히 "아군 2레벨 이하 유닛 전체 거대화 상태 2턴부여"로 변경. / ▶ 좌측 히어로 창을 클릭한 후 자신의 메인페이즈에 활성화된 버튼을 눌러 사용이 가능합니다(숲속성 히어로 레벨 11이상 필요). / ★ 거대화 상태 : 레벨+3, APx2, HPx2. / ▶ 히어로 특수능력은 고유능력으로 복사의 대상이 되지 않습니다.
- 특수기술: 일반공격
- 현재 줄(검토 대상):
  - r1 | 공격시 해당 히어로가 지닌 히어로 능력 카운터 수가 1 상승합니다 | on_attack | ∅ | ∅ | own_player | modify_hero_point | hero_point=히어로 능력 카운터;value=+1 | permanent | high | 사용자 확인: 히어로 능력 카운터 증감은 기존 히어로 포인트 증감과 같은 개념
  - r2 | 사용시, 아군 덱과 핸드에 위치한 모든 거대화 마법의 효과를 영구히 "아군 2레벨 이하 유닛 전체 거대화 상태 2턴부여"로 변경 | activated | 히어로 능력 카운터 3 | ∅ | own_player | transform_card | card=거대화 마법;effect=아군 2레벨 이하 유닛 전체 거대화 상태 2턴 부여 | permanent | medium | ∅
  - r3 | 레벨+3 | on_status_start | 거대화 상태 | ∅ | self | modify_level | level=+3 | while_on_field | high | 거대화 상태의 레벨 증가 효과
  - r4 | APx2 | on_status_start | 거대화 상태 | ∅ | self | modify_stats | ap=×2 | while_on_field | high | 거대화 상태의 AP 배율 효과
  - r5 | HPx2 | on_status_start | 거대화 상태 | ∅ | self | modify_stats | hp=×2 | while_on_field | high | 거대화 상태의 HP 배율 효과

### X08101 | 에반스 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 잊혀진진법(공격기술) : 공격시 해당 히어로가 지닌 히어로 능력 카운터 수가 1 상승합니다. / ★ 잊혀진진법(히어로, 3카운터) : 사용시 아군 덱과 핸드에 위치한 모든 석병팔진 마법 효과를 영구히 "아군 적군 핸드 카드수의 합과 아군 지형이 8이상이면 필드 유닛과 아군 핸드 지형을 모두 파괴한다."로 변경 / ▶ 좌측 히어로 창을 클릭한 후 자신의 메인페이즈에 활성화된 버튼을 눌러 사용이 가능합니다(금속속성 히어로 레벨 11이상 필요). / ▶ 히어로 특수능력은 고유능력으로 복사의 대상이 되지 않습니다.
- 특수기술: 금속
- 현재 줄(검토 대상):
  - r1 | 공격시 해당 히어로가 지닌 히어로 능력 카운터 수가 1 상승합니다 | on_attack | ∅ | ∅ | own_player | modify_hero_point | hero_point=히어로 능력 카운터;value=+1 | permanent | high | 사용자 확정: 히어로 능력 카운터 증감은 히어로 포인트 증감과 같은 개념
  - r2 | 사용시 아군 덱과 핸드에 위치한 모든 석병팔진 마법 효과를 영구히 "아군 적군 핸드 카드수의 합과 아군 지형이 8이상이면 필드 유닛과 아군 핸드 지형을 모두 파괴한다."로 변경 | activated | 히어로 능력 카운터 3 | ∅ | own_player | transform_card | card=석병팔진;condition=(아군·적군 핸드 카드 수 합 + 아군 지형 수) ≥ 8;effect=필드 유닛 전체 및 아군 핸드 지형 전체 파괴 | permanent | medium | 조건과 파괴 대상은 변경될 석병팔진 마법 효과의 내용

### X08104 | 라크샤사 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 기술간파 : AP1 이상으로 공격시 적군 기술 보유 유닛이면 AP,DP = 0이 된다. / ▶ 필드 소환시 명예의부름 상태 4턴 보유. / ★ 명예의부름 상태 : 아군 핸드 유닛1을 특정 카드명으로 영구 변경 후, 핸드 특정 카드명을 지닌 유닛 전체 공체 수치 영구히 1씩 증가. / ▶ 라크샤사 카드는 아군 핸드 유닛 카드 1의 이름을 영구히 "다르마라자"로 변경합니다.(상태를 가진 카드의 이름이 라크샤사가 아니라면 효과가 발동되지 않습니다.)
- 특수기술: 기술간파
- 현재 줄(검토 대상):
  - r1 | AP1 이상으로 공격시 적군 기술 보유 유닛이면 AP,DP = 0이 된다 | on_attack | AP ≥ 1; 적군 유닛이 기술 보유 | ∅ | opponent | set_stats | ap=0;dp=0 | n_turns:1 | high | 기술간파
  - r2 | 필드 소환시 명예의부름 상태 4턴 보유 | on_summon | ∅ | ∅ | self | apply_status | status=명예의부름 | n_turns:4 | high | ∅
  - r3 | 아군 핸드 유닛 카드 1의 이름을 영구히 "다르마라자"로 변경합니다 | on_status_start | status=명예의부름;상태 보유 유닛=라크샤사 | ∅ | ally_hand_unit_one | transform_card | name=다르마라자 | permanent | high | 명예의부름 상태의 카드별 이름 변경
  - r4 | 핸드 특정 카드명을 지닌 유닛 전체 공체 수치 영구히 1씩 증가 | on_status_start | status=명예의부름;핸드 유닛 이름=다르마라자 | ∅ | ally_hand_all | modify_stats | ap=+1;hp=+1 | permanent | medium | 명예의부름 상태의 카드별 이름 조건을 만족하는 핸드 유닛 전체

### X08105 | 카오스로드 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 석화공격 : AP1 이상으로 공격시 상대는 AP=0, DP+1. / ▶ 필드 소환시 명예의부름 상태 4턴 보유. / ★ 명예의부름 상태 : 아군 핸드 유닛1을 특정 카드명으로 영구 변경 후, 핸드 특정 카드명을 지닌 유닛 전체 공체 수치 영구히 1씩 증가. / ▶ 카오스로드 카드는 아군 핸드 유닛 카드 1의 이름을 영구히 "카오스제너럴"로 변경합니다.(상태를 가진 카드의 이름이 카오스로드가 아니라면 효과가 발동되지 않습니다.)
- 특수기술: 석화공격
- 현재 줄(검토 대상):
  - r1 | AP1 이상으로 공격시 상대는 AP=0, DP+1 | on_attack | AP ≥ 1 | ∅ | opponent | set_stats | ap=0 | n_turns:1 | high | 석화공격
  - r2 | AP1 이상으로 공격시 상대는 AP=0, DP+1 | on_attack | AP ≥ 1 | ∅ | opponent | modify_stats | dp=+1 | n_turns:1 | high | 석화공격
  - r3 | 필드 소환시 명예의부름 상태 4턴 보유 | on_summon | ∅ | ∅ | self | apply_status | status=명예의부름 | n_turns:4 | high | ∅
  - r4 | 아군 핸드 유닛 카드 1의 이름을 영구히 "카오스제너럴"로 변경합니다 | on_status_start | status=명예의부름;상태 보유 유닛=카오스로드 | ∅ | ally_hand_unit_one | transform_card | name=카오스제너럴 | permanent | high | 명예의부름 상태의 카드별 이름 변경
  - r5 | 핸드 특정 카드명을 지닌 유닛 전체 공체 수치 영구히 1씩 증가 | on_status_start | status=명예의부름;핸드 유닛 이름=카오스제너럴 | ∅ | ally_hand_all | modify_stats | ap=+1;hp=+1 | permanent | medium | 명예의부름 상태의 카드별 이름 조건을 만족하는 핸드 유닛 전체

### X08106 | 리퍼헌터 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 공격이용 : 공격시 자신의 AP수치 반만큼(올림) 적 AP를 감소시키고, 감소된 수치만큼 자신의 AP에 더한다. / ▶ 필드 소환시 명예의부름 상태 4턴 보유. / ★ 명예의부름 상태 : 아군 핸드 유닛1을 특정 카드명으로 영구 변경 후, 핸드 특정 카드명을 지닌 유닛 전체 공체 수치 영구히 1씩 증가. / ▶ 리퍼헌터 카드는 아군 핸드 유닛 카드 1의 이름을 영구히 "소울메이즈"로 변경합니다.(상태를 가진 카드의 이름이 리퍼헌터가 아니라면 효과가 발동되지 않습니다.)
- 특수기술: 공격이용
- 현재 줄(검토 대상):
  - r1 | 자신의 AP수치 반만큼(올림) 적 AP를 감소시키고 | on_attack | ∅ | ∅ | opponent | modify_stats | ap=-(자신 AP÷2, 올림) | n_turns:1 | medium | 공격이용; 적 AP 감소량은 자신의 AP 절반을 올림
  - r2 | 감소된 수치만큼 자신의 AP에 더한다 | on_attack | ∅ | ∅ | self | modify_stats | ap=+(적 AP 감소량) | this_attack | medium | 공격이용; 전투 종료 후 자신의 AP 증가는 원상복구
  - r3 | 필드 소환시 명예의부름 상태 4턴 보유 | on_summon | ∅ | ∅ | self | apply_status | status=명예의부름 | n_turns:4 | high | ∅
  - r4 | 아군 핸드 유닛 카드 1의 이름을 영구히 "소울메이즈"로 변경합니다 | on_status_start | status=명예의부름;상태 보유 유닛=리퍼헌터 | ∅ | ally_hand_unit_one | transform_card | name=소울메이즈 | permanent | high | 명예의부름 상태의 카드별 이름 변경
  - r5 | 핸드 특정 카드명을 지닌 유닛 전체 공체 수치 영구히 1씩 증가 | on_status_start | status=명예의부름;핸드 유닛 이름=소울메이즈 | ∅ | ally_hand_all | modify_stats | ap=+1;hp=+1 | permanent | medium | 명예의부름 상태의 카드별 이름 조건을 만족하는 핸드 유닛 전체

### X08107 | 혼고에의정령 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 탈피공격 : AP 1이상 공격시, DP+1만큼 HP 증가. DP=0 (DP가 0일 경우 발동하지 않습니다.) / ▶ 필드 소환시 명예의부름 상태 4턴 보유. / ★ 명예의부름 상태 : 아군 핸드 유닛1을 특정 카드명으로 영구 변경 후, 핸드 특정 카드명을 지닌 유닛 전체 공체 수치 영구히 1씩 증가. / ▶ 혼고에의정령 카드는 아군 핸드 유닛 카드 1의 이름을 영구히 "가이아"로 변경합니다.(상태를 가진 카드의 이름이 혼고에의정령이 아니라면 효과가 발동되지 않습니다.)
- 특수기술: 탈피공격
- 현재 줄(검토 대상):
  - r1 | DP+1만큼 HP 증가 | on_attack | AP ≥ 1; DP > 0 | ∅ | self | modify_stats | hp=+(DP+1) | this_attack | high | 탈피공격; DP가 0이면 발동하지 않음
  - r2 | DP=0 | on_attack | AP ≥ 1; DP > 0 | ∅ | self | set_stats | dp=0 | this_attack | high | 탈피공격
  - r3 | 필드 소환시 명예의부름 상태 4턴 보유 | on_summon | ∅ | ∅ | self | apply_status | status=명예의부름 | n_turns:4 | high | ∅
  - r4 | 아군 핸드 유닛 카드 1의 이름을 영구히 "가이아"로 변경합니다 | on_status_start | status=명예의부름;상태 보유 유닛=혼고에의정령 | ∅ | ally_hand_unit_one | transform_card | name=가이아 | permanent | high | 명예의부름 상태의 카드별 이름 변경
  - r5 | 핸드 특정 카드명을 지닌 유닛 전체 공체 수치 영구히 1씩 증가 | on_status_start | status=명예의부름;핸드 유닛 이름=가이아 | ∅ | ally_hand_all | modify_stats | ap=+1;hp=+1 | permanent | medium | 명예의부름 상태의 카드별 이름 조건을 만족하는 핸드 유닛 전체

### X08108 | 그랜드가디언 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 기술봉쇄 : AP1 이상으로 공격시 상대의 특수기술이 일반기술로 바뀐다. / ▶ 필드 소환시 명예의부름 상태 4턴 보유. / ★ 명예의부름 상태 : 아군 핸드 유닛1을 특정 카드명으로 영구 변경 후, 핸드 특정 카드명을 지닌 유닛 전체 공체 수치 영구히 1씩 증가. / ▶ 그랜드가디언 카드는 아군 핸드 유닛 카드 1의 이름을 영구히 "파소에"로 변경합니다(상태를 가진 카드의 이름이 그랜드가디언이 아니라면 효과가 발동되지 않습니다.).
- 특수기술: 기술봉쇄
- 현재 줄(검토 대상):
  - r1 | AP1 이상으로 공격시 상대의 특수기술이 일반기술로 바뀐다 | on_attack | AP ≥ 1 | ∅ | opponent | replace_skill | skill=일반기술 | n_turns:1 | high | 기술봉쇄
  - r2 | 필드 소환시 명예의부름 상태 4턴 보유 | on_summon | ∅ | ∅ | self | apply_status | status=명예의부름 | n_turns:4 | high | ∅
  - r3 | 아군 핸드 유닛 카드 1의 이름을 영구히 "파소에"로 변경합니다 | on_status_start | status=명예의부름;상태 보유 유닛=그랜드가디언 | ∅ | ally_hand_unit_one | transform_card | name=파소에 | permanent | high | 명예의부름 상태의 카드별 이름 변경
  - r4 | 핸드 특정 카드명을 지닌 유닛 전체 공체 수치 영구히 1씩 증가 | on_status_start | status=명예의부름;핸드 유닛 이름=파소에 | ∅ | ally_hand_all | modify_stats | ap=+1;hp=+1 | permanent | medium | 명예의부름 상태의 카드별 이름 조건을 만족하는 핸드 유닛 전체

### X08109 | 아키하 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 환상제어 : AP 1이상으로 공격시, 적유닛이 상태보유 유닛이면 AP/DP=0, HP=1. / ▶ 필드 소환시 명예의부름 상태 4턴 보유. / ★ 명예의부름 상태 : 아군 핸드 유닛1을 특정 카드명으로 영구 변경 후, 핸드 특정 카드명을 지닌 유닛 전체 공체 수치 영구히 1씩 증가. / ▶ 아키하 카드는 아군 핸드 유닛 카드 1의 이름을 영구히 "사라센"으로 변경합니다.(상태를 가진 카드의 이름이 아키하가 아니라면 효과가 발동되지 않습니다.)
- 특수기술: 환상제어
- 현재 줄(검토 대상):
  - r1 | AP 1이상으로 공격시, 적유닛이 상태보유 유닛이면 AP/DP=0, HP=1 | on_attack | AP ≥ 1; 적 유닛이 상태 보유 | ∅ | opponent | set_stats | ap=0;dp=0;hp=1 | n_turns:1 | high | 환상제어
  - r2 | 필드 소환시 명예의부름 상태 4턴 보유 | on_summon | ∅ | ∅ | self | apply_status | status=명예의부름 | n_turns:4 | high | ∅
  - r3 | 아군 핸드 유닛 카드 1의 이름을 영구히 "사라센"으로 변경합니다 | on_status_start | status=명예의부름;상태 보유 유닛=아키하 | ∅ | ally_hand_unit_one | transform_card | name=사라센 | permanent | high | 명예의부름 상태의 카드별 이름 변경
  - r4 | 핸드 특정 카드명을 지닌 유닛 전체 공체 수치 영구히 1씩 증가 | on_status_start | status=명예의부름;핸드 유닛 이름=사라센 | ∅ | ally_hand_all | modify_stats | ap=+1;hp=+1 | permanent | medium | 명예의부름 상태의 카드별 이름 조건을 만족하는 핸드 유닛 전체

### X08110 | 알프레드 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 순화능력 : AP1 이상으로 공격시 상대 AP가 5 이상이면 공격 후 상대 AP/DP=0. / ▶ 필드 소환시 명예의부름 상태 4턴 보유. / ★ 명예의부름 상태 : 아군 핸드 유닛1을 특정 카드명으로 영구 변경 후, 핸드 특정 카드명을 지닌 유닛 전체 공체 수치 영구히 1씩 증가. / ▶ 알프레드 카드는 아군 핸드 유닛 카드 1의 이름을 영구히 "포"로 변경합니다.(상태를 가진 카드의 이름이 알프레드가 아니라면 효과가 발동되지 않습니다.)
- 특수기술: 순화능력
- 현재 줄(검토 대상):
  - r1 | AP1 이상으로 공격시 상대 AP가 5 이상이면 공격 후 상대 AP/DP=0 | on_attack | AP ≥ 1; 공격 후 상대 AP ≥ 5 | ∅ | opponent | set_stats | ap=0;dp=0 | n_turns:1 | high | 순화능력
  - r2 | 필드 소환시 명예의부름 상태 4턴 보유 | on_summon | ∅ | ∅ | self | apply_status | status=명예의부름 | n_turns:4 | high | ∅
  - r3 | 아군 핸드 유닛 카드 1의 이름을 영구히 "포"로 변경합니다 | on_status_start | status=명예의부름;상태 보유 유닛=알프레드 | ∅ | ally_hand_unit_one | transform_card | name=포 | permanent | high | 명예의부름 상태의 카드별 이름 변경
  - r4 | 핸드 특정 카드명을 지닌 유닛 전체 공체 수치 영구히 1씩 증가 | on_status_start | status=명예의부름;핸드 유닛 이름=포 | ∅ | ally_hand_all | modify_stats | ap=+1;hp=+1 | permanent | medium | 명예의부름 상태의 카드별 이름 조건을 만족하는 핸드 유닛 전체

### X08111 | 카오스나이트 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: ★ 에피소드 오라 : 아군 필드 특정 에피소드 유닛 수만큼, 자신을 제외한 해당 에피소드 아군 필드 유닛 전체 공체 증가. / ▶ 유닛 1 : AP+1.유닛 2 : AP+1, HP+1.유닛 3 : AP+2, HP+1.유닛 4 : AP+2, HP+2. / ▶ 카오스나이트의 에피소드 오라는 에피소드 1, 2의 유닛을 대상으로 합니다.
- 특수기술: 일반공격
- 현재 줄(검토 대상):
  - r1 | 유닛 1 : AP+1 | passive | 아군 필드 에피소드 1·2 유닛 수=1; 자신 제외 | ∅ | all_allies | modify_stats | ap=+1 | while_on_field | medium | 에피소드 오라; 유닛 수에 따른 단계별 공체 증가
  - r2 | 유닛 2 : AP+1, HP+1 | passive | 아군 필드 에피소드 1·2 유닛 수=2; 자신 제외 | ∅ | all_allies | modify_stats | ap=+1;hp=+1 | while_on_field | medium | 에피소드 오라; 유닛 수에 따른 단계별 공체 증가
  - r3 | 유닛 3 : AP+2, HP+1 | passive | 아군 필드 에피소드 1·2 유닛 수=3; 자신 제외 | ∅ | all_allies | modify_stats | ap=+2;hp=+1 | while_on_field | medium | 에피소드 오라; 유닛 수에 따른 단계별 공체 증가
  - r4 | 유닛 4 : AP+2, HP+2 | passive | 아군 필드 에피소드 1·2 유닛 수=4; 자신 제외 | ∅ | all_allies | modify_stats | ap=+2;hp=+2 | while_on_field | medium | 에피소드 오라; 유닛 수에 따른 단계별 공체 증가

### X08112 | 화염의악마 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 화염공격 : AP1 이상으로 공격시 상대는 DP-1, HP-1(DP에 막힐 시 무효) / ★ 에피소드 오라 : 아군 필드 특정 에피소드 유닛 수만큼, 자신을 제외한 해당 에피소드 아군 필드 유닛 전체 공체 증가. / ▶ 유닛 1 : AP+1.유닛 2 : AP+1, HP+1.유닛 3 : AP+2, HP+1.유닛 4 : AP+2, HP+2. / ▶ 화염의악마의 에피소드 오라는 에피소드 1, 2의 유닛을 대상으로 합니다.
- 특수기술: 화염공격
- 현재 줄(검토 대상):
  - r1 | AP1 이상으로 공격시 상대는 DP-1, HP-1(DP에 막힐 시 무효) | on_attack | AP ≥ 1; 공격이 상대 DP에 막히지 않음 | ∅ | opponent | modify_stats | dp=-1;hp=-1 | n_turns:1 | high | 화염공격
  - r2 | 유닛 1 : AP+1 | passive | 아군 필드 에피소드 1·2 유닛 수=1; 자신 제외 | ∅ | all_allies | modify_stats | ap=+1 | while_on_field | medium | 에피소드 오라; 유닛 수에 따른 단계별 공체 증가
  - r3 | 유닛 2 : AP+1, HP+1 | passive | 아군 필드 에피소드 1·2 유닛 수=2; 자신 제외 | ∅ | all_allies | modify_stats | ap=+1;hp=+1 | while_on_field | medium | 에피소드 오라; 유닛 수에 따른 단계별 공체 증가
  - r4 | 유닛 3 : AP+2, HP+1 | passive | 아군 필드 에피소드 1·2 유닛 수=3; 자신 제외 | ∅ | all_allies | modify_stats | ap=+2;hp=+1 | while_on_field | medium | 에피소드 오라; 유닛 수에 따른 단계별 공체 증가
  - r5 | 유닛 4 : AP+2, HP+2 | passive | 아군 필드 에피소드 1·2 유닛 수=4; 자신 제외 | ∅ | all_allies | modify_stats | ap=+2;hp=+2 | while_on_field | medium | 에피소드 오라; 유닛 수에 따른 단계별 공체 증가

### X08113 | 자이언트옥토 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: ★ 에피소드 오라 : 아군 필드 특정 에피소드 유닛 수만큼, 자신을 제외한 해당 에피소드 아군 필드 유닛 전체 공체 증가. / ▶ 유닛 1 : AP+1.유닛 2 : AP+1, HP+1.유닛 3 : AP+2, HP+1.유닛 4 : AP+2, HP+2. / ▶ 자이언트옥토의 에피소드 오라는 에피소드 1, 2의 유닛을 대상으로 합니다.
- 특수기술: 일반공격
- 현재 줄(검토 대상):
  - r1 | 유닛 1 : AP+1 | passive | 아군 필드 에피소드 1·2 유닛 수=1; 자신 제외 | ∅ | all_allies | modify_stats | ap=+1 | while_on_field | medium | 에피소드 오라; 유닛 수에 따른 단계별 공체 증가
  - r2 | 유닛 2 : AP+1, HP+1 | passive | 아군 필드 에피소드 1·2 유닛 수=2; 자신 제외 | ∅ | all_allies | modify_stats | ap=+1;hp=+1 | while_on_field | medium | 에피소드 오라; 유닛 수에 따른 단계별 공체 증가
  - r3 | 유닛 3 : AP+2, HP+1 | passive | 아군 필드 에피소드 1·2 유닛 수=3; 자신 제외 | ∅ | all_allies | modify_stats | ap=+2;hp=+1 | while_on_field | medium | 에피소드 오라; 유닛 수에 따른 단계별 공체 증가
  - r4 | 유닛 4 : AP+2, HP+2 | passive | 아군 필드 에피소드 1·2 유닛 수=4; 자신 제외 | ∅ | all_allies | modify_stats | ap=+2;hp=+2 | while_on_field | medium | 에피소드 오라; 유닛 수에 따른 단계별 공체 증가

### X08114 | 장난스런요정 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 솔생성 : AP1 이상으로 공격시 자신의 속성 소울 1개를 다음턴에 추가한다. / ★ 에피소드 오라 : 아군 필드 특정 에피소드 유닛 수만큼, 자신을 제외한 해당 에피소드 아군 필드 유닛 전체 공체 증가. / ▶ 유닛 1 : AP+1.유닛 2 : AP+1, HP+1.유닛 3 : AP+2, HP+1.유닛 4 : AP+2, HP+2. / ▶ 장난스런요정의 에피소드 오라는 에피소드 1, 2의 유닛을 대상으로 합니다.
- 특수기술: 솔생성
- 현재 줄(검토 대상):
  - r1 | AP1 이상으로 공격시 자신의 속성 소울 1개를 다음턴에 추가한다 | on_attack | AP ≥ 1 | ∅ | own_player | generate_soul | 속성소울=+1;when=next_turn | instant | high | 솔생성; 자신의 속성 소울 1개를 다음 턴에 추가
  - r2 | 유닛 1 : AP+1 | passive | 아군 필드 에피소드 1·2 유닛 수=1; 자신 제외 | ∅ | all_allies | modify_stats | ap=+1 | while_on_field | medium | 에피소드 오라; 유닛 수에 따른 단계별 공체 증가
  - r3 | 유닛 2 : AP+1, HP+1 | passive | 아군 필드 에피소드 1·2 유닛 수=2; 자신 제외 | ∅ | all_allies | modify_stats | ap=+1;hp=+1 | while_on_field | medium | 에피소드 오라; 유닛 수에 따른 단계별 공체 증가
  - r4 | 유닛 3 : AP+2, HP+1 | passive | 아군 필드 에피소드 1·2 유닛 수=3; 자신 제외 | ∅ | all_allies | modify_stats | ap=+2;hp=+1 | while_on_field | medium | 에피소드 오라; 유닛 수에 따른 단계별 공체 증가
  - r5 | 유닛 4 : AP+2, HP+2 | passive | 아군 필드 에피소드 1·2 유닛 수=4; 자신 제외 | ∅ | all_allies | modify_stats | ap=+2;hp=+2 | while_on_field | medium | 에피소드 오라; 유닛 수에 따른 단계별 공체 증가

### X08115 | 리빙골드코인 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: ★ 에피소드 오라 : 아군 필드 특정 에피소드 유닛 수만큼, 자신을 제외한 해당 에피소드 아군 필드 유닛 전체 공체 증가. / ▶ 유닛 1 : AP+1.유닛 2 : AP+1, HP+1.유닛 3 : AP+2, HP+1.유닛 4 : AP+2, HP+2. / ▶ 리빙골드코인의 에피소드 오라는 에피소드 1, 2의 유닛을 대상으로 합니다.
- 특수기술: 일반공격
- 현재 줄(검토 대상):
  - r1 | 유닛 1 : AP+1 | passive | 아군 필드 에피소드 1·2 유닛 수=1; 자신 제외 | ∅ | all_allies | modify_stats | ap=+1 | while_on_field | medium | 에피소드 오라; 유닛 수에 따른 단계별 공체 증가
  - r2 | 유닛 2 : AP+1, HP+1 | passive | 아군 필드 에피소드 1·2 유닛 수=2; 자신 제외 | ∅ | all_allies | modify_stats | ap=+1;hp=+1 | while_on_field | medium | 에피소드 오라; 유닛 수에 따른 단계별 공체 증가
  - r3 | 유닛 3 : AP+2, HP+1 | passive | 아군 필드 에피소드 1·2 유닛 수=3; 자신 제외 | ∅ | all_allies | modify_stats | ap=+2;hp=+1 | while_on_field | medium | 에피소드 오라; 유닛 수에 따른 단계별 공체 증가
  - r4 | 유닛 4 : AP+2, HP+2 | passive | 아군 필드 에피소드 1·2 유닛 수=4; 자신 제외 | ∅ | all_allies | modify_stats | ap=+2;hp=+2 | while_on_field | medium | 에피소드 오라; 유닛 수에 따른 단계별 공체 증가

### X08116 | 데저트와이번 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 기술봉쇄 : AP1 이상으로 공격시 상대의 특수기술이 일반기술로 바뀐다. / ★ 에피소드 오라 : 아군 필드 특정 에피소드 유닛 수만큼, 자신을 제외한 해당 에피소드 아군 필드 유닛 전체 공체 증가. / ▶ 유닛 1 : AP+1.유닛 2 : AP+1, HP+1.유닛 3 : AP+2, HP+1.유닛 4 : AP+2, HP+2. / ▶ 데저트와이번의 에피소드 오라는 에피소드 1, 2의 유닛을 대상으로 합니다.
- 특수기술: 기술봉쇄
- 현재 줄(검토 대상):
  - r1 | AP1 이상으로 공격시 상대의 특수기술이 일반기술로 바뀐다 | on_attack | AP ≥ 1 | ∅ | opponent | replace_skill | skill=일반기술 | n_turns:1 | high | 기술봉쇄
  - r2 | 유닛 1 : AP+1 | passive | 아군 필드 에피소드 1·2 유닛 수=1; 자신 제외 | ∅ | all_allies | modify_stats | ap=+1 | while_on_field | medium | 에피소드 오라; 유닛 수에 따른 단계별 공체 증가
  - r3 | 유닛 2 : AP+1, HP+1 | passive | 아군 필드 에피소드 1·2 유닛 수=2; 자신 제외 | ∅ | all_allies | modify_stats | ap=+1;hp=+1 | while_on_field | medium | 에피소드 오라; 유닛 수에 따른 단계별 공체 증가
  - r4 | 유닛 3 : AP+2, HP+1 | passive | 아군 필드 에피소드 1·2 유닛 수=3; 자신 제외 | ∅ | all_allies | modify_stats | ap=+2;hp=+1 | while_on_field | medium | 에피소드 오라; 유닛 수에 따른 단계별 공체 증가
  - r5 | 유닛 4 : AP+2, HP+2 | passive | 아군 필드 에피소드 1·2 유닛 수=4; 자신 제외 | ∅ | all_allies | modify_stats | ap=+2;hp=+2 | while_on_field | medium | 에피소드 오라; 유닛 수에 따른 단계별 공체 증가

### X08117 | 빛의기사 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: ★ 에피소드 오라 : 아군 필드 특정 에피소드 유닛 수만큼, 자신을 제외한 해당 에피소드 아군 필드 유닛 전체 공체 증가. / ▶ 유닛 1 : AP+1.유닛 2 : AP+1, HP+1.유닛 3 : AP+2, HP+1.유닛 4 : AP+2, HP+2. / ▶ 빛의기사의 에피소드 오라는 에피소드 1, 2의 유닛을 대상으로 합니다.
- 특수기술: 일반공격
- 현재 줄(검토 대상):
  - r1 | 유닛 1 : AP+1 | passive | 아군 필드 에피소드 1·2 유닛 수=1; 자신 제외 | ∅ | all_allies | modify_stats | ap=+1 | while_on_field | medium | 에피소드 오라; 유닛 수에 따른 단계별 공체 증가
  - r2 | 유닛 2 : AP+1, HP+1 | passive | 아군 필드 에피소드 1·2 유닛 수=2; 자신 제외 | ∅ | all_allies | modify_stats | ap=+1;hp=+1 | while_on_field | medium | 에피소드 오라; 유닛 수에 따른 단계별 공체 증가
  - r3 | 유닛 3 : AP+2, HP+1 | passive | 아군 필드 에피소드 1·2 유닛 수=3; 자신 제외 | ∅ | all_allies | modify_stats | ap=+2;hp=+1 | while_on_field | medium | 에피소드 오라; 유닛 수에 따른 단계별 공체 증가
  - r4 | 유닛 4 : AP+2, HP+2 | passive | 아군 필드 에피소드 1·2 유닛 수=4; 자신 제외 | ∅ | all_allies | modify_stats | ap=+2;hp=+2 | while_on_field | medium | 에피소드 오라; 유닛 수에 따른 단계별 공체 증가

### X08118 | 장래의유망주 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: ▶ 장래의유망주 유닛은 소환시 삼고초려 상태를 무한턴 부여하여 소환됩니다. / ★ 삼고초려 상태 : 자신의 백필드 지형이 생성하는 유소울 중 가장 많은 속성의 스페셜 카드로 변경(둘 이상의 속성이 같은 수면 변경 없음). / 암흑 - 사마의중달. / 불 - 하후돈원양. / 물 - 주유공근. / 숲 - 관우운장. / 금속 - 조운자룡. / 대지 - 마초맹기. / 빛 - 손책백부.
- 특수기술: 암흑/금속
- 현재 줄(검토 대상):
  - r1 | 소환시 삼고초려 상태를 무한턴 부여하여 소환됩니다 | on_summon | ∅ | ∅ | self | apply_status | status=삼고초려 | persistent | high | 무한턴 상태; 기간정리1210:R0
  - r2 | 자신의 백필드 지형이 생성하는 유소울 중 가장 많은 속성의 스페셜 카드로 변경 | on_status_start | status=삼고초려 | ∅ | self | transform_card | mapping=암흑:사마의중달;불:하후돈원양;물:주유공근;숲:관우운장;금속:조운자룡;대지:마초맹기;빛:손책백부;tie=변경없음 | n_turns:1 | medium | 삼고초려 상태의 속성별 변환; 최다 생성 유소울 속성을 기준으로 함

### X08120 | 주유공근 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 포인트블랭크 / AP2 이상 공격시, 공격 이후 자신의 AP만큼 상대의 DP를 감소시키고 반격받지 않는다. / (DP가 0이하까지 감소될 수 있고, 공격시 상대 DP에 막히면 반격받게 됩니다.)
- 특수기술: 포인트블랭크
- 현재 줄(검토 대상):
  - r1 | 공격 이후 자신의 AP만큼 상대의 DP를 감소시키고 | on_attack | AP ≥ 2 | ∅ | opponent | modify_stats | dp=-(자신 AP) | n_turns:1 | medium | 포인트블랭크; DP는 0 이하까지 감소 가능
  - r2 | 반격받지 않는다 | on_attack | AP ≥ 2; 공격이 상대 DP에 막히지 않음 | ∅ | opponent | no_counterattack | ∅ | this_attack | high | 상대 DP에 막히면 반격을 받음

### X08121 | 오드리 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 흡혈공격 : AP1 이상으로 공격시 상대에게 준 HP 데미지의 50%를(올림) 자신의 HP에 더한다. / ▶ 소환시 블리츠 상태 1턴 부여 후 바로 해제되며 효과가 발동합니다. / ★ 블리츠 상태 : 소환시 핸드의 자신 레벨 이하 동일 속성 유닛 1을 필드 빈공간(맨 뒤)에 행동가능으로 소환.
- 특수기술: 흡혈공격
- 현재 줄(검토 대상):
  - r1 | 흡혈공격 | on_attack | AP ≥ 1 | ∅ | self | modify_stats | hp=+(준 HP 데미지×50%, 올림) | this_attack | high | 자신의 HP 회복
  - r2 | 소환시 블리츠 상태 1턴 부여 | on_summon | ∅ | ∅ | self | apply_status | status=블리츠 | n_turns:1 | high | 소환 후 즉시 해제되는 블리츠 상태
  - r3 | 소환시 핸드의 자신 레벨 이하 동일 속성 유닛 1을 필드 빈공간(맨 뒤)에 행동가능으로 소환 | on_status_start | status=블리츠;핸드 유닛 속성=자신 속성;유닛 레벨 ≤ 자신 레벨 | ∅ | last_ally_field_unit | create_card | source=아군 핸드의 조건 만족 유닛 1;destination=아군 필드 맨 뒤;action=available | instant | medium | 블리츠 상태 발동 효과. 조건을 만족하는 핸드 유닛을 맨 뒤에 행동가능으로 소환
  - r4 | 바로 해제되며 | on_status_end | status=블리츠 | ∅ | self | remove_status | status=블리츠 | instant | high | 소환 효과 발동 후 블리츠 상태 즉시 해제

### X08122 | 루비아이 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 공포공격 : 자신보다 낮거나 같은 레벨을 공격시 자신의 AP+1 / ▶ 소환시 블리츠 상태 1턴 부여 후 바로 해제되며 효과가 발동합니다. / ★ 블리츠 상태 : 소환시 핸드의 자신 레벨 이하 동일 속성 유닛 1을 필드 빈공간(맨 뒤)에 행동가능으로 소환.
- 특수기술: 공포공격
- 현재 줄(검토 대상):
  - r1 | 공포공격 | on_attack | 상대 레벨 ≤ 자신 레벨 | ∅ | opponent | add_bonus_damage | 1 | this_attack | high | ∅
  - r2 | 소환시 블리츠 상태 1턴 부여 | on_summon | ∅ | ∅ | self | apply_status | status=블리츠 | n_turns:1 | high | 소환 후 즉시 해제되는 블리츠 상태
  - r3 | 소환시 핸드의 자신 레벨 이하 동일 속성 유닛 1을 필드 빈공간(맨 뒤)에 행동가능으로 소환 | on_status_start | status=블리츠;핸드 유닛 속성=자신 속성;유닛 레벨 ≤ 자신 레벨 | ∅ | last_ally_field_unit | create_card | source=아군 핸드의 조건 만족 유닛 1;destination=아군 필드 맨 뒤;action=available | instant | medium | 블리츠 상태 발동 효과. 조건을 만족하는 핸드 유닛을 맨 뒤에 행동가능으로 소환
  - r4 | 바로 해제되며 | on_status_end | status=블리츠 | ∅ | self | remove_status | status=블리츠 | instant | high | 소환 효과 발동 후 블리츠 상태 즉시 해제

### X08123 | 세린 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 기술봉쇄 : AP1 이상으로 공격시 상대의 특수기술이 일반기술로 바뀐다. / ▶ 소환시 블리츠 상태 1턴 부여 후 바로 해제되며 효과가 발동합니다. / ★ 블리츠 상태 : 소환시 핸드의 자신 레벨 이하 동일 속성 유닛 1을 필드 빈공간(맨 뒤)에 행동가능으로 소환.
- 특수기술: 기술봉쇄
- 현재 줄(검토 대상):
  - r1 | 기술봉쇄 | on_attack | AP ≥ 1 | ∅ | opponent | replace_skill | skill=일반기술 | n_turns:1 | high | ∅
  - r2 | 소환시 블리츠 상태 1턴 부여 | on_summon | ∅ | ∅ | self | apply_status | status=블리츠 | n_turns:1 | high | 소환 후 즉시 해제되는 블리츠 상태
  - r3 | 소환시 핸드의 자신 레벨 이하 동일 속성 유닛 1을 필드 빈공간(맨 뒤)에 행동가능으로 소환 | on_status_start | status=블리츠;핸드 유닛 속성=자신 속성;유닛 레벨 ≤ 자신 레벨 | ∅ | last_ally_field_unit | create_card | source=아군 핸드의 조건 만족 유닛 1;destination=아군 필드 맨 뒤;action=available | instant | medium | 블리츠 상태 발동 효과. 조건을 만족하는 핸드 유닛을 맨 뒤에 행동가능으로 소환
  - r4 | 바로 해제되며 | on_status_end | status=블리츠 | ∅ | self | remove_status | status=블리츠 | instant | high | 소환 효과 발동 후 블리츠 상태 즉시 해제

### X08124 | 엘윈 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 재생능력 : 공격시 자신의 HP+1. / ▶ 소환시 블리츠 상태 1턴 부여 후 바로 해제되며 효과가 발동합니다. / ★ 블리츠 상태 : 소환시 핸드의 자신 레벨 이하 동일 속성 유닛 1을 필드 빈공간(맨 뒤)에 행동가능으로 소환.
- 특수기술: 재생능력
- 현재 줄(검토 대상):
  - r1 | 재생능력 | on_attack | ∅ | ∅ | self | modify_stats | hp=+1 | this_attack | high | ∅
  - r2 | 소환시 블리츠 상태 1턴 부여 | on_summon | ∅ | ∅ | self | apply_status | status=블리츠 | n_turns:1 | high | 소환 후 즉시 해제되는 블리츠 상태
  - r3 | 소환시 핸드의 자신 레벨 이하 동일 속성 유닛 1을 필드 빈공간(맨 뒤)에 행동가능으로 소환 | on_status_start | status=블리츠;핸드 유닛 속성=자신 속성;유닛 레벨 ≤ 자신 레벨 | ∅ | last_ally_field_unit | create_card | source=아군 핸드의 조건 만족 유닛 1;destination=아군 필드 맨 뒤;action=available | instant | medium | 블리츠 상태 발동 효과. 조건을 만족하는 핸드 유닛을 맨 뒤에 행동가능으로 소환
  - r4 | 바로 해제되며 | on_status_end | status=블리츠 | ∅ | self | remove_status | status=블리츠 | instant | high | 소환 효과 발동 후 블리츠 상태 즉시 해제

### X08125 | 케룸 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 용맹공격 : 자신보다 높거나 같은 레벨을 공격시 자신의 AP+1. / ▶ 소환시 블리츠 상태 1턴 부여 후 바로 해제되며 효과가 발동합니다. / ★ 블리츠 상태 : 소환시 핸드의 자신 레벨 이하 동일 속성 유닛 1을 필드 빈공간(맨 뒤)에 행동가능으로 소환.
- 특수기술: 용맹공격
- 현재 줄(검토 대상):
  - r1 | 용맹공격 | on_attack | 상대 레벨 ≥ 자신 레벨 | ∅ | opponent | add_bonus_damage | 1 | this_attack | high | 용맹공격은 AP 변경이 아닌 추가 데미지
  - r2 | 소환시 블리츠 상태 1턴 부여 | on_summon | ∅ | ∅ | self | apply_status | status=블리츠 | n_turns:1 | high | 소환 후 즉시 해제되는 블리츠 상태
  - r3 | 소환시 핸드의 자신 레벨 이하 동일 속성 유닛 1을 필드 빈공간(맨 뒤)에 행동가능으로 소환 | on_status_start | status=블리츠;핸드 유닛 속성=자신 속성;유닛 레벨 ≤ 자신 레벨 | ∅ | last_ally_field_unit | create_card | source=아군 핸드의 조건 만족 유닛 1;destination=아군 필드 맨 뒤;action=available | instant | medium | 블리츠 상태 발동 효과. 조건을 만족하는 핸드 유닛을 맨 뒤에 행동가능으로 소환
  - r4 | 바로 해제되며 | on_status_end | status=블리츠 | ∅ | self | remove_status | status=블리츠 | instant | high | 소환 효과 발동 후 블리츠 상태 즉시 해제

### X08126 | 타르칸 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 연합공격 : AP 1이상으로 공격시, 아군 필드내 자신과 동일한 능력의 유닛수만큼 AP에추가데미지. / ▶ 소환시 블리츠 상태 1턴 부여 후 바로 해제되며 효과가 발동합니다. / ★ 블리츠 상태 : 소환시 핸드의 자신 레벨 이하 동일 속성 유닛 1을 필드 빈공간(맨 뒤)에 행동가능으로 소환.
- 특수기술: 연합공격
- 현재 줄(검토 대상):
  - r1 | 연합공격 | on_attack | AP ≥ 1 | ∅ | opponent | add_bonus_damage | 자신과 동일 능력의 아군 필드 유닛 수 | this_attack | medium | 추가 데미지 수치는 동일 능력 유닛 수 기준
  - r2 | 소환시 블리츠 상태 1턴 부여 | on_summon | ∅ | ∅ | self | apply_status | status=블리츠 | n_turns:1 | high | 소환 후 즉시 해제되는 블리츠 상태
  - r3 | 소환시 핸드의 자신 레벨 이하 동일 속성 유닛 1을 필드 빈공간(맨 뒤)에 행동가능으로 소환 | on_status_start | status=블리츠;핸드 유닛 속성=자신 속성;유닛 레벨 ≤ 자신 레벨 | ∅ | last_ally_field_unit | create_card | source=아군 핸드의 조건 만족 유닛 1;destination=아군 필드 맨 뒤;action=available | instant | medium | 블리츠 상태 발동 효과. 조건을 만족하는 핸드 유닛을 맨 뒤에 행동가능으로 소환
  - r4 | 바로 해제되며 | on_status_end | status=블리츠 | ∅ | self | remove_status | status=블리츠 | instant | high | 소환 효과 발동 후 블리츠 상태 즉시 해제

### X08127 | 아렌 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 환상봉인 : AP 1이상으로 공격시, 적 유닛이 상태보유 유닛이면 AP/DP=0. / ▶ 소환시 블리츠 상태 1턴 부여 후 바로 해제되며 효과가 발동합니다. / ★ 블리츠 상태 : 소환시 핸드의 자신 레벨 이하 동일 속성 유닛 1을 필드 빈공간(맨 뒤)에 행동가능으로 소환.
- 특수기술: 환상봉인
- 현재 줄(검토 대상):
  - r1 | 환상봉인 | on_attack | AP ≥ 1; 적 유닛이 상태 보유 | ∅ | opponent | set_stats | ap=0;dp=0 | n_turns:1 | high | 적 유닛이 상태 보유 시
  - r2 | 소환시 블리츠 상태 1턴 부여 | on_summon | ∅ | ∅ | self | apply_status | status=블리츠 | n_turns:1 | high | 소환 후 즉시 해제되는 블리츠 상태
  - r3 | 소환시 핸드의 자신 레벨 이하 동일 속성 유닛 1을 필드 빈공간(맨 뒤)에 행동가능으로 소환 | on_status_start | status=블리츠;핸드 유닛 속성=자신 속성;유닛 레벨 ≤ 자신 레벨 | ∅ | last_ally_field_unit | create_card | source=아군 핸드의 조건 만족 유닛 1;destination=아군 필드 맨 뒤;action=available | instant | medium | 블리츠 상태 발동 효과. 조건을 만족하는 핸드 유닛을 맨 뒤에 행동가능으로 소환
  - r4 | 바로 해제되며 | on_status_end | status=블리츠 | ∅ | self | remove_status | status=블리츠 | instant | high | 소환 효과 발동 후 블리츠 상태 즉시 해제

### X08128 | 아르코발레노 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 체인징어택 : AP1 이상 공격시 적 유닛의 공방체 합이 자신의 공방체 합보다 높으면 자신의 공방체를 적의 공방체와 동일하게 변경 후 공격 / ▶ 소환시 체인징컬러 상태를 무한턴 부여하여 소환됩니다. / ★ 체인징컬러 상태 : 소환시와 매턴 소울 코스트시 아군 백필드 지형이 가장 많이 생성하는 유소울 속성으로 해당 유닛의 속성을 영구히 변경.
- 특수기술: 체인징어택
- 현재 줄(검토 대상):
  - r1 | AP1 이상 공격시 적 유닛의 공방체 합이 자신의 공방체 합보다 높으면 자신의 공방체를 적의 공방체와 동일하게 변경 후 공격 | on_attack | AP ≥ 1; 적 유닛의 AP+DP+HP > 자신의 AP+DP+HP | ∅ | self | set_stats | ap=적 AP;dp=적 DP;hp=적 HP | this_attack | medium | 체인징어택; 공격 전 자신의 공방체를 상대와 동일하게 설정
  - r2 | 체인징컬러 상태를 무한턴 부여하여 소환됩니다 | on_summon | ∅ | ∅ | self | apply_status | status=체인징컬러 | persistent | high | ∅
  - r3 | 소환시 | on_summon | status=체인징컬러 | ∅ | self | change_attribute | attribute=아군 백필드 지형 최다 생성 유소울 속성 | permanent | medium | 체인징컬러 상태; 동률 시 처리 미기재
  - r4 | 매턴 소울 코스트시 | on_soul_cost | status=체인징컬러 | ∅ | self | change_attribute | attribute=아군 백필드 지형 최다 생성 유소울 속성 | permanent | medium | 체인징컬러 상태; 동률 시 처리 미기재

### X08129 | 타무흐라트 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 드래곤피어 : 적 1파괴시, 필드 맨 뒤에 드래곤컨슘 상태를 무한턴 부여한 속성별 특정 유닛 1을 행동가능으로 소환. / ★ 드래곤컨슘 : 소울코스트시 킬 수만큼 AP, HP, 레벨(유소울) 영구 증가후 킬 수는 0. / ★ 크립트좀비 : 2+C3 / ▼0 / 3-C2.
- 특수기술: 드래곤피어/컨슘
- 현재 줄(검토 대상):
  - r1 | 적 1파괴시, 필드 맨 뒤에 드래곤컨슘 상태를 무한턴 부여한 속성별 특정 유닛 1을 행동가능으로 소환 | on_kill | 적 유닛 1 파괴 | ∅ | last_ally_field_unit | create_card | card=크립트좀비;status=드래곤컨슘;status_duration=persistent;destination=필드 맨 뒤;action=available | instant | medium | 드래곤피어; 맨 뒤에 행동가능으로 소환
  - r2 | 소울코스트시 킬 수만큼 AP, HP | on_soul_cost | status=드래곤컨슘 | ∅ | self | modify_stats | ap=+킬 수;hp=+킬 수 | permanent | medium | 드래곤컨슘 상태; 킬 수만큼 AP/HP 영구 증가
  - r3 | 레벨(유소울) 영구 증가 | on_soul_cost | status=드래곤컨슘 | ∅ | self | modify_level | level=+킬 수;resource=유소울 | permanent | low | 레벨 증가와 유소울 표기의 세부 의미는 원문만으로 불명확
  - r4 | 킬 수는 0 | on_soul_cost | status=드래곤컨슘 | ∅ | self | reset_kill_count | kill_count=0 | instant | high | 드래곤컨슘 소울 코스트 후 누적 킬 수 초기화
  - r5 | 2+C3 | passive | ∅ | ∅ | self | set_stats | ap=2 | while_on_field | medium | 소환 대상 유닛의 AP 기본값; C 부가 표기는 별도 행
  - r6 | ▼0 | passive | ∅ | ∅ | self | set_stats | dp=▼0 | while_on_field | medium | 소환 대상 유닛의 DP 기본값
  - r7 | 3-C2 | passive | ∅ | ∅ | self | set_stats | hp=3 | while_on_field | medium | 소환 대상 유닛의 HP 기본값; C 부가 표기는 별도 행
  - r8 | 2+C3 / ▼0 / 3-C2 | passive | ∅ | ∅ | self | other | ap=+C3;hp=-C2 | while_on_field | low | 사용자 확정: C 부가 수치는 기본 AP/DP/HP와 별도 행으로 보존; 약어 의미 미확정

### X08130 | 크롬크루아흐 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 드래곤피어 : 적 1파괴시, 필드 맨 뒤에 드래곤컨슘 상태를 무한턴 부여한 속성별 특정 유닛 1을 행동가능으로 소환. / ★ 드래곤컨슘 : 소울코스트시 킬 수만큼 AP, HP, 레벨(유소울) 영구 증가후 킬 수는 0. / ★ 블러드아이 : 흡혈공격, 1+C5 / 1xC1 / 1.
- 특수기술: 드래곤피어/컨슘
- 현재 줄(검토 대상):
  - r1 | 적 1파괴시, 필드 맨 뒤에 드래곤컨슘 상태를 무한턴 부여한 속성별 특정 유닛 1을 행동가능으로 소환 | on_kill | 적 유닛 1 파괴 | ∅ | last_ally_field_unit | create_card | card=블러드아이;status=드래곤컨슘;status_duration=persistent;destination=필드 맨 뒤;action=available | instant | medium | 드래곤피어; 맨 뒤에 행동가능으로 소환
  - r2 | 소울코스트시 킬 수만큼 AP, HP | on_soul_cost | status=드래곤컨슘 | ∅ | self | modify_stats | ap=+킬 수;hp=+킬 수 | permanent | medium | 드래곤컨슘 상태; 킬 수만큼 AP/HP 영구 증가
  - r3 | 레벨(유소울) 영구 증가 | on_soul_cost | status=드래곤컨슘 | ∅ | self | modify_level | level=+킬 수;resource=유소울 | permanent | low | 레벨 증가와 유소울 표기의 세부 의미는 원문만으로 불명확
  - r4 | 킬 수는 0 | on_soul_cost | status=드래곤컨슘 | ∅ | self | reset_kill_count | kill_count=0 | instant | high | 드래곤컨슘 소울 코스트 후 누적 킬 수 초기화
  - r5 | 1+C5 | passive | ∅ | ∅ | self | set_stats | ap=1 | while_on_field | medium | 소환 대상 유닛의 AP 기본값; C 부가 표기는 별도 행
  - r6 | 1xC1 | passive | ∅ | ∅ | self | set_stats | dp=1xC1 | while_on_field | medium | 소환 대상 유닛의 DP 기본값
  - r7 | 1 | passive | ∅ | ∅ | self | set_stats | hp=1 | while_on_field | medium | 소환 대상 유닛의 HP 기본값; C 부가 표기는 별도 행
  - r8 | 1+C5 / 1xC1 / 1 | passive | ∅ | ∅ | self | other | ap=+C5;dp=xC1 | while_on_field | low | 사용자 확정: C 부가 수치는 기본 AP/DP/HP와 별도 행으로 보존; 약어 의미 미확정
  - r9 | 흡혈공격 | passive | ∅ | ∅ | self | grant_skill | skill=흡혈공격 | while_on_field | high | 블러드아이의 특수기술

### X08131 | 흐레스벨그 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 드래곤피어 : 적 1파괴시, 필드 맨 뒤에 드래곤컨슘 상태를 무한턴 부여한 속성별 특정 유닛 1을 행동가능으로 소환. / ★ 드래곤컨슘 : 소울코스트시 킬 수만큼 AP, HP, 레벨(유소울) 영구 증가후 킬 수는 0. / ★ 티니아의사병 : 2+C2 / 0 / 2+C1.
- 특수기술: 드래곤피어/컨슘
- 현재 줄(검토 대상):
  - r1 | 적 1파괴시, 필드 맨 뒤에 드래곤컨슘 상태를 무한턴 부여한 속성별 특정 유닛 1을 행동가능으로 소환 | on_kill | 적 유닛 1 파괴 | ∅ | last_ally_field_unit | create_card | card=티니아의사병;status=드래곤컨슘;status_duration=persistent;destination=필드 맨 뒤;action=available | instant | medium | 드래곤피어; 맨 뒤에 행동가능으로 소환
  - r2 | 소울코스트시 킬 수만큼 AP, HP | on_soul_cost | status=드래곤컨슘 | ∅ | self | modify_stats | ap=+킬 수;hp=+킬 수 | permanent | medium | 드래곤컨슘 상태; 킬 수만큼 AP/HP 영구 증가
  - r3 | 레벨(유소울) 영구 증가 | on_soul_cost | status=드래곤컨슘 | ∅ | self | modify_level | level=+킬 수;resource=유소울 | permanent | low | 레벨 증가와 유소울 표기의 세부 의미는 원문만으로 불명확
  - r4 | 킬 수는 0 | on_soul_cost | status=드래곤컨슘 | ∅ | self | reset_kill_count | kill_count=0 | instant | high | 드래곤컨슘 소울 코스트 후 누적 킬 수 초기화
  - r5 | 2+C2 | passive | ∅ | ∅ | self | set_stats | ap=2 | while_on_field | medium | 소환 대상 유닛의 AP 기본값; C 부가 표기는 별도 행
  - r6 | 0 | passive | ∅ | ∅ | self | set_stats | dp=0 | while_on_field | medium | 소환 대상 유닛의 DP 기본값
  - r7 | 2+C1 | passive | ∅ | ∅ | self | set_stats | hp=2+C1 | while_on_field | medium | 소환 대상 유닛의 HP 기본값; C 부가 표기는 별도 행
  - r8 | 2+C2 / 0 / 2+C1 | passive | ∅ | ∅ | self | other | ap=+C2;hp=+C1 | while_on_field | low | 사용자 확정: C 부가 수치는 기본 AP/DP/HP와 별도 행으로 보존; 약어 의미 미확정
