# REVIEW_118 — 효과 27개 재검수 (X07279 ~ X07393, 종류: 유닛)

이 작업은 **이미 만들어진 효과 표를 원문과 다시 대조해 틀린 곳을 찾는 일**이다. 새로 분류하는 일이 아니다. 이전 맥락은 없다고 생각하고 아래 순서를 **번호대로** 따른다.

## 순서
1. **`data/effects/review/REVIEW_RULES.md`를 끝까지 읽는다.** 판정 기준·오류 유형·출력 형식이 거기 있다. (읽지 않고 시작하면 결과를 쓸 수 없다.)
2. **`data/effects/orders/LITE_RULES.md`를 끝까지 읽는다.** 허용 값(trigger/target/operation/duration)과 확정 규칙이 거기 있다.
3. 이 파일 아래의 ID 블록을 **위에서부터 하나씩** 읽는다. 블록마다 REVIEW_RULES 3장의 순서(원문 조각 나누기 → 조각마다 대응 줄 찾기 → 줄 점검 → 판정)를 **실제로 수행**한다. 코드·키워드 검색으로 자동 판정하지 않는다.
4. ID마다 판정 한 줄을 `data/effects/review/results/REVIEW_118_verdict.csv`에 쓴다 (OK / FIX / ASK).
5. FIX인 ID는 **그 ID의 줄 전체를 고친 버전**으로 `data/effects/review/results/REVIEW_118_fixrows.csv`에 쓴다 (12열 표준 형식, REVIEW_RULES 6장).
6. 제출 전에 REVIEW_RULES 8장의 자체 점검을 한다.
7. `data/effects/PROGRESS.md` 맨 아래에 한 줄 추가하고, 작업 브랜치 `chatgpt-workspace`에만 저장한다(`main`은 읽기 전용). 그다음 **멈추고** 보고한다. 다음 주문서는 사용자가 지시할 때만 시작한다.

- 결과 파일 1: `data/effects/review/results/REVIEW_118_verdict.csv`
- 결과 파일 2: `data/effects/review/results/REVIEW_118_fixrows.csv` (FIX가 하나도 없으면 헤더만 있는 파일)
- 보고 형식(한 줄): `REVIEW_118 완료. ID 27/27, OK a / FIX b / ASK c, 불확실: X0….`
- 이 파일에 있는 ID만 다룬다. 다른 ID·다른 파일의 내용을 가져와 섞지 않는다.

## 줄 표기법
현재 줄은 `r번호 | source_span | trigger | condition | cost | target | operation | value | duration | confidence | note` 순서다. `∅`는 빈칸이다. 원문의 `/`는 카드 위 줄바꿈 자리이므로 문장을 이어서 읽는다.

---

### X07279 | 소교 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 마일리지상점이동 / 부채춤 / 자신 파괴시, 아군 필드의 아이템 미장착인 4레벨 이하 유닛1에게 소교의춤부채를 장착시킵니다. / 상성카드 : 소교의춤부채, 대교 / 상성효과 / 대교 → 소교 : AP/HP+1, HC-1 / 소교 → 대교 : AP/HP+1, +10% / 소교의춤부채 장착시 : AP/HP+1
- 특수기술: 부채춤
- 현재 줄(검토 대상):
  - r1 | 자신 파괴시, 아군 필드의 아이템 미장착인 4레벨 이하 유닛1에게 소교의춤부채를 장착시킵니다 | on_destroy | 자신 파괴시; 대상 아이템 미장착·레벨 ≤ 4 | ∅ | ally_field_unit_1 | equip_card | card=소교의춤부채 | instant | medium | 부채춤; 아군 필드 앞쪽부터 조건에 맞는 유닛 1
  - r2 | 대교 → 소교 : AP/HP+1, HC-1 | passive | ∅ | ∅ | opponent | modify_stats | ap=+1;hp=+1 | while_on_field | medium | 대교 → 소교; HC-1 별도 행
  - r3 | HC-1 | passive | ∅ | ∅ | opponent | modify_coin | hp_coin=-1 | while_on_field | medium | HC 의미 미확정; C/AC/DC/HC=코인 계열(사용자 확인 12-10)
  - r4 | 소교 → 대교 : AP/HP+1, +10% | passive | ∅ | ∅ | self | modify_stats | ap=+1;hp=+1 | while_on_field | medium | 소교 → 대교
  - r5 | +10% | passive | ∅ | ∅ | self | other | value=+10% | while_on_field | low | 상성 부가 퍼센트 종류 미확정
  - r6 | 소교의춤부채 장착시 : AP/HP+1 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+1;hp=+1 | while_equipped | high | 장착 아이템 효과

### X07295 | 대교 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 마일리지상점이동 / 비파연주 / 자신 파괴시, 행동가능한 적군 필드의 아이템 미장착인 5레벨 이상 유닛1에게 대교의비파를 장착시킵니다. / 상성카드 : 대교의비파, 소교 / 상성효과 / 대교 → 소교 : AP/HP+1, HC-1 / 소교 → 대교 : AP/HP+1, +10% / 대교의비파 장착시 : AP/HP+1, +10%
- 특수기술: 비파연주
- 현재 줄(검토 대상):
  - r1 | 자신 파괴시, 행동가능한 적군 필드의 아이템 미장착인 5레벨 이상 유닛1에게 대교의비파를 장착시킵니다. | on_destroy | 행동 가능; 아이템 미장착; 레벨 ≥ 5 | ∅ | other | equip_card | card=대교의비파 | instant | high | 적 필드의 조건 만족 유닛 1개. 세부 선택 순서는 미기재
  - r2 | 대교 → 소교 : AP/HP+1, HC-1 | passive | 상성: 대교 → 소교 | ∅ | other | other | HC-1 | while_on_field | low | AC/DC/HC/C 의미 미확정; 원문 표기 보존
  - r3 | 소교 → 대교 : AP/HP+1 | passive | 상성: 소교 → 대교 | ∅ | other | modify_stats | ap=+1;hp=+1 | while_on_field | high | ∅
  - r4 | +10% | passive | 상성: 소교 → 대교 | ∅ | other | other | +10% | while_on_field | low | 수치의 종류·적용 대상이 원문만으로 불명확
  - r5 | 대교의비파 장착시 : AP/HP+1 | passive | 대교의춤부채 장착 | ∅ | equipped_unit | modify_stats | ap=+1;hp=+1 | while_equipped | high | 원문 카드명은 대교의춤부채로 보존

### X07305 | 슈 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 실드어택 / AP 1이상 공격시, 적 유닛과 자신의 DP수치 차이만큼 추가데미지를 준다. / 슈 유닛은 소환시 아스지어상태를 무한턴 부여하여 소환됩니다. / 아스지어상태 : 소울코스트시 코인 1개 영구히 증가(누적)
- 특수기술: 실드어택
- 현재 줄(검토 대상):
  - r1 | 실드어택 / AP 1이상 공격시, 적 유닛과 자신의 DP수치 차이만큼 추가데미지를 준다. | on_attack | AP ≥ 1 | ∅ | opponent | add_bonus_damage | 적 DP와 자신의 DP 수치 차이 | this_attack | medium | 차이의 부호·절댓값 여부는 원문만으로 확정하지 않음
  - r2 | 슈 유닛은 소환시 아스지어상태를 무한턴 부여하여 소환됩니다. | on_summon | ∅ | ∅ | self | apply_status | status=아스지어 | persistent | high | ∅
  - r3 | 아스지어상태 : 소울코스트시 코인 1개 영구히 증가(누적) | on_soul_cost | status=아스지어 | ∅ | self | modify_coin | coin=+1 | permanent | high | 누적 증가

