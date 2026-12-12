# REVIEW_166 — 효과 13개 재검수 (X09351 ~ X09363, 종류: 유닛)

이 작업은 **이미 만들어진 효과 표를 원문과 다시 대조해 틀린 곳을 찾는 일**이다. 새로 분류하는 일이 아니다. 이전 맥락은 없다고 생각하고 아래 순서를 **번호대로** 따른다.

## 순서
1. **`data/effects/review/REVIEW_RULES.md`를 끝까지 읽는다.** 판정 기준·오류 유형·출력 형식이 거기 있다. (읽지 않고 시작하면 결과를 쓸 수 없다.)
2. **`data/effects/orders/LITE_RULES.md`를 끝까지 읽는다.** 허용 값(trigger/target/operation/duration)과 확정 규칙이 거기 있다.
3. 이 파일 아래의 ID 블록을 **위에서부터 하나씩** 읽는다. 블록마다 REVIEW_RULES 3장의 순서(원문 조각 나누기 → 조각마다 대응 줄 찾기 → 줄 점검 → 판정)를 **실제로 수행**한다. 코드·키워드 검색으로 자동 판정하지 않는다.
4. ID마다 판정 한 줄을 `data/effects/review/results/REVIEW_166_verdict.csv`에 쓴다 (OK / FIX / ASK).
5. FIX인 ID는 **그 ID의 줄 전체를 고친 버전**으로 `data/effects/review/results/REVIEW_166_fixrows.csv`에 쓴다 (12열 표준 형식, REVIEW_RULES 6장).
6. 제출 전에 REVIEW_RULES 8장의 자체 점검을 한다.
7. `data/effects/PROGRESS.md` 맨 아래에 한 줄 추가하고, 작업 브랜치 `chatgpt-workspace`에만 저장한다(`main`은 읽기 전용). 그다음 **멈추고** 보고한다. 다음 주문서는 사용자가 지시할 때만 시작한다.

- 결과 파일 1: `data/effects/review/results/REVIEW_166_verdict.csv`
- 결과 파일 2: `data/effects/review/results/REVIEW_166_fixrows.csv` (FIX가 하나도 없으면 헤더만 있는 파일)
- 보고 형식(한 줄): `REVIEW_166 완료. ID 13/13, OK a / FIX b / ASK c, 불확실: X0….`
- 이 파일에 있는 ID만 다룬다. 다른 ID·다른 파일의 내용을 가져와 섞지 않는다.

## 줄 표기법
현재 줄은 `r번호 | source_span | trigger | condition | cost | target | operation | value | duration | confidence | note` 순서다. `∅`는 빈칸이다. 원문의 `/`는 카드 위 줄바꿈 자리이므로 문장을 이어서 읽는다.

---

