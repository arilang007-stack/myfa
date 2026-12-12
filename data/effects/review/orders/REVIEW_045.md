# REVIEW_045 — 효과 35개 재검수 (X01887 ~ X01977, 종류: 아이템)

이 작업은 **이미 만들어진 효과 표를 원문과 다시 대조해 틀린 곳을 찾는 일**이다. 새로 분류하는 일이 아니다. 이전 맥락은 없다고 생각하고 아래 순서를 **번호대로** 따른다.

## 순서
1. **`data/effects/review/REVIEW_RULES.md`를 끝까지 읽는다.** 판정 기준·오류 유형·출력 형식이 거기 있다. (읽지 않고 시작하면 결과를 쓸 수 없다.)
2. **`data/effects/orders/LITE_RULES.md`를 끝까지 읽는다.** 허용 값(trigger/target/operation/duration)과 확정 규칙이 거기 있다.
3. 이 파일 아래의 ID 블록을 **위에서부터 하나씩** 읽는다. 블록마다 REVIEW_RULES 3장의 순서(원문 조각 나누기 → 조각마다 대응 줄 찾기 → 줄 점검 → 판정)를 **실제로 수행**한다. 코드·키워드 검색으로 자동 판정하지 않는다.
4. ID마다 판정 한 줄을 `data/effects/review/results/REVIEW_045_verdict.csv`에 쓴다 (OK / FIX / ASK).
5. FIX인 ID는 **그 ID의 줄 전체를 고친 버전**으로 `data/effects/review/results/REVIEW_045_fixrows.csv`에 쓴다 (12열 표준 형식, REVIEW_RULES 6장).
6. 제출 전에 REVIEW_RULES 8장의 자체 점검을 한다.
7. `data/effects/PROGRESS.md` 맨 아래에 한 줄 추가하고, 작업 브랜치 `chatgpt-workspace`에만 저장한다(`main`은 읽기 전용). 그다음 **멈추고** 보고한다. 다음 주문서는 사용자가 지시할 때만 시작한다.

- 결과 파일 1: `data/effects/review/results/REVIEW_045_verdict.csv`
- 결과 파일 2: `data/effects/review/results/REVIEW_045_fixrows.csv` (FIX가 하나도 없으면 헤더만 있는 파일)
- 보고 형식(한 줄): `REVIEW_045 완료. ID 35/35, OK a / FIX b / ASK c, 불확실: X0….`
- 이 파일에 있는 ID만 다룬다. 다른 ID·다른 파일의 내용을 가져와 섞지 않는다.

## 줄 표기법
현재 줄은 `r번호 | source_span | trigger | condition | cost | target | operation | value | duration | confidence | note` 순서다. `∅`는 빈칸이다. 원문의 `/`는 카드 위 줄바꿈 자리이므로 문장을 이어서 읽는다.

---

### X01887 | 패황의투구 | 아이템 | 카드 1장
- 효과문: +2 / +1 / +2 +10% / ※ 아이템빌드업(응축부여)
- 능력_규칙설명: 마일리지상점이동 / ※ 아이템빌드업(응축부여) : 장착한 유닛에게 응축상태를 2턴간 부여한다. / (아이템 장착시 1턴이 적용되어 다음턴에 유지비1이 유소울1로 변경되어 총 1개의 유지비만 변경되게 됩니다). / ★ 응축상태 : 소울코스트시 자신의 유지비 1개를 유소울로 바꾼다. / 상성카드 : 패황 / 상성효과 : HP+1
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +2 / +1 / +2 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+2;dp=+1;hp=+2 | while_equipped | high | ∅
  - r2 | +10% | passive | ∅ | ∅ | equipped_unit | modify_coin | coin_rate=+10% | while_equipped | high | ∅
  - r3 | 마일리지상점이동 | passive | ∅ | ∅ | equipped_unit | none | ∅ | instant | high | 기간정리1210:R4b
  - r4 | 장착한 유닛에게 응축상태를 2턴간 부여한다 | on_equip | 아이템 장착 | ∅ | equipped_unit | apply_status | status=응축상태 | n_turns:2 | medium | 아이템 장착 턴에 1턴 적용
  - r5 | 소울코스트시 자신의 유지비 1개를 유소울로 바꾼다 | on_soul_cost | 응축상태 유지 중 | ∅ | self | convert_soul | from=유지비;to=유소울;count=1 | instant | medium | 장착 턴이 1턴으로 계산되어 다음 턴 유지비 1개만 유소울로 전환
  - r6 | 상성카드 : 패황 | passive | ∅ | ∅ | equipped_unit | none | ∅ | instant | high | 기간정리1210:R4b
  - r7 | HP+1 | passive | 상성카드=패황 | ∅ | equipped_unit | modify_stats | hp=+1 | while_equipped | high | ∅

### X01888 | 패황의갑주 | 아이템 | 카드 1장
- 효과문: 0 / +2 / +1 DC+1 / ※ 아이템빌드업(응축부여)
- 능력_규칙설명: 마일리지상점이동 / ※ 아이템빌드업(응축부여) : 장착한 유닛에게 응축상태를 2턴간 부여한다. / (아이템 장착시 1턴이 적용되어 다음턴에 유지비1이 유소울1로 변경되어 총 1개의 유지비만 변경되게 됩니다). / ★ 응축상태 : 소울코스트시 자신의 유지비 1개를 유소울로 바꾼다. / 상성카드 : 패황 / 상성효과 : AP+1
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 0 / +2 / +1 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=0;dp=+2;hp=+1 | while_equipped | high | ∅
  - r2 | DC+1 | passive | ∅ | ∅ | equipped_unit | modify_coin | dp_coin=+1 | while_equipped | medium | DC 의미 미확정; C/AC/DC/HC=코인 계열(사용자 확인 12-10)
  - r3 | 마일리지상점이동 | passive | ∅ | ∅ | equipped_unit | none | ∅ | instant | high | 기간정리1210:R4b
  - r4 | 장착한 유닛에게 응축상태를 2턴간 부여한다 | on_equip | 아이템 장착 | ∅ | equipped_unit | apply_status | status=응축상태 | n_turns:2 | medium | 아이템 장착 턴에 1턴 적용
  - r5 | 소울코스트시 자신의 유지비 1개를 유소울로 바꾼다 | on_soul_cost | 응축상태 유지 중 | ∅ | self | convert_soul | from=유지비;to=유소울;count=1 | instant | medium | 장착 턴이 1턴으로 계산되어 다음 턴 유지비 1개만 유소울로 전환
  - r6 | 상성카드 : 패황 | passive | ∅ | ∅ | equipped_unit | none | ∅ | instant | high | 기간정리1210:R4b
  - r7 | AP+1 | passive | 상성카드=패황 | ∅ | equipped_unit | modify_stats | ap=+1 | while_equipped | high | ∅

