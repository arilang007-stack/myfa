# REVIEW_124 — 효과 18개 재검수 (X07789 ~ X07806, 종류: 유닛)

이 작업은 **이미 만들어진 효과 표를 원문과 다시 대조해 틀린 곳을 찾는 일**이다. 새로 분류하는 일이 아니다. 이전 맥락은 없다고 생각하고 아래 순서를 **번호대로** 따른다.

## 순서
1. **`data/effects/review/REVIEW_RULES.md`를 끝까지 읽는다.** 판정 기준·오류 유형·출력 형식이 거기 있다. (읽지 않고 시작하면 결과를 쓸 수 없다.)
2. **`data/effects/orders/LITE_RULES.md`를 끝까지 읽는다.** 허용 값(trigger/target/operation/duration)과 확정 규칙이 거기 있다.
3. 이 파일 아래의 ID 블록을 **위에서부터 하나씩** 읽는다. 블록마다 REVIEW_RULES 3장의 순서(원문 조각 나누기 → 조각마다 대응 줄 찾기 → 줄 점검 → 판정)를 **실제로 수행**한다. 코드·키워드 검색으로 자동 판정하지 않는다.
4. ID마다 판정 한 줄을 `data/effects/review/results/REVIEW_124_verdict.csv`에 쓴다 (OK / FIX / ASK).
5. FIX인 ID는 **그 ID의 줄 전체를 고친 버전**으로 `data/effects/review/results/REVIEW_124_fixrows.csv`에 쓴다 (12열 표준 형식, REVIEW_RULES 6장).
6. 제출 전에 REVIEW_RULES 8장의 자체 점검을 한다.
7. `data/effects/PROGRESS.md` 맨 아래에 한 줄 추가하고, 작업 브랜치 `chatgpt-workspace`에만 저장한다(`main`은 읽기 전용). 그다음 **멈추고** 보고한다. 다음 주문서는 사용자가 지시할 때만 시작한다.

- 결과 파일 1: `data/effects/review/results/REVIEW_124_verdict.csv`
- 결과 파일 2: `data/effects/review/results/REVIEW_124_fixrows.csv` (FIX가 하나도 없으면 헤더만 있는 파일)
- 보고 형식(한 줄): `REVIEW_124 완료. ID 18/18, OK a / FIX b / ASK c, 불확실: X0….`
- 이 파일에 있는 ID만 다룬다. 다른 ID·다른 파일의 내용을 가져와 섞지 않는다.

## 줄 표기법
현재 줄은 `r번호 | source_span | trigger | condition | cost | target | operation | value | duration | confidence | note` 순서다. `∅`는 빈칸이다. 원문의 `/`는 카드 위 줄바꿈 자리이므로 문장을 이어서 읽는다.

---

### X07789 | 블레이드호크 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: ☆ 섀도우펌핑(종족펌핑) : ●● +●(연속 사용시 1소울 증가), 해당 유닛과 동일한 종족의 아군 필드 유닛 수(자신 제외)만큼 자신의 공체 증가. / ☆ 섀도우오라 능력 : ●, 자신 제외한 아군 필드 유닛 1의 코인확률 +10%. / ☆ 상성효과. / 알바트로스 → 블레이드호크 : AP+1, HP+3, AC+1. / 블레이드호크 → 알바트로스 : AP+1, HP+3, 코인확률+20%. / 샤이닝호크 → 블레이드호크 : AP+2, HP+3, DC-1. / 황금새장 장착시 : HP+3, 코인확률+10%. / 스타푸룻 장착시 : HP+3, AC+1.
- 특수기술: 일반공격
- 현재 줄(검토 대상):
  - r1 | 해당 유닛과 동일한 종족의 아군 필드 유닛 수(자신 제외)만큼 자신의 공체 증가 | activated | ∅ | ●● +● | self | modify_stats | ap=+(동일 종족 아군 필드 유닛 수);hp=+(동일 종족 아군 필드 유닛 수) | n_turns:1 | medium | 섀도우펌핑.
  - r2 | 자신 제외한 아군 필드 유닛 1의 코인확률 +10% | activated | ∅ | ● | ally_field_unit_1 | modify_coin | coin_rate=+10% | n_turns:1 | medium | 섀도우오라.
  - r3 | 알바트로스 → 블레이드호크 : AP+1, HP+3 | passive | 상대 카드=알바트로스 | ∅ | self | modify_stats | ap=+1;hp=+3 | while_on_field | medium | 상성효과.
  - r4 | 블레이드호크 → 알바트로스 : AP+1, HP+3 | passive | 상대 카드=알바트로스 | ∅ | self | modify_stats | ap=+1;hp=+3 | while_on_field | medium | 상성효과 역방향.
  - r5 | 샤이닝호크 → 블레이드호크 : AP+2, HP+3 | passive | 상대 카드=샤이닝호크 | ∅ | self | modify_stats | ap=+2;hp=+3 | while_on_field | medium | 상성효과.
  - r6 | 샤이닝호크 → 블레이드호크 : AP+2, HP+3, DC-1. | passive | 상대 카드=샤이닝호크 | ∅ | self | modify_coin | dp_coin=-1 | while_on_field | medium | AC/DC/HC 수치 원문 보존. 기존 Master의 modify_coin 표현과 일치하며 세부 게임 내 의미는 미확정.; C/AC/DC/HC=코인 계열(사용자 확인 12-10)
  - r7 | 황금새장 장착시 : HP+3 | on_equip | 장착 아이템=황금새장 | ∅ | equipped_unit | modify_stats | hp=+3 | while_equipped | high | ∅
  - r8 | 황금새장 장착시 : HP+3, 코인확률+10%. | on_equip | 장착 아이템=황금새장 | ∅ | equipped_unit | modify_coin | coin_rate=+10% | while_equipped | high | ∅
  - r9 | 스타푸룻 장착시 : HP+3 | on_equip | 장착 아이템=스타푸룻 | ∅ | equipped_unit | modify_stats | hp=+3 | while_equipped | high | ∅
  - r10 | 스타푸룻 장착시 : HP+3, AC+1. | on_equip | 장착 아이템=스타푸룻 | ∅ | equipped_unit | modify_coin | ap_coin=+1 | while_equipped | medium | AC/DC/HC 수치 원문 보존. 기존 Master의 modify_coin 표현과 일치하며 세부 게임 내 의미는 미확정.; C/AC/DC/HC=코인 계열(사용자 확인 12-10)

