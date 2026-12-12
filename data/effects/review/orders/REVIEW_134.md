# REVIEW_134 — 효과 30개 재검수 (X08238 ~ X08271, 종류: 유닛)

이 작업은 **이미 만들어진 효과 표를 원문과 다시 대조해 틀린 곳을 찾는 일**이다. 새로 분류하는 일이 아니다. 이전 맥락은 없다고 생각하고 아래 순서를 **번호대로** 따른다.

## 순서
1. **`data/effects/review/REVIEW_RULES.md`를 끝까지 읽는다.** 판정 기준·오류 유형·출력 형식이 거기 있다. (읽지 않고 시작하면 결과를 쓸 수 없다.)
2. **`data/effects/orders/LITE_RULES.md`를 끝까지 읽는다.** 허용 값(trigger/target/operation/duration)과 확정 규칙이 거기 있다.
3. 이 파일 아래의 ID 블록을 **위에서부터 하나씩** 읽는다. 블록마다 REVIEW_RULES 3장의 순서(원문 조각 나누기 → 조각마다 대응 줄 찾기 → 줄 점검 → 판정)를 **실제로 수행**한다. 코드·키워드 검색으로 자동 판정하지 않는다.
4. ID마다 판정 한 줄을 `data/effects/review/results/REVIEW_134_verdict.csv`에 쓴다 (OK / FIX / ASK).
5. FIX인 ID는 **그 ID의 줄 전체를 고친 버전**으로 `data/effects/review/results/REVIEW_134_fixrows.csv`에 쓴다 (12열 표준 형식, REVIEW_RULES 6장).
6. 제출 전에 REVIEW_RULES 8장의 자체 점검을 한다.
7. `data/effects/PROGRESS.md` 맨 아래에 한 줄 추가하고, 작업 브랜치 `chatgpt-workspace`에만 저장한다(`main`은 읽기 전용). 그다음 **멈추고** 보고한다. 다음 주문서는 사용자가 지시할 때만 시작한다.

- 결과 파일 1: `data/effects/review/results/REVIEW_134_verdict.csv`
- 결과 파일 2: `data/effects/review/results/REVIEW_134_fixrows.csv` (FIX가 하나도 없으면 헤더만 있는 파일)
- 보고 형식(한 줄): `REVIEW_134 완료. ID 30/30, OK a / FIX b / ASK c, 불확실: X0….`
- 이 파일에 있는 ID만 다룬다. 다른 ID·다른 파일의 내용을 가져와 섞지 않는다.

## 줄 표기법
현재 줄은 `r번호 | source_span | trigger | condition | cost | target | operation | value | duration | confidence | note` 순서다. `∅`는 빈칸이다. 원문의 `/`는 카드 위 줄바꿈 자리이므로 문장을 이어서 읽는다.

---

### X08238 | 카일테콥 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: ▶ 어설트어택(공격기술) : 공격시 해당 히어로가 지닌 히어로 능력 카운터 수가 1 상승합니다. / ★ 어설트어택 : 아군 소각장 로그 소속 유닛을 1 소각하고, 아군 핸드 빈공간 1에 암살독구매 생성.▶ 암살독구매 : 아군 필드 로그 소속 유닛 +1만큼의 적 필드 유닛에게 약점부여 상태를 3턴 부여하고, 이미 약점부여 상태가 있다면 공체 4 감소.
- 특수기술: 일반공격
- 현재 줄(검토 대상):
  - r1 | 공격시 해당 히어로가 지닌 히어로 능력 카운터 수가 1 상승합니다. | on_attack | ∅ | ∅ | own_player | modify_hero_point | hero_point=히어로 능력 카운터;value=+1 | instant | high | 사용자 확정: 히어로 능력 카운터 증감은 히어로 포인트 증감과 같은 개념; 기간정리1210:R1
  - r2 | 아군 소각장 로그 소속 유닛을 1 소각하고, | activated | ∅ | ∅ | ally_discard_pile | discard_card | count=1;filter=로그 소속 유닛 | instant | medium | ∅
  - r3 | 아군 핸드 빈공간 1에 암살독구매 생성. | activated | ∅ | ∅ | other | create_card | card=암살독구매;count=1;destination=아군 핸드 빈공간 | instant | high | ∅
  - r4 | 아군 필드 로그 소속 유닛 +1만큼의 적 필드 유닛에게 약점부여 상태를 3턴 부여하고, | on_summon | 암살독구매 소환 | ∅ | all_enemies | apply_status | status=약점부여;count=아군 로그 소속 유닛 수+1;selection=앞쪽부터 | n_turns:3 | medium | 동적 대상 수만큼 적 필드 앞쪽부터
  - r5 | 이미 약점부여 상태가 있다면 공체 4 감소. | on_summon | 암살독구매 소환; 이미 약점부여 상태 | ∅ | all_enemies | modify_stats | ap=-4;hp=-4 | n_turns:1 | medium | 공체=AP/HP

### X08239 | 에셀레하이스 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: ▶ 프로즌워터(공격기술) : 공격시 해당 히어로가 지닌 히어로 능력 카운터 수가 1 상승합니다. / ★ 프로즌워터 : 아군 소각장 터틀 종족 유닛을 1 소각하고, 아군 핸드 빈공간 1에 범핑터틀 생성.▶ 범핑터틀 : 아군 필드 터틀 종족 유닛 수만큼의 적 필드 유닛에게 스턴상태를 2턴간 부여.
- 특수기술: 일반공격
- 현재 줄(검토 대상):
  - r1 | 공격시 해당 히어로가 지닌 히어로 능력 카운터 수가 1 상승합니다. | on_attack | ∅ | ∅ | own_player | modify_hero_point | hero_point=히어로 능력 카운터;value=+1 | instant | high | 사용자 확정: 히어로 능력 카운터 증감은 히어로 포인트 증감과 같은 개념; 기간정리1210:R1
  - r2 | 아군 소각장 터틀 종족 유닛을 1 소각하고, | activated | ∅ | ∅ | ally_discard_pile | discard_card | count=1;filter=터틀 종족 유닛 | instant | medium | ∅
  - r3 | 아군 핸드 빈공간 1에 범핑터틀 생성. | activated | ∅ | ∅ | other | create_card | card=범핑터틀;count=1;destination=아군 핸드 빈공간 | instant | high | ∅
  - r4 | 아군 필드 터틀 종족 유닛 수만큼의 적 필드 유닛에게 스턴상태를 2턴간 부여. | on_summon | 범핑터틀 소환 | ∅ | all_enemies | apply_status | status=스턴;count=아군 터틀 종족 유닛 수;selection=앞쪽부터 | n_turns:2 | medium | 동적 대상 수만큼 적 필드 앞쪽부터

