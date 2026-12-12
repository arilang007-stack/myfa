# REVIEW_096 — 효과 38개 재검수 (X06183 ~ X06232, 종류: 마법)

이 작업은 **이미 만들어진 효과 표를 원문과 다시 대조해 틀린 곳을 찾는 일**이다. 새로 분류하는 일이 아니다. 이전 맥락은 없다고 생각하고 아래 순서를 **번호대로** 따른다.

## 순서
1. **`data/effects/review/REVIEW_RULES.md`를 끝까지 읽는다.** 판정 기준·오류 유형·출력 형식이 거기 있다. (읽지 않고 시작하면 결과를 쓸 수 없다.)
2. **`data/effects/orders/LITE_RULES.md`를 끝까지 읽는다.** 허용 값(trigger/target/operation/duration)과 확정 규칙이 거기 있다.
3. 이 파일 아래의 ID 블록을 **위에서부터 하나씩** 읽는다. 블록마다 REVIEW_RULES 3장의 순서(원문 조각 나누기 → 조각마다 대응 줄 찾기 → 줄 점검 → 판정)를 **실제로 수행**한다. 코드·키워드 검색으로 자동 판정하지 않는다.
4. ID마다 판정 한 줄을 `data/effects/review/results/REVIEW_096_verdict.csv`에 쓴다 (OK / FIX / ASK).
5. FIX인 ID는 **그 ID의 줄 전체를 고친 버전**으로 `data/effects/review/results/REVIEW_096_fixrows.csv`에 쓴다 (12열 표준 형식, REVIEW_RULES 6장).
6. 제출 전에 REVIEW_RULES 8장의 자체 점검을 한다.
7. `data/effects/PROGRESS.md` 맨 아래에 한 줄 추가하고, 작업 브랜치 `chatgpt-workspace`에만 저장한다(`main`은 읽기 전용). 그다음 **멈추고** 보고한다. 다음 주문서는 사용자가 지시할 때만 시작한다.

- 결과 파일 1: `data/effects/review/results/REVIEW_096_verdict.csv`
- 결과 파일 2: `data/effects/review/results/REVIEW_096_fixrows.csv` (FIX가 하나도 없으면 헤더만 있는 파일)
- 보고 형식(한 줄): `REVIEW_096 완료. ID 38/38, OK a / FIX b / ASK c, 불확실: X0….`
- 이 파일에 있는 ID만 다룬다. 다른 ID·다른 파일의 내용을 가져와 섞지 않는다.

## 줄 표기법
현재 줄은 `r번호 | source_span | trigger | condition | cost | target | operation | value | duration | confidence | note` 순서다. `∅`는 빈칸이다. 원문의 `/`는 카드 위 줄바꿈 자리이므로 문장을 이어서 읽는다.

---

### X06183 | 몽환의거울 | 마법 | 카드 1장
- 효과문: 아군 필드 유닛1이 도플갱어면 아 / 군 소각장 유닛1을 아군필드 맨뒤 / 행동불능 이동후 아군 백필드 "켈 / 타인의성"1을 "어둠의균열" 교체. / 아군 필드 유닛1 도플갱어 아니면 / 아군 필드 유닛1 AP/HP를 자신유 / 지비 +1만큼 영구 증가후 아군 필 / 드 유닛1 랜덤한 도플갱어 교체..
- 능력_규칙설명: by - cktwkstptxm / ▶ 백필드에 켈타인의성이 없으면 이동 발동 안함. / ▶ 랜덤한 도플갱어는 6개 유닛 중 랜덤으로 소환. / ▶ 마법을 통하여 공체가 영구히 증가한 유닛은 랜덤한 도플갱어로 교체되기 때문에 소각장으로 이동하게 됩니다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 아군 소각장 유닛1을 아군 필드 맨뒤 행동불능 이동 | activated | 아군 필드 유닛1이 도플갱어 | ∅ | last_ally_field_unit | move_card | 아군 소각장 유닛1→아군 필드 맨 뒤; 행동불능 | instant | high | ∅
  - r2 | 아군 백필드 "켈 / 타인의성"1을 "어둠의균열" 교체. / 아군 | activated | 아군 필드 유닛1이 도플갱어; 켈타인의성 존재 | ∅ | ally_backfield_terrain | transform_card | 어둠의균열 | instant | high | ∅
  - r3 | 1을 "어둠의균열" 교체. / 아군 필드 유닛1 도플갱어 아니면 / 아군 필드 유닛1 AP | activated | 아군 필드 유닛1이 도플갱어가 아님 | ∅ | ally_field_unit_1 | modify_stats | AP/HP 증가량=자신 유지비+1 | permanent | medium | 유지비 산식
  - r4 | 1을 "어둠의균열" 교체. / 아군 필드 유닛1 도플갱어 아니면 / 아군 필드 | activated | 아군 필드 유닛1이 도플갱어가 아님 | ∅ | ally_field_unit_1 | transform_card | 랜덤 도플갱어 6종 중 1 | instant | medium | 랜덤 교체

### X06184 | 살인자의미소 | 마법 | 카드 1장
- 효과문: 아군 적군 필드 유닛 중 킬 수가 / 없는 유닛의 킬 수를 1 증가시킨 / 후 아군 필드 불속성 유닛1과 적 / 필드 유닛 전체의 킬 수 합만큼 / 적 필드 유닛1에게 HP 데미지.
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 아군 적군 필드 유닛 중 킬 수가 / 없는 유닛의 킬 수를 1 | activated | 킬 수=0 | ∅ | all_allies | other | kill+1 | instant | low | 킬 수 증가 operation 없음
  - r2 | 필드 유닛1에게 | activated | 킬 수=0 | ∅ | all_enemies | other | kill+1 | instant | low | 킬 수 증가 operation 없음
  - r3 | 적 필드 유닛1에게 HP 데미지 | activated | ∅ | ∅ | enemy_field_unit_1 | deal_damage | HP 데미지=아군 필드 불속성 유닛1 킬 수+적 필드 유닛 전체 킬 수 합 | instant | medium | 킬 수 합

### X06185 | 리콜크래쉬 | 마법 | 카드 1장
- 효과문: 아군 핸드의 "타운포탈" 또는 "리 / 콜" 카드 1을 "표휴"카드로 교체 / 하거나, 아군 소각장 "타운포탈" / 또는 "리콜" 카드 2를 소각한 후 / 적필드 유닛 1, 2의 무소울을 1감 / 소 시켜 적 덱으로 이동시킨다.
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 콜" 카드 1을 "표휴"카드로 교체 / 하거나, 아군 소각장 "타운포탈" / 또는 "리콜 | activated | 아군 핸드 타운포탈 또는 리콜 존재 | ∅ | ally_hand_card_one | transform_card | 표휴 | instant | medium | 카드명 불명확
  - r2 | 1을 "표휴"카드로 교체 / 하거나, 아군 소각장 "타운포탈" / 또는 "리콜 | activated | 아군 소각장에 해당 카드 2장 존재 | ∅ | ally_discard_pile | destroy | 타운포탈 또는 리콜 2 | instant | medium | ∅
  - r3 | 후 / 적필드 유닛 1 | activated | 아군 소각장 타운포탈/리콜 2장 삭제 branch | ∅ | enemy_field_unit_1 | move_card | 무소울-1 후 적 덱으로 이동 | instant | medium | 자원 감소 및 이동
  - r4 | 1, 2의 | activated | 아군 소각장 타운포탈/리콜 2장 삭제 branch | ∅ | enemy_field_unit_2 | move_card | 무소울-1 후 적 덱으로 이동 | instant | medium | ∅

