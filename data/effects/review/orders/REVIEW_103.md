# REVIEW_103 — 효과 33개 재검수 (X06665 ~ X06699, 종류: 마법)

이 작업은 **이미 만들어진 효과 표를 원문과 다시 대조해 틀린 곳을 찾는 일**이다. 새로 분류하는 일이 아니다. 이전 맥락은 없다고 생각하고 아래 순서를 **번호대로** 따른다.

## 순서
1. **`data/effects/review/REVIEW_RULES.md`를 끝까지 읽는다.** 판정 기준·오류 유형·출력 형식이 거기 있다. (읽지 않고 시작하면 결과를 쓸 수 없다.)
2. **`data/effects/orders/LITE_RULES.md`를 끝까지 읽는다.** 허용 값(trigger/target/operation/duration)과 확정 규칙이 거기 있다.
3. 이 파일 아래의 ID 블록을 **위에서부터 하나씩** 읽는다. 블록마다 REVIEW_RULES 3장의 순서(원문 조각 나누기 → 조각마다 대응 줄 찾기 → 줄 점검 → 판정)를 **실제로 수행**한다. 코드·키워드 검색으로 자동 판정하지 않는다.
4. ID마다 판정 한 줄을 `data/effects/review/results/REVIEW_103_verdict.csv`에 쓴다 (OK / FIX / ASK).
5. FIX인 ID는 **그 ID의 줄 전체를 고친 버전**으로 `data/effects/review/results/REVIEW_103_fixrows.csv`에 쓴다 (12열 표준 형식, REVIEW_RULES 6장).
6. 제출 전에 REVIEW_RULES 8장의 자체 점검을 한다.
7. `data/effects/PROGRESS.md` 맨 아래에 한 줄 추가하고, 작업 브랜치 `chatgpt-workspace`에만 저장한다(`main`은 읽기 전용). 그다음 **멈추고** 보고한다. 다음 주문서는 사용자가 지시할 때만 시작한다.

- 결과 파일 1: `data/effects/review/results/REVIEW_103_verdict.csv`
- 결과 파일 2: `data/effects/review/results/REVIEW_103_fixrows.csv` (FIX가 하나도 없으면 헤더만 있는 파일)
- 보고 형식(한 줄): `REVIEW_103 완료. ID 33/33, OK a / FIX b / ASK c, 불확실: X0….`
- 이 파일에 있는 ID만 다룬다. 다른 ID·다른 파일의 내용을 가져와 섞지 않는다.

## 줄 표기법
현재 줄은 `r번호 | source_span | trigger | condition | cost | target | operation | value | duration | confidence | note` 순서다. `∅`는 빈칸이다. 원문의 `/`는 카드 위 줄바꿈 자리이므로 문장을 이어서 읽는다.

---

### X06665 | 갈망하는영혼 | 마법 | 카드 1장
- 효과문: 아군 핸드/필드 유닛의 암흑 유소 / 울수 합이하인 레벨의 적 필드 유 / 닛 전체 AP/DP를 각각 아군 핸 / 드/필드 암흑유닛 수만큼 감소 후 / (최소0) 적 필드유닛 수만큼 아군 / 필드 암흑유닛 1의 AP/HP 증가.
- 능력_규칙설명: ★ 사그라든영혼 ●●● : 아군 필드 유닛 1,2의 암흑 유소울 수 합만큼 적 필드 유닛 1,2의 AP/DP를 각각 감소시킨 후, 아군 필드 최저레벨 암흑속성 유닛1의 AP/HP를 2 증가시킨다.※ 발동후 아군 핸드 슬롯 1이 빈공간이면, "씨앗" 1을 생성한다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 수 합만큼 적 필드 유닛 1,2의 AP | activated | 적 유닛 레벨≤아군 핸드/필드 유닛 암흑 유소울 합 | ∅ | all_enemies | modify_stats | AP/DP 감소량=아군 핸드/필드 암흑속성 유닛 수; 최소0 | n_turns:1 | medium | 대상 레벨
  - r2 | 적 필드유닛 수만큼 아군 / 필드 암흑유닛 1의 AP/HP 증가 | activated | ∅ | ∅ | ally_field_unit_1 | modify_stats | AP/HP 증가량=적 필드 유닛 수 | n_turns:1 | medium | 대상 수

### X06666 | 성장의즐거움 | 마법 | 카드 1장
- 효과문: 아군 필드 / 소각장 1레벨 불속성 / 유닛 수만큼 적 필드 유닛 1부터 / HP 단계별 데미지 (최대 6) 후 / 아군 소각장 불속성 1레벨 유닛 / 1,2를 아군 핸드 빈공간으로 이동 / 시킨다.
- 능력_규칙설명: ★ 불타는애정 ●●● : 아군 소각장 1레벨 불속성인 유닛 수만큼 적 필드 유닛 1부터 방체단계별 데미지(최대 6)를 주고, 아군 소각장 1레벨 불속성인 유닛1을 아군 핸드 빈공간으로 이동.※ 발동후 아군 핸드 슬롯 1이 빈공간이면, "씨앗" 1을 생성한다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 적 필드 유닛1부터 HP 단계별 데미지 | activated | ∅ | ∅ | all_enemies | deal_damage | HP 단계별 데미지 대상 수=아군 필드+소각장 1레벨 불속성 유닛 수; 최대6 | instant | medium | 대상 수
  - r2 | 아군 소각장 1레벨 불속성인 유닛1을 아군 핸드 빈공간으로 이동.※ 발동후 아군 핸드 | activated | ∅ | ∅ | ally_hand_card_one | move_card | 소각장 1레벨 불속성 유닛1→아군 핸드 빈공간 | instant | high | ∅
  - r3 | 이동 / 시킨다 | activated | ∅ | ∅ | ally_hand_card_one | move_card | 소각장 1레벨 불속성 유닛2→아군 핸드 빈공간 | instant | high | ∅
  - r4 | 아군 핸드 빈공간으로 이동.※ 발동후 아군 핸드 슬롯 1이 빈공간이면 | activated | 아군 핸드 슬롯1 빈공간 | ∅ | ally_hand_card_one | create_card | 씨앗 1 | instant | high | ∅

### X06667 | 방치의효과 | 마법 | 카드 1장
- 효과문: 아군 핸드 / 필드 물속성 유닛 수 / 합이하인 적 필드 유닛 중 최고레 / 벨인 유닛 1의 AP/DP/HP를 아 / 군 핸드/필드 물속성 유닛 수만큼 / 나누고(내림), 아군 필드 최저 레 / 벨 물속성 유닛 1의 AP/HP×2.
- 능력_규칙설명: ★ 집사실격 ●●●● : 아군 핸드 / 필드 물속성 유닛 수이하 최고 레벨인 적 필드 유닛 1의 AP/HP를 아군 필드 물속성 유닛 수로 나누고(내림), 아군 필드 최저 레벨인 물속성 유닛 1의AP/HP를 2배만큼 증가시킨다.※ 발동후 아군 핸드 슬롯 1이 빈공간이면, "씨앗" 1을 생성한다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 최고 레벨인 적 필드 유닛 1의 AP/HP를 아군 필드 | activated | 적 유닛 레벨≤아군 핸드/필드 물속성 유닛 수; 최고레벨 선택 | ∅ | enemy_field_unit_1 | set_stats | AP/HP=각 기존 수치÷아군 필드 물속성 유닛 수 내림 | instant | medium | 나눗셈
  - r2 | 1의 AP/HP를 아군 필드 물속성 유닛 수로 나누고(내림), 아군 필드 | activated | ∅ | ∅ | ally_field_unit_1 | modify_stats | AP/HP×2 | n_turns:1 | medium | 최저레벨 대상
  - r3 | 발동후 아군 핸드 슬롯 1이 빈공간이면 | activated | 아군 핸드 슬롯1 빈공간 | ∅ | ally_hand_card_one | create_card | 씨앗 1 | instant | high | ∅

