# REVIEW_048 — 효과 38개 재검수 (X02157 ~ X02209, 종류: 아이템)

이 작업은 **이미 만들어진 효과 표를 원문과 다시 대조해 틀린 곳을 찾는 일**이다. 새로 분류하는 일이 아니다. 이전 맥락은 없다고 생각하고 아래 순서를 **번호대로** 따른다.

## 순서
1. **`data/effects/review/REVIEW_RULES.md`를 끝까지 읽는다.** 판정 기준·오류 유형·출력 형식이 거기 있다. (읽지 않고 시작하면 결과를 쓸 수 없다.)
2. **`data/effects/orders/LITE_RULES.md`를 끝까지 읽는다.** 허용 값(trigger/target/operation/duration)과 확정 규칙이 거기 있다.
3. 이 파일 아래의 ID 블록을 **위에서부터 하나씩** 읽는다. 블록마다 REVIEW_RULES 3장의 순서(원문 조각 나누기 → 조각마다 대응 줄 찾기 → 줄 점검 → 판정)를 **실제로 수행**한다. 코드·키워드 검색으로 자동 판정하지 않는다.
4. ID마다 판정 한 줄을 `data/effects/review/results/REVIEW_048_verdict.csv`에 쓴다 (OK / FIX / ASK).
5. FIX인 ID는 **그 ID의 줄 전체를 고친 버전**으로 `data/effects/review/results/REVIEW_048_fixrows.csv`에 쓴다 (12열 표준 형식, REVIEW_RULES 6장).
6. 제출 전에 REVIEW_RULES 8장의 자체 점검을 한다.
7. `data/effects/PROGRESS.md` 맨 아래에 한 줄 추가하고, 작업 브랜치 `chatgpt-workspace`에만 저장한다(`main`은 읽기 전용). 그다음 **멈추고** 보고한다. 다음 주문서는 사용자가 지시할 때만 시작한다.

- 결과 파일 1: `data/effects/review/results/REVIEW_048_verdict.csv`
- 결과 파일 2: `data/effects/review/results/REVIEW_048_fixrows.csv` (FIX가 하나도 없으면 헤더만 있는 파일)
- 보고 형식(한 줄): `REVIEW_048 완료. ID 38/38, OK a / FIX b / ASK c, 불확실: X0….`
- 이 파일에 있는 ID만 다룬다. 다른 ID·다른 파일의 내용을 가져와 섞지 않는다.

## 줄 표기법
현재 줄은 `r번호 | source_span | trigger | condition | cost | target | operation | value | duration | confidence | note` 순서다. `∅`는 빈칸이다. 원문의 `/`는 카드 위 줄바꿈 자리이므로 문장을 이어서 읽는다.

---

### X02157 | 심해의화석 | 아이템 | 카드 1장
- 효과문: +2 / +1 / +2 / 석화공격기술부여
- 능력_규칙설명: 석화공격 / AP1 이상으로 공격시 상대는 AP=0, DP+1. / 듀얼 유닛, 듀얼 아이템 카드는 핸드에서 소각장으로 버릴 경우 자신의 소환 소울에 구성된 유소울이 속성별로 각각 1씩 생성됩니다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +2 / +1 / +2 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+2;dp=+1;hp=+2 | while_equipped | high | ∅
  - r2 | 석화공격기술부여 | passive | ∅ | ∅ | equipped_unit | grant_skill | 석화공격 | while_equipped | medium | 아이템 장착 중 기술 부여
  - r3 | 상대는 AP=0 | on_attack | AP ≥ 1 | ∅ | opponent | set_stats | ap=0 | n_turns:1 | high | 석화공격 기술 효과
  - r4 | DP+1 | on_attack | AP ≥ 1 | ∅ | opponent | modify_stats | dp=+1 | n_turns:1 | high | 석화공격 기술 효과
  - r5 | 핸드에서 소각장으로 버릴 경우 자신의 소환 소울에 구성된 유소울이 속성별로 각각 1씩 생성됩니다 | on_discard | 듀얼 유닛 또는 듀얼 아이템 카드 | ∅ | own_player | generate_soul | 소환 소울 구성의 속성별 유소울 +1 | instant | medium | 듀얼 카드 공통 소각 효과

### X02158 | 넝쿨단검 | 아이템 | 카드 1장
- 효과문: =7 / +1 / 0 / 재생능력부여
- 능력_규칙설명: 재생능력 / 공격시 자신의 HP+1. / 듀얼 유닛, 듀얼 아이템 카드는 핸드에서 소각장으로 버릴 경우 자신의 소환 소울에 구성된 유소울이 속성별로 각각 1씩 생성됩니다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | =7 | passive | ∅ | ∅ | equipped_unit | set_stats | ap=7 | while_equipped | high | ∅
  - r2 | +1 / 0 | passive | ∅ | ∅ | equipped_unit | modify_stats | dp=+1;hp=0 | while_equipped | high | Claude 분리(12-10)
  - r3 | 재생능력부여 | passive | ∅ | ∅ | equipped_unit | grant_skill | 재생능력 | while_equipped | medium | 아이템 장착 중 기술 부여
  - r4 | 공격시 자신의 HP+1 | on_attack | ∅ | ∅ | self | modify_stats | hp=+1 | this_attack | high | 재생능력 기술 효과
  - r5 | 핸드에서 소각장으로 버릴 경우 자신의 소환 소울에 구성된 유소울이 속성별로 각각 1씩 생성됩니다 | on_discard | 듀얼 유닛 또는 듀얼 아이템 카드 | ∅ | own_player | generate_soul | 소환 소울 구성의 속성별 유소울 +1 | instant | medium | 듀얼 카드 공통 소각 효과

