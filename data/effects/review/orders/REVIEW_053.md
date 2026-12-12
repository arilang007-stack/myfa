# REVIEW_053 — 효과 27개 재검수 (X02479 ~ X02507, 종류: 아이템)

이 작업은 **이미 만들어진 효과 표를 원문과 다시 대조해 틀린 곳을 찾는 일**이다. 새로 분류하는 일이 아니다. 이전 맥락은 없다고 생각하고 아래 순서를 **번호대로** 따른다.

## 순서
1. **`data/effects/review/REVIEW_RULES.md`를 끝까지 읽는다.** 판정 기준·오류 유형·출력 형식이 거기 있다. (읽지 않고 시작하면 결과를 쓸 수 없다.)
2. **`data/effects/orders/LITE_RULES.md`를 끝까지 읽는다.** 허용 값(trigger/target/operation/duration)과 확정 규칙이 거기 있다.
3. 이 파일 아래의 ID 블록을 **위에서부터 하나씩** 읽는다. 블록마다 REVIEW_RULES 3장의 순서(원문 조각 나누기 → 조각마다 대응 줄 찾기 → 줄 점검 → 판정)를 **실제로 수행**한다. 코드·키워드 검색으로 자동 판정하지 않는다.
4. ID마다 판정 한 줄을 `data/effects/review/results/REVIEW_053_verdict.csv`에 쓴다 (OK / FIX / ASK).
5. FIX인 ID는 **그 ID의 줄 전체를 고친 버전**으로 `data/effects/review/results/REVIEW_053_fixrows.csv`에 쓴다 (12열 표준 형식, REVIEW_RULES 6장).
6. 제출 전에 REVIEW_RULES 8장의 자체 점검을 한다.
7. `data/effects/PROGRESS.md` 맨 아래에 한 줄 추가하고, 작업 브랜치 `chatgpt-workspace`에만 저장한다(`main`은 읽기 전용). 그다음 **멈추고** 보고한다. 다음 주문서는 사용자가 지시할 때만 시작한다.

- 결과 파일 1: `data/effects/review/results/REVIEW_053_verdict.csv`
- 결과 파일 2: `data/effects/review/results/REVIEW_053_fixrows.csv` (FIX가 하나도 없으면 헤더만 있는 파일)
- 보고 형식(한 줄): `REVIEW_053 완료. ID 27/27, OK a / FIX b / ASK c, 불확실: X0….`
- 이 파일에 있는 ID만 다룬다. 다른 ID·다른 파일의 내용을 가져와 섞지 않는다.

## 줄 표기법
현재 줄은 `r번호 | source_span | trigger | condition | cost | target | operation | value | duration | confidence | note` 순서다. `∅`는 빈칸이다. 원문의 `/`는 카드 위 줄바꿈 자리이므로 문장을 이어서 읽는다.

---

### X02479 | 여신의검 | 아이템 | 카드 1장
- 효과문: +3 / 0 / +1 +10% / 궁극의무기기술부여 / ※ 아이템빌드업(응축부여)
- 능력_규칙설명: 마일리지상점이동 / ★ 궁극의무기 : AP 1 이상 공격시, 적 핸드 카드 1을 적 덱 맨 위로 올린 후, 남은 적 핸드 카드 수만큼 자신의 AP를 증가시켜 공격한다. / ※ 아이템빌드업(응축부여) : 장착한 유닛에게 응축상태를 2턴간 부여한다. / (아이템 장착시 1턴이 적용되어 다음턴에 유지비1이 유소울1로 변경되어 총 1개의 유지비만 변경되게 됩니다). / ★ 응축상태 : 소울코스트시 자신의 유지비 1개를 유소울로 바꾼다. / ☆ 상성카드 : 전쟁의여신 : HC+1.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +3 / 0 / +1 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+3;dp=0;hp=+1 | while_equipped | high | ∅
  - r2 | +10% | passive | ∅ | ∅ | equipped_unit | modify_coin | coin_rate=+10% | while_equipped | high | ∅
  - r3 | 궁극의무기기술부여 | passive | ∅ | ∅ | equipped_unit | grant_skill | skill=궁극의무기 | while_equipped | medium | 아이템 장착 중 기술 부여
  - r4 | 적 핸드 카드 1을 적 덱 맨 위로 올린 후 | on_attack | AP ≥ 1 | ∅ | enemy_hand_card_one | move_card | to=enemy_deck_top;count=1 | instant | high | 궁극의무기 효과
  - r5 | 남은 적 핸드 카드 수만큼 자신의 AP를 증가시켜 공격한다 | on_attack | AP ≥ 1 | ∅ | self | set_attack_power | AP+남은 적 핸드 카드 수 | this_attack | high | 궁극의무기 효과
  - r6 | 장착한 유닛에게 응축상태를 2턴간 부여한다 | on_equip | ∅ | ∅ | equipped_unit | apply_status | status=응축상태 | n_turns:2 | high | 아이템빌드업(응축부여)
  - r7 | 소울코스트시 자신의 유지비 1개를 유소울로 바꾼다 | on_soul_cost | ∅ | ∅ | equipped_unit | convert_soul | from=유지비;to=유소울;count=1 | n_turns:2 | high | 응축상태 효과; 장착 턴에 1턴이 이미 적용됨
  - r8 | HC+1 | on_equip | 상성카드=전쟁의여신 | ∅ | equipped_unit | modify_coin | hp_coin=+1 | while_equipped | medium | 상성효과; HC 의미 미확정; C/AC/DC/HC=코인 계열(사용자 확인 12-10)

### X02480 | 심연의핵 | 아이템 | 카드 1장
- 효과문: +2 / 0 / +2 / 디바이드어택/기선제압기술부여 / 장착시 장착 유닛의 유지비를 모 / 두 유소울로 영구 변경한다.
- 능력_규칙설명: 디바이드어택 : AP 2이상으로 공격시, 자신의 AP 절반만큼 감소(내림), 감소된 수치만큼 적 필드 다음 유닛에게 데미지를 준다. / ★ 기선제압 : 적군이 아군보다 이하 레벨일 경우 데미지를 1 덜 받는다. / ▶ 무속성 유닛에게 장착할 경우 유지비는 NCS소울로 변경됩니다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +2 / 0 / +2 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+2;dp=0;hp=+2 | while_equipped | high | ∅
  - r2 | 디바이드어택 | passive | ∅ | ∅ | equipped_unit | grant_skill | skill=디바이드어택 | while_equipped | medium | 아이템 장착 중 기술 부여
  - r3 | 기선제압기술부여 | passive | ∅ | ∅ | equipped_unit | grant_skill | skill=기선제압 | while_equipped | medium | 아이템 장착 중 기술 부여
  - r4 | 장착시 장착 유닛의 유지비를 모두 유소울로 영구 변경한다 | on_equip | 장착 유닛이 무속성이 아님 | ∅ | equipped_unit | convert_soul | from=유지비;to=유소울;count=all;permanent=true | permanent | high | 아이템빌드업; 속성 유닛
  - r5 | 무속성 유닛에게 장착할 경우 유지비는 NCS소울로 변경됩니다 | on_equip | 장착 유닛이 무속성 | ∅ | equipped_unit | convert_soul | from=유지비;to=NCS소울;count=all;permanent=true | permanent | high | 아이템빌드업; 무속성 유닛의 유지비는 NCS소울로 변경
  - r6 | 자신의 AP 절반만큼 감소(내림) | on_attack | AP ≥ 2 | ∅ | self | modify_stats | ap=-(AP/2 내림) | this_attack | high | 디바이드어택 효과
  - r7 | 감소된 수치만큼 적 필드 다음 유닛에게 데미지를 준다 | on_attack | AP ≥ 2 | ∅ | next_enemy_field_unit | deal_damage | damage=감소한 AP 수치 | instant | high | 디바이드어택 효과
  - r8 | 적군이 아군보다 이하 레벨일 경우 데미지를 1 덜 받는다 | on_damaged | 상대 레벨 ≤ 자신 레벨 | ∅ | self | reduce_damage_taken | 1 | this_attack | medium | 기선제압 효과

