# REVIEW_115 — 효과 48개 재검수 (X07113 ~ X07192, 종류: 유닛)

이 작업은 **이미 만들어진 효과 표를 원문과 다시 대조해 틀린 곳을 찾는 일**이다. 새로 분류하는 일이 아니다. 이전 맥락은 없다고 생각하고 아래 순서를 **번호대로** 따른다.

## 순서
1. **`data/effects/review/REVIEW_RULES.md`를 끝까지 읽는다.** 판정 기준·오류 유형·출력 형식이 거기 있다. (읽지 않고 시작하면 결과를 쓸 수 없다.)
2. **`data/effects/orders/LITE_RULES.md`를 끝까지 읽는다.** 허용 값(trigger/target/operation/duration)과 확정 규칙이 거기 있다.
3. 이 파일 아래의 ID 블록을 **위에서부터 하나씩** 읽는다. 블록마다 REVIEW_RULES 3장의 순서(원문 조각 나누기 → 조각마다 대응 줄 찾기 → 줄 점검 → 판정)를 **실제로 수행**한다. 코드·키워드 검색으로 자동 판정하지 않는다.
4. ID마다 판정 한 줄을 `data/effects/review/results/REVIEW_115_verdict.csv`에 쓴다 (OK / FIX / ASK).
5. FIX인 ID는 **그 ID의 줄 전체를 고친 버전**으로 `data/effects/review/results/REVIEW_115_fixrows.csv`에 쓴다 (12열 표준 형식, REVIEW_RULES 6장).
6. 제출 전에 REVIEW_RULES 8장의 자체 점검을 한다.
7. `data/effects/PROGRESS.md` 맨 아래에 한 줄 추가하고, 작업 브랜치 `chatgpt-workspace`에만 저장한다(`main`은 읽기 전용). 그다음 **멈추고** 보고한다. 다음 주문서는 사용자가 지시할 때만 시작한다.

- 결과 파일 1: `data/effects/review/results/REVIEW_115_verdict.csv`
- 결과 파일 2: `data/effects/review/results/REVIEW_115_fixrows.csv` (FIX가 하나도 없으면 헤더만 있는 파일)
- 보고 형식(한 줄): `REVIEW_115 완료. ID 48/48, OK a / FIX b / ASK c, 불확실: X0….`
- 이 파일에 있는 ID만 다룬다. 다른 ID·다른 파일의 내용을 가져와 섞지 않는다.

## 줄 표기법
현재 줄은 `r번호 | source_span | trigger | condition | cost | target | operation | value | duration | confidence | note` 순서다. `∅`는 빈칸이다. 원문의 `/`는 카드 위 줄바꿈 자리이므로 문장을 이어서 읽는다.

---

### X07113 | 금고지기 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 강철화 : AP2 이상으로 공격시 자신의 AP -2, DP +1 HP +1 한다. / ☆ 상성효과 : 작은성주에게 AP/HP+2, +10%의 효과를 주고 작은성주로부터 HP+2의 효과를 받습니다. / ☆ 상성유닛 : 작은성주.
- 특수기술: 강철화
- 현재 줄(검토 대상):
  - r1 | 자신의 AP -2, DP +1 HP +1 한다 | on_attack | AP ≥ 2 | ∅ | self | modify_stats | ap=-2;dp=+1;hp=+1 | this_attack | high | 강철화
  - r2 | 작은성주에게 AP/HP+2 | passive | ∅ | ∅ | opponent | modify_stats | ap=+2;hp=+2 | while_on_field | medium | 상성효과; 작은성주 대상
  - r3 | +10%의 효과를 주고 | passive | ∅ | ∅ | opponent | other | value=+10% | while_on_field | low | 상성효과; 퍼센트 종류 미확정
  - r4 | 작은성주로부터 HP+2의 효과를 받습니다 | passive | ∅ | ∅ | self | modify_stats | hp=+2 | while_on_field | medium | 상성효과; 상호 방향 효과

### X07118 | 폴포트 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 복구능력 / AP 1이상으로 공격시 자신의 AP=0이 되고, 자신의 감소된 DP/HP수치만 원상태로 회복한다. / 기본 능력치에서 감소된 수치만 회복되며, 다른 효과로 인해 증가된 수치까지는 회복되지 않습니다.
- 특수기술: 복구능력
- 현재 줄(검토 대상):
  - r1 | 자신의 AP=0이 되고 | on_attack | AP ≥ 1 | ∅ | self | set_stats | ap=0 | this_attack | high | 복구능력
  - r2 | 자신의 감소된 DP/HP수치만 원상태로 회복한다 | on_attack | AP ≥ 1 | ∅ | self | modify_stats | dp=감소된DP만큼회복;hp=감소된HP만큼회복 | this_attack | medium | 기본 능력치 감소분만 복구; 다른 효과로 증가한 수치는 복구하지 않음

### X07119 | 포라스 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 잠수능력 / AP 1이상으로 공격시, 공격당한 유닛 1턴간 회피상태를 부여한다. / 회피상태 : 소울코스트 시점에 덱으로 이동한다.
- 특수기술: 일반공격
- 현재 줄(검토 대상):
  - r1 | 공격당한 유닛 1턴간 회피상태를 부여한다 | on_attack | AP ≥ 1 | ∅ | opponent | apply_status | status=회피 | n_turns:1 | high | 잠수능력
  - r2 | 소울코스트 시점에 덱으로 이동한다 | on_soul_cost | 회피상태 | ∅ | self | move_card | destination=own_deck | instant | medium | 회피상태의 규칙 설명; 상태 해제/발동 시점 정확한 trigger는 재검수 필요

### X07121 | 다크캣 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 불길한예감 : 자신 파괴시, 적 필드 행동가능 유닛의 코인률은 50% 감소한다. / ☆ 상성효과 : 코인률+20%. / ☆ 상성카드 : 리틀캣.
- 특수기술: 불길한예감
- 현재 줄(검토 대상):
  - r1 | 적 필드 행동가능 유닛의 코인률은 50% 감소한다 | on_destroy | ∅ | ∅ | all_enemies | modify_coin | coin_rate=-50%;condition=행동가능 유닛 | n_turns:1 | medium | 불길한예감; 적 필드 행동가능 유닛 전체
  - r2 | 코인률+20% | passive | ∅ | ∅ | self | modify_coin | coin_rate=+20% | while_on_field | medium | 상성효과; 리틀캣

### X07122 | 니콜칭고르 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: ★ 연속공격 : AP 1 이상으로 공격시 AP 1 감소후 ×2 의 AP로 공격한다.▶ 상성효과 :.베이비니콜 → 니콜칭고르 : AP+1, HP+2.니콜칭고르 → 베이비니콜 : C-1, HP+1
- 특수기술: 연속공격
- 현재 줄(검토 대상):
  - r1 | AP 1 감소후 | on_attack | AP ≥ 1 | ∅ | self | modify_stats | ap=-1 | this_attack | high | 연속공격
  - r2 | ×2 의 AP로 공격한다 | on_attack | AP ≥ 1 | ∅ | self | set_attack_power | AP=현재APx2 | this_attack | medium | 연속공격; AP 감소 후 계산
  - r3 | AP+1, HP+2 | passive | ∅ | ∅ | opponent | modify_stats | ap=+1;hp=+2 | while_on_field | low | 상성 방향 베이비니콜→니콜칭고르; 도착 카드 기준
  - r4 | HP+1 | passive | ∅ | ∅ | opponent | modify_stats | hp=+1 | while_on_field | medium | 상성 방향 니콜칭고르→베이비니콜; 도착 카드 대상
  - r5 | C-1 | passive | ∅ | ∅ | opponent | other | c=-1 | while_on_field | low | 상성 방향 니콜칭고르→베이비니콜; C 의미 미확정

