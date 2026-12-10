# REVIEW_024 — 효과 27개 재검수 (X00348 ~ X01492, 종류: 아이템)

이 작업은 **이미 만들어진 효과 표를 원문과 다시 대조해 틀린 곳을 찾는 일**이다. 새로 분류하는 일이 아니다. 이전 맥락은 없다고 생각하고 아래 순서를 **번호대로** 따른다.

## 순서
1. **`data/effects/review/REVIEW_RULES.md`를 끝까지 읽는다.** 판정 기준·오류 유형·출력 형식이 거기 있다. (읽지 않고 시작하면 결과를 쓸 수 없다.)
2. **`data/effects/orders/LITE_RULES.md`를 끝까지 읽는다.** 허용 값(trigger/target/operation/duration)과 확정 규칙이 거기 있다.
3. 이 파일 아래의 ID 블록을 **위에서부터 하나씩** 읽는다. 블록마다 REVIEW_RULES 3장의 순서(원문 조각 나누기 → 조각마다 대응 줄 찾기 → 줄 점검 → 판정)를 **실제로 수행**한다. 코드·키워드 검색으로 자동 판정하지 않는다.
4. ID마다 판정 한 줄을 `data/effects/review/results/REVIEW_024_verdict.csv`에 쓴다 (OK / FIX / ASK).
5. FIX인 ID는 **그 ID의 줄 전체를 고친 버전**으로 `data/effects/review/results/REVIEW_024_fixrows.csv`에 쓴다 (12열 표준 형식, REVIEW_RULES 6장).
6. 제출 전에 REVIEW_RULES 8장의 자체 점검을 한다.
7. `data/effects/PROGRESS.md` 맨 아래에 한 줄 추가하고, 작업 브랜치 `chatgpt-workspace`에만 저장한다(`main`은 읽기 전용). 그다음 **멈추고** 보고한다. 다음 주문서는 사용자가 지시할 때만 시작한다.

- 결과 파일 1: `data/effects/review/results/REVIEW_024_verdict.csv`
- 결과 파일 2: `data/effects/review/results/REVIEW_024_fixrows.csv` (FIX가 하나도 없으면 헤더만 있는 파일)
- 보고 형식(한 줄): `REVIEW_024 완료. ID 27/27, OK a / FIX b / ASK c, 불확실: X0….`
- 이 파일에 있는 ID만 다룬다. 다른 ID·다른 파일의 내용을 가져와 섞지 않는다.

## 줄 표기법
현재 줄은 `r번호 | source_span | trigger | condition | cost | target | operation | value | duration | confidence | note` 순서다. `∅`는 빈칸이다. 원문의 `/`는 카드 위 줄바꿈 자리이므로 문장을 이어서 읽는다.

---

### X00348 | 횃불 | 아이템 | 카드 2장
- 효과문: +2 / 0 / +1 / 야수조련기술부여
- 능력_규칙설명: 야수조련 / AP1 이상으로 공격시 상대가 야수면 상대는 AP,DP=0.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +2 / 0 / +1 | passive | ∅ | ∅ | equipped_unit | modify_stats | AP=+2;DP=0;HP=+1 | while_equipped | high | ∅
  - r2 | 야수조련기술부여 | on_equip | ∅ | ∅ | equipped_unit | grant_skill | 야수조련 | while_equipped | high | ∅
  - r3 | AP1 이상으로 공격시 상대가 야수면 상대는 AP,DP=0. | on_attack | AP1 이상; 상대가 야수 | ∅ | opponent | set_stats | AP=0;DP=0 | n_turns:1 | high | ∅

### X00349 | 침묵의나뭇잎 | 아이템 | 카드 2장
- 효과문: +2 / 0 / +1 / 주문봉쇄기술부여
- 능력_규칙설명: 주문봉쇄 / AP1 이상으로 공격시 상대가 마법이면 상대는 AP,DP=0 이 된다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +2 / 0 / +1 | passive | ∅ | ∅ | equipped_unit | modify_stats | AP=+2;DP=0;HP=+1 | while_equipped | high | ∅
  - r2 | 주문봉쇄기술부여 | on_equip | ∅ | ∅ | equipped_unit | grant_skill | 주문봉쇄 | while_equipped | high | ∅
  - r3 | AP1 이상으로 공격시 상대가 마법이면 상대는 AP,DP=0 이 된다. | on_attack | AP1 이상; 상대가 마법 | ∅ | opponent | set_stats | AP=0;DP=0 | n_turns:1 | high | ∅

