# REVIEW_066 — 효과 54개 재검수 (X03924 ~ X04093, 종류: 마법)

이 작업은 **이미 만들어진 효과 표를 원문과 다시 대조해 틀린 곳을 찾는 일**이다. 새로 분류하는 일이 아니다. 이전 맥락은 없다고 생각하고 아래 순서를 **번호대로** 따른다.

## 순서
1. **`data/effects/review/REVIEW_RULES.md`를 끝까지 읽는다.** 판정 기준·오류 유형·출력 형식이 거기 있다. (읽지 않고 시작하면 결과를 쓸 수 없다.)
2. **`data/effects/orders/LITE_RULES.md`를 끝까지 읽는다.** 허용 값(trigger/target/operation/duration)과 확정 규칙이 거기 있다.
3. 이 파일 아래의 ID 블록을 **위에서부터 하나씩** 읽는다. 블록마다 REVIEW_RULES 3장의 순서(원문 조각 나누기 → 조각마다 대응 줄 찾기 → 줄 점검 → 판정)를 **실제로 수행**한다. 코드·키워드 검색으로 자동 판정하지 않는다.
4. ID마다 판정 한 줄을 `data/effects/review/results/REVIEW_066_verdict.csv`에 쓴다 (OK / FIX / ASK).
5. FIX인 ID는 **그 ID의 줄 전체를 고친 버전**으로 `data/effects/review/results/REVIEW_066_fixrows.csv`에 쓴다 (12열 표준 형식, REVIEW_RULES 6장).
6. 제출 전에 REVIEW_RULES 8장의 자체 점검을 한다.
7. `data/effects/PROGRESS.md` 맨 아래에 한 줄 추가하고, 작업 브랜치 `chatgpt-workspace`에만 저장한다(`main`은 읽기 전용). 그다음 **멈추고** 보고한다. 다음 주문서는 사용자가 지시할 때만 시작한다.

- 결과 파일 1: `data/effects/review/results/REVIEW_066_verdict.csv`
- 결과 파일 2: `data/effects/review/results/REVIEW_066_fixrows.csv` (FIX가 하나도 없으면 헤더만 있는 파일)
- 보고 형식(한 줄): `REVIEW_066 완료. ID 54/54, OK a / FIX b / ASK c, 불확실: X0….`
- 이 파일에 있는 ID만 다룬다. 다른 ID·다른 파일의 내용을 가져와 섞지 않는다.

## 줄 표기법
현재 줄은 `r번호 | source_span | trigger | condition | cost | target | operation | value | duration | confidence | note` 순서다. `∅`는 빈칸이다. 원문의 `/`는 카드 위 줄바꿈 자리이므로 문장을 이어서 읽는다.

---

### X03924 | 일루젼트랩 | 마법 | 카드 1장
- 효과문: 적군 핸드 유닛 1을 데스 / 상태로 아군 필드맨앞 생성 / 적군 핸드 유닛 1은 자신 / 속성의 1레벨이 된다.
- 능력_규칙설명: ★ 데스 상태 : 상태 해제시 해당 상태가 해제된 유니트는 소멸된다, 상태 해제로 인해 해당 유닛이 소멸될 시 보유하고 있는 모든 상태가 소멸됩니다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 적군 핸드 유닛 1을 데스 / 상태로 아군 필드맨앞 생성 | activated | 적군 핸드 유닛 1 | ∅ | enemy_hand_unit_one | create_card | destination=아군 필드 맨 앞;status=데스 | instant | medium | 적 핸드 카드를 아군 필드로 소환하는 이동/생성 구분 미확정
  - r2 | 데스 / 상태로 | activated | 소환된 적군 핸드 유닛 1 | ∅ | ally_field_unit_1 | apply_status | status=데스 | n_turns:1 | medium | 소환 동작과 상태 부여를 분리
  - r3 | 적군 핸드 유닛 1은 자신 / 속성의 1레벨이 된다. | activated | 적군 핸드 유닛 1 | ∅ | enemy_hand_unit_one | transform_card | level=1;affiliation=자신 속성 | instant | medium | 변경 후 핸드 카드가 원래 소환된 카드와 같은지 추가 확인 필요

### X03929 | 의욕상실 | 마법 | 카드 1장
- 효과문: 아군 적군 유닛을 1:1로 / 비교하여 아군 유닛 레벨이 / 적군 유닛 레벨 이상이면 / 적군 유닛 =1 / =0 / =1
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 아군 유닛 레벨이 / 적군 유닛 레벨 이상이면 / 적군 유닛 =1 / =0 / =1 | activated | 슬롯별 1:1 비교;아군 레벨≥적군 레벨 | ∅ | all_enemies | set_stats | ap=1;dp=0;hp=1 | n_turns:1 | medium | 공방체 순서로 1/0/1 설정

### X03931 | 무장진압 | 마법 | 카드 1장
- 효과문: 아군 필드 아이템장착 유닛 / 수만큼의 적군 필드 유닛 / 아이템장착은 아이템파괴. / 아이템미장착은 AP=0
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 아이템장착은 아이템파괴. | activated | 적군 필드 아이템 장착 유닛의 장착 아이템 | ∅ | equipped_unit | destroy | target=장착 아이템 | instant | medium | 아이템 자체 파괴를 destroy로 표현;유닛 파괴 아님
  - r2 | 아이템미장착은 AP=0 | activated | 대상 수=아군 필드 아이템 장착 유닛 수;아이템 미장착 적군 유닛 | ∅ | all_enemies | set_stats | ap=0 | n_turns:1 | high | ∅

### X03932 | 에이션트트랩 | 마법 | 카드 1장
- 효과문: 아군 백필드의 모래언덕 / 카드 수에 해당하는 슬롯의 / 적군 카드는 적 필드 맨뒤 / 이동 후 행동불능 된다.
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 적군 카드는 적 필드 맨뒤 / 이동 | activated | 아군 백필드 모래언덕 카드 수에 해당하는 슬롯의 적군 슬롯 카드 | ∅ | slot_card | move_card | destination=적군 필드 맨 뒤 | instant | medium | 슬롯 카드 이동을 slot_card로 표현
  - r2 | 행동불능 된다. | activated | 앞 단계에서 이동한 카드가 유닛인 경우 | ∅ | enemy_field_unit_1 | apply_status | status=행동불능 | n_turns:1 | medium | 이동한 카드가 유닛이 아닐 경우 적용 여부 미확정

### X03933 | 대지의속박 | 마법 | 카드 1장
- 효과문: 적 최고레벨 유닛 1이 아군 / 백필드 대지 지형수 이하 / Lv이면 대지 지형수만큼 데 / 미지.파괴된 적 슬롯번호로 / 아군 맨앞 대지 지형 파괴.
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 적 최고레벨 유닛 1이 아군 / 백필드 대지 지형수 이하 / Lv이면 대지 지형수만큼 데 / 미지. | activated | 적 최고 레벨 유닛 레벨≤아군 백필드 대지 지형 수;피해량=대지 지형 수 | ∅ | other | deal_damage | damage=아군 백필드 대지 지형 수;target=적 최고 레벨 유닛 1 | instant | medium | 최고 레벨 대상 선택 enum 부재
  - r2 | 파괴된 적 슬롯번호로 / 아군 맨앞 대지 지형 파괴. | activated | 앞 단계로 적 유닛 파괴 시;대상 지형 슬롯=파괴된 적 유닛 슬롯 번호 | ∅ | ally_backfield_terrain | destroy | ∅ | instant | medium | 해당 슬롯의 아군 대지 지형만 파괴

