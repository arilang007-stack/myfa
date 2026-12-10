# REVIEW_025 — 효과 25개 재검수 (X01494 ~ X01629, 종류: 아이템)

이 작업은 **이미 만들어진 효과 표를 원문과 다시 대조해 틀린 곳을 찾는 일**이다. 새로 분류하는 일이 아니다. 이전 맥락은 없다고 생각하고 아래 순서를 **번호대로** 따른다.

## 순서
1. **`data/effects/review/REVIEW_RULES.md`를 끝까지 읽는다.** 판정 기준·오류 유형·출력 형식이 거기 있다. (읽지 않고 시작하면 결과를 쓸 수 없다.)
2. **`data/effects/orders/LITE_RULES.md`를 끝까지 읽는다.** 허용 값(trigger/target/operation/duration)과 확정 규칙이 거기 있다.
3. 이 파일 아래의 ID 블록을 **위에서부터 하나씩** 읽는다. 블록마다 REVIEW_RULES 3장의 순서(원문 조각 나누기 → 조각마다 대응 줄 찾기 → 줄 점검 → 판정)를 **실제로 수행**한다. 코드·키워드 검색으로 자동 판정하지 않는다.
4. ID마다 판정 한 줄을 `data/effects/review/results/REVIEW_025_verdict.csv`에 쓴다 (OK / FIX / ASK).
5. FIX인 ID는 **그 ID의 줄 전체를 고친 버전**으로 `data/effects/review/results/REVIEW_025_fixrows.csv`에 쓴다 (12열 표준 형식, REVIEW_RULES 6장).
6. 제출 전에 REVIEW_RULES 8장의 자체 점검을 한다.
7. `data/effects/PROGRESS.md` 맨 아래에 한 줄 추가하고, 작업 브랜치 `chatgpt-workspace`에만 저장한다(`main`은 읽기 전용). 그다음 **멈추고** 보고한다. 다음 주문서는 사용자가 지시할 때만 시작한다.

- 결과 파일 1: `data/effects/review/results/REVIEW_025_verdict.csv`
- 결과 파일 2: `data/effects/review/results/REVIEW_025_fixrows.csv` (FIX가 하나도 없으면 헤더만 있는 파일)
- 보고 형식(한 줄): `REVIEW_025 완료. ID 25/25, OK a / FIX b / ASK c, 불확실: X0….`
- 이 파일에 있는 ID만 다룬다. 다른 ID·다른 파일의 내용을 가져와 섞지 않는다.

## 줄 표기법
현재 줄은 `r번호 | source_span | trigger | condition | cost | target | operation | value | duration | confidence | note` 순서다. `∅`는 빈칸이다. 원문의 `/`는 카드 위 줄바꿈 자리이므로 문장을 이어서 읽는다.

---

### X01494 | 아쿠아마린 | 아이템 | 카드 1장
- 효과문: +3 / =1 / +2 / 주문봉쇄기술부여
- 능력_규칙설명: 주문봉쇄 / AP1 이상으로 공격시 상대가 마법이면 상대는 AP,DP=0 이 된다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +3 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+3 | while_equipped | high | ∅
  - r2 | =1 | passive | ∅ | ∅ | equipped_unit | set_stats | dp=1 | while_equipped | high | ∅
  - r3 | 주문봉쇄기술부여 | passive | ∅ | ∅ | equipped_unit | grant_skill | skill=주문봉쇄 | while_equipped | high | ∅
  - r4 | AP1 이상으로 공격시 상대가 마법이면 상대는 AP,DP=0 이 된다 | on_attack | AP ≥ 1; 상대가 마법 | ∅ | opponent | set_stats | ap=0;dp=0 | n_turns:1 | high | ∅
  - r5 | +2 | passive | ∅ | ∅ | equipped_unit | modify_stats | hp=+2 | while_equipped | high | ∅

### X01495 | 엘프의활 | 아이템 | 카드 1장
- 효과문: +2 / 0 / 0   +15% / 장거리공격기술부여
- 능력_규칙설명: 장거리공격 / AP1 이상으로 공격시 상대에게 데미지를 주면 반격받지 않는다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +2 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+2 | while_equipped | high | DP/HP 0은 변화 없음
  - r2 | +15% | passive | ∅ | ∅ | equipped_unit | modify_coin | coin_rate=+15% | while_equipped | high | ∅
  - r3 | 장거리공격기술부여 | passive | ∅ | ∅ | equipped_unit | grant_skill | skill=장거리공격 | while_equipped | high | ∅
  - r4 | AP1 이상으로 공격시 상대에게 데미지를 주면 반격받지 않는다 | on_attack | AP ≥ 1; 상대에게 데미지를 줌 | ∅ | self | no_counterattack | ∅ | this_attack | high | ∅

