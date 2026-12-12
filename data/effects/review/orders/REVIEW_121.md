# REVIEW_121 — 효과 27개 재검수 (X07506 ~ X07595, 종류: 유닛)

이 작업은 **이미 만들어진 효과 표를 원문과 다시 대조해 틀린 곳을 찾는 일**이다. 새로 분류하는 일이 아니다. 이전 맥락은 없다고 생각하고 아래 순서를 **번호대로** 따른다.

## 순서
1. **`data/effects/review/REVIEW_RULES.md`를 끝까지 읽는다.** 판정 기준·오류 유형·출력 형식이 거기 있다. (읽지 않고 시작하면 결과를 쓸 수 없다.)
2. **`data/effects/orders/LITE_RULES.md`를 끝까지 읽는다.** 허용 값(trigger/target/operation/duration)과 확정 규칙이 거기 있다.
3. 이 파일 아래의 ID 블록을 **위에서부터 하나씩** 읽는다. 블록마다 REVIEW_RULES 3장의 순서(원문 조각 나누기 → 조각마다 대응 줄 찾기 → 줄 점검 → 판정)를 **실제로 수행**한다. 코드·키워드 검색으로 자동 판정하지 않는다.
4. ID마다 판정 한 줄을 `data/effects/review/results/REVIEW_121_verdict.csv`에 쓴다 (OK / FIX / ASK).
5. FIX인 ID는 **그 ID의 줄 전체를 고친 버전**으로 `data/effects/review/results/REVIEW_121_fixrows.csv`에 쓴다 (12열 표준 형식, REVIEW_RULES 6장).
6. 제출 전에 REVIEW_RULES 8장의 자체 점검을 한다.
7. `data/effects/PROGRESS.md` 맨 아래에 한 줄 추가하고, 작업 브랜치 `chatgpt-workspace`에만 저장한다(`main`은 읽기 전용). 그다음 **멈추고** 보고한다. 다음 주문서는 사용자가 지시할 때만 시작한다.

- 결과 파일 1: `data/effects/review/results/REVIEW_121_verdict.csv`
- 결과 파일 2: `data/effects/review/results/REVIEW_121_fixrows.csv` (FIX가 하나도 없으면 헤더만 있는 파일)
- 보고 형식(한 줄): `REVIEW_121 완료. ID 27/27, OK a / FIX b / ASK c, 불확실: X0….`
- 이 파일에 있는 ID만 다룬다. 다른 ID·다른 파일의 내용을 가져와 섞지 않는다.

## 줄 표기법
현재 줄은 `r번호 | source_span | trigger | condition | cost | target | operation | value | duration | confidence | note` 순서다. `∅`는 빈칸이다. 원문의 `/`는 카드 위 줄바꿈 자리이므로 문장을 이어서 읽는다.

---

### X07506 | 래빗시프 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 솔생성 / AP1 이상으로 공격시 자신의 속성 소울 1개를 다음턴에 추가한다. / ▶ 해당 유닛은 소환 시, 포비든소울 상태가 무한턴 부여되어 소환됩니다. / ★ 포비든소울 상태 : 아군 생성 유소울이 상태 부여된 유닛과 동일 속성 유소울만 생성하지 않을 경우, 상태 부여된 유닛의 능력을 제거한다. / ☆ 상성카드 : 래빗워리어, 폭스정찰병, 나무가면, 가시풀. / ☆ 상성효과 : / 래빗워리어 → 래빗시프 : AP+1, HP+2, -10%, / 래빗시프 → 래빗워리어 : AP/DP+1. C+1, / 폭스정찰병 → 래빗시프 : AP+3, HP+1, -10% / 나무가면 장착시 : AP/HP+2, / 가시풀 장착시 : HP+3, AC-1. / 2차 강화 유닛 특징 / 2차 강화 카드가 필드에 있으면 다음턴 부터 일반지형과 같이 무소울1 유소울1을 생성합니다.(지형과 같은 기능)
- 특수기술: 솔생성
- 현재 줄(검토 대상):
  - r1 | AP1 이상으로 공격시 자신의 속성 소울 1개를 다음턴에 추가한다. | on_attack | AP ≥ 1 | ∅ | own_player | generate_soul | 자신 속성 유소울 +1; when=next_turn | instant | medium | 다음 턴 생성
  - r2 | 해당 유닛은 소환 시, 포비든소울 상태가 무한턴 부여되어 소환됩니다. | on_summon | ∅ | ∅ | self | apply_status | status=포비든소울 | persistent | high | ∅
  - r3 | 아군 생성 유소울이 상태 부여된 유닛과 동일 속성 유소울만 생성하지 않을 경우, 상태 부여된 유닛의 능력을 제거한다. | on_soul_cost | 생성 유소울이 상태 유닛과 동일 속성이 아닌 경우 | ∅ | self | remove_ability | all | while_on_field | medium | ∅
  - r4 | 2차 강화 카드가 필드에 있으면 다음턴 부터 일반지형과 같이 무소울1 유소울1을 생성합니다.(지형과 같은 기능) | turn_start | 2차 강화 카드가 필드에 있음 | ∅ | own_player | generate_soul | 무소울 +1; 유소울 +1 | while_on_field | medium | ∅
  - r5 | 래빗워리어 → 래빗시프 : AP+1, HP+2 | passive | 상성 카드=래빗워리어 | ∅ | self | modify_stats | ap=+1;hp=+2 | while_on_field | medium | 상성 부가 수치
  - r6 | 래빗워리어 → 래빗시프 : AP+1, HP+2, -10% | passive | 상성 카드=래빗워리어 | ∅ | self | modify_coin | coin_rate=-10% | while_on_field | medium | AC/DC/HC/C 약어의 세부 엔진 의미는 미확정; 원문 표기 보존
  - r7 | 래빗시프 → 래빗워리어 : AP/DP+1 | passive | 상성 카드=래빗워리어 | ∅ | self | modify_stats | ap=+1;dp=+1 | while_on_field | medium | 상성 부가 수치
  - r8 | 래빗시프 → 래빗워리어 : AP/DP+1. C+1 | passive | 상성 카드=래빗워리어 | ∅ | self | other | C+1 | while_on_field | low | AC/DC/HC/C의 의미·적용 대상·계산 방식 미확정; 원문 표기 보존 (사용자 확정 규칙)
  - r9 | 폭스정찰병 → 래빗시프 : AP+3, HP+1 | passive | 상성 카드=폭스정찰병 | ∅ | self | modify_stats | ap=+3;hp=+1 | while_on_field | medium | 상성 부가 수치
  - r10 | 폭스정찰병 → 래빗시프 : AP+3, HP+1, -10% | passive | 상성 카드=폭스정찰병 | ∅ | self | modify_coin | coin_rate=-10% | while_on_field | medium | AC/DC/HC/C 약어의 세부 엔진 의미는 미확정; 원문 표기 보존
  - r11 | 나무가면 장착시 : AP/HP+2 | passive | 아이템=나무가면 | ∅ | equipped_unit | modify_stats | ap=+2;hp=+2 | while_equipped | medium | 상성 부가 수치
  - r12 | 가시풀 장착시 : HP+3 | passive | 아이템=가시풀 | ∅ | equipped_unit | modify_stats | hp=+3 | while_equipped | medium | 상성 부가 수치
  - r13 | 가시풀 장착시 : HP+3, AC-1 | passive | 아이템=가시풀 | ∅ | equipped_unit | other | AC-1 | while_equipped | low | AC/DC/HC/C의 의미·적용 대상·계산 방식 미확정; 원문 표기 보존 (사용자 확정 규칙)

