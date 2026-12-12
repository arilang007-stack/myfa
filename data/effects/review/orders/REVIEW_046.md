# REVIEW_046 — 효과 38개 재검수 (X01978 ~ X02072, 종류: 아이템)

이 작업은 **이미 만들어진 효과 표를 원문과 다시 대조해 틀린 곳을 찾는 일**이다. 새로 분류하는 일이 아니다. 이전 맥락은 없다고 생각하고 아래 순서를 **번호대로** 따른다.

## 순서
1. **`data/effects/review/REVIEW_RULES.md`를 끝까지 읽는다.** 판정 기준·오류 유형·출력 형식이 거기 있다. (읽지 않고 시작하면 결과를 쓸 수 없다.)
2. **`data/effects/orders/LITE_RULES.md`를 끝까지 읽는다.** 허용 값(trigger/target/operation/duration)과 확정 규칙이 거기 있다.
3. 이 파일 아래의 ID 블록을 **위에서부터 하나씩** 읽는다. 블록마다 REVIEW_RULES 3장의 순서(원문 조각 나누기 → 조각마다 대응 줄 찾기 → 줄 점검 → 판정)를 **실제로 수행**한다. 코드·키워드 검색으로 자동 판정하지 않는다.
4. ID마다 판정 한 줄을 `data/effects/review/results/REVIEW_046_verdict.csv`에 쓴다 (OK / FIX / ASK).
5. FIX인 ID는 **그 ID의 줄 전체를 고친 버전**으로 `data/effects/review/results/REVIEW_046_fixrows.csv`에 쓴다 (12열 표준 형식, REVIEW_RULES 6장).
6. 제출 전에 REVIEW_RULES 8장의 자체 점검을 한다.
7. `data/effects/PROGRESS.md` 맨 아래에 한 줄 추가하고, 작업 브랜치 `chatgpt-workspace`에만 저장한다(`main`은 읽기 전용). 그다음 **멈추고** 보고한다. 다음 주문서는 사용자가 지시할 때만 시작한다.

- 결과 파일 1: `data/effects/review/results/REVIEW_046_verdict.csv`
- 결과 파일 2: `data/effects/review/results/REVIEW_046_fixrows.csv` (FIX가 하나도 없으면 헤더만 있는 파일)
- 보고 형식(한 줄): `REVIEW_046 완료. ID 38/38, OK a / FIX b / ASK c, 불확실: X0….`
- 이 파일에 있는 ID만 다룬다. 다른 ID·다른 파일의 내용을 가져와 섞지 않는다.

## 줄 표기법
현재 줄은 `r번호 | source_span | trigger | condition | cost | target | operation | value | duration | confidence | note` 순서다. `∅`는 빈칸이다. 원문의 `/`는 카드 위 줄바꿈 자리이므로 문장을 이어서 읽는다.

---

### X01978 | 체인플레이트 | 아이템 | 카드 1장
- 효과문: +2 / +1 / +1 / 강철화능력부여
- 능력_규칙설명: 강철화 / AP2 이상으로 공격시 자신의 AP -2, DP +1 HP +1 한다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +2 / +1 / +1 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+2;dp=+1;hp=+1 | while_equipped | high | ∅
  - r2 | 강철화능력부여 | passive | ∅ | ∅ | equipped_unit | grant_skill | skill=강철화 | while_equipped | high | ∅
  - r3 | AP2 이상으로 공격시 자신의 AP -2, DP +1 HP +1 한다 | on_attack | AP ≥ 2 | ∅ | self | modify_stats | ap=-2;dp=+1;hp=+1 | this_attack | medium | 공격 시 능력치 변화

### X01980 | 결혼예복 | 아이템 | 카드 1장
- 효과문: +2 / 0 / 0 +10% / 순화능력부여
- 능력_규칙설명: 순화능력 : AP1 이상으로 공격시 상대 AP가 5 이상이면 공격 후 상대 AP/DP=0. / ☆ 상성효과 : AP/DP/HP+1 HC-1. / ☆ 상성카드 : 예비신부.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +2 / 0 / 0 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+2;dp=0;hp=0 | while_equipped | high | ∅
  - r2 | +10% | passive | ∅ | ∅ | equipped_unit | modify_coin | coin_rate=+10% | while_equipped | high | ∅
  - r3 | 순화능력부여 | passive | ∅ | ∅ | equipped_unit | grant_skill | skill=순화능력 | while_equipped | high | ∅
  - r4 | AP1 이상으로 공격시 상대 AP가 5 이상이면 공격 후 상대 AP/DP=0 | on_attack | AP ≥ 1; 상대 AP ≥ 5 | ∅ | opponent | set_stats | ap=0;dp=0 | n_turns:1 | high | ∅
  - r5 | AP/DP/HP+1 | passive | 상성카드=예비신부 | ∅ | equipped_unit | modify_stats | ap=+1;dp=+1;hp=+1 | while_equipped | high | ∅
  - r6 | HC-1 | passive | 상성카드=예비신부 | ∅ | equipped_unit | modify_coin | hp_coin=-1 | while_equipped | medium | HC 약어 의미는 미확정. 원문 수치 HC-1를 그대로 보존하며 숫자 증감 동작만 분류.; C/AC/DC/HC=코인 계열(사용자 확인 12-10)
  - r7 | 상성카드 : 예비신부 | passive | ∅ | ∅ | equipped_unit | none | ∅ | instant | high | 기간정리1210:R4b

### X01983 | 지혜의투구 | 아이템 | 카드 1장
- 효과문: +2 / 0 / +2 +10% / 기술간파공격부여
- 능력_규칙설명: 기술간파 : AP1 이상으로 공격시 적군 기술 보유 유닛이면 AP,DP = 0이 된다. / ☆ 상성효과 : 포밍트랜스 기술 부여. / ☆ 상성카드 : 북해의왕
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +2 / 0 / +2 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+2;dp=0;hp=+2 | while_equipped | high | ∅
  - r2 | +10% | passive | ∅ | ∅ | equipped_unit | modify_coin | coin_rate=+10% | while_equipped | high | ∅
  - r3 | 기술간파공격부여 | passive | ∅ | ∅ | equipped_unit | grant_skill | skill=기술간파공격 | while_equipped | high | ∅
  - r4 | AP1 이상으로 공격시 적군 기술 보유 유닛이면 AP,DP = 0이 된다 | on_attack | AP ≥ 1; 적군 기술 보유 유닛 | ∅ | opponent | set_stats | ap=0;dp=0 | n_turns:1 | high | ∅
  - r5 | 포밍트랜스 기술 부여 | passive | 상성카드=북해의왕 | ∅ | equipped_unit | grant_skill | skill=포밍트랜스 | while_equipped | medium | 상성 효과로 기술 부여
  - r6 | 상성카드 : 북해의왕 | passive | ∅ | ∅ | equipped_unit | none | ∅ | instant | high | 기간정리1210:R4b

