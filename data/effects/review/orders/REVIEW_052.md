# REVIEW_052 — 효과 39개 재검수 (X02415 ~ X02478, 종류: 아이템)

이 작업은 **이미 만들어진 효과 표를 원문과 다시 대조해 틀린 곳을 찾는 일**이다. 새로 분류하는 일이 아니다. 이전 맥락은 없다고 생각하고 아래 순서를 **번호대로** 따른다.

## 순서
1. **`data/effects/review/REVIEW_RULES.md`를 끝까지 읽는다.** 판정 기준·오류 유형·출력 형식이 거기 있다. (읽지 않고 시작하면 결과를 쓸 수 없다.)
2. **`data/effects/orders/LITE_RULES.md`를 끝까지 읽는다.** 허용 값(trigger/target/operation/duration)과 확정 규칙이 거기 있다.
3. 이 파일 아래의 ID 블록을 **위에서부터 하나씩** 읽는다. 블록마다 REVIEW_RULES 3장의 순서(원문 조각 나누기 → 조각마다 대응 줄 찾기 → 줄 점검 → 판정)를 **실제로 수행**한다. 코드·키워드 검색으로 자동 판정하지 않는다.
4. ID마다 판정 한 줄을 `data/effects/review/results/REVIEW_052_verdict.csv`에 쓴다 (OK / FIX / ASK).
5. FIX인 ID는 **그 ID의 줄 전체를 고친 버전**으로 `data/effects/review/results/REVIEW_052_fixrows.csv`에 쓴다 (12열 표준 형식, REVIEW_RULES 6장).
6. 제출 전에 REVIEW_RULES 8장의 자체 점검을 한다.
7. `data/effects/PROGRESS.md` 맨 아래에 한 줄 추가하고, 작업 브랜치 `chatgpt-workspace`에만 저장한다(`main`은 읽기 전용). 그다음 **멈추고** 보고한다. 다음 주문서는 사용자가 지시할 때만 시작한다.

- 결과 파일 1: `data/effects/review/results/REVIEW_052_verdict.csv`
- 결과 파일 2: `data/effects/review/results/REVIEW_052_fixrows.csv` (FIX가 하나도 없으면 헤더만 있는 파일)
- 보고 형식(한 줄): `REVIEW_052 완료. ID 39/39, OK a / FIX b / ASK c, 불확실: X0….`
- 이 파일에 있는 ID만 다룬다. 다른 ID·다른 파일의 내용을 가져와 섞지 않는다.

## 줄 표기법
현재 줄은 `r번호 | source_span | trigger | condition | cost | target | operation | value | duration | confidence | note` 순서다. `∅`는 빈칸이다. 원문의 `/`는 카드 위 줄바꿈 자리이므로 문장을 이어서 읽는다.

---

### X02415 | 마녀의수정구 | 아이템 | 카드 1장
- 효과문: +2 / ★2 / 0 / 예측공격기술부여
- 능력_규칙설명: 예측공격 / AP 1이상 공격시, 자신의 AP와 적 AP의 홀짝이 같으면 해당 적 유닛 AP=0
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +2 / ★2 / 0 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+2;dp=★2;hp=0 | while_equipped | high | ∅
  - r2 | 예측공격기술부여 | passive | ∅ | ∅ | equipped_unit | grant_skill | skill=예측공격 | while_equipped | medium | 아이템 장착 중 기술 부여
  - r3 | 자신의 AP와 적 AP의 홀짝이 같으면 해당 적 유닛 AP=0 | on_attack | AP ≥ 1; 자신의 AP와 적 AP의 홀짝이 같음 | ∅ | opponent | set_stats | ap=0 | n_turns:1 | high | 예측공격 효과

### X02417 | 스노우피스트 | 아이템 | 카드 1장
- 효과문: +2 / 0 / +2 / 마법숙련기술부여
- 능력_규칙설명: 마법숙련 / AP1 이상 공격시, 공격 당한 유닛이 마법이면 +2추가 데미지를 준다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +2 / 0 / +2 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+2;dp=0;hp=+2 | while_equipped | high | ∅
  - r2 | 마법숙련기술부여 | passive | ∅ | ∅ | equipped_unit | grant_skill | skill=마법숙련 | while_equipped | medium | 아이템 장착 중 기술 부여
  - r3 | 공격 당한 유닛이 마법이면 +2추가 데미지를 준다 | on_attack | AP ≥ 1; 상대가 마법 | ∅ | opponent | add_bonus_damage | 2 | this_attack | high | 마법숙련 효과

### X02418 | 나뭇잎방패 | 아이템 | 카드 1장
- 효과문: 0 / ★2 / +1 / 실드어택기술부여
- 능력_규칙설명: 실드어택 / AP 1이상 공격시, 적 유닛과 자신의 DP수치 차이만큼 추가데미지를 준다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 0 / ★2 / +1 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=0;dp=★2;hp=+1 | while_equipped | high | ∅
  - r2 | 실드어택기술부여 | passive | ∅ | ∅ | equipped_unit | grant_skill | skill=실드어택 | while_equipped | medium | 아이템 장착 중 기술 부여
  - r3 | 적 유닛과 자신의 DP수치 차이만큼 추가데미지를 준다 | on_attack | AP ≥ 1 | ∅ | opponent | add_bonus_damage | 자신과 상대의 DP 차이 | this_attack | medium | 실드어택 효과; 차이의 부호·절댓값 여부 미확정

### X02419 | 참마도 | 아이템 | 카드 1장
- 효과문: +3 / +1 / 0 / 일격필살기술부여
- 능력_규칙설명: 일격필살 / AP1이상으로 공격시, 적 유니트 코인이 모두 앞 면이면 상대유닛 파괴.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +3 / +1 / 0 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+3;dp=+1;hp=0 | while_equipped | high | ∅
  - r2 | 일격필살기술부여 | passive | ∅ | ∅ | equipped_unit | grant_skill | skill=일격필살 | while_equipped | medium | 아이템 장착 중 기술 부여
  - r3 | 적 유니트 코인이 모두 앞 면이면 상대유닛 파괴 | on_attack | AP ≥ 1; 적 유닛 코인이 모두 앞면 | ∅ | opponent | destroy | ∅ | instant | high | 일격필살 효과

