# REVIEW_116 — 효과 30개 재검수 (X07193 ~ X07231, 종류: 유닛)

이 작업은 **이미 만들어진 효과 표를 원문과 다시 대조해 틀린 곳을 찾는 일**이다. 새로 분류하는 일이 아니다. 이전 맥락은 없다고 생각하고 아래 순서를 **번호대로** 따른다.

## 순서
1. **`data/effects/review/REVIEW_RULES.md`를 끝까지 읽는다.** 판정 기준·오류 유형·출력 형식이 거기 있다. (읽지 않고 시작하면 결과를 쓸 수 없다.)
2. **`data/effects/orders/LITE_RULES.md`를 끝까지 읽는다.** 허용 값(trigger/target/operation/duration)과 확정 규칙이 거기 있다.
3. 이 파일 아래의 ID 블록을 **위에서부터 하나씩** 읽는다. 블록마다 REVIEW_RULES 3장의 순서(원문 조각 나누기 → 조각마다 대응 줄 찾기 → 줄 점검 → 판정)를 **실제로 수행**한다. 코드·키워드 검색으로 자동 판정하지 않는다.
4. ID마다 판정 한 줄을 `data/effects/review/results/REVIEW_116_verdict.csv`에 쓴다 (OK / FIX / ASK).
5. FIX인 ID는 **그 ID의 줄 전체를 고친 버전**으로 `data/effects/review/results/REVIEW_116_fixrows.csv`에 쓴다 (12열 표준 형식, REVIEW_RULES 6장).
6. 제출 전에 REVIEW_RULES 8장의 자체 점검을 한다.
7. `data/effects/PROGRESS.md` 맨 아래에 한 줄 추가하고, 작업 브랜치 `chatgpt-workspace`에만 저장한다(`main`은 읽기 전용). 그다음 **멈추고** 보고한다. 다음 주문서는 사용자가 지시할 때만 시작한다.

- 결과 파일 1: `data/effects/review/results/REVIEW_116_verdict.csv`
- 결과 파일 2: `data/effects/review/results/REVIEW_116_fixrows.csv` (FIX가 하나도 없으면 헤더만 있는 파일)
- 보고 형식(한 줄): `REVIEW_116 완료. ID 30/30, OK a / FIX b / ASK c, 불확실: X0….`
- 이 파일에 있는 ID만 다룬다. 다른 ID·다른 파일의 내용을 가져와 섞지 않는다.

## 줄 표기법
현재 줄은 `r번호 | source_span | trigger | condition | cost | target | operation | value | duration | confidence | note` 순서다. `∅`는 빈칸이다. 원문의 `/`는 카드 위 줄바꿈 자리이므로 문장을 이어서 읽는다.

---

### X07193 | 이마딘하젤 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 예측공격 / AP 1이상 공격시, 자신의 AP와 적 AP의 홀짝이 같으면 해당 적 유닛 AP=0 / 해당 시크릿카드는 최초 소환시 응축상태를 3턴간 부여되어 소환됩니다. / 응축상태 : 소울코스트시 자신의 유지비 1개를 유소울로 바꾼다(즉 매턴 유지비가 1씩 줄어듭니다)
- 특수기술: 예측공격
- 현재 줄(검토 대상):
  - r1 | 자신의 AP와 적 AP의 홀짝이 같으면 해당 적 유닛 AP=0 | on_attack | AP ≥ 1; 자신의 AP와 적 AP의 홀짝 동일 | ∅ | opponent | set_stats | ap=0 | this_attack | high | 예측공격
  - r2 | 최초 소환시 응축상태를 3턴간 부여되어 소환됩니다 | on_summon | ∅ | ∅ | self | apply_status | status=응축 | n_turns:3 | high | 시크릿카드 공통 응축상태
  - r3 | 소울코스트시 자신의 유지비 1개를 유소울로 바꾼다 | on_soul_cost | 응축상태 | ∅ | self | convert_soul | 유지비 1개를 유소울로 변환 | n_turns:3 | medium | 응축상태 설명

### X07194 | 라토스텐 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 솔버스트 / 준비턴에 남은 무소울만큼 자신의 AP에 더하여 공격한다. / 해당 시크릿카드는 최초 소환시 응축상태를 3턴간 부여되어 소환됩니다. / 응축상태 : 소울코스트시 자신의 유지비 1개를 유소울로 바꾼다(즉 매턴 유지비가 1씩 줄어듭니다)
- 특수기술: 솔버스트
- 현재 줄(검토 대상):
  - r1 | 준비턴에 남은 무소울만큼 자신의 AP에 더하여 공격한다 | on_attack | 준비턴 | ∅ | self | set_attack_power | AP+남은 무소울 | this_attack | high | 솔버스트
  - r2 | 최초 소환시 응축상태를 3턴간 부여되어 소환됩니다 | on_summon | ∅ | ∅ | self | apply_status | status=응축 | n_turns:3 | high | 시크릿카드 공통 응축상태
  - r3 | 소울코스트시 자신의 유지비 1개를 유소울로 바꾼다 | on_soul_cost | 응축상태 | ∅ | self | convert_soul | 유지비 1개를 유소울로 변환 | n_turns:3 | medium | 응축상태 설명

### X07198 | 숲의지도자 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: ▶ 수집랭킹 등록시 구매 가능 ◆ 수집랭킹 도움말 / 야수지배 / 적 1파괴시, 적 필드 야수 유닛 전체 AP/DP=*0 / 수집랭커 유니크는 수집랭커 1레벨 이상의 유저분만 구매가 가능합니다. 수집랭커에 대해서는 통합검색에서 "수집 랭킹 시스템"으로 검색해 보세요.
- 특수기술: 야수지배
- 현재 줄(검토 대상):
  - r1 | 적 1파괴시, 적 필드 야수 유닛 전체 AP/DP=*0 | on_kill | 적 1 파괴시; 대상은 적 필드 야수 유닛 | ∅ | all_enemies | set_symbol | ap=*0;dp=*0 | n_turns:1 | low | 야수지배; *=0 기호 해석 및 수치 고정 방식은 미확정, 원문 표현 보존; 기간정리1210:Q1

