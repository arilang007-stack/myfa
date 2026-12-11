# REVIEW_056 — 효과 25개 재검수 (X02562 ~ X02601, 종류: 아이템)

이 작업은 **이미 만들어진 효과 표를 원문과 다시 대조해 틀린 곳을 찾는 일**이다. 새로 분류하는 일이 아니다. 이전 맥락은 없다고 생각하고 아래 순서를 **번호대로** 따른다.

## 순서
1. **`data/effects/review/REVIEW_RULES.md`를 끝까지 읽는다.** 판정 기준·오류 유형·출력 형식이 거기 있다. (읽지 않고 시작하면 결과를 쓸 수 없다.)
2. **`data/effects/orders/LITE_RULES.md`를 끝까지 읽는다.** 허용 값(trigger/target/operation/duration)과 확정 규칙이 거기 있다.
3. 이 파일 아래의 ID 블록을 **위에서부터 하나씩** 읽는다. 블록마다 REVIEW_RULES 3장의 순서(원문 조각 나누기 → 조각마다 대응 줄 찾기 → 줄 점검 → 판정)를 **실제로 수행**한다. 코드·키워드 검색으로 자동 판정하지 않는다.
4. ID마다 판정 한 줄을 `data/effects/review/results/REVIEW_056_verdict.csv`에 쓴다 (OK / FIX / ASK).
5. FIX인 ID는 **그 ID의 줄 전체를 고친 버전**으로 `data/effects/review/results/REVIEW_056_fixrows.csv`에 쓴다 (12열 표준 형식, REVIEW_RULES 6장).
6. 제출 전에 REVIEW_RULES 8장의 자체 점검을 한다.
7. `data/effects/PROGRESS.md` 맨 아래에 한 줄 추가하고, 작업 브랜치 `chatgpt-workspace`에만 저장한다(`main`은 읽기 전용). 그다음 **멈추고** 보고한다. 다음 주문서는 사용자가 지시할 때만 시작한다.

- 결과 파일 1: `data/effects/review/results/REVIEW_056_verdict.csv`
- 결과 파일 2: `data/effects/review/results/REVIEW_056_fixrows.csv` (FIX가 하나도 없으면 헤더만 있는 파일)
- 보고 형식(한 줄): `REVIEW_056 완료. ID 25/25, OK a / FIX b / ASK c, 불확실: X0….`
- 이 파일에 있는 ID만 다룬다. 다른 ID·다른 파일의 내용을 가져와 섞지 않는다.

## 줄 표기법
현재 줄은 `r번호 | source_span | trigger | condition | cost | target | operation | value | duration | confidence | note` 순서다. `∅`는 빈칸이다. 원문의 `/`는 카드 위 줄바꿈 자리이므로 문장을 이어서 읽는다.

---

### X02562 | 가죽장갑 | 아이템 | 카드 1장
- 효과문: +1 / 0 / +1 DC-1 / 킬링어택 / ※ 아이템빌드업(3차강화 페널티) / 3차 강화능력을 가진 유닛에게 장 / 착시 열사, 데스상태 3턴간 부여.
- 능력_규칙설명: 킬링어택 : AP 1 이상 공격시, 자신의 AP/HP를 자신의 킬수+1만큼 최대 4까지 증가시킨 후 킬수+1. (킬수가 없어도 AP/HP가 증가되고 AP/HP 증가 후 킬이 증가됩니다.) / ◈ 아이템빌드업 : 장착시, 장착한 유닛이 3차강화능력 보유시 장착된 유닛에게 열사상태와 데스상태를 3턴간 부여한다 / ★ 열사 상태 : 소울코스트시 자신의 유소울 1개를 무소울로 교체. / ★ 데스 상태 : 상태 해제시 해당 상태가 해제된 유닛 소멸, 상태 해제로 인해 해당 유닛이 소멸될 시 보유하고 있는 모든 상태가 소멸됩니다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +1 / 0 / +1 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+1;dp=0;hp=+1 | while_equipped | high | ∅
  - r2 | DC-1 | passive | ∅ | ∅ | equipped_unit | modify_coin | dp_coin=-1 | while_equipped | medium | DC 약어 의미 미확정; C/AC/DC/HC=코인 계열(사용자 확인 12-10)
  - r3 | 데스상태 | on_equip | 3차 강화능력 보유 유닛에게 장착시 | ∅ | equipped_unit | apply_status | status=데스 | n_turns:3 | medium | 아이템 빌드업 페널티의 두 번째 상태
  - r4 | 킬링어택 : AP 1 이상 공격시, 자신의 AP/HP를 자신의 킬수+1만큼 최대 4까지 증가시킨 | on_attack | AP ≥ 1 | ∅ | self | modify_stats | ap=+(킬수+1, 최대4);hp=+(킬수+1, 최대4) | this_attack | medium | ∅
  - r5 | 킬수+1 | on_attack | AP ≥ 1 | ∅ | self | other | 킬수=+1 | instant | medium | 킬 수 조작 operation 부재
  - r6 | 열사상태 | on_equip | 3차 강화능력 보유 유닛에게 장착시 | ∅ | equipped_unit | apply_status | status=열사 | n_turns:3 | medium | 아이템 빌드업 페널티. 두 상태를 함께 부여하는 복합 효과
  - r7 | 소울코스트시 자신의 유소울 1개를 무소울로 교체. | on_soul_cost | 열사 상태 | ∅ | self | convert_soul | from=유소울1;to=무소울1 | n_turns:3 | high | 열사 상태 효과
  - r8 | 상태 해제시 해당 상태가 해제된 유닛 소멸 | on_status_end | 데스 상태 해제 | ∅ | self | destroy | ∅ | instant | high | 데스 상태 해제 효과

### X02563 | 물안개비단 | 아이템 | 카드 1장
- 효과문: +1 / 0 / +2 +15% / 정령부활 / ※ 아이템빌드업(3차강화 페널티) / 3차 강화능력을 가진 유닛에게 장 / 착시 열사, 데스상태 3턴간 부여.
- 능력_규칙설명: 정령부활 : 자신 파괴시, 자신을 영구히 일반공격으로 변경하여 아군 덱 맨 위에 재생성한다. / ◈ 아이템빌드업 : 장착시, 장착한 유닛이 3차강화능력 보유시 장착된 유닛에게 열사상태와 데스상태를 3턴간 부여한다 / ★ 열사 상태 : 소울코스트시 자신의 유소울 1개를 무소울로 교체. / ★ 데스 상태 : 상태 해제시 해당 상태가 해제된 유닛 소멸, 상태 해제로 인해 해당 유닛이 소멸될 시 보유하고 있는 모든 상태가 소멸됩니다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +1 / 0 / +2 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+1;dp=0;hp=+2 | while_equipped | high | ∅
  - r2 | +15% | passive | ∅ | ∅ | equipped_unit | modify_coin | coin_rate=+15% | while_equipped | medium | ∅
  - r3 | 데스상태 | on_equip | 3차 강화능력 보유 유닛에게 장착시 | ∅ | equipped_unit | apply_status | status=데스 | n_turns:3 | medium | 아이템 빌드업 페널티의 두 번째 상태
  - r4 | 정령부활 : 자신 파괴시, 자신을 영구히 일반공격으로 변경하여 아군 덱 맨 위에 재생성한다 | on_destroy | ∅ | ∅ | self | transform_card | skill=일반공격;location=아군 덱 맨 위;create=동일 카드 | permanent | medium | 복합 효과
  - r5 | 열사상태 | on_equip | 3차 강화능력 보유 유닛에게 장착시 | ∅ | equipped_unit | apply_status | status=열사 | n_turns:3 | medium | 아이템 빌드업 페널티. 두 상태를 함께 부여하는 복합 효과
  - r6 | 소울코스트시 자신의 유소울 1개를 무소울로 교체. | on_soul_cost | 열사 상태 | ∅ | self | convert_soul | from=유소울1;to=무소울1 | n_turns:3 | high | 열사 상태 효과
  - r7 | 상태 해제시 해당 상태가 해제된 유닛 소멸 | on_status_end | 데스 상태 해제 | ∅ | self | destroy | ∅ | instant | high | 데스 상태 해제 효과

