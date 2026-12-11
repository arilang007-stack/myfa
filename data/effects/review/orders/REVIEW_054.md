# REVIEW_054 — 효과 22개 재검수 (X02508 ~ X02530, 종류: 아이템)

이 작업은 **이미 만들어진 효과 표를 원문과 다시 대조해 틀린 곳을 찾는 일**이다. 새로 분류하는 일이 아니다. 이전 맥락은 없다고 생각하고 아래 순서를 **번호대로** 따른다.

## 순서
1. **`data/effects/review/REVIEW_RULES.md`를 끝까지 읽는다.** 판정 기준·오류 유형·출력 형식이 거기 있다. (읽지 않고 시작하면 결과를 쓸 수 없다.)
2. **`data/effects/orders/LITE_RULES.md`를 끝까지 읽는다.** 허용 값(trigger/target/operation/duration)과 확정 규칙이 거기 있다.
3. 이 파일 아래의 ID 블록을 **위에서부터 하나씩** 읽는다. 블록마다 REVIEW_RULES 3장의 순서(원문 조각 나누기 → 조각마다 대응 줄 찾기 → 줄 점검 → 판정)를 **실제로 수행**한다. 코드·키워드 검색으로 자동 판정하지 않는다.
4. ID마다 판정 한 줄을 `data/effects/review/results/REVIEW_054_verdict.csv`에 쓴다 (OK / FIX / ASK).
5. FIX인 ID는 **그 ID의 줄 전체를 고친 버전**으로 `data/effects/review/results/REVIEW_054_fixrows.csv`에 쓴다 (12열 표준 형식, REVIEW_RULES 6장).
6. 제출 전에 REVIEW_RULES 8장의 자체 점검을 한다.
7. `data/effects/PROGRESS.md` 맨 아래에 한 줄 추가하고, 작업 브랜치 `chatgpt-workspace`에만 저장한다(`main`은 읽기 전용). 그다음 **멈추고** 보고한다. 다음 주문서는 사용자가 지시할 때만 시작한다.

- 결과 파일 1: `data/effects/review/results/REVIEW_054_verdict.csv`
- 결과 파일 2: `data/effects/review/results/REVIEW_054_fixrows.csv` (FIX가 하나도 없으면 헤더만 있는 파일)
- 보고 형식(한 줄): `REVIEW_054 완료. ID 22/22, OK a / FIX b / ASK c, 불확실: X0….`
- 이 파일에 있는 ID만 다룬다. 다른 ID·다른 파일의 내용을 가져와 섞지 않는다.

## 줄 표기법
현재 줄은 `r번호 | source_span | trigger | condition | cost | target | operation | value | duration | confidence | note` 순서다. `∅`는 빈칸이다. 원문의 `/`는 카드 위 줄바꿈 자리이므로 문장을 이어서 읽는다.

---

### X02508 | 나뭇잎조각 | 아이템 | 카드 1장
- 효과문: +2 / 0 / +1 HC+1 / 기술봉쇄능력/자이언트킬링 / ※레인져 소속 유닛 장착시 / 하향, 고정 기호를 영구제거한 후 / 클랜 상태 3턴 부여
- 능력_규칙설명: 마일리지상점이동 / 기술봉쇄 : AP 1 이상으로 공격시 상대의 특수기술이 일반기술로 바뀐다. / 자이언트킬링 : 자신 파괴시, 상대 유닛의 공방체 합이 20 초과이면 상대 유닛도 함께 파괴. / ▶ 해당 아이템은 1차 강화능력을 보유하고 있습니다. / ★ 1차 강화능력 : 핸드에서 소각장으로 버릴 경우 사용가능한 무소울 1을 생성합니다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +2 / 0 / +1 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+2;dp=0;hp=+1 | while_equipped | high | ∅
  - r2 | HC+1 | passive | ∅ | ∅ | equipped_unit | modify_coin | hp_coin=+1 | while_equipped | medium | 능력치 약어 의미 미확정; 원문 약어의 의미와 실행 효과 미확정; 원문 값 보존; C/AC/DC/HC=코인 계열(사용자 확인 12-10)
  - r3 | 기술봉쇄능력 | passive | ∅ | ∅ | equipped_unit | grant_skill | skill=기술봉쇄 | while_equipped | medium | 아이템 장착 중 기술 부여
  - r4 | 자이언트킬링 | passive | ∅ | ∅ | equipped_unit | grant_skill | skill=자이언트킬링 | while_equipped | medium | 아이템 장착 중 기술 부여
  - r5 | 상대의 특수기술이 일반기술로 바뀐다 | on_attack | AP ≥ 1 | ∅ | opponent | replace_skill | skill=일반공격 | n_turns:1 | high | 기술봉쇄 효과
  - r6 | 자신 파괴시, 상대 유닛의 공방체 합이 20 초과이면 상대 유닛도 함께 파괴 | on_destroy | 자신 파괴; 상대 유닛 AP+DP+HP > 20 | ∅ | opponent | destroy | ∅ | instant | high | 자이언트킬링 효과
  - r7 | 하향, 고정 기호를 영구제거한 후 | on_equip | 장착 유닛 소속=레인져 | ∅ | equipped_unit | remove_symbol | symbols=하향,고정;permanent=true | permanent | medium | 아이템빌드업; 하향·고정 기호 영구 제거
  - r8 | 클랜 상태 3턴 부여 | on_equip | 장착 유닛 소속=레인져 | ∅ | equipped_unit | apply_status | status=클랜상태 | n_turns:3 | high | 아이템빌드업; 상태 부여만 원문에 명시되고 상태별 수치표는 이 effect_id 원문에 없음
  - r9 | 핸드에서 소각장으로 버릴 경우 사용가능한 무소울 1을 생성합니다 | on_discard | 자신의 핸드에서 소각장으로 이동 | ∅ | own_player | generate_soul | type=무소울;count=1;usable=true | instant | high | 1차 강화능력

### X02509 | 칠보은잠 | 아이템 | 카드 1장
- 효과문: +2 / 0 / +2 / 기술봉쇄능력/자이언트킬링 / ※머시너리 소속 유닛 장착시 / 하향, 고정 기호를 영구제거한 후 / 클랜 상태 3턴 부여
- 능력_규칙설명: 마일리지상점이동 / 기술봉쇄 : AP 1 이상으로 공격시 상대의 특수기술이 일반기술로 바뀐다. / 자이언트킬링 : 자신 파괴시, 상대 유닛의 공방체 합이 20 초과이면 상대 유닛도 함께 파괴. / ▶ 해당 아이템은 1차 강화능력을 보유하고 있습니다. / ★ 1차 강화능력 : 핸드에서 소각장으로 버릴 경우 사용가능한 무소울 1을 생성합니다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +2 / 0 / +2 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+2;dp=0;hp=+2 | while_equipped | high | ∅
  - r2 | 기술봉쇄능력 | passive | ∅ | ∅ | equipped_unit | grant_skill | skill=기술봉쇄 | while_equipped | medium | 아이템 장착 중 기술 부여
  - r3 | 자이언트킬링 | passive | ∅ | ∅ | equipped_unit | grant_skill | skill=자이언트킬링 | while_equipped | medium | 아이템 장착 중 기술 부여
  - r4 | 상대의 특수기술이 일반기술로 바뀐다 | on_attack | AP ≥ 1 | ∅ | opponent | replace_skill | skill=일반공격 | n_turns:1 | high | 기술봉쇄 효과
  - r5 | 자신 파괴시, 상대 유닛의 공방체 합이 20 초과이면 상대 유닛도 함께 파괴 | on_destroy | 자신 파괴; 상대 유닛 AP+DP+HP > 20 | ∅ | opponent | destroy | ∅ | instant | high | 자이언트킬링 효과
  - r6 | 하향, 고정 기호를 영구제거한 후 | on_equip | 장착 유닛 소속=머시너리 | ∅ | equipped_unit | remove_symbol | symbols=하향,고정;permanent=true | permanent | medium | 아이템빌드업; 하향·고정 기호 영구 제거
  - r7 | 클랜 상태 3턴 부여 | on_equip | 장착 유닛 소속=머시너리 | ∅ | equipped_unit | apply_status | status=클랜상태 | n_turns:3 | high | 아이템빌드업; 상태 부여만 원문에 명시되고 상태별 수치표는 이 effect_id 원문에 없음
  - r8 | 핸드에서 소각장으로 버릴 경우 사용가능한 무소울 1을 생성합니다 | on_discard | 자신의 핸드에서 소각장으로 이동 | ∅ | own_player | generate_soul | type=무소울;count=1;usable=true | instant | high | 1차 강화능력

