# REVIEW_122 — 효과 38개 재검수 (X07596 ~ X07736, 종류: 유닛)

이 작업은 **이미 만들어진 효과 표를 원문과 다시 대조해 틀린 곳을 찾는 일**이다. 새로 분류하는 일이 아니다. 이전 맥락은 없다고 생각하고 아래 순서를 **번호대로** 따른다.

## 순서
1. **`data/effects/review/REVIEW_RULES.md`를 끝까지 읽는다.** 판정 기준·오류 유형·출력 형식이 거기 있다. (읽지 않고 시작하면 결과를 쓸 수 없다.)
2. **`data/effects/orders/LITE_RULES.md`를 끝까지 읽는다.** 허용 값(trigger/target/operation/duration)과 확정 규칙이 거기 있다.
3. 이 파일 아래의 ID 블록을 **위에서부터 하나씩** 읽는다. 블록마다 REVIEW_RULES 3장의 순서(원문 조각 나누기 → 조각마다 대응 줄 찾기 → 줄 점검 → 판정)를 **실제로 수행**한다. 코드·키워드 검색으로 자동 판정하지 않는다.
4. ID마다 판정 한 줄을 `data/effects/review/results/REVIEW_122_verdict.csv`에 쓴다 (OK / FIX / ASK).
5. FIX인 ID는 **그 ID의 줄 전체를 고친 버전**으로 `data/effects/review/results/REVIEW_122_fixrows.csv`에 쓴다 (12열 표준 형식, REVIEW_RULES 6장).
6. 제출 전에 REVIEW_RULES 8장의 자체 점검을 한다.
7. `data/effects/PROGRESS.md` 맨 아래에 한 줄 추가하고, 작업 브랜치 `chatgpt-workspace`에만 저장한다(`main`은 읽기 전용). 그다음 **멈추고** 보고한다. 다음 주문서는 사용자가 지시할 때만 시작한다.

- 결과 파일 1: `data/effects/review/results/REVIEW_122_verdict.csv`
- 결과 파일 2: `data/effects/review/results/REVIEW_122_fixrows.csv` (FIX가 하나도 없으면 헤더만 있는 파일)
- 보고 형식(한 줄): `REVIEW_122 완료. ID 38/38, OK a / FIX b / ASK c, 불확실: X0….`
- 이 파일에 있는 ID만 다룬다. 다른 ID·다른 파일의 내용을 가져와 섞지 않는다.

## 줄 표기법
현재 줄은 `r번호 | source_span | trigger | condition | cost | target | operation | value | duration | confidence | note` 순서다. `∅`는 빈칸이다. 원문의 `/`는 카드 위 줄바꿈 자리이므로 문장을 이어서 읽는다.

---

### X07596 | 죽음의기사 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 강한공포 / 자신보다 낮거나 같은 레벨을 공격시 AP+2 / 죽음의기사는 필드 소환 시 레벨링 상태를 무한턴 부여되어 소환됩니다. / 레벨링 : 소울코스트 시 턴의 1의 자리 수에 따라 레벨과 공방체 변경 / 1 : 1레벨 AP/DP/HP -1 / 2 : 2레벨 AP/HP -1 / 3 : 3레벨 AP -1 / : / 0 : 10레벨 AP/DP/HP +2 / 자세한 사항은 FAQ를 참고해주시기 바랍니다. / ▶ 상성효과 : / 죽음의기사-> 베리얼 : AP +2, -10%. / 베리얼 -> 죽음의기사 : AP +2, -10%.
- 특수기술: 강한공포
- 현재 줄(검토 대상):
  - r1 | 자신보다 낮거나 같은 레벨을 공격시 AP+2 | on_attack | 상대 레벨 ≤ 자신 레벨 | ∅ | self | modify_stats | ap=+2 | this_attack | medium | 강한공포 공격 중 AP 증가
  - r2 | 죽음의기사는 필드 소환 시 레벨링 상태를 무한턴 부여되어 소환됩니다. | on_summon | ∅ | ∅ | self | apply_status | status=레벨링 | persistent | high | ∅
  - r3 | 1레벨 | on_soul_cost | 턴의 1의 자리=1 | ∅ | self | modify_level | level=1 | instant | medium | 레벨링 상태의 턴 끝자리별 레벨 설정
  - r4 | AP/DP/HP -1 | on_soul_cost | 턴의 1의 자리=1 | ∅ | self | modify_stats | ap=-1;dp=-1;hp=-1 | instant | medium | 레벨 설정과 능력치 변경을 한 행에 함께 보존
  - r5 | 2레벨 | on_soul_cost | 턴의 1의 자리=2 | ∅ | self | modify_level | level=2 | instant | medium | 레벨링 상태의 턴 끝자리별 레벨 설정
  - r6 | AP/HP -1 | on_soul_cost | 턴의 1의 자리=2 | ∅ | self | modify_stats | ap=-1;hp=-1 | instant | medium | ∅
  - r7 | 3레벨 | on_soul_cost | 턴의 1의 자리=3 | ∅ | self | modify_level | level=3 | instant | medium | 레벨링 상태의 턴 끝자리별 레벨 설정
  - r8 | AP -1 | on_soul_cost | 턴의 1의 자리=3 | ∅ | self | modify_stats | ap=-1 | instant | medium | ∅
  - r9 | 10레벨 | on_soul_cost | 턴의 1의 자리=0 | ∅ | self | modify_level | level=10 | instant | medium | 레벨링 상태의 턴 끝자리별 레벨 설정
  - r10 | AP/DP/HP +2 | on_soul_cost | 턴의 1의 자리=0 | ∅ | self | modify_stats | ap=+2;dp=+2;hp=+2 | instant | medium | ∅
  - r11 | 죽음의기사-> 베리얼 : AP +2, | passive | 상성 죽음의기사 → 베리얼 | ∅ | self | modify_stats | ap=+2 | this_attack | low | 상성 효과의 정확한 적용 시점 미확정
  - r12 | -10%. | passive | 상성 죽음의기사 → 베리얼 | ∅ | self | other | percent=-10% | this_attack | low | 퍼센트 효과의 대상·의미 미확정
  - r13 | 베리얼 -> 죽음의기사 : AP +2, -10%. | passive | 상성 베리얼 → 죽음의기사 | ∅ | self | other | AP=+2;percent=-10% | this_attack | low | 퍼센트 효과의 대상·의미 미확정

