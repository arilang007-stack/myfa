# REVIEW_056 — 효과 20개 재검수 (X06340 ~ X06387, 종류: 마법)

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
- 보고 형식(한 줄): `REVIEW_056 완료. ID 20/20, OK a / FIX b / ASK c, 불확실: X0….`
- 이 파일에 있는 ID만 다룬다. 다른 ID·다른 파일의 내용을 가져와 섞지 않는다.

## 줄 표기법
현재 줄은 `r번호 | source_span | trigger | condition | cost | target | operation | value | duration | confidence | note` 순서다. `∅`는 빈칸이다. 원문의 `/`는 카드 위 줄바꿈 자리이므로 문장을 이어서 읽는다.

---

### X06340 | 동방상륙 | 마법 | 카드 1장
- 효과문: 아군 백필드 "용궁" 지형 수 절반 / (내림)만큼 아군 필드 유닛 전체 / 의 AP/HP를 증가시킨 후(최대4) / 아군 백필드 "용궁"이 1이상이면 / 아군 다음턴 생성 물소울 2 증가. / "용궁"이 2이상이면 추가로 아군 / LP를 1 증가시킨다.
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 아군 백필드 "용궁" 지형 수 절반 / (내림)만큼 아군 필드 유닛 전체 / 의 | activated | ∅ | ∅ | all_allies | modify_stats | ap=+min(4,floor(아군 백필드 용궁 수/2));hp=동일 증가 | n_turns:1 | high | ∅
  - r2 |  AP/HP를 증가시킨 후(최대4) / 아군 백필드 "용궁"이 1이상이면 / 아군 다음턴 | activated | 아군 백필드 용궁≥1 | ∅ | own_player | generate_soul | water_soul=+2;timing=다음 턴 생성량 | instant | high | ∅
  - r3 |  생성 물소울 2 증가. / "용궁"이 2이상이면 추가로 아군 / LP를 1 증가시킨다. | activated | 아군 백필드 용궁≥2 | ∅ | own_player | modify_life | life=+1 | instant | high | ∅

### X06342 | 어명 | 마법 | 카드 1장
- 효과문: 아군 백필드 "고성" 지형 수만큼 / (최대 4)의 적 필드 유닛의 기술 / 을 일반공격기술로 변경하고, / 아군 필드 금속속성 유닛 1,2의 / AP/HP를 아군 백필드 "고성" / 지형 수만큼 증가시킨다.
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 아군 백필드 "고성" 지형 수만큼 / (최대 4)의 적 필드 유닛의 기술 / 을 일반공격기술로 변경하고, | activated | ∅ | ∅ | all_enemies | replace_skill | skill=일반공격;count=min(4,아군 백필드 고성 지형 수);target=적 필드 유닛 | n_turns:1 | high | ∅
  - r2 |  / 아군 필드 금속속성 유닛 1,2의 / AP/HP를 아군 백필드 "고성" / 지형 수만큼 증가시킨다. | activated | ∅ | ∅ | ally_field_unit_1 | modify_stats | ap=+아군 백필드 고성 지형 수;hp=동일 증가;targets=아군 금속속성 유닛1,2 | n_turns:1 | high | ∅

### X06343 | 토지신령굿 | 마법 | 카드 1장
- 효과문: 코인증여상태 1턴 부여된 "지령" / 을 아군핸드 빈공간수 절반(올림 / )만큼 아군 필드 다음 위치 소환. / ※ 발동시 아군 핸드 또는 필드에 / 이름 수가 1인 유닛이 존재하면, / 아군 핸드 빈공간에 "놈" 유닛 1 / 을 추가로 생성한다.
- 능력_규칙설명: 지령(랭크없음) : ●, 매료공격, 0+3C1 / 0 / 4-C1. / 놈 : ●, 무기봉쇄, 1+2C1 / 0 / 3. / ★ 코인증여 상태 : 유닛의 코인 수가 2개 증가된다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 코인증여상태 1턴 부여된 "지령" / 을 아군핸드 빈공간수 절반(올림 / )만큼 아군 | activated | ∅ | ∅ | next_ally_field_unit | create_card | card=지령;count=ceil(아군 핸드 빈공간 수/2);position=next | instant | high | ∅
  - r2 |  필드 다음 위치 소환. / ※ 발동시 아군 핸드 또는 필드에 / 이름 수가 1인 | activated | ∅ | ∅ | next_ally_field_unit | apply_status | status=코인증여;targets=소환된 지령 | n_turns:1 | high | 코인 수 +2
  - r3 |  유닛이 존재하면, / 아군 핸드 빈공간에 "놈" 유닛 1 / 을 추가로 생성한다. | activated | 아군 핸드/필드에 이름 글자 수 1인 유닛 존재 | ∅ | ally_hand_all | create_card | card=놈;count=1;destination=아군 핸드 빈공간 | instant | high | ∅