### X06186 | 위험한유혹 | 마법 | 카드 1장
- 효과문: 아군 백필드 숲속성 지형1의 생성 / 무소울을 0으로 변경하고, 변경된 / 수치만큼 아군 필드 유닛 전체의 / AP/HP를 영구히 증가시킨다. / ※ 발동후 아군 핸드/필드 유닛이 / 모두 플랜트면 아군 필드 행동가 / 능한 플랜트 유닛 1을 뿌리침투 / 로 변경한다. By - 카르고
- 능력_규칙설명: ※ 아군필드에 플랜트 유닛이 없으면 발동하지 않습니다. / ★ 뿌리침투 : 아군지형 1과 적군지형 1을 서로 파괴한다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 아군 백필드 숲속성 지형1의 생성 / 무소울을 0으로 변경하고, 변경된 / 수치만큼 아군 필드 | activated | ∅ | ∅ | ally_backfield_terrain | generate_soul | 생성 무소울=0 | instant | high | ∅
  - r2 | 아군 필드 유닛 전체의 / AP/HP를 영구히 증가시킨다. / ※ 발동후 아군 핸드/필드 | activated | ∅ | ∅ | all_allies | modify_stats | AP/HP 영구 증가량=감소한 생성 무소울 수치 | permanent | medium | 변경 수치
  - r3 | 아군 핸드/필드 유닛이 / 모두 플랜트면 아군 필드 | activated | 아군 핸드/필드 유닛이 모두 플랜트; 아군 필드 행동가능 플랜트 유닛 1 이상 | ∅ | ally_field_unit_1 | transform_card | 뿌리침투 | instant | high | ∅

### X06187 | 짖궂은운명 | 마법 | 카드 1장
- 효과문: 아군 핸드/필드 3레벨이하 금속속 / 성 유닛1을 각각 "메탈프릭S"로 / 교체하고,해당 유닛이 "메탈프릭 / S"면 "무도회가면"을 장착시킨다. / ※ 발동시 아군 핸드 카드수와 적 / 핸드 카드수가 동일한 경우 "지옥 / 은둔명"의 시점을 공격으로 변경 / 하여 아군 덱 맨 위에 재생성한다
- 능력_규칙설명: ★ 메탈프릭S : ●○○, 치명공격 ▲1xC3 / 1 / 6+C2. / ★ 무도회가면 : ●●○, +2 / 0 / +2, +10%
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 아군 핸드/필드 3레벨이하 금속속 / 성 유닛1을 각각 | activated | 대상 금속속성 유닛 레벨≤3 | ∅ | other | transform_card | 메탈프릭S | instant | medium | 핸드/필드 전체 대상
  - r2 | 해당 유닛이 "메탈프릭S"면 "무도회가면"을 장착시킨다 | activated | 교체 대상이 메탈프릭S | ∅ | equipped_unit | equip_card | 무도회가면 | while_equipped | high | ∅
  - r3 | 시점을 공격으로 변경 / 하여 아군 덱 맨 위에 | activated | 아군 핸드 카드 수=적 핸드 카드 수 | ∅ | game | create_card | 지옥은둔명; 발동시점=공격 | instant | medium | 덱 맨 위; 타이밍 변경
  - r4 | 6+C2. / ★ 무도회가면 : ●●○, +2 / 0 / +2, +10 | activated | 해당 유닛이 메탈프릭S | ∅ | equipped_unit | modify_stats | AP+2, DP=0, HP+2; +10% | while_equipped | medium | 아이템 수치

### X06188 | 비열한습격 | 마법 | 카드 1장
- 효과문: 아군 필드 맨 뒤 놀종족 유닛 1의 / 코인 수만큼 적 필드 유닛 1, 2의 / AP/HP를 감소시키고 아군 필드 / 맨 뒤 놀종족 유닛 1의 AP/HP와 / 코인수치를 영구히 1 증가시킨다.
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 적 필드 유닛 1, 2의 / AP/HP를 감소시키고 아군 필드 | activated | ∅ | ∅ | enemy_field_unit_1 | modify_stats | AP/HP 감소량=아군 필드 맨뒤 놀 종족 유닛1 코인 수 | n_turns:1 | medium | 대상별 코인수
  - r2 | 적 필드 유닛 1, 2의 / AP | activated | ∅ | ∅ | enemy_field_unit_2 | modify_stats | AP/HP 감소량=아군 필드 맨뒤 놀 종족 유닛1 코인 수 | n_turns:1 | medium | ∅
  - r3 | 1 증가시킨다 | activated | ∅ | ∅ | last_ally_field_unit | modify_stats | AP+1, HP+1 | permanent | high | ∅
  - r4 | 코인 수만큼 적 필드 유닛 1 | activated | ∅ | ∅ | last_ally_field_unit | modify_coin | coin=+1 | permanent | medium | ∅

### X06197 | 위험한결심 | 마법 | 카드 1장
- 효과문: 8 - 아군 필드 암흑속성 유닛수가 / 레벨인 적 필드 유닛1은 소멸된다. / ※ 발동시 아군필드 모두 클레제 / 스츄악 소속이면 레벨 수치가 해 / 당수치 이하인 적필드 유닛중 2레 / 벨이상유닛 1을 소멸시키고 아군 / 필드 유닛 1을 소멸 유닛으로 교 / 체, 클레제스츄악 소속 영구 변경
- 능력_규칙설명: ▶ 기본효과는 아군 필드 유닛 없어도 발동, 발동시 효과는 아군 필드 유닛 1이상 필요
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 8 - 아군 필드 암흑속성 유닛수가 레벨인 적 필드 유닛1은 소멸된다 | activated | 적 필드 유닛1 레벨=8-아군 필드 암흑속성 유닛 수 | ∅ | enemy_field_unit_1 | destroy | 적 필드 유닛1 | instant | high | ∅
  - r2 | 레벨 수치가 해당 수치 이하인 적필드 유닛중 2레벨이상 유닛1을 소멸시키고 | activated | 적 필드 유닛1 레벨=8-아군 필드 암흑속성 유닛 수 | ∅ | enemy_field_unit_1 | destroy | 적 필드 유닛1 | instant | medium | ∅
  - r3 | - 아군 필드 암흑속성 유닛수가 / 레벨인 적 필드 | activated | 아군 필드 유닛 모두 클레제스츄악; 앞선 조건 성공 | ∅ | ally_field_unit_1 | transform_card | 소멸된 적 필드 유닛 | instant | medium | ∅
  - r4 | 클레제스츄악 소속 영구 변경 | activated | 아군 필드 유닛 모두 클레제스츄악; 앞선 조건 성공 | ∅ | ally_field_unit_1 | change_affiliation | 클레제스츄악 | permanent | high | ∅

### X06198 | 화염속탈주 | 마법 | 카드 1장
- 효과문: 아군 필드 불속성 유닛1의 AP의 / 십의자리수 +1만큼의 적 필드 유 / 닛에게(최대3) AP의 일의자리수 / 만큼 각각 HP 데미지를 준다. / ※ 발동후 아군 필드 불속성 유닛 / 1이 루나틱 소속이면 해당 유닛에 / 게 광폭화 상태를 2턴간 부여.
- 능력_규칙설명: ★ 광폭화 : 상태가 부여된 유닛은 자신의 kill+2로 AP와 HP가 증가. / ▶ 킬수가 0이어도 +효과를 부여받습니다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +1만큼의 적 필드 | activated | ∅ | ∅ | all_enemies | deal_damage | HP 데미지=아군 필드 불속성 유닛1 AP의 일의자리; 대상 수=AP 십의자리+1; 최대3 | instant | medium | AP 자릿수 산식
  - r2 | 아군 필드 불속성 유닛1의 AP의 / 십의자리수 | activated | 발동후 아군 필드 불속성 유닛1이 루나틱 소속 | ∅ | ally_field_unit_1 | apply_status | 광폭화 | n_turns:2 | high | ∅