### X07790 | 블랙유니콘 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 관통공격 : AP 1 이상으로 공격시 상대의 DP도 깎는다. / ☆ 섀도우펌핑(종족펌핑) : ●● +●(연속 사용시 1소울 증가), 해당 유닛과 동일한 종족의 아군 필드 유닛 수(자신 제외)만큼 자신의 공체 증가. / ☆ 섀도우오라 능력 : ●, 자신 제외한 아군 필드 유닛 1의 코인확률 +10%. / ☆ 상성효과 / 데스유니콘 → 블랙유니콘 : AP/HP+3 / 블랙유니콘 → 데스유니콘 : AP/HP+3 / 제브라유니콘 → 블랙유니콘 : AP/HP+2, 코인확률+10% / 황금마갑 장착시 : DP+2, HP+3 / 죽음의열매 장착시 : AP+2, HP+3, HC+1.
- 특수기술: 관통공격
- 현재 줄(검토 대상):
  - r1 | 상대의 DP도 깎는다 | on_attack | AP ≥ 1 | ∅ | opponent | pierce_dp | ∅ | this_attack | high | 관통공격: HP 피해 외에 DP도 감소.
  - r2 | 해당 유닛과 동일한 종족의 아군 필드 유닛 수(자신 제외)만큼 자신의 공체 증가 | activated | ∅ | ●● +● | self | modify_stats | ap=+(동일 종족 아군 필드 유닛 수);hp=+(동일 종족 아군 필드 유닛 수) | n_turns:1 | medium | 섀도우펌핑.
  - r3 | 자신 제외한 아군 필드 유닛 1의 코인확률 +10% | activated | ∅ | ● | ally_field_unit_1 | modify_coin | coin_rate=+10% | n_turns:1 | medium | 섀도우오라.
  - r4 | 데스유니콘 → 블랙유니콘 : AP/HP+3 | passive | 상대 카드=데스유니콘 | ∅ | self | modify_stats | ap=+3;hp=+3 | while_on_field | medium | 상성효과.
  - r5 | 블랙유니콘 → 데스유니콘 : AP/HP+3 | passive | 상대 카드=데스유니콘 | ∅ | self | modify_stats | ap=+3;hp=+3 | while_on_field | medium | 상성효과 역방향.
  - r6 | 제브라유니콘 → 블랙유니콘 : AP/HP+2 | passive | 상대 카드=제브라유니콘 | ∅ | self | modify_stats | ap=+2;hp=+2 | while_on_field | medium | 상성효과.
  - r7 | 황금마갑 장착시 : DP+2, HP+3 | on_equip | 장착 아이템=황금마갑 | ∅ | equipped_unit | modify_stats | dp=+2;hp=+3 | while_equipped | high | ∅
  - r8 | 죽음의열매 장착시 : AP+2, HP+3 | on_equip | 장착 아이템=죽음의열매 | ∅ | equipped_unit | modify_stats | ap=+2;hp=+3 | while_equipped | high | ∅
  - r9 | 죽음의열매 장착시 : AP+2, HP+3, HC+1. | on_equip | 장착 아이템=죽음의열매 | ∅ | equipped_unit | modify_coin | hp_coin=+1 | while_equipped | medium | AC/DC/HC 수치 원문 보존. 기존 Master의 modify_coin 표현과 일치하며 세부 게임 내 의미는 미확정.; C/AC/DC/HC=코인 계열(사용자 확인 12-10)

### X07791 | 페일풋 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 중급중독공격 : AP1이상으로 공격시, 상대 유닛이 장비/야수면 3턴간 중급 중독 부여. / ▶ 해당 유닛은 2차 강화 특징과 함께 섀도우쉬프트와 섀도우오라 능력을 가지고 있습니다. / 2차 강화 유닛 특징 : 소울코스트시 자신 속성 소울 +1 / 섀도우쉬프트 : 자신의 유지비1 영구히 제거. / (최대 유지비가 하나 남을 때까지 사용할 수 있습니다.) / - 비용 : 자신 속성 2소울 / 섀도우오라 : 1턴간 시체폭발 기술 부여. / - 비용 : 자신 속성 2소울
- 특수기술: 중급중독공격
- 현재 줄(검토 대상):
  - r1 | 상대 유닛이 장비/야수면 3턴간 중급 중독 부여 | on_attack | AP ≥ 1; 상대 유닛이 장비 또는 야수 | ∅ | opponent | apply_status | status=중급중독 | n_turns:3 | high | ∅
  - r2 | 소울코스트시 자신 속성 소울 +1 | on_soul_cost | ∅ | ∅ | own_player | generate_soul | soul=자신속성;count=+1 | instant | medium | 2차 강화 유닛 특징.
  - r3 | 자신의 유지비1 영구히 제거 | activated | ∅ | 자신 속성 2소울 | self | modify_upkeep | upkeep=-1 | permanent | high | 최대 유지비가 하나 남을 때까지 사용 가능.
  - r4 | 1턴간 시체폭발 기술 부여 | activated | ∅ | 자신 속성 2소울 | self | grant_skill | skill=시체폭발 | n_turns:1 | high | 섀도우오라.

### X07792 | 호러브링거 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: ★ 2차 강화 유닛 특징 : 소울코스트시 자신 속성 소울 +1. / ★ 섀도우쉬프트 : 자신의 유지비1 영구히 제거(최대 유지비가 하나 남을 때까지 사용할 수 있습니다), - 비용 : 자신 속성 2소울. / ★ 섀도우오라 : 1턴간 시체폭발 기술 부여, - 비용 : 자신 속성 2소울. / ☆ 상성효과 : / 호러브링거N → 콜트휘리언: AP/HP+2, AC+1, / 콜트휘리언 → 호러브링거N : AP/HP+2, AC+1, / 데스브링거 → 호러브링거N : AP/HP+2, DP+1 / 본쏘우 장착시 : AP/HP+2, DC-1, / 검은망토 장착시 : AP/HP+2, DC-1. / ☆ 상성카드 : 콜트휘리언, 데스브링거, 본쏘우, 검은망토. / ▶ 해당 유닛은 2차 강화 특징과 함께 섀도우쉬프트와 섀도우오라 능력을 가지고 있습니다.
- 특수기술: 시체폭발
- 현재 줄(검토 대상):
  - r1 | 소울코스트시 자신 속성 소울 +1 | on_soul_cost | ∅ | ∅ | own_player | generate_soul | soul=자신속성;count=+1 | instant | medium | 2차 강화 유닛 특징.
  - r2 | 자신의 유지비1 영구히 제거 | activated | ∅ | 자신 속성 2소울 | self | modify_upkeep | upkeep=-1 | permanent | high | 최대 유지비가 하나 남을 때까지 사용 가능.
  - r3 | 1턴간 시체폭발 기술 부여 | activated | ∅ | 자신 속성 2소울 | self | grant_skill | skill=시체폭발 | n_turns:1 | high | 섀도우오라.
  - r4 | 호러브링거N → 콜트휘리언: AP/HP+2 | passive | 상대 카드=콜트휘리언 | ∅ | self | modify_stats | ap=+2;hp=+2 | while_on_field | medium | 상성효과.
  - r5 | 콜트휘리언 → 호러브링거N : AP/HP+2 | passive | 상대 카드=콜트휘리언 | ∅ | self | modify_stats | ap=+2;hp=+2 | while_on_field | medium | 상성효과 역방향.
  - r6 | 데스브링거 → 호러브링거N : AP/HP+2, DP+1 | passive | 상대 카드=데스브링거 | ∅ | self | modify_stats | ap=+2;dp=+1;hp=+2 | while_on_field | medium | 상성효과.
  - r7 | 본쏘우 장착시 : AP/HP+2 | on_equip | 장착 아이템=본쏘우 | ∅ | equipped_unit | modify_stats | ap=+2;hp=+2 | while_equipped | high | ∅
  - r8 | 검은망토 장착시 : AP/HP+2 | on_equip | 장착 아이템=검은망토 | ∅ | equipped_unit | modify_stats | ap=+2;hp=+2 | while_equipped | high | ∅

