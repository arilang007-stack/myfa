# REVIEW_104 — 효과 3개 재검수 (X06700 ~ X06702, 종류: 마법)

이 작업은 **이미 만들어진 효과 표를 원문과 다시 대조해 틀린 곳을 찾는 일**이다. 새로 분류하는 일이 아니다. 이전 맥락은 없다고 생각하고 아래 순서를 **번호대로** 따른다.

## 순서
1. **`data/effects/review/REVIEW_RULES.md`를 끝까지 읽는다.** 판정 기준·오류 유형·출력 형식이 거기 있다. (읽지 않고 시작하면 결과를 쓸 수 없다.)
2. **`data/effects/orders/LITE_RULES.md`를 끝까지 읽는다.** 허용 값(trigger/target/operation/duration)과 확정 규칙이 거기 있다.
3. 이 파일 아래의 ID 블록을 **위에서부터 하나씩** 읽는다. 블록마다 REVIEW_RULES 3장의 순서(원문 조각 나누기 → 조각마다 대응 줄 찾기 → 줄 점검 → 판정)를 **실제로 수행**한다. 코드·키워드 검색으로 자동 판정하지 않는다.
4. ID마다 판정 한 줄을 `data/effects/review/results/REVIEW_104_verdict.csv`에 쓴다 (OK / FIX / ASK).
5. FIX인 ID는 **그 ID의 줄 전체를 고친 버전**으로 `data/effects/review/results/REVIEW_104_fixrows.csv`에 쓴다 (12열 표준 형식, REVIEW_RULES 6장).
6. 제출 전에 REVIEW_RULES 8장의 자체 점검을 한다.
7. `data/effects/PROGRESS.md` 맨 아래에 한 줄 추가하고, 작업 브랜치 `chatgpt-workspace`에만 저장한다(`main`은 읽기 전용). 그다음 **멈추고** 보고한다. 다음 주문서는 사용자가 지시할 때만 시작한다.

- 결과 파일 1: `data/effects/review/results/REVIEW_104_verdict.csv`
- 결과 파일 2: `data/effects/review/results/REVIEW_104_fixrows.csv` (FIX가 하나도 없으면 헤더만 있는 파일)
- 보고 형식(한 줄): `REVIEW_104 완료. ID 3/3, OK a / FIX b / ASK c, 불확실: X0….`
- 이 파일에 있는 ID만 다룬다. 다른 ID·다른 파일의 내용을 가져와 섞지 않는다.

## 줄 표기법
현재 줄은 `r번호 | source_span | trigger | condition | cost | target | operation | value | duration | confidence | note` 순서다. `∅`는 빈칸이다. 원문의 `/`는 카드 위 줄바꿈 자리이므로 문장을 이어서 읽는다.

---

### X06700 | 울티밋애로우 | 마법 | 카드 1장
- 효과문: 적 핸드/필드에 위치한 마법 수가 / 레벨인 매직트랙커 1를 아군 필드 / 맨 뒤에 행동불능으로 소환한 후, / 적 핸드와 필드에 존재하는 마법 / 수만큼의 적 필드 유닛에게 각각
- 능력_규칙설명: ★ 매직트랙커(공방턴 마법) : 적 핸드와 필드에 다른 마법 카드가 3종이상 존재하면, 적 핸드와 필드에 위치한 마법을 모두 파괴한 후, 파괴한 마법 수만큼 적 다음턴 생성 무소울을 증가시킨다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 행동불능으로 소환한 후 | activated | 적 핸드/필드 마법 수를 레벨로 사용 | ∅ | next_ally_field_unit | create_card | 매직트랙커; 레벨=적 핸드/필드 마법 수 | instant | medium | 복합
  - r2 | 마법수만큼의 적 필드 유닛에게 각각 | activated | ∅ | ∅ | all_enemies | unknown | 후속 효과문 잘림 | instant | low | 원문 잘림; 효과 동작 불명
  - r3 | 적 핸드와 필드에 위치한 마법을 모두 파괴한 후 | other | 적 핸드와 필드에 다른 마법 카드가 3종이상 존재 | ∅ | other | destroy | 적 핸드와 필드의 마법 카드 전체 파괴 | instant | medium | 복합; 매직트랙커 공방턴 마법; 핸드·필드 혼합 대상
  - r4 | 파괴한 마법 수만큼 적 다음턴 생성 무소울을 증가시킨다. | other | 적 핸드와 필드에 다른 마법 카드가 3종이상 존재 | ∅ | enemy_player | generate_soul | 적 다음 턴 생성 무소울 증가량=파괴한 마법 수 | instant | medium | 복합; 매직트랙커 공방턴 마법

