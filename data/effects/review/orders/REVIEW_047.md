# REVIEW_047 — 효과 28개 재검수 (X04731 ~ X05082, 종류: 마법)

이 작업은 **이미 만들어진 효과 표를 원문과 다시 대조해 틀린 곳을 찾는 일**이다. 새로 분류하는 일이 아니다. 이전 맥락은 없다고 생각하고 아래 순서를 **번호대로** 따른다.

## 순서
1. **`data/effects/review/REVIEW_RULES.md`를 끝까지 읽는다.** 판정 기준·오류 유형·출력 형식이 거기 있다. (읽지 않고 시작하면 결과를 쓸 수 없다.)
2. **`data/effects/orders/LITE_RULES.md`를 끝까지 읽는다.** 허용 값(trigger/target/operation/duration)과 확정 규칙이 거기 있다.
3. 이 파일 아래의 ID 블록을 **위에서부터 하나씩** 읽는다. 블록마다 REVIEW_RULES 3장의 순서(원문 조각 나누기 → 조각마다 대응 줄 찾기 → 줄 점검 → 판정)를 **실제로 수행**한다. 코드·키워드 검색으로 자동 판정하지 않는다.
4. ID마다 판정 한 줄을 `data/effects/review/results/REVIEW_047_verdict.csv`에 쓴다 (OK / FIX / ASK).
5. FIX인 ID는 **그 ID의 줄 전체를 고친 버전**으로 `data/effects/review/results/REVIEW_047_fixrows.csv`에 쓴다 (12열 표준 형식, REVIEW_RULES 6장).
6. 제출 전에 REVIEW_RULES 8장의 자체 점검을 한다.
7. `data/effects/PROGRESS.md` 맨 아래에 한 줄 추가하고, 작업 브랜치 `chatgpt-workspace`에만 저장한다(`main`은 읽기 전용). 그다음 **멈추고** 보고한다. 다음 주문서는 사용자가 지시할 때만 시작한다.

- 결과 파일 1: `data/effects/review/results/REVIEW_047_verdict.csv`
- 결과 파일 2: `data/effects/review/results/REVIEW_047_fixrows.csv` (FIX가 하나도 없으면 헤더만 있는 파일)
- 보고 형식(한 줄): `REVIEW_047 완료. ID 28/28, OK a / FIX b / ASK c, 불확실: X0….`
- 이 파일에 있는 ID만 다룬다. 다른 ID·다른 파일의 내용을 가져와 섞지 않는다.

## 줄 표기법
현재 줄은 `r번호 | source_span | trigger | condition | cost | target | operation | value | duration | confidence | note` 순서다. `∅`는 빈칸이다. 원문의 `/`는 카드 위 줄바꿈 자리이므로 문장을 이어서 읽는다.

---

### X04731 | 화염후폭풍 | 마법 | 카드 1장
- 효과문: 적 필드 3번 유닛에게 HP / 5데미지 후 남은 HP수치로 / 적 필드 유닛 1,2에게 각각 / HP데미지.
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 적 필드 3번 유닛에게 HP5데미지 | activated | ∅ | ∅ | enemy_field_unit_3 | deal_damage | hp=5 | instant | high | 재작업1210(Opus)
  - r2 | 남은 HP수치로 적 필드 유닛 1,2에게 각각 HP데미지 | activated | ∅ | ∅ | enemy_field_unit_1 | deal_damage | hp=적 필드 유닛3의 남은 HP | instant | high | 재작업1210(Opus)
  - r3 | 남은 HP수치로 적 필드 유닛 1,2에게 각각 HP데미지 | activated | ∅ | ∅ | enemy_field_unit_2 | deal_damage | hp=적 필드 유닛3의 남은 HP | instant | high | 재작업1210(Opus)

