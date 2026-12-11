# REVIEW_047 — 효과 38개 재검수 (X02073 ~ X02156, 종류: 아이템)

이 작업은 **이미 만들어진 효과 표를 원문과 다시 대조해 틀린 곳을 찾는 일**이다. 새로 분류하는 일이 아니다. 이전 맥락은 없다고 생각하고 아래 순서를 **번호대로** 따른다.

## 순서
1. **`data/effects/review/REVIEW_RULES.md`를 끝까지 읽는다.** 판정 기준·오류 유형·출력 형식이 거기 있다. (읽지 않고 시작하면 결과를 쓸 수 없다.)
2. **`data/effects/orders/LITE_RULES.md`를 끝까지 읽는다.** 허용 값(trigger/target/operation/duration)과 확정 규칙이 거기 있다.
3. 이 파일 아래의 ID 블록을 **위에서부터 하나씩** 읽는다. 블록마다 REVIEW_RULES 3장의 순서(원문 조각 나누기 → 조각마다 대응 줄 찾기 → 줄 점검 → 판정)를 **실제로 수행**한다. 코드·키워드 검색으로 자동 판정하지 않는다.
4. ID마다 판정 한 줄을 `data/effects/review/results/REVIEW_047_verdict.csv`에 쓴다 (OK / FIX / ASK).
5. FIX인 ID는 **그 ID의 줄 전체를 고친 버전**으로 `data/effects/review/results/REVIEW_047_fixrows.csv`에 쓴다 (12열 표준 형식, REVIEW_RULES 6장).
6. 제출 전에 REVIEW_RULES 8장의 자체 점검을 한다.
7. `data/effects/PROGRESS.md` 맨 아래에 한 줄 추가하고, 작업 브랜치 `chatgpt-workspace`에만 저장한다(`main`은 읽기 전용). 그다음 **멈추고** 보고한다. 다음 주문서는 사용자가 지시할 때만 시작한다.

- 결과 파일 1: `data/effects/review/results/REVIEW_047_verdict.csv`
- 결과 파일 2: `data/effects/review/results/REVIEW_047_fixrows.csv` (FIX가 하나도 없으면 헤더만 있는 파일)
- 보고 형식(한 줄): `REVIEW_047 완료. ID 38/38, OK a / FIX b / ASK c, 불확실: X0….`
- 이 파일에 있는 ID만 다룬다. 다른 ID·다른 파일의 내용을 가져와 섞지 않는다.

## 줄 표기법
현재 줄은 `r번호 | source_span | trigger | condition | cost | target | operation | value | duration | confidence | note` 순서다. `∅`는 빈칸이다. 원문의 `/`는 카드 위 줄바꿈 자리이므로 문장을 이어서 읽는다.

---

### X02073 | 로튼콥스아이 | 아이템 | 카드 1장
- 효과문: ▲5 / -1 / +1 / 저주공격기술부여
- 능력_규칙설명: 저주공격 : AP1 이상으로 공격시 상대 AP-2 , DP-2. / ☆ 상성효과 : 로튼콥스아이 장착시 : 로튼좀비N _ AP+2, HP+1. / ☆ 상성카드 : 로튼좀비N.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | ▲5 / -1 / +1 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=▲5;dp=-1;hp=+1 | while_equipped | high | ∅
  - r2 | 저주공격기술부여 | passive | ∅ | ∅ | equipped_unit | grant_skill | skill=저주공격 | while_equipped | high | ∅
  - r3 | AP1 이상으로 공격시 상대 AP-2 , DP-2 | on_attack | AP ≥ 1 | ∅ | opponent | modify_stats | ap=-2;dp=-2 | n_turns:1 | high | ∅
  - r4 | AP+2, HP+1 | passive | 상성카드=로튼좀비N; 로튼콥스아이 장착 | ∅ | equipped_unit | modify_stats | ap=+2;hp=+1 | while_equipped | medium | 장착 조건부 상성효과

### X02074 | 불꽃의시약 | 아이템 | 카드 1장
- 효과문: +1 / =0 / +2 +5% / 화염공격기술부여
- 능력_규칙설명: 화염공격 : AP1 이상으로 공격시 상대는 DP-1, HP-1(DP에 막힐 시 무효). / ☆ 상성효과 : 불꽃의시약 장착시 : 아쿠아아이N _ AP+3, HP+2. / ☆ 상성카드 : 아쿠아아이N.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +1 / =0 / +2 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+1;hp=+2 | while_equipped | high | ∅
  - r2 | =0 | passive | ∅ | ∅ | equipped_unit | set_stats | dp=0 | while_equipped | high | ∅
  - r3 | +5% | passive | ∅ | ∅ | equipped_unit | modify_coin | coin_rate=+5% | while_equipped | high | ∅
  - r4 | 화염공격기술부여 | passive | ∅ | ∅ | equipped_unit | grant_skill | skill=화염공격 | while_equipped | high | ∅
  - r5 | AP1 이상으로 공격시 상대는 DP-1, HP-1(DP에 막힐 시 무효) | on_attack | AP ≥ 1; 공격이 DP에 막히지 않음 | ∅ | opponent | modify_stats | dp=-1;hp=-1 | n_turns:1 | medium | DP에 막히면 효과 무효
  - r6 | AP+3, HP+2 | passive | 상성카드=아쿠아아이N; 불꽃의시약 장착 | ∅ | equipped_unit | modify_stats | ap=+3;hp=+2 | while_equipped | medium | 장착 조건부 상성효과

### X02076 | 우든플레일 | 아이템 | 카드 1장
- 효과문: +4 / 0 / +1 +5% / 관통공격기술부여
- 능력_규칙설명: 관통공격 : AP1 이상으로 공격시 상대의 DP도 깎는다. / ☆ 상성효과 : 우든플레일 장착시 : 트롤치프N _ DP/HP+2, C+1. / ☆ 상성카드 : 트롤치프N.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +4 / 0 / +1 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+4;dp=0;hp=+1 | while_equipped | high | ∅
  - r2 | +5% | passive | ∅ | ∅ | equipped_unit | modify_coin | coin_rate=+5% | while_equipped | high | ∅
  - r3 | 관통공격기술부여 | passive | ∅ | ∅ | equipped_unit | grant_skill | skill=관통공격 | while_equipped | high | ∅
  - r4 | AP1 이상으로 공격시 상대의 DP도 깎는다 | on_attack | AP ≥ 1 | ∅ | opponent | pierce_dp | ∅ | this_attack | medium | DP 감소량은 원문에 수치 없음
  - r5 | DP/HP+2 | passive | 상성카드=트롤치프N; 우든플레일 장착 | ∅ | equipped_unit | modify_stats | dp=+2;hp=+2 | while_equipped | medium | 장착 조건부 상성효과
  - r6 | C+1 | passive | 상성카드=트롤치프N; 우든플레일 장착 | ∅ | equipped_unit | modify_coin | coin=+1 | while_equipped | medium | C 약어 의미 미확정. 장착 조건부 상성효과; C/AC/DC/HC=코인 계열(사용자 확인 12-10)

