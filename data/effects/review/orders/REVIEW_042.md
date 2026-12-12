# REVIEW_042 — 효과 37개 재검수 (X01566 ~ X01667, 종류: 아이템)

이 작업은 **이미 만들어진 효과 표를 원문과 다시 대조해 틀린 곳을 찾는 일**이다. 새로 분류하는 일이 아니다. 이전 맥락은 없다고 생각하고 아래 순서를 **번호대로** 따른다.

## 순서
1. **`data/effects/review/REVIEW_RULES.md`를 끝까지 읽는다.** 판정 기준·오류 유형·출력 형식이 거기 있다. (읽지 않고 시작하면 결과를 쓸 수 없다.)
2. **`data/effects/orders/LITE_RULES.md`를 끝까지 읽는다.** 허용 값(trigger/target/operation/duration)과 확정 규칙이 거기 있다.
3. 이 파일 아래의 ID 블록을 **위에서부터 하나씩** 읽는다. 블록마다 REVIEW_RULES 3장의 순서(원문 조각 나누기 → 조각마다 대응 줄 찾기 → 줄 점검 → 판정)를 **실제로 수행**한다. 코드·키워드 검색으로 자동 판정하지 않는다.
4. ID마다 판정 한 줄을 `data/effects/review/results/REVIEW_042_verdict.csv`에 쓴다 (OK / FIX / ASK).
5. FIX인 ID는 **그 ID의 줄 전체를 고친 버전**으로 `data/effects/review/results/REVIEW_042_fixrows.csv`에 쓴다 (12열 표준 형식, REVIEW_RULES 6장).
6. 제출 전에 REVIEW_RULES 8장의 자체 점검을 한다.
7. `data/effects/PROGRESS.md` 맨 아래에 한 줄 추가하고, 작업 브랜치 `chatgpt-workspace`에만 저장한다(`main`은 읽기 전용). 그다음 **멈추고** 보고한다. 다음 주문서는 사용자가 지시할 때만 시작한다.

- 결과 파일 1: `data/effects/review/results/REVIEW_042_verdict.csv`
- 결과 파일 2: `data/effects/review/results/REVIEW_042_fixrows.csv` (FIX가 하나도 없으면 헤더만 있는 파일)
- 보고 형식(한 줄): `REVIEW_042 완료. ID 37/37, OK a / FIX b / ASK c, 불확실: X0….`
- 이 파일에 있는 ID만 다룬다. 다른 ID·다른 파일의 내용을 가져와 섞지 않는다.

## 줄 표기법
현재 줄은 `r번호 | source_span | trigger | condition | cost | target | operation | value | duration | confidence | note` 순서다. `∅`는 빈칸이다. 원문의 `/`는 카드 위 줄바꿈 자리이므로 문장을 이어서 읽는다.

---

### X01566 | 윙부츠 | 아이템 | 카드 1장
- 효과문: +1 / 0 / +2   C+1 / ※ 노블 소속 유닛에게 장 / 착시 하향 고정기호 영구제 / 거 후 콜랜상태 3턴 부여
- 능력_규칙설명: ◈ 아이템빌드업 : 장착시 하향, 고정 기호를 영구 제거 후 클랜상태 3턴 부여. / ★ 클랜상태 : 아군 필드, 핸드 유닛 중 자신과 같은 소속의 유닛 수에 따라 공방체 증가 (자신도 숫자에 포함). / 유닛1 : AP+1. / 유닛2 : AP+1, HP+1. / 유닛3 : AP+1, DP+1, HP+1. / 유닛4 : AP+2, DP+1, HP+1. / 유닛5 : AP+2, DP+1, HP+2. / 유닛6 : AP+2, DP+2, HP+2. / 유닛7 : AP+3, DP+2, HP+2. / 유닛8 : AP+3, DP+2, HP+3. / 유닛9 : AP+3, DP+3, HP+3. / 유닛10 : AP+4, DP+3, HP+3.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +1 / 0 / +2 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+1;hp=+2 | while_equipped | high | ∅
  - r2 | C+1 | passive | ∅ | ∅ | equipped_unit | modify_coin | coin=+1 | while_equipped | medium | C의 의미가 원문 자료만으로 확정되지 않음; C/AC/DC/HC=코인 계열(사용자 확인 12-10)
  - r3 | 장착시 하향, 고정 기호를 영구 제거 | on_equip | 노블 소속 유닛에게 장착 | ∅ | equipped_unit | remove_symbol | symbols=하향;고정 | permanent | medium | 원문 효과문은 '하향 고정기호 영구제거', 규칙설명은 '하향, 고정 기호를 영구 제거'
  - r4 | 콜랜상태 3턴 부여 | on_equip | 노블 소속 유닛에게 장착 | ∅ | equipped_unit | apply_status | status=콜랜상태 | n_turns:3 | medium | 효과문 표기는 콜랜상태, 규칙설명은 클랜상태로 불일치
  - r5 | 유닛1 : AP+1 | passive | 클랜상태 보유; 동일 소속 유닛 수=1 | ∅ | self | modify_stats | ap=+1 | n_turns:3 | medium | 자신도 동일 소속 유닛 수에 포함
  - r6 | 유닛2 : AP+1, HP+1 | passive | 클랜상태 보유; 동일 소속 유닛 수=2 | ∅ | self | modify_stats | ap=+1;hp=+1 | n_turns:3 | medium | 자신도 동일 소속 유닛 수에 포함
  - r7 | 유닛3 : AP+1, DP+1, HP+1 | passive | 클랜상태 보유; 동일 소속 유닛 수=3 | ∅ | self | modify_stats | ap=+1;dp=+1;hp=+1 | n_turns:3 | medium | 자신도 동일 소속 유닛 수에 포함
  - r8 | 유닛4 : AP+2, DP+1, HP+1 | passive | 클랜상태 보유; 동일 소속 유닛 수=4 | ∅ | self | modify_stats | ap=+2;dp=+1;hp=+1 | n_turns:3 | medium | 자신도 동일 소속 유닛 수에 포함
  - r9 | 유닛5 : AP+2, DP+1, HP+2 | passive | 클랜상태 보유; 동일 소속 유닛 수=5 | ∅ | self | modify_stats | ap=+2;dp=+1;hp=+2 | n_turns:3 | medium | 자신도 동일 소속 유닛 수에 포함
  - r10 | 유닛6 : AP+2, DP+2, HP+2 | passive | 클랜상태 보유; 동일 소속 유닛 수=6 | ∅ | self | modify_stats | ap=+2;dp=+2;hp=+2 | n_turns:3 | medium | 자신도 동일 소속 유닛 수에 포함
  - r11 | 유닛7 : AP+3, DP+2, HP+2 | passive | 클랜상태 보유; 동일 소속 유닛 수=7 | ∅ | self | modify_stats | ap=+3;dp=+2;hp=+2 | n_turns:3 | medium | 자신도 동일 소속 유닛 수에 포함
  - r12 | 유닛8 : AP+3, DP+2, HP+3 | passive | 클랜상태 보유; 동일 소속 유닛 수=8 | ∅ | self | modify_stats | ap=+3;dp=+2;hp=+3 | n_turns:3 | medium | 자신도 동일 소속 유닛 수에 포함
  - r13 | 유닛9 : AP+3, DP+3, HP+3 | passive | 클랜상태 보유; 동일 소속 유닛 수=9 | ∅ | self | modify_stats | ap=+3;dp=+3;hp=+3 | n_turns:3 | medium | 자신도 동일 소속 유닛 수에 포함
  - r14 | 유닛10 : AP+4, DP+3, HP+3 | passive | 클랜상태 보유; 동일 소속 유닛 수=10 | ∅ | self | modify_stats | ap=+4;dp=+3;hp=+3 | n_turns:3 | medium | 자신도 동일 소속 유닛 수에 포함

