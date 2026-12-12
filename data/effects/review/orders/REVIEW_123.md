# REVIEW_123 — 효과 24개 재검수 (X07737 ~ X07788, 종류: 유닛)

이 작업은 **이미 만들어진 효과 표를 원문과 다시 대조해 틀린 곳을 찾는 일**이다. 새로 분류하는 일이 아니다. 이전 맥락은 없다고 생각하고 아래 순서를 **번호대로** 따른다.

## 순서
1. **`data/effects/review/REVIEW_RULES.md`를 끝까지 읽는다.** 판정 기준·오류 유형·출력 형식이 거기 있다. (읽지 않고 시작하면 결과를 쓸 수 없다.)
2. **`data/effects/orders/LITE_RULES.md`를 끝까지 읽는다.** 허용 값(trigger/target/operation/duration)과 확정 규칙이 거기 있다.
3. 이 파일 아래의 ID 블록을 **위에서부터 하나씩** 읽는다. 블록마다 REVIEW_RULES 3장의 순서(원문 조각 나누기 → 조각마다 대응 줄 찾기 → 줄 점검 → 판정)를 **실제로 수행**한다. 코드·키워드 검색으로 자동 판정하지 않는다.
4. ID마다 판정 한 줄을 `data/effects/review/results/REVIEW_123_verdict.csv`에 쓴다 (OK / FIX / ASK).
5. FIX인 ID는 **그 ID의 줄 전체를 고친 버전**으로 `data/effects/review/results/REVIEW_123_fixrows.csv`에 쓴다 (12열 표준 형식, REVIEW_RULES 6장).
6. 제출 전에 REVIEW_RULES 8장의 자체 점검을 한다.
7. `data/effects/PROGRESS.md` 맨 아래에 한 줄 추가하고, 작업 브랜치 `chatgpt-workspace`에만 저장한다(`main`은 읽기 전용). 그다음 **멈추고** 보고한다. 다음 주문서는 사용자가 지시할 때만 시작한다.

- 결과 파일 1: `data/effects/review/results/REVIEW_123_verdict.csv`
- 결과 파일 2: `data/effects/review/results/REVIEW_123_fixrows.csv` (FIX가 하나도 없으면 헤더만 있는 파일)
- 보고 형식(한 줄): `REVIEW_123 완료. ID 24/24, OK a / FIX b / ASK c, 불확실: X0….`
- 이 파일에 있는 ID만 다룬다. 다른 ID·다른 파일의 내용을 가져와 섞지 않는다.

## 줄 표기법
현재 줄은 `r번호 | source_span | trigger | condition | cost | target | operation | value | duration | confidence | note` 순서다. `∅`는 빈칸이다. 원문의 `/`는 카드 위 줄바꿈 자리이므로 문장을 이어서 읽는다.

---

### X07737 | 벨룸 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 기술간파 / AP1 이상으로 공격시 적군 기술 보유 유닛이면 AP,DP = 0이 된다. / 메모리얼 / 자신 파괴시, 적 배틀 필드 유닛1과 맨 뒤 유닛1은 아군적군 핸드 카드수의 합 만큼 AP/HP 감소. / (적군이 1인 경우 해당 유닛에 핸드 카드수의 합만큼 공체 감소가 두번 처리되게 됩니다.) / 벨룸 유닛은 새크리파이스, 유니온 상태가 무한턴 부여되어 소환됩니다. / 관련 상태는 유닛에 포함되어 있는 상태로 매턴 소울코스트시 새로 적용됩니다. / 해당 상태에 대한 자세한 설명은 FAQ를 참조 부탁 드립니다.
- 특수기술: 기술간파/메모리얼
- 현재 줄(검토 대상):
  - r1 | 새크리파이스, 유니온 상태가 무한턴 부여되어 소환됩니다 | on_summon | ∅ | ∅ | self | apply_status | status=새크리파이스;status=유니온 | persistent | medium | 두 상태를 함께 소환 시 부여.
  - r2 | 매턴 소울코스트시 새로 적용됩니다 | on_soul_cost | 매턴 소울코스트 시; 해당 상태 보유 | ∅ | self | apply_status | status=새크리파이스;status=유니온 | persistent | low | FAQ 세부 효과가 제공되지 않아 상태 재적용 사실만 기록.
  - r3 | AP1 이상으로 공격시 적군 기술 보유 유닛이면 AP,DP = 0이 된다 | on_attack | AP ≥ 1; 상대가 기술 보유 유닛 | ∅ | opponent | set_stats | ap=0;dp=0 | n_turns:1 | high | ∅
  - r4 | 자신 파괴시, 적 배틀 필드 유닛1과 맨 뒤 유닛1은 아군적군 핸드 카드수의 합 만큼 AP/HP 감소 | on_destroy | ∅ | ∅ | enemy_field_unit_1 | modify_stats | ap=-(아군+적군 핸드 카드 수 합);hp=-(아군+적군 핸드 카드 수 합) | n_turns:1 | medium | 적 필드 유닛1 대상. 맨 뒤 대상은 별도 행; 적 유닛이 1개면 동일 대상에 두 번 적용.
  - r5 | 맨 뒤 유닛1은 아군적군 핸드 카드수의 합 만큼 AP/HP 감소 | on_destroy | ∅ | ∅ | last_enemy_field_unit | modify_stats | ap=-(아군+적군 핸드 카드 수 합);hp=-(아군+적군 핸드 카드 수 합) | n_turns:1 | medium | 맨 뒤 적 필드 유닛 대상. 적 유닛이 1개면 첫 번째 대상과 중복 적용.

### X07738 | 루멘 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 순화능력 / AP1 이상으로 공격시 상대 AP가 5 이상이면 공격 후 상대 AP/DP=0. / 메타포 / 자신 파괴시, 적 핸드 카드 수 만큼 적 필드 유닛 전체 AP/DP/HP 감소. / 루멘 유닛은 새크리파이스, 유니온 상태가 무한턴 부여되어 소환됩니다. / 관련 상태는 유닛에 포함되어 있는 상태로 매턴 소울코스트시 새로 적용됩니다. / 해당 상태에 대한 자세한 설명은 FAQ를 참조 부탁 드립니다.
- 특수기술: 순화능력/메타포
- 현재 줄(검토 대상):
  - r1 | 새크리파이스, 유니온 상태가 무한턴 부여되어 소환됩니다 | on_summon | ∅ | ∅ | self | apply_status | status=새크리파이스;status=유니온 | persistent | medium | 두 상태를 함께 소환 시 부여.
  - r2 | 매턴 소울코스트시 새로 적용됩니다 | on_soul_cost | 매턴 소울코스트 시; 해당 상태 보유 | ∅ | self | apply_status | status=새크리파이스;status=유니온 | persistent | low | FAQ 세부 효과가 제공되지 않아 상태 재적용 사실만 기록.
  - r3 | AP1 이상으로 공격시 상대 AP가 5 이상이면 공격 후 상대 AP/DP=0 | on_attack | AP ≥ 1; 상대 AP ≥ 5; 공격 후 | ∅ | opponent | set_stats | ap=0;dp=0 | n_turns:1 | high | ∅
  - r4 | 자신 파괴시, 적 핸드 카드 수 만큼 적 필드 유닛 전체 AP/DP/HP 감소 | on_destroy | ∅ | ∅ | all_enemies | modify_stats | ap=-(적 핸드 카드 수);dp=-(적 핸드 카드 수);hp=-(적 핸드 카드 수) | n_turns:1 | medium | 적 필드 전체 유닛에 동일 감소량 적용.