### X07620 | 발렌타인걸 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 달콤한선물 / 자신 파괴시, 상태가 없는 아군 필드 유닛전체 합심상태 3턴, 상태가 없는 적 필드 유닛 전체 질투상태 3턴 부여. / 1차 강화 유닛 특징 / 1차 강화 카드는 핸드에서 소각장으로 버릴 경우 사용가능한 무소울 1을 생성합니다. / ▶ 합심상태 : 해당 유닛에게 합심공격기술을 부여 / ▶ 합심공격 : AP 1 이상 공격시, 자신을 제외한 합심공격기술을 가진 아군 필드 유닛의 AP 합만큼 추가데미지를 준다. / ▶ 질투상태 : 해당 유닛에게 질투방어기술을 부여. / ▶ 질투방어 : 방어시 자신이 받는 데미지를, 질투방어기술을 보유한 아군 필드 유닛 전체 함께 받는다.
- 특수기술: 달콤한선물/합심공격
- 현재 줄(검토 대상):
  - r1 | 자신 파괴시, 상태가 없는 아군 필드 유닛전체 합심상태 3턴, | on_destroy | 상태가 없는 아군 필드 유닛 | ∅ | all_allies | apply_status | status=합심 | n_turns:3 | high | 즉시적용
  - r2 | 상태가 없는 적 필드 유닛 전체 질투상태 3턴 부여. | on_destroy | 상태가 없는 적 필드 유닛 | ∅ | all_enemies | apply_status | status=질투 | n_turns:3 | high | ∅
  - r3 | 1차 강화 카드는 핸드에서 소각장으로 버릴 경우 사용가능한 무소울 1을 생성합니다. | on_discard | 핸드에서 소각장으로 버림 | ∅ | own_player | generate_soul | 무소울=+1 | instant | high | 1차 강화 유닛 공통 규칙
  - r4 | 해당 유닛에게 합심공격기술을 부여 | on_status_start | status=합심 | ∅ | self | grant_skill | skill=합심공격 | instant | high | 합심상태 설명
  - r5 | AP 1 이상 공격시, 자신을 제외한 합심공격기술을 가진 아군 필드 유닛의 AP 합만큼 추가데미지를 준다. | on_attack | AP ≥ 1 | ∅ | opponent | add_bonus_damage | damage=자신 제외 합심공격 보유 아군 필드 유닛 AP 합 | this_attack | medium | 합심공격 설명
  - r6 | 해당 유닛에게 질투방어기술을 부여. | on_status_start | status=질투 | ∅ | self | grant_skill | skill=질투방어 | instant | high | 질투상태 설명
  - r7 | 방어시 자신이 받는 데미지를, 질투방어기술을 보유한 아군 필드 유닛 전체 함께 받는다. | on_defend | 질투방어 보유 | ∅ | all_allies | other | 받는 피해를 질투방어 보유 아군 필드 유닛 전체에 분배 | instant | low | 공유 피해의 정확한 산식·분배 규칙 미확정

### X07622 | 히드라 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 격노 : 방어시 적군 유닛에게 자신이 공격을 받으면 자신의 HP가 깎인 수치만큼 AP 상승. / ▶ 해당 카드는 1차 강화능력을 가지고 있습니다. / ▶ 1차강화능력 : 핸드에서 소각장으로 버릴 경우 사용가능한 무소울 1을 생성.
- 특수기술: 격노
- 현재 줄(검토 대상):
  - r1 | 방어시 적군 유닛에게 자신이 공격을 받으면 자신의 HP가 깎인 수치만큼 AP 상승. | on_defend | 적군 유닛에게 공격받음 | ∅ | self | modify_stats | ap=+잃은 HP | this_attack | medium | 방어 중 잃은 HP 수치만큼 AP 증가
  - r2 | 1차강화능력 : 핸드에서 소각장으로 버릴 경우 사용가능한 무소울 1을 생성. | on_discard | 핸드에서 소각장으로 버림 | ∅ | own_player | generate_soul | 무소울=+1 | instant | high | 1차 강화 유닛 공통 규칙

### X07624 | 포레스트웜 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 탈피공격 ; AP 1이상 공격시, DP+1만큼 HP 증가. DP=0 (DP가 0일 경우 발동하지 않습니다.) / ▶ 해당 카드는 1차 강화능력을 가지고 있습니다. / ▶ 1차강화능력 : 핸드에서 소각장으로 버릴 경우 사용가능한 무소울 1을 생성.
- 특수기술: 탈피공격
- 현재 줄(검토 대상):
  - r1 | AP 1이상 공격시, DP+1만큼 HP 증가. | on_attack | AP ≥ 1; DP > 0 | ∅ | self | modify_stats | hp=+(DP+1) | this_attack | medium | DP가 0이면 발동하지 않음
  - r2 | DP=0 | on_attack | AP ≥ 1; DP > 0 | ∅ | self | set_stats | dp=0 | this_attack | high | ∅
  - r3 | 1차강화능력 : 핸드에서 소각장으로 버릴 경우 사용가능한 무소울 1을 생성. | on_discard | 핸드에서 소각장으로 버림 | ∅ | own_player | generate_soul | 무소울=+1 | instant | high | 1차 강화 유닛 공통 규칙

### X07626 | 샌드웜 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 컨슘 : Lv2 이하의 적 파괴시, 상대 유닛 HP 흡수. / ▶ 해당 카드는 1차 강화능력을 가지고 있습니다. / ▶ 1차강화능력 : 핸드에서 소각장으로 버릴 경우 사용가능한 무소울 1을 생성.
- 특수기술: 컨슘
- 현재 줄(검토 대상):
  - r1 | Lv2 이하의 적 파괴시, 상대 유닛 HP 흡수. | on_kill | 적 레벨 ≤ 2 | ∅ | opponent | other | HP 흡수량·수신 대상 미확정 | instant | low | 원문에 흡수 대상과 흡수 산식이 명시되지 않음
  - r2 | 1차강화능력 : 핸드에서 소각장으로 버릴 경우 사용가능한 무소울 1을 생성. | on_discard | 핸드에서 소각장으로 버림 | ∅ | own_player | generate_soul | 무소울=+1 | instant | high | 1차 강화 유닛 공통 규칙

### X07628 | 본드래곤 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 강한공포 : 자신보다 낮거나 같은 레벨을 공격시 AP+2. / ▶ 해당 카드는 2차 강화능력을 가지고 있습니다. / ▶ 2차강화능력 : 소울코스트시 해당 유닛의 속성 유소울 1과 무소울1 생성.
- 특수기술: 강한공포
- 현재 줄(검토 대상):
  - r1 | 자신보다 낮거나 같은 레벨을 공격시 AP+2. | on_attack | 상대 레벨 ≤ 자신 레벨 | ∅ | self | modify_stats | ap=+2 | this_attack | medium | 강한공포
  - r2 | 2차강화능력 : 소울코스트시 해당 유닛의 속성 유소울 1과 무소울1 생성. | on_soul_cost | ∅ | ∅ | own_player | generate_soul | 자신 속성 유소울=+1;무소울=+1 | instant | high | 2차 강화 유닛 공통 규칙

### X07631 | 포레스트웜 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 탈피공격 :AP 1이상 공격시, DP+1만큼 HP 증가, DP=0 (DP가 0일 경우 발동하지 않습니다). / ▶ 해당 카드는 2차 강화능력을 가지고 있습니다. / ▶ 2차강화능력 : 소울코스트시 해당 유닛의 속성 유소울 1과 무소울1 생성.
- 특수기술: 탈피공격
- 현재 줄(검토 대상):
  - r1 | AP 1이상 공격시, DP+1만큼 HP 증가, | on_attack | AP ≥ 1; DP > 0 | ∅ | self | modify_stats | hp=+(DP+1) | this_attack | medium | DP가 0이면 발동하지 않음
  - r2 | DP=0 | on_attack | AP ≥ 1; DP > 0 | ∅ | self | set_stats | dp=0 | this_attack | high | ∅
  - r3 | 2차강화능력 : 소울코스트시 해당 유닛의 속성 유소울 1과 무소울1 생성. | on_soul_cost | ∅ | ∅ | own_player | generate_soul | 자신 속성 유소울=+1;무소울=+1 | instant | high | 2차 강화 유닛 공통 규칙

### X07633 | 샌드웜 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 분기공격 : AP1이상으로 공격시, 상대 유닛이 DP1이상이면, AP+2/HP+1. / ▶ 해당 카드는 2차 강화능력을 가지고 있습니다. / ▶ 2차강화능력 : 소울코스트시 해당 유닛의 속성 유소울 1과 무소울1 생성.
- 특수기술: 분기공격
- 현재 줄(검토 대상):
  - r1 | AP1이상으로 공격시, 상대 유닛이 DP1이상이면, AP+2/HP+1. | on_attack | AP ≥ 1; 상대 DP ≥ 1 | ∅ | self | modify_stats | ap=+2;hp=+1 | this_attack | medium | 상대 DP 조건을 충족하면 자신 공방체 변경
  - r2 | 2차강화능력 : 소울코스트시 해당 유닛의 속성 유소울 1과 무소울1 생성. | on_soul_cost | ∅ | ∅ | own_player | generate_soul | 자신 속성 유소울=+1;무소울=+1 | instant | high | 2차 강화 유닛 공통 규칙

