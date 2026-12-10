# REVIEW_060 — 효과 22개 재검수 (X06528 ~ X06552, 종류: 마법)

이 작업은 **이미 만들어진 효과 표를 원문과 다시 대조해 틀린 곳을 찾는 일**이다. 새로 분류하는 일이 아니다. 이전 맥락은 없다고 생각하고 아래 순서를 **번호대로** 따른다.

## 순서
1. **`data/effects/review/REVIEW_RULES.md`를 끝까지 읽는다.** 판정 기준·오류 유형·출력 형식이 거기 있다. (읽지 않고 시작하면 결과를 쓸 수 없다.)
2. **`data/effects/orders/LITE_RULES.md`를 끝까지 읽는다.** 허용 값(trigger/target/operation/duration)과 확정 규칙이 거기 있다.
3. 이 파일 아래의 ID 블록을 **위에서부터 하나씩** 읽는다. 블록마다 REVIEW_RULES 3장의 순서(원문 조각 나누기 → 조각마다 대응 줄 찾기 → 줄 점검 → 판정)를 **실제로 수행**한다. 코드·키워드 검색으로 자동 판정하지 않는다.
4. ID마다 판정 한 줄을 `data/effects/review/results/REVIEW_060_verdict.csv`에 쓴다 (OK / FIX / ASK).
5. FIX인 ID는 **그 ID의 줄 전체를 고친 버전**으로 `data/effects/review/results/REVIEW_060_fixrows.csv`에 쓴다 (12열 표준 형식, REVIEW_RULES 6장).
6. 제출 전에 REVIEW_RULES 8장의 자체 점검을 한다.
7. `data/effects/PROGRESS.md` 맨 아래에 한 줄 추가하고, 작업 브랜치 `chatgpt-workspace`에만 저장한다(`main`은 읽기 전용). 그다음 **멈추고** 보고한다. 다음 주문서는 사용자가 지시할 때만 시작한다.

- 결과 파일 1: `data/effects/review/results/REVIEW_060_verdict.csv`
- 결과 파일 2: `data/effects/review/results/REVIEW_060_fixrows.csv` (FIX가 하나도 없으면 헤더만 있는 파일)
- 보고 형식(한 줄): `REVIEW_060 완료. ID 22/22, OK a / FIX b / ASK c, 불확실: X0….`
- 이 파일에 있는 ID만 다룬다. 다른 ID·다른 파일의 내용을 가져와 섞지 않는다.

## 줄 표기법
현재 줄은 `r번호 | source_span | trigger | condition | cost | target | operation | value | duration | confidence | note` 순서다. `∅`는 빈칸이다. 원문의 `/`는 카드 위 줄바꿈 자리이므로 문장을 이어서 읽는다.

---

### X06528 | 계약만료 | 마법 | 카드 1장
- 효과문: 아군 소각장 "업화의계약서", "계 / 약의검" 아이템 수만큼의 적 필드 / 유닛을 "지옥행인"으로 교체하고, / 교체된 적 필드 유닛 수만큼 아군 / 소각장에서 "업화의계약서", "계 / 약의검" 아이템 카드를 삭제한다.
- 능력_규칙설명: ☆ 지옥행인 : ●, 0+C2/0/3.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 아군 소각장 "업화의계약서", "계 / 약의검" 아이템 수만큼의 적 필드 / 유닛을 "지옥행인"으로 교체하고, | activated | ∅ | ∅ | all_enemies | transform_card | to=지옥행인;count=아군 소각장 업화의계약서+계약의검 수;selection=앞쪽부터 | instant | high | ∅
  - r2 | 교체된 적 필드 유닛 수만큼 아군 / 소각장에서 "업화의계약서", "계 / 약의검" 아이템 카드를 삭제한다. | activated | 적 필드 유닛 교체 성공 | ∅ | ally_discard_pile | discard_card | card=업화의계약서;count=교체된 적 필드 유닛 수 | instant | high | ∅
  - r3 | "계약의검" 아이템 카드를 삭제한다. | activated | 적 필드 유닛 교체 성공 | ∅ | ally_discard_pile | discard_card | card=계약의검;count=교체된 적 필드 유닛 수 | instant | high | ∅

