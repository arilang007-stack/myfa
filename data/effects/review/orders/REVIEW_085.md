# REVIEW_085 — 효과 17개 재검수 (X08469 ~ X08742, 종류: 유닛)

이 작업은 **이미 만들어진 효과 표를 원문과 다시 대조해 틀린 곳을 찾는 일**이다. 새로 분류하는 일이 아니다. 이전 맥락은 없다고 생각하고 아래 순서를 **번호대로** 따른다.

## 순서
1. **`data/effects/review/REVIEW_RULES.md`를 끝까지 읽는다.** 판정 기준·오류 유형·출력 형식이 거기 있다. (읽지 않고 시작하면 결과를 쓸 수 없다.)
2. **`data/effects/orders/LITE_RULES.md`를 끝까지 읽는다.** 허용 값(trigger/target/operation/duration)과 확정 규칙이 거기 있다.
3. 이 파일 아래의 ID 블록을 **위에서부터 하나씩** 읽는다. 블록마다 REVIEW_RULES 3장의 순서(원문 조각 나누기 → 조각마다 대응 줄 찾기 → 줄 점검 → 판정)를 **실제로 수행**한다. 코드·키워드 검색으로 자동 판정하지 않는다.
4. ID마다 판정 한 줄을 `data/effects/review/results/REVIEW_085_verdict.csv`에 쓴다 (OK / FIX / ASK).
5. FIX인 ID는 **그 ID의 줄 전체를 고친 버전**으로 `data/effects/review/results/REVIEW_085_fixrows.csv`에 쓴다 (12열 표준 형식, REVIEW_RULES 6장).
6. 제출 전에 REVIEW_RULES 8장의 자체 점검을 한다.
7. `data/effects/PROGRESS.md` 맨 아래에 한 줄 추가하고, 작업 브랜치 `chatgpt-workspace`에만 저장한다(`main`은 읽기 전용). 그다음 **멈추고** 보고한다. 다음 주문서는 사용자가 지시할 때만 시작한다.

- 결과 파일 1: `data/effects/review/results/REVIEW_085_verdict.csv`
- 결과 파일 2: `data/effects/review/results/REVIEW_085_fixrows.csv` (FIX가 하나도 없으면 헤더만 있는 파일)
- 보고 형식(한 줄): `REVIEW_085 완료. ID 17/17, OK a / FIX b / ASK c, 불확실: X0….`
- 이 파일에 있는 ID만 다룬다. 다른 ID·다른 파일의 내용을 가져와 섞지 않는다.

## 줄 표기법
현재 줄은 `r번호 | source_span | trigger | condition | cost | target | operation | value | duration | confidence | note` 순서다. `∅`는 빈칸이다. 원문의 `/`는 카드 위 줄바꿈 자리이므로 문장을 이어서 읽는다.

---

### X08469 | 오베론 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 마일리지상점이동 / 환상제어 : AP 1이상으로 공격시, 적유닛이 상태보유 유닛이면 AP/DP=0, HP=1 / 기선제압 : 적군이 아군보다 이하 레벨일 경우 데미지를 1 덜 받는다. / ▶ 해당 유닛은 소환시 하급 디바상태를 무한턴 부여되어 소환됩니다. / ★ 하급 디바상태 : 적군 백필드 지형중 자신의 속성과 다른 속성의 지형이 존재하면 HP +1 / ▶ 해당 카드는 동일한 이름의 오베론 카드와 덱 수량이 다른 카드로서, 해당 카드가 먼저 덱에 들어가고 그 뒤에 4U 오베론이 덱에 들어갈 경우 오베론의 덱 수량은 4이며, 4U 오베론이 덱에 먼저 들어가고 1U 오베론이 들어가는 경우 오베론의 덱 수량은 1입니다.
- 특수기술: 환상제어/기선제압
- 현재 줄(검토 대상):
  - r1 | 적유닛이 상태보유 유닛이면 AP/DP=0, HP=1 | on_attack | AP 1 이상 공격; 적 유닛 상태 보유 | ∅ | enemy_field_unit_1 | set_stats | AP=0, DP=0, HP=1 | this_attack | high | 환상제어
  - r2 | 하급 디바상태를 무한턴 부여되어 소환 | on_summon | ∅ | ∅ | self | apply_status | 하급 디바상태 무한턴 | persistent | high | ∅

