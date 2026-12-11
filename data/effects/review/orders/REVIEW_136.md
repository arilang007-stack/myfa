# REVIEW_136 — 효과 35개 재검수 (X08316 ~ X08352, 종류: 유닛)

이 작업은 **이미 만들어진 효과 표를 원문과 다시 대조해 틀린 곳을 찾는 일**이다. 새로 분류하는 일이 아니다. 이전 맥락은 없다고 생각하고 아래 순서를 **번호대로** 따른다.

## 순서
1. **`data/effects/review/REVIEW_RULES.md`를 끝까지 읽는다.** 판정 기준·오류 유형·출력 형식이 거기 있다. (읽지 않고 시작하면 결과를 쓸 수 없다.)
2. **`data/effects/orders/LITE_RULES.md`를 끝까지 읽는다.** 허용 값(trigger/target/operation/duration)과 확정 규칙이 거기 있다.
3. 이 파일 아래의 ID 블록을 **위에서부터 하나씩** 읽는다. 블록마다 REVIEW_RULES 3장의 순서(원문 조각 나누기 → 조각마다 대응 줄 찾기 → 줄 점검 → 판정)를 **실제로 수행**한다. 코드·키워드 검색으로 자동 판정하지 않는다.
4. ID마다 판정 한 줄을 `data/effects/review/results/REVIEW_136_verdict.csv`에 쓴다 (OK / FIX / ASK).
5. FIX인 ID는 **그 ID의 줄 전체를 고친 버전**으로 `data/effects/review/results/REVIEW_136_fixrows.csv`에 쓴다 (12열 표준 형식, REVIEW_RULES 6장).
6. 제출 전에 REVIEW_RULES 8장의 자체 점검을 한다.
7. `data/effects/PROGRESS.md` 맨 아래에 한 줄 추가하고, 작업 브랜치 `chatgpt-workspace`에만 저장한다(`main`은 읽기 전용). 그다음 **멈추고** 보고한다. 다음 주문서는 사용자가 지시할 때만 시작한다.

- 결과 파일 1: `data/effects/review/results/REVIEW_136_verdict.csv`
- 결과 파일 2: `data/effects/review/results/REVIEW_136_fixrows.csv` (FIX가 하나도 없으면 헤더만 있는 파일)
- 보고 형식(한 줄): `REVIEW_136 완료. ID 35/35, OK a / FIX b / ASK c, 불확실: X0….`
- 이 파일에 있는 ID만 다룬다. 다른 ID·다른 파일의 내용을 가져와 섞지 않는다.

## 줄 표기법
현재 줄은 `r번호 | source_span | trigger | condition | cost | target | operation | value | duration | confidence | note` 순서다. `∅`는 빈칸이다. 원문의 `/`는 카드 위 줄바꿈 자리이므로 문장을 이어서 읽는다.

---

### X08316 | 리에야 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 화염공격 : AP1 이상으로 공격시 상대는 DP-1, HP-1(DP에 막힐 시 무효) / 기선제압 : 적군이 아군보다 이하 레벨일 경우 데미지를 1 덜 받는다. / ▶ 해당 유닛은 필드에 소환시 게더마인드 상태가 무한턴 부여되어 소환됩니다. / ★ 게더마인드 : 턴의 십의 자리수만큼 자신의 유지비를 증가시키고, 자신의 유지비만큼 공체가 증가한다. / ※ 상태는 소울코스트시 오른쪽부터 적용되므로, 새로이 열사상태를 부여할 경우 열사상태가 게더마인드 상태의 적용 이후 적용됩니다.
- 특수기술: 화염공격/기선제압
- 현재 줄(검토 대상):
  - r1 | 상대는 DP-1, HP-1 | on_attack | AP 1 이상 공격; DP에 막히지 않음 | ∅ | enemy_field_unit_1 | modify_stats | DP-1, HP-1 | this_attack | medium | 화염공격
  - r2 | 적군이 아군보다 이하 레벨일 경우 데미지를 1 덜 받는다 | on_damaged | 공격자 레벨≤자신 레벨 | ∅ | self | reduce_damage_taken | 받는 피해-1 | this_attack | high | 기선제압
  - r3 | 게더마인드 상태가 무한턴 부여되어 소환 | on_summon | ∅ | ∅ | self | apply_status | 게더마인드 상태 무한턴 | persistent | high | ∅
  - r4 | 턴의 십의 자리수만큼 자신의 유지비를 증가 | on_soul_cost | 게더마인드 상태 보유 | ∅ | self | modify_upkeep | 유지비 증가량=현재 턴의 십의 자리수 | persistent | medium | 게더마인드
  - r5 | 자신의 유지비만큼 공체가 증가한다 | on_soul_cost | 게더마인드 상태 보유 | ∅ | self | modify_stats | AP/HP 증가량=자신의 유지비 | persistent | medium | 게더마인드

### X08317 | 제티레이 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 방어무시 : 상대의 DP를 무시하고 HP를 직접공격한다. / 기선제압 : 적군이 아군보다 이하 레벨일 경우 데미지를 1 덜 받는다. / ▶ 해당 유닛은 필드에 소환시 게더마인드 상태가 무한턴 부여되어 소환됩니다. / ★ 게더마인드 : 턴의 십의 자리수만큼 자신의 유지비를 증가시키고, 자신의 유지비만큼 공체가 증가한다. / ※ 상태는 소울코스트시 오른쪽부터 적용되므로, 새로이 열사상태를 부여할 경우 열사상태가 게더마인드 상태의 적용 이후 적용됩니다.
- 특수기술: 방어무시/기선제압
- 현재 줄(검토 대상):
  - r1 | 상대의 DP를 무시하고 HP를 직접공격한다. | on_attack | ∅ | ∅ | enemy_field_unit_1 | pierce_dp | DP 무시 후 HP 직접 공격 | this_attack | high | 방어무시
  - r2 | 적군이 아군보다 이하 레벨일 경우 데미지를 1 덜 받는다 | on_damaged | 공격자 레벨≤자신 레벨 | ∅ | self | reduce_damage_taken | 받는 피해-1 | this_attack | high | 기선제압
  - r3 | 게더마인드 상태가 무한턴 부여되어 소환 | on_summon | ∅ | ∅ | self | apply_status | 게더마인드 상태 무한턴 | persistent | high | ∅
  - r4 | 턴의 십의 자리수만큼 자신의 유지비를 증가 | on_soul_cost | 게더마인드 상태 보유 | ∅ | self | modify_upkeep | 유지비 증가량=현재 턴의 십의 자리수 | persistent | medium | 게더마인드
  - r5 | 자신의 유지비만큼 공체가 증가한다 | on_soul_cost | 게더마인드 상태 보유 | ∅ | self | modify_stats | AP/HP 증가량=자신의 유지비 | persistent | medium | 게더마인드