### X02564 | 작은꽃화분 | 아이템 | 카드 1장
- 효과문: 0 / +1 / +1 / 화분 / ※ 아이템빌드업(3차강화 페널티) / 3차 강화능력을 가진 유닛에게 장 / 착시 열사, 데스상태 3턴간 부여.
- 능력_규칙설명: ★ 화분 : 자신 파괴시, 아군 덱 맨 위에 "꽃밭"을 1 생성한 후 적 백필드 LP=0인 지형 1을 파괴한다. / ◈ 아이템빌드업 : 장착시, 장착한 유닛이 3차강화능력 보유시 장착된 유닛에게 열사상태와 데스상태를 3턴간 부여한다. / ★ 열사 상태 : 소울코스트시 자신의 유소울 1개를 무소울로 교체. / ★ 데스 상태 : 상태 해제시 해당 상태가 해제된 유닛 소멸, 상태 해제로 인해 해당 유닛이 소멸될 시 보유하고 있는 모든 상태가 소멸됩니다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 0 / +1 / +1 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=0;dp=+1;hp=+1 | while_equipped | high | ∅
  - r2 | 데스상태 | on_equip | 3차 강화능력 보유 유닛에게 장착시 | ∅ | equipped_unit | apply_status | status=데스 | n_turns:3 | medium | 아이템 빌드업 페널티의 두 번째 상태
  - r3 | 자신 파괴시, 아군 덱 맨 위에 "꽃밭"을 1 생성한 후 | on_destroy | ∅ | ∅ | own_player | create_card | card=꽃밭;count=1;location=덱 맨 위 | instant | high | ∅
  - r4 | 적 백필드 LP=0인 지형 1을 파괴한다 | on_destroy | 꽃밭 생성 후 | ∅ | enemy_backfield_terrain | destroy | count=1;condition=LP=0 | instant | high | ∅
  - r5 | 열사상태 | on_equip | 3차 강화능력 보유 유닛에게 장착시 | ∅ | equipped_unit | apply_status | status=열사 | n_turns:3 | medium | 아이템 빌드업 페널티. 두 상태를 함께 부여하는 복합 효과
  - r6 | 소울코스트시 자신의 유소울 1개를 무소울로 교체. | on_soul_cost | 열사 상태 | ∅ | self | convert_soul | from=유소울1;to=무소울1 | n_turns:3 | high | 열사 상태 효과
  - r7 | 상태 해제시 해당 상태가 해제된 유닛 소멸 | on_status_end | 데스 상태 해제 | ∅ | self | destroy | ∅ | instant | high | 데스 상태 해제 효과

### X02565 | 철제공성탑 | 아이템 | 카드 1장
- 효과문: =10 / =1 / =10 / 투척공격 / ※ 아이템빌드업(3차강화 페널티) / 3차 강화능력을 가진 유닛에게 장 / 착시 열사, 데스상태 3턴간 부여.
- 능력_규칙설명: 투척공격 : 적 1파괴시, 적 필드 행동가능 다음 유닛 AP/DP/HP -1 / ◈ 아이템빌드업 : 장착시, 장착한 유닛이 3차강화능력 보유시 장착된 유닛에게 열사상태와 데스상태를 3턴간 부여한다. / ★ 열사 상태 : 소울코스트시 자신의 유소울 1개를 무소울로 교체. / ★ 데스 상태 : 상태 해제시 해당 상태가 해제된 유닛 소멸, 상태 해제로 인해 해당 유닛이 소멸될 시 보유하고 있는 모든 상태가 소멸됩니다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | =10 / =1 / =10 | passive | ∅ | ∅ | equipped_unit | set_stats | ap=10;dp=1;hp=10 | while_equipped | high | ∅
  - r2 | 데스상태 | on_equip | 3차 강화능력 보유 유닛에게 장착시 | ∅ | equipped_unit | apply_status | status=데스 | n_turns:3 | medium | 아이템 빌드업 페널티의 두 번째 상태
  - r3 | 투척공격 : 적 1파괴시, 적 필드 행동가능 다음 유닛 AP/DP/HP -1 | on_kill | 적 1 파괴시 | ∅ | next_enemy_field_unit | modify_stats | ap=-1;dp=-1;hp=-1 | n_turns:1 | medium | ∅
  - r4 | 열사상태 | on_equip | 3차 강화능력 보유 유닛에게 장착시 | ∅ | equipped_unit | apply_status | status=열사 | n_turns:3 | medium | 아이템 빌드업 페널티. 두 상태를 함께 부여하는 복합 효과
  - r5 | 소울코스트시 자신의 유소울 1개를 무소울로 교체. | on_soul_cost | 열사 상태 | ∅ | self | convert_soul | from=유소울1;to=무소울1 | n_turns:3 | high | 열사 상태 효과
  - r6 | 상태 해제시 해당 상태가 해제된 유닛 소멸 | on_status_end | 데스 상태 해제 | ∅ | self | destroy | ∅ | instant | high | 데스 상태 해제 효과

### X02566 | 램프 | 아이템 | 카드 1장
- 효과문: 0 / 0 / +2 +10% / 더블소울 / ※ 아이템빌드업(3차강화 페널티) / 3차 강화능력을 가진 유닛에게 장 / 착시 열사, 데스상태 3턴간 부여.
- 능력_규칙설명: 더블소울 : AP1 이상 공격시, 아군 다음턴 생성 소울 +2 / ◈ 아이템빌드업 : 장착시, 장착한 유닛이 3차강화능력 보유시 장착된 유닛에게 열사상태와 데스상태를 3턴간 부여한다. / ★ 열사 상태 : 소울코스트시 자신의 유소울 1개를 무소울로 교체. / ★ 데스 상태 : 상태 해제시 해당 상태가 해제된 유닛 소멸, 상태 해제로 인해 해당 유닛이 소멸될 시 보유하고 있는 모든 상태가 소멸됩니다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 0 / 0 / +2 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=0;dp=0;hp=+2 | while_equipped | high | ∅
  - r2 | +10% | passive | ∅ | ∅ | equipped_unit | modify_coin | coin_rate=+10% | while_equipped | medium | ∅
  - r3 | 데스상태 | on_equip | 3차 강화능력 보유 유닛에게 장착시 | ∅ | equipped_unit | apply_status | status=데스 | n_turns:3 | medium | 아이템 빌드업 페널티의 두 번째 상태
  - r4 | 더블소울 : AP1 이상 공격시, 아군 다음턴 생성 소울 +2 | on_attack | AP ≥ 1 | ∅ | own_player | generate_soul | count=2;when=아군 다음 턴 | instant | high | 속성 미기재
  - r5 | 열사상태 | on_equip | 3차 강화능력 보유 유닛에게 장착시 | ∅ | equipped_unit | apply_status | status=열사 | n_turns:3 | medium | 아이템 빌드업 페널티. 두 상태를 함께 부여하는 복합 효과
  - r6 | 소울코스트시 자신의 유소울 1개를 무소울로 교체. | on_soul_cost | 열사 상태 | ∅ | self | convert_soul | from=유소울1;to=무소울1 | n_turns:3 | high | 열사 상태 효과
  - r7 | 상태 해제시 해당 상태가 해제된 유닛 소멸 | on_status_end | 데스 상태 해제 | ∅ | self | destroy | ∅ | instant | high | 데스 상태 해제 효과