### X08470 | 옵스페리어 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 마일리지상점이동 / 강철화 : AP2 이상으로 공격시 자신의 AP -2, DP +1 HP +1 한다. / 기선제압 : 적군이 아군보다 이하 레벨일 경우 데미지를 1 덜 받는다. / ▶ 해당 유닛은 소환시 하급 디바상태를 무한턴 부여되어 소환됩니다. / ★ 하급 디바상태 : 적군 백필드 지형중 자신의 속성과 다른 속성의 지형이 존재하면 HP +1
- 특수기술: 강철화/기선제압
- 현재 줄(검토 대상):
  - r1 | 자신의 AP -2, DP +1 HP +1 한다 | on_attack | AP 2 이상 공격 | ∅ | self | modify_stats | AP-2, DP+1, HP+1 | this_attack | high | 강철화
  - r2 | 하급 디바상태를 무한턴 부여되어 소환 | on_summon | ∅ | ∅ | self | apply_status | 하급 디바상태 무한턴 | persistent | high | ∅

### X08471 | 카알 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 마일리지상점이동 / 방패파괴 : AP1 이상으로 공격시 상대의 DP=0 / 기선제압 : 적군이 아군보다 이하 레벨일 경우 데미지를 1 덜 받는다. / ▶ 해당 유닛은 소환시 하급 디바상태를 무한턴 부여되어 소환됩니다. / ★ 하급 디바상태 : 적군 백필드 지형중 자신의 속성과 다른 속성의 지형이 존재하면 HP +1
- 특수기술: 방패파괴/기선제압
- 현재 줄(검토 대상):
  - r1 | 상대의 DP=0 | on_attack | AP 1 이상 공격 | ∅ | enemy_field_unit_1 | set_stats | DP=0 | this_attack | high | 방패파괴
  - r2 | 하급 디바상태를 무한턴 부여되어 소환 | on_summon | ∅ | ∅ | self | apply_status | 하급 디바상태 무한턴 | persistent | high | ∅

### X08484 | 필살의검사 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 마일리지상점이동 / 일격필살 : AP1이상으로 공격시, 적 유니트 코인이 모두 앞 면이면 상대유닛 파괴. / ▶ 공방체 수치나 코인에 T기호가 있는 경우는 턴 일의자리수에 따라 해당 수치가 결정됩니다. / ▶ 해당 카드는 몬스터레이스 이벤트에서 얻으실 수 있습니다.
- 특수기술: 일격필살
- 현재 줄(검토 대상):
  - r1 | 적 유니트 코인이 모두 앞 면이면 상대유닛 파괴 | on_attack | AP 1 이상 공격; 적 유닛 코인 모두 앞면 | ∅ | enemy_field_unit_1 | destroy | 상대 유닛 파괴 | this_attack | high | 일격필살

### X08520 | 라이락스 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 마일리지상점이동 / ② 카드변환소에서 변환 가능 ◆ 카드변환소 / 초음파 : AP 1 이상 공격시, 적 행동가능 다음 유닛은 AP, DP-3. / 극지의영혼 : 자신 파괴시, 적 필드 2번 슬롯에 극지대 인첸트를 장착시킨다. / ★ 섀도우오라(상태제거) : ●● - 적 필드의 상태를 보유한 유닛1의 모든 상태를 제거한다.
- 특수기술: 초음파/극지의영혼
- 현재 줄(검토 대상):
  - r1 | 적 행동가능 다음 유닛은 AP, DP-3 | on_attack | AP 1 이상 공격 | ∅ | next_enemy_field_unit | modify_stats | AP-3, DP-3 | this_attack | high | 초음파
  - r2 | 자신 파괴시, 적 필드 2번 슬롯에 극지대 인첸트를 장착 | on_destroy | 자신 파괴시 | ∅ | slot_enchant | equip_card | 극지대 인첸트; 적 필드 슬롯2 | instant | high | 극지의영혼
  - r3 | 적 필드의 상태를 보유한 유닛1의 모든 상태를 제거 | activated | 섀도우오라 상태제거 소울 ●● 지불; 상태 보유 적 유닛 존재 | ●● | enemy_field_unit_1 | remove_status | 대상 모든 상태 제거 | instant | high | 상태제거