### X07199 | 로켓울티 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: ▶ 수집랭킹 등록시 구매 가능 ◆ 수집랭킹 도움말 / 울티밋플러그 : 적1 파괴시, 자신과 아이템을 장착하지 않은 아군 핸드 유닛 1 에게 울티밋매터를 장착. / ★ 울티밋매터 : ●● 기술봉쇄/파워트렌스, +1/0/+1 +5%. / ★ 기술봉쇄 : AP 1 이상으로 공격시 상대의 특수기술이 일반기술로 바뀐다. / ★ 파워트렌스 : 자신 파괴시, 아군 필드 행동가능 다음 금속유닛 1에게 울티밋매터 장착. / 수집랭커 유니크는 수집랭커 1레벨 이상의 유저분만 구매가 가능합니다. 수집랭커에 대해서는 통합검색에서 "수집 랭킹 시스템"으로 검색해 보세요.
- 특수기술: 울티밋플러그/기술봉쇄
- 현재 줄(검토 대상):
  - r1 | 적1 파괴시, 자신과 | on_kill | 적 1 파괴시; 아군 핸드 유닛은 아이템 미장착 | ∅ | self | equip_card | card=울티밋매터 | instant | medium | 울티밋플러그; 자신 및 조건을 만족하는 아군 핸드 유닛 1 대상
  - r2 | 아이템을 장착하지 않은 아군 핸드 유닛 1 에게 울티밋매터를 장착 | on_kill | 적 1 파괴시; 아군 핸드 유닛은 아이템 미장착 | ∅ | ally_hand_unit_one | equip_card | card=울티밋매터 | instant | medium | 울티밋플러그
  - r3 | +1/0/+1 | passive | ∅ | ●● | equipped_unit | modify_stats | ap=+1;dp=0;hp=+1 | while_equipped | low | 울티밋매터 수치줄; +5%의 종류 및 ●● 의미 미확정
  - r4 | +5% | passive | ∅ | ∅ | equipped_unit | other | value=+5% | while_equipped | low | 울티밋매터 부가 퍼센트의 종류 미확정
  - r5 | 기술봉쇄 : AP 1 이상으로 공격시 상대의 특수기술이 일반기술로 바뀐다 | on_attack | AP ≥ 1 | ∅ | opponent | replace_skill | special_skill=일반기술 | this_attack | medium | 울티밋매터에 포함된 기술봉쇄
  - r6 | 자신 파괴시, 아군 필드 행동가능 다음 금속유닛 1에게 울티밋매터 장착 | on_destroy | 자신 파괴시; 대상은 행동가능 금속 유닛 | ∅ | next_ally_field_unit | equip_card | card=울티밋매터 | instant | medium | 파워트렌스; 다음 금속 유닛

### X07201 | 빛과바람 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: ▶ 수집랭킹 등록시 구매 가능 ◆ 수집랭킹 도움말 / 소울트렌스 : AP 1 이상으로 공격시, 상대 유닛의 무소울 수만큼 AP를 더해서 공격. / 빛과바람은 소환될 때 소울프레이 상태를 2턴간 부여하여 소환됩니다. / 소울프레이 상태 : 이전 턴 아군 남은 빛소울만큼 공체 증가(최대 3). / 수집랭커 유니크는 수집랭커 1레벨 이상의 유저분만 구매가 가능합니다. 수집랭커에 대해서는 통합검색에서 "수집 랭킹 시스템"으로 검색해 보세요.
- 특수기술: 소울트렌스
- 현재 줄(검토 대상):
  - r1 | AP 1 이상으로 공격시, 상대 유닛의 무소울 수만큼 AP를 더해서 공격 | on_attack | AP ≥ 1 | ∅ | self | set_attack_power | AP+상대 유닛 무소울 수 | this_attack | high | 소울트렌스
  - r2 | 빛과바람은 소환될 때 소울프레이 상태를 2턴간 부여하여 소환됩니다 | on_summon | ∅ | ∅ | self | apply_status | status=소울프레이 | n_turns:2 | high | 상태 규칙: 이전 턴 아군 남은 빛소울만큼 AP/HP 증가, 최대 3
  - r3 | 이전 턴 아군 남은 빛소울만큼 공체 증가(최대 3) | on_status_start | 소울프레이 상태; 이전 턴 남은 빛소울 | ∅ | self | modify_stats | ap=+(남은 빛소울 수);hp=+(남은 빛소울 수);max=3 | n_turns:2 | medium | 소울프레이 상태 설명; 공체는 AP/HP

### X07203 | 위스퍼링엘프 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 약화공격 : AP1 이상으로 공격시 상대는 AP-1 , DP-1. / ☆ 상성효과 : / 위스퍼링엘프 → 숲의이단아 : DP/HP+1, AC-2, / 숲의이단아 → 위스퍼링엘프 : AP+1, HP+2. / ☆ 상성카드 : 숲의이단아.
- 특수기술: 약화공격
- 현재 줄(검토 대상):
  - r1 | AP1 이상으로 공격시 상대는 AP-1 , DP-1 | on_attack | AP ≥ 1 | ∅ | opponent | modify_stats | ap=-1;dp=-1 | this_attack | high | 약화공격
  - r2 | DP/HP+1 | passive | ∅ | ∅ | opponent | modify_stats | dp=+1;hp=+1 | while_on_field | medium | 위스퍼링엘프 → 숲의이단아
  - r3 | AC-2 | passive | ∅ | ∅ | opponent | modify_coin | ap_coin=-2 | while_on_field | medium | 위스퍼링엘프 → 숲의이단아; AC 엔진 의미 미확정; C/AC/DC/HC=코인 계열(사용자 확인 12-10)
  - r4 | AP+1 | passive | ∅ | ∅ | self | modify_stats | ap=+1 | while_on_field | medium | 숲의이단아 → 위스퍼링엘프
  - r5 | HP+2 | passive | ∅ | ∅ | self | modify_stats | hp=+2 | while_on_field | medium | 숲의이단아 → 위스퍼링엘프

### X07204 | 아모이 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 노화공격 : AP1 이상으로 공격시 상대의 AP-2. / ☆ 상성효과 : / 아모이 → 왕가의조언자 : DP/HP+1, HC-2, / 왕가의조언자 → 아모이 : AP+2, C+1. / ☆ 상성카드 : 왕가의조언자.
- 특수기술: 노화공격
- 현재 줄(검토 대상):
  - r1 | AP1 이상으로 공격시 상대의 AP-2 | on_attack | AP ≥ 1 | ∅ | opponent | modify_stats | ap=-2 | this_attack | high | 노화공격
  - r2 | DP/HP+1 | passive | ∅ | ∅ | opponent | modify_stats | dp=+1;hp=+1 | while_on_field | medium | 아모이 → 왕가의조언자
  - r3 | HC-2 | passive | ∅ | ∅ | opponent | modify_coin | hp_coin=-2 | while_on_field | medium | 아모이 → 왕가의조언자; HC 엔진 의미 미확정; C/AC/DC/HC=코인 계열(사용자 확인 12-10)
  - r4 | AP+2 | passive | ∅ | ∅ | self | modify_stats | ap=+2 | while_on_field | medium | 왕가의조언자 → 아모이
  - r5 | C+1 | passive | ∅ | ∅ | self | modify_coin | coin=+1 | while_on_field | medium | 왕가의조언자 → 아모이; C 엔진 의미 미확정; C/AC/DC/HC=코인 계열(사용자 확인 12-10)

### X07205 | 랑부이에 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 순화능력 : AP1 이상으로 공격시 상대 AP가 5 이상이면 공격 후 상대 AP/DP=0. / ☆ 상성효과 : 레이디비앙카에게 AP+1, HP+2, 5% 효과를 주고, 레이디비앙카로부터 AP+3효과를 받습니다. / ☆ 상성유닛 : 레이디비앙카.
- 특수기술: 순화능력
- 현재 줄(검토 대상):
  - r1 | AP1 이상으로 공격시 상대 AP가 5 이상이면 공격 후 상대 AP/DP=0 | on_attack | AP ≥ 1; 상대 AP ≥ 5; 공격 후 | ∅ | opponent | set_stats | ap=0;dp=0 | n_turns:1 | high | 순화능력
  - r2 | 레이디비앙카에게 AP+1, HP+2 | passive | ∅ | ∅ | opponent | modify_stats | ap=+1;hp=+2 | while_on_field | medium | 랑부이에 → 레이디비앙카
  - r3 | 5% 효과를 주고 | passive | ∅ | ∅ | opponent | other | value=5% | while_on_field | low | 상성 부가 퍼센트 효과 종류 미확정
  - r4 | 레이디비앙카로부터 AP+3효과를 받습니다 | passive | ∅ | ∅ | self | modify_stats | ap=+3 | while_on_field | medium | 레이디비앙카 → 랑부이에