### X08318 | 에니브호와 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 방어이용 : AP1 이상으로 공격시 상대의 DP를 자신의 AP에 더해 HP를 직접 공격한다. / 기선제압 : 적군이 아군보다 이하 레벨일 경우 데미지를 1 덜 받는다. / ▶ 해당 유닛은 필드에 소환시 게더마인드 상태가 무한턴 부여되어 소환됩니다. / ★ 게더마인드 : 턴의 십의 자리수만큼 자신의 유지비를 증가시키고, 자신의 유지비만큼 공체가 증가한다. / ※ 상태는 소울코스트시 오른쪽부터 적용되므로, 새로이 열사상태를 부여할 경우 열사상태가 게더마인드 상태의 적용 이후 적용됩니다.
- 특수기술: 방어이용/기선제압
- 현재 줄(검토 대상):
  - r1 | 상대의 DP를 자신의 AP에 더해 HP를 직접 공격 | on_attack | AP 1 이상 공격 | ∅ | enemy_field_unit_1 | deal_damage | 공격력=자신 AP+상대 DP; HP 직접 공격 | this_attack | medium | 방어이용
  - r2 | 적군이 아군보다 이하 레벨일 경우 데미지를 1 덜 받는다 | on_damaged | 공격자 레벨≤자신 레벨 | ∅ | self | reduce_damage_taken | 받는 피해-1 | this_attack | high | 기선제압
  - r3 | 게더마인드 상태가 무한턴 부여되어 소환 | on_summon | ∅ | ∅ | self | apply_status | 게더마인드 상태 무한턴 | persistent | high | ∅
  - r4 | 턴의 십의 자리수만큼 자신의 유지비를 증가 | on_soul_cost | 게더마인드 상태 보유 | ∅ | self | modify_upkeep | 유지비 증가량=현재 턴의 십의 자리수 | persistent | medium | 게더마인드
  - r5 | 자신의 유지비만큼 공체가 증가한다 | on_soul_cost | 게더마인드 상태 보유 | ∅ | self | modify_stats | AP/HP 증가량=자신의 유지비 | persistent | medium | 게더마인드

### X08319 | 유에피 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 기술봉쇄 : AP1 이상으로 공격시 상대의 특수기술이 일반기술로 바뀐다. / 기선제압 : 적군이 아군보다 이하 레벨일 경우 데미지를 1 덜 받는다. / ▶ 해당 유닛은 필드에 소환시 게더마인드 상태가 무한턴 부여되어 소환됩니다. / ★ 게더마인드 : 턴의 십의 자리수만큼 자신의 유지비를 증가시키고, 자신의 유지비만큼 공체가 증가한다. / ※ 상태는 소울코스트시 오른쪽부터 적용되므로, 새로이 열사상태를 부여할 경우 열사상태가 게더마인드 상태의 적용 이후 적용됩니다.
- 특수기술: 기술봉쇄/기선제압
- 현재 줄(검토 대상):
  - r1 | 상대의 특수기술이 일반기술로 바뀐다 | on_attack | AP 1 이상 공격 | ∅ | enemy_field_unit_1 | replace_skill | 특수기술→일반기술 | this_attack | high | 기술봉쇄
  - r2 | 적군이 아군보다 이하 레벨일 경우 데미지를 1 덜 받는다 | on_damaged | 공격자 레벨≤자신 레벨 | ∅ | self | reduce_damage_taken | 받는 피해-1 | this_attack | high | 기선제압
  - r3 | 게더마인드 상태가 무한턴 부여되어 소환 | on_summon | ∅ | ∅ | self | apply_status | 게더마인드 상태 무한턴 | persistent | high | ∅
  - r4 | 턴의 십의 자리수만큼 자신의 유지비를 증가 | on_soul_cost | 게더마인드 상태 보유 | ∅ | self | modify_upkeep | 유지비 증가량=현재 턴의 십의 자리수 | persistent | medium | 게더마인드
  - r5 | 자신의 유지비만큼 공체가 증가한다 | on_soul_cost | 게더마인드 상태 보유 | ∅ | self | modify_stats | AP/HP 증가량=자신의 유지비 | persistent | medium | 게더마인드

### X08320 | 이팜노브 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 환상봉인 : AP 1이상으로 공격시, 적 유닛이 상태보유 유닛이면 AP/DP=0. / 기선제압 : 적군이 아군보다 이하 레벨일 경우 데미지를 1 덜 받는다. / ▶ 해당 유닛은 필드에 소환시 게더마인드 상태가 무한턴 부여되어 소환됩니다. / ★ 게더마인드 : 턴의 십의 자리수만큼 자신의 유지비를 증가시키고, 자신의 유지비만큼 공체가 증가한다. / ※ 상태는 소울코스트시 오른쪽부터 적용되므로, 새로이 열사상태를 부여할 경우 열사상태가 게더마인드 상태의 적용 이후 적용됩니다.
- 특수기술: 환상봉인/기선제압
- 현재 줄(검토 대상):
  - r1 | 적 유닛이 상태보유 유닛이면 AP/DP=0 | on_attack | AP 1 이상 공격; 적 유닛 상태 보유 | ∅ | enemy_field_unit_1 | set_stats | AP=0, DP=0 | this_attack | high | 환상봉인
  - r2 | 적군이 아군보다 이하 레벨일 경우 데미지를 1 덜 받는다 | on_damaged | 공격자 레벨≤자신 레벨 | ∅ | self | reduce_damage_taken | 받는 피해-1 | this_attack | high | 기선제압
  - r3 | 게더마인드 상태가 무한턴 부여되어 소환 | on_summon | ∅ | ∅ | self | apply_status | 게더마인드 상태 무한턴 | persistent | high | ∅
  - r4 | 턴의 십의 자리수만큼 자신의 유지비를 증가 | on_soul_cost | 게더마인드 상태 보유 | ∅ | self | modify_upkeep | 유지비 증가량=현재 턴의 십의 자리수 | persistent | medium | 게더마인드
  - r5 | 자신의 유지비만큼 공체가 증가한다 | on_soul_cost | 게더마인드 상태 보유 | ∅ | self | modify_stats | AP/HP 증가량=자신의 유지비 | persistent | medium | 게더마인드

### X08321 | 익시 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 관통공격 : AP1 이상으로 공격시 상대의 DP도 깎는다. / 기선제압 : 적군이 아군보다 이하 레벨일 경우 데미지를 1 덜 받는다. / ▶ 해당 유닛은 필드에 소환시 게더마인드 상태가 무한턴 부여되어 소환됩니다. / ★ 게더마인드 : 턴의 십의 자리수만큼 자신의 유지비를 증가시키고, 자신의 유지비만큼 공체가 증가한다. / ※ 상태는 소울코스트시 오른쪽부터 적용되므로, 새로이 열사상태를 부여할 경우 열사상태가 게더마인드 상태의 적용 이후 적용됩니다.
- 특수기술: 관통공격/기선제압
- 현재 줄(검토 대상):
  - r1 | 상대의 DP도 깎는다 | on_attack | AP 1 이상 공격 | ∅ | enemy_field_unit_1 | pierce_dp | HP 피해와 함께 DP 감소 | this_attack | medium | 관통공격
  - r2 | 적군이 아군보다 이하 레벨일 경우 데미지를 1 덜 받는다 | on_damaged | 공격자 레벨≤자신 레벨 | ∅ | self | reduce_damage_taken | 받는 피해-1 | this_attack | high | 기선제압
  - r3 | 게더마인드 상태가 무한턴 부여되어 소환 | on_summon | ∅ | ∅ | self | apply_status | 게더마인드 상태 무한턴 | persistent | high | ∅
  - r4 | 턴의 십의 자리수만큼 자신의 유지비를 증가 | on_soul_cost | 게더마인드 상태 보유 | ∅ | self | modify_upkeep | 유지비 증가량=현재 턴의 십의 자리수 | persistent | medium | 게더마인드
  - r5 | 자신의 유지비만큼 공체가 증가한다 | on_soul_cost | 게더마인드 상태 보유 | ∅ | self | modify_stats | AP/HP 증가량=자신의 유지비 | persistent | medium | 게더마인드

