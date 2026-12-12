# REVIEW_128 — 효과 27개 재검수 (X07988 ~ X08027, 종류: 유닛)

이 작업은 **이미 만들어진 효과 표를 원문과 다시 대조해 틀린 곳을 찾는 일**이다. 새로 분류하는 일이 아니다. 이전 맥락은 없다고 생각하고 아래 순서를 **번호대로** 따른다.

## 순서
1. **`data/effects/review/REVIEW_RULES.md`를 끝까지 읽는다.** 판정 기준·오류 유형·출력 형식이 거기 있다. (읽지 않고 시작하면 결과를 쓸 수 없다.)
2. **`data/effects/orders/LITE_RULES.md`를 끝까지 읽는다.** 허용 값(trigger/target/operation/duration)과 확정 규칙이 거기 있다.
3. 이 파일 아래의 ID 블록을 **위에서부터 하나씩** 읽는다. 블록마다 REVIEW_RULES 3장의 순서(원문 조각 나누기 → 조각마다 대응 줄 찾기 → 줄 점검 → 판정)를 **실제로 수행**한다. 코드·키워드 검색으로 자동 판정하지 않는다.
4. ID마다 판정 한 줄을 `data/effects/review/results/REVIEW_128_verdict.csv`에 쓴다 (OK / FIX / ASK).
5. FIX인 ID는 **그 ID의 줄 전체를 고친 버전**으로 `data/effects/review/results/REVIEW_128_fixrows.csv`에 쓴다 (12열 표준 형식, REVIEW_RULES 6장).
6. 제출 전에 REVIEW_RULES 8장의 자체 점검을 한다.
7. `data/effects/PROGRESS.md` 맨 아래에 한 줄 추가하고, 작업 브랜치 `chatgpt-workspace`에만 저장한다(`main`은 읽기 전용). 그다음 **멈추고** 보고한다. 다음 주문서는 사용자가 지시할 때만 시작한다.

- 결과 파일 1: `data/effects/review/results/REVIEW_128_verdict.csv`
- 결과 파일 2: `data/effects/review/results/REVIEW_128_fixrows.csv` (FIX가 하나도 없으면 헤더만 있는 파일)
- 보고 형식(한 줄): `REVIEW_128 완료. ID 27/27, OK a / FIX b / ASK c, 불확실: X0….`
- 이 파일에 있는 ID만 다룬다. 다른 ID·다른 파일의 내용을 가져와 섞지 않는다.

## 줄 표기법
현재 줄은 `r번호 | source_span | trigger | condition | cost | target | operation | value | duration | confidence | note` 순서다. `∅`는 빈칸이다. 원문의 `/`는 카드 위 줄바꿈 자리이므로 문장을 이어서 읽는다.

---

### X07988 | 메탈파이터 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 타임어택 : AP1이상으로 공격시, Turn의 1의 자리수로 상대를 공격한다. / ▶ 상성효과 / 워치메이드 → 메탈파이터 : AC+1, HP+1 / 메탈파이터 → 워치메이드 : AP+1
- 특수기술: 타임어택
- 현재 줄(검토 대상):
  - r1 | AP1이상으로 공격시, Turn의 1의 자리수로 상대를 공격한다 | on_attack | AP ≥ 1 | ∅ | self | set_attack_power | attack_power=Turn의 1의 자리수 | this_attack | medium | Turn의 1의 자리수 산식은 원문 표현 그대로 보존.
  - r2 | AC+1 | passive | ∅ | ∅ | other | modify_coin | AC=+1 | while_on_field | low | AC 의미 미확정. 상성 대상은 워치메이드.; 기간정리1210:R4
  - r3 | HP+1 | passive | ∅ | ∅ | other | modify_stats | hp=+1 | while_on_field | medium | 상성 대상은 지정 카드명으로 결정되며 고정 필드 슬롯이 아님.
  - r4 | AP+1 | passive | ∅ | ∅ | other | modify_stats | ap=+1 | while_on_field | medium | 상성 대상은 지정 카드명으로 결정되며 고정 필드 슬롯이 아님.

### X07990 | 친위대장 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 아이언클래드 : AP2 이상 공격시, 자신 AP-2 아군 핸드카드수 절반(내림) 만큼 DP/HP증가. / 환상압도 : 방어시, 상대가 상태보유 유닛이면 받는 피해 2점 감소. / ▶ 해당 유닛은 소환시 망각 상태가 3턴간 부여됩니다. / ★ 망각 상태 : 일반공격 기술부여, C-1
- 특수기술: 아이언클래드/환상압도
- 현재 줄(검토 대상):
  - r1 | AP2 이상 공격시, 자신 AP-2 | on_attack | AP ≥ 2 | ∅ | self | modify_stats | ap=-2 | this_attack | high | ∅
  - r2 | 아군 핸드카드수 절반(내림) 만큼 DP/HP증가 | on_attack | AP ≥ 2 | ∅ | self | modify_stats | dp=+(아군 핸드 카드 수/2, 내림);hp=+(아군 핸드 카드 수/2, 내림) | this_attack | medium | 원문에서 앞 구절과 이어지는 단일 효과.
  - r3 | 방어시, 상대가 상태보유 유닛이면 받는 피해 2점 감소 | on_defend | 상대가 상태 보유 | ∅ | self | reduce_damage_taken | damage=-2 | this_attack | high | ∅
  - r4 | 해당 유닛은 소환시 망각 상태가 3턴간 부여됩니다 | on_summon | ∅ | ∅ | self | apply_status | status=망각 | n_turns:3 | high | ∅
  - r5 | 일반공격 기술부여 | on_status_start | 상태=망각 | ∅ | self | grant_skill | skill=일반공격 | n_turns:3 | medium | ∅
  - r6 | C-1 | on_status_start | 상태=망각 | ∅ | self | other | C-1 | n_turns:3 | low | C 의미 미확정.

### X07991 | 놀레이디 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: ★ 연속공격 : AP 1 이상으로 공격시 AP 1 감소후 ×2 의 AP로 공격한다.▶ 상성효과 :.카라얀 → 놀레이디 : AP+1, HP+2.놀레이디 → 카라얀 : AP/HP+1
- 특수기술: 연속공격
- 현재 줄(검토 대상):
  - r1 | AP 1 이상으로 공격시 AP 1 감소후 ×2 의 AP로 공격한다 | on_attack | AP ≥ 1 | ∅ | self | set_attack_power | attack_power=(기존 AP-1)×2 | this_attack | medium | 연속공격.
  - r2 | 카라얀 → 놀레이디 : AP+1, HP+2 | passive | 자신이 카라얀이고 대상이 놀레이디 | ∅ | ally_field_unit_1 | modify_stats | ap=+1;hp=+2 | while_on_field | medium | 상성 효과.
  - r3 | 놀레이디 → 카라얀 : AP/HP+1 | passive | 자신이 놀레이디이고 대상이 카라얀 | ∅ | ally_field_unit_1 | modify_stats | ap=+1;hp=+1 | while_on_field | medium | 상성 효과.