### X04734 | 포스애로우 | 마법 | 카드 1장
- 효과문: 포스애로우의 레벨만큼 적 / 필드 유닛 1의 AP/HP감소. / 아군 소각장 마법카드 전체 / 소각 후 5장당 1장씩(내림) / 포스애로우 카드 아군 필드 / 다음 위치 행동가능 소환.
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 포스애로우의 레벨만큼 적 필드 유닛 1의 AP/HP감소 | activated | ∅ | ∅ | enemy_field_unit_1 | modify_stats | ap=-포스애로우 레벨;hp=-포스애로우 레벨 | n_turns:1 | high | 재작업1210(Opus)
  - r2 | 아군 소각장 마법카드 전체 소각 | activated | ∅ | ∅ | ally_discard_pile | discard_card | filter=마법 카드 전체 | instant | high | 재작업1210(Opus)
  - r3 | 5장당 1장씩(내림) 포스애로우 카드 아군 필드 다음 위치 행동가능 소환 | activated | ∅ | ∅ | next_ally_field_unit | create_card | card=포스애로우;count=floor(소각한 마법 수/5);status=행동가능 | instant | high | 재작업1210(Opus)

### X04736 | 눈빛공격 | 마법 | 카드 1장
- 효과문: 아군 적군 필드 유닛을 각 / 각 1:1로 비교하여 레벨이 / 3이상 차이날 경우 레벨이 / 높은 유닛은 행동불능.
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 레벨이 3이상 차이날 경우 레벨이 높은 유닛은 행동불능 | activated | 같은 슬롯 번호의 아군·적군 유닛 레벨 차이 3 이상, 높은 쪽이 아군 | ∅ | all_allies | apply_status | status=행동불능 | n_turns:1 | high | 같은 슬롯 번호(1~5)끼리 1:1 비교(사용자 확인 12-10)
  - r2 | 레벨이 3이상 차이날 경우 레벨이 높은 유닛은 행동불능 | activated | 같은 슬롯 번호의 아군·적군 유닛 레벨 차이 3 이상, 높은 쪽이 적군 | ∅ | all_enemies | apply_status | status=행동불능 | n_turns:1 | high | 같은 슬롯 번호(1~5)끼리 1:1 비교(사용자 확인 12-10)

### X04737 | 개구리울음 | 마법 | 카드 1장
- 효과문: 아군 필드 유닛은 각각 자 / 신이 보유한 상태 숫자만큼 / 공방체 수치 증가 후 증가 / 한 유닛수와 아군 핸드 카 / 드수가 같으면 핸드 빈공간 / 1에 재생성.
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 자신이 보유한 상태 숫자만큼 공방체 수치 증가 | activated | ∅ | ∅ | all_allies | modify_stats | ap=+자신의 상태 수;dp=+자신의 상태 수;hp=+자신의 상태 수 | n_turns:1 | high | 재작업1210(Opus)
  - r2 | 증가한 유닛수와 아군 핸드 카드수가 같으면 핸드 빈공간 1에 재생성 | activated | 증가한 유닛 수 = 아군 핸드 카드 수 | ∅ | ally_hand_card_one | create_card | card=개구리울음(재생성);slot=핸드 빈공간1 | instant | high | 재작업1210(Opus)

### X04739 | 남모르는연정 | 마법 | 카드 1장
- 효과문: 아군 필드 최고 킬수만큼 / 아군 필드 전체 AP증가. 적 / 필드 최고 킬수만큼 아군 / 필드 전체 HP증가.
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 아군 필드 최고 킬수만큼 아군 필드 전체 AP증가 | activated | ∅ | ∅ | all_allies | modify_stats | ap=+아군 필드 최고 킬수 | n_turns:1 | high | 재작업1210(Opus)
  - r2 | 적 필드 최고 킬수만큼 아군 필드 전체 HP증가 | activated | ∅ | ∅ | all_allies | modify_stats | hp=+적 필드 최고 킬수 | n_turns:1 | high | 재작업1210(Opus)