### X01989 | 피닉스보우 | 아이템 | 카드 1장
- 효과문: +4 / -2 / 0 HC+1 / 장거리공격기술부여
- 능력_규칙설명: 장거리공격 / AP1 이상으로 공격시 상대에게 데미지를 주면 반격받지 않는다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +4 / -2 / 0 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+4;dp=-2;hp=0 | while_equipped | high | ∅
  - r2 | HC+1 | passive | ∅ | ∅ | equipped_unit | modify_coin | hp_coin=+1 | while_equipped | medium | HC 약어 의미는 미확정. 원문 수치 HC+1를 그대로 보존하며 숫자 증감 동작만 분류.; C/AC/DC/HC=코인 계열(사용자 확인 12-10)
  - r3 | 장거리공격기술부여 | passive | ∅ | ∅ | equipped_unit | grant_skill | skill=장거리공격 | while_equipped | high | ∅
  - r4 | AP1 이상으로 공격시 상대에게 데미지를 주면 반격받지 않는다 | on_attack | AP ≥ 1; 상대에게 데미지를 줌 | ∅ | self | no_counterattack | ∅ | this_attack | high | ∅

### X01992 | 시크릿소드 | 아이템 | 카드 1장
- 효과문: +1 / 0 / 0 +10% AC+1 / 방어무시기술부여
- 능력_규칙설명: 방어무시 / 상대의 DP를 무시하고 HP를 직접공격한다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +1 / 0 / 0 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+1;dp=0;hp=0 | while_equipped | high | ∅
  - r2 | +10% | passive | ∅ | ∅ | equipped_unit | modify_coin | coin_rate=+10% | while_equipped | high | ∅
  - r3 | AC+1 | passive | ∅ | ∅ | equipped_unit | modify_coin | ap_coin=+1 | while_equipped | medium | AC 약어 의미는 미확정. 원문 수치 AC+1를 그대로 보존하며 숫자 증감 동작만 분류.; C/AC/DC/HC=코인 계열(사용자 확인 12-10)
  - r4 | 방어무시기술부여 | passive | ∅ | ∅ | equipped_unit | grant_skill | skill=방어무시 | while_equipped | high | ∅
  - r5 | 상대의 DP를 무시하고 HP를 직접공격한다 | on_attack | ∅ | ∅ | opponent | ignore_dp | ∅ | this_attack | high | ∅

### X01996 | 검은망토 | 아이템 | 카드 1장
- 효과문: 0 / +1 / 0 +5% / 흡혈공격기술부여
- 능력_규칙설명: 흡혈공격 : AP1 이상으로 공격시 상대에게 준 HP 데미지의 50%를(올림) 자신의 HP에 더한다. / ☆ 상성효과 : 검은망토 장착시 : 호러브링거N AP/HP+2, DC-1. / ☆ 상성카드 : 호러브링거N, 검은망토.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 0 / +1 / 0 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=0;dp=+1;hp=0 | while_equipped | high | ∅
  - r2 | +5% | passive | ∅ | ∅ | equipped_unit | modify_coin | coin_rate=+5% | while_equipped | high | ∅
  - r3 | 흡혈공격기술부여 | passive | ∅ | ∅ | equipped_unit | grant_skill | skill=흡혈공격 | while_equipped | high | ∅
  - r4 | AP1 이상으로 공격시 상대에게 준 HP 데미지의 50%를(올림) 자신의 HP에 더한다 | on_attack | AP ≥ 1; 상대에게 준 HP 데미지 | ∅ | self | modify_stats | hp=+(준 HP 데미지의 50%, 올림) | this_attack | medium | 흡혈 회복량은 전투 중 임시 증가로 기록
  - r5 | AP/HP+2 | passive | 상성카드=호러브링거N; 검은망토 장착 | ∅ | equipped_unit | modify_stats | ap=+2;hp=+2 | while_equipped | high | ∅
  - r6 | DC-1 | passive | 상성카드=호러브링거N; 검은망토 장착 | ∅ | equipped_unit | modify_coin | dp_coin=-1 | while_equipped | medium | DC 약어 의미는 미확정. 원문 수치 DC-1를 그대로 보존하며 숫자 증감 동작만 분류.; C/AC/DC/HC=코인 계열(사용자 확인 12-10)
  - r7 | 상성카드 : 호러브링거N, 검은망토 | passive | ∅ | ∅ | equipped_unit | none | ∅ | instant | high | 기간정리1210:R4b

### X01998 | 아쿠아봄 | 아이템 | 카드 1장
- 효과문: +1 / 0 / +1 HC+2 / 자폭공격기술부여
- 능력_규칙설명: 자폭공격 / 자신의 AP/DP/HP를 모두 더해서 공격한다. 공격후 소멸.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +1 / 0 / +1 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+1;dp=0;hp=+1 | while_equipped | high | ∅
  - r2 | HC+2 | passive | ∅ | ∅ | equipped_unit | modify_coin | hp_coin=+2 | while_equipped | medium | HC 약어 의미는 미확정. 원문 수치 HC+2를 그대로 보존하며 숫자 증감 동작만 분류.; C/AC/DC/HC=코인 계열(사용자 확인 12-10)
  - r3 | 자폭공격기술부여 | passive | ∅ | ∅ | equipped_unit | grant_skill | skill=자폭공격 | while_equipped | high | ∅
  - r4 | 자신의 AP/DP/HP를 모두 더해서 공격한다 | on_attack | ∅ | ∅ | self | set_attack_power | AP+DP+HP | this_attack | medium | 자폭공격의 공격력 산식
  - r5 | 공격후 소멸 | on_attack | 자폭공격 발동 | ∅ | self | destroy | ∅ | instant | medium | 공격 후 자신 파괴

