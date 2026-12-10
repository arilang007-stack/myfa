# REVIEW_013 — 효과 27개 재검수 (X00941 ~ X00971, 종류: 인첸트)

이 작업은 **이미 만들어진 효과 표를 원문과 다시 대조해 틀린 곳을 찾는 일**이다. 새로 분류하는 일이 아니다. 이전 맥락은 없다고 생각하고 아래 순서를 **번호대로** 따른다.

## 순서
1. **`data/effects/review/REVIEW_RULES.md`를 끝까지 읽는다.** 판정 기준·오류 유형·출력 형식이 거기 있다. (읽지 않고 시작하면 결과를 쓸 수 없다.)
2. **`data/effects/orders/LITE_RULES.md`를 끝까지 읽는다.** 허용 값(trigger/target/operation/duration)과 확정 규칙이 거기 있다.
3. 이 파일 아래의 ID 블록을 **위에서부터 하나씩** 읽는다. 블록마다 REVIEW_RULES 3장의 순서(원문 조각 나누기 → 조각마다 대응 줄 찾기 → 줄 점검 → 판정)를 **실제로 수행**한다. 코드·키워드 검색으로 자동 판정하지 않는다.
4. ID마다 판정 한 줄을 `data/effects/review/results/REVIEW_013_verdict.csv`에 쓴다 (OK / FIX / ASK).
5. FIX인 ID는 **그 ID의 줄 전체를 고친 버전**으로 `data/effects/review/results/REVIEW_013_fixrows.csv`에 쓴다 (12열 표준 형식, REVIEW_RULES 6장).
6. 제출 전에 REVIEW_RULES 8장의 자체 점검을 한다.
7. `data/effects/PROGRESS.md` 맨 아래에 한 줄 추가하고, 작업 브랜치 `chatgpt-workspace`에만 저장한다(`main`은 읽기 전용). 그다음 **멈추고** 보고한다. 다음 주문서는 사용자가 지시할 때만 시작한다.

- 결과 파일 1: `data/effects/review/results/REVIEW_013_verdict.csv`
- 결과 파일 2: `data/effects/review/results/REVIEW_013_fixrows.csv` (FIX가 하나도 없으면 헤더만 있는 파일)
- 보고 형식(한 줄): `REVIEW_013 완료. ID 27/27, OK a / FIX b / ASK c, 불확실: X0….`
- 이 파일에 있는 ID만 다룬다. 다른 ID·다른 파일의 내용을 가져와 섞지 않는다.

## 줄 표기법
현재 줄은 `r번호 | source_span | trigger | condition | cost | target | operation | value | duration | confidence | note` 순서다. `∅`는 빈칸이다. 원문의 `/`는 카드 위 줄바꿈 자리이므로 문장을 이어서 읽는다.

---

### X00941 | 일출 | 인첸트 | 카드 1장
- 효과문: 슬롯 유닛이 관통공격 기술 보유 / 유닛이면, 적 필드 유닛 중 레벨 / 이 슬롯 유닛의 AP 이하인 적 필 / 드 유닛1은 소환소울을 모두 NCS / 로 변경하며 아군 핸드 빈공간으 / 로 이동.
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 소환소울을 모두 NCS로 변경하며 아군 핸드 빈공간으로 이동 | on_enchant | 슬롯 관통공격 보유; 적 유닛 레벨 ≤ 슬롯 AP | ∅ | enemy_field_unit_1 | move_card | destination=아군 핸드 빈공간;soul=NCS | instant | high | 인첸트1210(Opus)

### X00942 | 일그러진장소 | 인첸트 | 카드 1장
- 효과문: 인챈트 유지 턴과 슬롯 유닛의 레 / 벨이 같으면 일그러진장소 인챈트 / 유지턴 수 만큼의 적 필드 유닛은 / 인챈트 유지턴×2만큼 AP,DP감소.
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 인챈트 유지턴×2만큼 AP,DP감소 | on_enchant | 유지턴 = 슬롯 레벨; 대상 수=유지턴 | ∅ | all_enemies | modify_stats | ap=-유지턴×2;dp=-유지턴×2;count=유지턴 | n_turns:1 | high | 인첸트1210(Opus)

