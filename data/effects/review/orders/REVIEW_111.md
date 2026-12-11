# REVIEW_111 — 효과 57개 재검수 (X06799 ~ X06881, 종류: 유닛)

이 작업은 **이미 만들어진 효과 표를 원문과 다시 대조해 틀린 곳을 찾는 일**이다. 새로 분류하는 일이 아니다. 이전 맥락은 없다고 생각하고 아래 순서를 **번호대로** 따른다.

## 순서
1. **`data/effects/review/REVIEW_RULES.md`를 끝까지 읽는다.** 판정 기준·오류 유형·출력 형식이 거기 있다. (읽지 않고 시작하면 결과를 쓸 수 없다.)
2. **`data/effects/orders/LITE_RULES.md`를 끝까지 읽는다.** 허용 값(trigger/target/operation/duration)과 확정 규칙이 거기 있다.
3. 이 파일 아래의 ID 블록을 **위에서부터 하나씩** 읽는다. 블록마다 REVIEW_RULES 3장의 순서(원문 조각 나누기 → 조각마다 대응 줄 찾기 → 줄 점검 → 판정)를 **실제로 수행**한다. 코드·키워드 검색으로 자동 판정하지 않는다.
4. ID마다 판정 한 줄을 `data/effects/review/results/REVIEW_111_verdict.csv`에 쓴다 (OK / FIX / ASK).
5. FIX인 ID는 **그 ID의 줄 전체를 고친 버전**으로 `data/effects/review/results/REVIEW_111_fixrows.csv`에 쓴다 (12열 표준 형식, REVIEW_RULES 6장).
6. 제출 전에 REVIEW_RULES 8장의 자체 점검을 한다.
7. `data/effects/PROGRESS.md` 맨 아래에 한 줄 추가하고, 작업 브랜치 `chatgpt-workspace`에만 저장한다(`main`은 읽기 전용). 그다음 **멈추고** 보고한다. 다음 주문서는 사용자가 지시할 때만 시작한다.

- 결과 파일 1: `data/effects/review/results/REVIEW_111_verdict.csv`
- 결과 파일 2: `data/effects/review/results/REVIEW_111_fixrows.csv` (FIX가 하나도 없으면 헤더만 있는 파일)
- 보고 형식(한 줄): `REVIEW_111 완료. ID 57/57, OK a / FIX b / ASK c, 불확실: X0….`
- 이 파일에 있는 ID만 다룬다. 다른 ID·다른 파일의 내용을 가져와 섞지 않는다.

## 줄 표기법
현재 줄은 `r번호 | source_span | trigger | condition | cost | target | operation | value | duration | confidence | note` 순서다. `∅`는 빈칸이다. 원문의 `/`는 카드 위 줄바꿈 자리이므로 문장을 이어서 읽는다.

---

### X06799 | 이모탈트리 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 랜드이모탈 / 자신 파괴시, 아군 핸드 지형 1을 자기 자신으로 교체. / ▶ 상대방의 공격을 받기 전 상태로 인한 데미지 처리로 HP가 0이하가 될 경우에는 재생성불가. / 상성카드 : 네잎클로버
- 특수기술: 랜드이모탈
- 현재 줄(검토 대상):
  - r1 | 자신 파괴시, 아군 핸드 지형 1을 자기 자신으로 교체 | on_destroy | 자신 파괴시 | ∅ | ally_hand_card_one | transform_card | 지형 1장을 자기 자신으로 교체 | instant | medium | 복합·대상 선택
  - r2 | 상대방의 공격을 받기 전 상태로 인한 데미지 처리로 HP가 0이하가 될 경우에는 재생성불가 | other | 상태 데미지로 HP가 0 이하가 된 경우 | ∅ | self | none | ∅ | instant | low | 재생성 불가 조건 문구; 독립 효과 아님

### X06800 | 리크리에이터 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 리크리에이트 / AP 1 이상으로 공격시 아군 소각장 맨 위 아이템 1을 자신에게 장착한다. / ▶ 소각장에 위치한 아이템을 원래의 능력치로 이용합니다.(기호제외)
- 특수기술: 리크리에이트
- 현재 줄(검토 대상):
  - r1 | AP 1 이상으로 공격시 아군 소각장 맨 위 아이템 1을 자신에게 장착한다 | on_attack | AP 1 이상 | ∅ | self | equip_card | 아군 소각장 맨 위 아이템 1장 | instant | medium | 복합·장착
  - r2 | 소각장에 위치한 아이템을 원래의 능력치로 이용합니다.(기호제외) | passive | 소각장 아이템 장착시 | ∅ | equipped_unit | other | 원래 능력치 사용(기호 제외) | while_equipped | medium | 복합·기호 제외

### X06802 | 데스마스크 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: ☆ 상성효과 : 데스마스크 → 데스솔콜렉터N : AP/HP+2, HC-1. / ☆ 상성카드 : 데스솔콜렉터N.
- 특수기술: 일반공격
- 현재 줄(검토 대상):
  - r1 | AP/HP+2 | passive | 상성카드=데스솔콜렉터N | ∅ | self | modify_stats | AP=+2;HP=+2 | while_on_field | medium | 복합·상성
  - r2 | HC-1 | passive | 상성카드=데스솔콜렉터N | ∅ | self | modify_coin | hp_coin=-1 | while_on_field | medium | 상성

### X06803 | 콥스웜 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 관통공격 : AP1 이상으로 공격시 상대의 DP도 깎는다. / ☆ 상성효과 : 코인률-20%. / ☆ 상성카드 : 두꺼비진액.
- 특수기술: 관통공격
- 현재 줄(검토 대상):
  - r1 | AP1 이상으로 공격시 상대의 DP도 깎는다 | on_attack | AP1 이상 | ∅ | opponent | pierce_dp | ∅ | this_attack | high | ∅
  - r2 | 코인률-20% | passive | 상성카드=두꺼비진액 | ∅ | self | modify_coin | coin_probability=-20% | while_on_field | medium | 상성

### X06805 | 데블트리 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 흡혈공격 / AP1 이상으로 공격시 상대에게 준 HP 데미지의 50%를(올림) 자신의 HP에 더한다. / 상성카드 : 네잎클로버
- 특수기술: 흡혈공격
- 현재 줄(검토 대상):
  - r1 | AP1 이상으로 공격시 상대에게 준 HP 데미지의 50%를(올림) 자신의 HP에 더한다 | on_attack | AP1 이상 | ∅ | self | modify_stats | HP=상대에게 준 HP 데미지의 50%(올림) | this_attack | medium | 복합·흡혈
  - r2 | 상성카드 : 네잎클로버 | passive | ∅ | ∅ | equipped_unit | none | ∅ | instant | high | 효과 없음/안내

### X06807 | 레푸쉬 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: ★ 방어이용 : AP 1 이상으로 공격시 상대의 DP를 자신의 AP에 더해 HP를 직접 공격한다.▶ 상성효과 :.불꽃의인도자 → 레푸쉬 : AP/HP+2.레푸쉬 → 불꽃의인도자 : AP/HP+1
- 특수기술: 방어이용
- 현재 줄(검토 대상):
  - r1 | AP 1 이상으로 공격시 상대의 DP를 자신의 AP에 더해 HP를 직접 공격한다 | on_attack | AP 1 이상 | ∅ | opponent | ignore_dp | 자신 AP에 상대 DP를 더해 HP 직접 공격 | this_attack | medium | 복합·방어이용
  - r2 | AP/HP+2 | passive | 불꽃의인도자와 레푸쉬 상성 | ∅ | self | modify_stats | AP=+2;HP=+2 | while_on_field | medium | 복합·방향
  - r3 | AP/HP+1 | passive | 레푸쉬와 불꽃의인도자 상성 | ∅ | self | modify_stats | AP=+1;HP=+1 | while_on_field | medium | 복합·방향

