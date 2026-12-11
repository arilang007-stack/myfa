# REVIEW_127 — 효과 28개 재검수 (X07921 ~ X07987, 종류: 유닛)

이 작업은 **이미 만들어진 효과 표를 원문과 다시 대조해 틀린 곳을 찾는 일**이다. 새로 분류하는 일이 아니다. 이전 맥락은 없다고 생각하고 아래 순서를 **번호대로** 따른다.

## 순서
1. **`data/effects/review/REVIEW_RULES.md`를 끝까지 읽는다.** 판정 기준·오류 유형·출력 형식이 거기 있다. (읽지 않고 시작하면 결과를 쓸 수 없다.)
2. **`data/effects/orders/LITE_RULES.md`를 끝까지 읽는다.** 허용 값(trigger/target/operation/duration)과 확정 규칙이 거기 있다.
3. 이 파일 아래의 ID 블록을 **위에서부터 하나씩** 읽는다. 블록마다 REVIEW_RULES 3장의 순서(원문 조각 나누기 → 조각마다 대응 줄 찾기 → 줄 점검 → 판정)를 **실제로 수행**한다. 코드·키워드 검색으로 자동 판정하지 않는다.
4. ID마다 판정 한 줄을 `data/effects/review/results/REVIEW_127_verdict.csv`에 쓴다 (OK / FIX / ASK).
5. FIX인 ID는 **그 ID의 줄 전체를 고친 버전**으로 `data/effects/review/results/REVIEW_127_fixrows.csv`에 쓴다 (12열 표준 형식, REVIEW_RULES 6장).
6. 제출 전에 REVIEW_RULES 8장의 자체 점검을 한다.
7. `data/effects/PROGRESS.md` 맨 아래에 한 줄 추가하고, 작업 브랜치 `chatgpt-workspace`에만 저장한다(`main`은 읽기 전용). 그다음 **멈추고** 보고한다. 다음 주문서는 사용자가 지시할 때만 시작한다.

- 결과 파일 1: `data/effects/review/results/REVIEW_127_verdict.csv`
- 결과 파일 2: `data/effects/review/results/REVIEW_127_fixrows.csv` (FIX가 하나도 없으면 헤더만 있는 파일)
- 보고 형식(한 줄): `REVIEW_127 완료. ID 28/28, OK a / FIX b / ASK c, 불확실: X0….`
- 이 파일에 있는 ID만 다룬다. 다른 ID·다른 파일의 내용을 가져와 섞지 않는다.

## 줄 표기법
현재 줄은 `r번호 | source_span | trigger | condition | cost | target | operation | value | duration | confidence | note` 순서다. `∅`는 빈칸이다. 원문의 `/`는 카드 위 줄바꿈 자리이므로 문장을 이어서 읽는다.

---

### X07921 | 정글버서커 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 강한공포 : 자신보다 낮거나 같은 레벨을 공격시 AP+2. / ☆ 섀도우오라 : 아군 핸드 카드 1을 파괴하고, 섀도우오라 보유 유닛과 같은 속성의 특정 유닛을 다음 위치에 소환한다(2속성소울 소모). / * 정글버서커S(트리언트) : 정령의수목.
- 특수기술: 강한공포
- 현재 줄(검토 대상):
  - r1 | 자신보다 낮거나 같은 레벨을 공격시 AP+2 | on_attack | 상대 레벨 ≤ 자신 레벨 | ∅ | self | modify_stats | ap=+2 | this_attack | medium | 강한공포.
  - r2 | 아군 핸드 카드 1을 파괴하고 | activated | ∅ | 2속성소울 | ally_hand_card_one | discard_card | count=1;from=hand | instant | high | 섀도우오라.
  - r3 | 섀도우오라 보유 유닛과 같은 속성의 특정 유닛을 다음 위치에 소환한다 | activated | 핸드 카드 1 파괴 후 | ∅ | next_ally_field_unit | create_card | card=정령의수목;type=unit;attribute=섀도우오라 보유 유닛 속성 | instant | medium | 해당 유닛의 섀도우오라 소환 카드.

### X07923 | 게이트키퍼 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 공격이용 : 공격시 자신의 AP수치 반만큼(올림) 적 AP를 감소시키고, 감소된 수치만큼 자신의 AP에 더한다. / ☆ 섀도우오라 : 아군 핸드 카드 1을 파괴하고, 섀도우오라 보유 유닛과 같은 속성의 특정 유닛을 다음 위치에 소환한다(2속성소울 소모). / * 게이트키퍼S(리빙) : 리빙캐논.
- 특수기술: 공격이용
- 현재 줄(검토 대상):
  - r1 | 자신의 AP수치 반만큼(올림) 적 AP를 감소시키고 | on_attack | AP ≥ 1 | ∅ | opponent | modify_stats | ap=-(자신 AP/2, 올림) | this_attack | medium | 공격이용.
  - r2 | 감소된 수치만큼 자신의 AP에 더한다 | on_attack | AP ≥ 1 | ∅ | self | modify_stats | ap=+(자신 AP/2, 올림) | this_attack | medium | 공격이용.
  - r3 | 아군 핸드 카드 1을 파괴하고 | activated | ∅ | 2속성소울 | ally_hand_card_one | discard_card | count=1;from=hand | instant | high | 섀도우오라.
  - r4 | 섀도우오라 보유 유닛과 같은 속성의 특정 유닛을 다음 위치에 소환한다 | activated | 핸드 카드 1 파괴 후 | ∅ | next_ally_field_unit | create_card | card=리빙캐논;type=unit;attribute=섀도우오라 보유 유닛 속성 | instant | medium | 해당 유닛의 섀도우오라 소환 카드.

### X07928 | 아너치세르 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 데스브레스 / 적1 파괴시, 아군 소각장에 파괴된 적 유닛의 레벨 만큼 죽음의대지를 생성. / ※ 그로잉 상태가 무한턴 부여되어 소환됩니다. / 그로잉 상태: 소울 코스트시, 1레벨이 영구히 증가하고 턴1의 자리가 홀수면 AP, 짝수면 HP가 1영구히 상승. (10레벨 이상 발동시엔 효과 없음)
- 특수기술: 데스브레스
- 현재 줄(검토 대상):
  - r1 | 적1 파괴시, 아군 소각장에 파괴된 적 유닛의 레벨 만큼 죽음의대지를 생성 | on_kill | 적 유닛 파괴 | ∅ | ally_discard_pile | create_card | card=죽음의대지;count=파괴된 적 유닛 레벨 | instant | medium | 데스브레스.
  - r2 | ※ 그로잉 상태가 무한턴 부여되어 소환됩니다 | on_summon | ∅ | ∅ | self | apply_status | status=그로잉 | persistent | high | ∅
  - r3 | 소울 코스트시, 1레벨이 영구히 증가 | on_soul_cost | 현재 레벨 < 10 | ∅ | self | modify_level | level=+1 | permanent | high | 그로잉 상태. 10레벨 이상이면 발동하지 않음.
  - r4 | 턴1의 자리가 홀수면 AP | on_soul_cost | 현재 레벨 < 10;Turn 1의 자리수 홀수 | ∅ | self | modify_stats | ap=+1 | permanent | medium | 그로잉 상태의 홀수 턴 영구 AP 증가.
  - r5 | 짝수면 HP가 1영구히 상승 | on_soul_cost | 현재 레벨 < 10;Turn 1의 자리수 짝수 | ∅ | self | modify_stats | hp=+1 | permanent | medium | 그로잉 상태의 짝수 턴 영구 HP 증가.