### X08240 | 스실라 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: ▶ 리프어택(공격기술) : 공격시 해당 히어로가 지닌 히어로 능력 카운터 수가 1 상승합니다. / ★ 리프어택 : 아군 소각장 레인저 소속 유닛을 1 소각하고, 아군 핸드 빈공간 1에 사냥준비 생성.▶ 사냥준비 : 아군 필드 레인져 소속 유닛 전체에게 숲잠입상태 2턴 부여.
- 특수기술: 일반공격
- 현재 줄(검토 대상):
  - r1 | 공격시 해당 히어로가 지닌 히어로 능력 카운터 수가 1 상승합니다. | on_attack | ∅ | ∅ | own_player | modify_hero_point | hero_point=히어로 능력 카운터;value=+1 | instant | high | 사용자 확정: 히어로 능력 카운터 증감은 히어로 포인트 증감과 같은 개념; 기간정리1210:R1
  - r2 | 아군 소각장 레인저 소속 유닛을 1 소각하고, | activated | ∅ | ∅ | ally_discard_pile | discard_card | count=1;filter=레인저 소속 유닛 | instant | medium | ∅
  - r3 | 아군 핸드 빈공간 1에 사냥준비 생성. | activated | ∅ | ∅ | other | create_card | card=사냥준비;count=1;destination=아군 핸드 빈공간 | instant | high | ∅
  - r4 | 아군 필드 레인져 소속 유닛 전체에게 숲잠입상태 2턴 부여. | on_summon | 사냥준비 소환; 레인저 소속 | ∅ | all_allies | apply_status | status=숲잠입 | n_turns:2 | medium | 레인저 소속 유닛 전체

### X08241 | 기미어 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: ▶ 고양이연금술(공격기술) : 공격시 해당 히어로가 지닌 히어로 능력 카운터 수가 1 상승합니다. / ★ 고양이연금술 : 아군 소각장 콜렉터 소속 유닛을 1 소각하고, 아군 핸드 빈공간에 재산강탈 생성.▶ 재산강탈 : 아군 핸드 브로커,콜렉터 소속 유닛 1 소각 후 소각 유닛과 동일 레벨 적 핸드카드를 모두 1만SP 카드로 교체.
- 특수기술: 일반공격
- 현재 줄(검토 대상):
  - r1 | 공격시 해당 히어로가 지닌 히어로 능력 카운터 수가 1 상승합니다. | on_attack | ∅ | ∅ | own_player | modify_hero_point | hero_point=히어로 능력 카운터;value=+1 | instant | high | 사용자 확정: 히어로 능력 카운터 증감은 히어로 포인트 증감과 같은 개념; 기간정리1210:R1
  - r2 | 아군 소각장 콜렉터 소속 유닛을 1 소각하고, | activated | ∅ | ∅ | ally_discard_pile | discard_card | count=1;filter=콜렉터 소속 유닛 | instant | medium | ∅
  - r3 | 아군 핸드 빈공간에 재산강탈 생성. | activated | ∅ | ∅ | other | create_card | card=재산강탈;count=1;destination=아군 핸드 빈공간 | instant | high | ∅
  - r4 | 아군 핸드 브로커,콜렉터 소속 유닛 1 소각 후 | activated | 재산강탈 사용 | ∅ | ally_hand_unit_one | discard_card | count=1;filter=브로커 또는 콜렉터 소속 | instant | medium | ∅
  - r5 | 소각 유닛과 동일 레벨 적 핸드카드를 모두 1만SP 카드로 교체. | activated | 재산강탈 사용 | ∅ | other | transform_card | cards=적 핸드;condition=소각 유닛과 동일 레벨;replacement=1만SP 카드 | instant | medium | 적 핸드 전체 중 동일 레벨 카드

### X08242 | 에르마후타 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: ▶ 보물탐사(공격기술) : 공격시 해당 히어로가 지닌 히어로 능력 카운터 수가 1 상승합니다. / ★ 보물탐사 : 아군 소각장 미어캣 종족 유닛을 1 소각하고, 아군 핸드 빈공간 1에 진지탈환 생성.▶ 진지탈환 : 아군 백필드 모래언덕, 깊은동굴 지형 수 합만큼의 AP를 가진(영구) 미어캣방패병을 아군 필드 빈공간 전체에 소환 후, 소환된 유닛 수 절반만큼 아군 백필드 무소울 생성시형을 깊은동굴로 교체.
- 특수기술: 일반공격
- 현재 줄(검토 대상):
  - r1 | 공격시 해당 히어로가 지닌 히어로 능력 카운터 수가 1 상승합니다. | on_attack | ∅ | ∅ | own_player | modify_hero_point | hero_point=히어로 능력 카운터;value=+1 | permanent | high | 사용자 확정: 히어로 능력 카운터 증감은 히어로 포인트 증감과 같은 개념
  - r2 | 아군 소각장 미어캣 종족 유닛을 1 소각하고, | activated | ∅ | ∅ | ally_discard_pile | discard_card | count=1;filter=미어캣 종족 유닛 | instant | medium | ∅
  - r3 | 아군 핸드 빈공간 1에 진지탈환 생성. | activated | ∅ | ∅ | other | create_card | card=진지탈환;count=1;destination=아군 핸드 빈공간 | instant | high | ∅
  - r4 | 아군 백필드 모래언덕, 깊은동굴 지형 수 합만큼의 AP를 가진(영구) 미어캣방패병을 아군 필드 빈공간 전체에 소환 후, | activated | 진지탈환 사용 | ∅ | ally_empty_slot | create_card | card=미어캣방패병;count=모든 빈공간;ap=모래언덕+깊은동굴 수;ap_duration=permanent | instant | medium | 필드 빈공간 전체 소환
  - r5 | 소환된 유닛 수 절반만큼 아군 백필드 무소울 생성시형을 깊은동굴로 교체. | activated | 진지탈환 사용 | ∅ | ally_backfield_terrain | change_attribute | attribute=깊은동굴;count=소환된 유닛 수/2 | instant | medium | 절반 수량 올림/내림 미확정; 원문 표기 '무소울 생성시형'

### X08243 | 르이야하 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: ▶ 플라이어윙(공격기술) : 공격시 해당 히어로가 지닌 히어로 능력 카운터 수가 1 상승합니다. / ★ 플라이어윙 : 아군 소각장 트윙클 소속 유닛을 1 소각하고, 아군 핸드 빈공간 1에 트윙클전송진 생성.▶ 트윙클전송진 : 아군 필드 트윙클 소속 유닛 전체의 AP 합 절반(내림) 만큼의 레벨 이하인 아군 핸드 트윙클 소속 유닛 1을 아군 필드 빈공간에 복사생성.
- 특수기술: 일반공격
- 현재 줄(검토 대상):
  - r1 | 공격시 해당 히어로가 지닌 히어로 능력 카운터 수가 1 상승합니다. | on_attack | ∅ | ∅ | own_player | modify_hero_point | hero_point=히어로 능력 카운터;value=+1 | instant | high | 사용자 확정: 히어로 능력 카운터 증감은 히어로 포인트 증감과 같은 개념; 기간정리1210:R1
  - r2 | 아군 소각장 트윙클 소속 유닛을 1 소각하고, | activated | ∅ | ∅ | ally_discard_pile | discard_card | count=1;filter=트윙클 소속 유닛 | instant | medium | ∅
  - r3 | 아군 핸드 빈공간 1에 트윙클전송진 생성. | activated | ∅ | ∅ | other | create_card | card=트윙클전송진;count=1;destination=아군 핸드 빈공간 | instant | high | ∅
  - r4 | 아군 필드 트윙클 소속 유닛 전체의 AP 합 절반(내림) 만큼의 레벨 이하인 아군 핸드 트윙클 소속 유닛 1을 아군 필드 빈공간에 복사생성. | activated | 트윙클전송진 사용; 핸드 유닛 레벨 ≤ 내림(아군 필드 트윙클 유닛 AP 합/2) | ∅ | ally_empty_slot | create_card | card=조건에 맞는 아군 핸드 트윙클 유닛 1의 복사;count=1 | instant | medium | 복사 대상 선택 기준 미확정

