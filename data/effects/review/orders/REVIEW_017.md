# REVIEW_017 — 효과 30개 재검수 (X01073 ~ X01122, 종류: 인첸트)

이 작업은 **이미 만들어진 효과 표를 원문과 다시 대조해 틀린 곳을 찾는 일**이다. 새로 분류하는 일이 아니다. 이전 맥락은 없다고 생각하고 아래 순서를 **번호대로** 따른다.

## 순서
1. **`data/effects/review/REVIEW_RULES.md`를 끝까지 읽는다.** 판정 기준·오류 유형·출력 형식이 거기 있다. (읽지 않고 시작하면 결과를 쓸 수 없다.)
2. **`data/effects/orders/LITE_RULES.md`를 끝까지 읽는다.** 허용 값(trigger/target/operation/duration)과 확정 규칙이 거기 있다.
3. 이 파일 아래의 ID 블록을 **위에서부터 하나씩** 읽는다. 블록마다 REVIEW_RULES 3장의 순서(원문 조각 나누기 → 조각마다 대응 줄 찾기 → 줄 점검 → 판정)를 **실제로 수행**한다. 코드·키워드 검색으로 자동 판정하지 않는다.
4. ID마다 판정 한 줄을 `data/effects/review/results/REVIEW_017_verdict.csv`에 쓴다 (OK / FIX / ASK).
5. FIX인 ID는 **그 ID의 줄 전체를 고친 버전**으로 `data/effects/review/results/REVIEW_017_fixrows.csv`에 쓴다 (12열 표준 형식, REVIEW_RULES 6장).
6. 제출 전에 REVIEW_RULES 8장의 자체 점검을 한다.
7. `data/effects/PROGRESS.md` 맨 아래에 한 줄 추가하고, 작업 브랜치 `chatgpt-workspace`에만 저장한다(`main`은 읽기 전용). 그다음 **멈추고** 보고한다. 다음 주문서는 사용자가 지시할 때만 시작한다.

- 결과 파일 1: `data/effects/review/results/REVIEW_017_verdict.csv`
- 결과 파일 2: `data/effects/review/results/REVIEW_017_fixrows.csv` (FIX가 하나도 없으면 헤더만 있는 파일)
- 보고 형식(한 줄): `REVIEW_017 완료. ID 30/30, OK a / FIX b / ASK c, 불확실: X0….`
- 이 파일에 있는 ID만 다룬다. 다른 ID·다른 파일의 내용을 가져와 섞지 않는다.

## 줄 표기법
현재 줄은 `r번호 | source_span | trigger | condition | cost | target | operation | value | duration | confidence | note` 순서다. `∅`는 빈칸이다. 원문의 `/`는 카드 위 줄바꿈 자리이므로 문장을 이어서 읽는다.

---

### X01073 | 역류하는폭포 | 인첸트 | 카드 1장
- 효과문: 슬롯 유닛에 부여되어 있는 상태를 모두 제거하고, 중급블라인드 상태를 2턴간 부여.
- 능력_규칙설명: ★ 중급블라인드 상태 : AP-4. / ▶ 슬롯 유닛에 상태가 없는 경우에도 중급블라인드 상태는 부여.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 슬롯 유닛에 부여되어 있는 상태를 모두 제거 | on_enchant | ∅ | ∅ | slot_unit | remove_status | all | instant | high | 인첸트1210(Opus)
  - r2 | 중급블라인드 상태를 2턴간 부여 | on_enchant | ∅ | ∅ | slot_unit | apply_status | status=중급블라인드 | n_turns:2 | high | 인첸트1210(Opus)

