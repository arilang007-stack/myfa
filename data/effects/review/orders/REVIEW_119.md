# REVIEW_119 — 효과 38개 재검수 (X07394 ~ X07441, 종류: 유닛)

이 작업은 **이미 만들어진 효과 표를 원문과 다시 대조해 틀린 곳을 찾는 일**이다. 새로 분류하는 일이 아니다. 이전 맥락은 없다고 생각하고 아래 순서를 **번호대로** 따른다.

## 순서
1. **`data/effects/review/REVIEW_RULES.md`를 끝까지 읽는다.** 판정 기준·오류 유형·출력 형식이 거기 있다. (읽지 않고 시작하면 결과를 쓸 수 없다.)
2. **`data/effects/orders/LITE_RULES.md`를 끝까지 읽는다.** 허용 값(trigger/target/operation/duration)과 확정 규칙이 거기 있다.
3. 이 파일 아래의 ID 블록을 **위에서부터 하나씩** 읽는다. 블록마다 REVIEW_RULES 3장의 순서(원문 조각 나누기 → 조각마다 대응 줄 찾기 → 줄 점검 → 판정)를 **실제로 수행**한다. 코드·키워드 검색으로 자동 판정하지 않는다.
4. ID마다 판정 한 줄을 `data/effects/review/results/REVIEW_119_verdict.csv`에 쓴다 (OK / FIX / ASK).
5. FIX인 ID는 **그 ID의 줄 전체를 고친 버전**으로 `data/effects/review/results/REVIEW_119_fixrows.csv`에 쓴다 (12열 표준 형식, REVIEW_RULES 6장).
6. 제출 전에 REVIEW_RULES 8장의 자체 점검을 한다.
7. `data/effects/PROGRESS.md` 맨 아래에 한 줄 추가하고, 작업 브랜치 `chatgpt-workspace`에만 저장한다(`main`은 읽기 전용). 그다음 **멈추고** 보고한다. 다음 주문서는 사용자가 지시할 때만 시작한다.

- 결과 파일 1: `data/effects/review/results/REVIEW_119_verdict.csv`
- 결과 파일 2: `data/effects/review/results/REVIEW_119_fixrows.csv` (FIX가 하나도 없으면 헤더만 있는 파일)
- 보고 형식(한 줄): `REVIEW_119 완료. ID 38/38, OK a / FIX b / ASK c, 불확실: X0….`
- 이 파일에 있는 ID만 다룬다. 다른 ID·다른 파일의 내용을 가져와 섞지 않는다.

## 줄 표기법
현재 줄은 `r번호 | source_span | trigger | condition | cost | target | operation | value | duration | confidence | note` 순서다. `∅`는 빈칸이다. 원문의 `/`는 카드 위 줄바꿈 자리이므로 문장을 이어서 읽는다.

---

### X07394 | 데스티니엔젤 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 화염공격 / AP1 이상으로 공격시 상대는 DP-1, HP-1(DP에 막힐 시 무효) / 듀얼 유닛, 듀얼 아이템 카드는 핸드에서 소각장으로 버릴 경우 자신의 소환 소울에 구성된 유소울이 속성별로 각각 1씩 생성됩니다.
- 특수기술: 화염공격
- 현재 줄(검토 대상):
  - r1 | AP1 이상으로 공격시 상대는 DP-1, HP-1(DP에 막힐 시 무효) | on_attack | AP ≥ 1; DP에 막히지 않음 | ∅ | opponent | modify_stats | dp=-1;hp=-1 | n_turns:1 | medium | DP에 막히면 효과 무효
  - r2 | 자신의 소환 소울에 구성된 유소울이 속성별로 각각 1씩 생성됩니다. | on_discard | 듀얼 유닛 또는 듀얼 아이템 | ∅ | own_player | generate_soul | 각 속성 유소울 +1 | instant | medium | ∅

### X07395 | 크리스탈지니 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 듀얼 유닛, 듀얼 아이템 카드는 핸드에서 소각장으로 버릴 경우 자신의 소환 소울에 구성된 유소울이 속성별로 각각 1씩 생성됩니다. / 공방체 수치나 코인에 F기호 있는 경우 : 필드 카드수에 따라 해당 수치 결정. / 크리스탈지니는 3+2CF / 1+CF / 4+2CF 의 코인을 가지고 있으므로, 소환시 필드 카드수가 3이라면 3+2C3 / 1+C3 / 4+2C3 의 코인을 가진 유닛으로 소환됩니다.
- 특수기술: 일반공격
- 현재 줄(검토 대상):
  - r1 | 자신의 소환 소울에 구성된 유소울이 속성별로 각각 1씩 생성됩니다. | on_discard | 듀얼 유닛 또는 듀얼 아이템 | ∅ | own_player | generate_soul | 각 속성 유소울 +1 | instant | medium | ∅
  - r2 | 공방체 수치나 코인에 F기호 있는 경우 : 필드 카드수에 따라 해당 수치 결정. | passive | ∅ | ∅ | self | other | F기호 수치=필드 카드 수 기반 | while_on_field | low | 기본 카드 수치 공식 설명; F의 정확한 계산 방식 미확정

### X07396 | 피리언 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 방패파괴 / AP1 이상으로 공격시 상대의 DP=0 / 듀얼 유닛, 듀얼 아이템 카드는 핸드에서 소각장으로 버릴 경우 자신의 소환 소울에 구성된 유소울이 속성별로 각각 1씩 생성됩니다. / 공방체 수치나 코인에 T기호가 있는 경우 : 소환된 턴의 일의 자리에 따라 해당 수치가 결정. / 피리언은 1+TC1 / 0 / 5 의 코인을 가지고 있으므로, 소환시 턴의 일의 자리 수가 6이라면 1+6C1 / 0 / 5 의 코인을 가진 유닛으로 소환됩니다.
- 특수기술: 방패파괴
- 현재 줄(검토 대상):
  - r1 | AP1 이상으로 공격시 상대의 DP=0 | on_attack | AP ≥ 1 | ∅ | opponent | set_stats | dp=0 | n_turns:1 | high | ∅
  - r2 | 자신의 소환 소울에 구성된 유소울이 속성별로 각각 1씩 생성됩니다. | on_discard | 듀얼 유닛 또는 듀얼 아이템 | ∅ | own_player | generate_soul | 각 속성 유소울 +1 | instant | medium | ∅
  - r3 | 공방체 수치나 코인에 T기호가 있는 경우 : 소환된 턴의 일의 자리에 따라 해당 수치가 결정. | passive | ∅ | ∅ | self | other | T기호 수치=소환 턴 일의 자리 기반 | while_on_field | low | 기본 카드 수치 공식 설명; T의 정확한 계산 방식 미확정

### X07397 | 다크와이번 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 컨슘 / Lv2 이하의 적 파괴시, 상대 유닛 HP 흡수. / 듀얼 유닛, 듀얼 아이템 카드는 핸드에서 소각장으로 버릴 경우 자신의 소환 소울에 구성된 유소울이 속성별로 각각 1씩 생성됩니다. / 공방체 수치나 코인에 F기호 있는 경우 : 필드 카드수에 따라 해당 수치 결정. / 다크와이번의 경우, F기호가 AP에 적용되어 있기 때문에 필드 소환시 필드 카드수가 3이라면, AP가 3이 됩니다.
- 특수기술: 컨슘
- 현재 줄(검토 대상):
  - r1 | Lv2 이하의 적 파괴시, 상대 유닛 HP 흡수. | on_kill | Lv2 이하의 적 파괴 | ∅ | opponent | other | HP 흡수 | instant | low | 흡수되는 HP의 수신 대상·산식이 불명확
  - r2 | 자신의 소환 소울에 구성된 유소울이 속성별로 각각 1씩 생성됩니다. | on_discard | 듀얼 유닛 또는 듀얼 아이템 | ∅ | own_player | generate_soul | 각 속성 유소울 +1 | instant | medium | ∅

