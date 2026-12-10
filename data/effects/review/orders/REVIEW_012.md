# REVIEW_012 — 효과 31개 재검수 (X00907 ~ X00940, 종류: 인첸트)

이 작업은 **이미 만들어진 효과 표를 원문과 다시 대조해 틀린 곳을 찾는 일**이다. 새로 분류하는 일이 아니다. 이전 맥락은 없다고 생각하고 아래 순서를 **번호대로** 따른다.

## 순서
1. **`data/effects/review/REVIEW_RULES.md`를 끝까지 읽는다.** 판정 기준·오류 유형·출력 형식이 거기 있다. (읽지 않고 시작하면 결과를 쓸 수 없다.)
2. **`data/effects/orders/LITE_RULES.md`를 끝까지 읽는다.** 허용 값(trigger/target/operation/duration)과 확정 규칙이 거기 있다.
3. 이 파일 아래의 ID 블록을 **위에서부터 하나씩** 읽는다. 블록마다 REVIEW_RULES 3장의 순서(원문 조각 나누기 → 조각마다 대응 줄 찾기 → 줄 점검 → 판정)를 **실제로 수행**한다. 코드·키워드 검색으로 자동 판정하지 않는다.
4. ID마다 판정 한 줄을 `data/effects/review/results/REVIEW_012_verdict.csv`에 쓴다 (OK / FIX / ASK).
5. FIX인 ID는 **그 ID의 줄 전체를 고친 버전**으로 `data/effects/review/results/REVIEW_012_fixrows.csv`에 쓴다 (12열 표준 형식, REVIEW_RULES 6장).
6. 제출 전에 REVIEW_RULES 8장의 자체 점검을 한다.
7. `data/effects/PROGRESS.md` 맨 아래에 한 줄 추가하고, 작업 브랜치 `chatgpt-workspace`에만 저장한다(`main`은 읽기 전용). 그다음 **멈추고** 보고한다. 다음 주문서는 사용자가 지시할 때만 시작한다.

- 결과 파일 1: `data/effects/review/results/REVIEW_012_verdict.csv`
- 결과 파일 2: `data/effects/review/results/REVIEW_012_fixrows.csv` (FIX가 하나도 없으면 헤더만 있는 파일)
- 보고 형식(한 줄): `REVIEW_012 완료. ID 31/31, OK a / FIX b / ASK c, 불확실: X0….`
- 이 파일에 있는 ID만 다룬다. 다른 ID·다른 파일의 내용을 가져와 섞지 않는다.

## 줄 표기법
현재 줄은 `r번호 | source_span | trigger | condition | cost | target | operation | value | duration | confidence | note` 순서다. `∅`는 빈칸이다. 원문의 `/`는 카드 위 줄바꿈 자리이므로 문장을 이어서 읽는다.

---

### X00907 | 녹수정동굴 | 인첸트 | 카드 1장
- 효과문: 슬롯 유닛이 숲속성 장비나 마법 능력이면, 자신의 이름수 -1만큼 공방체를 증가시킨 후, 데스상태 1턴간 부여한다.
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 자신의 이름수 -1만큼 공방체를 증가 | on_enchant | 슬롯 숲 장비 또는 마법 능력 | ∅ | slot_unit | modify_stats | ap=dp=hp=+(이름수-1) | n_turns:1 | high | 인첸트1210(Opus)
  - r2 | 데스상태 1턴간 부여 | on_enchant | ∅ | ∅ | slot_unit | apply_status | status=데스 | n_turns:1 | high | 인첸트1210(Opus)

### X00908 | 드루이드마을 | 인첸트 | 카드 1장
- 효과문: 슬롯 유닛이 드루이드 소속이면, 인첸트 유지턴만큼의 적 필드 유닛에게 적 핸드 드루이드 소속 유닛 카드 수만큼 HP데미지.
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 적 핸드 드루이드 소속 유닛 카드 수만큼 HP데미지 | on_enchant | 슬롯 드루이드; 대상 수=유지턴 | ∅ | all_enemies | deal_damage | hp=적 핸드 드루이드 유닛 수;count=유지턴 | instant | high | 인첸트1210(Opus)