### X07510 | 불사의에브릭 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 치명공격 : AP1 이상으로 공격시 상대의 HP=1. / ☆ 상성효과 : / 반 → 불사의에브릭 : AP+2, HP+1, AC+1, / 불사의에브릭 → 반 : HP+2, HC-2, / 뱀파이어캣 → 불사의에브릭 : AP+3, HC-1, / 이블바이블 장착시 : AP/HP+2, / 저주받은피 장착시 : AP+1, HP+2, HC-1. / ▶ 1차 강화 유닛 특징 / 1차 강화 카드는 핸드에서 소각장으로 버릴 경우 사용가능한 무소울 1을 생성합니다.
- 특수기술: 치명공격
- 현재 줄(검토 대상):
  - r1 | AP1 이상으로 공격시 상대의 HP=1. | on_attack | AP ≥ 1 | ∅ | opponent | set_stats | hp=1 | n_turns:1 | high | ∅
  - r2 | 반 → 불사의에브릭 : AP+2, HP+1 | passive | 상성 카드=반 | ∅ | self | modify_stats | ap=+2;hp=+1 | while_on_field | medium | 상성 부가 수치
  - r3 | 반 → 불사의에브릭 : AP+2, HP+1, AC+1 | passive | 상성 카드=반 | ∅ | self | other | AC+1 | while_on_field | low | AC/DC/HC/C의 의미·적용 대상·계산 방식 미확정; 원문 표기 보존 (사용자 확정 규칙)
  - r4 | 불사의에브릭 → 반 : HP+2 | passive | 상성 카드=반 | ∅ | self | modify_stats | hp=+2 | while_on_field | medium | 상성 부가 수치
  - r5 | 불사의에브릭 → 반 : HP+2, HC-2 | passive | 상성 카드=반 | ∅ | self | other | HC-2 | while_on_field | low | AC/DC/HC/C의 의미·적용 대상·계산 방식 미확정; 원문 표기 보존 (사용자 확정 규칙)
  - r6 | 뱀파이어캣 → 불사의에브릭 : AP+3 | passive | 상성 카드=뱀파이어캣 | ∅ | self | modify_stats | ap=+3 | while_on_field | medium | 상성 부가 수치
  - r7 | 뱀파이어캣 → 불사의에브릭 : AP+3, HC-1 | passive | 상성 카드=뱀파이어캣 | ∅ | self | other | HC-1 | while_on_field | low | AC/DC/HC/C의 의미·적용 대상·계산 방식 미확정; 원문 표기 보존 (사용자 확정 규칙)
  - r8 | 이블바이블 장착시 : AP/HP+2 | passive | 아이템=이블바이블 | ∅ | equipped_unit | modify_stats | ap=+2;hp=+2 | while_equipped | medium | 상성 부가 수치
  - r9 | 저주받은피 장착시 : AP+1, HP+2 | passive | 아이템=저주받은피 | ∅ | equipped_unit | modify_stats | ap=+1;hp=+2 | while_equipped | medium | 상성 부가 수치
  - r10 | 저주받은피 장착시 : AP+1, HP+2, HC-1 | passive | 아이템=저주받은피 | ∅ | equipped_unit | other | HC-1 | while_equipped | low | AC/DC/HC/C의 의미·적용 대상·계산 방식 미확정; 원문 표기 보존 (사용자 확정 규칙)
  - r11 | 1차 강화 카드는 핸드에서 소각장으로 버릴 경우 사용가능한 무소울 1을 생성합니다. | on_discard | 핸드에서 소각장으로 버림 | ∅ | own_player | generate_soul | 무소울=+1 | instant | high | 1차 강화 유닛 공통 규칙

### X07511 | 불지옥의천사 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 컨슘 : Lv2 이하의 적 파괴시, 상대 유닛 HP 흡수. / ☆ 상성효과 : / 디엠시카 → 불지옥의천사 : AP+2, HP+1, DC-1, / 불지옥의천사 → 디엠시카 : AP/DP+1, AC+1, / 지옥의전령 → 불지옥의천사 : AP/HP+2, DC-1, / 악마의날개 장착시 : DP/HP+1, AC+2, / 파이어티아라 장착시 : DP/HP+1 HC+2. / ▶ 1차 강화 유닛 특징 / 1차 강화 카드는 핸드에서 소각장으로 버릴 경우 사용가능한 무소울 1을 생성합니다.
- 특수기술: 컨슘
- 현재 줄(검토 대상):
  - r1 | Lv2 이하의 적 파괴시, 상대 유닛 HP 흡수. | on_kill | Lv2 이하의 적 파괴 | ∅ | opponent | unknown | ∅ | instant | low | HP 흡수의 흡수 주체·산식이 원문에 명시되지 않아 operation과 value를 미확정으로 보류
  - r2 | 디엠시카 → 불지옥의천사 : AP+2, HP+1 | passive | 상성 카드=디엠시카 | ∅ | self | modify_stats | ap=+2;hp=+1 | while_on_field | medium | 상성 부가 수치
  - r3 | 디엠시카 → 불지옥의천사 : AP+2, HP+1, DC-1 | passive | 상성 카드=디엠시카 | ∅ | self | other | DC-1 | while_on_field | low | AC/DC/HC/C의 의미·적용 대상·계산 방식 미확정; 원문 표기 보존 (사용자 확정 규칙)
  - r4 | 불지옥의천사 → 디엠시카 : AP/DP+1 | passive | 상성 카드=디엠시카 | ∅ | self | modify_stats | ap=+1;dp=+1 | while_on_field | medium | 상성 부가 수치
  - r5 | 불지옥의천사 → 디엠시카 : AP/DP+1, AC+1 | passive | 상성 카드=디엠시카 | ∅ | self | other | AC+1 | while_on_field | low | AC/DC/HC/C의 의미·적용 대상·계산 방식 미확정; 원문 표기 보존 (사용자 확정 규칙)
  - r6 | 지옥의전령 → 불지옥의천사 : AP/HP+2 | passive | 상성 카드=지옥의전령 | ∅ | self | modify_stats | ap=+2;hp=+2 | while_on_field | medium | 상성 부가 수치
  - r7 | 지옥의전령 → 불지옥의천사 : AP/HP+2, DC-1 | passive | 상성 카드=지옥의전령 | ∅ | self | other | DC-1 | while_on_field | low | AC/DC/HC/C의 의미·적용 대상·계산 방식 미확정; 원문 표기 보존 (사용자 확정 규칙)
  - r8 | 악마의날개 장착시 : DP/HP+1 | passive | 아이템=악마의날개 | ∅ | equipped_unit | modify_stats | dp=+1;hp=+1 | while_equipped | medium | 상성 부가 수치
  - r9 | 악마의날개 장착시 : DP/HP+1, AC+2 | passive | 아이템=악마의날개 | ∅ | equipped_unit | other | AC+2 | while_equipped | low | AC/DC/HC/C의 의미·적용 대상·계산 방식 미확정; 원문 표기 보존 (사용자 확정 규칙)
  - r10 | 파이어티아라 장착시 : DP/HP+1 | passive | 아이템=파이어티아라 | ∅ | equipped_unit | modify_stats | dp=+1;hp=+1 | while_equipped | medium | 상성 부가 수치
  - r11 | 파이어티아라 장착시 : DP/HP+1 HC+2 | passive | 아이템=파이어티아라 | ∅ | equipped_unit | other | HC+2 | while_equipped | low | AC/DC/HC/C의 의미·적용 대상·계산 방식 미확정; 원문 표기 보존 (사용자 확정 규칙)
  - r12 | 1차 강화 카드는 핸드에서 소각장으로 버릴 경우 사용가능한 무소울 1을 생성합니다. | on_discard | 핸드에서 소각장으로 버림 | ∅ | own_player | generate_soul | 무소울=+1 | instant | high | 1차 강화 유닛 공통 규칙

