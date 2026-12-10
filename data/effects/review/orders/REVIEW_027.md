# REVIEW_027 — 효과 22개 재검수 (X01742 ~ X01908, 종류: 아이템)

이 작업은 **이미 만들어진 효과 표를 원문과 다시 대조해 틀린 곳을 찾는 일**이다. 새로 분류하는 일이 아니다. 이전 맥락은 없다고 생각하고 아래 순서를 **번호대로** 따른다.

## 순서
1. **`data/effects/review/REVIEW_RULES.md`를 끝까지 읽는다.** 판정 기준·오류 유형·출력 형식이 거기 있다. (읽지 않고 시작하면 결과를 쓸 수 없다.)
2. **`data/effects/orders/LITE_RULES.md`를 끝까지 읽는다.** 허용 값(trigger/target/operation/duration)과 확정 규칙이 거기 있다.
3. 이 파일 아래의 ID 블록을 **위에서부터 하나씩** 읽는다. 블록마다 REVIEW_RULES 3장의 순서(원문 조각 나누기 → 조각마다 대응 줄 찾기 → 줄 점검 → 판정)를 **실제로 수행**한다. 코드·키워드 검색으로 자동 판정하지 않는다.
4. ID마다 판정 한 줄을 `data/effects/review/results/REVIEW_027_verdict.csv`에 쓴다 (OK / FIX / ASK).
5. FIX인 ID는 **그 ID의 줄 전체를 고친 버전**으로 `data/effects/review/results/REVIEW_027_fixrows.csv`에 쓴다 (12열 표준 형식, REVIEW_RULES 6장).
6. 제출 전에 REVIEW_RULES 8장의 자체 점검을 한다.
7. `data/effects/PROGRESS.md` 맨 아래에 한 줄 추가하고, 작업 브랜치 `chatgpt-workspace`에만 저장한다(`main`은 읽기 전용). 그다음 **멈추고** 보고한다. 다음 주문서는 사용자가 지시할 때만 시작한다.

- 결과 파일 1: `data/effects/review/results/REVIEW_027_verdict.csv`
- 결과 파일 2: `data/effects/review/results/REVIEW_027_fixrows.csv` (FIX가 하나도 없으면 헤더만 있는 파일)
- 보고 형식(한 줄): `REVIEW_027 완료. ID 22/22, OK a / FIX b / ASK c, 불확실: X0….`
- 이 파일에 있는 ID만 다룬다. 다른 ID·다른 파일의 내용을 가져와 섞지 않는다.

## 줄 표기법
현재 줄은 `r번호 | source_span | trigger | condition | cost | target | operation | value | duration | confidence | note` 순서다. `∅`는 빈칸이다. 원문의 `/`는 카드 위 줄바꿈 자리이므로 문장을 이어서 읽는다.

---

### X01742 | 럭키코인 | 아이템 | 카드 1장
- 효과문: +1 / =1 / +1 +15%
- 능력_규칙설명: ☆ 상성효과 : 레이디비앙카에게 AP+2, HP+1 효과를 줍니다. / ☆ 상성유닛 : 레이디비앙카.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +1 / =1 / +1 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+1;hp=+1 | while_equipped | high | ∅
  - r2 | =1 | passive | ∅ | ∅ | equipped_unit | set_stats | dp=1 | while_equipped | high | ∅
  - r3 | +15% | passive | ∅ | ∅ | own_player | modify_coin | coin_rate=+15% | while_equipped | high | ∅
  - r4 | 레이디비앙카에게 AP+2, HP+1 효과를 줍니다 | passive | 상성카드=레이디비앙카 | ∅ | equipped_unit | modify_stats | ap=+2;hp=+1 | while_equipped | high | ∅
  - r5 | 상성유닛 : 레이디비앙카 | passive | 상성카드=레이디비앙카 | ∅ | equipped_unit | none | ∅ | instant | high | 기간정리1210:R4b

### X01752 | 갑각충방패 | 아이템 | 카드 1장
- 효과문: 0 / +2 / +1 +5% / 일반공격기술부여
- 능력_규칙설명: ☆ 상성효과 : HP+1. / ☆ 상성카드 : 그릭, 자이언트그릭.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 0 / +2 / +1 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=0;dp=+2;hp=+1 | while_equipped | high | ∅
  - r2 | +5% | passive | ∅ | ∅ | own_player | modify_coin | coin_rate=+5% | while_equipped | high | ∅
  - r3 | 일반공격기술부여 | passive | ∅ | ∅ | equipped_unit | grant_skill | skill=일반공격 | while_equipped | high | ∅
  - r4 | HP+1 | passive | 상성카드=그릭, 자이언트그릭 | ∅ | equipped_unit | modify_stats | hp=+1 | while_equipped | high | ∅
  - r5 | 상성카드 : 그릭, 자이언트그릭 | passive | ∅ | ∅ | equipped_unit | none | ∅ | instant | high | 기간정리1210:R4b

