# REVIEW_132 — 효과 31개 재검수 (X08163 ~ X08198, 종류: 유닛)

이 작업은 **이미 만들어진 효과 표를 원문과 다시 대조해 틀린 곳을 찾는 일**이다. 새로 분류하는 일이 아니다. 이전 맥락은 없다고 생각하고 아래 순서를 **번호대로** 따른다.

## 순서
1. **`data/effects/review/REVIEW_RULES.md`를 끝까지 읽는다.** 판정 기준·오류 유형·출력 형식이 거기 있다. (읽지 않고 시작하면 결과를 쓸 수 없다.)
2. **`data/effects/orders/LITE_RULES.md`를 끝까지 읽는다.** 허용 값(trigger/target/operation/duration)과 확정 규칙이 거기 있다.
3. 이 파일 아래의 ID 블록을 **위에서부터 하나씩** 읽는다. 블록마다 REVIEW_RULES 3장의 순서(원문 조각 나누기 → 조각마다 대응 줄 찾기 → 줄 점검 → 판정)를 **실제로 수행**한다. 코드·키워드 검색으로 자동 판정하지 않는다.
4. ID마다 판정 한 줄을 `data/effects/review/results/REVIEW_132_verdict.csv`에 쓴다 (OK / FIX / ASK).
5. FIX인 ID는 **그 ID의 줄 전체를 고친 버전**으로 `data/effects/review/results/REVIEW_132_fixrows.csv`에 쓴다 (12열 표준 형식, REVIEW_RULES 6장).
6. 제출 전에 REVIEW_RULES 8장의 자체 점검을 한다.
7. `data/effects/PROGRESS.md` 맨 아래에 한 줄 추가하고, 작업 브랜치 `chatgpt-workspace`에만 저장한다(`main`은 읽기 전용). 그다음 **멈추고** 보고한다. 다음 주문서는 사용자가 지시할 때만 시작한다.

- 결과 파일 1: `data/effects/review/results/REVIEW_132_verdict.csv`
- 결과 파일 2: `data/effects/review/results/REVIEW_132_fixrows.csv` (FIX가 하나도 없으면 헤더만 있는 파일)
- 보고 형식(한 줄): `REVIEW_132 완료. ID 31/31, OK a / FIX b / ASK c, 불확실: X0….`
- 이 파일에 있는 ID만 다룬다. 다른 ID·다른 파일의 내용을 가져와 섞지 않는다.

## 줄 표기법
현재 줄은 `r번호 | source_span | trigger | condition | cost | target | operation | value | duration | confidence | note` 순서다. `∅`는 빈칸이다. 원문의 `/`는 카드 위 줄바꿈 자리이므로 문장을 이어서 읽는다.

---

### X08163 | 아크낙룹 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 마일리지상점이동 / 영혼의강화 : AP 1 이상 공격시, 아군 소각장 2장 소각 후, 자신의 AP/HP 1을 영구 증가시킨다(소각장 부족시 영구 증가 안함). / ☆ 섀도우오라 : 암흑 소울● - 적 필드 유닛 전체 AP/DP -1(연속 사용시 사용소울 1 증가). / ☆ 섀도우오라(유체화) : 암흑 소울○○ - 자신의 DP를 영구히 1로변경시키고, 자신이 보유한 -코인을 +코인으로 영구변경시킨다.
- 특수기술: 영혼의강화
- 현재 줄(검토 대상):
  - r1 | 마일리지상점이동 | passive | ∅ | ∅ | self | none | ∅ | instant | high | 획득처 정보; 게임 효과 없음; 기간정리1210:R4b
  - r2 | AP 1 이상 공격시, 아군 소각장 2장 소각 | on_attack | AP ≥ 1; 아군 소각장 카드 2장 이상 | ∅ | ally_discard_pile | discard_card | count=2;from=아군 소각장 | instant | high | 영혼의강화; 소각장 부족 시 뒤따르는 능력치 증가 없음
  - r3 | 자신의 AP/HP 1을 영구 증가시킨다 | on_attack | AP ≥ 1; 아군 소각장 2장 소각 성공 | ∅ | self | modify_stats | ap=+1;hp=+1 | permanent | high | 영혼의강화
  - r4 | 암흑 소울● - 적 필드 유닛 전체 AP/DP -1 | activated | ∅ | 암흑 소울● | all_enemies | modify_stats | ap=-1;dp=-1 | n_turns:1 | medium | 섀도우오라; 적 필드 전체 / ● 의미 미확정
  - r5 | 연속 사용시 사용소울 1 증가 | activated | ∅ | 암흑 소울● | own_player | other | consecutive_use_soul_cost=+1 | n_turns:1 | low | 연속 사용 비용 증가; 초기화 시점/누적 규칙 미확정; 전용 operation 없음 / ● 의미 미확정
  - r6 | 자신의 DP를 영구히 1로변경 | activated | ∅ | 무소울 2 | self | set_stats | dp=1 | permanent | high | 섀도우오라(유체화)
  - r7 | 자신이 보유한 -코인을 +코인으로 영구변경시킨다 | activated | ∅ | 무소울 2 | self | modify_coin | negative_coin=positive_coin | permanent | medium | 섀도우오라(유체화); 음수 코인을 양수 코인으로 변환

### X08164 | 우블우비프 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 마일리지상점이동 / 메테오체인지 : 적 1 파괴시, 아군 핸드 마법, 인첸트 카드 1을 소환소울을 유지한 [메테오] 마법으로 변경시킨다. / ☆ 섀도우오라 : 불소울● - 적 필드 유닛 전체 AP/DP -1(연속 사용시 사용소울 1 증가).
- 특수기술: 메테오체인지
- 현재 줄(검토 대상):
  - r1 | 마일리지상점이동 | passive | ∅ | ∅ | self | none | ∅ | instant | high | 획득처 정보; 게임 효과 없음; 기간정리1210:R4b
  - r2 | 적 1 파괴시, 아군 핸드 마법, 인첸트 카드 1을 소환소울을 유지한 [메테오] 마법으로 변경시킨다 | on_kill | 적 유닛 1 파괴; 아군 핸드 마법/인첸트 카드 존재 | ∅ | ally_hand_card_one | transform_card | replacement=메테오;type=마법;preserve_summon_soul=true | instant | medium | 메테오체인지
  - r3 | 불소울● - 적 필드 유닛 전체 AP/DP -1 | activated | ∅ | 불소울● | all_enemies | modify_stats | ap=-1;dp=-1 | n_turns:1 | medium | 섀도우오라; 적 필드 전체 / ● 의미 미확정
  - r4 | 연속 사용시 사용소울 1 증가 | activated | ∅ | 불소울● | own_player | other | consecutive_use_soul_cost=+1 | n_turns:1 | low | 연속 사용 비용 증가; 초기화 시점/누적 규칙 미확정; 전용 operation 없음 / ● 의미 미확정

### X08165 | 권시엘유로다 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 마일리지상점이동 / 옵스트럭트 : 자신 파괴시, 아군 남은 물소울수+1만큼 아군 필드 다음 위치에 [리콜] 마법을 소환한다. / ☆ 섀도우오라 : 물소울● - 적 필드 유닛 전체 AP/DP -1(연속 사용시 사용소울 1 증가).
- 특수기술: 옵스트럭트
- 현재 줄(검토 대상):
  - r1 | 마일리지상점이동 | passive | ∅ | ∅ | self | none | ∅ | instant | high | 획득처 정보; 게임 효과 없음; 기간정리1210:R4b
  - r2 | 자신 파괴시, 아군 남은 물소울수+1만큼 아군 필드 다음 위치에 [리콜] 마법을 소환한다 | on_destroy | ∅ | ∅ | next_ally_field_unit | create_card | card=리콜;count=아군 남은 물소울 수+1;destination=아군 필드 다음 위치 | instant | medium | 옵스트럭트; 다음 위치는 기존 카드의 행동 상태를 물려받음
  - r3 | 물소울● - 적 필드 유닛 전체 AP/DP -1 | activated | ∅ | 물소울● | all_enemies | modify_stats | ap=-1;dp=-1 | n_turns:1 | medium | 섀도우오라; 적 필드 전체 / ● 의미 미확정
  - r4 | 연속 사용시 사용소울 1 증가 | activated | ∅ | 물소울● | own_player | other | consecutive_use_soul_cost=+1 | n_turns:1 | low | 연속 사용 비용 증가; 초기화 시점/누적 규칙 미확정; 전용 operation 없음 / ● 의미 미확정