### X06347 | 버닝래빗 | 마법 | 카드 1장
- 효과문: 아군 필드 화염공격기술 유닛 수 / 만큼 화염공격기술이고 AP가 영 / 구히 3 증가한 "파이어래빗"을 아 / 군 필드 다음 위치에 소환하고, / 아군 필드 광분공격기술 유닛 수 / 만큼 광분공격기술이고 HP가 영 / 구히 1 증가한 "파이어래빗"을 아 / 군 필드 다음 위치에 소환한다.
- 능력_규칙설명: ★ 화염공격 : AP 1 이상으로 공격시 상대는 DP-1, HP-1 (DP에 막힐 시 무효). / ★ 광분공격 : 공격시 자신의 HP=1, 감소한 HP가 AP에 더해진다 (추가데미지). / ▶ 파이어래빗 : ●○, 2xC3 / 1xC2 / 3
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 아군 필드 화염공격기술 유닛 수 / 만큼 화염공격기술이고 AP가 영 / | activated | ∅ | ∅ | next_ally_field_unit | create_card | card=파이어래빗;count=아군 필드 화염공격기술 유닛 수;skill=화염공격;ap_bonus=+3;position=next | instant | high | ∅
  - r2 |  구히 3 증가한 "파이어래빗"을 아 / 군 필드 다음 위치에 소환하고, | activated | ∅ | ∅ | next_ally_field_unit | modify_stats | ap=+3;filter=첫 번째 생성된 파이어래빗 | n_turns:1 | high | 기간정리1210:R2/Q3
  - r3 |  / 아군 필드 광분공격기술 유닛 수 / 만큼 광분공격기술이고 HP가 영 | activated | ∅ | ∅ | next_ally_field_unit | create_card | card=파이어래빗;count=아군 필드 광분공격기술 유닛 수;skill=광분공격;hp_bonus=+1;position=next | instant | high | ∅
  - r4 |  / 구히 1 증가한 "파이어래빗"을 아 / 군 필드 다음 위치에 소환한다. | activated | ∅ | ∅ | next_ally_field_unit | modify_stats | hp=+1;filter=두 번째 생성된 파이어래빗 | n_turns:1 | high | 기간정리1210:R2/Q3

### X06351 | 위험한영역 | 마법 | 카드 1장
- 효과문: 아군 필드 호드 종족 유닛 존재시 / 아군 필드 유닛을 모두 소멸시킨 / 후 소멸된 아군필드 호드종족 유 / 닛 수만큼의 적 필드 유닛도 함께 / 소멸시킨 후, 소멸한 유닛수 합만 / 큼인 유지턴의 광폭화 상태가 부 / 여된 "오우거치프" 1을 아군 필드 / 맨 뒤에 행동가능으로 소환한다.
- 능력_규칙설명: ▶ 오우거치프 : ●○○○○, 트라이브오라, 포인트배리어, 5xC2 / 2 / 7+C2
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 아군 필드 유닛을 모두 소멸시킨 후 | activated | 아군 필드에 호드 종족 존재 | ∅ | all_allies | destroy | 소멸 | instant | high | 재작업1210(Opus)
  - r2 | 소멸된 아군필드 호드종족 유닛 수만큼의 적 필드 유닛도 함께 소멸 | activated | ∅ | ∅ | all_enemies | destroy | 소멸;count=소멸된 아군 호드 수;order=적 필드 앞에서부터 | instant | high | 대상 순서 앞에서부터(사용자 확인 12-10)
  - r3 | "오우거치프" 1을 아군 필드 맨 뒤에 행동가능으로 소환한다 | activated | ∅ | ∅ | last_ally_field_unit | create_card | card=오우거치프;status=행동가능 | instant | high | 재작업1210(Opus)
  - r4 | 소멸한 유닛수 합만큼인 유지턴의 광폭화 상태가 부여된 | activated | 소환된 오우거치프 | ∅ | last_ally_field_unit | apply_status | status=광폭화;turns=소멸 유닛 수 합 | variable_turns | high | 재작업1210(Opus)

