# REVIEW_112 — 효과 49개 재검수 (X06882 ~ X06951, 종류: 유닛)

이 작업은 **이미 만들어진 효과 표를 원문과 다시 대조해 틀린 곳을 찾는 일**이다. 새로 분류하는 일이 아니다. 이전 맥락은 없다고 생각하고 아래 순서를 **번호대로** 따른다.

## 순서
1. **`data/effects/review/REVIEW_RULES.md`를 끝까지 읽는다.** 판정 기준·오류 유형·출력 형식이 거기 있다. (읽지 않고 시작하면 결과를 쓸 수 없다.)
2. **`data/effects/orders/LITE_RULES.md`를 끝까지 읽는다.** 허용 값(trigger/target/operation/duration)과 확정 규칙이 거기 있다.
3. 이 파일 아래의 ID 블록을 **위에서부터 하나씩** 읽는다. 블록마다 REVIEW_RULES 3장의 순서(원문 조각 나누기 → 조각마다 대응 줄 찾기 → 줄 점검 → 판정)를 **실제로 수행**한다. 코드·키워드 검색으로 자동 판정하지 않는다.
4. ID마다 판정 한 줄을 `data/effects/review/results/REVIEW_112_verdict.csv`에 쓴다 (OK / FIX / ASK).
5. FIX인 ID는 **그 ID의 줄 전체를 고친 버전**으로 `data/effects/review/results/REVIEW_112_fixrows.csv`에 쓴다 (12열 표준 형식, REVIEW_RULES 6장).
6. 제출 전에 REVIEW_RULES 8장의 자체 점검을 한다.
7. `data/effects/PROGRESS.md` 맨 아래에 한 줄 추가하고, 작업 브랜치 `chatgpt-workspace`에만 저장한다(`main`은 읽기 전용). 그다음 **멈추고** 보고한다. 다음 주문서는 사용자가 지시할 때만 시작한다.

- 결과 파일 1: `data/effects/review/results/REVIEW_112_verdict.csv`
- 결과 파일 2: `data/effects/review/results/REVIEW_112_fixrows.csv` (FIX가 하나도 없으면 헤더만 있는 파일)
- 보고 형식(한 줄): `REVIEW_112 완료. ID 49/49, OK a / FIX b / ASK c, 불확실: X0….`
- 이 파일에 있는 ID만 다룬다. 다른 ID·다른 파일의 내용을 가져와 섞지 않는다.

## 줄 표기법
현재 줄은 `r번호 | source_span | trigger | condition | cost | target | operation | value | duration | confidence | note` 순서다. `∅`는 빈칸이다. 원문의 `/`는 카드 위 줄바꿈 자리이므로 문장을 이어서 읽는다.

---

### X06882 | 파이어마스터 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 공포공격 : 자신보다 낮거나 같은 레벨을 공격시 자신의 AP+1 / ▶ 소환시 포비든파워 상태가 무한턴 부여되어 소환됩니다. / ★ 포비든파워 : 아군 백필드 생성 유소울이 자신의 속성과 동일하면 AP/HP 2 증가, 동일하지 않으면 HP를 절반(내림)으로 변경.
- 특수기술: 공포공격
- 현재 줄(검토 대상):
  - r1 | 자신보다 낮거나 같은 레벨을 공격시 자신의 AP+1 | on_attack | 공격 대상 레벨≤자신 레벨 | ∅ | self | add_bonus_damage | 추가 피해 +1 | this_attack | high | 공포공격
  - r2 | 소환시 포비든파워 상태가 무한턴 부여되어 소환됩니다. | on_summon | ∅ | ∅ | self | apply_status | 포비든파워 | persistent | high | 무한턴 상태 부여
  - r3 | 아군 백필드 생성 유소울이 자신의 속성과 동일하면 AP/HP 2 증가 | passive | 포비든파워 상태; 아군 백필드 생성 유소울이 자신의 속성과 동일 | ∅ | self | modify_stats | AP+2, HP+2 | persistent | medium | 복합; 포비든파워 상태 효과
  - r4 | 동일하지 않으면 HP를 절반(내림)으로 변경. | passive | 포비든파워 상태; 아군 백필드 생성 유소울이 자신의 속성과 동일하지 않음 | ∅ | self | set_stats | HP=floor(HP/2) | persistent | medium | 복합; 포비든파워 상태 효과

### X06883 | 워터마스터 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 방어이용 : AP1 이상으로 공격시 상대의 DP를 자신의 AP에 더해 HP를 직접 공격한다. / ▶ 소환시 포비든파워 상태가 무한턴 부여되어 소환됩니다. / ★ 포비든파워 : 아군 백필드 생성 유소울이 자신의 속성과 동일하면 AP/HP 2 증가, 동일하지 않으면 HP를 절반(내림)으로 변경.
- 특수기술: 방어이용
- 현재 줄(검토 대상):
  - r1 | AP1 이상으로 공격시 상대의 DP를 자신의 AP에 더해 HP를 직접 공격한다. | on_attack | AP 1 이상으로 공격 | ∅ | enemy_field_unit_1 | pierce_dp | 공격 피해=자신 AP+상대 DP | this_attack | high | 방어이용
  - r2 | 소환시 포비든파워 상태가 무한턴 부여되어 소환됩니다. | on_summon | ∅ | ∅ | self | apply_status | 포비든파워 | persistent | high | 무한턴 상태 부여
  - r3 | 아군 백필드 생성 유소울이 자신의 속성과 동일하면 AP/HP 2 증가 | passive | 포비든파워 상태; 아군 백필드 생성 유소울이 자신의 속성과 동일 | ∅ | self | modify_stats | AP+2, HP+2 | persistent | medium | 복합; 포비든파워 상태 효과
  - r4 | 동일하지 않으면 HP를 절반(내림)으로 변경. | passive | 포비든파워 상태; 아군 백필드 생성 유소울이 자신의 속성과 동일하지 않음 | ∅ | self | set_stats | HP=floor(HP/2) | persistent | medium | 복합; 포비든파워 상태 효과

### X06884 | 포레스마스터 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 솔생성 : AP1 이상으로 공격시 자신의 속성 소울 1개를 다음턴에 추가한다. / ▶ 소환시 포비든파워 상태가 무한턴 부여되어 소환됩니다. / ★ 포비든파워 : 아군 백필드 생성 유소울이 자신의 속성과 동일하면 AP/HP 2 증가, 동일하지 않으면 HP를 절반(내림)으로 변경.
- 특수기술: 솔생성
- 현재 줄(검토 대상):
  - r1 | AP1 이상으로 공격시 자신의 속성 소울 1개를 다음턴에 추가한다. | on_attack | AP 1 이상으로 공격 | ∅ | own_player | generate_soul | 자신 속성 소울 +1; 다음 턴 생성 | instant | high | 솔생성
  - r2 | 소환시 포비든파워 상태가 무한턴 부여되어 소환됩니다. | on_summon | ∅ | ∅ | self | apply_status | 포비든파워 | persistent | high | 무한턴 상태 부여
  - r3 | 아군 백필드 생성 유소울이 자신의 속성과 동일하면 AP/HP 2 증가 | passive | 포비든파워 상태; 아군 백필드 생성 유소울이 자신의 속성과 동일 | ∅ | self | modify_stats | AP+2, HP+2 | persistent | medium | 복합; 포비든파워 상태 효과
  - r4 | 동일하지 않으면 HP를 절반(내림)으로 변경. | passive | 포비든파워 상태; 아군 백필드 생성 유소울이 자신의 속성과 동일하지 않음 | ∅ | self | set_stats | HP=floor(HP/2) | persistent | medium | 복합; 포비든파워 상태 효과

