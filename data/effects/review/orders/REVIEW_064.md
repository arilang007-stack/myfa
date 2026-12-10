# REVIEW_064 — 효과 10개 재검수 (X06633 ~ X06683, 종류: 마법)

이 작업은 **이미 만들어진 효과 표를 원문과 다시 대조해 틀린 곳을 찾는 일**이다. 새로 분류하는 일이 아니다. 이전 맥락은 없다고 생각하고 아래 순서를 **번호대로** 따른다.

## 순서
1. **`data/effects/review/REVIEW_RULES.md`를 끝까지 읽는다.** 판정 기준·오류 유형·출력 형식이 거기 있다. (읽지 않고 시작하면 결과를 쓸 수 없다.)
2. **`data/effects/orders/LITE_RULES.md`를 끝까지 읽는다.** 허용 값(trigger/target/operation/duration)과 확정 규칙이 거기 있다.
3. 이 파일 아래의 ID 블록을 **위에서부터 하나씩** 읽는다. 블록마다 REVIEW_RULES 3장의 순서(원문 조각 나누기 → 조각마다 대응 줄 찾기 → 줄 점검 → 판정)를 **실제로 수행**한다. 코드·키워드 검색으로 자동 판정하지 않는다.
4. ID마다 판정 한 줄을 `data/effects/review/results/REVIEW_064_verdict.csv`에 쓴다 (OK / FIX / ASK).
5. FIX인 ID는 **그 ID의 줄 전체를 고친 버전**으로 `data/effects/review/results/REVIEW_064_fixrows.csv`에 쓴다 (12열 표준 형식, REVIEW_RULES 6장).
6. 제출 전에 REVIEW_RULES 8장의 자체 점검을 한다.
7. `data/effects/PROGRESS.md` 맨 아래에 한 줄 추가하고, 작업 브랜치 `chatgpt-workspace`에만 저장한다(`main`은 읽기 전용). 그다음 **멈추고** 보고한다. 다음 주문서는 사용자가 지시할 때만 시작한다.

- 결과 파일 1: `data/effects/review/results/REVIEW_064_verdict.csv`
- 결과 파일 2: `data/effects/review/results/REVIEW_064_fixrows.csv` (FIX가 하나도 없으면 헤더만 있는 파일)
- 보고 형식(한 줄): `REVIEW_064 완료. ID 10/10, OK a / FIX b / ASK c, 불확실: X0….`
- 이 파일에 있는 ID만 다룬다. 다른 ID·다른 파일의 내용을 가져와 섞지 않는다.

## 줄 표기법
현재 줄은 `r번호 | source_span | trigger | condition | cost | target | operation | value | duration | confidence | note` 순서다. `∅`는 빈칸이다. 원문의 `/`는 카드 위 줄바꿈 자리이므로 문장을 이어서 읽는다.

---

### X06633 | 광기의부름 | 마법 | 카드 1장
- 효과문: 아군 핸드 라이칸스롭 종족 유닛 / 수이하 레벨인 아군 소각장 라이 / 칸스롭 종족 유닛 1,2를 아군 필 / 드 빈공간에 차례대로 소환한 후, / 소환된 유닛에게 아군 핸드 마법 / 수 만큼인 유지턴이 적용된 광폭 / 화 상태를 부여한다.
- 능력_규칙설명: ★ 광폭화 : 상태가 부여된 유닛은 자신의 kill+2로 AP와 HP가 증가.▶ 킬수가 0이어도 +효과를 부여받습니다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 아군 핸드 라이칸스롭 종족 유닛 / 수이하 레벨인 아군 소각장 라이 / 칸스롭 종족 유닛 1,2를 아군 필 / 드 빈공간에 차례대로 소환한 후, | activated | 아군 핸드 라이칸스롭 종족 유닛 수>0;아군 필드 빈공간 존재 | ∅ | next_ally_field_unit | move_card | card=아군 소각장 라이칸스롭 유닛;count=최대2;filter=레벨≤아군 핸드 라이칸스롭 유닛 수;destination=아군 필드 빈공간;order=순서대로 | instant | high | ∅