### X07929 | 프렌지이블 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 흡혈공격 / AP1 이상으로 공격시 상대에게 준 HP 데미지의 50%를(올림) 자신의 HP에 더한다. / ※ 그로잉 상태가 무한턴 부여되어 소환됩니다. / 그로잉 상태: 소울 코스트시, 1레벨이 영구히 증가하고 턴1의 자리가 홀수면 AP, 짝수면 HP가 1영구히 상승. (10레벨 이상 발동시엔 효과 없음)
- 특수기술: 흡혈공격
- 현재 줄(검토 대상):
  - r1 | 상대에게 준 HP 데미지의 50%를(올림) 자신의 HP에 더한다 | on_attack | AP ≥ 1 | ∅ | self | modify_stats | hp=+(상대에게 준 HP 피해/2, 올림) | this_attack | medium | 흡혈공격.
  - r2 | ※ 그로잉 상태가 무한턴 부여되어 소환됩니다 | on_summon | ∅ | ∅ | self | apply_status | status=그로잉 | persistent | high | ∅
  - r3 | 소울 코스트시, 1레벨이 영구히 증가 | on_soul_cost | 현재 레벨 < 10 | ∅ | self | modify_level | level=+1 | permanent | high | 그로잉 상태. 10레벨 이상이면 발동하지 않음.
  - r4 | 턴1의 자리가 홀수면 AP | on_soul_cost | 현재 레벨 < 10;Turn 1의 자리수 홀수 | ∅ | self | modify_stats | ap=+1 | permanent | medium | 그로잉 상태의 홀수 턴 영구 AP 증가.
  - r5 | 짝수면 HP가 1영구히 상승 | on_soul_cost | 현재 레벨 < 10;Turn 1의 자리수 짝수 | ∅ | self | modify_stats | hp=+1 | permanent | medium | 그로잉 상태의 짝수 턴 영구 HP 증가.

### X07930 | 프로팅코 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 소울트렌스 / AP1이상으로 공격시, 상대 유닛의 무소울 수만큼 AP를 더해서 공격. / 프로팅코 유닛은 그로잉 상태가 무한턴 부여되어 소환됩니다. / 그로잉 상태: 소울 코스트시, 1레벨이 영구히 증가하고 턴1의 자리가 홀수면 AP, 짝수면 HP가 1 영구히 상승. (10레벨 이상 발동시엔 효과 없음)
- 특수기술: 소울트렌스
- 현재 줄(검토 대상):
  - r1 | 상대 유닛의 무소울 수만큼 AP를 더해서 공격 | on_attack | AP ≥ 1 | ∅ | self | set_attack_power | attack_power=AP+상대 유닛 무소울 수 | this_attack | medium | 소울트렌스.
  - r2 | 프로팅코 유닛은 그로잉 상태가 무한턴 부여되어 소환됩니다 | on_summon | ∅ | ∅ | self | apply_status | status=그로잉 | persistent | high | ∅
  - r3 | 소울 코스트시, 1레벨이 영구히 증가 | on_soul_cost | 현재 레벨 < 10 | ∅ | self | modify_level | level=+1 | permanent | high | 그로잉 상태. 10레벨 이상이면 발동하지 않음.
  - r4 | 턴1의 자리가 홀수면 AP | on_soul_cost | 현재 레벨 < 10;Turn 1의 자리수 홀수 | ∅ | self | modify_stats | ap=+1 | permanent | medium | 그로잉 상태의 홀수 턴 영구 AP 증가.
  - r5 | 짝수면 HP가 1 영구히 상승 | on_soul_cost | 현재 레벨 < 10;Turn 1의 자리수 짝수 | ∅ | self | modify_stats | hp=+1 | permanent | medium | 그로잉 상태의 짝수 턴 영구 HP 증가.

### X07933 | 디제르토 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 공격이용 / 공격시 자신의 AP수치 반만큼(올림) 적 AP를 감소시키고, 감소된 수치만큼 자신의 AP에 더한다. / ※ 그로잉 상태가 무한턴 부여되어 소환됩니다. / 그로잉 상태: 소울 코스트시, 1레벨이 영구히 증가하고 턴1의 자리가 홀수면 AP, 짝수면 HP가 1 영구히 상승. (10레벨 이상 발동시엔 효과 없음)
- 특수기술: 공격이용
- 현재 줄(검토 대상):
  - r1 | 자신의 AP수치 반만큼(올림) 적 AP를 감소시키고 | on_attack | ∅ | ∅ | opponent | modify_stats | ap=-(자신 AP/2, 올림) | this_attack | medium | 공격이용.
  - r2 | 감소된 수치만큼 자신의 AP에 더한다 | on_attack | ∅ | ∅ | self | modify_stats | ap=+(자신 AP/2, 올림) | this_attack | medium | 공격이용.
  - r3 | ※ 그로잉 상태가 무한턴 부여되어 소환됩니다 | on_summon | ∅ | ∅ | self | apply_status | status=그로잉 | persistent | high | ∅
  - r4 | 소울 코스트시, 1레벨이 영구히 증가 | on_soul_cost | 현재 레벨 < 10 | ∅ | self | modify_level | level=+1 | permanent | high | 그로잉 상태. 10레벨 이상이면 발동하지 않음.
  - r5 | 턴1의 자리가 홀수면 AP | on_soul_cost | 현재 레벨 < 10;Turn 1의 자리수 홀수 | ∅ | self | modify_stats | ap=+1 | permanent | medium | 그로잉 상태의 홀수 턴 영구 AP 증가.
  - r6 | 짝수면 HP가 1 영구히 상승 | on_soul_cost | 현재 레벨 < 10;Turn 1의 자리수 짝수 | ∅ | self | modify_stats | hp=+1 | permanent | medium | 그로잉 상태의 짝수 턴 영구 HP 증가.

### X07934 | 이서리얼 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 기선제압 : 적군이 아군보다 이하 레벨일 경우 데미지를 1 덜 받는다. / ※ 그로잉 상태가 무한턴 부여되어 소환됩니다. / 그로잉 상태: 소울 코스트시, 1레벨이 영구히 증가하고 턴1의 자리가 홀수면 AP, 짝수면 HP가 1 영구히 상승. (10레벨 이상 발동시엔 효과 없음)
- 특수기술: 기선제압
- 현재 줄(검토 대상):
  - r1 | 적군이 아군보다 이하 레벨일 경우 데미지를 1 덜 받는다 | on_damaged | 공격한 적 유닛 레벨 ≤ 자신 레벨 | ∅ | self | reduce_damage_taken | damage=-1 | this_attack | medium | 기선제압.
  - r2 | ※ 그로잉 상태가 무한턴 부여되어 소환됩니다 | on_summon | ∅ | ∅ | self | apply_status | status=그로잉 | persistent | high | ∅
  - r3 | 소울 코스트시, 1레벨이 영구히 증가 | on_soul_cost | 현재 레벨 < 10 | ∅ | self | modify_level | level=+1 | permanent | high | 그로잉 상태. 10레벨 이상이면 발동하지 않음.
  - r4 | 턴1의 자리가 홀수면 AP | on_soul_cost | 현재 레벨 < 10;Turn 1의 자리수 홀수 | ∅ | self | modify_stats | ap=+1 | permanent | medium | 그로잉 상태의 홀수 턴 영구 AP 증가.
  - r5 | 짝수면 HP가 1 영구히 상승 | on_soul_cost | 현재 레벨 < 10;Turn 1의 자리수 짝수 | ∅ | self | modify_stats | hp=+1 | permanent | medium | 그로잉 상태의 짝수 턴 영구 HP 증가.

