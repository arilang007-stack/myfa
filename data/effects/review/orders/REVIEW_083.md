# REVIEW_083 — 효과 22개 재검수 (X08078 ~ X08350, 종류: 유닛)

이 작업은 **이미 만들어진 효과 표를 원문과 다시 대조해 틀린 곳을 찾는 일**이다. 새로 분류하는 일이 아니다. 이전 맥락은 없다고 생각하고 아래 순서를 **번호대로** 따른다.

## 순서
1. **`data/effects/review/REVIEW_RULES.md`를 끝까지 읽는다.** 판정 기준·오류 유형·출력 형식이 거기 있다. (읽지 않고 시작하면 결과를 쓸 수 없다.)
2. **`data/effects/orders/LITE_RULES.md`를 끝까지 읽는다.** 허용 값(trigger/target/operation/duration)과 확정 규칙이 거기 있다.
3. 이 파일 아래의 ID 블록을 **위에서부터 하나씩** 읽는다. 블록마다 REVIEW_RULES 3장의 순서(원문 조각 나누기 → 조각마다 대응 줄 찾기 → 줄 점검 → 판정)를 **실제로 수행**한다. 코드·키워드 검색으로 자동 판정하지 않는다.
4. ID마다 판정 한 줄을 `data/effects/review/results/REVIEW_083_verdict.csv`에 쓴다 (OK / FIX / ASK).
5. FIX인 ID는 **그 ID의 줄 전체를 고친 버전**으로 `data/effects/review/results/REVIEW_083_fixrows.csv`에 쓴다 (12열 표준 형식, REVIEW_RULES 6장).
6. 제출 전에 REVIEW_RULES 8장의 자체 점검을 한다.
7. `data/effects/PROGRESS.md` 맨 아래에 한 줄 추가하고, 작업 브랜치 `chatgpt-workspace`에만 저장한다(`main`은 읽기 전용). 그다음 **멈추고** 보고한다. 다음 주문서는 사용자가 지시할 때만 시작한다.

- 결과 파일 1: `data/effects/review/results/REVIEW_083_verdict.csv`
- 결과 파일 2: `data/effects/review/results/REVIEW_083_fixrows.csv` (FIX가 하나도 없으면 헤더만 있는 파일)
- 보고 형식(한 줄): `REVIEW_083 완료. ID 22/22, OK a / FIX b / ASK c, 불확실: X0….`
- 이 파일에 있는 ID만 다룬다. 다른 ID·다른 파일의 내용을 가져와 섞지 않는다.

## 줄 표기법
현재 줄은 `r번호 | source_span | trigger | condition | cost | target | operation | value | duration | confidence | note` 순서다. `∅`는 빈칸이다. 원문의 `/`는 카드 위 줄바꿈 자리이므로 문장을 이어서 읽는다.

---

### X08078 | 엔리케 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 순간의매력 / AP1이상 공격시 상대에 부여되어 있는 모든 상태를 제거 후 속박상태 2턴간 부여. / ▶ 해당 유닛은 필드 소환시 회피상태를 스스로 1턴 부여하며 소환됩니다. / ★ 회피 상태 : 소울 코스트 시점에 덱으로 이동(유지비 지불안함). / ★ 속박 상태 : 매턴 소울코스트시에 상대 필드 맨뒤로 이동. / ※ 상대에 상태 없어도 속박상태가 부여됩니다.
- 특수기술: 순간의매력
- 현재 줄(검토 대상):
  - r1 | AP1이상 공격시 상대에 부여되어 있는 모든 상태를 제거 | on_attack | AP ≥ 1 | ∅ | opponent | remove_status | status=all | instant | high | ∅
  - r2 | 속박상태 2턴간 부여. | on_attack | AP ≥ 1 | ∅ | opponent | apply_status | status=속박 | n_turns:2 | high | 상대에게 상태가 없어도 속박을 부여.
  - r3 | 해당 유닛은 필드 소환시 회피상태를 스스로 1턴 부여하며 소환됩니다. | on_summon | ∅ | ∅ | self | apply_status | status=회피 | n_turns:1 | high | ∅
  - r4 | 소울 코스트 시점에 덱으로 이동(유지비 지불안함). | on_soul_cost | 상태=회피 | ∅ | self | move_card | destination=덱;upkeep_paid=false | instant | high | 회피 상태 설명.
  - r5 | 매턴 소울코스트시에 상대 필드 맨뒤로 이동. | on_soul_cost | 상태=속박 | ∅ | opponent | move_card | destination=적 필드 맨뒤 | instant | high | 속박 상태 설명.