### X06668 | 최고의손질 | 마법 | 카드 1장
- 효과문: 적 핸드/필드 유닛수만큼 아군필 / 드 숲속성 유닛 1,2,3의 공체 최대 / 4까지 증가, AP/DP에 ▲를 부여, / 증가된 아군 필드 유닛 수만큼 아 / 군 핸드 숲속성 최저레벨 유닛 / DP를 증가후 유지비 1영구감소.
- 능력_규칙설명: ★ 자금부족 ●●● : 적 필드 유닛 수만큼의 아군 필드 숲속성 유닛 1,2,3의 AP/HP를 적 필드 유닛 수만큼 증가시킨 후 AP에 ▲를 부여하고, 공체가 증가된 아군 수만큼 아군 핸드 숲속성 최저레벨 유닛 1의 DP를 증가.※ 발동후 아군 핸드 슬롯 1이 빈공간이면, "씨앗" 1을 생성한다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 공체 최대 / 4까지 증가, AP/DP에 ▲를 부여, / 증가된 아군 필드 | activated | 대상 수=적 핸드/필드 유닛 수; 아군 숲속성 유닛1,2,3 | ∅ | all_allies | modify_stats | AP/HP 증가량=적 핸드/필드 유닛 수; 최대4; AP/DP=▲ | n_turns:1 | medium | 대상 수·상한
  - r2 | 아군 수만큼 아군 핸드 숲속성 최저레벨 유닛 1의 DP를 증가.※ 발동후 아군 | activated | ∅ | ∅ | ally_hand_unit_one | modify_stats | DP 증가량=공체 증가된 아군 필드 유닛 수 | n_turns:1 | medium | 증가 유닛 수
  - r3 | 드 숲속성 유닛 1 | activated | ∅ | ∅ | ally_hand_unit_one | modify_upkeep | 유지비-1 | permanent | high | ∅
  - r4 | 공체가 증가된 아군 수만큼 아군 핸드 | activated | 아군 핸드 슬롯1 빈공간 | ∅ | ally_hand_card_one | create_card | 씨앗 1 | instant | high | ∅

### X06669 | 성장일체화 | 마법 | 카드 1장
- 효과문: 아군핸드 금속속성 유닛1, 아이템 / 1 소각후 소각 유닛1의 AP/DP/ / HP의 절반(내림)의 수치로 아군필 / 드 최저레벨 금속속성 유닛1의 / AP/DP/HP를 영구 증가 후 소각 아 / 이템장착.(유닛만 소각해도 발동)
- 능력_규칙설명: ★ 그릇된성장 ●●●● : 아군 핸드 금속속성 지형 1과 아이템 1을 소각한 후, 소각한 카드수 X2만큼 아군 필드 금속속성 유닛 1,2의 AP/HP를 영구히 증가시키고, 각각 리크리에이트 공격기술을 영구히 추가 부여한다.※ 발동후 아군 핸드 슬롯 1이 빈공간이면, "씨앗" 1을 생성한다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | ★ 그릇된성장 ●●●● : 아군 핸드 금속속성 지형 | activated | 아군 핸드 금속속성 유닛1 존재; 아이템1은 선택적으로 소각(유닛만 소각해도 발동) | ∅ | ally_hand_card_one | discard_card | 금속속성 유닛1 및 아이템1 | instant | medium | 복수 카드
  - r2 | 의 수치로 아군필 / 드 최저레벨 금속속성 유닛1의 / AP/DP/HP를 영구 증가 | activated | ∅ | ∅ | ally_field_unit_1 | modify_stats | AP/DP/HP 증가량=소각 유닛 AP/DP/HP÷2 내림 | permanent | medium | 최저레벨 대상
  - r3 | 1과 아이템 1을 소각한 후, 소각한 | activated | 아군 핸드 아이템 소각 | ∅ | ally_field_unit_1 | equip_card | 소각한 금속속성 아이템1 | while_equipped | high | ∅

### X06670 | 일대일교육 | 마법 | 카드 1장
- 효과문: 아군필드 최저레벨인 대지속성 유 / 닛 1과 적 필드 최고레벨 유닛 1 / 의 AP/DP/HP와 기술을 교체한 / 후 교체한 아군 적군의 레벨 합만 / 큼 교체한 적 이외인 적 필드 유 / 닛 1에게 공방체 단계별 데미지.
- 능력_규칙설명: ★ 과격한지도 ●●● : 아군 필드 최저레벨 대지 유닛 1과 적 필드 최저 레벨 유닛 1의 AP/DP/HP와 기술을 교체한 후 교체된 아군 적군 유닛의 레벨 합만큼 적 필드 유닛 1의 DP 감소.※ 발동후 아군 핸드 슬롯 1이 빈공간이면, "씨앗" 1을 생성한다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 적 필드 최고레벨 유닛 1 / 의 AP/DP | activated | ∅ | ∅ | enemy_field_unit_1 | swap_stats | AP/DP/HP 및 기술 교환 | instant | medium | 양 진영 대상
  - r2 | 기술을 교체한 후 교체된 아군 적군 유닛의 레벨 합만큼 적 필드 유닛 | activated | 교체된 적 유닛 제외 | ∅ | all_enemies | deal_damage | 방체 단계별 데미지=교체된 아군·적군 유닛 레벨 합 | instant | medium | 원문과 능력설명 상이

### X06671 | 행복한만개 | 마법 | 카드 1장
- 효과문: 아군 필드 유지비가 없는 빛속성 / 유닛 전체의 AP/HP를 각각 자신 / 의 유소울만큼 영구히 증가 시킨 / 후, 아군 핸드/필드 빛속성 유닛 / 전체의 유지비를 영구 1 감소. / ※ 발동후 아군 핸드 슬롯 1이 빈 / 공간이면, "사소한실수" 1 생성.
- 능력_규칙설명: ★ 사소한실수 ●●● : 아군 필드 빛속성 유닛 전체의 유지비를 영구히 1 감소시킨 후, 아군 필드 유지비가 없는 빛속성 유닛 전체의 AP/HP를 각각 자신의유소울 수만큼 증가시킨다.※ 발동후 아군 핸드 슬롯 1이 빈공간이면, "씨앗" 1을 생성한다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 아군 필드 유지비가 없는 빛속성 / 유닛 전체의 AP/HP를 각각 자신 / 의 | activated | 아군 필드 유지비 없는 빛속성 유닛 | ∅ | all_allies | modify_stats | AP/HP 증가량=각 유닛 자신의 유소울 수 | permanent | medium | 유소울 수
  - r2 | 아군 핸드/필드 빛속성 유닛 / 전체의 유지비를 영구 1 감소. / ※ 발동후 아군 | activated | 아군 핸드/필드 빛속성 유닛 | ∅ | all_allies | modify_upkeep | 유지비-1 | permanent | high | ∅
  - r3 | 발동후 아군 핸드 슬롯 1이 빈공간이면 | activated | 아군 핸드 슬롯1 빈공간 | ∅ | ally_hand_card_one | create_card | 사소한실수 1 | instant | high | ∅

### X06672 | 사그라든영혼 | 마법 | 카드 1장
- 효과문: 아군 필드 유닛 1,2의 암흑 유소 / 울 수 합만큼 적 필드 유닛 1,2의 / AP/DP를 각각 감소시킨 후, 아 / 군 필드 최저레벨 암흑속성 유닛 / 1의 AP/HP를 2 증가시킨다. / ※ 발동후 아군 핸드 슬롯 1이 빈 / 공간이면, "씨앗" 1을 생성한다.
- 능력_규칙설명: ★ 씨앗 : ○, +1 / 0 / +1.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 적 필드 유닛 1,2의 / AP | activated | ∅ | ∅ | enemy_field_unit_1 | modify_stats | AP/DP 감소량=아군 필드 유닛1,2 암흑 유소울 합 | n_turns:1 | medium | ∅
  - r2 | AP/HP를 | activated | ∅ | ∅ | enemy_field_unit_2 | modify_stats | AP/DP 감소량=아군 필드 유닛1,2 암흑 유소울 합 | n_turns:1 | medium | ∅
  - r3 | 군 필드 최저레벨 암흑속성 유닛 / 1의 AP/HP를 2 증가시킨다. / ※ 발동후 아군 | activated | ∅ | ∅ | ally_field_unit_1 | modify_stats | AP+2, HP+2 | n_turns:1 | high | ∅
  - r4 | 증가시킨다. / ※ 발동후 아군 핸드 | activated | 아군 핸드 슬롯1 빈공간 | ∅ | ally_hand_card_one | create_card | 씨앗 1 | instant | high | ∅