### X07996 | 아모어 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 마일리지상점이동 / 솔생성 : AP1 이상으로 공격시 자신의 속성 소울 1개를 다음턴에 추가한다. / ▶ 소환시 머메이드매직 상태 1턴 부여 후 바로 해제되며 효과가 발동합니다. / ★ 머메이드매직 : 적 핸드 삼각형 유닛과 적 필드 역삼각형 유닛 전체에게 환청상태 1턴간 부여 (삼각형 유닛 : AP HP) / ★ 환청상태 : 공체를 서로 바꾼다 / ▶ 적 핸드 유닛에 부여되어 있는 환청 상태는 소환 즉시 발동되지 않으며, 다음 턴 소울코스트시 발동되어 공체가 서로 바뀝니다. 필드에 부여되는 환청상태는 부여 즉시 발동합니다. / ※ 2011년 여름 대박부스터 이벤트 유닛
- 특수기술: 솔생성
- 현재 줄(검토 대상):
  - r1 | AP1 이상으로 공격시 자신의 속성 소울 1개를 다음턴에 추가한다 | on_attack | AP ≥ 1 | ∅ | own_player | generate_soul | 속성소울=1;when=next_turn | instant | high | ∅
  - r2 | 소환시 머메이드매직 상태 1턴 부여 후 바로 해제되며 효과가 발동합니다 | on_summon | 상태=머메이드매직 해제; 적 핸드 삼각형 유닛 및 적 필드 역삼각형 유닛 | ∅ | other | apply_status | status=머메이드매직 | instant | high | 대상은 핸드의 삼각형 유닛과 필드의 역삼각형 유닛 전체.
  - r3 | 적 핸드 삼각형 유닛과 적 필드 역삼각형 유닛 전체에게 환청상태 1턴간 부여 | on_status_end | 상태=머메이드매직 | ∅ | all_enemies | apply_status | status=환청 | n_turns:1 | medium | 핸드 삼각형 유닛과 필드 역삼각형 유닛으로 대상 범위가 다름.
  - r4 | 적 핸드 유닛에 부여되어 있는 환청 상태는 소환 즉시 발동되지 않으며, 다음 턴 소울코스트시 발동되어 공체가 서로 바뀝니다. | on_soul_cost | 상태=환청; 적 핸드 삼각형 유닛 | ∅ | other | swap_stats | ap<->hp | n_turns:1 | high | 핸드 대상은 다음 턴 소울코스트 시 발동. 공체=AP/HP.

### X07997 | 나투라 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 마일리지상점이동 / 용맹공격 : 자신보다 높거나 같은 레벨을 공격시 자신의 AP+1. / ▶ 소환시 포레스트업킵 상태 1턴 부여 후 바로 해제되며 효과가 발동합니다. / ★ 포레스트업킵 : 상태 해제시 아군 백필드 요정의숲1을 푸른초원으로 교체. 요정의숲이 없으면 영구히 0/0/1 / ※ 2011년 여름 대박부스터 이벤트 유닛
- 특수기술: 용맹공격
- 현재 줄(검토 대상):
  - r1 | 자신보다 높거나 같은 레벨을 공격시 자신의 AP+1 | on_attack | 상대 레벨 ≥ 자신 레벨 | ∅ | opponent | add_bonus_damage | 1 | this_attack | high | 용맹공격 계열 규칙.
  - r2 | 소환시 포레스트업킵 상태 1턴 부여 후 바로 해제되며 효과가 발동합니다 | on_summon | ∅ | ∅ | self | apply_status | status=포레스트업킵 | instant | high | ∅
  - r3 | 상태 해제시 아군 백필드 요정의숲1을 푸른초원으로 교체 | on_status_end | 상태=포레스트업킵; 아군 백필드 요정의숲 존재 | ∅ | other | transform_card | 요정의숲→푸른초원 | instant | medium | 아군 백필드의 첫 번째 요정의숲 지형을 푸른초원으로 교체.
  - r4 | 요정의숲이 없으면 영구히 0/0/1 | on_status_end | 상태=포레스트업킵; 요정의숲 없음 | ∅ | self | set_stats | ap=0;dp=0;hp=1 | permanent | high | ∅

### X08001 | 칼리고 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 마일리지상점이동 / 공포공격 : 자신보다 낮거나 같은 레벨을 공격시 자신의 AP+1 / ▶ 소환시 헤카툼 상태 부여 후 바로 해제되며 효과 발동. / ★ 헤카툼 상태 : 아군 소각장 카드 10장 삭제. 소각장 부족시 소각장 카드 전부 삭제하고 영구히 0/0/1. / ※ 2011년 여름 대박부스터 이벤트 유닛
- 특수기술: 공포공격
- 현재 줄(검토 대상):
  - r1 | 자신보다 낮거나 같은 레벨을 공격시 자신의 AP+1 | on_attack | 상대 레벨 ≤ 자신 레벨 | ∅ | opponent | add_bonus_damage | 1 | this_attack | high | 공포공격. AP 증가가 아니라 추가 데미지.
  - r2 | 소환시 헤카툼 상태 부여 후 바로 해제되며 효과 발동. | on_summon | ∅ | ∅ | self | apply_status | status=헤카툼 | n_turns:1 | high | 부여 후 즉시 해제되는 상태 트리거.
  - r3 | 아군 소각장 카드 10장 삭제. | on_status_end | 상태=헤카툼 | ∅ | ally_discard_pile | other | delete=10 cards | instant | medium | 삭제 대상은 아군 소각장. 전용 삭제 operation 없음.
  - r4 | 소각장 부족시 소각장 카드 전부 삭제하고 영구히 0/0/1. | on_status_end | 상태=헤카툼; 아군 소각장 카드 수<10 | ∅ | ally_discard_pile | other | delete=all cards | instant | medium | 소각장 전체 삭제 분기.
  - r5 | 영구히 0/0/1. | on_status_end | 상태=헤카툼; 아군 소각장 카드 수<10 | ∅ | self | set_stats | ap=0;dp=0;hp=1 | permanent | high | ∅

### X08004 | 베리타 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 마일리지상점이동 / 방어이용 : AP1 이상으로 공격시 상대의 DP를 자신의 AP에 더해 HP를 직접 공격한다. / ▶ 소환시 풀블룸 상태 부여 후 바로 해제되며 효과 발동. / ★ 풀블룸 상태 : 소환시 아군 백필드 푸른초원1 요정의숲 교체. 푸른초원 없으면 영구히 0/0/1. / ※ 2011년 여름 대박부스터 이벤트 유닛
- 특수기술: 방어이용
- 현재 줄(검토 대상):
  - r1 | AP1 이상으로 공격시 상대의 DP를 자신의 AP에 더해 HP를 직접 공격한다. | on_attack | AP ≥ 1 | ∅ | opponent | ignore_dp | attack_power=자신 AP+상대 DP | this_attack | high | 방어이용.
  - r2 | 소환시 풀블룸 상태 부여 후 바로 해제되며 효과 발동. | on_summon | ∅ | ∅ | self | apply_status | status=풀블룸 | instant | high | ∅
  - r3 | 소환시 아군 백필드 푸른초원1 요정의숲 교체. | on_status_end | 상태=풀블룸; 아군 백필드 푸른초원 존재 | ∅ | other | transform_card | 푸른초원1→요정의숲 | instant | medium | 백필드 지형 교체. target 허용값에 없어 other로 보존.
  - r4 | 푸른초원 없으면 영구히 0/0/1. | on_status_end | 상태=풀블룸; 아군 백필드 푸른초원 없음 | ∅ | self | set_stats | ap=0;dp=0;hp=1 | permanent | high | ∅