### X01316 | 블러드로즈 | 아이템 | 카드 1장
- 효과문: 0 / 0 / +1 / 흡혈공격기술부여
- 능력_규칙설명: 흡혈공격 / AP1 이상으로 공격시 상대에게 준 HP 데미지의 50%를(올림) 자신의 HP에 더한다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 0 / 0 / +1 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=0;dp=0;hp=+1 | while_equipped | high | AP/DP/HP 순서
  - r2 | 흡혈공격기술부여 | passive | ∅ | ∅ | equipped_unit | grant_skill | skill=흡혈공격 | while_equipped | high | ∅
  - r3 | AP1 이상으로 공격시 상대에게 준 HP 데미지의 50%를(올림) 자신의 HP에 더한다 | on_attack | AP ≥ 1; 공격 후 | ∅ | self | modify_stats | hp=+(준 HP 데미지x50%, 올림) | this_attack | high | 흡혈 회복

### X01344 | 파이어로드 | 아이템 | 카드 1장
- 효과문: +3 / 0 / 0 +5% / 무기봉쇄기술부여
- 능력_규칙설명: 무기봉쇄 / AP1 이상으로 공격시 상대가 장비면 상대는 AP,DP=0 이 된다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +3 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+3 | while_equipped | high | DP/HP 0은 변화 없음
  - r2 | +5% | passive | ∅ | ∅ | equipped_unit | modify_coin | coin_rate=+5% | while_equipped | high | ∅
  - r3 | 무기봉쇄기술부여 | passive | ∅ | ∅ | equipped_unit | grant_skill | skill=무기봉쇄 | while_equipped | high | ∅
  - r4 | AP1 이상으로 공격시 상대가 장비면 상대는 AP,DP=0 이 된다 | on_attack | AP ≥ 1; 상대가 장비 | ∅ | opponent | set_stats | ap=0;dp=0 | n_turns:1 | high | ∅

### X01345 | 피의망토 | 아이템 | 카드 1장
- 효과문: +3 / -1 / +1 / 흡혈공격기술부여
- 능력_규칙설명: 흡혈공격 / AP1 이상으로 공격시 상대에게 준 HP 데미지의 50%를(올림) 자신의 HP에 더한다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +3 / -1 / +1 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+3;dp=-1;hp=+1 | while_equipped | high | ∅
  - r2 | 흡혈공격기술부여 | passive | ∅ | ∅ | equipped_unit | grant_skill | skill=흡혈공격 | while_equipped | high | ∅
  - r3 | AP1 이상으로 공격시 상대에게 준 HP 데미지의 50%를(올림) 자신의 HP에 더한다 | on_attack | AP ≥ 1; 공격 후 | ∅ | self | modify_stats | hp=+(준 HP 데미지x50%, 올림) | this_attack | high | ∅

### X01350 | 황소뿔투구 | 아이템 | 카드 1장
- 효과문: 0 / +1 / 0 +10% / 돌진공격기술부여
- 능력_규칙설명: 돌진공격 / 상대를 공격시 자신의 AP에 DP를 더해 공격.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +1 | passive | ∅ | ∅ | equipped_unit | modify_stats | dp=+1 | while_equipped | high | AP/HP 0은 변화 없음
  - r2 | +10% | passive | ∅ | ∅ | equipped_unit | modify_coin | coin_rate=+10% | while_equipped | high | ∅
  - r3 | 돌진공격기술부여 | passive | ∅ | ∅ | equipped_unit | grant_skill | skill=돌진공격 | while_equipped | high | ∅
  - r4 | 상대를 공격시 자신의 AP에 DP를 더해 공격 | on_attack | ∅ | ∅ | self | set_attack_power | AP+DP | this_attack | high | ∅

### X01355 | 까마귀깃털 | 아이템 | 카드 1장
- 효과문: -1 / 0 / +2 +5% / 저주공격기술부여
- 능력_규칙설명: 저주공격 / AP1 이상으로 공격시 상대 AP-2 , DP-2
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | -1 / 0 / +2 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=-1;hp=+2 | while_equipped | high | DP 0은 변화 없음
  - r2 | +5% | passive | ∅ | ∅ | equipped_unit | modify_coin | coin_rate=+5% | while_equipped | high | ∅
  - r3 | 저주공격기술부여 | passive | ∅ | ∅ | equipped_unit | grant_skill | skill=저주공격 | while_equipped | high | ∅
  - r4 | AP1 이상으로 공격시 상대 AP-2 , DP-2 | on_attack | AP ≥ 1 | ∅ | opponent | modify_stats | ap=-2;dp=-2 | n_turns:1 | high | ∅