### X04740 | 전사의용기 | 마법 | 카드 1장
- 효과문: 아군 적군 필드 유닛 중 킬 / 수가 가장 높은 유닛이 아 / 군 필드 솔져소속 유닛일 / 경우 해당 유닛 1은 히어로 / 로 교체.
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 해당 유닛 1은 히어로로 교체 | activated | 양쪽 필드 최고 킬수 유닛이 아군 솔져 소속 유닛 | ∅ | all_allies | transform_card | card=히어로;filter=그 유닛1 | instant | high | 재작업1210(Opus)

### X04832 | 햇살다툼 | 마법 | 카드 1장
- 효과문: 적 필드 유닛 중 이름수가 같은 / 유닛이 2 이상일 경우, 해당 유 / 닛은 자신의 이름 수만큼 각각 / AP가 감소한다.
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 |  유닛이 2 이상일 경우, 해당 유 | activated | 적 필드에 이름 글자 수가 같은 유닛이 2개 이상 | ∅ | all_enemies | modify_stats | AP 감소=자신의 이름 글자 수; 같은 이름수 유닛이 2개 이상인 유닛만 | n_turns:1 | high | 조건부 전체 대상

### X04881 | 자객출현 | 마법 | 카드 1장
- 효과문: 아군 필드 빈공간 수와 DP수치가 / 같은 적군 유닛1 파괴, 파괴된 / 유닛 무소울 수로 다음턴 아군 / 무소울 감소
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 아군 필드 빈공간 수와 DP수치가  | activated | 적군 유닛 DP가 아군 필드 빈공간 수와 같음 | ∅ | enemy_field_unit_1 | destroy | DP=아군 필드 빈공간 수인 적 유닛 | instant | high | 조건부 대상
  - r2 |  유닛 무소울 수로 다음턴 아군  | activated | 적군 유닛 파괴 성공 | ∅ | own_player | remove_soul | 다음 턴 무소울 감소=파괴 유닛 무소울 수 | instant | high | 자원 감소

### X04902 | 의문의행렬 | 마법 | 카드 1장
- 효과문: 아군적군 필드 카드 수의 합이 6 / 이면, 아군 필드 유닛 전체 AP/HP / 각각 6 증가. 카드 수 합이 6이 / 아니면 각각 6 감소.
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 이면, 아군 필드 유닛 전체 AP/HP  | activated | 아군·적군 필드 카드 수 합=6 | ∅ | all_allies | modify_stats | AP+6, HP+6; 조건=아군·적군 필드 카드 수 합 6 | n_turns:1 | high | 조건부 수치
  - r2 |  아니면 각각 6 감소 | activated | 아군·적군 필드 카드 수 합≠6 | ∅ | all_allies | modify_stats | AP-6, HP-6; 조건=필드 카드 수 합≠6 | n_turns:1 | high | 조건부 수치

### X04938 | 암석변환 | 마법 | 카드 1장
- 효과문: 적군 백필드 지형 속성의 종류수 / 로 적군 전체 공체 감소.
- 능력_규칙설명: ▶ 생성하는 유소울의 종류수가 아닌 해당 지형의 속성 수치.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 적군 백필드 지형 속성의 종류수 / 로 적군 전체 공체 감소 | activated | ∅ | ∅ | all_enemies | modify_stats | AP/HP 감소=적 백필드 지형 속성 종류 수 | n_turns:1 | high | 단일 수치 변화

### X04944 | 드림리츄얼 | 마법 | 카드 1장
- 효과문: 아군 백필드의 만월의밤 카드 수 / 이하 레벨인 적 필드 유닛은 모두 / 마녀 카드로 교체.
- 능력_규칙설명: ★ 마녀 : ●, 일반공격, 마법, 1×C4/ 0/ 3. / 해당 마법은 만월의밤 지형의 번호를 가진 백필드 카드로 발동됩니다. / 예시) 쇼크앤드피어로 만월의밤이 용암폭포 이름으로 바뀌어도 발동
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 아군 백필드의 만월의밤 카드 수 / 이하 레벨인 적 필드 유닛은 모두 / 마녀 카드로 교체 | activated | 대상 적 필드 유닛 레벨≤아군 백필드 만월의밤 카드 수 | ∅ | all_enemies | transform_card | 대상 유닛을 마녀 카드로 교체 | instant | high | 조건·대상 명확