### X07793 | 데블코볼드 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: ★ 2차 강화 유닛 특징 : 소울코스트시 자신 속성 소울 +1 / ★ 섀도우쉬프트 : 자신의 유지비1 영구히 제거(최대 유지비가 하나 남을 때까지 사용할 수 있습니다), - 비용 : 자신 속성 2소울. / ★ 섀도우오라 : 1턴간 이블피어싱 기술 부여, - 비용 : 자신 속성 2소울. / ☆ 상성효과 : / 나기니매지션N → 데블코볼드N : AP/DP/HP+1, AC+2, / 데블코볼드N → 나기니매지션N : AP/DP/HP+1, AC+2, / 크렘린 → 데블코볼드 : AP/HP+2, DC-1, / 파이어봄 장착시 : AP/DP/HP+2, / 라바소드 장착시 : AP+3, HP+1, AC+1. / ☆ 상성카드 : 나기니매지션N, 크렘린, 파이어봄, 라바소드. / ▶ 해당 유닛은 2차 강화 특징과 함께 섀도우쉬프트와 섀도우오라 능력을 가지고 있습니다.
- 특수기술: 이블피어싱
- 현재 줄(검토 대상):
  - r1 | 소울코스트시 자신 속성 소울 +1 | on_soul_cost | ∅ | ∅ | own_player | generate_soul | soul=자신속성;count=+1 | instant | medium | 2차 강화 유닛 특징.
  - r2 | 자신의 유지비1 영구히 제거 | activated | ∅ | 자신 속성 2소울 | self | modify_upkeep | upkeep=-1 | permanent | high | 최대 유지비가 하나 남을 때까지 사용 가능.
  - r3 | 1턴간 이블피어싱 기술 부여 | activated | ∅ | 자신 속성 2소울 | self | grant_skill | skill=이블피어싱 | n_turns:1 | high | 섀도우오라.
  - r4 | 나기니매지션N → 데블코볼드N : AP/DP/HP+1 | passive | 상대 카드=나기니매지션N | ∅ | self | modify_stats | ap=+1;dp=+1;hp=+1 | while_on_field | medium | 상성효과.
  - r5 | 데블코볼드N → 나기니매지션N : AP/DP/HP+1 | passive | 상대 카드=나기니매지션N | ∅ | self | modify_stats | ap=+1;dp=+1;hp=+1 | while_on_field | medium | 상성효과 역방향.
  - r6 | 크렘린 → 데블코볼드 : AP/HP+2 | passive | 상대 카드=크렘린 | ∅ | self | modify_stats | ap=+2;hp=+2 | while_on_field | medium | 상성효과.
  - r7 | 파이어봄 장착시 : AP/DP/HP+2 | on_equip | 장착 아이템=파이어봄 | ∅ | equipped_unit | modify_stats | ap=+2;dp=+2;hp=+2 | while_equipped | high | ∅
  - r8 | 라바소드 장착시 : AP+3, HP+1 | on_equip | 장착 아이템=라바소드 | ∅ | equipped_unit | modify_stats | ap=+3;hp=+1 | while_equipped | high | ∅
  - r9 | 라바소드 장착시 : AP+3, HP+1, AC+1. | on_equip | 장착 아이템=라바소드 | ∅ | equipped_unit | modify_coin | ap_coin=+1 | while_equipped | medium | AC/DC/HC 수치 원문 보존. 기존 Master의 modify_coin 표현과 일치하며 세부 게임 내 의미는 미확정.; C/AC/DC/HC=코인 계열(사용자 확인 12-10)

### X07794 | 자일커맨더 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 2차 강화 유닛 특징 : 소울코스트시 자신 속성 소울 +1 / ▶ 해당 유닛은 2차 강화 특징과 함께 섀도우쉬프트와 섀도우오라 능력을 가지고 있습니다. / 섀도우쉬프트 : 자신의 유지비1 영구히 제거. / (최대 유지비가 하나 남을 때까지 사용할 수 있습니다.) / - 비용 : 자신 속성 2소울 / 섀도우오라 : 1턴간 이블피어싱 기술 부여. / - 비용 : 자신 속성 2소울
- 특수기술: 이블피어싱
- 현재 줄(검토 대상):
  - r1 | 소울코스트시 자신 속성 소울 +1 | on_soul_cost | ∅ | ∅ | own_player | generate_soul | soul=자신속성;count=+1 | instant | medium | 2차 강화 유닛 특징.
  - r2 | 자신의 유지비1 영구히 제거 | activated | ∅ | 자신 속성 2소울 | self | modify_upkeep | upkeep=-1 | permanent | high | 최대 유지비가 하나 남을 때까지 사용 가능.
  - r3 | 1턴간 이블피어싱 기술 부여 | activated | ∅ | 자신 속성 2소울 | self | grant_skill | skill=이블피어싱 | n_turns:1 | high | 섀도우오라.

### X07795 | 더블카라베드 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 석화공격 : AP1 이상으로 공격시 상대는 AP=0, DP+1. / ★ 2차 강화 유닛 특징 : 소울코스트시 자신 속성 소울 +1 / ★ 섀도우쉬프트 : 자신의 유지비1 영구히 제거(최대 유지비가 하나 남을 때까지 사용할 수 있습니다), - 비용 : 자신 속성 2소울. / ★ 섀도우오라 : 1턴간 소울회수 기술 부여, - 비용 : 자신 속성 1소울. / ☆ 상성효과 : / 판타즈믹켈피 → 더블카라베드N : DP/HP+2, C+2, / 더블카라베드N → 판타즈믹켈피 : AP/HP+2, C+2, / 미스트비스트 → 더블카라베드N : AP/HP+2, DP+1, / 파도의주술병 장착시 : AP/DP/HP+1, 코인확+10%, / 푸른산호뿔 장착시 : AP/DP/HP+1, C+1. / ☆ 상성카드 : 판타즈믹켈피, 미스트비스트, 파도의주술병, 푸른산호뿔. / ▶ 해당 유닛은 2차 강화 특징과 함께 섀도우쉬프트와 섀도우오라 능력을 가지고 있습니다.
- 특수기술: 석화공격
- 현재 줄(검토 대상):
  - r1 | 상대는 AP=0, DP+1 | on_attack | AP ≥ 1 | ∅ | opponent | set_stats | ap=0 | n_turns:1 | medium | 석화공격. 한 효과문에서 AP 설정과 DP 증감을 함께 처리.
  - r2 | 상대는 AP=0, DP+1 | on_attack | AP ≥ 1 | ∅ | opponent | modify_stats | dp=+1 | n_turns:1 | medium | 석화공격. 한 효과문에서 AP 설정과 DP 증감을 함께 처리.
  - r3 | 소울코스트시 자신 속성 소울 +1 | on_soul_cost | ∅ | ∅ | own_player | generate_soul | soul=자신속성;count=+1 | instant | medium | 2차 강화 유닛 특징.
  - r4 | 자신의 유지비1 영구히 제거 | activated | ∅ | 자신 속성 2소울 | self | modify_upkeep | upkeep=-1 | permanent | high | 최대 유지비가 하나 남을 때까지 사용 가능.
  - r5 | 1턴간 소울회수 기술 부여 | activated | ∅ | 자신 속성 1소울 | self | grant_skill | skill=소울회수 | n_turns:1 | high | 섀도우오라.
  - r6 | 판타즈믹켈피 → 더블카라베드N : DP/HP+2 | passive | 상대 카드=판타즈믹켈피 | ∅ | self | modify_stats | dp=+2;hp=+2 | while_on_field | medium | 상성효과.
  - r7 | 더블카라베드N → 판타즈믹켈피 : AP/HP+2 | passive | 상대 카드=판타즈믹켈피 | ∅ | self | modify_stats | ap=+2;hp=+2 | while_on_field | medium | 상성효과 역방향.
  - r8 | 미스트비스트 → 더블카라베드N : AP/HP+2, DP+1 | passive | 상대 카드=미스트비스트 | ∅ | self | modify_stats | ap=+2;dp=+1;hp=+2 | while_on_field | medium | 상성효과.
  - r9 | 파도의주술병 장착시 : AP/DP/HP+1 | on_equip | 장착 아이템=파도의주술병 | ∅ | equipped_unit | modify_stats | ap=+1;dp=+1;hp=+1 | while_equipped | high | ∅
  - r10 | 파도의주술병 장착시 : AP/DP/HP+1, 코인확+10% | on_equip | 장착 아이템=파도의주술병 | ∅ | equipped_unit | modify_coin | coin_rate=+10% | while_equipped | medium | 원문 약칭 '코인확'은 코인확률로 해석.
  - r11 | 푸른산호뿔 장착시 : AP/DP/HP+1 | on_equip | 장착 아이템=푸른산호뿔 | ∅ | equipped_unit | modify_stats | ap=+1;dp=+1;hp=+1 | while_equipped | high | ∅
  - r12 | 푸른산호뿔 장착시 : AP/DP/HP+1, C+1. | on_equip | 장착 아이템=푸른산호뿔 | ∅ | equipped_unit | modify_coin | coin=+1 | while_equipped | medium | 코인 관련 보조 수치 원문 표기(coin=+1)를 modify_coin 값으로 보존.; C/AC/DC/HC=코인 계열(사용자 확인 12-10)