### X06200 | 신사의약속 | 마법 | 카드 1장
- 효과문: 아군 핸드와 필드에 위치한 유닛 / 중 자신의 이름수와 레벨이 일치 / 하는 유닛 수만큼의 적 필드 유닛 / AP/HP를 절반(내림)으로 변경. / ※ 발동시 아군 소각장에 "의기투 / 합" 있으면 아군 핸드 유닛1 레벨 / 을 이름수와 동일하게 영구 변경.
- 능력_규칙설명: ▶ 변경된 레벨은 유소울로만 이루어져 있음
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 적 필드 유닛 AP/HP를 절반(내림)으로 변경 | activated | 대상 수=아군 핸드/필드 유닛 중 자신의 이름수=레벨인 유닛 수 | ∅ | all_enemies | set_stats | AP/HP=각 기존 수치÷2 내림 | instant | medium | 대상 수
  - r2 | 아군 핸드 유닛1 레벨을 이름수와 동일하게 영구 변경 | activated | 아군 소각장에 의기투합 존재 | ∅ | ally_hand_unit_one | modify_level | 레벨=이름수 | permanent | high | ∅

### X06201 | 메가캐논 | 마법 | 카드 1장
- 효과문: 아군 필드 유닛 1,2,3에게 하급강 / 화 상태를 3턴간 부여하고 대상인 / 유닛에게 이미 강화 상태가 부여 / 되어 있으면 상위인 강화 상태를 / 3턴간 부여한다. / ※ 발동시 대상이 모두 휴먼이면 / 하급스트렝스 상태도 3턴 부여.
- 능력_규칙설명: ▶ 하급강화상태가 부여되어 있으면 중급강화상태를 3턴간 부여. / ▶ 중급강화상태가 부여되어 있으면 상급강화상태를 3턴간 부여. / ▶ 상급강화상태가 부여되어 있으면 상급강화상태의 유지턴을 2턴 증가. / ★ 하급강화 상태 : AP+2 / ★ 중급강화 상태 : AP/HP+2 DP+1 / ★ 상급강화 상태 : AP/DP/HP+1, 코인+1, 코인확률+10% / ★ 하급 스트랭스 상태 : AP +1, HP +1
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 아군 필드 유닛 1,2,3에게 하급강 / 화 | activated | ∅ | ∅ | ally_field_unit_1 | apply_status | 하급강화 | n_turns:3 | high | ∅
  - r2 | 이미 강화 상태가 부여 / 되어 있으면 | activated | 대상 유닛에게 이미 강화상태 존재 | ∅ | ally_field_unit_1 | apply_status | 기존 하급→중급, 중급→상급, 상급→상급 | n_turns:3 | medium | 상태 단계별 분기
  - r3 | 있으면 상급강화상태의 유지턴을 2턴 증가. / ★ 하급강화 상태 | activated | 대상 유닛이 이미 상급강화 상태 | ∅ | ally_field_unit_1 | modify_enchant_duration | 상급강화 지속턴+2 | instant | medium | ∅
  - r4 | 하급스트렝스 상태도 3턴 부여 | activated | 발동시 대상 유닛 전체가 휴먼 종족 | ∅ | ally_field_unit_1 | apply_status | 하급스트랭스 | n_turns:3 | medium | ∅
  - r5 | 화 상태를 | activated | ∅ | ∅ | ally_field_unit_2 | apply_status | 하급강화 | n_turns:3 | high | ∅
  - r6 | 3턴 부여 | activated | 대상 유닛에게 이미 강화상태 존재 | ∅ | ally_field_unit_2 | apply_status | 기존 하급→중급, 중급→상급, 상급→상급 | n_turns:3 | medium | 상태 단계별 분기
  - r7 | 있으면 상위인 | activated | 대상 유닛이 이미 상급강화 상태 | ∅ | ally_field_unit_2 | modify_enchant_duration | 상급강화 지속턴+2 | instant | medium | ∅
  - r8 | 상태도 3턴 | activated | 발동시 대상 유닛 전체가 휴먼 종족 | ∅ | ally_field_unit_2 | apply_status | 하급스트랭스 | n_turns:3 | medium | ∅
  - r9 | 화 상태를 3턴간 | activated | ∅ | ∅ | ally_field_unit_3 | apply_status | 하급강화 | n_turns:3 | high | ∅
  - r10 | 상태도 3턴 부여 | activated | 대상 유닛에게 이미 강화상태 존재 | ∅ | ally_field_unit_3 | apply_status | 기존 하급→중급, 중급→상급, 상급→상급 | n_turns:3 | medium | 상태 단계별 분기
  - r11 | 있으면 상위인 강화 | activated | 대상 유닛이 이미 상급강화 상태 | ∅ | ally_field_unit_3 | modify_enchant_duration | 상급강화 지속턴+2 | instant | medium | ∅
  - r12 | 하급스트렝스 상태도 | activated | 발동시 대상 유닛 전체가 휴먼 종족 | ∅ | ally_field_unit_3 | apply_status | 하급스트랭스 | n_turns:3 | medium | ∅

### X06202 | 놀라운진실 | 마법 | 카드 1장
- 효과문: 적 핸드에 위치한 지형을 제외한 / 카드 1을 "가려진하늘"로 교체한 / 후 적 필드 유닛 1,2,3에게 아군 / 적군 핸드에 위치한 지형수 합만 / 큼 각각 HP 데미지를 주고 아군 / 핸드에 위치한 지형 카드 1을 "이 / 오레인"으로 교체한다.
- 능력_규칙설명: ★ 이오레인 : ●○, 방어이용 1xC4 / 0 / 3+3C1
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 적 핸드에 위치한 지형을 제외한 / 카드 1을 "가려진하늘"로 교체한 | activated | ∅ | ∅ | enemy_hand_card_one | transform_card | 가려진하늘 | instant | high | ∅
  - r2 | 교체한 / 후 적 필드 | activated | ∅ | ∅ | enemy_field_unit_1 | deal_damage | HP 데미지=아군·적군 핸드 지형 수 합 | instant | medium | 지형 수
  - r3 | 필드 유닛 | activated | ∅ | ∅ | enemy_field_unit_2 | deal_damage | HP 데미지=아군·적군 핸드 지형 수 합 | instant | medium | ∅
  - r4 | 필드 유닛 1 | activated | ∅ | ∅ | enemy_field_unit_3 | deal_damage | HP 데미지=아군·적군 핸드 지형 수 합 | instant | medium | ∅
  - r5 | 아군 / 핸드에 위치한 지형 | activated | ∅ | ∅ | ally_hand_card_one | transform_card | 이오레인 | instant | high | ∅

### X06203 | 고양이도주 | 마법 | 카드 1장
- 효과문: AP 또는 HP 수치가 하나라도 7 / 인 아군 필드 빛속성 유닛 수만큼 / 의 적 필드 유닛을 최대 2까지 무 / 속성 "샤먼캣"으로 교체하고 아군 / 필드유닛 전체의 AP/HP를 교체 / 된 유닛 수만큼 증가시킨다.
- 능력_규칙설명: ★ 샤먼캣 : ●, 연합공격 2+C1 / 0 / 2.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 인 아군 필드 빛속성 유닛 수만큼 / 의 적 필드 유닛을 최대 2까지 | activated | ∅ | ∅ | all_enemies | transform_card | 샤먼캣; 무속성; 대상 수=AP 또는 HP가 7인 아군 필드 빛속성 유닛 수; 최대2 | instant | medium | 대상 수
  - r2 | 아군 필드 빛속성 유닛 수만큼 / 의 적 필드 | activated | ∅ | ∅ | all_allies | modify_stats | AP/HP 증가량=교체된 적 유닛 수 | n_turns:1 | medium | 교체 수