### X00909 | 영주의응접실 | 인첸트 | 카드 1장
- 효과문: 슬롯 유닛이 금속 속성 장비능력이고, 적 필드 마법 1의 레벨이 슬롯 유닛의 레벨 절반(올림) 미만이면 적 필드 마법 1 파괴 후 파괴된 마법 레벨만큼 다음턴 적군 생성 무소울이 증가한다.
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 적 필드 마법 1 파괴 | on_enchant | 슬롯 금속 장비; 적 마법1 레벨 < ceil(슬롯 레벨/2) | ∅ | other | destroy | card=적 필드 마법1 | instant | high | 인첸트1210(Opus)
  - r2 | 다음턴 적군 생성 무소울이 증가 | on_enchant | ∅ | ∅ | enemy_player | generate_soul | no_soul=+파괴 마법 레벨;when=다음턴 | n_turns:1 | high | 인첸트1210(Opus)

### X00910 | 진지정비 | 인첸트 | 카드 1장
- 효과문: 슬롯 카드가 금속 유닛이면, 슬롯 유닛의 공방체+1. 슬롯 카드가 금속 마법이면, 적 필드 유닛1의 AP,DP가 각각 2씩 감소한다.
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 슬롯 유닛의 공방체+1 | on_enchant | 슬롯 금속 유닛 | ∅ | slot_unit | modify_stats | ap=+1;dp=+1;hp=+1 | n_turns:1 | high | 인첸트1210(Opus)
  - r2 | 적 필드 유닛1의 AP,DP가 각각 2씩 감소 | on_enchant | 슬롯 금속 마법 | ∅ | enemy_field_unit_1 | modify_stats | ap=-2;dp=-2 | n_turns:1 | high | 인첸트1210(Opus)

### X00911 | 아찔한절벽 | 인첸트 | 카드 1장
- 효과문: 슬롯 유닛이 장비능력 유닛이면, 아군 핸드 헬시리온 소속 유닛 1의 레벨로 적 슬롯 1,2에 위치한 유닛에게 HP 데미지를 준다.
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 적 슬롯 1,2에 위치한 유닛에게 HP 데미지 | on_enchant | 슬롯 장비 능력; 값=아군 핸드 헬시리온 유닛1 레벨 | ∅ | enemy_field_unit_1 | deal_damage | hp=헬시리온 유닛1 레벨 | instant | high | 인첸트1210(Opus)
  - r2 | 적 슬롯 1,2에 위치한 유닛에게 HP 데미지 | on_enchant | ∅ | ∅ | enemy_field_unit_2 | deal_damage | hp=헬시리온 유닛1 레벨 | instant | high | 인첸트1210(Opus)

### X00912 | 바람막이천막 | 인첸트 | 카드 1장
- 효과문: 슬롯 유닛의 공체 코인 수치가 자신의 이름수만큼 영구히 증가하고 코인 갯수를 모두 1개로 변경.
- 능력_규칙설명: ▶ 코인이 있는 곳만 인첸트 효과 적용.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 공체 코인 수치가 자신의 이름수만큼 영구히 증가 | on_enchant | 코인 있는 곳만 | ∅ | slot_unit | modify_coin | ap_coin_value=+이름수;hp_coin_value=+이름수 | permanent | high | 인첸트1210(Opus)
  - r2 | 코인 갯수를 모두 1개로 변경 | on_enchant | ∅ | ∅ | slot_unit | modify_coin | coin_count=1 | permanent | high | 인첸트1210(Opus)