### X07124 | 메이 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 마그마뮤턴트 : 적 1 파괴시, 아군 핸드 슬롯 카드 1을 1레벨(불유소울1)인 메이의수호병으로 교체한 후 아군 핸드/필드에 위치한 모든 메이, 메사 관련 유닛 전체의 AP/HP를 1 증가 / ☆ 상성효과 : DP+1. / ☆ 상성유닛 : 메이의수호병.
- 특수기술: 마그마뮤턴트
- 현재 줄(검토 대상):
  - r1 | 아군 핸드 슬롯 카드 1을 1레벨(불유소울1)인 메이의수호병으로 교체한 후 | on_kill | 적 1 파괴시 | ∅ | ally_hand_card_one | transform_card | card=메이의수호병;level=1;soul=불유소울1 | instant | medium | 마그마뮤턴트; 핸드 슬롯 카드 1의 선택 규칙 미확정
  - r2 | 아군 핸드/필드에 위치한 모든 메이, 메사 관련 유닛 전체의 AP/HP를 1 증가 | on_kill | 적 1 파괴시 | ∅ | all_allies | modify_stats | ap=+1;hp=+1;condition=메이·메사 관련 유닛 | n_turns:1 | medium | 마그마뮤턴트; 핸드와 필드 양쪽 대상
  - r3 | DP+1 | passive | ∅ | ∅ | self | modify_stats | dp=+1 | while_on_field | medium | 상성효과; 메이의수호병

### X07125 | 뮬도다 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 기억소멸 / 기억소멸(공격특능) : 적 1파괴시, 적 핸드 필드 유닛의 특수능력은 일반공격이 된다.
- 특수기술: 기억소멸
- 현재 줄(검토 대상):
  - r1 | 적 핸드 필드 유닛의 특수능력은 일반공격이 된다 | on_kill | 적 1 파괴시 | ∅ | all_enemies | replace_skill | skill=일반공격;target=적 핸드·필드 유닛 | n_turns:1 | low | 기억소멸; 대상 범위가 핸드·필드 양쪽이라 기존 target enum으로 정확히 표현 불가; 대상 범위는 적 핸드와 필드 전체로 해석

### X07126 | 아르케이드 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 애시드브레스 / 적 1파괴시, 파괴된 유닛의 DP만큼, 적 필드 유닛 전체 AP/DP/HP가 감소한다.
- 특수기술: 애시드브레스
- 현재 줄(검토 대상):
  - r1 | 파괴된 유닛의 DP만큼, 적 필드 유닛 전체 AP/DP/HP가 감소한다 | on_kill | 적 1 파괴시 | ∅ | all_enemies | modify_stats | ap=-파괴된유닛DP;dp=-파괴된유닛DP;hp=-파괴된유닛DP | n_turns:1 | medium | 애시드브레스; 전체 적 필드 유닛 대상

### X07127 | 페메즈 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 플로트어택 / 적 1파괴시, 아군 필드 유닛수가 적군 필드 유닛수 이하이면, 아군 필드 행동불능 유닛 1 아군 필드 맨뒤에 행동가능으로 이동.
- 특수기술: 플로트어택
- 현재 줄(검토 대상):
  - r1 | 아군 필드 행동불능 유닛 1 아군 필드 맨뒤에 행동가능으로 이동 | on_kill | 적 1 파괴시; 아군 필드 유닛 수 ≤ 적군 필드 유닛 수 | ∅ | ally_field_unit_1 | move_card | destination=ally_field_last;status=행동가능;condition=행동불능 | instant | medium | 플로트어택; 대상 선택은 앞쪽 우선 규칙 적용

### X07131 | 바니렌댄서 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 착란의춤 / 방어시, 적 필드 행동가능 다음 유닛 1에게 혼란공격기술 부여. / 혼란공격(공격기술) : AP1 이상으로 공격시 상대의 AP와 HP가 바뀐다.
- 특수기술: 착란의춤/혼란공격
- 현재 줄(검토 대상):
  - r1 | 적 필드 행동가능 다음 유닛 1에게 혼란공격기술 부여 | on_defend | ∅ | ∅ | next_enemy_field_unit | grant_skill | skill=혼란공격 | n_turns:1 | medium | 착란의춤

### X07132 | 마르타 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 축복수업 / AP 1이상 공격시, 상태가 없는 적 핸드 유닛 1에게 3턴간 중복되지 않은 3개의 랜덤한 상태를 부여한다.
- 특수기술: 축복수업
- 현재 줄(검토 대상):
  - r1 | 상태가 없는 적 핸드 유닛 1에게 3턴간 중복되지 않은 3개의 랜덤한 상태를 부여한다 | on_attack | AP ≥ 1; 상태가 없는 적 핸드 유닛 | ∅ | enemy_hand_unit_one | apply_status | status=random_3_distinct | n_turns:3 | medium | 축복수업; 상태 후보 목록은 원문에 없음

### X07133 | 이블렛 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 광기확산 / 자신 파괴시, 자신 킬수만큼 아군 필드 유닛 전체 HP가 증가하고, 아군 필드 유닛 전체 광분공격기술로 특수능력이 변경된다. / 광분공격(공격기술) : 자신의 hp -1만큼 자신의 ap가 상승하고(추가 공격력), 자신의 hp=1
- 특수기술: 광기확산/광분공격
- 현재 줄(검토 대상):
  - r1 | 자신 킬수만큼 아군 필드 유닛 전체 HP가 증가하고 | on_destroy | ∅ | ∅ | all_allies | modify_stats | hp=+자신킬수 | n_turns:1 | medium | 광기확산; 증가량은 파괴 시점 킬 수
  - r2 | 아군 필드 유닛 전체 광분공격기술로 특수능력이 변경된다 | on_destroy | ∅ | ∅ | all_allies | replace_skill | skill=광분공격 | n_turns:1 | medium | 광기확산; 광분공격 정의는 HP-1당 AP 증가 후 HP=1

### X07136 | 측량사 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 진로변경 / AP 1이상 공격시, 적 AP가 자신 HP이상이면, 아군 백필드 파도지대 1을 바닷속 풍경으로 교체 후, 공격당한 유닛 AP/DP=0
- 특수기술: 진로변경
- 현재 줄(검토 대상):
  - r1 | 아군 백필드 파도지대 1을 바닷속 풍경으로 교체 | on_attack | AP ≥ 1; 적 AP ≥ 자신의 HP | ∅ | ally_backfield_terrain | transform_card | from=파도지대;to=바닷속 풍경 | instant | medium | 진로변경; 대상 지형 선택 순서 미확정
  - r2 | 공격당한 유닛 AP/DP=0 | on_attack | AP ≥ 1; 적 AP ≥ 자신의 HP | ∅ | opponent | set_stats | ap=0;dp=0 | this_attack | high | 진로변경