### X06885 | 킹헬라 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: ▶ 소환시 포비든파워 상태를 무한턴 부여되어 소환됩니다. / ★ 포비든파워 : 아군 백필드 생성 유소울이 자신의 속성과 동일하면 AP/HP 2 증가, 동일하지 않으면 HP를 절반(내림)으로 변경.
- 특수기술: 일반공격
- 현재 줄(검토 대상):
  - r1 | 소환시 포비든파워 상태를 무한턴 부여되어 소환됩니다 | on_summon | ∅ | ∅ | self | apply_status | 포비든파워 | persistent | high | ∅
  - r2 | 아군 백필드 생성 유소울이 자신의 속성과 동일하면 AP/HP 2 증가 | passive | 아군 백필드 생성 유소울이 자신의 속성과 동일 | ∅ | self | modify_stats | AP=+2;HP=+2 | persistent | medium | 복합·상태 조건
  - r3 | 동일하지 않으면 HP를 절반(내림)으로 변경 | passive | 아군 백필드 생성 유소울이 자신의 속성과 동일하지 않음 | ∅ | self | set_stats | HP=절반(내림) | persistent | medium | 복합·상태 조건

### X06886 | 레인유즐러 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: ★ 주문봉쇄 : AP 1 이상으로 공격시 상대가 마법이면 상대는 AP,DP=0 이 된다.▶ 상성효과 :.냉기의정령 → 레인유즐러 : AP/HP+2.레인유즐러 → 냉기의정령 : AP/HP+1
- 특수기술: 주문봉쇄
- 현재 줄(검토 대상):
  - r1 | AP 1 이상으로 공격시 상대가 마법이면 상대는 AP,DP=0 이 된다 | on_attack | AP 1 이상, 상대가 마법 | ∅ | opponent | set_stats | AP=0;DP=0 | n_turns:1 | medium | 복합·조건
  - r2 | AP/HP+2 | passive | 냉기의정령과 레인유즐러 상성 | ∅ | self | modify_stats | AP=+2;HP=+2 | while_on_field | medium | 복합·방향
  - r3 | AP/HP+1 | passive | 레인유즐러와 냉기의정령 상성 | ∅ | self | modify_stats | AP=+1;HP=+1 | while_on_field | medium | 복합·방향

### X06889 | 제너럴스켈톤 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: ☆ 상성효과 : AP+1. / ☆ 상성카드 : 스켈톤몸통. / ▶ 만능능력 : 3차 강화 카드는 만능능력 유닛입니다. / ▶ 아이템 착용에 있어서 제한이 전혀 없는 특징을 갖고 있는 유닛입니다. / ▶ 3차 강화 카드는 자기 레벨 미만의 아이템을 장착할 때 소울을 지불하지 않습니다.
- 특수기술: 일반공격
- 현재 줄(검토 대상):
  - r1 | AP+1. | passive | 상성카드=스켈톤몸통 | ∅ | self | modify_stats | AP+1 | while_on_field | high | 상성효과
  - r2 | 3차 강화 카드는 자기 레벨 미만의 아이템을 장착할 때 소울을 지불하지 않습니다. | passive | ∅ | ∅ | self | equip_rule | 만능능력: 아이템 장착 제한 없음; 자기 레벨 미만 아이템 장착 시 소울 비용 없음 | while_on_field | medium | 3차 강화 유닛 규칙

### X06891 | 역전사 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 용맹공격 / 자신보다 높거나 같은 레벨을 공격시 자신의 AP+1. / 만능능력 / 3차 강화 카드는 만능능력 유닛입니다. / 따라서, 아이템 착용에 있어서 제한이 전혀 없는 특징을 갖고 있는 유닛입니다. / 또한 3차 강화 카드는 자기 레벨 미만의 아이템을 장착할 때 소울을 지불하지 않습니다.
- 특수기술: 용맹공격
- 현재 줄(검토 대상):
  - r1 | 자신보다 높거나 같은 레벨을 공격시 자신의 AP+1. | on_attack | 공격 대상 레벨≥자신 레벨 | ∅ | self | add_bonus_damage | 추가 피해 +1 | this_attack | high | 용맹공격
  - r2 | 3차 강화 카드는 자기 레벨 미만의 아이템을 장착할 때 소울을 지불하지 않습니다. | passive | ∅ | ∅ | self | equip_rule | 만능능력: 아이템 장착 제한 없음; 자기 레벨 미만 아이템 장착 시 소울 비용 없음 | while_on_field | medium | 3차 강화 유닛 규칙

### X06892 | 메탈마스터 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 무기봉쇄 : AP1 이상으로 공격시 상대가 장비능력이면 상대는 AP,DP=0 / ▶ 소환시 포비든파워 상태가 무한턴 부여되어 소환됩니다. / ★ 포비든파워 : 아군 백필드 생성 유소울이 자신의 속성과 동일하면 AP/HP 2 증가, 동일하지 않으면 HP를 절반(내림)으로 변경.
- 특수기술: 무기봉쇄
- 현재 줄(검토 대상):
  - r1 | AP1 이상으로 공격시 상대가 장비능력이면 상대는 AP,DP=0 | on_attack | AP 1 이상 공격; 상대가 장비능력 | ∅ | enemy_field_unit_1 | set_stats | AP=0, DP=0 | n_turns:1 | medium | 무기봉쇄
  - r2 | 소환시 포비든파워 상태가 무한턴 부여되어 소환됩니다. | on_summon | ∅ | ∅ | self | apply_status | 포비든파워 | persistent | high | 소환시 자동 부여
  - r3 | 아군 백필드 생성 유소울이 자신의 속성과 동일하면 AP/HP 2 증가 | passive | 포비든파워 상태; 아군 백필드 생성 유소울 속성=자신 | ∅ | self | modify_stats | AP+2, HP+2 | while_on_field | medium | 포비든파워 상태 효과
  - r4 | 동일하지 않으면 HP를 절반(내림)으로 변경. | passive | 포비든파워 상태; 아군 백필드 생성 유소울 속성≠자신 | ∅ | self | set_stats | HP=기존 HP÷2 내림 | while_on_field | medium | 포비든파워 상태 효과

### X06893 | 모투 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 혼란공격 : AP1 이상으로 공격시 상대의 AP와 HP가 바뀐다. / ☆ 상성효과 : AP+1, 코인률-10%. / ☆ 상성카드 : 데몬플레이트.
- 특수기술: 혼란공격
- 현재 줄(검토 대상):
  - r1 | AP1 이상으로 공격시 상대의 AP와 HP가 바뀐다 | on_attack | AP1 이상 | ∅ | opponent | swap_stats | AP↔HP | n_turns:1 | high | ∅
  - r2 | AP+1 | passive | 상성카드=데몬플레이트 | ∅ | self | modify_stats | AP=+1 | while_on_field | medium | 상성
  - r3 | 코인률-10% | passive | 상성카드=데몬플레이트 | ∅ | self | modify_coin | coin_probability=-10% | while_on_field | medium | 상성