### X07796 | 크루닝세이렌 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 2차 강화 유닛 특징 : 소울코스트시 자신 속성 소울 +1 / ▶ 해당 유닛은 2차 강화 특징과 함께 섀도우쉬프트와 섀도우오라 능력을 가지고 있습니다. / 섀도우쉬프트 : 자신의 유지비1 영구히 제거. / (최대 유지비가 하나 남을 때까지 사용할 수 있습니다.) / - 비용 : 자신 속성 2소울 / 섀도우오라 : 1턴간 소울회수 기술 부여. / ★ 소울회수 : 상대를 파괴시키면 다음턴 소울 생성시 소멸유닛의 소환소울 추가. / - 비용 : 자신 속성 1소울
- 특수기술: 소울회수
- 현재 줄(검토 대상):
  - r1 | 소울코스트시 자신 속성 소울 +1 | on_soul_cost | ∅ | ∅ | own_player | generate_soul | soul=자신속성;count=+1 | instant | medium | 2차 강화 유닛 특징.
  - r2 | 자신의 유지비1 영구히 제거 | activated | ∅ | 자신 속성 2소울 | self | modify_upkeep | upkeep=-1 | permanent | high | 최대 유지비가 하나 남을 때까지 사용 가능.
  - r3 | 1턴간 소울회수 기술 부여 | activated | ∅ | 자신 속성 1소울 | self | grant_skill | skill=소울회수 | n_turns:1 | high | 섀도우오라.
  - r4 | 상대를 파괴시키면 다음턴 소울 생성시 소멸유닛의 소환소울 추가 | on_kill | 상대 유닛 파괴 | ∅ | own_player | generate_soul | next_turn_soul=+파괴된 유닛의 소환소울 | instant | medium | 소울회수 기술 설명. 실제 생성 시점은 다음 턴 소울 생성.

### X07797 | 맨이터롯트 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 컨슘 : Lv2 이하의 적 파괴시, 상대 유닛 HP 흡수. / ▶ 해당 유닛은 2차 강화 특징과 함께 섀도우쉬프트와 섀도우오라 능력을 가지고 있습니다. / 2차 강화 유닛 특징 : 소울코스트시 자신 속성 소울 +1 / 섀도우쉬프트 : 자신의 유지비1 영구히 제거. (최대 / 유지비가 하나 남을 때까지 사용할 수 있습니다.) / - 비용 : 자신 속성 2소울 / 섀도우오라 : 1턴간 강한 치명 기술 부여. / - 비용 : 자신 속성 1소울
- 특수기술: 컨슘
- 현재 줄(검토 대상):
  - r1 | Lv2 이하의 적 파괴시 | on_kill | 적 유닛 레벨 ≤ 2 | ∅ | opponent | destroy | ∅ | instant | medium | 컨슘. 조건 충족 시 적 유닛 파괴.
  - r2 | 상대 유닛 HP 흡수 | on_kill | 적 유닛 레벨 ≤ 2; 적 유닛 파괴 | ∅ | self | unknown | HP 흡수 | instant | low | 흡수량·흡수 후 자신의 HP 반영 방식이 원문에 없어 세부 연산 보류.
  - r3 | 소울코스트시 자신 속성 소울 +1 | on_soul_cost | ∅ | ∅ | own_player | generate_soul | soul=자신속성;count=+1 | instant | medium | 2차 강화 유닛 특징.
  - r4 | 자신의 유지비1 영구히 제거 | activated | ∅ | 자신 속성 2소울 | self | modify_upkeep | upkeep=-1 | permanent | high | 최대 유지비가 하나 남을 때까지 사용 가능.
  - r5 | 1턴간 강한 치명 기술 부여 | activated | ∅ | 자신 속성 1소울 | self | grant_skill | skill=강한치명 | n_turns:1 | high | 섀도우오라.

