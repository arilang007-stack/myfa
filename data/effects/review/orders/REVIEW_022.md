# REVIEW_022 — 효과 26개 재검수 (X01261 ~ X01290, 종류: 인첸트)

이 작업은 **이미 만들어진 효과 표를 원문과 다시 대조해 틀린 곳을 찾는 일**이다. 새로 분류하는 일이 아니다. 이전 맥락은 없다고 생각하고 아래 순서를 **번호대로** 따른다.

## 순서
1. **`data/effects/review/REVIEW_RULES.md`를 끝까지 읽는다.** 판정 기준·오류 유형·출력 형식이 거기 있다. (읽지 않고 시작하면 결과를 쓸 수 없다.)
2. **`data/effects/orders/LITE_RULES.md`를 끝까지 읽는다.** 허용 값(trigger/target/operation/duration)과 확정 규칙이 거기 있다.
3. 이 파일 아래의 ID 블록을 **위에서부터 하나씩** 읽는다. 블록마다 REVIEW_RULES 3장의 순서(원문 조각 나누기 → 조각마다 대응 줄 찾기 → 줄 점검 → 판정)를 **실제로 수행**한다. 코드·키워드 검색으로 자동 판정하지 않는다.
4. ID마다 판정 한 줄을 `data/effects/review/results/REVIEW_022_verdict.csv`에 쓴다 (OK / FIX / ASK).
5. FIX인 ID는 **그 ID의 줄 전체를 고친 버전**으로 `data/effects/review/results/REVIEW_022_fixrows.csv`에 쓴다 (12열 표준 형식, REVIEW_RULES 6장).
6. 제출 전에 REVIEW_RULES 8장의 자체 점검을 한다.
7. `data/effects/PROGRESS.md` 맨 아래에 한 줄 추가하고, 작업 브랜치 `chatgpt-workspace`에만 저장한다(`main`은 읽기 전용). 그다음 **멈추고** 보고한다. 다음 주문서는 사용자가 지시할 때만 시작한다.

- 결과 파일 1: `data/effects/review/results/REVIEW_022_verdict.csv`
- 결과 파일 2: `data/effects/review/results/REVIEW_022_fixrows.csv` (FIX가 하나도 없으면 헤더만 있는 파일)
- 보고 형식(한 줄): `REVIEW_022 완료. ID 26/26, OK a / FIX b / ASK c, 불확실: X0….`
- 이 파일에 있는 ID만 다룬다. 다른 ID·다른 파일의 내용을 가져와 섞지 않는다.

## 줄 표기법
현재 줄은 `r번호 | source_span | trigger | condition | cost | target | operation | value | duration | confidence | note` 순서다. `∅`는 빈칸이다. 원문의 `/`는 카드 위 줄바꿈 자리이므로 문장을 이어서 읽는다.

---

### X01261 | 결사의전장 | 인첸트 | 카드 1장
- 효과문: 슬롯 유닛에게 열사 상태와 모래 / 지옥 상태를 인첸트 유지턴만큼 / 부여한 후 인첸트를 다음 슬롯으 / 로 이동시킨다.
- 능력_규칙설명: ★ 열사 상태 : 소울코스트시 자신의 유소울 1개를 무소울로 교체. / ★ 모래지옥 상태 : 아군 적군 백필드에 위치한 모래언덕 수만큼 자신의 AP/HP 감소
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 열사 상태와 모래지옥 상태를 인첸트 유지턴만큼부여 | on_enchant | ∅ | ∅ | slot_unit | apply_status | status=열사,모래지옥;turns=유지턴 | variable_turns | high | 인첸트1210(Opus)
  - r2 | 인첸트를 다음 슬롯으로 이동 | on_enchant | ∅ | ∅ | slot_enchant | move_card | destination=다음 슬롯 | instant | high | 인첸트1210(Opus)