### X06894 | 전설의기사 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: ★ 서먼레전드 : AP 1 이상으로 공격시 전설시리즈 아이템 중 하나를 장착한다. ☆ 상성효과 : 하단 참조. ☆ 상성카드 : 전설의왕관(AP+1), 전설의반지(HP+1), 전설의검(HP+1), 전설의방패(AP+1), 전 설의목걸이(AP+1), 전설의갑옷(HP+1), 전설의신발(DP+1).
- 특수기술: 서먼레전드
- 현재 줄(검토 대상):
  - r1 | AP 1 이상으로 공격시 전설시리즈 아이템 중 하나를 장착한다. | on_attack | AP 1 이상으로 공격 | ∅ | self | equip_card | 전설시리즈 아이템 중 하나 장착 | instant | medium | 서먼레전드; 아이템 선택 불명
  - r2 | 전설의왕관(AP+1) | passive | 상성카드=전설의왕관 | ∅ | self | modify_stats | AP+1 | while_on_field | medium | 상성효과
  - r3 | 전설의반지(HP+1) | passive | 상성카드=전설의반지 | ∅ | self | modify_stats | HP+1 | while_on_field | medium | 상성효과
  - r4 | 전설의검(HP+1) | passive | 상성카드=전설의검 | ∅ | self | modify_stats | HP+1 | while_on_field | medium | 상성효과
  - r5 | 전설의방패(AP+1) | passive | 상성카드=전설의방패 | ∅ | self | modify_stats | AP+1 | while_on_field | medium | 상성효과
  - r6 | 전 설의목걸이(AP+1) | passive | 상성카드=전설의목걸이 | ∅ | self | modify_stats | AP+1 | while_on_field | medium | 상성효과
  - r7 | 전설의갑옷(HP+1) | passive | 상성카드=전설의갑옷 | ∅ | self | modify_stats | HP+1 | while_on_field | medium | 상성효과
  - r8 | 전설의신발(DP+1) | passive | 상성카드=전설의신발 | ∅ | self | modify_stats | DP+1 | while_on_field | medium | 상성효과

### X06895 | 세르베니아 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 기술봉쇄 : AP1 이상으로 공격시 상대의 특수기술이 일반기술로 바뀐다. / ▶ 상성효과 / 탈출한암살자 → 세르베니아 : AP/HP+1 / 세르베니아 → 탈출한암살자 : AP/HP+2
- 특수기술: 기술봉쇄
- 현재 줄(검토 대상):
  - r1 | AP1 이상으로 공격시 상대의 특수기술이 일반기술로 바뀐다 | on_attack | AP1 이상 | ∅ | opponent | replace_skill | 특수기술을 일반기술로 변경 | n_turns:1 | high | ∅
  - r2 | AP/HP+1 | passive | 탈출한암살자와 세르베니아 상성 | ∅ | self | modify_stats | AP=+1;HP=+1 | while_on_field | medium | 복합·방향
  - r3 | AP/HP+2 | passive | 세르베니아와 탈출한암살자 상성 | ∅ | self | modify_stats | AP=+2;HP=+2 | while_on_field | medium | 복합·방향

### X06897 | 트레이닝몽키 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 연속공격 / AP1 이상으로 공격시 AP 1 감소후 x2 의 AP로 공격한다. / 1차 강화 유닛 특징 / 1차 강화 카드는 핸드에서 소각장으로 버릴 경우 사용가능한 무소울 1을 생성합니다.
- 특수기술: 연속공격
- 현재 줄(검토 대상):
  - r1 | AP1 이상으로 공격시 AP 1 감소후 x2 의 AP로 공격한다 | on_attack | AP1 이상 | ∅ | self | modify_stats | AP=-1 후 공격 AP×2 | this_attack | medium | 복합·연속공격
  - r2 | 1차 강화 카드는 핸드에서 소각장으로 버릴 경우 사용가능한 무소울 1을 생성합니다 | on_discard | 1차 강화 카드가 핸드에서 소각장으로 버려질 경우 | ∅ | own_player | generate_soul | 사용 가능한 무소울 +1 | instant | high | ∅

### X06898 | 바위요정 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 주문봉쇄 / AP1 이상으로 공격시 상대가 마법이면 상대는 AP,DP=0 이 된다. / 1차 강화 유닛 특징 / 1차 강화 카드는 핸드에서 소각장으로 버릴 경우 사용가능한 무소울 1을 생성합니다.
- 특수기술: 주문봉쇄
- 현재 줄(검토 대상):
  - r1 | AP1 이상으로 공격시 상대가 마법이면 상대는 AP,DP=0 이 된다 | on_attack | AP1 이상, 상대가 마법 | ∅ | opponent | set_stats | AP=0;DP=0 | n_turns:1 | medium | 복합
  - r2 | 1차 강화 카드는 핸드에서 소각장으로 버릴 경우 사용가능한 무소울 1을 생성합니다 | on_discard | 1차 강화 카드가 핸드에서 소각장으로 버려질 경우 | ∅ | own_player | generate_soul | 사용 가능한 무소울 +1 | instant | high | ∅

### X06899 | 데스유니콘 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: ☆ 상성효과 : / 데스유니콘 → 블랙유니콘N : AP/HP+3, / 블랙유니콘N → 데스유니콘 : AP/HP+3. / ☆ 상성카드 : 블랙유니콘N.
- 특수기술: 일반공격
- 현재 줄(검토 대상):
  - r1 | AP/HP+3 | passive | 상성카드=블랙유니콘N | ∅ | self | modify_stats | AP=+3;HP=+3 | while_on_field | medium | 복합·방향
  - r2 | AP/HP+3 | passive | 상성카드=데스유니콘 | ∅ | self | modify_stats | AP=+3;HP=+3 | while_on_field | medium | 복합·방향

### X06901 | 케르니아 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: ☆ 상성효과 : 케르니아 → 선더닛시N : AP/HP+2, DP+1, 코인률+10%. / ☆ 상성카드 : 선더닛시N.
- 특수기술: 일반공격
- 현재 줄(검토 대상):
  - r1 | AP/HP+2, DP+1 | passive | 상성카드=선더닛시N | ∅ | self | modify_stats | AP=+2;HP=+2;DP=+1 | while_on_field | medium | 복합·상성
  - r2 | 코인률+10% | passive | 상성카드=선더닛시N | ∅ | self | modify_coin | coin_probability=+10% | while_on_field | medium | 상성

### X06902 | 데블코볼드 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 상성카드 : 마그마웍 / 2차 강화 유닛 특징 / 2차 강화 카드가 필드에 있으면 다음턴 부터 일반지형과 같이 무소울1 유소울1을 생성합니다.(지형과 같은 기능)
- 특수기술: 일반공격
- 현재 줄(검토 대상):
  - r1 | 상성카드 : 마그마웍 | passive | ∅ | ∅ | equipped_unit | none | ∅ | instant | high | 효과 없음/안내
  - r2 | 2차 강화 카드가 필드에 있으면 다음턴 부터 일반지형과 같이 무소울1 유소울1을 생성합니다.(지형과 같은 기능) | turn_start | 2차 강화 카드가 필드에 있으면 다음턴부터 | ∅ | own_player | generate_soul | 무소울 +1; 유소울 +1 | n_turns:1 | medium | 복합·지형과 같은 기능

### X06904 | 미스트비스트 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 공포공격 : 자신보다 낮거나 같은 레벨을 공격시 자신의 AP+1. / ☆ 상성효과 : 미스트비스트 → 더블카라베드N : AP/HP+2, DP+1. / ☆ 상성카드 : 더블카라베드N.
- 특수기술: 공포공격
- 현재 줄(검토 대상):
  - r1 | 자신보다 낮거나 같은 레벨을 공격시 자신의 AP+1 | on_attack | 대상 레벨이 자신 이하 | ∅ | self | modify_stats | AP=+1 | this_attack | high | ∅
  - r2 | AP/HP+2, DP+1 | passive | 상성카드=더블카라베드N | ∅ | self | modify_stats | AP=+2;HP=+2;DP=+1 | while_on_field | medium | 복합·상성