### X00944 | 이름모를성 | 인첸트 | 카드 1장
- 효과문: 슬롯유닛이 노화공격기술 보유유 / 닛이면 상급강화상태를 2턴간 부 / 여 후 슬롯 유닛의 이름 수 이하 / 레벨인 적 필드 유닛 1을 인첸트 / 지속 턴만큼 유지턴이 적용한 속 / 박상태를 부여하여 아군 필드 맨 / 뒤에 행동불능 상태로 이동.
- 능력_규칙설명: ★ 속박 상태 : 매턴 소울코스트시에 상대 필드 맨뒤로 이동.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 상급강화상태를 2턴간 부여 | on_enchant | 슬롯 노화공격 보유 | ∅ | slot_unit | apply_status | status=상급강화 | n_turns:2 | high | 인첸트1210(Opus)
  - r2 | 적 필드 유닛 1을 인첸트지속 턴만큼 유지턴이 적용한 속박상태를 부여하여 아군 필드 맨뒤에 행동불능 상태로 이동 | on_enchant | 레벨 ≤ 슬롯 이름수인 적 필드 유닛1 | ∅ | enemy_field_unit_1 | move_card | destination=아군 필드 맨 뒤;state=행동불능 | instant | high | 인첸트1210(Opus)
  - r3 | 속박상태를 부여 | on_enchant | ∅ | ∅ | enemy_field_unit_1 | apply_status | status=속박;turns=유지턴 | variable_turns | high | 인첸트1210(Opus)

### X00945 | 감시되는복도 | 인첸트 | 카드 1장
- 효과문: 슬롯 카드를 파괴하고 파괴된 카 / 드 레벨 절반(올림)만큼 아군 핸 / 드를 소각한 후 아군 적군 핸드 / 카드 합을 공체로 가지는 크레이 / 지캐를 유닛을 핸드 소각 수만큼 / 다음 위치 소환. 발동후 해당 인 / 첸트 아군 필드 다음 위치 이동.
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 슬롯 카드를 파괴 | on_enchant | ∅ | ∅ | slot_card | destroy | ∅ | instant | high | 인첸트1210(Opus)
  - r2 | 아군 핸드를 소각 | on_enchant | 수=ceil(파괴 레벨/2) | ∅ | ally_hand_all | discard_card | count=ceil(파괴 레벨/2) | instant | high | 인첸트1210(Opus)
  - r3 | 핸드 소각 수만큼다음 위치 소환 | on_enchant | ∅ | ∅ | next_ally_field_unit | create_card | card=크레이지캐틀;ap=hp=아군+적 핸드 수;count=소각 수 | instant | high | 인첸트1210(Opus)
  - r4 | 해당 인첸트 아군 필드 다음 위치 이동 | on_enchant | ∅ | ∅ | slot_enchant | move_card | destination=아군 다음 슬롯 | instant | high | 인첸트1210(Opus)

### X00946 | 불의침식 | 인첸트 | 카드 1장
- 효과문: 슬롯 유닛에게 킬 수 있으면 얼화 / 상태를 2턴간 부여하고, 킬 수 없 / 으면 화염영혼상태를 2턴간 부여.
- 능력_규칙설명: ★ 업화 상태 : 자신의 킬수×2로 HP감소. / ★ 화염영혼 상태 : 상태보유 유닛 상태 해제 시 지옥행인으로 교체.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 킬 수 있으면 얼화상태를 2턴간 부여 | on_enchant | 킬 ≥1 | ∅ | slot_unit | apply_status | status=업화 | n_turns:2 | high | 인첸트1210(Opus)
  - r2 | 킬 수 없으면 화염영혼상태를 2턴간 부여 | on_enchant | 킬 0 | ∅ | slot_unit | apply_status | status=화염영혼 | n_turns:2 | high | 인첸트1210(Opus)