### X01889 | 패황의대부 | 아이템 | 카드 1장
- 효과문: +2 / +1 / +1 AC+1 / 강한공포기술부여 / ※ 아이템빌드업(응축부여)
- 능력_규칙설명: 마일리지상점이동 / 강한공포 / 자신보다 낮거나 같은 레벨을 공격시 AP+2 / ※ 아이템빌드업(응축부여) : 장착한 유닛에게 응축상태를 2턴간 부여한다. / (아이템 장착시 1턴이 적용되어 다음턴에 유지비1이 유소울1로 변경되어 총 1개의 유지비만 변경되게 됩니다). / ★ 응축상태 : 소울코스트시 자신의 유지비 1개를 유소울로 바꾼다. / 상성카드 : 패황 / 상성효과 : HP+1
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +2 / +1 / +1 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+2;dp=+1;hp=+1 | while_equipped | high | ∅
  - r2 | AC+1 | passive | ∅ | ∅ | equipped_unit | modify_coin | ap_coin=+1 | while_equipped | medium | AC 의미 미확정; C/AC/DC/HC=코인 계열(사용자 확인 12-10)
  - r3 | 강한공포기술부여 | passive | ∅ | ∅ | equipped_unit | grant_skill | skill=강한공포 | while_equipped | high | ∅
  - r4 | 자신보다 낮거나 같은 레벨을 공격시 AP+2 | on_attack | 상대 레벨 ≤ 자신 레벨 | ∅ | opponent | add_bonus_damage | 2 | this_attack | medium | 강한공포는 추가 데미지
  - r5 | 마일리지상점이동 | passive | ∅ | ∅ | equipped_unit | none | ∅ | instant | high | 기간정리1210:R4b
  - r6 | 장착한 유닛에게 응축상태를 2턴간 부여한다 | on_equip | 아이템 장착 | ∅ | equipped_unit | apply_status | status=응축상태 | n_turns:2 | medium | 아이템 장착 턴에 1턴 적용
  - r7 | 소울코스트시 자신의 유지비 1개를 유소울로 바꾼다 | on_soul_cost | 응축상태 유지 중 | ∅ | self | convert_soul | from=유지비;to=유소울;count=1 | instant | medium | 장착 턴이 1턴으로 계산되어 다음 턴 유지비 1개만 유소울로 전환
  - r8 | 상성카드 : 패황 | passive | ∅ | ∅ | equipped_unit | none | ∅ | instant | high | 기간정리1210:R4b
  - r9 | HP+1 | passive | 상성카드=패황 | ∅ | equipped_unit | modify_stats | hp=+1 | while_equipped | high | ∅

### X01890 | 패황의석궁 | 아이템 | 카드 1장
- 효과문: +1 / +1 / +3 / 장거리공격기술부여 / ※ 아이템빌드업(응축부여)
- 능력_규칙설명: 마일리지상점이동 / 장거리공격 / AP1 이상으로 공격시 상대에게 데미지를 주면 반격받지 않는다. / ※ 아이템빌드업(응축부여) : 장착한 유닛에게 응축상태를 2턴간 부여한다. / (아이템 장착시 1턴이 적용되어 다음턴에 유지비1이 유소울1로 변경되어 총 1개의 유지비만 변경되게 됩니다). / ★ 응축상태 : 소울코스트시 자신의 유지비 1개를 유소울로 바꾼다. / 상성카드 : 패황 / 상성효과 : DP+1
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +1 / +1 / +3 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+1;dp=+1;hp=+3 | while_equipped | high | ∅
  - r2 | 장거리공격기술부여 | passive | ∅ | ∅ | equipped_unit | grant_skill | skill=장거리공격 | while_equipped | high | ∅
  - r3 | AP1 이상으로 공격시 상대에게 데미지를 주면 반격받지 않는다 | on_attack | AP ≥ 1; 상대에게 데미지를 줌 | ∅ | self | no_counterattack | ∅ | this_attack | high | ∅
  - r4 | 마일리지상점이동 | passive | ∅ | ∅ | equipped_unit | none | ∅ | instant | high | 기간정리1210:R4b
  - r5 | 장착한 유닛에게 응축상태를 2턴간 부여한다 | on_equip | 아이템 장착 | ∅ | equipped_unit | apply_status | status=응축상태 | n_turns:2 | medium | 아이템 장착 턴에 1턴 적용
  - r6 | 소울코스트시 자신의 유지비 1개를 유소울로 바꾼다 | on_soul_cost | 응축상태 유지 중 | ∅ | self | convert_soul | from=유지비;to=유소울;count=1 | instant | medium | 장착 턴이 1턴으로 계산되어 다음 턴 유지비 1개만 유소울로 전환
  - r7 | 상성카드 : 패황 | passive | ∅ | ∅ | equipped_unit | none | ∅ | instant | high | 기간정리1210:R4b
  - r8 | DP+1 | passive | 상성카드=패황 | ∅ | equipped_unit | modify_stats | dp=+1 | while_equipped | high | ∅

### X01891 | 패황의망토 | 아이템 | 카드 1장
- 효과문: 0 / +2 / +2 / ※ 아이템빌드업(응축부여)
- 능력_규칙설명: 마일리지상점이동 / ※ 아이템빌드업(응축부여) : 장착한 유닛에게 응축상태를 2턴간 부여한다. / (아이템 장착시 1턴이 적용되어 다음턴에 유지비1이 유소울1로 변경되어 총 1개의 유지비만 변경되게 됩니다). / ★ 응축상태 : 소울코스트시 자신의 유지비 1개를 유소울로 바꾼다. / 상성카드 : 패황 / 상성효과 : AP+1
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 0 / +2 / +2 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=0;dp=+2;hp=+2 | while_equipped | high | ∅
  - r2 | 마일리지상점이동 | passive | ∅ | ∅ | equipped_unit | none | ∅ | instant | high | 기간정리1210:R4b
  - r3 | 장착한 유닛에게 응축상태를 2턴간 부여한다 | on_equip | 아이템 장착 | ∅ | equipped_unit | apply_status | status=응축상태 | n_turns:2 | medium | 아이템 장착 턴에 1턴 적용
  - r4 | 소울코스트시 자신의 유지비 1개를 유소울로 바꾼다 | on_soul_cost | 응축상태 유지 중 | ∅ | self | convert_soul | from=유지비;to=유소울;count=1 | instant | medium | 장착 턴이 1턴으로 계산되어 다음 턴 유지비 1개만 유소울로 전환
  - r5 | 상성카드 : 패황 | passive | ∅ | ∅ | equipped_unit | none | ∅ | instant | high | 기간정리1210:R4b
  - r6 | AP+1 | passive | 상성카드=패황 | ∅ | equipped_unit | modify_stats | ap=+1 | while_equipped | high | ∅

