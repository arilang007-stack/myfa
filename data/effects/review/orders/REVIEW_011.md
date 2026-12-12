# REVIEW_011 — 효과 21개 재검수 (X01288 ~ X01308, 종류: 인첸트)

이 작업은 **이미 만들어진 효과 표를 원문과 다시 대조해 틀린 곳을 찾는 일**이다. 새로 분류하는 일이 아니다. 이전 맥락은 없다고 생각하고 아래 순서를 **번호대로** 따른다.

## 순서
1. **`data/effects/review/REVIEW_RULES.md`를 끝까지 읽는다.** 판정 기준·오류 유형·출력 형식이 거기 있다. (읽지 않고 시작하면 결과를 쓸 수 없다.)
2. **`data/effects/orders/LITE_RULES.md`를 끝까지 읽는다.** 허용 값(trigger/target/operation/duration)과 확정 규칙이 거기 있다.
3. 이 파일 아래의 ID 블록을 **위에서부터 하나씩** 읽는다. 블록마다 REVIEW_RULES 3장의 순서(원문 조각 나누기 → 조각마다 대응 줄 찾기 → 줄 점검 → 판정)를 **실제로 수행**한다. 코드·키워드 검색으로 자동 판정하지 않는다.
4. ID마다 판정 한 줄을 `data/effects/review/results/REVIEW_011_verdict.csv`에 쓴다 (OK / FIX / ASK).
5. FIX인 ID는 **그 ID의 줄 전체를 고친 버전**으로 `data/effects/review/results/REVIEW_011_fixrows.csv`에 쓴다 (12열 표준 형식, REVIEW_RULES 6장).
6. 제출 전에 REVIEW_RULES 8장의 자체 점검을 한다.
7. `data/effects/PROGRESS.md` 맨 아래에 한 줄 추가하고, 작업 브랜치 `chatgpt-workspace`에만 저장한다(`main`은 읽기 전용). 그다음 **멈추고** 보고한다. 다음 주문서는 사용자가 지시할 때만 시작한다.

- 결과 파일 1: `data/effects/review/results/REVIEW_011_verdict.csv`
- 결과 파일 2: `data/effects/review/results/REVIEW_011_fixrows.csv` (FIX가 하나도 없으면 헤더만 있는 파일)
- 보고 형식(한 줄): `REVIEW_011 완료. ID 21/21, OK a / FIX b / ASK c, 불확실: X0….`
- 이 파일에 있는 ID만 다룬다. 다른 ID·다른 파일의 내용을 가져와 섞지 않는다.

## 줄 표기법
현재 줄은 `r번호 | source_span | trigger | condition | cost | target | operation | value | duration | confidence | note` 순서다. `∅`는 빈칸이다. 원문의 `/`는 카드 위 줄바꿈 자리이므로 문장을 이어서 읽는다.

---

### X01288 | 마그마브릿지 | 인첸트 | 카드 1장
- 효과문: 아군 백필드 지형 수가 9 이하면 / 다음턴 생성 불소울 1 증가. / 아군 백필드 지형 수가 10이면 / 다음턴 생성 불소울 2 증가 후 / 인첸트 유지턴이 3 이상이면 인첸 / 트 유지턴을 1 감소시킨다.
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 아군 백필드 지형 수가 9 이하면 | on_enchant | 아군 백필드 지형 ≤9 | ∅ | own_player | generate_soul | fire_soul=+1;when=다음턴 | n_turns:1 | high | 인첸트1210(Opus)
  - r2 | 아군 백필드 지형 수가 10이면 | on_enchant | 아군 백필드 지형 10 | ∅ | own_player | generate_soul | fire_soul=+2;when=다음턴 | n_turns:1 | high | 인첸트1210(Opus)
  - r3 | 인첸트 유지턴이 3 이상이면 인첸트 유지턴을 1 감소 | on_enchant | 지형 10; 유지턴 ≥3 | ∅ | slot_enchant | modify_enchant_duration | turns=-1;which=자신 | instant | high | 인첸트1210(Opus)