### X01266 | 심해의성소 | 인첸트 | 카드 1장
- 효과문: 슬롯의 터틀 종족 유닛 1을 아군 / 핸드, 필드, 백필드에 위치한 "심 / 해" 이름이 포함된 카드 수만큼 / AP/HP가 최대 3)까지 영구히 증가 / 한 "심해의주인"으로 교체한다.
- 능력_규칙설명: ▶ 슬롯 유닛이 터틀 종족 유닛이 아니면 발동안함.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | "심해의주인"으로 교체 | on_enchant | 슬롯 터틀; APHP +min(심해 카드 수,3) 영구 | ∅ | slot_unit | transform_card | card=심해의주인;ap=hp=+min(심해 수,3) | instant | high | 인첸트1210(Opus)

### X01267 | 늑인의포효 | 인첸트 | 카드 1장
- 효과문: 슬롯 유닛이 라이칸스롭종족이 아 / 니면 슬롯 유닛을 라이칸스롭 종 / 족으로 영구 변경한 후 슬롯 유닛 / 에게 폭주 상태를 1턴 부여하고, / 슬롯 유닛이 라이칸스롭 종족이면 / 슬롯 유닛에게 스피시즈 상태를 / 3턴간 부여한다.
- 능력_규칙설명: ★ 스피시즈 상태 : 아군 필드, 핸드 유닛 중 자신과 같은 종족 유닛 수(자신 포함)에 따라 공방체 증가.유닛1 : AP+1.유닛2 : AP+1, HP+1.유닛3 : AP+1, DP+1, HP+1.유닛4 : AP+2, DP+1, HP+1.유닛5 : AP+2, DP+1, HP+2.유닛6 : AP+2, DP+2, HP+2.유닛7 : AP+3, DP+2, HP+2.유닛8 : AP+3, DP+2, HP+3.유닛9 : AP+3, DP+3, HP+3.유닛10 : AP+4, DP+3, HP+3. / ★ 폭주 상태 : 상태가 부여된 유닛은 자신의 [4 - 킬수]의 절대값만큼 AP/HP 증가.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 라이칸스롭 종족으로 영구 변경 | on_enchant | 라이칸스롭 아님 | ∅ | slot_unit | change_race | race=라이칸스롭 | permanent | high | 인첸트1210(Opus)
  - r2 | 폭주 상태를 1턴 부여 | on_enchant | 라이칸스롭 아님 | ∅ | slot_unit | apply_status | status=폭주 | n_turns:1 | high | 인첸트1210(Opus)
  - r3 | 스피시즈 상태를3턴간 부여 | on_enchant | 라이칸스롭 | ∅ | slot_unit | apply_status | status=스피시즈 | n_turns:3 | high | 인첸트1210(Opus)

### X01268 | 참모와요새 | 인첸트 | 카드 1장
- 효과문: 슬롯 카드가 유닛이면, 아군 백필 / 드에 위치한 "요새" 이름이 포함 / 된 지형수만큼 적 필드 유닛1에게 / HP 데미지 후 아군 백필드 지형 / 1을 아군 핸드 빈공간으로 이동. / ※ 발동시 슬롯 유닛이 암흑 또는 / 대지유닛속성이면 다음턴 생성 무 / 소울을 1 증가시킨다.
- 능력_규칙설명: ※ 코인 수치는 C 마크 앞, 코인수는 C 마크 뒤에 있는 수치입니다.예) +5C2 코인은, 5코인수치와 2코인수를 가진 코인이라는 뜻입니다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 적 필드 유닛1에게HP 데미지 | on_enchant | 슬롯 유닛; 값=아군 요새 지형 수 | ∅ | enemy_field_unit_1 | deal_damage | hp=요새 지형 수 | instant | high | 인첸트1210(Opus)
  - r2 | 아군 백필드 지형1을 아군 핸드 빈공간으로 이동 | on_enchant | ∅ | ∅ | ally_backfield_terrain | move_card | destination=아군 핸드 빈공간;count=1 | instant | high | 인첸트1210(Opus)
  - r3 | 다음턴 생성 무소울을 1 증가 | on_enchant | 슬롯 암흑 또는 대지 | ∅ | own_player | generate_soul | no_soul=+1;when=다음턴 | n_turns:1 | high | 인첸트1210(Opus)