### X01075 | 보금자리 | 인첸트 | 카드 1장
- 효과문: 슬롯 유닛의 공격기술이 솔생성이면 적 필드유닛 1,2 중 일반공격 / 이 아닌 유닛의 AP 1 감소 후 솔 / 감소 공격기술 부여.
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 일반공격이 아닌 유닛의 AP 1 감소 | on_enchant | 슬롯 공격기술이 솔생성 | ∅ | enemy_field_unit_1 | modify_stats | ap=-1;filter=일반공격 아님 | n_turns:1 | high | 인첸트1210(Opus)
  - r2 | 일반공격이 아닌 유닛의 AP 1 감소 | on_enchant | ∅ | ∅ | enemy_field_unit_2 | modify_stats | ap=-1;filter=일반공격 아님 | n_turns:1 | high | 인첸트1210(Opus)
  - r3 | 솔감소 공격기술 부여 | on_enchant | ∅ | ∅ | enemy_field_unit_1 | grant_skill | skill=솔감소 | n_turns:1 | high | 사용자확인: 1,2 각각 적용; 인첸트1210(Opus)
  - r4 | 솔감소 공격기술 부여 | on_enchant | ∅ | ∅ | enemy_field_unit_2 | grant_skill | skill=솔감소 | n_turns:1 | high | 사용자확인: 1,2 각각 적용; 인첸트1210(Opus)

### X01076 | 독성포자지대 | 인첸트 | 카드 1장
- 효과문: 슬롯 숲속성 유닛이 일반공격이면 중급중독공격 영구 부여. 중급중 / 독공격이면 상급중독공격으로 영 / 구 변경.
- 능력_규칙설명: ★ 상급중독공격(공격기술) : AP1이상으로 공격시, 상대 유닛이 마법/만능이면 3턴간 상급중독 상태 부여. / ★ 중급중독공격 : AP1이상으로 공격시, 상대 유닛이 장비/야수면 3턴간 중급 중독 부여. / ★ 상급중독 상태 : AP-1, DP-2, HP-4. / ★ 중급중독 상태 : HP-3.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 일반공격이면 중급중독공격 영구 부여 | on_enchant | 슬롯 숲 유닛 일반공격 | ∅ | slot_unit | replace_skill | skill=중급중독공격 | permanent | high | 인첸트1210(Opus)
  - r2 | 중급중독공격이면 상급중독공격으로 영구 변경 | on_enchant | 중급중독공격 보유 | ∅ | slot_unit | replace_skill | skill=상급중독공격 | permanent | high | 인첸트1210(Opus)

### X01077 | 파괴된마을 | 인첸트 | 카드 1장
- 효과문: 슬롯 유닛이 일반공격기술 유닛이 / 아니면 모조단검 장착.
- 능력_규칙설명: ★ 모조단검 : 일반공격부여, -2 / -2 / 0. / ▶ 이미 아이템 장착하고 있는 경우 효과없음.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 모조단검 장착 | on_enchant | 슬롯 일반공격 아님; 아이템 미장착 | ∅ | slot_unit | equip_card | item=모조단검 | while_equipped | high | 인첸트1210(Opus)

### X01081 | 차원의문 | 인첸트 | 카드 1장
- 효과문: 슬롯 빛 속성 야수 유닛에게 마법 / 매료 공격기술을 부여하고, 적 필 / 드 맨 뒤 유닛1에게 마법화 상태 / 를 3턴간 부여.
- 능력_규칙설명: ★ 마법매료(공격기술) : AP 1이상 공격시, 아군 유닛이 야수면 적 마법 유닛을 아군 유닛과 동일한 소속으로 변경하여 아군 핸드에 NCS소울로 이동. / ★ 마법화 상태 : 마법능력으로 변경.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 마법매료 공격기술을 부여 | on_enchant | 슬롯 빛 야수 | ∅ | slot_unit | grant_skill | skill=마법매료 | n_turns:1 | high | 인첸트1210(Opus)
  - r2 | 적 필드 맨 뒤 유닛1에게 마법화 상태를 3턴간 부여 | on_enchant | ∅ | ∅ | last_enemy_field_unit | apply_status | status=마법화 | n_turns:3 | high | 인첸트1210(Opus)