### X06673 | 불타는애정 | 마법 | 카드 1장
- 효과문: 아군 소각장 1레벨 불속성인 유닛 / 수만큼 적 필드 유닛 1부터 방체 / 단계별 데미지(최대 6)을 주고, / 아군 소각장 1레벨 불속성인 유닛 / 1을 아군 핸드 빈공간으로 이동. / ※ 발동후 아군 핸드 슬롯 1이 빈 / 공간이면, "씨앗" 1을 생성한다.
- 능력_규칙설명: ★ 씨앗 : ○, +1 / 0 / +1.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 적 필드 유닛1부터 방체 단계별 데미지 | activated | ∅ | ∅ | all_enemies | deal_damage | 방체 단계별 데미지 대상 수=아군 소각장 1레벨 불속성 유닛 수; 최대6 | instant | medium | ∅
  - r2 | 아군 소각장 1레벨 불속성인 유닛 / 1을 아군 핸드 빈공간으로 이동. / ※ 발동후 아군 | activated | ∅ | ∅ | ally_hand_card_one | move_card | 소각장 1레벨 불속성 유닛1→아군 핸드 빈공간 | instant | high | ∅
  - r3 | 1을 아군 핸드 빈공간으로 이동. / ※ 발동후 아군 핸드 | activated | 아군 핸드 슬롯1 빈공간 | ∅ | ally_hand_card_one | create_card | 씨앗 1 | instant | high | ∅

### X06674 | 집사실격 | 마법 | 카드 1장
- 효과문: 아군 핸드 / 필드 물속성 유닛 수 / 이하 최고 레벨인 적 필드 유닛 1 / 의 AP/HP를 아군 필드 물속성 / 유닛 수로 나누고(내림), 아군 필 / 드 최저 레벨인 물속성 유닛 1의 / AP/HP를 2배만큼 증가시킨다.
- 능력_규칙설명: ★ 씨앗 : ○, +1 / 0 / +1.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 적 필드 유닛 1 / 의 AP | activated | 적 유닛 레벨≤아군 핸드/필드 물속성 유닛 수 | ∅ | enemy_field_unit_1 | set_stats | AP/HP=각 기존 수치÷아군 필드 물속성 유닛 수 내림 | instant | medium | 최고레벨 대상
  - r2 | 적 필드 유닛 1 / 의 AP/HP를 아군 필드 물속성 | activated | ∅ | ∅ | ally_field_unit_1 | modify_stats | AP/HP×2 | n_turns:1 | medium | ∅
  - r3 | 아군 핸드 / 필드 물속성 | activated | 아군 핸드 슬롯1 빈공간 | ∅ | ally_hand_card_one | create_card | 씨앗 1 | instant | high | ∅

### X06675 | 자금부족 | 마법 | 카드 1장
- 효과문: 적 필드 유닛 수만큼의 아군 필드 / 숲속성 유닛 1,2,3의 AP/HP를 / 적 필드 유닛 수만큼 증가시킨 후 / AP에 ▲을 부여하고, 공체가 증가 / 된 아군 수만큼 아군 핸드 숲속성 / 최저레벨 유닛 1의 DP를 증가.
- 능력_규칙설명: ★ 씨앗 : ○, +1 / 0 / +1.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 적 필드 유닛 수만큼의 아군 필드 / 숲속성 유닛 1,2,3의 AP | activated | 아군 숲속성 유닛1,2,3 | ∅ | all_allies | modify_stats | AP/HP 증가량=적 필드 유닛 수; AP=▲ | n_turns:1 | medium | 대상 수
  - r2 | 증가 / 된 아군 수만큼 아군 핸드 숲속성 / 최저레벨 유닛 1의 DP를 증가 | activated | ∅ | ∅ | ally_hand_unit_one | modify_stats | DP 증가량=공체 증가된 아군 필드 유닛 수 | hand_then_1turn | medium | 기간정리1210:핸드유닛스탯(필드 올리기 전까지 유지, 올린 뒤 1턴 후 원복)
  - r3 | 필드 / 숲속성 유닛 1 | activated | ∅ | ∅ | ally_hand_unit_one | modify_upkeep | 유지비-1 | hand_then_1turn | high | 기간정리1210:R2/Q3; 기간정리1210:핸드유닛스탯(필드 올리기 전까지 유지, 올린 뒤 1턴 후 원복)
  - r4 | 증가 / 된 아군 수만큼 아군 핸드 | activated | 아군 핸드 슬롯1 빈공간 | ∅ | ally_hand_card_one | create_card | 씨앗 1 | instant | high | ∅

### X06676 | 그릇된성장 | 마법 | 카드 1장
- 효과문: 아군 핸드 금속속성 지형 1과 아 / 이템 1을 소각한 후, 소각한 카드 / 수 X2만큼 아군 필드 금속속성 유 / 닛 1,2의 AP/HP를 영구히 증가 / 시키고, 각각 리크리에이트 공격 / 기술을 영구히 추가 부여한다.
- 능력_규칙설명: ★ 씨앗 : ○, +1 / 0 / +1.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 아군 핸드 금속속성 지형 1과 아 | activated | ∅ | ∅ | ally_hand_card_one | discard_card | 금속속성 지형1과 아이템1 | instant | medium | 복수 카드
  - r2 | 아군 필드 금속속성 유 / 닛 1,2의 AP | activated | 아군 필드 금속속성 유닛1,2 | ∅ | all_allies | modify_stats | AP/HP 증가량=소각 카드 수×2 | permanent | medium | 대상 수
  - r3 | 카드 / 수 X2만큼 아군 필드 금속속성 | activated | ∅ | ∅ | ally_field_unit_1 | grant_skill | 리크리에이트 | permanent | high | ∅
  - r4 | 금속속성 유 | activated | ∅ | ∅ | ally_field_unit_2 | grant_skill | 리크리에이트 | permanent | high | ∅
  - r5 | 아군 핸드 금속속성 지형 | activated | 아군 핸드 슬롯1 빈공간 | ∅ | ally_hand_card_one | create_card | 씨앗 1 | instant | high | ∅

### X06677 | 과격한지도 | 마법 | 카드 1장
- 효과문: 아군 필드 최저레벨 대지 유닛 1 / 과 적 필드 최저 레벨 유닛 1의 / AP/DP/HP와 기술을 교체한 후 / 교체된 아군 적군 유닛의 레벨 합 / 만큼 적 필드 유닛 1의 DP 감소. / ※ 발동후 아군 핸드 슬롯 1이 빈 / 공간이면, "씨앗" 1을 생성한다.
- 능력_규칙설명: ★ 씨앗 : ○, +1 / 0 / +1.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 아군 필드 최저레벨 대지 유닛 1 / 과 적 | activated | ∅ | ∅ | enemy_field_unit_1 | swap_stats | AP/DP/HP 및 기술 교환 | instant | medium | 양 진영 대상
  - r2 | 1 / 과 적 필드 최저 레벨 | activated | ∅ | ∅ | enemy_field_unit_1 | modify_stats | DP 감소량=교체된 아군·적군 유닛 레벨 합 | n_turns:1 | medium | ∅
  - r3 | 감소. / ※ 발동후 아군 핸드 | activated | 아군 핸드 슬롯1 빈공간 | ∅ | ally_hand_card_one | create_card | 씨앗 1 | instant | high | ∅