### X07739 | 황혼의관찰자 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 격노 / 방어시 적군 유닛에게 자신이 공격을 받으면 자신의 HP가 깎인 수치만큼 AP 상승. / 섀도우스킬(페어리콜 ○○) : AP1 이상 공격시, 아군필드 다음위치에 사랑, 용기, 지혜의정령 중 1을 무작위로 소환 후 소각장 3장 소각. (소각장 부족하면 소환불가)
- 특수기술: 격노
- 현재 줄(검토 대상):
  - r1 | 방어시 적군 유닛에게 자신이 공격을 받으면 자신의 HP가 깎인 수치만큼 AP 상승 | on_damaged | 방어 중 피격 | ∅ | self | modify_stats | ap=+(감소한 HP) | this_attack | medium | ∅
  - r2 | AP1 이상 공격시, 아군필드 다음위치에 사랑, 용기, 지혜의정령 중 1을 무작위로 소환 | on_attack | AP ≥ 1; 아군 소각장 카드 3장 이상 | ○○ | next_ally_field_unit | create_card | card=사랑의정령¦용기의정령¦지혜의정령;selection=random | instant | medium | 섀도우스킬 페어리콜. 다음 위치에 소환되어 해당 위치 카드의 행동 상태를 물려받음.
  - r3 | 소각장 3장 소각 | on_attack | AP ≥ 1; 아군 소각장 카드 3장 이상 | ○○ | ally_discard_pile | discard_card | count=3;from=아군 소각장 | instant | medium | 정령 소환 후 소각. 소각장 카드가 3장 미만이면 소환 불가.

### X07742 | 해적단원 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: ▶ 갑판원A -> 해적단원A : AC+1. / ▶ 해적단원A -> 갑판원A : AP+1, HP+2.
- 특수기술: 일반공격
- 현재 줄(검토 대상):
  - r1 | 갑판원A -> 해적단원A : AC+1 | passive | 상성: 갑판원A → 해적단원A | ∅ | self | modify_coin | AC=+1 | n_turns:1 | low | AC 의미와 계산 방식 미확정. 사용자 확정 규칙에 따라 원문 표기 보존.; 기간정리1210:R4
  - r2 | 해적단원A -> 갑판원A : AP+1, HP+2 | passive | 상성: 해적단원A → 갑판원A | ∅ | self | modify_stats | ap=+1;hp=+2 | n_turns:1 | medium | 방향성 상성 효과.

### X07745 | 무뢰군사 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 실드어택 / AP 1이상 공격시, 적 유닛과 자신의 DP수치 차이만큼 추가데미지를 준다. / ▶ 상성효과 : 무뢰군사 -> 일제작 : HP+2, 10%
- 특수기술: 실드어택
- 현재 줄(검토 대상):
  - r1 | AP 1이상 공격시, 적 유닛과 자신의 DP수치 차이만큼 추가데미지를 준다 | on_attack | AP ≥ 1 | ∅ | opponent | add_bonus_damage | abs(적 DP-자신 DP) | this_attack | medium | DP 차이의 절댓값으로 해석.
  - r2 | 무뢰군사 -> 일제작 : HP+2 | passive | 상성: 무뢰군사 → 일제작 | ∅ | self | modify_stats | hp=+2 | n_turns:1 | medium | 방향성 상성 효과.
  - r3 | 10% | passive | 상성: 무뢰군사 → 일제작 | ∅ | self | other | 10% | n_turns:1 | low | 10%의 적용 대상·계산 기준이 원문에 없어 원문값 보존.

### X07746 | 페르조가무 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 마일리지상점이동 / 뫼비우스 : AP1 이상 공격시, 자신의 유지비 만큼 적 필드 특수능력 유닛 전체 공방체 각각 감소 / 소울익스플로 : 자신 파괴시, 자신 레벨 이하 레벨인 아군적군 필드 유닛 전체에게 자폭공격 기술 부여 / 상태부여형 섀도우오라 : ○ 적 필드 특수능력 보유 유닛 1에게 망각상태와 하급행운상태 1턴간 부여
- 특수기술: 뫼비우스/소울익스플로
- 현재 줄(검토 대상):
  - r1 | AP1 이상 공격시, 자신의 유지비 만큼 적 필드 특수능력 유닛 전체 공방체 각각 감소 | on_attack | AP ≥ 1; 적 필드 특수능력 보유 유닛 | ∅ | all_enemies | modify_stats | ap=-(자신 유지비);dp=-(자신 유지비);hp=-(자신 유지비) | n_turns:1 | medium | 특수능력 보유 적 유닛 전체 대상.
  - r2 | 아군 | on_destroy | 자신 파괴; 유닛 레벨 ≤ 자신 레벨 | ∅ | all_allies | grant_skill | skill=자폭공격 | n_turns:1 | medium | 자신 레벨 이하인 아군 필드 유닛에게 부여.
  - r3 | 적군 필드 유닛 전체에게 자폭공격 기술 부여 | on_destroy | 자신 파괴; 유닛 레벨 ≤ 자신 레벨 | ∅ | all_enemies | grant_skill | skill=자폭공격 | n_turns:1 | medium | 자신 레벨 이하인 적군 필드 유닛에게 부여.
  - r4 | ○ 적 필드 특수능력 보유 유닛 1에게 망각상태와 하급행운상태 1턴간 부여 | activated | 적 필드 특수능력 보유 유닛 1 | ○ | enemy_field_unit_1 | apply_status | status=망각 | n_turns:1 | medium | 상태부여형 섀도우오라. ○ 소울 1개 비용.
  - r5 | 하급행운상태 1턴간 부여 | activated | 적 필드 특수능력 보유 유닛 1 | ○ | enemy_field_unit_1 | apply_status | status=하급행운 | n_turns:1 | medium | 상태부여형 섀도우오라. ○ 소울 1개 비용.

### X07748 | 섀도우와이번 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 컨슘 / Lv2 이하의 적 파괴시, 상대 유닛 HP 흡수. / 해당 유닛은 필드 소환시 망각상태가 3턴간 부여됩니다. / 망각상태 : 일반공격 기술부여, C-1
- 특수기술: 컨슘
- 현재 줄(검토 대상):
  - r1 | Lv2 이하의 적 파괴시, 상대 유닛 HP 흡수 | on_kill | 적 레벨 ≤ 2 | ∅ | self | modify_stats | hp=+상대 유닛 HP | n_turns:1 | medium | 기존 Master의 동일 효과 선례를 따름. 흡수 대상은 파괴된 상대 유닛.
  - r2 | 해당 유닛은 필드 소환시 망각상태가 3턴간 부여됩니다 | on_summon | ∅ | ∅ | self | apply_status | status=망각 | n_turns:3 | high | ∅
  - r3 | 일반공격 기술부여 | passive | 망각상태 보유 | ∅ | self | grant_skill | skill=일반공격 | n_turns:3 | medium | 망각상태의 기술 부여.
  - r4 | C-1 | passive | 망각상태 보유 | ∅ | self | modify_coin | coin=-1 | n_turns:3 | medium | C 의미 미확정. 원문 표기 보존.; C/AC/DC/HC=코인 계열(사용자 확인 12-10)