### X06905 | 로튼좀비 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 저주공격 / AP1 이상으로 공격시 상대 AP-2 , DP-2 / 만능능력 / 3차 강화 카드는 만능능력 유닛입니다. / 따라서, 아이템 착용에 있어서 제한이 전혀 없는 특징을 갖고 있는 유닛입니다. / 또한 3차 강화 카드는 자기 레벨 미만의 아이템을 장착할 때 소울을 지불하지 않습니다.
- 특수기술: 저주공격
- 현재 줄(검토 대상):
  - r1 | AP1 이상으로 공격시 상대 AP-2 , DP-2 | on_attack | AP 1 이상으로 공격 | ∅ | enemy_field_unit_1 | modify_stats | AP-2, DP-2 | n_turns:1 | high | 저주공격
  - r2 | 3차 강화 카드는 자기 레벨 미만의 아이템을 장착할 때 소울을 지불하지 않습니다. | passive | ∅ | ∅ | self | equip_rule | 만능능력: 아이템 장착 제한 없음; 자기 레벨 미만 아이템 장착 시 소울 비용 없음 | while_on_field | medium | 3차 강화 유닛 규칙

### X06906 | 플로팅페어리 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 은폐공격 / 공격시 자신의 DP+1 / 상성카드 : 페어리캔들(15%) / 만능능력 / 3차 강화 카드는 만능능력 유닛입니다. / 따라서, 아이템 착용에 있어서 제한이 전혀 없는 특징을 갖고 있는 유닛입니다. / 또한 3차 강화 카드는 자기 레벨 미만의 아이템을 장착할 때 소울을 지불하지 않습니다.
- 특수기술: 은폐공격
- 현재 줄(검토 대상):
  - r1 | 공격시 자신의 DP+1 | on_attack | ∅ | ∅ | self | modify_stats | DP+1 | this_attack | high | 은폐공격
  - r2 | 3차 강화 카드는 자기 레벨 미만의 아이템을 장착할 때 소울을 지불하지 않습니다. | passive | ∅ | ∅ | self | equip_rule | 만능능력: 아이템 장착 제한 없음; 자기 레벨 미만 아이템 장착 시 소울 비용 없음 | while_on_field | medium | 3차 강화 유닛 규칙
  - r3 | 페어리캔들(15%) | passive | 상성카드=페어리캔들 | ∅ | self | modify_coin | coin_rate=+15% | while_on_field | medium | 상성 카드 표기 15%를 코인률로 해석; medium

### X06907 | 어스홀더 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 재생능력 : 공격시 자신의 HP+1. / 상성카드 : 투핸드캐리온(HC+1) / 3차 강화 카드는 만능능력 유닛입니다. 따라서, 아이템 착용에 있어서 제한이 전혀 없는 특징을 갖고 있는 유닛입니다. 또한 3차 강화 카드는 자기 레벨 미만의 아이템을 장착할 때 소울을 지불하지 않습니다.
- 특수기술: 재생능력
- 현재 줄(검토 대상):
  - r1 | 공격시 자신의 HP+1. | on_attack | ∅ | ∅ | self | modify_stats | HP+1 | this_attack | high | 재생능력
  - r2 | 3차 강화 카드는 자기 레벨 미만의 아이템을 장착할 때 소울을 지불하지 않습니다. | passive | ∅ | ∅ | self | equip_rule | 만능능력: 아이템 장착 제한 없음; 자기 레벨 미만 아이템 장착 시 소울 비용 없음 | while_on_field | medium | 3차 강화 유닛 규칙
  - r3 | 투핸드캐리온(HC+1) | passive | 상성카드=투핸드캐리온 | ∅ | self | modify_coin | hp_coin=+1 | while_on_field | medium | 상성효과

### X06908 | 홀리프리스트 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 솔버스트 / 준비턴에 남은 무소울만큼 자신의 AP에 더하여 공격한다. / 상성카드 : 천상의은사(AP+1,HP+1) / 만능능력 / 3차 강화 카드는 만능능력 유닛입니다. / 따라서, 아이템 착용에 있어서 제한이 전혀 없는 특징을 갖고 있는 유닛입니다. / 또한 3차 강화 카드는 자기 레벨 미만의 아이템을 장착할 때 소울을 지불하지 않습니다.
- 특수기술: 솔버스트
- 현재 줄(검토 대상):
  - r1 | 준비턴에 남은 무소울만큼 자신의 AP에 더하여 공격한다. | on_attack | 준비턴 | ∅ | self | add_bonus_damage | 추가 피해=준비턴 남은 무소울 | this_attack | medium | 솔버스트; 복합 산식
  - r2 | 3차 강화 카드는 자기 레벨 미만의 아이템을 장착할 때 소울을 지불하지 않습니다. | passive | ∅ | ∅ | self | equip_rule | 만능능력: 아이템 장착 제한 없음; 자기 레벨 미만 아이템 장착 시 소울 비용 없음 | while_on_field | medium | 3차 강화 유닛 규칙
  - r3 | 천상의은사(AP+1,HP+1) | passive | 상성카드=천상의은사 | ∅ | self | modify_stats | AP+1, HP+1 | while_on_field | medium | 상성효과

### X06910 | 콜트휘리언 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 기술간파 : AP1 이상으로 공격시 적군 기술 보유 유닛이면 AP,DP = 0이 된다. / ☆ 상성효과 : 호러브링거N → 콜트휘리언: AP/HP+2, AC+1, 콜트휘리언 → 호러브링거N : AP/HP+2, AC+1. / ☆ 상성카드 : 호러브링거N, 콜트휘리언.
- 특수기술: 기술간파
- 현재 줄(검토 대상):
  - r1 | AP1 이상으로 공격시 적군 기술 보유 유닛이면 AP,DP = 0이 된다. | on_attack | AP 1 이상 공격; 적군 기술 보유 유닛 | ∅ | enemy_field_unit_1 | set_stats | AP=0, DP=0 | n_turns:1 | medium | 기술간파
  - r2 | 호러브링거N → 콜트휘리언: AP/HP+2 | passive | 상성카드=호러브링거N | ∅ | self | modify_stats | AP+2, HP+2 | while_on_field | medium | 상성효과
  - r3 | AC+1, | passive | 상성카드=호러브링거N | ∅ | self | modify_coin | ap_coin=+1 | while_on_field | medium | 상성효과
  - r4 | AC+1. | passive | 상성카드=콜트휘리언 | ∅ | other | modify_coin | ap_coin=+1 | while_on_field | medium | 상성효과

### X06911 | 퀸메이브 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: ☆ 상성효과 : 퀸메이브 → 워락커맨더N : AP/HP+2, DP+1. / ☆ 상성카드 : 워락커맨더N.
- 특수기술: 일반공격
- 현재 줄(검토 대상):
  - r1 | AP/HP+2, DP+1 | passive | 상성카드=워락커맨더N | ∅ | self | modify_stats | AP=+2;HP=+2;DP=+1 | while_on_field | medium | 복합·상성

