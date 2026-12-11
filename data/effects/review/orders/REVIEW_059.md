# REVIEW_059 — 효과 44개 재검수 (X02663 ~ X02739, 종류: 아이템)

이 작업은 **이미 만들어진 효과 표를 원문과 다시 대조해 틀린 곳을 찾는 일**이다. 새로 분류하는 일이 아니다. 이전 맥락은 없다고 생각하고 아래 순서를 **번호대로** 따른다.

## 순서
1. **`data/effects/review/REVIEW_RULES.md`를 끝까지 읽는다.** 판정 기준·오류 유형·출력 형식이 거기 있다. (읽지 않고 시작하면 결과를 쓸 수 없다.)
2. **`data/effects/orders/LITE_RULES.md`를 끝까지 읽는다.** 허용 값(trigger/target/operation/duration)과 확정 규칙이 거기 있다.
3. 이 파일 아래의 ID 블록을 **위에서부터 하나씩** 읽는다. 블록마다 REVIEW_RULES 3장의 순서(원문 조각 나누기 → 조각마다 대응 줄 찾기 → 줄 점검 → 판정)를 **실제로 수행**한다. 코드·키워드 검색으로 자동 판정하지 않는다.
4. ID마다 판정 한 줄을 `data/effects/review/results/REVIEW_059_verdict.csv`에 쓴다 (OK / FIX / ASK).
5. FIX인 ID는 **그 ID의 줄 전체를 고친 버전**으로 `data/effects/review/results/REVIEW_059_fixrows.csv`에 쓴다 (12열 표준 형식, REVIEW_RULES 6장).
6. 제출 전에 REVIEW_RULES 8장의 자체 점검을 한다.
7. `data/effects/PROGRESS.md` 맨 아래에 한 줄 추가하고, 작업 브랜치 `chatgpt-workspace`에만 저장한다(`main`은 읽기 전용). 그다음 **멈추고** 보고한다. 다음 주문서는 사용자가 지시할 때만 시작한다.

- 결과 파일 1: `data/effects/review/results/REVIEW_059_verdict.csv`
- 결과 파일 2: `data/effects/review/results/REVIEW_059_fixrows.csv` (FIX가 하나도 없으면 헤더만 있는 파일)
- 보고 형식(한 줄): `REVIEW_059 완료. ID 44/44, OK a / FIX b / ASK c, 불확실: X0….`
- 이 파일에 있는 ID만 다룬다. 다른 ID·다른 파일의 내용을 가져와 섞지 않는다.

## 줄 표기법
현재 줄은 `r번호 | source_span | trigger | condition | cost | target | operation | value | duration | confidence | note` 순서다. `∅`는 빈칸이다. 원문의 `/`는 카드 위 줄바꿈 자리이므로 문장을 이어서 읽는다.

---

### X02663 | 검은수정물병 | 아이템 | 카드 1장
- 효과문: +1 / 0 / =7
- 능력_규칙설명: ▶ 듀얼 유닛과 아이템 카드는 핸드에서 소각장으로 버릴 경우 자신의 소환 소울에 구성된 유소울이 속성별로 각각 1씩 생성됩니다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +1 / 0 / =7 | passive | ∅ | ∅ | equipped_unit | set_stats | dp=0;hp=7 | while_equipped | high | fixed stat value
  - r2 | +1 / 0 / =7 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+1 | while_equipped | high | fixed stat value
  - r3 | 듀얼 유닛과 아이템 카드는 핸드에서 소각장으로 버릴 경우 자신의 소환 소울에 구성된 유소울이 속성별로 각각 1씩 생성됩니다 | on_discard | 듀얼 유닛 또는 아이템 카드; 핸드에서 소각장으로 버릴 때 | ∅ | own_player | generate_soul | type=소환 소울 구성 유소울;count=속성별 1 | instant | medium | ∅

### X02664 | 비장탄갑 | 아이템 | 카드 1장
- 효과문: +1 / +2 / +1
- 능력_규칙설명: ▶ 듀얼 유닛과 아이템 카드는 핸드에서 소각장으로 버릴 경우 자신의 소환 소울에 구성된 유소울이 속성별로 각각 1씩 생성됩니다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +1 / +2 / +1 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+1;dp=+2;hp=+1 | while_equipped | high | ∅
  - r2 | 듀얼 유닛과 아이템 카드는 핸드에서 소각장으로 버릴 경우 자신의 소환 소울에 구성된 유소울이 속성별로 각각 1씩 생성됩니다 | on_discard | 듀얼 유닛 또는 아이템 카드; 핸드에서 소각장으로 버릴 때 | ∅ | own_player | generate_soul | type=소환 소울 구성 유소울;count=속성별 1 | instant | medium | ∅

### X02665 | 아이스보우 | 아이템 | 카드 1장
- 효과문: +3 / 0 / +2
- 능력_규칙설명: ▶ 듀얼 유닛과 아이템 카드는 핸드에서 소각장으로 버릴 경우 자신의 소환 소울에 구성된 유소울이 속성별로 각각 1씩 생성됩니다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +3 / 0 / +2 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+3;dp=0;hp=+2 | while_equipped | high | ∅
  - r2 | 듀얼 유닛과 아이템 카드는 핸드에서 소각장으로 버릴 경우 자신의 소환 소울에 구성된 유소울이 속성별로 각각 1씩 생성됩니다 | on_discard | 듀얼 유닛 또는 아이템 카드; 핸드에서 소각장으로 버릴 때 | ∅ | own_player | generate_soul | type=소환 소울 구성 유소울;count=속성별 1 | instant | medium | ∅

### X02666 | 고목나무갑옷 | 아이템 | 카드 1장
- 효과문: 0 / +2 / +1
- 능력_규칙설명: ▶ 듀얼 유닛과 아이템 카드는 핸드에서 소각장으로 버릴 경우 자신의 소환 소울에 구성된 유소울이 속성별로 각각 1씩 생성됩니다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 0 / +2 / +1 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=0;dp=+2;hp=+1 | while_equipped | high | ∅
  - r2 | 듀얼 유닛과 아이템 카드는 핸드에서 소각장으로 버릴 경우 자신의 소환 소울에 구성된 유소울이 속성별로 각각 1씩 생성됩니다 | on_discard | 듀얼 유닛 또는 아이템 카드; 핸드에서 소각장으로 버릴 때 | ∅ | own_player | generate_soul | type=소환 소울 구성 유소울;count=속성별 1 | instant | medium | ∅

### X02667 | 귀부인조각상 | 아이템 | 카드 1장
- 효과문: +2 / =1 / +2
- 능력_규칙설명: ▶ 듀얼 유닛과 아이템 카드는 핸드에서 소각장으로 버릴 경우 자신의 소환 소울에 구성된 유소울이 속성별로 각각 1씩 생성됩니다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +2 / =1 / +2 | passive | ∅ | ∅ | equipped_unit | set_stats | dp=1 | while_equipped | high | fixed stat value
  - r2 | +2 / =1 / +2 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+2;hp=+2 | while_equipped | high | fixed stat value
  - r3 | 듀얼 유닛과 아이템 카드는 핸드에서 소각장으로 버릴 경우 자신의 소환 소울에 구성된 유소울이 속성별로 각각 1씩 생성됩니다 | on_discard | 듀얼 유닛 또는 아이템 카드; 핸드에서 소각장으로 버릴 때 | ∅ | own_player | generate_soul | type=소환 소울 구성 유소울;count=속성별 1 | instant | medium | ∅