### X07317 | 악몽의망토 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 공방체 수치나 코인에 F기호가 있는 경우는 필드 카드수에 따라 해당 수치가 결정됩니다. / 공방체 수치나 코인에 H기호가 있는 경우는 핸드 카드수에 따라 해당 수치가 결정됩니다. / 악몽의망토는 F+HC2/1/6-C1 의 코인과 수치를 가지고 있으므로, 소환시 필드 카드수가 2이고 핸드 카드수가 4라면 2+4C2/1/6-C1 의 코인을 가진 유닛으로 소환됩니다.
- 특수기술: 일반공격
- 현재 줄(검토 대상):
  - r1 | 악몽의망토는 F+HC2/1/6-C1 의 코인과 수치를 가지고 있으므로, 소환시 필드 카드수가 2이고 핸드 카드수가 4라면 2+4C2/1/6-C1 의 코인을 가진 유닛으로 소환됩니다. | passive | ∅ | ∅ | self | none | F+HC2/1/6-C1; 예시 조건에서 2+4C2/1/6-C1 | instant | low | 카드 기본 공방체·코인 수치 공식 설명이며 별도 발동 효과가 아님. 원문 수식 보존; C 표기의 세부 엔진 의미 미확정.; 기간정리1210:R4b

### X07320 | 볼케닉페어리 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 공방체 수치나 코인에 F기호가 있는 경우는 필드 카드수에 따라 해당 수치가 결정됩니다. / 볼케닉페어리는 2+FC1/0/2 의 코인을 가지고 있으므로, 소환시 필드 카드수가 2라면 2+2C1/0/2 의 코인을 가진 유닛으로 소환됩니다.
- 특수기술: 일반공격
- 현재 줄(검토 대상):
  - r1 | 볼케닉페어리는 2+FC1/0/2 의 코인을 가지고 있으므로, 소환시 필드 카드수가 2라면 2+2C1/0/2 의 코인을 가진 유닛으로 소환됩니다. | passive | ∅ | ∅ | self | none | 2+FC1/0/2; 필드 카드수 2 예시=2+2C1/0/2 | instant | low | 카드 기본 공방체·코인 수치 공식 설명이며 별도 발동 효과가 아님. 원문 수식 보존; C 표기의 세부 엔진 의미 미확정.; 기간정리1210:R4b

### X07322 | 코발트핀드 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 공방체 수치나 코인에 H기호 있는 경우 : 핸드 카드수에 따라 해당 수치 결정. / 코발트핀드는 2+C1/0/1×CH 의 코인과 수치를 가지고 있으므로, 소환시 핸드 카드수가 4라면 2+C1/0/1×C4 의 코인을 가진 유닛으로 소환됩니다.
- 특수기술: 일반공격
- 현재 줄(검토 대상):
  - r1 | 코발트핀드는 2+C1/0/1×CH 의 코인과 수치를 가지고 있으므로, 소환시 핸드 카드수가 4라면 2+C1/0/1×C4 의 코인을 가진 유닛으로 소환됩니다. | passive | ∅ | ∅ | self | none | 2+C1/0/1×CH; 예시: 2+C1/0/1×C4 | instant | low | 카드 기본 공방체·코인 수치 공식 설명이며 별도 발동 효과가 아님. 원문 수식 보존; C 표기의 세부 엔진 의미 미확정.; 기간정리1210:R4b

### X07324 | 포레스트맨 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 공방체 수치나 코인에 T기호가 있는 경우 : 소환된 턴의 일의 자리에 따라 해당 수치가 결정. / 포레스트맨은 1+TC1/1/1+C2 의 코인을 가지고 있으므로, 소환시 턴의 일의자리가 7이라면 1+7C1/1/1+C2 의 코인을 가진 유닛으로 소환됩니다.
- 특수기술: 일반공격
- 현재 줄(검토 대상):
  - r1 | 포레스트맨은 1+TC1/1/1+C2 의 코인을 가지고 있으므로, 소환시 턴의 일의자리가 7이라면 1+7C1/1/1+C2 의 코인을 가진 유닛으로 소환됩니다. | on_summon | ∅ | ∅ | self | other | 1+TC1/1/1+C2; 예시: 1+7C1/1/1+C2 | instant | low | T/C 조합의 계산 의미 미확정

### X07327 | 다이랑프로그 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 공방체 수치나 코인에 F기호 있는 경우 : 필드 카드수에 따라 수치 결정. / 공방체 수치나 코인에 B기호 있는 경우 : 백필드 지형수 일의자리에 따라 수치 결정. / 다이랑프로그는 B+2C1/1/5+FC1 의 코인을 가지고 있으므로, 소환시 필드 카드수가 2고 백필드 지형이 9라면 9+2C1/1/5+2C1 의 코인을 가진 유닛으로 소환. 백필드 지형이 10일 경우 AP=0
- 특수기술: 고백
- 현재 줄(검토 대상):
  - r1 | 다이랑프로그는 B+2C1/1/5+FC1 의 코인을 가지고 있으므로, 소환시 필드 카드수가 2고 백필드 지형이 9라면 9+2C1/1/5+2C1 의 코인을 가진 유닛으로 소환. 백필드 지형이 10일 경우 AP=0 | passive | 백필드 지형 수가 10 | ∅ | self | none | B+2C1/1/5+FC1; 예시: 9+2C1/1/5+2C1; B=10이면 AP=0 | instant | low | 카드 기본 공방체·코인 수치 공식 설명이며 별도 발동 효과가 아님. 원문 수식 보존; C 표기의 세부 엔진 의미 미확정.; 기간정리1210:R4b

### X07330 | 클라우드스웜 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 공방체 수치나 코인에 F기호 있는 경우 : 필드 카드수에 따라 해당 수치 결정. / 공방체 수치나 코인에 H기호 있는 경우 : 핸드 카드수에 따라 해당 수치 결정. / 클라우드스웜은 2×CH/1×CF/3 의 코인과 수치를 가지고 있으므로, 소환시 필드 카드수가 2이고 핸드 카드수가 4라면 2×C4/1×C2/3 의 코인을 가진 유닛으로 소환됩니다.
- 특수기술: 일반공격
- 현재 줄(검토 대상):
  - r1 | 클라우드스웜은 2×CH/1×CF/3 의 코인과 수치를 가지고 있으므로, 소환시 필드 카드수가 2이고 핸드 카드수가 4라면 2×C4/1×C2/3 의 코인을 가진 유닛으로 소환됩니다. | passive | ∅ | ∅ | self | none | 2×CH/1×CF/3; 예시: 2×C4/1×C2/3 | instant | low | 카드 기본 공방체·코인 수치 공식 설명이며 별도 발동 효과가 아님. 원문 수식 보존; C 표기의 세부 엔진 의미 미확정.; 기간정리1210:R4b