### X07398 | 미라쥐엔젤 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 어택브레스 / AP1 이상으로 공격시 아군 핸드 유닛 1에 AP+1 을 한다. / 듀얼 유닛, 듀얼 아이템 카드는 핸드에서 소각장으로 버릴 경우 자신의 소환 소울에 구성된 유소울이 속성별로 각각 1씩 생성됩니다..
- 특수기술: 어택브레스
- 현재 줄(검토 대상):
  - r1 | AP1 이상으로 공격시 아군 핸드 유닛 1에 AP+1 을 한다. | on_attack | AP ≥ 1 | ∅ | ally_hand_unit_one | modify_stats | ap=+1 | hand_then_1turn | high | 기간정리1210:핸드유닛스탯(필드 올리기 전까지 유지, 올린 뒤 1턴 후 원복)
  - r2 | 자신의 소환 소울에 구성된 유소울이 속성별로 각각 1씩 생성됩니다. | on_discard | 듀얼 유닛 또는 듀얼 아이템 | ∅ | own_player | generate_soul | 각 속성 유소울 +1 | instant | medium | 원문 말미 마침표 2개

### X07399 | 홍예선랑 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 무지개솔변환 / 방어시, 아군 다음턴 모든 속성 유소울 1개씩 추가 생성. / 듀얼 유닛, 듀얼 아이템 카드는 핸드에서 소각장으로 버릴 경우 자신의 소환 소울에 구성된 유소울이 속성별로 각각 1씩 생성됩니다.
- 특수기술: 무지개솔변환
- 현재 줄(검토 대상):
  - r1 | 방어시, 아군 다음턴 모든 속성 유소울 1개씩 추가 생성. | on_defend | ∅ | ∅ | own_player | generate_soul | 다음 아군 턴 모든 속성 유소울 +1 | instant | medium | 다음 턴 생성 효과
  - r2 | 자신의 소환 소울에 구성된 유소울이 속성별로 각각 1씩 생성됩니다. | on_discard | 듀얼 유닛 또는 듀얼 아이템 | ∅ | own_player | generate_soul | 각 속성 유소울 +1 | instant | medium | ∅

### X07400 | 라냐 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 기술감지 / AP 1이상으로 공격시, 적 유닛이 일반공격 유닛이 아닐 경우 +1추가 데미지. / 라냐는 소환시 불안정상태가 무한턴 부여되어 소환됩니다. / 불안정상태 : 유닛의 AP/HP가 1~7까지 무작위로 변경된다.
- 특수기술: 기술감지
- 현재 줄(검토 대상):
  - r1 | AP 1이상으로 공격시, 적 유닛이 일반공격 유닛이 아닐 경우 +1추가 데미지. | on_attack | AP ≥ 1; 적 유닛이 일반공격 유닛이 아님 | ∅ | opponent | add_bonus_damage | damage=+1 | this_attack | high | ∅
  - r2 | 라냐는 소환시 불안정상태가 무한턴 부여되어 소환됩니다. | on_summon | ∅ | ∅ | self | apply_status | status=불안정상태 | persistent | high | ∅
  - r3 | 불안정상태 : 유닛의 AP/HP가 1~7까지 무작위로 변경된다. | on_status_start | status=불안정상태 | ∅ | self | set_stats | ap=1~7;hp=1~7 | persistent | medium | AP/HP 무작위 수치; 각 수치 독립 추첨 여부 미확정

### X07401 | 하피 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 저주공격 : AP1 이상으로 공격시 상대 AP-2 , DP-2. / ☆ 상성효과 : / 하피N → 오버로드렌더N : AP/HP+1, C+1, / 오버로드렌더N → 하피N : AP/HP+1, DC-2. / ☆ 상성카드 : 오버로드렌더N.
- 특수기술: 저주공격
- 현재 줄(검토 대상):
  - r1 | 저주공격 : AP1 이상으로 공격시 상대 AP-2 , DP-2 | on_attack | AP ≥ 1 | ∅ | opponent | modify_stats | ap=-2;dp=-2 | n_turns:1 | high | ∅
  - r2 | 하피N → 오버로드렌더N : AP/HP+1, | passive | 상성: 하피N → 오버로드렌더N | ∅ | other | modify_stats | ap=+1;hp=+1 | while_on_field | medium | ∅
  - r3 | C+1, | passive | 상성: 하피N → 오버로드렌더N | ∅ | other | modify_coin | coin=+1 | while_on_field | medium | C 의미·대상 미확정; 별도 보존; C/AC/DC/HC=코인 계열(사용자 확인 12-10)
  - r4 | 오버로드렌더N → 하피N : AP/HP+1, | passive | 상성: 오버로드렌더N → 하피N | ∅ | other | modify_stats | ap=+1;hp=+1 | while_on_field | medium | ∅
  - r5 | , DC-2. | passive | 상성: 오버로드렌더N → 하피N | ∅ | other | modify_coin | dp_coin=-2 | while_on_field | medium | DC 의미·대상 미확정; 별도 보존; C/AC/DC/HC=코인 계열(사용자 확인 12-10)

### X07402 | 엘프파이터 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 코인양도 : 자신 파괴시 아군 필드 다음 유닛 코인 1증가. / ☆ 상성효과 : / 엘프파이터N → 트롤치프N : AP+3, HP+2, C+1, / 트롤치프N → 엘프파이터N : AP+3, HP+2, C+1. / ☆ 상성카드 : 트롤치프N.
- 특수기술: 코인양도
- 현재 줄(검토 대상):
  - r1 | 자신 파괴시 아군 필드 다음 유닛 코인 1증가. | on_destroy | 자신 파괴 | ∅ | next_ally_field_unit | modify_coin | coin=+1 | n_turns:1 | high | 다음 위치 유닛
  - r2 | 엘프파이터N → 트롤치프N : AP+3, HP+2, | passive | 상성: 엘프파이터N → 트롤치프N | ∅ | other | modify_stats | ap=+3;hp=+2 | while_on_field | medium | ∅
  - r3 | C+1, | passive | 상성: 엘프파이터N → 트롤치프N | ∅ | other | modify_coin | coin=+1 | while_on_field | medium | C 의미·대상 미확정; 별도 보존; C/AC/DC/HC=코인 계열(사용자 확인 12-10)
  - r4 | 트롤치프N → 엘프파이터N : AP+3, HP+2, | passive | 상성: 트롤치프N → 엘프파이터N | ∅ | other | modify_stats | ap=+3;hp=+2 | while_on_field | medium | ∅
  - r5 | , C+1. | passive | 상성: 트롤치프N → 엘프파이터N | ∅ | other | modify_coin | coin=+1 | while_on_field | medium | C 의미·대상 미확정; 별도 보존; C/AC/DC/HC=코인 계열(사용자 확인 12-10)

### X07403 | 칼큐렛 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 공포공격 / 자신보다 낮거나 같은 레벨을 공격시 자신의 AP+1 / ▶ 칼큐렛은 소환시 광폭화상태가 무한턴 부여되어 소환됩니다. / ★ 광폭화상태 : 상태가 부여된 유닛은 자신의 kill+2로 AP와 HP가 증가
- 특수기술: 공포공격
- 현재 줄(검토 대상):
  - r1 | 자신보다 낮거나 같은 레벨을 공격시 자신의 AP+1 | on_attack | 상대 레벨 ≤ 자신 레벨 | ∅ | self | modify_stats | ap=+1 | this_attack | medium | 공포공격; 원문 표기 그대로
  - r2 | 칼큐렛은 소환시 광폭화상태가 무한턴 부여되어 소환됩니다. | on_summon | ∅ | ∅ | self | apply_status | status=광폭화상태 | persistent | high | ∅
  - r3 | 상태가 부여된 유닛은 자신의 kill+2로 AP와 HP가 증가 | on_status_start | status=광폭화상태 | ∅ | self | modify_stats | ap=+(kill+2);hp=+(kill+2) | persistent | medium | 상태 산식