### X09351 | 지배된구름 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: ▶ 소환시 [영역확장] 상태가 1턴간 부여됩니다. / ☆ 영역확장 : 소울코스트시 아군 백필드에 자신의 속성에 따라 정해진 시크릿 지형 1을 생성하고, 아군 백필드가 모두 차있는 경우, 아군 백필드 LP=1인 맨 앞지형 1을 속성에 따라 정해진 이벤트 지형으로 변경한다.※ 빛 : 클라우드시티(시크릿) / 구름도시(이벤트). / ☆ 섀도우(회귀), ●●+●●●●●●● : 아군 소각장 맨위 유닛 1을 [아군 백필드 클라우드시티+구름도시 지형수 합]만큼의 공체와 레벨(모두 유소울)로 영구 변경시켜 아군 필드 빈공간에 이동시킨다. / ★ 맹약이행 : 공격시 아군 핸드 빈공간에 DP가 [아군 백필드 클라우드시티+구름도시 지형수 합]만큼 증가한 카르티나(●●○○○○○, 방어지원, 10+C1 / 0 / 8+2C1, 2차강화능력보유)를 소환하고, 이미 핸드에 카르티나가 존재하면 카르티나의 유지비를 1 영구 감소시킨다. / ★ 영역선포 : 방어시[아군 백필드 클라우드시티+구름도시 지형수 합]절반(올림)만큼 받는 데미지가 감소하고, 아군 핸드 유닛 전체의 AP를 [아군 백필드 클라우드시티+구름도시 지형수 합]만큼 증가시킨다.
- 특수기술: 방어지원
- 현재 줄(검토 대상):
  - r1 | [영역확장] 상태가 1턴간 부여됩니다. | on_summon | ∅ | ∅ | self | apply_status | 영역확장 | n_turns:1 | high | ∅
  - r2 | 소울코스트시 아군 백필드에 자신의 속성에 따라 정해진 시크릿 지형 1을 생성 | on_soul_cost | ∅ | ∅ | ally_backfield_terrain | create_card | 속성별 시크릿 지형 생성 | instant | medium | ∅
  - r3 | 아군 백필드가 모두 차있는 경우, 아군 백필드 LP=1인 맨 앞지형 1을 속성에 따라 정해진 이벤트 지형으로 변경한다 | on_soul_cost | 아군 백필드가 모두 참 | ∅ | ally_backfield_terrain | transform_card | 맨 앞 LP=1 지형을 속성별 이벤트 지형으로 변경 | instant | medium | ∅
  - r4 | 아군 소각장 맨위 유닛 1을 [아군 백필드 클라우드시티+구름도시 지형수 합]만큼의 공체와 레벨(모두 유소울)로 영구 변경 | activated | ∅ | ∅ | ally_discard_pile | transform_card | 맨 위 유닛의 AP/HP/LV=해당 지형 수 합; 모두 유소울 | permanent | medium | 섀도우 회귀
  - r5 | 변경시켜 아군 필드 빈공간에 이동시킨다 | activated | ∅ | ∅ | ally_empty_slot | move_card | 변환한 유닛을 필드 빈공간으로 이동 | instant | high | ∅
  - r6 | 아군 핸드 빈공간에 DP가 [아군 백필드 클라우드시티+구름도시 지형수 합]만큼 증가한 카르티나 | on_attack | 아군 핸드에 카르티나 없음 | ∅ | ally_empty_slot | create_card | 카르티나 생성; DP 증가=해당 지형 수 합 | instant | medium | ∅
  - r7 | 이미 핸드에 카르티나가 존재하면 카르티나의 유지비를 1 영구 감소시킨다 | on_attack | 아군 핸드에 카르티나 존재 | ∅ | ally_hand_card_one | modify_upkeep | 유지비-1 | permanent | high | ∅
  - r8 | [아군 백필드 클라우드시티+구름도시 지형수 합]절반(올림)만큼 받는 데미지가 감소 | on_defend | ∅ | ∅ | self | reduce_damage_taken | 피해 감소=해당 지형 수 절반 올림 | this_attack | medium | ∅
  - r9 | 아군 핸드 유닛 전체의 AP를 [아군 백필드 클라우드시티+구름도시 지형수 합]만큼 증가시킨다 | on_defend | ∅ | ∅ | ally_hand_all | modify_stats | AP+=해당 지형 수 합 | n_turns:1 | medium | ∅

### X09352 | 호라이즌 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: ※ 해당카드는 필드 소환시 마력함정제거 상태가 1턴간 부여 후 바로 해제되며 효과가 발동합니다. / ☆ 마력함정제거 상태 : 상태해제시 아군 필드와 핸드에 디스펠 타입 마법이 없으면, 적군 필드 또는 핸드(적군 필드부터 체크)에 위치한 디스펠 타입 마법 1의 무소울을 3 증가시킨다.
- 특수기술: 일반공격
- 현재 줄(검토 대상):
  - r1 | 해당카드는 필드 소환시 마력함정제거 상태가 1턴간 부여 후 바로 해제되며 효과가 발동합니다 | on_summon | ∅ | ∅ | self | apply_status | 마력함정제거 부여 후 즉시 해제 | instant | medium | ∅
  - r2 | 적군 필드 또는 핸드(적군 필드부터 체크)에 위치한 디스펠 타입 마법 1의 무소울을 3 증가시킨다 | on_status_end | 아군 필드·핸드에 디스펠 타입 마법 없음; 적군 필드에 디스펠 타입 마법 존재 | ∅ | slot_card | other | 디스펠 타입 마법의 무소울+3 | instant | medium | 무소울 수치 변경; 적군 필드 우선
  - r3 | 적군 필드 또는 핸드(적군 필드부터 체크)에 위치한 디스펠 타입 마법 1의 무소울을 3 증가시킨다 | on_status_end | 아군 필드·핸드에 디스펠 타입 마법 없음; 적군 필드에 디스펠 타입 마법 없음, 적군 핸드에 디스펠 타입 마법 존재 | ∅ | enemy_hand_card_one | other | 디스펠 타입 마법의 무소울+3 | instant | medium | 무소울 수치 변경; 필드 대상이 없을 때 핸드