### X02510 | 계피 | 아이템 | 카드 1장
- 효과문: +1 / 0 / +1 C+1 / 기술봉쇄능력/자이언트킬링 / ※브로커 소속 유닛 장착시 / 하향, 고정 기호를 영구제거한 후 / 클랜 상태 3턴 부여
- 능력_규칙설명: 마일리지상점이동 / 기술봉쇄 : AP 1 이상으로 공격시 상대의 특수기술이 일반기술로 바뀐다. / 자이언트킬링 : 자신 파괴시, 상대 유닛의 공방체 합이 20 초과이면 상대 유닛도 함께 파괴. / ▶ 해당 아이템은 1차 강화능력을 보유하고 있습니다. / ★ 1차 강화능력 : 핸드에서 소각장으로 버릴 경우 사용가능한 무소울 1을 생성합니다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +1 / 0 / +1 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+1;dp=0;hp=+1 | while_equipped | high | ∅
  - r2 | C+1 | passive | ∅ | ∅ | equipped_unit | modify_coin | coin=+1 | while_equipped | medium | 능력치 약어 의미 미확정; 원문 약어의 의미와 실행 효과 미확정; 원문 값 보존; C/AC/DC/HC=코인 계열(사용자 확인 12-10)
  - r3 | 기술봉쇄능력 | passive | ∅ | ∅ | equipped_unit | grant_skill | skill=기술봉쇄 | while_equipped | medium | 아이템 장착 중 기술 부여
  - r4 | 자이언트킬링 | passive | ∅ | ∅ | equipped_unit | grant_skill | skill=자이언트킬링 | while_equipped | medium | 아이템 장착 중 기술 부여
  - r5 | 상대의 특수기술이 일반기술로 바뀐다 | on_attack | AP ≥ 1 | ∅ | opponent | replace_skill | skill=일반공격 | n_turns:1 | high | 기술봉쇄 효과
  - r6 | 자신 파괴시, 상대 유닛의 공방체 합이 20 초과이면 상대 유닛도 함께 파괴 | on_destroy | 자신 파괴; 상대 유닛 AP+DP+HP > 20 | ∅ | opponent | destroy | ∅ | instant | high | 자이언트킬링 효과
  - r7 | 하향, 고정 기호를 영구제거한 후 | on_equip | 장착 유닛 소속=브로커 | ∅ | equipped_unit | remove_symbol | symbols=하향,고정;permanent=true | permanent | medium | 아이템빌드업; 하향·고정 기호 영구 제거
  - r8 | 클랜 상태 3턴 부여 | on_equip | 장착 유닛 소속=브로커 | ∅ | equipped_unit | apply_status | status=클랜상태 | n_turns:3 | high | 아이템빌드업; 상태 부여만 원문에 명시되고 상태별 수치표는 이 effect_id 원문에 없음
  - r9 | 핸드에서 소각장으로 버릴 경우 사용가능한 무소울 1을 생성합니다 | on_discard | 자신의 핸드에서 소각장으로 이동 | ∅ | own_player | generate_soul | type=무소울;count=1;usable=true | instant | high | 1차 강화능력

### X02511 | 전달된서신 | 아이템 | 카드 1장
- 효과문: +1 / +1 / +1 / 기술봉쇄능력/자이언트킬링 / ※프리스트 소속 유닛 장착시 / 하향, 고정 기호를 영구제거한 후 / 클랜 상태 3턴 부여
- 능력_규칙설명: 마일리지상점이동 / 기술봉쇄 : AP 1 이상으로 공격시 상대의 특수기술이 일반기술로 바뀐다. / 자이언트킬링 : 자신 파괴시, 상대 유닛의 공방체 합이 20 초과이면 상대 유닛도 함께 파괴. / ▶ 해당 아이템은 1차 강화능력을 보유하고 있습니다. / ★ 1차 강화능력 : 핸드에서 소각장으로 버릴 경우 사용가능한 무소울 1을 생성합니다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +1 / +1 / +1 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+1;dp=+1;hp=+1 | while_equipped | high | ∅
  - r2 | 기술봉쇄능력 | passive | ∅ | ∅ | equipped_unit | grant_skill | skill=기술봉쇄 | while_equipped | medium | 아이템 장착 중 기술 부여
  - r3 | 자이언트킬링 | passive | ∅ | ∅ | equipped_unit | grant_skill | skill=자이언트킬링 | while_equipped | medium | 아이템 장착 중 기술 부여
  - r4 | 상대의 특수기술이 일반기술로 바뀐다 | on_attack | AP ≥ 1 | ∅ | opponent | replace_skill | skill=일반공격 | n_turns:1 | high | 기술봉쇄 효과
  - r5 | 자신 파괴시, 상대 유닛의 공방체 합이 20 초과이면 상대 유닛도 함께 파괴 | on_destroy | 자신 파괴; 상대 유닛 AP+DP+HP > 20 | ∅ | opponent | destroy | ∅ | instant | high | 자이언트킬링 효과
  - r6 | 하향, 고정 기호를 영구제거한 후 | on_equip | 장착 유닛 소속=프리스트 | ∅ | equipped_unit | remove_symbol | symbols=하향,고정;permanent=true | permanent | medium | 아이템빌드업; 하향·고정 기호 영구 제거
  - r7 | 클랜 상태 3턴 부여 | on_equip | 장착 유닛 소속=프리스트 | ∅ | equipped_unit | apply_status | status=클랜상태 | n_turns:3 | high | 아이템빌드업; 상태 부여만 원문에 명시되고 상태별 수치표는 이 effect_id 원문에 없음
  - r8 | 핸드에서 소각장으로 버릴 경우 사용가능한 무소울 1을 생성합니다 | on_discard | 자신의 핸드에서 소각장으로 이동 | ∅ | own_player | generate_soul | type=무소울;count=1;usable=true | instant | high | 1차 강화능력

