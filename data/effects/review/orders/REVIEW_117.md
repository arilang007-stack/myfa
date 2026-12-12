# REVIEW_117 — 효과 43개 재검수 (X07232 ~ X07278, 종류: 유닛)

이 작업은 **이미 만들어진 효과 표를 원문과 다시 대조해 틀린 곳을 찾는 일**이다. 새로 분류하는 일이 아니다. 이전 맥락은 없다고 생각하고 아래 순서를 **번호대로** 따른다.

## 순서
1. **`data/effects/review/REVIEW_RULES.md`를 끝까지 읽는다.** 판정 기준·오류 유형·출력 형식이 거기 있다. (읽지 않고 시작하면 결과를 쓸 수 없다.)
2. **`data/effects/orders/LITE_RULES.md`를 끝까지 읽는다.** 허용 값(trigger/target/operation/duration)과 확정 규칙이 거기 있다.
3. 이 파일 아래의 ID 블록을 **위에서부터 하나씩** 읽는다. 블록마다 REVIEW_RULES 3장의 순서(원문 조각 나누기 → 조각마다 대응 줄 찾기 → 줄 점검 → 판정)를 **실제로 수행**한다. 코드·키워드 검색으로 자동 판정하지 않는다.
4. ID마다 판정 한 줄을 `data/effects/review/results/REVIEW_117_verdict.csv`에 쓴다 (OK / FIX / ASK).
5. FIX인 ID는 **그 ID의 줄 전체를 고친 버전**으로 `data/effects/review/results/REVIEW_117_fixrows.csv`에 쓴다 (12열 표준 형식, REVIEW_RULES 6장).
6. 제출 전에 REVIEW_RULES 8장의 자체 점검을 한다.
7. `data/effects/PROGRESS.md` 맨 아래에 한 줄 추가하고, 작업 브랜치 `chatgpt-workspace`에만 저장한다(`main`은 읽기 전용). 그다음 **멈추고** 보고한다. 다음 주문서는 사용자가 지시할 때만 시작한다.

- 결과 파일 1: `data/effects/review/results/REVIEW_117_verdict.csv`
- 결과 파일 2: `data/effects/review/results/REVIEW_117_fixrows.csv` (FIX가 하나도 없으면 헤더만 있는 파일)
- 보고 형식(한 줄): `REVIEW_117 완료. ID 43/43, OK a / FIX b / ASK c, 불확실: X0….`
- 이 파일에 있는 ID만 다룬다. 다른 ID·다른 파일의 내용을 가져와 섞지 않는다.

## 줄 표기법
현재 줄은 `r번호 | source_span | trigger | condition | cost | target | operation | value | duration | confidence | note` 순서다. `∅`는 빈칸이다. 원문의 `/`는 카드 위 줄바꿈 자리이므로 문장을 이어서 읽는다.

---

### X07232 | 들풀의대표자 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 카르마어택 : 적 필드 유닛 1파괴시 자신에게 카르마 상태 1턴 추가 부여한다. / ▶ 들풀의대표자는 소환시 카르마상태가 2턴간 부여되어 소환됩니다. / ▶ 카르마상태 : 매턴 카르마 상태의 남은 턴 조건으로 공방체 각각 감소. / 1턴 : AP-1 / 2턴 : AP/DP-1 / 3턴 : AP/DP/HP-1 / 4턴 : AP-2, DP/HP-1 / 5턴 : AP/DP-2, HP-1 / 6턴 : AP/DP/HP-2 / 7턴 : AP-3, DP/HP-2 / 8턴 : AP/DP-3, HP-2 / 9턴이상 : AP/DP/HP-3
- 특수기술: 카르마어택
- 현재 줄(검토 대상):
  - r1 | 적 필드 유닛 1파괴시 자신에게 카르마 상태 1턴 추가 부여한다 | on_kill | 적 필드 유닛 1 파괴시 | ∅ | self | apply_status | status=카르마;duration=+1턴 | n_turns:1 | medium | 카르마어택
  - r2 | 소환시 카르마상태가 2턴간 부여되어 소환됩니다 | on_summon | ∅ | ∅ | self | apply_status | status=카르마 | n_turns:2 | high | 카르마 상태 규칙
  - r3 | 매턴 카르마 상태의 남은 턴 조건으로 공방체 각각 감소 | on_status_start | 카르마 상태; 남은 턴별 조건 | ∅ | self | modify_stats | 턴별 AP/DP/HP 감소 규칙은 X07229 note 참조 | n_turns:1 | medium | 카르마 상태 설명

### X07233 | 엘리온 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 키스멧어택 : 적필드 유닛 1파괴시 자신에게 키스멧상태 2턴 추가 부여 / 엘리온은 소환시 키스멧상태가 3턴간 부여되어 소환됩니다. / 키스멧상태 : 매턴 키스멧 상태의 남은 턴 조건으로 공방체 각각 증가. / 1턴 : AP+1 / 2턴 : AP/DP+1 / 3턴 : AP/DP/HP+1 / 4턴 : AP+2, DP/HP+1 / 5턴 : AP/DP+2, HP+1 / 6턴 : AP/DP/HP+2 / 7턴 : AP+3, DP/HP+2 / 8턴 : AP/DP+3, HP+2 / 9턴이상 : AP/DP/HP+3
- 특수기술: 키스멧어택
- 현재 줄(검토 대상):
  - r1 | 적필드 유닛 1파괴시 자신에게 키스멧상태 2턴 추가 부여 | on_kill | 적 필드 유닛 1 파괴시 | ∅ | self | apply_status | status=키스멧;duration=+2턴 | n_turns:1 | medium | 키스멧어택
  - r2 | 엘리온은 소환시 키스멧상태가 3턴간 부여되어 소환됩니다 | on_summon | ∅ | ∅ | self | apply_status | status=키스멧 | n_turns:3 | high | 키스멧 상태 규칙
  - r3 | 매턴 키스멧 상태의 남은 턴 조건으로 공방체 각각 증가 | on_status_start | 키스멧 상태; 남은 턴별 조건 | ∅ | self | modify_stats | 턴별 AP/DP/HP 증가 규칙은 X07230 note 참조 | n_turns:1 | medium | 키스멧 상태 설명

### X07234 | 가락사스무 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 카르마어택 : 적 필드 유닛 1파괴시 자신에게 카르마 상태 1턴 추가 부여한다. / ▶ 가락사스무는 소환시 카르마상태가 2턴간 부여되어 소환됩니다. / ▶ 카르마상태 : 매턴 카르마 상태의 남은 턴 조건으로 공방체 각각 감소. / 1턴 : AP-1 / 2턴 : AP/DP-1 / 3턴 : AP/DP/HP-1 / 4턴 : AP-2, DP/HP-1 / 5턴 : AP/DP-2, HP-1 / 6턴 : AP/DP/HP-2 / 7턴 : AP-3, DP/HP-2 / 8턴 : AP/DP-3, HP-2 / 9턴이상 : AP/DP/HP-3
- 특수기술: 카르마어택
- 현재 줄(검토 대상):
  - r1 | 적 필드 유닛 1파괴시 자신에게 카르마 상태 1턴 추가 부여한다 | on_kill | 적 필드 유닛 1 파괴시 | ∅ | self | apply_status | status=카르마;duration=+1턴 | n_turns:1 | medium | 카르마어택
  - r2 | 소환시 카르마상태가 2턴간 부여되어 소환됩니다 | on_summon | ∅ | ∅ | self | apply_status | status=카르마 | n_turns:2 | high | 카르마 상태 규칙
  - r3 | 매턴 카르마 상태의 남은 턴 조건으로 공방체 각각 감소 | on_status_start | 카르마 상태; 남은 턴별 조건 | ∅ | self | modify_stats | 턴별 AP/DP/HP 감소 규칙은 X07229 note 참조 | n_turns:1 | medium | 카르마 상태 설명

