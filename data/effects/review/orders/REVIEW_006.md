# REVIEW_006 — 효과 30개 재검수 (X00633 ~ X00701, 종류: 인첸트)

이 작업은 **이미 만들어진 효과 표를 원문과 다시 대조해 틀린 곳을 찾는 일**이다. 새로 분류하는 일이 아니다. 이전 맥락은 없다고 생각하고 아래 순서를 **번호대로** 따른다.

## 순서
1. **`data/effects/review/REVIEW_RULES.md`를 끝까지 읽는다.** 판정 기준·오류 유형·출력 형식이 거기 있다. (읽지 않고 시작하면 결과를 쓸 수 없다.)
2. **`data/effects/orders/LITE_RULES.md`를 끝까지 읽는다.** 허용 값(trigger/target/operation/duration)과 확정 규칙이 거기 있다.
3. 이 파일 아래의 ID 블록을 **위에서부터 하나씩** 읽는다. 블록마다 REVIEW_RULES 3장의 순서(원문 조각 나누기 → 조각마다 대응 줄 찾기 → 줄 점검 → 판정)를 **실제로 수행**한다. 코드·키워드 검색으로 자동 판정하지 않는다.
4. ID마다 판정 한 줄을 `data/effects/review/results/REVIEW_006_verdict.csv`에 쓴다 (OK / FIX / ASK).
5. FIX인 ID는 **그 ID의 줄 전체를 고친 버전**으로 `data/effects/review/results/REVIEW_006_fixrows.csv`에 쓴다 (12열 표준 형식, REVIEW_RULES 6장).
6. 제출 전에 REVIEW_RULES 8장의 자체 점검을 한다.
7. `data/effects/PROGRESS.md` 맨 아래에 한 줄 추가하고, 작업 브랜치 `chatgpt-workspace`에만 저장한다(`main`은 읽기 전용). 그다음 **멈추고** 보고한다. 다음 주문서는 사용자가 지시할 때만 시작한다.

- 결과 파일 1: `data/effects/review/results/REVIEW_006_verdict.csv`
- 결과 파일 2: `data/effects/review/results/REVIEW_006_fixrows.csv` (FIX가 하나도 없으면 헤더만 있는 파일)
- 보고 형식(한 줄): `REVIEW_006 완료. ID 30/30, OK a / FIX b / ASK c, 불확실: X0….`
- 이 파일에 있는 ID만 다룬다. 다른 ID·다른 파일의 내용을 가져와 섞지 않는다.

## 줄 표기법
현재 줄은 `r번호 | source_span | trigger | condition | cost | target | operation | value | duration | confidence | note` 순서다. `∅`는 빈칸이다. 원문의 `/`는 카드 위 줄바꿈 자리이므로 문장을 이어서 읽는다.

---

### X00633 | 뇌운의요람 | 인첸트 | 카드 1장
- 효과문: 슬롯 카드와 같은 종류인 / 아군 필드 다음 위치 카드 / 1을 라이트닝볼트로 교체.
- 능력_규칙설명: ▶ 슬롯카드가 유닛이면 아군 필드 유닛 카드 1이 라이트닝볼트로 변화되고, 슬롯카드가 마법이면 아군 필드 마법 카드 1이 라이트닝볼트로 변화됩니다. / * 라이트닝볼트 : 적 필드유닛 1,2 AP=0, HP-2.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 아군 필드 다음 위치 카드1을 라이트닝볼트로 교체 | on_enchant | 슬롯 카드와 같은 종류 | ∅ | next_ally_field_unit | transform_card | card=라이트닝볼트 | instant | high | 인첸트1210(Opus)

### X00634 | 치유의잔디 | 인첸트 | 카드 1장
- 효과문: 슬롯 유닛은 자신과 동일한 / 종족이거나 소속인 아군 핸 / 드, 필드 유닛 수의 합만큼 / 공체가 증가한다.
- 능력_규칙설명: ※ 동일 수에서 자신은 제외됩니다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 공체가 증가 | on_enchant | 값=같은 종족 또는 소속인 아군 핸드+필드 유닛 수(자신 제외) | ∅ | slot_unit | modify_stats | ap=+해당 수;hp=+해당 수 | n_turns:1 | high | 인첸트1210(Opus)