### X01269 | 여왕의탄식 | 인첸트 | 카드 1장
- 효과문: 슬롯 대지속성 유닛의 코인수가 1 / 이고 최대 코인수치가 3이하면 슬 / 롯 유닛의 코인수를 2 증가시키고 / 슬롯 유닛의 최대 코인수치가 4이 / 상이면 코인 수를 1 증가시킨다. / ※ 발동시 슬롯 유닛이 아이템을 / 장착했다면 추가로 AP/HP 1 증가
- 능력_규칙설명: ▶ 에르티마엘 : ⓝ,0+C5 / 0 / 1.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 슬롯 유닛의 코인수를 2 증가 | on_enchant | 슬롯 대지; 코인수 1; 최대 코인수치 ≤3 | ∅ | slot_unit | modify_coin | coin_count=+2 | n_turns:1 | high | 인첸트1210(Opus)
  - r2 | 코인 수를 1 증가 | on_enchant | 최대 코인수치 ≥4 | ∅ | slot_unit | modify_coin | coin_count=+1 | n_turns:1 | high | 인첸트1210(Opus)
  - r3 | 추가로 APHP 1 증가 | on_enchant | 아이템 장착 | ∅ | slot_unit | modify_stats | ap=+1;hp=+1 | n_turns:1 | high | 인첸트1210(Opus)

### X01270 | 패장의보고 | 인첸트 | 카드 1장
- 효과문: 슬롯 유닛이 무속성이면 슬롯 유 / 닛1을 "에르티마엘"로 교체하고 / 슬롯 유닛이 무속성이 아니면 슬 / 롯 유닛을 무속성으로 영구히 변 / 경한 후 행동불능시킨다.
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | "에르티마엘"로 교체 | on_enchant | 슬롯 무속성 | ∅ | slot_unit | transform_card | card=에르티마엘 | instant | high | 인첸트1210(Opus)
  - r2 | 무속성으로 영구히 변경 | on_enchant | 무속성 아님 | ∅ | slot_unit | change_attribute | attribute=무속성 | permanent | high | 인첸트1210(Opus)
  - r3 | 행동불능 | on_enchant | ∅ | ∅ | slot_unit | apply_status | status=행동불능 | n_turns:1 | high | 인첸트1210(Opus)

### X01271 | 하늘호수 | 인첸트 | 카드 1장
- 효과문: 슬롯 카드가 마법이면 적 다음턴 / 생성하는 무소울을 2 증가시키고 / 슬롯 카드가 유닛이면 적 다음턴 / 생성하는 무소울을 1 증가시킨다.
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 적 다음턴생성하는 무소울을 2 증가 | on_enchant | 슬롯 카드가 마법 | ∅ | enemy_player | generate_soul | no_soul=+2;when=다음턴 | n_turns:1 | high | 인첸트1210(Opus)
  - r2 | 적 다음턴생성하는 무소울을 1 증가 | on_enchant | 슬롯 카드가 유닛 | ∅ | enemy_player | generate_soul | no_soul=+1;when=다음턴 | n_turns:1 | high | 인첸트1210(Opus)

