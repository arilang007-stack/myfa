# REVIEW_110 — 효과 56개 재검수 (X00466 ~ X06795, 종류: 유닛)

이 작업은 **이미 만들어진 효과 표를 원문과 다시 대조해 틀린 곳을 찾는 일**이다. 새로 분류하는 일이 아니다. 이전 맥락은 없다고 생각하고 아래 순서를 **번호대로** 따른다.

## 순서
1. **`data/effects/review/REVIEW_RULES.md`를 끝까지 읽는다.** 판정 기준·오류 유형·출력 형식이 거기 있다. (읽지 않고 시작하면 결과를 쓸 수 없다.)
2. **`data/effects/orders/LITE_RULES.md`를 끝까지 읽는다.** 허용 값(trigger/target/operation/duration)과 확정 규칙이 거기 있다.
3. 이 파일 아래의 ID 블록을 **위에서부터 하나씩** 읽는다. 블록마다 REVIEW_RULES 3장의 순서(원문 조각 나누기 → 조각마다 대응 줄 찾기 → 줄 점검 → 판정)를 **실제로 수행**한다. 코드·키워드 검색으로 자동 판정하지 않는다.
4. ID마다 판정 한 줄을 `data/effects/review/results/REVIEW_110_verdict.csv`에 쓴다 (OK / FIX / ASK).
5. FIX인 ID는 **그 ID의 줄 전체를 고친 버전**으로 `data/effects/review/results/REVIEW_110_fixrows.csv`에 쓴다 (12열 표준 형식, REVIEW_RULES 6장).
6. 제출 전에 REVIEW_RULES 8장의 자체 점검을 한다.
7. `data/effects/PROGRESS.md` 맨 아래에 한 줄 추가하고, 작업 브랜치 `chatgpt-workspace`에만 저장한다(`main`은 읽기 전용). 그다음 **멈추고** 보고한다. 다음 주문서는 사용자가 지시할 때만 시작한다.

- 결과 파일 1: `data/effects/review/results/REVIEW_110_verdict.csv`
- 결과 파일 2: `data/effects/review/results/REVIEW_110_fixrows.csv` (FIX가 하나도 없으면 헤더만 있는 파일)
- 보고 형식(한 줄): `REVIEW_110 완료. ID 56/56, OK a / FIX b / ASK c, 불확실: X0….`
- 이 파일에 있는 ID만 다룬다. 다른 ID·다른 파일의 내용을 가져와 섞지 않는다.

## 줄 표기법
현재 줄은 `r번호 | source_span | trigger | condition | cost | target | operation | value | duration | confidence | note` 순서다. `∅`는 빈칸이다. 원문의 `/`는 카드 위 줄바꿈 자리이므로 문장을 이어서 읽는다.

---

### X00466 | 해변의트네인 | 유닛 | 카드 2장
- 효과문: ∅
- 능력_규칙설명: 마일리지상점이동 / ◈ illustrated by 가닉 / 레이트섬머 : 적 1 파괴시, 적 필드 다음 위치 유닛 1에게 중급열사상태를 2턴간 부여한다. (상태는 바로 발동하지 않음). / ★ 중급 열사 ; 상태 발동시, 자신의 유소울이나 NCS소울을 1 제거하고, 자신의 유지비를 1 증가시킨 후 DP를 1 감소시킨다. / 홀리데이 : 자신 파괴시, 아군 핸드 3레벨이상인 유닛 중 최고레벨인 유닛 1의 레벨을 해당 유닛(원본)의 속성인 유소울 2레벨로 변경한다. (무속성은 NCS소울). / ※ 레벨 변경은 영구 변경이 아니므로 필드 소환 후 다음턴 소울코스트시 돌아감.
- 특수기술: 레이트섬머/홀리데이
- 현재 줄(검토 대상):
  - r1 | 적 필드 다음 위치 유닛 1에게 중급열사상태를 2턴간 부여한다 | on_kill | ∅ | ∅ | next_enemy_field_unit | apply_status | 중급열사 | n_turns:2 | medium | ∅
  - r2 | 자신의 유소울이나 NCS소울을 1 제거하고 | on_status_start | 중급열사 상태 발동 | ∅ | self | remove_soul | 유소울/NCS 소울1 제거 | instant | medium | ∅
  - r3 | 자신의 유지비를 1 증가시킨 후 DP를 1 감소시킨다 | on_status_start | 중급열사 상태 발동 | ∅ | self | modify_upkeep | 유지비+1 | permanent | medium | ∅
  - r4 | DP를 1 감소시킨다 | on_status_start | 중급열사 상태 발동 | ∅ | self | modify_stats | DP-1 | n_turns:2 | medium | ∅
  - r5 | 아군 핸드 3레벨이상인 유닛 중 최고레벨인 유닛 1의 레벨을 | on_destroy | 핸드 유닛 레벨>=3; 최고 레벨 | ∅ | ally_hand_unit_one | modify_level | 원본 속성 유소울 2레벨로 변경; 무속성 NCS | instant | medium | ∅

### X00468 | 실험체17호 | 유닛 | 카드 2장
- 효과문: ∅
- 능력_규칙설명: ※ 해당 유닛은 핸드에서 필드로 직접 소환시 하급저주 상태가 2턴간 부여됩니다. / ★ 하급 저주 : 코인 확률 20% 감소.
- 특수기술: 일반공격
- 현재 줄(검토 대상):
  - r1 | 해당 유닛은 핸드에서 필드로 직접 소환시 하급저주 상태가 2턴간 부여됩니다. | on_summon | 핸드에서 필드로 직접 소환 | ∅ | self | apply_status | 하급저주 | n_turns:2 | high | ∅
  - r2 | 코인 확률 20% 감소. | passive | 하급저주 상태 보유 | ∅ | own_player | modify_coin | coin_probability=-20% | n_turns:2 | medium | 상태 기간 동안

### X00469 | 드라콘위자드 | 유닛 | 카드 2장
- 효과문: ∅
- 능력_규칙설명: 얼라이디펜스 / 방어시, 자신을 제외한 아군 필드 유닛 중 자신과 동일한 소속을 가진 유닛 수 만큼 자신이 받는 데미지를 감소시킨다.
- 특수기술: 얼라이디펜스
- 현재 줄(검토 대상):
  - r1 | 방어시, 자신을 제외한 아군 필드 유닛 중 자신과 동일한 소속을 가진 유닛 수 만큼 자신이 받는 데미지를 감소시킨다. | on_defend | 자신 제외 동일 소속 아군 필드 유닛 수 | ∅ | self | reduce_damage_taken | 동일 소속 유닛 수 | this_attack | medium | 유닛 수 산식

### X00471 | 팬서워리어 | 유닛 | 카드 2장
- 효과문: ∅
- 능력_규칙설명: 연속공격 / AP 1 이상 공격시, 자신의 AP를 1 감소시킨 후의 AP 두배 수치로 데미지를 준다.
- 특수기술: 연속공격
- 현재 줄(검토 대상):
  - r1 | AP 1 이상 공격시, 자신의 AP를 1 감소시킨 후의 AP 두배 수치로 데미지를 준다. | on_attack | AP 1 이상 | ∅ | self | set_attack_power | (기존 AP-1)×2 | this_attack | medium | AP 감소 후 배수

