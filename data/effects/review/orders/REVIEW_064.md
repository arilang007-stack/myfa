# REVIEW_064 — 효과 55개 재검수 (X03580 ~ X03769, 종류: 마법)

이 작업은 **이미 만들어진 효과 표를 원문과 다시 대조해 틀린 곳을 찾는 일**이다. 새로 분류하는 일이 아니다. 이전 맥락은 없다고 생각하고 아래 순서를 **번호대로** 따른다.

## 순서
1. **`data/effects/review/REVIEW_RULES.md`를 끝까지 읽는다.** 판정 기준·오류 유형·출력 형식이 거기 있다. (읽지 않고 시작하면 결과를 쓸 수 없다.)
2. **`data/effects/orders/LITE_RULES.md`를 끝까지 읽는다.** 허용 값(trigger/target/operation/duration)과 확정 규칙이 거기 있다.
3. 이 파일 아래의 ID 블록을 **위에서부터 하나씩** 읽는다. 블록마다 REVIEW_RULES 3장의 순서(원문 조각 나누기 → 조각마다 대응 줄 찾기 → 줄 점검 → 판정)를 **실제로 수행**한다. 코드·키워드 검색으로 자동 판정하지 않는다.
4. ID마다 판정 한 줄을 `data/effects/review/results/REVIEW_064_verdict.csv`에 쓴다 (OK / FIX / ASK).
5. FIX인 ID는 **그 ID의 줄 전체를 고친 버전**으로 `data/effects/review/results/REVIEW_064_fixrows.csv`에 쓴다 (12열 표준 형식, REVIEW_RULES 6장).
6. 제출 전에 REVIEW_RULES 8장의 자체 점검을 한다.
7. `data/effects/PROGRESS.md` 맨 아래에 한 줄 추가하고, 작업 브랜치 `chatgpt-workspace`에만 저장한다(`main`은 읽기 전용). 그다음 **멈추고** 보고한다. 다음 주문서는 사용자가 지시할 때만 시작한다.

- 결과 파일 1: `data/effects/review/results/REVIEW_064_verdict.csv`
- 결과 파일 2: `data/effects/review/results/REVIEW_064_fixrows.csv` (FIX가 하나도 없으면 헤더만 있는 파일)
- 보고 형식(한 줄): `REVIEW_064 완료. ID 55/55, OK a / FIX b / ASK c, 불확실: X0….`
- 이 파일에 있는 ID만 다룬다. 다른 ID·다른 파일의 내용을 가져와 섞지 않는다.

## 줄 표기법
현재 줄은 `r번호 | source_span | trigger | condition | cost | target | operation | value | duration | confidence | note` 순서다. `∅`는 빈칸이다. 원문의 `/`는 카드 위 줄바꿈 자리이므로 문장을 이어서 읽는다.

---

### X03580 | 마신의도움 | 마법 | 카드 1장
- 효과문: 아군 소각장 맨위 유닛 1 / 을 소각, 소각한 유닛의 / 레벨이 아군 필드 유닛 전 / 체의 레벨이 된다. 소울은 / 모두 불유소울로 변경.
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 아군 소각장 맨위 유닛 1 / 을 소각 | activated | ∅ | ∅ | ally_discard_pile | discard_card | count=1;from=top;card_type=unit | instant | high | ∅
  - r2 | 레벨이 아군 필드 유닛 전 / 체의 레벨이 된다. | activated | 앞 단계에서 소각한 유닛의 레벨 | ∅ | all_allies | set_stats | level=소각한 유닛의 레벨 | n_turns:1 | high | 아군 필드 유닛 전체의 레벨을 같은 값으로 설정
  - r3 | 소울은 / 모두 불유소울로 변경. | activated | ∅ | ∅ | own_player | convert_soul | from=all;to=불유소울 | instant | medium | 소울 종류를 불유소울로 통일

### X03581 | 악마의장난 | 마법 | 카드 1장
- 효과문: 턴 일의 자리수보다 AP가 / 낮은 필드 유닛은 턴 일의 / 자리수에서 자신 AP를 뺀 / 수가 각각의 AP가 된다.
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 턴 일의 / 자리수에서 자신 AP를 뺀 / 수가 각각의 AP가 된다. | activated | 현재 AP가 턴 일의 자리수보다 낮은 필드 유닛 | ∅ | other | set_stats | ap=(턴 일의 자리수-자신 AP) | n_turns:1 | medium | 아군·적군 필드 유닛 전체 중 조건을 만족하는 대상

### X03587 | 멈춰진공간 | 마법 | 카드 1장
- 효과문: 남은 무소울수가 짝수면 / 필드 장비/마법 유닛 행 / 동불능, 홀수면 필드 장비/ / 야수 행동불능.(0솔 무효)
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 남은 무소울수가 짝수면 / 필드 장비/마법 유닛 행 / 동불능 | activated | 남은 무소울 수가 짝수; 0이면 발동하지 않음 | ∅ | other | apply_status | status=행동불능;unit_type=장비 또는 마법 | n_turns:1 | medium | 양 진영 필드의 장비/마법 유닛 대상
  - r2 | 홀수면 필드 장비/ / 야수 행동불능. | activated | 남은 무소울 수가 홀수 | ∅ | other | apply_status | status=행동불능;unit_type=장비 또는 야수 | n_turns:1 | medium | 양 진영 필드의 장비/야수 유닛 대상

### X03588 | 귀환 | 마법 | 카드 1장
- 효과문: 적 핸드 유닛 1이 아군 필 / 드 유닛 1의 레벨보다 낮 / 을 경우 적 핸드 유닛 1을 / 아군필드 맨 뒤에 행불 / 로 이동 후 아군 1도 행불.
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 적 핸드 유닛 1을 / 아군필드 맨 뒤에 | activated | 적 핸드 유닛 1 레벨 < 아군 필드 유닛 1 레벨 | ∅ | enemy_hand_unit_one | move_card | destination=아군 필드 맨 뒤 | instant | medium | 조건 충족 시 적 핸드 유닛을 아군 필드 맨 뒤로 이동
  - r2 | 행불 / 로 이동 | activated | 앞 단계에서 이동한 유닛 | ∅ | last_ally_field_unit | apply_status | status=행동불능 | n_turns:1 | medium | 이동한 적 유닛에 행동불능 부여
  - r3 | 아군 1도 행불. | activated | 앞 단계 조건 충족 | ∅ | ally_field_unit_1 | apply_status | status=행동불능 | n_turns:1 | high | ∅

### X03591 | 트리키다운 | 마법 | 카드 1장
- 효과문: 적군 유닛 HP의 합에서 AP / 의 합을 뺀 후 나오는 수가 / 양수일 경우 그 수로 적 1 / 부터 HP 단계별 데미지
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 그 수로 적 1 / 부터 HP 단계별 데미지 | activated | 적군 전체 HP 합-AP 합 > 0 | ∅ | enemy_field_unit_1 | deal_damage | hp_damage=적군 전체 HP 합-AP 합;order=HP;start=적군 필드 유닛 1 | instant | medium | 적군 필드 유닛 1부터 단계별로 적용하는 대상 진행 방식은 원문 외 추정하지 않음

