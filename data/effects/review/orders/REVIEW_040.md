# REVIEW_040 — 효과 5개 재검수 (X01188 ~ X01265, 종류: 인첸트)

이 작업은 **이미 만들어진 효과 표를 원문과 다시 대조해 틀린 곳을 찾는 일**이다. 새로 분류하는 일이 아니다. 이전 맥락은 없다고 생각하고 아래 순서를 **번호대로** 따른다.

## 순서
1. **`data/effects/review/REVIEW_RULES.md`를 끝까지 읽는다.** 판정 기준·오류 유형·출력 형식이 거기 있다. (읽지 않고 시작하면 결과를 쓸 수 없다.)
2. **`data/effects/orders/LITE_RULES.md`를 끝까지 읽는다.** 허용 값(trigger/target/operation/duration)과 확정 규칙이 거기 있다.
3. 이 파일 아래의 ID 블록을 **위에서부터 하나씩** 읽는다. 블록마다 REVIEW_RULES 3장의 순서(원문 조각 나누기 → 조각마다 대응 줄 찾기 → 줄 점검 → 판정)를 **실제로 수행**한다. 코드·키워드 검색으로 자동 판정하지 않는다.
4. ID마다 판정 한 줄을 `data/effects/review/results/REVIEW_040_verdict.csv`에 쓴다 (OK / FIX / ASK).
5. FIX인 ID는 **그 ID의 줄 전체를 고친 버전**으로 `data/effects/review/results/REVIEW_040_fixrows.csv`에 쓴다 (12열 표준 형식, REVIEW_RULES 6장).
6. 제출 전에 REVIEW_RULES 8장의 자체 점검을 한다.
7. `data/effects/PROGRESS.md` 맨 아래에 한 줄 추가하고, 작업 브랜치 `chatgpt-workspace`에만 저장한다(`main`은 읽기 전용). 그다음 **멈추고** 보고한다. 다음 주문서는 사용자가 지시할 때만 시작한다.

- 결과 파일 1: `data/effects/review/results/REVIEW_040_verdict.csv`
- 결과 파일 2: `data/effects/review/results/REVIEW_040_fixrows.csv` (FIX가 하나도 없으면 헤더만 있는 파일)
- 보고 형식(한 줄): `REVIEW_040 완료. ID 5/5, OK a / FIX b / ASK c, 불확실: X0….`
- 이 파일에 있는 ID만 다룬다. 다른 ID·다른 파일의 내용을 가져와 섞지 않는다.

## 줄 표기법
현재 줄은 `r번호 | source_span | trigger | condition | cost | target | operation | value | duration | confidence | note` 순서다. `∅`는 빈칸이다. 원문의 `/`는 카드 위 줄바꿈 자리이므로 문장을 이어서 읽는다.

---

### X01188 | 영혼의통로 | 인첸트 | 카드 1장
- 효과문: 슬롯마법 카드 레벨을 1레벨로 감 / 소시킨 후, 감소된 레벨만큼 아군 / 소각장 유닛을 제거한다. (아군 / 소각장 유닛 부족시 발동 안함)
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 슬롯마법 카드 레벨을 1레벨로 감소 | on_enchant | 아군 소각장 유닛 충분 | ∅ | slot_card | modify_level | level=1 | n_turns:1 | medium | 인첸트1210(Opus)
  - r2 | 감소된 레벨만큼 아군소각장 유닛을 제거 | on_enchant | ∅ | ∅ | ally_discard_pile | destroy | count=감소 레벨;type=유닛;mode=게임 제외 | instant | high | 인첸트1210(Opus)

### X01229 | 타천사의흔적 | 인첸트 | 카드 1장
- 효과문: 슬롯 유닛의 유지비를 1 증가시킨 / 후, 슬롯 유닛의 HP가 9 이하이면 / 슬롯 유닛의 유지비 -1만큼 슬롯 / 유닛의 AP/HP를 영구히 증가.
- 능력_규칙설명: 마일리지상점이동
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 슬롯 유닛의 유지비를 1 증가 | on_enchant | ∅ | ∅ | slot_unit | modify_upkeep | upkeep=+1 | n_turns:1 | medium | 기간 표시 없음; 인첸트1210(Opus)
  - r2 | APHP를 영구히 증가 | on_enchant | HP ≤9; 값=유지비-1 | ∅ | slot_unit | modify_stats | ap=+(유지비-1);hp=+같음 | permanent | high | 인첸트1210(Opus)