### X02481 | 화기의정수 | 아이템 | 카드 1장
- 효과문: +2 / 0 / +2 / 버닝퓨리/기선제압기술부여 / 장착시 장착 유닛의 유지비를 모 / 두 유소울로 영구 변경한다.
- 능력_규칙설명: 버닝퓨리 : 적 1파괴시, 자신의 AP만큼 아군 필드 행동가능 다음 유닛 1의 AP가 증가. / ★ 기선제압 : 적군이 아군보다 이하 레벨일 경우 데미지를 1 덜 받는다. / ▶ 무속성 유닛에게 장착할 경우 유지비는 NCS소울로 변경됩니다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +2 / 0 / +2 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+2;dp=0;hp=+2 | while_equipped | high | ∅
  - r2 | 버닝퓨리 | passive | ∅ | ∅ | equipped_unit | grant_skill | skill=버닝퓨리 | while_equipped | medium | 아이템 장착 중 기술 부여
  - r3 | 기선제압기술부여 | passive | ∅ | ∅ | equipped_unit | grant_skill | skill=기선제압 | while_equipped | medium | 아이템 장착 중 기술 부여
  - r4 | 장착시 장착 유닛의 유지비를 모두 유소울로 영구 변경한다 | on_equip | 장착 유닛이 무속성이 아님 | ∅ | equipped_unit | convert_soul | from=유지비;to=유소울;count=all;permanent=true | permanent | high | 아이템빌드업; 속성 유닛
  - r5 | 무속성 유닛에게 장착할 경우 유지비는 NCS소울로 변경됩니다 | on_equip | 장착 유닛이 무속성 | ∅ | equipped_unit | convert_soul | from=유지비;to=NCS소울;count=all;permanent=true | permanent | high | 아이템빌드업; 무속성 유닛은 NCS소울로 변경
  - r6 | 적 1파괴시, 자신의 AP만큼 아군 필드 행동가능 다음 유닛 1의 AP가 증가 | on_kill | 적 1 파괴 | ∅ | next_ally_field_unit | modify_stats | ap=+자신 AP | n_turns:1 | medium | 버닝퓨리 효과; 행동가능 다음 유닛 1개
  - r7 | 적군이 아군보다 이하 레벨일 경우 데미지를 1 덜 받는다 | on_damaged | 상대 레벨 ≤ 자신 레벨 | ∅ | self | reduce_damage_taken | 1 | this_attack | medium | 기선제압 효과

### X02482 | 심해의홀 | 아이템 | 카드 1장
- 효과문: +2 / 0 / +2 / 워터스플래쉬/기선제압기술부여 / 장착시 장착 유닛의 유지비를 모 / 두 유소울로 영구 변경한다.
- 능력_규칙설명: 워터스플래쉬 : 적 1파괴시, 아이템 미착용인 적필드 행동가능 유닛 1에게 변형된 아쿠아봄 카드를 장착시킨다. / 기선제압 : 적군이 아군보다 이하 레벨일 경우 데미지를 1 덜 받는다. / ▶ 변형된 아쿠아봄 : -1 / -1 / -1 HC+2 자폭공격부여 / ▶ 무속성 유닛에게 장착할 경우 유지비는 NCS소울로 변경됩니다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +2 / 0 / +2 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+2;dp=0;hp=+2 | while_equipped | high | ∅
  - r2 | 워터스플래쉬 | passive | ∅ | ∅ | equipped_unit | grant_skill | skill=워터스플래쉬 | while_equipped | medium | 아이템 장착 중 기술 부여
  - r3 | 기선제압기술부여 | passive | ∅ | ∅ | equipped_unit | grant_skill | skill=기선제압 | while_equipped | medium | 아이템 장착 중 기술 부여
  - r4 | 장착시 장착 유닛의 유지비를 모두 유소울로 영구 변경한다 | on_equip | 장착 유닛이 무속성이 아님 | ∅ | equipped_unit | convert_soul | from=유지비;to=유소울;count=all;permanent=true | permanent | high | 아이템빌드업; 속성 유닛
  - r5 | 무속성 유닛에게 장착할 경우 유지비는 NCS소울로 변경됩니다 | on_equip | 장착 유닛이 무속성 | ∅ | equipped_unit | convert_soul | from=유지비;to=NCS소울;count=all;permanent=true | permanent | high | 아이템빌드업; 무속성 유닛은 NCS소울로 변경
  - r6 | 적 1파괴시, 아이템 미착용인 적필드 행동가능 유닛 1에게 변형된 아쿠아봄 카드를 장착시킨다 | on_kill | 적 1 파괴; 아이템 미착용; 행동가능 | ∅ | other | equip_card | card=변형된 아쿠아봄;stats=AP-1,DP-1,HP-1,HC+2;skill=자폭공격 | instant | medium | 워터스플래쉬 효과; 조건에 맞는 적 필드 유닛 1개에 장착
  - r7 | 적군이 아군보다 이하 레벨일 경우 데미지를 1 덜 받는다 | on_damaged | 상대 레벨 ≤ 자신 레벨 | ∅ | self | reduce_damage_taken | 1 | this_attack | medium | 기선제압 효과

