# REVIEW_009 — 효과 30개 재검수 (X00803 ~ X00835, 종류: 인첸트)

이 작업은 **이미 만들어진 효과 표를 원문과 다시 대조해 틀린 곳을 찾는 일**이다. 새로 분류하는 일이 아니다. 이전 맥락은 없다고 생각하고 아래 순서를 **번호대로** 따른다.

## 순서
1. **`data/effects/review/REVIEW_RULES.md`를 끝까지 읽는다.** 판정 기준·오류 유형·출력 형식이 거기 있다. (읽지 않고 시작하면 결과를 쓸 수 없다.)
2. **`data/effects/orders/LITE_RULES.md`를 끝까지 읽는다.** 허용 값(trigger/target/operation/duration)과 확정 규칙이 거기 있다.
3. 이 파일 아래의 ID 블록을 **위에서부터 하나씩** 읽는다. 블록마다 REVIEW_RULES 3장의 순서(원문 조각 나누기 → 조각마다 대응 줄 찾기 → 줄 점검 → 판정)를 **실제로 수행**한다. 코드·키워드 검색으로 자동 판정하지 않는다.
4. ID마다 판정 한 줄을 `data/effects/review/results/REVIEW_009_verdict.csv`에 쓴다 (OK / FIX / ASK).
5. FIX인 ID는 **그 ID의 줄 전체를 고친 버전**으로 `data/effects/review/results/REVIEW_009_fixrows.csv`에 쓴다 (12열 표준 형식, REVIEW_RULES 6장).
6. 제출 전에 REVIEW_RULES 8장의 자체 점검을 한다.
7. `data/effects/PROGRESS.md` 맨 아래에 한 줄 추가하고, 작업 브랜치 `chatgpt-workspace`에만 저장한다(`main`은 읽기 전용). 그다음 **멈추고** 보고한다. 다음 주문서는 사용자가 지시할 때만 시작한다.

- 결과 파일 1: `data/effects/review/results/REVIEW_009_verdict.csv`
- 결과 파일 2: `data/effects/review/results/REVIEW_009_fixrows.csv` (FIX가 하나도 없으면 헤더만 있는 파일)
- 보고 형식(한 줄): `REVIEW_009 완료. ID 30/30, OK a / FIX b / ASK c, 불확실: X0….`
- 이 파일에 있는 ID만 다룬다. 다른 ID·다른 파일의 내용을 가져와 섞지 않는다.

## 줄 표기법
현재 줄은 `r번호 | source_span | trigger | condition | cost | target | operation | value | duration | confidence | note` 순서다. `∅`는 빈칸이다. 원문의 `/`는 카드 위 줄바꿈 자리이므로 문장을 이어서 읽는다.

---

### X00803 | 불길한관 | 인첸트 | 카드 1장
- 효과문: 슬롯 유닛 레벨이 적 필드 최고 레벨 유닛 미만이면 데스봄 카드 장착 후 적 핸드 빈 공간수와 같은 번호의 슬롯에 위치한 적 필드 유닛의 종족이 뱀파이어이면 해당 유닛에게 흡혈귀의관 카드 장착.
- 능력_규칙설명: ★ 데스봄 : 자폭공격부여, +1 / +1 / +1. / ★ 흡혈귀의관 : +3 / 0 / +1 HC+1.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 데스봄 카드 장착 | on_enchant | 슬롯 레벨 < 적 필드 최고레벨 | ∅ | slot_unit | equip_card | item=데스봄 | while_equipped | high | 인첸트1210(Opus)
  - r2 | 해당 유닛에게 흡혈귀의관 카드 장착 | on_enchant | 적 슬롯 번호=적 핸드 빈공간 수; 그 유닛이 뱀파이어 | ∅ | other | equip_card | item=흡혈귀의관;scope=적 해당 슬롯 유닛 | while_equipped | high | 인첸트1210(Opus)

