# REVIEW_113 — 효과 46개 재검수 (X06952 ~ X07011, 종류: 유닛)

이 작업은 **이미 만들어진 효과 표를 원문과 다시 대조해 틀린 곳을 찾는 일**이다. 새로 분류하는 일이 아니다. 이전 맥락은 없다고 생각하고 아래 순서를 **번호대로** 따른다.

## 순서
1. **`data/effects/review/REVIEW_RULES.md`를 끝까지 읽는다.** 판정 기준·오류 유형·출력 형식이 거기 있다. (읽지 않고 시작하면 결과를 쓸 수 없다.)
2. **`data/effects/orders/LITE_RULES.md`를 끝까지 읽는다.** 허용 값(trigger/target/operation/duration)과 확정 규칙이 거기 있다.
3. 이 파일 아래의 ID 블록을 **위에서부터 하나씩** 읽는다. 블록마다 REVIEW_RULES 3장의 순서(원문 조각 나누기 → 조각마다 대응 줄 찾기 → 줄 점검 → 판정)를 **실제로 수행**한다. 코드·키워드 검색으로 자동 판정하지 않는다.
4. ID마다 판정 한 줄을 `data/effects/review/results/REVIEW_113_verdict.csv`에 쓴다 (OK / FIX / ASK).
5. FIX인 ID는 **그 ID의 줄 전체를 고친 버전**으로 `data/effects/review/results/REVIEW_113_fixrows.csv`에 쓴다 (12열 표준 형식, REVIEW_RULES 6장).
6. 제출 전에 REVIEW_RULES 8장의 자체 점검을 한다.
7. `data/effects/PROGRESS.md` 맨 아래에 한 줄 추가하고, 작업 브랜치 `chatgpt-workspace`에만 저장한다(`main`은 읽기 전용). 그다음 **멈추고** 보고한다. 다음 주문서는 사용자가 지시할 때만 시작한다.

- 결과 파일 1: `data/effects/review/results/REVIEW_113_verdict.csv`
- 결과 파일 2: `data/effects/review/results/REVIEW_113_fixrows.csv` (FIX가 하나도 없으면 헤더만 있는 파일)
- 보고 형식(한 줄): `REVIEW_113 완료. ID 46/46, OK a / FIX b / ASK c, 불확실: X0….`
- 이 파일에 있는 ID만 다룬다. 다른 ID·다른 파일의 내용을 가져와 섞지 않는다.

## 줄 표기법
현재 줄은 `r번호 | source_span | trigger | condition | cost | target | operation | value | duration | confidence | note` 순서다. `∅`는 빈칸이다. 원문의 `/`는 카드 위 줄바꿈 자리이므로 문장을 이어서 읽는다.

---

### X06952 | 혼드터틀퀸 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 은폐공격 / 공격시 자신의 DP+1 / 2차 강화 유닛 특징 / 2차 강화 카드가 필드에 있으면 다음턴 부터 일반지형과 같이 무소울1 유소울1을 생성합니다.(지형과 같은 기능)
- 특수기술: 은폐공격
- 현재 줄(검토 대상):
  - r1 | 공격시 자신의 DP+1 | on_attack | ∅ | ∅ | self | modify_stats | DP=+1 | this_attack | high | ∅
  - r2 | 2차 강화 카드가 필드에 있으면 다음턴 부터 일반지형과 같이 무소울1 유소울1을 생성합니다.(지형과 같은 기능) | turn_start | 2차 강화 카드가 필드에 있으면 다음턴부터 | ∅ | own_player | generate_soul | 무소울 +1; 유소울 +1 | n_turns:1 | medium | 복합·지형과 같은 기능

### X06954 | 샤이닝캣 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 코인양도 : 자신 파괴시 아군 필드 다음 유닛 코인 1증가. / ☆ 상성효과 : / 샤이닝캣 → 예비신부 : AP+1, HP+2, +10%, / 예비신부 → 샤이닝캣 : HP+3, -10%. / ☆ 상성카드:예비신부.
- 특수기술: 코인양도
- 현재 줄(검토 대상):
  - r1 | 자신 파괴시 아군 필드 다음 유닛 코인 1증가 | on_destroy | 자신 파괴시 | ∅ | next_ally_field_unit | modify_coin | coin=+1 | n_turns:1 | high | ∅
  - r2 | AP+1, HP+2 | passive | 상성카드=예비신부 | ∅ | self | modify_stats | AP=+1;HP=+2 | while_on_field | medium | 복합·방향
  - r3 | +10% | passive | 상성카드=예비신부 | ∅ | self | other | +10% | while_on_field | low | 증가 대상 불명
  - r4 | HP+3 | passive | 상성카드=샤이닝캣 | ∅ | self | modify_stats | HP=+3 | while_on_field | medium | 방향
  - r5 | -10% | passive | 상성카드=샤이닝캣 | ∅ | self | other | -10% | while_on_field | low | 감소 대상 불명

### X06955 | 네블리 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 혼란공격 : AP1 이상으로 공격시 상대의 AP와 HP가 바뀐다. / ☆ 상성카드 : 쥬니스. / ☆ 상성효과 : 네블리 → 쥬니스 : AP/HP+2, HC-1.
- 특수기술: 혼란공격
- 현재 줄(검토 대상):
  - r1 | AP1 이상으로 공격시 상대의 AP와 HP가 바뀐다 | on_attack | AP1 이상 | ∅ | opponent | swap_stats | AP↔HP | n_turns:1 | high | ∅
  - r2 | AP/HP+2, HC-1 | passive | 상성카드=쥬니스 | ∅ | self | modify_stats | AP=+2;HP=+2 | while_on_field | medium | 복합·상성
  - r3 | HC-1 | passive | 상성카드=쥬니스 | ∅ | self | modify_coin | hp_coin=-1 | while_on_field | medium | 상성

### X06956 | 포넨 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 기선제압 / 적군이 아군보다 이하 레벨일 경우 데미지를 1 덜 받는다. / 해당 유닛은 상성을 가지고 있습니다. / 포넨 -> 손드터틀 : AP/HP +1 / 손드터틀 -> 포넨 : AP/HP +1
- 특수기술: 기선제압
- 현재 줄(검토 대상):
  - r1 | 적군이 아군보다 이하 레벨일 경우 데미지를 1 덜 받는다 | on_damaged | 적군 레벨이 아군 이하 | ∅ | self | reduce_damage_taken | 받는 데미지 -1 | this_attack | medium | 조건부
  - r2 | AP/HP +1 | passive | 포넨과 손드터틀 상성 | ∅ | self | modify_stats | AP=+1;HP=+1 | while_on_field | medium | 복합·방향
  - r3 | AP/HP +1 | passive | 손드터틀과 포넨 상성 | ∅ | self | modify_stats | AP=+1;HP=+1 | while_on_field | medium | 복합·방향

### X06957 | 포레스원더러 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: ☆ 상성효과 : / 포레스원더러 → 메탈팬더N : AP/HP+2, C+1, 코인확률+10% / 메탈팬더N → 포레스원더러 : AP/HP+2, AC+2. / ☆ 상성카드 : 메탈팬더N.
- 특수기술: 일반공격
- 현재 줄(검토 대상):
  - r1 | AP/HP+2, C+1 | passive | 상성카드=메탈팬더N | ∅ | self | modify_stats | AP=+2;HP=+2 | while_on_field | medium | 복합·방향
  - r2 | C+1 | passive | 상성카드=메탈팬더N | ∅ | self | modify_coin | coin=+1 | while_on_field | medium | 상성
  - r3 | 코인확률+10% | passive | 상성카드=메탈팬더N | ∅ | self | modify_coin | coin_probability=+10% | while_on_field | medium | 상성
  - r4 | AP/HP+2, AC+2 | passive | 상성카드=포레스원더러 | ∅ | self | modify_stats | AP=+2;HP=+2 | while_on_field | medium | 복합·방향
  - r5 | AC+2 | passive | 상성카드=포레스원더러 | ∅ | self | modify_coin | ap_coin=+2 | while_on_field | medium | 상성