### X01999 | 여우꼬리뭉치 | 아이템 | 카드 1장
- 효과문: 0 / 0 / +1 AC+2 / 일반공격기술부여
- 능력_규칙설명: ☆ 상성효과 : 멀리보는로이에게 AP/HP+2, +10%의 효과를 줍니다. / ☆ 상성카드 : 멀리보는로이.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 0 / 0 / +1 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=0;dp=0;hp=+1 | while_equipped | high | ∅
  - r2 | AC+2 | passive | ∅ | ∅ | equipped_unit | modify_coin | ap_coin=+2 | while_equipped | medium | AC 약어 의미는 미확정. 원문 수치 AC+2를 그대로 보존하며 숫자 증감 동작만 분류.; C/AC/DC/HC=코인 계열(사용자 확인 12-10)
  - r3 | 일반공격기술부여 | passive | ∅ | ∅ | equipped_unit | grant_skill | skill=일반공격 | while_equipped | high | ∅
  - r4 | AP/HP+2 | passive | 상성카드=멀리보는로이 | ∅ | equipped_unit | modify_stats | ap=+2;hp=+2 | while_equipped | high | ∅
  - r5 | +10% | passive | 상성카드=멀리보는로이 | ∅ | equipped_unit | modify_coin | coin_rate=+10% | while_equipped | low | 원문은 +10%만 표기되어 코인확률 증가로 잠정 해석
  - r6 | 상성카드 : 멀리보는로이 | passive | ∅ | ∅ | equipped_unit | none | ∅ | instant | high | 기간정리1210:R4b

### X02003 | 수험생의거울 | 아이템 | 카드 1장
- 효과문: +2 / =0 / +1 +5% DC+1
- 능력_규칙설명: ☆ 상성효과 : 하단참조. / ☆ 상성카드 : 리자드대학생(ap/hp+1), 리자드수험생(hp+2).
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +2 / =0 / +1 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+2;hp=+1 | while_equipped | high | ∅
  - r2 | =0 | passive | ∅ | ∅ | equipped_unit | set_stats | dp=0 | while_equipped | high | ∅
  - r3 | +5% | passive | ∅ | ∅ | equipped_unit | modify_coin | coin_rate=+5% | while_equipped | high | ∅
  - r4 | DC+1 | passive | ∅ | ∅ | equipped_unit | modify_coin | dp_coin=+1 | while_equipped | medium | DC 약어 의미 미확정. 원문 수치만 보존.; C/AC/DC/HC=코인 계열(사용자 확인 12-10)
  - r5 | ap/hp+1 | passive | 상성카드=리자드대학생 | ∅ | equipped_unit | modify_stats | ap=+1;hp=+1 | while_equipped | medium | 상성 규칙 하단 참조
  - r6 | hp+2 | passive | 상성카드=리자드수험생 | ∅ | equipped_unit | modify_stats | hp=+2 | while_equipped | medium | 상성 규칙 하단 참조

### X02005 | 피닉스소드 | 아이템 | 카드 1장
- 효과문: =9 / =1 / -1 / 화염공격기술부여
- 능력_규칙설명: 화염공격 / AP1 이상으로 공격시 상대는 DP-1, HP-1(DP에 막힐 시 무효)
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | =9 / =1 | passive | ∅ | ∅ | equipped_unit | set_stats | ap=9;dp=1 | while_equipped | high | ∅
  - r2 | -1 | passive | ∅ | ∅ | equipped_unit | modify_stats | hp=-1 | while_equipped | high | ∅
  - r3 | 화염공격기술부여 | passive | ∅ | ∅ | equipped_unit | grant_skill | skill=화염공격 | while_equipped | high | ∅
  - r4 | AP1 이상으로 공격시 상대는 DP-1, HP-1(DP에 막힐 시 무효) | on_attack | AP ≥ 1; 공격이 DP에 막히지 않음 | ∅ | opponent | modify_stats | dp=-1;hp=-1 | n_turns:1 | medium | DP에 막히면 효과 무효

### X02006 | 거래의증거 | 아이템 | 카드 1장
- 효과문: 0 / 0 / +2 / 공격이용기술부여
- 능력_규칙설명: 공격이용 : 공격시 자신의 AP수치 반만큼(올림) 적 AP를 감소시키고, 감소된 수치만큼 자신의 AP에 더한다. / ☆ 상성효과 : 검과지팡이에게 AP/HP+2, -10%의 효과를 줍니다. / ☆ 상성유닛 : 검과지팡이.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 0 / 0 / +2 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=0;dp=0;hp=+2 | while_equipped | high | ∅
  - r2 | 공격이용기술부여 | passive | ∅ | ∅ | equipped_unit | grant_skill | skill=공격이용 | while_equipped | high | ∅
  - r3 | 자신의 AP수치 반만큼(올림) 적 AP를 감소시키고 | on_attack | AP ≥ 1 | ∅ | opponent | modify_stats | ap=-(자신 AP/2, 올림) | n_turns:1 | medium | 공격이용 능력
  - r4 | 감소된 수치만큼 자신의 AP에 더한다 | on_attack | AP ≥ 1; 상대 AP 감소량 | ∅ | self | modify_stats | ap=+(감소한 수치) | this_attack | medium | 자신의 AP 증가분은 전투 종료 후 복구
  - r5 | AP/HP+2 | passive | 상성유닛=검과지팡이 | ∅ | equipped_unit | modify_stats | ap=+2;hp=+2 | while_equipped | high | ∅
  - r6 | -10% | passive | 상성유닛=검과지팡이 | ∅ | equipped_unit | modify_coin | coin_rate=-10% | while_equipped | high | ∅

### X02019 | 마왕의망토 | 아이템 | 카드 1장
- 효과문: =7 / ▼1 / +1 / 어둠의부름기술부여
- 능력_규칙설명: 어둠의부름 / 적 1파괴시, 아군 소각장 카드 4장 소각 후 아군 필드 다음 위치에 마왕의홀을 착용한 암흑광신도(홀수레벨 파괴시) 또는 다크템플러(짝수레벨 파괴시) 1을 소환.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | =7 | passive | ∅ | ∅ | equipped_unit | set_stats | ap=7 | while_equipped | high | ∅
  - r2 | ▼1 / +1 | passive | ∅ | ∅ | equipped_unit | modify_stats | dp=▼1;hp=+1 | while_equipped | high | ∅
  - r3 | 어둠의부름기술부여 | passive | ∅ | ∅ | equipped_unit | grant_skill | skill=어둠의부름 | while_equipped | high | ∅
  - r4 | 아군 소각장 카드 4장 소각 | on_kill | 적군 1 파괴시 | ∅ | ally_discard_pile | discard_card | count=4;from=아군 소각장 | instant | medium | 어둠의부름 발동 시 소각장 카드 4장 소각
  - r5 | 암흑광신도(홀수레벨 파괴시) | on_kill | 적 1 파괴; 파괴한 적 레벨 홀수 | ∅ | next_ally_field_unit | create_card | card=암흑광신도;count=1;position=다음 위치 | instant | medium | 홀수 레벨 적 파괴 시 다음 위치 소환
  - r6 | 다크템플러(짝수레벨 파괴시) | on_kill | 적 1 파괴; 파괴한 적 레벨 짝수 | ∅ | next_ally_field_unit | create_card | card=다크템플러;count=1;position=다음 위치 | instant | medium | 짝수 레벨 적 파괴 시 다음 위치 소환
  - r7 | 마왕의홀을 착용한 | on_summon | 소환된 유닛 | ∅ | next_ally_field_unit | equip_card | card=마왕의홀 | instant | medium | 소환 유닛에 마왕의홀 장착