### X00472 | 판타지마스터 | 유닛 | 카드 2장
- 효과문: ∅
- 능력_규칙설명: ※ 소환시 수호방벽 상태가 4턴간 부여됩니다. / ☆ 수호방벽 : 소울 코스트시, 아군 필드 유닛 전체의 DP를 1씩 증가시키고(자신 포함), 아군 핸드 유닛 1의 DP를 영구 1 증가시킨다. / ★ 수호일격 : 공격시, 반격받지 않고 자신의 DP를 1 증가시킨 후 아군 필드 유닛의 DP 총합만큼 추가데미지를 준다. / ★ 수호희생 : 자신 파괴시, 아군 필드 유닛의 DP 총합만큼 자신을 제외한 아군 필드 유닛 전체의 AP/HP를 각각 증가시키고, 아군 필드 유닛이 적 필드 유닛보다 적으면 추가로 적 핸드 카드 1을 소각한다. / ☆ 섀도우오라(수호분신),○○, 아군 필드 유닛 전체의 DP를 0으로 변경하고, 변경된 DP 총합만큼 의 AP/HP(제한없음)와 레벨(최대9,전부 유지비)을 가지고 수호일격/기선제압 기술인 자기 자신을 아군 필드 빈공간에 소환한다,(변경된 DP총합이 0이면 소환되지 않음).
- 특수기술: 기선제압
- 현재 줄(검토 대상):
  - r1 | 소환시 수호방벽 상태가 4턴간 부여됩니다 | on_summon | ∅ | ∅ | self | apply_status | 수호방벽 | n_turns:4 | medium | ∅
  - r2 | 아군 필드 유닛 전체의 DP를 1씩 증가시키고 | on_soul_cost | ∅ | ∅ | all_allies | modify_stats | DP+1 | permanent | medium | ∅
  - r3 | 아군 핸드 유닛 1의 DP를 영구 1 증가시킨다 | on_soul_cost | ∅ | ∅ | ally_hand_unit_one | modify_stats | DP+1 | permanent | medium | ∅
  - r4 | 반격받지 않고 자신의 DP를 1 증가시킨 후 | on_attack | ∅ | ∅ | self | modify_stats | DP+1 | this_attack | medium | ∅
  - r5 | 아군 필드 유닛의 DP 총합만큼 추가데미지를 준다 | on_attack | ∅ | ∅ | enemy_field_unit_1 | add_bonus_damage | 아군 필드 DP 총합 | this_attack | medium | ∅
  - r6 | 아군 필드 유닛의 DP 총합만큼 자신을 제외한 아군 필드 유닛 전체의 AP/HP를 각각 증가 | on_destroy | ∅ | ∅ | all_allies | modify_stats | AP/HP+=아군 필드 DP 총합 | instant | medium | ∅
  - r7 | 아군 필드 유닛이 적 필드 유닛보다 적으면 추가로 적 핸드 카드 1을 소각한다 | on_destroy | 아군 필드 유닛 수<적 필드 유닛 수 | ∅ | enemy_hand_card_one | discard_card | 적 핸드 카드1 소각 | instant | medium | ∅
  - r8 | 아군 필드 유닛 전체의 DP를 0으로 변경 | activated | ∅ | ∅ | all_allies | set_stats | DP=0 | instant | medium | ∅
  - r9 | 변경된 DP 총합만큼 의 AP/HP(제한없음)와 레벨(최대9,전부 유지비)을 가지고 수호일격/기선제압 기술인 자기 자신을 아군 필드 빈공간에 소환 | activated | 변경 DP 총합>0 | ∅ | ally_empty_slot | summon_rule | 자신 복제 소환; AP/HP=DP 총합; LV<=9; 전부 유지비; 수호일격/기선제압 | instant | medium | ∅

### X00475 | 버닝피닉스 | 유닛 | 카드 2장
- 효과문: ∅
- 능력_규칙설명: 기선제압 / 방어시, 상대의 레벨 수치가 자신 레벨 수치 이하이면 자신이 받는 데미지를 1 감소시킨다.
- 특수기술: 기선제압
- 현재 줄(검토 대상):
  - r1 | 방어시, 상대의 레벨 수치가 자신 레벨 수치 이하이면 자신이 받는 데미지를 1 감소시킨다. | on_defend | 상대 레벨 ≤ 자신 레벨 | ∅ | self | reduce_damage_taken | 1 | this_attack | medium | 레벨 비교 조건

### X00478 | 바일로 | 유닛 | 카드 2장
- 효과문: ∅
- 능력_규칙설명: ★ 석화공격 : AP 1 이상으로 공격시 상대는 AP=0, DP+1. / ★ 기선제압 : 적군이 아군보다 이하 레벨일 경우 데미지를 1 덜 받는다.
- 특수기술: 석화공격/기선제압
- 현재 줄(검토 대상):
  - r1 | AP 1 이상으로 공격시 상대는 AP=0, DP+1. | on_attack | AP 1 이상 | ∅ | opponent | set_stats | ap=0 | n_turns:1 | high | ∅
  - r2 | AP 1 이상으로 공격시 상대는 AP=0, DP+1. | on_attack | AP 1 이상 | ∅ | opponent | modify_stats | dp=+1 | n_turns:1 | high | ∅
  - r3 | 적군이 아군보다 이하 레벨일 경우 데미지를 1 덜 받는다. | on_defend | 적군 레벨 ≤ 아군 레벨 | ∅ | self | reduce_damage_taken | 1 | this_attack | medium | 레벨 비교 기준 원문 불명확

### X00479 | 발탄랜서 | 유닛 | 카드 2장
- 효과문: ∅
- 능력_규칙설명: ★ 기술감지 : AP 1 이상으로 공격시, 적 유닛이 일반공격 유닛이 아닐 경우 +1 추가 데미지.
- 특수기술: 기술감지
- 현재 줄(검토 대상):
  - r1 | AP 1 이상으로 공격시, 적 유닛이 일반공격 유닛이 아닐 경우 +1 추가 데미지. | on_attack | AP 1 이상; 적 유닛이 일반공격 유닛이 아님 | ∅ | opponent | add_bonus_damage | 1 | this_attack | medium | 기술 조건

### X00480 | 광신도 | 유닛 | 카드 2장
- 효과문: ∅
- 능력_규칙설명: 광분공격 / 공격시, 자신의 HP를 1로 변경하고 변경된 수치만큼 자신의 AP를 증가시킨 후 공격한다.
- 특수기술: 광분공격
- 현재 줄(검토 대상):
  - r1 | 공격시, 자신의 HP를 1로 변경하고 변경된 수치만큼 자신의 AP를 증가시킨 후 공격한다. | on_attack | ∅ | ∅ | self | set_stats | HP=1 | this_attack | medium | HP 변경
  - r2 | 공격시, 자신의 HP를 1로 변경하고 변경된 수치만큼 자신의 AP를 증가시킨 후 공격한다. | on_attack | ∅ | ∅ | self | modify_stats | AP=HP 감소량 | this_attack | medium | HP 감소량을 AP에 반영

### X00483 | 카우수험생 | 유닛 | 카드 2장
- 효과문: ∅
- 능력_규칙설명: 마일리지상점이동 / 솔생성 / AP 1 이상 공격시, 자신과 동일한 속성소울 1을 다음턴에 추가로 생성한다.
- 특수기술: 솔생성
- 현재 줄(검토 대상):
  - r1 | AP 1 이상 공격시, 자신과 동일한 속성소울 1을 다음턴에 추가로 생성한다. | on_attack | AP 1 이상 | ∅ | own_player | generate_soul | 자신과 동일한 속성 유소울=1 | instant | medium | 다음 턴 생성 예약