### X06678 | 사소한실수 | 마법 | 카드 1장
- 효과문: 아군 필드 유지비가 없는 빛속성 / 유닛 전체의 AP/HP를 각각 자신 / 의 유소울만큼 증가시킨 후 아군 / 필드 빛속성 유닛 전체의 유지비 / 를 영구히 1 감소시킨 다. / ※ 발동후 아군 핸드 슬롯 1이 빈 / 공간이면, "씨앗" 1을 생성한다.
- 능력_규칙설명: ★ 씨앗 : ○, +1 / 0 / +1.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 아군 필드 유지비가 없는 빛속성 / 유닛 전체의 AP/HP를 각각 자신 / 의 | activated | 유지비 없는 빛속성 유닛 | ∅ | all_allies | modify_stats | AP/HP 증가량=각 유닛 자신의 유소울 수 | n_turns:1 | medium | ∅
  - r2 | 유소울만큼 증가시킨 후 아군 / 필드 빛속성 유닛 전체의 유지비 / 를 영구히 1 | activated | ∅ | ∅ | all_allies | modify_upkeep | 유지비-1 | permanent | high | ∅
  - r3 | 다. / ※ 발동후 아군 핸드 | activated | 아군 핸드 슬롯1 빈공간 | ∅ | ally_hand_card_one | create_card | 씨앗 1 | instant | high | ∅

### X06679 | 불타는마법서 | 마법 | 카드 1장
- 효과문: 아군 백필드 생성 유소울이 불유 / 소울 뿐이면 아군 필드 유닛1의 / AP 이하 레벨인 적 필드 마법1 / 을 "파이어실드"로 교체하고, 아 / 군 백필드 생성 유소울이 2종류 / 이상이면 아군 필드 유닛1의 / AP 이하 레벨인 적 필드 마법1 / 을 "드래곤브레스"로 교체.]
- 능력_규칙설명: ※ 파이어실드 : ●, 적필드 유닛 1, HP-2, 아군 필드 유닛1, DP+1. / ※ 드래곤브레스 : ●●○, 적군 유니트 맨앞쪽부터 HP-3,HP-2,HP-1.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 이하 레벨인 적 필드 | activated | 아군 백필드 생성 유소울이 불유소울뿐; 적 마법 레벨≤아군 필드 유닛1 AP | ∅ | slot_card | transform_card | 파이어실드 | instant | high | ∅
  - r2 | 드래곤브레스 : ●●○, 적군 유니트 맨앞쪽부터 HP-3,HP-2,HP- | activated | 파이어실드 발동 | ∅ | enemy_field_unit_1 | modify_stats | HP-2 | n_turns:1 | high | ∅
  - r3 | 적필드 유닛 1, HP-2, 아군 필드 유닛1, DP+1 | activated | 파이어실드 발동 | ∅ | ally_field_unit_1 | modify_stats | DP+1 | n_turns:1 | high | ∅
  - r4 | 필드 마법1 | activated | 아군 백필드 생성 유소울 종류≥2; 적 마법 레벨≤아군 필드 유닛1 AP | ∅ | slot_card | transform_card | 드래곤브레스 | instant | high | ∅
  - r5 | 필드 마법1 / 을 | activated | 드래곤브레스 발동 | ∅ | all_enemies | deal_damage | 앞에서부터 HP 3,2,1 | instant | medium | 앞쪽 순서

### X06680 | 빙결의압력 | 마법 | 카드 1장
- 효과문: 턴 일의 자리수 절반(올림)만큼의 / 적 필드유닛에게 중급빙결상태 턴 / 십의자리수+1만큼의 유지턴 부여. / ※ 아군 핸드/필드 자신제외 빙결 / 타입카드 존재시 마법화상태 추가 / 부여하고 유지턴과 대상을 각각+1 / (대상 유닛에게 이미 빙결 상태가 / 부여된 경우 상위 빙결상태 부여)
- 능력_규칙설명: ★ 마법화 상태 : 마법능력으로 변경. / ★ 중급빙결 상태 : AP-3 / DP+3 / HP-3. / ★ 상급빙결 상태 : AP-4 / DP+4 / HP-4.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 상태 : 마법능력으로 변경. / ★ 중급빙결 상태 | activated | 대상 수=ceil(턴 일의자리/2); 유지턴=턴 십의자리+1 | ∅ | all_enemies | apply_status | 중급빙결 | n_turns:1 | medium | 실제 유지턴=턴 십의자리+1; 대상 수=턴 일의자리 절반 올림; 빙결 타입 카드 시 각각+1
  - r2 | 부여. / ※ 아군 핸드/필드 | activated | 아군 핸드/필드 자신 제외 빙결 타입 카드 존재; 대상 수+1; 유지턴+1 | ∅ | all_enemies | apply_status | 마법화 | n_turns:1 | medium | 실제 유지턴=턴 십의자리+1; 대상 수=턴 일의자리 절반 올림; 빙결 타입 카드 시 각각+1
  - r3 | 대상 유닛에게 이미 빙결 상태가 / 부여된 경우 상위 빙결상태 부여 | activated | 대상 유닛이 이미 빙결 상태 | ∅ | all_enemies | apply_status | 상위 빙결상태 | n_turns:1 | medium | 실제 유지턴=턴 십의자리+1; 대상 수=턴 일의자리 절반 올림; 빙결 타입 카드 시 각각+1

### X06682 | 더블웨폰스로 | 마법 | 카드 1장
- 효과문: 아군 필드 장비 유닛 1의 AP와 / 유소울 합만큼 적 필드 맨앞 맨뒤 / 유닛의 AP와 HP를 각각 최소 0 / 까지 감소시킨다. / ※ 장비 유닛 1이 금속 속성이 아 / 니면 절반(올림)으로 데미지 감소
- 능력_규칙설명: ▶ 아군 필드의 첫번째 장비능력 유닛의 AP로 적용. / ▶ 장비능력외 유닛으로는 발동되지 않습니다. (오해를 막기 위한 추가 안내)
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 아군 필드 장비 유닛 1의 AP와 / 유소울 합만큼 적 필드 맨앞 맨뒤 | activated | 아군 필드 첫번째 장비능력 유닛; 비금속 속성이면 감소량 절반 올림 | ∅ | enemy_field_unit_1 | modify_stats | AP/HP 감소량=아군 첫번째 장비능력 유닛 AP+유소울 합; 최소0 | n_turns:1 | medium | 양 끝 대상

### X06684 | 트윙클의진격 | 마법 | 카드 1장
- 효과문: 아군 필드 트윙클 소속 유닛 1의 / AP와 트윙클 소속이 아닌 유닛 1 / 의 AP합으로 적필드 유닛 1부터 / 최대 2까지 방체단계별 데미지 후 / , 아군 필드 맨 뒤에 행동불능인 / 트윙클포스 1을 생성.
- 능력_규칙설명: ※ 트윙클포스 : ●●○, 아군 필드 트윙클 소속 유닛 1의 AP와 트윙클 소속이 아닌 유닛 1의 AP합으로 적 필드 유닛 1부터 최대 2까지 방체 단계별 데미지.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | AP합으로 적 필드 유닛 1부터 최대 2까지 방체 단계별 데미지 | activated | ∅ | ∅ | enemy_field_unit_1 | deal_damage | 방체 단계별 데미지=아군 필드 트윙클 유닛1 AP+비트윙클 유닛1 AP | instant | medium | 대상 최대2
  - r2 | 아군 필드 트윙클 소속 | activated | ∅ | ∅ | last_ally_field_unit | create_card | 트윙클포스 1; 행동불능 | instant | high | 맨 뒤