### X07935 | 아너치세르 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 데스브레스 / 적1 파괴시, 아군 소각장에 파괴된 적 유닛의 레벨 만큼 죽음의대지를 생성. / ※ 그로잉 상태가 무한턴 부여되어 소환됩니다. / 그로잉 상태: 소울 코스트시, 1레벨이 영구히 증가하고 턴1의 자리가 홀수면 AP, 짝수면 HP가 1영구히 상승. (10레벨 이상 발동시엔 효과 없음) / 섀도우오라(3속성소울) : 적 필드 맨 뒤 유닛에게 의문공격기술을 1턴간 부여 / 의문공격 : 공격시 자신의 AP의 홀짝과 턴 1의 자리수 홀짝이 같으면 아군 핸드로 이동(데미지 주기 전 이동). / ▶ 핸드 빈공간이 없을 경우 의문공격은 발동하지 않습니다.
- 특수기술: 데스브레스/의문공격
- 현재 줄(검토 대상):
  - r1 | 적1 파괴시, 아군 소각장에 파괴된 적 유닛의 레벨 만큼 죽음의대지를 생성 | on_kill | 적 유닛 파괴 | ∅ | ally_discard_pile | create_card | card=죽음의대지;count=파괴된 적 유닛 레벨 | instant | medium | 데스브레스.
  - r2 | ※ 그로잉 상태가 무한턴 부여되어 소환됩니다 | on_summon | ∅ | ∅ | self | apply_status | status=그로잉 | persistent | high | ∅
  - r3 | 소울 코스트시, 1레벨이 영구히 증가 | on_soul_cost | 현재 레벨 < 10 | ∅ | self | modify_level | level=+1 | permanent | high | 그로잉 상태. 10레벨 이상이면 발동하지 않음.
  - r4 | 턴1의 자리가 홀수면 AP | on_soul_cost | 현재 레벨 < 10;Turn 1의 자리수 홀수 | ∅ | self | modify_stats | ap=+1 | permanent | medium | 그로잉 상태의 홀수 턴 영구 AP 증가.
  - r5 | 짝수면 HP가 1영구히 상승 | on_soul_cost | 현재 레벨 < 10;Turn 1의 자리수 짝수 | ∅ | self | modify_stats | hp=+1 | permanent | medium | 그로잉 상태의 짝수 턴 영구 HP 증가.
  - r6 | 적 필드 맨 뒤 유닛에게 의문공격기술을 1턴간 부여 | activated | ∅ | 3속성소울 | last_enemy_field_unit | grant_skill | skill=의문공격 | n_turns:1 | high | 섀도우오라.
  - r7 | 자신의 AP의 홀짝과 턴 1의 자리수 홀짝이 같으면 아군 핸드로 이동(데미지 주기 전 이동) | on_attack | AP 홀짝=Turn 1의 자리수 홀짝;아군 핸드 빈공간 존재 | ∅ | last_enemy_field_unit | move_card | destination=ally_hand;before_damage=true | instant | medium | 의문공격 기술을 부여받은 적 필드 맨 뒤 유닛 자신의 AP 홀짝과 턴 1의 자리수 홀짝이 같으면, 데미지를 주기 전에 그 유닛의 소유자 핸드로 이동. 핸드 빈 공간 필요.

### X07936 | 프렌지이블 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 흡혈공격 / AP1 이상으로 공격시 상대에게 준 HP 데미지의 50%를(올림) 자신의 HP에 더한다. / ※ 그로잉 상태가 무한턴 부여되어 소환됩니다. / 그로잉 상태: 소울 코스트시, 1레벨이 영구히 증가하고 턴1의 자리가 홀수면 AP, 짝수면 HP가 1영구히 상승. (10레벨 이상 발동시엔 효과 없음) / 섀도우오라(3속성소울) : 적 필드 맨 뒤 유닛에게 의문공격기술을 1턴간 부여 / 의문공격 : 공격시 자신의 AP의 홀짝과 턴 1의 자리수 홀짝이 같으면 아군 핸드로 이동(데미지 주기 전 이동). / ▶ 핸드 빈공간이 없을 경우 의문공격은 발동하지 않습니다.
- 특수기술: 흡혈공격/의문공격
- 현재 줄(검토 대상):
  - r1 | 상대에게 준 HP 데미지의 50%를(올림) 자신의 HP에 더한다 | on_attack | AP ≥ 1 | ∅ | self | modify_stats | hp=+(상대에게 준 HP 피해/2, 올림) | this_attack | medium | 흡혈공격.
  - r2 | ※ 그로잉 상태가 무한턴 부여되어 소환됩니다 | on_summon | ∅ | ∅ | self | apply_status | status=그로잉 | persistent | high | ∅
  - r3 | 소울 코스트시, 1레벨이 영구히 증가 | on_soul_cost | 현재 레벨 < 10 | ∅ | self | modify_level | level=+1 | permanent | high | 그로잉 상태. 10레벨 이상이면 발동하지 않음.
  - r4 | 턴1의 자리가 홀수면 AP | on_soul_cost | 현재 레벨 < 10;Turn 1의 자리수 홀수 | ∅ | self | modify_stats | ap=+1 | permanent | medium | 그로잉 상태의 홀수 턴 영구 AP 증가.
  - r5 | 짝수면 HP가 1영구히 상승 | on_soul_cost | 현재 레벨 < 10;Turn 1의 자리수 짝수 | ∅ | self | modify_stats | hp=+1 | permanent | medium | 그로잉 상태의 짝수 턴 영구 HP 증가.
  - r6 | 적 필드 맨 뒤 유닛에게 의문공격기술을 1턴간 부여 | activated | ∅ | 3속성소울 | last_enemy_field_unit | grant_skill | skill=의문공격 | n_turns:1 | high | 섀도우오라.
  - r7 | 자신의 AP의 홀짝과 턴 1의 자리수 홀짝이 같으면 아군 핸드로 이동(데미지 주기 전 이동) | on_attack | AP 홀짝=Turn 1의 자리수 홀짝;아군 핸드 빈공간 존재 | ∅ | last_enemy_field_unit | move_card | destination=ally_hand;before_damage=true | instant | medium | 의문공격 기술을 부여받은 적 필드 맨 뒤 유닛 자신의 AP 홀짝과 턴 1의 자리수 홀짝이 같으면, 데미지를 주기 전에 그 유닛의 소유자 핸드로 이동. 핸드 빈 공간 필요.

