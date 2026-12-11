# REVIEW_051 — 효과 32개 재검수 (X02348 ~ X02407, 종류: 아이템)

이 작업은 **이미 만들어진 효과 표를 원문과 다시 대조해 틀린 곳을 찾는 일**이다. 새로 분류하는 일이 아니다. 이전 맥락은 없다고 생각하고 아래 순서를 **번호대로** 따른다.

## 순서
1. **`data/effects/review/REVIEW_RULES.md`를 끝까지 읽는다.** 판정 기준·오류 유형·출력 형식이 거기 있다. (읽지 않고 시작하면 결과를 쓸 수 없다.)
2. **`data/effects/orders/LITE_RULES.md`를 끝까지 읽는다.** 허용 값(trigger/target/operation/duration)과 확정 규칙이 거기 있다.
3. 이 파일 아래의 ID 블록을 **위에서부터 하나씩** 읽는다. 블록마다 REVIEW_RULES 3장의 순서(원문 조각 나누기 → 조각마다 대응 줄 찾기 → 줄 점검 → 판정)를 **실제로 수행**한다. 코드·키워드 검색으로 자동 판정하지 않는다.
4. ID마다 판정 한 줄을 `data/effects/review/results/REVIEW_051_verdict.csv`에 쓴다 (OK / FIX / ASK).
5. FIX인 ID는 **그 ID의 줄 전체를 고친 버전**으로 `data/effects/review/results/REVIEW_051_fixrows.csv`에 쓴다 (12열 표준 형식, REVIEW_RULES 6장).
6. 제출 전에 REVIEW_RULES 8장의 자체 점검을 한다.
7. `data/effects/PROGRESS.md` 맨 아래에 한 줄 추가하고, 작업 브랜치 `chatgpt-workspace`에만 저장한다(`main`은 읽기 전용). 그다음 **멈추고** 보고한다. 다음 주문서는 사용자가 지시할 때만 시작한다.

- 결과 파일 1: `data/effects/review/results/REVIEW_051_verdict.csv`
- 결과 파일 2: `data/effects/review/results/REVIEW_051_fixrows.csv` (FIX가 하나도 없으면 헤더만 있는 파일)
- 보고 형식(한 줄): `REVIEW_051 완료. ID 32/32, OK a / FIX b / ASK c, 불확실: X0….`
- 이 파일에 있는 ID만 다룬다. 다른 ID·다른 파일의 내용을 가져와 섞지 않는다.

## 줄 표기법
현재 줄은 `r번호 | source_span | trigger | condition | cost | target | operation | value | duration | confidence | note` 순서다. `∅`는 빈칸이다. 원문의 `/`는 카드 위 줄바꿈 자리이므로 문장을 이어서 읽는다.

---

### X02348 | 슬링 | 아이템 | 카드 1장
- 효과문: +2 / ▲0 / +2 / ※ 아이템빌드업(특수능력변경) / 관통공격기술 보유유닛 장착시, / 포인트블랭크 공격기술 영구 부여
- 능력_규칙설명: ★ 포인트블랭크 : AP2 이상 공격시, 공격 이후 자신의 AP만큼 상대의 DP를 감소시키고 반격받지 않는다 (DP가 0이하까지 감소될 수 있고, 공격시 상대 DP에 막히면 반격받게 됩니다). / ▶ 아이템빌드업 : 특능교체. / : 장착시 유닛의 특능 영구 변경. / ◈ FM 도움말 - 아이템빌드업. / : 아이템에 포함된 특별한 능력으로 직접 필드 유닛에 장착할 때 효과가 발생합니다. (마법 등 강제 장착시에는 효과 없음). / : 자세한 내용의 확인하시려면 고객센터나 홈페이지 메인화면의 검색창인 FAQ에서 "아이템빌드업"을 검색하여 주시길 바랍니다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +2 / ▲0 / +2 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+2;dp=▲0;hp=+2 | while_equipped | high | ∅
  - r2 | 포인트블랭크 공격기술 영구 부여 | on_equip | 장착 유닛이 관통공격 기술 보유 | ∅ | equipped_unit | replace_skill | skill=포인트블랭크 | permanent | medium | 아이템빌드업 특수능력 영구 변경
  - r3 | 공격 이후 자신의 AP만큼 상대의 DP를 감소시키고 | on_attack | AP ≥ 2; 공격이 DP에 막히지 않음 | ∅ | opponent | modify_stats | dp=-자신 AP | n_turns:1 | high | 포인트블랭크 효과; DP는 0 이하까지 감소 가능
  - r4 | 반격받지 않는다 | on_attack | AP ≥ 2; 공격이 DP에 막히지 않음 | ∅ | opponent | no_counterattack | ∅ | this_attack | high | 포인트블랭크 효과

### X02349 | 그리핀목걸이 | 아이템 | 카드 1장
- 효과문: +3 / ▼2 / +1 / ※ 아이템빌드업(특수능력변경) / 어택브레스/디펜브레스 공격기술 / 보유 유닛 장착시, 블레스 공격기 / 술 영구 부여.
- 능력_규칙설명: ★ 블레스 : AP1 이상 공격시, 아군핸드 유닛1 공방체+1. / ▶ 아이템빌드업 : 특능교체. / : 장착시 유닛의 특능 영구 변경. / ◈ FM 도움말 - 아이템빌드업. / : 아이템에 포함된 특별한 능력으로 직접 필드 유닛에 장착할 때 효과가 발생합니다. (마법 등 강제 장착시에는 효과 없음). / : 자세한 내용의 확인하시려면 고객센터나 홈페이지 메인화면의 검색창인 FAQ에서 "아이템빌드업"을 검색하여 주시길 바랍니다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +3 / ▼2 / +1 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+3;dp=▼2;hp=+1 | while_equipped | high | ∅
  - r2 | 블레스 공격기 | on_equip | 장착 유닛이 어택브레스 또는 디펜브레스 보유 | ∅ | equipped_unit | replace_skill | skill=블레스 | permanent | medium | 원문 줄바꿈/구분자 분리: '블레스 공격기 / 술 영구 부여'를 블레스 기술 영구 부여로 해석
  - r3 | 아군핸드 유닛1 공방체+1 | on_attack | AP ≥ 1 | ∅ | ally_hand_unit_one | modify_stats | ap=+1;dp=+1;hp=+1 | n_turns:1 | high | 블레스 효과

### X02350 | 수험생의휴지 | 아이템 | 카드 1장
- 효과문: +3 / +1 / +3
- 능력_규칙설명: 상성카드: 몽키수험생 / 수험생의휴지 → 몽키수험생 : HP+1, HC-1, 코인확률+20%
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +3 / +1 / +3 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+3;dp=+1;hp=+3 | while_equipped | high | ∅
  - r2 | 수험생의휴지 → 몽키수험생 : HP+1 | passive | 상성카드=몽키수험생 | ∅ | other | modify_stats | hp=+1 | while_equipped | medium | 상성 지정 카드 대상
  - r3 | HC-1 | passive | 상성카드=몽키수험생 | ∅ | other | modify_coin | hp_coin=-1 | while_equipped | medium | 상성 지정 카드 대상; HC 의미 미확정; C/AC/DC/HC=코인 계열(사용자 확인 12-10)
  - r4 | 코인확률+20% | passive | 상성카드=몽키수험생 | ∅ | equipped_unit | modify_coin | coin_rate=+20% | while_equipped | medium | 상성효과