### X02420 | 오크군기 | 아이템 | 카드 1장
- 효과문: +2 / 0 / +1 / 연합공격기술부여
- 능력_규칙설명: 연합공격 / AP 1이상으로 공격시, 아군 필드내 자신과 동일한 능력의 유닛수만큼 AP에추가데미지.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +2 / 0 / +1 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+2;dp=0;hp=+1 | while_equipped | high | ∅
  - r2 | 연합공격기술부여 | passive | ∅ | ∅ | equipped_unit | grant_skill | skill=연합공격 | while_equipped | medium | 아이템 장착 중 기술 부여
  - r3 | 아군 필드내 자신과 동일한 능력의 유닛수만큼 AP에추가데미지 | on_attack | AP ≥ 1 | ∅ | opponent | add_bonus_damage | 동일 능력 아군 필드 유닛 수 | this_attack | medium | 연합공격 효과; 자신 포함 여부 원문 불명

### X02421 | 트윙클보우 | 아이템 | 카드 1장
- 효과문: +4 / ▼0 / +1 / 장거리공격기술부여
- 능력_규칙설명: 장거리공격 / AP1 이상으로 공격시 상대에게 데미지를 주면 반격받지 않는다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +4 / ▼0 / +1 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+4;dp=▼0;hp=+1 | while_equipped | high | ∅
  - r2 | 장거리공격기술부여 | passive | ∅ | ∅ | equipped_unit | grant_skill | skill=장거리공격 | while_equipped | medium | 아이템 장착 중 기술 부여
  - r3 | 상대에게 데미지를 주면 반격받지 않는다 | on_attack | AP ≥ 1; 상대에게 데미지를 줌 | ∅ | self | no_counterattack | ∅ | this_attack | high | 장거리공격 효과

### X02423 | 비슐로의증표 | 아이템 | 카드 1장
- 효과문: +5 / 0 / 0 / 화염공격기술부여
- 능력_규칙설명: 화염공격 / AP1 이상으로 공격시 상대는 DP-1, HP-1(DP에 막힐 시 무효)
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +5 / 0 / 0 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+5;dp=0;hp=0 | while_equipped | high | ∅
  - r2 | 화염공격기술부여 | passive | ∅ | ∅ | equipped_unit | grant_skill | skill=화염공격 | while_equipped | medium | 아이템 장착 중 기술 부여
  - r3 | 상대는 DP-1 | on_attack | AP ≥ 1 | ∅ | opponent | modify_stats | dp=-1 | n_turns:1 | high | 화염공격 효과
  - r4 | HP-1(DP에 막힐 시 무효) | on_attack | AP ≥ 1; DP에 막히지 않을 때 | ∅ | opponent | modify_stats | hp=-1 | n_turns:1 | high | 화염공격 효과

### X02424 | 커틀러스 | 아이템 | 카드 1장
- 효과문: +3 / 0 / +1 C+1 / 약탈공격기술부여
- 능력_규칙설명: 약탈공격 / AP 1이상으로 공격시, 자신과 상대의 코인 수 차이만큼 추가데미지.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +3 / 0 / +1 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+3;dp=0;hp=+1 | while_equipped | high | ∅
  - r2 | C+1 | passive | ∅ | ∅ | equipped_unit | modify_coin | coin=+1 | while_equipped | medium | C 의미 미확정; C/AC/DC/HC=코인 계열(사용자 확인 12-10)
  - r3 | 약탈공격기술부여 | passive | ∅ | ∅ | equipped_unit | grant_skill | skill=약탈공격 | while_equipped | medium | 아이템 장착 중 기술 부여
  - r4 | 자신과 상대의 코인 수 차이만큼 추가데미지 | on_attack | AP ≥ 1 | ∅ | opponent | add_bonus_damage | abs(자신 코인 수-상대 코인 수) | this_attack | high | 약탈공격; 사용자 확정 규칙 X00410의 코인 차이 절댓값 적용

### X02428 | 번개의창 | 아이템 | 카드 1장
- 효과문: +4 / 0 / 0 / 방어이용기술부여
- 능력_규칙설명: 방어이용 / AP1 이상으로 공격시 상대의 DP를 자신의 AP에 더해 HP를 직접 공격한다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +4 / 0 / 0 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+4;dp=0;hp=0 | while_equipped | high | ∅
  - r2 | 방어이용기술부여 | passive | ∅ | ∅ | equipped_unit | grant_skill | skill=방어이용 | while_equipped | medium | 아이템 장착 중 기술 부여
  - r3 | 상대의 DP를 자신의 AP에 더해 | on_attack | AP ≥ 1 | ∅ | self | set_attack_power | AP+상대DP | this_attack | high | 방어이용 효과
  - r4 | HP를 직접 공격한다 | on_attack | AP ≥ 1 | ∅ | opponent | ignore_dp | ∅ | this_attack | high | 방어이용 효과

### X02429 | 본부메랑 | 아이템 | 카드 1장
- 효과문: +4 / 0 / 0 / 장거리공격기술부여
- 능력_규칙설명: 장거리공격 / AP1 이상으로 공격시 상대에게 데미지를 주면 반격받지 않는다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +4 / 0 / 0 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+4;dp=0;hp=0 | while_equipped | high | ∅
  - r2 | 장거리공격기술부여 | passive | ∅ | ∅ | equipped_unit | grant_skill | skill=장거리공격 | while_equipped | medium | 아이템 장착 중 기술 부여
  - r3 | 상대에게 데미지를 주면 반격받지 않는다 | on_attack | AP ≥ 1; 상대에게 데미지를 줌 | ∅ | self | no_counterattack | ∅ | this_attack | high | 장거리공격 효과

### X02431 | 아틀란티스기 | 아이템 | 카드 1장
- 효과문: +2 / +1 / 0 / 연합공격기술부여
- 능력_규칙설명: 연합공격 / AP 1이상으로 공격시, 아군 필드내 자신과 동일한 능력의 유닛수만큼 AP에추가데미지.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +2 / +1 / 0 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+2;dp=+1;hp=0 | while_equipped | high | ∅
  - r2 | 연합공격기술부여 | passive | ∅ | ∅ | equipped_unit | grant_skill | skill=연합공격 | while_equipped | medium | 아이템 장착 중 기술 부여
  - r3 | 아군 필드내 자신과 동일한 능력의 유닛수만큼 AP에추가데미지 | on_attack | AP ≥ 1 | ∅ | opponent | add_bonus_damage | 동일 능력 아군 필드 유닛 수 | this_attack | medium | 연합공격 효과; 자신 포함 여부 원문 불명

### X02432 | 넝쿨채찍 | 아이템 | 카드 1장
- 효과문: 0 / 0 / +3 / 야수제압기술부여
- 능력_규칙설명: 야수제압 / AP 1 이상으로 공격시 상대가 야수면 공격 후 상대 AP,DP=0, HP=1
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 0 / 0 / +3 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=0;dp=0;hp=+3 | while_equipped | high | ∅
  - r2 | 야수제압기술부여 | passive | ∅ | ∅ | equipped_unit | grant_skill | skill=야수제압 | while_equipped | medium | 아이템 장착 중 기술 부여
  - r3 | 상대가 야수면 공격 후 상대 AP,DP=0, HP=1 | on_attack | AP ≥ 1; 상대가 야수 | ∅ | opponent | set_stats | ap=0;dp=0;hp=1 | n_turns:1 | high | 야수제압 효과