### X02567 | 참빗 | 아이템 | 카드 1장
- 효과문: +1 / ▲1 / +1 / 재회의약속 / ※ 아이템빌드업(3차강화 페널티) / 3차 강화능력을 가진 유닛에게 장 / 착시 열사, 데스상태 3턴간 부여.
- 능력_규칙설명: ★ 재회의약속 : 적 1 파괴시, 적 다음 행동가능 유닛 1의 유소울 1을 유지비로 교체하고, 솔생성 기술을 부여한다. / ◈ 아이템빌드업 : 장착시, 장착한 유닛이 3차강화능력 보유시 장착된 유닛에게 열사상태와 데스상태를 3턴간 부여한다. / ★ 열사 상태 : 소울코스트시 자신의 유소울 1개를 무소울로 교체. / ★ 데스 상태 : 상태 해제시 해당 상태가 해제된 유닛 소멸, 상태 해제로 인해 해당 유닛이 소멸될 시 보유하고 있는 모든 상태가 소멸됩니다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +1 / ▲1 / +1 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+1;dp=▲1;hp=+1 | while_equipped | medium | ∅
  - r2 | 데스상태 | on_equip | 3차 강화능력 보유 유닛에게 장착시 | ∅ | equipped_unit | apply_status | status=데스 | n_turns:3 | medium | 아이템 빌드업 페널티의 두 번째 상태
  - r3 | 재회의약속 : 적 1 파괴시, 적 다음 행동가능 유닛 1의 유소울 1을 유지비로 교체하고 | on_kill | 적 1 파괴시 | ∅ | next_enemy_field_unit | convert_soul | from=유소울1;to=유지비1 | instant | medium | 기간정리1210:R1
  - r4 | 솔생성 기술을 부여한다 | on_kill | 적 1 파괴시 | ∅ | next_enemy_field_unit | grant_skill | skill=솔생성 | while_equipped | high | 기간정리1210:Q2
  - r5 | 열사상태 | on_equip | 3차 강화능력 보유 유닛에게 장착시 | ∅ | equipped_unit | apply_status | status=열사 | n_turns:3 | medium | 아이템 빌드업 페널티. 두 상태를 함께 부여하는 복합 효과
  - r6 | 소울코스트시 자신의 유소울 1개를 무소울로 교체. | on_soul_cost | 열사 상태 | ∅ | self | convert_soul | from=유소울1;to=무소울1 | n_turns:3 | high | 열사 상태 효과
  - r7 | 상태 해제시 해당 상태가 해제된 유닛 소멸 | on_status_end | 데스 상태 해제 | ∅ | self | destroy | ∅ | instant | high | 데스 상태 해제 효과

### X02568 | 다크폴아머 | 아이템 | 카드 1장
- 효과문: -1 / +1 / +3 / ※ 라이칸스롭 종족 유닛 장착시 / 하향, 고정 기호를 영구히 제거한 / 후 스피시즈 상태를 3턴 부여.
- 능력_규칙설명: ★ 스피시즈상태 : 아군 필드, 핸드 유닛 중 자신과 같은 종족의 유닛 수에 따라 공방체 증가 (자신도 숫자에 포함) / 유닛1 : AP+1 / 유닛2 : AP+1, HP+1 / 유닛3 : AP+1, DP+1, HP+1 / 유닛4 : AP+2, DP+1, HP+1 / 유닛5 : AP+2, DP+1, HP+2 / 유닛6 : AP+2, DP+2, HP+2 / 유닛7 : AP+3, DP+2, HP+2 / 유닛8 : AP+3, DP+2, HP+3 / 유닛9 : AP+3, DP+3, HP+3 / 유닛10 : AP+4, DP+3, HP+3
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | -1 / +1 / +3 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=-1;dp=+1;hp=+3 | while_equipped | high | ∅
  - r2 | 하향, 고정 기호를 영구히 제거한 | on_equip | 라이칸스롭 종족 유닛 장착시 | ∅ | equipped_unit | remove_symbol | symbols=▼,★ | permanent | high | ∅
  - r3 | 스피시즈 상태를 3턴 부여 | on_equip | 라이칸스롭 종족 유닛 장착시 | ∅ | equipped_unit | apply_status | status=스피시즈 | n_turns:3 | high | ∅
  - r4 | 아군 필드, 핸드 유닛 중 자신과 같은 종족의 유닛 수에 따라 공방체 증가 (자신도 숫자에 포함) | on_status_start | 스피시즈 상태 유지 중 | ∅ | self | modify_stats | count=1:ap+1;count=2:ap+1,hp+1;count=3:ap+1,dp+1,hp+1;count=4:ap+2,dp+1,hp+1;count=5:ap+2,dp+1,hp+2;count=6:ap+2,dp+2,hp+2;count=7:ap+3,dp+2,hp+2;count=8:ap+3,dp+2,hp+3;count=9:ap+3,dp+3,hp+3;count=10:ap+4,dp+3,hp+3 | n_turns:3 | medium | 동일 종족 유닛 수별 능력치 표; 자신 포함; 유닛 수 변화에 따른 재계산 시점은 원문 미기재

### X02569 | 피의계약서 | 아이템 | 카드 1장
- 효과문: +2 / +1 / +1 / ※ 뮤턴트 종족 유닛이 장착시 하 / 향, 고정 기호를 영구히 제거한 / 후 스피시즈 상태를 3턴 부여.
- 능력_규칙설명: ★ 스피시즈상태 : 아군 필드, 핸드 유닛 중 자신과 같은 종족의 유닛 수에 따라 공방체 증가 (자신도 숫자에 포함) / 유닛1 : AP+1 / 유닛2 : AP+1, HP+1 / 유닛3 : AP+1, DP+1, HP+1 / 유닛4 : AP+2, DP+1, HP+1 / 유닛5 : AP+2, DP+1, HP+2 / 유닛6 : AP+2, DP+2, HP+2 / 유닛7 : AP+3, DP+2, HP+2 / 유닛8 : AP+3, DP+2, HP+3 / 유닛9 : AP+3, DP+3, HP+3 / 유닛10 : AP+4, DP+3, HP+3
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +2 / +1 / +1 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+2;dp=+1;hp=+1 | while_equipped | high | ∅
  - r2 | 하 / 향, 고정 기호를 영구히 제거한 | on_equip | 뮤턴트 종족 유닛 장착시 | ∅ | equipped_unit | remove_symbol | symbols=▼,★ | permanent | high | ∅
  - r3 | 스피시즈 상태를 3턴 부여 | on_equip | 뮤턴트 종족 유닛 장착시 | ∅ | equipped_unit | apply_status | status=스피시즈 | n_turns:3 | high | ∅
  - r4 | 아군 필드, 핸드 유닛 중 자신과 같은 종족의 유닛 수에 따라 공방체 증가 (자신도 숫자에 포함) | on_status_start | 스피시즈 상태 유지 중 | ∅ | self | modify_stats | count=1:ap+1;count=2:ap+1,hp+1;count=3:ap+1,dp+1,hp+1;count=4:ap+2,dp+1,hp+1;count=5:ap+2,dp+1,hp+2;count=6:ap+2,dp+2,hp+2;count=7:ap+3,dp+2,hp+2;count=8:ap+3,dp+2,hp+3;count=9:ap+3,dp+3,hp+3;count=10:ap+4,dp+3,hp+3 | n_turns:3 | medium | 동일 종족 유닛 수별 능력치 표; 자신 포함; 유닛 수 변화에 따른 재계산 시점은 원문 미기재

