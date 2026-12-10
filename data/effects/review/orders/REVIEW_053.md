# REVIEW_053 — 효과 23개 재검수 (X05996 ~ X06192, 종류: 마법)

이 작업은 **이미 만들어진 효과 표를 원문과 다시 대조해 틀린 곳을 찾는 일**이다. 새로 분류하는 일이 아니다. 이전 맥락은 없다고 생각하고 아래 순서를 **번호대로** 따른다.

## 순서
1. **`data/effects/review/REVIEW_RULES.md`를 끝까지 읽는다.** 판정 기준·오류 유형·출력 형식이 거기 있다. (읽지 않고 시작하면 결과를 쓸 수 없다.)
2. **`data/effects/orders/LITE_RULES.md`를 끝까지 읽는다.** 허용 값(trigger/target/operation/duration)과 확정 규칙이 거기 있다.
3. 이 파일 아래의 ID 블록을 **위에서부터 하나씩** 읽는다. 블록마다 REVIEW_RULES 3장의 순서(원문 조각 나누기 → 조각마다 대응 줄 찾기 → 줄 점검 → 판정)를 **실제로 수행**한다. 코드·키워드 검색으로 자동 판정하지 않는다.
4. ID마다 판정 한 줄을 `data/effects/review/results/REVIEW_053_verdict.csv`에 쓴다 (OK / FIX / ASK).
5. FIX인 ID는 **그 ID의 줄 전체를 고친 버전**으로 `data/effects/review/results/REVIEW_053_fixrows.csv`에 쓴다 (12열 표준 형식, REVIEW_RULES 6장).
6. 제출 전에 REVIEW_RULES 8장의 자체 점검을 한다.
7. `data/effects/PROGRESS.md` 맨 아래에 한 줄 추가하고, 작업 브랜치 `chatgpt-workspace`에만 저장한다(`main`은 읽기 전용). 그다음 **멈추고** 보고한다. 다음 주문서는 사용자가 지시할 때만 시작한다.

- 결과 파일 1: `data/effects/review/results/REVIEW_053_verdict.csv`
- 결과 파일 2: `data/effects/review/results/REVIEW_053_fixrows.csv` (FIX가 하나도 없으면 헤더만 있는 파일)
- 보고 형식(한 줄): `REVIEW_053 완료. ID 23/23, OK a / FIX b / ASK c, 불확실: X0….`
- 이 파일에 있는 ID만 다룬다. 다른 ID·다른 파일의 내용을 가져와 섞지 않는다.

## 줄 표기법
현재 줄은 `r번호 | source_span | trigger | condition | cost | target | operation | value | duration | confidence | note` 순서다. `∅`는 빈칸이다. 원문의 `/`는 카드 위 줄바꿈 자리이므로 문장을 이어서 읽는다.

---

### X05996 | 야성 | 마법 | 카드 1장
- 효과문: 아군 백필드에서 생성하는 유소울 / 이 모두 숲속성일때, 적 필드 장 / 비/마법/만능 능력 유닛 전체에게 / 각각 물리 6데미지를 주고,적필드 / 야수 능력을 가진 유닛 전체에게 / 물리 2데미지를 준다.
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 적 필드 장비/마법/만능 능력 유닛 전체에게 각각 물리 6데미지 | activated | 아군 백필드 생성 유소울이 모두 숲속성; 대상은 장비/마법/만능 능력 유닛 | ∅ | all_enemies | deal_damage | 물리 HP 데미지 6 | instant | high | ∅
  - r2 | 적 필드 장 / 비/마법/만능 능력 유닛 전체에게 | activated | 아군 백필드 생성 유소울이 모두 숲속성; 대상은 야수 능력 유닛 | ∅ | all_enemies | deal_damage | 물리 HP 데미지 2 | instant | high | ∅

