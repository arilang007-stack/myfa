# REVIEW_049 — 효과 25개 재검수 (X05228 ~ X05358, 종류: 마법)

이 작업은 **이미 만들어진 효과 표를 원문과 다시 대조해 틀린 곳을 찾는 일**이다. 새로 분류하는 일이 아니다. 이전 맥락은 없다고 생각하고 아래 순서를 **번호대로** 따른다.

## 순서
1. **`data/effects/review/REVIEW_RULES.md`를 끝까지 읽는다.** 판정 기준·오류 유형·출력 형식이 거기 있다. (읽지 않고 시작하면 결과를 쓸 수 없다.)
2. **`data/effects/orders/LITE_RULES.md`를 끝까지 읽는다.** 허용 값(trigger/target/operation/duration)과 확정 규칙이 거기 있다.
3. 이 파일 아래의 ID 블록을 **위에서부터 하나씩** 읽는다. 블록마다 REVIEW_RULES 3장의 순서(원문 조각 나누기 → 조각마다 대응 줄 찾기 → 줄 점검 → 판정)를 **실제로 수행**한다. 코드·키워드 검색으로 자동 판정하지 않는다.
4. ID마다 판정 한 줄을 `data/effects/review/results/REVIEW_049_verdict.csv`에 쓴다 (OK / FIX / ASK).
5. FIX인 ID는 **그 ID의 줄 전체를 고친 버전**으로 `data/effects/review/results/REVIEW_049_fixrows.csv`에 쓴다 (12열 표준 형식, REVIEW_RULES 6장).
6. 제출 전에 REVIEW_RULES 8장의 자체 점검을 한다.
7. `data/effects/PROGRESS.md` 맨 아래에 한 줄 추가하고, 작업 브랜치 `chatgpt-workspace`에만 저장한다(`main`은 읽기 전용). 그다음 **멈추고** 보고한다. 다음 주문서는 사용자가 지시할 때만 시작한다.

- 결과 파일 1: `data/effects/review/results/REVIEW_049_verdict.csv`
- 결과 파일 2: `data/effects/review/results/REVIEW_049_fixrows.csv` (FIX가 하나도 없으면 헤더만 있는 파일)
- 보고 형식(한 줄): `REVIEW_049 완료. ID 25/25, OK a / FIX b / ASK c, 불확실: X0….`
- 이 파일에 있는 ID만 다룬다. 다른 ID·다른 파일의 내용을 가져와 섞지 않는다.

## 줄 표기법
현재 줄은 `r번호 | source_span | trigger | condition | cost | target | operation | value | duration | confidence | note` 순서다. `∅`는 빈칸이다. 원문의 `/`는 카드 위 줄바꿈 자리이므로 문장을 이어서 읽는다.

---

### X05228 | 예상밖의습격 | 마법 | 카드 1장
- 효과문: 아군 적군 필드에 존재하는 마법, / 유닛, 아이템, 인첸트 카드 수 합 / 만큼 적 필드 유닛1부터 방체 단 / 계별 데미지를 준다. / ※ 발동시, 아군 필드 유닛이 모 / 두 헬시리온 소속이면, 아군 필드 / 유닛 수만큼 데미지 수치를 증가.
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 아군 적군 필드에 존재하는 마법, 유닛, 아이템, 인첸트 카드 수 합만큼 적 필드 유닛1부터 방체 단계별 데미지를 준다 | activated | ∅ | ∅ | all_enemies | deal_damage | dp_hp_step=양쪽 필드 마법·유닛·아이템·인첸트 수 합(+아군 필드 유닛 수: 모두 헬시리온 소속이면);order=적 필드 유닛1부터 | instant | high | 재작업1210(Opus)