### X00947 | 태풍의눈 | 인첸트 | 카드 1장
- 효과문: 슬롯 카드가 물 속성 유닛이면 아 / 군 필드 카드 전체 폭풍우 카드로 / 교체하고 교체된 카드 수 만큼 아 / 군 백 필드의 LP=1이상 지형을 앞 / 에서부터 심해로 교체. 인첸트가 / 성공적으로 발동하면 태풍의눈 / 인첸트 즉시 파괴.
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 아군 필드 카드 전체 폭풍우 카드로교체 | on_enchant | 슬롯 물 유닛 | ∅ | all_allies | transform_card | card=폭풍우;scope=아군 필드 카드 전체 | instant | high | 인첸트1210(Opus)
  - r2 | LP=1이상 지형을 앞에서부터 심해로 교체 | on_enchant | 수=교체 카드 수 | ∅ | ally_backfield_terrain | transform_card | card=심해;count=교체 수;order=앞에서부터;filter=LP≥1 | instant | high | 인첸트1210(Opus)
  - r3 | 태풍의눈인첸트 즉시 파괴 | on_enchant | 성공 시 | ∅ | slot_enchant | destroy | ∅ | instant | high | 인첸트1210(Opus)

### X00948 | 해안초소 | 인첸트 | 카드 1장
- 효과문: 슬롯 카드가 유닛이면 적군 필드 / 펭귄 종족 유닛 수만큼 공체를 가 / 지는 펭귄솔져를, 슬롯 카드가 마 / 법이면 적 핸드 필드에 위치한 펭 / 귄 종족 유닛 수만큼의 공체를 영 / 구히 가지는 펭귄솔져 유닛1을 적 / 필드 맨 뒤에 소환.
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 적군 필드펭귄 종족 유닛 수만큼 공체를 가지는 펭귄솔져를 | on_enchant | 슬롯 카드가 유닛 | ∅ | last_enemy_field_unit | create_card | card=펭귄솔져;ap=hp=적 필드 펭귄 수 | instant | high | 사용자확인: 적 필드 맨 뒤; 인첸트1210(Opus)
  - r2 | 적필드 맨 뒤에 소환 | on_enchant | 슬롯 카드가 마법 | ∅ | last_enemy_field_unit | create_card | card=펭귄솔져;ap=hp=적 핸드·필드 펭귄 수(영구) | instant | high | 인첸트1210(Opus)

### X00949 | 아침이슬 | 인첸트 | 카드 1장
- 효과문: 슬롯 유닛이 아이템을 장착하고 / 있으면 아이템을 마지막잎새 아 / 이템 카드로 교체하고, 아군 백 / 필드에 꽃밭 지형 1을 소환한다.
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 아이템을 마지막잎새 아이템 카드로 교체 | on_enchant | 슬롯 유닛 아이템 장착 | ∅ | slot_unit | transform_card | card=장착 아이템→마지막잎새 | instant | high | 인첸트1210(Opus)
  - r2 | 아군 백필드에 꽃밭 지형 1을 소환 | on_enchant | ∅ | ∅ | ally_backfield_terrain | create_card | card=꽃밭;count=1 | instant | high | 인첸트1210(Opus)

### X00950 | 기발한함정 | 인첸트 | 카드 1장
- 효과문: 슬롯 유닛이 은폐공격 혹은 강한 / 은폐공격 보유 유닛이면 인챈트 / 유지턴+1 만큼 AP/DP가 증가한 / 후, 슬롯 유닛의 DP만큼 적 필드 / 유닛 1의 공체 감소.
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 인챈트유지턴+1 만큼 APDP가 증가 | on_enchant | 슬롯 은폐공격 또는 강한은폐공격 | ∅ | slot_unit | modify_stats | ap=+(유지턴+1);dp=+(유지턴+1) | n_turns:1 | high | 인첸트1210(Opus)
  - r2 | 슬롯 유닛의 DP만큼 적 필드유닛 1의 공체 감소 | on_enchant | ∅ | ∅ | enemy_field_unit_1 | modify_stats | ap=-슬롯 DP;hp=-슬롯 DP | n_turns:1 | high | 인첸트1210(Opus)