### X00636 | 섀도우킬링존 | 인첸트 | 카드 1장
- 효과문: 슬롯 유닛이 야수유닛이면 AP에 / ▲기호를 영구히 부여 후 광폭화 / 상태를 2턴간 부여.
- 능력_규칙설명: ★ 광폭화 상태 : 상태가 부여된 유닛은 자신의 kill+2로 AP와 HP가 증가. / ▶ 슬롯 유닛 AP의 고정 및 하향도 상승으로 변화됩니다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | AP에▲기호를 영구히 부여 | on_enchant | 슬롯 유닛이 야수 | ∅ | slot_unit | set_symbol | ap_symbol=▲ | permanent | high | 인첸트1210(Opus)
  - r2 | 광폭화상태를 2턴간 부여 | on_enchant | 슬롯 유닛이 야수 | ∅ | slot_unit | apply_status | status=광폭화 | n_turns:2 | high | 인첸트1210(Opus)

### X00637 | 엘레멘탈도어 | 인첸트 | 카드 1장
- 효과문: 슬롯 유닛이 4레벨 이상 엘레멘탈 / 종족 유닛이면 소환소울이 자신 / 속성 유소울인 동일 유닛1을 열사 / 상태 3턴간 부여하여 아군 필드 / 다음 위치 생성 후 엘레멘탈도어 / 를 유지턴이 1턴인 화염의핵 카 / 드로 교체.
- 능력_규칙설명: ★ 열사 상태 : 소울코스트시 자신의 유소울 1개를 무소울로 교체.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 소환소울이 자신속성 유소울인 동일 유닛1을 열사상태 3턴간 부여하여 아군 필드다음 위치 생성 | on_enchant | 슬롯 유닛이 4레벨 이상 엘레멘탈 종족 | ∅ | next_ally_field_unit | create_card | card=슬롯 유닛 복사(소울 전부 자신속성 유소울) | instant | high | 인첸트1210(Opus)
  - r2 | 열사상태 3턴간 부여 | on_enchant | ∅ | ∅ | next_ally_field_unit | apply_status | status=열사 | n_turns:3 | high | 인첸트1210(Opus)
  - r3 | 엘레멘탈도어를 유지턴이 1턴인 화염의핵 카드로 교체 | on_enchant | ∅ | ∅ | slot_enchant | transform_card | card=화염의핵(유지턴 1) | instant | high | 인첸트1210(Opus)

### X00641 | 스웜하이브 | 인첸트 | 카드 1장
- 효과문: 아군핸드 숲지형 없으면 슬롯 마 / 법카드 파괴 후 아군필드 빈공간 / 에 자이언트스웜 소환. 숲지형 / 있으면 해당 지형 1을 슬롯 마법 / 카드로 교체 후 슬롯 마법 파괴하 / 고 필드 빈공간에 스웜 소환.
- 능력_규칙설명: ▶ 파괴된 마법의 레벨 만큼 유닛이 소환됩니다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 슬롯 마법카드 파괴 후 아군필드 빈공간에 자이언트스웜 소환 | on_enchant | 아군 핸드에 숲 지형 없음 | ∅ | slot_card | destroy | ∅ | instant | high | 인첸트1210(Opus)
  - r2 | 슬롯 마법카드 파괴 후 아군필드 빈공간에 자이언트스웜 소환 | on_enchant | 아군 핸드에 숲 지형 없음 | ∅ | ally_empty_slot | create_card | card=자이언트스웜;count=파괴 마법 레벨 | instant | high | 인첸트1210(Opus)
  - r3 | 해당 지형 1을 슬롯 마법카드로 교체 | on_enchant | 아군 핸드에 숲 지형 있음 | ∅ | ally_hand_card_one | transform_card | card=슬롯 마법 복사;pick=숲 지형1 | instant | high | 인첸트1210(Opus)
  - r4 | 슬롯 마법 파괴하고 필드 빈공간에 스웜 소환 | on_enchant | 아군 핸드에 숲 지형 있음 | ∅ | ally_empty_slot | create_card | card=스웜;count=파괴 마법 레벨 | instant | high | 인첸트1210(Opus)