### X06204 | 스피릿애로우 | 마법 | 카드 1장
- 효과문: 아바타 또는 스피릿 종족인 아군 / 필드 유닛의 속성 종류 수만큼 아 / 군 필드 아바타 또는 스피릿 종족 / 인 유닛의 AP/HP를 증가시킨후 / 대상 유닛의 레벨합 이하인 적 필 / 드 유닛 중 최고레벨인 유닛1에게 / 일루젼디펜스 기술을 부여한다.
- 능력_규칙설명: ★ 일루젼디펜스 : 방어시, 해당 기술보유 유닛은 게임에서 삭제됩니다
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 아군 / 필드 유닛의 속성 종류 수만큼 아 / 군 필드 아바타 또는 스피릿 | activated | ∅ | ∅ | all_allies | modify_stats | AP/HP 증가량=아군 필드 아바타/스피릿 종족 유닛의 속성 종류 수 | n_turns:1 | medium | 속성 종류 수
  - r2 | 중 최고레벨인 유닛1에게 / 일루젼디펜스 | activated | 대상 적 유닛 레벨≤아군 아바타/스피릿 대상 유닛 레벨 합; 최고레벨 선택 | ∅ | enemy_field_unit_1 | grant_skill | 일루젼디펜스 | n_turns:1 | medium | 최고레벨 대상

### X06205 | 퓨전익스트림 | 마법 | 카드 1장
- 효과문: 적 필드에 위치한 2레벨이하 유닛 / 1을 "장난의대가"로 교체한다. / ※ 발동후 아군 필드에 "드레스업 / 시온"과 "드레스업리온" 모두 존 / 재시 해당 유닛 중 맨뒤 유닛 1을 / 파괴한 후 아군 필드 맨 뒤에 "퓨 / 전익스트림" 1을 행동가능 소환.
- 능력_규칙설명: ★ 퓨전익스트림 : ●●●●○○○, 라이즈업 10-C1 / 3-C1 / 9-C1.▶ 아군 필드 빈 공간 1 이상 필요.▶ 적 필드에 2레벨이상 유닛이 없어도 발동후 효과는 발동함
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 적 필드에 위치한 2레벨이하 유닛 / 1을 "장난의대가"로 교체한다 | activated | 적 필드 유닛 레벨≤2 | ∅ | enemy_field_unit_1 | transform_card | 장난의대가 | instant | high | ∅
  - r2 | 파괴한 후 아군 필드 | activated | 아군 필드에 드레스업시온과 드레스업리온 모두 존재 | ∅ | last_ally_field_unit | destroy | 드레스업시온 또는 드레스업리온 중 맨뒤 유닛1 | instant | medium | 맨뒤 선택
  - r3 | 필드 맨 | activated | 아군 필드에 드레스업시온과 드레스업리온 모두 존재; 아군 필드 빈공간≥1 | ∅ | last_ally_field_unit | create_card | 퓨전익스트림 1; 행동가능 | instant | high | 맨 뒤

### X06207 | 저주 | 마법 | 카드 1장
- 효과문: 아군 필드 연합국 소속인 유닛 수 / ×2만큼 적 필드 유닛 전체의 AP / 와 HP를 감소시킨다. / ※ 발동후 아군 핸드 위치한 "인 / 조흡혈신"의 발동시점을 공방턴 / 으로 변경.
- 능력_규칙설명: ▶ 마법 효과가 발동하지 않아도 발동후 효과는 발동함
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 아군 필드 연합국 소속인 유닛 수 / ×2만큼 적 필드 유닛 전체의 AP | activated | ∅ | ∅ | all_enemies | modify_stats | AP/HP 감소량=아군 필드 연합국 유닛 수×2 | n_turns:1 | medium | 대상 수
  - r2 | 감소시킨다. / ※ 발동후 아군 핸드 | activated | 발동후; 아군 핸드 인조흡혈신 | ∅ | ally_hand_card_one | modify_game_turn | 발동시점=공방턴 | instant | high | ∅

### X06208 | 핫볼케이노 | 마법 | 카드 1장
- 효과문: 아군 필드에 연합국 소속 유닛 존 / 재하면 아군 소각장에 위치한 "메 / 테오", "파이어볼", "볼케이노"의 / 조건에 따라 적 필드 유닛 1,2,3 / 의 능력치를 각각 감소시킨다.
- 능력_규칙설명: ▶ 각 마법별 효과.메테오 : HP - 2.파이어볼 : DP - 2.볼케이노 : DP, HP - 1.※ 3개 마법 카드 모두 없다면 아군 필드 연합국 유닛 1, 2, 3의 AP+1, 킬 수 +1.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 메테오 : HP - 2.파이어볼 : DP - 2.볼케이노 : DP, HP - | activated | 아군 필드 연합국 소속 유닛 존재; 아군 소각장 메테오 존재 | ∅ | enemy_field_unit_1 | modify_stats | HP-2 | n_turns:1 | high | ∅
  - r2 | 2,3 | activated | 아군 필드 연합국 소속 유닛 존재; 아군 소각장 메테오 존재 | ∅ | enemy_field_unit_2 | modify_stats | HP-2 | n_turns:1 | high | ∅
  - r3 | 2,3 / 의 | activated | 아군 필드 연합국 소속 유닛 존재; 아군 소각장 메테오 존재 | ∅ | enemy_field_unit_3 | modify_stats | HP-2 | n_turns:1 | high | ∅
  - r4 | 2,3 / 의 능력치를 | activated | 아군 소각장 파이어볼 존재 | ∅ | enemy_field_unit_1 | modify_stats | DP-2 | n_turns:1 | high | ∅
  - r5 | 2,3 / 의 능력치를 각각 | activated | 아군 소각장 파이어볼 존재 | ∅ | enemy_field_unit_2 | modify_stats | DP-2 | n_turns:1 | high | ∅
  - r6 | 2,3 / 의 능력치를 각각 감소시킨다 | activated | 아군 소각장 파이어볼 존재 | ∅ | enemy_field_unit_3 | modify_stats | DP-2 | n_turns:1 | high | ∅
  - r7 | HP - 2.파이어볼 : DP - 2.볼케이노 : DP, HP - 1 | activated | 아군 소각장 볼케이노 존재 | ∅ | enemy_field_unit_1 | modify_stats | DP-1, HP-1 | n_turns:1 | high | ∅
  - r8 | 1,2 | activated | 아군 소각장 볼케이노 존재 | ∅ | enemy_field_unit_2 | modify_stats | DP-1, HP-1 | n_turns:1 | high | ∅
  - r9 | 1,2,3 | activated | 아군 소각장 볼케이노 존재 | ∅ | enemy_field_unit_3 | modify_stats | DP-1, HP-1 | n_turns:1 | high | ∅
  - r10 | 모두 없다면 아군 필드 연합국 유닛 1, 2, 3의 AP+1 | activated | 아군 소각장 메테오, 파이어볼, 볼케이노 모두 없음; 아군 필드 연합국 유닛 | ∅ | all_allies | modify_stats | AP+1 | n_turns:1 | medium | 대상 수
  - r11 | 1,2,3 / 의 | activated | 아군 소각장 메테오, 파이어볼, 볼케이노 모두 없음 | ∅ | all_allies | other | kill+1 | instant | low | 킬 수 증가 전용 operation 없음