### X01289 | 코랄그레이브 | 인첸트 | 카드 1장
- 효과문: 아군 백필드 지형 수가 9 이하면 / 다음턴 생성 물소울 1 증가. / 아군 백필드 지형 수가 10이면 / 다음턴 생성 물소울 2 증가 후 / 인첸트 유지턴이 3 이상이면 인첸 / 트 유지턴을 1 감소시킨다.
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 아군 백필드 지형 수가 9 이하면 | on_enchant | 아군 백필드 지형 ≤9 | ∅ | own_player | generate_soul | water_soul=+1;when=다음턴 | n_turns:1 | high | 인첸트1210(Opus)
  - r2 | 아군 백필드 지형 수가 10이면 | on_enchant | 아군 백필드 지형 10 | ∅ | own_player | generate_soul | water_soul=+2;when=다음턴 | n_turns:1 | high | 인첸트1210(Opus)
  - r3 | 인첸트 유지턴이 3 이상이면 인첸트 유지턴을 1 감소 | on_enchant | 지형 10; 유지턴 ≥3 | ∅ | slot_enchant | modify_enchant_duration | turns=-1;which=자신 | instant | high | 인첸트1210(Opus)

### X01290 | 미스틱우즈 | 인첸트 | 카드 1장
- 효과문: 아군 백필드 지형 수가 9 이하면 / 다음턴 생성 숲소울 1 증가. / 아군 백필드 지형 수가 10이면 / 다음턴 생성 숲소울 2 증가 후 / 인첸트 유지턴이 3 이상이면 인첸 / 트 유지턴을 1 감소시킨다.
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 아군 백필드 지형 수가 9 이하면 | on_enchant | 아군 백필드 지형 ≤9 | ∅ | own_player | generate_soul | forest_soul=+1;when=다음턴 | n_turns:1 | high | 인첸트1210(Opus)
  - r2 | 아군 백필드 지형 수가 10이면 | on_enchant | 아군 백필드 지형 10 | ∅ | own_player | generate_soul | forest_soul=+2;when=다음턴 | n_turns:1 | high | 인첸트1210(Opus)
  - r3 | 인첸트 유지턴이 3 이상이면 인첸트 유지턴을 1 감소 | on_enchant | 지형 10; 유지턴 ≥3 | ∅ | slot_enchant | modify_enchant_duration | turns=-1;which=자신 | instant | high | 인첸트1210(Opus)

### X01291 | 고대의경기장 | 인첸트 | 카드 1장
- 효과문: 아군 백필드 지형 수가 9 이하면 / 다음턴 생성 금속소울 1 증가. / 아군 백필드 지형 수가 10이면 / 다음턴 생성 금속소울 2 증가 후 / 인첸트 유지턴이 3 이상이면 인첸 / 트 유지턴을 1 감소시킨다.
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 아군 백필드 지형 수가 9 이하면 | on_enchant | 아군 백필드 지형 ≤9 | ∅ | own_player | generate_soul | metal_soul=+1;when=다음턴 | n_turns:1 | high | 인첸트1210(Opus)
  - r2 | 아군 백필드 지형 수가 10이면 | on_enchant | 아군 백필드 지형 10 | ∅ | own_player | generate_soul | metal_soul=+2;when=다음턴 | n_turns:1 | high | 인첸트1210(Opus)
  - r3 | 인첸트 유지턴이 3 이상이면 인첸트 유지턴을 1 감소 | on_enchant | 지형 10; 유지턴 ≥3 | ∅ | slot_enchant | modify_enchant_duration | turns=-1;which=자신 | instant | high | 인첸트1210(Opus)