### X05229 | 추적의결과 | 마법 | 카드 1장
- 효과문: 아군 필드의 Free등급 마법 카드 / 모두 파괴 후, 파괴된 카드 x2만 / 큼 적 필드 카드 파괴. 아군 필드 / 에 추적의결과를 제외한 Free 등 / 급 이외의 마법 카드가 있는 경 / 우 발동되지 않음.
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 아군 필드의 Free등급 마법 카드 모두 파괴 | activated | 아군 필드에 Free 등급 외 마법(추적의결과 제외)이 없음 | ∅ | all_allies | destroy | filter=Free 등급 마법 전부 | instant | high | 재작업1210(Opus)
  - r2 | 파괴된 카드 x2만큼 적 필드 카드 파괴 | activated | 같은 조건 | ∅ | all_enemies | destroy | count=파괴한 카드 수×2;order=적 필드 앞에서부터 | instant | high | 대상 순서 앞에서부터(사용자 확인 12-10)

### X05230 | 여신의분노 | 마법 | 카드 1장
- 효과문: 아군 핸드 마법카드 1이 에피소드 / 4 이하의 카드이면 소각 후, 소 / 각한 슬롯을 제외한 나머지 핸드 / 빈 공간에 소각된 카드를 절반의 / 레벨(올림)과 유소울만으로 이루 / 어진 카드로 바꾸어 2장 생성.
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 아군 핸드 마법카드 1이 에피소드 4 이하의 카드이면 소각 | activated | ∅ | ∅ | ally_hand_card_one | discard_card | filter=마법;episode≤4 | instant | high | 재작업1210(Opus)
  - r2 | 소각된 카드를 절반의 레벨(올림)과 유소울만으로 이루어진 카드로 바꾸어 2장 생성 | activated | 소각한 슬롯 제외 핸드 빈공간 | ∅ | ally_hand_card_one | create_card | card=소각한 마법;level=ceil(원래 레벨/2);soul=유소울만;count=2 | instant | high | 재작업1210(Opus)

### X05231 | 행복한부부 | 마법 | 카드 1장
- 효과문: 아군 필드 유닛이 2이면, 아군 필 / 드 유닛1과 동일하고, 레벨은 모두 / 해당유닛의 속성 유소울을 영구히 / 가지는, 유닛1을 데스상태 2턴을 / 부여하며 아군 필드 맨 뒤에 소환.
- 능력_규칙설명: ▶ 필드 유닛이 2가 아니면 발동하지 않습니다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 유닛1을 데스상태 2턴을 부여하며 아군 필드 맨 뒤에 소환 | activated | 아군 필드 유닛이 정확히 2 | ∅ | last_ally_field_unit | create_card | card=아군 필드 유닛1 복사;level=전부 그 유닛 속성 유소울(영구) | instant | high | 재작업1210(Opus)
  - r2 | 유닛1을 데스상태 2턴을 부여하며 | activated | 같은 조건 | ∅ | last_ally_field_unit | apply_status | status=데스 | n_turns:2 | high | 재작업1210(Opus)

### X05232 | 황금용의탄생 | 마법 | 카드 1장
- 효과문: 아군 핸드 카드 1 소각 후 소각한 / 카드의 레벨 절반(올림)만큼 영구 / 히 공체를 가지는 "홀리해츨링" / 유닛을 아군 필드 다음 위치에 백 / 필드 지형 3장당 1씩 소환한다. / ※ 발동시 아군 핸드/필드 유닛이 / 모두 드래곤이면 소환 유닛의 / AP/HP를 영구히 1 증가시킨다.
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 아군 핸드 카드 1 소각 | activated | ∅ | ∅ | ally_hand_card_one | discard_card | count=1 | instant | high | 재작업1210(Opus)
  - r2 | "홀리해츨링" 유닛을 아군 필드 다음 위치에 백필드 지형 3장당 1씩 소환한다 | activated | ∅ | ∅ | next_ally_field_unit | create_card | card=홀리해츨링;count=floor(백필드 지형 수/3);ap_hp=+ceil(소각 카드 레벨/2)(영구) | instant | high | 재작업1210(Opus)
  - r3 | 소환 유닛의 AP/HP를 영구히 1 증가시킨다 | activated | 아군 핸드·필드 유닛이 모두 드래곤 | ∅ | next_ally_field_unit | modify_stats | ap=+1;hp=+1;filter=소환된 홀리해츨링 | permanent | high | 재작업1210(Opus)