### X06634 | 잔혹한습성 | 마법 | 카드 1장
- 효과문: 아군 필드 고블린 종족 유닛 수 / ×2만큼인 적 필드 유닛의 공체를 / 절반(올림)으로 변경한 후 대상에 / 게 자폭공격기술을 부여한다.
- 능력_규칙설명: ★ 자폭공격 : 자신의 AP/DP/HP를 모두 더해서 공격한다. 공격후 소멸.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 아군 필드 고블린 종족 유닛 수 / ×2만큼인 적 필드 유닛의 공체를 / 절반(올림)으로 변경한 후 | activated | ∅ | ∅ | all_enemies | set_stats | ap=ceil(AP/2);hp=ceil(HP/2);count=아군 필드 고블린 종족 유닛 수×2;selection=적 필드 앞쪽부터 | n_turns:1 | high | ∅
  - r2 | 대상에 / 게 자폭공격기술을 부여한다. | activated | 앞서 능력치 변경 대상 | ∅ | all_enemies | grant_skill | skill=자폭공격;targets=앞서 AP/HP 변경된 적 필드 유닛 | n_turns:1 | high | 자폭공격: 자신의 AP/DP/HP 합으로 공격 후 소멸; 기간정리1210:R2/Q3

### X06635 | 대마법의재림 | 마법 | 카드 1장
- 효과문: 아군 핸드 위자드 소속 유닛 1을 / 소각한 후, 소각한 유닛의 레벨만 / 큼 아군 필드 위자드 소속인 유닛 / 1,2의 AP/HP를 증가시키고, / 소각한 유닛의 유소울, 무소울 수 / 치와 레벨이 같은 아군 소각장 위 / 자드 소속 마법을 공방턴 변경하 / 여 각각 1개씩 아군 핸드로 이동.
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 아군 핸드 위자드 소속 유닛 1을 / 소각한 후, | activated | 아군 핸드 위자드 유닛1 존재 | ∅ | ally_hand_unit_one | discard_card | target=아군 핸드 위자드 유닛1 | instant | high | ∅
  - r2 | 소각한 유닛의 레벨만 / 큼 아군 필드 위자드 소속인 유닛 / 1,2의 AP/HP를 증가시키고, | activated | 아군 핸드 위자드 유닛1 소각 성공 | ∅ | all_allies | modify_stats | ap=+소각한 위자드 유닛 레벨;hp=+동일 수;targets=아군 필드 위자드 유닛1,2 | n_turns:1 | high | ∅

### X06636 | 원시의힘 | 마법 | 카드 1장
- 효과문: 아군 필드 애니멀 종족 유닛의 최 / 고 AP수치만큼 적 필드 유닛1,2 / 의 AP/DP를 각각 감소시키고, / 아군 필드 애니멀 종족 유닛의 최 / 고 HP수치만큼 아군 필드 애니멀 / 종족 유닛 1의 HP를 증가시킨다.
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 아군 필드 애니멀 종족 유닛의 최 / 고 AP수치만큼 적 필드 유닛1,2 / 의 AP/DP를 각각 감소시키고, | activated | ∅ | ∅ | all_enemies | modify_stats | ap=-(아군 필드 애니멀 최고 AP);dp=-(동일 수);targets=적 필드 유닛1,2 | n_turns:1 | high | ∅
  - r2 | 아군 필드 애니멀 / 종족 유닛 1의 HP를 증가시킨다. | activated | ∅ | ∅ | ally_field_unit_1 | modify_stats | hp=+아군 필드 애니멀 종족 유닛 최고 HP;target=아군 필드 애니멀 유닛1 | n_turns:1 | high | ∅