### X02483 | 맹약의증표 | 아이템 | 카드 1장
- 효과문: +2 / 0 / +2 / 강한재생/기선제압기술부여 / 장착시 장착 유닛의 유지비를 모 / 두 유소울로 영구 변경한다.
- 능력_규칙설명: 강한재생 : 공격시 자신의 체력코인 수만큼(최대3) HP증가. / ★ 기선제압 : 적군이 아군보다 이하 레벨일 경우 데미지를 1 덜 받는다. / ▶ 무속성 유닛에게 장착할 경우 유지비는 NCS소울로 변경됩니다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +2 / 0 / +2 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+2;dp=0;hp=+2 | while_equipped | high | ∅
  - r2 | 강한재생 | passive | ∅ | ∅ | equipped_unit | grant_skill | skill=강한재생 | while_equipped | medium | 아이템 장착 중 기술 부여
  - r3 | 기선제압기술부여 | passive | ∅ | ∅ | equipped_unit | grant_skill | skill=기선제압 | while_equipped | medium | 아이템 장착 중 기술 부여
  - r4 | 장착시 장착 유닛의 유지비를 모두 유소울로 영구 변경한다 | on_equip | 장착 유닛이 무속성이 아님 | ∅ | equipped_unit | convert_soul | from=유지비;to=유소울;count=all;permanent=true | permanent | high | 아이템빌드업; 속성 유닛
  - r5 | 무속성 유닛에게 장착할 경우 유지비는 NCS소울로 변경됩니다 | on_equip | 장착 유닛이 무속성 | ∅ | equipped_unit | convert_soul | from=유지비;to=NCS소울;count=all;permanent=true | permanent | high | 아이템빌드업; 무속성 유닛은 NCS소울로 변경
  - r6 | 공격시 자신의 체력코인 수만큼(최대3) HP증가 | on_attack | ∅ | ∅ | self | modify_stats | hp=+min(체력코인 수,3) | this_attack | medium | 강한재생 효과
  - r7 | 적군이 아군보다 이하 레벨일 경우 데미지를 1 덜 받는다 | on_damaged | 상대 레벨 ≤ 자신 레벨 | ∅ | self | reduce_damage_taken | 1 | this_attack | medium | 기선제압 효과

### X02484 | 복제생성기 | 아이템 | 카드 1장
- 효과문: +2 / 0 / +2 / 아이언클래드/기선제압기술부여 / 장착시 장착 유닛의 유지비를 모 / 두 유소울로 영구 변경한다.
- 능력_규칙설명: 아이언클래드 : AP2 이상 공격시, 자신 AP-2 아군 핸드카드수 절반(내림) 만큼 DP/HP증가. / ★ 기선제압 : 적군이 아군보다 이하 레벨일 경우 데미지를 1 덜 받는다. / ▶ 무속성 유닛에게 장착할 경우 유지비는 NCS소울로 변경됩니다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +2 / 0 / +2 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+2;dp=0;hp=+2 | while_equipped | high | ∅
  - r2 | 아이언클래드 | passive | ∅ | ∅ | equipped_unit | grant_skill | skill=아이언클래드 | while_equipped | medium | 아이템 장착 중 기술 부여
  - r3 | 기선제압기술부여 | passive | ∅ | ∅ | equipped_unit | grant_skill | skill=기선제압 | while_equipped | medium | 아이템 장착 중 기술 부여
  - r4 | 장착시 장착 유닛의 유지비를 모두 유소울로 영구 변경한다 | on_equip | 장착 유닛이 무속성이 아님 | ∅ | equipped_unit | convert_soul | from=유지비;to=유소울;count=all;permanent=true | permanent | high | 아이템빌드업; 속성 유닛
  - r5 | 무속성 유닛에게 장착할 경우 유지비는 NCS소울로 변경됩니다 | on_equip | 장착 유닛이 무속성 | ∅ | equipped_unit | convert_soul | from=유지비;to=NCS소울;count=all;permanent=true | permanent | high | 아이템빌드업; 무속성 유닛은 NCS소울로 변경
  - r6 | 자신 AP-2 | on_attack | AP ≥ 2 | ∅ | self | modify_stats | ap=-2 | this_attack | high | 아이언클래드 효과
  - r7 | 아군 핸드카드수 절반(내림) 만큼 DP/HP증가 | on_attack | AP ≥ 2 | ∅ | self | modify_stats | dp=+(아군 핸드 카드 수/2 내림);hp=+(아군 핸드 카드 수/2 내림) | this_attack | high | 아이언클래드 효과
  - r8 | 적군이 아군보다 이하 레벨일 경우 데미지를 1 덜 받는다 | on_damaged | 상대 레벨 ≤ 자신 레벨 | ∅ | self | reduce_damage_taken | 1 | this_attack | medium | 기선제압 효과

### X02485 | 지룡의심장 | 아이템 | 카드 1장
- 효과문: +2 / 0 / +2 / 포인트블랭크/기선제압기술부여 / 장착시 장착 유닛의 유지비를 모 / 두 유소울로 영구 변경한다.
- 능력_규칙설명: 포인트블랭크 : AP2 이상 공격시, 공격 이후 자신의 AP만큼 상대의 DP를 감소시키고 반격받지 않는다. / ★ 기선제압 : 적군이 아군보다 이하 레벨일 경우 데미지를 1 덜 받는다. / ▶ 무속성 유닛에게 장착할 경우 유지비는 NCS소울로 변경됩니다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +2 / 0 / +2 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+2;dp=0;hp=+2 | while_equipped | high | ∅
  - r2 | 포인트블랭크 | passive | ∅ | ∅ | equipped_unit | grant_skill | skill=포인트블랭크 | while_equipped | medium | 아이템 장착 중 기술 부여
  - r3 | 기선제압기술부여 | passive | ∅ | ∅ | equipped_unit | grant_skill | skill=기선제압 | while_equipped | medium | 아이템 장착 중 기술 부여
  - r4 | 장착시 장착 유닛의 유지비를 모두 유소울로 영구 변경한다 | on_equip | 장착 유닛이 무속성이 아님 | ∅ | equipped_unit | convert_soul | from=유지비;to=유소울;count=all;permanent=true | permanent | high | 아이템빌드업; 속성 유닛
  - r5 | 무속성 유닛에게 장착할 경우 유지비는 NCS소울로 변경됩니다 | on_equip | 장착 유닛이 무속성 | ∅ | equipped_unit | convert_soul | from=유지비;to=NCS소울;count=all;permanent=true | permanent | high | 아이템빌드업; 무속성 유닛은 NCS소울로 변경
  - r6 | 공격 이후 자신의 AP만큼 상대의 DP를 감소시키고 | on_attack | AP ≥ 2 | ∅ | opponent | modify_stats | dp=-자신 AP | n_turns:1 | high | 포인트블랭크 효과
  - r7 | 반격받지 않는다 | on_attack | AP ≥ 2 | ∅ | self | no_counterattack | ∅ | this_attack | high | 포인트블랭크 효과; X02485 원문에는 DP에 막힐 때의 예외가 별도로 기재되지 않음
  - r8 | 적군이 아군보다 이하 레벨일 경우 데미지를 1 덜 받는다 | on_damaged | 상대 레벨 ≤ 자신 레벨 | ∅ | self | reduce_damage_taken | 1 | this_attack | medium | 기선제압 효과