### X02077 | 낡은성벽돌 | 아이템 | 카드 1장
- 효과문: +1 / =0 / +3 +5% AC+1 / 장거리공격기술부여
- 능력_규칙설명: 장거리공격 / AP1 이상으로 공격시 상대에게 데미지를 주면 반격받지 않는다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +1 / =0 / +3 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+1;hp=+3 | while_equipped | high | ∅
  - r2 | =0 | passive | ∅ | ∅ | equipped_unit | set_stats | dp=0 | while_equipped | high | ∅
  - r3 | +5% | passive | ∅ | ∅ | equipped_unit | modify_coin | coin_rate=+5% | while_equipped | high | ∅
  - r4 | AC+1 | passive | ∅ | ∅ | equipped_unit | modify_coin | ap_coin=+1 | while_equipped | medium | AC 약어 의미 미확정. 원문 수치만 보존.; C/AC/DC/HC=코인 계열(사용자 확인 12-10)
  - r5 | 장거리공격기술부여 | passive | ∅ | ∅ | equipped_unit | grant_skill | skill=장거리공격 | while_equipped | high | ∅
  - r6 | AP1 이상으로 공격시 상대에게 데미지를 주면 반격받지 않는다 | on_attack | AP ≥ 1; 상대에게 데미지를 줌 | ∅ | self | no_counterattack | ∅ | this_attack | high | ∅

### X02078 | 여명의석상 | 아이템 | 카드 1장
- 효과문: +2 / 0 / +1 +5% / 은폐공격기술부여
- 능력_규칙설명: 은폐공격 : 공격시 자신의 DP+1. / ☆ 상성효과 : AP+1, HP+2, HC+1. / ☆ 상성카드 : 일격의승부사.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +2 / 0 / +1 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+2;dp=0;hp=+1 | while_equipped | high | ∅
  - r2 | +5% | passive | ∅ | ∅ | equipped_unit | modify_coin | coin_rate=+5% | while_equipped | high | ∅
  - r3 | 은폐공격기술부여 | passive | ∅ | ∅ | equipped_unit | grant_skill | skill=은폐공격 | while_equipped | high | ∅
  - r4 | 공격시 자신의 DP+1 | on_attack | ∅ | ∅ | self | modify_stats | dp=+1 | this_attack | high | ∅
  - r5 | AP+1, HP+2 | passive | 상성카드=일격의승부사 | ∅ | equipped_unit | modify_stats | ap=+1;hp=+2 | while_equipped | medium | 상성 규칙 하단 참조
  - r6 | HC+1 | passive | 상성카드=일격의승부사 | ∅ | equipped_unit | modify_coin | hp_coin=+1 | while_equipped | medium | HC 약어 의미 미확정. 상성 규칙 하단 참조; C/AC/DC/HC=코인 계열(사용자 확인 12-10)

### X02084 | 번자켓 | 아이템 | 카드 1장
- 효과문: +1 / =0 / +2 +10% / 화염공격기술부여
- 능력_규칙설명: 화염공격 / AP1 이상으로 공격시 상대는 DP-1, HP-1(DP에 막힐 시 무효)
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +1 / =0 / +2 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+1;hp=+2 | while_equipped | high | ∅
  - r2 | =0 | passive | ∅ | ∅ | equipped_unit | set_stats | dp=0 | while_equipped | high | ∅
  - r3 | +10% | passive | ∅ | ∅ | equipped_unit | modify_coin | coin_rate=+10% | while_equipped | high | ∅
  - r4 | 화염공격기술부여 | passive | ∅ | ∅ | equipped_unit | grant_skill | skill=화염공격 | while_equipped | high | ∅
  - r5 | AP1 이상으로 공격시 상대는 DP-1, HP-1(DP에 막힐 시 무효) | on_attack | AP ≥ 1; 공격이 DP에 막히지 않음 | ∅ | opponent | modify_stats | dp=-1;hp=-1 | n_turns:1 | medium | DP에 막히면 효과 무효

### X02088 | 더스트포트 | 아이템 | 카드 1장
- 효과문: +2 / 0 / +1 AC+1 +5% / 기술간파기술부여
- 능력_규칙설명: 기술간파 / AP1 이상으로 공격시 적군 기술 보유 유닛이면 AP,DP = 0이 된다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +2 / 0 / +1 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+2;dp=0;hp=+1 | while_equipped | high | ∅
  - r2 | AC+1 | passive | ∅ | ∅ | equipped_unit | modify_coin | ap_coin=+1 | while_equipped | medium | AC 약어 의미 미확정. 원문 수치만 보존.; C/AC/DC/HC=코인 계열(사용자 확인 12-10)
  - r3 | +5% | passive | ∅ | ∅ | equipped_unit | modify_coin | coin_rate=+5% | while_equipped | high | ∅
  - r4 | 기술간파기술부여 | passive | ∅ | ∅ | equipped_unit | grant_skill | skill=기술간파 | while_equipped | high | ∅
  - r5 | AP1 이상으로 공격시 적군 기술 보유 유닛이면 AP,DP = 0이 된다 | on_attack | AP ≥ 1; 적군 유닛이 기술 보유 | ∅ | opponent | set_stats | ap=0;dp=0 | n_turns:1 | medium | 기술 보유 적 유닛을 대상으로 함