### X08166 | 디드에데스 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 마일리지상점이동 / 혼란의숲 : 자신 파괴시, 적 핸드 마법 전체를 [거미줄함정] 마법으로, 적 핸드 인첸트 전체를 [산성구름] 마법으로 변경 (NCS소울). / ☆ 섀도우오라 : 숲소울● - 적 필드 유닛 전체 AP/DP -1(연속 사용시 사용소울 1 증가).
- 특수기술: 혼란의숲
- 현재 줄(검토 대상):
  - r1 | 마일리지상점이동 | passive | ∅ | ∅ | self | none | ∅ | instant | high | 획득처 정보; 게임 효과 없음; 기간정리1210:R4b
  - r2 | 적 핸드 마법 전체를 [거미줄함정] 마법으로 | on_destroy | ∅ | NCS소울 | other | transform_card | replacement=거미줄함정;type=마법;count=all;scope=적 핸드 마법 | instant | medium | 혼란의숲; enemy_hand_all 전용 target 미등록
  - r3 | 적 핸드 인첸트 전체를 [산성구름] 마법으로 변경 | on_destroy | ∅ | ∅ | other | transform_card | replacement=산성구름;type=마법;count=all;scope=적 핸드 인첸트 | instant | medium | 혼란의숲; enemy_hand_all 전용 target 미등록
  - r4 | 숲소울● - 적 필드 유닛 전체 AP/DP -1 | activated | ∅ | 숲소울● | all_enemies | modify_stats | ap=-1;dp=-1 | n_turns:1 | medium | 섀도우오라; 적 필드 전체 / ● 의미 미확정
  - r5 | 연속 사용시 사용소울 1 증가 | activated | ∅ | 숲소울● | own_player | other | consecutive_use_soul_cost=+1 | n_turns:1 | low | 연속 사용 비용 증가; 초기화 시점/누적 규칙 미확정; 전용 operation 없음 / ● 의미 미확정

### X08167 | 스터두라엘 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 마일리지상점이동 / 신념의관철 : 방어시, 아군 덱 맨 위에 [아너버클러] 아이템을 생성하고, (라이프전일 경우) 아군 라이프를 +1 시키고, 자신에게 장인의명검을 장착시킨다. / ★ 장인의명검 : 용맹공격, +2 / 0 / +1 / ☆ 섀도우오라 : 금속소울● - 적 필드 유닛 전체 AP/DP -1(연속 사용시 사용소울 1 증가).
- 특수기술: 신념의관철
- 현재 줄(검토 대상):
  - r1 | 마일리지상점이동 | passive | ∅ | ∅ | self | none | ∅ | instant | high | 획득처 정보; 게임 효과 없음; 기간정리1210:R4b
  - r2 | 방어시, 아군 덱 맨 위에 [아너버클러] 아이템을 생성하고 | on_defend | ∅ | ∅ | own_player | create_card | card=아너버클러;destination=아군 덱 맨 위 | instant | high | 신념의관철
  - r3 | (라이프전일 경우) 아군 라이프를 +1 시키고 | on_defend | 라이프전 | ∅ | own_player | modify_life | life=+1 | instant | high | 신념의관철; LP와 별도인 플레이어 라이프
  - r4 | 자신에게 장인의명검을 장착시킨다 | on_defend | ∅ | ∅ | self | equip_card | card=장인의명검 | instant | high | 신념의관철
  - r5 | 장인의명검 : 용맹공격 | passive | ∅ | ∅ | equipped_unit | grant_skill | skill=용맹공격 | while_equipped | high | 장인의명검 효과
  - r6 | +2 / 0 / +1 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+2;dp=0;hp=+1 | while_equipped | high | 장인의명검 AP/DP/HP 수치
  - r7 | 금속소울● - 적 필드 유닛 전체 AP/DP -1 | activated | ∅ | 금속소울● | all_enemies | modify_stats | ap=-1;dp=-1 | n_turns:1 | medium | 섀도우오라; 적 필드 전체 / ● 의미 미확정
  - r8 | 연속 사용시 사용소울 1 증가 | activated | ∅ | 금속소울● | own_player | other | consecutive_use_soul_cost=+1 | n_turns:1 | low | 연속 사용 비용 증가; 초기화 시점/누적 규칙 미확정; 전용 operation 없음 / ● 의미 미확정

### X08168 | 페우그루지 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 마일리지상점이동 / 와일드크라잉 : 적 1 파괴시, 아군 필드 유닛 전체의 AP/HP+2, 적 필드 유닛 전체의 AP/HP-1(자신 제외). / ☆ 섀도우오라 : 대지소울● - 적 필드 유닛 전체 AP/DP -1(연속 사용시 사용소울 1 증가).
- 특수기술: 와일드크라잉
- 현재 줄(검토 대상):
  - r1 | 마일리지상점이동 | passive | ∅ | ∅ | self | none | ∅ | instant | high | 획득처 정보; 게임 효과 없음; 기간정리1210:R4b
  - r2 | 적 1 파괴시, 아군 필드 유닛 전체의 AP/HP+2 | on_kill | 적 유닛 1 파괴; 자신 제외 | ∅ | all_allies | modify_stats | ap=+2;hp=+2 | n_turns:1 | medium | 와일드크라잉; 자신 제외
  - r3 | 적 필드 유닛 전체의 AP/HP-1 | on_kill | 적 유닛 1 파괴 | ∅ | all_enemies | modify_stats | ap=-1;hp=-1 | n_turns:1 | medium | 와일드크라잉
  - r4 | 대지소울● - 적 필드 유닛 전체 AP/DP -1 | activated | ∅ | 대지소울● | all_enemies | modify_stats | ap=-1;dp=-1 | n_turns:1 | medium | 섀도우오라; 적 필드 전체 / ● 의미 미확정
  - r5 | 연속 사용시 사용소울 1 증가 | activated | ∅ | 대지소울● | own_player | other | consecutive_use_soul_cost=+1 | n_turns:1 | low | 연속 사용 비용 증가; 초기화 시점/누적 규칙 미확정; 전용 operation 없음 / ● 의미 미확정

