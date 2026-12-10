# REVIEW_068 — 효과 30개 재검수 (X07284 ~ X07318, 종류: 유닛)

이 작업은 **이미 만들어진 효과 표를 원문과 다시 대조해 틀린 곳을 찾는 일**이다. 새로 분류하는 일이 아니다. 이전 맥락은 없다고 생각하고 아래 순서를 **번호대로** 따른다.

## 순서
1. **`data/effects/review/REVIEW_RULES.md`를 끝까지 읽는다.** 판정 기준·오류 유형·출력 형식이 거기 있다. (읽지 않고 시작하면 결과를 쓸 수 없다.)
2. **`data/effects/orders/LITE_RULES.md`를 끝까지 읽는다.** 허용 값(trigger/target/operation/duration)과 확정 규칙이 거기 있다.
3. 이 파일 아래의 ID 블록을 **위에서부터 하나씩** 읽는다. 블록마다 REVIEW_RULES 3장의 순서(원문 조각 나누기 → 조각마다 대응 줄 찾기 → 줄 점검 → 판정)를 **실제로 수행**한다. 코드·키워드 검색으로 자동 판정하지 않는다.
4. ID마다 판정 한 줄을 `data/effects/review/results/REVIEW_068_verdict.csv`에 쓴다 (OK / FIX / ASK).
5. FIX인 ID는 **그 ID의 줄 전체를 고친 버전**으로 `data/effects/review/results/REVIEW_068_fixrows.csv`에 쓴다 (12열 표준 형식, REVIEW_RULES 6장).
6. 제출 전에 REVIEW_RULES 8장의 자체 점검을 한다.
7. `data/effects/PROGRESS.md` 맨 아래에 한 줄 추가하고, 작업 브랜치 `chatgpt-workspace`에만 저장한다(`main`은 읽기 전용). 그다음 **멈추고** 보고한다. 다음 주문서는 사용자가 지시할 때만 시작한다.

- 결과 파일 1: `data/effects/review/results/REVIEW_068_verdict.csv`
- 결과 파일 2: `data/effects/review/results/REVIEW_068_fixrows.csv` (FIX가 하나도 없으면 헤더만 있는 파일)
- 보고 형식(한 줄): `REVIEW_068 완료. ID 30/30, OK a / FIX b / ASK c, 불확실: X0….`
- 이 파일에 있는 ID만 다룬다. 다른 ID·다른 파일의 내용을 가져와 섞지 않는다.

## 줄 표기법
현재 줄은 `r번호 | source_span | trigger | condition | cost | target | operation | value | duration | confidence | note` 순서다. `∅`는 빈칸이다. 원문의 `/`는 카드 위 줄바꿈 자리이므로 문장을 이어서 읽는다.

---

### X07284 | 안개의전사 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 해당 유닛은 필드 소환시 불안정상태가 3턴간 부여됩니다. / 불안정 : 유닛의 AP/HP가 1~7까지 무작위로 변경된다.
- 특수기술: 일반공격
- 현재 줄(검토 대상):
  - r1 | 해당 유닛은 필드 소환시 불안정상태가 3턴간 부여됩니다. | on_summon | ∅ | ∅ | self | apply_status | status=불안정 | n_turns:3 | high | ∅

### X07285 | 빅몬스터 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: ☆ 상성효과 : 아군 필드위의 플라잉피쉬에게 AP+1, 코인률+10%의 효과를 줍니다. / ☆ 상성카드 : 플라잉피쉬.
- 특수기술: 일반공격
- 현재 줄(검토 대상):
  - r1 | 아군 필드위의 플라잉피쉬에게 AP+1 | passive | ∅ | ∅ | other | modify_stats | ap=+1 | while_on_field | high | 대상은 카드명 플라잉피쉬로 특정됨