### X07235 | 율리아 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 키스멧어택 : 적필드 유닛 1파괴시 자신에게 키스멧상태 2턴 추가 부여 / 율리아는 소환시 키스멧상태가 3턴간 부여되어 소환됩니다. / 키스멧상태 : 매턴 키스멧 상태의 남은 턴 조건으로 공방체 각각 증가. / 1턴 : AP+1 / 2턴 : AP/DP+1 / 3턴 : AP/DP/HP+1 / 4턴 : AP+2, DP/HP+1 / 5턴 : AP/DP+2, HP+1 / 6턴 : AP/DP/HP+2 / 7턴 : AP+3, DP/HP+2 / 8턴 : AP/DP+3, HP+2 / 9턴이상 : AP/DP/HP+3
- 특수기술: 키스멧어택
- 현재 줄(검토 대상):
  - r1 | 적필드 유닛 1파괴시 자신에게 키스멧상태 2턴 추가 부여 | on_kill | 적 필드 유닛 1 파괴시 | ∅ | self | apply_status | status=키스멧;duration=+2턴 | n_turns:1 | medium | 키스멧어택
  - r2 | 율리아는 소환시 키스멧상태가 3턴간 부여되어 소환됩니다 | on_summon | ∅ | ∅ | self | apply_status | status=키스멧 | n_turns:3 | high | 키스멧 상태 규칙
  - r3 | 매턴 키스멧 상태의 남은 턴 조건으로 공방체 각각 증가 | on_status_start | 키스멧 상태; 남은 턴별 조건 | ∅ | self | modify_stats | 턴별 AP/DP/HP 증가 규칙은 X07230 note 참조 | n_turns:1 | medium | 키스멧 상태 설명

### X07236 | 전설의용 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 마일리지상점이동 / 정령의도움 / AP 1이상 공격시, 정령중 하나를 아이템으로 장착한다. / 용기의정령 : 0/=2/+1 기선제압 / 지혜의정령 : +1/0/+2 기술간파 / 사랑의정령 : 0/0/+3 치료능력 / 장착되는 정령 카드들은 각각 전설의용과 상성효과가 있습니다. / 용기의정령 : AP+1 / 지혜의정령 : DP+1 / 사랑의정령 : HP+1
- 특수기술: 정령의도움/용기의정령
- 현재 줄(검토 대상):
  - r1 | AP 1이상 공격시, 정령중 하나를 아이템으로 장착한다 | on_attack | AP ≥ 1 | ∅ | self | equip_card | card=용기의정령¦지혜의정령¦사랑의정령;selection=one | instant | medium | 정령의도움; 세 정령 중 하나 선택 규칙 미확정
  - r2 | 0/=2/+1 기선제압 | passive | ∅ | ∅ | equipped_unit | set_stats | ap=0;dp=2 | while_equipped | medium | 용기의정령 장착 수치·기술
  - r3 | 0/=2/+1 기선제압 | passive | ∅ | ∅ | equipped_unit | modify_stats | hp=+1 | while_equipped | medium | 용기의정령 장착 수치·기술
  - r4 | +1/0/+2 기술간파 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+1;dp=0;hp=+2 | while_equipped | medium | 지혜의정령 장착 수치·기술
  - r5 | 0/0/+3 치료능력 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=0;dp=0;hp=+3 | while_equipped | medium | 사랑의정령 장착 수치·기술
  - r6 | 용기의정령 : AP+1 | passive | ∅ | ∅ | self | modify_stats | ap=+1 | while_on_field | medium | 용기의정령 → 전설의용
  - r7 | 지혜의정령 : DP+1 | passive | ∅ | ∅ | self | modify_stats | dp=+1 | while_on_field | medium | 지혜의정령 → 전설의용
  - r8 | 사랑의정령 : HP+1 | passive | ∅ | ∅ | self | modify_stats | hp=+1 | while_on_field | medium | 사랑의정령 → 전설의용
  - r9 | 기선제압 | passive | ∅ | ∅ | equipped_unit | grant_skill | skill=기선제압 | while_equipped | medium | 정령 아이템에 포함된 기술
  - r10 | 기술간파 | passive | ∅ | ∅ | equipped_unit | grant_skill | skill=기술간파 | while_equipped | medium | 정령 아이템에 포함된 기술
  - r11 | 치료능력 | passive | ∅ | ∅ | equipped_unit | grant_skill | skill=치료능력 | while_equipped | medium | 정령 아이템에 포함된 기술

### X07237 | 반 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: ☆ 상성카드 : 불사의에브릭 / ☆ 상성효과 / 반 → 불사의에브릭 : AP+2, HP+1, AC+1, / 불사의에브릭 → 반 : HP+2, HC-2.
- 특수기술: 일반공격
- 현재 줄(검토 대상):
  - r1 | AP+2 | passive | ∅ | ∅ | opponent | modify_stats | ap=+2 | while_on_field | medium | 반 → 불사의에브릭
  - r2 | HP+1 | passive | ∅ | ∅ | opponent | modify_stats | hp=+1 | while_on_field | medium | 반 → 불사의에브릭
  - r3 | AC+1 | passive | ∅ | ∅ | opponent | modify_coin | AC=+1 | while_on_field | low | AC 의미 미확정; 기간정리1210:R4
  - r4 | HP+2 | passive | ∅ | ∅ | self | modify_stats | hp=+2 | while_on_field | medium | 불사의에브릭 → 반
  - r5 | HC-2 | passive | ∅ | ∅ | self | modify_coin | HC=-2 | while_on_field | low | HC 의미 미확정; 기간정리1210:R4

### X07238 | 그레이위치 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 치명공격 : AP1 이상으로 공격시 상대의 HP=1. / ☆ 상성효과 : / 그레이위치 → 이블크로우N : AP/HP+2, DP+1, AC+1, / 이블크로우N → 그레이위치 : AP/HP+2, DP+1, AC+1. / ☆ 상성카드 : 이블크로우N.
- 특수기술: 치명공격
- 현재 줄(검토 대상):
  - r1 | AP1 이상으로 공격시 상대의 HP=1 | on_attack | AP ≥ 1 | ∅ | opponent | set_stats | hp=1 | this_attack | high | 치명공격
  - r2 | 그레이위치 → 이블크로우N : AP/HP+2 | passive | ∅ | ∅ | opponent | modify_stats | ap=+2;hp=+2 | while_on_field | medium | 그레이위치 → 이블크로우N
  - r3 | 그레이위치 → 이블크로우N : AP/HP+2, DP+1 | passive | ∅ | ∅ | opponent | modify_stats | dp=+1 | while_on_field | medium | 그레이위치 → 이블크로우N
  - r4 | 그레이위치 → 이블크로우N : AP/HP+2, DP+1, AC+1 | passive | ∅ | ∅ | opponent | modify_coin | ap_coin=+1 | while_on_field | medium | AC 의미 미확정; C/AC/DC/HC=코인 계열(사용자 확인 12-10)
  - r5 | 이블크로우N → 그레이위치 : AP/HP+2 | passive | ∅ | ∅ | self | modify_stats | ap=+2;hp=+2 | while_on_field | medium | 이블크로우N → 그레이위치
  - r6 | 이블크로우N → 그레이위치 : AP/HP+2, DP+1 | passive | ∅ | ∅ | self | modify_stats | dp=+1 | while_on_field | medium | 이블크로우N → 그레이위치
  - r7 | 이블크로우N → 그레이위치 : AP/HP+2, DP+1, AC+1 | passive | ∅ | ∅ | self | modify_coin | ap_coin=+1 | while_on_field | medium | AC 의미 미확정; C/AC/DC/HC=코인 계열(사용자 확인 12-10)