### X00646 | 숨겨진결계 | 인첸트 | 카드 1장
- 효과문: 슬롯유닛 레벨 이하 레벨인 적 필 / 드 유닛의 상태를 모두 제거하고, / 슬롯유닛에게 적 필드 유닛 1부 / 터 제거한 상태를 최대 3개까지 / 3턴간 부여.
- 능력_규칙설명: ▶ 중복부여는 없으며, 성장상태는 제외.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 적 필드 유닛의 상태를 모두 제거 | on_enchant | 레벨 ≤ 슬롯 유닛 레벨 | ∅ | all_enemies | remove_status | all | instant | high | 인첸트1210(Opus)
  - r2 | 적 필드 유닛 1부터 제거한 상태를 최대 3개까지3턴간 부여 | on_enchant | 중복·성장 상태 제외 | ∅ | slot_unit | apply_status | status=제거한 상태(적1부터 최대 3) | n_turns:3 | high | 인첸트1210(Opus)

### X00647 | 그리핀협곡 | 인첸트 | 카드 1장
- 효과문: 슬롯 카드의 레벨 이하이고 동일 / 한 종류의 아군 핸드 카드 전체 / 소각 후 소각한 수만큼 그리핀 카 / 드를 아군 필드 다음 위치에 행동 / 불능으로 소환.
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 동일한 종류의 아군 핸드 카드 전체소각 | on_enchant | 레벨 ≤ 슬롯 카드 레벨 | ∅ | ally_hand_all | discard_card | scope=슬롯 카드와 같은 종류 | instant | high | 인첸트1210(Opus)
  - r2 | 그리핀 카드를 아군 필드 다음 위치에 행동불능으로 소환 | on_enchant | 수=소각한 수 | ∅ | next_ally_field_unit | create_card | card=그리핀;count=소각한 수;state=행동불능 | instant | high | 인첸트1210(Opus)

### X00649 | 마스터의결계 | 인첸트 | 카드 1장
- 효과문: 슬롯 유닛 행동불능. 행동불능된 / 유닛의 레벨만큼 적 필드 유닛 전 / 체 AP/DP가 감소한다.
- 능력_규칙설명: ▶ 마스터의결계 카드는 8주년 이벤트의 미션6과 관련된 카드입니다. / ◈ FM 도움말 - 인첸트 유지비 (FAQ "인첸트" 검색). / ① 자신이 장착한 아군 슬롯 맨 위 인첸트만 유지비 지불 (파란색 장착 표시의 인첸트). / ② 인첸트 유지비는 소울코스트시에 지불되므로, 인첸트를 장착한 턴에는 유지비 없음. / ③ 인첸트의 공격/방어시점과 자신의 공격/방어턴이 일치하는 경우에만 유지비 지불. / ex) 방어시점 인첸트가 미리 슬롯에 장착된 경우, 자신의 방어턴 소울코스트시에 유지비 지불되며 인첸트 효과 발동.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 슬롯 유닛 행동불능 | on_enchant | ∅ | ∅ | slot_unit | apply_status | status=행동불능 | n_turns:1 | high | 인첸트1210(Opus)
  - r2 | 적 필드 유닛 전체 APDP가 감소 | on_enchant | ∅ | ∅ | all_enemies | modify_stats | ap=-슬롯 레벨;dp=-슬롯 레벨 | n_turns:1 | high | 인첸트1210(Opus)