### X00804 | 메아리의성 | 인첸트 | 카드 1장
- 효과문: 슬롯 유닛 레벨 이상인 적군 핸드 유닛1을 적군 필드 맨 앞에 소환 후 소환된 유닛의 레벨만큼 아군 다음턴 생성 무소울 증가.
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 적군 핸드 유닛1을 적군 필드 맨 앞에 소환 | on_enchant | 레벨 ≥ 슬롯 레벨 | ∅ | enemy_hand_unit_one | move_card | destination=적 필드 맨 앞 | instant | high | 인첸트1210(Opus)
  - r2 | 아군 다음턴 생성 무소울 증가 | on_enchant | ∅ | ∅ | own_player | generate_soul | no_soul=+소환 유닛 레벨;when=다음턴 | n_turns:1 | high | 인첸트1210(Opus)

### X00805 | 잔인한고문실 | 인첸트 | 카드 1장
- 효과문: 슬롯 카드가 유닛일 경우 공방체 각각 2 감소. 슬롯 카드가 마법일 경우에는 잔인한고문실 카드를 아군 다음 슬롯에 복사 생성
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 슬롯 카드가 유닛일 경우 공방체 각각 2 감소 | on_enchant | 슬롯 카드가 유닛 | ∅ | slot_unit | modify_stats | ap=-2;dp=-2;hp=-2 | n_turns:1 | high | 인첸트1210(Opus)
  - r2 | 잔인한고문실 카드를 아군 다음 슬롯에 복사 생성 | on_enchant | 슬롯 카드가 마법 | ∅ | slot_enchant | create_card | card=잔인한고문실 복사;destination=아군 다음 슬롯 | instant | high | 인첸트1210(Opus)

### X00806 | 불의제련소 | 인첸트 | 카드 1장
- 효과문: 슬롯 불 속성 유닛에게 불의봉인구 카드 장착 후 아군 핸드 빈 공간만큼의 적 필드 유닛은 슬롯유닛의 불 유소울 수만큼 레벨감소.(유소울만 감소, 최소 1레벨까지)
- 능력_규칙설명: ★ 불의봉인구 : +3 / =0 / +1.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 불의봉인구 카드 장착 | on_enchant | 슬롯 유닛이 불속성 | ∅ | slot_unit | equip_card | item=불의봉인구 | while_equipped | high | 인첸트1210(Opus)
  - r2 | 슬롯유닛의 불 유소울 수만큼 레벨감소 | on_enchant | 대상 수=아군 핸드 빈공간; 유소울만 감소, 최소 1 | ∅ | all_enemies | modify_level | attr_soul=-슬롯 불유소울;min=1;count=아군 핸드 빈공간 | n_turns:1 | high | 인첸트1210(Opus)

### X00807 | 마법의성지 | 인첸트 | 카드 1장
- 효과문: 슬롯 유닛의 레벨이 적 필드 마법 1 이상일 경우 적 필드 마법1 파괴 후 해당 유닛 행동불능. 슬롯 유닛이 적 필드 마법1의 레벨 미만일 경우에는 슬롯 유닛 파괴.
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 적 필드 마법1 파괴 | on_enchant | 슬롯 레벨 ≥ 적 필드 마법1 레벨 | ∅ | other | destroy | card=적 필드 마법1 | instant | high | 인첸트1210(Opus)
  - r2 | 해당 유닛 행동불능 | on_enchant | ∅ | ∅ | slot_unit | apply_status | status=행동불능 | n_turns:1 | high | 인첸트1210(Opus)
  - r3 | 슬롯 유닛 파괴 | on_enchant | 슬롯 레벨 < 적 필드 마법1 레벨 | ∅ | slot_unit | destroy | ∅ | instant | high | 인첸트1210(Opus)