### X02095 | 파소에글래스 | 아이템 | 카드 1장
- 효과문: 0 / 0 / +3 +5% / 기술간파부여
- 능력_규칙설명: 기술간파 : AP1 이상으로 공격시 적군 기술 보유 유닛이면 AP,DP = 0이 된다. / ☆ 상성효과 : AP+2, HP+1. / ☆ 상성유닛 : 난쟁이형제.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 0 / 0 / +3 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=0;dp=0;hp=+3 | while_equipped | high | ∅
  - r2 | +5% | passive | ∅ | ∅ | equipped_unit | modify_coin | coin_rate=+5% | while_equipped | high | ∅
  - r3 | 기술간파부여 | passive | ∅ | ∅ | equipped_unit | grant_skill | skill=기술간파 | while_equipped | high | ∅
  - r4 | AP1 이상으로 공격시 적군 기술 보유 유닛이면 AP,DP = 0이 된다 | on_attack | AP ≥ 1; 적군 유닛이 기술 보유 | ∅ | opponent | set_stats | ap=0;dp=0 | n_turns:1 | medium | 기술 보유 적 유닛을 대상으로 함
  - r5 | AP+2, HP+1 | passive | 상성유닛=난쟁이형제 | ∅ | equipped_unit | modify_stats | ap=+2;hp=+1 | while_equipped | medium | 상성 규칙 하단 참조

### X02101 | 암살자명단 | 아이템 | 카드 1장
- 효과문: +1 / +1 / +1 -10% / 일격필살기술부여
- 능력_규칙설명: 일격필살 / AP1이상으로 공격시, 적 유니트 코인이 모두 앞 면이면 상대유닛 파괴.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +1 / +1 / +1 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+1;dp=+1;hp=+1 | while_equipped | high | ∅
  - r2 | -10% | passive | ∅ | ∅ | equipped_unit | modify_coin | coin_rate=-10% | while_equipped | high | ∅
  - r3 | 일격필살기술부여 | passive | ∅ | ∅ | equipped_unit | grant_skill | 일격필살 | while_equipped | medium | 아이템 장착 중 기술 부여
  - r4 | 적 유니트 코인이 모두 앞 면이면 상대유닛 파괴 | on_attack | AP ≥ 1 | ∅ | opponent | destroy | ∅ | instant | medium | 일격필살 기술 효과

### X02102 | 신전기둥 | 아이템 | 카드 1장
- 효과문: +1 / +1 / +2 +10% / 기선제압기술부여
- 능력_규칙설명: 기선제압 / 적군이 아군보다 이하 레벨일 경우 데미지를 1 덜 받는다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +1 / +1 / +2 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+1;dp=+1;hp=+2 | while_equipped | high | ∅
  - r2 | +10% | passive | ∅ | ∅ | equipped_unit | modify_coin | coin_rate=+10% | while_equipped | high | ∅
  - r3 | 기선제압기술부여 | passive | ∅ | ∅ | equipped_unit | grant_skill | 기선제압 | while_equipped | medium | 아이템 장착 중 기술 부여
  - r4 | 적군이 아군보다 이하 레벨일 경우 데미지를 1 덜 받는다 | on_defend | 적군 레벨 ≤ 아군 레벨 | ∅ | self | reduce_damage_taken | damage=-1 | this_attack | medium | 기선제압 기술 효과

### X02103 | 쳇바퀴 | 아이템 | 카드 1장
- 효과문: 0 / =1 / +1 / 야수조련기술부여
- 능력_규칙설명: 야수조련 : AP1 이상으로 공격시 상대가 야수면 상대는 AP,DP=0. / ☆ 상성효과 : DP/HP+1 AC+1. / ☆ 상성카드 : 예비신부.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | =1 | passive | ∅ | ∅ | equipped_unit | set_stats | dp=1 | while_equipped | high | ∅
  - r2 | +1 | passive | ∅ | ∅ | equipped_unit | modify_stats | hp=+1 | while_equipped | high | Claude 분리(12-10)
  - r3 | 야수조련기술부여 | passive | ∅ | ∅ | equipped_unit | grant_skill | 야수조련 | while_equipped | medium | 아이템 장착 중 기술 부여
  - r4 | AP1 이상으로 공격시 상대가 야수면 상대는 AP,DP=0 | on_attack | AP ≥ 1; 상대=야수 | ∅ | opponent | set_stats | ap=0;dp=0 | n_turns:1 | high | 야수조련 기술 효과
  - r5 | DP/HP+1 | passive | 상성 조건 충족 | ∅ | other | modify_stats | dp=+1;hp=+1 | while_equipped | medium | 상성효과; 상성 지정 카드가 대상이나 현재 target 허용값에 카드명 지정 항목이 없어 other로 보류

### X02104 | 마스터의증표 | 아이템 | 카드 1장
- 효과문: +3 / 0 / 0 / 연합공격기술부여
- 능력_규칙설명: 연합공격 / AP 1이상으로 공격시, 아군 필드내 자신과 동일한 능력의 유닛수만큼 AP에추가데미지. / ※마스터의증표 카드는 대륙전쟁 이벤트 기간 중에 얻을 수 있는 전리품 카드입니다. 전리품 카드는 이벤트 페이지에서 소모하여 이벤트에 참여하실 수 있습니다. / - 대륙전쟁 시간에 에카마엘침략군 유저에게 승리하면 게임 종료시 100% 획득 / - 부스터에서 랭크업 카드처럼 확률적으로 획득
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +3 / 0 / 0 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+3;dp=0;hp=0 | while_equipped | high | ∅
  - r2 | 연합공격기술부여 | passive | ∅ | ∅ | equipped_unit | grant_skill | 연합공격 | while_equipped | medium | 아이템 장착 중 기술 부여
  - r3 | 아군 필드내 자신과 동일한 능력의 유닛수만큼 AP에추가데미지 | on_attack | AP ≥ 1 | ∅ | opponent | add_bonus_damage | 동일 능력 아군 유닛 수 | this_attack | medium | 연합공격 기술 효과

### X02105 | 에카마엘의눈 | 아이템 | 카드 1장
- 효과문: +3 / 0 / 0 / 혼란공격기술부여
- 능력_규칙설명: 혼란공격 / AP1 이상으로 공격시 상대의 AP와 HP가 바뀐다. / ※에카마엘의눈 카드는 대륙전쟁 이벤트 기간 중에 얻을 수 있는 전리품 카드입니다. 전리품 카드는 이벤트 페이지에서 소모하여 이벤트에 참여하실 수 있습니다. / - 대륙전쟁 시간에 마스터연합군 유저에게 승리하면 게임 종료시 100% 획득 / - 부스터에서 랭크업 카드처럼 확률적으로 획득
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +3 / 0 / 0 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+3;dp=0;hp=0 | while_equipped | high | ∅
  - r2 | 혼란공격기술부여 | passive | ∅ | ∅ | equipped_unit | grant_skill | 혼란공격 | while_equipped | medium | 아이템 장착 중 기술 부여
  - r3 | 상대의 AP와 HP가 바뀐다 | on_attack | AP ≥ 1 | ∅ | opponent | swap_stats | ap<->hp | n_turns:1 | high | 혼란공격 기술 효과