### X01567 | 십자가목걸이 | 아이템 | 카드 1장
- 효과문: +2 / +1 / 0 / 치료능력부여
- 능력_규칙설명: 치료능력 / AP1 이상으로 공격시 다른 아군 전체의 능력치가 원래대로 회복.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +2 / +1 / 0 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+2;dp=+1 | while_equipped | high | ∅
  - r2 | 치료능력부여 | passive | ∅ | ∅ | equipped_unit | grant_skill | skill=치료능력 | while_equipped | high | ∅
  - r3 | AP1 이상으로 공격시 다른 아군 전체의 능력치가 원래대로 회복 | on_attack | AP ≥ 1 | ∅ | all_allies | reset_stats | ∅ | instant | medium | '다른 아군 전체'이므로 효과 소유 유닛 자신은 제외

### X01584 | 워해머 | 아이템 | 카드 1장
- 효과문: +3 / 0 / 0   +10% / 방패파괴기술부여
- 능력_규칙설명: 방패파괴 : AP1 이상으로 공격시 상대의 DP=0. / ☆ 상성효과 : HP+3, DC-1. / ☆ 상성카드 : 결혼준비단장.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +3 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+3 | while_equipped | high | ∅
  - r2 | +10% | passive | ∅ | ∅ | equipped_unit | modify_coin | coin_rate=+10% | while_equipped | high | ∅
  - r3 | 방패파괴기술부여 | passive | ∅ | ∅ | equipped_unit | grant_skill | skill=방패파괴 | while_equipped | high | ∅
  - r4 | 상대의 DP=0 | on_attack | AP ≥ 1 | ∅ | opponent | set_stats | dp=0 | n_turns:1 | high | ∅
  - r5 | HP+3 | passive | 워해머 장착; 상성카드=결혼준비단장 | ∅ | equipped_unit | modify_stats | hp=+3 | while_equipped | medium | 상성효과: 결혼준비단장 대상
  - r6 | DC-1 | passive | 워해머 장착; 상성카드=결혼준비단장 | ∅ | equipped_unit | modify_coin | dp_coin=-1 | while_equipped | medium | DC 의미 미확정; C/AC/DC/HC=코인 계열(사용자 확인 12-10)

### X01585 | 타워실드 | 아이템 | 카드 1장
- 효과문: +2 / +2 / 0 / 돌진공격기술부여
- 능력_규칙설명: 돌진공격 / 상대를 공격시 자신의 AP에 DP를 더해 공격. / 상성카드 : 제라드 / 상성효과 : Hp+1
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +2 / +2 / 0 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+2;dp=+2 | while_equipped | high | ∅
  - r2 | 돌진공격기술부여 | passive | ∅ | ∅ | equipped_unit | grant_skill | skill=돌진공격 | while_equipped | high | ∅
  - r3 | 상대를 공격시 자신의 AP에 DP를 더해 공격 | on_attack | ∅ | ∅ | self | set_attack_power | AP+DP | this_attack | high | ∅
  - r4 | Hp+1 | passive | 타워실드 장착; 상성카드=제라드 | ∅ | equipped_unit | modify_stats | hp=+1 | while_equipped | medium | ∅

### X01588 | 전설의왕관 | 아이템 | 카드 1장
- 효과문: +1 / +1 / +1 C+1 +10% / ※ 아이템빌드업(응축부여)
- 능력_규칙설명: 마일리지상점이동 / ※ 아이템빌드업(응축부여) : 장착한 유닛에게 응축상태를 2턴간 부여한다. / (아이템 장착시 1턴이 적용되어 다음턴에 유지비1이 유소울1로 변경되어 총 1개의 유지비만 변경되게 됩니다). / ★ 응축상태 : 소울코스트시 자신의 유지비 1개를 유소울로 바꾼다. / 상성카드 : 전설의기사 / 상성효과 : AP+1
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | AP+1 | passive | 전설의왕관 장착; 상성카드=전설의기사 | ∅ | equipped_unit | modify_stats | ap=+1 | while_equipped | medium | 상성효과
  - r2 | +1 / +1 / +1 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+1;dp=+1;hp=+1 | while_equipped | high | ∅
  - r3 | C+1 | passive | ∅ | ∅ | equipped_unit | modify_coin | coin=+1 | while_equipped | medium | C 의미 미확정; C/AC/DC/HC=코인 계열(사용자 확인 12-10)
  - r4 | +10% | passive | ∅ | ∅ | equipped_unit | modify_coin | coin_rate=+10% | while_equipped | high | ∅
  - r5 | 장착한 유닛에게 응축상태를 2턴간 부여한다 | on_equip | ∅ | ∅ | equipped_unit | apply_status | status=응축 | n_turns:2 | high | ∅
  - r6 | 소울코스트시 자신의 유지비 1개를 유소울로 바꾼다 | on_soul_cost | 응축상태 보유 | ∅ | equipped_unit | convert_soul | from=유지비;to=유소울;count=1 | instant | medium | ∅
  - r7 | 마일리지상점이동 | passive | ∅ | ∅ | self | none | ∅ | instant | high | 획득처 정보, 실행 효과 없음