### X06024 | 성지순례 | 마법 | 카드 1장
- 효과문: 아군 필드 유닛이 모두 엘프 종족 / 이면 발동. 아군 핸드 또는 소각 / 장에 "엘프의고향" 존재시 아군 / 필드 유닛 전체에게 엘븐송 상태 / 를 3턴간 부여하고, 아군 핸드 또 / 는 소각장에 "이방인포획" 존재시 / 적 필드 유닛 전체에게 엘븐송 상 / 태를 3턴간 부여한다.
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 아군 필드 유닛 전체에게 엘븐송 상태를 3턴간 부여 | activated | 아군 필드 유닛이 모두 엘프 종족; 아군 핸드 또는 소각장에 엘프의고향 존재 | ∅ | all_allies | apply_status | 엘븐송 | n_turns:3 | high | ∅
  - r2 | 적 필드 유닛 전체에게 엘븐송 상태를 3턴간 부여 | activated | 아군 필드 유닛이 모두 엘프 종족; 아군 핸드 또는 소각장에 이방인포획 존재 | ∅ | all_enemies | apply_status | 엘븐송 | n_turns:3 | high | ∅

### X06062 | 글로우그로잉 | 마법 | 카드 1장
- 효과문: 아군 필드 HP가 7이하이고 아이 / 템을 장착한 아티팩트 종족 유닛1 / 에게 거대화 상태를 3턴간 부여.
- 능력_규칙설명: ★ 거대화 상태 : 레벨+3, AP×2, HP×2
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 아티팩트 종족 유닛1에게 거대화 상태를 3턴간 부여 | activated | 아군 필드 HP≤7; 대상 아티팩트 종족 유닛1이 아이템 장착 | ∅ | ally_field_unit_1 | apply_status | 거대화 | n_turns:3 | high | ∅

### X06077 | 고대의기억 | 마법 | 카드 1장
- 효과문: 적 필드 유닛 전체의 기술을 영구 / 히 일반공격기술로 변경시키고, / 변경된 유닛 전체 HP 1 감소.
- 능력_규칙설명: 마일리지상점이동
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 적 필드 유닛 전체의 기술을 영구히 일반공격기술로 변경 | activated | ∅ | ∅ | all_enemies | replace_skill | 모든 기술→일반공격기술 | permanent | high | ∅
  - r2 | 변경된 유닛 전체 HP 1 감소 | activated | ∅ | ∅ | all_enemies | modify_stats | HP-1 | n_turns:1 | high | ∅

### X06095 | 라이즈업 | 마법 | 카드 1장
- 효과문: 아군 필드 연합국 소속 유닛 1, 2 / 에게 "라이즈업" 상태를 2턴간 추 / 가로 부여한다.
- 능력_규칙설명: ★ 라이즈업 상태 : 라이즈업 공격기술을 추가 부여한다(방어기술 유지). / ★ 라이즈업 : AP 1이상 공격시, 적군 행동 가능한 다음 유닛 1의 AP, HP는 2감소하고, 아군 행동 가능한 다음 유닛 1의 AP, HP는 2 증가한다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 아군 필드 연합국 소속 유닛 1, 2 / 에게 "라이즈업" 상태를 2턴간 추 | activated | ∅ | ∅ | ally_field_unit_1 | apply_status | 라이즈업 | n_turns:2 | high | ∅
  - r2 | 추 / 가로 | activated | ∅ | ∅ | ally_field_unit_2 | apply_status | 라이즈업 | n_turns:2 | high | ∅

### X06099 | 드래곤브레스 | 마법 | 카드 1장
- 효과문: 아군 핸드 / 필드 유닛이 모두 드 / 래곤 종족이면, 적 필드 유닛에게 / 순서대로 4, 3, 2 HP 데미지. / ※ 발동후 아군 핸드 드래곤 종족 / 유닛 1의 AP/HP 영구히 1 증가
- 능력_규칙설명: ▶ 아군 필드 유닛 1이상 필요
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 종족이면, 적 필드 유닛에게 / 순서대로 4, 3, 2 HP 데미지 | activated | 아군 핸드/필드 유닛이 모두 드래곤 종족 | ∅ | enemy_field_unit_1 | deal_damage | HP 4 | instant | high | ∅
  - r2 | HP 영구히 | activated | 아군 핸드/필드 유닛이 모두 드래곤 종족 | ∅ | enemy_field_unit_2 | deal_damage | HP 3 | instant | high | ∅
  - r3 | HP 영구히 1 | activated | 아군 핸드/필드 유닛이 모두 드래곤 종족 | ∅ | enemy_field_unit_3 | deal_damage | HP 2 | instant | high | ∅
  - r4 | 아군 핸드 드래곤 종족 유닛1의 AP/HP 영구히 1 증가 | activated | 발동후 | ∅ | ally_hand_unit_one | modify_stats | AP+1, HP+1 | permanent | high | ∅