### X00808 | 얼음거울 | 인첸트 | 카드 1장
- 효과문: 슬롯 유닛이 물 속성이면 AP=0, DP=적 1번 슬롯 카드의 무소울, HP=적 2번 슬롯 카드의 레벨의 2배. 해당하는 적 슬롯에 카드가 없을 경우에는 해당 슬롯의 효과 미발동.
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | AP=0, DP=적 1번 슬롯 카드의 무소울, HP=적 2번 슬롯 카드의 레벨의 2배 | on_enchant | 슬롯 유닛이 물속성; 적 슬롯 비면 그 부분 미발동 | ∅ | slot_unit | set_stats | ap=0;dp=적1 카드 무소울;hp=적2 카드 레벨×2 | n_turns:1 | high | 인첸트1210(Opus)

### X00809 | 자연의재발견 | 인첸트 | 카드 1장
- 효과문: 슬롯 유닛이 숲 속성 장비 유닛이면 자신의 코인수 절반(내림)만큼 아군 필드 다음 위치에 카타레즈 소환. 소환 수 만큼 다음턴 생성 무소울 감소.
- 능력_규칙설명: ★ 카타레즈 : ●●○, 기술봉쇄, 야수, 1+C5/ 0/ 3+C5. / * 기술봉쇄 : AP1 이상으로 공격시, 상대의 특수기술이 일반기술로 바뀐다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 아군 필드 다음 위치에 카타레즈 소환 | on_enchant | 슬롯 유닛이 숲속성 장비 | ∅ | next_ally_field_unit | create_card | card=카타레즈;count=floor(코인수/2) | instant | high | 인첸트1210(Opus)
  - r2 | 소환 수 만큼 다음턴 생성 무소울 감소 | on_enchant | ∅ | ∅ | own_player | remove_soul | no_soul=-소환 수;when=다음턴 | n_turns:1 | high | 인첸트1210(Opus)

### X00810 | 소드팜 | 인첸트 | 카드 1장
- 효과문: 슬롯 유닛이 적 백필드 꽃밭 수 이하 레벨일 경우, 아군 필드 유닛 1,2는 적 백필드 꽃밭 수로 HP감소 후 적 백필드 꽃밭이 아닌 지형1 꽃밭으로 교체. 실패 시 적 백필드 꽃밭1은 넝쿨숲으로 교체.
- 능력_규칙설명: ▶ 소드팜 인첸트 슬롯 위에 유닛이 없으면 효과가 발동되지 않습니다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 아군 필드 유닛 1,2는 적 백필드 꽃밭 수로 HP감소 | on_enchant | 슬롯 레벨 ≤ 적 백필드 꽃밭 수 | ∅ | ally_field_unit_1 | modify_stats | hp=-적 꽃밭 수 | n_turns:1 | high | 인첸트1210(Opus)
  - r2 | 아군 필드 유닛 1,2는 적 백필드 꽃밭 수로 HP감소 | on_enchant | ∅ | ∅ | ally_field_unit_2 | modify_stats | hp=-적 꽃밭 수 | n_turns:1 | high | 인첸트1210(Opus)
  - r3 | 적 백필드 꽃밭이 아닌 지형1 꽃밭으로 교체 | on_enchant | ∅ | ∅ | enemy_backfield_terrain | transform_card | card=꽃밭;count=1 | instant | high | 인첸트1210(Opus)
  - r4 | 실패 시 적 백필드 꽃밭1은 넝쿨숲으로 교체 | on_enchant | 조건 불충족 | ∅ | enemy_backfield_terrain | transform_card | card=넝쿨숲;pick=꽃밭1 | instant | high | 인첸트1210(Opus)

### X00811 | 외면과내면 | 인첸트 | 카드 1장
- 효과문: 슬롯 유닛이 금속 속성이면 레벨이 같은 적군 필드 유닛 전체는 슬롯 유닛의 AP만큼 AP감소, HP만큼 HP감소.
- 능력_규칙설명: ▶ 감소되는 AP, HP의 수치는 인첸트 페이즈 발동 전 해당 유니트가 가지고 있는 AP, HP의 수치입니다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 슬롯 유닛의 AP만큼 AP감소, HP만큼 HP감소 | on_enchant | 슬롯 유닛이 금속; 레벨이 같은 적 필드 유닛 | ∅ | all_enemies | modify_stats | ap=-슬롯 AP;hp=-슬롯 HP | n_turns:1 | high | 인첸트1210(Opus)

