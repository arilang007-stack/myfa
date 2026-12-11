# REVIEW_106 — 효과 28개 재검수 (X00152 ~ X00182, 종류: 유닛)

이 작업은 **이미 만들어진 효과 표를 원문과 다시 대조해 틀린 곳을 찾는 일**이다. 새로 분류하는 일이 아니다. 이전 맥락은 없다고 생각하고 아래 순서를 **번호대로** 따른다.

## 순서
1. **`data/effects/review/REVIEW_RULES.md`를 끝까지 읽는다.** 판정 기준·오류 유형·출력 형식이 거기 있다. (읽지 않고 시작하면 결과를 쓸 수 없다.)
2. **`data/effects/orders/LITE_RULES.md`를 끝까지 읽는다.** 허용 값(trigger/target/operation/duration)과 확정 규칙이 거기 있다.
3. 이 파일 아래의 ID 블록을 **위에서부터 하나씩** 읽는다. 블록마다 REVIEW_RULES 3장의 순서(원문 조각 나누기 → 조각마다 대응 줄 찾기 → 줄 점검 → 판정)를 **실제로 수행**한다. 코드·키워드 검색으로 자동 판정하지 않는다.
4. ID마다 판정 한 줄을 `data/effects/review/results/REVIEW_106_verdict.csv`에 쓴다 (OK / FIX / ASK).
5. FIX인 ID는 **그 ID의 줄 전체를 고친 버전**으로 `data/effects/review/results/REVIEW_106_fixrows.csv`에 쓴다 (12열 표준 형식, REVIEW_RULES 6장).
6. 제출 전에 REVIEW_RULES 8장의 자체 점검을 한다.
7. `data/effects/PROGRESS.md` 맨 아래에 한 줄 추가하고, 작업 브랜치 `chatgpt-workspace`에만 저장한다(`main`은 읽기 전용). 그다음 **멈추고** 보고한다. 다음 주문서는 사용자가 지시할 때만 시작한다.

- 결과 파일 1: `data/effects/review/results/REVIEW_106_verdict.csv`
- 결과 파일 2: `data/effects/review/results/REVIEW_106_fixrows.csv` (FIX가 하나도 없으면 헤더만 있는 파일)
- 보고 형식(한 줄): `REVIEW_106 완료. ID 28/28, OK a / FIX b / ASK c, 불확실: X0….`
- 이 파일에 있는 ID만 다룬다. 다른 ID·다른 파일의 내용을 가져와 섞지 않는다.

## 줄 표기법
현재 줄은 `r번호 | source_span | trigger | condition | cost | target | operation | value | duration | confidence | note` 순서다. `∅`는 빈칸이다. 원문의 `/`는 카드 위 줄바꿈 자리이므로 문장을 이어서 읽는다.

---

### X00152 | 디아이비 | 유닛 | 카드 7장
- 효과문: ∅
- 능력_규칙설명: ★ 소울링어택 : AP 1 이상 공격시, 자신의 유소울 수 절반(올림)만큼 상대 유닛에게 추가 데미지를 주고, 자신의 유지비 수만큼 적 필드 다음 유닛 1에게 HP 데미지. / ★ 소울링디펜스 : 자신 파괴시, 자신의 유소울 수만큼 상대 유닛의 AP/HP를 감소시키고, 자신의 유지비 수만큼 적 필드 다음 행동가능 유닛 1,2의 AP/HP를 감소시킨다.▶ 해당 유닛은 소환시 소울링 상태가 무한턴 부여되서 소환됩니다. / ★ 소울링 상태 : 소울코스트시, 덱 일의자리 수가 홀수면 자신의 유지비를 1, 짝수면 자신의 유소울을 1 영구히 증가시킨다.(5레벨이상에서 발동시, 자신의 덱 일의자리 수가 홀수면 자신의 유지비 1을 유소울로 변경하고, 짝수면 자신의 유소울 1을 유지비로 변경)
- 특수기술: 소울링어택/소울링디펜스
- 현재 줄(검토 대상):
  - r1 | 자신의 유소울 수 절반(올림)만큼 상대 유닛에게 추가 데미지를 주고 | on_attack | AP1 이상 | ∅ | enemy_field_unit_1 | add_bonus_damage | 유소울 수 절반 올림 | this_attack | medium | ∅
  - r2 | 자신의 유지비 수만큼 적 필드 다음 유닛 1에게 HP 데미지 | on_attack | AP1 이상 | ∅ | next_enemy_field_unit | deal_damage | HP 피해=유지비 | instant | medium | ∅
  - r3 | 자신의 유소울 수만큼 상대 유닛의 AP/HP를 감소시키고 | on_destroy | ∅ | ∅ | enemy_field_unit_1 | modify_stats | AP/HP-유소울 수 | instant | medium | ∅
  - r4 | 자신의 유지비 수만큼 적 필드 다음 행동가능 유닛 1,2의 AP/HP를 감소시킨다 | on_destroy | ∅ | ∅ | next_enemy_field_unit | modify_stats | AP/HP-유지비; 다음 행동가능 유닛1,2 | instant | medium | ∅
  - r5 | 소환시 소울링 상태가 무한턴 부여되서 소환됩니다 | on_summon | ∅ | ∅ | self | apply_status | 소울링 | persistent | medium | ∅
  - r6 | 덱 일의자리 수가 홀수면 자신의 유지비를 1 | on_soul_cost | 덱 일의자리 홀수; 레벨<5 | ∅ | self | modify_upkeep | 유지비+1 | permanent | medium | ∅
  - r7 | 짝수면 자신의 유소울을 1 영구히 증가시킨다 | on_soul_cost | 덱 일의자리 짝수; 레벨<5 | ∅ | self | other | 유소울+1 | permanent | medium | 유소울/무소울 개수 변경 operation 미지원
  - r8 | 자신의 유지비 1을 유소울로 변경 | on_soul_cost | 레벨>=5; 덱 일의자리 홀수 | ∅ | self | convert_soul | 유지비1을 유소울로 변경 | permanent | medium | ∅
  - r9 | 자신의 유소울 1을 유지비로 변경 | on_soul_cost | 레벨>=5; 덱 일의자리 짝수 | ∅ | self | convert_soul | 유소울1을 유지비로 변경 | permanent | medium | ∅

### X00153 | 흡혈귀백작 | 유닛 | 카드 7장
- 효과문: ∅
- 능력_규칙설명: ★ 랭크제압 : AP 1 이상 공격시, 상대 유닛이 C랭크 이상이면 적 유닛은 =0 / =0 / =1. / ★ 기선제압 : 적군이 아군보다 이하 레벨일 경우 데미지를 1 덜 받는다..▶ 해당 카드는 2차 강화능력을 가지고 있습니다.▶ 2차강화능력 : 소울코스트시 해당 유닛의 속성 유소울 1과 무소울1 생성.
- 특수기술: 랭크제압/기선제압
- 현재 줄(검토 대상):
  - r1 | 상대 유닛이 C랭크 이상이면 적 유닛은 =0 / =0 / =1 | on_attack | AP 1 이상; 상대 랭크>=C | ∅ | enemy_field_unit_1 | set_stats | AP=0; DP=0; HP=1 | n_turns:1 | medium | ∅
  - r2 | 적군이 아군보다 이하 레벨일 경우 데미지를 1 덜 받는다 | on_damaged | 적군 레벨<=아군 레벨 | ∅ | self | reduce_damage_taken | 피해 1 감소 | while_on_field | medium | ∅
  - r3 | 소울코스트시 해당 유닛의 속성 유소울 1과 무소울1 생성 | on_soul_cost | ∅ | ∅ | own_player | generate_soul | 속성 유소울1+무소울1 | instant | medium | ∅