### X02159 | 플레임건틀렛 | 아이템 | 카드 1장
- 효과문: +1 / =3 / -1 DC-1 / 화염공격기술부여
- 능력_규칙설명: 화염공격 : AP1 이상으로 공격시 상대는 DP-1, HP-1(DP에 막힐 시 무효). / ★ 듀얼 유닛, 듀얼 아이템 카드는 핸드에서 소각장으로 버릴 경우 자신의 소환 소울에 구성된 유소울이 속성별로 각각 1씩 생성됩니다. / ☆ 상성효과 : HP+2, 코인확률 +10%. / ☆ 상성카드 : 포저올타.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | =3 | passive | ∅ | ∅ | equipped_unit | set_stats | dp=3 | while_equipped | high | ∅
  - r2 | +1 / =3 / -1 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+1;hp=-1 | while_equipped | high | Claude 분리(12-10)
  - r3 | DC-1 | passive | ∅ | ∅ | equipped_unit | modify_coin | dp_coin=-1 | while_equipped | medium | DC 의미 미확정; C/AC/DC/HC=코인 계열(사용자 확인 12-10)
  - r4 | 화염공격기술부여 | passive | ∅ | ∅ | equipped_unit | grant_skill | 화염공격 | while_equipped | medium | 아이템 장착 중 기술 부여
  - r5 | 상대는 DP-1 | on_attack | AP ≥ 1 | ∅ | opponent | modify_stats | dp=-1 | n_turns:1 | high | ∅
  - r6 | HP-1(DP에 막힐 시 무효) | on_attack | AP ≥ 1; DP에 막히지 않을 때 | ∅ | opponent | modify_stats | hp=-1 | n_turns:1 | high | ∅
  - r7 | HP+2 | passive | 상성카드=포저올타 | ∅ | other | modify_stats | hp=+2 | while_equipped | medium | 상성효과; 상성 지정 카드가 대상이나 현재 target 허용값에 카드명 지정 항목이 없어 other로 보류
  - r8 | 코인확률 +10% | passive | 상성카드=포저올타 | ∅ | equipped_unit | modify_coin | coin_rate=+10% | while_equipped | medium | 상성효과
  - r9 | 핸드에서 소각장으로 버릴 경우 자신의 소환 소울에 구성된 유소울이 속성별로 각각 1씩 생성됩니다 | on_discard | 듀얼 유닛 또는 듀얼 아이템 카드 | ∅ | own_player | generate_soul | 소환 소울 구성의 속성별 유소울 +1 | instant | medium | 듀얼 카드 공통 소각 효과

### X02160 | 오아시스실드 | 아이템 | 카드 1장
- 효과문: +2 / +2 / 0 +10% / 실드어택기술부여
- 능력_규칙설명: 실드어택 / AP 1이상 공격시, 적 유닛과 자신의 DP수치 차이만큼 추가데미지를 준다. / 듀얼 유닛, 듀얼 아이템 카드는 핸드에서 소각장으로 버릴 경우 자신의 소환 소울에 구성된 유소울이 속성별로 각각 1씩 생성됩니다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +2 / +2 / 0 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+2;dp=+2;hp=0 | while_equipped | high | ∅
  - r2 | +10% | passive | ∅ | ∅ | equipped_unit | modify_coin | coin_rate=+10% | while_equipped | high | ∅
  - r3 | 실드어택기술부여 | passive | ∅ | ∅ | equipped_unit | grant_skill | 실드어택 | while_equipped | medium | 아이템 장착 중 기술 부여
  - r4 | 적 유닛과 자신의 DP수치 차이만큼 추가데미지를 준다 | on_attack | AP ≥ 1 | ∅ | opponent | add_bonus_damage | abs(적 DP-자신 DP) | this_attack | medium | DP 차이의 부호·절댓값 산식은 원문만으로 확정되지 않음
  - r5 | 핸드에서 소각장으로 버릴 경우 자신의 소환 소울에 구성된 유소울이 속성별로 각각 1씩 생성됩니다 | on_discard | 듀얼 유닛 또는 듀얼 아이템 카드 | ∅ | own_player | generate_soul | 소환 소울 구성의 속성별 유소울 +1 | instant | medium | 듀얼 카드 공통 소각 효과

### X02161 | 세인트이블 | 아이템 | 카드 1장
- 효과문: ▼6 / 0 / +2 / 저주공격기술부여
- 능력_규칙설명: 저주공격 / AP1 이상으로 공격시 상대 AP-2 , DP-2 / 듀얼 유닛, 듀얼 아이템 카드는 핸드에서 소각장으로 버릴 경우 자신의 소환 소울에 구성된 유소울이 속성별로 각각 1씩 생성됩니다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | ▼6 / 0 / +2 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=▼6;dp=0;hp=+2 | while_equipped | high | ∅
  - r2 | 저주공격기술부여 | passive | ∅ | ∅ | equipped_unit | grant_skill | 저주공격 | while_equipped | medium | 아이템 장착 중 기술 부여
  - r3 | 상대 AP-2 | on_attack | AP ≥ 1 | ∅ | opponent | modify_stats | ap=-2 | n_turns:1 | high | ∅
  - r4 | DP-2 | on_attack | AP ≥ 1 | ∅ | opponent | modify_stats | dp=-2 | n_turns:1 | high | ∅
  - r5 | 핸드에서 소각장으로 버릴 경우 자신의 소환 소울에 구성된 유소울이 속성별로 각각 1씩 생성됩니다 | on_discard | 듀얼 유닛 또는 듀얼 아이템 카드 | ∅ | own_player | generate_soul | 소환 소울 구성의 속성별 유소울 +1 | instant | medium | 듀얼 카드 공통 소각 효과

### X02162 | 사념의목걸이 | 아이템 | 카드 1장
- 효과문: =7 / -1 / +1 HC-2 / 증오능력부여
- 능력_규칙설명: 증오능력 / 자신 파괴시 적군 필드 다음 유닛 AP/DP/HP -1
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | =7 | passive | ∅ | ∅ | equipped_unit | set_stats | ap=7 | while_equipped | high | ∅
  - r2 | -1 / +1 | passive | ∅ | ∅ | equipped_unit | modify_stats | dp=-1;hp=+1 | while_equipped | high | Claude 분리(12-10)
  - r3 | HC-2 | passive | ∅ | ∅ | equipped_unit | modify_coin | hp_coin=-2 | while_equipped | medium | HC 의미 미확정; C/AC/DC/HC=코인 계열(사용자 확인 12-10)
  - r4 | 증오능력부여 | passive | ∅ | ∅ | equipped_unit | grant_skill | 증오능력 | while_equipped | medium | 아이템 장착 중 기술 부여
  - r5 | 적군 필드 다음 유닛 AP/DP/HP -1 | on_destroy | 자신 파괴 | ∅ | next_enemy_field_unit | modify_stats | ap=-1;dp=-1;hp=-1 | n_turns:1 | high | 증오능력 효과