### X01292 | 모래의성 | 인첸트 | 카드 1장
- 효과문: 아군 백필드 지형 수가 9 이하면 / 다음턴 생성 대지소울 1 증가. / 아군 백필드 지형 수가 10이면 / 다음턴 생성 대지소울 2 증가 후 / 인첸트 유지턴이 3 이상이면 인첸 / 트 유지턴을 1 감소시킨다.
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 아군 백필드 지형 수가 9 이하면 | on_enchant | 아군 백필드 지형 ≤9 | ∅ | own_player | generate_soul | earth_soul=+1;when=다음턴 | n_turns:1 | high | 인첸트1210(Opus)
  - r2 | 아군 백필드 지형 수가 10이면 | on_enchant | 아군 백필드 지형 10 | ∅ | own_player | generate_soul | earth_soul=+2;when=다음턴 | n_turns:1 | high | 인첸트1210(Opus)
  - r3 | 인첸트 유지턴이 3 이상이면 인첸트 유지턴을 1 감소 | on_enchant | 지형 10; 유지턴 ≥3 | ∅ | slot_enchant | modify_enchant_duration | turns=-1;which=자신 | instant | high | 인첸트1210(Opus)

### X01293 | 궁정회랑 | 인첸트 | 카드 1장
- 효과문: 아군 백필드 지형 수가 9 이하면 / 다음턴 생성 빛소울 1 증가. / 아군 백필드 지형 수가 10이면 / 다음턴 생성 빛소울 2 증가 후 / 인첸트 유지턴이 3 이상이면 인첸 / 트 유지턴을 1 감소시킨다.
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 아군 백필드 지형 수가 9 이하면 | on_enchant | 아군 백필드 지형 ≤9 | ∅ | own_player | generate_soul | light_soul=+1;when=다음턴 | n_turns:1 | high | 인첸트1210(Opus)
  - r2 | 아군 백필드 지형 수가 10이면 | on_enchant | 아군 백필드 지형 10 | ∅ | own_player | generate_soul | light_soul=+2;when=다음턴 | n_turns:1 | high | 인첸트1210(Opus)
  - r3 | 인첸트 유지턴이 3 이상이면 인첸트 유지턴을 1 감소 | on_enchant | 지형 10; 유지턴 ≥3 | ∅ | slot_enchant | modify_enchant_duration | turns=-1;which=자신 | instant | high | 인첸트1210(Opus)

### X01294 | 불길한구름 | 인첸트 | 카드 1장
- 효과문: 슬롯카드가 일반공격 유닛이나 일 / 반공격 타입 카드면, 슬롯카드 레 / 벨 +1이상 +3이하인 레벨의 적 필 / 드 유닛 1에게 적 핸드 카드 수+ / 인첸트 유지턴 수만큼 HP 데미지. / ※ 0턴 발동시 적 생성 무소울이 / 아군 이상이면 적 백필드 LP=0, / 무소울 1이상 생성 지형 1 파괴.
- 능력_규칙설명: ※ 카드타입은 카드상점 고급검색 또는 ::기타:: 에서 [기타타입]으로 검색하실 수 있습니다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 적 핸드 카드 수+인첸트 유지턴 수만큼 HP 데미지 | on_enchant | 슬롯 일반공격 유닛·타입; 레벨이 슬롯+1~+3인 적 유닛1 | ∅ | enemy_field_unit_1 | deal_damage | hp=적 핸드 수+유지턴 | instant | high | 인첸트1210(Opus)
  - r2 | 0턴 발동시 적 생성 무소울이아군 이상이면 적 백필드 LP=0 | on_enchant_expire | 적 생성 무소울 ≥ 아군 | ∅ | enemy_player | modify_lp | lp=0 | instant | high | 사용자확인: 적 플레이어의 랜드포인트(LP)를 0으로 강제 초기화; 인첸트1210(Opus)
  - r3 | 무소울 1이상 생성 지형 1 파괴 | on_enchant_expire | ∅ | ∅ | enemy_backfield_terrain | destroy | pick=무소울 1 이상 생성 지형, 백필드 앞에서부터 첫 장 | instant | high | 사용자확인: 백필드 앞에서부터 첫 장; 인첸트1210(Opus)