### X02486 | 천상의문 | 아이템 | 카드 1장
- 효과문: +2 / 0 / +2 / 블레스/기선제압기술부여 / 장착시 장착 유닛의 유지비를 모 / 두 유소울로 영구 변경한다.
- 능력_규칙설명: 블레스 : AP1 이상 공격시, 아군핸드 유닛1 공방체+1. / ★ 기선제압 : 적군이 아군보다 이하 레벨일 경우 데미지를 1 덜 받는다. / ▶ 무속성 유닛에게 장착할 경우 유지비는 NCS소울로 변경됩니다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +2 / 0 / +2 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+2;dp=0;hp=+2 | while_equipped | high | ∅
  - r2 | 블레스 | passive | ∅ | ∅ | equipped_unit | grant_skill | skill=블레스 | while_equipped | medium | 아이템 장착 중 기술 부여
  - r3 | 기선제압기술부여 | passive | ∅ | ∅ | equipped_unit | grant_skill | skill=기선제압 | while_equipped | medium | 아이템 장착 중 기술 부여
  - r4 | 장착시 장착 유닛의 유지비를 모두 유소울로 영구 변경한다 | on_equip | 장착 유닛이 무속성이 아님 | ∅ | equipped_unit | convert_soul | from=유지비;to=유소울;count=all;permanent=true | permanent | high | 아이템빌드업; 속성 유닛
  - r5 | 무속성 유닛에게 장착할 경우 유지비는 NCS소울로 변경됩니다 | on_equip | 장착 유닛이 무속성 | ∅ | equipped_unit | convert_soul | from=유지비;to=NCS소울;count=all;permanent=true | permanent | high | 아이템빌드업; 무속성 유닛은 NCS소울로 변경
  - r6 | 아군핸드 유닛1 공방체+1 | on_attack | AP ≥ 1 | ∅ | ally_hand_unit_one | modify_stats | ap=+1;dp=+1;hp=+1 | n_turns:1 | high | 블레스 효과
  - r7 | 적군이 아군보다 이하 레벨일 경우 데미지를 1 덜 받는다 | on_damaged | 상대 레벨 ≤ 자신 레벨 | ∅ | self | reduce_damage_taken | 1 | this_attack | medium | 기선제압 효과

### X02487 | 황금양털 | 아이템 | 카드 1장
- 효과문: +1 / +1 / +1 -5%
- 능력_규칙설명: 마일리지상점이동 / ◈ 아이템빌드업 : 장착시, 인커리지 상태 3턴 부여. / ▶ 인커리지 상태 : 적군 필드 유닛 수와 아군 필드 유닛 수의 차이만큼 공체 증가.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +1 / +1 / +1 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+1;dp=+1;hp=+1 | while_equipped | high | ∅
  - r2 | -5% | passive | ∅ | ∅ | equipped_unit | modify_coin | coin_rate=-5% | while_equipped | high | ∅
  - r3 | 장착시, 인커리지 상태 3턴 부여 | on_equip | ∅ | ∅ | equipped_unit | apply_status | status=인커리지상태 | n_turns:3 | high | 아이템빌드업
  - r4 | 적군 필드 유닛 수와 아군 필드 유닛 수의 차이만큼 공체 증가 | passive | 인커리지상태 보유 | ∅ | self | modify_stats | ap=+(적군 필드 유닛 수-아군 필드 유닛 수);hp=+(적군 필드 유닛 수-아군 필드 유닛 수) | n_turns:3 | medium | 인커리지상태 효과; 차이의 부호 적용 방식은 원문만으로 불명확

### X02488 | 잭나이프 | 아이템 | 카드 1장
- 효과문: +2 / +1 / 0 +5%
- 능력_규칙설명: 마일리지상점이동 / ◈ 아이템빌드업 : 장착시, 인커리지 상태 3턴 부여. / ▶ 인커리지 상태 : 적군 필드 유닛 수와 아군 필드 유닛 수의 차이만큼 공체 증가.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +2 / +1 / 0 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+2;dp=+1;hp=0 | while_equipped | high | ∅
  - r2 | +5% | passive | ∅ | ∅ | equipped_unit | modify_coin | coin_rate=+5% | while_equipped | high | ∅
  - r3 | 장착시, 인커리지 상태 3턴 부여 | on_equip | ∅ | ∅ | equipped_unit | apply_status | status=인커리지상태 | n_turns:3 | high | 아이템빌드업
  - r4 | 적군 필드 유닛 수와 아군 필드 유닛 수의 차이만큼 공체 증가 | passive | 인커리지상태 보유 | ∅ | self | modify_stats | ap=+(적군 필드 유닛 수-아군 필드 유닛 수);hp=+(적군 필드 유닛 수-아군 필드 유닛 수) | n_turns:3 | medium | 인커리지상태 효과; 차이의 부호 적용 방식은 원문만으로 불명확

### X02489 | 멀린의지팡이 | 아이템 | 카드 1장
- 효과문: +1 / +1 / 0 +10%
- 능력_규칙설명: 마일리지상점이동 / ◈ 아이템빌드업 : 장착시, 인커리지 상태 3턴 부여. / ▶ 인커리지 상태 : 적군 필드 유닛 수와 아군 필드 유닛 수의 차이만큼 공체 증가.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +1 / +1 / 0 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+1;dp=+1;hp=0 | while_equipped | high | ∅
  - r2 | +10% | passive | ∅ | ∅ | equipped_unit | modify_coin | coin_rate=+10% | while_equipped | high | ∅
  - r3 | 장착시, 인커리지 상태 3턴 부여 | on_equip | ∅ | ∅ | equipped_unit | apply_status | status=인커리지상태 | n_turns:3 | high | 아이템빌드업
  - r4 | 적군 필드 유닛 수와 아군 필드 유닛 수의 차이만큼 공체 증가 | passive | 인커리지상태 보유 | ∅ | self | modify_stats | ap=+(적군 필드 유닛 수-아군 필드 유닛 수);hp=+(적군 필드 유닛 수-아군 필드 유닛 수) | n_turns:3 | medium | 인커리지상태 효과; 차이의 부호 적용 방식은 원문만으로 불명확

### X02490 | 롱보우 | 아이템 | 카드 1장
- 효과문: +2 / +1 / +1
- 능력_규칙설명: 마일리지상점이동 / ◈ 아이템빌드업 : 장착시, 인커리지 상태 3턴 부여. / ▶ 인커리지 상태 : 적군 필드 유닛 수와 아군 필드 유닛 수의 차이만큼 공체 증가.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +2 / +1 / +1 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+2;dp=+1;hp=+1 | while_equipped | high | ∅
  - r2 | 장착시, 인커리지 상태 3턴 부여 | on_equip | ∅ | ∅ | equipped_unit | apply_status | status=인커리지상태 | n_turns:3 | high | 아이템빌드업
  - r3 | 적군 필드 유닛 수와 아군 필드 유닛 수의 차이만큼 공체 증가 | passive | 인커리지상태 보유 | ∅ | self | modify_stats | ap=+(적군 필드 유닛 수-아군 필드 유닛 수);hp=+(적군 필드 유닛 수-아군 필드 유닛 수) | n_turns:3 | medium | 인커리지상태 효과; 차이의 부호 적용 방식은 원문만으로 불명확