### X08080 | 죽음의집행자 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 흡혈공격 / AP1 이상으로 공격시 상대에게 준 HP 데미지의 50%를(올림) 자신의 HP에 더한다. / ▶ 해당 유닛은 카운트와 상성을 가지고 있습니다. / 카운트 → 죽음의집행자S : AP +1. / 죽음의집행자S → 카운트 : AP/HP +1.
- 특수기술: 흡혈공격/집행
- 현재 줄(검토 대상):
  - r1 | AP1 이상으로 공격시 상대에게 준 HP 데미지의 50%를(올림) 자신의 HP에 더한다. | on_attack | AP ≥ 1 | ∅ | self | modify_stats | hp=+(준 HP 데미지×50%, 올림) | this_attack | high | 흡혈공격.
  - r2 | 카운트 → 죽음의집행자S : AP +1. | passive | 상성카드=죽음의집행자S | ∅ | other | modify_stats | ap=+1 | while_on_field | high | ∅
  - r3 | 죽음의집행자S → 카운트 : AP/HP +1. | passive | 상성카드=카운트 | ∅ | other | modify_stats | ap=+1;hp=+1 | while_on_field | high | ∅

### X08102 | 와판야 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 샌드웜소환(공격기술) : 공격시 해당 히어로가 지닌 히어로 능력 카운터 수가 1 상승합니다. / ★ 샌드웜소환(히어로, 2카운터) : 사용시, 아군 핸드 유닛 1을 소환소울을 유지한 채 샌드웜(에피소드1)으로 변경. / ▶ 좌측 히어로 창을 클릭한 후 자신의 메인페이즈에 활성화된 버튼을 눌러 사용이 가능합니다(대지속성 히어로 레벨 11이상 필요). / ▶ 히어로 특수능력은 고유능력으로 복사의 대상이 되지 않습니다.
- 특수기술: 대지
- 현재 줄(검토 대상):
  - r1 | 공격시 해당 히어로가 지닌 히어로 능력 카운터 수가 1 상승합니다 | on_attack | ∅ | ∅ | own_player | modify_hero_point | hero_point=히어로 능력 카운터;value=+1 | instant | high | 사용자 확정: 히어로 능력 카운터 증감은 히어로 포인트 증감과 같은 개념; 기간정리1210:R1
  - r2 | 사용시, 아군 핸드 유닛 1을 소환소울을 유지한 채 샌드웜(에피소드1)으로 변경 | activated | 히어로 능력 카운터 2 | ∅ | ally_hand_unit_one | transform_card | card=샌드웜(에피소드1);preserve_summon_soul=true | n_turns:1 | high | 핸드 첫 번째 유닛의 소환 소울 유지