### X02570 | 마력의결정 | 아이템 | 카드 1장
- 효과문: 0 / +1 / +1 AC+1 / ※ 위자드 소속 유닛이 장착시 하 / 향, 고정 기호를 영구히 제거한 / 후 클랜 상태를 3턴 부여.
- 능력_규칙설명: ★ 클랜상태 : 아군 필드, 핸드 유닛 중 자신과 같은 소속의 유닛 수에 따라 공방체 증가 (자신도 숫자에 포함) / 유닛1 : AP+1 / 유닛2 : AP+1, HP+1 / 유닛3 : AP+1, DP+1, HP+1 / 유닛4 : AP+2, DP+1, HP+1 / 유닛5 : AP+2, DP+1, HP+2 / 유닛6 : AP+2, DP+2, HP+2 / 유닛7 : AP+3, DP+2, HP+2 / 유닛8 : AP+3, DP+2, HP+3 / 유닛9 : AP+3, DP+3, HP+3 / 유닛10 : AP+4, DP+3, HP+3
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 0 / +1 / +1 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=0;dp=+1;hp=+1 | while_equipped | high | ∅
  - r2 | AC+1 | passive | ∅ | ∅ | equipped_unit | modify_coin | ap_coin=+1 | while_equipped | medium | AC 약어 의미 미확정; C/AC/DC/HC=코인 계열(사용자 확인 12-10)
  - r3 | 고정 기호를 영구히 제거한 | on_equip | 위자드 소속 유닛 장착시 | ∅ | equipped_unit | remove_symbol | symbols=▼,★ | permanent | high | ∅
  - r4 | 클랜 상태를 3턴 부여 | on_equip | 위자드 소속 유닛 장착시 | ∅ | equipped_unit | apply_status | status=클랜 | n_turns:3 | high | ∅
  - r5 | 아군 필드, 핸드 유닛 중 자신과 같은 소속의 유닛 수에 따라 공방체 증가 (자신도 숫자에 포함) | on_status_start | 클랜 상태 유지 중 | ∅ | self | modify_stats | count=1:ap+1;count=2:ap+1,hp+1;count=3:ap+1,dp+1,hp+1;count=4:ap+2,dp+1,hp+1;count=5:ap+2,dp+1,hp+2;count=6:ap+2,dp+2,hp+2;count=7:ap+3,dp+2,hp+2;count=8:ap+3,dp+2,hp+3;count=9:ap+3,dp+3,hp+3;count=10:ap+4,dp+3,hp+3 | n_turns:3 | medium | 동일 소속 유닛 수별 능력치 표; 자신 포함; 유닛 수 변화에 따른 재계산 시점은 원문 미기재

### X02571 | 나뭇잎모자 | 아이템 | 카드 1장
- 효과문: +1 / 0 / +3 / ※ 엘프 종족 유닛 장착시 하향, / 고정 기호를 영구히 제거한 후 스 / 피시즈 상태를 3턴 부여.
- 능력_규칙설명: ★ 스피시즈상태 : 아군 필드, 핸드 유닛 중 자신과 같은 종족의 유닛 수에 따라 공방체 증가 (자신도 숫자에 포함) / 유닛1 : AP+1 / 유닛2 : AP+1, HP+1 / 유닛3 : AP+1, DP+1, HP+1 / 유닛4 : AP+2, DP+1, HP+1 / 유닛5 : AP+2, DP+1, HP+2 / 유닛6 : AP+2, DP+2, HP+2 / 유닛7 : AP+3, DP+2, HP+2 / 유닛8 : AP+3, DP+2, HP+3 / 유닛9 : AP+3, DP+3, HP+3 / 유닛10 : AP+4, DP+3, HP+3
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +1 / 0 / +3 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+1;dp=0;hp=+3 | while_equipped | high | ∅
  - r2 | 고정 기호를 영구히 제거한 후 | on_equip | 엘프 종족 유닛 장착시 | ∅ | equipped_unit | remove_symbol | symbols=▼,★ | permanent | high | ∅
  - r3 | 스 / 피시즈 상태를 3턴 부여. | on_equip | 엘프 종족 유닛 장착시 | ∅ | equipped_unit | apply_status | status=스피시즈 | n_turns:3 | high | ∅
  - r4 | 아군 필드, 핸드 유닛 중 자신과 같은 종족의 유닛 수에 따라 공방체 증가 (자신도 숫자에 포함) | on_status_start | 스피시즈 상태 유지 중 | ∅ | self | modify_stats | count=1:ap+1;count=2:ap+1,hp+1;count=3:ap+1,dp+1,hp+1;count=4:ap+2,dp+1,hp+1;count=5:ap+2,dp+1,hp+2;count=6:ap+2,dp+2,hp+2;count=7:ap+3,dp+2,hp+2;count=8:ap+3,dp+2,hp+3;count=9:ap+3,dp+3,hp+3;count=10:ap+4,dp+3,hp+3 | n_turns:3 | medium | 동일 종족 유닛 수별 능력치 표; 자신 포함; 유닛 수 변화에 따른 재계산 시점은 원문 미기재

### X02572 | 목장식 | 아이템 | 카드 1장
- 효과문: 0 / 0 / +4 / ※ 길단 소속 유닛 장착시 하향, / 고정 기호를 영구히 제거한 후 클 / 랜 상태를 3턴 부여.
- 능력_규칙설명: ★ 클랜상태 : 아군 필드, 핸드 유닛 중 자신과 같은 소속의 유닛 수에 따라 공방체 증가 (자신도 숫자에 포함) / 유닛1 : AP+1 / 유닛2 : AP+1, HP+1 / 유닛3 : AP+1, DP+1, HP+1 / 유닛4 : AP+2, DP+1, HP+1 / 유닛5 : AP+2, DP+1, HP+2 / 유닛6 : AP+2, DP+2, HP+2 / 유닛7 : AP+3, DP+2, HP+2 / 유닛8 : AP+3, DP+2, HP+3 / 유닛9 : AP+3, DP+3, HP+3 / 유닛10 : AP+4, DP+3, HP+3
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 0 / 0 / +4 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=0;dp=0;hp=+4 | while_equipped | high | ∅
  - r2 | 고정 기호를 영구히 제거한 후 | on_equip | 길단 소속 유닛 장착시 | ∅ | equipped_unit | remove_symbol | symbols=▼,★ | permanent | high | ∅
  - r3 | 클 / 랜 상태를 3턴 부여. | on_equip | 길단 소속 유닛 장착시 | ∅ | equipped_unit | apply_status | status=클랜 | n_turns:3 | high | ∅
  - r4 | 아군 필드, 핸드 유닛 중 자신과 같은 소속의 유닛 수에 따라 공방체 증가 (자신도 숫자에 포함) | on_status_start | 클랜 상태 유지 중 | ∅ | self | modify_stats | count=1:ap+1;count=2:ap+1,hp+1;count=3:ap+1,dp+1,hp+1;count=4:ap+2,dp+1,hp+1;count=5:ap+2,dp+1,hp+2;count=6:ap+2,dp+2,hp+2;count=7:ap+3,dp+2,hp+2;count=8:ap+3,dp+2,hp+3;count=9:ap+3,dp+3,hp+3;count=10:ap+4,dp+3,hp+3 | n_turns:3 | medium | 동일 소속 유닛 수별 능력치 표; 자신 포함; 유닛 수 변화에 따른 재계산 시점은 원문 미기재