### X02106 | 합격돋보기 | 아이템 | 카드 1장
- 효과문: =4 / ▲2 / 0
- 능력_규칙설명: ☆ 상성효과 : 유니콘수험생에게 HP+2 효과를, 유니콘대학생에겐 AP/HP+1의 효과를 줍니다. / ☆ 상성유닛 : 유니콘수험생, 유니콘대학생. / ▶ 합격돋보기 카드는 2009학년도 대학수학능력 시험 기념 응원 카드입니다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | =4 | passive | ∅ | ∅ | equipped_unit | set_stats | ap=4 | while_equipped | high | ∅
  - r2 | ▲2 / 0 | passive | ∅ | ∅ | equipped_unit | modify_stats | dp=▲2;hp=0 | while_equipped | high | Claude 분리(12-10)
  - r3 | 유니콘수험생에게 HP+2 효과를 | passive | 상성카드=유니콘수험생 | ∅ | other | modify_stats | hp=+2 | n_turns:1 | medium | 상성효과; 대상 순서/범위 추가 확인 필요; 상성 지정 카드가 대상이나 현재 target 허용값에 카드명 지정 항목이 없어 other로 보류
  - r4 | 유니콘대학생에겐 AP/HP+1의 효과를 줍니다 | passive | 상성카드=유니콘대학생 | ∅ | other | modify_stats | ap=+1;hp=+1 | n_turns:1 | medium | 상성효과; 대상 순서/범위 추가 확인 필요; 상성 지정 카드가 대상이나 현재 target 허용값에 카드명 지정 항목이 없어 other로 보류

### X02107 | 탐욕의갑옷 | 아이템 | 카드 1장
- 효과문: +2 / +1 / +2 / 방어무시기술부여
- 능력_규칙설명: 방어무시 : 상대의 DP를 무시하고 HP를 직접공격한다. / ☆ 상성효과 : HP+1. / ☆ 상성카드 : 탐욕의군주.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +2 / +1 / +2 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+2;dp=+1;hp=+2 | while_equipped | high | ∅
  - r2 | 방어무시기술부여 | passive | ∅ | ∅ | equipped_unit | grant_skill | 방어무시 | while_equipped | medium | 아이템 장착 중 기술 부여
  - r3 | 상대의 DP를 무시하고 HP를 직접공격한다 | on_attack | ∅ | ∅ | opponent | ignore_dp | ∅ | this_attack | high | 방어무시 기술 효과
  - r4 | HP+1 | passive | 상성 조건 충족 | ∅ | other | modify_stats | hp=+1 | while_equipped | medium | 상성효과; 상성 지정 카드가 대상이나 현재 target 허용값에 카드명 지정 항목이 없어 other로 보류

### X02108 | 버닝북 | 아이템 | 카드 1장
- 효과문: +1 / +1 / +1 HC-1 -10% / 화염공격기술부여
- 능력_규칙설명: 화염공격 : AP1 이상으로 공격시 상대는 DP-1, HP-1(DP에 막힐 시 무효). / ☆ 상성효과 : DP+1. / ☆ 상성카드 : 폭염의마술사.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +1 / +1 / +1 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+1;dp=+1;hp=+1 | while_equipped | high | ∅
  - r2 | HC-1 | passive | ∅ | ∅ | equipped_unit | modify_coin | hp_coin=-1 | while_equipped | medium | HC 의미 미확정; C/AC/DC/HC=코인 계열(사용자 확인 12-10)
  - r3 | -10% | passive | ∅ | ∅ | equipped_unit | modify_coin | coin_rate=-10% | while_equipped | high | ∅
  - r4 | 화염공격기술부여 | passive | ∅ | ∅ | equipped_unit | grant_skill | 화염공격 | while_equipped | medium | 아이템 장착 중 기술 부여
  - r5 | 상대는 DP-1 | on_attack | AP ≥ 1 | ∅ | opponent | modify_stats | dp=-1 | n_turns:1 | high | 화염공격 기술 효과
  - r6 | HP-1(DP에 막힐 시 무효) | on_attack | AP ≥ 1; DP에 막히지 않을 때 | ∅ | opponent | modify_stats | hp=-1 | n_turns:1 | high | 화염공격 기술 효과

### X02114 | 소교의춤부채 | 아이템 | 카드 1장
- 효과문: +1 / 0 / +2 / 방어무시기술부여
- 능력_규칙설명: 방어무시 / 상대의 DP를 무시하고 HP를 직접공격한다. / 상성카드 : 소교 / 상성효과 : 소교에게 AP+1, HP+1 효과를 줍니다. / 소교의춤부채 카드는 미니대박부스터 이벤트를 통해 획득할 수 있습니다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +1 / 0 / +2 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+1;dp=0;hp=+2 | while_equipped | high | ∅
  - r2 | 방어무시기술부여 | passive | ∅ | ∅ | equipped_unit | grant_skill | 방어무시 | while_equipped | medium | 아이템 장착 중 기술 부여
  - r3 | 상대의 DP를 무시하고 HP를 직접공격한다 | on_attack | ∅ | ∅ | opponent | ignore_dp | ∅ | this_attack | high | 방어무시 기술 효과
  - r4 | 소교에게 AP+1, HP+1 효과를 줍니다 | passive | 상성카드=소교 | ∅ | other | modify_stats | ap=+1;hp=+1 | n_turns:1 | medium | 상성효과; 상성 지정 카드가 대상이나 현재 target 허용값에 카드명 지정 항목이 없어 other로 보류

### X02115 | 데드마크 | 아이템 | 카드 1장
- 효과문: +1 / 0 / +2 HC-2 / 컨슘공격기술부여
- 능력_규칙설명: 컨슘 : Lv2 이하의 적 파괴시, 상대 유닛 HP 흡수. / ☆ 상성효과 : DP/HP+1. / ☆ 상성카드 : 호러브링거.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +1 / 0 / +2 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+1;dp=0;hp=+2 | while_equipped | high | ∅
  - r2 | HC-2 | passive | ∅ | ∅ | equipped_unit | modify_coin | hp_coin=-2 | while_equipped | medium | HC 의미 미확정; C/AC/DC/HC=코인 계열(사용자 확인 12-10)
  - r3 | 컨슘공격기술부여 | passive | ∅ | ∅ | equipped_unit | grant_skill | 컨슘공격 | while_equipped | medium | 아이템 장착 중 기술 부여
  - r4 | 상대 유닛 HP 흡수 | on_kill | Lv2 이하의 적 파괴 | ∅ | self | modify_stats | hp=+(흡수량 미기재) | n_turns:1 | low | 흡수량 원문 미기재