### X07286 | 와일드엘프 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 야수조련 : AP1 이상으로 공격시 상대가 야수면 상대는 AP,DP=0. / ☆ 상성효과 : 아군 필드위 포레스키퍼에게 AP+1, 코인+10%의 효과를 줍니다. / ☆ 상성카드 : 포레스키퍼.
- 특수기술: 야수조련
- 현재 줄(검토 대상):
  - r1 | 야수조련 : AP1 이상으로 공격시 상대가 야수면 상대는 AP,DP=0. | on_attack | AP ≥ 1; 상대가 야수 | ∅ | opponent | set_stats | ap=0;dp=0 | n_turns:1 | high | ∅
  - r2 | 아군 필드위 포레스키퍼에게 AP+1 | passive | ∅ | ∅ | other | modify_stats | ap=+1 | while_on_field | high | 대상은 카드명 포레스키퍼로 특정됨

### X07287 | 애시드독 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 중급중독공격 / AP1이상으로 공격시, 상대 유닛이 장비/야수면 3턴간 중급 중독 부여. / 해당 유닛은 필드 소환시 중급중독상태가 3턴간 부여됩니다. / 중급중독 : HP-3 효과
- 특수기술: 중급중독공격
- 현재 줄(검토 대상):
  - r1 | AP1이상으로 공격시, 상대 유닛이 장비/야수면 3턴간 중급 중독 부여. | on_attack | AP ≥ 1; 상대가 장비 또는 야수 | ∅ | opponent | apply_status | status=중급 중독 | n_turns:3 | high | ∅
  - r2 | 해당 유닛은 필드 소환시 중급중독상태가 3턴간 부여됩니다. | on_summon | ∅ | ∅ | self | apply_status | status=중급중독 | n_turns:3 | high | ∅

### X07288 | 길단의첩보원 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 약탈공격 / AP 1이상으로 공격시, 자신과 상대의 코인 수 차이만큼 추가데미지. / 해당 유닛은 필드 소환시 고갈상태가 2턴간 부여됩니다. / 고갈 : 상태 해제시 아이템 미착용 유닛일 경우 파괴
- 특수기술: 약탈공격
- 현재 줄(검토 대상):
  - r1 | AP 1이상으로 공격시, 자신과 상대의 코인 수 차이만큼 추가데미지. | on_attack | AP ≥ 1 | ∅ | opponent | add_bonus_damage | abs(자신 코인 수-상대 코인 수) | this_attack | high | 사용자 확정: 코인 수 차이는 절댓값
  - r2 | 해당 유닛은 필드 소환시 고갈상태가 2턴간 부여됩니다. | on_summon | ∅ | ∅ | self | apply_status | status=고갈 | n_turns:2 | high | ∅
  - r3 | 고갈 : 상태 해제시 아이템 미착용 유닛일 경우 파괴 | on_status_end | status=고갈; 아이템 미착용 | ∅ | self | destroy | ∅ | instant | high | ∅

### X07289 | 메탈플랜트 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 재생능력 : 공격시 자신의 HP+1. / ☆ 상성효과 : 아군 필드 위 리틀웨이텝에게 AP+1, 코인 +10%의 효과를 줍니다. / ☆ 상성카드 : 리틀웨이텝
- 특수기술: 재생능력
- 현재 줄(검토 대상):
  - r1 | 재생능력 : 공격시 자신의 HP+1. | on_attack | ∅ | ∅ | self | modify_stats | hp=+1 | n_turns:1 | high | ∅
  - r2 | 아군 필드 위 리틀웨이텝에게 AP+1 | passive | ∅ | ∅ | other | modify_stats | ap=+1 | while_on_field | high | 대상은 카드명 리틀웨이텝으로 특정됨

### X07290 | 우니타기가스 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: ☆ 상성효과 : 아군 필드위 트리콜리언에게 AP/HP+1 효과를 줍니다. / ☆ 상성카드 : 트리콜리언.
- 특수기술: 일반공격
- 현재 줄(검토 대상):
  - r1 | 아군 필드위 트리콜리언에게 AP/HP+1 효과를 줍니다. | passive | ∅ | ∅ | other | modify_stats | ap=+1;hp=+1 | while_on_field | high | 대상은 카드명 트리콜리언으로 특정됨