### X06808 | 지니스 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 지니스옷장착 - 적1 파괴시 자신에게 지니스의옷 장착. / ▶ 소환시 하급행운 상태가 3턴간 부여됩니다. / ★ 하급행운 상태 : 코인 확률 20% 증가 / ☆ 상성카드 : 미라쥐지니. / ☆ 상성효과 : 코인확률 +10%.
- 특수기술: 지니스옷장착/지니스의옷
- 현재 줄(검토 대상):
  - r1 | 적1 파괴시 자신에게 지니스의옷 장착 | on_destroy | 적 1 파괴시 | ∅ | self | equip_card | 지니스의옷 | instant | high | ∅
  - r2 | 소환시 하급행운 상태가 3턴간 부여됩니다 | on_summon | ∅ | ∅ | self | apply_status | 하급행운 | n_turns:3 | high | ∅
  - r3 | 코인 확률 20% 증가 | passive | 하급행운 상태 | ∅ | self | modify_coin | coin_probability=+20% | n_turns:3 | medium | 상태 효과
  - r4 | 코인확률 +10% | passive | 상성카드=미라쥐지니 | ∅ | self | modify_coin | coin_probability=+10% | while_on_field | medium | 상성

### X06809 | 데몬스네이크 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 연속공격 / AP1 이상으로 공격시 AP 1 감소후 x2 의 AP로 공격한다. / 상성카드 : 히드라의혀
- 특수기술: 연속공격
- 현재 줄(검토 대상):
  - r1 | AP1 이상으로 공격시 AP 1 감소후 x2 의 AP로 공격한다 | on_attack | AP1 이상 | ∅ | self | modify_stats | AP=-1 후 공격 AP×2 | this_attack | medium | 복합·연속공격

### X06810 | 매지컬트리 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 희생공격 / AP1 이상으로 공격시 자신의 HP=1, 감소한만큼 다음 아군의 AP,HP에 더한다. / 상성카드 : 네잎클로버
- 특수기술: 희생공격
- 현재 줄(검토 대상):
  - r1 | AP1 이상으로 공격시 자신의 HP=1 | on_attack | AP1 이상 | ∅ | self | set_stats | HP=1 | this_attack | medium | 복합·희생공격
  - r2 | 감소한만큼 다음 아군의 AP,HP에 더한다 | on_attack | AP1 이상 | ∅ | next_ally_field_unit | modify_stats | AP/HP=감소한 HP만큼 증가 | n_turns:1 | medium | 복합·다음 아군

### X06813 | 검은수인족 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 방어무시 : 상대의 DP를 무시하고 HP를 직접공격한다. / ▶ 듀얼 유닛과 아이템 카드는 핸드에서 소각장으로 버릴 경우 자신의 소환 소울에 구성된 유소울이 속성별로 각각 1씩 생성됩니다.
- 특수기술: 방어무시
- 현재 줄(검토 대상):
  - r1 | 상대의 DP를 무시하고 HP를 직접공격한다 | on_attack | ∅ | ∅ | opponent | ignore_dp | ∅ | this_attack | high | ∅
  - r2 | 듀얼 유닛과 아이템 카드는 핸드에서 소각장으로 버릴 경우 자신의 소환 소울에 구성된 유소울이 속성별로 각각 1씩 생성됩니다 | on_discard | 듀얼 유닛 또는 아이템 카드를 핸드에서 소각장으로 버릴 경우 | ∅ | own_player | generate_soul | 소환 소울 구성 속성별 유소울 +1 | instant | medium | 복합

### X06814 | 아머제브라 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 돌진공격 : 상대를 공격시 자신의 AP에 DP를 더해 공격. / ▶ 듀얼 유닛과 아이템 카드는 핸드에서 소각장으로 버릴 경우 자신의 소환 소울에 구성된 유소울이 속성별로 각각 1씩 생성됩니다.
- 특수기술: 돌진공격
- 현재 줄(검토 대상):
  - r1 | 상대를 공격시 자신의 AP에 DP를 더해 공격 | on_attack | ∅ | ∅ | self | add_bonus_damage | 자신 DP만큼 추가 | this_attack | high | ∅
  - r2 | 듀얼 유닛과 아이템 카드는 핸드에서 소각장으로 버릴 경우 자신의 소환 소울에 구성된 유소울이 속성별로 각각 1씩 생성됩니다 | on_discard | 듀얼 유닛 또는 아이템 카드를 핸드에서 소각장으로 버릴 경우 | ∅ | own_player | generate_soul | 소환 소울 구성 속성별 유소울 +1 | instant | medium | 복합

### X06815 | 유동석거인 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 기술봉쇄 : AP1 이상 공격시 상대의 특수기술을 일반공격기술로 변경한다. / ▶ 듀얼 유닛과 아이템 카드는 핸드에서 소각장으로 버릴 경우 자신의 소환 소울에 구성된 유소울이 속성별로 각각 1씩 생성됩니다.
- 특수기술: 기술봉쇄
- 현재 줄(검토 대상):
  - r1 | AP1 이상 공격시 상대의 특수기술을 일반공격기술로 변경한다 | on_attack | AP1 이상 | ∅ | opponent | replace_skill | 특수기술을 일반공격기술로 변경 | n_turns:1 | high | ∅
  - r2 | 듀얼 유닛과 아이템 카드는 핸드에서 소각장으로 버릴 경우 자신의 소환 소울에 구성된 유소울이 속성별로 각각 1씩 생성됩니다 | on_discard | 듀얼 유닛 또는 아이템 카드를 핸드에서 소각장으로 버릴 경우 | ∅ | own_player | generate_soul | 소환 소울 구성 속성별 유소울 +1 | instant | medium | 복합

### X06816 | 샤이닝머메 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 매료공격 : 공격시 상대에게 데미지를 주지 못한 경우에 상대 AP=0 / ▶ 듀얼 유닛과 아이템 카드는 핸드에서 소각장으로 버릴 경우 자신의 소환 소울에 구성된 유소울이 속성별로 각각 1씩 생성됩니다.
- 특수기술: 매료공격
- 현재 줄(검토 대상):
  - r1 | 공격시 상대에게 데미지를 주지 못한 경우에 상대 AP=0 | on_attack | 상대에게 데미지를 주지 못한 경우 | ∅ | opponent | set_attack_power | AP=0 | n_turns:1 | high | ∅
  - r2 | 듀얼 유닛과 아이템 카드는 핸드에서 소각장으로 버릴 경우 자신의 소환 소울에 구성된 유소울이 속성별로 각각 1씩 생성됩니다 | on_discard | 듀얼 유닛 또는 아이템 카드를 핸드에서 소각장으로 버릴 경우 | ∅ | own_player | generate_soul | 소환 소울 구성 속성별 유소울 +1 | instant | medium | 복합