### X02116 | 불타는코페쉬 | 아이템 | 카드 1장
- 효과문: +1 / -1 / +2 AC+1 / 방어이용기술부여
- 능력_규칙설명: 방어이용 : AP1 이상으로 공격시 상대의 DP를 자신의 AP에 더해 HP를 직접 공격한다. / ☆ 상성효과 : HP+1, +10%. / ☆ 상성카드 : 자일커맨더.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +1 / -1 / +2 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+1;dp=-1;hp=+2 | while_equipped | high | ∅
  - r2 | AC+1 | passive | ∅ | ∅ | equipped_unit | modify_coin | ap_coin=+1 | while_equipped | medium | AC 의미 미확정; C/AC/DC/HC=코인 계열(사용자 확인 12-10)
  - r3 | 방어이용기술부여 | passive | ∅ | ∅ | equipped_unit | grant_skill | 방어이용 | while_equipped | medium | 아이템 장착 중 기술 부여
  - r4 | 상대의 DP를 자신의 AP에 더해 | on_attack | AP ≥ 1 | ∅ | self | set_attack_power | AP+상대DP | this_attack | high | 방어이용 기술 효과
  - r5 | HP를 직접 공격한다 | on_attack | AP ≥ 1 | ∅ | opponent | ignore_dp | ∅ | this_attack | high | 방어이용 기술 효과
  - r6 | HP+1 | passive | 상성 조건 충족 | ∅ | other | modify_stats | hp=+1 | while_equipped | medium | 상성효과; 상성 지정 카드가 대상이나 현재 target 허용값에 카드명 지정 항목이 없어 other로 보류
  - r7 | +10% | passive | 상성카드=자일커맨더 | ∅ | equipped_unit | modify_coin | coin_rate=+10% | while_equipped | medium | 상성효과; 기간정리1210:Q2

### X02118 | 드루이드로드 | 아이템 | 카드 1장
- 효과문: +2 / =0 / +1 +10% / 방어무시기술부여
- 능력_규칙설명: 방어무시 : 상대의 DP를 무시하고 HP를 직접공격한다. / ☆ 상성효과 : AP/HP+1. / ☆ 상성카드 : 하이드루이드.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | =0 | passive | ∅ | ∅ | equipped_unit | set_stats | dp=0 | while_equipped | high | ∅
  - r2 | +2 / =0 / +1 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+2;hp=+1 | while_equipped | high | Claude 분리(12-10)
  - r3 | +10% | passive | ∅ | ∅ | equipped_unit | modify_coin | coin_rate=+10% | while_equipped | high | ∅
  - r4 | 방어무시기술부여 | passive | ∅ | ∅ | equipped_unit | grant_skill | 방어무시 | while_equipped | medium | 아이템 장착 중 기술 부여
  - r5 | 상대의 DP를 무시하고 HP를 직접공격한다 | on_attack | ∅ | ∅ | opponent | ignore_dp | ∅ | this_attack | high | 방어무시 기술 효과
  - r6 | AP/HP+1 | passive | 상성 조건 충족 | ∅ | other | modify_stats | ap=+1;hp=+1 | while_equipped | medium | 상성효과; 상성 지정 카드가 대상이나 현재 target 허용값에 카드명 지정 항목이 없어 other로 보류

### X02122 | 대교의비파 | 아이템 | 카드 1장
- 효과문: =4 / 0 / =4 / 일반공격기술부여
- 능력_규칙설명: 상성카드 : 대교 / 상성효과 : 대교에게 AP/HP+1, +10%의 효과를 줍니다. / 대교의비파 카드는 왕대박부스터에서 확률적으로 획득 가능합니다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | =4 / 0 / =4 | passive | ∅ | ∅ | equipped_unit | set_stats | ap=4;hp=4 | while_equipped | high | ∅
  - r2 | 0 | passive | ∅ | ∅ | equipped_unit | modify_stats | dp=0 | while_equipped | high | Claude 분리(12-10)
  - r3 | 일반공격기술부여 | passive | ∅ | ∅ | equipped_unit | grant_skill | 일반공격 | while_equipped | medium | 아이템 장착 중 기술 부여
  - r4 | 대교에게 AP/HP+1 | passive | 상성카드=대교 | ∅ | other | modify_stats | ap=+1;hp=+1 | while_on_field | medium | 상성효과; 상성 지정 카드가 대상이나 현재 target 허용값에 카드명 지정 항목이 없어 other로 보류
  - r5 | +10% | passive | 상성카드=대교 | ∅ | equipped_unit | modify_coin | coin_rate=+10% | while_on_field | medium | 상성효과

### X02125 | 혼돈의검 | 아이템 | 카드 1장
- 효과문: +4 / -1 / +2 / 물구나무기술부여
- 능력_규칙설명: 물구나무 / AP1 이상으로 공격시 자신의 AP와 HP를 바꾼다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +4 / -1 / +2 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+4;dp=-1;hp=+2 | while_equipped | high | ∅
  - r2 | 물구나무기술부여 | passive | ∅ | ∅ | equipped_unit | grant_skill | 물구나무 | while_equipped | medium | 아이템 장착 중 기술 부여
  - r3 | 자신의 AP와 HP를 바꾼다 | on_attack | AP ≥ 1 | ∅ | self | swap_stats | ap<->hp | this_attack | high | 물구나무 기술 효과

### X02126 | 라바소드 | 아이템 | 카드 1장
- 효과문: ▲3 / 0 / +1 / 방어이용기술부여
- 능력_규칙설명: 방어이용 : AP1 이상으로 공격시 상대의 DP를 자신의 AP에 더해 HP를 직접 공격한다. / ☆ 상성효과 : 라바소드 장착시 : 데블코볼드N _ AP+3, HP+1, AC+1. / ☆ 상성카드 : 데블코볼드N.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | ▲3 / 0 / +1 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=▲3;dp=0;hp=+1 | while_equipped | high | ∅
  - r2 | 방어이용기술부여 | passive | ∅ | ∅ | equipped_unit | grant_skill | 방어이용 | while_equipped | medium | 아이템 장착 중 기술 부여
  - r3 | 상성효과 : 라바소드 장착시 : 데블코볼드N _ AP+3, HP+1, AC+1 | passive | 라바소드 장착; 대상=데블코볼드N | ∅ | other | modify_stats | ap=+3;hp=+1 | while_equipped | medium | 상성효과; AC 의미 미확정; 상성 지정 카드가 대상이나 현재 target 허용값에 카드명 지정 항목이 없어 other로 보류
  - r4 | 상성효과 : 라바소드 장착시 : 데블코볼드N _ AP+3, HP+1, AC+1 | passive | 라바소드 장착; 대상=데블코볼드N | ∅ | other | modify_coin | ap_coin=+1 | while_equipped | medium | 상성효과; AC 의미 미확정; 상성 지정 카드가 대상이나 현재 target 허용값에 카드명 지정 항목이 없어 other로 보류; Claude 분리(12-10)