### X01772 | 울트릭로드 | 아이템 | 카드 1장
- 효과문: =4 / =1 / +2 / 기술간파공격부여
- 능력_규칙설명: 기술간파 / AP1 이상으로 공격시 적군 기술 보유 유닛이면 AP,DP = 0이 된다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | =4 | passive | ∅ | ∅ | equipped_unit | set_stats | ap=4 | while_equipped | high | ∅
  - r2 | =1 | passive | ∅ | ∅ | equipped_unit | set_stats | dp=1 | while_equipped | high | ∅
  - r3 | +2 | passive | ∅ | ∅ | equipped_unit | modify_stats | hp=+2 | while_equipped | high | ∅
  - r4 | 기술간파공격부여 | passive | ∅ | ∅ | equipped_unit | grant_skill | skill=기술간파공격 | while_equipped | high | ∅
  - r5 | AP1 이상으로 공격시 적군 기술 보유 유닛이면 AP,DP = 0이 된다 | on_attack | AP ≥ 1; 적군 기술 보유 유닛 | ∅ | opponent | set_stats | ap=0;dp=0 | n_turns:1 | high | ∅

### X01775 | 본플룻 | 아이템 | 카드 1장
- 효과문: +1 / +2 / 0 / 기술간파기술부여
- 능력_규칙설명: 기술간파 / AP1 이상으로 공격시 적군 기술 보유 유닛이면 AP,DP = 0이 된다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +1 / +2 / 0 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+1;dp=+2;hp=0 | while_equipped | high | ∅
  - r2 | 기술간파기술부여 | passive | ∅ | ∅ | equipped_unit | grant_skill | skill=기술간파 | while_equipped | high | ∅
  - r3 | AP1 이상으로 공격시 적군 기술 보유 유닛이면 AP,DP = 0이 된다 | on_attack | AP ≥ 1; 적군 기술 보유 유닛 | ∅ | opponent | set_stats | ap=0;dp=0 | n_turns:1 | high | ∅

### X01778 | 포레스만돌린 | 아이템 | 카드 1장
- 효과문: 0 / ▲1 / +2 / 기술간파기술부여
- 능력_규칙설명: 기술간파 / AP1 이상으로 공격시 적군 기술 보유 유닛이면 AP,DP = 0이 된다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 0 / ▲1 / +2 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=0;dp=▲1;hp=+2 | while_equipped | high | ∅
  - r2 | 기술간파기술부여 | passive | ∅ | ∅ | equipped_unit | grant_skill | skill=기술간파 | while_equipped | high | ∅
  - r3 | AP1 이상으로 공격시 적군 기술 보유 유닛이면 AP,DP = 0이 된다 | on_attack | AP ≥ 1; 적군 기술 보유 유닛 | ∅ | opponent | set_stats | ap=0;dp=0 | n_turns:1 | high | ∅

### X01781 | 그라비티로드 | 아이템 | 카드 1장
- 효과문: +1 / =1 / +1 +5% / 기술간파기술부여
- 능력_규칙설명: 기술간파 / AP1 이상으로 공격시 적군 기술 보유 유닛이면 AP,DP = 0이 된다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +1 / =1 / +1 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+1;hp=+1 | while_equipped | high | ∅
  - r2 | =1 | passive | ∅ | ∅ | equipped_unit | set_stats | dp=1 | while_equipped | high | ∅
  - r3 | +5% | passive | ∅ | ∅ | own_player | modify_coin | coin_rate=+5% | while_equipped | high | ∅
  - r4 | 기술간파기술부여 | passive | ∅ | ∅ | equipped_unit | grant_skill | skill=기술간파 | while_equipped | high | ∅
  - r5 | AP1 이상으로 공격시 적군 기술 보유 유닛이면 AP,DP = 0이 된다 | on_attack | AP ≥ 1; 적군 기술 보유 유닛 | ∅ | opponent | set_stats | ap=0;dp=0 | n_turns:1 | high | ∅