### X05233 | 위협불가 | 마법 | 카드 1장
- 효과문: 아군 필드유닛 중 에피소드1,2의 / 유닛은 자신의 등급이 프리면 공 / 체+2, 커먼이면 공체+3, 언커먼 / 이면 공체+4, 스페셜 또는 유니 / 크면 공체+5를 적용한다.
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 자신의 등급이 프리면 공체+2, 커먼이면 공체+3, 언커먼이면 공체+4, 스페셜 또는 유니크면 공체+5 | activated | 아군 필드 에피소드1·2 유닛 | ∅ | all_allies | modify_stats | free=ap/hp+2;common=+3;uncommon=+4;special·unique=+5 | n_turns:1 | high | 재작업1210(Opus)

### X05234 | 목적변경 | 마법 | 카드 1장
- 효과문: 아군 필드 흡혈공격 유닛 전체 공 / 방체+1후, 뱀피릭상태 2턴간 부여
- 능력_규칙설명: ★ 뱀피릭 상태 : 자신의 종족을 뱀파이어로 변경하고, 흡혈확산 능력 2턴간 부여. / ★ 흡혈확산 : AP1 이상으로 공격시 상대에게 준 HP 데미지의 절반(올림)만큼 자신의 AP, HP에 더한다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 아군 필드 흡혈공격 유닛 전체 공방체+1 | activated | 아군 필드 흡혈공격 유닛 | ∅ | all_allies | modify_stats | ap=+1;dp=+1;hp=+1 | n_turns:1 | high | 재작업1210(Opus)
  - r2 | 뱀피릭상태 2턴간 부여 | activated | 같은 대상 | ∅ | all_allies | apply_status | status=뱀피릭(종족→뱀파이어, 흡혈확산 2턴) | n_turns:2 | high | 재작업1210(Opus)

### X05235 | 마녀의주술 | 마법 | 카드 1장
- 효과문: 아군 필드 유닛이 모두 위치 소속 / 이면 적 필드 최고 킬수 유닛 1에 / 게 변이상태를 2턴간 부여한후 아 / 군 필드 위치 소속 유닛 1에게 마 / 녀의모자 상태를 2턴간 부여한다. / ※ 발동시 아군 백필드가 암흑 순 / 속성이면 아군상태 부여수 +1
- 능력_규칙설명: ★ 변이상태 : 해당 상태가 지속되는 매 턴마다 해당 카드는 본래의 모습을 잃고 다른 유니트 카드로 변이된다. / ★ 마녀의모자상태 : 아군 필드 위치 소속 유닛수만큼 HP증가, 마녀의저주 공격기술 부여. / ★ 마녀의저주(공격기술) : AP1 이상 공격시 적 유닛이 변이상태 있으면 즉시 파괴, 없으면 변이상태 2턴 부여. / ▶ 변이 상태의 마지막 턴이 끝나면 마지막 턴에 변이된 카드로 계속 유지됩니다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 적 필드 최고 킬수 유닛 1에게 변이상태를 2턴간 부여 | activated | 아군 필드 유닛이 모두 위치 소속 | ∅ | all_enemies | apply_status | status=변이;filter=최고 킬수 유닛1(백필드 암흑 순속성이면 +1) | n_turns:2 | high | 재작업1210(Opus)
  - r2 | 아군 필드 위치 소속 유닛 1에게 마녀의모자 상태를 2턴간 부여한다 | activated | 같은 조건 | ∅ | all_allies | apply_status | status=마녀의모자;filter=위치 소속 유닛1(백필드 암흑 순속성이면 +1) | n_turns:2 | high | 마녀의모자: 위치 소속 수만큼 HP 증가, 마녀의저주 공격기술; 재작업1210(Opus)