### X06132 | 검은재의날개 | 마법 | 카드 1장
- 효과문: 아군 핸드 / 필드의 유닛이 모두 / 비슬로 소속이면, 적 필드 유닛 / 1,2,3에게 화염상태를 3턴간 부 / 여한 후 적 소각장 맨 위에 "용암 / 폭포" 카드를 1 생성시킨다.
- 능력_규칙설명: ▶ 아군 핸드 또는 필드에 비슐로 소속 유닛 1 이상 필요. / ★ 화염상태 : 유지턴 수 절반(올림)만큼 AP/DP/HP가 감소하고 상태해제시 해당 유닛의 AP/DP/HP를 절반(내림) 감소한다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 적 필드 유닛 / 1,2,3에게 화염상태를 3턴간 | activated | 아군 핸드/필드 유닛이 모두 비슬로 소속 | ∅ | enemy_field_unit_1 | apply_status | 화염 | n_turns:3 | high | ∅
  - r2 | 1 생성시킨다 | activated | 아군 핸드/필드 유닛이 모두 비슬로 소속 | ∅ | enemy_field_unit_2 | apply_status | 화염 | n_turns:3 | high | ∅
  - r3 | 카드를 1 | activated | 아군 핸드/필드 유닛이 모두 비슬로 소속 | ∅ | enemy_field_unit_3 | apply_status | 화염 | n_turns:3 | high | ∅
  - r4 | 3턴간 부 / 여한 후 적 소각장 맨 위에 | activated | 아군 핸드/필드 유닛이 모두 비슬로 소속 | ∅ | enemy_discard_pile | create_card | 용암폭포 1 | instant | high | ∅

### X06145 | 학살의마법 | 마법 | 카드 1장
- 효과문: 턴수가 13턴 미만이면 아군 소각 / 장에 "묘지"지형을 4장 생성하고 / 턴수가 13턴이면 아군 백필드에 " / 묘지" 지형을 최대 4장까지 소환, / 턴수가 13턴 초과면 아군 핸드 빈 / 공간에 묘지 지형을 최대 4장까지 / 생성한다.
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 아군 소각 / 장에 "묘지"지형을 4장 | activated | 턴 수<13 | ∅ | ally_discard_pile | create_card | 묘지 지형 4 | instant | high | ∅
  - r2 | 아군 소각 / 장에 "묘지"지형을 4장 생성하고 / 턴수가 13턴이면 아군 백필드에 " / 묘지 | activated | 턴 수=13 | ∅ | ally_backfield_terrain | create_card | 묘지 지형 최대4 | instant | high | ∅
  - r3 | 초과면 아군 핸드 빈 / 공간에 묘지 지형을 최대 | activated | 턴 수>13 | ∅ | ally_hand_all | create_card | 묘지 지형 최대4 | instant | high | ∅

### X06147 | 환상출현 | 마법 | 카드 1장
- 효과문: 적 핸드에 위치한 스페셜 등급 마 / 법 1을 아군 필드 다음 위치에 행 / 동가능으로 이동시킨다. / ※ 실패시 다음턴 생성 물소울을 / 1 증가시킨다.
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 적 핸드에 위치한 스페셜 등급 마 / 법 1을 아군 필드 다음 위치에 | activated | ∅ | ∅ | next_ally_field_unit | move_card | 적 핸드 스페셜 마법1→아군 필드 다음 위치; 행동가능 | instant | high | 다음 위치
  - r2 | 다음턴 생성 물소울을 1 증가 | activated | 실패시 | ∅ | own_player | generate_soul | 다음턴 생성 물소울+1 | instant | high | ∅