### X03935 | 빛의기둥 | 마법 | 카드 1장
- 효과문: 아군 소각장 맨 뒤 유닛 1 / 과 아군 필드 유닛 1을 적 / 군 필드 맨 뒤에 소환. 적 / 군 소각장 맨 뒤 유닛 1을 / 아군 필드 맨 앞에 소환.
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 아군 소각장 맨 뒤 유닛 1 | activated | 아군 소각장 맨 뒤 유닛 1 | ∅ | ally_discard_pile | create_card | destination=적군 필드 맨 뒤 | instant | medium | 소각장 카드의 필드 소환
  - r2 | 아군 필드 유닛 1을 적 / 군 필드 맨 뒤에 소환. | activated | 아군 필드 유닛 1 | ∅ | ally_field_unit_1 | move_card | destination=적군 필드 맨 뒤 | instant | high | 필드 유닛 이동
  - r3 | 적군 소각장 맨 뒤 유닛 1을 / 아군 필드 맨 앞에 소환. | activated | 적군 소각장 맨 뒤 유닛 1 | ∅ | enemy_discard_pile | create_card | destination=아군 필드 맨 앞 | instant | high | ∅

### X03944 | 워터폴커팅 | 마법 | 카드 1장
- 효과문: 아군 핸드 카드 1의 이름과 / 적군 맨앞 혹은 맨뒤 유닛 / 중 이름 수가 일치하면, 해 / 당 적군 1과 핸드카드 파괴
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 해당 적군 1과 핸드카드 파괴 | activated | 아군 핸드 카드 1 이름 글자 수=적군 맨앞 또는 맨뒤 유닛 이름 글자 수 | ∅ | other | destroy | target=일치한 적군 유닛 및 아군 핸드 카드 1 | instant | medium | 두 위치 중 어느 쪽을 우선 선택하는지 미확정

### X03945 | 거부의몸부림 | 마법 | 카드 1장
- 효과문: 아군적군 전체 각각 자신의 / 슬롯 번호에 해당하는 백필 / 드 지형과 속성 비교 후 속 / 성이 서로 다를시 HP-3.
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 아군 | activated | 각 유닛의 슬롯 번호 백필드 지형 속성이 유닛 속성과 다름 | ∅ | all_allies | modify_stats | hp=-3 | n_turns:1 | medium | 아군 유닛별 비교
  - r2 | 속성이 서로 다를시 HP-3. | activated | 각 유닛의 슬롯 번호 백필드 지형 속성이 유닛 속성과 다름 | ∅ | all_enemies | modify_stats | hp=-3 | n_turns:1 | medium | 적군 유닛별 비교

### X03949 | 동족배반 | 마법 | 카드 1장
- 효과문: 아군 1의 코인을 1개 감소, / 적군 1의 코인을 1개 증가, / 적군 1의 AP 절반만큼 적군 / 맨 뒤의 유닛 AP/HP 감소.
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 아군 1의 코인을 1개 감소, | activated | 아군 필드 유닛 1 | ∅ | ally_field_unit_1 | modify_coin | coin=-1 | instant | high | ∅
  - r2 | 적군 1의 코인을 1개 증가, | activated | 적군 필드 유닛 1 | ∅ | enemy_field_unit_1 | modify_coin | coin=+1 | instant | high | ∅
  - r3 | 적군 1의 AP 절반만큼 적군 / 맨 뒤의 유닛 AP/HP 감소. | activated | 감소량=적군 유닛 1 AP/2;대상=적군 필드 맨 뒤 유닛 | ∅ | last_enemy_field_unit | modify_stats | ap=-(적군 유닛 1 AP/2);hp=-(적군 유닛 1 AP/2) | n_turns:1 | medium | 절반의 소수 처리 미확정

### X03950 | 격분 | 마법 | 카드 1장
- 효과문: 아군 Lv 1,2 유닛은 각각 / 슬롯 번호와 백필드와 비교 / 하여 백필드 지형 이름수가 / 공/체가 된다.
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 아군 Lv 1, | activated | 아군 레벨 1 유닛;해당 슬롯 백필드 지형 이름 수 | ∅ | ally_field_unit_1 | set_stats | ap=지형 이름수;hp=지형 이름수 | n_turns:1 | medium | 레벨 1 유닛의 슬롯 선택 방식 미확정
  - r2 | 2 유닛은 각각 / 슬롯 번호와 백필드와 비교 / 하여 백필드 지형 이름수가 / 공/체가 된다. | activated | 아군 레벨 2 유닛;해당 슬롯 백필드 지형 이름 수 | ∅ | ally_field_unit_2 | set_stats | ap=지형 이름수;hp=지형 이름수 | n_turns:1 | medium | 레벨별 대상 슬롯 선택 방식 미확정

### X03951 | 정복자의심판 | 마법 | 카드 1장
- 효과문: 아군과 적군의 덱 수를 / 비교하여 아군 덱수가 많은 / 경우 그 차이로 적 1, 2의 / AP/DP가 감소한다.
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | AP/DP가 감소한다. | activated | 아군 덱 수>적군 덱 수;감소량=덱 수 차이 | ∅ | enemy_field_unit_1 | modify_stats | ap=-(덱 수 차이);dp=-(덱 수 차이) | n_turns:1 | medium | 적군 1·2 각각 적용 여부 미확정

### X03953 | 브릿지컬렙스 | 마법 | 카드 1장
- 효과문: 적군 필드 유닛 중 세번째 / 유닛 파괴, 파괴된 유닛 / 다음 유닛들은 행동불능. / 아군 지형 1 파괴.
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 적군 필드 유닛 중 세번째 / 유닛 파괴, | activated | 적군 필드 세 번째 유닛 | ∅ | enemy_field_unit_3 | destroy | ∅ | instant | high | ∅
  - r2 | 파괴된 유닛 / 다음 유닛들은 행동불능. | activated | 앞 단계 파괴 유닛 다음 위치의 적군 유닛들 | ∅ | next_enemy_field_unit | apply_status | status=행동불능 | n_turns:1 | medium | 복수의 다음 유닛을 대상으로 함
  - r3 | 아군 지형 1 파괴. | activated | 아군 지형 1 | ∅ | ally_backfield_terrain | destroy | ∅ | instant | medium | 대상 지형의 슬롯 선택 기준 미확정

### X03966 | 차원의이동 | 마법 | 카드 1장
- 효과문: 아군 필드 유닛 1보다 높은 / 레벨인 적 필드 유닛1에게 / "변이" 상태를 2턴 부여하 / 고 유소울을 NCS소울로 변 / 경하여 적덱 맨위로 이동.
- 능력_규칙설명: ★ 변이상태 : 해당 상태가 지속되는 매 턴마다 해당 카드는 본래의 모습을 잃고 다른 유니트 카드로 변이된다. / ▶ 변이 상태의 마지막 턴이 끝나면 마지막 턴에 변이된 카드로 계속 유지됩니다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | "변이" 상태를 2턴 부여하 | activated | 적군 필드 유닛 1 레벨>아군 필드 유닛 1 레벨 | ∅ | enemy_field_unit_1 | apply_status | status=변이 | n_turns:2 | high | ∅
  - r2 | 유소울을 NCS소울로 변 / 경하여 | activated | 앞 단계 변이 대상의 유소울 | ∅ | enemy_field_unit_1 | convert_soul | resource=유소울→NCS소울 | instant | low | 허용 operation 목록에 convert_soul이 없어 other 처리 필요
  - r3 | 적덱 맨위로 이동. | activated | 앞 단계 변이 대상 | ∅ | enemy_field_unit_1 | move_card | destination=적군 덱 맨 위 | instant | high | ∅

