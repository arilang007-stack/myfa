# REVIEW_057 — 효과 29개 재검수 (X02602 ~ X02634, 종류: 아이템)

이 작업은 **이미 만들어진 효과 표를 원문과 다시 대조해 틀린 곳을 찾는 일**이다. 새로 분류하는 일이 아니다. 이전 맥락은 없다고 생각하고 아래 순서를 **번호대로** 따른다.

## 순서
1. **`data/effects/review/REVIEW_RULES.md`를 끝까지 읽는다.** 판정 기준·오류 유형·출력 형식이 거기 있다. (읽지 않고 시작하면 결과를 쓸 수 없다.)
2. **`data/effects/orders/LITE_RULES.md`를 끝까지 읽는다.** 허용 값(trigger/target/operation/duration)과 확정 규칙이 거기 있다.
3. 이 파일 아래의 ID 블록을 **위에서부터 하나씩** 읽는다. 블록마다 REVIEW_RULES 3장의 순서(원문 조각 나누기 → 조각마다 대응 줄 찾기 → 줄 점검 → 판정)를 **실제로 수행**한다. 코드·키워드 검색으로 자동 판정하지 않는다.
4. ID마다 판정 한 줄을 `data/effects/review/results/REVIEW_057_verdict.csv`에 쓴다 (OK / FIX / ASK).
5. FIX인 ID는 **그 ID의 줄 전체를 고친 버전**으로 `data/effects/review/results/REVIEW_057_fixrows.csv`에 쓴다 (12열 표준 형식, REVIEW_RULES 6장).
6. 제출 전에 REVIEW_RULES 8장의 자체 점검을 한다.
7. `data/effects/PROGRESS.md` 맨 아래에 한 줄 추가하고, 작업 브랜치 `chatgpt-workspace`에만 저장한다(`main`은 읽기 전용). 그다음 **멈추고** 보고한다. 다음 주문서는 사용자가 지시할 때만 시작한다.

- 결과 파일 1: `data/effects/review/results/REVIEW_057_verdict.csv`
- 결과 파일 2: `data/effects/review/results/REVIEW_057_fixrows.csv` (FIX가 하나도 없으면 헤더만 있는 파일)
- 보고 형식(한 줄): `REVIEW_057 완료. ID 29/29, OK a / FIX b / ASK c, 불확실: X0….`
- 이 파일에 있는 ID만 다룬다. 다른 ID·다른 파일의 내용을 가져와 섞지 않는다.

## 줄 표기법
현재 줄은 `r번호 | source_span | trigger | condition | cost | target | operation | value | duration | confidence | note` 순서다. `∅`는 빈칸이다. 원문의 `/`는 카드 위 줄바꿈 자리이므로 문장을 이어서 읽는다.

---

### X02602 | 솔방울 | 아이템 | 카드 1장
- 효과문: +1 / 0 / +2 / ※ 아이템 빌드업(하급 연합상태) / 장착시, 장착한 유닛에게 하급 연 / 합 상태를 2턴간 부여한다.
- 능력_규칙설명: ▶ 하급 연합 상태 : 아군 필드의 동일한 능력 유닛 수만큼 자신의 공체 증가(자신 미포함)
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +1 / 0 / +2 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+1;dp=0;hp=+2 | while_equipped | high | ∅
  - r2 | 장착시, 장착한 유닛에게 하급 연 / 합 상태를 2턴간 부여한다. | on_equip | ∅ | ∅ | equipped_unit | apply_status | status=하급 연합 | n_turns:2 | high | ∅
  - r3 | 동일한 능력 유닛 수만큼 자신의 공체 증가(자신 미포함) | on_status_start | 하급 연합 상태 유지 중 | ∅ | self | modify_stats | ap=+(동일 능력 아군 유닛 수);hp=+(동일 능력 아군 유닛 수) | n_turns:2 | medium | ∅

### X02603 | 톱니바퀴 | 아이템 | 카드 1장
- 효과문: +3 / +1 / -1 / ※ 아이템 빌드업(하급 연합상태) / 장착시, 장착한 유닛에게 하급 연 / 합 상태를 2턴간 부여한다.
- 능력_규칙설명: ▶ 하급 연합 상태 : 아군 필드의 동일한 능력 유닛 수만큼 자신의 공체 증가(자신 미포함)
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +3 / +1 / -1 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+3;dp=+1;hp=-1 | while_equipped | high | ∅
  - r2 | 장착시, 장착한 유닛에게 하급 연 / 합 상태를 2턴간 부여한다. | on_equip | ∅ | ∅ | equipped_unit | apply_status | status=하급 연합 | n_turns:2 | high | ∅
  - r3 | 동일한 능력 유닛 수만큼 자신의 공체 증가(자신 미포함) | on_status_start | 하급 연합 상태 유지 중 | ∅ | self | modify_stats | ap=+(동일 능력 아군 유닛 수);hp=+(동일 능력 아군 유닛 수) | n_turns:2 | medium | ∅

### X02604 | 나무삽 | 아이템 | 카드 1장
- 효과문: 0 / +1 / 0 +10% / ※ 아이템 빌드업(하급 연합상태) / 장착시, 장착한 유닛에게 하급 연 / 합 상태를 2턴간 부여한다.
- 능력_규칙설명: ▶ 하급 연합 상태 : 아군 필드의 동일한 능력 유닛 수만큼 자신의 공체 증가(자신 미포함)
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 0 / +1 / 0 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=0;dp=+1;hp=0 | while_equipped | high | ∅
  - r2 | +10% | passive | ∅ | ∅ | equipped_unit | modify_coin | coin_rate=+10% | while_equipped | medium | ∅
  - r3 | 장착시, 장착한 유닛에게 하급 연 / 합 상태를 2턴간 부여한다. | on_equip | ∅ | ∅ | equipped_unit | apply_status | status=하급 연합 | n_turns:2 | high | ∅
  - r4 | 동일한 능력 유닛 수만큼 자신의 공체 증가(자신 미포함) | on_status_start | 하급 연합 상태 유지 중 | ∅ | self | modify_stats | ap=+(동일 능력 아군 유닛 수);hp=+(동일 능력 아군 유닛 수) | n_turns:2 | medium | ∅

### X02605 | 고관의가마 | 아이템 | 카드 1장
- 효과문: +3 / 0 / 0 +5% / ※ 아이템 빌드업(하급 연합상태) / 장착시, 장착한 유닛에게 하급 연 / 합 상태를 2턴간 부여한다.
- 능력_규칙설명: ▶ 하급 연합 상태 : 아군 필드의 동일한 능력 유닛 수만큼 자신의 공체 증가(자신 미포함)
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +3 / 0 / 0 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+3;dp=0;hp=0 | while_equipped | high | ∅
  - r2 | +5% | passive | ∅ | ∅ | equipped_unit | modify_coin | coin_rate=+5% | while_equipped | medium | ∅
  - r3 | 장착시, 장착한 유닛에게 하급 연 / 합 상태를 2턴간 부여한다. | on_equip | ∅ | ∅ | equipped_unit | apply_status | status=하급 연합 | n_turns:2 | high | ∅
  - r4 | 동일한 능력 유닛 수만큼 자신의 공체 증가(자신 미포함) | on_status_start | 하급 연합 상태 유지 중 | ∅ | self | modify_stats | ap=+(동일 능력 아군 유닛 수);hp=+(동일 능력 아군 유닛 수) | n_turns:2 | medium | ∅