### X07206 | 마리프 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 방어이용 : AP1 이상으로 공격시 상대의 DP를 자신의 AP에 더해 HP를 직접 공격한다. / ☆ 상성효과 : 마리프 → 장학생안젤라 : AP+3, HP+1, AC+1. / ☆ 상성카드 : 장학생안젤라.
- 특수기술: 방어이용
- 현재 줄(검토 대상):
  - r1 | 상대의 DP를 자신의 AP에 더해 | on_attack | AP ≥ 1 | ∅ | self | set_attack_power | AP+상대DP | this_attack | high | 방어이용
  - r2 | HP를 직접 공격한다 | on_attack | AP ≥ 1 | ∅ | opponent | ignore_dp | ∅ | this_attack | high | 방어이용
  - r3 | AP+3 | passive | ∅ | ∅ | opponent | modify_stats | ap=+3 | while_on_field | medium | 마리프 → 장학생안젤라
  - r4 | HP+1 | passive | ∅ | ∅ | opponent | modify_stats | hp=+1 | while_on_field | medium | 마리프 → 장학생안젤라
  - r5 | AC+1 | passive | ∅ | ∅ | opponent | modify_coin | ap_coin=+1 | while_on_field | medium | 상성 부가 AC 의미 미확정; C/AC/DC/HC=코인 계열(사용자 확인 12-10)

### X07207 | 노스페라투 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 강한흡혈공격 / AP 1이상 공격시, DP도 깎으며 상대에게 준 DP, HP 데미지 합의 50%를(올림) 자신의 HP에 더한다.
- 특수기술: 강한흡혈
- 현재 줄(검토 대상):
  - r1 | AP 1이상 공격시, DP도 깎으며 상대에게 준 DP, HP 데미지 합의 50%를(올림) 자신의 HP에 더한다 | on_attack | AP ≥ 1; 공격 후 | ∅ | self | modify_stats | hp=+(준 DP·HP 데미지 합x50%, 올림) | this_attack | medium | 강한흡혈공격; 상대 DP도 감소시키는 동작을 별도 행으로 분리 필요
  - r2 | DP도 깎으며 | on_attack | AP ≥ 1 | ∅ | opponent | pierce_dp | ∅ | this_attack | medium | 강한흡혈공격; DP와 HP에 피해

### X07208 | 트랫샤그누트 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 강한화염공격 / AP 1 이상 공격시, 상대는 AP/HP-1, DP-2. / ▶ 상성효과 : 트랫샤그누트 ->모아지쿠이 : HP +2, DC-1
- 특수기술: 강한화염/화염공격
- 현재 줄(검토 대상):
  - r1 | AP 1 이상 공격시, 상대는 AP/HP-1, DP-2 | on_attack | AP ≥ 1 | ∅ | opponent | modify_stats | ap=-1;dp=-2;hp=-1 | this_attack | high | 강한화염공격
  - r2 | HP +2 | passive | ∅ | ∅ | opponent | modify_stats | hp=+2 | while_on_field | medium | 트랫샤그누트 → 모아지쿠이
  - r3 | DC-1 | passive | ∅ | ∅ | opponent | modify_coin | dp_coin=-1 | while_on_field | medium | 상성 부가 DC 의미 미확정; C/AC/DC/HC=코인 계열(사용자 확인 12-10)

### X07212 | 에메스 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 강한돌진공격 / 상대를 공격시 자신의 AP에 DPX2를 더해 공격한다.(추가공격데미지) / ▶ 상성효과 : 에메스 -> 데브데네 : HP+2, +10%
- 특수기술: 강한돌진/돌진공격
- 현재 줄(검토 대상):
  - r1 | 자신의 AP에 DPX2를 더해 공격한다 | on_attack | 상대를 공격시 | ∅ | self | set_attack_power | AP+(상대DPx2) | this_attack | high | 강한돌진공격; 추가 공격 데미지로 명시
  - r2 | HP+2 | passive | ∅ | ∅ | opponent | modify_stats | hp=+2 | while_on_field | medium | 에메스 → 데브데네
  - r3 | +10% | passive | ∅ | ∅ | opponent | other | value=+10% | while_on_field | low | 상성 부가 퍼센트 효과 종류 미확정

### X07214 | 말렉의마녀 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 노화공격 : AP1 이상으로 공격시 상대의 AP-2. / ☆ 상성카드 : 데스위치, 포이즌위치, 마녀주술단지,좀비의피 / ☆ 상성효과 : / 데스위치 → 말렉의마녀 : AP+1, HP+2, 5%, / 말렉의마녀 → 데스위치 : AP/DP/HP+1, / 포이즌위치 → 말렉의마녀 : AP/HP+2, 10%, / 마녀주술단지 장착시 : AP/HP+2, / 좀비의피 장착시 : AP/HP+2. / 1차 강화 유닛 특징 / 1차 강화 카드는 핸드에서 소각장으로 버릴 경우 사용가능한 무소울 1을 생성합니다.
- 특수기술: 노화공격
- 현재 줄(검토 대상):
  - r1 | AP1 이상으로 공격시 상대의 AP-2 | on_attack | AP ≥ 1 | ∅ | opponent | modify_stats | ap=-2 | this_attack | high | 노화공격
  - r2 | AP+1 | passive | ∅ | ∅ | opponent | modify_stats | ap=+1 | while_on_field | medium | 데스위치 → 말렉의마녀
  - r3 | HP+2 | passive | ∅ | ∅ | opponent | modify_stats | hp=+2 | while_on_field | medium | 데스위치 → 말렉의마녀
  - r4 | 5% | passive | ∅ | ∅ | opponent | other | value=5% | while_on_field | low | 상성 부가 퍼센트 종류 미확정
  - r5 | AP/DP/HP+1 | passive | ∅ | ∅ | self | modify_stats | ap=+1;dp=+1;hp=+1 | while_on_field | medium | 말렉의마녀 → 데스위치
  - r6 | AP/HP+2 | passive | ∅ | ∅ | opponent | modify_stats | ap=+2;hp=+2 | while_on_field | medium | 포이즌위치 → 말렉의마녀
  - r7 | 10% | passive | ∅ | ∅ | opponent | other | value=10% | while_on_field | low | 상성 부가 퍼센트 종류 미확정
  - r8 | 마녀주술단지 장착시 : AP/HP+2 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+2;hp=+2 | while_equipped | medium | 마녀주술단지 장착 효과
  - r9 | 좀비의피 장착시 : AP/HP+2 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+2;hp=+2 | while_equipped | medium | 좀비의피 장착 효과
  - r10 | 핸드에서 소각장으로 버릴 경우 사용가능한 무소울 1을 생성합니다 | on_discard | 1차 강화 카드 | ∅ | own_player | generate_soul | soul=무소울;count=1;usable=true | instant | high | 1차 강화 유닛 공통 특징