### X02434 | 블러디하울 | 아이템 | 카드 1장
- 효과문: +3 / 0 / +1 / 흡혈공격기술부여
- 능력_규칙설명: 흡혈공격 / AP1 이상으로 공격시 상대에게 준 HP 데미지의 50%를(올림) 자신의 HP에 더한다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +3 / 0 / +1 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+3;dp=0;hp=+1 | while_equipped | high | ∅
  - r2 | 흡혈공격기술부여 | passive | ∅ | ∅ | equipped_unit | grant_skill | skill=흡혈공격 | while_equipped | medium | 아이템 장착 중 기술 부여
  - r3 | 상대에게 준 HP 데미지의 50%를(올림) 자신의 HP에 더한다 | on_attack | AP ≥ 1; 공격 후 | ∅ | self | modify_stats | hp=+(준 HP 데미지x50%, 올림) | this_attack | high | 흡혈공격 효과

### X02437 | 화염의채찍 | 아이템 | 카드 1장
- 효과문: +3 / =1 / +1 / 화염공격기술부여
- 능력_규칙설명: 화염공격 / AP1 이상으로 공격시 상대는 DP-1, HP-1(DP에 막힐 시 무효)
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | =1 | passive | ∅ | ∅ | equipped_unit | set_stats | dp=1 | while_equipped | high | ∅
  - r2 | +3 / =1 / +1 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+3;hp=+1 | while_equipped | high | Claude 분리(12-10)
  - r3 | 화염공격기술부여 | passive | ∅ | ∅ | equipped_unit | grant_skill | skill=화염공격 | while_equipped | medium | 아이템 장착 중 기술 부여
  - r4 | 상대는 DP-1 | on_attack | AP ≥ 1 | ∅ | opponent | modify_stats | dp=-1 | n_turns:1 | high | 화염공격 효과
  - r5 | HP-1(DP에 막힐 시 무효) | on_attack | AP ≥ 1; DP에 막히지 않을 때 | ∅ | opponent | modify_stats | hp=-1 | n_turns:1 | high | 화염공격 효과

### X02438 | 스노우아머 | 아이템 | 카드 1장
- 효과문: 0 / =2 / +2 / 마법숙련기술부여
- 능력_규칙설명: 마법숙련 / AP1 이상 공격시, 공격 당한 유닛이 마법이면 +2추가 데미지를 준다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | =2 | passive | ∅ | ∅ | equipped_unit | set_stats | dp=2 | while_equipped | high | ∅
  - r2 | 0 / =2 / +2 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=0;hp=+2 | while_equipped | high | Claude 분리(12-10)
  - r3 | 마법숙련기술부여 | passive | ∅ | ∅ | equipped_unit | grant_skill | skill=마법숙련 | while_equipped | medium | 아이템 장착 중 기술 부여
  - r4 | 공격 당한 유닛이 마법이면 +2추가 데미지를 준다 | on_attack | AP ≥ 1; 상대가 마법 | ∅ | opponent | add_bonus_damage | 2 | this_attack | high | 마법숙련 효과

### X02440 | 영주의깃발 | 아이템 | 카드 1장
- 효과문: +3 / 0 / +1 +5% / 연합공격기술부여
- 능력_규칙설명: 연합공격 / AP 1이상으로 공격시, 아군 필드내 자신과 동일한 능력의 유닛수만큼 AP에추가데미지.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +3 / 0 / +1 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+3;dp=0;hp=+1 | while_equipped | high | ∅
  - r2 | +5% | passive | ∅ | ∅ | equipped_unit | modify_coin | coin_rate=+5% | while_equipped | high | ∅
  - r3 | 연합공격기술부여 | passive | ∅ | ∅ | equipped_unit | grant_skill | skill=연합공격 | while_equipped | medium | 아이템 장착 중 기술 부여
  - r4 | 아군 필드내 자신과 동일한 능력의 유닛수만큼 AP에추가데미지 | on_attack | AP ≥ 1 | ∅ | opponent | add_bonus_damage | 동일 능력 아군 필드 유닛 수 | this_attack | medium | 연합공격 효과; 자신 포함 여부 원문 불명

### X02441 | 놀야영냄비 | 아이템 | 카드 1장
- 효과문: +1 / 0 / +1 C+2 / 약탈공격기술부여
- 능력_규칙설명: 약탈공격 / AP 1이상으로 공격시, 자신과 상대의 코인 수 차이만큼 추가데미지.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +1 / 0 / +1 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+1;dp=0;hp=+1 | while_equipped | high | ∅
  - r2 | C+2 | passive | ∅ | ∅ | equipped_unit | modify_coin | coin=+2 | while_equipped | medium | C 의미 미확정; C/AC/DC/HC=코인 계열(사용자 확인 12-10)
  - r3 | 약탈공격기술부여 | passive | ∅ | ∅ | equipped_unit | grant_skill | skill=약탈공격 | while_equipped | medium | 아이템 장착 중 기술 부여
  - r4 | 자신과 상대의 코인 수 차이만큼 추가데미지 | on_attack | AP ≥ 1 | ∅ | opponent | add_bonus_damage | abs(자신 코인 수-상대 코인 수) | this_attack | high | 약탈공격; 사용자 확정 규칙 X00410의 코인 차이 절댓값 적용

### X02442 | 팔라딘실드 | 아이템 | 카드 1장
- 효과문: 0 / +1 / 0 C+1 / 실드어택기술부여
- 능력_규칙설명: 실드어택 / AP 1이상 공격시, 적 유닛과 자신의 DP수치 차이만큼 추가데미지를 준다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 0 / +1 / 0 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=0;dp=+1;hp=0 | while_equipped | high | ∅
  - r2 | C+1 | passive | ∅ | ∅ | equipped_unit | modify_coin | coin=+1 | while_equipped | medium | C 의미 미확정; C/AC/DC/HC=코인 계열(사용자 확인 12-10)
  - r3 | 실드어택기술부여 | passive | ∅ | ∅ | equipped_unit | grant_skill | skill=실드어택 | while_equipped | medium | 아이템 장착 중 기술 부여
  - r4 | 적 유닛과 자신의 DP수치 차이만큼 추가데미지를 준다 | on_attack | AP ≥ 1 | ∅ | opponent | add_bonus_damage | 자신과 상대의 DP 차이 | this_attack | medium | 실드어택 효과; 차이의 부호·절댓값 여부 미확정