### X08244 | 메그나포 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: ★ 딥카오스 : 적 1파괴시, 적 필드 맨 뒤 유닛 1에게 카오스상태 1턴간 부여.▶ 카오스상태 : 매턴 소울코스트 시 킬수가 1 감소되며 상태 해제시 킬수가 없으면 파괴. / ☆ 섀도우펌핑 : AP,HP+1 ○.- AP,HP+1 : 코스트를 지불할 때마다 능력 보유 유닛의 AP와 HP를 1 증가시킨다. (현재의 능력치 기준에 따라 필요소울 변화).◆ 기본코스트 : 최초발동시나 해당 유닛의 공체합이 0~10 일때 무소울 1을 지불하여 AP/HP+1.◆ 추가코스트1 : 해당 유닛의 공체합이 11~19 일때 무소울 2을 AP/HP+1.◆ 추가코스트2 : 해당 유닛의 공체합이 20이상 일때 무소울 3을 지불하여 AP/HP+1.
- 특수기술: 딥카오스
- 현재 줄(검토 대상):
  - r1 | 적 1파괴시, 적 필드 맨 뒤 유닛 1에게 카오스상태 1턴간 부여. | on_kill | 적 1 파괴 | ∅ | last_enemy_field_unit | apply_status | status=카오스 | n_turns:1 | high | ∅
  - r2 | 매턴 소울코스트 시 킬수가 1 감소되며 | on_soul_cost | 상태=카오스 | ∅ | self | other | kill_count=-1 | instant | low | 킬 수 감소 전용 operation 부재; 허용 값 추가 후보: modify_kill_count
  - r3 | 상태 해제시 킬수가 없으면 파괴. | on_status_end | 상태=카오스; 킬 수=0 | ∅ | self | destroy | ∅ | instant | medium | ∅
  - r4 | 최초발동시나 해당 유닛의 공체합이 0~10 일때 무소울 1을 지불하여 AP/HP+1. | activated | 최초 발동 또는 공체합 0~10 | 무소울 1 | self | modify_stats | ap=+1;hp=+1 | n_turns:1 | medium | 섀도우펌핑
  - r5 | 해당 유닛의 공체합이 11~19 일때 무소울 2을 AP/HP+1. | activated | 공체합 11~19 | 무소울 2 | self | modify_stats | ap=+1;hp=+1 | n_turns:1 | medium | 섀도우펌핑
  - r6 | 해당 유닛의 공체합이 20이상 일때 무소울 3을 지불하여 AP/HP+1. | activated | 공체합 ≥ 20 | 무소울 3 | self | modify_stats | ap=+1;hp=+1 | n_turns:1 | medium | 섀도우펌핑

### X08245 | 메사 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: ★ 나락의화염 : 자신의 레벨 이하 적 유닛 1 파괴시, 파이어볼, 레벨 넘는 유닛 파괴시 파이어링 아군 필드 맨 뒤에 행불로 소환.. / ★ 기선제압 : 적군이 아군보다 이하 레벨일 경우 데미지를 1 덜 받는다.. / ☆ 섀도우펌핑 : AP,HP+1 ○.- AP,HP+1 : 코스트를 지불할 때마다 능력 보유 유닛의 AP와 HP를 1 증가시킨다. (현재의 능력치 기준에 따라 필요소울 변화).◆ 기본코스트 : 최초발동시나 해당 유닛의 공체합이 0~10 일때 무소울 1을 지불하여 AP/HP+1.◆ 추가코스트1 : 해당 유닛의 공체합이 11~19 일때 무소울 2을 AP/HP+1.◆ 추가코스트2 : 해당 유닛의 공체합이 20이상 일때 무소울 3을 지불하여 AP/HP+1.
- 특수기술: 나락의화염/기선제압
- 현재 줄(검토 대상):
  - r1 | 자신의 레벨 이하 적 유닛 1 파괴시, 파이어볼, | on_kill | 파괴한 적 레벨 ≤ 자신 레벨 | ∅ | last_ally_field_unit | create_card | card=파이어볼;count=1;action=불능 | instant | medium | 맨 뒤 소환
  - r2 | 레벨 넘는 유닛 파괴시 파이어링 아군 필드 맨 뒤에 행불로 소환.. | on_kill | 파괴한 적 레벨 > 자신 레벨 | ∅ | last_ally_field_unit | create_card | card=파이어링;count=1;action=불능 | instant | medium | 맨 뒤 소환
  - r3 | 적군이 아군보다 이하 레벨일 경우 데미지를 1 덜 받는다.. | on_damaged | 상대 레벨 ≤ 자신 레벨 | ∅ | self | reduce_damage_taken | damage=1 | this_attack | high | 기선제압
  - r4 | 최초발동시나 해당 유닛의 공체합이 0~10 일때 무소울 1을 지불하여 AP/HP+1. | activated | 최초 발동 또는 공체합 0~10 | 무소울 1 | self | modify_stats | ap=+1;hp=+1 | n_turns:1 | medium | 섀도우펌핑
  - r5 | 해당 유닛의 공체합이 11~19 일때 무소울 2을 AP/HP+1. | activated | 공체합 11~19 | 무소울 2 | self | modify_stats | ap=+1;hp=+1 | n_turns:1 | medium | 섀도우펌핑
  - r6 | 해당 유닛의 공체합이 20이상 일때 무소울 3을 지불하여 AP/HP+1. | activated | 공체합 ≥ 20 | 무소울 3 | self | modify_stats | ap=+1;hp=+1 | n_turns:1 | medium | 섀도우펌핑

### X08246 | 레비아탄 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: ★ 기술방어 : 자신 방어시, 상대의 특수기술을 일반공격 기술로 변환.▶ 해당 유닛은 필드 소환시 하급강화상태가 무한턴 부여됩니다. / ★ 하급강화상태 : AP+2☆ 섀도우펌핑 : AP,HP+1 ○,AP,HP+1(현재의 능력치 기준에 따라 필요소울 변화).◆ 기본코스트 : 최초발동시나 해당 유닛의 공체합이 0~10 일때 무소울 1을 지불하여 AP/HP+1.◆ 추가코스트1 : 해당 유닛의 공체합이 11~19 일때 무소울 2 지불◆ 추가코스트2 : 해당 유닛의 공체합이 20이상 일때 무소울 3 지불.
- 특수기술: 기술방어
- 현재 줄(검토 대상):
  - r1 | 자신 방어시, 상대의 특수기술을 일반공격 기술로 변환. | on_defend | ∅ | ∅ | opponent | replace_skill | skill=일반공격 | n_turns:1 | high | ∅
  - r2 | 해당 유닛은 필드 소환시 하급강화상태가 무한턴 부여됩니다. | on_summon | ∅ | ∅ | self | apply_status | status=하급강화 | persistent | high | 하급강화상태: AP+2
  - r3 | 최초발동시나 해당 유닛의 공체합이 0~10 일때 무소울 1을 지불하여 AP/HP+1. | activated | 최초 발동 또는 공체합 0~10 | 무소울 1 | self | modify_stats | ap=+1;hp=+1 | n_turns:1 | medium | 섀도우펌핑
  - r4 | 해당 유닛의 공체합이 11~19 일때 무소울 2 지불 | activated | 공체합 11~19 | 무소울 2 | self | modify_stats | ap=+1;hp=+1 | n_turns:1 | medium | 섀도우펌핑
  - r5 | 해당 유닛의 공체합이 20이상 일때 무소울 3 지불. | activated | 공체합 ≥ 20 | 무소울 3 | self | modify_stats | ap=+1;hp=+1 | n_turns:1 | medium | 섀도우펌핑