### X01272 | 번개맞은나무 | 인첸트 | 카드 1장
- 효과문: 슬롯 유닛이 아티팩트 종족이면, / 아군 필드 맨 뒤에 "메리오트" 유 / 닛 1을 행동불능으로 소환하고, / 슬롯 유닛이 아티팩트 종족이 아 / 니면, 아티팩트 종족으로 영구히 / 변경한 후 AP/HP를 1 증가시킨다.
- 능력_규칙설명: ▶ 메리오트 : ●●, 2+3C1 / 0 / 3-C1.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | "메리오트" 유닛 1을 행동불능으로 소환 | on_enchant | 슬롯 아티팩트 | ∅ | last_ally_field_unit | create_card | card=메리오트;state=행동불능 | instant | high | 인첸트1210(Opus)
  - r2 | 아티팩트 종족으로 영구히변경 | on_enchant | 아티팩트 아님 | ∅ | slot_unit | change_race | race=아티팩트 | permanent | high | 인첸트1210(Opus)
  - r3 | APHP를 1 증가 | on_enchant | ∅ | ∅ | slot_unit | modify_stats | ap=+1;hp=+1 | n_turns:1 | high | 인첸트1210(Opus)

### X01273 | 지옥의풍경 | 인첸트 | 카드 1장
- 효과문: 슬롯 카드가 "산불"이거나 "불의 / 산"이면 아군 백필드 맨 뒤에 "불 / 지옥의계곡" 지형 1을 생성하고 / 슬롯 카드가 데몬 종족 유닛이면, / 슬롯 유닛 AP/HP를 1 증가시킨다.
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | "불지옥의계곡" 지형 1을 생성 | on_enchant | 슬롯 카드가 산불 또는 불의산 | ∅ | ally_backfield_terrain | create_card | card=불지옥의계곡;position=아군 백필드 맨 뒤 | instant | high | 인첸트1210(Opus)
  - r2 | 슬롯 유닛 APHP를 1 증가 | on_enchant | 슬롯 데몬 | ∅ | slot_unit | modify_stats | ap=+1;hp=+1 | n_turns:1 | high | 인첸트1210(Opus)

### X01274 | 바람의슬픔 | 인첸트 | 카드 1장
- 효과문: 슬롯 카드가 일루젼 종족 마법이 / 면 아군 필드 맨 뒤와 아군 핸드 / 빈공간 1에 각각 "윈드메이커A" / 를 소환한다.
- 능력_규칙설명: ▶ 윈드메이커A : ●●○, 1x6C1 / 0+C1 / 5+C2.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 아군 필드 맨 뒤와 아군 핸드빈공간 1에 각각 "윈드메이커A"를 소환 | on_enchant | 슬롯 일루젼 마법 | ∅ | last_ally_field_unit | create_card | card=윈드메이커A | instant | high | 인첸트1210(Opus)
  - r2 | 아군 핸드빈공간 1에 | on_enchant | ∅ | ∅ | ally_hand_all | create_card | card=윈드메이커A;count=1 | instant | high | 인첸트1210(Opus)

### X01275 | 기묘한숲 | 인첸트 | 카드 1장
- 효과문: 슬롯 카드가 플랜트 종족 유닛이 / 면 광분공격이 영구 부여된 "빈" / 으로 교체하고, 슬롯 카드가 플랜 / 트 종족 마법이면 유지비가 영구 / 히 2 감소된 "빈로드"로 교체.
- 능력_규칙설명: ▶ 빈 : 야수, ●●, 1+C2 / 0 / 3+C2.▶ 빈로드 : 만능, ●●○○○○, 9-C5 / 2xC1 / 7+C5
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 광분공격이 영구 부여된 "빈"으로 교체 | on_enchant | 슬롯 플랜트 유닛 | ∅ | slot_unit | transform_card | card=빈(광분공격 영구) | instant | high | 인첸트1210(Opus)
  - r2 | 유지비가 영구히 2 감소된 "빈로드"로 교체 | on_enchant | 슬롯 플랜트 마법 | ∅ | slot_card | transform_card | card=빈로드(유지비 -2 영구) | instant | high | 인첸트1210(Opus)