### X02165 | 리프클락 | 아이템 | 카드 1장
- 효과문: +1 / =1 / +2 DC+1 / 탈피공격기술부여
- 능력_규칙설명: 탈피공격 / AP 1이상 공격시, 자신의 DP=0이 되고, 감소된 DP수치+1만큼 HP가 증가한다.(DP가 0일 경우 발동하지 않습니다.)
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | =1 | passive | ∅ | ∅ | equipped_unit | set_stats | dp=1 | while_equipped | high | ∅
  - r2 | +1 / =1 / +2 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+1;hp=+2 | while_equipped | high | Claude 분리(12-10)
  - r3 | DC+1 | passive | ∅ | ∅ | equipped_unit | modify_coin | dp_coin=+1 | while_equipped | medium | DC 의미 미확정; C/AC/DC/HC=코인 계열(사용자 확인 12-10)
  - r4 | 탈피공격기술부여 | passive | ∅ | ∅ | equipped_unit | grant_skill | 탈피공격 | while_equipped | medium | 아이템 장착 중 기술 부여
  - r5 | 자신의 DP=0이 되고 | on_attack | AP ≥ 1; DP > 0 | ∅ | self | set_stats | dp=0 | this_attack | high | 탈피공격 효과
  - r6 | 감소된 DP수치+1만큼 HP가 증가한다 | on_attack | AP ≥ 1; DP > 0 | ∅ | self | modify_stats | hp=+(감소된 DP+1) | this_attack | high | 탈피공격 효과

### X02167 | 스콜피온휩 | 아이템 | 카드 1장
- 효과문: +1 / =0 / +1 -5% / 중급중독공격기술부여
- 능력_규칙설명: 중급중독공격 / AP1이상으로 공격시, 상대 유닛이 장비/야수면 3턴간 중급 중독 부여.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | =0 | passive | ∅ | ∅ | equipped_unit | set_stats | dp=0 | while_equipped | high | ∅
  - r2 | +1 / =0 / +1 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+1;hp=+1 | while_equipped | high | Claude 분리(12-10)
  - r3 | -5% | passive | ∅ | ∅ | equipped_unit | modify_coin | coin_rate=-5% | while_equipped | high | ∅
  - r4 | 중급중독공격기술부여 | passive | ∅ | ∅ | equipped_unit | grant_skill | 중급중독공격 | while_equipped | medium | 아이템 장착 중 기술 부여
  - r5 | 상대 유닛이 장비/야수면 3턴간 중급 중독 부여 | on_attack | AP ≥ 1; 상대가 장비 또는 야수 | ∅ | opponent | apply_status | status=중급중독 | n_turns:3 | high | 중급중독공격 기술 효과

### X02168 | 세인트클락 | 아이템 | 카드 1장
- 효과문: 0 / 0 / =7 -5% / 타임어택기술부여
- 능력_규칙설명: 타임어택 / AP1이상으로 공격시, Turn의 1의 자리수로 상대를 공격한다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | =7 | passive | ∅ | ∅ | equipped_unit | set_stats | hp=7 | while_equipped | high | ∅
  - r2 | 0 / 0 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=0;dp=0 | while_equipped | high | Claude 분리(12-10)
  - r3 | -5% | passive | ∅ | ∅ | equipped_unit | modify_coin | coin_rate=-5% | while_equipped | high | ∅
  - r4 | 타임어택기술부여 | passive | ∅ | ∅ | equipped_unit | grant_skill | 타임어택 | while_equipped | medium | 아이템 장착 중 기술 부여
  - r5 | Turn의 1의 자리수로 상대를 공격한다 | on_attack | AP ≥ 1 | ∅ | self | set_attack_power | AP=Turn의 1의 자리수 | this_attack | medium | 타임어택 기술 효과; Turn의 기준 불명

### X02170 | 크림슨스태프 | 아이템 | 카드 1장
- 효과문: =5 / 0 / 0 / 화염공격기술부여
- 능력_규칙설명: 화염공격 / AP1 이상으로 공격시 상대는 DP-1, HP-1(DP에 막힐 시 무효)
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | =5 | passive | ∅ | ∅ | equipped_unit | set_stats | ap=5 | while_equipped | high | ∅
  - r2 | 0 / 0 | passive | ∅ | ∅ | equipped_unit | modify_stats | dp=0;hp=0 | while_equipped | high | Claude 분리(12-10)
  - r3 | 화염공격기술부여 | passive | ∅ | ∅ | equipped_unit | grant_skill | 화염공격 | while_equipped | medium | 아이템 장착 중 기술 부여
  - r4 | 상대는 DP-1 | on_attack | AP ≥ 1 | ∅ | opponent | modify_stats | dp=-1 | n_turns:1 | high | ∅
  - r5 | HP-1(DP에 막힐 시 무효) | on_attack | AP ≥ 1; DP에 막히지 않을 때 | ∅ | opponent | modify_stats | hp=-1 | n_turns:1 | high | ∅

### X02171 | 물방울주머니 | 아이템 | 카드 1장
- 효과문: -1 / =1 / +4 / 일반공격기술부여
- 능력_규칙설명: ☆ 상성효과 : 물방울주머니 장착시 : 선더닛시N _ AP+4, 코인확률+10%. / ☆ 상성카드 : 선더닛시N.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | =1 | passive | ∅ | ∅ | equipped_unit | set_stats | dp=1 | while_equipped | high | ∅
  - r2 | -1 / =1 / +4 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=-1;hp=+4 | while_equipped | high | Claude 분리(12-10)
  - r3 | 일반공격기술부여 | passive | ∅ | ∅ | equipped_unit | grant_skill | 일반공격 | while_equipped | medium | 아이템 장착 중 기술 부여
  - r4 | 선더닛시N _ AP+4 | passive | 물방울주머니 장착; 대상=선더닛시N | ∅ | other | modify_stats | ap=+4 | while_equipped | medium | 상성효과; 상성 지정 카드가 대상이나 현재 target 허용값에 카드명 지정 항목이 없어 other로 보류
  - r5 | 코인확률+10% | passive | 상성카드=선더닛시N | ∅ | equipped_unit | modify_coin | coin_rate=+10% | while_equipped | medium | 상성효과

### X02173 | 쌍두철퇴 | 아이템 | 카드 1장
- 효과문: =7 / 0 / +3
- 능력_규칙설명: ☆ 상성효과 : 쌍두철퇴 장착시 : 영주N _ HP+3, AC+2. / ☆ 상성카드 : 영주N.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | =7 | passive | ∅ | ∅ | equipped_unit | set_stats | ap=7 | while_equipped | high | ∅
  - r2 | 0 / +3 | passive | ∅ | ∅ | equipped_unit | modify_stats | dp=0;hp=+3 | while_equipped | high | Claude 분리(12-10)
  - r3 | 영주N _ HP+3, AC+2 | passive | 쌍두철퇴 장착; 대상=영주N | ∅ | other | modify_stats | hp=+3 | while_equipped | low | 상성효과; AC 의미 미확정; 상성 지정 카드가 대상이나 현재 target 허용값에 카드명 지정 항목이 없어 other로 보류
  - r4 | 영주N _ HP+3, AC+2 | passive | 쌍두철퇴 장착; 대상=영주N | ∅ | other | modify_coin | ap_coin=+2 | while_equipped | medium | 상성효과; AC 의미 미확정; 상성 지정 카드가 대상이나 현재 target 허용값에 카드명 지정 항목이 없어 other로 보류; Claude 분리(12-10); C/AC/DC/HC=코인 계열(사용자 확인 12-10)