### X06529 | 매직타이푼 | 마법 | 카드 1장
- 효과문: 적 필드 유닛 수만큼 아군 소각장 / "블루매직북", "마나콜렉터" 아이 / 템을 삭제하고, 삭제한 해당 아이 / 템 수의 적필드 유닛에게 삭제한 / 아이템수X8 만큼 적 1부터 방체 / 단계별 데미지를 준다.
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 적 필드 유닛 수만큼 아군 소각장 / "블루매직북", "마나콜렉터" 아이 / 템을 삭제하고, | activated | ∅ | ∅ | ally_discard_pile | discard_card | card=블루매직북;count=적 필드 유닛 수 | instant | high | ∅
  - r2 | "마나콜렉터" 아이 / 템을 삭제하고, | activated | ∅ | ∅ | ally_discard_pile | discard_card | card=마나콜렉터;count=적 필드 유닛 수 | instant | high | ∅
  - r3 | 삭제한 해당 아이 / 템 수의 적필드 유닛에게 삭제한 / 아이템수X8 만큼 적 1부터 방체 / 단계별 데미지를 준다. | activated | 앞서 아이템 삭제 성공 | ∅ | all_enemies | deal_damage | damage=삭제한 아이템 수×8;method=방체 단계별;count=삭제한 아이템 수;target_start=적 필드 유닛1 | instant | high | ∅

### X06530 | 성장의힘 | 마법 | 카드 1장
- 효과문: 적 필드 유닛 수만큼 아군 소각장 / "고대숲의연꽃", "성장의우리" 아 / 이템 삭제 후 삭제한 아이템수+1 / 만큼 적 필드 유닛을 맨앞에서 부 / 터 행동불능시키고, 행동불능 시 / 킨 유닛 수만큼 적 핸드 전체 유 / 소울을 증가시킨다.
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 적 필드 유닛 수만큼 아군 소각장 / "고대숲의연꽃", "성장의우리" 아 / 이템 삭제 후 | activated | ∅ | ∅ | ally_discard_pile | discard_card | card=고대숲의연꽃;count=적 필드 유닛 수 | instant | high | ∅
  - r2 | "성장의우리" 아 / 이템 삭제 후 | activated | ∅ | ∅ | ally_discard_pile | discard_card | card=성장의우리;count=적 필드 유닛 수 | instant | high | ∅
  - r3 | 삭제한 아이템수+1 / 만큼 적 필드 유닛을 맨앞에서 부 / 터 행동불능시키고, | activated | 앞서 아이템 삭제 성공 | ∅ | all_enemies | apply_status | status=행동불능;count=삭제한 아이템 수+1;selection=앞쪽부터 | n_turns:1 | high | ∅