### X08322 | 마릴 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 환상봉인 : AP 1이상으로 공격시, 적 유닛이 상태보유 유닛이면 AP/DP=0. / 기술차단 : 자신 파괴시, 적 유닛 1,2에게 중급망각 상태 2턴 부여. / ★ 중급망각상태 : 일반공격 기술 부여, -코인 1증가, 나머지 코인 1감소
- 특수기술: 환상봉인/기술차단
- 현재 줄(검토 대상):
  - r1 | AP 1이상으로 공격시, 적 유닛이 상태보유 유닛이면 AP/DP=0. | on_attack | AP 1이상, 적 유닛이 상태보유 유닛 | ∅ | opponent | set_stats | AP=0;DP=0 | n_turns:1 | medium | 조건부
  - r2 | 자신 파괴시, 적 유닛 1,2에게 중급망각 상태 2턴 부여. | on_destroy | 자신 파괴시 | ∅ | enemy_field_unit_1 | apply_status | 중급망각 2턴 | n_turns:2 | medium | 대상 분리
  - r3 | 자신 파괴시, 적 유닛 1,2에게 중급망각 상태 2턴 부여. | on_destroy | 자신 파괴시 | ∅ | enemy_field_unit_2 | apply_status | 중급망각 2턴 | n_turns:2 | medium | 대상 분리

### X08323 | 테블라후 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 주문제압 : AP1이상으로 공격시 상대가 마법이면 공격 후 상대 AP,DP=0,HP=1. / 기술차단 : 자신 파괴시, 적 유닛 1,2에게 중급망각 상태 2턴 부여. / ★ 중급망각상태 : 일반공격 기술 부여, -코인 1증가, 나머지 코인 1감소
- 특수기술: 주문제압/기술차단
- 현재 줄(검토 대상):
  - r1 | AP1이상으로 공격시 상대가 마법이면 공격 후 상대 AP,DP=0,HP=1. | on_attack | AP1이상, 상대가 마법 | ∅ | opponent | set_stats | AP=0;DP=0;HP=1 | n_turns:1 | medium | 조건부 복합
  - r2 | 자신 파괴시, 적 유닛 1,2에게 중급망각 상태 2턴 부여. | on_destroy | 자신 파괴시 | ∅ | enemy_field_unit_1 | apply_status | 중급망각 2턴 | n_turns:2 | medium | 대상 분리
  - r3 | 자신 파괴시, 적 유닛 1,2에게 중급망각 상태 2턴 부여. | on_destroy | 자신 파괴시 | ∅ | enemy_field_unit_2 | apply_status | 중급망각 2턴 | n_turns:2 | medium | 대상 분리

### X08324 | 잠복해파리 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 하급중독공격 : AP1 이상 공격시, 상대 보유상태 없으면 하급중독 2턴부여, 있으면 공방체 1씩 감소(DP에 막힐시 공방1씩감소) / 기술차단 : 자신 파괴시, 적 유닛 1,2에게 중급망각 상태 2턴 부여. / ★ 중급망각상태 : 일반공격 기술 부여, -코인 1증가, 나머지 코인 1감소
- 특수기술: 하급중독공격/기술차단
- 현재 줄(검토 대상):
  - r1 | 상대 보유상태 없으면 하급중독 2턴부여 | on_attack | AP 1 이상 공격; 상대가 상태 미보유 | ∅ | enemy_field_unit_1 | apply_status | 하급중독 2턴 | n_turns:2 | high | 하급중독공격
  - r2 | 있으면 공방체 1씩 감소 | on_attack | AP 1 이상 공격; 상대가 상태 보유 | ∅ | enemy_field_unit_1 | modify_stats | AP-1, DP-1, HP-1 | this_attack | medium | 하급중독공격
  - r3 | 적 유닛 1,2에게 중급망각 상태 2턴 부여 | on_destroy | 자신 파괴시 | ∅ | enemy_field_unit_1 | apply_status | 적 유닛1,2 중급망각 상태 2턴 | n_turns:2 | medium | 기술차단
  - r4 | 일반공격 기술 부여, -코인 1증가, 나머지 코인 1감소 | on_status_start | 중급망각 상태 부여 | ∅ | self | grant_skill | 일반공격; -코인+1; 나머지 코인-1 | n_turns:2 | medium | 중급망각상태

### X08325 | 켄타레인져 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 장거리공격 : AP1 이상으로 공격시 상대에게 데미지를 주면 반격받지 않는다. / 기술차단 : 자신 파괴시, 적 유닛 1,2에게 중급망각 상태 2턴 부여. / ★ 중급망각상태 : 일반공격 기술 부여, -코인 1증가, 나머지 코인 1감소
- 특수기술: 장거리공격/기술차단
- 현재 줄(검토 대상):
  - r1 | AP1 이상으로 공격시 상대에게 데미지를 주면 반격받지 않는다. | on_attack | AP1 이상, 상대에게 데미지를 줌 | ∅ | self | no_counterattack | ∅ | this_attack | medium | 조건부
  - r2 | 자신 파괴시, 적 유닛 1,2에게 중급망각 상태 2턴 부여. | on_destroy | 자신 파괴시 | ∅ | enemy_field_unit_1 | apply_status | 중급망각 2턴 | n_turns:2 | medium | 대상 분리
  - r3 | 자신 파괴시, 적 유닛 1,2에게 중급망각 상태 2턴 부여. | on_destroy | 자신 파괴시 | ∅ | enemy_field_unit_2 | apply_status | 중급망각 2턴 | n_turns:2 | medium | 대상 분리

### X08326 | 보병기사단 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 돌진공격 : 상대를 공격시 자신의 AP에 DP를 더해 공격. / 기술차단 : 자신 파괴시, 적 유닛 1,2에게 중급망각 상태 2턴 부여. / ★ 중급망각상태 : 일반공격 기술 부여, -코인 1증가, 나머지 코인 1감소
- 특수기술: 돌진공격/기술차단
- 현재 줄(검토 대상):
  - r1 | 상대를 공격시 자신의 AP에 DP를 더해 공격. | on_attack | 상대를 공격시 | ∅ | opponent | add_bonus_damage | 자신 DP만큼 추가데미지 | this_attack | high | ∅
  - r2 | 자신 파괴시, 적 유닛 1,2에게 중급망각 상태 2턴 부여. | on_destroy | 자신 파괴시 | ∅ | enemy_field_unit_1 | apply_status | 중급망각 2턴 | n_turns:2 | medium | 대상 분리
  - r3 | 자신 파괴시, 적 유닛 1,2에게 중급망각 상태 2턴 부여. | on_destroy | 자신 파괴시 | ∅ | enemy_field_unit_2 | apply_status | 중급망각 2턴 | n_turns:2 | medium | 대상 분리

### X08327 | 데저트러너 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 연속공격 : AP1 이상으로 공격시 AP 1 감소후 x2 의 AP로 공격한다. / 기술차단 : 자신 파괴시, 적 유닛 1,2에게 중급망각 상태 2턴 부여. / ★ 중급망각상태 : 일반공격 기술 부여, -코인 1증가, 나머지 코인 1감소
- 특수기술: 연속공격/기술차단
- 현재 줄(검토 대상):
  - r1 | AP1 이상으로 공격시 AP 1 감소후 x2 의 AP로 공격한다. | on_attack | AP1 이상 | ∅ | self | modify_stats | AP=-1 후 공격 AP×2 | this_attack | medium | 복합
  - r2 | 자신 파괴시, 적 유닛 1,2에게 중급망각 상태 2턴 부여. | on_destroy | 자신 파괴시 | ∅ | enemy_field_unit_1 | apply_status | 중급망각 2턴 | n_turns:2 | medium | 대상 분리
  - r3 | 자신 파괴시, 적 유닛 1,2에게 중급망각 상태 2턴 부여. | on_destroy | 자신 파괴시 | ∅ | enemy_field_unit_2 | apply_status | 중급망각 2턴 | n_turns:2 | medium | 대상 분리