### X06356 | 놀의돌격 | 마법 | 카드 1장
- 효과문: 아군 필드 놀 종족 유닛 수×2만 / 큼 적 필드 유닛 1, 2에게 각각 / HP 데미지를 준 후 아군 필드 놀 / 종족 유닛 1, 2,3 에게 코인증여 / 상태를 2턴간 부여한다.
- 능력_규칙설명: ★ 코인증여 상태 : 유닛의 코인 수가 2개 증가된다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 아군 필드 놀 종족 유닛 수×2만 / 큼 적 필드 유닛 1, 2에게 각각 / HP 데미지를 | activated | ∅ | ∅ | enemy_field_unit_1 | deal_damage | hp=아군 필드 놀 종족 유닛 수×2;targets=적 필드 유닛1,2 | instant | high | ∅
  - r2 |  준 후 아군 필드 놀 / 종족 유닛 1, 2,3 에게 코인증여 / 상태를 2턴간 부여한다. | activated | ∅ | ∅ | ally_field_unit_1 | apply_status | status=코인증여;targets=아군 필드 놀 종족 유닛1,2,3 | n_turns:2 | high | 코인 수 +2

### X06361 | 필드전개 | 마법 | 카드 1장
- 효과문: 아군 필드 맨 뒤 유닛 1에게 리크 / 리에이트 공격기술을 영구히 부여 / 한 후 아군 핸드에 아이템 카드가 / 존재하면 적 필드 유닛 1,2 각각 / AP/HP를 3씩 감소시킨다.
- 능력_규칙설명: ★ 리크리에이트 : AP 1 이상으로 공격시 아군 소각장 맨 위 아이템 1을 자신에게 장착한다.▶ 소각장에 위치한 아이템을 원래의 능력치로 이용합니다(기호제외).
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 아군 필드 맨 뒤 유닛 1에게 리크 / 리에이트 공격기술을 영구히 부여 / 한 후 아군 | activated | ∅ | ∅ | last_ally_field_unit | grant_skill | skill=리크리에이트(공격기술) | permanent | high | ∅
  - r2 |  핸드에 아이템 카드가 / 존재하면 적 필드 유닛 1,2 각각 / AP/HP를 3씩 감소시킨다. | activated | 아군 핸드에 아이템 카드 존재 | ∅ | enemy_field_unit_1 | modify_stats | ap=-3;hp=-3;targets=적 필드 유닛1,2 | n_turns:1 | high | ∅

### X06364 | 검집의파편 | 마법 | 카드 1장
- 효과문: 아군 백필드 "왕궁폐허" 수만큼의 / 적 필드 유닛의 DP-2, HP-2 후 / 일반공격기술을 부여하고 대상 유 / 닛 수가 2이하이면 일반공격기술 / 대신 솔감소기술을 부여한다.
- 능력_규칙설명: ★ 솔감소 : AP 1 이상 공격 시, 아군 다음턴 생성 소울 1 감소.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 아군 백필드 "왕궁폐허" 수만큼의 / 적 필드 유닛의 DP-2, | activated | ∅ | ∅ | enemy_field_unit_1 | modify_stats | dp=-2;hp=-2;count=아군 백필드 왕궁폐허 수 | n_turns:1 | high | ∅
  - r2 |  HP-2 후 / 일반공격기술을 부여하고 대상 유 / 닛 | activated | ∅ | ∅ | enemy_field_unit_1 | grant_skill | skill=일반공격;count=아군 백필드 왕궁폐허 수 | n_turns:1 | high | ∅
  - r3 |  수가 2이하이면 일반공격기술 / 대신 솔감소기술을 부여한다. | activated | 대상 적 유닛 수≤2 | ∅ | enemy_field_unit_1 | replace_skill | skill=솔감소;instead_of=일반공격;count=대상 유닛 수 | n_turns:1 | high | 솔감소는 아군 다음턴 생성 소울 1 감소