### X02443 | 사신의카드 | 아이템 | 카드 1장
- 효과문: +1 / +1 / 0 / 조롱공격기술부여
- 능력_규칙설명: 조롱공격 / AP1 이상으로 공격시 상대의 HP=1, 감소한 HP가 AP에 더해진다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +1 / +1 / 0 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+1;dp=+1;hp=0 | while_equipped | high | ∅
  - r2 | 조롱공격기술부여 | passive | ∅ | ∅ | equipped_unit | grant_skill | skill=조롱공격 | while_equipped | medium | 아이템 장착 중 기술 부여
  - r3 | 상대의 HP=1 | on_attack | AP ≥ 1 | ∅ | opponent | set_stats | hp=1 | n_turns:1 | high | 조롱공격 효과
  - r4 | 감소한 HP가 AP에 더해진다 | on_attack | AP ≥ 1 | ∅ | self | set_attack_power | AP+상대의 감소한 HP | this_attack | medium | 조롱공격 효과; 감소한 HP의 산출 시점은 원문에 없음

### X02444 | 단죄의망치 | 아이템 | 카드 1장
- 효과문: +2 / 0 / 0 / 화염공격기술부여
- 능력_규칙설명: 화염공격 / AP1 이상으로 공격시 상대는 DP-1, HP-1(DP에 막힐 시 무효)
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +2 / 0 / 0 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+2;dp=0;hp=0 | while_equipped | high | ∅
  - r2 | 화염공격기술부여 | passive | ∅ | ∅ | equipped_unit | grant_skill | skill=화염공격 | while_equipped | medium | 아이템 장착 중 기술 부여
  - r3 | 상대는 DP-1 | on_attack | AP ≥ 1 | ∅ | opponent | modify_stats | dp=-1 | n_turns:1 | high | 화염공격 효과
  - r4 | HP-1(DP에 막힐 시 무효) | on_attack | AP ≥ 1; DP에 막히지 않을 때 | ∅ | opponent | modify_stats | hp=-1 | n_turns:1 | high | 화염공격 효과

### X02446 | 야자열매 | 아이템 | 카드 1장
- 효과문: 0 / 0 / +2 / 솔생성능력부여
- 능력_규칙설명: 솔생성 / AP1 이상으로 공격시 자신의 속성 소울 1개를 다음턴에 추가한다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 0 / 0 / +2 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=0;dp=0;hp=+2 | while_equipped | high | ∅
  - r2 | 솔생성능력부여 | passive | ∅ | ∅ | equipped_unit | grant_skill | skill=솔생성 | while_equipped | medium | 아이템 장착 중 기술 부여
  - r3 | 자신의 속성 소울 1개를 다음턴에 추가한다 | on_attack | AP ≥ 1 | ∅ | own_player | generate_soul | type=자신 속성 유소울;count=1;when=next_turn | instant | high | 솔생성 효과

### X02453 | 적로 | 아이템 | 카드 1장
- 효과문: +1 / 0 / +1 HC+1 / 기술봉쇄기술부여
- 능력_규칙설명: 기술봉쇄 / AP1 이상으로 공격시 상대의 특수기술이 일반기술로 바뀐다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +1 / 0 / +1 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+1;dp=0;hp=+1 | while_equipped | high | ∅
  - r2 | HC+1 | passive | ∅ | ∅ | equipped_unit | modify_coin | hp_coin=+1 | while_equipped | medium | HC 의미 미확정; C/AC/DC/HC=코인 계열(사용자 확인 12-10)
  - r3 | 기술봉쇄기술부여 | passive | ∅ | ∅ | equipped_unit | grant_skill | skill=기술봉쇄 | while_equipped | medium | 아이템 장착 중 기술 부여
  - r4 | 상대의 특수기술이 일반기술로 바뀐다 | on_attack | AP ≥ 1 | ∅ | opponent | replace_skill | skill=일반공격 | n_turns:1 | high | 기술봉쇄 효과

### X02455 | 손자병법서 | 아이템 | 카드 1장
- 효과문: +3 / 0 / 0 / 기술간파공격부여
- 능력_규칙설명: 기술간파 / AP1 이상으로 공격시 적군 기술 보유 유닛이면 AP,DP = 0이 된다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +3 / 0 / 0 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+3;dp=0;hp=0 | while_equipped | high | ∅
  - r2 | 기술간파공격부여 | passive | ∅ | ∅ | equipped_unit | grant_skill | skill=기술간파 | while_equipped | medium | 아이템 장착 중 기술 부여
  - r3 | 적군 기술 보유 유닛이면 AP,DP = 0이 된다 | on_attack | AP ≥ 1; 적 유닛이 기술 보유 | ∅ | opponent | set_stats | ap=0;dp=0 | n_turns:1 | high | 기술간파 효과

### X02462 | 묵주 | 아이템 | 카드 1장
- 효과문: +2 / +1 / +2 / 주문봉쇄기술부여
- 능력_규칙설명: 주문봉쇄 / AP1 이상으로 공격시 상대가 마법이면 상대는 AP,DP=0 이 된다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +2 / +1 / +2 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+2;dp=+1;hp=+2 | while_equipped | high | ∅
  - r2 | 주문봉쇄기술부여 | passive | ∅ | ∅ | equipped_unit | grant_skill | skill=주문봉쇄 | while_equipped | medium | 아이템 장착 중 기술 부여
  - r3 | 상대가 마법이면 상대는 AP,DP=0 이 된다 | on_attack | AP ≥ 1; 상대가 마법 | ∅ | opponent | set_stats | ap=0;dp=0 | n_turns:1 | high | 주문봉쇄 효과

### X02463 | 사복검 | 아이템 | 카드 1장
- 효과문: +6 / -1 / 0 C-1 / 야수조련기술부여
- 능력_규칙설명: 야수조련 / AP1 이상으로 공격시 상대가 야수면 상대는 AP,DP=0.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +6 / -1 / 0 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+6;dp=-1;hp=0 | while_equipped | high | ∅
  - r2 | C-1 | passive | ∅ | ∅ | equipped_unit | modify_coin | coin=-1 | while_equipped | medium | C 의미 미확정; C/AC/DC/HC=코인 계열(사용자 확인 12-10)
  - r3 | 야수조련기술부여 | passive | ∅ | ∅ | equipped_unit | grant_skill | skill=야수조련 | while_equipped | medium | 아이템 장착 중 기술 부여
  - r4 | 상대가 야수면 상대는 AP,DP=0 | on_attack | AP ≥ 1; 상대가 야수 | ∅ | opponent | set_stats | ap=0;dp=0 | n_turns:1 | high | 야수조련 효과