### X03968 | 녹색의칼날 | 마법 | 카드 1장
- 효과문: 아군 핸드 카드 전체 숲소 / 울 합으로 아군 핸드 유닛 / 1의 HP이상인 적 필드 유 / 닛1 HP데미지 /아군필드 네 / 추럴마스터 존재시, 해당 / 조건으로 적1,2 HP데미지.
- 능력_규칙설명: 아군 필드에 네추럴마스터, 네추럴마스터N이 있을 경우 적 1,2 HP 데미지.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 아군 핸드 유닛 / 1의 HP이상인 적 필드 유 / 닛1 HP데미지 | activated | 적군 유닛 1 HP≥아군 핸드 유닛 1 HP;피해량=아군 핸드 전체 숲소울 합 | ∅ | enemy_field_unit_1 | modify_stats | hp=-(아군 핸드 숲소울 합) | n_turns:1 | medium | HP 데미지 수치와 비교 조건을 분리 기록
  - r2 | 아군필드 네 / 추럴마스터 존재시, 해당 / 조건으로 적1,2 HP데미지. | activated | 아군 필드 네추럴마스터 또는 네추럴마스터N 존재;앞 단계 HP 조건 | ∅ | enemy_field_unit_2 | modify_stats | hp=-(아군 핸드 숲소울 합) | n_turns:1 | medium | 부가설명으로 네추럴마스터N 포함 확인;적 1·2 대상

### X03972 | 어머니의눈물 | 마법 | 카드 1장
- 효과문: 킬 없는 적 필드유닛 중 최 / 고 레벨 유닛1 파괴 후, 파 / 괴 유닛 유소울만큼 적 다 / 음턴 생성 소울 증가. / 아 / 군필드 아크위자드 존재시, / 킬 없는 적 유닛 1,2 파괴.
- 능력_규칙설명: ▶ EP4 스페셜 아크위자드와 챕터스페셜 아크위자드의 각 랭크카드가 연계가 되는 카드입니다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 킬 없는 적 필드유닛 중 최 / 고 레벨 유닛1 파괴 후, | activated | 킬이 없는 적군 필드 유닛 중 최고 레벨 1 | ∅ | other | destroy | ∅ | instant | medium | 최고 레벨 대상 선택 enum 부재
  - r2 | 파 / 괴 유닛 유소울만큼 적 다 / 음턴 생성 소울 증가. | activated | 증가량=파괴된 유닛의 유소울 수 | ∅ | enemy_player | generate_soul | soul=+(파괴된 유닛 유소울 수);when=next_turn | instant | medium | 적군 다음 턴 생성 소울로 해석
  - r3 | 아 / 군필드 아크위자드 존재시, / 킬 없는 적 유닛 1,2 파괴. | activated | 아군 필드 아크위자드 존재;킬 없는 적군 유닛 1·2 | ∅ | enemy_field_unit_1 | destroy | ∅ | instant | medium | 적군 1·2 각각 파괴;특수 카드 연계 설명은 note에 반영

### X03979 | 에너지서클 | 마법 | 카드 1장
- 효과문: 아군 핸드 빈공간 1에 위치 / 하는 적 1에게 아군 적군 / 남은 무소울로 데미지 / (남은 소울 모두 파괴)
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 아군 핸드 빈공간 1에 위치 / 하는 적 1에게 아군 적군 / 남은 무소울로 데미지 | activated | 대상 적군 유닛 슬롯=아군 핸드 첫 빈 공간 번호;피해량=아군+적군 남은 무소울 합 | ∅ | other | deal_damage | damage=양 진영 남은 무소울 합 | instant | medium | 슬롯 번호 대상 선택 enum 부재
  - r2 | (남은 소울 모두 파괴) | activated | 양 진영 남은 소울 전체 | ∅ | game | remove_soul | soul=아군·적군 남은 소울 전체 | instant | medium | 양 진영 남은 소울 전체 제거

### X03980 | 매직리치 | 마법 | 카드 1장
- 효과문: 적군 필드 마법카드의 레벨 / 만큼 아군 다음턴 암흑소울 / 증가, 레벨의 반만큼(올림) / 적군 다음턴 무소울 감소.
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 적군 필드 마법카드의 레벨 / 만큼 아군 다음턴 암흑소울 / 증가, | activated | 증가량=적군 필드 마법 카드 레벨 합 | ∅ | own_player | generate_soul | dark_soul=+(적군 필드 마법 카드 레벨 합);when=next_turn | instant | high | ∅
  - r2 | 레벨의 반만큼(올림) / 적군 다음턴 무소울 감소. | activated | 감소량=ceil(적군 필드 마법 카드 레벨 합/2) | ∅ | enemy_player | generate_soul | no_soul=-(ceil(적군 필드 마법 카드 레벨 합/2));when=next_turn | instant | medium | 감소량이 카드별인지 레벨 합 기준인지 문장상 해석

### X03981 | 사신의시간 | 마법 | 카드 1장
- 효과문: 턴 십의 자리수로 아군전체 / HP감소. 턴 일의 자리수로 / 적군 필드 유닛 1부터 AP / 단계별 감소.
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 턴 십의 자리수로 아군전체 / HP감소. | activated | 감소량=현재 턴 십의 자리수 | ∅ | all_allies | modify_stats | hp=-(턴 십의 자리수) | n_turns:1 | high | ∅
  - r2 | 턴 일의 자리수로 / 적군 필드 유닛 1부터 AP / 단계별 감소. | activated | 감소량=현재 턴 일의 자리수 | ∅ | enemy_field_unit_1 | modify_stats | ap=-(턴 일의 자리수);targets=적군 앞쪽부터 | n_turns:1 | medium | 대상 수와 순차 적용 범위 미기재

### X03986 | 바다의경고 | 마법 | 카드 1장
- 효과문: 아군 필드 유닛 전체와 아 / 군만큼의 적 유닛에게 변이 / 상태 2턴 부여(다음턴발동) / ※ 발동시 아군 소각장 바 / 다의경고 1 삭제하면 변이 / 상태 3턴 부여 (즉시 발동) / By-undine6327
- 능력_규칙설명: ★ 변이상태 : 해당 상태가 지속되는 매 턴마다 해당 카드는 본래의 모습을 잃고 다른 유니트 카드로 변이된다. / ▶ 변이 상태의 마지막 턴이 끝나면 마지막 턴에 변이된 카드로 계속 유지됩니다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 아군 필드 유닛 전체와 아 / 군만큼의 적 유닛에게 변이 / 상태 2턴 부여(다음턴발동) | turn_start | 다음 턴 발동;아군 필드 유닛 전체 및 그 수만큼 적군 유닛 | ∅ | all_allies | apply_status | status=변이;n_turns=2 | n_turns:2 | medium | 적군 대상은 아군 유닛 수만큼 앞쪽부터 선택
  - r2 | 발동시 아군 소각장 바 / 다의경고 1 삭제하면 변이 / 상태 3턴 부여 (즉시 발동) | activated | 아군 소각장에서 바다의경고 카드 1장 삭제 시;대상=아군 전체 및 같은 수 적군 | ∅ | all_allies | apply_status | status=변이 | n_turns:3 | medium | 즉시 발동 분기;적군 대상은 아군 유닛 수만큼