### X06367 | 마력돌풍지대 | 마법 | 카드 1장
- 효과문: 아군 백필드 "동트는사막" 수 +2 / 이하인 레벨의 적 필드 마법 1을 / 파괴한 후 적 필드 유닛 전체에게 / 파괴한 마법의 레벨만큼 각각 방 / 체 단계별 데미지를 준다.
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 아군 백필드 "동트는사막" 수 +2 / 이하인 레벨의 적 필드 마법 1을 / 파괴한 후 | activated | 적 필드 마법1 레벨≤아군 백필드 동트는사막 수+2 | ∅ | enemy_field_unit_1 | destroy | card=적 필드 마법1 | instant | high | ∅
  - r2 |  적 필드 유닛 전체에게 / 파괴한 마법의 레벨만큼 각각 방 / 체 단계별 데미지를 준다. | activated | 적 필드 마법 파괴 성공 | ∅ | all_enemies | deal_damage | damage=파괴한 마법 레벨;method=방체 단계별 | instant | high | ∅

### X06369 | 떡방아질 | 마법 | 카드 1장
- 효과문: 적 백필드에 LP=0 지형이 있으면 / 적 백필드 LP=0인 지형 1을 파괴. / 적 백필드에 LP=0 지형이 없으면 / 아군 핸드슬롯 카드 1을 영구히 / 1레벨(NCS)인 "달토끼"로 교체.
- 능력_규칙설명: 마일리지상점이동 / ★ 달토끼 : 달부수기, 4 +C1 / 0 +C1 / 2 -C1
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 적 백필드에 LP=0 지형이 있으면 / 적 백필드 LP=0인 지형 1을 파괴. / 적 백필드에 | activated | 적 백필드에 LP=0 지형 존재 | ∅ | enemy_player | destroy | card=적 백필드 LP=0 지형1 | instant | high | ∅
  - r2 |  LP=0 지형이 없으면 / 아군 핸드슬롯 카드 1을 영구히 / 1레벨(NCS)인 "달토끼"로 교체. | activated | 적 백필드에 LP=0 지형 없음 | ∅ | ally_hand_all | transform_card | card=아군 핸드 슬롯1;to=달토끼;level=1;soul=NCS | permanent | high | ∅

### X06370 | 좌절금지 | 마법 | 카드 1장
- 효과문: 아군 필드 유닛 1,2,3에게 코인지 / 원 상태를 4턴간 부여하고, 하급 / 강화, 하급생명회복 상태를 1턴간 / 부여한 후 아군 핸드 슬롯 1에 카 / 드가 존재하면 아군 필드에 맨 뒤 / 에 위치한 유닛 1에게 방어이용/ / 기선제압 기술을 영구히 부여한다
- 능력_규칙설명: ★ 코인지원 : 상태 발동시, 자신 +코인은 증가하고, -코인은 감소한다. / ★ 하급강화 상태 : AP+2. / ★ 하급생명회복 상태 : HP+1. / ★ 방어이용 : AP 1 이상으로 공격시 상대의 DP를 자신의 AP에 더해 HP를 직접 공격한다. / ★ 기선제압 : 적군이 아군보다 이하 레벨인 경우 상대 AP로 인한 데미지를 1 덜 받는다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 아군 필드 유닛 1,2,3에게 코인지 / 원 상태를 4턴간 부여하고, | activated | ∅ | ∅ | ally_field_unit_1 | apply_status | status=코인지원;targets=아군 필드 유닛1,2,3 | n_turns:4 | high | ∅
  - r2 |  하급 / 강화, 하급생명회복 상태를 1턴간 / 부여한 후 아군 | activated | ∅ | ∅ | ally_field_unit_1 | apply_status | status=하급강화;targets=아군 필드 유닛1,2,3 | n_turns:1 | high | AP+2
  - r3 |  핸드 슬롯 1에 카 / 드가 존재하면 아군 필드에 맨 뒤 / 에 | activated | ∅ | ∅ | ally_field_unit_1 | apply_status | status=하급생명회복;targets=아군 필드 유닛1,2,3 | n_turns:1 | high | HP+1
  - r4 |  위치한 유닛 1에게 방어이용/ / 기선제압 기술을 영구히 부여한다 | activated | 아군 핸드 슬롯1에 카드 존재 | ∅ | last_ally_field_unit | grant_skill | skill=방어이용;skill2=기선제압 | permanent | high | 아군 필드 맨 뒤 유닛