### X01083 | 형양추격전 | 인첸트 | 카드 1장
- 효과문: 슬롯 유닛이 위나라 소속 유닛이 / 면, 자신의 유소울만큼 AP가 증 / 가하고 자신의 유지비만큼 HP가 / 증가한다. / ※ 발동시 슬롯 유닛이 위나라 소 / 속 아이템을 장착한 경우 AP/HP / 증가수치를 2 증가시킨다.
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 자신의 유소울만큼 AP가 증가하고 자신의 유지비만큼 HP가증가 | on_enchant | 슬롯 위나라 | ∅ | slot_unit | modify_stats | ap=+유소울;hp=+유지비 | n_turns:1 | high | 인첸트1210(Opus)
  - r2 | APHP증가수치를 2 증가 | on_enchant | 위나라 아이템 장착 | ∅ | slot_unit | modify_stats | ap=+2;hp=+2 | n_turns:1 | high | 인첸트1210(Opus)

### X01084 | 관도전투 | 인첸트 | 카드 1장
- 효과문: 슬롯 유닛의 HP가 100이상이면 파 / 괴하고 슬롯 유닛의 HP가 100미만 / 이면 슬롯 유닛 공방체 각각 1씩 / 감소한다. "관도전투" 인챈트 발 / 동 후 아군 다음 슬롯 이동.
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 슬롯 유닛의 HP가 100이상이면 파괴 | on_enchant | HP ≥100 | ∅ | slot_unit | destroy | ∅ | instant | high | 인첸트1210(Opus)
  - r2 | 슬롯 유닛 공방체 각각 1씩감소 | on_enchant | HP <100 | ∅ | slot_unit | modify_stats | ap=-1;dp=-1;hp=-1 | n_turns:1 | high | 인첸트1210(Opus)
  - r3 | "관도전투" 인챈트 발동 후 아군 다음 슬롯 이동 | on_enchant | ∅ | ∅ | slot_enchant | move_card | destination=아군 다음 슬롯 | instant | high | 인첸트1210(Opus)

### X01085 | 은혜갚기 | 인첸트 | 카드 1장
- 효과문: 슬롯 위나라 소속 유닛1의 AP 절 / 반(올림)만큼 적 필드 유닛 1에게 / HP 데미지를 준다. / ※ 발동후 슬롯 유닛이 위나라 소 / 속 아이템을 장착한 경우 슬롯 유 / 닛에게 중급생명회복 3턴 부여.
- 능력_규칙설명: ★ 중급생명회복상태 : HP +2.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 적 필드 유닛 1에게HP 데미지 | on_enchant | 슬롯 위나라; 값=ceil(AP/2) | ∅ | enemy_field_unit_1 | deal_damage | hp=ceil(슬롯 AP/2) | instant | high | 인첸트1210(Opus)
  - r2 | 슬롯 유닛에게 중급생명회복 3턴 부여 | on_enchant | 위나라 아이템 장착 | ∅ | slot_unit | apply_status | status=중급생명회복 | n_turns:3 | high | 인첸트1210(Opus)

### X01086 | 황건적토벌전 | 인첸트 | 카드 1장
- 효과문: 슬롯 유닛의 AP에 기호가 존재하 / 는 경우, 슬롯 유닛에게 솔감소공 / 격기술을 영구히 부여한다.
- 능력_규칙설명: ★ 솔감소 : AP 1이상 공격 시, 아군 다음턴 생성 소울 1 감소.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 솔감소공격기술을 영구히 부여 | on_enchant | 슬롯 AP에 기호 | ∅ | slot_unit | grant_skill | skill=솔감소 | permanent | high | 인첸트1210(Opus)