### X06153 | 래빗문어택 | 마법 | 카드 1장
- 효과문: 아군 필드 2레벨이상 유닛1을 "달 / 토끼"로 교체하고, 아군 적군 백 / 필드 지형 1을 "소원의달"로 교체
- 능력_규칙설명: 마일리지상점이동 / ★ 달토끼 : ●●, 달부수기 4+C1 / 0+C1 / 2-C1
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 아군 필드 2레벨이상 유닛1을 "달 / 토끼 | activated | 아군 필드 유닛 레벨≥2 | ∅ | ally_field_unit_1 | transform_card | 달토끼 | instant | high | ∅
  - r2 | 아군 적군 백 / 필드 지형 1 | activated | ∅ | ∅ | ally_backfield_terrain | transform_card | 소원의달 | instant | high | ∅
  - r3 | 지형 1을 "소원의달"로 교체 | activated | ∅ | ∅ | enemy_backfield_terrain | transform_card | 소원의달 | instant | high | ∅

### X06159 | 괴수의본거지 | 마법 | 카드 1장
- 효과문: 아군 핸드/필드 유닛이 모두 비스 / 트 종족이면 아군 필드 비스트 유 / 닛 1,2에게 중급광폭화 상태를 2 / 턴간 부여한다. / ※ 발동후 아군 핸드 "괴수포효" / 전체 레벨 1 감소.(최소 2레벨)
- 능력_규칙설명: ★ 중급광폭화 상태 : 상태가 부여된 유닛은 자신의 kill+2로 AP와 HP가 증가, 광분공격기술 부여. / ▶ 발동후 효과는 앞의 마법 효과가 발동하지 않아도 발동됨
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 아군 필드 비스트 유 / 닛 1,2에게 중급광폭화 | activated | 아군 핸드/필드 유닛이 모두 비스트 종족 | ∅ | ally_field_unit_1 | apply_status | 중급광폭화 | n_turns:2 | high | ∅
  - r2 | 1 감소 | activated | 아군 핸드/필드 유닛이 모두 비스트 종족 | ∅ | ally_field_unit_2 | apply_status | 중급광폭화 | n_turns:2 | high | ∅
  - r3 | 상태를 2 / 턴간 부여한다. / ※ 발동후 아군 핸드 "괴수포효" / 전체 레벨 1 감소 | activated | 발동후; 아군 핸드 괴수포효 | ∅ | ally_hand_all | modify_level | 괴수포효 전체 레벨-1; 최소2 | instant | high | ∅

### X06163 | 깊은물의연결 | 마법 | 카드 1장
- 효과문: 아군 핸드 또는 필드에 아스크긴 / 소속 유닛이 존재하면 아군 소각 / 장에 위치한 "아스크긴"유닛 1에 / 게 중급아스크긴 상태를 3턴간 부 / 여하여 아군 필드 맨뒤에 행동 가 / 능으로 이동시킨 후 아군 덱의 십 / 의자리가 2 이하면 아군 덱 맨 위 / 에 "라로이에디케"1을 생성한다.
- 능력_규칙설명: ★ 중급아스크긴 상태 : 상태 부여 유닛이 아스크긴 소속이면 아군 덱 십의자리 수+1만큼 AP/HP 증가 후 +코인 1 증가, 상태 부여 유닛이 아스크긴 소속이 아니면 아군 덱 십의자리 수+1만큼 AP/HP 감소 후 -코인 1 증가 / ★ 라로이에디케 : 소울트랜스, 6+2C2 / 1+C1 / 7+C1 (소환시 응축상태 3턴간 부여)
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | ★ 중급아스크긴 상태 : 상태 부여 유닛이 아스크긴 소속이면 아군 덱 십의자리 수 | activated | 아군 핸드 또는 필드 아스크긴 소속 유닛 존재 | ∅ | ally_discard_pile | apply_status | 중급아스크긴 | n_turns:3 | high | ∅
  - r2 | 아군 필드 맨뒤에 행동가능으로 이동 | activated | 아군 핸드 또는 필드 아스크긴 소속 유닛 존재 | ∅ | last_ally_field_unit | move_card | 아스크긴 유닛1→아군 필드 맨 뒤; 행동가능 | instant | high | ∅
  - r3 | 의자리가 2 이하면 아군 덱 맨 | activated | 아군 덱 십의자리≤2 | ∅ | game | create_card | 라로이에디케 1 | instant | high | 덱 맨 위