### X00154 | 카쉬톨 | 유닛 | 카드 7장
- 효과문: ∅
- 능력_규칙설명: 마일리지상점이동 / ▶ 해당 유닛은 소환시 프리퍼레이션 상태가 4턴 부여되어 소환됩니다. / (게임내 특이사항과 일치하지 않았던 홈페이지 오타 수정 6/19 16:00) / ★ 프리퍼레이션 : 상태 턴수가 3 이상이면 ap/hp +1, 기술봉쇄 공격기술 부여, 상태 턴수가 2 이하이면 ap/hp +2, 기술봉쇄 공격기술 부여, 상태 해제시 자신에게 어벤져 공격기술 영구 부여. / ★ 어벤저 : AP 1 이상 공격시, 자신의 킬수가 2 이상이고, 상대를 파괴하지 못하면 상대를 지정된 유닛으로 교체. / 카쉬톨 : 나이트메어 / 딜리엄 : 메두사 / 머메이드퀸 : 블루머메이드 / 요정여왕 : 버서크울프 / 공녀의기사 : 와일드엘리펀 / 데어의지배자 : 라이번 / 축복의천사 : 천상의기사
- 특수기술: 프리/공녀의기사
- 현재 줄(검토 대상):
  - r1 | 소환시 프리퍼레이션 상태가 4턴 부여되어 소환됩니다 | on_summon | ∅ | ∅ | self | apply_status | 프리퍼레이션 | n_turns:4 | medium | ∅
  - r2 | 상태 턴수가 3 이상이면 ap/hp +1 | turn_start | 프리퍼레이션 남은 턴>=3 | ∅ | self | modify_stats | AP+1; HP+1 | n_turns:1 | medium | ∅
  - r3 | 상태 턴수가 2 이하이면 ap/hp +2 | turn_start | 프리퍼레이션 남은 턴<=2 | ∅ | self | modify_stats | AP+2; HP+2 | n_turns:1 | medium | ∅
  - r4 | 기술봉쇄 공격기술 부여 | turn_start | 프리퍼레이션 보유 | ∅ | self | grant_skill | 기술봉쇄 공격기술 | n_turns:1 | medium | ∅
  - r5 | 상태 해제시 자신에게 어벤져 공격기술 영구 부여 | on_status_end | 프리퍼레이션 해제 | ∅ | self | grant_skill | 어벤져 공격기술 | permanent | medium | ∅
  - r6 | 자신의 킬수가 2 이상이고, 상대를 파괴하지 못하면 상대를 지정된 유닛으로 교체 | on_attack | AP1 이상; 킬수>=2; 상대 미파괴 | ∅ | enemy_field_unit_1 | transform_card | 카드명별 지정 유닛으로 교체 | instant | medium | ∅

### X00155 | 앤즈이니엠 | 유닛 | 카드 7장
- 효과문: ∅
- 능력_규칙설명: 마일리지상점이동 / 적성자 : 공격시, 자신의 장착 아이템이 탈렌티움이면 AP/HP+4, 탈렌티움이 아니면 아이템 이름수 절반(올림)만큼 AP/HP 증가. / ★ 섀도우오라(적성인자) : ●●● - 자신이 아이템을 장착하고 있지 않으면 자신에게 고갈 상태를 2턴간 부여한 후, AP/HP+2(연속사용시 1소울 증가). / ★ 고갈상태 : 상태 해제시 아이템 미착용인 경우 파괴
- 특수기술: 적성자
- 현재 줄(검토 대상):
  - r1 | 자신의 장착 아이템이 탈렌티움이면 AP/HP+4 | on_attack | ∅ | ∅ | self | modify_stats | AP+4; HP+4 | this_attack | medium | ∅
  - r2 | 탈렌티움이 아니면 아이템 이름수 절반(올림)만큼 AP/HP 증가 | on_attack | 탈렌티움 외 아이템 장착 | ∅ | self | modify_stats | AP/HP+=장착 아이템 이름 수 절반 올림 | this_attack | medium | ∅
  - r3 | 자신이 아이템을 장착하고 있지 않으면 자신에게 고갈 상태를 2턴간 부여한 후 | activated | 아이템 미장착 | ∅ | self | apply_status | 고갈 | n_turns:2 | medium | ∅
  - r4 | AP/HP+2 | activated | 아이템 미장착 | ∅ | self | modify_stats | AP+2; HP+2 | this_attack | medium | ∅
  - r5 | 상태 해제시 아이템 미착용인 경우 파괴 | on_status_end | 고갈 해제; 아이템 미착용 | ∅ | self | destroy | 자신 파괴 | instant | medium | ∅

### X00158 | 네비올로 | 유닛 | 카드 7장
- 효과문: ∅
- 능력_규칙설명: ★ 기술봉쇄 : AP 1 이상으로 공격시 상대의 특수기술이 일반기술로 바뀐다. / ★ 차원의틈 : 자신 파괴시, 상대의 레벨이 자신의 레벨 +2 이하이면 상대를 적 핸드 빈공간에 원본 카드로 이동시킨다(적 핸드 빈공간 부족시 이동하지 않는다).▶ 소환시 차원봉쇄(홀) 상태가 1턴 부여후 해제됩니다. / ★ 차원봉쇄(홀) 상태 : 상태 해제시, 적 필드에 위치한 홀수레벨 마법1을 1레벨 감소시켜 적 핸드 빈공간으로 이동시킨후 이동한 마법의 레벨 절반(올림)만큼 자신의 hp를 감소시킨다. 상태해제시 아군 백필드 생성 유소울이 2종류 이상이면 효과없음.
- 특수기술: 기술봉쇄/차원의틈
- 현재 줄(검토 대상):
  - r1 | 상대의 특수기술이 일반기술로 바뀐다 | on_attack | AP1 이상 | ∅ | enemy_field_unit_1 | replace_skill | 특수기술을 일반기술로 변경 | n_turns:1 | medium | ∅
  - r2 | 상대의 레벨이 자신의 레벨 +2 이하이면 | on_destroy | 상대 레벨<=자신 레벨+2; 적 핸드 빈공간 있음 | ∅ | enemy_field_unit_1 | move_card | 원본 카드로 적 핸드 이동 | instant | medium | ∅
  - r3 | 소환시 차원봉쇄(홀) 상태가 1턴 부여후 해제됩니다 | on_summon | ∅ | ∅ | self | apply_status | 차원봉쇄(홀); 즉시 해제 | n_turns:1 | medium | ∅
  - r4 | 적 필드에 위치한 홀수레벨 마법1을 1레벨 감소시켜 적 핸드 빈공간으로 이동 | on_status_end | 홀수 레벨 마법 존재; 아군 백필드 생성 유소울 2종류 미만 | ∅ | slot_card | move_card | 홀수레벨 마법1 레벨-1 후 적 핸드 이동 | instant | medium | ∅
  - r5 | 이동한 마법의 레벨 절반(올림)만큼 자신의 hp를 감소시킨다 | on_status_end | 홀수 레벨 마법 이동 | ∅ | self | modify_stats | HP-이동 마법 레벨 절반 올림 | instant | medium | ∅