### X07215 | 계약의복수자 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 광분공격 : 공격시 자신의 HP=1, 감소한 HP가 AP에 더해진다(추가데미지). / ☆ 상성효과 : / 라둔백작 → 계약의복수자 : AP/HP+2, +10%, / 계약의복수자 → 라둔백작 : AP+3, / 퍼슈어 → 계약의복수자 : AP/HP+2, +10%, / 레바테인 장착시 : AP+3, HP+2, / 데블소드 장착시 : AP/HP+2. / ☆ 상성카드 : 라둔백작, 퍼슈어, 레바테인, 데블소드. / 1차 강화 유닛 특징 / 1차 강화 카드는 핸드에서 소각장으로 버릴 경우 사용가능한 무소울 1을 생성합니다.
- 특수기술: 광분공격/레바테인
- 현재 줄(검토 대상):
  - r1 | 공격시 자신의 HP=1 | on_attack | ∅ | ∅ | self | set_stats | hp=1 | this_attack | high | 광분공격
  - r2 | 감소한 HP가 AP에 더해진다(추가데미지) | on_attack | ∅ | ∅ | opponent | add_bonus_damage | value=감소한 HP | this_attack | high | 광분공격; HP 감소량만큼 추가 데미지
  - r3 | 라둔백작 → 계약의복수자 : AP/HP+2 | passive | ∅ | ∅ | opponent | modify_stats | ap=+2;hp=+2 | while_on_field | medium | 라둔백작 → 계약의복수자
  - r4 | 라둔백작 → 계약의복수자 : AP/HP+2, +10% | passive | ∅ | ∅ | opponent | other | value=+10% | while_on_field | low | 상성 부가 퍼센트 종류 미확정
  - r5 | AP+3 | passive | ∅ | ∅ | self | modify_stats | ap=+3 | while_on_field | medium | 계약의복수자 → 라둔백작
  - r6 | 퍼슈어 → 계약의복수자 : AP/HP+2 | passive | ∅ | ∅ | opponent | modify_stats | ap=+2;hp=+2 | while_on_field | medium | 퍼슈어 → 계약의복수자
  - r7 | 퍼슈어 → 계약의복수자 : AP/HP+2, +10% | passive | ∅ | ∅ | opponent | other | value=+10% | while_on_field | low | 상성 부가 퍼센트 종류 미확정
  - r8 | 레바테인 장착시 : AP+3, HP+2 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+3;hp=+2 | while_equipped | medium | 레바테인 장착 효과
  - r9 | 데블소드 장착시 : AP/HP+2 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+2;hp=+2 | while_equipped | medium | 데블소드 장착 효과
  - r10 | 핸드에서 소각장으로 버릴 경우 사용가능한 무소울 1을 생성합니다 | on_discard | 1차 강화 카드 | ∅ | own_player | generate_soul | soul=무소울;count=1;usable=true | instant | high | 1차 강화 유닛 공통 특징

### X07216 | 검과지팡이 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 음파공격 : AP 1이상으로 공격시, 적군 필드 다음 유닛 AP/DP -2. / ☆ 상성효과 : / 집착의기사 → 검과지팡이 : AP/HP+2, -10%, / 검과지팡이 → 집착의기사 : AP+2, HP+1, / 몰락한기사 → 검과지팡이 : AP/HP+2, -10% / 왕가의문장/거래의증거 장착시 : AP/HP+2, -10%. / ☆ 상성카드 : 집착의기사, 몰락한기사, 왕가의문장, 거래의증거. / 1차 강화 유닛 특징 / 1차 강화 카드는 핸드에서 소각장으로 버릴 경우 사용가능한 무소울 1을 생성합니다.
- 특수기술: 음파공격
- 현재 줄(검토 대상):
  - r1 | AP 1이상으로 공격시, 적군 필드 다음 유닛 AP/DP -2 | on_attack | AP ≥ 1 | ∅ | next_enemy_field_unit | modify_stats | ap=-2;dp=-2 | this_attack | high | 음파공격
  - r2 | 집착의기사 → 검과지팡이 : AP/HP+2 | passive | ∅ | ∅ | opponent | modify_stats | ap=+2;hp=+2 | while_on_field | medium | 집착의기사 → 검과지팡이
  - r3 | 집착의기사 → 검과지팡이 : AP/HP+2, -10% | passive | ∅ | ∅ | opponent | other | value=-10% | while_on_field | low | 상성 부가 퍼센트 종류 미확정
  - r4 | AP+2 | passive | ∅ | ∅ | self | modify_stats | ap=+2 | while_on_field | medium | 검과지팡이 → 집착의기사
  - r5 | HP+1 | passive | ∅ | ∅ | self | modify_stats | hp=+1 | while_on_field | medium | 검과지팡이 → 집착의기사
  - r6 | 몰락한기사 → 검과지팡이 : AP/HP+2 | passive | ∅ | ∅ | opponent | modify_stats | ap=+2;hp=+2 | while_on_field | medium | 몰락한기사 → 검과지팡이
  - r7 | 몰락한기사 → 검과지팡이 : AP/HP+2, -10% | passive | ∅ | ∅ | opponent | other | value=-10% | while_on_field | low | 상성 부가 퍼센트 종류 미확정
  - r8 | 왕가의문장/거래의증거 장착시 : AP/HP+2, -10% | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+2;hp=+2;value=-10% | while_equipped | low | 장착 효과의 -10% 종류 미확정
  - r9 | 핸드에서 소각장으로 버릴 경우 사용가능한 무소울 1을 생성합니다 | on_discard | 1차 강화 카드 | ∅ | own_player | generate_soul | soul=무소울;count=1;usable=true | instant | high | 1차 강화 유닛 공통 특징