### X00650 | 메아리언덕 | 인첸트 | 카드 1장
- 효과문: 슬롯 유닛의 킬수만큼 아군 필드 / 맨 앞에 하울링피어를 생성한다. / 생성한 하울링피어의 수만큼 슬롯 / 유닛은 킬수가 감소한다.
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 아군 필드맨 앞에 하울링피어를 생성 | on_enchant | 수=슬롯 유닛 킬수 | ∅ | other | create_card | card=하울링피어;count=min(슬롯 킬수, 아군 필드 빈 칸 수);position=아군 필드 맨 앞 | instant | high | 사용자확인: 필드 빈 칸이 모자라면 빈 칸 수만큼만 생성; 인첸트1210(Opus)
  - r2 | 생성한 하울링피어의 수만큼 슬롯유닛은 킬수가 감소 | on_enchant | ∅ | ∅ | slot_unit | modify_stats | kill=-생성 수 | permanent | high | 사용자확인: 감소한 킬수는 유지되고 이후 킬은 거기에 이어서 쌓임; 인첸트1210(Opus)

### X00652 | 번티드라일락 | 인첸트 | 카드 1장
- 효과문: 슬롯 마법과 같은 속성의 유소울 / 을 1 생성하고, 슬롯 마법의 무소 / 울만큼의 무소울을 생성하는 벅티 / 드라일락 지형 1을 적 백필드 맨 / 앞에 생성. 적 백필드에 빈공간이 / 없으면 생성하지 않음.
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 벅티드라일락 지형 1을 적 백필드 맨앞에 생성 | on_enchant | 슬롯 카드가 마법; 적 백필드 빈공간 있음 | ∅ | enemy_backfield_terrain | create_card | card=번티드라일락;soul=슬롯 속성 유소울1+슬롯 무소울 수 | instant | high | 인첸트1210(Opus)

### X00656 | 바니렌미스트 | 인첸트 | 카드 1장
- 효과문: 슬롯 마법이 3레벨 이하면 산성구 / 름 마법카드로 교체.
- 능력_규칙설명: ★ 산성구름 : ●●, 적군 필드 유닛 전체 DP-2(공격턴마법).
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 산성구름 마법카드로 교체 | on_enchant | 슬롯 마법 레벨 ≤3 | ∅ | slot_card | transform_card | card=산성구름 | instant | high | 인첸트1210(Opus)

### X00657 | 맹세의나무 | 인첸트 | 카드 1장
- 효과문: 슬롯 마법 카드와 같은 레벨의 적 / 필드 드루이드 소속 유닛이 있으 / 면 슬롯 마법 카드 파괴 후 파괴 / 된 마법 레벨에 따라 적 필드 맨 / 앞에 특정 숲야수 유닛 1을 소환.
- 능력_규칙설명: ▶ 유닛 목록. / * 마법 레벨이 3레벨 이하 - 퓨리울프 : ●●○, 일반공격, 야수, 3+2C1/ 0/ 4+2C1. / * 마법 레벨이 4레벨 이상 - 그레즐리 : ●●●○, 일반공격, 야수, 4+C1/ 0/ 5+C1.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 슬롯 마법 카드 파괴 | on_enchant | 같은 레벨의 적 필드 드루이드 소속 유닛 있음 | ∅ | slot_card | destroy | ∅ | instant | high | 인첸트1210(Opus)
  - r2 | 적 필드 맨앞에 특정 숲야수 유닛 1을 소환 | on_enchant | 마법 레벨 ≤3: 퓨리울프 / ≥4: 그레즐리 | ∅ | other | create_card | card=레벨별 숲 야수;position=적 필드 맨 앞 | instant | high | 인첸트1210(Opus)

### X00660 | 거인들의유적 | 인첸트 | 카드 1장
- 효과문: 슬롯 유닛이 자이언트 종족 유닛 / 이면, 공격 턴에는 거인의곤봉, / 방어 턴에는 거인의벨트 장착.
- 능력_규칙설명: 거인의곤봉,●,+4/-1/0 / 거인의벨트,●●,돌진공격,+1/=1/+1
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 공격 턴에는 거인의곤봉 | on_enchant | 슬롯 유닛이 자이언트 종족; 공격턴 | ∅ | slot_unit | equip_card | item=거인의곤봉 | while_equipped | high | 인첸트1210(Opus)
  - r2 | 방어 턴에는 거인의벨트 장착 | on_enchant | 슬롯 유닛이 자이언트 종족; 방어턴 | ∅ | slot_unit | equip_card | item=거인의벨트 | while_equipped | high | 인첸트1210(Opus)