### X07798 | 트롤치프 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 용맹공격 : 자신보다 높거나 같은 레벨을 공격시 자신의 AP+1. / ▶ 해당 유닛은 2차 강화 특징과 함께 섀도우쉬프트와 섀도우오라 능력을 가지고 있습니다. / ★ 2차 강화 유닛 특징 : 소울코스트시 자신 속성 소울 +1. / ★ 섀도우쉬프트 : 자신의 유지비1 영구히 제거(최대 유지비가 하나 남을 때까지 사용할 수 있습니다), - 비용 : 자신 속성 2소울. / ★ 섀도우오라 : 1턴간 강한 치명 기술 부여, - 비용 : 자신 속성 1소울. / ☆ 상성효과 : / 엘프파이터N → 트롤치프N : AP+3, HP+2, C+1, / 트롤치프N → 엘프파이터N : AP+3, HP+2, C+1, / 워트롤 → 트롤치프N : AP/HP+2, DP+1 / 스콰이어씨앗 장착시 : AP+3, DP+1, C+1, / 우든플레일 장착시 : DP/HP+2, C+1. / ☆ 상성카드 : 엘프파이터N, 워트롤, 스콰이어씨앗, 우든플레일.
- 특수기술: 용맹공격
- 현재 줄(검토 대상):
  - r1 | 자신보다 높거나 같은 레벨을 공격시 자신의 AP+1 | on_attack | 상대 레벨 ≥ 자신 레벨 | ∅ | opponent | add_bonus_damage | 1 | this_attack | high | 용맹공격 확정 규칙: 추가 데미지 +1.
  - r2 | 소울코스트시 자신 속성 소울 +1 | on_soul_cost | ∅ | ∅ | own_player | generate_soul | soul=자신속성;count=+1 | instant | medium | 2차 강화 유닛 특징.
  - r3 | 자신의 유지비1 영구히 제거 | activated | ∅ | 자신 속성 2소울 | self | modify_upkeep | upkeep=-1 | permanent | high | 최대 유지비가 하나 남을 때까지 사용 가능.
  - r4 | 1턴간 강한 치명 기술 부여 | activated | ∅ | 자신 속성 1소울 | self | grant_skill | skill=강한치명 | n_turns:1 | high | 섀도우오라.
  - r5 | 엘프파이터N → 트롤치프N : AP+3, HP+2 | passive | 상대 카드=엘프파이터N | ∅ | self | modify_stats | ap=+3;hp=+2 | while_on_field | medium | 상성효과.
  - r6 | 트롤치프N → 엘프파이터N : AP+3, HP+2 | passive | 상대 카드=엘프파이터N | ∅ | self | modify_stats | ap=+3;hp=+2 | while_on_field | medium | 상성효과 역방향.
  - r7 | 워트롤 → 트롤치프N : AP/HP+2, DP+1 | passive | 상대 카드=워트롤 | ∅ | self | modify_stats | ap=+2;dp=+1;hp=+2 | while_on_field | medium | 상성효과.
  - r8 | 스콰이어씨앗 장착시 : AP+3, DP+1 | on_equip | 장착 아이템=스콰이어씨앗 | ∅ | equipped_unit | modify_stats | ap=+3;dp=+1 | while_equipped | high | ∅
  - r9 | 스콰이어씨앗 장착시 : AP+3, DP+1, C+1, | on_equip | 장착 아이템=스콰이어씨앗 | ∅ | equipped_unit | modify_coin | coin=+1 | while_equipped | medium | 코인 관련 보조 수치 원문 표기(coin=+1)를 modify_coin 값으로 보존.; C/AC/DC/HC=코인 계열(사용자 확인 12-10)
  - r10 | DP/HP+2 | on_equip | 장착 아이템=우든플레일 | ∅ | equipped_unit | modify_stats | dp=+2;hp=+2 | while_equipped | high | ∅
  - r11 | C+1 | on_equip | 장착 아이템=우든플레일 | ∅ | equipped_unit | modify_coin | coin=+1 | while_equipped | medium | 코인 관련 보조 수치 원문 표기(coin=+1)를 modify_coin 값으로 보존.; C/AC/DC/HC=코인 계열(사용자 확인 12-10)

### X07799 | 영주 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 방어무시 : 상대의 DP를 무시하고 HP를 직접공격한다. / ▶ 해당 유닛은 2차 강화 특징과 함께 섀도우쉬프트와 섀도우오라 능력을 가지고 있습니다. / ★ 2차 강화 유닛 특징 : 소울코스트시 자신 속성 소울 +1 / ★ 섀도우쉬프트 : 자신의 유지비1 영구히 제거(최대 유지비가 하나 남을 때까지 사용할 수 있습니다), - 비용 : 자신 속성 2소울. / ★ 섀도우오라 : 1턴간 리크리에이트 기술 부여, - 비용 : 자신 속성 2소울. / ☆ 상성효과 : / 바로네스 → 영주N : AP/HP+2, AC+2, / 영주N → 바로네스 : AP/HP+2, AC+2, / 프림니어 → 영주N : AP/HP+2, DP+1, / 플레이트메일 장착시 : AP+3, HP+2, / 쌍두철퇴 장착시 : HP+3, AC+2. / ☆ 상성카드 : 바로네스, 프림니어, 플레이트메일, 쌍두철퇴.
- 특수기술: 방어무시
- 현재 줄(검토 대상):
  - r1 | 상대의 DP를 무시하고 HP를 직접공격한다 | on_attack | ∅ | ∅ | opponent | ignore_dp | ∅ | this_attack | high | 방어무시.
  - r2 | 소울코스트시 자신 속성 소울 +1 | on_soul_cost | ∅ | ∅ | own_player | generate_soul | soul=자신속성;count=+1 | instant | medium | 2차 강화 유닛 특징.
  - r3 | 자신의 유지비1 영구히 제거 | activated | ∅ | 자신 속성 2소울 | self | modify_upkeep | upkeep=-1 | permanent | high | 최대 유지비가 하나 남을 때까지 사용 가능.
  - r4 | 1턴간 리크리에이트 기술 부여 | activated | ∅ | 자신 속성 2소울 | self | grant_skill | skill=리크리에이트 | n_turns:1 | high | 섀도우오라.
  - r5 | 바로네스 → 영주N : AP/HP+2 | passive | 상대 카드=바로네스 | ∅ | self | modify_stats | ap=+2;hp=+2 | while_on_field | medium | 상성효과.
  - r6 | 영주N → 바로네스 : AP/HP+2 | passive | 상대 카드=바로네스 | ∅ | self | modify_stats | ap=+2;hp=+2 | while_on_field | medium | 상성효과 역방향.
  - r7 | 프림니어 → 영주N : AP/HP+2, DP+1 | passive | 상대 카드=프림니어 | ∅ | self | modify_stats | ap=+2;dp=+1;hp=+2 | while_on_field | medium | 상성효과.
  - r8 | 플레이트메일 장착시 : AP+3, HP+2 | on_equip | 장착 아이템=플레이트메일 | ∅ | equipped_unit | modify_stats | ap=+3;hp=+2 | while_equipped | high | ∅
  - r9 | 쌍두철퇴 장착시 : HP+3 | on_equip | 장착 아이템=쌍두철퇴 | ∅ | equipped_unit | modify_stats | hp=+3 | while_equipped | high | ∅
  - r10 | 쌍두철퇴 장착시 : HP+3, AC+2. | on_equip | 장착 아이템=쌍두철퇴 | ∅ | equipped_unit | modify_coin | ap_coin=+2 | while_equipped | medium | AC/DC/HC 수치 원문 보존. 기존 Master의 modify_coin 표현과 일치하며 세부 게임 내 의미는 미확정.; C/AC/DC/HC=코인 계열(사용자 확인 12-10)

### X07800 | 댄싱퀸 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 연속공격 : AP1 이상으로 공격시 AP 1 감소후 x2 의 AP로 공격한다. / ▶ 해당 유닛은 2차 강화 특징과 함께 섀도우쉬프트와 섀도우오라 능력을 가지고 있습니다. / 2차 강화 유닛 특징 : 소울코스트시 자신 속성 소울 +1 / 섀도우쉬프트 : 자신의 유지비1 영구히 제거. (최대 / 유지비가 하나 남을 때까지 사용할 수 있습니다.) / - 비용 : 자신 속성 2소울 / 섀도우오라 : 1턴간 리크리에이트 기술 부여. / - 비용 : 자신 속성 2소울
- 특수기술: 연속공격
- 현재 줄(검토 대상):
  - r1 | AP 1 감소후 x2 의 AP로 공격한다 | on_attack | AP ≥ 1 | ∅ | self | modify_stats | ap=-1 | this_attack | medium | 연속공격의 AP 1 감소 처리.
  - r2 | x2 의 AP로 공격한다 | on_attack | AP ≥ 1 | ∅ | self | set_attack_power | attack_power=AP×2 | this_attack | medium | 감소 후 AP의 2배를 공격력으로 사용.
  - r3 | 소울코스트시 자신 속성 소울 +1 | on_soul_cost | ∅ | ∅ | own_player | generate_soul | soul=자신속성;count=+1 | instant | medium | 2차 강화 유닛 특징.
  - r4 | 자신의 유지비1 영구히 제거 | activated | ∅ | 자신 속성 2소울 | self | modify_upkeep | upkeep=-1 | permanent | high | 최대 유지비가 하나 남을 때까지 사용 가능.
  - r5 | 1턴간 리크리에이트 기술 부여 | activated | ∅ | 자신 속성 2소울 | self | grant_skill | skill=리크리에이트 | n_turns:1 | high | 섀도우오라.