### X07338 | 모래요정 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: ☆ 상성효과 : / 모래요정N → 태세킬러N : AP+3, HP+2, 코인확률+10%, / 태세킬러N → 모래요정N : AP+3, HP+2, 코인확률+10%. / ☆ 상성카드 : 태세킬러N. / ▶ 모래요정 카드는 랭크가 있는 카드입니다. 상점의 랭크 카드 버튼을 클릭하면 해당 카드의 랭크 카드들을 확인할 수 있습니다. 랭크 카드는 부스터에서 확률적으로 제한 수량을 습득할 수 있습니다.
- 특수기술: 일반공격
- 현재 줄(검토 대상):
  - r1 | 모래요정N → 태세킬러N : AP+3, HP+2 | passive | 상성: 모래요정N → 태세킬러N | ∅ | other | modify_stats | ap=+3;hp=+2 | while_on_field | high | ∅
  - r2 | 모래요정N → 태세킬러N : AP+3, HP+2, 코인확률+10% | passive | 상성: 모래요정N → 태세킬러N | ∅ | other | modify_coin | coin_rate=+10% | while_on_field | medium | 대상은 태세킬러N
  - r3 | 태세킬러N → 모래요정N : AP+3, HP+2 | passive | 상성: 태세킬러N → 모래요정N | ∅ | other | modify_stats | ap=+3;hp=+2 | while_on_field | high | ∅
  - r4 | 태세킬러N → 모래요정N : AP+3, HP+2, 코인확률+10% | passive | 상성: 태세킬러N → 모래요정N | ∅ | other | modify_coin | coin_rate=+10% | while_on_field | medium | 대상은 모래요정N

### X07349 | 리틀아스지어 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 주문봉쇄 / AP1 이상으로 공격시 상대가 마법이면 상대는 AP,DP=0 이 된다. / 해당 유닛은 필드 소환시 코인증여상태가 3턴간 부여됩니다. / 코인증여상태 : 유닛의 코인 수가 2개 증가된다. / 상성카드 : 경배의단검 / 상성효과 : 경배의단검 장착시 HP+3, 코인확률+10%
- 특수기술: 주문봉쇄
- 현재 줄(검토 대상):
  - r1 | 주문봉쇄 / AP1 이상으로 공격시 상대가 마법이면 상대는 AP,DP=0 이 된다. | on_attack | AP ≥ 1; 상대가 마법 | ∅ | opponent | set_stats | ap=0;dp=0 | n_turns:1 | high | ∅
  - r2 | 해당 유닛은 필드 소환시 코인증여상태가 3턴간 부여됩니다. | on_summon | ∅ | ∅ | self | apply_status | status=코인증여 | n_turns:3 | high | ∅
  - r3 | 코인증여상태 : 유닛의 코인 수가 2개 증가된다. | on_status_start | status=코인증여 | ∅ | self | modify_coin | coin=+2 | n_turns:3 | medium | ∅
  - r4 | 경배의단검 장착시 HP+3 | on_equip | item=경배의단검 | ∅ | equipped_unit | modify_stats | hp=+3 | while_equipped | high | ∅
  - r5 | 코인확률+10% | on_equip | item=경배의단검 | ∅ | equipped_unit | modify_coin | coin_rate=+10% | while_equipped | medium | ∅

### X07353 | 나기니매지션 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 방어무시 : 상대의 DP를 무시하고 HP를 직접공격한다. / ☆ 상성효과 : / 나기니매지션N → 데블코볼드N : AP/DP/HP+1, AC+2, / 데블코볼드N → 나기니매지션N : AP/DP/HP+1, AC+2. / ☆ 상성카드 : 데블코볼드N. / ▶ 나기니매지션 카드는 랭크가 있는 카드입니다. 상점의 랭크 카드 버튼을 클릭하면 해당 카드의 랭크 카드들을 확인할 수 있습니다. 랭크 카드는 부스터에서 확률적으로 제한 수량을 습득할 수 있습니다.
- 특수기술: 방어무시
- 현재 줄(검토 대상):
  - r1 | 방어무시 : 상대의 DP를 무시하고 HP를 직접공격한다. | on_attack | ∅ | ∅ | opponent | ignore_dp | ∅ | this_attack | high | ∅
  - r2 | 나기니매지션N → 데블코볼드N : AP/DP/HP+1 | passive | 상성: 나기니매지션N → 데블코볼드N | ∅ | other | modify_stats | ap=+1;dp=+1;hp=+1 | while_on_field | high | ∅
  - r3 | 나기니매지션N → 데블코볼드N : AP/DP/HP+1, AC+2 | passive | 상성: 나기니매지션N → 데블코볼드N | ∅ | other | modify_coin | ap_coin=+2 | while_on_field | medium | AC/DC/HC/C 의미 미확정; 독립 행으로 보존; C/AC/DC/HC=코인 계열(사용자 확인 12-10)
  - r4 | 데블코볼드N → 나기니매지션N : AP/DP/HP+1 | passive | 상성: 데블코볼드N → 나기니매지션N | ∅ | other | modify_stats | ap=+1;dp=+1;hp=+1 | while_on_field | high | ∅
  - r5 | 데블코볼드N → 나기니매지션N : AP/DP/HP+1, AC+2 | passive | 상성: 데블코볼드N → 나기니매지션N | ∅ | other | modify_coin | ap_coin=+2 | while_on_field | medium | AC/DC/HC/C 의미 미확정; 독립 행으로 보존; C/AC/DC/HC=코인 계열(사용자 확인 12-10)

### X07355 | 나기니매지션 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 매료공격 / 공격시 상대에게 데미지를 주지 못한 경우에 상대 AP=0 / 상성효과 / 나기니매지션N → 데블코볼드N : AP/DP/HP+1, AC+2 / 데블코볼드N → 나기니매지션N : AP/DP/HP+1, AC+2
- 특수기술: 매료공격
- 현재 줄(검토 대상):
  - r1 | 매료공격 / 공격시 상대에게 데미지를 주지 못한 경우에 상대 AP=0 | on_attack | 상대에게 데미지를 주지 못함 | ∅ | opponent | set_stats | ap=0 | n_turns:1 | high | ∅
  - r2 | 나기니매지션N → 데블코볼드N : AP/DP/HP+1 | passive | 상성: 나기니매지션N → 데블코볼드N | ∅ | other | modify_stats | ap=+1;dp=+1;hp=+1 | while_on_field | high | ∅
  - r3 | 나기니매지션N → 데블코볼드N : AP/DP/HP+1, AC+2 | passive | 상성: 나기니매지션N → 데블코볼드N | ∅ | other | modify_coin | ap_coin=+2 | while_on_field | medium | AC/DC/HC/C 의미 미확정; 독립 행으로 보존; C/AC/DC/HC=코인 계열(사용자 확인 12-10)
  - r4 | 데블코볼드N → 나기니매지션N : AP/DP/HP+1 | passive | 상성: 데블코볼드N → 나기니매지션N | ∅ | other | modify_stats | ap=+1;dp=+1;hp=+1 | while_on_field | high | ∅
  - r5 | 데블코볼드N → 나기니매지션N : AP/DP/HP+1, AC+2 | passive | 상성: 데블코볼드N → 나기니매지션N | ∅ | other | modify_coin | ap_coin=+2 | while_on_field | medium | AC/DC/HC/C 의미 미확정; 독립 행으로 보존; C/AC/DC/HC=코인 계열(사용자 확인 12-10)