### X02512 | 오닉스 | 아이템 | 카드 1장
- 효과문: +2 / +1 / +1 / ※ 아티팩트 종족 유닛 장착 시 / 하향, 고정기호를 영구제거한 후 / 스피시즈 상태 3턴 부여
- 능력_규칙설명: ◈ 아이템빌드업 : 장착시 하향, 고정 기호를 영구 제거 후 스피시즈상태 3턴 부여. / ★ 스피시즈상태 : 아군 필드, 핸드 유닛 중 자신과 같은 종족의 유닛 수에 따라 공방체 증가 (자신도 숫자에 포함). / 유닛1 : AP+1. / 유닛2 : AP+1, HP+1. / 유닛3 : AP+1, DP+1, HP+1. / 유닛4 : AP+2, DP+1, HP+1. / 유닛5 : AP+2, DP+1, HP+2. / 유닛6 : AP+2, DP+2, HP+2. / 유닛7 : AP+3, DP+2, HP+2. / 유닛8 : AP+3, DP+2, HP+3. / 유닛9 : AP+3, DP+3, HP+3. / 유닛10 : AP+4, DP+3, HP+3.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +2 / +1 / +1 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+2;dp=+1;hp=+1 | while_equipped | high | ∅
  - r2 | 하향, 고정기호를 영구제거한 후 | on_equip | 장착 유닛 종족=아티팩트 | ∅ | equipped_unit | remove_symbol | symbols=하향,고정;permanent=true | permanent | medium | 아이템빌드업; 하향·고정 기호 영구 제거
  - r3 | 스피시즈 상태 3턴 부여 | on_equip | 장착 유닛 종족=아티팩트 | ∅ | equipped_unit | apply_status | status=스피시즈상태 | n_turns:3 | high | 아이템빌드업
  - r4 | 아군 필드, 핸드 유닛 중 자신과 같은 종족의 유닛 수에 따라 공방체 증가 (자신도 숫자에 포함) | passive | 스피시즈상태 보유 | ∅ | self | modify_stats | count=동일종족 아군 필드+핸드 유닛(자신 포함);table=1:AP+1¦2:AP+1,HP+1¦3:AP+1,DP+1,HP+1¦4:AP+2,DP+1,HP+1¦5:AP+2,DP+1,HP+2¦6:AP+2,DP+2,HP+2¦7:AP+3,DP+2,HP+2¦8:AP+3,DP+2,HP+3¦9:AP+3,DP+3,HP+3¦10:AP+4,DP+3,HP+3 | n_turns:3 | medium | 스피시즈상태 인원수별 능력치 표

### X02513 | 용암결정 | 아이템 | 카드 1장
- 효과문: +2 / -1 / +2 DC-1 / ※ 데몬 종족 유닛 장착 시 / 하향, 고정기호를 영구제거한 후 / 스피시즈 상태 3턴 부여
- 능력_규칙설명: ◈ 아이템빌드업 : 장착시 하향, 고정 기호를 영구 제거 후 스피시즈상태 3턴 부여. / ★ 스피시즈상태 : 아군 필드, 핸드 유닛 중 자신과 같은 종족의 유닛 수에 따라 공방체 증가 (자신도 숫자에 포함). / 유닛1 : AP+1. / 유닛2 : AP+1, HP+1. / 유닛3 : AP+1, DP+1, HP+1. / 유닛4 : AP+2, DP+1, HP+1. / 유닛5 : AP+2, DP+1, HP+2. / 유닛6 : AP+2, DP+2, HP+2. / 유닛7 : AP+3, DP+2, HP+2. / 유닛8 : AP+3, DP+2, HP+3. / 유닛9 : AP+3, DP+3, HP+3. / 유닛10 : AP+4, DP+3, HP+3.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +2 / -1 / +2 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+2;dp=-1;hp=+2 | while_equipped | high | ∅
  - r2 | DC-1 | passive | ∅ | ∅ | equipped_unit | modify_coin | dp_coin=-1 | while_equipped | medium | DC 의미 미확정; 원문 약어의 의미와 실행 효과 미확정; 원문 값 보존; C/AC/DC/HC=코인 계열(사용자 확인 12-10)
  - r3 | 하향, 고정기호를 영구제거한 후 | on_equip | 장착 유닛 종족=데몬 | ∅ | equipped_unit | remove_symbol | symbols=하향,고정;permanent=true | permanent | medium | 아이템빌드업; 하향·고정 기호 영구 제거
  - r4 | 스피시즈 상태 3턴 부여 | on_equip | 장착 유닛 종족=데몬 | ∅ | equipped_unit | apply_status | status=스피시즈상태 | n_turns:3 | high | 아이템빌드업
  - r5 | 아군 필드, 핸드 유닛 중 자신과 같은 종족의 유닛 수에 따라 공방체 증가 (자신도 숫자에 포함) | passive | 스피시즈상태 보유 | ∅ | self | modify_stats | count=동일종족 아군 필드+핸드 유닛(자신 포함);table=1:AP+1¦2:AP+1,HP+1¦3:AP+1,DP+1,HP+1¦4:AP+2,DP+1,HP+1¦5:AP+2,DP+1,HP+2¦6:AP+2,DP+2,HP+2¦7:AP+3,DP+2,HP+2¦8:AP+3,DP+2,HP+3¦9:AP+3,DP+3,HP+3¦10:AP+4,DP+3,HP+3 | n_turns:3 | medium | 스피시즈상태 인원수별 능력치 표

### X02514 | 스피릿젬 | 아이템 | 카드 1장
- 효과문: 0 / 0 / +3 AC+1 / ※ 스피릿 종족 유닛 장착 시 / 하향, 고정기호를 영구제거한 후 / 스피시즈 상태 3턴 부여
- 능력_규칙설명: ◈ 아이템빌드업 : 장착시 하향, 고정 기호를 영구 제거 후 스피시즈상태 3턴 부여. / ★ 스피시즈상태 : 아군 필드, 핸드 유닛 중 자신과 같은 종족의 유닛 수에 따라 공방체 증가 (자신도 숫자에 포함). / 유닛1 : AP+1. / 유닛2 : AP+1, HP+1. / 유닛3 : AP+1, DP+1, HP+1. / 유닛4 : AP+2, DP+1, HP+1. / 유닛5 : AP+2, DP+1, HP+2. / 유닛6 : AP+2, DP+2, HP+2. / 유닛7 : AP+3, DP+2, HP+2. / 유닛8 : AP+3, DP+2, HP+3. / 유닛9 : AP+3, DP+3, HP+3. / 유닛10 : AP+4, DP+3, HP+3.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 0 / 0 / +3 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=0;dp=0;hp=+3 | while_equipped | high | ∅
  - r2 | AC+1 | passive | ∅ | ∅ | equipped_unit | modify_coin | ap_coin=+1 | while_equipped | medium | AC 의미 미확정; 원문 약어의 의미와 실행 효과 미확정; 원문 값 보존; C/AC/DC/HC=코인 계열(사용자 확인 12-10)
  - r3 | 하향, 고정기호를 영구제거한 후 | on_equip | 장착 유닛 종족=스피릿 | ∅ | equipped_unit | remove_symbol | symbols=하향,고정;permanent=true | permanent | medium | 아이템빌드업; 하향·고정 기호 영구 제거
  - r4 | 스피시즈 상태 3턴 부여 | on_equip | 장착 유닛 종족=스피릿 | ∅ | equipped_unit | apply_status | status=스피시즈상태 | n_turns:3 | high | 아이템빌드업
  - r5 | 아군 필드, 핸드 유닛 중 자신과 같은 종족의 유닛 수에 따라 공방체 증가 (자신도 숫자에 포함) | passive | 스피시즈상태 보유 | ∅ | self | modify_stats | count=동일종족 아군 필드+핸드 유닛(자신 포함);table=1:AP+1¦2:AP+1,HP+1¦3:AP+1,DP+1,HP+1¦4:AP+2,DP+1,HP+1¦5:AP+2,DP+1,HP+2¦6:AP+2,DP+2,HP+2¦7:AP+3,DP+2,HP+2¦8:AP+3,DP+2,HP+3¦9:AP+3,DP+3,HP+3¦10:AP+4,DP+3,HP+3 | n_turns:3 | medium | 스피시즈상태 인원수별 능력치 표