### X08005 | 플로스 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 마일리지상점이동 / 기술봉쇄 : AP1 이상으로 공격시 상대의 특수기술이 일반기술로 바뀐다. / ▶ 소환시 매직리콜 상태 1턴 부여 후 바로 해제되며 효과가 발동합니다. / ★ 매직리콜 : 상태 해제시 아군 소각장 스페셜, 유니크 등급 제외한 마법카드1을 아군핸드 빈공간으로 이동. / ※ 핸드 빈공간이 없는 상태로 플로스를 제일 먼저 소환한 경우에는 매직리콜이 발동되지 않습니다. / ※ 2011년 여름 대박부스터 이벤트 유닛
- 특수기술: 기술봉쇄
- 현재 줄(검토 대상):
  - r1 | AP1 이상으로 공격시 상대의 특수기술이 일반기술로 바뀐다. | on_attack | AP ≥ 1 | ∅ | opponent | replace_skill | skill=일반기술 | n_turns:1 | high | 기술봉쇄.
  - r2 | 소환시 매직리콜 상태 1턴 부여 후 바로 해제되며 효과가 발동합니다. | on_summon | ∅ | ∅ | self | apply_status | status=매직리콜 | instant | high | ∅
  - r3 | 상태 해제시 아군 소각장 스페셜, 유니크 등급 제외한 마법카드1을 아군핸드 빈공간으로 이동. | on_status_end | 상태=매직리콜; 아군 핸드 빈 공간 존재 | ∅ | ally_discard_pile | move_card | card=마법카드1;exclude_grade=스페셜,유니크;destination=아군 핸드 빈공간 | instant | medium | 마법카드1은 소각장 대상 중 첫 번째 카드.
  - r4 | 핸드 빈공간이 없는 상태로 플로스를 제일 먼저 소환한 경우에는 매직리콜이 발동되지 않습니다. | on_status_end | 상태=매직리콜; 플로스가 첫 소환이며 아군 핸드 빈 공간 없음 | ∅ | self | none | effect_not_triggered=true | instant | high | 발동 실패 조건.

### X08009 | 리틀뱀프 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: ▶ 성장 유닛 : 3턴 째 정해진 아이템 장착.▶ 장착아이템 : 흡혈박쥐머리 : ●○, 장비/마법, +1/ 0/ +1, 흡혈공격부여.▶ 핸드에서 필드로 카드를 소환할때, 성장상태가 바로 적용됩니다.▶ 상성효과 :.리틀뱀프 → 뱀파이어로드 : AP/HP+2.뱀파이어로드 → 리틀뱀프 : AP/HP+1
- 특수기술: 흡혈공격
- 현재 줄(검토 대상):
  - r1 | 3턴 째 정해진 아이템 장착. | turn_start | 턴=3 | ∅ | self | equip_rule | item=흡혈박쥐머리 | instant | medium | 성장 유닛. 핸드에서 필드 소환 시 성장 상태 즉시 적용.
  - r2 | +1/ 0/ +1 | on_equip | ∅ | ∅ | equipped_unit | modify_stats | ap=+1;dp=0;hp=+1 | while_equipped | high | 흡혈박쥐머리 아이템 수치.
  - r3 | 흡혈공격부여. | on_equip | ∅ | ∅ | equipped_unit | grant_skill | skill=흡혈공격 | while_equipped | high | ∅
  - r4 | 리틀뱀프 → 뱀파이어로드 : AP/HP+2. | passive | 상성카드=뱀파이어로드 | ∅ | other | modify_stats | ap=+2;hp=+2 | while_on_field | high | 상성 방향 리틀뱀프→뱀파이어로드.
  - r5 | 뱀파이어로드 → 리틀뱀프 : AP/HP+1 | passive | 상성카드=리틀뱀프 | ∅ | other | modify_stats | ap=+1;hp=+1 | while_on_field | high | 상성 방향 뱀파이어로드→리틀뱀프.
  - r6 | 핸드에서 필드로 카드를 소환할때, 성장상태가 바로 적용됩니다. | on_summon | 현재 턴 ≥ 3; 핸드에서 소환 | ∅ | self | equip_rule | item=흡혈박쥐머리 | instant | high | 성장 유닛의 3턴 장착 효과가 소환 시 즉시 적용되는 예외.

### X08010 | 버닝데몬 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 광분공격 : 공격시 자신의 HP=1, 감소한 HP가 AP에 더해진다.(추가데미지) / ▶ 성장 유닛 : 3턴 째 정해진 아이템 장착. / ▶ 장착아이템 : 화염초 : ●, 만능, 0/ 0/ +2. / ▶ 핸드에서 필드로 카드를 소환할때, 성장상태가 바로 적용됩니다.
- 특수기술: 광분공격
- 현재 줄(검토 대상):
  - r1 | 자신의 HP=1 | on_attack | ∅ | ∅ | self | set_stats | hp=1 | this_attack | medium | 광분공격으로 공격시 자신의 HP를 1로 설정.
  - r2 | 3턴 째 정해진 아이템 장착. | turn_start | 턴=3 | ∅ | self | equip_rule | item=화염초 | instant | medium | 성장 유닛. 필드 소환 시 성장 상태 즉시 적용.
  - r3 | 0/ 0/ +2. | on_equip | ∅ | ∅ | equipped_unit | modify_stats | ap=0;dp=0;hp=+2 | while_equipped | high | 화염초 아이템 수치.
  - r4 | 핸드에서 필드로 카드를 소환할때, 성장상태가 바로 적용됩니다. | on_summon | 현재 턴 ≥ 3; 핸드에서 소환 | ∅ | self | equip_rule | item=화염초 | instant | high | 성장 유닛의 3턴 장착 효과가 소환 시 즉시 적용되는 예외.
  - r5 | 감소한 HP가 AP에 더해진다.(추가데미지) | on_attack | ∅ | ∅ | opponent | add_bonus_damage | bonus_damage=공격 전 HP-1 | this_attack | high | HP를 1로 설정한 뒤 감소분을 추가 데미지로 반영.

### X08011 | 냉기의정령 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: ▶ 성장 유닛 : 3턴 째 정해진 아이템 장착.▶ 장착아이템 : 아이스큐브 : ●, 만능, -1/ 0/ +3.▶ 핸드에서 필드로 카드를 소환할때, 성장상태가 바로 적용됩니다.▶ 상성효과 :.냉기의정령 → 레인유즐러 : AP/HP+2.레인유즐러 → 냉기의정령 : AP/HP+1
- 특수기술: 일반공격
- 현재 줄(검토 대상):
  - r1 | 3턴 째 정해진 아이템 장착. | turn_start | 턴=3 | ∅ | self | equip_rule | item=아이스큐브 | instant | medium | 성장 유닛. 핸드에서 필드 소환 시 성장 상태 즉시 적용.
  - r2 | -1/ 0/ +3. | on_equip | ∅ | ∅ | equipped_unit | modify_stats | ap=-1;dp=0;hp=+3 | while_equipped | high | 아이스큐브 아이템 수치.
  - r3 | 냉기의정령 → 레인유즐러 : AP/HP+2. | passive | 상성카드=레인유즐러 | ∅ | other | modify_stats | ap=+2;hp=+2 | while_on_field | high | ∅
  - r4 | 레인유즐러 → 냉기의정령 : AP/HP+1 | passive | 상성카드=냉기의정령 | ∅ | other | modify_stats | ap=+1;hp=+1 | while_on_field | high | ∅
  - r5 | 핸드에서 필드로 카드를 소환할때, 성장상태가 바로 적용됩니다. | on_summon | 현재 턴 ≥ 3; 핸드에서 소환 | ∅ | self | equip_rule | item=아이스큐브 | instant | high | 성장 유닛의 3턴 장착 효과가 소환 시 즉시 적용되는 예외.