### X01892 | 패황의전투마 | 아이템 | 카드 1장
- 효과문: +1 / +2 / +1 +5% / 기선제압기술부여 / ※ 아이템빌드업(응축부여)
- 능력_규칙설명: 마일리지상점이동 / 기선제압 / 적군이 아군보다 이하 레벨일 경우 데미지를 1 덜 받는다. / ※ 아이템빌드업(응축부여) : 장착한 유닛에게 응축상태를 2턴간 부여한다. / (아이템 장착시 1턴이 적용되어 다음턴에 유지비1이 유소울1로 변경되어 총 1개의 유지비만 변경되게 됩니다). / ★ 응축상태 : 소울코스트시 자신의 유지비 1개를 유소울로 바꾼다. / 상성카드 : 패황 / 상성효과 : AP+1
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +1 / +2 / +1 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+1;dp=+2;hp=+1 | while_equipped | high | ∅
  - r2 | +5% | passive | ∅ | ∅ | equipped_unit | modify_coin | coin_rate=+5% | while_equipped | high | ∅
  - r3 | 기선제압기술부여 | passive | ∅ | ∅ | equipped_unit | grant_skill | skill=기선제압 | while_equipped | high | ∅
  - r4 | 적군이 아군보다 이하 레벨일 경우 데미지를 1 덜 받는다 | on_defend | 적 레벨 ≤ 자신 레벨 | ∅ | self | reduce_damage_taken | damage=1 | this_attack | medium | 방어 중 받는 피해 1 감소
  - r5 | 마일리지상점이동 | passive | ∅ | ∅ | equipped_unit | none | ∅ | instant | high | 기간정리1210:R4b
  - r6 | 장착한 유닛에게 응축상태를 2턴간 부여한다 | on_equip | 아이템 장착 | ∅ | equipped_unit | apply_status | status=응축상태 | n_turns:2 | medium | 아이템 장착 턴에 1턴 적용
  - r7 | 소울코스트시 자신의 유지비 1개를 유소울로 바꾼다 | on_soul_cost | 응축상태 유지 중 | ∅ | self | convert_soul | from=유지비;to=유소울;count=1 | instant | medium | 장착 턴이 1턴으로 계산되어 다음 턴 유지비 1개만 유소울로 전환
  - r8 | 상성카드 : 패황 | passive | ∅ | ∅ | equipped_unit | none | ∅ | instant | high | 기간정리1210:R4b
  - r9 | AP+1 | passive | 상성카드=패황 | ∅ | equipped_unit | modify_stats | ap=+1 | while_equipped | high | ∅

### X01893 | 패황의철장갑 | 아이템 | 카드 1장
- 효과문: 0 / 0 / +3 C+1 / ※ 아이템빌드업(응축부여)
- 능력_규칙설명: 마일리지상점이동 / ※ 아이템빌드업(응축부여) : 장착한 유닛에게 응축상태를 2턴간 부여한다. / (아이템 장착시 1턴이 적용되어 다음턴에 유지비1이 유소울1로 변경되어 총 1개의 유지비만 변경되게 됩니다). / ★ 응축상태 : 소울코스트시 자신의 유지비 1개를 유소울로 바꾼다. / 상성카드 : 패황 / 상성효과 : DP+1
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 0 / 0 / +3 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=0;dp=0;hp=+3 | while_equipped | high | ∅
  - r2 | C+1 | passive | ∅ | ∅ | equipped_unit | modify_coin | coin=+1 | while_equipped | medium | C 의미 미확정; C/AC/DC/HC=코인 계열(사용자 확인 12-10)
  - r3 | 마일리지상점이동 | passive | ∅ | ∅ | equipped_unit | none | ∅ | instant | high | 기간정리1210:R4b
  - r4 | 장착한 유닛에게 응축상태를 2턴간 부여한다 | on_equip | 아이템 장착 | ∅ | equipped_unit | apply_status | status=응축상태 | n_turns:2 | medium | 아이템 장착 턴에 1턴 적용
  - r5 | 소울코스트시 자신의 유지비 1개를 유소울로 바꾼다 | on_soul_cost | 응축상태 유지 중 | ∅ | self | convert_soul | from=유지비;to=유소울;count=1 | instant | medium | 장착 턴이 1턴으로 계산되어 다음 턴 유지비 1개만 유소울로 전환
  - r6 | 상성카드 : 패황 | passive | ∅ | ∅ | equipped_unit | none | ∅ | instant | high | 기간정리1210:R4b
  - r7 | DP+1 | passive | 상성카드=패황 | ∅ | equipped_unit | modify_stats | dp=+1 | while_equipped | high | ∅

### X01895 | 구나가면 | 아이템 | 카드 1장
- 효과문: +2 / =1 / +1 -10% AC+1 / 공포공격기술부여
- 능력_규칙설명: 공포공격 / 자신보다 낮거나 같은 레벨을 공격시 자신의 AP+1
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +2 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+2 | while_equipped | high | ∅
  - r2 | =1 | passive | ∅ | ∅ | equipped_unit | set_stats | dp=1 | while_equipped | high | ∅
  - r3 | +1 | passive | ∅ | ∅ | equipped_unit | modify_stats | hp=+1 | while_equipped | high | ∅
  - r4 | -10% | passive | ∅ | ∅ | equipped_unit | modify_coin | coin_rate=-10% | while_equipped | high | ∅
  - r5 | AC+1 | passive | ∅ | ∅ | equipped_unit | modify_coin | ap_coin=+1 | while_equipped | medium | AC 의미 미확정; C/AC/DC/HC=코인 계열(사용자 확인 12-10)
  - r6 | 공포공격기술부여 | passive | ∅ | ∅ | equipped_unit | grant_skill | skill=공포공격 | while_equipped | high | ∅
  - r7 | 자신보다 낮거나 같은 레벨을 공격시 자신의 AP+1 | on_attack | 상대 레벨 ≤ 자신 레벨 | ∅ | opponent | add_bonus_damage | 1 | this_attack | medium | 공포공격은 추가 데미지