### X08532 | 라오 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 마일리지상점이동 / 저주공격 : AP1 이상으로 공격시 상대 AP-2 , DP-2 / ★ 해당 유닛은 소환시 트랜스포메이션 상태가 무한턴 부여되어 소환됩니다. / ★ 트랜스포메이션 : 아군 필드 유닛수가 적 필드 유닛수 미만이면 기선제압 방어기술 추가 부여, 아군 필드 유닛수가 적 필드 유닛수 초과면 레벨+1 후 AP/HP+1, 아군 필드 유닛수가 적 필드 유닛수와 같으면 레벨+1, AP/HP+1, 기선제압 방어기술 추가 부여.
- 특수기술: 저주공격
- 현재 줄(검토 대상):
  - r1 | 상대 AP-2 , DP-2 | on_attack | AP 1 이상 공격 | ∅ | enemy_field_unit_1 | modify_stats | AP-2, DP-2 | this_attack | high | 저주공격
  - r2 | 트랜스포메이션 상태가 무한턴 부여되어 소환 | on_summon | ∅ | ∅ | self | apply_status | 트랜스포메이션 상태 무한턴 | persistent | high | ∅
  - r3 | 아군 필드 유닛수가 적 필드 유닛수 미만이면 | on_status_start | 트랜스포메이션 상태; 아군 필드 유닛 수<적 필드 유닛 수 | ∅ | self | grant_skill | 기선제압 방어기술 추가 | persistent | high | 트랜스포메이션
  - r4 | 적 필드 유닛수 초과면 레벨+1 후 | on_status_start | 트랜스포메이션 상태; 아군 필드 유닛 수>적 필드 유닛 수 | ∅ | self | modify_level | 레벨+1 | persistent | high | 트랜스포메이션
  - r5 | AP/HP+1 | on_status_start | 트랜스포메이션 상태; 아군 필드 유닛 수>적 필드 유닛 수 | ∅ | self | modify_stats | AP+1, HP+1 | persistent | high | 트랜스포메이션
  - r6 | 아군 필드 유닛수가 적 필드 유닛수와 같으면 레벨+1, | on_status_start | 트랜스포메이션 상태; 양측 필드 유닛 수 동일 | ∅ | self | modify_level | 레벨+1 | persistent | high | 트랜스포메이션
  - r7 | AP/HP+1, 기선제압 방어기술 추가 부여 | on_status_start | 트랜스포메이션 상태; 양측 필드 유닛 수 동일 | ∅ | self | modify_stats | AP+1, HP+1 | persistent | high | 트랜스포메이션
  - r8 | 기선제압 방어기술 추가 부여 | on_status_start | 트랜스포메이션 상태; 양측 필드 유닛 수 동일 | ∅ | self | grant_skill | 기선제압 방어기술 추가 | persistent | high | 트랜스포메이션