### X06166 | 삼키는모래 | 마법 | 카드 1장
- 효과문: 아군 소각장에 위치한 "모래지옥" / 마법 1을 삭제한 후 적 필드 유닛 / 1,2,3의 AP/DP/HP를 3 감소시키 / 고, 아군 필드 샌드 소속 유닛1의 / AP/DP/HP를 1 증가시킨다.
- 능력_규칙설명: ▶ 아군 소각장에 "모래지옥" 카드가 없으면 발동 안함.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 아군 소각장에 위치한 "모래지옥 | activated | ∅ | ∅ | ally_discard_pile | destroy | 모래지옥 마법1 | instant | high | ∅
  - r2 | 적 필드 유닛 / 1,2,3의 AP/DP/HP를 3 | activated | ∅ | ∅ | enemy_field_unit_1 | modify_stats | AP-3, DP-3, HP-3 | n_turns:1 | high | ∅
  - r3 | 1 증가시킨다 | activated | ∅ | ∅ | enemy_field_unit_2 | modify_stats | AP-3, DP-3, HP-3 | n_turns:1 | high | ∅
  - r4 | HP를 1 | activated | ∅ | ∅ | enemy_field_unit_3 | modify_stats | AP-3, DP-3, HP-3 | n_turns:1 | high | ∅
  - r5 | AP/DP/HP를 3 감소시키 / 고, 아군 필드 샌드 소속 유닛1의 / AP | activated | ∅ | ∅ | ally_field_unit_1 | modify_stats | AP+1, DP+1, HP+1 | n_turns:1 | high | ∅

### X06169 | 복수 | 마법 | 카드 1장
- 효과문: 적필드 세번째 유닛을 "데스애쉬" / 로 교체하고, 적 필드 유닛 수가 / 2이하면 아군 필드 맨 뒤에 "저 / 주의검"을 장착한 "뱀파이어헌터" / 카드를 소환한다.
- 능력_규칙설명: ★ 저주의검 : 저주공격, *9 / *0 / 0, +5%. / ★ 뱀파이어헌터 : ●●○○, 주문봉쇄 6+C2 / 1 / 3
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 적필드 세번째 유닛을 "데스애쉬" / 로 교체하고, 적 필드 | activated | ∅ | ∅ | enemy_field_unit_3 | transform_card | 데스애쉬 | instant | high | ∅
  - r2 | 교체하고, 적 필드 유닛 수가 / 2이하면 아군 필드 맨 뒤에 | activated | 적 필드 유닛 수≤2 | ∅ | last_ally_field_unit | create_card | 뱀파이어헌터; 저주의검 장착 | instant | high | 맨 뒤

### X06171 | 무너진유적 | 마법 | 카드 1장
- 효과문: 아군 백필드 지형 수가 적 백필드 / 지형 수 미만이면 적 보유 LP를 / 1 감소시키고 아군 보유 LP를 1 / 증가시킨다.
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 미만이면 적 보유 LP를 / 1 감소시키고 아군 보유 LP를 1 | activated | 아군 백필드 지형 수<적 백필드 지형 수 | ∅ | enemy_player | modify_lp | LP-1 | instant | high | ∅
  - r2 | 1 / 증가시킨다 | activated | 아군 백필드 지형 수<적 백필드 지형 수 | ∅ | own_player | modify_lp | LP+1 | instant | high | ∅