### X02607 | 트윈완드 | 아이템 | 카드 1장
- 효과문: 0 / 0 / +1 / 화염공격기술/워터프리즈
- 능력_규칙설명: ★ 화염공격 : AP 1 이상으로 공격시 상대는 DP-1, HP-1 (DP에 막힐 시 무효).. / ★ 워터프리즈 : 자신 파괴시, 적군 유니트 중 행동가능상태인 유닛 1을 행동불능 상태로 만든다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 0 / 0 / +1 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=0;dp=0;hp=+1 | while_equipped | high | ∅
  - r2 | 화염공격 : AP 1 이상으로 공격시 상대는 DP-1, HP-1 (DP에 막힐 시 무효) | on_attack | AP ≥ 1; DP에 막히지 않음 | ∅ | opponent | modify_stats | dp=-1;hp=-1 | n_turns:1 | high | DP에 막히면 효과 무효
  - r3 | 워터프리즈 : 자신 파괴시, 적군 유니트 중 행동가능상태인 유닛 1을 행동불능 상태로 만든다 | on_destroy | 적군 행동가능 유닛 존재 | ∅ | enemy_field_unit_1 | apply_status | status=행동불능 | n_turns:1 | medium | 앞쪽 행동가능 적 유닛 1개로 해석

### X02608 | 선셋플라워 | 아이템 | 카드 1장
- 효과문: +1 / 0 / +2 / ※ 아이템 빌드업(듀얼오라) / 장착시, 장착시킨 유닛에게 즉시 / 발동하는 듀얼 오라 능력을 부여.
- 능력_규칙설명: 마일리지상점이동 / ▶ 듀얼 오라 : 듀얼 오라를 보유한 유닛을 제외한 아군 필드 듀얼 유닛 전체 AP/DP/HP +1 / ▶ 해당 빌드업은 유닛의 특수값을 바꾸며, 3,4,5,6차강화나 다른 오라를 덮어씌웁니다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +1 / 0 / +2 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+1;dp=0;hp=+2 | while_equipped | high | ∅
  - r2 | 장착시킨 유닛에게 즉시 / 발동하는 듀얼 오라 능력을 부여. | on_equip | ∅ | ∅ | equipped_unit | grant_skill | skill=듀얼 오라 | instant | high | ∅
  - r3 | 듀얼 오라를 보유한 유닛을 제외한 아군 필드 듀얼 유닛 전체 AP/DP/HP +1 | on_equip | 듀얼 오라 발동 | ∅ | all_allies | modify_stats | ap=+1;dp=+1;hp=+1;filter=듀얼 유닛;exclude=듀얼 오라 보유 유닛 | instant | medium | 아이템 빌드업 오라 효과; 유닛 특수값을 변경하며 3~6차 강화 또는 다른 오라를 덮어씌움

### X02612 | 마법의트럼프 | 아이템 | 카드 1장
- 효과문: 0 / 0 / +2 / 카드배리어
- 능력_규칙설명: ★ 카드배리어 : 방어시, 자신의 AP 또는 HP 수치가 아군핸드 카드수와 일치시, 그 수의 절반(올림)만큼 AP,HP 증가 후 데미지 받는다
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 0 / 0 / +2 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=0;dp=0;hp=+2 | while_equipped | high | ∅
  - r2 | 카드배리어 | passive | ∅ | ∅ | equipped_unit | grant_skill | skill=카드배리어 | while_equipped | high | ∅
  - r3 | 카드배리어 : 방어시, 자신의 AP 또는 HP 수치가 아군핸드 카드수와 일치시, 그 수의 절반(올림)만큼 AP,HP 증가 | on_defend | AP 또는 HP가 아군 핸드 카드 수와 일치 | ∅ | self | modify_stats | ap=+(일치 수/2 올림);hp=+(일치 수/2 올림) | this_attack | medium | 데미지 수령 전 일시 증가. AP와 HP 중 어느 조건 값이 쓰이는지, 둘 다 동시 적용인지 불명확

### X02613 | 용의보주 | 아이템 | 카드 1장
- 효과문: +1 / +1 / +1 +C1
- 능력_규칙설명: 마일리지상점이동 / ▶ [용사의습격] 마법과 [용의보주] 아이템은 각각 추후 발매될 레전드 유닛의 재료로 사용될 예정입니다. (용사의습격 + 용의보주 → 이웨브 또는 베르티에)
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +1 / +1 / +1 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+1;dp=+1;hp=+1 | while_equipped | high | ∅
  - r2 | +C1 | passive | ∅ | ∅ | equipped_unit | other | coin=+1 | while_equipped | medium | C의 정확한 자원 의미는 미확정
  - r3 | 마일리지상점이동 | passive | ∅ | ∅ | self | none | ∅ | instant | high | 획득처 안내; 기간정리1210:R4b

### X02614 | 다크소드 | 아이템 | 카드 1장
- 효과문: +2 / -1 / +3 -10% / ※ 아이템 빌드업(검의부름 상태) / 장착시, 장착한 유닛이 덱포인트 / 25 이하 에피소드 유닛이면 검의 / 부름 상태를 2턴간 부여한다.
- 능력_규칙설명: ◈ 아이템빌드업 : 장착시 검의부름 상태를 2턴간 부여. / ★ 검의부름 상태 : 상태 해제시, 상태가 부여된 유닛의 속성에 따라 아군 필드 빈공간에 2레벨 유닛을 소환한다.암흑 : 데모닉나이트.불 : 자일.물 : 블루맨.숲 : 킬러픽시.금속 : 전장의광전사.대지 : 오크.빛 : 선더스피어맨
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +2 / -1 / +3 -10% | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+2;dp=-1;hp=+3 | while_equipped | medium | 수치와 코인율을 별도 동작으로 나눌 source span 경계가 모호해 원문 수치 묶음 유지
  - r2 | -10% | passive | ∅ | ∅ | equipped_unit | modify_coin | coin_rate=-10% | while_equipped | medium | ∅
  - r3 | 장착시, 장착한 유닛이 덱포인트 / 25 이하 에피소드 유닛이면 검의 / 부름 상태를 2턴간 부여한다 | on_equip | 덱포인트 25 이하 에피소드 유닛 | ∅ | equipped_unit | apply_status | status=검의부름 | n_turns:2 | high | ∅
  - r4 | 상태 해제시, 상태가 부여된 유닛의 속성에 따라 아군 필드 빈공간에 2레벨 유닛을 소환한다 | on_status_end | 검의부름 상태 해제 | ∅ | ally_empty_slot | create_card | level=2;unit_by_attribute=암흑:데모닉나이트;불:자일;물:블루맨;숲:킬러픽시;금속:전장의광전사;대지:오크;빛:선더스피어맨 | instant | medium | 속성별 소환 유닛은 해당 카드의 능력 규칙 설명에 명시됨