### X07137 | 데모닉스피릿 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 방어이용 : AP1 이상으로 공격시 상대의 DP를 자신의 AP에 더해 HP를 직접 공격한다. / ▶ 소환시 하급생명회복 상태가 2턴간 부여됩니다. / ★ 하급생명회복 상태 : HP+1 / 5차 강화 유닛 특징 / 5차 강화 카드는 프론트 필드에 올릴 시 매턴마다 상대 핸드와 필드의 4차 이하 강화 유닛은 영구히 강화 유닛 고유의 능력을 잃고 일반 유닛으로 변경됩니다.
- 특수기술: 방어이용
- 현재 줄(검토 대상):
  - r1 | 상대의 DP를 자신의 AP에 더해 | on_attack | AP ≥ 1 | ∅ | self | set_attack_power | AP+상대DP | this_attack | high | 방어이용
  - r2 | HP를 직접 공격한다 | on_attack | AP ≥ 1 | ∅ | opponent | ignore_dp | ∅ | this_attack | high | ∅
  - r3 | 소환시 하급생명회복 상태가 2턴간 부여됩니다 | on_summon | ∅ | ∅ | self | apply_status | status=하급생명회복 | n_turns:2 | high | 상태 설명: HP+1
  - r4 | 매턴마다 상대 핸드와 필드의 4차 이하 강화 유닛은 영구히 강화 유닛 고유의 능력을 잃고 일반 유닛으로 변경됩니다 | turn_start | 프론트 필드에 위치; 상대 4차 이하 강화 유닛 | ∅ | all_enemies | replace_skill | skill=일반 유닛;target=적 핸드·필드의 4차 이하 강화 유닛 | permanent | low | 5차 강화 유닛 특징; 핸드·필드 대상 범위와 일반 유닛 변경 처리 미확정; 대상 범위는 적 핸드와 필드 전체로 해석

### X07138 | 로얄오버로드 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 장거리공격 : AP1 이상으로 공격시 상대에게 데미지를 주면 반격받지 않는다. / ▶ 소환시 하급생명회복 상태가 2턴간 부여됩니다. / ★ 하급생명회복 상태 : HP+1 / 5차 강화 유닛 특징 / 5차 강화 카드는 프론트 필드에 올릴 시 매턴마다 상대 핸드와 필드의 4차 이하 강화 유닛은 영구히 강화 유닛 고유의 능력을 잃고 일반 유닛으로 변경됩니다.
- 특수기술: 장거리공격
- 현재 줄(검토 대상):
  - r1 | 상대에게 데미지를 주면 반격받지 않는다 | on_attack | AP ≥ 1; 상대에게 데미지를 줌 | ∅ | opponent | no_counterattack | ∅ | this_attack | high | 장거리공격
  - r2 | 소환시 하급생명회복 상태가 2턴간 부여됩니다 | on_summon | ∅ | ∅ | self | apply_status | status=하급생명회복 | n_turns:2 | high | 상태 설명: HP+1
  - r3 | 매턴마다 상대 핸드와 필드의 4차 이하 강화 유닛은 영구히 강화 유닛 고유의 능력을 잃고 일반 유닛으로 변경됩니다 | turn_start | 프론트 필드에 위치; 상대 4차 이하 강화 유닛 | ∅ | all_enemies | replace_skill | skill=일반 유닛;target=적 핸드·필드의 4차 이하 강화 유닛 | permanent | low | 5차 강화 유닛 특징; 핸드·필드 대상 범위와 일반 유닛 변경 처리 미확정; 대상 범위는 적 핸드와 필드 전체로 해석

### X07139 | 그릭로드 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 연속공격 : AP1 이상으로 공격시 AP 1 감소후 x2 의 AP로 공격한다. / ▶ 소환시 하급생명회복 상태가 2턴간 부여됩니다. / ★ 하급생명회복 상태 : HP+1 / 5차 강화 유닛 특징 / 5차 강화 카드는 프론트 필드에 올릴 시 매턴마다 상대 핸드와 필드의 4차 이하 강화 유닛은 영구히 강화 유닛 고유의 능력을 잃고 일반 유닛으로 변경됩니다.
- 특수기술: 연속공격
- 현재 줄(검토 대상):
  - r1 | AP 1 감소후 x2 의 AP로 공격한다 | on_attack | AP ≥ 1 | ∅ | self | modify_stats | ap=-1 | this_attack | high | 연속공격
  - r2 | x2 의 AP로 공격한다 | on_attack | AP ≥ 1 | ∅ | self | set_attack_power | AP=현재APx2 | this_attack | medium | 연속공격; AP-1 후 계산
  - r3 | 소환시 하급생명회복 상태가 2턴간 부여됩니다 | on_summon | ∅ | ∅ | self | apply_status | status=하급생명회복 | n_turns:2 | high | 상태 설명: HP+1
  - r4 | 매턴마다 상대 핸드와 필드의 4차 이하 강화 유닛은 영구히 강화 유닛 고유의 능력을 잃고 일반 유닛으로 변경됩니다 | turn_start | 프론트 필드에 위치; 상대 4차 이하 강화 유닛 | ∅ | all_enemies | replace_skill | skill=일반 유닛;target=적 핸드·필드의 4차 이하 강화 유닛 | permanent | low | 5차 강화 유닛 특징; 핸드·필드 대상 범위와 일반 유닛 변경 처리 미확정; 대상 범위는 적 핸드와 필드 전체로 해석

### X07140 | 몽환메뚜기 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 중급중독공격 : AP1이상으로 공격시, 상대 유닛이 장비/야수면 3턴간 중급 중독 부여. / ★중급중독 : HP-3 효과 / ▶ 소환시 하급생명회복 상태가 2턴간 부여됩니다. / ★ 하급생명회복 상태 : HP+1 / 5차 강화 유닛 특징 / 5차 강화 카드를 프론트 필드에 소환하면 소환시와 이후 매턴마다 상대 핸드와 필드의 4차 이하 강화 유닛의 강화 유닛 고유의 능력을 없애고 일반 유닛으로 변경(영구히)
- 특수기술: 중급중독공격
- 현재 줄(검토 대상):
  - r1 | 상대 유닛이 장비/야수면 3턴간 중급 중독 부여 | on_attack | AP ≥ 1; 상대 유닛이 장비 또는 야수 | ∅ | opponent | apply_status | status=중급중독 | n_turns:3 | high | 중급중독공격; 상태 정의 HP-3
  - r2 | 소환시 하급생명회복 상태가 2턴간 부여됩니다 | on_summon | ∅ | ∅ | self | apply_status | status=하급생명회복 | n_turns:2 | high | 상태 설명: HP+1
  - r3 | 매턴마다 상대 핸드와 필드의 4차 이하 강화 유닛의 강화 유닛 고유의 능력을 없애고 일반 유닛으로 변경 | turn_start | 프론트 필드에 위치; 상대 4차 이하 강화 유닛 | ∅ | all_enemies | replace_skill | skill=일반 유닛;target=적 핸드·필드의 4차 이하 강화 유닛 | permanent | low | 5차 강화 유닛 특징; 소환시와 이후 매턴 적용; 대상 범위·변경 처리 미확정; 대상 범위는 적 핸드와 필드 전체로 해석