### X07512 | 미지의검사 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 연속공격 : AP1 이상으로 공격시 AP 1 감소후 x2 의 AP로 공격한다. / ☆ 상성효과 : / 별을읽는자 → 미지의검사 : AP+1, HP+2, AC+1, / 미지의검사 → 별을읽는자 : AP/DP/HP+1, / 블루워리어 → 미지의검사 : AP/HP+2, AC+1, / 스포어소드 장착시 : AP+2, HP+1 AC+1, / 환상의망토 장착시 : DP+1, HP+2 +10%. / ▶ 1차 강화 유닛 특징 / 1차 강화 카드는 핸드에서 소각장으로 버릴 경우 사용가능한 무소울 1을 생성합니다.
- 특수기술: 연속공격
- 현재 줄(검토 대상):
  - r1 | AP1 이상으로 공격시 AP 1 감소후 x2 의 AP로 공격한다. | on_attack | AP ≥ 1 | ∅ | self | set_attack_power | (AP-1)×2 | this_attack | medium | 공격 시점의 공격력 계산식
  - r2 | 별을읽는자 → 미지의검사 : AP+1, HP+2 | passive | 상성 카드=별을읽는자 | ∅ | self | modify_stats | ap=+1;hp=+2 | while_on_field | medium | 상성 부가 수치
  - r3 | 별을읽는자 → 미지의검사 : AP+1, HP+2, AC+1 | passive | 상성 카드=별을읽는자 | ∅ | self | other | AC+1 | while_on_field | low | AC/DC/HC/C의 의미·적용 대상·계산 방식 미확정; 원문 표기 보존 (사용자 확정 규칙)
  - r4 | 미지의검사 → 별을읽는자 : AP/DP/HP+1 | passive | 상성 카드=별을읽는자 | ∅ | self | modify_stats | ap=+1;dp=+1;hp=+1 | while_on_field | medium | 상성 부가 수치
  - r5 | 블루워리어 → 미지의검사 : AP/HP+2 | passive | 상성 카드=블루워리어 | ∅ | self | modify_stats | ap=+2;hp=+2 | while_on_field | medium | 상성 부가 수치
  - r6 | 블루워리어 → 미지의검사 : AP/HP+2, AC+1 | passive | 상성 카드=블루워리어 | ∅ | self | other | AC+1 | while_on_field | low | AC/DC/HC/C의 의미·적용 대상·계산 방식 미확정; 원문 표기 보존 (사용자 확정 규칙)
  - r7 | 스포어소드 장착시 : AP+2, HP+1 | passive | 아이템=스포어소드 | ∅ | equipped_unit | modify_stats | ap=+2;hp=+1 | while_equipped | medium | 상성 부가 수치
  - r8 | 스포어소드 장착시 : AP+2, HP+1 AC+1 | passive | 아이템=스포어소드 | ∅ | equipped_unit | other | AC+1 | while_equipped | low | AC/DC/HC/C의 의미·적용 대상·계산 방식 미확정; 원문 표기 보존 (사용자 확정 규칙)
  - r9 | 환상의망토 장착시 : DP+1, HP+2 | passive | 아이템=환상의망토 | ∅ | equipped_unit | modify_stats | dp=+1;hp=+2 | while_equipped | medium | 상성 부가 수치
  - r10 | 환상의망토 장착시 : DP+1, HP+2 +10% | passive | 아이템=환상의망토 | ∅ | equipped_unit | modify_coin | coin_rate=+10% | while_equipped | medium | AC/DC/HC/C 약어의 세부 엔진 의미는 미확정; 원문 표기 보존
  - r11 | 1차 강화 카드는 핸드에서 소각장으로 버릴 경우 사용가능한 무소울 1을 생성합니다. | on_discard | 핸드에서 소각장으로 버림 | ∅ | own_player | generate_soul | 무소울=+1 | instant | high | 1차 강화 유닛 공통 규칙

### X07513 | 숲의이단아 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 장거리공격 : AP1 이상으로 공격시 상대에게 데미지를 주면 반격받지 않는다. / ☆ 상성효과 : / 위스퍼링엘프 → 숲의이단아 : DP/HP+1, AC-2, / 숲의이단아 → 위스퍼링엘프 : AP+1, HP+2, / 리프커터 → 숲의이단아 : DP+1, HP+2, AC-1, / 숲의언약서 장착시 : DP+2, AC-2, / 포이즌나이프 장착시 : DP+1, HP+2. / ▶ 1차 강화 유닛 특징 / 1차 강화 카드는 핸드에서 소각장으로 버릴 경우 사용가능한 무소울 1을 생성합니다.
- 특수기술: 장거리공격
- 현재 줄(검토 대상):
  - r1 | AP1 이상으로 공격시 상대에게 데미지를 주면 반격받지 않는다. | on_attack | AP ≥ 1; 상대에게 데미지를 줌 | ∅ | opponent | no_counterattack | ∅ | this_attack | high | ∅
  - r2 | 위스퍼링엘프 → 숲의이단아 : DP/HP+1 | passive | 상성 카드=위스퍼링엘프 | ∅ | self | modify_stats | dp=+1;hp=+1 | while_on_field | medium | 상성 부가 수치
  - r3 | 위스퍼링엘프 → 숲의이단아 : DP/HP+1, AC-2 | passive | 상성 카드=위스퍼링엘프 | ∅ | self | other | AC-2 | while_on_field | low | AC/DC/HC/C의 의미·적용 대상·계산 방식 미확정; 원문 표기 보존 (사용자 확정 규칙)
  - r4 | 숲의이단아 → 위스퍼링엘프 : AP+1, HP+2 | passive | 상성 카드=위스퍼링엘프 | ∅ | self | modify_stats | ap=+1;hp=+2 | while_on_field | medium | 상성 부가 수치
  - r5 | 리프커터 → 숲의이단아 : DP+1, HP+2 | passive | 상성 카드=리프커터 | ∅ | self | modify_stats | dp=+1;hp=+2 | while_on_field | medium | 상성 부가 수치
  - r6 | 리프커터 → 숲의이단아 : DP+1, HP+2, AC-1 | passive | 상성 카드=리프커터 | ∅ | self | other | AC-1 | while_on_field | low | AC/DC/HC/C의 의미·적용 대상·계산 방식 미확정; 원문 표기 보존 (사용자 확정 규칙)
  - r7 | 숲의언약서 장착시 : DP+2 | passive | 아이템=숲의언약서 | ∅ | equipped_unit | modify_stats | dp=+2 | while_equipped | medium | 상성 부가 수치
  - r8 | 숲의언약서 장착시 : DP+2, AC-2 | passive | 아이템=숲의언약서 | ∅ | equipped_unit | other | AC-2 | while_equipped | low | AC/DC/HC/C의 의미·적용 대상·계산 방식 미확정; 원문 표기 보존 (사용자 확정 규칙)
  - r9 | 포이즌나이프 장착시 : DP+1, HP+2 | passive | 아이템=포이즌나이프 | ∅ | equipped_unit | modify_stats | dp=+1;hp=+2 | while_equipped | medium | 상성 부가 수치
  - r10 | 1차 강화 카드는 핸드에서 소각장으로 버릴 경우 사용가능한 무소울 1을 생성합니다. | on_discard | 핸드에서 소각장으로 버림 | ∅ | own_player | generate_soul | 무소울=+1 | instant | high | 1차 강화 유닛 공통 규칙