### X00665 | 악마의불꽃검 | 인첸트 | 카드 1장
- 효과문: 슬롯 유닛이 아이템 미장착 유닛 / 이면 라바소드 장착 후, 적 필드 / 유닛1이 아이템 미장착 유닛일때 / 악마의아뮬렛을 장착시킨다.
- 능력_규칙설명: ★ 라바소드 : 방어이용부여, ▲3/0/+1 / ★ 악마의아뮬렛 : 일반공격부여, =6/-6/=6, -10%
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 라바소드 장착 | on_enchant | 슬롯 유닛 아이템 미장착 | ∅ | slot_unit | equip_card | item=라바소드 | while_equipped | high | 인첸트1210(Opus)
  - r2 | 악마의아뮬렛을 장착시킨다 | on_enchant | 적 필드 유닛1 아이템 미장착 | ∅ | enemy_field_unit_1 | equip_card | item=악마의아뮬렛 | while_equipped | high | 인첸트1210(Opus)

### X00667 | 부조리한방 | 인첸트 | 카드 1장
- 효과문: 슬롯 유닛이 3레벨 이하이면, 불 / 안정상태가 3턴 부여된 머슈룸맨 / 으로 교체후, 해당 인첸트 카드 / 를 적 필드 1번 슬롯으로 이동.
- 능력_규칙설명: ★ 불안정 상태 : 유닛의 AP/HP가 1~7까지 무작위로 변경된다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 불안정상태가 3턴 부여된 머슈룸맨으로 교체 | on_enchant | 슬롯 유닛 레벨 ≤3 | ∅ | slot_unit | transform_card | card=머슈룸맨 | instant | high | 인첸트1210(Opus)
  - r2 | 불안정상태가 3턴 부여 | on_enchant | ∅ | ∅ | slot_unit | apply_status | status=불안정 | n_turns:3 | high | 인첸트1210(Opus)
  - r3 | 해당 인첸트 카드를 적 필드 1번 슬롯으로 이동 | on_enchant | ∅ | ∅ | slot_enchant | move_card | destination=적 1번 슬롯 | instant | high | 인첸트1210(Opus)

### X00669 | 스톰스톤 | 인첸트 | 카드 1장
- 효과문: 슬롯 유닛이 2레벨 이상이면 파 / 괴 후, 아군 필드 다음 위치에 / 모래강풍 1과 낙석 1을 소환.
- 능력_규칙설명: ★ 모래강풍 : 적 필드 유닛은 자신 유소울만큼 DP감소. / ★ 낙석 : 적군 필드 유닛 전체 물리데미지 2. / ▶ 필드 빈공간 1 이하면 인첸트 효과 미발동.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 슬롯 유닛이 2레벨 이상이면 파괴 | on_enchant | 슬롯 유닛 레벨 ≥2; 아군 필드 빈공간 ≥2 | ∅ | slot_unit | destroy | ∅ | instant | high | 인첸트1210(Opus)
  - r2 | 아군 필드 다음 위치에모래강풍 1과 낙석 1을 소환 | on_enchant | ∅ | ∅ | next_ally_field_unit | create_card | card=모래강풍1,낙석1 | instant | high | 인첸트1210(Opus)

### X00670 | 귀족의저택 | 인첸트 | 카드 1장
- 효과문: 슬롯 유닛이 빛속성 장비 유닛이 / 면, 기선제압기술 부여 후, 해당 / 유닛의 무소울수만큼의 적 필드 / 유닛 맨 앞부터 코인을 10%감소.
- 능력_규칙설명: ★ 기선제압 : 적군이 아군보다 이하 레벨인 경우 상대 AP로 인한 데미지를 1 덜 받는다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 기선제압기술 부여 | on_enchant | 슬롯 유닛이 빛속성 장비 | ∅ | slot_unit | grant_skill | skill=기선제압 | n_turns:1 | high | 인첸트1210(Opus)
  - r2 | 적 필드유닛 맨 앞부터 코인을 10%감소 | on_enchant | 수=슬롯 유닛 무소울 수 | ∅ | all_enemies | modify_coin | coin_rate=-10%;count=슬롯 무소울 수;order=적 필드 앞에서부터 | n_turns:1 | high | 인첸트1210(Opus)