### X08012 | 엘프소녀 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: ▶ 성장 유닛 : 3턴 째 정해진 아이템 장착.▶ 장착아이템 : 우든스카프 : ●, 만능, 0/ 0/ +1, AC+1.▶ 핸드에서 필드로 카드를 소환할때, 성장상태가 바로 적용됩니다.▶ 상성효과 :.엘프소녀 → 엘프레이디 : AP/HP+2.엘프레이디 → 엘프소녀 : HP+2
- 특수기술: 일반공격
- 현재 줄(검토 대상):
  - r1 | 3턴 째 정해진 아이템 장착. | turn_start | 턴=3 | ∅ | self | equip_rule | item=우든스카프 | instant | medium | ∅
  - r2 | 0/ 0/ +1, AC+1. | on_equip | ∅ | ∅ | equipped_unit | modify_stats | ap=0;dp=0;hp=+1 | while_equipped | high | AC+1은 별도 행으로 분리.
  - r3 | AC+1. | on_equip | ∅ | ∅ | equipped_unit | modify_coin | ap_coin=+1 | while_equipped | medium | AC 의미 미확정. 원문 표기 보존.; C/AC/DC/HC=코인 계열(사용자 확인 12-10)
  - r4 | 엘프소녀 → 엘프레이디 : AP/HP+2. | passive | 상성카드=엘프레이디 | ∅ | other | modify_stats | ap=+2;hp=+2 | while_on_field | high | ∅
  - r5 | 엘프레이디 → 엘프소녀 : HP+2 | passive | 상성카드=엘프소녀 | ∅ | other | modify_stats | hp=+2 | while_on_field | high | ∅
  - r6 | 핸드에서 필드로 카드를 소환할때, 성장상태가 바로 적용됩니다. | on_summon | 현재 턴 ≥ 3; 핸드에서 소환 | ∅ | self | equip_rule | item=우든스카프 | instant | high | 성장 유닛의 3턴 장착 효과가 소환 시 즉시 적용되는 예외.

### X08013 | 초보여전사 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: ▶ 성장 유닛 : 3턴 째 정해진 아이템 장착.▶ 장착아이템 : 병사부츠 : ●, 장비, 0/ +1/ +1, -5%.▶ 핸드에서 필드로 카드를 소환할때, 성장상태가 바로 적용됩니다.▶ 상성효과 :.초보여전사 → 커리안 : AP/HP+2.커리안 → 초보여전사 : HP+1, AC-1
- 특수기술: 일반공격
- 현재 줄(검토 대상):
  - r1 | 3턴 째 정해진 아이템 장착. | turn_start | 턴=3 | ∅ | self | equip_rule | item=병사부츠 | instant | medium | ∅
  - r2 | 0/ +1/ +1 | on_equip | ∅ | ∅ | equipped_unit | modify_stats | ap=0;dp=+1;hp=+1 | while_equipped | high | 병사부츠 아이템 수치.
  - r3 | -5%. | on_equip | ∅ | ∅ | equipped_unit | other | -5% | while_equipped | low | 백분율의 대상/의미가 원문만으로 불명확.
  - r4 | 초보여전사 → 커리안 : AP/HP+2. | passive | 상성카드=커리안 | ∅ | other | modify_stats | ap=+2;hp=+2 | while_on_field | high | ∅
  - r5 | 커리안 → 초보여전사 : HP+1, AC-1 | passive | 상성카드=초보여전사 | ∅ | other | modify_stats | hp=+1 | while_on_field | medium | AC-1 별도 행 보존.
  - r6 | AC-1 | passive | 상성카드=초보여전사 | ∅ | self | modify_coin | ap_coin=-1 | while_on_field | medium | AC 의미 미확정.; C/AC/DC/HC=코인 계열(사용자 확인 12-10)
  - r7 | 핸드에서 필드로 카드를 소환할때, 성장상태가 바로 적용됩니다. | on_summon | 현재 턴 ≥ 3; 핸드에서 소환 | ∅ | self | equip_rule | item=병사부츠 | instant | high | 성장 유닛의 3턴 장착 효과가 소환 시 즉시 적용되는 예외.

### X08014 | 카라얀 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: ▶ 성장 유닛 : 3턴 째 정해진 아이템 장착.▶ 장착아이템 : 사막여우귀 : ●, 야수, 은폐공격, +1/ 0/ +1.▶ 핸드에서 필드로 카드를 소환할때, 성장상태가 바로 적용됩니다.▶ 상성효과 :.카라얀 → 놀레이디 : AP+1, HP+2.놀레이디 → 카라얀 : AP/HP+1
- 특수기술: 은폐공격
- 현재 줄(검토 대상):
  - r1 | 3턴 째 정해진 아이템 장착. | turn_start | 턴=3 | ∅ | self | equip_rule | item=사막여우귀 | instant | medium | ∅
  - r2 | +1/ 0/ +1. | on_equip | ∅ | ∅ | equipped_unit | modify_stats | ap=+1;dp=0;hp=+1 | while_equipped | high | 사막여우귀 아이템 수치.
  - r3 | 은폐공격, | on_equip | ∅ | ∅ | equipped_unit | grant_skill | skill=은폐공격 | while_equipped | high | 장착 아이템 부여 기술.
  - r4 | 카라얀 → 놀레이디 : AP+1, HP+2. | passive | 상성카드=놀레이디 | ∅ | other | modify_stats | ap=+1;hp=+2 | while_on_field | high | ∅
  - r5 | 놀레이디 → 카라얀 : AP/HP+1 | passive | 상성카드=카라얀 | ∅ | other | modify_stats | ap=+1;hp=+1 | while_on_field | high | ∅
  - r6 | 핸드에서 필드로 카드를 소환할때, 성장상태가 바로 적용됩니다. | on_summon | 현재 턴 ≥ 3; 핸드에서 소환 | ∅ | self | equip_rule | item=사막여우귀 | instant | high | 성장 유닛의 3턴 장착 효과가 소환 시 즉시 적용되는 예외.

### X08015 | 가디스윈드 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: ▶ 성장 유닛 : 3턴 째 정해진 아이템 장착.▶ 장착아이템 : 구름목도리 : ●○, 장비/야수, 0/ 0/ +1, C+1.▶ 핸드에서 필드로 카드를 소환할때, 성장상태가 바로 적용됩니다.▶ 상성효과 :.가디스윈드 → 헤븐가이드 : AP/HP+2.헤븐가이드 → 가디스윈드 : HP+1, HC-1
- 특수기술: 일반공격
- 현재 줄(검토 대상):
  - r1 | 3턴 째 정해진 아이템 장착. | turn_start | 턴=3 | ∅ | self | equip_rule | item=구름목도리 | instant | medium | ∅
  - r2 | 0/ 0/ +1 | on_equip | ∅ | ∅ | equipped_unit | modify_stats | ap=0;dp=0;hp=+1 | while_equipped | high | ∅
  - r3 | C+1. | on_equip | ∅ | ∅ | equipped_unit | modify_coin | coin=+1 | while_equipped | medium | C 의미 미확정. 원문 표기 보존.; C/AC/DC/HC=코인 계열(사용자 확인 12-10)
  - r4 | 가디스윈드 → 헤븐가이드 : AP/HP+2. | passive | 상성카드=헤븐가이드 | ∅ | other | modify_stats | ap=+2;hp=+2 | while_on_field | high | ∅
  - r5 | 헤븐가이드 → 가디스윈드 : HP+1, HC-1 | passive | 상성카드=가디스윈드 | ∅ | other | modify_stats | hp=+1 | while_on_field | medium | HC-1 별도 행 보존.
  - r6 | HC-1 | passive | 상성카드=가디스윈드 | ∅ | self | modify_coin | hp_coin=-1 | while_on_field | medium | HC 의미 미확정.; C/AC/DC/HC=코인 계열(사용자 확인 12-10)
  - r7 | 핸드에서 필드로 카드를 소환할때, 성장상태가 바로 적용됩니다. | on_summon | 현재 턴 ≥ 3; 핸드에서 소환 | ∅ | self | equip_rule | item=구름목도리 | instant | high | 성장 유닛의 3턴 장착 효과가 소환 시 즉시 적용되는 예외.