### X07217 | 멀리보는로이 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 멀티어택 : AP1이상으로 공격시, 적 다음 유닛 HP-1. / ☆ 상성효과 : / 래빗파이터 → 멀리보는로이 : AP/HP+2, +10%, / 멀리보는로이 → 래빗파이터 : AP/DP/HP+1, / 밀렵꾼 → 멀리보는로이 : AP/HP+2, 10% / 여우꼬리뭉치 장착시 : AP/HP+2, 10%, / 폭스트롯실드 장착시 : HP+3, 10%. / ☆ 상성카드 : 래빗파이터, 밀렵꾼, 여우꼬리뭉치, 폭스트롯실드. / 1차 강화 유닛 특징 / 1차 강화 카드는 핸드에서 소각장으로 버릴 경우 사용가능한 무소울 1을 생성합니다.
- 특수기술: 멀티어택
- 현재 줄(검토 대상):
  - r1 | AP1이상으로 공격시, 적 다음 유닛 HP-1 | on_attack | AP ≥ 1 | ∅ | next_enemy_field_unit | modify_stats | hp=-1 | this_attack | high | 멀티어택
  - r2 | 래빗파이터 → 멀리보는로이 : AP/HP+2 | passive | ∅ | ∅ | opponent | modify_stats | ap=+2;hp=+2 | while_on_field | medium | 래빗파이터 → 멀리보는로이
  - r3 | 래빗파이터 → 멀리보는로이 : AP/HP+2, +10% | passive | ∅ | ∅ | opponent | other | value=+10% | while_on_field | low | 상성 부가 퍼센트 종류 미확정
  - r4 | AP/DP/HP+1 | passive | ∅ | ∅ | self | modify_stats | ap=+1;dp=+1;hp=+1 | while_on_field | medium | 멀리보는로이 → 래빗파이터
  - r5 | 밀렵꾼 → 멀리보는로이 : AP/HP+2 | passive | ∅ | ∅ | opponent | modify_stats | ap=+2;hp=+2 | while_on_field | medium | 밀렵꾼 → 멀리보는로이
  - r6 | 밀렵꾼 → 멀리보는로이 : AP/HP+2, 10% | passive | ∅ | ∅ | opponent | other | value=10% | while_on_field | low | 상성 부가 퍼센트 종류 미확정
  - r7 | 여우꼬리뭉치 장착시 : AP/HP+2, 10% | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+2;hp=+2;value=10% | while_equipped | low | 장착 부가 10% 종류 미확정
  - r8 | 폭스트롯실드 장착시 : HP+3, 10% | passive | ∅ | ∅ | equipped_unit | modify_stats | hp=+3;value=10% | while_equipped | low | 장착 부가 10% 종류 미확정
  - r9 | 핸드에서 소각장으로 버릴 경우 사용가능한 무소울 1을 생성합니다 | on_discard | 1차 강화 카드 | ∅ | own_player | generate_soul | soul=무소울;count=1;usable=true | instant | high | 1차 강화 유닛 공통 특징

### X07218 | 작은성주 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 약탈공격 : AP 1이상으로 공격시, 자신과 상대의 코인 수 차이만큼 추가데미지. / ☆ 상성효과 : / 금고지기 → 작은성주 : AP/HP+2, 10%, / 작은성주 → 금고지기 : HP+2, / 코도르 → 작은성주 : AP/HP+2, 10%, / 사슬채찍 장착시 : AP+3, HP+2, 5%, / 성문열쇠 장착시 : AP+3, DP/HP+1. / ☆ 상성카드 : 금고지기, 코도르, 사슬채찍, 성문열쇠. / 1차 강화 유닛 특징 / 1차 강화 카드는 핸드에서 소각장으로 버릴 경우 사용가능한 무소울 1을 생성합니다. / ※ 레어 카드 [작은성주N]와 수량을 공유합니다.(2U)
- 특수기술: 약탈공격
- 현재 줄(검토 대상):
  - r1 | AP 1이상으로 공격시, 자신과 상대의 코인 수 차이만큼 추가데미지 | on_attack | AP ≥ 1 | ∅ | opponent | add_bonus_damage | abs(자신 코인 수-상대 코인 수) | this_attack | high | 약탈공격; 차이의 절대값 규칙 적용
  - r2 | 금고지기 → 작은성주 : AP/HP+2 | passive | ∅ | ∅ | opponent | modify_stats | ap=+2;hp=+2 | while_on_field | medium | 금고지기 → 작은성주
  - r3 | 금고지기 → 작은성주 : AP/HP+2, 10% | passive | ∅ | ∅ | opponent | other | value=10% | while_on_field | low | 상성 부가 퍼센트 종류 미확정
  - r4 | HP+2 | passive | ∅ | ∅ | self | modify_stats | hp=+2 | while_on_field | medium | 작은성주 → 금고지기
  - r5 | 코도르 → 작은성주 : AP/HP+2 | passive | ∅ | ∅ | opponent | modify_stats | ap=+2;hp=+2 | while_on_field | medium | 코도르 → 작은성주
  - r6 | 코도르 → 작은성주 : AP/HP+2, 10% | passive | ∅ | ∅ | opponent | other | value=10% | while_on_field | low | 상성 부가 퍼센트 종류 미확정
  - r7 | 사슬채찍 장착시 : AP+3, HP+2, 5% | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+3;hp=+2;value=5% | while_equipped | low | 장착 부가 5% 종류 미확정
  - r8 | 성문열쇠 장착시 : AP+3, DP/HP+1 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+3;dp=+1;hp=+1 | while_equipped | medium | 성문열쇠 장착 효과
  - r9 | 핸드에서 소각장으로 버릴 경우 사용가능한 무소울 1을 생성합니다 | on_discard | 1차 강화 카드 | ∅ | own_player | generate_soul | soul=무소울;count=1;usable=true | instant | high | 1차 강화 유닛 공통 특징

### X07219 | 찰나의승부사 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 연속공격 : AP1 이상으로 공격시 AP 1 감소후 x2 의 AP로 공격한다. / ☆ 상성효과 : / 하이파 → 찰나의승부사 : AP/HP+2, 5%, / 찰나의승부사 → 하이파 : AP+1, HP+2, / 샌디언워리어 → 찰나의승부사 : AP/HP+2, 10%, / 세스타스 장착시 : AP+1, HP+2, / 모래주머니 장착시 : AP/HP+1, C+1. / ☆ 상성카드 : 하이파, 샌디언워리어, 세스타스, 모래주머니. / 1차 강화 유닛 특징 / 1차 강화 카드는 핸드에서 소각장으로 버릴 경우 사용가능한 무소울 1을 생성합니다.
- 특수기술: 연속공격/찰나의승부
- 현재 줄(검토 대상):
  - r1 | AP1 이상으로 공격시 AP 1 감소후 x2 의 AP로 공격한다 | on_attack | AP ≥ 1 | ∅ | self | set_attack_power | (AP-1)x2 | this_attack | high | 연속공격
  - r2 | 하이파 → 찰나의승부사 : AP/HP+2 | passive | ∅ | ∅ | opponent | modify_stats | ap=+2;hp=+2 | while_on_field | medium | 하이파 → 찰나의승부사
  - r3 | 하이파 → 찰나의승부사 : AP/HP+2, 5% | passive | ∅ | ∅ | opponent | other | value=5% | while_on_field | low | 상성 부가 퍼센트 종류 미확정
  - r4 | AP+1 | passive | ∅ | ∅ | self | modify_stats | ap=+1 | while_on_field | medium | 찰나의승부사 → 하이파
  - r5 | HP+2 | passive | ∅ | ∅ | self | modify_stats | hp=+2 | while_on_field | medium | 찰나의승부사 → 하이파
  - r6 | 샌디언워리어 → 찰나의승부사 : AP/HP+2 | passive | ∅ | ∅ | opponent | modify_stats | ap=+2;hp=+2 | while_on_field | medium | 샌디언워리어 → 찰나의승부사
  - r7 | 샌디언워리어 → 찰나의승부사 : AP/HP+2, 10% | passive | ∅ | ∅ | opponent | other | value=10% | while_on_field | low | 상성 부가 퍼센트 종류 미확정
  - r8 | 세스타스 장착시 : AP+1, HP+2 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+1;hp=+2 | while_equipped | medium | 세스타스 장착 효과
  - r9 | 모래주머니 장착시 : AP/HP+1 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+1;hp=+1 | while_equipped | low | C 의미 미확정
  - r10 | C+1 | passive | ∅ | ∅ | equipped_unit | modify_coin | coin=+1 | while_equipped | medium | 모래주머니 장착 효과; C 엔진 의미 미확정; C/AC/DC/HC=코인 계열(사용자 확인 12-10)
  - r11 | 핸드에서 소각장으로 버릴 경우 사용가능한 무소울 1을 생성합니다 | on_discard | 1차 강화 카드 | ∅ | own_player | generate_soul | soul=무소울;count=1;usable=true | instant | high | 1차 강화 유닛 공통 특징