### X06174 | 영원의약속 | 마법 | 카드 1장
- 효과문: 아군 필드 유닛 1,2의 AP/HP를 / 영구히 1 증가시킨 후 광분공격기 / 술을 영구히 부여한다. / ※ 발동시 아군 필드 유닛 수가 1 / 이면 아군 필드 유닛 1의 AP/HP / 를 영구히 3 증가시킨 후 광분공 / 격기술을 영구히 부여한다.
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 아군 필드 유닛 1,2의 AP/HP를 영구히 1 증가시킨 후 | activated | 아군 필드 유닛 수≥2 | ∅ | ally_field_unit_1 | modify_stats | AP+1, HP+1 | permanent | high | ∅
  - r2 | 1 증가시킨 후 광분공격기술을 영구히 부여한다 | activated | 아군 필드 유닛 수≥2 | ∅ | ally_field_unit_1 | grant_skill | 광분공격 | permanent | high | ∅
  - r3 | 유닛1의 AP/HP를 영구히 3 증가시킨 후 | activated | 아군 필드 유닛 수=1 | ∅ | ally_field_unit_1 | modify_stats | AP+3, HP+3 | permanent | high | ∅
  - r4 | 3 증가시킨 후 광분공격기술을 영구히 부여한다 | activated | 아군 필드 유닛 수=1 | ∅ | ally_field_unit_1 | grant_skill | 광분공격 | permanent | high | ∅
  - r5 | 2의 AP/HP를 영구히 1 증가시킨 후 | activated | 아군 필드 유닛 수≥2 | ∅ | ally_field_unit_2 | modify_stats | AP+1, HP+1 | permanent | high | 두번째 대상
  - r6 | 광분공격기술을 영구히 부여한다 | activated | 아군 필드 유닛 수≥2 | ∅ | ally_field_unit_2 | grant_skill | 광분공격 | permanent | high | 두번째 대상

### X06177 | 파이어임팩트 | 마법 | 카드 1장
- 효과문: 아군 필드 불속성 유닛1의 레벨보 / 다 레벨이 낮은 적 필드 유닛에게 / 각각 방체 단계별 6 데미지를 준 / 후 아군 필드 불속성 유닛 1의 레 / 벨을 1로 변경한다.
- 능력_규칙설명: ▶ 무소울부터 감소합니다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 낮은 적 필드 유닛에게 / 각각 방체 단계별 6 데미지를 준 / 후 아군 | activated | 적 유닛 레벨<아군 불속성 유닛1 레벨 | ∅ | all_enemies | deal_damage | 방체 단계별 데미지 6 | instant | high | ∅
  - r2 | 아군 필드 불속성 유닛1의 레벨을 1로 변경 | activated | ∅ | ∅ | ally_field_unit_1 | modify_level | 레벨=1; 무소울부터 감소 | instant | high | ∅

### X06179 | 괴롭힘 | 마법 | 카드 1장
- 효과문: 아군 백필드 "동물의휴식처" 2 이 / 상 존재시, 적 필드 유닛 1,2,3에 / 게 "괴롭힘" 레벨+1만큼 각각 HP / 데미지. 적 유닛 1,2,3이 모두 / 파괴되지 않으면 "괴롭힘"을 아군 / 필드 맨 뒤에 행동불능 재생성.
- 능력_규칙설명: ▶ 유닛이 하나라도 파괴되면 재생성되지 않습니다. / ▶ 환상의구슬 장착은 에피소드 가겐츄언만 대상으로 합니다. / ★ 환상의구슬 : ●●●, +4 / ▼0 / +3
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +1만큼 각각 HP / 데미지. 적 | activated | 아군 백필드 동물의휴식처 2장 이상 | ∅ | enemy_field_unit_1 | deal_damage | HP 데미지=괴롭힘 레벨+1 | instant | high | ∅
  - r2 | 적 유닛 | activated | 아군 백필드 동물의휴식처 2장 이상 | ∅ | enemy_field_unit_2 | deal_damage | HP 데미지=괴롭힘 레벨+1 | instant | high | ∅
  - r3 | 적 유닛 1 | activated | 아군 백필드 동물의휴식처 2장 이상 | ∅ | enemy_field_unit_3 | deal_damage | HP 데미지=괴롭힘 레벨+1 | instant | high | ∅
  - r4 | 3이 모두 / 파괴되지 않으면 "괴롭힘"을 아군 / 필드 맨 뒤에 행동불능 재생성 | activated | 적 유닛1,2,3 모두 파괴되지 않음 | ∅ | last_ally_field_unit | create_card | 괴롭힘 1; 행동불능 | instant | high | 맨 뒤