### X01782 | 언데드소드 | 아이템 | 카드 1장
- 효과문: +3 / -1 / +2 / 기술간파기술부여
- 능력_규칙설명: 기술간파 / AP1 이상으로 공격시 적군 기술 보유 유닛이면 AP,DP = 0이 된다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +3 / -1 / +2 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+3;dp=-1;hp=+2 | while_equipped | high | ∅
  - r2 | 기술간파기술부여 | passive | ∅ | ∅ | equipped_unit | grant_skill | skill=기술간파 | while_equipped | high | ∅
  - r3 | AP1 이상으로 공격시 적군 기술 보유 유닛이면 AP,DP = 0이 된다 | on_attack | AP ≥ 1; 적군 기술 보유 유닛 | ∅ | opponent | set_stats | ap=0;dp=0 | n_turns:1 | high | ∅

### X01794 | 빈휩 | 아이템 | 카드 1장
- 효과문: =4 / +2 / 0
- 능력_규칙설명: ☆ 상성효과 : 빈휩 장착시 : 태세킬러N _ HP+4. / ☆ 상성카드 : 태세킬러N.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | =4 | passive | ∅ | ∅ | equipped_unit | set_stats | ap=4 | while_equipped | high | ∅
  - r2 | +2 | passive | ∅ | ∅ | equipped_unit | modify_stats | dp=+2 | while_equipped | high | ∅
  - r3 | HP+4 | passive | 상성카드=태세킬러N | ∅ | equipped_unit | modify_stats | hp=+4 | while_equipped | high | ∅
  - r4 | 상성카드 : 태세킬러N | passive | ∅ | ∅ | equipped_unit | none | ∅ | instant | high | 기간정리1210:R4b

### X01802 | 포이즌나이프 | 아이템 | 카드 1장
- 효과문: 0 / =1 / +3 / 치명공격기술부여
- 능력_규칙설명: 치명공격 : AP1 이상으로 공격시 상대의 HP=1. / ☆ 상성효과 : DP+1, HP+2. / ☆ 상성카드 : 숲의이단아.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | =1 | passive | ∅ | ∅ | equipped_unit | set_stats | dp=1 | while_equipped | high | ∅
  - r2 | +3 | passive | ∅ | ∅ | equipped_unit | modify_stats | hp=+3 | while_equipped | high | ∅
  - r3 | 치명공격기술부여 | passive | ∅ | ∅ | equipped_unit | grant_skill | skill=치명공격 | while_equipped | high | ∅
  - r4 | AP1 이상으로 공격시 상대의 HP=1 | on_attack | AP ≥ 1 | ∅ | opponent | set_stats | hp=1 | n_turns:1 | high | ∅
  - r5 | DP+1, HP+2 | passive | 상성카드=숲의이단아 | ∅ | equipped_unit | modify_stats | dp=+1;hp=+2 | while_equipped | high | ∅
  - r6 | 상성카드 : 숲의이단아 | passive | ∅ | ∅ | equipped_unit | none | ∅ | instant | high | 기간정리1210:R4b

### X01803 | 미스릴갑옷 | 아이템 | 카드 1장
- 효과문: +1 / =2 / =6 / 은폐공격기술부여
- 능력_규칙설명: 은폐공격 : 공격시 자신의 DP+1. / ☆ 상성효과 : AP/HP+2. / ☆ 상성카드 : 배반의기사.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +1 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+1 | while_equipped | high | ∅
  - r2 | =2 | passive | ∅ | ∅ | equipped_unit | set_stats | dp=2 | while_equipped | high | ∅
  - r3 | =6 | passive | ∅ | ∅ | equipped_unit | set_stats | hp=6 | while_equipped | high | ∅
  - r4 | 은폐공격기술부여 | passive | ∅ | ∅ | equipped_unit | grant_skill | skill=은폐공격 | while_equipped | high | ∅
  - r5 | 공격시 자신의 DP+1 | on_attack | ∅ | ∅ | self | modify_stats | dp=+1 | this_attack | high | ∅
  - r6 | AP/HP+2 | passive | 상성카드=배반의기사 | ∅ | equipped_unit | modify_stats | ap=+2;hp=+2 | while_equipped | high | ∅
  - r7 | 상성카드 : 배반의기사 | passive | ∅ | ∅ | equipped_unit | none | ∅ | instant | high | 기간정리1210:R4b