### X07220 | 레이디비앙카 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 매료공격 : 공격시 상대에게 데미지를 주지 못한 경우에 상대 AP=0. / ☆ 상성효과 : / 랑부이에 → 레이디비앙카 : AP+1, HP+2, 5%, / 레이디비앙카 → 랑부이에 : AP+3, / 크림헤지호그 → 레이디비앙카 : AP/HP+2, 10% / 연회용장갑 장착시 : AP+1, HP+2, / 럭키코인 장착시 : AP+2, HP+1. / ☆ 상성카드 : 랑부이에, 크림헤지호그, 연회용장갑, 럭키코인. / 1차 강화 유닛 특징 / 1차 강화 카드는 핸드에서 소각장으로 버릴 경우 사용가능한 무소울 1을 생성합니다.
- 특수기술: 매료공격
- 현재 줄(검토 대상):
  - r1 | 공격시 상대에게 데미지를 주지 못한 경우에 상대 AP=0 | on_attack | 상대에게 데미지를 주지 못함 | ∅ | opponent | set_stats | ap=0 | this_attack | high | 매료공격
  - r2 | AP+1, HP+2 | passive | ∅ | ∅ | opponent | modify_stats | ap=+1;hp=+2 | while_on_field | medium | 랑부이에 → 레이디비앙카
  - r3 | 5% | passive | ∅ | ∅ | opponent | other | value=5% | while_on_field | low | 상성 부가 퍼센트 종류 미확정
  - r4 | AP+3 | passive | ∅ | ∅ | self | modify_stats | ap=+3 | while_on_field | medium | 레이디비앙카 → 랑부이에
  - r5 | AP/HP+2 | passive | ∅ | ∅ | opponent | modify_stats | ap=+2;hp=+2 | while_on_field | medium | 크림헤지호그 → 레이디비앙카
  - r6 | 10% | passive | ∅ | ∅ | opponent | other | value=10% | while_on_field | low | 상성 부가 퍼센트 종류 미확정
  - r7 | 연회용장갑 장착시 : AP+1, HP+2 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+1;hp=+2 | while_equipped | medium | 연회용장갑 장착 효과
  - r8 | 럭키코인 장착시 : AP+2, HP+1 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+2;hp=+1 | while_equipped | medium | 럭키코인 장착 효과
  - r9 | 핸드에서 소각장으로 버릴 경우 사용가능한 무소울 1을 생성합니다 | on_discard | 1차 강화 카드 | ∅ | own_player | generate_soul | soul=무소울;count=1;usable=true | instant | high | 1차 강화 유닛 공통 특징

### X07221 | 브리트라 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 매료공격 / 공격시 상대에게 데미지를 주지 못한 경우에 상대 AP=0 / 해당 시크릿카드는 최초 소환시 테이밍상태를 무한턴 부여후 소환됩니다. / 테이밍상태 : 자신을 제외한 아군 필드유닛 수로 AP/HP증가, 아군 필드유닛이 자신뿐일 경우 AP/DP=0.
- 특수기술: 매료공격
- 현재 줄(검토 대상):
  - r1 | 공격시 상대에게 데미지를 주지 못한 경우에 상대 AP=0 | on_attack | 상대에게 데미지를 주지 못함 | ∅ | opponent | set_stats | ap=0 | this_attack | high | 매료공격
  - r2 | 최초 소환시 테이밍상태를 무한턴 부여후 소환됩니다 | on_summon | ∅ | ∅ | self | apply_status | status=테이밍 | persistent | high | 테이밍상태 규칙 별도 행
  - r3 | 자신을 제외한 아군 필드유닛 수로 AP/HP증가 | on_status_start | 테이밍상태 | ∅ | self | modify_stats | ap=+(자신 제외 아군 유닛 수);hp=+(자신 제외 아군 유닛 수) | persistent | medium | 테이밍상태 효과
  - r4 | 아군 필드유닛이 자신뿐일 경우 AP/DP=0 | on_status_start | 테이밍상태; 자신 외 아군 필드 유닛 없음 | ∅ | self | set_stats | ap=0;dp=0 | persistent | high | 테이밍상태 효과

### X07222 | 석양의감시자 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 재생능력 / 공격시 자신의 HP+1. / 해당 시크릿카드는 최초 소환시 테이밍상태를 무한턴 부여후 소환됩니다. / 테이밍상태 : 자신을 제외한 아군 필드유닛 수로 AP/HP증가, 아군 필드유닛이 자신뿐일 경우 AP/DP=0.
- 특수기술: 재생능력
- 현재 줄(검토 대상):
  - r1 | 공격시 자신의 HP+1 | on_attack | ∅ | ∅ | self | modify_stats | hp=+1 | this_attack | high | 재생능력
  - r2 | 최초 소환시 테이밍상태를 무한턴 부여후 소환됩니다 | on_summon | ∅ | ∅ | self | apply_status | status=테이밍 | persistent | high | 테이밍상태 규칙 별도 행
  - r3 | 자신을 제외한 아군 필드유닛 수로 AP/HP증가 | on_status_start | 테이밍상태 | ∅ | self | modify_stats | ap=+(자신 제외 아군 유닛 수);hp=+(자신 제외 아군 유닛 수) | persistent | medium | 테이밍상태 효과
  - r4 | 아군 필드유닛이 자신뿐일 경우 AP/DP=0 | on_status_start | 테이밍상태; 자신 외 아군 필드 유닛 없음 | ∅ | self | set_stats | ap=0;dp=0 | persistent | high | 테이밍상태 효과

### X07223 | 펭귄웨이 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 방어무시 / 상대의 DP를 무시하고 HP를 직접공격한다. / 해당 시크릿카드는 최초 소환시 테이밍상태를 무한턴 부여후 소환됩니다. / 테이밍상태 : 자신을 제외한 아군 필드유닛 수로 AP/HP증가, 아군 필드유닛이 자신뿐일 경우 AP/DP=0.
- 특수기술: 방어무시
- 현재 줄(검토 대상):
  - r1 | 상대의 DP를 무시하고 HP를 직접공격한다 | on_attack | ∅ | ∅ | opponent | ignore_dp | ∅ | this_attack | high | 방어무시
  - r2 | 최초 소환시 테이밍상태를 무한턴 부여후 소환됩니다 | on_summon | ∅ | ∅ | self | apply_status | status=테이밍 | persistent | high | 테이밍상태 규칙 별도 행
  - r3 | 자신을 제외한 아군 필드유닛 수로 AP/HP증가 | on_status_start | 테이밍상태 | ∅ | self | modify_stats | ap=+(자신 제외 아군 유닛 수);hp=+(자신 제외 아군 유닛 수) | persistent | medium | 테이밍상태 효과
  - r4 | 아군 필드유닛이 자신뿐일 경우 AP/DP=0 | on_status_start | 테이밍상태; 자신 외 아군 필드 유닛 없음 | ∅ | self | set_stats | ap=0;dp=0 | persistent | high | 테이밍상태 효과