### X00952 | 하얀저택 | 인첸트 | 카드 1장
- 효과문: 슬롯 카드가 마법이면, 적 필드의 / C랭크 유닛 전체에게 중급강화상 / 태 2턴간 부여. 유닛이면 적 필드 / 의 B랭크 유닛 전체에게 상급강화 / 상태 2턴간 부여.
- 능력_규칙설명: ★ 중급강화 상태 : AP/HP+2 DP+1. / ★ 상급강화 상태 : AP/HP/HP+1, 코인+1, 코인확률+10%.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 적 필드의C랭크 유닛 전체에게 중급강화상태 2턴간 부여 | on_enchant | 슬롯 카드가 마법 | ∅ | all_enemies | apply_status | status=중급강화;scope=C랭크 | n_turns:2 | high | 인첸트1210(Opus)
  - r2 | 적 필드의 B랭크 유닛 전체에게 상급강화상태 2턴간 부여 | on_enchant | 슬롯 카드가 유닛 | ∅ | all_enemies | apply_status | status=상급강화;scope=B랭크 | n_turns:2 | high | 인첸트1210(Opus)

### X00953 | 협곡의다리 | 인첸트 | 카드 1장
- 효과문: 슬롯 카드가 대지 속성 마법카드 / 면 아군 필드카드 전체 어스퀘이 / 크 카드로 교체. 성공시 협곡의 / 다리 인챈트 파괴하고, 실패시엔 / 아군 필드 다음 위치의 슬롯으로 / 협곡의다리 인챈트 이동.
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 아군 필드카드 전체 어스퀘이크 카드로 교체 | on_enchant | 슬롯 대지 마법 | ∅ | all_allies | transform_card | card=어스퀘이크;scope=아군 필드 카드 전체 | instant | high | 인첸트1210(Opus)
  - r2 | 성공시 협곡의다리 인챈트 파괴 | on_enchant | ∅ | ∅ | slot_enchant | destroy | ∅ | instant | high | 인첸트1210(Opus)
  - r3 | 실패시엔아군 필드 다음 위치의 슬롯으로협곡의다리 인챈트 이동 | on_enchant | ∅ | ∅ | slot_enchant | move_card | destination=아군 다음 슬롯 | instant | high | 인첸트1210(Opus)

### X00954 | 오아시스휴식 | 인첸트 | 카드 1장
- 효과문: 슬롯 카드가 유닛이고, 인챈트 남 / 은 유지턴이 3이상이면 하급강화, / 2유지턴이면 중급강화, 1유지턴이 / 면 상급강화 상태를 아군 필드 유 / 닛 1,2에게 2턴간 부여.
- 능력_규칙설명: ★ 하급강화 상태 : AP+2. / ★ 중급강화 상태 : AP/HP+2 DP+1. / ★ 상급강화 상태 : AP/HP/HP+1, 코인+1, 코인확률+10%.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 상태를 아군 필드 유닛 1,2에게 2턴간 부여 | on_enchant | 슬롯 유닛; 남은 유지턴 ≥3 하급/2 중급/1 상급강화 | ∅ | ally_field_unit_1 | apply_status | status=유지턴별 강화 | n_turns:2 | high | 인첸트1210(Opus)
  - r2 | 상태를 아군 필드 유닛 1,2에게 2턴간 부여 | on_enchant | ∅ | ∅ | ally_field_unit_2 | apply_status | status=유지턴별 강화 | n_turns:2 | high | 인첸트1210(Opus)