### X00913 | 궁중목욕탕 | 인첸트 | 카드 1장
- 효과문: 슬롯카드가 적 필드 빛속성 필드 / 유닛 수이하 레벨 마법이면, 아내 / 의기도 카드로 교체, 유닛이면 행 / 동불능. 슬롯 카드의 레벨만큼 아 / 군 다음턴 생성 무소울 증가.
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 아내의기도 카드로 교체 | on_enchant | 슬롯 마법 레벨 ≤ 적 필드 빛 유닛 수 | ∅ | slot_card | transform_card | card=아내의기도 | instant | high | 인첸트1210(Opus)
  - r2 | 유닛이면 행동불능 | on_enchant | 슬롯 카드가 유닛 | ∅ | slot_unit | apply_status | status=행동불능 | n_turns:1 | high | 인첸트1210(Opus)
  - r3 | 슬롯 카드의 레벨만큼 아군 다음턴 생성 무소울 증가 | on_enchant | ∅ | ∅ | own_player | generate_soul | no_soul=+슬롯 레벨;when=다음턴 | n_turns:1 | high | 인첸트1210(Opus)

### X00914 | 왕궁내부 | 인첸트 | 카드 1장
- 효과문: 슬롯 카드가 유닛이고 빛 유소울 / 을 가지고 있다면, 행운의증표로 / 교체 후 아군 필드 맨 뒤에 골든 / 램 카드 소환.
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 행운의증표로교체 | on_enchant | 슬롯 유닛 빛 유소울 보유 | ∅ | slot_unit | transform_card | card=행운의증표 | instant | high | 인첸트1210(Opus)
  - r2 | 아군 필드 맨 뒤에 골든램 카드 소환 | on_enchant | ∅ | ∅ | other | create_card | card=골든램;position=아군 필드 맨 뒤 | instant | high | 인첸트1210(Opus)

### X00915 | 지하연구실 | 인첸트 | 카드 1장
- 효과문: 슬롯 카드가 마법이면 아군 적군 / 필드 유닛 전체 파괴 후 파괴된 / 만큼 적 핸드카드 소각. 파괴된 / 아군 유닛수 만큼 아군 LP증가.
- 능력_규칙설명: ▶ 소각할 적군 핸드 카드가 부족하면 유닛이 파괴되지 않습니다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 아군 적군필드 유닛 전체 파괴 | on_enchant | 슬롯 카드가 마법; 적 핸드 부족 시 미파괴 | ∅ | all_allies | destroy | ∅ | instant | high | 인첸트1210(Opus)
  - r2 | 아군 적군필드 유닛 전체 파괴 | on_enchant | ∅ | ∅ | all_enemies | destroy | ∅ | instant | high | 인첸트1210(Opus)
  - r3 | 파괴된만큼 적 핸드카드 소각 | on_enchant | ∅ | ∅ | enemy_hand_all | discard_card | count=파괴 수 | instant | high | 인첸트1210(Opus)
  - r4 | 파괴된아군 유닛수 만큼 아군 LP증가 | on_enchant | ∅ | ∅ | own_player | modify_lp | lp=+파괴 아군 유닛 수 | instant | high | 인첸트1210(Opus)

### X00916 | 매립장소 | 인첸트 | 카드 1장
- 효과문: 슬롯 유닛이 스피릿 종족이면 파 / 괴 후, 아군 핸드카드 수 만큼의 / 공체와 파괴된 유닛의 레벨절반 / (올림)만큼의 레벨을 영구히 가지 / 며 코인이 모두 +인 스피릿 유닛 / 을 아군 필드 다음 위치에 최대 / 2장 소환.
- 능력_규칙설명: ▶ 레벨은 모두 유소울.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 슬롯 유닛이 스피릿 종족이면 파괴 | on_enchant | 슬롯 스피릿 종족 | ∅ | slot_unit | destroy | ∅ | instant | high | 인첸트1210(Opus)
  - r2 | 스피릿 유닛을 아군 필드 다음 위치에 최대2장 소환 | on_enchant | ∅ | ∅ | next_ally_field_unit | create_card | card=스피릿;ap=hp=아군 핸드 수(영구);level=ceil(파괴 레벨/2) 유소울;coin=모두 +;max=2 | instant | high | 인첸트1210(Opus)