### X02464 | 화룡의비늘 | 아이템 | 카드 1장
- 효과문: 0 / +1 / +2 / 기선제압기술부여
- 능력_규칙설명: 기선제압 / 적군이 아군보다 이하 레벨일 경우 데미지를 1 덜 받는다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 0 / +1 / +2 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=0;dp=+1;hp=+2 | while_equipped | high | ∅
  - r2 | 기선제압기술부여 | passive | ∅ | ∅ | equipped_unit | grant_skill | skill=기선제압 | while_equipped | medium | 아이템 장착 중 기술 부여
  - r3 | 적군이 아군보다 이하 레벨일 경우 데미지를 1 덜 받는다 | on_damaged | 상대 레벨 ≤ 자신 레벨 | ∅ | self | reduce_damage_taken | 1 | this_attack | medium | 기선제압 효과

### X02465 | 현자의지팡이 | 아이템 | 카드 1장
- 효과문: +4 / +1 / 0 / 주문봉쇄기술부여
- 능력_규칙설명: 주문봉쇄 / AP1 이상으로 공격시 상대가 마법이면 상대는 AP,DP=0 이 된다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +4 / +1 / 0 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+4;dp=+1;hp=0 | while_equipped | high | ∅
  - r2 | 주문봉쇄기술부여 | passive | ∅ | ∅ | equipped_unit | grant_skill | skill=주문봉쇄 | while_equipped | medium | 아이템 장착 중 기술 부여
  - r3 | 상대가 마법이면 상대는 AP,DP=0 이 된다 | on_attack | AP ≥ 1; 상대가 마법 | ∅ | opponent | set_stats | ap=0;dp=0 | n_turns:1 | high | 주문봉쇄 효과

### X02467 | 용병왕의대검 | 아이템 | 카드 1장
- 효과문: +3 / -1 / +2 +5% / 일격필살기술부여
- 능력_규칙설명: 일격필살 / AP1이상으로 공격시, 적 유니트 코인이 모두 앞 면이면 상대유닛 파괴.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +3 / -1 / +2 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+3;dp=-1;hp=+2 | while_equipped | high | ∅
  - r2 | +5% | passive | ∅ | ∅ | equipped_unit | modify_coin | coin_rate=+5% | while_equipped | high | ∅
  - r3 | 일격필살기술부여 | passive | ∅ | ∅ | equipped_unit | grant_skill | skill=일격필살 | while_equipped | medium | 아이템 장착 중 기술 부여
  - r4 | 적 유니트 코인이 모두 앞 면이면 상대유닛 파괴 | on_attack | AP ≥ 1; 적 유닛 코인이 모두 앞면 | ∅ | opponent | destroy | ∅ | instant | high | 일격필살 효과

### X02468 | 월아쌍검 | 아이템 | 카드 1장
- 효과문: +3 / 0 / +1 +5% / 연속공격기술부여
- 능력_규칙설명: 연속공격 / AP1 이상으로 공격시 AP 1 감소후 x2 의 AP로 공격한다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +3 / 0 / +1 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+3;dp=0;hp=+1 | while_equipped | high | ∅
  - r2 | +5% | passive | ∅ | ∅ | equipped_unit | modify_coin | coin_rate=+5% | while_equipped | high | ∅
  - r3 | 연속공격기술부여 | passive | ∅ | ∅ | equipped_unit | grant_skill | skill=연속공격 | while_equipped | medium | 아이템 장착 중 기술 부여
  - r4 | AP 1 감소후 | on_attack | AP ≥ 1 | ∅ | self | modify_stats | ap=-1 | this_attack | medium | 연속공격 효과; 감소 후 공격력 계산
  - r5 | x2 의 AP로 공격한다 | on_attack | AP ≥ 1 | ∅ | self | set_attack_power | (AP-1)x2 | this_attack | high | 연속공격 효과

### X02469 | 용살검 | 아이템 | 카드 1장
- 효과문: +4 / 0 / 0 +10% / 용맹공격기술부여
- 능력_규칙설명: 용맹공격 / 자신보다 높거나 같은 레벨을 공격시 자신의 AP+1.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +4 / 0 / 0 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+4;dp=0;hp=0 | while_equipped | high | ∅
  - r2 | +10% | passive | ∅ | ∅ | equipped_unit | modify_coin | coin_rate=+10% | while_equipped | high | ∅
  - r3 | 용맹공격기술부여 | passive | ∅ | ∅ | equipped_unit | grant_skill | skill=용맹공격 | while_equipped | medium | 아이템 장착 중 기술 부여
  - r4 | 자신보다 높거나 같은 레벨을 공격시 자신의 AP+1 | on_attack | 상대 레벨 ≥ 자신 레벨 | ∅ | opponent | add_bonus_damage | 1 | this_attack | high | 마스터 규칙: 용맹공격은 추가 데미지 +1

### X02470 | 이모탈서클릿 | 아이템 | 카드 1장
- 효과문: 0 / 0 / +2 +10% / 시간차공격기술부여
- 능력_규칙설명: 마일리지상점이동 / 시간차공격 / AP1이상으로 공격시, Turn의 1의자리수 만큼 추가 데미지
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 0 / 0 / +2 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=0;dp=0;hp=+2 | while_equipped | high | ∅
  - r2 | +10% | passive | ∅ | ∅ | equipped_unit | modify_coin | coin_rate=+10% | while_equipped | high | ∅
  - r3 | 시간차공격기술부여 | passive | ∅ | ∅ | equipped_unit | grant_skill | skill=시간차공격 | while_equipped | medium | 아이템 장착 중 기술 부여
  - r4 | Turn의 1의자리수 만큼 추가 데미지 | on_attack | AP ≥ 1 | ∅ | opponent | add_bonus_damage | 현재 Turn의 1의 자리수 | this_attack | medium | 시간차공격 효과; 턴 값의 적용 시점은 엔진 확인 필요