### X08535 | 아로스아벨 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 마일리지상점이동 / 방어무시 : 상대의 DP를 무시하고 HP를 직접 공격한다. / ★ 해당 유닛은 소환시 트랜스포메이션 상태가 무한턴 부여되어 소환됩니다. / ★ 트랜스포메이션 : 아군 필드 유닛수가 적 필드 유닛수 미만이면 기선제압 방어기술 추가 부여, 아군 필드 유닛수가 적 필드 유닛수 초과면 레벨+1 후 AP/HP+1, 아군 필드 유닛수가 적 필드 유닛수와 같으면 레벨+1, AP/HP+1, 기선제압 방어기술 추가 부여.
- 특수기술: 방어무시
- 현재 줄(검토 대상):
  - r1 | 상대의 DP를 무시하고 HP를 직접 공격한다 | on_attack | ∅ | ∅ | enemy_field_unit_1 | pierce_dp | DP 무시 후 HP 직접 공격 | this_attack | high | 방어무시
  - r2 | 트랜스포메이션 상태가 무한턴 부여되어 소환 | on_summon | ∅ | ∅ | self | apply_status | 트랜스포메이션 상태 무한턴 | persistent | high | ∅
  - r3 | 아군 필드 유닛수가 적 필드 유닛수 미만이면 | on_status_start | 트랜스포메이션 상태; 아군 필드 유닛 수<적 필드 유닛 수 | ∅ | self | grant_skill | 기선제압 방어기술 추가 | persistent | high | 트랜스포메이션
  - r4 | 적 필드 유닛수 초과면 레벨+1 후 | on_status_start | 트랜스포메이션 상태; 아군 필드 유닛 수>적 필드 유닛 수 | ∅ | self | modify_level | 레벨+1 | persistent | high | 트랜스포메이션
  - r5 | AP/HP+1 | on_status_start | 트랜스포메이션 상태; 아군 필드 유닛 수>적 필드 유닛 수 | ∅ | self | modify_stats | AP+1, HP+1 | persistent | high | 트랜스포메이션
  - r6 | 아군 필드 유닛수가 적 필드 유닛수와 같으면 레벨+1, | on_status_start | 트랜스포메이션 상태; 양측 필드 유닛 수 동일 | ∅ | self | modify_level | 레벨+1 | persistent | high | 트랜스포메이션
  - r7 | AP/HP+1, 기선제압 방어기술 추가 부여 | on_status_start | 트랜스포메이션 상태; 양측 필드 유닛 수 동일 | ∅ | self | modify_stats | AP+1, HP+1 | persistent | high | 트랜스포메이션
  - r8 | 기선제압 방어기술 추가 부여 | on_status_start | 트랜스포메이션 상태; 양측 필드 유닛 수 동일 | ∅ | self | grant_skill | 기선제압 방어기술 추가 | persistent | high | 트랜스포메이션

### X08536 | 다이엔 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 마일리지상점이동 / 강철화 : AP2 이상으로 공격시 자신의 AP -2, DP +1 HP +1 한다. / ★ 해당 유닛은 소환시 트랜스포메이션 상태가 무한턴 부여되어 소환됩니다. / ★ 트랜스포메이션 : 아군 필드 유닛수가 적 필드 유닛수 미만이면 기선제압 방어기술 추가 부여, 아군 필드 유닛수가 적 필드 유닛수 초과면 레벨+1 후 AP/HP+1, 아군 필드 유닛수가 적 필드 유닛수와 같으면 레벨+1, AP/HP+1, 기선제압 방어기술 추가 부여.
- 특수기술: 강철화
- 현재 줄(검토 대상):
  - r1 | 자신의 AP -2, DP +1 HP +1 한다 | on_attack | AP 2 이상 공격 | ∅ | self | modify_stats | AP-2, DP+1, HP+1 | this_attack | high | 강철화
  - r2 | 트랜스포메이션 상태가 무한턴 부여되어 소환 | on_summon | ∅ | ∅ | self | apply_status | 트랜스포메이션 상태 무한턴 | persistent | high | ∅
  - r3 | 아군 필드 유닛수가 적 필드 유닛수 미만이면 | on_status_start | 트랜스포메이션 상태; 아군 필드 유닛 수<적 필드 유닛 수 | ∅ | self | grant_skill | 기선제압 방어기술 추가 | persistent | high | 트랜스포메이션
  - r4 | 적 필드 유닛수 초과면 레벨+1 후 | on_status_start | 트랜스포메이션 상태; 아군 필드 유닛 수>적 필드 유닛 수 | ∅ | self | modify_level | 레벨+1 | persistent | high | 트랜스포메이션
  - r5 | AP/HP+1 | on_status_start | 트랜스포메이션 상태; 아군 필드 유닛 수>적 필드 유닛 수 | ∅ | self | modify_stats | AP+1, HP+1 | persistent | high | 트랜스포메이션
  - r6 | 아군 필드 유닛수가 적 필드 유닛수와 같으면 레벨+1, | on_status_start | 트랜스포메이션 상태; 양측 필드 유닛 수 동일 | ∅ | self | modify_level | 레벨+1 | persistent | high | 트랜스포메이션
  - r7 | AP/HP+1, 기선제압 방어기술 추가 부여 | on_status_start | 트랜스포메이션 상태; 양측 필드 유닛 수 동일 | ∅ | self | modify_stats | AP+1, HP+1 | persistent | high | 트랜스포메이션
  - r8 | 기선제압 방어기술 추가 부여 | on_status_start | 트랜스포메이션 상태; 양측 필드 유닛 수 동일 | ∅ | self | grant_skill | 기선제압 방어기술 추가 | persistent | high | 트랜스포메이션