### X01496 | 요정의풀피리 | 아이템 | 카드 1장
- 효과문: +1 / 0 / +2 / 매료공격기술부여
- 능력_규칙설명: 매료공격 / 공격시 상대에게 데미지를 주지 못한 경우에 상대 AP=0
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +1 / 0 / +2 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+1;hp=+2 | while_equipped | high | DP 0은 변화 없음
  - r2 | 매료공격기술부여 | passive | ∅ | ∅ | equipped_unit | grant_skill | skill=매료공격 | while_equipped | high | ∅
  - r3 | 공격시 상대에게 데미지를 주지 못한 경우에 상대 AP=0 | on_attack | 상대에게 데미지를 주지 못함 | ∅ | opponent | set_stats | ap=0 | n_turns:1 | high | ∅

### X01499 | 지휘봉 | 아이템 | 카드 1장
- 효과문: 0 / +1 / +1   +5% / 용맹공격기술부여
- 능력_규칙설명: 용맹공격 / 자신보다 높거나 같은 레벨을 공격시 자신의 AP+1.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +1 / +1 | passive | ∅ | ∅ | equipped_unit | modify_stats | dp=+1;hp=+1 | while_equipped | high | AP 0은 변화 없음
  - r2 | +5% | passive | ∅ | ∅ | equipped_unit | modify_coin | coin_rate=+5% | while_equipped | high | ∅
  - r3 | 용맹공격기술부여 | passive | ∅ | ∅ | equipped_unit | grant_skill | skill=용맹공격 | while_equipped | high | ∅
  - r4 | 자신보다 높거나 같은 레벨을 공격시 자신의 AP+1 | on_attack | 상대 레벨 ≥ 자신 레벨 | ∅ | opponent | add_bonus_damage | 1 | this_attack | high | 마스터의 용맹공격 규칙 적용

### X01502 | 크로스보우 | 아이템 | 카드 1장
- 효과문: +5 / =0 / 0 / 장거리공격기술부여
- 능력_규칙설명: 장거리공격 / AP1 이상으로 공격시 상대에게 데미지를 주면 반격받지 않는다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +5 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+5 | while_equipped | high | ∅
  - r2 | =0 | passive | ∅ | ∅ | equipped_unit | set_stats | dp=0 | while_equipped | high | ∅
  - r3 | 장거리공격기술부여 | passive | ∅ | ∅ | equipped_unit | grant_skill | skill=장거리공격 | while_equipped | high | ∅
  - r4 | AP1 이상으로 공격시 상대에게 데미지를 주면 반격받지 않는다 | on_attack | AP ≥ 1; 상대에게 데미지를 줌 | ∅ | self | no_counterattack | ∅ | this_attack | high | ∅

### X01505 | 부메랑 | 아이템 | 카드 1장
- 효과문: +3 / 0 / 0 / 장거리공격기술부여
- 능력_규칙설명: 장거리공격 / AP1 이상으로 공격시 상대에게 데미지를 주면 반격받지 않는다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +3 / 0 / 0 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+3;dp=0;hp=0 | while_equipped | high | ∅
  - r2 | 장거리공격기술부여 | passive | ∅ | ∅ | equipped_unit | grant_skill | skill=장거리공격 | while_equipped | high | ∅
  - r3 | AP1 이상으로 공격시 상대에게 데미지를 주면 반격받지 않는다 | on_attack | AP ≥ 1; 상대에게 데미지를 줌 | ∅ | self | no_counterattack | ∅ | this_attack | high | ∅

### X01521 | 환상꽃가루 | 아이템 | 카드 1장
- 효과문: +1 / =0 / +3 / 혼란공격기술부여
- 능력_규칙설명: 혼란공격 / AP1 이상으로 공격시 상대의 AP와 HP가 바뀐다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +1 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+1 | while_equipped | high | ∅
  - r2 | =0 | passive | ∅ | ∅ | equipped_unit | set_stats | dp=0 | while_equipped | high | ∅
  - r3 | +3 | passive | ∅ | ∅ | equipped_unit | modify_stats | hp=+3 | while_equipped | high | ∅
  - r4 | 혼란공격기술부여 | passive | ∅ | ∅ | equipped_unit | grant_skill | skill=혼란공격 | while_equipped | high | ∅
  - r5 | AP1 이상으로 공격시 상대의 AP와 HP가 바뀐다 | on_attack | AP ≥ 1 | ∅ | opponent | swap_stats | ap<->hp | n_turns:1 | high | ∅