### X06209 | 성도의축복 | 마법 | 카드 1장
- 효과문: 아군 필드 유닛 전체의 HP+3 후 / 대상 유닛이 크룩스교국 소속이면 / 추가로 대상 유닛의 AP+3. / ※ 발동시 아군 필드 유닛수가 1 / 이고 크룩스교국 소속이면, 해당 / 유닛에게 추가로 "탈렌티움" 장착
- 능력_규칙설명: ★ 탈렌티움 : +3 / 0 / +3
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 아군 필드 유닛 전체의 HP+3 후 / 대상 유닛이 크룩스교국 소속이면 | activated | ∅ | ∅ | all_allies | modify_stats | HP+3 | n_turns:1 | high | ∅
  - r2 | 소속이면, 해당 | activated | 대상 유닛 크룩스교국 소속 | ∅ | all_allies | modify_stats | AP+3 | n_turns:1 | high | ∅
  - r3 | 아군 필드 유닛 전체의 | activated | 아군 필드 유닛 수=1; 해당 유닛 크룩스교국 소속 | ∅ | ally_field_unit_1 | equip_card | 탈렌티움 | while_equipped | high | ∅
  - r4 | 탈렌티움 : +3 / 0 / +3 | activated | ∅ | ∅ | equipped_unit | modify_stats | AP+3, DP=0, HP+3 | while_equipped | medium | 아이템 수치

### X06210 | 백경러쉬 | 마법 | 카드 1장
- 효과문: 적 필드 1부터 HP 단계별 3데미지 / ※ 발동시 아군 핸드 1레벨 아닌 / "크레바스" 또는 "탈렌티움" 존재 / 하면 공격턴일때 해당 카드 1 영 / 구히 1레벨로 변경, 방어턴일때 / 해당 카드 1의 레벨을 영구히 2감 / 소시킨후 아군 필드 다음 위치에 / "백경러쉬" 1 행동가능 재생성.
- 능력_규칙설명: ▶ 유닛에게 장착된 탈렌티움 포함.▶ 재생성시 아군 필드 빈 공간 1 이상 필요
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 적 필드 1부터 HP 단계별 3데미지 / ※ 발동시 아군 | activated | ∅ | ∅ | all_enemies | deal_damage | HP 단계별 데미지 3 | instant | high | ∅
  - r2 | 단계별 3데미지 / ※ 발동시 아군 핸드 1레벨 아닌 / "크레바스" 또는 "탈렌티움 | activated | 발동후; 카드 레벨≠1; 공격턴 | ∅ | ally_hand_card_one | modify_level | 레벨=1 | permanent | medium | 카드가 장착된 탈렌티움 포함
  - r3 | 아군 필드 | activated | 발동후; 카드 레벨≠1; 방어턴 | ∅ | ally_hand_card_one | modify_level | 레벨-2 | permanent | medium | ∅
  - r4 | 레벨을 영구히 2감 / 소시킨후 아군 필드 다음 위치에 / "백경러쉬" 1 행동가능 재생성 | activated | 발동후; 아군 필드 빈공간≥1 | ∅ | next_ally_field_unit | create_card | 백경러쉬 1; 행동가능 | instant | high | 다음 위치

### X06211 | 능력의개방 | 마법 | 카드 1장
- 효과문: 탈렌티움을 장착한 아군 필드 연 / 합국 소속 유닛1의 AP만큼 적 필 / 드 유닛1부터 방체 단계별 데미지 / (최대10)를 주고, 아군 필드 연합 / 국 소속 유닛1에게 라이즈업 상태 / 를 2턴간 추가로 부여한다.
- 능력_규칙설명: ★ 라이즈업 : AP 1이상 공격시, 적군 행동 가능한 다음 유닛 1의 AP, HP는 2 감소하고, 아군 행동 가능한 다음 유닛 1의 AP, HP는 2 증가한다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 적 필드 유닛1부터 방체 단계별 데미지 | activated | ∅ | ∅ | all_enemies | deal_damage | 방체 단계별 데미지=탈렌티움 장착 아군 연합국 유닛1 AP; 최대10 | instant | medium | 대상 수/상한
  - r2 | 를 주고, 아군 필드 연합 / 국 소속 유닛1에게 라이즈업 상태 | activated | 아군 필드 연합국 유닛1이 탈렌티움 장착 | ∅ | ally_field_unit_1 | apply_status | 라이즈업 | n_turns:2 | high | ∅

### X06212 | 수호 | 마법 | 카드 1장
- 효과문: 적 필드에 마법 카드 존재시 적 / 필드 유닛 1, 2의 DP를 적 필드 / 마법 카드 수x4만큼 감소시킨다. / ※ 발동시, 아군 필드에 연합국 / 소속 유닛이 2 이상 존재하면, 적 / 필드 유닛 1,2,3으로 마법 대상을 / 1 증가시킨다.
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 적 / 필드 유닛 1, 2의 DP를 적 필드 | activated | 적 필드 마법 존재 | ∅ | enemy_field_unit_1 | modify_stats | DP 감소량=적 필드 마법 카드 수×4 | n_turns:1 | medium | ∅
  - r2 | 1 증가시킨다 | activated | 적 필드 마법 존재 | ∅ | enemy_field_unit_2 | modify_stats | DP 감소량=적 필드 마법 카드 수×4 | n_turns:1 | medium | ∅
  - r3 | 대상을 / 1 | activated | 적 필드 마법 존재; 아군 필드 연합국 유닛≥2 | ∅ | enemy_field_unit_3 | modify_stats | DP 감소량=적 필드 마법 카드 수×4 | n_turns:1 | medium | 대상 +1 분기

### X06213 | 블루에롯소 | 마법 | 카드 1장
- 효과문: 지형을 제외한 아군 핸드 카드 1 / 을 소각한 후 소각한 아군 카드와 / 이름 수가 동일한 적 필드 카드 1 / 을 함께 소멸시킨다. / ※ 발동시 아군 대상 핸드 카드가 / "강제귀환", "소드플랜터", "신성 / 연구회장", "클라리스" 중 하나면 / 아군 카드를 소각하지 않는다.
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 지형을 제외한 아군 핸드 | activated | 아군 핸드 대상 카드가 강제귀환, 소드플랜터, 신성연구회장, 클라리스 이외 | ∅ | ally_hand_card_one | discard_card | 지형 제외 카드1 | instant | medium | ∅
  - r2 | 수가 동일한 적 필드 | activated | 적 카드 이름 수=아군 핸드 카드1 이름 수 | ∅ | slot_card | destroy | 적 필드 카드1 | instant | medium | 이름 수 일치
  - r3 | 지형을 제외한 아군 핸드 카드 1 | activated | 아군 핸드 카드1이 강제귀환, 소드플랜터, 신성연구회장, 클라리스 중 하나 | ∅ | ally_hand_card_one | none | 소각 제외 | instant | high | 예외 카드

### X06214 | 섬광의방패 | 마법 | 카드 1장
- 효과문: 아군 필드 크룩스교국 소속인 유 / 닛 전체에게 하급 스트랭스 상태 / 를 2턴간 추가로 부여하고, 대상 / 유닛에게 탈렌티움각성 상태가 부 / 여되어 있으면 탈렌티움각성 상태 / 의 유지턴을 1턴으로 변경한다.
- 능력_규칙설명: ★ 하급 스트랭스 상태 : AP +1, HP +1.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 아군 필드 크룩스교국 소속인 유 / 닛 전체에게 하급 스트랭스 상태 | activated | 아군 필드 크룩스교국 유닛 | ∅ | all_allies | apply_status | 하급스트랭스 | n_turns:2 | high | ∅
  - r2 | 탈렌티움각성 상태가 부 / 여되어 있으면 탈렌티움각성 상태 / 의 유지턴을 1턴으로 | activated | 대상 유닛이 탈렌티움각성 상태 보유 | ∅ | all_allies | modify_enchant_duration | 탈렌티움각성 duration=1 | instant | medium | ∅