### X06685 | 마음속음영 | 마법 | 카드 1장
- 효과문: 아군 필드 섀도우 종족 유닛의 공 / 방체 수치 절반(올림)만큼 마주보 / 는 적 필드 유닛의 공방체를 각각 / 감소시킨 후, 적 필드 유닛이 파 / 괴되지 않았을 때에는 추가로 적 / 필드 맨 뒤 유닛 1을 파괴한다.
- 능력_규칙설명: ※ 아군 필드 섀도우 종족 유닛 1이상 필요.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 만큼 마주보 / 는 적 필드 유닛의 공방체를 각각 / 감소시킨 후, 적 필드 | activated | ∅ | ∅ | all_enemies | modify_stats | AP/DP/HP 감소량=아군 필드 섀도우 종족 유닛의 공방체 수치÷2 올림 | n_turns:1 | medium | 대응 유닛별
  - r2 | 적 필드 유닛의 공방체를 각각 / 감소시킨 후, 적 필드 유닛이 | activated | 앞선 감소 효과 후 적 필드 유닛 생존 | ∅ | last_enemy_field_unit | destroy | 적 필드 맨 뒤 유닛1 | instant | high | ∅

### X06686 | 화룡의공포 | 마법 | 카드 1장
- 효과문: 아군 핸드/필드 드래곤 종족 유닛 / 수만큼인 적 필드 유닛 중 일반공 / 격인 유닛 1을 파괴시킨 후 그 외 / 유닛에게 일반공격을 부여하고, / 부여한 수만큼 아군 핸드 빈공간 / 에 "드래곤브레스"를 생성한다.
- 능력_규칙설명: ★ 드래곤브레스 : 적 필드 유닛 차례대로 3 2 1 데미지.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 유닛 / 수만큼인 적 필드 | activated | 대상 수=아군 핸드/필드 드래곤 종족 유닛 수 | ∅ | enemy_field_unit_1 | destroy | 일반공격 보유 적 유닛1 | instant | medium | 대상 선택
  - r2 | 1을 파괴시킨 후 그 외 / 유닛에게 | activated | 파괴 대상 제외 | ∅ | all_enemies | grant_skill | 일반공격 | n_turns:1 | high | ∅
  - r3 | 수만큼 아군 핸드 빈공간 / 에 "드래곤브레스 | activated | ∅ | ∅ | ally_hand_all | create_card | 드래곤브레스 수=일반공격 부여 유닛 수 | instant | medium | 수량

### X06687 | 의혹의동행 | 마법 | 카드 1장
- 효과문: 아군 핸드/필드 아르슬만제국 타 / 입 카드들의 레벨 합이하인 적 소 / 각장 유닛 중 최고레벨인 유닛 1 / 을 아군 필드 맨 뒤에 소환한 후, / 소환된 유닛의 유소울 수만큼 아 / 군 필드 유닛 전체의 AP/HP를 / 각각 증가시킨다.
- 능력_규칙설명: ※ 아군 핸드 또는 필드에 아르슬만제국 타입 카드 1이상 필요, 핸드에만 있어도 발동
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 아군 핸드/필드 아르슬만제국 타 / 입 | activated | 아군 핸드/필드 아르슬만제국 타입 카드 1 이상 | ∅ | last_ally_field_unit | create_card | 적 소각장 아르슬만제국 최고레벨 유닛1; 레벨≤아군 핸드/필드 아르슬만제국 카드 레벨 합; AP/HP 증가량=소환 유닛 유소울 수 | instant | medium | 적 소각장 원본 유닛을 아군 필드 맨 뒤 소환

### X06688 | 현자와의대결 | 마법 | 카드 1장
- 효과문: 아군 필드 프로그 종족 유닛 수가 / 1이면 적 필드 유닛 1을, 2이상이 / 면 적 필드 맨앞 맨뒤 유닛을 "마 / 법개구리"로 교체하고, 아군 핸드 / 프로그 종족 마법 수만큼인 적 핸 / 드 마법도 "마법개구리"로 교체한 / 후 교체수 합만큼 아군 필드 프로 / 그 종족 유닛 1의 AP/HP 증가.
- 능력_규칙설명: ★ 마법개구리 : 2+C2 / 0 / 2
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 적 필드 유닛 1을, 2이상이 / 면 적 필드 | activated | 아군 필드 프로그 유닛 수=1 | ∅ | enemy_field_unit_1 | transform_card | 마법개구리 | instant | high | ∅
  - r2 | 1이면 적 필드 유닛 1을, 2이상이 / 면 적 필드 맨앞 맨뒤 유닛을 | activated | 아군 필드 프로그 유닛 수≥2 | ∅ | enemy_field_unit_1 | transform_card | 마법개구리 | instant | medium | 양 끝 대상
  - r3 | 아군 핸드 프로그 종족 마법 수만큼인 적 핸 / 드 마법도 "마법개구리"로 교체한 | activated | ∅ | ∅ | enemy_hand_card_one | transform_card | 마법개구리; 대상 수=아군 핸드 프로그 마법 수 | instant | medium | 대상 수
  - r4 | 아군 필드 프로 / 그 종족 유닛 1의 AP/HP 증가 | activated | ∅ | ∅ | ally_field_unit_1 | modify_stats | AP/HP 증가량=교체된 적 카드 수 합 | n_turns:1 | medium | 교체 수

### X06689 | 황금마차출현 | 마법 | 카드 1장
- 효과문: 아군 필드 솔져 소속 유닛의 데스 / 상태를 모두 제거한 후 제거된 수 / 만큼 아군 필드 솔져 소속 유닛에 / 게 각각 정해진 아이템(특이사항 / 참조)을 순서대로 장착시킨다.
- 능력_규칙설명: ☆ 장착아이템 목록 : 1) 뫼비우스의띠, +1 / +2 / +1, HC+2.2) 그레이트헬름, 기술간파, +1/ +2/ +1.3) 실버벨, +1 / +1 / +1, +15%.4) 영주의깃발, 연합공격, +3 / 0 / +1, +5%
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 아군 필드 솔져 소속 유닛의 데스 | activated | 아군 필드 솔져 소속 유닛 | ∅ | all_allies | remove_status | 데스 | instant | high | ∅
  - r2 | 솔져 소속 유닛의 데스 | activated | 아군 필드 솔져 유닛; 데스 제거 수 | ∅ | all_allies | equip_card | 순서=뫼비우스의띠, 그레이트헬름, 실버벨, 영주의깃발; 대상 수=제거 데스 상태 수 | while_equipped | medium | 순차 장착
  - r3 | 1) 뫼비우스의띠, +1 / +2 / +1, HC+2.2 | activated | ∅ | ∅ | equipped_unit | modify_stats | AP+1, DP+2, HP+1 | while_equipped | medium | 아이템 수치
  - r4 | +5 | activated | ∅ | ∅ | equipped_unit | modify_coin | hp_coin=+2 | while_equipped | medium | 아이템 HP코인
  - r5 | +1 / +2 / +1, HC+2.2) 그레이트헬름, 기술간파 | activated | ∅ | ∅ | equipped_unit | grant_skill | 기술간파 | while_equipped | medium | 아이템 기술
  - r6 | 1, + | activated | ∅ | ∅ | equipped_unit | modify_stats | AP+1, DP+2, HP+1 | while_equipped | medium | 아이템 수치
  - r7 | +1.3) 실버벨, +1 / +1 / +1, +15 | activated | ∅ | ∅ | equipped_unit | modify_stats | AP+1, DP+1, HP+1; +15% | while_equipped | medium | 아이템 수치
  - r8 | +1/ +2/ +1.3) 실버벨, +1 / +1 | activated | ∅ | ∅ | equipped_unit | grant_skill | 연합공격 | while_equipped | medium | 아이템 기술
  - r9 | 1, +5 | activated | ∅ | ∅ | equipped_unit | modify_stats | AP+3, DP=0, HP+1; +5% | while_equipped | medium | 아이템 수치