### X06181 | 진실거울발견 | 마법 | 카드 1장
- 효과문: 적 핸드카드1과 아군 핸드카드1의 / 레벨 홀짝이 같으면 적 필드 최고 / HP인 유닛1을 "이오"로 교체하고 / 적 핸드카드1과 아군 핸드카드1의 / 레벨 홀짝이 다르면 아군 필드 다 / 음 위치에 "주피테르" 1을 소환.
- 능력_규칙설명: ★ 이오 : ●, 방어이용 2xC2 / 0-C1 / 3. / ★ 주피테르 : ●●, 2+3C1 / 0 / 2+3C1 / ▶ 레벨이 없는 지형은 짝수로 취급합니다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 같으면 적 필드 최고 / HP인 유닛1을 "이오"로 교체하고 / 적 | activated | 적 핸드 카드1과 아군 핸드 카드1 레벨 홀짝 동일 | ∅ | enemy_field_unit_1 | transform_card | 이오 | instant | high | ∅
  - r2 | 아군 필드 다 / 음 위치에 "주피테르" 1을 소환 | activated | 적 핸드 카드1과 아군 핸드 카드1 레벨 홀짝 다름 | ∅ | next_ally_field_unit | create_card | 주피테르 1 | instant | high | 다음 위치

### X06189 | 고양이심문 | 마법 | 카드 1장
- 효과문: 아군 필드 마법학교 소속 유닛1에 / 게 범인지목 기술을 영구 부여. / ※ 발동시 아군핸드에 "수사진행" / 또는 "연기연습"이 존재하면 해당 / 카드 1을 "탐정조수"로 교체한 후 / 적 필드 최고HP 유닛1의 HP를 1 / 로 변경하며 적 덱 맨위로 이동.
- 능력_규칙설명: ★ 범인지목 : AP 1 이상 공격시, 상대 유닛의 이름수가 레벨이상일 경우 소속을 마법학교로 바꾸어 아군 필드 빈공간에 행동불능으로 이동. / ★ 탐정조수 : ●●○○, 헌신방어 5-C3 / 4-C4 / 5-C2
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 아군 필드 마법학교 소속 유닛1에 / 게 범인지목 기술을 영구 부여. / ※ 발동시 아군핸드에 | activated | ∅ | ∅ | ally_field_unit_1 | grant_skill | 범인지목 | permanent | high | ∅
  - r2 | 부여. / ※ 발동시 아군핸드에 "수사진행" / 또는 "연기연습 | activated | 아군 핸드에 수사진행 또는 연기연습 존재 | ∅ | ally_hand_card_one | transform_card | 탐정조수 | instant | high | ∅
  - r3 | 후 / 적 필드 최고HP 유닛1의 HP를 | activated | 아군 핸드에 수사진행 또는 연기연습 존재 | ∅ | enemy_field_unit_1 | set_stats | HP=1 | instant | high | ∅
  - r4 | 로 변경하며 적 덱 맨위로 이동 | activated | 아군 핸드에 수사진행 또는 연기연습 존재 | ∅ | enemy_field_unit_1 | move_card | 적 덱 맨 위 | instant | high | ∅