### X08247 | 비스트마스터 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: ★ 네추럴서먼 : 적1 파괴시, 해당 유닛 레벨 이하인 아군 핸드유닛1을 복사하여 아군 필드 맨 뒤에 소환.. / ☆ 섀도우펌핑 : AP,HP+1 ○.- AP,HP+1 : 코스트를 지불할 때마다 능력 보유 유닛의 AP와 HP를 1 증가시킨다. (현재의 능 력치 기준에 따라 필요소울 변화).◆ 기본코스트 : 최초발동시나 해당 유닛의 공체합이 0~10 일때 무소울 1을 지불하여 AP/HP+1.◆ 추가코스트1 : 해당 유닛의 공체합이 11~19 일때 무소울 2을 AP/HP+1.◆ 추가코스트2 : 해당 유닛의 공체합이 20이상 일때 무소울 3을 지불하여 AP/HP+1.
- 특수기술: 네추럴서먼
- 현재 줄(검토 대상):
  - r1 | 최초발동시나 해당 유닛의 공체합이 0~10 일때 무소울 1을 지불하여 AP/HP+1. | activated | 최초 발동 또는 공체합 0~10 | 무소울 1 | self | modify_stats | ap=+1;hp=+1 | n_turns:1 | medium | 섀도우펌핑
  - r2 | 해당 유닛의 공체합이 11~19 일때 무소울 2을 AP/HP+1. | activated | 공체합 11~19 | 무소울 2 | self | modify_stats | ap=+1;hp=+1 | n_turns:1 | medium | 섀도우펌핑
  - r3 | 해당 유닛의 공체합이 20이상 일때 무소울 3을 지불하여 AP/HP+1. | activated | 공체합 ≥ 20 | 무소울 3 | self | modify_stats | ap=+1;hp=+1 | n_turns:1 | medium | 섀도우펌핑
  - r4 | 적1 파괴시, 해당 유닛 레벨 이하인 아군 핸드유닛1을 복사하여 아군 필드 맨 뒤에 소환.. | on_kill | 적 1 파괴; 아군 핸드 유닛 레벨 ≤ 자신 레벨 | ∅ | last_ally_field_unit | create_card | card=조건에 맞는 아군 핸드 유닛 1의 복사;count=1 | instant | medium | 맨 뒤 소환; 복사 대상 선택 기준 미확정

### X08248 | 실렌 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: ★ 솔버스트 : 준비턴에 남은 무소울만큼 자신의 AP에 더하여 공격한다. / ☆ 섀도우펌핑 : AP,HP+1 ○.- AP,HP+1 : 코스트를 지불할 때마다 능력 보유 유닛의 AP와 HP를 1 증가시킨다. (현재의 능 력치 기준에 따라 필요소울 변화).◆ 기본코스트 : 최초발동시나 해당 유닛의 공체합이 0~10 일때 무소울 1을 지불하여 AP/HP+1.◆ 추가코스트1 : 해당 유닛의 공체합이 11~19 일때 무소울 2을 AP/HP+1.◆ 추가코스트2 : 해당 유닛의 공체합이 20이상 일때 무소울 3을 지불하여 AP/HP+1.
- 특수기술: 솔버스트
- 현재 줄(검토 대상):
  - r1 | 최초발동시나 해당 유닛의 공체합이 0~10 일때 무소울 1을 지불하여 AP/HP+1. | activated | 최초 발동 또는 공체합 0~10 | 무소울 1 | self | modify_stats | ap=+1;hp=+1 | n_turns:1 | medium | 섀도우펌핑
  - r2 | 해당 유닛의 공체합이 11~19 일때 무소울 2을 AP/HP+1. | activated | 공체합 11~19 | 무소울 2 | self | modify_stats | ap=+1;hp=+1 | n_turns:1 | medium | 섀도우펌핑
  - r3 | 해당 유닛의 공체합이 20이상 일때 무소울 3을 지불하여 AP/HP+1. | activated | 공체합 ≥ 20 | 무소울 3 | self | modify_stats | ap=+1;hp=+1 | n_turns:1 | medium | 섀도우펌핑
  - r4 | 준비턴에 남은 무소울만큼 자신의 AP에 더하여 공격한다. | on_attack | 준비턴 | ∅ | self | set_attack_power | AP+준비턴에 남은 무소울 | this_attack | high | ∅

### X08249 | 흰달토끼 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 마일리지상점이동 / 달부수기 / 자신 파괴시, 적 백필드 지형 중 유소울을 생성하지 않는 지형 1을 파괴.
- 특수기술: 달부수기
- 현재 줄(검토 대상):
  - r1 | 마일리지상점이동 | passive | ∅ | ∅ | self | none | ∅ | instant | high | 획득처 정보; 기간정리1210:R4b
  - r2 | 자신 파괴시, 적 백필드 지형 중 유소울을 생성하지 않는 지형 1을 파괴. | on_destroy | ∅ | ∅ | enemy_backfield_terrain | destroy | ∅ | instant | medium | 유소울 미생성 지형 1장

### X08250 | 아우툼누스 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: ▶ 메가브레스 : 적 1파괴 시, 적 핸드 유닛 카드 1을 소각한다.▶ 섀도우펌핑○○○(봉인해제) : 사용시마다 AP/HP+2
- 특수기술: 메가브레스
- 현재 줄(검토 대상):
  - r1 | 적 1파괴 시, 적 핸드 유닛 카드 1을 소각한다. | on_kill | 적 1 파괴 | ∅ | enemy_hand_unit_one | discard_card | count=1;from=적 핸드 | instant | high | ∅
  - r2 | 사용시마다 AP/HP+2 | activated | 봉인해제 | 무소울 3 | self | modify_stats | ap=+2;hp=+2 | n_turns:1 | medium | 섀도우펌핑 3무소울 비용

### X08251 | 체페란트 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: ▶ 시공의단절 : 방어시, 상대의 등급에 따라 받는 데미지가 감소된다.프리, 커먼, 언커먼 : 1.레어, 스페셜, 이벤트 : 2.유니크, 시크릿, 에픽 : 3..▶ 레전드오라 : 유니크, 시크릿, 에픽 등급이 아닌 아군 필드 유닛 전체 AP, HP + 1
- 특수기술: 시공의단절
- 현재 줄(검토 대상):
  - r1 | 프리, 커먼, 언커먼 : 1. | on_defend | 상대 등급=프리/커먼/언커먼 | ∅ | self | reduce_damage_taken | damage=1 | this_attack | high | 시공의단절
  - r2 | 레어, 스페셜, 이벤트 : 2. | on_defend | 상대 등급=레어/스페셜/이벤트 | ∅ | self | reduce_damage_taken | damage=2 | this_attack | high | 시공의단절
  - r3 | 유니크, 시크릿, 에픽 : 3. | on_defend | 상대 등급=유니크/시크릿/에픽 | ∅ | self | reduce_damage_taken | damage=3 | this_attack | high | 시공의단절
  - r4 | 유니크, 시크릿, 에픽 등급이 아닌 아군 필드 유닛 전체 AP, HP + 1 | passive | 유닛 등급이 유니크/시크릿/에픽이 아님 | ∅ | all_allies | modify_stats | ap=+1;hp=+1 | while_on_field | medium | 레전드오라