### X07656 | 에인션트울프 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 기술간파 : AP1 이상으로 공격시 적군 기술 보유 유닛이면 AP,DP = 0이 된다. / 해당 유닛은 필드 소환시 광폭화상태가 3턴간 부여됩니다. / 광폭화 : 상태가 부여된 유닛은 자신의 kill+2로 AP와 HP가 증가 / 해당 유닛은 1차강화능력을 가지고 있습니다. / ★ 1차 강화능력 : 핸드에서 소각장으로 버릴 경우 사용가능한 무소울 1을 생성
- 특수기술: 기술간파
- 현재 줄(검토 대상):
  - r1 | AP1 이상으로 공격시 적군 기술 보유 유닛이면 AP,DP = 0이 된다. | on_attack | AP ≥ 1; 적군 기술 보유 | ∅ | opponent | set_stats | ap=0;dp=0 | n_turns:1 | high | ∅
  - r2 | 해당 유닛은 필드 소환시 광폭화상태가 3턴간 부여됩니다. | on_summon | ∅ | ∅ | self | apply_status | status=광폭화 | n_turns:3 | high | ∅
  - r3 | 광폭화 : 상태가 부여된 유닛은 자신의 kill+2로 AP와 HP가 증가 | passive | status=광폭화 | ∅ | self | modify_stats | ap=+(kill+2);hp=+(kill+2) | n_turns:3 | medium | 킬 수 기반 능력치 증가
  - r4 | 1차 강화능력 : 핸드에서 소각장으로 버릴 경우 사용가능한 무소울 1을 생성 | on_discard | 핸드에서 소각장으로 버림 | ∅ | own_player | generate_soul | 무소울=+1 | instant | high | ∅

### X07657 | 글로리로즈 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 주문제압 : AP1이상으로 공격시 상대가 마법이면 공격 후 상대 AP,DP=0,HP=1. / 해당유닛은 필드 소환시, 아이언실드 상태가 1턴간 부여됩니다. / 아이언실드 : 자신과 동일한 능력의 아군 필드 유닛 수 만큼 공방체 증가 후 강철화능력 부여 / 해당 유닛은 1차강화능력을 가지고 있습니다. / ★ 1차 강화능력 : 핸드에서 소각장으로 버릴 경우 사용가능한 무소울 1을 생성
- 특수기술: 주문제압
- 현재 줄(검토 대상):
  - r1 | AP1이상으로 공격시 상대가 마법이면 공격 후 상대 AP,DP=0,HP=1. | on_attack | AP ≥ 1; 상대가 마법 | ∅ | opponent | set_stats | ap=0;dp=0;hp=1 | n_turns:1 | high | ∅
  - r2 | 해당유닛은 필드 소환시, 아이언실드 상태가 1턴간 부여됩니다. | on_summon | ∅ | ∅ | self | apply_status | status=아이언실드 | n_turns:1 | high | ∅
  - r3 | 자신과 동일한 능력의 아군 필드 유닛 수 만큼 공방체 증가 | passive | status=아이언실드 | ∅ | self | modify_stats | ap/dp/hp=동일 능력 아군 필드 유닛 수만큼 증가 | n_turns:1 | medium | 동적 수치 증가
  - r4 | 강철화능력 부여 | on_status_start | status=아이언실드 | ∅ | self | grant_skill | skill=강철화 | instant | medium | ∅
  - r5 | 1차 강화능력 : 핸드에서 소각장으로 버릴 경우 사용가능한 무소울 1을 생성 | on_discard | 핸드에서 소각장으로 버림 | ∅ | own_player | generate_soul | 무소울=+1 | instant | high | ∅

### X07665 | 인큐버스 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 혼령흡수 / 공격시, 적에게 데미지를 주지 못한 경우 상대 유닛은 영구히 일반공격, 일반방어 기술로 변경 후 특수능력 보유 유닛의 공격과 방어 특수능력을 상대 유닛의 보유 특수능력으로 변경 / ※ 혼령흡수 공격기술로 상대를 공격시 상대가 방어특수능력만 보유하고 있을 경우(ex:격노)에는 혼령흡수 공격기술은 유지된채 방어특수능력만 추가됩니다(ex:혼령흡수/격노)
- 특수기술: 혼령흡수
- 현재 줄(검토 대상):
  - r1 | 공격시, 적에게 데미지를 주지 못한 경우 상대 유닛은 영구히 일반공격, 일반방어 기술로 변경 | on_attack | 상대에게 데미지를 주지 못함 | ∅ | opponent | replace_skill | skill=일반공격;일반방어 | permanent | medium | ∅
  - r2 | 특수능력 보유 유닛의 공격과 방어 특수능력을 상대 유닛의 보유 특수능력으로 변경 | on_attack | 상대에게 데미지를 주지 못함; 특수능력 보유 유닛 | ∅ | opponent | other | 상대 유닛의 공격·방어 특수능력을 변경 | permanent | low | 변경 대상이 누구의 특수능력인지 및 복수 기술의 교체 규칙이 불명확
  - r3 | 상대가 방어특수능력만 보유하고 있을 경우(ex:격노)에는 혼령흡수 공격기술은 유지된채 방어특수능력만 추가됩니다(ex:혼령흡수/격노) | on_attack | 상대가 방어특수능력만 보유 | ∅ | opponent | grant_skill | skill=혼령흡수(공격) | permanent | medium | 기존 방어특수능력은 유지하고 혼령흡수 공격기술을 추가

### X07677 | 주시자 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 심판 / AP1 이상 공격시, 공격받은 적 유닛의 킬 수 만큼 행동가능한 다음 위치 유닛의 공방체 각각 감소.
- 특수기술: 심판
- 현재 줄(검토 대상):
  - r1 | AP1 이상 공격시, 공격받은 적 유닛의 킬 수 만큼 행동가능한 다음 위치 유닛의 공방체 각각 감소. | on_attack | AP ≥ 1; 공격받은 적 유닛의 킬 수 기준 | ∅ | other | modify_stats | ap/dp/hp=-공격받은 적 유닛 킬 수 | n_turns:1 | low | 다음 위치 유닛이 아군인지 적군인지 원문만으로 특정되지 않음

### X07681 | 포저페무 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 강한공포 : 자신보다 낮거나 같은 레벨을 공격시 AP+2. / ☆ 상성효과 : DC-2, HP+2. / ☆ 상성카드 : 부패한버섯.
- 특수기술: 강한공포
- 현재 줄(검토 대상):
  - r1 | 자신보다 낮거나 같은 레벨을 공격시 AP+2 | on_attack | 상대 레벨 ≤ 자신 레벨 | ∅ | self | modify_stats | ap=+2 | this_attack | medium | 자신의 AP 자체 증가. pilot X00037과 동일한 해석.
  - r2 | DC-2 | passive | ∅ | ∅ | self | modify_coin | DC=-2 | n_turns:1 | low | 상성 부가효과. DC의 엔진 의미·적용 시점 미확정.; 기간정리1210:R4
  - r3 | HP+2 | passive | ∅ | ∅ | self | modify_stats | hp=+2 | n_turns:1 | medium | 상성 부가효과.