### X02174 | 타임샌드큐브 | 아이템 | 카드 1장
- 효과문: 0 / =1 / +1 / 타임어택기술부여
- 능력_규칙설명: 타임어택 / AP1이상으로 공격시, Turn의 1의 자리수로 상대를 공격한다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | =1 | passive | ∅ | ∅ | equipped_unit | set_stats | dp=1 | while_equipped | high | ∅
  - r2 | 0 / =1 / +1 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=0;hp=+1 | while_equipped | high | Claude 분리(12-10)
  - r3 | 타임어택기술부여 | passive | ∅ | ∅ | equipped_unit | grant_skill | 타임어택 | while_equipped | medium | 아이템 장착 중 기술 부여
  - r4 | Turn의 1의 자리수로 상대를 공격한다 | on_attack | AP ≥ 1 | ∅ | self | set_attack_power | AP=Turn의 1의 자리수 | this_attack | medium | 타임어택 기술 효과; Turn의 기준 불명

### X02178 | 밀짚모자 | 아이템 | 카드 1장
- 효과문: +3 / =1 / 0 AC+1
- 능력_규칙설명: 밀짚모자 카드는 09 SUMMER BIG EVENT 를 통해 얻으실 수 있는 이벤트 카드 입니다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | =1 | passive | ∅ | ∅ | equipped_unit | set_stats | dp=1 | while_equipped | high | ∅
  - r2 | +3 / =1 / 0 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+3;hp=0 | while_equipped | high | Claude 분리(12-10)
  - r3 | AC+1 | passive | ∅ | ∅ | equipped_unit | modify_coin | ap_coin=+1 | while_equipped | medium | AC 의미 미확정; C/AC/DC/HC=코인 계열(사용자 확인 12-10)

### X02179 | 수영복 | 아이템 | 카드 1장
- 효과문: 0 / =2 / 0 DC+1 +5%
- 능력_규칙설명: 수영복 카드는 09 SUMMER BIG EVENT 를 통해 얻으실 수 있는 이벤트 카드 입니다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | =2 | passive | ∅ | ∅ | equipped_unit | set_stats | dp=2 | while_equipped | high | ∅
  - r2 | 0 / =2 / 0 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=0;hp=0 | while_equipped | high | Claude 분리(12-10)
  - r3 | DC+1 | passive | ∅ | ∅ | equipped_unit | modify_coin | dp_coin=+1 | while_equipped | medium | DC 의미 미확정; C/AC/DC/HC=코인 계열(사용자 확인 12-10)
  - r4 | +5% | passive | ∅ | ∅ | equipped_unit | modify_coin | coin_rate=+5% | while_equipped | high | ∅

### X02180 | 슬리퍼 | 아이템 | 카드 1장
- 효과문: +1 / =1 / +1 HC+1
- 능력_규칙설명: 슬리퍼 카드는 09 SUMMER BIG EVENT 를 통해 얻으실 수 있는 이벤트 카드 입니다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | =1 | passive | ∅ | ∅ | equipped_unit | set_stats | dp=1 | while_equipped | high | ∅
  - r2 | +1 / =1 / +1 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+1;hp=+1 | while_equipped | high | Claude 분리(12-10)
  - r3 | HC+1 | passive | ∅ | ∅ | equipped_unit | modify_coin | hp_coin=+1 | while_equipped | medium | HC 의미 미확정; C/AC/DC/HC=코인 계열(사용자 확인 12-10)

### X02182 | 흡혈박쥐해골 | 아이템 | 카드 1장
- 효과문: 0 / 0 / +2 -5% / 흡혈공격기술부여
- 능력_규칙설명: 흡혈공격 / AP1 이상으로 공격시 상대에게 준 HP 데미지의 50%를(올림) 자신의 HP에 더한다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 0 / 0 / +2 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=0;dp=0;hp=+2 | while_equipped | high | ∅
  - r2 | -5% | passive | ∅ | ∅ | equipped_unit | modify_coin | coin_rate=-5% | while_equipped | high | ∅
  - r3 | 흡혈공격기술부여 | passive | ∅ | ∅ | equipped_unit | grant_skill | 흡혈공격 | while_equipped | medium | 아이템 장착 중 기술 부여
  - r4 | 상대에게 준 HP 데미지의 50%를(올림) 자신의 HP에 더한다 | on_attack | AP ≥ 1 | ∅ | self | modify_stats | hp=+(준 HP 데미지x50%, 올림) | this_attack | high | 흡혈공격 기술 효과

### X02185 | 미트슬래셔 | 아이템 | 카드 1장
- 효과문: +1 / =0 / +2 / 광분공격기술부여
- 능력_규칙설명: - 아이템 빌드업으로 추가된 LP 추가 기능은 2010년 11월 10일 리콜로 삭제되었음을 안내해 드립니다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | =0 | passive | ∅ | ∅ | equipped_unit | set_stats | dp=0 | while_equipped | high | ∅
  - r2 | +1 / =0 / +2 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+1;hp=+2 | while_equipped | high | Claude 분리(12-10)
  - r3 | 광분공격기술부여 | passive | ∅ | ∅ | equipped_unit | grant_skill | 광분공격 | while_equipped | medium | 아이템 장착 중 기술 부여

### X02186 | 데저트시미터 | 아이템 | 카드 1장
- 효과문: +2 / +1 / +2 / 연속공격기술부여
- 능력_규칙설명: 연속공격 / AP1 이상으로 공격시 AP 1 감소후 x2 의 AP로 공격한다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +2 / +1 / +2 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+2;dp=+1;hp=+2 | while_equipped | high | ∅
  - r2 | 연속공격기술부여 | passive | ∅ | ∅ | equipped_unit | grant_skill | 연속공격 | while_equipped | medium | 아이템 장착 중 기술 부여
  - r3 | AP 1 감소후 x2 의 AP로 공격한다 | on_attack | AP ≥ 1 | ∅ | self | set_attack_power | AP=(AP-1)*2 | this_attack | medium | 연속공격 기술 효과