### X05002 | 재빠른보수 | 마법 | 카드 1장
- 효과문: 아군 필드 유닛 1,2는 아군 소각 / 장 유물발견 카드수+1만큼의 공체 / 증가. 소각장 유물발견 카드수×10 / 만큼 코인확률 증가.
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 아군 필드 유닛 1,2는 아군 소각장 유물발견 카드수+1만큼의 공체 증가 | activated | ∅ | ∅ | ally_field_unit_1 | modify_stats | ap=+(소각장 유물발견 수+1);hp=+(같은 수) | n_turns:1 | high | 코인확률 대상=아군 필드 유닛1,2(사용자 확인 12-10)
  - r2 | 아군 필드 유닛 1,2는 아군 소각장 유물발견 카드수+1만큼의 공체 증가 | activated | ∅ | ∅ | ally_field_unit_2 | modify_stats | ap=+(소각장 유물발견 수+1);hp=+(같은 수) | n_turns:1 | high | 코인확률 대상=아군 필드 유닛1,2(사용자 확인 12-10)
  - r3 | 소각장 유물발견 카드수×10만큼 코인확률 증가 | activated | ∅ | ∅ | ally_field_unit_1 | modify_coin | coin_rate=+(소각장 유물발견 수×10)% | n_turns:1 | high | 코인확률 대상=아군 필드 유닛1,2(사용자 확인 12-10)
  - r4 | 소각장 유물발견 카드수×10만큼 코인확률 증가 | activated | ∅ | ∅ | ally_field_unit_2 | modify_coin | coin_rate=+(소각장 유물발견 수×10)% | n_turns:1 | high | 코인확률 대상=아군 필드 유닛1,2(사용자 확인 12-10)

### X05003 | 거인사냥 | 마법 | 카드 1장
- 효과문: 아군 필드 자이언트 종족 유닛 1 / 파괴 후 파괴된 유닛의 유소울 수 / 치와 이름수의 합으로 적 필드 유 / 닛 1부터 방체 단계별 데미지.
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 아군 필드 자이언트 종족 유닛 1 파괴 | activated | ∅ | ∅ | all_allies | destroy | filter=자이언트 종족 유닛1 | instant | high | 재작업1210(Opus)
  - r2 | 유소울 수치와 이름수의 합으로 적 필드 유닛 1부터 방체 단계별 데미지 | activated | ∅ | ∅ | all_enemies | deal_damage | dp_hp_step=파괴 유닛 유소울 수+이름 글자 수;order=적 필드 유닛1부터 | instant | high | 재작업1210(Opus)

### X05005 | 새들의반란 | 마법 | 카드 1장
- 효과문: 아군 소각장 "엑자일" 카드 수+1 / 만큼의 유지턴인 하급 강화, 하급 / 행운 상태가 부여된 "큐론" 유닛 / 을 아군 소각장 "엑자일" 카드 수 / 만큼 아군 필드 다음 위치 소환. / ※ 아군 핸드 또는 필드에 버드 / 종족 유닛 존재하면, 소환되는 / "큐론" 유닛 수를 1 증가시킨다.
- 능력_규칙설명: ★ 큐론 : ●●, 혼란공격, 야수, 1+C1/ 0=2C1/ 3+C1. / ★ 하급강화 상태 : AP+2 효과. / ★ 하급행운 상태 : 코인 확률 20% 증가.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 하급 강화, 하급 행운 상태가 부여된 "큐론" 유닛을 아군 소각장 "엑자일" 카드 수만큼 아군 필드 다음 위치 소환 | activated | ∅ | ∅ | next_ally_field_unit | create_card | card=큐론;count=소각장 엑자일 수(+1: 핸드·필드에 버드 종족 있으면) | instant | high | 재작업1210(Opus)
  - r2 | "엑자일" 카드 수+1만큼의 유지턴인 하급 강화, 하급 행운 상태 | activated | 소환된 큐론 | ∅ | next_ally_field_unit | apply_status | status=하급강화(AP+2);turns=소각장 엑자일 수+1 | variable_turns | high | 재작업1210(Opus)
  - r3 | "엑자일" 카드 수+1만큼의 유지턴인 하급 강화, 하급 행운 상태 | activated | 소환된 큐론 | ∅ | next_ally_field_unit | apply_status | status=하급행운(코인확률+20%);turns=소각장 엑자일 수+1 | variable_turns | high | 재작업1210(Opus)