### X02573 | 사막의단도 | 아이템 | 카드 1장
- 효과문: +1 / +1 / +1 +10% / ※ 사막왕국 소속 유닛 장착시 하 / 향, 고정 기호를 영구히 제거한 / 후 클랜 상태를 3턴 부여.
- 능력_규칙설명: ★ 클랜상태 : 아군 필드, 핸드 유닛 중 자신과 같은 소속의 유닛 수에 따라 공방체 증가 (자신도 숫자에 포함) / 유닛1 : AP+1 / 유닛2 : AP+1, HP+1 / 유닛3 : AP+1, DP+1, HP+1 / 유닛4 : AP+2, DP+1, HP+1 / 유닛5 : AP+2, DP+1, HP+2 / 유닛6 : AP+2, DP+2, HP+2 / 유닛7 : AP+3, DP+2, HP+2 / 유닛8 : AP+3, DP+2, HP+3 / 유닛9 : AP+3, DP+3, HP+3 / 유닛10 : AP+4, DP+3, HP+3
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +1 / +1 / +1 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+1;dp=+1;hp=+1 | while_equipped | high | ∅
  - r2 | +10% | passive | ∅ | ∅ | equipped_unit | modify_coin | coin_rate=+10% | while_equipped | medium | ∅
  - r3 | 고정 기호를 영구히 제거한 | on_equip | 사막왕국 소속 유닛 장착시 | ∅ | equipped_unit | remove_symbol | symbols=▼,★ | permanent | high | ∅
  - r4 | 후 클랜 상태를 3턴 부여. | on_equip | 사막왕국 소속 유닛 장착시 | ∅ | equipped_unit | apply_status | status=클랜 | n_turns:3 | high | ∅
  - r5 | 아군 필드, 핸드 유닛 중 자신과 같은 소속의 유닛 수에 따라 공방체 증가 (자신도 숫자에 포함) | on_status_start | 클랜 상태 유지 중 | ∅ | self | modify_stats | count=1:ap+1;count=2:ap+1,hp+1;count=3:ap+1,dp+1,hp+1;count=4:ap+2,dp+1,hp+1;count=5:ap+2,dp+1,hp+2;count=6:ap+2,dp+2,hp+2;count=7:ap+3,dp+2,hp+2;count=8:ap+3,dp+2,hp+3;count=9:ap+3,dp+3,hp+3;count=10:ap+4,dp+3,hp+3 | n_turns:3 | medium | 동일 소속 유닛 수별 능력치 표; 자신 포함; 유닛 수 변화에 따른 재계산 시점은 원문 미기재

### X02574 | 번개검 | 아이템 | 카드 1장
- 효과문: 0 / +1 / 0 AC-2 / ※ 트윙클 소속 유닛이 장착시 하 / 향, 고정 기호를 영구히 제거한 / 후 클랜 상태를 3턴 부여.
- 능력_규칙설명: ★ 클랜상태 : 아군 필드, 핸드 유닛 중 자신과 같은 소속의 유닛 수에 따라 공방체 증가 (자신도 숫자에 포함) / 유닛1 : AP+1 / 유닛2 : AP+1, HP+1 / 유닛3 : AP+1, DP+1, HP+1 / 유닛4 : AP+2, DP+1, HP+1 / 유닛5 : AP+2, DP+1, HP+2 / 유닛6 : AP+2, DP+2, HP+2 / 유닛7 : AP+3, DP+2, HP+2 / 유닛8 : AP+3, DP+2, HP+3 / 유닛9 : AP+3, DP+3, HP+3 / 유닛10 : AP+4, DP+3, HP+3
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 0 / +1 / 0 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=0;dp=+1;hp=0 | while_equipped | high | ∅
  - r2 | AC-2 | passive | ∅ | ∅ | equipped_unit | modify_coin | ap_coin=-2 | while_equipped | medium | AC 약어 의미 미확정; C/AC/DC/HC=코인 계열(사용자 확인 12-10)
  - r3 | 고정 기호를 영구히 제거한 | on_equip | 트윙클 소속 유닛 장착시 | ∅ | equipped_unit | remove_symbol | symbols=▼,★ | permanent | high | ∅
  - r4 | 후 클랜 상태를 3턴 부여. | on_equip | 트윙클 소속 유닛 장착시 | ∅ | equipped_unit | apply_status | status=클랜 | n_turns:3 | high | ∅
  - r5 | 아군 필드, 핸드 유닛 중 자신과 같은 소속의 유닛 수에 따라 공방체 증가 (자신도 숫자에 포함) | on_status_start | 클랜 상태 유지 중 | ∅ | self | modify_stats | count=1:ap+1;count=2:ap+1,hp+1;count=3:ap+1,dp+1,hp+1;count=4:ap+2,dp+1,hp+1;count=5:ap+2,dp+1,hp+2;count=6:ap+2,dp+2,hp+2;count=7:ap+3,dp+2,hp+2;count=8:ap+3,dp+2,hp+3;count=9:ap+3,dp+3,hp+3;count=10:ap+4,dp+3,hp+3 | n_turns:3 | medium | 동일 소속 유닛 수별 능력치 표; 자신 포함; 유닛 수 변화에 따른 재계산 시점은 원문 미기재

### X02575 | 심장석 | 아이템 | 카드 1장
- 효과문: =2 / ▼1 / =2 / 흡혈공격기술
- 능력_규칙설명: ★ 흡혈공격 : AP 1 이상으로 공격시 상대에게 준 HP 데미지의 50%를(올림) 자신의 HP에 더한다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | =2 / ▼1 / =2 | passive | ∅ | ∅ | equipped_unit | set_stats | ap=2;dp=▼1;hp=2 | while_equipped | medium | DP ▼ 기호의 적용 세부는 원문만으로 미확정
  - r2 | 흡혈공격 : AP 1 이상으로 공격시 상대에게 준 HP 데미지의 50%를(올림) 자신의 HP에 더한다 | on_attack | AP ≥ 1 | ∅ | self | modify_stats | hp=+(상대에게 준 HP 데미지x50%, 올림) | this_attack | high | ∅

### X02576 | 성탄절양말 | 아이템 | 카드 1장
- 효과문: +1 / +1 / +1 / 선물하기능력
- 능력_규칙설명: 마일리지상점이동 / 선물하기 / 자신 파괴시, 자신 킬수만큼의 적군 핸드 카드를 성탄절선물 카드로 교체.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +1 / +1 / +1 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+1;dp=+1;hp=+1 | while_equipped | high | ∅
  - r2 | 자신 파괴시, 자신 킬수만큼의 적군 핸드 카드를 성탄절선물 카드로 교체 | on_destroy | ∅ | ∅ | other | transform_card | card=성탄절선물;count=자신 킬수 | instant | medium | 적군 핸드 카드들을 대상으로 함; 정확한 대상 선택 순서는 원문에 없음