### X03592 | 매직셉터 | 마법 | 카드 1장
- 효과문: 아군 유닛 1 Lv이 적군 핸 / 드 마법1 보다 높으면 아군 / 유닛 1에 적 핸드 마법1 을 / 복사(유닛상태로행동결정)
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 유닛 1에 적 핸드 마법1 을 / 복사(유닛상태로행동결정) | activated | 아군 필드 유닛 1 레벨 > 적군 핸드 마법 1 레벨 | ∅ | ally_field_unit_1 | other | action=적군 핸드 마법 1 복사;state=유닛;action_order=복사 시점에 결정 | n_turns:1 | low | 마법을 유닛 상태로 복사한다는 동작의 내부 구현 방식이 허용 operation에 없어 other; 기간정리1210:R2/Q3

### X03594 | 아머피어싱 | 마법 | 카드 1장
- 효과문: 적 필드 유닛 DP합만큼 아 / 군 필드 유닛 전체 HP증가 / 후 적 전체 DP=0. / 아군핸드 필드 유닛 모두 / 가드면 HP 증가 수치 +2
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 아 / 군 필드 유닛 전체 HP증가 | activated | 아군 핸드 및 필드 유닛이 모두 가드이면 HP 증가량 +2 | ∅ | all_allies | modify_stats | hp=+(적 필드 유닛 전체 DP 합);bonus=+2 if all ally hand+field units are guard | n_turns:1 | medium | 가드 조건은 원문 괄호 설명에 따라 HP 증가량에만 적용
  - r2 | 후 적 전체 DP=0. | activated | ∅ | ∅ | all_enemies | set_stats | dp=0 | n_turns:1 | high | ∅
  - r3 | 아군핸드 필드 유닛 모두 / 가드면 HP 증가 수치 +2 | activated | 아군 핸드 및 필드 유닛이 모두 가드 | ∅ | all_allies | modify_stats | hp=+2 | n_turns:1 | medium | 앞 단계 HP 증가에 조건부 +2 추가

### X03604 | 악으로의회귀 | 마법 | 카드 1장
- 효과문: 아군 1을 파괴한 후 아군1 / 의 DP와 같은 적군 유닛 1 / 을 아군 1의 자리에 이동시 / 킨다. 실패시 파괴.
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 아군 1을 파괴한 후 | activated | ∅ | ∅ | ally_field_unit_1 | destroy | ∅ | instant | high | ∅
  - r2 | 아군1 / 의 DP와 같은 적군 유닛 1 / 을 아군 1의 자리에 이동시 / 킨다. | activated | 적군 유닛 1의 DP=파괴된 아군 유닛 1의 DP | ∅ | enemy_field_unit_1 | move_card | destination=파괴된 아군 유닛 1의 슬롯 | instant | low | 이동 실패 조건의 구체적 판정은 원문에 없음
  - r3 | 실패시 파괴. | activated | 앞 단계 이동 실패 | ∅ | enemy_field_unit_1 | destroy | ∅ | instant | medium | 이동에 실패한 적군 유닛 1을 파괴하는 것으로 분리

### X03605 | 조커의선택 | 마법 | 카드 1장
- 효과문: 아군 적군 남은 소울 합이 / 짝수면 남은 소울합으로 적 / 전체 유닛 각각의 공/방/체 / 를 차례대로 감소시키고 홀 / 수면 아군에게 적용시킨다.
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 아군 적군 남은 소울 합이 / 짝수면 남은 소울합으로 적 / 전체 유닛 각각의 공/방/체 / 를 차례대로 감소시키고 | activated | 아군·적군 남은 소울 합이 짝수 | ∅ | all_enemies | modify_stats | ap=-남은 소울 합;dp=-남은 소울 합;hp=-남은 소울 합;order=AP→DP→HP | n_turns:1 | medium | 짝수 분기
  - r2 | 홀 / 수면 아군에게 적용시킨다. | activated | 아군·적군 남은 소울 합이 홀수 | ∅ | all_allies | modify_stats | ap=-남은 소울 합;dp=-남은 소울 합;hp=-남은 소울 합;order=AP→DP→HP | n_turns:1 | medium | 홀수 분기

### X03608 | 카오스파이어 | 마법 | 카드 1장
- 효과문: 적 남은 솔 없으면 데미지 / 주고 레벨1 증가 후 핸드에 / 복사. 적 남은 솔 있으면 레 / 벨수만큼의 적 유닛에게 레 / 벨수로 데미지. 적 2부터 / 데미지가 1씩 감소한다.
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 데미지 / 주고 | activated | 적군 남은 소울=0 | ∅ | other | deal_damage | damage_amount=원문 미기재 | instant | low | 피해 대상과 피해량이 원문에 없어 보류
  - r2 | 레벨1 증가 후 | activated | 적군 남은 소울=0 | ∅ | other | modify_level | level=+1 | instant | low | 레벨 증가 대상이 원문에 없어 보류
  - r3 | 핸드에 / 복사. | activated | 적군 남은 소울=0 | ∅ | own_player | create_card | card=원본 카드;destination=hand;count=1 | instant | low | 복사되는 카드의 구체적 대상이 원문에 없어 원본 카드로 보류
  - r4 | 적 남은 솔 있으면 레 / 벨수만큼의 적 유닛에게 레 / 벨수로 데미지. 적 2부터 / 데미지가 1씩 감소한다. | activated | 적군 남은 소울 > 0 | ∅ | enemy_field_unit_1 | deal_damage | count=레벨 수;initial_damage=레벨 수;from_enemy_2_damage_step=-1 | instant | low | 기준이 되는 레벨의 주체와 피해량 하한은 원문에 명시되지 않음

### X03610 | 매지테이션 | 마법 | 카드 1장
- 효과문: 아군 핸드 마법수만큼 적 / 핸드 마법 무소울이 증가. / 적 핸드 마법수만큼 아군 / 핸드 마법 유소울 감소
- 능력_규칙설명: ▶ 해당 카드의 속성 유소울이 감소됩니다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 아군 핸드 마법수만큼 적 / 핸드 마법 무소울이 증가. | activated | 증가량=아군 핸드 마법 수 | ∅ | enemy_player | other | target=적 핸드 마법 전체;no_soul_cost=+아군 핸드 마법 수 | n_turns:1 | medium | 핸드 마법의 발동 무소울 비용 변경 전용 operation이 없어 other로 기록; 기간정리1210:R2/Q3
  - r2 | 적 핸드 마법수만큼 아군 / 핸드 마법 유소울 감소 | activated | 감소량=적 핸드 마법 수 | ∅ | own_player | other | target=아군 핸드 마법 전체;elemental_soul_cost=-(적 핸드 마법 수) | n_turns:1 | medium | 카드별 속성 유소울이 감소한다는 부가설명 반영; 기간정리1210:R2/Q3

### X03625 | 그레이브콜 | 마법 | 카드 1장
- 효과문: 적군 맨 뒤 유닛과 아군 소 / 각장 맨 위 유닛 레벨에 홀 / 짝수가 같으면 적군 맨 뒤 / 유닛을 아군 소각장 맨 위 / 유닛으로 교체
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 유닛을 아군 소각장 맨 위 / 유닛으로 교체 | activated | 적군 맨 뒤 유닛과 아군 소각장 맨 위 유닛의 레벨 홀짝이 같음 | ∅ | last_enemy_field_unit | transform_card | card=아군 소각장 맨 위 유닛 | instant | medium | 교체 대상은 적군 맨 뒤 유닛; 기간정리1210:R1