### X06371 | 꿈꾸는소녀들 | 마법 | 카드 1장
- 효과문: 적 필드 유닛 전체의 AP/DP/HP / 를 각각 1씩 감소시킨 후 아군 핸 / 드나 필드에 위치한 "윈디" 1의 / AP/HP를 영구 3 증가시킨다. / ※ 발동시 아군 핸드 필드에 "윈 / 디"가 없으면 소각장에 위치한 / "윈디" 1을 아군 필드 맨 뒤에 행 / 동가능으로 이동시킨다.
- 능력_규칙설명: 마일리지상점이동
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 적 필드 유닛 전체의 AP/DP/HP / 를 각각 1씩 감소시킨 후 아군 핸 / 드나 필드에 위치한 | activated | ∅ | ∅ | all_enemies | modify_stats | ap=-1;dp=-1;hp=-1 | n_turns:1 | high | ∅
  - r2 |  "윈디" 1의 / AP/HP를 영구 3 증가시킨다. / ※ 발동시 아군 핸드 필드에 "윈 / | activated | 아군 핸드/필드에 윈디 존재 | ∅ | ally_hand_unit_one | modify_stats | ap=+3;hp=+3;target=윈디 | permanent | high | ∅
  - r3 |  디"가 없으면 소각장에 위치한 / "윈디" 1을 아군 필드 맨 뒤에 행 / 동가능으로 이동시킨다. | activated | 아군 핸드/필드에 윈디 없음 | ∅ | ally_discard_pile | move_card | card=윈디1;destination=아군 필드 맨 뒤;action_state=active | instant | high | ∅

### X06373 | 통제불능 | 마법 | 카드 1장
- 효과문: 아군 필드 뮤턴트 종족 유닛 1을 / 1레벨(유소울) 증가시켜 아군 핸 / 드 빈공간으로 이동시킨 후 아군 / 필드 다음 위치에 "청홍의불꽃" 1 / "괴력발산" 1을 차례대로 소환.
- 능력_규칙설명: ▶ 청홍의불꽃 : 아군 핸드필드 모두 뮤턴트 유닛이면 아군적군 핸드카드 수의 홀짝이 같으면 적 필드 유닛 1부터 HP 단계별 6데미지, 다르면 HP 단계별 8데미지.▶ 괴력발산 : 아군 핸드필드 모두 뮤턴트 유닛이면 아군적군 핸드카드수 홀짝이 같으면 아군 필드 유닛 전체 돌연변이 상태 3턴부여, 다르면 1턴 부여.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 아군 필드 뮤턴트 종족 유닛 1을 / 1레벨(유소울) 증가시켜 | activated | ∅ | ∅ | ally_field_unit_1 | modify_level | level=+1;resource=유소울;target=아군 필드 뮤턴트 유닛1 | instant | high | ∅
  - r2 |  아군 핸 / 드 빈공간으로 이동시킨 후 아군 / 필드 다음 | activated | ∅ | ∅ | ally_field_unit_1 | move_card | destination=아군 핸드 빈공간;target=변경한 뮤턴트 유닛1 | instant | high | ∅
  - r3 |  위치에 "청홍의불꽃" 1 / "괴력발산" 1을 차례대로 소환. | activated | ∅ | ∅ | next_ally_field_unit | create_card | cards=청홍의불꽃,괴력발산;order=열거 순서;position=next | instant | high | 두 마법의 개별 효과는 카드 자체 효과로 별도 구현

### X06375 | 엘프의비전 | 마법 | 카드 1장
- 효과문: 아군 핸드, 필드 엘프 종족 카드 / 수 절반(올림)이하 레벨의 적 필 / 드 마법 1을 파괴한 후 아군 필드 / 엘프종족 유닛 1,2 AP를 파괴한 / 마법의 레벨+1만큼 증가시킨다.
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 아군 핸드, 필드 엘프 종족 카드 / 수 절반(올림)이하 레벨의 적 필 / 드 마법 1을 | activated | 적 필드 마법1 레벨≤ceil(아군 핸드/필드 엘프 종족 카드 수/2) | ∅ | enemy_field_unit_1 | destroy | card=적 필드 마법1 | instant | high | ∅
  - r2 |  파괴한 후 아군 필드 / 엘프종족 유닛 1,2 AP를 파괴한 / 마법의 레벨+1만큼 증가시킨다. | activated | 적 필드 마법 파괴 성공 | ∅ | ally_field_unit_1 | modify_stats | ap=+파괴한 마법 레벨+1;targets=아군 필드 엘프 유닛1,2 | n_turns:1 | high | ∅