### X02351 | 스컬컨버지 | 아이템 | 카드 1장
- 효과문: +2 / 0 / +3 / ※ 스켈톤 종족 유닛 장착 시 / 하향, 고정기호를 영구제거한 후 / 스피시즈 상태 3턴 부여.
- 능력_규칙설명: ※ 스피시즈상태 : 아군 필드, 핸드 유닛 중 자신과 같은 종족 유닛 수에 따라 공방체 증가. (자신 포함) / 유닛수에 따라 상승폭이 달라짐. / 1 : AP+1 / 2 : AP+1,HP+1 / 3 : AP+1,DP+1,HP+1 / 4 : AP+2,DP+1,HP+1 / 5 : AP+2,DP+1,HP+2 / 6 : AP+2,DP+2,HP+2 / 7 : AP+3,DP+2,HP+2 / 8 : AP+3,DP+2,HP+3 / 9 : AP+3,DP+3,HP+3 / 10 : AP+4,DP+3,HP+3
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +2 / 0 / +3 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+2;dp=0;hp=+3 | while_equipped | high | ∅
  - r2 | 하향, 고정기호를 영구제거 | on_equip | 장착 유닛 종족=스켈톤 | ∅ | equipped_unit | remove_symbol | symbols=하향,고정;permanent=true | permanent | medium | 아이템빌드업; 하향·고정 기호 영구 제거
  - r3 | 스피시즈 상태 3턴 부여 | on_equip | 장착 유닛 종족=스켈톤 | ∅ | equipped_unit | apply_status | status=스피시즈상태 | n_turns:3 | high | 아이템빌드업
  - r4 | 아군 필드, 핸드 유닛 중 자신과 같은 종족 유닛 수에 따라 공방체 증가 | passive | 스피시즈상태 보유 | ∅ | self | modify_stats | count=동일종족 아군 필드+핸드 유닛(자신 포함);table=1:AP+1¦2:AP+1,HP+1¦3:AP+1,DP+1,HP+1¦4:AP+2,DP+1,HP+1¦5:AP+2,DP+1,HP+2¦6:AP+2,DP+2,HP+2¦7:AP+3,DP+2,HP+2¦8:AP+3,DP+2,HP+3¦9:AP+3,DP+3,HP+3¦10:AP+4,DP+3,HP+3 | n_turns:3 | medium | 스피시즈상태 인원수별 능력치 표

### X02352 | 광분의반지 | 아이템 | 카드 1장
- 효과문: +2 / +1 / 0 +5% / ※ 루나틱 소속 유닛 장착 시 / 하향, 고정기호를 영구제거한 후 / 클랜 상태 3턴 부여.
- 능력_규칙설명: ※ 클랜 상태 : 아군 필드, 핸드 유닛 중 자신과 같은 소속 유닛 수에 따라 공방체 증가. (자신 포함) / 유닛수에 따라 상승폭이 달라짐. / 1 : AP+1 / 2 : AP+1,HP+1 / 3 : AP+1,DP+1,HP+1 / 4 : AP+2,DP+1,HP+1 / 5 : AP+2,DP+1,HP+2 / 6 : AP+2,DP+2,HP+2 / 7 : AP+3,DP+2,HP+2 / 8 : AP+3,DP+2,HP+3 / 9 : AP+3,DP+3,HP+3 / 10 : AP+4,DP+3,HP+3
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +2 / +1 / 0 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+2;dp=+1;hp=0 | while_equipped | high | ∅
  - r2 | +5% | passive | ∅ | ∅ | equipped_unit | modify_coin | coin_rate=+5% | while_equipped | high | ∅
  - r3 | 하향, 고정기호를 영구제거 | on_equip | 장착 유닛 소속=루나틱 | ∅ | equipped_unit | remove_symbol | symbols=하향,고정;permanent=true | permanent | medium | 아이템빌드업; 하향·고정 기호 영구 제거
  - r4 | 클랜 상태 3턴 부여 | on_equip | 장착 유닛 소속=루나틱 | ∅ | equipped_unit | apply_status | status=클랜상태 | n_turns:3 | high | 아이템빌드업
  - r5 | 아군 필드, 핸드 유닛 중 자신과 같은 소속 유닛 수에 따라 공방체 증가 | passive | 클랜상태 보유 | ∅ | self | modify_stats | count=동일소속 아군 필드+핸드 유닛(자신 포함);table=1:AP+1¦2:AP+1,HP+1¦3:AP+1,DP+1,HP+1¦4:AP+2,DP+1,HP+1¦5:AP+2,DP+1,HP+2¦6:AP+2,DP+2,HP+2¦7:AP+3,DP+2,HP+2¦8:AP+3,DP+2,HP+3¦9:AP+3,DP+3,HP+3¦10:AP+4,DP+3,HP+3 | n_turns:3 | medium | 클랜상태 인원수별 능력치 표

### X02353 | 펭귄방패 | 아이템 | 카드 1장
- 효과문: +2 / 0 / +1 C+1 / ※ 펭귄 종족 유닛 장착 시 / 하향, 고정기호를 영구제거한 후 / 스피시즈 상태 3턴 부여.
- 능력_규칙설명: ※ 스피시즈상태 : 아군 필드, 핸드 유닛 중 자신과 같은 종족 유닛 수에 따라 공방체 증가. (자신 포함) / 유닛수에 따라 상승폭이 달라짐. / 1 : AP+1 / 2 : AP+1,HP+1 / 3 : AP+1,DP+1,HP+1 / 4 : AP+2,DP+1,HP+1 / 5 : AP+2,DP+1,HP+2 / 6 : AP+2,DP+2,HP+2 / 7 : AP+3,DP+2,HP+2 / 8 : AP+3,DP+2,HP+3 / 9 : AP+3,DP+3,HP+3 / 10 : AP+4,DP+3,HP+3
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +2 / 0 / +1 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+2;dp=0;hp=+1 | while_equipped | high | ∅
  - r2 | C+1 | passive | ∅ | ∅ | equipped_unit | modify_coin | coin=+1 | while_equipped | medium | C 의미 미확정; C/AC/DC/HC=코인 계열(사용자 확인 12-10)
  - r3 | 하향, 고정기호를 영구제거 | on_equip | 장착 유닛 종족=펭귄 | ∅ | equipped_unit | remove_symbol | symbols=하향,고정;permanent=true | permanent | medium | 아이템빌드업; 하향·고정 기호 영구 제거
  - r4 | 스피시즈 상태 3턴 부여 | on_equip | 장착 유닛 종족=펭귄 | ∅ | equipped_unit | apply_status | status=스피시즈상태 | n_turns:3 | high | 아이템빌드업
  - r5 | 아군 필드, 핸드 유닛 중 자신과 같은 종족 유닛 수에 따라 공방체 증가 | passive | 스피시즈상태 보유 | ∅ | self | modify_stats | count=동일종족 아군 필드+핸드 유닛(자신 포함);table=1:AP+1¦2:AP+1,HP+1¦3:AP+1,DP+1,HP+1¦4:AP+2,DP+1,HP+1¦5:AP+2,DP+1,HP+2¦6:AP+2,DP+2,HP+2¦7:AP+3,DP+2,HP+2¦8:AP+3,DP+2,HP+3¦9:AP+3,DP+3,HP+3¦10:AP+4,DP+3,HP+3 | n_turns:3 | medium | 스피시즈상태 인원수별 능력치 표

