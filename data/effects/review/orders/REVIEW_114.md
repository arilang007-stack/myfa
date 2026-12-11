# REVIEW_114 — 효과 49개 재검수 (X07012 ~ X07110, 종류: 유닛)

이 작업은 **이미 만들어진 효과 표를 원문과 다시 대조해 틀린 곳을 찾는 일**이다. 새로 분류하는 일이 아니다. 이전 맥락은 없다고 생각하고 아래 순서를 **번호대로** 따른다.

## 순서
1. **`data/effects/review/REVIEW_RULES.md`를 끝까지 읽는다.** 판정 기준·오류 유형·출력 형식이 거기 있다. (읽지 않고 시작하면 결과를 쓸 수 없다.)
2. **`data/effects/orders/LITE_RULES.md`를 끝까지 읽는다.** 허용 값(trigger/target/operation/duration)과 확정 규칙이 거기 있다.
3. 이 파일 아래의 ID 블록을 **위에서부터 하나씩** 읽는다. 블록마다 REVIEW_RULES 3장의 순서(원문 조각 나누기 → 조각마다 대응 줄 찾기 → 줄 점검 → 판정)를 **실제로 수행**한다. 코드·키워드 검색으로 자동 판정하지 않는다.
4. ID마다 판정 한 줄을 `data/effects/review/results/REVIEW_114_verdict.csv`에 쓴다 (OK / FIX / ASK).
5. FIX인 ID는 **그 ID의 줄 전체를 고친 버전**으로 `data/effects/review/results/REVIEW_114_fixrows.csv`에 쓴다 (12열 표준 형식, REVIEW_RULES 6장).
6. 제출 전에 REVIEW_RULES 8장의 자체 점검을 한다.
7. `data/effects/PROGRESS.md` 맨 아래에 한 줄 추가하고, 작업 브랜치 `chatgpt-workspace`에만 저장한다(`main`은 읽기 전용). 그다음 **멈추고** 보고한다. 다음 주문서는 사용자가 지시할 때만 시작한다.

- 결과 파일 1: `data/effects/review/results/REVIEW_114_verdict.csv`
- 결과 파일 2: `data/effects/review/results/REVIEW_114_fixrows.csv` (FIX가 하나도 없으면 헤더만 있는 파일)
- 보고 형식(한 줄): `REVIEW_114 완료. ID 49/49, OK a / FIX b / ASK c, 불확실: X0….`
- 이 파일에 있는 ID만 다룬다. 다른 ID·다른 파일의 내용을 가져와 섞지 않는다.

## 줄 표기법
현재 줄은 `r번호 | source_span | trigger | condition | cost | target | operation | value | duration | confidence | note` 순서다. `∅`는 빈칸이다. 원문의 `/`는 카드 위 줄바꿈 자리이므로 문장을 이어서 읽는다.

---

### X07012 | 제독 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 용맹공격 / 자신보다 높거나 같은 레벨을 공격시 자신의 AP+1. / 상성카드 : 얼음단검(HC+1) / 만능능력 / 3차 강화 카드는 만능능력 유닛입니다. / 따라서, 아이템 착용에 있어서 제한이 전혀 없는 특징을 갖고 있는 유닛입니다. / 또한 3차 강화 카드는 자기 레벨 미만의 아이템을 장착할 때 소울을 지불하지 않습니다.
- 특수기술: 용맹공격
- 현재 줄(검토 대상):
  - r1 | 자신보다 높거나 같은 레벨을 공격시 자신의 AP+1 | on_attack | 상대 레벨≥자신 레벨 | ∅ | opponent | add_bonus_damage | 1 | this_attack | high | 용맹공격.
  - r2 | 얼음단검(HC+1) | passive | 상성카드=얼음단검 | ∅ | self | modify_coin | hp_coin=+1 | while_on_field | medium | 상성 카드에 붙은 HC+1의 엔진 의미 미확정.; C/AC/DC/HC=코인 계열(사용자 확인 12-10)
  - r3 | 따라서, 아이템 착용에 있어서 제한이 전혀 없는 특징을 갖고 있는 유닛입니다. | passive | 3차 강화 유닛 | ∅ | self | equip_rule | item_level_limit=none | while_on_field | high | 만능능력: 아이템 착용 제한 없음.
  - r4 | 자기 레벨 미만의 아이템을 장착할 때 소울을 지불하지 않습니다 | on_equip | 장착 아이템 레벨<자신 레벨;3차 강화 유닛 | ∅ | self | equip_rule | soul_cost=0 | while_on_field | high | 만능능력의 소울 비용 규칙.

### X07014 | 성주 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 기술간파 / AP1 이상으로 공격시 적군 기술 보유 유닛이면 AP,DP = 0이 된다. / 상성카드 : 성문장식(AC+1 10%) / 만능능력 / 3차 강화 카드는 만능능력 유닛입니다. / 따라서, 아이템 착용에 있어서 제한이 전혀 없는 특징을 갖고 있는 유닛입니다. / 또한 3차 강화 카드는 자기 레벨 미만의 아이템을 장착할 때 소울을 지불하지 않습니다.
- 특수기술: 기술간파
- 현재 줄(검토 대상):
  - r1 | AP1 이상으로 공격시 적군 기술 보유 유닛이면 AP,DP = 0이 된다 | on_attack | AP≥1;적군 기술 보유 유닛 | ∅ | opponent | set_stats | ap=0;dp=0 | n_turns:1 | high | ∅
  - r2 | AC+1 | passive | 상성카드=성문장식 | ∅ | self | modify_coin | ap_coin=+1 | while_on_field | medium | 상성효과의 AC 표기. AC의 엔진 의미 미확정.; C/AC/DC/HC=코인 계열(사용자 확인 12-10)
  - r3 | 10% | passive | 상성카드=성문장식 | ∅ | self | other | percent=10% | while_on_field | low | 상성효과의 10% 적용 대상·종류가 원문에 명시되지 않음.
  - r4 | 따라서, 아이템 착용에 있어서 제한이 전혀 없는 특징을 갖고 있는 유닛입니다. | passive | 3차 강화 유닛 | ∅ | self | equip_rule | item_level_limit=none | while_on_field | high | 아이템 착용 제한 없음.
  - r5 | 자기 레벨 미만의 아이템을 장착할 때 소울을 지불하지 않습니다 | on_equip | 장착 아이템 레벨<자신 레벨;3차 강화 유닛 | ∅ | self | equip_rule | soul_cost=0 | instant | high | ∅

### X07015 | 엔젤릭실프 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 소울트렌스 / AP1이상으로 공격시, 상대 유닛의 무소울 수만큼 AP를 더해서 공격. / 만능능력 / 3차 강화 카드는 만능능력 유닛입니다. / 따라서, 아이템 착용에 있어서 제한이 전혀 없는 특징을 갖고 있는 유닛입니다. / 또한 3차 강화 카드는 자기 레벨 미만의 아이템을 장착할 때 소울을 지불하지 않습니다.
- 특수기술: 소울트렌스
- 현재 줄(검토 대상):
  - r1 | AP1이상으로 공격시, 상대 유닛의 무소울 수만큼 AP를 더해서 공격 | on_attack | AP≥1 | ∅ | self | set_attack_power | attack_power=자신 AP+상대 유닛 무소울 수 | this_attack | medium | 소울트렌스. 공격력 산식으로 처리.
  - r2 | 따라서, 아이템 착용에 있어서 제한이 전혀 없는 특징을 갖고 있는 유닛입니다. | passive | 3차 강화 유닛 | ∅ | self | equip_rule | item_level_limit=none | while_on_field | high | 만능능력: 아이템 착용 제한 없음.
  - r3 | 자기 레벨 미만의 아이템을 장착할 때 소울을 지불하지 않습니다 | on_equip | 장착 아이템 레벨<자신 레벨;3차 강화 유닛 | ∅ | self | equip_rule | soul_cost=0 | while_on_field | high | 만능능력의 소울 비용 규칙.