### X01356 | 마녀의모자 | 아이템 | 카드 1장
- 효과문: 0 / =1 / +1 / 무기봉쇄기술부여
- 능력_규칙설명: 무기봉쇄 / AP1 이상으로 공격시 상대가 장비면 상대는 AP,DP=0 이 된다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | =1 | passive | ∅ | ∅ | equipped_unit | set_stats | dp=1 | while_equipped | high | ∅
  - r2 | +1 | passive | ∅ | ∅ | equipped_unit | modify_stats | hp=+1 | while_equipped | high | ∅
  - r3 | 무기봉쇄기술부여 | passive | ∅ | ∅ | equipped_unit | grant_skill | skill=무기봉쇄 | while_equipped | high | ∅
  - r4 | AP1 이상으로 공격시 상대가 장비면 상대는 AP,DP=0 이 된다 | on_attack | AP ≥ 1; 상대가 장비 | ∅ | opponent | set_stats | ap=0;dp=0 | n_turns:1 | high | ∅

### X01365 | 요정의부츠 | 아이템 | 카드 1장
- 효과문: -1 / +1 / +1 +10% / 석화공격기술부여
- 능력_규칙설명: 석화공격 / AP1 이상으로 공격시 상대는 AP=0, DP+1.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | -1 / +1 / +1 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=-1;dp=+1;hp=+1 | while_equipped | high | ∅
  - r2 | +10% | passive | ∅ | ∅ | equipped_unit | modify_coin | coin_rate=+10% | while_equipped | high | ∅
  - r3 | 석화공격기술부여 | passive | ∅ | ∅ | equipped_unit | grant_skill | skill=석화공격 | while_equipped | high | ∅
  - r4 | AP=0 | on_attack | AP ≥ 1 | ∅ | opponent | set_stats | ap=0 | n_turns:1 | high | 석화공격; AP 고정
  - r5 | DP+1 | on_attack | AP ≥ 1 | ∅ | opponent | modify_stats | dp=+1 | n_turns:1 | high | 석화공격; DP 증가

### X01369 | 아너메달 | 아이템 | 카드 1장
- 효과문: +1 / +1 / +2 / 용맹공격기술부여
- 능력_규칙설명: 용맹공격 / 자신보다 높거나 같은 레벨을 공격시 자신의 AP+1.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +1 / +1 / +2 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+1;dp=+1;hp=+2 | while_equipped | high | ∅
  - r2 | 용맹공격기술부여 | passive | ∅ | ∅ | equipped_unit | grant_skill | skill=용맹공격 | while_equipped | high | ∅
  - r3 | 자신보다 높거나 같은 레벨을 공격시 자신의 AP+1 | on_attack | 상대 레벨 ≥ 자신 레벨 | ∅ | opponent | add_bonus_damage | 1 | this_attack | high | 마스터의 용맹공격 규칙 적용

### X01373 | 황소의뿔 | 아이템 | 카드 1장
- 효과문: +1 / +1 / 0 -5% / 돌진공격기술부여
- 능력_규칙설명: 돌진공격 / 상대를 공격시 자신의 AP에 DP를 더해 공격. / 상성카드 : 파스주
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +1 / +1 / 0 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+1;dp=+1 | while_equipped | high | HP 0은 변화 없음
  - r2 | -5% | passive | ∅ | ∅ | equipped_unit | modify_coin | coin_rate=-5% | while_equipped | high | ∅
  - r3 | 돌진공격기술부여 | passive | ∅ | ∅ | equipped_unit | grant_skill | skill=돌진공격 | while_equipped | high | ∅
  - r4 | 상대를 공격시 자신의 AP에 DP를 더해 공격 | on_attack | ∅ | ∅ | self | set_attack_power | AP+DP | this_attack | high | ∅

### X01380 | 화염투구 | 아이템 | 카드 1장
- 효과문: -1 / +1 / +1 / 기술봉쇄기술부여
- 능력_규칙설명: 기술봉쇄 / AP1 이상으로 공격시 상대의 특수기술이 일반기술로 바뀐다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | -1 / +1 / +1 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=-1;dp=+1;hp=+1 | while_equipped | high | ∅
  - r2 | 기술봉쇄기술부여 | passive | ∅ | ∅ | equipped_unit | grant_skill | skill=기술봉쇄 | while_equipped | high | ∅
  - r3 | AP1 이상으로 공격시 상대의 특수기술이 일반기술로 바뀐다 | on_attack | AP ≥ 1 | ∅ | opponent | replace_skill | skill=일반기술 | n_turns:1 | high | ∅