### X07224 | 언노운비스트 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 용맹공격 / 자신보다 높거나 같은 레벨을 공격시 자신의 AP+1. / 해당 시크릿카드는 최초 소환시 테이밍상태를 무한턴 부여후 소환됩니다. / 테이밍상태 : 자신을 제외한 아군 필드유닛 수로 AP/HP증가, 아군 필드유닛이 자신뿐일 경우 AP/DP=0.
- 특수기술: 용맹공격
- 현재 줄(검토 대상):
  - r1 | 자신보다 높거나 같은 레벨을 공격시 자신의 AP+1 | on_attack | 상대 레벨 ≥ 자신 레벨 | ∅ | opponent | add_bonus_damage | 1 | this_attack | high | 용맹공격
  - r2 | 최초 소환시 테이밍상태를 무한턴 부여후 소환됩니다 | on_summon | ∅ | ∅ | self | apply_status | status=테이밍 | persistent | high | 테이밍상태 규칙 별도 행
  - r3 | 자신을 제외한 아군 필드유닛 수로 AP/HP증가 | on_status_start | 테이밍상태 | ∅ | self | modify_stats | ap=+(자신 제외 아군 유닛 수);hp=+(자신 제외 아군 유닛 수) | persistent | medium | 테이밍상태 효과
  - r4 | 아군 필드유닛이 자신뿐일 경우 AP/DP=0 | on_status_start | 테이밍상태; 자신 외 아군 필드 유닛 없음 | ∅ | self | set_stats | ap=0;dp=0 | persistent | high | 테이밍상태 효과

### X07225 | 만박선생 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 기술봉쇄 / AP1 이상으로 공격시 상대의 특수기술이 일반기술로 바뀐다. / 해당 시크릿카드는 최초 소환시 테이밍상태를 무한턴 부여후 소환됩니다. / 테이밍상태 : 자신을 제외한 아군 필드유닛 수로 AP/HP증가, 아군 필드유닛이 자신뿐일 경우 AP/DP=0.
- 특수기술: 기술봉쇄
- 현재 줄(검토 대상):
  - r1 | AP1 이상으로 공격시 상대의 특수기술이 일반기술로 바뀐다 | on_attack | AP ≥ 1 | ∅ | opponent | replace_skill | special_skill=일반기술 | this_attack | medium | 기술봉쇄
  - r2 | 최초 소환시 테이밍상태를 무한턴 부여후 소환됩니다 | on_summon | ∅ | ∅ | self | apply_status | status=테이밍 | persistent | high | 테이밍상태 규칙 별도 행
  - r3 | 자신을 제외한 아군 필드유닛 수로 AP/HP증가 | on_status_start | 테이밍상태 | ∅ | self | modify_stats | ap=+(자신 제외 아군 유닛 수);hp=+(자신 제외 아군 유닛 수) | persistent | medium | 테이밍상태 효과
  - r4 | 아군 필드유닛이 자신뿐일 경우 AP/DP=0 | on_status_start | 테이밍상태; 자신 외 아군 필드 유닛 없음 | ∅ | self | set_stats | ap=0;dp=0 | persistent | high | 테이밍상태 효과

### X07226 | 이마딘폭스 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 약화공격 / AP1 이상으로 공격시 상대는 AP-1 , DP-1. / 해당 시크릿카드는 최초 소환시 테이밍상태를 무한턴 부여후 소환됩니다. / 테이밍상태 : 자신을 제외한 아군 필드유닛 수로 AP/HP증가, 아군 필드유닛이 자신뿐일 경우 AP/DP=0.
- 특수기술: 약화공격
- 현재 줄(검토 대상):
  - r1 | AP1 이상으로 공격시 상대는 AP-1 , DP-1 | on_attack | AP ≥ 1 | ∅ | opponent | modify_stats | ap=-1;dp=-1 | this_attack | high | 약화공격
  - r2 | 최초 소환시 테이밍상태를 무한턴 부여후 소환됩니다 | on_summon | ∅ | ∅ | self | apply_status | status=테이밍 | persistent | high | 테이밍상태 규칙 별도 행
  - r3 | 자신을 제외한 아군 필드유닛 수로 AP/HP증가 | on_status_start | 테이밍상태 | ∅ | self | modify_stats | ap=+(자신 제외 아군 유닛 수);hp=+(자신 제외 아군 유닛 수) | persistent | medium | 테이밍상태 효과
  - r4 | 아군 필드유닛이 자신뿐일 경우 AP/DP=0 | on_status_start | 테이밍상태; 자신 외 아군 필드 유닛 없음 | ∅ | self | set_stats | ap=0;dp=0 | persistent | high | 테이밍상태 효과

### X07227 | 얀얀 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 어택브레스 / AP1 이상으로 공격시 아군 핸드 유닛 1에 AP+1 을 한다. / 해당 시크릿카드는 최초 소환시 테이밍상태를 무한턴 부여후 소환됩니다. / 테이밍상태 : 자신을 제외한 아군 필드유닛 수로 AP/HP증가, 아군 필드유닛이 자신뿐일 경우 AP/DP=0.
- 특수기술: 어택브레스
- 현재 줄(검토 대상):
  - r1 | AP1 이상으로 공격시 아군 핸드 유닛 1에 AP+1 을 한다 | on_attack | AP ≥ 1 | ∅ | ally_hand_unit_one | modify_stats | ap=+1 | n_turns:1 | high | 어택브레스; 핸드 유닛의 수치 변화는 사용자 지속 규칙 적용
  - r2 | 최초 소환시 테이밍상태를 무한턴 부여후 소환됩니다 | on_summon | ∅ | ∅ | self | apply_status | status=테이밍 | persistent | high | 테이밍상태 규칙 별도 행
  - r3 | 자신을 제외한 아군 필드유닛 수로 AP/HP증가 | on_status_start | 테이밍상태 | ∅ | self | modify_stats | ap=+(자신 제외 아군 유닛 수);hp=+(자신 제외 아군 유닛 수) | persistent | medium | 테이밍상태 효과
  - r4 | 아군 필드유닛이 자신뿐일 경우 AP/DP=0 | on_status_start | 테이밍상태; 자신 외 아군 필드 유닛 없음 | ∅ | self | set_stats | ap=0;dp=0 | persistent | high | 테이밍상태 효과