### X06190 | 조커의공연 | 마법 | 카드 1장
- 효과문: 아군 백필드 생성 유소울이 모두 / 암흑이고 아군 남은 무소울 홀짝 / 과 적 핸드 유닛1 레벨의 홀짝이 / 다른 경우 아군 라이프를 2 증가. / ※ 실패시 아군 필드 맨 뒤에 "조 / 커의조롱"1을 행동불능으로 소환.
- 능력_규칙설명: 마일리지상점이동 / ★ 조커의조롱 : 아군적군 필드 유닛 전체의 코인기호가 반대가 된다. / ▶ 실패시 = 홀짝이 같거나 핸드 유닛이 없으면. / ▶ 마법 복사 불가 : 아군 핸드, 필드, 소각장에 동일한 카드가 존재하면 마법 발동하지 않음.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 아군 라이프를 2 증가 | activated | 아군 백필드 생성 유소울이 모두 암흑; 아군 남은 무소울 홀짝≠적 핸드 유닛1 레벨 홀짝; 적 핸드 유닛1 존재; 아군에 동일 마법 없음 | ∅ | own_player | modify_life | 라이프+2 | instant | high | ∅
  - r2 | 경우 아군 라이프를 2 증가. / ※ 실패시 아군 필드 맨 뒤에 | activated | 실패시(홀짝 동일 또는 적 핸드 유닛 없음); 아군에 동일 마법 없음 | ∅ | last_ally_field_unit | create_card | 조커의조롱 1; 행동불능 | instant | high | 맨 뒤

### X06191 | 고대의광기 | 마법 | 카드 1장
- 효과문: 아군 백필드 생성 유소울이 모두 / 불이고 아군 남은 무소울의 홀짝 / 과 적 핸드 유닛1 레벨의 홀짝이 / 다른 경우 아군 라이프를 2 증가. / ※ 실패시 아군 필드 맨 뒤에 "파 / 이어볼"1을 행동불능으로 소환.
- 능력_규칙설명: 마일리지상점이동 / ★ 파이어볼 : 적 1,2,3 HP-2 데미지. / ▶ 실패시 = 홀짝이 같거나 핸드 유닛이 없으면. / ▶ 마법 복사 불가 : 아군 핸드, 필드, 소각장에 동일한 카드가 존재하면 마법 발동하지 않음.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 아군 라이프를 2 증가 | activated | 아군 백필드 생성 유소울이 모두 불; 아군 남은 무소울 홀짝≠적 핸드 유닛1 레벨 홀짝; 적 핸드 유닛1 존재; 아군에 동일 마법 없음 | ∅ | own_player | modify_life | 라이프+2 | instant | high | ∅
  - r2 | 경우 아군 라이프를 2 증가. / ※ 실패시 아군 필드 맨 뒤에 | activated | 실패시(홀짝 동일 또는 적 핸드 유닛 없음); 아군에 동일 마법 없음 | ∅ | last_ally_field_unit | create_card | 파이어볼 1; 행동불능 | instant | high | 맨 뒤

### X06192 | 프로즌레이저 | 마법 | 카드 1장
- 효과문: 아군 백필드 생성 유소울이 모두 / 물이고 아군 남은 무소울의 홀짝 / 과 적 핸드 유닛1 레벨의 홀짝이 / 다른 경우 아군 라이프를 2 증가. / ※ 실패시 아군 필드 맨 뒤에 "프 / 로즌아머"1을 행동불능으로 소환.
- 능력_규칙설명: 마일리지상점이동 / ★ 프로즌아머 : 적 유닛 전체 DP에 - 기호를, HP에 ▼ 기호 부여. / ▶ 실패시 = 홀짝이 같거나 핸드 유닛이 없으면. / ▶ 마법 복사 불가 : 아군 핸드, 필드, 소각장에 동일한 카드가 존재하면 마법 발동하지 않음.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 아군 라이프를 2 증가 | activated | 아군 백필드 생성 유소울이 모두 물; 아군 남은 무소울 홀짝≠적 핸드 유닛1 레벨 홀짝; 적 핸드 유닛1 존재; 아군에 동일 마법 없음 | ∅ | own_player | modify_life | 라이프+2 | instant | high | ∅
  - r2 | 경우 아군 라이프를 2 증가. / ※ 실패시 아군 필드 맨 뒤에 | activated | 실패시(홀짝 동일 또는 적 핸드 유닛 없음); 아군에 동일 마법 없음 | ∅ | last_ally_field_unit | create_card | 프로즌아머 1; 행동불능 | instant | high | 맨 뒤