### X01397 | 대지의팔찌 | 아이템 | 카드 1장
- 효과문: 0 / +2 / +1 -5% / 돌진공격기술부여
- 능력_규칙설명: 돌진공격 / 상대를 공격시 자신의 AP에 DP를 더해 공격.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +2 / +1 | passive | ∅ | ∅ | equipped_unit | modify_stats | dp=+2;hp=+1 | while_equipped | high | AP 0은 변화 없음
  - r2 | -5% | passive | ∅ | ∅ | equipped_unit | modify_coin | coin_rate=-5% | while_equipped | high | ∅
  - r3 | 돌진공격기술부여 | passive | ∅ | ∅ | equipped_unit | grant_skill | skill=돌진공격 | while_equipped | high | ∅
  - r4 | 상대를 공격시 자신의 AP에 DP를 더해 공격 | on_attack | ∅ | ∅ | self | set_attack_power | AP+DP | this_attack | high | ∅

### X01398 | 도마뱀꼬리 | 아이템 | 카드 1장
- 효과문: 0 / 0 / +2 / 야수조련기술부여
- 능력_규칙설명: 야수조련 / AP1 이상으로 공격시 상대가 야수면 상대는 AP,DP=0.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 0 / 0 / +2 | passive | ∅ | ∅ | equipped_unit | modify_stats | hp=+2 | while_equipped | high | AP/DP 0은 변화 없음
  - r2 | 야수조련기술부여 | passive | ∅ | ∅ | equipped_unit | grant_skill | skill=야수조련 | while_equipped | high | ∅
  - r3 | AP1 이상으로 공격시 상대가 야수면 상대는 AP,DP=0 | on_attack | AP ≥ 1; 상대가 야수 | ∅ | opponent | set_stats | ap=0;dp=0 | n_turns:1 | high | ∅

### X01401 | 저주의검 | 아이템 | 카드 1장
- 효과문: +9 / +0 / 0 +5% / 저주공격기술부여
- 능력_규칙설명: 저주공격 / AP1 이상으로 공격시 상대 AP-2 , DP-2
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +9 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+9 | while_equipped | high | ∅
  - r2 | +5% | passive | ∅ | ∅ | equipped_unit | modify_coin | coin_rate=+5% | while_equipped | high | ∅
  - r3 | 저주공격기술부여 | passive | ∅ | ∅ | equipped_unit | grant_skill | skill=저주공격 | while_equipped | high | ∅
  - r4 | AP1 이상으로 공격시 상대 AP-2 , DP-2 | on_attack | AP ≥ 1 | ∅ | opponent | modify_stats | ap=-2;dp=-2 | n_turns:1 | high | ∅

### X01420 | 녹보석목걸이 | 아이템 | 카드 1장
- 효과문: 0 / +1 / +2 / 매료공격기술부여
- 능력_규칙설명: 매료공격 / 공격시 상대에게 데미지를 주지 못한 경우에 상대 AP=0
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +1 / +2 | passive | ∅ | ∅ | equipped_unit | modify_stats | dp=+1;hp=+2 | while_equipped | high | AP 0은 변화 없음
  - r2 | 매료공격기술부여 | passive | ∅ | ∅ | equipped_unit | grant_skill | skill=매료공격 | while_equipped | high | ∅
  - r3 | 공격시 상대에게 데미지를 주지 못한 경우에 상대 AP=0 | on_attack | 상대에게 데미지를 주지 못함 | ∅ | opponent | set_stats | ap=0 | n_turns:1 | high | ∅

### X01428 | 도적의두건 | 아이템 | 카드 1장
- 효과문: +2 / 0 / +1 / 무기봉쇄기술부여
- 능력_규칙설명: 무기봉쇄 / AP1 이상으로 공격시 상대가 장비면 상대는 AP,DP=0 이 된다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +2 / 0 / +1 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+2;hp=+1 | while_equipped | high | DP 0은 변화 없음
  - r2 | 무기봉쇄기술부여 | passive | ∅ | ∅ | equipped_unit | grant_skill | skill=무기봉쇄 | while_equipped | high | ∅
  - r3 | AP1 이상으로 공격시 상대가 장비면 상대는 AP,DP=0 이 된다 | on_attack | AP ≥ 1; 상대가 장비 | ∅ | opponent | set_stats | ap=0;dp=0 | n_turns:1 | high | ∅