### X07358 | 만드라로즈 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 약화공격 : AP1 이상으로 공격시 상대는 AP-1 , DP-1. / ☆ 상성효과 : 만드라로즈N → 풀블룸만드라N : AP/HP+1, C+1, 풀블룸만드라N → 만드라로즈N : AP+2, C+1. / ☆ 상성카드 : 풀블룸만드라N. / ▶ 만드라로즈 카드는 랭크가 있는 카드입니다. 상점의 랭크 카드 버튼을 클릭하면 해당 카드의 랭크 카드들을 확인할 수 있습니다. 랭크 카드는 부스터에서 확률적으로 제한 수량을 습득할 수 있습니다.
- 특수기술: 약화공격
- 현재 줄(검토 대상):
  - r1 | 약화공격 : AP1 이상으로 공격시 상대는 AP-1 , DP-1. | on_attack | AP ≥ 1 | ∅ | opponent | modify_stats | ap=-1;dp=-1 | n_turns:1 | high | ∅
  - r2 | 만드라로즈N → 풀블룸만드라N : AP/HP+1 | passive | 상성: 만드라로즈N → 풀블룸만드라N | ∅ | other | modify_stats | ap=+1;hp=+1 | while_on_field | high | ∅
  - r3 | 만드라로즈N → 풀블룸만드라N : AP/HP+1, C+1 | passive | 상성: 만드라로즈N → 풀블룸만드라N | ∅ | other | modify_coin | coin=+1 | while_on_field | medium | C의 의미 미확정; 독립 행으로 보존; C/AC/DC/HC=코인 계열(사용자 확인 12-10)
  - r4 | 풀블룸만드라N → 만드라로즈N : AP+2 | passive | 상성: 풀블룸만드라N → 만드라로즈N | ∅ | other | modify_stats | ap=+2 | while_on_field | high | ∅
  - r5 | 풀블룸만드라N → 만드라로즈N : AP+2, C+1 | passive | 상성: 풀블룸만드라N → 만드라로즈N | ∅ | other | modify_coin | coin=+1 | while_on_field | medium | C의 의미 미확정; 독립 행으로 보존; C/AC/DC/HC=코인 계열(사용자 확인 12-10)

### X07365 | 주니어서펜트 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 돌진공격 : 상대를 공격시 자신의 AP에 DP를 더해 공격. / ☆ 상성효과 : 주니어서펜트 → 시서펜트[N] : DC+1, AP+1. / ☆ 상성카드 : 시서펜트[N].
- 특수기술: 돌진공격
- 현재 줄(검토 대상):
  - r1 | 돌진공격 : 상대를 공격시 자신의 AP에 DP를 더해 공격. | on_attack | ∅ | ∅ | self | set_attack_power | attack_power=AP+DP | this_attack | high | ∅
  - r2 | 주니어서펜트 → 시서펜트[N] : DC+1, AP+1. | passive | 상성: 주니어서펜트 → 시서펜트[N] | ∅ | other | modify_coin | dp_coin=+1 | while_on_field | medium | DC 의미 미확정; 별도 AP 행 보존; C/AC/DC/HC=코인 계열(사용자 확인 12-10)
  - r3 | AP+1 | passive | 상성: 주니어서펜트 → 시서펜트[N] | ∅ | other | modify_stats | ap=+1 | while_on_field | high | ∅

### X07368 | 미니샌드웜 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 연합공격 : AP 1이상으로 공격시, 아군 필드내 자신과 동일한 능력의 유닛수만큼 AP에추가데미지. / ☆ 상성효과 : 샌드웜[N] : AP+1, 10%. / ☆ 상성카드 : 샌드웜[N]. / ▶ 미니샌드웜 카드는 확장앨범 "샌드웜"의 재료카드 중 하나입니다.
- 특수기술: 연합공격
- 현재 줄(검토 대상):
  - r1 | 연합공격 : AP 1이상으로 공격시, 아군 필드내 자신과 동일한 능력의 유닛수만큼 AP에추가데미지. | on_attack | AP ≥ 1 | ∅ | opponent | add_bonus_damage | damage=동일 능력 아군 필드 유닛 수 | this_attack | medium | 동일 능력 유닛 수의 집계에 자기 자신을 포함하는지 미확정
  - r2 | 샌드웜[N] : AP+1, 10%. | passive | 상성: 미니샌드웜 → 샌드웜[N] | ∅ | other | modify_stats | ap=+1 | while_on_field | high | ∅
  - r3 | 10%. | passive | 상성: 미니샌드웜 → 샌드웜[N] | ∅ | other | other | 10% | while_on_field | low | 백분율의 종류·효과 대상이 원문만으로 불명확

### X07381 | 드루이드헬퍼 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 야수숙련 : AP1 이상 공격시, 공격 당한 유닛이 야수면 +2추가 데미지를 준다. / ☆ 상성효과 : 드루이드헬퍼 → 하쉬롯트N : AP+1, HP+3. / ☆ 상성카드 : 하쉬롯트N.
- 특수기술: 야수숙련
- 현재 줄(검토 대상):
  - r1 | 야수숙련 : AP1 이상 공격시, 공격 당한 유닛이 야수면 +2추가 데미지를 준다. | on_attack | AP ≥ 1; 공격 당한 유닛이 야수 | ∅ | opponent | add_bonus_damage | damage=+2 | this_attack | high | ∅
  - r2 | 드루이드헬퍼 → 하쉬롯트N : AP+1, HP+3. | passive | 상성: 드루이드헬퍼 → 하쉬롯트N | ∅ | other | modify_stats | ap=+1;hp=+3 | while_on_field | medium | ∅

### X07384 | 의문의기사단 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 공포공격 : 자신보다 낮거나 같은 레벨을 공격시 자신의 AP+1. / ☆ 상성효과 : / 의문의기사단N → 태양신의전령N : AP/DP/HP+1, C+1, / 태양신의전령N → 의문의기사단N : AP+2, C+1. / ☆ 상성카드 : 태양신의전령N. / ▶ 의문의기사단 카드는 랭크가 있는 카드입니다. 상점의 랭크 카드 버튼을 클릭하면 해당 카드의 랭크 카드들을 확인할 수 있습니다. 랭크 카드는 부스터에서 확률적으로 제한 수량을 습득할 수 있습니다.
- 특수기술: 공포공격
- 현재 줄(검토 대상):
  - r1 | 자신보다 낮거나 같은 레벨을 공격시 자신의 AP+1. | on_attack | 상대 레벨 ≤ 자신 레벨 | ∅ | self | modify_stats | ap=+1 | this_attack | medium | 공포공격; 자신의 AP 증가
  - r2 | 의문의기사단N → 태양신의전령N : AP/DP/HP+1, | passive | 상성: 의문의기사단N → 태양신의전령N | ∅ | other | modify_stats | ap=+1;dp=+1;hp=+1 | while_on_field | medium | ∅
  - r3 | C+1, | passive | 상성: 의문의기사단N → 태양신의전령N | ∅ | other | modify_coin | C=+1 | while_on_field | low | C 의미 미확정; 원문 독립 보존; 기간정리1210:R4
  - r4 | 태양신의전령N → 의문의기사단N : AP+2, | passive | 상성: 태양신의전령N → 의문의기사단N | ∅ | other | modify_stats | ap=+2 | while_on_field | medium | ∅
  - r5 | C+1. | passive | 상성: 태양신의전령N → 의문의기사단N | ∅ | other | modify_coin | C=+1 | while_on_field | low | C 의미 미확정; 원문 독립 보존; 기간정리1210:R4