### X06817 | 고블린자폭병 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 자폭공격 / 자신의 AP/DP/HP를 모두 더해서 공격한다. 공격후 소멸. / 상성카드 : 고블린토템
- 특수기술: 자폭공격
- 현재 줄(검토 대상):
  - r1 | 자신의 AP/DP/HP를 모두 더해서 공격한다 | on_attack | ∅ | ∅ | opponent | add_bonus_damage | AP+DP+HP 합산 공격 | this_attack | medium | 복합
  - r2 | 공격후 소멸 | on_attack | ∅ | ∅ | self | destroy | ∅ | instant | high | ∅
  - r3 | 상성카드 : 고블린토템 | passive | ∅ | ∅ | equipped_unit | none | ∅ | instant | high | 효과 없음/안내

### X06818 | 트리콜리언 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 관통공격 : AP1 이상으로 공격시 상대의 DP도 깎는다. / ☆ 상성효과 : AP/HP+1. / ☆ 상성카드 : 우니타기가스.
- 특수기술: 관통공격
- 현재 줄(검토 대상):
  - r1 | AP1 이상으로 공격시 상대의 DP도 깎는다 | on_attack | AP1 이상 | ∅ | opponent | pierce_dp | ∅ | this_attack | high | ∅
  - r2 | AP/HP+1 | passive | 상성카드=우니타기가스 | ∅ | self | modify_stats | AP=+1;HP=+1 | while_on_field | medium | 복합·상성

### X06819 | 트릭스터 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 조롱공격 : AP1 이상으로 공격시 상대의 HP=1, 감소한 HP가 AP에 더해진다. / ☆ 상성카드 : 엔젤릭아머. / ☆ 상성효과 : 아군 필드위 엔젤릭아머에게 AP/HP+1 효과를 받습니다.
- 특수기술: 조롱공격
- 현재 줄(검토 대상):
  - r1 | AP1 이상으로 공격시 상대의 HP=1 | on_attack | AP1 이상 | ∅ | opponent | set_stats | HP=1 | n_turns:1 | medium | 복합·조롱
  - r2 | 감소한 HP가 AP에 더해진다 | on_attack | AP1 이상 | ∅ | self | modify_stats | AP=감소한 HP만큼 증가 | this_attack | medium | 복합·조롱
  - r3 | 아군 필드위 엔젤릭아머에게 AP/HP+1 효과를 받습니다 | passive | 아군 필드에 엔젤릭아머 존재 | ∅ | self | modify_stats | AP=+1;HP=+1 | while_on_field | medium | 복합·상태 연동

### X06820 | 니뮤 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 방어이용 : AP1 이상으로 공격시 상대의 DP를 자신의 AP에 더해 HP를 직접 공격한다. / ☆ 상성효과 : / 니뮤 → 태양의정령N : AP/HP+2, HC+2, / 태양의정령N → 니뮤 : AP/HP+2, AC+2. / ☆ 상성카드 : 태양의정령N.
- 특수기술: 방어이용
- 현재 줄(검토 대상):
  - r1 | AP1 이상으로 공격시 상대의 DP를 자신의 AP에 더해 HP를 직접 공격한다 | on_attack | AP1 이상 | ∅ | opponent | ignore_dp | 자신 AP에 상대 DP를 더해 HP 직접 공격 | this_attack | medium | 복합
  - r2 | AP/HP+2, HC+2 | passive | 니뮤와 태양의정령N 상성 | ∅ | self | modify_stats | AP=+2;HP=+2 | while_on_field | medium | 복합·상성
  - r3 | HC+2 | passive | 니뮤와 태양의정령N 상성 | ∅ | self | modify_coin | hp_coin=+2 | while_on_field | medium | 상성
  - r4 | AP/HP+2, AC+2 | passive | 태양의정령N과 니뮤 상성 | ∅ | self | modify_stats | AP=+2;HP=+2 | while_on_field | medium | 복합·방향
  - r5 | AC+2 | passive | 태양의정령N과 니뮤 상성 | ∅ | self | modify_coin | ap_coin=+2 | while_on_field | medium | 상성

### X06822 | 다크스켈톤 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 저주공격 : AP1 이상으로 공격시 상대 AP-2 , DP-2. / ☆ 상성효과 : AP+1. / ☆ 상성카드 : 스켈톤몸통. / ▶ 1차 강화 유닛 특징 : 1차 강화 카드는 핸드에서 소각장으로 버릴 경우 사용가능한 무소울 1을 생성합니다.
- 특수기술: 저주공격
- 현재 줄(검토 대상):
  - r1 | AP1 이상으로 공격시 상대 AP-2 , DP-2 | on_attack | AP1 이상 | ∅ | opponent | modify_stats | AP=-2;DP=-2 | n_turns:1 | medium | 복합
  - r2 | AP+1 | passive | 상성카드=스켈톤몸통 | ∅ | self | modify_stats | AP=+1 | while_on_field | medium | 상성
  - r3 | 1차 강화 카드는 핸드에서 소각장으로 버릴 경우 사용가능한 무소울 1을 생성합니다 | on_discard | 1차 강화 카드가 핸드에서 소각장으로 버려질 경우 | ∅ | own_player | generate_soul | 사용 가능한 무소울 +1 | instant | high | ∅

### X06823 | 혼스피릿 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 방패파괴 : AP1 이상으로 공격시 상대의 DP=0. / ☆ 상성효과 : 코인률+5%. / ☆ 상성카드 : 유령향로. / ▶ 1차 강화 유닛 특징 : 1차 강화 카드는 핸드에서 소각장으로 버릴 경우 사용가능한 무소울 1을 생성합니다.
- 특수기술: 방패파괴
- 현재 줄(검토 대상):
  - r1 | AP1 이상으로 공격시 상대의 DP=0 | on_attack | AP1 이상 | ∅ | opponent | set_stats | DP=0 | n_turns:1 | high | ∅
  - r2 | 코인률+5% | passive | 상성카드=유령향로 | ∅ | self | modify_coin | coin_probability=+5% | while_on_field | medium | 상성
  - r3 | 1차 강화 카드는 핸드에서 소각장으로 버릴 경우 사용가능한 무소울 1을 생성합니다 | on_discard | 1차 강화 카드가 핸드에서 소각장으로 버려질 경우 | ∅ | own_player | generate_soul | 사용 가능한 무소울 +1 | instant | high | ∅

### X06825 | 집시 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 공격복제 / AP1 이상으로 공격시 상대의 AP로 공격한다. / 상성카드 : 무도회가면 / 상성효과 : DP+1, +5% / 1차 강화 유닛 특징 / 1차 강화 카드는 핸드에서 소각장으로 버릴 경우 사용가능한 무소울 1을 생성합니다.
- 특수기술: 공격복제
- 현재 줄(검토 대상):
  - r1 | AP1 이상으로 공격시 상대의 AP로 공격한다 | on_attack | AP1 이상 | ∅ | opponent | other | 상대 AP를 사용해 공격 | this_attack | medium | 공격복제
  - r2 | DP+1, +5% | passive | 상성카드=무도회가면 | ∅ | self | modify_stats | DP=+1 | while_on_field | medium | 상성; +5%의 적용 항목 불명
  - r3 | 1차 강화 카드는 핸드에서 소각장으로 버릴 경우 사용가능한 무소울 1을 생성합니다 | on_discard | 1차 강화 카드가 핸드에서 소각장으로 버려질 경우 | ∅ | own_player | generate_soul | 사용 가능한 무소울 +1 | instant | high | ∅