### X08169 | 에필리프 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 마일리지상점이동 / 검의주인 : AP 1 이상 공격시, 아군 필드 3레벨 이하 유닛 1에게 [빛의각성] 상태를 1턴간 부여한다. / ☆ 섀도우오라 : 빛소울● - 적 필드 유닛 전체 AP/DP -1(연속 사용시 사용소울 1 증가). / ▶빛의각성 상태 : DP=아군 핸드 빈공간 수로 변경, HP=아군 핸드 카드 수로 증가, 상태 해제시 다이아골렘 카드로 교체.
- 특수기술: 검의주인
- 현재 줄(검토 대상):
  - r1 | AP 1 이상 공격시, 아군 필드 3레벨 이하 유닛 1에게 [빛의각성] 상태를 1턴간 부여한다 | on_attack | AP ≥ 1; 아군 필드 유닛 레벨 ≤ 3 | ∅ | ally_field_unit_1 | apply_status | status=빛의각성 | n_turns:1 | medium | 검의주인; 조건을 만족하는 유닛 1명
  - r2 | DP=아군 핸드 빈공간 수로 변경 | on_status_start | status=빛의각성 | ∅ | self | set_stats | dp=아군 핸드 빈공간 수 | n_turns:1 | medium | 빛의각성 상태 효과
  - r3 | HP=아군 핸드 카드 수로 증가 | on_status_start | status=빛의각성 | ∅ | self | modify_stats | hp=+아군 핸드 카드 수 | n_turns:1 | medium | 빛의각성 상태 효과
  - r4 | 상태 해제시 다이아골렘 카드로 교체 | on_status_end | status=빛의각성 | ∅ | self | transform_card | replacement=다이아골렘 | instant | medium | 빛의각성 상태 종료 효과
  - r5 | 빛소울● - 적 필드 유닛 전체 AP/DP -1 | activated | ∅ | 빛소울● | all_enemies | modify_stats | ap=-1;dp=-1 | n_turns:1 | medium | 섀도우오라; 적 필드 전체 / ● 의미 미확정
  - r6 | 연속 사용시 사용소울 1 증가 | activated | ∅ | 빛소울● | own_player | other | consecutive_use_soul_cost=+1 | n_turns:1 | low | 연속 사용 비용 증가; 초기화 시점/누적 규칙 미확정; 전용 operation 없음 / ● 의미 미확정

### X08170 | 메데이아 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 마일리지상점이동 / 흡혈공격 : AP1 이상으로 공격시 상대에게 준 HP 데미지의 50%를(올림) 자신의 HP에 더한다. / ▶ 소환시 인커리지 상태가 4턴 부여되어 소환. / ★ 인커리지 상태 : 적군 필드 유닛 수와 아군 필드 유닛 수의 차이만큼 공체 증가.(자신 포함)
- 특수기술: 흡혈공격
- 현재 줄(검토 대상):
  - r1 | 마일리지상점이동 | passive | ∅ | ∅ | self | none | ∅ | instant | high | 획득처 정보; 게임 효과 없음; 기간정리1210:R4b
  - r2 | 흡혈공격 : AP1 이상으로 공격시 상대에게 준 HP 데미지의 50%를(올림) 자신의 HP에 더한다. | on_attack | AP ≥ 1 | ∅ | self | modify_stats | hp=+(준 HP 데미지×50%, 올림) | this_attack | high | 흡혈공격
  - r3 | 소환시 인커리지 상태가 4턴 부여되어 소환 | on_summon | ∅ | ∅ | self | apply_status | status=인커리지 | n_turns:4 | high | 소환 시 인커리지 상태 4턴
  - r4 | 인커리지 상태 : 적군 필드 유닛 수와 아군 필드 유닛 수의 차이만큼 공체 증가.(자신 포함) | passive | status=인커리지 | ∅ | self | modify_stats | ap=+절대값(적군 필드 유닛 수-아군 필드 유닛 수);hp=+절대값(적군 필드 유닛 수-아군 필드 유닛 수) | n_turns:4 | medium | 인커리지 상태; 자신 포함; 필드 유닛 수 차이는 절대값 해석

### X08171 | 잭더리퍼 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 마일리지상점이동 / 약탈공격 : AP 1이상으로 공격시, 자신과 상대의 코인 수 차이만큼 추가데미지. / ▶ 소환시 인커리지 상태가 4턴 부여되어 소환. / ★ 인커리지 상태 : 적군 필드 유닛 수와 아군 필드 유닛 수의 차이만큼 공체 증가.(자신 포함)
- 특수기술: 약탈공격
- 현재 줄(검토 대상):
  - r1 | 마일리지상점이동 | passive | ∅ | ∅ | self | none | ∅ | instant | high | 획득처 정보; 게임 효과 없음; 기간정리1210:R4b
  - r2 | 약탈공격 : AP 1이상으로 공격시, 자신과 상대의 코인 수 차이만큼 추가데미지. | on_attack | AP ≥ 1 | ∅ | opponent | add_bonus_damage | 절대값(자신 코인 수-상대 코인 수) | this_attack | medium | 약탈공격; 코인 수 차이의 절대값
  - r3 | 소환시 인커리지 상태가 4턴 부여되어 소환 | on_summon | ∅ | ∅ | self | apply_status | status=인커리지 | n_turns:4 | high | 소환 시 인커리지 상태 4턴
  - r4 | 인커리지 상태 : 적군 필드 유닛 수와 아군 필드 유닛 수의 차이만큼 공체 증가.(자신 포함) | passive | status=인커리지 | ∅ | self | modify_stats | ap=+절대값(적군 필드 유닛 수-아군 필드 유닛 수);hp=+절대값(적군 필드 유닛 수-아군 필드 유닛 수) | n_turns:4 | medium | 인커리지 상태; 자신 포함; 필드 유닛 수 차이는 절대값 해석

### X08172 | 멀린 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 마일리지상점이동 / 음파공격 : AP 1이상으로 공격시, 적군 필드 다음 유닛 AP/DP -2. / ▶ 소환시 인커리지 상태가 4턴 부여되어 소환. / ★ 인커리지 상태 : 적군 필드 유닛 수와 아군 필드 유닛 수의 차이만큼 공체 증가.(자신 포함)
- 특수기술: 음파공격
- 현재 줄(검토 대상):
  - r1 | 마일리지상점이동 | passive | ∅ | ∅ | self | none | ∅ | instant | high | 획득처 정보; 게임 효과 없음; 기간정리1210:R4b
  - r2 | 음파공격 : AP 1이상으로 공격시, 적군 필드 다음 유닛 AP/DP -2. | on_attack | AP ≥ 1 | ∅ | next_enemy_field_unit | modify_stats | ap=-2;dp=-2 | n_turns:1 | high | 음파공격; 적 필드 다음 유닛
  - r3 | 소환시 인커리지 상태가 4턴 부여되어 소환 | on_summon | ∅ | ∅ | self | apply_status | status=인커리지 | n_turns:4 | high | 소환 시 인커리지 상태 4턴
  - r4 | 인커리지 상태 : 적군 필드 유닛 수와 아군 필드 유닛 수의 차이만큼 공체 증가.(자신 포함) | passive | status=인커리지 | ∅ | self | modify_stats | ap=+절대값(적군 필드 유닛 수-아군 필드 유닛 수);hp=+절대값(적군 필드 유닛 수-아군 필드 유닛 수) | n_turns:4 | medium | 인커리지 상태; 자신 포함; 필드 유닛 수 차이는 절대값 해석

### X08173 | 로빈후드 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 마일리지상점이동 / 장거리공격 : AP1 이상으로 공격시 상대에게 데미지를 주면 반격받지 않는다. / ▶ 소환시 인커리지 상태가 4턴 부여되어 소환. / ★ 인커리지 상태 : 적군 필드 유닛 수와 아군 필드 유닛 수의 차이만큼 공체 증가.(자신 포함)
- 특수기술: 장거리공격
- 현재 줄(검토 대상):
  - r1 | 마일리지상점이동 | passive | ∅ | ∅ | self | none | ∅ | instant | high | 획득처 정보; 게임 효과 없음; 기간정리1210:R4b
  - r2 | 장거리공격 : AP1 이상으로 공격시 상대에게 데미지를 주면 반격받지 않는다. | on_attack | AP ≥ 1; 상대에게 데미지를 줌 | ∅ | self | no_counterattack | ∅ | this_attack | high | 장거리공격
  - r3 | 소환시 인커리지 상태가 4턴 부여되어 소환 | on_summon | ∅ | ∅ | self | apply_status | status=인커리지 | n_turns:4 | high | 소환 시 인커리지 상태 4턴
  - r4 | 인커리지 상태 : 적군 필드 유닛 수와 아군 필드 유닛 수의 차이만큼 공체 증가.(자신 포함) | passive | status=인커리지 | ∅ | self | modify_stats | ap=+절대값(적군 필드 유닛 수-아군 필드 유닛 수);hp=+절대값(적군 필드 유닛 수-아군 필드 유닛 수) | n_turns:4 | medium | 인커리지 상태; 자신 포함; 필드 유닛 수 차이는 절대값 해석