### X02354 | 혼고에송곳니 | 아이템 | 카드 1장
- 효과문: 0 / 0 / +3 +5% / ※ 독 종족 유닛 장착 시 / 하향, 고정기호를 영구제거한 후 / 스피시즈 상태 3턴 부여.
- 능력_규칙설명: ※ 스피시즈상태 : 아군 필드, 핸드 유닛 중 자신과 같은 종족 유닛 수에 따라 공방체 증가. (자신 포함) / 유닛수에 따라 상승폭이 달라짐. / 1 : AP+1 / 2 : AP+1,HP+1 / 3 : AP+1,DP+1,HP+1 / 4 : AP+2,DP+1,HP+1 / 5 : AP+2,DP+1,HP+2 / 6 : AP+2,DP+2,HP+2 / 7 : AP+3,DP+2,HP+2 / 8 : AP+3,DP+2,HP+3 / 9 : AP+3,DP+3,HP+3 / 10 : AP+4,DP+3,HP+3
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 0 / 0 / +3 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=0;dp=0;hp=+3 | while_equipped | high | ∅
  - r2 | +5% | passive | ∅ | ∅ | equipped_unit | modify_coin | coin_rate=+5% | while_equipped | high | ∅
  - r3 | 하향, 고정기호를 영구제거 | on_equip | 장착 유닛 종족=독 | ∅ | equipped_unit | remove_symbol | symbols=하향,고정;permanent=true | permanent | medium | 아이템빌드업; 하향·고정 기호 영구 제거
  - r4 | 스피시즈 상태 3턴 부여 | on_equip | 장착 유닛 종족=독 | ∅ | equipped_unit | apply_status | status=스피시즈상태 | n_turns:3 | high | 아이템빌드업
  - r5 | 아군 필드, 핸드 유닛 중 자신과 같은 종족 유닛 수에 따라 공방체 증가 | passive | 스피시즈상태 보유 | ∅ | self | modify_stats | count=동일종족 아군 필드+핸드 유닛(자신 포함);table=1:AP+1¦2:AP+1,HP+1¦3:AP+1,DP+1,HP+1¦4:AP+2,DP+1,HP+1¦5:AP+2,DP+1,HP+2¦6:AP+2,DP+2,HP+2¦7:AP+3,DP+2,HP+2¦8:AP+3,DP+2,HP+3¦9:AP+3,DP+3,HP+3¦10:AP+4,DP+3,HP+3 | n_turns:3 | medium | 스피시즈상태 인원수별 능력치 표

### X02355 | 배틀워드럼 | 아이템 | 카드 1장
- 효과문: -1 / +1 / +3 +5% / ※ 솔져 소속 유닛 장착 시 / 하향, 고정기호를 영구제거한 후 / 클랜 상태 3턴 부여.
- 능력_규칙설명: ※ 클랜상태 : 아군 필드, 핸드 유닛 중 자신과 같은 소속 유닛 수에 따라 공방체 증가. (자신 포함) / 유닛수에 따라 상승폭이 달라짐. / 1 : AP+1 / 2 : AP+1,HP+1 / 3 : AP+1,DP+1,HP+1 / 4 : AP+2,DP+1,HP+1 / 5 : AP+2,DP+1,HP+2 / 6 : AP+2,DP+2,HP+2 / 7 : AP+3,DP+2,HP+2 / 8 : AP+3,DP+2,HP+3 / 9 : AP+3,DP+3,HP+3 / 10 : AP+4,DP+3,HP+3
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | -1 / +1 / +3 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=-1;dp=+1;hp=+3 | while_equipped | high | ∅
  - r2 | +5% | passive | ∅ | ∅ | equipped_unit | modify_coin | coin_rate=+5% | while_equipped | high | ∅
  - r3 | 하향, 고정기호를 영구제거 | on_equip | 장착 유닛 소속=솔져 | ∅ | equipped_unit | remove_symbol | symbols=하향,고정;permanent=true | permanent | medium | 아이템빌드업; 하향·고정 기호 영구 제거
  - r4 | 클랜 상태 3턴 부여 | on_equip | 장착 유닛 소속=솔져 | ∅ | equipped_unit | apply_status | status=클랜상태 | n_turns:3 | high | 아이템빌드업
  - r5 | 아군 필드, 핸드 유닛 중 자신과 같은 소속 유닛 수에 따라 공방체 증가 | passive | 클랜상태 보유 | ∅ | self | modify_stats | count=동일소속 아군 필드+핸드 유닛(자신 포함);table=1:AP+1¦2:AP+1,HP+1¦3:AP+1,DP+1,HP+1¦4:AP+2,DP+1,HP+1¦5:AP+2,DP+1,HP+2¦6:AP+2,DP+2,HP+2¦7:AP+3,DP+2,HP+2¦8:AP+3,DP+2,HP+3¦9:AP+3,DP+3,HP+3¦10:AP+4,DP+3,HP+3 | n_turns:3 | medium | 클랜상태 인원수별 능력치 표

### X02356 | 놀의깃발 | 아이템 | 카드 1장
- 효과문: -1 / 0 / +3 C+1 / ※ 놈 종족 유닛 장착 시 / 하향, 고정기호를 영구제거한 후 / 스피시즈 상태 3턴 부여.
- 능력_규칙설명: ※ 스피시즈상태 : 아군 필드, 핸드 유닛 중 자신과 같은 종족 유닛 수에 따라 공방체 증가. (자신 포함) / 유닛수에 따라 상승폭이 달라짐. / 1 : AP+1 / 2 : AP+1,HP+1 / 3 : AP+1,DP+1,HP+1 / 4 : AP+2,DP+1,HP+1 / 5 : AP+2,DP+1,HP+2 / 6 : AP+2,DP+2,HP+2 / 7 : AP+3,DP+2,HP+2 / 8 : AP+3,DP+2,HP+3 / 9 : AP+3,DP+3,HP+3 / 10 : AP+4,DP+3,HP+3
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | -1 / 0 / +3 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=-1;dp=0;hp=+3 | while_equipped | high | ∅
  - r2 | C+1 | passive | ∅ | ∅ | equipped_unit | modify_coin | coin=+1 | while_equipped | medium | C 의미 미확정; C/AC/DC/HC=코인 계열(사용자 확인 12-10)
  - r3 | 하향, 고정기호를 영구제거 | on_equip | 장착 유닛 종족=놈 | ∅ | equipped_unit | remove_symbol | symbols=하향,고정;permanent=true | permanent | medium | 아이템빌드업; 하향·고정 기호 영구 제거
  - r4 | 스피시즈 상태 3턴 부여 | on_equip | 장착 유닛 종족=놈 | ∅ | equipped_unit | apply_status | status=스피시즈상태 | n_turns:3 | high | 아이템빌드업
  - r5 | 아군 필드, 핸드 유닛 중 자신과 같은 종족 유닛 수에 따라 공방체 증가 | passive | 스피시즈상태 보유 | ∅ | self | modify_stats | count=동일종족 아군 필드+핸드 유닛(자신 포함);table=1:AP+1¦2:AP+1,HP+1¦3:AP+1,DP+1,HP+1¦4:AP+2,DP+1,HP+1¦5:AP+2,DP+1,HP+2¦6:AP+2,DP+2,HP+2¦7:AP+3,DP+2,HP+2¦8:AP+3,DP+2,HP+3¦9:AP+3,DP+3,HP+3¦10:AP+4,DP+3,HP+3 | n_turns:3 | medium | 스피시즈상태 인원수별 능력치 표