### X05236 | 스컬컨트롤 | 마법 | 카드 1장
- 효과문: 아군 필드 유닛 수 ×5만큼 아군 / 소각장 카드를 소각하고, 소각된 / 카드 5장당 해골던지기 마법카드 / 를 아군 핸드 빈공간에 생성 후 / 생성된 해골던지기 카드 수 만큼 / 아군 다음턴 생성 무소울 증가.
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 아군 필드 유닛 수 ×5만큼 아군 소각장 카드를 소각 | activated | ∅ | ∅ | ally_discard_pile | discard_card | count=아군 필드 유닛 수×5 | instant | high | 재작업1210(Opus)
  - r2 | 소각된 카드 5장당 해골던지기 마법카드를 아군 핸드 빈공간에 생성 | activated | ∅ | ∅ | ally_hand_card_one | create_card | card=해골던지기;count=floor(소각 수/5) | instant | high | 재작업1210(Opus)
  - r3 | 생성된 해골던지기 카드 수만큼 아군 다음턴 생성 무소울 증가 | activated | ∅ | ∅ | own_player | generate_soul | no_soul=+생성된 해골던지기 수;when=다음턴 | n_turns:1 | high | 재작업1210(Opus)

### X05237 | 정령각성 | 마법 | 카드 1장
- 효과문: 아군 불속성 필드 유닛1이 행동가 / 능상태면 적 필드 유닛1의 공방체 / 를, 행동불능상태면 적 필드 유닛 / 1,2의 공방체를 해당 아군 유닛의 / 유지비만큼 감소시킨 후, 해당 아 / 군 유닛을 아군 필드 맨 뒤에 행 / 동가능상태로 이동.
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 행동가능상태면 적 필드 유닛1의 공방체를 | activated | 아군 불속성 필드 유닛1이 행동가능 | ∅ | enemy_field_unit_1 | modify_stats | ap/dp/hp=-그 아군 유닛 유지비 | n_turns:1 | high | 재작업1210(Opus)
  - r2 | 행동불능상태면 적 필드 유닛1,2의 공방체를 해당 아군 유닛의 유지비만큼 감소 | activated | 아군 불속성 필드 유닛1이 행동불능 | ∅ | enemy_field_unit_1 | modify_stats | ap/dp/hp=-그 아군 유닛 유지비 | n_turns:1 | high | 재작업1210(Opus)
  - r3 | 행동불능상태면 적 필드 유닛1,2의 공방체를 해당 아군 유닛의 유지비만큼 감소 | activated | 아군 불속성 필드 유닛1이 행동불능 | ∅ | enemy_field_unit_2 | modify_stats | ap/dp/hp=-그 아군 유닛 유지비 | n_turns:1 | high | 재작업1210(Opus)
  - r4 | 해당 아군 유닛을 아군 필드 맨 뒤에 행동가능상태로 이동 | activated | ∅ | ∅ | last_ally_field_unit | move_card | card=아군 불속성 필드 유닛1;status=행동가능 | instant | high | 재작업1210(Opus)

### X05238 | 고블린의협박 | 마법 | 카드 1장
- 효과문: 적 필드 유닛 1이 특수능력을 보 / 유하고 있다면, 해당 특수능력을 / 아군 필드 유닛 1에게 영구부여, / 해당된 적 유닛 특수능력 영구히 일 / 반공격 변경. 실패시 1레벨 증가 / 하여 아군 핸드 빈 공간 재생성.
- 능력_규칙설명: ▶ 소환소울은 모두 불 소울로 증가.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 해당 특수능력을 아군 필드 유닛 1에게 영구부여 | activated | 적 필드 유닛1이 특수능력 보유 | ∅ | ally_field_unit_1 | grant_skill | skill=적 필드 유닛1의 특수능력 | permanent | high | 재작업1210(Opus)
  - r2 | 해당된 적 유닛 특수능력 영구히 일반공격 변경 | activated | 같은 조건 | ∅ | enemy_field_unit_1 | replace_skill | skill=일반공격 | permanent | high | 재작업1210(Opus)
  - r3 | 실패시 1레벨 증가하여 아군 핸드 빈 공간 재생성 | activated | 적 필드 유닛1이 특수능력 없음 | ∅ | ally_hand_card_one | create_card | card=고블린의협박(레벨+1, 불소울) | instant | high | 재작업1210(Opus)