### X08328 | 세인트가디언 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 실드어택 : AP 1이상 공격시, 적 유닛과 자신의 DP수치 차이만큼 추가데미지를 준다. / 기술차단 : 자신 파괴시, 적 유닛 1,2에게 중급망각 상태 2턴 부여. / ★ 중급망각상태 : 일반공격 기술 부여, -코인 1증가, 나머지 코인 1감소
- 특수기술: 실드어택/기술차단
- 현재 줄(검토 대상):
  - r1 | AP 1이상 공격시, 적 유닛과 자신의 DP수치 차이만큼 추가데미지를 준다. | on_attack | AP 1이상 | ∅ | opponent | add_bonus_damage | DP 차이만큼 추가데미지 | this_attack | medium | 산식
  - r2 | 자신 파괴시, 적 유닛 1,2에게 중급망각 상태 2턴 부여. | on_destroy | 자신 파괴시 | ∅ | enemy_field_unit_1 | apply_status | 중급망각 2턴 | n_turns:2 | medium | 대상 분리
  - r3 | 자신 파괴시, 적 유닛 1,2에게 중급망각 상태 2턴 부여. | on_destroy | 자신 파괴시 | ∅ | enemy_field_unit_2 | apply_status | 중급망각 2턴 | n_turns:2 | medium | 대상 분리

### X08329 | 임페라토르 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 마일리지상점이동 / 서먼매직 : AP1이상으로 공격시, 아군 핸드 카드 1을 랜덤한 무소울 마법 카드로 교체. / ▶ FM 콜로세움 이벤트 특별보상 카드입니다.
- 특수기술: 서먼매직
- 현재 줄(검토 대상):
  - r1 | AP1이상으로 공격시, 아군 핸드 카드 1을 랜덤한 무소울 마법 카드로 교체. | on_attack | AP1이상 | ∅ | ally_hand_card_one | transform_card | 랜덤 무소울 마법 카드로 교체 | instant | medium | 랜덤 선택

### X08330 | 로제 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: ▶ 다크로어의힘 : 방어시, 공격 유닛이 소속이 있으면 받는 데미지 1 감소, 공격 유닛의 소속이 연합국이면 받는 데미지 2 감소.
- 특수기술: 다크로어의힘
- 현재 줄(검토 대상):
  - r1 | 방어시, 공격 유닛이 소속이 있으면 받는 데미지 1 감소 | on_defend | 공격 유닛이 소속이 있음 | ∅ | self | reduce_damage_taken | 받는 데미지 -1 | this_attack | medium | 조건부
  - r2 | 공격 유닛의 소속이 연합국이면 받는 데미지 2 감소. | on_defend | 공격 유닛의 소속이 연합국 | ∅ | self | reduce_damage_taken | 받는 데미지 -2 | this_attack | medium | 조건부

### X08331 | 시그마 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: ▶ 교국의기도 : 방어시, 공격 유닛이 소속이 있으면 받는 데미지 1 감소, 공격 유닛의 소속이 다크로어이면 받는 데미지 2 감소.▶ 상성효과 :.시그마 → 신성연구회장 : AP+1.신성연구회장 → 시그마 : 코인확률 +10%
- 특수기술: 교국의기도
- 현재 줄(검토 대상):
  - r1 | 방어시, 공격 유닛이 소속이 있으면 받는 데미지 1 감소 | on_defend | 공격 유닛이 소속이 있음 | ∅ | self | reduce_damage_taken | 받는 데미지 -1 | this_attack | medium | 조건부
  - r2 | 공격 유닛의 소속이 다크로어이면 받는 데미지 2 감소 | on_defend | 공격 유닛의 소속이 다크로어 | ∅ | self | reduce_damage_taken | 받는 데미지 -2 | this_attack | medium | 조건부
  - r3 | 시그마 → 신성연구회장 : AP+1 | passive | 상성카드=신성연구회장 | ∅ | self | modify_stats | AP=+1 | while_on_field | high | ∅
  - r4 | 신성연구회장 → 시그마 : 코인확률 +10% | passive | 상성카드=신성연구회장 | ∅ | self | modify_coin | coin_probability=+10% | while_on_field | medium | 상성 확률

### X08332 | 아이젠웨인 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: ▶ 교국의기도 : 방어시, 공격 유닛이 소속이 있으면 받는 데미지 1 감소, 공격 유닛의 소속이 다크로어이면 받는 데미지 2 감소.
- 특수기술: 교국의기도
- 현재 줄(검토 대상):
  - r1 | 방어시, 공격 유닛이 소속이 있으면 받는 데미지 1 감소 | on_defend | 공격 유닛이 소속이 있음 | ∅ | self | reduce_damage_taken | 받는 데미지 -1 | this_attack | medium | 조건부
  - r2 | 공격 유닛의 소속이 다크로어이면 받는 데미지 2 감소 | on_defend | 공격 유닛의 소속이 다크로어 | ∅ | self | reduce_damage_taken | 받는 데미지 -2 | this_attack | medium | 조건부

### X08333 | 카넬 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: ▶ 다크로어의힘 : 방어시, 공격 유닛이 소속이 있으면 받는 데미지 1 감소, 공격 유닛의 소속이 연합국이면 받는 데미지 2 감소.▶ 상성효과 :.카넬 → 코넌드럼 : AP+1.코넌드럼 → 카넬 : 코인확률 +10%
- 특수기술: 다크로어의힘
- 현재 줄(검토 대상):
  - r1 | 방어시, 공격 유닛이 소속이 있으면 받는 데미지 1 감소 | on_defend | 공격 유닛이 소속이 있음 | ∅ | self | reduce_damage_taken | 받는 데미지 -1 | this_attack | medium | 조건부
  - r2 | 공격 유닛의 소속이 연합국이면 받는 데미지 2 감소 | on_defend | 공격 유닛의 소속이 연합국 | ∅ | self | reduce_damage_taken | 받는 데미지 -2 | this_attack | medium | 조건부
  - r3 | 카넬 → 코넌드럼 : AP+1 | passive | 상성카드=코넌드럼 | ∅ | self | modify_stats | AP=+1 | while_on_field | high | ∅
  - r4 | 코넌드럼 → 카넬 : 코인확률 +10% | passive | 상성카드=코넌드럼 | ∅ | self | modify_coin | coin_probability=+10% | while_on_field | medium | 상성 확률

### X08334 | 놀드 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: ▶ 연합국의의지 : 방어시, 공격 유닛이 소속이 있으면 받는 데미지 1 감소, 공격 유닛의 소속이 크룩스교국이면 받는 데미지 2 감소.▶ 상성효과 :.놀드 → 페니카 : AP+1.페니카 → 놀드 : 코인확률 +10%
- 특수기술: 연합국의의지
- 현재 줄(검토 대상):
  - r1 | 방어시, 공격 유닛이 소속이 있으면 받는 데미지 1 감소 | on_defend | 공격 유닛이 소속이 있음 | ∅ | self | reduce_damage_taken | 받는 데미지 -1 | this_attack | medium | 조건부
  - r2 | 공격 유닛의 소속이 크룩스교국이면 받는 데미지 2 감소 | on_defend | 공격 유닛의 소속이 크룩스교국 | ∅ | self | reduce_damage_taken | 받는 데미지 -2 | this_attack | medium | 조건부
  - r3 | 놀드 → 페니카 : AP+1 | passive | 상성카드=페니카 | ∅ | self | modify_stats | AP=+1 | while_on_field | high | ∅
  - r4 | 페니카 → 놀드 : 코인확률 +10% | passive | 상성카드=페니카 | ∅ | self | modify_coin | coin_probability=+10% | while_on_field | medium | 상성 확률