### X01295 | 불새의둥지 | 인첸트 | 카드 1장
- 효과문: 슬롯 카드가 화염광분 타입 카드 / 거나 화염/광분공격 유닛이면 공 / 격턴시 아군필드 맨뒤에 "유니차 / 르"1을 소환하고 방어턴시 적 필 / 드 유닛 1,2 AP/HP를 2씩 감소. / ※ 0턴 발동시 적 생성 무소울이 / 아군 이상이면 적 백필드 LP=0, / 무소울 1이상 생성 지형 1 파괴.
- 능력_규칙설명: ▶ 유니차르 : ●, 화염공격, 1 +C1 / 0 / 4 -C1 / ※ 카드타입은 카드상점 고급검색 또는 ::기타:: 에서 [기타타입]으로 검색하실 수 있습니다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 공격턴시 아군필드 맨뒤에 "유니차르"1을 소환 | on_enchant | 슬롯 화염광분 타입·공격; 공격턴 | ∅ | last_ally_field_unit | create_card | card=유니차르 | instant | high | 인첸트1210(Opus)
  - r2 | 방어턴시 적 필드 유닛 1,2 APHP를 2씩 감소 | on_enchant | 방어턴 | ∅ | enemy_field_unit_1 | modify_stats | ap=-2;hp=-2 | n_turns:1 | high | 인첸트1210(Opus)
  - r3 | 방어턴시 적 필드 유닛 1,2 APHP를 2씩 감소 | on_enchant | 방어턴 | ∅ | enemy_field_unit_2 | modify_stats | ap=-2;hp=-2 | n_turns:1 | high | 인첸트1210(Opus)
  - r4 | 0턴 발동시 적 생성 무소울이아군 이상이면 적 백필드 LP=0 | on_enchant_expire | 적 생성 무소울 ≥ 아군 | ∅ | enemy_player | modify_lp | lp=0 | instant | high | 사용자확인: 적 플레이어의 랜드포인트(LP)를 0으로 강제 초기화; 인첸트1210(Opus)
  - r5 | 무소울 1이상 생성 지형 1 파괴 | on_enchant_expire | ∅ | ∅ | enemy_backfield_terrain | destroy | pick=무소울 1 이상 생성 지형, 백필드 앞에서부터 첫 장 | instant | high | 사용자확인: 백필드 앞에서부터 첫 장; 인첸트1210(Opus)

### X01296 | 거울의방 | 인첸트 | 카드 1장
- 효과문: 슬롯 카드가 물속성 마법 카드면 / 다음턴 아군 생성 무소울을 4 증 / 가시키고, 슬롯 카드가 "수정구의 / 힘"이면 추가로 아군 핸드 빈공간 / 에 "수정구의힘" 1을 생성한다. / ※ 0턴 발동시 적 생성 무소울이 / 아군 이상이면 적 백필드 LP=0, / 무소울 1이상 생성 지형 1 파괴.
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 다음턴 아군 생성 무소울을 4 증가 | on_enchant | 슬롯 물 마법 | ∅ | own_player | generate_soul | no_soul=+4;when=다음턴 | n_turns:1 | high | 인첸트1210(Opus)
  - r2 | 아군 핸드 빈공간에 "수정구의힘" 1을 생성 | on_enchant | 슬롯이 수정구의힘 | ∅ | ally_hand_all | create_card | card=수정구의힘;count=1 | instant | high | 인첸트1210(Opus)
  - r3 | 0턴 발동시 적 생성 무소울이아군 이상이면 적 백필드 LP=0 | on_enchant_expire | 적 생성 무소울 ≥ 아군 | ∅ | enemy_player | modify_lp | lp=0 | instant | high | 사용자확인: 적 플레이어의 랜드포인트(LP)를 0으로 강제 초기화; 인첸트1210(Opus)
  - r4 | 무소울 1이상 생성 지형 1 파괴 | on_enchant_expire | ∅ | ∅ | enemy_backfield_terrain | destroy | pick=무소울 1 이상 생성 지형, 백필드 앞에서부터 첫 장 | instant | high | 사용자확인: 백필드 앞에서부터 첫 장; 인첸트1210(Opus)