### X02357 | 기사단장의검 | 아이템 | 카드 1장
- 효과문: -2 / +2 / +2 / ※ 나이트 소속 유닛 장착 시 / 하향, 고정기호를 영구제거한 후 / 클랜 상태 3턴 부여.
- 능력_규칙설명: ◈ 아이템빌드업 : 장착시 하향, 고정 기호를 영구 제거 후 클랜상태 3턴 부여. / ★ 클랜상태 : 아군 필드, 핸드 유닛 중 자신과 같은 소속의 유닛 수에 따라 공방체 증가 (자신도 숫자에 포함). / 유닛1 : AP+1. / 유닛2 : AP+1, HP+1. / 유닛3 : AP+1, DP+1, HP+1. / 유닛4 : AP+2, DP+1, HP+1. / 유닛5 : AP+2, DP+1, HP+2. / 유닛6 : AP+2, DP+2, HP+2. / 유닛7 : AP+3, DP+2, HP+2. / 유닛8 : AP+3, DP+2, HP+3. / 유닛9 : AP+3, DP+3, HP+3. / 유닛10 : AP+4, DP+3, HP+3.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | -2 / +2 / +2 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=-2;dp=+2;hp=+2 | while_equipped | high | ∅
  - r2 | 하향, 고정 기호를 영구 제거 | on_equip | 장착 유닛 소속=나이트 | ∅ | equipped_unit | remove_symbol | symbols=하향,고정;permanent=true | permanent | medium | 아이템빌드업; 하향·고정 기호 영구 제거
  - r3 | 클랜상태 3턴 부여 | on_equip | 장착 유닛 소속=나이트 | ∅ | equipped_unit | apply_status | status=클랜상태 | n_turns:3 | high | 아이템빌드업
  - r4 | 아군 필드, 핸드 유닛 중 자신과 같은 소속의 유닛 수에 따라 공방체 증가 | passive | 클랜상태 보유 | ∅ | self | modify_stats | count=동일소속 아군 필드+핸드 유닛(자신 포함);table=1:AP+1¦2:AP+1,HP+1¦3:AP+1,DP+1,HP+1¦4:AP+2,DP+1,HP+1¦5:AP+2,DP+1,HP+2¦6:AP+2,DP+2,HP+2¦7:AP+3,DP+2,HP+2¦8:AP+3,DP+2,HP+3¦9:AP+3,DP+3,HP+3¦10:AP+4,DP+3,HP+3 | n_turns:3 | medium | 클랜상태 인원수별 능력치 표

### X02358 | 저주의단검 | 아이템 | 카드 1장
- 효과문: +3 / +1 / 0 HC-1 / 저주공격기술부여 / ※ 아이템빌드업(스킬서포트) / 동일 특수능력의 유닛 장착시 / 스킬서포트 상태 3턴간 부여.
- 능력_규칙설명: 저주공격 : AP1 이상으로 공격시 상대 AP-2, DP-2. / ◈ 아이템빌드업 ★ 스킬서포트 상태 : 아군 핸드, 필드 동일기술 보유유닛 수만큼 공체 증가 (자신 제외). / 유닛1 : AP+1. / 유닛2 : AP+1, HP+1. / 유닛3 : AP+2, HP+1. / 유닛4 : AP+2, HP+2. / 유닛5 : AP+3, HP+2. / 유닛6 : AP+3, HP+3. / 유닛7 : AP+4, HP+3. / 유닛8 : AP+4, HP+4. / 유닛9 : AP+5, HP+4. / 유닛10 : AP+5, HP+5.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +3 / +1 / 0 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+3;dp=+1;hp=0 | while_equipped | high | ∅
  - r2 | HC-1 | passive | ∅ | ∅ | equipped_unit | modify_coin | hp_coin=-1 | while_equipped | medium | HC 의미 미확정; C/AC/DC/HC=코인 계열(사용자 확인 12-10)
  - r3 | 저주공격기술부여 | passive | ∅ | ∅ | equipped_unit | grant_skill | 저주공격 | while_equipped | medium | 아이템 장착 중 기술 부여
  - r4 | 상대 AP-2 | on_attack | AP ≥ 1 | ∅ | opponent | modify_stats | ap=-2 | n_turns:1 | high | 저주공격 효과
  - r5 | DP-2 | on_attack | AP ≥ 1 | ∅ | opponent | modify_stats | dp=-2 | n_turns:1 | high | 저주공격 효과
  - r6 | 스킬서포트 상태 3턴간 부여 | on_equip | 동일 특수능력 보유 유닛 장착 | ∅ | equipped_unit | apply_status | status=스킬서포트 | n_turns:3 | high | 아이템빌드업
  - r7 | 아군 핸드, 필드 동일기술 보유유닛 수만큼 공체 증가 (자신 제외) | passive | 스킬서포트 상태 보유 | ∅ | self | modify_stats | count=동일기술 아군 필드+핸드 유닛(자신 제외);table=1:AP+1¦2:AP+1,HP+1¦3:AP+2,HP+1¦4:AP+2,HP+2¦5:AP+3,HP+2¦6:AP+3,HP+3¦7:AP+4,HP+3¦8:AP+4,HP+4¦9:AP+5,HP+4¦10:AP+5,HP+5 | n_turns:3 | medium | 스킬서포트 인원수별 능력치 표