### X00955 | 신비한오로라 | 인첸트 | 카드 1장
- 효과문: 슬롯 카드가 유니콘 종족 유닛이 / 면 행동불능되고 아군 필드의 유 / 니콘 종족 유닛 수 만큼의 홀리윌 / 카드를 아군 필드 맨 앞에 소환.
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 행동불능되고 | on_enchant | 슬롯 유니콘 종족 | ∅ | slot_unit | apply_status | status=행동불능 | n_turns:1 | high | 인첸트1210(Opus)
  - r2 | 홀리윌카드를 아군 필드 맨 앞에 소환 | on_enchant | 수=아군 필드 유니콘 수 | ∅ | other | create_card | card=홀리윌;count=유니콘 수;position=아군 필드 맨 앞 | instant | high | 인첸트1210(Opus)

### X00956 | 왕궁도서관 | 인첸트 | 카드 1장
- 효과문: 슬롯 유닛이 마법 능력 유닛이면 / 무기봉쇄, 야수 능력 유닛이면 주 / 문봉쇄, 장비 능력 유닛이면 야수 / 조련 특수능력을 영구히 부여하고 / 슬롯 유닛의 공체가 1 증가.
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 무기봉쇄, 야수 능력 유닛이면 주문봉쇄, 장비 능력 유닛이면 야수조련 특수능력을 영구히 부여 | on_enchant | ∅ | ∅ | slot_unit | grant_skill | skill=능력별(마법 무기봉쇄/야수 주문봉쇄/장비 야수조련) | permanent | high | 인첸트1210(Opus)
  - r2 | 슬롯 유닛의 공체가 1 증가 | on_enchant | ∅ | ∅ | slot_unit | modify_stats | ap=+1;hp=+1 | n_turns:1 | high | 인첸트1210(Opus)

### X00957 | 고스트하우스 | 인첸트 | 카드 1장
- 효과문: 슬롯 카드가 마법이면 지친그림자 / 카드로 교체. 유닛이면, 소환소울 / 이 모두 무소울인 동일 유닛 1을 / 아군 필드 맨 뒤에 생성.
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 지친그림자카드로 교체 | on_enchant | 슬롯 카드가 마법 | ∅ | slot_card | transform_card | card=지친그림자 | instant | high | 인첸트1210(Opus)
  - r2 | 소환소울이 모두 무소울인 동일 유닛 1을아군 필드 맨 뒤에 생성 | on_enchant | 슬롯 카드가 유닛 | ∅ | last_ally_field_unit | create_card | card=슬롯 유닛 복사(전부 무소울) | instant | high | 인첸트1210(Opus)

### X00958 | 신전의폐허 | 인첸트 | 카드 1장
- 효과문: 슬롯 카드와 아군핸드 슬롯 1번이 / 모두 상태를 가지고 있지 않은 암 / 흑 속성 유닛이면 슬롯 유닛에게 / 데스상태 2턴과 핸드 슬롯 1번 유 / 닛의 특수능력을 영구 부여.
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 데스상태 2턴 | on_enchant | 슬롯·아군 핸드 1번 모두 상태 없는 암흑 유닛 | ∅ | slot_unit | apply_status | status=데스 | n_turns:2 | high | 인첸트1210(Opus)
  - r2 | 핸드 슬롯 1번 유닛의 특수능력을 영구 부여 | on_enchant | ∅ | ∅ | slot_unit | grant_skill | skill=아군 핸드 1번 유닛 특수능력 | permanent | high | 인첸트1210(Opus)

### X00959 | 샤알의정령석 | 인첸트 | 카드 1장
- 효과문: 슬롯 유닛이 불 속성이면, 샤알 / 의청령석 인챈트 유지턴 수만큼 / 의 적 필드 유닛에게 슬롯 유닛 / 의 공격코인 수만큼 HP 데미지.
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 슬롯 유닛의 공격코인 수만큼 HP 데미지 | on_enchant | 슬롯 불; 대상 수=유지턴 | ∅ | all_enemies | deal_damage | hp=슬롯 공격코인 수;count=유지턴 | instant | high | 인첸트1210(Opus)