### X07291 | 몰튼미이라 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 해당 유닛은 필드 소환시 열사상태가 2턴간 부여됩니다. / 열사 : 소울코스트시 자신의 유소울 1개를 유지비로 교체.
- 특수기술: 일반공격
- 현재 줄(검토 대상):
  - r1 | 해당 유닛은 필드 소환시 열사상태가 2턴간 부여됩니다. | on_summon | ∅ | ∅ | self | apply_status | status=열사 | n_turns:2 | high | ∅

### X07292 | 엔젤릭아머 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: ☆ 상성카드 : 트릭스터. / ☆ 상성효과 : 아군 필드위 트릭스터에게 AP/HP+1 효과를 줍니다.
- 특수기술: 일반공격
- 현재 줄(검토 대상):
  - r1 | 아군 필드위 트릭스터에게 AP/HP+1 효과를 줍니다. | passive | ∅ | ∅ | other | modify_stats | ap=+1;hp=+1 | while_on_field | high | 대상은 카드명 트릭스터로 특정됨

### X07293 | 언체인윌 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 타임어택 / AP1이상으로 공격시, Turn의 1의 자리수로 상대를 공격한다. / 해당 유닛은 필드 소환시 정화상태가 3턴간 부여됩니다. / 정화 : 상태 해제시 상태 보유 유닛 순수한영혼 유닛으로 교체
- 특수기술: 타임어택
- 현재 줄(검토 대상):
  - r1 | 타임어택 / AP1이상으로 공격시, Turn의 1의 자리수로 상대를 공격한다. | on_attack | AP ≥ 1 | ∅ | opponent | set_attack_power | attack_power=Turn의 1의 자리수 | this_attack | high | ∅
  - r2 | 해당 유닛은 필드 소환시 정화상태가 3턴간 부여됩니다. | on_summon | ∅ | ∅ | self | apply_status | status=정화 | n_turns:3 | high | ∅
  - r3 | 정화 : 상태 해제시 상태 보유 유닛 순수한영혼 유닛으로 교체 | on_status_end | status=정화 | ∅ | self | transform_card | card=순수한영혼 유닛 | instant | high | ∅

### X07294 | 메탈히어로 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 강철화 / AP2 이상으로 공격시 자신의 AP -2, DP +1 HP +1 한다. / 소환시 히어로 상태 영구 부여 소환. / 히어로 상태 : 아군 생성 유소울이 히어로 상태유닛과 동일 속성의 유소울만 생성하면, 생성 유소울수에 따라 공체 증가. / (1~5:AP+1, 6~10:HP+1, 11~15:AP/HP+1, 16:AP/DP/HP+1, 17:AP+2,DP/HP+1, 18:AP/DP+2,HP+1, 19:AP/DP/HP+2...순으로 증가)
- 특수기술: 강철화
- 현재 줄(검토 대상):
  - r1 | 강철화 / AP2 이상으로 공격시 자신의 AP -2, DP +1 HP +1 한다. | on_attack | AP ≥ 2 | ∅ | self | modify_stats | ap=-2;dp=+1;hp=+1 | n_turns:1 | high | ∅
  - r2 | 소환시 히어로 상태 영구 부여 소환. | on_summon | ∅ | ∅ | self | apply_status | status=히어로 | permanent | high | ∅