### X03628 | 악마의화형식 | 마법 | 카드 1장
- 효과문: 적 유닛 중 특수능력이 있 / 는 유닛은 적군 필드 빈공 / 간과 자신의 슬롯 번호를 / 더한 수로 각각 방/체 단 / 계별 데미지
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 더한 수로 각각 방/체 단 / 계별 데미지 | activated | 대상=특수능력이 있는 적군 유닛 | ∅ | all_enemies | deal_damage | dp_hp_damage=적 필드 빈 공간 수+해당 유닛 슬롯 번호;order=DP→HP | instant | low | 단계별 피해의 세부 산식은 원문에 없어 수치식으로 확정하지 않음

### X03631 | 마나슬리브 | 마법 | 카드 1장
- 효과문: 아군 핸드 마법 1과 적군 / 핸드 마법 1을 필드 맨 앞 / 에 이동시킨 후 적 남은 소 / 울이 짝수일 경우 짝수마 / 법파괴, 홀수면 홀수마법 / 파괴(0인 경우 둘 다 발동)
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 아군 핸드 마법 1과 | activated | ∅ | ∅ | ally_hand_card_one | move_card | destination=아군 필드 맨 앞;card_type=마법 | instant | medium | 아군 핸드 마법 1을 아군 필드 맨 앞에 이동
  - r2 | 적군 / 핸드 마법 1을 | activated | ∅ | ∅ | enemy_hand_card_one | move_card | destination=적군 필드 맨 앞;card_type=마법 | instant | medium | 적군 핸드 마법 1을 적군 필드 맨 앞에 이동
  - r3 | 짝수마 / 법파괴, | activated | 적군 남은 소울이 짝수 또는 0 | ∅ | other | destroy | target=필드의 짝수 레벨 마법 | instant | medium | 남은 소울이 0이면 홀수 마법 파괴 분기도 함께 발동
  - r4 | 홀수면 홀수마법 / 파괴(0인 경우 둘 다 발동) | activated | 적군 남은 소울이 홀수 또는 0 | ∅ | other | destroy | target=필드의 홀수 레벨 마법 | instant | medium | 남은 소울이 0이면 짝수 마법 파괴 분기도 함께 발동

### X03632 | 침몰하는배 | 마법 | 카드 1장
- 효과문: 아군 적군 필드 슬롯을 1:1 / 로 각각 비교하여 유닛 HP / 의 합이 상대방 지형수 이 / 상이면 둘 다 파괴한다.
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 유닛 HP / 의 합이 상대방 지형수 이 / 상이면 둘 다 파괴한다. | activated | 아군·적군 필드 슬롯을 1:1 비교;해당 비교 대상 유닛 HP 합 ≥ 상대방 지형 수 | ∅ | other | destroy | scope=비교한 슬롯의 양쪽 카드 | instant | medium | 슬롯별 비교 및 파괴 대상으로 해석

### X03634 | 영혼을판아이 | 마법 | 카드 1장
- 효과문: 다음 위치에 유닛 영혼을판 / 아이를 소환하고 다음턴 / 적군 무소울 증가시킨다.
- 능력_규칙설명: ★ 영혼을판아이 유닛 능력 수치. / * 유소울 : 아군 필드 빈공간. / * 무소울 : 마법 카드 레벨. / * AP : 아군 적군 핸드 카드수. / * DP : 턴의 십의 자리. / * HP : 아군 적군 핸드 빈공간수. / * 공격코인 : 적군 필드 카드수. / * 방어코인 : 없음. / * 체력코인 : 적군 필드 빈공간수. / * 능력 : 마법. / * KILL : 턴을 십의자리 X 턴의 일의자리 / ▶ 영혼을판아이 마법 레벨만큼 다음턴 적 무소울 증가.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 다음 위치에 유닛 영혼을판 / 아이를 소환하고 | activated | ∅ | ∅ | own_player | create_card | card=영혼을판아이;destination=다음 위치;유소울=아군 필드 빈 공간 수;무소울=마법 카드 레벨;AP=아군·적군 핸드 카드 수;DP=턴 십의 자리;HP=아군·적군 핸드 빈 공간 수;공격코인=적군 필드 카드 수;방어코인=없음;체력코인=적군 필드 빈 공간 수;KILL=턴 십의 자리×턴 일의 자리 | instant | medium | 부가설명에 기재된 생성 유닛 능력 수치·코인·KILL 규칙을 적용;다음 위치 소환
  - r2 | 다음턴 / 적군 무소울 증가시킨다. | activated | 증가량=마법 카드 레벨 | ∅ | enemy_player | generate_soul | no_soul=+마법 카드 레벨;when=next_turn | instant | high | 부가설명에 동일한 증가량 명시

### X03636 | 숲의불청객 | 마법 | 카드 1장
- 효과문: 적 아군의 핸드수를 비교하 / 여 아군 핸드수가 더 많으 / 면 그 수만큼 적 필드 유 / 닛에 HP 데미지.
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 면 그 수만큼 적 필드 유 / 닛에 HP 데미지. | activated | 아군 핸드 카드 수 > 적군 핸드 카드 수 | ∅ | all_enemies | deal_damage | hp_damage=아군 핸드 카드 수 | instant | low | '그 수'가 아군 핸드 총 카드 수인지 양 진영 핸드 수 차이인지 원문만으로 확정 불가

### X03638 | 화합의힘 | 마법 | 카드 1장
- 효과문: 아군 유닛이 적군 유닛보다 / 많으면 적군 최고렙에 아군 / 장비 유닛 1의 AP로 HP 데 / 미지를 준다.
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 적군 최고렙에 아군 / 장비 유닛 1의 AP로 HP 데 / 미지를 준다. | activated | 아군 필드 유닛 수 > 적군 필드 유닛 수;대상=적군 최고 레벨 유닛 | ∅ | all_enemies | deal_damage | hp_damage=아군 장비 유닛 1의 AP;target_condition=적군 최고 레벨 유닛 | instant | medium | 최고 레벨 동률이면 공통 대상 선택 규칙에 따라 앞쪽 우선

### X03642 | 피어싱샌드 | 마법 | 카드 1장
- 효과문: 아군적군 유닛을 각각 일대 / 일로 비교하여 AP가 낮은 / 쪽 아군적군 유닛은 낮은 / 수치로 DP/HP 단계적으로 / 감소된다.
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | AP가 낮은 / 쪽 아군적군 유닛은 낮은 / 수치로 DP/HP 단계적으로 / 감소된다. | activated | 아군·적군 유닛을 1:1 비교;AP가 낮은 쪽 | ∅ | other | modify_stats | dp=-(낮은 AP 수치);hp=-(낮은 AP 수치);order=DP→HP | n_turns:1 | low | 대응 유닛의 슬롯 짝짓기 및 단계별 감소 세부 처리 미확정