### X06531 | 비밀의공포 | 마법 | 카드 1장
- 효과문: 아군 소각장 "동상의열쇠", "비밀 / 의동상" 아이템 수만큼의 적 필드 / 유닛에게 아이템을 장착 유닛이면 / 모든 상태 제거 후 속박1턴, 미장 / 착 유닛이면 고갈상태를 1턴 부여 / 하고, 상태를 부여한 유닛수만큼 / 아군 소각장에서 "동상의열쇠", / "비밀의동상" 아이템 삭제.
- 능력_규칙설명: ★ 속박 상태 : 매턴 소울코스트시에 상대 필드 맨뒤로 이동. / ★ 고갈 상태 : 상태 해제시 아이템 미착용 유닛일 경우 파괴.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 아군 소각장 "동상의열쇠", "비밀 / 의동상" 아이템 수만큼의 적 필드 / 유닛에게 아이템을 장착 유닛이면 / 모든 상태 제거 후 속박1턴, | activated | 적 필드 유닛 아이템 장착 여부 | ∅ | all_enemies | remove_status | status=all;count=아군 소각장 동상의열쇠+비밀의동상 수;filter=아이템 장착 적 필드 유닛 | instant | high | ∅
  - r2 | 속박1턴, | activated | 아이템 장착 적 필드 유닛 | ∅ | all_enemies | apply_status | status=속박;count=아군 소각장 동상의열쇠+비밀의동상 수;filter=아이템 장착 유닛 | n_turns:1 | high | ∅
  - r3 | 미장 / 착 유닛이면 고갈상태를 1턴 부여 | activated | 아이템 미장착 적 필드 유닛 | ∅ | all_enemies | apply_status | status=고갈;count=아군 소각장 동상의열쇠+비밀의동상 수;filter=아이템 미장착 유닛 | n_turns:1 | high | 고갈 상태 해제 시 아이템 미착용 유닛이면 파괴
  - r4 | 상태를 부여한 유닛수만큼 / 아군 소각장에서 "동상의열쇠", | activated | 상태 부여 적 필드 유닛 존재 | ∅ | ally_discard_pile | discard_card | card=동상의열쇠;count=상태 부여한 적 필드 유닛 수 | instant | high | ∅
  - r5 | "비밀의동상" 아이템 삭제. | activated | 상태 부여 적 필드 유닛 존재 | ∅ | ally_discard_pile | discard_card | card=비밀의동상;count=상태 부여한 적 필드 유닛 수 | instant | high | ∅

### X06532 | 역행의시간 | 마법 | 카드 1장
- 효과문: 아군 소각장 "에이션트본", "잊혀 / 진조각상" 아이템 수만큼의 적 필 / 드 유닛을 적 덱 맨위로 이동시키 / 고, 이동시킨 유닛 수만큼 아군 / 다음턴 무소울 증가 후, 적 덱위 / 로 이동시킨 유닛 수만큼 아군 소 / 각장 "에이션트본", "잊혀진조각 / 상" 아이템을 삭제시킨다.
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 아군 소각장 "에이션트본", "잊혀 / 진조각상" 아이템 수만큼의 적 필 / 드 유닛을 적 덱 맨위로 이동시키 / 고, | activated | ∅ | ∅ | all_enemies | move_card | count=아군 소각장 에이션트본+잊혀진조각상 수;destination=적 덱 맨 위;selection=앞쪽부터 | instant | high | ∅
  - r2 | 이동시킨 유닛 수만큼 아군 / 다음턴 무소울 증가 후, | activated | 적 필드 유닛 이동 성공 | ∅ | own_player | generate_soul | neutral_soul=+이동한 유닛 수;timing=next_turn | instant | high | ∅
  - r3 | 아군 소 / 각장 "에이션트본", "잊혀진조각 / 상" 아이템을 삭제시킨다. | activated | 적 필드 유닛 이동 성공 | ∅ | ally_discard_pile | discard_card | card=에이션트본;count=이동한 유닛 수 | instant | high | ∅
  - r4 | "잊혀진조각상" 아이템을 삭제시킨다. | activated | 적 필드 유닛 이동 성공 | ∅ | ally_discard_pile | discard_card | card=잊혀진조각상;count=이동한 유닛 수 | instant | high | ∅

### X06533 | 최후의시련 | 마법 | 카드 1장
- 효과문: 아군 소각장 "황혼의검", "여명의 / 검" 아이템 수만큼의 적 필드 유 / 닛을 아군 필드 다음 위치에 행동 / 가능으로 복사 생성하고, 복사 생 / 성된 유닛 수만큼 아군 소각장 " / 황혼의검", "여명의검" 아이템을 / 삭제시킨다.
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 아군 소각장 "황혼의검", "여명의 / 검" 아이템 수만큼의 적 필드 유 / 닛을 아군 필드 다음 위치에 행동 / 가능으로 복사 생성하고, | activated | ∅ | ∅ | next_ally_field_unit | create_card | card=적 필드 유닛 복사본;count=아군 소각장 황혼의검+여명의검 수;destination=아군 필드 다음 위치;action_state=active | instant | high | ∅
  - r2 | 복사 생 / 성된 유닛 수만큼 아군 소각장 " / 황혼의검" | activated | 적 필드 유닛 복사 성공 | ∅ | ally_discard_pile | discard_card | card=황혼의검;count=복사 생성된 유닛 수 | instant | high | ∅
  - r3 | "여명의검" 아이템을 / 삭제시킨다. | activated | 적 필드 유닛 복사 성공 | ∅ | ally_discard_pile | discard_card | card=여명의검;count=복사 생성된 유닛 수 | instant | high | ∅