### X00484 | 카우대학생 | 유닛 | 카드 2장
- 효과문: ∅
- 능력_규칙설명: ▶ 동아리모집 : AP 1 이상으로 공격시 아군 핸드 유닛 1의 소속을 자신과 같은 소속으로 변경하고 AP+1.▶ 크루콜링 : 자신 파괴시, 아군 핸드 슬롯 1이 자신과 같은 소속의 유닛 카드이면서 자신의 레벨 이하인 유닛이면 행동가능으로 아군 필드 다음위치에 이동시킨다.
- 특수기술: 동아리모집/크루콜링
- 현재 줄(검토 대상):
  - r1 | 아군 핸드 유닛 1의 소속을 자신과 같은 소속으로 변경하고 AP+1 | on_attack | AP1 이상 | ∅ | ally_hand_unit_one | change_affiliation | 소속=자신; AP+1 | instant | medium | ∅
  - r2 | 아군 핸드 슬롯 1이 자신과 같은 소속의 유닛 카드이면서 자신의 레벨 이하인 유닛이면 | on_destroy | 슬롯1 유닛; 같은 소속; 레벨<=자신 | ∅ | ally_hand_unit_one | move_card | 행동가능 상태로 다음 위치 이동 | instant | medium | ∅

### X00485 | 리틀보이 | 유닛 | 카드 2장
- 효과문: ∅
- 능력_규칙설명: 화염공격 / AP 1 이상 공격시, 자신의 AP가 상대 DP보다 높으면 공격 후 상대의 DP/HP를 1 감소시킨다.
- 특수기술: 화염공격
- 현재 줄(검토 대상):
  - r1 | AP 1 이상 공격시, 자신의 AP가 상대 DP보다 높으면 공격 후 상대의 DP/HP를 1 감소시킨다. | on_attack | AP 1 이상; 자신의 AP>상대 DP | ∅ | opponent | modify_stats | DP=-1;HP=-1 | n_turns:1 | medium | AP와 DP 비교 조건

### X00486 | 창조주 | 유닛 | 카드 2장
- 효과문: ∅
- 능력_규칙설명: ★ 생명흡수 상태 (소환시 4턴 부여) : 소울 코스트시, 아군 핸드 카드 수 절반(올림)만큼 자신의 HP를 영구 증가시키고, 아군 핸드 빈공간 수만큼 적 필드 유닛 1,2의 AP/DP를 각각 감소시킨다.◆ 생명약화 공격기술 (기술방어보다 먼저발동) : 공격시, 반격받지 않고 상대의 AP를 적 필드 최저AP의 절반(올림)으로 영구 변경시킨다.■ 생명폭발 방어기술 : 자신 파괴시, 적군 핸드 카드 수만큼 적 필드 최고/최저레벨인 유닛의 AP/DP/HP를 각각 감소시키고, 적 유닛이 둘다 파괴되지 않으면 추가로 적 핸드 카드 1을 소각한다.● 생명주입 섀도우오라 (○○) : 아군 필드 유닛 1의 종족과 소속을 삭제한 후 기술봉쇄를 부여하고 AP/DP/HP를 ★7/★1/★1로 변경한 후(영구 변경 아님), 자신의 새도우 능력을 영구히 삭제한다.
- 특수기술: 생명흡수
- 현재 줄(검토 대상):
  - r1 | 아군 핸드 카드 수 절반(올림)만큼 자신의 HP를 영구 증가시키고 | on_soul_cost | ∅ | ∅ | self | modify_stats | HP+=핸드 카드 수 절반 올림 | permanent | medium | ∅
  - r2 | 적 필드 유닛 1,2의 AP/DP를 | on_soul_cost | ∅ | ∅ | enemy_field_unit_1 | modify_stats | AP/DP-핸드 빈공간 수 | n_turns:1 | medium | ∅
  - r3 | 각각 감소시킨다. | on_soul_cost | ∅ | ∅ | enemy_field_unit_2 | modify_stats | AP/DP-핸드 빈공간 수 | n_turns:1 | medium | ∅
  - r4 | 반격받지 않고 상대의 AP를 적 필드 최저AP의 절반(올림)으로 영구 변경시킨다. | on_attack | ∅ | ∅ | enemy_field_unit_1 | set_attack_power | AP=적 필드 최저 AP 절반 올림 | permanent | medium | ∅
  - r5 | 적군 핸드 카드 수만큼 적 필드 최고/최저레벨인 유닛의 AP/DP/HP를 각각 감소시키고, | on_destroy | ∅ | ∅ | enemy_field_unit_1 | modify_stats | AP/DP/HP-적 핸드 카드 수; 최고/최저 레벨 대상 | instant | medium | ∅
  - r6 | 적 유닛이 둘다 파괴되지 않으면 추가로 적 핸드 카드 1을 소각한다 | on_destroy | 최고·최저 레벨 대상 둘 다 생존 | ∅ | enemy_hand_card_one | discard_card | 적 핸드 카드1 소각 | instant | medium | ∅
  - r7 | 아군 필드 유닛 1의 종족과 소속을 삭제한 후 | activated | ∅ | ∅ | ally_field_unit_1 | change_affiliation | 종족·소속 삭제 | instant | medium | ∅
  - r8 | 기술봉쇄를 부여하고 | activated | ∅ | ∅ | ally_field_unit_1 | grant_skill | 기술봉쇄 | n_turns:1 | medium | ∅
  - r9 | AP/DP/HP를 ★7/★1/★1로 변경한 후 | activated | ∅ | ∅ | ally_field_unit_1 | set_stats | AP=★7; DP=★1; HP=★1 | instant | medium | ∅
  - r10 | 자신의 새도우 능력을 영구히 삭제한다 | activated | ∅ | ∅ | self | remove_ability | 섀도우 능력 제거 | permanent | medium | ∅

### X00487 | 펭귄족수험생 | 유닛 | 카드 2장
- 효과문: ∅
- 능력_규칙설명: 마일리지상점이동 / 방어이용 / AP 1 이상 공격시, 상대의 DP를 자신의 AP에 더해 HP를 직접 공격한다.
- 특수기술: 방어이용
- 현재 줄(검토 대상):
  - r1 | AP 1 이상 공격시, 상대의 DP를 자신의 AP에 더해 HP를 직접 공격한다. | on_attack | AP 1 이상 | ∅ | opponent | ignore_dp | 직접공격 피해=자신 AP+상대 DP | this_attack | medium | DP를 더한 공격 산식

### X06706 | 스핑크스 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 방어무시 / 상대의 DP를 무시하고 HP를 직접공격한다. / 상성카드 : 대지의뿌리 / 상성효과 : AP+1
- 특수기술: 방어무시
- 현재 줄(검토 대상):
  - r1 | 상대의 DP를 무시하고 HP를 직접공격한다 | on_attack | ∅ | ∅ | opponent | ignore_dp | ∅ | this_attack | high | ∅
  - r2 | 상성효과 : AP+1 | passive | 상성카드=대지의뿌리 | ∅ | self | modify_stats | AP=+1 | while_on_field | medium | 상성 조건부