### X03645 | 신의힘 | 마법 | 카드 1장
- 효과문: 적군 남은 소울이 짝수면 / 적군 짝수 레벨 유닛 AP/ / HP를 반으로 나누고 남은 / 소울이 홀수면 홀수 유닛 / 에게 적용시킨다.(0은무효)
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 적군 짝수 레벨 유닛 AP/ / HP를 반으로 나누고 | activated | 적군 남은 소울이 짝수이며 0이 아님;대상 레벨 짝수 | ∅ | all_enemies | set_stats | ap=현재 AP/2;hp=현재 HP/2 | n_turns:1 | medium | 소수 처리 방식은 원문에 없음
  - r2 | 남은 / 소울이 홀수면 홀수 유닛 / 에게 적용시킨다. | activated | 적군 남은 소울이 홀수;대상 레벨 홀수 | ∅ | all_enemies | set_stats | ap=현재 AP/2;hp=현재 HP/2 | n_turns:1 | medium | 0은 무효;소수 처리 방식은 원문에 없음

### X03646 | 데스캔버스 | 마법 | 카드 1장
- 효과문: 적군 유닛 코인 개수와 수 / 치를 합하여 수치로 옮기 / 고 기호에 마이너스를 부 / 여한다.(최대수치는 9)
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 수치로 옮기 / 고 기호에 마이너스를 부 / 여한다.(최대수치는 9) | activated | 적군 유닛의 코인 개수와 코인 수치를 합산 | ∅ | all_enemies | other | action=합산한 코인 값을 수치로 이동하고 기호에 마이너스 부여;max=9 | n_turns:1 | low | 어느 능력치에 수치를 옮기는지 및 코인 수치의 합산 방식이 불명확; 기간정리1210:R2/Q3

### X03648 | 속임수공격 | 마법 | 카드 1장
- 효과문: 아군적군 무솔이 같으면 속 / 임수공격을 무솔로 변경 후 / 적군 덱으로 이동. 무솔이 / 다르고 아군 핸드 빈공간이 / 2 이상이면 아군 핸드 빈공 / 간에 속임수공격 생성.
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 임수공격을 무솔로 변경 후 | activated | 아군·적군 남은 무소울 수가 같음 | ∅ | other | other | action=속임수공격의 비용을 무소울로 변경 | instant | low | 무소울로 변경되는 비용의 구체적 필드가 허용 operation에 없어 보류
  - r2 | 적군 덱으로 이동. | activated | 아군·적군 남은 무소울 수가 같음 | ∅ | enemy_player | move_card | card=속임수공격;destination=적군 덱 | instant | medium | 앞 단계에서 비용을 변경한 속임수공격 이동
  - r3 | 아군 핸드 빈공 / 간에 속임수공격 생성. | activated | 아군·적군 남은 무소울 수가 다름;아군 핸드 빈 공간 ≥ 2 | ∅ | own_player | create_card | card=속임수공격;destination=아군 핸드 빈 공간;count=1 | instant | high | ∅

### X03652 | 티니아의축복 | 마법 | 카드 1장
- 효과문: 아군 필드 유닛 전체 아군 / 필드 맨 뒤 유닛 공방체와 / 동일하게 변경후 맨 뒤 유 / 닛 행동불능 / 아군 맨 뒤 / 유닛이 티니아면 행불없이 / 핸드 빈공간1 마법 재생성
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 아군 필드 유닛 전체 아군 / 필드 맨 뒤 유닛 공방체와 / 동일하게 변경후 | activated | ∅ | ∅ | all_allies | set_stats | ap=아군 필드 맨 뒤 유닛 AP;dp=아군 필드 맨 뒤 유닛 DP;hp=아군 필드 맨 뒤 유닛 HP | n_turns:1 | high | ∅
  - r2 | 유 / 닛 행동불능 | activated | 아군 필드 맨 뒤 유닛이 티니아가 아님 | ∅ | last_ally_field_unit | apply_status | status=행동불능 | n_turns:1 | medium | 티니아 예외 분기 적용
  - r3 | 핸드 빈공간1 마법 재생성 | activated | 아군 필드 맨 뒤 유닛이 티니아임;앞 단계 행동불능 미적용 | ∅ | own_player | create_card | card=원본 마법;destination=아군 핸드 빈 공간 1;count=1 | instant | low | 재생성되는 마법이 해당 원본 마법 자신인지 문구만으로는 명시되지 않아 보류

### X03653 | 마나플러싱 | 마법 | 카드 1장
- 효과문: 아군 소각장 마법 개수로 / 적군 1,2 중 마법 능력을 / 제외한 유닛에 HP 데미지 / 를 준다. 소각장 마법 소각
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 적군 1, | activated | 대상=적군 필드 유닛 1;마법 능력 제외;피해량=아군 소각장 마법 수 | ∅ | enemy_field_unit_1 | deal_damage | hp_damage=아군 소각장 마법 수 | instant | medium | 적군 1이 마법 능력이면 제외
  - r2 | 2 중 마법 능력을 / 제외한 유닛에 HP 데미지 / 를 준다. | activated | 대상=적군 필드 유닛 2;마법 능력 제외;피해량=아군 소각장 마법 수 | ∅ | enemy_field_unit_2 | deal_damage | hp_damage=아군 소각장 마법 수 | instant | medium | 적군 2가 마법 능력이면 제외
  - r3 | 소각장 마법 소각 | activated | ∅ | ∅ | ally_discard_pile | discard_card | count=아군 소각장 마법 전체;from=ally_discard_pile | instant | medium | 피해 산출 후 아군 소각장 마법 소각으로 분리

### X03655 | 뿌리폭발 | 마법 | 카드 1장
- 효과문: 적 필드 마법 1을 파괴하고 / 파괴된 마법의 레벨과 이 / 름 수 차이만큼 적 백필드 / 지형도 파괴한다. / ※ 발동시 적 백필드 지형 / 수 5 이하면 파괴되는 지형 / 수를 절반(올림)으로 변경.
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 적 필드 마법 1을 파괴하고 | activated | ∅ | ∅ | slot_card | destroy | side=적군;card_type=마법;slot=1 | instant | high | ∅
  - r2 | 파괴된 마법의 레벨과 이 / 름 수 차이만큼 적 백필드 / 지형도 파괴한다. / ※ 발동시 적 백필드 지형 / 수 5 이하면 파괴되는 지형 / 수를 절반(올림)으로 변경. | activated | 파괴한 적 마법 1의 레벨과 이름 글자 수 차이;적 백필드 지형 수 ≤ 5이면 파괴량=차이/2 올림 | ∅ | enemy_backfield_terrain | destroy | count=파괴한 마법 레벨-이름 글자 수;if_terrain_count_le_5=ceil(count/2) | instant | low | '차이'의 부호 처리와 지형 수 5 이하일 때 절반 적용 기준은 원문에 추가 설명이 없어 보류

### X03665 | 회개의빛 | 마법 | 카드 1장
- 효과문: 적군 아이템 착용 유닛 1, / 아이템 레벨과 같은 레벨 / 아군 필드 유닛 존재시, / 적군 아이템 착용 해당 유 / 닛은 아군 해당 유닛으로 / 이동 후 교체.
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 해당 유 / 닛은 아군 해당 유닛으로 / 이동 후 교체. | activated | 적군 아이템 착용 유닛 1의 아이템 레벨과 같은 레벨의 아군 필드 유닛 존재 | ∅ | other | other | action=적군 아이템 착용 유닛과 조건에 맞는 아군 유닛을 이동 후 교체 | instant | low | 이동·교체되는 객체가 유닛인지 아이템인지 원문만으로 확정하기 어려움