### X08252 | 벨라 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: ▶ 잭오랜턴 : 적1 파괴시, 자신을 제외한 아이템 미장착 유닛1에게 무속성의 할로윈 아이템 카드를 장착시킨다.. / ★할로윈 : 0 / -1 /+3
- 특수기술: 잭오랜턴
- 현재 줄(검토 대상):
  - r1 | 적1 파괴시, 자신을 제외한 아이템 미장착 유닛1에게 무속성의 할로윈 아이템 카드를 장착시킨다.. | on_kill | 적 1 파괴; 자신 제외; 아이템 미장착 | ∅ | next_ally_field_unit | equip_card | card=무속성 할로윈 아이템 | while_equipped | medium | 아이템 미장착 유닛 1 선택
  - r2 | 할로윈 : 0 / -1 /+3 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=0;dp=-1;hp=+3 | while_equipped | high | 장착 아이템 수치

### X08253 | 루체르나 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: ▶ 잭오랜턴 : 적1 파괴시, 자신을 제외한 아이템 미장착 유닛1에게 무속성의 할로윈 아이템 카드를 장착시킨다..▶ 할로윈파티 : 자신 파괴시, 아군 소각장에 위치한 할로윈 아이템 카드 2장을 소각한 후 루체르나 원본 카드를 아군 필드 맨 뒤에에 재생성한다.. / ★할로윈 : 0 / -1 /+3
- 특수기술: 잭오랜턴/할로윈파티
- 현재 줄(검토 대상):
  - r1 | 적1 파괴시, 자신을 제외한 아이템 미장착 유닛1에게 무속성의 할로윈 아이템 카드를 장착시킨다.. | on_kill | 적 1 파괴; 자신 제외; 아이템 미장착 | ∅ | next_ally_field_unit | equip_card | card=무속성 할로윈 아이템 | while_equipped | medium | 아이템 미장착 유닛 1 선택
  - r2 | 자신 파괴시, 아군 소각장에 위치한 할로윈 아이템 카드 2장을 소각한 후 | on_destroy | ∅ | ∅ | ally_discard_pile | discard_card | count=2;filter=할로윈 아이템 | instant | medium | ∅
  - r3 | 루체르나 원본 카드를 아군 필드 맨 뒤에에 재생성한다.. | on_destroy | ∅ | ∅ | last_ally_field_unit | create_card | card=루체르나 원본 카드;count=1 | instant | medium | 맨 뒤 재생성
  - r4 | 할로윈 : 0 / -1 /+3 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=0;dp=-1;hp=+3 | while_equipped | high | 장착 아이템 수치

### X08254 | 이네트 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 마일리지상점이동 / 혼란공격 : AP1 이상으로 공격시 상대의 AP와 HP가 바뀐다. / ▶ 해당 카드는 1차 강화능력을 가지고 있습니다. / ▶ 1차강화능력 : 핸드에서 소각장으로 버릴 경우 사용가능한 무소울 1을 생성. / ▶ 유닛 상성 : ①이네트 → 폴른나이트 : HP+2, ② 폴른나이트 → 이네트 : AP/HP+1, 코인률 -10%
- 특수기술: 혼란공격
- 현재 줄(검토 대상):
  - r1 | 마일리지상점이동 | passive | ∅ | ∅ | self | none | ∅ | instant | high | 획득처 정보; 기간정리1210:R4b
  - r2 | AP1 이상으로 공격시 상대의 AP와 HP가 바뀐다. | on_attack | AP ≥ 1 | ∅ | opponent | swap_stats | ap<->hp | n_turns:1 | high | 혼란공격
  - r3 | 핸드에서 소각장으로 버릴 경우 사용가능한 무소울 1을 생성. | on_discard | 핸드에서 소각장으로 버릴 때 | ∅ | own_player | generate_soul | type=무소울;count=1 | instant | high | 1차 강화능력 공통 규칙
  - r4 | 이네트 → 폴른나이트 : HP+2 | on_attack | 상대=폴른나이트; 상성 이네트→폴른나이트 | ∅ | self | modify_stats | hp=+2 | this_attack | low | 유닛 상성 표의 적용 주체·시점 미확정
  - r5 | 폴른나이트 → 이네트 : AP/HP+1 | on_attack | 상대=폴른나이트; 상성 폴른나이트→이네트 | ∅ | opponent | modify_stats | ap=+1;hp=+1 | n_turns:1 | low | 유닛 상성 표의 적용 주체·시점 미확정
  - r6 | 코인률 -10% | on_attack | 상대=폴른나이트; 상성 폴른나이트→이네트 | ∅ | opponent | modify_coin | coin_rate=-10% | n_turns:1 | low | 유닛 상성 표의 적용 주체·시점 미확정

### X08256 | 심해의주인 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 마일리지상점이동 / 격노 : 방어시 적군 유닛에게 자신이 공격을 받으면 자신의 HP가 깎인 수치만큼 AP 상승. / ▶ 해당 카드는 1차 강화능력을 가지고 있습니다. / ▶ 1차강화능력 : 핸드에서 소각장으로 버릴 경우 사용가능한 무소울 1을 생성. / ▶ 해당 유닛은 상성을 가지고 있습니다. / 심해의주인 → 터틀방패병 : AP+1. / 터틀방패병 → 심해의주인 : AP/HP+2.
- 특수기술: 격노
- 현재 줄(검토 대상):
  - r1 | 마일리지상점이동 | passive | ∅ | ∅ | self | none | ∅ | instant | high | 획득처 정보; 기간정리1210:R4b
  - r2 | 핸드에서 소각장으로 버릴 경우 사용가능한 무소울 1을 생성. | on_discard | 핸드에서 소각장으로 버릴 때 | ∅ | own_player | generate_soul | type=무소울;count=1 | instant | high | 1차 강화능력 공통 규칙
  - r3 | 방어시 적군 유닛에게 자신이 공격을 받으면 자신의 HP가 깎인 수치만큼 AP 상승. | on_damaged | 방어 중 | ∅ | self | modify_stats | ap=+(감소한 HP) | this_attack | medium | 격노
  - r4 | 심해의주인 → 터틀방패병 : AP+1. | on_attack | 상대=터틀방패병; 상성 심해의주인→터틀방패병 | ∅ | self | modify_stats | ap=+1 | this_attack | low | 유닛 상성 표의 적용 주체·시점 미확정
  - r5 | 터틀방패병 → 심해의주인 : AP/HP+2. | on_attack | 상대=터틀방패병; 상성 터틀방패병→심해의주인 | ∅ | opponent | modify_stats | ap=+2;hp=+2 | n_turns:1 | low | 유닛 상성 표의 적용 주체·시점 미확정

### X08257 | 암플라리아 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 마일리지상점이동 / 컨슘 : Lv2 이하의 적 파괴시, 상대 유닛 HP 흡수. / ▶ 해당 카드는 1차 강화능력을 가지고 있습니다. / ▶ 1차강화능력 : 핸드에서 소각장으로 버릴 경우 사용가능한 무소울 1을 생성.
- 특수기술: 컨슘
- 현재 줄(검토 대상):
  - r1 | 마일리지상점이동 | passive | ∅ | ∅ | self | none | ∅ | instant | high | 획득처 정보; 기간정리1210:R4b
  - r2 | 핸드에서 소각장으로 버릴 경우 사용가능한 무소울 1을 생성. | on_discard | 핸드에서 소각장으로 버릴 때 | ∅ | own_player | generate_soul | type=무소울;count=1 | instant | high | 1차 강화능력 공통 규칙
  - r3 | Lv2 이하의 적 파괴시, 상대 유닛 HP 흡수. | on_kill | 상대 레벨 ≤ 2 | ∅ | self | modify_stats | hp=+(파괴한 상대 HP) | n_turns:1 | low | 흡수량 기준(원래 HP/남은 HP) 미확정