### X06534 | 영혼전이 | 마법 | 카드 1장
- 효과문: 아군 적군 핸드에 상태 부여 능력 / 혹은 섀도우 능력을 가진 유닛이 / 없으면, 아군 소각장 맨 위 유닛 / 을 행동가능으로 아군 필드 맨 뒤 / 에 소환한다.
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 아군 적군 핸드에 상태 부여 능력 / 혹은 섀도우 능력을 가진 유닛이 / 없으면, 아군 소각장 맨 위 유닛 / 을 행동가능으로 아군 필드 맨 뒤 / 에 소환한다. | activated | 아군/적군 핸드에 상태 부여 능력 또는 섀도우 능력 보유 유닛 없음;아군 소각장 유닛 존재 | ∅ | last_ally_field_unit | create_card | card=아군 소각장 맨 위 유닛;count=1;destination=아군 필드 맨 뒤;action_state=active | instant | high | ∅

### X06535 | 마주보는불 | 마법 | 카드 1장
- 효과문: 아군 적군 핸드에 상태 부여 능력 / 혹은 섀도우 능력을 가진 유닛이 / 없으면, 아군 적군 핸드 유닛 수 / 만큼 적군 필드 유닛 1,2에게 각 / 각 방체 단계별 데미지를 준다.
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 아군 적군 핸드에 상태 부여 능력 / 혹은 섀도우 능력을 가진 유닛이 / 없으면, 아군 적군 핸드 유닛 수 / 만큼 적군 필드 유닛 1,2에게 각 / 각 방체 단계별 데미지를 준다. | activated | 아군/적군 핸드에 상태 부여 능력 또는 섀도우 능력 보유 유닛 없음 | ∅ | all_enemies | deal_damage | damage=아군+적군 핸드 유닛 수;method=방체 단계별;targets=적 필드 유닛1,2 | instant | high | ∅

### X06536 | 파도분쇄 | 마법 | 카드 1장
- 효과문: 아군 적군 핸드에 상태 부여 능력 / 혹은 섀도우 능력을 가진 유닛이 / 없으면, 아군 핸드 유닛 수만큼 / 적 필드 유닛 전체의 AP/HP를 / 나눈다. (내림)
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 아군 핸드 유닛 수만큼 / 적 필드 유닛 전체의 AP/HP를 / 나눈다. (내림) | activated | 아군/적군 핸드에 상태 부여 능력 또는 섀도우 능력 보유 유닛 없음 | ∅ | all_enemies | set_stats | ap=floor(AP/아군 핸드 유닛 수);hp=floor(HP/아군 핸드 유닛 수) | n_turns:1 | high | ∅

### X06537 | 나뭇잎폭풍 | 마법 | 카드 1장
- 효과문: 아군 적군 핸드에 상태 부여 능력 / 혹은 섀도우 능력을 가진 유닛이 / 없으면, 적군 핸드 유닛 전체 소 / 각 후, 소각한 유닛 수 만큼 아군 / 다음턴 무소울을 감소시킨다.
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 적군 핸드 유닛 전체 소 / 각 후, | activated | 아군/적군 핸드에 상태 부여 능력 또는 섀도우 능력 보유 유닛 없음 | ∅ | enemy_hand_card_one | discard_card | target=적군 핸드 유닛 전체 | instant | high | ∅
  - r2 | 소각한 유닛 수 만큼 아군 / 다음턴 무소울을 감소시킨다. | activated | 아군/적군 핸드에 상태 부여 능력 또는 섀도우 능력 보유 유닛 없음 | ∅ | own_player | generate_soul | neutral_soul=-(소각한 적 핸드 유닛 수);timing=next_turn | instant | high | ∅