### X00671 | 좀비의광장 | 인첸트 | 카드 1장
- 효과문: 슬롯 유닛을 좀비로 교체 후 교체 / 전 유닛과 좀비 카드와의 레벨 차 / 이만큼 슬롯 유닛을 제외한 아군 / 필드 유닛 전체 HP 감소.
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 슬롯 유닛을 좀비로 교체 | on_enchant | ∅ | ∅ | slot_unit | transform_card | card=좀비 | instant | high | 인첸트1210(Opus)
  - r2 | 슬롯 유닛을 제외한 아군필드 유닛 전체 HP 감소 | on_enchant | 값=교체 전 유닛과 좀비 레벨 차이 | ∅ | all_allies | modify_stats | hp=-레벨 차이;exclude=슬롯 유닛 | n_turns:1 | high | 인첸트1210(Opus)

### X00674 | 불정령계 | 인첸트 | 카드 1장
- 효과문: 슬롯 유닛이 불속성 엘레멘탈 종 / 족일 때, 무소울이 1이상 있을 경 / 우 무소울을 모두 불유소울로 영 / 구히 교체. 무소울이 없으면 정령 / 의서클렛 카드를 장착.
- 능력_규칙설명: ▶ 해당 유닛이 아이템을 장착한 유닛인 경우 아이템 장착 효과는 발동하지 않습니다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 무소울을 모두 불유소울로 영구히 교체 | on_enchant | 슬롯 유닛이 불속성 엘레멘탈; 무소울 ≥1 | ∅ | slot_unit | convert_soul | from=무소울;to=불유소울 | permanent | high | 인첸트1210(Opus)
  - r2 | 무소울이 없으면 정령의서클렛 카드를 장착 | on_enchant | 무소울 0 | ∅ | slot_unit | equip_card | item=정령의서클렛 | while_equipped | high | 인첸트1210(Opus)

### X00677 | 부화 | 인첸트 | 카드 1장
- 효과문: 슬롯 유닛이 야수면 DP=필드유닛 / 수가 되고 탈피공격기술 부여.
- 능력_규칙설명: ★ 탈피공격 : AP 1이상 공격시, 자신의 DP=0이 되고, 감소된 DP수치+1만큼 HP증가.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | DP=필드유닛수가 되고 | on_enchant | 슬롯 유닛이 야수 | ∅ | slot_unit | set_stats | dp=아군 필드 유닛 수 | n_turns:1 | high | 사용자확인 아군 필드만; 인첸트1210(Opus)
  - r2 | 탈피공격기술 부여 | on_enchant | 슬롯 유닛이 야수 | ∅ | slot_unit | grant_skill | skill=탈피공격 | n_turns:1 | high | 인첸트1210(Opus)

### X00678 | 레인져수련장 | 인첸트 | 카드 1장
- 효과문: 슬롯 카드가 엘프 종족 유닛이면 / 이름수 홀짝에 따라 특정 마법 카 / 드를 슬롯 유닛 무소울만큼 슬롯 / 유닛 다음 위치에 소환.
- 능력_규칙설명: ▶ 마법 목록. / * 유닛 이름수 홀수 - 통나무함정 : 적 필드 유닛 중 장비 HP-3, 마법 HP-2, 야수 HP-1. / * 유닛 이름수 짝수 - 함정 : 적 필드 유닛 중 야수 HP-3, 그외 HP-1.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 특정 마법 카드를 슬롯 유닛 무소울만큼 슬롯유닛 다음 위치에 소환 | on_enchant | 슬롯 유닛이 엘프; 이름수 홀수=통나무함정, 짝수=함정 | ∅ | next_ally_field_unit | create_card | card=이름수별 함정 마법;count=슬롯 무소울 수 | instant | high | 인첸트1210(Opus)