### X07514 | 배반의기사 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 약탈공격 : AP 1이상으로 공격시, 자신과 상대의 코인 수 차이만큼 추가데미지. / ☆ 상성효과 : / 마리그 → 배반의기사 : AP+1, HP+2, HC+1 / 배반의기사 → 마리그 : AP+2, HP+1, AC+1 / 그리마 → 배반의기사 : AP/HP+2 / 님블레이피어 장착시 : HP+3 HC+1 / 미스릴갑옷 장착시 : AP/HP+2. / ▶ 1차 강화 유닛 특징 / 1차 강화 카드는 핸드에서 소각장으로 버릴 경우 사용가능한 무소울 1을 생성합니다.
- 특수기술: 약탈공격/미스릴갑옷
- 현재 줄(검토 대상):
  - r1 | AP 1이상으로 공격시, 자신과 상대의 코인 수 차이만큼 추가데미지. | on_attack | AP ≥ 1 | ∅ | opponent | add_bonus_damage | damage=abs(자신 코인 수-상대 코인 수) | this_attack | high | 사용자 확정: 코인 수 차이의 절댓값
  - r2 | 마리그 → 배반의기사 : AP+1, HP+2 | passive | 상성 카드=마리그 | ∅ | self | modify_stats | ap=+1;hp=+2 | while_on_field | medium | 상성 부가 수치
  - r3 | 마리그 → 배반의기사 : AP+1, HP+2, HC+1 | passive | 상성 카드=마리그 | ∅ | self | other | HC+1 | while_on_field | low | AC/DC/HC/C의 의미·적용 대상·계산 방식 미확정; 원문 표기 보존 (사용자 확정 규칙)
  - r4 | 배반의기사 → 마리그 : AP+2, HP+1 | passive | 상성 카드=마리그 | ∅ | self | modify_stats | ap=+2;hp=+1 | while_on_field | medium | 상성 부가 수치
  - r5 | 배반의기사 → 마리그 : AP+2, HP+1, AC+1 | passive | 상성 카드=마리그 | ∅ | self | other | AC+1 | while_on_field | low | AC/DC/HC/C의 의미·적용 대상·계산 방식 미확정; 원문 표기 보존 (사용자 확정 규칙)
  - r6 | 그리마 → 배반의기사 : AP/HP+2 | passive | 상성 카드=그리마 | ∅ | self | modify_stats | ap=+2;hp=+2 | while_on_field | medium | 상성 부가 수치
  - r7 | 님블레이피어 장착시 : HP+3 | passive | 아이템=님블레이피어 | ∅ | equipped_unit | modify_stats | hp=+3 | while_equipped | medium | 상성 부가 수치
  - r8 | 님블레이피어 장착시 : HP+3 HC+1 | passive | 아이템=님블레이피어 | ∅ | equipped_unit | other | HC+1 | while_equipped | low | AC/DC/HC/C의 의미·적용 대상·계산 방식 미확정; 원문 표기 보존 (사용자 확정 규칙)
  - r9 | 미스릴갑옷 장착시 : AP/HP+2 | passive | 아이템=미스릴갑옷 | ∅ | equipped_unit | modify_stats | ap=+2;hp=+2 | while_equipped | medium | 상성 부가 수치
  - r10 | 1차 강화 카드는 핸드에서 소각장으로 버릴 경우 사용가능한 무소울 1을 생성합니다. | on_discard | 핸드에서 소각장으로 버림 | ∅ | own_player | generate_soul | 무소울=+1 | instant | high | 1차 강화 유닛 공통 규칙

### X07515 | 왕가의조언자 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 타임어택 : AP1이상으로 공격시, Turn의 1의 자리수로 상대를 공격한다. / ☆ 상성효과 / 아모이 → 왕가의조언자 : DP/HP+1, HC-2 / 왕가의조언자 → 아모이 : AP+2, C+1 / 낙타기사단 → 왕가의조언자 : HP+3, DC-1 / 터번 장착시 : AP/HP+2 / 사막의예언석 장착시 : DP/HP+1, HC-2. / ▶ 1차 강화 유닛 특징 / 1차 강화 카드는 핸드에서 소각장으로 버릴 경우 사용가능한 무소울 1을 생성합니다.
- 특수기술: 타임어택
- 현재 줄(검토 대상):
  - r1 | AP1이상으로 공격시, Turn의 1의 자리수로 상대를 공격한다. | on_attack | AP ≥ 1 | ∅ | opponent | set_attack_power | AP=Turn의 1의 자리수 | this_attack | medium | Turn 일의 자리 숫자를 공격력으로 설정하는 것으로 해석
  - r2 | 아모이 → 왕가의조언자 : DP/HP+1 | passive | 상성 카드=아모이 | ∅ | self | modify_stats | dp=+1;hp=+1 | while_on_field | medium | 상성 부가 수치
  - r3 | 아모이 → 왕가의조언자 : DP/HP+1, HC-2 | passive | 상성 카드=아모이 | ∅ | self | other | HC-2 | while_on_field | low | AC/DC/HC/C의 의미·적용 대상·계산 방식 미확정; 원문 표기 보존 (사용자 확정 규칙)
  - r4 | 왕가의조언자 → 아모이 : AP+2 | passive | 상성 카드=아모이 | ∅ | self | modify_stats | ap=+2 | while_on_field | medium | 상성 부가 수치
  - r5 | 왕가의조언자 → 아모이 : AP+2, C+1 | passive | 상성 카드=아모이 | ∅ | self | other | C+1 | while_on_field | low | AC/DC/HC/C의 의미·적용 대상·계산 방식 미확정; 원문 표기 보존 (사용자 확정 규칙)
  - r6 | 낙타기사단 → 왕가의조언자 : HP+3 | passive | 상성 카드=낙타기사단 | ∅ | self | modify_stats | hp=+3 | while_on_field | medium | 상성 부가 수치
  - r7 | 낙타기사단 → 왕가의조언자 : HP+3, DC-1 | passive | 상성 카드=낙타기사단 | ∅ | self | other | DC-1 | while_on_field | low | AC/DC/HC/C의 의미·적용 대상·계산 방식 미확정; 원문 표기 보존 (사용자 확정 규칙)
  - r8 | 터번 장착시 : AP/HP+2 | passive | 아이템=터번 | ∅ | equipped_unit | modify_stats | ap=+2;hp=+2 | while_equipped | medium | 상성 부가 수치
  - r9 | 사막의예언석 장착시 : DP/HP+1 | passive | 아이템=사막의예언석 | ∅ | equipped_unit | modify_stats | dp=+1;hp=+1 | while_equipped | medium | 상성 부가 수치
  - r10 | 사막의예언석 장착시 : DP/HP+1, HC-2 | passive | 아이템=사막의예언석 | ∅ | equipped_unit | other | HC-2 | while_equipped | low | AC/DC/HC/C의 의미·적용 대상·계산 방식 미확정; 원문 표기 보존 (사용자 확정 규칙)
  - r11 | 1차 강화 카드는 핸드에서 소각장으로 버릴 경우 사용가능한 무소울 1을 생성합니다. | on_discard | 핸드에서 소각장으로 버림 | ∅ | own_player | generate_soul | 무소울=+1 | instant | high | 1차 강화 유닛 공통 규칙