### X02515 | 로얄에메랄드 | 아이템 | 카드 1장
- 효과문: +1 / 0 / +1 C+1 / ※ 버그 종족 유닛 장착 시 / 하향, 고정기호를 영구제거한 후 / 스피시즈 상태 3턴 부여
- 능력_규칙설명: ◈ 아이템빌드업 : 장착시 하향, 고정 기호를 영구 제거 후 스피시즈상태 3턴 부여. / ★ 스피시즈상태 : 아군 필드, 핸드 유닛 중 자신과 같은 종족의 유닛 수에 따라 공방체 증가 (자신도 숫자에 포함). / 유닛1 : AP+1. / 유닛2 : AP+1, HP+1. / 유닛3 : AP+1, DP+1, HP+1. / 유닛4 : AP+2, DP+1, HP+1. / 유닛5 : AP+2, DP+1, HP+2. / 유닛6 : AP+2, DP+2, HP+2. / 유닛7 : AP+3, DP+2, HP+2. / 유닛8 : AP+3, DP+2, HP+3. / 유닛9 : AP+3, DP+3, HP+3. / 유닛10 : AP+4, DP+3, HP+3.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +1 / 0 / +1 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+1;dp=0;hp=+1 | while_equipped | high | ∅
  - r2 | C+1 | passive | ∅ | ∅ | equipped_unit | modify_coin | coin=+1 | while_equipped | medium | C 의미 미확정; 원문 약어의 의미와 실행 효과 미확정; 원문 값 보존; C/AC/DC/HC=코인 계열(사용자 확인 12-10)
  - r3 | 하향, 고정기호를 영구제거한 후 | on_equip | 장착 유닛 종족=버그 | ∅ | equipped_unit | remove_symbol | symbols=하향,고정;permanent=true | permanent | medium | 아이템빌드업; 하향·고정 기호 영구 제거
  - r4 | 스피시즈 상태 3턴 부여 | on_equip | 장착 유닛 종족=버그 | ∅ | equipped_unit | apply_status | status=스피시즈상태 | n_turns:3 | high | 아이템빌드업
  - r5 | 아군 필드, 핸드 유닛 중 자신과 같은 종족의 유닛 수에 따라 공방체 증가 (자신도 숫자에 포함) | passive | 스피시즈상태 보유 | ∅ | self | modify_stats | count=동일종족 아군 필드+핸드 유닛(자신 포함);table=1:AP+1¦2:AP+1,HP+1¦3:AP+1,DP+1,HP+1¦4:AP+2,DP+1,HP+1¦5:AP+2,DP+1,HP+2¦6:AP+2,DP+2,HP+2¦7:AP+3,DP+2,HP+2¦8:AP+3,DP+2,HP+3¦9:AP+3,DP+3,HP+3¦10:AP+4,DP+3,HP+3 | n_turns:3 | medium | 스피시즈상태 인원수별 능력치 표

### X02516 | 급속성장용액 | 아이템 | 카드 1장
- 효과문: +1 / 0 / +1 AC+2 / ※ 애니멀 종족 유닛 장착 시 / 하향, 고정기호를 영구제거한 후 / 스피시즈 상태 3턴 부여
- 능력_규칙설명: ◈ 아이템빌드업 : 장착시 하향, 고정 기호를 영구 제거 후 스피시즈상태 3턴 부여. / ★ 스피시즈상태 : 아군 필드, 핸드 유닛 중 자신과 같은 종족의 유닛 수에 따라 공방체 증가 (자신도 숫자에 포함). / 유닛1 : AP+1. / 유닛2 : AP+1, HP+1. / 유닛3 : AP+1, DP+1, HP+1. / 유닛4 : AP+2, DP+1, HP+1. / 유닛5 : AP+2, DP+1, HP+2. / 유닛6 : AP+2, DP+2, HP+2. / 유닛7 : AP+3, DP+2, HP+2. / 유닛8 : AP+3, DP+2, HP+3. / 유닛9 : AP+3, DP+3, HP+3. / 유닛10 : AP+4, DP+3, HP+3.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +1 / 0 / +1 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+1;dp=0;hp=+1 | while_equipped | high | ∅
  - r2 | AC+2 | passive | ∅ | ∅ | equipped_unit | modify_coin | ap_coin=+2 | while_equipped | medium | AC 의미 미확정; 원문 약어의 의미와 실행 효과 미확정; 원문 값 보존; C/AC/DC/HC=코인 계열(사용자 확인 12-10)
  - r3 | 하향, 고정기호를 영구제거한 후 | on_equip | 장착 유닛 종족=애니멀 | ∅ | equipped_unit | remove_symbol | symbols=하향,고정;permanent=true | permanent | medium | 아이템빌드업; 하향·고정 기호 영구 제거
  - r4 | 스피시즈 상태 3턴 부여 | on_equip | 장착 유닛 종족=애니멀 | ∅ | equipped_unit | apply_status | status=스피시즈상태 | n_turns:3 | high | 아이템빌드업
  - r5 | 아군 필드, 핸드 유닛 중 자신과 같은 종족의 유닛 수에 따라 공방체 증가 (자신도 숫자에 포함) | passive | 스피시즈상태 보유 | ∅ | self | modify_stats | count=동일종족 아군 필드+핸드 유닛(자신 포함);table=1:AP+1¦2:AP+1,HP+1¦3:AP+1,DP+1,HP+1¦4:AP+2,DP+1,HP+1¦5:AP+2,DP+1,HP+2¦6:AP+2,DP+2,HP+2¦7:AP+3,DP+2,HP+2¦8:AP+3,DP+2,HP+3¦9:AP+3,DP+3,HP+3¦10:AP+4,DP+3,HP+3 | n_turns:3 | medium | 스피시즈상태 인원수별 능력치 표

### X02517 | 의문의알 | 아이템 | 카드 1장
- 효과문: +3 / 0 / +1 HC+1 / ※ 비스트 종족 유닛 장착 시 / 하향, 고정기호를 영구제거한 후 / 스피시즈 상태 3턴 부여
- 능력_규칙설명: ◈ 아이템빌드업 : 장착시 하향, 고정 기호를 영구 제거 후 스피시즈상태 3턴 부여. / ★ 스피시즈상태 : 아군 필드, 핸드 유닛 중 자신과 같은 종족의 유닛 수에 따라 공방체 증가 (자신도 숫자에 포함). / 유닛1 : AP+1. / 유닛2 : AP+1, HP+1. / 유닛3 : AP+1, DP+1, HP+1. / 유닛4 : AP+2, DP+1, HP+1. / 유닛5 : AP+2, DP+1, HP+2. / 유닛6 : AP+2, DP+2, HP+2. / 유닛7 : AP+3, DP+2, HP+2. / 유닛8 : AP+3, DP+2, HP+3. / 유닛9 : AP+3, DP+3, HP+3. / 유닛10 : AP+4, DP+3, HP+3.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +3 / 0 / +1 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+3;dp=0;hp=+1 | while_equipped | high | ∅
  - r2 | HC+1 | passive | ∅ | ∅ | equipped_unit | modify_coin | hp_coin=+1 | while_equipped | medium | HC 의미 미확정; 원문 약어의 의미와 실행 효과 미확정; 원문 값 보존; C/AC/DC/HC=코인 계열(사용자 확인 12-10)
  - r3 | 하향, 고정기호를 영구제거한 후 | on_equip | 장착 유닛 종족=비스트 | ∅ | equipped_unit | remove_symbol | symbols=하향,고정;permanent=true | permanent | medium | 아이템빌드업; 하향·고정 기호 영구 제거
  - r4 | 스피시즈 상태 3턴 부여 | on_equip | 장착 유닛 종족=비스트 | ∅ | equipped_unit | apply_status | status=스피시즈상태 | n_turns:3 | high | 아이템빌드업
  - r5 | 아군 필드, 핸드 유닛 중 자신과 같은 종족의 유닛 수에 따라 공방체 증가 (자신도 숫자에 포함) | passive | 스피시즈상태 보유 | ∅ | self | modify_stats | count=동일종족 아군 필드+핸드 유닛(자신 포함);table=1:AP+1¦2:AP+1,HP+1¦3:AP+1,DP+1,HP+1¦4:AP+2,DP+1,HP+1¦5:AP+2,DP+1,HP+2¦6:AP+2,DP+2,HP+2¦7:AP+3,DP+2,HP+2¦8:AP+3,DP+2,HP+3¦9:AP+3,DP+3,HP+3¦10:AP+4,DP+3,HP+3 | n_turns:3 | medium | 스피시즈상태 인원수별 능력치 표