### X00159 | 네비올로 | 유닛 | 카드 7장
- 효과문: ∅
- 능력_규칙설명: ★ 기술파괴 : AP1 이상 공격시 상대 특수기술을 일반공격으로 변경후 상대가 보유했던 특수 공격/방어기술 수만큼 추가데미지(해당 기술은 균형의수호자 방어기술을 제외한 모든 방어기술보다 먼저 발동합니다). / ★ 차원의틈 : 자신 파괴시, 상대의 레벨이 자신의 레벨 +2 이하이면 상대를 적 핸드 빈공간에 원본 카드로 이동시킨다(적 핸드 빈공간 부족시 이동하지 않는다).▶ 소환시 차원봉쇄(짝) 상태가 1턴 부여후 해제됩니다. / ★ 차원봉쇄(짝) 상태 : 상태 해제시, 적 필드에 위치한 짝수레벨 마법1을 1레벨 감소시켜 적 핸드 빈공간으로 이동시킨후 이동한 마법의 레벨 절반(올림)만큼 자신의 hp를 감소시킨다. 상태해제시 아군 백필드 생성 유소울이 2종류 이상이면 효과없음. / ☆ 섀도우 오라(●●): 적 필드 솔감소기술이 아닌 특수기술 보유 유닛에게 솔감소기술을 부여한다.▶ 솔감소 : AP1이상 공격 시, 다음 턴 아군 생성 무소울 1 감소.
- 특수기술: 기술파괴/차원의틈
- 현재 줄(검토 대상):
  - r1 | 상대 특수기술을 일반공격으로 변경후 | on_attack | AP1 이상 | ∅ | enemy_field_unit_1 | replace_skill | 특수기술을 일반공격으로 변경 | n_turns:1 | medium | ∅
  - r2 | 상대가 보유했던 특수 공격/방어기술 수만큼 추가데미지 | on_attack | AP1 이상 | ∅ | enemy_field_unit_1 | add_bonus_damage | 변경된 특수 공격·방어기술 수 | this_attack | medium | ∅
  - r3 | 상대의 레벨이 자신의 레벨 +2 이하이면 | on_destroy | 상대 레벨<=자신 레벨+2; 적 핸드 빈공간 있음 | ∅ | enemy_field_unit_1 | move_card | 원본 카드로 적 핸드 이동 | instant | medium | ∅
  - r4 | 소환시 차원봉쇄(짝) 상태가 1턴 부여후 해제됩니다 | on_summon | ∅ | ∅ | self | apply_status | 차원봉쇄(짝); 즉시 해제 | n_turns:1 | medium | ∅
  - r5 | 적 필드에 위치한 짝수레벨 마법1을 1레벨 감소시켜 적 핸드 빈공간으로 이동 | on_status_end | 짝수 레벨 마법 존재; 아군 백필드 생성 유소울 2종류 미만 | ∅ | slot_card | move_card | 짝수레벨 마법1 레벨-1 후 적 핸드 이동 | instant | medium | ∅
  - r6 | 이동한 마법의 레벨 절반(올림)만큼 자신의 hp를 감소시킨다 | on_status_end | 짝수 레벨 마법 이동 | ∅ | self | modify_stats | HP-이동 마법 레벨 절반 올림 | instant | medium | ∅
  - r7 | 적 필드 솔감소기술이 아닌 특수기술 보유 유닛에게 솔감소기술을 부여한다 | activated | ∅ | ∅ | all_enemies | grant_skill | 솔감소 | n_turns:1 | medium | ∅
  - r8 | 다음 턴 아군 생성 무소울 1 감소 | on_attack | AP1 이상; 솔감소 부여 | ∅ | own_player | generate_soul | 다음 턴 무소울 생성-1 | instant | medium | ∅

### X00160 | 라이징스켈톤 | 유닛 | 카드 7장
- 효과문: ∅
- 능력_규칙설명: 마일리지상점이동 / 차원의틈 : 자신 파괴시, 상대의 레벨이 자신의 레벨 +2 이하이면 상대를 적 핸드 빈공간에 원본 카드로 이동시킨다. / (적 핸드 빈공간 부족시 이동하지 않는다)
- 특수기술: 차원의틈
- 현재 줄(검토 대상):
  - r1 | 자신 파괴시, 상대의 레벨이 자신의 레벨 +2 이하이면 상대를 적 핸드 빈공간에 원본 카드로 이동시킨다. | on_destroy | 상대 레벨≤자신 레벨+2; 적 핸드 빈공간 있음 | ∅ | enemy_field_unit_1 | move_card | 적 핸드 빈공간; 원본 카드 | instant | medium | 복합: 레벨 조건·빈 공간 조건
  - r2 | (적 핸드 빈공간 부족시 이동하지 않는다) | other | ∅ | ∅ | game | none | ∅ | instant | high | 이동 불가 조건

### X00161 | 유령공녀 | 유닛 | 카드 7장
- 효과문: ∅
- 능력_규칙설명: ★ 디토네이트 : 자신 파괴시, 아군 핸드 슬롯1의 카드는 속성에 맞는 디스펠 카드로 변경.암흑 - 매직블랙홀.불 - 파이어플래쉬.물 - 스펠카운터.숲 - 이그조스트리.금속 - 성직자암살.대지 - 회오리장막.빛 - 천계의심판.▶ 5차강화능력 : 5차 강화 카드를 프론트 필드에 소환하면 소환시와 이후 매턴마다 상대 핸드와 필드의 4차 이하 강화 유닛의 강화 유닛 고유의 능력을 없애고 일반 유닛으로 영구히 변경.
- 특수기술: 디토네이트
- 현재 줄(검토 대상):
  - r1 | 자신 파괴시, 아군 핸드 슬롯1의 카드는 속성에 맞는 디스펠 카드로 변경 | on_destroy | ∅ | ∅ | ally_hand_card_one | transform_card | 속성별 지정 디스펠 카드로 교체 | instant | medium | ∅
  - r2 | 5차 강화 카드를 프론트 필드에 소환하면 소환시와 이후 매턴마다 상대 핸드와 필드의 4차 이하 강화 유닛의 강화 유닛 고유의 능력을 없애고 일반 유닛으로 영구히 변경 | on_summon | 5차 강화 유닛 프론트 필드 소환 및 이후 매턴 | ∅ | all_enemies | transform_card | 상대 핸드·필드 4차 이하 강화 유닛을 일반 유닛으로 변경; 고유 능력 제거 | permanent | medium | ∅

### X00162 | 본골렘 | 유닛 | 카드 7장
- 효과문: ∅
- 능력_규칙설명: 방어자세 : 방어시, 상대의 덱포인트가 60 이상이면 상대에게 스턴상태 2턴부여 / ★ 스턴 상태 : AP -2 / DP -1 / HP -2, 혼란공격기술부여.
- 특수기술: 방어자세
- 현재 줄(검토 대상):
  - r1 | 상대의 덱포인트가 60 이상이면 상대에게 스턴상태 2턴부여 | on_defend | 상대 덱포인트≥60 | ∅ | enemy_field_unit_1 | apply_status | 스턴 | n_turns:2 | medium | ∅
  - r2 | AP -2 / DP -1 / HP -2, 혼란공격기술부여. | on_status_start | 스턴상태 | ∅ | enemy_field_unit_1 | modify_stats | ap=-2;dp=-1;hp=-2 | n_turns:2 | medium | 상태 효과
  - r3 | 혼란공격기술부여. | on_status_start | 스턴상태 | ∅ | enemy_field_unit_1 | grant_skill | 혼란공격 | n_turns:2 | high | ∅

### X00163 | 흑염의기사 | 유닛 | 카드 7장
- 효과문: ∅
- 능력_규칙설명: 오블리비언 : AP 1 이상 공격시, 상대에게 중급망각상태 2턴간 부여 / ★ 중급망각상태 : 일반공격 기술 부여, -코인 1증가, 나머지 코인 1감소 / 혼의정수 : 상대가 자신이 보유한 혼의정수 상태 턴수이하 레벨이면 받는 데미지 2 감소, 아니면 1 감소 / ▶해당 유닛은 소환시 혼의정수 상태가 1턴간 부여되어 소환됩니다. (필드 소환 직후 0턴으로 적용되어 다음턴 상태해제 후 소울코스트시 무소울 생성 없음.) / ★ 혼의정수상태 : 소울코스트시 1 무소울 생성. / ★ 섀도우스킬 : ○○, 자신이 보유한 혼의정수 상태 유지턴을 1턴 증가시키고, 혼의정수 상태가 없으면 유지턴이 2턴인 혼의정수 상태를 부여
- 특수기술: 오블리비언/혼의정수
- 현재 줄(검토 대상):
  - r1 | 상대에게 중급망각상태 2턴간 부여 | on_attack | AP 1 이상 | ∅ | enemy_field_unit_1 | apply_status | 중급망각 | n_turns:2 | medium | ∅
  - r2 | 일반공격 기술 부여, -코인 1증가, 나머지 코인 1감소 | on_status_start | 중급망각 | ∅ | enemy_field_unit_1 | grant_skill | 일반공격 | n_turns:2 | medium | ∅
  - r3 | -코인 1증가, 나머지 코인 1감소 | on_status_start | 중급망각 | ∅ | enemy_field_unit_1 | modify_coin | -coin+1; 나머지 coin-1 | n_turns:2 | medium | ∅
  - r4 | 상대가 자신이 보유한 혼의정수 상태 턴수이하 레벨이면 | passive | 상대 레벨<=혼의정수 상태 턴수 | ∅ | self | reduce_damage_taken | 피해 2 감소; 초과 시 1 감소 | while_on_field | medium | ∅
  - r5 | 소환시 혼의정수 상태가 1턴간 부여되어 소환됩니다 | on_summon | ∅ | ∅ | self | apply_status | 혼의정수 | n_turns:1 | medium | ∅
  - r6 | 소울코스트시 1 무소울 생성 | on_soul_cost | ∅ | ∅ | own_player | generate_soul | 무소울+1 | instant | medium | ∅
  - r7 | 자신이 보유한 혼의정수 상태 유지턴을 1턴 증가시키고 | activated | 혼의정수 상태 보유 | ∅ | self | modify_enchant_duration | 상태 유지턴+1 | n_turns:1 | medium | 기간정리1210:Q1
  - r8 | 혼의정수 상태가 없으면 유지턴이 2턴인 혼의정수 상태를 부여 | activated | 혼의정수 상태 없음 | ∅ | self | apply_status | 혼의정수 2턴 | n_turns:2 | medium | ∅