### X06958 | 패황 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: ▶ 패황의발호 : AP 1 이상으로 공격시 상대 소울 조건부로 패황시리즈 아이템 중 하나를 장착한다. / ☆ 상성카드 : 패황의망토 AP+1, 패황의갑주 AP+1, 패황의대부 HP+1, 패황의투구 HP+1, 패황의철장갑 DP+1, 패황의석궁 DP+1, 패황의전투마 AP+1.
- 특수기술: 패황의발호
- 현재 줄(검토 대상):
  - r1 | AP 1 이상으로 공격시 상대 소울 조건부로 패황시리즈 아이템 중 하나를 장착한다. | on_attack | AP 1 이상 공격; 상대 소울 조건 충족 | ∅ | self | equip_card | 패황시리즈 아이템 중 하나 장착 | instant | medium | 조건·아이템 선택 불명
  - r2 | 패황의망토 AP+1 | passive | 상성카드=패황의망토 | ∅ | self | modify_stats | AP+1 | while_on_field | medium | 상성효과
  - r3 | 패황의갑주 AP+1 | passive | 상성카드=패황의갑주 | ∅ | self | modify_stats | AP+1 | while_on_field | medium | 상성효과
  - r4 | 패황의대부 HP+1 | passive | 상성카드=패황의대부 | ∅ | self | modify_stats | HP+1 | while_on_field | medium | 상성효과
  - r5 | 패황의투구 HP+1 | passive | 상성카드=패황의투구 | ∅ | self | modify_stats | HP+1 | while_on_field | medium | 상성효과
  - r6 | 패황의철장갑 DP+1 | passive | 상성카드=패황의철장갑 | ∅ | self | modify_stats | DP+1 | while_on_field | medium | 상성효과
  - r7 | 패황의석궁 DP+1 | passive | 상성카드=패황의석궁 | ∅ | self | modify_stats | DP+1 | while_on_field | medium | 상성효과
  - r8 | 패황의전투마 AP+1 | passive | 상성카드=패황의전투마 | ∅ | self | modify_stats | AP+1 | while_on_field | medium | 상성효과

### X06961 | 워트롤 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: ☆ 상성효과 : 워트롤 → 트롤치프N : AP/HP+2, DP+1. / ☆ 상성카드 : 트롤치프N.
- 특수기술: 일반공격
- 현재 줄(검토 대상):
  - r1 | AP/HP+2, DP+1 | passive | 상성카드=트롤치프N | ∅ | self | modify_stats | AP=+2;HP=+2;DP=+1 | while_on_field | medium | 복합·상성

### X06962 | 질풍의검사 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 연속공격 : AP1 이상으로 공격시 AP 1 감소후 x2 의 AP로 공격한다. / ☆ 상성효과 : / 질풍의검사 → 소드댄서N : AP/HP+2, / 소드댄서N → 질풍의검사 : AP/HP+2. / ☆ 상성카드 : 소드댄서N.
- 특수기술: 연속공격
- 현재 줄(검토 대상):
  - r1 | AP1 이상으로 공격시 AP 1 감소후 x2 의 AP로 공격한다 | on_attack | AP1 이상 | ∅ | self | modify_stats | AP=-1 후 공격 AP×2 | this_attack | medium | 복합
  - r2 | AP/HP+2 | passive | 상성카드=소드댄서N | ∅ | self | modify_stats | AP=+2;HP=+2 | while_on_field | medium | 복합·양방향
  - r3 | AP/HP+2 | passive | 상성카드=질풍의검사 | ∅ | self | modify_stats | AP=+2;HP=+2 | while_on_field | medium | 복합·양방향

### X06963 | 트윈엔젤 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 공격복제 : AP1 이상으로 공격시 상대의 AP로 공격한다. / ☆ 상성카드 : 천공의섬사서. / ☆ 상성효과 : DP/HP+1.
- 특수기술: 공격복제
- 현재 줄(검토 대상):
  - r1 | AP1 이상으로 공격시 상대의 AP로 공격한다 | on_attack | AP1 이상 | ∅ | opponent | other | 상대 AP를 사용해 공격 | this_attack | medium | 공격복제
  - r2 | DP/HP+1 | passive | 상성카드=천공의섬사서 | ∅ | self | modify_stats | DP=+1;HP=+1 | while_on_field | medium | 복합·상성

### X06964 | 포이즌위치 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 치명공격 : AP1 이상으로 공격시 상대의 HP=1. / ☆ 상성유닛 : 말렉의마녀. / ☆ 상성효과 : 말렉의마녀에게 AP/HP+2, +10%의 효과를 줍니다.
- 특수기술: 치명공격
- 현재 줄(검토 대상):
  - r1 | AP1 이상으로 공격시 상대의 HP=1 | on_attack | AP1 이상 | ∅ | opponent | set_stats | HP=1 | n_turns:1 | high | ∅
  - r2 | 말렉의마녀에게 AP/HP+2, +10%의 효과를 줍니다 | passive | 상성유닛=말렉의마녀 | ∅ | other | modify_stats | AP=+2;HP=+2 | while_on_field | medium | 복합·+10% 항목 불명

### X06965 | 뱀파이어로드 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: ★ 흡혈공격 : AP 1 이상으로 공격시 상대에게 준 HP 데미지의 50%를(올림) 자신의 HP에 더한다. / ☆ 상성효과 : HP+2. / ☆ 상성카드 : 흡혈귀의관.
- 특수기술: 흡혈공격
- 현재 줄(검토 대상):
  - r1 | AP 1 이상으로 공격시 상대에게 준 HP 데미지의 50%를(올림) 자신의 HP에 더한다 | on_attack | AP 1 이상 | ∅ | self | modify_stats | HP=상대에게 준 HP 데미지의 50%(올림) | this_attack | medium | 복합·흡혈
  - r2 | HP+2 | passive | 상성카드=흡혈귀의관 | ∅ | self | modify_stats | HP=+2 | while_on_field | medium | 상성

### X06966 | 용대학생 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 코인적중 / AP1이상으로 공격시, 각자의 코인 뜬 수가 같으면 방어유닛 행동불능으로 아군 필드 맨뒤 이동. / 상성카드 : 수험생의다트
- 특수기술: 코인적중
- 현재 줄(검토 대상):
  - r1 | AP1이상으로 공격시, 각자의 코인 뜬 수가 같으면 방어유닛 행동불능으로 아군 필드 맨뒤 이동 | on_attack | AP1이상, 각자의 코인 앞면 수가 같음 | ∅ | opponent | move_card | 방어 유닛 행동불능으로 아군 필드 맨뒤 이동 | instant | medium | 복합·행동불능/이동
  - r2 | 상성카드 : 수험생의다트 | passive | ∅ | ∅ | equipped_unit | none | ∅ | instant | high | 효과 없음/안내