### X08016 | 에브게니아 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 마일리지상점이동 / 석화공격 : AP1 이상으로 공격시 상대는 AP=0, DP+1. / 마법변환 : 자신 파괴시, 같은 이름의 마법카드로 변경하여 핸드 빈공간 1에 생성. / ▶ 파괴 시, 적 필드 유닛 전체 영구히 AP-1/HP-1 효과의 마법카드로 변경, 핸드 빈공간 1에 생성(3소울) / ▶ 마법 사용 후, 같은 이름의 아이템(3소울)으로 핸드 빈공간 1에 생성. / ▶ 아이템 : +2 / 0 / +2 (원본 유닛과 동일한 능력) / ※ 2011년 여름 대박부스터 이벤트 유닛.
- 특수기술: 석화공격/마법변환
- 현재 줄(검토 대상):
  - r1 | AP1 이상으로 공격시 상대는 AP=0, DP+1. | on_attack | AP ≥ 1 | ∅ | opponent | set_stats | ap=0 | n_turns:1 | high | 석화공격. AP는 0으로 설정하고 DP는 1 증가.
  - r2 | AP1 이상으로 공격시 상대는 AP=0, DP+1. | on_attack | AP ≥ 1 | ∅ | opponent | modify_stats | dp=+1 | n_turns:1 | high | 석화공격. AP는 0으로 설정하고 DP는 1 증가.
  - r3 | 자신 파괴시, 같은 이름의 마법카드로 변경하여 핸드 빈공간 1에 생성. | on_destroy | 아군 핸드 빈공간 존재 | ∅ | self | transform_card | same_name_card=마법;destination=아군 핸드 빈공간 1 | instant | high | 자신을 같은 이름의 마법 카드로 변경해 핸드에 생성.
  - r4 | 파괴 시, 적 필드 유닛 전체 영구히 AP-1/HP-1 효과의 마법카드로 변경, 핸드 빈공간 1에 생성(3소울) | on_destroy | 아군 핸드 빈공간 존재 | 3소울 | ally_hand_unit_one | create_card | card=동일명 마법;effect_target=all_enemies;effect=ap=-1;hp=-1;duration=permanent;destination=핸드 빈공간 1 | instant | medium | 파괴 시 효과 마법을 생성. 생성 마법 사용 시 적용될 효과를 value에 보존.
  - r5 | 마법 사용 후, 같은 이름의 아이템(3소울)으로 핸드 빈공간 1에 생성. | activated | 해당 마법 카드 사용; 아군 핸드 빈공간 존재 | 3소울 | ally_hand_unit_one | create_card | card=동일명 아이템;destination=핸드 빈공간 1 | instant | high | 마법 카드 사용 직후 같은 이름의 아이템을 생성.
  - r6 | 아이템 : +2 / 0 / +2 (원본 유닛과 동일한 능력) | on_equip | ∅ | ∅ | equipped_unit | modify_stats | ap=+2;dp=0;hp=+2 | while_equipped | high | 생성 아이템의 공방체. 원본 유닛과 동일한 능력 설명은 note에 보존.

### X08017 | 세크레타 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 마일리지상점이동 / 화염공격 : AP1 이상으로 공격시 상대는 DP-1, HP-1(DP에 막힐 시 무효) / 마법변환 : 자신 파괴시, 같은 이름의 마법카드로 변경하여 핸드 빈공간 1에 생성. / ▶ 파괴 시, 적 필드 맨 앞, 맨 뒤 유닛 영구히 HP-2 효과의 마법카드로 변경, 핸드 빈공간 1에 생성(3소울) / ▶ 마법 사용 후, 같은 이름의 아이템(3소울)으로 핸드 빈공간 1에 생성. / ▶ 아이템 : +2 / 0 / +2 (원본 유닛과 동일한 능력) / ※ 2011년 여름 대박부스터 이벤트 유닛.
- 특수기술: 화염공격/마법변환
- 현재 줄(검토 대상):
  - r1 | AP1 이상으로 공격시 상대는 DP-1, HP-1(DP에 막힐 시 무효) | on_attack | AP ≥ 1; 공격이 DP에 막히지 않음 | ∅ | opponent | modify_stats | dp=-1;hp=-1 | n_turns:1 | high | 화염공격.
  - r2 | 자신 파괴시, 같은 이름의 마법카드로 변경하여 핸드 빈공간 1에 생성. | on_destroy | 아군 핸드 빈공간 존재 | ∅ | self | transform_card | same_name_card=마법;destination=아군 핸드 빈공간 1 | instant | high | 자신을 같은 이름의 마법 카드로 변경해 핸드에 생성.
  - r3 | 파괴 시, 적 필드 맨 앞, 맨 뒤 유닛 영구히 HP-2 효과의 마법카드로 변경, 핸드 빈공간 1에 생성(3소울) | on_destroy | 아군 핸드 빈공간 존재 | 3소울 | other | create_card | card=동일명 마법;effect_target=적 필드 맨 앞 및 맨 뒤 유닛;effect=hp=-2;duration=permanent;destination=핸드 빈공간 1 | instant | medium | 적 필드의 첫 번째와 마지막 유닛에게 영구 HP-2 효과를 적용하는 동일명 마법 카드 생성.
  - r4 | 마법 사용 후, 같은 이름의 아이템(3소울)으로 핸드 빈공간 1에 생성. | activated | 해당 마법 카드 사용; 아군 핸드 빈공간 존재 | 3소울 | ally_hand_unit_one | create_card | card=동일명 아이템;destination=핸드 빈공간 1 | instant | high | 마법 카드 사용 직후 같은 이름의 아이템을 생성.
  - r5 | 아이템 : +2 / 0 / +2 (원본 유닛과 동일한 능력) | on_equip | ∅ | ∅ | equipped_unit | modify_stats | ap=+2;dp=0;hp=+2 | while_equipped | high | 생성 아이템의 공방체. 원본 유닛과 동일한 능력 설명은 note에 보존.

### X08018 | 테메툼 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 마일리지상점이동 / 환상제어 : AP 1이상으로 공격시, 적유닛이 상태보유 유닛이면 AP/DP=0, HP=1 / 마법변환 : 자신 파괴시, 같은 이름의 마법카드로 변경하여 핸드 빈공간 1에 생성. / ▶ 파괴 시, 아군 필드 유닛 전체 영구히 DP+1 효과의 마법카드로 변경, 핸드 빈공간 1에 생성(3소울) / ▶ 마법 사용 후, 같은 이름의 아이템(3소울)으로 핸드 빈공간 1에 생성. / ▶ 아이템 : +2 / 0 / +2 (원본 유닛과 동일한 능력) / ※ 2011년 여름 대박부스터 이벤트 유닛.
- 특수기술: 환상제어/마법변환
- 현재 줄(검토 대상):
  - r1 | AP 1이상으로 공격시, 적유닛이 상태보유 유닛이면 AP/DP=0, HP=1 | on_attack | AP ≥ 1; 적 유닛이 상태 보유 | ∅ | opponent | set_stats | ap=0;dp=0;hp=1 | n_turns:1 | high | 환상제어.
  - r2 | 자신 파괴시, 같은 이름의 마법카드로 변경하여 핸드 빈공간 1에 생성. | on_destroy | 아군 핸드 빈공간 존재 | ∅ | self | transform_card | same_name_card=마법;destination=아군 핸드 빈공간 1 | instant | high | 자신을 같은 이름의 마법 카드로 변경해 핸드에 생성.
  - r3 | 파괴 시, 아군 필드 유닛 전체 영구히 DP+1 효과의 마법카드로 변경, 핸드 빈공간 1에 생성(3소울) | on_destroy | 아군 핸드 빈공간 존재 | 3소울 | ally_hand_unit_one | create_card | card=동일명 마법;effect_target=all_allies;effect=dp=+1;duration=permanent;destination=핸드 빈공간 1 | instant | medium | 파괴 시 효과 마법을 생성. 생성 마법 사용 시 적용될 효과를 value에 보존.
  - r4 | 마법 사용 후, 같은 이름의 아이템(3소울)으로 핸드 빈공간 1에 생성. | activated | 해당 마법 카드 사용; 아군 핸드 빈공간 존재 | 3소울 | ally_hand_unit_one | create_card | card=동일명 아이템;destination=핸드 빈공간 1 | instant | high | 마법 카드 사용 직후 같은 이름의 아이템을 생성.
  - r5 | 아이템 : +2 / 0 / +2 (원본 유닛과 동일한 능력) | on_equip | ∅ | ∅ | equipped_unit | modify_stats | ap=+2;dp=0;hp=+2 | while_equipped | high | 생성 아이템의 공방체. 원본 유닛과 동일한 능력 설명은 note에 보존.