### X07937 | 프로팅코 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 소울트렌스 / AP1이상으로 공격시, 상대 유닛의 무소울 수만큼 AP를 더해서 공격. / 프로팅코 유닛은 그로잉 상태가 무한턴 부여되어 소환됩니다. / 그로잉 상태: 소울 코스트시, 1레벨이 영구히 증가하고 턴1의 자리가 홀수면 AP, 짝수면 HP가 1 영구히 상승. (10레벨 이상 발동시엔 효과 없음) / 섀도우오라(3속성소울) : 적 필드 맨 뒤 유닛에게 의문공격기술을 1턴간 부여 / 의문공격 : 공격시 자신의 AP의 홀짝과 턴 1의 자리수 홀짝이 같으면 아군 핸드로 이동(데미지 주기 전 이동). / ▶ 핸드 빈공간이 없을 경우 의문공격은 발동하지 않습니다.
- 특수기술: 소울트렌스/의문공격
- 현재 줄(검토 대상):
  - r1 | 상대 유닛의 무소울 수만큼 AP를 더해서 공격 | on_attack | AP ≥ 1 | ∅ | self | set_attack_power | attack_power=AP+상대 유닛 무소울 수 | this_attack | medium | 소울트렌스.
  - r2 | 프로팅코 유닛은 그로잉 상태가 무한턴 부여되어 소환됩니다 | on_summon | ∅ | ∅ | self | apply_status | status=그로잉 | persistent | high | ∅
  - r3 | 소울 코스트시, 1레벨이 영구히 증가 | on_soul_cost | 현재 레벨 < 10 | ∅ | self | modify_level | level=+1 | permanent | high | 그로잉 상태. 10레벨 이상이면 발동하지 않음.
  - r4 | 턴1의 자리가 홀수면 AP | on_soul_cost | 현재 레벨 < 10;Turn 1의 자리수 홀수 | ∅ | self | modify_stats | ap=+1 | permanent | medium | 그로잉 상태의 홀수 턴 영구 AP 증가.
  - r5 | 짝수면 HP가 1 영구히 상승 | on_soul_cost | 현재 레벨 < 10;Turn 1의 자리수 짝수 | ∅ | self | modify_stats | hp=+1 | permanent | medium | 그로잉 상태의 짝수 턴 영구 HP 증가.
  - r6 | 적 필드 맨 뒤 유닛에게 의문공격기술을 1턴간 부여 | activated | ∅ | 3속성소울 | last_enemy_field_unit | grant_skill | skill=의문공격 | n_turns:1 | high | 섀도우오라.
  - r7 | 자신의 AP의 홀짝과 턴 1의 자리수 홀짝이 같으면 아군 핸드로 이동(데미지 주기 전 이동) | on_attack | AP 홀짝=Turn 1의 자리수 홀짝;아군 핸드 빈공간 존재 | ∅ | last_enemy_field_unit | move_card | destination=ally_hand;before_damage=true | instant | medium | 의문공격 기술을 부여받은 적 필드 맨 뒤 유닛 자신의 AP 홀짝과 턴 1의 자리수 홀짝이 같으면, 데미지를 주기 전에 그 유닛의 소유자 핸드로 이동. 핸드 빈 공간 필요.

### X07938 | 마리포사 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 기술간파 / AP1 이상으로 공격시 적군 기술 보유 유닛이면 AP,DP = 0이 된다. / ※ 그로잉 상태가 무한턴 부여되어 소환됩니다. / 그로잉 상태: 소울 코스트시, 1레벨이 영구히 증가하고 턴1의 자리가 홀수면 AP, 짝수면 HP가 1 영구히 상승. (10레벨 이상 발동시엔 효과 없음) / 섀도우오라(3속성소울) : 적 필드 맨 뒤 유닛에게 의문공격기술을 1턴간 부여 / 의문공격 : 공격시 자신의 AP의 홀짝과 턴 1의 자리수 홀짝이 같으면 아군 핸드로 이동(데미지 주기 전 이동). / ▶ 핸드 빈공간이 없을 경우 의문공격은 발동하지 않습니다.
- 특수기술: 기술간파/의문공격
- 현재 줄(검토 대상):
  - r1 | 적군 기술 보유 유닛이면 AP,DP = 0이 된다 | on_attack | AP ≥ 1; 적군 기술 보유 유닛 | ∅ | opponent | set_stats | ap=0;dp=0 | n_turns:1 | high | 기술간파.
  - r2 | ※ 그로잉 상태가 무한턴 부여되어 소환됩니다 | on_summon | ∅ | ∅ | self | apply_status | status=그로잉 | persistent | high | ∅
  - r3 | 소울 코스트시, 1레벨이 영구히 증가 | on_soul_cost | 현재 레벨 < 10 | ∅ | self | modify_level | level=+1 | permanent | high | 그로잉 상태. 10레벨 이상이면 발동하지 않음.
  - r4 | 턴1의 자리가 홀수면 AP | on_soul_cost | 현재 레벨 < 10;Turn 1의 자리수 홀수 | ∅ | self | modify_stats | ap=+1 | permanent | medium | 그로잉 상태의 홀수 턴 영구 AP 증가.
  - r5 | 짝수면 HP가 1 영구히 상승 | on_soul_cost | 현재 레벨 < 10;Turn 1의 자리수 짝수 | ∅ | self | modify_stats | hp=+1 | permanent | medium | 그로잉 상태의 짝수 턴 영구 HP 증가.
  - r6 | 적 필드 맨 뒤 유닛에게 의문공격기술을 1턴간 부여 | activated | ∅ | 3속성소울 | last_enemy_field_unit | grant_skill | skill=의문공격 | n_turns:1 | high | 섀도우오라.
  - r7 | 자신의 AP의 홀짝과 턴 1의 자리수 홀짝이 같으면 아군 핸드로 이동(데미지 주기 전 이동) | on_attack | AP 홀짝=Turn 1의 자리수 홀짝;아군 핸드 빈공간 존재 | ∅ | last_enemy_field_unit | move_card | destination=ally_hand;before_damage=true | instant | medium | 의문공격 기술을 부여받은 적 필드 맨 뒤 유닛 자신의 AP 홀짝과 턴 1의 자리수 홀짝이 같으면, 데미지를 주기 전에 그 유닛의 소유자 핸드로 이동. 핸드 빈 공간 필요.

### X07939 | 멜스나리온 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 약탈공격 / AP 1이상으로 공격시, 자신과 상대의 코인 수 차이만큼 추가데미지. / ※ 그로잉 상태가 무한턴 부여되어 소환됩니다. / 그로잉 상태: 소울 코스트시, 1레벨이 영구히 증가하고 턴1의 자리가 홀수면 AP, 짝수면 HP가 1 영구히 상승. (10레벨 이상 발동시엔 효과 없음) / 섀도우오라(3속성소울) : 적 필드 맨 뒤 유닛에게 의문공격기술을 1턴간 부여 / 의문공격 : 공격시 자신의 AP의 홀짝과 턴 1의 자리수 홀짝이 같으면 아군 핸드로 이동(데미지 주기 전 이동). / ▶ 핸드 빈공간이 없을 경우 의문공격은 발동하지 않습니다.
- 특수기술: 약탈공격/의문공격
- 현재 줄(검토 대상):
  - r1 | 자신과 상대의 코인 수 차이만큼 추가데미지 | on_attack | AP ≥ 1 | ∅ | opponent | add_bonus_damage | abs(자신의 코인 수-상대의 코인 수) | this_attack | high | X00410 사용자 확정 절댓값 규칙 적용.
  - r2 | ※ 그로잉 상태가 무한턴 부여되어 소환됩니다 | on_summon | ∅ | ∅ | self | apply_status | status=그로잉 | persistent | high | ∅
  - r3 | 소울 코스트시, 1레벨이 영구히 증가 | on_soul_cost | 현재 레벨 < 10 | ∅ | self | modify_level | level=+1 | permanent | high | 그로잉 상태. 10레벨 이상이면 발동하지 않음.
  - r4 | 턴1의 자리가 홀수면 AP | on_soul_cost | 현재 레벨 < 10;Turn 1의 자리수 홀수 | ∅ | self | modify_stats | ap=+1 | permanent | medium | 그로잉 상태의 홀수 턴 영구 AP 증가.
  - r5 | 짝수면 HP가 1 영구히 상승 | on_soul_cost | 현재 레벨 < 10;Turn 1의 자리수 짝수 | ∅ | self | modify_stats | hp=+1 | permanent | medium | 그로잉 상태의 짝수 턴 영구 HP 증가.
  - r6 | 적 필드 맨 뒤 유닛에게 의문공격기술을 1턴간 부여 | activated | ∅ | 3속성소울 | last_enemy_field_unit | grant_skill | skill=의문공격 | n_turns:1 | high | 섀도우오라.
  - r7 | 자신의 AP의 홀짝과 턴 1의 자리수 홀짝이 같으면 아군 핸드로 이동(데미지 주기 전 이동) | on_attack | AP 홀짝=Turn 1의 자리수 홀짝;아군 핸드 빈공간 존재 | ∅ | last_enemy_field_unit | move_card | destination=ally_hand;before_damage=true | instant | medium | 의문공격 기술을 부여받은 적 필드 맨 뒤 유닛 자신의 AP 홀짝과 턴 1의 자리수 홀짝이 같으면, 데미지를 주기 전에 그 유닛의 소유자 핸드로 이동. 핸드 빈 공간 필요.