### X07752 | 압둘싸미 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 약탈공격 : AP 1이상으로 공격시, 자신과 상대의 코인 수 차이만큼 추가데미지. / 해당 유닛은 필드 소환시 미스틱상태가 3턴간 부여됩니다. / 미스틱 : 턴 10의 자리 수만큼 공방체 증가, 턴의 1의 자리수 x5 만큼 코인확률 증가. / 해당 유닛은 1차강화능력을 가지고 있습니다. / ★ 1차 강화능력 : 핸드에서 소각장으로 버릴 경우 사용가능한 무소울 1을 생성합니다.
- 특수기술: 약탈공격
- 현재 줄(검토 대상):
  - r1 | AP 1이상으로 공격시, 자신과 상대의 코인 수 차이만큼 추가데미지 | on_attack | AP ≥ 1 | ∅ | opponent | add_bonus_damage | abs(자신 코인 수-상대 코인 수) | this_attack | high | 사용자 확정: 코인 수 차이의 절댓값.
  - r2 | 해당 유닛은 필드 소환시 미스틱상태가 3턴간 부여됩니다 | on_summon | ∅ | ∅ | self | apply_status | status=미스틱 | n_turns:3 | high | ∅
  - r3 | 턴 10의 자리 수만큼 공방체 증가 | passive | 미스틱상태 보유 | ∅ | self | modify_stats | ap=+(턴 10의 자리 수);dp=+(턴 10의 자리 수);hp=+(턴 10의 자리 수) | n_turns:3 | medium | 미스틱상태의 턴 십의 자리 수 기준 공방체 증가.
  - r4 | 턴의 1의 자리수 x5 만큼 코인확률 증가 | passive | 미스틱상태 보유 | ∅ | self | modify_coin | coin_probability=+(턴 1의 자리 수×5%) | n_turns:3 | medium | 미스틱상태의 턴 일의 자리 수 기준 코인확률 증가.
  - r5 | 1차 강화능력 : 핸드에서 소각장으로 버릴 경우 사용가능한 무소울 1을 생성합니다 | on_discard | 핸드에서 소각장으로 버릴 때 | ∅ | own_player | generate_soul | type=무소울;count=1 | instant | high | 1차 강화능력.

### X07754 | 에리스의토끼 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 방어변환 / AP1 이상으로 공격시 상대를 공격후 상대의 DP기호가 반대로 변환된다. / 해당 유닛은 필드 소환시 클론상태가 3턴간 부여됩니다. / 클론상태 : 상태해제시, 동일한 유닛 복사 생성 후 아군 백필드 지형1 파괴.
- 특수기술: 방어변환
- 현재 줄(검토 대상):
  - r1 | AP1 이상으로 공격시 상대를 공격후 상대의 DP기호가 반대로 변환된다 | on_attack | AP ≥ 1; 공격 후 | ∅ | opponent | flip_symbol | symbol=DP | n_turns:1 | medium | DP 기호 반전.
  - r2 | 해당 유닛은 필드 소환시 클론상태가 3턴간 부여됩니다 | on_summon | ∅ | ∅ | self | apply_status | status=클론 | n_turns:3 | high | ∅
  - r3 | 동일한 유닛 복사 생성 | on_status_end | 클론상태 해제 | ∅ | unknown | create_card | card=동일 유닛 복사 | instant | medium | 클론상태 해제 시 동일 유닛 복사 생성. 생성 위치가 원문에 없어 unknown.
  - r4 | 아군 백필드 지형1 파괴 | on_status_end | 클론상태 해제 | ∅ | ally_backfield_terrain | destroy | terrain=아군 백필드 지형1 | instant | medium | 클론상태 해제 시 아군 백필드 첫 지형 파괴.

### X07756 | 포저벨 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 솔생성 / AP1 이상으로 공격시 자신의 속성 소울 1개를 다음턴에 추가한다. / 해당 유닛은 필드 소환시 어딕션 상태가 2턴간 부여됩니다. / 어딕션상태 : 자신의 이름 수 만큼 공체 증가. 상태해제시 파괴.
- 특수기술: 솔생성
- 현재 줄(검토 대상):
  - r1 | AP1 이상으로 공격시 자신의 속성 소울 1개를 다음턴에 추가한다 | on_attack | AP ≥ 1 | ∅ | own_player | generate_soul | type=자신 속성 유소울;count=1;when=next_turn | instant | high | ∅
  - r2 | 해당 유닛은 필드 소환시 어딕션 상태가 2턴간 부여됩니다 | on_summon | ∅ | ∅ | self | apply_status | status=어딕션 | n_turns:2 | high | ∅
  - r3 | 자신의 이름 수 만큼 공체 증가 | passive | 어딕션상태 보유 | ∅ | self | modify_stats | ap=+자신 카드 이름 글자 수;hp=+자신 카드 이름 글자 수 | n_turns:2 | medium | 이름 수는 카드 이름의 실제 글자 수.
  - r4 | 상태해제시 파괴 | on_status_end | 어딕션상태 해제 | ∅ | self | destroy | self | instant | high | ∅