### X02518 | 레이디햇 | 아이템 | 카드 1장
- 효과문: +2 / 0 / +1 AC-1 / ※ 빛바람용병단 소속 유닛 장착 / 시 하향, 고정기호를 영구제거한 / 후 클랜상태 3턴 부여
- 능력_규칙설명: ◈ 아이템빌드업 : 장착시 하향, 고정 기호를 영구 제거 후 클랜상태 3턴 부여. / ★ 클랜상태 : 아군 필드, 핸드 유닛 중 자신과 같은 소속의 유닛 수에 따라 공방체 증가 (자신도 숫자에 포함). / 유닛1 : AP+1. / 유닛2 : AP+1, HP+1. / 유닛3 : AP+1, DP+1, HP+1. / 유닛4 : AP+2, DP+1, HP+1. / 유닛5 : AP+2, DP+1, HP+2. / 유닛6 : AP+2, DP+2, HP+2. / 유닛7 : AP+3, DP+2, HP+2. / 유닛8 : AP+3, DP+2, HP+3. / 유닛9 : AP+3, DP+3, HP+3. / 유닛10 : AP+4, DP+3, HP+3.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +2 / 0 / +1 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+2;dp=0;hp=+1 | while_equipped | high | ∅
  - r2 | AC-1 | passive | ∅ | ∅ | equipped_unit | modify_coin | ap_coin=-1 | while_equipped | medium | AC 의미 미확정; 원문 약어의 의미와 실행 효과 미확정; 원문 값 보존; C/AC/DC/HC=코인 계열(사용자 확인 12-10)
  - r3 | 하향, 고정기호를 영구제거한후 | on_equip | 장착 유닛 소속=빛바람용병단 | ∅ | equipped_unit | remove_symbol | symbols=하향,고정;permanent=true | permanent | medium | 아이템빌드업; 하향·고정 기호 영구 제거
  - r4 | 클랜상태 3턴 부여 | on_equip | 장착 유닛 소속=빛바람용병단 | ∅ | equipped_unit | apply_status | status=클랜상태 | n_turns:3 | high | 아이템빌드업
  - r5 | 아군 필드, 핸드 유닛 중 자신과 같은 소속의 유닛 수에 따라 공방체 증가 (자신도 숫자에 포함) | passive | 클랜상태 보유 | ∅ | self | modify_stats | count=동일소속 아군 필드+핸드 유닛(자신 포함);table=1:AP+1¦2:AP+1,HP+1¦3:AP+1,DP+1,HP+1¦4:AP+2,DP+1,HP+1¦5:AP+2,DP+1,HP+2¦6:AP+2,DP+2,HP+2¦7:AP+3,DP+2,HP+2¦8:AP+3,DP+2,HP+3¦9:AP+3,DP+3,HP+3¦10:AP+4,DP+3,HP+3 | n_turns:3 | medium | 클랜상태 인원수별 능력치 표

### X02519 | 팡팡큐브 | 아이템 | 카드 1장
- 효과문: +1 / 0 / +1 / ※아이템 빌드업 : 해당 아이템 장 / 착시 팡팡/중급팡팡/상급팡팡 상 / 태 중 랜덤한 상태를 1턴간 부여.
- 능력_규칙설명: 마일리지상점이동 / ★ 하급팡팡상태 : 상태해제시, 아군 필드 맨 뒤에 청개구리 소환. / ★ 중급팡팡상태 : 상태해제시, 아군 필드 맨 뒤에 하급팡팡 상태가 2턴간 부여되어 있는 마법다람쥐 소환. / ★ 상급팡팡상태 : 상태해제시, 아군 필드 맨 뒤에 중급팡팡 상태가 2턴간 부여되어 있는 거대북극곰 소환.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +1 / 0 / +1 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+1;dp=0;hp=+1 | while_equipped | high | ∅
  - r2 | 해당 아이템 장착시 팡팡/중급팡팡/상급팡팡 상태 중 랜덤한 상태를 1턴간 부여 | on_equip | ∅ | ∅ | equipped_unit | apply_status | random_one=하급팡팡상태¦중급팡팡상태¦상급팡팡상태 | n_turns:1 | medium | 팡팡 큐브 아이템빌드업; 3개 중 무작위 1개
  - r3 | 상태해제시, 아군 필드 맨 뒤에 청개구리 소환 | on_status_end | 상태=하급팡팡상태 | ∅ | ally_empty_slot | create_card | card=청개구리;position=ally_field_back | instant | high | 하급팡팡 상태 해제 효과; 맨 뒤 소환
  - r4 | 상태해제시, 아군 필드 맨 뒤에 하급팡팡 상태가 2턴간 부여되어 있는 마법다람쥐 소환 | on_status_end | 상태=중급팡팡상태 | ∅ | ally_empty_slot | create_card | card=마법다람쥐;position=ally_field_back;status=하급팡팡상태;n_turns:2 | instant | high | 중급팡팡 상태 해제 효과; 맨 뒤 소환
  - r5 | 상태해제시, 아군 필드 맨 뒤에 중급팡팡 상태가 2턴간 부여되어 있는 거대북극곰 소환 | on_status_end | 상태=상급팡팡상태 | ∅ | ally_empty_slot | create_card | card=거대북극곰;position=ally_field_back;status=중급팡팡상태;n_turns:2 | instant | high | 상급팡팡 상태 해제 효과; 맨 뒤 소환

### X02520 | 보석주머니 | 아이템 | 카드 1장
- 효과문: +2 / 0 / +3 / 수집능력
- 능력_규칙설명: 마일리지상점이동 / 수집능력 : 공격시 코인 앞 면이 뜬 개수와 일치하는 레벨의 적 핸드카드를 아군핸드로 복사.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +2 / 0 / +3 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+2;dp=0;hp=+3 | while_equipped | high | ∅
  - r2 | 수집능력 | passive | ∅ | ∅ | equipped_unit | grant_skill | skill=수집능력 | while_equipped | medium | 아이템 장착 중 기술 부여
  - r3 | 공격시 코인 앞 면이 뜬 개수와 일치하는 레벨의 적 핸드카드를 아군핸드로 복사 | on_attack | ∅ | ∅ | enemy_hand_card_one | create_card | copy=적 핸드 카드;condition=카드 레벨=이번 공격 코인 앞면 수;destination=ally_hand | instant | medium | 수집능력 효과; 조건에 맞는 카드가 여러 장일 때 선택 규칙은 원문에 없음