### X00814 | 모래만남은곳 | 인첸트 | 카드 1장
- 효과문: 슬롯 마법의 레벨이 아군 적군 필드의 샌드 소속 유닛 수 이하 레벨이면 파괴 후 파괴된 레벨의 절반(올림)만큼 아군 백 필드에 모래언덕 생성.
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 파괴 | on_enchant | 슬롯 마법 레벨 ≤ 필드 샌드 소속 유닛 수 | ∅ | slot_card | destroy | ∅ | instant | high | 인첸트1210(Opus)
  - r2 | 아군 백 필드에 모래언덕 생성 | on_enchant | 수=ceil(파괴 레벨/2) | ∅ | ally_backfield_terrain | create_card | card=모래언덕;count=ceil(파괴 레벨/2) | instant | high | 인첸트1210(Opus)

### X00815 | 힘의날개잣기 | 인첸트 | 카드 1장
- 효과문: 슬롯 유닛의 등급이 언커먼이 아니라면 아군 필드 맨 앞에 솔스트라이크 카드 생성.
- 능력_규칙설명: ★ 솔스트라이크 : 남은 무소울로 적군 1에게 데미지를 준다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 아군 필드 맨 앞에 솔스트라이크 카드 생성 | on_enchant | 슬롯 유닛 등급이 언커먼 아님 | ∅ | other | create_card | card=솔스트라이크;position=아군 필드 맨 앞 | instant | high | 인첸트1210(Opus)

### X00816 | 클라우드샤워 | 인첸트 | 카드 1장
- 효과문: 슬롯 유닛 무소울 수 만큼의 아군 필드 유닛은 자신의 AP와 HP차이(절대값)로 AP감소 후 ▼부여. DP와 HP차이(절대값)로 DP감소 후 ▼부여. AP/DP 중 HP와 동일한 수치 있을 시 효과 없음.
- 능력_규칙설명: ▶ 감소되는 AP, DP의 수치는 인첸트 페이즈 발동 전 해당 유니트가 가지고 있는 AP,DP와 HP의 차이 수치입니다, AP와 DP중 HP와 동일한 수치가 하나라도 존재할 시 인첸트 효과는 발동하지 않습니다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 자신의 AP와 HP차이(절대값)로 AP감소 후 ▼부여 | on_enchant | 대상 수=슬롯 무소울; AP·DP 중 HP와 같으면 미발동 | ∅ | all_allies | modify_stats | ap=-¦AP-HP¦;ap_symbol=▼;count=슬롯 무소울 | n_turns:1 | high | 인첸트1210(Opus)
  - r2 | DP와 HP차이(절대값)로 DP감소 후 ▼부여 | on_enchant | ∅ | ∅ | all_allies | modify_stats | dp=-¦DP-HP¦;dp_symbol=▼;count=슬롯 무소울 | n_turns:1 | high | 인첸트1210(Opus)

### X00817 | 박쥐동굴 | 인첸트 | 카드 1장
- 효과문: 슬롯 마법카드가 2레벨 이하면 다크배트킹 카드로, 4레벨 이상이면 리프배트 카드로 교체 후 적군 백필드 무소울을 10이상 생성하는 지형 1을 해골묘지 카드로 변경.
- 능력_규칙설명: ★ 다크배트킹 : ●●, 흡혈공격, 야수, 2×C3/ 0/ 3. / ★ 리프배트 : ●○○, 흡혈공격, 야수, 7×C1/ 2/ 4. / ★ 흡혈공격 : AP1 이상으로 공격시 상대에게 준 HP 데미지의 50%를(올림) 자신의 HP에 더한다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 2레벨 이하면 다크배트킹 카드로 | on_enchant | 슬롯 마법 레벨 ≤2 | ∅ | slot_card | transform_card | card=다크배트킹 | instant | high | 인첸트1210(Opus)
  - r2 | 4레벨 이상이면 리프배트 카드로 교체 | on_enchant | 슬롯 마법 레벨 ≥4 | ∅ | slot_card | transform_card | card=리프배트 | instant | high | 인첸트1210(Opus)
  - r3 | 지형 1을 해골묘지 카드로 변경 | on_enchant | 적 백필드 무소울 10 이상 생성 지형 | ∅ | enemy_backfield_terrain | transform_card | card=해골묘지;count=1 | instant | high | 인첸트1210(Opus)

