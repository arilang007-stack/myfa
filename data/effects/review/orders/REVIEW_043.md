# REVIEW_043 — 효과 32개 재검수 (X01675 ~ X01771, 종류: 아이템)

이 작업은 **이미 만들어진 효과 표를 원문과 다시 대조해 틀린 곳을 찾는 일**이다. 새로 분류하는 일이 아니다. 이전 맥락은 없다고 생각하고 아래 순서를 **번호대로** 따른다.

## 순서
1. **`data/effects/review/REVIEW_RULES.md`를 끝까지 읽는다.** 판정 기준·오류 유형·출력 형식이 거기 있다. (읽지 않고 시작하면 결과를 쓸 수 없다.)
2. **`data/effects/orders/LITE_RULES.md`를 끝까지 읽는다.** 허용 값(trigger/target/operation/duration)과 확정 규칙이 거기 있다.
3. 이 파일 아래의 ID 블록을 **위에서부터 하나씩** 읽는다. 블록마다 REVIEW_RULES 3장의 순서(원문 조각 나누기 → 조각마다 대응 줄 찾기 → 줄 점검 → 판정)를 **실제로 수행**한다. 코드·키워드 검색으로 자동 판정하지 않는다.
4. ID마다 판정 한 줄을 `data/effects/review/results/REVIEW_043_verdict.csv`에 쓴다 (OK / FIX / ASK).
5. FIX인 ID는 **그 ID의 줄 전체를 고친 버전**으로 `data/effects/review/results/REVIEW_043_fixrows.csv`에 쓴다 (12열 표준 형식, REVIEW_RULES 6장).
6. 제출 전에 REVIEW_RULES 8장의 자체 점검을 한다.
7. `data/effects/PROGRESS.md` 맨 아래에 한 줄 추가하고, 작업 브랜치 `chatgpt-workspace`에만 저장한다(`main`은 읽기 전용). 그다음 **멈추고** 보고한다. 다음 주문서는 사용자가 지시할 때만 시작한다.

- 결과 파일 1: `data/effects/review/results/REVIEW_043_verdict.csv`
- 결과 파일 2: `data/effects/review/results/REVIEW_043_fixrows.csv` (FIX가 하나도 없으면 헤더만 있는 파일)
- 보고 형식(한 줄): `REVIEW_043 완료. ID 32/32, OK a / FIX b / ASK c, 불확실: X0….`
- 이 파일에 있는 ID만 다룬다. 다른 ID·다른 파일의 내용을 가져와 섞지 않는다.

## 줄 표기법
현재 줄은 `r번호 | source_span | trigger | condition | cost | target | operation | value | duration | confidence | note` 순서다. `∅`는 빈칸이다. 원문의 `/`는 카드 위 줄바꿈 자리이므로 문장을 이어서 읽는다.

---

### X01675 | 나무술통 | 아이템 | 카드 1장
- 효과문: 0 / 0 / +1 +20% / ※ 드루이드 소속유닛 장착 / 시 하향,고정기호 영구제거 / 후 클랜상태 3턴 부여
- 능력_규칙설명: ◈ 아이템빌드업 : 장착시 하향, 고정 기호를 영구 제거 후 클랜상태 3턴 부여. / ★ 클랜상태 : 아군 필드, 핸드 유닛 중 자신과 같은 소속의 유닛 수에 따라 공방체 증가 (자신도 숫자에 포함). / 유닛1 : AP+1. / 유닛2 : AP+1, HP+1. / 유닛3 : AP+1, DP+1, HP+1. / 유닛4 : AP+2, DP+1, HP+1. / 유닛5 : AP+2, DP+1, HP+2. / 유닛6 : AP+2, DP+2, HP+2. / 유닛7 : AP+3, DP+2, HP+2. / 유닛8 : AP+3, DP+2, HP+3. / 유닛9 : AP+3, DP+3, HP+3. / 유닛10 : AP+4, DP+3, HP+3.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 0 / 0 / +1 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=0;dp=0;hp=+1 | while_equipped | high | ∅
  - r2 | +20% | passive | ∅ | ∅ | equipped_unit | modify_coin | coin_rate=+20% | while_equipped | high | ∅
  - r3 | 하향,고정기호 영구제거 | on_equip | 드루이드 소속 유닛 장착 | ∅ | equipped_unit | remove_symbol | symbol=하향,고정 | permanent | medium | 아이템빌드업; 드루이드 소속 유닛 장착 조건
  - r4 | 클랜상태 3턴 부여 | on_equip | 드루이드 소속 유닛 장착 | ∅ | equipped_unit | apply_status | status=클랜상태 | n_turns:3 | medium | 아이템빌드업

### X01678 | 태양신의방패 | 아이템 | 카드 1장
- 효과문: 0 / =3 / 0 +5%
- 능력_규칙설명: ☆ 상성효과 : 태양신의방패 장착시 : 태양의정령N _ AP/HP+2, HC+2. / ☆ 상성카드 : 태양의정령N.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | =3 | passive | ∅ | ∅ | equipped_unit | set_stats | dp=3 | while_equipped | high | ∅
  - r2 | +5% | passive | ∅ | ∅ | equipped_unit | modify_coin | coin_rate=+5% | while_equipped | high | ∅
  - r3 | AP/HP+2, HC+2 | passive | 상성카드=태양의정령N; 태양신의방패 장착 | ∅ | equipped_unit | modify_stats | ap=+2;hp=+2 | while_equipped | medium | HC+2는 별도 미확정
  - r4 | HC+2 | passive | 상성카드=태양의정령N; 태양신의방패 장착 | ∅ | equipped_unit | modify_coin | hp_coin=+2 | while_equipped | medium | HC 의미 미확정; C/AC/DC/HC=코인 계열(사용자 확인 12-10)
  - r5 | 상성카드 : 태양의정령N | passive | 상성카드=태양의정령N | ∅ | equipped_unit | none | ∅ | instant | high | 기간정리1210:R4b