### X05006 | 구름수집 | 마법 | 카드 1장
- 효과문: 적 필드 유닛 중 AP나 DP에 기호 / 가 있는 유닛은 아군 핸드카드 수 / 의 합으로 HP 감소. 기호가 없는 / 유닛은 AP에 하향기호 부여.
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | AP나 DP에 기호가 있는 유닛은 아군 핸드카드 수의 합으로 HP 감소 | activated | 적 필드 유닛 중 AP나 DP에 기호 있음 | ∅ | all_enemies | modify_stats | hp=-아군 핸드 카드 수 | n_turns:1 | high | 핸드카드 수의 합=아군 핸드 카드 수 그 자체(사용자 확인 12-10)
  - r2 | 기호가 없는 유닛은 AP에 하향기호 부여 | activated | 적 필드 유닛 중 AP·DP에 기호 없음 | ∅ | all_enemies | set_symbol | ap=▼ | n_turns:1 | high | 재작업1210(Opus)

### X05007 | 희생 | 마법 | 카드 1장
- 효과문: 아군 필드의 유닛이 2이상이면 적 / 필드 마법 1 파괴. 파괴된 마법레 / 벨이 홀수면 아군 필드 맨 뒤 유 / 닛 1에게, 짝수면 아군 필드 맨 / 뒤 유닛 1,2에게 1턴간 데스상태 / 부여(즉시 적용)
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 적 필드 마법 1 파괴 | activated | 아군 필드 유닛 2 이상 | ∅ | enemy_field_unit_1 | destroy | card=적 필드 마법1 | instant | high | 재작업1210(Opus)
  - r2 | 홀수면 아군 필드 맨 뒤 유닛 1에게 | activated | 파괴된 마법 레벨 홀수 | ∅ | last_ally_field_unit | apply_status | status=데스;즉시적용 | n_turns:1 | high | 재작업1210(Opus)
  - r3 | 짝수면 아군 필드 맨 뒤 유닛 1,2에게 1턴간 데스상태 부여 | activated | 파괴된 마법 레벨 짝수; 맨 뒤 유닛과 그 앞 유닛 | ∅ | last_ally_field_unit | apply_status | status=데스;count=맨 뒤부터 2;즉시적용 | n_turns:1 | high | 재작업1210(Opus)

### X05008 | 독안개확산 | 마법 | 카드 1장
- 효과문: 아군 핸드 빈 슬롯과 마주보는 슬 / 롯의 적 필드 유닛과 아군 핸드 / 비어있지 않은 슬롯과 마주보는 / 슬롯의 아군 필드 유닛은 적 필드 / 유닛1의 AP만큼 각각 물리데미지.
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 아군 핸드 빈 슬롯과 마주보는 슬롯의 적 필드 유닛 | activated | 아군 핸드 빈 슬롯과 같은 번호 슬롯 | ∅ | all_enemies | deal_damage | physical=적 필드 유닛1 AP | instant | high | 재작업1210(Opus)
  - r2 | 비어있지 않은 슬롯과 마주보는 슬롯의 아군 필드 유닛은 적 필드 유닛1의 AP만큼 각각 물리데미지 | activated | 아군 핸드 카드가 있는 슬롯과 같은 번호 슬롯 | ∅ | all_allies | deal_damage | physical=적 필드 유닛1 AP | instant | high | 재작업1210(Opus)