### X01255 | 고해소 | 인첸트 | 카드 1장
- 효과문: 슬롯 유닛이 듀얼 유닛이면, 슬롯 / 유닛의 AP/HP를 2증가시키고 릴 / 수를 1증가. / 슬롯 유닛이 듀얼 아이템을 장착 / 했을 경우, 적필드 최고릴수 유닛 / 의 AP/HP를 릴수 +2 만큼 감소.
- 능력_규칙설명: ▶ 슬롯 유닛이 듀얼속성 유닛이고, 듀얼속성 아이템을 장착했을 경우 두가지 모두 발동.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 슬롯유닛의 APHP를 2증가시키고 릴수를 1증가 | on_enchant | 슬롯 듀얼 유닛 | ∅ | slot_unit | modify_stats | ap=+2;hp=+2;kill=+1 | n_turns:1 | high | DB원문 "릴수"는 오기, 사용자확인 킬수; 인첸트1210(Opus)
  - r2 | 적필드 최고릴수 유닛의 APHP를 릴수 +2 만큼 감소 | on_enchant | 듀얼 아이템 장착 | ∅ | enemy_field_unit_1 | modify_stats | ap=-(킬수+2);hp=-(같음);pick=적 최고 킬수 유닛 | n_turns:1 | medium | 킬수 확정(사용자); 대상은 pick으로 지정, target 칸은 대체값; 인첸트1210(Opus)

### X01262 | 비밀회담장소 | 인첸트 | 카드 1장
- 효과문: 슬롯유닛이 마르힐라소속이면 적 / 핸드 유닛 전체 각각 자신의 이름 / 수와 동일하게 자신의 레벨을 변 / 경한후 레벨이 변경된 유닛 수+1 / 만큼 슬롯 유닛의 AP/HP를 증가.
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 적핸드 유닛 전체 각각 자신의 이름수와 동일하게 자신의 레벨을 변경 | on_enchant | 슬롯 마르힐라 | ∅ | enemy_hand_all | modify_level | level=이름수;scope=유닛 | hand_then_1turn | medium | 핸드 규칙; 인첸트1210(Opus)
  - r2 | 레벨이 변경된 유닛 수+1만큼 슬롯 유닛의 APHP를 증가 | on_enchant | ∅ | ∅ | slot_unit | modify_stats | ap=+(변경 수+1);hp=+같음 | n_turns:1 | high | 인첸트1210(Opus)

### X01265 | 예상치못한힘 | 인첸트 | 카드 1장
- 효과문: 슬롯 카드가 마법이면 마법레벨만 / 큼 적 필드 유닛1에게 HP 데미지. / 슬롯 카드가 듀얼속성유닛이면 인 / 첸트 유지턴 +2만큼 슬롯 유닛의 / AP/HP를 증가시킨후 "예상치못 / 한힘" 시점을 공격턴으로 변경.
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 마법레벨만큼 적 필드 유닛1에게 HP 데미지 | on_enchant | 슬롯 카드가 마법 | ∅ | enemy_field_unit_1 | deal_damage | hp=마법 레벨 | instant | high | 인첸트1210(Opus)
  - r2 | 인첸트 유지턴 +2만큼 슬롯 유닛의APHP를 증가 | on_enchant | 슬롯 듀얼 유닛 | ∅ | slot_unit | modify_stats | ap=+(유지턴+2);hp=+같음 | n_turns:1 | high | 인첸트1210(Opus)
  - r3 | "예상치못한힘" 시점을 공격턴으로 변경 | on_enchant | ∅ | ∅ | slot_enchant | other | trigger_timing=공격턴 | permanent | medium | 인첸트1210(Opus)