### X01534 | 월계수관 | 아이템 | 카드 1장
- 효과문: +1 / =0 / +2 / 용맹공격기술부여
- 능력_규칙설명: 용맹공격 / 자신보다 높거나 같은 레벨을 공격시 자신의 AP+1.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +1 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+1 | while_equipped | high | ∅
  - r2 | =0 | passive | ∅ | ∅ | equipped_unit | set_stats | dp=0 | while_equipped | high | ∅
  - r3 | +2 | passive | ∅ | ∅ | equipped_unit | modify_stats | hp=+2 | while_equipped | high | ∅
  - r4 | 용맹공격기술부여 | passive | ∅ | ∅ | equipped_unit | grant_skill | skill=용맹공격 | while_equipped | high | ∅
  - r5 | 자신보다 높거나 같은 레벨을 공격시 자신의 AP+1 | on_attack | 상대 레벨 ≥ 자신 레벨 | ∅ | opponent | add_bonus_damage | 1 | this_attack | high | ∅

### X01535 | 전설의고서 | 아이템 | 카드 1장
- 효과문: 0 / 0 / +1 / 솔생성능력부여
- 능력_규칙설명: 솔생성 / AP1 이상으로 공격시 자신의 속성 소울 1개를 다음턴에 추가한다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 0 / 0 / +1 | passive | ∅ | ∅ | equipped_unit | modify_stats | hp=+1 | while_equipped | high | ∅
  - r2 | 솔생성능력부여 | passive | ∅ | ∅ | equipped_unit | grant_skill | skill=솔생성 | while_equipped | high | ∅
  - r3 | AP1 이상으로 공격시 자신의 속성 소울 1개를 다음턴에 추가한다 | on_attack | AP ≥ 1 | ∅ | own_player | generate_soul | type=자신 속성 유소울;count=1;when=next_turn | instant | high | ∅

### X01537 | 흑진주 | 아이템 | 카드 1장
- 효과문: +1 / -1 / +4 / 솔생성능력부여
- 능력_규칙설명: 솔생성 / AP1 이상으로 공격시 자신의 속성 소울 1개를 다음턴에 추가한다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +1 / -1 / +4 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+1;dp=-1;hp=+4 | while_equipped | high | ∅
  - r2 | 솔생성능력부여 | passive | ∅ | ∅ | equipped_unit | grant_skill | skill=솔생성 | while_equipped | high | ∅
  - r3 | AP1 이상으로 공격시 자신의 속성 소울 1개를 다음턴에 추가한다 | on_attack | AP ≥ 1 | ∅ | own_player | generate_soul | type=자신 속성 유소울;count=1;when=next_turn | instant | high | ∅

### X01542 | 야수검 | 아이템 | 카드 1장
- 효과문: +3 / 0 / +1 / 야수제압기술부여
- 능력_규칙설명: 야수제압 / AP 1 이상으로 공격시 상대가 야수면 공격 후 상대 AP,DP=0, HP=1
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +3 / 0 / +1 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+3;hp=+1 | while_equipped | high | ∅
  - r2 | 야수제압기술부여 | passive | ∅ | ∅ | equipped_unit | grant_skill | skill=야수제압 | while_equipped | high | ∅
  - r3 | 상대 AP,DP=0 | on_attack | AP ≥ 1; 상대가 야수; 공격 후 | ∅ | opponent | set_stats | ap=0;dp=0 | n_turns:1 | high | ∅
  - r4 | HP=1 | on_attack | AP ≥ 1; 상대가 야수; 공격 후 | ∅ | opponent | set_stats | hp=1 | n_turns:1 | high | ∅