### X07385 | 천상의기사 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 연속공격 / AP1 이상으로 공격시 AP 1 감소후 x2 의 AP로 공격한다. / 천상의기사 카드는 랭크가 있는 카드입니다. 상점의 랭크 카드 버튼을 클릭하면 해당 카드의 랭크 카드들을 확인할 수 있습니다. 랭크 카드는 부스터에서 확률적으로 제한 수량을 습득할 수 있습니다. / 자세한 사항은 FAQ에서 "랭크 카드 안내" 로 검색해 보세요.
- 특수기술: 연속공격
- 현재 줄(검토 대상):
  - r1 | AP 1 감소후 x2 의 AP로 공격한다. | on_attack | AP ≥ 1 | ∅ | self | set_attack_power | attack_power=(AP-1)*2 | this_attack | medium | AP 1 감소 후 2배 AP로 공격

### X07386 | 수정유니콘 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 관통공격 : AP1 이상으로 공격시 상대의 DP도 깎는다. / ☆ 상성효과 : / 수정유니콘 → 장학생안젤라 : AP+1, HP+2, AC+1, / 장학생안젤라 → 수정유니콘 : HP+3, -10%. / ☆ 상성카드 : 장학생안젤라.
- 특수기술: 관통공격
- 현재 줄(검토 대상):
  - r1 | AP1 이상으로 공격시 상대의 DP도 깎는다. | on_attack | AP ≥ 1 | ∅ | opponent | pierce_dp | ∅ | this_attack | medium | DP 감소량은 원문에 수치 없음
  - r2 | 수정유니콘 → 장학생안젤라 : AP+1, HP+2, | passive | 상성: 수정유니콘 → 장학생안젤라 | ∅ | other | modify_stats | ap=+1;hp=+2 | while_on_field | medium | ∅
  - r3 | AC+1, | passive | 상성: 수정유니콘 → 장학생안젤라 | ∅ | other | modify_coin | AC=+1 | while_on_field | low | AC 의미 미확정; 기간정리1210:R4
  - r4 | 장학생안젤라 → 수정유니콘 : HP+3, | passive | 상성: 장학생안젤라 → 수정유니콘 | ∅ | other | modify_stats | hp=+3 | while_on_field | medium | ∅
  - r5 | -10%. | passive | 상성: 장학생안젤라 → 수정유니콘 | ∅ | other | other | -10% | while_on_field | low | 백분율 종류·대상 미확정

### X07387 | 다르마라자 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 기선제압 : 적군LV이 아군 이하일 경우 데미지를 1 덜 받는다 / 필드 소환시 제물상태 3턴 보유 / 제물상태 : 아군 핸드 1번슬롯 카드 소각 후 종류별 효과 적용. 상태 해제시 해당 유닛 소멸. / 지형:제물상태+2턴, / 유닛:제물상태+2턴, AP+1(영구) / 아이템:제물상태+2턴, DP+1(영구) / 마법:제물상태+2턴, HP+1(영구) / 인첸트:제물상태+3턴 / 빈공간:제물상태-1턴
- 특수기술: 기선제압
- 현재 줄(검토 대상):
  - r1 | 지형:제물상태+2턴, | on_status_start | status=제물상태; 핸드 슬롯1 종류=지형 | ∅ | self | apply_status | status=제물상태;duration_delta=+2 | instant | medium | 현재 제물상태의 유지 턴 수 조정
  - r2 | 유닛:제물상태+2턴, | on_status_start | status=제물상태; 핸드 슬롯1 종류=유닛 | ∅ | self | apply_status | status=제물상태;duration_delta=+2 | instant | medium | 현재 제물상태의 유지 턴 수 조정
  - r3 | AP+1(영구) | on_status_start | status=제물상태; 핸드 슬롯1 종류=유닛 | ∅ | self | modify_stats | ap=+1 | permanent | medium | 제물상태의 핸드 카드 종류별 영구 능력치 증가
  - r4 | 아이템:제물상태+2턴, | on_status_start | status=제물상태; 핸드 슬롯1 종류=아이템 | ∅ | self | apply_status | status=제물상태;duration_delta=+2 | instant | medium | 현재 제물상태의 유지 턴 수 조정
  - r5 | DP+1(영구) | on_status_start | status=제물상태; 핸드 슬롯1 종류=아이템 | ∅ | self | modify_stats | dp=+1 | permanent | medium | 제물상태의 핸드 카드 종류별 영구 능력치 증가
  - r6 | 마법:제물상태+2턴, | on_status_start | status=제물상태; 핸드 슬롯1 종류=마법 | ∅ | self | apply_status | status=제물상태;duration_delta=+2 | instant | medium | 현재 제물상태의 유지 턴 수 조정
  - r7 | HP+1(영구) | on_status_start | status=제물상태; 핸드 슬롯1 종류=마법 | ∅ | self | modify_stats | hp=+1 | permanent | medium | 제물상태의 핸드 카드 종류별 영구 능력치 증가
  - r8 | 인첸트:제물상태+3턴 | on_status_start | status=제물상태; 핸드 슬롯1 종류=인첸트 | ∅ | self | apply_status | status=제물상태;duration_delta=+3 | instant | medium | 현재 제물상태의 유지 턴 수 조정
  - r9 | 빈공간:제물상태-1턴 | on_status_start | status=제물상태; 핸드 슬롯1 종류=빈공간 | ∅ | self | apply_status | status=제물상태;duration_delta=-1 | instant | medium | 현재 제물상태의 유지 턴 수 조정
  - r10 | 기선제압 : 적군LV이 아군 이하일 경우 데미지를 1 덜 받는다 | on_damaged | 적군 레벨 ≤ 아군 레벨 | ∅ | self | reduce_damage_taken | damage=-1 | this_attack | medium | 전투 중 받는 데미지 1 감소
  - r11 | 필드 소환시 제물상태 3턴 보유 | on_summon | ∅ | ∅ | self | apply_status | status=제물상태 | n_turns:3 | high | ∅
  - r12 | 아군 핸드 1번슬롯 카드 소각 후 종류별 효과 적용. | on_status_start | status=제물상태 | ∅ | ally_hand_card_one | discard_card | count=1;from=아군 핸드 1번 슬롯 | instant | medium | 종류별 효과 분기는 원문 후속 구절 참조
  - r13 | 상태 해제시 해당 유닛 소멸. | on_status_end | status=제물상태 | ∅ | self | destroy | ∅ | instant | high | ∅