### X06710 | 다크조커 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 조롱공격 : AP1 이상으로 공격시 상대의 HP=1, 감소한 HP가 AP에 더해진다. / ☆ 상성효과 : HP+2, 코인확률 -10%. / ☆ 상성카드 : 조커카드.
- 특수기술: 조롱공격
- 현재 줄(검토 대상):
  - r1 | AP1 이상으로 공격시 상대의 HP=1 | on_attack | AP1 이상 | ∅ | opponent | set_stats | HP=1 | n_turns:1 | medium | 조롱공격 복합 효과
  - r2 | 감소한 HP가 AP에 더해진다 | on_attack | AP1 이상 | ∅ | self | modify_stats | AP=감소한 HP만큼 증가 | this_attack | medium | 조롱공격 복합 효과
  - r3 | HP+2 | passive | 상성카드=조커카드 | ∅ | self | modify_stats | HP=+2 | while_on_field | medium | 상성 조건부
  - r4 | 코인확률 -10% | passive | 상성카드=조커카드 | ∅ | self | modify_coin | coin_probability=-10% | while_on_field | medium | 상성 조건부

### X06715 | 드래곤나이트 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 용맹공격 / 자신보다 높거나 같은 레벨을 공격시 자신의 AP+1. / 상성카드 : 매직혼랜스(DP+1)
- 특수기술: 용맹공격
- 현재 줄(검토 대상):
  - r1 | 자신보다 높거나 같은 레벨을 공격시 자신의 AP+1 | on_attack | 대상 레벨이 자신 이상 | ∅ | self | modify_stats | AP=+1 | this_attack | high | ∅
  - r2 | 매직혼랜스(DP+1) | passive | 상성카드=매직혼랜스 | ∅ | self | modify_stats | DP=+1 | while_on_field | medium | 상성 조건부

### X06717 | 켄타스켈톤 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 용맹공격 : 자신보다 높거나 같은 레벨을 공격시 자신의 AP+1. / ☆ 상성효과 : AP+1. / ☆ 상성카드 : 스켈톤몸통.
- 특수기술: 용맹공격
- 현재 줄(검토 대상):
  - r1 | 자신보다 높거나 같은 레벨을 공격시 자신의 AP+1 | on_attack | 대상 레벨이 자신 이상 | ∅ | self | modify_stats | AP=+1 | this_attack | high | ∅
  - r2 | 상성효과 : AP+1 | passive | 상성카드=스켈톤몸통 | ∅ | self | modify_stats | AP=+1 | while_on_field | medium | 상성 조건부

### X06719 | 레인져 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 은폐공격 : 공격시 자신의 DP+1. / ☆ 상성효과 : 레인져 → 메탈팬더N : AP/HP+2, C+1, 코인확률+10%. / ☆ 상성카드 : 메탈팬더N.
- 특수기술: 은폐공격
- 현재 줄(검토 대상):
  - r1 | 공격시 자신의 DP+1 | on_attack | ∅ | ∅ | self | modify_stats | DP=+1 | this_attack | high | ∅
  - r2 | AP/HP+2 | passive | 상성카드=메탈팬더N | ∅ | self | modify_stats | AP=+2;HP=+2 | while_on_field | medium | 복합·상성 조건부
  - r3 | C+1 | passive | 상성카드=메탈팬더N | ∅ | self | modify_coin | coin=+1 | while_on_field | medium | 상성 조건부
  - r4 | 코인확률+10% | passive | 상성카드=메탈팬더N | ∅ | self | modify_coin | coin_probability=+10% | while_on_field | medium | 상성 조건부

### X06723 | 호러트리 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 공포공격 / 자신보다 낮거나 같은 레벨을 공격시 자신의 AP+1 / 듀얼 유닛과 아이템 카드는 핸드에서 소각장으로 버릴 경우 자신의 소환 소울에 구성된 유소울이 속성별로 각각 1씩 생성됩니다.
- 특수기술: 공포공격
- 현재 줄(검토 대상):
  - r1 | 자신보다 낮거나 같은 레벨을 공격시 자신의 AP+1 | on_attack | 대상 레벨이 자신 이하 | ∅ | self | modify_stats | AP=+1 | this_attack | high | ∅
  - r2 | 듀얼 유닛과 아이템 카드는 핸드에서 소각장으로 버릴 경우 자신의 소환 소울에 구성된 유소울이 속성별로 각각 1씩 생성됩니다 | on_discard | 듀얼 유닛 또는 아이템 카드를 핸드에서 소각장으로 버릴 경우 | ∅ | own_player | generate_soul | 소환 소울 구성 속성별 유소울 +1 | instant | medium | 복합·카드 유형별 속성 생성

### X06724 | 포레스스플릿 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 솔생성 : AP1 이상으로 공격시 자신의 속성 소울 1개를 다음턴에 추가한다. / ▶ 핸드에서 필드로 소환시 하급행운 상태가 1턴간 부여됩니다. / 하급행운 : 코인확률 +20%
- 특수기술: 솔생성
- 현재 줄(검토 대상):
  - r1 | AP1 이상으로 공격시 자신의 속성 소울 1개를 다음턴에 추가한다 | on_attack | AP1 이상 | ∅ | own_player | generate_soul | 자신의 속성 소울 +1 | n_turns:1 | high | ∅
  - r2 | 핸드에서 필드로 소환시 하급행운 상태가 1턴간 부여됩니다 | on_summon | 핸드에서 필드로 소환시 | ∅ | self | apply_status | 하급행운 | n_turns:1 | high | ∅
  - r3 | 코인확률 +20% | passive | 하급행운 상태 | ∅ | self | modify_coin | coin_probability=+20% | n_turns:1 | medium | 상태 효과

### X06728 | 아이스드래곤 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 아이스브레스 / AP3 이상 공격시 자신 AP-3, 적 필드 유닛전체는 자신의 AP가 절반(올림)이 된다.
- 특수기술: 아이스브레스
- 현재 줄(검토 대상):
  - r1 | AP3 이상 공격시 자신 AP-3 | on_attack | AP3 이상 | ∅ | self | modify_stats | AP=-3 | this_attack | high | ∅
  - r2 | 적 필드 유닛전체는 자신의 AP가 절반(올림)이 된다 | on_attack | AP3 이상 | ∅ | all_enemies | set_attack_power | AP=자신 AP의 절반(올림) | n_turns:1 | medium | 복합·절반 올림

### X06733 | 발키리 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 용맹공격 : 자신보다 높거나 같은 레벨을 공격시 자신의 AP+1. / ☆ 상성효과 : AC+1, AP/HP+1. / ☆ 상성카드 : 발키리검사.
- 특수기술: 용맹공격
- 현재 줄(검토 대상):
  - r1 | 자신보다 높거나 같은 레벨을 공격시 자신의 AP+1 | on_attack | 대상 레벨이 자신 이상 | ∅ | self | modify_stats | AP=+1 | this_attack | high | ∅
  - r2 | AC+1 | passive | 상성카드=발키리검사 | ∅ | self | modify_coin | ap_coin=+1 | while_on_field | medium | 상성 조건부
  - r3 | AP/HP+1 | passive | 상성카드=발키리검사 | ∅ | self | modify_stats | AP=+1;HP=+1 | while_on_field | medium | 복합·상성 조건부

### X06736 | 블루웨이브 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 실드오오라 / 자신 파괴시 자신 DP만큼 아군 행동가능 다음 유닛 1은 DP 상승, 행동가능 적 다음 유닛 1은 AP감소
- 특수기술: 실드오오라
- 현재 줄(검토 대상):
  - r1 | 자신 DP만큼 아군 행동가능 다음 유닛 1은 DP 상승 | on_destroy | 자신 파괴시 | ∅ | next_ally_field_unit | modify_stats | DP=자신 DP만큼 증가 | n_turns:1 | medium | 복합
  - r2 | 행동가능 적 다음 유닛 1은 AP감소 | on_destroy | 자신 파괴시 | ∅ | next_enemy_field_unit | modify_stats | AP 감소량=자신 DP | n_turns:1 | medium | 복합