### X01592 | 나무가면 | 아이템 | 카드 1장
- 효과문: +1 / 0 / +2 +5% / 조롱공격기술부여
- 능력_규칙설명: 조롱공격 : AP1 이상으로 공격시 상대의 HP=1, 감소한 HP가 AP에 더해진다. / ☆ 상성효과 : AP/HP+2. / ☆ 상성카드: 래빗시프.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +1 / 0 / +2 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+1;hp=+2 | while_equipped | high | ∅
  - r2 | +5% | passive | ∅ | ∅ | equipped_unit | modify_coin | coin_rate=+5% | while_equipped | high | ∅
  - r3 | 조롱공격기술부여 | passive | ∅ | ∅ | equipped_unit | grant_skill | skill=조롱공격 | while_equipped | high | ∅
  - r4 | AP1 이상으로 공격시 상대의 HP=1 | on_attack | AP ≥ 1 | ∅ | opponent | set_stats | hp=1 | n_turns:1 | high | ∅
  - r5 | 감소한 HP가 AP에 더해진다 | on_attack | AP ≥ 1 | ∅ | opponent | add_bonus_damage | 상대의 감소한 HP | this_attack | medium | ∅
  - r6 | AP/HP+2 | passive | 나무가면 장착; 상성카드=래빗시프 | ∅ | equipped_unit | modify_stats | ap=+2;hp=+2 | while_equipped | medium | 상성효과

### X01593 | 전투투구 | 아이템 | 카드 1장
- 효과문: 0 / =1 / +1 / 기술봉쇄기술부여
- 능력_규칙설명: 기술봉쇄 / AP1 이상으로 공격시 상대의 특수기술이 일반기술로 바뀐다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +1 | passive | ∅ | ∅ | equipped_unit | modify_stats | hp=+1 | while_equipped | high | ∅
  - r2 | =1 | passive | ∅ | ∅ | equipped_unit | set_stats | dp=1 | while_equipped | high | ∅
  - r3 | 기술봉쇄기술부여 | passive | ∅ | ∅ | equipped_unit | grant_skill | skill=기술봉쇄 | while_equipped | high | ∅
  - r4 | AP1 이상으로 공격시 상대의 특수기술이 일반기술로 바뀐다 | on_attack | AP ≥ 1 | ∅ | opponent | replace_skill | skill=일반기술 | n_turns:1 | medium | 원문 표현은 일반기술이며 일반공격과 동일한지 미확정

### X01596 | 은해골투구 | 아이템 | 카드 1장
- 효과문: 0 / +1 / +2 C-1
- 능력_규칙설명: 듀얼 유닛과 아이템 카드는 핸드에서 소각장으로 버릴 경우 자신의 소환 소울에 구성된 유소울이 속성별로 각각 1씩 생성됩니다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 0 / +1 / +2 | passive | ∅ | ∅ | equipped_unit | modify_stats | dp=+1;hp=+2 | while_equipped | high | ∅
  - r2 | C-1 | passive | ∅ | ∅ | equipped_unit | modify_coin | coin=-1 | while_equipped | medium | C 의미 미확정; C/AC/DC/HC=코인 계열(사용자 확인 12-10)
  - r3 | 듀얼 유닛과 아이템 카드는 핸드에서 소각장으로 버릴 경우 | on_discard | 듀얼 유닛 또는 아이템 카드가 핸드에서 소각장으로 버려짐 | ∅ | own_player | generate_soul | type=소환 소울에 구성된 유소울;count=속성별 1 | instant | medium | ∅

### X01597 | 켄의룬 | 아이템 | 카드 1장
- 효과문: +2 / 0 / +3 +10% / 자폭공격기술부여
- 능력_규칙설명: 자폭공격 / 자신의 AP/DP/HP를 모두 더해서 공격한다. 공격후 소멸. / 듀얼 유닛과 아이템 카드는 핸드에서 소각장으로 버릴 경우 자신의 소환 소울에 구성된 유소울이 속성별로 각각 1씩 생성됩니다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +2 / 0 / +3 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+2;hp=+3 | while_equipped | high | ∅
  - r2 | +10% | passive | ∅ | ∅ | equipped_unit | modify_coin | coin_rate=+10% | while_equipped | high | ∅
  - r3 | 자폭공격기술부여 | passive | ∅ | ∅ | equipped_unit | grant_skill | skill=자폭공격 | while_equipped | high | ∅
  - r4 | 자신의 AP/DP/HP를 모두 더해서 공격한다 | on_attack | ∅ | ∅ | self | set_attack_power | AP+DP+HP | this_attack | high | ∅
  - r5 | 공격후 소멸 | on_attack | 공격 후 | ∅ | self | destroy | ∅ | instant | medium | 소멸과 파괴의 엔진 처리 동일성 미확정
  - r6 | 듀얼 유닛과 아이템 카드는 핸드에서 소각장으로 버릴 경우 | on_discard | 듀얼 유닛 또는 아이템 카드가 핸드에서 소각장으로 버려짐 | ∅ | own_player | generate_soul | type=소환 소울에 구성된 유소울;count=속성별 1 | instant | medium | ∅

### X01598 | 레드아이스링 | 아이템 | 카드 1장
- 효과문: +4 / +1 / 0 / 방어무시기술부여
- 능력_규칙설명: 방어무시 / 상대의 DP를 무시하고 HP를 직접공격한다. / 듀얼 유닛과 아이템 카드는 핸드에서 소각장으로 버릴 경우 자신의 소환 소울에 구성된 유소울이 속성별로 각각 1씩 생성됩니다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +4 / +1 / 0 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+4;dp=+1 | while_equipped | high | ∅
  - r2 | 방어무시기술부여 | passive | ∅ | ∅ | equipped_unit | grant_skill | skill=방어무시 | while_equipped | high | ∅
  - r3 | 상대의 DP를 무시하고 HP를 직접공격한다 | on_attack | ∅ | ∅ | opponent | ignore_dp | ∅ | this_attack | high | ∅
  - r4 | 듀얼 유닛과 아이템 카드는 핸드에서 소각장으로 버릴 경우 | on_discard | 듀얼 유닛 또는 아이템 카드가 핸드에서 소각장으로 버려짐 | ∅ | own_player | generate_soul | type=소환 소울에 구성된 유소울;count=속성별 1 | instant | medium | ∅