### X07757 | 무기상인 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 헌신방어 / 자신 파괴시 아군 필드 다음 유닛 공방체 +1 / 해당 유닛은 필드 소환시 클랜 상태가 3턴간 부여됩니다. / 클랜상태 : 아군 필드, 핸드 유닛 중 자신과 같은 소속 유닛 수에 따라 공방체 증가. (자신 포함) / 유닛1 : AP+1 / 유닛2 : AP+1, HP+1 / 유닛3 : AP+1, DP+1, HP+1 / 유닛4 : AP+2, DP+1, HP+1 / 유닛5 : AP+2, DP+1, HP+2 / 유닛6 : AP+2, DP+2, HP+2 / 유닛7 : AP+3, DP+2, HP+2 / 유닛8 : AP+3, DP+2, HP+3 / 유닛9 : AP+3, DP+3, HP+3 / 유닛10 : AP+4, DP+3, HP+3
- 특수기술: 헌신방어
- 현재 줄(검토 대상):
  - r1 | 자신 파괴시 아군 필드 다음 유닛 공방체 +1 | on_destroy | ∅ | ∅ | next_ally_field_unit | modify_stats | ap=+1;dp=+1;hp=+1 | n_turns:1 | medium | 다음 위치 유닛. 해당 위치의 행동 상태를 유지.
  - r2 | 해당 유닛은 필드 소환시 클랜 상태가 3턴간 부여됩니다 | on_summon | ∅ | ∅ | self | apply_status | status=클랜 | n_turns:3 | high | ∅
  - r3 | 유닛1 : AP+1 | passive | 아군 필드+핸드의 동일 소속 유닛 수(자신 포함); unit_count=1 | ∅ | self | modify_stats | ap=+1 | n_turns:3 | medium | 클랜 상태의 소속 유닛 수별 공방체 보너스.
  - r4 | 유닛2 : AP+1, HP+1 | passive | 아군 필드+핸드의 동일 소속 유닛 수(자신 포함); unit_count=2 | ∅ | self | modify_stats | ap=+1;hp=+1 | n_turns:3 | medium | 클랜 상태의 소속 유닛 수별 공방체 보너스.
  - r5 | 유닛3 : AP+1, DP+1, HP+1 | passive | 아군 필드+핸드의 동일 소속 유닛 수(자신 포함); unit_count=3 | ∅ | self | modify_stats | ap=+1;dp=+1;hp=+1 | n_turns:3 | medium | 클랜 상태의 소속 유닛 수별 공방체 보너스.
  - r6 | 유닛4 : AP+2, DP+1, HP+1 | passive | 아군 필드+핸드의 동일 소속 유닛 수(자신 포함); unit_count=4 | ∅ | self | modify_stats | ap=+2;dp=+1;hp=+1 | n_turns:3 | medium | 클랜 상태의 소속 유닛 수별 공방체 보너스.
  - r7 | 유닛5 : AP+2, DP+1, HP+2 | passive | 아군 필드+핸드의 동일 소속 유닛 수(자신 포함); unit_count=5 | ∅ | self | modify_stats | ap=+2;dp=+1;hp=+2 | n_turns:3 | medium | 클랜 상태의 소속 유닛 수별 공방체 보너스.
  - r8 | 유닛6 : AP+2, DP+2, HP+2 | passive | 아군 필드+핸드의 동일 소속 유닛 수(자신 포함); unit_count=6 | ∅ | self | modify_stats | ap=+2;dp=+2;hp=+2 | n_turns:3 | medium | 클랜 상태의 소속 유닛 수별 공방체 보너스.
  - r9 | 유닛7 : AP+3, DP+2, HP+2 | passive | 아군 필드+핸드의 동일 소속 유닛 수(자신 포함); unit_count=7 | ∅ | self | modify_stats | ap=+3;dp=+2;hp=+2 | n_turns:3 | medium | 클랜 상태의 소속 유닛 수별 공방체 보너스.
  - r10 | 유닛8 : AP+3, DP+2, HP+3 | passive | 아군 필드+핸드의 동일 소속 유닛 수(자신 포함); unit_count=8 | ∅ | self | modify_stats | ap=+3;dp=+2;hp=+3 | n_turns:3 | medium | 클랜 상태의 소속 유닛 수별 공방체 보너스.
  - r11 | 유닛9 : AP+3, DP+3, HP+3 | passive | 아군 필드+핸드의 동일 소속 유닛 수(자신 포함); unit_count=9 | ∅ | self | modify_stats | ap=+3;dp=+3;hp=+3 | n_turns:3 | medium | 클랜 상태의 소속 유닛 수별 공방체 보너스.
  - r12 | 유닛10 : AP+4, DP+3, HP+3 | passive | 아군 필드+핸드의 동일 소속 유닛 수(자신 포함); unit_count=10 | ∅ | self | modify_stats | ap=+4;dp=+3;hp=+3 | n_turns:3 | medium | 클랜 상태의 소속 유닛 수별 공방체 보너스.

### X07759 | 오크 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 기선제압 / 적군이 아군보다 이하 레벨일 경우 데미지를 1 덜 받는다. / 해당 유닛은 필드 소환시 클랜 상태가 3턴간 부여됩니다. / 클랜상태 : 아군 필드, 핸드 유닛 중 자신과 같은 소속 유닛 수에 따라 공방체 증가. (자신 포함) / 유닛1 : AP+1 / 유닛2 : AP+1, HP+1 / 유닛3 : AP+1, DP+1, HP+1 / 유닛4 : AP+2, DP+1, HP+1 / 유닛5 : AP+2, DP+1, HP+2 / 유닛6 : AP+2, DP+2, HP+2 / 유닛7 : AP+3, DP+2, HP+2 / 유닛8 : AP+3, DP+2, HP+3 / 유닛9 : AP+3, DP+3, HP+3 / 유닛10 : AP+4, DP+3, HP+3
- 특수기술: 기선제압
- 현재 줄(검토 대상):
  - r1 | 적군이 아군보다 이하 레벨일 경우 데미지를 1 덜 받는다 | on_damaged | 적군 레벨 ≤ 아군 레벨 | ∅ | self | reduce_damage_taken | 1 | this_attack | medium | 아군은 효과 보유자 측.
  - r2 | 해당 유닛은 필드 소환시 클랜 상태가 3턴간 부여됩니다 | on_summon | ∅ | ∅ | self | apply_status | status=클랜 | n_turns:3 | high | ∅
  - r3 | 유닛1 : AP+1 | passive | 아군 필드+핸드의 동일 소속 유닛 수(자신 포함); unit_count=1 | ∅ | self | modify_stats | ap=+1 | n_turns:3 | medium | 클랜 상태의 소속 유닛 수별 공방체 보너스.
  - r4 | 유닛2 : AP+1, HP+1 | passive | 아군 필드+핸드의 동일 소속 유닛 수(자신 포함); unit_count=2 | ∅ | self | modify_stats | ap=+1;hp=+1 | n_turns:3 | medium | 클랜 상태의 소속 유닛 수별 공방체 보너스.
  - r5 | 유닛3 : AP+1, DP+1, HP+1 | passive | 아군 필드+핸드의 동일 소속 유닛 수(자신 포함); unit_count=3 | ∅ | self | modify_stats | ap=+1;dp=+1;hp=+1 | n_turns:3 | medium | 클랜 상태의 소속 유닛 수별 공방체 보너스.
  - r6 | 유닛4 : AP+2, DP+1, HP+1 | passive | 아군 필드+핸드의 동일 소속 유닛 수(자신 포함); unit_count=4 | ∅ | self | modify_stats | ap=+2;dp=+1;hp=+1 | n_turns:3 | medium | 클랜 상태의 소속 유닛 수별 공방체 보너스.
  - r7 | 유닛5 : AP+2, DP+1, HP+2 | passive | 아군 필드+핸드의 동일 소속 유닛 수(자신 포함); unit_count=5 | ∅ | self | modify_stats | ap=+2;dp=+1;hp=+2 | n_turns:3 | medium | 클랜 상태의 소속 유닛 수별 공방체 보너스.
  - r8 | 유닛6 : AP+2, DP+2, HP+2 | passive | 아군 필드+핸드의 동일 소속 유닛 수(자신 포함); unit_count=6 | ∅ | self | modify_stats | ap=+2;dp=+2;hp=+2 | n_turns:3 | medium | 클랜 상태의 소속 유닛 수별 공방체 보너스.
  - r9 | 유닛7 : AP+3, DP+2, HP+2 | passive | 아군 필드+핸드의 동일 소속 유닛 수(자신 포함); unit_count=7 | ∅ | self | modify_stats | ap=+3;dp=+2;hp=+2 | n_turns:3 | medium | 클랜 상태의 소속 유닛 수별 공방체 보너스.
  - r10 | 유닛8 : AP+3, DP+2, HP+3 | passive | 아군 필드+핸드의 동일 소속 유닛 수(자신 포함); unit_count=8 | ∅ | self | modify_stats | ap=+3;dp=+2;hp=+3 | n_turns:3 | medium | 클랜 상태의 소속 유닛 수별 공방체 보너스.
  - r11 | 유닛9 : AP+3, DP+3, HP+3 | passive | 아군 필드+핸드의 동일 소속 유닛 수(자신 포함); unit_count=9 | ∅ | self | modify_stats | ap=+3;dp=+3;hp=+3 | n_turns:3 | medium | 클랜 상태의 소속 유닛 수별 공방체 보너스.
  - r12 | 유닛10 : AP+4, DP+3, HP+3 | passive | 아군 필드+핸드의 동일 소속 유닛 수(자신 포함); unit_count=10 | ∅ | self | modify_stats | ap=+4;dp=+3;hp=+3 | n_turns:3 | medium | 클랜 상태의 소속 유닛 수별 공방체 보너스.