### X01687 | 불의오카리나 | 아이템 | 카드 1장
- 효과문: +1 / 0 / +2 +5%
- 능력_규칙설명: ☆ 상성효과 : 불의오카리나 장착시 : 카오틱비스트N _ AP/HP+2, AC+1. / ☆ 상성카드 : 카오틱비스트N.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +1 / 0 / +2 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+1;dp=0;hp=+2 | while_equipped | high | ∅
  - r2 | +5% | passive | ∅ | ∅ | equipped_unit | modify_coin | coin_rate=+5% | while_equipped | high | ∅
  - r3 | 카오틱비스트N _ AP/HP+2, AC+1 | passive | 상성카드=카오틱비스트N; 불의오카리나 장착 | ∅ | equipped_unit | modify_stats | ap=+2;hp=+2 | while_equipped | medium | AC+1 의미 미확정
  - r4 | AC+1 | passive | 상성카드=카오틱비스트N; 불의오카리나 장착 | ∅ | equipped_unit | modify_coin | ap_coin=+1 | while_equipped | medium | AC 의미 미확정; C/AC/DC/HC=코인 계열(사용자 확인 12-10)
  - r5 | 상성카드 : 카오틱비스트N | passive | 상성카드=카오틱비스트N | ∅ | equipped_unit | none | ∅ | instant | high | 기간정리1210:R4b

### X01691 | 스타푸룻 | 아이템 | 카드 1장
- 효과문: =4 / 0 / +1
- 능력_규칙설명: ☆ 상성효과 : 스타푸룻 장착시 : 블레이드호크N _ HP+3, AC+1. / ☆ 상성카드 : 블레이드호크N.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | =4 | passive | ∅ | ∅ | equipped_unit | set_stats | ap=4 | while_equipped | high | ∅
  - r2 | +1 | passive | ∅ | ∅ | equipped_unit | modify_stats | hp=+1 | while_equipped | high | ∅
  - r3 | 블레이드호크N _ HP+3, AC+1 | passive | 상성카드=블레이드호크N; 스타푸룻 장착 | ∅ | equipped_unit | modify_stats | hp=+3 | while_equipped | medium | AC+1 의미 미확정
  - r4 | AC+1 | passive | 상성카드=블레이드호크N; 스타푸룻 장착 | ∅ | equipped_unit | modify_coin | ap_coin=+1 | while_equipped | medium | AC 의미 미확정; C/AC/DC/HC=코인 계열(사용자 확인 12-10)
  - r5 | 상성카드 : 블레이드호크N | passive | 상성카드=블레이드호크N | ∅ | equipped_unit | none | ∅ | instant | high | 기간정리1210:R4b

### X01692 | 죽음의열매 | 아이템 | 카드 1장
- 효과문: +2 / =1 / 0 / 강한공포기술부여
- 능력_규칙설명: 강한공포 : 자신보다 낮거나 같은 레벨을 공격시 AP+2. / ☆ 상성효과 : 죽음의열매 장착시 : 블랙유니콘N _ AP+2, HP+3, HC+1. / ☆ 상성카드 : 블랙유니콘N.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +2 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+2 | while_equipped | high | ∅
  - r2 | =1 | passive | ∅ | ∅ | equipped_unit | set_stats | dp=1 | while_equipped | high | ∅
  - r3 | 강한공포기술부여 | passive | ∅ | ∅ | equipped_unit | grant_skill | skill=강한공포 | while_equipped | high | ∅
  - r4 | 자신보다 낮거나 같은 레벨을 공격시 AP+2 | on_attack | 상대 레벨 ≤ 자신 레벨 | ∅ | opponent | add_bonus_damage | 2 | this_attack | medium | 강한공포는 추가 데미지로 해석
  - r5 | 블랙유니콘N _ AP+2, HP+3, HC+1 | passive | 상성카드=블랙유니콘N; 죽음의열매 장착 | ∅ | equipped_unit | modify_stats | ap=+2;hp=+3 | while_equipped | medium | HC+1 의미 미확정
  - r6 | HC+1 | passive | 상성카드=블랙유니콘N; 죽음의열매 장착 | ∅ | equipped_unit | modify_coin | hp_coin=+1 | while_equipped | medium | HC 의미 미확정; C/AC/DC/HC=코인 계열(사용자 확인 12-10)
  - r7 | 상성카드 : 블랙유니콘N | passive | 상성카드=블랙유니콘N | ∅ | equipped_unit | none | ∅ | instant | high | 기간정리1210:R4b

### X01693 | 플레임로드 | 아이템 | 카드 1장
- 효과문: 0 / =2 / +1 / 용맹공격기술부여
- 능력_규칙설명: 용맹공격 / 자신보다 높거나 같은 레벨을 공격시 자신의 AP+1. / 상성카드 : 로포칼레
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | =2 | passive | ∅ | ∅ | equipped_unit | set_stats | dp=2 | while_equipped | high | ∅
  - r2 | +1 | passive | ∅ | ∅ | equipped_unit | modify_stats | hp=+1 | while_equipped | high | ∅
  - r3 | 용맹공격기술부여 | passive | ∅ | ∅ | equipped_unit | grant_skill | skill=용맹공격 | while_equipped | high | ∅
  - r4 | 자신보다 높거나 같은 레벨을 공격시 자신의 AP+1 | on_attack | 상대 레벨 ≥ 자신 레벨 | ∅ | opponent | add_bonus_damage | 1 | this_attack | medium | 용맹공격은 추가 데미지
  - r5 | 상성카드 : 로포칼레 | passive | 상성카드=로포칼레 | ∅ | equipped_unit | none | ∅ | instant | medium | 상성카드명만 있고 수치 효과는 원문에 없음; 기간정리1210:R4b

### X01708 | 블러디크라운 | 아이템 | 카드 1장
- 효과문: +1 / =0 / +2 / 흡혈공격기술부여
- 능력_규칙설명: 흡혈공격 / AP1 이상으로 공격시 상대에게 준 HP 데미지의 50%를(올림) 자신의 HP에 더한다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +1 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+1 | while_equipped | high | ∅
  - r2 | =0 | passive | ∅ | ∅ | equipped_unit | set_stats | dp=0 | while_equipped | high | ∅
  - r3 | +2 | passive | ∅ | ∅ | equipped_unit | modify_stats | hp=+2 | while_equipped | high | ∅
  - r4 | 흡혈공격기술부여 | passive | ∅ | ∅ | equipped_unit | grant_skill | skill=흡혈공격 | while_equipped | high | ∅
  - r5 | AP1 이상으로 공격시 상대에게 준 HP 데미지의 50%를(올림) 자신의 HP에 더한다 | on_attack | AP ≥ 1; 상대에게 준 HP 데미지 | ∅ | self | modify_stats | hp=+(준 HP 데미지의 50%, 올림) | this_attack | medium | 흡혈 회복량은 전투 중 임시 증가로 기록