### X06690 | 삼파전 | 마법 | 카드 1장
- 효과문: 아군 핸드/필드에 오크 종족 유닛 / 이 가장 많으면, 아군 적군 핸드/ / 필드 유닛의 레벨 종류 수만큼인 / 아군 필드 오크 종족 유닛에게 각 / 각 오키쉬 상태를 3턴간 부여하고 / 아군 적군 필드의 오키쉬 상태 수 / 합만큼 적 필드 유닛 1부터 방체 / 단계별 데미지를 준다.
- 능력_규칙설명: ★ 오키쉬 상태 : 상태 부여된 유닛이 오크 종족이면 아군 적군 필드의 오크 종족 유닛 수만큼 공체와 코인1 증가, 상태 부여된 유닛이 오크 종족이 아니면 아군 적군 필드의 오크 종족 유닛 수만큼 공체 및 코인1 감소.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 아군 필드 오크 종족 유닛에게 각 / 각 오키쉬 상태를 3턴간 부여하고 / 아군 | activated | 아군 핸드/필드 오크 유닛이 가장 많음; 대상 수=아군·적군 핸드/필드 레벨 종류 수 | ∅ | all_allies | apply_status | 오키쉬 | n_turns:3 | medium | 대상 수
  - r2 | 적 필드 유닛1부터 방체 단계별 데미지 | activated | ∅ | ∅ | all_enemies | deal_damage | 방체 단계별 데미지 대상 수=아군·적군 필드 오키쉬 상태 수 | instant | medium | 상태 수
  - r3 | 상태 부여된 유닛이 오크 종족이면 | passive | 상태 보유 유닛이 오크 종족 | ∅ | all_allies | modify_stats | AP/HP 증가량=아군·적군 필드 오크 유닛 수 | n_turns:1 | medium | 상태 효과; 기간정리1210:R3
  - r4 | 오크 종족이면 아군 적군 필드의 오크 종족 유닛 수만큼 공체와 코인1 증가 | passive | 상태 보유 유닛이 오크 종족 | ∅ | all_allies | modify_coin | coin+1 | n_turns:1 | medium | 상태 효과; 기간정리1210:R3
  - r5 | 상태 부여된 유닛이 오크 종족이 아니면 | passive | 상태 보유 유닛이 오크 종족 아님 | ∅ | all_allies | modify_stats | AP/HP 감소량=아군·적군 필드 오크 유닛 수 | n_turns:1 | medium | 상태 효과; 기간정리1210:R3
  - r6 | 코인1 감소 | passive | 상태 보유 유닛이 오크 종족 아님 | ∅ | all_allies | modify_coin | coin-1 | n_turns:1 | medium | 상태 효과; 기간정리1210:R3
  - r7 | 아군 적군 필드의 오크 종족 유닛 수만큼 공체와 코인1 증가 | passive | 상태 보유 유닛이 오크 종족 | ∅ | all_enemies | modify_stats | AP/HP 증가량=아군·적군 필드 오크 유닛 수 | n_turns:1 | medium | 상태 효과; 기간정리1210:R3
  - r8 | 코인1 증가 | passive | 상태 보유 유닛이 오크 종족 | ∅ | all_enemies | modify_coin | coin+1 | n_turns:1 | medium | 상태 효과; 기간정리1210:R3
  - r9 | 아군 적군 필드의 오크 종족 유닛 수만큼 공체 및 코인1 감소 | passive | 상태 보유 유닛이 오크 종족 아님 | ∅ | all_enemies | modify_stats | AP/HP 감소량=아군·적군 필드 오크 유닛 수 | n_turns:1 | medium | 상태 효과; 기간정리1210:R3
  - r10 | 공체 및 코인1 감소 | passive | 상태 보유 유닛이 오크 종족 아님 | ∅ | all_enemies | modify_coin | coin-1 | n_turns:1 | medium | 상태 효과; 기간정리1210:R3

### X06691 | 상반된운명 | 마법 | 카드 1장
- 효과문: 아군 필드 마르휠라 소속 유닛 수 / 만큼인 적 필드와 핸드 유닛에게 / 각각 페이크페이트 방어기술을 영 / 구히 부여하고, 아군 적군 핸드/ / 필드 유닛의 페이크페이트, 페이 / 트 방어기술 수만큼 아군 필드 마 / 르휠라 유닛 1의 AP/HP 증가.
- 능력_규칙설명: ★ 페이크페이트 : 자신 파괴시 적 필드 마르힐라 소속 유닛 전체의 공체 영구히 2증가. / ★ 페이트 : 자신 파괴시 자신을 제외한 마르힐라 소속 유닛 1,2 공체 영구히 1증가.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 핸드/ / 필드 유닛의 페이크페이트, 페이 / 트 방어기술 수만큼 아군 필드 | activated | 대상 수=아군 필드 마르휠라 유닛 수 | ∅ | slot_card | grant_skill | 페이크페이트 | permanent | medium | 핸드·필드 복합 대상
  - r2 | 수만큼 아군 필드 마 / 르휠라 유닛 1의 AP/HP 증가 | activated | ∅ | ∅ | ally_field_unit_1 | modify_stats | AP/HP 증가량=아군·적군 핸드/필드 페이크페이트·페이트 기술 수 | n_turns:1 | medium | 기술 수
  - r3 | 페이크페이트 : 자신 파괴시 적 필드 마르힐라 소속 유닛 | on_destroy | 페이크페이트 보유 유닛 파괴 | ∅ | all_allies | modify_stats | AP+2, HP+2 | permanent | medium | 방어기술 효과
  - r4 | 2증가. / ★ 페이트 : 자신 파괴시 자신을 제외한 마르힐라 소속 유닛 1,2 | on_destroy | 페이트 보유 유닛 파괴 | ∅ | all_allies | modify_stats | AP+1, HP+1 | permanent | medium | 방어기술 효과

### X06692 | 에봉파 | 마법 | 카드 1장
- 효과문: 아군 필드 최고레벨 유닛1보다 레 / 벨이 낮고 아이템을 미장착한 적 / 핸드/필드 유닛 중에서 최고레벨 / 인 유닛1의 공방체에 ×C1 코인 / 을 영구 부여하고 "에봉파항아리" / 을 장착시킨 후 1레벨 영구 변경.
- 능력_규칙설명: ★ 에봉파항아리 : 사자부활, ▼1 / ▼1 / ▼1. / ★ 사자부활 : 기술 보유 유니트가 소멸시 동일한 유니트가 핸드에 생성된다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 미장착한 적 / 핸드/필드 유닛 중에서 최고레벨 / 인 유닛1의 공방체에 ×C1 코인 | activated | 대상 레벨<아군 필드 최고레벨 유닛; 최고레벨 선택 | ∅ | slot_card | modify_coin | AP/DP/HP coin=C1 | permanent | medium | 핸드·필드 복합 대상
  - r2 | 을 장착시킨 후 1레벨 영구 변경 | activated | ∅ | ∅ | equipped_unit | equip_card | 에봉파항아리 | while_equipped | high | ∅
  - r3 | 후 1레벨 영구 변경 | activated | ∅ | ∅ | slot_card | modify_level | 레벨=1 | permanent | high | 대상 카드
  - r4 | ★ 에봉파항아리 : 사자부활, ▼ | activated | ∅ | ∅ | equipped_unit | grant_skill | 사자부활 | while_equipped | high | ∅
  - r5 | ★ 에봉파항아리 : 사자부활, ▼1 / ▼1 / ▼1. / ★ 사자부활 : 기술 | activated | ∅ | ∅ | equipped_unit | modify_stats | AP-1, DP-1, HP-1 | while_equipped | medium | 아이템 수치
  - r6 | ★ 사자부활 : 기술 보유 유니트가 소멸시 | on_destroy | 에봉파항아리 장착 유닛 소멸 | ∅ | ally_hand_card_one | create_card | 동일 유닛1 생성 | instant | medium | 아이템 기술 효과