### X02020 | 불꽃의심장 | 아이템 | 카드 1장
- 효과문: +2 / =2 / +1 / 나락의화염기술부여
- 능력_규칙설명: 나락의화염 / 자신 레벨 이하 적 유닛 1 파괴시, 파이어볼, 레벨 넘는 유닛 파괴시 파이어링 아군 필드 맨 뒤에 행불로 소환.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +2 / =2 / +1 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+2;hp=+1 | while_equipped | high | ∅
  - r2 | =2 | passive | ∅ | ∅ | equipped_unit | set_stats | dp=2 | while_equipped | high | ∅
  - r3 | 나락의화염기술부여 | passive | ∅ | ∅ | equipped_unit | grant_skill | skill=나락의화염 | while_equipped | high | ∅
  - r4 | 파이어볼 | on_kill | 적 레벨 ≤ 자신 레벨 | ∅ | ally_empty_slot | create_card | card=파이어볼;count=1;position=맨 뒤;status=행동불능 | instant | medium | 자신 레벨 이하 적 파괴 시
  - r5 | 파이어링 | on_kill | 적 레벨 > 자신 레벨 | ∅ | ally_empty_slot | create_card | card=파이어링;count=1;position=맨 뒤;status=행동불능 | instant | medium | 자신 레벨 초과 적 파괴 시

### X02021 | 시련의도끼 | 아이템 | 카드 1장
- 효과문: +3 / =0 / +3 / 분노의폭풍기술부여
- 능력_규칙설명: 분노의폭풍 / 적 1파괴시, 적군 핸드 마법 1은 아군 핸드 카드 1로 교체.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +3 / =0 / +3 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+3;hp=+3 | while_equipped | high | ∅
  - r2 | =0 | passive | ∅ | ∅ | equipped_unit | set_stats | dp=0 | while_equipped | high | ∅
  - r3 | 분노의폭풍기술부여 | passive | ∅ | ∅ | equipped_unit | grant_skill | skill=분노의폭풍 | while_equipped | high | ∅
  - r4 | 적군 핸드 마법 1은 아군 핸드 카드 1로 교체 | on_kill | 적 유닛 1 파괴; 적군 핸드 마법 카드 1 | ∅ | enemy_hand_card_one | transform_card | replacement=ally_hand_card_one | instant | medium | 적 핸드의 마법 카드 1장을 아군 핸드 카드 1로 교체

### X02022 | 생명의뿌리 | 아이템 | 카드 1장
- 효과문: 0 / 0 / =7 +10% / 자연의경고기술부여
- 능력_규칙설명: 자연의경고 / 적 1파괴시, 야수가 아닌 적군 행동 가능 다음 유닛1은 마법개구리 카드로 교체.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | =7 | passive | ∅ | ∅ | equipped_unit | set_stats | hp=7 | while_equipped | high | ∅
  - r2 | +10% | passive | ∅ | ∅ | equipped_unit | modify_coin | coin_rate=+10% | while_equipped | high | ∅
  - r3 | 자연의경고기술부여 | passive | ∅ | ∅ | equipped_unit | grant_skill | skill=자연의경고 | while_equipped | high | ∅
  - r4 | 야수가 아닌 적군 행동 가능 다음 유닛1은 마법개구리 카드로 교체 | on_kill | 적 유닛 1 파괴; 야수가 아닌 행동가능 적 유닛 | ∅ | next_enemy_field_unit | transform_card | card=마법개구리 | instant | medium | 야수가 아닌 행동가능 다음 적 유닛 1체를 교체

### X02023 | 약속의검 | 아이템 | 카드 1장
- 효과문: +2 / +1 / +1 +10% / 무적의철갑기술부여
- 능력_규칙설명: 무적의철갑 / : 적 1 파괴시, 자신의 킬수에 따라 아이템 장착하지 않은 행동 가능한 아군 다음 유닛 아이템 장착. / ▶ 아이템 장착 조건 : 0kill - 킬러나이프, 1kill - 크로스보우, 2kill - 핼버드,3kill - 캐논, 4kill - 미스릴갑옷, 5kill - 투석기, 6kill - 발리스타, 7kill 이상 - 목조전차).
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +2 / +1 / +1 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+2;dp=+1;hp=+1 | while_equipped | high | ∅
  - r2 | +10% | passive | ∅ | ∅ | equipped_unit | modify_coin | coin_rate=+10% | while_equipped | high | ∅
  - r3 | 무적의철갑기술부여 | passive | ∅ | ∅ | equipped_unit | grant_skill | skill=무적의철갑 | while_equipped | high | ∅
  - r4 | 킬러나이프 | on_kill | 적 유닛 1 파괴; 자신 킬수=0; 아이템 미장착 행동가능 아군 유닛 | ∅ | next_ally_field_unit | equip_card | card=킬러나이프 | instant | medium | 킬수에 따라 다음 아이템 미장착 아군 유닛에 장착
  - r5 | 크로스보우 | on_kill | 적 유닛 1 파괴; 자신 킬수=1; 아이템 미장착 행동가능 아군 유닛 | ∅ | next_ally_field_unit | equip_card | card=크로스보우 | instant | medium | 킬수에 따라 다음 아이템 미장착 아군 유닛에 장착
  - r6 | 핼버드 | on_kill | 적 유닛 1 파괴; 자신 킬수=2; 아이템 미장착 행동가능 아군 유닛 | ∅ | next_ally_field_unit | equip_card | card=핼버드 | instant | medium | 킬수에 따라 다음 아이템 미장착 아군 유닛에 장착
  - r7 | 캐논 | on_kill | 적 유닛 1 파괴; 자신 킬수=3; 아이템 미장착 행동가능 아군 유닛 | ∅ | next_ally_field_unit | equip_card | card=캐논 | instant | medium | 킬수에 따라 다음 아이템 미장착 아군 유닛에 장착
  - r8 | 미스릴갑옷 | on_kill | 적 유닛 1 파괴; 자신 킬수=4; 아이템 미장착 행동가능 아군 유닛 | ∅ | next_ally_field_unit | equip_card | card=미스릴갑옷 | instant | medium | 킬수에 따라 다음 아이템 미장착 아군 유닛에 장착
  - r9 | 투석기 | on_kill | 적 유닛 1 파괴; 자신 킬수=5; 아이템 미장착 행동가능 아군 유닛 | ∅ | next_ally_field_unit | equip_card | card=투석기 | instant | medium | 킬수에 따라 다음 아이템 미장착 아군 유닛에 장착
  - r10 | 발리스타 | on_kill | 적 유닛 1 파괴; 자신 킬수=6; 아이템 미장착 행동가능 아군 유닛 | ∅ | next_ally_field_unit | equip_card | card=발리스타 | instant | medium | 킬수에 따라 다음 아이템 미장착 아군 유닛에 장착
  - r11 | 목조전차 | on_kill | 적 유닛 1 파괴; 자신 킬수≥7; 아이템 미장착 행동가능 아군 유닛 | ∅ | next_ally_field_unit | equip_card | card=목조전차 | instant | medium | 킬수에 따라 다음 아이템 미장착 아군 유닛에 장착