### X07239 | 알파 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 돌진공격 : 상대를 공격시 자신의 AP에 DP를 더해 공격. / ☆ 상성효과 : DP/HP+1. / ☆ 상성카드 : 베타 .
- 특수기술: 돌진공격
- 현재 줄(검토 대상):
  - r1 | 상대를 공격시 자신의 AP에 DP를 더해 공격 | on_attack | 상대를 공격시 | ∅ | self | set_attack_power | AP+자신DP | this_attack | high | 돌진공격
  - r2 | DP/HP+1 | passive | ∅ | ∅ | opponent | modify_stats | dp=+1;hp=+1 | while_on_field | medium | 상성효과; 방향이 특정되지 않아 상대 카드 대상으로 기록

### X07240 | 비기의전수자 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: ☆ 상성효과 : 비기의전수자 → 일격의승부사 : AP/HP+2, +10%. / ☆ 상성카드 : 일격의승부사.
- 특수기술: 일반공격
- 현재 줄(검토 대상):
  - r1 | AP/HP+2 | passive | ∅ | ∅ | opponent | modify_stats | ap=+2;hp=+2 | while_on_field | medium | 비기의전수자 → 일격의승부사
  - r2 | +10% | passive | ∅ | ∅ | opponent | other | value=+10% | while_on_field | low | 상성 부가 퍼센트 종류 미확정

### X07241 | 스톤맨 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 공격이용 : 공격시 자신의 AP수치 반만큼(올림) 적 AP를 감소시키고, 감소된 수치만큼 자신의 AP에 더한다. / ☆ 상성효과 : / 스톤맨 → 어스홀더N : AP/HP+1, C+1, / 어스홀더N → 스톤맨 : AP/HP+2. / ☆ 상성카드 : 어스홀더N.
- 특수기술: 공격이용
- 현재 줄(검토 대상):
  - r1 | 공격시 자신의 AP수치 반만큼(올림) 적 AP를 감소시키고 | on_attack | ∅ | ∅ | opponent | modify_stats | ap=-(자신AP/2 올림) | this_attack | high | 공격이용
  - r2 | 감소된 수치만큼 자신의 AP에 더한다 | on_attack | ∅ | ∅ | self | modify_stats | ap=+(상대 AP 감소량) | this_attack | high | 공격이용
  - r3 | AP/HP+1 | passive | ∅ | ∅ | opponent | modify_stats | ap=+1;hp=+1 | while_on_field | medium | 스톤맨 → 어스홀더N
  - r4 | C+1 | passive | ∅ | ∅ | opponent | modify_coin | coin=+1 | while_on_field | medium | C 엔진 의미 미확정; C/AC/DC/HC=코인 계열(사용자 확인 12-10)
  - r5 | AP/HP+2 | passive | ∅ | ∅ | self | modify_stats | ap=+2;hp=+2 | while_on_field | medium | 어스홀더N → 스톤맨

### X07242 | 컨트롤러 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 밴딩어택 / AP 1이상 공격시 자신과 종족이 같은 아군 핸드, 필드 유닛 전체는 AP/HP +1(자신제외) / 컨트롤러 유닛은 에카마엘 유닛이지만 다른 랜덤한 유닛으로 변경되지 않고 항상 컨트롤러 유닛 본래의 능력으로 덱에 구성됩니다.
- 특수기술: 밴딩어택
- 현재 줄(검토 대상):
  - r1 | AP 1이상 공격시 자신과 종족이 같은 아군 핸드, 필드 유닛 전체는 AP/HP +1(자신제외) | on_attack | AP ≥ 1 | ∅ | all_allies | modify_stats | ap=+1;hp=+1;exclude=self;zones=hand,field | n_turns:1 | medium | 밴딩어택; 아군 핸드·필드의 같은 종족 유닛
  - r2 | 다른 랜덤한 유닛으로 변경되지 않고 항상 컨트롤러 유닛 본래의 능력으로 덱에 구성됩니다 | passive | ∅ | ∅ | own_player | deck_rule | card=컨트롤러 본래 카드;exclude=random_transform | n_turns:1 | high | 에카마엘 유닛 덱 구성 규칙; 기간정리1210:Q1

### X07243 | 베리드이모탈 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 시체먹기 : 적 1파괴시, 자신 HP +2. / ☆ 상성효과 : AP/HP +1, C-10%. / ☆ 상성카드 : 아시타.
- 특수기술: 시체먹기
- 현재 줄(검토 대상):
  - r1 | 적 1파괴시, 자신 HP +2 | on_kill | 적 1 파괴시 | ∅ | self | modify_stats | hp=+2 | n_turns:1 | high | 시체먹기
  - r2 | AP/HP +1 | passive | ∅ | ∅ | self | modify_stats | ap=+1;hp=+1 | while_on_field | medium | 상성효과; 아시타
  - r3 | C-10% | passive | ∅ | ∅ | self | modify_coin | coin=-10% | while_on_field | medium | C 및 퍼센트 의미 미확정; C/AC/DC/HC=코인 계열(사용자 확인 12-10)

### X07244 | 라바라파이마 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 화염공격 : AP1 이상으로 공격시 상대는 DP-1, HP-1(DP에 막힐 시 무효). / ☆ 상성효과 : AP+2. / ☆ 상성카드 : 플레임와이엄.
- 특수기술: 화염공격
- 현재 줄(검토 대상):
  - r1 | AP1 이상으로 공격시 상대는 DP-1, HP-1(DP에 막힐 시 무효) | on_attack | AP ≥ 1; DP에 막히지 않음 | ∅ | opponent | modify_stats | dp=-1;hp=-1 | this_attack | medium | 화염공격; DP에 막히면 효과 무효
  - r2 | AP+2 | passive | ∅ | ∅ | self | modify_stats | ap=+2 | while_on_field | medium | 상성효과; 플레임와이엄

### X07245 | 판타즈믹머메 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 매료공격 : 공격시 상대에게 데미지를 주지 못한 경우에 상대 AP=0. / ☆ 상성카드 : 머메레이디. / ☆ 상성효과 : AP/HP+1.
- 특수기술: 매료공격
- 현재 줄(검토 대상):
  - r1 | 공격시 상대에게 데미지를 주지 못한 경우에 상대 AP=0 | on_attack | 상대에게 데미지를 주지 못함 | ∅ | opponent | set_stats | ap=0 | this_attack | high | 매료공격
  - r2 | AP/HP+1 | passive | ∅ | ∅ | self | modify_stats | ap=+1;hp=+1 | while_on_field | medium | 상성효과; 머메레이디

### X07248 | 둘째왕자 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 석화공격 : AP1 이상으로 공격시 상대는 AP=0, DP+1. / ☆ 상성효과 : AP/DP+1. / ☆ 상성카드 : 민티카.
- 특수기술: 석화공격
- 현재 줄(검토 대상):
  - r1 | AP1 이상으로 공격시 상대는 AP=0, DP+1 | on_attack | AP ≥ 1 | ∅ | opponent | set_stats | ap=0 | this_attack | high | 석화공격
  - r2 | AP1 이상으로 공격시 상대는 AP=0, DP+1 | on_attack | AP ≥ 1 | ∅ | opponent | modify_stats | dp=+1 | this_attack | high | 석화공격
  - r3 | AP/DP+1 | passive | ∅ | ∅ | self | modify_stats | ap=+1;dp=+1 | while_on_field | medium | 상성효과; 민티카