### X02471 | 태초의피 | 아이템 | 카드 1장
- 효과문: +1 / -1 / +2 / ※ 뱀파이어 종족 유닛 장착 시 / 하향, 고정기호을 영구제거한 후 / 스피시즈 상태 3턴 부여.
- 능력_규칙설명: ◈ 아이템빌드업 : 장착시 하향, 고정 기호를 영구 제거 후 스피시즈상태 3턴 부여. / ★ 스피시즈상태 : 아군 필드, 핸드 유닛 중 자신과 같은 종족의 유닛 수에 따라 공방체 증가 (자신도 숫자에 포함). / 유닛1 : AP+1. / 유닛2 : AP+1, HP+1. / 유닛3 : AP+1, DP+1, HP+1. / 유닛4 : AP+2, DP+1, HP+1. / 유닛5 : AP+2, DP+1, HP+2. / 유닛6 : AP+2, DP+2, HP+2. / 유닛7 : AP+3, DP+2, HP+2. / 유닛8 : AP+3, DP+2, HP+3. / 유닛9 : AP+3, DP+3, HP+3. / 유닛10 : AP+4, DP+3, HP+3.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +1 / -1 / +2 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+1;dp=-1;hp=+2 | while_equipped | high | ∅
  - r2 | 하향, 고정기호을 영구제거한 후 | on_equip | 장착 유닛 종족=뱀파이어 | ∅ | equipped_unit | remove_symbol | symbols=하향,고정;permanent=true | permanent | medium | 아이템빌드업; 하향·고정 기호 영구 제거
  - r3 | 스피시즈 상태 3턴 부여 | on_equip | 장착 유닛 종족=뱀파이어 | ∅ | equipped_unit | apply_status | status=스피시즈상태 | n_turns:3 | high | 아이템빌드업
  - r4 | 아군 필드, 핸드 유닛 중 자신과 같은 종족의 유닛 수에 따라 공방체 증가 (자신도 숫자에 포함) | passive | 스피시즈상태 보유 | ∅ | self | modify_stats | count=동일종족 아군 필드+핸드 유닛(자신 포함);table=1:AP+1¦2:AP+1,HP+1¦3:AP+1,DP+1,HP+1¦4:AP+2,DP+1,HP+1¦5:AP+2,DP+1,HP+2¦6:AP+2,DP+2,HP+2¦7:AP+3,DP+2,HP+2¦8:AP+3,DP+2,HP+3¦9:AP+3,DP+3,HP+3¦10:AP+4,DP+3,HP+3 | n_turns:3 | medium | 스피시즈상태 인원수별 능력치 표

### X02472 | 붉은복면 | 아이템 | 카드 1장
- 효과문: +2 / 0 / +1 / ※ 로그 소속 유닛 장착 시 / 하향, 고정기호을 영구제거한 후 / 클랜 상태 3턴 부여.
- 능력_규칙설명: ◈ 아이템빌드업 : 장착시 하향, 고정 기호를 영구 제거 후 클랜상태 3턴 부여. / ★ 클랜상태 : 아군 필드, 핸드 유닛 중 자신과 같은 소속의 유닛 수에 따라 공방체 증가 (자신도 숫자에 포함). / 유닛1 : AP+1. / 유닛2 : AP+1, HP+1. / 유닛3 : AP+1, DP+1, HP+1. / 유닛4 : AP+2, DP+1, HP+1. / 유닛5 : AP+2, DP+1, HP+2. / 유닛6 : AP+2, DP+2, HP+2. / 유닛7 : AP+3, DP+2, HP+2. / 유닛8 : AP+3, DP+2, HP+3. / 유닛9 : AP+3, DP+3, HP+3. / 유닛10 : AP+4, DP+3, HP+3.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +2 / 0 / +1 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+2;dp=0;hp=+1 | while_equipped | high | ∅
  - r2 | 하향, 고정기호을 영구제거한 후 | on_equip | 장착 유닛 소속=로그 | ∅ | equipped_unit | remove_symbol | symbols=하향,고정;permanent=true | permanent | medium | 아이템빌드업; 하향·고정 기호 영구 제거
  - r3 | 클랜 상태 3턴 부여 | on_equip | 장착 유닛 소속=로그 | ∅ | equipped_unit | apply_status | status=클랜상태 | n_turns:3 | high | 아이템빌드업
  - r4 | 아군 필드, 핸드 유닛 중 자신과 같은 소속의 유닛 수에 따라 공방체 증가 (자신도 숫자에 포함) | passive | 클랜상태 보유 | ∅ | self | modify_stats | count=동일소속 아군 필드+핸드 유닛(자신 포함);table=1:AP+1¦2:AP+1,HP+1¦3:AP+1,DP+1,HP+1¦4:AP+2,DP+1,HP+1¦5:AP+2,DP+1,HP+2¦6:AP+2,DP+2,HP+2¦7:AP+3,DP+2,HP+2¦8:AP+3,DP+2,HP+3¦9:AP+3,DP+3,HP+3¦10:AP+4,DP+3,HP+3 | n_turns:3 | medium | 클랜상태 인원수별 능력치 표

### X02473 | 바다괴수비늘 | 아이템 | 카드 1장
- 효과문: +1 / +1 / 0 / ※ 마린 종족 유닛 장착 시 / 하향, 고정기호을 영구제거한 후 / 스피시즈 상태 3턴 부여.
- 능력_규칙설명: ◈ 아이템빌드업 : 장착시 하향, 고정 기호를 영구 제거 후 스피시즈상태 3턴 부여. / ★ 스피시즈상태 : 아군 필드, 핸드 유닛 중 자신과 같은 종족의 유닛 수에 따라 공방체 증가 (자신도 숫자에 포함). / 유닛1 : AP+1. / 유닛2 : AP+1, HP+1. / 유닛3 : AP+1, DP+1, HP+1. / 유닛4 : AP+2, DP+1, HP+1. / 유닛5 : AP+2, DP+1, HP+2. / 유닛6 : AP+2, DP+2, HP+2. / 유닛7 : AP+3, DP+2, HP+2. / 유닛8 : AP+3, DP+2, HP+3. / 유닛9 : AP+3, DP+3, HP+3. / 유닛10 : AP+4, DP+3, HP+3.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +1 / +1 / 0 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+1;dp=+1;hp=0 | while_equipped | high | ∅
  - r2 | 하향, 고정기호을 영구제거한 후 | on_equip | 장착 유닛 종족=마린 | ∅ | equipped_unit | remove_symbol | symbols=하향,고정;permanent=true | permanent | medium | 아이템빌드업; 하향·고정 기호 영구 제거
  - r3 | 스피시즈 상태 3턴 부여 | on_equip | 장착 유닛 종족=마린 | ∅ | equipped_unit | apply_status | status=스피시즈상태 | n_turns:3 | high | 아이템빌드업
  - r4 | 아군 필드, 핸드 유닛 중 자신과 같은 종족의 유닛 수에 따라 공방체 증가 (자신도 숫자에 포함) | passive | 스피시즈상태 보유 | ∅ | self | modify_stats | count=동일종족 아군 필드+핸드 유닛(자신 포함);table=1:AP+1¦2:AP+1,HP+1¦3:AP+1,DP+1,HP+1¦4:AP+2,DP+1,HP+1¦5:AP+2,DP+1,HP+2¦6:AP+2,DP+2,HP+2¦7:AP+3,DP+2,HP+2¦8:AP+3,DP+2,HP+3¦9:AP+3,DP+3,HP+3¦10:AP+4,DP+3,HP+3 | n_turns:3 | medium | 스피시즈상태 인원수별 능력치 표