### X01896 | 도깨비방망이 | 아이템 | 카드 1장
- 효과문: +1 / 0 / +1 +10% / 용맹공격기술부여
- 능력_규칙설명: 용맹공격 / 자신보다 높거나 같은 레벨을 공격시 자신의 AP+1.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +1 / 0 / +1 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+1;dp=0;hp=+1 | while_equipped | high | ∅
  - r2 | +10% | passive | ∅ | ∅ | equipped_unit | modify_coin | coin_rate=+10% | while_equipped | high | ∅
  - r3 | 용맹공격기술부여 | passive | ∅ | ∅ | equipped_unit | grant_skill | skill=용맹공격 | while_equipped | high | ∅
  - r4 | 자신보다 높거나 같은 레벨을 공격시 자신의 AP+1 | on_attack | 상대 레벨 ≥ 자신 레벨 | ∅ | opponent | add_bonus_damage | 1 | this_attack | medium | 용맹공격은 추가 데미지

### X01897 | 은장도 | 아이템 | 카드 1장
- 효과문: =4 / +1 / +1 / 희생공격기술부여
- 능력_규칙설명: 희생공격 / AP1 이상으로 공격시 자신의 HP=1, 감소한만큼 다음 아군의 AP,HP에 더한다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | =4 | passive | ∅ | ∅ | equipped_unit | set_stats | ap=4 | while_equipped | high | ∅
  - r2 | +1 / +1 | passive | ∅ | ∅ | equipped_unit | modify_stats | dp=+1;hp=+1 | while_equipped | high | ∅
  - r3 | 희생공격기술부여 | passive | ∅ | ∅ | equipped_unit | grant_skill | skill=희생공격 | while_equipped | high | ∅
  - r4 | AP1 이상으로 공격시 자신의 HP=1 | on_attack | AP ≥ 1 | ∅ | self | set_stats | hp=1 | this_attack | high | ∅
  - r5 | 감소한만큼 다음 아군의 AP,HP에 더한다 | on_attack | AP ≥ 1; 자신의 HP 감소 | ∅ | next_ally_field_unit | modify_stats | ap=+(감소한 HP);hp=+(감소한 HP) | n_turns:1 | medium | 자신 HP 감소량만큼 다음 아군 능력치 증가

### X01900 | 해골망토 | 아이템 | 카드 1장
- 효과문: +2 / +1 / +1 HC-1 / 공포공격기술부여
- 능력_규칙설명: 공포공격 / 자신보다 낮거나 같은 레벨을 공격시 자신의 AP+1
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +2 / +1 / +1 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+2;dp=+1;hp=+1 | while_equipped | high | ∅
  - r2 | HC-1 | passive | ∅ | ∅ | equipped_unit | modify_coin | hp_coin=-1 | while_equipped | medium | HC 약어 의미는 미확정. 원문 수치 HC-1를 그대로 보존하며 숫자 증감 동작만 분류.; C/AC/DC/HC=코인 계열(사용자 확인 12-10)
  - r3 | 공포공격기술부여 | passive | ∅ | ∅ | equipped_unit | grant_skill | skill=공포공격 | while_equipped | high | ∅
  - r4 | 자신보다 낮거나 같은 레벨을 공격시 자신의 AP+1 | on_attack | 상대 레벨 ≤ 자신 레벨 | ∅ | opponent | add_bonus_damage | 1 | this_attack | medium | 공포공격은 추가 데미지

### X01904 | 태엽장치 | 아이템 | 카드 1장
- 효과문: +2 / ▲1 / +3
- 능력_규칙설명: ☆ 상성효과 : 태엽장치 장착시 : 메탈팬더N _ AP/DP/HP+1, C+1. / ☆ 상성카드 : 메탈팬더N.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +2 / ▲1 / +3 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+2;dp=▲1;hp=+3 | while_equipped | high | ∅
  - r2 | AP/DP/HP+1 | passive | 상성카드=메탈팬더N; 태엽장치 장착 | ∅ | equipped_unit | modify_stats | ap=+1;dp=+1;hp=+1 | while_equipped | high | ∅
  - r3 | C+1 | passive | 상성카드=메탈팬더N; 태엽장치 장착 | ∅ | equipped_unit | modify_coin | coin=+1 | while_equipped | medium | C 약어 의미는 미확정. 원문 수치 C+1를 그대로 보존하며 숫자 증감 동작만 분류.; C/AC/DC/HC=코인 계열(사용자 확인 12-10)
  - r4 | 상성카드 : 메탈팬더N | passive | ∅ | ∅ | equipped_unit | none | ∅ | instant | high | 기간정리1210:R4b

### X01905 | 사자검 | 아이템 | 카드 1장
- 효과문: +1 / =2 / 0 AC+1 / 용맹공격기술부여
- 능력_규칙설명: 용맹공격 / 자신보다 높거나 같은 레벨을 공격시 자신의 AP+1.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +1 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+1 | while_equipped | high | ∅
  - r2 | =2 | passive | ∅ | ∅ | equipped_unit | set_stats | dp=2 | while_equipped | high | ∅
  - r3 | AC+1 | passive | ∅ | ∅ | equipped_unit | modify_coin | ap_coin=+1 | while_equipped | medium | AC 약어 의미는 미확정. 원문 수치 AC+1를 그대로 보존하며 숫자 증감 동작만 분류.; C/AC/DC/HC=코인 계열(사용자 확인 12-10)
  - r4 | 용맹공격기술부여 | passive | ∅ | ∅ | equipped_unit | grant_skill | skill=용맹공격 | while_equipped | high | ∅
  - r5 | 자신보다 높거나 같은 레벨을 공격시 자신의 AP+1 | on_attack | 상대 레벨 ≥ 자신 레벨 | ∅ | opponent | add_bonus_damage | 1 | this_attack | medium | 용맹공격은 추가 데미지

### X01909 | 파이어니들 | 아이템 | 카드 1장
- 효과문: ▲3 / 0 / +1 / 화염공격기술부여
- 능력_규칙설명: 화염공격 / AP1 이상으로 공격시 상대는 DP-1, HP-1(DP에 막힐 시 무효)
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | ▲3 / 0 / +1 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=▲3;dp=0;hp=+1 | while_equipped | high | ∅
  - r2 | 화염공격기술부여 | passive | ∅ | ∅ | equipped_unit | grant_skill | skill=화염공격 | while_equipped | high | ∅
  - r3 | AP1 이상으로 공격시 상대는 DP-1, HP-1(DP에 막힐 시 무효) | on_attack | AP ≥ 1; 공격이 DP에 막히지 않음 | ∅ | opponent | modify_stats | dp=-1;hp=-1 | n_turns:1 | medium | DP에 막히면 효과 무효