### X08103 | 빛의지도자 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 노병의신념(공격기술) : 공격시 해당 히어로가 지닌 히어로 능력 카운터 수가 1 상승합니다. / ★ 노병의신념(히어로, 3카운터) : 사용시, 아군 핸드에 위치한 유닛 모두 트윙클소속으로 영구히 변경 후 핸드 유닛 1을 프링콘으로, 핸드 유닛 2를 게르던으로 변경. / ▶ 좌측 히어로 창을 클릭한 후 자신의 메인페이즈에 활성화된 버튼을 눌러 사용이 가능합니다(빛속성 히어로 레벨 11이상 필요). / ▶ 히어로 특수능력은 고유능력으로 복사의 대상이 되지 않습니다.
- 특수기술: 일반공격
- 현재 줄(검토 대상):
  - r1 | 공격시 해당 히어로가 지닌 히어로 능력 카운터 수가 1 상승합니다 | on_attack | ∅ | ∅ | own_player | modify_hero_point | hero_point=히어로 능력 카운터;value=+1 | permanent | high | 사용자 확정: 히어로 능력 카운터 증감은 히어로 포인트 증감과 같은 개념
  - r2 | 아군 핸드에 위치한 유닛 모두 트윙클소속으로 영구히 변경 | activated | 히어로 능력 카운터 3 | ∅ | ally_hand_all | change_affiliation | affiliation=트윙클 | permanent | high | ∅
  - r3 | 핸드 유닛 1을 프링콘으로 | activated | 히어로 능력 카운터 3 | ∅ | ally_hand_unit_one | transform_card | card=프링콘 | n_turns:1 | high | 소속을 트윙클로 변경한 뒤 첫 번째 핸드 유닛 교체
  - r4 | 핸드 유닛 2를 게르던으로 | activated | 히어로 능력 카운터 3 | ∅ | other | transform_card | card=게르던;hand_position=2 | n_turns:1 | high | 핸드 유닛 2번 대상은 전용 target enum이 없어 other로 보존

### X08184 | 스켈톤해적 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 저주공격 : AP1 이상으로 공격시 상대 AP, DP-2 / ▶ 해당 유닛은 소환시 하급강화 상태가 1턴간 부여됩니다. / ▶ 하급강화 상태 : AP+2
- 특수기술: 저주공격
- 현재 줄(검토 대상):
  - r1 | 저주공격 : AP1 이상으로 공격시 상대 AP, DP-2 | on_attack | AP ≥ 1 | ∅ | opponent | modify_stats | ap=-2;dp=-2 | n_turns:1 | high | ∅
  - r2 | 해당 유닛은 소환시 하급강화 상태가 1턴간 부여됩니다 | on_summon | ∅ | ∅ | self | apply_status | status=하급강화 | n_turns:1 | high | ∅
  - r3 | 하급강화 상태 : AP+2 | on_status_start | ∅ | ∅ | self | modify_stats | ap=+2 | n_turns:1 | high | ∅

### X08186 | 헤네르나 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 기술감지 : AP 1이상으로 공격시, 적 유닛이 일반공격 유닛이 아닐 경우 +1 추가 데미지. / ▶ 해당 유닛은 소환시 하급강화 상태가 1턴간 부여됩니다. / ▶ 하급강화 상태 : AP+2
- 특수기술: 기술감지
- 현재 줄(검토 대상):
  - r1 | 기술감지 : AP 1이상으로 공격시, 적 유닛이 일반공격 유닛이 아닐 경우 +1 추가 데미지. | on_attack | AP ≥ 1; 적 유닛이 일반공격 유닛이 아님 | ∅ | opponent | add_bonus_damage | 1 | this_attack | high | ∅
  - r2 | 해당 유닛은 소환시 하급강화 상태가 1턴간 부여됩니다 | on_summon | ∅ | ∅ | self | apply_status | status=하급강화 | n_turns:1 | high | ∅
  - r3 | 하급강화 상태 : AP+2 | on_status_start | ∅ | ∅ | self | modify_stats | ap=+2 | n_turns:1 | high | ∅

### X08187 | 하코 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 주문봉쇄 : AP1 이상으로 공격시 상대가 마법이면 상대는 AP,DP=0 이 된다. / ▶ 해당 유닛은 소환시 중급생명회복 상태가 1턴간 부여됩니다. / ▶ 중급생명회복 상태 : HP+2
- 특수기술: 주문봉쇄
- 현재 줄(검토 대상):
  - r1 | 주문봉쇄 : AP1 이상으로 공격시 상대가 마법이면 상대는 AP,DP=0 이 된다. | on_attack | AP ≥ 1; 상대가 마법 | ∅ | opponent | set_stats | ap=0;dp=0 | n_turns:1 | high | ∅
  - r2 | 해당 유닛은 소환시 중급생명회복 상태가 1턴간 부여됩니다 | on_summon | ∅ | ∅ | self | apply_status | status=중급생명회복 | n_turns:1 | high | ∅
  - r3 | 중급생명회복 상태 : HP+2 | on_status_start | ∅ | ∅ | self | modify_stats | hp=+2 | n_turns:1 | high | ∅