### X02188 | 고대의반지 | 아이템 | 카드 1장
- 효과문: +1 / 0 / +2 +5% / 격노기술부여 / ※ 아이템빌드업(응축부여)
- 능력_규칙설명: 마일리지상점이동 / 격노 / 방어시 적군 유닛에게 자신이 공격을 받으면 자신의 HP가 깎인 수치만큼 AP 상승. / ※ 아이템빌드업(응축부여) : 장착한 유닛에게 응축상태를 2턴간 부여한다. / (아이템 장착시 1턴이 적용되어 다음턴에 유지비1이 유소울1로 변경되어 총 1개의 유지비만 변경되게 됩니다). / ★ 응축상태 : 소울코스트시 자신의 유지비 1개를 유소울로 바꾼다. / 상성카드 : 고대의기사 / 상성효과 : HP+1
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +1 / 0 / +2 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+1;dp=0;hp=+2 | while_equipped | high | ∅
  - r2 | +5% | passive | ∅ | ∅ | equipped_unit | modify_coin | coin_rate=+5% | while_equipped | high | ∅
  - r3 | 격노기술부여 | passive | ∅ | ∅ | equipped_unit | grant_skill | 격노 | while_equipped | medium | 아이템 장착 중 기술 부여
  - r4 | 자신의 HP가 깎인 수치만큼 AP 상승 | on_defend | 적군 유닛에게 공격받음 | ∅ | self | modify_stats | ap=+(깎인 HP 수치) | this_attack | medium | 격노 기술 효과
  - r5 | 장착한 유닛에게 응축상태를 2턴간 부여한다 | on_equip | ∅ | ∅ | equipped_unit | apply_status | status=응축 | n_turns:2 | high | 아이템빌드업 응축부여
  - r6 | 소울코스트시 자신의 유지비 1개를 유소울로 바꾼다 | on_soul_cost | 응축상태 보유 | ∅ | self | convert_soul | from=유지비 1;to=유소울 1 | instant | high | 응축상태 효과

### X02189 | 고대의벨트 | 아이템 | 카드 1장
- 효과문: +2 / +1 / +2 +5% / 기술봉쇄기술부여 / ※ 아이템빌드업(응축부여)
- 능력_규칙설명: 마일리지상점이동 / 기술봉쇄 / AP1 이상으로 공격시 상대의 특수기술이 일반기술로 바뀐다. / ※ 아이템빌드업(응축부여) : 장착한 유닛에게 응축상태를 2턴간 부여한다. / (아이템 장착시 1턴이 적용되어 다음턴에 유지비1이 유소울1로 변경되어 총 1개의 유지비만 변경되게 됩니다). / ★ 응축상태 : 소울코스트시 자신의 유지비 1개를 유소울로 바꾼다. / 상성카드 : 고대의기사 / 상성효과 : DP+1
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +2 / +1 / +2 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+2;dp=+1;hp=+2 | while_equipped | high | ∅
  - r2 | +5% | passive | ∅ | ∅ | equipped_unit | modify_coin | coin_rate=+5% | while_equipped | high | ∅
  - r3 | 기술봉쇄기술부여 | passive | ∅ | ∅ | equipped_unit | grant_skill | 기술봉쇄 | while_equipped | medium | 아이템 장착 중 기술 부여
  - r4 | 상대의 특수기술이 일반기술로 바뀐다 | on_attack | AP ≥ 1 | ∅ | opponent | replace_skill | skill=일반공격 | n_turns:1 | high | 기술봉쇄 효과
  - r5 | 장착한 유닛에게 응축상태를 2턴간 부여한다 | on_equip | ∅ | ∅ | equipped_unit | apply_status | status=응축 | n_turns:2 | high | 아이템빌드업 응축부여
  - r6 | 소울코스트시 자신의 유지비 1개를 유소울로 바꾼다 | on_soul_cost | 응축상태 보유 | ∅ | self | convert_soul | from=유지비 1;to=유소울 1 | instant | high | 응축상태 효과

### X02190 | 고대의신발 | 아이템 | 카드 1장
- 효과문: +1 / +1 / +2 +15% / 환상제어기술부여 / ※ 아이템빌드업(응축부여)
- 능력_규칙설명: 마일리지상점이동 / 환상제어 / AP 1이상으로 공격시, 적유닛이 상태보유 유닛이면 AP/DP=0, HP=1 / ※ 아이템빌드업(응축부여) : 장착한 유닛에게 응축상태를 2턴간 부여한다. / (아이템 장착시 1턴이 적용되어 다음턴에 유지비1이 유소울1로 변경되어 총 1개의 유지비만 변경되게 됩니다). / ★ 응축상태 : 소울코스트시 자신의 유지비 1개를 유소울로 바꾼다. / 상성카드 : 고대의기사 / 상성효과 : AP/HP+1
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +1 / +1 / +2 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+1;dp=+1;hp=+2 | while_equipped | high | ∅
  - r2 | +15% | passive | ∅ | ∅ | equipped_unit | modify_coin | coin_rate=+15% | while_equipped | high | ∅
  - r3 | 환상제어기술부여 | passive | ∅ | ∅ | equipped_unit | grant_skill | 환상제어 | while_equipped | medium | 아이템 장착 중 기술 부여
  - r4 | 적유닛이 상태보유 유닛이면 AP/DP=0, HP=1 | on_attack | AP ≥ 1; 적 유닛이 상태 보유 | ∅ | opponent | set_stats | ap=0;dp=0;hp=1 | n_turns:1 | high | 환상제어 효과
  - r5 | 장착한 유닛에게 응축상태를 2턴간 부여한다 | on_equip | ∅ | ∅ | equipped_unit | apply_status | status=응축 | n_turns:2 | high | 아이템빌드업 응축부여
  - r6 | 소울코스트시 자신의 유지비 1개를 유소울로 바꾼다 | on_soul_cost | 응축상태 보유 | ∅ | self | convert_soul | from=유지비 1;to=유소울 1 | instant | high | 응축상태 효과