### X01087 | 장강의범람 | 인첸트 | 카드 1장
- 효과문: 슬롯 오나라 소속 유닛보다 DP가 / 높은 적 필드 유닛 1,2 AP/DP / 를 0으로 변경한다. / ※ 발동시 슬롯 유닛이 오나라 소 / 속 아이템을 장착한 경우 대상에 / 게 추가로 일반공격기술을 부여.
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 적 필드 유닛 1,2 APDP를 0으로 변경 | on_enchant | 슬롯 오나라; DP가 슬롯보다 높은 적 1,2 | ∅ | enemy_field_unit_1 | set_stats | ap=0;dp=0 | n_turns:1 | high | 인첸트1210(Opus)
  - r2 | 적 필드 유닛 1,2 APDP를 0으로 변경 | on_enchant | ∅ | ∅ | enemy_field_unit_2 | set_stats | ap=0;dp=0 | n_turns:1 | high | 인첸트1210(Opus)
  - r3 | 대상에게 추가로 일반공격기술을 부여 | on_enchant | 오나라 아이템 장착 | ∅ | enemy_field_unit_1 | grant_skill | skill=일반공격 | n_turns:1 | high | 인첸트1210(Opus)
  - r4 | 대상에게 추가로 일반공격기술을 부여 | on_enchant | ∅ | ∅ | enemy_field_unit_2 | grant_skill | skill=일반공격 | n_turns:1 | high | 인첸트1210(Opus)

### X01088 | 하남의옥새 | 인첸트 | 카드 1장
- 효과문: 슬롯 유닛의 공방체 합이 100이상 / 이면, 슬롯 유닛에게 전별 상태를 / 2턴간 부여.
- 능력_규칙설명: ★ 천벌 상태 : 자신의 킬수로 공방체 나눔(올림).
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 전별 상태를2턴간 부여 | on_enchant | 슬롯 공방체 합 ≥100 | ∅ | slot_unit | apply_status | status=천벌 | n_turns:2 | high | 인첸트1210(Opus)

### X01089 | 장판파의위용 | 인첸트 | 카드 1장
- 효과문: 슬롯 촉나라 소속 유닛에게 상급 / 중독공격 부여 후 적 필드 유닛 / 1,2에게 마법화 상태 3턴간 부여. / ※ 발동시 슬롯 유닛이 촉나라 소 / 속 아이템 장착한 경우 장착 아이 / 템에 상급중독공격/주문압도 기 / 술을 영구히 부여한다.
- 능력_규칙설명: ★ 상급중독공격(공격기술) : AP1이상으로 공격시, 상대 유닛이 마법/만능이면 3턴간 상급중독 상태 부여. / ★ 주문압도(방어기술) : 방어시, 상대 유닛이 마법이면 받는 데미지 2점 감소.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 상급중독공격 부여 | on_enchant | 슬롯 촉나라 | ∅ | slot_unit | grant_skill | skill=상급중독공격 | n_turns:1 | high | 인첸트1210(Opus)
  - r2 | 적 필드 유닛1,2에게 마법화 상태 3턴간 부여 | on_enchant | ∅ | ∅ | enemy_field_unit_1 | apply_status | status=마법화 | n_turns:3 | high | 인첸트1210(Opus)
  - r3 | 적 필드 유닛1,2에게 마법화 상태 3턴간 부여 | on_enchant | ∅ | ∅ | enemy_field_unit_2 | apply_status | status=마법화 | n_turns:3 | high | 인첸트1210(Opus)
  - r4 | 장착 아이템에 상급중독공격주문압도 기술을 영구히 부여 | on_enchant | 촉나라 아이템 장착 | ∅ | slot_unit | grant_skill | skill=상급중독공격,주문압도;on=장착 아이템 | permanent | high | 인첸트1210(Opus)