### X07141 | 실버비틀킹 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 돌진공격 : 상대를 공격시 자신의 AP에 DP를 더해 공격. / ▶ 소환시 하급생명회복 상태가 2턴간 부여됩니다. / ★ 하급생명회복 상태 : HP+1 / 5차 강화 유닛 특징 / 5차 강화 카드를 프론트 필드에 소환하면 소환시와 이후 매턴마다 상대 핸드와 필드의 4차 이하 강화 유닛의 강화 유닛 고유의 능력을 없애고 일반 유닛으로 변경(영구히)
- 특수기술: 돌진공격
- 현재 줄(검토 대상):
  - r1 | 자신의 AP에 DP를 더해 공격 | on_attack | ∅ | ∅ | self | set_attack_power | AP+DP | this_attack | high | 돌진공격
  - r2 | 소환시 하급생명회복 상태가 2턴간 부여됩니다 | on_summon | ∅ | ∅ | self | apply_status | status=하급생명회복 | n_turns:2 | high | 상태 설명 HP+1
  - r3 | 매턴마다 상대 핸드와 필드의 4차 이하 강화 유닛의 강화 유닛 고유의 능력을 없애고 일반 유닛으로 변경(영구히) | turn_start | 프론트 필드에 위치; 상대 4차 이하 강화 유닛 | ∅ | all_enemies | replace_skill | skill=일반 유닛 | permanent | low | 5차 강화 특성; 핸드·필드 범위와 발동 시점 보류

### X07142 | 어설트라이노 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 돌진공격 : 상대를 공격시 자신의 AP에 DP를 더해 공격. / ▶ 소환시 하급생명회복 상태가 2턴간 부여됩니다. / ★ 하급생명회복 상태 : HP+1 / 5차 강화 유닛 특징 / 5차 강화 카드는 프론트 필드에 올릴 시 매턴마다 상대 핸드와 필드의 4차 이하 강화 유닛은 영구히 강화 유닛 고유의 능력을 잃고 일반 유닛으로 변경됩니다.
- 특수기술: 돌진공격
- 현재 줄(검토 대상):
  - r1 | 자신의 AP에 DP를 더해 공격 | on_attack | ∅ | ∅ | self | set_attack_power | AP+DP | this_attack | high | 돌진공격
  - r2 | 소환시 하급생명회복 상태가 2턴간 부여됩니다 | on_summon | ∅ | ∅ | self | apply_status | status=하급생명회복 | n_turns:2 | high | 상태 설명 HP+1
  - r3 | 매턴마다 상대 핸드와 필드의 4차 이하 강화 유닛은 영구히 강화 유닛 고유의 능력을 잃고 일반 유닛으로 변경됩니다 | turn_start | 프론트 필드에 위치; 상대 4차 이하 강화 유닛 | ∅ | all_enemies | replace_skill | skill=일반 유닛 | permanent | low | 5차 강화 특성; 핸드·필드 범위와 발동 시점 보류

### X07143 | 치전사 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 소울트렌스 : AP1이상으로 공격시, 상대 유닛의 무소울 수만큼 AP를 더해서 공격. / ▶ 소환시 하급생명회복 상태가 2턴간 부여됩니다. / ★ 하급생명회복 상태 : HP+1 / 5차 강화 유닛 특징 / 5차 강화 카드는 프론트 필드에 올릴 시 매턴마다 상대 핸드와 필드의 4차 이하 강화 유닛은 영구히 강화 유닛 고유의 능력을 잃고 일반 유닛으로 변경됩니다.
- 특수기술: 소울트렌스
- 현재 줄(검토 대상):
  - r1 | 상대 유닛의 무소울 수만큼 AP를 더해서 공격 | on_attack | AP ≥ 1 | ∅ | self | set_attack_power | AP+상대유닛무소울수 | this_attack | medium | 소울트렌스
  - r2 | 소환시 하급생명회복 상태가 2턴간 부여됩니다 | on_summon | ∅ | ∅ | self | apply_status | status=하급생명회복 | n_turns:2 | high | 상태 설명 HP+1
  - r3 | 매턴마다 상대 핸드와 필드의 4차 이하 강화 유닛은 영구히 강화 유닛 고유의 능력을 잃고 일반 유닛으로 변경됩니다 | turn_start | 프론트 필드에 위치; 상대 4차 이하 강화 유닛 | ∅ | all_enemies | replace_skill | skill=일반 유닛 | permanent | low | 5차 강화 특성; 핸드·필드 범위와 발동 시점 보류

### X07145 | 야누스 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 야누스 / AP 1이상 공격시, 적 핸드 카드수로 공격하고, 아군 핸드 카드수 = 자신 HP가 된다. / 상성카드 : 야누스가면 / 상성효과 : HP+1
- 특수기술: 야누스
- 현재 줄(검토 대상):
  - r1 | 적 핸드 카드수로 공격하고 | on_attack | AP ≥ 1 | ∅ | self | set_attack_power | AP=적핸드카드수 | this_attack | medium | 야누스
  - r2 | 아군 핸드 카드수 = 자신 HP가 된다 | on_attack | AP ≥ 1 | ∅ | self | set_stats | hp=아군핸드카드수 | this_attack | high | 야누스
  - r3 | HP+1 | passive | ∅ | ∅ | self | modify_stats | hp=+1 | while_on_field | medium | 상성효과; 야누스가면

### X07146 | 시계수리병 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 신품제작 / 자신 파괴시, 아군 핸드 아이템 카드 1의 레벨이 절반(올림)만큼 감소(무소울부터 감소. 최소 1레벨)
- 특수기술: 신품제작
- 현재 줄(검토 대상):
  - r1 | 아군 핸드 아이템 카드 1의 레벨이 절반(올림)만큼 감소 | on_destroy | ∅ | ∅ | ally_hand_card_one | modify_level | level=-ceil(level/2);min=1;from=무소울 | instant | medium | 신품제작; 무소울부터 감소, 최소 1레벨

### X07152 | 미라클위치 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 퀵샌드어택 / 적 1파괴시, 아군과 적군 LP차이만큼 적 필드 행동가능 다음 유닛 1 공방체 감소.
- 특수기술: 퀵샌드어택
- 현재 줄(검토 대상):
  - r1 | 아군과 적군 LP차이만큼 적 필드 행동가능 다음 유닛 1 공방체 감소 | on_kill | 적 1 파괴시 | ∅ | next_enemy_field_unit | modify_stats | ap=-LP차이;dp=-LP차이;hp=-LP차이 | n_turns:1 | medium | 퀵샌드어택; LP차이의 부호·절대값 해석 미확정

### X07153 | 카를로뮤 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 실드어택 : AP 1이상 공격시, 적 유닛과 자신의 DP수치 차이만큼 추가데미지를 준다. / ☆ 상성효과 : / 카를로뮤 → 그레이엄 : DP+1, HP+1, AC-2, / 그레이엄 → 카를로뮤 : AP/HP+1, AC+1. / ☆ 상성카드 : 그레이엄.
- 특수기술: 실드어택
- 현재 줄(검토 대상):
  - r1 | 적 유닛과 자신의 DP수치 차이만큼 추가데미지를 준다 | on_attack | AP ≥ 1 | ∅ | opponent | add_bonus_damage | value=적DP-자신DP | this_attack | medium | 실드어택; 원문에 절대값 표기 없음
  - r2 | DP+1, HP+1 | passive | ∅ | ∅ | opponent | modify_stats | dp=+1;hp=+1 | while_on_field | medium | 상성 방향 카를로뮤→그레이엄; 도착 카드 대상
  - r3 | AC-2 | passive | ∅ | ∅ | opponent | other | ac=-2 | while_on_field | low | 상성효과 AC 의미 미확정
  - r4 | AP/HP+1 | passive | ∅ | ∅ | self | modify_stats | ap=+1;hp=+1 | while_on_field | medium | 상성 방향 그레이엄→카를로뮤; 이 카드에 적용
  - r5 | AC+1 | passive | ∅ | ∅ | self | other | ac=+1 | while_on_field | low | 상성효과 AC 의미 미확정