### X09353 | 라비아리스 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: ★ 부활의일격 : 공격시 공격턴이면 상대 AP에 ▼2를 강제 부여하고 감소한 상대 AP수치 절반(올림)만큼 추가데미지, 방어턴이면 적군 필드 다음 위치 유닛 AP를 절반(올림)으로 변경한다. / ★ 부활의방패 : 자신 파괴시 아군 필드 맨 뒤에 상대 유닛의 공방체를 가지고, 아리스콜 상태를 3턴간 부여된 그레이트월(유닛,○○,방어강탈)소환하고, 아군 핸드 카드 레벨을 1감소시킨다.(최저 2레벨까지).※ 아리스콜 상태 : 상태해제시 자신을 파괴하고 자신의 공방체를 가지는 라비아리스 소환.
- 특수기술: 방어강탈
- 현재 줄(검토 대상):
  - r1 | 공격시 공격턴이면 상대 AP에 ▼2를 강제 부여 | on_attack | 공격턴 | ∅ | enemy_field_unit_1 | set_symbol | AP=▼2 | n_turns:1 | medium | ∅
  - r2 | 감소한 상대 AP수치 절반(올림)만큼 추가데미지 | on_attack | 공격턴 | ∅ | enemy_field_unit_1 | add_bonus_damage | 감소한 AP/2 올림 | this_attack | medium | ∅
  - r3 | 적군 필드 다음 위치 유닛 AP를 절반(올림)으로 변경한다 | on_attack | 방어턴 | ∅ | next_enemy_field_unit | set_attack_power | AP=현재 AP 절반 올림 | n_turns:1 | medium | ∅
  - r4 | 아리스콜 상태를 3턴간 부여된 그레이트월 | on_destroy | ∅ | ∅ | ally_empty_slot | summon_rule | 상대 유닛 공방체 복제 그레이트월 소환; 방어강탈; 아리스콜 3턴 | instant | medium | ∅
  - r5 | 아군 핸드 카드 레벨을 1감소시킨다 | on_destroy | ∅ | ∅ | ally_hand_card_one | modify_level | LV-1; 최저 2 | instant | medium | ∅
  - r6 | 상태해제시 자신을 파괴하고 | on_status_end | 아리스콜 상태 해제 | ∅ | self | destroy | 자신 파괴 | instant | high | ∅
  - r7 | 자신의 공방체를 가지는 라비아리스 소환 | on_status_end | 아리스콜 상태 해제 | ∅ | ally_empty_slot | summon_rule | 자신 공방체 복제 라비아리스 소환 | instant | medium | ∅

### X09354 | 태고의괴수 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: ※ 해당 카드는 필드 소환시 고대의힘축척 상태가 2턴간 부여됩니다. / ☆ 고대의힘축척 : 소울코스트시 아군 백필드 무속성을 제외한 2LP이상 지형/레어/시크릿 지형수 만큼 자신의 공체가 증가하고, 적군 백필드 2LP지형을 가뭄든황무지로 교체한다. / ★ 고대의압력 : 공격시 상대 유닛의 공방체 합이 18이상이면 상대의 공방체를 절반(올림)으로 변경한 후 공격한다. / ★ 고대의재림 : 자신 파괴시 자신의 공방체를 절반(내림)으로 영구 변경하고 아군 필드 맨 뒤에 행동불능으로 재생성(자신의  HP가 1이면 발동하지 않음).
- 특수기술: 고대의힘
- 현재 줄(검토 대상):
  - r1 | 필드 소환시 고대의힘축척 상태가 2턴간 부여됩니다 | on_summon | ∅ | ∅ | self | apply_status | 고대의힘축척 | n_turns:2 | high | ∅
  - r2 | 아군 백필드 무속성을 제외한 2LP이상 지형/레어/시크릿 지형수 만큼 자신의 공체가 증가 | on_soul_cost | ∅ | ∅ | self | modify_stats | AP/HP+=해당 지형 수 | this_attack | medium | ∅
  - r3 | 적군 백필드 2LP지형을 가뭄든황무지로 교체한다 | on_soul_cost | ∅ | ∅ | enemy_backfield_terrain | transform_card | 2LP 지형을 가뭄든황무지로 교체 | instant | medium | ∅
  - r4 | 상대 유닛의 공방체 합이 18이상이면 | on_attack | 상대 유닛 공방체 합>=18 | ∅ | enemy_field_unit_1 | set_stats | AP/DP/HP=각각 절반 올림 | this_attack | medium | ∅
  - r5 | 자신의 공방체를 절반(내림)으로 영구 변경 | on_destroy | 자신의 HP가 1이 아님 | ∅ | self | set_stats | AP/DP/HP=각각 절반 내림 | permanent | medium | ∅
  - r6 | 아군 필드 맨 뒤에 행동불능으로 재생성 | on_destroy | 자신의 HP가 1이 아님 | ∅ | ally_empty_slot | summon_rule | 자신 재생성; 행동불능; 맨 뒤 | instant | medium | ∅