### X07249 | 컨빅터 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 기선제압 : 적군이 아군보다 이하 레벨일 경우 데미지를 1 덜 받는다. / ☆ 상성카드 : 불길한예언자. / ☆ 상성효과 : AP/HP+1.
- 특수기술: 기선제압
- 현재 줄(검토 대상):
  - r1 | 적군이 아군보다 이하 레벨일 경우 데미지를 1 덜 받는다 | on_damaged | 상대 레벨 ≤ 자신 레벨 | ∅ | self | reduce_damage_taken | 1 | this_attack | high | 기선제압
  - r2 | AP/HP+1 | passive | ∅ | ∅ | self | modify_stats | ap=+1;hp=+1 | while_on_field | medium | 상성효과; 불길한예언자

### X07250 | 에코로드 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 포밍트랜스 : AP 1이상 공격시 상대가 자신 레벨 이상의 유닛이면 해당 속성 지정된 1레벨 유닛으로 교체. / ☆ 상성효과 : 포밍트랜스 기술 부여. / ☆ 상성카드 : 속임수의반지. / ▶ 변경되는 유닛 리스트. / 암흑 : 드래곤투스렛. / 불 : 이블슬라임. / 물 : 그릭. / 숲 : 큐티모스. / 금속 : 블레이드벅스. / 대지 : 골렘. / 빛 : 일루젼플라이. / ▶ 대륙탐험 이벤트로 획득가능합니다. 이벤트 페이지를 확인하세요.
- 특수기술: 포밍트랜스/암흑
- 현재 줄(검토 대상):
  - r1 | AP 1이상 공격시 상대가 자신 레벨 이상의 유닛이면 해당 속성 지정된 1레벨 유닛으로 교체 | on_attack | AP ≥ 1; 상대 레벨 ≥ 자신 레벨 | ∅ | opponent | transform_card | card=해당 속성 지정 1레벨 유닛 | instant | medium | 포밍트랜스; 속성별 교체 카드 목록은 원문에 열거
  - r2 | 포밍트랜스 기술 부여 | passive | ∅ | ∅ | self | grant_skill | skill=포밍트랜스 | while_on_field | medium | 상성효과; 속임수의반지

### X07251 | 카핀페너메 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 포밍트랜스기술 : AP 1이상 공격시 상대가 자신 레벨 이상의 유닛이면 해당 속성 지정된 1레벨 유닛으로 교체. / 상성카드 : 트리플스피어 / 상성효과 : 포밍트랜스 기술 부여 / 변경되는 유닛 리스트 / 암흑 : 드래곤투스렛 / 불 : 이블슬라임 / 물 : 그릭 / 숲 : 큐티모스 / 금속 : 블레이드벅스 / 대지 : 골렘 / 빛 : 일루젼플라이
- 특수기술: 포밍트랜스/암흑
- 현재 줄(검토 대상):
  - r1 | AP 1이상 공격시 상대가 자신 레벨 이상의 유닛이면 해당 속성 지정된 1레벨 유닛으로 교체 | on_attack | AP ≥ 1; 상대 레벨 ≥ 자신 레벨 | ∅ | opponent | transform_card | card=해당 속성 지정 1레벨 유닛 | instant | medium | 포밍트랜스; 속성별 카드 목록 동일
  - r2 | 포밍트랜스 기술 부여 | passive | ∅ | ∅ | self | grant_skill | skill=포밍트랜스 | while_on_field | medium | 상성효과; 트리플스피어

### X07252 | 북해의왕 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 포밍트랜스기술 : AP 1이상 공격시 상대가 자신 레벨 이상의 유닛이면 해당 속성 지정된 1레벨 유닛으로 교체. / 상성카드 : 지혜의투구 / 상성효과 : 포밍트랜스 기술 부여 / 변경되는 유닛 리스트 / 암흑 : 드래곤투스렛 / 불 : 이블슬라임 / 물 : 그릭 / 숲 : 큐티모스 / 금속 : 블레이드벅스 / 대지 : 골렘 / 빛 : 일루젼플라이
- 특수기술: 포밍트랜스/암흑
- 현재 줄(검토 대상):
  - r1 | AP 1이상 공격시 상대가 자신 레벨 이상의 유닛이면 해당 속성 지정된 1레벨 유닛으로 교체 | on_attack | AP ≥ 1; 상대 레벨 ≥ 자신 레벨 | ∅ | opponent | transform_card | card=해당 속성 지정 1레벨 유닛 | instant | medium | 포밍트랜스; 속성별 카드 목록 동일
  - r2 | 포밍트랜스 기술 부여 | passive | ∅ | ∅ | self | grant_skill | skill=포밍트랜스 | while_on_field | medium | 상성효과; 지혜의투구

### X07253 | 타락한군주 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 포밍트랜스기술 : AP 1이상 공격시 상대가 자신 레벨 이상의 유닛이면 해당 속성 지정된 1레벨 유닛으로 교체. / 상성카드 : 플로라의반지 / 상성효과 : 포밍트랜스 기술 부여 / 변경되는 유닛 리스트 / 암흑 : 드래곤투스렛 / 불 : 이블슬라임 / 물 : 그릭 / 숲 : 큐티모스 / 금속 : 블레이드벅스 / 대지 : 골렘 / 빛 : 일루젼플라이
- 특수기술: 포밍트랜스/암흑
- 현재 줄(검토 대상):
  - r1 | AP 1이상 공격시 상대가 자신 레벨 이상의 유닛이면 해당 속성 지정된 1레벨 유닛으로 교체 | on_attack | AP ≥ 1; 상대 레벨 ≥ 자신 레벨 | ∅ | opponent | transform_card | card=해당 속성 지정 1레벨 유닛 | instant | medium | 포밍트랜스; 속성별 카드 목록 동일
  - r2 | 포밍트랜스 기술 부여 | passive | ∅ | ∅ | self | grant_skill | skill=포밍트랜스 | while_on_field | medium | 상성효과; 플로라의반지

### X07254 | 퍼스트타임 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 포밍트랜스기술 : AP 1이상 공격시 상대가 자신 레벨 이상의 유닛이면 해당 속성 지정된 1레벨 유닛으로 교체. / 상성카드 : 유리가면 / 상성효과 : 포밍트랜스 기술 부여 / 변경되는 유닛 리스트 / 암흑 : 드래곤투스렛 / 불 : 이블슬라임 / 물 : 그릭 / 숲 : 큐티모스 / 금속 : 블레이드벅스 / 대지 : 골렘 / 빛 : 일루젼플라이
- 특수기술: 포밍트랜스/암흑
- 현재 줄(검토 대상):
  - r1 | AP 1이상 공격시 상대가 자신 레벨 이상의 유닛이면 해당 속성 지정된 1레벨 유닛으로 교체 | on_attack | AP ≥ 1; 상대 레벨 ≥ 자신 레벨 | ∅ | opponent | transform_card | card=해당 속성 지정 1레벨 유닛 | instant | medium | 포밍트랜스; 속성별 카드 목록 동일
  - r2 | 포밍트랜스 기술 부여 | passive | ∅ | ∅ | self | grant_skill | skill=포밍트랜스 | while_on_field | medium | 상성효과; 유리가면