### X03987 | 리자드리젼 | 마법 | 카드 1장
- 효과문: 아군 필드 리자드 종족 유닛 / 전체 AP/HP 1 증가 후 해당 / 유닛이 보유한 모든 -코인 / 제거하고 +코인수 1 증가. / ※ 발동후 적 필드 유닛 전 / 체의 AP를 1 감소시킨다.
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 아군 필드 리자드 종족 유닛 / 전체 AP/HP 1 증가 | activated | 아군 필드 리자드 종족 유닛 전체 | ∅ | all_allies | modify_stats | ap=+1;hp=+1 | n_turns:1 | high | ∅
  - r2 | 해당 / 유닛이 보유한 모든 -코인 / 제거하고 +코인수 1 증가. | activated | 앞 단계 리자드 종족 유닛의 -코인 전부 제거 후 +코인 1 증가 | ∅ | all_allies | modify_coin | minus_coin=0;plus_coin=+1 | instant | medium | ∅
  - r3 | 발동후 적 필드 유닛 전 / 체의 AP를 1 감소시킨다. | activated | 적군 필드 유닛 전체 | ∅ | all_enemies | modify_stats | ap=-1 | n_turns:1 | high | ∅

### X03992 | 최후의출정 | 마법 | 카드 1장
- 효과문: 아군 백필드 절벽의요새 1 / 파괴. 아군 핸드 5Lv 이하 / 장비유닛 1에게 전투식량 / 장착하여 필드 다음위치에 / 소환한다.
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 아군 백필드 절벽의요새 1 / 파괴. | activated | 아군 백필드 절벽의요새 1 | ∅ | ally_backfield_terrain | destroy | ∅ | instant | high | ∅
  - r2 | 아군 핸드 5Lv 이하 / 장비유닛 1에게 전투식량 / 장착하여 필드 다음위치에 / 소환한다. | activated | 아군 핸드 장비 능력 유닛 1;레벨≤5 | ∅ | ally_hand_unit_one | equip_card | card=전투식량 | instant | medium | 장착 후 다음 위치 소환 단계와 분리
  - r3 | 필드 다음위치에 / 소환한다. | activated | 앞 단계에서 전투식량을 장착한 유닛 | ∅ | own_player | create_card | destination=아군 필드 다음 위치 | instant | medium | 다음 위치 소환

### X03995 | 샌드일루젼 | 마법 | 카드 1장
- 효과문: 적군 핸드 첫번째 유닛이나 / 마법카드 1을 아군 필드 / 다음 위치 소환. 아군 핸드 / 첫번째 유닛이나 마법카드 / 1이 NCS로 적군 핸드 이동
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 적군 핸드 첫번째 유닛이나 / 마법카드 1을 아군 필드 / 다음 위치 소환. | activated | 적군 핸드 첫 번째 유닛 또는 마법 카드 1 | ∅ | enemy_hand_card_one | create_card | destination=아군 필드 다음 위치 | instant | high | 다음 위치 소환
  - r2 | 아군 핸드 / 첫번째 유닛이나 마법카드 / 1이 NCS로 적군 핸드 이동 | activated | 아군 핸드 첫 번째 유닛 또는 마법 카드 1 | ∅ | ally_hand_card_one | move_card | destination=적군 핸드;resource=NCS | instant | medium | NCS 변환과 이동을 함께 기록

### X03997 | 영역싸움 | 마법 | 카드 1장
- 효과문: 양 필드 최고레벨 야수능력 / 유닛을 비교하여 적군 유닛 / 유지비가 아군 유닛 유지비 / 이하면 파괴한다.
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 이하면 파괴한다. | activated | 양 진영 최고 레벨 야수 능력 유닛 비교;적군 유지비≤아군 유지비 | ∅ | other | destroy | target=적군 최고 레벨 야수 능력 유닛 | instant | medium | 최고 레벨 대상 선택 enum 부재

### X04000 | 스트레인서클 | 마법 | 카드 1장
- 효과문: 적군 필드의 유닛 중 / 삼각형 유닛은 HP-2, / 역삼각형 유닛은 AP-2 / 공체 같은 유닛은 DP-2.
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 삼각형 유닛은 HP-2, | activated | 적군 유닛 기호=삼각형 | ∅ | all_enemies | modify_stats | hp=-2 | n_turns:1 | high | ∅
  - r2 | 역삼각형 유닛은 AP-2 | activated | 적군 유닛 기호=역삼각형 | ∅ | all_enemies | modify_stats | ap=-2 | n_turns:1 | high | ∅
  - r3 | 공체 같은 유닛은 DP-2. | activated | 적군 유닛 AP=HP | ∅ | all_enemies | modify_stats | dp=-2 | n_turns:1 | medium | 공체 같은의 의미를 AP=HP로 해석

### X04001 | 블랙워터폴 | 마법 | 카드 1장
- 효과문: 적 두번째 유닛, 아군 빈공 / 간 수만큼 데미지. 해당 유 / 닛을 포함한 양 옆 유닛 모 / 두 중급중독상태 2턴 부여. / (해당턴 상태 발동 안함)
- 능력_규칙설명: ★ 중급중독 상태 : HP-3 효과.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 적 두번째 유닛, 아군 빈공 / 간 수만큼 데미지. | activated | 피해량=아군 필드 빈 공간 수 | ∅ | enemy_field_unit_2 | deal_damage | damage=아군 필드 빈 공간 수 | instant | high | ∅
  - r2 | 해당 유 / 닛을 포함한 양 옆 유닛 모 / 두 중급중독상태 2턴 부여. | activated | 대상=적군 유닛 2 및 양옆 유닛 | ∅ | enemy_field_unit_2 | apply_status | status=중급중독 | n_turns:2 | medium | 해당 턴에는 상태 발동하지 않음;양옆 대상 범위는 필드 인접 슬롯

### X04003 | 유혹의이끌림 | 마법 | 카드 1장
- 효과문: 남은 암흑 소울만큼 아군 / 유닛 1, 2 AP 증가. / 적군 남은 무소울만큼 적군 / 유닛 1, 2 HP 감소
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 남은 암흑 소울만큼 아군 / 유닛 1, | activated | 증가량=아군 남은 암흑 소울 | ∅ | ally_field_unit_1 | modify_stats | ap=+(아군 남은 암흑 소울) | n_turns:1 | medium | 아군 유닛 1·2 각각 적용;두 번째 대상은 별도 행
  - r2 | 2 AP 증가. | activated | 증가량=아군 남은 암흑 소울 | ∅ | ally_field_unit_2 | modify_stats | ap=+(아군 남은 암흑 소울) | n_turns:1 | medium | ∅
  - r3 | 적군 남은 무소울만큼 적군 / 유닛 1, | activated | 감소량=적군 남은 무소울 | ∅ | enemy_field_unit_1 | modify_stats | hp=-(적군 남은 무소울) | n_turns:1 | medium | 적군 유닛 1·2 각각 적용
  - r4 | 2 HP 감소 | activated | 감소량=적군 남은 무소울 | ∅ | enemy_field_unit_2 | modify_stats | hp=-(적군 남은 무소울) | n_turns:1 | medium | ∅