### X00681 | 웨이스팅홀 | 인첸트 | 카드 1장
- 효과문: 슬롯 카드가 대지 유닛이라면 파 / 괴 후 필드 빈공간만큼 모래지옥 / 카드 소환.
- 능력_규칙설명: ★ 모래지옥 : 적 필드유닛 전체 ap, dp, hp -1.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 슬롯 카드가 대지 유닛이라면 파괴 | on_enchant | 슬롯 카드가 대지 유닛 | ∅ | slot_unit | destroy | ∅ | instant | high | 인첸트1210(Opus)
  - r2 | 필드 빈공간만큼 모래지옥카드 소환 | on_enchant | ∅ | ∅ | ally_empty_slot | create_card | card=모래지옥;count=아군 필드 빈공간 수 | instant | high | 인첸트1210(Opus)

### X00682 | 위험한유적 | 인첸트 | 카드 1장
- 효과문: 슬롯 유닛의 AP=턴의 일의자리가 / 되고, 턴의 십의자리수×10%만큼 / 코인확률 증가 후 아군 필드 다음 / 슬롯으로 위험한유적 인첸트 카드 / 이동.
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 슬롯 유닛의 AP=턴의 일의자리가되고 | on_enchant | ∅ | ∅ | slot_unit | set_stats | ap=턴 일의자리 | n_turns:1 | high | 인첸트1210(Opus)
  - r2 | 턴의 십의자리수×10%만큼코인확률 증가 | on_enchant | ∅ | ∅ | slot_unit | modify_coin | coin_rate=+턴 십의자리×10% | n_turns:1 | high | 인첸트1210(Opus)
  - r3 | 아군 필드 다음슬롯으로 위험한유적 인첸트 카드이동 | on_enchant | ∅ | ∅ | slot_enchant | move_card | destination=아군 다음 슬롯 | instant | high | 인첸트1210(Opus)

### X00683 | 심판의기둥 | 인첸트 | 카드 1장
- 효과문: 슬롯 카드가 유닛이면 킬수만큼 / 아군 유닛 전체 HP감소. 마법이면 / 레벨만큼 아군 유닛 전체 AP감소.
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 슬롯 카드가 유닛이면 킬수만큼아군 유닛 전체 HP감소 | on_enchant | 슬롯 카드가 유닛 | ∅ | all_allies | modify_stats | hp=-슬롯 킬수 | n_turns:1 | high | 인첸트1210(Opus)
  - r2 | 마법이면레벨만큼 아군 유닛 전체 AP감소 | on_enchant | 슬롯 카드가 마법 | ∅ | all_allies | modify_stats | ap=-슬롯 마법 레벨 | n_turns:1 | high | 인첸트1210(Opus)

### X00685 | 지하고문실 | 인첸트 | 카드 1장
- 효과문: 슬롯 카드가 유닛일때 지하고문실 / 이 1번 슬롯이면 '하급중독', 2번 / 이면 '중급중독' 3번이면 '데스' / 상태를 2턴간 부여후 지하고문실 / 다음 슬롯으로 이동, 3번 슬롯에 / 서 발동시 지하고문실 파괴.
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 1번 슬롯이면 '하급중독', 2번이면 '중급중독' 3번이면 '데스'상태를 2턴간 부여 | on_enchant | 슬롯 카드가 유닛 | ∅ | slot_unit | apply_status | status=슬롯1 하급중독/슬롯2 중급중독/슬롯3 데스 | n_turns:2 | high | 인첸트1210(Opus)
  - r2 | 지하고문실다음 슬롯으로 이동 | on_enchant | 1·2번 슬롯에서 발동 | ∅ | slot_enchant | move_card | destination=다음 슬롯 | instant | high | 인첸트1210(Opus)
  - r3 | 3번 슬롯에서 발동시 지하고문실 파괴 | on_enchant | 3번 슬롯에서 발동 | ∅ | slot_enchant | destroy | ∅ | instant | high | 인첸트1210(Opus)