### X01805 | 에너지볼 | 아이템 | 카드 1장
- 효과문: +2 / +1 / +1 / 주문제압기술부여
- 능력_규칙설명: 주문제압 / AP1이상으로 공격시 상대가 마법이면 공격 후 상대 AP,DP=0,HP=1.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +2 / +1 / +1 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+2;dp=+1;hp=+1 | while_equipped | high | ∅
  - r2 | 주문제압기술부여 | passive | ∅ | ∅ | equipped_unit | grant_skill | skill=주문제압 | while_equipped | high | ∅
  - r3 | AP1이상으로 공격시 상대가 마법이면 공격 후 상대 AP,DP=0,HP=1 | on_attack | AP ≥ 1; 상대가 마법 | ∅ | opponent | set_stats | ap=0;dp=0;hp=1 | n_turns:1 | high | ∅

### X01807 | 레드파이프 | 아이템 | 카드 1장
- 효과문: +1 / 0 / +2 / 무기제압기술부여
- 능력_규칙설명: 무기제압 / AP1이상으로 공격시 상대가 장비면 공격 후 상대 AP,DP=0,HP=1.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +1 / 0 / +2 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+1;dp=0;hp=+2 | while_equipped | high | ∅
  - r2 | 무기제압기술부여 | passive | ∅ | ∅ | equipped_unit | grant_skill | skill=무기제압 | while_equipped | high | ∅
  - r3 | AP1이상으로 공격시 상대가 장비면 공격 후 상대 AP,DP=0,HP=1 | on_attack | AP ≥ 1; 상대가 장비 | ∅ | opponent | set_stats | ap=0;dp=0;hp=1 | n_turns:1 | high | ∅

### X01822 | 파도의주술병 | 아이템 | 카드 1장
- 효과문: +1 / =1 / +2 +5%
- 능력_규칙설명: ☆ 상성효과 : 파도의주술병 장착시 : 더블카라베드N _ AP/DP/HP+1, 코인확률+10%. / ☆ 상성카드 : 더블카라베드N.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +1 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+1 | while_equipped | high | ∅
  - r2 | =1 | passive | ∅ | ∅ | equipped_unit | set_stats | dp=1 | while_equipped | high | ∅
  - r3 | +2 | passive | ∅ | ∅ | equipped_unit | modify_stats | hp=+2 | while_equipped | high | ∅
  - r4 | +5% | passive | ∅ | ∅ | own_player | modify_coin | coin_rate=+5% | while_equipped | high | ∅
  - r5 | AP/DP/HP+1 | passive | 상성카드=더블카라베드N; 파도의주술병 장착 | ∅ | equipped_unit | modify_stats | ap=+1;dp=+1;hp=+1 | while_equipped | high | ∅
  - r6 | +10% | passive | 상성카드=더블카라베드N; 파도의주술병 장착 | ∅ | own_player | modify_coin | coin_rate=+10% | while_equipped | high | ∅
  - r7 | 상성카드 : 더블카라베드N | passive | ∅ | ∅ | equipped_unit | none | ∅ | instant | high | 기간정리1210:R4b

### X01830 | 요정의귀걸이 | 아이템 | 카드 1장
- 효과문: 0 / +1 / 0 / 솔생성능력부여
- 능력_규칙설명: 솔생성 / AP1 이상으로 공격시 자신의 속성 소울 1개를 다음턴에 추가한다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 0 / +1 / 0 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=0;dp=+1;hp=0 | while_equipped | high | ∅
  - r2 | 솔생성능력부여 | passive | ∅ | ∅ | equipped_unit | grant_skill | skill=솔생성 | while_equipped | high | ∅
  - r3 | AP1 이상으로 공격시 자신의 속성 소울 1개를 다음턴에 추가한다 | on_attack | AP ≥ 1 | ∅ | own_player | generate_soul | 자신의 속성 소울=1;when=next_turn | instant | high | 다음 턴에 속성 소울 생성

### X01844 | 냉혹의지팡이 | 아이템 | 카드 1장
- 효과문: =5 / 0 / =2 / 기술봉쇄기술부여
- 능력_규칙설명: 기술봉쇄 / AP1 이상으로 공격시 상대의 특수기술이 일반기술로 바뀐다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | =5 | passive | ∅ | ∅ | equipped_unit | set_stats | ap=5 | while_equipped | high | ∅
  - r2 | =2 | passive | ∅ | ∅ | equipped_unit | set_stats | hp=2 | while_equipped | high | ∅
  - r3 | 기술봉쇄기술부여 | passive | ∅ | ∅ | equipped_unit | grant_skill | skill=기술봉쇄 | while_equipped | high | ∅
  - r4 | AP1 이상으로 공격시 상대의 특수기술이 일반기술로 바뀐다 | on_attack | AP ≥ 1 | ∅ | opponent | replace_skill | special_skill=일반기술 | n_turns:1 | high | ∅