### X07154 | 리프커터 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 연속공격 : AP1 이상으로 공격시 AP 1 감소후 x2 의 AP로 공격한다. / ☆ 상성효과 : 리프커터 → 숲의이단아 : DP+1, HP+2, AC-1. / ☆ 상성카드 : 숲의이단아.
- 특수기술: 연속공격
- 현재 줄(검토 대상):
  - r1 | AP 1 감소후 x2 의 AP로 공격한다 | on_attack | AP ≥ 1 | ∅ | self | modify_stats | ap=-1 | this_attack | high | 연속공격
  - r2 | x2 의 AP로 공격한다 | on_attack | AP ≥ 1 | ∅ | self | set_attack_power | AP=현재APx2 | this_attack | medium | 연속공격; AP-1 후 계산
  - r3 | DP+1, HP+2 | passive | ∅ | ∅ | opponent | modify_stats | dp=+1;hp=+2 | while_on_field | medium | 상성 방향 리프커터→숲의이단아; 도착 카드 대상
  - r4 | AC-1 | passive | ∅ | ∅ | opponent | other | ac=-1 | while_on_field | low | 상성효과 AC 의미 미확정

### X07155 | 그리마 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 약화공격 : AP1 이상으로 공격시 상대는 AP-1 , DP-1. / ☆ 상성효과 : 그리마 → 배반의기사 : AP/HP+2. / ☆ 상성카드 : 배반의기사.
- 특수기술: 약화공격
- 현재 줄(검토 대상):
  - r1 | 상대는 AP-1 , DP-1 | on_attack | AP ≥ 1 | ∅ | opponent | modify_stats | ap=-1;dp=-1 | this_attack | high | 약화공격
  - r2 | AP/HP+2 | passive | ∅ | ∅ | opponent | modify_stats | ap=+2;hp=+2 | while_on_field | medium | 상성 방향 그리마→배반의기사; 도착 카드 대상

### X07161 | 마리그 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 기술봉쇄 : AP1 이상으로 공격시 상대의 특수기술이 일반기술로 바뀐다. / ☆ 상성효과 : / 마리그 → 배반의기사 : AP+1, HP+2, HC+1, / 배반의기사 → 마리그 : AP+2, HP+1, AC+1. / ☆ 상성카드 : 배반의기사.
- 특수기술: 기술봉쇄
- 현재 줄(검토 대상):
  - r1 | 상대의 특수기술이 일반기술로 바뀐다 | on_attack | AP ≥ 1 | ∅ | opponent | replace_skill | skill=일반기술 | n_turns:1 | high | 기술봉쇄
  - r2 | AP+1, HP+2 | passive | ∅ | ∅ | opponent | modify_stats | ap=+1;hp=+2 | while_on_field | low | 상성 방향 마리그→배반의기사; HC 의미 미확정
  - r3 | AP+2, HP+1 | passive | ∅ | ∅ | self | modify_stats | ap=+2;hp=+1 | while_on_field | low | 상성 방향 배반의기사→마리그; AC 의미 미확정
  - r4 | HC+1 | passive | ∅ | ∅ | opponent | other | hc=+1 | while_on_field | low | 상성효과 HC 의미 미확정
  - r5 | AC+1 | passive | ∅ | ∅ | self | other | ac=+1 | while_on_field | low | 상성효과 AC 의미 미확정

### X07163 | 하이파 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 코인양도 : 자신 파괴시 아군 필드 다음 유닛 코인 1증가. / ☆ 상성효과 : 찰나의승부사에게 AP+1, HP+2, 5% 효과를 주고, 찰나의승부사로부터 AP+1, HP+2효과를 받습니다. / ☆ 상성유닛 : 찰나의승부사.
- 특수기술: 코인양도
- 현재 줄(검토 대상):
  - r1 | 아군 필드 다음 유닛 코인 1증가 | on_destroy | ∅ | ∅ | next_ally_field_unit | modify_coin | coin=+1 | instant | high | 코인양도
  - r2 | 찰나의승부사에게 AP+1, HP+2 | passive | ∅ | ∅ | opponent | modify_stats | ap=+1;hp=+2 | while_on_field | medium | 상성효과; 찰나의승부사 대상
  - r3 | 5% 효과를 주고 | passive | ∅ | ∅ | opponent | other | value=+5% | while_on_field | low | 상성 퍼센트 효과 종류 미확정
  - r4 | 찰나의승부사로부터 AP+1, HP+2효과를 받습니다 | passive | ∅ | ∅ | self | modify_stats | ap=+1;hp=+2 | while_on_field | medium | 상성효과; 찰나의승부사로부터 받는 효과

### X07170 | 힘노틱크리처 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 밴딩어택 : AP 1이상 공격시 자신과 종족이 같은 아군 핸드, 필드 유닛 전체는 AP/HP +1(자신제외) / 1차 강화 카드는 핸드에서 소각장으로 버릴 경우 사용가능한 무소울 1을 생성합니다. / ▶상성효과 / 힘노틱크리처 → 기계병사 : AP+1 / 기계병사 → 힘노틱크리쳐 : HP+1, 코인률+10%
- 특수기술: 밴딩어택
- 현재 줄(검토 대상):
  - r1 | 자신과 종족이 같은 아군 핸드, 필드 유닛 전체는 AP/HP +1(자신제외) | on_attack | AP ≥ 1 | ∅ | all_allies | modify_stats | ap=+1;hp=+1;condition=자신과 같은 종족;exclude=self | n_turns:1 | high | 밴딩어택; 종족 정보는 원문에 없음
  - r2 | 핸드에서 소각장으로 버릴 경우 사용가능한 무소울 1을 생성합니다 | on_discard | 1차 강화 카드 | ∅ | own_player | generate_soul | soul=무소울;count=1;usable=true | instant | high | 1차 강화 유닛 특징
  - r3 | AP+1 | passive | ∅ | ∅ | opponent | modify_stats | ap=+1 | while_on_field | medium | 상성 방향 힘노틱크리처→기계병사; 도착 카드 대상
  - r4 | HP+1 | passive | ∅ | ∅ | self | modify_stats | hp=+1 | while_on_field | low | 상성 방향 기계병사→힘노틱크리처
  - r5 | 코인률+10% | passive | ∅ | ∅ | self | modify_coin | coin_rate=+10% | while_on_field | medium | 상성 방향 기계병사→힘노틱크리처

### X07173 | 뮤턴트라 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 트라이브어택 / AP1이상 공격시 아군 필드 자신을 제외한 같은 종족 유닛수만큼 추 가데미지 / 종족 스페셜 카드들은 특수한 능력을 가지고 있습니다. / 필드에 소환될 시 다음과 같은 효과를 얻습니다. / 트라이브오라 : 아군 필드 자신과 같은 종족의 유닛은 AP/HP +1 (자신제외) / 뮤턴트라는 뮤턴트 종족입니다. 즉, 아군 필드의 뮤턴트라를 제외한 뮤턴트 종족 유닛은 AP/HP+1의 상태를 부여받습니다.
- 특수기술: 트라이브어택
- 현재 줄(검토 대상):
  - r1 | 아군 필드 자신을 제외한 같은 종족 유닛수만큼 추 가데미지 | on_attack | AP ≥ 1 | ∅ | opponent | add_bonus_damage | count=같은종족 아군필드유닛수;exclude=self | this_attack | high | 트라이브어택
  - r2 | 아군 필드 자신과 같은 종족의 유닛은 AP/HP +1 (자신제외) | passive | ∅ | ∅ | all_allies | modify_stats | ap=+1;hp=+1;condition=같은 종족;exclude=self | while_on_field | medium | 트라이브오라; 아군 필드 대상