### X06637 | 총력전 | 마법 | 카드 1장
- 효과문: 아군 필드 솔져 소속 유닛 전체의 / 부여된 상태를 모두 제거하고 상 / 태가 제거된 유닛 수만큼 아군 필 / 드 유닛 전체의 AP/HP를 각각 / 증가시키고 적 필드 유닛 전체의 / AP/HP를 감소시키고 추가로 아군 / 필드 솔져 소속 유닛 전체에게 중 / 급스트랭스 상태 2턴간 부여한다.
- 능력_규칙설명: ★ 중급스트랭스 상태 : AP+2/HP+2.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 아군 필드 솔져 소속 유닛 전체의 / 부여된 상태를 모두 제거하고 | activated | ∅ | ∅ | all_allies | remove_status | status=all;filter=아군 필드 솔져 소속 유닛 | instant | high | ∅
  - r2 | 상 / 태가 제거된 유닛 수만큼 아군 필 / 드 유닛 전체의 AP/HP를 각각 / 증가시키고 | activated | 아군 필드 솔져 상태 제거 성공 | ∅ | all_allies | modify_stats | ap=+상태 제거된 솔져 유닛 수;hp=+동일 수;targets=아군 필드 유닛 전체 | n_turns:1 | high | ∅
  - r3 | 적 필드 유닛 전체의 / AP/HP를 감소시키고 | activated | 아군 필드 솔져 상태 제거 성공 | ∅ | all_enemies | modify_stats | ap=-(상태 제거된 솔져 유닛 수);hp=-(동일 수);targets=적 필드 유닛 전체 | n_turns:1 | high | ∅
  - r4 | 아군 / 필드 솔져 소속 유닛 전체에게 중 / 급스트랭스 상태 2턴간 부여한다. | activated | 아군 필드 솔져 상태 제거 성공 | ∅ | all_allies | apply_status | status=중급스트랭스;filter=아군 필드 솔져 소속 | n_turns:2 | high | 중급스트랭스: AP+2, HP+2

### X06638 | 최후의수호 | 마법 | 카드 1장
- 효과문: 아군 필드 골렘 종족 유닛의 DP / 수치 합만큼 적 필드 유닛 1의 / AP/DP/HP를 각각 감소시키고, / 아군 필드에 "최후의수호" 이외 / 에 마법이 없으면 아군 필드 골렘 / 종족 유닛1의 유소울×무소울만큼 / 적 필드 맨 뒤 유닛1의 HP 감소. / (적유닛이 1이면 앞효과만 발동.)
- 능력_규칙설명: ※ 적 필드 유닛이 1만 존재하면 앞의 효과인 "아군 필드 골렘 종족 유닛의 DP수치 합만큼 적 필드 유닛 1의 AP/DP/HP를 각각 감소"만 발동 합니다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 아군 필드 골렘 종족 유닛의 DP / 수치 합만큼 적 필드 유닛 1의 / AP/DP/HP를 각각 감소시키고, | activated | ∅ | ∅ | enemy_field_unit_1 | modify_stats | ap=-(아군 필드 골렘 DP 합);dp=-(동일 수);hp=-(동일 수);target=적 필드 유닛1 | n_turns:1 | high | ∅

### X06640 | 성화봉송 | 마법 | 카드 1장
- 효과문: "성화봉송"의 레벨만큼 아군 필드 / 유닛 전체의 AP를 증가시킨 후 / 아군 핸드 빈공간에 "성화봉송" / 아이템 1을 생성한다.
- 능력_규칙설명: ★ 성화봉송(아이템) :  ○○, +1 / +1 /+1, 성화전달 : 자신 파괴시 성화봉송(+1 / +1 / +1) 아이템(원본)을 아군 다음 위치 유닛에게 장착시킨다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 레벨만큼 아군 필드 / 유닛 전체의 AP를 증가시킨 후 | activated | ∅ | ∅ | all_allies | modify_stats | ap=+성화봉송 레벨;targets=아군 필드 유닛 전체 | n_turns:1 | high | ∅
  - r2 | 아이템 1을 생성한다. | activated | 아군 핸드 빈공간 존재 | ∅ | ally_hand_card_one | create_card | card=성화봉송;count=1;destination=아군 핸드 | instant | high | 성화봉송 아이템: 파괴 시 다음 위치 유닛에 원본 아이템 장착