### X01276 | 강철의장벽 | 인첸트 | 카드 1장
- 효과문: 슬롯 카드가 적 핸드 아이템수 이 / 하인 레벨일 때(장착한 아이템 제 / 외)슬롯 카드가 마법이면 아군 덱 / 맨 뒤에 1레벨 증가후 이동시키고. / 슬롯 카드가 유닛이면 적 핸드 빈 / 공간에 NCS소울로 이동시킨다.
- 능력_규칙설명: ▶ 비스트아이 : 해당 인첸트 유지 턴수가 0이 되면, 아군 필드 유닛 전체 파괴.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 아군 덱맨 뒤에 1레벨 증가후 이동 | on_enchant | 슬롯 레벨 ≤ 적 핸드 아이템 수; 마법 | ∅ | slot_card | move_card | destination=아군 덱 맨 뒤;level=+1 | instant | high | 인첸트1210(Opus)
  - r2 | 적 핸드 빈공간에 NCS소울로 이동 | on_enchant | 유닛 | ∅ | slot_unit | move_card | destination=적 핸드 빈공간;soul=NCS | instant | high | 인첸트1210(Opus)

### X01277 | 끝없는협곡 | 인첸트 | 카드 1장
- 효과문: 아군 슬롯 1에 "비스트아이" 인첸 / 트 존재시 아군 핸드카드 1을 1레 / 벨 증가한 슬롯 카드로 교체한 후 / 슬롯 카드를 파괴하고 아군 슬롯 / 1에 위치한 "비스트아이" 인첸트 / 유지턴이 3이상이면 "비스트아이" / 인첸트 유지턴을 1 감소시킨다.
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 아군 핸드카드 1을 1레벨 증가한 슬롯 카드로 교체 | on_enchant | 아군 1번 슬롯에 비스트아이 | ∅ | ally_hand_card_one | transform_card | card=슬롯 카드 복사(+1레벨) | instant | high | 인첸트1210(Opus)
  - r2 | 슬롯 카드를 파괴 | on_enchant | ∅ | ∅ | slot_card | destroy | ∅ | instant | high | 인첸트1210(Opus)
  - r3 | "비스트아이" 인첸트 유지턴을 1 감소 | on_enchant | 비스트아이 유지턴 ≥3 | ∅ | slot_enchant | modify_enchant_duration | turns=-1;which=아군 1번 슬롯 비스트아이 | instant | high | 인첸트1210(Opus)

### X01278 | 트윙클성소 | 인첸트 | 카드 1장
- 효과문: 슬롯 유닛이 트윙클 소속이 아니 / 면 트윙클 소속으로 영구히 변경 / 하고, 슬롯 유닛이 이미 트윙클 / 소속이면 적 필드 맨 뒤 유닛 1에 / 게 슬롯 유닛의 AP 절반(내림)만 / 큼 HP 데미지를 준다.
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 트윙클 소속으로 영구히 변경 | on_enchant | 트윙클 아님 | ∅ | slot_unit | change_affiliation | affiliation=트윙클 | permanent | high | 인첸트1210(Opus)
  - r2 | 적 필드 맨 뒤 유닛 1에게 슬롯 유닛의 AP 절반(내림)만큼 HP 데미지 | on_enchant | 트윙클 | ∅ | last_enemy_field_unit | deal_damage | hp=floor(슬롯 AP/2) | instant | high | 인첸트1210(Opus)

### X01279 | 심리전 | 인첸트 | 카드 1장
- 효과문: 슬롯 유닛에게 적 필드 다크로어 / 소속 유닛 수에 따라 효과 발동. / 1 : AP/HP-3 / 2 : 공격기술을 솔감소로 변경 / 3이상 : 1,2 효과를 모두 적용
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | APHP-3 | on_enchant | 적 필드 다크로어 1 이상 | ∅ | slot_unit | modify_stats | ap=-3;hp=-3 | n_turns:1 | high | 인첸트1210(Opus)
  - r2 | 공격기술을 솔감소로 변경 | on_enchant | 적 필드 다크로어 2 이상 | ∅ | slot_unit | replace_skill | skill=솔감소 | n_turns:1 | high | 인첸트1210(Opus)