### X08335 | 코넌드럼 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: ▶ 망명 : 자신 파괴시, 아군 핸드 유닛 1의 소속을 영구히 자신과 같은 소속으로 변경.▶ 상성효과 :.코넌드럼 → 카넬 : 코인확률 +10%.카넬 → 코넌드럼 : AP+1
- 특수기술: 망명
- 현재 줄(검토 대상):
  - r1 | 자신 파괴시, 아군 핸드 유닛 1의 소속을 영구히 자신과 같은 소속으로 변경. | on_destroy | 자신 파괴시 | ∅ | ally_hand_unit_one | change_affiliation | 자신과 같은 소속 | permanent | medium | 자기 소속 참조
  - r2 | 코넌드럼 → 카넬 : 코인확률 +10% | passive | 상성카드=카넬 | ∅ | self | modify_coin | coin_probability=+10% | while_on_field | medium | 상성 확률
  - r3 | 카넬 → 코넌드럼 : AP+1 | passive | 상성카드=카넬 | ∅ | self | modify_stats | AP=+1 | while_on_field | high | ∅

### X08336 | 페니카 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: ▶ 망명 : 자신 파괴시, 아군 핸드 유닛 1의 소속을 영구히 자신과 같은 소속으로 변경.▶ 상성효과 :.페니카 → 놀드 : 코인확률 +10%.놀드 → 페니카 : AP+1.
- 특수기술: 망명
- 현재 줄(검토 대상):
  - r1 | 자신 파괴시, 아군 핸드 유닛 1의 소속을 영구히 자신과 같은 소속으로 변경. | on_destroy | 자신 파괴시 | ∅ | ally_hand_unit_one | change_affiliation | 자신과 같은 소속 | permanent | medium | 자기 소속 참조
  - r2 | 페니카 → 놀드 : 코인확률 +10% | passive | 상성카드=놀드 | ∅ | self | modify_coin | coin_probability=+10% | while_on_field | medium | 상성 확률
  - r3 | 놀드 → 페니카 : AP+1 | passive | 상성카드=놀드 | ∅ | self | modify_stats | AP=+1 | while_on_field | high | ∅

### X08337 | 신성연구회장 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: ▶ 망명 : 자신 파괴시, 아군 핸드 유닛 1의 소속을 영구히 자신과 같은 소속으로 변경.▶ 상성효과 :.신성연구회장 → 시그마 : 코인확률 +10%.시그마 → 신성연구회장 : AP+1.
- 특수기술: 망명
- 현재 줄(검토 대상):
  - r1 | 자신 파괴시, 아군 핸드 유닛 1의 소속을 영구히 자신과 같은 소속으로 변경. | on_destroy | 자신 파괴시 | ∅ | ally_hand_unit_one | change_affiliation | 자신과 같은 소속 | permanent | medium | 자기 소속 참조
  - r2 | 신성연구회장 → 시그마 : 코인확률 +10% | passive | 상성카드=시그마 | ∅ | self | modify_coin | coin_probability=+10% | while_on_field | medium | 상성 확률
  - r3 | 시그마 → 신성연구회장 : AP+1 | passive | 상성카드=시그마 | ∅ | self | modify_stats | AP=+1 | while_on_field | high | ∅

### X08338 | 프로즌레이디 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 마일리지상점이동 / 눈덩이제작 : AP 1 이상 공격시, 아군 핸드 슬롯 1에 마법눈덩이 생성. (핸드 슬롯1이 빈공간 아니면 마법눈덩이 생성안함) / 눈사람제작 : 자신 파괴시, 아군 핸드 마법눈덩이1 소각 후 자신 킬수따라 아군 핸드 빈 공간에 유닛 생성 (아군 핸드 빈공간 부족시 안내 순서대로 유닛 생성) / - 0킬 : 마법눈사람. / - 1,2킬 : 눈사람병사 + 마법눈사람. / - 3킬 이상 : 눈사람여왕 + 눈사람병사 + 마법눈사람. / ▶ 상성효과 / 눈사람병사 → 프로즌레이디 : AP/HP+2 / 프로즌레이디 → 눈사람병사 : HP+1, AC+1
- 특수기술: 눈덩이제작/눈사람제작
- 현재 줄(검토 대상):
  - r1 | 아군 핸드 슬롯 1에 마법눈덩이 생성 | on_attack | AP 1 이상 공격; 핸드 슬롯1이 빈 공간 | ∅ | ally_hand_card_one | create_card | 마법눈덩이 생성 | instant | high | 눈덩이제작
  - r2 | 아군 핸드 마법눈덩이1 소각 | on_destroy | 자신 파괴시; 아군 핸드 마법눈덩이1 존재 | ∅ | ally_hand_card_one | discard_card | 마법눈덩이1 소각 | instant | high | 눈사람제작
  - r3 | 자신 킬수따라 아군 핸드 빈 공간에 유닛 생성 | on_destroy | 자신 파괴시; 마법눈덩이 소각 후 | ∅ | ally_empty_slot | create_card | 0킬 마법눈사람; 1~2킬 눈사람병사+마법눈사람; 3킬 이상 눈사람여왕+눈사람병사+마법눈사람 | instant | medium | 눈사람제작
  - r4 | 프로즌레이디 → 눈사람병사 : HP+1, AC+1 | passive | 상성 대상이 눈사람병사 | ∅ | self | modify_stats | HP+1; AC+1 | while_on_field | medium | 상성효과
  - r5 | 눈사람병사 → 프로즌레이디 : AP/HP+2 | passive | 상성 대상이 프로즌레이디 | ∅ | self | modify_stats | AP+2, HP+2 | while_on_field | medium | 상성효과

### X08339 | 콜트휘리언 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 마일리지상점이동 / 기술간파 : AP 1 이상으로 공격시 적군 기술 보유 유닛이면 AP,DP = 0이 된다. / 그림자폭발 : 자신 파괴시, 상대 유닛이 섀도우 능력을 보유했을 경우 함께 파괴.
- 특수기술: 기술간파/그림자폭발
- 현재 줄(검토 대상):
  - r1 | AP 1 이상으로 공격시 적군 기술 보유 유닛이면 AP,DP = 0이 된다. | on_attack | AP 1 이상, 적군 기술 보유 유닛 | ∅ | opponent | set_stats | AP=0;DP=0 | n_turns:1 | medium | 조건부
  - r2 | 자신 파괴시, 상대 유닛이 섀도우 능력을 보유했을 경우 함께 파괴. | on_destroy | 자신 파괴시, 상대 유닛이 섀도우 능력을 보유 | ∅ | opponent | destroy | ∅ | instant | medium | 조건부

### X08340 | 인테그랄 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 마일리지상점이동 / 방어무시 : 상대의 DP를 무시하고 HP를 직접 공격한다. / 그림자폭발 : 자신 파괴시, 상대 유닛이 섀도우 능력을 보유했을 경우 함께 파괴.
- 특수기술: 방어무시/그림자폭발
- 현재 줄(검토 대상):
  - r1 | 상대의 DP를 무시하고 HP를 직접 공격한다. | on_attack | ∅ | ∅ | opponent | ignore_dp | ∅ | this_attack | high | ∅
  - r2 | 자신 파괴시, 상대 유닛이 섀도우 능력을 보유했을 경우 함께 파괴. | on_destroy | 자신 파괴시, 상대 유닛이 섀도우 능력을 보유 | ∅ | opponent | destroy | ∅ | instant | medium | 조건부