### X01709 | 아쿠아실드 | 아이템 | 카드 1장
- 효과문: 0 / +2 / +1 / 주문봉쇄기술부여
- 능력_규칙설명: 주문봉쇄 : AP1 이상으로 공격시 상대가 마법이면 상대는 AP,DP=0 이 된다. / ☆ 상성효과 : HP+3, AC-1. / ☆ 상성카드 : 그레이엄.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 0 / +2 / +1 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=0;dp=+2;hp=+1 | while_equipped | high | ∅
  - r2 | 주문봉쇄기술부여 | passive | ∅ | ∅ | equipped_unit | grant_skill | skill=주문봉쇄 | while_equipped | high | ∅
  - r3 | AP1 이상으로 공격시 상대가 마법이면 상대는 AP,DP=0 이 된다 | on_attack | AP ≥ 1; 상대가 마법 | ∅ | opponent | set_stats | ap=0;dp=0 | n_turns:1 | high | ∅
  - r4 | HP+3 | passive | 상성카드=그레이엄 | ∅ | equipped_unit | modify_stats | hp=+3 | while_equipped | medium | ∅
  - r5 | AC-1 | passive | 상성카드=그레이엄 | ∅ | equipped_unit | modify_coin | ap_coin=-1 | while_equipped | medium | AC 의미 미확정; C/AC/DC/HC=코인 계열(사용자 확인 12-10)
  - r6 | 상성카드 : 그레이엄 | passive | 상성카드=그레이엄 | ∅ | equipped_unit | none | ∅ | instant | high | 기간정리1210:R4b

### X01714 | 오드아이볼 | 아이템 | 카드 1장
- 효과문: +2 / 0 / 0 +5% / 방어무시기술부여
- 능력_규칙설명: 방어무시 : 상대의 DP를 무시하고 HP를 직접공격한다. / ☆ 상성효과 : AP/HP+2. / ☆ 상성카드 : 쥬니스.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +2 / 0 / 0 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+2;dp=0;hp=0 | while_equipped | high | ∅
  - r2 | +5% | passive | ∅ | ∅ | equipped_unit | modify_coin | coin_rate=+5% | while_equipped | high | ∅
  - r3 | 방어무시기술부여 | passive | ∅ | ∅ | equipped_unit | grant_skill | skill=방어무시 | while_equipped | high | ∅
  - r4 | 상대의 DP를 무시하고 HP를 직접공격한다 | on_attack | ∅ | ∅ | opponent | ignore_dp | ∅ | this_attack | high | ∅
  - r5 | AP/HP+2 | passive | 상성카드=쥬니스 | ∅ | equipped_unit | modify_stats | ap=+2;hp=+2 | while_equipped | medium | ∅
  - r6 | 상성카드 : 쥬니스 | passive | 상성카드=쥬니스 | ∅ | equipped_unit | none | ∅ | instant | high | 기간정리1210:R4b

### X01721 | 헬라왕의검 | 아이템 | 카드 1장
- 효과문: +2 / +2 / -1 / 방어이용기술부여
- 능력_규칙설명: ★ 방어이용 : AP1 이상으로 공격시 상대의 DP를 자신의 AP에 더해 HP를 직접 공격한다. / ☆ 상성효과 : HC-1. / ☆ 상성카드 : 불멸의왕.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +2 / +2 / -1 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+2;dp=+2;hp=-1 | while_equipped | high | ∅
  - r2 | 방어이용기술부여 | passive | ∅ | ∅ | equipped_unit | grant_skill | skill=방어이용 | while_equipped | high | ∅
  - r3 | 상대의 DP를 자신의 AP에 더해 | on_attack | AP ≥ 1 | ∅ | self | set_attack_power | AP+상대DP | this_attack | high | ∅
  - r4 | HP를 직접 공격한다 | on_attack | AP ≥ 1 | ∅ | opponent | ignore_dp | ∅ | this_attack | high | ∅
  - r5 | HC-1 | passive | 상성카드=불멸의왕 | ∅ | equipped_unit | modify_coin | hp_coin=-1 | while_equipped | medium | HC 의미 미확정; C/AC/DC/HC=코인 계열(사용자 확인 12-10)
  - r6 | 상성카드 : 불멸의왕 | passive | 상성카드=불멸의왕 | ∅ | equipped_unit | none | ∅ | instant | high | 기간정리1210:R4b

### X01725 | 트라이던트 | 아이템 | 카드 1장
- 효과문: 0 / 0 / +3 / 치명공격기술부여
- 능력_규칙설명: 치명공격 : AP1 이상으로 공격시 상대의 HP=1. / ☆ 상성효과 : AP+1. / ☆ 상성카드 : 돌격창병, 엘리펀트창병, 기마창병, 스피어맨, 게이트키퍼, 갈란드, 챔피언.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 0 / 0 / +3 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=0;dp=0;hp=+3 | while_equipped | high | ∅
  - r2 | 치명공격기술부여 | passive | ∅ | ∅ | equipped_unit | grant_skill | skill=치명공격 | while_equipped | high | ∅
  - r3 | AP1 이상으로 공격시 상대의 HP=1 | on_attack | AP ≥ 1 | ∅ | opponent | set_stats | hp=1 | n_turns:1 | high | ∅
  - r4 | AP+1 | passive | 상성카드=돌격창병, 엘리펀트창병, 기마창병, 스피어맨, 게이트키퍼, 갈란드, 챔피언 | ∅ | equipped_unit | modify_stats | ap=+1 | while_equipped | medium | 상성 대상 카드 목록
  - r5 | 상성카드 : 돌격창병, 엘리펀트창병, 기마창병, 스피어맨, 게이트키퍼, 갈란드, 챔피언 | passive | ∅ | ∅ | equipped_unit | none | ∅ | instant | high | 기간정리1210:R4b

### X01726 | 아라베스크혼 | 아이템 | 카드 1장
- 효과문: 0 / 0 / +2 +10% / 돌진공격기술부여
- 능력_규칙설명: 돌진공격 : 상대를 공격시 자신의 AP에 DP를 더해 공격. / ☆ 상성효과 : HP+1. / ☆ 상성카드 : 아라베스크, 록바르, 모래가재. / ☆ 상성효과 : DP+1. +10% / ☆ 상성카드 : 모래지네, 모래사자.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 0 / 0 / +2 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=0;dp=0;hp=+2 | while_equipped | high | ∅
  - r2 | +10% | passive | ∅ | ∅ | equipped_unit | modify_coin | coin_rate=+10% | while_equipped | high | ∅
  - r3 | 돌진공격기술부여 | passive | ∅ | ∅ | equipped_unit | grant_skill | skill=돌진공격 | while_equipped | high | ∅
  - r4 | 상대를 공격시 자신의 AP에 DP를 더해 공격 | on_attack | ∅ | ∅ | self | set_attack_power | AP+DP | this_attack | high | ∅
  - r5 | HP+1. | passive | 상성카드=아라베스크, 록바르, 모래가재 | ∅ | equipped_unit | modify_stats | hp=+1 | while_equipped | high | ∅
  - r6 | DP+1 | passive | 상성카드=모래지네, 모래사자 | ∅ | equipped_unit | modify_stats | dp=+1 | while_equipped | high | ∅
  - r7 | +10% / ☆ 상성카드 : 모래지네, 모래사자. | passive | 상성카드=모래지네, 모래사자 | ∅ | equipped_unit | modify_coin | coin_rate=+10% | while_equipped | medium | 상성 조건부 +10%
  - r8 | 상성카드 : 아라베스크, 록바르, 모래가재 | passive | 상성카드=아라베스크, 록바르, 모래가재 | ∅ | equipped_unit | none | ∅ | instant | high | 기간정리1210:R4b
  - r9 | 상성카드 : 모래지네, 모래사자 | passive | 상성카드=모래지네, 모래사자 | ∅ | equipped_unit | none | ∅ | instant | high | 기간정리1210:R4b