### X01864 | 억압의투구 | 아이템 | 카드 1장
- 효과문: 0 / =2 / +1 -5% / 약화공격기술부여
- 능력_규칙설명: 약화공격 / AP1 이상으로 공격시 상대는 AP-1 , DP-1.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | =2 | passive | ∅ | ∅ | equipped_unit | set_stats | dp=2 | while_equipped | high | ∅
  - r2 | +1 | passive | ∅ | ∅ | equipped_unit | modify_stats | hp=+1 | while_equipped | high | ∅
  - r3 | -5% | passive | ∅ | ∅ | own_player | modify_coin | coin_rate=-5% | while_equipped | high | ∅
  - r4 | 약화공격기술부여 | passive | ∅ | ∅ | equipped_unit | grant_skill | skill=약화공격 | while_equipped | high | ∅
  - r5 | AP1 이상으로 공격시 상대는 AP-1 , DP-1 | on_attack | AP ≥ 1 | ∅ | opponent | modify_stats | ap=-1;dp=-1 | n_turns:1 | high | ∅

### X01870 | 재생의창 | 아이템 | 카드 1장
- 효과문: +2 / 0 / +1 +5% / 재생능력부여
- 능력_규칙설명: 재생능력 : 공격시 자신의 HP+1. / ☆ 상성효과 : 재생의창 장착시 : 하쉬롯트N _ HP+3, 코인확률+10%. / ☆ 상성카드 : 하쉬롯트N.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +2 / 0 / +1 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+2;dp=0;hp=+1 | while_equipped | high | ∅
  - r2 | +5% | passive | ∅ | ∅ | own_player | modify_coin | coin_rate=+5% | while_equipped | high | ∅
  - r3 | 재생능력부여 | passive | ∅ | ∅ | equipped_unit | grant_skill | skill=재생능력 | while_equipped | high | ∅
  - r4 | 공격시 자신의 HP+1 | on_attack | ∅ | ∅ | self | modify_stats | hp=+1 | this_attack | high | ∅
  - r5 | HP+3 | passive | 상성카드=하쉬롯트N; 재생의창 장착 | ∅ | equipped_unit | modify_stats | hp=+3 | while_equipped | high | ∅
  - r6 | +10% | passive | ∅ | ∅ | own_player | modify_coin | coin_rate=상성카드=하쉬롯트N; 재생의창 장착 | while_equipped | high | ∅
  - r7 | 상성카드 : 하쉬롯트N | passive | ∅ | ∅ | equipped_unit | none | ∅ | instant | high | 기간정리1210:R4b

### X01872 | 축복의샘물 | 아이템 | 카드 1장
- 효과문: +1 / +1 / +1 / 순환능력부여
- 능력_규칙설명: 순화능력 : AP1 이상으로 공격시 상대 AP가 5 이상이면 공격 후 상대 AP/DP=0. / ☆ 상성효과 : 추기경N이 축복의샘물 장착시 : AP/DP/HP+1. / ☆ 상성카드 : 추기경N.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +1 / +1 / +1 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+1;dp=+1;hp=+1 | while_equipped | high | ∅
  - r2 | 순환능력부여 | passive | ∅ | ∅ | equipped_unit | grant_skill | skill=순환능력 | while_equipped | high | ∅
  - r3 | AP1 이상으로 공격시 상대 AP가 5 이상이면 공격 후 상대 AP/DP=0 | on_attack | AP ≥ 1; 상대 AP ≥ 5 | ∅ | opponent | set_stats | ap=0;dp=0 | n_turns:1 | high | ∅
  - r4 | AP/DP/HP+1 | passive | 상성카드=추기경N; 축복의샘물 장착 | ∅ | equipped_unit | modify_stats | ap=+1;dp=+1;hp=+1 | while_equipped | high | ∅
  - r5 | 상성카드 : 추기경N | passive | ∅ | ∅ | equipped_unit | none | ∅ | instant | high | 기간정리1210:R4b