### X01599 | 흑단목지팡이 | 아이템 | 카드 1장
- 효과문: =6 / 0 / +2 +5%
- 능력_규칙설명: 듀얼 유닛과 아이템 카드는 핸드에서 소각장으로 버릴 경우 자신의 소환 소울에 구성된 유소울이 속성별로 각각 1씩 생성됩니다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | =6 | passive | ∅ | ∅ | equipped_unit | set_stats | ap=6 | while_equipped | high | ∅
  - r2 | +2 | passive | ∅ | ∅ | equipped_unit | modify_stats | hp=+2 | while_equipped | high | ∅
  - r3 | +5% | passive | ∅ | ∅ | equipped_unit | modify_coin | coin_rate=+5% | while_equipped | high | ∅
  - r4 | 듀얼 유닛과 아이템 카드는 핸드에서 소각장으로 버릴 경우 | on_discard | 듀얼 유닛 또는 아이템 카드가 핸드에서 소각장으로 버려짐 | ∅ | own_player | generate_soul | type=소환 소울에 구성된 유소울;count=속성별 1 | instant | medium | ∅

### X01600 | 나무뿌리창 | 아이템 | 카드 1장
- 효과문: +2 / 0 / +2 / 무기봉쇄기술부여
- 능력_규칙설명: 무기봉쇄 / AP1 이상으로 공격시 상대가 장비면 상대는 AP,DP=0 이 된다. / 듀얼 유닛과 아이템 카드는 핸드에서 소각장으로 버릴 경우 자신의 소환 소울에 구성된 유소울이 속성별로 각각 1씩 생성됩니다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +2 / 0 / +2 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+2;dp=0;hp=+2 | while_equipped | high | ∅
  - r2 | 무기봉쇄기술부여 | passive | ∅ | ∅ | equipped_unit | grant_skill | skill=무기봉쇄 | while_equipped | high | ∅
  - r3 | AP1 이상으로 공격시 상대가 장비면 상대는 AP,DP=0 이 된다 | on_attack | AP ≥ 1; 상대가 장비 | ∅ | opponent | set_stats | ap=0;dp=0 | n_turns:1 | high | ∅
  - r4 | 듀얼 유닛과 아이템 카드는 핸드에서 소각장으로 버릴 경우 자신의 소환 소울에 구성된 유소울이 속성별로 각각 1씩 생성됩니다 | on_discard | 핸드에서 소각장으로 버릴 때 | ∅ | own_player | generate_soul | 유소울=소환 소울 구성 속성별 1 | instant | medium | 아이템 공통 소각 규칙

### X01601 | 번개의모래 | 아이템 | 카드 1장
- 효과문: +1 / 0 / +2 / 솔버스트기술부여
- 능력_규칙설명: 솔버스트 / 준비턴에 남은 무소울만큼 자신의 AP에 더하여 공격한다. / 듀얼 유닛과 아이템 카드는 핸드에서 소각장으로 버릴 경우 자신의 소환 소울에 구성된 유소울이 속성별로 각각 1씩 생성됩니다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +1 / 0 / +2 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+1;dp=0;hp=+2 | while_equipped | high | ∅
  - r2 | 솔버스트기술부여 | passive | ∅ | ∅ | equipped_unit | grant_skill | skill=솔버스트 | while_equipped | high | ∅
  - r3 | 준비턴에 남은 무소울만큼 자신의 AP에 더하여 공격 | on_attack | 준비턴에 남은 무소울 수 | ∅ | self | set_attack_power | AP+준비턴에 남은 무소울 | this_attack | high | ∅
  - r4 | 듀얼 유닛과 아이템 카드는 핸드에서 소각장으로 버릴 경우 자신의 소환 소울에 구성된 유소울이 속성별로 각각 1씩 생성됩니다 | on_discard | 핸드에서 소각장으로 버릴 때 | ∅ | own_player | generate_soul | 유소울=소환 소울 구성 속성별 1 | instant | medium | 아이템 공통 소각 규칙

### X01602 | 텔레포팅미러 | 아이템 | 카드 1장
- 효과문: 0 / +1 / +2 -10% / 공격복제기술부여
- 능력_규칙설명: 공격복제 / AP1 이상으로 공격시 상대의 AP로 공격한다. / 듀얼 유닛과 아이템 카드는 핸드에서 소각장으로 버릴 경우 자신의 소환 소울에 구성된 유소울이 속성별로 각각 1씩 생성됩니다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 0 / +1 / +2 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=0;dp=+1;hp=+2 | while_equipped | high | ∅
  - r2 | -10% | passive | ∅ | ∅ | equipped_unit | modify_coin | coin_rate=-10% | while_equipped | high | ∅
  - r3 | 공격복제기술부여 | passive | ∅ | ∅ | equipped_unit | grant_skill | skill=공격복제 | while_equipped | high | ∅
  - r4 | AP1 이상으로 공격시 상대의 AP로 공격한다 | on_attack | AP ≥ 1 | ∅ | self | set_attack_power | 상대 AP | this_attack | medium | 상대 AP를 공격 수치로 사용하는 규칙 해석
  - r5 | 듀얼 유닛과 아이템 카드는 핸드에서 소각장으로 버릴 경우 자신의 소환 소울에 구성된 유소울이 속성별로 각각 1씩 생성됩니다 | on_discard | 핸드에서 소각장으로 버릴 때 | ∅ | own_player | generate_soul | 유소울=소환 소울 구성 속성별 1 | instant | medium | 아이템 공통 소각 규칙

### X01603 | 조커의마스크 | 아이템 | 카드 1장
- 효과문: +1 / +1 / +1 -10% / 조롱공격기술부여
- 능력_규칙설명: 조롱공격 / AP1 이상으로 공격시 상대의 HP=1, 감소한 HP가 AP에 더해진다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +1 / +1 / +1 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+1;dp=+1;hp=+1 | while_equipped | high | ∅
  - r2 | -10% | passive | ∅ | ∅ | equipped_unit | modify_coin | coin_rate=-10% | while_equipped | high | ∅
  - r3 | 조롱공격기술부여 | passive | ∅ | ∅ | equipped_unit | grant_skill | skill=조롱공격 | while_equipped | high | ∅
  - r4 | AP1 이상으로 공격시 상대의 HP=1 | on_attack | AP ≥ 1 | ∅ | opponent | set_stats | hp=1 | n_turns:1 | high | ∅
  - r5 | 감소한 HP가 AP에 더해진다 | on_attack | AP ≥ 1; 조롱공격으로 HP 감소 | ∅ | opponent | add_bonus_damage | 감소한 HP | this_attack | medium | HP 감소량을 추가 공격 데미지로 적용