### X07682 | 다크프리스트 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 공포공격 / 자신보다 낮거나 같은 레벨을 공격시 자신의 AP+1 / 기선제압 / 적군이 아군보다 이하 레벨일 경우 데미지를 1 덜 받는다.
- 특수기술: 공포공격/기선제압
- 현재 줄(검토 대상):
  - r1 | 자신보다 낮거나 같은 레벨을 공격시 자신의 AP+1 | on_attack | 상대 레벨 ≤ 자신 레벨 | ∅ | self | modify_stats | ap=+1 | this_attack | medium | 공격 중 자신 AP 증가.
  - r2 | 적군이 아군보다 이하 레벨일 경우 데미지를 1 덜 받는다 | on_damaged | 적군 레벨 ≤ 아군 레벨 | ∅ | self | reduce_damage_taken | 1 | this_attack | medium | '아군'은 효과 보유자 측으로 해석.

### X07685 | 갑판원 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 얼라이디펜스 : 방어시, 자신을 제외한 자신과 동일한 소속의 필드 유닛 수 만큼 받는 데미지 감소. / ▶ 갑판원A -> 해적단원A : AC+1. / ▶ 해적단원A -> 갑판원A : AP+1, HP+2.
- 특수기술: 얼라이디펜스
- 현재 줄(검토 대상):
  - r1 | 자신을 제외한 자신과 동일한 소속의 필드 유닛 수 만큼 받는 데미지 감소 | on_damaged | ∅ | ∅ | self | reduce_damage_taken | 아군 필드의 같은 소속 유닛 수(자신 제외) | this_attack | medium | 필드 유닛은 아군 필드로 해석.
  - r2 | AC+1 | passive | ∅ | ∅ | self | modify_coin | AC=+1 | n_turns:1 | low | 상성효과 AC의 엔진 의미 미확정.; 기간정리1210:R4
  - r3 | AP+1 | passive | ∅ | ∅ | self | modify_stats | ap=+1 | n_turns:1 | medium | 상성 부가효과.
  - r4 | HP+2 | passive | ∅ | ∅ | self | modify_stats | hp=+2 | n_turns:1 | medium | 상성 부가효과.

### X07688 | 포스힐러 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 컨슘 / Lv2 이하의 적 파괴시, 상대 유닛 HP 흡수. / 레이셜디펜스 / 방어시, 자신을 제외한 자신과 동일한 종족의 필드 유닛 수 만큼 받는 데미지 감소. / ▶ 해당 유닛은 상성을 가지고 있습니다. / 포스힐러S → 브루탈엔트 : AP+1. / 브루탈엔트 → 포스힐러S : AP/HP+2.
- 특수기술: 컨슘/레이셜디펜스
- 현재 줄(검토 대상):
  - r1 | Lv2 이하의 적 파괴시, 상대 유닛 HP 흡수 | on_kill | 적 레벨 ≤ 2 | ∅ | unknown | other | HP 흡수 | instant | low | 흡수 수신 대상과 흡수량 산식 미확정. X07626과 같은 원문 유형.
  - r2 | 자신을 제외한 자신과 동일한 종족의 필드 유닛 수 만큼 받는 데미지 감소 | on_damaged | ∅ | ∅ | self | reduce_damage_taken | 아군 필드의 같은 종족 유닛 수(자신 제외) | this_attack | medium | 필드 유닛은 아군 필드로 해석.
  - r3 | AP+1 | passive | ∅ | ∅ | self | modify_stats | ap=+1 | n_turns:1 | medium | 포스힐러S → 브루탈엔트 상성효과.
  - r4 | AP/HP+2 | passive | ∅ | ∅ | self | modify_stats | ap=+2;hp=+2 | n_turns:1 | medium | 브루탈엔트 → 포스힐러S 상성효과.

### X07692 | 스타시커 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 레이셜디펜스 : 방어시, 자신을 제외한 자신과 동일한 종족의 필드 유닛 수 만큼 받는 데미지 감소. / ▶ 스타시커A -> 메니암 : HP+1. / ▶ 매니암 -> 스타시커A : AC+1, HP+1.
- 특수기술: 레이셜디펜스
- 현재 줄(검토 대상):
  - r1 | 자신을 제외한 자신과 동일한 종족의 필드 유닛 수 만큼 받는 데미지 감소 | on_damaged | ∅ | ∅ | self | reduce_damage_taken | 아군 필드의 같은 종족 유닛 수(자신 제외) | this_attack | medium | 필드 유닛은 아군 필드로 해석.
  - r2 | 스타시커A -> 메니암 : HP+1 | passive | ∅ | ∅ | self | modify_stats | hp=+1 | n_turns:1 | medium | 스타시커A → 메니암 상성효과.
  - r3 | AC+1 | passive | ∅ | ∅ | self | modify_coin | AC=+1 | n_turns:1 | low | 상성효과 AC의 의미 미확정.; 기간정리1210:R4
  - r4 | HP+1. | passive | ∅ | ∅ | self | modify_stats | hp=+1 | n_turns:1 | medium | 메니암 → 스타시커A 상성효과.

### X07697 | 고르툴 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 강한공포 / 자신보다 낮거나 같은 레벨을 공격시 AP+2 / 브레스상태 무한턴 부여. / 브레스상태 : 소울 코스트시 아군 핸드 1번 슬롯에 카드가 있으면 킬수 1 감소 후 해당카드를 모두 무소울로 이루어진 드래곤브레스 카드로 교체 (킬수 없으면 효과 없음)
- 특수기술: 강한공포
- 현재 줄(검토 대상):
  - r1 | 자신보다 낮거나 같은 레벨을 공격시 AP+2 | on_attack | 상대 레벨 ≤ 자신 레벨 | ∅ | self | modify_stats | ap=+2 | this_attack | medium | 자신의 AP 자체 증가. pilot X00037과 동일한 해석.
  - r2 | 브레스상태 무한턴 부여 | on_summon | ∅ | ∅ | self | apply_status | status=브레스상태 | persistent | high | ∅
  - r3 | 소울 코스트시 아군 핸드 1번 슬롯에 카드가 있으면 킬수 1 감소 후 해당카드를 모두 무소울로 이루어진 드래곤브레스 카드로 교체 | on_soul_cost | 아군 핸드 1번 슬롯에 카드 존재; 킬 수 ≥ 1 | 킬 수 1 감소 | ally_hand_card_one | transform_card | card=드래곤브레스; soul=무소울만 | instant | medium | '모두 무소울'은 생성 카드의 소울 구성으로 해석.

### X07704 | 포저넬메 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 방어변환 : AP1 이상으로 공격시 상대를 공격후 상대의 DP기호 변환. / ☆ 상성효과 : 포저포쉬 → 포저넬메 : AP+2, HC+2 / 포저넬메 → 포저포쉬 : AP+2, HC+2 / ☆ 상성카드 : 포저포쉬.
- 특수기술: 방어변환
- 현재 줄(검토 대상):
  - r1 | AP1 이상으로 공격시 상대를 공격후 상대의 DP기호 변환 | on_attack | AP ≥ 1; 공격 후 | ∅ | opponent | flip_symbol | symbol=DP | n_turns:1 | medium | DP 기호 반전. 실제 적용 가능 기호는 복합 규칙.
  - r2 | 포저포쉬 → 포저넬메 : AP+2 | passive | 상성: 포저포쉬 → 포저넬메 | ∅ | self | modify_stats | ap=+2 | n_turns:1 | medium | 방향성 상성 효과.
  - r3 | HC+2 | passive | 상성: 포저포쉬 → 포저넬메 | ∅ | self | modify_coin | HC=+2 | n_turns:1 | low | HC 엔진 의미 미확정.; 기간정리1210:R4
  - r4 | 포저넬메 → 포저포쉬 : AP+2 | passive | 상성: 포저넬메 → 포저포쉬 | ∅ | self | modify_stats | ap=+2 | n_turns:1 | medium | 방향성 상성 효과.
  - r5 | 포저넬메 → 포저포쉬 : AP+2, HC+2 | passive | 상성: 포저넬메 → 포저포쉬 | ∅ | self | modify_coin | HC=+2 | n_turns:1 | low | HC 엔진 의미 미확정.; 기간정리1210:R4