### X07940 | 디제르토 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 공격이용 / 공격시 자신의 AP수치 반만큼(올림) 적 AP를 감소시키고, 감소된 수치만큼 자신의 AP에 더한다. / ※ 그로잉 상태가 무한턴 부여되어 소환됩니다. / 그로잉 상태: 소울 코스트시, 1레벨이 영구히 증가하고 턴1의 자리가 홀수면 AP, 짝수면 HP가 1영구히 상승. (10레벨 이상 발동시엔 효과 없음) / 섀도우오라(3속성소울) : 적 필드 맨 뒤 유닛에게 의문공격기술을 1턴간 부여 / 의문공격 : 공격시 자신의 AP의 홀짝과 턴 1의 자리수 홀짝이 같으면 아군 핸드로 이동(데미지 주기 전 이동). / ▶ 핸드 빈공간이 없을 경우 의문공격은 발동하지 않습니다.
- 특수기술: 공격이용/의문공격
- 현재 줄(검토 대상):
  - r1 | 자신의 AP수치 반만큼(올림) 적 AP를 감소시키고 | on_attack | ∅ | ∅ | opponent | modify_stats | ap=-(자신 AP/2, 올림) | this_attack | medium | 공격이용.
  - r2 | 감소된 수치만큼 자신의 AP에 더한다 | on_attack | ∅ | ∅ | self | modify_stats | ap=+(자신 AP/2, 올림) | this_attack | medium | 공격이용.
  - r3 | ※ 그로잉 상태가 무한턴 부여되어 소환됩니다 | on_summon | ∅ | ∅ | self | apply_status | status=그로잉 | persistent | high | ∅
  - r4 | 소울 코스트시, 1레벨이 영구히 증가 | on_soul_cost | 현재 레벨 < 10 | ∅ | self | modify_level | level=+1 | permanent | high | 그로잉 상태. 10레벨 이상이면 발동하지 않음.
  - r5 | 턴1의 자리가 홀수면 AP | on_soul_cost | 현재 레벨 < 10;Turn 1의 자리수 홀수 | ∅ | self | modify_stats | ap=+1 | permanent | medium | 그로잉 상태의 홀수 턴 영구 AP 증가.
  - r6 | 짝수면 HP가 1영구히 상승 | on_soul_cost | 현재 레벨 < 10;Turn 1의 자리수 짝수 | ∅ | self | modify_stats | hp=+1 | permanent | medium | 그로잉 상태의 짝수 턴 영구 HP 증가.
  - r7 | 적 필드 맨 뒤 유닛에게 의문공격기술을 1턴간 부여 | activated | ∅ | 3속성소울 | last_enemy_field_unit | grant_skill | skill=의문공격 | n_turns:1 | high | 섀도우오라.
  - r8 | 자신의 AP의 홀짝과 턴 1의 자리수 홀짝이 같으면 아군 핸드로 이동(데미지 주기 전 이동) | on_attack | AP 홀짝=Turn 1의 자리수 홀짝;아군 핸드 빈공간 존재 | ∅ | last_enemy_field_unit | move_card | destination=ally_hand;before_damage=true | instant | medium | 의문공격 기술을 부여받은 적 필드 맨 뒤 유닛 자신의 AP 홀짝과 턴 1의 자리수 홀짝이 같으면, 데미지를 주기 전에 그 유닛의 소유자 핸드로 이동. 핸드 빈 공간 필요.

### X07941 | 이서리얼 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 기선제압 / 적군이 아군보다 이하 레벨일 경우 데미지를 1 덜 받는다. / ※ 그로잉 상태가 무한턴 부여되어 소환됩니다. / 그로잉 상태: 소울 코스트시, 1레벨이 영구히 증가하고 턴1의 자리가 홀수면 AP, 짝수면 HP가 1 영구히 상승. (10레벨 이상 발동시엔 효과 없음) / 섀도우오라(3속성소울) : 적 필드 맨 뒤 유닛에게 의문공격기술을 1턴간 부여 / 의문공격 : 공격시 자신의 AP의 홀짝과 턴 1의 자리수 홀짝이 같으면 아군 핸드로 이동(데미지 주기 전 이동). / ▶ 핸드 빈공간이 없을 경우 의문공격은 발동하지 않습니다.
- 특수기술: 기선제압/의문공격
- 현재 줄(검토 대상):
  - r1 | 적군이 아군보다 이하 레벨일 경우 데미지를 1 덜 받는다 | on_damaged | 공격한 적 유닛 레벨 ≤ 자신 레벨 | ∅ | self | reduce_damage_taken | damage=-1 | this_attack | medium | 기선제압.
  - r2 | ※ 그로잉 상태가 무한턴 부여되어 소환됩니다 | on_summon | ∅ | ∅ | self | apply_status | status=그로잉 | persistent | high | ∅
  - r3 | 소울 코스트시, 1레벨이 영구히 증가하고 | on_soul_cost | 현재 레벨 < 10 | ∅ | self | modify_level | level=+1 | permanent | high | 10레벨 이상이면 그로잉 효과 미발동.
  - r4 | 턴1의 자리가 홀수면 AP | on_soul_cost | 현재 레벨 < 10;Turn 1의 자리수 홀수 | ∅ | self | modify_stats | ap=+1 | permanent | medium | ∅
  - r5 | 짝수면 HP가 1 영구히 상승 | on_soul_cost | 현재 레벨 < 10;Turn 1의 자리수 짝수 | ∅ | self | modify_stats | hp=+1 | permanent | medium | ∅