### X07404 | 케이 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 증오능력 - 자신 파괴시 적군 필드 다음 유닛 AP/DP/HP -1 / 케이는 소환시 트랜지션 상태 무한턴 부여 소환 / 트랜지션 상태 : 아군 핸드 카드수에 따라 지정된 공격기술로 변경(방어기술은 유지한 채 공격기술 추가로 부여) / 핸드카드 1~2장 : 기술간파 / 핸드카드 3~4장 : 흡혈공격 / 핸드카드 5장 : 석화공격 / 핸드카드 0 or 6장 : 영혼추출 / 영혼추출 : 적 1 파괴시, 자신 레벨 이상 적 필드 유닛 전체 "고스트"로 교체.
- 특수기술: 영혼추출
- 현재 줄(검토 대상):
  - r1 | 자신 파괴시 적군 필드 다음 유닛 AP/DP/HP -1 | on_destroy | 자신 파괴 | ∅ | next_enemy_field_unit | modify_stats | ap=-1;dp=-1;hp=-1 | n_turns:1 | high | 다음 위치 유닛
  - r2 | 적 1 파괴시, 자신 레벨 이상 적 필드 유닛 전체 "고스트"로 교체. | on_kill | 적 1 파괴; 자신 레벨 이상 | ∅ | all_enemies | transform_card | card=고스트 | instant | medium | 영혼추출
  - r3 | 케이는 소환시 트랜지션 상태 무한턴 부여 소환 | on_summon | ∅ | ∅ | self | apply_status | status=트랜지션 | persistent | high | ∅
  - r4 | 트랜지션 상태 : 아군 핸드 카드수에 따라 지정된 공격기술로 변경 | passive | status=트랜지션 | ∅ | self | replace_skill | skill=핸드 카드 수별 공격기술;방어기술 유지 | persistent | medium | 핸드 카드 수에 따른 공격기술 변경 규칙
  - r5 | 핸드카드 1~2장 : 기술간파 | passive | status=트랜지션; 핸드 카드수 1~2장 | ∅ | self | grant_skill | skill=기술간파;type=attack | persistent | medium | 트랜지션 상태의 핸드 수별 공격기술
  - r6 | 핸드카드 3~4장 : 흡혈공격 | passive | status=트랜지션; 핸드 카드수 3~4장 | ∅ | self | grant_skill | skill=흡혈공격;type=attack | persistent | medium | 트랜지션 상태의 핸드 수별 공격기술
  - r7 | 핸드카드 5장 : 석화공격 | passive | status=트랜지션; 핸드 카드수 5장 | ∅ | self | grant_skill | skill=석화공격;type=attack | persistent | medium | 트랜지션 상태의 핸드 수별 공격기술
  - r8 | 핸드카드 0 or 6장 : 영혼추출 | passive | status=트랜지션; 핸드 카드수 0 or 6장 | ∅ | self | grant_skill | skill=영혼추출;type=attack | persistent | medium | 트랜지션 상태의 핸드 수별 공격기술

### X07405 | 밀레디 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 격노 - 방어시 적군 유닛의 공격을 받으면 HP가 깎인 수치만큼 AP 상승. / 밀레디 유닛은 소환시 트랜지션 상태를 무한턴 부여하여 소환됩니다. / 트랜지션 상태 : 아군 핸드 카드수에 따라 지정된 공격기술로 변경. / 핸드카드 1~2장 : 기술간파 / 핸드카드 3~4장 : 흡혈공격 / 핸드카드 5장 : 석화공격 / 핸드카드 0장 or 6장 : 퍼펫티어 / 퍼펫티어 - 적 1 파괴시, 자신 레벨 이상 적 필드 유닛 1에 속박상태 1턴 부여.
- 특수기술: 격노/기술간파
- 현재 줄(검토 대상):
  - r1 | 방어시 적군 유닛의 공격을 받으면 HP가 깎인 수치만큼 AP 상승. | on_defend | 적군 유닛 공격으로 HP 감소 | ∅ | self | modify_stats | ap=+(감소한 HP) | this_attack | medium | 격노; 전투 후 원복
  - r2 | 적 1 파괴시, 자신 레벨 이상 적 필드 유닛 1에 속박상태 1턴 부여. | on_kill | 적 1 파괴; 자신 레벨 이상 | ∅ | enemy_field_unit_1 | apply_status | status=속박상태 | n_turns:1 | medium | 조건 충족 유닛 중 앞쪽 우선
  - r3 | 밀레디 유닛은 소환시 트랜지션 상태를 무한턴 부여하여 소환됩니다. | on_summon | ∅ | ∅ | self | apply_status | status=트랜지션 | persistent | high | ∅
  - r4 | 트랜지션 상태 : 아군 핸드 카드수에 따라 지정된 공격기술로 변경 | passive | status=트랜지션 | ∅ | self | replace_skill | skill=핸드 카드 수별 공격기술;방어기술 유지 | persistent | medium | 핸드 카드 수에 따른 공격기술 변경 규칙
  - r5 | 핸드카드 1~2장 : 기술간파 | passive | status=트랜지션; 핸드 카드수 1~2장 | ∅ | self | grant_skill | skill=기술간파;type=attack | persistent | medium | 트랜지션 상태의 핸드 수별 공격기술
  - r6 | 핸드카드 3~4장 : 흡혈공격 | passive | status=트랜지션; 핸드 카드수 3~4장 | ∅ | self | grant_skill | skill=흡혈공격;type=attack | persistent | medium | 트랜지션 상태의 핸드 수별 공격기술
  - r7 | 핸드카드 5장 : 석화공격 | passive | status=트랜지션; 핸드 카드수 5장 | ∅ | self | grant_skill | skill=석화공격;type=attack | persistent | medium | 트랜지션 상태의 핸드 수별 공격기술
  - r8 | 핸드카드 0장 or 6장 : 퍼펫티어 | passive | status=트랜지션; 핸드 카드수 0장 or 6장 | ∅ | self | grant_skill | skill=퍼펫티어;type=attack | persistent | medium | 트랜지션 상태의 핸드 수별 공격기술