### X07801 | 브로큰노움 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 혼란공격 : AP1 이상으로 공격시 상대의 AP와 HP가 바뀐다. / ★ 2차 강화 유닛 특징 : 소울코스트시 자신 속성 소울 +1. / ★ 섀도우쉬프트 : 자신의 유지비1 영구히 제거(최대 유지비가 하나 남을 때까지 사용할 수 있습니다), - 비용 : 자신 속성 2소울. / ★ 섀도우오라 : 1턴간 어스푸쉬 기술 부여, - 비용 : 자신 속성 2소울. / ☆ 상성효과 : / 키레 → 브로큰노움N : AP/DP/HP+1, HC+1, 코인률+10%, / 브로큰노움N → 키레 : AP/DP/HP+1, C+1, / 랜드노움 → 브로큰노움N : AP/DP/HP+1, HC+1, 코인확률+10%, / 모래항아리 장착시 : AP/DP/HP+1, HC+1 / 고대화석 장착시 : AP/DP+2, HC+1. / ☆ 상성카드 : 키레, 랜드노움, 모래항아리, 고대화석. / ▶ 해당 유닛은 2차 강화 특징과 함께 섀도우쉬프트와 섀도우오라 능력을 가지고 있습니다.
- 특수기술: 혼란공격
- 현재 줄(검토 대상):
  - r1 | 상대의 AP와 HP가 바뀐다 | on_attack | AP ≥ 1 | ∅ | opponent | swap_stats | ap<->hp | n_turns:1 | high | 혼란공격.
  - r2 | 소울코스트시 자신 속성 소울 +1 | on_soul_cost | ∅ | ∅ | own_player | generate_soul | soul=자신속성;count=+1 | instant | medium | 2차 강화 특징.
  - r3 | 자신의 유지비1 영구히 제거 | activated | ∅ | 자신 속성 2소울 | self | modify_upkeep | upkeep=-1 | permanent | high | 최대 유지비 1까지.
  - r4 | 1턴간 어스푸쉬 기술 부여 | activated | ∅ | 자신 속성 2소울 | self | grant_skill | skill=어스푸쉬 | n_turns:1 | high | 섀도우오라.
  - r5 | 키레 → 브로큰노움N : AP/DP/HP+1 | passive | 상대 카드=키레 | ∅ | self | modify_stats | ap=+1;dp=+1;hp=+1 | while_on_field | medium | 상성효과.
  - r6 | 키레 → 브로큰노움N : AP/DP/HP+1, HC+1, | passive | 상대 카드=키레 | ∅ | self | modify_coin | hp_coin=+1 | while_on_field | medium | AC/DC/HC 보조 수치 원문 보존.; C/AC/DC/HC=코인 계열(사용자 확인 12-10)
  - r7 | 키레 → 브로큰노움N : AP/DP/HP+1, HC+1, 코인률+10% | passive | 상대 카드=키레 | ∅ | self | modify_coin | coin_rate=+10% | while_on_field | medium | 원문 표기 코인률.
  - r8 | 브로큰노움N → 키레 : AP/DP/HP+1 | passive | 상대 카드=키레 | ∅ | self | modify_stats | ap=+1;dp=+1;hp=+1 | while_on_field | medium | 상성효과 역방향.
  - r9 | 브로큰노움N → 키레 : AP/DP/HP+1, C+1, | passive | 상대 카드=키레 | ∅ | self | modify_coin | coin=+1 | while_on_field | medium | ∅
  - r10 | 랜드노움 → 브로큰노움N : AP/DP/HP+1 | passive | 상대 카드=랜드노움 | ∅ | self | modify_stats | ap=+1;dp=+1;hp=+1 | while_on_field | medium | ∅
  - r11 | 랜드노움 → 브로큰노움N : AP/DP/HP+1, HC+1, | passive | 상대 카드=랜드노움 | ∅ | self | modify_coin | hp_coin=+1 | while_on_field | medium | AC/DC/HC 보조 수치 원문 보존.; C/AC/DC/HC=코인 계열(사용자 확인 12-10)
  - r12 | 랜드노움 → 브로큰노움N : AP/DP/HP+1, HC+1, 코인확률+10% | passive | 상대 카드=랜드노움 | ∅ | self | modify_coin | coin_rate=+10% | while_on_field | medium | ∅
  - r13 | 모래항아리 장착시 : AP/DP/HP+1 | on_equip | 장착 아이템=모래항아리 | ∅ | equipped_unit | modify_stats | ap=+1;dp=+1;hp=+1 | while_equipped | high | ∅
  - r14 | 모래항아리 장착시 : AP/DP/HP+1, HC+1 | on_equip | 장착 아이템=모래항아리 | ∅ | equipped_unit | modify_coin | hp_coin=+1 | while_equipped | medium | AC/DC/HC 보조 수치 원문 보존.; C/AC/DC/HC=코인 계열(사용자 확인 12-10)
  - r15 | 고대화석 장착시 : AP/DP+2 | on_equip | 장착 아이템=고대화석 | ∅ | equipped_unit | modify_stats | ap=+2;dp=+2 | while_equipped | high | ∅
  - r16 | 고대화석 장착시 : AP/DP+2, HC+1. | on_equip | 장착 아이템=고대화석 | ∅ | equipped_unit | modify_coin | hp_coin=+1 | while_equipped | medium | AC/DC/HC 보조 수치 원문 보존.; C/AC/DC/HC=코인 계열(사용자 확인 12-10)

### X07802 | 밴디트걸 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 약탈공격 : AP 1이상으로 공격시, 자신과 상대의 코인 수 차이만큼 추가데미지. / ▶ 해당 유닛은 2차 강화 특징과 함께 섀도우쉬프트와 섀도우오라 능력을 가지고 있습니다. / 2차 강화 유닛 특징 : 소울코스트시 자신 속성 소울 +1 / 섀도우쉬프트 : 자신의 유지비1 영구히 제거. (최대 / 유지비가 하나 남을 때까지 사용할 수 있습니다.) / - 비용 : 자신 속성 2소울 / 섀도우오라 : 1턴간 어스푸쉬 기술 부여. / - 비용 : 자신 속성 2소울
- 특수기술: 약탈공격
- 현재 줄(검토 대상):
  - r1 | 자신과 상대의 코인 수 차이만큼 추가데미지 | on_attack | AP ≥ 1 | ∅ | opponent | add_bonus_damage | abs(자신의 코인 수-상대의 코인 수) | this_attack | high | X00410 사용자 확정: 코인 수 차이의 절댓값.
  - r2 | 소울코스트시 자신 속성 소울 +1 | on_soul_cost | ∅ | ∅ | own_player | generate_soul | soul=자신속성;count=+1 | instant | medium | 2차 강화 특징.
  - r3 | 자신의 유지비1 영구히 제거 | activated | ∅ | 자신 속성 2소울 | self | modify_upkeep | upkeep=-1 | permanent | high | 최대 유지비 1까지.
  - r4 | 1턴간 어스푸쉬 기술 부여 | activated | ∅ | 자신 속성 2소울 | self | grant_skill | skill=어스푸쉬 | n_turns:1 | high | 섀도우오라.