### X02129 | 그레이트헬름 | 아이템 | 카드 1장
- 효과문: +1 / +2 / +1 / 기술간파공격부여
- 능력_규칙설명: 기술간파 / AP1 이상으로 공격시 적군 기술 보유 유닛이면 AP,DP = 0이 된다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +1 / +2 / +1 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+1;dp=+2;hp=+1 | while_equipped | high | ∅
  - r2 | 기술간파공격부여 | passive | ∅ | ∅ | equipped_unit | grant_skill | 기술간파공격 | while_equipped | medium | 아이템 장착 중 기술 부여
  - r3 | 적군 기술 보유 유닛이면 AP,DP = 0이 된다 | on_attack | AP ≥ 1; 적 유닛이 기술 보유 | ∅ | opponent | set_stats | ap=0;dp=0 | n_turns:1 | high | 기술간파 기술 효과

### X02132 | 야누스가면 | 아이템 | 카드 1장
- 효과문: 0 / +2 / 0 / 야누스기술부여
- 능력_규칙설명: 야누스 / AP 1이상 공격시, 적 핸드 카드수로 공격하고, 아군 핸드 카드수 = 자신 HP가 된다. / 상성카드 : 야누스 / 상성효과 : HP+1
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 0 / +2 / 0 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=0;dp=+2;hp=0 | while_equipped | high | ∅
  - r2 | 야누스기술부여 | passive | ∅ | ∅ | equipped_unit | grant_skill | 야누스 | while_equipped | medium | 아이템 장착 중 기술 부여
  - r3 | 적 핸드 카드수로 공격하고 | on_attack | AP ≥ 1 | ∅ | self | set_attack_power | AP=적 핸드 카드 수 | this_attack | medium | 야누스 기술 효과
  - r4 | 아군 핸드 카드수 = 자신 HP가 된다 | on_attack | AP ≥ 1 | ∅ | self | set_stats | hp=아군 핸드 카드 수 | instant | medium | 야누스 기술 효과
  - r5 | HP+1 | passive | 상성카드=야누스 | ∅ | other | modify_stats | hp=+1 | while_equipped | medium | 상성효과; 상성 지정 카드가 대상이나 현재 target 허용값에 카드명 지정 항목이 없어 other로 보류

### X02133 | 스컬카타르 | 아이템 | 카드 1장
- 효과문: ▼6 / 0 / +1 / 연속공격기술부여
- 능력_규칙설명: 연속공격 / AP1 이상으로 공격시 AP 1 감소후 x2 의 AP로 공격한다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | ▼6 / 0 / +1 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=▼6;dp=0;hp=+1 | while_equipped | high | ∅
  - r2 | 연속공격기술부여 | passive | ∅ | ∅ | equipped_unit | grant_skill | 연속공격 | while_equipped | medium | 아이템 장착 중 기술 부여
  - r3 | AP 1 감소후 x2 의 AP로 공격한다 | on_attack | AP ≥ 1 | ∅ | self | set_attack_power | AP=(AP-1)*2 | this_attack | medium | 연속공격 기술 효과

### X02139 | 신비의카드함 | 아이템 | 카드 1장
- 효과문: 0 / 0 / +1 C+2 -10%
- 능력_규칙설명: 신비의카드함 카드는 8주년 이벤트의 미션4를 완료하면 받을 수 있습니다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 0 / 0 / +1 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=0;dp=0;hp=+1 | while_equipped | high | ∅
  - r2 | C+2 | passive | ∅ | ∅ | equipped_unit | modify_coin | coin=+2 | while_equipped | medium | C 의미 미확정; C/AC/DC/HC=코인 계열(사용자 확인 12-10)
  - r3 | -10% | passive | ∅ | ∅ | equipped_unit | modify_coin | coin_rate=-10% | while_equipped | high | ∅

### X02140 | 경배의단검 | 아이템 | 카드 1장
- 효과문: +3 / =2 / -1
- 능력_규칙설명: 상성카드 : 리틀아스지어 / 상성효과 : 리틀아스지어에게 HP+3, 코인확률+10%를 줍니다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | =2 | passive | ∅ | ∅ | equipped_unit | set_stats | dp=2 | while_equipped | high | ∅
  - r2 | +3 / =2 / -1 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+3;hp=-1 | while_equipped | high | Claude 분리(12-10)
  - r3 | 리틀아스지어에게 HP+3 | passive | 상성카드=리틀아스지어 | ∅ | other | modify_stats | hp=+3 | while_on_field | medium | 상성효과; 상성 지정 카드가 대상이나 현재 target 허용값에 카드명 지정 항목이 없어 other로 보류
  - r4 | 코인확률+10% | passive | 상성카드=리틀아스지어 | ∅ | equipped_unit | modify_coin | coin_rate=+10% | while_on_field | medium | 상성효과

### X02142 | 라바메이스 | 아이템 | 카드 1장
- 효과문: +4 / =0 / +2 -10% / 화염공격기술부여
- 능력_규칙설명: 화염공격 / AP1 이상으로 공격시 상대는 DP-1, HP-1(DP에 막힐 시 무효)
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | =0 | passive | ∅ | ∅ | equipped_unit | set_stats | dp=0 | while_equipped | high | ∅
  - r2 | +4 / =0 / +2 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+4;hp=+2 | while_equipped | high | Claude 분리(12-10)
  - r3 | -10% | passive | ∅ | ∅ | equipped_unit | modify_coin | coin_rate=-10% | while_equipped | high | ∅
  - r4 | 화염공격기술부여 | passive | ∅ | ∅ | equipped_unit | grant_skill | 화염공격 | while_equipped | medium | 아이템 장착 중 기술 부여
  - r5 | 상대는 DP-1 | on_attack | AP ≥ 1 | ∅ | opponent | modify_stats | dp=-1 | n_turns:1 | high | ∅
  - r6 | HP-1(DP에 막힐 시 무효) | on_attack | AP ≥ 1; DP에 막히지 않을 때 | ∅ | opponent | modify_stats | hp=-1 | n_turns:1 | high | ∅