### X07255 | 미라쥐골렘 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 포밍트랜스기술 : AP 1이상 공격시 상대가 자신 레벨 이상의 유닛이면 해당 속성 지정된 1레벨 유닛으로 교체. / 상성카드 : 대지의건틀렛 / 상성효과 : 포밍트랜스 기술 부여 / 변경되는 유닛 리스트 / 암흑 : 드래곤투스렛 / 불 : 이블슬라임 / 물 : 그릭 / 숲 : 큐티모스 / 금속 : 블레이드벅스 / 대지 : 골렘 / 빛 : 일루젼플라이
- 특수기술: 포밍트랜스/암흑
- 현재 줄(검토 대상):
  - r1 | AP 1이상 공격시 상대가 자신 레벨 이상의 유닛이면 해당 속성 지정된 1레벨 유닛으로 교체 | on_attack | AP ≥ 1; 상대 레벨 ≥ 자신 레벨 | ∅ | opponent | transform_card | card=해당 속성 지정 1레벨 유닛 | instant | medium | 포밍트랜스; 속성별 카드 목록 동일
  - r2 | 포밍트랜스 기술 부여 | passive | ∅ | ∅ | self | grant_skill | skill=포밍트랜스 | while_on_field | medium | 상성효과; 대지의건틀렛

### X07256 | 스카이키퍼 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 포밍트랜스기술 : AP 1이상 공격시 상대가 자신 레벨 이상의 유닛이면 해당 속성 지정된 1레벨 유닛으로 교체. / 상성카드 : 영광의망토 / 상성효과 : 포밍트랜스 기술 부여 / 변경되는 유닛 리스트 / 암흑 : 드래곤투스렛 / 불 : 이블슬라임 / 물 : 그릭 / 숲 : 큐티모스 / 금속 : 블레이드벅스 / 대지 : 골렘 / 빛 : 일루젼플라이
- 특수기술: 포밍트랜스/암흑
- 현재 줄(검토 대상):
  - r1 | AP 1이상 공격시 상대가 자신 레벨 이상의 유닛이면 해당 속성 지정된 1레벨 유닛으로 교체 | on_attack | AP ≥ 1; 상대 레벨 ≥ 자신 레벨 | ∅ | opponent | transform_card | card=해당 속성 지정 1레벨 유닛 | instant | medium | 포밍트랜스; 속성별 카드 목록 동일
  - r2 | 포밍트랜스 기술 부여 | passive | ∅ | ∅ | self | grant_skill | skill=포밍트랜스 | while_on_field | medium | 상성효과; 영광의망토

### X07257 | 탐험왕 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 트레져헌팅 / AP 1이상 공격시 아군 핸드 1번 슬롯의 카드는 해당 속성의 지정된 아이템 카드로 교체된다. / 변경되는 아이템 리스트 / 암흑 : 속임수의반지 / 불 : 트리플스피어 / 물 : 지혜의투구 / 숲 : 플로라의반지 / 금속 : 유리가면 / 대지 : 대지의건틀렛 / 빛 : 영광의망토 / 탐험왕 카드는 위의 7개 아이템 모두와 상성효과가 있습니다. / 상성효과 : 포밍트랜스 기술 부여
- 특수기술: 트레져헌팅/암흑
- 현재 줄(검토 대상):
  - r1 | AP 1이상 공격시 아군 핸드 1번 슬롯의 카드는 해당 속성의 지정된 아이템 카드로 교체된다 | on_attack | AP ≥ 1 | ∅ | ally_hand_card_one | transform_card | card=속성별 지정 아이템;slot=1 | instant | medium | 트레져헌팅; 속성별 아이템 목록은 원문에 열거
  - r2 | 포밍트랜스 기술 부여 | passive | ∅ | ∅ | self | grant_skill | skill=포밍트랜스 | while_on_field | medium | 상성효과; 일곱 아이템 모두와 상성

### X07258 | 차원의작은신 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 트라이브어택 : AP1이상 공격시 아군 필드 자신을 제외한 같은 종족 유닛수만큼 추가데미지 / 차원의작은신은 에카마엘 유닛이지만 다른 유닛으로 변경되지 않으며, 에카마엘 종족 스페셜 유닛입니다. / 에카마엘상태 : 에카마엘 지형 수에 따라 홀수일 때 AP+1, 짝수일 때 HP+1 / 트라이브오라 : 아군필드 자신과 같은 종족의 유닛은 AP/HP +1 (자신제외)
- 특수기술: 트라이브어택
- 현재 줄(검토 대상):
  - r1 | AP1이상 공격시 아군 필드 자신을 제외한 같은 종족 유닛수만큼 추가데미지 | on_attack | AP ≥ 1 | ∅ | opponent | add_bonus_damage | count=같은 종족 아군 유닛 수 | this_attack | medium | 트라이브어택
  - r2 | 에카마엘 지형 수에 따라 홀수일 때 AP+1, 짝수일 때 HP+1 | passive | 아군 필드 지형 수 홀수/짝수 | ∅ | self | modify_stats | odd=ap+1;even=hp+1 | while_on_field | medium | 에카마엘상태; 사용자 확정 규칙에 따라 아군 필드 지형 수 기준
  - r3 | 아군필드 자신과 같은 종족의 유닛은 AP/HP +1 (자신제외) | passive | ∅ | ∅ | all_allies | modify_stats | ap=+1;hp=+1;exclude=self;same_race=true | while_on_field | medium | 트라이브오라

### X07259 | 다크히어로 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 저주공격 : AP1 이상으로 공격시 상대 AP-2, DP-2 / 다크히어로는 소환시 히어로 상태가 영구히 부여되어 소환됩니다. / 히어로 상태 : 아군 생성 유소울이 히어로 상태유닛과 동일 속성의 유소울만 생성하면, 생성 유소울수에 따라 공체 증가. / (1~5:AP+1, 6~10:HP+1, 11~15:AP/HP+1, 16:AP/DP/HP+1, 17:AP+2,DP/HP+1, 18:AP/DP+2,HP+1, 19:AP/DP/HP+2...순으로 증가)
- 특수기술: 저주공격
- 현재 줄(검토 대상):
  - r1 | AP1 이상으로 공격시 상대 AP-2, DP-2 | on_attack | AP ≥ 1 | ∅ | opponent | modify_stats | ap=-2;dp=-2 | this_attack | high | 저주공격
  - r2 | 소환시 히어로 상태가 영구히 부여되어 소환됩니다 | on_summon | ∅ | ∅ | self | apply_status | status=히어로 | permanent | high | 히어로 상태 설명 별도
  - r3 | 아군 생성 유소울이 히어로 상태유닛과 동일 속성의 유소울만 생성하면, 생성 유소울수에 따라 공체 증가 | on_status_start | 히어로 상태; 생성 유소울이 모두 동일 속성 | ∅ | self | modify_stats | 유소울 수 구간별 AP/HP 증가; 16 이상은 원문 상세 규칙 참조 | permanent | medium | 히어로 상태 설명: 1~5 AP+1; 6~10 HP+1; 11~15 AP/HP+1; 이후 단계별 증가