### X02359 | 피닉스의알 | 아이템 | 카드 1장
- 효과문: 0 / +2 / 0 +5% / 화염공격기술부여 / ※ 아이템빌드업(스킬서포트) / 동일 특수능력의 유닛 장착시 / 스킬서포트 상태 3턴간 부여.
- 능력_규칙설명: 화염공격 : AP1 이상으로 공격시 상대는 DP-1, HP-1 (DP에 막힐 시 무효). / ◈ 아이템빌드업 ★ 스킬서포트 상태 : 아군 핸드, 필드 동일기술 보유유닛 수만큼 공체 증가 (자신 제외). / 유닛1 : AP+1. / 유닛2 : AP+1, HP+1. / 유닛3 : AP+2, HP+1. / 유닛4 : AP+2, HP+2. / 유닛5 : AP+3, HP+2. / 유닛6 : AP+3, HP+3. / 유닛7 : AP+4, HP+3. / 유닛8 : AP+4, HP+4. / 유닛9 : AP+5, HP+4. / 유닛10 : AP+5, HP+5.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 0 / +2 / 0 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=0;dp=+2;hp=0 | while_equipped | high | ∅
  - r2 | +5% | passive | ∅ | ∅ | equipped_unit | modify_coin | coin_rate=+5% | while_equipped | high | ∅
  - r3 | 화염공격기술부여 | passive | ∅ | ∅ | equipped_unit | grant_skill | 화염공격 | while_equipped | medium | 아이템 장착 중 기술 부여
  - r4 | 상대는 DP-1 | on_attack | AP ≥ 1 | ∅ | opponent | modify_stats | dp=-1 | n_turns:1 | high | 화염공격 효과
  - r5 | HP-1 (DP에 막힐 시 무효) | on_attack | AP ≥ 1; DP에 막히지 않을 때 | ∅ | opponent | modify_stats | hp=-1 | n_turns:1 | high | 화염공격 효과
  - r6 | 스킬서포트 상태 3턴간 부여 | on_equip | 동일 특수능력 보유 유닛 장착 | ∅ | equipped_unit | apply_status | status=스킬서포트 | n_turns:3 | high | 아이템빌드업
  - r7 | 아군 핸드, 필드 동일기술 보유유닛 수만큼 공체 증가 (자신 제외) | passive | 스킬서포트 상태 보유 | ∅ | self | modify_stats | count=동일기술 아군 필드+핸드 유닛(자신 제외);table=1:AP+1¦2:AP+1,HP+1¦3:AP+2,HP+1¦4:AP+2,HP+2¦5:AP+3,HP+2¦6:AP+3,HP+3¦7:AP+4,HP+3¦8:AP+4,HP+4¦9:AP+5,HP+4¦10:AP+5,HP+5 | n_turns:3 | medium | 스킬서포트 인원수별 능력치 표

### X02360 | 마법의목걸이 | 아이템 | 카드 1장
- 효과문: 0 / =3 / 0 / 방어이용기술부여 / ※ 아이템빌드업(스킬서포트) / 동일 특수능력의 유닛 장착시 / 스킬서포트 상태 3턴간 부여.
- 능력_규칙설명: 방어이용 : AP1 이상으로 공격시 상대의 DP를 자신의 AP에 더해 HP를 직접 공격한다. / ◈ 아이템빌드업 ★ 스킬서포트 상태 : 아군 핸드, 필드 동일기술 보유유닛 수만큼 공체 증가 (자신 제외). / 유닛1 : AP+1. / 유닛2 : AP+1, HP+1. / 유닛3 : AP+2, HP+1. / 유닛4 : AP+2, HP+2. / 유닛5 : AP+3, HP+2. / 유닛6 : AP+3, HP+3. / 유닛7 : AP+4, HP+3. / 유닛8 : AP+4, HP+4. / 유닛9 : AP+5, HP+4. / 유닛10 : AP+5, HP+5.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | =3 | passive | ∅ | ∅ | equipped_unit | set_stats | dp=3 | while_equipped | high | ∅
  - r2 | 0 / =3 / 0 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=0;hp=0 | while_equipped | high | Claude 분리(12-10)
  - r3 | 방어이용기술부여 | passive | ∅ | ∅ | equipped_unit | grant_skill | skill=방어이용 | while_equipped | medium | 아이템 장착 중 기술 부여
  - r4 | 상대의 DP를 자신의 AP에 더해 | on_attack | AP ≥ 1 | ∅ | self | set_attack_power | AP+상대DP | this_attack | high | 방어이용 효과
  - r5 | HP를 직접 공격한다 | on_attack | AP ≥ 1 | ∅ | opponent | ignore_dp | ∅ | this_attack | high | 방어이용 효과
  - r6 | 스킬서포트 상태 3턴간 부여 | on_equip | 장착 유닛이 방어이용 보유 | ∅ | equipped_unit | apply_status | status=스킬서포트 | n_turns:3 | high | 아이템빌드업(스킬서포트)
  - r7 | 아군 핸드, 필드 동일기술 보유유닛 수만큼 공체 증가 (자신 제외) | passive | 스킬서포트 상태 보유 | ∅ | self | modify_stats | count=동일기술 아군 필드+핸드 유닛(자신 제외);table=1:AP+1¦2:AP+1,HP+1¦3:AP+2,HP+1¦4:AP+2,HP+2¦5:AP+3,HP+2¦6:AP+3,HP+3¦7:AP+4,HP+3¦8:AP+4,HP+4¦9:AP+5,HP+4¦10:AP+5,HP+5 | n_turns:3 | medium | 스킬서포트 상태 인원수별 능력치 표

### X02361 | 맹독열매 | 아이템 | 카드 1장
- 효과문: -1 / ▲2 / +2 / 치명공격기술부여 / ※ 아이템빌드업(스킬서포트) / 동일 특수능력의 유닛 장착시 / 스킬서포트 상태 3턴간 부여.
- 능력_규칙설명: 치명공격 : AP1 이상으로 공격시 상대의 HP=1. / ◈ 아이템빌드업 ★ 스킬서포트 상태 : 아군 핸드, 필드 동일기술 보유유닛 수만큼 공체 증가 (자신 제외). / 유닛1 : AP+1. / 유닛2 : AP+1, HP+1. / 유닛3 : AP+2, HP+1. / 유닛4 : AP+2, HP+2. / 유닛5 : AP+3, HP+2. / 유닛6 : AP+3, HP+3. / 유닛7 : AP+4, HP+3. / 유닛8 : AP+4, HP+4. / 유닛9 : AP+5, HP+4. / 유닛10 : AP+5, HP+5.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | -1 / ▲2 / +2 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=-1;dp=▲2;hp=+2 | while_equipped | high | ∅
  - r2 | 치명공격기술부여 | passive | ∅ | ∅ | equipped_unit | grant_skill | skill=치명공격 | while_equipped | medium | 아이템 장착 중 기술 부여
  - r3 | 상대의 HP=1 | on_attack | AP ≥ 1 | ∅ | opponent | set_stats | hp=1 | n_turns:1 | high | 치명공격 효과
  - r4 | 스킬서포트 상태 3턴간 부여 | on_equip | 장착 유닛이 치명공격 보유 | ∅ | equipped_unit | apply_status | status=스킬서포트 | n_turns:3 | high | 아이템빌드업(스킬서포트)
  - r5 | 아군 핸드, 필드 동일기술 보유유닛 수만큼 공체 증가 (자신 제외) | passive | 스킬서포트 상태 보유 | ∅ | self | modify_stats | count=동일기술 아군 필드+핸드 유닛(자신 제외);table=1:AP+1¦2:AP+1,HP+1¦3:AP+2,HP+1¦4:AP+2,HP+2¦5:AP+3,HP+2¦6:AP+3,HP+3¦7:AP+4,HP+3¦8:AP+4,HP+4¦9:AP+5,HP+4¦10:AP+5,HP+5 | n_turns:3 | medium | 스킬서포트 상태 인원수별 능력치 표