### X07174 | 포가튼 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 트라이브어택 / AP1이상 공격시 아군 필드 자신을 제외한 같은 종족 유닛수만큼 추 가데미지 / 종족 스페셜 카드들은 특수한 능력을 가지고 있습니다. / 필드에 소환될 시 다음과 같은 효과를 얻습니다. / 트라이브오라 : 아군 필드 자신과 같은 종족의 유닛은 AP/HP +1 (자신제외) / 포가튼은 비스트 종족입니다. 즉, 아군 필드의 포가튼을 제외한 비스트 종족 유닛은 AP/HP+1의 상태를 부여받습니다.
- 특수기술: 트라이브어택
- 현재 줄(검토 대상):
  - r1 | 아군 필드 자신을 제외한 같은 종족 유닛수만큼 추 가데미지 | on_attack | AP ≥ 1 | ∅ | opponent | add_bonus_damage | count=같은종족 아군필드유닛수;exclude=self | this_attack | high | 트라이브어택
  - r2 | 아군 필드 자신과 같은 종족의 유닛은 AP/HP +1 (자신제외) | passive | ∅ | ∅ | all_allies | modify_stats | ap=+1;hp=+1;condition=같은 종족;exclude=self | while_on_field | medium | 트라이브오라; 아군 필드 대상

### X07175 | 퍼스트로드 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 트라이브어택 / AP1이상 공격시 아군 필드 자신을 제외한 같은 종족 유닛수만큼 추 가데미지 / 종족 스페셜 카드들은 특수한 능력을 가지고 있습니다. / 필드에 소환될 시 다음과 같은 효과를 얻습니다. / 트라이브오라 : 아군 필드 자신과 같은 종족의 유닛은 AP/HP +1 (자신제외) / 퍼스트로드는 휴먼 종족입니다. 즉, 아군 필드의 퍼스트로드를 제외한 휴먼 종족 유닛은 AP/HP+1의 상태를 부여받습니다.
- 특수기술: 트라이브어택
- 현재 줄(검토 대상):
  - r1 | 아군 필드 자신을 제외한 같은 종족 유닛수만큼 추 가데미지 | on_attack | AP ≥ 1 | ∅ | opponent | add_bonus_damage | count=같은종족 아군필드유닛수;exclude=self | this_attack | high | 트라이브어택
  - r2 | 아군 필드 자신과 같은 종족의 유닛은 AP/HP +1 (자신제외) | passive | ∅ | ∅ | all_allies | modify_stats | ap=+1;hp=+1;condition=같은 종족;exclude=self | while_on_field | medium | 트라이브오라; 아군 필드 대상

### X07176 | 레베카 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 리더쉽어택 / AP1이상 공격시 아군 필드 자신을 제외한 같은 소속 유닛수만큼 추가 데미지 / 소속 스페셜 카드들은 특수한 능력을 가지고 있습니다. / 필드에 소환될 시 다음과 같은 효과를 얻습니다. / 리더쉽오라 : 아군 필드 자신과 같은 소속의 유닛은 AP/HP +1 (자신제외) / 레베카는 위자드 소속입니다. 즉, 아군 필드의 레베카를 제외한 위자드 소속 유닛은 AP/HP+1의 상태를 부여받습니다.
- 특수기술: 리더쉽어택
- 현재 줄(검토 대상):
  - r1 | 아군 필드 자신을 제외한 같은 소속 유닛수만큼 추가 데미지 | on_attack | AP ≥ 1 | ∅ | opponent | add_bonus_damage | count=같은소속 아군필드유닛수;exclude=self | this_attack | high | 리더쉽어택
  - r2 | 아군 필드 자신과 같은 소속의 유닛은 AP/HP +1 (자신제외) | passive | ∅ | ∅ | all_allies | modify_stats | ap=+1;hp=+1;condition=같은 소속;exclude=self | while_on_field | medium | 리더쉽오라; 위자드 소속

### X07177 | 판타즈믹켈피 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 돌진공격 : 상대를 공격시 자신의 AP에 DP를 더해 공격. / ☆ 상성효과 : / 판타즈믹켈피 → 더블카라베드N : DP/HP+2, C+2, / 더블카라베드N → 판타즈믹켈피 : AP/HP+2, C+2. / ☆ 상성카드 : 더블카라베드N.
- 특수기술: 돌진공격
- 현재 줄(검토 대상):
  - r1 | 자신의 AP에 DP를 더해 공격 | on_attack | ∅ | ∅ | self | set_attack_power | AP+DP | this_attack | high | 돌진공격
  - r2 | DP/HP+2 | passive | ∅ | ∅ | opponent | modify_stats | dp=+2;hp=+2 | while_on_field | low | 상성 방향 판타즈믹켈피→더블카라베드N; C 의미 미확정
  - r3 | AP/HP+2 | passive | ∅ | ∅ | self | modify_stats | ap=+2;hp=+2 | while_on_field | low | 상성 방향 더블카라베드N→판타즈믹켈피; C 의미 미확정
  - r4 | 판타즈믹켈피 → 더블카라베드N : DP/HP+2, C+2 | passive | ∅ | ∅ | opponent | other | c=+2 | while_on_field | low | 상성효과 C 의미 미확정
  - r5 | 더블카라베드N → 판타즈믹켈피 : AP/HP+2, C+2 | passive | ∅ | ∅ | self | other | c=+2 | while_on_field | low | 상성효과 C 의미 미확정

### X07179 | 코도르 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 연속공격 : AP1 이상으로 공격시 AP 1 감소후 x2 의 AP로 공격한다. / ☆ 상성효과 : 작은성주에게 AP/HP+2, +10%의 효과를 줍니다. / ☆ 상성유닛 : 작은성주.
- 특수기술: 연속공격
- 현재 줄(검토 대상):
  - r1 | AP 1 감소후 x2 의 AP로 공격한다 | on_attack | AP ≥ 1 | ∅ | self | modify_stats | ap=-1 | this_attack | high | 연속공격
  - r2 | x2 의 AP로 공격한다 | on_attack | AP ≥ 1 | ∅ | self | set_attack_power | AP=현재APx2 | this_attack | medium | 연속공격; AP-1 후 계산
  - r3 | 작은성주에게 AP/HP+2 | passive | ∅ | ∅ | opponent | modify_stats | ap=+2;hp=+2 | while_on_field | medium | 상성효과; 작은성주 대상
  - r4 | +10%의 효과를 줍니다 | passive | ∅ | ∅ | opponent | other | value=+10% | while_on_field | low | 상성 퍼센트 효과 종류 미확정

### X07180 | 퍼스트블러드 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 트라이브어택 / AP1이상 공격시 아군 필드 자신을 제외한 같은 종족 유닛수만큼 추 가데미지 / 종족 스페셜 카드들은 특수한 능력을 가지고 있습니다. / 필드에 소환될 시 다음과 같은 효과를 얻습니다. / 트라이브오라 : 아군 필드 자신과 같은 종족의 유닛은 AP/HP +1 (자신제외) / 퍼스트블러드는 뱀파이어 종족입니다. 즉, 아군 필드의 퍼스트블러드를 제외한 뱀파이어 종족 유닛은 AP/HP+1의 상태를 부여받습니다.
- 특수기술: 트라이브어택
- 현재 줄(검토 대상):
  - r1 | 아군 필드 자신을 제외한 같은 종족 유닛수만큼 추 가데미지 | on_attack | AP ≥ 1 | ∅ | opponent | add_bonus_damage | count=같은종족 아군필드유닛수;exclude=self | this_attack | high | 트라이브어택
  - r2 | 아군 필드 자신과 같은 종족의 유닛은 AP/HP +1 (자신제외) | passive | ∅ | ∅ | all_allies | modify_stats | ap=+1;hp=+1;condition=같은 종족;exclude=self | while_on_field | medium | 트라이브오라; 뱀파이어 종족