### X07516 | 장학생안젤라 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 디펜브레스 : AP1 이상으로 공격시 아군 핸드 유닛 1에 DP+1 을 한다. / ☆ 상성효과 : / 수정유니콘 → 장학생안젤라 : AP+1, HP+2, AC+1 / 장학생안젤라 → 수정유니콘 : HP+3, -10% / 마리프 → 장학생안젤라 : AP+3, HP+1, AC+1 / 입학추천서 장착시 : AP+4, AC+1 / 천사의목걸이 장착시 : AP/HP+2. / ▶ 1차 강화 유닛 특징 / 1차 강화 카드는 핸드에서 소각장으로 버릴 경우 사용가능한 무소울 1을 생성합니다.
- 특수기술: 디펜브레스
- 현재 줄(검토 대상):
  - r1 | AP1 이상으로 공격시 아군 핸드 유닛 1에 DP+1 을 한다. | on_attack | AP ≥ 1 | ∅ | ally_hand_unit_one | modify_stats | dp=+1 | hand_then_1turn | high | 기간정리1210:핸드유닛스탯(필드 올리기 전까지 유지, 올린 뒤 1턴 후 원복)
  - r2 | 수정유니콘 → 장학생안젤라 : AP+1, HP+2 | passive | 상성 카드=수정유니콘 | ∅ | self | modify_stats | ap=+1;hp=+2 | while_on_field | medium | 상성 부가 수치
  - r3 | 수정유니콘 → 장학생안젤라 : AP+1, HP+2, AC+1 | passive | 상성 카드=수정유니콘 | ∅ | self | other | AC+1 | while_on_field | low | AC/DC/HC/C의 의미·적용 대상·계산 방식 미확정; 원문 표기 보존 (사용자 확정 규칙)
  - r4 | 장학생안젤라 → 수정유니콘 : HP+3 | passive | 상성 카드=수정유니콘 | ∅ | self | modify_stats | hp=+3 | while_on_field | medium | 상성 부가 수치
  - r5 | 장학생안젤라 → 수정유니콘 : HP+3, -10% | passive | 상성 카드=수정유니콘 | ∅ | self | modify_coin | coin_rate=-10% | while_on_field | medium | AC/DC/HC/C 약어의 세부 엔진 의미는 미확정; 원문 표기 보존
  - r6 | 마리프 → 장학생안젤라 : AP+3, HP+1 | passive | 상성 카드=마리프 | ∅ | self | modify_stats | ap=+3;hp=+1 | while_on_field | medium | 상성 부가 수치
  - r7 | 마리프 → 장학생안젤라 : AP+3, HP+1, AC+1 | passive | 상성 카드=마리프 | ∅ | self | other | AC+1 | while_on_field | low | AC/DC/HC/C의 의미·적용 대상·계산 방식 미확정; 원문 표기 보존 (사용자 확정 규칙)
  - r8 | 입학추천서 장착시 : AP+4 | passive | 아이템=입학추천서 | ∅ | equipped_unit | modify_stats | ap=+4 | while_equipped | medium | 상성 부가 수치
  - r9 | 입학추천서 장착시 : AP+4, AC+1 | passive | 아이템=입학추천서 | ∅ | equipped_unit | other | AC+1 | while_equipped | low | AC/DC/HC/C의 의미·적용 대상·계산 방식 미확정; 원문 표기 보존 (사용자 확정 규칙)
  - r10 | 천사의목걸이 장착시 : AP/HP+2 | passive | 아이템=천사의목걸이 | ∅ | equipped_unit | modify_stats | ap=+2;hp=+2 | while_equipped | medium | 상성 부가 수치
  - r11 | 1차 강화 카드는 핸드에서 소각장으로 버릴 경우 사용가능한 무소울 1을 생성합니다. | on_discard | 핸드에서 소각장으로 버림 | ∅ | own_player | generate_soul | 무소울=+1 | instant | high | 1차 강화 유닛 공통 규칙

### X07524 | 타락천사 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: ☆ 상성효과 : 소년천사 → 타락천사[N] : AC+1, AP/HP+1. / ☆ 상성카드 : 소년천사.
- 특수기술: 일반공격
- 현재 줄(검토 대상):
  - r1 | 소년천사 → 타락천사[N] : AC+1, AP/HP+1. | passive | 상성 카드 적용 시 | ∅ | self | modify_stats | ap=+1;hp=+1 | while_on_field | medium | AC+1 별도 other 행으로 보존 예정
  - r2 | AC+1 | passive | 상성 카드 적용 | ∅ | self | other | AC+1 | while_on_field | low | AC/DC/HC/C의 의미·적용 대상·계산 방식 미확정; 원문 표기 보존 (사용자 확정 규칙)

### X07525 | 아크데빌 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: ☆ 상성효과 : 리틀데빌 → 아크데빌[N] : DC-1, AP/HP+1. / ☆ 상성카드 : 리틀데빌.
- 특수기술: 일반공격
- 현재 줄(검토 대상):
  - r1 | 리틀데빌 → 아크데빌[N] : DC-1, AP/HP+1. | passive | 상성 카드 적용 시 | ∅ | self | modify_stats | ap=+1;hp=+1 | while_on_field | medium | DC-1 별도 other 행으로 보존 예정
  - r2 | DC-1 | passive | 상성 카드 적용 | ∅ | self | other | DC-1 | while_on_field | low | AC/DC/HC/C의 의미·적용 대상·계산 방식 미확정; 원문 표기 보존 (사용자 확정 규칙)