### X05239 | 카드속임수 | 마법 | 카드 1장
- 효과문: 아군 적군 필드 유닛 전체 중 홀 / 수 레벨 유닛은 공방체에 ×C1 코 / 인을, 짝수 레벨 유닛은 공방체에 / ×C2 코인을 부여한다.
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 홀수 레벨 유닛은 공방체에 ×C1 코인을 | activated | 홀수 레벨 유닛 | ∅ | all_allies | modify_coin | ap/dp/hp_coin=×C1 | n_turns:1 | high | 아군; 재작업1210(Opus)
  - r2 | 홀수 레벨 유닛은 공방체에 ×C1 코인을 | activated | 홀수 레벨 유닛 | ∅ | all_enemies | modify_coin | ap/dp/hp_coin=×C1 | n_turns:1 | high | 적군; 재작업1210(Opus)
  - r3 | 짝수 레벨 유닛은 공방체에 ×C2 코인을 부여한다 | activated | 짝수 레벨 유닛 | ∅ | all_allies | modify_coin | ap/dp/hp_coin=×C2 | n_turns:1 | high | 아군; 재작업1210(Opus)
  - r4 | 짝수 레벨 유닛은 공방체에 ×C2 코인을 부여한다 | activated | 짝수 레벨 유닛 | ∅ | all_enemies | modify_coin | ap/dp/hp_coin=×C2 | n_turns:1 | high | 적군; 재작업1210(Opus)

### X05240 | 전령의귀환 | 마법 | 카드 1장
- 효과문: 아군 필드 최고레벨 유닛 1에게 / 하급빙결 상태를 3턴간 부여한 후 / 적 필드 맨 앞 유닛 1과 맨 뒤 유 / 닛 1에게 상급빙결 상태를 2턴간 / 부여.
- 능력_규칙설명: ★ 하급빙결 상태 : AP-2 / DP+2 / HP-2. / ★ 상급빙결 상태 : AP-4 / DP+4 / HP-4. / ▶ 발동시 아군 유닛 1 이상 필요.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 아군 필드 최고레벨 유닛 1에게 하급빙결 상태를 3턴간 부여 | activated | 아군 유닛 1 이상 | ∅ | all_allies | apply_status | status=하급빙결(AP-2 DP+2 HP-2);filter=최고 레벨 유닛1 | n_turns:3 | high | 재작업1210(Opus)
  - r2 | 적 필드 맨 앞 유닛 1과 맨 뒤 유닛 1에게 상급빙결 상태를 2턴간 부여 | activated | ∅ | ∅ | enemy_field_unit_1 | apply_status | status=상급빙결(AP-4 DP+4 HP-4) | n_turns:2 | high | 재작업1210(Opus)
  - r3 | 적 필드 맨 앞 유닛 1과 맨 뒤 유닛 1에게 상급빙결 상태를 2턴간 부여 | activated | ∅ | ∅ | last_enemy_field_unit | apply_status | status=상급빙결(AP-4 DP+4 HP-4) | n_turns:2 | high | 재작업1210(Opus)

### X05245 | 페어리의안내 | 마법 | 카드 1장
- 효과문: 적 필드 유닛 1,2의 DP합이 아군 / 필드의 솔생성능력 유닛 수 미만 / 이면 적 필드 유닛 1,2 파괴 후 / 아군 필드 솔생성능력 유닛 전체 / 영구히 일반공격기술로 변경. 같 / 으면 적 필드 유닛 1,2 행동불능.
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 적 필드 유닛 1,2 파괴 후 | activated | 적 유닛1·2 DP 합<아군 솔생성능력 유닛 수 | ∅ | enemy_field_unit_1 | destroy | 적 필드 유닛1 파괴 | instant | high | 1번
  - r2 | 적 필드 유닛 1,2 파괴 후 | activated | 적 유닛1·2 DP 합<아군 솔생성능력 유닛 수 | ∅ | enemy_field_unit_2 | destroy | 적 필드 유닛2 파괴 | instant | high | 2번
  - r3 | 아군 필드 솔생성능력 유닛 전체 / 영구히 일반공격기술로 변경 | activated | 적 유닛1·2 DP 합<아군 솔생성능력 유닛 수 | ∅ | all_allies | replace_skill | 일반공격 | permanent | high | ∅
  - r4 | 같 / 으면 적 필드 유닛 1,2 행동불능 | activated | 적 유닛1·2 DP 합=아군 솔생성능력 유닛 수 | ∅ | enemy_field_unit_1 | apply_status | 행동불능 | instant | high | 적 1번
  - r5 | 같 / 으면 적 필드 유닛 1,2 행동불능 | activated | 적 유닛1·2 DP 합=아군 솔생성능력 유닛 수 | ∅ | enemy_field_unit_2 | apply_status | 행동불능 | instant | high | 적 2번