### X02362 | 필러리 | 아이템 | 카드 1장
- 효과문: +3 / ▲0 / +3 +5% / 용맹공격기술부여 / ※ 아이템빌드업(스킬서포트) / 동일 특수능력의 유닛 장착시 / 스킬서포트 상태 3턴간 부여.
- 능력_규칙설명: 용맹공격 : 자신보다 높거나 같은 레벨을 공격시 자신의 AP+1. / ◈ 아이템빌드업 ★ 스킬서포트 상태 : 아군 핸드, 필드 동일기술 보유유닛 수만큼 공체 증가 (자신 제외). / 유닛1 : AP+1. / 유닛2 : AP+1, HP+1. / 유닛3 : AP+2, HP+1. / 유닛4 : AP+2, HP+2. / 유닛5 : AP+3, HP+2. / 유닛6 : AP+3, HP+3. / 유닛7 : AP+4, HP+3. / 유닛8 : AP+4, HP+4. / 유닛9 : AP+5, HP+4. / 유닛10 : AP+5, HP+5.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +3 / ▲0 / +3 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+3;dp=▲0;hp=+3 | while_equipped | high | ∅
  - r2 | +5% | passive | ∅ | ∅ | equipped_unit | modify_coin | coin_rate=+5% | while_equipped | high | ∅
  - r3 | 용맹공격기술부여 | passive | ∅ | ∅ | equipped_unit | grant_skill | skill=용맹공격 | while_equipped | medium | 아이템 장착 중 기술 부여
  - r4 | 자신보다 높거나 같은 레벨을 공격시 자신의 AP+1 | on_attack | 상대 레벨 ≥ 자신 레벨 | ∅ | opponent | add_bonus_damage | 1 | this_attack | high | 마스터 규칙: 용맹공격은 추가 데미지 +1
  - r5 | 스킬서포트 상태 3턴간 부여 | on_equip | 장착 유닛이 용맹공격 보유 | ∅ | equipped_unit | apply_status | status=스킬서포트 | n_turns:3 | high | 아이템빌드업(스킬서포트)
  - r6 | 아군 핸드, 필드 동일기술 보유유닛 수만큼 공체 증가 (자신 제외) | passive | 스킬서포트 상태 보유 | ∅ | self | modify_stats | count=동일기술 아군 필드+핸드 유닛(자신 제외);table=1:AP+1¦2:AP+1,HP+1¦3:AP+2,HP+1¦4:AP+2,HP+2¦5:AP+3,HP+2¦6:AP+3,HP+3¦7:AP+4,HP+3¦8:AP+4,HP+4¦9:AP+5,HP+4¦10:AP+5,HP+5 | n_turns:3 | medium | 스킬서포트 상태 인원수별 능력치 표

### X02363 | 모래정령석 | 아이템 | 카드 1장
- 효과문: +2 / ▼2 / +2 / 석화공격기술부여 / ※ 아이템빌드업(스킬서포트) / 동일 특수능력의 유닛 장착시 / 스킬서포트 상태 3턴간 부여.
- 능력_규칙설명: 석화공격 : AP1 이상으로 공격시 상대는 AP=0, DP+1. / ◈ 아이템빌드업 ★ 스킬서포트 상태 : 아군 핸드, 필드 동일기술 보유유닛 수만큼 공체 증가 (자신 제외). / 유닛1 : AP+1. / 유닛2 : AP+1, HP+1. / 유닛3 : AP+2, HP+1. / 유닛4 : AP+2, HP+2. / 유닛5 : AP+3, HP+2. / 유닛6 : AP+3, HP+3. / 유닛7 : AP+4, HP+3. / 유닛8 : AP+4, HP+4. / 유닛9 : AP+5, HP+4. / 유닛10 : AP+5, HP+5.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +2 / ▼2 / +2 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+2;dp=▼2;hp=+2 | while_equipped | high | ∅
  - r2 | 석화공격기술부여 | passive | ∅ | ∅ | equipped_unit | grant_skill | skill=석화공격 | while_equipped | medium | 아이템 장착 중 기술 부여
  - r3 | 상대는 AP=0 | on_attack | AP ≥ 1 | ∅ | opponent | set_stats | ap=0 | n_turns:1 | high | 석화공격 효과
  - r4 | DP+1 | on_attack | AP ≥ 1 | ∅ | opponent | modify_stats | dp=+1 | n_turns:1 | high | 석화공격 효과
  - r5 | 스킬서포트 상태 3턴간 부여 | on_equip | 장착 유닛이 석화공격 보유 | ∅ | equipped_unit | apply_status | status=스킬서포트 | n_turns:3 | high | 아이템빌드업(스킬서포트)
  - r6 | 아군 핸드, 필드 동일기술 보유유닛 수만큼 공체 증가 (자신 제외) | passive | 스킬서포트 상태 보유 | ∅ | self | modify_stats | count=동일기술 아군 필드+핸드 유닛(자신 제외);table=1:AP+1¦2:AP+1,HP+1¦3:AP+2,HP+1¦4:AP+2,HP+2¦5:AP+3,HP+2¦6:AP+3,HP+3¦7:AP+4,HP+3¦8:AP+4,HP+4¦9:AP+5,HP+4¦10:AP+5,HP+5 | n_turns:3 | medium | 스킬서포트 상태 인원수별 능력치 표

### X02364 | 미스릴마갑 | 아이템 | 카드 1장
- 효과문: +1 / ▲1 / +1 / 관통공격기술부여 / ※ 아이템빌드업(스킬서포트) / 동일 특수능력의 유닛 장착시 / 스킬서포트 상태 3턴간 부여.
- 능력_규칙설명: 관통공격 : AP1 이상으로 공격시 상대의 DP도 깎는다. / ◈ 아이템빌드업 ★ 스킬서포트 상태 : 아군 핸드, 필드 동일기술 보유유닛 수만큼 공체 증가 (자신 제외). / 유닛1 : AP+1. / 유닛2 : AP+1, HP+1. / 유닛3 : AP+2, HP+1. / 유닛4 : AP+2, HP+2. / 유닛5 : AP+3, HP+2. / 유닛6 : AP+3, HP+3. / 유닛7 : AP+4, HP+3. / 유닛8 : AP+4, HP+4. / 유닛9 : AP+5, HP+4. / 유닛10 : AP+5, HP+5.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +1 / ▲1 / +1 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+1;dp=▲1;hp=+1 | while_equipped | high | ∅
  - r2 | 관통공격기술부여 | passive | ∅ | ∅ | equipped_unit | grant_skill | skill=관통공격 | while_equipped | medium | 아이템 장착 중 기술 부여
  - r3 | 상대의 DP도 깎는다 | on_attack | AP ≥ 1 | ∅ | opponent | pierce_dp | ∅ | this_attack | medium | 관통공격의 DP 감소량은 원문에 없음
  - r4 | 스킬서포트 상태 3턴간 부여 | on_equip | 장착 유닛이 관통공격 보유 | ∅ | equipped_unit | apply_status | status=스킬서포트 | n_turns:3 | high | 아이템빌드업(스킬서포트)
  - r5 | 아군 핸드, 필드 동일기술 보유유닛 수만큼 공체 증가 (자신 제외) | passive | 스킬서포트 상태 보유 | ∅ | self | modify_stats | count=동일기술 아군 필드+핸드 유닛(자신 제외);table=1:AP+1¦2:AP+1,HP+1¦3:AP+2,HP+1¦4:AP+2,HP+2¦5:AP+3,HP+2¦6:AP+3,HP+3¦7:AP+4,HP+3¦8:AP+4,HP+4¦9:AP+5,HP+4¦10:AP+5,HP+5 | n_turns:3 | medium | 스킬서포트 상태 인원수별 능력치 표