### X08188 | 밀튼집사 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 환상봉인 : AP 1이상으로 공격시, 적 유닛이 상태보유 유닛이면 AP/DP=0. / ▶ 해당 유닛은 소환시 하급강화 상태가 1턴간 부여됩니다. / ▶ 하급강화 상태 : AP+2
- 특수기술: 환상봉인
- 현재 줄(검토 대상):
  - r1 | 환상봉인 : AP 1이상으로 공격시, 적 유닛이 상태보유 유닛이면 AP/DP=0. | on_attack | AP ≥ 1; 적 유닛이 상태 보유 | ∅ | opponent | set_stats | ap=0;dp=0 | n_turns:1 | high | ∅
  - r2 | 해당 유닛은 소환시 하급강화 상태가 1턴간 부여됩니다 | on_summon | ∅ | ∅ | self | apply_status | status=하급강화 | n_turns:1 | high | ∅
  - r3 | 하급강화 상태 : AP+2 | on_status_start | ∅ | ∅ | self | modify_stats | ap=+2 | n_turns:1 | high | ∅

### X08189 | 하즈나리쉬 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 분기공격 : AP1이상으로 공격시, 상대 유닛이 DP1이상이면, AP+2/HP+1. / ▶ 해당 유닛은 소환시 중급생명회복 상태가 1턴간 부여됩니다. / ▶ 중급생명회복 상태 : HP+2
- 특수기술: 분기공격
- 현재 줄(검토 대상):
  - r1 | 분기공격 : AP1이상으로 공격시, 상대 유닛이 DP1이상이면, AP+2/HP+1. | on_attack | AP ≥ 1; 상대 DP ≥ 1 | ∅ | self | modify_stats | ap=+2;hp=+1 | this_attack | high | ∅
  - r2 | 해당 유닛은 소환시 중급생명회복 상태가 1턴간 부여됩니다 | on_summon | ∅ | ∅ | self | apply_status | status=중급생명회복 | n_turns:1 | high | ∅
  - r3 | 중급생명회복 상태 : HP+2 | on_status_start | ∅ | ∅ | self | modify_stats | hp=+2 | n_turns:1 | high | ∅

### X08216 | 글라디오나 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: ★ 인해전술(공격기술) : 공격시 해당 히어로가 지닌 히어로 능력 카운터 수가 1 상승합니다. / ★ 인해전술(히어로, 3카운터) : 사용시, 아군 핸드 카드 1을 소각하고, 소각 카드 종류에 따라 소드맨 혹은 포위공격을 아군 필드 빈공간 1에 소환한다.지형 : 소드맨 1장.유닛/마법 : 소드맨 2장.아이템/인첸트 : 소드맨 1장, 포위공격 1장.▶ 소드맨 : ●●●, 일반공격, 장비, 3+C2/0+C1/3.▶ 포위공격 : 아군 유닛이 4개면, 적군 필드 유닛 1 파괴.▶ 좌측 히어로 창을 클릭한 후 자신의 메인페이즈에 활성화된 버튼을 눌러 사용이 가능합니다(금속속성 히어로 레벨 16 이상 필요).▶ 히어로 특수능력은 카드복사의 대상이 되지 않습니다.
- 특수기술: 일반공격/금속
- 현재 줄(검토 대상):
  - r1 | 공격시 해당 히어로가 지닌 히어로 능력 카운터 수가 1 상승합니다. | on_attack | ∅ | ∅ | own_player | modify_hero_point | hero_point=히어로 능력 카운터;value=+1 | instant | high | 사용자 확정: 히어로 능력 카운터 증감은 히어로 포인트 증감과 같은 개념; 기간정리1210:R1
  - r2 | 사용시, 아군 핸드 카드 1을 소각하고, | activated | 금속속성 히어로 레벨 ≥ 16 | 3카운터 | ally_hand_card_one | discard_card | count=1;from=아군 핸드 | instant | high | ∅
  - r3 | 지형 : 소드맨 1장. | activated | 소각 카드 종류=지형 | 3카운터 | ally_empty_slot | create_card | card=소드맨;count=1 | instant | high | ∅
  - r4 | 유닛/마법 : 소드맨 2장. | activated | 소각 카드 종류=유닛 또는 마법 | 3카운터 | ally_empty_slot | create_card | card=소드맨;count=2 | instant | high | ∅
  - r5 | 아이템/인첸트 : 소드맨 1장, | activated | 소각 카드 종류=아이템 또는 인첸트 | 3카운터 | ally_empty_slot | create_card | card=소드맨;count=1 | instant | high | ∅
  - r6 | 포위공격 1장. | activated | 소각 카드 종류=아이템 또는 인첸트 | 3카운터 | ally_empty_slot | create_card | card=포위공격;count=1 | instant | high | ∅
  - r7 | 아군 유닛이 4개면, 적군 필드 유닛 1 파괴. | on_summon | 포위공격 소환; 아군 유닛 수=4 | ∅ | enemy_field_unit_1 | destroy | ∅ | instant | high | ∅