### X02615 | 파이어소드 | 아이템 | 카드 1장
- 효과문: =8 / +1 / 0 / ※ 아이템 빌드업(검의부름 상태) / 장착시, 장착한 유닛이 덱포인트 / 25 이하 에피소드 유닛이면 검의 / 부름 상태를 2턴간 부여한다.
- 능력_규칙설명: ◈ 아이템빌드업 : 장착시 검의부름 상태를 2턴간 부여. / ★ 검의부름 상태 : 상태 해제시, 상태가 부여된 유닛의 속성에 따라 아군 필드 빈공간에 2레벨 유닛을 소환한다.암흑 : 데모닉나이트.불 : 자일.물 : 블루맨.숲 : 킬러픽시.금속 : 전장의광전사.대지 : 오크.빛 : 선더스피어맨
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | =8 / +1 / 0 | passive | ∅ | ∅ | equipped_unit | set_stats | ap=8;hp=0 | while_equipped | high | ∅
  - r2 | =8 / +1 / 0 | passive | ∅ | ∅ | equipped_unit | modify_stats | dp=+1 | while_equipped | high | ∅
  - r3 | 장착시, 장착한 유닛이 덱포인트 / 25 이하 에피소드 유닛이면 검의 / 부름 상태를 2턴간 부여한다 | on_equip | 덱포인트 25 이하 에피소드 유닛 | ∅ | equipped_unit | apply_status | status=검의부름 | n_turns:2 | high | ∅
  - r4 | 상태 해제시, 상태가 부여된 유닛의 속성에 따라 아군 필드 빈공간에 2레벨 유닛을 소환한다 | on_status_end | 검의부름 상태 해제 | ∅ | ally_empty_slot | create_card | level=2;unit_by_attribute=암흑:데모닉나이트;불:자일;물:블루맨;숲:킬러픽시;금속:전장의광전사;대지:오크;빛:선더스피어맨 | instant | medium | 속성별 소환 유닛은 해당 카드의 능력 규칙 설명에 명시됨

### X02616 | 파이레트소드 | 아이템 | 카드 1장
- 효과문: +3 / +1 / 0 DC+1 / ※ 아이템 빌드업(검의부름 상태) / 장착시, 장착한 유닛이 덱포인트 / 25 이하 에피소드 유닛이면 검의 / 부름 상태를 2턴간 부여한다.
- 능력_규칙설명: ◈ 아이템빌드업 : 장착시 검의부름 상태를 2턴간 부여. / ★ 검의부름 상태 : 상태 해제시, 상태가 부여된 유닛의 속성에 따라 아군 필드 빈공간에 2레벨 유닛을 소환한다.암흑 : 데모닉나이트.불 : 자일.물 : 블루맨.숲 : 킬러픽시.금속 : 전장의광전사.대지 : 오크.빛 : 선더스피어맨
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +3 / +1 / 0 DC+1 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+3;dp=+1;hp=0 | while_equipped | low | 수치줄과 DC+1이 한 덩어리로 기록되어 자원 표기 의미 미확정
  - r2 | DC+1 | passive | ∅ | ∅ | equipped_unit | modify_coin | dp_coin=+1 | while_equipped | medium | DC 표기 의미 미확정; C/AC/DC/HC=코인 계열(사용자 확인 12-10)
  - r3 | 장착시, 장착한 유닛이 덱포인트 / 25 이하 에피소드 유닛이면 검의 / 부름 상태를 2턴간 부여한다 | on_equip | 덱포인트 25 이하 에피소드 유닛 | ∅ | equipped_unit | other | status=검의부름 | n_turns:2 | high | C/AC/DC 표기 의미 미확정
  - r4 | 상태 해제시, 상태가 부여된 유닛의 속성에 따라 아군 필드 빈공간에 2레벨 유닛을 소환한다 | on_status_end | 검의부름 상태 해제 | ∅ | ally_empty_slot | create_card | level=2;unit_by_attribute=암흑:데모닉나이트;불:자일;물:블루맨;숲:킬러픽시;금속:전장의광전사;대지:오크;빛:선더스피어맨 | instant | medium | 속성별 소환 유닛은 해당 카드의 능력 규칙 설명에 명시됨

### X02617 | 에메랄드소드 | 아이템 | 카드 1장
- 효과문: +2 / +1 / +1 +10% / ※ 아이템 빌드업(검의부름 상태) / 장착시, 장착한 유닛이 덱포인트 / 25 이하 에피소드 유닛이면 검의 / 부름 상태를 2턴간 부여한다.
- 능력_규칙설명: ◈ 아이템빌드업 : 장착시 검의부름 상태를 2턴간 부여. / ★ 검의부름 상태 : 상태 해제시, 상태가 부여된 유닛의 속성에 따라 아군 필드 빈공간에 2레벨 유닛을 소환한다.암흑 : 데모닉나이트.불 : 자일.물 : 블루맨.숲 : 킬러픽시.금속 : 전장의광전사.대지 : 오크.빛 : 선더스피어맨
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +2 / +1 / +1 +10% | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+2;dp=+1;hp=+1 | while_equipped | medium | 수치줄과 코인율의 분리 span 경계가 불명확해 묶음 기록
  - r2 | +10% | passive | ∅ | ∅ | equipped_unit | modify_coin | coin_rate=+10% | while_equipped | medium | ∅
  - r3 | 장착시, 장착한 유닛이 덱포인트 / 25 이하 에피소드 유닛이면 검의 / 부름 상태를 2턴간 부여한다 | on_equip | 덱포인트 25 이하 에피소드 유닛 | ∅ | equipped_unit | apply_status | status=검의부름 | n_turns:2 | high | ∅
  - r4 | 상태 해제시, 상태가 부여된 유닛의 속성에 따라 아군 필드 빈공간에 2레벨 유닛을 소환한다 | on_status_end | 검의부름 상태 해제 | ∅ | ally_empty_slot | create_card | level=2;unit_by_attribute=암흑:데모닉나이트;불:자일;물:블루맨;숲:킬러픽시;금속:전장의광전사;대지:오크;빛:선더스피어맨 | instant | medium | 속성별 소환 유닛은 해당 카드의 능력 규칙 설명에 명시됨

### X02618 | 실버소드 | 아이템 | 카드 1장
- 효과문: ▲7 / 0 / +1 / ※ 아이템 빌드업(검의부름 상태) / 장착시, 장착한 유닛이 덱포인트 / 25 이하 에피소드 유닛이면 검의 / 부름 상태를 2턴간 부여한다.
- 능력_규칙설명: ◈ 아이템빌드업 : 장착시 검의부름 상태를 2턴간 부여. / ★ 검의부름 상태 : 상태 해제시, 상태가 부여된 유닛의 속성에 따라 아군 필드 빈공간에 2레벨 유닛을 소환한다.암흑 : 데모닉나이트.불 : 자일.물 : 블루맨.숲 : 킬러픽시.금속 : 전장의광전사.대지 : 오크.빛 : 선더스피어맨
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | ▲7 / 0 / +1 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=▲7;dp=0;hp=+1 | while_equipped | medium | AP 상향 고정 기호
  - r2 | 장착시, 장착한 유닛이 덱포인트 / 25 이하 에피소드 유닛이면 검의 / 부름 상태를 2턴간 부여한다 | on_equip | 덱포인트 25 이하 에피소드 유닛 | ∅ | equipped_unit | apply_status | status=검의부름 | n_turns:2 | high | ∅
  - r3 | 상태 해제시, 상태가 부여된 유닛의 속성에 따라 아군 필드 빈공간에 2레벨 유닛을 소환한다 | on_status_end | 검의부름 상태 해제 | ∅ | ally_empty_slot | create_card | level=2;unit_by_attribute=암흑:데모닉나이트;불:자일;물:블루맨;숲:킬러픽시;금속:전장의광전사;대지:오크;빛:선더스피어맨 | instant | medium | 속성별 소환 유닛은 해당 카드의 능력 규칙 설명에 명시됨