### X07016 | 탐욕의군주 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 공포공격 : 자신보다 낮거나 같은 레벨을 공격시 자신의 AP+1. / ☆ 상성효과 : 필드에 욕망의군주가 있으면 C-1, 탐욕의갑옷 장착시 HP+1. / ☆ 상성카드 : 욕망의군주, 탐욕의갑옷.
- 특수기술: 공포공격
- 현재 줄(검토 대상):
  - r1 | 자신보다 낮거나 같은 레벨을 공격시 자신의 AP+1 | on_attack | 상대 레벨≤자신 레벨 | ∅ | opponent | add_bonus_damage | 1 | this_attack | high | 공포공격.
  - r2 | 필드에 욕망의군주가 있으면 C-1 | passive | 아군 필드에 욕망의군주 | ∅ | self | modify_coin | coin=-1 | while_on_field | medium | C의 정확한 의미 미확정.; C/AC/DC/HC=코인 계열(사용자 확인 12-10)
  - r3 | 탐욕의갑옷 장착시 HP+1 | on_equip | 아이템=탐욕의갑옷 | ∅ | self | modify_stats | hp=+1 | while_equipped | high | 상성효과.

### X07019 | 식인어류 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 성장유닛 / 3턴마다 다음 단계 유닛으로 성장. / 성장목록 / 식인어류 -> 킬러훼일 -> 호러샤크 / 핸드에서 필드로 카드를 소환할때, 성장상태가 바로 적용됩니다.
- 특수기술: 일반공격
- 현재 줄(검토 대상):
  - r1 | 3턴마다 다음 단계 유닛으로 성장 | turn_end | 3턴 주기;성장 단계가 남아 있음 | ∅ | self | transform_card | growth=식인어류→킬러훼일→호러샤크 | instant | medium | 정확한 주기 기준 시점과 3턴 카운트 갱신 시점은 미확정.
  - r2 | 핸드에서 필드로 카드를 소환할때, 성장상태가 바로 적용됩니다 | on_summon | 핸드에서 필드로 소환 | ∅ | self | transform_card | growth=현재 성장 단계 즉시 적용 | instant | medium | 성장 상태의 소환 시 적용. 구체적 성장 단계 계산은 미확정.

### X07021 | 리프맨틀맨 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 제압공격 / AP1이상으로 공격시, 자신 AP가 마주보는 적 1의 AP보다 높으면 자신 AP +3.
- 특수기술: 제압공격
- 현재 줄(검토 대상):
  - r1 | 자신 AP가 마주보는 적 1의 AP보다 높으면 자신 AP +3 | on_attack | AP≥1;자신 AP>마주보는 적 1 AP | ∅ | self | modify_stats | ap=+3 | this_attack | medium | 제압공격. 공격 중 AP 증가로 해석하되, 공격력 산식의 세부 엔진 처리는 미확정.

### X07023 | 카이너 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 성장유닛 / 3턴마다 다음 단계 유닛으로 성장. / 성장목록 / 카이너 -> 위자드 -> 베테랑위자드 / 핸드에서 필드로 카드를 소환할때, 성장상태가 바로 적용됩니다.
- 특수기술: 일반공격
- 현재 줄(검토 대상):
  - r1 | 3턴마다 다음 단계 유닛으로 성장 | turn_end | 3턴 주기;성장 단계가 남아 있음 | ∅ | self | transform_card | growth=카이너→위자드→베테랑위자드 | instant | medium | 정확한 3턴 카운트 기준 시점은 미확정.
  - r2 | 핸드에서 필드로 카드를 소환할때, 성장상태가 바로 적용됩니다 | on_summon | 핸드에서 필드로 소환 | ∅ | self | transform_card | growth=현재 성장 단계 즉시 적용 | instant | medium | 성장 상태의 소환 시 적용.

### X07025 | 천공수련검사 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 성장유닛 / 3턴마다 다음 단계 유닛으로 성장. / 성장목록 / 천공수련검사 -> 천상의검사 -> 발탄 / 핸드에서 필드로 카드를 소환할때, 성장상태가 바로 적용됩니다.
- 특수기술: 일반공격
- 현재 줄(검토 대상):
  - r1 | 3턴마다 다음 단계 유닛으로 성장 | turn_end | 3턴 주기;성장 단계가 남아 있음 | ∅ | self | transform_card | growth=천공수련검사→천상의검사→발탄 | instant | medium | 정확한 3턴 카운트 기준 시점은 미확정.
  - r2 | 핸드에서 필드로 카드를 소환할때, 성장상태가 바로 적용됩니다 | on_summon | 핸드에서 필드로 소환 | ∅ | self | transform_card | growth=현재 성장 단계 즉시 적용 | instant | medium | 성장 상태의 소환 시 적용.

### X07026 | 시온 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 쥬엘샷 : 적 1파괴시, 적 핸드 아이템 미착용 유닛 1에게 조건에 따른 보석 아이템 장착. / ▶ 파괴시 아이템 장착조건 : 토파즈(1레벨) / 사파이어(2레벨) / 에메랄드(3,4레벨) / 루비(5,6레벨) / 다이아몬드(7레벨이상) / 리턴밸류 : 자신 파괴시 적군 필드 아이템 착용 유닛은 모두 파괴된다. / ☆ 상성효과 : 시엔에게 AP/DP/HP+1의 효과를 주고, 시엔으로부터 AP/DP/HP+1의 효과를 받습니다. / ☆ 상성카드 : 시엔.
- 특수기술: 쥬엘샷/리턴밸류
- 현재 줄(검토 대상):
  - r1 | 적 1파괴시, 적 핸드 아이템 미착용 유닛 1에게 조건에 따른 보석 아이템 장착 | on_kill | 적 핸드 대상은 아이템 미착용 유닛 | ∅ | enemy_hand_unit_one | equip_card | item=레벨별 보석;Lv1=토파즈;Lv2=사파이어;Lv3-4=에메랄드;Lv5-6=루비;Lv7+=다이아몬드 | instant | medium | 쥬엘샷. 적 핸드 유닛 선택 기준 및 대상이 여러 명일 때 선택 순서는 미확정.
  - r2 | 자신 파괴시 적군 필드 아이템 착용 유닛은 모두 파괴된다 | on_destroy | ∅ | ∅ | all_enemies | destroy | condition=아이템 착용 유닛 | instant | high | 리턴밸류.
  - r3 | 시엔에게 AP/DP/HP+1의 효과를 주고 | passive | 상성유닛=시엔 | ∅ | other | modify_stats | ap=+1;dp=+1;hp=+1 | while_on_field | medium | 시온이 시엔에게 주는 방향성 상성 효과.
  - r4 | 시엔으로부터 AP/DP/HP+1의 효과를 받습니다 | passive | 상성유닛=시엔 | ∅ | self | modify_stats | ap=+1;dp=+1;hp=+1 | while_on_field | medium | 시온이 시엔으로부터 받는 방향성 상성 효과.