### X01091 | 오장원의별 | 인첸트 | 카드 1장
- 효과문: 슬롯 촉나라 소속 유닛보다 높은 / DP를 가진 적 필드 유닛 1,2의 / DP수치를 -로 변경. / ※ 발동시 슬롯 유닛이 촉나라 소 / 속 아이템을 장착한 경우 슬롯 유 / 닛의 DP이하인 DP 가진 적 필드 / 유닛 1,2 AP/DP수치를 -로 변경.
- 능력_규칙설명: ▶ 아이템 장착의 추가효과는 촉 소속 유닛일 때만 적용됩니다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 적 필드 유닛 1,2의DP수치를 -로 변경 | on_enchant | 슬롯 촉나라; DP가 슬롯보다 높은 적 1,2 | ∅ | enemy_field_unit_1 | set_stats | dp_sign=- | n_turns:1 | high | 인첸트1210(Opus)
  - r2 | 적 필드 유닛 1,2의DP수치를 -로 변경 | on_enchant | ∅ | ∅ | enemy_field_unit_2 | set_stats | dp_sign=- | n_turns:1 | high | 인첸트1210(Opus)
  - r3 | APDP수치를 -로 변경 | on_enchant | 촉나라 아이템 장착; DP ≤ 슬롯 DP인 적 1,2 | ∅ | enemy_field_unit_1 | set_stats | ap_sign=-;dp_sign=- | n_turns:1 | high | 인첸트1210(Opus)
  - r4 | APDP수치를 -로 변경 | on_enchant | ∅ | ∅ | enemy_field_unit_2 | set_stats | ap_sign=-;dp_sign=- | n_turns:1 | high | 인첸트1210(Opus)

### X01094 | 소패쟁탈전 | 인첸트 | 카드 1장
- 효과문: 슬롯 유닛이 일반공격이면 포인트 / 블랭크 공격기술을 영구히 부여하 / 고, 일반공격기술이 아니면 AP-3. / "소패쟁탈전" 인챈트 발동 후 적 / 1번 슬롯으로 이동.
- 능력_규칙설명: ★ 포인트블랭크 : AP2 이상 공격시, 공격 이후 자신의 AP만큼 상대의 DP를 감소시키고 반격받지 않는다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 포인트블랭크 공격기술을 영구히 부여 | on_enchant | 슬롯 일반공격 | ∅ | slot_unit | replace_skill | skill=포인트블랭크 | permanent | high | 인첸트1210(Opus)
  - r2 | 일반공격기술이 아니면 AP-3 | on_enchant | ∅ | ∅ | slot_unit | modify_stats | ap=-3 | n_turns:1 | high | 인첸트1210(Opus)
  - r3 | "소패쟁탈전" 인챈트 발동 후 적1번 슬롯으로 이동 | on_enchant | ∅ | ∅ | slot_enchant | move_card | destination=적 1번 슬롯 | instant | high | 인첸트1210(Opus)

### X01095 | 선상의연회 | 인첸트 | 카드 1장
- 효과문: 슬롯 오나라 소속 유닛과 슬롯 유 / 닛의 레벨보다 높은 적 필드 유닛 / 1에게 각각 "대교의비파" 장착. / ※ 발동시 슬롯유닛이 오나라소속 / 아이템을 장착한 경우 아이템 공 / 체 수치를 영구히 2 증가 후 적 필 / 드 유닛 1에게 "대교의비파" 장착.
- 능력_규칙설명: ▶ 대교의비파 : ○, 일반공격부여, 만능, =4 / 0 / =4.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 슬롯 오나라 소속 유닛과 슬롯 유닛의 레벨보다 높은 적 필드 유닛1에게 각각 "대교의비파" 장착 | on_enchant | 슬롯 오나라 | ∅ | slot_unit | equip_card | item=대교의비파 | while_equipped | high | 인첸트1210(Opus)
  - r2 | 슬롯 유닛의 레벨보다 높은 적 필드 유닛1에게 | on_enchant | ∅ | ∅ | enemy_field_unit_1 | equip_card | item=대교의비파;pick=레벨 > 슬롯 적 유닛1 | while_equipped | high | 인첸트1210(Opus)
  - r3 | 아이템 공체 수치를 영구히 2 증가 | on_enchant | 오나라 아이템 장착 | ∅ | slot_unit | modify_stats | item_ap=+2;item_hp=+2 | permanent | high | 인첸트1210(Opus)