### X06215 | 세크리파이스 | 마법 | 카드 1장
- 효과문: 아군 핸드/필드 유닛이 모두 다크 / 로어 소속 유닛이면 아군 필드 유 / 닛 수 절반(내림)만큼 적 라이프 / 를 감소시키고, 아군 핸드 다크로 / 어 소속 유닛 수+2만큼 적군 필드 / 유닛 전체의 AP,DP를 각각 감소.
- 능력_규칙설명: ▶ 라이프는 1 이하로 감소되지 않습니다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 내림)만큼 적 라이프 | activated | 아군 핸드/필드 유닛이 모두 다크로어 | ∅ | opponent | modify_life | 라이프 감소량=아군 필드 유닛 수÷2 내림; 최소1 유지 | instant | medium | 라이프 하한
  - r2 | 적군 필드 / 유닛 전체의 AP,DP를 각각 감소 | activated | 아군 핸드/필드 유닛이 모두 다크로어 | ∅ | all_enemies | modify_stats | AP/DP 감소량=아군 핸드 다크로어 유닛 수+2 | n_turns:1 | medium | 핸드 유닛 수

### X06216 | 앨버트임팩트 | 마법 | 카드 1장
- 효과문: 아군 핸드와 필드에 위치한 "탈렌 / 티움"을 모두 소각한 후 소각 수 / 만큼의 적 필드 유닛에게 맨뒤부 / 터 "심장석"을 장착시킨다. / ※ 발동시 탈렌티움을 장착하고 / 있던 다크로어 소속 유닛은 자신 / 의 유지비 2를 영구히 자신속성의 / 유소울로 변경한 후 AP/HP+2.
- 능력_규칙설명: ★ 심장석 : 흡혈공격, =2 / ▼1 / =2
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 아군 핸드와 필드에 위치한 "탈렌 / 티움"을 모두 소각한 후 | activated | ∅ | ∅ | other | discard_card | 탈렌티움 전체 | instant | medium | 핸드·필드 혼합 대상
  - r2 | 적 필드 유닛에게 맨뒤부 / 터 "심장석 | activated | ∅ | ∅ | last_enemy_field_unit | equip_card | 심장석; 대상 수=소각한 탈렌티움 수 | while_equipped | medium | 맨뒤부터
  - r3 | 다크로어 소속 유닛은 자신 / 의 유지비 2를 영구히 자신속성의 / 유소울로 | activated | 발동时; 탈렌티움 장착 다크로어 유닛 | ∅ | all_allies | modify_upkeep | 유지비2→자신 속성 유소울 | permanent | medium | 유지비 변환
  - r4 | 자신속성의 / 유소울로 변경한 후 AP/HP+2 | activated | 탈렌티움 장착 다크로어 유닛 | ∅ | all_allies | modify_stats | AP+2, HP+2 | n_turns:1 | high | ∅
  - r5 | 심장석 : 흡혈공격 | activated | 심장석 장착 유닛 | ∅ | last_enemy_field_unit | grant_skill | 흡혈공격 | while_equipped | medium | 아이템 기술
  - r6 | ★ 심장석 : 흡혈공격, =2 / ▼1 / =2 | activated | 심장석 장착 유닛 | ∅ | last_enemy_field_unit | modify_stats | ap=2, dp=-1, hp=2 | while_equipped | medium | 아이템 수치

### X06218 | 교체마술 | 마법 | 카드 1장
- 효과문: 아군 필드 연합국 소속 유닛 1과 / 적 필드 최고 HP 유닛의 HP 수치 / 를 서로 바꾸고, 변경 전 아군 유 / 닛의 HP가 3 이하이면 HP를 교체 / 한 적필드 유닛의 소속을 크룩스 / 교국으로 영구 변경하여 적 필드 / 맨 앞으로 이동시킨다.
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 아군 필드 연합국 소속 유닛 1과 / 적 필드 최고 HP 유닛의 HP | activated | ∅ | ∅ | other | swap_stats | 두 유닛 HP 교환 | instant | medium | 두 진영 대상
  - r2 | 아군 필드 연합국 소속 유닛 1과 / 적 필드 | activated | 변경 전 아군 유닛 HP≤3 | ∅ | enemy_field_unit_1 | change_affiliation | 크룩스교국 | permanent | high | ∅
  - r3 | 크룩스 / 교국으로 영구 변경하여 적 필드 / 맨 앞으로 | activated | 변경 전 아군 유닛 HP≤3 | ∅ | enemy_field_unit_1 | move_card | 적 필드 맨 앞 | instant | high | ∅

### X06219 | 저승길 | 마법 | 카드 1장
- 효과문: 아군 적군 필드에 위치한 유닛 전 / 체의 기술을 일반공격으로 영구히 / 변경후, 대상 유닛이 보유하고 있 / 는 모든 능력도 영구히 제거한다.
- 능력_규칙설명: 마일리지상점이동 / ▶ 섀도우, 상태부여능력 포함 / ▶ 이미 부여되어 있는 상태는 제거되지 않습니다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 아군 적군 필드에 위치한 유닛 전 / 체의 기술을 일반공격으로 영구히 | activated | ∅ | ∅ | other | replace_skill | 모든 기술→일반공격 | permanent | medium | 양 진영 대상
  - r2 | 아군 적군 필드에 위치한 유닛 전 | activated | ∅ | ∅ | other | remove_ability | 모든 능력 | permanent | medium | 상태는 제거하지 않음

### X06220 | 루돌프의노력 | 마법 | 카드 1장
- 효과문: 아군 필드 다음위치에 "산타의썰 / 매"를 장착한 "펭귄산타" 1을 소 / 환한후 아군 핸드의 유닛 또는 아 / 이템 1의 레벨을 영구히 2 감소. / ※ 발동시, 아군 핸드 카드 1이 / "성탄절선물"이면 "마법눈사람", / "마법눈덩이"이면 "눈사람여왕" / 으로 교체한다. (모두 NCS소울)
- 능력_규칙설명: ★ 펭귄산타 : ○○, 3+C2 / 0+C1 / 4+C1. / ★ 산타의썰매 : 선물배달, +2 / 0 / 0 / ※ 레벨은 유지비부터 감소합니다
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 아군 필드 다음위치에 "산타의썰 | activated | ∅ | ∅ | next_ally_field_unit | create_card | 펭귄산타 1; 산타의썰매 장착 | instant | high | 다음 위치
  - r2 | 유닛 또는 아 / 이템 1의 레벨을 영구히 2 감소. / ※ 발동시, 아군 핸드 | activated | ∅ | ∅ | ally_hand_card_one | modify_level | 레벨-2; 유지비부터 감소 | permanent | medium | 대상 카드 유형
  - r3 | 감소. / ※ 발동시, 아군 핸드 | activated | 아군 핸드 카드1이 성탄절선물 | ∅ | ally_hand_card_one | transform_card | 마법눈사람; NCS소울 | instant | high | ∅
  - r4 | 핸드 카드 | activated | 아군 핸드 카드1이 마법눈덩이 | ∅ | ally_hand_card_one | transform_card | 눈사람여왕; NCS소울 | instant | high | ∅
  - r5 | 산타의썰매 : 선물배달 | activated | 펭귄산타 장착 | ∅ | equipped_unit | grant_skill | 선물배달+2 | while_equipped | medium | 아이템 기술
  - r6 | 0+C1 / 4+C1. / ★ 산타의썰매 : 선물배달, +2 / 0 | activated | 펭귄산타 장착 | ∅ | equipped_unit | modify_stats | AP+2, DP=0, HP=0 | while_equipped | medium | 아이템 수치