### X08341 | 줄리헨 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 마일리지상점이동 / 용맹공격 : 자신보다 높거나 같은 레벨을 공격시 자신의 AP+1. / 그림자폭발 : 자신 파괴시, 상대 유닛이 섀도우 능력을 보유했을 경우 함께 파괴.
- 특수기술: 용맹공격/그림자폭발
- 현재 줄(검토 대상):
  - r1 | 자신보다 높거나 같은 레벨을 공격시 자신의 AP+1. | on_attack | 대상 레벨이 자신 이상 | ∅ | self | modify_stats | AP=+1 | this_attack | high | ∅
  - r2 | 자신 파괴시, 상대 유닛이 섀도우 능력을 보유했을 경우 함께 파괴. | on_destroy | 자신 파괴시, 상대 유닛이 섀도우 능력을 보유 | ∅ | opponent | destroy | ∅ | instant | medium | 조건부

### X08342 | 광기의지배자 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 마일리지상점이동 / 방어무시 : 상대의 DP를 무시하고 HP를 직접 공격한다. / ▶ 해당 카드는 6차 강화능력을 가지고 있습니다. / ▶ 6차강화능력 : 프론트 필드에 소환 시 매턴마다 아군 적군 핸드와 필드의 상태부여능력과 섀도우능력을 가진 유닛은 영구히 상태/섀도우 부여 능력을 잃고 일반 유닛으로 변경. / ▶ 유닛간 상성으로 인한 상태와 유닛/아이템 상성은 사라지지 않습니다.
- 특수기술: 방어무시
- 현재 줄(검토 대상):
  - r1 | 상대의 DP를 무시하고 HP를 직접 공격한다. | on_attack | ∅ | ∅ | enemy_field_unit_1 | pierce_dp | DP 무시 후 HP 직접 공격 | this_attack | high | 방어무시
  - r2 | 프론트 필드에 소환 시 | on_summon | 프론트 필드에 소환; 이후 매턴 | ∅ | all_enemies | remove_ability | 상태/섀도우 부여 능력 제거 및 일반 유닛으로 변경; 상성 효과 제외 | permanent | medium | 6차 강화능력
  - r3 | 아군 | on_summon | 프론트 필드에 소환된 이후 | ∅ | all_allies | remove_ability | 상태/섀도우 부여 능력 제거 및 일반 유닛으로 변경; 상성 효과 제외 | permanent | medium | 6차 강화능력; 아군 필드
  - r4 | 아군 적군 핸드와 필드의 | on_summon | 프론트 필드에 소환된 이후 | ∅ | ally_hand_all | remove_ability | 상태/섀도우 부여 능력 제거 및 일반 유닛으로 변경; 상성 효과 제외 | permanent | medium | 6차 강화능력; 아군 핸드
  - r5 | 적군 핸드와 필드 | on_summon | 프론트 필드에 소환된 이후 | ∅ | enemy_hand_card_one | remove_ability | 상태/섀도우 부여 능력 제거 및 일반 유닛으로 변경; 상성 효과 제외 | permanent | medium | 6차 강화능력; 적 핸드
  - r6 | 매턴마다 아군 적군 | turn_start | 프론트 필드에 소환된 이후 | ∅ | all_allies | remove_ability | 상태/섀도우 부여 능력 제거 및 일반 유닛으로 변경; 상성 효과 제외 | permanent | medium | 6차 강화능력; 매턴 아군 필드
  - r7 | 핸드와 필드의 상태부여능력과 | turn_start | 프론트 필드에 소환된 이후 | ∅ | all_enemies | remove_ability | 상태/섀도우 부여 능력 제거 및 일반 유닛으로 변경; 상성 효과 제외 | permanent | medium | 6차 강화능력; 매턴 적군 필드
  - r8 | 상태부여능력과 섀도우능력을 가진 | turn_start | 프론트 필드에 소환된 이후 | ∅ | ally_hand_all | remove_ability | 상태/섀도우 부여 능력 제거 및 일반 유닛으로 변경; 상성 효과 제외 | permanent | medium | 6차 강화능력; 매턴 아군 핸드
  - r9 | 유닛은 영구히 | turn_start | 프론트 필드에 소환된 이후 | ∅ | enemy_hand_card_one | remove_ability | 상태/섀도우 부여 능력 제거 및 일반 유닛으로 변경; 상성 효과 제외 | permanent | medium | 6차 강화능력; 매턴 적 핸드

### X08343 | 킨타노 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 마일리지상점이동 / 화염공격 : AP 1 이상으로 공격시 상대는 DP-1, HP-1 (DP에 막힐 시 무효). / ▶ 해당 카드는 6차 강화능력을 가지고 있습니다. / ▶ 6차강화능력 : 프론트 필드에 소환 시 매턴마다 아군 적군 핸드와 필드의 상태부여능력과 섀도우능력을 가진 유닛은 영구히 상태/섀도우 부여 능력을 잃고 일반 유닛으로 변경. / ▶ 유닛간 상성으로 인한 상태와 유닛/아이템 상성은 사라지지 않습니다.
- 특수기술: 화염공격
- 현재 줄(검토 대상):
  - r1 | 상대는 DP-1, HP-1 | on_attack | AP 1 이상 공격; DP에 막히지 않음 | ∅ | enemy_field_unit_1 | modify_stats | DP-1, HP-1 | this_attack | medium | 화염공격
  - r2 | 프론트 필드에 소환 시 | on_summon | 프론트 필드에 소환; 이후 매턴 | ∅ | all_enemies | remove_ability | 상태/섀도우 부여 능력 제거 및 일반 유닛으로 변경; 상성 효과 제외 | permanent | medium | 6차 강화능력
  - r3 | 아군 | on_summon | 프론트 필드에 소환된 이후 | ∅ | all_allies | remove_ability | 상태/섀도우 부여 능력 제거 및 일반 유닛으로 변경; 상성 효과 제외 | permanent | medium | 6차 강화능력; 아군 필드
  - r4 | 아군 적군 핸드와 필드의 | on_summon | 프론트 필드에 소환된 이후 | ∅ | ally_hand_all | remove_ability | 상태/섀도우 부여 능력 제거 및 일반 유닛으로 변경; 상성 효과 제외 | permanent | medium | 6차 강화능력; 아군 핸드
  - r5 | 적군 핸드와 필드 | on_summon | 프론트 필드에 소환된 이후 | ∅ | enemy_hand_card_one | remove_ability | 상태/섀도우 부여 능력 제거 및 일반 유닛으로 변경; 상성 효과 제외 | permanent | medium | 6차 강화능력; 적 핸드
  - r6 | 매턴마다 아군 적군 | turn_start | 프론트 필드에 소환된 이후 | ∅ | all_allies | remove_ability | 상태/섀도우 부여 능력 제거 및 일반 유닛으로 변경; 상성 효과 제외 | permanent | medium | 6차 강화능력; 매턴 아군 필드
  - r7 | 핸드와 필드의 상태부여능력과 | turn_start | 프론트 필드에 소환된 이후 | ∅ | all_enemies | remove_ability | 상태/섀도우 부여 능력 제거 및 일반 유닛으로 변경; 상성 효과 제외 | permanent | medium | 6차 강화능력; 매턴 적군 필드
  - r8 | 상태부여능력과 섀도우능력을 가진 | turn_start | 프론트 필드에 소환된 이후 | ∅ | ally_hand_all | remove_ability | 상태/섀도우 부여 능력 제거 및 일반 유닛으로 변경; 상성 효과 제외 | permanent | medium | 6차 강화능력; 매턴 아군 핸드
  - r9 | 유닛은 영구히 | turn_start | 프론트 필드에 소환된 이후 | ∅ | enemy_hand_card_one | remove_ability | 상태/섀도우 부여 능력 제거 및 일반 유닛으로 변경; 상성 효과 제외 | permanent | medium | 6차 강화능력; 매턴 적 핸드