### X05009 | 화염의검 | 마법 | 카드 1장
- 효과문: 아군 소각장 불 속성 마법카드 전 / 부 소각 후 소각된 마법카드의 레 / 벨합으로 아군 필드 빈공간-1만큼 / 의 적 필드 유닛에게 적 유닛 1부 / 터 공방체 단계별 데미지.
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 아군 소각장 불 속성 마법카드 전부 소각 | activated | ∅ | ∅ | ally_discard_pile | discard_card | filter=불속성 마법 전체 | instant | high | 재작업1210(Opus)
  - r2 | 레벨합으로 아군 필드 빈공간-1만큼의 적 필드 유닛에게 적 유닛 1부터 공방체 단계별 데미지 | activated | ∅ | ∅ | all_enemies | deal_damage | ap_dp_hp_step=소각한 마법 레벨합;count=아군 필드 빈공간-1;order=적 유닛1부터 | instant | high | 재작업1210(Opus)

### X05011 | 무력화 | 마법 | 카드 1장
- 효과문: 적군 필드 유닛 전체는 5에서 자 / 신이 위치한 슬롯번호를 뺀 수치 / 로 AP감소. 해당 수치 절반(내림) / 만큼 DP감소.
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 5에서 자신이 위치한 슬롯번호를 뺀 수치로 AP감소 | activated | ∅ | ∅ | all_enemies | modify_stats | ap=-(5-자신 슬롯 번호) | n_turns:1 | high | 재작업1210(Opus)
  - r2 | 해당 수치 절반(내림)만큼 DP감소 | activated | ∅ | ∅ | all_enemies | modify_stats | dp=-floor((5-자신 슬롯 번호)/2) | n_turns:1 | high | 재작업1210(Opus)

### X05012 | 소울오브워터 | 마법 | 카드 1장
- 효과문: 아군 핸드 빈공간 수 만큼의 적 / 필드 유닛은 아군 핸드 마법, 인 / 챈트 카드 수+1의 수치로 물리데 / 미지.
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 아군 핸드 빈공간 수만큼의 적 필드 유닛은 아군 핸드 마법, 인챈트 카드 수+1의 수치로 물리데미지 | activated | ∅ | ∅ | all_enemies | deal_damage | physical=아군 핸드 마법·인첸트 수+1;count=아군 핸드 빈공간 수; | instant | high | 대상 순서 앞에서부터(사용자 확인 12-10)

### X05013 | 넝쿨함정 | 마법 | 카드 1장
- 효과문: 아군 백필드 넝쿨숲 카드 수이하 / 레벨의 적 필드 마법1을 파괴. / 발동 성공시, 백필드 넝쿨숲1을 / 꽃밭으로 교체하고 아군 필드 다 / 음 위치에 넝쿨엉킴1을 소환.
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 아군 백필드 넝쿨숲 카드 수이하 레벨의 적 필드 마법1을 파괴 | activated | 적 필드 마법1 레벨 ≤ 아군 백필드 넝쿨숲 수 | ∅ | enemy_field_unit_1 | destroy | card=적 필드 마법1 | instant | high | 재작업1210(Opus)
  - r2 | 백필드 넝쿨숲1을 꽃밭으로 교체 | activated | 파괴 성공시 | ∅ | ally_backfield_terrain | transform_card | from=넝쿨숲;to=꽃밭;count=1 | instant | high | 재작업1210(Opus)
  - r3 | 아군 필드 다음 위치에 넝쿨엉킴1을 소환 | activated | 파괴 성공시 | ∅ | next_ally_field_unit | create_card | card=넝쿨엉킴;count=1 | instant | high | 재작업1210(Opus)