### X06967 | 라둔백작 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: ☆ 상성효과 : 계약의복수자에게 AP/HP+2, +10%의 효과를 주고, 계약의복수자로부터 AP+3 효과를 받습니다. / ☆ 상성유닛 : 계약의복수자.
- 특수기술: 일반공격
- 현재 줄(검토 대상):
  - r1 | 계약의복수자에게 AP/HP+2, +10%의 효과를 주고 | passive | 상성유닛=계약의복수자 | ∅ | other | modify_stats | AP=+2;HP=+2 | while_on_field | medium | 복합·+10% 적용 항목 불명
  - r2 | 계약의복수자로부터 AP+3 효과를 받습니다 | passive | 상성유닛=계약의복수자 | ∅ | self | modify_stats | AP=+3 | while_on_field | medium | 상성

### X06968 | 블러드위치 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 흡혈공격 : AP1 이상으로 공격시 상대에게 준 HP 데미지의 50%를(올림) 자신의 HP에 더한다. / ☆ 상성효과 : / 블러드위치 → 에린 : AP+1, HP+2, DC-1, / 에린 → 블러드위치 : DP/HP+1 AC+1. / ☆ 상성카드 : 에린.
- 특수기술: 흡혈공격
- 현재 줄(검토 대상):
  - r1 | AP1 이상으로 공격시 상대에게 준 HP 데미지의 50%를(올림) 자신의 HP에 더한다 | on_attack | AP1 이상 | ∅ | self | modify_stats | HP=상대에게 준 HP 데미지의 50%(올림) | this_attack | medium | 복합·흡혈
  - r2 | AP+1, HP+2, DC-1 | passive | 상성카드=에린 | ∅ | self | modify_stats | AP=+1;HP=+2 | while_on_field | medium | 복합·방향
  - r3 | DC-1 | passive | 상성카드=에린 | ∅ | self | modify_coin | dp_coin=-1 | while_on_field | medium | 상성
  - r4 | DP/HP+1, AC+1 | passive | 상성카드=블러드위치 | ∅ | self | modify_stats | DP=+1;HP=+1 | while_on_field | medium | 복합·방향
  - r5 | AC+1 | passive | 상성카드=블러드위치 | ∅ | self | modify_coin | ap_coin=+1 | while_on_field | medium | 상성

### X06969 | 매직오션일 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 혼란공격 : AP1 이상으로 공격시 상대의 AP와 HP가 바뀐다. / ☆ 상성효과 : / 매직오션일 → 사이클론그릭N : AP/HP+2, / 사이클론그릭N → 매직오션일 : HP+3. / ☆ 상성카드 : 사이클론그릭N.
- 특수기술: 혼란공격
- 현재 줄(검토 대상):
  - r1 | AP1 이상으로 공격시 상대의 AP와 HP가 바뀐다 | on_attack | AP1 이상 | ∅ | opponent | swap_stats | AP↔HP | n_turns:1 | high | ∅
  - r2 | AP/HP+2 | passive | 상성카드=사이클론그릭N | ∅ | self | modify_stats | AP=+2;HP=+2 | while_on_field | medium | 복합·방향
  - r3 | HP+3 | passive | 상성카드=매직오션일 | ∅ | self | modify_stats | HP=+3 | while_on_field | medium | 방향

### X06970 | 바이칼츠 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 연속공격 : AP1 이상으로 공격시 AP 1 감소후 x2 의 AP로 공격한다. / ▶ 상성효과 / 부족매사냥꾼 → 바이칼츠 : AC+1, HP+1 / 바이칼츠 → 부족매사냥꾼 : AP/HP+2
- 특수기술: 연속공격
- 현재 줄(검토 대상):
  - r1 | AP1 이상으로 공격시 AP 1 감소후 x2 의 AP로 공격한다 | on_attack | AP1 이상 | ∅ | self | modify_stats | AP=-1 후 공격 AP×2 | this_attack | medium | 복합·연속공격
  - r2 | AC+1, HP+1 | passive | 부족매사냥꾼과 바이칼츠 상성 | ∅ | self | modify_stats | HP=+1 | while_on_field | medium | 복합·방향
  - r3 | AC+1 | passive | 부족매사냥꾼과 바이칼츠 상성 | ∅ | self | modify_coin | ap_coin=+1 | while_on_field | medium | 상성
  - r4 | AP/HP+2 | passive | 바이칼츠와 부족매사냥꾼 상성 | ∅ | self | modify_stats | AP=+2;HP=+2 | while_on_field | medium | 복합·방향

### X06971 | 안데빌의마녀 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 노화공격 : AP1 이상으로 공격시 상대의 AP-2. / ☆ 상성카드 : 쥬니스. / ☆ 상성효과 : / 안데빌의마녀 → 쥬니스 : AP+1, HP+2, AC+1, / 쥬니스 → 안데빌의마녀 : AP+2, HC-2.
- 특수기술: 노화공격
- 현재 줄(검토 대상):
  - r1 | AP1 이상으로 공격시 상대의 AP-2 | on_attack | AP1 이상 | ∅ | opponent | modify_stats | AP=-2 | n_turns:1 | high | ∅
  - r2 | 안데빌의마녀 → 쥬니스 : AP+1, HP+2, AC+1 | passive | 상성카드=쥬니스 | ∅ | self | modify_stats | AP=+1;HP=+2;ap_coin=+1 | while_on_field | medium | 상성 복합 수치
  - r3 | 쥬니스 → 안데빌의마녀 : AP+2, HC-2 | passive | 상성카드=쥬니스 | ∅ | self | modify_stats | AP=+2;hp_coin=-2 | while_on_field | medium | 상성 복합 수치

### X06972 | 스렌 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 주문봉쇄 : AP1 이상으로 공격시 상대가 마법이면 상대는 AP,DP=0 이 된다. / ☆ 상성효과 : 스렌 → 에린 : AP/HP+2, AC+1. / ☆ 상성카드 : 에린.
- 특수기술: 주문봉쇄
- 현재 줄(검토 대상):
  - r1 | AP1 이상으로 공격시 상대가 마법이면 상대는 AP,DP=0 이 된다 | on_attack | AP1 이상, 상대가 마법 | ∅ | opponent | set_stats | AP=0;DP=0 | n_turns:1 | medium | 복합 조건
  - r2 | 스렌 → 에린 : AP/HP+2, AC+1 | passive | 상성카드=에린 | ∅ | self | modify_stats | AP=+2;HP=+2;ap_coin=+1 | while_on_field | medium | 상성 복합 수치

### X06973 | 크루닝세이렌 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 2차 강화 유닛 특징 / 2차 강화 카드가 필드에 있으면 다음턴 부터 일반지형과 같이 무소울1 유소울1을 생성합니다.(지형과 같은 기능) / 상성카드 : 시엘로 / 상성효과 : 시엘로를 장착하면 AP/HP+1 효과를 받습니다.
- 특수기술: 일반공격
- 현재 줄(검토 대상):
  - r1 | 2차 강화 카드가 필드에 있으면 다음턴 부터 일반지형과 같이 무소울1 유소울1을 생성합니다. | turn_start | 2차 강화 카드가 필드에 있음 | ∅ | own_player | other | 다음 턴부터 무소울 1 및 유소울 1 생성 | while_on_field | medium | 지형과 같은 생성 기능, operation 직접 대응 없음
  - r2 | 시엘로를 장착하면 AP/HP+1 효과를 받습니다. | passive | 시엘로 장착 | ∅ | self | modify_stats | AP=+1;HP=+1 | while_equipped | medium | 상성 장착 효과