### X08261 | 야칼 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 마일리지상점이동 / ▶ 해당 카드는 2차 강화능력을 가지고 있습니다. / ▶ 2차강화능력 : 소울코스트시 해당 유닛의 속성 유소울 1과 무소울1 생성.
- 특수기술: 일반공격
- 현재 줄(검토 대상):
  - r1 | 소울코스트시 해당 유닛의 속성 유소울 1과 무소울1 생성. | on_soul_cost | 소울코스트시 | ∅ | own_player | generate_soul | 해당 유닛 속성 유소울 +1; 무소울 +1 | instant | medium | 복합 생성

### X08262 | 크롬카인 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 마일리지상점이동 / 화염공격 : AP1 이상으로 공격시 상대는 DP-1, HP-1(DP에 막힐 시 무효) / ▶ 해당 카드는 2차 강화능력을 가지고 있습니다. / ▶ 2차강화능력 : 소울코스트시 해당 유닛의 속성 유소울 1과 무소울1 생성.
- 특수기술: 화염공격
- 현재 줄(검토 대상):
  - r1 | AP1 이상으로 공격시 상대는 DP-1, HP-1(DP에 막힐 시 무효) | on_attack | AP1 이상, DP에 막히지 않을 경우 | ∅ | opponent | modify_stats | DP=-1;HP=-1 | n_turns:1 | medium | 복합 조건
  - r2 | 소울코스트시 해당 유닛의 속성 유소울 1과 무소울1 생성. | on_soul_cost | 소울코스트시 | ∅ | own_player | generate_soul | 해당 유닛 속성 유소울 +1; 무소울 +1 | instant | medium | 2차 강화 복합 생성

### X08263 | 근원의정령 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 마일리지상점이동 / 환상봉인 : AP 1이상으로 공격시, 적 유닛이 상태보유 유닛이면 AP/DP=0. / ▶ 해당 카드는 2차 강화능력을 가지고 있습니다. / ▶ 2차강화능력 : 소울코스트시 해당 유닛의 속성 유소울 1과 무소울1 생성.
- 특수기술: 환상봉인
- 현재 줄(검토 대상):
  - r1 | AP 1이상으로 공격시, 적 유닛이 상태보유 유닛이면 AP/DP=0. | on_attack | AP 1이상, 적 유닛이 상태보유 유닛 | ∅ | opponent | set_stats | AP=0;DP=0 | n_turns:1 | medium | 복합 조건
  - r2 | 소울코스트시 해당 유닛의 속성 유소울 1과 무소울1 생성. | on_soul_cost | 소울코스트시 | ∅ | own_player | generate_soul | 해당 유닛 속성 유소울 +1; 무소울 +1 | instant | medium | 2차 강화 복합 생성

### X08264 | 케츠카에삭 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 마일리지상점이동 / 연합공격 : AP 1이상으로 공격시, 아군 필드내 자신과 동일한 능력의 유닛수만큼 AP에추가데미지. / 환상압도: 방어시, 상대가 상태보유 유닛이면 받는 피해 2점 감소. / ▶ 해당 카드는 2차 강화능력을 가지고 있습니다. / ▶ 2차강화능력 : 소울코스트시 해당 유닛의 속성 유소울 1과 무소울1 생성.
- 특수기술: 연합공격/환상압도
- 현재 줄(검토 대상):
  - r1 | AP에추가데미지. | on_attack | AP 1 이상 공격 | ∅ | enemy_field_unit_1 | add_bonus_damage | 추가 피해=아군 필드 동일 능력 유닛 수 | this_attack | medium | 연합공격; 복합
  - r2 | 받는 피해 2점 감소. | on_defend | 상대가 상태 보유 유닛 | ∅ | self | reduce_damage_taken | 받는 피해 -2 | this_attack | high | 환상압도
  - r3 | 소울코스트시 해당 유닛의 속성 유소울 1과 무소울1 생성 | on_soul_cost | ∅ | ∅ | own_player | generate_soul | 해당 유닛 속성 유소울+1, 무소울+1 | instant | high | 2차 강화능력

### X08265 | 가르젠티탄 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 마일리지상점이동 / 연환공격: AP 1이상으로 공격시, 아군 필드 다음 유닛 AP +1. / ▶ 해당 카드는 2차 강화능력을 가지고 있습니다. / ▶ 2차강화능력 : 소울코스트시 해당 유닛의 속성 유소울 1과 무소울1 생성.
- 특수기술: 연환공격
- 현재 줄(검토 대상):
  - r1 | AP 1이상으로 공격시, 아군 필드 다음 유닛 AP +1. | on_attack | AP 1이상 | ∅ | next_ally_field_unit | modify_stats | AP=+1 | n_turns:1 | high | ∅
  - r2 | 소울코스트시 해당 유닛의 속성 유소울 1과 무소울1 생성. | on_soul_cost | 소울코스트시 | ∅ | own_player | generate_soul | 해당 유닛 속성 유소울 +1; 무소울 +1 | instant | medium | 2차 강화 복합 생성

### X08266 | 사스크리에 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 마일리지상점이동 / 기선제압 : 적군이 아군보다 이하 레벨일 경우 데미지를 1 덜 받는다. / ▶ 해당 카드는 2차 강화능력을 가지고 있습니다. / ▶ 2차강화능력 : 소울코스트시 해당 유닛의 속성 유소울 1과 무소울1 생성.
- 특수기술: 기선제압
- 현재 줄(검토 대상):
  - r1 | 적군이 아군보다 이하 레벨일 경우 데미지를 1 덜 받는다. | on_damaged | 적군 레벨이 아군 이하 | ∅ | self | reduce_damage_taken | 받는 데미지 -1 | this_attack | medium | 조건부
  - r2 | 소울코스트시 해당 유닛의 속성 유소울 1과 무소울1 생성. | on_soul_cost | 소울코스트시 | ∅ | own_player | generate_soul | 해당 유닛 속성 유소울 +1; 무소울 +1 | instant | medium | 2차 강화 복합 생성

### X08267 | 카르티나 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 마일리지상점이동 / 방어지원 : AP 1이상으로 공격시, 자신을 제외한 아군 필드 유닛 수=DP가 된다. / ▶ 해당 카드는 2차 강화능력을 가지고 있습니다. / ▶ 2차강화능력 : 소울코스트시 해당 유닛의 속성 유소울 1과 무소울1 생성.
- 특수기술: 방어지원
- 현재 줄(검토 대상):
  - r1 | AP 1이상으로 공격시, 자신을 제외한 아군 필드 유닛 수=DP가 된다. | on_attack | AP 1이상 | ∅ | self | set_stats | DP=자신 제외 아군 필드 유닛 수 | this_attack | medium | 산식
  - r2 | 소울코스트시 해당 유닛의 속성 유소울 1과 무소울1 생성. | on_soul_cost | 소울코스트시 | ∅ | own_player | generate_soul | 해당 유닛 속성 유소울 +1; 무소울 +1 | instant | medium | 2차 강화 복합 생성