### X06741 | 붉은매 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: ☆ 상성효과 : 붉은매 → 이블크로우N : AP/HP+2, DP+1, AC+1. / ☆ 상성카드 : 이블크로우N.
- 특수기술: 일반공격
- 현재 줄(검토 대상):
  - r1 | AP/HP+2, DP+1, AC+1 | passive | 상성카드=이블크로우N | ∅ | self | modify_stats | AP=+2;HP=+2;DP=+1 | while_on_field | medium | 복합·상성 조건부
  - r2 | AC+1 | passive | 상성카드=이블크로우N | ∅ | self | modify_coin | ap_coin=+1 | while_on_field | medium | 상성 조건부

### X06743 | 아머리노 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 돌진공격 / 상대를 공격시 자신의 AP에 DP를 더해 공격. / 상성카드 : 강철심장 / 상성효과 : HP+1
- 특수기술: 돌진공격
- 현재 줄(검토 대상):
  - r1 | 상대를 공격시 자신의 AP에 DP를 더해 공격 | on_attack | ∅ | ∅ | self | add_bonus_damage | 자신 DP만큼 추가 | this_attack | high | ∅
  - r2 | 상성효과 : HP+1 | passive | 상성카드=강철심장 | ∅ | self | modify_stats | HP=+1 | while_on_field | medium | 상성 조건부

### X06744 | 엔젤나이트 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 방어이용 / AP1 이상으로 공격시 상대의 DP를 자신의 AP에 더해 HP를 직접 공격한다. / 상성카드 : 천사의날개 (AP+1)
- 특수기술: 방어이용
- 현재 줄(검토 대상):
  - r1 | AP1 이상으로 공격시 상대의 DP를 자신의 AP에 더해 HP를 직접 공격한다 | on_attack | AP1 이상 | ∅ | opponent | ignore_dp | 자신 AP에 상대 DP를 더해 HP 직접 공격 | this_attack | medium | 복합·방어이용
  - r2 | 천사의날개 (AP+1) | passive | 상성카드=천사의날개 | ∅ | self | modify_stats | AP=+1 | while_on_field | medium | 상성 조건부

### X06745 | 세르셜가드 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: ▶ 해당 유닛은 상성을 가지고 있습니다. / 신성골렘 -> 세르셜가드 : AP/HP +2 / 세르셜가드 -> 신성골렘 : AP +2
- 특수기술: 골렘
- 현재 줄(검토 대상):
  - r1 | 신성골렘 -> 세르셜가드 : AP/HP +2 | passive | 신성골렘과 상성 | ∅ | self | modify_stats | AP=+2;HP=+2 | while_on_field | medium | 복합·상성 방향
  - r2 | 세르셜가드 -> 신성골렘 : AP +2 | passive | 세르셜가드와 상성 | ∅ | self | modify_stats | AP=+2 | while_on_field | medium | 상성 방향

### X06748 | 로어클라우드 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 워터퓨리 / 자신 파괴시, 아군 필드 맨 뒤에 폭풍우 1장 생성. 파도지대가 아닌 LP=1 지형 3개를 파도지대로 교체.
- 특수기술: 워터퓨리
- 현재 줄(검토 대상):
  - r1 | 자신 파괴시, 아군 필드 맨 뒤에 폭풍우 1장 생성 | on_destroy | 자신 파괴시 | ∅ | ally_empty_slot | create_card | 폭풍우 1장, 맨 뒤 | instant | medium | 맨 뒤 소환
  - r2 | 파도지대가 아닌 LP=1 지형 3개를 파도지대로 교체 | on_destroy | 자신 파괴시 | ∅ | ally_backfield_terrain | transform_card | 파도지대가 아닌 LP=1 지형 최대 3개를 파도지대로 교체 | instant | medium | 복합·조건 지형 선택

### X06750 | 드래곤테이머 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 드래곤테이밍 / 자신 레벨 이상의 야수에게 데미지를 주면 그 유닛을 아군 필드 다음 위치로 이동.
- 특수기술: 드래곤테이밍
- 현재 줄(검토 대상):
  - r1 | 자신 레벨 이상의 야수에게 데미지를 주면 그 유닛을 아군 필드 다음 위치로 이동 | on_damaged | 자신 레벨 이상의 야수에게 데미지를 주면 | ∅ | next_ally_field_unit | move_card | 대상 야수를 아군 필드 다음 위치로 이동 | instant | medium | 복합·대상 레벨 조건

### X06753 | 드워프캐논병 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 방패파괴 / AP1 이상으로 공격시 상대의 DP=0 / 듀얼 유닛과 아이템 카드는 핸드에서 소각장으로 버릴 경우 자신의 소환 소울에 구성된 유소울이 속성별로 각각 1씩 생성됩니다.
- 특수기술: 방패파괴
- 현재 줄(검토 대상):
  - r1 | AP1 이상으로 공격시 상대의 DP=0 | on_attack | AP1 이상 | ∅ | opponent | set_stats | DP=0 | n_turns:1 | high | ∅
  - r2 | 듀얼 유닛과 아이템 카드는 핸드에서 소각장으로 버릴 경우 자신의 소환 소울에 구성된 유소울이 속성별로 각각 1씩 생성됩니다 | on_discard | 듀얼 유닛 또는 아이템 카드를 핸드에서 소각장으로 버릴 경우 | ∅ | own_player | generate_soul | 소환 소울 구성 속성별 유소울 +1 | instant | medium | 복합·카드 유형별 속성 생성

### X06754 | 본켈피 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 돌진공격 / 상대를 공격시 자신의 AP에 DP를 더해 공격. / 듀얼 유닛과 아이템 카드는 핸드에서 소각장으로 버릴 경우 자신의 소환 소울에 구성된 유소울이 속성별로 각각 1씩 생성됩니다.
- 특수기술: 돌진공격
- 현재 줄(검토 대상):
  - r1 | 상대를 공격시 자신의 AP에 DP를 더해 공격 | on_attack | ∅ | ∅ | self | add_bonus_damage | 자신 DP만큼 추가 | this_attack | high | ∅
  - r2 | 듀얼 유닛과 아이템 카드는 핸드에서 소각장으로 버릴 경우 자신의 소환 소울에 구성된 유소울이 속성별로 각각 1씩 생성됩니다 | on_discard | 듀얼 유닛 또는 아이템 카드를 핸드에서 소각장으로 버릴 경우 | ∅ | own_player | generate_soul | 소환 소울 구성 속성별 유소울 +1 | instant | medium | 복합·카드 유형별 속성 생성

### X06755 | 프라이트너 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 자폭공격 / 자신의 AP/DP/HP를 모두 더해서 공격한다. 공격후 소멸. / 듀얼 유닛과 아이템 카드는 핸드에서 소각장으로 버릴 경우 자신의 소환 소울에 구성된 유소울이 속성별로 각각 1씩 생성됩니다.
- 특수기술: 자폭공격
- 현재 줄(검토 대상):
  - r1 | 자신의 AP/DP/HP를 모두 더해서 공격한다 | on_attack | ∅ | ∅ | opponent | add_bonus_damage | AP+DP+HP 합산 공격 | this_attack | medium | 복합·자폭공격
  - r2 | 공격후 소멸 | on_attack | ∅ | ∅ | self | destroy | ∅ | instant | high | ∅
  - r3 | 듀얼 유닛과 아이템 카드는 핸드에서 소각장으로 버릴 경우 자신의 소환 소울에 구성된 유소울이 속성별로 각각 1씩 생성됩니다 | on_discard | 듀얼 유닛 또는 아이템 카드를 핸드에서 소각장으로 버릴 경우 | ∅ | own_player | generate_soul | 소환 소울 구성 속성별 유소울 +1 | instant | medium | 복합·카드 유형별 속성 생성