### X07388 | 카오스제너럴 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 용맹공격 : 자신보다 높거나 같은 레벨을 공격시 자신의 AP+1 / 필드 소환시 제물상태 3턴 보유 / 제물상태 : 아군 핸드 1번슬롯 카드 소각 후 종류별 효과 적용. 상태 해제시 해당 유닛 소멸. / 지형:제물상태+2턴, / 유닛:제물상태+2턴, AP+1(영구) / 아이템:제물상태+2턴, DP+1(영구) / 마법:제물상태+2턴, HP+1(영구) / 인첸트:제물상태+3턴 / 빈공간:제물상태-1턴
- 특수기술: 용맹공격
- 현재 줄(검토 대상):
  - r1 | 지형:제물상태+2턴, | on_status_start | status=제물상태; 핸드 슬롯1 종류=지형 | ∅ | self | apply_status | status=제물상태;duration_delta=+2 | instant | medium | 현재 제물상태의 유지 턴 수 조정
  - r2 | 유닛:제물상태+2턴, | on_status_start | status=제물상태; 핸드 슬롯1 종류=유닛 | ∅ | self | apply_status | status=제물상태;duration_delta=+2 | instant | medium | 현재 제물상태의 유지 턴 수 조정
  - r3 | AP+1(영구) | on_status_start | status=제물상태; 핸드 슬롯1 종류=유닛 | ∅ | self | modify_stats | ap=+1 | permanent | medium | 제물상태의 핸드 카드 종류별 영구 능력치 증가
  - r4 | 아이템:제물상태+2턴, | on_status_start | status=제물상태; 핸드 슬롯1 종류=아이템 | ∅ | self | apply_status | status=제물상태;duration_delta=+2 | instant | medium | 현재 제물상태의 유지 턴 수 조정
  - r5 | DP+1(영구) | on_status_start | status=제물상태; 핸드 슬롯1 종류=아이템 | ∅ | self | modify_stats | dp=+1 | permanent | medium | 제물상태의 핸드 카드 종류별 영구 능력치 증가
  - r6 | 마법:제물상태+2턴, | on_status_start | status=제물상태; 핸드 슬롯1 종류=마법 | ∅ | self | apply_status | status=제물상태;duration_delta=+2 | instant | medium | 현재 제물상태의 유지 턴 수 조정
  - r7 | HP+1(영구) | on_status_start | status=제물상태; 핸드 슬롯1 종류=마법 | ∅ | self | modify_stats | hp=+1 | permanent | medium | 제물상태의 핸드 카드 종류별 영구 능력치 증가
  - r8 | 인첸트:제물상태+3턴 | on_status_start | status=제물상태; 핸드 슬롯1 종류=인첸트 | ∅ | self | apply_status | status=제물상태;duration_delta=+3 | instant | medium | 현재 제물상태의 유지 턴 수 조정
  - r9 | 빈공간:제물상태-1턴 | on_status_start | status=제물상태; 핸드 슬롯1 종류=빈공간 | ∅ | self | apply_status | status=제물상태;duration_delta=-1 | instant | medium | 현재 제물상태의 유지 턴 수 조정
  - r10 | 자신보다 높거나 같은 레벨을 공격시 자신의 AP+1 | on_attack | 상대 레벨 ≥ 자신 레벨 | ∅ | opponent | add_bonus_damage | damage=+1 | this_attack | high | 사용자 확정: 용맹공격은 AP 자체 변경이 아닌 추가 데미지
  - r11 | 필드 소환시 제물상태 3턴 보유 | on_summon | ∅ | ∅ | self | apply_status | status=제물상태 | n_turns:3 | high | ∅
  - r12 | 아군 핸드 1번슬롯 카드 소각 후 종류별 효과 적용. | on_status_start | status=제물상태 | ∅ | ally_hand_card_one | discard_card | count=1;from=아군 핸드 1번 슬롯 | instant | medium | 종류별 효과 분기는 원문 후속 구절 참조
  - r13 | 상태 해제시 해당 유닛 소멸. | on_status_end | status=제물상태 | ∅ | self | destroy | ∅ | instant | high | ∅

### X07389 | 소울메이즈 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 공격이용 : 자신의 AP수치 반만큼(올림) 적 AP 감소 후 AP 증가 / 필드 소환시 제물상태 3턴 보유 / 제물상태 : 아군 핸드 1번슬롯 카드 소각 후 종류별 효과 적용. 상태 해제시 해당 유닛 소멸. / 지형:제물상태+2턴, / 유닛:제물상태+2턴, AP+1(영구) / 아이템:제물상태+2턴, DP+1(영구) / 마법:제물상태+2턴, HP+1(영구) / 인첸트:제물상태+3턴 / 빈공간:제물상태-1턴
- 특수기술: 공격이용
- 현재 줄(검토 대상):
  - r1 | 지형:제물상태+2턴, | on_status_start | status=제물상태; 핸드 슬롯1 종류=지형 | ∅ | self | apply_status | status=제물상태;duration_delta=+2 | instant | medium | 현재 제물상태의 유지 턴 수 조정
  - r2 | 유닛:제물상태+2턴, | on_status_start | status=제물상태; 핸드 슬롯1 종류=유닛 | ∅ | self | apply_status | status=제물상태;duration_delta=+2 | instant | medium | 현재 제물상태의 유지 턴 수 조정
  - r3 | AP+1(영구) | on_status_start | status=제물상태; 핸드 슬롯1 종류=유닛 | ∅ | self | modify_stats | ap=+1 | permanent | medium | 제물상태의 핸드 카드 종류별 영구 능력치 증가
  - r4 | 아이템:제물상태+2턴, | on_status_start | status=제물상태; 핸드 슬롯1 종류=아이템 | ∅ | self | apply_status | status=제물상태;duration_delta=+2 | instant | medium | 현재 제물상태의 유지 턴 수 조정
  - r5 | DP+1(영구) | on_status_start | status=제물상태; 핸드 슬롯1 종류=아이템 | ∅ | self | modify_stats | dp=+1 | permanent | medium | 제물상태의 핸드 카드 종류별 영구 능력치 증가
  - r6 | 마법:제물상태+2턴, | on_status_start | status=제물상태; 핸드 슬롯1 종류=마법 | ∅ | self | apply_status | status=제물상태;duration_delta=+2 | instant | medium | 현재 제물상태의 유지 턴 수 조정
  - r7 | HP+1(영구) | on_status_start | status=제물상태; 핸드 슬롯1 종류=마법 | ∅ | self | modify_stats | hp=+1 | permanent | medium | 제물상태의 핸드 카드 종류별 영구 능력치 증가
  - r8 | 인첸트:제물상태+3턴 | on_status_start | status=제물상태; 핸드 슬롯1 종류=인첸트 | ∅ | self | apply_status | status=제물상태;duration_delta=+3 | instant | medium | 현재 제물상태의 유지 턴 수 조정
  - r9 | 빈공간:제물상태-1턴 | on_status_start | status=제물상태; 핸드 슬롯1 종류=빈공간 | ∅ | self | apply_status | status=제물상태;duration_delta=-1 | instant | medium | 현재 제물상태의 유지 턴 수 조정
  - r10 | 자신의 AP수치 반만큼(올림) 적 AP 감소 | on_attack | ∅ | ∅ | opponent | modify_stats | ap=-(자신 AP/2, 올림) | n_turns:1 | medium | 적 AP 감소량은 자기 AP 절반 올림
  - r11 | 후 AP 증가 | on_attack | ∅ | ∅ | self | unknown | ∅ | this_attack | low | 원문은 '후 AP 증가'로만 기재되어 증가량 미확정
  - r12 | 필드 소환시 제물상태 3턴 보유 | on_summon | ∅ | ∅ | self | apply_status | status=제물상태 | n_turns:3 | high | ∅