### X00917 | 책략가의서재 | 인첸트 | 카드 1장
- 효과문: 슬롯 유닛 행동불능 후 유소울 수 / 만큼의 적 필드 유닛은 무소울 수 / 만큼 AP/HP감소. 아군 필드 유닛 / 전체는 슬롯유닛의 무소울 수만큼 / AP감소.
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 슬롯 유닛 행동불능 | on_enchant | ∅ | ∅ | slot_unit | apply_status | status=행동불능 | n_turns:1 | high | 인첸트1210(Opus)
  - r2 | 무소울 수만큼 APHP감소 | on_enchant | 대상 수=슬롯 유소울 | ∅ | all_enemies | modify_stats | ap=-슬롯 무소울;hp=-슬롯 무소울;count=슬롯 유소울 | n_turns:1 | high | 인첸트1210(Opus)
  - r3 | 아군 필드 유닛전체는 슬롯유닛의 무소울 수만큼AP감소 | on_enchant | ∅ | ∅ | all_allies | modify_stats | ap=-슬롯 무소울 | n_turns:1 | high | 인첸트1210(Opus)

### X00918 | 비밀장소입구 | 인첸트 | 카드 1장
- 효과문: 슬롯 유닛이 뮤턴트종족이면, 자 / 신의 이름 수 만큼 AP증가 후 아 / 군 핸드 빈공간 1에 오르고 카드 / 1을 생성한다.
- 능력_규칙설명: 오르그 : 3+C1 / 1-C1 / 2+C2
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 자신의 이름 수 만큼 AP증가 | on_enchant | 슬롯 뮤턴트 | ∅ | slot_unit | modify_stats | ap=+이름수 | n_turns:1 | high | 인첸트1210(Opus)
  - r2 | 아군 핸드 빈공간 1에 오르고 카드1을 생성 | on_enchant | ∅ | ∅ | ally_hand_all | create_card | card=오르그;count=1 | instant | high | 인첸트1210(Opus)

### X00919 | 소금광산 | 인첸트 | 카드 1장
- 효과문: 슬롯 유닛이 물속성이면, 아군은 / 슬롯 유닛의 유소울 수만큼 다음 / 턴 생성 무소울 증가. 적군은 슬 / 롯 유닛의 무소울 수 만큼 다음턴 / 생성 무소울 감소.
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 아군은슬롯 유닛의 유소울 수만큼 다음턴 생성 무소울 증가 | on_enchant | 슬롯 물속성 | ∅ | own_player | generate_soul | no_soul=+슬롯 유소울;when=다음턴 | n_turns:1 | high | 인첸트1210(Opus)
  - r2 | 적군은 슬롯 유닛의 무소울 수 만큼 다음턴생성 무소울 감소 | on_enchant | ∅ | ∅ | enemy_player | remove_soul | no_soul=-슬롯 무소울;when=다음턴 | n_turns:1 | high | 인첸트1210(Opus)

### X00920 | 해룡섬의마을 | 인첸트 | 카드 1장
- 효과문: 슬롯 유닛이 파이레트 소속이면 / 유닛의 유지비 1을 영구히 제거 / 후 아군 필드 맨 뒤에 맘몬 유닛1 / 소환 후 해당 인챈트 다음 슬롯으 / 로 이동.
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 유닛의 유지비 1을 영구히 제거 | on_enchant | 슬롯 파이레트 소속 | ∅ | slot_unit | modify_upkeep | upkeep=-1 | permanent | high | 인첸트1210(Opus)
  - r2 | 아군 필드 맨 뒤에 맘몬 유닛1소환 | on_enchant | ∅ | ∅ | other | create_card | card=맘몬;position=아군 필드 맨 뒤 | instant | high | 인첸트1210(Opus)
  - r3 | 해당 인챈트 다음 슬롯으로 이동 | on_enchant | ∅ | ∅ | slot_enchant | move_card | destination=다음 슬롯 | instant | high | 인첸트1210(Opus)