### X01917 | 드래곤스파인 | 아이템 | 카드 1장
- 효과문: +2 / +1 / 0 HC-1 / 저주공격기술부여
- 능력_규칙설명: 저주공격 : AP1 이상으로 공격시 상대 AP-2 , DP-2. / ☆ 상성효과 : AP+1,HP+1. / ☆ 상성카드 : 본드래곤.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +2 / +1 / 0 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+2;dp=+1;hp=0 | while_equipped | high | ∅
  - r2 | HC-1 | passive | ∅ | ∅ | equipped_unit | modify_coin | hp_coin=-1 | while_equipped | medium | HC 약어 의미는 미확정. 원문 수치 HC-1를 그대로 보존하며 숫자 증감 동작만 분류.; C/AC/DC/HC=코인 계열(사용자 확인 12-10)
  - r3 | 저주공격기술부여 | passive | ∅ | ∅ | equipped_unit | grant_skill | skill=저주공격 | while_equipped | high | ∅
  - r4 | AP1 이상으로 공격시 상대 AP-2 , DP-2 | on_attack | AP ≥ 1 | ∅ | opponent | modify_stats | ap=-2;dp=-2 | n_turns:1 | high | ∅
  - r5 | AP+1,HP+1 | passive | 상성카드=본드래곤 | ∅ | equipped_unit | modify_stats | ap=+1;hp=+1 | while_equipped | high | ∅
  - r6 | 상성카드 : 본드래곤 | passive | ∅ | ∅ | equipped_unit | none | ∅ | instant | high | 기간정리1210:R4b

### X01918 | 히드라스케일 | 아이템 | 카드 1장
- 효과문: +1 / 0 / +2 DC-1 / 공포공격기술부여
- 능력_규칙설명: 공포공격 : 자신보다 낮거나 같은 레벨을 공격시 자신의 AP+1. / ☆ 상성효과 : AP+1,HP+1. / ☆ 상성카드 : 히드라.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +1 / 0 / +2 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+1;dp=0;hp=+2 | while_equipped | high | ∅
  - r2 | DC-1 | passive | ∅ | ∅ | equipped_unit | modify_coin | dp_coin=-1 | while_equipped | medium | DC 약어 의미는 미확정. 원문 수치 DC-1를 그대로 보존하며 숫자 증감 동작만 분류.; C/AC/DC/HC=코인 계열(사용자 확인 12-10)
  - r3 | 공포공격기술부여 | passive | ∅ | ∅ | equipped_unit | grant_skill | skill=공포공격 | while_equipped | high | ∅
  - r4 | 자신보다 낮거나 같은 레벨을 공격시 자신의 AP+1 | on_attack | 상대 레벨 ≤ 자신 레벨 | ∅ | opponent | add_bonus_damage | 1 | this_attack | medium | 공포공격은 추가 데미지
  - r5 | AP+1,HP+1 | passive | 상성카드=히드라 | ∅ | equipped_unit | modify_stats | ap=+1;hp=+1 | while_equipped | high | ∅
  - r6 | 상성카드 : 히드라 | passive | ∅ | ∅ | equipped_unit | none | ∅ | instant | high | 기간정리1210:R4b

### X01924 | 호러네크리스 | 아이템 | 카드 1장
- 효과문: +3 / =1 / +1 HC-1 / 공포공격기술부여
- 능력_규칙설명: 공포공격 / 자신보다 낮거나 같은 레벨을 공격시 자신의 AP+1
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +3 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+3 | while_equipped | high | ∅
  - r2 | =1 | passive | ∅ | ∅ | equipped_unit | set_stats | dp=1 | while_equipped | high | ∅
  - r3 | +1 | passive | ∅ | ∅ | equipped_unit | modify_stats | hp=+1 | while_equipped | high | ∅
  - r4 | HC-1 | passive | ∅ | ∅ | equipped_unit | modify_coin | hp_coin=-1 | while_equipped | medium | HC 약어 의미는 미확정. 원문 수치 HC-1를 그대로 보존하며 숫자 증감 동작만 분류.; C/AC/DC/HC=코인 계열(사용자 확인 12-10)
  - r5 | 공포공격기술부여 | passive | ∅ | ∅ | equipped_unit | grant_skill | skill=공포공격 | while_equipped | high | ∅
  - r6 | 자신보다 낮거나 같은 레벨을 공격시 자신의 AP+1 | on_attack | 상대 레벨 ≤ 자신 레벨 | ∅ | opponent | add_bonus_damage | 1 | this_attack | medium | 공포공격은 추가 데미지

### X01925 | 화염단검 | 아이템 | 카드 1장
- 효과문: +2 / =2 / 0 DC-1 / 화염공격기술부여
- 능력_규칙설명: 화염공격 / AP1 이상으로 공격시 상대는 DP-1, HP-1(DP에 막힐 시 무효)
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +2 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+2 | while_equipped | high | ∅
  - r2 | =2 | passive | ∅ | ∅ | equipped_unit | set_stats | dp=2 | while_equipped | high | ∅
  - r3 | DC-1 | passive | ∅ | ∅ | equipped_unit | modify_coin | dp_coin=-1 | while_equipped | medium | DC 약어 의미는 미확정. 원문 수치 DC-1를 그대로 보존하며 숫자 증감 동작만 분류.; C/AC/DC/HC=코인 계열(사용자 확인 12-10)
  - r4 | 화염공격기술부여 | passive | ∅ | ∅ | equipped_unit | grant_skill | skill=화염공격 | while_equipped | high | ∅
  - r5 | AP1 이상으로 공격시 상대는 DP-1, HP-1(DP에 막힐 시 무효) | on_attack | AP ≥ 1; 공격이 DP에 막히지 않음 | ∅ | opponent | modify_stats | dp=-1;hp=-1 | n_turns:1 | medium | DP에 막히면 효과 무효