### X06701 | 살육의기세 | 마법 | 카드 1장
- 효과문: 아군 핸드 슬롯 1,2의 유닛 카드 / 와 적 필드 슬롯 1,2 카드를 NCS / 소울로 변경후 서로 위치를 변경 / 시킨뒤, 대상 카드의 레벨차만큼의 / 아군 필드 유닛 1,2의 공체를 각 / 각 증가한다.
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 아군 핸드 슬롯 1,2의 유닛 카드 | activated | ∅ | ∅ | ally_hand_card_one | convert_soul | 아군 핸드 슬롯 1,2 유닛 카드→NCS소울 | instant | medium | 복합
  - r2 | 적 필드 슬롯 1,2 카드를 NCS | activated | ∅ | ∅ | enemy_field_unit_1 | convert_soul | 적 필드 슬롯 1,2 카드→NCS소울 | instant | medium | 복합
  - r3 | 서로 위치를 변경 | activated | ∅ | ∅ | other | move_card | 아군 핸드 슬롯 1,2와 적 필드 슬롯 1,2 카드 위치 교환 | instant | medium | 복합
  - r4 | 아군 필드 유닛 1 | activated | 대상 카드의 레벨차만큼 | ∅ | ally_field_unit_1 | modify_stats | AP/HP 증가량=대상 카드 레벨차 | instant | medium | 복합
  - r5 | 2의 공체를 각각 증가 | activated | 대상 카드의 레벨차만큼 | ∅ | ally_field_unit_2 | modify_stats | AP/HP 증가량=대상 카드 레벨차 | instant | medium | 복합

### X06702 | 선물쟁탈전 | 마법 | 카드 1장
- 효과문: 아군적군 필드 맨 뒤 유닛은 각각 / 레벨에 맞는 산타클로스소속 유닛 / 으로 교체후, 아군적군 필드 산타 / 클로스소속 유닛 수만큼 산타클로 / 스소속 유닛이 아닌 적필드 유닛 / 에 각각 HP데미지. 교체된 아군 / 유닛 산타클로스소속이면 공체가 / 영구2 증가한 성탄절양말을 장착.
- 능력_규칙설명: ★ 변경되는 유닛 목록.1레벨 : 베리 : ⓝ, 산타어시스트 1 +C3 / 0 / 4.2레벨 : 괴도산타 : ⓝ○, 산타의각오 0+2C3 / ▲1 / 4.3레벨 : 산타걸 : ⓝ○○, 선물하기 0=C5 / 1-C1 / 6.4레벨 : 퓨리산타 : ⓝ○○○, 방어이용 4+C5 / 1-C2 / 5.5레벨 이상 : 블러드산타 : ⓝⓝⓝ○○, 방어무시 5+C3 / 1-C3 / 5+C1.. / ☆ 성탄절양말 : ○○, 선물하기, +1 / +1 / +1.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 아군적군 필드 맨 뒤 유닛은 각각 | activated | ∅ | ∅ | last_ally_field_unit | transform_card | 레벨별 산타클로스 소속 유닛으로 교체 | instant | medium | 복합
  - r2 | 레벨에 맞는 산타클로스소속 유닛으로 교체후 | activated | ∅ | ∅ | last_enemy_field_unit | transform_card | 레벨별 산타클로스 소속 유닛으로 교체 | instant | medium | 복합
  - r3 | 아군적군 필드 산타클로스소속 유닛 수만큼 | activated | 산타클로스 소속이 아닌 적 필드 유닛 | ∅ | all_enemies | deal_damage | 피해량=필드 산타클로스 소속 유닛 수 | instant | medium | 복합
  - r4 | 영구2 증가한 성탄절양말을 장착. | on_summon | 교체된 아군 유닛이 산타클로스 소속 | ∅ | equipped_unit | equip_card | 성탄절양말 장착; 공체 영구 +2 | while_equipped | medium | 복합
  - r5 | +1 / +1 / +1 | passive | 성탄절양말 장착 | ∅ | equipped_unit | modify_stats | AP+1, DP+1, HP+1 | while_equipped | medium | 아이템 수치
  - r6 | 선물하기 | passive | 성탄절양말 장착 | ∅ | equipped_unit | grant_skill | 선물하기 | while_equipped | medium | 아이템 기술
  - r7 | 공체가 영구2 증가한 성탄절양말을 장착. | activated | 성탄절양말 장착 | ∅ | equipped_unit | modify_stats | AP+2, HP+2 | permanent | medium | 효과문 장착 보너스