### X02024 | 대지의문장 | 아이템 | 카드 1장
- 효과문: +2 / +1 / 0 HC+1 / 대지의역사기술부여
- 능력_규칙설명: 대지의역사 / 적 1파괴시, 턴 일의 자리 수와 백필드 번호 같은 아군 지형 기암절벽으로 교체.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +2 / +1 / 0 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+2;dp=+1;hp=0 | while_equipped | high | ∅
  - r2 | HC+1 | passive | ∅ | ∅ | equipped_unit | modify_coin | hp_coin=+1 | while_equipped | medium | HC 약어 의미 미확정. 원문 수치만 보존.; C/AC/DC/HC=코인 계열(사용자 확인 12-10)
  - r3 | 대지의역사기술부여 | passive | ∅ | ∅ | equipped_unit | grant_skill | skill=대지의역사 | while_equipped | high | ∅
  - r4 | 기암절벽으로 교체 | on_kill | 적 유닛 1 파괴; 백필드 번호=Turn 1의 자리 | ∅ | ally_backfield_terrain | transform_card | card=기암절벽 | instant | medium | Turn 1의 자리와 백필드 번호가 같은 아군 지형

### X02025 | 의지의갑옷 | 아이템 | 카드 1장
- 효과문: +1 / +1 / +3 / 평화의상징기술부여
- 능력_규칙설명: 평화의상징 / 자신 파괴시, 파괴시킨 상대는 "평화의비둘기" 카드로 교체
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +1 / +1 / +3 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+1;dp=+1;hp=+3 | while_equipped | high | ∅
  - r2 | 평화의상징기술부여 | passive | ∅ | ∅ | equipped_unit | grant_skill | skill=평화의상징 | while_equipped | high | ∅
  - r3 | "평화의비둘기" 카드로 교체 | on_destroy | 자신을 파괴시킨 상대 | ∅ | opponent | transform_card | card=평화의비둘기 | instant | medium | 자신을 파괴한 상대를 평화의비둘기로 교체

### X02026 | 산타의썰매 | 아이템 | 카드 1장
- 효과문: +2 / 0 / 0 / 선물배달기술부여
- 능력_규칙설명: 선물배달 / AP 1이상으로 공격시, 아군 적군 핸드 빈 공간 수 적은 쪽에 성탄절선물 카드 1을 생성.(빈 공간수 같으면 둘 다 생성)
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +2 / 0 / 0 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+2;dp=0;hp=0 | while_equipped | high | ∅
  - r2 | 선물배달기술부여 | passive | ∅ | ∅ | equipped_unit | grant_skill | skill=선물배달 | while_equipped | high | ∅
  - r3 | 아군 적군 핸드 빈 공간 수 적은 쪽에 성탄절선물 카드 1을 생성.(빈 공간수 같으면 둘 다 생성) | on_attack | AP ≥ 1 | ∅ | other | create_card | card=성탄절선물;count=1;recipient=side_with_fewer_empty_hand_spaces;tie=both | instant | medium | 아군/적군 핸드 빈 공간 수 비교 후 적은 쪽, 같으면 양쪽 생성

### X02027 | 멸망의시계 | 아이템 | 카드 1장
- 효과문: 0 / 0 / =6 / 타임어택기술부여
- 능력_규칙설명: 타임어택 / AP1이상으로 공격시, Turn의 1의 자리수로 상대를 공격한다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | =6 | passive | ∅ | ∅ | equipped_unit | set_stats | hp=6 | while_equipped | high | ∅
  - r2 | 타임어택기술부여 | passive | ∅ | ∅ | equipped_unit | grant_skill | skill=타임어택 | while_equipped | high | ∅
  - r3 | AP1이상으로 공격시, Turn의 1의 자리수로 상대를 공격한다 | on_attack | AP ≥ 1 | ∅ | self | set_attack_power | AP=Turn의 1의 자리수 | this_attack | medium | ∅

### X02030 | 상아나팔 | 아이템 | 카드 1장
- 효과문: +1 / 0 / =4 HC+1 / 연합공격기술부여
- 능력_규칙설명: 연합공격 / AP 1이상으로 공격시, 아군 필드내 자신과 동일한 능력의 유닛수만큼 AP에추가데미지.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +1 / 0 / =4 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+1;dp=0 | while_equipped | high | ∅
  - r2 | =4 | passive | ∅ | ∅ | equipped_unit | set_stats | hp=4 | while_equipped | high | ∅
  - r3 | HC+1 | passive | ∅ | ∅ | equipped_unit | modify_coin | hp_coin=+1 | while_equipped | medium | HC 약어 의미 미확정. 원문 수치만 보존.; C/AC/DC/HC=코인 계열(사용자 확인 12-10)
  - r4 | 연합공격기술부여 | passive | ∅ | ∅ | equipped_unit | grant_skill | skill=연합공격 | while_equipped | high | ∅
  - r5 | 아군 필드내 자신과 동일한 능력의 유닛수만큼 AP에추가데미지 | on_attack | AP ≥ 1 | ∅ | opponent | add_bonus_damage | 동일 능력 유닛 수 | this_attack | medium | 동일한 능력 유닛 수만큼 추가 데미지. 자신 포함 여부는 원문만으로 불명.