### X06912 | 엔젤머메이드 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 방어무시 : 상대의 DP를 무시하고 HP를 직접공격한다. / ☆ 상성효과 : 엔젤머메이드 → 허밍세이렌N : AP/DP/HP+1, C+1. / ☆ 상성카드 : 허밍세이렌N.
- 특수기술: 방어무시
- 현재 줄(검토 대상):
  - r1 | 상대의 DP를 무시하고 HP를 직접공격한다 | on_attack | ∅ | ∅ | opponent | ignore_dp | ∅ | this_attack | high | ∅
  - r2 | AP/DP/HP+1 | passive | 상성카드=허밍세이렌N | ∅ | self | modify_stats | AP=+1;DP=+1;HP=+1 | while_on_field | medium | 복합·상성
  - r3 | C+1 | passive | 상성카드=허밍세이렌N | ∅ | self | modify_coin | coin=+1 | while_on_field | medium | 상성

### X06914 | 호러브링거 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: ▶ 2차 강화 유닛 특징 : 2차 강화 카드가 필드에 있으면 다음턴 부터 일반지형과 같이 무소울1 유소울1을 생성합니다(지형과 같은 기능). / ☆ 상성효과 : DP/HP+1. / ☆ 상성카드 : 데드마크.
- 특수기술: 일반공격
- 현재 줄(검토 대상):
  - r1 | 2차 강화 카드가 필드에 있으면 다음턴 부터 일반지형과 같이 무소울1 유소울1을 생성합니다.(지형과 같은 기능) | turn_start | 2차 강화 카드가 필드에 있으면 다음턴부터 | ∅ | own_player | generate_soul | 무소울 +1; 유소울 +1 | n_turns:1 | medium | 복합·지형과 같은 기능
  - r2 | DP/HP+1 | passive | 상성카드=데드마크 | ∅ | self | modify_stats | DP=+1;HP=+1 | while_on_field | medium | 복합·상성

### X06915 | 자일커맨더 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 2차 강화 유닛 특징 / 2차 강화 카드가 필드에 있으면 다음턴 부터 일반지형과 같이 무소울1 유소울1을 생성합니다.(지형과 같은 기능) / 상성카드 : 불타는코페쉬 / 상성효과 : 불타는코페쉬를 장착하면 HP+1,코인 +10% 효과를 받습니다.
- 특수기술: 일반공격
- 현재 줄(검토 대상):
  - r1 | 2차 강화 카드가 필드에 있으면 다음턴 부터 일반지형과 같이 무소울1 유소울1을 생성합니다.(지형과 같은 기능) | turn_start | 2차 강화 카드가 필드에 있으면 다음턴부터 | ∅ | own_player | generate_soul | 무소울 +1; 유소울 +1 | n_turns:1 | medium | 복합·지형과 같은 기능
  - r2 | HP+1 | passive | 불타는코페쉬 장착 | ∅ | self | modify_stats | HP=+1 | while_equipped | medium | 장착 조건
  - r3 | 코인 +10% | passive | 불타는코페쉬 장착 | ∅ | self | modify_coin | coin_probability=+10% | while_equipped | medium | 장착 조건

### X06916 | 펭귄로드 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 기술봉쇄 / AP1 이상으로 공격시 상대의 특수기술이 일반기술로 바뀐다. / 2차 강화 유닛 특징 / 2차 강화 카드가 필드에 있으면 다음턴 부터 일반지형과 같이 무소울1 유소울1을 생성합니다.(지형과 같은 기능)
- 특수기술: 기술봉쇄
- 현재 줄(검토 대상):
  - r1 | AP1 이상으로 공격시 상대의 특수기술이 일반기술로 바뀐다 | on_attack | AP1 이상 | ∅ | opponent | replace_skill | 특수기술을 일반기술로 변경 | n_turns:1 | high | ∅
  - r2 | 2차 강화 카드가 필드에 있으면 다음턴 부터 일반지형과 같이 무소울1 유소울1을 생성합니다.(지형과 같은 기능) | turn_start | 2차 강화 카드가 필드에 있으면 다음턴부터 | ∅ | own_player | generate_soul | 무소울 +1; 유소울 +1 | n_turns:1 | medium | 복합·지형과 같은 기능

### X06917 | 윈드리프르룬 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 포인트블랭크 / AP2 이상 공격시, 공격 이후 자신의 AP만큼 상대의 DP를 감소시키고 반격받지 않는다. / 2차 강화 유닛 특징 / 2차 강화 카드가 필드에 있으면 다음턴 부터 일반지형과 같이 무소울1 유소울1을 생성합니다.(지형과 같은 기능)
- 특수기술: 포인트블랭크
- 현재 줄(검토 대상):
  - r1 | AP2 이상 공격시, 공격 이후 자신의 AP만큼 상대의 DP를 감소시키고 반격받지 않는다 | on_attack | AP2 이상 | ∅ | opponent | modify_stats | DP=-자신 AP | n_turns:1 | medium | 복합·포인트블랭크
  - r2 | 반격받지 않는다 | on_attack | AP2 이상, 공격 후 | ∅ | self | no_counterattack | ∅ | this_attack | high | ∅
  - r3 | 2차 강화 카드가 필드에 있으면 다음턴 부터 일반지형과 같이 무소울1 유소울1을 생성합니다.(지형과 같은 기능) | turn_start | 2차 강화 카드가 필드에 있으면 다음턴부터 | ∅ | own_player | generate_soul | 무소울 +1; 유소울 +1 | n_turns:1 | medium | 복합·지형과 같은 기능

### X06918 | 브로큰노움 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 혼란공격 / AP1 이상으로 공격시 상대의 AP와 HP가 바뀐다. / 2차 강화 유닛 특징 / 2차 강화 카드가 필드에 있으면 다음턴 부터 일반지형과 같이 무소울1 유소울1을 생성합니다.(지형과 같은 기능) / 상성카드 : 머미스틱 / 상성효과 : 머미스틱을 장학하면 AP+1,HP+2효과를 받습니다.
- 특수기술: 혼란공격
- 현재 줄(검토 대상):
  - r1 | AP1 이상으로 공격시 상대의 AP와 HP가 바뀐다. | on_attack | AP 1 이상으로 공격 | ∅ | enemy_field_unit_1 | swap_stats | AP↔HP | n_turns:1 | high | 혼란공격
  - r2 | 2차 강화 카드가 필드에 있으면 다음턴 부터 일반지형과 같이 무소울1 유소울1을 생성합니다 | passive | 2차 강화 카드가 필드에 존재 | ∅ | own_player | generate_soul | 다음 턴부터 무소울1+유소울1 생성 | while_on_field | medium | 2차 강화 유닛; 지형과 같은 기능
  - r3 | 머미스틱을 장학하면 AP+1,HP+2효과를 받습니다. | passive | 상성카드=머미스틱 | ∅ | self | modify_stats | AP+1, HP+2 | while_on_field | medium | 상성효과

### X06919 | 카디널비숍 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 희생공격 / AP1 이상으로 공격시 자신의 HP=1, 감소한만큼 다음 아군의 AP,HP에 더한다. / 2차 강화 유닛 특징 / 2차 강화 카드가 필드에 있으면 다음턴 부터 일반지형과 같이 무소울1 유소울1을 생성합니다.(지형과 같은 기능)
- 특수기술: 희생공격
- 현재 줄(검토 대상):
  - r1 | AP1 이상으로 공격시 자신의 HP=1 | on_attack | AP1 이상 | ∅ | self | set_stats | HP=1 | this_attack | medium | 복합
  - r2 | 감소한만큼 다음 아군의 AP,HP에 더한다 | on_attack | AP1 이상 | ∅ | next_ally_field_unit | modify_stats | AP/HP=감소한 HP만큼 증가 | n_turns:1 | medium | 복합
  - r3 | 2차 강화 카드가 필드에 있으면 다음턴 부터 일반지형과 같이 무소울1 유소울1을 생성합니다.(지형과 같은 기능) | turn_start | 2차 강화 카드가 필드에 있으면 다음턴부터 | ∅ | own_player | generate_soul | 무소울 +1; 유소울 +1 | n_turns:1 | medium | 복합·지형과 같은 기능