### X07763 | 카오스브링거 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: ☆ 섀도우펌핑(소속펌핑) : ●● +●(연속 사용시 1소울 증가) 해당 유닛과 동일한 소속의 아군 필드 유닛 수(자신 제외)만큼 자신의 공체 증가. / ☆ 섀도우오라 능력 ●●● : 자신의 레벨만큼 적 필드 유닛 1,2,3은 AP/DP 감소 후 자신 파괴.
- 특수기술: 일반공격
- 현재 줄(검토 대상):
  - r1 | 해당 유닛과 동일한 소속의 아군 필드 유닛 수(자신 제외)만큼 자신의 공체 증가 | activated | 동일 소속 아군 필드 유닛 수(자신 제외)=N | ●● +● | self | modify_stats | ap=+N;hp=+N | n_turns:1 | medium | 섀도우펌핑. ●의 소울 종류·차감 방식은 확정되지 않아 원문 표기를 cost에 보존. 연속 사용 시 발동비용 1소울 증가. ● 확인 필요.
  - r2 | 유닛 1 | activated | 섀도우오라; 적 필드 유닛 1 | ●●● | enemy_field_unit_1 | modify_stats | ap=-자신 레벨;dp=-자신 레벨 | n_turns:1 | medium | ●의 소울 종류·차감 방식은 확정되지 않아 원문 표기를 cost에 보존.
  - r3 | 2 | activated | 섀도우오라; 적 필드 유닛 2 | ∅ | enemy_field_unit_2 | modify_stats | ap=-자신 레벨;dp=-자신 레벨 | n_turns:1 | medium | ●의 소울 종류·차감 방식은 확정되지 않아 원문 표기를 cost에 보존.
  - r4 | 3은 AP/DP 감소 | activated | 섀도우오라; 적 필드 유닛 3 | ∅ | enemy_field_unit_3 | modify_stats | ap=-자신 레벨;dp=-자신 레벨 | n_turns:1 | medium | ●의 소울 종류·차감 방식은 확정되지 않아 원문 표기를 cost에 보존.
  - r5 | 자신 파괴 | activated | 섀도우오라; 적 필드 유닛 능력치 감소 후 | ∅ | self | destroy | self | instant | medium | 섀도우오라 후속 동작.

### X07767 | 피어스그렘린 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: ☆ 섀도우펌핑(종족펌핑) : ●● + ●(연속 사용시 1소울 증가) 해당 유닛과 동일한 종족의 아군 필드 유닛 수(자신 제외)만큼 자신의 공체 증가. / ☆ 섀도우오라 능력 : ●●●, 적 필드 유닛 1,2의 DP -2.
- 특수기술: 일반공격
- 현재 줄(검토 대상):
  - r1 | 해당 유닛과 동일한 종족의 아군 필드 유닛 수(자신 제외)만큼 자신의 공체 증가 | activated | 동일 종족 아군 필드 유닛 수(자신 제외)=N | ●● + ● | self | modify_stats | ap=+N;hp=+N | n_turns:1 | medium | 섀도우펌핑. ●의 소울 종류·차감 방식은 확정되지 않아 원문 표기를 cost에 보존. 연속 사용 시 발동비용 1소울 증가. ● 확인 필요.
  - r2 | 적 필드 유닛 1,2의 DP -2 | activated | 섀도우오라; 적 필드 유닛 1 | ●●● | enemy_field_unit_1 | modify_stats | dp=-2 | n_turns:1 | medium | ●의 소울 종류·차감 방식은 확정되지 않아 원문 표기를 cost에 보존.
  - r3 | 2의 DP -2 | activated | 섀도우오라; 적 필드 유닛 2 | ∅ | enemy_field_unit_2 | modify_stats | dp=-2 | n_turns:1 | medium | ●의 소울 종류·차감 방식은 확정되지 않아 원문 표기를 cost에 보존.

### X07768 | 자일나이트 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: ☆ 섀도우펌핑(종족펌핑) : ●● + ●(연속 사용시 1소울 증가) 해당 유닛과 동일한 종족의 아군 필드 유닛 수(자신 제외)만큼 자신의 공체 증가. / ☆ 섀도우오라 ●●● : 적 필드 유닛 1,2의 DP -2.
- 특수기술: 일반공격
- 현재 줄(검토 대상):
  - r1 | 해당 유닛과 동일한 종족의 아군 필드 유닛 수(자신 제외)만큼 자신의 공체 증가 | activated | 동일 종족 아군 필드 유닛 수(자신 제외)=N | ●● + ● | self | modify_stats | ap=+N;hp=+N | n_turns:1 | medium | 섀도우펌핑. ●의 소울 종류·차감 방식은 확정되지 않아 원문 표기를 cost에 보존. 연속 사용 시 발동비용 1소울 증가. ● 확인 필요.
  - r2 | 적 필드 유닛 1,2의 DP -2 | activated | 섀도우오라; 적 필드 유닛 1 | ●●● | enemy_field_unit_1 | modify_stats | dp=-2 | n_turns:1 | medium | ●의 소울 종류·차감 방식은 확정되지 않아 원문 표기를 cost에 보존.
  - r3 | 2의 DP -2 | activated | 섀도우오라; 적 필드 유닛 2 | ∅ | enemy_field_unit_2 | modify_stats | dp=-2 | n_turns:1 | medium | ●의 소울 종류·차감 방식은 확정되지 않아 원문 표기를 cost에 보존.

### X07771 | 텐타클올렝 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: ☆ 섀도우펌핑(소속펌핑) : ●● + ●(연속 사용시 1소울 증가) 해당 유닛과 동일한 소속의 아군 필드 유닛 수(자신 제외)만큼 자신의 공체 증가. / ☆ 섀도우오라 능력 : ●●●, 자신 제외한 아군 필드 유닛 1의 공방체 +1.
- 특수기술: 일반공격
- 현재 줄(검토 대상):
  - r1 | 해당 유닛과 동일한 소속의 아군 필드 유닛 수(자신 제외)만큼 자신의 공체 증가 | activated | 동일 소속 아군 필드 유닛 수(자신 제외)=N | ●● + ● | self | modify_stats | ap=+N;hp=+N | n_turns:1 | medium | 섀도우펌핑. ●의 소울 종류·차감 방식은 확정되지 않아 원문 표기를 cost에 보존. 연속 사용 시 발동비용 1소울 증가. ● 확인 필요.
  - r2 | 자신 제외한 아군 필드 유닛 1의 공방체 +1 | activated | 자신 제외한 아군 필드 첫 유닛 | ●●● | ally_field_unit_1 | modify_stats | ap=+1;dp=+1;hp=+1 | n_turns:1 | medium | ●의 소울 종류·차감 방식은 확정되지 않아 원문 표기를 cost에 보존.