### X01731 | 폭스트롯실드 | 아이템 | 카드 1장
- 효과문: +3 / +1 / 0 / 조롱공격기술부여
- 능력_규칙설명: ★ 조롱공격 : AP1 이상으로 공격시 상대의 HP=1, 감소한 HP가 AP에 더해진다. / ☆ 상성효과 : 멀리보는로이에게 HP+3, +10%의 효과를 줍니다. / ☆ 상성카드 : 멀리보는로이.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +3 / +1 / 0 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+3;dp=+1;hp=0 | while_equipped | high | ∅
  - r2 | 조롱공격기술부여 | passive | ∅ | ∅ | equipped_unit | grant_skill | skill=조롱공격 | while_equipped | high | ∅
  - r3 | AP1 이상으로 공격시 상대의 HP=1 | on_attack | AP ≥ 1 | ∅ | opponent | set_stats | hp=1 | n_turns:1 | high | ∅
  - r4 | 감소한 HP가 AP에 더해진다 | on_attack | AP ≥ 1; 조롱공격으로 HP 감소 | ∅ | opponent | add_bonus_damage | 감소한 HP | this_attack | medium | 감소 HP만큼 추가 데미지
  - r5 | 멀리보는로이에게 HP+3 | passive | 상성카드=멀리보는로이 | ∅ | equipped_unit | modify_stats | hp=+3 | while_equipped | high | ∅
  - r6 | +10% | passive | 상성카드=멀리보는로이 | ∅ | equipped_unit | modify_coin | coin_rate=+10% | while_equipped | low | 원문은 +10%만 표기되어 코인확률 증가로 해석한 잠정 분류
  - r7 | 상성카드 : 멀리보는로이 | passive | ∅ | ∅ | equipped_unit | none | ∅ | instant | high | 기간정리1210:R4b

### X01735 | 황금알 | 아이템 | 카드 1장
- 효과문: 0 / 0 / +1 / 황금화기술부여
- 능력_규칙설명: 황금화 / 자신 파괴시 적 필드 유닛 이미지를 황금알 카드 이미지로 교체한다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 0 / 0 / +1 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=0;dp=0;hp=+1 | while_equipped | high | ∅
  - r2 | 황금화기술부여 | passive | ∅ | ∅ | equipped_unit | grant_skill | skill=황금화 | while_equipped | high | ∅
  - r3 | 자신 파괴시 적 필드 유닛 이미지를 황금알 카드 이미지로 교체한다 | on_destroy | 자신 파괴 | ∅ | all_enemies | transform_card | image=황금알 | instant | medium | 유닛의 이미지 교체로 기술되어 카드 데이터 자체 변환인지는 미확정

### X01743 | 데스코덱 | 아이템 | 카드 1장
- 효과문: +1 / 0 / +1 / 저주공격/짝수저주
- 능력_규칙설명: 저주공격 / AP1 이상으로 공격시 상대 AP-2 , DP-2 / 짝수저주 / 방어시 적군 AP가 짝수면 데미지를 받지 않는다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +1 / 0 / +1 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+1;dp=0;hp=+1 | while_equipped | high | ∅
  - r2 | 저주공격 | passive | ∅ | ∅ | equipped_unit | grant_skill | skill=저주공격 | while_equipped | high | ∅
  - r3 | AP1 이상으로 공격시 상대 AP-2 , DP-2 | on_attack | AP ≥ 1 | ∅ | opponent | modify_stats | ap=-2;dp=-2 | n_turns:1 | high | ∅
  - r4 | 짝수저주 | passive | ∅ | ∅ | equipped_unit | grant_skill | skill=짝수저주 | while_equipped | high | ∅
  - r5 | 방어시 적군 AP가 짝수면 데미지를 받지 않는다 | on_defend | 적군 AP가 짝수 | ∅ | self | reduce_damage_taken | damage=0 | this_attack | medium | 조건 충족 시 받는 피해를 0으로 처리

### X01744 | 플레어플래그 | 아이템 | 카드 1장
- 효과문: +1 / +1 / +1 / 방어이용/코인플레어
- 능력_규칙설명: 방어이용 / AP1 이상으로 공격시 상대의 DP를 자신의 AP에 더해 HP를 직접 공격한다. / 코인플레어 / 방어시 적군 유닛 코인 수로 적 전투 유닛 제외 적 전체 데미지를 입힌다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +1 / +1 / +1 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+1;dp=+1;hp=+1 | while_equipped | high | ∅
  - r2 | 방어이용 | passive | ∅ | ∅ | equipped_unit | grant_skill | skill=방어이용 | while_equipped | high | ∅
  - r3 | 상대의 DP를 자신의 AP에 더해 | on_attack | AP ≥ 1 | ∅ | self | set_attack_power | AP+상대DP | this_attack | high | ∅
  - r4 | HP를 직접 공격한다 | on_attack | AP ≥ 1 | ∅ | opponent | ignore_dp | ∅ | this_attack | high | ∅
  - r5 | 코인플레어 | passive | ∅ | ∅ | equipped_unit | grant_skill | skill=코인플레어 | while_equipped | high | ∅
  - r6 | 방어시 적군 유닛 코인 수로 적 전투 유닛 제외 적 전체 데미지를 입힌다 | on_defend | 방어시; 적 전투 유닛 제외 | ∅ | all_enemies | deal_damage | damage=적군 유닛 코인 수 | this_attack | medium | 적 전투 유닛은 대상에서 제외