### X01297 | 코끼리서식지 | 인첸트 | 카드 1장
- 효과문: 슬롯유닛이 야수면 적 필드유닛1 / 의 AP/HP를 인첸트유지턴x2만 / 큼 감소시키고 슬롯유닛이 애니멀 / 종족이면 추가로 적 필드유닛2의 / AP/HP를 인첸트유지턴만큼 감소. / ※ 0턴 발동시 적 생성 무소울이 / 아군 이상이면 적 백필드 LP=0, / 무소울 1이상 생성 지형 1 파괴.
- 능력_규칙설명: ※ 애니멀 종족일 경우, 야수와 애니멀 종족 효과가 동시에 발동됩니다. / (장비능력일 경우에도 동일)
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 적 필드유닛1의 APHP를 인첸트유지턴x2만큼 감소 | on_enchant | 슬롯 야수 | ∅ | enemy_field_unit_1 | modify_stats | ap=-유지턴×2;hp=-유지턴×2 | n_turns:1 | high | 인첸트1210(Opus)
  - r2 | 적 필드유닛2의APHP를 인첸트유지턴만큼 감소 | on_enchant | 슬롯 애니멀 | ∅ | enemy_field_unit_2 | modify_stats | ap=-유지턴;hp=-유지턴 | n_turns:1 | high | 인첸트1210(Opus)
  - r3 | 0턴 발동시 적 생성 무소울이아군 이상이면 적 백필드 LP=0 | on_enchant_expire | 적 생성 무소울 ≥ 아군 | ∅ | enemy_player | modify_lp | lp=0 | instant | high | 사용자확인: 적 플레이어의 랜드포인트(LP)를 0으로 강제 초기화; 인첸트1210(Opus)
  - r4 | 무소울 1이상 생성 지형 1 파괴 | on_enchant_expire | ∅ | ∅ | enemy_backfield_terrain | destroy | pick=무소울 1 이상 생성 지형, 백필드 앞에서부터 첫 장 | instant | high | 사용자확인: 백필드 앞에서부터 첫 장; 인첸트1210(Opus)

### X01298 | 전투후의세알 | 인첸트 | 카드 1장
- 효과문: 슬롯카드가 유닛이면 아군 다음턴 / 생성 무소울을 인첸트유지턴만큼 / 증가시키고, 슬롯 유닛이 아이템 / 장착하였다면 장착아이템 AP/HP / 수치를 영구히 1 증가시킨다. / ※ 0턴 발동시 적 생성 무소울이 / 아군 이상이면 적 백필드 LP=0, / 무소울 1이상 생성 지형 1 파괴.
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 아군 다음턴생성 무소울을 인첸트유지턴만큼증가 | on_enchant | 슬롯 유닛 | ∅ | own_player | generate_soul | no_soul=+유지턴;when=다음턴 | n_turns:1 | high | 인첸트1210(Opus)
  - r2 | 장착아이템 APHP수치를 영구히 1 증가 | on_enchant | 아이템 장착 | ∅ | slot_unit | modify_stats | item_ap=+1;item_hp=+1 | permanent | high | 인첸트1210(Opus)
  - r3 | 0턴 발동시 적 생성 무소울이아군 이상이면 적 백필드 LP=0 | on_enchant_expire | 적 생성 무소울 ≥ 아군 | ∅ | enemy_player | modify_lp | lp=0 | instant | high | 사용자확인: 적 플레이어의 랜드포인트(LP)를 0으로 강제 초기화; 인첸트1210(Opus)
  - r4 | 무소울 1이상 생성 지형 1 파괴 | on_enchant_expire | ∅ | ∅ | enemy_backfield_terrain | destroy | pick=무소울 1 이상 생성 지형, 백필드 앞에서부터 첫 장 | instant | high | 사용자확인: 백필드 앞에서부터 첫 장; 인첸트1210(Opus)