### X09355 | 그림자파수꾼 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: ★ 저주공격 : AP 1 이상으로 공격시 상대 AP-2 , DP-2. / ★ 전력봉인 : 자신 파괴시 상대 유닛이 자신 레벨 이하면 AP/DP를 영구히0으로 변경한뒤, 중급열사 3턴부여 후 행동불능 상태로 적 필드 맨 뒤로 이동 시킨다.
- 특수기술: 저주공격/봉인
- 현재 줄(검토 대상):
  - r1 | AP 1 이상으로 공격시 상대 AP-2 , DP-2 | on_attack | ∅ | ∅ | opponent | modify_stats | AP-2;DP-2 | n_turns:1 | high | ∅
  - r2 | 자신 파괴시 상대 유닛이 자신 레벨 이하면 AP/DP를 영구히0으로 변경한뒤 | on_destroy | 상대 유닛이 자신 레벨 이하 | ∅ | opponent | set_stats | AP=0;DP=0 | permanent | medium | ∅
  - r3 | 중급열사 3턴부여 | on_destroy | 상대 유닛이 자신 레벨 이하 | ∅ | opponent | apply_status | 중급열사 | n_turns:3 | medium | ∅
  - r4 | 행동불능 상태로 적 필드 맨 뒤로 이동 시킨다 | on_destroy | 상대 유닛이 자신 레벨 이하 | ∅ | last_enemy_field_unit | move_card | 행동불능으로 변경 후 적 필드 맨 뒤 이동 | instant | medium | ∅

### X09356 | 커시드메이지 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: ★ 화염공격 : AP 1 이상으로 공격시 상대는 DP-1, HP-1 (DP에 막힐 시 무효). / ★ 전력봉인 : 자신 파괴시 상대 유닛이 자신 레벨 이하면 AP/DP를 영구히0으로 변경한뒤, 중급열사 3턴부여 후 행동불능 상태로 적 필드 맨 뒤로 이동 시킨다.
- 특수기술: 화염공격/봉인
- 현재 줄(검토 대상):
  - r1 | 자신 레벨 이하면 AP/DP를 영구히0으로 변경한뒤 | on_destroy | 상대 유닛 레벨<=자신 레벨 | ∅ | enemy_field_unit_1 | set_stats | AP=0; DP=0 | permanent | medium | ∅
  - r2 | 중급열사 3턴부여 | on_destroy | 상대 유닛 레벨<=자신 레벨 | ∅ | enemy_field_unit_1 | apply_status | 중급열사 | n_turns:3 | medium | ∅
  - r3 | 행동불능 상태로 적 필드 맨 뒤로 이동 시킨다 | on_destroy | 상대 유닛 레벨<=자신 레벨 | ∅ | last_enemy_field_unit | move_card | 행동불능으로 적 필드 맨 뒤 이동 | instant | medium | ∅
  - r4 | 상대는 DP-1, HP-1 | on_attack | AP 1 이상; DP에 막히지 않음 | ∅ | enemy_field_unit_1 | modify_stats | DP-1; HP-1 | n_turns:1 | high | ∅
  - r5 | DP에 막힐 시 무효 | on_attack | AP 1 이상; 공격이 DP에 막힘 | ∅ | enemy_field_unit_1 | none | ∅ | instant | medium | 효과 무효 조건