### X06827 | 대신관 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 순화능력 / AP1 이상으로 공격시 상대 AP가 5 이상이면 공격 후 상대 AP/DP=0. / 1차 강화 유닛 특징 / 1차 강화 카드는 핸드에서 소각장으로 버릴 경우 사용가능한 무소울 1을 생성합니다.
- 특수기술: 순화능력
- 현재 줄(검토 대상):
  - r1 | AP1 이상으로 공격시 상대 AP가 5 이상이면 공격 후 상대 AP/DP=0 | on_attack | AP1 이상, 상대 AP가 5 이상 | ∅ | opponent | set_stats | AP=0;DP=0 | n_turns:1 | medium | 복합·조건부
  - r2 | 1차 강화 카드는 핸드에서 소각장으로 버릴 경우 사용가능한 무소울 1을 생성합니다 | on_discard | 1차 강화 카드가 핸드에서 소각장으로 버려질 경우 | ∅ | own_player | generate_soul | 사용 가능한 무소울 +1 | instant | high | ∅

### X06830 | 플레임와이엄 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 공포공격 : 자신보다 낮거나 같은 레벨을 공격시 자신의 AP+1. / ☆ 상성효과 : AP/HP+1. / ☆ 상성카드 : 라바라파이마.
- 특수기술: 공포공격
- 현재 줄(검토 대상):
  - r1 | 자신보다 낮거나 같은 레벨을 공격시 자신의 AP+1 | on_attack | 대상 레벨이 자신 이하 | ∅ | self | modify_stats | AP=+1 | this_attack | high | ∅
  - r2 | AP/HP+1 | passive | 상성카드=라바라파이마 | ∅ | self | modify_stats | AP=+1;HP=+1 | while_on_field | medium | 복합·상성

### X06831 | 맨티스라이더 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 장거리공격 : AP1 이상으로 공격시 상대에게 데미지를 주면 반격받지 않는다. / ☆ 상성효과 : AP+1. / ☆ 상성카드 : 야수반지, 그린맨의자켓.
- 특수기술: 장거리공격
- 현재 줄(검토 대상):
  - r1 | AP1 이상으로 공격시 상대에게 데미지를 주면 반격받지 않는다 | on_attack | AP1 이상, 상대에게 데미지를 주면 | ∅ | self | no_counterattack | ∅ | this_attack | high | ∅
  - r2 | AP+1 | passive | 상성카드=야수반지 또는 그린맨의자켓 | ∅ | self | modify_stats | AP=+1 | while_on_field | medium | 상성

### X06832 | 랜드노움 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 혼란공격 : AP1 이상으로 공격시 상대의 AP와 HP가 바뀐다. / ☆ 상성효과 : 랜드노움 → 브로큰노움N : AP/DP/HP+1, HC+1, 코인확률+10%. / ☆ 상성카드 : 브로큰노움N.
- 특수기술: 혼란공격
- 현재 줄(검토 대상):
  - r1 | AP1 이상으로 공격시 상대의 AP와 HP가 바뀐다 | on_attack | AP1 이상 | ∅ | opponent | swap_stats | AP↔HP | n_turns:1 | high | ∅
  - r2 | AP/DP/HP+1 | passive | 상성카드=브로큰노움N | ∅ | self | modify_stats | AP=+1;DP=+1;HP=+1 | while_on_field | medium | 복합·상성
  - r3 | HC+1 | passive | 상성카드=브로큰노움N | ∅ | self | modify_coin | hp_coin=+1 | while_on_field | medium | 상성
  - r4 | 코인확률+10% | passive | 상성카드=브로큰노움N | ∅ | self | modify_coin | coin_probability=+10% | while_on_field | medium | 상성

### X06833 | 프리즘드래곤 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 무지개솔변환 / 방어시, 아군 다음턴 모든 속성 유소울 1개씩 추가 생성. / 듀얼 유닛과 아이템 카드는 핸드에서 소각장으로 버릴 경우 자신의 소환 소울에 구성된 유소울이 속성별로 각각 1씩 생성됩니다.
- 특수기술: 무지개솔변환
- 현재 줄(검토 대상):
  - r1 | 방어시, 아군 다음턴 모든 속성 유소울 1개씩 추가 생성 | on_defend | ∅ | ∅ | own_player | generate_soul | 모든 속성 유소울 각 +1 | n_turns:1 | high | ∅
  - r2 | 듀얼 유닛과 아이템 카드는 핸드에서 소각장으로 버릴 경우 자신의 소환 소울에 구성된 유소울이 속성별로 각각 1씩 생성됩니다 | on_discard | 듀얼 유닛 또는 아이템 카드를 핸드에서 소각장으로 버릴 경우 | ∅ | own_player | generate_soul | 소환 소울 구성 속성별 유소울 +1 | instant | medium | 복합

### X06834 | 자이언트그릭 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 야수조련 / AP1 이상으로 공격시 상대가 야수면 상대는 AP,DP=0. / 상성카드 : 갑각충방패 / 1차 강화 유닛 특징 / 1차 강화 카드는 핸드에서 소각장으로 버릴 경우 사용가능한 무소울 1을 생성합니다.
- 특수기술: 야수조련
- 현재 줄(검토 대상):
  - r1 | AP1 이상으로 공격시 상대가 야수면 상대는 AP,DP=0 | on_attack | AP1 이상, 상대가 야수 | ∅ | opponent | set_stats | AP=0;DP=0 | n_turns:1 | medium | 복합·조건
  - r2 | 상성카드 : 갑각충방패 | passive | ∅ | ∅ | equipped_unit | none | ∅ | instant | high | 효과 없음/안내
  - r3 | 1차 강화 카드는 핸드에서 소각장으로 버릴 경우 사용가능한 무소울 1을 생성합니다 | on_discard | 1차 강화 카드가 핸드에서 소각장으로 버려질 경우 | ∅ | own_player | generate_soul | 사용 가능한 무소울 +1 | instant | high | ∅

### X06837 | 드루이드리더 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 야수조련 / AP1 이상으로 공격시 상대가 야수면 상대는 AP,DP=0. / 1차 강화 유닛 특징 / 1차 강화 카드는 핸드에서 소각장으로 버릴 경우 사용가능한 무소울 1을 생성합니다.
- 특수기술: 야수조련
- 현재 줄(검토 대상):
  - r1 | AP1 이상으로 공격시 상대가 야수면 상대는 AP,DP=0 | on_attack | AP1 이상, 상대가 야수 | ∅ | opponent | set_stats | AP=0;DP=0 | n_turns:1 | medium | 복합·조건
  - r2 | 1차 강화 카드는 핸드에서 소각장으로 버릴 경우 사용가능한 무소울 1을 생성합니다 | on_discard | 1차 강화 카드가 핸드에서 소각장으로 버려질 경우 | ∅ | own_player | generate_soul | 사용 가능한 무소울 +1 | instant | high | ∅