### X02191 | 고대의검 | 아이템 | 카드 1장
- 효과문: +1 / 0 / +1 C+1 / 소울트렌스기술부여 / ※ 아이템빌드업(응축부여)
- 능력_규칙설명: 마일리지상점이동 / 소울트렌스 / AP1이상으로 공격시, 상대 유닛의 무소울 수만큼 AP를 더해서 공격. / 상※ 아이템빌드업(응축부여) : 장착한 유닛에게 응축상태를 2턴간 부여한다. / (아이템 장착시 1턴이 적용되어 다음턴에 유지비1이 유소울1로 변경되어 총 1개의 유지비만 변경되게 됩니다). / ★ 응축상태 : 소울코스트시 자신의 유지비 1개를 유소울로 바꾼다. / 성카드 : 고대의기사 / 상성효과 : DP+1
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +1 / 0 / +1 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+1;dp=0;hp=+1 | while_equipped | high | ∅
  - r2 | C+1 | passive | ∅ | ∅ | equipped_unit | modify_coin | coin=+1 | while_equipped | medium | C 의미 미확정; C/AC/DC/HC=코인 계열(사용자 확인 12-10)
  - r3 | 소울트렌스기술부여 | passive | ∅ | ∅ | equipped_unit | grant_skill | 소울트렌스 | while_equipped | medium | 아이템 장착 중 기술 부여
  - r4 | 상대 유닛의 무소울 수만큼 AP를 더해서 공격 | on_attack | AP ≥ 1 | ∅ | self | set_attack_power | AP=AP+상대 무소울 수 | this_attack | medium | 소울트렌스 효과
  - r5 | 장착한 유닛에게 응축상태를 2턴간 부여한다 | on_equip | ∅ | ∅ | equipped_unit | apply_status | status=응축 | n_turns:2 | high | 아이템빌드업 응축부여
  - r6 | 소울코스트시 자신의 유지비 1개를 유소울로 바꾼다 | on_soul_cost | 응축상태 보유 | ∅ | self | convert_soul | from=유지비 1;to=유소울 1 | instant | high | 응축상태 효과

### X02192 | 고대의갑옷 | 아이템 | 카드 1장
- 효과문: +1 / +2 / +1 +15% / 실드어택기술부여 / ※ 아이템빌드업(응축부여)
- 능력_규칙설명: 마일리지상점이동 / 실드어택 / AP 1이상 공격시, 적 유닛과 자신의 DP수치 차이만큼 추가데미지를 준다. / ※ 아이템빌드업(응축부여) : 장착한 유닛에게 응축상태를 2턴간 부여한다. / (아이템 장착시 1턴이 적용되어 다음턴에 유지비1이 유소울1로 변경되어 총 1개의 유지비만 변경되게 됩니다). / ★ 응축상태 : 소울코스트시 자신의 유지비 1개를 유소울로 바꾼다. / 상성카드 : 고대의기사 / 상성효과 : DC+1, 코인확률 +10%
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +1 / +2 / +1 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+1;dp=+2;hp=+1 | while_equipped | high | ∅
  - r2 | +15% | passive | ∅ | ∅ | equipped_unit | modify_coin | coin_rate=+15% | while_equipped | high | ∅
  - r3 | 실드어택기술부여 | passive | ∅ | ∅ | equipped_unit | grant_skill | 실드어택 | while_equipped | medium | 아이템 장착 중 기술 부여
  - r4 | 적 유닛과 자신의 DP수치 차이만큼 추가데미지를 준다 | on_attack | AP ≥ 1 | ∅ | opponent | add_bonus_damage | abs(적 DP-자신 DP) | this_attack | medium | DP 차이의 부호·절댓값 산식은 원문만으로 확정되지 않음
  - r5 | 장착한 유닛에게 응축상태를 2턴간 부여한다 | on_equip | ∅ | ∅ | equipped_unit | apply_status | status=응축 | n_turns:2 | high | 아이템빌드업 응축부여
  - r6 | 소울코스트시 자신의 유지비 1개를 유소울로 바꾼다 | on_soul_cost | 응축상태 보유 | ∅ | self | convert_soul | from=유지비 1;to=유소울 1 | instant | high | 응축상태 효과
  - r7 | DC+1 | passive | 상성카드=고대의기사 | ∅ | other | modify_coin | dp_coin=+1 | while_equipped | medium | 상성효과; DC 의미 미확정; 상성 지정 카드가 대상이나 현재 target 허용값에 카드명 지정 항목이 없어 other로 보류; C/AC/DC/HC=코인 계열(사용자 확인 12-10)
  - r8 | 코인확률 +10% | passive | 상성카드=고대의기사 | ∅ | equipped_unit | modify_coin | coin_rate=+10% | while_equipped | medium | 상성효과

### X02193 | 고대의투구 | 아이템 | 카드 1장
- 효과문: +1 / =1 / +2 C+1 / 기선제압기술부여 / ※ 아이템빌드업(응축부여)
- 능력_규칙설명: 마일리지상점이동 / 기선제압 / 적군이 아군보다 이하 레벨일 경우 데미지를 1 덜 받는다. / ※ 아이템빌드업(응축부여) : 장착한 유닛에게 응축상태를 2턴간 부여한다. / (아이템 장착시 1턴이 적용되어 다음턴에 유지비1이 유소울1로 변경되어 총 1개의 유지비만 변경되게 됩니다). / ★ 응축상태 : 소울코스트시 자신의 유지비 1개를 유소울로 바꾼다. / 상성카드 : 고대의기사 / 상성효과 : AP+1, 코인확률 +10%
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | =1 | passive | ∅ | ∅ | equipped_unit | set_stats | dp=1 | while_equipped | high | ∅
  - r2 | +1 / =1 / +2 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+1;hp=+2 | while_equipped | high | Claude 분리(12-10)
  - r3 | C+1 | passive | ∅ | ∅ | equipped_unit | modify_coin | coin=+1 | while_equipped | medium | C 의미 미확정; C/AC/DC/HC=코인 계열(사용자 확인 12-10)
  - r4 | 기선제압기술부여 | passive | ∅ | ∅ | equipped_unit | grant_skill | 기선제압 | while_equipped | medium | 아이템 장착 중 기술 부여
  - r5 | 적군이 아군보다 이하 레벨일 경우 데미지를 1 덜 받는다 | on_defend | 적군 레벨 ≤ 아군 레벨 | ∅ | self | reduce_damage_taken | damage=-1 | this_attack | medium | ∅
  - r6 | 장착한 유닛에게 응축상태를 2턴간 부여한다 | on_equip | ∅ | ∅ | equipped_unit | apply_status | status=응축 | n_turns:2 | high | 아이템빌드업 응축부여
  - r7 | 소울코스트시 자신의 유지비 1개를 유소울로 바꾼다 | on_soul_cost | 응축상태 보유 | ∅ | self | convert_soul | from=유지비 1;to=유소울 1 | instant | high | 응축상태 효과
  - r8 | AP+1 | passive | 상성카드=고대의기사 | ∅ | other | modify_stats | ap=+1 | while_equipped | medium | 상성효과; 상성 지정 카드가 대상이나 현재 target 허용값에 카드명 지정 항목이 없어 other로 보류
  - r9 | 코인확률 +10% | passive | 상성카드=고대의기사 | ∅ | equipped_unit | modify_coin | coin_rate=+10% | while_equipped | medium | 상성효과