### X01299 | 고대유적 | 인첸트 | 카드 1장
- 효과문: 슬롯 카드가 대지속성 마법카드면 / 아군 필드 대지속성 유닛 전체의 / AP/HP를 슬롯 대지속성 마법 레 / 벨 절반(올림)만큼 증가시킨다. / ※ 0턴 발동시 적 생성 무소울이 / 아군 이상이면 적 백필드 LP=0.
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 아군 필드 대지속성 유닛 전체의APHP를 슬롯 대지속성 마법 레벨 절반(올림)만큼 증가 | on_enchant | 슬롯 대지 마법 | ∅ | all_allies | modify_stats | ap=+ceil(레벨/2);hp=+같음;scope=대지 | n_turns:1 | high | 인첸트1210(Opus)
  - r2 | 0턴 발동시 적 생성 무소울이아군 이상이면 적 백필드 LP=0 | on_enchant_expire | 적 생성 무소울 ≥ 아군 | ∅ | enemy_player | modify_lp | lp=0 | instant | high | 사용자확인: 적 플레이어의 랜드포인트(LP)를 0으로 강제 초기화; 인첸트1210(Opus)

### X01300 | 작은신의도시 | 인첸트 | 카드 1장
- 효과문: 슬롯 유닛이 마르헬라 소속이면, / 적 핸드 카드 1을 "연금술의잔해" / 아이템으로 교체하고, 적 핸드 카 / 드 1이 "연금술의잔해"면 적의 다 / 음턴 생성 무소울을 1 감소시킨다. / ※ 0턴 발동시 적 생성 무소울이 / 아군 이상이면 적 백필드 LP=0, / 무소울 1이상 생성 지형 1 파괴.
- 능력_규칙설명: ▶ 연금술의잔해 : ○, +1 / -1 / +1
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 적 핸드 카드 1을 "연금술의잔해"아이템으로 교체 | on_enchant | 슬롯 마르헬라 | ∅ | enemy_hand_card_one | transform_card | card=연금술의잔해 | instant | high | 인첸트1210(Opus)
  - r2 | 적의 다음턴 생성 무소울을 1 감소 | on_enchant | 적 핸드 카드1이 이미 연금술의잔해 | ∅ | enemy_player | remove_soul | no_soul=-1;when=다음턴 | n_turns:1 | high | 인첸트1210(Opus)
  - r3 | 0턴 발동시 적 생성 무소울이아군 이상이면 적 백필드 LP=0 | on_enchant_expire | 적 생성 무소울 ≥ 아군 | ∅ | enemy_player | modify_lp | lp=0 | instant | high | 사용자확인: 적 플레이어의 랜드포인트(LP)를 0으로 강제 초기화; 인첸트1210(Opus)
  - r4 | 무소울 1이상 생성 지형 1 파괴 | on_enchant_expire | ∅ | ∅ | enemy_backfield_terrain | destroy | pick=무소울 1 이상 생성 지형, 백필드 앞에서부터 첫 장 | instant | high | 사용자확인: 백필드 앞에서부터 첫 장; 인첸트1210(Opus)