### X02668 | 지배자의신상 | 아이템 | 카드 1장
- 효과문: +4 / +1 / 0
- 능력_규칙설명: ▶ 듀얼 유닛과 아이템 카드는 핸드에서 소각장으로 버릴 경우 자신의 소환 소울에 구성된 유소울이 속성별로 각각 1씩 생성됩니다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +4 / +1 / 0 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+4;dp=+1;hp=0 | while_equipped | high | ∅
  - r2 | 듀얼 유닛과 아이템 카드는 핸드에서 소각장으로 버릴 경우 자신의 소환 소울에 구성된 유소울이 속성별로 각각 1씩 생성됩니다 | on_discard | 듀얼 유닛 또는 아이템 카드; 핸드에서 소각장으로 버릴 때 | ∅ | own_player | generate_soul | type=소환 소울 구성 유소울;count=속성별 1 | instant | medium | ∅

### X02669 | 용병왕의일기 | 아이템 | 카드 1장
- 효과문: -2 / 0 / +5
- 능력_규칙설명: ▶ 듀얼 유닛과 아이템 카드는 핸드에서 소각장으로 버릴 경우 자신의 소환 소울에 구성된 유소울이 속성별로 각각 1씩 생성됩니다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | -2 / 0 / +5 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=-2;dp=0;hp=+5 | while_equipped | high | ∅
  - r2 | 듀얼 유닛과 아이템 카드는 핸드에서 소각장으로 버릴 경우 자신의 소환 소울에 구성된 유소울이 속성별로 각각 1씩 생성됩니다 | on_discard | 듀얼 유닛 또는 아이템 카드; 핸드에서 소각장으로 버릴 때 | ∅ | own_player | generate_soul | type=소환 소울 구성 유소울;count=속성별 1 | instant | medium | ∅

### X02670 | 페아하르 | 아이템 | 카드 1장
- 효과문: +2 / +1 / +1 / 신검의보호
- 능력_규칙설명: ★ 신검의보호 : 자신 파괴시 자신을 아군 필드 맨뒤에 일반공격기술로 영구히 변경 후 행동불능으로 소환.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +2 / +1 / +1 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+2;dp=+1;hp=+1 | while_equipped | high | ∅
  - r2 | 아군 필드 맨뒤에 | on_destroy | ∅ | ∅ | ally_empty_slot | create_card | card=자신;destination=아군 필드 맨 뒤 | instant | medium | 파괴된 자신을 맨 뒤에 재소환
  - r3 | 일반공격기술로 영구히 변경 | on_destroy | ∅ | ∅ | self | replace_skill | skill=일반공격 | permanent | medium | 파괴 시 재소환 전에 기술 변경
  - r4 | 행동불능으로 소환 | on_destroy | ∅ | ∅ | self | apply_status | status=행동불능 | n_turns:1 | low | 행동불능 지속기간 원문 미기재; 사용자 확정 공통 규칙 적용: 지속시간 미기재 상태는 해당 턴(n_turns:1)

### X02671 | 용술사의보옥 | 아이템 | 카드 1장
- 효과문: +2 / +1 / 0 / 용의권능
- 능력_규칙설명: ★ 용의권능 : 적군 1 파괴시, 적 필드 행동가능 다음 유닛 1은 행동불능.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +2 / +1 / 0 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+2;dp=+1;hp=0 | while_equipped | high | ∅
  - r2 | 적군 1 파괴시, 적 필드 행동가능 다음 유닛 1은 행동불능 | on_kill | 적군 1 파괴시 | ∅ | next_enemy_field_unit | apply_status | status=행동불능 | n_turns:1 | low | 행동불능 지속기간 미기재; 사용자 확정 공통 규칙 적용: 지속시간 미기재 상태는 해당 턴(n_turns:1)

### X02672 | 영속의창 | 아이템 | 카드 1장
- 효과문: +2 / +2 / 0 / ※아이템빌드업(더블체인)
- 능력_규칙설명: ◈ 아이템빌드업 : 아이템 장착시, 장착 아이템과 동일한 아이템을 아군 필드 아이템 미장착 유닛1에게도 장착시킨다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +2 / +2 / 0 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+2;dp=+2;hp=0 | while_equipped | high | ∅
  - r2 | 아이템 장착시, 장착 아이템과 동일한 아이템을 아군 필드 아이템 미장착 유닛1에게도 장착시킨다 | on_equip | 아이템 장착시 | ∅ | ally_field_unit_1 | equip_card | card=장착 아이템과 동일한 아이템 | instant | medium | 아이템 미장착 유닛 1

### X02673 | 피닉스아머 | 아이템 | 카드 1장
- 효과문: +4 / 0 / +2 / ※아이템빌드업(더블체인)
- 능력_규칙설명: ◈ 아이템빌드업 : 아이템 장착시, 장착 아이템과 동일한 아이템을 아군 필드 아이템 미장착 유닛1에게도 장착시킨다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +4 / 0 / +2 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+4;dp=0;hp=+2 | while_equipped | high | ∅
  - r2 | 아이템 장착시, 장착 아이템과 동일한 아이템을 아군 필드 아이템 미장착 유닛1에게도 장착시킨다 | on_equip | 아이템 장착시 | ∅ | ally_field_unit_1 | equip_card | card=장착 아이템과 동일한 아이템 | instant | medium | 아이템 미장착 유닛 1

### X02674 | 어비스쇼커 | 아이템 | 카드 1장
- 효과문: +3 / +1 / +1 / ※아이템빌드업(더블체인)
- 능력_규칙설명: ◈ 아이템빌드업 : 아이템 장착시, 장착 아이템과 동일한 아이템을 아군 필드 아이템 미장착 유닛1에게도 장착시킨다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +3 / +1 / +1 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+3;dp=+1;hp=+1 | while_equipped | high | ∅
  - r2 | 아이템 장착시, 장착 아이템과 동일한 아이템을 아군 필드 아이템 미장착 유닛1에게도 장착시킨다 | on_equip | 아이템 장착시 | ∅ | ally_field_unit_1 | equip_card | card=장착 아이템과 동일한 아이템 | instant | medium | 아이템 미장착 유닛 1