### X02521 | 혼돈의활 | 아이템 | 카드 1장
- 효과문: +2 / 0 / +1 DC+1 / ※ 그레미어 소속 유닛 장착시 하 / 향, 고정기호를 영구히 제거한 후 / 클랜상태 3턴 부여.
- 능력_규칙설명: ◈ 아이템빌드업 : 그레미어 소속 유닛 장착시 하향, 고정 기호를 영구 제거 후 클랜 상태 3턴 부여. / ★ 클랜상태 : 아군 필드, 핸드 유닛 중 자신과 같은 소속의 유닛 수에 따라 공방체 증가 (자신도 숫자에 포함). / 유닛1 : AP+1 / 유닛2 : AP+1, HP+1. / 유닛3 : AP+1, DP+1, HP+1. / 유닛4 : AP+2, DP+1, HP+1. / 유닛5 : AP+2, DP+1, HP+2. / 유닛6 : AP+2, DP+2, HP+2. / 유닛7 : AP+3, DP+2, HP+2. / 유닛8 : AP+3, DP+2, HP+3. / 유닛9 : AP+3, DP+3, HP+3. / 유닛10 : AP+4, DP+3, HP+3.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +2 / 0 / +1 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+2;dp=0;hp=+1 | while_equipped | high | ∅
  - r2 | DC+1 | passive | ∅ | ∅ | equipped_unit | modify_coin | dp_coin=+1 | while_equipped | medium | DC 의미 미확정; 원문 약어의 의미와 실행 효과 미확정; 원문 값 보존; C/AC/DC/HC=코인 계열(사용자 확인 12-10)
  - r3 | 하향, 고정 기호를 영구 제거 후 | on_equip | 장착 유닛 소속=그레미어 | ∅ | equipped_unit | remove_symbol | symbols=하향,고정;permanent=true | permanent | medium | 아이템빌드업; 하향·고정 기호 영구 제거
  - r4 | 클랜상태 3턴 부여 | on_equip | 장착 유닛 소속=그레미어 | ∅ | equipped_unit | apply_status | status=클랜상태 | n_turns:3 | high | 아이템빌드업
  - r5 | 아군 필드, 핸드 유닛 중 자신과 같은 소속의 유닛 수에 따라 공방체 증가 (자신도 숫자에 포함) | passive | 클랜상태 보유 | ∅ | self | modify_stats | count=동일소속 아군 필드+핸드 유닛(자신 포함);table=1:AP+1¦2:AP+1,HP+1¦3:AP+1,DP+1,HP+1¦4:AP+2,DP+1,HP+1¦5:AP+2,DP+1,HP+2¦6:AP+2,DP+2,HP+2¦7:AP+3,DP+2,HP+2¦8:AP+3,DP+2,HP+3¦9:AP+3,DP+3,HP+3¦10:AP+4,DP+3,HP+3 | n_turns:3 | medium | 클랜상태 인원수별 능력치 표

### X02522 | 변이의물약 | 아이템 | 카드 1장
- 효과문: +2 / 0 / +1 / ※ 장착시 아군 필드 유닛이 모두 / 로그 소속이면 장착한 유닛의 하 / 향, 고정기호를 영구히 제거한 후 / 돌연변이 상태를 2턴 부여한다.
- 능력_규칙설명: ◈ 아이템빌드업 : 로그 소속 유닛에게 장착시 하향, 고정 기호를 영구 제거 후 돌연변이 상태 2턴 부여. / ★ 돌연변이상태 : 돌연변이 유지턴X2만큼 해당 유닛 공체 증가, 상태 해제시 1턴간 AP-2/DP-2
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +2 / 0 / +1 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+2;dp=0;hp=+1 | while_equipped | high | ∅
  - r2 | 하향, 고정 기호를 영구 제거 후 | on_equip | 아군 필드 유닛이 모두 로그 소속 | ∅ | equipped_unit | remove_symbol | symbols=하향,고정;permanent=true | permanent | medium | 아이템빌드업; 하향·고정 기호 영구 제거
  - r3 | 돌연변이 상태를 2턴 부여한다 | on_equip | 아군 필드 유닛이 모두 로그 소속 | ∅ | equipped_unit | apply_status | status=돌연변이상태 | n_turns:2 | high | 아이템빌드업
  - r4 | 돌연변이 유지턴X2만큼 해당 유닛 공체 증가 | passive | 돌연변이상태 보유 | ∅ | self | modify_stats | ap=2*남은 돌연변이 턴;hp=2*남은 돌연변이 턴 | n_turns:2 | medium | 돌연변이상태 효과; 남은 턴에 따른 동적 증가
  - r5 | 상태 해제시 1턴간 AP-2/DP-2 | on_status_end | 상태=돌연변이상태 | ∅ | self | modify_stats | ap=-2;dp=-2 | n_turns:1 | high | 돌연변이상태 해제 후 페널티

### X02523 | 상징의깃발 | 아이템 | 카드 1장
- 효과문: +3 / 0 / +1 -20% / ※ 장착시 아군 필드에 파이레트 / 소속 외의 소속을 가진 유닛이 없 / 으면 하향, 고정기호를 영구 제거 / 한후 약탈상태 2턴 부여.
- 능력_규칙설명: ◈ 아이템빌드업 : 파이레트, 세일러 소속 유닛 장착시 하향, 고정 기호를 영구 제거 후 약탈 상태 2턴 부여. / ★ 약탈 상태 : ①자신의 코인 수만큼 공체 증가 ②고정/하향기호 삭제 ③-,= 기호 코인을 전부 +로 변경.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +3 / 0 / +1 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+3;dp=0;hp=+1 | while_equipped | high | ∅
  - r2 | -20% | passive | ∅ | ∅ | equipped_unit | modify_coin | coin_rate=-20% | while_equipped | medium | 원문의 +%를 코인 확률 증감으로 임시 해석; 정확한 퍼센트 항목은 원문에 명시되지 않음
  - r3 | 하향, 고정 기호를 영구 제거 후 | on_equip | 장착 유닛 소속=파이레트 또는 세일러; 아군 필드에 파이레트 외 소속 없음 | ∅ | equipped_unit | remove_symbol | symbols=하향,고정;permanent=true | permanent | medium | 아이템빌드업; 효과문과 규칙설명의 장착 조건이 완전히 일치하지 않음
  - r4 | 약탈 상태 2턴 부여 | on_equip | 장착 유닛 소속=파이레트 또는 세일러; 아군 필드에 파이레트 외 소속 없음 | ∅ | equipped_unit | apply_status | status=약탈상태 | n_turns:2 | medium | 아이템빌드업; 효과문과 규칙설명의 장착 조건 차이 기록
  - r5 | 자신의 코인 수만큼 공체 증가 | passive | 약탈상태 보유 | ∅ | self | modify_stats | ap=+자신 코인 수;hp=+자신 코인 수 | n_turns:2 | high | 약탈상태 효과
  - r6 | 고정/하향기호 삭제 | passive | 약탈상태 보유 | ∅ | self | remove_symbol | symbols=고정,하향 | n_turns:2 | high | 약탈상태 효과
  - r7 | -,= 기호 코인을 전부 +로 변경 | passive | 약탈상태 보유 | ∅ | self | flip_symbol | from=-,=;to=+ | n_turns:2 | high | 약탈상태 효과