### X00164 | 삼두룡 | 유닛 | 카드 7장
- 효과문: ∅
- 능력_규칙설명: 마일리지상점이동 / 공격흡수 : 공격 전에 상대 유닛의 AP를 1 영구히 감소시키고(최소1) 상대 유닛이 자신 레벨 미만이면 자신의 AP를 영구히 1 증가시킨다. / 생명흡수 : 방어 전에 상대 유닛의 HP를 1 영구히 감소시키고(최소1) 상대 유닛이 자신 레벨 미만이면 자신의 HP를 영구히 1 증가시킨다.
- 특수기술: 공격흡수/생명흡수
- 현재 줄(검토 대상):
  - r1 | 상대 유닛의 AP를 1 영구히 감소시키고 | on_attack | 공격 전 | ∅ | enemy_field_unit_1 | modify_stats | AP-1; 최소 1 | permanent | medium | ∅
  - r2 | 상대 유닛이 자신 레벨 미만이면 자신의 AP를 영구히 1 증가 | on_attack | 공격 전; 상대 레벨<자신 레벨 | ∅ | self | modify_stats | AP+1 | permanent | medium | ∅
  - r3 | 상대 유닛의 HP를 1 영구히 감소시키고 | on_defend | 방어 전 | ∅ | enemy_field_unit_1 | modify_stats | HP-1; 최소 1 | permanent | medium | ∅
  - r4 | 상대 유닛이 자신 레벨 미만이면 자신의 HP를 영구히 1 증가 | on_defend | 방어 전; 상대 레벨<자신 레벨 | ∅ | self | modify_stats | HP+1 | permanent | medium | ∅

### X00165 | 굶주린자 | 유닛 | 카드 7장
- 효과문: ∅
- 능력_규칙설명: 마일리지상점이동 / ② 카드변환소에서 변환 가능 ◆ 카드변환소 / 강한격노 : 방어시, 자신의 HP가 깎인 수치만큼 AP를 상승시킨 후 상대의 유소울 절반(내림)만큼 자신의 HP를 증가시킨다.
- 특수기술: 강한격노
- 현재 줄(검토 대상):
  - r1 | 방어시, 자신의 HP가 깎인 수치만큼 AP를 상승시킨 후 상대의 유소울 절반(내림)만큼 자신의 HP를 증가시킨다. | on_defend | ∅ | ∅ | self | modify_stats | ap=방어 시 감소한 HP;hp=상대 유소울/2 내림 | this_attack | medium | 복합: HP 손실 및 상대 유소울 산식

### X00166 | 엘리트아이바 | 유닛 | 카드 7장
- 효과문: ∅
- 능력_규칙설명: ★ 코스튬체인지(고유기술) : 적 1 파괴시, 자신의 일러스트를 지정된 일러스트로 교체하고 아이템을 장착하지 않은 아군 행동 가능한 다음 유닛 1에게 지정된 아이템 중 하나를 장착시킨 후, 방어기술을 유지한채 자신의 공격기술을 코스튬리턴으로 영구히 변경한다.▶ 지정된 아이템 : 블러드본랜스, 루비소드, 레드아이스링, 네추럴링, 생명의물약, 번개의모래, 그리핀석상. / ★ 코스튬리턴 : 적 1 파괴시, 자신의 일러스트를 지정된 일러스트로 교체하고 행동가능한 적 다음 유닛 1에게 "저주받은단검"을 장착시킨 후, 방어기술을 유지한채 자신의 기술을 코스튬체인지로 영구히 변경한다. / ★ 저주받은단검 : -3 / -1 / -3. / ★ 콜드윈터 : 자신 파괴시, 자신 레벨이 4레벨 이하이면 상대에게 동사 상태를 1턴간 부여하고, 자신 레벨이 5레벨 이상이면 상대에게 동사 상태를 2턴간 부여한다. / ★ 동사 상태 : 소울 코스트시, 자신의 유소울이나 NCS소울을 1 제거하고(최소1레벨) 유지비를 1 증가시킨 후 AP-2.
- 특수기술: 코스튬체인지/코스튬리턴
- 현재 줄(검토 대상):
  - r1 | 적 1 파괴시, 자신의 일러스트를 지정된 일러스트로 교체하고 | on_kill | ∅ | ∅ | self | transform_card | 지정 일러스트로 교체 | instant | medium | ∅
  - r2 | 아이템을 장착하지 않은 아군 행동 가능한 다음 유닛 1에게 지정된 아이템 중 하나를 장착시킨 후 | on_kill | 아이템 미장착 행동가능 유닛 존재 | ∅ | next_ally_field_unit | equip_card | 지정 아이템 중 하나 장착 | while_equipped | medium | ∅
  - r3 | 자신의 공격기술을 코스튬리턴으로 영구히 변경한다 | on_kill | ∅ | ∅ | self | replace_skill | 공격기술=코스튬리턴; 방어기술 유지 | permanent | medium | ∅
  - r4 | 코스튬리턴 : 적 1 파괴시, 자신의 일러스트를 지정된 일러스트로 교체하고 | on_kill | ∅ | ∅ | self | transform_card | 지정 일러스트로 교체 | instant | medium | ∅
  - r5 | 행동가능한 적 다음 유닛 1에게 "저주받은단검"을 장착시킨 후 | on_kill | ∅ | ∅ | next_enemy_field_unit | equip_card | 저주받은단검 장착 | while_equipped | medium | ∅
  - r6 | 자신의 기술을 코스튬체인지로 영구히 변경한다 | on_kill | ∅ | ∅ | self | replace_skill | 기술=코스튬체인지; 방어기술 유지 | permanent | medium | ∅
  - r7 | 자신 레벨이 4레벨 이하이면 상대에게 동사 상태를 1턴간 부여 | on_destroy | 자신 레벨<=4 | ∅ | enemy_field_unit_1 | apply_status | 동사 | n_turns:1 | medium | ∅
  - r8 | 자신 레벨이 5레벨 이상이면 상대에게 동사 상태를 2턴간 부여 | on_destroy | 자신 레벨>=5 | ∅ | enemy_field_unit_1 | apply_status | 동사 | n_turns:2 | medium | ∅
  - r9 | 자신의 유소울이나 NCS소울을 1 제거하고 | on_soul_cost | 동사 상태; 유소울 또는 NCS 소울 존재 | ∅ | self | remove_soul | 유소울/NCS 소울 1 제거 | instant | medium | ∅
  - r10 | 유지비를 1 증가시킨 후 AP-2 | on_soul_cost | 동사 상태 | ∅ | self | modify_upkeep | 유지비+1 | permanent | medium | ∅
  - r11 | AP-2 | on_soul_cost | 동사 상태 | ∅ | self | modify_stats | AP-2 | n_turns:1 | medium | ∅