### X01096 | 맥성포위전 | 인첸트 | 카드 1장
- 효과문: 슬롯 유닛의 공방체합이 150이상이 / 면 추락상태를 2턴간 부여. "맥성 / 포위전" 인챈트 발동 후 아군 다 / 음 슬롯 이동.
- 능력_규칙설명: ★ 추락 상태 : 상태가 부여된 유닛은 공방체가 절반(내림)으로 감소.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 추락상태를 2턴간 부여 | on_enchant | 공방체 합 ≥150 | ∅ | slot_unit | apply_status | status=추락 | n_turns:2 | high | 인첸트1210(Opus)
  - r2 | "맥성포위전" 인챈트 발동 후 아군 다음 슬롯 이동 | on_enchant | ∅ | ∅ | slot_enchant | move_card | destination=아군 다음 슬롯 | instant | high | 인첸트1210(Opus)

### X01099 | 드래곤의둥지 | 인첸트 | 카드 1장
- 효과문: 적 남은 소울이 홀수면 슬롯 야수 / 유닛을 중급분노가 3턴간 부여된 / 레드해츨링으로 교체하고, / 적 남은 소울이 짝수면 슬롯 야수 / 유닛을 하급분노가 3턴간 부여된 / 레드해츨링으로 교체한다.
- 능력_규칙설명: ★ 중급분노 상태 : AP+3, DP-2, HP+3. / ★ 하급분노 상태 : AP+4, DP-2. / ★ 레드해츨링 : ●○○○, 야수, 공포공격기술, 4+C3 / 2-C2 / 5+C3.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 중급분노가 3턴간 부여된레드해츨링으로 교체 | on_enchant | 슬롯 야수; 적 남은 소울 홀수 | ∅ | slot_unit | transform_card | card=레드해츨링(중급분노 3턴) | instant | high | 인첸트1210(Opus)
  - r2 | 하급분노가 3턴간 부여된레드해츨링으로 교체 | on_enchant | 짝수 | ∅ | slot_unit | transform_card | card=레드해츨링(하급분노 3턴) | instant | high | 인첸트1210(Opus)

### X01101 | 얼어붙은호수 | 인첸트 | 카드 1장
- 효과문: 슬롯 유닛에 상태가 없으면 하급 / 빙결 상태를 2턴간 부여하고, / 슬롯 유닛에 상태가 있으면 모든 / 상태를 제거 후 AP/HP-2.
- 능력_규칙설명: ★ 하급빙결 상태 : AP-2 / DP+2 / HP-2.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 하급빙결 상태를 2턴간 부여 | on_enchant | 슬롯 유닛 상태 없음 | ∅ | slot_unit | apply_status | status=하급빙결 | n_turns:2 | high | 인첸트1210(Opus)
  - r2 | 모든상태를 제거 후 APHP-2 | on_enchant | 상태 있음 | ∅ | slot_unit | remove_status | all | instant | high | 인첸트1210(Opus)
  - r3 | 모든상태를 제거 후 APHP-2 | on_enchant | 상태 있음 | ∅ | slot_unit | modify_stats | ap=-2;hp=-2 | n_turns:1 | high | 인첸트1210(Opus)

### X01103 | 위험한늪지대 | 인첸트 | 카드 1장
- 효과문: 슬롯 유닛에 상태가 없으면 하급 / 중독 상태를 2턴간 부여하고, / 슬롯 유닛에 상태가 있으면 중급 / 중독 상태를 2턴간 부여한다.
- 능력_규칙설명: ★ 하급중독 상태 : AP/DP/HP -1. / ★ 중급중독 상태 : HP-3.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 하급중독 상태를 2턴간 부여 | on_enchant | 슬롯 유닛 상태 없음 | ∅ | slot_unit | apply_status | status=하급중독 | n_turns:2 | high | 인첸트1210(Opus)
  - r2 | 중급중독 상태를 2턴간 부여 | on_enchant | 상태 있음 | ∅ | slot_unit | apply_status | status=중급중독 | n_turns:2 | high | 인첸트1210(Opus)