### X08218 | 세아크라 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: ★ 여신의가호(공격기술) : 공격시 해당 히어로가 지닌 히어로 능력 카운터 수가 1 상승합니다. / ★ 여신의가호(히어로, 3카운터) : 사용시, 아군 핸드 카드수와 아군 핸드 빈공간수를 비교하여 아군 핸드 카드 수가 많으면 천상의힘부여 1장, 아군 핸드 빈공간 수가 많으면 홀리힐 1장, 같으면 천상의힘부여,홀리힐을 각각 1장씩 아군 필드 빈공간에 소환한다.▶ 천상의힘부여 : 아군 유닛 1의 AP +3, 적군 유닛 1의 AP -3.▶ 홀리힐 : 아군 유닛 1의 HP +4.▶ 좌측 히어로 창을 클릭한 후 자신의 메인페이즈에 활성화된 버튼을 눌러 사용이 가능합니다(빛속성 히어로 레벨 16 이상 필요).▶ 히어로 특수능력은 카드복사의 대상이 되지 않습니다.
- 특수기술: 일반공격
- 현재 줄(검토 대상):
  - r1 | 공격시 해당 히어로가 지닌 히어로 능력 카운터 수가 1 상승합니다. | on_attack | ∅ | ∅ | own_player | modify_hero_point | hero_point=히어로 능력 카운터;value=+1 | instant | high | 사용자 확정: 히어로 능력 카운터 증감은 히어로 포인트 증감과 같은 개념; 기간정리1210:R1
  - r2 | 아군 핸드 카드 수가 많으면 천상의힘부여 1장, | activated | 빛속성 히어로 레벨 ≥ 16; 핸드 카드 수 > 핸드 빈공간 수 | 3카운터 | ally_empty_slot | create_card | card=천상의힘부여;count=1 | instant | high | ∅
  - r3 | 아군 핸드 빈공간 수가 많으면 홀리힐 1장, | activated | 빛속성 히어로 레벨 ≥ 16; 핸드 빈공간 수 > 핸드 카드 수 | 3카운터 | ally_empty_slot | create_card | card=홀리힐;count=1 | instant | high | ∅
  - r4 | 같으면 천상의힘부여, | activated | 빛속성 히어로 레벨 ≥ 16; 핸드 카드 수 = 핸드 빈공간 수 | 3카운터 | ally_empty_slot | create_card | card=천상의힘부여;count=1 | instant | high | ∅
  - r5 | 홀리힐을 각각 1장씩 아군 필드 빈공간에 소환한다. | activated | 빛속성 히어로 레벨 ≥ 16; 핸드 카드 수 = 핸드 빈공간 수 | 3카운터 | ally_empty_slot | create_card | card=홀리힐;count=1 | instant | high | ∅
  - r6 | 아군 유닛 1의 AP +3, | on_summon | 천상의힘부여 소환 | ∅ | ally_field_unit_1 | modify_stats | ap=+3 | n_turns:1 | high | ∅
  - r7 | 적군 유닛 1의 AP -3. | on_summon | 천상의힘부여 소환 | ∅ | enemy_field_unit_1 | modify_stats | ap=-3 | n_turns:1 | high | ∅
  - r8 | 아군 유닛 1의 HP +4. | on_summon | 홀리힐 소환 | ∅ | ally_field_unit_1 | modify_stats | hp=+4 | n_turns:1 | high | ∅