### X05250 | 워크라이 | 마법 | 카드 1장
- 효과문: 아군 필드 유닛 전체와 적 필드 / 유닛 1에게 오키쉬 상태를 2턴간 / 부여.
- 능력_규칙설명: ★ 오키쉬 상태 : 상태 부여된 유닛이 오크 종족이면 아군 적군 필드의 오크 종족 유닛 수만큼 공체와 코인1 증가, 상태 부여된 유닛이 오크 종족이 아니면 아군 적군 필드의 오크 종족 유닛 수만큼 공체 및 코인1 감소.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 아군 필드 유닛 전체와 적 필드 / 유닛 1에게 오키쉬 상태를 2턴간 / 부여 | activated | 아군·적군 필드 유닛 | ∅ | all_allies | apply_status | 오키쉬 상태 | n_turns:2 | high | 양 진영 전체
  - r2 | 아군 필드 유닛 전체와 적 필드 / 유닛 1에게 오키쉬 상태를 2턴간 / 부여 | activated | 아군·적군 필드 유닛 | ∅ | enemy_field_unit_1 | apply_status | 오키쉬 상태 | n_turns:2 | high | 적 1번

### X05251 | 찰나의승부 | 마법 | 카드 1장
- 효과문: 아군 필드 유닛 1의 공격코인 수 / 치 이하 레벨인 적 필드 카드1 / 파괴한후 해당 유닛의 공방체 / 코인을 영구히 제거.
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 아군 필드 유닛 1의 공격코인 수 / 치 이하 레벨인 적 필드 카드1 / 파괴한후 | activated | 적 카드 레벨≤아군 필드 유닛1 공격 코인 수치 | ∅ | enemy_field_unit_1 | destroy | 적 필드 카드1 파괴 | instant | high | ∅
  - r2 | 해당 유닛의 공방체 / 코인을 영구히 제거 | activated | 적 필드 카드 파괴 성공 | ∅ | ally_field_unit_1 | remove_symbol | 아군 필드 유닛1의 AP·DP·HP 코인 제거 | permanent | high | ∅

### X05253 | 슬리프 | 마법 | 카드 1장
- 효과문: 아군 필드 유닛이 모두 무기봉쇄, / 무기제압, 장비숙련 공격 능력 중 / 하나를 가지고 있으면, 해당 능력 / 유닛중 맨 앞 유닛 1은 아군 핸드 / 빈 공간으로 이동 후 적 필드 유 / 닛 1,2 행동불능.
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 해당 능력 / 유닛중 맨 앞 유닛 1은 아군 핸드 / 빈 공간으로 이동 | activated | 아군 필드 모든 유닛이 지정 3개 공격능력 중 하나 보유 | ∅ | ally_field_unit_1 | move_card | 해당 능력 보유 유닛 중 맨 앞 유닛을 아군 핸드 빈공간으로 이동 | instant | high | ∅
  - r2 | 적 필드 유 / 닛 1,2 행동불능 | activated | 아군 유닛 핸드 이동 성공 | ∅ | enemy_field_unit_1 | apply_status | 행동불능 | instant | high | 적 1번
  - r3 | 적 필드 유 / 닛 1,2 행동불능 | activated | 아군 유닛 핸드 이동 성공 | ∅ | enemy_field_unit_2 | apply_status | 행동불능 | instant | high | 적 2번