### X01543 | 헌터트랩 | 아이템 | 카드 1장
- 효과문: -1 / =2 / +1   +5% / 야수제압기술부여
- 능력_규칙설명: 야수제압 / AP 1 이상으로 공격시 상대가 야수면 공격 후 상대 AP,DP=0, HP=1
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | -1 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=-1 | while_equipped | high | ∅
  - r2 | =2 | passive | ∅ | ∅ | equipped_unit | set_stats | dp=2 | while_equipped | high | ∅
  - r3 | +1 | passive | ∅ | ∅ | equipped_unit | modify_stats | hp=+1 | while_equipped | high | ∅
  - r4 | +5% | passive | ∅ | ∅ | own_player | modify_coin | coin_rate=+5% | while_equipped | high | ∅
  - r5 | 야수제압기술부여 | passive | ∅ | ∅ | equipped_unit | grant_skill | skill=야수제압 | while_equipped | high | ∅
  - r6 | 상대 AP,DP=0 | on_attack | AP ≥ 1; 상대가 야수; 공격 후 | ∅ | opponent | set_stats | ap=0;dp=0 | n_turns:1 | high | ∅
  - r7 | HP=1 | on_attack | AP ≥ 1; 상대가 야수; 공격 후 | ∅ | opponent | set_stats | hp=1 | n_turns:1 | high | ∅

### X01545 | 챠크람 | 아이템 | 카드 1장
- 효과문: =7 / 0 / 0 / 장거리공격기술부여
- 능력_규칙설명: 장거리공격 / AP1 이상으로 공격시 상대에게 데미지를 주면 반격받지 않는다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | =7 | passive | ∅ | ∅ | equipped_unit | set_stats | ap=7 | while_equipped | high | ∅
  - r2 | 장거리공격기술부여 | passive | ∅ | ∅ | equipped_unit | grant_skill | skill=장거리공격 | while_equipped | high | ∅
  - r3 | AP1 이상으로 공격시 상대에게 데미지를 주면 반격받지 않는다 | on_attack | AP ≥ 1; 상대에게 데미지를 줌 | ∅ | self | no_counterattack | ∅ | this_attack | high | ∅

### X01548 | 백상아상 | 아이템 | 카드 1장
- 효과문: 0 / =1 / =5   +10% / 돌진공격기술부여
- 능력_규칙설명: 돌진공격 / 상대를 공격시 자신의 AP에 DP를 더해 공격.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | =1 | passive | ∅ | ∅ | equipped_unit | set_stats | dp=1 | while_equipped | high | ∅
  - r2 | =5 | passive | ∅ | ∅ | equipped_unit | set_stats | hp=5 | while_equipped | high | ∅
  - r3 | +10% | passive | ∅ | ∅ | own_player | modify_coin | coin_rate=+10% | while_equipped | high | ∅
  - r4 | 돌진공격기술부여 | passive | ∅ | ∅ | equipped_unit | grant_skill | skill=돌진공격 | while_equipped | high | ∅
  - r5 | 상대를 공격시 자신의 AP에 DP를 더해 공격 | on_attack | ∅ | ∅ | self | set_attack_power | AP+DP | this_attack | high | ∅

### X01555 | 고문자의혀 | 아이템 | 카드 1장
- 효과문: =5 / -1 / +1 / 주문봉쇄기술부여
- 능력_규칙설명: 주문봉쇄 / AP1 이상으로 공격시 상대가 마법이면 상대는 AP,DP=0 이 된다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | =5 | passive | ∅ | ∅ | equipped_unit | set_stats | ap=5 | while_equipped | high | ∅
  - r2 | -1 / +1 | passive | ∅ | ∅ | equipped_unit | modify_stats | dp=-1;hp=+1 | while_equipped | high | ∅
  - r3 | 주문봉쇄기술부여 | passive | ∅ | ∅ | equipped_unit | grant_skill | skill=주문봉쇄 | while_equipped | high | ∅
  - r4 | AP1 이상으로 공격시 상대가 마법이면 상대는 AP,DP=0 이 된다 | on_attack | AP ≥ 1; 상대가 마법 | ∅ | opponent | set_stats | ap=0;dp=0 | n_turns:1 | high | ∅

### X01563 | 용사의안대 | 아이템 | 카드 1장
- 효과문: +2 / +1 / 0   +10% / 용맹공격기술부여
- 능력_규칙설명: 용맹공격 / 자신보다 높거나 같은 레벨을 공격시 자신의 AP+1.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +2 / +1 / 0 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+2;dp=+1 | while_equipped | high | ∅
  - r2 | +10% | passive | ∅ | ∅ | own_player | modify_coin | coin_rate=+10% | while_equipped | high | ∅
  - r3 | 용맹공격기술부여 | passive | ∅ | ∅ | equipped_unit | grant_skill | skill=용맹공격 | while_equipped | high | ∅
  - r4 | 자신보다 높거나 같은 레벨을 공격시 자신의 AP+1 | on_attack | 상대 레벨 ≥ 자신 레벨 | ∅ | opponent | add_bonus_damage | 1 | this_attack | high | ∅