### X06974 | 하이드루이드 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 야수조련 / AP1 이상으로 공격시 상대가 야수면 상대는 AP,DP=0. / 2차 강화 유닛 특징 / 2차 강화 카드가 필드에 있으면 다음턴 부터 일반지형과 같이 무소울1 유소울1을 생성합니다.(지형과 같은 기능) / 상성카드 : 드루이드로드 / 상성효과 : 드루이드로드를 장착하면 AP/HP+1 효과를 받습니다.
- 특수기술: 야수조련
- 현재 줄(검토 대상):
  - r1 | AP1 이상으로 공격시 상대가 야수면 상대는 AP,DP=0. | on_attack | AP 1 이상 공격; 상대가 야수 | ∅ | enemy_field_unit_1 | set_stats | AP=0, DP=0 | n_turns:1 | medium | 야수조련
  - r2 | 2차 강화 카드가 필드에 있으면 다음턴 부터 일반지형과 같이 무소울1 유소울1을 생성합니다 | passive | 2차 강화 카드가 필드에 존재 | ∅ | own_player | generate_soul | 다음 턴부터 무소울1+유소울1 생성 | while_on_field | medium | 2차 강화 유닛; 지형과 같은 기능
  - r3 | 드루이드로드를 장착하면 AP/HP+1 효과를 받습니다. | passive | 상성카드=드루이드로드 | ∅ | self | modify_stats | AP+1, HP+1 | while_on_field | medium | 상성효과

### X06975 | 신기루요정 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 주문제압 / AP1이상으로 공격시 상대가 마법이면 공격 후 상대 AP,DP=0,HP=1. / 2차 강화 유닛 특징 / 2차 강화 카드가 필드에 있으면 다음턴 부터 일반지형과 같이 무소울1 유소울1을 생성합니다.(지형과 같은 기능)
- 특수기술: 주문제압
- 현재 줄(검토 대상):
  - r1 | AP1이상으로 공격시 상대가 마법이면 공격 후 상대 AP,DP=0,HP=1. | on_attack | AP1이상, 상대가 마법 | ∅ | opponent | set_stats | AP=0;DP=0;HP=1 | n_turns:1 | medium | 복합 조건
  - r2 | 2차 강화 카드가 필드에 있으면 다음턴 부터 일반지형과 같이 무소울1 유소울1을 생성합니다. | turn_start | 2차 강화 카드가 필드에 있음 | ∅ | own_player | other | 다음 턴부터 무소울 1 및 유소울 1 생성 | while_on_field | medium | 지형과 같은 생성 기능

### X06976 | 태양의정령 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 솔생성 / AP1 이상으로 공격시 자신의 속성 소울 1개를 다음턴에 추가한다. / 2차 강화 유닛 특징 / 2차 강화 카드가 필드에 있으면 다음턴 부터 일반지형과 같이 무소울1 유소울1을 생성합니다.(지형과 같은 기능)
- 특수기술: 솔생성
- 현재 줄(검토 대상):
  - r1 | AP1 이상으로 공격시 자신의 속성 소울 1개를 다음턴에 추가한다. | on_attack | AP1 이상 | ∅ | own_player | generate_soul | 자신 속성 소울 +1 | n_turns:1 | high | ∅
  - r2 | 2차 강화 카드가 필드에 있으면 다음턴 부터 일반지형과 같이 무소울1 유소울1을 생성합니다. | turn_start | 2차 강화 카드가 필드에 있음 | ∅ | own_player | other | 다음 턴부터 무소울 1 및 유소울 1 생성 | while_on_field | medium | 지형과 같은 생성 기능

### X06977 | 시엔 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 서먼아이템 : AP 1 이상 공격시, 아군 핸드 1번슬롯 카드를 장착 제한이 없는 무소울 아이템 카드로 랜덤하게 교체(1번슬롯에 카드 없으면 효과 없음). / ☆ 상성효과 : 시온에게 AP/DP/HP+1의 효과를 주고, 시온으로부터 AP/DP/HP+1의 효과를 받습니다. / ☆ 상성카드 : 시온.
- 특수기술: 서먼아이템
- 현재 줄(검토 대상):
  - r1 | AP 1 이상 공격시, 아군 핸드 1번슬롯 카드를 장착 제한이 없는 무소울 아이템 카드로 랜덤하게 교체 | on_attack | AP 1 이상 공격; 아군 핸드 1번 슬롯 카드 존재 | ∅ | ally_hand_card_one | transform_card | 슬롯 1 카드→장착 제한 없는 무소울 아이템으로 랜덤 교체 | instant | medium | 서먼아이템
  - r2 | 시온에게 AP/DP/HP+1의 효과를 주고 | passive | 상성카드=시온 | ∅ | other | modify_stats | AP+1, DP+1, HP+1 | while_on_field | medium | 상성효과
  - r3 | 시온으로부터 AP/DP/HP+1의 효과를 받습니다. | passive | 상성카드=시온 | ∅ | self | modify_stats | AP+1, DP+1, HP+1 | while_on_field | medium | 상성효과

### X06978 | 블랙윙 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 마스터콜링 / 자신 파괴시 아군 핸드 1번이 빈 공간이면 해당 공간 에 스페셜 등급의 마법, 아이템 카드 1을 랜덤하게 생성. / 핸드 1번이 빈 공간이 아니면 아군 필드 다음 위치에 스페셜 등급의 유닛 1을 행동불능으로 소환. / ▶ 마법/아이템 목록 : 해골투척, 영혼교체, 홀오브어비스, 야칼의선택, 데스코덱 / ▶ 유닛 목록 : 본드래곤, 타락천사, 스컬아머킹, 둠로드, 스컬둠터틀, 하데스, 흑련, 아이바
- 특수기술: 마스터콜링
- 현재 줄(검토 대상):
  - r1 | 자신 파괴시 아군 핸드 1번이 빈 공간이면 | on_destroy | 아군 핸드 1번이 빈 공간 | ∅ | ally_hand_card_one | create_card | 스페셜 등급 마법/아이템 1장 랜덤 생성 | instant | medium | 복합
  - r2 | 핸드 1번이 빈 공간이 아니면 아군 필드 다음 위치에 스페셜 등급의 유닛 1을 행동불능으로 소환 | on_destroy | 아군 핸드 1번이 비어 있지 않음 | ∅ | next_ally_field_unit | create_card | 스페셜 등급 유닛 1장 행동불능 소환 | instant | medium | 복합

### X06979 | 크노즈 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 마스터콜링 / 자신 파괴시 아군 핸드 1번이 빈 공간이면 해당 공간 에 스페셜 등급의 마법, 아이템 카드 1을 랜덤하게 생성. / 핸드 1번이 빈 공간이 아니면 아군 필드 다음 위치에 스페셜 등급의 유닛 1을 행동불능으로 소환. / ▶ 마법/아이템 목록 : 트윈볼케이노, 플레어윈드, 피닉스스톰, 킨타노의갈망, 플레어플래그 / ▶ 유닛 목록 : 히드라, 아크데빌, 인페르노스톤, 드래곤로드, 레드드래곤, 라리크, 연화, 메사
- 특수기술: 마스터콜링
- 현재 줄(검토 대상):
  - r1 | 자신 파괴시 아군 핸드 1번이 빈 공간이면 | on_destroy | 아군 핸드 1번이 빈 공간 | ∅ | ally_hand_card_one | create_card | 스페셜 등급 마법/아이템 1장 랜덤 생성 | instant | medium | 복합
  - r2 | 핸드 1번이 빈 공간이 아니면 아군 필드 다음 위치에 스페셜 등급의 유닛 1을 행동불능으로 소환 | on_destroy | 아군 핸드 1번이 비어 있지 않음 | ∅ | next_ally_field_unit | create_card | 스페셜 등급 유닛 1장 행동불능 소환 | instant | medium | 복합