### X02675 | 신록의활 | 아이템 | 카드 1장
- 효과문: +1 / +1 / +2 / ※아이템빌드업(더블체인)
- 능력_규칙설명: ◈ 아이템빌드업 : 아이템 장착시, 장착 아이템과 동일한 아이템을 아군 필드 아이템 미장착 유닛1에게도 장착시킨다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +1 / +1 / +2 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+1;dp=+1;hp=+2 | while_equipped | high | ∅
  - r2 | 아이템 장착시, 장착 아이템과 동일한 아이템을 아군 필드 아이템 미장착 유닛1에게도 장착시킨다 | on_equip | 아이템 장착시 | ∅ | ally_field_unit_1 | equip_card | card=장착 아이템과 동일한 아이템 | instant | medium | 아이템 미장착 유닛 1

### X02676 | 멀티플슈터 | 아이템 | 카드 1장
- 효과문: 0 / +2 / +1 / ※아이템빌드업(더블체인)
- 능력_규칙설명: ◈ 아이템빌드업 : 아이템 장착시, 장착 아이템과 동일한 아이템을 아군 필드 아이템 미장착 유닛1에게도 장착시킨다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 0 / +2 / +1 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=0;dp=+2;hp=+1 | while_equipped | high | ∅
  - r2 | 아이템 장착시, 장착 아이템과 동일한 아이템을 아군 필드 아이템 미장착 유닛1에게도 장착시킨다 | on_equip | 아이템 장착시 | ∅ | ally_field_unit_1 | equip_card | card=장착 아이템과 동일한 아이템 | instant | medium | 아이템 미장착 유닛 1

### X02677 | 선택의검 | 아이템 | 카드 1장
- 효과문: +2 / 0 / +3 / ※아이템빌드업(더블체인)
- 능력_규칙설명: ◈ 아이템빌드업 : 아이템 장착시, 장착 아이템과 동일한 아이템을 아군 필드 아이템 미장착 유닛1에게도 장착시킨다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +2 / 0 / +3 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+2;dp=0;hp=+3 | while_equipped | high | ∅
  - r2 | 아이템 장착시, 장착 아이템과 동일한 아이템을 아군 필드 아이템 미장착 유닛1에게도 장착시킨다 | on_equip | 아이템 장착시 | ∅ | ally_field_unit_1 | equip_card | card=장착 아이템과 동일한 아이템 | instant | medium | 아이템 미장착 유닛 1

### X02678 | 오로라소드 | 아이템 | 카드 1장
- 효과문: 0 / 0 / +4 / ※아이템빌드업(더블체인)
- 능력_규칙설명: ◈ 아이템빌드업 : 아이템 장착시, 장착 아이템과 동일한 아이템을 아군 필드 아이템 미장착 유닛1에게도 장착시킨다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 0 / 0 / +4 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=0;dp=0;hp=+4 | while_equipped | high | ∅
  - r2 | 아이템 장착시, 장착 아이템과 동일한 아이템을 아군 필드 아이템 미장착 유닛1에게도 장착시킨다 | on_equip | 아이템 장착시 | ∅ | ally_field_unit_1 | equip_card | card=장착 아이템과 동일한 아이템 | instant | medium | 아이템 미장착 유닛 1

### X02687 | 계약의검 | 아이템 | 카드 1장
- 효과문: ▲6 / 0 / 0
- 능력_규칙설명: ▶ 해당 아이템은 1차 강화능력을 보유하고 있습니다. / ★ 1차 강화능력 : 핸드에서 소각장으로 버릴 경우 사용가능한 무소울 1을 생성합니다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | ▲6 / 0 / 0 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=▲6;dp=0;hp=0 | while_equipped | medium | ∅
  - r2 | 핸드에서 소각장으로 버릴 경우 사용가능한 무소울 1을 생성합니다 | on_discard | 핸드에서 소각장으로 버릴 때 | ∅ | own_player | generate_soul | type=무소울;count=1 | instant | high | 1차 강화능력

### X02693 | 어비스초커 | 아이템 | 카드 1장
- 효과문: +2 / +1 / +1 HC-1 / ※아이템빌드업(이드카피)
- 능력_규칙설명: 마일리지상점이동 / ※ 아이템빌드업(이드카피) / 아이템 장착시, 장착한 유닛이 2레벨 이하 유닛이면, 장착유닛과 동일한 유닛1을 필드 다음 위치에 복사소환.(복사된 유닛은 아이템을 장착하고 있지 않습니다.)
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +2 / +1 / +1 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+2;dp=+1;hp=+1 | while_equipped | high | ∅
  - r2 | HC-1 | passive | ∅ | ∅ | equipped_unit | modify_coin | hp_coin=-1 | while_equipped | medium | C/AC/HC 약어 의미 미확정; C/AC/DC/HC=코인 계열(사용자 확인 12-10)
  - r3 | 아이템 장착시, 장착한 유닛이 2레벨 이하 유닛이면, 장착유닛과 동일한 유닛1을 필드 다음 위치에 복사소환 | on_equip | 장착한 유닛 레벨 2 이하 | ∅ | next_ally_field_unit | create_card | card=장착 유닛 복사본;count=1;destination=필드 다음 위치;item=미장착 | instant | medium | 복사된 유닛은 아이템 미장착; 다음 위치

### X02694 | 본질의불꽃 | 아이템 | 카드 1장
- 효과문: +2 / 0 / +1 AC+1 / ※아이템빌드업(이드카피)
- 능력_규칙설명: 마일리지상점이동 / ※ 아이템빌드업(이드카피) / 아이템 장착시, 장착한 유닛이 2레벨 이하 유닛이면, 장착유닛과 동일한 유닛1을 필드 다음 위치에 복사소환.(복사된 유닛은 아이템을 장착하고 있지 않습니다.)
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +2 / 0 / +1 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+2;dp=0;hp=+1 | while_equipped | high | ∅
  - r2 | AC+1 | passive | ∅ | ∅ | equipped_unit | modify_coin | ap_coin=+1 | while_equipped | medium | C/AC/HC 약어 의미 미확정; C/AC/DC/HC=코인 계열(사용자 확인 12-10)
  - r3 | 아이템 장착시, 장착한 유닛이 2레벨 이하 유닛이면, 장착유닛과 동일한 유닛1을 필드 다음 위치에 복사소환 | on_equip | 장착한 유닛 레벨 2 이하 | ∅ | next_ally_field_unit | create_card | card=장착 유닛 복사본;count=1;destination=필드 다음 위치;item=미장착 | instant | medium | 복사된 유닛은 아이템 미장착; 다음 위치

### X02695 | 얼어붙은거울 | 아이템 | 카드 1장
- 효과문: 0 / 0 / +3 / ※아이템빌드업(이드카피)
- 능력_규칙설명: 마일리지상점이동 / ※ 아이템빌드업(이드카피) / 아이템 장착시, 장착한 유닛이 2레벨 이하 유닛이면, 장착유닛과 동일한 유닛1을 필드 다음 위치에 복사소환.(복사된 유닛은 아이템을 장착하고 있지 않습니다.)
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 0 / 0 / +3 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=0;dp=0;hp=+3 | while_equipped | high | ∅
  - r2 | 아이템 장착시, 장착한 유닛이 2레벨 이하 유닛이면, 장착유닛과 동일한 유닛1을 필드 다음 위치에 복사소환 | on_equip | 장착한 유닛 레벨 2 이하 | ∅ | next_ally_field_unit | create_card | card=장착 유닛 복사본;count=1;destination=필드 다음 위치;item=미장착 | instant | medium | 복사된 유닛은 아이템 미장착; 다음 위치