### X00921 | 숲의화원 | 인첸트 | 카드 1장
- 효과문: 슬롯 유닛이 숲 속성이고 프리, / 커먼 혹은 언커먼 등급이면 아군 / 필드 다음 위치에 동일한 유닛 1 / 복사생성 후 복사된 유닛 레벨절 / 반(내림)만큼 아군 다음턴 생성 / 무소울 감소.
- 능력_규칙설명: ▶ 인첸트의 유닛 복사는 다른 인첸트의 능력치 변동 등에 영향을 받지 않습니다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 아군필드 다음 위치에 동일한 유닛 1복사생성 | on_enchant | 슬롯 숲 유닛; 프리·커먼·언커먼 등급 | ∅ | next_ally_field_unit | create_card | card=슬롯 유닛 복사 | instant | high | 인첸트1210(Opus)
  - r2 | 아군 다음턴 생성무소울 감소 | on_enchant | ∅ | ∅ | own_player | remove_soul | no_soul=-floor(복사 레벨/2);when=다음턴 | n_turns:1 | high | 인첸트1210(Opus)

### X00922 | 황폐해진숲 | 인첸트 | 카드 1장
- 효과문: 슬롯 유닛이 독 종족이면 광폭화 / 상태를 2턴간 부여 후 핸드 빈공 / 간 1로 이동. 이동한 독 종족 / 유닛 레벨 절반(올림) 만큼의 적 / 필드 유닛은 아군 필드 독 종족 / 유닛 수 만큼 AP/DP 감소.
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 광폭화상태를 2턴간 부여 | on_enchant | 슬롯 독 종족 | ∅ | slot_unit | apply_status | status=광폭화 | n_turns:2 | high | 인첸트1210(Opus)
  - r2 | 핸드 빈공간 1로 이동 | on_enchant | ∅ | ∅ | slot_unit | move_card | destination=아군 핸드 빈공간 | instant | high | 인첸트1210(Opus)
  - r3 | 아군 필드 독 종족유닛 수 만큼 APDP 감소 | on_enchant | 대상 수=ceil(이동 유닛 레벨/2) | ∅ | all_enemies | modify_stats | ap=-아군 필드 독 종족 수;dp=-같음;count=ceil(레벨/2) | n_turns:1 | high | 인첸트1210(Opus)

### X00923 | 빈참모실 | 인첸트 | 카드 1장
- 효과문: 슬롯 카드가 유닛이면, 적군 핸드 / 아이템 카드1을 소환소울이 모두 / ncs이고 해당 아이템 카드와 동일 / 레벨인 슬롯 유닛으로 변경.
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 적군 핸드아이템 카드1을 소환소울이 모두ncs이고 해당 아이템 카드와 동일레벨인 슬롯 유닛으로 변경 | on_enchant | 슬롯 카드가 유닛 | ∅ | enemy_hand_card_one | transform_card | card=슬롯 유닛 복사(NCS, 아이템과 같은 레벨);pick=적 핸드 아이템1 | instant | high | 인첸트1210(Opus)

### X00924 | 주점 | 인첸트 | 카드 1장
- 효과문: 슬롯 유닛이 길단소속이고 아이템 / 을 장착하고 있으면, 장착한 아이 / 템 레벨 이하인 적 필드 유닛1을 / 파괴한다.
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 장착한 아이템 레벨 이하인 적 필드 유닛1을파괴 | on_enchant | 슬롯 길단 소속·아이템 장착 | ∅ | enemy_field_unit_1 | destroy | pick=레벨 ≤ 아이템 레벨 적 유닛1 | instant | high | 인첸트1210(Opus)