### X01432 | 배트헬름 | 아이템 | 카드 1장
- 효과문: +2 / +2 / -1 / 흡혈공격기술부여
- 능력_규칙설명: 흡혈공격 / AP1 이상으로 공격시 상대에게 준 HP 데미지의 50%를(올림) 자신의 HP에 더한다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +2 / +2 / -1 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+2;dp=+2;hp=-1 | while_equipped | high | ∅
  - r2 | 흡혈공격기술부여 | passive | ∅ | ∅ | equipped_unit | grant_skill | skill=흡혈공격 | while_equipped | high | ∅
  - r3 | AP1 이상으로 공격시 상대에게 준 HP 데미지의 50%를(올림) 자신의 HP에 더한다 | on_attack | AP ≥ 1; 공격 후 | ∅ | self | modify_stats | hp=+(준 HP 데미지x50%, 올림) | this_attack | high | ∅

### X01433 | 본휩 | 아이템 | 카드 1장
- 효과문: =9 / +0 / 0 / 야수조련기술부여
- 능력_규칙설명: 야수조련 / AP1 이상으로 공격시 상대가 야수면 상대는 AP,DP=0.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | =9 | passive | ∅ | ∅ | equipped_unit | set_stats | ap=9 | while_equipped | high | ∅
  - r2 | 야수조련기술부여 | passive | ∅ | ∅ | equipped_unit | grant_skill | skill=야수조련 | while_equipped | high | ∅
  - r3 | AP1 이상으로 공격시 상대가 야수면 상대는 AP,DP=0 | on_attack | AP ≥ 1; 상대가 야수 | ∅ | opponent | set_stats | ap=0;dp=0 | n_turns:1 | high | ∅

### X01438 | 피흘리는방패 | 아이템 | 카드 1장
- 효과문: +1 / +1 / 0 / 흡혈공격기술부여
- 능력_규칙설명: 흡혈공격 / AP1 이상으로 공격시 상대에게 준 HP 데미지의 50%를(올림) 자신의 HP에 더한다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +1 / +1 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+1;dp=+1 | while_equipped | high | HP 0은 변화 없음
  - r2 | 흡혈공격기술부여 | passive | ∅ | ∅ | equipped_unit | grant_skill | skill=흡혈공격 | while_equipped | high | ∅
  - r3 | AP1 이상으로 공격시 상대에게 준 HP 데미지의 50%를(올림) 자신의 HP에 더한다 | on_attack | AP ≥ 1; 공격 후 | ∅ | self | modify_stats | hp=+(준 HP 데미지x50%, 올림) | this_attack | high | ∅

### X01443 | 병속의배 | 아이템 | 카드 1장
- 효과문: +1 / +1 / +3 / 혼란공격기술부여
- 능력_규칙설명: 혼란공격 / AP1 이상으로 공격시 상대의 AP와 HP가 바뀐다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +1 / +1 / +3 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+1;dp=+1;hp=+3 | while_equipped | high | ∅
  - r2 | 혼란공격기술부여 | passive | ∅ | ∅ | equipped_unit | grant_skill | skill=혼란공격 | while_equipped | high | ∅
  - r3 | AP1 이상으로 공격시 상대의 AP와 HP가 바뀐다 | on_attack | AP ≥ 1 | ∅ | opponent | swap_stats | ap<->hp | n_turns:1 | high | ∅

### X01457 | 처녀의머리핀 | 아이템 | 카드 1장
- 효과문: =3 / +1 / +1 / 주문봉쇄기술부여
- 능력_규칙설명: 주문봉쇄 / AP1 이상으로 공격시 상대가 마법이면 상대는 AP,DP=0 이 된다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | =3 | passive | ∅ | ∅ | equipped_unit | set_stats | ap=3 | while_equipped | high | ∅
  - r2 | +1 / +1 | passive | ∅ | ∅ | equipped_unit | modify_stats | dp=+1;hp=+1 | while_equipped | high | ∅
  - r3 | 주문봉쇄기술부여 | passive | ∅ | ∅ | equipped_unit | grant_skill | skill=주문봉쇄 | while_equipped | high | ∅
  - r4 | AP1 이상으로 공격시 상대가 마법이면 상대는 AP,DP=0 이 된다 | on_attack | AP ≥ 1; 상대가 마법 | ∅ | opponent | set_stats | ap=0;dp=0 | n_turns:1 | high | ∅