### X01301 | 초원 | 인첸트 | 카드 1장
- 효과문: 슬롯카드 무속성이면 아군핸드 지 / 형제외한 유소울있는 카드 1,2의 / 유소울을 NCS로 변경하고, 대상 / 이 없으면 아군 필드 유닛 1에게 / 소울체인지/기선제압 영구 부여. / ※ 0턴 발동시 적 생성 무소울이 / 아군 이상이면 적 백필드 LP=0, / 무소울 1이상 생성 지형 1 파괴.
- 능력_규칙설명: 소울체인지 / AP 1 이상 공격시, 아군핸드 카드1 유소울을 NCS로 변경. / 기선제압 / 적군이 아군보다 이하 레벨일 경우 데미지를 1 덜 받는다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 아군핸드 지형제외한 유소울있는 카드 1,2의유소울을 NCS로 변경 | on_enchant | 슬롯 무속성 | ∅ | ally_hand_all | convert_soul | to=NCS;pick=유소울 있는 비지형 핸드 1,2 | permanent | high | 인첸트1210(Opus)
  - r2 | 아군 필드 유닛 1에게소울체인지기선제압 영구 부여 | on_enchant | 대상 없을 때 | ∅ | ally_field_unit_1 | grant_skill | skill=소울체인지,기선제압 | permanent | high | 인첸트1210(Opus)
  - r3 | 0턴 발동시 적 생성 무소울이아군 이상이면 적 백필드 LP=0 | on_enchant_expire | 적 생성 무소울 ≥ 아군 | ∅ | enemy_player | modify_lp | lp=0 | instant | high | 사용자확인: 적 플레이어의 랜드포인트(LP)를 0으로 강제 초기화; 인첸트1210(Opus)
  - r4 | 무소울 1이상 생성 지형 1 파괴 | on_enchant_expire | ∅ | ∅ | enemy_backfield_terrain | destroy | pick=무소울 1 이상 생성 지형, 백필드 앞에서부터 첫 장 | instant | high | 사용자확인: 백필드 앞에서부터 첫 장; 인첸트1210(Opus)

### X01302 | 정제의신전 | 인첸트 | 카드 1장
- 효과문: 슬롯카드가 유닛이면 아군 백필드 / "고대지하신전" 수 만큼 공체를 / 증가 시킨다. / ※ 유지턴 0턴에 발동시, 아군 다 / 음턴 생성 무소울을 아군 백필드 / "고대지하신전" 수만큼 증가.
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 수 만큼 공체를증가 | on_enchant | 슬롯 카드가 유닛 | ∅ | slot_unit | modify_stats | ap=+아군 고대지하신전 수;hp=+같음 | n_turns:1 | high | 인첸트1210(Opus)
  - r2 | 아군 다음턴 생성 무소울을 아군 백필드 | on_enchant_expire | ∅ | ∅ | own_player | generate_soul | no_soul=+아군 고대지하신전 수;when=다음턴 | n_turns:1 | high | 인첸트1210(Opus)

### X01303 | 정령계발견 | 인첸트 | 카드 1장
- 효과문: 슬롯카드가 유닛이면 아군 백필드 / "불꽃의흔적" 수 만큼 공체를 / 증가 시킨다. / ※ 유지턴 0턴에 발동시, 아군 다 / 음턴 생성 무소울을 아군 백필드 / "불꽃의흔적" 수만큼 증가.
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 수 만큼 공체를증가 | on_enchant | 슬롯 카드가 유닛 | ∅ | slot_unit | modify_stats | ap=+아군 불꽃의흔적 수;hp=+같음 | n_turns:1 | high | 인첸트1210(Opus)
  - r2 | 아군 다음턴 생성 무소울을 아군 백필드 | on_enchant_expire | ∅ | ∅ | own_player | generate_soul | no_soul=+아군 불꽃의흔적 수;when=다음턴 | n_turns:1 | high | 인첸트1210(Opus)

### X01304 | 맞이하는호수 | 인첸트 | 카드 1장
- 효과문: 슬롯카드가 유닛이면 아군 백필드 / "마주하는바다" 수 만큼 공체를 / 증가 시킨다. / ※ 유지턴 0턴에 발동시, 아군 다 / 음턴 생성 무소울을 아군 백필드 / "마주하는바다" 수만큼 증가.
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 수 만큼 공체를증가 | on_enchant | 슬롯 카드가 유닛 | ∅ | slot_unit | modify_stats | ap=+아군 마주하는바다 수;hp=+같음 | n_turns:1 | high | 인첸트1210(Opus)
  - r2 | 아군 다음턴 생성 무소울을 아군 백필드 | on_enchant_expire | ∅ | ∅ | own_player | generate_soul | no_soul=+아군 마주하는바다 수;when=다음턴 | n_turns:1 | high | 인첸트1210(Opus)