### X02619 | 데저트소드 | 아이템 | 카드 1장
- 효과문: +1 / ▲1 / 0 C+1 +5% / ※ 아이템 빌드업(검의부름 상태) / 장착시, 장착한 유닛이 덱포인트 / 25 이하 에피소드 유닛이면 검의 / 부름 상태를 2턴간 부여한다.
- 능력_규칙설명: ◈ 아이템빌드업 : 장착시 검의부름 상태를 2턴간 부여. / ★ 검의부름 상태 : 상태 해제시, 상태가 부여된 유닛의 속성에 따라 아군 필드 빈공간에 2레벨 유닛을 소환한다.암흑 : 데모닉나이트.불 : 자일.물 : 블루맨.숲 : 킬러픽시.금속 : 전장의광전사.대지 : 오크.빛 : 선더스피어맨
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +1 / ▲1 / 0 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+1;dp=▲1;hp=0 | while_equipped | medium | ∅
  - r2 | C+1 | passive | ∅ | ∅ | equipped_unit | modify_coin | coin=+1 | while_equipped | medium | C 표기 의미 미확정; C/AC/DC/HC=코인 계열(사용자 확인 12-10)
  - r3 | +5% | passive | ∅ | ∅ | equipped_unit | modify_coin | coin_rate=+5% | while_equipped | medium | ∅
  - r4 | 장착시, 장착한 유닛이 덱포인트 / 25 이하 에피소드 유닛이면 검의 / 부름 상태를 2턴간 부여한다 | on_equip | 덱포인트 25 이하 에피소드 유닛 | ∅ | equipped_unit | apply_status | status=검의부름 | n_turns:2 | high | ∅
  - r5 | 상태 해제시, 상태가 부여된 유닛의 속성에 따라 아군 필드 빈공간에 2레벨 유닛을 소환한다 | on_status_end | 검의부름 상태 해제 | ∅ | ally_empty_slot | create_card | level=2;unit_by_attribute=암흑:데모닉나이트;불:자일;물:블루맨;숲:킬러픽시;금속:전장의광전사;대지:오크;빛:선더스피어맨 | instant | medium | 속성별 소환 유닛은 해당 카드의 능력 규칙 설명에 명시됨

### X02620 | 라이트닝소드 | 아이템 | 카드 1장
- 효과문: +1 / +1 / +1 AC+1 / ※ 아이템 빌드업(검의부름 상태) / 장착시, 장착한 유닛이 덱포인트 / 25 이하 에피소드 유닛이면 검의 / 부름 상태를 2턴간 부여한다.
- 능력_규칙설명: ◈ 아이템빌드업 : 장착시 검의부름 상태를 2턴간 부여. / ★ 검의부름 상태 : 상태 해제시, 상태가 부여된 유닛의 속성에 따라 아군 필드 빈공간에 2레벨 유닛을 소환한다.암흑 : 데모닉나이트.불 : 자일.물 : 블루맨.숲 : 킬러픽시.금속 : 전장의광전사.대지 : 오크.빛 : 선더스피어맨
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +1 / +1 / +1 AC+1 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+1;dp=+1;hp=+1 | while_equipped | low | AC 표기 의미 미확정
  - r2 | AC+1 | passive | ∅ | ∅ | equipped_unit | modify_coin | ap_coin=+1 | while_equipped | medium | AC 표기 의미 미확정; C/AC/DC/HC=코인 계열(사용자 확인 12-10)
  - r3 | 장착시, 장착한 유닛이 덱포인트 / 25 이하 에피소드 유닛이면 검의 / 부름 상태를 2턴간 부여한다 | on_equip | 덱포인트 25 이하 에피소드 유닛 | ∅ | equipped_unit | apply_status | status=검의부름 | n_turns:2 | high | ∅
  - r4 | 상태 해제시, 상태가 부여된 유닛의 속성에 따라 아군 필드 빈공간에 2레벨 유닛을 소환한다 | on_status_end | 검의부름 상태 해제 | ∅ | ally_empty_slot | create_card | level=2;unit=속성별 지정 유닛 | instant | medium | ∅

### X02621 | 콤팩트파우더 | 아이템 | 카드 1장
- 효과문: +2 / 0 / +1 / ※ 다크로어 소속 유닛 장착시 / 하향, 고정기호를 영구제거한 후 / 클랜 상태를 3턴간 부여한다.
- 능력_규칙설명: ◈ 아이템빌드업 : 장착시 하향, 고정 기호를 영구 제거 후 클랜상태 3턴 부여. / ★ 클랜상태 : 아군 필드, 핸드 유닛 중 자신과 같은 소속의 유닛 수에 따라 공방체 증가 (자신도 숫자에 포함).유닛1 : AP+1.유닛2 : AP+1, HP+1.유닛3 : AP+1, DP+1, HP+1.유닛4 : AP+2, DP+1, HP+1.유닛5 : AP+2, DP+1, HP+2.유닛6 : AP+2, DP+2, HP+2.유닛7 : AP+3, DP+2, HP+2.유닛8 : AP+3, DP+2, HP+3.유닛9 : AP+3, DP+3, HP+3.유닛10 : AP+4, DP+3, HP+3.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +2 / 0 / +1 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+2;dp=0;hp=+1 | while_equipped | high | ∅
  - r2 | 하향, 고정기호를 영구제거한 후 | on_equip | 다크로어 소속 유닛 장착시 | ∅ | equipped_unit | remove_symbol | symbols=▼,★ | permanent | high | ∅
  - r3 | 클랜 상태를 3턴간 부여한다 | on_equip | 다크로어 소속 유닛 장착시 | ∅ | equipped_unit | apply_status | status=클랜 | n_turns:3 | high | ∅
  - r4 | 아군 필드, 핸드 유닛 중 자신과 같은 소속의 유닛 수에 따라 공방체 증가 | on_status_start | 클랜 상태 유지 중 | ∅ | self | modify_stats | count=1:ap+1;count=2:ap+1,hp+1;count=3:ap+1,dp+1,hp+1;count=4:ap+2,dp+1,hp+1;count=5:ap+2,dp+1,hp+2;count=6:ap+2,dp+2,hp+2;count=7:ap+3,dp+2,hp+2;count=8:ap+3,dp+2,hp+3;count=9:ap+3,dp+3,hp+3;count=10:ap+4,dp+3,hp+3 | n_turns:3 | medium | 자신 포함; 단계별 수치는 규칙 설명에 기재; 유닛 수 변화에 따른 재계산 시점은 원문 미기재