### X06538 | 마력포개방 | 마법 | 카드 1장
- 효과문: 아군 적군 핸드에 상태 부여 능력 / 혹은 섀도우 능력을 가진 유닛이 / 없으면, 아군 필드 유닛1의 AP로 / 적군 필드 유닛1에게 방체 단계별 / 데미지, 아군 핸드 유닛1의 AP로 / 적군 필드 유닛2에게 방체 단계별 / 데미지를 준다.
- 능력_규칙설명: ※ 핸드에만 유닛이 있을시 적필드 유닛 2에게만 데미지가 적용됩니다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 아군 필드 유닛1의 AP로 / 적군 필드 유닛1에게 방체 단계별 / 데미지 | activated | 아군/적군 핸드에 상태 부여 능력 또는 섀도우 능력 보유 유닛 없음;아군 필드 유닛1 존재 | ∅ | enemy_field_unit_1 | deal_damage | damage=아군 필드 유닛1 AP;method=방체 단계별 | instant | high | ∅
  - r2 | 아군 핸드 유닛1의 AP로 / 적군 필드 유닛2에게 방체 단계별 / 데미지를 준다. | activated | 아군/적군 핸드에 상태 부여 능력 또는 섀도우 능력 보유 유닛 없음;아군 핸드 유닛1 존재 | ∅ | enemy_field_unit_2 | deal_damage | damage=아군 핸드 유닛1 AP;method=방체 단계별 | instant | high | 핸드에만 유닛이 있으면 적 필드 유닛2에만 적용

### X06539 | 여행자의휴식 | 마법 | 카드 1장
- 효과문: 아군 적군 핸드에 상태 부여 능력 / 혹은 섀도우 능력을 가진 유닛이 / 없으면, 아군 핸드 유닛 수만큼의 / 적 필드 유닛의 AP와 DP를 ★0 / 으로 변경한다.
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 아군 핸드 유닛 수만큼의 / 적 필드 유닛의 AP와 DP를 ★0 / 으로 변경한다. | activated | 아군/적군 핸드에 상태 부여 능력 또는 섀도우 능력 보유 유닛 없음 | ∅ | all_enemies | set_stats | ap=0;dp=0;count=아군 핸드 유닛 수;selection=앞쪽부터 | n_turns:1 | high | AP/DP의 ★ 고정 기호는 사용자 확정 기호 규칙에 따라 수치 변경 불가

### X06540 | 쌍둥이벼락 | 마법 | 카드 1장
- 효과문: 아군 적군 핸드에 상태 부여 능력 / 혹은 섀도우 능력을 가진 유닛이 / 없으면, 아군 핸드 유닛 수를 유 / 지비로 가진 적 필드 유닛 전체를 / 파괴한다.
- 능력_규칙설명: ※ 아군 핸드 유닛이 없어도 발동 됩니다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 아군 핸드 유닛 수를 유 / 지비로 가진 적 필드 유닛 전체를 / 파괴한다. | activated | 아군/적군 핸드에 상태 부여 능력 또는 섀도우 능력 보유 유닛 없음 | ∅ | all_enemies | destroy | filter=유지비가 아군 핸드 유닛 수와 같은 적 필드 유닛 전체 | instant | high | ∅

### X06542 | 시험의결과 | 마법 | 카드 1장
- 효과문: 적 필드 유닛 1을 아군 필드 다음 / 위치로 이동시킨다. / ※ 발동후 아군 남은 무소울이 1 / 이상이면 파이어소울 히어로+1.
- 능력_규칙설명: 마일리지상점이동 / 파이어소울(히어로, 1카운터) / : 발동시 자신 불 유소울 1과 무소울 1이 증가한다. / ▶ 좌측 히어로 창을 클릭한 후 자신의 메인페이즈에 활성화된 버튼을 눌러 사용이 가능합니다(불속성 히어로 레벨 1이상 필요).
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 적 필드 유닛 1을 아군 필드 다음 / 위치로 이동시킨다. | activated | ∅ | ∅ | next_ally_field_unit | move_card | card=적 필드 유닛1;destination=아군 필드 다음 위치 | instant | high | ∅
  - r2 | 발동후 아군 남은 무소울이 1 / 이상이면 파이어소울 히어로+1. | activated | 아군 남은 무소울≥1 | ∅ | own_player | modify_hero_point | hero_point=파이어소울;value=+1 | instant | high | ∅