### X07296 | 어스히어로 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 예측공격 : AP 1이상 공격시, 자신의 AP와 적 AP의 홀짝이 같으면 적 유닛 AP=0. / 소환시 히어로 상태 영구 부여 소환. / 히어로 상태 : 아군 생성 유소울이 히어로 상태유닛과 동일 속성의 유소울만 생성하면, 생성 유소울수에 따라 공체 증가. / (1~5:AP+1, 6~10:HP+1, 11~15:AP/HP+1, 16:AP/DP/HP+1, 17:AP+2,DP/HP+1, 18:AP/DP+2,HP+1, 19:AP/DP/HP+2...순으로 증가)
- 특수기술: 예측공격
- 현재 줄(검토 대상):
  - r1 | 예측공격 : AP 1이상 공격시, 자신의 AP와 적 AP의 홀짝이 같으면 적 유닛 AP=0. | on_attack | AP ≥ 1; 자신의 AP와 적 AP의 홀짝 동일 | ∅ | opponent | set_stats | ap=0 | n_turns:1 | high | ∅
  - r2 | 소환시 히어로 상태 영구 부여 소환. | on_summon | ∅ | ∅ | self | apply_status | status=히어로 | permanent | high | ∅

### X07297 | 세인트히어로 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 기술감지 / AP 1이상으로 공격시, 적 유닛이 일반공격 유닛이 아닐 경우 +1추가 데미지. / 소환시 히어로 상태 영구 부여 소환. / 히어로 상태 : 아군 생성 유소울이 히어로 상태유닛과 동일 속성의 유소울만 생성하면, 생성 유소울수에 따라 공체 증가.(1~5:AP+1, 6~10:HP+1, 11~15:AP/HP+1, 16:AP/DP/HP+1, 17:AP+2,DP/HP+1, 18:AP/DP+2,HP+1, 19:AP/DP/HP+2...순으로 증가)
- 특수기술: 기술감지
- 현재 줄(검토 대상):
  - r1 | 기술감지 / AP 1이상으로 공격시, 적 유닛이 일반공격 유닛이 아닐 경우 +1추가 데미지. | on_attack | AP ≥ 1; 적 유닛이 일반공격 유닛이 아님 | ∅ | opponent | add_bonus_damage | damage=+1 | this_attack | high | ∅
  - r2 | 소환시 히어로 상태 영구 부여 소환. | on_summon | ∅ | ∅ | self | apply_status | status=히어로 | permanent | high | ∅

### X07299 | 눈사람여왕 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 눈덩이던지기 / AP1이상으로 공격시, 남은 소울수x2만큼 다음 위치에 마법눈덩이 소환. / 눈사람소환 / 자신 파괴시, 아군 소각장 마법눈덩이 카드를 전체 소각하고, 소각된 카드 3장당 마법눈사람 1을(내림) 아군 필드 다음 위치에 행동가능상태로 소환.
- 특수기술: 눈덩이던지기/눈사람소환
- 현재 줄(검토 대상):
  - r1 | 눈덩이던지기 / AP1이상으로 공격시, 남은 소울수x2만큼 다음 위치에 마법눈덩이 소환. | on_attack | AP ≥ 1 | ∅ | ally_field_unit_1 | create_card | card=마법눈덩이;count=남은 소울 수×2;position=다음 위치 | instant | high | ∅
  - r2 | 눈사람소환 / 자신 파괴시, 아군 소각장 마법눈덩이 카드를 전체 소각하고, 소각된 카드 3장당 마법눈사람 1을(내림) 아군 필드 다음 위치에 행동가능상태로 소환. | on_destroy | ∅ | ∅ | ally_discard_pile | discard_card | card=마법눈덩이;count=all | instant | high | ∅
  - r3 | 소각된 카드 3장당 마법눈사람 1을(내림) 아군 필드 다음 위치에 행동가능상태로 소환. | on_destroy | 소각된 마법눈덩이 수량 | ∅ | ally_field_unit_1 | create_card | card=마법눈사람;count=floor(소각 수/3);position=다음 위치;action=가능 | instant | high | ∅