### X08174 | 솔로몬 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 마일리지상점이동 / 기술간파 : AP1 이상으로 공격시 적군 기술 보유 유닛이면 AP,DP = 0이 된다. / ▶ 소환시 인커리지 상태가 4턴 부여되어 소환. / ★ 인커리지 상태 : 적군 필드 유닛 수와 아군 필드 유닛 수의 차이만큼 공체 증가.(자신 포함)
- 특수기술: 기술간파
- 현재 줄(검토 대상):
  - r1 | 마일리지상점이동 | passive | ∅ | ∅ | self | none | ∅ | instant | high | 획득처 정보; 게임 효과 없음; 기간정리1210:R4b
  - r2 | 기술간파 : AP1 이상으로 공격시 적군 기술 보유 유닛이면 AP,DP = 0이 된다. | on_attack | AP ≥ 1; 적군 유닛이 기술 보유 | ∅ | opponent | set_stats | ap=0;dp=0 | n_turns:1 | high | 기술간파
  - r3 | 소환시 인커리지 상태가 4턴 부여되어 소환 | on_summon | ∅ | ∅ | self | apply_status | status=인커리지 | n_turns:4 | high | 소환 시 인커리지 상태 4턴
  - r4 | 인커리지 상태 : 적군 필드 유닛 수와 아군 필드 유닛 수의 차이만큼 공체 증가.(자신 포함) | passive | status=인커리지 | ∅ | self | modify_stats | ap=+절대값(적군 필드 유닛 수-아군 필드 유닛 수);hp=+절대값(적군 필드 유닛 수-아군 필드 유닛 수) | n_turns:4 | medium | 인커리지 상태; 자신 포함; 필드 유닛 수 차이는 절대값 해석

### X08175 | 시구르드 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 마일리지상점이동 / 용맹공격 : 자신보다 높거나 같은 레벨을 공격시 자신의 AP+1. / ▶ 소환시 인커리지 상태가 4턴 부여되어 소환. / ★ 인커리지 상태 : 적군 필드 유닛 수와 아군 필드 유닛 수의 차이만큼 공체 증가.(자신 포함)
- 특수기술: 용맹공격
- 현재 줄(검토 대상):
  - r1 | 마일리지상점이동 | passive | ∅ | ∅ | self | none | ∅ | instant | high | 획득처 정보; 게임 효과 없음; 기간정리1210:R4b
  - r2 | 용맹공격 : 자신보다 높거나 같은 레벨을 공격시 자신의 AP+1. | on_attack | 상대 레벨 ≥ 자신 레벨 | ∅ | opponent | add_bonus_damage | 1 | this_attack | high | 사용자 확정: 용맹공격은 AP 증가가 아닌 추가 데미지
  - r3 | 소환시 인커리지 상태가 4턴 부여되어 소환 | on_summon | ∅ | ∅ | self | apply_status | status=인커리지 | n_turns:4 | high | 소환 시 인커리지 상태 4턴
  - r4 | 인커리지 상태 : 적군 필드 유닛 수와 아군 필드 유닛 수의 차이만큼 공체 증가.(자신 포함) | passive | status=인커리지 | ∅ | self | modify_stats | ap=+절대값(적군 필드 유닛 수-아군 필드 유닛 수);hp=+절대값(적군 필드 유닛 수-아군 필드 유닛 수) | n_turns:4 | medium | 인커리지 상태; 자신 포함; 필드 유닛 수 차이는 절대값 해석

### X08176 | 아서팬드래건 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 마일리지상점이동 / 기선제압 : 적군이 아군보다 이하 레벨일 경우 데미지를 1 덜 받는다. / ▶ 소환시 인커리지 상태가 4턴 부여되어 소환. / ★ 인커리지 상태 : 적군 필드 유닛 수와 아군 필드 유닛 수의 차이만큼 공체 증가.(자신 포함)
- 특수기술: 기선제압
- 현재 줄(검토 대상):
  - r1 | 마일리지상점이동 | passive | ∅ | ∅ | self | none | ∅ | instant | high | 획득처 정보; 게임 효과 없음; 기간정리1210:R4b
  - r2 | 기선제압 : 적군이 아군보다 이하 레벨일 경우 데미지를 1 덜 받는다. | on_defend | 적군 레벨 ≤ 자신 레벨 | ∅ | self | reduce_damage_taken | damage=1 | this_attack | medium | 기선제압
  - r3 | 소환시 인커리지 상태가 4턴 부여되어 소환 | on_summon | ∅ | ∅ | self | apply_status | status=인커리지 | n_turns:4 | high | 소환 시 인커리지 상태 4턴
  - r4 | 인커리지 상태 : 적군 필드 유닛 수와 아군 필드 유닛 수의 차이만큼 공체 증가.(자신 포함) | passive | status=인커리지 | ∅ | self | modify_stats | ap=+절대값(적군 필드 유닛 수-아군 필드 유닛 수);hp=+절대값(적군 필드 유닛 수-아군 필드 유닛 수) | n_turns:4 | medium | 인커리지 상태; 자신 포함; 필드 유닛 수 차이는 절대값 해석

### X08177 | 기원의여인 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: ▶ 해당 유닛은 애트리뷰트 오라 능력을 가지고 있습니다. / ★ 애트리뷰트 오라 : 아군 필드 자신을 제외한 동일 속성 유닛에게 AP/HP+1
- 특수기술: 일반공격
- 현재 줄(검토 대상):
  - r1 | 아군 필드 자신을 제외한 동일 속성 유닛에게 AP/HP+1 | passive | 아군 필드 동일 속성 유닛; 자신 제외 | ∅ | all_allies | modify_stats | ap=+1;hp=+1 | while_on_field | medium | 애트리뷰트 오라