### X08019 | 카르도 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 마일리지상점이동 / 공격복제 : AP1 이상으로 공격시 상대의 AP로 공격한다. / 마법변환 : 자신 파괴시, 같은 이름의 마법카드로 변경하여 핸드 빈공간 1에 생성. / ※ 2011년 여름 대박부스터 이벤트 유닛. / ▶ 파괴 시, 아군 필드 유닛 전체 영구히 HP+2 효과의 마법카드로 변경, 핸드 빈공간 1에 생성(3소울) / ▶ 마법 사용 후, 같은 이름의 아이템(3소울)으로 핸드 빈공간 1에 생성. / ▶ 아이템 : +2 / 0 / +2 (원본 유닛과 동일한 능력)
- 특수기술: 공격복제/마법변환
- 현재 줄(검토 대상):
  - r1 | AP1 이상으로 공격시 상대의 AP로 공격한다. | on_attack | AP ≥ 1 | ∅ | opponent | set_attack_power | attack_power=상대 AP | n_turns:1 | high | 공격복제.
  - r2 | 자신 파괴시, 같은 이름의 마법카드로 변경하여 핸드 빈공간 1에 생성. | on_destroy | 아군 핸드 빈공간 존재 | ∅ | self | transform_card | same_name_card=마법;destination=아군 핸드 빈공간 1 | instant | high | 자신을 같은 이름의 마법 카드로 변경해 핸드에 생성.
  - r3 | 파괴 시, 아군 필드 유닛 전체 영구히 HP+2 효과의 마법카드로 변경, 핸드 빈공간 1에 생성(3소울) | on_destroy | 아군 핸드 빈공간 존재 | 3소울 | ally_hand_unit_one | create_card | card=동일명 마법;effect_target=all_allies;effect=hp=+2;duration=permanent;destination=핸드 빈공간 1 | instant | medium | 파괴 시 효과 마법을 생성. 생성 마법 사용 시 적용될 효과를 value에 보존.
  - r4 | 마법 사용 후, 같은 이름의 아이템(3소울)으로 핸드 빈공간 1에 생성. | activated | 해당 마법 카드 사용; 아군 핸드 빈공간 존재 | 3소울 | ally_hand_unit_one | create_card | card=동일명 아이템;destination=핸드 빈공간 1 | instant | high | 마법 카드 사용 직후 같은 이름의 아이템을 생성.
  - r5 | 아이템 : +2 / 0 / +2 (원본 유닛과 동일한 능력) | on_equip | ∅ | ∅ | equipped_unit | modify_stats | ap=+2;dp=0;hp=+2 | while_equipped | high | 생성 아이템의 공방체. 원본 유닛과 동일한 능력 설명은 note에 보존.

### X08020 | 데스티니 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 마일리지상점이동 / 솔생성 : AP1 이상으로 공격시 자신의 속성 소울 1개를 다음턴에 추가한다. / 마법변환 : 자신 파괴시, 같은 이름의 마법카드로 변경하여 핸드 빈공간 1에 생성. / ▶ 파괴 시, 아군 필드 유닛 전체 영구히 AP+2 효과의 마법카드로 변경, 핸드 빈공간 1에 생성(3소울) / ▶ 마법 사용 후, 같은 이름의 아이템(3소울)으로 핸드 빈공간 1에 생성. / ▶ 아이템 : +2 / 0 / +2 (원본 유닛과 동일한 능력) / ※ 2011년 여름 대박부스터 이벤트 유닛.
- 특수기술: 솔생성/마법변환
- 현재 줄(검토 대상):
  - r1 | AP1 이상으로 공격시 자신의 속성 소울 1개를 다음턴에 추가한다. | on_attack | AP ≥ 1 | ∅ | own_player | generate_soul | 속성소울=1;when=next_turn | instant | high | 솔생성.
  - r2 | 자신 파괴시, 같은 이름의 마법카드로 변경하여 핸드 빈공간 1에 생성. | on_destroy | 아군 핸드 빈공간 존재 | ∅ | self | transform_card | same_name_card=마법;destination=아군 핸드 빈공간 1 | instant | high | 자신을 같은 이름의 마법 카드로 변경해 핸드에 생성.
  - r3 | 파괴 시, 아군 필드 유닛 전체 영구히 AP+2 효과의 마법카드로 변경, 핸드 빈공간 1에 생성(3소울) | on_destroy | 아군 핸드 빈공간 존재 | 3소울 | ally_hand_unit_one | create_card | card=동일명 마법;effect_target=all_allies;effect=ap=+2;duration=permanent;destination=핸드 빈공간 1 | instant | medium | 파괴 시 효과 마법을 생성. 생성 마법 사용 시 적용될 효과를 value에 보존.
  - r4 | 마법 사용 후, 같은 이름의 아이템(3소울)으로 핸드 빈공간 1에 생성. | activated | 해당 마법 카드 사용; 아군 핸드 빈공간 존재 | 3소울 | ally_hand_unit_one | create_card | card=동일명 아이템;destination=핸드 빈공간 1 | instant | high | 마법 카드 사용 직후 같은 이름의 아이템을 생성.
  - r5 | 아이템 : +2 / 0 / +2 (원본 유닛과 동일한 능력) | on_equip | ∅ | ∅ | equipped_unit | modify_stats | ap=+2;dp=0;hp=+2 | while_equipped | high | 생성 아이템의 공방체. 원본 유닛과 동일한 능력 설명은 note에 보존.