### X03674 | 네크로둠 | 마법 | 카드 1장
- 효과문: 아군 무덤 유닛1 소각 후 / 소각한 유닛의 이름수와 / 같은 이름수의 적 1 파괴 / 후 이름수만큼 소각장 / 카드 추가 소각한다.
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 아군 무덤 유닛1 소각 후 | activated | ∅ | ∅ | ally_discard_pile | discard_card | count=1;from=top;card_type=unit | instant | high | ∅
  - r2 | 같은 이름수의 적 1 파괴 | activated | 대상 이름 글자 수=앞 단계에서 소각한 유닛의 이름 글자 수 | ∅ | enemy_field_unit_1 | destroy | ∅ | instant | medium | 이름수 일치 조건
  - r3 | 후 이름수만큼 소각장 / 카드 추가 소각한다. | activated | 소각 수량=앞 단계에서 소각한 유닛 이름 글자 수 | ∅ | ally_discard_pile | discard_card | count=소각한 유닛 이름 글자 수;from=ally_discard_pile | instant | medium | ∅

### X03676 | 사신의부름 | 마법 | 카드 1장
- 효과문: 아군 남은 소울에 해당하는 / 적군 핸드 유닛, 마법 카드 / 1장을 복사하여 아군 필드 / 다음 위치에 소환한다.
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 다음 위치에 소환한다. | activated | 선택한 적 핸드 카드의 소울 비용이 아군 남은 소울에 해당 | ∅ | enemy_hand_card_one | create_card | card=적군 핸드 유닛 또는 마법 1장 복사;destination=아군 필드 다음 위치 | instant | low | 남은 소울과 카드 선택의 대응 방식이 구체적으로 정의되지 않아 보류

### X03680 | 바다의선물 | 마법 | 카드 1장
- 효과문: 아군 핸드 아이템 1과 같은 / 위치에 있는 적 핸드 유닛 / 1에 아이템 1을 착용시킨 / 후 필드 맨 뒤로 이동.
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 아군 핸드 아이템 1과 같은 / 위치에 있는 적 핸드 유닛 / 1에 아이템 1을 착용시킨 | activated | 아군 핸드 아이템 1과 같은 핸드 위치 | ∅ | enemy_hand_unit_one | equip_card | card=아군 핸드 아이템 1 | instant | medium | 같은 위치의 적 핸드 유닛 1에 아이템 장착
  - r2 | 후 필드 맨 뒤로 이동. | activated | 앞 단계에서 아이템을 착용한 적 핸드 유닛 | ∅ | enemy_hand_unit_one | move_card | destination=적군 필드 맨 뒤 | instant | medium | 맨 뒤 이동

### X03681 | 워터번 | 마법 | 카드 1장
- 효과문: 전투턴 적군 남은 소울을 / 파괴하고 파괴된 수만큼 적 / 군 전체 각자 공방체 단계 / 별 데미지를 준다.
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 전투턴 적군 남은 소울을 / 파괴하고 | activated | 전투턴 | ∅ | enemy_player | remove_soul | soul=적군 남은 소울 전체 | instant | medium | ∅
  - r2 | 파괴된 수만큼 적 / 군 전체 각자 공방체 단계 / 별 데미지를 준다. | activated | 피해량=앞 단계에서 파괴한 적군 남은 소울 수 | ∅ | all_enemies | deal_damage | damage=파괴된 소울 수;order=AP→DP→HP | instant | low | 단계별 데미지의 구체적인 수치 처리 방식은 원문에 없음

### X03683 | 숲으로의복종 | 마법 | 카드 1장
- 효과문: 적 남은 소울 없으면 1레벨 / 증가 후 핸드에 생성시키 / 고, 적 남은 소울있으면 카 / 드 레벨 미만 레벨의 적군 / 유닛 파괴한다.
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 적 남은 소울 없으면 1레벨 / 증가 후 핸드에 생성시키 / 고, | activated | 적군 남은 소울=0 | ∅ | own_player | create_card | level=+1;destination=아군 핸드;card=원문상 대상 미기재 | instant | low | 레벨 증가 대상 및 핸드에 생성되는 카드가 원문에 명시되지 않음
  - r2 | 적 남은 소울있으면 카 / 드 레벨 미만 레벨의 적군 / 유닛 파괴한다. | activated | 적군 남은 소울>0;대상 유닛 레벨<카드 레벨 | ∅ | all_enemies | destroy | scope=조건을 만족하는 적군 필드 유닛 | instant | medium | 카드 레벨 기준

### X03688 | 코인테이밍 | 마법 | 카드 1장
- 효과문: 아군 3레벨 이상 유닛의 / 코인을 모두 없앤 후 감소 / 된 코인수만큼 다음 위치 / 에 리빙코인을 생성한다.
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 아군 3레벨 이상 유닛의 / 코인을 모두 없앤 후 | activated | 아군 필드 유닛 레벨≥3 | ∅ | all_allies | modify_coin | coin=0 | instant | high | ∅
  - r2 | 감소 / 된 코인수만큼 다음 위치 / 에 리빙코인을 생성한다. | activated | 생성 수량=앞 단계에서 제거된 코인 수 | ∅ | own_player | create_card | card=리빙코인;count=제거된 코인 수;destination=다음 위치 | instant | medium | 다음 위치 소환

### X03691 | 샌드프레스 | 마법 | 카드 1장
- 효과문: 아군 적군 1:1로 비교하여 / 다른 능력이면 각각 AP / 차이만큼 AP 증가하고 / HP 차이만큼 HP가 증가 / 한다.
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 다른 능력이면 각각 AP / 차이만큼 AP 증가하고 / HP 차이만큼 HP가 증가 / 한다. | activated | 아군·적군 유닛을 1:1 비교;능력이 서로 다름 | ∅ | other | modify_stats | ap=AP 차이;hp=HP 차이 | n_turns:1 | low | 양쪽 중 어느 유닛에 증가시키는지 및 차이의 부호/절댓값이 불명확

### X03693 | 천사의부름 | 마법 | 카드 1장
- 효과문: 적군 남은 소울로 해당하는 / 아군 핸드 유닛,마법 카드 / 1장을 아군 필드 다음 위치 / 로 이동시킨다.
- 능력_규칙설명: ex) 예를 들어 적군 남은 소울이 7이고 아군 핸드의 카드가 5장이라면 1번 카드부터 순서대로 해당 카드를 계산하여 핸드 두번째 카드가 필드로 이동하게 됩니다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 아군 핸드 유닛,마법 카드 / 1장을 아군 필드 다음 위치 / 로 이동시킨다. | activated | 선택 인덱스=적군 남은 소울 수-아군 핸드 카드 수;원문 부가 예시: 남은 소울 7, 핸드 5장일 때 2번 카드 | ∅ | ally_hand_card_one | move_card | destination=아군 필드 다음 위치;card_type=유닛 또는 마법 | instant | medium | 부가설명의 1번부터 순서대로 계산 예시 반영