### X07261 | 파이어히어로 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 화염공격 : AP1 이상 공격시 상대 DP-1, HP-1(DP에 막힐 시 무효) / 소환시 히어로 상태 영구 부여 소환. / 히어로 상태 : 아군 생성 유소울이 히어로 상태유닛과 동일 속성의 유소울만 생성하면, 생성 유소울수에 따라 공체 증가. / (1~5:AP+1, 6~10:HP+1, 11~15:AP/HP+1, 16:AP/DP/HP+1, 17:AP+2,DP/HP+1, 18:AP/DP+2,HP+1, 19:AP/DP/HP+2...순으로 증가)
- 특수기술: 화염공격
- 현재 줄(검토 대상):
  - r1 | AP1 이상 공격시 상대 DP-1, HP-1(DP에 막힐 시 무효) | on_attack | AP ≥ 1; DP에 막히지 않음 | ∅ | opponent | modify_stats | dp=-1;hp=-1 | this_attack | medium | 화염공격
  - r2 | 소환시 히어로 상태 영구 부여 소환 | on_summon | ∅ | ∅ | self | apply_status | status=히어로 | permanent | high | 히어로 상태 설명 별도
  - r3 | 아군 생성 유소울이 히어로 상태유닛과 동일 속성의 유소울만 생성하면, 생성 유소울수에 따라 공체 증가 | on_status_start | 히어로 상태; 생성 유소울이 모두 동일 속성 | ∅ | self | modify_stats | 유소울 수 구간별 AP/HP 증가; 16 이상 상세는 note | permanent | medium | 1~5 AP+1; 6~10 HP+1; 11~15 AP/HP+1; 이후 단계별 증가

### X07262 | 워치메이드 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: ▶ 상성효과 / 워치메이드 → 메탈파이터 : AC+1, HP+1 / 메탈파이터 → 워치메이드 : AP+1
- 특수기술: 일반공격
- 현재 줄(검토 대상):
  - r1 | AC+1 | passive | ∅ | ∅ | opponent | modify_coin | AC=+1 | while_on_field | low | 워치메이드 → 메탈파이터; AC 의미 미확정; 기간정리1210:R4
  - r2 | HP+1 | passive | ∅ | ∅ | opponent | modify_stats | hp=+1 | while_on_field | medium | 워치메이드 → 메탈파이터
  - r3 | AP+1 | passive | ∅ | ∅ | self | modify_stats | ap=+1 | while_on_field | medium | 메탈파이터 → 워치메이드

### X07263 | 유니콘대학생 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 행운의상징 / 자신 파괴시, 아군필드 행동가능 다음 유닛 1에게, 자신이 코인뜬수만큼의 유지턴을 지닌 하급행운상태를 부여한다. / 상성카드 : 합격돋보기 / 상성효과 : 합격돋보기를 장착하면 AP+1/HP+1의 효과를 받습니다.
- 특수기술: 행운의상징
- 현재 줄(검토 대상):
  - r1 | 자신 파괴시, 아군필드 행동가능 다음 유닛 1에게, 자신이 코인뜬수만큼의 유지턴을 지닌 하급행운상태를 부여한다 | on_destroy | 자신 파괴시; 대상 행동 가능 | ∅ | next_ally_field_unit | apply_status | status=하급행운;duration=자신 코인 앞면 수만큼의 유지턴 | instant | medium | 행운의상징; 유지턴과 실제 상태 지속의 관계 확인 필요
  - r2 | 합격돋보기를 장착하면 AP+1/HP+1의 효과를 받습니다 | passive | 합격돋보기 장착 | ∅ | equipped_unit | modify_stats | ap=+1;hp=+1 | while_equipped | high | 상성효과

### X07264 | 워터히어로 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 음파공격 : AP 1이상으로 공격시, 적군 필드 다음 유닛 AP/DP -2. / 소환시 히어로 상태 영구 부여 소환. / 히어로 상태 : 아군 생성 유소울이 히어로 상태유닛과 동일 속성의 유소울만 생성하면, 생성 유소울수에 따라 공체 증가. / (1~5:AP+1, 6~10:HP+1, 11~15:AP/HP+1, 16:AP/DP/HP+1, 17:AP+2,DP/HP+1, 18:AP/DP+2,HP+1, 19:AP/DP/HP+2...순으로 증가)
- 특수기술: 음파공격
- 현재 줄(검토 대상):
  - r1 | AP 1이상으로 공격시, 적군 필드 다음 유닛 AP/DP -2 | on_attack | AP ≥ 1 | ∅ | next_enemy_field_unit | modify_stats | ap=-2;dp=-2 | this_attack | high | 음파공격
  - r2 | 소환시 히어로 상태 영구 부여 소환 | on_summon | ∅ | ∅ | self | apply_status | status=히어로 | permanent | high | 히어로 상태 설명 별도
  - r3 | 아군 생성 유소울이 히어로 상태유닛과 동일 속성의 유소울만 생성하면, 생성 유소울수에 따라 공체 증가 | on_status_start | 히어로 상태; 생성 유소울이 모두 동일 속성 | ∅ | self | modify_stats | 유소울 수 구간별 AP/HP 증가; 16 이상 상세는 note | permanent | medium | 히어로 상태 설명; 1~5 AP+1, 6~10 HP+1, 이후 단계별 증가

### X07265 | 마그마서커 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 흡혈공격 / AP1 이상으로 공격시 상대에게 준 HP 데미지의 50%를(올림) 자신의 HP에 더한다. / 2차 강화 유닛 특징 / 2차 강화 카드가 필드에 있으면 다음턴 부터 일반지형과 같이 무소울1 유소울1을 생성합니다.(지형과 같은 기능)
- 특수기술: 흡혈공격
- 현재 줄(검토 대상):
  - r1 | AP1 이상으로 공격시 상대에게 준 HP 데미지의 50%를(올림) 자신의 HP에 더한다 | on_attack | AP ≥ 1; 공격 후 | ∅ | self | modify_stats | hp=+(준 HP 데미지x50%, 올림) | this_attack | high | 흡혈공격
  - r2 | 2차 강화 카드가 필드에 있으면 다음턴 부터 일반지형과 같이 무소울1 유소울1을 생성합니다 | turn_start | 2차 강화 카드가 필드에 있음 | ∅ | own_player | generate_soul | 무소울=1;유소울=1 | while_on_field | medium | 2차 강화 유닛 공통 특징; 다음 턴부터 생성; 기간정리1210:R1b

### X07266 | 가버그워커 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 음파공격 / AP 1이상으로 공격시, 적군 필드 다음 유닛 AP/DP -2. / 2차 강화 유닛 특징 / 2차 강화 카드가 필드에 있으면 다음턴 부터 일반지형과 같이 무소울1 유소울1을 생성합니다.(지형과 같은 기능)
- 특수기술: 음파공격
- 현재 줄(검토 대상):
  - r1 | AP 1이상으로 공격시, 적군 필드 다음 유닛 AP/DP -2 | on_attack | AP ≥ 1 | ∅ | next_enemy_field_unit | modify_stats | ap=-2;dp=-2 | this_attack | high | 음파공격
  - r2 | 2차 강화 카드가 필드에 있으면 다음턴 부터 일반지형과 같이 무소울1 유소울1을 생성합니다 | turn_start | 2차 강화 카드가 필드에 있음 | ∅ | own_player | generate_soul | 무소울=1;유소울=1 | while_on_field | medium | 2차 강화 유닛 공통 특징; 기간정리1210:R1b