### X06543 | 호수의저주 | 마법 | 카드 1장
- 효과문: 적 핸드 마법 전체를 아군 필드 / 맨 뒤에 차례대로 이동시킨다. / ※ 발동후 아군 남은 무소울이 1 / 이상이면 워터소울 히어로+1
- 능력_규칙설명: 마일리지상점이동 / 워터소울(히어로, 1카운터) / : 발동시 자신 물 유소울 1과 무소울 1이 증가한다. / ▶ 좌측 히어로 창을 클릭한 후 자신의 메인페이즈에 활성화된 버튼을 눌러 사용이 가능합니다(물속성 히어로 레벨 1이상 필요).
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 적 핸드 마법 전체를 아군 필드 / 맨 뒤에 차례대로 이동시킨다. | activated | ∅ | ∅ | last_ally_field_unit | move_card | card=적 핸드 마법 전체;destination=아군 필드 맨 뒤;order=순서대로 | instant | high | ∅
  - r2 | 발동후 아군 남은 무소울이 1 / 이상이면 워터소울 히어로+1 | activated | 아군 남은 무소울≥1 | ∅ | own_player | modify_hero_point | hero_point=워터소울;value=+1 | instant | high | ∅

### X06544 | 왕의포효 | 마법 | 카드 1장
- 효과문: 적 필드 최고 유소울(NCS포함)을 / 가진 카드1을 파괴한 후, 파괴된 / 유닛의 유지비 절반(내림)만큼 아 / 군 다음턴생성 무소울을 감소. / ※ 발동후 아군 남은 무소울이 1 / 이상이면 포레스트소울 히어로+1
- 능력_규칙설명: 마일리지상점이동 / 포레스트소울(히어로, 1카운터) / : 발동시 자신 숲 유소울 1과 무소울 1이 증가한다. / ▶ 좌측 히어로 창을 클릭한 후 자신의 메인페이즈에 활성화된 버튼을 눌러 사용이 가능합니다(숲속성 히어로 레벨 1이상 필요).
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 적 필드 최고 유소울(NCS포함)을 / 가진 카드1을 파괴한 후, | activated | ∅ | ∅ | enemy_field_unit_1 | destroy | target=적 필드 최고 유소울(NCS 포함) 카드1 | instant | high | ∅
  - r2 | 파괴된 / 유닛의 유지비 절반(내림)만큼 아 / 군 다음턴생성 무소울을 감소. | activated | 앞서 파괴된 카드가 유닛 | ∅ | own_player | generate_soul | neutral_soul=-floor(파괴된 유닛 유지비/2);timing=next_turn | instant | high | ∅
  - r3 | 발동후 아군 남은 무소울이 1 / 이상이면 포레스트소울 히어로+1 | activated | 아군 남은 무소울≥1 | ∅ | own_player | modify_hero_point | hero_point=포레스트소울;value=+1 | instant | high | ∅