### X00690 | 고스트쉽헤드 | 인첸트 | 카드 1장
- 효과문: 슬롯 유닛 파이레트 소속이면 해당 / 유닛의 코인 제거 후 적군 필드 유 / 닛 1,2의 AP/HP 코인에 마이너스 / 기호를 부여.
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 해당유닛의 코인 제거 | on_enchant | 슬롯 유닛이 파이레트 소속 | ∅ | slot_unit | modify_coin | coin_count=0 | n_turns:1 | high | 인첸트1210(Opus)
  - r2 | 적군 필드 유닛 1,2의 APHP 코인에 마이너스기호를 부여 | on_enchant | ∅ | ∅ | enemy_field_unit_1 | modify_coin | ap_coin_sign=-;hp_coin_sign=- | n_turns:1 | high | 인첸트1210(Opus)
  - r3 | 적군 필드 유닛 1,2의 APHP 코인에 마이너스기호를 부여 | on_enchant | ∅ | ∅ | enemy_field_unit_2 | modify_coin | ap_coin_sign=-;hp_coin_sign=- | n_turns:1 | high | 인첸트1210(Opus)

### X00694 | 거대시계병사 | 인첸트 | 카드 1장
- 효과문: 슬롯 유닛은 해당 유닛의 이름 수 / 만큼 AP 감소 후 감소된 AP의 절 / 반만큼(올림) DP/HP 증가.
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 해당 유닛의 이름 수만큼 AP 감소 | on_enchant | ∅ | ∅ | slot_unit | modify_stats | ap=-이름수 | n_turns:1 | high | 인첸트1210(Opus)
  - r2 | 감소된 AP의 절반만큼(올림) DPHP 증가 | on_enchant | ∅ | ∅ | slot_unit | modify_stats | dp=+ceil(감소 AP/2);hp=+ceil(감소 AP/2) | n_turns:1 | high | 인첸트1210(Opus)

### X00695 | 머드풀아레나 | 인첸트 | 카드 1장
- 효과문: 슬롯 유닛이 3레벨 이상이라면 / 슬롯유닛 AP와 HP는 적 백필드 / 대지속성 지형 1의 이름수가 되 / 며 ▼기호 부여.
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 적 백필드대지속성 지형 1의 이름수가 되며 ▼기호 부여 | on_enchant | 슬롯 유닛 레벨 ≥3 | ∅ | slot_unit | set_stats | ap=hp=적 백필드 대지 지형1 이름수;symbol=▼ | n_turns:1 | high | 인첸트1210(Opus)

### X00700 | 생매장묘지 | 인첸트 | 카드 1장
- 효과문: 슬롯 유닛카드를 크립트좀비 카 / 드로 교체 후, 해당 인첸트카드 / 자신의 슬롯번호 +1의 적 위치로 / 이동.
- 능력_규칙설명: ★ 크립트좀비 : ●, 일반공격, 야수, 2 +C3/▼0/3 -C2.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 슬롯 유닛카드를 크립트좀비 카드로 교체 | on_enchant | ∅ | ∅ | slot_unit | transform_card | card=크립트좀비 | instant | high | 인첸트1210(Opus)
  - r2 | 슬롯번호 +1의 적 위치로이동 | on_enchant | ∅ | ∅ | slot_enchant | move_card | destination=적 슬롯(현재 번호+1) | instant | high | 인첸트1210(Opus)

### X00701 | 마그마데저트 | 인첸트 | 카드 1장
- 효과문: 슬롯 유닛 파괴 후 다음 위치에 / 마그마퀘이크 카드 생성
- 능력_규칙설명: ★ 마그마퀘이크 : 6~10번째 지형수 만큼의 적군에 HP-4, 아군 지형1 파괴.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 슬롯 유닛 파괴 | on_enchant | ∅ | ∅ | slot_unit | destroy | ∅ | instant | high | 인첸트1210(Opus)
  - r2 | 다음 위치에마그마퀘이크 카드 생성 | on_enchant | ∅ | ∅ | next_ally_field_unit | create_card | card=마그마퀘이크 | instant | high | 인첸트1210(Opus)