### X01745 | 리플링큐브 | 아이템 | 카드 1장
- 효과문: +1 / +1 / +1 +5% / 방어무시/기술흡수
- 능력_규칙설명: 방어무시 / 상대의 DP를 무시하고 HP를 직접공격한다. / 기술흡수 / 방어시 적 필드 특수능력 보유 유니트수만큼 AP/HP 증가한다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +1 / +1 / +1 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+1;dp=+1;hp=+1 | while_equipped | high | ∅
  - r2 | +5% | passive | ∅ | ∅ | equipped_unit | modify_coin | coin_rate=+5% | while_equipped | high | ∅
  - r3 | 방어무시 | passive | ∅ | ∅ | equipped_unit | grant_skill | skill=방어무시 | while_equipped | high | ∅
  - r4 | 상대의 DP를 무시하고 HP를 직접공격한다 | on_attack | ∅ | ∅ | opponent | ignore_dp | ∅ | this_attack | high | ∅
  - r5 | 기술흡수 | passive | ∅ | ∅ | equipped_unit | grant_skill | skill=기술흡수 | while_equipped | high | ∅
  - r6 | 방어시 적 필드 특수능력 보유 유니트수만큼 AP/HP 증가한다 | on_defend | 적 필드 특수능력 보유 유닛 수 | ∅ | self | modify_stats | ap=+특수능력 보유 유닛 수;hp=+특수능력 보유 유닛 수 | this_attack | medium | 방어 중 임시 능력치 증가

### X01746 | 녹수정목상 | 아이템 | 카드 1장
- 효과문: +1 / 0 / +3 +10% / 재생능력/포레스트리젠
- 능력_규칙설명: 재생능력 / 공격시 자신의 HP+1. / 포레스트리젠 / 방어시 아군 유닛 자신의 코인 뜬 수만큼 HP가 증가한다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +1 / 0 / +3 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+1;dp=0;hp=+3 | while_equipped | high | ∅
  - r2 | +10% | passive | ∅ | ∅ | equipped_unit | modify_coin | coin_rate=+10% | while_equipped | high | ∅
  - r3 | 재생능력 | passive | ∅ | ∅ | equipped_unit | grant_skill | skill=재생능력 | while_equipped | high | ∅
  - r4 | 공격시 자신의 HP+1 | on_attack | ∅ | ∅ | self | modify_stats | hp=+1 | this_attack | high | ∅
  - r5 | 포레스트리젠 | passive | ∅ | ∅ | equipped_unit | grant_skill | skill=포레스트리젠 | while_equipped | high | ∅
  - r6 | 방어시 아군 유닛 자신의 코인 뜬 수만큼 HP가 증가한다 | on_defend | 자신의 코인 뜬 수 | ∅ | self | modify_stats | hp=+자신의 코인 뜬 수 | this_attack | medium | 방어 중 임시 HP 증가

### X01747 | 아너버클러 | 아이템 | 카드 1장
- 효과문: +2 / 0 / +2 / 돌진공격/네이밍디펜스
- 능력_규칙설명: 돌진공격 / 상대를 공격시 자신의 AP에 DP를 더해 공격. / 네이밍디펜스 / 방어시 적군 유닛 이름수가 자신의 DP가 된다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +2 / 0 / +2 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+2;dp=0;hp=+2 | while_equipped | high | ∅
  - r2 | 돌진공격 | passive | ∅ | ∅ | equipped_unit | grant_skill | skill=돌진공격 | while_equipped | high | ∅
  - r3 | 상대를 공격시 자신의 AP에 DP를 더해 공격 | on_attack | ∅ | ∅ | self | set_attack_power | AP+DP | this_attack | high | ∅
  - r4 | 네이밍디펜스 | passive | ∅ | ∅ | equipped_unit | grant_skill | skill=네이밍디펜스 | while_equipped | high | ∅
  - r5 | 방어시 적군 유닛 이름수가 자신의 DP가 된다 | on_defend | 적군 유닛 이름수 | ∅ | self | set_stats | dp=적군 유닛 이름수 | this_attack | medium | 방어 중 DP를 이름수로 설정

### X01748 | 어스포실 | 아이템 | 카드 1장
- 효과문: +1 / =1 / +2 / 석화공격/레벨링프레셔
- 능력_규칙설명: 석화공격 / AP1 이상으로 공격시 상대는 AP=0, DP+1. / 레벨링프레셔(방어기술) / 자신 레벨이 적군보다 높을 경우 해당 레벨 차이만큼 데미지를 덜 받는다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +1 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+1 | while_equipped | high | ∅
  - r2 | +2 | passive | ∅ | ∅ | equipped_unit | modify_stats | hp=+2 | while_equipped | high | ∅
  - r3 | =1 | passive | ∅ | ∅ | equipped_unit | set_stats | dp=1 | while_equipped | high | ∅
  - r4 | 석화공격 | passive | ∅ | ∅ | equipped_unit | grant_skill | skill=석화공격 | while_equipped | high | ∅
  - r5 | AP=0 | on_attack | AP ≥ 1 | ∅ | opponent | set_stats | ap=0 | n_turns:1 | medium | DP 증가는 별도 행
  - r6 | DP+1 | on_attack | AP ≥ 1 | ∅ | opponent | modify_stats | dp=+1 | n_turns:1 | medium | AP 설정과 DP 증가는 별도 행
  - r7 | 레벨링프레셔 | passive | ∅ | ∅ | equipped_unit | grant_skill | skill=레벨링프레셔 | while_equipped | high | ∅
  - r8 | 자신 레벨이 적군보다 높을 경우 해당 레벨 차이만큼 데미지를 덜 받는다 | on_defend | 자신 레벨 > 적군 레벨 | ∅ | self | reduce_damage_taken | damage=자신 레벨-적군 레벨 | this_attack | medium | 방어 중 피해 감소

### X01749 | 천상의악보 | 아이템 | 카드 1장
- 효과문: 0 / 0 / +3 / 솔버스트/홀리오오라
- 능력_규칙설명: 솔버스트 / 준비턴에 남은 무소울만큼 자신의 AP에 더하여 공격한다. / 홀리오오라 / 방어시 적군 유닛의 AP가 자신 방/체 합 1/2 이하(내림)일경우에는 데미지를 입지 않는다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 0 / 0 / +3 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=0;dp=0;hp=+3 | while_equipped | high | ∅
  - r2 | 솔버스트 | passive | ∅ | ∅ | equipped_unit | grant_skill | skill=솔버스트 | while_equipped | high | ∅
  - r3 | 준비턴에 남은 무소울만큼 자신의 AP에 더하여 공격 | on_attack | 준비턴에 남은 무소울 수 | ∅ | self | set_attack_power | AP+준비턴에 남은 무소울 | this_attack | high | ∅
  - r4 | 홀리오오라 | passive | ∅ | ∅ | equipped_unit | grant_skill | skill=홀리오오라 | while_equipped | high | ∅
  - r5 | 방어시 적군 유닛의 AP가 자신 방/체 합 1/2 이하(내림)일경우에는 데미지를 입지 않는다 | on_defend | 적군 AP ≤ floor((자신 DP+HP)/2) | ∅ | self | reduce_damage_taken | damage=0 | this_attack | medium | 조건 충족 시 받는 피해를 0으로 처리