### X03695 | 데스볼트 | 마법 | 카드 1장
- 효과문: 적군 맨 뒤 유닛1 파괴. 파 / 괴된 적군의 킬수만큼 아군 / 백필드 LP=1지형 해골묘지 / 로 교체. + 아군 필드 타락 / 천사 존재시, 백필드 지형 / 교체없이 생성소울 1증가.
- 능력_규칙설명: ▶ 지형은 백필드 1번부터 변경됩니다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 적군 맨 뒤 유닛1 파괴. | activated | ∅ | ∅ | last_enemy_field_unit | destroy | ∅ | instant | high | ∅
  - r2 | 파 / 괴된 적군의 킬수만큼 아군 / 백필드 LP=1지형 해골묘지 / 로 교체. | activated | 교체 수량=파괴한 적군 유닛의 킬 수;아군 필드 타락천사 없음 | ∅ | ally_backfield_terrain | transform_card | card=해골묘지;terrain_lp=1;count=파괴한 적군의 킬 수;start=백필드 1번 | instant | medium | 부가설명에 지형은 백필드 1번부터 변경된다고 명시; 기간정리1210:R1
  - r3 | 아군 필드 타락 / 천사 존재시, 백필드 지형 / 교체없이 생성소울 1증가. | activated | 아군 필드에 타락천사 존재 | ∅ | ally_backfield_terrain | generate_soul | soul_generation=+1;skip_terrain_replacement=true | instant | medium | 타락천사 존재 시 지형 교체 없이 생성소울 증가; 기간정리1210:R1

### X03698 | 이블익스플로 | 마법 | 카드 1장
- 효과문: 아군 남은 무소울과 동일한 / 레벨인 적 핸드 유닛, 마법 / 카드와 아군 핸드 지형, 아 / 이템 카드 파괴 후 아군 소 / 각장 이블익스플로수와 같 / 은 레벨 적필드 유닛1 파괴.
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 레벨인 적 핸드 유닛, 마법 / 카드와 | activated | 카드 레벨=아군 남은 무소울 수 | ∅ | enemy_hand_card_one | discard_card | count=조건에 맞는 적 핸드 유닛·마법 카드;from=enemy_hand | instant | medium | ∅
  - r2 | 아군 핸드 지형, 아 / 이템 카드 파괴 후 | activated | 카드 레벨=아군 남은 무소울 수 | ∅ | ally_hand_card_one | discard_card | count=조건에 맞는 아군 핸드 지형·아이템 카드;from=ally_hand | instant | medium | ∅
  - r3 | 이블익스플로수와 같 / 은 레벨 적필드 유닛1 파괴. | activated | 적군 필드 유닛 1 레벨=아군 소각장 이블익스플로수 레벨 | ∅ | enemy_field_unit_1 | destroy | ∅ | instant | medium | ∅

### X03699 | 피로자란대지 | 마법 | 카드 1장
- 효과문: 아군 1의 킬수와 적 남은 / 솔의 홀짝이 맞으면 아군 / 1의 킬수가 아군 백필드 / 지형 1의 생성 무소울수 / (최대 9)가 되고 아군 1의 / 공/체가 된다.(킬수 = 0)
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 1의 킬수가 아군 백필드 / 지형 1의 생성 무소울수 / (최대 9)가 되고 | activated | 아군 1 킬 수와 적군 남은 소울 홀짝이 일치 | ∅ | ally_field_unit_1 | other | kill_count=아군 백필드 지형 1 생성 무소울 수;max=9 | instant | low | 킬 수를 지형 생성 무소울 수로 설정하는 전용 operation이 없어 other
  - r2 | 아군 1의 / 공/체가 된다. | activated | 능력치 설정값=효과 발동 전 아군 필드 유닛 1의 킬 수 | ∅ | ally_field_unit_1 | set_stats | ap=효과 발동 전 킬 수;hp=효과 발동 전 킬 수 | n_turns:1 | medium | 공/체는 AP/HP로 해석
  - r3 | (킬수 = 0) | activated | 앞 단계 효과 적용 | ∅ | ally_field_unit_1 | other | kill_count=0 | instant | low | 킬 수를 0으로 설정하는 전용 operation이 없어 other

### X03704 | 일그러진공간 | 마법 | 카드 1장
- 효과문: 아군 핸드에 마법 카드 존 / 재시, 적 유닛 1을 맨 뒤로 / 보내고 아군 핸드 마법 1 / 로 변경 후 행동불능.
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 적 유닛 1을 맨 뒤로 / 보내고 | activated | 아군 핸드에 마법 카드 존재 | ∅ | enemy_field_unit_1 | move_card | destination=적군 필드 맨 뒤 | instant | high | ∅
  - r2 | 아군 핸드 마법 1 / 로 변경 후 | activated | 앞 단계에서 이동한 적군 유닛 | ∅ | last_enemy_field_unit | transform_card | card=아군 핸드 마법 1 | instant | medium | 이동 후 맨 뒤 적군 유닛을 아군 핸드 마법 1로 변경; 기간정리1210:R1
  - r3 | 행동불능. | activated | 앞 단계 변환 완료 | ∅ | last_enemy_field_unit | apply_status | status=행동불능 | n_turns:1 | high | ∅

### X03705 | 요정의노래 | 마법 | 카드 1장
- 효과문: 발동한 마법 카드 레벨로 / 아군 유닛 AP 증가시키고 / 적군 남은 솔이 홀수면 해 / 당 소울의 레벨로 "요정의 / 노래"를 핸드에 생성.
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 발동한 마법 카드 레벨로 / 아군 유닛 AP 증가시키고 | activated | 증가량=발동한 마법 카드 레벨 | ∅ | all_allies | modify_stats | ap=+발동한 마법 카드 레벨 | n_turns:1 | high | ∅
  - r2 | 적군 남은 솔이 홀수면 해 / 당 소울의 레벨로 "요정의 / 노래"를 핸드에 생성. | activated | 적군 남은 소울이 홀수 | ∅ | own_player | create_card | card=요정의노래;level=적군 남은 소울 레벨;destination=아군 핸드 | instant | medium | '해당 소울의 레벨'의 구체적 기준은 남은 소울 수로 해석

### X03707 | 불법무기사용 | 마법 | 카드 1장
- 효과문: 적군 유닛 레벨과 착용 아 / 이템의 홀짝이 같은 유닛 / 1 파괴후 해당 아이템을 / 아군 1 장착시킨다.
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 적군 유닛 레벨과 착용 아 / 이템의 홀짝이 같은 유닛 / 1 파괴후 | activated | 적군 유닛 레벨과 장착 아이템 레벨의 홀짝이 같음 | ∅ | all_enemies | destroy | target=조건을 만족하는 적군 유닛 1 | instant | medium | 조건을 만족하는 유닛이 여럿이면 앞쪽 우선
  - r2 | 해당 아이템을 / 아군 1 장착시킨다. | activated | 앞 단계에서 파괴한 적군 유닛의 장착 아이템 | ∅ | ally_field_unit_1 | equip_card | card=앞 단계에서 파괴한 적군 유닛의 아이템 | while_equipped | medium | ∅

### X03711 | 부메랑던지기 | 마법 | 카드 1장
- 효과문: "부메랑던지기" 카드의 레 / 벨 -1만큼의 적군에게 레 / 벨 -1만큼 데미지를 준 후 / 적 HP합이 카드 레벨의 배 / 수이면 레벨 1개를 증가하 / 여 필드 다음 위치에 생성.
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | "부메랑던지기" 카드의 레 / 벨 -1만큼의 적군에게 레 / 벨 -1만큼 데미지를 준 후 | activated | 피해 대상 수=부메랑던지기 레벨-1;각 대상 피해=레벨-1 | ∅ | all_enemies | deal_damage | count=부메랑던지기 레벨-1;hp_damage=부메랑던지기 레벨-1;start=적군 1 | instant | medium | 적군 1부터 순서대로 적용
  - r2 | 적 HP합이 카드 레벨의 배 / 수이면 레벨 1개를 증가하 / 여 필드 다음 위치에 생성. | activated | 적군 전체 HP 합이 발동 카드 레벨의 배수 | ∅ | own_player | create_card | card=원문상 대상 미확정;level=+1;destination=필드 다음 위치 | instant | low | 레벨이 증가하는 카드의 정체가 원문에 명시되지 않아 보류