### X07706 | 설원경비대장 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 시간차공격 / AP1이상으로 공격시, Turn의 1의자리수 만큼 추가 데미지 / 얼라이디펜스 / 방어시, 자신을 제외한 자신과 동일한 소속의 필드 유닛 수 만큼 받는 데미지 감소.
- 특수기술: 시간차공격/얼라이디펜스
- 현재 줄(검토 대상):
  - r1 | AP1이상으로 공격시, Turn의 1의자리수 만큼 추가 데미지 | on_attack | AP ≥ 1 | ∅ | opponent | add_bonus_damage | 현재 Turn의 1의 자리 수 | this_attack | medium | 현재 게임 턴 수의 1의 자리 숫자를 추가 데미지로 적용.
  - r2 | 자신을 제외한 자신과 동일한 소속의 필드 유닛 수 만큼 받는 데미지 감소 | on_defend | ∅ | ∅ | self | reduce_damage_taken | 동일 소속 아군 필드 유닛 수(자신 제외) | this_attack | medium | 아군 필드의 동일 소속 유닛 수만큼 감소.

### X07708 | 정원관리사 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 클리브 / 적 1파괴시, 적 필드 행동가능 다음 유닛 AP/DP/HP -2 / 얼라이디펜스 / 방어시, 자신을 제외한 자신과 동일한 소속의 필드 유닛 수 만큼 받는 데미지 감소.
- 특수기술: 클리브/얼라이디펜스
- 현재 줄(검토 대상):
  - r1 | 적 1파괴시, 적 필드 행동가능 다음 유닛 AP/DP/HP -2 | on_kill | 적 필드 유닛 1 파괴; 다음 유닛이 행동 가능 | ∅ | next_enemy_field_unit | modify_stats | ap=-2;dp=-2;hp=-2 | n_turns:1 | medium | 행동 가능한 다음 적 유닛이 있을 때 적용.
  - r2 | 자신을 제외한 자신과 동일한 소속의 필드 유닛 수 만큼 받는 데미지 감소 | on_defend | ∅ | ∅ | self | reduce_damage_taken | 동일 소속 아군 필드 유닛 수(자신 제외) | this_attack | medium | 아군 필드의 동일 소속 유닛 수만큼 감소.

### X07710 | 시프 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 소울컨슘 / AP1 이상 공격시, 적 유닛의 유소울 절반(올림) 만큼 공체 증가 후 공격. / 얼라이디펜스 / 방어시, 자신을 제외한 자신과 동일한 소속의 필드 유닛 수 만큼 받는 데미지 감소.
- 특수기술: 소울컨슘/얼라이디펜스
- 현재 줄(검토 대상):
  - r1 | AP1 이상 공격시, 적 유닛의 유소울 절반(올림) 만큼 공체 증가 후 공격 | on_attack | AP ≥ 1 | ∅ | self | modify_stats | ap=+(적 유닛 유소울 수/2, 올림);hp=+(적 유닛 유소울 수/2, 올림) | this_attack | medium | 공체를 AP/HP로 해석. 대상 적 유닛의 유소울 수 산정 기준 미확정.
  - r2 | 자신을 제외한 자신과 동일한 소속의 필드 유닛 수 만큼 받는 데미지 감소 | on_defend | ∅ | ∅ | self | reduce_damage_taken | 동일 소속 아군 필드 유닛 수(자신 제외) | this_attack | medium | 아군 필드의 동일 소속 유닛 수만큼 감소.

### X07711 | 더드나베인 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 방어변환 : AP1 이상으로 공격시 상대를 공격후 상대의 DP기호가 반대로 변환된다. / ☆ 상성효과 : 바니트 → 더드나베인 : HP+1, C+1 / 더드나베인 → 바니트 : HP+1, C+1 / ☆ 상성카드 : 바니트.
- 특수기술: 방어변환
- 현재 줄(검토 대상):
  - r1 | AP1 이상으로 공격시 상대를 공격후 상대의 DP기호가 반대로 변환된다 | on_attack | AP ≥ 1; 공격 후 | ∅ | opponent | flip_symbol | symbol=DP | n_turns:1 | medium | DP 기호 반전. 실제 적용 가능 기호는 복합 규칙.
  - r2 | 바니트 → 더드나베인 : HP+1 | passive | 상성: 바니트 → 더드나베인 | ∅ | self | modify_stats | hp=+1 | n_turns:1 | medium | 방향성 상성 효과.
  - r3 | C+1 | passive | 상성: 바니트 → 더드나베인 | ∅ | self | modify_coin | C=+1 | n_turns:1 | low | C 엔진 의미 미확정.; 기간정리1210:R4
  - r4 | 더드나베인 → 바니트 : HP+1 | passive | 상성: 더드나베인 → 바니트 | ∅ | self | modify_stats | hp=+1 | n_turns:1 | medium | 방향성 상성 효과.
  - r5 | 더드나베인 → 바니트 : HP+1, C+1 | passive | 상성: 더드나베인 → 바니트 | ∅ | self | modify_coin | C=+1 | n_turns:1 | low | C 엔진 의미 미확정.; 기간정리1210:R4

### X07712 | 광폭의전사 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 더블소울 / AP1 이상 공격시, 아군 다음턴 생성 소울 +2 (자신의 속성에 맞는 기존 솔생성과 같이) / 얼라이디펜스 / 방어시, 자신을 제외한 자신과 동일한 소속의 필드 유닛 수 만큼 받는 데미지 감소.
- 특수기술: 더블소울/얼라이디펜스
- 현재 줄(검토 대상):
  - r1 | AP1 이상 공격시, 아군 다음턴 생성 소울 +2 | on_attack | AP ≥ 1 | ∅ | own_player | generate_soul | type=자신 속성 유소울;count=+2;when=next_turn | instant | medium | 기존 자신의 속성 소울 생성에 추가로 +2.
  - r2 | 자신을 제외한 자신과 동일한 소속의 필드 유닛 수 만큼 받는 데미지 감소 | on_defend | ∅ | ∅ | self | reduce_damage_taken | 동일 소속 아군 필드 유닛 수(자신 제외) | this_attack | medium | 아군 필드의 동일 소속 유닛 수만큼 감소.

### X07717 | 루나틱보어 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 격노 : 방어시 적군 유닛에게 자신이 공격을 받으면 자신의 HP가 깎인 수치만큼 AP 상승. / ☆ 상성효과 : 루나틱보어 → 라이케 : HP+1, AC-4, 라이케 → 루나틱보어 : AP,DP,HP+1. / ☆ 상성카드 : 루나틱보어.
- 특수기술: 격노
- 현재 줄(검토 대상):
  - r1 | 방어시 적군 유닛에게 자신이 공격을 받으면 자신의 HP가 깎인 수치만큼 AP 상승 | on_damaged | 방어 중 피격 | ∅ | self | modify_stats | ap=+(감소한 HP) | this_attack | medium | 피격으로 감소한 HP만큼 AP 증가.
  - r2 | 루나틱보어 → 라이케 : HP+1 | passive | 상성: 루나틱보어 → 라이케 | ∅ | self | modify_stats | hp=+1 | n_turns:1 | medium | 방향성 상성 효과.
  - r3 | AC-4 | passive | 상성: 루나틱보어 → 라이케 | ∅ | self | modify_coin | AC=-4 | n_turns:1 | low | AC 엔진 의미 미확정.; 기간정리1210:R4
  - r4 | 라이케 → 루나틱보어 : AP,DP,HP+1 | passive | 상성: 라이케 → 루나틱보어 | ∅ | self | modify_stats | ap=+1;dp=+1;hp=+1 | n_turns:1 | medium | 방향성 상성 효과.