### X00167 | 듀크 | 유닛 | 카드 7장
- 효과문: ∅
- 능력_규칙설명: 마일리지상점이동 / ② 카드변환소에서 변환 가능 ◆ 카드변환소 / 거인제압 : AP 1 이상 공격시, 상대의 방체합이 상대의 레벨 +5 이상이면 AP,DP=0, HP=1로 변경한다. / 콜드윈터 : 자신 파괴시, 자신 레벨이 4레벨 이하이면 상대에게 동사 상태를 1턴간 부여하고, 자신 레벨이 5레벨 이상이면 상대에게 동사 상태를 2턴간 부여한다. / ★ 동사 상태 : 소울 코스트시, 자신의 유소울이나 NCS소울을 1 제거하고(최소 1레벨) 유지비를 1 증가시킨 후 AP-2. / ▶ 해당 유닛은 소환시 포비든소울 상태가 무한턴 부여됩니다. / ★ 포비든소울 상태 : 아군 생성 유소울이 상태 부여된 유닛과 동일 속성 유소울만 생성하지 않을 경우, 상태 부여된 유닛에게 일반공격을 부여하고, 강화능력을 제거한다.
- 특수기술: 거인제압/콜드윈터
- 현재 줄(검토 대상):
  - r1 | 상대의 방체합이 상대의 레벨 +5 이상이면 AP,DP=0, HP=1로 변경한다 | on_attack | AP 1 이상; 상대 DP+HP>=상대 레벨+5 | ∅ | enemy_field_unit_1 | set_stats | AP=0; DP=0; HP=1 | n_turns:1 | medium | ∅
  - r2 | 자신 레벨이 4레벨 이하이면 상대에게 동사 상태를 1턴간 부여 | on_destroy | 자신 레벨<=4 | ∅ | enemy_field_unit_1 | apply_status | 동사 | n_turns:1 | medium | ∅
  - r3 | 자신 레벨이 5레벨 이상이면 상대에게 동사 상태를 2턴간 부여 | on_destroy | 자신 레벨>=5 | ∅ | enemy_field_unit_1 | apply_status | 동사 | n_turns:2 | medium | ∅
  - r4 | 자신의 유소울이나 NCS소울을 1 제거하고 | on_soul_cost | 동사 상태; 유소울 또는 NCS 소울 존재 | ∅ | self | remove_soul | 유소울/NCS 소울 1 제거 | instant | medium | ∅
  - r5 | 유지비를 1 증가시킨 후 AP-2 | on_soul_cost | 동사 상태 | ∅ | self | modify_upkeep | 유지비+1 | persistent | medium | 기간정리1210:R0
  - r6 | AP-2 | on_soul_cost | 동사 상태 | ∅ | self | modify_stats | AP-2 | n_turns:1 | medium | ∅
  - r7 | 소환시 포비든소울 상태가 무한턴 부여됩니다 | on_summon | ∅ | ∅ | self | apply_status | 포비든소울 | persistent | medium | ∅
  - r8 | 아군 생성 유소울이 상태 부여된 유닛과 동일 속성 유소울만 생성하지 않을 경우 | on_status_start | 동일 속성 유소울만 생성하지 않음 | ∅ | self | grant_skill | 일반공격 | instant | medium | ∅
  - r9 | 강화능력을 제거한다 | on_status_start | 동일 속성 유소울만 생성하지 않음 | ∅ | self | remove_ability | 강화능력 제거 | instant | medium | ∅

### X00168 | 페이탈뮤턴트 | 유닛 | 카드 7장
- 효과문: ∅
- 능력_규칙설명: ★ 에피소드링크 : 자신 파괴시, 아군 핸드 에피소드1~15 카드 1의 레벨을 2 감소시킨다. (카드레벨 최소 1까지 감소하며, 유지비부터 감소).
- 특수기술: 에피소드링크
- 현재 줄(검토 대상):
  - r1 | 자신 파괴시, 아군 핸드 에피소드1~15 카드 1의 레벨을 2 감소시킨다. | on_destroy | 에피소드 1~15; 카드 레벨 최소 1 | ∅ | ally_hand_card_one | modify_level | level=-2 (유지비부터 감소) | instant | medium | 복합: 카드 범위·최소 레벨
  - r2 | (카드레벨 최소 1까지 감소하며, 유지비부터 감소) | other | ∅ | ∅ | game | none | ∅ | instant | high | 레벨 감소 방식 설명

### X00169 | 디아이비 | 유닛 | 카드 7장
- 효과문: ∅
- 능력_규칙설명: ★ 소울링어택 : AP 1 이상 공격시, 자신의 유소울 수 절반(올림)만큼 상대 유닛에게 추가 데미지를 주고, 자신의 유지비 수만큼 적 필드 다음 유닛 1에게 HP 데미지. / ★ 소울링디펜스 : 자신 파괴시, 자신의 유소울 수만큼 상대 유닛의 AP/HP를 감소시키고, 자신의 유지비 수만큼 적 필드 다음 행동가능 유닛 1,2의 AP/HP를 감소시킨다.▶ 해당 유닛은 소환시 소울링 상태가 무한턴 부여되서 소환됩니다. / ★ 소울링 상태 : 소울코스트시, 덱 일의자리 수가 홀수면 자신의 유지비를 1, 짝수면 자신의 유소울을 1 영구히 증가시킨다.(5레벨이상에서 발동시, 자신의 덱 일의자리 수가 홀수면 자신의 유지비 1을 유소울로 변경하고, 짝수면 자신의 유소울 1을 유지비로 변경).. / ☆ 섀도우쉬프트(유지비제거) ●● : 자신의 유지비 1을 영구히 제거. (유지비가 1 남을 때까지 사용가능). / ☆ 섀도우오라(상태제거) ●● - 적군 필드 상태 있는 유닛1의 모든 상태를 제거한다.
- 특수기술: 소울링어택/소울링디펜스
- 현재 줄(검토 대상):
  - r1 | 자신의 유소울 수 절반(올림)만큼 상대 유닛에게 추가 데미지를 주고 | on_attack | AP 1 이상 | ∅ | enemy_field_unit_1 | add_bonus_damage | 유소울 수 절반 올림 | this_attack | medium | ∅
  - r2 | 자신의 유지비 수만큼 적 필드 다음 유닛 1에게 HP 데미지 | on_attack | AP 1 이상 | ∅ | next_enemy_field_unit | deal_damage | HP 피해=유지비 | instant | medium | ∅
  - r3 | 자신의 유소울 수만큼 상대 유닛의 AP/HP를 감소시키고 | on_destroy | ∅ | ∅ | enemy_field_unit_1 | modify_stats | AP/HP-유소울 수 | instant | medium | ∅
  - r4 | 자신의 유지비 수만큼 적 필드 다음 행동가능 유닛 1,2의 AP/HP를 감소시킨다 | on_destroy | ∅ | ∅ | next_enemy_field_unit | modify_stats | AP/HP-유지비; 다음 행동가능 유닛1,2 | instant | medium | ∅
  - r5 | 소환시 소울링 상태가 무한턴 부여되서 소환됩니다 | on_summon | ∅ | ∅ | self | apply_status | 소울링 | persistent | medium | ∅
  - r6 | 덱 일의자리 수가 홀수면 자신의 유지비를 1 | on_soul_cost | 덱 일의자리 홀수; 레벨<5 | ∅ | self | modify_upkeep | 유지비+1 | permanent | medium | ∅
  - r7 | 짝수면 자신의 유소울을 1 영구히 증가시킨다 | on_soul_cost | 덱 일의자리 짝수; 레벨<5 | ∅ | self | other | 유소울+1 | permanent | medium | 유소울/무소울 개수 변경 operation 미지원
  - r8 | 자신의 유지비 1을 유소울로 변경 | on_soul_cost | 레벨>=5; 덱 일의자리 홀수 | ∅ | self | convert_soul | 유지비1을 유소울로 변경 | permanent | medium | ∅
  - r9 | 자신의 유소울 1을 유지비로 변경 | on_soul_cost | 레벨>=5; 덱 일의자리 짝수 | ∅ | self | convert_soul | 유소울1을 유지비로 변경 | permanent | medium | ∅
  - r10 | 자신의 유지비 1을 영구히 제거 | activated | 유지비>1 | ∅ | self | modify_upkeep | 유지비-1 | permanent | medium | ∅
  - r11 | 적군 필드 상태 있는 유닛1의 모든 상태를 제거한다 | activated | ∅ | ∅ | enemy_field_unit_1 | remove_status | 모든 상태 제거 | instant | medium | ∅

### X00171 | 세얼굴의조커 | 유닛 | 카드 7장
- 효과문: ∅
- 능력_규칙설명: 마일리지상점이동 / ② 카드변환소에서 변환 가능 ◆ 카드변환소 / 공포공격 : 자신보다 낮거나 같은 레벨을 공격시 자신의 AP+1. / 위압방어 : 방어시, 상대의 레벨 수치가 자신의 레벨 수치 이하이고 상대의 덱포인트가 12 이상이면, 상대의 특수기술을 일반공격으로 변경하고 방어시 데미지를 1 감소시킨다. / ※위압방어는 기술봉쇄보다 나중에 발동합니다.
- 특수기술: 공포공격/위압방어
- 현재 줄(검토 대상):
  - r1 | 자신보다 낮거나 같은 레벨을 공격시 자신의 AP+1 | on_attack | 상대 레벨<=자신 레벨 | ∅ | self | modify_stats | AP+1 | this_attack | medium | ∅
  - r2 | 상대의 레벨 수치가 자신의 레벨 수치 이하이고 상대의 덱포인트가 12 이상이면 | on_defend | 상대 레벨<=자신 레벨; 덱포인트>=12 | ∅ | enemy_field_unit_1 | replace_skill | 특수기술을 일반공격으로 변경 | n_turns:1 | medium | ∅
  - r3 | 방어시 데미지를 1 감소시킨다 | on_defend | 상대 레벨<=자신 레벨; 덱포인트>=12 | ∅ | self | reduce_damage_taken | 피해 1 감소 | this_attack | medium | ∅