### X01885 | 모래채찍 | 아이템 | 카드 1장
- 효과문: +5 / =1 / 0
- 능력_규칙설명: ☆ 상성효과 : 모래채찍 장착시 : 태세킬러N _ HP+4. / ☆ 상성카드 : 태세킬러N.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +5 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+5 | while_equipped | high | ∅
  - r2 | =1 | passive | ∅ | ∅ | equipped_unit | set_stats | dp=1 | while_equipped | high | ∅
  - r3 | HP+4 | passive | 상성카드=태세킬러N; 모래채찍 장착 | ∅ | equipped_unit | modify_stats | hp=+4 | while_equipped | high | ∅
  - r4 | 상성카드 : 태세킬러N | passive | ∅ | ∅ | equipped_unit | none | ∅ | instant | high | 기간정리1210:R4b

### X01886 | 황금새장 | 아이템 | 카드 1장
- 효과문: =6 / =1 / +1 / 약화공격기술부여
- 능력_규칙설명: 약화공격 : AP1 이상으로 공격시 상대는 AP-1 , DP-1. / ☆ 상성효과 : 황금새장 장착시 : 블레이드호크N _ HP+3, 코인확률+10%. / ☆ 상성카드 : 블레이드호크N.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | =6 | passive | ∅ | ∅ | equipped_unit | set_stats | ap=6 | while_equipped | high | ∅
  - r2 | =1 | passive | ∅ | ∅ | equipped_unit | set_stats | dp=1 | while_equipped | high | ∅
  - r3 | +1 | passive | ∅ | ∅ | equipped_unit | modify_stats | hp=+1 | while_equipped | high | ∅
  - r4 | 약화공격기술부여 | passive | ∅ | ∅ | equipped_unit | grant_skill | skill=약화공격 | while_equipped | high | ∅
  - r5 | AP1 이상으로 공격시 상대는 AP-1 , DP-1 | on_attack | AP ≥ 1 | ∅ | opponent | modify_stats | ap=-1;dp=-1 | n_turns:1 | high | ∅
  - r6 | HP+3 | passive | 상성카드=블레이드호크N; 황금새장 장착 | ∅ | equipped_unit | modify_stats | hp=+3 | while_equipped | high | ∅
  - r7 | +10% | passive | ∅ | ∅ | own_player | modify_coin | coin_rate=상성카드=블레이드호크N; 황금새장 장착 | while_equipped | high | ∅
  - r8 | 상성카드 : 블레이드호크N | passive | ∅ | ∅ | equipped_unit | none | ∅ | instant | high | 기간정리1210:R4b

### X01906 | 플라즈마틱볼 | 아이템 | 카드 1장
- 효과문: +5 / 0 / =4 / 장거리공격기술부여
- 능력_규칙설명: 장거리공격 / AP1 이상으로 공격시 상대에게 데미지를 주면 반격받지 않는다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +5 | passive | ∅ | ∅ | equipped_unit | set_stats | ap=5 | while_equipped | high | ∅
  - r2 | =4 | passive | ∅ | ∅ | equipped_unit | set_stats | hp=4 | while_equipped | high | ∅
  - r3 | 장거리공격기술부여 | passive | ∅ | ∅ | equipped_unit | grant_skill | skill=장거리공격 | while_equipped | high | ∅
  - r4 | AP1 이상으로 공격시 상대에게 데미지를 주면 반격받지 않는다 | on_attack | AP ≥ 1; 상대에게 데미지를 줌 | ∅ | self | no_counterattack | ∅ | this_attack | high | ∅

### X01908 | 다크시클 | 아이템 | 카드 1장
- 효과문: +3 / =2 / -2 +5% / 저주공격기술부여
- 능력_규칙설명: 저주공격 / AP1 이상으로 공격시 상대 AP-2 , DP-2
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +3 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+3 | while_equipped | high | ∅
  - r2 | =2 | passive | ∅ | ∅ | equipped_unit | set_stats | dp=2 | while_equipped | high | ∅
  - r3 | -2 | passive | ∅ | ∅ | equipped_unit | modify_stats | hp=-2 | while_equipped | high | ∅
  - r4 | +5% | passive | ∅ | ∅ | own_player | modify_coin | coin_rate=+5% | while_equipped | high | ∅
  - r5 | 저주공격기술부여 | passive | ∅ | ∅ | equipped_unit | grant_skill | skill=저주공격 | while_equipped | high | ∅
  - r6 | AP1 이상으로 공격시 상대 AP-2 , DP-2 | on_attack | AP ≥ 1 | ∅ | opponent | modify_stats | ap=-2;dp=-2 | n_turns:1 | high | ∅