### X02696 | 스틱키휩 | 아이템 | 카드 1장
- 효과문: +1 / +1 / +1 / ※ 아이템빌드업(이드카피)
- 능력_규칙설명: 마일리지상점이동 / ※ 아이템빌드업(이드카피) / 아이템 장착시, 장착한 유닛이 2레벨 이하 유닛이면, 장착유닛과 동일한 유닛1을 필드 다음 위치에 복사소환.(복사된 유닛은 아이템을 장착하고 있지 않습니다.)
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +1 / +1 / +1 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+1;dp=+1;hp=+1 | while_equipped | high | ∅
  - r2 | 아이템 장착시, 장착한 유닛이 2레벨 이하 유닛이면, 장착유닛과 동일한 유닛1을 필드 다음 위치에 복사소환 | on_equip | 장착한 유닛 레벨 2 이하 | ∅ | next_ally_field_unit | create_card | card=장착 유닛 복사본;count=1;destination=필드 다음 위치;item=미장착 | instant | medium | 복사된 유닛은 아이템 미장착; 다음 위치

### X02697 | 유전자조작기 | 아이템 | 카드 1장
- 효과문: +3 / +1 / 0 / ※ 아이템빌드업(이드카피)
- 능력_규칙설명: 마일리지상점이동 / ※ 아이템빌드업(이드카피) / 아이템 장착시, 장착한 유닛이 2레벨 이하 유닛이면, 장착유닛과 동일한 유닛1을 필드 다음 위치에 복사소환.(복사된 유닛은 아이템을 장착하고 있지 않습니다.)
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +3 / +1 / 0 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+3;dp=+1;hp=0 | while_equipped | high | ∅
  - r2 | 아이템 장착시, 장착한 유닛이 2레벨 이하 유닛이면, 장착유닛과 동일한 유닛1을 필드 다음 위치에 복사소환 | on_equip | 장착한 유닛 레벨 2 이하 | ∅ | next_ally_field_unit | create_card | card=장착 유닛 복사본;count=1;destination=필드 다음 위치;item=미장착 | instant | medium | 복사된 유닛은 아이템 미장착; 다음 위치

### X02698 | 속박의곤봉 | 아이템 | 카드 1장
- 효과문: +1 / 0 / +1 C+1 / ※ 아이템빌드업(이드카피)
- 능력_규칙설명: 마일리지상점이동 / ※ 아이템빌드업(이드카피) / 아이템 장착시, 장착한 유닛이 2레벨 이하 유닛이면, 장착유닛과 동일한 유닛1을 필드 다음 위치에 복사소환.(복사된 유닛은 아이템을 장착하고 있지 않습니다.)
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +1 / 0 / +1 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+1;dp=0;hp=+1 | while_equipped | high | ∅
  - r2 | C+1 | passive | ∅ | ∅ | equipped_unit | modify_coin | coin=+1 | while_equipped | medium | C/AC/HC 약어 의미 미확정; C/AC/DC/HC=코인 계열(사용자 확인 12-10)
  - r3 | 아이템 장착시, 장착한 유닛이 2레벨 이하 유닛이면, 장착유닛과 동일한 유닛1을 필드 다음 위치에 복사소환 | on_equip | 장착한 유닛 레벨 2 이하 | ∅ | next_ally_field_unit | create_card | card=장착 유닛 복사본;count=1;destination=필드 다음 위치;item=미장착 | instant | medium | 복사된 유닛은 아이템 미장착; 다음 위치

### X02699 | 전승의관 | 아이템 | 카드 1장
- 효과문: +2 / 0 / +2 / ※ 아이템빌드업(이드카피)
- 능력_규칙설명: 마일리지상점이동 / ※ 아이템빌드업(이드카피) / 아이템 장착시, 장착한 유닛이 2레벨 이하 유닛이면, 장착유닛과 동일한 유닛1을 필드 다음 위치에 복사소환.(복사된 유닛은 아이템을 장착하고 있지 않습니다.)
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +2 / 0 / +2 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+2;dp=0;hp=+2 | while_equipped | high | ∅
  - r2 | 아이템 장착시, 장착한 유닛이 2레벨 이하 유닛이면, 장착유닛과 동일한 유닛1을 필드 다음 위치에 복사소환 | on_equip | 장착한 유닛 레벨 2 이하 | ∅ | next_ally_field_unit | create_card | card=장착 유닛 복사본;count=1;destination=필드 다음 위치;item=미장착 | instant | medium | 복사된 유닛은 아이템 미장착; 다음 위치

### X02700 | 제압의권위 | 아이템 | 카드 1장
- 효과문: +1 / +1 / +1 / 기선제압
- 능력_규칙설명: ★ 기선제압 : 적군이 아군보다 이하 레벨일 경우 데미지를 1 덜 받는다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +1 / +1 / +1 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+1;dp=+1;hp=+1 | while_equipped | high | ∅
  - r2 | 적군이 아군보다 이하 레벨일 경우 데미지를 1 덜 받는다 | on_damaged | 적군 레벨 ≤ 아군 레벨 | ∅ | self | reduce_damage_taken | damage=1 | this_attack | medium | ∅

### X02701 | 제압의권능 | 아이템 | 카드 1장
- 효과문: +2 / +1 / +1 AC+1 / 기술봉쇄
- 능력_규칙설명: ★ 기술봉쇄 : AP 1 이상으로 공격시 상대의 특수기술이 일반기술로 바뀐다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +2 / +1 / +1 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+2;dp=+1;hp=+1 | while_equipped | high | ∅
  - r2 | AC+1 | passive | ∅ | ∅ | equipped_unit | modify_coin | ap_coin=+1 | while_equipped | medium | AC 약어 의미 미확정; C/AC/DC/HC=코인 계열(사용자 확인 12-10)
  - r3 | AP 1 이상으로 공격시 상대의 특수기술이 일반기술로 바뀐다 | on_attack | AP ≥ 1 | ∅ | opponent | replace_skill | skill=일반기술 | n_turns:1 | high | ∅

### X02704 | 플레임케이프 | 아이템 | 카드 1장
- 효과문: +3 / 0 / +1 +5% / 화염공격기술부여
- 능력_규칙설명: 화염공격 / AP 1 이상 공격시, 자신의 AP가 상대 DP보다 높으면 공격 후 상대의 DP/HP를 1 감소시킨다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +3 / 0 / +1 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+3;dp=0;hp=+1 | while_equipped | high | ∅
  - r2 | +5% | passive | ∅ | ∅ | equipped_unit | modify_coin | coin_rate=+5% | while_equipped | medium | 퍼센트 수치를 코인율로 해석
  - r3 | 자신의 AP가 상대 DP보다 높으면 공격 후 상대의 DP/HP를 1 감소시킨다 | on_attack | AP ≥ 1; 자신의 AP > 상대 DP | ∅ | opponent | modify_stats | dp=-1;hp=-1 | n_turns:1 | high | ∅