### X07722 | 카핀탈리스만 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 헌신방어 : 자신 파괴시 아군 필드 다음 유닛 공방체 +1. / ☆ 상성효과 : 카핀허가무 → 카핀탈리스만 : AP+1, C+1, 카핀탈리스만 → 카핀허가무 : AP+1, AC+2. / ☆ 상성카드 : 카핀허가무.
- 특수기술: 헌신방어
- 현재 줄(검토 대상):
  - r1 | 자신 파괴시 아군 필드 다음 유닛 공방체 +1 | on_destroy | ∅ | ∅ | next_ally_field_unit | modify_stats | ap=+1;dp=+1;hp=+1 | n_turns:1 | medium | 자신 파괴 시 다음 아군 필드 유닛에게 적용.
  - r2 | 카핀허가무 → 카핀탈리스만 : AP+1 | passive | 상성: 카핀허가무 → 카핀탈리스만 | ∅ | self | modify_stats | ap=+1 | n_turns:1 | medium | 방향성 상성 효과.
  - r3 | C+1 | passive | 상성: 카핀허가무 → 카핀탈리스만 | ∅ | self | modify_coin | C=+1 | n_turns:1 | low | C 엔진 의미 미확정.; 기간정리1210:R4
  - r4 | 카핀탈리스만 → 카핀허가무 : AP+1 | passive | 상성: 카핀탈리스만 → 카핀허가무 | ∅ | self | modify_stats | ap=+1 | n_turns:1 | medium | 방향성 상성 효과.
  - r5 | AC+2 | passive | 상성: 카핀탈리스만 → 카핀허가무 | ∅ | self | modify_coin | AC=+2 | n_turns:1 | low | AC 엔진 의미 미확정.; 기간정리1210:R4

### X07723 | 신성의전사 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 타임어택 / AP1이상으로 공격시, Turn의 1의 자리수로 상대를 공격한다. / ▶ 해당 유닛은 상성을 가지고 있습니다. / 신성의전사A → 테제 : AP+1. / 테제 → 신성의전사A : AP/HP+2.
- 특수기술: 타임어택
- 현재 줄(검토 대상):
  - r1 | AP1이상으로 공격시, Turn의 1의 자리수로 상대를 공격한다 | on_attack | AP ≥ 1 | ∅ | self | set_attack_power | 현재 Turn의 1의 자리 수 | this_attack | medium | 현재 게임 턴 수의 1의 자리 숫자로 공격.
  - r2 | 신성의전사A → 테제 : AP+1 | passive | 상성: 신성의전사A → 테제 | ∅ | self | modify_stats | ap=+1 | n_turns:1 | medium | 방향성 상성 효과.
  - r3 | 테제 → 신성의전사A : AP/HP+2 | passive | 상성: 테제 → 신성의전사A | ∅ | self | modify_stats | ap=+2;hp=+2 | n_turns:1 | medium | 방향성 상성 효과.

### X07724 | 노라이프킹 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 강한공포 : 자신보다 낮거나 같은 레벨을 공격시 AP+2. / ☆ 포춘오오라 : 아군 백필드 지형이 홀수면 포춘 오오라 보유 유닛을 제외한 아군 필드 유닛 전체 -코인을 제외한 코인 1증가, 짝수이면 코인확률 +20%. / ▶ 상성효과 : 노라이프킹 ->베리얼 : HP +2, -10%
- 특수기술: 강한공포
- 현재 줄(검토 대상):
  - r1 | 자신보다 낮거나 같은 레벨을 공격시 AP+2 | on_attack | 상대 레벨 ≤ 자신 레벨 | ∅ | self | modify_stats | ap=+2 | this_attack | medium | 자신의 AP 자체 증가.
  - r2 | 아군 백필드 지형이 홀수면 포춘 오오라 보유 유닛을 제외한 아군 필드 유닛 전체 -코인을 제외한 코인 1증가 | passive | 아군 백필드 지형 수가 홀수 | ∅ | all_allies | modify_coin | coin=+1 | while_on_field | medium | 포춘오오라 보유 유닛 자신은 제외.
  - r3 | 짝수이면 코인확률 +20% | passive | 아군 백필드 지형 수가 짝수 | ∅ | unknown | modify_coin | coin_probability=+20% | while_on_field | low | 효과 대상 범위가 원문에 명시되지 않아 unknown.
  - r4 | 노라이프킹 ->베리얼 : HP +2 | passive | 상성: 노라이프킹 → 베리얼 | ∅ | self | modify_stats | hp=+2 | n_turns:1 | medium | 방향성 상성 효과.
  - r5 | -10% | passive | 상성: 노라이프킹 → 베리얼 | ∅ | self | other | -10% | n_turns:1 | low | 감소 대상 능력치/확률 종류가 원문에 없어 미확정.

### X07726 | 칼리드 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 기선제압 : 적군이 아군보다 이하 레벨일 경우 데미지를 1 덜 받는다. / ☆ 포춘오오라 : - 아군 백필드 지형이 홀수면 포춘 오오라 보유 유닛을 제외한 아군 필드 유닛 전체 -코인을 제외한 코인 1증가, 짝수이면 코인확률 +20%.
- 특수기술: 기선제압
- 현재 줄(검토 대상):
  - r1 | 적군이 아군보다 이하 레벨일 경우 데미지를 1 덜 받는다 | on_damaged | 적군 레벨 ≤ 아군 레벨 | ∅ | self | reduce_damage_taken | 1 | this_attack | medium | 아군은 효과 보유자 측으로 해석.
  - r2 | 아군 백필드 지형이 홀수면 포춘 오오라 보유 유닛을 제외한 아군 필드 유닛 전체 -코인을 제외한 코인 1증가 | passive | 아군 백필드 지형 수가 홀수 | ∅ | all_allies | modify_coin | coin=+1 | while_on_field | medium | 포춘오오라 보유 유닛 자신은 제외.
  - r3 | 짝수이면 코인확률 +20% | passive | 아군 백필드 지형 수가 짝수 | ∅ | unknown | modify_coin | coin_probability=+20% | while_on_field | low | 효과 대상 범위가 원문에 명시되지 않아 unknown.

### X07727 | 래피드레지나 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 탈피공격 : AP 1이상 공격시, DP+1만큼 HP 증가, DP=0 (DP가 0일 경우 발동하지 않습니다). / ☆ 포춘오오라 : 아군 백필드 지형이 홀수면 포춘 오오라 보유 유닛을 제외한 아군 필드 유닛 전체 -코인을 제외한 코인 1증가, 짝수이면 코인확률 +20%.
- 특수기술: 탈피공격
- 현재 줄(검토 대상):
  - r1 | AP 1이상 공격시, DP+1만큼 HP 증가 | on_attack | AP ≥ 1; DP > 0 | ∅ | self | modify_stats | hp=+(DP+1) | this_attack | medium | 현재 DP 수치에 1을 더한 만큼 HP 증가.
  - r2 | DP=0 | on_attack | AP ≥ 1; DP > 0 | ∅ | self | set_stats | dp=0 | this_attack | high | ∅
  - r3 | 아군 백필드 지형이 홀수면 포춘 오오라 보유 유닛을 제외한 아군 필드 유닛 전체 -코인을 제외한 코인 1증가 | passive | 아군 백필드 지형 수가 홀수 | ∅ | all_allies | modify_coin | coin=+1 | while_on_field | medium | 포춘오오라 보유 유닛 자신은 제외.
  - r4 | 짝수이면 코인확률 +20% | passive | 아군 백필드 지형 수가 짝수 | ∅ | unknown | modify_coin | coin_probability=+20% | while_on_field | low | 효과 대상 범위가 원문에 명시되지 않아 unknown.