### X03712 | 고대주문 | 마법 | 카드 1장
- 효과문: 아군 핸드 아이템 1 파괴 / 후 아이템 레벨만큼의 아군 / 에게 방어이용기술 부여. / 핸드에 고대주문 생성.
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 아군 핸드 아이템 1 파괴 / 후 | activated | 아군 핸드 아이템 1 | ∅ | ally_hand_card_one | discard_card | count=1;card_type=아이템;from=아군 핸드 | instant | high | ∅
  - r2 | 아이템 레벨만큼의 아군 / 에게 방어이용기술 부여. | activated | 대상 수=파괴한 아이템 레벨 | ∅ | all_allies | grant_skill | skill=방어이용기술;count=파괴한 아이템 레벨 | n_turns:1 | medium | 부여 대상의 구체적 선택 순서는 앞쪽 우선
  - r3 | 핸드에 고대주문 생성. | activated | 앞 단계 처리 후 | ∅ | own_player | create_card | card=고대주문;destination=아군 핸드 | instant | high | ∅

### X03713 | 신의벌 | 마법 | 카드 1장
- 효과문: 적 필드 특수기술 보유유닛 / 1 파괴 후, 파괴 유닛과 같 / 은 이름 수인 아군 유닛 파 / 괴 유닛 레벨만큼 HP 감소. / + 아군 필드 아크엔젤 존재 / 시 아군 핸드 빈공간에 신 / 의벌 카드1 재생성.
- 능력_규칙설명: ▶ EP3 스페셜 아크엔젤과 챕터스페셜 아크엔젤의 각 랭크카드가 연계가 되는 카드입니다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 적 필드 특수기술 보유유닛 / 1 파괴 후, | activated | 적 필드 특수기술 보유 유닛 1 | ∅ | enemy_field_unit_1 | destroy | ∅ | instant | high | ∅
  - r2 | 파괴 유닛과 같 / 은 이름 수인 아군 유닛 파 / 괴 유닛 레벨만큼 HP 감소. | activated | 아군 유닛 이름 글자 수=파괴한 적군 유닛 이름 글자 수;감소량=파괴한 유닛 레벨 | ∅ | all_allies | modify_stats | hp=-(파괴한 적군 유닛 레벨) | n_turns:1 | medium | 이름수가 같은 아군 유닛 전체 대상
  - r3 | 아군 필드 아크엔젤 존재 / 시 아군 핸드 빈공간에 신 / 의벌 카드1 재생성. | activated | 아군 필드에 아크엔젤 존재 | ∅ | own_player | create_card | card=신의벌;destination=아군 핸드 빈 공간;count=1 | instant | high | 부가설명은 카드 연계만 설명하며 재생성 조건을 변경하지 않음

### X03715 | 사기고취 | 마법 | 카드 1장
- 효과문: 적군 각자의 코인수 x5% / 만큼 코인확률 감소하고 / 아군 각자 코인수 x5% / 만큼 코인확률 증가한다.
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 적군 각자의 코인수 x5% / 만큼 코인확률 감소하고 | activated | 각 적군 유닛 자신의 코인 수 | ∅ | all_enemies | other | coin_probability=-(자신 코인 수×5%) | n_turns:1 | low | 코인 확률 변경 전용 operation이 없어 other; 기간정리1210:R2/Q3
  - r2 | 아군 각자 코인수 x5% / 만큼 코인확률 증가한다. | activated | 각 아군 유닛 자신의 코인 수 | ∅ | all_allies | other | coin_probability=+(자신 코인 수×5%) | n_turns:1 | low | 코인 확률 변경 전용 operation이 없어 other; 기간정리1210:R2/Q3

### X03718 | 지배자의도움 | 마법 | 카드 1장
- 효과문: 아군 필드 가장 이름수가 / 적은 유니트 1의 방/체는 / 아군 핸드 이름수가 큰 / 유닛 1의 방/체로 변경.
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 방/체로 변경. | activated | 대상=아군 필드 이름 글자 수가 가장 적은 유닛 1;설정값=아군 핸드 이름 글자 수가 가장 큰 유닛 1의 DP/HP | ∅ | ally_field_unit_1 | set_stats | dp=아군 핸드 이름수 최고 유닛 1의 DP;hp=아군 핸드 이름수 최고 유닛 1의 HP | n_turns:1 | medium | 동률 대상은 앞쪽 우선

### X03723 | 다크얼터 | 마법 | 카드 1장
- 효과문: 적군 마법1의 효과를 자신 / 에게 복사해서 핸드로 / 이동한다.
- 능력_규칙설명: ▶ 상대 필드 마법1의 효과를 복사합니다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 적군 마법1의 효과를 자신 / 에게 복사해서 | activated | 적군 필드 마법 1의 효과 | ∅ | other | other | action=적군 필드 마법 1의 효과를 자신에게 복사 | instant | low | 효과 복사 동작의 실행 주체·형식이 원문에 추가 설명 없음
  - r2 | 핸드로 / 이동한다. | activated | 앞 단계에서 효과를 복사한 카드 | ∅ | own_player | move_card | card=효과를 복사한 자신;destination=아군 핸드 | instant | medium | 복사 후 핸드로 이동

### X03724 | 부패하는생명 | 마법 | 카드 1장
- 효과문: 아군 유닛 각각의 코인을 / -1 하고 감소된 코인수만큼 / 적군 다음턴 생성 솔 감소.
- 능력_규칙설명: ▶ 유닛 각각에서 코인이 감소하는 것을 판단하며, 아군 필드 유닛 수에 따라 1~4 소울까지 적 생성소울 감소량이 정해집니다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 아군 유닛 각각의 코인을 / -1 하고 | activated | 각 아군 필드 유닛의 코인 수 | ∅ | all_allies | modify_coin | coin=-1 | instant | high | 코인은 유닛별로 개별 판정
  - r2 | 감소된 코인수만큼 / 적군 다음턴 생성 솔 감소. | activated | 감소량은 아군 필드 유닛 수에 따라 1~4 소울 | ∅ | enemy_player | generate_soul | soul_generation=-(아군 필드 유닛 수에 따른 1~4);when=next_turn | instant | medium | 부가설명에 따라 아군 필드 유닛 수에 따라 1~4 소울로 결정;정확한 수량 대응표는 미제공

### X03728 | 광분의의식 | 마법 | 카드 1장
- 효과문: 적 킬수가 있는 유닛 1의 / 킬수 2당 버서커 하나를 / 다음 위치에 소환하고 / 적군 맨 뒤 파이어웜 생성.
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 적 킬수가 있는 유닛 1의 / 킬수 2당 버서커 하나를 / 다음 위치에 소환하고 | activated | 소환 수=적군 유닛 1의 킬 수/2 | ∅ | own_player | create_card | card=버서커;count=적군 유닛 1 킬 수/2;destination=다음 위치 | instant | medium | 킬 수가 홀수일 때 소수 처리 기준은 원문에 없음
  - r2 | 적군 맨 뒤 파이어웜 생성. | activated | 앞 단계 소환 후 | ∅ | enemy_player | create_card | card=파이어웜;destination=적군 필드 맨 뒤 | instant | high | ∅