### X08537 | 루도비쿠스 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 마일리지상점이동 / 석화공격 : AP1 이상으로 공격시 상대는 AP=0, DP+1. / ★ 해당 유닛은 소환시 트랜스포메이션 상태가 무한턴 부여되어 소환됩니다. / ★ 트랜스포메이션 : 아군 필드 유닛수가 적 필드 유닛수 미만이면 기선제압 방어기술 추가 부여, 아군 필드 유닛수가 적 필드 유닛수 초과면 레벨+1 후 AP/HP+1, 아군 필드 유닛수가 적 필드 유닛수와 같으면 레벨+1, AP/HP+1, 기선제압 방어기술 추가 부여.
- 특수기술: 석화공격
- 현재 줄(검토 대상):
  - r1 | 상대는 AP=0, DP+1 | on_attack | AP 1 이상 공격 | ∅ | enemy_field_unit_1 | set_stats | AP=0, DP+1 | this_attack | high | 석화공격
  - r2 | 트랜스포메이션 상태가 무한턴 부여되어 소환 | on_summon | ∅ | ∅ | self | apply_status | 트랜스포메이션 상태 무한턴 | persistent | high | ∅
  - r3 | 아군 필드 유닛수가 적 필드 유닛수 미만이면 | on_status_start | 트랜스포메이션 상태; 아군 필드 유닛 수<적 필드 유닛 수 | ∅ | self | grant_skill | 기선제압 방어기술 추가 | persistent | high | 트랜스포메이션
  - r4 | 적 필드 유닛수 초과면 레벨+1 후 | on_status_start | 트랜스포메이션 상태; 아군 필드 유닛 수>적 필드 유닛 수 | ∅ | self | modify_level | 레벨+1 | persistent | high | 트랜스포메이션
  - r5 | AP/HP+1 | on_status_start | 트랜스포메이션 상태; 아군 필드 유닛 수>적 필드 유닛 수 | ∅ | self | modify_stats | AP+1, HP+1 | persistent | high | 트랜스포메이션
  - r6 | 아군 필드 유닛수가 적 필드 유닛수와 같으면 레벨+1, | on_status_start | 트랜스포메이션 상태; 양측 필드 유닛 수 동일 | ∅ | self | modify_level | 레벨+1 | persistent | high | 트랜스포메이션
  - r7 | AP/HP+1, 기선제압 방어기술 추가 부여 | on_status_start | 트랜스포메이션 상태; 양측 필드 유닛 수 동일 | ∅ | self | modify_stats | AP+1, HP+1 | persistent | high | 트랜스포메이션
  - r8 | 기선제압 방어기술 추가 부여 | on_status_start | 트랜스포메이션 상태; 양측 필드 유닛 수 동일 | ∅ | self | grant_skill | 기선제압 방어기술 추가 | persistent | high | 트랜스포메이션