### X08178 | 라케시스 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 마일리지상점이동 / 화염공격 : AP1 이상으로 공격시 상대는 DP-1, HP-1 (DP에 막힐 시 무효). / ▶ 소환시 드로우카드 상태가 1턴 부여후 해제됩니다. / ▶ 드로우카드 상태 : 상태 해제시, 아군 덱 맨 위의 카드 1을 아군 핸드 빈공간 1로 가져온다. / ▶ 드로우카드 상태는 덱이 1장 이상일 경우에만 발동합니다. / ★ 섀도우스킬 ○○ : 해당 유닛의 능력을 매혹능력로 변경한다. / ▶ 매혹능력(방어기술) : 자신 파괴시 파괴시킨 유닛으로 자신 핸드 유닛 1이 교체 (소울 제외).
- 특수기술: 화염공격/매혹능력
- 현재 줄(검토 대상):
  - r1 | 마일리지상점이동 | passive | ∅ | ∅ | self | none | ∅ | instant | high | 획득처 정보; 게임 효과 없음; 기간정리1210:R4b
  - r2 | 화염공격 : AP1 이상으로 공격시 상대는 DP-1, HP-1 (DP에 막힐 시 무효) | on_attack | AP ≥ 1; 상대 공격이 DP에 막히지 않음 | ∅ | opponent | modify_stats | dp=-1;hp=-1 | n_turns:1 | medium | 화염공격
  - r3 | 소환시 드로우카드 상태가 1턴 부여후 해제됩니다 | on_summon | ∅ | ∅ | self | apply_status | status=드로우카드 | n_turns:1 | high | 드로우카드 상태 1턴
  - r4 | 상태 해제시, 아군 덱 맨 위의 카드 1을 아군 핸드 빈공간 1로 가져온다 | on_status_end | status=드로우카드; 아군 덱 카드 ≥ 1; 아군 핸드 빈공간 ≥ 1 | ∅ | own_player | move_card | from=아군 덱 맨 위;to=아군 핸드 빈공간;count=1 | instant | medium | 드로우카드 상태 해제 효과
  - r5 | 상태가 1턴 부여후 해제됩니다 | on_status_end | status=드로우카드 | ∅ | self | remove_status | status=드로우카드 | instant | medium | 1턴 경과 후 상태 해제
  - r6 | 섀도우스킬 ○○ : 해당 유닛의 능력을 매혹능력로 변경한다 | activated | ∅ | 무소울 2 | self | replace_skill | skill=매혹능력 | n_turns:1 | medium | 섀도우스킬
  - r7 | 매혹능력(방어기술) : 자신 파괴시 파괴시킨 유닛으로 자신 핸드 유닛 1이 교체 (소울 제외) | on_destroy | 자신 파괴; 아군 핸드 유닛 1 존재 | ∅ | ally_hand_unit_one | transform_card | replacement=파괴시킨 유닛;exclude_soul=true | instant | medium | 매혹능력 방어기술

### X08179 | 림나이아 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 마일리지상점이동 / 공격복제 : AP1 이상으로 공격시 상대의 AP로 공격한다. / ▶ 소환시 드로우카드 상태가 1턴 부여후 해제됩니다. / ▶ 드로우카드 상태 : 상태 해제시, 아군 덱 맨 위의 카드 1을 아군 핸드 빈공간 1로 가져온다. / ▶ 드로우카드 상태는 덱이 1장 이상일 경우에만 발동합니다. / ★ 섀도우스킬 ○○ : 해당 유닛의 능력을 매혹능력로 변경한다. / ▶ 매혹능력(방어기술) : 자신 파괴시 파괴시킨 유닛으로 자신 핸드 유닛 1이 교체 (소울 제외).
- 특수기술: 공격복제/매혹능력
- 현재 줄(검토 대상):
  - r1 | 마일리지상점이동 | passive | ∅ | ∅ | self | none | ∅ | instant | high | 획득처 정보; 게임 효과 없음; 기간정리1210:R4b
  - r2 | 공격복제 : AP1 이상으로 공격시 상대의 AP로 공격한다. | on_attack | AP ≥ 1 | ∅ | self | set_attack_power | 상대 AP | this_attack | high | 공격복제
  - r3 | 소환시 드로우카드 상태가 1턴 부여후 해제됩니다 | on_summon | ∅ | ∅ | self | apply_status | status=드로우카드 | n_turns:1 | high | 드로우카드 상태 1턴
  - r4 | 상태 해제시, 아군 덱 맨 위의 카드 1을 아군 핸드 빈공간 1로 가져온다 | on_status_end | status=드로우카드; 아군 덱 카드 ≥ 1; 아군 핸드 빈공간 ≥ 1 | ∅ | own_player | move_card | from=아군 덱 맨 위;to=아군 핸드 빈공간;count=1 | instant | medium | 드로우카드 상태 해제 효과
  - r5 | 상태가 1턴 부여후 해제됩니다 | on_status_end | status=드로우카드 | ∅ | self | remove_status | status=드로우카드 | instant | medium | 1턴 경과 후 상태 해제
  - r6 | 섀도우스킬 ○○ : 해당 유닛의 능력을 매혹능력로 변경한다 | activated | ∅ | 무소울 2 | self | replace_skill | skill=매혹능력 | n_turns:1 | medium | 섀도우스킬
  - r7 | 매혹능력(방어기술) : 자신 파괴시 파괴시킨 유닛으로 자신 핸드 유닛 1이 교체 (소울 제외) | on_destroy | 자신 파괴; 아군 핸드 유닛 1 존재 | ∅ | ally_hand_unit_one | transform_card | replacement=파괴시킨 유닛;exclude_soul=true | instant | medium | 매혹능력 방어기술

### X08180 | 울드 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 마일리지상점이동 / 방어무시 : 상대의 DP를 무시하고 HP를 직접공격한다. / ▶ 소환시 드로우카드 상태가 1턴 부여후 해제됩니다. / ▶ 드로우카드 상태 : 상태 해제시, 아군 덱 맨 위의 카드 1을 아군 핸드 빈공간 1로 가져온다. / ▶ 드로우카드 상태는 덱이 1장 이상일 경우에만 발동합니다. / ★ 섀도우스킬 ○○ : 해당 유닛의 능력을 매혹능력로 변경한다. / ▶ 매혹능력(방어기술) : 자신 파괴시 파괴시킨 유닛으로 자신 핸드 유닛 1이 교체 (소울 제외).
- 특수기술: 방어무시/매혹능력
- 현재 줄(검토 대상):
  - r1 | 마일리지상점이동 | passive | ∅ | ∅ | self | none | ∅ | instant | high | 획득처 정보; 게임 효과 없음; 기간정리1210:R4b
  - r2 | 방어무시 : 상대의 DP를 무시하고 HP를 직접공격한다. | on_attack | ∅ | ∅ | opponent | ignore_dp | ∅ | this_attack | high | 방어무시
  - r3 | 소환시 드로우카드 상태가 1턴 부여후 해제됩니다 | on_summon | ∅ | ∅ | self | apply_status | status=드로우카드 | n_turns:1 | high | 드로우카드 상태 1턴
  - r4 | 상태 해제시, 아군 덱 맨 위의 카드 1을 아군 핸드 빈공간 1로 가져온다 | on_status_end | status=드로우카드; 아군 덱 카드 ≥ 1; 아군 핸드 빈공간 ≥ 1 | ∅ | own_player | move_card | from=아군 덱 맨 위;to=아군 핸드 빈공간;count=1 | instant | medium | 드로우카드 상태 해제 효과
  - r5 | 상태가 1턴 부여후 해제됩니다 | on_status_end | status=드로우카드 | ∅ | self | remove_status | status=드로우카드 | instant | medium | 1턴 경과 후 상태 해제
  - r6 | 섀도우스킬 ○○ : 해당 유닛의 능력을 매혹능력로 변경한다 | activated | ∅ | 무소울 2 | self | replace_skill | skill=매혹능력 | n_turns:1 | medium | 섀도우스킬
  - r7 | 매혹능력(방어기술) : 자신 파괴시 파괴시킨 유닛으로 자신 핸드 유닛 1이 교체 (소울 제외) | on_destroy | 자신 파괴; 아군 핸드 유닛 1 존재 | ∅ | ally_hand_unit_one | transform_card | replacement=파괴시킨 유닛;exclude_soul=true | instant | medium | 매혹능력 방어기술