### X07942 | 세인트히어로 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 솔버스트 : 준비턴에 남은 무소울만큼 자신의 AP에 더하여 공격한다. / ※ 해당 유닛은 소환시 중급 히어로 상태가 무한턴 부여되어 소환됩니다. / 중급 히어로 상태 : 기존 히어로상태에 추가적으로 자신과 같은 속성의 유소울만을 생성 하는 지형 갯수에 따라 코인변화. 같은 속성 유소울만을 생성하는 지형 갯수에 따라 코인 증가 (무소울 생성 여부는 관계 없음. 독도, 소원의달 포함) / 1~5개 : AC/HC+1 / 6~7개 : C+1 / 8~9개 : AC/HC+2 / 10개 : C+2, 코인확률+5% / 히어로 상태 : 아군 생성 유소울이 히어로 상태유닛과 동일 속성의 유소울만 생성하면, 생성 유소울수에 따라 공체 증가.(1~5:AP+1, 6~10:HP+1, 11~15:AP/HP+1, 16:AP/DP/HP+1, 17:AP+2,DP/HP+1, 18:AP/DP+2,HP+1, 19:AP/DP/HP+2...순으로 증가)
- 특수기술: 솔버스트
- 현재 줄(검토 대상):
  - r1 | 준비턴에 남은 무소울만큼 자신의 AP에 더하여 공격한다 | on_attack | 준비턴 잔여 무소울 | ∅ | self | set_attack_power | attack_power=AP+준비턴 잔여 무소울 | this_attack | medium | 솔버스트.
  - r2 | 해당 유닛은 소환시 중급 히어로 상태가 무한턴 부여되어 소환됩니다 | on_summon | ∅ | ∅ | self | apply_status | status=중급히어로 | persistent | high | ∅
  - r3 | 1~5:AP+1 | passive | 동일 속성 유소울 생성량 1~5 | ∅ | self | modify_stats | ap=+1 | persistent | medium | 히어로 상태 공방체 표.
  - r4 | 6~10:HP+1 | passive | 동일 속성 유소울 생성량 6~10 | ∅ | self | modify_stats | hp=+1 | persistent | medium | 히어로 상태 공방체 표.
  - r5 | 11~15:AP/HP+1 | passive | 동일 속성 유소울 생성량 11~15 | ∅ | self | modify_stats | ap=+1;hp=+1 | persistent | medium | 히어로 상태 공방체 표.
  - r6 | 16:AP/DP/HP+1 | passive | 동일 속성 유소울 생성량 16 | ∅ | self | modify_stats | ap=+1;dp=+1;hp=+1 | persistent | medium | 히어로 상태 공방체 표.
  - r7 | 17:AP+2,DP/HP+1 | passive | 동일 속성 유소울 생성량 17 | ∅ | self | modify_stats | ap=+2;dp=+1;hp=+1 | persistent | medium | 히어로 상태 공방체 표.
  - r8 | 18:AP/DP+2,HP+1 | passive | 동일 속성 유소울 생성량 18 | ∅ | self | modify_stats | ap=+2;dp=+2;hp=+1 | persistent | medium | 히어로 상태 공방체 표.
  - r9 | 19:AP/DP/HP+2...순으로 증가 | passive | 동일 속성 유소울 생성량 19 이상 | ∅ | self | modify_stats | ap=+2;dp=+2;hp=+2;계속 증가 | persistent | low | 히어로 상태 공방체 표.
  - r10 | 1~5개 : AC/HC+1 | passive | 동일 속성 유소울만 생성하는 아군 지형 1~5개 | ∅ | self | modify_coin | ap_coin=+1;hp_coin=+1 | persistent | medium | AC/HC 원문 부가 수치 보존. 약어의 의미는 미확정.; C/AC/DC/HC=코인 계열(사용자 확인 12-10)
  - r11 | C+1 | passive | 동일 속성 유소울만 생성하는 아군 지형 6~7개 | ∅ | self | modify_coin | coin=+1 | persistent | medium | C 약어 의미 미확정. 원문 부가 수치 별도 보존.; C/AC/DC/HC=코인 계열(사용자 확인 12-10)
  - r12 | 8~9개 : AC/HC+2 | passive | 동일 속성 유소울만 생성하는 아군 지형 8~9개 | ∅ | self | modify_coin | ap_coin=+2;hp_coin=+2 | persistent | medium | AC/HC 원문 부가 수치 보존. 약어의 의미는 미확정.; C/AC/DC/HC=코인 계열(사용자 확인 12-10)
  - r13 | C+2 | passive | 동일 속성 유소울만 생성하는 아군 지형 10개 | ∅ | self | modify_coin | coin=+2 | persistent | medium | C 약어 의미 미확정. 원문 부가 수치 별도 보존.; C/AC/DC/HC=코인 계열(사용자 확인 12-10)
  - r14 | 코인확률+5% | passive | 동일 속성 유소울만 생성하는 아군 지형 10개 | ∅ | self | modify_coin | coin_rate=+5% | persistent | medium | ∅

### X07944 | 케이지 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 강한공포 : 자신보다 낮거나 같은 레벨을 공격시 AP+2 / 기선제압 : 적군이 아군보다 이하 레벨일 경우 데미지를 1 덜 받는다. / ▶ 케이지는 소환시 훈련상태가 무한턴 부여되어 소환되며, 오오라를 가지고 있습니다. / ★ 훈련상태: 아군 필드 훈련 상태가 부여된 유닛수만큼 공방체 +1 / ☆ 훈련 오오라: 자신을 제외한 훈련상태를 가진 아군 유닛들은 아군 백필드 지형수에 따라 레벨증가. (홀수: 레벨+2, 짝수: 레벨+1, 자신의 속성소울로 증가)
- 특수기술: 강한공포/기선제압
- 현재 줄(검토 대상):
  - r1 | 자신보다 낮거나 같은 레벨을 공격시 AP+2 | on_attack | 상대 레벨 ≤ 자신 레벨 | ∅ | self | modify_stats | ap=+2 | this_attack | medium | 강한공포.
  - r2 | 적군이 아군보다 이하 레벨일 경우 데미지를 1 덜 받는다 | on_damaged | 공격한 적 유닛 레벨 ≤ 자신 레벨 | ∅ | self | reduce_damage_taken | damage=-1 | this_attack | medium | 기선제압.
  - r3 | 케이지는 소환시 훈련상태가 무한턴 부여되어 소환 | on_summon | ∅ | ∅ | self | apply_status | status=훈련 | persistent | high | ∅
  - r4 | 아군 필드 훈련 상태가 부여된 유닛수만큼 공방체 +1 | passive | 훈련 상태 아군 필드 유닛 수(자신 포함) | ∅ | self | modify_stats | ap=+(훈련 상태 아군 수);dp=+(훈련 상태 아군 수);hp=+(훈련 상태 아군 수) | persistent | medium | 훈련상태 효과.
  - r5 | 자신을 제외한 훈련상태를 가진 아군 유닛들은 아군 백필드 지형수에 따라 레벨증가 | passive | 훈련 상태 아군 유닛;자신 제외;아군 백필드 지형 수 홀짝 | 자신 속성 소울 | all_allies | modify_level | 홀수=level+2;짝수=level+1;자신 속성 소울로 증가 | while_on_field | medium | 훈련 오오라. 훈련 상태가 있는 아군 유닛 대상.

### X07945 | 소울서머너 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 강한공포 : 자신보다 낮거나 같은 레벨을 공격시 AP+2. / ☆ 섀도우오라(자신속성 2소울) ●● - 아군 핸드카드1을 소울콜링 마법 카드로 교체. / ▶ 해당 유닛은 섀도우오라를 가지고 있습니다. / ▶ 준비턴에 필요 소울을 확보한 상태에서 섀도우오라 아이콘을 클릭하여 사용하실 수 있습니다.
- 특수기술: 강한공포
- 현재 줄(검토 대상):
  - r1 | 자신보다 낮거나 같은 레벨을 공격시 AP+2 | on_attack | 상대 레벨 ≤ 자신 레벨 | ∅ | self | modify_stats | ap=+2 | this_attack | medium | 강한공포.
  - r2 | 아군 핸드카드1을 소울콜링 마법 카드로 교체 | activated | ∅ | 자신 속성 2소울 | ally_hand_card_one | transform_card | card=소울콜링;type=magic | instant | high | 섀도우오라.

### X07946 | 이블워리어 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: ◈ 섀도우능력 보유 : 필요 소울 충족 시, 우측 아이콘을 더블 클릭하여 사용할 수 있습니다. / ★ 흡혈공격 : AP 1 이상으로 공격시 상대에게 준 데미지의 50%를 자신의 HP에 더한다. / ☆ 섀도우오라(마법교체) ●● : 아군 핸드카드를 레드레이지로 교체.▶ 상성효과 :.화염무구전사 → 이블워리어S : AP/HP+2.이블워리어S → 화염무구전사 : AP+1, HP+2
- 특수기술: 흡혈공격
- 현재 줄(검토 대상):
  - r1 | AP 1 이상으로 공격시 상대에게 준 데미지의 50%를 자신의 HP에 더한다 | on_attack | AP ≥ 1 | ∅ | self | modify_stats | hp=+(상대에게 준 피해×0.5) | this_attack | medium | 흡혈공격. 반올림 방식은 원문에 없어 별도 추정하지 않음.
  - r2 | 아군 핸드카드를 레드레이지로 교체 | activated | ∅ | 자신 속성 2소울 | ally_hand_card_one | transform_card | card=레드레이지;type=magic | instant | high | 섀도우오라.
  - r3 | 화염무구전사 → 이블워리어S : AP/HP+2 | passive | 상성 방향=화염무구전사 → 이블워리어S | ∅ | self | modify_stats | ap=+2;hp=+2 | while_on_field | medium | ∅
  - r4 | 이블워리어S → 화염무구전사 : AP+1, HP+2 | passive | 상성 방향=이블워리어S → 화염무구전사 | ∅ | self | modify_stats | ap=+1;hp=+2 | while_on_field | medium | ∅