### X01604 | 마신군주반지 | 아이템 | 카드 1장
- 효과문: 0 / ▼2 / +1 / 흡혈공격기술부여
- 능력_규칙설명: 흡혈공격 / AP1 이상으로 공격시 상대에게 준 HP 데미지의 50%를(올림) 자신의 HP에 더한다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 0 / ▼2 / +1 | passive | ∅ | ∅ | equipped_unit | modify_stats | dp=▼2;hp=+1 | while_equipped | medium | ∅
  - r2 | 흡혈공격기술부여 | passive | ∅ | ∅ | equipped_unit | grant_skill | skill=흡혈공격 | while_equipped | high | ∅
  - r3 | AP1 이상으로 공격시 상대에게 준 HP 데미지의 50%를(올림) 자신의 HP에 더한다 | on_attack | AP ≥ 1; 상대에게 준 HP 데미지 | ∅ | self | modify_stats | hp=+(준 HP 데미지의 50%, 올림) | this_attack | medium | 흡혈 회복량은 전투 중 임시 증가로 기록

### X01610 | 파이어티아라 | 아이템 | 카드 1장
- 효과문: +1 / +1 / 0 +10% / 혼란공격기술부여
- 능력_규칙설명: 혼란공격 : AP1 이상으로 공격시 상대의 AP와 HP가 바뀐다. / ☆ 상성효과 : DP/HP+1 HC+2. / ☆ 상성카드 : 불지옥의천사.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +1 / +1 / 0 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+1;dp=+1;hp=0 | while_equipped | high | ∅
  - r2 | +10% | passive | ∅ | ∅ | equipped_unit | modify_coin | coin_rate=+10% | while_equipped | high | ∅
  - r3 | 혼란공격기술부여 | passive | ∅ | ∅ | equipped_unit | grant_skill | skill=혼란공격 | while_equipped | high | ∅
  - r4 | AP1 이상으로 공격시 상대의 AP와 HP가 바뀐다 | on_attack | AP ≥ 1 | ∅ | opponent | swap_stats | ap<->hp | n_turns:1 | high | ∅
  - r5 | DP/HP+1 | passive | 상성카드=불지옥의천사 | ∅ | equipped_unit | modify_stats | dp=+1;hp=+1 | while_equipped | medium | 상성효과의 HC+2는 허용 스탯 정의가 없어 미확정
  - r6 | HC+2 | passive | 상성카드=불지옥의천사 | ∅ | equipped_unit | other | HC+2 | while_equipped | low | HC 의미 미확정
  - r7 | 상성카드 : 불지옥의천사 | passive | 상성카드=불지옥의천사 | ∅ | equipped_unit | none | ∅ | instant | high | 상성 조건 대상 카드명; 기간정리1210:R4b

### X01616 | 본타워 | 아이템 | 카드 1장
- 효과문: +4 / 0 / 0 / 혼령부활기술부여
- 능력_규칙설명: 혼령부활 / 자신 파괴시, 아군 무덤의 유니트 모두 소각. 소각 후 소각 수만큼 다음턴 무소울이 생성된다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +4 / 0 / 0 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+4;dp=0;hp=0 | while_equipped | high | ∅
  - r2 | 혼령부활기술부여 | passive | ∅ | ∅ | equipped_unit | grant_skill | skill=혼령부활 | while_equipped | high | ∅
  - r3 | 자신 파괴시, 아군 무덤의 유니트 모두 소각 | on_destroy | 자신 파괴 | ∅ | ally_discard_pile | discard_card | count=all;type=유니트 | instant | medium | 무덤의 유니트 소각 처리
  - r4 | 소각 후 소각 수만큼 다음턴 무소울이 생성된다 | on_destroy | 소각한 유니트 수 | ∅ | own_player | generate_soul | 무소울=소각한 유니트 수;when=next_turn | instant | medium | 생성 시점은 다음 턴

### X01618 | 수왕의동상 | 아이템 | 카드 1장
- 효과문: +3 / =2 / 0 / 워터프리즈기술부여
- 능력_규칙설명: 워터프리즈 / 자신 파괴시, 적군 유니트 중 행동가능상태인 유닛 1을 행동불능 상태로 만든다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +3 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+3 | while_equipped | high | ∅
  - r2 | =2 | passive | ∅ | ∅ | equipped_unit | set_stats | dp=2 | while_equipped | high | ∅
  - r3 | 워터프리즈기술부여 | passive | ∅ | ∅ | equipped_unit | grant_skill | skill=워터프리즈 | while_equipped | high | ∅
  - r4 | 자신 파괴시, 적군 유니트 중 행동가능상태인 유닛 1을 행동불능 상태로 만든다 | on_destroy | 자신 파괴; 행동가능상태인 적 유닛 | ∅ | all_enemies | apply_status | status=행동불능;count=1 | n_turns:1 | medium | 행동가능 대상 중 1체 선택; 상태 지속 종료 조건은 원문 미기재

### X01621 | 파라오의관 | 아이템 | 카드 1장
- 효과문: +3 / 0 / +2 / 사자부활기술부여
- 능력_규칙설명: 사자부활 / 기술 보유 유니트가 파괴시 동일한 유니트가 핸드에 생성된다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +3 / 0 / +2 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+3;dp=0;hp=+2 | while_equipped | high | ∅
  - r2 | 사자부활기술부여 | passive | ∅ | ∅ | equipped_unit | grant_skill | skill=사자부활 | while_equipped | high | ∅
  - r3 | 기술 보유 유니트가 파괴시 동일한 유니트가 핸드에 생성된다 | on_destroy | 기술 보유 유닛 파괴 | ∅ | ally_hand_all | create_card | same_unit=파괴된 유닛;count=1 | instant | medium | 기술 보유 유닛 파괴시 핸드 생성

### X01623 | 조커박스 | 아이템 | 카드 1장
- 효과문: 0 / +1 / +1 / 조롱공격기술부여
- 능력_규칙설명: 조롱공격 / AP1 이상으로 공격시 상대의 HP=1, 감소한 HP가 AP에 더해진다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 0 / +1 / +1 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=0;dp=+1;hp=+1 | while_equipped | high | ∅
  - r2 | 조롱공격기술부여 | passive | ∅ | ∅ | equipped_unit | grant_skill | skill=조롱공격 | while_equipped | high | ∅
  - r3 | AP1 이상으로 공격시 상대의 HP=1 | on_attack | AP ≥ 1 | ∅ | opponent | set_stats | hp=1 | n_turns:1 | high | ∅
  - r4 | 감소한 HP가 AP에 더해진다 | on_attack | AP ≥ 1; 조롱공격으로 HP 감소 | ∅ | opponent | add_bonus_damage | 감소한 HP | this_attack | medium | 감소 HP만큼 추가 데미지