### X06980 | 네웨토 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 마스터콜링 / 자신 파괴시 아군 핸드 1번이 빈 공간이면 해당 공간 에 스페셜 등급의 마법, 아이템 카드 1을 랜덤하게 생성. / 핸드 1번이 빈 공간이 아니면 아군 필드 다음 위치에 스페셜 등급의 유닛 1을 행동불능으로 소환. / ▶ 마법/아이템 목록 : 전투혼란, 미라클미러, 프리징, 디미온의노래, 리플링큐브 / ▶ 유닛 목록 : 시서펜트, 타이탄, 티니아, 레비아탄, 넵튠, 폰토스, 소류, 유캔골
- 특수기술: 마스터콜링
- 현재 줄(검토 대상):
  - r1 | 자신 파괴시 아군 핸드 1번이 빈 공간이면 | on_destroy | 아군 핸드 1번이 빈 공간 | ∅ | ally_hand_card_one | create_card | 스페셜 등급 마법/아이템 1장 랜덤 생성 | instant | medium | 복합
  - r2 | 핸드 1번이 빈 공간이 아니면 아군 필드 다음 위치에 스페셜 등급의 유닛 1을 행동불능으로 소환 | on_destroy | 아군 핸드 1번이 비어 있지 않음 | ∅ | next_ally_field_unit | create_card | 스페셜 등급 유닛 1장 행동불능 소환 | instant | medium | 복합

### X06981 | 플로에모크 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 마스터콜링 / 자신 파괴시 아군 핸드 1번이 빈 공간이면 해당 공간 에 스페셜 등급의 마법, 아이템 카드 1을 랜덤하게 생성. / 핸드 1번이 빈 공간이 아니면 아군 필드 다음 위치에 스페셜 등급의 유닛 1을 행동불능으로 소환. / ▶ 마법/아이템 목록 : 흉내내기, 자연의반격, 폴리모프, 샤와타의그물, 녹수정목상 / ▶ 유닛 목록 : 포레스트웜, 엘더엘프, 네추럴마스터, 비스트마스터, 브리루탄, 플로라, 아림, 사케크리에
- 특수기술: 마스터콜링
- 현재 줄(검토 대상):
  - r1 | 자신 파괴시 아군 핸드 1번이 빈 공간이면 해당 공간 에 스페셜 등급의 마법, 아이템 카드 1을 랜덤하게 생성 | on_destroy | 아군 핸드 1번이 빈 공간 | ∅ | own_player | create_card | pool=흉내내기, 자연의반격, 폴리모프, 샤와타의그물, 녹수정목상;destination=아군 핸드 1번;selection=random;grade=스페셜;count=1 | instant | medium | 마스터콜링. 원문 카드 목록: 흉내내기, 자연의반격, 폴리모프, 샤와타의그물, 녹수정목상
  - r2 | 핸드 1번이 빈 공간이 아니면 아군 필드 다음 위치에 스페셜 등급의 유닛 1을 행동불능으로 소환 | on_destroy | 아군 핸드 1번이 빈 공간이 아님 | ∅ | next_ally_field_unit | create_card | pool=포레스트웜, 엘더엘프, 네추럴마스터, 비스트마스터, 브리루탄, 플로라, 아림, 사케크리에;grade=스페셜;count=1;status=행동불능 | instant | medium | 마스터콜링. 다음 위치 소환. 원문 카드 목록: 포레스트웜, 엘더엘프, 네추럴마스터, 비스트마스터, 브리루탄, 플로라, 아림, 사케크리에

### X06982 | 이레제 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 마스터콜링 / 자신 파괴시 아군 핸드 1번이 빈 공간이면 해당 공간 에 스페셜 등급의 마법, 아이템 카드 1을 랜덤하게 생성. / 핸드 1번이 빈 공간이 아니면 아군 필드 다음 위치에 스페셜 등급의 유닛 1을 행동불능으로 소환. / ▶ 마법/아이템 목록 : 드래곤슬라이, 워커맨드, 방어진분쇄, 소르다스의검, 아너버클러 / ▶ 유닛 목록 : 드래곤나이트, 실버드래곤, 아크위자드, 그랜스마스터, 울티메이터, 엠페러배틀쉽, 백선향, 길단
- 특수기술: 마스터콜링
- 현재 줄(검토 대상):
  - r1 | 자신 파괴시 아군 핸드 1번이 빈 공간이면 해당 공간 에 스페셜 등급의 마법, 아이템 카드 1을 랜덤하게 생성 | on_destroy | 아군 핸드 1번이 빈 공간 | ∅ | own_player | create_card | pool=드래곤슬라이, 워커맨드, 방어진분쇄, 소르다스의검, 아너버클러;destination=아군 핸드 1번;selection=random;grade=스페셜;count=1 | instant | medium | 마스터콜링. 원문 카드 목록: 드래곤슬라이, 워커맨드, 방어진분쇄, 소르다스의검, 아너버클러
  - r2 | 핸드 1번이 빈 공간이 아니면 아군 필드 다음 위치에 스페셜 등급의 유닛 1을 행동불능으로 소환 | on_destroy | 아군 핸드 1번이 빈 공간이 아님 | ∅ | next_ally_field_unit | create_card | pool=드래곤나이트, 실버드래곤, 아크위자드, 그랜스마스터, 울티메이터, 엠페러배틀쉽, 백선향, 길단;grade=스페셜;count=1;status=행동불능 | instant | medium | 마스터콜링. 다음 위치 소환. 원문 카드 목록: 드래곤나이트, 실버드래곤, 아크위자드, 그랜스마스터, 울티메이터, 엠페러배틀쉽, 백선향, 길단

### X06983 | 이르 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 마스터콜링 / 자신 파괴시 아군 핸드 1번이 빈 공간이면 해당 공간 에 스페셜 등급의 마법, 아이템 카드 1을 랜덤하게 생성. / 핸드 1번이 빈 공간이 아니면 아군 필드 다음 위치에 스페셜 등급의 유닛 1을 행동불능으로 소환. / ▶ 마법/아이템 목록 : 유적지의석상, 뒤엉킨늪, 대지폭발, 이팜노브결계, 어스포실 / ▶ 유닛 목록 : 샌드웜, 라, 레스베르크, 어스드래곤, 아라베스크, 펜릴, 황하린, 테미란
- 특수기술: 마스터콜링
- 현재 줄(검토 대상):
  - r1 | 자신 파괴시 아군 핸드 1번이 빈 공간이면 해당 공간 에 스페셜 등급의 마법, 아이템 카드 1을 랜덤하게 생성 | on_destroy | 아군 핸드 1번이 빈 공간 | ∅ | own_player | create_card | pool=유적지의석상, 뒤엉킨늪, 대지폭발, 이팜노브결계, 어스포실;destination=아군 핸드 1번;selection=random;grade=스페셜;count=1 | instant | medium | 마스터콜링. 원문 카드 목록: 유적지의석상, 뒤엉킨늪, 대지폭발, 이팜노브결계, 어스포실
  - r2 | 핸드 1번이 빈 공간이 아니면 아군 필드 다음 위치에 스페셜 등급의 유닛 1을 행동불능으로 소환 | on_destroy | 아군 핸드 1번이 빈 공간이 아님 | ∅ | next_ally_field_unit | create_card | pool=샌드웜, 라, 레스베르크, 어스드래곤, 아라베스크, 펜릴, 황하린, 테미란;grade=스페셜;count=1;status=행동불능 | instant | medium | 마스터콜링. 다음 위치 소환. 원문 카드 목록: 샌드웜, 라, 레스베르크, 어스드래곤, 아라베스크, 펜릴, 황하린, 테미란