### X00925 | 저주의발자국 | 인첸트 | 카드 1장
- 효과문: 슬롯 카드를 파괴 후 아군 백필드 / 바위지대 카드 수+1 만큼의 공체 / (최대 6)를 영구히 가지는 바위정 / 령(N)을 카드레벨 절반(올림)만큼 / 아군 필드 다음 위치에 소환.
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 슬롯 카드를 파괴 | on_enchant | ∅ | ∅ | slot_card | destroy | ∅ | instant | high | 인첸트1210(Opus)
  - r2 | 바위정령(N)을 카드레벨 절반(올림)만큼아군 필드 다음 위치에 소환 | on_enchant | ∅ | ∅ | next_ally_field_unit | create_card | card=바위정령(N);ap=hp=min(아군 바위지대+1,6) 영구;count=ceil(파괴 레벨/2) | instant | high | 인첸트1210(Opus)

### X00926 | 사막유골 | 인첸트 | 카드 1장
- 효과문: 슬롯 유닛이 샌드 소속이면 핸드 / 빈공간 1로 이동후, 해당 유닛의 / 코인수 이하 레벨인 적 필드 유닛 / 1을 데스상태를 1턴간 부여해 아 / 군 필드 맨 앞으로 이동.
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 핸드빈공간 1로 이동 | on_enchant | 슬롯 샌드 소속 | ∅ | slot_unit | move_card | destination=아군 핸드 빈공간 | instant | high | 인첸트1210(Opus)
  - r2 | 데스상태를 1턴간 부여해 아군 필드 맨 앞으로 이동 | on_enchant | 레벨 ≤ 이동 유닛 코인수인 적 필드 유닛1 | ∅ | enemy_field_unit_1 | move_card | destination=아군 필드 맨 앞 | instant | high | 인첸트1210(Opus)
  - r3 | 데스상태를 1턴간 부여 | on_enchant | ∅ | ∅ | enemy_field_unit_1 | apply_status | status=데스 | n_turns:1 | high | 인첸트1210(Opus)

### X00927 | 와인바 | 인첸트 | 카드 1장
- 효과문: 슬롯 카드를 파괴한 후 파괴된 카 / 드의 레벨과 적 필드카드 중 이름 / 수가 같은 카드를 아군 필드 맨 / 뒤에 행동불능 상태로 이동. 성공 / 시 와인바 인챈트를 적 필드슬롯1 / 로 이동.
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 슬롯 카드를 파괴 | on_enchant | ∅ | ∅ | slot_card | destroy | ∅ | instant | high | 인첸트1210(Opus)
  - r2 | 이름수가 같은 카드를 아군 필드 맨뒤에 행동불능 상태로 이동 | on_enchant | 적 필드 카드 중 이름수 = 파괴 카드 레벨 | ∅ | other | move_card | card=조건 맞는 적 필드 카드;destination=아군 필드 맨 뒤;state=행동불능 | instant | high | 인첸트1210(Opus)
  - r3 | 성공시 와인바 인챈트를 적 필드슬롯1로 이동 | on_enchant | ∅ | ∅ | slot_enchant | move_card | destination=적 1번 슬롯 | instant | high | 인첸트1210(Opus)

### X00929 | 의식의장소 | 인첸트 | 카드 1장
- 효과문: 슬롯 유닛이 위치 소속이면 행동 / 불능 후 아군적군 핸드 빈공간 수 / 만큼의 공체를 영구히 가지는 위 / 치캣을 아군필드 다음 위치 소환.
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 행동불능 | on_enchant | 슬롯 위치 소속 | ∅ | slot_unit | apply_status | status=행동불능 | n_turns:1 | high | 인첸트1210(Opus)
  - r2 | 위치캣을 아군필드 다음 위치 소환 | on_enchant | ∅ | ∅ | next_ally_field_unit | create_card | card=위치캣;ap=hp=아군+적 핸드 빈공간 수(영구) | instant | high | 인첸트1210(Opus)