### X02622 | 소녀의이어링 | 아이템 | 카드 1장
- 효과문: +2 / 0 / +1 / ※ 연합국 소속인 유닛이 장착시 / 하향, 고정기호를 영구제거한 후 / 클랜 상태를 3턴간 부여한다.
- 능력_규칙설명: ◈ 아이템빌드업 : 장착시 하향, 고정 기호를 영구 제거 후 클랜상태 3턴 부여. / ★ 클랜상태 : 아군 필드, 핸드 유닛 중 자신과 같은 소속의 유닛 수에 따라 공방체 증가 (자신도 숫자에 포함).유닛1 : AP+1.유닛2 : AP+1, HP+1.유닛3 : AP+1, DP+1, HP+1.유닛4 : AP+2, DP+1, HP+1.유닛5 : AP+2, DP+1, HP+2.유닛6 : AP+2, DP+2, HP+2.유닛7 : AP+3, DP+2, HP+2.유닛8 : AP+3, DP+2, HP+3.유닛9 : AP+3, DP+3, HP+3.유닛10 : AP+4, DP+3, HP+3.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +2 / 0 / +1 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+2;dp=0;hp=+1 | while_equipped | high | ∅
  - r2 | 하향, 고정기호를 영구제거한 후 | on_equip | 연합국 소속 유닛 장착시 | ∅ | equipped_unit | remove_symbol | symbols=▼,★ | permanent | high | ∅
  - r3 | 클랜 상태를 3턴간 부여한다 | on_equip | 연합국 소속 유닛 장착시 | ∅ | equipped_unit | apply_status | status=클랜 | n_turns:3 | high | ∅
  - r4 | 아군 필드, 핸드 유닛 중 자신과 같은 소속의 유닛 수에 따라 공방체 증가 | on_status_start | 클랜 상태 유지 중 | ∅ | self | modify_stats | count=1:ap+1;count=2:ap+1,hp+1;count=3:ap+1,dp+1,hp+1;count=4:ap+2,dp+1,hp+1;count=5:ap+2,dp+1,hp+2;count=6:ap+2,dp+2,hp+2;count=7:ap+3,dp+2,hp+2;count=8:ap+3,dp+2,hp+3;count=9:ap+3,dp+3,hp+3;count=10:ap+4,dp+3,hp+3 | n_turns:3 | medium | 자신 포함; 유닛 수 변화에 따른 재계산 시점은 원문 미기재

### X02623 | 탈렌티움세검 | 아이템 | 카드 1장
- 효과문: +2 / 0 / +1 / ※ 크록스교국 소속 유닛 장착시 / 하향, 고정기호를 영구제거한 후 / 클랜 상태를 3턴간 부여한다.
- 능력_규칙설명: ◈ 아이템빌드업 : 장착시 하향, 고정 기호를 영구 제거 후 클랜상태 3턴 부여. / ★ 클랜상태 : 아군 필드, 핸드 유닛 중 자신과 같은 소속의 유닛 수에 따라 공방체 증가 (자신도 숫자에 포함).유닛1 : AP+1.유닛2 : AP+1, HP+1.유닛3 : AP+1, DP+1, HP+1.유닛4 : AP+2, DP+1, HP+1.유닛5 : AP+2, DP+1, HP+2.유닛6 : AP+2, DP+2, HP+2.유닛7 : AP+3, DP+2, HP+2.유닛8 : AP+3, DP+2, HP+3.유닛9 : AP+3, DP+3, HP+3.유닛10 : AP+4, DP+3, HP+3.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +2 / 0 / +1 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+2;dp=0;hp=+1 | while_equipped | high | ∅
  - r2 | 하향, 고정기호를 영구제거한 후 | on_equip | 크록스교국 소속 유닛 장착시 | ∅ | equipped_unit | remove_symbol | symbols=▼,★ | permanent | high | ∅
  - r3 | 클랜 상태를 3턴간 부여한다 | on_equip | 크록스교국 소속 유닛 장착시 | ∅ | equipped_unit | apply_status | status=클랜 | n_turns:3 | high | ∅
  - r4 | 아군 필드, 핸드 유닛 중 자신과 같은 소속의 유닛 수에 따라 공방체 증가 | on_status_start | 클랜 상태 유지 중 | ∅ | self | modify_stats | count=1:ap+1;count=2:ap+1,hp+1;count=3:ap+1,dp+1,hp+1;count=4:ap+2,dp+1,hp+1;count=5:ap+2,dp+1,hp+2;count=6:ap+2,dp+2,hp+2;count=7:ap+3,dp+2,hp+2;count=8:ap+3,dp+2,hp+3;count=9:ap+3,dp+3,hp+3;count=10:ap+4,dp+3,hp+3 | n_turns:3 | medium | 자신 포함; 유닛 수 변화에 따른 재계산 시점은 원문 미기재

### X02624 | 저주의목걸이 | 아이템 | 카드 1장
- 효과문: +1 / +1 / +1 -10% / ※ 클레제스츄악 소속 유닛 장착 / 시 하향, 고정기호를 영구제거한 / 후 클랜 상태를 3턴간 부여한다.
- 능력_규칙설명: ◈ 아이템빌드업 : 장착시 하향, 고정 기호를 영구 제거 후 클랜상태 3턴 부여. / ★ 클랜상태 : 아군 필드, 핸드 유닛 중 자신과 같은 소속의 유닛 수에 따라 공방체 증가 (자신도 숫자에 포함).유닛1 : AP+1.유닛2 : AP+1, HP+1.유닛3 : AP+1, DP+1, HP+1.유닛4 : AP+2, DP+1, HP+1.유닛5 : AP+2, DP+1, HP+2.유닛6 : AP+2, DP+2, HP+2.유닛7 : AP+3, DP+2, HP+2.유닛8 : AP+3, DP+2, HP+3.유닛9 : AP+3, DP+3, HP+3.유닛10 : AP+4, DP+3, HP+3.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +1 / +1 / +1 -10% | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+1;dp=+1;hp=+1 | while_equipped | medium | 능력치와 코인율을 분리할 source span 경계가 불명확
  - r2 | -10% | passive | ∅ | ∅ | equipped_unit | modify_coin | coin_rate=-10% | while_equipped | medium | ∅
  - r3 | 하향, 고정기호를 영구제거한 | on_equip | 클레제스츄악 소속 유닛 장착시 | ∅ | equipped_unit | remove_symbol | symbols=▼,★ | permanent | high | ∅
  - r4 | 후 클랜 상태를 3턴간 부여한다. | on_equip | 클레제스츄악 소속 유닛 장착시 | ∅ | equipped_unit | apply_status | status=클랜 | n_turns:3 | high | ∅
  - r5 | 아군 필드, 핸드 유닛 중 자신과 같은 소속의 유닛 수에 따라 공방체 증가 | on_status_start | 클랜 상태 유지 중 | ∅ | self | modify_stats | count=1:ap+1;count=2:ap+1,hp+1;count=3:ap+1,dp+1,hp+1;count=4:ap+2,dp+1,hp+1;count=5:ap+2,dp+1,hp+2;count=6:ap+2,dp+2,hp+2;count=7:ap+3,dp+2,hp+2;count=8:ap+3,dp+2,hp+3;count=9:ap+3,dp+3,hp+3;count=10:ap+4,dp+3,hp+3 | n_turns:3 | medium | 자신 포함; 유닛 수 변화에 따른 재계산 시점은 원문 미기재