### X06984 | 헤케드 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 마스터콜링 / 자신 파괴시 아군 핸드 1번이 빈 공간이면 해당 공간 에 스페셜 등급의 마법, 아이템 카드 1을 랜덤하게 생성. / 핸드 1번이 빈 공간이 아니면 아군 필드 다음 위치에 스페셜 등급의 유닛 1을 행동불능으로 소환. / ▶ 마법/아이템 목록 : 선의부활, 구원의빛, 카르티나의창, 천상의악보 / ▶ 유닛 목록 : 아크엔젤, 골드드래곤, 메시아, 데몬체이서, 발드르, 금령, 프링콘
- 특수기술: 마스터콜링
- 현재 줄(검토 대상):
  - r1 | 자신 파괴시 아군 핸드 1번이 빈 공간이면 해당 공간 에 스페셜 등급의 마법, 아이템 카드 1을 랜덤하게 생성 | on_destroy | 아군 핸드 1번이 빈 공간 | ∅ | own_player | create_card | pool=선의부활, 구원의빛, 카르티나의창, 천상의악보;destination=아군 핸드 1번;selection=random;grade=스페셜;count=1 | instant | medium | 마스터콜링. 원문 카드 목록: 선의부활, 구원의빛, 카르티나의창, 천상의악보
  - r2 | 핸드 1번이 빈 공간이 아니면 아군 필드 다음 위치에 스페셜 등급의 유닛 1을 행동불능으로 소환 | on_destroy | 아군 핸드 1번이 빈 공간이 아님 | ∅ | next_ally_field_unit | create_card | pool=아크엔젤, 골드드래곤, 메시아, 데몬체이서, 발드르, 금령, 프링콘;grade=스페셜;count=1;status=행동불능 | instant | medium | 마스터콜링. 다음 위치 소환. 원문 카드 목록: 아크엔젤, 골드드래곤, 메시아, 데몬체이서, 발드르, 금령, 프링콘

### X06987 | 아이바 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 어둠의부름 / 적 1파괴시, 아군 소각장 카드 4장 소각 후 아군 필드 다음 위치에 마왕의홀을 착용한 암흑광신도(홀수레벨 파괴시) 또는 다크템플러(짝수레벨 파괴시) 1을 소환. / 기선제압 / 적군이 아군보다 이하 레벨일 경우 데미지를 1 덜 받는다.
- 특수기술: 어둠의부름/기선제압
- 현재 줄(검토 대상):
  - r1 | 적 1파괴시, 아군 소각장 카드 4장 소각 | on_kill | 적 유닛 1 파괴시 | ∅ | ally_discard_pile | discard_card | count=4;from=아군 소각장 | instant | high | 적 유닛 파괴 조건을 source_span에 포함. 뒤의 소환보다 먼저 처리.
  - r2 | 아군 필드 다음 위치에 마왕의홀을 착용한 암흑광신도(홀수레벨 파괴시) 또는 다크템플러(짝수레벨 파괴시) 1을 소환 | on_kill | 파괴한 적 레벨 홀수/짝수에 따라 소환 유닛 결정 | ∅ | next_ally_field_unit | create_card | count=1;odd=마왕의홀 장착 암흑광신도;even=마왕의홀 장착 다크템플러 | instant | medium | 다음 위치 소환. 소환 유닛 및 장착 아이템은 파괴한 적 레벨의 홀짝으로 결정.
  - r3 | 적군이 아군보다 이하 레벨일 경우 데미지를 1 덜 받는다 | on_damaged | 상대 레벨≤자신 레벨 | ∅ | self | reduce_damage_taken | 1 | this_attack | high | 기선제압. 공격/방어 전투 중 받는 피해 감소.

### X06988 | 메사 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 나락의화염 / 자신 레벨 이하 적 유닛 1 파괴시, 파이어볼, 레벨 넘는 유닛 파괴시 파이어링 아군 필드 맨 뒤에 행불로 소환. / 기선제압 / 적군이 아군보다 이하 레벨일 경우 데미지를 1 덜 받는다.
- 특수기술: 나락의화염/기선제압
- 현재 줄(검토 대상):
  - r1 | 자신 레벨 이하 적 유닛 1 파괴시, 파이어볼 | on_kill | 파괴한 적 유닛 레벨≤자신 레벨 | ∅ | other | unknown | 카드=파이어볼 | instant | low | 원문 구절이 불완전하여 파이어볼의 처리(생성·소환·효과 발동)를 확정할 수 없음.
  - r2 | 레벨 넘는 유닛 파괴시 파이어링 아군 필드 맨 뒤에 행불로 소환 | on_kill | 파괴한 적 유닛 레벨>자신 레벨 | ∅ | last_ally_field_unit | create_card | card=파이어링;count=1;status=행동불능 | instant | medium | 맨 뒤 소환. 앞 분기와 구별.
  - r3 | 적군이 아군보다 이하 레벨일 경우 데미지를 1 덜 받는다 | on_damaged | 상대 레벨≤자신 레벨 | ∅ | self | reduce_damage_taken | 1 | this_attack | high | 기선제압.

### X06989 | 유캔골 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 분노의폭풍 / 적 1파괴시, 적군 핸드 마법 1은 아군 핸드 카드 1로 교체. / 기선제압 / 적군이 아군보다 이하 레벨일 경우 데미지를 1 덜 받는다.
- 특수기술: 분노의폭풍/기선제압
- 현재 줄(검토 대상):
  - r1 | 적 1파괴시, 적군 핸드 마법 1은 아군 핸드 카드 1로 교체 | on_kill | 적 유닛 1 파괴시 | ∅ | enemy_hand_card_one | transform_card | source=적군 핸드 마법 1;replacement=아군 핸드 카드 1 | instant | low | 교체의 양쪽 카드 이동·소각 결과가 원문만으로 불명확하여 처리 방식은 보류.
  - r2 | 적군이 아군보다 이하 레벨일 경우 데미지를 1 덜 받는다 | on_damaged | 상대 레벨≤자신 레벨 | ∅ | self | reduce_damage_taken | 1 | this_attack | high | 기선제압.

### X06991 | 길단 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 무적의철갑 / 적 1 파괴시, 자신의 킬수에 따라 아이템 장착하지 않은 행동 가능한 아군 다음 유닛 아이템 장착. / 기선제압 / 적군이 아군보다 이하 레벨일 경우 데미지를 1 덜 받는다. / ▶ 아이템 장착 조건 : 0kill - 킬러나이프, 1kill - 크로스보우, 2kill - 핼버드,3kill - 캐논, 4kill - 미스릴갑옷, 5kill - 투석기, 6kill - 발리스타, 7kill 이상 - 목조전차).
- 특수기술: 무적의철갑/기선제압
- 현재 줄(검토 대상):
  - r1 | 자신의 킬수에 따라 아이템 장착하지 않은 행동 가능한 아군 다음 유닛 아이템 장착 | on_kill | 적 1 파괴시;자신의 킬 수로 아이템 결정;대상은 아이템 미착용·행동 가능 다음 유닛 | ∅ | next_ally_field_unit | equip_card | 0kill=킬러나이프;1kill=크로스보우;2kill=핼버드;3kill=캐논;4kill=미스릴갑옷;5kill=투석기;6kill=발리스타;7kill+=목조전차 | instant | medium | 원문에 열거된 킬 수별 장착 아이템을 그대로 기록.
  - r2 | 적군이 아군보다 이하 레벨일 경우 데미지를 1 덜 받는다 | on_damaged | 상대 레벨≤자신 레벨 | ∅ | self | reduce_damage_taken | 1 | this_attack | high | 기선제압.