### X08181 | 베르단디 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 마일리지상점이동 / 타임어택 : AP1이상으로 공격시, Turn의 1의 자리수로 상대를 공격한다. / ▶ 소환시 드로우카드 상태가 1턴 부여후 해제됩니다. / ▶ 드로우카드 상태 : 상태 해제시, 아군 덱 맨 위의 카드 1을 아군 핸드 빈공간 1로 가져온다. / ▶ 드로우카드 상태는 덱이 1장 이상일 경우에만 발동합니다. / ★ 섀도우스킬 ○○ : 해당 유닛의 능력을 매혹능력로 변경한다. / ▶ 매혹능력(방어기술) : 자신 파괴시 파괴시킨 유닛으로 자신 핸드 유닛 1이 교체 (소울 제외).
- 특수기술: 타임어택/매혹능력
- 현재 줄(검토 대상):
  - r1 | 타임어택 : AP1이상으로 공격시, Turn의 1의 자리수로 상대를 공격한다. | on_attack | AP ≥ 1 | ∅ | opponent | set_attack_power | attack_power=Turn의 1의 자리수 | this_attack | medium | Turn의 1의 자리수 계산 단위 미확정
  - r2 | 소환시 드로우카드 상태가 1턴 부여후 해제됩니다 | on_summon | ∅ | ∅ | self | apply_status | status=드로우카드 | n_turns:1 | high | ∅
  - r3 | 상태 해제시, 아군 덱 맨 위의 카드 1을 아군 핸드 빈공간 1로 가져온다 | on_status_end | 아군 덱 1장 이상 | ∅ | own_player | move_card | count=1;from=아군 덱 맨 위;to=아군 핸드 빈공간 | instant | high | ∅
  - r4 | 해당 유닛의 능력을 매혹능력로 변경한다 | activated | ∅ | ∅ | self | replace_skill | skill=매혹능력 | n_turns:1 | high | 섀도우스킬 ○○ 비용; 기간정리1210:Q1
  - r5 | 자신 파괴시 파괴시킨 유닛으로 자신 핸드 유닛 1이 교체 (소울 제외) | on_destroy | ∅ | ∅ | ally_hand_unit_one | transform_card | replace_with=파괴시킨 유닛;exclude_soul=true | instant | medium | 매혹능력 방어기술

### X08182 | 스쿨드 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 마일리지상점이동 / 석화공격 : AP1 이상으로 공격시 상대는 AP=0, DP+1. / ▶ 소환시 드로우카드 상태가 1턴 부여후 해제됩니다. / ▶ 드로우카드 상태 : 상태 해제시, 아군 덱 맨 위의 카드 1을 아군 핸드 빈공간 1로 가져온다. / ▶ 드로우카드 상태는 덱이 1장 이상일 경우에만 발동합니다. / ★ 섀도우스킬 ○○ : 해당 유닛의 능력을 매혹능력로 변경한다. / ▶ 매혹능력(방어기술) : 자신 파괴시 파괴시킨 유닛으로 자신 핸드 유닛 1이 교체 (소울 제외).
- 특수기술: 석화공격/매혹능력
- 현재 줄(검토 대상):
  - r1 | 석화공격 : AP1 이상으로 공격시 상대는 AP=0, DP+1. | on_attack | AP ≥ 1 | ∅ | opponent | set_stats | ap=0 | n_turns:1 | high | ∅
  - r2 | 석화공격 : AP1 이상으로 공격시 상대는 AP=0, DP+1. | on_attack | AP ≥ 1 | ∅ | opponent | modify_stats | dp=+1 | n_turns:1 | high | ∅
  - r3 | 소환시 드로우카드 상태가 1턴 부여후 해제됩니다 | on_summon | ∅ | ∅ | self | apply_status | status=드로우카드 | n_turns:1 | high | ∅
  - r4 | 상태 해제시, 아군 덱 맨 위의 카드 1을 아군 핸드 빈공간 1로 가져온다 | on_status_end | 아군 덱 1장 이상 | ∅ | own_player | move_card | count=1;from=아군 덱 맨 위;to=아군 핸드 빈공간 | instant | high | ∅
  - r5 | 해당 유닛의 능력을 매혹능력로 변경한다 | activated | ∅ | ∅ | self | replace_skill | skill=매혹능력 | n_turns:1 | high | 섀도우스킬 ○○ 비용; 기간정리1210:Q1
  - r6 | 자신 파괴시 파괴시킨 유닛으로 자신 핸드 유닛 1이 교체 (소울 제외) | on_destroy | ∅ | ∅ | ally_hand_unit_one | transform_card | replace_with=파괴시킨 유닛;exclude_soul=true | instant | medium | 매혹능력 방어기술

### X08183 | 클로소 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 마일리지상점이동 / 매료공격 : 공격 시, 상대에게 데미지를 주지 못한 경우 상대 AP=0. / ▶ 소환시 드로우카드 상태가 1턴 부여후 해제됩니다. / ▶ 드로우카드 상태 : 상태 해제시, 아군 덱 맨 위의 카드 1을 아군 핸드 빈공간 1로 가져온다. / ▶ 드로우카드 상태는 덱이 1장 이상일 경우에만 발동합니다. / ★ 섀도우스킬 ○○ : 해당 유닛의 능력을 매혹능력로 변경한다. / ▶ 매혹능력(방어기술) : 자신 파괴시 파괴시킨 유닛으로 자신 핸드 유닛 1이 교체 (소울 제외).
- 특수기술: 매료공격/매혹능력
- 현재 줄(검토 대상):
  - r1 | 매료공격 : 공격 시, 상대에게 데미지를 주지 못한 경우 상대 AP=0. | on_attack | 상대에게 데미지를 주지 못함 | ∅ | opponent | set_stats | ap=0 | n_turns:1 | high | ∅
  - r2 | 소환시 드로우카드 상태가 1턴 부여후 해제됩니다 | on_summon | ∅ | ∅ | self | apply_status | status=드로우카드 | n_turns:1 | high | ∅
  - r3 | 상태 해제시, 아군 덱 맨 위의 카드 1을 아군 핸드 빈공간 1로 가져온다 | on_status_end | 아군 덱 1장 이상 | ∅ | own_player | move_card | count=1;from=아군 덱 맨 위;to=아군 핸드 빈공간 | instant | high | ∅
  - r4 | 해당 유닛의 능력을 매혹능력로 변경한다 | activated | ∅ | ∅ | self | replace_skill | skill=매혹능력 | n_turns:1 | high | 섀도우스킬 ○○ 비용; 기간정리1210:Q1
  - r5 | 자신 파괴시 파괴시킨 유닛으로 자신 핸드 유닛 1이 교체 (소울 제외) | on_destroy | ∅ | ∅ | ally_hand_unit_one | transform_card | replace_with=파괴시킨 유닛;exclude_soul=true | instant | medium | 매혹능력 방어기술

### X08185 | 웨어배트 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 흡혈공격 : AP1 이상으로 공격시 상대에게 준 HP 데미지의 50%를(올림) 자신의 HP에 더한다. / ▶ 해당 유닛은 소환시 중급생명회복 상태가 1턴간 부여됩니다. / ▶ 중급생명회복 상태 : HP+2
- 특수기술: 흡혈공격
- 현재 줄(검토 대상):
  - r1 | 흡혈공격 : AP1 이상으로 공격시 상대에게 준 HP 데미지의 50%를(올림) 자신의 HP에 더한다 | on_attack | AP ≥ 1 | ∅ | self | modify_stats | hp=+(상대에게 준 HP 데미지의 50%, 올림) | this_attack | medium | 전투 중 자신의 HP 회복량
  - r2 | 해당 유닛은 소환시 중급생명회복 상태가 1턴간 부여됩니다 | on_summon | ∅ | ∅ | self | apply_status | status=중급생명회복 | n_turns:1 | high | ∅
  - r3 | 중급생명회복 상태 : HP+2 | on_status_start | ∅ | ∅ | self | modify_stats | hp=+2 | n_turns:1 | high | ∅