### X07406 | 레이나클론 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 기선제압 : 적군이 아군보다 이하 레벨일 경우 데미지를 1 덜 받는다. / 레이나클론 유닛은 소환시 트랜지션 상태를 무한턴 부여하여 소환됩니다. / 트랜지션 상태 : 아군 핸드 카드수에 따라 지정된 공격기술로 변경. / 핸드카드 1~2장 : 기술간파 / 핸드카드 3~4장 : 흡혈공격 / 핸드카드 5장 : 석화공격 / 핸드카드 0장 or 6장 : 스펠클리닝 / 스펠클리닝 - 적 1 파괴시, 자신 레벨 이하 적 핸드 마법,인첸트 카드 전체 소각.
- 특수기술: 기선제압
- 현재 줄(검토 대상):
  - r1 | 적군이 아군보다 이하 레벨일 경우 데미지를 1 덜 받는다. | on_damaged | 적군 레벨 ≤ 아군 레벨 | ∅ | self | reduce_damage_taken | damage=-1 | this_attack | medium | 기선제압
  - r2 | 적 1 파괴시, 자신 레벨 이하 적 핸드 마법,인첸트 카드 전체 소각. | on_kill | 적 1 파괴; 자신 레벨 이하 | ∅ | enemy_player | discard_card | count=all;zone=hand;type=마법/인첸트 | instant | medium | ∅
  - r3 | 레이나클론 유닛은 소환시 트랜지션 상태를 무한턴 부여하여 소환됩니다. | on_summon | ∅ | ∅ | self | apply_status | status=트랜지션 | persistent | high | ∅
  - r4 | 트랜지션 상태 : 아군 핸드 카드수에 따라 지정된 공격기술로 변경 | passive | status=트랜지션 | ∅ | self | replace_skill | skill=핸드 카드 수별 공격기술;방어기술 유지 | persistent | medium | 핸드 카드 수에 따른 공격기술 변경 규칙
  - r5 | 핸드카드 1~2장 : 기술간파 | passive | status=트랜지션; 핸드 카드수 1~2장 | ∅ | self | grant_skill | skill=기술간파;type=attack | persistent | medium | 트랜지션 상태의 핸드 수별 공격기술
  - r6 | 핸드카드 3~4장 : 흡혈공격 | passive | status=트랜지션; 핸드 카드수 3~4장 | ∅ | self | grant_skill | skill=흡혈공격;type=attack | persistent | medium | 트랜지션 상태의 핸드 수별 공격기술
  - r7 | 핸드카드 5장 : 석화공격 | passive | status=트랜지션; 핸드 카드수 5장 | ∅ | self | grant_skill | skill=석화공격;type=attack | persistent | medium | 트랜지션 상태의 핸드 수별 공격기술
  - r8 | 핸드카드 0장 or 6장 : 스펠클리닝 | passive | status=트랜지션; 핸드 카드수 0장 or 6장 | ∅ | self | grant_skill | skill=스펠클리닝;type=attack | persistent | medium | 트랜지션 상태의 핸드 수별 공격기술

### X07407 | 데메테르 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 헌신방어 - 자신 파괴시 아군 필드 다음 유닛 공방체+1 / 데메테르 유닛은 소환시 트랜지션 상태를 무한턴 부여하여 소환됩니다. / 트랜지션 상태 : 아군 핸드 카드수에 따라 지정된 공격기술로 변경. / 핸드카드 1~2장 : 기술간파 / 핸드카드 3~4장 : 흡혈공격 / 핸드카드 5장 : 석화공격 / 핸드카드 0장 or 6장 : 미스틱포레스 / 미스틱포레스 - 적 1 파괴시, 자신 레벨 이하 아군 필드 유닛 전체를 "포그자이언트"로 교체.
- 특수기술: 헌신방어/기술간파
- 현재 줄(검토 대상):
  - r1 | 자신 파괴시 아군 필드 다음 유닛 공방체+1 | on_destroy | 자신 파괴 | ∅ | next_ally_field_unit | modify_stats | ap=+1;dp=+1;hp=+1 | n_turns:1 | high | 다음 위치 유닛
  - r2 | 적 1 파괴시, 자신 레벨 이하 아군 필드 유닛 전체를 "포그자이언트"로 교체. | on_kill | 적 1 파괴; 자신 레벨 이하 | ∅ | all_allies | transform_card | card=포그자이언트 | instant | medium | ∅
  - r3 | 데메테르 유닛은 소환시 트랜지션 상태를 무한턴 부여하여 소환됩니다. | on_summon | ∅ | ∅ | self | apply_status | status=트랜지션 | persistent | high | ∅
  - r4 | 트랜지션 상태 : 아군 핸드 카드수에 따라 지정된 공격기술로 변경 | passive | status=트랜지션 | ∅ | self | replace_skill | skill=핸드 카드 수별 공격기술;방어기술 유지 | persistent | medium | 핸드 카드 수에 따른 공격기술 변경 규칙
  - r5 | 핸드카드 1~2장 : 기술간파 | passive | status=트랜지션; 핸드 카드수 1~2장 | ∅ | self | grant_skill | skill=기술간파;type=attack | persistent | medium | 트랜지션 상태의 핸드 수별 공격기술
  - r6 | 핸드카드 3~4장 : 흡혈공격 | passive | status=트랜지션; 핸드 카드수 3~4장 | ∅ | self | grant_skill | skill=흡혈공격;type=attack | persistent | medium | 트랜지션 상태의 핸드 수별 공격기술
  - r7 | 핸드카드 5장 : 석화공격 | passive | status=트랜지션; 핸드 카드수 5장 | ∅ | self | grant_skill | skill=석화공격;type=attack | persistent | medium | 트랜지션 상태의 핸드 수별 공격기술
  - r8 | 핸드카드 0장 or 6장 : 미스틱포레스 | passive | status=트랜지션; 핸드 카드수 0장 or 6장 | ∅ | self | grant_skill | skill=미스틱포레스;type=attack | persistent | medium | 트랜지션 상태의 핸드 수별 공격기술

### X07408 | 오메가 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 코인양도 - 자신 파괴시 아군필드 다음 유닛 코인1증가. / 오메가 유닛은 소환시 트랜지션 상태를 무한턴 부여하여 소환됩니다. / 트랜지션 상태 : 아군 핸드 카드수에 따라 지정된 공격기술로 변경. / 핸드카드 1~2장 : 기술간파 / 핸드카드 3~4장 : 흡혈공격 / 핸드카드 5장 : 석화공격 / 핸드카드 0장 or 6장 : 웨폰콜링 / 웨폰콜링 - 적1 파괴시, 자신레벨 이하 아군소각장 금속아이템1을 자신 제외 아군필드 유닛전체 장착.
- 특수기술: 코인양도/기술간파
- 현재 줄(검토 대상):
  - r1 | 자신 파괴시 아군필드 다음 유닛 코인1증가. | on_destroy | 자신 파괴 | ∅ | next_ally_field_unit | modify_coin | coin=+1 | n_turns:1 | high | 다음 위치 유닛
  - r2 | 적1 파괴시, 자신레벨 이하 아군소각장 금속아이템1을 자신 제외 아군필드 유닛전체 장착. | on_kill | 적 1 파괴; 자신 레벨 이하 | ∅ | all_allies | equip_card | source=아군 소각장;type=금속 아이템;count=1;exclude=self | instant | medium | ∅
  - r3 | 오메가 유닛은 소환시 트랜지션 상태를 무한턴 부여하여 소환됩니다. | on_summon | ∅ | ∅ | self | apply_status | status=트랜지션 | persistent | high | ∅
  - r4 | 트랜지션 상태 : 아군 핸드 카드수에 따라 지정된 공격기술로 변경 | passive | status=트랜지션 | ∅ | self | replace_skill | skill=핸드 카드 수별 공격기술;방어기술 유지 | persistent | medium | 핸드 카드 수에 따른 공격기술 변경 규칙
  - r5 | 핸드카드 1~2장 : 기술간파 | passive | status=트랜지션; 핸드 카드수 1~2장 | ∅ | self | grant_skill | skill=기술간파;type=attack | persistent | medium | 트랜지션 상태의 핸드 수별 공격기술
  - r6 | 핸드카드 3~4장 : 흡혈공격 | passive | status=트랜지션; 핸드 카드수 3~4장 | ∅ | self | grant_skill | skill=흡혈공격;type=attack | persistent | medium | 트랜지션 상태의 핸드 수별 공격기술
  - r7 | 핸드카드 5장 : 석화공격 | passive | status=트랜지션; 핸드 카드수 5장 | ∅ | self | grant_skill | skill=석화공격;type=attack | persistent | medium | 트랜지션 상태의 핸드 수별 공격기술
  - r8 | 핸드카드 0장 or 6장 : 웨폰콜링 | passive | status=트랜지션; 핸드 카드수 0장 or 6장 | ∅ | self | grant_skill | skill=웨폰콜링;type=attack | persistent | medium | 트랜지션 상태의 핸드 수별 공격기술