### X07728 | 아돌프 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 공격이용 : 공격시 자신의 AP수치 반만큼(올림) 적 AP를 감소시키고, 감소된 수치만큼 자신의 AP에 더한다. / ☆ 포춘오오라 : 아군 백필드 지형이 홀수면 포춘 오오라 보유 유닛을 제외한 아군 필드 유닛 전체 -코인을 제외한 코인 1증가, 짝수이면 코인확률 +20%.
- 특수기술: 공격이용
- 현재 줄(검토 대상):
  - r1 | 공격시 자신의 AP수치 반만큼(올림) 적 AP를 감소시키고 | on_attack | ∅ | ∅ | opponent | modify_stats | ap=-(자신 AP/2, 올림) | n_turns:1 | medium | 자신 AP의 절반을 올림한 값만큼 상대 AP 감소.
  - r2 | 감소된 수치만큼 자신의 AP에 더한다 | on_attack | 상대 AP 감소 후 | ∅ | self | modify_stats | ap=+(감소된 상대 AP) | this_attack | medium | 앞 동작에서 실제 감소한 AP만큼 자신 AP 증가.
  - r3 | 아군 백필드 지형이 홀수면 포춘 오오라 보유 유닛을 제외한 아군 필드 유닛 전체 -코인을 제외한 코인 1증가 | passive | 아군 백필드 지형 수가 홀수 | ∅ | all_allies | modify_coin | coin=+1 | while_on_field | medium | 포춘오오라 보유 유닛 자신은 제외.
  - r4 | 짝수이면 코인확률 +20% | passive | 아군 백필드 지형 수가 짝수 | ∅ | unknown | modify_coin | coin_probability=+20% | while_on_field | low | 효과 대상 범위가 원문에 명시되지 않아 unknown.

### X07730 | 램시우스 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 소울트렌스 : AP1이상으로 공격시, 상대 유닛의 무소울 수만큼 AP를 더해서 공격. / ☆ 포춘오오라 : 아군 백필드 지형이 홀수면 포춘 오오라 보유 유닛을 제외한 아군 필드 유닛 전체 -코인을 제외한 코인 1증가, 짝수이면 코인확률 +20%.
- 특수기술: 소울트렌스
- 현재 줄(검토 대상):
  - r1 | AP1이상으로 공격시, 상대 유닛의 무소울 수만큼 AP를 더해서 공격 | on_attack | AP ≥ 1 | ∅ | self | set_attack_power | AP+상대 유닛 무소울 수 | this_attack | medium | 상대 유닛의 무소울 수만큼 공격력에 가산.
  - r2 | 아군 백필드 지형이 홀수면 포춘 오오라 보유 유닛을 제외한 아군 필드 유닛 전체 -코인을 제외한 코인 1증가 | passive | 아군 백필드 지형 수가 홀수 | ∅ | all_allies | modify_coin | coin=+1 | while_on_field | medium | 포춘오오라 보유 유닛 자신은 제외.
  - r3 | 짝수이면 코인확률 +20% | passive | 아군 백필드 지형 수가 짝수 | ∅ | unknown | modify_coin | coin_probability=+20% | while_on_field | low | 효과 대상 범위가 원문에 명시되지 않아 unknown.

### X07731 | 섀도우드래곤 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 정령의도움 : AP 1이상 공격시, 정령중 하나를 아이템으로 장착한다. / 섀도우드래곤은 기본코스트 1의 AP증가형 섀도우펌핑 능력을 가지고 있습니다. / 용기의정령 : 0/=2/+1 기선제압 / 지혜의정령 : +1/0/+2 기술간파 / 사랑의정령 : 0/0/+3 치료능력 / - 각 정령의 특수기술 효과는 FAQ 검색을 통하여 확인하실 수 있습니다.
- 특수기술: 정령의도움/용기의정령
- 현재 줄(검토 대상):
  - r1 | AP 1이상 공격시, 정령중 하나를 아이템으로 장착한다 | on_attack | AP ≥ 1 | ∅ | self | equip_card | item=용기의정령¦지혜의정령¦사랑의정령;selection=unknown | instant | low | 세 정령 중 선택 규칙(무작위/선택)이 원문에 없어 미확정. 정령별 수치·기술은 카드 속성 설명으로 별도 동작으로 분리하지 않음.

### X07732 | 오도어 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 데스브레스 / 적1 파괴시, 아군 소각장에 파괴된 유닛의 레벨 만큼 죽음의대지 생성. / 네이밍크립트 / 자신 파괴시, 아군 소각장 카드 최대3장 소각 후 소각한 카드 이름수 합만큼 적 필드 유닛1부터 공방체 단계별 데미지. / 오도어 유닛은 새크리파이스, 유니온 상태가 무한턴 부여되어 소환됩니다. / 관련 상태는 유닛에 포함되어 있는 상태로 매턴 소울코스트시 새로 적용됩니다. / 해당 상태에 대한 자세한 설명은 FAQ를 참조 부탁 드립니다.
- 특수기술: 데스브레스/네이밍크립트
- 현재 줄(검토 대상):
  - r1 | 새크리파이스, 유니온 상태가 무한턴 부여되어 소환됩니다 | on_summon | ∅ | ∅ | self | apply_status | status=새크리파이스;status=유니온 | persistent | medium | 두 상태를 함께 소환 시 부여.
  - r2 | 매턴 소울코스트시 새로 적용됩니다 | on_soul_cost | 매턴 소울코스트 시; 해당 상태 보유 | ∅ | self | apply_status | status=새크리파이스;status=유니온 | persistent | low | FAQ 세부 효과가 제공되지 않아 상태 재적용 사실만 기록.
  - r3 | 적1 파괴시, 아군 소각장에 파괴된 유닛의 레벨 만큼 죽음의대지 생성 | on_kill | 적 필드 유닛 1 파괴 | ∅ | ally_discard_pile | create_card | card=죽음의대지;count=파괴된 유닛 레벨 | instant | medium | 파괴된 적 유닛의 레벨 수만큼 아군 소각장에 생성.
  - r4 | 자신 파괴시, 아군 소각장 카드 최대3장 소각 | on_destroy | ∅ | ∅ | ally_discard_pile | discard_card | count=up_to_3;from=아군 소각장 | instant | medium | 후속 피해 산출을 위한 선행 소각.
  - r5 | 소각한 카드 이름수 합만큼 적 필드 유닛1부터 공방체 단계별 데미지 | on_destroy | 앞 단계에서 소각한 카드의 이름 글자 수 합 | ∅ | enemy_field_unit_1 | deal_damage | damage=소각한 카드 이름 글자 수 합;order=AP→DP→HP;start=적군1 | instant | medium | 이름수는 카드 이름의 실제 글자 수. 적 필드 유닛1부터 순차 적용.