### X08268 | 다르마라자 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 마일리지상점이동 / 기선제압 : 적군이 아군보다 이하 레벨일 경우 데미지를 1 덜 받는다. / ▶ 필드 소환시 중급제물상태 3턴 보유. / ★ 중급제물상태 : 아군 핸드 1번슬롯 카드 소각 후 종류별 효과 적용. / 상태 해제시 해당 유닛 소멸. / 빈공간 : 상태 -1턴. / 지형 : 제물상태 +3, AP, HP+1. / 유닛 : 제물상태 +3, AP+3. / 아이템 : 제물상태 +3, AP, HP+2. / 마법,인첸트 : 제물상태 +3, HP+3.
- 특수기술: 기선제압
- 현재 줄(검토 대상):
  - r1 | 적군이 아군보다 이하 레벨일 경우 데미지를 1 덜 받는다. | on_damaged | 공격자 레벨≤자신 레벨 | ∅ | self | reduce_damage_taken | 받는 피해 -1 | this_attack | medium | 기선제압
  - r2 | 필드 소환시 중급제물상태 3턴 보유 | on_summon | ∅ | ∅ | self | apply_status | 중급제물상태 | n_turns:3 | high | ∅
  - r3 | 아군 핸드 1번슬롯 카드 소각 후 종류별 효과 적용 | on_status_start | 중급제물상태 시작 | ∅ | ally_hand_card_one | discard_card | 아군 핸드 1번 카드 소각 | instant | medium | 복합
  - r4 | 상태 해제시 해당 유닛 소멸 | on_status_end | 중급제물상태 해제 | ∅ | self | destroy | 자신 소멸 | instant | high | ∅
  - r5 | 빈공간 : 상태 -1턴. | on_status_start | 아군 핸드 1번 슬롯이 빈 공간 | ∅ | self | apply_status | 중급제물상태 지속턴 -1 | instant | medium | 중급제물상태 지속턴 조정
  - r6 | 지형 : 제물상태 +3, AP, HP+1. | on_status_start | 아군 핸드 1번 카드가 지형 | ∅ | self | apply_status | 중급제물상태 지속턴 +3 | instant | medium | 중급제물상태 지속턴 조정
  - r7 | AP, HP+1. | on_status_start | 아군 핸드 1번 카드가 지형 | ∅ | self | modify_stats | AP+1, HP+1 | n_turns:3 | medium | 제물상태 지형 분기
  - r8 | 유닛 : 제물상태 +3, AP+3. | on_status_start | 아군 핸드 1번 카드가 유닛 | ∅ | self | apply_status | 중급제물상태 지속턴 +3 | instant | medium | 중급제물상태 지속턴 조정
  - r9 | AP+3. | on_status_start | 아군 핸드 1번 카드가 유닛 | ∅ | self | modify_stats | AP+3 | n_turns:3 | medium | 제물상태 유닛 분기
  - r10 | 아이템 : 제물상태 +3, AP, HP+2. | on_status_start | 아군 핸드 1번 카드가 아이템 | ∅ | self | apply_status | 중급제물상태 지속턴 +3 | instant | medium | 중급제물상태 지속턴 조정
  - r11 | AP, HP+2. | on_status_start | 아군 핸드 1번 카드가 아이템 | ∅ | self | modify_stats | AP+2, HP+2 | n_turns:3 | medium | 제물상태 아이템 분기
  - r12 | 마법,인첸트 : 제물상태 +3, HP+3. | on_status_start | 아군 핸드 1번 카드가 마법 또는 인첸트 | ∅ | self | apply_status | 중급제물상태 지속턴 +3 | instant | medium | 중급제물상태 지속턴 조정
  - r13 | HP+3. | on_status_start | 아군 핸드 1번 카드가 마법 또는 인첸트 | ∅ | self | modify_stats | HP+3 | n_turns:3 | medium | 제물상태 마법/인첸트 분기

### X08269 | 카오스제너럴 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 마일리지상점이동 / 용맹공격 : 자신보다 높거나 같은 레벨을 공격시 자신의 AP+1. / ▶ 필드 소환시 중급제물상태 3턴 보유. / ★ 중급제물상태 : 아군 핸드 1번슬롯 카드 소각 후 종류별 효과 적용. / 상태 해제시 해당 유닛 소멸. / 빈공간 : 상태 -1턴. / 지형 : 제물상태 +3, AP, HP+1. / 유닛 : 제물상태 +3, AP+3. / 아이템 : 제물상태 +3, AP, HP+2. / 마법,인첸트 : 제물상태 +3, HP+3.
- 특수기술: 용맹공격
- 현재 줄(검토 대상):
  - r1 | 자신보다 높거나 같은 레벨을 공격시 자신의 AP+1. | on_attack | 공격 대상 레벨≥자신 레벨 | ∅ | self | add_bonus_damage | 추가 피해 +1 | this_attack | high | 용맹공격
  - r2 | 필드 소환시 중급제물상태 3턴 보유 | on_summon | ∅ | ∅ | self | apply_status | 중급제물상태 | n_turns:3 | high | ∅
  - r3 | 빈공간 : 상태 -1턴. | on_status_start | 아군 핸드 1번 슬롯이 빈 공간 | ∅ | self | apply_status | 중급제물상태 지속턴 -1 | instant | medium | 중급제물상태 지속턴 조정
  - r4 | 지형 : 제물상태 +3 | on_status_start | 아군 핸드 1번 카드가 지형 | ∅ | self | apply_status | 중급제물상태 지속턴 +3 | instant | medium | 중급제물상태 지속턴 조정
  - r5 | AP, HP+1. | on_status_start | 아군 핸드 1번 카드가 지형 | ∅ | self | modify_stats | AP+1, HP+1 | n_turns:3 | medium | 제물상태 지형 분기
  - r6 | 유닛 : 제물상태 +3 | on_status_start | 아군 핸드 1번 카드가 유닛 | ∅ | self | apply_status | 중급제물상태 지속턴 +3 | instant | medium | 중급제물상태 지속턴 조정
  - r7 | AP+3. | on_status_start | 아군 핸드 1번 카드가 유닛 | ∅ | self | modify_stats | AP+3 | n_turns:3 | medium | 제물상태 유닛 분기
  - r8 | 아이템 : 제물상태 +3 | on_status_start | 아군 핸드 1번 카드가 아이템 | ∅ | self | apply_status | 중급제물상태 지속턴 +3 | instant | medium | 중급제물상태 지속턴 조정
  - r9 | AP, HP+2. | on_status_start | 아군 핸드 1번 카드가 아이템 | ∅ | self | modify_stats | AP+2, HP+2 | n_turns:3 | medium | 제물상태 아이템 분기
  - r10 | 마법,인첸트 : 제물상태 +3 | on_status_start | 아군 핸드 1번 카드가 마법 또는 인첸트 | ∅ | self | apply_status | 중급제물상태 지속턴 +3 | instant | medium | 중급제물상태 지속턴 조정
  - r11 | HP+3. | on_status_start | 아군 핸드 1번 카드가 마법 또는 인첸트 | ∅ | self | modify_stats | HP+3 | n_turns:3 | medium | 제물상태 마법/인첸트 분기
  - r12 | 상태 해제시 해당 유닛 소멸 | on_status_end | 중급제물상태 해제 | ∅ | self | destroy | 자신 소멸 | instant | high | 중급제물상태 종료