### X07409 | 마타하리 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 코인양도 - 자신 파괴시 아군 필드 다음 유닛 코인 1증가. / 마타하리 유닛은 소환시 트랜지션 상태를 무한턴 부여하여 소환됩니다. / 트랜지션 상태 : 아군 핸드 카드수에 따라 지정된 공격기술로 변경. / 핸드카드 1~2장 : 기술간파 / 핸드카드 3~4장 : 흡혈공격 / 핸드카드 5장 : 석화공격 / 핸드카드 0장 or 6장 : 수호의거병 / 수호의거병 - 적 1 파괴시, 아군 필드 맨 뒤에 스핑크스 유닛1을 행동가능으로 소환.
- 특수기술: 코인양도/기술간파
- 현재 줄(검토 대상):
  - r1 | 자신 파괴시 아군 필드 다음 유닛 코인 1증가. | on_destroy | 자신 파괴 | ∅ | next_ally_field_unit | modify_coin | coin=+1 | n_turns:1 | high | 다음 위치 유닛
  - r2 | 적 1 파괴시, 아군 필드 맨 뒤에 스핑크스 유닛1을 행동가능으로 소환. | on_kill | 적 1 파괴 | ∅ | last_ally_field_unit | create_card | card=스핑크스;count=1;state=행동가능 | instant | medium | 맨 뒤 소환; 행동 가능
  - r3 | 마타하리 유닛은 소환시 트랜지션 상태를 무한턴 부여하여 소환됩니다. | on_summon | ∅ | ∅ | self | apply_status | status=트랜지션 | persistent | high | ∅
  - r4 | 트랜지션 상태 : 아군 핸드 카드수에 따라 지정된 공격기술로 변경 | passive | status=트랜지션 | ∅ | self | replace_skill | skill=핸드 카드 수별 공격기술;방어기술 유지 | persistent | medium | 핸드 카드 수에 따른 공격기술 변경 규칙
  - r5 | 핸드카드 1~2장 : 기술간파 | passive | status=트랜지션; 핸드 카드수 1~2장 | ∅ | self | grant_skill | skill=기술간파;type=attack | persistent | medium | 트랜지션 상태의 핸드 수별 공격기술
  - r6 | 핸드카드 3~4장 : 흡혈공격 | passive | status=트랜지션; 핸드 카드수 3~4장 | ∅ | self | grant_skill | skill=흡혈공격;type=attack | persistent | medium | 트랜지션 상태의 핸드 수별 공격기술
  - r7 | 핸드카드 5장 : 석화공격 | passive | status=트랜지션; 핸드 카드수 5장 | ∅ | self | grant_skill | skill=석화공격;type=attack | persistent | medium | 트랜지션 상태의 핸드 수별 공격기술
  - r8 | 핸드카드 0장 or 6장 : 수호의거병 | passive | status=트랜지션; 핸드 카드수 0장 or 6장 | ∅ | self | grant_skill | skill=수호의거병;type=attack | persistent | medium | 트랜지션 상태의 핸드 수별 공격기술

### X07410 | 글룸 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 헌신방어 - 자신 파괴시 아군 필드 다음 유닛 공방체+1 / 글룸 유닛은 소환시 트랜지션 상태를 무한턴 부여하여 소환됩니다. / 트랜지션 상태 : 아군 핸드 카드수에 따라 지정된 공격기술로 변경. / 핸드카드 1~2장 : 기술간파 / 핸드카드 3~4장 : 흡혈공격 / 핸드카드 5장 : 석화공격 / 핸드카드 0장 or 6장 : 윙브레이크 / 윙브레이크 - 적 1 파괴시, 자신 레벨 이상인 적 핸드, 필드 유닛 전체 추락상태 2턴간 부여.
- 특수기술: 헌신방어/기술간파
- 현재 줄(검토 대상):
  - r1 | 자신 파괴시 아군 필드 다음 유닛 공방체+1 | on_destroy | 자신 파괴 | ∅ | next_ally_field_unit | modify_stats | ap=+1;dp=+1;hp=+1 | n_turns:1 | high | 다음 위치 유닛
  - r2 | 적 1 파괴시, 자신 레벨 이상인 적 핸드, 필드 유닛 전체 추락상태 2턴간 부여. | on_kill | 적 1 파괴; 자신 레벨 이상 | ∅ | enemy_player | apply_status | status=추락상태;scope=핸드·필드 유닛 | n_turns:2 | medium | ∅
  - r3 | 글룸 유닛은 소환시 트랜지션 상태를 무한턴 부여하여 소환됩니다. | on_summon | ∅ | ∅ | self | apply_status | status=트랜지션 | persistent | high | ∅
  - r4 | 트랜지션 상태 : 아군 핸드 카드수에 따라 지정된 공격기술로 변경 | passive | status=트랜지션 | ∅ | self | replace_skill | skill=핸드 카드 수별 공격기술;방어기술 유지 | persistent | medium | 핸드 카드 수에 따른 공격기술 변경 규칙
  - r5 | 핸드카드 1~2장 : 기술간파 | passive | status=트랜지션; 핸드 카드수 1~2장 | ∅ | self | grant_skill | skill=기술간파;type=attack | persistent | medium | 트랜지션 상태의 핸드 수별 공격기술
  - r6 | 핸드카드 3~4장 : 흡혈공격 | passive | status=트랜지션; 핸드 카드수 3~4장 | ∅ | self | grant_skill | skill=흡혈공격;type=attack | persistent | medium | 트랜지션 상태의 핸드 수별 공격기술
  - r7 | 핸드카드 5장 : 석화공격 | passive | status=트랜지션; 핸드 카드수 5장 | ∅ | self | grant_skill | skill=석화공격;type=attack | persistent | medium | 트랜지션 상태의 핸드 수별 공격기술
  - r8 | 핸드카드 0장 or 6장 : 윙브레이크 | passive | status=트랜지션; 핸드 카드수 0장 or 6장 | ∅ | self | grant_skill | skill=윙브레이크;type=attack | persistent | medium | 트랜지션 상태의 핸드 수별 공격기술

### X07411 | 엘 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 엘은 소환시 랜덤코인상태가 무한턴 부여되어 소환됩니다. / 랜덤코인상태 : 소울 코스트시 자신의 코인 갯수가 1 ~ 5로 무작위 부여.
- 특수기술: 일반공격
- 현재 줄(검토 대상):
  - r1 | 엘은 소환시 랜덤코인상태가 무한턴 부여되어 소환됩니다. | on_summon | ∅ | ∅ | self | apply_status | status=랜덤코인상태 | persistent | high | ∅
  - r2 | 소울 코스트시 자신의 코인 갯수가 1 ~ 5로 무작위 부여. | on_soul_cost | ∅ | ∅ | self | modify_coin | coin=random(1..5) | n_turns:1 | medium | ∅