### X07733 | 베네눔 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 멀티어택 / AP1이상으로 공격시, 적 다음 유닛 HP-1. / 버닝웨이브 / 자신 파괴시, 적 필드 카드 전체 이름수 합으로 적 필드 유닛1 부터 공방체 단계별 데미지. / 베네눔 유닛은 새크리파이스, 유니온 상태가 무한턴 부여되어 소환됩니다. / 관련 상태는 유닛에 포함되어 있는 상태로 매턴 소울코스트시 새로 적용됩니다. / 해당 상태에 대한 자세한 설명은 FAQ를 참조 부탁 드립니다.
- 특수기술: 멀티어택/버닝웨이브
- 현재 줄(검토 대상):
  - r1 | 새크리파이스, 유니온 상태가 무한턴 부여되어 소환됩니다 | on_summon | ∅ | ∅ | self | apply_status | status=새크리파이스;status=유니온 | persistent | medium | 두 상태를 함께 소환 시 부여.
  - r2 | 매턴 소울코스트시 새로 적용됩니다 | on_soul_cost | 매턴 소울코스트 시; 해당 상태 보유 | ∅ | self | apply_status | status=새크리파이스;status=유니온 | persistent | low | FAQ 세부 효과가 제공되지 않아 상태 재적용 사실만 기록.
  - r3 | AP1이상으로 공격시, 적 다음 유닛 HP-1 | on_attack | AP ≥ 1 | ∅ | next_enemy_field_unit | modify_stats | hp=-1 | n_turns:1 | high | ∅
  - r4 | 자신 파괴시, 적 필드 카드 전체 이름수 합으로 적 필드 유닛1 부터 공방체 단계별 데미지 | on_destroy | ∅ | ∅ | enemy_field_unit_1 | deal_damage | damage=적 필드 카드 이름 글자 수 합;order=AP→DP→HP;start=적군1 | instant | medium | 적 필드 전체 카드 이름의 실제 글자 수 합만큼 앞쪽부터 순차 피해.

### X07734 | 니도어 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 소울트렌스 / AP1이상으로 공격시, 상대 유닛의 무소울 수만큼 AP를 더해서 공격. / 쓰나미 / 자신 파괴시, 적 필드 유닛 전체 아군 백 필드 물의근원지 카드수+1 만큼 AP/DP/HP 감소. / 니도어 유닛은 새크리파이스, 유니온 상태가 무한턴 부여되어 소환됩니다. / 관련 상태는 유닛에 포함되어 있는 상태로 매턴 소울코스트시 새로 적용됩니다. / 해당 상태에 대한 자세한 설명은 FAQ를 참조 부탁 드립니다.
- 특수기술: 소울트렌스/쓰나미
- 현재 줄(검토 대상):
  - r1 | 새크리파이스, 유니온 상태가 무한턴 부여되어 소환됩니다 | on_summon | ∅ | ∅ | self | apply_status | status=새크리파이스;status=유니온 | persistent | medium | 두 상태를 함께 소환 시 부여.
  - r2 | 매턴 소울코스트시 새로 적용됩니다 | on_soul_cost | 매턴 소울코스트 시; 해당 상태 보유 | ∅ | self | apply_status | status=새크리파이스;status=유니온 | persistent | low | FAQ 세부 효과가 제공되지 않아 상태 재적용 사실만 기록.
  - r3 | AP1이상으로 공격시, 상대 유닛의 무소울 수만큼 AP를 더해서 공격 | on_attack | AP ≥ 1 | ∅ | self | set_attack_power | AP+상대 유닛 무소울 수 | this_attack | medium | ∅
  - r4 | 자신 파괴시, 적 필드 유닛 전체 아군 백 필드 물의근원지 카드수+1 만큼 AP/DP/HP 감소 | on_destroy | ∅ | ∅ | all_enemies | modify_stats | ap=-(아군 백필드 물의근원지 카드 수+1);dp=-(아군 백필드 물의근원지 카드 수+1);hp=-(아군 백필드 물의근원지 카드 수+1) | n_turns:1 | medium | 적 필드 유닛 전체에 동일 감소량 적용.

### X07735 | 퓨엔테 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 방어이용 / AP1 이상으로 공격시 상대의 DP를 자신의 AP에 더해 HP를 직접 공격한다. / 포레스카운터 / 자신 파괴시, 적 필드 유닛 중 레벨이 아군 필드 유닛 수(자신 포함) 이하인 유닛 전체 파괴. / 퓨엔테 유닛은 새크리파이스, 유니온 상태가 무한턴 부여되어 소환됩니다. / 관련 상태는 유닛에 포함되어 있는 상태로 매턴 소울코스트시 새로 적용됩니다. / 해당 상태에 대한 자세한 설명은 FAQ를 참조 부탁 드립니다.
- 특수기술: 방어이용/포레스카운터
- 현재 줄(검토 대상):
  - r1 | 새크리파이스, 유니온 상태가 무한턴 부여되어 소환됩니다 | on_summon | ∅ | ∅ | self | apply_status | status=새크리파이스;status=유니온 | persistent | medium | 두 상태를 함께 소환 시 부여.
  - r2 | 매턴 소울코스트시 새로 적용됩니다 | on_soul_cost | 매턴 소울코스트 시; 해당 상태 보유 | ∅ | self | apply_status | status=새크리파이스;status=유니온 | persistent | low | FAQ 세부 효과가 제공되지 않아 상태 재적용 사실만 기록.
  - r3 | AP1 이상으로 공격시 상대의 DP를 자신의 AP에 더해 | on_attack | AP ≥ 1 | ∅ | self | set_attack_power | AP+상대DP | this_attack | high | ∅
  - r4 | HP를 직접 공격한다 | on_attack | AP ≥ 1 | ∅ | opponent | ignore_dp | ∅ | this_attack | high | ∅
  - r5 | 자신 파괴시, 적 필드 유닛 중 레벨이 아군 필드 유닛 수(자신 포함) 이하인 유닛 전체 파괴 | on_destroy | 적 유닛 레벨 ≤ 아군 필드 유닛 수(자신 포함) | ∅ | all_enemies | destroy | 조건을 만족하는 적 필드 유닛 전체 | instant | medium | 아군 필드 유닛 수에 자신 포함.

### X07736 | 넥스 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 기술봉쇄 / AP1 이상으로 공격시 상대의 특수기술이 일반기술로 바뀐다. / 웨폰그라비티 / 자신 파괴시, 적 필드 유닛 전체 자신의 레벨 만큼 AP/HP 감소. / 넥스 유닛은 새크리파이스, 유니온 상태가 무한턴 부여되어 소환됩니다. / 관련 상태는 유닛에 포함되어 있는 상태로 매턴 소울코스트시 새로 적용됩니다. / 해당 상태에 대한 자세한 설명은 FAQ를 참조 부탁 드립니다.
- 특수기술: 기술봉쇄/웨폰그라비티
- 현재 줄(검토 대상):
  - r1 | 새크리파이스, 유니온 상태가 무한턴 부여되어 소환됩니다 | on_summon | ∅ | ∅ | self | apply_status | status=새크리파이스;status=유니온 | persistent | medium | 두 상태를 함께 소환 시 부여.
  - r2 | 매턴 소울코스트시 새로 적용됩니다 | on_soul_cost | 매턴 소울코스트 시; 해당 상태 보유 | ∅ | self | apply_status | status=새크리파이스;status=유니온 | persistent | low | FAQ 세부 효과가 제공되지 않아 상태 재적용 사실만 기록.
  - r3 | AP1 이상으로 공격시 상대의 특수기술이 일반기술로 바뀐다 | on_attack | AP ≥ 1 | ∅ | opponent | replace_skill | skill=일반기술 | n_turns:1 | high | ∅
  - r4 | 자신 파괴시, 적 필드 유닛 전체 자신의 레벨 만큼 AP/HP 감소 | on_destroy | ∅ | ∅ | all_enemies | modify_stats | ap=-(자신 레벨);hp=-(자신 레벨) | n_turns:1 | medium | 적 필드 전체 유닛의 AP와 HP를 자신 레벨만큼 감소.