### X06693 | 초에봉파 | 마법 | 카드 1장
- 효과문: 아군 필드 유닛1보다 레벨이 높고 / 아이템을 미장착한 적 필드 유닛1 / 의 공방체에 ×C2 코인을 영구히 / 부여하고 "초에봉파단지"를 장착 / 시킨후 1레벨로 영구히 변경한다.
- 능력_규칙설명: ★ 초에봉파단지 : 솔감소, ▼1 / ▼1 / ▼1.▶ 솔감소 : AP1이상 공격 시, 다음 턴 아군 생성 무소울 1 감소.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 적 필드 유닛1 / 의 공방체에 ×C2 | activated | 적 유닛 레벨>아군 필드 유닛1 레벨 | ∅ | enemy_field_unit_1 | modify_coin | AP/DP/HP coin=C2 | permanent | medium | ∅
  - r2 | 부여하고 "초에봉파단지"를 장착 | activated | ∅ | ∅ | enemy_field_unit_1 | equip_card | 초에봉파단지 | while_equipped | high | ∅
  - r3 | 1레벨로 영구히 변경한다 | activated | ∅ | ∅ | enemy_field_unit_1 | modify_level | 레벨=1 | permanent | high | ∅
  - r4 | ★ 초에봉파단지 : 솔감소, ▼ | activated | ∅ | ∅ | equipped_unit | grant_skill | 솔감소 | while_equipped | high | ∅
  - r5 | ★ 초에봉파단지 : 솔감소, ▼1 / ▼1 / ▼1.▶ 솔감소 : AP1이상 공격 | activated | ∅ | ∅ | equipped_unit | modify_stats | AP-1, DP-1, HP-1 | while_equipped | medium | 아이템 수치
  - r6 | ★ 초에봉파단지 : 솔감소, ▼1 / ▼1 / ▼1.▶ 솔감소 | on_attack | 초에봉파단지 장착 유닛 AP≥1 공격 | ∅ | opponent | generate_soul | 다음턴 생성 무소울-1 | instant | medium | 아이템 기술 효과

### X06694 | 왜곡된공간 | 마법 | 카드 1장
- 효과문: 적 핸드/필드 마법수가 레벨인 매 / 직트랙커를 아군 맨뒤 행불소환후 / 적 핸드/필드 마법 중 최하레벨1 / 을 아군 핸드에 NCS로 이동하고 / 이동한 마법의 레벨만큼인 적 필 / 드 유닛에게 아군 필드 마법 레벨 / 합만큼(왜곡된공간 제외, 최대6) / 각각 방체 단계별 데미지를 준다.
- 능력_규칙설명: ★ 매직트랙커(공방턴 마법) : 적 핸드와 필드에 다른 마법 카드가 3종이상 존재하면, 적 핸드와 필드에 위치한 마법을 모두 파괴한 후, 파괴한 마법 수만큼 적 다음턴 생성 무소울을 증가시킨다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 드 유닛에게 아군 필드 | activated | ∅ | ∅ | last_ally_field_unit | create_card | 매직트랙커 1; 행동불능; 레벨=적 핸드/필드 마법 수 | instant | medium | 맨 뒤
  - r2 | 직트랙커를 아군 맨뒤 행불소환후 / 적 핸드/필드 마법 | on_summon | 적 핸드/필드에 서로 다른 마법 카드 3종 이상 | ∅ | slot_card | destroy | 적 핸드/필드 마법 전체 | instant | medium | 매직트랙커 소환 능력
  - r3 | 필드에 위치한 마법을 모두 파괴한 후, 파괴한 마법 수만큼 적 다음턴 생성 | on_summon | 매직트랙커 능력 발동 | ∅ | opponent | generate_soul | 다음턴 생성 무소울 증가량=파괴한 마법 수 | instant | medium | 매직트랙커 소환 능력
  - r4 | 적 핸드/필드 마법수가 레벨인 매 / 직트랙커를 아군 맨뒤 행불소환후 / 적 핸드 | activated | 적 핸드/필드 마법存在 | ∅ | slot_card | move_card | 적 핸드/필드 최저레벨 마법1→NCS소울; 아군 핸드 빈공간 | instant | medium | 최저레벨
  - r5 | 적 필 / 드 유닛에게 아군 필드 | activated | 대상 수=이동한 마법 레벨 | ∅ | all_enemies | deal_damage | 방체 단계별 데미지=아군 필드 마법 레벨 합(왜곡된공간 제외); 최대6 | instant | medium | 대상 수·피해

### X06695 | 불타는춤 | 마법 | 카드 1장
- 효과문: 적 핸드/필드 마법수가 레벨인 매 / 직트랙커를 아군 맨뒤 행불소환후 / 적 핸드/필드 마법 레벨합이하이 / 면서 최고 레벨인 적 필드 카드 1 / 을 "파이어애로우"로 교체한 후, / [교체전 적 카드와 아군 필드 매 / 직트랙커]의 레벨 합만큼 적 필드 / 유닛 1부터 HP 단계별 데미지.
- 능력_규칙설명: ★ 매직트랙커(공방턴 마법) : 적 핸드와 필드에 다른 마법 카드가 3종이상 존재하면, 적 핸드와 필드에 위치한 마법을 모두 파괴한 후, 파괴한 마법 수만큼 적 다음턴 생성 무소울을 증가시킨다. / ★ 파이어애로우 : 적 1,2 HP 2 데미지.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 적 카드와 아군 필드 | activated | ∅ | ∅ | last_ally_field_unit | create_card | 매직트랙커 1; 행동불능; 레벨=적 핸드/필드 마법 수 | instant | medium | 맨 뒤
  - r2 | 맨뒤 행불소환후 / 적 핸드/필드 마법 레벨합이하이 / 면서 최고 레벨인 적 필드 | on_summon | 적 핸드/필드에 서로 다른 마법 카드 3종 이상 | ∅ | slot_card | destroy | 적 핸드/필드 마법 전체 | instant | medium | 매직트랙커 소환 능력
  - r3 | 필드에 위치한 마법을 모두 파괴한 후, 파괴한 마법 수만큼 적 다음턴 생성 | on_summon | 매직트랙커 능력 발동 | ∅ | opponent | generate_soul | 다음턴 생성 무소울 증가량=파괴한 마법 수 | instant | medium | 매직트랙커 소환 능력
  - r4 | 적 핸드/필드 마법수가 | activated | 대상 카드 레벨≤적 핸드/필드 마법 레벨 합; 최고레벨 선택 | ∅ | slot_card | transform_card | 파이어애로우 | instant | medium | ∅
  - r5 | 적 필드 유닛1부터 HP 단계별 데미지 | activated | ∅ | ∅ | all_enemies | deal_damage | HP 단계별 데미지=교체 전 카드 레벨+아군 필드 매직트랙커 레벨 | instant | medium | 레벨 합
  - r6 | 적 다음턴 생성 무소울을 증가시킨다. / ★ 파이어애로우 : 적 1,2 HP 2 | on_attack | 파이어애로우 공격 | ∅ | enemy_field_unit_1 | modify_stats | HP-2 | instant | high | 카드 기술 효과
  - r7 | HP 단계별 | on_attack | 파이어애로우 공격 | ∅ | enemy_field_unit_2 | modify_stats | HP-2 | instant | high | 카드 기술 효과