### X07390 | 가이아 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 탈피공격 : AP 1이상 공격시, 자신 DP=0, 감소된 DP+1만큼 HP증가 / 필드 소환시 제물상태 3턴 보유 / 제물상태 - 아군 핸드 1번슬롯 카드 소각 후 종류별 효과 적용. 상태 해제시 해당 유닛 소멸. / 지형:제물상태+2턴, / 유닛:제물상태+2턴, AP+1(영구) / 아이템:제물상태+2턴, DP+1(영구) / 마법:제물상태+2턴, HP+1(영구) / 인첸트:제물상태+3턴 / 빈공간:제물상태-1턴
- 특수기술: 탈피공격
- 현재 줄(검토 대상):
  - r1 | 지형:제물상태+2턴, | on_status_start | status=제물상태; 핸드 슬롯1 종류=지형 | ∅ | self | apply_status | status=제물상태;duration_delta=+2 | instant | medium | 현재 제물상태의 유지 턴 수 조정
  - r2 | 유닛:제물상태+2턴, | on_status_start | status=제물상태; 핸드 슬롯1 종류=유닛 | ∅ | self | apply_status | status=제물상태;duration_delta=+2 | instant | medium | 현재 제물상태의 유지 턴 수 조정
  - r3 | AP+1(영구) | on_status_start | status=제물상태; 핸드 슬롯1 종류=유닛 | ∅ | self | modify_stats | ap=+1 | permanent | medium | 제물상태의 핸드 카드 종류별 영구 능력치 증가
  - r4 | 아이템:제물상태+2턴, | on_status_start | status=제물상태; 핸드 슬롯1 종류=아이템 | ∅ | self | apply_status | status=제물상태;duration_delta=+2 | instant | medium | 현재 제물상태의 유지 턴 수 조정
  - r5 | DP+1(영구) | on_status_start | status=제물상태; 핸드 슬롯1 종류=아이템 | ∅ | self | modify_stats | dp=+1 | permanent | medium | 제물상태의 핸드 카드 종류별 영구 능력치 증가
  - r6 | 마법:제물상태+2턴, | on_status_start | status=제물상태; 핸드 슬롯1 종류=마법 | ∅ | self | apply_status | status=제물상태;duration_delta=+2 | instant | medium | 현재 제물상태의 유지 턴 수 조정
  - r7 | HP+1(영구) | on_status_start | status=제물상태; 핸드 슬롯1 종류=마법 | ∅ | self | modify_stats | hp=+1 | permanent | medium | 제물상태의 핸드 카드 종류별 영구 능력치 증가
  - r8 | 인첸트:제물상태+3턴 | on_status_start | status=제물상태; 핸드 슬롯1 종류=인첸트 | ∅ | self | apply_status | status=제물상태;duration_delta=+3 | instant | medium | 현재 제물상태의 유지 턴 수 조정
  - r9 | 빈공간:제물상태-1턴 | on_status_start | status=제물상태; 핸드 슬롯1 종류=빈공간 | ∅ | self | apply_status | status=제물상태;duration_delta=-1 | instant | medium | 현재 제물상태의 유지 턴 수 조정
  - r10 | 자신 DP=0 | on_attack | AP ≥ 1 | ∅ | self | set_stats | dp=0 | this_attack | high | ∅
  - r11 | 감소된 DP+1만큼 HP증가 | on_attack | AP ≥ 1 | ∅ | self | modify_stats | hp=+(감소된 DP+1) | this_attack | medium | DP 감소량을 기준으로 HP 증가
  - r12 | 필드 소환시 제물상태 3턴 보유 | on_summon | ∅ | ∅ | self | apply_status | status=제물상태 | n_turns:3 | high | ∅

### X07391 | 파소에 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 투척공격 : 적 1파괴시, 적 필드 행동가능 다음 유닛 AP/DP/HP -1 / 필드 소환시 제물상태 3턴 보유 / 제물상태 - 아군 핸드 1번슬롯 카드 소각 후 종류별 효과 적용. 상태 해제시 해당 유닛 소멸. / 지형:제물상태+2턴, / 유닛:제물상태+2턴, AP+1(영구) / 아이템:제물상태+2턴, DP+1(영구) / 마법:제물상태+2턴, HP+1(영구) / 인첸트:제물상태+3턴 / 빈공간:제물상태-1턴
- 특수기술: 투척공격
- 현재 줄(검토 대상):
  - r1 | 지형:제물상태+2턴, | on_status_start | status=제물상태; 핸드 슬롯1 종류=지형 | ∅ | self | apply_status | status=제물상태;duration_delta=+2 | instant | medium | 현재 제물상태의 유지 턴 수 조정
  - r2 | 유닛:제물상태+2턴, | on_status_start | status=제물상태; 핸드 슬롯1 종류=유닛 | ∅ | self | apply_status | status=제물상태;duration_delta=+2 | instant | medium | 현재 제물상태의 유지 턴 수 조정
  - r3 | AP+1(영구) | on_status_start | status=제물상태; 핸드 슬롯1 종류=유닛 | ∅ | self | modify_stats | ap=+1 | permanent | medium | 제물상태의 핸드 카드 종류별 영구 능력치 증가
  - r4 | 아이템:제물상태+2턴, | on_status_start | status=제물상태; 핸드 슬롯1 종류=아이템 | ∅ | self | apply_status | status=제물상태;duration_delta=+2 | instant | medium | 현재 제물상태의 유지 턴 수 조정
  - r5 | DP+1(영구) | on_status_start | status=제물상태; 핸드 슬롯1 종류=아이템 | ∅ | self | modify_stats | dp=+1 | permanent | medium | 제물상태의 핸드 카드 종류별 영구 능력치 증가
  - r6 | 마법:제물상태+2턴, | on_status_start | status=제물상태; 핸드 슬롯1 종류=마법 | ∅ | self | apply_status | status=제물상태;duration_delta=+2 | instant | medium | 현재 제물상태의 유지 턴 수 조정
  - r7 | HP+1(영구) | on_status_start | status=제물상태; 핸드 슬롯1 종류=마법 | ∅ | self | modify_stats | hp=+1 | permanent | medium | 제물상태의 핸드 카드 종류별 영구 능력치 증가
  - r8 | 인첸트:제물상태+3턴 | on_status_start | status=제물상태; 핸드 슬롯1 종류=인첸트 | ∅ | self | apply_status | status=제물상태;duration_delta=+3 | instant | medium | 현재 제물상태의 유지 턴 수 조정
  - r9 | 빈공간:제물상태-1턴 | on_status_start | status=제물상태; 핸드 슬롯1 종류=빈공간 | ∅ | self | apply_status | status=제물상태;duration_delta=-1 | instant | medium | 현재 제물상태의 유지 턴 수 조정
  - r10 | 적 1파괴시, 적 필드 행동가능 다음 유닛 AP/DP/HP -1 | on_kill | 적 1 파괴; 다음 적 유닛이 행동 가능 | ∅ | next_enemy_field_unit | modify_stats | ap=-1;dp=-1;hp=-1 | n_turns:1 | high | ∅
  - r11 | 필드 소환시 제물상태 3턴 보유 | on_summon | ∅ | ∅ | self | apply_status | status=제물상태 | n_turns:3 | high | ∅