### X02032 | 스톤토템 | 아이템 | 카드 1장
- 효과문: +1 / =1 / 0 +5% DC+1 / 돌진공격기술부여
- 능력_규칙설명: 돌진공격 / 상대를 공격시 자신의 AP에 DP를 더해 공격.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +1 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+1 | while_equipped | high | ∅
  - r2 | =1 | passive | ∅ | ∅ | equipped_unit | set_stats | dp=1 | while_equipped | high | ∅
  - r3 | +5% | passive | ∅ | ∅ | equipped_unit | modify_coin | coin_rate=+5% | while_equipped | high | ∅
  - r4 | DC+1 | passive | ∅ | ∅ | equipped_unit | modify_coin | dp_coin=+1 | while_equipped | medium | DC 약어 의미 미확정. 원문 수치만 보존.; C/AC/DC/HC=코인 계열(사용자 확인 12-10)
  - r5 | 돌진공격기술부여 | passive | ∅ | ∅ | equipped_unit | grant_skill | skill=돌진공격 | while_equipped | high | ∅
  - r6 | 상대를 공격시 자신의 AP에 DP를 더해 공격 | on_attack | ∅ | ∅ | self | set_attack_power | AP+DP | this_attack | high | ∅

### X02033 | 연체도서장부 | 아이템 | 카드 1장
- 효과문: 0 / +2 / +1 / 디펜브레스기술부여
- 능력_규칙설명: 디펜브레스 / AP1 이상으로 공격시 아군 핸드 유닛 1에 DP+1 을 한다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 0 / +2 / +1 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=0;dp=+2;hp=+1 | while_equipped | high | ∅
  - r2 | 디펜브레스기술부여 | passive | ∅ | ∅ | equipped_unit | grant_skill | skill=디펜브레스 | while_equipped | high | ∅
  - r3 | AP1 이상으로 공격시 아군 핸드 유닛 1에 DP+1 을 한다 | on_attack | AP ≥ 1 | ∅ | ally_hand_unit_one | modify_stats | dp=+1 | hand_then_1turn | medium | 아군 핸드 유닛 1체 DP 증가; 기간정리1210:핸드유닛스탯(필드 올리기 전까지 유지, 올린 뒤 1턴 후 원복)

### X02035 | 정령의서클릿 | 아이템 | 카드 1장
- 효과문: +3 / 0 / +2 -10% / 화염공격기술부여
- 능력_규칙설명: 화염공격 / AP1 이상으로 공격시 상대는 DP-1, HP-1(DP에 막힐 시 무효)
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +3 / 0 / +2 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+3;dp=0;hp=+2 | while_equipped | high | ∅
  - r2 | -10% | passive | ∅ | ∅ | equipped_unit | modify_coin | coin_rate=-10% | while_equipped | high | ∅
  - r3 | 화염공격기술부여 | passive | ∅ | ∅ | equipped_unit | grant_skill | skill=화염공격 | while_equipped | high | ∅
  - r4 | AP1 이상으로 공격시 상대는 DP-1, HP-1(DP에 막힐 시 무효) | on_attack | AP ≥ 1; 공격이 DP에 막히지 않음 | ∅ | opponent | modify_stats | dp=-1;hp=-1 | n_turns:1 | medium | DP에 막히면 효과 무효

### X02040 | 낙뢰의망토 | 아이템 | 카드 1장
- 효과문: -1 / 0 / +1 +10% DC+2
- 능력_규칙설명: ☆ 상성효과 : 낙뢰의망토 장착시 : 선더닛시N _ AP+3, HP+2. / ☆ 상성카드 : 선더닛시N.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | -1 / 0 / +1 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=-1;dp=0;hp=+1 | while_equipped | high | ∅
  - r2 | +10% | passive | ∅ | ∅ | equipped_unit | modify_coin | coin_rate=+10% | while_equipped | high | ∅
  - r3 | DC+2 | passive | ∅ | ∅ | equipped_unit | modify_coin | dp_coin=+2 | while_equipped | medium | DC 약어 의미 미확정. 원문 수치만 보존.; C/AC/DC/HC=코인 계열(사용자 확인 12-10)
  - r4 | AP+3, HP+2 | passive | 상성카드=선더닛시N; 낙뢰의망토 장착 | ∅ | equipped_unit | modify_stats | ap=+3;hp=+2 | while_equipped | high | ∅

### X02041 | 낡은외투 | 아이템 | 카드 1장
- 효과문: +2 / =1 / +1 HC-1 / 주문제압기술부여
- 능력_규칙설명: 주문제압 / AP1이상으로 공격시 상대가 마법이면 공격 후 상대 AP,DP=0,HP=1.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +2 / =1 / +1 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+2;hp=+1 | while_equipped | high | ∅
  - r2 | =1 | passive | ∅ | ∅ | equipped_unit | set_stats | dp=1 | while_equipped | high | ∅
  - r3 | HC-1 | passive | ∅ | ∅ | equipped_unit | modify_coin | hp_coin=-1 | while_equipped | medium | HC 약어 의미 미확정. 원문 수치만 보존.; C/AC/DC/HC=코인 계열(사용자 확인 12-10)
  - r4 | 주문제압기술부여 | passive | ∅ | ∅ | equipped_unit | grant_skill | skill=주문제압 | while_equipped | high | ∅
  - r5 | AP1이상으로 공격시 상대가 마법이면 공격 후 상대 AP,DP=0,HP=1 | on_attack | AP ≥ 1; 상대가 마법 | ∅ | opponent | set_stats | ap=0;dp=0;hp=1 | n_turns:1 | high | ∅

### X02044 | 결계의주춧돌 | 아이템 | 카드 1장
- 효과문: 0 / +1 / +1 / 숲의수호기술부여
- 능력_규칙설명: 숲의수호 / 자신 파괴시 아군 백필드 숲속성 지형 1 파괴 후 아군 필드 맨 뒤에 재생성. / ▶ 상대방의 공격을 받기 전 상태로 인한 데미지 처리로 HP가 0이하가 될 경우에는 재생성불가.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 0 / +1 / +1 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=0;dp=+1;hp=+1 | while_equipped | high | ∅
  - r2 | 숲의수호기술부여 | passive | ∅ | ∅ | equipped_unit | grant_skill | skill=숲의수호 | while_equipped | high | ∅
  - r3 | 아군 백필드 숲속성 지형 1 파괴 | on_destroy | 자신 파괴; 숲속성 아군 백필드 지형 1개 | ∅ | ally_backfield_terrain | destroy | count=1;terrain=숲 | instant | medium | 상태 피해로 상대 공격 전 HP 0 이하가 된 경우 발동/재생성 불가
  - r4 | 아군 필드 맨 뒤에 재생성 | on_destroy | 자신 파괴; 숲속성 지형 파괴 성공 | ∅ | ally_empty_slot | create_card | card=파괴한 숲속성 지형;position=맨 뒤 | instant | medium | 파괴한 숲속성 지형을 아군 필드 맨 뒤에 재생성