### X01751 | 마그마윅 | 아이템 | 카드 1장
- 효과문: +2 / +1 / +1 / 광분공격기술부여
- 능력_규칙설명: 광분공격 : 공격시 자신의 HP=1, 감소한 HP가 AP에 더해진다(추가데미지). / ☆ 상성효과 : AP+1. / ☆ 상성카드 : 코볼드, 이블코볼드, 데블코볼드.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +2 / +1 / +1 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+2;dp=+1;hp=+1 | while_equipped | high | ∅
  - r2 | 광분공격기술부여 | passive | ∅ | ∅ | equipped_unit | grant_skill | skill=광분공격 | while_equipped | high | ∅
  - r3 | 공격시 자신의 HP=1 | on_attack | ∅ | ∅ | self | set_stats | hp=1 | this_attack | medium | ∅
  - r4 | 감소한 HP가 AP에 더해진다(추가데미지) | on_attack | 공격시 HP 감소 | ∅ | opponent | add_bonus_damage | 감소한 HP | this_attack | medium | HP 감소량만큼 추가 데미지
  - r5 | AP+1 | passive | 상성카드=코볼드, 이블코볼드, 데블코볼드 | ∅ | equipped_unit | modify_stats | ap=+1 | while_equipped | high | ∅
  - r6 | 상성카드 : 코볼드, 이블코볼드, 데블코볼드 | passive | ∅ | ∅ | equipped_unit | none | ∅ | instant | high | 기간정리1210:R4b

### X01759 | 푸른산호뿔 | 아이템 | 카드 1장
- 효과문: +1 / 0 / +4 -5% / 일반공격기술부여
- 능력_규칙설명: ☆ 상성효과 : 푸른산호뿔 장착시 : 더블카라베드N _ AP/DP/HP+1, C+1. / ☆ 상성카드 : 더블카라베드N.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +1 / 0 / +4 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+1;dp=0;hp=+4 | while_equipped | high | ∅
  - r2 | -5% | passive | ∅ | ∅ | equipped_unit | modify_coin | coin_rate=-5% | while_equipped | high | ∅
  - r3 | 일반공격기술부여 | passive | ∅ | ∅ | equipped_unit | grant_skill | skill=일반공격 | while_equipped | high | ∅
  - r4 | AP/DP/HP+1 | passive | 상성카드=더블카라베드N; 푸른산호뿔 장착 | ∅ | equipped_unit | modify_stats | ap=+1;dp=+1;hp=+1 | while_equipped | medium | ∅
  - r5 | C+1 | passive | 상성카드=더블카라베드N; 푸른산호뿔 장착 | ∅ | equipped_unit | modify_coin | coin=+1 | while_equipped | medium | C 의미 미확정; C/AC/DC/HC=코인 계열(사용자 확인 12-10)
  - r6 | 상성카드 : 더블카라베드N | passive | ∅ | ∅ | equipped_unit | none | ∅ | instant | high | 기간정리1210:R4b

### X01763 | 리전스피어 | 아이템 | 카드 1장
- 효과문: =4 / 0 / 0 +5% / 연속공격기술부여
- 능력_규칙설명: 연속공격 / AP1 이상으로 공격시 AP 1 감소후 x2 의 AP로 공격한다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | =4 | passive | ∅ | ∅ | equipped_unit | set_stats | ap=4 | while_equipped | high | ∅
  - r2 | +5% | passive | ∅ | ∅ | equipped_unit | modify_coin | coin_rate=+5% | while_equipped | high | ∅
  - r3 | 연속공격기술부여 | passive | ∅ | ∅ | equipped_unit | grant_skill | skill=연속공격 | while_equipped | high | ∅
  - r4 | AP1 이상으로 공격시 AP 1 감소후 x2 의 AP로 공격한다 | on_attack | AP ≥ 1 | ∅ | self | set_attack_power | (AP-1)×2 | this_attack | medium | 연속공격의 공격력 산식

### X01764 | 전설의검 | 아이템 | 카드 1장
- 효과문: +3 / +1 / +1 / 방어무시기술부여 / ※ 아이템빌드업(응축부여)
- 능력_규칙설명: 마일리지상점이동 / 방어무시 / 상대의 DP를 무시하고 HP를 직접공격한다. / ※ 아이템빌드업(응축부여) : 장착한 유닛에게 응축상태를 2턴간 부여한다. / (아이템 장착시 1턴이 적용되어 다음턴에 유지비1이 유소울1로 변경되어 총 1개의 유지비만 변경되게 됩니다). / ★ 응축상태 : 소울코스트시 자신의 유지비 1개를 유소울로 바꾼다. / 상성카드 : 전설의기사 / 상성효과 : HP+1
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +3 / +1 / +1 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+3;dp=+1;hp=+1 | while_equipped | high | ∅
  - r2 | 방어무시기술부여 | passive | ∅ | ∅ | equipped_unit | grant_skill | skill=방어무시 | while_equipped | high | ∅
  - r3 | 상대의 DP를 무시하고 HP를 직접공격한다 | on_attack | ∅ | ∅ | opponent | ignore_dp | ∅ | this_attack | high | ∅
  - r4 | 마일리지상점이동 | passive | ∅ | ∅ | equipped_unit | none | ∅ | instant | high | 기간정리1210:R4b
  - r5 | 장착한 유닛에게 응축상태를 2턴간 부여한다 | on_equip | 아이템 장착 | ∅ | equipped_unit | apply_status | status=응축상태 | n_turns:2 | medium | 아이템빌드업(응축부여)
  - r6 | 소울코스트시 자신의 유지비 1개를 유소울로 바꾼다 | on_soul_cost | 응축상태 유지 중 | ∅ | self | convert_soul | from=유지비;to=유소울;count=1 | instant | medium | 응축상태 효과. 장착 턴에 1턴이 적용되어 다음 턴 유지비 1개만 유소울로 전환.
  - r7 | HP+1 | passive | 상성카드=전설의기사 | ∅ | equipped_unit | modify_stats | hp=+1 | while_equipped | high | ∅
  - r8 | 상성카드 : 전설의기사 | passive | ∅ | ∅ | equipped_unit | none | ∅ | instant | high | 기간정리1210:R4b