### X07772 | 님블스피어 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: ☆ 섀도우펌핑(종족펌핑) : ●● + ●(연속 사용시 1소울 증가) 해당 유닛과 동일한 종족의 아군 필드 유닛 수(자신 제외)만큼 자신의 공체 증가. / ☆ 섀도우오라 능력 : ●●●, 자신 제외한 아군 필드 유닛 1의 공방체 +1.
- 특수기술: 일반공격
- 현재 줄(검토 대상):
  - r1 | 해당 유닛과 동일한 종족의 아군 필드 유닛 수(자신 제외)만큼 자신의 공체 증가 | activated | 동일 종족 아군 필드 유닛 수(자신 제외)=N | ●● + ● | self | modify_stats | ap=+N;hp=+N | n_turns:1 | medium | 섀도우펌핑. ●의 소울 종류·차감 방식은 확정되지 않아 원문 표기를 cost에 보존. 연속 사용 시 발동비용 1소울 증가. ● 확인 필요.
  - r2 | 자신 제외한 아군 필드 유닛 1의 공방체 +1 | activated | 자신 제외한 아군 필드 첫 유닛 | ●●● | ally_field_unit_1 | modify_stats | ap=+1;dp=+1;hp=+1 | n_turns:1 | medium | ●의 소울 종류·차감 방식은 확정되지 않아 원문 표기를 cost에 보존.

### X07773 | 허밍세이렌 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 종족형 섀도우펌핑 능력 : 해당 유닛과 동일한 종족의 아군 필드 유닛 수(자신 제외)만큼 자신의 공체 증가, 비용 : 자신 속성 2소울, 1회당 발동비용 1무소울씩 증가. / ★ 섀도우오라 능력 : 자신 제외한 아군 필드 유닛 1의 공방체 +1, 비용 : 3소울. / ☆ 상성효과 : / 머메프린세스 → 허밍세이렌 : AP/DP/HP+1, C+1, / 허밍세이렌 → 머메프린세스 : AP/HP+2, 코인확률+10%, / 엔젤머메이드 → 허밍세이렌 : AP/DP/HP+1, C+1, / 허무의반지 장착시 : AP+3, C+1, / 인어의보석 장착시 : AP/HP+1, C+1. / ☆ 상성카드 : 머메프린세스, 엔젤머메이드, 허무의반지, 인어의보석.
- 특수기술: 일반공격
- 현재 줄(검토 대상):
  - r1 | 해당 유닛과 동일한 종족의 아군 필드 유닛 수(자신 제외)만큼 자신의 공체 증가 | activated | 동일 종족 아군 필드 유닛 수(자신 제외)=N | 자신 속성 2소울;반복 사용시 무소울 비용 +1 | self | modify_stats | ap=+N;hp=+N | n_turns:1 | medium | 섀도우펌핑. 반복 사용마다 무소울 비용이 1씩 증가.
  - r2 | 자신 제외한 아군 필드 유닛 1의 공방체 +1 | activated | 자신 제외한 아군 필드 첫 유닛 | 3소울 | ally_field_unit_1 | modify_stats | ap=+1;dp=+1;hp=+1 | n_turns:1 | medium | ●의 소울 종류·차감 방식은 확정되지 않아 원문 표기를 cost에 보존.
  - r3 | 머메프린세스 → 허밍세이렌 : AP/DP/HP+1, C+1 | passive | 상성카드=머메프린세스 | ∅ | self | modify_stats | ap=+1;dp=+1;hp=+1 | while_on_field | medium | 상성효과.
  - r4 | C+1 | passive | 상성카드=머메프린세스 | ∅ | self | modify_coin | C=+1 | while_on_field | low | AC/DC/HC/C 미확정 약어는 원문값 보존.; 기간정리1210:R4
  - r5 | 허밍세이렌 → 머메프린세스 : AP/HP+2, 코인확률+10% | passive | 상성카드=허밍세이렌 | ∅ | self | modify_stats | ap=+2;hp=+2 | while_on_field | medium | 상성효과.
  - r6 | 코인확률+10% | passive | 상성카드=허밍세이렌 | ∅ | self | modify_coin | coin_probability=+10% | while_on_field | medium | AC/DC/HC/C 미확정 약어는 원문값 보존.
  - r7 | 엔젤머메이드 → 허밍세이렌 : AP/DP/HP+1, C+1 | passive | 상성카드=엔젤머메이드 | ∅ | self | modify_stats | ap=+1;dp=+1;hp=+1 | while_on_field | medium | 상성효과.
  - r8 | 엔젤머메이드 → 허밍세이렌 | passive | 상성카드=엔젤머메이드 | ∅ | self | modify_coin | C=+1 | while_on_field | low | AC/DC/HC/C 미확정 약어는 원문값 보존.; 기간정리1210:R4
  - r9 | 허무의반지 장착시 : AP+3, C+1 | passive | 아이템 장착=허무의반지 | ∅ | equipped_unit | modify_stats | ap=+3 | while_equipped | medium | 아이템 장착 중 능력치 효과.
  - r10 | 허무의반지 장착시 | passive | 아이템 장착=허무의반지 | ∅ | equipped_unit | modify_coin | C=+1 | while_equipped | low | 장착 아이템 부가 수치.; 기간정리1210:R4
  - r11 | 인어의보석 장착시 : AP/HP+1, C+1 | passive | 아이템 장착=인어의보석 | ∅ | equipped_unit | modify_stats | ap=+1;hp=+1 | while_equipped | medium | 아이템 장착 중 능력치 효과.
  - r12 | 인어의보석 장착시 | passive | 아이템 장착=인어의보석 | ∅ | equipped_unit | modify_coin | C=+1 | while_equipped | low | 장착 아이템 부가 수치.; 기간정리1210:R4

### X07776 | 하쉬롯트 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: ☆ 섀도우펌핑(소속펌핑) ●● + ●(연속 사용시 1소울 증가) 해당 유닛과 동일한 소속의 아군 필드 유닛 수(자신 제외)만큼 자신의 공체 증가. / ☆ 섀도우오라 능력 : ●, 자신 레벨+1 만큼 해당 턴 숲소울 증가 후 자신 소멸. / ☆ 상성효과 / 포레스트노움 → 하쉬롯트 : HP+3, AC+2 / 하쉬롯트 → 포레스트노움 : AP/DP/HP+1, 코인확률+10% / 드루이드헬퍼 → 하쉬롯트 : AP+1, HP+3 / 재생의창 장착시 : HP+3, 코인확률+10% / 마지막잎새 장착시 : HP+3, AC+2.
- 특수기술: 일반공격
- 현재 줄(검토 대상):
  - r1 | 해당 유닛과 동일한 소속의 아군 필드 유닛 수(자신 제외)만큼 자신의 공체 증가 | activated | 동일 소속 아군 필드 유닛 수(자신 제외)=N | ●● + ● | self | modify_stats | ap=+N;hp=+N | n_turns:1 | medium | 섀도우펌핑. ●의 소울 종류·차감 방식은 확정되지 않아 원문 표기를 cost에 보존. 연속 사용 시 발동비용 1소울 증가. ● 확인 필요.
  - r2 | 자신 레벨+1 만큼 해당 턴 숲소울 증가 | activated | 섀도우오라 발동 | ● | own_player | generate_soul | type=숲소울;count=자신 레벨+1;when=this_turn | instant | medium | ●의 소울 종류·차감 방식은 확정되지 않아 원문 표기를 cost에 보존.
  - r3 | 자신 소멸 | activated | 숲소울 생성 후 | ∅ | self | destroy | self | instant | medium | 섀도우오라 후속 동작.
  - r4 | 포레스트노움 → 하쉬롯트 : HP+3, AC+2 | passive | 상성카드=포레스트노움 | ∅ | self | modify_stats | hp=+3 | while_on_field | medium | 상성효과.
  - r5 | AC+2 | passive | 상성카드=포레스트노움 | ∅ | self | modify_coin | AC=+2 | while_on_field | low | AC/DC/HC/C 미확정 약어는 원문값 보존.; 기간정리1210:R4
  - r6 | 하쉬롯트 → 포레스트노움 : AP/DP/HP+1, 코인확률+10% | passive | 상성카드=하쉬롯트 | ∅ | self | modify_stats | ap=+1;dp=+1;hp=+1 | while_on_field | medium | 상성효과.
  - r7 | 하쉬롯트 → 포레스트노움 | passive | 상성카드=하쉬롯트 | ∅ | self | modify_coin | coin_probability=+10% | while_on_field | medium | AC/DC/HC/C 미확정 약어는 원문값 보존.
  - r8 | 드루이드헬퍼 → 하쉬롯트 : AP+1, HP+3 | passive | 상성카드=드루이드헬퍼 | ∅ | self | modify_stats | ap=+1;hp=+3 | while_on_field | medium | 상성효과.
  - r9 | 재생의창 장착시 : HP+3, 코인확률+10% | passive | 아이템 장착=재생의창 | ∅ | equipped_unit | modify_stats | hp=+3 | while_equipped | medium | 아이템 장착 중 능력치 효과.
  - r10 | 재생의창 장착시 | passive | 아이템 장착=재생의창 | ∅ | equipped_unit | modify_coin | coin_probability=+10% | while_equipped | medium | 장착 아이템 부가 수치.
  - r11 | 마지막잎새 장착시 : HP+3, AC+2 | passive | 아이템 장착=마지막잎새 | ∅ | equipped_unit | modify_stats | hp=+3 | while_equipped | medium | 아이템 장착 중 능력치 효과.
  - r12 | 마지막잎새 장착시 | passive | 아이템 장착=마지막잎새 | ∅ | equipped_unit | modify_coin | AC=+2 | while_equipped | low | 장착 아이템 부가 수치.; 기간정리1210:R4