### X07300 | 지옥의문지기 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 기선제압 / 적군이 아군보다 이하 레벨일 경우 데미지를 1 덜 받는다. / 지옥의문지기 유닛은 소환시 아스지어상태를 무한턴 부여하여 소환됩니다. / 아스지어상태 : 소울코스트시 코인 1개 영구히 증가(누적)
- 특수기술: 기선제압
- 현재 줄(검토 대상):
  - r1 | 기선제압 / 적군이 아군보다 이하 레벨일 경우 데미지를 1 덜 받는다. | passive | 적군 레벨 ≤ 아군 레벨 | ∅ | self | reduce_damage_taken | damage=-1 | persistent | high | ∅
  - r2 | 지옥의문지기 유닛은 소환시 아스지어상태를 무한턴 부여하여 소환됩니다. | on_summon | ∅ | ∅ | self | apply_status | status=아스지어 | persistent | high | ∅
  - r3 | 아스지어상태 : 소울코스트시 코인 1개 영구히 증가(누적) | on_soul_cost | status=아스지어 | ∅ | self | modify_coin | coin=+1 | permanent | high | 누적 증가

### X07301 | 페이시커 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 흡혈공격 / AP1 이상으로 공격시 상대에게 준 HP 데미지의 50%를(올림) 자신의 HP에 더한다. / 페이시커 유닛은 소환시 아스지어상태를 무한턴 부여하여 소환됩니다. / 아스지어상태 : 소울코스트시 코인 1개 영구히 증가(누적)
- 특수기술: 흡혈공격
- 현재 줄(검토 대상):
  - r1 | 흡혈공격 / AP1 이상으로 공격시 상대에게 준 HP 데미지의 50%를(올림) 자신의 HP에 더한다. | on_attack | AP ≥ 1; HP 피해 발생 | ∅ | self | modify_stats | hp=+(준 HP 데미지×50%, 올림) | instant | high | ∅
  - r2 | 페이시커 유닛은 소환시 아스지어상태를 무한턴 부여하여 소환됩니다. | on_summon | ∅ | ∅ | self | apply_status | status=아스지어 | persistent | high | ∅
  - r3 | 아스지어상태 : 소울코스트시 코인 1개 영구히 증가(누적) | on_soul_cost | status=아스지어 | ∅ | self | modify_coin | coin=+1 | permanent | high | 누적 증가

### X07302 | 데드엔드 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 석화공격 / AP1 이상으로 공격시 상대는 AP=0, DP+1. / 데드엔드 유닛은 소환시 아스지어상태를 무한턴 부여하여 소환됩니다. / 아스지어상태 : 소울코스트시 코인 1개 영구히 증가(누적)
- 특수기술: 석화공격
- 현재 줄(검토 대상):
  - r1 | 석화공격 / AP1 이상으로 공격시 상대는 AP=0, DP+1. | on_attack | AP ≥ 1 | ∅ | opponent | set_stats | ap=0;dp=+1 | n_turns:1 | high | ∅
  - r2 | 데드엔드 유닛은 소환시 아스지어상태를 무한턴 부여하여 소환됩니다. | on_summon | ∅ | ∅ | self | apply_status | status=아스지어 | persistent | high | ∅
  - r3 | 아스지어상태 : 소울코스트시 코인 1개 영구히 증가(누적) | on_soul_cost | status=아스지어 | ∅ | self | modify_coin | coin=+1 | permanent | high | 누적 증가

### X07303 | 무 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 돌진공격 / 상대를 공격시 자신의 AP에 DP를 더해 공격. / 무 유닛은 소환시 아스지어상태를 무한턴 부여하여 소환됩니다. / 아스지어상태 : 소울코스트시 코인 1개 영구히 증가(누적)
- 특수기술: 돌진공격
- 현재 줄(검토 대상):
  - r1 | 돌진공격 / 상대를 공격시 자신의 AP에 DP를 더해 공격. | on_attack | ∅ | ∅ | self | set_attack_power | attack_power=AP+DP | this_attack | high | ∅
  - r2 | 무 유닛은 소환시 아스지어상태를 무한턴 부여하여 소환됩니다. | on_summon | ∅ | ∅ | self | apply_status | status=아스지어 | persistent | high | ∅
  - r3 | 아스지어상태 : 소울코스트시 코인 1개 영구히 증가(누적) | on_soul_cost | status=아스지어 | ∅ | self | modify_coin | coin=+1 | permanent | high | 누적 증가