### X06545 | 용사의부름 | 마법 | 카드 1장
- 효과문: 적 필드 유닛 수만큼인 아군 핸드 / 유닛을 아군 필드 다음 위치에 차 / 례대로 이동시킨다. / ※ 발동후 아군 남은 무소울이 1 / 이상이면 메탈소울 히어로+1
- 능력_규칙설명: 마일리지상점이동 / 메탈소울(히어로, 1카운터) / : 발동시 자신 금속 유소울 1과 무소울 1이 증가한다. / ▶ 좌측 히어로 창을 클릭한 후 자신의 메인페이즈에 활성화된 버튼을 눌러 사용이 가능합니다(금속속성 히어로 레벨 1이상 필요).
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 적 필드 유닛 수만큼인 아군 핸드 / 유닛을 아군 필드 다음 위치에 차 / 례대로 이동시킨다. | activated | ∅ | ∅ | next_ally_field_unit | move_card | card=아군 핸드 유닛;count=적 필드 유닛 수;destination=아군 필드 다음 위치;order=순서대로 | instant | high | ∅
  - r2 | 발동후 아군 남은 무소울이 1 / 이상이면 메탈소울 히어로+1 | activated | 아군 남은 무소울≥1 | ∅ | own_player | modify_hero_point | hero_point=메탈소울;value=+1 | instant | high | ∅

### X06546 | 실종사건 | 마법 | 카드 1장
- 효과문: 아군 백필드 지형 수 또는 LP / 수치와 같은 레벨인 적 필드 유닛 / 을 모두 파괴한다. / ※ 발동후 아군 남은 무소울이 1 / 이상이면 어스소울 히어로+1
- 능력_규칙설명: 마일리지상점이동 / 어스소울(히어로, 1카운터) / : 발동시 자신 대지 유소울 1과 무소울 1이 증가한다. / ▶ 좌측 히어로 창을 클릭한 후 자신의 메인페이즈에 활성화된 버튼을 눌러 사용이 가능합니다(대지속성 히어로 레벨 1이상 필요).
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 아군 백필드 지형 수 또는 LP / 수치와 같은 레벨인 적 필드 유닛 / 을 모두 파괴한다. | activated | ∅ | ∅ | all_enemies | destroy | filter=적 필드 유닛 레벨=아군 백필드 지형 수 또는 LP 수치 | instant | high | ∅
  - r2 | 발동후 아군 남은 무소울이 1 / 이상이면 어스소울 히어로+1 | activated | 아군 남은 무소울≥1 | ∅ | own_player | modify_hero_point | hero_point=어스소울;value=+1 | instant | high | ∅

### X06547 | 마주보는거울 | 마법 | 카드 1장
- 효과문: 아군 핸드 유닛 1을 소각한 후 소 / 각한 유닛보다 높은 레벨인 적 필 / 드 유닛 1을 NCS 소울로 아군 / 핸드 빈공간으로 이동시킨다. / ※ 발동후 아군 남은 무소울이 1 / 이상이면 세인트소울 히어로+1
- 능력_규칙설명: 마일리지상점이동 / ※ 해당 카드는 적 필드 유닛을 NCS소울로 이동시킵니다. / 금일 오후 해당 텍스트를 좀더 명확하게 알 수 있도록 수정하겠습니다. / 세인트소울(히어로, 1카운터) / : 발동시 자신 빛 유소울 1과 무소울 1이 증가한다. / ▶ 좌측 히어로 창을 클릭한 후 자신의 메인페이즈에 활성화된 버튼을 눌러 사용이 가능합니다(빛속성 히어로 레벨 1이상 필요).
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 아군 핸드 유닛 1을 소각한 후 소 / 각한 유닛보다 높은 레벨인 적 필 / 드 유닛 1을 NCS 소울로 아군 / 핸드 빈공간으로 이동시킨다. | activated | 아군 핸드 유닛1 존재;적 필드 유닛1 레벨>소각한 아군 핸드 유닛 레벨;아군 핸드 빈공간 존재 | ∅ | ally_hand_unit_one | discard_card | target=아군 핸드 유닛1 | instant | high | ∅
  - r2 | 적 필 / 드 유닛 1을 NCS 소울로 아군 / 핸드 빈공간으로 이동시킨다. | activated | 적 필드 유닛1 레벨>소각한 아군 핸드 유닛 레벨;아군 핸드 빈공간 존재 | ∅ | enemy_field_unit_1 | convert_soul | to=NCS | instant | high | ∅
  - r3 | NCS 소울로 아군 / 핸드 빈공간으로 이동시킨다. | activated | 적 필드 유닛1 레벨>소각한 아군 핸드 유닛 레벨;아군 핸드 빈공간 존재 | ∅ | ally_hand_card_one | move_card | card=적 필드 유닛1;destination=아군 핸드 빈공간 | instant | high | ∅
  - r4 | 발동후 아군 남은 무소울이 1 / 이상이면 세인트소울 히어로+1 | activated | 아군 남은 무소울≥1 | ∅ | own_player | modify_hero_point | hero_point=세인트소울;value=+1 | instant | high | ∅