### X07181 | 수피아 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 트라이브어택 / AP1이상 공격시 아군 필드 자신을 제외한 같은 종족 유닛수만큼 추 가데미지 / 종족 스페셜 카드들은 특수한 능력을 가지고 있습니다. / 필드에 소환될 시 다음과 같은 효과를 얻습니다. / 트라이브오라 : 아군 필드 자신과 같은 종족의 유닛은 AP/HP +1 (자신제외) / 수피아는 페어리 종족입니다. 즉, 아군 필드의 수피아를 제외한 페어리 종족 유닛은 AP/HP+1의 상태를 부여받습니다.
- 특수기술: 트라이브어택
- 현재 줄(검토 대상):
  - r1 | AP1이상 공격시 아군 필드 자신을 제외한 같은 종족 유닛수만큼 추 가데미지 | on_attack | AP ≥ 1 | ∅ | opponent | add_bonus_damage | count=같은 종족 아군 유닛 수 | this_attack | medium | 트라이브어택; 띄어쓰기 분리된 '추 가데미지'는 추가데미지로 해석
  - r2 | 아군 필드 자신과 같은 종족의 유닛은 AP/HP +1 (자신제외) | passive | ∅ | ∅ | all_allies | modify_stats | ap=+1;hp=+1 | while_on_field | medium | 트라이브오라; 자신을 제외한 같은 종족 아군 유닛 대상

### X07182 | 폴제레이 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 트라이브어택 / AP1이상 공격시 아군 필드 자신을 제외한 같은 종족 유닛수만큼 추 가데미지 / 종족 스페셜 카드들은 특수한 능력을 가지고 있습니다. / 필드에 소환될 시 다음과 같은 효과를 얻습니다. / 트라이브오라 : 아군 필드 자신과 같은 종족의 유닛은 AP/HP +1 (자신제외) / 폴제레이는 크리처 종족입니다. 즉, 아군 필드의 폴제레이를 제외한 크리처 종족 유닛은 AP/HP+1의 상태를 부여받습니다.
- 특수기술: 트라이브어택
- 현재 줄(검토 대상):
  - r1 | AP1이상 공격시 아군 필드 자신을 제외한 같은 종족 유닛수만큼 추 가데미지 | on_attack | AP ≥ 1 | ∅ | opponent | add_bonus_damage | count=같은 종족 아군 유닛 수 | this_attack | medium | 트라이브어택
  - r2 | 아군 필드 자신과 같은 종족의 유닛은 AP/HP +1 (자신제외) | passive | ∅ | ∅ | all_allies | modify_stats | ap=+1;hp=+1 | while_on_field | medium | 트라이브오라; 자신을 제외한 같은 종족 아군 유닛 대상

### X07183 | 꼬마하시르 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 용맹공격 : 자신보다 높거나 같은 레벨을 공격시 자신의 AP+1. / ☆ 상성효과 : 코인률+20%. / ☆ 상성카드 : 하실바.
- 특수기술: 용맹공격
- 현재 줄(검토 대상):
  - r1 | 자신보다 높거나 같은 레벨을 공격시 자신의 AP+1 | on_attack | 상대 레벨 ≥ 자신 레벨 | ∅ | opponent | add_bonus_damage | 1 | this_attack | high | 용맹공격은 AP 자체 변경이 아닌 추가 데미지
  - r2 | 코인률+20% | passive | ∅ | ∅ | self | modify_coin | coin_rate=+20% | while_on_field | medium | 상성효과; 하실바

### X07184 | 꼬마오덴 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 기술봉쇄 : AP1 이상으로 공격시 상대의 특수기술이 일반기술로 바뀐다. / ☆ 상성효과 : 코인률+20%. / ☆ 상성카드 : 오데나사스.
- 특수기술: 기술봉쇄
- 현재 줄(검토 대상):
  - r1 | AP1 이상으로 공격시 상대의 특수기술이 일반기술로 바뀐다 | on_attack | AP ≥ 1 | ∅ | opponent | replace_skill | special_skill=일반기술 | this_attack | medium | 기술봉쇄; 교체 지속범위가 별도 명시되지 않아 사용 턴 규칙 적용
  - r2 | 코인률+20% | passive | ∅ | ∅ | self | modify_coin | coin_rate=+20% | while_on_field | medium | 상성효과; 오데나사스

### X07185 | 리틀캣 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 저주공격 : AP1 이상으로 공격시 상대 AP-2 , DP-2. / ☆ 상성효과 : 코인률+20%. / ☆ 상성카드 : 다크캣.
- 특수기술: 저주공격
- 현재 줄(검토 대상):
  - r1 | AP1 이상으로 공격시 상대 AP-2 , DP-2 | on_attack | AP ≥ 1 | ∅ | opponent | modify_stats | ap=-2;dp=-2 | this_attack | high | 저주공격
  - r2 | 코인률+20% | passive | ∅ | ∅ | self | modify_coin | coin_rate=+20% | while_on_field | medium | 상성효과; 다크캣

### X07186 | 치와 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 기술간파 / AP1 이상으로 공격시 적군 기술 보유 유닛이면 AP,DP = 0이 된다. / 상성카드 : 위자드독 / 상성효과 : AP/HP+1
- 특수기술: 기술간파
- 현재 줄(검토 대상):
  - r1 | AP1 이상으로 공격시 적군 기술 보유 유닛이면 AP,DP = 0이 된다 | on_attack | AP ≥ 1; 적군 기술 보유 유닛 | ∅ | opponent | set_stats | ap=0;dp=0 | this_attack | high | 기술간파
  - r2 | AP/HP+1 | passive | ∅ | ∅ | self | modify_stats | ap=+1;hp=+1 | while_on_field | medium | 상성효과; 위자드독

### X07187 | 이오레인 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 방어이용 : AP1 이상으로 공격시 상대의 DP를 자신의 AP에 더해 HP를 직접 공격한다. / ☆ 상성효과 : 이오레인 → 사냥개 : AP/HP+1, DC-3, 코인확률+10%, 사냥개 → 이오레인 : AP/HP+1, C+1, 코인확률+10%. / ☆ 상성카드 : 사냥개.
- 특수기술: 방어이용
- 현재 줄(검토 대상):
  - r1 | AP1 이상으로 공격시 상대의 DP를 자신의 AP에 더해 HP를 직접 공격한다 | on_attack | AP ≥ 1 | ∅ | self | set_attack_power | AP+상대DP | this_attack | high | 방어이용; 공격 수치 계산
  - r2 | HP를 직접 공격한다 | on_attack | AP ≥ 1 | ∅ | opponent | ignore_dp | ∅ | this_attack | high | 방어이용
  - r3 | 이오레인 → 사냥개 : AP/HP+1 | passive | ∅ | ∅ | opponent | modify_stats | ap=+1;hp=+1 | while_on_field | medium | 이오레인 → 사냥개 방향 상성
  - r4 | DC-3 | passive | ∅ | ∅ | opponent | modify_coin | dp_coin=-3 | while_on_field | medium | 이오레인 → 사냥개; DC 엔진 의미 미확정; C/AC/DC/HC=코인 계열(사용자 확인 12-10)
  - r5 | 이오레인 → 사냥개 : AP/HP+1, DC-3, 코인확률+10% | passive | ∅ | ∅ | opponent | modify_coin | coin_rate=+10% | while_on_field | medium | 이오레인 → 사냥개 방향 상성
  - r6 | 사냥개 → 이오레인 : AP/HP+1 | passive | ∅ | ∅ | self | modify_stats | ap=+1;hp=+1 | while_on_field | medium | 사냥개 → 이오레인 방향 상성
  - r7 | C+1 | passive | ∅ | ∅ | self | modify_coin | coin=+1 | while_on_field | medium | 사냥개 → 이오레인; C 엔진 의미 미확정; C/AC/DC/HC=코인 계열(사용자 확인 12-10)
  - r8 | 사냥개 → 이오레인 : AP/HP+1, C+1, 코인확률+10% | passive | ∅ | ∅ | self | modify_coin | coin_rate=+10% | while_on_field | medium | 사냥개 → 이오레인 방향 상성