### X07304 | 앤서토커 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 약탈공격 / AP 1이상으로 공격시, 자신과 상대의 코인 수 차이만큼 추가데미지. / 앤서토커 유닛은 소환시 아스지어상태를 무한턴 부여하여 소환됩니다. / 아스지어상태 : 소울코스트시 코인 1개 영구히 증가(누적)
- 특수기술: 약탈공격
- 현재 줄(검토 대상):
  - r1 | 약탈공격 / AP 1이상으로 공격시, 자신과 상대의 코인 수 차이만큼 추가데미지. | on_attack | AP ≥ 1 | ∅ | opponent | add_bonus_damage | abs(자신 코인 수-상대 코인 수) | this_attack | high | 사용자 확정: 코인 수 차이는 절댓값
  - r2 | 앤서토커 유닛은 소환시 아스지어상태를 무한턴 부여하여 소환됩니다. | on_summon | ∅ | ∅ | self | apply_status | status=아스지어 | persistent | high | ∅
  - r3 | 아스지어상태 : 소울코스트시 코인 1개 영구히 증가(누적) | on_soul_cost | status=아스지어 | ∅ | self | modify_coin | coin=+1 | permanent | high | 누적 증가

### X07306 | 메를린 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 소울트렌스 / AP1이상으로 공격시, 상대 유닛의 무소울 수만큼 AP를 더해서 공격. / 메를린 유닛은 소환시 아스지어상태를 무한턴 부여하여 소환됩니다. / 아스지어상태 : 소울코스트시 코인 1개 영구히 증가(누적)
- 특수기술: 소울트렌스
- 현재 줄(검토 대상):
  - r1 | 소울트렌스 / AP1이상으로 공격시, 상대 유닛의 무소울 수만큼 AP를 더해서 공격. | on_attack | AP ≥ 1 | ∅ | self | set_attack_power | attack_power=AP+상대 유닛 무소울 수 | this_attack | high | ∅
  - r2 | 메를린 유닛은 소환시 아스지어상태를 무한턴 부여하여 소환됩니다. | on_summon | ∅ | ∅ | self | apply_status | status=아스지어 | persistent | high | ∅
  - r3 | 아스지어상태 : 소울코스트시 코인 1개 영구히 증가(누적) | on_soul_cost | status=아스지어 | ∅ | self | modify_coin | coin=+1 | permanent | high | 누적 증가

### X07307 | 캐리온크로우 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 방패파괴 / AP1 이상으로 공격시 상대의 DP=0 / 캐리온크로우는 소환시 훈련상태가 무한턴 부여되어 소환됩니다. / 훈련상태 : 아군 필드 훈련 상태가 부여된 유닛수만큼 공방체 +1
- 특수기술: 방패파괴
- 현재 줄(검토 대상):
  - r1 | 방패파괴 / AP1 이상으로 공격시 상대의 DP=0 | on_attack | AP ≥ 1 | ∅ | opponent | set_stats | dp=0 | n_turns:1 | high | ∅
  - r2 | 캐리온크로우는 소환시 훈련상태가 무한턴 부여되어 소환됩니다. | on_summon | ∅ | ∅ | self | apply_status | status=훈련 | persistent | high | ∅