### X06221 | 끊임없는공격 | 마법 | 카드 1장
- 효과문: 적 필드 유닛1에게 적 핸드 카드 / 수만큼 HP 데미지를 주고 데미지 / 수치-1만큼 아군 소각장 암흑속성 / 유닛을 삭제 후 아군 핸드 빈공간 / 에 "끊임없는공격N" 1을 재생성.
- 능력_규칙설명: ▶ 소각장 부족시 재생성하지 않음.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 적 필드 유닛1에게 적 핸드 카드 / 수만큼 HP 데미지를 주고 데미지 / 수치 | activated | ∅ | ∅ | enemy_field_unit_1 | deal_damage | HP 데미지=적 핸드 카드 수 | instant | high | ∅
  - r2 | 주고 데미지 / 수치-1만큼 아군 소각장 암흑속성 / 유닛을 삭제 후 아군 | activated | 아군 소각장 유닛 충분 | ∅ | ally_discard_pile | destroy | 암흑속성 유닛 수=적 핸드 카드 수-1 | instant | medium | 수량
  - r3 | 삭제 후 아군 핸드 | activated | 아군 소각장 유닛 충분 | ∅ | ally_hand_card_one | create_card | 끊임없는공격N 1 | instant | high | ∅

### X06222 | 불신의이웃 | 마법 | 카드 1장
- 효과문: 아군과 적군의 핸드와 필드에 위 / 치한 유닛 전체의 특수기술을 영 / 구히 저주공격으로 변경하고 아군 / 필드 유닛이 이미 저주공격인 경 / 우 해당 유닛의 AP/HP+2.
- 능력_규칙설명: ★ 저주공격 : AP 1 이상으로 공격시 상대 AP-2 , DP-2.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 치한 유닛 전체의 특수기술을 영 / 구히 저주공격으로 변경하고 아군 / 필드 | activated | ∅ | ∅ | other | replace_skill | 특수기술→저주공격 | n_turns:1 | medium | 양 진영 핸드·필드 대상; 기간정리1210:R2/Q3
  - r2 | 경 / 우 해당 유닛의 AP/HP+2 | activated | 대상 유닛이 이미 저주공격 보유 | ∅ | all_allies | modify_stats | AP+2, HP+2 | n_turns:1 | high | ∅