### X07782 | 스톤아머 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 재생능력 : 공격시 자신의 HP+1. / ☆ 섀도우펌핑(종족펌핑) : ●● + ●(연속 사용시 1소울 증가), 해당 유닛과 동일한 종족의 아군 필드 유닛 수(자신 제외)만큼 자신의 공체 증가. / ☆ 섀도우오라 능력 : ● + ●(연속 사용시 1소울 증가), 아군 필드 아이템 장착 유닛 전체 공체 +1. / ☆ 상성효과 / 스프링드래곤 → 스톤아머 : AP/HP+2, C+1. / 스톤아머 → 스프링드래곤 : AP/HP+2, C+1 / 샌드미러 → 스톤아머 : AP/HP+2, C+1. / 전장의북 장착시 : AP+4, AC+1 / 록건틀렛 장착시 : AP+4, HP+1.
- 특수기술: 재생능력
- 현재 줄(검토 대상):
  - r1 | 공격시 자신의 HP+1 | on_attack | ∅ | ∅ | self | modify_stats | hp=+1 | this_attack | medium | 공격 중 자신에게 적용되는 수치 변화.
  - r2 | 해당 유닛과 동일한 종족의 아군 필드 유닛 수(자신 제외)만큼 자신의 공체 증가 | activated | ∅ | ●● + ● | self | modify_stats | ap=+(동일 종족 아군 필드 유닛 수);hp=+(동일 종족 아군 필드 유닛 수) | n_turns:1 | medium | 섀도우펌핑. 비용 기호 원문 보존.
  - r3 | 아군 필드 아이템 장착 유닛 전체 공체 +1 | activated | ∅ | ● + ● | all_allies | modify_stats | ap=+1;hp=+1 | n_turns:1 | medium | 섀도우오라.
  - r4 | 스프링드래곤 → 스톤아머 : AP/HP+2 | passive | 상대 카드=스프링드래곤 | ∅ | self | modify_stats | ap=+2;hp=+2 | while_on_field | medium | 상성효과 방향: 스프링드래곤이 상대일 때.
  - r5 | 스톤아머 → 스프링드래곤 : AP/HP+2 | passive | 상대 카드=스프링드래곤 | ∅ | self | modify_stats | ap=+2;hp=+2 | while_on_field | medium | 상성효과 역방향.
  - r6 | 샌드미러 → 스톤아머 : AP/HP+2 | passive | 상대 카드=샌드미러 | ∅ | self | modify_stats | ap=+2;hp=+2 | while_on_field | medium | 상성효과.
  - r7 | 스프링드래곤 → 스톤아머 : AP/HP+2, C+1. | passive | 상대 카드=스프링드래곤 | ∅ | self | modify_coin | coin=+1 | while_on_field | medium | C 약어의 적용 연산은 확인된 분류값이 없어 원문 보존.; C/AC/DC/HC=코인 계열(사용자 확인 12-10)
  - r8 | 스톤아머 → 스프링드래곤 : AP/HP+2, C+1 | passive | 상대 카드=스프링드래곤 | ∅ | self | modify_coin | coin=+1 | while_on_field | medium | C 약어의 적용 연산은 확인된 분류값이 없어 원문 보존.; C/AC/DC/HC=코인 계열(사용자 확인 12-10)
  - r9 | 샌드미러 → 스톤아머 : AP/HP+2, C+1. | passive | 상대 카드=샌드미러 | ∅ | self | modify_coin | coin=+1 | while_on_field | medium | C 약어의 적용 연산은 확인된 분류값이 없어 원문 보존.; C/AC/DC/HC=코인 계열(사용자 확인 12-10)
  - r10 | AP+4 | on_equip | 장착 아이템=전장의북 | ∅ | equipped_unit | modify_stats | ap=+4 | while_equipped | high | ∅
  - r11 | AC+1 | on_equip | 장착 아이템=전장의북 | ∅ | equipped_unit | modify_coin | ap_coin=+1 | while_equipped | medium | AC/DC/HC 수치 원문 보존. 기존 Master의 modify_coin 표현과 일치하며 세부 게임 내 의미는 미확정.; C/AC/DC/HC=코인 계열(사용자 확인 12-10)
  - r12 | 록건틀렛 장착시 : AP+4, HP+1 | on_equip | 장착 아이템=록건틀렛 | ∅ | equipped_unit | modify_stats | ap=+4;hp=+1 | while_equipped | high | ∅