### X02625 | 화염룡의심장 | 아이템 | 카드 1장
- 효과문: +2 / 0 / +2 DC-1 / ※ 드래곤 종족인 유닛이 장착시 / 하향, 고정기호를 영구제거한 후 / 스피시즈 상태를 3턴간 부여한다.
- 능력_규칙설명: ◈ 아이템빌드업 : 장착시 하향, 고정 기호를 영구 제거 후 스피시즈상태 3턴 부여. / ★ 스피시즈상태 : 아군 필드, 핸드 유닛 중 자신과 같은 종족의 유닛 수에 따라 공방체 증가 (자신도 숫자에 포함).유닛1 : AP+1.유닛2 : AP+1, HP+1.유닛3 : AP+1, DP+1, HP+1.유닛4 : AP+2, DP+1, HP+1.유닛5 : AP+2, DP+1, HP+2.유닛6 : AP+2, DP+2, HP+2.유닛7 : AP+3, DP+2, HP+2.유닛8 : AP+3, DP+2, HP+3.유닛9 : AP+3, DP+3, HP+3.유닛10 : AP+4, DP+3, HP+3.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +2 / 0 / +2 DC-1 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+2;dp=0;hp=+2 | while_equipped | low | DC 표기 의미 미확정
  - r2 | DC-1 | passive | ∅ | ∅ | equipped_unit | modify_coin | dp_coin=-1 | while_equipped | medium | DC 표기 의미 미확정; C/AC/DC/HC=코인 계열(사용자 확인 12-10)
  - r3 | 하향, 고정기호를 영구제거한 후 | on_equip | 드래곤 종족 유닛 장착시 | ∅ | equipped_unit | remove_symbol | symbols=▼,★ | permanent | high | ∅
  - r4 | 스피시즈 상태를 3턴간 부여한다 | on_equip | 드래곤 종족 유닛 장착시 | ∅ | equipped_unit | apply_status | status=스피시즈 | n_turns:3 | high | ∅
  - r5 | 아군 필드, 핸드 유닛 중 자신과 같은 종족의 유닛 수에 따라 공방체 증가 | on_status_start | 스피시즈 상태 유지 중 | ∅ | self | modify_stats | count=1:ap+1;count=2:ap+1,hp+1;count=3:ap+1,dp+1,hp+1;count=4:ap+2,dp+1,hp+1;count=5:ap+2,dp+1,hp+2;count=6:ap+2,dp+2,hp+2;count=7:ap+3,dp+2,hp+2;count=8:ap+3,dp+2,hp+3;count=9:ap+3,dp+3,hp+3;count=10:ap+4,dp+3,hp+3 | n_turns:3 | medium | 자신 포함; 유닛 수 변화에 따른 재계산 시점은 원문 미기재

### X02626 | 극락조화 | 아이템 | 카드 1장
- 효과문: +1 / +1 / +1 +10% / ※ 샤먼 소속인 유닛이 장착시 / 하향, 고정기호를 영구제거한 후 / 클랜 상태를 3턴간 부여한다.
- 능력_규칙설명: ◈ 아이템빌드업 : 장착시 하향, 고정 기호를 영구 제거 후 클랜상태 3턴 부여. / ★ 클랜상태 : 아군 필드, 핸드 유닛 중 자신과 같은 소속의 유닛 수에 따라 공방체 증가 (자신도 숫자에 포함).유닛1 : AP+1.유닛2 : AP+1, HP+1.유닛3 : AP+1, DP+1, HP+1.유닛4 : AP+2, DP+1, HP+1.유닛5 : AP+2, DP+1, HP+2.유닛6 : AP+2, DP+2, HP+2.유닛7 : AP+3, DP+2, HP+2.유닛8 : AP+3, DP+2, HP+3.유닛9 : AP+3, DP+3, HP+3.유닛10 : AP+4, DP+3, HP+3.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +1 / +1 / +1 +10% | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+1;dp=+1;hp=+1 | while_equipped | medium | ∅
  - r2 | +10% | passive | ∅ | ∅ | equipped_unit | modify_coin | coin_rate=+10% | while_equipped | medium | ∅
  - r3 | 하향, 고정기호를 영구제거한 후 | on_equip | 샤먼 소속 유닛 장착시 | ∅ | equipped_unit | remove_symbol | symbols=▼,★ | permanent | high | ∅
  - r4 | 클랜 상태를 3턴간 부여한다 | on_equip | 샤먼 소속 유닛 장착시 | ∅ | equipped_unit | apply_status | status=클랜 | n_turns:3 | high | ∅
  - r5 | 아군 필드, 핸드 유닛 중 자신과 같은 소속의 유닛 수에 따라 공방체 증가 | on_status_start | 클랜 상태 유지 중 | ∅ | self | modify_stats | count=1:ap+1;count=2:ap+1,hp+1;count=3:ap+1,dp+1,hp+1;count=4:ap+2,dp+1,hp+1;count=5:ap+2,dp+1,hp+2;count=6:ap+2,dp+2,hp+2;count=7:ap+3,dp+2,hp+2;count=8:ap+3,dp+2,hp+3;count=9:ap+3,dp+3,hp+3;count=10:ap+4,dp+3,hp+3 | n_turns:3 | medium | 자신 포함; 유닛 수 변화에 따른 재계산 시점은 원문 미기재

### X02627 | 담쟁이넝쿨 | 아이템 | 카드 1장
- 효과문: 0 / 0 / +3 HC+1 / ※ 머슈룸 종족인 유닛이 장착시 / 하향, 고정기호를 영구제거한 후 / 스피시즈 상태를 3턴간 부여한다.
- 능력_규칙설명: ◈ 아이템빌드업 : 장착시 하향, 고정 기호를 영구 제거 후 스피시즈상태 3턴 부여. / ★ 스피시즈상태 : 아군 필드, 핸드 유닛 중 자신과 같은 종족의 유닛 수에 따라 공방체 증가 (자신도 숫자에 포함).유닛1 : AP+1.유닛2 : AP+1, HP+1.유닛3 : AP+1, DP+1, HP+1.유닛4 : AP+2, DP+1, HP+1.유닛5 : AP+2, DP+1, HP+2.유닛6 : AP+2, DP+2, HP+2.유닛7 : AP+3, DP+2, HP+2.유닛8 : AP+3, DP+2, HP+3.유닛9 : AP+3, DP+3, HP+3.유닛10 : AP+4, DP+3, HP+3.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 0 / 0 / +3 HC+1 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=0;dp=0;hp=+3 | while_equipped | low | HC 표기 의미 미확정
  - r2 | HC+1 | passive | ∅ | ∅ | equipped_unit | modify_coin | hp_coin=+1 | while_equipped | medium | HC 표기 의미 미확정; C/AC/DC/HC=코인 계열(사용자 확인 12-10)
  - r3 | 하향, 고정기호를 영구제거한 후 | on_equip | 머슈룸 종족 유닛 장착시 | ∅ | equipped_unit | remove_symbol | symbols=▼,★ | permanent | high | ∅
  - r4 | 스피시즈 상태를 3턴간 부여한다 | on_equip | 머슈룸 종족 유닛 장착시 | ∅ | equipped_unit | apply_status | status=스피시즈 | n_turns:3 | high | ∅
  - r5 | 아군 필드, 핸드 유닛 중 자신과 같은 종족의 유닛 수에 따라 공방체 증가 | on_status_start | 스피시즈 상태 유지 중 | ∅ | self | modify_stats | count=1:ap+1;count=2:ap+1,hp+1;count=3:ap+1,dp+1,hp+1;count=4:ap+2,dp+1,hp+1;count=5:ap+2,dp+1,hp+2;count=6:ap+2,dp+2,hp+2;count=7:ap+3,dp+2,hp+2;count=8:ap+3,dp+2,hp+3;count=9:ap+3,dp+3,hp+3;count=10:ap+4,dp+3,hp+3 | n_turns:3 | medium | 자신 포함; 유닛 수 변화에 따른 재계산 시점은 원문 미기재