### X06920 | 루나틱비스트 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: ☆ 상성효과 : / 루나틱비스트 → 아쿠아아이N : AP/HP+2, HC+2, / 아쿠아아이N → 루니틱비스트 : AP/HP+2, AC+2. / ☆ 상성카드 : 아쿠아아이N.
- 특수기술: 일반공격
- 현재 줄(검토 대상):
  - r1 | AP/HP+2, HC+2 | passive | 상성카드=아쿠아아이N | ∅ | self | modify_stats | AP=+2;HP=+2 | while_on_field | medium | 복합·방향
  - r2 | HC+2 | passive | 상성카드=아쿠아아이N | ∅ | self | modify_coin | hp_coin=+2 | while_on_field | medium | 상성
  - r3 | AP/HP+2, AC+2 | passive | 상성카드=루나틱비스트 | ∅ | self | modify_stats | AP=+2;HP=+2 | while_on_field | medium | 복합·방향
  - r4 | AC+2 | passive | 상성카드=루나틱비스트 | ∅ | self | modify_coin | ap_coin=+2 | while_on_field | medium | 상성

### X06922 | 데스스피릿 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 방어무시 / 상대의 DP를 무시하고 HP를 직접공격한다. / 만능능력 / 3차 강화 카드는 만능능력 유닛입니다. / 따라서, 아이템 착용에 있어서 제한이 전혀 없는 특징을 갖고 있는 유닛입니다. / 또한 3차 강화 카드는 자기 레벨 미만의 아이템을 장착할 때 소울을 지불하지 않습니다.
- 특수기술: 방어무시
- 현재 줄(검토 대상):
  - r1 | 상대의 DP를 무시하고 HP를 직접공격한다. | on_attack | ∅ | ∅ | enemy_field_unit_1 | ignore_dp | DP 무시 후 HP 직접공격 | this_attack | high | 방어무시
  - r2 | 3차 강화 카드는 자기 레벨 미만의 아이템을 장착할 때 소울을 지불하지 않습니다. | passive | ∅ | ∅ | self | equip_rule | 만능능력: 아이템 장착 제한 없음; 자기 레벨 미만 아이템 장착 시 소울 비용 없음 | while_on_field | medium | 3차 강화 유닛 규칙

### X06923 | 오버로드렌더 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 방어이용 / AP1 이상으로 공격시 상대의 DP를 자신의 AP에 더해 HP를 직접 공격한다. / 상성카드 : 플레임스트링(AC+1 +10%) / 만능능력 / 3차 강화 카드는 만능능력 유닛입니다. / 따라서, 아이템 착용에 있어서 제한이 전혀 없는 특징을 갖고 있는 유닛입니다. / 또한 3차 강화 카드는 자기 레벨 미만의 아이템을 장착할 때 소울을 지불하지 않습니다.
- 특수기술: 방어이용
- 현재 줄(검토 대상):
  - r1 | AP1 이상으로 공격시 상대의 DP를 자신의 AP에 더해 HP를 직접 공격한다. | on_attack | AP 1 이상 공격 | ∅ | enemy_field_unit_1 | pierce_dp | 공격 피해=자신 AP+상대 DP | this_attack | high | 방어이용
  - r2 | 3차 강화 카드는 자기 레벨 미만의 아이템을 장착할 때 소울을 지불하지 않습니다. | passive | ∅ | ∅ | self | equip_rule | 만능능력: 아이템 장착 제한 없음; 자기 레벨 미만 아이템 장착 시 소울 비용 없음 | while_on_field | medium | 3차 강화 유닛 규칙
  - r3 | 플레임스트링(AC+1 +10%) | passive | 상성카드=플레임스트링 | ∅ | self | modify_coin | ap_coin=+1; coin_rate=+10% | while_on_field | medium | 상성효과

### X06924 | 사이클론그릭 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 야수제압 / AP 1 이상으로 공격시 상대가 야수면 공격 후 상대 AP,DP=0, HP=1 / 만능능력 / 3차 강화 카드는 만능능력 유닛입니다. / 따라서, 아이템 착용에 있어서 제한이 전혀 없는 특징을 갖고 있는 유닛입니다. / 또한 3차 강화 카드는 자기 레벨 미만의 아이템을 장착할 때 소울을 지불하지 않습니다.
- 특수기술: 야수제압
- 현재 줄(검토 대상):
  - r1 | AP 1 이상으로 공격시 상대가 야수면 공격 후 상대 AP,DP=0, HP=1 | on_attack | AP 1 이상 공격; 상대가 야수 | ∅ | enemy_field_unit_1 | set_stats | AP=0, DP=0, HP=1 | n_turns:1 | medium | 야수제압
  - r2 | 3차 강화 카드는 자기 레벨 미만의 아이템을 장착할 때 소울을 지불하지 않습니다. | passive | ∅ | ∅ | self | equip_rule | 만능능력: 아이템 장착 제한 없음; 자기 레벨 미만 아이템 장착 시 소울 비용 없음 | while_on_field | medium | 3차 강화 유닛 규칙

### X06925 | 고대숲메뚜기 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 광분공격 / 공격시 자신의 HP=1, 감소한 HP가 AP에 더해진다.(추가데미지) / 만능능력 / 3차 강화 카드는 만능능력 유닛입니다. / 따라서, 아이템 착용에 있어서 제한이 전혀 없는 특징을 갖고 있는 유닛입니다. / 또한 3차 강화 카드는 자기 레벨 미만의 아이템을 장착할 때 소울을 지불하지 않습니다.
- 특수기술: 광분공격
- 현재 줄(검토 대상):
  - r1 | 공격시 자신의 HP=1, 감소한 HP가 AP에 더해진다.(추가데미지) | on_attack | ∅ | ∅ | self | set_stats | HP=1; 감소한 HP만큼 추가 피해 | this_attack | medium | 광분공격; 복합
  - r2 | 3차 강화 카드는 자기 레벨 미만의 아이템을 장착할 때 소울을 지불하지 않습니다. | passive | ∅ | ∅ | self | equip_rule | 만능능력: 아이템 장착 제한 없음; 자기 레벨 미만 아이템 장착 시 소울 비용 없음 | while_on_field | medium | 3차 강화 유닛 규칙

### X06926 | 추기경 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 주문제압 / AP1이상으로 공격시 상대가 마법이면 공격 후 상대 AP,DP=0,HP=1. / 만능능력 / 3차 강화 카드는 만능능력 유닛입니다. / 따라서, 아이템 착용에 있어서 제한이 전혀 없는 특징을 갖고 있는 유닛입니다. / 또한 3차 강화 카드는 자기 레벨 미만의 아이템을 장착할 때 소울을 지불하지 않습니다.
- 특수기술: 주문제압
- 현재 줄(검토 대상):
  - r1 | AP1이상으로 공격시 상대가 마법이면 공격 후 상대 AP,DP=0,HP=1. | on_attack | AP 1 이상 공격; 상대가 마법 | ∅ | enemy_field_unit_1 | set_stats | AP=0, DP=0, HP=1 | n_turns:1 | medium | 주문제압
  - r2 | 3차 강화 카드는 자기 레벨 미만의 아이템을 장착할 때 소울을 지불하지 않습니다. | passive | ∅ | ∅ | self | equip_rule | 만능능력: 아이템 장착 제한 없음; 자기 레벨 미만 아이템 장착 시 소울 비용 없음 | while_on_field | medium | 3차 강화 유닛 규칙