### X02365 | 생일파티 | 아이템 | 카드 1장
- 효과문: +3 / 0 / +2
- 능력_규칙설명: ※ 꼬마대장 유닛 카드에 장착시 아이템 상성 상태가 적용됩니다. / 상성카드 : 꼬마대장 / 상성효과 : +1 / 0 / +1 / 생일파티 카드는 10주년 이벤트를 통해 획득할 수 있습니다. / 또한 게임내에서 파괴시 보너스 XP/SP를 획득할 수 있습니다. / 자세한 내용은 이벤트 페이지를 확인해 주시기 바랍니다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +3 / 0 / +2 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+3;dp=0;hp=+2 | while_equipped | high | ∅
  - r2 | +1 / 0 / +1 | on_equip | 장착 유닛=꼬마대장 | ∅ | equipped_unit | modify_stats | ap=+1;dp=0;hp=+1 | while_equipped | medium | 꼬마대장 상성효과

### X02388 | 플레임텅 | 아이템 | 카드 1장
- 효과문: 0 / 0 / +3 / 화염공격기술부여
- 능력_규칙설명: 화염공격 / AP1 이상으로 공격시 상대는 DP-1, HP-1(DP에 막힐 시 무효)
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 0 / 0 / +3 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=0;dp=0;hp=+3 | while_equipped | high | ∅
  - r2 | 화염공격기술부여 | passive | ∅ | ∅ | equipped_unit | grant_skill | skill=화염공격 | while_equipped | medium | 아이템 장착 중 기술 부여
  - r3 | 상대는 DP-1 | on_attack | AP ≥ 1 | ∅ | opponent | modify_stats | dp=-1 | n_turns:1 | high | 화염공격 효과
  - r4 | HP-1(DP에 막힐 시 무효) | on_attack | AP ≥ 1; DP에 막히지 않을 때 | ∅ | opponent | modify_stats | hp=-1 | n_turns:1 | high | 화염공격 효과

### X02390 | 타이거크로우 | 아이템 | 카드 1장
- 효과문: +3 / 0 / 0 / 연속공격기술부여
- 능력_규칙설명: 연속공격 / AP1 이상으로 공격시 AP 1 감소후 x2 의 AP로 공격한다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +3 / 0 / 0 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+3;dp=0;hp=0 | while_equipped | high | ∅
  - r2 | 연속공격기술부여 | passive | ∅ | ∅ | equipped_unit | grant_skill | skill=연속공격 | while_equipped | medium | 아이템 장착 중 기술 부여
  - r3 | AP 1 감소후 | on_attack | AP ≥ 1 | ∅ | self | modify_stats | ap=-1 | this_attack | medium | 연속공격 효과; 감소 후 공격력 계산
  - r4 | x2 의 AP로 공격한다 | on_attack | AP ≥ 1 | ∅ | self | set_attack_power | (AP-1)x2 | this_attack | high | 연속공격 효과

### X02391 | 외눈안경 | 아이템 | 카드 1장
- 효과문: +2 / =1 / +1 / 기술감지기술부여
- 능력_규칙설명: 기술감지 / AP 1이상으로 공격시, 적 유닛이 일반공격 유닛이 아닐 경우 +1추가 데미지.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | =1 | passive | ∅ | ∅ | equipped_unit | set_stats | dp=1 | while_equipped | high | ∅
  - r2 | +2 / =1 / +1 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+2;hp=+1 | while_equipped | high | Claude 분리(12-10)
  - r3 | 기술감지기술부여 | passive | ∅ | ∅ | equipped_unit | grant_skill | skill=기술감지 | while_equipped | medium | 아이템 장착 중 기술 부여
  - r4 | 적 유닛이 일반공격 유닛이 아닐 경우 +1추가 데미지 | on_attack | AP ≥ 1; 상대가 일반공격 유닛이 아님 | ∅ | opponent | add_bonus_damage | 1 | this_attack | high | 기술감지 효과

### X02394 | 타락천사의검 | 아이템 | 카드 1장
- 효과문: +3 / +1 / 0 / ※ 타락천사(EP3)와 상성 효과
- 능력_규칙설명: ▶ 상성카드 : 타락천사(EP3) / ▶ 상성효과 : AP+1 / HP+1, HC-1
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +3 / +1 / 0 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+3;dp=+1;hp=0 | while_equipped | high | ∅
  - r2 | AP+1 / HP+1, HC-1 | on_equip | 상성카드=타락천사(EP3) | ∅ | equipped_unit | modify_stats | ap=+1;hp=+1 | while_equipped | low | 지정 카드 장착 상성효과; 약어 HC/DC/AC 의미 미확정
  - r3 | AP+1 / HP+1, HC-1 | on_equip | 상성카드=타락천사(EP3) | ∅ | equipped_unit | modify_coin | hp_coin=-1 | while_equipped | medium | 지정 카드 장착 상성효과; 약어 HC/DC/AC 의미 미확정; Claude 분리(12-10); C/AC/DC/HC=코인 계열(사용자 확인 12-10)

### X02395 | 악마왕의뿔 | 아이템 | 카드 1장
- 효과문: +3 / 0 / +1 / ※ 아크데빌(EP3)과 상성 효과
- 능력_규칙설명: ▶ 상성카드 : 아크데빌(EP3) / ▶ 상성효과 : AP+1 /HP+1, DC-1
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +3 / 0 / +1 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+3;dp=0;hp=+1 | while_equipped | high | ∅
  - r2 | AP+1 /HP+1, DC-1 | on_equip | 상성카드=아크데빌(EP3) | ∅ | equipped_unit | modify_stats | ap=+1;hp=+1 | while_equipped | low | 지정 카드 장착 상성효과; 약어 HC/DC/AC 의미 미확정
  - r3 | AP+1 /HP+1, DC-1 | on_equip | 상성카드=아크데빌(EP3) | ∅ | equipped_unit | modify_coin | dp_coin=-1 | while_equipped | medium | 지정 카드 장착 상성효과; 약어 HC/DC/AC 의미 미확정; Claude 분리(12-10); C/AC/DC/HC=코인 계열(사용자 확인 12-10)

### X02396 | 타이탄의투구 | 아이템 | 카드 1장
- 효과문: +2 / =1 / +1 / ※ 타이탄(EP3)과 상성 효과
- 능력_규칙설명: ▶ 상성카드 : 타이탄(EP3) / ▶ 상성효과 : AP+1 / HP+2
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | =1 | passive | ∅ | ∅ | equipped_unit | set_stats | dp=1 | while_equipped | high | ∅
  - r2 | +2 / =1 / +1 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+2;hp=+1 | while_equipped | high | Claude 분리(12-10)
  - r3 | AP+1 / HP+2 | on_equip | 상성카드=타이탄(EP3) | ∅ | equipped_unit | modify_stats | ap=+1;hp=+2 | while_equipped | low | 지정 카드 장착 상성효과; 약어 HC/DC/AC 의미 미확정