### X06838 | 스톤홀더 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 약화공격 / AP1 이상으로 공격시 상대는 AP-1 , DP-1. / 상성카드 : 엔션트스크롤 / 1차 강화 유닛 특징 / 1차 강화 카드는 핸드에서 소각장으로 버릴 경우 사용가능한 무소울 1을 생성합니다.
- 특수기술: 약화공격
- 현재 줄(검토 대상):
  - r1 | AP1 이상으로 공격시 상대는 AP-1 , DP-1 | on_attack | AP1 이상 | ∅ | opponent | modify_stats | AP=-1;DP=-1 | n_turns:1 | medium | 복합
  - r2 | 상성카드 : 엔션트스크롤 | passive | ∅ | ∅ | equipped_unit | none | ∅ | instant | high | 효과 없음/안내
  - r3 | 1차 강화 카드는 핸드에서 소각장으로 버릴 경우 사용가능한 무소울 1을 생성합니다 | on_discard | 1차 강화 카드가 핸드에서 소각장으로 버려질 경우 | ∅ | own_player | generate_soul | 사용 가능한 무소울 +1 | instant | high | ∅

### X06839 | 카디널 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 희생공격 / AP1 이상으로 공격시 자신의 HP=1, 감소한만큼 다음 아군의 AP,HP에 더한다. / 1차 강화 유닛 특징 / 1차 강화 카드는 핸드에서 소각장으로 버릴 경우 사용가능한 무소울 1을 생성합니다.
- 특수기술: 희생공격
- 현재 줄(검토 대상):
  - r1 | AP1 이상으로 공격시 자신의 HP=1 | on_attack | AP1 이상 | ∅ | self | set_stats | HP=1 | this_attack | medium | 희생공격
  - r2 | 감소한만큼 다음 아군의 AP,HP에 더한다 | on_attack | AP1 이상 | ∅ | next_ally_field_unit | modify_stats | AP/HP=감소한 HP만큼 증가 | n_turns:1 | medium | 복합·다음 아군
  - r3 | 1차 강화 카드는 핸드에서 소각장으로 버릴 경우 사용가능한 무소울 1을 생성합니다 | on_discard | 1차 강화 카드가 핸드에서 소각장으로 버려질 경우 | ∅ | own_player | generate_soul | 사용 가능한 무소울 +1 | instant | high | ∅

### X06842 | 크루스닉 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 용맹공격 : 자신보다 높거나 같은 레벨을 공격시 자신의 AP+1. / ☆ 상성효과 : AP/HP+1. / ☆ 상성카드 : 대장장이.
- 특수기술: 용맹공격
- 현재 줄(검토 대상):
  - r1 | 자신보다 높거나 같은 레벨을 공격시 자신의 AP+1 | on_attack | 대상 레벨이 자신 이상 | ∅ | self | modify_stats | AP=+1 | this_attack | high | ∅
  - r2 | AP/HP+1 | passive | 상성카드=대장장이 | ∅ | self | modify_stats | AP=+1;HP=+1 | while_on_field | medium | 복합·상성

### X06843 | 화이트와이엄 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: ☆ 상성효과 : AP+1 : 천도복숭아 / HP+1 : 황금사과. / ☆ 상성카드 : 천도복숭아, 황금사과.
- 특수기술: 일반공격
- 현재 줄(검토 대상):
  - r1 | AP+1 | passive | 상성카드=천도복숭아 | ∅ | self | modify_stats | AP=+1 | while_on_field | medium | 상성
  - r2 | HP+1 | passive | 상성카드=황금사과 | ∅ | self | modify_stats | HP=+1 | while_on_field | medium | 상성

### X06847 | 비스트마스터 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 네추럴서먼 / 적1 파괴시, 해당 유닛 레벨 이하인 아군 핸드유닛1을 복사하여 아군 필드 맨 뒤에 소환.
- 특수기술: 네추럴서먼
- 현재 줄(검토 대상):
  - r1 | 적1 파괴시, 해당 유닛 레벨 이하인 아군 핸드유닛1을 복사하여 아군 필드 맨 뒤에 소환 | on_destroy | 적 1 파괴시, 대상 유닛 레벨 이하인 아군 핸드 유닛 존재 | ∅ | ally_empty_slot | create_card | 조건 충족 아군 핸드 유닛 복사 1장, 맨 뒤 | instant | medium | 복합·맨 뒤

### X06849 | 어스드래곤 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 어스브레스 : 자신파괴시, 아군 적군 LP + 대지속성 지형 절반(올림)만큼 적 유닛 1부터 방체 단계별 데미지 (최대 15). / ▶ 스킬 발동 후 LP감소 없음. / ▶ 배틀 필드 유닛은 데미지 대상 제외
- 특수기술: 어스브레스
- 현재 줄(검토 대상):
  - r1 | 자신파괴시, 아군 적군 LP + 대지속성 지형 절반(올림)만큼 적 유닛 1부터 방체 단계별 데미지 (최대 15) | on_destroy | 자신 파괴시 | ∅ | enemy_field_unit_1 | deal_damage | 아군·적군 LP와 대지속성 지형 수 절반(올림) 산식, 최대 15 | instant | low | 복합·산식/범위 불명확
  - r2 | 스킬 발동 후 LP감소 없음 | other | ∅ | ∅ | game | none | ∅ | instant | high | LP 감소 없음은 안내
  - r3 | 배틀 필드 유닛은 데미지 대상 제외 | other | ∅ | ∅ | game | none | ∅ | instant | high | 대상 제외 조건 안내

### X06850 | 메시아 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 솔블래스트 / AP 1이상으로 공격시 남은 무소울로 적군 다음 유닛 1에게 물리 데미지. 남은 소울 소각.
- 특수기술: 솔블래스트
- 현재 줄(검토 대상):
  - r1 | AP 1이상으로 공격시 남은 무소울로 적군 다음 유닛 1에게 물리 데미지 | on_attack | AP 1이상 | ∅ | next_enemy_field_unit | deal_damage | 남은 무소울 수치만큼 물리데미지 | instant | medium | 복합·남은 자원 연동
  - r2 | 남은 소울 소각 | on_attack | AP 1이상 | ∅ | own_player | remove_soul | 남은 소울 | instant | medium | 복합·소울 소각

### X06851 | 스켈톤커맨더 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: ☆ 상성효과 : AP+1. / ☆ 상성카드 : 스켈톤몸통. / ▶ 2차 강화 유닛 특징 : 2차 강화 카드가 필드에 있으면 다음턴 부터 일반지형과 같이 무소울1 유소울1을 생성합니다(지형과 같은 기능).
- 특수기술: 일반공격
- 현재 줄(검토 대상):
  - r1 | AP+1 | passive | 상성카드=스켈톤몸통 | ∅ | self | modify_stats | AP=+1 | while_on_field | medium | 상성
  - r2 | 2차 강화 카드가 필드에 있으면 다음턴 부터 일반지형과 같이 무소울1 유소울1을 생성합니다(지형과 같은 기능) | turn_start | 2차 강화 카드가 필드에 있으면 다음턴부터 | ∅ | own_player | generate_soul | 무소울 +1; 유소울 +1 | n_turns:1 | medium | 복합·지형과 같은 기능

### X06852 | 데몬하운드 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 상성카드 : 데몬의심장 / 2차 강화 유닛 특징 / 2차 강화 카드가 필드에 있으면 다음턴 부터 일반지형과 같이 무소울1 유소울1을 생성합니다.(지형과 같은 기능)
- 특수기술: 일반공격
- 현재 줄(검토 대상):
  - r1 | 상성카드 : 데몬의심장 | passive | ∅ | ∅ | equipped_unit | none | ∅ | instant | high | 효과 없음/안내
  - r2 | 2차 강화 카드가 필드에 있으면 다음턴 부터 일반지형과 같이 무소울1 유소울1을 생성합니다.(지형과 같은 기능) | turn_start | 2차 강화 카드가 필드에 있으면 다음턴부터 | ∅ | own_player | generate_soul | 무소울 +1; 유소울 +1 | n_turns:1 | medium | 복합·지형과 같은 기능