### X09357 | 크루얼크라켄 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: ★ 강한공포 : 자신보다 낮거나 같은 레벨을 공격시 AP+2. / ★ 전력봉인 : 자신 파괴시 상대 유닛이 자신 레벨 이하면 AP/DP를 영구히0으로 변경한뒤, 중급열사 3턴부여 후 행동불능 상태로 적 필드 맨 뒤로 이동 시킨다.
- 특수기술: 강한공포/봉인
- 현재 줄(검토 대상):
  - r1 | 자신보다 낮거나 같은 레벨을 공격시 AP+2 | on_attack | 자신보다 낮거나 같은 레벨을 공격시 | ∅ | self | modify_stats | AP+2 | this_attack | medium | ∅
  - r2 | 자신 파괴시 상대 유닛이 자신 레벨 이하면 AP/DP를 영구히0으로 변경한뒤 | on_destroy | 상대 유닛이 자신 레벨 이하 | ∅ | opponent | set_stats | AP=0;DP=0 | permanent | medium | ∅
  - r3 | 중급열사 3턴부여 | on_destroy | 상대 유닛이 자신 레벨 이하 | ∅ | opponent | apply_status | 중급열사 | n_turns:3 | medium | ∅
  - r4 | 행동불능 상태로 적 필드 맨 뒤로 이동 시킨다 | on_destroy | 상대 유닛이 자신 레벨 이하 | ∅ | last_enemy_field_unit | move_card | 행동불능으로 변경 후 적 필드 맨 뒤 이동 | instant | medium | ∅

### X09358 | 겁많은동생 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: ★ 은폐공격 : 공격시 자신의 DP+1. / ★ 전력봉인 : 자신 파괴시 상대 유닛이 자신 레벨 이하면 AP/DP를 영구히0으로 변경한뒤, 중급열사 3턴부여 후 행동불능 상태로 적 필드 맨 뒤로 이동 시킨다.
- 특수기술: 은폐공격/봉인
- 현재 줄(검토 대상):
  - r1 | 공격시 자신의 DP+1 | on_attack | ∅ | ∅ | self | modify_stats | DP+1 | this_attack | high | ∅
  - r2 | 자신 파괴시 상대 유닛이 자신 레벨 이하면 AP/DP를 영구히0으로 변경한뒤 | on_destroy | 상대 유닛이 자신 레벨 이하 | ∅ | opponent | set_stats | AP=0;DP=0 | permanent | medium | ∅
  - r3 | 중급열사 3턴부여 | on_destroy | 상대 유닛이 자신 레벨 이하 | ∅ | opponent | apply_status | 중급열사 | n_turns:3 | medium | ∅
  - r4 | 행동불능 상태로 적 필드 맨 뒤로 이동 시킨다 | on_destroy | 상대 유닛이 자신 레벨 이하 | ∅ | last_enemy_field_unit | move_card | 행동불능으로 변경 후 적 필드 맨 뒤 이동 | instant | medium | ∅

### X09359 | 테일나인 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: ★ 방어이용 : AP 1 이상으로 공격시 상대의 DP를 자신의 AP에 더해 HP를 직접 공격한다. / ★ 전력봉인 : 자신 파괴시 상대 유닛이 자신 레벨 이하면 AP/DP를 영구히0으로 변경한뒤, 중급열사 3턴부여 후 행동불능 상태로 적 필드 맨 뒤로 이동 시킨다.
- 특수기술: 방어이용/봉인
- 현재 줄(검토 대상):
  - r1 | 자신 레벨 이하면 AP/DP를 영구히0으로 변경한뒤 | on_destroy | 상대 유닛 레벨<=자신 레벨 | ∅ | enemy_field_unit_1 | set_stats | AP=0; DP=0 | permanent | medium | ∅
  - r2 | 중급열사 3턴부여 | on_destroy | 상대 유닛 레벨<=자신 레벨 | ∅ | enemy_field_unit_1 | apply_status | 중급열사 | n_turns:3 | medium | ∅
  - r3 | 행동불능 상태로 적 필드 맨 뒤로 이동 시킨다 | on_destroy | 상대 유닛 레벨<=자신 레벨 | ∅ | last_enemy_field_unit | move_card | 행동불능으로 적 필드 맨 뒤 이동 | instant | medium | ∅
  - r4 | 상대의 DP를 자신의 AP에 더해 HP를 직접 공격한다 | on_attack | AP 1 이상 | ∅ | enemy_field_unit_1 | pierce_dp | HP 직접 피해=상대 DP+자신 AP | this_attack | medium | ∅