### X02143 | 깨진럼주병 | 아이템 | 카드 1장
- 효과문: +2 / 0 / +2 / 일격필살기술부여
- 능력_규칙설명: 일격필살 / AP1이상으로 공격시, 적 유니트 코인이 모두 앞 면이면 상대유닛 파괴.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +2 / 0 / +2 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+2;dp=0;hp=+2 | while_equipped | high | ∅
  - r2 | 일격필살기술부여 | passive | ∅ | ∅ | equipped_unit | grant_skill | 일격필살 | while_equipped | medium | 아이템 장착 중 기술 부여
  - r3 | 적 유니트 코인이 모두 앞 면이면 상대유닛 파괴 | on_attack | AP ≥ 1; 적 유닛 코인이 모두 앞면 | ∅ | opponent | destroy | ∅ | instant | medium | 일격필살 기술 효과

### X02144 | 넝쿨활 | 아이템 | 카드 1장
- 효과문: =6 / 0 / +1 -5% / 장거리공격기술부여
- 능력_규칙설명: 장거리공격 / AP1 이상으로 공격시 상대에게 데미지를 주면 반격받지 않는다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | =6 | passive | ∅ | ∅ | equipped_unit | set_stats | ap=6 | while_equipped | high | ∅
  - r2 | 0 / +1 | passive | ∅ | ∅ | equipped_unit | modify_stats | dp=0;hp=+1 | while_equipped | high | Claude 분리(12-10)
  - r3 | -5% | passive | ∅ | ∅ | equipped_unit | modify_coin | coin_rate=-5% | while_equipped | high | ∅
  - r4 | 장거리공격기술부여 | passive | ∅ | ∅ | equipped_unit | grant_skill | 장거리공격 | while_equipped | medium | 아이템 장착 중 기술 부여
  - r5 | 상대에게 데미지를 주면 반격받지 않는다 | on_attack | AP ≥ 1; 상대에게 데미지를 줌 | ∅ | opponent | no_counterattack | ∅ | this_attack | high | 장거리공격 기술 효과

### X02145 | 플레이트메일 | 아이템 | 카드 1장
- 효과문: 0 / ▲1 / +4 / 강철화능력부여
- 능력_규칙설명: 강철화 : AP2 이상으로 공격시 자신의 AP -2, DP +1 HP +1 한다. / ☆ 상성효과 : 플레이트메일 장착시 : 영주N _ AP+3, HP+2. / ☆ 상성카드 : 영주N.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 0 / ▲1 / +4 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=0;dp=▲1;hp=+4 | while_equipped | high | ∅
  - r2 | 강철화능력부여 | passive | ∅ | ∅ | equipped_unit | grant_skill | 강철화능력 | while_equipped | medium | 아이템 장착 중 기술 부여
  - r3 | 자신의 AP -2 | on_attack | AP ≥ 2 | ∅ | self | modify_stats | ap=-2 | this_attack | high | 강철화 기술 효과
  - r4 | DP +1 HP +1 한다 | on_attack | AP ≥ 2 | ∅ | self | modify_stats | dp=+1;hp=+1 | this_attack | high | 강철화 기술 효과
  - r5 | 영주N _ AP+3, HP+2 | passive | 플레이트메일 장착; 대상=영주N | ∅ | other | modify_stats | ap=+3;hp=+2 | while_equipped | medium | 상성효과; 상성 지정 카드가 대상이나 현재 target 허용값에 카드명 지정 항목이 없어 other로 보류

### X02147 | 발키리의활 | 아이템 | 카드 1장
- 효과문: =7 / 0 / +1 / 장거리공격기술부여
- 능력_규칙설명: 장거리공격 / AP1 이상으로 공격시 상대에게 데미지를 주면 반격받지 않는다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | =7 | passive | ∅ | ∅ | equipped_unit | set_stats | ap=7 | while_equipped | high | ∅
  - r2 | 0 / +1 | passive | ∅ | ∅ | equipped_unit | modify_stats | dp=0;hp=+1 | while_equipped | high | Claude 분리(12-10)
  - r3 | 장거리공격기술부여 | passive | ∅ | ∅ | equipped_unit | grant_skill | 장거리공격 | while_equipped | medium | 아이템 장착 중 기술 부여
  - r4 | 상대에게 데미지를 주면 반격받지 않는다 | on_attack | AP ≥ 1; 상대에게 데미지를 줌 | ∅ | opponent | no_counterattack | ∅ | this_attack | high | 장거리공격 기술 효과

### X02148 | 낡은자물쇠 | 아이템 | 카드 1장
- 효과문: +3 / =0 / +3 / 은폐공격기술부여
- 능력_규칙설명: 은폐공격 / 공격시 자신의 DP+1 / 상성카드 : 웨어울프로드 / 상성효과 : HC-2
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | =0 | passive | ∅ | ∅ | equipped_unit | set_stats | dp=0 | while_equipped | high | ∅
  - r2 | +3 / =0 / +3 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+3;hp=+3 | while_equipped | high | Claude 분리(12-10)
  - r3 | 은폐공격기술부여 | passive | ∅ | ∅ | equipped_unit | grant_skill | 은폐공격 | while_equipped | medium | 아이템 장착 중 기술 부여
  - r4 | 공격시 자신의 DP+1 | on_attack | ∅ | ∅ | self | modify_stats | dp=+1 | this_attack | high | 은폐공격 기술 효과
  - r5 | HC-2 | passive | 상성카드=웨어울프로드 | ∅ | other | modify_coin | hp_coin=-2 | while_equipped | medium | 상성효과; HC 의미 미확정; 상성 지정 카드가 대상이나 현재 target 허용값에 카드명 지정 항목이 없어 other로 보류; C/AC/DC/HC=코인 계열(사용자 확인 12-10)