### X07949 | 인탱글러 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 공격이용 : 공격시 자신의 AP수치 반만큼(올림) 적 AP를 감소시키고, 감소된 수치만큼 자신의 AP에 더한다. / ☆ 섀도우오라(자신속성 2소울) ●● - 아군 핸드카드1을 침입자봉쇄 마법 카드로 교체. / ▶ 해당 유닛은 섀도우오라를 가지고 있습니다. / ▶ 준비턴에 필요 소울을 확보한 상태에서 섀도우오라 아이콘을 클릭하여 사용하실 수 있습니다.
- 특수기술: 공격이용
- 현재 줄(검토 대상):
  - r1 | 자신의 AP수치 반만큼(올림) 적 AP를 감소시키고 | on_attack | ∅ | ∅ | opponent | modify_stats | ap=-(자신 AP/2, 올림) | this_attack | medium | 공격이용.
  - r2 | 감소된 수치만큼 자신의 AP에 더한다 | on_attack | ∅ | ∅ | self | modify_stats | ap=+(자신 AP/2, 올림) | this_attack | medium | 공격이용.
  - r3 | 아군 핸드카드1을 침입자봉쇄 마법 카드로 교체 | activated | ∅ | 자신 속성 2소울 | ally_hand_card_one | transform_card | card=침입자봉쇄;type=magic | instant | high | 섀도우오라.

### X07953 | 헤븐가이드 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 소울트렌스 : AP1이상으로 공격시, 상대 유닛의 무소울 수만큼 AP를 더해서 공격. / ☆ 섀도우오라(자신속성 2소울) ●● - 아군 핸드카드1을 도서전달 카드로 교체. / ▶ 해당 유닛은 섀도우오라를 가지고 있습니다. / ▶ 준비턴에 필요 소울을 확보한 상태에서 섀도우오라 아이콘을 클릭하여 사용하실 수 있습니다.
- 특수기술: 소울트렌스
- 현재 줄(검토 대상):
  - r1 | 상대 유닛의 무소울 수만큼 AP를 더해서 공격 | on_attack | AP ≥ 1 | ∅ | self | set_attack_power | attack_power=AP+상대 유닛 무소울 수 | this_attack | medium | 소울트렌스.
  - r2 | 아군 핸드카드1을 도서전달 카드로 교체 | activated | ∅ | 자신 속성 2소울 | ally_hand_card_one | transform_card | card=도서전달;type=magic | instant | high | 섀도우오라.

### X07964 | 꼬마대장 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 용맹공격 : 자신보다 높거나 같은 레벨을 공격시 자신의 AP+1. / 훈련 상태 : 아군 필드 훈련 상태가 부여된 유닛수만큼 공방체가 증가. / ☆ 상성효과 : 장착시 AP/HP+1. / ☆ 상성카드 : 생일파티. / ▶ 해당 유닛은 소환시 훈련상태가 무한턴으로 부여되어 소환됩니다.
- 특수기술: 용맹공격
- 현재 줄(검토 대상):
  - r1 | 자신보다 높거나 같은 레벨을 공격시 자신의 AP+1 | on_attack | 상대 레벨 ≥ 자신 레벨 | ∅ | opponent | add_bonus_damage | 1 | this_attack | high | 용맹공격: AP 증감이 아닌 추가 데미지로 분류.
  - r2 | 아군 필드 훈련 상태가 부여된 유닛수만큼 공방체가 증가 | passive | 훈련 상태 아군 필드 유닛 수(자신 포함) | ∅ | self | modify_stats | ap=+(훈련 상태 아군 수);dp=+(훈련 상태 아군 수);hp=+(훈련 상태 아군 수) | persistent | medium | 훈련 상태.
  - r3 | 장착시 AP/HP+1 | on_equip | 생일파티 장착 | ∅ | self | modify_stats | ap=+1;hp=+1 | while_equipped | medium | 상성효과. 상성카드 생일파티가 장착된 동안.
  - r4 | 해당 유닛은 소환시 훈련상태가 무한턴으로 부여되어 소환됩니다 | on_summon | ∅ | ∅ | self | apply_status | status=훈련 | persistent | high | ∅

### X07967 | 길탄 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 실드어택 : AP 1이상 공격시, 적 유닛과 자신의 DP수치 차이만큼 추가데미지를 준다. / ☆ 섀도우오라(●●●) : 적 필드 상태 있는 유닛1의 모든 상태를 제거.
- 특수기술: 실드어택
- 현재 줄(검토 대상):
  - r1 | 적 유닛과 자신의 DP수치 차이만큼 추가데미지를 준다 | on_attack | AP ≥ 1 | ∅ | opponent | add_bonus_damage | abs(적 유닛 DP-자신 DP) | this_attack | medium | 실드어택. DP 수치 차이는 절댓값으로 해석.
  - r2 | 적 필드 상태 있는 유닛1의 모든 상태를 제거 | activated | 적 필드에 상태 보유 유닛 존재 | 3속성 소울(연속 사용 시 1속성 소울 추가) | enemy_field_unit_1 | remove_status | status=all | instant | high | 섀도우오라.

### X07975 | 카핀섀도우 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 조커코인 / 적 1파괴시. 적 필드 행동가능 다음 유닛 1의 공방체 코인을 자신과 같게 만든다. / 해당 유닛은 1차강화능력을 가지고 있습니다. / ★ 1차 강화능력 : 핸드에서 소각장으로 버릴 경우 사용가능한 무소울 1을 생성
- 특수기술: 조커코인
- 현재 줄(검토 대상):
  - r1 | 적 1파괴시. 적 필드 행동가능 다음 유닛 1의 공방체 코인을 자신과 같게 만든다 | on_kill | 적 유닛 파괴; 다음 적 유닛이 행동 가능 | ∅ | next_enemy_field_unit | other | 공방체 코인을 자신과 같게 설정 | n_turns:1 | low | 조커코인. 공방체 코인의 구체적 필드/엔진 의미가 명시되지 않아 원문 표현 보존.
  - r2 | 핸드에서 소각장으로 버릴 경우 사용가능한 무소울 1을 생성 | on_discard | 해당 유닛 카드를 핸드에서 소각장으로 버림 | ∅ | own_player | generate_soul | 무소울=1;사용가능 | instant | high | 1차 강화능력.