### X08190 | 학생회부회장 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 연합공격 : AP 1이상으로 공격시, 아군 필드내 자신과 동일한 능력의 유닛수만큼 추가 데미지. / ▶ 해당 유닛은 소환시 중급생명회복 상태가 1턴간 부여됩니다. / ▶ 중급생명회복 상태 : HP+2
- 특수기술: 연합공격
- 현재 줄(검토 대상):
  - r1 | 연합공격 : AP 1이상으로 공격시, 아군 필드내 자신과 동일한 능력의 유닛수만큼 추가 데미지. | on_attack | AP ≥ 1 | ∅ | opponent | add_bonus_damage | value=아군 필드 내 동일 능력 유닛 수 | this_attack | medium | 동일 능력 유닛 수 산정
  - r2 | 해당 유닛은 소환시 중급생명회복 상태가 1턴간 부여됩니다 | on_summon | ∅ | ∅ | self | apply_status | status=중급생명회복 | n_turns:1 | high | ∅
  - r3 | 중급생명회복 상태 : HP+2 | on_status_start | ∅ | ∅ | self | modify_stats | hp=+2 | n_turns:1 | high | ∅

### X08191 | 바프도스 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: ★ 강한공포 : 자신보다 낮거나 같은 레벨을 공격시 AP+2.▶ 해당 유닛은 소환시 클라이맥스 상태가 부여됩니다. / ★ 클라이맥스 상태 : 아군 덱의 십의자리 수만큼 공/체 감소. (해당 상태는 유닛에 포함되어 있고, 매턴 갱신됩니다). / ★ 섀도우스킬(○○) : 기선제압 방어기술 추가 부여 (공격기술 유지한 상태로 기선제압 기술 부여).▶ 해당 카드는 챕터 7 앨범 보상 카드입니다.
- 특수기술: 강한공포
- 현재 줄(검토 대상):
  - r1 | 강한공포 : 자신보다 낮거나 같은 레벨을 공격시 AP+2. | on_attack | 상대 레벨 ≤ 자신 레벨 | ∅ | self | modify_stats | ap=+2 | this_attack | high | ∅
  - r2 | 해당 유닛은 소환시 클라이맥스 상태가 부여됩니다 | on_summon | ∅ | ∅ | self | apply_status | status=클라이맥스 | n_turns:1 | medium | 매턴 갱신되는 상태
  - r3 | 아군 덱의 십의자리 수만큼 공/체 감소. | on_status_start | ∅ | ∅ | self | modify_stats | ap=-(아군 덱 장수의 십의 자리 수);hp=-(아군 덱 장수의 십의 자리 수) | n_turns:1 | medium | 공/체의 구체 스탯 및 갱신 방식 확인 필요
  - r4 | 기선제압 방어기술 추가 부여 (공격기술 유지한 상태로 기선제압 기술 부여) | activated | ∅ | 2무소울 | self | grant_skill | skill=기선제압;type=방어기술 | n_turns:1 | medium | 섀도우스킬 ○○ 비용; 기존 공격기술 유지; 기간정리1210:Q1

### X08192 | 마왕룡 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: ★ 화염공격 : AP 1 이상으로 공격시 상대는 DP-1, HP-1 (DP에 막힐 시 무효).▶ 해당 유닛은 소환시 클라이맥스 상태가 부여됩니다. / ★ 클라이맥스 상태 : 아군 덱의 십의자리 수만큼 공/체 감소. (해당 상태는 유닛에 포함되어 있고, 매턴 갱신됩니다). / ★ 섀도우스킬(○○) : 기선제압 방어기술 추가 부여 (공격기술 유지한 상태로 기선제압 기술 부여).▶ 해당 카드는 챕터 7 앨범 보상 카드입니다.
- 특수기술: 화염공격
- 현재 줄(검토 대상):
  - r1 | 화염공격 : AP 1 이상으로 공격시 상대는 DP-1, HP-1 (DP에 막힐 시 무효). | on_attack | AP ≥ 1; DP에 막히지 않음 | ∅ | opponent | modify_stats | dp=-1;hp=-1 | this_attack | medium | DP에 막힐 시 효과 무효
  - r2 | 해당 유닛은 소환시 클라이맥스 상태가 부여됩니다 | on_summon | ∅ | ∅ | self | apply_status | status=클라이맥스 | n_turns:1 | medium | 매턴 갱신되는 상태
  - r3 | 아군 덱의 십의자리 수만큼 공/체 감소. | on_status_start | ∅ | ∅ | self | modify_stats | ap=-(아군 덱 장수의 십의 자리 수);hp=-(아군 덱 장수의 십의 자리 수) | n_turns:1 | medium | 공/체의 구체 스탯 및 갱신 방식 확인 필요
  - r4 | 기선제압 방어기술 추가 부여 (공격기술 유지한 상태로 기선제압 기술 부여) | activated | ∅ | 2무소울 | self | grant_skill | skill=기선제압;type=방어기술 | n_turns:1 | medium | 섀도우스킬 ○○ 비용; 기존 공격기술 유지; 기간정리1210:Q1

### X08193 | 트리타니아 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: ★ 방어이용 : AP 1 이상으로 공격시 상대의 DP를 자신의 AP에 더해 HP를 직접 공격한다.▶ 해당 유닛은 소환시 클라이맥스 상태가 부여됩니다. / ★ 클라이맥스 상태 : 아군 덱의 십의자리 수만큼 공/체 감소. (해당 상태는 유닛에 포함되어 있고, 매턴 갱신됩니다). / ★ 섀도우스킬(○○) : 기선제압 방어기술 추가 부여 (공격기술 유지한 상태로 기선제압 기술 부여).▶ 해당 카드는 챕터 7 앨범 보상 카드입니다.
- 특수기술: 방어이용
- 현재 줄(검토 대상):
  - r1 | 상대의 DP를 자신의 AP에 더해 | on_attack | AP ≥ 1 | ∅ | self | set_attack_power | AP+상대DP | this_attack | high | ∅
  - r2 | HP를 직접 공격한다 | on_attack | AP ≥ 1 | ∅ | opponent | ignore_dp | ∅ | this_attack | high | ∅
  - r3 | 해당 유닛은 소환시 클라이맥스 상태가 부여됩니다 | on_summon | ∅ | ∅ | self | apply_status | status=클라이맥스 | n_turns:1 | medium | 매턴 갱신되는 상태
  - r4 | 아군 덱의 십의자리 수만큼 공/체 감소. | on_status_start | ∅ | ∅ | self | modify_stats | ap=-(아군 덱 장수의 십의 자리 수);hp=-(아군 덱 장수의 십의 자리 수) | n_turns:1 | medium | 공/체의 구체 스탯 및 갱신 방식 확인 필요
  - r5 | 기선제압 방어기술 추가 부여 (공격기술 유지한 상태로 기선제압 기술 부여) | activated | ∅ | 2무소울 | self | grant_skill | skill=기선제압;type=방어기술 | n_turns:1 | medium | 섀도우스킬 ○○ 비용; 기존 공격기술 유지; 기간정리1210:Q1

### X08194 | 문실러 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: ★ 중급중독공격 : AP 1 이상으로 공격시, 상대 유닛이 장비/야수면 3턴간 중급 중독 부여.▶ 해당 유닛은 소환시 클라이맥스 상태가 부여됩니다. / ★ 클라이맥스 상태 : 아군 덱의 십의자리 수만큼 공/체 감소. (해당 상태는 유닛에 포함되어 있고, 매턴 갱신됩니다). / ★ 섀도우스킬(○○) : 기선제압 방어기술 추가 부여 (공격기술 유지한 상태로 기선제압 기술 부여).▶ 해당 카드는 챕터 7 앨범 보상 카드입니다.
- 특수기술: 중급중독공격
- 현재 줄(검토 대상):
  - r1 | 중급중독공격 : AP 1 이상으로 공격시, 상대 유닛이 장비/야수면 3턴간 중급 중독 부여. | on_attack | AP ≥ 1; 상대 유닛이 장비 또는 야수 | ∅ | opponent | apply_status | status=중급중독 | n_turns:3 | high | ∅
  - r2 | 해당 유닛은 소환시 클라이맥스 상태가 부여됩니다 | on_summon | ∅ | ∅ | self | apply_status | status=클라이맥스 | n_turns:1 | medium | 매턴 갱신되는 상태
  - r3 | 아군 덱의 십의자리 수만큼 공/체 감소. | on_status_start | ∅ | ∅ | self | modify_stats | ap=-(아군 덱 장수의 십의 자리 수);hp=-(아군 덱 장수의 십의 자리 수) | n_turns:1 | medium | 공/체의 구체 스탯 및 갱신 방식 확인 필요
  - r4 | 기선제압 방어기술 추가 부여 (공격기술 유지한 상태로 기선제압 기술 부여) | activated | ∅ | 2무소울 | self | grant_skill | skill=기선제압;type=방어기술 | n_turns:1 | medium | 섀도우스킬 ○○ 비용; 기존 공격기술 유지; 기간정리1210:Q1