### X07413 | 갬블러 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 환상제거 / AP 1이상으로 공격시, 적 유닛이 상태보유 유닛이면 해당상태를 영구히 제거 / ▶ 해당 유닛은 상성을 가지고 있습니다. / 블랙잭 → 갬블러A : HC-1, AP/HP +1. / 갬블러A → 블랙잭 : HC-1, AP +1
- 특수기술: 환상제거
- 현재 줄(검토 대상):
  - r1 | AP 1이상으로 공격시, 적 유닛이 상태보유 유닛이면 해당상태를 영구히 제거 | on_attack | AP ≥ 1; 적 유닛이 상태보유 유닛 | ∅ | opponent | remove_status | status=해당 상태 | permanent | high | ∅
  - r2 | 블랙잭 → 갬블러A : HC-1, | passive | 상성: 블랙잭 → 갬블러A | ∅ | other | modify_coin | hp_coin=-1 | while_on_field | medium | HC 의미·대상 미확정; 별도 보존; C/AC/DC/HC=코인 계열(사용자 확인 12-10)
  - r3 | , AP/HP +1. | passive | 상성: 블랙잭 → 갬블러A | ∅ | other | modify_stats | ap=+1;hp=+1 | while_on_field | medium | ∅
  - r4 | 갬블러A → 블랙잭 : HC-1, | passive | 상성: 갬블러A → 블랙잭 | ∅ | other | modify_coin | hp_coin=-1 | while_on_field | medium | HC 의미·대상 미확정; 별도 보존; C/AC/DC/HC=코인 계열(사용자 확인 12-10)
  - r5 | , AP +1 | passive | 상성: 갬블러A → 블랙잭 | ∅ | other | modify_stats | ap=+1 | while_on_field | medium | ∅

### X07415 | 바다의주인 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 공포공격 / 자신보다 낮거나 같은 레벨을 공격시 자신의 AP+1 / 바다의주인 카드는 랭크가 있는 카드입니다. 상점의 랭크 카드 버튼을 클릭하면 해당 카드의 랭크 카드들을 확인할 수 있습니다. 랭크 카드는 부스터에서 확률적으로 제한 수량을 습득할 수 있습니다. 이번 랭크카드는 C~A랭크는 언커먼, S랭크는 레어 등급입니다. / 자세한 사항은 FAQ에서 "랭크 카드 안내" 로 검색해 보세요.
- 특수기술: 공포공격
- 현재 줄(검토 대상):
  - r1 | 자신보다 낮거나 같은 레벨을 공격시 자신의 AP+1 | on_attack | 상대 레벨 ≤ 자신 레벨 | ∅ | self | modify_stats | ap=+1 | this_attack | medium | 공포공격; 원문 표기 그대로

### X07416 | 바다의주인 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 기선제압 / 적군이 아군보다 이하 레벨일 경우 데미지를 1 덜 받는다. / ▶ 해당 유닛은 상성을 가지고 있습니다. / 타이푼비스트 → 바다의주인S : HC +1, AP/HP +1. / 바다의주인S → 타이푼비스트 : HC +1, AP +1
- 특수기술: 기선제압
- 현재 줄(검토 대상):
  - r1 | 적군이 아군보다 이하 레벨일 경우 데미지를 1 덜 받는다. | on_damaged | 적군 레벨 ≤ 아군 레벨 | ∅ | self | reduce_damage_taken | damage=-1 | this_attack | medium | 기선제압
  - r2 | 타이푼비스트 → 바다의주인S : HC +1, | passive | 상성: 타이푼비스트 → 바다의주인S | ∅ | other | modify_coin | HC=+1 | while_on_field | low | HC 의미·대상 미확정; 별도 보존; 기간정리1210:R4
  - r3 | , AP/HP +1. | passive | 상성: 타이푼비스트 → 바다의주인S | ∅ | other | modify_stats | ap=+1;hp=+1 | while_on_field | medium | ∅
  - r4 | 바다의주인S → 타이푼비스트 : HC +1, | passive | 상성: 바다의주인S → 타이푼비스트 | ∅ | other | modify_coin | HC=+1 | while_on_field | low | HC 의미·대상 미확정; 별도 보존; 기간정리1210:R4
  - r5 | , AP +1 | passive | 상성: 바다의주인S → 타이푼비스트 | ∅ | other | modify_stats | ap=+1 | while_on_field | medium | ∅

### X07417 | 포레스트노움 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 환상봉인 : AP 1이상으로 공격시, 적 유닛이 상태보유 유닛이면 AP/DP=0. / ☆ 상성효과 : / 포레스트노움 → 하쉬롯트N : HP+3, AC+2, / 하쉬롯트N → 포레스트노움 : AP/DP/HP+1, 코인확률+10%. / ☆ 상성카드 : 하쉬롯트N.
- 특수기술: 환상봉인
- 현재 줄(검토 대상):
  - r1 | AP 1이상으로 공격시, 적 유닛이 상태보유 유닛이면 AP/DP=0. | on_attack | AP ≥ 1; 적 유닛이 상태보유 유닛 | ∅ | opponent | set_stats | ap=0;dp=0 | n_turns:1 | high | ∅
  - r2 | 포레스트노움 → 하쉬롯트N : HP+3, | passive | 상성: 포레스트노움 → 하쉬롯트N | ∅ | other | modify_stats | hp=+3 | while_on_field | medium | ∅
  - r3 | , AC+2, | passive | 상성: 포레스트노움 → 하쉬롯트N | ∅ | other | modify_coin | ap_coin=+2 | while_on_field | medium | AC 의미·대상 미확정; 별도 보존; C/AC/DC/HC=코인 계열(사용자 확인 12-10)
  - r4 | 하쉬롯트N → 포레스트노움 : AP/DP/HP+1, | passive | 상성: 하쉬롯트N → 포레스트노움 | ∅ | other | modify_stats | ap=+1;dp=+1;hp=+1 | while_on_field | medium | ∅
  - r5 | , 코인확률+10%. | passive | 상성: 하쉬롯트N → 포레스트노움 | ∅ | other | modify_coin | coin_rate=+10% | while_on_field | medium | 코인 획득 확률 증가로 기록

### X07419 | 세이져 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 연환공격 / AP 1이상으로 공격시, 아군 필드 다음 유닛 AP +1. / 세이져 카드는 랭크가 있는 카드입니다. 상점의 랭크 카드 버튼을 클릭하면 해당 카드의 랭크 카드들을 확인할 수 있습니다. 랭크 카드는 부스터에서 확률적으로 제한 수량을 습득할 수 있습니다. 이번 랭크카드는 C~A랭크는 언커먼, S랭크는 레어 등급입니다. / 자세한 사항은 FAQ에서 "랭크 카드 안내" 로 검색해 보세요.
- 특수기술: 연환공격
- 현재 줄(검토 대상):
  - r1 | AP 1이상으로 공격시, 아군 필드 다음 유닛 AP +1. | on_attack | AP ≥ 1 | ∅ | next_ally_field_unit | modify_stats | ap=+1 | n_turns:1 | medium | 다음 위치 유닛

### X07420 | 세이져 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 환상제어 : AP 1 이상으로 공격시, 적 유닛이 상태보유 유닛이면 AP/DP=0 HP=1. / 얼라이디펜스 : 방어시, 자신을 제외한 자신과 동일한 소속의 필드 유닛 수 만큼 받는 데미지 감소.
- 특수기술: 환상제어/얼라이디펜스
- 현재 줄(검토 대상):
  - r1 | AP 1 이상으로 공격시, 적 유닛이 상태보유 유닛이면 AP/DP=0 HP=1. | on_attack | AP ≥ 1; 적 유닛이 상태보유 유닛 | ∅ | opponent | set_stats | ap=0;dp=0;hp=1 | n_turns:1 | medium | ∅
  - r2 | 방어시, 자신을 제외한 자신과 동일한 소속의 필드 유닛 수 만큼 받는 데미지 감소. | on_defend | ∅ | ∅ | self | reduce_damage_taken | damage=-(동일 소속 아군 필드 유닛 수; 자신 제외) | this_attack | medium | ∅