### X00930 | 저주받은늪 | 인첸트 | 카드 1장
- 효과문: 슬롯 유닛이 암흑속성이면 레벨만 / 큼 아군 소각장에 죽음의늪 카드 / 를 생성하고, 인챈트 유지턴만큼 / 적 다음턴 생성 무소울 증가.
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 레벨만큼 아군 소각장에 죽음의늪 카드를 생성 | on_enchant | 슬롯 암흑 | ∅ | ally_discard_pile | create_card | card=죽음의늪;count=슬롯 레벨 | instant | high | 인첸트1210(Opus)
  - r2 | 인챈트 유지턴만큼적 다음턴 생성 무소울 증가 | on_enchant | ∅ | ∅ | enemy_player | generate_soul | no_soul=+유지턴;when=다음턴 | n_turns:1 | high | 인첸트1210(Opus)

### X00932 | 지하비밀통로 | 인첸트 | 카드 1장
- 효과문: 슬롯 유닛이 뮤턴트 종족이면 슬 / 롯 유닛의 유지비만큼 아군 핸드 / 카드를 소각하고, 소각된 아군 / 핸드 카드 수 미만 레벨인 적 필 / 드 유닛을 앞에서부터 아군 필드 / 맨 뒤에 차례대로 이동.
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 슬롯 유닛의 유지비만큼 아군 핸드카드를 소각 | on_enchant | 슬롯 뮤턴트 | ∅ | ally_hand_all | discard_card | count=슬롯 유지비 | instant | high | 인첸트1210(Opus)
  - r2 | 적 필드 유닛을 앞에서부터 아군 필드맨 뒤에 차례대로 이동 | on_enchant | 레벨 < 소각 수 | ∅ | all_enemies | move_card | destination=아군 필드 맨 뒤;order=적 필드 앞에서부터 | instant | high | 인첸트1210(Opus)

### X00933 | 조용한부두 | 인첸트 | 카드 1장
- 효과문: 슬롯 유닛이 C랭크면 상급강화, / B랭크면 중급강화, A랭크면 하급 / 강화 상태를 조용한부두 남은 유 / 지턴+1 만큼의 유지턴으로 부여.
- 능력_규칙설명: ★ 하급강화 상태 : AP+2 / ★ 중급강화 상태 : AP/HP+2 DP+1 / ★ 상급강화 상태 : AP/DP/HP+1, 코인+1, 코인확률+10%.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | C랭크면 상급강화,B랭크면 중급강화, A랭크면 하급강화 상태 | on_enchant | ∅ | ∅ | slot_unit | apply_status | status=랭크별(C 상급강화/B 중급강화/A 하급강화);turns=남은 유지턴+1 | variable_turns | high | 인첸트1210(Opus)

### X00934 | 낭떠러지 | 인첸트 | 카드 1장
- 효과문: 슬롯유닛이 펭귄종족 유닛이면 슬 / 롯 유닛 파괴 후 파괴된 펭귄종족 / 유닛의 레벨과 낭떠러지 인챈트의 / 유지턴 차이만큼 큐브크래쉬 카드 / 다음 위치 소환.
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 슬롯 유닛 파괴 | on_enchant | 슬롯 펭귄 종족 | ∅ | slot_unit | destroy | ∅ | instant | high | 인첸트1210(Opus)
  - r2 | 큐브크래쉬 카드다음 위치 소환 | on_enchant | 수=¦파괴 레벨-유지턴¦ | ∅ | next_ally_field_unit | create_card | card=큐브크래쉬;count=¦레벨-유지턴¦ | instant | high | 인첸트1210(Opus)