### X08538 | 미스골드 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 마일리지상점이동 / 순화능력 : AP1 이상으로 공격시 상대 AP가 5 이상이면 공격 후 상대 AP/DP=0. / ★ 해당 유닛은 소환시 트랜스포메이션 상태가 무한턴 부여되어 소환됩니다. / ★ 트랜스포메이션 : 아군 필드 유닛수가 적 필드 유닛수 미만이면 기선제압 방어기술 추가 부여, 아군 필드 유닛수가 적 필드 유닛수 초과면 레벨+1 후 AP/HP+1, 아군 필드 유닛수가 적 필드 유닛수와 같으면 레벨+1, AP/HP+1, 기선제압 방어기술 추가 부여.
- 특수기술: 순화능력
- 현재 줄(검토 대상):
  - r1 | 상대 AP가 5 이상이면 공격 후 상대 AP/DP=0 | on_attack | AP 1 이상 공격; 상대 AP≥5 | ∅ | enemy_field_unit_1 | set_stats | AP=0, DP=0 | this_attack | high | 순화능력
  - r2 | 트랜스포메이션 상태가 무한턴 부여되어 소환 | on_summon | ∅ | ∅ | self | apply_status | 트랜스포메이션 상태 무한턴 | persistent | high | ∅
  - r3 | 아군 필드 유닛수가 적 필드 유닛수 미만이면 | on_status_start | 트랜스포메이션 상태; 아군 필드 유닛 수<적 필드 유닛 수 | ∅ | self | grant_skill | 기선제압 방어기술 추가 | persistent | high | 트랜스포메이션
  - r4 | 적 필드 유닛수 초과면 레벨+1 후 | on_status_start | 트랜스포메이션 상태; 아군 필드 유닛 수>적 필드 유닛 수 | ∅ | self | modify_level | 레벨+1 | persistent | high | 트랜스포메이션
  - r5 | AP/HP+1 | on_status_start | 트랜스포메이션 상태; 아군 필드 유닛 수>적 필드 유닛 수 | ∅ | self | modify_stats | AP+1, HP+1 | persistent | high | 트랜스포메이션
  - r6 | 아군 필드 유닛수가 적 필드 유닛수와 같으면 레벨+1, | on_status_start | 트랜스포메이션 상태; 양측 필드 유닛 수 동일 | ∅ | self | modify_level | 레벨+1 | persistent | high | 트랜스포메이션
  - r7 | AP/HP+1, 기선제압 방어기술 추가 부여 | on_status_start | 트랜스포메이션 상태; 양측 필드 유닛 수 동일 | ∅ | self | modify_stats | AP+1, HP+1 | persistent | high | 트랜스포메이션
  - r8 | 기선제압 방어기술 추가 부여 | on_status_start | 트랜스포메이션 상태; 양측 필드 유닛 수 동일 | ∅ | self | grant_skill | 기선제압 방어기술 추가 | persistent | high | 트랜스포메이션

### X08551 | 핀테일 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: ★ 탈렌티움소드 : 적 1 파괴시, 자신에게 탈렌티움 아이템을 장착시키고, 공격기술을 영구히 일반공격으로 변경한다. / ★ 탈렌티움 : ○○○, +3 / 0 / +3.▶ 섀도우오라(촉매) ●● : 자신이 장착한 탈렌티움 아이템을 파괴한 후, AP/HP 3 영구증가
- 특수기술: 탈렌티움소드/탈렌티움
- 현재 줄(검토 대상):
  - r1 | 적 1 파괴시, 자신에게 탈렌티움 아이템을 장착시키고 | on_kill | 적 유닛 1 파괴 | ∅ | self | equip_card | 탈렌티움 | instant | high | ∅
  - r2 | 공격기술을 영구히 일반공격으로 변경한다 | on_kill | 적 유닛 1 파괴 | ∅ | self | replace_skill | 공격기술=일반공격 | permanent | high | ∅
  - r3 | ○○○, +3 / 0 / +3 | passive | ∅ | ∅ | equipped_unit | modify_stats | AP+3,DP+0,HP+3 | while_equipped | high | ∅
  - r4 | 자신이 장착한 탈렌티움 아이템을 파괴한 후, AP/HP 3 영구증가 | activated | 탈렌티움 장착 | ∅ | self | modify_stats | AP+3,HP+3 | permanent | high | ∅