### X02048 | 저주받은피 | 아이템 | 카드 1장
- 효과문: +2 / 0 / +1 -5% / 시체먹기기술부여
- 능력_규칙설명: 시체먹기 : 적 1파괴시, 자신 HP +2. / ☆ 상성효과 : AP+1, HP+2, HC-1. / ☆ 상성카드 : 불사의에브릭.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +2 / 0 / +1 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+2;dp=0;hp=+1 | while_equipped | high | ∅
  - r2 | -5% | passive | ∅ | ∅ | equipped_unit | modify_coin | coin_rate=-5% | while_equipped | high | ∅
  - r3 | 시체먹기기술부여 | passive | ∅ | ∅ | equipped_unit | grant_skill | skill=시체먹기 | while_equipped | high | ∅
  - r4 | 적 1파괴시, 자신 HP +2 | on_kill | 적 유닛 1 파괴 | ∅ | self | modify_stats | hp=+2 | n_turns:1 | high | ∅
  - r5 | AP+1, HP+2 | passive | 상성카드=불사의에브릭 | ∅ | equipped_unit | modify_stats | ap=+1;hp=+2 | while_equipped | high | ∅
  - r6 | HC-1 | passive | 상성카드=불사의에브릭 | ∅ | equipped_unit | modify_coin | hp_coin=-1 | while_equipped | medium | HC 약어 의미 미확정. 원문 수치만 보존.; C/AC/DC/HC=코인 계열(사용자 확인 12-10)

### X02049 | 브륜힐트 | 아이템 | 카드 1장
- 효과문: +3 / ▼1 / +1 / 기술봉쇄공격부여
- 능력_규칙설명: 기술봉쇄 : AP1 이상으로 공격시 상대의 특수기술이 일반기술로 바뀐다. / ☆ 상성효과 : HC+1, HP+1, 코인률 +10%. / ☆ 상성카드 : 왕녀브륜힐트.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +3 / ▼1 / +1 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+3;dp=▼1;hp=+1 | while_equipped | high | ∅
  - r2 | 기술봉쇄공격부여 | passive | ∅ | ∅ | equipped_unit | grant_skill | skill=기술봉쇄 | while_equipped | high | ∅
  - r3 | AP1 이상으로 공격시 상대의 특수기술이 일반기술로 바뀐다 | on_attack | AP ≥ 1 | ∅ | opponent | replace_skill | special_skill=일반기술 | n_turns:1 | high | ∅
  - r4 | HC+1 | passive | 상성카드=왕녀브륜힐트 | ∅ | equipped_unit | modify_coin | hp_coin=+1 | while_equipped | medium | HC 약어 의미 미확정. 원문 수치만 보존.; C/AC/DC/HC=코인 계열(사용자 확인 12-10)
  - r5 | HP+1 | passive | 상성카드=왕녀브륜힐트 | ∅ | equipped_unit | modify_stats | hp=+1 | while_equipped | high | ∅
  - r6 | +10% | passive | 상성카드=왕녀브륜힐트 | ∅ | equipped_unit | modify_coin | coin_rate=+10% | while_equipped | high | ∅

### X02054 | 약품설명서 | 아이템 | 카드 1장
- 효과문: +3 / ▲1 / 0 / 투척공격기술부여
- 능력_규칙설명: 투척공격 / 적 1파괴시, 적 필드 행동가능 다음 유닛 AP/DP/HP -1
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +3 / ▲1 / 0 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+3;dp=▲1;hp=0 | while_equipped | high | ∅
  - r2 | 투척공격기술부여 | passive | ∅ | ∅ | equipped_unit | grant_skill | skill=투척공격 | while_equipped | high | ∅
  - r3 | 적 1파괴시, 적 필드 행동가능 다음 유닛 AP/DP/HP -1 | on_kill | 적 유닛 1 파괴 | ∅ | next_enemy_field_unit | modify_stats | ap=-1;dp=-1;hp=-1 | n_turns:1 | medium | 적 필드 행동가능 다음 유닛 1체 능력치 감소

### X02057 | 리프사이더 | 아이템 | 카드 1장
- 효과문: =6 / =1 / +2 / 방어흡수기술부여
- 능력_규칙설명: 방어흡수 / AP1이상으로 공격시, 적군 DP만큼 자신 HP증가.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | =6 / =1 | passive | ∅ | ∅ | equipped_unit | set_stats | ap=6;dp=1 | while_equipped | high | ∅
  - r2 | +2 | passive | ∅ | ∅ | equipped_unit | modify_stats | hp=+2 | while_equipped | high | ∅
  - r3 | 방어흡수기술부여 | passive | ∅ | ∅ | equipped_unit | grant_skill | skill=방어흡수 | while_equipped | high | ∅
  - r4 | AP1이상으로 공격시, 적군 DP만큼 자신 HP증가 | on_attack | AP ≥ 1 | ∅ | self | modify_stats | hp=+상대 DP | this_attack | medium | 상대 DP만큼 자신의 HP를 전투 중 증가

### X02059 | 사막의보석 | 아이템 | 카드 1장
- 효과문: +3 / =1 / +3 / 기선제압기술부여
- 능력_규칙설명: 기선제압 / 적군이 아군보다 이하 레벨일 경우 데미지를 1 덜 받는다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +3 / =1 / +3 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+3;hp=+3 | while_equipped | high | ∅
  - r2 | =1 | passive | ∅ | ∅ | equipped_unit | set_stats | dp=1 | while_equipped | high | ∅
  - r3 | 기선제압기술부여 | passive | ∅ | ∅ | equipped_unit | grant_skill | skill=기선제압 | while_equipped | high | ∅
  - r4 | 적군이 아군보다 이하 레벨일 경우 데미지를 1 덜 받는다 | on_defend | 적 레벨 ≤ 자신 레벨 | ∅ | self | reduce_damage_taken | damage=1 | this_attack | medium | 방어 중 받는 피해 1 감소