### X08270 | 소울메이즈 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 마일리지상점이동 / 공격이용 : 공격시 자신의 AP수치 반만큼(올림) 적 AP를 감소시키고, 감소된 수치만큼 자신의 AP에 더한다. / ▶ 필드 소환시 중급제물상태 3턴 보유. / ★ 중급제물상태 : 아군 핸드 1번슬롯 카드 소각 후 종류별 효과 적용. / 상태 해제시 해당 유닛 소멸. / 빈공간 : 상태 -1턴. / 지형 : 제물상태 +3, AP, HP+1. / 유닛 : 제물상태 +3, AP+3. / 아이템 : 제물상태 +3, AP, HP+2. / 마법,인첸트 : 제물상태 +3, HP+3.
- 특수기술: 공격이용
- 현재 줄(검토 대상):
  - r1 | 적 AP를 감소시키고 | on_attack | ∅ | ∅ | enemy_field_unit_1 | modify_stats | AP 감소량=ceil(자신 AP/2) | this_attack | medium | 공격이용; 복합
  - r2 | 필드 소환시 중급제물상태 3턴 보유 | on_summon | ∅ | ∅ | self | apply_status | 중급제물상태 | n_turns:3 | high | ∅
  - r3 | 빈공간 : 상태 -1턴. | on_status_start | 아군 핸드 1번 슬롯이 빈 공간 | ∅ | self | apply_status | 중급제물상태 지속턴 -1 | instant | medium | 중급제물상태 지속턴 조정
  - r4 | 지형 : 제물상태 +3 | on_status_start | 아군 핸드 1번 카드가 지형 | ∅ | self | apply_status | 중급제물상태 지속턴 +3 | instant | medium | 중급제물상태 지속턴 조정
  - r5 | AP, HP+1. | on_status_start | 아군 핸드 1번 카드가 지형 | ∅ | self | modify_stats | AP+1, HP+1 | n_turns:3 | medium | 제물상태 지형 분기
  - r6 | 유닛 : 제물상태 +3 | on_status_start | 아군 핸드 1번 카드가 유닛 | ∅ | self | apply_status | 중급제물상태 지속턴 +3 | instant | medium | 중급제물상태 지속턴 조정
  - r7 | AP+3. | on_status_start | 아군 핸드 1번 카드가 유닛 | ∅ | self | modify_stats | AP+3 | n_turns:3 | medium | 제물상태 유닛 분기
  - r8 | 아이템 : 제물상태 +3 | on_status_start | 아군 핸드 1번 카드가 아이템 | ∅ | self | apply_status | 중급제물상태 지속턴 +3 | instant | medium | 중급제물상태 지속턴 조정
  - r9 | AP, HP+2. | on_status_start | 아군 핸드 1번 카드가 아이템 | ∅ | self | modify_stats | AP+2, HP+2 | n_turns:3 | medium | 제물상태 아이템 분기
  - r10 | 마법,인첸트 : 제물상태 +3 | on_status_start | 아군 핸드 1번 카드가 마법 또는 인첸트 | ∅ | self | apply_status | 중급제물상태 지속턴 +3 | instant | medium | 중급제물상태 지속턴 조정
  - r11 | HP+3. | on_status_start | 아군 핸드 1번 카드가 마법 또는 인첸트 | ∅ | self | modify_stats | HP+3 | n_turns:3 | medium | 제물상태 마법/인첸트 분기
  - r12 | 상태 해제시 해당 유닛 소멸 | on_status_end | 중급제물상태 해제 | ∅ | self | destroy | 자신 소멸 | instant | high | 중급제물상태 종료
  - r13 | 감소된 수치만큼 자신의 AP에 더한다. | on_attack | ∅ | ∅ | self | modify_stats | AP 증가량=적 AP 감소량 | this_attack | medium | 공격이용; 복합

### X08271 | 가이아 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 마일리지상점이동 / 탈피공격 : AP 1이상 공격시, DP+1만큼 HP 증가. DP=0 / (DP가 0일 경우 발동하지 않습니다.) / ▶ 필드 소환시 중급제물상태 3턴 보유. / ★ 중급제물상태 : 아군 핸드 1번슬롯 카드 소각 후 종류별 효과 적용. / 상태 해제시 해당 유닛 소멸. / 빈공간 : 상태 -1턴. / 지형 : 제물상태 +3, AP, HP+1. / 유닛 : 제물상태 +3, AP+3. / 아이템 : 제물상태 +3, AP, HP+2. / 마법,인첸트 : 제물상태 +3, HP+3.
- 특수기술: 탈피공격
- 현재 줄(검토 대상):
  - r1 | DP+1만큼 HP 증가. | on_attack | AP 1 이상 공격; DP>0 | ∅ | self | modify_stats | HP 증가량=현재 DP | this_attack | medium | 탈피공격; 복합
  - r2 | 필드 소환시 중급제물상태 3턴 보유 | on_summon | ∅ | ∅ | self | apply_status | 중급제물상태 | n_turns:3 | high | ∅
  - r3 | 빈공간 : 상태 -1턴. | on_status_start | 아군 핸드 1번 슬롯이 빈 공간 | ∅ | self | apply_status | 중급제물상태 지속턴 -1 | instant | medium | 중급제물상태 지속턴 조정
  - r4 | 지형 : 제물상태 +3 | on_status_start | 아군 핸드 1번 카드가 지형 | ∅ | self | apply_status | 중급제물상태 지속턴 +3 | instant | medium | 중급제물상태 지속턴 조정
  - r5 | AP, HP+1. | on_status_start | 아군 핸드 1번 카드가 지형 | ∅ | self | modify_stats | AP+1, HP+1 | n_turns:3 | medium | 제물상태 지형 분기
  - r6 | 유닛 : 제물상태 +3 | on_status_start | 아군 핸드 1번 카드가 유닛 | ∅ | self | apply_status | 중급제물상태 지속턴 +3 | instant | medium | 중급제물상태 지속턴 조정
  - r7 | AP+3. | on_status_start | 아군 핸드 1번 카드가 유닛 | ∅ | self | modify_stats | AP+3 | n_turns:3 | medium | 제물상태 유닛 분기
  - r8 | 아이템 : 제물상태 +3 | on_status_start | 아군 핸드 1번 카드가 아이템 | ∅ | self | apply_status | 중급제물상태 지속턴 +3 | instant | medium | 중급제물상태 지속턴 조정
  - r9 | AP, HP+2. | on_status_start | 아군 핸드 1번 카드가 아이템 | ∅ | self | modify_stats | AP+2, HP+2 | n_turns:3 | medium | 제물상태 아이템 분기
  - r10 | 마법,인첸트 : 제물상태 +3 | on_status_start | 아군 핸드 1번 카드가 마법 또는 인첸트 | ∅ | self | apply_status | 중급제물상태 지속턴 +3 | instant | medium | 중급제물상태 지속턴 조정
  - r11 | HP+3. | on_status_start | 아군 핸드 1번 카드가 마법 또는 인첸트 | ∅ | self | modify_stats | HP+3 | n_turns:3 | medium | 제물상태 마법/인첸트 분기
  - r12 | 상태 해제시 해당 유닛 소멸 | on_status_end | 중급제물상태 해제 | ∅ | self | destroy | 자신 소멸 | instant | high | 중급제물상태 종료
  - r13 | DP=0 | on_attack | AP 1 이상 공격; 자신의 DP>0 | ∅ | self | set_stats | DP=0 | this_attack | high | 탈피공격
