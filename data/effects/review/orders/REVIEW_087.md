# REVIEW_087 — 효과 4개 재검수 (X09123 ~ X09212, 종류: 유닛)

이 작업은 **이미 만들어진 효과 표를 원문과 다시 대조해 틀린 곳을 찾는 일**이다. 새로 분류하는 일이 아니다. 이전 맥락은 없다고 생각하고 아래 순서를 **번호대로** 따른다.

## 순서
1. **`data/effects/review/REVIEW_RULES.md`를 끝까지 읽는다.** 판정 기준·오류 유형·출력 형식이 거기 있다. (읽지 않고 시작하면 결과를 쓸 수 없다.)
2. **`data/effects/orders/LITE_RULES.md`를 끝까지 읽는다.** 허용 값(trigger/target/operation/duration)과 확정 규칙이 거기 있다.
3. 이 파일 아래의 ID 블록을 **위에서부터 하나씩** 읽는다. 블록마다 REVIEW_RULES 3장의 순서(원문 조각 나누기 → 조각마다 대응 줄 찾기 → 줄 점검 → 판정)를 **실제로 수행**한다. 코드·키워드 검색으로 자동 판정하지 않는다.
4. ID마다 판정 한 줄을 `data/effects/review/results/REVIEW_087_verdict.csv`에 쓴다 (OK / FIX / ASK).
5. FIX인 ID는 **그 ID의 줄 전체를 고친 버전**으로 `data/effects/review/results/REVIEW_087_fixrows.csv`에 쓴다 (12열 표준 형식, REVIEW_RULES 6장).
6. 제출 전에 REVIEW_RULES 8장의 자체 점검을 한다.
7. `data/effects/PROGRESS.md` 맨 아래에 한 줄 추가하고, 작업 브랜치 `chatgpt-workspace`에만 저장한다(`main`은 읽기 전용). 그다음 **멈추고** 보고한다. 다음 주문서는 사용자가 지시할 때만 시작한다.

- 결과 파일 1: `data/effects/review/results/REVIEW_087_verdict.csv`
- 결과 파일 2: `data/effects/review/results/REVIEW_087_fixrows.csv` (FIX가 하나도 없으면 헤더만 있는 파일)
- 보고 형식(한 줄): `REVIEW_087 완료. ID 4/4, OK a / FIX b / ASK c, 불확실: X0….`
- 이 파일에 있는 ID만 다룬다. 다른 ID·다른 파일의 내용을 가져와 섞지 않는다.

## 줄 표기법
현재 줄은 `r번호 | source_span | trigger | condition | cost | target | operation | value | duration | confidence | note` 순서다. `∅`는 빈칸이다. 원문의 `/`는 카드 위 줄바꿈 자리이므로 문장을 이어서 읽는다.

---

### X09123 | 와일드티쳐 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 장거리공격 : AP 1 이상 공격시, 상대 HP에 1 데미지 이상을 주면 반격받지 않는다. / 해당 카드는 1차 강화능력을 가지고 있습니다. / ▶ 1차강화능력 : 핸드에서 소각장으로 버릴 경우 사용가능한 무소울 1을 생성. / 소환시 하급생명회복 상태를 2턴간 부여. / ▶ 하급생명회복 상태 : HP+1.
- 특수기술: 장거리공격
- 현재 줄(검토 대상):
  - r1 | 장거리공격 : AP 1 이상 공격시, 상대 HP에 1 데미지 이상을 주면 반격받지 않는다. | on_attack | AP 1 이상 공격하여 상대 HP에 1 이상 데미지 | ∅ | enemy_field_unit_1 | no_counterattack | 반격받지 않음 | this_attack | high | 핵심 능력 1차 분류; 상태·보조 효과 추가 분리 중
  - r2 | 해당 카드는 1차 강화능력을 가지고 있습니다. | passive | ∅ | ∅ | self | grant_skill | 1차 강화능력 | while_on_field | high | 공통 상태·보조 효과
  - r3 | 1차강화능력 : 핸드에서 소각장으로 버릴 경우 사용가능한 무소울 1을 생성. | on_discard | 1차 강화 카드를 핸드에서 소각장으로 버림 | ∅ | own_player | generate_soul | 사용가능한 무소울+1 | instant | high | 공통 상태·보조 효과
  - r4 | 소환시 하급생명회복 상태를 2턴간 부여. | on_summon | ∅ | ∅ | self | apply_status | 하급생명회복 상태 | n_turns:2 | high | 공통 상태·보조 효과
  - r5 | 하급생명회복 상태 : HP+1. | on_status_start | ∅ | ∅ | self | modify_stats | HP+1 | n_turns:2 | high | 공통 상태·보조 효과