### X04005 | 스틱키블러드 | 마법 | 카드 1장
- 효과문: 아군 적군 각각 자신의 백 / 필드 지형과 필드 유닛을 / 슬롯 순서대로 비교하여 / 서로 같은 속성이면 AP+3 / 다른 속성이면 AP/HP-4.
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 서로 같은 속성이면 AP+3 | activated | 아군·적군 슬롯 유닛과 대응 지형 속성이 동일 | ∅ | other | modify_stats | ap=+3;scope=양 진영 슬롯별 유닛 | n_turns:1 | medium | 양 진영 각각 슬롯 순서대로 비교
  - r2 | 다른 속성이면 AP/HP-4. | activated | 아군·적군 슬롯 유닛과 대응 지형 속성이 다름 | ∅ | other | modify_stats | ap=-4;hp=-4;scope=양 진영 슬롯별 유닛 | n_turns:1 | medium | 양 진영 각각 슬롯 순서대로 비교

### X04014 | 암살예고 | 마법 | 카드 1장
- 효과문: 유소울이 가장 많은 적군 / 유니트 1은 DP, HP 2 감소 / 후 적 필드 유닛 맨 앞으로 / 이동한다.
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 유소울이 가장 많은 적군 / 유니트 1은 DP, HP 2 감소 / 후 | activated | 대상=유소울이 가장 많은 적군 유닛 1 | ∅ | other | modify_stats | dp=-2;hp=-2 | n_turns:1 | medium | 유소울 최다 대상 선택 enum 부재
  - r2 | 적 필드 유닛 맨 앞으로 / 이동한다. | activated | 앞 단계 대상 | ∅ | enemy_field_unit_1 | move_card | destination=적군 필드 맨 앞 | instant | high | ∅

### X04015 | 스파이 | 마법 | 카드 1장
- 효과문: 아군 적군 필드 유닛1을 / 비교해 같은 능력이면 적1 / 적군 필드 맨 뒤로 이동 후 / 행동불능. 이동 유닛 AP로 / 적 1부터 HP단계별데미지
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 아군 적군 필드 유닛1을 / 비교해 같은 능력이면 적1 | activated | 아군 필드 유닛 1과 적군 필드 유닛 1의 능력치가 동일 | ∅ | enemy_field_unit_1 | move_card | destination=적군 필드 맨 뒤 | instant | medium | 이동 조건 확인 후 적군 유닛 이동
  - r2 | 적군 필드 맨 뒤로 이동 후 / 행동불능. | activated | 앞 단계 이동한 적군 유닛 | ∅ | last_enemy_field_unit | apply_status | status=행동불능 | n_turns:1 | high | ∅
  - r3 | 이동 유닛 AP로 / 적 1부터 HP단계별데미지 | activated | 피해량=이동한 적군 유닛 AP;대상=적군 앞쪽부터 | ∅ | enemy_field_unit_1 | deal_damage | damage=이동한 적군 유닛 AP;order=HP | instant | medium | 이동 후 앞쪽 적군 대상 범위 미확정

### X04022 | 오퍼링트랩 | 마법 | 카드 1장
- 효과문: 아군 핸드 유닛 1파괴. 파괴 / 된 레벨에 해당하는 적군 / 필드 슬롯번호에 있는 카드 / 소멸.
- 능력_규칙설명: ▶ 6레벨 이상 유닛 파괴시 해당 효과는 발동되지 않습니다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 아군 핸드 유닛 1파괴. | activated | 아군 핸드 유닛 1장 | ∅ | ally_hand_unit_one | destroy | ∅ | instant | high | ∅
  - r2 | 필드 슬롯번호에 있는 카드 / 소멸. | activated | 앞 단계에서 파괴한 핸드 유닛의 레벨=적군 필드 슬롯 번호 | ∅ | slot_card | destroy | slot_number=파괴한 유닛 레벨 | instant | medium | 6레벨 이상 유닛 파괴 시 이 후속 효과는 발동하지 않는다는 능력_규칙설명 적용

### X04024 | 영창방해 | 마법 | 카드 1장
- 효과문: 아군 필드 유닛1의 킬 수만 / 큼 적군 핸드 마법 레벨을 / 상승시키고 아군유닛 킬수 / 는 0으로 변경한다.
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 레벨을 / 상승시키고 | activated | 증가량=아군 필드 유닛 1의 킬 수 | ∅ | enemy_hand_card_one | modify_level | level=+(아군 필드 유닛 1의 킬 수) | hand_then_1turn | high | 기간정리1210:핸드 카드 규칙(사용자 확인 12-10)
  - r2 | 킬수 / 는 0으로 변경한다. | activated | 아군 필드 유닛 1의 킬 수 | ∅ | ally_field_unit_1 | other | kill_count=0 | instant | medium | 킬 카운터를 설정하는 전용 operation 허용값 없음

### X04027 | 버닝마스크 | 마법 | 카드 1장
- 효과문: 적군 1, 2레벨 유닛1을 파 / 이어볼로 교체. 교체되면 / 아군 장비/마법 유닛1에게 / 피닉스마스크 장착.
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 적군 1, 2레벨 유닛1을 파 / 이어볼로 교체. | activated | 적군 레벨 1 또는 2 유닛 1장 | ∅ | enemy_field_unit_1 | transform_card | card=파이어볼 | instant | medium | 레벨 1·2 중 선택 기준 미기재; 조건 충족 대상 중 앞쪽 우선
  - r2 | 피닉스마스크 장착. | activated | 앞 단계 교체 성공 시 | ∅ | ally_field_unit_1 | equip_card | card=피닉스마스크 | instant | high | ∅

### X04030 | 일루젼체인지 | 마법 | 카드 1장
- 효과문: 아군 핸드 최저 레벨 유닛1 / 이 유소울을 NCS상태로 적 / 군 핸드로 이동. 이동 성공 / 시 적군 핸드 최고 레벨 마 / 법1의 유소울을 NCS상태 / 로 아군 핸드로 이동.
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 아군 핸드 최저 레벨 유닛1 / 이 유소울을 NCS상태로 | activated | 아군 핸드 최저 레벨 유닛 1장 | ∅ | ally_hand_unit_one | convert_soul | from=유소울;to=NCS | instant | medium | 최저 레벨 동률이면 앞쪽 우선; 기간정리1210:R1
  - r2 | 적 / 군 핸드로 이동. 이동 성공 | activated | 앞 단계 유닛 | ∅ | ally_hand_unit_one | move_card | destination=적군 핸드 | instant | high | ∅
  - r3 | 적군 핸드 최고 레벨 마 / 법1의 유소울을 NCS상태 / 로 | activated | 앞 단계 이동 성공 시;적군 핸드 최고 레벨 마법 1장 | ∅ | enemy_hand_card_one | convert_soul | from=유소울;to=NCS | instant | medium | 최고 레벨 동률이면 앞쪽 우선; 기간정리1210:R1
  - r4 | 아군 핸드로 이동. | activated | 앞 단계 변환 성공 시 | ∅ | enemy_hand_card_one | move_card | destination=아군 핸드 | instant | high | ∅