### X07027 | 프라이빗아이 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 더블디펜스 : 공격한 유닛 AP의 절반으로(올림) 데미지를 입고, 남은 데미지를 아군 다음 유닛에게 전달. / ☆ 상성효과 : DP+2. / ☆ 상성카드 : 의뢰인.
- 특수기술: 더블디펜스
- 현재 줄(검토 대상):
  - r1 | 공격한 유닛 AP의 절반으로(올림) 데미지를 입고 | on_damaged | ∅ | ∅ | self | deal_damage | damage=ceil(공격한 유닛 AP/2) | instant | medium | 더블디펜스. 받는 피해 산식은 명시됐으나 기존 피해와의 적용 순서 세부는 미확정.
  - r2 | 남은 데미지를 아군 다음 유닛에게 전달 | on_damaged | ∅ | ∅ | next_ally_field_unit | deal_damage | damage=남은 데미지 | instant | medium | 더블디펜스. 앞 대상이 받은 절반 피해 이후 잔여량 전달.
  - r3 | DP+2 | passive | 상성카드=의뢰인 | ∅ | self | modify_stats | dp=+2 | while_on_field | high | 상성효과.

### X07029 | 해적사냥꾼 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 무기봉쇄 : AP1 이상으로 공격시 상대가 장비면 상대는 AP,DP=0 이 된다. / ☆ 상성효과 : 필드에 캡틴잭이 있으면 AC+1, 코인확률 +15% 효과를 받고, 차가운단검을 장착하면 DP+1 효과를 받습니다. / ☆ 상성카드 : 캡틴잭, 차가운단검.
- 특수기술: 무기봉쇄
- 현재 줄(검토 대상):
  - r1 | AP1 이상으로 공격시 상대가 장비면 상대는 AP,DP=0 이 된다 | on_attack | AP≥1;상대가 장비 | ∅ | opponent | set_stats | ap=0;dp=0 | n_turns:1 | high | 무기봉쇄.
  - r2 | 필드에 캡틴잭이 있으면 AC+1 | passive | 아군 필드에 캡틴잭 | ∅ | self | modify_coin | ap_coin=+1 | while_on_field | medium | AC의 정확한 엔진 의미 미확정.; C/AC/DC/HC=코인 계열(사용자 확인 12-10)
  - r3 | 코인확률 +15% 효과를 받고 | passive | 아군 필드에 캡틴잭 | ∅ | self | modify_coin | coin_rate=+15% | while_on_field | high | 상성효과.
  - r4 | 차가운단검을 장착하면 DP+1 효과를 받습니다 | on_equip | 아이템=차가운단검 | ∅ | self | modify_stats | dp=+1 | while_equipped | high | 상성 아이템 장착 효과.

### X07030 | 레이나 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 공격이용 : 공격시 자신의 AP수치 반만큼(올림) 적 AP를 감소시키고, 감소된 수치만큼 추가 공격 데미지. / ☆ 상성효과 : 공격코인 -가 +코인으로 변경. / ☆ 상성카드 : 플리퍼.
- 특수기술: 공격이용
- 현재 줄(검토 대상):
  - r1 | 자신의 AP수치 반만큼(올림) 적 AP를 감소시키고 | on_attack | ∅ | ∅ | opponent | modify_stats | ap=-ceil(자신 AP/2) | this_attack | medium | 공격이용. 감소량 산식의 기준은 자신의 AP.
  - r2 | 감소된 수치만큼 추가 공격 데미지 | on_attack | ∅ | ∅ | opponent | add_bonus_damage | ceil(자신 AP/2) | this_attack | medium | 공격이용. 감소한 AP와 같은 양의 추가 데미지.
  - r3 | 공격코인 -가 +코인으로 변경 | passive | 상성카드=플리퍼 | ∅ | self | flip_symbol | attack_coin=-→+ | while_on_field | medium | 상성효과. 공격 코인 기호 전환.

### X07031 | 플로바로크 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 더블디펜스 / 공격한 유닛 AP의 절반으로(올림) 데미지를 입고, 남은 데미지를 아군 다음 유닛에게 전달. / 상성카드 : 생명의열매 / 상성효과 : 생명의열매를 장착하면 HP+1 효과를 받습니다.
- 특수기술: 더블디펜스
- 현재 줄(검토 대상):
  - r1 | 공격한 유닛 AP의 절반으로(올림) 데미지를 입고 | on_damaged | ∅ | ∅ | self | deal_damage | damage=ceil(공격한 유닛 AP/2) | instant | medium | 더블디펜스. 받는 피해 산식 및 적용 순서 세부는 미확정.
  - r2 | 남은 데미지를 아군 다음 유닛에게 전달 | on_damaged | ∅ | ∅ | next_ally_field_unit | deal_damage | damage=남은 데미지 | instant | medium | 더블디펜스. 잔여 피해 전달.
  - r3 | 생명의열매를 장착하면 HP+1 효과를 받습니다 | on_equip | 아이템=생명의열매 | ∅ | self | modify_stats | hp=+1 | while_equipped | high | 상성 아이템 장착 효과.

### X07032 | 자크더애로우 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 공격이용 : 공격시 자신의 AP수치 반만큼(올림) 적 AP를 감소시키고, 감소된 수치만큼 추가 공격 데미지. / ☆ 상성효과 / 린 →자크더애로우 : AP/HP+1 / 자크더애로우 → 린 : 서먼애로우 기술 부여
- 특수기술: 공격이용
- 현재 줄(검토 대상):
  - r1 | 자신의 AP수치 반만큼(올림) 적 AP를 감소시키고 | on_attack | ∅ | ∅ | opponent | modify_stats | ap=-ceil(자신 AP/2) | this_attack | medium | 공격이용.
  - r2 | 감소된 수치만큼 추가 공격 데미지 | on_attack | ∅ | ∅ | opponent | add_bonus_damage | ceil(자신 AP/2) | this_attack | medium | 공격이용.
  - r3 | 린 →자크더애로우 : AP/HP+1 | passive | 상성유닛=린 | ∅ | self | modify_stats | ap=+1;hp=+1 | while_on_field | medium | 린이 있을 때 자크더애로우가 받는 방향성 상성.
  - r4 | 자크더애로우 → 린 : 서먼애로우 기술 부여 | passive | 상성유닛=자크더애로우 | ∅ | other | grant_skill | skill=서먼애로우 | while_on_field | medium | 자크더애로우가 린에게 부여하는 방향성 상성.

### X07034 | 힌 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 더블디펜스 / 공격한 유닛 AP의 절반으로(올림) 데미지를 입고, 남은 데미지를 아군 다음 유닛에게 전달.
- 특수기술: 더블디펜스
- 현재 줄(검토 대상):
  - r1 | 공격한 유닛 AP의 절반으로(올림) 데미지를 입고 | on_damaged | ∅ | ∅ | self | deal_damage | damage=ceil(공격한 유닛 AP/2) | instant | medium | 더블디펜스.
  - r2 | 남은 데미지를 아군 다음 유닛에게 전달 | on_damaged | ∅ | ∅ | next_ally_field_unit | deal_damage | damage=남은 데미지 | instant | medium | 더블디펜스. 잔여 피해 전달.

### X07036 | 스킬마스터 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 스킬마스터리 : AP 1이상으로 공격시, 랜덤한 공격특수능력으로 변화하여 공격한다. / ☆ 상성효과 : AP+2. / ☆ 상성카드 : 마스터링.
- 특수기술: 스킬마스터리
- 현재 줄(검토 대상):
  - r1 | AP 1이상으로 공격시, 랜덤한 공격특수능력으로 변화하여 공격한다 | on_attack | AP≥1 | ∅ | self | replace_skill | skill=random_attack_special_ability | this_attack | medium | 스킬마스터리. 랜덤 후보 목록 및 재선정 방식 미확정.
  - r2 | AP+2 | passive | 상성카드=마스터링 | ∅ | self | modify_stats | ap=+2 | while_on_field | high | 상성효과.