### X02628 | 매직로프 | 아이템 | 카드 1장
- 효과문: +3 / +1 / 0 AC+1 / ※ 칭고르 소속인 유닛이 장착시 / 하향, 고정기호를 영구제거한 후 / 클랜 상태를 3턴간 부여한다.
- 능력_규칙설명: ◈ 아이템빌드업 : 장착시 하향, 고정 기호를 영구 제거 후 클랜상태 3턴 부여. / ★ 클랜상태 : 아군 필드, 핸드 유닛 중 자신과 같은 소속의 유닛 수에 따라 공방체 증가 (자신도 숫자에 포함).유닛1 : AP+1.유닛2 : AP+1, HP+1.유닛3 : AP+1, DP+1, HP+1.유닛4 : AP+2, DP+1, HP+1.유닛5 : AP+2, DP+1, HP+2.유닛6 : AP+2, DP+2, HP+2.유닛7 : AP+3, DP+2, HP+2.유닛8 : AP+3, DP+2, HP+3.유닛9 : AP+3, DP+3, HP+3.유닛10 : AP+4, DP+3, HP+3.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +3 / +1 / 0 AC+1 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+3;dp=+1;hp=0 | while_equipped | low | AC 표기 의미 미확정
  - r2 | AC+1 | passive | ∅ | ∅ | equipped_unit | modify_coin | ap_coin=+1 | while_equipped | medium | AC 표기 의미 미확정; C/AC/DC/HC=코인 계열(사용자 확인 12-10)
  - r3 | 하향, 고정기호를 영구제거한 후 | on_equip | 칭고르 소속 유닛 장착시 | ∅ | equipped_unit | remove_symbol | symbols=▼,★ | permanent | high | ∅
  - r4 | 클랜 상태를 3턴간 부여한다 | on_equip | 칭고르 소속 유닛 장착시 | ∅ | equipped_unit | apply_status | status=클랜 | n_turns:3 | high | ∅
  - r5 | 아군 필드, 핸드 유닛 중 자신과 같은 소속의 유닛 수에 따라 공방체 증가 | on_status_start | 클랜 상태 유지 중 | ∅ | self | modify_stats | count=1:ap+1;count=2:ap+1,hp+1;count=3:ap+1,dp+1,hp+1;count=4:ap+2,dp+1,hp+1;count=5:ap+2,dp+1,hp+2;count=6:ap+2,dp+2,hp+2;count=7:ap+3,dp+2,hp+2;count=8:ap+3,dp+2,hp+3;count=9:ap+3,dp+3,hp+3;count=10:ap+4,dp+3,hp+3 | n_turns:3 | medium | 자신 포함; 유닛 수 변화에 따른 재계산 시점은 원문 미기재

### X02629 | 다짐의머리끈 | 아이템 | 카드 1장
- 효과문: +1 / +1 / +1 HC+1 / ※ 헬시리온 소속 유닛이 장착시 / 하향, 고정기호를 영구제거한 후 / 클랜 상태를 3턴간 부여한다.
- 능력_규칙설명: ◈ 아이템빌드업 : 장착시 하향, 고정 기호를 영구 제거 후 클랜상태 3턴 부여. / ★ 클랜상태 : 아군 필드, 핸드 유닛 중 자신과 같은 소속의 유닛 수에 따라 공방체 증가 (자신도 숫자에 포함).유닛1 : AP+1.유닛2 : AP+1, HP+1.유닛3 : AP+1, DP+1, HP+1.유닛4 : AP+2, DP+1, HP+1.유닛5 : AP+2, DP+1, HP+2.유닛6 : AP+2, DP+2, HP+2.유닛7 : AP+3, DP+2, HP+2.유닛8 : AP+3, DP+2, HP+3.유닛9 : AP+3, DP+3, HP+3.유닛10 : AP+4, DP+3, HP+3.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +1 / +1 / +1 HC+1 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+1;dp=+1;hp=+1 | while_equipped | low | HC 표기 의미 미확정
  - r2 | HC+1 | passive | ∅ | ∅ | equipped_unit | modify_coin | hp_coin=+1 | while_equipped | medium | HC 표기 의미 미확정; C/AC/DC/HC=코인 계열(사용자 확인 12-10)
  - r3 | 하향, 고정기호를 영구제거한 후 | on_equip | 헬시리온 소속 유닛 장착시 | ∅ | equipped_unit | remove_symbol | symbols=▼,★ | permanent | high | ∅
  - r4 | 클랜 상태를 3턴간 부여한다 | on_equip | 헬시리온 소속 유닛 장착시 | ∅ | equipped_unit | apply_status | status=클랜 | n_turns:3 | high | ∅
  - r5 | 아군 필드, 핸드 유닛 중 자신과 같은 소속의 유닛 수에 따라 공방체 증가 | on_status_start | 클랜 상태 유지 중 | ∅ | self | modify_stats | count=1:ap+1;count=2:ap+1,hp+1;count=3:ap+1,dp+1,hp+1;count=4:ap+2,dp+1,hp+1;count=5:ap+2,dp+1,hp+2;count=6:ap+2,dp+2,hp+2;count=7:ap+3,dp+2,hp+2;count=8:ap+3,dp+2,hp+3;count=9:ap+3,dp+3,hp+3;count=10:ap+4,dp+3,hp+3 | n_turns:3 | medium | 자신 포함; 유닛 수 변화에 따른 재계산 시점은 원문 미기재

### X02630 | 수호의반지 | 아이템 | 카드 1장
- 효과문: +3 / 0 / +2 / ※ 가드 소속인 유닛이 장착시 / 하향, 고정기호를 영구제거한 후 / 클랜 상태를 3턴간 부여한다.
- 능력_규칙설명: ◈ 아이템빌드업 : 장착시 하향, 고정 기호를 영구 제거 후 클랜상태 3턴 부여. / ★ 클랜상태 : 아군 필드, 핸드 유닛 중 자신과 같은 소속의 유닛 수에 따라 공방체 증가 (자신도 숫자에 포함).유닛1 : AP+1.유닛2 : AP+1, HP+1.유닛3 : AP+1, DP+1, HP+1.유닛4 : AP+2, DP+1, HP+1.유닛5 : AP+2, DP+1, HP+2.유닛6 : AP+2, DP+2, HP+2.유닛7 : AP+3, DP+2, HP+2.유닛8 : AP+3, DP+2, HP+3.유닛9 : AP+3, DP+3, HP+3.유닛10 : AP+4, DP+3, HP+3.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +3 / 0 / +2 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+3;dp=0;hp=+2 | while_equipped | high | ∅
  - r2 | 하향, 고정기호를 영구제거한 후 | on_equip | 가드 소속 유닛 장착시 | ∅ | equipped_unit | remove_symbol | symbols=▼,★ | permanent | high | ∅
  - r3 | 클랜 상태를 3턴간 부여한다 | on_equip | 가드 소속 유닛 장착시 | ∅ | equipped_unit | apply_status | status=클랜 | n_turns:3 | high | ∅
  - r4 | 아군 필드, 핸드 유닛 중 자신과 같은 소속의 유닛 수에 따라 공방체 증가 | on_status_start | 클랜 상태 유지 중 | ∅ | self | modify_stats | count=1:ap+1;count=2:ap+1,hp+1;count=3:ap+1,dp+1,hp+1;count=4:ap+2,dp+1,hp+1;count=5:ap+2,dp+1,hp+2;count=6:ap+2,dp+2,hp+2;count=7:ap+3,dp+2,hp+2;count=8:ap+3,dp+2,hp+3;count=9:ap+3,dp+3,hp+3;count=10:ap+4,dp+3,hp+3 | n_turns:3 | medium | 자신 포함; 유닛 수 변화에 따른 재계산 시점은 원문 미기재