### X06854 | 리자드로드 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 상성카드 : 조개갑옷 / 2차 강화 유닛 특징 / 2차 강화 카드가 필드에 있으면 다음턴 부터 일반지형과 같이 무소울1 유소울1을 생성합니다.(지형과 같은 기능)
- 특수기술: 일반공격
- 현재 줄(검토 대상):
  - r1 | 상성카드 : 조개갑옷 | passive | ∅ | ∅ | equipped_unit | none | ∅ | instant | high | 효과 없음/안내
  - r2 | 2차 강화 카드가 필드에 있으면 다음턴 부터 일반지형과 같이 무소울1 유소울1을 생성합니다.(지형과 같은 기능) | turn_start | 2차 강화 카드가 필드에 있으면 다음턴부터 | ∅ | own_player | generate_soul | 무소울 +1; 유소울 +1 | n_turns:1 | medium | 복합

### X06856 | 댄싱퀸 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 연속공격 / AP1 이상으로 공격시 AP 1 감소후 x2 의 AP로 공격한다. / 상성카드 : 무도회가면 / 2차 강화 유닛 특징 / 2차 강화 카드가 필드에 있으면 다음턴 부터 일반지형과 같이 무소울1 유소울1을 생성합니다.(지형과 같은 기능)
- 특수기술: 연속공격
- 현재 줄(검토 대상):
  - r1 | AP1 이상으로 공격시 AP 1 감소후 x2 의 AP로 공격한다 | on_attack | AP1 이상 | ∅ | self | modify_stats | AP=-1 후 공격 AP×2 | this_attack | medium | 복합·연속공격
  - r2 | 상성카드 : 무도회가면 | passive | ∅ | ∅ | equipped_unit | none | ∅ | instant | high | 효과 없음/안내
  - r3 | 2차 강화 카드가 필드에 있으면 다음턴 부터 일반지형과 같이 무소울1 유소울1을 생성합니다.(지형과 같은 기능) | turn_start | 2차 강화 카드가 필드에 있으면 다음턴부터 | ∅ | own_player | generate_soul | 무소울 +1; 유소울 +1 | n_turns:1 | medium | 복합

### X06857 | 노블프리스트 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 순화능력 / AP1 이상으로 공격시 상대 AP가 5 이상이면 공격 후 상대 AP/DP=0. / 상성카드 : 성배 / 2차 강화 유닛 특징 / 2차 강화 카드가 필드에 있으면 다음턴 부터 일반지형과 같이 무소울1 유소울1을 생성합니다.(지형과 같은 기능)
- 특수기술: 순화능력
- 현재 줄(검토 대상):
  - r1 | 2차 강화 유닛 특징 / 2차 강화 카드가 필드에 있으면 다음턴 부터 일반지형과 같이 무소울1 유소울1을 생성합니다.(지형과 같은 기능) | turn_start | 2차 강화 카드가 필드에 존재; 다음 턴부터 | ∅ | own_player | generate_soul | ncs_soul=+1;elemental_soul=+1 | while_on_field | medium | 2차 강화 유닛 공통 특징; 지형처럼 매 턴 생성

### X06859 | 지주 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 무기봉쇄 / AP1 이상으로 공격시 상대가 장비면 상대는 AP,DP=0 이 된다. / 1차 강화 유닛 특징 / 1차 강화 카드는 핸드에서 소각장으로 버릴 경우 사용가능한 무소울 1을 생성합니다.
- 특수기술: 무기봉쇄
- 현재 줄(검토 대상):
  - r1 | AP1 이상으로 공격시 상대가 장비면 상대는 AP,DP=0 이 된다 | on_attack | AP1 이상, 상대가 장비 | ∅ | opponent | set_stats | AP=0;DP=0 | n_turns:1 | medium | 복합·조건
  - r2 | 1차 강화 카드는 핸드에서 소각장으로 버릴 경우 사용가능한 무소울 1을 생성합니다 | on_discard | 1차 강화 카드가 핸드에서 소각장으로 버려질 경우 | ∅ | own_player | generate_soul | 사용 가능한 무소울 +1 | instant | high | ∅

### X06861 | 그리튼좀비 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 약화공격 / AP1 이상으로 공격시 상대는 AP-1 , DP-1. / 2차 강화 유닛 특징 / 2차 강화 카드가 필드에 있으면 다음턴 부터 일반지형과 같이 무소울1 유소울1을 생성합니다.(지형과 같은 기능)
- 특수기술: 약화공격
- 현재 줄(검토 대상):
  - r1 | AP1 이상으로 공격시 상대는 AP-1 , DP-1 | on_attack | AP1 이상 | ∅ | opponent | modify_stats | AP=-1;DP=-1 | n_turns:1 | medium | 복합
  - r2 | 2차 강화 카드가 필드에 있으면 다음턴 부터 일반지형과 같이 무소울1 유소울1을 생성합니다.(지형과 같은 기능) | turn_start | 2차 강화 카드가 필드에 있으면 다음턴부터 | ∅ | own_player | generate_soul | 무소울 +1; 유소울 +1 | n_turns:1 | medium | 복합

### X06862 | 레전드페어리 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 주문봉쇄 / AP1 이상으로 공격시 상대가 마법이면 상대는 AP,DP=0 이 된다. / 2차 강화 유닛 특징 / 2차 강화 카드가 필드에 있으면 다음턴 부터 일반지형과 같이 무소울1 유소울1을 생성합니다.(지형과 같은 기능)
- 특수기술: 주문봉쇄
- 현재 줄(검토 대상):
  - r1 | AP1 이상으로 공격시 상대가 마법이면 상대는 AP,DP=0 이 된다 | on_attack | AP1 이상, 상대가 마법 | ∅ | opponent | set_stats | AP=0;DP=0 | n_turns:1 | medium | 복합·조건
  - r2 | 2차 강화 카드가 필드에 있으면 다음턴 부터 일반지형과 같이 무소울1 유소울1을 생성합니다.(지형과 같은 기능) | turn_start | 2차 강화 카드가 필드에 있으면 다음턴부터 | ∅ | own_player | generate_soul | 무소울 +1; 유소울 +1 | n_turns:1 | medium | 복합

### X06863 | 괴도 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 방어이용 / AP1 이상으로 공격시 상대의 DP를 자신의 AP에 더해 HP를 직접 공격한다. / 2차 강화 유닛 특징 / 2차 강화 카드가 필드에 있으면 다음턴 부터 일반지형과 같이 무소울1 유소울1을 생성합니다.(지형과 같은 기능)
- 특수기술: 방어이용
- 현재 줄(검토 대상):
  - r1 | AP1 이상으로 공격시 상대의 DP를 자신의 AP에 더해 HP를 직접 공격한다 | on_attack | AP1 이상 | ∅ | opponent | ignore_dp | 자신 AP에 상대 DP를 더해 HP 직접 공격 | this_attack | medium | 복합
  - r2 | 2차 강화 카드가 필드에 있으면 다음턴 부터 일반지형과 같이 무소울1 유소울1을 생성합니다.(지형과 같은 기능) | turn_start | 2차 강화 카드가 필드에 있으면 다음턴부터 | ∅ | own_player | generate_soul | 무소울 +1; 유소울 +1 | n_turns:1 | medium | 복합