### X07041 | 헬라이언 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 연합공격 : AP 1이상으로 공격시, 아군 필드내 자신과 동일한 능력의 유닛수만큼 AP에추가데미지. / ☆ 상성효과 : 헬라이언 → 카오틱비스트N : AP/HP+2, AC+1. / ☆ 상성카드 : 카오틱비스트N.
- 특수기술: 연합공격
- 현재 줄(검토 대상):
  - r1 | AP 1이상으로 공격시, 아군 필드내 자신과 동일한 능력의 유닛수만큼 AP에추가데미지 | on_attack | AP≥1 | ∅ | opponent | add_bonus_damage | damage=아군 필드 동일 능력 유닛 수 | this_attack | medium | 연합공격. 자신을 포함하는지 등 대상 수 산정의 세부 기준은 원문에 추가 설명 없음.
  - r2 | 헬라이언 → 카오틱비스트N : AP/HP+2 | passive | 상성유닛=카오틱비스트N | ∅ | other | modify_stats | ap=+2;hp=+2 | while_on_field | medium | 헬라이언이 카오틱비스트N에게 주는 방향성 상성.
  - r3 | AC+1 | passive | 상성유닛=카오틱비스트N | ∅ | other | modify_coin | AC=+1 | while_on_field | low | AC의 엔진 의미 미확정.; 기간정리1210:R4

### X07045 | 베이비울프 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 연합공격 : AP 1이상으로 공격시, 아군 필드내 자신과 동일한 능력의 유닛수만큼 AP에추가데미지. / ☆ 상성효과 : AP+1. / ☆ 상성카드 : 리틀울프.
- 특수기술: 연합공격
- 현재 줄(검토 대상):
  - r1 | AP 1이상으로 공격시, 아군 필드내 자신과 동일한 능력의 유닛수만큼 AP에추가데미지 | on_attack | AP≥1 | ∅ | opponent | add_bonus_damage | damage=아군 필드 동일 능력 유닛 수 | this_attack | medium | 연합공격. 대상 수 산정의 세부 기준은 미확정.
  - r2 | AP+1 | passive | 상성카드=리틀울프 | ∅ | self | modify_stats | ap=+1 | while_on_field | high | 상성효과.

### X07046 | 금속멧돼지 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 돌진공격 / 상대를 공격시 자신의 AP에 DP를 더해 공격. / 성장유닛 / 3턴마다 다음 단계 유닛으로 성장. / 성장목록 / 금속멧돼지 -> 전투멧돼지 / 핸드에서 필드로 카드를 소환할때, 성장상태가 바로 적용됩니다.
- 특수기술: 돌진공격/금속
- 현재 줄(검토 대상):
  - r1 | 상대를 공격시 자신의 AP에 DP를 더해 공격 | on_attack | ∅ | ∅ | self | set_attack_power | attack_power=자신 AP+자신 DP | this_attack | medium | 돌진공격.
  - r2 | 3턴마다 다음 단계 유닛으로 성장 | turn_end | 3턴 주기;성장 단계가 남아 있음 | ∅ | self | transform_card | growth=금속멧돼지→전투멧돼지 | instant | medium | 정확한 3턴 카운트 기준 시점은 미확정.
  - r3 | 핸드에서 필드로 카드를 소환할때, 성장상태가 바로 적용됩니다 | on_summon | 핸드에서 필드로 소환 | ∅ | self | transform_card | growth=현재 성장 단계 즉시 적용 | instant | medium | 성장 상태의 소환 시 적용.

### X07055 | 바다의예언자 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: ☆ 상성효과 : 바다의예언자 → 그레이엄 : DP+1, HP+2, AC-1. / ☆ 상성카드 : 그레이엄.
- 특수기술: 일반공격
- 현재 줄(검토 대상):
  - r1 | 바다의예언자 → 그레이엄 : DP+1, HP+2 | passive | 상성유닛=그레이엄 | ∅ | other | modify_stats | dp=+1;hp=+2 | while_on_field | medium | 바다의예언자가 그레이엄에게 주는 방향성 상성.
  - r2 | AC-1 | passive | 상성유닛=그레이엄 | ∅ | other | modify_coin | AC=-1 | while_on_field | low | AC의 엔진 의미 미확정.; 기간정리1210:R4

### X07059 | 데어워로드 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 제압공격 / AP1이상으로 공격시, 자신 AP가 마주보는 적 1의 AP보다 높으면 자신 AP +3. / 상성카드 : 카오스건틀렛 / 상성효과 : 카오스건틀렛을 장착하면 DP+1 효과를 받습니다.
- 특수기술: 제압공격
- 현재 줄(검토 대상):
  - r1 | AP1이상으로 공격시, 자신 AP가 마주보는 적 1의 AP보다 높으면 자신 AP +3 | on_attack | AP≥1;자신 AP>마주보는 적 1 AP | ∅ | self | modify_stats | ap=+3 | this_attack | medium | 제압공격. 전투 중 AP 증가.
  - r2 | 카오스건틀렛을 장착하면 DP+1 효과를 받습니다 | on_equip | 아이템=카오스건틀렛 | ∅ | self | modify_stats | dp=+1 | while_equipped | high | 상성 아이템 장착 효과.

### X07060 | 이오 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 방어이용 : AP1 이상으로 공격시 상대의 DP를 자신의 AP에 더해 HP를 직접 공격한다. / ☆ 상성효과 : AC+1, 코인확률 5% 증가. / ☆ 상성카드 : 에리스.
- 특수기술: 방어이용
- 현재 줄(검토 대상):
  - r1 | AP1 이상으로 공격시 상대의 DP를 자신의 AP에 더해 HP를 직접 공격한다 | on_attack | AP≥1 | ∅ | self | set_attack_power | attack_power=자신 AP+상대 DP | this_attack | high | 방어이용.
  - r2 | HP를 직접 공격한다 | on_attack | AP≥1 | ∅ | opponent | ignore_dp | ∅ | this_attack | high | 방어이용의 직접 HP 공격.
  - r3 | AC+1 | passive | 상성카드=에리스 | ∅ | self | modify_coin | ap_coin=+1 | while_on_field | medium | AC의 엔진 의미 미확정.; C/AC/DC/HC=코인 계열(사용자 확인 12-10)
  - r4 | 코인확률 5% 증가 | passive | 상성카드=에리스 | ∅ | self | modify_coin | coin_rate=+5% | while_on_field | high | 상성효과.