### X01280 | 탐구의결과 | 인첸트 | 카드 1장
- 효과문: 슬롯 연합국 소속 유닛의 덱포인 / 트가 5이하면 유지비를 영구히 1 / 삭제하며 아군 필드 맨 뒤에 행동 / 불능으로 복사한다.
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 유지비를 영구히 1삭제 | on_enchant | 슬롯 연합국; 덱포인트 ≤5 | ∅ | slot_unit | modify_upkeep | upkeep=-1 | permanent | high | 인첸트1210(Opus)
  - r2 | 아군 필드 맨 뒤에 행동불능으로 복사 | on_enchant | ∅ | ∅ | last_ally_field_unit | create_card | card=슬롯 유닛 복사;state=행동불능 | instant | high | 인첸트1210(Opus)

### X01281 | 시간의마법 | 인첸트 | 카드 1장
- 효과문: 슬롯 크룩스교국 소속 유닛의 레 / 벨+1 (최대 3)만큼 적 필드 유닛 / 전체의 DP을 감소시킨 후 적 필 / 드 유닛 수만큼 슬롯 크룩스교국 / 소속 유닛 1의 AP를 증가시킨다.
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 적 필드 유닛전체의 DP을 감소 | on_enchant | 슬롯 크룩스교국; 값=min(레벨+1,3) | ∅ | all_enemies | modify_stats | dp=-min(레벨+1,3) | n_turns:1 | high | 인첸트1210(Opus)
  - r2 | 적 필드 유닛 수만큼 슬롯 크룩스교국소속 유닛 1의 AP를 증가 | on_enchant | ∅ | ∅ | slot_unit | modify_stats | ap=+적 필드 유닛 수 | n_turns:1 | high | 인첸트1210(Opus)

### X01282 | 무명섬 | 인첸트 | 카드 1장
- 효과문: 슬롯 카드가 연합국 소속 유닛이 / 면 슬롯 유닛을 아군 핸드 빈공 / 간으로 이동시킨 후, 아군 핸드 / 카드 수만큼 적 필드 유닛 1,2에 / 게 각각 HP 데미지를 준다.
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 슬롯 유닛을 아군 핸드 빈공간으로 이동 | on_enchant | 슬롯 연합국 | ∅ | slot_unit | move_card | destination=아군 핸드 빈공간 | instant | high | 인첸트1210(Opus)
  - r2 | 아군 핸드카드 수만큼 적 필드 유닛 1,2에게 각각 HP 데미지 | on_enchant | ∅ | ∅ | enemy_field_unit_1 | deal_damage | hp=아군 핸드 수 | instant | high | 인첸트1210(Opus)
  - r3 | 아군 핸드카드 수만큼 적 필드 유닛 1,2에게 각각 HP 데미지 | on_enchant | ∅ | ∅ | enemy_field_unit_2 | deal_damage | hp=아군 핸드 수 | instant | high | 인첸트1210(Opus)

### X01283 | 성분분석 | 인첸트 | 카드 1장
- 효과문: 슬롯 카드가 크룩스교국 소속 유 / 닛이면 AP/HP+3 후 인첸트 유 / 지턴을 1 감소시키고 인첸트 유지 / 턴이 0이 되면 적 필드의 모든 마 / 법을 파괴하고 적 핸드에 위치한 / 마법 카드 1도 소각한다.
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | APHP+3 | on_enchant | 슬롯 크룩스교국 | ∅ | slot_unit | modify_stats | ap=+3;hp=+3 | n_turns:1 | high | 인첸트1210(Opus)
  - r2 | 인첸트 유지턴을 1 감소 | on_enchant | ∅ | ∅ | slot_enchant | modify_enchant_duration | turns=-1;which=자신 | instant | high | 인첸트1210(Opus)
  - r3 | 적 필드의 모든 마법을 파괴 | on_enchant_expire | 유지턴 0 | ∅ | other | destroy | scope=적 필드 마법 전부 | instant | high | 인첸트1210(Opus)
  - r4 | 적 핸드에 위치한마법 카드 1도 소각 | on_enchant_expire | ∅ | ∅ | enemy_hand_card_one | discard_card | pick=마법1 | instant | high | 인첸트1210(Opus)