### X02706 | 요정상 | 아이템 | 카드 1장
- 효과문: +2 / +1 / 0 AC+1 / 치명공격기술부여
- 능력_규칙설명: 치명공격 / AP 1 이상 공격시, 상대의 HP를 1로 변경시킨다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +2 / +1 / 0 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+2;dp=+1;hp=0 | while_equipped | high | ∅
  - r2 | AC+1 | passive | ∅ | ∅ | equipped_unit | modify_coin | ap_coin=+1 | while_equipped | medium | AC 약어 의미 미확정; C/AC/DC/HC=코인 계열(사용자 확인 12-10)
  - r3 | 상대의 HP를 1로 변경시킨다 | on_attack | AP ≥ 1 | ∅ | opponent | set_stats | hp=1 | n_turns:1 | high | ∅

### X02707 | 정크슈터 | 아이템 | 카드 1장
- 효과문: 0 / +1 / +2 AC+1 / 투척공격기술부여
- 능력_규칙설명: 투척공격 / 적 1 파괴시, 적 필드 행동가능 다음 유닛 1의 AP/DP/HP를 1씩 감소시킨다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 0 / +1 / +2 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=0;dp=+1;hp=+2 | while_equipped | high | ∅
  - r2 | AC+1 | passive | ∅ | ∅ | equipped_unit | modify_coin | ap_coin=+1 | while_equipped | medium | AC 약어 의미 미확정; C/AC/DC/HC=코인 계열(사용자 확인 12-10)
  - r3 | 적 1 파괴시, 적 필드 행동가능 다음 유닛 1의 AP/DP/HP를 1씩 감소시킨다 | on_kill | 적 1 파괴시 | ∅ | next_enemy_field_unit | modify_stats | ap=-1;dp=-1;hp=-1 | n_turns:1 | medium | ∅

### X02708 | 유적의방패 | 아이템 | 카드 1장
- 효과문: +2 / 0 / +1 +10% / 관통공격기술부여
- 능력_규칙설명: 관통공격 / AP 1 이상 공격시, 상대에게 방체 단계별 데미지를 준다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +2 / 0 / +1 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+2;dp=0;hp=+1 | while_equipped | high | ∅
  - r2 | +10% | passive | ∅ | ∅ | equipped_unit | modify_coin | coin_rate=+10% | while_equipped | medium | 퍼센트 수치를 코인율로 해석
  - r3 | AP 1 이상 공격시, 상대에게 방체 단계별 데미지를 준다 | on_attack | AP ≥ 1 | ∅ | opponent | deal_damage | 방체 단계별 데미지 | this_attack | low | 방체 단계별 산식 미기재

### X02713 | 부귀꽃 | 아이템 | 카드 1장
- 효과문: +2 / =1 / +1 / 조롱공격
- 능력_규칙설명: ★ 조롱공격 : AP 1 이상으로 공격시 상대의 HP=1, 감소한 HP가 AP에 더해진다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +2 / =1 / +1 | passive | ∅ | ∅ | equipped_unit | set_stats | dp=1 | while_equipped | high | fixed stat value
  - r2 | +2 / =1 / +1 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+2;hp=+1 | while_equipped | high | fixed stat value
  - r3 | AP 1 이상으로 공격시 상대의 HP=1 | on_attack | AP ≥ 1 | ∅ | opponent | set_stats | hp=1 | n_turns:1 | high | ∅
  - r4 | 감소한 HP가 AP에 더해진다 | on_attack | AP ≥ 1 | ∅ | opponent | add_bonus_damage | 감소한 HP | this_attack | medium | 감소한 HP를 추가 데미지로 사용

### X02718 | 수상한향신료 | 아이템 | 카드 1장
- 효과문: +1 / 0 / +2 / 아이템빌드업(극과극의배합)
- 능력_규칙설명: ◈ 아이템빌드업(극과극의배합) : 장착시 적필드 최고레벨 유닛 1 공체 절반(올림) 나눔.▶ 해당 카드는 1차 강화능력을 가지고 있습니다.▶ 1차강화능력 : 핸드에서 소각장으로 버릴 경우 사용가능한 무소울 1을 생성. / ☆ 상성효과 : AP+1,HP+1. / ☆ 상성카드 : 수상한향신료->배합술사
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +1 / 0 / +2 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+1;dp=0;hp=+2 | while_equipped | high | ∅
  - r2 | 장착시 적필드 최고레벨 유닛 1 공체 절반(올림) 나눔 | on_equip | 적 필드 최고레벨 유닛 | ∅ | enemy_field_unit_1 | modify_stats | 공체 절반(올림) 나눔 | n_turns:1 | low | 공체를 절반(올림)으로 나누는 구체 산식·감소량/분배 방식은 원문만으로 확정 불가
  - r3 | 핸드에서 소각장으로 버릴 경우 사용가능한 무소울 1을 생성 | on_discard | 핸드에서 소각장으로 버릴 때 | ∅ | own_player | generate_soul | type=무소울;count=1 | instant | high | 1차 강화능력
  - r4 | AP+1,HP+1 | passive | 상성카드 배합술사 | ∅ | equipped_unit | modify_stats | ap=+1;hp=+1 | while_equipped | low | 상성 적용 시점 미기재

### X02719 | 용암냄비 | 아이템 | 카드 1장
- 효과문: +1 / 0 / +2 / 아이템빌드업(극한의불맛)
- 능력_규칙설명: ◈ 아이템빌드업(극한의불맛) : 장착시 적 필드 최고레벨 유닛1 AP만큼 DP를 감소.▶ 해당 카드는 1차 강화능력을 가지고 있습니다.▶ 1차강화능력 : 핸드에서 소각장으로 버릴 경우 사용가능한 무소울 1을 생성. / ☆ 상성효과 : AP+1,HP+1. / ☆ 상성카드 : 용암냄비->악마요리사
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +1 / 0 / +2 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+1;dp=0;hp=+2 | while_equipped | high | ∅
  - r2 | 장착시 적 필드 최고레벨 유닛1 AP만큼 DP를 감소 | on_equip | 적 필드 최고레벨 유닛 | ∅ | enemy_field_unit_1 | modify_stats | dp=-(장착 유닛 AP) | n_turns:1 | medium | ∅
  - r3 | 핸드에서 소각장으로 버릴 경우 사용가능한 무소울 1을 생성 | on_discard | 핸드에서 소각장으로 버릴 때 | ∅ | own_player | generate_soul | type=무소울;count=1 | instant | high | 1차 강화능력
  - r4 | AP+1,HP+1 | passive | 상성카드 악마요리사 | ∅ | equipped_unit | modify_stats | ap=+1;hp=+1 | while_equipped | low | 상성 적용 시점 미기재