### X08344 | 디미온 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 마일리지상점이동 / 음파공격 : AP 1 이상으로 공격시, 적군 필드 다음 유닛 AP/DP -2. / ▶ 해당 카드는 6차 강화능력을 가지고 있습니다. / ▶ 6차강화능력 : 프론트 필드에 소환 시 매턴마다 아군 적군 핸드와 필드의 상태부여능력과 섀도우능력을 가진 유닛은 영구히 상태/섀도우 부여 능력을 잃고 일반 유닛으로 변경. / ▶ 유닛간 상성으로 인한 상태와 유닛/아이템 상성은 사라지지 않습니다.
- 특수기술: 음파공격
- 현재 줄(검토 대상):
  - r1 | 적군 필드 다음 유닛 AP/DP -2. | on_attack | ∅ | ∅ | next_enemy_field_unit | modify_stats | AP-2, DP-2 | this_attack | high | 음파공격
  - r2 | 프론트 필드에 소환 시 | on_summon | 프론트 필드에 소환; 이후 매턴 | ∅ | all_enemies | remove_ability | 상태/섀도우 부여 능력 제거 및 일반 유닛으로 변경; 상성 효과 제외 | permanent | medium | 6차 강화능력
  - r3 | 아군 | on_summon | 프론트 필드에 소환된 이후 | ∅ | all_allies | remove_ability | 상태/섀도우 부여 능력 제거 및 일반 유닛으로 변경; 상성 효과 제외 | permanent | medium | 6차 강화능력; 아군 필드
  - r4 | 아군 적군 핸드와 필드의 | on_summon | 프론트 필드에 소환된 이후 | ∅ | ally_hand_all | remove_ability | 상태/섀도우 부여 능력 제거 및 일반 유닛으로 변경; 상성 효과 제외 | permanent | medium | 6차 강화능력; 아군 핸드
  - r5 | 적군 핸드와 필드 | on_summon | 프론트 필드에 소환된 이후 | ∅ | enemy_hand_card_one | remove_ability | 상태/섀도우 부여 능력 제거 및 일반 유닛으로 변경; 상성 효과 제외 | permanent | medium | 6차 강화능력; 적 핸드
  - r6 | 매턴마다 아군 적군 | turn_start | 프론트 필드에 소환된 이후 | ∅ | all_allies | remove_ability | 상태/섀도우 부여 능력 제거 및 일반 유닛으로 변경; 상성 효과 제외 | permanent | medium | 6차 강화능력; 매턴 아군 필드
  - r7 | 핸드와 필드의 상태부여능력과 | turn_start | 프론트 필드에 소환된 이후 | ∅ | all_enemies | remove_ability | 상태/섀도우 부여 능력 제거 및 일반 유닛으로 변경; 상성 효과 제외 | permanent | medium | 6차 강화능력; 매턴 적군 필드
  - r8 | 상태부여능력과 섀도우능력을 가진 | turn_start | 프론트 필드에 소환된 이후 | ∅ | ally_hand_all | remove_ability | 상태/섀도우 부여 능력 제거 및 일반 유닛으로 변경; 상성 효과 제외 | permanent | medium | 6차 강화능력; 매턴 아군 핸드
  - r9 | 유닛은 영구히 | turn_start | 프론트 필드에 소환된 이후 | ∅ | enemy_hand_card_one | remove_ability | 상태/섀도우 부여 능력 제거 및 일반 유닛으로 변경; 상성 효과 제외 | permanent | medium | 6차 강화능력; 매턴 적 핸드

### X08345 | 요히아즈 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 마일리지상점이동 / 매료공격 : 공격 시, 상대에게 데미지를 주지 못한 경우 상대 AP=0. / ▶ 해당 카드는 6차 강화능력을 가지고 있습니다. / ▶ 6차강화능력 : 프론트 필드에 소환 시 매턴마다 아군 적군 핸드와 필드의 상태부여능력과 섀도우능력을 가진 유닛은 영구히 상태/섀도우 부여 능력을 잃고 일반 유닛으로 변경. / ▶ 유닛간 상성으로 인한 상태와 유닛/아이템 상성은 사라지지 않습니다.
- 특수기술: 매료공격
- 현재 줄(검토 대상):
  - r1 | 상대에게 데미지를 주지 못한 경우 상대 AP=0 | on_attack | 공격 시 상대에게 데미지를 주지 못함 | ∅ | enemy_field_unit_1 | set_attack_power | AP=0 | this_attack | high | 매료공격
  - r2 | 프론트 필드에 소환 시 | on_summon | 프론트 필드에 소환; 이후 매턴 | ∅ | all_enemies | remove_ability | 상태/섀도우 부여 능력 제거 및 일반 유닛으로 변경; 상성 효과 제외 | permanent | medium | 6차 강화능력
  - r3 | 아군 | on_summon | 프론트 필드에 소환된 이후 | ∅ | all_allies | remove_ability | 상태/섀도우 부여 능력 제거 및 일반 유닛으로 변경; 상성 효과 제외 | permanent | medium | 6차 강화능력; 아군 필드
  - r4 | 아군 적군 핸드와 필드의 | on_summon | 프론트 필드에 소환된 이후 | ∅ | ally_hand_all | remove_ability | 상태/섀도우 부여 능력 제거 및 일반 유닛으로 변경; 상성 효과 제외 | permanent | medium | 6차 강화능력; 아군 핸드
  - r5 | 적군 핸드와 필드 | on_summon | 프론트 필드에 소환된 이후 | ∅ | enemy_hand_card_one | remove_ability | 상태/섀도우 부여 능력 제거 및 일반 유닛으로 변경; 상성 효과 제외 | permanent | medium | 6차 강화능력; 적 핸드
  - r6 | 매턴마다 아군 적군 | turn_start | 프론트 필드에 소환된 이후 | ∅ | all_allies | remove_ability | 상태/섀도우 부여 능력 제거 및 일반 유닛으로 변경; 상성 효과 제외 | permanent | medium | 6차 강화능력; 매턴 아군 필드
  - r7 | 핸드와 필드의 상태부여능력과 | turn_start | 프론트 필드에 소환된 이후 | ∅ | all_enemies | remove_ability | 상태/섀도우 부여 능력 제거 및 일반 유닛으로 변경; 상성 효과 제외 | permanent | medium | 6차 강화능력; 매턴 적군 필드
  - r8 | 상태부여능력과 섀도우능력을 가진 | turn_start | 프론트 필드에 소환된 이후 | ∅ | ally_hand_all | remove_ability | 상태/섀도우 부여 능력 제거 및 일반 유닛으로 변경; 상성 효과 제외 | permanent | medium | 6차 강화능력; 매턴 아군 핸드
  - r9 | 유닛은 영구히 | turn_start | 프론트 필드에 소환된 이후 | ∅ | enemy_hand_card_one | remove_ability | 상태/섀도우 부여 능력 제거 및 일반 유닛으로 변경; 상성 효과 제외 | permanent | medium | 6차 강화능력; 매턴 적 핸드