### X01284 | 밤의주인 | 인첸트 | 카드 1장
- 효과문: 슬롯 카드가 다크로어 소속 유닛 / 이면 아군 소각장의 다크로어 소 / 속 유닛을 최대 8장 삭제하고, 삭 / 제한 카드 수만큼 랜덤한 적 필드 / 유닛 1의 HP를 감소시킨다.
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 다크로어 소속 유닛을 최대 8장 삭제 | on_enchant | 슬롯 다크로어 | ∅ | ally_discard_pile | destroy | max=8;scope=다크로어 유닛;mode=게임에서 제외 | instant | high | 인첸트1210(Opus)
  - r2 | 랜덤한 적 필드유닛 1의 HP를 감소 | on_enchant | ∅ | ∅ | all_enemies | modify_stats | hp=-삭제 수;pick=랜덤 1 | n_turns:1 | high | 인첸트1210(Opus)

### X01285 | 드레스업코드 | 인첸트 | 카드 1장
- 효과문: 슬롯 카드가 연합국 소속이면 적 / 핸드 카드 수만큼 적 필드 유닛 1 / 에게 HP 데미지를 준 후, 슬롯 / 유닛에게 라이즈업 상태를 2턴간 / 추가로 부여한다.
- 능력_규칙설명: ★ 라이즈업 상태 : 라이즈업 공격기술을 추가 부여한다(방어기술 유지). / ★ 라이즈업 : AP 1이상 공격시, 적군 행동 가능한 다음 유닛 1의 AP, HP는 2감소하고, 아군 행동 가능한 다음 유닛 1의 AP, HP는 2 증가한다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 적핸드 카드 수만큼 적 필드 유닛 1에게 HP 데미지 | on_enchant | 슬롯 연합국 | ∅ | enemy_field_unit_1 | deal_damage | hp=적 핸드 수 | instant | high | 인첸트1210(Opus)
  - r2 | 라이즈업 상태를 2턴간추가로 부여 | on_enchant | ∅ | ∅ | slot_unit | apply_status | status=라이즈업 | n_turns:2 | high | 인첸트1210(Opus)

### X01286 | 스타폴 | 인첸트 | 카드 1장
- 효과문: 슬롯 카드가 유닛이면 슬롯 유닛 / 의 유지비를 1 영구 증가시키고, / 슬롯 카드가 마법이면 슬롯 마법 / 의 레벨을 2 증가시킨다.
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 슬롯 유닛의 유지비를 1 영구 증가 | on_enchant | 슬롯 유닛 | ∅ | slot_unit | modify_upkeep | upkeep=+1 | permanent | high | 인첸트1210(Opus)
  - r2 | 슬롯 마법의 레벨을 2 증가 | on_enchant | 슬롯 마법 | ∅ | slot_card | modify_level | level=+2 | n_turns:1 | high | 인첸트1210(Opus)

### X01287 | 침묵의성 | 인첸트 | 카드 1장
- 효과문: 아군 백필드 지형 수가 9 이하면 / 다음턴 생성 암흑소울 1 증가. / 아군 백필드 지형 수가 10이면 / 다음턴 생성 암흑소울 2 증가 후 / 인첸트 유지턴이 3 이상이면 인첸 / 트 유지턴을 1 감소시킨다.
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 아군 백필드 지형 수가 9 이하면 | on_enchant | 아군 백필드 지형 ≤9 | ∅ | own_player | generate_soul | dark_soul=+1;when=다음턴 | n_turns:1 | high | 인첸트1210(Opus)
  - r2 | 아군 백필드 지형 수가 10이면 | on_enchant | 아군 백필드 지형 10 | ∅ | own_player | generate_soul | dark_soul=+2;when=다음턴 | n_turns:1 | high | 인첸트1210(Opus)
  - r3 | 인첸트 유지턴이 3 이상이면 인첸트 유지턴을 1 감소 | on_enchant | 지형 10; 유지턴 ≥3 | ∅ | slot_enchant | modify_enchant_duration | turns=-1;which=자신 | instant | high | 인첸트1210(Opus)