### X07061 | 알바트로스 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 헌신방어 : 자신 파괴시 아군 필드 다음 유닛 공방체 +1. / ☆ 상성효과 : / 알바트로스 → 블레이드호크N : AP+1, HP+3, AC+1, / 블레이드호크N → 알바트로스 : AP+1, HP+3, 코인확률+20%. / ☆ 상성카드 : 블레이드호크N.
- 특수기술: 헌신방어
- 현재 줄(검토 대상):
  - r1 | 자신 파괴시 아군 필드 다음 유닛 공방체 +1 | on_destroy | ∅ | ∅ | next_ally_field_unit | modify_stats | ap=+1;dp=+1;hp=+1 | n_turns:1 | high | 헌신방어.
  - r2 | 알바트로스 → 블레이드호크N : AP+1, HP+3 | passive | 상성유닛=블레이드호크N | ∅ | other | modify_stats | ap=+1;hp=+3 | while_on_field | medium | 알바트로스가 블레이드호크N에게 주는 방향성 상성.
  - r3 | AC+1 | passive | 상성유닛=블레이드호크N | ∅ | other | modify_coin | ap_coin=+1 | while_on_field | medium | 상성효과의 AC 표기. AC의 엔진상 의미가 미확정이므로 원문 단위로 보존.; C/AC/DC/HC=코인 계열(사용자 확인 12-10)
  - r4 | 블레이드호크N → 알바트로스 : AP+1, HP+3 | passive | 상성유닛=블레이드호크N | ∅ | self | modify_stats | ap=+1;hp=+3 | while_on_field | medium | 블레이드호크N으로부터 받는 방향성 상성.
  - r5 | 코인확률+20% | passive | 상성유닛=블레이드호크N | ∅ | self | modify_coin | coin_rate=+20% | while_on_field | high | 블레이드호크N으로부터 받는 코인 확률 증가.

### X07063 | 블루워리어 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 연속공격 : AP1 이상으로 공격시 AP 1 감소후 x2 의 AP로 공격한다. / ☆ 상성효과 : 블루워리어 → 미지의검사 : AP/HP+2, AC+1. / ☆ 상성카드 : 미지의검사.
- 특수기술: 연속공격
- 현재 줄(검토 대상):
  - r1 | AP 1 감소후 x2 의 AP로 공격한다 | on_attack | AP≥1 | ∅ | self | set_attack_power | attack_power=(자신 AP-1)*2 | this_attack | medium | 연속공격. AP 1 감소 후 남은 AP를 2배해 공격하는 산식.
  - r2 | 블루워리어 → 미지의검사 : AP/HP+2 | passive | 상성유닛=미지의검사 | ∅ | other | modify_stats | ap=+2;hp=+2 | while_on_field | medium | 블루워리어가 미지의검사에게 주는 방향성 상성.
  - r3 | AC+1 | passive | 상성유닛=미지의검사 | ∅ | other | modify_coin | AC=+1 | while_on_field | low | AC의 엔진 의미 미확정.; 기간정리1210:R4

### X07064 | 생존자 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 공방어화 / 공격시 AP가 DP가 되고 AP=0 이 된다. / 상성카드 : 곰가죽옷 / 상성효과 : AP+2
- 특수기술: 공방어화
- 현재 줄(검토 대상):
  - r1 | 공격시 AP가 DP가 되고 AP=0 이 된다 | on_attack | ∅ | ∅ | self | set_stats | dp=현재 AP;ap=0 | this_attack | medium | 공방어화. AP를 DP로 옮긴 뒤 AP를 0으로 설정.
  - r2 | AP+2 | on_equip | 아이템=곰가죽옷 | ∅ | self | modify_stats | ap=+2 | while_equipped | medium | 상성카드 곰가죽옷 장착 시 적용되는 것으로 해석.

### X07065 | 불길한예언자 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 타임어택 : AP1이상으로 공격시, Turn의 1의 자리수로 상대를 공격한다. / ☆ 상성카드 : 컨빅터. / ☆ 상성효과 : DP/HP+1.
- 특수기술: 타임어택
- 현재 줄(검토 대상):
  - r1 | AP1이상으로 공격시, Turn의 1의 자리수로 상대를 공격한다 | on_attack | AP≥1 | ∅ | self | set_attack_power | attack_power=Turn의 1의 자리수 | this_attack | medium | 타임어택. Turn의 1의 자리수 산식.
  - r2 | DP/HP+1 | on_equip | 아이템=컨빅터 | ∅ | self | modify_stats | dp=+1;hp=+1 | while_equipped | medium | 상성카드 컨빅터 장착 시 적용되는 것으로 해석.

### X07067 | 미어캣리더 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 연합공격 / AP 1이상으로 공격시, 아군 필드내 자신과 동일한 능력의 유닛수만큼 AP에추가데미지. / 1차 강화 유닛 특징 / 1차 강화 카드는 핸드에서 소각장으로 버릴 경우 사용가능한 무소울 1을 생성합니다.
- 특수기술: 연합공격
- 현재 줄(검토 대상):
  - r1 | AP 1이상으로 공격시, 아군 필드내 자신과 동일한 능력의 유닛수만큼 AP에추가데미지 | on_attack | AP≥1 | ∅ | opponent | add_bonus_damage | damage=아군 필드 동일 능력 유닛 수 | this_attack | medium | 연합공격. 자신을 포함하는지 등 대상 수 산정의 세부 기준은 미확정.
  - r2 | 1차 강화 카드는 핸드에서 소각장으로 버릴 경우 사용가능한 무소울 1을 생성합니다 | on_discard | 1차 강화 카드가 핸드에서 소각장으로 버려짐 | ∅ | own_player | generate_soul | ncs_soul=+1 | instant | high | 1차 강화 유닛 공통 특징.

### X07068 | 기계병사 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: ▶상성효과 / 힘노틱크리처 → 기계병사 : AP+1 / 기계병사 → 힘노틱크리쳐 : HP+1, 코인률+10%
- 특수기술: 일반공격
- 현재 줄(검토 대상):
  - r1 | 힘노틱크리처 → 기계병사 : AP+1 | passive | 상성유닛=힘노틱크리처 | ∅ | self | modify_stats | ap=+1 | while_on_field | medium | 힘노틱크리처로부터 받는 방향성 상성.
  - r2 | 기계병사 → 힘노틱크리쳐 : HP+1 | passive | 상성유닛=힘노틱크리쳐 | ∅ | other | modify_stats | hp=+1 | while_on_field | medium | 기계병사가 힘노틱크리쳐에게 주는 방향성 상성.
  - r3 | 코인률+10% | passive | 상성유닛=힘노틱크리쳐 | ∅ | other | modify_coin | coin_rate=+10% | while_on_field | high | 기계병사가 힘노틱크리쳐에게 주는 코인 확률 증가.

### X07070 | 네이처보이 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 마일리지상점이동 / 천부적재능 : AP 1이상으로 공격시, 아군 핸드카드 1의 유소울을 1 감소시킵니다. (최소 1소울) / ▶ 유소울 감소이기 때문에 NCS소울이나 무소울은 감소되지 않습니다. / ▶ 지형카드 소울도 감소되지 않습니다. / ▶ 핸드 카드1의 소울이 더 이상 감소할 수 있는 소울이 없으면 다음 위치의 카드가 감소합니다. / ※ 혼란이 없도록 좀더 명확하게 설명을 바꾸니 참고 바랍니다. (2014-5-17 21:30)
- 특수기술: 천부적재능
- 현재 줄(검토 대상):
  - r1 | AP 1이상으로 공격시, 아군 핸드카드 1의 유소울을 1 감소시킵니다 | on_attack | AP≥1 | ∅ | ally_hand_card_one | remove_soul | soul=유소울;count=1;min=1 | instant | medium | 천부적재능. 핸드 카드 1에서 유소울만 1 감소. 감소 가능 소울이 없으면 다음 위치 카드로 넘어감.
  - r2 | NCS소울이나 무소울은 감소되지 않습니다 | on_attack | AP≥1 | ∅ | ally_hand_card_one | none | ∅ | instant | high | 감소 대상에서 NCS소울·무소울 제외.; 기간정리1210:R4b
  - r3 | 지형카드 소울도 감소되지 않습니다 | on_attack | AP≥1 | ∅ | ally_hand_card_one | none | ∅ | instant | high | 감소 대상에서 지형 카드 소울 제외.; 기간정리1210:R4b
  - r4 | 핸드 카드1의 소울이 더 이상 감소할 수 있는 소울이 없으면 다음 위치의 카드가 감소합니다 | on_attack | AP≥1;핸드 카드 1에서 유소울 감소 불가 | ∅ | ally_hand_card_one | remove_soul | soul=유소울;count=1;fallback=다음 위치 카드 | instant | medium | 다음 위치 카드로 순차 탐색. 첫 카드가 감소 가능하면 다음 카드로 넘어가지 않음.