### X06658 | 흐르는달 | 마법 | 카드 1장
- 효과문: 아군 백필드 "만월의밤" 지형수와 / 레벨 홀짝이 같고 6레벨이하인 적 / 필드카드 1을 파괴하고, 적 카드 / 를 파괴하지 못하면 아군 백필드 / 맨 뒤 "만월의밤" 지형 1을 생성. / ※ 발동후, 아군 소각장 맨 위에 / 자신(원본)을 1장 더 생성한다.
- 능력_규칙설명: ※ 만월의밤(지형) 1LP. 1암흑소울 생성. / ☆ 백필드에 만월의밤 지형이 없으면 발동하지 않습니다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 적 필드카드 1을 파괴하고 | activated | 아군 백필드 만월의밤 지형 수와 적 카드 레벨 홀짝 동일; 적 카드 레벨≤6 | ∅ | slot_card | destroy | 적 필드 카드1 | instant | high | ∅
  - r2 | 아군 백필드 / 맨 뒤 "만월의밤" 지형 1을 생성. / ※ 발동후, 아군 | activated | 적 필드 카드 파괴 실패 | ∅ | ally_backfield_terrain | create_card | 만월의밤 1 | instant | high | ∅
  - r3 | 지형 1을 생성. / ※ 발동후, 아군 소각장 맨 위에 / 자신(원본)을 1장 | activated | ∅ | ∅ | ally_discard_pile | create_card | 흐르는달 원본 1 | instant | high | ∅

### X06681 | 넝쿨의속박 | 마법 | 카드 1장
- 효과문: 아군 핸드 카드 수+1만큼의 적 필 / 드 유닛 AP/DP/HP를 각각 2씩 / 감소. 발동시 아군 남은 숲소울이 / 1이상이면 감소치를 1 증가. / ※ 아군 핸드에서 소각장으로 버 / 릴 때, 아군 필드 숲속성 유닛 전 / 체의 AP/HP를 1증가
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +1만큼의 적 필 / 드 유닛 AP/DP/HP를 각각 2씩 / 감소 | activated | 대상 수=아군 핸드 카드 수+1 | ∅ | all_enemies | modify_stats | AP-2, DP-2, HP-2 | n_turns:1 | high | ∅
  - r2 | 1 증가. / ※ 아군 핸드에서 소각장으로 버 / 릴 때, 아군 필드 숲속성 유닛 | on_discard | 해당 마법을 아군 핸드에서 소각장으로 버림; 아군 필드 숲속성 유닛 | ∅ | all_allies | modify_stats | AP+1, HP+1 | n_turns:1 | high | 버림 trigger

### X06683 | 더스트웨이브 | 마법 | 카드 1장
- 효과문: 적군 필드 빈공간 X2로 적 전체 / 각각 방체단계별 데미지를 준다. / ※ 적 필드 빈공간 수가 1이하면 / 적군 필드 빈공간 +2로 적 전체 / 각각 방체단계별 데미지를 준 후 / 적 전체 DP -3 영구 감소.
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 필드 빈공간 X2로 적 | activated | 적 필드 빈공간 수≤1 | ∅ | all_enemies | deal_damage | 방체 단계별 데미지=적 필드 빈공간 수+2 | instant | high | ∅
  - r2 | 적 전체 | activated | 적 필드 빈공간 수≥2 | ∅ | all_enemies | deal_damage | 방체 단계별 데미지=적 필드 빈공간 수×2 | instant | high | ∅
  - r3 | 적 전체 / 각각 방체단계별 데미지를 준 후 / 적 전체 DP -3 | activated | 적 필드 빈공간 수≤1 | ∅ | all_enemies | modify_stats | DP-3 | permanent | high | ∅