### X06992 | 테미란 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 대지의역사 / 적 1파괴시, 턴 일의 자리 수와 백필드 번호 같은 아군 지형 기암절벽으로 교체. / 기선제압 / 적군이 아군보다 이하 레벨일 경우 데미지를 1 덜 받는다.
- 특수기술: 대지의역사/기선제압
- 현재 줄(검토 대상):
  - r1 | 턴 일의 자리 수와 백필드 번호 같은 아군 지형 기암절벽으로 교체 | on_kill | 적 1 파괴시;턴 일의 자리 수=아군 백필드 지형 번호 | ∅ | ally_backfield_terrain | transform_card | card=기암절벽 | instant | medium | 턴의 1의 자리와 지형 슬롯 번호가 같은 지형을 교체.
  - r2 | 적군이 아군보다 이하 레벨일 경우 데미지를 1 덜 받는다 | on_damaged | 상대 레벨≤자신 레벨 | ∅ | self | reduce_damage_taken | 1 | this_attack | high | 기선제압.

### X06996 | 악령의알 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 성장유닛 / 3턴마다 다음 단계 유닛으로 성장. / 성장목록 / 악령의알 -> 슬레지어 -> 고스트로드 / 핸드에서 필드로 카드를 소환할때, 성장상태가 바로 적용됩니다.
- 특수기술: 일반공격
- 현재 줄(검토 대상):
  - r1 | 3턴마다 다음 단계 유닛으로 성장 | turn_end | 3턴 주기;성장 단계가 남아 있음 | ∅ | self | transform_card | growth=악령의알→슬레지어→고스트로드 | instant | medium | 정확한 주기 기준 시점과 3턴 카운트 갱신 시점은 미확정.
  - r2 | 핸드에서 필드로 카드를 소환할때, 성장상태가 바로 적용됩니다 | on_summon | 핸드에서 필드로 소환 | ∅ | self | transform_card | growth=현재 성장 단계 즉시 적용 | instant | medium | 성장 상태의 소환 시 적용. 구체적 성장 단계 계산은 미확정.

### X06997 | 퓨리솔져 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 성장유닛 / 3턴마다 다음 단계 유닛으로 성장. / 성장목록 / 퓨리솔져 -> 버서커 -> 이블나이트 / 핸드에서 필드로 카드를 소환할때, 성장상태가 바로 적용됩니다.
- 특수기술: 일반공격
- 현재 줄(검토 대상):
  - r1 | 3턴마다 다음 단계 유닛으로 성장 | turn_end | 3턴 주기;성장 단계가 남아 있음 | ∅ | self | transform_card | growth=퓨리솔져→버서커→이블나이트 | instant | medium | 정확한 주기 기준 시점과 3턴 카운트 갱신 시점은 미확정.
  - r2 | 핸드에서 필드로 카드를 소환할때, 성장상태가 바로 적용됩니다 | on_summon | 핸드에서 필드로 소환 | ∅ | self | transform_card | growth=현재 성장 단계 즉시 적용 | instant | medium | 성장 상태의 소환 시 적용. 구체적 성장 단계 계산은 미확정.

### X06998 | 물방울정령 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 성장유닛 / 3턴마다 다음 단계 유닛으로 성장. / 성장목록 / 물방울정령 -> 미뤼미르 -> 빙검의여신 / 핸드에서 필드로 카드를 소환할때, 성장상태가 바로 적용됩니다.
- 특수기술: 일반공격
- 현재 줄(검토 대상):
  - r1 | 3턴마다 다음 단계 유닛으로 성장 | turn_end | 3턴 주기;성장 단계가 남아 있음 | ∅ | self | transform_card | growth=물방울정령→미뤼미르→빙검의여신 | instant | medium | 정확한 주기 기준 시점과 3턴 카운트 갱신 시점은 미확정.
  - r2 | 핸드에서 필드로 카드를 소환할때, 성장상태가 바로 적용됩니다 | on_summon | 핸드에서 필드로 소환 | ∅ | self | transform_card | growth=현재 성장 단계 즉시 적용 | instant | medium | 성장 상태의 소환 시 적용. 구체적 성장 단계 계산은 미확정.

### X07000 | 래빗파이터 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 용맹공격 : 자신보다 높거나 같은 레벨을 공격시 자신의 AP+1. / ☆ 상성효과 : 멀리보는로이에게 AP/HP+2, +10%의 효과를 주고 멀리보는로이로 부터 AP/DP/HP+1의 효과를 받습니다. / ☆ 상성유닛 : 멀리보는로이.
- 특수기술: 용맹공격
- 현재 줄(검토 대상):
  - r1 | 자신보다 높거나 같은 레벨을 공격시 자신의 AP+1 | on_attack | 상대 레벨≥자신 레벨 | ∅ | opponent | add_bonus_damage | 1 | this_attack | high | 용맹공격.
  - r2 | 멀리보는로이에게 AP/HP+2 | passive | 상성유닛=멀리보는로이 | ∅ | other | modify_stats | ap=+2;hp=+2 | while_on_field | medium | 이름으로 지정된 상성 유닛 대상. 허용 target에 이름 지정 전용값이 없어 other로 기록.
  - r3 | +10% | passive | 상성유닛=멀리보는로이 | ∅ | other | modify_coin | coin_rate=+10% | while_on_field | low | 증가 대상 수치의 종류가 원문에 명시되지 않아 +10%만 기록.
  - r4 | 멀리보는로이로 부터 AP/DP/HP+1의 효과를 받습니다 | passive | 상성유닛=멀리보는로이 | ∅ | self | modify_stats | ap=+1;dp=+1;hp=+1 | while_on_field | high | 상성효과 수신.

### X07001 | 릴리아 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 성장유닛 / 3턴마다 다음 단계 유닛으로 성장. / 성장목록 / 릴리아 -> 포레스템프터 -> 체시아 / 핸드에서 필드로 카드를 소환할때, 성장상태가 바로 적용됩니다.
- 특수기술: 일반공격
- 현재 줄(검토 대상):
  - r1 | 3턴마다 다음 단계 유닛으로 성장 | turn_end | 3턴 주기;성장 단계가 남아 있음 | ∅ | self | transform_card | growth=릴리아→포레스템프터→체시아 | instant | medium | 정확한 주기 기준 시점과 3턴 카운트 갱신 시점은 미확정.
  - r2 | 핸드에서 필드로 카드를 소환할때, 성장상태가 바로 적용됩니다 | on_summon | 핸드에서 필드로 소환 | ∅ | self | transform_card | growth=현재 성장 단계 즉시 적용 | instant | medium | 성장 상태의 소환 시 적용. 구체적 성장 단계 계산은 미확정.

### X07004 | 방랑검사 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 성장유닛 / 3턴마다 다음 단계 유닛으로 성장. / 성장목록 / 방랑검사 -> 마물사냥꾼 -> 히어로 / 핸드에서 필드로 카드를 소환할때, 성장상태가 바로 적용됩니다.
- 특수기술: 일반공격
- 현재 줄(검토 대상):
  - r1 | 3턴마다 다음 단계 유닛으로 성장 | turn_end | 3턴 주기;성장 단계가 남아 있음 | ∅ | self | transform_card | growth=방랑검사→마물사냥꾼→히어로 | instant | medium | 정확한 주기 기준 시점과 3턴 카운트 갱신 시점은 미확정.
  - r2 | 핸드에서 필드로 카드를 소환할때, 성장상태가 바로 적용됩니다 | on_summon | 핸드에서 필드로 소환 | ∅ | self | transform_card | growth=현재 성장 단계 즉시 적용 | instant | medium | 성장 상태의 소환 시 적용. 구체적 성장 단계 계산은 미확정.