### X07077 | 리틀울프 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 연합공격 : AP 1이상으로 공격시, 아군 필드내 자신과 동일한 능력의 유닛수만큼 AP에추가데미지. / ☆ 상성효과 : AP+1. / ☆ 상성카드 : 베이비울프.
- 특수기술: 연합공격
- 현재 줄(검토 대상):
  - r1 | AP 1이상으로 공격시, 아군 필드내 자신과 동일한 능력의 유닛수만큼 AP에추가데미지 | on_attack | AP≥1 | ∅ | opponent | add_bonus_damage | damage=아군 필드 동일 능력 유닛 수 | this_attack | medium | 연합공격.
  - r2 | AP+1 | passive | 상성카드=베이비울프 | ∅ | self | modify_stats | ap=+1 | while_on_field | high | 상성효과.

### X07079 | 린 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: ☆ 상성효과 / 린 →자크더애로우 : AP/HP+1 / 자크더애로우 → 린 : 서먼애로우 기술 부여
- 특수기술: 서먼애로우
- 현재 줄(검토 대상):
  - r1 | 린 →자크더애로우 : AP/HP+1 | passive | 상성유닛=자크더애로우 | ∅ | other | modify_stats | ap=+1;hp=+1 | while_on_field | medium | 린이 자크더애로우에게 주는 방향성 상성.
  - r2 | 자크더애로우 → 린 : 서먼애로우 기술 부여 | passive | 상성유닛=자크더애로우 | ∅ | self | grant_skill | skill=서먼애로우 | while_on_field | medium | 자크더애로우로부터 받는 방향성 상성.

### X07085 | 사바스 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 죽음의손길 / AP1 이상으로 공격 시, 공격 당한 유닛 데스상태 1턴간 부여. / 영혼해방 / 자신 파괴시, 해당 유닛 킬 수x5만큼 아군 소각장 맨 위에 고스트 생성.
- 특수기술: 죽음의손길/영혼해방
- 현재 줄(검토 대상):
  - r1 | 공격 당한 유닛 데스상태 1턴간 부여 | on_attack | AP ≥ 1 | ∅ | opponent | apply_status | status=데스 | n_turns:1 | high | 죽음의손길
  - r2 | 해당 유닛 킬 수x5만큼 아군 소각장 맨 위에 고스트 생성 | on_destroy | ∅ | ∅ | ally_discard_pile | create_card | card=고스트;count=킬수x5;position=top | instant | medium | 영혼해방; 생성 수는 킬 수×5

### X07086 | 라텐헤아스 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 화염의사슬 / AP1 이상으로 공격 시, 적 다음 유닛 HP-2 / 춤추는불길 / 자신 파괴시 자신의 킬 수만큼의 적 유닛은 HP가 영구히 3감소.
- 특수기술: 화염의사슬/춤추는불길
- 현재 줄(검토 대상):
  - r1 | 적 다음 유닛 HP-2 | on_attack | AP ≥ 1 | ∅ | next_enemy_field_unit | modify_stats | hp=-2 | this_attack | high | 화염의사슬; 다음 유닛
  - r2 | 자신의 킬 수만큼의 적 유닛은 HP가 영구히 3감소 | on_destroy | ∅ | ∅ | all_enemies | modify_stats | count=킬수;hp=-3 | permanent | medium | 춤추는불길; 대상 수는 킬 수

### X07087 | 부키키아 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 환상의주술 / AP1 이상으로 공격 시, 공격 당한 유닛 질식상태 3턴간 부여. / 바다의노래 / 자신 파괴시, 해당 유닛 킬 수만큼의 적군 핸드 카드는 파도지대로 교체.
- 특수기술: 환상의주술/바다의노래
- 현재 줄(검토 대상):
  - r1 | 공격 당한 유닛 질식상태 3턴간 부여 | on_attack | AP ≥ 1 | ∅ | opponent | apply_status | status=질식 | n_turns:3 | high | 환상의주술
  - r2 | 해당 유닛 킬 수만큼의 적군 핸드 카드는 파도지대로 교체 | on_destroy | ∅ | ∅ | enemy_hand_card_one | transform_card | card=파도지대;count=킬수 | instant | medium | 바다의노래; 교체 대상 선택 순서 미확정

### X07088 | 유크노크 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 숲의결계 / AP1 이상으로 공격 시, 자신의 AP보다 상대의 AP가 높으면 상대 유닛을 적군 덱 맨위로 이동. / 무한의생명력 / 자신 파괴시, 해당 유닛 킬 수만큼 아군 필드 유닛 HP 영구히 상승.
- 특수기술: 숲의결계/무한의생명력
- 현재 줄(검토 대상):
  - r1 | 상대의 AP가 높으면 상대 유닛을 적군 덱 맨위로 이동 | on_attack | AP 1 이상; 자신의 AP < 상대 AP | ∅ | opponent | move_card | destination=enemy_deck_top | instant | high | 숲의결계; 이동 후 유닛 처리
  - r2 | 해당 유닛 킬 수만큼 아군 필드 유닛 HP 영구히 상승 | on_destroy | ∅ | ∅ | all_allies | modify_stats | count=킬수;hp=+? | permanent | low | 무한의생명력; 원문에 증가량이 없어 low 보류

### X07089 | 가노차쉬 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 마법의검 / AP1 이상으로 공격 시, 아군 핸드 아이템카드+마법카드 수만큼 추가 데미지. / 수호의방어구 / 자신이 아이템 착용 상태일때 파괴되면 아군 핸드 빈 공간 1에 해당 카드 생성, 미착용 상태일때 파괴되면 아군 핸드 아이템 카드 1을 유소울 1개 영구히 감소한 해당 카드로 변경.
- 특수기술: 마법의검/수호의방어구
- 현재 줄(검토 대상):
  - r1 | 아군 핸드 아이템카드+마법카드 수만큼 추가 데미지 | on_attack | AP 1 이상 | ∅ | opponent | add_bonus_damage | count=아군 핸드 아이템+마법 카드 수 | this_attack | high | 마법의검
  - r2 | 자신이 아이템 착용 상태일때 파괴되면 아군 핸드 빈 공간 1에 해당 카드 생성 | on_destroy | 아이템 착용 상태 | ∅ | ally_hand_card_one | create_card | card=자신;destination=empty_slot | instant | medium | 수호의방어구; 자기 카드 생성
  - r3 | 미착용 상태일때 파괴되면 아군 핸드 아이템 카드 1을 유소울 1개 영구히 감소한 해당 카드로 변경 | on_destroy | 아이템 미착용 상태 | ∅ | ally_hand_card_one | transform_card | type=아이템;유소울=-1;duration=permanent | instant | low | 교체 대상 및 유소울 감소 적용 방식 미확정