### X02524 | 사냥꾼의채찍 | 아이템 | 카드 1장
- 효과문: +2 / 0 / +1 +10% / ※ 장착시 아군 필드 유닛이 모두 / 레인져 소속이면 장착 유닛의 하 / 향, 고정기호를 영구히 제거한 후 / 숲잠입 상태를 3턴 부여한다.
- 능력_규칙설명: ◈ 아이템빌드업 : 레인져 소속 유닛 장착시 하향, 고정 기호를 영구 제거 후 숲잠입 상태 3턴 부여. / ★ 숲잠입 상태 : 아군 백필드 가을의물든숲 수만큼 AP/HP 증가 후 장거리공격 부여.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +2 / 0 / +1 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+2;dp=0;hp=+1 | while_equipped | high | ∅
  - r2 | +10% | passive | ∅ | ∅ | equipped_unit | modify_coin | coin_rate=+10% | while_equipped | medium | 원문의 +%를 코인 확률 증감으로 임시 해석; 정확한 퍼센트 항목은 원문에 명시되지 않음
  - r3 | 하향, 고정 기호를 영구 제거 후 | on_equip | 아군 필드 유닛이 모두 레인져 소속 | ∅ | equipped_unit | remove_symbol | symbols=하향,고정;permanent=true | permanent | medium | 아이템빌드업
  - r4 | 숲잠입 상태를 3턴 부여한다 | on_equip | 아군 필드 유닛이 모두 레인져 소속 | ∅ | equipped_unit | apply_status | status=숲잠입상태 | n_turns:3 | high | 아이템빌드업
  - r5 | 아군 백필드 가을의물든숲 수만큼 AP/HP 증가 | passive | 숲잠입상태 보유 | ∅ | self | modify_stats | ap=+아군 백필드 가을의물든숲 수;hp=+아군 백필드 가을의물든숲 수 | n_turns:3 | high | 숲잠입 상태 효과
  - r6 | 장거리공격 부여 | passive | 숲잠입상태 보유 | ∅ | equipped_unit | grant_skill | skill=장거리공격 | n_turns:3 | high | 숲잠입 상태 효과

### X02525 | 윤활유 | 아이템 | 카드 1장
- 효과문: 0 / 0 / +2 AC+1 / ※ 블라토브 소속 유닛 장착시 하 / 향, 고정기호를 영구히 제거한 후 / 클랜상태 3턴 부여.
- 능력_규칙설명: ◈ 아이템빌드업 : 블라토브 소속 유닛 장착시 하향, 고정 기호를 영구 제거 후 클랜 상태 3턴 부여. / ★ 클랜상태 : 아군 필드, 핸드 유닛 중 자신과 같은 소속의 유닛 수에 따라 공방체 증가 (자신도 숫자에 포함). / 유닛1 : AP+1 / 유닛2 : AP+1, HP+1. / 유닛3 : AP+1, DP+1, HP+1. / 유닛4 : AP+2, DP+1, HP+1. / 유닛5 : AP+2, DP+1, HP+2. / 유닛6 : AP+2, DP+2, HP+2. / 유닛7 : AP+3, DP+2, HP+2. / 유닛8 : AP+3, DP+2, HP+3. / 유닛9 : AP+3, DP+3, HP+3. / 유닛10 : AP+4, DP+3, HP+3.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 0 / 0 / +2 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=0;dp=0;hp=+2 | while_equipped | high | ∅
  - r2 | AC+1 | passive | ∅ | ∅ | equipped_unit | modify_coin | ap_coin=+1 | while_equipped | medium | AC 의미 미확정; 원문 약어의 의미와 실행 효과 미확정; 원문 값 보존; C/AC/DC/HC=코인 계열(사용자 확인 12-10)
  - r3 | 하향, 고정 기호를 영구 제거 후 | on_equip | 장착 유닛 소속=블라토브 | ∅ | equipped_unit | remove_symbol | symbols=하향,고정;permanent=true | permanent | medium | 아이템빌드업; 하향·고정 기호 영구 제거
  - r4 | 클랜상태 3턴 부여 | on_equip | 장착 유닛 소속=블라토브 | ∅ | equipped_unit | apply_status | status=클랜상태 | n_turns:3 | high | 아이템빌드업
  - r5 | 아군 필드, 핸드 유닛 중 자신과 같은 소속의 유닛 수에 따라 공방체 증가 (자신도 숫자에 포함) | passive | 클랜상태 보유 | ∅ | self | modify_stats | count=동일소속 아군 필드+핸드 유닛(자신 포함);table=1:AP+1¦2:AP+1,HP+1¦3:AP+1,DP+1,HP+1¦4:AP+2,DP+1,HP+1¦5:AP+2,DP+1,HP+2¦6:AP+2,DP+2,HP+2¦7:AP+3,DP+2,HP+2¦8:AP+3,DP+2,HP+3¦9:AP+3,DP+3,HP+3¦10:AP+4,DP+3,HP+3 | n_turns:3 | medium | 클랜상태 인원수별 능력치 표

### X02526 | 에르마의모자 | 아이템 | 카드 1장
- 효과문: 0 / +2 / 0 / ※ 미어캣 종족 유닛 장착시 하향 / , 고정기호를 영구히 제거한 후 / 스피시즈 상태 3턴 부여.
- 능력_규칙설명: ◈ 아이템빌드업 : 미어캣 종족 유닛 장착시 하향, 고정 기호를 영구제거 후 스피시즈상태 3턴부여. / ★ 스피시즈상태 : 아군 필드, 핸드 유닛 중 자신과 같은 종족의 유닛 수에 따라 공방체 증가 (자신도 숫자에 포함). / 유닛1 : AP+1 / 유닛2 : AP+1, HP+1. / 유닛3 : AP+1, DP+1, HP+1. / 유닛4 : AP+2, DP+1, HP+1. / 유닛5 : AP+2, DP+1, HP+2. / 유닛6 : AP+2, DP+2, HP+2. / 유닛7 : AP+3, DP+2, HP+2. / 유닛8 : AP+3, DP+2, HP+3. / 유닛9 : AP+3, DP+3, HP+3. / 유닛10 : AP+4, DP+3, HP+3.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 0 / +2 / 0 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=0;dp=+2;hp=0 | while_equipped | high | ∅
  - r2 | 하향, 고정 기호를 영구제거 후 | on_equip | 장착 유닛 종족=미어캣 | ∅ | equipped_unit | remove_symbol | symbols=하향,고정;permanent=true | permanent | medium | 아이템빌드업; 하향·고정 기호 영구 제거
  - r3 | 스피시즈 상태 3턴 부여 | on_equip | 장착 유닛 종족=미어캣 | ∅ | equipped_unit | apply_status | status=스피시즈상태 | n_turns:3 | high | 아이템빌드업
  - r4 | 아군 필드, 핸드 유닛 중 자신과 같은 종족의 유닛 수에 따라 공방체 증가 (자신도 숫자에 포함) | passive | 스피시즈상태 보유 | ∅ | self | modify_stats | count=동일종족 아군 필드+핸드 유닛(자신 포함);table=1:AP+1¦2:AP+1,HP+1¦3:AP+1,DP+1,HP+1¦4:AP+2,DP+1,HP+1¦5:AP+2,DP+1,HP+2¦6:AP+2,DP+2,HP+2¦7:AP+3,DP+2,HP+2¦8:AP+3,DP+2,HP+3¦9:AP+3,DP+3,HP+3¦10:AP+4,DP+3,HP+3 | n_turns:3 | medium | 스피시즈상태 인원수별 능력치 표