### X08021 | 펠리스 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 마일리지상점이동 / 매료공격 : 공격시 상대에게 데미지를 주지 못한 경우 상대 AP=0 / 마법변환 : 자신 파괴시, 같은 이름의 마법카드로 변경하여 핸드 빈공간 1에 생성. / ▶ 파괴 시, 적 필드 유닛 전체 영구히 AP-1/DP-1 효과의 마법카드로 변경, 핸드 빈공간 1에 생성(3소울) / ▶ 마법 사용 후, 같은 이름의 아이템(3소울)으로 핸드 빈공간 1에 생성. / ▶ 아이템 : +2 / 0 / +2 (원본 유닛과 동일한 능력) / ※ 2011년 여름 대박부스터 이벤트 유닛.
- 특수기술: 매료공격/마법변환
- 현재 줄(검토 대상):
  - r1 | 공격시 상대에게 데미지를 주지 못한 경우 상대 AP=0 | on_attack | 공격 결과 상대에게 데미지를 주지 못함 | ∅ | opponent | set_stats | ap=0 | n_turns:1 | high | 매료공격.
  - r2 | 자신 파괴시, 같은 이름의 마법카드로 변경하여 핸드 빈공간 1에 생성. | on_destroy | 아군 핸드 빈공간 존재 | ∅ | self | transform_card | same_name_card=마법;destination=아군 핸드 빈공간 1 | instant | high | ∅
  - r3 | 파괴 시, 적 필드 유닛 전체 영구히 AP-1/DP-1 효과의 마법카드로 변경, 핸드 빈공간 1에 생성(3소울) | on_destroy | 아군 핸드 빈공간 존재 | 3소울 | ally_hand_unit_one | create_card | card=동일명 마법;effect_target=all_enemies;effect=ap=-1;dp=-1;duration=permanent;destination=핸드 빈공간 1 | instant | medium | 생성되는 마법 카드에 기록된 효과.
  - r4 | 마법 사용 후, 같은 이름의 아이템(3소울)으로 핸드 빈공간 1에 생성. | on_soul_cost | 해당 마법 사용; 아군 핸드 빈공간 존재 | 3소울 | ally_hand_unit_one | create_card | card=동일명 아이템;destination=핸드 빈공간 1 | instant | high | ∅
  - r5 | 아이템 : +2 / 0 / +2 (원본 유닛과 동일한 능력) | on_equip | ∅ | ∅ | equipped_unit | modify_stats | ap=+2;dp=0;hp=+2 | while_equipped | high | 생성 아이템의 능력치.

### X08022 | 나오미 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 마일리지상점이동 / 기술간파 : AP1 이상으로 공격시 적군 기술 보유 유닛이면 AP,DP = 0이 된다. / 마법변환 : 자신 파괴시, 같은 이름의 마법카드로 변경하여 핸드 빈공간 1에 생성. / ▶ 파괴 시, 아군 필드 유닛 전체 영구히 AP+1 / HP+1 효과의 마법카드로 변경, 핸드 빈공간 1에 생성(3소울) / ▶ 마법 사용 후, 같은 이름의 아이템(3소울)으로 핸드 빈공간 1에 생성. / ▶ 아이템 : +2 / 0 / +2 (원본 유닛과 동일한 능력) / ※ 2011년 여름 대박부스터 이벤트 유닛.
- 특수기술: 기술간파/마법변환
- 현재 줄(검토 대상):
  - r1 | AP1 이상으로 공격시 적군 기술 보유 유닛이면 AP,DP = 0이 된다. | on_attack | AP ≥ 1; 적군 유닛이 기술 보유 | ∅ | opponent | set_stats | ap=0;dp=0 | n_turns:1 | high | 기술간파.
  - r2 | 자신 파괴시, 같은 이름의 마법카드로 변경하여 핸드 빈공간 1에 생성. | on_destroy | 아군 핸드 빈공간 존재 | ∅ | self | transform_card | same_name_card=마법;destination=아군 핸드 빈공간 1 | instant | high | ∅
  - r3 | 파괴 시, 아군 필드 유닛 전체 영구히 AP+1 / HP+1 효과의 마법카드로 변경, 핸드 빈공간 1에 생성(3소울) | on_destroy | 아군 핸드 빈공간 존재 | 3소울 | ally_hand_unit_one | create_card | card=동일명 마법;effect_target=all_allies;effect=ap=+1;hp=+1;duration=permanent;destination=핸드 빈공간 1 | instant | medium | 생성 마법의 효과.
  - r4 | 마법 사용 후, 같은 이름의 아이템(3소울)으로 핸드 빈공간 1에 생성. | on_soul_cost | 해당 마법 사용; 아군 핸드 빈공간 존재 | 3소울 | ally_hand_unit_one | create_card | card=동일명 아이템;destination=아군 핸드 빈공간 1 | instant | high | ∅
  - r5 | 아이템 : +2 / 0 / +2 (원본 유닛과 동일한 능력) | on_equip | ∅ | ∅ | equipped_unit | modify_stats | ap=+2;dp=0;hp=+2 | while_equipped | high | ∅

### X08023 | 악령의군주 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: ▶ 성장 유닛 : 3턴 째 정해진 아이템 장착.▶ 장착아이템 : 흡혈박쥐머리 : ●○, 장비/마법, +1/ 0/ +1, 흡혈공격기술부여.▶ 핸드에서 필드로 카드를 소환할때, 성장상태가 바로 적용됩니다.▶ 상성효과 :.악령의군주 → 고스트로드 : AP/HP+2.고스트로드 → 악령의군주 : C+1
- 특수기술: 흡혈공격
- 현재 줄(검토 대상):
  - r1 | 3턴 째 정해진 아이템 장착. | turn_start | 턴=3 | ∅ | self | equip_rule | item=흡혈박쥐머리 | instant | medium | 성장 유닛. 핸드에서 필드로 소환하면 성장 상태가 즉시 적용됨.
  - r2 | +1/ 0/ +1 | on_equip | ∅ | ∅ | equipped_unit | modify_stats | ap=+1;dp=0;hp=+1 | while_equipped | high | 장착 아이템 흡혈박쥐머리의 AP/DP/HP 수치.
  - r3 | 흡혈공격 | on_equip | ∅ | ∅ | equipped_unit | grant_skill | skill=흡혈공격 | while_equipped | high | 장착 아이템 흡혈박쥐머리이 부여하는 기술.
  - r4 | 악령의군주 → 고스트로드 : AP/HP+2 | passive | 상성카드=고스트로드  | ∅ | self | modify_stats | ap=+2;hp=+2 | while_on_field | high | 상성효과 방향: 악령의군주 → 고스트로드 
  - r5 | C+1 | passive | 상성카드=악령의군주  | ∅ | self | modify_coin | coin=+1 | while_on_field | medium | AC/C 약어 의미 미확정.; C/AC/DC/HC=코인 계열(사용자 확인 12-10)
  - r6 | 핸드에서 필드로 카드를 소환할때, 성장상태가 바로 적용됩니다. | on_summon | 현재 턴 ≥ 3; 핸드에서 소환 | ∅ | self | equip_rule | item=흡혈박쥐머리 | instant | high | 성장 유닛은 턴 3 이후 핸드에서 필드로 소환할 때 정해진 아이템을 즉시 장착.

### X08024 | 화염무구전사 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: ▶ 성장 유닛 : 3턴 째 정해진 아이템 장착.▶ 장착아이템 : 화염투구 : ●, 장비, -1/ +1/ +1, 기술봉쇄기술부여.▶ 핸드에서 필드로 카드를 소환할때, 성장상태가 바로 적용됩니다.▶ 상성효과 :.화염무구전사 → 이블워리어S : AP/HP+2.이블워리어S → 화염무구전사 : AP+1, HP+2
- 특수기술: 기술봉쇄
- 현재 줄(검토 대상):
  - r1 | 3턴 째 정해진 아이템 장착. | turn_start | 턴=3 | ∅ | self | equip_rule | item=화염투구 | instant | medium | 성장 유닛. 핸드에서 필드로 소환하면 성장 상태가 즉시 적용됨.
  - r2 | -1/ +1/ +1 | on_equip | ∅ | ∅ | equipped_unit | modify_stats | ap=-1;dp=+1;hp=+1 | while_equipped | high | 장착 아이템 화염투구의 AP/DP/HP 수치.
  - r3 | 기술봉쇄 | on_equip | ∅ | ∅ | equipped_unit | grant_skill | skill=기술봉쇄 | while_equipped | high | 장착 아이템 화염투구이 부여하는 기술.
  - r4 | 화염무구전사 → 이블워리어S : AP/HP+2 | passive | 상성카드=이블워리어S  | ∅ | self | modify_stats | ap=+2;hp=+2 | while_on_field | high | 상성효과 방향: 화염무구전사 → 이블워리어S 
  - r5 | 이블워리어S → 화염무구전사 : AP+1, HP+2 | passive | 상성카드=화염무구전사  | ∅ | self | modify_stats | ap=+1;hp=+2 | while_on_field | high | 상성효과 방향: 이블워리어S → 화염무구전사 
  - r6 | 핸드에서 필드로 카드를 소환할때, 성장상태가 바로 적용됩니다. | on_summon | 현재 턴 ≥ 3; 핸드에서 소환 | ∅ | self | equip_rule | item=화염투구 | instant | high | 성장 유닛은 턴 3 이후 핸드에서 필드로 소환할 때 정해진 아이템을 즉시 장착.