### X00818 | 스컬서클 | 인첸트 | 카드 1장
- 효과문: 슬롯 암흑 속성 유닛 레벨에 따라 아이템 착용 후 데스 상태를 3턴간 부여한다.
- 능력_규칙설명: ▶ 슬롯 유닛 레벨에 따라 착용되는 아이템 목록. / * 1~2레벨 - 스컬건틀릿 : 공포부여, =2 / *2 / +1. / * 3~4레벨 - 스컬윙아머 : -1 / *3 / +1 HC-1. / * 5레벨이상 - 스컬오닉스 : 강한공포부여, +4 / -2 / +4.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 레벨에 따라 아이템 착용 | on_enchant | 슬롯 암흑 유닛; 1~2 스컬건틀릿 / 3~4 스컬윙아머 / 5+ 스컬오닉스 | ∅ | slot_unit | equip_card | item=레벨별 스컬 아이템 | while_equipped | high | 인첸트1210(Opus)
  - r2 | 데스 상태를 3턴간 부여 | on_enchant | ∅ | ∅ | slot_unit | apply_status | status=데스 | n_turns:3 | high | 인첸트1210(Opus)

### X00819 | 분화대 | 인첸트 | 카드 1장
- 효과문: 슬롯 마법 카드가 불 속성이고 아군 핸드카드 수 미만 레벨이며 덱 포인트가 50 미만이면 동일 카드를 필드 다음 위치에 복사 생성.
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 동일 카드를 필드 다음 위치에 복사 생성 | on_enchant | 슬롯 불 마법; 레벨 < 아군 핸드 수; 덱포인트 <50 | ∅ | next_ally_field_unit | create_card | card=슬롯 마법 복사 | instant | high | 인첸트1210(Opus)

### X00820 | 데모닉템플 | 인첸트 | 카드 1장
- 효과문: 슬롯 유닛의 유소울 만큼의 아군 필드 유닛은 슬롯 유닛의 DP만큼 공체 증가 후 데모닉템플 인첸트를 필드 다음 위치에 복사 생성.
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 슬롯 유닛의 DP만큼 공체 증가 | on_enchant | 대상 수=슬롯 유소울 | ∅ | all_allies | modify_stats | ap=+슬롯 DP;hp=+슬롯 DP;count=슬롯 유소울 | n_turns:1 | high | 인첸트1210(Opus)
  - r2 | 데모닉템플 인첸트를 필드 다음 위치에 복사 생성 | on_enchant | ∅ | ∅ | slot_enchant | create_card | card=데모닉템플 복사;destination=다음 슬롯 | instant | high | 인첸트1210(Opus)

### X00821 | 눈물의호수 | 인첸트 | 카드 1장
- 효과문: 슬롯 마법 카드 레벨의 절반(올림)만큼의 아군 필드 유닛에게 눈물의호수 인첸트 유지턴+1만큼의 빙결상태 부여.(즉시 적용)
- 능력_규칙설명: ★ 하급빙결 상태 : AP/HP-2, DP+2.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 눈물의호수 인첸트 유지턴+1만큼의 빙결상태 부여 | on_enchant | 슬롯 카드가 마법; 대상 수=ceil(마법 레벨/2); 즉시 적용 | ∅ | all_allies | apply_status | status=하급빙결;turns=유지턴+1;count=ceil(마법 레벨/2) | variable_turns | high | 인첸트1210(Opus)