### X08255 | 밧슈 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 마일리지상점이동 / 블러드어택 : AP1 이상 공격시, 아군 핸드 유닛1의 AP+3 / ▶ 해당 카드는 1차 강화능력을 가지고 있습니다. / ▶ 1차강화능력 : 핸드에서 소각장으로 버릴 경우 사용가능한 무소울 1을 생성.
- 특수기술: 블러드어택
- 현재 줄(검토 대상):
  - r1 | 마일리지상점이동 | passive | ∅ | ∅ | self | none | ∅ | instant | high | 획득처 정보; 기간정리1210:R4b
  - r2 | 핸드에서 소각장으로 버릴 경우 사용가능한 무소울 1을 생성. | on_discard | 핸드에서 소각장으로 버릴 때 | ∅ | own_player | generate_soul | type=무소울;count=1 | instant | high | 1차 강화능력 공통 규칙
  - r3 | AP1 이상 공격시, 아군 핸드 유닛1의 AP+3 | on_attack | AP ≥ 1 | ∅ | ally_hand_unit_one | modify_stats | ap=+3 | hand_then_1turn | high | 블러드어택; 기간정리1210:핸드유닛스탯(필드 올리기 전까지 유지, 올린 뒤 1턴 후 원복)

### X08258 | 기사룡 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 마일리지상점이동 / 기선제압 : 적군이 아군보다 이하 레벨일 경우 데미지를 1 덜 받는다. / ▶ 해당 카드는 1차 강화능력을 가지고 있습니다. / ▶ 1차강화능력 : 핸드에서 소각장으로 버릴 경우 사용가능한 무소울 1을 생성.
- 특수기술: 기선제압
- 현재 줄(검토 대상):
  - r1 | 마일리지상점이동 | passive | ∅ | ∅ | self | none | ∅ | instant | high | 획득처 정보; 기간정리1210:R4b
  - r2 | 핸드에서 소각장으로 버릴 경우 사용가능한 무소울 1을 생성. | on_discard | 핸드에서 소각장으로 버릴 때 | ∅ | own_player | generate_soul | type=무소울;count=1 | instant | high | 1차 강화능력 공통 규칙
  - r3 | 적군이 아군보다 이하 레벨일 경우 데미지를 1 덜 받는다. | on_damaged | 상대 레벨 ≤ 자신 레벨 | ∅ | self | reduce_damage_taken | damage=1 | this_attack | high | 기선제압

### X08259 | 거대한용사 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 마일리지상점이동 / 멀티어택 : AP1이상으로 공격시, 적 다음 유닛 HP-1. / ▶ 해당 카드는 1차 강화능력을 가지고 있습니다. / ▶ 1차강화능력 : 핸드에서 소각장으로 버릴 경우 사용가능한 무소울 1을 생성.
- 특수기술: 멀티어택
- 현재 줄(검토 대상):
  - r1 | 마일리지상점이동 | passive | ∅ | ∅ | self | none | ∅ | instant | high | 획득처 정보; 기간정리1210:R4b
  - r2 | 핸드에서 소각장으로 버릴 경우 사용가능한 무소울 1을 생성. | on_discard | 핸드에서 소각장으로 버릴 때 | ∅ | own_player | generate_soul | type=무소울;count=1 | instant | high | 1차 강화능력 공통 규칙
  - r3 | AP1이상으로 공격시, 적 다음 유닛 HP-1. | on_attack | AP ≥ 1 | ∅ | next_enemy_field_unit | modify_stats | hp=-1 | n_turns:1 | high | 멀티어택