### X01625 | 환상의망토 | 아이템 | 카드 1장
- 효과문: -1 / +1 / +1 C+1 +5%
- 능력_규칙설명: ☆ 상성효과 : DP+1, HP+2 +10%. / ☆ 상성카드 : 미지의검사.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | -1 / +1 / +1 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=-1;dp=+1;hp=+1 | while_equipped | high | ∅
  - r2 | C+1 | passive | ∅ | ∅ | equipped_unit | modify_coin | coin=+1 | while_equipped | medium | C 표기 의미 미확정; C/AC/DC/HC=코인 계열(사용자 확인 12-10)
  - r3 | +5% | passive | ∅ | ∅ | equipped_unit | modify_coin | coin_rate=+5% | while_equipped | high | ∅
  - r4 | DP+1, HP+2 | passive | 상성카드=미지의검사 | ∅ | equipped_unit | modify_stats | dp=+1;hp=+2 | while_equipped | medium | 상성 대상 미지의검사
  - r5 | +10% | passive | 상성카드=미지의검사 | ∅ | equipped_unit | modify_coin | coin_rate=+10% | while_equipped | medium | 상성 대상 미지의검사
  - r6 | 상성카드 : 미지의검사 | passive | 상성카드=미지의검사 | ∅ | equipped_unit | none | ∅ | instant | high | 기간정리1210:R4b

### X01626 | 네잎클로버 | 아이템 | 카드 1장
- 효과문: -1 / 0 / +2 +15%
- 능력_규칙설명: ☆ 상성효과 : AP+1. / ☆ 상성카드 : 매지컬트리, 데블트리, 이모탈트리, 손드트리, 트리언트, 나무귀신, 정령의수목.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | -1 / 0 / +2 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=-1;dp=0;hp=+2 | while_equipped | high | ∅
  - r2 | +15% | passive | ∅ | ∅ | equipped_unit | modify_coin | coin_rate=+15% | while_equipped | high | ∅
  - r3 | AP+1 | passive | 상성카드=매지컬트리, 데블트리, 이모탈트리, 손드트리, 트리언트, 나무귀신, 정령의수목 | ∅ | equipped_unit | modify_stats | ap=+1 | while_equipped | medium | 상성 카드 목록에 적용
  - r4 | 상성카드 : 매지컬트리, 데블트리, 이모탈트리, 손드트리, 트리언트, 나무귀신, 정령의수목 | passive | 상성 카드 목록에 해당 | ∅ | equipped_unit | none | ∅ | instant | high | 기간정리1210:R4b

### X01628 | 록숄더 | 아이템 | 카드 1장
- 효과문: +1 / =2 / 0 +5% / 은폐공격기술부여
- 능력_규칙설명: 은폐공격 : 공격시 자신의 DP+1. / ☆ 상성효과 : AP+1, HP+2, AC+1. / ☆ 상성카드 : 일격의승부사.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +1 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+1 | while_equipped | high | ∅
  - r2 | =2 | passive | ∅ | ∅ | equipped_unit | set_stats | dp=2 | while_equipped | high | ∅
  - r3 | +5% | passive | ∅ | ∅ | equipped_unit | modify_coin | coin_rate=+5% | while_equipped | high | ∅
  - r4 | 은폐공격기술부여 | passive | ∅ | ∅ | equipped_unit | grant_skill | skill=은폐공격 | while_equipped | high | ∅
  - r5 | 공격시 자신의 DP+1 | on_attack | ∅ | ∅ | self | modify_stats | dp=+1 | this_attack | high | ∅
  - r6 | AP+1, HP+2, AC+1 | passive | 상성카드=일격의승부사 | ∅ | equipped_unit | modify_stats | ap=+1;hp=+2 | while_equipped | medium | AC 의미 미확정
  - r7 | AP+1, HP+2, AC+1 | passive | 상성카드=일격의승부사 | ∅ | equipped_unit | modify_coin | ap_coin=+1 | while_equipped | medium | AC 의미 미확정; Claude 분리(12-10)
  - r8 | 상성카드 : 일격의승부사 | passive | 상성카드=일격의승부사 | ∅ | equipped_unit | none | ∅ | instant | high | 기간정리1210:R4b

### X01630 | 블러드본랜스 | 아이템 | 카드 1장
- 효과문: +4 / +1 / 0 +10%
- 능력_규칙설명: 듀얼 유닛과 아이템 카드는 핸드에서 소각장으로 버릴 경우 자신의 소환 소울에 구성된 유소울이 속성별로 각각 1씩 생성됩니다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +4 / +1 / 0 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+4;dp=+1;hp=0 | while_equipped | high | ∅
  - r2 | +10% | passive | ∅ | ∅ | equipped_unit | modify_coin | coin_rate=+10% | while_equipped | high | ∅
  - r3 | 듀얼 유닛과 아이템 카드는 핸드에서 소각장으로 버릴 경우 자신의 소환 소울에 구성된 유소울이 속성별로 각각 1씩 생성됩니다 | on_discard | 핸드에서 소각장으로 버릴 때 | ∅ | own_player | generate_soul | 유소울=소환 소울 구성 속성별 1 | instant | medium | 아이템 공통 소각 규칙

### X01631 | 루비소드 | 아이템 | 카드 1장
- 효과문: +2 / 0 / +1 C+1
- 능력_규칙설명: 듀얼 유닛과 아이템 카드는 핸드에서 소각장으로 버릴 경우 자신의 소환 소울에 구성된 유소울이 속성별로 각각 1씩 생성됩니다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +2 / 0 / +1 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+2;dp=0;hp=+1 | while_equipped | high | ∅
  - r2 | C+1 | passive | ∅ | ∅ | equipped_unit | modify_coin | coin=+1 | while_equipped | medium | C 표기 의미 미확정; C/AC/DC/HC=코인 계열(사용자 확인 12-10)
  - r3 | 듀얼 유닛과 아이템 카드는 핸드에서 소각장으로 버릴 경우 자신의 소환 소울에 구성된 유소울이 속성별로 각각 1씩 생성됩니다 | on_discard | 핸드에서 소각장으로 버릴 때 | ∅ | own_player | generate_soul | 유소울=소환 소울 구성 속성별 1 | instant | medium | 아이템 공통 소각 규칙