### X02194 | 알수없는반지 | 아이템 | 카드 1장
- 효과문: 0 / 0 / +3 / 일반공격기술부여
- 능력_규칙설명: 알수없는반지 카드는 고대의 유물을 찾아라 이벤트를 통해 획득하실 수 있습니다. / 알수없는반지는 고대의 유적 이벤트에서 오르바스의 감정소에서 감정할 경우 확률적으로 고대의반지로 감정될 수 있습니다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 0 / 0 / +3 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=0;dp=0;hp=+3 | while_equipped | high | ∅
  - r2 | 일반공격기술부여 | passive | ∅ | ∅ | equipped_unit | grant_skill | 일반공격 | while_equipped | medium | 아이템 장착 중 기술 부여

### X02195 | 알수없는벨트 | 아이템 | 카드 1장
- 효과문: +1 / =1 / +1 / 일반공격기술부여
- 능력_규칙설명: 알수없는벨트 카드는 고대의 유물을 찾아라 이벤트를 통해 획득하실 수 있습니다. / 알수없는벨트는 고대의 유적 이벤트에서 오르바스의 감정소에서 감정할 경우 확률적으로 고대의벨트로 감정될 수 있습니다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | =1 | passive | ∅ | ∅ | equipped_unit | set_stats | dp=1 | while_equipped | high | ∅
  - r2 | +1 / =1 / +1 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+1;hp=+1 | while_equipped | high | Claude 분리(12-10)
  - r3 | 일반공격기술부여 | passive | ∅ | ∅ | equipped_unit | grant_skill | 일반공격 | while_equipped | medium | 아이템 장착 중 기술 부여

### X02196 | 알수없는신발 | 아이템 | 카드 1장
- 효과문: +3 / =0 / +2 / 일반공격기술부여
- 능력_규칙설명: 알수없는신발 카드는 고대의 유물을 찾아라 이벤트를 통해 획득하실 수 있습니다. / 알수없는신발은 고대의 유적 이벤트에서 오르바스의 감정소에서 감정할 경우 확률적으로 고대의신발로 감정될 수 있습니다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | =0 | passive | ∅ | ∅ | equipped_unit | set_stats | dp=0 | while_equipped | high | ∅
  - r2 | +3 / =0 / +2 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+3;hp=+2 | while_equipped | high | Claude 분리(12-10)
  - r3 | 일반공격기술부여 | passive | ∅ | ∅ | equipped_unit | grant_skill | 일반공격 | while_equipped | medium | 아이템 장착 중 기술 부여

### X02197 | 알수없는검 | 아이템 | 카드 1장
- 효과문: +4 / =1 / 0 / 일반공격기술부여
- 능력_규칙설명: 알수없는검 카드는 고대의 유물을 찾아라 이벤트를 통해 획득하실 수 있습니다. / 알수없는검은 고대의 유적 이벤트에서 오르바스의 감정소에서 감정할 경우 확률적으로 고대의검으로 감정될 수 있습니다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | =1 | passive | ∅ | ∅ | equipped_unit | set_stats | dp=1 | while_equipped | high | ∅
  - r2 | +4 / =1 / 0 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+4;hp=0 | while_equipped | high | Claude 분리(12-10)
  - r3 | 일반공격기술부여 | passive | ∅ | ∅ | equipped_unit | grant_skill | 일반공격 | while_equipped | medium | 아이템 장착 중 기술 부여

### X02198 | 알수없는갑옷 | 아이템 | 카드 1장
- 효과문: +2 / =2 / 0 / 일반공격기술부여
- 능력_규칙설명: 알수없는갑옷 카드는 고대의 유물을 찾아라 이벤트를 통해 획득하실 수 있습니다. / 알수없는갑옷은 고대의 유적 이벤트에서 오르바스의 감정소에서 감정할 경우 확률적으로 고대의갑옷으로 감정될 수 있습니다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | =2 | passive | ∅ | ∅ | equipped_unit | set_stats | dp=2 | while_equipped | high | ∅
  - r2 | +2 / =2 / 0 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+2;hp=0 | while_equipped | high | Claude 분리(12-10)
  - r3 | 일반공격기술부여 | passive | ∅ | ∅ | equipped_unit | grant_skill | 일반공격 | while_equipped | medium | 아이템 장착 중 기술 부여

### X02199 | 알수없는투구 | 아이템 | 카드 1장
- 효과문: +1 / ▼3 / 0 / 일반공격기술부여
- 능력_규칙설명: 알수없는투구 카드는 고대의 유물을 찾아라 이벤트를 통해 획득하실 수 있습니다. / 알수없는투구는 고대의 유적 이벤트에서 오르바스의 감정소에서 감정할 경우 확률적으로 고대의투구로 감정될 수 있습니다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +1 / ▼3 / 0 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+1;dp=▼3;hp=0 | while_equipped | high | ∅
  - r2 | 일반공격기술부여 | passive | ∅ | ∅ | equipped_unit | grant_skill | 일반공격 | while_equipped | medium | 아이템 장착 중 기술 부여

### X02200 | 마안석 | 아이템 | 카드 1장
- 효과문: +2 / =1 / +1 / 광분공격기술부여
- 능력_규칙설명: 광분공격 / 공격시 자신의 HP=1, 감소한 HP가 AP에 더해진다.(추가데미지) / 마안석 카드는 고대의 유물을 찾아라 이벤트를 통해 획득하실 수 있습니다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | =1 | passive | ∅ | ∅ | equipped_unit | set_stats | dp=1 | while_equipped | high | ∅
  - r2 | +2 / =1 / +1 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+2;hp=+1 | while_equipped | high | Claude 분리(12-10)
  - r3 | 광분공격기술부여 | passive | ∅ | ∅ | equipped_unit | grant_skill | 광분공격 | while_equipped | medium | 아이템 장착 중 기술 부여
  - r4 | 공격시 자신의 HP=1 | on_attack | ∅ | ∅ | self | set_stats | hp=1 | this_attack | high | ∅
  - r5 | 감소한 HP가 AP에 더해진다.(추가데미지) | on_attack | ∅ | ∅ | opponent | add_bonus_damage | 감소한 HP | this_attack | high | 광분공격 효과