### X07267 | 기적의치유사 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 재생능력 / 공격시 자신의 HP+1. / 2차 강화 유닛 특징 / 2차 강화 카드가 필드에 있으면 다음턴 부터 일반지형과 같이 무소울1 유소울1을 생성합니다.(지형과 같은 기능)
- 특수기술: 재생능력
- 현재 줄(검토 대상):
  - r1 | 공격시 자신의 HP+1 | on_attack | ∅ | ∅ | self | modify_stats | hp=+1 | this_attack | high | 재생능력
  - r2 | 2차 강화 카드가 필드에 있으면 다음턴 부터 일반지형과 같이 무소울1 유소울1을 생성합니다 | turn_start | 2차 강화 카드가 필드에 있음 | ∅ | own_player | generate_soul | 무소울=1;유소울=1 | while_on_field | medium | 2차 강화 유닛 공통 특징; 기간정리1210:R1b

### X07268 | 웨어울프로드 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 상성카드 : 낡은자물쇠(HC-2) / 만능능력 / 3차 강화 카드는 만능능력 유닛입니다. / 따라서, 아이템 착용에 있어서 제한이 전혀 없는 특징을 갖고 있는 유닛입니다. / 또한 3차 강화 카드는 자기 레벨 미만의 아이템을 장착할 때 소울을 지불하지 않습니다.
- 특수기술: 일반공격
- 현재 줄(검토 대상):
  - r1 | 상성카드 : 낡은자물쇠(HC-2) | passive | ∅ | ∅ | self | modify_coin | hp_coin=-2 | while_on_field | medium | 낡은자물쇠 상성 효과; HC 엔진 의미 미확정; C/AC/DC/HC=코인 계열(사용자 확인 12-10)
  - r2 | 아이템 착용에 있어서 제한이 전혀 없는 특징을 갖고 있는 유닛입니다 | passive | ∅ | ∅ | self | equip_rule | item_restriction=none | n_turns:1 | high | 만능능력; 기간정리1210:Q1
  - r3 | 자기 레벨 미만의 아이템을 장착할 때 소울을 지불하지 않습니다 | on_equip | 장착 아이템 레벨 < 자신 레벨 | ∅ | self | equip_rule | soul_cost=0_if_item_level<unit_level | instant | high | 3차 강화 카드 공통 만능능력 규칙

### X07269 | 임프어세신 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 장거리공격 / AP1 이상으로 공격시 상대에게 데미지를 주면 반격받지 않는다. / 만능능력 / 3차 강화 카드는 만능능력 유닛입니다. / 따라서, 아이템 착용에 있어서 제한이 전혀 없는 특징을 갖고 있는 유닛입니다. / 또한 3차 강화 카드는 자기 레벨 미만의 아이템을 장착할 때 소울을 지불하지 않습니다. / 상성카드 : 버닝룬 / 상성효과 : 버닝룬 -> 임프어세신 HP+2, AC-1
- 특수기술: 장거리공격
- 현재 줄(검토 대상):
  - r1 | AP1 이상으로 공격시 상대에게 데미지를 주면 반격받지 않는다 | on_attack | AP ≥ 1; 상대에게 데미지를 줌 | ∅ | self | no_counterattack | ∅ | this_attack | high | 장거리공격
  - r2 | 아이템 착용에 있어서 제한이 전혀 없는 특징을 갖고 있는 유닛입니다 | passive | ∅ | ∅ | self | equip_rule | item_restriction=none | n_turns:1 | high | 만능능력; 기간정리1210:Q1
  - r3 | 자기 레벨 미만의 아이템을 장착할 때 소울을 지불하지 않습니다 | on_equip | 장착 아이템 레벨 < 자신 레벨 | ∅ | self | equip_rule | soul_cost=0_if_item_level<unit_level | instant | high | 3차 강화 카드 공통 규칙
  - r4 | HP+2 | passive | ∅ | ∅ | self | modify_stats | hp=+2 | while_on_field | medium | 버닝룬 → 임프어세신
  - r5 | AC-1 | passive | ∅ | ∅ | self | modify_coin | ap_coin=-1 | while_on_field | medium | 상성 부가 AC 의미 미확정; C/AC/DC/HC=코인 계열(사용자 확인 12-10)

### X07271 | 라이트닝버그 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 중급중독공격 / AP1이상으로 공격시, 상대 유닛이 장비/야수면 3턴간 / 중급 중독 부여.(중급중독상태 : HP-3) / 만능능력 / 3차 강화 카드는 만능능력 유닛입니다. / 따라서, 아이템 착용에 있어서 제한이 전혀 없는 특징을 갖고 있는 유닛입니다. / 또한 3차 강화 카드는 자기 레벨 미만의 아이템을 장착할 때 소울을 지불하지 않습니다.
- 특수기술: 중급중독공격
- 현재 줄(검토 대상):
  - r1 | 중급 중독 부여. | on_attack | AP ≥ 1; 상대 종족이 장비 또는 야수 | ∅ | opponent | apply_status | status=중급중독 | n_turns:3 | high | 중급중독상태: HP-3
  - r2 | HP-3 | on_status_start | 중급중독 상태 | ∅ | opponent | modify_stats | hp=-3 | n_turns:3 | medium | 중급중독상태 설명; 매 턴 적용 여부는 원문에 상세 없음
  - r3 | 아이템 착용에 있어서 제한이 전혀 없는 특징을 갖고 있는 유닛입니다 | passive | ∅ | ∅ | self | equip_rule | item_restriction=none | n_turns:1 | high | 만능능력; 기간정리1210:Q1
  - r4 | 자기 레벨 미만의 아이템을 장착할 때 소울을 지불하지 않습니다 | on_equip | 장착 아이템 레벨 < 자신 레벨 | ∅ | self | equip_rule | soul_cost=0_if_item_level<unit_level | instant | high | 3차 강화 카드 공통 규칙

### X07272 | 커러우드좀비 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 석화공격 / AP1 이상으로 공격시 상대는 AP=0, DP+1. / 오오라 능력 / - 자신을 제외한 아군 유닛에게 영향을 미칩니다. / - 백필드 지형이 짝수면 HP+2, 홀수면 AP+2, 꽉차면 AP/HP +1 상태를 부여합니다. / - 오오라 능력은 4차 강화 카드에 영향을 주지 못합니다.
- 특수기술: 석화공격
- 현재 줄(검토 대상):
  - r1 | AP1 이상으로 공격시 상대는 AP=0, DP+1 | on_attack | AP ≥ 1 | ∅ | opponent | set_stats | ap=0 | this_attack | high | 석화공격
  - r2 | AP1 이상으로 공격시 상대는 AP=0, DP+1 | on_attack | AP ≥ 1 | ∅ | opponent | modify_stats | dp=+1 | this_attack | high | 석화공격
  - r3 | 백필드 지형이 짝수면 HP+2, 홀수면 AP+2, 꽉차면 AP/HP +1 상태를 부여합니다 | passive | 백필드 지형 수 짝수/홀수/가득 참 | ∅ | all_allies | modify_stats | even=hp+2;odd=ap+2;full=ap+1;hp=+1 | while_on_field | medium | 오오라 능력; 자신 제외 아군, 4차 강화 카드 제외

### X07273 | 론퀸 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 매료공격 / 공격시 상대에게 데미지를 주지 못한 경우에 상대 AP=0 / 오오라 능력 / - 자신을 제외한 아군 유닛에게 영향을 미칩니다. / - 백필드 지형이 짝수면 HP+2, 홀수면 AP+2, 꽉차면 AP/HP +1 상태를 부여합니다. / - 오오라 능력은 4차 강화 카드에 영향을 주지 못합니다.
- 특수기술: 매료공격
- 현재 줄(검토 대상):
  - r1 | 공격시 상대에게 데미지를 주지 못한 경우에 상대 AP=0 | on_attack | 상대에게 데미지를 주지 못함 | ∅ | opponent | set_stats | ap=0 | this_attack | high | 매료공격
  - r2 | 백필드 지형이 짝수면 HP+2, 홀수면 AP+2, 꽉차면 AP/HP +1 상태를 부여합니다 | passive | 백필드 지형 수 짝수/홀수/가득 참 | ∅ | all_allies | modify_stats | even=hp+2;odd=ap+2;full=ap+1;hp=+1 | while_on_field | medium | 오오라 능력; 자신 제외 아군, 4차 강화 카드 제외