### X02060 | 연회용장갑 | 아이템 | 카드 1장
- 효과문: +1 / =1 / +2
- 능력_규칙설명: ☆ 상성효과 : 레이디비앙카에게 AP+1, HP+2 효과를 줍니다. / ☆ 상성유닛 : 레이디비앙카.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +1 / =1 / +2 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+1;hp=+2 | while_equipped | high | ∅
  - r2 | =1 | passive | ∅ | ∅ | equipped_unit | set_stats | dp=1 | while_equipped | high | ∅
  - r3 | AP+1, HP+2 | passive | 상성유닛=레이디비앙카 | ∅ | equipped_unit | modify_stats | ap=+1;hp=+2 | while_equipped | medium | 상성 규칙 하단 참조

### X02061 | 본마인 | 아이템 | 카드 1장
- 효과문: 0 / +1 / +1 HC-1 / 저주공격기술부여
- 능력_규칙설명: 저주공격 / AP1 이상으로 공격시 상대 AP-2 , DP-2
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 0 / +1 / +1 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=0;dp=+1;hp=+1 | while_equipped | high | ∅
  - r2 | HC-1 | passive | ∅ | ∅ | equipped_unit | modify_coin | hp_coin=-1 | while_equipped | medium | HC 약어 의미 미확정. 원문 수치만 보존.; C/AC/DC/HC=코인 계열(사용자 확인 12-10)
  - r3 | 저주공격기술부여 | passive | ∅ | ∅ | equipped_unit | grant_skill | skill=저주공격 | while_equipped | high | ∅
  - r4 | AP1 이상으로 공격시 상대 AP-2 , DP-2 | on_attack | AP ≥ 1 | ∅ | opponent | modify_stats | ap=-2;dp=-2 | n_turns:1 | high | ∅

### X02063 | 보물지도 | 아이템 | 카드 1장
- 효과문: +2 / =0 / +2 / 솔생성능력
- 능력_규칙설명: 솔생성 / AP1 이상으로 공격시 자신의 속성 소울 1개를 다음턴에 추가한다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +2 / =0 / +2 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+2;hp=+2 | while_equipped | high | ∅
  - r2 | =0 | passive | ∅ | ∅ | equipped_unit | set_stats | dp=0 | while_equipped | high | ∅
  - r3 | 솔생성능력 | passive | ∅ | ∅ | equipped_unit | grant_skill | skill=솔생성 | while_equipped | high | ∅
  - r4 | AP1 이상으로 공격시 자신의 속성 소울 1개를 다음턴에 추가한다 | on_attack | AP ≥ 1 | ∅ | own_player | generate_soul | type=자신의 속성;count=1;when=next_turn | instant | medium | 다음 턴에 생성되는 예약 효과

### X02065 | 뱀피릭로브 | 아이템 | 카드 1장
- 효과문: -1 / +1 / +1 HC-1 / 흡혈공격기술부여
- 능력_규칙설명: 흡혈공격 / AP1 이상으로 공격시 상대에게 준 HP 데미지의 50%를(올림) 자신의 HP에 더한다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | -1 / +1 / +1 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=-1;dp=+1;hp=+1 | while_equipped | high | ∅
  - r2 | HC-1 | passive | ∅ | ∅ | equipped_unit | modify_coin | hp_coin=-1 | while_equipped | medium | HC 약어 의미 미확정. 원문 수치만 보존.; C/AC/DC/HC=코인 계열(사용자 확인 12-10)
  - r3 | 흡혈공격기술부여 | passive | ∅ | ∅ | equipped_unit | grant_skill | skill=흡혈공격 | while_equipped | high | ∅
  - r4 | AP1 이상으로 공격시 상대에게 준 HP 데미지의 50%를(올림) 자신의 HP에 더한다 | on_attack | AP ≥ 1 | ∅ | self | modify_stats | hp=+(준 HP 데미지x50%, 올림) | this_attack | medium | 실제 준 HP 데미지의 절반(올림)을 공격 중 자신의 HP에 더함

### X02070 | 모래주머니 | 아이템 | 카드 1장
- 효과문: 0 / =0 / +2 +15%
- 능력_규칙설명: ☆ 상성효과 : 찰나의승부사에게 AP/HP+1, C+1의 효과를 줍니다. / ☆ 상성유닛 : 찰나의승부사.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 0 / =0 / +2 | passive | ∅ | ∅ | equipped_unit | modify_stats | hp=+2 | while_equipped | high | ∅
  - r2 | =0 | passive | ∅ | ∅ | equipped_unit | set_stats | dp=0 | while_equipped | high | ∅
  - r3 | +15% | passive | ∅ | ∅ | equipped_unit | modify_coin | coin_rate=+15% | while_equipped | high | ∅
  - r4 | AP/HP+1 | passive | 상성유닛=찰나의승부사 | ∅ | equipped_unit | modify_stats | ap=+1;hp=+1 | while_equipped | medium | 상성 규칙 하단 참조
  - r5 | C+1 | passive | 상성유닛=찰나의승부사 | ∅ | equipped_unit | modify_coin | coin=+1 | while_equipped | medium | C 약어 의미 미확정. 상성 효과 수치만 보존.; C/AC/DC/HC=코인 계열(사용자 확인 12-10)

### X02072 | 울티밋매터 | 아이템 | 카드 1장
- 효과문: +1 / 0 / +1 +5% / 기술봉쇄/파워트렌스
- 능력_규칙설명: 기술봉쇄 / AP1 이상으로 공격시 상대의 특수기술이 일반기술로 바뀐다. / 파워트렌스 / 파워트렌스 : 자신 파괴시, 아군 필드 행동가능 다음 금속유닛 1에게 울티밋매터(원본) 장착
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +1 / 0 / +1 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+1;dp=0;hp=+1 | while_equipped | high | ∅
  - r2 | +5% | passive | ∅ | ∅ | equipped_unit | modify_coin | coin_rate=+5% | while_equipped | high | ∅
  - r3 | 기술봉쇄 | passive | ∅ | ∅ | equipped_unit | grant_skill | skill=기술봉쇄 | while_equipped | high | ∅
  - r4 | AP1 이상으로 공격시 상대의 특수기술이 일반기술로 바뀐다 | on_attack | AP ≥ 1 | ∅ | opponent | replace_skill | skill=일반기술 | n_turns:1 | high | ∅
  - r5 | 파워트렌스 | passive | ∅ | ∅ | equipped_unit | grant_skill | skill=파워트렌스 | while_equipped | high | ∅
  - r6 | 자신 파괴시, 아군 필드 행동가능 다음 금속유닛 1에게 울티밋매터(원본) 장착 | on_destroy | 아군 필드 행동가능 다음 금속 유닛 존재 | ∅ | next_ally_field_unit | equip_card | card=울티밋매터(원본) | instant | medium | 금속 유닛 조건 및 행동가능 다음 대상 제한