### X00960 | 데모닉포탈 | 인첸트 | 카드 1장
- 효과문: 슬롯 유닛이 마법능력이면, 슬롯 / 유닛 AP/HP+1 후 데모닉포탈 1레 / 벨 증가하여 다음 슬롯 이동. 마 / 법능력 유닛 아니면 데모닉포탈 / 레벨만큼의 레벨과 공체를 영구히 / 가지는 디브래비티맨 유닛1 아군 / 필드 맨 앞 소환후 인첸트 파괴.
- 능력_규칙설명: ▶ 5슬롯 소환시에는 슬롯 유닛을 교체, 레벨은 모두 불 소울.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 슬롯유닛 APHP+1 | on_enchant | 슬롯 마법 능력 | ∅ | slot_unit | modify_stats | ap=+1;hp=+1 | n_turns:1 | high | 인첸트1210(Opus)
  - r2 | 데모닉포탈 1레벨 증가하여 다음 슬롯 이동 | on_enchant | ∅ | ∅ | slot_enchant | move_card | destination=다음 슬롯;level=+1 | instant | high | 인첸트1210(Opus)
  - r3 | 디브래비티맨 유닛1 아군필드 맨 앞 소환 | on_enchant | 마법 능력 아님 | ∅ | other | create_card | card=디프래비티맨;level=ap=hp=인첸트 레벨(영구);position=아군 필드 맨 앞 | instant | high | 인첸트1210(Opus)
  - r4 | 인첸트 파괴 | on_enchant | ∅ | ∅ | slot_enchant | destroy | ∅ | instant | high | 인첸트1210(Opus)

### X00962 | 프로즌트리 | 인첸트 | 카드 1장
- 효과문: 슬롯 유닛에게 하급, 중급, 상급 / 빙결 상태가 걸려 있으면 행동불 / 능, 빙결 상태가 없으면 하급빙 / 결 상태를 3턴 부여.
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 행동불능 | on_enchant | 슬롯 유닛에 빙결 상태 있음 | ∅ | slot_unit | apply_status | status=행동불능 | n_turns:1 | high | 인첸트1210(Opus)
  - r2 | 하급빙결 상태를 3턴 부여 | on_enchant | 빙결 없음 | ∅ | slot_unit | apply_status | status=하급빙결 | n_turns:3 | high | 인첸트1210(Opus)

### X00963 | 나무에피는꽃 | 인첸트 | 카드 1장
- 효과문: 슬롯 카드가 유닛이면, 나무에피 / 든꽃 인챈트 남은 유지턴 수 만큼 / 의 아군 필드 유닛은 AP+2, 환상 / 봉인 기술부여. 같은 수만큼의 적 / 필드 유닛중 AP에 기호없는 유닛 / 에게 ▼AP와 공체약화기술 부여.
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | AP+2, 환상봉인 기술부여 | on_enchant | 슬롯 유닛; 대상 수=남은 유지턴 | ∅ | all_allies | modify_stats | ap=+2;count=유지턴 | n_turns:1 | high | 인첸트1210(Opus)
  - r2 | AP+2, 환상봉인 기술부여 | on_enchant | ∅ | ∅ | all_allies | grant_skill | skill=환상봉인;count=유지턴 | n_turns:1 | high | 인첸트1210(Opus)
  - r3 | ▼AP와 공체약화기술 부여 | on_enchant | AP 기호 없는 적 유닛; 같은 수 | ∅ | all_enemies | set_symbol | ap_symbol=▼;count=유지턴 | n_turns:1 | high | 인첸트1210(Opus)
  - r4 | ▼AP와 공체약화기술 부여 | on_enchant | ∅ | ∅ | all_enemies | grant_skill | skill=공체약화;count=유지턴 | n_turns:1 | high | 인첸트1210(Opus)