### X02577 | 대부 | 아이템 | 카드 1장
- 효과문: +3 / +1 / +1 / ※ 위나라 소속 유닛이 장착시 하 / 향, 고정 기호를 영구히 제거한 / 후 클랜 상태를 3턴간 부여한다.
- 능력_규칙설명: ◈ 아이템빌드업 : 장착시, 장착한 유닛이 위나라 소속 유닛이면 하향, 고정 기호를 영구 제거 후 클랜상태 3턴 부여. / ★ 클랜상태 : 아군 필드, 핸드 유닛 중 자신과 같은 소속의 유닛 수에 따라 공방체 증가 (자신도 숫자에 포함).유닛1 : AP+1.유닛2 : AP+1, HP+1.유닛3 : AP+1, DP+1, HP+1.유닛4 : AP+2, DP+1, HP+1.유닛5 : AP+2, DP+1, HP+2.유닛6 : AP+2, DP+2, HP+2.유닛7 : AP+3, DP+2, HP+2.유닛8 : AP+3, DP+2, HP+3.유닛9 : AP+3, DP+3, HP+3.유닛10 : AP+4, DP+3, HP+3.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +3 / +1 / +1 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+3;dp=+1;hp=+1 | while_equipped | high | ∅
  - r2 | 하 / 향, 고정 기호를 영구히 제거한 | on_equip | 위나라 소속 유닛 장착시 | ∅ | equipped_unit | remove_symbol | symbols=▼,★ | permanent | high | ∅
  - r3 | 후 클랜 상태를 3턴간 부여한다. | on_equip | 위나라 소속 유닛 장착시 | ∅ | equipped_unit | apply_status | status=클랜 | n_turns:3 | high | ∅
  - r4 | 아군 필드, 핸드 유닛 중 자신과 같은 소속의 유닛 수에 따라 공방체 증가 (자신도 숫자에 포함) | on_status_start | 클랜 상태 유지 중 | ∅ | self | modify_stats | count=1:ap+1;count=2:ap+1,hp+1;count=3:ap+1,dp+1,hp+1;count=4:ap+2,dp+1,hp+1;count=5:ap+2,dp+1,hp+2;count=6:ap+2,dp+2,hp+2;count=7:ap+3,dp+2,hp+2;count=8:ap+3,dp+2,hp+3;count=9:ap+3,dp+3,hp+3;count=10:ap+4,dp+3,hp+3 | n_turns:3 | medium | 동일 소속 유닛 수별 능력치 표; 자신 포함; 유닛 수 변화에 따른 재계산 시점은 원문 미기재

### X02578 | 쌍방천 | 아이템 | 카드 1장
- 효과문: +1 / +1 / +2 / ※ 위나라 소속 유닛이 장착시 하 / 향, 고정 기호를 영구히 제거한 / 후 클랜 상태를 3턴간 부여한다.
- 능력_규칙설명: ◈ 아이템빌드업 : 장착시, 장착한 유닛이 위나라 소속 유닛이면 하향, 고정 기호를 영구 제거 후 클랜상태 3턴 부여. / ★ 클랜상태 : 아군 필드, 핸드 유닛 중 자신과 같은 소속의 유닛 수에 따라 공방체 증가 (자신도 숫자에 포함).유닛1 : AP+1.유닛2 : AP+1, HP+1.유닛3 : AP+1, DP+1, HP+1.유닛4 : AP+2, DP+1, HP+1.유닛5 : AP+2, DP+1, HP+2.유닛6 : AP+2, DP+2, HP+2.유닛7 : AP+3, DP+2, HP+2.유닛8 : AP+3, DP+2, HP+3.유닛9 : AP+3, DP+3, HP+3.유닛10 : AP+4, DP+3, HP+3.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +1 / +1 / +2 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+1;dp=+1;hp=+2 | while_equipped | high | ∅
  - r2 | 하 / 향, 고정 기호를 영구히 제거한 | on_equip | 위나라 소속 유닛 장착시 | ∅ | equipped_unit | remove_symbol | symbols=▼,★ | permanent | high | ∅
  - r3 | 후 클랜 상태를 3턴간 부여한다. | on_equip | 위나라 소속 유닛 장착시 | ∅ | equipped_unit | apply_status | status=클랜 | n_turns:3 | high | ∅
  - r4 | 아군 필드, 핸드 유닛 중 자신과 같은 소속의 유닛 수에 따라 공방체 증가 (자신도 숫자에 포함) | on_status_start | 클랜 상태 유지 중 | ∅ | self | modify_stats | count=1:ap+1;count=2:ap+1,hp+1;count=3:ap+1,dp+1,hp+1;count=4:ap+2,dp+1,hp+1;count=5:ap+2,dp+1,hp+2;count=6:ap+2,dp+2,hp+2;count=7:ap+3,dp+2,hp+2;count=8:ap+3,dp+2,hp+3;count=9:ap+3,dp+3,hp+3;count=10:ap+4,dp+3,hp+3 | n_turns:3 | medium | 동일 소속 유닛 수별 능력치 표; 자신 포함; 유닛 수 변화에 따른 재계산 시점은 원문 미기재

### X02579 | 수극 | 아이템 | 카드 1장
- 효과문: +2 / +1 / 0 DC+1 / ※ 오나라 소속 유닛이 장착시 하 / 향, 고정 기호를 영구히 제거한 / 후 클랜 상태를 3턴간 부여한다.
- 능력_규칙설명: ◈ 아이템빌드업 : 장착시, 장착한 유닛이 오나라 소속 유닛이면 하향, 고정 기호를 영구 제거 후 클랜상태 3턴 부여. / ★ 클랜상태 : 아군 필드, 핸드 유닛 중 자신과 같은 소속의 유닛 수에 따라 공방체 증가 (자신도 숫자에 포함).유닛1 : AP+1.유닛2 : AP+1, HP+1.유닛3 : AP+1, DP+1, HP+1.유닛4 : AP+2, DP+1, HP+1.유닛5 : AP+2, DP+1, HP+2.유닛6 : AP+2, DP+2, HP+2.유닛7 : AP+3, DP+2, HP+2.유닛8 : AP+3, DP+2, HP+3.유닛9 : AP+3, DP+3, HP+3.유닛10 : AP+4, DP+3, HP+3.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +2 / +1 / 0 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+2;dp=+1;hp=0 | while_equipped | high | ∅
  - r2 | DC+1 | passive | ∅ | ∅ | equipped_unit | modify_coin | dp_coin=+1 | while_equipped | medium | DC 약어 의미 미확정; C/AC/DC/HC=코인 계열(사용자 확인 12-10)
  - r3 | 하 / 향, 고정 기호를 영구히 제거한 | on_equip | 오나라 소속 유닛 장착시 | ∅ | equipped_unit | remove_symbol | symbols=▼,★ | permanent | high | ∅
  - r4 | 후 클랜 상태를 3턴간 부여한다. | on_equip | 오나라 소속 유닛 장착시 | ∅ | equipped_unit | apply_status | status=클랜 | n_turns:3 | high | ∅
  - r5 | 아군 필드, 핸드 유닛 중 자신과 같은 소속의 유닛 수에 따라 공방체 증가 (자신도 숫자에 포함) | on_status_start | 클랜 상태 유지 중 | ∅ | self | modify_stats | count=1:ap+1;count=2:ap+1,hp+1;count=3:ap+1,dp+1,hp+1;count=4:ap+2,dp+1,hp+1;count=5:ap+2,dp+1,hp+2;count=6:ap+2,dp+2,hp+2;count=7:ap+3,dp+2,hp+2;count=8:ap+3,dp+2,hp+3;count=9:ap+3,dp+3,hp+3;count=10:ap+4,dp+3,hp+3 | n_turns:3 | medium | 동일 소속 유닛 수별 능력치 표; 자신 포함; 유닛 수 변화에 따른 재계산 시점은 원문 미기재