### X00822 | 소울차단실 | 인첸트 | 카드 1장
- 효과문: 슬롯 마법 카드 아군 핸드 빈공간으로 이동 후 이동한 마법 카드의 레벨만큼 아군 필드 유닛 1,2의 공체 증가.
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 슬롯 마법 카드 아군 핸드 빈공간으로 이동 | on_enchant | 슬롯 카드가 마법 | ∅ | slot_card | move_card | destination=아군 핸드 빈공간 | instant | high | 인첸트1210(Opus)
  - r2 | 아군 필드 유닛 1,2의 공체 증가 | on_enchant | ∅ | ∅ | ally_field_unit_1 | modify_stats | ap=+마법 레벨;hp=+마법 레벨 | n_turns:1 | high | 인첸트1210(Opus)
  - r3 | 아군 필드 유닛 1,2의 공체 증가 | on_enchant | ∅ | ∅ | ally_field_unit_2 | modify_stats | ap=+마법 레벨;hp=+마법 레벨 | n_turns:1 | high | 인첸트1210(Opus)

### X00823 | 맹독늪 | 인첸트 | 카드 1장
- 효과문: 슬롯 유닛에게 해당 인첸트 유지턴+1만큼의 중급중독상태 부여 후 현재 해당 인첸트가 위치한 슬롯 번호+1에 해당하는 번호의 적 슬롯에 맹독늪 인첸트 복사 생성.
- 능력_규칙설명: ★ 중급중독 상태 : HP-3. / ▶ 맹독늪 인첸트가 장착된 슬롯 위에 카드가 없거나 마법 카드여도 복사 효과는 발동됩니다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 해당 인첸트 유지턴+1만큼의 중급중독상태 부여 | on_enchant | ∅ | ∅ | slot_unit | apply_status | status=중급중독;turns=유지턴+1 | variable_turns | high | 인첸트1210(Opus)
  - r2 | 적 슬롯에 맹독늪 인첸트 복사 생성 | on_enchant | 적 슬롯 번호=현재+1; 슬롯 비어도 복사 | ∅ | slot_enchant | create_card | card=맹독늪 복사;destination=적 슬롯(현재+1) | instant | high | 인첸트1210(Opus)

### X00824 | 벌목의흔적 | 인첸트 | 카드 1장
- 효과문: 슬롯 유닛 행동불능. 행동불능 된 유닛의 이름 수와 동일한 이름 수의 적 백필드 지형 1파괴. 적 다음턴 생성소울 2 증가.
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 슬롯 유닛 행동불능 | on_enchant | ∅ | ∅ | slot_unit | apply_status | status=행동불능 | n_turns:1 | high | 인첸트1210(Opus)
  - r2 | 이름 수의 적 백필드 지형 1파괴 | on_enchant | 이름수가 같은 적 지형 | ∅ | enemy_backfield_terrain | destroy | count=1 | instant | high | 인첸트1210(Opus)
  - r3 | 적 다음턴 생성소울 2 증가 | on_enchant | ∅ | ∅ | enemy_player | generate_soul | no_soul=+2;when=다음턴 | n_turns:1 | high | 사용자확인: 생성소울=무소울; 인첸트1210(Opus)

### X00825 | 강철제련소 | 인첸트 | 카드 1장
- 효과문: 슬롯 금속 속성 유닛이 아이템 장착 유닛이면 아군 필드 다음 위치의 금속 유닛의 공방체를 슬롯 아이템 장착 유닛의 공방체 수치로 영구변경 후 슬롯유닛과 해당 유닛 행동불능.
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 공방체 수치로 영구변경 | on_enchant | 슬롯 금속 유닛 아이템 장착 | ∅ | next_ally_field_unit | set_stats | ap/dp/hp=슬롯 유닛 공방체 | permanent | high | 인첸트1210(Opus)
  - r2 | 슬롯유닛과 해당 유닛 행동불능 | on_enchant | ∅ | ∅ | slot_unit | apply_status | status=행동불능 | n_turns:1 | high | 인첸트1210(Opus)
  - r3 | 슬롯유닛과 해당 유닛 행동불능 | on_enchant | ∅ | ∅ | next_ally_field_unit | apply_status | status=행동불능 | n_turns:1 | high | 인첸트1210(Opus)