### X01927 | 고대나무뿌리 | 아이템 | 카드 1장
- 효과문: 0 / =1 / +2 +5% / 기선제압기술부여
- 능력_규칙설명: 기선제압 / 적군이 아군보다 이하 레벨인 경우 상대 AP로 인한 데미지를 1 덜 받는 다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 0 / =1 / +2 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=0;hp=+2 | while_equipped | high | ∅
  - r2 | =1 | passive | ∅ | ∅ | equipped_unit | set_stats | dp=1 | while_equipped | high | ∅
  - r3 | +5% | passive | ∅ | ∅ | equipped_unit | modify_coin | coin_rate=+5% | while_equipped | high | ∅
  - r4 | 기선제압기술부여 | passive | ∅ | ∅ | equipped_unit | grant_skill | skill=기선제압 | while_equipped | high | ∅
  - r5 | 적군이 아군보다 이하 레벨인 경우 상대 AP로 인한 데미지를 1 덜 받는 다. | on_defend | 적 레벨 ≤ 자신 레벨 | ∅ | self | reduce_damage_taken | damage=1 | this_attack | medium | 상대 AP로 인한 피해 1 감소

### X01929 | 용의수호검 | 아이템 | 카드 1장
- 효과문: +3 / 0 / +1 / 용의권능기술부여
- 능력_규칙설명: 마일리지상점이동 / 용의권능 / 적군 1 파괴시, 적 필드 행동가능 다음 유닛 1은 행동불능. / 상성카드 : 용인 / 상성효과 : DP+1
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +3 / 0 / +1 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+3;dp=0;hp=+1 | while_equipped | high | ∅
  - r2 | 용의권능기술부여 | passive | ∅ | ∅ | equipped_unit | grant_skill | skill=용의권능 | while_equipped | high | ∅
  - r3 | 적군 1 파괴시, 적 필드 행동가능 다음 유닛 1은 행동불능 | on_kill | 적군 1 파괴시 | ∅ | next_enemy_field_unit | apply_status | status=행동불능;count=1 | n_turns:1 | medium | 적 필드에서 행동가능한 다음 유닛 1체
  - r4 | 마일리지상점이동 | passive | ∅ | ∅ | equipped_unit | none | ∅ | instant | high | 기간정리1210:R4b
  - r5 | DP+1 | passive | 상성카드=용인 | ∅ | equipped_unit | modify_stats | dp=+1 | while_equipped | high | ∅
  - r6 | 상성카드 : 용인 | passive | ∅ | ∅ | equipped_unit | none | ∅ | instant | high | 기간정리1210:R4b

### X01930 | 다크보우 | 아이템 | 카드 1장
- 효과문: +1 / 0 / +2 HC-1 / 장거리공격기술부여
- 능력_규칙설명: 장거리공격 / AP1 이상으로 공격시 상대에게 데미지를 주면 반격받지 않는다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +1 / 0 / +2 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+1;dp=0;hp=+2 | while_equipped | high | ∅
  - r2 | HC-1 | passive | ∅ | ∅ | equipped_unit | modify_coin | hp_coin=-1 | while_equipped | medium | HC 약어 의미는 미확정. 원문 수치 HC-1를 그대로 보존하며 숫자 증감 동작만 분류.; C/AC/DC/HC=코인 계열(사용자 확인 12-10)
  - r3 | 장거리공격기술부여 | passive | ∅ | ∅ | equipped_unit | grant_skill | skill=장거리공격 | while_equipped | high | ∅
  - r4 | AP1 이상으로 공격시 상대에게 데미지를 주면 반격받지 않는다 | on_attack | AP ≥ 1; 상대에게 데미지를 줌 | ∅ | self | no_counterattack | ∅ | this_attack | high | ∅

### X01933 | 포레스봄 | 아이템 | 카드 1장
- 효과문: +2 / 0 / +1 +10% / 자폭공격기술부여
- 능력_규칙설명: 자폭공격 / 자신의 AP/DP/HP를 모두 더해서 공격한다. 공격후 소멸.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +2 / 0 / +1 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+2;dp=0;hp=+1 | while_equipped | high | ∅
  - r2 | +10% | passive | ∅ | ∅ | equipped_unit | modify_coin | coin_rate=+10% | while_equipped | high | ∅
  - r3 | 자폭공격기술부여 | passive | ∅ | ∅ | equipped_unit | grant_skill | skill=자폭공격 | while_equipped | high | ∅
  - r4 | 자신의 AP/DP/HP를 모두 더해서 공격한다 | on_attack | ∅ | ∅ | self | set_attack_power | AP+DP+HP | this_attack | medium | 자폭공격의 공격력 산식
  - r5 | 공격후 소멸 | on_attack | 자폭공격 발동 | ∅ | self | destroy | ∅ | instant | medium | 공격 후 자신 파괴

### X01937 | 데스봄 | 아이템 | 카드 1장
- 효과문: +1 / +1 / +1 / 자폭공격기술부여
- 능력_규칙설명: 자폭공격 / 자신의 AP/DP/HP를 모두 더해서 공격한다. 공격후 소멸.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +1 / +1 / +1 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+1;dp=+1;hp=+1 | while_equipped | high | ∅
  - r2 | 자폭공격기술부여 | passive | ∅ | ∅ | equipped_unit | grant_skill | skill=자폭공격 | while_equipped | high | ∅
  - r3 | 자신의 AP/DP/HP를 모두 더해서 공격한다 | on_attack | ∅ | ∅ | self | set_attack_power | AP+DP+HP | this_attack | medium | 자폭공격의 공격력 산식
  - r4 | 공격후 소멸 | on_attack | 자폭공격 발동 | ∅ | self | destroy | ∅ | instant | medium | 공격 후 자신 파괴

### X01938 | 트리플스피어 | 아이템 | 카드 1장
- 효과문: +3 / 0 / +2 / 저주공격기술부여
- 능력_규칙설명: 저주공격 : AP1 이상으로 공격시 상대 AP-2 , DP-2. / ☆ 상성효과 : 포밍트랜스 기술 부여. / ☆ 상성카드 : 카핀페너메.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +3 / 0 / +2 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+3;dp=0;hp=+2 | while_equipped | high | ∅
  - r2 | 저주공격기술부여 | passive | ∅ | ∅ | equipped_unit | grant_skill | skill=저주공격 | while_equipped | high | ∅
  - r3 | AP1 이상으로 공격시 상대 AP-2 , DP-2 | on_attack | AP ≥ 1 | ∅ | opponent | modify_stats | ap=-2;dp=-2 | n_turns:1 | high | ∅
  - r4 | 포밍트랜스 기술 부여 | passive | 상성카드=카핀페너메 | ∅ | equipped_unit | grant_skill | skill=포밍트랜스 | while_equipped | medium | 상성 효과로 기술 부여
  - r5 | 상성카드 : 카핀페너메 | passive | ∅ | ∅ | equipped_unit | none | ∅ | instant | high | 기간정리1210:R4b