### X06864 | 주교 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 순화능력 / AP1 이상으로 공격시 상대 AP가 5 이상이면 공격 후 상대 AP/DP=0. / 2차 강화 유닛 특징 / 2차 강화 카드가 필드에 있으면 다음턴 부터 일반지형과 같이 무소울1 유소울1을 생성합니다.(지형과 같은 기능)
- 특수기술: 순화능력
- 현재 줄(검토 대상):
  - r1 | AP1 이상으로 공격시 상대 AP가 5 이상이면 공격 후 상대 AP/DP=0 | on_attack | AP1 이상, 상대 AP가 5 이상 | ∅ | opponent | set_stats | AP=0;DP=0 | n_turns:1 | medium | 복합
  - r2 | 2차 강화 카드가 필드에 있으면 다음턴 부터 일반지형과 같이 무소울1 유소울1을 생성합니다.(지형과 같은 기능) | turn_start | 2차 강화 카드가 필드에 있으면 다음턴부터 | ∅ | own_player | generate_soul | 무소울 +1; 유소울 +1 | n_turns:1 | medium | 복합

### X06865 | 제라드 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: ☆ 상성효과 : HP+1 : 타워실드 / DP+1 : 브론즈마스크. / ☆ 상성카드 : 타워실드, 브론즈마스크.
- 특수기술: 일반공격
- 현재 줄(검토 대상):
  - r1 | HP+1 | passive | 상성카드=타워실드 | ∅ | self | modify_stats | HP=+1 | while_on_field | medium | 상성
  - r2 | DP+1 | passive | 상성카드=브론즈마스크 | ∅ | self | modify_stats | DP=+1 | while_on_field | medium | 상성

### X06866 | 크루세이더 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 용맹공격 : 자신보다 높거나 같은 레벨을 공격시 자신의 AP+1. / ☆ 상성효과 : DP+2. / ☆ 상성카드 : 성기사의천마.
- 특수기술: 용맹공격
- 현재 줄(검토 대상):
  - r1 | 자신보다 높거나 같은 레벨을 공격시 자신의 AP+1 | on_attack | 대상 레벨이 자신 이상 | ∅ | self | modify_stats | AP=+1 | this_attack | high | ∅
  - r2 | DP+2 | passive | 상성카드=성기사의천마 | ∅ | self | modify_stats | DP=+2 | while_on_field | medium | 상성

### X06871 | 정복자 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 공포공격 : 자신보다 낮거나 같은 레벨을 공격시 자신의 AP+1. / ☆ 상성효과 : / 정복자 → 워락커맨더N : DP+2, HP+3, AC-1, / 워락커맨더N → 정복자 : AP+4, HP+2. / ☆ 상성카드 : 워락커맨더N.
- 특수기술: 공포공격
- 현재 줄(검토 대상):
  - r1 | 자신보다 낮거나 같은 레벨을 공격시 자신의 AP+1 | on_attack | 대상 레벨이 자신 이하 | ∅ | self | modify_stats | AP=+1 | this_attack | high | ∅
  - r2 | DP+2, HP+3, AC-1 | passive | 상성카드=워락커맨더N | ∅ | self | modify_stats | DP=+2;HP=+3 | while_on_field | medium | 복합·상성
  - r3 | AC-1 | passive | 상성카드=워락커맨더N | ∅ | self | modify_coin | ap_coin=-1 | while_on_field | medium | 상성
  - r4 | AP+4, HP+2 | passive | 상성카드=정복자 | ∅ | self | modify_stats | AP=+4;HP=+2 | while_on_field | medium | 복합·상성 방향

### X06872 | 스프링드래곤 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 돌진공격 : 상대를 공격시 자신의 AP에 DP를 더해 공격. / ☆ 상성효과 : / 스프링드래곤 → 스톤아머N : AP/HP+2, C+1, / 스톤아머N → 스프링드래곤 : AP/HP+2, C+1. / ☆ 상성카드 : 스톤아머N.
- 특수기술: 돌진공격
- 현재 줄(검토 대상):
  - r1 | 상대를 공격시 자신의 AP에 DP를 더해 공격 | on_attack | ∅ | ∅ | self | add_bonus_damage | 자신 DP만큼 추가 | this_attack | high | ∅
  - r2 | AP/HP+2, C+1 | passive | 상성카드=스톤아머N | ∅ | self | modify_stats | AP=+2;HP=+2 | while_on_field | medium | 복합·상성
  - r3 | C+1 | passive | 상성카드=스톤아머N | ∅ | self | modify_coin | coin=+1 | while_on_field | medium | 상성
  - r4 | AP/HP+2, C+1 | passive | 상성카드=스프링드래곤 | ∅ | self | modify_stats | AP=+2;HP=+2 | while_on_field | medium | 복합·상성 방향
  - r5 | C+1 | passive | 상성카드=스프링드래곤 | ∅ | self | modify_coin | coin=+1 | while_on_field | medium | 상성

### X06873 | 샌디언워리어 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: ☆ 상성효과 : 찰나의승부사에게 AP/HP+2, +10%의 효과를 줍니다. / ☆ 상성유닛 : 찰나의승부사.
- 특수기술: 찰나의승부
- 현재 줄(검토 대상):
  - r1 | 찰나의승부사에게 AP/HP+2, +10%의 효과를 줍니다 | passive | 상성유닛=찰나의승부사 | ∅ | other | modify_stats | AP=+2;HP=+2 | while_on_field | medium | 복합·+10% 적용 항목 불명

### X06874 | 다크스피릿 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 방어무시 : 상대의 DP를 무시하고 HP를 직접공격한다. / ☆ 상성효과 : 코인률+5%. / ☆ 상성카드 : 유령향로. / ▶ 2차 강화 유닛 특징 : 2차 강화 카드가 필드에 있으면 다음턴 부터 일반지형과 같이 무소울1 유소울1을 생성합니다(지형과 같은 기능).
- 특수기술: 방어무시
- 현재 줄(검토 대상):
  - r1 | 상대의 DP를 무시하고 HP를 직접공격한다. | on_attack | ∅ | ∅ | enemy_field_unit_1 | ignore_dp | DP 무시 후 HP 직접공격 | this_attack | high | 방어무시
  - r2 | 2차 강화 카드가 필드에 있으면 다음턴 부터 일반지형과 같이 무소울1 유소울1을 생성합니다 | passive | 2차 강화 카드가 필드에 존재 | ∅ | own_player | generate_soul | 다음 턴부터 무소울1+유소울1 생성 | while_on_field | medium | 2차 강화 유닛; 지형과 같은 기능
  - r3 | 코인률+5%. | passive | 상성카드=유령향로 | ∅ | self | modify_coin | coin_rate=+5% | while_on_field | medium | 상성효과