### X07803 | 홀리그리핀 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 솔버스트 : 준비턴에 남은 무소울만큼 자신의 AP에 더하여 공격한다. / ▶ 해당 유닛은 2차 강화 특징과 함께 섀도우쉬프트와 섀도우오라 능력을 가지고 있습니다. / 2차 강화 유닛 특징 : 소울코스트시 자신 속성 소울 +1 / 섀도우쉬프트 : 자신의 유지비1 영구히 제거. (최대 / 유지비가 하나 남을 때까지 사용할 수 있습니다.) / - 비용 : 자신 속성 2소울 / 섀도우오라 : 1턴간 행운 훔치기 기술 부여. / - 비용 : 자신 속성 1소울
- 특수기술: 솔버스트
- 현재 줄(검토 대상):
  - r1 | 준비턴에 남은 무소울만큼 자신의 AP에 더하여 공격한다 | on_attack | 준비턴 잔여 무소울 | ∅ | self | set_attack_power | attack_power=AP+준비턴 잔여 무소울 | this_attack | medium | 솔버스트. 공격에 사용하는 AP 산식으로 분류.
  - r2 | 소울코스트시 자신 속성 소울 +1 | on_soul_cost | ∅ | ∅ | own_player | generate_soul | soul=자신속성;count=+1 | instant | medium | 2차 강화 특징.
  - r3 | 자신의 유지비1 영구히 제거 | activated | ∅ | 자신 속성 2소울 | self | modify_upkeep | upkeep=-1 | permanent | high | 최대 유지비 1까지.
  - r4 | 1턴간 행운 훔치기 기술 부여 | activated | ∅ | 자신 속성 1소울 | self | grant_skill | skill=행운훔치기 | n_turns:1 | high | 섀도우오라.

### X07804 | 태양의정령 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 솔생성 : AP1 이상으로 공격시 자신의 속성 소울 1개를 다음턴에 추가한다. / ▶ 해당 유닛은 2차 강화 특징과 함께 섀도우쉬프트와 섀도우오라 능력을 가지고 있습니다. / ★ 2차 강화 유닛 특징 : 소울코스트시 자신 속성 소울 +1. / ★ 섀도우쉬프트 : 자신의 유지비1 영구히 제거(최대 유지비가 하나 남을 때까지 사용할 수 있습니다), - 비용 : 자신 속성 2소울. / ★ 섀도우오라 : 1턴간 행운 훔치기 기술 부여, - 비용 : 자신 속성 1소울. / ☆ 상성효과 : / 니뮤 → 태양의정령N : AP/HP+2, HC+2, / 태양의정령N → 니뮤 : AP/HP+2, AC+2, / 구름의정령 → 태양의정령N : AP/DP/HP+1, C+1, / 태양신의방패 장착시 : AP/HP+2, HC+2, / 민스트럴박스 장착시 : AP+4, HC+1. / ☆ 상성카드 : 니뮤, 구름의정령, 태양신의방패, 민스트럴박스.
- 특수기술: 솔생성
- 현재 줄(검토 대상):
  - r1 | 자신의 속성 소울 1개를 다음턴에 추가한다 | on_attack | AP ≥ 1 | ∅ | own_player | generate_soul | next_turn_soul=자신속성;count=+1 | instant | high | 솔생성.
  - r2 | 소울코스트시 자신 속성 소울 +1 | on_soul_cost | ∅ | ∅ | own_player | generate_soul | soul=자신속성;count=+1 | instant | medium | 2차 강화 특징.
  - r3 | 자신의 유지비1 영구히 제거 | activated | ∅ | 자신 속성 2소울 | self | modify_upkeep | upkeep=-1 | permanent | high | 최대 유지비 1까지.
  - r4 | 1턴간 행운 훔치기 기술 부여 | activated | ∅ | 자신 속성 1소울 | self | grant_skill | skill=행운훔치기 | n_turns:1 | high | 섀도우오라.
  - r5 | 니뮤 → 태양의정령N : AP/HP+2 | passive | 상대 카드=니뮤 | ∅ | self | modify_stats | ap=+2;hp=+2 | while_on_field | medium | ∅
  - r6 | 니뮤 → 태양의정령N : AP/HP+2, HC+2, | passive | 상대 카드=니뮤 | ∅ | self | modify_coin | hp_coin=+2 | while_on_field | medium | AC/DC/HC 보조 수치 원문 보존.; C/AC/DC/HC=코인 계열(사용자 확인 12-10)
  - r7 | 태양의정령N → 니뮤 : AP/HP+2 | passive | 상대 카드=니뮤 | ∅ | self | modify_stats | ap=+2;hp=+2 | while_on_field | medium | 상성효과 역방향.
  - r8 | 태양의정령N → 니뮤 : AP/HP+2, AC+2, | passive | 상대 카드=니뮤 | ∅ | self | modify_coin | ap_coin=+2 | while_on_field | medium | AC/DC/HC 보조 수치 원문 보존.; C/AC/DC/HC=코인 계열(사용자 확인 12-10)
  - r9 | 구름의정령 → 태양의정령N : AP/DP/HP+1 | passive | 상대 카드=구름의정령 | ∅ | self | modify_stats | ap=+1;dp=+1;hp=+1 | while_on_field | medium | ∅
  - r10 | 구름의정령 → 태양의정령N : AP/DP/HP+1, C+1, | passive | 상대 카드=구름의정령 | ∅ | self | modify_coin | coin=+1 | while_on_field | medium | ∅
  - r11 | 태양신의방패 장착시 : AP/HP+2 | on_equip | 장착 아이템=태양신의방패 | ∅ | equipped_unit | modify_stats | ap=+2;hp=+2 | while_equipped | high | ∅
  - r12 | 태양신의방패 장착시 : AP/HP+2, HC+2, | on_equip | 장착 아이템=태양신의방패 | ∅ | equipped_unit | modify_coin | hp_coin=+2 | while_equipped | medium | AC/DC/HC 보조 수치 원문 보존.; C/AC/DC/HC=코인 계열(사용자 확인 12-10)
  - r13 | 민스트럴박스 장착시 : AP+4 | on_equip | 장착 아이템=민스트럴박스 | ∅ | equipped_unit | modify_stats | ap=+4 | while_equipped | high | ∅
  - r14 | 민스트럴박스 장착시 : AP+4, HC+1. | on_equip | 장착 아이템=민스트럴박스 | ∅ | equipped_unit | modify_coin | hp_coin=+1 | while_equipped | medium | AC/DC/HC 보조 수치 원문 보존.; C/AC/DC/HC=코인 계열(사용자 확인 12-10)