### X01946 | 작살 | 아이템 | 카드 1장
- 효과문: =4 / =1 / 0 AC+1 / 관통공격기술부여
- 능력_규칙설명: 관통공격 / AP1 이상으로 공격시 상대의 DP도 깎는다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | =4 | passive | ∅ | ∅ | equipped_unit | set_stats | ap=4 | while_equipped | high | ∅
  - r2 | =1 | passive | ∅ | ∅ | equipped_unit | set_stats | dp=1 | while_equipped | high | ∅
  - r3 | AC+1 | passive | ∅ | ∅ | equipped_unit | modify_coin | ap_coin=+1 | while_equipped | medium | AC 약어 의미는 미확정. 원문 수치 AC+1를 그대로 보존하며 숫자 증감 동작만 분류.; C/AC/DC/HC=코인 계열(사용자 확인 12-10)
  - r4 | 관통공격기술부여 | passive | ∅ | ∅ | equipped_unit | grant_skill | skill=관통공격 | while_equipped | high | ∅
  - r5 | AP1 이상으로 공격시 상대의 DP도 깎는다 | on_attack | AP ≥ 1 | ∅ | opponent | pierce_dp | ∅ | this_attack | medium | DP 감소량이 원문에 없어 수치 미기재

### X01955 | 금속나팔 | 아이템 | 카드 1장
- 효과문: +2 / +1 / +1 / 용맹공격기술부여
- 능력_규칙설명: 용맹공격 / 자신보다 높거나 같은 레벨을 공격시 자신의 AP+1.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +2 / +1 / +1 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+2;dp=+1;hp=+1 | while_equipped | high | ∅
  - r2 | 용맹공격기술부여 | passive | ∅ | ∅ | equipped_unit | grant_skill | skill=용맹공격 | while_equipped | high | ∅
  - r3 | 자신보다 높거나 같은 레벨을 공격시 자신의 AP+1 | on_attack | 상대 레벨 ≥ 자신 레벨 | ∅ | opponent | add_bonus_damage | 1 | this_attack | medium | 용맹공격은 추가 데미지

### X01958 | 다크랜스 | 아이템 | 카드 1장
- 효과문: +3 / +1 / +1 HC-1 / 방어무시기술부여
- 능력_규칙설명: 방어무시 / 상대의 DP를 무시하고 HP를 직접공격한다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +3 / +1 / +1 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+3;dp=+1;hp=+1 | while_equipped | high | ∅
  - r2 | HC-1 | passive | ∅ | ∅ | equipped_unit | modify_coin | hp_coin=-1 | while_equipped | medium | HC 약어 의미는 미확정. 원문 수치 HC-1를 그대로 보존하며 숫자 증감 동작만 분류.; C/AC/DC/HC=코인 계열(사용자 확인 12-10)
  - r3 | 방어무시기술부여 | passive | ∅ | ∅ | equipped_unit | grant_skill | skill=방어무시 | while_equipped | high | ∅
  - r4 | 상대의 DP를 무시하고 HP를 직접공격한다 | on_attack | ∅ | ∅ | opponent | ignore_dp | ∅ | this_attack | high | ∅

### X01961 | 사케크리에폴 | 아이템 | 카드 1장
- 효과문: +1 / +1 / +2 / 치료능력부여
- 능력_규칙설명: 치료능력 / AP1 이상으로 공격시 다른 아군 전체의 능력치가 원래대로 회복.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +1 / +1 / +2 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+1;dp=+1;hp=+2 | while_equipped | high | ∅
  - r2 | 치료능력부여 | passive | ∅ | ∅ | equipped_unit | grant_skill | skill=치료능력 | while_equipped | high | ∅
  - r3 | AP1 이상으로 공격시 다른 아군 전체의 능력치가 원래대로 회복 | on_attack | AP ≥ 1; 자신 제외 | ∅ | all_allies | reset_stats | stats=original | instant | medium | 다른 아군 전체의 능력치를 원래 상태로 복구

### X01963 | 터번 | 아이템 | 카드 1장
- 효과문: 0 / +1 / +3 DC-1 / 일반공격기술부여
- 능력_규칙설명: ☆ 상성효과 : AP/HP+2. / ☆ 상성카드 : 왕가의조언자.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 0 / +1 / +3 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=0;dp=+1;hp=+3 | while_equipped | high | ∅
  - r2 | DC-1 | passive | ∅ | ∅ | equipped_unit | modify_coin | dp_coin=-1 | while_equipped | medium | DC 약어 의미는 미확정. 원문 수치 DC-1를 그대로 보존하며 숫자 증감 동작만 분류.; C/AC/DC/HC=코인 계열(사용자 확인 12-10)
  - r3 | 일반공격기술부여 | passive | ∅ | ∅ | equipped_unit | grant_skill | skill=일반공격 | while_equipped | high | ∅
  - r4 | AP/HP+2 | passive | 상성카드=왕가의조언자 | ∅ | equipped_unit | modify_stats | ap=+2;hp=+2 | while_equipped | high | ∅
  - r5 | 상성카드 : 왕가의조언자 | passive | ∅ | ∅ | equipped_unit | none | ∅ | instant | high | 기간정리1210:R4b

### X01964 | 카네이션 | 아이템 | 카드 1장
- 효과문: +1 / 0 / +1 / 은사의가르침기술부여
- 능력_규칙설명: 은사의가르침 / 적 1파괴시, 아군 핸드 유닛 1에게 "카네이션(아이템)"을 장착한다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +1 / 0 / +1 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+1;dp=0;hp=+1 | while_equipped | high | ∅
  - r2 | 은사의가르침기술부여 | passive | ∅ | ∅ | equipped_unit | grant_skill | skill=은사의가르침 | while_equipped | high | ∅
  - r3 | 적 1파괴시, 아군 핸드 유닛 1에게 "카네이션(아이템)"을 장착한다. | on_kill | 적 유닛 1 파괴 | ∅ | ally_hand_unit_one | equip_card | card=카네이션;type=아이템 | instant | medium | 아군 핸드 유닛 1체에 카네이션 장착

### X01969 | 이레제스태프 | 아이템 | 카드 1장
- 효과문: +1 / +1 / +1 / 광분공격기술부여
- 능력_규칙설명: 광분공격 / 공격시 자신의 HP=1, 감소한 HP가 AP에 더해진다.(추가데미지)
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +1 / +1 / +1 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+1;dp=+1;hp=+1 | while_equipped | high | ∅
  - r2 | 광분공격기술부여 | passive | ∅ | ∅ | equipped_unit | grant_skill | skill=광분공격 | while_equipped | high | ∅
  - r3 | 공격시 자신의 HP=1 | on_attack | ∅ | ∅ | self | set_stats | hp=1 | this_attack | medium | ∅
  - r4 | 감소한 HP가 AP에 더해진다.(추가데미지) | on_attack | 공격시 HP 감소 | ∅ | opponent | add_bonus_damage | 감소한 HP | this_attack | medium | HP 감소량만큼 추가 데미지