### X01288 | 마그마브릿지 | 인첸트 | 카드 1장
- 효과문: 아군 백필드 지형 수가 9 이하면 / 다음턴 생성 불소울 1 증가. / 아군 백필드 지형 수가 10이면 / 다음턴 생성 불소울 2 증가 후 / 인첸트 유지턴이 3 이상이면 인첸 / 트 유지턴을 1 감소시킨다.
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 아군 백필드 지형 수가 9 이하면 | on_enchant | 아군 백필드 지형 ≤9 | ∅ | own_player | generate_soul | fire_soul=+1;when=다음턴 | n_turns:1 | high | 인첸트1210(Opus)
  - r2 | 아군 백필드 지형 수가 10이면 | on_enchant | 아군 백필드 지형 10 | ∅ | own_player | generate_soul | fire_soul=+2;when=다음턴 | n_turns:1 | high | 인첸트1210(Opus)
  - r3 | 인첸트 유지턴이 3 이상이면 인첸트 유지턴을 1 감소 | on_enchant | 지형 10; 유지턴 ≥3 | ∅ | slot_enchant | modify_enchant_duration | turns=-1;which=자신 | instant | high | 인첸트1210(Opus)

### X01289 | 코랄그레이브 | 인첸트 | 카드 1장
- 효과문: 아군 백필드 지형 수가 9 이하면 / 다음턴 생성 물소울 1 증가. / 아군 백필드 지형 수가 10이면 / 다음턴 생성 물소울 2 증가 후 / 인첸트 유지턴이 3 이상이면 인첸 / 트 유지턴을 1 감소시킨다.
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 아군 백필드 지형 수가 9 이하면 | on_enchant | 아군 백필드 지형 ≤9 | ∅ | own_player | generate_soul | water_soul=+1;when=다음턴 | n_turns:1 | high | 인첸트1210(Opus)
  - r2 | 아군 백필드 지형 수가 10이면 | on_enchant | 아군 백필드 지형 10 | ∅ | own_player | generate_soul | water_soul=+2;when=다음턴 | n_turns:1 | high | 인첸트1210(Opus)
  - r3 | 인첸트 유지턴이 3 이상이면 인첸트 유지턴을 1 감소 | on_enchant | 지형 10; 유지턴 ≥3 | ∅ | slot_enchant | modify_enchant_duration | turns=-1;which=자신 | instant | high | 인첸트1210(Opus)

### X01290 | 미스틱우즈 | 인첸트 | 카드 1장
- 효과문: 아군 백필드 지형 수가 9 이하면 / 다음턴 생성 숲소울 1 증가. / 아군 백필드 지형 수가 10이면 / 다음턴 생성 숲소울 2 증가 후 / 인첸트 유지턴이 3 이상이면 인첸 / 트 유지턴을 1 감소시킨다.
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 아군 백필드 지형 수가 9 이하면 | on_enchant | 아군 백필드 지형 ≤9 | ∅ | own_player | generate_soul | forest_soul=+1;when=다음턴 | n_turns:1 | high | 인첸트1210(Opus)
  - r2 | 아군 백필드 지형 수가 10이면 | on_enchant | 아군 백필드 지형 10 | ∅ | own_player | generate_soul | forest_soul=+2;when=다음턴 | n_turns:1 | high | 인첸트1210(Opus)
  - r3 | 인첸트 유지턴이 3 이상이면 인첸트 유지턴을 1 감소 | on_enchant | 지형 10; 유지턴 ≥3 | ∅ | slot_enchant | modify_enchant_duration | turns=-1;which=자신 | instant | high | 인첸트1210(Opus)