### X07526 | 타이탄 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: ☆ 상성효과 : 소년타이탄 → 타이탄[N] : AP/HP+1, +10%. / ☆ 상성카드 : 소년타이탄.
- 특수기술: 일반공격
- 현재 줄(검토 대상):
  - r1 | 소년타이탄 → 타이탄[N] : AP/HP+1, +10%. | passive | 상성 카드 적용 시 | ∅ | self | modify_stats | ap=+1;hp=+1 | while_on_field | medium | +10%의 대상/의미 미확정, 별도 보류 예정
  - r2 | +10% | passive | 상성 카드 적용 | ∅ | self | modify_coin | coin_rate=+10% | while_on_field | medium | 상성효과

### X07527 | 엘더엘프 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: ☆ 상성효과 : 리틀레이디 → 엘더엘프[N] : AC+1, AP/HP+1. / ☆ 상성카드 : 리틀레이디. / ▶ 상성효과 : 엘더엘프N -> 샤일에데스 : HP+2, HC+1
- 특수기술: 일반공격
- 현재 줄(검토 대상):
  - r1 | 리틀레이디 → 엘더엘프[N] : AC+1, AP/HP+1 | passive | 상성 카드 적용 시 | ∅ | self | modify_stats | ap=+1;hp=+1 | while_on_field | medium | AC+1 별도 other 행으로 보존 예정
  - r2 | 엘더엘프N -> 샤일에데스 : HP+2, HC+1 | passive | 상성 효과 | ∅ | self | modify_stats | hp=+2 | while_on_field | medium | HC+1 별도 other 행으로 보존 예정
  - r3 | AC+1 | passive | 상성 카드 적용 | ∅ | self | other | AC+1 | while_on_field | low | AC/DC/HC/C의 의미·적용 대상·계산 방식 미확정; 원문 표기 보존 (사용자 확정 규칙)
  - r4 | HC+1 | passive | 상성 카드 적용 | ∅ | self | other | HC+1 | while_on_field | low | AC/DC/HC/C의 의미·적용 대상·계산 방식 미확정; 원문 표기 보존 (사용자 확정 규칙)

### X07540 | 펭귄제너럴 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 실드어택 / AP 1이상 공격시, 적 유닛과 자신의 DP수치 차이만큼 추가데미지를 준다. / 만능능력 / 3차 강화 카드는 만능능력 유닛입니다. / 따라서, 아이템 착용에 있어서 제한이 전혀 없는 특징을 갖고 있는 유닛입니다. / 또한 3차 강화 카드는 자기 레벨 미만의 아이템을 장착할 때 소울을 지불하지 않습니다.
- 특수기술: 실드어택
- 현재 줄(검토 대상):
  - r1 | AP 1이상 공격시, 적 유닛과 자신의 DP수치 차이만큼 추가데미지를 준다. | on_attack | AP ≥ 1 | ∅ | opponent | add_bonus_damage | damage=abs(자신 DP-적 DP) | this_attack | medium | DP 차이 절댓값으로 해석; 수치 방향은 원문에 따름
  - r2 | 3차 강화 카드는 자기 레벨 미만의 아이템을 장착할 때 소울을 지불하지 않습니다. | on_equip | 아이템 레벨 < 자신 레벨 | ∅ | self | equip_rule | 아이템 제한 없음;소울 비용=0;아이템 레벨<자신 레벨 | instant | high | 3차 강화 유닛 공통 장착 규칙
  - r3 | 아이템 착용에 있어서 제한이 전혀 없는 특징을 갖고 있는 유닛입니다. | passive | ∅ | ∅ | self | equip_rule | 아이템 착용 제한 없음 | while_on_field | high | 3차 강화 만능능력 설명

### X07554 | 양대학생 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 코인순화 / 자신 파괴시, 자신의 코인 앞면 수 만큼의 적 핸드카드와 코인 뒷면 수 만큼의 아군핸드카드는 앞에서 부터 양수험생 카드로 교체.
- 특수기술: 코인순화
- 현재 줄(검토 대상):
  - r1 | 자신의 코인 앞면 수 만큼의 적 핸드카드 | on_destroy | ∅ | ∅ | enemy_player | transform_card | count=자신 코인 앞면 수;card=양수험생;from=핸드 앞쪽 | instant | medium | ∅
  - r2 | 코인 뒷면 수 만큼의 아군핸드카드는 앞에서 부터 양수험생 카드로 교체. | on_destroy | ∅ | ∅ | own_player | transform_card | count=자신 코인 뒷면 수;card=양수험생;from=핸드 앞쪽 | instant | medium | ∅

### X07555 | 드로니악 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 기선제압 / 적군이 아군보다 이하 레벨일 경우 데미지를 1 덜 받는다. / 해당 유닛은 필드로 소환될 시 코인증여 상태가 6턴, 하급저주 상태 3턴 부여되어 소환됩니다. / 코인증여 : 유닛의 코인 수가 2개 증가. / 하급 저주 : 코인 확률 20% 감소
- 특수기술: 기선제압
- 현재 줄(검토 대상):
  - r1 | 적군이 아군보다 이하 레벨일 경우 데미지를 1 덜 받는다. | passive | 적군 레벨 ≤ 아군 레벨 | ∅ | self | reduce_damage_taken | damage=-1 | while_on_field | medium | ∅
  - r2 | 코인증여 상태가 6턴 | on_summon | ∅ | ∅ | self | apply_status | status=코인증여 | n_turns:6 | medium | ∅
  - r3 | 하급저주 상태 3턴 부여 | on_summon | ∅ | ∅ | self | apply_status | status=하급저주 | n_turns:3 | medium | ∅
  - r4 | 유닛의 코인 수가 2개 증가. | on_status_start | status=코인증여 | ∅ | self | modify_coin | coin_count=+2 | n_turns:6 | medium | ∅
  - r5 | 코인 확률 20% 감소 | on_status_start | status=하급저주 | ∅ | self | modify_coin | coin_rate=-20% | n_turns:3 | medium | ∅

### X07557 | 비슐로퀸 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 화염공격 / AP1 이상으로 공격시 상대는 DP-1, HP-1(DP에 막힐 시 무효) / 비슐로퀸 카드는 핸드에서 필드로 직접 소환시 상승상태를 5턴간 부여하여 소환됩니다. / 상승상태 / 소울 코스트시 상승상태의 남은 턴 수에 따라 공방체에 기호를 부여. / 6턴 이상 or 0턴 - 효과 없음. / 5턴 - 공격 고정 기호 부여 / 4턴 - 방어 고정 기호 부여 / 3턴 - 체력 기호 삭제 / 2턴 - 공격 상향 기호 부여 / 1턴 - 방어 상향 기호 부여
- 특수기술: 화염공격
- 현재 줄(검토 대상):
  - r1 | AP1 이상으로 공격시 상대는 DP-1, HP-1(DP에 막힐 시 무효) | on_attack | AP ≥ 1; DP에 막히지 않음 | ∅ | opponent | modify_stats | dp=-1;hp=-1 | n_turns:1 | medium | ∅
  - r2 | 비슐로퀸 카드는 핸드에서 필드로 직접 소환시 상승상태를 5턴간 부여하여 소환됩니다. | on_summon | 핸드에서 필드로 직접 소환 | ∅ | self | apply_status | status=상승상태 | n_turns:5 | high | ∅