### X01970 | 파릴곤의채찍 | 아이템 | 카드 1장
- 효과문: +1 / =0 / +1 C+1 / 멀티어택기술부여
- 능력_규칙설명: 멀티어택 / AP1이상으로 공격시, 적 다음 유닛 HP-1.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +1 / =0 / +1 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+1;hp=+1 | while_equipped | high | ∅
  - r2 | =0 | passive | ∅ | ∅ | equipped_unit | set_stats | dp=0 | while_equipped | high | ∅
  - r3 | C+1 | passive | ∅ | ∅ | equipped_unit | modify_coin | coin=+1 | while_equipped | medium | C 약어 의미는 미확정. 원문 수치 C+1를 그대로 보존하며 숫자 증감 동작만 분류.; C/AC/DC/HC=코인 계열(사용자 확인 12-10)
  - r4 | 멀티어택기술부여 | passive | ∅ | ∅ | equipped_unit | grant_skill | skill=멀티어택 | while_equipped | high | ∅
  - r5 | AP1이상으로 공격시, 적 다음 유닛 HP-1 | on_attack | AP ≥ 1 | ∅ | next_enemy_field_unit | modify_stats | hp=-1 | n_turns:1 | medium | 적 필드 다음 유닛 HP 1 감소

### X01972 | 용의계약서 | 아이템 | 카드 1장
- 효과문: +1 / =3 / 0 / 용의서약기술부여
- 능력_규칙설명: 용의서약 / 자신 파괴시, 적군 행동가능 다음 유닛 1의 AP=0 / 상성카드 : 용인 / 상성효과 : AP+1
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +1 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+1 | while_equipped | high | ∅
  - r2 | =3 | passive | ∅ | ∅ | equipped_unit | set_stats | dp=3 | while_equipped | high | ∅
  - r3 | 용의서약기술부여 | passive | ∅ | ∅ | equipped_unit | grant_skill | skill=용의서약 | while_equipped | high | ∅
  - r4 | 자신 파괴시, 적군 행동가능 다음 유닛 1의 AP=0 | on_destroy | 자신 파괴 | ∅ | next_enemy_field_unit | set_stats | ap=0 | instant | medium | 적 필드 행동가능 다음 유닛 1체
  - r5 | AP+1 | passive | 상성카드=용인 | ∅ | equipped_unit | modify_stats | ap=+1 | while_equipped | high | ∅
  - r6 | 상성카드 : 용인 | passive | ∅ | ∅ | equipped_unit | none | ∅ | instant | high | 기간정리1210:R4b

### X01973 | 용의심장 | 아이템 | 카드 1장
- 효과문: +1 / 0 / +1 +5% / 용의권능/용의서약
- 능력_규칙설명: 용의권능 / 적 1 파괴시, 적 필드 행동가능 다음 유닛 1은 행동불능. / 용의서약 / 자신 파괴시, 적군 행동가능 다음 유닛 1의 AP=0 / 상성카드 : 용인 / 상성효과 : HP+1
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +1 / 0 / +1 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+1;dp=0;hp=+1 | while_equipped | high | ∅
  - r2 | +5% | passive | ∅ | ∅ | equipped_unit | modify_coin | coin_rate=+5% | while_equipped | high | ∅
  - r3 | 용의권능 | passive | ∅ | ∅ | equipped_unit | grant_skill | skill=용의권능 | while_equipped | high | ∅
  - r4 | 용의서약 | passive | ∅ | ∅ | equipped_unit | grant_skill | skill=용의서약 | while_equipped | high | ∅
  - r5 | 적 1 파괴시, 적 필드 행동가능 다음 유닛 1은 행동불능 | on_kill | 적 유닛 1 파괴 | ∅ | next_enemy_field_unit | apply_status | status=행동불능;count=1 | n_turns:1 | medium | 적 필드 행동가능 다음 유닛 1체
  - r6 | 자신 파괴시, 적군 행동가능 다음 유닛 1의 AP=0 | on_destroy | 자신 파괴 | ∅ | next_enemy_field_unit | set_stats | ap=0 | instant | medium | 적 필드 행동가능 다음 유닛 1체
  - r7 | HP+1 | passive | 상성카드=용인 | ∅ | equipped_unit | modify_stats | hp=+1 | while_equipped | high | ∅
  - r8 | 상성카드 : 용인 | passive | ∅ | ∅ | equipped_unit | none | ∅ | instant | high | 기간정리1210:R4b

### X01977 | 마지막잎새 | 아이템 | 카드 1장
- 효과문: +2 / +1 / 0 / 솔생성능력부여
- 능력_규칙설명: 솔생성 : AP1 이상으로 공격시 자신의 속성 소울 1개를 다음턴에 추가한다. / ☆ 상성효과 : 마지막잎새 장착시 : 하쉬롯트N _ HP+3, AC+2. / ☆ 상성카드 : 하쉬롯트N.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +2 / +1 / 0 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+2;dp=+1;hp=0 | while_equipped | high | ∅
  - r2 | 솔생성능력부여 | passive | ∅ | ∅ | equipped_unit | grant_skill | skill=솔생성 | while_equipped | high | ∅
  - r3 | AP1 이상으로 공격시 자신의 속성 소울 1개를 다음턴에 추가한다 | on_attack | AP ≥ 1 | ∅ | own_player | generate_soul | 자신의 속성 소울=1;when=next_turn | instant | high | 다음 턴에 속성 소울 생성
  - r4 | HP+3 | passive | 상성카드=하쉬롯트N; 마지막잎새 장착 | ∅ | equipped_unit | modify_stats | hp=+3 | while_equipped | high | ∅
  - r5 | AC+2 | passive | 상성카드=하쉬롯트N; 마지막잎새 장착 | ∅ | equipped_unit | modify_coin | ap_coin=+2 | while_equipped | medium | AC 약어 의미는 미확정. 원문 수치 AC+2를 그대로 보존하며 숫자 증감 동작만 분류.; C/AC/DC/HC=코인 계열(사용자 확인 12-10)
  - r6 | 상성카드 : 하쉬롯트N | passive | ∅ | ∅ | equipped_unit | none | ∅ | instant | high | 기간정리1210:R4b