### X02580 | 병법이십사편 | 아이템 | 카드 1장
- 효과문: 0 / +1 / +2 +5% / ※ 촉나라 소속 유닛이 장착시 하 / 향, 고정 기호를 영구히 제거한 / 후 클랜 상태를 3턴간 부여한다.
- 능력_규칙설명: ◈ 아이템빌드업 : 장착시, 장착한 유닛이 촉나라 소속 유닛이면 하향, 고정 기호를 영구 제거 후 클랜상태 3턴 부여. / ★ 클랜상태 : 아군 필드, 핸드 유닛 중 자신과 같은 소속의 유닛 수에 따라 공방체 증가 (자신도 숫자에 포함).유닛1 : AP+1.유닛2 : AP+1, HP+1.유닛3 : AP+1, DP+1, HP+1.유닛4 : AP+2, DP+1, HP+1.유닛5 : AP+2, DP+1, HP+2.유닛6 : AP+2, DP+2, HP+2.유닛7 : AP+3, DP+2, HP+2.유닛8 : AP+3, DP+2, HP+3.유닛9 : AP+3, DP+3, HP+3.유닛10 : AP+4, DP+3, HP+3.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 0 / +1 / +2 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=0;dp=+1;hp=+2 | while_equipped | high | ∅
  - r2 | +5% | passive | ∅ | ∅ | equipped_unit | modify_coin | coin_rate=+5% | while_equipped | medium | ∅
  - r3 | 하 / 향, 고정 기호를 영구히 제거한 | on_equip | 촉나라 소속 유닛 장착시 | ∅ | equipped_unit | remove_symbol | symbols=▼,★ | permanent | high | ∅
  - r4 | 클랜 상태를 3턴간 부여한다 | on_equip | 촉나라 소속 유닛 장착시 | ∅ | equipped_unit | apply_status | status=클랜 | n_turns:3 | high | ∅
  - r5 | 아군 필드, 핸드 유닛 중 자신과 같은 소속의 유닛 수에 따라 공방체 증가 (자신도 숫자에 포함) | on_status_start | 클랜 상태 유지 중 | ∅ | self | modify_stats | count=1:ap+1;count=2:ap+1,hp+1;count=3:ap+1,dp+1,hp+1;count=4:ap+2,dp+1,hp+1;count=5:ap+2,dp+1,hp+2;count=6:ap+2,dp+2,hp+2;count=7:ap+3,dp+2,hp+2;count=8:ap+3,dp+2,hp+3;count=9:ap+3,dp+3,hp+3;count=10:ap+4,dp+3,hp+3 | n_turns:3 | medium | 동일 소속 유닛 수별 능력치 표; 자신 포함; 유닛 수 변화에 따른 재계산 시점은 원문 미기재

### X02581 | 자웅일대검 | 아이템 | 카드 1장
- 효과문: +2 / 0 / +3 / ※ 촉나라 소속 유닛이 장착시 하 / 향, 고정 기호를 영구히 제거한 / 후 클랜 상태를 3턴간 부여한다.
- 능력_규칙설명: ◈ 아이템빌드업 : 장착시, 장착한 유닛이 촉나라 소속 유닛이면 하향, 고정 기호를 영구 제거 후 클랜상태 3턴 부여. / ★ 클랜상태 : 아군 필드, 핸드 유닛 중 자신과 같은 소속의 유닛 수에 따라 공방체 증가 (자신도 숫자에 포함).유닛1 : AP+1.유닛2 : AP+1, HP+1.유닛3 : AP+1, DP+1, HP+1.유닛4 : AP+2, DP+1, HP+1.유닛5 : AP+2, DP+1, HP+2.유닛6 : AP+2, DP+2, HP+2.유닛7 : AP+3, DP+2, HP+2.유닛8 : AP+3, DP+2, HP+3.유닛9 : AP+3, DP+3, HP+3.유닛10 : AP+4, DP+3, HP+3.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +2 / 0 / +3 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+2;dp=0;hp=+3 | while_equipped | high | ∅
  - r2 | 하 / 향, 고정 기호를 영구히 제거한 | on_equip | 촉나라 소속 유닛 장착시 | ∅ | equipped_unit | remove_symbol | symbols=▼,★ | permanent | high | ∅
  - r3 | 클랜 상태를 3턴간 부여한다 | on_equip | 촉나라 소속 유닛 장착시 | ∅ | equipped_unit | apply_status | status=클랜 | n_turns:3 | high | ∅
  - r4 | 아군 필드, 핸드 유닛 중 자신과 같은 소속의 유닛 수에 따라 공방체 증가 (자신도 숫자에 포함) | on_status_start | 클랜 상태 유지 중 | ∅ | self | modify_stats | count=1:ap+1;count=2:ap+1,hp+1;count=3:ap+1,dp+1,hp+1;count=4:ap+2,dp+1,hp+1;count=5:ap+2,dp+1,hp+2;count=6:ap+2,dp+2,hp+2;count=7:ap+3,dp+2,hp+2;count=8:ap+3,dp+2,hp+3;count=9:ap+3,dp+3,hp+3;count=10:ap+4,dp+3,hp+3 | n_turns:3 | medium | 동일 소속 유닛 수별 능력치 표; 자신 포함; 유닛 수 변화에 따른 재계산 시점은 원문 미기재

### X02582 | 참사검 | 아이템 | 카드 1장
- 효과문: +1 / +1 / +1 +10% / ※ 군웅 소속 유닛이 장착시 하 / 향, 고정 기호를 영구히 제거한 / 후 클랜 상태를 3턴간 부여한다.
- 능력_규칙설명: ◈ 아이템빌드업 : 장착시, 장착한 유닛이 군웅 소속 유닛이면 하향, 고정 기호를 영구 제거 후 클랜상태 3턴 부여. / ★ 클랜상태 : 아군 필드, 핸드 유닛 중 자신과 같은 소속의 유닛 수에 따라 공방체 증가 (자신도 숫자에 포함).유닛1 : AP+1.유닛2 : AP+1, HP+1.유닛3 : AP+1, DP+1, HP+1.유닛4 : AP+2, DP+1, HP+1.유닛5 : AP+2, DP+1, HP+2.유닛6 : AP+2, DP+2, HP+2.유닛7 : AP+3, DP+2, HP+2.유닛8 : AP+3, DP+2, HP+3.유닛9 : AP+3, DP+3, HP+3.유닛10 : AP+4, DP+3, HP+3.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +1 / +1 / +1 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+1;dp=+1;hp=+1 | while_equipped | high | ∅
  - r2 | +10% | passive | ∅ | ∅ | equipped_unit | modify_coin | coin_rate=+10% | while_equipped | medium | ∅
  - r3 | 하 / 향, 고정 기호를 영구히 제거한 | on_equip | 군웅 소속 유닛 장착시 | ∅ | equipped_unit | remove_symbol | symbols=▼,★ | permanent | high | ∅
  - r4 | 클랜 상태를 3턴간 부여한다 | on_equip | 군웅 소속 유닛 장착시 | ∅ | equipped_unit | apply_status | status=클랜 | n_turns:3 | high | ∅
  - r5 | 아군 필드, 핸드 유닛 중 자신과 같은 소속의 유닛 수에 따라 공방체 증가 (자신도 숫자에 포함) | on_status_start | 클랜 상태 유지 중 | ∅ | self | modify_stats | count=1:ap+1;count=2:ap+1,hp+1;count=3:ap+1,dp+1,hp+1;count=4:ap+2,dp+1,hp+1;count=5:ap+2,dp+1,hp+2;count=6:ap+2,dp+2,hp+2;count=7:ap+3,dp+2,hp+2;count=8:ap+3,dp+2,hp+3;count=9:ap+3,dp+3,hp+3;count=10:ap+4,dp+3,hp+3 | n_turns:3 | medium | 동일 소속 유닛 수별 능력치 표; 자신 포함; 유닛 수 변화에 따른 재계산 시점은 원문 미기재