### X01105 | 전방의요새 | 인첸트 | 카드 1장
- 효과문: 슬롯 유닛 AP에 기호가 있는 경우 / 슬롯 유닛에게 자폭공격기술을 부 / 여한다.
- 능력_규칙설명: ★ 자폭공격 : 자신의 AP/DP/HP를 모두 더해서 공격한다, 공격 후 소멸.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 슬롯 유닛에게 자폭공격기술을 부여 | on_enchant | 슬롯 AP에 기호 | ∅ | slot_unit | grant_skill | skill=자폭공격 | n_turns:1 | high | 인첸트1210(Opus)

### X01106 | 버려진시계 | 인첸트 | 카드 1장
- 효과문: 슬롯 유닛에게 타임어택 기술을 / 영구히 부여한 후 HP+3.
- 능력_규칙설명: ★ 타임어택 : AP 1이상으로 공격시, Turn의 1의 자리수가 AP가 된다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 타임어택 기술을영구히 부여 | on_enchant | ∅ | ∅ | slot_unit | grant_skill | skill=타임어택 | permanent | high | 인첸트1210(Opus)
  - r2 | HP+3 | on_enchant | ∅ | ∅ | slot_unit | modify_stats | hp=+3 | n_turns:1 | high | 인첸트1210(Opus)

### X01109 | 비밀의서재 | 인첸트 | 카드 1장
- 효과문: 슬롯 유닛이 아이템을 장착하고 / 있지 않으면, "천공의섬사서"로 / 교체하고, 아이템을 장착하고 있 / 으면 "살리만"으로 교체한다.
- 능력_규칙설명: ★ 천공의섬사서 : ●○○, 마법, 코인양도기술, 1+C2 / 1+C2 / 4+C2. / ★ 살리만 : ●●○○○, 마법, 투척공격기술, 5+2C1 / ▼1 / 7.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | "천공의섬사서"로교체 | on_enchant | 아이템 미장착 | ∅ | slot_unit | transform_card | card=천공의섬사서 | instant | high | 인첸트1210(Opus)
  - r2 | "살리만"으로 교체 | on_enchant | 아이템 장착 | ∅ | slot_unit | transform_card | card=살리만 | instant | high | 인첸트1210(Opus)

### X01110 | 비행교육장 | 인첸트 | 카드 1장
- 효과문: 슬롯 버드 종족 유닛의 AP을 아군 / 핸드 카드 수만큼 증가시키고, / HP를 아군 핸드 빈공간만큼 증가 / 시킨다.
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | AP을 아군핸드 카드 수만큼 증가 | on_enchant | 슬롯 버드 | ∅ | slot_unit | modify_stats | ap=+아군 핸드 수;hp=+아군 핸드 빈공간 | n_turns:1 | high | 인첸트1210(Opus)

### X01112 | 어두운감옥 | 인첸트 | 카드 1장
- 효과문: 슬롯 유닛이 노화공격 또는 약화 / 공격기술 보유시, 슬롯 유닛의 기 / 술을 집단약화 기술로 영구히 변 / 경한다.
- 능력_규칙설명: ★ 집단약화 : AP1 이상 공격시, 공격시 적 필드 유닛 전체는 AP-1, DP-1 이 된다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 슬롯 유닛의 기술을 집단약화 기술로 영구히 변경 | on_enchant | 노화공격 또는 약화공격 보유 | ∅ | slot_unit | replace_skill | skill=집단약화 | permanent | high | 인첸트1210(Opus)

### X01113 | 뒷골목 | 인첸트 | 카드 1장
- 효과문: 슬롯 불속성 장비 유닛에게 화염 / 무기 상태를 3턴간 부여한다.
- 능력_규칙설명: ★ 화염무기 상태 : AP/HP+1, 화염확산 능력 부여.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 화염무기 상태를 3턴간 부여 | on_enchant | 슬롯 불 장비 | ∅ | slot_unit | apply_status | status=화염무기 | n_turns:3 | high | 인첸트1210(Opus)