### X00964 | 위험한버섯숲 | 인첸트 | 카드 1장
- 효과문: 슬롯 유닛이 머슈룸 종족이면, 공 / 방체의 하향, 고정기호 모두 영구 / 제거후 중급 광폭화 상태를 3턴간 / 부여.
- 능력_규칙설명: ★ 중급광폭화 상태 : : 상태가 부여된 유닛은 자신의 kill+2로 AP와 HP가 증가, 광분공격기술 부여. / ★ 광분공격 : 자신의 hp -1만큼 자신의 ap가 상승하고(추가 공격력), 자신의 hp=1. / ▶ 외부적인 요인으로 인하여 일시적으로 부여된 기호의 경우 제거 불능(마법, 아이템, 상태).
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 공방체의 하향, 고정기호 모두 영구제거 | on_enchant | 슬롯 머슈룸 종족 | ∅ | slot_unit | remove_symbol | symbols=하향·고정 | permanent | high | 인첸트1210(Opus)
  - r2 | 중급 광폭화 상태를 3턴간부여 | on_enchant | ∅ | ∅ | slot_unit | apply_status | status=중급광폭화 | n_turns:3 | high | 인첸트1210(Opus)

### X00965 | 자연의방벽 | 인첸트 | 카드 1장
- 효과문: 슬롯 카드가 유닛이면, 슬롯 유닛 / 과 같은 종족은 전체 인챈트 남은 / 유지턴 수×2만큼 AP증가하고 같 / 은 소속은 HP 증가.
- 능력_규칙설명: ◈ FM 도움말 - 인첸트 유지비 (FAQ "인첸트" 검색). / ① 자신이 장착한 아군 슬롯 맨 위 인첸트만 유지비 지불 (파란색 장착 표시의 인첸트). / ② 인첸트 유지비는 소울코스트시에 지불되므로, 인첸트를 장착한 턴에는 유지비 없음. / ③ 인첸트의 공격/방어시점과 자신의 공격/방어턴이 일치하는 경우에만 유지비 지불. / ex) 방어시점 인첸트가 미리 슬롯에 장착된 경우, 자신의 방어턴 소울코스트시에 유지비 지불되며 인첸트 효과 발동.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 같은 종족은 전체 인챈트 남은유지턴 수×2만큼 AP증가 | on_enchant | 슬롯 카드가 유닛 | ∅ | all_allies | modify_stats | ap=+유지턴×2;scope=같은 종족 | n_turns:1 | high | 사용자확인: 소유자 필드 유닛만; 인첸트1210(Opus)
  - r2 | 같은 소속은 HP 증가 | on_enchant | ∅ | ∅ | all_allies | modify_stats | hp=+유지턴×2;scope=같은 소속 | n_turns:1 | high | 사용자확인: 소유자 필드 유닛만; 인첸트1210(Opus)

### X00966 | 무너진탑 | 인첸트 | 카드 1장
- 효과문: 슬롯 카드가 유닛이고, 유지비가 / 없다면 행동불능 후 자신의 레벨 / 을 모두 영구히 무소울로 변경. / 실패시 무너진탑 인챈트를 아군 / 필드 다음위치의 슬롯으로 이동.
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 행동불능 | on_enchant | 슬롯 유닛; 유지비 없음 | ∅ | slot_unit | apply_status | status=행동불능 | n_turns:1 | high | 인첸트1210(Opus)
  - r2 | 자신의 레벨을 모두 영구히 무소울로 변경 | on_enchant | ∅ | ∅ | slot_unit | convert_soul | to=무소울 전부 | permanent | high | 인첸트1210(Opus)
  - r3 | 실패시 무너진탑 인챈트를 아군필드 다음위치의 슬롯으로 이동 | on_enchant | ∅ | ∅ | slot_enchant | move_card | destination=아군 다음 슬롯 | instant | high | 인첸트1210(Opus)