### X02720 | 얼음회칼 | 아이템 | 카드 1장
- 효과문: +1 / 0 / +2 / 아이템빌드업(비전의찬맛)
- 능력_규칙설명: ◈ 아이템빌드업(비전의찬맛) : 장착시 적 필드 최고레벨 유닛1 유소울을 전부 유지비로 변경.▶ 해당 카드는 1차 강화능력을 가지고 있습니다.▶ 1차강화능력 : 핸드에서 소각장으로 버릴 경우 사용가능한 무소울 1을 생성. / ☆ 상성효과 : AP+1,HP+1. / ☆ 상성카드 : 얼음회칼->거북요리사
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +1 / 0 / +2 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+1;dp=0;hp=+2 | while_equipped | high | ∅
  - r2 | 장착시 적 필드 최고레벨 유닛1 유소울을 전부 유지비로 변경 | on_equip | 적 필드 최고레벨 유닛 | ∅ | enemy_field_unit_1 | modify_upkeep | 유소울 전부를 유지비로 변경 | n_turns:1 | medium | 변환 후 유지비 산식 미기재
  - r3 | 핸드에서 소각장으로 버릴 경우 사용가능한 무소울 1을 생성 | on_discard | 핸드에서 소각장으로 버릴 때 | ∅ | own_player | generate_soul | type=무소울;count=1 | instant | high | 1차 강화능력
  - r4 | AP+1,HP+1 | passive | 상성카드 거북요리사 | ∅ | equipped_unit | modify_stats | ap=+1;hp=+1 | while_equipped | low | 상성 적용 시점 미기재

### X02721 | 신록의소쿠리 | 아이템 | 카드 1장
- 효과문: +1 / 0 / +2 / 아이템빌드업(신선한열매)
- 능력_규칙설명: ◈ 아이템빌드업(신선한열매) : 장착시 아군 필드 1,2레벨 유닛 전체 AP/HP 2증가▶ 해당 카드는 1차 강화능력을 가지고 있습니다.▶ 1차강화능력 : 핸드에서 소각장으로 버릴 경우 사용가능한 무소울 1을 생성. / ☆ 상성효과 : AP+1,HP+1. / ☆ 상성카드 : 신록의소쿠리->신록의무녀
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +1 / 0 / +2 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+1;dp=0;hp=+2 | while_equipped | high | ∅
  - r2 | 장착시 아군 필드 1,2레벨 유닛 전체 AP/HP 2증가 | on_equip | 아군 필드 1·2레벨 유닛 | ∅ | all_allies | modify_stats | ap=+2;hp=+2 | n_turns:1 | high | ∅
  - r3 | 핸드에서 소각장으로 버릴 경우 사용가능한 무소울 1을 생성 | on_discard | 핸드에서 소각장으로 버릴 때 | ∅ | own_player | generate_soul | type=무소울;count=1 | instant | high | 1차 강화능력
  - r4 | AP+1,HP+1 | passive | 상성카드 신록의무녀 | ∅ | equipped_unit | modify_stats | ap=+1;hp=+1 | while_equipped | low | 상성 적용 시점 미기재

### X02722 | 파동조리기 | 아이템 | 카드 1장
- 효과문: +1 / 0 / +2 / 아이템빌드업(쉽고빠른조리)
- 능력_규칙설명: ◈ 아이템빌드업(쉽고빠른조리) : 장착시 아군 핸드 필드 유닛 1 각각 AP 3증가▶ 해당 카드는 1차 강화능력을 가지고 있습니다.▶ 1차강화능력 : 핸드에서 소각장으로 버릴 경우 사용가능한 무소울 1을 생성. / ☆ 상성효과 : AP+1,HP+1. / ☆ 상성카드 : 파동조리기->파동학자
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +1 / 0 / +2 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+1;dp=0;hp=+2 | while_equipped | high | ∅
  - r2 | 아군 핸드 | on_equip | 아군 핸드 유닛 1 | ∅ | ally_hand_unit_one | modify_stats | ap=+3 | hand_then_1turn | medium | 핸드 유닛 AP+3; 기간정리1210:핸드유닛스탯(필드 올리기 전까지 유지, 올린 뒤 1턴 후 원복)
  - r3 | 필드 유닛 1 | on_equip | 아군 필드 유닛 1 | ∅ | ally_field_unit_1 | modify_stats | ap=+3 | n_turns:1 | medium | 필드 유닛 AP+3
  - r4 | 핸드에서 소각장으로 버릴 경우 사용가능한 무소울 1을 생성 | on_discard | 핸드에서 소각장으로 버릴 때 | ∅ | own_player | generate_soul | type=무소울;count=1 | instant | high | 1차 강화능력
  - r5 | AP+1,HP+1 | passive | 상성카드 파동학자 | ∅ | equipped_unit | modify_stats | ap=+1;hp=+1 | while_equipped | low | 상성 적용 시점 미기재

### X02723 | 오크통 | 아이템 | 카드 1장
- 효과문: +1 / 0 / +2 / 아이템빌드업(만취한주당)
- 능력_규칙설명: ◈ 아이템빌드업(만취한주당) : 장착시 장착 유닛 방어력 2증가.▶ 해당 카드는 1차 강화능력을 가지고 있습니다.▶ 1차강화능력 : 핸드에서 소각장으로 버릴 경우 사용가능한 무소울 1을 생성. / ☆ 상성효과 : AP+1,HP+1. / ☆ 상성카드 : 오크통->주류창고지기
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +1 / 0 / +2 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+1;dp=0;hp=+2 | while_equipped | high | ∅
  - r2 | 장착시 장착 유닛 방어력 2증가 | on_equip | ∅ | ∅ | equipped_unit | modify_stats | dp=+2 | n_turns:1 | high | ∅
  - r3 | 핸드에서 소각장으로 버릴 경우 사용가능한 무소울 1을 생성 | on_discard | 핸드에서 소각장으로 버릴 때 | ∅ | own_player | generate_soul | type=무소울;count=1 | instant | high | 1차 강화능력
  - r4 | AP+1,HP+1 | passive | 상성카드 주류창고지기 | ∅ | equipped_unit | modify_stats | ap=+1;hp=+1 | while_equipped | low | 상성 적용 시점 미기재