### X07228 | 별을읽는자 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 기술간파 : AP1 이상으로 공격시 적군 기술 보유 유닛이면 AP,DP = 0이 된다. / ☆ 상성효과 : / 별을읽는자 → 미지의검사 : AP+1, HP+2, AC+1 , / 미지의검사 → 별을읽는자 : AP/DP/HP+1. / ☆ 상성카드 : 미지의검사.
- 특수기술: 기술간파
- 현재 줄(검토 대상):
  - r1 | AP1 이상으로 공격시 적군 기술 보유 유닛이면 AP,DP = 0이 된다 | on_attack | AP ≥ 1; 적군 기술 보유 유닛 | ∅ | opponent | set_stats | ap=0;dp=0 | this_attack | high | 기술간파
  - r2 | AP+1 | passive | ∅ | ∅ | opponent | modify_stats | ap=+1 | while_on_field | medium | 별을읽는자 → 미지의검사
  - r3 | HP+2 | passive | ∅ | ∅ | opponent | modify_stats | hp=+2 | while_on_field | medium | 별을읽는자 → 미지의검사
  - r4 | AC+1 | passive | ∅ | ∅ | opponent | modify_coin | ap_coin=+1 | while_on_field | medium | AC 엔진 의미 미확정; C/AC/DC/HC=코인 계열(사용자 확인 12-10)
  - r5 | AP/DP/HP+1 | passive | ∅ | ∅ | self | modify_stats | ap=+1;dp=+1;hp=+1 | while_on_field | medium | 미지의검사 → 별을읽는자

### X07229 | 어둠의사제 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 카르마어택 : 적 필드 유닛 1파괴시 자신에게 카르마 상태 1턴 추가 부여한다. / ▶ 어둠의사제는 소환시 카르마상태가 2턴간 부여되어 소환됩니다. / ▶ 카르마상태 : 매턴 카르마 상태의 남은 턴 조건으로 공방체 각각 감소. / 1턴 : AP-1 / 2턴 : AP/DP-1 / 3턴 : AP/DP/HP-1 / 4턴 : AP-2, DP/HP-1 / 5턴 : AP/DP-2, HP-1 / 6턴 : AP/DP/HP-2 / 7턴 : AP-3, DP/HP-2 / 8턴 : AP/DP-3, HP-2 / 9턴이상 : AP/DP/HP-3
- 특수기술: 카르마어택
- 현재 줄(검토 대상):
  - r1 | 적 필드 유닛 1파괴시 자신에게 카르마 상태 1턴 추가 부여한다 | on_kill | 적 필드 유닛 1 파괴시 | ∅ | self | apply_status | status=카르마;duration=+1턴 | n_turns:1 | medium | 카르마어택; 소환시 2턴 상태와 누적되는 추가 턴
  - r2 | 소환시 카르마상태가 2턴간 부여되어 소환됩니다 | on_summon | ∅ | ∅ | self | apply_status | status=카르마 | n_turns:2 | high | 카르마 상태의 턴별 수치 변화 별도 규칙
  - r3 | 매턴 카르마 상태의 남은 턴 조건으로 공방체 각각 감소 | on_status_start | 카르마 상태; 남은 턴별 조건 | ∅ | self | modify_stats | 턴별 AP/DP/HP 감소 규칙은 note 참조 | n_turns:1 | medium | 1턴 AP-1; 2턴 AP/DP-1; 3턴 AP/DP/HP-1; 4턴 AP-2 DP/HP-1; 5턴 AP/DP-2 HP-1; 6턴 전부 -2; 7턴 AP-3 DP/HP-2; 8턴 AP/DP-3 HP-2; 9턴 이상 전부 -3

### X07230 | 젊은조언자 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 키스멧어택 : 적필드 유닛 1파괴시 자신에게 키스멧상태 2턴 추가 부여 / 젊은조언자는 소환시 키스멧상태가 3턴간 부여되어 소환됩니다. / 키스멧상태 : 매턴 키스멧 상태의 남은 턴 조건으로 공방체 각각 증가. / 1턴 : AP+1 / 2턴 : AP/DP+1 / 3턴 : AP/DP/HP+1 / 4턴 : AP+2, DP/HP+1 / 5턴 : AP/DP+2, HP+1 / 6턴 : AP/DP/HP+2 / 7턴 : AP+3, DP/HP+2 / 8턴 : AP/DP+3, HP+2 / 9턴이상 : AP/DP/HP+3
- 특수기술: 키스멧어택
- 현재 줄(검토 대상):
  - r1 | 적필드 유닛 1파괴시 자신에게 키스멧상태 2턴 추가 부여 | on_kill | 적 필드 유닛 1 파괴시 | ∅ | self | apply_status | status=키스멧;duration=+2턴 | n_turns:1 | medium | 키스멧어택
  - r2 | 젊은조언자는 소환시 키스멧상태가 3턴간 부여되어 소환됩니다 | on_summon | ∅ | ∅ | self | apply_status | status=키스멧 | n_turns:3 | high | 키스멧 상태의 턴별 수치 변화 별도 규칙
  - r3 | 매턴 키스멧 상태의 남은 턴 조건으로 공방체 각각 증가 | on_status_start | 키스멧 상태; 남은 턴별 조건 | ∅ | self | modify_stats | 턴별 AP/DP/HP 증가 규칙은 note 참조 | n_turns:1 | medium | 1턴 AP+1; 2턴 AP/DP+1; 3턴 전부 +1; 4턴 AP+2 DP/HP+1; 5턴 AP/DP+2 HP+1; 6턴 전부 +2; 7턴 AP+3 DP/HP+2; 8턴 AP/DP+3 HP+2; 9턴 이상 전부 +3

### X07231 | 아스크긴 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 키스멧어택 : 적필드 유닛 1파괴시 자신에게 키스멧상태 2턴 추가 부여 / 아스크긴은 소환시 키스멧상태가 3턴간 부여되어 소환됩니다. / 키스멧상태 : 매턴 키스멧 상태의 남은 턴 조건으로 공방체 각각 증가. / 1턴 : AP+1 / 2턴 : AP/DP+1 / 3턴 : AP/DP/HP+1 / 4턴 : AP+2, DP/HP+1 / 5턴 : AP/DP+2, HP+1 / 6턴 : AP/DP/HP+2 / 7턴 : AP+3, DP/HP+2 / 8턴 : AP/DP+3, HP+2 / 9턴이상 : AP/DP/HP+3 / ▶ 상성효과 : 아스크긴 -> 오코시오 : HP +2, +10%
- 특수기술: 키스멧어택
- 현재 줄(검토 대상):
  - r1 | 적필드 유닛 1파괴시 자신에게 키스멧상태 2턴 추가 부여 | on_kill | 적 필드 유닛 1 파괴시 | ∅ | self | apply_status | status=키스멧;duration=+2턴 | n_turns:1 | medium | 키스멧어택
  - r2 | 아스크긴은 소환시 키스멧상태가 3턴간 부여되어 소환됩니다 | on_summon | ∅ | ∅ | self | apply_status | status=키스멧 | n_turns:3 | high | 키스멧 상태 규칙
  - r3 | 매턴 키스멧 상태의 남은 턴 조건으로 공방체 각각 증가 | on_status_start | 키스멧 상태; 남은 턴별 조건 | ∅ | self | modify_stats | 턴별 AP/DP/HP 증가 규칙은 X07230 note 참조 | n_turns:1 | medium | 키스멧 상태 설명
  - r4 | HP +2 | passive | ∅ | ∅ | opponent | modify_stats | hp=+2 | while_on_field | medium | 아스크긴 → 오코시오
  - r5 | +10% | passive | ∅ | ∅ | opponent | other | value=+10% | while_on_field | low | 상성 부가 퍼센트 종류 미확정