### X06756 | 네리스 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 어택브레스 : AP 1 이상으로 공격시 아군 핸드 유닛 1에 AP+1 을 한다 / 듀얼 유닛과 아이템 카드는 핸드에서 소각장으로 버릴 경우 자신의 소환 소울에 구성된 유소울이 속성별로 각각 1씩 생성됩니다.
- 특수기술: 어택브레스
- 현재 줄(검토 대상):
  - r1 | AP 1 이상으로 공격시 아군 핸드 유닛 1에 AP+1 을 한다 | on_attack | AP 1 이상 | ∅ | ally_hand_unit_one | modify_stats | AP=+1 | hand_then_1turn | high | 기간정리1210:핸드유닛스탯(필드 올리기 전까지 유지, 올린 뒤 1턴 후 원복)
  - r2 | 듀얼 유닛과 아이템 카드는 핸드에서 소각장으로 버릴 경우 자신의 소환 소울에 구성된 유소울이 속성별로 각각 1씩 생성됩니다 | on_discard | 듀얼 유닛 또는 아이템 카드를 핸드에서 소각장으로 버릴 경우 | ∅ | own_player | generate_soul | 소환 소울 구성 속성별 유소울 +1 | instant | medium | 복합·카드 유형별 속성 생성

### X06757 | 냉염의정령 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 듀얼 유닛과 아이템 카드는 핸드에서 소각장으로 버릴 경우 자신의 소환 소울에 구성된 유소울이 속성별로 각각 1씩 생성됩니다. / ▶ 냉염의정령 -> 루베릭 : AP+2. / ▶ 루베릭 -> 냉염의정령 : AP+2, HP+1.
- 특수기술: 일반공격
- 현재 줄(검토 대상):
  - r1 | 듀얼 유닛과 아이템 카드는 핸드에서 소각장으로 버릴 경우 자신의 소환 소울에 구성된 유소울이 속성별로 각각 1씩 생성됩니다 | on_discard | 듀얼 유닛 또는 아이템 카드를 핸드에서 소각장으로 버릴 경우 | ∅ | own_player | generate_soul | 소환 소울 구성 속성별 유소울 +1 | instant | medium | 복합·카드 유형별 속성 생성
  - r2 | 냉염의정령 -> 루베릭 : AP+2 | passive | 냉염의정령과 루베릭의 상성 | ∅ | self | modify_stats | AP=+2 | while_on_field | medium | 상성 방향
  - r3 | 루베릭 -> 냉염의정령 : AP+2, HP+1 | passive | 루베릭과 냉염의정령의 상성 | ∅ | self | modify_stats | AP=+2;HP=+1 | while_on_field | medium | 복합·상성 방향

### X06758 | 파이어퍼펫 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 광분공격 / 공격시 자신의 HP=1, 감소한 HP가 AP에 더해진다.(추가데미지) / 듀얼 유닛과 아이템 카드는 핸드에서 소각장으로 버릴 경우 자신의 소환 소울에 구성된 유소울이 속성별로 각각 1씩 생성됩니다.
- 특수기술: 광분공격
- 현재 줄(검토 대상):
  - r1 | 공격시 자신의 HP=1 | on_attack | ∅ | ∅ | self | set_stats | HP=1 | this_attack | medium | 광분공격 복합 효과
  - r2 | 감소한 HP가 AP에 더해진다.(추가데미지) | on_attack | ∅ | ∅ | self | add_bonus_damage | 감소한 HP만큼 추가데미지 | this_attack | medium | 광분공격 복합 효과
  - r3 | 듀얼 유닛과 아이템 카드는 핸드에서 소각장으로 버릴 경우 자신의 소환 소울에 구성된 유소울이 속성별로 각각 1씩 생성됩니다 | on_discard | 듀얼 유닛 또는 아이템 카드를 핸드에서 소각장으로 버릴 경우 | ∅ | own_player | generate_soul | 소환 소울 구성 속성별 유소울 +1 | instant | medium | 복합·카드 유형별 속성 생성

### X06759 | 스틸피쉬 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 관통공격 / AP1 이상으로 공격시 상대의 DP도 깎는다. / 듀얼 유닛과 아이템 카드는 핸드에서 소각장으로 버릴 경우 자신의 소환 소울에 구성된 유소울이 속성별로 각각 1씩 생성됩니다.
- 특수기술: 관통공격
- 현재 줄(검토 대상):
  - r1 | AP1 이상으로 공격시 상대의 DP도 깎는다 | on_attack | AP1 이상 | ∅ | opponent | pierce_dp | ∅ | this_attack | high | ∅
  - r2 | 듀얼 유닛과 아이템 카드는 핸드에서 소각장으로 버릴 경우 자신의 소환 소울에 구성된 유소울이 속성별로 각각 1씩 생성됩니다 | on_discard | 듀얼 유닛 또는 아이템 카드를 핸드에서 소각장으로 버릴 경우 | ∅ | own_player | generate_soul | 소환 소울 구성 속성별 유소울 +1 | instant | medium | 복합·카드 유형별 속성 생성

### X06760 | 크렘린 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: ☆ 상성효과 : 크렘린 → 데블코볼드N : AP/HP+2, DC-1. / ☆ 상성카드 : 데블코볼드N.
- 특수기술: 일반공격
- 현재 줄(검토 대상):
  - r1 | AP/HP+2 | passive | 상성카드=데블코볼드N | ∅ | self | modify_stats | AP=+2;HP=+2 | while_on_field | medium | 복합·상성 조건부
  - r2 | DC-1 | passive | 상성카드=데블코볼드N | ∅ | self | modify_coin | dp_coin=-1 | while_on_field | medium | 상성 조건부

### X06761 | 타락천사 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: ☆ 상성카드 : 타락천사의검 , 귀족의관. / ☆ 상성효과 : HP+1 / HC-1 / HP+1 , AP+1
- 특수기술: 일반공격
- 현재 줄(검토 대상):
  - r1 | 상성효과 : HP+1 | passive | 상성카드=타락천사의검 | ∅ | self | modify_stats | HP=+1 | while_on_field | medium | 상성 조건부
  - r2 | HC-1 | passive | 상성카드=귀족의관 | ∅ | self | modify_coin | hp_coin=-1 | while_on_field | medium | 상성 조건부
  - r3 | HP+1 , AP+1 | passive | 상성카드=귀족의관 | ∅ | self | modify_stats | HP=+1;AP=+1 | while_on_field | medium | 복합·상성 조건부

### X06765 | 실버드래곤 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 공포공격 / 자신보다 낮거나 같은 레벨을 공격시 자신의 AP+1 / ☆ 상성카드 : 강철용의비늘, 강철심장 / ☆ 상성효과 : AP+2 / HP+1 , HP+1
- 특수기술: 공포공격
- 현재 줄(검토 대상):
  - r1 | 자신보다 낮거나 같은 레벨을 공격시 자신의 AP+1 | on_attack | 대상 레벨이 자신 이하 | ∅ | self | modify_stats | AP=+1 | this_attack | high | ∅
  - r2 | AP+2 / HP+1 | passive | 상성카드=강철용의비늘 | ∅ | self | modify_stats | AP=+2;HP=+1 | while_on_field | medium | 복합·상성
  - r3 | HP+1 | passive | 상성카드=강철심장 | ∅ | self | modify_stats | HP=+1 | while_on_field | medium | 상성