### X07308 | 패러키트 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 장거리공격 / AP1 이상으로 공격시 상대에게 데미지를 주면 반격받지 않는다. / 패러키트는 소환시 훈련상태가 무한턴 부여되어 소환됩니다. / 훈련상태 : 아군 필드 훈련 상태가 부여된 유닛수만큼 공방체 +1
- 특수기술: 장거리공격
- 현재 줄(검토 대상):
  - r1 | 장거리공격 / AP1 이상으로 공격시 상대에게 데미지를 주면 반격받지 않는다. | on_attack | AP ≥ 1; 상대에게 데미지 발생 | ∅ | self | no_counterattack | ∅ | this_attack | high | ∅
  - r2 | 패러키트는 소환시 훈련상태가 무한턴 부여되어 소환됩니다. | on_summon | ∅ | ∅ | self | apply_status | status=훈련 | persistent | high | ∅

### X07309 | 스패로우 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 멀티어택 / AP1이상으로 공격시, 적 다음 유닛 HP-1. / 스패로우는 소환시 훈련상태가 무한턴 부여되어 소환됩니다. / 훈련상태 : 아군 필드 훈련 상태가 부여된 유닛수만큼 공방체 +1
- 특수기술: 멀티어택
- 현재 줄(검토 대상):
  - r1 | 멀티어택 / AP1이상으로 공격시, 적 다음 유닛 HP-1. | on_attack | AP ≥ 1 | ∅ | next_enemy_field_unit | modify_stats | hp=-1 | n_turns:1 | high | ∅
  - r2 | 스패로우는 소환시 훈련상태가 무한턴 부여되어 소환됩니다. | on_summon | ∅ | ∅ | self | apply_status | status=훈련 | persistent | high | ∅

### X07310 | 만다린덕 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 재생능력 / 공격시 자신의 HP+1. / 만다린덕은 소환시 훈련상태가 무한턴 부여되어 소환됩니다. / 훈련상태 : 아군 필드 훈련 상태가 부여된 유닛수만큼 공방체 +1
- 특수기술: 재생능력
- 현재 줄(검토 대상):
  - r1 | 재생능력 / 공격시 자신의 HP+1. | on_attack | ∅ | ∅ | self | modify_stats | hp=+1 | instant | high | ∅
  - r2 | 만다린덕은 소환시 훈련상태가 무한턴 부여되어 소환됩니다. | on_summon | ∅ | ∅ | self | apply_status | status=훈련 | persistent | high | ∅

### X07311 | 크레인 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 용맹공격 / 자신보다 높거나 같은 레벨을 공격시 자신의 AP+1. / 크레인은 소환시 훈련상태가 무한턴 부여되어 소환됩니다. / 훈련상태 : 아군 필드 훈련 상태가 부여된 유닛수만큼 공방체 +1
- 특수기술: 용맹공격
- 현재 줄(검토 대상):
  - r1 | 용맹공격 / 자신보다 높거나 같은 레벨을 공격시 자신의 AP+1. | on_attack | 상대 레벨 ≥ 자신 레벨 | ∅ | opponent | add_bonus_damage | damage=+1 | this_attack | high | 사용자 확정: 용맹공격은 AP 자체 증가가 아닌 추가 데미지
  - r2 | 크레인은 소환시 훈련상태가 무한턴 부여되어 소환됩니다. | on_summon | ∅ | ∅ | self | apply_status | status=훈련 | persistent | high | ∅

### X07312 | 데저트이글 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 방어이용 / AP1 이상으로 공격시 상대의 DP를 자신의 AP에 더해 HP를 직접 공격한다. / 데저트이글은 소환시 훈련상태가 무한턴 부여되어 소환됩니다. / 훈련상태 : 아군 필드 훈련 상태가 부여된 유닛수만큼 공방체 +1
- 특수기술: 방어이용
- 현재 줄(검토 대상):
  - r1 | 상대의 DP를 자신의 AP에 더해 | on_attack | AP ≥ 1 | ∅ | self | set_attack_power | attack_power=AP+상대 DP | this_attack | high | ∅
  - r2 | HP를 직접 공격한다. | on_attack | AP ≥ 1 | ∅ | opponent | ignore_dp | ∅ | this_attack | high | 직접 HP 공격
  - r3 | 데저트이글은 소환시 훈련상태가 무한턴 부여되어 소환됩니다. | on_summon | ∅ | ∅ | self | apply_status | status=훈련 | persistent | high | ∅