### X04043 | 홀오브어비스 | 마법 | 카드 1장
- 효과문: 적군 핸드 카드 수와 적군 / 필드 카드 이름수가 일치하 / 는 유닛을 제외한 적 전체 / AP, DP에 - 부여.
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 적 전체 / AP, DP에 - 부여. | activated | 적군 핸드 카드 수와 적군 필드 카드 이름 수가 일치하는 유닛 제외 | ∅ | all_enemies | set_symbol | ap=▼;dp=▼ | n_turns:1 | medium | 필드 카드 이름 수 산정 단위 및 제외 조건 해석은 추가 확인 필요

### X04044 | 피닉스스톰 | 마법 | 카드 1장
- 효과문: 피닉스스톰의 레벨 이하인 / 아군 적군 필드 유닛 소멸. / 아군 핸드 1번 슬롯에 카드 / 있으면 소멸유닛 수로 레벨 / 증가하여 해당 카드와 교체
- 능력_규칙설명: ▶ 아군 핸드 카드 1이 지형카드일 경우 교체의 대상이 되지 않습니다. / ▶ 8레벨 이상인 피닉스스톰은 발동 후 파괴되며, 교체의 대상이 되지 않습니다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 피닉스스톰의 레벨 이하인 / 아군 적군 필드 유닛 소멸. | activated | 대상=아군·적군 필드 유닛 레벨≤피닉스스톰 레벨 | ∅ | other | destroy | ∅ | instant | high | 양 진영 필드 전체 대상
  - r2 | 아군 핸드 1번 슬롯에 카드 / 있으면 소멸유닛 수로 레벨 / 증가하여 해당 카드와 교체 | activated | 아군 핸드 1번 슬롯 카드 존재;지형 제외;피닉스스톰 레벨 8 이상이면 교체 대상 제외 | ∅ | ally_hand_card_one | transform_card | card_level=소멸한 유닛 수 | instant | medium | 8레벨 이상 피닉스스톰은 발동 후 파괴

### X04045 | 프리징 | 마법 | 카드 1장
- 효과문: 아군필드 유닛 수+1로 적필 / 드 유닛 전체 공체를 나눔. / (내림) 적 필드 유닛 5이상 / 이면 적 전체 행동불능.
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 아군필드 유닛 수+1로 적필 / 드 유닛 전체 공체를 나눔. / (내림) | activated | 나눗셈 기준=아군 필드 유닛 수+1 | ∅ | all_enemies | modify_stats | ap=floor(ap/(아군 필드 유닛 수+1));hp=floor(hp/(아군 필드 유닛 수+1)) | n_turns:1 | medium | 공체를 AP/HP로 해석
  - r2 | 적 필드 유닛 5이상 / 이면 적 전체 행동불능. | activated | 적군 필드 유닛 수≥5 | ∅ | all_enemies | apply_status | status=행동불능 | n_turns:1 | high | ∅

### X04048 | 대지폭발 | 마법 | 카드 1장
- 효과문: 아군 백필드 바위지대 수+1 / 만큼인 적 필드 유닛에게 / 각각 방체 단계별 데미지 6 / 후 아군 백필드 바위지대 1 / 을 아군 덱 맨 위로 이동
- 능력_규칙설명: ▶ 물리데미지 : DP 수치에 따라 데미지 가감.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 각각 방체 단계별 데미지 6 | activated | 대상 수=아군 백필드 바위지대 수+1;각 피해량=6 | ∅ | enemy_field_unit_1 | deal_damage | damage=6;order=DP→HP;count=아군 바위지대 수+1 | instant | medium | 적 필드 앞쪽부터;물리데미지는 DP 수치에 따라 가감
  - r2 | 아군 백필드 바위지대 1 / 을 아군 덱 맨 위로 이동 | activated | 아군 백필드 바위지대 1장 | ∅ | ally_backfield_terrain | move_card | destination=아군 덱 맨 위 | instant | high | ∅

### X04049 | 구원의빛 | 마법 | 카드 1장
- 효과문: 적 필드 킬수 있는 유닛 전 / 체 자신의 킬수 절반(올림) / 만큼 AP가 증가한 순수한영 / 혼으로 교체.
- 능력_규칙설명: ★ 순수한영혼 : ●, 일반공격, 마법, 1+C2 / 0 / 1. / ▶ 교체 : 특정 카드로 변경, 장착된 아이템은 유지.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 만큼 AP가 증가한 순수한영혼으로 교체. | activated | 킬 수가 있는 적군 필드 유닛 전체;각 증가량=자신의 킬 수 절반 올림 | ∅ | all_enemies | transform_card | card=순수한영혼;ap_bonus=ceil(자신의 킬 수/2) | instant | medium | 순수한영혼 설명: ●;일반공격;마법;1+C2 / 0 / 1;장착 아이템 유지

### X04051 | 역병의창궐 | 마법 | 카드 1장
- 효과문: 적 필드 맨 앞에 전염병1 / 소환. / 적 필드 빈공간이 / 없을 경우 적 필드 카드1 / 을 전염병으로 교체.
- 능력_규칙설명: ※ By-신단수. / ★ 전염병 : ●●●●, 방턴, 아군 적군 3레벨 이상은 AP와 HP가 1로 변한다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 적 필드 맨 앞에 전염병1 / 소환. | activated | 적 필드 빈 공간이 있음 | ∅ | enemy_field_unit_1 | create_card | card=전염병;count=1;position=맨 앞 | instant | medium | 전염병: ●●●●;방턴;아군·적군 3레벨 이상은 AP와 HP가 1로 변함
  - r2 | 적 필드 카드1 / 을 전염병으로 교체. | activated | 적 필드 빈 공간이 없음;대상=적 필드 카드 1 | ∅ | enemy_field_unit_1 | transform_card | card=전염병 | instant | medium | 빈 공간이 없을 때의 대체 처리

### X04052 | 동티 | 마법 | 카드 1장
- 효과문: 적군 필드 유닛 수가 1이면 / 다음위치 객귀 소환, 2~3이 / 면 원귀 소환, 4~5면 혼백 / 을 소환한다.
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 다음위치 객귀 소환, 2~3이 / 면 원귀 소환, 4~5면 혼백 / 을 소환한다. | activated | 적군 필드 유닛 수=1 객귀;2~3 원귀;4~5 혼백 | ∅ | last_enemy_field_unit | create_card | count=1;card_by_enemy_field_count=1:객귀;2-3:원귀;4-5:혼백;position=다음 위치 | instant | medium | 다음 위치 소환;6개 이상 조건은 원문에 없음

### X04060 | 도깨비잔치 | 마법 | 카드 1장
- 효과문: 아군 백필드 숲 지형 3장당 / 도깨비방망이 장착한 숲도 / 깨비 다음 위치 소환. 소환 / 수만큼 다음턴 무소울 감소 / 한다. (내림처리)
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 숲 지형 3장당 | activated | ∅ | ∅ | next_ally_field_unit | create_card | card=숲도깨비;count=floor(아군 백필드 숲 지형 수/3);equip=도깨비방망이;position=next | instant | medium | 아군 백필드 숲 지형 3장당 숲도깨비를 도깨비방망이 장착 상태로 다음 위치에 소환. 조건을 만족하는 장수만큼 생성.
  - r2 | 소환수만큼 다음턴 무소울 감소 | activated | ∅ | ∅ | own_player | modify_upkeep | neutral_soul_cost=-소환 수;when=next_turn | instant | high | 소환한 수만큼 다음 턴 무소울 비용 감소.