### X00827 | 사자바위 | 인첸트 | 카드 1장
- 효과문: 슬롯 대지 마법카드 행동불능 후 해당 카드 대지 유소울의 절반(올림)만큼 아군 필드 다음위치에 골든라이언 카드 소환
- 능력_규칙설명: ★ 골든라이언 : ●●●○, 일반공격, 야수, 5+C1/ 0-C1/ 5.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 슬롯 대지 마법카드 행동불능 | on_enchant | ∅ | ∅ | slot_card | apply_status | status=행동불능 | n_turns:1 | high | 인첸트1210(Opus)
  - r2 | 아군 필드 다음위치에 골든라이언 카드 소환 | on_enchant | 수=ceil(대지 유소울/2) | ∅ | next_ally_field_unit | create_card | card=골든라이언;count=ceil(대지 유소울/2) | instant | high | 인첸트1210(Opus)

### X00828 | 황금결계 | 인첸트 | 카드 1장
- 효과문: 슬롯 마법 카드 아군 필드 맨 뒤에 행동불능 상태로 이동. 이동한 슬롯 갯수만큼 아군 필드 유닛 1의 공체 증가.
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 슬롯 마법 카드 아군 필드 맨 뒤에 행동불능 상태로 이동 | on_enchant | ∅ | ∅ | slot_card | move_card | destination=아군 필드 맨 뒤;state=행동불능 | instant | high | 인첸트1210(Opus)
  - r2 | 이동한 슬롯 갯수만큼 아군 필드 유닛 1의 공체 증가 | on_enchant | ∅ | ∅ | ally_field_unit_1 | modify_stats | ap=+이동 칸 수;hp=+이동 칸 수 | n_turns:1 | high | 인첸트1210(Opus)

### X00829 | 낡은서재 | 인첸트 | 카드 1장
- 효과문: 슬롯 유닛 행동불능. 해당 유닛 이름 수의 절반(내림)만큼 아군 LP증가. 레벨만큼 아군 다음턴 생성 무소울 감소.
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 슬롯 유닛 행동불능 | on_enchant | ∅ | ∅ | slot_unit | apply_status | status=행동불능 | n_turns:1 | high | 인첸트1210(Opus)
  - r2 | 해당 유닛 이름 수의 절반(내림)만큼 아군 LP증가 | on_enchant | ∅ | ∅ | own_player | modify_lp | lp=+floor(이름수/2) | instant | high | 인첸트1210(Opus)
  - r3 | 레벨만큼 아군 다음턴 생성 무소울 감소 | on_enchant | ∅ | ∅ | own_player | remove_soul | no_soul=-슬롯 레벨;when=다음턴 | n_turns:1 | high | 인첸트1210(Opus)

### X00830 | 미라클캐슬 | 인첸트 | 카드 1장
- 효과문: 슬롯 카드가 마법이면 아군 핸드 빈 공간만큼의 아군 필드 유닛은 아군 핸드 카드 수 절반(내림)만큼 DP증가, 아군 핸드 카드 수만큼 HP증가 후 DP/HP에 ▼부여.
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | DP증가 | on_enchant | 슬롯 카드가 마법; 대상 수=아군 핸드 빈공간 | ∅ | all_allies | modify_stats | dp=+floor(핸드 수/2);hp=+핸드 수;symbol=DP·HP ▼;count=핸드 빈공간 | n_turns:1 | high | 인첸트1210(Opus)