### X07805 | 로튼좀비 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: ★ 섀도우쉬프트 : 장착 아이템 삭제 후 삭제된 아이템 레벨의 절반(올림) 만큼 영구히 공체 증가, - 비용 : 자신 속성 2소울. / ★ 섀도우오라 : 자신을 제외하고 상태가 없는 아군 필드유닛1에게 어딕션 상태 1턴간 부여, - 비용 : 자신 속성 3소울. / ☆ 상성효과 : / 로튼좀비N → 억척스런좀비N: AP/HP+1, C-1, / 억척스런좀비N → 로튼좀비N : AP/DP/HP+1, / 로튼콥스아이 장착시 : AP+2, HP+1. / ☆ 상성카드 : 억척스런좀비N, 로튼콥스아이. / ▶ 만능능력 : 3차 강화 카드는 만능능력 유닛입니다. / ▶ 아이템 착용에 있어서 제한이 전혀 없는 특징을 갖고 있는 유닛입니다. / ▶ 3차 강화 카드는 자기 레벨 미만의 아이템을 장착할 때 소울을 지불하지 않습니다.
- 특수기술: 일반공격
- 현재 줄(검토 대상):
  - r1 | 장착 아이템 삭제 후 | activated | ∅ | 자신 속성 2소울 | equipped_unit | other | remove_equipped_items | permanent | low | 장착 아이템 제거를 직접 나타내는 전용 operation이 없어 other로 보류.
  - r2 | 삭제된 아이템 레벨의 절반(올림) 만큼 영구히 공체 증가 | activated | ∅ | 자신 속성 2소울 | self | modify_stats | ap=+(삭제된 아이템 레벨/2, 올림);hp=+(삭제된 아이템 레벨/2, 올림) | permanent | medium | 삭제한 아이템 레벨의 절반을 올림하여 AP와 HP에 영구 가산.
  - r3 | 자신을 제외하고 상태가 없는 아군 필드유닛1에게 어딕션 상태 1턴간 부여 | activated | 자신 제외;상태 없음 | 자신 속성 3소울 | ally_field_unit_1 | apply_status | status=어딕션 | n_turns:1 | high | 섀도우오라.
  - r4 | 로튼좀비N → 억척스런좀비N: AP/HP+1 | passive | 상대 카드=억척스런좀비N | ∅ | self | modify_stats | ap=+1;hp=+1 | while_on_field | medium | ∅
  - r5 | 로튼좀비N → 억척스런좀비N: AP/HP+1, C-1, | passive | 상대 카드=억척스런좀비N | ∅ | self | modify_coin | coin=-1 | while_on_field | medium | ∅
  - r6 | 억척스런좀비N → 로튼좀비N : AP/DP/HP+1 | passive | 상대 카드=억척스런좀비N | ∅ | self | modify_stats | ap=+1;dp=+1;hp=+1 | while_on_field | medium | 상성효과 역방향.
  - r7 | 로튼콥스아이 장착시 : AP+2, HP+1 | on_equip | 장착 아이템=로튼콥스아이 | ∅ | equipped_unit | modify_stats | ap=+2;hp=+1 | while_equipped | high | ∅
  - r8 | 3차 강화 카드는 만능능력 유닛입니다 | passive | ∅ | ∅ | self | equip_rule | ability=만능능력 | while_on_field | medium | 3차 강화 유닛의 만능능력.
  - r9 | 아이템 착용에 있어서 제한이 전혀 없는 특징 | passive | ∅ | ∅ | self | equip_rule | item_restrictions=none | while_on_field | high | ∅
  - r10 | 자기 레벨 미만의 아이템을 장착할 때 소울을 지불하지 않습니다 | passive | 아이템 레벨 < 자신 레벨 | ∅ | self | equip_rule | soul_cost=0 | while_on_field | high | ∅

### X07806 | 오버로드렌더 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 방어이용 : AP1 이상으로 공격시 상대의 DP를 자신의 AP에 더해 HP를 직접 공격한다. / ★ 섀도우쉬프트 : 장착 아이템 삭제 후 삭제된 아이템 레벨의 절반(올림) 만큼 영구히 공체 증가, - 비용 : 자신 속성 2소울. / ★ 섀도우오라 : 자신을 제외하고 상태가 없는 아군 필드유닛1에게 중급분노 상태 1턴간 부여, - 비용 : 자신 속성 2소울. / ☆ 상성효과 : / 하피N → 오버로드렌더N : AP/HP+1, C+1, / 오버로드렌더N → 하피N : AP/HP+1, DC-2, / 파이어캔들 장착시 : AP+1, HP+2. / ☆ 상성카드 : 하피N, 파이어캔들. / ▶ 만능능력 : 3차 강화 카드는 만능능력 유닛입니다. / ▶ 아이템 착용에 있어서 제한이 전혀 없는 특징을 갖고 있는 유닛입니다. / ▶ 3차 강화 카드는 자기 레벨 미만의 아이템을 장착할 때 소울을 지불하지 않습니다.
- 특수기술: 방어이용
- 현재 줄(검토 대상):
  - r1 | 상대의 DP를 자신의 AP에 더해 HP를 직접 공격한다 | on_attack | AP ≥ 1 | ∅ | self | set_attack_power | attack_power=AP+상대DP | this_attack | high | 방어이용.
  - r2 | HP를 직접 공격한다 | on_attack | AP ≥ 1 | ∅ | opponent | ignore_dp | ∅ | this_attack | high | 상대 DP를 무시하고 HP를 직접 공격.
  - r3 | 장착 아이템 삭제 후 | activated | ∅ | 자신 속성 2소울 | equipped_unit | other | remove_equipped_items | permanent | low | 장착 아이템 제거를 직접 나타내는 전용 operation이 없어 other로 보류.
  - r4 | 삭제된 아이템 레벨의 절반(올림) 만큼 영구히 공체 증가 | activated | ∅ | 자신 속성 2소울 | self | modify_stats | ap=+(삭제된 아이템 레벨/2, 올림);hp=+(삭제된 아이템 레벨/2, 올림) | permanent | medium | 삭제한 아이템 레벨의 절반을 올림하여 AP와 HP에 영구 가산.
  - r5 | 자신을 제외하고 상태가 없는 아군 필드유닛1에게 중급분노 상태 1턴간 부여 | activated | 자신 제외;상태 없음 | 자신 속성 2소울 | ally_field_unit_1 | apply_status | status=중급분노 | n_turns:1 | high | 섀도우오라.
  - r6 | 하피N → 오버로드렌더N : AP/HP+1 | passive | 상대 카드=하피N | ∅ | self | modify_stats | ap=+1;hp=+1 | while_on_field | medium | ∅
  - r7 | 하피N → 오버로드렌더N : AP/HP+1, C+1, | passive | 상대 카드=하피N | ∅ | self | modify_coin | coin=+1 | while_on_field | medium | ∅
  - r8 | 오버로드렌더N → 하피N : AP/HP+1 | passive | 상대 카드=하피N | ∅ | self | modify_stats | ap=+1;hp=+1 | while_on_field | medium | 상성효과 역방향.
  - r9 | 오버로드렌더N → 하피N : AP/HP+1, DC-2, | passive | 상대 카드=하피N | ∅ | self | modify_coin | dp_coin=-2 | while_on_field | medium | AC/DC/HC 보조 수치 원문 보존.; C/AC/DC/HC=코인 계열(사용자 확인 12-10)
  - r10 | 파이어캔들 장착시 : AP+1, HP+2 | on_equip | 장착 아이템=파이어캔들 | ∅ | equipped_unit | modify_stats | ap=+1;hp=+2 | while_equipped | high | ∅