### X00967 | 켄의룬타워 | 인첸트 | 카드 1장
- 효과문: 슬롯 유닛과 같은 능력의 아군 적 / 군 필드 유닛 전체에게 켄의룬 아 / 이템 장착. 각자 자신 필드에 장 / 착한 켄의룬 아이템 수만큼 다음 / 턴 생성 무소울 증가.
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 아군 적군 필드 유닛 전체에게 켄의룬 아이템 장착 | on_enchant | 슬롯 유닛과 같은 능력 | ∅ | all_allies | equip_card | item=켄의룬 | while_equipped | high | 인첸트1210(Opus)
  - r2 | 아군 적군 필드 유닛 전체에게 켄의룬 아이템 장착 | on_enchant | ∅ | ∅ | all_enemies | equip_card | item=켄의룬 | while_equipped | high | 인첸트1210(Opus)
  - r3 | 장착한 켄의룬 아이템 수만큼 다음턴 생성 무소울 증가 | on_enchant | 각자 | ∅ | own_player | generate_soul | no_soul=+아군 장착 수;when=다음턴 | n_turns:1 | high | 인첸트1210(Opus)
  - r4 | 장착한 켄의룬 아이템 수만큼 다음턴 생성 무소울 증가 | on_enchant | ∅ | ∅ | enemy_player | generate_soul | no_soul=+적 장착 수;when=다음턴 | n_turns:1 | high | 인첸트1210(Opus)

### X00969 | 나선계단 | 인첸트 | 카드 1장
- 효과문: 슬롯 카드가 유닛이면, 슬롯 유닛 / 의 유소울과 무소울 수 차이만큼 / 아군 핸드카드를 소각, 소각한 아 / 군 핸드 카드 수만큼 아군 다음턴 / 생성 무소울 증가.
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 아군 핸드카드를 소각 | on_enchant | 슬롯 유닛; 수=¦유소울-무소울¦ | ∅ | ally_hand_all | discard_card | count=¦유소울-무소울¦ | instant | high | 인첸트1210(Opus)
  - r2 | 아군 다음턴생성 무소울 증가 | on_enchant | ∅ | ∅ | own_player | generate_soul | no_soul=+소각 수;when=다음턴 | n_turns:1 | high | 인첸트1210(Opus)

### X00970 | 기다림의장소 | 인첸트 | 카드 1장
- 효과문: 슬롯에 카드가 있으면 기다림의장 / 소 인챈트 아군 필드 다음 위치의 / 슬롯으로 이동, 슬롯에 카드가 없 / 으면 기다림의장소 인챈트가 위치 / 한 슬롯번호×2만큼 아군 다음턴 / 생성 무소울 증가.
- 능력_규칙설명: ▶ 인첸트의 소울 증가 효과 발동 후 파괴됩니다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 기다림의장소 인챈트 아군 필드 다음 위치의슬롯으로 이동 | on_enchant | 슬롯에 카드 있음 | ∅ | slot_enchant | move_card | destination=아군 다음 슬롯 | instant | high | 인첸트1210(Opus)
  - r2 | 슬롯번호×2만큼 아군 다음턴생성 무소울 증가 | on_enchant | 슬롯 비어 있음; 발동 후 파괴 | ∅ | own_player | generate_soul | no_soul=+슬롯 번호×2;when=다음턴 | n_turns:1 | high | 인첸트1210(Opus)
  - r3 | 인첸트의 소울 증가 효과 발동 후 파괴 | on_enchant | ∅ | ∅ | slot_enchant | destroy | ∅ | instant | high | 인첸트1210(Opus)

### X00971 | 저주과농장 | 인첸트 | 카드 1장
- 효과문: 슬롯 카드가 마법이면, 적군 필드 / 아이템 미장착 유닛1에게 저주과 / 카드 장착하고 슬롯 카드가 유닛 / 이면 아군 필드의 아이템 미장착 / 유닛1에게 저주과 카드 장착.
- 능력_규칙설명: ★ 저주과 : *0 / *0 / +4.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 적군 필드아이템 미장착 유닛1에게 저주과카드 장착 | on_enchant | 슬롯 카드가 마법 | ∅ | enemy_field_unit_1 | equip_card | item=저주과;pick=아이템 미장착 적 유닛1 | while_equipped | high | 인첸트1210(Opus)
  - r2 | 아군 필드의 아이템 미장착유닛1에게 저주과 카드 장착 | on_enchant | 슬롯 카드가 유닛 | ∅ | ally_field_unit_1 | equip_card | item=저주과;pick=아이템 미장착 아군 유닛1 | while_equipped | high | 인첸트1210(Opus)