### X06927 | 펭귄대학생 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 방어이용 / AP1 이상으로 공격시 상대의 DP를 자신의 AP에 더해 HP를 직접 공격한다. / 상성카드 : 수험생의도끼
- 특수기술: 방어이용
- 현재 줄(검토 대상):
  - r1 | AP1 이상으로 공격시 상대의 DP를 자신의 AP에 더해 HP를 직접 공격한다 | on_attack | AP1 이상 | ∅ | opponent | ignore_dp | 자신 AP에 상대 DP를 더해 HP 직접 공격 | this_attack | medium | 복합
  - r2 | 상성카드 : 수험생의도끼 | passive | ∅ | ∅ | equipped_unit | none | ∅ | instant | high | 효과 없음/안내

### X06930 | 세인트라이저 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 용맹공격 : 자신보다 높거나 같은 레벨을 공격시 자신의 AP+1. / ☆ 상성효과 : / 세인트라이저 → 추기경N : AP/HP+2, / 추기경N → 세인트라이저 : AP/HP+1, C+1. / ☆ 상성카드 : 추기경N.
- 특수기술: 용맹공격
- 현재 줄(검토 대상):
  - r1 | 자신보다 높거나 같은 레벨을 공격시 자신의 AP+1 | on_attack | 대상 레벨이 자신 이상 | ∅ | self | modify_stats | AP=+1 | this_attack | high | ∅
  - r2 | AP/HP+2 | passive | 상성카드=추기경N | ∅ | self | modify_stats | AP=+2;HP=+2 | while_on_field | medium | 복합·방향
  - r3 | AP/HP+1, C+1 | passive | 상성카드=세인트라이저 | ∅ | self | modify_stats | AP=+1;HP=+1 | while_on_field | medium | 복합·방향
  - r4 | C+1 | passive | 상성카드=세인트라이저 | ∅ | self | modify_coin | coin=+1 | while_on_field | medium | 상성

### X06931 | 정의의용사 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 정의의심판 / AP1이상으로 공격시, 적 유닛이 kill 보유 유닛이면 AP,DP=0 만든 후 핸드로 이동.
- 특수기술: 정의의심판
- 현재 줄(검토 대상):
  - r1 | AP1이상으로 공격시, 적 유닛이 kill 보유 유닛이면 AP,DP=0 만든 후 핸드로 이동 | on_attack | AP1이상, 적 유닛이 kill 보유 | ∅ | opponent | set_stats | AP=0;DP=0 | instant | medium | 복합·핸드 이동 별도
  - r2 | 핸드로 이동 | on_attack | AP1이상, 적 유닛이 kill 보유 | ∅ | enemy_hand_card_one | move_card | 대상 적 유닛을 적 핸드로 이동 | instant | medium | 복합

### X06935 | 오버로드킹 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 방어이용 / AP1 이상으로 공격시 상대의 DP를 자신의 AP에 더해 HP를 직접 공격한다. / 오오라 능력 / - 자신을 제외한 아군 유닛에게 영향을 미칩니다. / - 백필드 지형이 짝수면 HP+2, 홀수면 AP+2, 꽉차면 AP/HP +1 상태를 부여합니다. / - 오오라 능력은 4차 강화 카드에 영향을 주지 못합니다.
- 특수기술: 방어이용
- 현재 줄(검토 대상):
  - r1 | AP1 이상으로 공격시 상대의 DP를 자신의 AP에 더해 HP를 직접 공격한다. | on_attack | AP 1 이상 공격 | ∅ | enemy_field_unit_1 | pierce_dp | 공격 피해=자신 AP+상대 DP | this_attack | high | 방어이용
  - r2 | 백필드 지형이 짝수면 HP+2, 홀수면 AP+2, 꽉차면 AP/HP +1 상태를 부여합니다. | passive | ∅ | ∅ | all_allies | apply_status | 짝수: HP+2; 홀수: AP+2; 가득 참: AP/HP+1 | while_on_field | medium | 오오라: 자신 제외 아군; 4차 강화 카드 미적용

### X06936 | 킹그릭 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 야수제압 / AP 1 이상으로 공격시 상대가 야수면 공격 후 상대 AP,DP=0, HP=1 / 오오라 능력 / - 자신을 제외한 아군 유닛에게 영향을 미칩니다. / - 백필드 지형이 짝수면 HP+2, 홀수면 AP+2, 꽉차면 AP/HP +1 상태를 부여합니다. / - 오오라 능력은 4차 강화 카드에 영향을 주지 못합니다.
- 특수기술: 야수제압
- 현재 줄(검토 대상):
  - r1 | AP 1 이상으로 공격시 상대가 야수면 공격 후 상대 AP,DP=0, HP=1 | on_attack | AP 1 이상 공격; 상대가 야수 | ∅ | enemy_field_unit_1 | set_stats | AP=0, DP=0, HP=1 | n_turns:1 | medium | 야수제압
  - r2 | 백필드 지형이 짝수면 HP+2, 홀수면 AP+2, 꽉차면 AP/HP +1 상태를 부여합니다. | passive | ∅ | ∅ | all_allies | apply_status | 짝수: HP+2; 홀수: AP+2; 가득 참: AP/HP+1 | while_on_field | medium | 오오라: 자신 제외 아군; 4차 강화 카드 미적용

### X06937 | 환각메뚜기 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 광분공격 / 공격시 자신의 HP=1, 감소한 HP가 AP에 더해진다.(추가데미지) / 오오라 능력 / - 자신을 제외한 아군 유닛에게 영향을 미칩니다. / - 백필드 지형이 짝수면 HP+2, 홀수면 AP+2, 꽉차면 AP/HP +1 상태를 부여합니다. / - 오오라 능력은 4차 강화 카드에 영향을 주지 못합니다.
- 특수기술: 광분공격
- 현재 줄(검토 대상):
  - r1 | 공격시 자신의 HP=1 | on_attack | ∅ | ∅ | self | set_stats | HP=1 | this_attack | medium | 광분공격; 복합
  - r2 | 백필드 지형이 짝수면 HP+2, 홀수면 AP+2, 꽉차면 AP/HP +1 상태를 부여합니다. | passive | ∅ | ∅ | all_allies | apply_status | 짝수: HP+2; 홀수: AP+2; 가득 참: AP/HP+1 | while_on_field | medium | 오오라: 자신 제외 아군; 4차 강화 카드 미적용
  - r3 | 감소한 HP가 AP에 더해진다.(추가데미지) | on_attack | ∅ | ∅ | self | add_bonus_damage | 추가 데미지=공격 전 HP-1 | this_attack | high | 광분공격 추가 피해

### X06938 | 지전사 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 용맹공격 / 자신보다 높거나 같은 레벨을 공격시 자신의 AP+1. / 오오라 능력 / - 자신을 제외한 아군 유닛에게 영향을 미칩니다. / - 백필드 지형이 짝수면 HP+2, 홀수면 AP+2, 꽉차면 AP/HP +1 상태를 부여합니다. / - 오오라 능력은 4차 강화 카드에 영향을 주지 못합니다.
- 특수기술: 용맹공격
- 현재 줄(검토 대상):
  - r1 | 자신보다 높거나 같은 레벨을 공격시 자신의 AP+1. | on_attack | 공격 대상 레벨≥자신 레벨 | ∅ | self | add_bonus_damage | 추가 피해 +1 | this_attack | high | 용맹공격
  - r2 | 백필드 지형이 짝수면 HP+2, 홀수면 AP+2, 꽉차면 AP/HP +1 상태를 부여합니다. | passive | ∅ | ∅ | all_allies | apply_status | 짝수: HP+2; 홀수: AP+2; 가득 참: AP/HP+1 | while_on_field | medium | 오오라: 자신 제외 아군; 4차 강화 카드 미적용