### X02724 | 은혜의기운 | 아이템 | 카드 1장
- 효과문: +1 / 0 / +2 / 아이템빌드업(신성력건조)
- 능력_규칙설명: ◈ 아이템빌드업(신성력건조) : 장착시 적 필드 최고 레벨 유닛 1 자신 레벨만큼 AP감소.▶ 해당 카드는 1차 강화능력을 가지고 있습니다.▶ 1차강화능력 : 핸드에서 소각장으로 버릴 경우 사용가능한 무소울 1을 생성. / ☆ 상성효과 : AP+1,HP+1. / ☆ 상성카드 : 은혜의기운->은혜의신관
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +1 / 0 / +2 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+1;dp=0;hp=+2 | while_equipped | high | ∅
  - r2 | 장착시 적 필드 최고 레벨 유닛 1 자신 레벨만큼 AP감소 | on_equip | 적 필드 최고레벨 유닛 | ∅ | enemy_field_unit_1 | modify_stats | ap=-(장착 유닛 레벨) | n_turns:1 | medium | ∅
  - r3 | 핸드에서 소각장으로 버릴 경우 사용가능한 무소울 1을 생성 | on_discard | 핸드에서 소각장으로 버릴 때 | ∅ | own_player | generate_soul | type=무소울;count=1 | instant | high | 1차 강화능력
  - r4 | AP+1,HP+1 | passive | 상성카드 은혜의신관 | ∅ | equipped_unit | modify_stats | ap=+1;hp=+1 | while_equipped | low | 상성 적용 시점 미기재

### X02734 | 흑기사의검 | 아이템 | 카드 1장
- 효과문: +2 / 0 / +2 / 아이템빌드업(흑기사의검) / 장착시 장착 유닛의 AP를 두배로 / 증가, 장착유닛이 다크트루퍼이면 / AP와 HP, 레벨을 두배로 증가. / (두배로 적용되는 수치는 장착전 / 유닛의 수치입니다. 아이템의 공 / 체는 두배로 증가하지 않습니다.)
- 능력_규칙설명: ▶ 수집랭킹 5레벨 이상 구매 가능 ◆ 수집랭킹 도움말 / ※ 해당 아이템 빌드업 효과는 한턴만 적용됩니다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +2 / 0 / +2 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+2;dp=0;hp=+2 | while_equipped | high | ∅
  - r2 | 장착시 장착 유닛의 AP를 두배로증가 | on_equip | ∅ | ∅ | equipped_unit | modify_stats | ap=AP_before_equip*2 | n_turns:1 | medium | 아이템 빌드업 효과 한 턴; 장착 전 AP 기준
  - r3 | AP와 HP, 레벨을 두배로 | on_equip | 장착 유닛이 다크트루퍼 | ∅ | equipped_unit | modify_stats | ap=AP_before_equip*2;hp=HP_before_equip*2 | n_turns:1 | medium | 장착 전 AP/HP 기준
  - r4 | 레벨을 두배로 증가 | on_equip | 장착 유닛이 다크트루퍼 | ∅ | equipped_unit | modify_level | level=level_before_equip*2 | n_turns:1 | medium | 장착 전 레벨 기준

### X02735 | 흑기사의전마 | 아이템 | 카드 1장
- 효과문: +1 / 0 / +1 / 아이템빌드업(흑기사의전마) / 장착시 장착 유닛의 유소울을 1까 / 지 제거하고 제거수만큼 어둠기사 / 를 아군 필드 빈공간에 소환한다. / 장착 유닛이 다크트루퍼면 아군필 / 드 빈공간 전체에 어둠기사 소환.
- 능력_규칙설명: ▶ 수집랭킹 6레벨 이상 구매 가능 ◆ 수집랭킹 도움말 / 어둠기사 : ●●, 용맹공격/헌신방어, 3+C1 / 0 / 4
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +1 / 0 / +1 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+1;dp=0;hp=+1 | while_equipped | high | ∅
  - r2 | 유소울을 1까 | on_equip | ∅ | ∅ | equipped_unit | remove_soul | 남은 유소울이 1개가 될 때까지 제거 | instant | medium | 제거한 유소울 수만큼 어둠기사 소환
  - r3 | 제거수만큼 어둠기사 | on_equip | 장착 유닛의 유소울 제거 | ∅ | ally_empty_slot | create_card | card=어둠기사;count=제거한 유소울 수;destination=아군 필드 빈공간 | instant | medium | 소환 카드 비용 ●● 의미 미확정
  - r4 | 장착 유닛이 다크트루퍼면 아군필드 빈공간 전체에 어둠기사 소환 | on_equip | 장착 유닛이 다크트루퍼 | ∅ | ally_empty_slot | create_card | card=어둠기사;count=모든 빈공간 | instant | medium | ∅

### X02736 | 갬블리스트 | 아이템 | 카드 1장
- 효과문: +2 / 0 / +1 / ※아군 필드 갬블러 소속 유닛에 / 게 장착시, ▼,★기호를 영구히 / 제거후 클랜 상태 3턴간부여.
- 능력_규칙설명: ◈ 아이템빌드업 : 장착시 하향, 고정 기호를 영구 제거 후 클랜상태 3턴 부여. / ★ 클랜상태 : 아군 필드, 핸드 유닛 중 자신과 같은 소속의 유닛 수에 따라 공방체 증가 (자신도 숫자에 포함).유닛1 : AP+1.유닛2 : AP+1, HP+1.유닛3 : AP+1, DP+1, HP+1.유닛4 : AP+2, DP+1, HP+1.유닛5 : AP+2, DP+1, HP+2.유닛6 : AP+2, DP+2, HP+2.유닛7 : AP+3, DP+2, HP+2.유닛8 : AP+3, DP+2, HP+3.유닛9 : AP+3, DP+3, HP+3.유닛10 : AP+4, DP+3, HP+3.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +2 / 0 / +1 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+2;dp=0;hp=+1 | while_equipped | high | ∅
  - r2 | ▼,★기호를 영구히제거후 | on_equip | 아군 필드 갬블러 소속 유닛 장착시 | ∅ | equipped_unit | remove_symbol | symbols=▼,★ | permanent | medium | 기호 제거 후 상태 부여
  - r3 | 클랜 상태 3턴간부여 | on_equip | 아군 필드 갬블러 소속 유닛 장착시 | ∅ | equipped_unit | apply_status | status=클랜 | n_turns:3 | high | ∅
  - r4 | 아군 필드, 핸드 유닛 중 자신과 같은 소속의 유닛 수에 따라 공방체 증가 | on_status_start | 클랜 상태 유지 중 | ∅ | self | modify_stats | count=1:ap+1;count=2:ap+1,hp+1;count=3:ap+1,dp+1,hp+1;count=4:ap+2,dp+1,hp+1;count=5:ap+2,dp+1,hp+2;count=6:ap+2,dp+2,hp+2;count=7:ap+3,dp+2,hp+2;count=8:ap+3,dp+2,hp+3;count=9:ap+3,dp+3,hp+3;count=10:ap+4,dp+3,hp+3 | n_turns:3 | medium | 자신 포함; 재계산 시점 미기재