### X06767 | 아크엔젤 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 용맹공격 / 자신보다 높거나 같은 레벨을 공격시 자신의 AP+1. / ☆ 상성카드: 천사장의증표, 크리스탈벨 / ☆ 상성효과 : AP+1 / HP+2 , AP+1 / HP+1
- 특수기술: 용맹공격
- 현재 줄(검토 대상):
  - r1 | 자신보다 높거나 같은 레벨을 공격시 자신의 AP+1 | on_attack | 대상 레벨이 자신 이상 | ∅ | self | modify_stats | AP=+1 | this_attack | high | ∅
  - r2 | AP+1 / HP+2 | passive | 상성카드=천사장의증표 | ∅ | self | modify_stats | AP=+1;HP=+2 | while_on_field | medium | 복합·상성
  - r3 | AP+1 / HP+1 | passive | 상성카드=크리스탈벨 | ∅ | self | modify_stats | AP=+1;HP=+1 | while_on_field | medium | 복합·상성

### X06769 | 콰지트 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 시체파기 / 상대를 소멸시키면 자신의 코인 앞면 수만큼 적 소각장 아래부터의 유닛카드를 자신 소각장 맨 위로 이동.
- 특수기술: 시체파기
- 현재 줄(검토 대상):
  - r1 | 상대를 소멸시키면 자신의 코인 앞면 수만큼 적 소각장 아래부터의 유닛카드를 자신 소각장 맨 위로 이동 | on_destroy | 상대를 소멸시키면 | ∅ | enemy_discard_pile | move_card | 코인 앞면 수만큼 적 소각장 유닛을 자신의 소각장 맨 위로 이동 | instant | medium | 복합·이동 수 산식

### X06770 | 마계대장군 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 관통무시 / AP 1 이상으로 공격시 상대 DP를 무시하고 HP를 직접 공격한 뒤 적 필드 유닛1,2의 DP를 자신의 AP 절반(올림)만큼 감소.
- 특수기술: 관통무시
- 현재 줄(검토 대상):
  - r1 | 상대 DP를 무시하고 HP를 직접 공격한 뒤 | on_attack | AP 1 이상 | ∅ | opponent | ignore_dp | ∅ | this_attack | medium | 복합·관통무시
  - r2 | 적 필드 유닛1,2의 DP를 자신의 AP 절반(올림)만큼 감소 | on_attack | AP 1 이상 | ∅ | enemy_field_unit_1 | modify_stats | DP=-자신 AP 절반(올림) | n_turns:1 | medium | 복합
  - r3 | 적 필드 유닛1,2의 DP를 자신의 AP 절반(올림)만큼 감소 | on_attack | AP 1 이상 | ∅ | enemy_field_unit_2 | modify_stats | DP=-자신 AP 절반(올림) | n_turns:1 | medium | 복합

### X06777 | 데스브링거 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: ☆ 상성효과 : 데스브링거 → 호러브링거N : AP/HP+2, DP+1. / ☆ 상성카드 : 호러브링거N, 콜트휘리언.
- 특수기술: 일반공격
- 현재 줄(검토 대상):
  - r1 | AP/HP+2, DP+1 | passive | 상성카드=호러브링거N | ∅ | self | modify_stats | AP=+2;HP=+2;DP=+1 | while_on_field | medium | 복합·상성

### X06778 | 코볼드 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 방패파괴 / AP1 이상으로 공격시 상대의 DP=0 / 상성카드 : 마그마웍 / 상성효과 : AP+1
- 특수기술: 방패파괴
- 현재 줄(검토 대상):
  - r1 | AP1 이상으로 공격시 상대의 DP=0 | on_attack | AP1 이상 | ∅ | opponent | set_stats | DP=0 | n_turns:1 | high | ∅
  - r2 | 상성효과 : AP+1 | passive | 상성카드=마그마웍 | ∅ | self | modify_stats | AP=+1 | while_on_field | medium | 상성

### X06781 | 미스트나이트 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 은폐공격 / 공격시 자신의 DP+1 / 상성카드 : 얼음투구 / 상성효과 : AP/HP+1, 코인확률+5%
- 특수기술: 은폐공격
- 현재 줄(검토 대상):
  - r1 | 공격시 자신의 DP+1 | on_attack | ∅ | ∅ | self | modify_stats | DP=+1 | this_attack | high | ∅
  - r2 | AP/HP+1, 코인확률+5% | passive | 상성카드=얼음투구 | ∅ | self | modify_stats | AP=+1;HP=+1 | while_on_field | medium | 복합·상성
  - r3 | 코인확률+5% | passive | 상성카드=얼음투구 | ∅ | self | modify_coin | coin_probability=+5% | while_on_field | medium | 상성

### X06782 | 그린뮤턴트 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 공포공격 : 자신보다 낮거나 같은 레벨을 공격시 자신의 AP+1. / ☆ 상성효과 : 그린뮤턴트 → 태세킬러N : AP+2, HP+3, DC-1, 코인확률+10%. / ☆ 상성카드 : 태세킬러N.
- 특수기술: 공포공격
- 현재 줄(검토 대상):
  - r1 | 자신보다 낮거나 같은 레벨을 공격시 자신의 AP+1 | on_attack | 대상 레벨이 자신 이하 | ∅ | self | modify_stats | AP=+1 | this_attack | high | ∅
  - r2 | AP+2, HP+3 | passive | 상성카드=태세킬러N | ∅ | self | modify_stats | AP=+2;HP=+3 | while_on_field | medium | 복합·상성
  - r3 | DC-1 | passive | 상성카드=태세킬러N | ∅ | self | modify_coin | dp_coin=-1 | while_on_field | medium | 상성
  - r4 | 코인확률+10% | passive | 상성카드=태세킬러N | ∅ | self | modify_coin | coin_probability=+10% | while_on_field | medium | 상성

### X06784 | 헬크리처 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 용맹공격 : 자신보다 높거나 같은 레벨을 공격시 자신의 AP+1. / ☆ 상성효과 : / 헬크리처 → 카오틱비스트N : AP/DP/HP+1, C+1, / 카오틱비스트N → 헬크리처 : AP/DP/HP+1, C+1. / ☆ 상성카드 : 카오틱비스트N.
- 특수기술: 용맹공격
- 현재 줄(검토 대상):
  - r1 | 자신보다 높거나 같은 레벨을 공격시 자신의 AP+1 | on_attack | 대상 레벨이 자신 이상 | ∅ | self | modify_stats | AP=+1 | this_attack | high | ∅
  - r2 | AP/DP/HP+1, C+1 | passive | 상성카드=카오틱비스트N | ∅ | self | modify_stats | AP=+1;DP=+1;HP=+1 | while_on_field | medium | 복합·상성
  - r3 | C+1 | passive | 상성카드=카오틱비스트N | ∅ | self | modify_coin | coin=+1 | while_on_field | medium | 상성
  - r4 | AP/DP/HP+1, C+1 | passive | 상성카드=헬크리처 | ∅ | self | modify_stats | AP=+1;DP=+1;HP=+1 | while_on_field | medium | 복합·상성 방향
  - r5 | C+1 | passive | 상성카드=헬크리처 | ∅ | self | modify_coin | coin=+1 | while_on_field | medium | 상성 방향