### X02527 | 귀중한부채 | 아이템 | 카드 1장
- 효과문: 0 / +1 / +1 AC+1 / ※ 마르힐라 소속 유닛 장착시 하 / 향, 고정기호를 영구히 제거한 후 / 클랜 상태 3턴 부여.
- 능력_규칙설명: ◈ 아이템빌드업 : 마르힐라 소속 유닛 장착시 하향, 고정 기호를 영구 제거 후 클랜 상태 3턴 부여. / ★ 클랜상태 : 아군 필드, 핸드 유닛 중 자신과 같은 소속의 유닛 수에 따라 공방체 증가 (자신도 숫자에 포함). / 유닛1 : AP+1 / 유닛2 : AP+1, HP+1. / 유닛3 : AP+1, DP+1, HP+1. / 유닛4 : AP+2, DP+1, HP+1. / 유닛5 : AP+2, DP+1, HP+2. / 유닛6 : AP+2, DP+2, HP+2. / 유닛7 : AP+3, DP+2, HP+2. / 유닛8 : AP+3, DP+2, HP+3. / 유닛9 : AP+3, DP+3, HP+3. / 유닛10 : AP+4, DP+3, HP+3.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 0 / +1 / +1 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=0;dp=+1;hp=+1 | while_equipped | high | ∅
  - r2 | AC+1 | passive | ∅ | ∅ | equipped_unit | modify_coin | ap_coin=+1 | while_equipped | medium | AC 의미 미확정; 원문 약어의 의미와 실행 효과 미확정; 원문 값 보존; C/AC/DC/HC=코인 계열(사용자 확인 12-10)
  - r3 | 하향, 고정 기호를 영구 제거 후 | on_equip | 장착 유닛 소속=마르힐라 | ∅ | equipped_unit | remove_symbol | symbols=하향,고정;permanent=true | permanent | medium | 아이템빌드업; 하향·고정 기호 영구 제거
  - r4 | 클랜 상태 3턴 부여 | on_equip | 장착 유닛 소속=마르힐라 | ∅ | equipped_unit | apply_status | status=클랜상태 | n_turns:3 | high | 아이템빌드업
  - r5 | 아군 필드, 핸드 유닛 중 자신과 같은 소속의 유닛 수에 따라 공방체 증가 (자신도 숫자에 포함) | passive | 클랜상태 보유 | ∅ | self | modify_stats | count=동일소속 아군 필드+핸드 유닛(자신 포함);table=1:AP+1¦2:AP+1,HP+1¦3:AP+1,DP+1,HP+1¦4:AP+2,DP+1,HP+1¦5:AP+2,DP+1,HP+2¦6:AP+2,DP+2,HP+2¦7:AP+3,DP+2,HP+2¦8:AP+3,DP+2,HP+3¦9:AP+3,DP+3,HP+3¦10:AP+4,DP+3,HP+3 | n_turns:3 | medium | 클랜상태 인원수별 능력치 표

### X02529 | 봉인의검 | 아이템 | 카드 1장
- 효과문: +2 / +1 / +2 / 기술봉쇄능력 / ※ 아이템빌드업(스킬서포트) / 동일한 특수능력의 유닛 장착시 / 스킬서포트 상태 4턴간 부여.
- 능력_규칙설명: ◈ 아이템빌드업 : 장착시, 장착한 유닛이 기술봉쇄 공격기술 보유시 스킬서포트 상태 4턴간 부여. / ★ 스킬서포트 상태 : 아군 핸드, 필드 동일기술 보유유닛 수만큼 공체 증가 (자신 제외). 유닛1 : AP+1. 유닛2 : AP+1, HP+1. 유닛3 : AP+2, HP+1. 유닛4 : AP+2, HP+2. 유닛5 : AP+3, HP+2. 유닛6 : AP+3, HP+3. 유닛7 : AP+4, HP+3. 유닛8 : AP+4, HP+4. 유닛9 : AP+5, HP+4. 유닛10 : AP+5, HP+5.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +2 / +1 / +2 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+2;dp=+1;hp=+2 | while_equipped | high | ∅
  - r2 | 기술봉쇄능력 | passive | ∅ | ∅ | equipped_unit | grant_skill | skill=기술봉쇄 | while_equipped | medium | 아이템 장착 중 기술 부여
  - r3 | 장착한 유닛이 기술봉쇄 공격기술 보유시 스킬서포트 상태 4턴간 부여 | on_equip | 장착 유닛이 기술봉쇄 공격기술 보유 | ∅ | equipped_unit | apply_status | status=스킬서포트 | n_turns:4 | high | 아이템빌드업
  - r4 | 아군 핸드, 필드 동일기술 보유유닛 수만큼 공체 증가 (자신 제외) | passive | 스킬서포트 상태 보유 | ∅ | self | modify_stats | count=동일기술 아군 필드+핸드 유닛(자신 제외);table=1:AP+1¦2:AP+1,HP+1¦3:AP+2,HP+1¦4:AP+2,HP+2¦5:AP+3,HP+2¦6:AP+3,HP+3¦7:AP+4,HP+3¦8:AP+4,HP+4¦9:AP+5,HP+4¦10:AP+5,HP+5 | n_turns:4 | medium | 스킬서포트 상태 인원수별 능력치 표

### X02530 | 신비한문장 | 아이템 | 카드 1장
- 효과문: +2 / 0 / +3 / ※ 아바타 종족 유닛 장착시 하향 / , 고정 기호를 영구히 제거한 후 / 스피시즈 상태 4턴부여
- 능력_규칙설명: ◈ 아이템빌드업 : 장착시, 장착한 유닛이 아바타 종족 유닛이면 하향, 고정 기호를 영구 제거 후 스피시즈상태 4턴 부여. / ★ 스피시즈상태 : 아군 필드, 핸드 유닛 중 자신과 같은 종족의 유닛 수에 따라 공방체 증가 (자신도 숫자에 포함).유닛1 : AP+1.유닛2 : AP+1, HP+1.유닛3 : AP+1, DP+1, HP+1.유닛4 : AP+2, DP+1, HP+1.유닛5 : AP+2, DP+1, HP+2.유닛6 : AP+2, DP+2, HP+2.유닛7 : AP+3, DP+2, HP+2.유닛8 : AP+3, DP+2, HP+3.유닛9 : AP+3, DP+3, HP+3.유닛10 : AP+4, DP+3, HP+3.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +2 / 0 / +3 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+2;dp=0;hp=+3 | while_equipped | high | ∅
  - r2 | 하향, 고정 기호를 영구 제거 후 | on_equip | 장착 유닛 종족=아바타 | ∅ | equipped_unit | remove_symbol | symbols=하향,고정;permanent=true | permanent | medium | 아이템빌드업; 하향·고정 기호 영구 제거
  - r3 | 스피시즈 상태 4턴부여 | on_equip | 장착 유닛 종족=아바타 | ∅ | equipped_unit | apply_status | status=스피시즈상태 | n_turns:4 | high | 아이템빌드업
  - r4 | 아군 필드, 핸드 유닛 중 자신과 같은 종족의 유닛 수에 따라 공방체 증가 (자신도 숫자에 포함) | passive | 스피시즈상태 보유 | ∅ | self | modify_stats | count=동일종족 아군 필드+핸드 유닛(자신 포함);table=1:AP+1¦2:AP+1,HP+1¦3:AP+1,DP+1,HP+1¦4:AP+2,DP+1,HP+1¦5:AP+2,DP+1,HP+2¦6:AP+2,DP+2,HP+2¦7:AP+3,DP+2,HP+2¦8:AP+3,DP+2,HP+3¦9:AP+3,DP+3,HP+3¦10:AP+4,DP+3,HP+3 | n_turns:3 | medium | 스피시즈상태 인원수별 능력치 표