### X02150 | 얼음단검 | 아이템 | 카드 1장
- 효과문: +4 / =0 / +1 / 관통공격기술부여
- 능력_규칙설명: 관통공격 / AP1 이상으로 공격시 상대의 DP도 깎는다. / 상성카드 : 제독 / 상성효과 : HC+1
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | =0 | passive | ∅ | ∅ | equipped_unit | set_stats | dp=0 | while_equipped | high | ∅
  - r2 | +4 / =0 / +1 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+4;hp=+1 | while_equipped | high | Claude 분리(12-10)
  - r3 | 관통공격기술부여 | passive | ∅ | ∅ | equipped_unit | grant_skill | 관통공격 | while_equipped | medium | 아이템 장착 중 기술 부여
  - r4 | 상대의 DP도 깎는다 | on_attack | AP ≥ 1 | ∅ | opponent | pierce_dp | ∅ | this_attack | medium | 관통공격 기술 효과; 감소량 원문 미기재
  - r5 | HC+1 | passive | 상성카드=제독 | ∅ | other | modify_coin | hp_coin=+1 | while_equipped | medium | 상성효과; HC 의미 미확정; 상성 지정 카드가 대상이나 현재 target 허용값에 카드명 지정 항목이 없어 other로 보류; C/AC/DC/HC=코인 계열(사용자 확인 12-10)

### X02152 | 성문장식 | 아이템 | 카드 1장
- 효과문: 0 / 0 / +4 / 헌신방어기술부여
- 능력_규칙설명: 헌신방어 / 자신 파괴시 아군 필드 다음 유닛 공방체 +1 / 상성카드 : 성주 / 상성효과 : AC+1,코인확률 +10%
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 0 / 0 / +4 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=0;dp=0;hp=+4 | while_equipped | high | ∅
  - r2 | 헌신방어기술부여 | passive | ∅ | ∅ | equipped_unit | grant_skill | 헌신방어 | while_equipped | medium | 아이템 장착 중 기술 부여
  - r3 | 아군 필드 다음 유닛 공방체 +1 | on_destroy | 자신 파괴 | ∅ | next_ally_field_unit | modify_stats | ap=+1;dp=+1;hp=+1 | n_turns:1 | medium | 헌신방어 기술 효과
  - r4 | AC+1 | passive | 상성카드=성주 | ∅ | other | modify_coin | ap_coin=+1 | while_equipped | medium | 상성효과; AC 의미 미확정; 상성 지정 카드가 대상이나 현재 target 허용값에 카드명 지정 항목이 없어 other로 보류; C/AC/DC/HC=코인 계열(사용자 확인 12-10)
  - r5 | 코인확률 +10% | passive | 상성카드=성주 | ∅ | equipped_unit | modify_coin | coin_rate=+10% | while_equipped | medium | 상성효과

### X02155 | 부패한버섯 | 아이템 | 카드 1장
- 효과문: -1 / =0 / +3 / 광분공격기술부여
- 능력_규칙설명: 광분공격 : 공격시 자신의 HP=1, 감소한 HP가 AP에 더해진다(추가데미지). / ★ 듀얼 유닛, 듀얼 아이템 카드는 핸드에서 소각장으로 버릴 경우 자신의 소환 소울에 구성된 유소울이 속성별로 각각 1씩 생성됩니다. / ☆ 상성효과 : DC-2, HP+2. / ☆ 상성카드 : 포저페무.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | =0 | passive | ∅ | ∅ | equipped_unit | set_stats | dp=0 | while_equipped | high | ∅
  - r2 | -1 / =0 / +3 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=-1;hp=+3 | while_equipped | high | Claude 분리(12-10)
  - r3 | 광분공격기술부여 | passive | ∅ | ∅ | equipped_unit | grant_skill | 광분공격 | while_equipped | medium | 아이템 장착 중 기술 부여
  - r4 | 공격시 자신의 HP=1 | on_attack | ∅ | ∅ | self | set_stats | hp=1 | this_attack | high | 광분공격 기술 효과
  - r5 | 감소한 HP가 AP에 더해진다(추가데미지) | on_attack | ∅ | ∅ | opponent | add_bonus_damage | 감소한 HP | this_attack | high | 광분공격 기술 효과
  - r6 | 핸드에서 소각장으로 버릴 경우 자신의 소환 소울에 구성된 유소울이 속성별로 각각 1씩 생성됩니다 | on_discard | 듀얼 유닛 또는 듀얼 아이템 카드 | ∅ | own_player | generate_soul | 소환 소울 구성의 속성별 유소울 +1 | instant | medium | 듀얼 카드 공통 소각 효과
  - r7 | DC-2, HP+2 | passive | 상성카드=포저페무 | ∅ | other | modify_stats | hp=+2 | while_equipped | low | 상성효과; DC 의미 미확정; 상성 지정 카드가 대상이나 현재 target 허용값에 카드명 지정 항목이 없어 other로 보류
  - r8 | DC-2, HP+2 | passive | 상성카드=포저페무 | ∅ | other | modify_coin | dp_coin=-2 | while_equipped | medium | 상성효과; DC 의미 미확정; 상성 지정 카드가 대상이나 현재 target 허용값에 카드명 지정 항목이 없어 other로 보류; Claude 분리(12-10); C/AC/DC/HC=코인 계열(사용자 확인 12-10)

### X02156 | 성화의검 | 아이템 | 카드 1장
- 효과문: =5 / 0 / =5 / 순화능력부여
- 능력_규칙설명: 순화능력 / AP1 이상으로 공격시 상대 AP가 5 이상이면 공격 후 상대 AP/DP=0. / 듀얼 유닛, 듀얼 아이템 카드는 핸드에서 소각장으로 버릴 경우 자신의 소환 소울에 구성된 유소울이 속성별로 각각 1씩 생성됩니다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | =5 / 0 / =5 | passive | ∅ | ∅ | equipped_unit | set_stats | ap=5;hp=5 | while_equipped | high | ∅
  - r2 | 0 | passive | ∅ | ∅ | equipped_unit | modify_stats | dp=0 | while_equipped | high | Claude 분리(12-10)
  - r3 | 순화능력부여 | passive | ∅ | ∅ | equipped_unit | grant_skill | 순화능력 | while_equipped | medium | 아이템 장착 중 기술 부여
  - r4 | 상대 AP가 5 이상이면 공격 후 상대 AP/DP=0 | on_attack | AP ≥ 1; 상대 AP ≥ 5 | ∅ | opponent | set_stats | ap=0;dp=0 | n_turns:1 | high | 순화능력 기술 효과
  - r5 | 핸드에서 소각장으로 버릴 경우 자신의 소환 소울에 구성된 유소울이 속성별로 각각 1씩 생성됩니다 | on_discard | 듀얼 유닛 또는 듀얼 아이템 카드 | ∅ | own_player | generate_soul | 소환 소울 구성의 속성별 유소울 +1 | instant | medium | 듀얼 카드 공통 소각 효과