### X01765 | 전설의방패 | 아이템 | 카드 1장
- 효과문: +1 / +2 / 0 / 은폐공격기술부여 / ※ 아이템빌드업(응축부여)
- 능력_규칙설명: 마일리지상점이동 / 은폐공격 / 공격시 자신의 DP+1 / ※ 아이템빌드업(응축부여) : 장착한 유닛에게 응축상태를 2턴간 부여한다. / (아이템 장착시 1턴이 적용되어 다음턴에 유지비1이 유소울1로 변경되어 총 1개의 유지비만 변경되게 됩니다). / ★ 응축상태 : 소울코스트시 자신의 유지비 1개를 유소울로 바꾼다. / 상성카드 : 전설의기사 / 상성효과 : AP+1
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +1 / +2 / 0 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+1;dp=+2;hp=0 | while_equipped | high | ∅
  - r2 | 은폐공격기술부여 | passive | ∅ | ∅ | equipped_unit | grant_skill | skill=은폐공격 | while_equipped | high | ∅
  - r3 | 공격시 자신의 DP+1 | on_attack | ∅ | ∅ | self | modify_stats | dp=+1 | this_attack | high | ∅
  - r4 | 마일리지상점이동 | passive | ∅ | ∅ | equipped_unit | none | ∅ | instant | high | 기간정리1210:R4b
  - r5 | 장착한 유닛에게 응축상태를 2턴간 부여한다 | on_equip | 아이템 장착 | ∅ | equipped_unit | apply_status | status=응축상태 | n_turns:2 | medium | 아이템빌드업(응축부여)
  - r6 | 소울코스트시 자신의 유지비 1개를 유소울로 바꾼다 | on_soul_cost | 응축상태 유지 중 | ∅ | self | convert_soul | from=유지비;to=유소울;count=1 | instant | medium | 응축상태 효과. 장착 턴에 1턴이 적용되어 다음 턴 유지비 1개만 유소울로 전환.
  - r7 | AP+1 | passive | 상성카드=전설의기사 | ∅ | equipped_unit | modify_stats | ap=+1 | while_equipped | high | ∅
  - r8 | 상성카드 : 전설의기사 | passive | ∅ | ∅ | equipped_unit | none | ∅ | instant | high | 기간정리1210:R4b

### X01766 | 전설의목걸이 | 아이템 | 카드 1장
- 효과문: 0 / 0 / +5 / ※ 아이템빌드업(응축부여)
- 능력_규칙설명: 마일리지상점이동 / ※ 아이템빌드업(응축부여) : 장착한 유닛에게 응축상태를 2턴간 부여한다. / (아이템 장착시 1턴이 적용되어 다음턴에 유지비1이 유소울1로 변경되어 총 1개의 유지비만 변경되게 됩니다). / ★ 응축상태 : 소울코스트시 자신의 유지비 1개를 유소울로 바꾼다. / 상성카드 : 전설의기사 / 상성효과 : AP+1
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 0 / 0 / +5 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=0;dp=0;hp=+5 | while_equipped | high | ∅
  - r2 | 마일리지상점이동 | passive | ∅ | ∅ | equipped_unit | none | ∅ | instant | high | 기간정리1210:R4b
  - r3 | 장착한 유닛에게 응축상태를 2턴간 부여한다 | on_equip | 아이템 장착 | ∅ | equipped_unit | apply_status | status=응축상태 | n_turns:2 | medium | 아이템빌드업(응축부여)
  - r4 | 소울코스트시 자신의 유지비 1개를 유소울로 바꾼다 | on_soul_cost | 응축상태 유지 중 | ∅ | self | convert_soul | from=유지비;to=유소울;count=1 | instant | medium | 응축상태 효과. 장착 턴에 1턴이 적용되어 다음 턴 유지비 1개만 유소울로 전환.
  - r5 | AP+1 | passive | 상성카드=전설의기사 | ∅ | equipped_unit | modify_stats | ap=+1 | while_equipped | high | ∅
  - r6 | 상성카드 : 전설의기사 | passive | ∅ | ∅ | equipped_unit | none | ∅ | instant | high | 기간정리1210:R4b

### X01767 | 전설의갑옷 | 아이템 | 카드 1장
- 효과문: 0 / +2 / 0 / 돌진공격기술부여 / ※ 아이템빌드업(응축부여)
- 능력_규칙설명: 마일리지상점이동 / 돌진공격 / 상대를 공격시 자신의 AP에 DP를 더해 공격. / ※ 아이템빌드업(응축부여) : 장착한 유닛에게 응축상태를 2턴간 부여한다. / (아이템 장착시 1턴이 적용되어 다음턴에 유지비1이 유소울1로 변경되어 총 1개의 유지비만 변경되게 됩니다). / ★ 응축상태 : 소울코스트시 자신의 유지비 1개를 유소울로 바꾼다. / 상성카드 : 전설의기사 / 상성효과 : HP+1
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 0 / +2 / 0 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=0;dp=+2;hp=0 | while_equipped | high | ∅
  - r2 | 돌진공격기술부여 | passive | ∅ | ∅ | equipped_unit | grant_skill | skill=돌진공격 | while_equipped | high | ∅
  - r3 | 상대를 공격시 자신의 AP에 DP를 더해 공격 | on_attack | ∅ | ∅ | self | set_attack_power | AP+DP | this_attack | high | ∅
  - r4 | 마일리지상점이동 | passive | ∅ | ∅ | equipped_unit | none | ∅ | instant | high | 기간정리1210:R4b
  - r5 | 장착한 유닛에게 응축상태를 2턴간 부여한다 | on_equip | 아이템 장착 | ∅ | equipped_unit | apply_status | status=응축상태 | n_turns:2 | medium | 아이템빌드업(응축부여)
  - r6 | 소울코스트시 자신의 유지비 1개를 유소울로 바꾼다 | on_soul_cost | 응축상태 유지 중 | ∅ | self | convert_soul | from=유지비;to=유소울;count=1 | instant | medium | 응축상태 효과. 장착 턴에 1턴이 적용되어 다음 턴 유지비 1개만 유소울로 전환.
  - r7 | HP+1 | passive | 상성카드=전설의기사 | ∅ | equipped_unit | modify_stats | hp=+1 | while_equipped | high | ∅
  - r8 | 상성카드 : 전설의기사 | passive | ∅ | ∅ | equipped_unit | none | ∅ | instant | high | 기간정리1210:R4b