### X06548 | 영웅소환진 | 마법 | 카드 1장
- 효과문: 아군 핸드 유닛 1을 소각한 후 적 / 핸드 유닛 1,2를 NCS 소울로 아 / 군 핸드 빈공간으로 이동시킨다.
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 아군 핸드 유닛 1을 소각한 후 적 / 핸드 유닛 1,2를 NCS 소울로 아 / 군 핸드 빈공간으로 이동시킨다. | activated | 아군 핸드 유닛1 존재;아군 핸드 빈공간 존재 | ∅ | ally_hand_unit_one | discard_card | target=아군 핸드 유닛1 | instant | high | ∅
  - r2 | 적 / 핸드 유닛 1,2를 NCS 소울로 아 / 군 핸드 빈공간으로 이동시킨다. | activated | 적 핸드 유닛1,2 존재;아군 핸드 빈공간 존재 | ∅ | enemy_hand_unit_one | convert_soul | to=NCS;targets=적 핸드 유닛1,2 | instant | high | ∅
  - r3 | NCS 소울로 아 / 군 핸드 빈공간으로 이동시킨다. | activated | 적 핸드 유닛1,2 NCS 변환;아군 핸드 빈공간 존재 | ∅ | ally_hand_card_one | move_card | cards=적 핸드 유닛1,2;destination=아군 핸드 빈공간 | instant | high | ∅

### X06550 | 적과의동침 | 마법 | 카드 1장
- 효과문: 아군 필드 몬스터 종족 유닛 전체 / 의 유지비를 영구히 1씩 감소시키 / 고, 감소된 유지비의 수치 합만큼 / 아군 필드 몬스터 종족 유닛 1의 / AP/HP를 증가시킨다.
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 아군 필드 몬스터 종족 유닛 전체 / 의 유지비를 영구히 1씩 감소시키 / 고, | activated | ∅ | ∅ | all_allies | modify_upkeep | upkeep=-1;filter=아군 필드 몬스터 종족 | permanent | high | ∅
  - r2 | 감소된 유지비의 수치 합만큼 / 아군 필드 몬스터 종족 유닛 1의 / AP/HP를 증가시킨다. | activated | 앞서 유지비 감소 성공 | ∅ | ally_field_unit_1 | modify_stats | ap=+감소된 유지비 합;hp=+감소된 유지비 합;filter=몬스터 종족 | n_turns:1 | high | ∅

### X06552 | 죽창투척 | 마법 | 카드 1장
- 효과문: 적 필드 유닛 1에게 아군 필드 애 / 니멀 종족 유닛 수만큼 HP 데미 / 지를 준 후 아군 필드 빈공간과 / 남은 무소울이 일치하면 "죽창투 / 척" 마법 1을 아군 필드 맨 뒤에 / 행동불능으로 재생성한다.
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 적 필드 유닛 1에게 아군 필드 애 / 니멀 종족 유닛 수만큼 HP 데미 / 지를 준 후 | activated | ∅ | ∅ | enemy_field_unit_1 | deal_damage | damage=아군 필드 애니멀 종족 유닛 수;method=HP | instant | high | ∅
  - r2 | 아군 필드 빈공간과 / 남은 무소울이 일치하면 "죽창투 / 척" 마법 1을 아군 필드 맨 뒤에 / 행동불능으로 재생성한다. | activated | 아군 필드 빈공간 수=아군 남은 무소울 | ∅ | last_ally_field_unit | create_card | card=죽창투척;count=1;position=last;action_state=disabled | instant | high | ∅