### X02631 | 기술의벽 | 아이템 | 카드 1장
- 효과문: 0 / 0 / +1 / 더블디펜스
- 능력_규칙설명: ★ 더블디펜스 : 공격한 유닛 AP의 절반으로(올림) 데미지를 입고, 남은 데미지를 아군 다음 유닛에게 전달.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 0 / 0 / +1 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=0;dp=0;hp=+1 | while_equipped | high | ∅
  - r2 | 더블디펜스 : 공격한 유닛 AP의 절반으로(올림) 데미지를 입고 | on_defend | ∅ | ∅ | self | deal_damage | amount=공격한 유닛 AP의 절반(올림) | this_attack | medium | 방어 시 자신이 받는 피해량 산식
  - r3 | 남은 데미지를 아군 다음 유닛에게 전달 | on_defend | ∅ | ∅ | next_ally_field_unit | deal_damage | amount=남은 데미지 | this_attack | medium | 피해 전달의 세부 순서는 원문만으로 확정 불가

### X02632 | 골든플라워 | 아이템 | 카드 1장
- 효과문: 0 / 0 / +1 / 쥬엘샷
- 능력_규칙설명: ★ 쥬엘샷 : 적 1 파괴시, 적 핸드 아이템 미착용 유닛 1에게 조건에 따른 보석 아이템 장착
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 0 / 0 / +1 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=0;dp=0;hp=+1 | while_equipped | high | ∅
  - r2 | 쥬엘샷 : 적 1 파괴시, 적 핸드 아이템 미착용 유닛 1에게 조건에 따른 보석 아이템 장착 | on_kill | 적 1 파괴시 | ∅ | enemy_hand_unit_one | equip_card | item=조건에 따른 보석 아이템 | instant | medium | 보석 종류를 결정하는 조건표가 원문에 없음

### X02633 | 매발톱꽃 | 아이템 | 카드 1장
- 효과문: +2 / +1 / +1 / ※ 위치 소속 유닛이 장착하면 ▼ / ,★ 기호를 영구히 제거한 후 클 / 랜 상태를 3턴간 부여한다.
- 능력_규칙설명: ◈ 아이템빌드업 : 장착시 하향, 고정 기호를 영구 제거 후 클랜상태 3턴 부여. / ★ 클랜상태 : 아군 필드, 핸드 유닛 중 자신과 같은 소속의 유닛 수에 따라 공방체 증가 (자신도 숫자에 포함). / 유닛1 : AP+1. / 유닛2 : AP+1, HP+1. / 유닛3 : AP+1, DP+1, HP+1. / ~ / 유닛9 : AP+3, DP+3, HP+3. / 유닛10 : AP+4, DP+3, HP+3.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +2 / +1 / +1 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+2;dp=+1;hp=+1 | while_equipped | high | ∅
  - r2 | ▼ / ,★ 기호를 영구히 제거한 | on_equip | 위치 소속 유닛 장착시 | ∅ | equipped_unit | remove_symbol | symbols=▼,★ | permanent | high | ∅
  - r3 | 후 클 / 랜 상태를 3턴간 부여한다. | on_equip | 위치 소속 유닛 장착시 | ∅ | equipped_unit | apply_status | status=클랜 | n_turns:3 | high | ∅
  - r4 | 아군 필드, 핸드 유닛 중 자신과 같은 소속의 유닛 수에 따라 공방체 증가 | on_status_start | 클랜 상태 유지 중 | ∅ | self | modify_stats | count=1:ap+1;count=2:ap+1,hp+1;count=3:ap+1,dp+1,hp+1;count=4:ap+2,dp+1,hp+1;count=5:ap+2,dp+1,hp+2;count=6:ap+2,dp+2,hp+2;count=7:ap+3,dp+2,hp+2;count=8:ap+3,dp+2,hp+3;count=9:ap+3,dp+3,hp+3;count=10:ap+4,dp+3,hp+3 | n_turns:3 | medium | 자신 포함; 유닛 수 변화에 따른 재계산 시점은 원문 미기재

### X02634 | 화염목활 | 아이템 | 카드 1장
- 효과문: +2 / +1 / 0 DC-1 / ※ 비슬로 소속 유닛이 장착하면 / ▼,★ 기호를 영구히 제거한 후 / 클랜 상태를 3턴간 부여한다.
- 능력_규칙설명: ◈ 아이템빌드업 : 장착시 하향, 고정 기호를 영구 제거 후 클랜상태 3턴 부여. / ★ 클랜상태 : 아군 필드, 핸드 유닛 중 자신과 같은 소속의 유닛 수에 따라 공방체 증가 (자신도 숫자에 포함). / 유닛1 : AP+1. / 유닛2 : AP+1, HP+1. / 유닛3 : AP+1, DP+1, HP+1. / ~ / 유닛9 : AP+3, DP+3, HP+3. / 유닛10 : AP+4, DP+3, HP+3.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +2 / +1 / 0 DC-1 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+2;dp=+1;hp=0 | while_equipped | low | DC 표기 의미 미확정
  - r2 | DC-1 | passive | ∅ | ∅ | equipped_unit | modify_coin | dp_coin=-1 | while_equipped | medium | DC 표기 의미 미확정; C/AC/DC/HC=코인 계열(사용자 확인 12-10)
  - r3 | ▼,★ 기호를 영구히 제거한 후 | on_equip | 비슬로 소속 유닛 장착시 | ∅ | equipped_unit | remove_symbol | symbols=▼,★ | permanent | high | ∅
  - r4 | 클랜 상태를 3턴간 부여한다 | on_equip | 비슬로 소속 유닛 장착시 | ∅ | equipped_unit | apply_status | status=클랜 | n_turns:3 | high | ∅
  - r5 | 아군 필드, 핸드 유닛 중 자신과 같은 소속의 유닛 수에 따라 공방체 증가 | on_status_start | 클랜 상태 유지 중 | ∅ | self | modify_stats | count=1:ap+1;count=2:ap+1,hp+1;count=3:ap+1,dp+1,hp+1;count=4:ap+2,dp+1,hp+1;count=5:ap+2,dp+1,hp+2;count=6:ap+2,dp+2,hp+2;count=7:ap+3,dp+2,hp+2;count=8:ap+3,dp+2,hp+3;count=9:ap+3,dp+3,hp+3;count=10:ap+4,dp+3,hp+3 | n_turns:3 | medium | 자신 포함; 유닛 수 변화에 따른 재계산 시점은 원문 미기재