### X08260 | 올라벤투스 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 마일리지상점이동 / 방어무시 : 상대의 DP를 무시하고 HP를 직접 공격한다. / ▶ 해당 카드는 1차 강화능력을 가지고 있습니다. / ▶ 1차강화능력 : 핸드에서 소각장으로 버릴 경우 사용가능한 무소울 1을 생성.
- 특수기술: 방어무시
- 현재 줄(검토 대상):
  - r1 | 마일리지상점이동 | passive | ∅ | ∅ | self | none | ∅ | instant | high | 획득처 정보; 기간정리1210:R4b
  - r2 | 핸드에서 소각장으로 버릴 경우 사용가능한 무소울 1을 생성. | on_discard | 핸드에서 소각장으로 버릴 때 | ∅ | own_player | generate_soul | type=무소울;count=1 | instant | high | 1차 강화능력 공통 규칙
  - r3 | 상대의 DP를 무시하고 HP를 직접 공격한다. | on_attack | ∅ | ∅ | opponent | ignore_dp | ∅ | this_attack | high | 방어무시

### X08278 | 번개뱀장어 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 마일리지상점이동 / 치명공격 : AP1 이상으로 공격시 상대의 HP=1. / ▶ 섀도우펌핑 AP+2 ○○ : 자신의 AP +2. / ▶ 해당 카드는 1차 강화능력을 가지고 있습니다. / ▶ 1차강화능력 : 핸드에서 소각장으로 버릴 경우 사용가능한 무소울 1을 생성. / ▶ 강화연구소 이벤트 Season1에서 획득 가능한 카드입니다.
- 특수기술: 치명공격
- 현재 줄(검토 대상):
  - r1 | AP1 이상으로 공격시 상대의 HP=1. | on_attack | AP 1 이상 공격 | ∅ | enemy_field_unit_1 | set_stats | HP=1 | n_turns:1 | high | 치명공격
  - r2 | 섀도우펌핑 AP+2 ○○ : 자신의 AP +2. | activated | ∅ | ○○ | self | modify_stats | AP+2 | n_turns:1 | high | 섀도우펌핑; 소울 비용 ○○
  - r3 | 핸드에서 소각장으로 버릴 경우 사용가능한 무소울 1을 생성. | on_discard | 핸드에서 소각장으로 버림 | ∅ | own_player | generate_soul | 사용 가능 무소울 +1 | instant | high | 1차 강화능력

### X08289 | 하르커디움 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 마일리지상점이동 / 생명의대지 : 적 파괴시, 자신의 유지비를 1 증가시킨 후, 라이프를 1 증가시킨다(유지비 미증가시 미적용). / ▶ 해당 능력은 유닛 카드 고유능력이므로 복사의 대상이 되지 않습니다 / ☆ 섀도우오라 : 대지소울● - 적 필드 유닛 전체 AP/DP -1(연속 사용시 사용소울 1 증가).
- 특수기술: 생명의대지
- 현재 줄(검토 대상):
  - r1 | 자신의 유지비를 1 증가 | on_kill | 적 유닛 파괴 | ∅ | self | modify_upkeep | 유지비+1 | instant | high | 생명의대지
  - r2 | 라이프를 1 증가 | on_kill | 적 유닛 파괴; 유지비 증가 성공 | ∅ | own_player | modify_life | 라이프+1 | instant | high | 생명의대지
  - r3 | 적 필드 유닛 전체 AP/DP -1 | activated | 대지소울● 지불 | ● | all_enemies | modify_stats | AP-1, DP-1 | instant | high | 섀도우오라