### X04061 | 호접지몽 | 마법 | 카드 1장
- 효과문: 아군 필드 유닛1은 적군 남 / 은 소울이 없으면 적군 핸 / 드 최고 레벨로 교체. 남은 / 소울이 있으면 적군 핸드 / 최저 레벨로 교체.
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 아군 필드 유닛1은 적군 남은 소울이 없으면 적군 핸드 최고 레벨로 교체. | activated | 적군 남은 소울=0 | ∅ | ally_field_unit_1 | transform_card | replacement=적군 핸드 최고 레벨 카드 | instant | medium | 교체될 카드가 적군 핸드에서 제거되는지 등은 원문에 없음.
  - r2 | 남은소울이 있으면 적군 핸드최저 레벨로 교체. | activated | 적군 남은 소울>0 | ∅ | ally_field_unit_1 | transform_card | replacement=적군 핸드 최저 레벨 카드 | instant | medium | 교체될 카드가 적군 핸드에서 제거되는지 등은 원문에 없음.

### X04066 | 사자후 | 마법 | 카드 1장
- 효과문: 적군 1부터 차례대로 4, 3, / 2, 1턴간 허약상태 부여.
- 능력_규칙설명: ★ 허약 : 받는 데미지는 두배로 적용 (마법 데미지 포함). / ▶ 단, 단계별 데미지는 AP나 DP부터 차례로 깎는 부분이므로 허약 상태에 적용을 받지 않음.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 적군 1부터 차례대로 4, | activated | ∅ | ∅ | enemy_field_unit_1 | apply_status | status=허약 | n_turns:4 | medium | 첫 번째 적군 유닛에 허약 4턴. 허약은 받는 데미지 2배이나 AP/DP 단계별 데미지에는 적용되지 않음.
  - r2 | 3, | activated | ∅ | ∅ | enemy_field_unit_2 | apply_status | status=허약 | n_turns:3 | medium | 두 번째 적군 유닛에 허약 3턴.
  - r3 | 2, | activated | ∅ | ∅ | enemy_field_unit_3 | apply_status | status=허약 | n_turns:2 | medium | 세 번째 적군 유닛에 허약 2턴.
  - r4 | 1턴간 허약상태 부여. | activated | ∅ | ∅ | enemy_field_unit_4 | apply_status | status=허약 | n_turns:1 | medium | 네 번째 적군 유닛에 허약 1턴.

### X04071 | 칠월칠석 | 마법 | 카드 1장
- 효과문: 아군, 적군 필드 카드 수의 / 합이 7이고, 아군 백필드 / 지형 수도 7이면 적군 카드 / 전체 홀리레인으로 교체.
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 적군 카드전체 홀리레인으로 교체. | activated | 아군·적군 필드 카드 수 합=7;아군 백필드 지형 수=7 | ∅ | other | transform_card | target=적군 필드 카드 전체;replacement=홀리레인 | instant | medium | 필드의 카드 종류 전체가 대상이므로 target=other. 유닛 전용 교체로 한정하지 않음.

### X04073 | 사신의판결 | 마법 | 카드 1장
- 효과문: 아군 적군 필드 각각 킬 수 / 를 합하여 적은 쪽의 필드 / 유니트 1을 파괴한다. / (아군 유니트 2 이상 필요.)
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 아군 적군 필드 각각 킬 수를 합하여 적은 쪽의 | activated | 아군 킬 수 합<적군 킬 수 합;아군 유닛 2 이상 | ∅ | ally_field_unit_1 | destroy | ∅ | instant | medium | 아군 쪽 킬 수 합이 더 적으면 아군 필드 유닛1 파괴.
  - r2 | 필드유니트 1을 파괴한다. | activated | 적군 킬 수 합<아군 킬 수 합;아군 유닛 2 이상 | ∅ | enemy_field_unit_1 | destroy | ∅ | instant | medium | 적군 쪽 킬 수 합이 더 적으면 적군 필드 유닛1 파괴. 동률이면 대상이 정해지지 않음.

### X04074 | 영혼의물결 | 마법 | 카드 1장
- 효과문: 아군 백필드 죽음의늪 지형 / 수번째 슬롯에 해당하는 적 / 유닛은 해당 유닛의 Lv만큼 / HP 감소 후 행동불능.
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 지형수번째 슬롯에 해당하는 적유닛은 해당 유닛의 Lv만큼HP 감소 | activated | ∅ | ∅ | other | modify_stats | hp=-대상 유닛 Lv;target=죽음의늪 지형 수와 같은 슬롯의 적 유닛 | n_turns:1 | medium | 슬롯 번호를 지형 장수로 특정. target enum에 해당 슬롯 위치 지정이 없어 other.
  - r2 | 행동불능. | activated | ∅ | ∅ | other | apply_status | status=행동불능;target=앞 단계의 적 유닛 | n_turns:1 | high | 행동불능 지속시간 별도 표기 없어 해당 턴만 적용.

### X04077 | 공연의대가 | 마법 | 카드 1장
- 효과문: 아군 조롱공격 유닛과 마주 / 보는 적 유닛의 유지비를 / 아군에게 각각 이동시키고 / (최소1레벨) 적군 유지비 / 감소한 수만큼 HP데미지.
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 유지비를아군에게 각각 이동시키고(최소1레벨) | activated | ∅ | ∅ | all_enemies | modify_upkeep | move=마주보는 적 유닛의 유지비→아군;minimum_level=1 | n_turns:1 | medium | 조롱공격 유닛과 마주보는 적 유닛별 유지비를 아군으로 이전. 최소 1레벨 조건의 정확한 적용 대상은 다음 효과 구절과 연결해 재검토 필요.
  - r2 | 적군 유지비감소한 수만큼 HP데미지. | activated | ∅ | ∅ | all_enemies | deal_damage | hp_damage=적군 유지비 감소량 | instant | medium | 앞 단계에서 감소한 적군 유지비 수치만큼 HP 데미지.

### X04078 | 미러이미지 | 마법 | 카드 1장
- 효과문: 아군, 적군 필드 유닛1은 / 각자 필드 2번째에 위치한 / 유닛으로 복사된다. / (복사된 유닛으로 유지.)
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 아군, | activated | ∅ | ∅ | ally_field_unit_1 | transform_card | copy=아군 필드 2번째 유닛 | instant | medium | 아군 첫 번째 유닛을 아군 필드 두 번째 유닛의 복사본으로 교체. 복사된 형태 유지.
  - r2 | 적군 필드 유닛1은각자 필드 2번째에 위치한유닛으로 복사된다. | activated | ∅ | ∅ | enemy_field_unit_1 | transform_card | copy=적군 필드 2번째 유닛 | instant | medium | 적군 첫 번째 유닛을 적군 필드 두 번째 유닛의 복사본으로 교체. 복사된 형태 유지.

### X04080 | 일루젼사이트 | 마법 | 카드 1장
- 효과문: 아군 백필드 지형 1의 이름 / 수와 같은 적군 필드 유닛1 / 은 이름 수만큼 HP감소. 적 / 군 백필드 지형 1의 이름수 / 와 같은 적군 필드 유닛1은 / 이름 수만큼 AP감소.
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 이름 수만큼 HP감소. | activated | 대상=적군 필드 유닛1의 이름 글자 수가 아군 백필드 지형1 이름 글자 수와 같음 | ∅ | enemy_field_unit_1 | modify_stats | hp=-아군 백필드 지형1 이름 글자 수 | n_turns:1 | medium | 조건을 만족하는 적군 첫 번째 유닛의 HP를 해당 이름 글자 수만큼 감소.
  - r2 | 이름 수만큼 AP감소. | activated | 대상=적군 필드 유닛1의 이름 글자 수가 적군 백필드 지형1 이름 글자 수와 같음 | ∅ | enemy_field_unit_1 | modify_stats | ap=-적군 백필드 지형1 이름 글자 수 | n_turns:1 | medium | 두 번째 조건도 적군 필드 유닛1을 대상으로 별도 판정.