### X05014 | 엘프의저주 | 마법 | 카드 1장
- 효과문: 아군 핸드 카드 수만큼의 적 필드 / 야수, 장비 유닛에게 적군 핸드 / 유닛 수 +1 만큼의 유지턴을 지닌 / 중급중독상태 부여.(즉시 적용)
- 능력_규칙설명: ★ 중급중독 상태 : HP-3 효과.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 적군 핸드 유닛 수 +1 만큼의 유지턴을 지닌 중급중독상태 부여 | activated | 적 필드 야수·장비 유닛, 대상 수 = 아군 핸드 카드 수 | ∅ | all_enemies | apply_status | status=중급중독(HP-3);turns=적 핸드 유닛 수+1;즉시적용 | variable_turns | high | 재작업1210(Opus)

### X05015 | 산적의습격 | 마법 | 카드 1장
- 효과문: 아군 필드 유닛 수가 적 필드 유 / 닛 수 이상이면 적 필드 유닛 전 / 체 아군 필드 유닛 수 +1만큼 물 / 리데미지 후 적 필드 유닛 수만큼 / 아군 다음턴 금속 소울 증가.
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 적 필드 유닛 전체 아군 필드 유닛 수 +1만큼 물리데미지 | activated | 아군 필드 유닛 수 ≥ 적 필드 유닛 수 | ∅ | all_enemies | deal_damage | physical=아군 필드 유닛 수+1 | instant | high | 재작업1210(Opus)
  - r2 | 적 필드 유닛 수만큼 아군 다음턴 금속 소울 증가 | activated | 같은 조건 | ∅ | own_player | generate_soul | metal_soul=+적 필드 유닛 수;when=다음턴 | n_turns:1 | high | 재작업1210(Opus)

### X05016 | 무용지물 | 마법 | 카드 1장
- 효과문: 아군 유닛 전체 행동불능 후 아군 / 적군 유닛 전체 고갈상태 3턴간 / 부여.(즉시적용, 아군 유닛 1이상 / 필요.)
- 능력_규칙설명: ★ 고갈 상태 : 상태 해제시 아이템 미착용 유닛일 경우 파괴.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 아군 유닛 전체 행동불능 | activated | 아군 유닛 1 이상 | ∅ | all_allies | apply_status | status=행동불능 | n_turns:1 | high | 재작업1210(Opus)
  - r2 | 아군적군 유닛 전체 고갈상태 3턴간 부여 | activated | ∅ | ∅ | all_allies | apply_status | status=고갈;즉시적용 | n_turns:3 | high | 고갈: 해제시 아이템 미착용이면 파괴; 재작업1210(Opus)
  - r3 | 아군적군 유닛 전체 고갈상태 3턴간 부여 | activated | ∅ | ∅ | all_enemies | apply_status | status=고갈;즉시적용 | n_turns:3 | high | 재작업1210(Opus)

### X05017 | 바위가르기 | 마법 | 카드 1장
- 효과문: 아군 핸드 빈 공간 수 만큼의 적 / 필드 유닛은 자신의 슬롯번호와 / 이름 수 차이의 절대값으로 방체 / 각각 감소.
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 자신의 슬롯번호와 이름 수 차이의 절대값으로 방체 각각 감소 | activated | 적 필드 유닛, 대상 수 = 아군 핸드 빈공간 수 | ∅ | all_enemies | modify_stats | dp=-¦슬롯 번호-이름 글자 수¦;hp=-¦같은 값¦;order=적 필드 앞에서부터(1번 슬롯부터) | n_turns:1 | high | 대상 순서 앞에서부터(사용자 확인 12-10)