### X07977 | 앤트이터킹 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 번식능력 : 자신 파괴시, 아군 적군 빈공간 제외 핸드카드 1은 NCS소울로 변경된 개미핥기 카드로 변경된다. / * 개미핥기 : ●●●●○, 일반공격, 야수, 2+2C2 / 0+2C2 / 3+2C2. / ☆ 상성카드 : 개미핥기 / ☆ 상성효과 / : 앤트이터킹 -> 개미핥기 : C+2, 코인확률+10%. / : 개미핥기 -> 앤트이터킹 : AP/HP+2, DP+1. / ▶ [아티스트 앨범 : 개미핥기] 의 앨범완성용 지급카드입니다. 일러스트 앨범을 완료하시면 해당 이벤트 카드와 관련 코인을 지급받으실 수 있습니다.
- 특수기술: 번식능력
- 현재 줄(검토 대상):
  - r1 | 아군 적군 빈공간 제외 핸드카드 1은 NCS소울로 변경된 개미핥기 카드로 변경된다 | on_destroy | 아군 또는 적군 핸드에 빈 공간이 아닌 카드 존재 | ∅ | other | transform_card | card=개미핥기; soul=NCS | instant | low | 번식능력. 아군/적군 어느 쪽의 핸드 카드를 선택하는지 원문 표현만으로 확정하기 어려워 양쪽 후보 범위를 note에 보존.
  - r2 | 앤트이터킹 -> 개미핥기 : C+2 | passive | 상성 방향=앤트이터킹 → 개미핥기 | ∅ | self | modify_coin | C=+2 | while_on_field | low | C 약어 의미 미확정. 사용자 지시에 따라 별도 other 행으로 원문 수치 보존.; 기간정리1210:R4
  - r3 | 코인확률+10% | passive | 상성 방향=앤트이터킹 → 개미핥기 | ∅ | self | modify_coin | coin_rate=+10% | while_on_field | medium | 상성효과.
  - r4 | 개미핥기 -> 앤트이터킹 : AP/HP+2, DP+1 | passive | 상성 방향=개미핥기 → 앤트이터킹 | ∅ | self | modify_stats | ap=+2;dp=+1;hp=+2 | while_on_field | medium | 상성효과.

### X07982 | 길단의검투사 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: ▶ 상성효과 / 길단의검투사 → 길단의부관 : AP/HP+2 / 길단의부관 → 길단의검투사 : AP/HP+1
- 특수기술: 일반공격
- 현재 줄(검토 대상):
  - r1 | 길단의검투사 → 길단의부관 : AP/HP+2 | passive | 자신이 길단의검투사이고 대상이 길단의부관 | ∅ | other | modify_stats | ap=+2;hp=+2 | while_on_field | medium | 상성 대상은 지정 카드명으로 결정되며 고정 필드 슬롯이 아님.
  - r2 | 길단의부관 → 길단의검투사 : AP/HP+1 | passive | 자신이 길단의부관이고 대상이 길단의검투사 | ∅ | other | modify_stats | ap=+1;hp=+1 | while_on_field | medium | 상성 대상은 지정 카드명으로 결정되며 고정 필드 슬롯이 아님.

### X07983 | 어둠의지배자 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 환상봉인 : AP 1이상으로 공격시, 적 유닛이 상태보유 유닛이면 AP/DP=0. / 증오확산 : 방어시 자신을 공격한 적 필드 유닛과 행동 가능한 적 다음 유닛 1은 AP/DP/HP -1 / ▶ 해당 유닛은 소환시 망각 상태가 3턴간 부여됩니다. / ★ 망각 상태 : 일반공격 기술부여, C-1
- 특수기술: 환상봉인/증오확산
- 현재 줄(검토 대상):
  - r1 | AP 1이상으로 공격시, 적 유닛이 상태보유 유닛이면 AP/DP=0 | on_attack | AP ≥ 1; 적 유닛이 상태 보유 | ∅ | opponent | set_stats | ap=0;dp=0 | n_turns:1 | high | 환상봉인.
  - r2 | 해당 유닛은 소환시 망각 상태가 3턴간 부여됩니다 | on_summon | ∅ | ∅ | self | apply_status | status=망각 | n_turns:3 | high | ∅
  - r3 | 일반공격 기술부여 | on_status_start | 상태=망각 | ∅ | self | grant_skill | skill=일반공격 | n_turns:3 | medium | 망각 상태 설명. 상태 지속과 동일 기간으로 해석.
  - r4 | C-1 | on_status_start | 상태=망각 | ∅ | self | other | C-1 | n_turns:3 | low | C의 의미 미확정. 약어 원문 보존.
  - r5 | 자신을 공격한 적 필드 유닛 | on_defend | ∅ | ∅ | opponent | modify_stats | ap=-1;dp=-1;hp=-1 | n_turns:1 | high | 방어 시 자신을 공격한 적 유닛.
  - r6 | 행동 가능한 적 다음 유닛 1은 AP/DP/HP -1 | on_defend | 행동 가능한 적 다음 유닛 존재 | ∅ | next_enemy_field_unit | modify_stats | ap=-1;dp=-1;hp=-1 | n_turns:1 | high | 방어 시 다음 위치의 행동 가능한 적 유닛.

### X07984 | 폭염장군 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 흡혈확산 : AP1 이상으로 공격시 상대에게 준 HP 데미지의 50%를(올림) 자신의 공체에 더한다. / 환상압도 : 방어시, 상대가 상태보유 유닛이면 받는 피해 2점 감소. / ▶ 해당 유닛은 소환시 망각 상태가 3턴간 부여됩니다. / ★ 망각 상태 : 일반공격 기술부여, C-1
- 특수기술: 흡혈확산/환상압도
- 현재 줄(검토 대상):
  - r1 | AP1 이상으로 공격시 상대에게 준 HP 데미지의 50%를(올림) 자신의 공체에 더한다 | on_attack | AP ≥ 1 | ∅ | self | modify_stats | ap=+(준 HP 데미지×50%, 올림);hp=+(준 HP 데미지×50%, 올림) | this_attack | medium | 공체를 AP·HP로 해석.
  - r2 | 방어시, 상대가 상태보유 유닛이면 받는 피해 2점 감소 | on_defend | 상대가 상태 보유 | ∅ | self | reduce_damage_taken | damage=-2 | this_attack | high | ∅
  - r3 | 해당 유닛은 소환시 망각 상태가 3턴간 부여됩니다 | on_summon | ∅ | ∅ | self | apply_status | status=망각 | n_turns:3 | high | ∅
  - r4 | 일반공격 기술부여 | on_status_start | 상태=망각 | ∅ | self | grant_skill | skill=일반공격 | n_turns:3 | medium | ∅
  - r5 | C-1 | on_status_start | 상태=망각 | ∅ | self | other | C-1 | n_turns:3 | low | C 의미 미확정.

### X07987 | 숲의전사 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 강한재생 : 공격시 자신의 체력코인 수만큼(최대3) HP증가. / 환상압도 : 방어시, 상대가 상태보유 유닛이면 받는 피해 2점 감소. / ▶ 해당 유닛은 소환시 망각 상태가 3턴간 부여됩니다. / ★ 망각 상태 : 일반공격 기술부여, C-1
- 특수기술: 강한재생/환상압도
- 현재 줄(검토 대상):
  - r1 | 공격시 자신의 체력코인 수만큼(최대3) HP증가 | on_attack | ∅ | ∅ | self | modify_stats | hp=+(자신의 체력코인 수, 최대3) | this_attack | medium | ∅
  - r2 | 방어시, 상대가 상태보유 유닛이면 받는 피해 2점 감소 | on_defend | 상대가 상태 보유 | ∅ | self | reduce_damage_taken | damage=-2 | this_attack | high | ∅
  - r3 | 해당 유닛은 소환시 망각 상태가 3턴간 부여됩니다 | on_summon | ∅ | ∅ | self | apply_status | status=망각 | n_turns:3 | high | ∅
  - r4 | 일반공격 기술부여 | on_status_start | 상태=망각 | ∅ | self | grant_skill | skill=일반공격 | n_turns:3 | medium | ∅
  - r5 | C-1 | on_status_start | 상태=망각 | ∅ | self | other | C-1 | n_turns:3 | low | C 의미 미확정.