### X02474 | 토끼풀반지 | 아이템 | 카드 1장
- 효과문: -1 / +1 / +1 +15% / ※ 플랜트 종족 유닛 장착 시 / 하향, 고정기호을 영구제거한 후 / 스피시즈 상태 3턴 부여.
- 능력_규칙설명: ◈ 아이템빌드업 : 장착시 하향, 고정 기호를 영구 제거 후 스피시즈상태 3턴 부여. / ★ 스피시즈상태 : 아군 필드, 핸드 유닛 중 자신과 같은 종족의 유닛 수에 따라 공방체 증가 (자신도 숫자에 포함). / 유닛1 : AP+1. / 유닛2 : AP+1, HP+1. / 유닛3 : AP+1, DP+1, HP+1. / 유닛4 : AP+2, DP+1, HP+1. / 유닛5 : AP+2, DP+1, HP+2. / 유닛6 : AP+2, DP+2, HP+2. / 유닛7 : AP+3, DP+2, HP+2. / 유닛8 : AP+3, DP+2, HP+3. / 유닛9 : AP+3, DP+3, HP+3. / 유닛10 : AP+4, DP+3, HP+3.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | -1 / +1 / +1 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=-1;dp=+1;hp=+1 | while_equipped | high | ∅
  - r2 | +15% | passive | ∅ | ∅ | equipped_unit | modify_coin | coin_rate=+15% | while_equipped | high | ∅
  - r3 | 하향, 고정기호을 영구제거한 후 | on_equip | 장착 유닛 종족=플랜트 | ∅ | equipped_unit | remove_symbol | symbols=하향,고정;permanent=true | permanent | medium | 아이템빌드업; 하향·고정 기호 영구 제거
  - r4 | 스피시즈 상태 3턴 부여 | on_equip | 장착 유닛 종족=플랜트 | ∅ | equipped_unit | apply_status | status=스피시즈상태 | n_turns:3 | high | 아이템빌드업
  - r5 | 아군 필드, 핸드 유닛 중 자신과 같은 종족의 유닛 수에 따라 공방체 증가 (자신도 숫자에 포함) | passive | 스피시즈상태 보유 | ∅ | self | modify_stats | count=동일종족 아군 필드+핸드 유닛(자신 포함);table=1:AP+1¦2:AP+1,HP+1¦3:AP+1,DP+1,HP+1¦4:AP+2,DP+1,HP+1¦5:AP+2,DP+1,HP+2¦6:AP+2,DP+2,HP+2¦7:AP+3,DP+2,HP+2¦8:AP+3,DP+2,HP+3¦9:AP+3,DP+3,HP+3¦10:AP+4,DP+3,HP+3 | n_turns:3 | medium | 스피시즈상태 인원수별 능력치 표

### X02475 | 견갑 | 아이템 | 카드 1장
- 효과문: -1 / 0 / +3 / ※ 칭고르 소속 유닛 장착 시 / 하향, 고정기호을 영구제거한 후 / 클랜 상태 3턴 부여.
- 능력_규칙설명: ◈ 아이템빌드업 : 장착시 하향, 고정 기호를 영구 제거 후 클랜상태 3턴 부여. / ★ 클랜상태 : 아군 필드, 핸드 유닛 중 자신과 같은 소속의 유닛 수에 따라 공방체 증가 (자신도 숫자에 포함). / 유닛1 : AP+1. / 유닛2 : AP+1, HP+1. / 유닛3 : AP+1, DP+1, HP+1. / 유닛4 : AP+2, DP+1, HP+1. / 유닛5 : AP+2, DP+1, HP+2. / 유닛6 : AP+2, DP+2, HP+2. / 유닛7 : AP+3, DP+2, HP+2. / 유닛8 : AP+3, DP+2, HP+3. / 유닛9 : AP+3, DP+3, HP+3. / 유닛10 : AP+4, DP+3, HP+3.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | -1 / 0 / +3 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=-1;dp=0;hp=+3 | while_equipped | high | ∅
  - r2 | 하향, 고정기호을 영구제거한 후 | on_equip | 장착 유닛 소속=칭고르 | ∅ | equipped_unit | remove_symbol | symbols=하향,고정;permanent=true | permanent | medium | 아이템빌드업; 하향·고정 기호 영구 제거
  - r3 | 클랜 상태 3턴 부여 | on_equip | 장착 유닛 소속=칭고르 | ∅ | equipped_unit | apply_status | status=클랜상태 | n_turns:3 | high | 아이템빌드업
  - r4 | 아군 필드, 핸드 유닛 중 자신과 같은 소속의 유닛 수에 따라 공방체 증가 (자신도 숫자에 포함) | passive | 클랜상태 보유 | ∅ | self | modify_stats | count=동일소속 아군 필드+핸드 유닛(자신 포함);table=1:AP+1¦2:AP+1,HP+1¦3:AP+1,DP+1,HP+1¦4:AP+2,DP+1,HP+1¦5:AP+2,DP+1,HP+2¦6:AP+2,DP+2,HP+2¦7:AP+3,DP+2,HP+2¦8:AP+3,DP+2,HP+3¦9:AP+3,DP+3,HP+3¦10:AP+4,DP+3,HP+3 | n_turns:3 | medium | 클랜상태 인원수별 능력치 표