### X09178 | 테리언 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 마일리지상점이동 / 히트웨이브 : AP1 이상 공격시 적 필드 최저레벨 유닛 1에게 스턴상태를 1턴간 부여. / ★ 스턴 상태 : AP -2 / DP -1 / HP -2, 혼란공격기술 부여. / ※ 해당 유닛은 핸드에서 필드로 소환될 때 "대진파" 상태 부여 후 바로 해제되며 효과가 발동됩니다. / ☆ 대진파 : 상태해제시, 적 필드 최고레벨 유닛 1에게 스턴 상태를 1턴간 부여한다.
- 특수기술: 혼란공격
- 현재 줄(검토 대상):
  - r1 | 히트웨이브 : AP1 이상 공격시 적 필드 최저레벨 유닛 1에게 스턴상태를 1턴간 부여. | on_attack | AP 1 이상 공격 | ∅ | enemy_field_unit_1 | apply_status | 스턴 상태 | n_turns:1 | high | 핵심 능력 1차 분류; 상태·보조 효과 추가 분리 중
  - r2 | 대진파 : 상태해제시, 적 필드 최고레벨 유닛 1에게 스턴 상태를 1턴간 부여한다. | on_status_end | ∅ | ∅ | enemy_field_unit_1 | apply_status | 스턴 상태 | n_turns:1 | high | 카오스스카이·영혼각인·상태 효과
  - r3 | 스턴 상태 : AP -2 / DP -1 / HP -2, 혼란공격기술 부여. | on_status_start | ∅ | ∅ | self | modify_stats | AP-2, DP-1, HP-2 | n_turns:1 | high | 카오스스카이·영혼각인·상태 효과
  - r4 | 스턴 상태 : AP -2 / DP -1 / HP -2, 혼란공격기술 부여. | on_status_start | ∅ | ∅ | self | grant_skill | 혼란공격기술 | n_turns:1 | high | 카오스스카이·영혼각인·상태 효과
  - r5 | 마일리지상점이동 | other | ∅ | ∅ | game | none | 획득처 안내 | instant | high | 획득처 안내이므로 효과 없음; 기간정리1210:R4b

### X09204 | 유랑미르메 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: ★ 기묘한석화 : AP1 이상 공격시 상대의 공격 기호를 영구히 삭제시키고 AP를 0으로 변경시킨다. / ★ 인연의아이 : 자신 파괴시 적 핸드 최고레벨 카드 1을 카드 속성에 따라 교체한다. / ★ 인연의아이 : 자신 파괴시 적 핸드 최고레벨 카드 1을 카드 속성에 따라 교체한다.(암흑:어린마왕,불:어린릭시아,물:어린조각가,숲:어린수풀,금속:어린파소에,대지:어린미르메,빛:어린탐정).※ 해당 유닛은 핸드에서 필드로 소환될 때 "유년의기억" 상태 부여 후 바로 해제되며 효과가 발동됩니다. / ☆ 유년의기억 : 상태해제시, 적 필드 최고레벨 유닛 전체가 보유한 기술,섀도우를 영구삭제, 각 유닛 삭제된 기술, 섀도우 수만큼 각각 공체 영구감소.※ 섀도우쉬프트 : ○○ - 자신의 종족과 소속을 아군 핸드 유닛1 종족 소속으로 영구히 변경 후 공체를 1증가시킨다.
- 특수기술: 암흑/금속
- 현재 줄(검토 대상):
  - r1 | AP1 이상 공격시 상대의 공격 기호를 영구히 삭제시키고 | on_attack | AP≥1 | ∅ | opponent | remove_symbol | 공격 기호 삭제 | permanent | high | ∅
  - r2 | AP를 0으로 변경시킨다 | on_attack | AP≥1 | ∅ | opponent | set_attack_power | AP=0 | n_turns:1 | high | ∅

### X09212 | 크로어스 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: ★ 그림자감지 : 공격시, 섀도우 능력 보유 유닛에게 2 추가데미지. / ★ 환상압도 : 방어시, 상대가 상태보유 유닛이면 받는 피해 2점 감소.※ 해당 유닛은 핸드에서 필드로 소환될 때 "전략파악" 상태 부여 후 바로 해제되며 효과가 발동됩니다. / ☆ 전략파악 : 상태해제시 적 핸드 카드 종류를 확인하여 같은 카드 종류 수만큼 AP/DP/HP이 카드 종류에 따라 영구증가.(지형,마법:AP/아이템:DP/유닛,인첸트:HP)
- 특수기술: 그림자감지/환상압도
- 현재 줄(검토 대상):
  - r1 | 공격시, 섀도우 능력 보유 유닛에게 2 추가데미지 | on_attack | 대상이 섀도우 능력 보유 | ∅ | enemy_field_unit_1 | add_bonus_damage | 추가데미지 2 | this_attack | high | ∅
  - r2 | 방어시, 상대가 상태보유 유닛이면 받는 피해 2점 감소 | on_defend | 상대가 상태보유 유닛 | ∅ | self | reduce_damage_taken | 피해 2 감소 | this_attack | high | ∅