### X02583 | 건상력주 | 아이템 | 카드 1장
- 효과문: +1 / +1 / 0 C+1 / ※ 오나라 소속 유닛이 장착시 하 / 향, 고정 기호를 영구히 제거한 / 후 클랜 상태를 3턴간 부여한다.
- 능력_규칙설명: ◈ 아이템빌드업 : 장착시, 장착한 유닛이 오나라 소속 유닛이면 하향, 고정 기호를 영구 제거 후 클랜상태 3턴 부여. / ★ 클랜상태 : 아군 필드, 핸드 유닛 중 자신과 같은 소속의 유닛 수에 따라 공방체 증가 (자신도 숫자에 포함).유닛1 : AP+1.유닛2 : AP+1, HP+1.유닛3 : AP+1, DP+1, HP+1.유닛4 : AP+2, DP+1, HP+1.유닛5 : AP+2, DP+1, HP+2.유닛6 : AP+2, DP+2, HP+2.유닛7 : AP+3, DP+2, HP+2.유닛8 : AP+3, DP+2, HP+3.유닛9 : AP+3, DP+3, HP+3.유닛10 : AP+4, DP+3, HP+3.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +1 / +1 / 0 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+1;dp=+1;hp=0 | while_equipped | high | ∅
  - r2 | C+1 | passive | ∅ | ∅ | equipped_unit | other | coin=+1 | while_equipped | medium | C 표기를 코인 수치로 해석
  - r3 | 하 / 향, 고정 기호를 영구히 제거한 | on_equip | 오나라 소속 유닛 장착시 | ∅ | equipped_unit | remove_symbol | symbols=▼,★ | permanent | high | ∅
  - r4 | 클랜 상태를 3턴간 부여한다 | on_equip | 오나라 소속 유닛 장착시 | ∅ | equipped_unit | apply_status | status=클랜 | n_turns:3 | high | ∅
  - r5 | 아군 필드, 핸드 유닛 중 자신과 같은 소속의 유닛 수에 따라 공방체 증가 (자신도 숫자에 포함) | on_status_start | 클랜 상태 유지 중 | ∅ | self | modify_stats | count=1:ap+1;count=2:ap+1,hp+1;count=3:ap+1,dp+1,hp+1;count=4:ap+2,dp+1,hp+1;count=5:ap+2,dp+1,hp+2;count=6:ap+2,dp+2,hp+2;count=7:ap+3,dp+2,hp+2;count=8:ap+3,dp+2,hp+3;count=9:ap+3,dp+3,hp+3;count=10:ap+4,dp+3,hp+3 | n_turns:3 | medium | 동일 소속 유닛 수별 능력치 표; 자신 포함; 유닛 수 변화에 따른 재계산 시점은 원문 미기재

### X02599 | 펌프킹분장 | 아이템 | 카드 1장
- 효과문: +3 / -1 / +1 -5% / ※ 아이템 빌드업(하급 연합상태) / 장착시, 장착한 유닛에게 하급 연 / 합 상태를 2턴간 부여한다.
- 능력_규칙설명: ▶ 하급 연합 상태 : 아군 필드의 동일한 능력 유닛 수만큼 자신의 공체 증가(자신 미포함)
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +3 / -1 / +1 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+3;dp=-1;hp=+1 | while_equipped | high | ∅
  - r2 | -5% | passive | ∅ | ∅ | equipped_unit | modify_coin | coin_rate=-5% | while_equipped | medium | ∅
  - r3 | 장착시, 장착한 유닛에게 하급 연 / 합 상태를 2턴간 부여한다. | on_equip | ∅ | ∅ | equipped_unit | apply_status | status=하급 연합 | n_turns:2 | high | ∅

### X02600 | 불타는돌 | 아이템 | 카드 1장
- 효과문: +1 / 0 / +1 DC-1 / ※ 아이템 빌드업(하급 연합상태) / 장착시, 장착한 유닛에게 하급 연 / 합 상태를 2턴간 부여한다.
- 능력_규칙설명: ▶ 하급 연합 상태 : 아군 필드의 동일한 능력 유닛 수만큼 자신의 공체 증가(자신 미포함)
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +1 / 0 / +1 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+1;dp=0;hp=+1 | while_equipped | high | ∅
  - r2 | DC-1 | passive | ∅ | ∅ | equipped_unit | modify_coin | dp_coin=-1 | while_equipped | medium | DC 의미 미확정; C/AC/DC/HC=코인 계열(사용자 확인 12-10)
  - r3 | 장착시, 장착한 유닛에게 하급 연 / 합 상태를 2턴간 부여한다. | on_equip | ∅ | ∅ | equipped_unit | apply_status | status=하급 연합 | n_turns:2 | high | ∅
  - r4 | 동일한 능력 유닛 수만큼 자신의 공체 증가(자신 미포함) | on_status_start | 하급 연합 상태 유지 중 | ∅ | self | modify_stats | ap=+(동일 능력 아군 유닛 수);hp=+(동일 능력 아군 유닛 수) | n_turns:2 | medium | 동일 능력 유닛 수 산정 범위는 아군 필드

### X02601 | 스톰볼 | 아이템 | 카드 1장
- 효과문: +1 / +1 / 0 / ※ 아이템 빌드업(하급 연합상태) / 장착시, 장착한 유닛에게 하급 연 / 합 상태를 2턴간 부여한다.
- 능력_규칙설명: ▶ 하급 연합 상태 : 아군 필드의 동일한 능력 유닛 수만큼 자신의 공체 증가(자신 미포함)
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +1 / +1 / 0 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+1;dp=+1;hp=0 | while_equipped | high | ∅
  - r2 | 장착시, 장착한 유닛에게 하급 연 / 합 상태를 2턴간 부여한다. | on_equip | ∅ | ∅ | equipped_unit | apply_status | status=하급 연합 | n_turns:2 | high | ∅
  - r3 | 동일한 능력 유닛 수만큼 자신의 공체 증가(자신 미포함) | on_status_start | 하급 연합 상태 유지 중 | ∅ | self | modify_stats | ap=+(동일 능력 아군 유닛 수);hp=+(동일 능력 아군 유닛 수) | n_turns:2 | medium | ∅