### X05267 | 화염주입 | 마법 | 카드 1장
- 효과문: 아군 필드의 불 속성 장비유닛 전 / 체에게 화염무기 상태를 3턴간 부 / 여하고 적 필드 맨 뒤 유닛 1에게 / 킨들링 상태를 3턴간 부여.
- 능력_규칙설명: ★ 화염무기 상태 : AP/HP+1, 화염확산 능력 부여. / ★ 킨들링 상태 : 5 - 상태 유지턴 만큼 DP/HP 각각 감소. / ★ 화염확산 : AP1 이상 공격시, 상대 DP-2. 상대가 킨들링 상태가 있으면 상대 공방체 각각-2 (공격기술, 공격전 감소).
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 아군 필드의 불 속성 장비유닛 전 / 체에게 화염무기 상태를 3턴간 부 / 여 | activated | 아군 필드 불속성 장비 유닛 | ∅ | all_allies | apply_status | 화염무기 상태(AP/HP+1, 화염확산 부여) | n_turns:3 | high | ∅
  - r2 | 적 필드 맨 뒤 유닛 1에게 / 킨들링 상태를 3턴간 부여 | activated | 적 필드 유닛 존재 | ∅ | last_enemy_field_unit | apply_status | 킨들링 상태 | n_turns:3 | high | ∅

### X05268 | 광폭의주술 | 마법 | 카드 1장
- 효과문: 아군 필드 유닛 1이 불 속성 야수 / 유닛이면, 킬수+1 후 광폭화 상태 / 와 데스 상태를 2턴간 부여.
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 아군 필드 유닛 1이 불 속성 야수 / 유닛이면, 킬수+1 후 | activated | 아군 필드 유닛1이 불속성 야수 | ∅ | ally_field_unit_1 | modify_stats | 킬 수+1 | instant | high | ∅
  - r2 | 광폭화 상태 / 와 데스 상태를 2턴간 부여 | activated | 아군 필드 유닛1이 불속성 야수 | ∅ | ally_field_unit_1 | apply_status | 광폭화·데스 상태 | n_turns:2 | high | ∅

### X05296 | 가장무도회 | 마법 | 카드 1장
- 효과문: 아군 핸드 필드의 유닛이 전부 금 / 속 속성이면, 아군 필드 유닛1과 / 적 필드 맨 뒤 유닛1에게 변이 상 / 태를 3턴간 부여한다.
- 능력_규칙설명: ★ 변이상태 : 해당 상태가 지속되는 매 턴마다 해당 카드는 본래의 모습을 잃고 다른 유니트 카드로 변이된다. / ▶ 변이 상태의 마지막 턴이 끝나면 마지막 턴에 변이된 카드로 계속 유지됩니다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 아군 필드 유닛1과 / 적 필드 맨 뒤 유닛1에게 변이 상 / 태를 3턴간 부여한다 | activated | 아군 핸드·필드 유닛이 모두 금속속성 | ∅ | ally_field_unit_1 | apply_status | 변이 상태 | n_turns:3 | high | 아군 1번
  - r2 | 아군 필드 유닛1과 / 적 필드 맨 뒤 유닛1에게 변이 상 / 태를 3턴간 부여한다 | activated | 아군 핸드·필드 유닛이 모두 금속속성 | ∅ | last_enemy_field_unit | apply_status | 변이 상태 | n_turns:3 | high | 적 맨 뒤

### X05304 | 첫비행 | 마법 | 카드 1장
- 효과문: 아군적군 필드유닛 수의 합이 첫 / 비행 마법카드 레벨 이하이면 아 / 군 필드유닛 전체 첫비행 마법카 / 드 레벨 만큼 공체 증가, 실패시, / 아군 핸드 빈공간에 1레벨 증가하 / 여 재생성.
- 능력_규칙설명: ▶ 빛 소울로 레벨 증가.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 아군 필드유닛 전체 첫비행 마법카 / 드 레벨 만큼 공체 증가 | activated | 아군·적군 필드 유닛 수 합≤첫비행 레벨 | ∅ | all_allies | modify_stats | AP·HP 증가량=첫비행 레벨 | instant | high | ∅
  - r2 | 실패시, / 아군 핸드 빈공간에 1레벨 증가하 / 여 재생성 | activated | 아군·적군 필드 유닛 수 합>첫비행 레벨 | ∅ | ally_hand_card_one | create_card | 1레벨 증가한 첫비행 생성 | instant | high | ∅