### X02397 | 장로의지팡이 | 아이템 | 카드 1장
- 효과문: 0 / ▲1 / +2 / ※ 엘더엘프(EP3)와 상성 효과
- 능력_규칙설명: ▶ 상성카드 : 엘더엘프(EP3) / ▶ 상성효과 : AP+1 / HP+1, AC+1
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 0 / ▲1 / +2 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=0;dp=▲1;hp=+2 | while_equipped | high | ∅
  - r2 | AP+1 / HP+1, AC+1 | on_equip | 상성카드=엘더엘프(EP3) | ∅ | equipped_unit | modify_stats | ap=+1;hp=+1 | while_equipped | low | 지정 카드 장착 상성효과; 약어 HC/DC/AC 의미 미확정
  - r3 | AP+1 / HP+1, AC+1 | on_equip | 상성카드=엘더엘프(EP3) | ∅ | equipped_unit | modify_coin | ap_coin=+1 | while_equipped | medium | 지정 카드 장착 상성효과; 약어 HC/DC/AC 의미 미확정; Claude 분리(12-10); C/AC/DC/HC=코인 계열(사용자 확인 12-10)

### X02398 | 강철용의비늘 | 아이템 | 카드 1장
- 효과문: +1 / =1 / +2 / ※ 실버드래곤(EP3)과 상성 효과
- 능력_규칙설명: ▶ 상성카드 : 실버드래곤(EP3) / ▶ 상성효과 : AP+2 / HP+1
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | =1 | passive | ∅ | ∅ | equipped_unit | set_stats | dp=1 | while_equipped | high | ∅
  - r2 | +1 / =1 / +2 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+1;hp=+2 | while_equipped | high | Claude 분리(12-10)
  - r3 | AP+2 / HP+1 | on_equip | 상성카드=실버드래곤(EP3) | ∅ | equipped_unit | modify_stats | ap=+2;hp=+1 | while_equipped | low | 지정 카드 장착 상성효과; 약어 HC/DC/AC 의미 미확정

### X02399 | 라의깃털 | 아이템 | 카드 1장
- 효과문: +2 / 0 / +2 / ※ 라(EP3)와 상성 효과
- 능력_규칙설명: ▶ 상성카드 : 라(EP3) / ▶ 상성효과 : AP+2 / HP+1
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +2 / 0 / +2 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+2;dp=0;hp=+2 | while_equipped | high | ∅
  - r2 | AP+2 / HP+1 | on_equip | 상성카드=라(EP3) | ∅ | equipped_unit | modify_stats | ap=+2;hp=+1 | while_equipped | low | 지정 카드 장착 상성효과; 약어 HC/DC/AC 의미 미확정

### X02400 | 천사장의증표 | 아이템 | 카드 1장
- 효과문: 0 / 0 / +3 / ※ 아크엔젤(EP3)과 상성 효과
- 능력_규칙설명: ▶ 상성카드 : 아크엔젤(EP3) / ▶ 상성효과 : AP+1 / HP+2
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 0 / 0 / +3 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=0;dp=0;hp=+3 | while_equipped | high | ∅
  - r2 | AP+1 / HP+2 | on_equip | 상성카드=아크엔젤(EP3) | ∅ | equipped_unit | modify_stats | ap=+1;hp=+2 | while_equipped | medium | 아크엔젤 상성효과

### X02402 | 웨어울프이빨 | 아이템 | 카드 1장
- 효과문: =0 / 0 / +3 / 광분공격기술부여
- 능력_규칙설명: 광분공격 / 공격시 자신의 HP=1, 감소한 HP가 AP에 더해진다.(추가데미지)
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | =0 | passive | ∅ | ∅ | equipped_unit | set_stats | ap=0 | while_equipped | high | ∅
  - r2 | 0 / +3 | passive | ∅ | ∅ | equipped_unit | modify_stats | dp=0;hp=+3 | while_equipped | high | Claude 분리(12-10)
  - r3 | 광분공격기술부여 | passive | ∅ | ∅ | equipped_unit | grant_skill | skill=광분공격 | while_equipped | medium | 아이템 장착 중 기술 부여
  - r4 | 공격시 자신의 HP=1 | on_attack | ∅ | ∅ | self | set_stats | hp=1 | this_attack | medium | 광분공격; 공격 중 자기 HP 설정
  - r5 | 감소한 HP가 AP에 더해진다.(추가데미지) | on_attack | ∅ | ∅ | opponent | add_bonus_damage | 감소한 HP | this_attack | high | 광분공격 효과

### X02403 | 술통폭탄 | 아이템 | 카드 1장
- 효과문: 0 / ▲2 / +1 / 방어이용기술부여
- 능력_규칙설명: 방어이용 / AP1 이상으로 공격시 상대의 DP를 자신의 AP에 더해 HP를 직접 공격한다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 0 / ▲2 / +1 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=0;dp=▲2;hp=+1 | while_equipped | high | ∅
  - r2 | 방어이용기술부여 | passive | ∅ | ∅ | equipped_unit | grant_skill | skill=방어이용 | while_equipped | medium | 아이템 장착 중 기술 부여
  - r3 | 상대의 DP를 자신의 AP에 더해 | on_attack | AP ≥ 1 | ∅ | self | set_attack_power | AP+상대DP | this_attack | high | 방어이용 효과
  - r4 | HP를 직접 공격한다 | on_attack | AP ≥ 1 | ∅ | opponent | ignore_dp | ∅ | this_attack | high | 방어이용 효과

### X02404 | 칠링완드 | 아이템 | 카드 1장
- 효과문: +3 / 0 / +1 / 주문제압기술부여
- 능력_규칙설명: 주문제압 / AP1이상으로 공격시 상대가 마법이면 공격 후 상대 AP,DP=0,HP=1.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +3 / 0 / +1 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+3;dp=0;hp=+1 | while_equipped | high | ∅
  - r2 | 주문제압기술부여 | passive | ∅ | ∅ | equipped_unit | grant_skill | skill=주문제압 | while_equipped | medium | 아이템 장착 중 기술 부여
  - r3 | 공격 후 상대 AP,DP=0,HP=1 | on_attack | AP ≥ 1; 상대가 마법 | ∅ | opponent | set_stats | ap=0;dp=0;hp=1 | n_turns:1 | high | 주문제압 효과

### X02407 | 대장군의도끼 | 아이템 | 카드 1장
- 효과문: +2 / 0 / +2 / 광분공격기술부여
- 능력_규칙설명: 광분공격 / 공격시 자신의 HP=1, 감소한 HP가 AP에 더해진다.(추가데미지)
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +2 / 0 / +2 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+2;dp=0;hp=+2 | while_equipped | high | ∅
  - r2 | 광분공격기술부여 | passive | ∅ | ∅ | equipped_unit | grant_skill | skill=광분공격 | while_equipped | medium | 아이템 장착 중 기술 부여
  - r3 | 공격시 자신의 HP=1 | on_attack | ∅ | ∅ | self | set_stats | hp=1 | this_attack | medium | 광분공격; 공격 중 자기 HP 설정
  - r4 | 감소한 HP가 AP에 더해진다.(추가데미지) | on_attack | ∅ | ∅ | opponent | add_bonus_damage | 감소한 HP | this_attack | high | 광분공격 효과