### X07559 | 파블로 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 연합공격 / AP 1이상 공격시, 아군 필드내 자신과 동일한 능력의 유닛수만큼 AP추가데미지. / 파블로 카드는 핸드에서 필드로 직접 소환시 상승상태를 5턴간 부여하여 소환됩니다. / 상승상태 / 소울 코스트시 상승상태의 남은 턴 수에 따라 공방체에 기호를 부여. / 6턴 이상 or 0턴 - 효과 없음. / 5턴 - 공격 고정 기호 부여 / 4턴 - 방어 고정 기호 부여 / 3턴 - 체력 기호 삭제 / 2턴 - 공격 상향 기호 부여 / 1턴 - 방어 상향 기호 부여
- 특수기술: 연합공격
- 현재 줄(검토 대상):
  - r1 | AP 1이상 공격시, 아군 필드내 자신과 동일한 능력의 유닛수만큼 AP추가데미지. | on_attack | AP ≥ 1 | ∅ | opponent | add_bonus_damage | damage=동일 능력 아군 유닛 수 | this_attack | medium | ∅
  - r2 | 파블로 카드는 핸드에서 필드로 직접 소환시 상승상태를 5턴간 부여하여 소환됩니다. | on_summon | 핸드에서 필드로 직접 소환 | ∅ | self | apply_status | status=상승상태 | n_turns:5 | high | ∅

### X07563 | 토리악 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 재생능력 / 공격시 자신의 HP+1. / 해당 유닛은 필드로 소환될 시 순교 상태가 6턴, 고갈 상태 3턴 부여되어 소환됩니다. / 순교 : 소울코스트 시 상태 보유 유닛 킬 수로 아군 필드 유닛 전체 공체 증가, 해제 시 해당 유닛 순수한영혼 카드로 교체. / 고갈 : 상태 해제시 아이템 미착용 유닛일 경우 파괴.
- 특수기술: 재생능력
- 현재 줄(검토 대상):
  - r1 | 공격시 자신의 HP+1. | on_attack | ∅ | ∅ | self | modify_stats | hp=+1 | this_attack | high | ∅
  - r2 | 순교 상태가 6턴 | on_summon | ∅ | ∅ | self | apply_status | status=순교 | n_turns:6 | medium | ∅
  - r3 | 고갈 상태 3턴 부여 | on_summon | ∅ | ∅ | self | apply_status | status=고갈 | n_turns:3 | medium | ∅
  - r4 | 소울코스트 시 상태 보유 유닛 킬 수로 아군 필드 유닛 전체 공체 증가 | on_soul_cost | status=순교 | ∅ | all_allies | modify_stats | ap/hp=순교 상태 유닛 킬 수 | instant | medium | 증가량의 각 스탯 배분 및 계산 단위는 원문대로 보류
  - r5 | 해제 시 해당 유닛 순수한영혼 카드로 교체. | on_status_end | status=순교 | ∅ | self | transform_card | card=순수한영혼 | instant | high | ∅
  - r6 | 상태 해제시 아이템 미착용 유닛일 경우 파괴. | on_status_end | status=고갈; 아이템 미착용 | ∅ | self | destroy | ∅ | instant | high | ∅

### X07565 | 스니악 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 멀티어택 / AP1이상으로 공격시, 적 다음 유닛 HP-1. / 해당 유닛은 필드로 소환될 시 훈련상태 6턴, 속박상태 3턴 부여되고, 소환시 속박상태가 바로 적용되어 상대 필드로 이동됩니다. / 훈련상태 : 아군 필드 훈련 상태가 부여된 유닛수만큼 공방체가 증가 / 속박 : 매턴 소울코스트시에 상대 필드 맨 뒤로 이동.
- 특수기술: 멀티어택
- 현재 줄(검토 대상):
  - r1 | AP1이상으로 공격시, 적 다음 유닛 HP-1. | on_attack | AP ≥ 1 | ∅ | next_enemy_field_unit | modify_stats | hp=-1 | n_turns:1 | high | ∅
  - r2 | 훈련상태 6턴 | on_summon | ∅ | ∅ | self | apply_status | status=훈련 | n_turns:6 | medium | ∅
  - r3 | 속박상태 3턴 부여 | on_summon | ∅ | ∅ | self | apply_status | status=속박 | n_turns:3 | medium | ∅
  - r4 | 소환시 속박상태가 바로 적용되어 상대 필드로 이동됩니다. | on_summon | 속박상태 즉시 적용 | ∅ | self | move_card | to=상대 필드 | instant | medium | 복합 소환 효과의 이동 동작 분리
  - r5 | 아군 필드 훈련 상태가 부여된 유닛수만큼 공방체가 증가 | on_status_start | status=훈련 | ∅ | self | modify_stats | ap/dp/hp=아군 훈련 상태 유닛 수 | n_turns:6 | medium | ∅
  - r6 | 매턴 소울코스트시에 상대 필드 맨 뒤로 이동. | on_soul_cost | status=속박 | ∅ | self | move_card | to=적 필드 맨 뒤 | n_turns:3 | high | ∅

### X07567 | 서큐버스 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 혼령매료 / 공격시 상대에게 데미지를 주지 못한 경우 상대 유닛에 속박상태1턴, 일반공격기술을 부여해 아군 필드 맨뒤로 이동.
- 특수기술: 혼령매료
- 현재 줄(검토 대상):
  - r1 | 상대 유닛에 속박상태1턴 | on_attack | 상대에게 데미지를 주지 못함 | ∅ | opponent | apply_status | status=속박 | n_turns:1 | medium | ∅
  - r2 | 일반공격기술을 부여해 | on_attack | 상대에게 데미지를 주지 못함 | ∅ | opponent | grant_skill | skill=일반공격 | instant | high | ∅
  - r3 | 아군 필드 맨뒤로 이동. | on_attack | 상대에게 데미지를 주지 못함 | ∅ | opponent | move_card | to=아군 필드 맨 뒤 | instant | high | ∅

### X07573 | 켄타우르스 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 숲의연합 / AP1 이상 공격시, 자신제외한 아군필드 숲 속성 유닛수 만큼 자신의 AP/HP 증가 후 공격.
- 특수기술: 숲의연합
- 현재 줄(검토 대상):
  - r1 | AP1 이상 공격시, 자신제외한 아군필드 숲 속성 유닛수 만큼 자신의 AP/HP 증가 후 공격. | on_attack | AP ≥ 1 | ∅ | self | modify_stats | ap=+숲 속성 아군 유닛 수;hp=+숲 속성 아군 유닛 수 | this_attack | medium | 공격 중 자기 능력치 변화