### X07783 | 태양신의전령 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 방어지원 : AP 1 이상으로 공격시, 자신을 제외한 아군 필드 유닛 수=DP가 된다. / ☆ 섀도우펌핑(소속펌핑) : ●● + ●(연속 사용시 1소울 증가), 해당 유닛과 동일한 소속의 아군 필드 유닛 수(자신 제외)만큼 자신의 공체 증가. / ☆ 섀도우오라 능력 : ●●●, 자신 제외한 아군 필드 유닛 1의 코인 +1. / ☆ 상성효과 / 의문의기사단N → 태양신의전령 : AP/DP/HP+1, C+1. / 태양신의전령 → 의문의기사단N : AP+2, C+1, / 금사자기사단 → 태양신의전령 : AP/DP/HP+1, C+1, 코인확률+10%. / 왕국의향로 장착시 : AP/DP/HP+1, C+1. / 라의눈물 장착시 : AP/HP+2, DP+1.
- 특수기술: 방어지원
- 현재 줄(검토 대상):
  - r1 | 자신을 제외한 아군 필드 유닛 수=DP가 된다 | on_attack | AP ≥ 1 | ∅ | self | set_stats | dp=자신 제외 아군 필드 유닛 수 | this_attack | medium | 방어지원. DP를 수치로 설정.
  - r2 | 해당 유닛과 동일한 소속의 아군 필드 유닛 수(자신 제외)만큼 자신의 공체 증가 | activated | ∅ | ●● + ● | self | modify_stats | ap=+(동일 소속 아군 필드 유닛 수);hp=+(동일 소속 아군 필드 유닛 수) | n_turns:1 | medium | 섀도우펌핑.
  - r3 | 자신 제외한 아군 필드 유닛 1의 코인 +1 | activated | ∅ | ●●● | ally_field_unit_1 | modify_coin | coin=+1 | n_turns:1 | medium | 섀도우오라. 자신 제외 아군 필드에서 앞쪽 유닛 1개.
  - r4 | 의문의기사단N → 태양신의전령 : AP/DP/HP+1 | passive | 상대 카드=의문의기사단N | ∅ | self | modify_stats | ap=+1;dp=+1;hp=+1 | while_on_field | medium | 상성효과.
  - r5 | 태양신의전령 → 의문의기사단N : AP+2 | passive | 상대 카드=의문의기사단N | ∅ | self | modify_stats | ap=+2 | while_on_field | medium | 상성효과 역방향.
  - r6 | 금사자기사단 → 태양신의전령 : AP/DP/HP+1 | passive | 상대 카드=금사자기사단 | ∅ | self | modify_stats | ap=+1;dp=+1;hp=+1 | while_on_field | medium | 상성효과.
  - r7 | 왕국의향로 장착시 : AP/DP/HP+1 | on_equip | 장착 아이템=왕국의향로 | ∅ | equipped_unit | modify_stats | ap=+1;dp=+1;hp=+1 | while_equipped | high | ∅
  - r8 | 라의눈물 장착시 : AP/HP+2, DP+1 | on_equip | 장착 아이템=라의눈물 | ∅ | equipped_unit | modify_stats | ap=+2;dp=+1;hp=+2 | while_equipped | high | ∅

### X07785 | 러프오크 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: ☆ 섀도우펌핑(종족펌핑) : ●● + ●(연속 사용시 1소울 증가), 해당 유닛과 동일한 종족의 아군 필드 유닛 수(자신 제외)만큼 자신의 공체 증가. / ☆ 섀도우오라 : ●●●, 자신 제외한 아군 필드 유닛 1의 코인 +1.
- 특수기술: 일반공격
- 현재 줄(검토 대상):
  - r1 | 해당 유닛과 동일한 종족의 아군 필드 유닛 수(자신 제외)만큼 자신의 공체 증가 | activated | ∅ | ●● + ● | self | modify_stats | ap=+(동일 종족 아군 필드 유닛 수);hp=+(동일 종족 아군 필드 유닛 수) | n_turns:1 | medium | 섀도우펌핑.
  - r2 | 자신 제외한 아군 필드 유닛 1의 코인 +1 | activated | ∅ | ●●● | ally_field_unit_1 | modify_coin | coin=+1 | n_turns:1 | medium | 섀도우오라.

### X07786 | 태세킬러 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 방어무시 : 상대의 DP를 무시하고 HP를 직접공격한다. / ☆ 섀도우펌핑(소속펌핑) : ●● +●(연속 사용시 1소울 증가) 해당 유닛과 동일한 소속의 아군 필드 유닛 수(자신 제외)만큼 자신의 공체 증가. / ☆ 섀도우오라 능력 : ●●●, 자신 제외한 아군 필드 유닛 1의 코인 +1. / ☆ 상성효과. / 모래요정N → 태세킬러 : AP+3, HP+2, 코인확률+10% / 태세킬러 → 모래요정N : AP+3, HP+2, 코인확률+10%. / 그린뮤턴트 → 태세킬러 : AP+2, HP+3, DC-1, 코인확률+10%. / 모래채찍 장착시 : HP+4, / 빈휩 장착시 : HP+4.
- 특수기술: 방어무시
- 현재 줄(검토 대상):
  - r1 | 상대의 DP를 무시하고 HP를 직접공격한다 | on_attack | ∅ | ∅ | opponent | ignore_dp | ∅ | this_attack | high | 방어무시.
  - r2 | 해당 유닛과 동일한 소속의 아군 필드 유닛 수(자신 제외)만큼 자신의 공체 증가 | activated | ∅ | ●● +● | self | modify_stats | ap=+(동일 소속 아군 필드 유닛 수);hp=+(동일 소속 아군 필드 유닛 수) | n_turns:1 | medium | 섀도우펌핑.
  - r3 | 자신 제외한 아군 필드 유닛 1의 코인 +1 | activated | ∅ | ●●● | ally_field_unit_1 | modify_coin | coin=+1 | n_turns:1 | medium | 섀도우오라.
  - r4 | 모래요정N → 태세킬러 : AP+3, HP+2 | passive | 상대 카드=모래요정N | ∅ | self | modify_stats | ap=+3;hp=+2 | while_on_field | medium | 상성효과.
  - r5 | 태세킬러 → 모래요정N : AP+3, HP+2 | passive | 상대 카드=모래요정N | ∅ | self | modify_stats | ap=+3;hp=+2 | while_on_field | medium | 상성효과 역방향.
  - r6 | 그린뮤턴트 → 태세킬러 : AP+2, HP+3 | passive | 상대 카드=그린뮤턴트 | ∅ | self | modify_stats | ap=+2;hp=+3 | while_on_field | medium | 상성효과.
  - r7 | 그린뮤턴트 → 태세킬러 : AP+2, HP+3, DC-1, 코인확률+10% | passive | 상대 카드=그린뮤턴트 | ∅ | self | modify_coin | dp_coin=-1 | while_on_field | medium | AC/DC/HC 수치 원문 보존. 기존 Master의 modify_coin 표현과 일치하며 세부 게임 내 의미는 미확정.; C/AC/DC/HC=코인 계열(사용자 확인 12-10)
  - r8 | 모래채찍 장착시 : HP+4 | on_equip | 장착 아이템=모래채찍 | ∅ | equipped_unit | modify_stats | hp=+4 | while_equipped | high | ∅
  - r9 | 빈휩 장착시 : HP+4 | on_equip | 장착 아이템=빈휩 | ∅ | equipped_unit | modify_stats | hp=+4 | while_equipped | high | ∅

### X07788 | 템플그리핀 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: ☆ 섀도우펌핑(소속펌핑) : ●● +●(연속 사용시 1소울 증가), 해당 유닛과 동일한 소속의 아군 필드 유닛 수(자신 제외)만큼 자신의 공체 증가. / ☆ 섀도우오라 : ●, 자신 제외한 아군 필드 유닛 1의 코인확률 +10%.
- 특수기술: 일반공격
- 현재 줄(검토 대상):
  - r1 | 해당 유닛과 동일한 소속의 아군 필드 유닛 수(자신 제외)만큼 자신의 공체 증가 | activated | ∅ | ●● +● | self | modify_stats | ap=+(동일 소속 아군 필드 유닛 수);hp=+(동일 소속 아군 필드 유닛 수) | n_turns:1 | medium | 섀도우펌핑.
  - r2 | 자신 제외한 아군 필드 유닛 1의 코인확률 +10% | activated | ∅ | ● | ally_field_unit_1 | modify_coin | coin_rate=+10% | n_turns:1 | medium | 섀도우오라.