### X03736 | 코인배니싱 | 마법 | 카드 1장
- 효과문: 적 전체 코인수가 홀수면 / 적 전체 자신의 코인수만큼 / 공방체에 마이너스 코인 부 / 여. 짝수면 적군 코인 제거.
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 적 전체 코인수가 홀수면 / 적 전체 자신의 코인수만큼 / 공방체에 마이너스 코인 부 / 여. | activated | 적군 전체 코인 수 합이 홀수 | ∅ | all_enemies | modify_coin | coin_symbol=negative;count=각 유닛 자신의 코인 수;scope=AP/DP/HP | n_turns:1 | medium | 기간정리1210:R2/Q3
  - r2 | 짝수면 적군 코인 제거. | activated | 적군 전체 코인 수 합이 짝수 | ∅ | all_enemies | modify_coin | coin=0 | instant | high | ∅

### X03741 | 선악대결 | 마법 | 카드 1장
- 효과문: 필드 장비 마법 능력 중 킬수 / 가 없는 유닛에게는 입실론 / 소드 장착하고 킬수가 있는 / 유닛에게는 본소드를 장착.
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 필드 장비 마법 능력 중 킬수 / 가 없는 유닛에게는 입실론 / 소드 장착하고 | activated | 대상=필드 장비/마법 능력 유닛 중 킬 수 없음 | ∅ | other | equip_card | card=입실론소드 | while_equipped | medium | 양 진영 필드인지 문구상 '필드'만으로 진영 미확정
  - r2 | 킬수가 있는 / 유닛에게는 본소드를 장착. | activated | 대상=필드 장비/마법 능력 유닛 중 킬 수 있음 | ∅ | other | equip_card | card=본소드 | while_equipped | medium | 양 진영 필드인지 문구상 '필드'만으로 진영 미확정

### X03746 | 파멸의주문 | 마법 | 카드 1장
- 효과문: 아군핸드 7레벨 이하 마법 / 1파괴. 적 1부터 파괴된 / 마법 레벨로 데미지. 다음 / 적부터 데미지 1씩 감소.
- 능력_규칙설명: ▶ 적군 전체를 대상으로 하는 마법입니다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 아군핸드 7레벨 이하 마법 / 1파괴. | activated | 아군 핸드의 레벨 7 이하 마법 1장 | ∅ | ally_hand_card_one | discard_card | count=1;card_type=마법;level≤7;from=아군 핸드 | instant | high | ∅
  - r2 | 적 1부터 파괴된 / 마법 레벨로 데미지. 다음 / 적부터 데미지 1씩 감소. | activated | 피해 시작=적군 필드 1;초기 피해량=파괴한 마법 레벨;이후 적마다 1씩 감소 | ∅ | all_enemies | deal_damage | hp_damage=파괴한 마법 레벨;step_decrease=1;start=적군 필드 1 | instant | medium | 부가설명에 적군 전체 대상이라고 명시

### X03747 | 소울리플렉싱 | 마법 | 카드 1장
- 효과문: 발동 카드 레벨만큼 다음 / 턴 무소울 생성하고 카드 / 레벨과 필드 카드수 홀짝 / 이 같으면 1레벨 증가하고 / 아군 핸드로 돌아온다.
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 발동 카드 레벨만큼 다음 / 턴 무소울 생성하고 | activated | 생성량=발동 카드 레벨 | ∅ | own_player | generate_soul | no_soul=+발동 카드 레벨;when=next_turn | instant | high | ∅
  - r2 | 1레벨 증가하고 | activated | 카드 레벨과 필드 카드 수의 홀짝이 같음 | ∅ | own_player | modify_level | level=+1 | instant | medium | 발동한 마법 카드 자신의 레벨 증가
  - r3 | 아군 핸드로 돌아온다. | activated | 앞 단계 레벨 증가 완료 | ∅ | own_player | move_card | card=발동한 마법;destination=아군 핸드 | instant | medium | 발동한 마법을 아군 핸드로 이동

### X03758 | 리볼트웨폰 | 마법 | 카드 1장
- 효과문: 적군 1 착용 아이템을 파괴 / 하고 파괴된 아이템의 레벨 / 수로 적 전체 데미지. 파괴 / 된 아이템 착용 유닛 슬롯 / 번호만큼의 아군 유닛 아이 / 템의 레벨수로 데미지
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 적군 1 착용 아이템을 파괴 / 하고 | activated | 적군 필드 유닛 1의 장착 아이템 | ∅ | equipped_unit | discard_card | count=1;from=적군 유닛 1 장착 아이템 | instant | high | ∅
  - r2 | 파괴된 아이템의 레벨 / 수로 적 전체 데미지. | activated | 피해량=파괴한 아이템 레벨 | ∅ | all_enemies | deal_damage | hp_damage=파괴한 아이템 레벨 | instant | high | ∅
  - r3 | 파괴 / 된 아이템 착용 유닛 슬롯 / 번호만큼의 아군 유닛 아이 / 템의 레벨수로 데미지 | activated | 피해량 기준=파괴한 아이템 착용 유닛 슬롯 번호;대상=아군 유닛의 장착 아이템 레벨 | ∅ | all_allies | deal_damage | damage=아군 유닛 장착 아이템 레벨;count=파괴한 아이템 착용 유닛 슬롯 번호 | instant | low | 피해 대상이 아군 유닛인지 아이템인지, 수량 산식이 불명확

### X03761 | 등가교환 | 마법 | 카드 1장
- 효과문: 순서대로 아군 핸드 유닛 / AP는 필드 유닛 HP와 서 / 로 교체. 핸드 유닛 HP는 / 필드 유닛 AP와 서로교체.
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 순서대로 아군 핸드 유닛 / AP는 필드 유닛 HP와 서 / 로 교체. | activated | 아군 핸드 유닛과 아군 필드 유닛을 순서대로 대응 | ∅ | other | swap_stats | ally_hand_unit.ap<->ally_field_unit.hp | n_turns:1 | medium | 대응 순서는 각 영역 앞쪽부터
  - r2 | 핸드 유닛 HP는 / 필드 유닛 AP와 서로교체. | activated | 앞 단계와 같은 순서 대응 | ∅ | other | swap_stats | ally_hand_unit.hp<->ally_field_unit.ap | n_turns:1 | medium | ∅

### X03769 | 스켈톤그로잉 | 마법 | 카드 1장
- 효과문: 아군 필드 스켈레톤종족 유닛 / 전체의 공방체 수치는, 마 / 스터스켈레톤과 동일하게 / 변경된다. (AP/DP/HP)
- 능력_규칙설명: ★ 마스터스켈톤 : 7+3C1/▼2/6-C1.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 마 / 스터스켈레톤과 동일하게 / 변경된다. (AP/DP/HP) | activated | 대상=아군 필드 스켈레톤 종족 유닛 전체 | ∅ | all_allies | set_stats | ap=7+3C1;dp=▼2;hp=6-C1 | n_turns:1 | medium | 부가설명에 제시된 마스터스켈레톤 수치 표기를 보존