### X00172 | 바이올렛 | 유닛 | 카드 7장
- 효과문: ∅
- 능력_규칙설명: 마일리지상점이동 / ② 카드변환소에서 변환 가능 ◆ 카드변환소 / 커즈드밀 : 자신 파괴시, 공격한 적 필드 유닛의 무소울이 1 영구 증가. / ▶ 해당 유닛은 필드 소환시 고갈상태가 3턴간 부여됩니다. / ★ 고갈상태 : 상태 해제시 아이템 미착용 유닛일 경우 파괴
- 특수기술: 커즈드밀
- 현재 줄(검토 대상):
  - r1 | 자신 파괴시, 공격한 적 필드 유닛의 무소울이 1 영구 증가 | on_destroy | ∅ | ∅ | last_enemy_field_unit | other | 무소울+1 | permanent | medium | 유소울/무소울 개수 변경 operation 미지원
  - r2 | 필드 소환시 고갈상태가 3턴간 부여됩니다 | on_summon | ∅ | ∅ | self | apply_status | 고갈 | n_turns:3 | medium | ∅
  - r3 | 상태 해제시 아이템 미착용 유닛일 경우 파괴 | on_status_end | 아이템 미착용 | ∅ | self | destroy | 자신 파괴 | instant | medium | ∅

### X00173 | 메로웰리 | 유닛 | 카드 7장
- 효과문: ∅
- 능력_규칙설명: ★ 네임드어택 : AP 1 이상 공격시, 상대 이름 수 절반(내림)만큼 추가데미지를 준다..▶ 해당 유닛은 네임드파워 상태가 4턴간 부여되어 소환됩니다.▶ 네임드파워 : 상태 발동시, 자신의 이름 수 절반(내림)만큼 HP가 증가하고 상태 해제시, 자신의 이름이 속성에 따라 영구히 변경된 후 이름수 절반(내림)만큼 AP/HP가 영구히 증가한다.<속성에 따른 이름>.◆ 암흑 : 로드메로웰리.◆ 불 : 로드파휴비트.◆ 물 : 로드시아나크.◆ 숲 : 로드웨이그피.◆ 금속 : 로드세베리프.◆ 대지 : 로드다위로알.◆ 빛 : 로드아리베프..
- 특수기술: 네임드어택
- 현재 줄(검토 대상):
  - r1 | 상대 이름 수 절반(내림)만큼 추가데미지를 준다 | on_attack | AP 1 이상 | ∅ | enemy_field_unit_1 | add_bonus_damage | 상대 이름 수 절반 내림 | this_attack | medium | ∅
  - r2 | 네임드파워 상태가 4턴간 부여되어 소환됩니다 | on_summon | ∅ | ∅ | self | apply_status | 네임드파워 | n_turns:4 | medium | ∅
  - r3 | 자신의 이름 수 절반(내림)만큼 HP가 증가 | on_status_start | 네임드파워 발동 | ∅ | self | modify_stats | HP+=자신 이름 수 절반 내림 | n_turns:1 | medium | ∅
  - r4 | 자신의 이름이 속성에 따라 영구히 변경된 후 | on_status_end | 네임드파워 해제 | ∅ | self | change_attribute | 속성별 지정 이름으로 변경 | permanent | medium | ∅
  - r5 | 이름수 절반(내림)만큼 AP/HP가 영구히 증가한다 | on_status_end | 네임드파워 해제 | ∅ | self | modify_stats | AP/HP+=이름 수 절반 내림 | permanent | medium | ∅

### X00174 | 세그와흐 | 유닛 | 카드 7장
- 효과문: ∅
- 능력_규칙설명: ★ 드래곤브레스 : 적 1 파괴시, 자신에게 기술봉쇄 / 디토네이트 기술이 부여된 용의숨결을 장착시키고, 파괴한 적의 레벨이 자신 레벨이상이면 장착시키는 기술봉쇄/디토네이트가 부여된 용의숨결 아이템의 AP/HP수치를 영구히 1 증가시킨다..▶ 해당 유닛은 그로우쉬프트 상태가 3턴간 부여되어 소환되며, 섀도우쉬프트(종족소속변경)을 가지고 있습니다. / ★ 그로우쉬프트 : 상태 해제시, 상태 부여된 유닛의 유지비와 AP/DP/HP를 영구히 1씩 증가시킨다. / ★ 섀도우쉬프트 : ○ - 자신의 종족과 소속을 아군 핸드 유닛1의 종족과 소속으로 영구히 변경
- 특수기술: 드래곤브레스
- 현재 줄(검토 대상):
  - r1 | 적 1 파괴시, 자신에게 기술봉쇄 / 디토네이트 기술이 부여된 용의숨결을 장착시키고 | on_kill | ∅ | ∅ | self | equip_card | 기술봉쇄/디토네이트 용의숨결 | while_equipped | medium | ∅
  - r2 | 파괴한 적의 레벨이 자신 레벨이상이면 | on_kill | 파괴한 적 레벨>=자신 레벨 | ∅ | equipped_unit | modify_stats | 아이템 AP+1; HP+1 | permanent | medium | ∅
  - r3 | 상태 해제시, 상태 부여된 유닛의 유지비와 AP/DP/HP를 영구히 1씩 증가시킨다 | on_status_end | 그로우쉬프트 해제 | ∅ | self | modify_stats | 유지비+1; AP/DP/HP+1 | permanent | medium | ∅
  - r4 | 자신의 종족과 소속을 아군 핸드 유닛1의 종족과 소속으로 영구히 변경 | activated | ∅ | ∅ | self | change_affiliation | 종족·소속=아군 핸드 유닛1 | permanent | medium | ∅

### X00175 | 세그와흐 | 유닛 | 카드 7장
- 효과문: ∅
- 능력_규칙설명: ★ 드래곤메모리 : 적 1 파괴시, 아군 핸드 슬롯 1에 상대 파괴 후 자신이 보유한 킬 수에 따라 지정된 카드 1을 생성한다.1~2킬 : 1레벨 용의심장.3킬 : 고대의소환술.4킬 : 용의약속.5킬 : 에인션트파워.6킬이상 : 붉은용의숨결.. / ★ 피어프레셔 : 방어시, 상대의 레벨이 자신레벨 절반(올림) 미만이고 상대의 덱포인트가 15이상이면 상대의 기술을 일반공격/일반방어기술로 변경한 후 공격을 받는다.(기술봉쇄보다 나중에 발동)..▶ 해당 유닛은 섀도우쉬프트(종족소속변경)을 가지고 있습니다. / ★ 섀도우쉬프트 : ○ - 자신의 종족과 소속을 아군 핸드 유닛1의 종족과 소속으로 영구히 변경
- 특수기술: 드래곤메모리/피어프레셔
- 현재 줄(검토 대상):
  - r1 | 상대 파괴 후 자신이 보유한 킬 수에 따라 지정된 카드 1을 생성한다 | on_kill | ∅ | ∅ | ally_hand_card_one | create_card | 킬수 1~2 용의심장; 3 고대의소환술; 4 용의약속; 5 에인션트파워; 6+ 붉은용의숨결 | instant | medium | ∅
  - r2 | 상대의 레벨이 자신레벨 절반(올림) 미만이고 상대의 덱포인트가 15이상이면 | on_defend | 상대 레벨<자신 레벨 절반 올림; 덱포인트>=15 | ∅ | enemy_field_unit_1 | replace_skill | 상대 기술을 일반공격/일반방어로 변경 | n_turns:1 | medium | ∅
  - r3 | 자신의 종족과 소속을 아군 핸드 유닛1의 종족과 소속으로 영구히 변경 | activated | ∅ | ∅ | self | change_affiliation | 종족·소속=아군 핸드 유닛1 | permanent | medium | ∅