### X08596 | 방황하는영웅 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 환상제거 : AP 1이상으로 공격시, 적 유닛이 상태보유 유닛이면 해당 상태를 영구히 제거 / ▶ 3차 강화 카드는 만능능력 유닛으로 아이템 착용에 있어서 제한이 없습니다. / ▶ 3차 강화 카드는 자기 레벨 미만의 아이템을 장착할 때 소울을 지불하지 않습니다.
- 특수기술: 환상제거
- 현재 줄(검토 대상):
  - r1 | AP 1이상으로 공격시, 적 유닛이 상태보유 유닛이면 해당 상태를 영구히 제거 | on_attack | AP 1 이상; 적 유닛이 상태 보유 | ∅ | enemy_field_unit_1 | remove_status | 상태 제거 | permanent | high | ∅
  - r2 | 3차 강화 카드는 만능능력 유닛으로 아이템 착용에 있어서 제한이 없습니다. | passive | ∅ | ∅ | self | equip_rule | 아이템 장착 제한 없음 | while_on_field | high | ∅
  - r3 | 자기 레벨 미만의 아이템을 장착할 때 소울을 지불하지 않습니다 | on_equip | 아이템 레벨 < 자신 레벨 | ∅ | equipped_unit | equip_rule | 자기 레벨 미만 아이템 장착 소울 비용 0 | while_equipped | high | ∅

### X08598 | 들풀의전령 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 방어무시 : 상대의 DP를 무시하고 HP를 직접공격한다. / ▶ 1차강화능력 : 핸드에서 소각장으로 버릴 경우 사용가능한 무소울 1을 생성.
- 특수기술: 방어무시
- 현재 줄(검토 대상):
  - r1 | 상대의 DP를 무시하고 HP를 직접공격한다. | on_attack | ∅ | ∅ | opponent | ignore_dp | ∅ | this_attack | high | ∅
  - r2 | 핸드에서 소각장으로 버릴 경우 사용가능한 무소울 1을 생성. | on_discard | 핸드에서 소각장으로 버릴 경우 | ∅ | own_player | generate_soul | 사용 가능한 무소울 +1 | instant | high | ∅

### X08621 | 그린루나 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: ★ 장거리공격 : AP 1 이상으로 공격시 상대에게 데미지를 주면 반격받지 않는다. / ★ 환상폭발 : 자신 파괴시, 상대가 상태보유 유닛이면 파괴.▶ 소환시 포비든코스트 상태가 1턴 부여후 해제됩니다. / ★ 포비든코스트 : 상태 발동시, 아군 백필드 생성 유소울이 2종류 이상이면 자신 유지비 영구 2 증가
- 특수기술: 장거리공격/환상폭발
- 현재 줄(검토 대상):
  - r1 | AP 1 이상으로 공격시 상대에게 데미지를 주면 반격받지 않는다 | on_attack | AP 1 이상 공격; 상대에게 데미지를 줌 | ∅ | enemy_field_unit_1 | no_counterattack | 반격 없음 | this_attack | high | ∅
  - r2 | 자신 파괴시, 상대가 상태보유 유닛이면 파괴 | on_destroy | 상대가 상태보유 유닛 | ∅ | enemy_field_unit_1 | destroy | 상대 유닛 파괴 | instant | high | ∅
  - r3 | 소환시 포비든코스트 상태가 1턴 부여후 해제됩니다 | on_summon | ∅ | ∅ | self | apply_status | 포비든코스트 | n_turns:1 | high | ∅
  - r4 | 아군 백필드 생성 유소울이 2종류 이상이면 자신 유지비 영구 2 증가 | on_status_start | 아군 백필드 생성 유소울 2종류 이상 | ∅ | self | modify_upkeep | 유지비+2 | permanent | high | ∅