### X01632 | 물정령의샌들 | 아이템 | 카드 1장
- 효과문: 0 / 0 / +3 +5% / 혼란공격기술부여
- 능력_규칙설명: 혼란공격 / AP1 이상으로 공격시 상대의 AP와 HP가 바뀐다. / 듀얼 유닛과 아이템 카드는 핸드에서 소각장으로 버릴 경우 자신의 소환 소울에 구성된 유소울이 속성별로 각각 1씩 생성됩니다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 0 / 0 / +3 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=0;dp=0;hp=+3 | while_equipped | high | ∅
  - r2 | +5% | passive | ∅ | ∅ | equipped_unit | modify_coin | coin_rate=+5% | while_equipped | high | ∅
  - r3 | 혼란공격기술부여 | passive | ∅ | ∅ | equipped_unit | grant_skill | skill=혼란공격 | while_equipped | high | ∅
  - r4 | AP1 이상으로 공격시 상대의 AP와 HP가 바뀐다 | on_attack | AP ≥ 1 | ∅ | opponent | swap_stats | ap<->hp | n_turns:1 | high | ∅
  - r5 | 듀얼 유닛과 아이템 카드는 핸드에서 소각장으로 버릴 경우 자신의 소환 소울에 구성된 유소울이 속성별로 각각 1씩 생성됩니다 | on_discard | 핸드에서 소각장으로 버릴 때 | ∅ | own_player | generate_soul | 유소울=소환 소울 구성 속성별 1 | instant | medium | 아이템 공통 소각 규칙

### X01633 | 네추럴링 | 아이템 | 카드 1장
- 효과문: 0 / ▲1 / +1 +10%
- 능력_규칙설명: 듀얼 유닛과 아이템 카드는 핸드에서 소각장으로 버릴 경우 자신의 소환 소울에 구성된 유소울이 속성별로 각각 1씩 생성됩니다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 0 / ▲1 / +1 | passive | ∅ | ∅ | equipped_unit | modify_stats | dp=▲1;hp=+1 | while_equipped | medium | ∅
  - r2 | +10% | passive | ∅ | ∅ | equipped_unit | modify_coin | coin_rate=+10% | while_equipped | high | ∅
  - r3 | 듀얼 유닛과 아이템 카드는 핸드에서 소각장으로 버릴 경우 자신의 소환 소울에 구성된 유소울이 속성별로 각각 1씩 생성됩니다 | on_discard | 핸드에서 소각장으로 버릴 때 | ∅ | own_player | generate_soul | 유소울=소환 소울 구성 속성별 1 | instant | medium | 아이템 공통 소각 규칙

### X01634 | 생명의물약 | 아이템 | 카드 1장
- 효과문: 0 / +1 / +3
- 능력_규칙설명: 듀얼 유닛과 아이템 카드는 핸드에서 소각장으로 버릴 경우 자신의 소환 소울에 구성된 유소울이 속성별로 각각 1씩 생성됩니다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 0 / +1 / +3 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=0;dp=+1;hp=+3 | while_equipped | high | ∅
  - r2 | 듀얼 유닛과 아이템 카드는 핸드에서 소각장으로 버릴 경우 자신의 소환 소울에 구성된 유소울이 속성별로 각각 1씩 생성됩니다 | on_discard | 핸드에서 소각장으로 버릴 때 | ∅ | own_player | generate_soul | 유소울=소환 소울 구성 속성별 1 | instant | medium | 아이템 공통 소각 규칙

### X01635 | 나무꾼의도끼 | 아이템 | 카드 1장
- 효과문: ▲9 / 0 / 0
- 능력_규칙설명: 듀얼 유닛과 아이템 카드는 핸드에서 소각장으로 버릴 경우 자신의 소환 소울에 구성된 유소울이 속성별로 각각 1씩 생성됩니다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | ▲9 / 0 / 0 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=▲9 | while_equipped | medium | ∅
  - r2 | 듀얼 유닛과 아이템 카드는 핸드에서 소각장으로 버릴 경우 자신의 소환 소울에 구성된 유소울이 속성별로 각각 1씩 생성됩니다 | on_discard | 핸드에서 소각장으로 버릴 때 | ∅ | own_player | generate_soul | 유소울=소환 소울 구성 속성별 1 | instant | medium | 아이템 공통 소각 규칙

### X01636 | 하프엔젤동상 | 아이템 | 카드 1장
- 효과문: 0 / 0 / +2 / 흡혈공격기술부여
- 능력_규칙설명: 흡혈공격 / AP1 이상으로 공격시 상대에게 준 HP 데미지의 50%를(올림) 자신의 HP에 더한다. / 듀얼 유닛과 아이템 카드는 핸드에서 소각장으로 버릴 경우 자신의 소환 소울에 구성된 유소울이 속성별로 각각 1씩 생성됩니다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 0 / 0 / +2 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=0;dp=0;hp=+2 | while_equipped | high | ∅
  - r2 | 흡혈공격기술부여 | passive | ∅ | ∅ | equipped_unit | grant_skill | skill=흡혈공격 | while_equipped | high | ∅
  - r3 | AP1 이상으로 공격시 상대에게 준 HP 데미지의 50%를(올림) 자신의 HP에 더한다 | on_attack | AP ≥ 1; 상대에게 준 HP 데미지 | ∅ | self | modify_stats | hp=+(준 HP 데미지의 50%, 올림) | this_attack | medium | 흡혈 회복량은 전투 중 임시 증가로 기록
  - r4 | 듀얼 유닛과 아이템 카드는 핸드에서 소각장으로 버릴 경우 자신의 소환 소울에 구성된 유소울이 속성별로 각각 1씩 생성됩니다 | on_discard | 핸드에서 소각장으로 버릴 때 | ∅ | own_player | generate_soul | 유소울=소환 소울 구성 속성별 1 | instant | medium | 아이템 공통 소각 규칙

### X01637 | 제식용단검 | 아이템 | 카드 1장
- 효과문: =3 / 0 / +2 / 광분공격기술부여
- 능력_규칙설명: 광분공격 / 공격시 자신의 HP=1, 감소한 HP가 AP에 더해진다.(추가데미지)
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | =3 | passive | ∅ | ∅ | equipped_unit | set_stats | ap=3 | while_equipped | high | ∅
  - r2 | +2 | passive | ∅ | ∅ | equipped_unit | modify_stats | hp=+2 | while_equipped | high | ∅
  - r3 | 광분공격기술부여 | passive | ∅ | ∅ | equipped_unit | grant_skill | skill=광분공격 | while_equipped | high | ∅
  - r4 | 공격시 자신의 HP=1 | on_attack | ∅ | ∅ | self | set_stats | hp=1 | this_attack | medium | 광분공격의 HP 설정은 전투 중 적용
  - r5 | 감소한 HP가 AP에 더해진다.(추가데미지) | on_attack | 공격시 HP 감소 | ∅ | opponent | add_bonus_damage | 감소한 HP | this_attack | medium | HP 감소량을 추가 데미지로 적용