### X00176 | 장준예 | 유닛 | 카드 7장
- 효과문: ∅
- 능력_규칙설명: ★ 진두지휘 :  AP 1이상 공격시, 자신을 제외한 아군 핸드와 필드 동일 소속 유닛 수 절반(올림)만큼 자신의 AP/HP를 증가시킨다..▶ 해당 유닛을 필드에 올리면 의기만천 상태가 바로 발동됩니다.▶ 의기만천 : 상태 해제시, 자신을 제외한 아군 필드 자신과 동일한 소속 유닛은 덱포인트가 40이상이면 AP/HP+2, 40미만이면 AP/HP+3 아군 필드 자신과 동일하지 않은 소속의 유닛은 덱포인트 40 이상이면 AP/HP+1, 40 미만이면 AP/HP+2
- 특수기술: 진두지휘
- 현재 줄(검토 대상):
  - r1 | 자신을 제외한 아군 핸드와 필드 동일 소속 유닛 수 절반(올림)만큼 자신의 AP/HP를 증가시킨다 | on_attack | AP1 이상 | ∅ | self | modify_stats | AP/HP+=동일 소속 유닛 수 절반 올림 | this_attack | medium | ∅
  - r2 | 의기만천 상태가 바로 발동됩니다 | on_summon | ∅ | ∅ | self | apply_status | 의기만천; 즉시 발동 | instant | medium | ∅
  - r3 | 자신을 제외한 아군 필드 자신과 동일한 소속 유닛은 덱포인트가 40이상이면 AP/HP+2 | on_status_end | 의기만천 해제; 동일 소속; 덱포인트>=40 | ∅ | all_allies | modify_stats | AP+2; HP+2 | n_turns:1 | medium | ∅
  - r4 | 40미만이면 AP/HP+3 | on_status_end | 의기만천 해제; 동일 소속; 덱포인트<40 | ∅ | all_allies | modify_stats | AP+3; HP+3 | n_turns:1 | medium | ∅
  - r5 | 동일하지 않은 소속의 유닛은 덱포인트 40 이상이면 AP/HP+1 | on_status_end | 의기만천 해제; 다른 소속; 덱포인트>=40 | ∅ | all_allies | modify_stats | AP+1; HP+1 | n_turns:1 | medium | ∅
  - r6 | 40 미만이면 AP/HP+2 | on_status_end | 의기만천 해제; 다른 소속; 덱포인트<40 | ∅ | all_allies | modify_stats | AP+2; HP+2 | n_turns:1 | medium | ∅

### X00177 | 해변의트네인 | 유닛 | 카드 7장
- 효과문: ∅
- 능력_규칙설명: ★ 레이트섬머 : 적 1 파괴시, 적 필드 다음 위치 유닛 1에게 중급열사상태를 2턴간 부여한다. (상태는 바로 발동하지 않음).. / ★ 홀리데이 : 자신 파괴시, 아군 핸드 3레벨이상인 유닛 중 최고레벨인 유닛 1의 레벨을 해당 유닛(원본)의 속성인 유소울 2레벨로 변경한다. (무속성은 NCS소울)..※ 레벨 변경은 영구 변경이 아니므로 필드 소환 후 다음턴 소울코스트시 돌아감..▶ 해당 유닛은 소환시 스타폴 상태가 발동됩니다.. / ☆ 스타폴 : 상태 해제시, 적 필드 슬롯 1에 스타폴 인첸트를 장착시킨다.▶ 스타폴(인첸트) : ⓝⓝ, 해당 슬롯 카드가 유닛이면 유지비 1 영구 증가, 해당 슬롯 카드가 마법이면 레벨 2 증가.
- 특수기술: 레이트섬머/홀리데이
- 현재 줄(검토 대상):
  - r1 | 적 필드 다음 위치 유닛 1에게 중급열사상태를 2턴간 부여한다 | on_kill | ∅ | ∅ | next_enemy_field_unit | apply_status | 중급열사 | n_turns:2 | medium | ∅
  - r2 | 아군 핸드 3레벨이상인 유닛 중 최고레벨인 유닛 1의 레벨을 | on_destroy | 아군 핸드 유닛 레벨>=3; 최고 레벨 | ∅ | ally_hand_unit_one | modify_level | 원본 속성 유소울 2레벨로 변경; 무속성 NCS | instant | medium | ∅
  - r3 | 소환시 스타폴 상태가 발동됩니다 | on_summon | ∅ | ∅ | self | apply_status | 스타폴; 즉시 발동 | instant | medium | ∅
  - r4 | 상태 해제시, 적 필드 슬롯 1에 스타폴 인첸트를 장착시킨다 | on_status_end | ∅ | ∅ | slot_card | equip_card | 스타폴 인첸트 장착 | instant | medium | ∅
  - r5 | 해당 슬롯 카드가 유닛이면 유지비 1 영구 증가 | on_status_start | 슬롯 카드=유닛 | ∅ | slot_unit | modify_upkeep | 유지비+1 | permanent | medium | ∅
  - r6 | 해당 슬롯 카드가 마법이면 레벨 2 증가 | on_status_start | 슬롯 카드=마법 | ∅ | slot_card | modify_level | LV+2 | permanent | medium | ∅

### X00178 | 듀라한제너럴 | 유닛 | 카드 7장
- 효과문: ∅
- 능력_규칙설명: ★ 전주곡 : 자신 파괴시, 자신을 파괴시킨 상대 유닛에게 유지비가 없으면 함께 파괴한다..▶ 해당 유닛은 로스트랜드 섀도우펌핑을 보유하고 있습니다.▶ 로스트랜드(섀도우펌핑) : ●+●●●, 아군 백필드의 [죽음의보루, 펜터론의방, 왕궁폐허, 숲의경계, 세알성당, 동트는사막, 공성기지] 수 절반(내림)만큼 자신의 HP를 증가시킨다(최대 2).
- 특수기술: 전주곡
- 현재 줄(검토 대상):
  - r1 | 자신을 파괴시킨 상대 유닛에게 유지비가 없으면 함께 파괴한다 | on_destroy | 파괴한 상대 유닛 유지비=0 | ∅ | last_enemy_field_unit | destroy | 상대 유닛 함께 파괴 | instant | medium | ∅
  - r2 | 아군 백필드의 [죽음의보루, 펜터론의방, 왕궁폐허, 숲의경계, 세알성당, 동트는사막, 공성기지] 수 절반(내림)만큼 자신의 HP를 증가시킨다(최대 2) | activated | ∅ | ∅ | self | modify_stats | HP+=해당 지형 수 절반 내림; 최대 2 | this_attack | medium | 섀도우펌핑

### X00179 | 스켈톤갬블러 | 유닛 | 카드 7장
- 효과문: ∅
- 능력_규칙설명: ▶ 해당 유닛은 무력화 섀도우스킬을 가지고 있습니다.▶ 무력화(섀도우스킬) : ○, 자신에게 기술봉쇄/씰브레이커를 부여한다. / ★ 기술봉쇄 : AP 1 이상으로 공격시 상대의 특수기술이 일반기술로 바뀐다. / ★ 씰브레이커 : 자신 파괴시, 적 필드 슬롯의 인첸트1 파괴.
- 특수기술: 기술봉쇄/씰브레이커
- 현재 줄(검토 대상):
  - r1 | 자신에게 기술봉쇄/씰브레이커를 부여한다 | activated | ∅ | ∅ | self | grant_skill | 기술봉쇄/씰브레이커 | n_turns:1 | medium | 기간정리1210:Q1
  - r2 | 상대의 특수기술이 일반기술로 바뀐다 | on_attack | AP 1 이상 | ∅ | enemy_field_unit_1 | replace_skill | 특수기술을 일반기술로 변경 | n_turns:1 | high | ∅
  - r3 | 자신 파괴시, 적 필드 슬롯의 인첸트1 파괴 | on_destroy | ∅ | ∅ | slot_enchant | destroy | 적 필드 슬롯 인첸트1 파괴 | instant | medium | ∅