### X08292 | 타르라하 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 광폭의화염 : 공격시 해당 히어로가 지닌 히어로 능력 카운터 수가 1 상승합니다. / ★ 광폭의화염(히어로, 3카운터) : 아군 필드 유닛 1의 킬을 1 증가시킨 후 아군필드 맨 앞에 화룡의가호 1 생성. / ▶ 좌측 히어로 창을 클릭한 후 자신의 메인페이즈에 활성화된 버튼을 눌러 사용이 가능합니다(불속성 히어로 레벨 11 이상 필요). / ▶ 히어로 특수능력은 카드복사의 대상이 되지 않습니다.
- 특수기술: 일반공격
- 현재 줄(검토 대상):
  - r1 | 해당 히어로가 지닌 히어로 능력 카운터 수가 1 상승 | on_attack | ∅ | ∅ | own_player | modify_hero_point | 광폭의화염 카운터+1 | instant | high | ∅
  - r2 | 아군 필드 유닛 1의 킬을 1 증가 | activated | 히어로 능력 3카운터 소비; 불속성 히어로 레벨≥11 | ∅ | ally_field_unit_1 | modify_stats | 킬수+1 | instant | high | 광폭의화염
  - r3 | 아군필드 맨 앞에 화룡의가호 1 생성 | activated | 히어로 능력 3카운터 소비 | ∅ | ally_field_unit_1 | create_card | 화룡의가호 1; 필드 맨 앞 | instant | high | 광폭의화염

### X08302 | 전쟁의마신 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 마일리지상점이동 / 권능 : 자신 파괴시, 아군 핸드 유닛 1을 함께 파괴하고, 적 필드 맨뒤 유닛 1과 적 핸드 맨뒤 유닛 1을 파괴 / (적 필드 유닛 1만 존재하고 해당 유닛에게 전쟁의마신이 파괴되는 경우에도 해당 적 유닛 파괴.) / By - butterpree
- 특수기술: 권능
- 현재 줄(검토 대상):
  - r1 | 아군 핸드 유닛 1을 함께 파괴 | on_destroy | 자신 파괴시 | ∅ | ally_hand_unit_one | destroy | 아군 핸드 유닛 1 파괴 | instant | high | 권능
  - r2 | 적 필드 맨뒤 유닛 1과 | on_destroy | 자신 파괴시 | ∅ | last_enemy_field_unit | destroy | 적 필드 맨뒤 유닛 1 파괴 | instant | high | 권능
  - r3 | 적 핸드 맨뒤 유닛 1을 파괴 | on_destroy | 자신 파괴시 | ∅ | enemy_hand_unit_one | destroy | 적 핸드 맨뒤 유닛 1 파괴 | instant | high | 권능

### X08312 | 고귀한자 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 마일리지상점이동 / ▶ 해당 유닛은 소환시 눈높이교육 상태가 무한턴 부여됩니다. / ★ 눈높이교육 : 자신의 무소울 이하 레벨을 가진 적 필드 유닛 전체 공방 -3
- 특수기술: 일반공격
- 현재 줄(검토 대상):
  - r1 | 해당 유닛은 소환시 눈높이교육 상태가 무한턴 부여됩니다 | on_summon | ∅ | ∅ | self | apply_status | 눈높이교육 | persistent | high | ∅

### X08349 | 대지의전사 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: ★ 전사의용맹 : 적 1 파괴시, 자신에게 패황의대부 장착. / ★ 패황의대부 : ○○○ 강한공포 +2/+1/+1
- 특수기술: 전사의용맹/패황의대부
- 현재 줄(검토 대상):
  - r1 | 적 1 파괴시, 자신에게 패황의대부 장착. | on_kill | 적 1 파괴시 | ∅ | self | equip_card | 패황의대부 | instant | high | ∅

### X08350 | 하늘의용사 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: ★ 용사의충성 : 적 1 파괴시, 자신에게 패황의갑주 장착. / ★ 패황의갑주 : ○○○ 0/+2/+1 DC+1
- 특수기술: 용사의충성
- 현재 줄(검토 대상):
  - r1 | 적 1 파괴시, 자신에게 패황의갑주 장착. | on_kill | 적 1 파괴시 | ∅ | self | equip_card | 패황의갑주 | instant | high | ∅