### X06785 | 제브라유니콘 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 관통공격 : AP1 이상으로 공격시 상대의 DP도 깎는다. / ☆ 상성효과 : 제브라유니콘 → 블랙유니콘N : AP/HP+2, 코인확률+10%. / ☆ 상성카드 : 블랙유니콘N.
- 특수기술: 관통공격
- 현재 줄(검토 대상):
  - r1 | AP1 이상으로 공격시 상대의 DP도 깎는다 | on_attack | AP1 이상 | ∅ | opponent | pierce_dp | ∅ | this_attack | high | ∅
  - r2 | AP/HP+2, 코인확률+10% | passive | 상성카드=블랙유니콘N | ∅ | self | modify_stats | AP=+2;HP=+2 | while_on_field | medium | 복합·상성
  - r3 | 코인확률+10% | passive | 상성카드=블랙유니콘N | ∅ | self | modify_coin | coin_probability=+10% | while_on_field | medium | 상성

### X06787 | 레페르투스 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 환상봉인 / AP 1이상으로 공격시, 적 유닛이 상태보유 유닛이면 AP/DP=0. / ※ 환상봉인 스킬 부여는 7월 20일 정기점검시간을 통해 이뤄집니다. 현재 게임중에선 일반공격으로 적용되고 있습니다. 이용에 불편을 드려 죄송합니다.
- 특수기술: 환상봉인
- 현재 줄(검토 대상):
  - r1 | AP 1이상으로 공격시, 적 유닛이 상태보유 유닛이면 AP/DP=0 | on_attack | AP 1이상, 적 유닛이 상태보유 유닛 | ∅ | opponent | set_stats | AP=0;DP=0 | n_turns:1 | medium | 복합·상태 조건

### X06790 | 물의정령술사 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 방어이용 : AP1 이상으로 공격시 상대의 DP를 자신의 AP에 더해 HP를 직접 공격한다. / ☆ 상성효과 : / 물의정령술사 → 선더닛시N : AP/HP+2, DP+1, 코인률+10%, / 선더닛시N → 물의정령술사 : AP/HP+2, DP+1, AC+1. / ☆ 상성카드 : 선더닛시N.
- 특수기술: 방어이용
- 현재 줄(검토 대상):
  - r1 | AP1 이상으로 공격시 상대의 DP를 자신의 AP에 더해 HP를 직접 공격한다. | on_attack | AP 1 이상으로 공격 | ∅ | enemy_field_unit_1 | pierce_dp | 공격 피해=자신 AP+상대 DP | this_attack | high | 방어이용
  - r2 | 물의정령술사 → 선더닛시N : AP/HP+2, DP+1 | passive | 상성카드=선더닛시N | ∅ | self | modify_stats | AP/HP+2, DP+1 | while_on_field | medium | 상성효과
  - r3 | 코인률+10% | passive | 상성카드=선더닛시N | ∅ | self | modify_coin | coin_rate=+10% | while_on_field | medium | 상성효과
  - r4 | 선더닛시N → 물의정령술사 : AP/HP+2, DP+1 | passive | 상성카드=선더닛시N | ∅ | self | modify_stats | AP/HP+2, DP+1 | while_on_field | medium | 상성효과
  - r5 | AC+1. | passive | 상성카드=선더닛시N | ∅ | self | modify_coin | ap_coin=+1 | while_on_field | medium | 상성효과

### X06791 | 구름의정령 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: ☆ 상성효과 : 구름의정령 → 태양의정령N : AP/DP/HP+1, C+1. / ☆ 상성카드 : 태양의정령N.
- 특수기술: 일반공격
- 현재 줄(검토 대상):
  - r1 | AP/DP/HP+1 | passive | 상성카드=태양의정령N | ∅ | self | modify_stats | AP=+1;DP=+1;HP=+1 | while_on_field | medium | 복합·상성
  - r2 | C+1 | passive | 상성카드=태양의정령N | ∅ | self | modify_coin | coin=+1 | while_on_field | medium | 상성

### X06792 | 루비아머 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 자이언트킬링 / 자신 파괴시, 상대 유닛의 공방체 합이 20 초과이면 상대 유닛도 함께 파괴. / ※ 환상봉인 스킬 부여는 7월 20일 정기점검시간을 통해 이뤄집니다. 현재 게임중에선 일반공격으로 적용되고 있습니다. 이용에 불편을 드려 죄송합니다.
- 특수기술: 자이언트킬링
- 현재 줄(검토 대상):
  - r1 | 자신 파괴시, 상대 유닛의 공방체 합이 20 초과이면 상대 유닛도 함께 파괴 | on_destroy | 자신 파괴시, 상대 유닛의 공방체 합이 20 초과 | ∅ | opponent | destroy | ∅ | instant | medium | 복합·조건부

### X06793 | 켄타엔젤 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 매료공격 / 공격시 상대에게 데미지를 주지 못한 경우에 상대 AP=0 / 상성카드 : 천사의날개 (AP+1)
- 특수기술: 매료공격
- 현재 줄(검토 대상):
  - r1 | 공격시 상대에게 데미지를 주지 못한 경우에 상대 AP=0 | on_attack | 상대에게 데미지를 주지 못한 경우 | ∅ | opponent | set_attack_power | AP=0 | n_turns:1 | high | ∅
  - r2 | 천사의날개 (AP+1) | passive | 상성카드=천사의날개 | ∅ | self | modify_stats | AP=+1 | while_on_field | medium | 상성

### X06794 | 산타클로스 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: ▶ 상성효과 / 산타클로스 → 산타걸 : DP+1, HP+2 / 산타걸 → 산타클로스 : AP/DP/HP+1
- 특수기술: 일반공격
- 현재 줄(검토 대상):
  - r1 | DP+1, HP+2 | passive | 산타클로스와 산타걸 상성 | ∅ | self | modify_stats | DP=+1;HP=+2 | while_on_field | medium | 복합·방향
  - r2 | AP/DP/HP+1 | passive | 산타걸과 산타클로스 상성 | ∅ | self | modify_stats | AP=+1;DP=+1;HP=+1 | while_on_field | medium | 복합·방향

### X06795 | 나이트라이더 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 저주공격 : AP1 이상으로 공격시 상대 AP-2 , DP-2. / ☆ 상성효과 : 데스솔콜렉터 → 나이트라이더N : AP+2, HP+3, AC+1, 나이트라이더N → 데스솔콜렉터 : AP+2, HP+3, AC+2. / ☆ 상성카드 : 데스솔콜렉터.
- 특수기술: 저주공격
- 현재 줄(검토 대상):
  - r1 | AP1 이상으로 공격시 상대 AP-2 , DP-2 | on_attack | AP1 이상 | ∅ | opponent | modify_stats | AP=-2;DP=-2 | n_turns:1 | medium | 복합
  - r2 | AP+2, HP+3, AC+1 | passive | 상성카드=데스솔콜렉터 | ∅ | self | modify_stats | AP=+2;HP=+3 | while_on_field | medium | 복합·상성
  - r3 | AC+1 | passive | 상성카드=데스솔콜렉터 | ∅ | self | modify_coin | ap_coin=+1 | while_on_field | medium | 상성
  - r4 | AP+2, HP+3, AC+2 | passive | 상성카드=나이트라이더N | ∅ | self | modify_stats | AP=+2;HP=+3 | while_on_field | medium | 복합·상성 방향
  - r5 | AC+2 | passive | 상성카드=나이트라이더N | ∅ | self | modify_coin | ap_coin=+2 | while_on_field | medium | 상성