### X09360 | 모래포식자 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: ★ 분기공격 : AP 1 이상으로 공격시, 상대 유닛이 DP1 이상이면, AP+2/HP+1. / ★ 전력봉인 : 자신 파괴시 상대 유닛이 자신 레벨 이하면 AP/DP를 영구히0으로 변경한뒤, 중급열사 3턴부여 후 행동불능 상태로 적 필드 맨 뒤로 이동 시킨다.
- 특수기술: 분기공격/봉인
- 현재 줄(검토 대상):
  - r1 | 자신 레벨 이하면 AP/DP를 영구히0으로 변경한뒤 | on_destroy | 상대 유닛 레벨<=자신 레벨 | ∅ | enemy_field_unit_1 | set_stats | AP=0; DP=0 | permanent | medium | ∅
  - r2 | 중급열사 3턴부여 | on_destroy | 상대 유닛 레벨<=자신 레벨 | ∅ | enemy_field_unit_1 | apply_status | 중급열사 | n_turns:3 | medium | ∅
  - r3 | 행동불능 상태로 적 필드 맨 뒤로 이동 시킨다 | on_destroy | 상대 유닛 레벨<=자신 레벨 | ∅ | last_enemy_field_unit | move_card | 행동불능으로 적 필드 맨 뒤 이동 | instant | medium | ∅
  - r4 | 상대 유닛이 DP1 이상이면, AP+2/HP+1 | on_attack | AP 1 이상; 상대 DP>=1 | ∅ | self | modify_stats | AP+2; HP+1 | this_attack | medium | ∅

### X09361 | 클루브 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: ★ 관통공격 : AP 1 이상으로 공격시 상대의 DP도 깎는다. / ★ 전력봉인 : 자신 파괴시 상대 유닛이 자신 레벨 이하면 AP/DP를 영구히0으로 변경한뒤, 중급열사 3턴부여 후 행동불능 상태로 적 필드 맨 뒤로 이동 시킨다.
- 특수기술: 관통공격/봉인
- 현재 줄(검토 대상):
  - r1 | AP 1 이상으로 공격시 상대의 DP도 깎는다 | on_attack | ∅ | ∅ | opponent | pierce_dp | DP에도 피해 | this_attack | high | ∅
  - r2 | 자신 파괴시 상대 유닛이 자신 레벨 이하면 AP/DP를 영구히0으로 변경한뒤 | on_destroy | 상대 유닛이 자신 레벨 이하 | ∅ | opponent | set_stats | AP=0;DP=0 | permanent | medium | ∅
  - r3 | 중급열사 3턴부여 | on_destroy | 상대 유닛이 자신 레벨 이하 | ∅ | opponent | apply_status | 중급열사 | n_turns:3 | medium | ∅
  - r4 | 행동불능 상태로 적 필드 맨 뒤로 이동 시킨다 | on_destroy | 상대 유닛이 자신 레벨 이하 | ∅ | last_enemy_field_unit | move_card | 행동불능으로 변경 후 적 필드 맨 뒤 이동 | instant | medium | ∅

### X09362 | 루돌프걸 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: ★ 루돌프의소원 : 자신 파괴시 아군 핸드 슬롯 카드 1을 시점이 공방턴으로 변경된 루돌프의노력으로 교체. / ☆ 루돌프의노력,○○,아군 필드 다음 위치에 산타의썰매(선물배달,+2 / 0 / 0)를 장착한 펭귄산타(○○, 3+C2 / 0+C1 / 4+C1)1을 소환한 후 아군 핸드의 유닛 또는 아이템 1의 레벨을 영구히 2 감소,※ 발동시 아군 핸드 카드 1이 성탄절선물이면 마법눈사람, 마법눈덩이이면 눈사람여왕으로 교체한다.
- 특수기술: 선물배달/마법눈덩이
- 현재 줄(검토 대상):
  - r1 | 자신 파괴시 아군 핸드 슬롯 카드 1을 | on_destroy | ∅ | ∅ | ally_hand_card_one | transform_card | 시점이 공방턴인 루돌프의노력으로 교체 | instant | medium | ∅
  - r2 | 아군 필드 다음 위치에 산타의썰매 | activated | ∅ | ∅ | next_ally_field_unit | equip_card | 펭귄산타에 산타의썰매 장착; 선물배달 | instant | medium | ∅
  - r3 | 펭귄산타(○○, 3+C2 / 0+C1 / 4+C1)1을 소환한 후 | activated | ∅ | ∅ | next_ally_field_unit | summon_rule | 펭귄산타 소환 | instant | medium | ∅
  - r4 | 아군 핸드의 유닛 또는 아이템 1의 레벨을 영구히 2 감소 | activated | ∅ | ∅ | ally_hand_card_one | modify_level | LV-2 | permanent | medium | ∅
  - r5 | 아군 핸드 카드 1이 성탄절선물이면 | activated | 핸드 카드 1=성탄절선물 | ∅ | ally_hand_card_one | transform_card | 마법눈사람으로 교체 | instant | medium | ∅
  - r6 | 마법눈덩이이면 눈사람여왕으로 교체한다 | activated | 핸드 카드 1=마법눈덩이 | ∅ | ally_hand_card_one | transform_card | 눈사람여왕으로 교체 | instant | medium | ∅