### X07425 | 사명의전승자 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 레거시 / 자신 파괴시, 아이템이 아닌 아군적군 핸드카드 1을 파괴된 유닛의 속성에 따라 지정된 아이템으로 교체. / 암- 속임수의반지 / 불-트리플스피어 / 물-지혜의투구 / 숲-플로라의반지 / 금-유리가면 / 대지-대지의건틀렛 / 빛-영광의망토 / 해당 카드는 2차 대륙탐험 이벤트를 통해 획득하실 수 있습니다.
- 특수기술: 레거시/트리플스피어
- 현재 줄(검토 대상):
  - r1 | 자신 파괴시, 아이템이 아닌 아군적군 핸드카드 1을 파괴된 유닛의 속성에 따라 지정된 아이템으로 교체. | on_destroy | 자신 파괴; 아이템 아닌 핸드카드 1 | ∅ | other | transform_card | 암=속임수의반지;불=트리플스피어;물=지혜의투구;숲=플로라의반지;금=유리가면;대지=대지의건틀렛;빛=영광의망토 | instant | medium | 파괴된 유닛 속성별 교체 카드 매핑; 아군/적군 핸드 중 선택 기준 미확정

### X07426 | 차원의관찰자 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 레거시 / 자신 파괴시, 아이템이 아닌 아군적군 핸드카드 1을 파괴된 유닛의 속성에 따라 지정된 아이템으로 교체. / 암- 속임수의반지 / 불-트리플스피어 / 물-지혜의투구 / 숲-플로라의반지 / 금-유리가면 / 대지-대지의건틀릿 / 빛-영광의망토 / 무-마안석
- 특수기술: 레거시/트리플스피어
- 현재 줄(검토 대상):
  - r1 | 자신 파괴시, 아이템이 아닌 아군적군 핸드카드 1을 파괴된 유닛의 속성에 따라 지정된 아이템으로 교체. | on_destroy | 자신 파괴; 아이템 아닌 핸드카드 1 | ∅ | other | transform_card | 암=속임수의반지;불=트리플스피어;물=지혜의투구;숲=플로라의반지;금=유리가면;대지=대지의건틀렛;빛=영광의망토;무=마안석 | instant | medium | 파괴된 유닛 속성별 교체 카드 매핑; 아군/적군 핸드 중 선택 기준 미확정

### X07427 | 프레야스타크 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 파인딩레거시 / 적 1 파괴시, 파괴된 적 유닛의 속성에 따라 지정된 아이템 1을 아이템을 장착하지 않은 아군핸드 유닛 1에게 장착. / 암- 속임수의반지 / 불-트리플스피어 / 물-지혜의투구 / 숲-플로라의반지 / 금-유리가면 / 대지-대지의건틀렛 / 빛-영광의망토 / 무-보물지도 / 2차 강화 유닛 특징 / 2차 강화 카드가 필드에 있으면 다음턴 부터 일반지형과 같이 무소울1 유소울1을 생성합니다.(지형과 같은 기능)
- 특수기술: 파인딩레거시/트리플스피어
- 현재 줄(검토 대상):
  - r1 | 2차 강화 카드가 필드에 있으면 다음턴 부터 일반지형과 같이 무소울1 유소울1을 생성합니다. | turn_start | 2차 강화 카드가 필드에 있음; 다음 턴부터 | ∅ | own_player | generate_soul | 무소울=+1;유소울=+1(속성 미확정) | while_on_field | medium | 지형과 같은 기능; 유소울 속성은 원문에 미기재
  - r2 | 적 1 파괴시, 파괴된 적 유닛의 속성에 따라 지정된 아이템 1을 아이템을 장착하지 않은 아군핸드 유닛 1에게 장착. | on_kill | 적 1 파괴 | ∅ | ally_hand_unit_one | equip_card | 암=속임수의반지;불=트리플스피어;물=지혜의투구;숲=플로라의반지;금=유리가면;대지=대지의건틀렛;빛=영광의망토;무=보물지도 | instant | medium | 속성별 아이템 매핑; 아이템 미장착 아군 핸드 유닛 1

### X07430 | 여름의메그 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 마일리지상점이동 / 핫섬머(방어기술) / 자신 파괴시 적 남은 소울만큼의 유지턴을 지니는 열사상태를 적 핸드유닛 전체에게 부여 / 상성카드 : 해변의메그 / 상성효과 / 여름의메그 → 해변의메그 : AP/HP+1, HC-1 / 해변의메그 → 여름의메그 : AP/HP+1, HC-1 / ※ 2009년 여름 대박 부스터 이벤트 카드.
- 특수기술: 핫섬머
- 현재 줄(검토 대상):
  - r1 | 자신 파괴시 적 남은 소울만큼의 유지턴을 지니는 열사상태를 적 핸드유닛 전체에게 부여 | on_destroy | 자신 파괴 | ∅ | enemy_player | apply_status | status=열사상태;duration=적 남은 소울 수 | n_turns:1 | medium | 적 핸드 유닛 전체 대상; 플레이어 핸드 영역으로 지정; 기간정리1210:Q1

### X07431 | 해변의메그 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 마일리지상점이동 / 쿨섬머(공격기술) / AP 1이상 공격시, 아군 핸드 유닛 전체는 무소울 한개를 자신의 속성에 따른 유소울 1개로 영구히 교체 / 1차 강화 유닛 특징 / 1차 강화 카드는 핸드에서 소각장으로 버릴 경우 사용가능한 무소울 1을 생성합니다. / 상성카드 : 여름의메그 / 상성효과 / 여름의메그 → 해변의메그 : AP/HP+1, HC-1 / 해변의메그 → 여름의메그 : AP/HP+1, HC-1
- 특수기술: 쿨섬머
- 현재 줄(검토 대상):
  - r1 | 무소울 한개를 자신의 속성에 따른 유소울 1개로 영구히 교체 | on_attack | AP≥1 | ∅ | ally_hand_all | convert_soul | from=무소울;to=자신의 속성 유소울;count=1 | permanent | medium | 아군 핸드 유닛 전체에 적용

### X07433 | 여름의메사 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 마일리지상점이동 / 핫섬머(방어기술) / 자신 파괴시 적 남은 소울만큼의 유지턴을 지니는 열사상태를 적 핸드유닛 전체에게 부여 / 상성카드 : 해변의메사 / 상성효과 / 여름의메사 → 해변의메사 : AP/HP+1, DC-1 / 해변의메사 → 여름의메사 : AP/HP+1, DC-1 / ※ 2009년 여름 대박 부스터 이벤트 카드.
- 특수기술: 핫섬머
- 현재 줄(검토 대상):
  - r1 | 자신 파괴시 적 남은 소울만큼의 유지턴을 지니는 열사상태를 적 핸드유닛 전체에게 부여 | on_destroy | 자신 파괴 | ∅ | enemy_player | apply_status | status=열사상태;duration=적 남은 소울 수 | n_turns:1 | medium | 적 핸드 유닛 전체 대상; 플레이어 핸드 영역으로 지정; 기간정리1210:Q1

### X07434 | 해변의메사 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 마일리지상점이동 / 쿨섬머(공격기술) / AP 1이상 공격시, 아군 핸드 유닛 전체는 무소울 한개를 자신의 속성에 따른 유소울 1개로 영구히 교체 / 1차 강화 유닛 특징 / 1차 강화 카드는 핸드에서 소각장으로 버릴 경우 사용가능한 무소울 1을 생성합니다. / 상성카드 : 여름의메사 / 상성효과 / 여름의메사 → 해변의메사 : AP/HP+1, DC-1 / 해변의메사 → 여름의메사 : AP/HP+1, DC-1
- 특수기술: 쿨섬머
- 현재 줄(검토 대상):
  - r1 | 무소울 한개를 자신의 속성에 따른 유소울 1개로 영구히 교체 | on_attack | AP≥1 | ∅ | ally_hand_all | convert_soul | from=무소울;to=자신의 속성 유소울;count=1 | permanent | medium | 아군 핸드 유닛 전체에 적용