### X06875 | 트윈그릭 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 야수조련 / AP1 이상으로 공격시 상대가 야수면 상대는 AP,DP=0. / 상성카드 : 갑각충방패 / 2차 강화 유닛 특징 / 2차 강화 카드가 필드에 있으면 다음턴 부터 일반지형과 같이 무소울1 유소울1을 생성합니다.(지형과 같은 기능)
- 특수기술: 야수조련
- 현재 줄(검토 대상):
  - r1 | AP1 이상으로 공격시 상대가 야수면 상대는 AP,DP=0 | on_attack | AP1 이상, 상대가 야수 | ∅ | opponent | set_stats | AP=0;DP=0 | n_turns:1 | medium | 복합
  - r2 | 상성카드 : 갑각충방패 | passive | ∅ | ∅ | equipped_unit | none | ∅ | instant | high | 효과 없음/안내
  - r3 | 2차 강화 카드가 필드에 있으면 다음턴 부터 일반지형과 같이 무소울1 유소울1을 생성합니다.(지형과 같은 기능) | turn_start | 2차 강화 카드가 필드에 있으면 다음턴부터 | ∅ | own_player | generate_soul | 무소울 +1; 유소울 +1 | n_turns:1 | medium | 복합

### X06876 | 양뿔메뚜기 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 방패파괴 / AP1 이상으로 공격시 상대의 DP=0 / 상성카드 : 실버바인퍼퓸 / 2차 강화 유닛 특징 / 2차 강화 카드가 필드에 있으면 다음턴 부터 일반지형과 같이 무소울1 유소울1을 생성합니다.(지형과 같은 기능)
- 특수기술: 방패파괴
- 현재 줄(검토 대상):
  - r1 | AP1 이상으로 공격시 상대의 DP=0 | on_attack | AP1 이상 | ∅ | opponent | set_stats | DP=0 | n_turns:1 | high | ∅
  - r2 | 상성카드 : 실버바인퍼퓸 | passive | ∅ | ∅ | equipped_unit | none | ∅ | instant | high | 효과 없음/안내
  - r3 | 2차 강화 카드가 필드에 있으면 다음턴 부터 일반지형과 같이 무소울1 유소울1을 생성합니다.(지형과 같은 기능) | turn_start | 2차 강화 카드가 필드에 있으면 다음턴부터 | ∅ | own_player | generate_soul | 무소울 +1; 유소울 +1 | n_turns:1 | medium | 복합

### X06877 | 윈드홀더 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 상성카드 : 엔션트스크롤 / 2차 강화 유닛 특징 / 2차 강화 카드가 필드에 있으면 다음턴 부터 일반지형과 같이 무소울1 유소울1을 생성합니다.(지형과 같은 기능)
- 특수기술: 일반공격
- 현재 줄(검토 대상):
  - r1 | 상성카드 : 엔션트스크롤 | passive | ∅ | ∅ | equipped_unit | none | ∅ | instant | high | 효과 없음/안내
  - r2 | 2차 강화 카드가 필드에 있으면 다음턴 부터 일반지형과 같이 무소울1 유소울1을 생성합니다.(지형과 같은 기능) | turn_start | 2차 강화 카드가 필드에 있으면 다음턴부터 | ∅ | own_player | generate_soul | 무소울 +1; 유소울 +1 | n_turns:1 | medium | 복합

### X06878 | 머메프린세스 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 방어무시 : 상대의 DP를 무시하고 HP를 직접공격한다. / ☆ 상성효과 : / 머메프린세스 → 허밍세이렌N : AP/DP/HP+1, C+1, / 허밍세이렌N → 머메프린세스 : AP/HP+2, 코인확률+10%. / ☆ 상성카드 : 허밍세이렌N.
- 특수기술: 방어무시
- 현재 줄(검토 대상):
  - r1 | 상대의 DP를 무시하고 HP를 직접공격한다 | on_attack | ∅ | ∅ | opponent | ignore_dp | ∅ | this_attack | high | ∅
  - r2 | AP/DP/HP+1, C+1 | passive | 상성카드=허밍세이렌N | ∅ | self | modify_stats | AP=+1;DP=+1;HP=+1 | while_on_field | medium | 복합·상성
  - r3 | C+1 | passive | 상성카드=허밍세이렌N | ∅ | self | modify_coin | coin=+1 | while_on_field | medium | 상성
  - r4 | AP/HP+2, 코인확률+10% | passive | 상성카드=허밍세이렌N, 역방향 | ∅ | self | modify_stats | AP=+2;HP=+2 | while_on_field | medium | 복합·방향
  - r5 | 코인확률+10% | passive | 상성카드=허밍세이렌N, 역방향 | ∅ | self | modify_coin | coin_probability=+10% | while_on_field | medium | 상성

### X06879 | 바로네스 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 용맹공격 : 자신보다 높거나 같은 레벨을 공격시 자신의 AP+1. / ☆ 상성효과 : / 바로네스 → 영주N : AP/HP+2, AC+2, / 영주N → 바로네스 : AP/HP+2, AC+2. / ☆ 상성카드 : 영주N.
- 특수기술: 용맹공격
- 현재 줄(검토 대상):
  - r1 | 자신보다 높거나 같은 레벨을 공격시 자신의 AP+1 | on_attack | 대상 레벨이 자신 이상 | ∅ | self | modify_stats | AP=+1 | this_attack | high | ∅
  - r2 | AP/HP+2, AC+2 | passive | 상성카드=영주N | ∅ | self | modify_stats | AP=+2;HP=+2 | while_on_field | medium | 복합·상성
  - r3 | AC+2 | passive | 상성카드=영주N | ∅ | self | modify_coin | ap_coin=+2 | while_on_field | medium | 상성
  - r4 | AP/HP+2, AC+2 | passive | 상성카드=바로네스 | ∅ | self | modify_stats | AP=+2;HP=+2 | while_on_field | medium | 복합·상성 방향
  - r5 | AC+2 | passive | 상성카드=바로네스 | ∅ | self | modify_coin | ap_coin=+2 | while_on_field | medium | 상성

### X06880 | 민티카 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 장거리공격 : AP1 이상으로 공격시 상대에게 데미지를 주면 반격받지 않는다. / ☆ 상성효과 : AP+1. / ☆ 상성카드 : 둘째왕자.
- 특수기술: 장거리공격
- 현재 줄(검토 대상):
  - r1 | AP1 이상으로 공격시 상대에게 데미지를 주면 반격받지 않는다 | on_attack | AP1 이상, 상대에게 데미지를 주면 | ∅ | self | no_counterattack | ∅ | this_attack | high | ∅
  - r2 | AP+1 | passive | 상성카드=둘째왕자 | ∅ | self | modify_stats | AP=+1 | while_on_field | medium | 상성

### X06881 | 다크마스터 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 방어무시 : 상대의 DP를 무시하고 HP를 직접공격한다. / ▶ 소환시 포비든파워 상태가 무한턴 부여되어 소환됩니다. / ★ 포비든파워 : 아군 백필드 생성 유소울이 자신의 속성과 동일하면 AP/HP 2 증가, 동일하지 않으면 HP를 절반(내림)으로 변경.
- 특수기술: 방어무시
- 현재 줄(검토 대상):
  - r1 | 상대의 DP를 무시하고 HP를 직접공격한다 | on_attack | ∅ | ∅ | opponent | ignore_dp | ∅ | this_attack | high | ∅
  - r2 | 아군 백필드 생성 유소울이 자신의 속성과 동일하면 AP/HP 2 증가 | passive | 아군 백필드 생성 유소울이 자신의 속성과 동일 | ∅ | self | modify_stats | AP=+2;HP=+2 | persistent | medium | 복합·포비든파워 무한턴
  - r3 | 동일하지 않으면 HP를 절반(내림)으로 변경 | passive | 아군 백필드 생성 유소울이 자신의 속성과 동일하지 않음 | ∅ | self | set_stats | HP=절반(내림) | persistent | medium | 복합·포비든파워 무한턴