### X05348 | 먼훗날의기대 | 마법 | 카드 1장
- 효과문: 적 필드 카드 중 최고레벨 카드1 / 행동불능 후 아군 필드 유닛1에게 / 상급 강화상태 2턴간 부여.
- 능력_규칙설명: ▶ 상급강화 상태 : 공방체+1, 코인확률+10%, C+1.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 적 필드 카드 중 최고레벨 카드1 / 행동불능 | activated | 적 필드 최고레벨 카드 존재 | ∅ | enemy_field_unit_1 | apply_status | 행동불능 | instant | high | ∅
  - r2 | 아군 필드 유닛1에게 / 상급 강화상태 2턴간 부여 | activated | ∅ | ∅ | ally_field_unit_1 | apply_status | 상급강화(AP/DP/HP+1, coin+1, coin chance+10%) | n_turns:2 | high | ∅

### X05349 | 참회의작업 | 마법 | 카드 1장
- 효과문: 행동가능한 아군 필드 대지 속성 / 유닛1 행동불능 후 아군 백필드 / 맨 뒤 지형1의 생성 무소울을 영 / 구히+1(최대 9), 아군 LP+1
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 행동가능한 아군 필드 대지 속성 / 유닛1 행동불능 | activated | 행동가능한 아군 대지속성 유닛 | ∅ | ally_field_unit_1 | apply_status | 행동불능 | instant | high | ∅
  - r2 | 아군 백필드 / 맨 뒤 지형1의 생성 무소울을 영 / 구히+1(최대 9) | activated | 아군 대지속성 유닛 행동불능 | ∅ | ally_backfield_terrain | modify_stats | 맨 뒤 지형 생성 무소울+1; 최대9 | n_turns:1 | high | 기간정리1210:R2/Q3
  - r3 | 아군 LP+1 | activated | 아군 대지속성 유닛 행동불능 | ∅ | own_player | modify_lp | 아군 LP+1 | instant | high | ∅

### X05354 | 소원접수 | 마법 | 카드 1장
- 효과문: 적 필드 행동불능 상태의 유닛1을 / 아군 필드 빈공간에 행동가능으로 / 이동, 실패시, 아군 핸드 빈공간1 / 에 그레트헨 카드 생성.
- 능력_규칙설명: ▶ 배틀 필드 내에 위치한 유닛은 행동불능 상태가 아니니 이용에 착오없으시길 바랍니다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 적 필드 행동불능 상태의 유닛1을 / 아군 필드 빈공간에 행동가능으로 / 이동 | activated | 적 필드 행동불능 유닛 존재; 빈공간 있음 | ∅ | enemy_field_unit_1 | move_card | 행동불능 적 유닛1을 행동가능 상태로 아군 필드 빈공간 이동 | instant | high | ∅
  - r2 | 실패시, 아군 핸드 빈공간1 / 에 그레트헨 카드 생성 | activated | 적 유닛 이동 실패 | ∅ | ally_hand_card_one | create_card | 그레트헨 생성 | instant | high | ∅

### X05358 | 무도회준비 | 마법 | 카드 1장
- 효과문: 아군 필드 장비능력 유닛 전체에 / 게 사교댄스 기술을 부여.
- 능력_규칙설명: ★ 사교댄스 : 상대가 장비 유닛이면 데미지를 입지 않는다 (추가 공격력 제외).
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 아군 필드 장비능력 유닛 전체에 / 게 사교댄스 기술을 부여 | activated | 아군 필드 장비능력 유닛 | ∅ | all_allies | grant_skill | 사교댄스 | n_turns:1 | high | ∅