### X07090 | 모클라니 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 대지의일격 / AP1 이상으로 공격 시, 자신의 LPx2만큼 추가데미지. / 위대한업적 / 자신 파괴시, 해당 유닛 킬 수만큼의 아군 필드 유닛에게 하급행운 상태 3턴간 부여.
- 특수기술: 대지의일격/위대한업적
- 현재 줄(검토 대상):
  - r1 | 자신의 LPx2만큼 추가데미지 | on_attack | AP 1 이상 | ∅ | opponent | add_bonus_damage | value=LPx2 | this_attack | high | 대지의일격
  - r2 | 해당 유닛 킬 수만큼의 아군 필드 유닛에게 하급행운 상태 3턴간 부여 | on_destroy | ∅ | ∅ | all_allies | apply_status | status=하급행운;count=킬수 | n_turns:3 | medium | 위대한업적

### X07091 | 하실바 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 정화의빛 : AP1 이상 공격 시, 유닛이 킬 수가 있으면 적 필드 맨 뒤 행불로 이동 후, 순수한영혼으로 교체. / 영웅의외침 : 자신 파괴시, 해당 유닛 킬 수만큼 적군 다음턴 무소울 감소. / ▶ 아이템을 장착한 유닛의 경우 아이템을 제거하고 순수한영혼으로 교체합니다. / ☆ 상성효과 : 코인률+20%. / ☆ 상성카드 : 꼬마하시르.
- 특수기술: 정화의빛/영웅의외침
- 현재 줄(검토 대상):
  - r1 | 유닛이 킬 수가 있으면 적 필드 맨 뒤 행불로 이동 | on_attack | AP 1 이상; 공격 대상 유닛 킬 수 ≥ 1 | ∅ | opponent | move_card | destination=enemy_field_last;status=행동불능 | instant | medium | 정화의빛; 적 필드 맨 뒤로 이동 후 교체; 아이템 장착 유닛은 아이템 제거 선행
  - r2 | 순수한영혼으로 교체 | on_attack | AP 1 이상; 공격 대상 유닛 킬 수 ≥ 1 | ∅ | last_enemy_field_unit | transform_card | card=순수한영혼 | instant | medium | 아이템 장착 유닛은 아이템 제거 후 교체
  - r3 | 해당 유닛 킬 수만큼 적군 다음턴 무소울 감소 | on_destroy | ∅ | ∅ | enemy_player | other | 무소울= -킬수;when=next_turn | instant | low | 영웅의외침; 다음 턴 생성 무소울 조정 동작 미확정
  - r4 | 코인률+20% | passive | ∅ | ∅ | self | modify_coin | coin_rate=+20% | while_on_field | medium | 상성효과; 꼬마하시르

### X07094 | 크라자크 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 무한의공포 / 자신 파괴시, 적군 필드 유닛 1 2 3중 장비능력은 하프데드바디, 마법능력은 데스핸드, 야수능력은 데스호넷, 만능능력은 데스스피릿으로 각각 교체한다. / ▶ 아군 생성 유소울이 모두 암흑소울이 아닐 경우 변경 대상 수가 1씩 감소한다. / ▶ 해당 능력은 유닛 카드 고유능력이므로 복사의 대상이 되지 않습니다.
- 특수기술: 무한의공포
- 현재 줄(검토 대상):
  - r1 | 장비능력은 하프데드바디 | on_destroy | ∅ | ∅ | enemy_field_unit_1 | transform_card | card=하프데드바디;condition=장비능력 | instant | medium | 무한의공포; 생성 유소울이 모두 암흑소울이 아니면 적용 대상 수를 1 감소
  - r2 | 마법능력은 데스핸드 | on_destroy | ∅ | ∅ | enemy_field_unit_2 | transform_card | card=데스핸드;condition=마법능력 | instant | medium | 무한의공포; 생성 유소울이 모두 암흑소울이 아니면 적용 대상 수를 1 감소
  - r3 | 야수능력은 데스호넷 | on_destroy | ∅ | ∅ | enemy_field_unit_3 | transform_card | card=데스호넷;condition=야수능력 | instant | low | 무한의공포; 세 번째 대상의 능력 유형에 따라 교체 카드 분기
  - r4 | 만능능력은 데스스피릿으로 각각 교체한다 | on_destroy | ∅ | ∅ | enemy_field_unit_3 | transform_card | card=데스스피릿;condition=만능능력 | instant | medium | 무한의공포; 세 번째 대상의 능력 유형에 따라 교체 카드 분기

### X07095 | 네드비체 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 심해의신비 / 적 1파괴시, 아군 필드 다음 행동가능 유닛 1을 네드비체로 교체. / ▶ 아군 생성 유소울이 모두 물소울이 아닐 경우 교체하는 네드비체의 유소울 1을 유지비로 영구히 변경. / ▶ 해당 능력은 유닛 카드 고유능력이므로 복사의 대상이 되지 않습니다.
- 특수기술: 심해의신비
- 현재 줄(검토 대상):
  - r1 | 아군 필드 다음 행동가능 유닛 1을 네드비체로 교체 | on_kill | 적 1파괴시 | ∅ | next_ally_field_unit | transform_card | card=네드비체 | instant | high | 심해의신비
  - r2 | 네드비체의 유소울 1을 유지비로 영구히 변경 | on_kill | 적 1파괴시; 생성 유소울이 모두 물소울이 아님 | ∅ | next_ally_field_unit | modify_upkeep | 유소울 1개를 유지비로 전환 | permanent | medium | ∅

### X07096 | 카틀린 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 대지의왕 / 공격시, 아군 백필드 대지 지형 1/3(내림)만큼 공체증가(추가데미지, AP0이하에서도 발동). / ▶ 아군 생성 유소울이 모두 대지소울이 아닐 경우 증가수치 1감소(3->2). / ▶ 해당 능력은 유닛 카드 고유능력이므로 복사의 대상이 되지 않습니다.
- 특수기술: 대지의왕
- 현재 줄(검토 대상):
  - r1 | 아군 백필드 대지 지형 1/3(내림)만큼 공체증가 | on_attack | ∅ | ∅ | self | modify_stats | ap=+(대지지형수/3 내림);hp=+(대지지형수/3 내림);non_earth_soul=-1 | this_attack | medium | 대지의왕; AP0 이하에서도 발동; 생성 유소울이 모두 대지소울이 아니면 증가 수치 1 감소(3→2)

### X07097 | 카가르 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 악몽의부활 : 적 1파괴시, 아군 생성 유소울이 모두 불이면, 아군 남은 소울+1만큼의 적군 필드 유닛 전체 HP 3 영구히 감소. / ▶ 아군 생성 유소울이 모두 불소울이 아닐 경우 대상 수가 1 감소한다. / ▶ 해당 능력은 유닛 카드 고유능력이므로 복사의 대상이 되지 않습니다.
- 특수기술: 악몽의부활
- 현재 줄(검토 대상):
  - r1 | 아군 생성 유소울이 모두 불이면 | on_kill | 적 1파괴시; 생성 유소울이 모두 불 | ∅ | enemy_field_unit_1 | modify_stats | count=남은소울+1;hp=-3;non_fire_soul_count=-1 | permanent | medium | 악몽의부활; 불소울 조건 불충족 시 대상 수 1 감소; 적 필드 앞쪽부터 대상 수만큼