### X06378 | 사열식 | 마법 | 카드 1장
- 효과문: 아군 핸드, 필드 가드 소속 유닛 / 수 만큼의 "세인트가디언"을 아군 / 필드 맨 뒤에 행동가능으로 소환. / ※ 소환되는 유닛 수가 2이하면, / 소환되는 "세인트가디언"에게 중 / 급생명회복 상태를 2턴간 부여.
- 능력_규칙설명: ▶ 세인트가디언 : ●●, 실드어택/기술차단, 5-C1 / 0+3C1 / 1. / ★ 중급생명회복상태 : HP +2.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 아군 핸드, 필드 가드 소속 유닛 / 수 만큼의 "세인트가디언"을 아군 / 필드 맨 뒤에 행동가능으로 소환. | activated | ∅ | ∅ | last_ally_field_unit | create_card | card=세인트가디언;count=아군 핸드/필드 가드 소속 유닛 수;position=last;action_state=active | instant | high | ∅
  - r2 |  / ※ 소환되는 유닛 수가 2이하면, / 소환되는 "세인트가디언"에게 중 / 급생명회복 상태를 2턴간 부여. | activated | 소환되는 세인트가디언 수≤2 | ∅ | last_ally_field_unit | apply_status | status=중급생명회복;targets=소환된 세인트가디언 | n_turns:2 | high | HP+2

### X06380 | 데모닉마스킹 | 마법 | 카드 1장
- 효과문: 아군 필드 데몬 종족 유닛 전체에 / 게 스파시즈 상태를 2레벨 이하면 / 2턴, 3레벨 이상이면 1턴간 부여 / 한 후 아군 필드 데몬 종족 유닛 / 수 절반(올림)만큼의 적 필드 유 / 닛에게 봉인 상태를 영구히 부여.
- 능력_규칙설명: ★ 스피시즈 상태 : 아군 필드, 핸드 유닛 중 자신과 같은 종족 유닛 수(자신 포함)에 따라 공방체 증가. / 유닛1 : AP+1. / 유닛2 : AP+1, HP+1. / 유닛3 : AP+1, DP+1, HP+1. / 유닛4 : AP+2, DP+1, HP+1. / 유닛5 : AP+2, DP+1, HP+2. / 유닛6 : AP+2, DP+2, HP+2. / 유닛7 : AP+3, DP+2, HP+2. / 유닛8 : AP+3, DP+2, HP+3. / 유닛9 : AP+3, DP+3, HP+3. / 유닛10 : AP+4, DP+3, HP+3.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 스파시즈 상태를 2레벨 이하면 2턴 | activated | 아군 필드 데몬 종족, 레벨 ≤ 2 | ∅ | all_allies | apply_status | status=스피시즈 | n_turns:2 | high | 스피시즈: 같은 종족 수에 따라 공방체 증가; 재작업1210(Opus)
  - r2 | 3레벨 이상이면 1턴간 부여 | activated | 아군 필드 데몬 종족, 레벨 ≥ 3 | ∅ | all_allies | apply_status | status=스피시즈 | n_turns:1 | high | 재작업1210(Opus)
  - r3 | 적 필드 유닛에게 봉인 상태를 영구히 부여 | activated | 대상 수 = ceil(아군 필드 데몬 수/2) | ∅ | all_enemies | apply_status | status=봉인;order=적 필드 앞에서부터 | permanent | high | 대상 순서 앞에서부터(사용자 확인 12-10)

### X06382 | 동화의힘 | 마법 | 카드 1장
- 효과문: 적 필드 유닛 1,2에게 아군 핸드 / 필드 플랜트 종족 유닛의 이름 수 / 의 종류 수+1만큼 각각 HP 데미지 / (최대6)를 준 후 아군 필드 플랜 / 트 종족 유닛 1에게 코인지원 상 / 태를 무한턴 부여한다.
- 능력_규칙설명: ★ 코인지원 : 상태 발동시, 자신 +코인은 증가하고, -코인은 감소한다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 적 필드 유닛 1,2에게 아군 핸드 / 필드 플랜트 종족 유닛의 이름 수 / 의 종류 수+1만큼 각각 HP | activated | ∅ | ∅ | enemy_field_unit_1 | deal_damage | hp=아군 핸드/필드 플랜트 종족 유닛 이름 종류 수+1;max=6;targets=적 필드 유닛1,2 | instant | high | ∅
  - r2 |  데미지 / (최대6)를 준 후 아군 필드 플랜 / 트 종족 유닛 1에게 코인지원 상 / 태를 무한턴 부여한다. | activated | ∅ | ∅ | ally_field_unit_1 | apply_status | status=코인지원 | persistent | high | 무한턴