### X08346 | 테르눅스 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 마일리지상점이동 / ▶ 해당 카드는 6차 강화능력을 가지고 있습니다. / ▶ 6차강화능력 : 프론트 필드에 소환 시 매턴마다 아군 적군 핸드와 필드의 상태부여능력과 섀도우능력을 가진 유닛은 영구히 상태/섀도우 부여 능력을 잃고 일반 유닛으로 변경. / ▶ 유닛간 상성으로 인한 상태와 유닛/아이템 상성은 사라지지 않습니다.
- 특수기술: 일반공격
- 현재 줄(검토 대상):
  - r1 | 프론트 필드에 소환 시 | on_summon | 프론트 필드에 소환; 이후 매턴 | ∅ | all_allies | remove_ability | 상태/섀도우 부여 능력 제거 및 일반 유닛으로 변경; 상성 효과 제외 | permanent | medium | 6차 강화능력
  - r2 | 상태부여능력과 섀도우능력을 가진 유닛은 | on_summon | 프론트 필드에 소환; 이후 매턴 | ∅ | all_enemies | remove_ability | 상태/섀도우 부여 능력 제거 및 일반 유닛으로 변경; 상성 효과 제외 | permanent | medium | 6차 강화능력
  - r3 | 아군 | on_summon | 프론트 필드에 소환된 이후 | ∅ | all_allies | remove_ability | 상태/섀도우 부여 능력 제거 및 일반 유닛으로 변경; 상성 효과 제외 | permanent | medium | 6차 강화능력; 아군 필드
  - r4 | 아군 적군 핸드와 필드의 | on_summon | 프론트 필드에 소환된 이후 | ∅ | ally_hand_all | remove_ability | 상태/섀도우 부여 능력 제거 및 일반 유닛으로 변경; 상성 효과 제외 | permanent | medium | 6차 강화능력; 아군 핸드
  - r5 | 적군 핸드와 필드 | on_summon | 프론트 필드에 소환된 이후 | ∅ | enemy_hand_card_one | remove_ability | 상태/섀도우 부여 능력 제거 및 일반 유닛으로 변경; 상성 효과 제외 | permanent | medium | 6차 강화능력; 적 핸드
  - r6 | 매턴마다 아군 적군 | turn_start | 프론트 필드에 소환된 이후 | ∅ | all_allies | remove_ability | 상태/섀도우 부여 능력 제거 및 일반 유닛으로 변경; 상성 효과 제외 | permanent | medium | 6차 강화능력; 매턴 아군 필드
  - r7 | 핸드와 필드의 상태부여능력과 | turn_start | 프론트 필드에 소환된 이후 | ∅ | all_enemies | remove_ability | 상태/섀도우 부여 능력 제거 및 일반 유닛으로 변경; 상성 효과 제외 | permanent | medium | 6차 강화능력; 매턴 적군 필드
  - r8 | 상태부여능력과 섀도우능력을 가진 | turn_start | 프론트 필드에 소환된 이후 | ∅ | ally_hand_all | remove_ability | 상태/섀도우 부여 능력 제거 및 일반 유닛으로 변경; 상성 효과 제외 | permanent | medium | 6차 강화능력; 매턴 아군 핸드
  - r9 | 유닛은 영구히 | turn_start | 프론트 필드에 소환된 이후 | ∅ | enemy_hand_card_one | remove_ability | 상태/섀도우 부여 능력 제거 및 일반 유닛으로 변경; 상성 효과 제외 | permanent | medium | 6차 강화능력; 매턴 적 핸드

### X08347 | 에피디비 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 마일리지상점이동 / 카드배리어 / 방어시, 자신의 AP 또는 HP 수치가 아군핸드 카드수와 일치시, 그 수의 절반(올림)만큼 AP,HP 증가 후 데미지 받는다
- 특수기술: 카드배리어
- 현재 줄(검토 대상):
  - r1 | 자신의 AP 또는 HP 수치가 아군핸드 카드수와 일치시, 그 수의 절반(올림)만큼 AP,HP 증가 | on_defend | 자신의 AP 또는 HP 수치가 아군 핸드 카드수와 일치 | ∅ | self | modify_stats | AP 및 HP 각각 일치한 수의 절반(올림)만큼 증가 | this_attack | medium | 복합·산식
  - r2 | 데미지 받는다 | on_defend | AP/HP 증가 효과 후 | ∅ | self | other | 증가 효과 적용 후 데미지 수신 | this_attack | medium | 효과 순서 불명

### X08348 | 디멘션헌터 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 마일리지상점이동 / 일체화 : 자신 파괴시, 아군 핸드유닛 1에게 디멘션헌터 아이템을 장착시킨다. / 디멘션헌터(아이템) : 서먼헌터, +2 / 0 /+2 / 서먼헌터 : 자신 파괴시 아군 필드 맨 뒤에 일반공격을 가진 디멘션헌터1을 행동가능으로 소환한다.
- 특수기술: 일체화/서먼헌터
- 현재 줄(검토 대상):
  - r1 | 아군 핸드유닛 1에게 디멘션헌터 아이템을 장착 | on_destroy | 자신 파괴시 | ∅ | ally_hand_unit_one | equip_card | 디멘션헌터 아이템 장착 | instant | high | 일체화
  - r2 | 자신 파괴시 아군 필드 맨 뒤에 일반공격을 가진 디멘션헌터1을 행동가능으로 소환 | on_destroy | 디멘션헌터 아이템 장착 후; 장착된 카드의 효과 발동 | ∅ | next_ally_field_unit | create_card | 일반공격 디멘션헌터1 행동가능 소환 | instant | medium | 서먼헌터

### X08351 | 섀도우울프 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 약탈공격 : AP 1 이상으로 공격시, 자신과 상대의 코인 수 차이만큼 추가데미지. / ▶ 성장 유닛 : 4턴째 정해진 아이템 장착. / ▶ 장착아이템 : 포이즌벌룬 : ● 조롱공격, 0/ 0/ +2. / ▶ 핸드에서 필드로 카드를 소환할때, 성장상태가 바로 적용됩니다. / ▶ 기존에 아이템이 장착되어있는 경우 성장상태로 인해 아이템이 장착되지 않습니다.
- 특수기술: 약탈공격
- 현재 줄(검토 대상):
  - r1 | 자신과 상대의 코인 수 차이만큼 추가데미지 | on_attack | AP 1 이상 공격 | ∅ | enemy_field_unit_1 | add_bonus_damage | 추가 피해=자신과 상대 코인 수 차이 | this_attack | medium | 약탈공격
  - r2 | 4턴째 정해진 아이템 장착 | on_summon | 성장 유닛; 4턴째; 기존 아이템 미장착 | ∅ | self | equip_card | 포이즌벌룬 장착 | n_turns:4 | high | 성장 유닛

### X08352 | 페어닉스 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 방어이용 : AP 1 이상으로 공격시 상대의 DP를 자신의 AP에 더해 HP를 직접 공격한다. / ▶ 성장 유닛 : 4턴째 정해진 아이템 장착. / ▶ 장착아이템 : 악마의손톱 : ● 치명공격, +1/ =0/ +2. / ▶ 핸드에서 필드로 카드를 소환할때, 성장상태가 바로 적용됩니다. / ▶ 기존에 아이템이 장착되어있는 경우 성장상태로 인해 아이템이 장착되지 않습니다.
- 특수기술: 방어이용
- 현재 줄(검토 대상):
  - r1 | 상대의 DP를 자신의 AP에 더해 HP를 직접 공격 | on_attack | AP 1 이상 공격 | ∅ | enemy_field_unit_1 | deal_damage | 공격력=자신 AP+상대 DP; HP 직접 공격 | this_attack | medium | 방어이용
  - r2 | 4턴째 정해진 아이템 장착 | on_summon | 성장 유닛; 4턴째; 기존 아이템 미장착 | ∅ | self | equip_card | 악마의손톱 장착 | n_turns:4 | high | 성장 유닛