### X08025 | 어린펭귄기사 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: ▶ 성장 유닛 : 3턴 째 정해진 아이템 장착. / ▶ 장착아이템 : 차가운단검 : ●, 장비/야수, +1/ =0/ +1, +10%. / ▶ 핸드에서 필드로 카드를 소환할때, 성장상태가 바로 적용됩니다. / ▶ 상성효과 / 펭귄조리장 → 어린펭귄기사 : AP/HP+1 / 어린펭귄기사 → 펭귄조리장 : AP/HP+2
- 특수기술: 일반공격
- 현재 줄(검토 대상):
  - r1 | 3턴 째 정해진 아이템 장착. | turn_start | 턴=3 | ∅ | self | equip_rule | item=차가운단검 | instant | medium | 성장 유닛. 핸드에서 필드로 소환하면 성장 상태가 즉시 적용됨.
  - r2 | =0 | on_equip | ∅ | ∅ | equipped_unit | set_stats | dp=0 | while_equipped | high | 장착 아이템 차가운단검의 AP/DP/HP 수치.
  - r3 | +1/ =0/ +1 | on_equip | ∅ | ∅ | equipped_unit | modify_stats | ap=+1;hp=+1 | while_equipped | high | 장착 아이템 차가운단검의 AP/DP/HP 수치.; Claude 분리(12-10)
  - r4 | +10% | on_equip | ∅ | ∅ | equipped_unit | other | +10% | while_equipped | low | 백분율 부가 수치의 의미 미확정.
  - r5 | 펭귄조리장 → 어린펭귄기사 : AP/HP+1 | passive | 상성카드=어린펭귄기사  | ∅ | self | modify_stats | ap=+2;hp=+2 | while_on_field | high | 상성효과 방향: 펭귄조리장 → 어린펭귄기사 
  - r6 | 어린펭귄기사 → 펭귄조리장 : AP/HP+2 | passive | 상성카드=펭귄조리장  | ∅ | self | modify_stats | ap=+1;hp=+1 | while_on_field | high | 상성효과 방향: 어린펭귄기사 → 펭귄조리장 
  - r7 | 핸드에서 필드로 카드를 소환할때, 성장상태가 바로 적용됩니다. | on_summon | 현재 턴 ≥ 3; 핸드에서 소환 | ∅ | self | equip_rule | item=차가운단검 | instant | high | 성장 유닛은 턴 3 이후 핸드에서 필드로 소환할 때 정해진 아이템을 즉시 장착.

### X08026 | 새끼흡혈거미 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: ▶ 성장 유닛 : 3턴 째 정해진 아이템 장착.▶ 장착아이템 : 체력의사과 : ●, 만능, 0/ 0/ +2.▶ 핸드에서 필드로 카드를 소환할때, 성장상태가 바로 적용됩니다.▶ 상성효과 :.새끼흡혈거미 → 스파이더솔져 : AP/HP+2.스파이더솔져 → 새끼흡혈거미 : AP+2, HP+1
- 특수기술: 일반공격
- 현재 줄(검토 대상):
  - r1 | 3턴 째 정해진 아이템 장착. | turn_start | 턴=3 | ∅ | self | equip_rule | item=체력의사과 | instant | medium | 성장 유닛. 핸드에서 필드로 소환하면 성장 상태가 즉시 적용됨.
  - r2 | 0/ 0/ +2 | on_equip | ∅ | ∅ | equipped_unit | modify_stats | ap=0;dp=0;hp=+2 | while_equipped | high | 장착 아이템 체력의사과의 AP/DP/HP 수치.
  - r3 | 새끼흡혈거미 → 스파이더솔져 : AP/HP+2 | passive | 상성카드=스파이더솔져  | ∅ | self | modify_stats | ap=+2;hp=+2 | while_on_field | high | 상성효과 방향: 새끼흡혈거미 → 스파이더솔져 
  - r4 | 스파이더솔져 → 새끼흡혈거미 : AP+2, HP+1 | passive | 상성카드=새끼흡혈거미  | ∅ | self | modify_stats | ap=+2;hp=+1 | while_on_field | high | 상성효과 방향: 스파이더솔져 → 새끼흡혈거미 
  - r5 | 핸드에서 필드로 카드를 소환할때, 성장상태가 바로 적용됩니다. | on_summon | 현재 턴 ≥ 3; 핸드에서 소환 | ∅ | self | equip_rule | item=체력의사과 | instant | high | 성장 유닛은 턴 3 이후 핸드에서 필드로 소환할 때 정해진 아이템을 즉시 장착.

### X08027 | 베이비니콜 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: ▶ 성장 유닛 : 3턴 째 정해진 아이템 장착.▶ 장착아이템 : 매직실버스푼 : ●, 장비, 0/ 0/ +2, -5%.▶ 핸드에서 필드로 카드를 소환할때, 성장상태가 바로 적용됩니다.▶ 상성효과 :.베이비니콜 → 니콜칭고르 : AP+1, HP+2.니콜칭고르 → 베이비니콜 : C-1, HP+1
- 특수기술: 일반공격
- 현재 줄(검토 대상):
  - r1 | 3턴 째 정해진 아이템 장착. | turn_start | 턴=3 | ∅ | self | equip_rule | item=매직실버스푼 | instant | medium | 성장 유닛. 핸드에서 필드로 소환하면 성장 상태가 즉시 적용됨.
  - r2 | 0/ 0/ +2 | on_equip | ∅ | ∅ | equipped_unit | modify_stats | ap=0;dp=0;hp=+2 | while_equipped | high | 장착 아이템 매직실버스푼의 AP/DP/HP 수치.
  - r3 | -5% | on_equip | ∅ | ∅ | equipped_unit | other | -5% | while_equipped | low | 백분율 부가 수치의 의미 미확정.
  - r4 | 베이비니콜 → 니콜칭고르 : AP+1, HP+2 | passive | 상성카드=니콜칭고르  | ∅ | self | modify_stats | ap=+1;hp=+2 | while_on_field | high | 상성효과 방향: 베이비니콜 → 니콜칭고르 
  - r5 | HP+1 | passive | 상성카드=베이비니콜  | ∅ | self | modify_stats | hp=+1 | while_on_field | high | 상성효과 방향: 니콜칭고르 → 베이비니콜 
  - r6 | C-1 | passive | 상성카드=베이비니콜  | ∅ | self | modify_coin | coin=-1 | while_on_field | medium | AC/C 약어 의미 미확정.; C/AC/DC/HC=코인 계열(사용자 확인 12-10)
  - r7 | 핸드에서 필드로 카드를 소환할때, 성장상태가 바로 적용됩니다. | on_summon | 현재 턴 ≥ 3; 핸드에서 소환 | ∅ | self | equip_rule | item=매직실버스푼 | instant | high | 성장 유닛은 턴 3 이후 핸드에서 필드로 소환할 때 정해진 아이템을 즉시 장착.