### X01579 | 황금실 | 아이템 | 카드 1장
- 효과문: 0 / +1 / +1   +10% / 주문봉쇄기술부여
- 능력_규칙설명: 주문봉쇄 / AP1 이상으로 공격시 상대가 마법이면 상대는 AP,DP=0 이 된다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 0 / +1 / +1 | passive | ∅ | ∅ | equipped_unit | modify_stats | dp=+1;hp=+1 | while_equipped | high | ∅
  - r2 | +10% | passive | ∅ | ∅ | own_player | modify_coin | coin_rate=+10% | while_equipped | high | ∅
  - r3 | 주문봉쇄기술부여 | passive | ∅ | ∅ | equipped_unit | grant_skill | skill=주문봉쇄 | while_equipped | high | ∅
  - r4 | AP1 이상으로 공격시 상대가 마법이면 상대는 AP,DP=0 이 된다 | on_attack | AP ≥ 1; 상대가 마법 | ∅ | opponent | set_stats | ap=0;dp=0 | n_turns:1 | high | ∅

### X01580 | 배트로드 | 아이템 | 카드 1장
- 효과문: 0 / 0 / +3   -10% / 방어무시기술부여
- 능력_규칙설명: 방어무시 / 상대의 DP를 무시하고 HP를 직접공격한다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +3 | passive | ∅ | ∅ | equipped_unit | modify_stats | hp=+3 | while_equipped | high | ∅
  - r2 | -10% | passive | ∅ | ∅ | own_player | modify_coin | coin_rate=-10% | while_equipped | high | ∅
  - r3 | 방어무시기술부여 | passive | ∅ | ∅ | equipped_unit | grant_skill | skill=방어무시 | while_equipped | high | ∅
  - r4 | 상대의 DP를 무시하고 HP를 직접공격한다 | on_attack | ∅ | ∅ | opponent | ignore_dp | ∅ | this_attack | high | ∅

### X01606 | 도둑의열쇠 | 아이템 | 카드 1장
- 효과문: +3 / 0 / 0 +15% / 무기봉쇄기술부여
- 능력_규칙설명: 무기봉쇄 / AP1 이상으로 공격시 상대가 장비면 상대는 AP,DP=0 이 된다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +3 / 0 / 0 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+3;dp=0;hp=0 | while_equipped | high | ∅
  - r2 | +15% | passive | ∅ | ∅ | own_player | modify_coin | coin_rate=+15% | while_equipped | high | ∅
  - r3 | 무기봉쇄기술부여 | passive | ∅ | ∅ | equipped_unit | grant_skill | skill=무기봉쇄 | while_equipped | high | ∅
  - r4 | AP1 이상으로 공격시 상대가 장비면 상대는 AP,DP=0 이 된다 | on_attack | AP ≥ 1; 상대가 장비 | ∅ | opponent | set_stats | ap=0;dp=0 | n_turns:1 | high | ∅

### X01613 | 금속하프 | 아이템 | 카드 1장
- 효과문: +1 / +1 / +2 / 혼란공격기술부여
- 능력_규칙설명: 혼란공격 / AP1 이상으로 공격시 상대의 AP와 HP가 바뀐다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +1 / +1 / +2 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+1;dp=+1;hp=+2 | while_equipped | high | ∅
  - r2 | 혼란공격기술부여 | passive | ∅ | ∅ | equipped_unit | grant_skill | skill=혼란공격 | while_equipped | high | ∅
  - r3 | AP1 이상으로 공격시 상대의 AP와 HP가 바뀐다 | on_attack | AP ≥ 1 | ∅ | opponent | swap_stats | ap<->hp | n_turns:1 | high | ∅