### X05018 | 강적 | 마법 | 카드 1장
- 효과문: 아군적군 필드 유닛 1의 공방체합 / 을 서로 비교하여 낮은 유닛은 물 / 리데미지 5를 받은 후 행동불능, / 공방체 합이 같을 경우 효과없음.
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 낮은 유닛은 물리데미지 5를 받은 후 행동불능 | activated | 아군·적군 필드 유닛1 공방체합 비교, 아군이 낮음 | ∅ | ally_field_unit_1 | deal_damage | physical=5 | instant | high | 같으면 효과 없음; 재작업1210(Opus)
  - r2 | 낮은 유닛은 물리데미지 5를 받은 후 행동불능 | activated | 아군이 낮음 | ∅ | ally_field_unit_1 | apply_status | status=행동불능 | n_turns:1 | high | 재작업1210(Opus)
  - r3 | 낮은 유닛은 물리데미지 5를 받은 후 행동불능 | activated | 적군이 낮음 | ∅ | enemy_field_unit_1 | deal_damage | physical=5 | instant | high | 재작업1210(Opus)
  - r4 | 낮은 유닛은 물리데미지 5를 받은 후 행동불능 | activated | 적군이 낮음 | ∅ | enemy_field_unit_1 | apply_status | status=행동불능 | n_turns:1 | high | 재작업1210(Opus)

### X05081 | 자연의주술 | 마법 | 카드 1장
- 효과문: 게임 턴이 홀수면, 아군 필드 유 / 닛 1,2에게 자연의주술 상태 1턴 / 간 부여. 게임 턴이 짝수면 적군 / 필드 유닛 1,2에게 자연의주술 / 상태 2턴간 부여.
- 능력_규칙설명: ★ 자연의주술 : 상태 해제 시 해당 유닛 파괴 후 백필드 빈공간 1에 요정의도시 1 생성. / ▶ 백필드에 빈공간이 없어도 상태 해제 시 유닛은 파괴됩니다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 게임 턴이 홀수면, 아군 필드 유닛 1,2에게 자연의주술 상태 1턴간 부여 | activated | 게임 턴 홀수 | ∅ | ally_field_unit_1 | apply_status | status=자연의주술 | n_turns:1 | high | 해제시 유닛 파괴 후 백필드 빈공간1에 요정의도시 생성; 재작업1210(Opus)
  - r2 | 게임 턴이 홀수면, 아군 필드 유닛 1,2에게 자연의주술 상태 1턴간 부여 | activated | 게임 턴 홀수 | ∅ | ally_field_unit_2 | apply_status | status=자연의주술 | n_turns:1 | high | 재작업1210(Opus)
  - r3 | 게임 턴이 짝수면 적군 필드 유닛 1,2에게 자연의주술 상태 2턴간 부여 | activated | 게임 턴 짝수 | ∅ | enemy_field_unit_1 | apply_status | status=자연의주술 | n_turns:2 | high | 재작업1210(Opus)
  - r4 | 게임 턴이 짝수면 적군 필드 유닛 1,2에게 자연의주술 상태 2턴간 부여 | activated | 게임 턴 짝수 | ∅ | enemy_field_unit_2 | apply_status | status=자연의주술 | n_turns:2 | high | 재작업1210(Opus)

### X05082 | 숲의집행 | 마법 | 카드 1장
- 효과문: 적 필드 유닛 중 상태 보유 유닛 / 상태를 모두 제거하고 각각 제거 / 된 상태 수만큼 유지턴을 지니는 / 중급중독 상태 부여.
- 능력_규칙설명: ★ 중급중독 상태 : HP-3.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 상태 보유 유닛 상태를 모두 제거 | activated | 적 필드 상태 보유 유닛 | ∅ | all_enemies | remove_status | status=전부 | instant | high | 재작업1210(Opus)
  - r2 | 제거된 상태 수만큼 유지턴을 지니는 중급중독 상태 부여 | activated | ∅ | ∅ | all_enemies | apply_status | status=중급중독(HP-3);turns=제거된 상태 수 | variable_turns | high | 재작업1210(Opus)