### X02476 | 아마포붕대 | 아이템 | 카드 1장
- 효과문: -1 / +1 / +2 / ※ 헬시리온 소속 유닛 장착 시 / 하향, 고정기호을 영구제거한 후 / 클랜 상태 3턴 부여.
- 능력_규칙설명: ◈ 아이템빌드업 : 장착시 하향, 고정 기호를 영구 제거 후 클랜상태 3턴 부여. / ★ 클랜상태 : 아군 필드, 핸드 유닛 중 자신과 같은 소속의 유닛 수에 따라 공방체 증가 (자신도 숫자에 포함). / 유닛1 : AP+1. / 유닛2 : AP+1, HP+1. / 유닛3 : AP+1, DP+1, HP+1. / 유닛4 : AP+2, DP+1, HP+1. / 유닛5 : AP+2, DP+1, HP+2. / 유닛6 : AP+2, DP+2, HP+2. / 유닛7 : AP+3, DP+2, HP+2. / 유닛8 : AP+3, DP+2, HP+3. / 유닛9 : AP+3, DP+3, HP+3. / 유닛10 : AP+4, DP+3, HP+3.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | -1 / +1 / +2 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=-1;dp=+1;hp=+2 | while_equipped | high | ∅
  - r2 | 하향, 고정기호을 영구제거한 후 | on_equip | 장착 유닛 소속=헬시리온 | ∅ | equipped_unit | remove_symbol | symbols=하향,고정;permanent=true | permanent | medium | 아이템빌드업; 하향·고정 기호 영구 제거
  - r3 | 클랜 상태 3턴 부여 | on_equip | 장착 유닛 소속=헬시리온 | ∅ | equipped_unit | apply_status | status=클랜상태 | n_turns:3 | high | 아이템빌드업
  - r4 | 아군 필드, 핸드 유닛 중 자신과 같은 소속의 유닛 수에 따라 공방체 증가 (자신도 숫자에 포함) | passive | 클랜상태 보유 | ∅ | self | modify_stats | count=동일소속 아군 필드+핸드 유닛(자신 포함);table=1:AP+1¦2:AP+1,HP+1¦3:AP+1,DP+1,HP+1¦4:AP+2,DP+1,HP+1¦5:AP+2,DP+1,HP+2¦6:AP+2,DP+2,HP+2¦7:AP+3,DP+2,HP+2¦8:AP+3,DP+2,HP+3¦9:AP+3,DP+3,HP+3¦10:AP+4,DP+3,HP+3 | n_turns:3 | medium | 클랜상태 인원수별 능력치 표

### X02477 | 천사의바늘 | 아이템 | 카드 1장
- 효과문: -1 / +2 / 0 / ※ 엔젤 종족 유닛 장착 시 / 하향, 고정기호을 영구제거한 후 / 스피시즈 상태 3턴 부여.
- 능력_규칙설명: ◈ 아이템빌드업 : 장착시 하향, 고정 기호를 영구 제거 후 스피시즈상태 3턴 부여. / ★ 스피시즈상태 : 아군 필드, 핸드 유닛 중 자신과 같은 종족의 유닛 수에 따라 공방체 증가 (자신도 숫자에 포함). / 유닛1 : AP+1. / 유닛2 : AP+1, HP+1. / 유닛3 : AP+1, DP+1, HP+1. / 유닛4 : AP+2, DP+1, HP+1. / 유닛5 : AP+2, DP+1, HP+2. / 유닛6 : AP+2, DP+2, HP+2. / 유닛7 : AP+3, DP+2, HP+2. / 유닛8 : AP+3, DP+2, HP+3. / 유닛9 : AP+3, DP+3, HP+3. / 유닛10 : AP+4, DP+3, HP+3.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | -1 / +2 / 0 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=-1;dp=+2;hp=0 | while_equipped | high | ∅
  - r2 | 하향, 고정기호을 영구제거한 후 | on_equip | 장착 유닛 종족=엔젤 | ∅ | equipped_unit | remove_symbol | symbols=하향,고정;permanent=true | permanent | medium | 아이템빌드업; 하향·고정 기호 영구 제거
  - r3 | 스피시즈 상태 3턴 부여 | on_equip | 장착 유닛 종족=엔젤 | ∅ | equipped_unit | apply_status | status=스피시즈상태 | n_turns:3 | high | 아이템빌드업
  - r4 | 아군 필드, 핸드 유닛 중 자신과 같은 종족의 유닛 수에 따라 공방체 증가 (자신도 숫자에 포함) | passive | 스피시즈상태 보유 | ∅ | self | modify_stats | count=동일종족 아군 필드+핸드 유닛(자신 포함);table=1:AP+1¦2:AP+1,HP+1¦3:AP+1,DP+1,HP+1¦4:AP+2,DP+1,HP+1¦5:AP+2,DP+1,HP+2¦6:AP+2,DP+2,HP+2¦7:AP+3,DP+2,HP+2¦8:AP+3,DP+2,HP+3¦9:AP+3,DP+3,HP+3¦10:AP+4,DP+3,HP+3 | n_turns:3 | medium | 스피시즈상태 인원수별 능력치 표

### X02478 | 여신의투구 | 아이템 | 카드 1장
- 효과문: +1 / 0 / +2 +20% / 궁극의방어구기술부여 / ※ 아이템빌드업(응축부여)
- 능력_규칙설명: 마일리지상점이동 / ★ 궁극의방어구 : 방어시, 아군 핸드 카드 1을 아군 덱 맨 위로 올리고, 남은 아군 핸드 카드 수만큼 받는 데미지를 감소시킨다. / ※ 아이템빌드업(응축부여) : 장착한 유닛에게 응축상태를 2턴간 부여한다. / (아이템 장착시 1턴이 적용되어 다음턴에 유지비1이 유소울1로 변경되어 총 1개의 유지비만 변경되게 됩니다). / ★ 응축상태 : 소울코스트시 자신의 유지비 1개를 유소울로 바꾼다. / ☆ 상성카드 : 전쟁의여신 : DC+1.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +1 / 0 / +2 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+1;dp=0;hp=+2 | while_equipped | high | ∅
  - r2 | +20% | passive | ∅ | ∅ | equipped_unit | modify_coin | coin_rate=+20% | while_equipped | high | ∅
  - r3 | 궁극의방어구기술부여 | passive | ∅ | ∅ | equipped_unit | grant_skill | skill=궁극의방어구 | while_equipped | medium | 아이템 장착 중 기술 부여
  - r4 | 아군 핸드 카드 1을 아군 덱 맨 위로 올리고 | on_defend | ∅ | ∅ | ally_hand_card_one | move_card | to=own_deck_top;count=1 | instant | high | 궁극의방어구 효과
  - r5 | 남은 아군 핸드 카드 수만큼 받는 데미지를 감소시킨다 | on_defend | ∅ | ∅ | self | reduce_damage_taken | 남은 아군 핸드 카드 수 | this_attack | high | 궁극의방어구 효과
  - r6 | 장착한 유닛에게 응축상태를 2턴간 부여한다 | on_equip | ∅ | ∅ | equipped_unit | apply_status | status=응축상태 | n_turns:2 | high | 아이템빌드업(응축부여)
  - r7 | 소울코스트시 자신의 유지비 1개를 유소울로 바꾼다 | on_soul_cost | ∅ | ∅ | equipped_unit | convert_soul | from=유지비;to=유소울;count=1 | n_turns:2 | high | 응축상태 효과; 장착 턴에 1턴이 이미 적용됨
  - r8 | DC+1 | on_equip | 상성카드=전쟁의여신 | ∅ | equipped_unit | modify_coin | dp_coin=+1 | while_equipped | medium | 상성효과; DC 의미 미확정; C/AC/DC/HC=코인 계열(사용자 확인 12-10)