### X07392 | 사라센 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 예측공격 : AP 1이상 공격시, 자신과 적 AP 홀짝 같으면 적 AP=0 / 필드 소환시 제물상태 3턴 보유 / 제물상태 - 아군 핸드 1번슬롯 카드 소각 후 종류별 효과 적용. 상태 해제시 해당 유닛 소멸. / 지형:제물상태+2턴, / 유닛:제물상태+2턴, AP+1(영구) / 아이템:제물상태+2턴, DP+1(영구) / 마법:제물상태+2턴, HP+1(영구) / 인첸트:제물상태+3턴 / 빈공간:제물상태-1턴
- 특수기술: 예측공격
- 현재 줄(검토 대상):
  - r1 | 지형:제물상태+2턴, | on_status_start | status=제물상태; 핸드 슬롯1 종류=지형 | ∅ | self | apply_status | status=제물상태;duration_delta=+2 | instant | medium | 현재 제물상태의 유지 턴 수 조정
  - r2 | 유닛:제물상태+2턴, | on_status_start | status=제물상태; 핸드 슬롯1 종류=유닛 | ∅ | self | apply_status | status=제물상태;duration_delta=+2 | instant | medium | 현재 제물상태의 유지 턴 수 조정
  - r3 | AP+1(영구) | on_status_start | status=제물상태; 핸드 슬롯1 종류=유닛 | ∅ | self | modify_stats | ap=+1 | permanent | medium | 제물상태의 핸드 카드 종류별 영구 능력치 증가
  - r4 | 아이템:제물상태+2턴, | on_status_start | status=제물상태; 핸드 슬롯1 종류=아이템 | ∅ | self | apply_status | status=제물상태;duration_delta=+2 | instant | medium | 현재 제물상태의 유지 턴 수 조정
  - r5 | DP+1(영구) | on_status_start | status=제물상태; 핸드 슬롯1 종류=아이템 | ∅ | self | modify_stats | dp=+1 | permanent | medium | 제물상태의 핸드 카드 종류별 영구 능력치 증가
  - r6 | 마법:제물상태+2턴, | on_status_start | status=제물상태; 핸드 슬롯1 종류=마법 | ∅ | self | apply_status | status=제물상태;duration_delta=+2 | instant | medium | 현재 제물상태의 유지 턴 수 조정
  - r7 | HP+1(영구) | on_status_start | status=제물상태; 핸드 슬롯1 종류=마법 | ∅ | self | modify_stats | hp=+1 | permanent | medium | 제물상태의 핸드 카드 종류별 영구 능력치 증가
  - r8 | 인첸트:제물상태+3턴 | on_status_start | status=제물상태; 핸드 슬롯1 종류=인첸트 | ∅ | self | apply_status | status=제물상태;duration_delta=+3 | instant | medium | 현재 제물상태의 유지 턴 수 조정
  - r9 | 빈공간:제물상태-1턴 | on_status_start | status=제물상태; 핸드 슬롯1 종류=빈공간 | ∅ | self | apply_status | status=제물상태;duration_delta=-1 | instant | medium | 현재 제물상태의 유지 턴 수 조정
  - r10 | AP 1이상 공격시, 자신과 적 AP 홀짝 같으면 적 AP=0 | on_attack | AP ≥ 1; 자신과 적 AP의 홀짝이 같음 | ∅ | opponent | set_stats | ap=0 | n_turns:1 | high | ∅
  - r11 | 필드 소환시 제물상태 3턴 보유 | on_summon | ∅ | ∅ | self | apply_status | status=제물상태 | n_turns:3 | high | ∅

### X07393 | 포 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 분기공격 : AP1이상 공격시, 상대 유닛 DP1이상이면, AP+2/HP+1. / 필드 소환시 제물상태 3턴 보유 / 제물상태 - 아군 핸드 1번슬롯 카드 소각 후 종류별 효과 적용. 상태 해제시 해당 유닛 소멸. / 지형:제물상태+2턴, / 유닛:제물상태+2턴, AP+1(영구) / 아이템:제물상태+2턴, DP+1(영구) / 마법:제물상태+2턴, HP+1(영구) / 인첸트:제물상태+3턴 / 빈공간:제물상태-1턴
- 특수기술: 분기공격
- 현재 줄(검토 대상):
  - r1 | 지형:제물상태+2턴, | on_status_start | status=제물상태; 핸드 슬롯1 종류=지형 | ∅ | self | apply_status | status=제물상태;duration_delta=+2 | instant | medium | 현재 제물상태의 유지 턴 수 조정
  - r2 | 유닛:제물상태+2턴, | on_status_start | status=제물상태; 핸드 슬롯1 종류=유닛 | ∅ | self | apply_status | status=제물상태;duration_delta=+2 | instant | medium | 현재 제물상태의 유지 턴 수 조정
  - r3 | AP+1(영구) | on_status_start | status=제물상태; 핸드 슬롯1 종류=유닛 | ∅ | self | modify_stats | ap=+1 | permanent | medium | 제물상태의 핸드 카드 종류별 영구 능력치 증가
  - r4 | 아이템:제물상태+2턴, | on_status_start | status=제물상태; 핸드 슬롯1 종류=아이템 | ∅ | self | apply_status | status=제물상태;duration_delta=+2 | instant | medium | 현재 제물상태의 유지 턴 수 조정
  - r5 | DP+1(영구) | on_status_start | status=제물상태; 핸드 슬롯1 종류=아이템 | ∅ | self | modify_stats | dp=+1 | permanent | medium | 제물상태의 핸드 카드 종류별 영구 능력치 증가
  - r6 | 마법:제물상태+2턴, | on_status_start | status=제물상태; 핸드 슬롯1 종류=마법 | ∅ | self | apply_status | status=제물상태;duration_delta=+2 | instant | medium | 현재 제물상태의 유지 턴 수 조정
  - r7 | HP+1(영구) | on_status_start | status=제물상태; 핸드 슬롯1 종류=마법 | ∅ | self | modify_stats | hp=+1 | permanent | medium | 제물상태의 핸드 카드 종류별 영구 능력치 증가
  - r8 | 인첸트:제물상태+3턴 | on_status_start | status=제물상태; 핸드 슬롯1 종류=인첸트 | ∅ | self | apply_status | status=제물상태;duration_delta=+3 | instant | medium | 현재 제물상태의 유지 턴 수 조정
  - r9 | 빈공간:제물상태-1턴 | on_status_start | status=제물상태; 핸드 슬롯1 종류=빈공간 | ∅ | self | apply_status | status=제물상태;duration_delta=-1 | instant | medium | 현재 제물상태의 유지 턴 수 조정
  - r10 | AP1이상 공격시, 상대 유닛 DP1이상이면, AP+2/HP+1. | on_attack | AP ≥ 1; 상대 DP ≥ 1 | ∅ | self | modify_stats | ap=+2;hp=+1 | this_attack | medium | 공격 중 자기 능력치 변화
  - r11 | 필드 소환시 제물상태 3턴 보유 | on_summon | ∅ | ∅ | self | apply_status | status=제물상태 | n_turns:3 | high | ∅