### X06939 | 후크조커 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 방어이용 : AP1 이상으로 공격시 상대의 DP를 자신의 AP에 더해 HP를 직접 공격한다. / ☆ 상성효과 : HP+2, 코인확률 -10%. / ☆ 상성카드 : 조커카드.
- 특수기술: 방어이용
- 현재 줄(검토 대상):
  - r1 | AP1 이상으로 공격시 상대의 DP를 자신의 AP에 더해 HP를 직접 공격한다 | on_attack | AP1 이상 | ∅ | opponent | ignore_dp | 자신 AP에 상대 DP를 더해 HP 직접 공격 | this_attack | medium | 복합
  - r2 | HP+2 | passive | 상성카드=조커카드 | ∅ | self | modify_stats | HP=+2 | while_on_field | medium | 상성
  - r3 | 코인확률 -10% | passive | 상성카드=조커카드 | ∅ | self | modify_coin | coin_probability=-10% | while_on_field | medium | 상성

### X06943 | 어세신슈터 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 장거리공격 : AP1 이상으로 공격시 상대에게 데미지를 주면 반격받지 않는다. / ☆ 상성효과 : / 어세신슈터 → 결혼준비단장 : AP+1, HP+2, DC-1, / 결혼준비단장 → 어세신슈터 : AP+2, AC+1. / ☆ 상성카드 : 결혼준비단장.
- 특수기술: 장거리공격
- 현재 줄(검토 대상):
  - r1 | AP1 이상으로 공격시 상대에게 데미지를 주면 반격받지 않는다 | on_attack | AP1 이상, 상대에게 데미지를 주면 | ∅ | self | no_counterattack | ∅ | this_attack | high | ∅
  - r2 | AP+1, HP+2 | passive | 상성카드=결혼준비단장 | ∅ | self | modify_stats | AP=+1;HP=+2 | while_on_field | medium | 복합·방향
  - r3 | DC-1 | passive | 상성카드=결혼준비단장 | ∅ | self | modify_coin | dp_coin=-1 | while_on_field | medium | 상성
  - r4 | AP+2, AC+1 | passive | 상성카드=어세신슈터 | ∅ | self | modify_stats | AP=+2 | while_on_field | medium | 복합·방향
  - r5 | AC+1 | passive | 상성카드=어세신슈터 | ∅ | self | modify_coin | ap_coin=+1 | while_on_field | medium | 상성

### X06944 | 홀리그리핀 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 2차 강화 유닛 특징 / 2차 강화 카드가 필드에 있으면 다음턴 부터 일반지형과 같이 무소울1 유소울1을 생성합니다.(지형과 같은 기능) / 상성카드 : 크리스탈버드 / 상성효과 : 크리스탈버드를 장착하면 DP+2효과를 받습니다.
- 특수기술: 일반공격
- 현재 줄(검토 대상):
  - r1 | 2차 강화 카드가 필드에 있으면 다음턴 부터 일반지형과 같이 무소울1 유소울1을 생성합니다.(지형과 같은 기능) | turn_start | 2차 강화 카드가 필드에 있으면 다음턴부터 | ∅ | own_player | generate_soul | 무소울 +1; 유소울 +1 | n_turns:1 | medium | 복합·지형과 같은 기능
  - r2 | DP+2 | passive | 크리스탈버드 장착 | ∅ | self | modify_stats | DP=+2 | while_equipped | medium | 장착 조건

### X06949 | 웨어울프치프 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 컨슘 / Lv2 이하의 적 파괴시, 상대 유닛 HP 흡수. / 2차 강화 유닛 특징 / 2차 강화 카드가 필드에 있으면 다음턴 부터 일반지형과 같이 무소울1 유소울1을 생성합니다.(지형과 같은 기능)
- 특수기술: 컨슘
- 현재 줄(검토 대상):
  - r1 | Lv2 이하의 적 파괴시, 상대 유닛 HP 흡수 | on_destroy | Lv2 이하의 적 파괴시 | ∅ | self | modify_stats | HP=상대 유닛 HP 흡수 | instant | medium | 복합·흡수량
  - r2 | 2차 강화 카드가 필드에 있으면 다음턴 부터 일반지형과 같이 무소울1 유소울1을 생성합니다.(지형과 같은 기능) | turn_start | 2차 강화 카드가 필드에 있으면 다음턴부터 | ∅ | own_player | generate_soul | 무소울 +1; 유소울 +1 | n_turns:1 | medium | 복합·지형과 같은 기능

### X06950 | 임프레인져 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 장거리공격 / AP1 이상으로 공격시 상대에게 데미지를 주면 반격받지 않는다. / 2차 강화 유닛 특징 / 2차 강화 카드가 필드에 있으면 다음턴 부터 일반지형과 같이 무소울1 유소울1을 생성합니다.(지형과 같은 기능)
- 특수기술: 장거리공격
- 현재 줄(검토 대상):
  - r1 | AP1 이상으로 공격시 상대에게 데미지를 주면 반격받지 않는다 | on_attack | AP1 이상, 상대에게 데미지를 주면 | ∅ | self | no_counterattack | ∅ | this_attack | high | ∅
  - r2 | 2차 강화 카드가 필드에 있으면 다음턴 부터 일반지형과 같이 무소울1 유소울1을 생성합니다.(지형과 같은 기능) | turn_start | 2차 강화 카드가 필드에 있으면 다음턴부터 | ∅ | own_player | generate_soul | 무소울 +1; 유소울 +1 | n_turns:1 | medium | 복합·지형과 같은 기능

### X06951 | 워락제너럴 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 기술간파 / AP1 이상으로 공격시 적군 기술 보유 유닛이면 AP,DP = 0이 된다. / 2차 강화 유닛 특징 / 2차 강화 카드가 필드에 있으면 다음턴 부터 일반지형과 같이 무소울1 유소울1을 생성합니다.(지형과 같은 기능) / 상성카드 : 휴대용대포 / 상성효과 : 휴대용대포를 장착하면 AP/HP+1효과를 받습니다.
- 특수기술: 기술간파
- 현재 줄(검토 대상):
  - r1 | AP1 이상으로 공격시 적군 기술 보유 유닛이면 AP,DP = 0이 된다. | on_attack | AP 1 이상 공격; 적군 기술 보유 유닛 | ∅ | enemy_field_unit_1 | set_stats | AP=0, DP=0 | n_turns:1 | medium | 기술간파
  - r2 | 2차 강화 카드가 필드에 있으면 다음턴 부터 일반지형과 같이 무소울1 유소울1을 생성합니다 | passive | 2차 강화 카드가 필드에 존재 | ∅ | own_player | generate_soul | 다음 턴부터 무소울1+유소울1 생성 | while_on_field | medium | 2차 강화 유닛; 지형과 같은 기능
  - r3 | 휴대용대포를 장착하면 AP/HP+1효과를 받습니다. | passive | 상성카드=휴대용대포 | ∅ | self | modify_stats | AP+1, HP+1 | while_on_field | medium | 상성효과