### X07274 | 디멘션페어리 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 연합공격 / AP 1이상으로 공격시, 아군 필드내 자신과 동일한 능력의 유닛수만큼 AP에추가데미지. / 오오라 능력 / - 자신을 제외한 아군 유닛에게 영향을 미칩니다. / - 백필드 지형이 짝수면 HP+2, 홀수면 AP+2, 꽉차면 AP/HP +1 상태를 부여합니다. / - 오오라 능력은 4차 강화 카드에 영향을 주지 못합니다.
- 특수기술: 연합공격
- 현재 줄(검토 대상):
  - r1 | AP 1이상으로 공격시, 아군 필드내 자신과 동일한 능력의 유닛수만큼 AP에추가데미지 | on_attack | AP ≥ 1 | ∅ | opponent | add_bonus_damage | count=동일 능력 아군 필드 유닛 수 | this_attack | high | 연합공격
  - r2 | 백필드 지형이 짝수면 HP+2, 홀수면 AP+2, 꽉차면 AP/HP +1 상태를 부여합니다 | passive | 백필드 지형 수 짝수/홀수/가득 참 | ∅ | all_allies | modify_stats | even=hp+2;odd=ap+2;full=ap+1;hp=+1 | while_on_field | medium | 오오라 능력; 자신 제외 아군, 4차 강화 카드 제외

### X07275 | 집시퀸 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 무기봉쇄 / AP1 이상으로 공격시 상대가 장비면 상대는 AP,DP=0 이 된다. / 오오라 능력 / - 자신을 제외한 아군 유닛에게 영향을 미칩니다. / - 백필드 지형이 짝수면 HP+2, 홀수면 AP+2, 꽉차면 AP/HP +1 상태를 부여합니다. / - 오오라 능력은 4차 강화 카드에 영향을 주지 못합니다.
- 특수기술: 무기봉쇄
- 현재 줄(검토 대상):
  - r1 | AP1 이상으로 공격시 상대가 장비면 상대는 AP,DP=0 이 된다 | on_attack | AP ≥ 1; 상대가 장비 종족 | ∅ | opponent | set_stats | ap=0;dp=0 | this_attack | high | 무기봉쇄
  - r2 | 백필드 지형이 짝수면 HP+2, 홀수면 AP+2, 꽉차면 AP/HP +1 상태를 부여합니다 | passive | 백필드 지형 수 짝수/홀수/가득 참 | ∅ | all_allies | modify_stats | even=hp+2;odd=ap+2;full=ap+1;hp=+1 | while_on_field | medium | 오오라 능력; 자신 제외 아군, 4차 강화 카드 제외

### X07276 | 클리프홀더 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 분기공격 / AP1이상으로 공격시, 상대 유닛이 DP1이상이면, AP+2/HP+1 / 오오라 능력 / - 자신을 제외한 아군 유닛에게 영향을 미칩니다. / - 백필드 지형이 짝수면 HP+2, 홀수면 AP+2, 꽉차면 AP/HP +1 상태를 부여합니다. / - 오오라 능력은 4차 강화 카드에 영향을 주지 못합니다.
- 특수기술: 분기공격
- 현재 줄(검토 대상):
  - r1 | AP1이상으로 공격시, 상대 유닛이 DP1이상이면, AP+2/HP+1 | on_attack | AP ≥ 1; 상대 DP ≥ 1 | ∅ | self | modify_stats | ap=+2;hp=+1 | this_attack | high | 분기공격; 자신에게 적용되는 전투 중 수치 변화
  - r2 | 백필드 지형이 짝수면 HP+2, 홀수면 AP+2, 꽉차면 AP/HP +1 상태를 부여합니다 | passive | 백필드 지형 수 짝수/홀수/가득 참 | ∅ | all_allies | modify_stats | even=hp+2;odd=ap+2;full=ap+1;hp=+1 | while_on_field | medium | 오오라 능력; 자신 제외 아군, 4차 강화 카드 제외

### X07277 | 샤인프리스트 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 소울트렌스 / AP1이상으로 공격시, 상대 유닛의 무소울 수만큼 AP를 더해서 공격. / 오오라 능력 / - 자신을 제외한 아군 유닛에게 영향을 미칩니다. / - 백필드 지형이 짝수면 HP+2, 홀수면 AP+2, 꽉차면 AP/HP +1 상태를 부여합니다. / - 오오라 능력은 4차 강화 카드에 영향을 주지 못합니다.
- 특수기술: 소울트렌스
- 현재 줄(검토 대상):
  - r1 | AP1이상으로 공격시, 상대 유닛의 무소울 수만큼 AP를 더해서 공격 | on_attack | AP ≥ 1 | ∅ | self | set_attack_power | AP+상대 유닛 무소울 수 | this_attack | high | 소울트렌스
  - r2 | 백필드 지형이 짝수면 HP+2, 홀수면 AP+2, 꽉차면 AP/HP +1 상태를 부여합니다 | passive | 백필드 지형 수 짝수/홀수/가득 참 | ∅ | all_allies | modify_stats | even=hp+2;odd=ap+2;full=ap+1;hp=+1 | while_on_field | medium | 오오라 능력; 자신 제외 아군, 4차 강화 카드 제외

### X07278 | 포레스히어로 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 탈피공격 : AP 1이상 공격시 자신의 DP=0, 감소된 DP수치+1만큼 HP 증가. / 소환시 히어로 상태 영구 부여 소환. / 히어로 상태 : 아군 생성 유소울이 히어로 상태유닛과 동일 속성의 유소울만 생성하면, 생성 유소울수에 따라 공체 증가. / (1~5:AP+1, 6~10:HP+1, 11~15:AP/HP+1, 16:AP/DP/HP+1, 17:AP+2,DP/HP+1, 18:AP/DP+2,HP+1, 19:AP/DP/HP+2...순으로 증가)
- 특수기술: 탈피공격
- 현재 줄(검토 대상):
  - r1 | AP 1이상 공격시 자신의 DP=0 | on_attack | AP ≥ 1 | ∅ | self | set_stats | dp=0 | this_attack | high | 탈피공격
  - r2 | 감소된 DP수치+1만큼 HP 증가 | on_attack | AP ≥ 1 | ∅ | self | modify_stats | hp=+(감소된 DP 수치+1) | this_attack | medium | 탈피공격
  - r3 | 소환시 히어로 상태 영구 부여 소환 | on_summon | ∅ | ∅ | self | apply_status | status=히어로 | permanent | high | 히어로 상태 설명
  - r4 | 아군 생성 유소울이 히어로 상태유닛과 동일 속성의 유소울만 생성하면, 생성 유소울수에 따라 공체 증가 | on_status_start | 히어로 상태; 생성 유소울이 모두 동일 속성 | ∅ | self | modify_stats | 유소울 수 구간별 AP/HP 증가; 상세 단계 note 참조 | permanent | medium | 1~5 AP+1; 6~10 HP+1; 11~15 AP/HP+1; 이후 단계별 증가