### X06696 | 저항극복 | 마법 | 카드 1장
- 효과문: 적 핸드/필드 마법수가 레벨인 매 / 직트랙커를 아군 맨뒤 행불소환후 / 적 핸드/필드의 마법, 유닛 레벨 / 종류 수만큼인 적 필드 카드의 유 / 지비를 각각 영구히 1 증가시키고
- 능력_규칙설명: ★ 매직트랙커(공방턴 마법) : 적 핸드와 필드에 다른 마법 카드가 3종이상 존재하면, 적 핸드와 필드에 위치한 마법을 모두 파괴한 후, 파괴한 마법 수만큼 적 다음턴 생성 무소울을 증가시킨다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 매 / 직트랙커를 아군 맨뒤 행불소환후 | activated | ∅ | ∅ | last_ally_field_unit | create_card | 매직트랙커 1; 행동불능; 레벨=적 핸드/필드 마법 수 | instant | medium | 맨 뒤
  - r2 | 적 핸드/필드의 마법, 유닛 레벨 / 종류 수만큼인 적 필드 | on_summon | 적 핸드/필드에 서로 다른 마법 카드 3종 이상 | ∅ | slot_card | destroy | 적 핸드/필드 마법 전체 | instant | medium | 매직트랙커 소환 능력
  - r3 | 필드에 위치한 마법을 모두 파괴한 후, 파괴한 마법 수만큼 적 다음턴 생성 | on_summon | 매직트랙커 능력 발동 | ∅ | opponent | generate_soul | 다음턴 생성 무소울 증가량=파괴한 마법 수 | instant | medium | 매직트랙커 소환 능력
  - r4 | 적 필드 카드의 유 / 지비를 각각 영구히 1 | activated | 대상 수=적 핸드/필드 마법·유닛 레벨 종류 수 | ∅ | all_enemies | modify_upkeep | 유지비+1 | permanent | medium | 대상 카드

### X06697 | 기력충전 | 마법 | 카드 1장
- 효과문: 적 핸드/필드 마법수가 레벨인 매 / 직트랙커를 아군 맨뒤 행불소환후 / 적 핸드/필드 마법의 최고 레벨만 / 큼 아군 필드 유닛 전체의 AP를 / 영구 증가시키고, 최저 레벨만큼의 / HP를 영구 증가시킨 후
- 능력_규칙설명: ★ 매직트랙커(공방턴 마법) : 적 핸드와 필드에 다른 마법 카드가 3종이상 존재하면, 적 핸드와 필드에 위치한 마법을 모두 파괴한 후, 파괴한 마법 수만큼 적 다음턴 생성 무소울을 증가시킨다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 레벨만 / 큼 아군 필드 | activated | ∅ | ∅ | last_ally_field_unit | create_card | 매직트랙커 1; 행동불능; 레벨=적 핸드/필드 마법 수 | instant | medium | 맨 뒤
  - r2 | 매직트랙커(공방턴 마법) : 적 핸드와 필드에 다른 마법 | on_summon | 적 핸드/필드에 서로 다른 마법 카드 3종 이상 | ∅ | slot_card | destroy | 적 핸드/필드 마법 전체 | instant | medium | 매직트랙커 소환 능력
  - r3 | 필드에 위치한 마법을 모두 파괴한 후, 파괴한 마법 수만큼 적 다음턴 생성 | on_summon | 매직트랙커 능력 발동 | ∅ | opponent | generate_soul | 다음턴 생성 무소울 증가량=파괴한 마법 수 | instant | medium | 매직트랙커 소환 능력
  - r4 | 필드 마법의 최고 레벨만 / 큼 아군 필드 유닛 | activated | ∅ | ∅ | all_allies | modify_stats | AP 증가량=적 핸드/필드 마법 최고레벨 | permanent | medium | 최고 레벨
  - r5 | 유닛 전체의 | activated | ∅ | ∅ | all_allies | modify_stats | HP 증가량=적 핸드/필드 마법 최저레벨 | permanent | medium | 최저 레벨

### X06698 | 제압성공 | 마법 | 카드 1장
- 효과문: 적 핸드/필드 마법수가 레벨인 매 / 직트랙커를 아군 맨뒤 행불소환후 / 적 핸드/필드의 마법레벨합이하인 / 레벨의 적 필드 최고레벨 유닛1과 / 아군 필드 최저레벨 유닛1을 함께 / 파괴하고
- 능력_규칙설명: ★ 매직트랙커(공방턴 마법) : 적 핸드와 필드에 다른 마법 카드가 3종이상 존재하면, 적 핸드와 필드에 위치한 마법을 모두 파괴한 후, 파괴한 마법 수만큼 적 다음턴 생성 무소울을 증가시킨다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 매직트랙커를 아군 맨뒤 행불소환 | activated | 적 핸드/필드 마법 수를 레벨로 사용 | ∅ | next_ally_field_unit | create_card | 매직트랙커; 레벨=적 핸드/필드 마법 수 | instant | medium | 복합
  - r2 | 레벨의 적 필드 최고레벨 유닛1과 | activated | 적 핸드/필드 마법 레벨 합 이하 레벨인 대상 유닛 | ∅ | enemy_field_unit_1 | destroy | 적 최고레벨 유닛 파괴 | instant | medium | 복합
  - r3 | 아군 필드 최저레벨 유닛1을 함께 | activated | 적 핸드/필드 마법 레벨 합 이하 레벨인 대상 유닛 | ∅ | ally_field_unit_1 | destroy | 아군 최저레벨 유닛 파괴 | instant | medium | 복합
  - r4 | 적 핸드와 필드에 위치한 마법을 모두 파괴한 후 | other | 적 핸드와 필드에 다른 마법 카드가 3종이상 존재 | ∅ | other | destroy | 적 핸드와 필드의 마법 카드 전체 파괴 | instant | medium | 복합; 매직트랙커 공방턴 마법; 핸드·필드 혼합 대상
  - r5 | 파괴한 마법 수만큼 적 다음턴 생성 무소울을 증가시킨다. | other | 적 핸드와 필드에 다른 마법 카드가 3종이상 존재 | ∅ | enemy_player | generate_soul | 적 다음 턴 생성 무소울 증가량=파괴한 마법 수 | instant | medium | 복합; 매직트랙커 공방턴 마법

### X06699 | 부유도시등장 | 마법 | 카드 1장
- 효과문: 적 핸드/필드 마법수가 레벨인 매 / 직트랙커를 아군 맨뒤 행불소환후 / 아군 필드 최고 유지비를 가진 유 / 닛 1의 유지비를 적 핸드/필드 마 / 법 수 +1만큼 영구히 유소울로 변 / 경하고,
- 능력_규칙설명: ※ 아군 필드 유닛이 무속성인경우 NCS소울로 변경. / ★ 매직트랙커(공방턴 마법) : 적 핸드와 필드에 다른 마법 카드가 3종이상 존재하면, 적 핸드와 필드에 위치한 마법을 모두 파괴한 후, 파괴한 마법 수만큼 적 다음턴 생성 무소울을 증가시킨다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 매직트랙커를 아군 맨뒤 행불소환 | activated | 적 핸드/필드 마법 수를 레벨로 사용 | ∅ | next_ally_field_unit | create_card | 매직트랙커; 레벨=적 핸드/필드 마법 수 | instant | medium | 복합
  - r2 | 아군 필드 최고 유지비를 가진 유닛 1의 유지비를 적 핸드/필드 마법 수 +1만큼 영구히 유소울로 변경 | activated | ∅ | ∅ | ally_field_unit_1 | modify_upkeep | 최고 유지비 유닛; 유소울 전환량=적 핸드/필드 마법 수+1 | permanent | medium | 복합
  - r3 | 적 핸드와 필드에 위치한 마법을 모두 파괴한 후 | other | 적 핸드와 필드에 다른 마법 카드가 3종이상 존재 | ∅ | other | destroy | 적 핸드와 필드의 마법 카드 전체 파괴 | instant | medium | 복합; 매직트랙커 공방턴 마법; 핸드·필드 혼합 대상
  - r4 | 파괴한 마법 수만큼 적 다음턴 생성 무소울을 증가시킨다. | other | 적 핸드와 필드에 다른 마법 카드가 3종이상 존재 | ∅ | enemy_player | generate_soul | 적 다음 턴 생성 무소울 증가량=파괴한 마법 수 | instant | medium | 복합; 매직트랙커 공방턴 마법
  - r5 | 아군 필드 유닛이 무속성인경우 NCS소울로 변경. | activated | 대상 유닛 무속성 | ∅ | ally_field_unit_1 | convert_soul | 유지비 전환 소울=NCS | permanent | high | 유지비 전환 예외