### X08623 | 윈드블레이드 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: ★ 돌진공격 : 상대를 공격시 자신의 AP에 DP를 더해 공격. / ★ 환상폭발 : 자신 파괴시, 상대가 상태보유 유닛이면 파괴.▶ 소환시 포비든코스트 상태가 1턴 부여후 해제됩니다. / ★ 포비든코스트 : 상태 발동시, 아군 백필드 생성 유소울이 2종류 이상이면 자신 유지비 영구 2 증가
- 특수기술: 돌진공격/환상폭발
- 현재 줄(검토 대상):
  - r1 | 상대를 공격시 자신의 AP에 DP를 더해 공격 | on_attack | ∅ | ∅ | self | add_bonus_damage | 자신 DP만큼 추가 공격력 | this_attack | high | ∅
  - r2 | 자신 파괴시, 상대가 상태보유 유닛이면 파괴 | on_destroy | 상대가 상태보유 유닛 | ∅ | enemy_field_unit_1 | destroy | 상대 유닛 파괴 | instant | high | ∅
  - r3 | 소환시 포비든코스트 상태가 1턴 부여후 해제됩니다 | on_summon | ∅ | ∅ | self | apply_status | 포비든코스트 | n_turns:1 | high | ∅
  - r4 | 아군 백필드 생성 유소울이 2종류 이상이면 자신 유지비 영구 2 증가 | on_status_start | 아군 백필드 생성 유소울 2종류 이상 | ∅ | self | modify_upkeep | 유지비+2 | permanent | high | ∅

### X08740 | 방랑구울 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 마일리지상점이동 / ② 카드변환소에서 변환 가능 ◆ 카드변환소 / 저주공격 : AP 1 이상으로 공격시 상대 AP-2 , DP-2. / ▶ 해당 유닛은 강한증오부여 섀도우스킬을 가지고 있습니다. / ▶ 섀도우스킬(강한증오) : ○○ - 자신에게 강한증오 방어기술을 영구히 추가로 부여한다. / ▶ 강한증오 : 자신 파괴시, 적 필드 유닛 전체의 AP/HP를 1 감소시킨다.
- 특수기술: 저주공격/강한증오
- 현재 줄(검토 대상):
  - r1 | 저주공격 : AP 1 이상으로 공격시 상대 AP-2 , DP-2. | on_attack | AP 1 이상 공격 | ∅ | enemy_field_unit_1 | modify_stats | AP-2, DP-2 | n_turns:1 | high | 주능력만 1차 기입; 원문에 병기된 부가 능력·상태·상성 효과의 행 분리 미완료
  - r2 | 섀도우스킬(강한증오) : ○○ - 자신에게 강한증오 방어기술을 영구히 추가로 부여한다. | activated | ∅ | ∅ | self | grant_skill | 강한증오 방어기술 | permanent | high | 보조 능력 및 상태 효과
  - r3 | 강한증오 : 자신 파괴시, 적 필드 유닛 전체의 AP/HP를 1 감소시킨다. | on_destroy | ∅ | ∅ | all_enemies | modify_stats | AP/HP-1 | n_turns:1 | high | 보조 능력 및 상태 효과

### X08742 | 크레니아 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 마일리지상점이동 / ② 카드변환소에서 변환 가능 ◆ 카드변환소 / 공격복제 : AP 1 이상으로 공격시 상대의 AP로 공격한다. / ▶ 해당 유닛은 강한증오부여 섀도우스킬을 가지고 있습니다. / ▶ 섀도우스킬(강한증오) : ○○ - 자신에게 강한증오 방어기술을 영구히 추가로 부여한다. / ▶ 강한증오 : 자신 파괴시, 적 필드 유닛 전체의 AP/HP를 1 감소시킨다.
- 특수기술: 공격복제/강한증오
- 현재 줄(검토 대상):
  - r1 | 공격복제 : AP 1 이상으로 공격시 상대의 AP로 공격한다. | on_attack | AP 1 이상 공격 | ∅ | enemy_field_unit_1 | set_attack_power | 상대 AP로 공격 | this_attack | high | 주능력만 1차 기입; 원문에 병기된 부가 능력·상태·상성 효과의 행 분리 미완료
  - r2 | 섀도우스킬(강한증오) : ○○ - 자신에게 강한증오 방어기술을 영구히 추가로 부여한다. | activated | ∅ | ∅ | self | grant_skill | 강한증오 방어기술 | permanent | high | 보조 능력 및 상태 효과
  - r3 | 강한증오 : 자신 파괴시, 적 필드 유닛 전체의 AP/HP를 1 감소시킨다. | on_destroy | ∅ | ∅ | all_enemies | modify_stats | AP/HP-1 | n_turns:1 | high | 보조 능력 및 상태 효과