### X07313 | 펠리컨 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 디펜브레스 / AP1 이상으로 공격시 아군 핸드 유닛 1에 DP+1 을 한다. / 펠리컨은 소환시 훈련상태가 무한턴 부여되어 소환됩니다. / 훈련상태 : 아군 필드 훈련 상태가 부여된 유닛수만큼 공방체 +1
- 특수기술: 디펜브레스
- 현재 줄(검토 대상):
  - r1 | AP1 이상으로 공격시 아군 핸드 유닛 1에 DP+1 을 한다. | on_attack | AP ≥ 1 | ∅ | ally_hand_unit_one | modify_stats | dp=+1 | n_turns:1 | high | ∅
  - r2 | 펠리컨은 소환시 훈련상태가 무한턴 부여되어 소환됩니다. | on_summon | ∅ | ∅ | self | apply_status | status=훈련 | persistent | high | ∅

### X07315 | 비비안 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 스포트라이트 / 자신 파괴시, 적 필드에 표적상태가 부여된 유닛이 없을경우, 자신 파괴한 유닛에게 3턴간 표적상태를 부여한다. / 표적상태 : 아군 필드 맨 앞으로 이동한다.
- 특수기술: 스포트라이트
- 현재 줄(검토 대상):
  - r1 | 스포트라이트 / 자신 파괴시, 적 필드에 표적상태가 부여된 유닛이 없을경우, 자신 파괴한 유닛에게 3턴간 표적상태를 부여한다. | on_destroy | 적 필드에 표적상태 보유 유닛 없음 | ∅ | opponent | apply_status | status=표적 | n_turns:3 | high | 자신을 파괴한 적 유닛에 부여

### X07316 | 두얼굴의신 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 가면쓰기 : 적 1파괴시, 야누스가면을 장착한다. / ☆ 야누스가면(만능능력)○ : 야누스, 0/*/0 / ※ 야누스(공격기술) : AP 1이상 공격시, 적 핸드 카드수로 공격하고, 아군 핸드 카드수 = 자신 HP가 된다.
- 특수기술: 가면쓰기/야누스가면
- 현재 줄(검토 대상):
  - r1 | 가면쓰기 : 적 1파괴시, 야누스가면을 장착한다. | on_kill | 적 1 파괴 | ∅ | self | equip_card | card=야누스가면 | instant | high | ∅

### X07318 | 뱀파이어캣 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 약화공격 : AP1 이상으로 공격시 상대는 AP-1 , DP-1. / ☆ 상성카드 : 불사의에브릭. / ☆ 상성효과 : 뱀파이어캣 → 불사의에브릭 : AP+3, HC-1. / ★ 공방체 수치나 코인에 F기호가 있는 경우는 필드 카드수에 따라 해당 수치가 결정됩니다. / EX) 뱀파이어캣은 1+2CF/0/4-CF 의 코인을 가지고 있으므로, 소환시 필드 카드수가 2라면 1+2C2/0/4-C2 의 코인을 가진 유닛으로 소환됩니다.
- 특수기술: 약화공격
- 현재 줄(검토 대상):
  - r1 | 약화공격 : AP1 이상으로 공격시 상대는 AP-1 , DP-1. | on_attack | AP ≥ 1 | ∅ | opponent | modify_stats | ap=-1;dp=-1 | n_turns:1 | high | ∅
  - r2 | 뱀파이어캣 → 불사의에브릭 : AP+3 | passive | 상성: 뱀파이어캣 → 불사의에브릭 | ∅ | other | modify_stats | ap=+3 | while_on_field | high | ∅