### X01615 | 천사의날개 | 아이템 | 카드 1장
- 효과문: =5 / +1 / +1
- 능력_규칙설명: ☆ 상성효과 : AP+1. / ☆ 상성카드 : 엔젤나이트, 리추얼엔젤, 리틀엔젤, 엔젤솔져, 엔젤아머, 켄타엔젤.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | =5 | passive | ∅ | ∅ | equipped_unit | set_stats | ap=5 | while_equipped | high | ∅
  - r2 | +1 / +1 | passive | ∅ | ∅ | equipped_unit | modify_stats | dp=+1;hp=+1 | while_equipped | high | ∅
  - r3 | AP+1 | passive | 상성카드=엔젤나이트, 리추얼엔젤, 리틀엔젤, 엔젤솔져, 엔젤아머, 켄타엔젤 | ∅ | equipped_unit | modify_stats | ap=+1 | while_equipped | high | ∅
  - r4 | 상성카드 : 엔젤나이트, 리추얼엔젤, 리틀엔젤, 엔젤솔져, 엔젤아머, 켄타엔젤 | passive | 상성 카드 목록에 해당 | ∅ | equipped_unit | none | ∅ | instant | high | 상성 조건 대상 카드명; 기간정리1210:R4b

### X01617 | 지옥의문 | 아이템 | 카드 1장
- 효과문: +4 / -1 / +1 / 서먼파이어볼기술부여
- 능력_규칙설명: 서먼파이어볼 / 자신 파괴시, 아군 필드 다음 위치에 파이어볼 1 생성.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +4 / -1 / +1 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+4;dp=-1;hp=+1 | while_equipped | high | ∅
  - r2 | 서먼파이어볼기술부여 | passive | ∅ | ∅ | equipped_unit | grant_skill | skill=서먼파이어볼 | while_equipped | high | ∅
  - r3 | 자신 파괴시, 아군 필드 다음 위치에 파이어볼 1 생성 | on_destroy | 자신 파괴 | ∅ | next_ally_field_unit | create_card | card=파이어볼;count=1 | instant | high | 다음 위치 소환

### X01619 | 환상의나무 | 아이템 | 카드 1장
- 효과문: 0 / =1 / +2 / 랜드그로잉기술부여
- 능력_규칙설명: 랜드그로잉 / 자신 파괴시, 자신의 LV 만큼 다음턴 LP가 된다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +2 | passive | ∅ | ∅ | equipped_unit | modify_stats | hp=+2 | while_equipped | high | ∅
  - r2 | =1 | passive | ∅ | ∅ | equipped_unit | set_stats | dp=1 | while_equipped | high | ∅
  - r3 | 랜드그로잉기술부여 | passive | ∅ | ∅ | equipped_unit | grant_skill | skill=랜드그로잉 | while_equipped | high | ∅
  - r4 | 자신 파괴시, 자신의 LV 만큼 다음턴 LP가 된다 | on_destroy | 자신 파괴 | ∅ | own_player | modify_lp | lp=자신의 LV;when=next_turn | instant | high | 다음 턴 LP 증가

### X01622 | 축복의선수상 | 아이템 | 카드 1장
- 효과문: +3 / 0 / +1 +10% / 행운의증표기술부여
- 능력_규칙설명: 행운의증표 / 자신 파괴시, 아군 유닛 전체의 코인확률을 50% 증가시킨다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +3 / 0 / +1 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+3;dp=0;hp=+1 | while_equipped | high | ∅
  - r2 | +10% | passive | ∅ | ∅ | own_player | modify_coin | coin_rate=+10% | while_equipped | high | ∅
  - r3 | 행운의증표기술부여 | passive | ∅ | ∅ | equipped_unit | grant_skill | skill=행운의증표 | while_equipped | high | ∅
  - r4 | 자신 파괴시, 아군 유닛 전체의 코인확률을 50% 증가시킨다 | on_destroy | 자신 파괴 | ∅ | all_allies | modify_coin | coin_rate=+50% | n_turns:1 | high | 기간정리1210:Q2

### X01629 | 천사의조각상 | 아이템 | 카드 1장
- 효과문: 0 / =1 / +2 / 솔버스트기술부여
- 능력_규칙설명: 솔버스트 / 준비턴에 남은 무소울만큼 자신의 AP에 더하여 공격한다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | =1 | passive | ∅ | ∅ | equipped_unit | set_stats | dp=1 | while_equipped | high | ∅
  - r2 | +2 | passive | ∅ | ∅ | equipped_unit | modify_stats | hp=+2 | while_equipped | high | ∅
  - r3 | 솔버스트기술부여 | passive | ∅ | ∅ | equipped_unit | grant_skill | skill=솔버스트 | while_equipped | high | ∅
  - r4 | 준비턴에 남은 무소울만큼 자신의 AP에 더하여 공격 | on_attack | 준비턴에 남은 무소울 수 | ∅ | self | set_attack_power | AP+준비턴에 남은 무소울 | this_attack | high | ∅