### X09363 | 엔쉬너 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: ★ 컨트롤카드 : AP 1 이상 공격시, 지형을 제외한 아군 핸드 카드 1의 레벨을 무소울부터 1 감소시킨다(최소 2소울)..▶ 섀도우오라(차원의진화) : ○ - 자신에게 차원의진화 상태를 3턴간 부여한다.▶ 차원의진화 : 상태 해제시, 자신 유지비 1, 공체 2 증가후 새크리파이스 방어기술 추가 부여. / ★ 새크리파이스 : 자신 파괴시, 상대가 자신의 레벨보다 높은 유닛이면 아군 백필드 지형 1을 파괴한 후 함께 파괴한다..※ 해당 유닛은 필드 소환시 "더블드로우" 상태가 1턴간 부여된 후 해제됩니다. / ★ 더블드로우 상태 : 상태 해제시, 아군 덱 맨 위의 카드 1,2를 아군 핸드 빈공간으로 이동시킨다.
- 특수기술: 컨트롤카드/새크리파이스
- 현재 줄(검토 대상):
  - r1 | 지형을 제외한 아군 핸드 카드 1의 레벨을 무소울부터 1 감소시킨다 | on_attack | AP 1 이상; 최소 2소울 | ∅ | ally_hand_card_one | modify_level | LV-1; 무소울 우선; 최소 2소울 | instant | medium | ∅
  - r2 | 자신에게 차원의진화 상태를 3턴간 부여한다 | activated | ∅ | ∅ | self | apply_status | 차원의진화 | n_turns:3 | medium | ∅
  - r3 | 자신 유지비 1, 공체 2 증가후 | on_status_end | 차원의진화 상태 해제 | ∅ | self | modify_upkeep | 유지비+1 | n_turns:1 | medium | 기간정리1210:Q1
  - r4 | 공체 2 증가후 | on_status_end | 차원의진화 상태 해제 | ∅ | self | modify_stats | AP+2; HP+2 | n_turns:1 | medium | 기간정리1210:Q1
  - r5 | 새크리파이스 방어기술 추가 부여 | on_status_end | 차원의진화 상태 해제 | ∅ | self | grant_skill | 새크리파이스 방어기술 | n_turns:1 | medium | 기간정리1210:Q1
  - r6 | 상대가 자신의 레벨보다 높은 유닛이면 | on_destroy | 상대 레벨>자신 레벨 | ∅ | ally_backfield_terrain | destroy | 아군 백필드 지형 1 파괴 | instant | medium | ∅
  - r7 | 아군 백필드 지형 1을 파괴한 후 함께 파괴한다 | on_destroy | 상대 레벨>자신 레벨 | ∅ | enemy_field_unit_1 | destroy | 상대 유닛 함께 파괴 | instant | medium | ∅
  - r8 | 필드 소환시 "더블드로우" 상태가 1턴간 부여된 후 해제됩니다 | on_summon | ∅ | ∅ | self | apply_status | 더블드로우; 즉시 해제 | n_turns:1 | medium | ∅
  - r9 | 아군 덱 맨 위의 카드 1,2를 아군 핸드 빈공간으로 이동시킨다 | on_status_end | 더블드로우 상태 해제 | ∅ | ally_hand_card_one | move_card | 덱 맨 위 카드 1,2를 핸드 빈공간으로 이동 | instant | medium | ∅