### X00831 | 죽음의동상 | 인첸트 | 카드 1장
- 효과문: 슬롯 유닛이 암흑 속성이고 아군 필드 2번 슬롯에 쌍둥이섬 인첸트가 있으면 슬롯 유닛과 동일 유닛 1을 아군 필드 빈 공간만큼의 유지턴을 지닌 데스상태를 부여하여 아군 필드 맨 뒤 복사 생성.
- 능력_규칙설명: ▶ 인첸트의 유닛 복사는 다른 인첸트의 능력치 변동 등에 영향을 받지 않습니다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 아군 필드 맨 뒤 복사 생성 | on_enchant | 슬롯 암흑 유닛; 아군 2번 슬롯에 쌍둥이섬 | ∅ | last_ally_field_unit | create_card | card=슬롯 유닛 복사 | instant | high | 인첸트1210(Opus)
  - r2 | 아군 필드 빈 공간만큼의 유지턴을 지닌 데스상태를 부여 | on_enchant | ∅ | ∅ | last_ally_field_unit | apply_status | status=데스;turns=아군 필드 빈공간 | variable_turns | high | 인첸트1210(Opus)

### X00832 | 쌍둥이섬 | 인첸트 | 카드 1장
- 효과문: 아군 필드 1번 슬롯에 죽음의동상 인첸트가 있으면 아군 필드 빈 공간만큼의 적 필드 유닛은 슬롯 유닛의 유소울수만큼 공방 감소.
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 슬롯 유닛의 유소울수만큼 공방 감소 | on_enchant | 아군 1번 슬롯에 죽음의동상; 대상 수=아군 필드 빈공간 | ∅ | all_enemies | modify_stats | ap=-슬롯 유소울;dp=-슬롯 유소울;count=아군 필드 빈공간 | n_turns:1 | high | 인첸트1210(Opus)

### X00833 | 진군의길 | 인첸트 | 카드 1장
- 효과문: 아군 필드 2번 슬롯에 파수의종 인첸트가 있을 시 슬롯 불 속성 유닛은 파이어링 카드로 교체.
- 능력_규칙설명: ★ 파이어링 : 적군 맨앞, 맨뒤 필드 유닛 HP-4.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 슬롯 불 속성 유닛은 파이어링 카드로 교체 | on_enchant | 아군 2번 슬롯에 파수의종 | ∅ | slot_unit | transform_card | card=파이어링 | instant | high | 인첸트1210(Opus)

### X00834 | 파수의종 | 인첸트 | 카드 1장
- 효과문: 아군 필드 1번 슬롯에 진군의길 인첸트가 있으면 슬롯 유닛의 DP 코인만큼 적 필드 첫번째유닛 AP/HP감소 두번째유닛 AP/DP감소.
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 적 필드 첫번째유닛 APHP감소 | on_enchant | 아군 1번 슬롯에 진군의길 | ∅ | enemy_field_unit_1 | modify_stats | ap=-슬롯 DP코인;hp=-슬롯 DP코인 | n_turns:1 | high | 인첸트1210(Opus)
  - r2 | 두번째유닛 APDP감소 | on_enchant | ∅ | ∅ | enemy_field_unit_2 | modify_stats | ap=-슬롯 DP코인;dp=-슬롯 DP코인 | n_turns:1 | high | 인첸트1210(Opus)

### X00835 | 용의암초 | 인첸트 | 카드 1장
- 효과문: 아군 필드 2번 슬롯에 파이레트키 인첸트가 있으면 슬롯 마법카드 아군 핸드 빈 공간으로 이동 후 속성 유소울 1증가. 이동 전 카드 레벨만큼 아군 필드 맨 앞에 눈보라 카드 소환.
- 능력_규칙설명: ★ 눈보라 : 적군 필드 유닛 전체 DP, HP-1.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 슬롯 마법카드 아군 핸드 빈 공간으로 이동 후 속성 유소울 1증가 | on_enchant | 아군 2번 슬롯에 파이레트키 | ∅ | slot_card | move_card | destination=아군 핸드 빈공간;attr_soul=+1 | instant | high | 인첸트1210(Opus)
  - r2 | 아군 필드 맨 앞에 눈보라 카드 소환 | on_enchant | 수=이동 전 레벨 | ∅ | other | create_card | card=눈보라;count=이동 전 레벨;position=아군 필드 맨 앞 | instant | high | 인첸트1210(Opus)