### X02201 | 묘안석 | 아이템 | 카드 1장
- 효과문: +3 / =1 / +1 / 방어무시기술부여
- 능력_규칙설명: 방어무시 / 상대의 DP를 무시하고 HP를 직접공격한다. / 묘안석 카드는 고대의 유물을 찾아라 이벤트를 통해 획득하실 수 있습니다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | =1 | passive | ∅ | ∅ | equipped_unit | set_stats | dp=1 | while_equipped | high | ∅
  - r2 | +3 / =1 / +1 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+3;hp=+1 | while_equipped | high | Claude 분리(12-10)
  - r3 | 방어무시기술부여 | passive | ∅ | ∅ | equipped_unit | grant_skill | 방어무시 | while_equipped | medium | 아이템 장착 중 기술 부여
  - r4 | 상대의 DP를 무시하고 HP를 직접공격한다 | on_attack | ∅ | ∅ | opponent | ignore_dp | ∅ | this_attack | high | 방어무시 효과

### X02202 | 앵화석 | 아이템 | 카드 1장
- 효과문: +2 / +1 / +1 / 솔생성능력부여
- 능력_규칙설명: 솔생성 / AP1 이상으로 공격시 자신의 속성 소울 1개를 다음턴에 추가한다. / 앵화석 카드는 고대의 유물을 찾아라 이벤트를 통해 획득하실 수 있습니다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +2 / +1 / +1 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+2;dp=+1;hp=+1 | while_equipped | high | ∅
  - r2 | 솔생성능력부여 | passive | ∅ | ∅ | equipped_unit | grant_skill | 솔생성능력 | while_equipped | medium | 아이템 장착 중 기술 부여
  - r3 | 자신의 속성 소울 1개를 다음턴에 추가한다 | on_attack | AP ≥ 1 | ∅ | own_player | generate_soul | 속성 소울=+1;when=next_turn | instant | medium | 솔생성 효과; 속성별 생성 대상은 원문에 구체 표기 없음

### X02203 | 실험도구 | 아이템 | 카드 1장
- 효과문: 0 / 0 / +2 HC-2 / 저주공격기술부여
- 능력_규칙설명: 저주공격 / AP1 이상으로 공격시 상대 AP-2 , DP-2
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 0 / 0 / +2 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=0;dp=0;hp=+2 | while_equipped | high | ∅
  - r2 | HC-2 | passive | ∅ | ∅ | equipped_unit | modify_coin | hp_coin=-2 | while_equipped | medium | HC 의미 미확정; C/AC/DC/HC=코인 계열(사용자 확인 12-10)
  - r3 | 저주공격기술부여 | passive | ∅ | ∅ | equipped_unit | grant_skill | 저주공격 | while_equipped | medium | 아이템 장착 중 기술 부여
  - r4 | 상대 AP-2 | on_attack | AP ≥ 1 | ∅ | opponent | modify_stats | ap=-2 | n_turns:1 | high | ∅
  - r5 | DP-2 | on_attack | AP ≥ 1 | ∅ | opponent | modify_stats | dp=-2 | n_turns:1 | high | ∅

### X02204 | 카핀아이 | 아이템 | 카드 1장
- 효과문: +2 / 0 / +2 DC-1 / 기술간파기술부여
- 능력_규칙설명: 기술간파 / AP1 이상으로 공격시 적군 기술 보유 유닛이면 AP,DP = 0이 된다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +2 / 0 / +2 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+2;dp=0;hp=+2 | while_equipped | high | ∅
  - r2 | DC-1 | passive | ∅ | ∅ | equipped_unit | modify_coin | dp_coin=-1 | while_equipped | medium | DC 의미 미확정; C/AC/DC/HC=코인 계열(사용자 확인 12-10)
  - r3 | 기술간파기술부여 | passive | ∅ | ∅ | equipped_unit | grant_skill | 기술간파 | while_equipped | medium | 아이템 장착 중 기술 부여
  - r4 | 적군 기술 보유 유닛이면 AP,DP = 0이 된다 | on_attack | AP ≥ 1; 적 유닛이 기술 보유 | ∅ | opponent | set_stats | ap=0;dp=0 | n_turns:1 | high | 기술간파 효과

### X02206 | 크루네휘슬 | 아이템 | 카드 1장
- 효과문: +1 / 0 / +1 +10% / 야수제압기술부여
- 능력_규칙설명: 야수제압 / AP 1 이상으로 공격시 상대가 야수면 공격 후 상대 AP,DP=0, HP=1
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +1 / 0 / +1 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+1;dp=0;hp=+1 | while_equipped | high | ∅
  - r2 | +10% | passive | ∅ | ∅ | equipped_unit | modify_coin | coin_rate=+10% | while_equipped | high | ∅
  - r3 | 야수제압기술부여 | passive | ∅ | ∅ | equipped_unit | grant_skill | 야수제압 | while_equipped | medium | 아이템 장착 중 기술 부여
  - r4 | 상대가 야수면 공격 후 상대 AP,DP=0 | on_attack | AP ≥ 1; 상대=야수 | ∅ | opponent | set_stats | ap=0;dp=0 | n_turns:1 | high | 야수제압 효과
  - r5 | HP=1 | on_attack | AP ≥ 1; 상대=야수 | ∅ | opponent | set_stats | hp=1 | n_turns:1 | high | 야수제압 효과

### X02209 | 천사의목걸이 | 아이템 | 카드 1장
- 효과문: +1 / 0 / +2 / 순환능력부여
- 능력_규칙설명: 순화능력 : AP1 이상으로 공격시 상대 AP가 5 이상이면 공격 후 상대 AP/DP=0. / ☆ 상성효과:AP/HP+2. / ☆ 상성카드:장학생안젤라.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +1 / 0 / +2 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+1;dp=0;hp=+2 | while_equipped | high | ∅
  - r2 | 순환능력부여 | passive | ∅ | ∅ | equipped_unit | grant_skill | 순환능력 | while_equipped | medium | 아이템 장착 중 기술 부여
  - r3 | 상대 AP가 5 이상이면 공격 후 상대 AP/DP=0 | on_attack | AP ≥ 1; 상대 AP ≥ 5 | ∅ | opponent | set_stats | ap=0;dp=0 | n_turns:1 | medium | 카드 표기는 순환능력, 규칙 설명은 순화능력으로 불일치
  - r4 | AP/HP+2 | passive | 상성카드=장학생안젤라 | ∅ | other | modify_stats | ap=+2;hp=+2 | while_equipped | medium | 상성 지정 카드가 대상이나 현재 target 허용값에 카드명 지정 항목이 없어 other로 보류