### X02491 | 솔로몬의반지 | 아이템 | 카드 1장
- 효과문: +3 / +1 / 0
- 능력_규칙설명: 마일리지상점이동 / ◈ 아이템빌드업 : 장착시, 인커리지 상태 3턴 부여. / ▶ 인커리지 상태 : 적군 필드 유닛 수와 아군 필드 유닛 수의 차이만큼 공체 증가.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +3 / +1 / 0 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+3;dp=+1;hp=0 | while_equipped | high | ∅
  - r2 | 장착시, 인커리지 상태 3턴 부여 | on_equip | ∅ | ∅ | equipped_unit | apply_status | status=인커리지상태 | n_turns:3 | high | 아이템빌드업
  - r3 | 적군 필드 유닛 수와 아군 필드 유닛 수의 차이만큼 공체 증가 | passive | 인커리지상태 보유 | ∅ | self | modify_stats | ap=+(적군 필드 유닛 수-아군 필드 유닛 수);hp=+(적군 필드 유닛 수-아군 필드 유닛 수) | n_turns:3 | medium | 인커리지상태 효과; 차이의 부호 적용 방식은 원문만으로 불명확

### X02492 | 니벨룽의반지 | 아이템 | 카드 1장
- 효과문: 0 / +1 / 0 C+1
- 능력_규칙설명: 마일리지상점이동 / ◈ 아이템빌드업 : 장착시, 인커리지 상태 3턴 부여. / ▶ 인커리지 상태 : 적군 필드 유닛 수와 아군 필드 유닛 수의 차이만큼 공체 증가.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 0 / +1 / 0 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=0;dp=+1;hp=0 | while_equipped | high | ∅
  - r2 | C+1 | passive | ∅ | ∅ | equipped_unit | modify_coin | coin=+1 | while_equipped | medium | C 의미 미확정; C/AC/DC/HC=코인 계열(사용자 확인 12-10)
  - r3 | 장착시, 인커리지 상태 3턴 부여 | on_equip | ∅ | ∅ | equipped_unit | apply_status | status=인커리지상태 | n_turns:3 | high | 아이템빌드업
  - r4 | 적군 필드 유닛 수와 아군 필드 유닛 수의 차이만큼 공체 증가 | passive | 인커리지상태 보유 | ∅ | self | modify_stats | ap=+(적군 필드 유닛 수-아군 필드 유닛 수);hp=+(적군 필드 유닛 수-아군 필드 유닛 수) | n_turns:3 | medium | 인커리지상태 효과; 차이의 부호 적용 방식은 원문만으로 불명확

### X02493 | 엑스칼리버 | 아이템 | 카드 1장
- 효과문: 0 / +1 / 0 AC+1 +5%
- 능력_규칙설명: 마일리지상점이동 / ◈ 아이템빌드업 : 장착시, 인커리지 상태 3턴 부여. / ▶ 인커리지 상태 : 적군 필드 유닛 수와 아군 필드 유닛 수의 차이만큼 공체 증가.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 0 / +1 / 0 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=0;dp=+1;hp=0 | while_equipped | high | ∅
  - r2 | AC+1 | passive | ∅ | ∅ | equipped_unit | modify_coin | ap_coin=+1 | while_equipped | medium | AC 의미 미확정; C/AC/DC/HC=코인 계열(사용자 확인 12-10)
  - r3 | +5% | passive | ∅ | ∅ | equipped_unit | modify_coin | coin_rate=+5% | while_equipped | high | ∅
  - r4 | 장착시, 인커리지 상태 3턴 부여 | on_equip | ∅ | ∅ | equipped_unit | apply_status | status=인커리지상태 | n_turns:3 | high | 아이템빌드업
  - r5 | 적군 필드 유닛 수와 아군 필드 유닛 수의 차이만큼 공체 증가 | passive | 인커리지상태 보유 | ∅ | self | modify_stats | ap=+(적군 필드 유닛 수-아군 필드 유닛 수);hp=+(적군 필드 유닛 수-아군 필드 유닛 수) | n_turns:3 | medium | 인커리지상태 효과; 차이의 부호 적용 방식은 원문만으로 불명확

### X02494 | 데스완드 | 아이템 | 카드 1장
- 효과문: +4 / 0 / 0 HC-1 -10% / 라이징좀비
- 능력_규칙설명: 라이징좀비 : 자신 파괴시, 자신의 공체를 영구히 1 감소시킨 후 좀비종족으로 변경하여(소속은 유지) 아군 핸드 빈공간 1에 재생성. / ▶ 해당 특수능력은 카드의 원본 능력치를 기준으로 하여 발동됩니다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +4 / 0 / 0 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+4;dp=0;hp=0 | while_equipped | high | ∅
  - r2 | HC-1 | passive | ∅ | ∅ | equipped_unit | modify_coin | hp_coin=-1 | while_equipped | medium | HC 의미 미확정; C/AC/DC/HC=코인 계열(사용자 확인 12-10)
  - r3 | -10% | passive | ∅ | ∅ | equipped_unit | modify_coin | coin_rate=-10% | while_equipped | high | ∅
  - r4 | 라이징좀비 | passive | ∅ | ∅ | equipped_unit | grant_skill | skill=라이징좀비 | while_equipped | medium | 아이템 장착 중 기술 부여
  - r5 | 자신의 공체를 영구히 1 감소시킨 후 | on_destroy | 자신 파괴 | ∅ | self | modify_stats | ap=-1;hp=-1 | permanent | high | 라이징좀비 효과; 원본 능력치 기준 발동
  - r6 | 좀비종족으로 변경하여(소속은 유지) | on_destroy | 자신 파괴 | ∅ | self | change_race | race=좀비;affiliation=유지 | permanent | high | 라이징좀비 효과
  - r7 | 아군 핸드 빈공간 1에 재생성 | on_destroy | 자신 파괴 | ∅ | own_player | create_card | card=자신;destination=ally_hand_empty_slot;count=1 | instant | medium | 라이징좀비 효과; 파괴 후 핸드에 재생성

### X02495 | 파이어루비 | 아이템 | 카드 1장
- 효과문: +1 / +1 / +3 / 헬피닉스
- 능력_규칙설명: 헬피닉스 : 자신 파괴시, 아군 백필드 불지옥의계곡을 용암동굴입구로 변경 후 아군 필드 빈 공간에 열사상태가 2턴 부여된 헬피닉스 소환. / ▶ 헬피닉스●●●●●○ 3+C5 / 2-C2 / 3+C5
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +1 / +1 / +3 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+1;dp=+1;hp=+3 | while_equipped | high | ∅
  - r2 | 헬피닉스 | passive | ∅ | ∅ | equipped_unit | grant_skill | skill=헬피닉스 | while_equipped | medium | 아이템 장착 중 기술 부여
  - r3 | 아군 백필드 불지옥의계곡을 용암동굴입구로 변경 | on_destroy | 자신 파괴 | ∅ | ally_backfield_terrain | transform_card | from=불지옥의계곡;to=용암동굴입구 | instant | high | 헬피닉스 효과
  - r4 | 아군 필드 빈 공간에 열사상태가 2턴 부여된 헬피닉스 소환 | on_destroy | 자신 파괴 | ∅ | ally_empty_slot | create_card | card=헬피닉스;soul_cost=●●●●●○;status=열사;n_turns:2;stats=3+C5/2-C2/3+C5 | instant | medium | 헬피닉스 소환; 원문에 제시된 소울·능력치 표기 보존