### X06223 | 헬크로스 | 마법 | 카드 1장
- 효과문: 아군 소각장 "헬크로스" 수만큼의 / 적 필드 유닛에게 동일수치+2만큼 / 각각 물리데미지 후 DP-1. (아군 / 필드 헬크로스N 존재하면 삭제) / ※ 발동후 아군 남은 불소울 2 / 이하면 핸드 슬롯1 카드 헬크로스 / 교체, 3이상이면 아군필드 행동가 / 능 다음유닛1을 헬크로스로 교체.
- 능력_규칙설명: ▶ 최대 물리 데미지 5. / ▶ 추가로 소환되는 헬크로스는 기존의 헬크로스.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 적 필드 유닛에게 동일수치+2만큼 / 각각 물리데미지 후 DP-1 | activated | ∅ | ∅ | all_enemies | deal_damage | 물리 데미지=아군 소각장 헬크로스 수+2; 최대5; 대상 수=헬크로스 수 | instant | medium | 데미지 및 대상 수
  - r2 | 각각 물리데미지 후 DP-1. (아군 / 필드 | activated | ∅ | ∅ | all_enemies | modify_stats | DP-1 | n_turns:1 | high | ∅
  - r3 | DP-1. (아군 / 필드 헬크로스N 존재하면 삭제) / ※ 발동후 아군 | activated | 아군 필드 헬크로스N 존재 | ∅ | ally_field_unit_1 | destroy | 헬크로스N | instant | high | ∅
  - r4 | 이하면 핸드 슬롯1 카드 헬크로스 / 교체 | activated | 아군 남은 불소울≤2 | ∅ | slot_card | transform_card | 헬크로스 | instant | high | ∅
  - r5 | 아군 필드 행동가능 다음 유닛1을 헬크로스로 교체 | activated | 아군 남은 불소울≥3 | ∅ | next_ally_field_unit | transform_card | 헬크로스 | instant | medium | 행동가능 다음 유닛

### X06225 | 폭풍속습격 | 마법 | 카드 1장
- 효과문: 아군 필드에 4레벨이상인 야수 유 / 닛 존재시 아군과 적군 필드 빈공 / 간 수 합만큼 적 필드 유닛 1에게 / HP 데미지를 주고, 아군과 적군 / 핸드 빈공간 수 합만큼 적 필드 / 유닛 2에게 HP 데미지를 준다.
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 적 필드 유닛1에게 HP 데미지 | activated | 아군 필드 4레벨 이상 야수 유닛 존재 | ∅ | enemy_field_unit_1 | deal_damage | HP 데미지=아군·적군 필드 빈공간 수 합 | instant | medium | 빈공간 합
  - r2 | 적 필드 유닛2에게 HP 데미지 | activated | 아군 필드 4레벨 이상 야수 유닛 존재 | ∅ | enemy_field_unit_2 | deal_damage | HP 데미지=아군·적군 핸드 빈공간 수 합 | instant | medium | 빈공간 합

### X06226 | 슬라임의습격 | 마법 | 카드 1장
- 효과문: 아군 필드 슬라임 종족 유닛이 2 / 이상 존재시, 적 필드 덱포인트가 / 가장 높은 유닛 1을 슬라임 종족 / 으로 변경, 복사하여 아군 필드맨 / 뒤에 소환하고 아군 필드 슬라임 / 종족 유닛 1,2에게 하급저주 상태 / 를 2턴간 부여한다.
- 능력_규칙설명: ★ 하급저주 상태 : 코인 확률 20% 감소.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 이상 존재시, 적 필드 | activated | 아군 필드 슬라임 종족 유닛≥2 | ∅ | enemy_field_unit_1 | change_race | 슬라임 | instant | high | ∅
  - r2 | 아군 필드맨 / 뒤에 소환하고 아군 필드 | activated | 아군 필드 슬라임 종족 유닛≥2 | ∅ | last_ally_field_unit | create_card | 적 대상 유닛 복사 | instant | medium | 복사 소환
  - r3 | 아군 필드맨 / 뒤에 소환하고 아군 필드 슬라임 / 종족 유닛 1,2에게 하급저주 | activated | 아군 필드 슬라임 종족 유닛≥2 | ∅ | ally_field_unit_1 | apply_status | 하급저주 | n_turns:2 | high | ∅
  - r4 | 소환하고 아군 필드 슬라임 / 종족 유닛 1,2에게 하급저주 상태 | activated | 아군 필드 슬라임 종족 유닛≥2 | ∅ | ally_field_unit_2 | apply_status | 하급저주 | n_turns:2 | high | ∅

### X06227 | 종족번식 | 마법 | 카드 1장
- 효과문: 아군 필드유닛 1,2의 이름이 같으 / 면 아군 필드 유닛 2보다 영구히 / AP/HP가 1 증가한 유닛 1을 복사 / 하여 아군 필드 맨뒤에 소환하고, / 아군 필드유닛 1,2의 이름이 다르 / 면 적 필드유닛 1의 AP/HP를 적 / 핸드 빈공간 수로 나눈다. (내림)
- 능력_규칙설명: ※ 랭크에 상관없이 이름만 같으면 복사됨 / ▶ 두번째에 위치한 유닛을 기준으로 복사(아이템 등).
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 하여 아군 필드 맨뒤에 소환하고, / 아군 | activated | 아군 필드 유닛1,2 이름 동일 | ∅ | last_ally_field_unit | create_card | 아군 필드 유닛1 복사; AP/HP는 유닛2보다 영구히 1 증가 | instant | medium | 복사 기준 유닛2
  - r2 | 면 적 필드유닛 1의 AP/HP를 적 / 핸드 빈공간 수로 나눈다. (내림 | activated | 아군 필드 유닛1,2 이름 다름 | ∅ | enemy_field_unit_1 | set_stats | AP/HP=각 기존 수치÷적 핸드 빈공간 수 내림 | instant | medium | 나눗셈

### X06228 | 양탈쓴늑대 | 마법 | 카드 1장
- 효과문: 아군 필드 유닛 수와 적 핸드 빈 / 공간 수가 일치하면 적 핸드 카드 / 전체를 NCS소울이고 장착제한이 / 없는 "늑대이빨"로 교체하고 아군 / 필드 야수 유닛 전체에게 아이템 / 인스톨 공격기술을 부여한다.
- 능력_규칙설명: ★ 아이템인스톨 : AP 1이상 공격시 적 핸드에 위치한 아이템 1을 이동하여 자신에게 장착시킨다. / ★ 늑대이빨 : ●○, +4 / 0 / 0 +5%
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 유닛 수와 적 핸드 빈 / 공간 수가 일치하면 적 핸드 카드 / 전체를 | activated | 아군 필드 유닛 수=적 핸드 빈공간 수 | ∅ | other | transform_card | 적 핸드 전체→NCS소울 늑대이빨 | instant | medium | 적 핸드 전체 target 부재
  - r2 | 장착제한이 / 없는 "늑대이빨"로 교체하고 아군 / 필드 야수 유닛 전체에게 | activated | 아군 필드 유닛 수=적 핸드 빈공간 수; 아군 필드 야수 종족 유닛 | ∅ | all_allies | grant_skill | 아이템인스톨 | n_turns:1 | high | ∅
  - r3 | 1을 이동하여 자신에게 장착시킨다. / ★ 늑대이빨 : ●○, +4 / 0 / 0 +5 | activated | ∅ | ∅ | equipped_unit | modify_stats | AP+4, DP=0, HP=0; +5% | while_equipped | medium | 아이템 수치

### X06229 | 눈물 | 마법 | 카드 1장
- 효과문: 아군 필드 블라토브 소속 유닛 수 / 만큼의 적 필드 유닛에게 타임디 / 버프 상태를 2턴간 부여하고 턴의 / 일의자리 수가 7이상이면 다음턴 / 턴수-2, 3이하면 다음턴 턴수+2. / ※ 발동시 아군 핸드/필드가 모두 / 블라토브 유닛이면 마법 대상 +1.
- 능력_규칙설명: ★ 타임디버프 : 턴의 일의 자리 수 절반(올림)만큼 자신의 AP/HP를 감소시킨다. / ※ 타임디버프 상태의 경우, 다음턴 적용시 상태가 먼저 발동 된 뒤 턴이 증감합니다. / EX) / 1. 7턴 눈물 사용 -> 적 타임디버프 상태 부여 = 공체 4감소 / 2. 다음턴 시작전 턴 수 변경전에 상태가 적용 -> 7턴으로 적용 -> 공체 4감소 / 3. 턴수 변경 8턴 - 2턴(눈물 마법효과) = 6턴
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 7턴 눈물 사용 -> 적 타임디버프 상태 부여 | activated | 대상 수=아군 필드 블라토브 유닛 수 | ∅ | all_enemies | apply_status | 타임디버프; 각 턴 AP/HP 감소량=턴 일의자리÷2 올림 | n_turns:2 | medium | 대상 수
  - r2 | 다음턴 턴 수-2 | turn_start | 턴 일의자리≥7 | ∅ | game | modify_game_turn | 다음턴 턴수-2 | instant | high | ∅
  - r3 | 다음턴 턴 수+2 | turn_start | 턴 일의자리≤3 | ∅ | game | modify_game_turn | 다음턴 턴수+2 | instant | high | ∅
  - r4 | 필드가 모두 / 블라토브 유닛이면 마법 대상 +1 | activated | 아군 핸드/필드 유닛 모두 블라토브 | ∅ | all_enemies | apply_status | 타임디버프; 각 턴 AP/HP 감소량=턴 일의자리÷2 올림 | n_turns:2 | medium | ∅

### X06230 | 잔인한폭력 | 마법 | 카드 1장
- 효과문: 아군 적군 라이프 차이가 있으면 / 라이프 차이(절대값)만큼 적 필드 / 유닛 1에게 HP 데미지를 주고, / 아군 적군 라이프 차이가 없으면 / 적 필드 유닛 수만큼 적 핸드 카 / 드를 소각 후 소각한 수치만큼 아 / 군 다음턴 생성 금속소울 증가.
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 적 필드 유닛1에게 HP 데미지 | activated | 아군 라이프≠적군 라이프 | ∅ | enemy_field_unit_1 | deal_damage | HP 데미지=아군·적군 라이프 차이 절대값 | instant | high | ∅
  - r2 | 적 필드 유닛 수만큼 적 핸드 | activated | 아군·적군 라이프 차이=0 | ∅ | other | discard_card | 소각 수=적 필드 유닛 수 | instant | medium | 적 핸드 전체 target 없음
  - r3 | 아군 다음턴 생성 금속소울 증가 | activated | 아군·적군 라이프 차이=0 | ∅ | own_player | generate_soul | 다음턴 금속소울 증가량=소각한 카드 수 | instant | medium | ∅

### X06231 | 그레이트스톰 | 마법 | 카드 1장
- 효과문: 적 필드유닛 1,2의 AP/DP를 절반 / (내림)으로 변경하고 아군 필드 다 / 음 위치에 존재하는 대지 속성 마 / 법 레벨×3만큼 적 필드 유닛 1부 / 터 공방체 단계별 데미지.
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 적 필드유닛 1,2의 AP/DP를 절반 / (내림)으로 변경하고 아군 필드 | activated | ∅ | ∅ | enemy_field_unit_1 | set_stats | AP/DP=각 기존 수치÷2 내림 | instant | high | ∅
  - r2 | 필드 유닛 | activated | ∅ | ∅ | enemy_field_unit_2 | set_stats | AP/DP=각 기존 수치÷2 내림 | instant | high | ∅
  - r3 | 적 필드 유닛 1부 / 터 공방체 단계별 데미지 | activated | ∅ | ∅ | all_enemies | deal_damage | 방체 단계별 데미지=아군 필드 다음 위치 대지속성 마법 레벨×3 | instant | medium | 다음 위치 마법

### X06232 | 함정의결과 | 마법 | 카드 1장
- 효과문: 아군 필드 유닛 1과 능력이 다른 / 적 필드 유닛1에게 추락상태를 무 / 한턴 부여하고 상태 부여된 유닛 / 의 이름 수 절반(내림)만큼 적 필 / 드 추락상태가 없는 유닛 전체의 / AP/HP를 각각 감소시킨다.
- 능력_규칙설명: ★ 추락 상태 : 상태가 부여된 유닛은 공방체가 절반(내림)으로 감소.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 필드 유닛 1과 능력이 다른 / 적 필드 유닛1에게 | activated | 아군 필드 유닛1과 능력 종류 다름 | ∅ | enemy_field_unit_1 | apply_status | 추락 | n_turns:1 | medium | 기간정리1210:R2/Q3
  - r2 | 아군 필드 유닛 1과 능력이 다른 / 적 필드 | activated | 추락상태가 없는 적 필드 유닛 | ∅ | all_enemies | modify_stats | AP/HP 감소량=추락 부여 유닛 이름 수÷2 내림 | n_turns:1 | medium | 이름수 산식