### X01305 | 고대숲의통로 | 인첸트 | 카드 1장
- 효과문: 슬롯카드가 유닛이면 아군 백필드 / "절벽나무다리" 수 만큼 공체를 / 증가 시킨다. / ※ 유지턴 0턴에 발동시, 아군 다 / 음턴 생성 무소울을 아군 백필드 / "절벽나무다리" 수만큼 증가.
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 수 만큼 공체를증가 | on_enchant | 슬롯 카드가 유닛 | ∅ | slot_unit | modify_stats | ap=+아군 절벽나무다리 수;hp=+같음 | n_turns:1 | high | 인첸트1210(Opus)
  - r2 | 아군 다음턴 생성 무소울을 아군 백필드 | on_enchant_expire | ∅ | ∅ | own_player | generate_soul | no_soul=+아군 절벽나무다리 수;when=다음턴 | n_turns:1 | high | 인첸트1210(Opus)

### X01306 | 마력주조틀 | 인첸트 | 카드 1장
- 효과문: 슬롯카드가 유닛이면 아군 백필드 / "마력용광로" 수 만큼 공체를 / 증가 시킨다. / ※ 유지턴 0턴에 발동시, 아군 다 / 음턴 생성 무소울을 아군 백필드 / "마력용광로" 수만큼 증가.
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 수 만큼 공체를증가 | on_enchant | 슬롯 카드가 유닛 | ∅ | slot_unit | modify_stats | ap=+아군 마력용광로 수;hp=+같음 | n_turns:1 | high | 인첸트1210(Opus)
  - r2 | 아군 다음턴 생성 무소울을 아군 백필드 | on_enchant_expire | ∅ | ∅ | own_player | generate_soul | no_soul=+아군 마력용광로 수;when=다음턴 | n_turns:1 | high | 인첸트1210(Opus)

### X01307 | 황금시대광맥 | 인첸트 | 카드 1장
- 효과문: 슬롯카드가 유닛이면 아군 백필드 / "가라앉은대지" 수 만큼 공체를 / 증가 시킨다. / ※ 유지턴 0턴에 발동시, 아군 다 / 음턴 생성 무소울을 아군 백필드 / "가라앉은대지" 수만큼 증가.
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 수 만큼 공체를증가 | on_enchant | 슬롯 카드가 유닛 | ∅ | slot_unit | modify_stats | ap=+아군 가라앉은대지 수;hp=+같음 | n_turns:1 | high | 인첸트1210(Opus)
  - r2 | 아군 다음턴 생성 무소울을 아군 백필드 | on_enchant_expire | ∅ | ∅ | own_player | generate_soul | no_soul=+아군 가라앉은대지 수;when=다음턴 | n_turns:1 | high | 인첸트1210(Opus)

### X01308 | 엔젤스태츄 | 인첸트 | 카드 1장
- 효과문: 슬롯카드가 유닛이면 아군 백필드 / "인도하는빛" 수 만큼 공체를 / 증가 시킨다. / ※ 유지턴 0턴에 발동시, 아군 다 / 음턴 생성 무소울을 아군 백필드 / "인도하는빛" 수만큼 증가.
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 수 만큼 공체를증가 | on_enchant | 슬롯 카드가 유닛 | ∅ | slot_unit | modify_stats | ap=+아군 인도하는빛 수;hp=+같음 | n_turns:1 | high | 인첸트1210(Opus)
  - r2 | 아군 다음턴 생성 무소울을 아군 백필드 | on_enchant_expire | ∅ | ∅ | own_player | generate_soul | no_soul=+아군 인도하는빛 수;when=다음턴 | n_turns:1 | high | 인첸트1210(Opus)