### X02496 | 일루젼미러 | 아이템 | 카드 1장
- 효과문: +1 / +1 / +2 +5% / 일루전미러
- 능력_규칙설명: 일루젼미러 : 자신 파괴시, 아군 핸드 빈공간 수에 따라 아군 필드 빈공간 1에 일루젼종족 유닛 소환. / 0 : 환상낚시꾼●●●○○,마법숙련,3+3C1 / 0+C1 / 6+C1. / 1~2 : 미스틱세이지●○○,기술간파, 3 / 0+2C1 / 6. / 3~4 : 워터비스트B●●●○,흡혈공격, 2x2C2 / 0+C1 / 5+C1. / 5~6 : 듀드티●●●○○○,초음파, 6+2C2 / 1+C1 / 6
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +1 / +1 / +2 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+1;dp=+1;hp=+2 | while_equipped | high | ∅
  - r2 | +5% | passive | ∅ | ∅ | equipped_unit | modify_coin | coin_rate=+5% | while_equipped | high | ∅
  - r3 | 일루전미러 | passive | ∅ | ∅ | equipped_unit | grant_skill | skill=일루전미러 | while_equipped | medium | 아이템 장착 중 기술 부여
  - r4 | 아군 핸드 빈공간 수에 따라 아군 필드 빈공간 1에 일루젼종족 유닛 소환 | on_destroy | 자신 파괴 | ∅ | ally_empty_slot | create_card | by_hand_empty_spaces=0:환상낚시꾼(●●●○○;마법숙련;3+3C1/0+C1/6+C1)¦1-2:미스틱세이지(●○○;기술간파;3/0+2C1/6)¦3-4:워터비스트B(●●●○;흡혈공격;2x2C2/0+C1/5+C1)¦5-6:듀드티(●●●○○○;초음파;6+2C2/1+C1/6) | instant | medium | 일루전미러 효과; 핸드 빈 공간 수별 소환 카드

### X02497 | 캣대거 | 아이템 | 카드 1장
- 효과문: 0 / +1 / +3 / 캣송
- 능력_규칙설명: 캣송 : 자신 파괴시, 아군 백필드에 동물의휴식처가 존재하면 동물의휴식처 개수에 따라 아군 필드 다음 위치에 캣종족 유닛 소환. / 1 : 캣히어로●○○,용맹공격,4+3C1/1-C1/4+C1). / 2 : 와일드캣●●○○,용맹공격,3+C4/▲0/6. / 3 : 아리에츠●●○○○,7+C1/3-2C2/5+C1. / 4이상 : 아리에츠A●●○○○,공포공격,▼9-2C2/0/7+C2
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 0 / +1 / +3 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=0;dp=+1;hp=+3 | while_equipped | high | ∅
  - r2 | 캣송 | passive | ∅ | ∅ | equipped_unit | grant_skill | skill=캣송 | while_equipped | medium | 아이템 장착 중 기술 부여
  - r3 | 아군 백필드에 동물의휴식처가 존재하면 동물의휴식처 개수에 따라 아군 필드 다음 위치에 캣종족 유닛 소환 | on_destroy | 자신 파괴; 동물의휴식처 존재 | ∅ | next_ally_field_unit | create_card | by_동물의휴식처_count=1:캣히어로(●○○;용맹공격;4+3C1/1-C1/4+C1)¦2:와일드캣(●●○○;용맹공격;3+C4/▲0/6)¦3:아리에츠(●●○○○;7+C1/3-2C2/5+C1)¦4+:아리에츠A(●●○○○;공포공격;▼9-2C2/0/7+C2) | instant | medium | 캣송 효과; 다음 위치 소환

### X02498 | 타임하프 | 아이템 | 카드 1장
- 효과문: 0 / ▲1 / +3 +5% / 타임리커버
- 능력_규칙설명: 타임리커버 : 자신 파괴시, 아군 소각장에 아이템이 존재하면 아군 필드 다음위치에 수리도구를 장착한 클락아울 소환. / ★ 수리도구 : ●●●, +2 / 0 / 0 HC+2. / ★ 클락아울 : ●○, 1+1C3 / 1 / 4+C1
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 0 / ▲1 / +3 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=0;dp=▲1;hp=+3 | while_equipped | high | ∅
  - r2 | +5% | passive | ∅ | ∅ | equipped_unit | modify_coin | coin_rate=+5% | while_equipped | high | ∅
  - r3 | 타임리커버 | passive | ∅ | ∅ | equipped_unit | grant_skill | skill=타임리커버 | while_equipped | medium | 아이템 장착 중 기술 부여
  - r4 | 아군 소각장에 아이템이 존재하면 아군 필드 다음위치에 수리도구를 장착한 클락아울 소환 | on_destroy | 자신 파괴; 아군 소각장에 아이템 존재 | ∅ | next_ally_field_unit | create_card | card=클락아울;equip=수리도구;수리도구=●●●,+2/0/0,HC+2;클락아울=●○,1+1C3/1/4+C1 | instant | medium | 타임리커버 효과; 다음 위치 소환