### X00180 | 바론세메트 | 유닛 | 카드 7장
- 효과문: ∅
- 능력_규칙설명: 마일리지상점이동 / 거인제압 : AP 1 이상 공격시, 상대의 방체합이 상대의 레벨 +5 이상이면 AP,DP=0, HP=1로 변경한다. / 스킬커넥션 : 자신 파괴시, 자신을 제외한 아군 필드 랜드커넥션 방어기술을 보유한 유닛 1의 방어기술을 삭제한 후 자신의 상태를 모두 제거하고 아군 필드 맨 뒤에 행동가능으로 재생성하고 아군 핸드 카드 수만큼 AP/HP를 증가시킨다. / ▶ 해당 유닛은 랜드커넥트 상태가 바로 부여되며 해제됩니다. / ▶ 랜드커넥트 상태 : 상태 해제시, 아군 필드 자신을 제외한 방어기술이 없는 유닛 전체에게 랜드커넥션 방어기술을 영구히 추가 부여한다. / ★ 랜드커넥션 : 방어시, 아군 백필드 지형의 1/5(내림)만큼 데미지 수치가 감소하고, 자신 파괴시 자신의 덱포인트가 30이상 70미만이면 아군 백필드 LP=0 지형 1을 파괴한 후 자신을 아군 필드 맨 뒤에 행동불능으로 재생성한다.
- 특수기술: 거인제압/스킬커넥션
- 현재 줄(검토 대상):
  - r1 | 상대의 방체합이 상대의 레벨 +5 이상이면 | on_attack | AP1 이상; 상대 DP+HP>=상대 레벨+5 | ∅ | enemy_field_unit_1 | set_stats | AP=0; DP=0; HP=1 | n_turns:1 | medium | ∅
  - r2 | 자신을 제외한 아군 필드 랜드커넥션 방어기술을 보유한 유닛 1의 방어기술을 삭제한 후 | on_destroy | 랜드커넥션 방어기술 보유 아군 유닛 존재 | ∅ | ally_field_unit_1 | remove_ability | 방어기술 삭제 | instant | medium | ∅
  - r3 | 자신의 상태를 모두 제거하고 | on_destroy | ∅ | ∅ | self | remove_status | 자신의 모든 상태 제거 | instant | medium | ∅
  - r4 | 아군 필드 맨 뒤에 행동가능으로 재생성 | on_destroy | ∅ | ∅ | last_ally_field_unit | summon_rule | 자신 재생성; 행동가능; 맨 뒤 | instant | medium | ∅
  - r5 | 아군 핸드 카드 수만큼 AP/HP를 증가시킨다 | on_destroy | ∅ | ∅ | self | modify_stats | AP/HP+=아군 핸드 카드 수 | permanent | medium | ∅
  - r6 | 랜드커넥트 상태가 바로 부여되며 해제됩니다 | on_summon | ∅ | ∅ | self | apply_status | 랜드커넥트; 즉시 해제 | instant | medium | ∅
  - r7 | 방어기술이 없는 유닛 전체에게 랜드커넥션 방어기술을 영구히 추가 부여한다 | on_status_end | 랜드커넥트 해제 | ∅ | all_allies | grant_skill | 랜드커넥션 방어기술 | permanent | medium | ∅
  - r8 | 아군 백필드 지형의 1/5(내림)만큼 데미지 수치가 감소 | on_defend | ∅ | ∅ | self | reduce_damage_taken | 피해감소=아군 백필드 지형 수/5 내림 | this_attack | medium | ∅
  - r9 | 자신의 덱포인트가 30이상 70미만이면 | on_destroy | 자신 덱포인트 30~69 | ∅ | ally_backfield_terrain | destroy | 아군 백필드 LP=0 지형1 파괴 | instant | medium | ∅
  - r10 | 자신을 아군 필드 맨 뒤에 행동불능으로 재생성한다 | on_destroy | 덱포인트 30~69 | ∅ | last_ally_field_unit | summon_rule | 자신 행동불능 재생성; 맨 뒤 | instant | medium | ∅

### X00181 | 듀라한듀크 | 유닛 | 카드 7장
- 효과문: ∅
- 능력_규칙설명: ★ 소울이용 : AP 1 이상 공격시, 자신의 무소울 수 만큼 추가데미지를 준 후 상대가 파괴되면 자신의 무소울 1을 자신 속성의 유소울 1로 교체한다.. / ★ 죄의무게 : 자신 파괴시, 적 필드 유닛 전체에게 하급중독상태를 2턴간 부여한다. / ★ 하급중독상태 : AP-1, DP-1, HP-1
- 특수기술: 소울이용/죄의무게
- 현재 줄(검토 대상):
  - r1 | 자신의 무소울 수 만큼 추가데미지를 준 후 | on_attack | AP1 이상 | ∅ | enemy_field_unit_1 | add_bonus_damage | 무소울 수만큼 추가데미지 | this_attack | medium | ∅
  - r2 | 상대가 파괴되면 자신의 무소울 1을 자신 속성의 유소울 1로 교체한다 | on_kill | 상대 유닛 파괴 | ∅ | self | convert_soul | 무소울1을 속성 유소울1로 교체 | instant | medium | 기간정리1210:R1
  - r3 | 적 필드 유닛 전체에게 하급중독상태를 2턴간 부여한다 | on_destroy | ∅ | ∅ | all_enemies | apply_status | 하급중독 | n_turns:2 | high | ∅
  - r4 | AP-1, DP-1, HP-1 | on_status_start | 하급중독 상태 | ∅ | enemy_field_unit_1 | modify_stats | AP-1; DP-1; HP-1 | n_turns:2 | medium | ∅

### X00182 | 침식의기사 | 유닛 | 카드 7장
- 효과문: ∅
- 능력_규칙설명: ▶ 해당 유닛은 섀도우쉬프트(능력변경)과 섀도우오라(동종화)를 가지고 있습니다.▶ 섀도우쉬프트(능력변경) : ● - 자신의 능력을 아군 핸드 유닛 1의 능력과 동일하게 변경한다.▶ 섀도우펌핑(동종화) : ○○○ - 아군 핸드 유닛 1의 능력에 따라 자신에게 지정된 상태 중 하나를 부여한다. 마법 : 마법 오오라 상태 - 아군 필드 마법 능력 유닛 수만큼 공체 증가(자신포함).장비 : 장비 오오라 상태 - 아군 필드 장비 능력 유닛 수만큼 공체 증가(자신포함).야수 : 야수 오오라 상태 - 아군 필드 야수 능력 유닛 수만큼 공체 증가(자신포함).만능 : 중급 강화 상태(+2 / +1 / +2)
- 특수기술: 일반공격
- 현재 줄(검토 대상):
  - r1 | 자신의 능력을 아군 핸드 유닛 1의 능력과 동일하게 변경한다 | activated | ∅ | ∅ | self | replace_skill | 아군 핸드 유닛1 능력으로 변경 | n_turns:1 | medium | 기간정리1210:Q1
  - r2 | 아군 핸드 유닛 1의 능력에 따라 자신에게 지정된 상태 중 하나를 부여한다 | activated | ∅ | ∅ | self | apply_status | 핸드 유닛 능력별 마법/장비/야수 오오라 또는 중급강화 | while_on_field | medium | ∅
  - r3 | 마법 오오라 상태 - 아군 필드 마법 능력 유닛 수만큼 공체 증가(자신포함) | on_status_start | 마법 능력 오오라 상태 | ∅ | self | modify_stats | AP/HP+=해당 능력 유닛 수 | while_on_field | medium | ∅
  - r4 | 장비 오오라 상태 - 아군 필드 장비 능력 유닛 수만큼 공체 증가(자신포함) | on_status_start | 장비 능력 오오라 상태 | ∅ | self | modify_stats | AP/HP+=해당 능력 유닛 수 | while_on_field | medium | ∅
  - r5 | 야수 오오라 상태 - 아군 필드 야수 능력 유닛 수만큼 공체 증가(자신포함) | on_status_start | 야수 능력 오오라 상태 | ∅ | self | modify_stats | AP/HP+=해당 능력 유닛 수 | while_on_field | medium | ∅
  - r6 | 만능 : 중급 강화 상태(+2 / +1 / +2) | on_status_start | 아군 핸드 유닛1 능력=만능 | ∅ | self | apply_status | 중급 강화(+2/+1/+2) | n_turns:1 | medium | ∅