### X01768 | 전설의신발 | 아이템 | 카드 1장
- 효과문: +2 / 0 / +3 +5% / ※ 아이템빌드업(응축부여)
- 능력_규칙설명: 마일리지상점이동 / ※ 아이템빌드업(응축부여) : 장착한 유닛에게 응축상태를 2턴간 부여한다. / (아이템 장착시 1턴이 적용되어 다음턴에 유지비1이 유소울1로 변경되어 총 1개의 유지비만 변경되게 됩니다). / ★ 응축상태 : 소울코스트시 자신의 유지비 1개를 유소울로 바꾼다. / 상성카드 : 전설의기사 / 상성효과 : DP+1
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +2 / 0 / +3 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+2;dp=0;hp=+3 | while_equipped | high | ∅
  - r2 | +5% | passive | ∅ | ∅ | equipped_unit | modify_coin | coin_rate=+5% | while_equipped | high | ∅
  - r3 | 마일리지상점이동 | passive | ∅ | ∅ | equipped_unit | none | ∅ | instant | high | 기간정리1210:R4b
  - r4 | 장착한 유닛에게 응축상태를 2턴간 부여한다 | on_equip | 아이템 장착 | ∅ | equipped_unit | apply_status | status=응축상태 | n_turns:2 | medium | 아이템빌드업(응축부여)
  - r5 | 소울코스트시 자신의 유지비 1개를 유소울로 바꾼다 | on_soul_cost | 응축상태 유지 중 | ∅ | self | convert_soul | from=유지비;to=유소울;count=1 | instant | medium | 응축상태 효과. 장착 턴에 1턴이 적용되어 다음 턴 유지비 1개만 유소울로 전환.
  - r6 | DP+1 | passive | 상성카드=전설의기사 | ∅ | equipped_unit | modify_stats | dp=+1 | while_equipped | high | ∅
  - r7 | 상성카드 : 전설의기사 | passive | ∅ | ∅ | equipped_unit | none | ∅ | instant | high | 기간정리1210:R4b

### X01769 | 드롭퍼 | 아이템 | 카드 1장
- 효과문: +1 / 0 / +3 -5% / 방어이용기술부여
- 능력_규칙설명: 방어이용 : AP1 이상으로 공격시 상대의 DP를 자신의 AP에 더해 HP를 직접 공격한다. / ☆ 상성카드 : 쥬니스. / ☆ 상성효과 : AP/DP/HP+1, HC-1.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +1 / 0 / +3 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+1;dp=0;hp=+3 | while_equipped | high | ∅
  - r2 | -5% | passive | ∅ | ∅ | equipped_unit | modify_coin | coin_rate=-5% | while_equipped | high | ∅
  - r3 | 방어이용기술부여 | passive | ∅ | ∅ | equipped_unit | grant_skill | skill=방어이용 | while_equipped | high | ∅
  - r4 | 상대의 DP를 자신의 AP에 더해 | on_attack | AP ≥ 1 | ∅ | self | set_attack_power | AP+상대DP | this_attack | high | ∅
  - r5 | HP를 직접 공격한다 | on_attack | AP ≥ 1 | ∅ | opponent | ignore_dp | ∅ | this_attack | high | ∅
  - r6 | 상성카드 : 쥬니스 | passive | ∅ | ∅ | equipped_unit | none | ∅ | instant | high | 기간정리1210:R4b
  - r7 | AP/DP/HP+1 | passive | 상성카드=쥬니스 | ∅ | equipped_unit | modify_stats | ap=+1;dp=+1;hp=+1 | while_equipped | medium | ∅
  - r8 | HC-1 | passive | 상성카드=쥬니스 | ∅ | equipped_unit | modify_coin | hp_coin=-1 | while_equipped | medium | HC 의미 미확정; C/AC/DC/HC=코인 계열(사용자 확인 12-10)

### X01770 | 악마의날개 | 아이템 | 카드 1장
- 효과문: +2 / +2 / 0 / 일반공격기술부여
- 능력_규칙설명: ☆ 상성효과 : DP/HP+1, AC+2. / ☆ 상성카드 : 불지옥의천사.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +2 / +2 / 0 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+2;dp=+2;hp=0 | while_equipped | high | ∅
  - r2 | 일반공격기술부여 | passive | ∅ | ∅ | equipped_unit | grant_skill | skill=일반공격 | while_equipped | high | ∅
  - r3 | DP/HP+1 | passive | 상성카드=불지옥의천사 | ∅ | equipped_unit | modify_stats | dp=+1;hp=+1 | while_equipped | high | ∅
  - r4 | AC+2 | passive | 상성카드=불지옥의천사 | ∅ | equipped_unit | modify_coin | ap_coin=+2 | while_equipped | medium | AC 의미 미확정; C/AC/DC/HC=코인 계열(사용자 확인 12-10)
  - r5 | 상성카드 : 불지옥의천사 | passive | ∅ | ∅ | equipped_unit | none | ∅ | instant | high | 기간정리1210:R4b

### X01771 | 스포어소드 | 아이템 | 카드 1장
- 효과문: +3 / 0 / +2 / 기술간파공격부여
- 능력_규칙설명: 기술간파 : AP1 이상으로 공격시 적군 기술 보유 유닛이면 AP,DP = 0이 된다. / ☆ 상성효과 : AP+2, HP+1 AC+1. / ☆ 상성카드 : 미지의검사.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +3 / 0 / +2 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+3;dp=0;hp=+2 | while_equipped | high | ∅
  - r2 | 기술간파공격부여 | passive | ∅ | ∅ | equipped_unit | grant_skill | skill=기술간파공격 | while_equipped | high | ∅
  - r3 | AP1 이상으로 공격시 적군 기술 보유 유닛이면 AP,DP = 0이 된다 | on_attack | AP ≥ 1; 적군 기술 보유 유닛 | ∅ | opponent | set_stats | ap=0;dp=0 | n_turns:1 | high | ∅
  - r4 | AP+2, HP+1 | passive | 상성카드=미지의검사 | ∅ | equipped_unit | modify_stats | ap=+2;hp=+1 | while_equipped | high | ∅
  - r5 | AC+1 | passive | 상성카드=미지의검사 | ∅ | equipped_unit | modify_coin | ap_coin=+1 | while_equipped | medium | AC 의미 미확정; C/AC/DC/HC=코인 계열(사용자 확인 12-10)
  - r6 | 상성카드 : 미지의검사 | passive | ∅ | ∅ | equipped_unit | none | ∅ | instant | high | 기간정리1210:R4b