### X08195 | 주페 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: ★ 강철화 : AP 2 이상으로 공격시, 자신의 AP-2, DP+1 HP+1 한다.▶ 해당 유닛은 소환시 클라이맥스 상태가 부여됩니다. / ★ 클라이맥스 상태 : 아군 덱의 십의자리 수만큼 공/체 감소. (해당 상태는 유닛에 포함되어 있고, 매턴 갱신됩니다). / ★ 섀도우스킬(○○) : 기선제압 방어기술 추가 부여 (공격기술 유지한 상태로 기선제압 기술 부여).▶ 해당 카드는 챕터 7 앨범 보상 카드입니다.
- 특수기술: 강철화
- 현재 줄(검토 대상):
  - r1 | 강철화 : AP 2 이상으로 공격시, 자신의 AP-2, DP+1 HP+1 한다. | on_attack | AP ≥ 2 | ∅ | self | modify_stats | ap=-2;dp=+1;hp=+1 | this_attack | high | ∅
  - r2 | 해당 유닛은 소환시 클라이맥스 상태가 부여됩니다 | on_summon | ∅ | ∅ | self | apply_status | status=클라이맥스 | n_turns:1 | medium | 매턴 갱신되는 상태
  - r3 | 아군 덱의 십의자리 수만큼 공/체 감소. | on_status_start | ∅ | ∅ | self | modify_stats | ap=-(아군 덱 장수의 십의 자리 수);hp=-(아군 덱 장수의 십의 자리 수) | n_turns:1 | medium | 공/체의 구체 스탯 및 갱신 방식 확인 필요
  - r4 | 기선제압 방어기술 추가 부여 (공격기술 유지한 상태로 기선제압 기술 부여) | activated | ∅ | 2무소울 | self | grant_skill | skill=기선제압;type=방어기술 | n_turns:1 | medium | 섀도우스킬 ○○ 비용; 기존 공격기술 유지; 기간정리1210:Q1

### X08196 | 드루아칸 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: ★ 돌진공격 : 상대를 공격시 자신의 AP에 DP를 더해 공격.▶ 해당 유닛은 소환시 클라이맥스 상태가 부여됩니다. / ★ 클라이맥스 상태 : 아군 덱의 십의자리 수만큼 공/체 감소. (해당 상태는 유닛에 포함되어 있고, 매턴 갱신됩니다). / ★ 섀도우스킬(○○) : 기선제압 방어기술 추가 부여 (공격기술 유지한 상태로 기선제압 기술 부여).▶ 해당 카드는 챕터 7 앨범 보상 카드입니다.
- 특수기술: 돌진공격
- 현재 줄(검토 대상):
  - r1 | 돌진공격 : 상대를 공격시 자신의 AP에 DP를 더해 공격. | on_attack | ∅ | ∅ | self | set_attack_power | AP+자신DP | this_attack | high | ∅
  - r2 | 해당 유닛은 소환시 클라이맥스 상태가 부여됩니다 | on_summon | ∅ | ∅ | self | apply_status | status=클라이맥스 | n_turns:1 | medium | 매턴 갱신되는 상태
  - r3 | 아군 덱의 십의자리 수만큼 공/체 감소. | on_status_start | ∅ | ∅ | self | modify_stats | ap=-(아군 덱 장수의 십의 자리 수);hp=-(아군 덱 장수의 십의 자리 수) | n_turns:1 | medium | 공/체의 구체 스탯 및 갱신 방식 확인 필요
  - r4 | 기선제압 방어기술 추가 부여 (공격기술 유지한 상태로 기선제압 기술 부여) | activated | ∅ | 2무소울 | self | grant_skill | skill=기선제압;type=방어기술 | n_turns:1 | medium | 섀도우스킬 ○○ 비용; 기존 공격기술 유지; 기간정리1210:Q1

### X08197 | 루이실라 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: ★ 디펜브레스 : AP 1 이상으로 공격시 아군 핸드 유닛 1에 DP+1 을 한다.▶ 해당 유닛은 소환시 클라이맥스 상태가 부여됩니다. / ★ 클라이맥스 상태 : 아군 덱의 십의자리 수만큼 공/체 감소. (해당 상태는 유닛에 포함되어 있고, 매턴 갱신됩니다). / ★ 섀도우스킬(○○) : 기선제압 방어기술 추가 부여 (공격기술 유지한 상태로 기선제압 기술 부여).▶ 해당 카드는 챕터 7 앨범 보상 카드입니다.
- 특수기술: 디펜브레스
- 현재 줄(검토 대상):
  - r1 | 디펜브레스 : AP 1 이상으로 공격시 아군 핸드 유닛 1에 DP+1 을 한다. | on_attack | AP ≥ 1 | ∅ | ally_hand_unit_one | modify_stats | dp=+1 | hand_then_1turn | high | 기간정리1210:핸드유닛스탯(필드 올리기 전까지 유지, 올린 뒤 1턴 후 원복)
  - r2 | 해당 유닛은 소환시 클라이맥스 상태가 부여됩니다 | on_summon | ∅ | ∅ | self | apply_status | status=클라이맥스 | n_turns:1 | medium | 매턴 갱신되는 상태
  - r3 | 아군 덱의 십의자리 수만큼 공/체 감소. | on_status_start | ∅ | ∅ | self | modify_stats | ap=-(아군 덱 장수의 십의 자리 수);hp=-(아군 덱 장수의 십의 자리 수) | n_turns:1 | medium | 공/체의 구체 스탯 및 갱신 방식 확인 필요
  - r4 | 기선제압 방어기술 추가 부여 (공격기술 유지한 상태로 기선제압 기술 부여) | activated | ∅ | 2무소울 | self | grant_skill | skill=기선제압;type=방어기술 | n_turns:1 | medium | 섀도우스킬 ○○ 비용; 기존 공격기술 유지; 기간정리1210:Q1

### X08198 | 천하명궁 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 마일리지상점이동 / 데스메모리 / 방어시, 자신을 공격한 상대 유닛에게 데스상태 2턴간 부여. / ☆ 섀도우쉬프트 : 자신의 종족과 소속을 아군핸드 유닛1의 종족과 소속으로 영구히 변경. / ▶ 비용 : 1무소울.
- 특수기술: 데스메모리
- 현재 줄(검토 대상):
  - r1 | 방어시, 자신을 공격한 상대 유닛에게 데스상태 2턴간 부여. | on_defend | ∅ | ∅ | opponent | apply_status | status=데스 | n_turns:2 | high | ∅
  - r2 | 자신의 종족과 소속을 아군핸드 유닛1의 종족과 소속으로 영구히 변경. | activated | ∅ | 1무소울 | self | change_affiliation | race=아군핸드 유닛1의 종족;affiliation=아군핸드 유닛1의 소속 | permanent | medium | 섀도우쉬프트; 비용 1무소울