### X01638 | 수룡지느러미 | 아이템 | 카드 1장
- 효과문: 0 / 0 / +2 C+1
- 능력_규칙설명: ☆ 상성효과 : HP+1 : 시서펜트, 수룡 / HP+1, 코인률+10% : 트윈그릭. / ☆ 상성카드 : 시서펜트, 수룡, 트윈그릭.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 0 / 0 / +2 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=0;dp=0;hp=+2 | while_equipped | high | ∅
  - r2 | C+1 | passive | ∅ | ∅ | equipped_unit | modify_coin | coin=+1 | while_equipped | medium | C 표기 의미 미확정; C/AC/DC/HC=코인 계열(사용자 확인 12-10)
  - r3 | HP+1 : 시서펜트, 수룡 | passive | 상성카드=시서펜트, 수룡 | ∅ | equipped_unit | modify_stats | hp=+1 | while_equipped | high | ∅
  - r4 | HP+1 | passive | 상성카드=트윈그릭 | ∅ | equipped_unit | modify_stats | hp=+1 | while_equipped | high | ∅
  - r5 | 코인률+10% | passive | 상성카드=트윈그릭 | ∅ | equipped_unit | modify_coin | coin_rate=+10% | while_equipped | high | ∅
  - r6 | 상성카드 : 시서펜트, 수룡, 트윈그릭 | passive | 상성 카드 목록에 해당 | ∅ | equipped_unit | none | ∅ | instant | high | 기간정리1210:R4b

### X01644 | 뱀피릭건틀렛 | 아이템 | 카드 1장
- 효과문: -1 / +2 / 0 +10% / 흡혈공격기술부여
- 능력_규칙설명: 흡혈공격 / AP1 이상으로 공격시 상대에게 준 HP 데미지의 50%를(올림) 자신의 HP에 더한다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | -1 / +2 / 0 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=-1;dp=+2;hp=0 | while_equipped | high | ∅
  - r2 | +10% | passive | ∅ | ∅ | equipped_unit | modify_coin | coin_rate=+10% | while_equipped | high | ∅
  - r3 | 흡혈공격기술부여 | passive | ∅ | ∅ | equipped_unit | grant_skill | skill=흡혈공격 | while_equipped | high | ∅
  - r4 | AP1 이상으로 공격시 상대에게 준 HP 데미지의 50%를(올림) 자신의 HP에 더한다 | on_attack | AP ≥ 1; 상대에게 준 HP 데미지 | ∅ | self | modify_stats | hp=+(준 HP 데미지의 50%, 올림) | this_attack | medium | 흡혈 회복량은 전투 중 임시 증가로 기록

### X01656 | 운디네의반지 | 아이템 | 카드 1장
- 효과문: 0 / +2 / 0 C+1 / 혼란공격기술부여
- 능력_규칙설명: 혼란공격 / AP1 이상으로 공격시 상대의 AP와 HP가 바뀐다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 0 / +2 / 0 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=0;dp=+2;hp=0 | while_equipped | high | ∅
  - r2 | C+1 | passive | ∅ | ∅ | equipped_unit | modify_coin | coin=+1 | while_equipped | medium | C 표기 의미 미확정; C/AC/DC/HC=코인 계열(사용자 확인 12-10)
  - r3 | 혼란공격기술부여 | passive | ∅ | ∅ | equipped_unit | grant_skill | skill=혼란공격 | while_equipped | high | ∅
  - r4 | AP1 이상으로 공격시 상대의 AP와 HP가 바뀐다 | on_attack | AP ≥ 1 | ∅ | opponent | swap_stats | ap<->hp | n_turns:1 | high | ∅

### X01664 | 천상의예언서 | 아이템 | 카드 1장
- 효과문: +4 / 0 / 0 / 희생공격기술부여
- 능력_규칙설명: 희생공격 / AP1 이상으로 공격시 자신의 HP=1, 감소한만큼 다음 아군의 AP,HP에 더한다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +4 / 0 / 0 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+4;dp=0;hp=0 | while_equipped | high | ∅
  - r2 | 희생공격기술부여 | passive | ∅ | ∅ | equipped_unit | grant_skill | skill=희생공격 | while_equipped | high | ∅
  - r3 | AP1 이상으로 공격시 자신의 HP=1 | on_attack | AP ≥ 1 | ∅ | self | set_stats | hp=1 | this_attack | high | ∅
  - r4 | 감소한만큼 다음 아군의 AP,HP에 더한다 | on_attack | AP ≥ 1; 자신의 HP 감소 | ∅ | next_ally_field_unit | modify_stats | ap=+(감소한 HP);hp=+(감소한 HP) | n_turns:1 | medium | 다음 아군 유닛에게 감소 HP만큼 적용

### X01667 | 붉은버섯 | 아이템 | 카드 1장
- 효과문: 0 / 0 / +3 / 흡혈공격기술부여
- 능력_규칙설명: 흡혈공격 : AP1 이상으로 공격시 상대에게 준 HP 데미지의 50%를(올림) 자신의 HP에 더한다. / ☆ 상성효과 : 붉은버섯 장착시 : 카오틱비스트N _ AP/DP+2, DC-5. / ☆ 상성카드 : 카오틱비스트N.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 0 / 0 / +3 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=0;dp=0;hp=+3 | while_equipped | high | ∅
  - r2 | 흡혈공격기술부여 | passive | ∅ | ∅ | equipped_unit | grant_skill | skill=흡혈공격 | while_equipped | high | ∅
  - r3 | AP1 이상으로 공격시 상대에게 준 HP 데미지의 50%를(올림) 자신의 HP에 더한다 | on_attack | AP ≥ 1; 상대에게 준 HP 데미지 | ∅ | self | modify_stats | hp=+(준 HP 데미지의 50%, 올림) | this_attack | medium | 흡혈 회복량은 전투 중 임시 증가로 기록
  - r4 | AP/DP+2 | passive | 상성카드=카오틱비스트N; 붉은버섯 장착 | ∅ | equipped_unit | modify_stats | ap=+2;dp=+2 | while_equipped | medium | DC-5의 DC 의미 미확정
  - r5 | DC-5 | passive | 상성카드=카오틱비스트N; 붉은버섯 장착 | ∅ | equipped_unit | modify_coin | dp_coin=-5 | while_equipped | medium | DC 의미 미확정; C/AC/DC/HC=코인 계열(사용자 확인 12-10)
  - r6 | 상성카드 : 카오틱비스트N | passive | 상성카드=카오틱비스트N | ∅ | equipped_unit | none | ∅ | instant | high | 기간정리1210:R4b