### X07435 | 여름의티니아 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 마일리지상점이동 / 핫섬머(방어기술) / 자신 파괴시 적 남은 소울만큼의 유지턴을 지니는 열사상태를 적 핸드유닛 전체에게 부여 / 상성카드 : 해변의티니아 / 상성효과 / 여름의티니아 → 해변의티니아 : AP/HP+1, 코인+10% / 해변의티니아 → 여름의티니아 : AP/HP+1, 코인+10% / ※ 2009년 여름 대박 부스터 이벤트 카드.
- 특수기술: 핫섬머
- 현재 줄(검토 대상):
  - r1 | 자신 파괴시 적 남은 소울만큼의 유지턴을 지니는 열사상태를 적 핸드유닛 전체에게 부여 | on_destroy | 자신 파괴 | ∅ | enemy_player | apply_status | status=열사상태;duration=적 남은 소울 수 | n_turns:1 | medium | 적 핸드 유닛 전체 대상; 플레이어 핸드 영역으로 지정; 기간정리1210:Q1

### X07436 | 해변의티니아 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 마일리지상점이동 / 쿨섬머(공격기술) / AP 1이상 공격시, 아군 핸드 유닛 전체는 무소울 한개를 자신의 속성에 따른 유소울 1개로 영구히 교체 / 1차 강화 유닛 특징 / 1차 강화 카드는 핸드에서 소각장으로 버릴 경우 사용가능한 무소울 1을 생성합니다. / 상성카드 : 여름의티니아 / 상성효과 / 여름의티니아 → 해변의티니아 : AP/HP+1, 코인+10% / 해변의티니아 → 여름의티니아 : AP/HP+1, 코인+10%
- 특수기술: 쿨섬머
- 현재 줄(검토 대상):
  - r1 | 무소울 한개를 자신의 속성에 따른 유소울 1개로 영구히 교체 | on_attack | AP≥1 | ∅ | ally_hand_all | convert_soul | from=무소울;to=자신의 속성 유소울;count=1 | permanent | medium | 아군 핸드 유닛 전체에 적용

### X07437 | 여름의플로라 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 마일리지상점이동 / 핫섬머(방어기술) / 자신 파괴시 적 남은 소울만큼의 유지턴을 지니는 열사상태를 적 핸드유닛 전체에게 부여 / 상성카드 : 해변의플로라 / 상성효과 / 여름의플로라 → 해변의플로라 : AP/HP+1, 코인+10% / 해변의플로라 → 여름의플로라 : AP/HP+1, 코인+10% / ※ 2009년 여름 대박 부스터 이벤트 카드.
- 특수기술: 핫섬머
- 현재 줄(검토 대상):
  - r1 | 자신 파괴시 적 남은 소울만큼의 유지턴을 지니는 열사상태를 적 핸드유닛 전체에게 부여 | on_destroy | 자신 파괴 | ∅ | enemy_player | apply_status | status=열사상태;duration=적 남은 소울 수 | n_turns:1 | medium | 적 핸드 유닛 전체 대상; 플레이어 핸드 영역으로 지정; 기간정리1210:Q1

### X07438 | 해변의플로라 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 마일리지상점이동 / 쿨섬머(공격기술) / AP 1이상 공격시, 아군 핸드 유닛 전체는 무소울 한개를 자신의 속성에 따른 유소울 1개로 영구히 교체 / 1차 강화 유닛 특징 / 1차 강화 카드는 핸드에서 소각장으로 버릴 경우 사용가능한 무소울 1을 생성합니다. / 상성카드 : 여름의플로라 / 상성효과 / 여름의플로라 → 해변의플로라 : AP/HP+1, 코인+10% / 해변의플로라 → 여름의플로라 : AP/HP+1, 코인+10%
- 특수기술: 쿨섬머
- 현재 줄(검토 대상):
  - r1 | 무소울 한개를 자신의 속성에 따른 유소울 1개로 영구히 교체 | on_attack | AP≥1 | ∅ | ally_hand_all | convert_soul | from=무소울;to=자신의 속성 유소울;count=1 | permanent | medium | 아군 핸드 유닛 전체에 적용

### X07439 | 여름의엘리온 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 마일리지상점이동 / 핫섬머(방어기술) / 자신 파괴시 적 남은 소울만큼의 유지턴을 지니는 열사상태를 적 핸드유닛 전체에게 부여 / 상성카드 : 해변의엘리온 / 상성효과 / 여름의엘리온 → 해변의엘리온 : AP/HP+1, DC-1 / 해변의엘리온 → 여름의엘리온 : AP/HP+1, DC-1 / ※ 2009년 여름 대박 부스터 이벤트 카드.
- 특수기술: 핫섬머
- 현재 줄(검토 대상):
  - r1 | 자신 파괴시 적 남은 소울만큼의 유지턴을 지니는 열사상태를 적 핸드유닛 전체에게 부여 | on_destroy | 자신 파괴 | ∅ | enemy_player | apply_status | status=열사상태;duration=적 남은 소울 수 | n_turns:1 | medium | 적 핸드 유닛 전체 대상; 플레이어 핸드 영역으로 지정; 기간정리1210:Q1

### X07440 | 해변의엘리온 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 마일리지상점이동 / 쿨섬머(공격기술) / AP 1이상 공격시, 아군 핸드 유닛 전체는 무소울 한개를 자신의 속성에 따른 유소울 1개로 영구히 교체 / 1차 강화 유닛 특징 / 1차 강화 카드는 핸드에서 소각장으로 버릴 경우 사용가능한 무소울 1을 생성합니다. / 상성카드 : 여름의엘리온 / 상성효과 / 여름의엘리온 → 해변의엘리온 : AP/HP+1, DC-1 / 해변의엘리온 → 여름의엘리온 : AP/HP+1, DC-1
- 특수기술: 쿨섬머
- 현재 줄(검토 대상):
  - r1 | 무소울 한개를 자신의 속성에 따른 유소울 1개로 영구히 교체 | on_attack | AP≥1 | ∅ | ally_hand_all | convert_soul | from=무소울;to=자신의 속성 유소울;count=1 | permanent | medium | 아군 핸드 유닛 전체에 적용

### X07441 | 데저트이글 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 방어이용 / AP1 이상으로 공격시 상대의 DP를 자신의 AP에 더해 HP를 직접 공격한다. / 소환시 훈련상태가 무한턴 부여. / 훈련상태 : 아군 필드 훈련 상태가 부여된 유닛수만큼 공방체 +1 / 데저트이글 카드는 스토리모드에서 데저트이글의 퀘스트 "극한의상황"을 완료하면 받을 수 있습니다. / "극한의상황" 퀘스트는 패러키트의 퀘스트 "죽어! 죽어버리라고!" 퀘스트를 완료하면 받을 수 있습니다.
- 특수기술: 방어이용
- 현재 줄(검토 대상):
  - r1 | 상대의 DP를 자신의 AP에 더해 | on_attack | AP≥1 | ∅ | self | set_attack_power | attack_power=AP+상대 DP | this_attack | medium | 공격력 산식
  - r2 | HP를 직접 공격한다. | on_attack | AP≥1 | ∅ | opponent | ignore_dp | ∅ | this_attack | high | DP를 무시하고 HP 직접 공격