### X06385 | 경계심 | 마법 | 카드 1장
- 효과문: 아군 필드 유닛이 모두 빛바람용 / 병단 소속이면 적 필드 유닛 1,2 / 에게 각각 아군 핸드 빛바람용병 / 단 소속 카드 1의 레벨+1(최대4) / 만큼 방체 단계별 데미지를 준 후 / 아군 핸드 빛바람용병단 소속 카 / 드 1의 레벨을 1 감소시킨다.
- 능력_규칙설명: ▶ 아군 필드 유닛 1이상 필요
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 아군 필드 유닛이 모두 빛바람용 / 병단 소속이면 적 필드 유닛 1,2 / 에게 각각 아군 핸드 빛바람용병 / 단 소속 카드 1의 | activated | 아군 필드 유닛 모두 빛바람용병단 소속 | ∅ | enemy_field_unit_1 | deal_damage | damage=min(4,아군 핸드 빛바람용병단 카드1 레벨+1);method=방체 단계별;targets=적 필드 유닛1,2 | instant | high | ∅
  - r2 |  레벨+1(최대4) / 만큼 방체 단계별 데미지를 준 후 / 아군 핸드 빛바람용병단 소속 카 / 드 1의 레벨을 1 감소시킨다. | activated | 아군 필드 유닛 모두 빛바람용병단 소속 | ∅ | ally_hand_all | modify_level | level=-1;target=아군 핸드 빛바람용병단 카드1 | instant | high | ∅

### X06386 | 기사의용맹 | 마법 | 카드 1장
- 효과문: 아군 핸드 카드 1을 2레벨(ⓝⓝ) / 인 "이르베브"로 교체한 후, 교체 / 된 카드 레벨+1만큼(최대3)의 적 / 필드 유닛에게 HP 2 데미지를 주 / 고 DP를 ▼0로 변경한다.
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 아군 핸드 카드 1을 2레벨(ⓝⓝ) / 인 "이르베브"로 교체한 | activated | ∅ | ∅ | ally_hand_all | transform_card | card=아군 핸드 카드1;to=이르베브;level=2;soul=NCS | instant | high | ∅
  - r2 |  후, 교체 / 된 카드 레벨+1만큼(최대3)의 적 / 필드 | activated | ∅ | ∅ | enemy_field_unit_1 | deal_damage | hp=2;targets=min(3,교체된 카드 레벨+1) 적 필드 유닛 | instant | high | ∅
  - r3 |  유닛에게 HP 2 데미지를 주 / 고 DP를 ▼0로 변경한다. | activated | ∅ | ∅ | enemy_field_unit_1 | set_stats | dp=▼0;targets=위 피해 대상 적 필드 유닛 | n_turns:1 | high | DP를 0으로 설정하고 하락 기호 부여

### X06387 | 뒤집힌바다 | 마법 | 카드 1장
- 효과문: 아군 필드 섀도우 종족 또는 그레 / 미어 소속 유닛 가장 많으면 적 / 필드 유닛 전체 AP/HP를 2 각각 / 감소. / ※ 발동후 아군필드 섀도우나 그 / 레미어 유닛 2이상 존재하고 적필 / 드 파괴유닛 1이하면 아군필드 유 / 닛1 증오확산 영구히 추가 부여
- 능력_규칙설명: ★ 증오확산 : 방어시 자신을 공격한 적 필드 유닛과 행동 가능한 적 다음 유닛 1은 AP/DP/HP -1.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 아군 필드 섀도우 종족 또는 그레 / 미어 소속 유닛 가장 많으면 적 / 필드 유닛 전체 AP/HP를 2 각각 / 감소. / ※ 발동후 | activated | 아군 필드에서 섀도우 종족 또는 그레미어 소속 유닛 수가 가장 많음 | ∅ | all_enemies | modify_stats | ap=-2;hp=-2 | n_turns:1 | high | ∅
  - r2 |  아군필드 섀도우나 그 / 레미어 유닛 2이상 존재하고 적필 / 드 파괴유닛 1이하면 아군필드 유 / 닛1 증오확산 영구히 추가 부여 | activated | 발동 후 아군 필드 섀도우/그레미어 유닛≥2; 적 필드 파괴 유닛≤1 | ∅ | ally_field_unit_1 | grant_skill | skill=증오확산 | permanent | high | 아군 필드 유닛1에 부여