### X04082 | 먹이사슬 | 마법 | 카드 1장
- 효과문: 아군과 적군 필드 유닛 마 / 주보는 능력이 장비,야수면 / 장비 AP=*0, 마법,장비면 / 마법 AP=*0, 마법,야수면 / 야수 AP=*00이 된다.
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 능력이 장비,야수면장비 AP=*0, | activated | 마주보는 아군·적군 필드 유닛의 능력이 장비와 야수 | ∅ | other | set_stats | target=장비 능력 유닛;ap=*0 | n_turns:1 | medium | 마주보는 유닛 조합에 따른 조건부 효과. *는 AP 수치 고정.
  - r2 | 마법,장비면마법 AP=*0, | activated | 마주보는 아군·적군 필드 유닛의 능력이 마법과 장비 | ∅ | other | set_stats | target=마법 능력 유닛;ap=*0 | n_turns:1 | medium | 마주보는 유닛 조합에 따른 조건부 효과. *는 AP 수치 고정.
  - r3 | 마법,야수면야수 AP=*00이 된다. | activated | 마주보는 아군·적군 필드 유닛의 능력이 마법과 야수 | ∅ | other | set_stats | target=야수 능력 유닛;ap=*00 | n_turns:1 | low | 원문 표기 AP=*00을 보존. *00의 정확한 값 표현은 추가 확인 필요.

### X04085 | 마력결계진 | 마법 | 카드 1장
- 효과문: 적 필드 마법1의 이름 수와 / 같은 이름 수인 적 필드 유 / 닛이 존재하면 적 필드 마 / 법과 유닛 1을 함께 소멸. / ※ 실패시 아군 필드 유닛1 / 행동불능. 유닛2 AP/HP+1
- 능력_규칙설명: ※ 실패시 아군 필드 유닛 1이 행불되고, 다음 유닛인 아군 필드 유닛 2의 AP/HP가 1 증가합니다. 아군 1,2의 공체가 증가되는 것이 아니니 오해 없으시길 바랍니다. (2014-7-16 17:50)
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 적 필드 마법과 | activated | 적 필드 마법1 이름 글자 수=적 필드 유닛의 이름 글자 수 | ∅ | slot_card | destroy | target=조건에 해당하는 적 필드 마법1 | instant | medium | 성공 조건을 만족하면 적군 필드 마법1 파괴.
  - r2 | 아군 필드 유닛1행동불능. | activated | 앞 단계의 이름 수 조건 불충족 | ∅ | ally_field_unit_1 | apply_status | status=행동불능 | n_turns:1 | high | 실패 분기에서 아군 첫 번째 유닛 행동불능.
  - r3 | 유닛2 AP/HP+1 | activated | 앞 단계의 이름 수 조건 불충족 | ∅ | ally_field_unit_2 | modify_stats | ap=+1;hp=+1 | n_turns:1 | high | 실패 분기에서 다음 유닛인 아군 필드 유닛2의 AP와 HP 증가.
  - r4 | 유닛 1을 함께 소멸. | activated | 적 필드 마법1 이름 글자 수=적 필드 유닛의 이름 글자 수 | ∅ | enemy_field_unit_1 | destroy | ∅ | instant | medium | 성공 조건을 만족하면 조건에 해당하는 적군 필드 유닛1도 함께 파괴.

### X04087 | 네이밍쇼크 | 마법 | 카드 1장
- 효과문: 아군 적군 필드 유닛의 최 / 대/최소 이름 수 차이만큼 / 적 필드유닛 전체 HP 감소. / ※ 아군 핸드 카드 수가 적 / 핸드 카드수이하면 아군 핸 / 드 빈공간에 "이" 1 생성.
- 능력_규칙설명: ★ 이 : ●, 일반공격, 마법, 3 / 0+3C1 / 1.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 최대/최소 이름 수 차이만큼적 필드유닛 전체 HP 감소. | activated | ∅ | ∅ | all_enemies | modify_stats | hp=-(아군·적군 필드 유닛 이름 글자 수의 최대-최소 차이) | n_turns:1 | medium | 아군·적군 필드 전체 유닛 이름 글자 수의 최댓값과 최솟값 차이를 적군 전체 HP 감소량으로 사용.
  - r2 | 아군 핸드 빈공간에 "이" 1 생성. | activated | 아군 핸드 카드 수≤적군 핸드 카드 수 | ∅ | own_player | create_card | card=이;count=1;destination=아군 핸드 빈 공간 | instant | high | 앞 문구의 핸드 카드 수 조건이 참일 때 아군 핸드 빈 공간에 카드 '이' 생성. 특수기술 설명은 생성 카드의 정보.

### X04091 | 홀리워드 | 마법 | 카드 1장
- 효과문: 아군 필드 유닛 글자수 합 / 과 적군 필드 유닛 글자수 / 합 차의 절대값만큼 적군 / 앞에서 부터 공,방,체 단계 / 별 데미지.
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 적군앞에서 부터 공,방,체 단계별 데미지. | activated | ∅ | ∅ | all_enemies | deal_damage | amount=abs(아군 필드 유닛 이름 글자 수 합-적군 필드 유닛 이름 글자 수 합);damage_type=AP→DP→HP 단계별;order=앞쪽부터 | instant | medium | 양 진영 필드 유닛 이름 글자 수 합의 차 절댓값을 피해량으로 사용.

### X04093 | 심연의폭풍 | 마법 | 카드 1장
- 효과문: 발동 턴 수가 홀수면 아군 / 필드 홀수번째 유닛, 짝수 / 면 아군 필드 짝수번째 유 / 닛 행동불능. 행동불능 유 / 닛의 레벨 합만큼 적군 1부 / 터 HP 단계데미지.
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 아군필드 홀수번째 유닛, | activated | 현재 턴 수 홀수 | ∅ | all_allies | apply_status | status=행동불능;target_index=홀수번째 아군 필드 유닛 | n_turns:1 | high | 홀수 턴에는 홀수번째 아군 필드 유닛에 행동불능.
  - r2 | 짝수면 아군 필드 짝수번째 유닛 행동불능. | activated | 현재 턴 수 짝수 | ∅ | all_allies | apply_status | status=행동불능;target_index=짝수번째 아군 필드 유닛 | n_turns:1 | high | 짝수 턴에는 짝수번째 아군 필드 유닛에 행동불능.
  - r3 | 행동불능 유닛의 레벨 합만큼 적군 1부터 HP 단계데미지. | activated | 앞 단계에서 행동불능이 된 아군 유닛의 Lv 합 | ∅ | enemy_field_unit_1 | deal_damage | amount=행동불능 아군 유닛 Lv 합;damage_type=HP 단계별;order=앞쪽부터 | instant | medium | 앞 단계에서 행동불능 처리된 유닛들의 레벨 합을 적군 첫 유닛부터 HP 단계 피해로 적용.