### X02737 | 불정령조각상 | 아이템 | 카드 1장
- 효과문: 0 / +1 / +1 +5% / ※아군필드 엘레멘탈 종속 유닛에 / 게 장착시, ▼,★기호를 영구히 / 제거후 스피시즈 상태 3턴간부여.
- 능력_규칙설명: ◈ 아이템빌드업 : 장착시 하향, 고정 기호를 영구 제거 후 스피시즈상태 3턴 부여. / ★ 스피시즈상태 : 아군 필드, 핸드 유닛 중 자신과 같은 종족의 유닛 수에 따라 공방체 증가 (자신도 숫자에 포함).유닛1 : AP+1.유닛2 : AP+1, HP+1.유닛3 : AP+1, DP+1, HP+1.유닛4 : AP+2, DP+1, HP+1.유닛5 : AP+2, DP+1, HP+2.유닛6 : AP+2, DP+2, HP+2.유닛7 : AP+3, DP+2, HP+2.유닛8 : AP+3, DP+2, HP+3.유닛9 : AP+3, DP+3, HP+3.유닛10 : AP+4, DP+3, HP+3.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 0 / +1 / +1 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=0;dp=+1;hp=+1 | while_equipped | high | ∅
  - r2 | +5% | passive | ∅ | ∅ | equipped_unit | modify_coin | coin_rate=+5% | while_equipped | medium | ∅
  - r3 | ▼,★기호를 영구히제거후 | on_equip | 아군 필드 엘레멘탈 종속 유닛 장착시 | ∅ | equipped_unit | remove_symbol | symbols=▼,★ | permanent | medium | 기호 제거 후 상태 부여
  - r4 | 스피시즈 상태 3턴간부여 | on_equip | 아군 필드 엘레멘탈 종속 유닛 장착시 | ∅ | equipped_unit | apply_status | status=스피시즈 | n_turns:3 | high | ∅
  - r5 | 아군 필드, 핸드 유닛 중 자신과 같은 종족의 유닛 수에 따라 공방체 증가 | on_status_start | 스피시즈 상태 유지 중 | ∅ | self | modify_stats | count=1:ap+1;count=2:ap+1,hp+1;count=3:ap+1,dp+1,hp+1;count=4:ap+2,dp+1,hp+1;count=5:ap+2,dp+1,hp+2;count=6:ap+2,dp+2,hp+2;count=7:ap+3,dp+2,hp+2;count=8:ap+3,dp+2,hp+3;count=9:ap+3,dp+3,hp+3;count=10:ap+4,dp+3,hp+3 | n_turns:3 | medium | 자신 포함; 재계산 시점 미기재

### X02738 | 뮬도다모노클 | 아이템 | 카드 1장
- 효과문: +1 / +1 / 0 +10% / ※아군 필드 물도다 소속 유닛에 / 게 장착시, ▼,★기호를 영구히 / 제거후 클랜 상태 3턴간부여.
- 능력_규칙설명: ◈ 아이템빌드업 : 장착시 하향, 고정 기호를 영구 제거 후 클랜상태 3턴 부여. / ★ 클랜상태 : 아군 필드, 핸드 유닛 중 자신과 같은 소속의 유닛 수에 따라 공방체 증가 (자신도 숫자에 포함).유닛1 : AP+1.유닛2 : AP+1, HP+1.유닛3 : AP+1, DP+1, HP+1.유닛4 : AP+2, DP+1, HP+1.유닛5 : AP+2, DP+1, HP+2.유닛6 : AP+2, DP+2, HP+2.유닛7 : AP+3, DP+2, HP+2.유닛8 : AP+3, DP+2, HP+3.유닛9 : AP+3, DP+3, HP+3.유닛10 : AP+4, DP+3, HP+3.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +1 / +1 / 0 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+1;dp=+1;hp=0 | while_equipped | high | ∅
  - r2 | +10% | passive | ∅ | ∅ | equipped_unit | modify_coin | coin_rate=+10% | while_equipped | medium | ∅
  - r3 | ▼,★기호를 영구히제거후 | on_equip | 아군 필드 물도다 소속 유닛 장착시 | ∅ | equipped_unit | remove_symbol | symbols=▼,★ | permanent | medium | 기호 제거 후 상태 부여
  - r4 | 클랜 상태 3턴간부여 | on_equip | 아군 필드 물도다 소속 유닛 장착시 | ∅ | equipped_unit | apply_status | status=클랜 | n_turns:3 | high | ∅
  - r5 | 아군 필드, 핸드 유닛 중 자신과 같은 소속의 유닛 수에 따라 공방체 증가 | on_status_start | 클랜 상태 유지 중 | ∅ | self | modify_stats | count=1:ap+1;count=2:ap+1,hp+1;count=3:ap+1,dp+1,hp+1;count=4:ap+2,dp+1,hp+1;count=5:ap+2,dp+1,hp+2;count=6:ap+2,dp+2,hp+2;count=7:ap+3,dp+2,hp+2;count=8:ap+3,dp+2,hp+3;count=9:ap+3,dp+3,hp+3;count=10:ap+4,dp+3,hp+3 | n_turns:3 | medium | 자신 포함; 재계산 시점 미기재

### X02739 | 개구리물갈퀴 | 아이템 | 카드 1장
- 효과문: +4 / 0 / 0 / ※아군필드 프로그 종족 유닛에 / 게 장착시, ▼,★기호를 영구히 / 제거후 스피시즈 상태 3턴간부여.
- 능력_규칙설명: ◈ 아이템빌드업 : 장착시 하향, 고정 기호를 영구 제거 후 스피시즈상태 3턴 부여. / ★ 스피시즈상태 : 아군 필드, 핸드 유닛 중 자신과 같은 종족의 유닛 수에 따라 공방체 증가 (자신도 숫자에 포함).유닛1 : AP+1.유닛2 : AP+1, HP+1.유닛3 : AP+1, DP+1, HP+1.유닛4 : AP+2, DP+1, HP+1.유닛5 : AP+2, DP+1, HP+2.유닛6 : AP+2, DP+2, HP+2.유닛7 : AP+3, DP+2, HP+2.유닛8 : AP+3, DP+2, HP+3.유닛9 : AP+3, DP+3, HP+3.유닛10 : AP+4, DP+3, HP+3.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +4 / 0 / 0 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+4;dp=0;hp=0 | while_equipped | high | ∅
  - r2 | ▼,★기호를 영구히제거후 | on_equip | 아군 필드 프로그 종족 유닛 장착시 | ∅ | equipped_unit | remove_symbol | symbols=▼,★ | permanent | medium | 기호 제거 후 상태 부여
  - r3 | 스피시즈 상태 3턴간부여 | on_equip | 아군 필드 프로그 종족 유닛 장착시 | ∅ | equipped_unit | apply_status | status=스피시즈 | n_turns:3 | high | ∅
  - r4 | 아군 필드, 핸드 유닛 중 자신과 같은 종족의 유닛 수에 따라 공방체 증가 | on_status_start | 스피시즈 상태 유지 중 | ∅ | self | modify_stats | count=1:ap+1;count=2:ap+1,hp+1;count=3:ap+1,dp+1,hp+1;count=4:ap+2,dp+1,hp+1;count=5:ap+2,dp+1,hp+2;count=6:ap+2,dp+2,hp+2;count=7:ap+3,dp+2,hp+2;count=8:ap+3,dp+2,hp+3;count=9:ap+3,dp+3,hp+3;count=10:ap+4,dp+3,hp+3 | n_turns:3 | medium | 자신 포함; 재계산 시점 미기재