### X00935 | 독안개 | 인첸트 | 카드 1장
- 효과문: 슬롯 카드가 마법이면 적군 필드 / 맨 앞에 슬롯 마법의 유소울만큼 / 사성구를 생성 후 슬롯 마법의 레 / 벨만큼의 아군 유닛에게 더블디펜 / 스 기술을 부여.
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 적군 필드맨 앞에 슬롯 마법의 유소울만큼사성구를 생성 | on_enchant | 슬롯 카드가 마법 | ∅ | other | create_card | card=사성구;count=슬롯 마법 유소울;position=적 필드 맨 앞 | instant | high | 인첸트1210(Opus)
  - r2 | 아군 유닛에게 더블디펜스 기술을 부여 | on_enchant | 대상 수=마법 레벨 | ∅ | all_allies | grant_skill | skill=더블디펜스;count=마법 레벨 | n_turns:1 | high | 인첸트1210(Opus)

### X00936 | 부화의동굴 | 인첸트 | 카드 1장
- 효과문: 슬롯 유닛이 치명공격 기술 보유 / 유닛이면, 광분공격으로 영구변경 / 후 적 필드 최고레벨 유닛 1에게 / 고독상태를 2턴간 부여.
- 능력_규칙설명: ★ 고독 상태 : 상태 해제시 자신을 제외한 아군 필드 유닛을 전부 파괴한다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 광분공격으로 영구변경 | on_enchant | 슬롯 치명공격 보유 | ∅ | slot_unit | replace_skill | skill=광분공격 | permanent | high | 인첸트1210(Opus)
  - r2 | 적 필드 최고레벨 유닛 1에게고독상태를 2턴간 부여 | on_enchant | ∅ | ∅ | enemy_field_unit_1 | apply_status | status=고독;pick=적 최고레벨 유닛1 | n_turns:2 | high | 인첸트1210(Opus)

### X00937 | 한적한마을 | 인첸트 | 카드 1장
- 효과문: 슬롯 유닛이 장비, 마법 능력 유 / 닛이면 슬롯 유닛 레벨이하 적군 / 핸드 야수 능력 유닛 1에게 야수 / 고삐를 장착시켜 적 필드 맨 앞 / 에 소환.
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 야수고삐를 장착시켜 적 필드 맨 앞에 소환 | on_enchant | 슬롯 장비·마법 능력; 슬롯 레벨 이하 적 핸드 야수 유닛1 | ∅ | enemy_hand_unit_one | equip_card | item=야수고삐 | while_equipped | high | 인첸트1210(Opus)
  - r2 | 적 필드 맨 앞에 소환 | on_enchant | ∅ | ∅ | enemy_hand_unit_one | move_card | destination=적 필드 맨 앞 | instant | high | 인첸트1210(Opus)

### X00938 | 국경의요새 | 인첸트 | 카드 1장
- 효과문: 슬롯 유닛이 강철화 능력 보유 유 / 닛이면 슬롯 유닛의 코인 개수 이 / 하 레벨인 적 필드 유닛 1을 아군 / 필드 맨 뒤에 행동불능으로 이동.
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 아군필드 맨 뒤에 행동불능으로 이동 | on_enchant | 슬롯 강철화 보유; 레벨 ≤ 슬롯 코인 개수인 적 필드 유닛1 | ∅ | enemy_field_unit_1 | move_card | destination=아군 필드 맨 뒤;state=행동불능 | instant | high | 인첸트1210(Opus)

### X00940 | 태고의유적 | 인첸트 | 카드 1장
- 효과문: 슬롯 유닛이 대지 속성 유닛이면 / "태고의유적" 인챈트의 슬롯번호 / 만큼 슬롯 대지 유닛의 공방체를 / 증가시키고, "태고의유적" 인챈트 / 를 다음 슬롯으로 이동.
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 슬롯번호만큼 슬롯 대지 유닛의 공방체를증가 | on_enchant | 슬롯 대지 유닛 | ∅ | slot_unit | modify_stats | ap=dp=hp=+슬롯 번호 | n_turns:1 | high | 인첸트1210(Opus)
  - r2 | "태고의유적" 인챈트를 다음 슬롯으로 이동 | on_enchant | ∅ | ∅ | slot_enchant | move_card | destination=다음 슬롯 | instant | high | 인첸트1210(Opus)