### X02499 | 자이언트홀 | 아이템 | 카드 1장
- 효과문: +2 / 0 / +2 +15% / 머스쇼크
- 능력_규칙설명: 어스쇼크 : 자신 파괴시, 아군의 LP 수치에 따라 아군 필드 다음위치에 샌드소속 유닛을 소환. / 0 : 바위정령C●●,석화공격,1+4C1 / 3-3C1 / 1+C1. / 1 : 언더데저트●○○,컨슘,1+C5/2/4. / 2 : 어스킹●○○○,4+2C2 / 0+C2 / 5+C2. / 3이상 : 샌드스태츄●●○○○,4+C4/*2/4+C5
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +2 / 0 / +2 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+2;dp=0;hp=+2 | while_equipped | high | ∅
  - r2 | +15% | passive | ∅ | ∅ | equipped_unit | modify_coin | coin_rate=+15% | while_equipped | high | ∅
  - r3 | 머스쇼크 | passive | ∅ | ∅ | equipped_unit | grant_skill | skill=머스쇼크 | while_equipped | low | 효과문은 머스쇼크; 능력_규칙설명은 어스쇼크로 표기 불일치
  - r4 | 아군의 LP 수치에 따라 아군 필드 다음위치에 샌드소속 유닛을 소환 | on_destroy | 자신 파괴 | ∅ | next_ally_field_unit | create_card | by_LP=0:바위정령C(●●;석화공격;1+4C1/3-3C1/1+C1)¦1:언더데저트(●○○;컨슘;1+C5/2/4)¦2:어스킹(●○○○;4+2C2/0+C2/5+C2)¦3+:샌드스태츄(●●○○○;4+C4/*2/4+C5) | instant | low | 능력_규칙설명은 어스쇼크로 표기; 효과문 기술명 머스쇼크와 불일치; 아군 LP 수치별 소환 카드

### X02500 | 라브릭스타 | 아이템 | 카드 1장
- 효과문: +1 / 0 / +2 HC+1 +5% / 글리터윈드
- 능력_규칙설명: 글리터윈드 : 자신 파괴시, 적군 핸드 1번 카드의 속성에 따라 아군 필드 다음 위치에 유닛을 소환. / 암,불,물,대지 : 악령퇴치자B●●●○○,기선제압,2+3C2 / 0=C1 / 6+C1. / 숲,금속,빛,무 : 빛의무녀●●○○,3+2C2 / 0 / 6
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +1 / 0 / +2 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+1;dp=0;hp=+2 | while_equipped | high | ∅
  - r2 | HC+1 | passive | ∅ | ∅ | equipped_unit | modify_coin | hp_coin=+1 | while_equipped | medium | HC 의미 미확정; 원문 약어의 의미와 실행 효과 미확정; 원문 값 보존; C/AC/DC/HC=코인 계열(사용자 확인 12-10)
  - r3 | +5% | passive | ∅ | ∅ | equipped_unit | modify_coin | coin_rate=+5% | while_equipped | medium | 원문의 +%를 코인 확률 증감으로 임시 해석; 정확한 퍼센트 항목은 원문에 명시되지 않음
  - r4 | 글리터윈드 | passive | ∅ | ∅ | equipped_unit | grant_skill | skill=글리터윈드 | while_equipped | medium | 아이템 장착 중 기술 부여
  - r5 | 적군 핸드 1번 카드의 속성에 따라 아군 필드 다음 위치에 유닛을 소환 | on_destroy | 자신 파괴 | ∅ | next_ally_field_unit | create_card | by_enemy_hand_card_1_attribute=암,불,물,대지:악령퇴치자B(●●●○○;기선제압;2+3C2/0=C1/6+C1);숲,금속,빛,무:빛의무녀(●●○○;3+2C2/0/6) | instant | medium | 글리터윈드 효과; 다음 위치 소환

### X02501 | 할로윈바스켓 | 아이템 | 카드 1장
- 효과문: 0 / 0 / +1 AC+2 / ※ 무속성 위치 소속 유닛 장착시 / 중급생명회복 상태를 무한턴 부여
- 능력_규칙설명: 마일리지상점이동 / ※ 아이템빌드업 : 무속성의 위치 소속 유닛에게 장착시, 중급생명회복 상태(HP+2)를 무한턴 부여한다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 0 / 0 / +1 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=0;dp=0;hp=+1 | while_equipped | high | ∅
  - r2 | AC+2 | passive | ∅ | ∅ | equipped_unit | modify_coin | ap_coin=+2 | while_equipped | medium | AC 의미 미확정; 원문 약어의 의미와 실행 효과 미확정; 원문 값 보존; C/AC/DC/HC=코인 계열(사용자 확인 12-10)
  - r3 | 중급생명회복 상태를 무한턴 부여 | on_equip | 장착 유닛 속성=무; 소속=위치 | ∅ | equipped_unit | apply_status | status=중급생명회복 | persistent | medium | '위치 소속'을 소속값으로 해석했으나 정확한 분류 기준은 확인 필요; 기간정리1210:R0
  - r4 | 중급생명회복 상태(HP+2) | passive | 중급생명회복 상태 보유 | ∅ | equipped_unit | modify_stats | hp=+2 | persistent | high | 중급생명회복 상태 효과; 기간정리1210:R0

### X02502 | 승리의팬던트 | 아이템 | 카드 1장
- 효과문: +2 / 0 / +1 / 환상폭발기술
- 능력_규칙설명: 마일리지상점이동 / 환상폭발 : 자신 파괴시, 상대가 상태보유 유닛이면 파괴.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +2 / 0 / +1 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+2;dp=0;hp=+1 | while_equipped | high | ∅
  - r2 | 환상폭발기술 | passive | ∅ | ∅ | equipped_unit | grant_skill | skill=환상폭발 | while_equipped | medium | 아이템 장착 중 기술 부여
  - r3 | 상대가 상태보유 유닛이면 파괴 | on_destroy | 자신 파괴; 상대가 상태 보유 유닛 | ∅ | opponent | destroy | ∅ | instant | high | 환상폭발 효과

### X02505 | 검은마법서 | 아이템 | 카드 1장
- 효과문: +2 / -1 / +2 -5% / 기술봉쇄능력/자이언트킬링 / ※그레미어 소속 유닛 장착시 / 하향, 고정 기호를 영구제거한 후 / 클랜 상태 3턴 부여
- 능력_규칙설명: 마일리지상점이동 / 기술봉쇄 : AP 1 이상으로 공격시 상대의 특수기술이 일반기술로 바뀐다. / 자이언트킬링 : 자신 파괴시, 상대 유닛의 공방체 합이 20 초과이면 상대 유닛도 함께 파괴. / ▶ 해당 아이템은 1차 강화능력을 보유하고 있습니다. / ★ 1차 강화능력 : 핸드에서 소각장으로 버릴 경우 사용가능한 무소울 1을 생성합니다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +2 / -1 / +2 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+2;dp=-1;hp=+2 | while_equipped | high | ∅
  - r2 | -5% | passive | ∅ | ∅ | equipped_unit | modify_coin | coin_rate=-5% | while_equipped | medium | 원문의 +%를 코인 확률 증감으로 임시 해석; 정확한 퍼센트 항목은 원문에 명시되지 않음
  - r3 | 기술봉쇄능력 | passive | ∅ | ∅ | equipped_unit | grant_skill | skill=기술봉쇄 | while_equipped | medium | 아이템 장착 중 기술 부여
  - r4 | 자이언트킬링 | passive | ∅ | ∅ | equipped_unit | grant_skill | skill=자이언트킬링 | while_equipped | medium | 아이템 장착 중 기술 부여
  - r5 | 상대의 특수기술이 일반기술로 바뀐다 | on_attack | AP ≥ 1 | ∅ | opponent | replace_skill | skill=일반공격 | n_turns:1 | high | 기술봉쇄 효과
  - r6 | 자신 파괴시, 상대 유닛의 공방체 합이 20 초과이면 상대 유닛도 함께 파괴 | on_destroy | 자신 파괴; 상대 유닛 AP+DP+HP > 20 | ∅ | opponent | destroy | ∅ | instant | high | 자이언트킬링 효과
  - r7 | 하향, 고정 기호를 영구제거한 후 | on_equip | 장착 유닛 소속=그레미어 | ∅ | equipped_unit | remove_symbol | symbols=하향,고정;permanent=true | permanent | medium | 아이템빌드업; 하향·고정 기호 영구 제거
  - r8 | 클랜 상태 3턴 부여 | on_equip | 장착 유닛 소속=그레미어 | ∅ | equipped_unit | apply_status | status=클랜상태 | n_turns:3 | high | 아이템빌드업; 상태 부여만 원문에 명시되고 상태별 수치표는 이 effect_id 원문에 없음
  - r9 | 핸드에서 소각장으로 버릴 경우 사용가능한 무소울 1을 생성합니다 | on_discard | 자신의 핸드에서 소각장으로 이동 | ∅ | own_player | generate_soul | type=무소울;count=1;usable=true | instant | high | 1차 강화능력

### X02506 | 하피의깃털 | 아이템 | 카드 1장
- 효과문: +1 / 0 / +2 AC+1 / 기술봉쇄능력/자이언트킬링 / ※로드 종족 유닛 장착시 / 하향, 고정 기호를 영구제거한 후 / 스피시즈 상태 3턴 부여
- 능력_규칙설명: 마일리지상점이동 / 기술봉쇄 : AP 1 이상으로 공격시 상대의 특수기술이 일반기술로 바뀐다. / 자이언트킬링 : 자신 파괴시, 상대 유닛의 공방체 합이 20 초과이면 상대 유닛도 함께 파괴. / ▶ 해당 아이템은 1차 강화능력을 보유하고 있습니다. / ★ 1차 강화능력 : 핸드에서 소각장으로 버릴 경우 사용가능한 무소울 1을 생성합니다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +1 / 0 / +2 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+1;dp=0;hp=+2 | while_equipped | high | ∅
  - r2 | AC+1 | passive | ∅ | ∅ | equipped_unit | modify_coin | ap_coin=+1 | while_equipped | medium | 능력치 약어 의미 미확정; 원문 약어의 의미와 실행 효과 미확정; 원문 값 보존; C/AC/DC/HC=코인 계열(사용자 확인 12-10)
  - r3 | 기술봉쇄능력 | passive | ∅ | ∅ | equipped_unit | grant_skill | skill=기술봉쇄 | while_equipped | medium | 아이템 장착 중 기술 부여
  - r4 | 자이언트킬링 | passive | ∅ | ∅ | equipped_unit | grant_skill | skill=자이언트킬링 | while_equipped | medium | 아이템 장착 중 기술 부여
  - r5 | 상대의 특수기술이 일반기술로 바뀐다 | on_attack | AP ≥ 1 | ∅ | opponent | replace_skill | skill=일반공격 | n_turns:1 | high | 기술봉쇄 효과
  - r6 | 자신 파괴시, 상대 유닛의 공방체 합이 20 초과이면 상대 유닛도 함께 파괴 | on_destroy | 자신 파괴; 상대 유닛 AP+DP+HP > 20 | ∅ | opponent | destroy | ∅ | instant | high | 자이언트킬링 효과
  - r7 | 하향, 고정 기호를 영구제거한 후 | on_equip | 장착 유닛 종족=로드 | ∅ | equipped_unit | remove_symbol | symbols=하향,고정;permanent=true | permanent | medium | 아이템빌드업; 하향·고정 기호 영구 제거
  - r8 | 스피시즈 상태 3턴 부여 | on_equip | 장착 유닛 종족=로드 | ∅ | equipped_unit | apply_status | status=스피시즈상태 | n_turns:3 | high | 아이템빌드업; 상태 부여만 원문에 명시되고 상태별 수치표는 이 effect_id 원문에 없음
  - r9 | 핸드에서 소각장으로 버릴 경우 사용가능한 무소울 1을 생성합니다 | on_discard | 자신의 핸드에서 소각장으로 이동 | ∅ | own_player | generate_soul | type=무소울;count=1;usable=true | instant | high | 1차 강화능력

### X02507 | 얼음정령상 | 아이템 | 카드 1장
- 효과문: +1 / 0 / +2 +5% / 기술봉쇄능력/자이언트킬링 / ※머메이드 종족 유닛 장착시 / 하향, 고정 기호를 영구제거한 후 / 스피시즈 상태 3턴 부여
- 능력_규칙설명: 마일리지상점이동 / 기술봉쇄 : AP 1 이상으로 공격시 상대의 특수기술이 일반기술로 바뀐다. / 자이언트킬링 : 자신 파괴시, 상대 유닛의 공방체 합이 20 초과이면 상대 유닛도 함께 파괴. / ▶ 해당 아이템은 1차 강화능력을 보유하고 있습니다. / ★ 1차 강화능력 : 핸드에서 소각장으로 버릴 경우 사용가능한 무소울 1을 생성합니다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +1 / 0 / +2 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+1;dp=0;hp=+2 | while_equipped | high | ∅
  - r2 | +5% | passive | ∅ | ∅ | equipped_unit | modify_coin | coin_rate=+5% | while_equipped | medium | 원문의 +%를 코인 확률 증감으로 임시 해석; 정확한 퍼센트 항목은 원문에 명시되지 않음
  - r3 | 기술봉쇄능력 | passive | ∅ | ∅ | equipped_unit | grant_skill | skill=기술봉쇄 | while_equipped | medium | 아이템 장착 중 기술 부여
  - r4 | 자이언트킬링 | passive | ∅ | ∅ | equipped_unit | grant_skill | skill=자이언트킬링 | while_equipped | medium | 아이템 장착 중 기술 부여
  - r5 | 상대의 특수기술이 일반기술로 바뀐다 | on_attack | AP ≥ 1 | ∅ | opponent | replace_skill | skill=일반공격 | n_turns:1 | high | 기술봉쇄 효과
  - r6 | 자신 파괴시, 상대 유닛의 공방체 합이 20 초과이면 상대 유닛도 함께 파괴 | on_destroy | 자신 파괴; 상대 유닛 AP+DP+HP > 20 | ∅ | opponent | destroy | ∅ | instant | high | 자이언트킬링 효과
  - r7 | 하향, 고정 기호를 영구제거한 후 | on_equip | 장착 유닛 종족=머메이드 | ∅ | equipped_unit | remove_symbol | symbols=하향,고정;permanent=true | permanent | medium | 아이템빌드업; 하향·고정 기호 영구 제거
  - r8 | 스피시즈 상태 3턴 부여 | on_equip | 장착 유닛 종족=머메이드 | ∅ | equipped_unit | apply_status | status=스피시즈상태 | n_turns:3 | high | 아이템빌드업; 상태 부여만 원문에 명시되고 상태별 수치표는 이 effect_id 원문에 없음
  - r9 | 핸드에서 소각장으로 버릴 경우 사용가능한 무소울 1을 생성합니다 | on_discard | 자신의 핸드에서 소각장으로 이동 | ∅ | own_player | generate_soul | type=무소울;count=1;usable=true | instant | high | 1차 강화능력