### X07576 | 전투노예 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 방어지원 / AP 1이상으로 공격시, 자신을 제외한 아군 필드 유닛 수=DP가 된다. / 전투노예 카드는 랭크가 있는 카드입니다. 상점의 랭크 카드 버튼을 클릭하면 해당 카드의 랭크 카드들을 확인할 수 있습니다. 랭크 카드는 부스터에서 확률적으로 제한 수량을 습득할 수 있습니다. / 자세한 사항은 FAQ에서 "랭크 카드 안내" 로 검색해 보세요.
- 특수기술: 방어지원
- 현재 줄(검토 대상):
  - r1 | AP 1이상으로 공격시, 자신을 제외한 아군 필드 유닛 수=DP가 된다. | on_attack | AP ≥ 1 | ∅ | self | set_stats | dp=자신 제외 아군 필드 유닛 수 | this_attack | medium | DP 설정값 계산식

### X07577 | 전투노예 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 소울증오 / AP1 이상 공격시, 상대 유닛 유소울이 없거나 무소울이 없는 유닛일 경우 파괴. / ▶ 해당 유닛은 상성을 가지고 있습니다. / 게르도 → 전투노예S : AP/HP+1, +10%. / 전투노예S → 게르도 : HP+1, +10%
- 특수기술: 소울증오
- 현재 줄(검토 대상):
  - r1 | AP1 이상 공격시, 상대 유닛 유소울이 없거나 무소울이 없는 유닛일 경우 파괴. | on_attack | AP ≥ 1; 상대 유닛이 유소울 또는 무소울을 보유하지 않음 | ∅ | opponent | destroy | ∅ | instant | low | 유소울이 없거나 무소울이 없는 조건의 OR 범위와 판정 기준이 불명확
  - r2 | 게르도 → 전투노예S : AP/HP+1 | passive | 상성 카드=게르도 | ∅ | self | modify_stats | ap=+1;hp=+1 | while_on_field | medium | 상성효과
  - r3 | 게르도 → 전투노예S : AP/HP+1, +10% | passive | 상성 카드=게르도 | ∅ | self | modify_coin | coin_rate=+10% | while_on_field | medium | 상성효과
  - r4 | 전투노예S → 게르도 : HP+1 | passive | 상성 카드=게르도 | ∅ | self | modify_stats | hp=+1 | while_on_field | medium | 상성효과
  - r5 | 전투노예S → 게르도 : HP+1, +10% | passive | 상성 카드=게르도 | ∅ | self | modify_coin | coin_rate=+10% | while_on_field | medium | 상성효과

### X07579 | 레인메이커 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 소울이용 / AP1 이상 공격시, 자신 무소울 수 만큼 AP에 더해서 공격 후 적 유닛이 파괴되면 무소울 하나를 자신 속성의 유소울로 영구교체.
- 특수기술: 소울이용
- 현재 줄(검토 대상):
  - r1 | AP1 이상 공격시, 자신 무소울 수 만큼 AP에 더해서 공격 | on_attack | AP ≥ 1 | ∅ | self | set_attack_power | AP+자신 무소울 수 | this_attack | medium | ∅
  - r2 | 적 유닛이 파괴되면 무소울 하나를 자신 속성의 유소울로 영구교체. | on_kill | 적 유닛 파괴 | ∅ | own_player | convert_soul | from=무소울;to=자신 속성 유소울;count=1 | permanent | high | ∅

### X07582 | 산타걸 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 선물하기 / 자신 파괴 시 자신 보유 Kill수만큼 상대 핸드카드 1번부터 성탄절선물 카드로 교체 / ▶ 상성효과 / 산타클로스 → 산타걸 : DP+1, HP+2 / 산타걸 → 산타클로스 : AP/DP/HP+1 / 성탄절선물 : (0 / 0 / 0)
- 특수기술: 선물하기
- 현재 줄(검토 대상):
  - r1 | 자신 파괴 시 자신 보유 Kill수만큼 상대 핸드카드 1번부터 성탄절선물 카드로 교체 | on_destroy | ∅ | ∅ | enemy_hand_card_one | transform_card | card=성탄절선물;count=자신 Kill 수;start=핸드 1번 | instant | medium | 핸드 1번부터 킬 수만큼 순차 교체
  - r2 | 산타클로스 → 산타걸 : DP+1, HP+2 | passive | 상성 산타클로스 → 산타걸 | ∅ | self | modify_stats | dp=+1;hp=+2 | this_attack | low | 상성 발동·적용 시점은 원문만으로 불명확
  - r3 | 산타걸 → 산타클로스 : AP/DP/HP+1 | passive | 상성 산타걸 → 산타클로스 | ∅ | self | modify_stats | ap=+1;dp=+1;hp=+1 | this_attack | low | 상성 발동·적용 시점은 원문만으로 불명확

### X07594 | 팰러딘 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 얼라이디펜스 : 방어시, 자신을 제외한 자신과 동일한 소속의 필드 유닛 수 만큼 받는 데미지 감소. / ▶ 팰러딘S -> 창명의기사 : HP+1. / ▶ 창명의기사 -> 팰러딘S : AC+1, DP+1.
- 특수기술: 얼라이디펜스
- 현재 줄(검토 대상):
  - r1 | 방어시, 자신을 제외한 자신과 동일한 소속의 필드 유닛 수 만큼 받는 데미지 감소. | on_defend | ∅ | ∅ | self | reduce_damage_taken | damage=자신 제외 동일 소속 아군 필드 유닛 수만큼 감소 | this_attack | medium | 동일 소속의 필드 유닛 수를 기준으로 계산
  - r2 | 팰러딘S -> 창명의기사 : HP+1. | passive | 상성 팰러딘S → 창명의기사 | ∅ | self | modify_stats | hp=+1 | this_attack | low | 상성 효과의 정확한 적용 시점 미확정
  - r3 | AC+1, | passive | 상성 창명의기사 → 팰러딘S | ∅ | self | modify_coin | AC=+1 | this_attack | low | AC 의미 미확정; 사용자 확정에 따라 독립 보존; 기간정리1210:R4
  - r4 | DP+1. | passive | 상성 창명의기사 → 팰러딘S | ∅ | self | modify_stats | dp=+1 | this_attack | low | 상성 효과의 정확한 적용 시점 미확정

### X07595 | 샤이닝호크 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 방어흡수 : AP1이상으로 공격시, 적군 DP만큼 자신 HP증가. / ☆ 상성효과 : 샤이닝호크 → 블레이드호크N : AP+2, HP+3, DC-1. / ☆ 상성카드 : 블레이드호크N.
- 특수기술: 방어흡수
- 현재 줄(검토 대상):
  - r1 | AP1이상으로 공격시, 적군 DP만큼 자신 HP증가. | on_attack | AP ≥ 1 | ∅ | self | modify_stats | hp=+상대 DP | this_attack | medium | 흡수량은 공격 대상의 DP
  - r2 | 샤이닝호크 → 블레이드호크N : AP+2, HP+3, | passive | 상성 샤이닝호크 → 블레이드호크N | ∅ | self | modify_stats | ap=+2;hp=+3 | this_attack | low | 상성 효과의 정확한 적용 시점 미확정
  - r3 | DC-1. | passive | 상성 샤이닝호크 → 블레이드호크N | ∅ | self | modify_coin | DC=-1 | this_attack | low | DC 의미 미확정; 사용자 확정에 따라 독립 보존; 기간정리1210:R4