### X01458 | 마법스크롤 | 아이템 | 카드 1장
- 효과문: +3 / -1 / 0   +5% / 방어무시기술부여
- 능력_규칙설명: 방어무시 / 상대의 DP를 무시하고 HP를 직접공격한다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +3 / -1 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+3;dp=-1 | while_equipped | high | HP 0은 변화 없음
  - r2 | +5% | passive | ∅ | ∅ | equipped_unit | modify_coin | coin_rate=+5% | while_equipped | high | ∅
  - r3 | 방어무시기술부여 | passive | ∅ | ∅ | equipped_unit | grant_skill | skill=방어무시 | while_equipped | high | ∅
  - r4 | 상대의 DP를 무시하고 HP를 직접공격한다 | on_attack | ∅ | ∅ | opponent | ignore_dp | ∅ | this_attack | high | ∅

### X01469 | 투석끈 | 아이템 | 카드 1장
- 효과문: =5 / 0 / 0 / 장거리공격기술부여
- 능력_규칙설명: 장거리공격 / AP1 이상으로 공격시 상대에게 데미지를 주면 반격받지 않는다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | =5 | passive | ∅ | ∅ | equipped_unit | set_stats | ap=5 | while_equipped | high | ∅
  - r2 | 장거리공격기술부여 | passive | ∅ | ∅ | equipped_unit | grant_skill | skill=장거리공격 | while_equipped | high | ∅
  - r3 | AP1 이상으로 공격시 상대에게 데미지를 주면 반격받지 않는다 | on_attack | AP ≥ 1; 상대에게 데미지를 줌 | ∅ | self | no_counterattack | ∅ | this_attack | high | ∅

### X01477 | 흡혈박쥐머리 | 아이템 | 카드 1장
- 효과문: +1 / 0 / +1 / 흡혈공격기술부여
- 능력_규칙설명: 흡혈공격 / AP1 이상으로 공격시 상대에게 준 HP 데미지의 50%를(올림) 자신의 HP에 더한다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +1 / 0 / +1 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+1;hp=+1 | while_equipped | high | DP 0은 변화 없음
  - r2 | 흡혈공격기술부여 | passive | ∅ | ∅ | equipped_unit | grant_skill | skill=흡혈공격 | while_equipped | high | ∅
  - r3 | AP1 이상으로 공격시 상대에게 준 HP 데미지의 50%를(올림) 자신의 HP에 더한다 | on_attack | AP ≥ 1; 공격 후 | ∅ | self | modify_stats | hp=+(준 HP 데미지x50%, 올림) | this_attack | high | ∅

### X01488 | 일루젼보우 | 아이템 | 카드 1장
- 효과문: +8 / =1 / 0 / 장거리공격기술부여
- 능력_규칙설명: 장거리공격 / AP1 이상으로 공격시 상대에게 데미지를 주면 반격받지 않는다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +8 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+8 | while_equipped | high | ∅
  - r2 | =1 | passive | ∅ | ∅ | equipped_unit | set_stats | dp=1 | while_equipped | high | ∅
  - r3 | 장거리공격기술부여 | passive | ∅ | ∅ | equipped_unit | grant_skill | skill=장거리공격 | while_equipped | high | ∅
  - r4 | AP1 이상으로 공격시 상대에게 데미지를 주면 반격받지 않는다 | on_attack | AP ≥ 1; 상대에게 데미지를 줌 | ∅ | self | no_counterattack | ∅ | this_attack | high | ∅

### X01492 | 블리자드스탭 | 아이템 | 카드 1장
- 효과문: =7 / 0 / 0   +10% / 방어무시기술부여
- 능력_규칙설명: 방어무시 / 상대의 DP를 무시하고 HP를 직접공격한다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | =7 | passive | ∅ | ∅ | equipped_unit | set_stats | ap=7 | while_equipped | high | ∅
  - r2 | +10% | passive | ∅ | ∅ | equipped_unit | modify_coin | coin_rate=+10% | while_equipped | high | ∅
  - r3 | 방어무시기술부여 | passive | ∅ | ∅ | equipped_unit | grant_skill | skill=방어무시 | while_equipped | high | ∅
  - r4 | 상대의 DP를 무시하고 HP를 직접공격한다 | on_attack | ∅ | ∅ | opponent | ignore_dp | ∅ | this_attack | high | ∅