### X07098 | 커글카에삭 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 혼고에의의지 : 자신 파괴시, 아군 덱수가 적군 덱수보다 적으면 아군 핸드 빈공간 1에 커글카에삭 생성. / ▶ 커글카에삭은 소환시 포비든스탯 상태를 무한턴 부여하여 소환됩니다. / ★ 포비든스탯 : 아군 생성 유소울이 모두 숲속성이 아닐 경우, 상태 부여된 유닛의 AP/HP를 1씩 감소시킨다. / ▶ 해당 능력은 유닛 카드 고유능력이므로 복사의 대상이 되지 않습니다.
- 특수기술: 혼고에의의지
- 현재 줄(검토 대상):
  - r1 | 아군 덱수가 적군 덱수보다 적으면 아군 핸드 빈공간 1에 커글카에삭 생성 | on_destroy | 아군 덱수 < 적군 덱수 | ∅ | ally_hand_card_one | create_card | card=커글카에삭;destination=empty_slot | instant | high | 혼고에의의지
  - r2 | 포비든스탯 상태를 무한턴 부여하여 소환됩니다 | on_summon | ∅ | ∅ | self | apply_status | status=포비든스탯 | persistent | high | 생성된 커글카에삭에 부여
  - r3 | 아군 생성 유소울이 모두 숲속성이 아닐 경우 | passive | 생성 유소울이 모두 숲속성이 아님 | ∅ | self | modify_stats | ap=-1;hp=-1 | while_on_field | medium | 포비든스탯 설명; 상태 부여 유닛 기준

### X07099 | 세인마이어스 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 영광의기사 / 방어시 적 AP와 아군 핸드수 차이의 절대값만큼 HP데미지(최대6), 이 능력으로 상대 유닛 파괴될 경우 적 AP에 의한 데미지 무시. (아군 생성 유소울이 모두 빛소울이 아닐 경우 최대 데미지 수치 3으로 제한.) / ▶ 해당 능력은 유닛 카드 고유능력이므로 복사의 대상이 되지 않습니다.
- 특수기술: 영광의기사
- 현재 줄(검토 대상):
  - r1 | 적 AP와 아군 핸드수 차이의 절대값만큼 HP데미지(최대6) | on_defend | ∅ | ∅ | opponent | deal_damage | hp=abs(적AP-아군핸드수);max=6;non_light_soul_max=3 | instant | medium | 영광의기사; 생성 유소울이 모두 빛소울이 아니면 최대 데미지 3으로 제한

### X07100 | 페델로프 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 기사의귀감 / AP 1이상 공격시, 아군 생성 유소울이 모두 금속소울이 아닐 경우 데스 상태가 1턴간 부여된 전투마를 다음 위치에 소환하고 아군 생성 유소울이 모두 금속소울일 경우 데스 상태가 없는 전투마를 다음 위치에 소환, 방어 유닛과 AP가 일치하는 경우 소환되는 전투마에 철제안장을 장착한다. / ▶ 해당 능력은 유닛 카드 고유능력이므로 복사의 대상이 되지 않습니다.
- 특수기술: 기사의귀감
- 현재 줄(검토 대상):
  - r1 | 아군 생성 유소울이 모두 금속소울이 아닐 경우 데스 상태가 1턴간 부여된 전투마를 다음 위치에 소환 | on_attack | AP 1 이상; 생성 유소울이 모두 금속소울이 아님 | ∅ | next_ally_field_unit | create_card | card=전투마;status=데스;n_turns=1;position=next | instant | medium | 기사의귀감; 다음 위치 소환
  - r2 | 아군 생성 유소울이 모두 금속소울일 경우 데스 상태가 없는 전투마를 다음 위치에 소환 | on_attack | AP 1 이상; 생성 유소울이 모두 금속소울 | ∅ | next_ally_field_unit | create_card | card=전투마;position=next | instant | medium | 기사의귀감; 다음 위치 소환
  - r3 | 방어 유닛과 AP가 일치하는 경우 소환되는 전투마에 철제안장을 장착한다 | on_attack | AP 1 이상; 방어 유닛 AP = 전투마 AP | ∅ | next_ally_field_unit | equip_card | card=철제안장 | instant | medium | 기사의귀감; 전투마 소환 후 장착

### X07101 | 할레할레 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 복사공격 / AP 1이상 공격시, 자신을 상대 유닛으로 교체 / ※복사시 특이사항 / 상대유닛의 코인으로 변화된 능력치와 변경시킨 레벨은 적용되지 않습니다. / 다만 아이템으로 오른 능력치나 이미 부여된 상태는 가지고 오고 아이템수치는 즉시 적용, 상태는 바로 활성화가 되지 않아 다음턴 소울코스트에서 적용됩니다.
- 특수기술: 복사공격
- 현재 줄(검토 대상):
  - r1 | 자신을 상대 유닛으로 교체 | on_attack | AP ≥ 1 | ∅ | self | transform_card | card=상대 유닛 | instant | medium | 복사공격; 상대 유닛의 코인 변환 능력치·변경 레벨은 복사하지 않음; 아이템 수치는 즉시 적용, 복사 상태는 다음 턴 소울코스트에서 활성화

### X07108 | 리자드수험생 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 연합공격 / AP 1이상으로 공격시, 아군 필드내 자신과 동일한 능력의 유닛수만큼 AP에추가데미지. / 상성카드 : 수험생의거울 / 상성효과 : HP+2
- 특수기술: 연합공격
- 현재 줄(검토 대상):
  - r1 | 아군 필드내 자신과 동일한 능력의 유닛수만큼 AP에추가데미지 | on_attack | AP ≥ 1 | ∅ | opponent | add_bonus_damage | count=동일 능력 아군 필드 유닛 수 | this_attack | high | 연합공격
  - r2 | HP+2 | passive | ∅ | ∅ | self | modify_stats | hp=+2 | while_on_field | medium | 상성효과; 수험생의거울

### X07109 | 지옥의전령 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 방어무시 : 상대의 DP를 무시하고 HP를 직접공격한다. / ☆ 상성효과 : 지옥의전령 → 불지옥의천사 : AP/HP+2, DC-1. / ☆ 상성카드 : 불지옥의천사.
- 특수기술: 방어무시
- 현재 줄(검토 대상):
  - r1 | 상대의 DP를 무시하고 HP를 직접공격한다 | on_attack | ∅ | ∅ | opponent | ignore_dp | ∅ | this_attack | high | 방어무시
  - r2 | AP/HP+2 | passive | ∅ | ∅ | opponent | modify_stats | ap=+2;hp=+2 | while_on_field | low | 상성 방향 화살표 도착 카드 불지옥의천사가 효과 대상; 실제 적용 대상 주체는 재검수 필요
  - r3 | DC-1 | passive | ∅ | ∅ | opponent | other | dc=-1 | while_on_field | low | 상성효과의 DC 의미 및 적용 대상 미확정

### X07110 | 리자드대학생 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 비법전수 / AP 1이상 공격시, 자신 핸드 카드수와 유닛 코인 뜬 수 같으면 아군 필드에 수험생 카드중 1 소환. / 상성카드 : 수험생의거울 / 해당 유닛은 1차강화능력을 가지고 있습니다. / ★ 1차 강화능력 : 핸드에서 소각장으로 버릴 경우 사용가능한 무소울 1을 생성합니다.
- 특수기술: 비법전수
- 현재 줄(검토 대상):
  - r1 | 아군 필드에 수험생 카드중 1 소환 | on_attack | AP ≥ 1; 자신 핸드 카드 수 = 유닛 코인 뜬 수 | ∅ | ally_empty_slot | create_card | card=수험생 계열 카드 1;count=1 | instant | medium | 비법전수; 카드 선택 규칙 미확정
  - r2 | 핸드에서 소각장으로 버릴 경우 사용가능한 무소울 1을 생성 | on_discard | 1차 강화 카드 | ∅ | own_player | generate_soul | soul=무소울;count=1;usable=true | instant | high | 1차 강화능력