### X07188 | 발락사스 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 연속공격 / AP1 이상으로 공격시 AP 1 감소후 x2 의 AP로 공격한다. / 해당 시크릿카드는 최초 소환시 응축상태를 3턴간 부여되어 소환됩니다. / 응축상태 : 소울코스트시 자신의 유지비 1개를 유소울로 바꾼다(즉 매턴 유지비가 1씩 줄어듭니다)
- 특수기술: 연속공격
- 현재 줄(검토 대상):
  - r1 | AP 1 감소후 x2 의 AP로 공격한다 | on_attack | AP ≥ 1 | ∅ | self | set_attack_power | (AP-1)x2 | this_attack | high | 연속공격
  - r2 | 최초 소환시 응축상태를 3턴간 부여되어 소환됩니다 | on_summon | ∅ | ∅ | self | apply_status | status=응축 | n_turns:3 | high | 시크릿카드 공통 응축상태
  - r3 | 소울코스트시 자신의 유지비 1개를 유소울로 바꾼다 | on_soul_cost | 응축상태 | ∅ | self | convert_soul | 유지비 1개를 유소울로 변환 | n_turns:3 | medium | 응축상태 설명; 상태 지속 중 매 소울코스트에 적용

### X07189 | 피닉스킬러 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 화염공격 / AP1 이상으로 공격시 상대는 DP-1, HP-1(DP에 막힐 시 무효) / 해당 시크릿카드는 최초 소환시 응축상태를 3턴간 부여되어 소환됩니다. / 응축상태 : 소울코스트시 자신의 유지비 1개를 유소울로 바꾼다(즉 매턴 유지비가 1씩 줄어듭니다)
- 특수기술: 화염공격
- 현재 줄(검토 대상):
  - r1 | AP1 이상으로 공격시 상대는 DP-1, HP-1(DP에 막힐 시 무효) | on_attack | AP ≥ 1; DP에 막히지 않음 | ∅ | opponent | modify_stats | dp=-1;hp=-1 | this_attack | medium | 화염공격; DP에 막히면 두 수치 감소 모두 무효
  - r2 | 최초 소환시 응축상태를 3턴간 부여되어 소환됩니다 | on_summon | ∅ | ∅ | self | apply_status | status=응축 | n_turns:3 | high | 시크릿카드 공통 응축상태
  - r3 | 소울코스트시 자신의 유지비 1개를 유소울로 바꾼다 | on_soul_cost | 응축상태 | ∅ | self | convert_soul | 유지비 1개를 유소울로 변환 | n_turns:3 | medium | 응축상태 설명

### X07190 | 제나웨이 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 소울트렌스 / AP1이상으로 공격시, 상대 유닛의 무소울 수만큼 AP를 더해서 공격. / 해당 시크릿카드는 최초 소환시 응축상태를 3턴간 부여되어 소환됩니다. / 응축상태 : 소울코스트시 자신의 유지비 1개를 유소울로 바꾼다(즉 매턴 유지비가 1씩 줄어듭니다)
- 특수기술: 소울트렌스
- 현재 줄(검토 대상):
  - r1 | AP1이상으로 공격시, 상대 유닛의 무소울 수만큼 AP를 더해서 공격 | on_attack | AP ≥ 1 | ∅ | self | set_attack_power | AP+상대 유닛 무소울 수 | this_attack | high | 소울트렌스
  - r2 | 최초 소환시 응축상태를 3턴간 부여되어 소환됩니다 | on_summon | ∅ | ∅ | self | apply_status | status=응축 | n_turns:3 | high | 시크릿카드 공통 응축상태
  - r3 | 소울코스트시 자신의 유지비 1개를 유소울로 바꾼다 | on_soul_cost | 응축상태 | ∅ | self | convert_soul | 유지비 1개를 유소울로 변환 | n_turns:3 | medium | 응축상태 설명

### X07191 | 소울해커 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 방어이용 / AP1 이상으로 공격시 상대의 DP를 자신의 AP에 더해 HP를 직접 공격한다. / 해당 시크릿카드는 최초 소환시 응축상태를 3턴간 부여되어 소환됩니다. / 응축상태 : 소울코스트시 자신의 유지비 1개를 유소울로 바꾼다(즉 매턴 유지비가 1씩 줄어듭니다)
- 특수기술: 방어이용
- 현재 줄(검토 대상):
  - r1 | 상대의 DP를 자신의 AP에 더해 | on_attack | AP ≥ 1 | ∅ | self | set_attack_power | AP+상대DP | this_attack | high | 방어이용
  - r2 | HP를 직접 공격한다 | on_attack | AP ≥ 1 | ∅ | opponent | ignore_dp | ∅ | this_attack | high | 방어이용
  - r3 | 최초 소환시 응축상태를 3턴간 부여되어 소환됩니다 | on_summon | ∅ | ∅ | self | apply_status | status=응축 | n_turns:3 | high | 시크릿카드 공통 응축상태
  - r4 | 소울코스트시 자신의 유지비 1개를 유소울로 바꾼다 | on_soul_cost | 응축상태 | ∅ | self | convert_soul | 유지비 1개를 유소울로 변환 | n_turns:3 | medium | 응축상태 설명

### X07192 | 에쿠보브 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 일격필살 / AP1이상으로 공격시, 적 유니트 코인이 모두 앞 면이면 상대유닛 파괴. / 해당 시크릿카드는 최초 소환시 응축상태를 3턴간 부여되어 소환됩니다. / 응축상태 : 소울코스트시 자신의 유지비 1개를 유소울로 바꾼다(즉 매턴 유지비가 1씩 줄어듭니다)
- 특수기술: 일격필살
- 현재 줄(검토 대상):
  - r1 | 적 유니트 코인이 모두 앞 면이면 상대유닛 파괴 | on_attack | AP ≥ 1; 적 유닛 코인이 모두 앞면 | ∅ | opponent | destroy | ∅ | instant | high | 일격필살
  - r2 | 최초 소환시 응축상태를 3턴간 부여되어 소환됩니다 | on_summon | ∅ | ∅ | self | apply_status | status=응축 | n_turns:3 | high | 시크릿카드 공통 응축상태
  - r3 | 소울코스트시 자신의 유지비 1개를 유소울로 바꾼다 | on_soul_cost | 응축상태 | ∅ | self | convert_soul | 유지비 1개를 유소울로 변환 | n_turns:3 | medium | 응축상태 설명