### X07005 | 커리안 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: ▶ 상성효과 :.초보여전사 → 커리안 : AP/HP+2.커리안 → 초보여전사 : HP+1, AC-1
- 특수기술: 일반공격
- 현재 줄(검토 대상):
  - r1 | 초보여전사 → 커리안 : AP/HP+2 | passive | 상성유닛=초보여전사 | ∅ | self | modify_stats | ap=+2;hp=+2 | while_on_field | medium | 상성효과.
  - r2 | 커리안 → 초보여전사 : HP+1 | passive | 상성유닛=커리안 | ∅ | other | modify_stats | hp=+1 | while_on_field | medium | 방향성 상성. 대상은 초보여전사.
  - r3 | AC-1 | passive | 상성유닛=커리안 | ∅ | other | modify_coin | AC=-1 | while_on_field | low | 방향성 상성의 AC 표기. AC의 엔진 의미가 미확정.; 기간정리1210:R4

### X07006 | 키레 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 돌진공격 : 상대를 공격시 자신의 AP에 DP를 더해 공격. / ☆ 상성효과 : / 키레 → 브로큰노움N : AP/DP/HP+1, HC+1, 코인확률+10%, / 브로큰노움N → 키레 : AP/DP/HP+1, C+1. / ☆ 상성카드 : 브로큰노움N.
- 특수기술: 돌진공격
- 현재 줄(검토 대상):
  - r1 | 상대를 공격시 자신의 AP에 DP를 더해 공격 | on_attack | 상대 공격시 | ∅ | self | set_attack_power | attack_power=자신 AP+자신 DP | this_attack | medium | 돌진공격.
  - r2 | 키레 → 브로큰노움N : AP/DP/HP+1 | passive | 상성유닛=브로큰노움N | ∅ | other | modify_stats | ap=+1;dp=+1;hp=+1 | while_on_field | medium | 키레 → 브로큰노움N 방향성 상성. 효과 대상은 브로큰노움N.
  - r3 | HC+1 | passive | 상성유닛=브로큰노움N | ∅ | other | modify_coin | HC=+1 | while_on_field | low | 키레 → 브로큰노움N 방향성 상성. HC 표기의 엔진 의미는 미확정.; 기간정리1210:R4
  - r4 | 코인확률+10% | passive | 상성유닛=브로큰노움N | ∅ | other | modify_coin | coin_rate=+10% | while_on_field | medium | 키레 → 브로큰노움N 방향성 상성.
  - r5 | 브로큰노움N → 키레 : AP/DP/HP+1 | passive | 상성유닛=키레 | ∅ | self | modify_stats | ap=+1;dp=+1;hp=+1 | while_on_field | medium | 브로큰노움N → 키레 방향성 상성. 효과 대상은 키레.
  - r6 | C+1 | passive | 상성유닛=키레 | ∅ | self | modify_coin | C=+1 | while_on_field | low | 브로큰노움N → 키레 방향성 상성. C 표기의 엔진 의미는 미확정.; 기간정리1210:R4

### X07007 | 바위벌레유충 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 성장유닛 / 3턴마다 다음 단계 유닛으로 성장. / 성장목록 / 바위벌레유충 -> 템펠비스트 -> 록바르 / 핸드에서 필드로 카드를 소환할때, 성장상태가 바로 적용됩니다.
- 특수기술: 일반공격
- 현재 줄(검토 대상):
  - r1 | 3턴마다 다음 단계 유닛으로 성장 | turn_end | 3턴 주기;성장 단계가 남아 있음 | ∅ | self | transform_card | growth=바위벌레유충→템펠비스트→록바르 | instant | medium | 정확한 주기 기준 시점과 3턴 카운트 갱신 시점은 미확정.
  - r2 | 핸드에서 필드로 카드를 소환할때, 성장상태가 바로 적용됩니다 | on_summon | 핸드에서 필드로 소환 | ∅ | self | transform_card | growth=현재 성장 단계 즉시 적용 | instant | medium | 성장 상태의 소환 시 적용. 구체적 성장 단계 계산은 미확정.

### X07009 | 견습천사 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 성장유닛 / 3턴마다 다음 단계 유닛으로 성장. / 성장목록 / 견습천사 -> 선샤인레이디 -> 세라핌 / 핸드에서 필드로 카드를 소환할때, 성장상태가 바로 적용됩니다.
- 특수기술: 일반공격
- 현재 줄(검토 대상):
  - r1 | 3턴마다 다음 단계 유닛으로 성장 | turn_end | 3턴 주기;성장 단계가 남아 있음 | ∅ | self | transform_card | growth=견습천사→선샤인레이디→세라핌 | instant | medium | 정확한 주기 기준 시점과 3턴 카운트 갱신 시점은 미확정.
  - r2 | 핸드에서 필드로 카드를 소환할때, 성장상태가 바로 적용됩니다 | on_summon | 핸드에서 필드로 소환 | ∅ | self | transform_card | growth=현재 성장 단계 즉시 적용 | instant | medium | 성장 상태의 소환 시 적용. 구체적 성장 단계 계산은 미확정.

### X07011 | 퓨리코볼드 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 3차 강화 카드는 만능능력 유닛입니다. 따라서, 아이템 착용에 있어서 제한이 전혀 없는 특징을 갖고 있는 유닛입니다. 또한 3차 강화 카드는 자기 레벨 미만의 아이템을 장착할 때 소울을 지불하지 않습니다. / ▶ 해당 유닛은 상성을 가지고 있습니다. / 페이널 → 퓨리코볼드 : AP/DP/HP +1. / 퓨리코볼드 → 페이널 : DC-1, AP +1
- 특수기술: 일반공격
- 현재 줄(검토 대상):
  - r1 | AP/DP/HP +1 | passive | 상성유닛=페이널 | ∅ | self | modify_stats | ap=+1;dp=+1;hp=+1 | while_on_field | medium | 페이널→퓨리코볼드 방향의 효과.
  - r2 | DC-1 | passive | 상성유닛=퓨리코볼드 | ∅ | other | modify_coin | dp_coin=-1 | while_on_field | medium | 퓨리코볼드→페이널 방향의 DC 의미 미확정.; C/AC/DC/HC=코인 계열(사용자 확인 12-10)
  - r3 | AP +1 | passive | 상성유닛=퓨리코볼드 | ∅ | other | modify_stats | ap=+1 | while_on_field | medium | 퓨리코볼드→페이널 방향의 효과.
  - r4 | 따라서, 아이템 착용에 있어서 제한이 전혀 없는 특징을 갖고 있는 유닛입니다. | passive | 3차 강화 유닛 | ∅ | self | equip_rule | item_level_limit=none | while_on_field | high | 만능능력: 아이템 착용 제한 없음.
  - r5 | 자기 레벨 미만의 아이템을 장착할 때 소울을 지불하지 않습니다 | on_equip | 장착 아이템 레벨<자신 레벨;3차 강화 유닛 | ∅ | self | equip_rule | soul_cost=0 | while_on_field | high | 만능능력의 소울 비용 규칙.