### X01114 | 불타는가마 | 인첸트 | 카드 1장
- 효과문: 슬롯 유닛에 부여된 상태를 모두 / 제거하고, 슬롯 유닛의 유소울 수 / 치만큼 슬롯 유닛에게 HP 데미지.
- 능력_규칙설명: ▶ 슬롯 유닛에게 상태가 없는 경우 데미지 효과 없음.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 슬롯 유닛에 부여된 상태를 모두제거 | on_enchant | ∅ | ∅ | slot_unit | remove_status | all | instant | high | 인첸트1210(Opus)
  - r2 | 슬롯 유닛의 유소울 수치만큼 슬롯 유닛에게 HP 데미지 | on_enchant | 상태가 있었을 때만 | ∅ | slot_unit | deal_damage | hp=유소울 수 | instant | high | 인첸트1210(Opus)

### X01116 | 소용돌이 | 인첸트 | 카드 1장
- 효과문: 슬롯 유닛이 머메이드 종족이 아 / 니면 슬롯 유닛의 종족을 영구히 / 머메이드 종족으로 변경시키고, / 슬롯 유닛이 머메이드 종족이면 / 슬롯 유닛의 AP 2 증가.
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 슬롯 유닛의 종족을 영구히머메이드 종족으로 변경 | on_enchant | 머메이드 아님 | ∅ | slot_unit | change_race | race=머메이드 | permanent | high | 인첸트1210(Opus)
  - r2 | 슬롯 유닛의 AP 2 증가 | on_enchant | 머메이드 | ∅ | slot_unit | modify_stats | ap=+2 | n_turns:1 | high | 인첸트1210(Opus)

### X01117 | 포효하는숲 | 인첸트 | 카드 1장
- 효과문: 슬롯 숲속성 유닛의 코인 수만큼 / 적 필드 유닛1 AP/HP 감소 후 슬 / 롯 유닛에게 하급저주 상태를 3턴 / 간 부여.
- 능력_규칙설명: ★ 하급저주 상태 : 코인 확률 20% 감소.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 적 필드 유닛1 APHP 감소 | on_enchant | 슬롯 숲 유닛; 값=코인수 | ∅ | enemy_field_unit_1 | modify_stats | ap=-코인수;hp=-코인수 | n_turns:1 | high | 인첸트1210(Opus)
  - r2 | 하급저주 상태를 3턴간 부여 | on_enchant | ∅ | ∅ | slot_unit | apply_status | status=하급저주 | n_turns:3 | high | 인첸트1210(Opus)

### X01121 | 수호자의유적 | 인첸트 | 카드 1장
- 효과문: 슬롯 유닛에 상태가 없으면 천벌 / 상태를 1턴간 부여하고, / 슬롯 유닛에 상태가 있으면 천벌 / 상태를 3턴간 부여한다.
- 능력_규칙설명: ★ 천벌 상태 : 자신의 킬수로 공방체 나눔(올림).
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 천벌상태를 1턴간 부여 | on_enchant | 상태 없음 | ∅ | slot_unit | apply_status | status=천벌 | n_turns:1 | high | 인첸트1210(Opus)
  - r2 | 천벌상태를 3턴간 부여 | on_enchant | 상태 있음 | ∅ | slot_unit | apply_status | status=천벌 | n_turns:3 | high | 인첸트1210(Opus)

### X01122 | 대족장의거처 | 인첸트 | 카드 1장
- 효과문: 슬롯 대지 속성 유닛이 아이템을 / 장착한 경우, 아군 핸드 빈공간에 / 슬롯 유닛과 동일한 아이템을 장 / 착한 오크 유닛 생성.
- 능력_규칙설명: ★ 오크 : ●○, 장비, 3+2C1 / 0 / 3+2C1.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 슬롯 유닛과 동일한 아이템을 장착한 오크 유닛 생성 | on_enchant | 슬롯 대지 유닛 아이템 장착 | ∅ | ally_hand_all | create_card | card=오크(슬롯과 같은 아이템 장착) | instant | high | 인첸트1210(Opus)
