# REVIEW_037 — 효과 28개 재검수 (X04004 ~ X04145, 종류: 마법)

이 작업은 **이미 만들어진 효과 표를 원문과 다시 대조해 틀린 곳을 찾는 일**이다. 새로 분류하는 일이 아니다. 이전 맥락은 없다고 생각하고 아래 순서를 **번호대로** 따른다.

## 순서
1. **`data/effects/review/REVIEW_RULES.md`를 끝까지 읽는다.** 판정 기준·오류 유형·출력 형식이 거기 있다. (읽지 않고 시작하면 결과를 쓸 수 없다.)
2. **`data/effects/orders/LITE_RULES.md`를 끝까지 읽는다.** 허용 값(trigger/target/operation/duration)과 확정 규칙이 거기 있다.
3. 이 파일 아래의 ID 블록을 **위에서부터 하나씩** 읽는다. 블록마다 REVIEW_RULES 3장의 순서(원문 조각 나누기 → 조각마다 대응 줄 찾기 → 줄 점검 → 판정)를 **실제로 수행**한다. 코드·키워드 검색으로 자동 판정하지 않는다.
4. ID마다 판정 한 줄을 `data/effects/review/results/REVIEW_037_verdict.csv`에 쓴다 (OK / FIX / ASK).
5. FIX인 ID는 **그 ID의 줄 전체를 고친 버전**으로 `data/effects/review/results/REVIEW_037_fixrows.csv`에 쓴다 (12열 표준 형식, REVIEW_RULES 6장).
6. 제출 전에 REVIEW_RULES 8장의 자체 점검을 한다.
7. `data/effects/PROGRESS.md` 맨 아래에 한 줄 추가하고, 작업 브랜치 `chatgpt-workspace`에만 저장한다(`main`은 읽기 전용). 그다음 **멈추고** 보고한다. 다음 주문서는 사용자가 지시할 때만 시작한다.

- 결과 파일 1: `data/effects/review/results/REVIEW_037_verdict.csv`
- 결과 파일 2: `data/effects/review/results/REVIEW_037_fixrows.csv` (FIX가 하나도 없으면 헤더만 있는 파일)
- 보고 형식(한 줄): `REVIEW_037 완료. ID 28/28, OK a / FIX b / ASK c, 불확실: X0….`
- 이 파일에 있는 ID만 다룬다. 다른 ID·다른 파일의 내용을 가져와 섞지 않는다.

## 줄 표기법
현재 줄은 `r번호 | source_span | trigger | condition | cost | target | operation | value | duration | confidence | note` 순서다. `∅`는 빈칸이다. 원문의 `/`는 카드 위 줄바꿈 자리이므로 문장을 이어서 읽는다.

---

### X04004 | 플레임클로 | 마법 | 카드 1장
- 효과문: 적군 1, 3, 5번 필드에 있는 / 유니트 카드는 각각 슬롯번 / 호의 2배 데미지를 받는다. / 해당 유니트는 DP=0.
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 적군 1, 3, 5번 필드에 있는 / 유니트 카드는 각각 슬롯번 / 호의 2배 데미지를 받는다. | activated | 적군 슬롯 1·3·5 유닛;피해량=각 슬롯 번호×2 | ∅ | slot_unit | deal_damage | damage=slot_number×2;slots=1,3,5 | instant | high | 슬롯 번호별 개별 피해
  - r2 | 해당 유니트는 DP=0. | activated | 앞 단계 슬롯 1·3·5 유닛 | ∅ | slot_unit | set_stats | dp=0;slots=1,3,5 | n_turns:1 | high | ∅

### X04006 | 불붙은검 | 마법 | 카드 1장
- 효과문: 아이템 착용한 아군 유닛1 / Lv과 아이템 Lv을 더한 수 / 치로 적 1부터 방체 단계별 / 데미지. 해당 아이템 파괴.
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 아이템 착용한 아군 유닛1 / Lv과 아이템 Lv을 더한 수 / 치로 적 1부터 방체 단계별 / 데미지. | activated | 아군 필드 유닛 1 아이템 장착;피해량=유닛 레벨+아이템 레벨 | ∅ | enemy_field_unit_1 | deal_damage | damage=아군 유닛 레벨+장착 아이템 레벨;order=DP→HP | instant | high | ∅
  - r2 | 해당 아이템 파괴. | activated | 앞 단계 아군 필드 유닛 1의 장착 아이템 | ∅ | equipped_unit | destroy | ∅ | instant | high | ∅

### X04008 | 워터폴휩 | 마법 | 카드 1장
- 효과문: 적군 필드 마법 1의 레벨 / 이상인 적군 유니트 전체는 / 해당 마법1의 레벨수만큼 / 공방체 각각 감소.
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 공방체 각각 감소. | activated | 대상 레벨≥적군 필드 마법 1 레벨;감소량=해당 마법 레벨 | ∅ | all_enemies | modify_stats | ap=-(마법 레벨);dp=-(마법 레벨);hp=-(마법 레벨) | n_turns:1 | high | ∅

### X04011 | 야수의포효 | 마법 | 카드 1장
- 효과문: 아군 필드 첫번째 유닛이 / 야수면 해당 유닛의 AP로 / 적 1에게 물리 데미지 후 / AP=0. 적군 전체 HP-1
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 아군 필드 첫번째 유닛이 / 야수면 해당 유닛의 AP로 / 적 1에게 물리 데미지 후 | activated | 아군 필드 첫 번째 유닛이 야수 능력;피해량=해당 유닛 AP | ∅ | enemy_field_unit_1 | deal_damage | damage=아군 첫 유닛 AP;type=물리 | instant | high | ∅
  - r2 | AP=0. | activated | 아군 필드 첫 번째 유닛이 야수 능력 | ∅ | ally_field_unit_1 | set_stats | ap=0 | n_turns:1 | high | ∅
  - r3 | 적군 전체 HP-1 | activated | 적군 필드 유닛 전체 | ∅ | all_enemies | modify_stats | hp=-1 | n_turns:1 | high | ∅

### X04012 | 알레르기 | 마법 | 카드 1장
- 효과문: 아군 백필드에 "꽃밭"이 / 있으면 적 유닛 전체 꽃밭 / 수만큼 AP 감소. HP-1후, / 꽃밭 1 요정의숲으로 교체.
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 적 유닛 전체 꽃밭 / 수만큼 AP 감소. | activated | 아군 백필드에 꽃밭 존재;감소량=아군 꽃밭 수 | ∅ | all_enemies | modify_stats | ap=-(아군 꽃밭 수) | n_turns:1 | high | ∅
  - r2 | HP-1후, | activated | 아군 백필드에 꽃밭 존재;적군 필드 유닛 전체 | ∅ | all_enemies | modify_stats | hp=-1 | n_turns:1 | high | ∅
  - r3 | 꽃밭 1 요정의숲으로 교체. | activated | 아군 백필드 꽃밭 1장 | ∅ | ally_backfield_terrain | transform_card | card=요정의숲 | instant | high | ∅

### X04028 | 홍수 | 마법 | 카드 1장
- 효과문: 물속성이 아닌 아군, 적군 / 필드유닛 전체는 2턴간 질 / 식상태 부여.
- 능력_규칙설명: ★ 질식 상태 : 상태유지턴에 따라 정하여진 AP/DP 감소 (3턴시 AP/DP-1, 2턴시 AP/DP-2, 1턴시 AP/DP-3).
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 질 / 식상태 부여. | activated | 물속성이 아닌 아군·적군 필드 유닛 | ∅ | other | apply_status | status=질식;scope=양 진영 필드 유닛 | n_turns:2 | high | 양 진영 동시 대상. 질식 상태의 턴별 AP/DP 감소는 능력_규칙설명 참조

### X04032 | 헤비아이리드 | 마법 | 카드 1장
- 효과문: 아군 마법 유닛1보다 레벨 / 이 낮은 적군 유닛은 2턴간 / 하급저주,하급블라인드,하 / 급중독 상태가 된다.
- 능력_규칙설명: ★ 하급저주 상태 : 코인 확률 20% 감소. / ★ 하급블라인드 상태 : AP-2. / ★ 하급중독 상태 : AP-1, DP-1, HP-1.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 하급저주, | activated | 대상=아군 필드 마법 유닛 1보다 레벨이 낮은 적군 유닛 | ∅ | all_enemies | apply_status | status=하급저주 | n_turns:2 | high | 코인 확률 20% 감소
  - r2 | 하급블라인드, | activated | 대상=아군 필드 마법 유닛 1보다 레벨이 낮은 적군 유닛 | ∅ | all_enemies | apply_status | status=하급블라인드 | n_turns:2 | high | AP-2
  - r3 | 하 / 급중독 상태가 된다. | activated | 대상=아군 필드 마법 유닛 1보다 레벨이 낮은 적군 유닛 | ∅ | all_enemies | apply_status | status=하급중독 | n_turns:2 | high | AP-1;DP-1;HP-1

### X04033 | 점핑샷 | 마법 | 카드 1장
- 효과문: 아군 필드 마법/장비 유닛1 / 의 AP로 적 야수 전체 물리 / 데미지. 해당유닛 장거리공 / 격기술 부여.
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 물리 / 데미지. | activated | 피해량=아군 필드 마법/장비 유닛 1의 AP;대상=적군 야수 | ∅ | all_enemies | deal_damage | damage=아군 필드 마법/장비 유닛 1 AP;type=물리 | instant | high | 적군 야수만 대상
  - r2 | 장거리공 / 격기술 부여. | activated | 앞 단계의 아군 필드 유닛 | ∅ | ally_field_unit_1 | grant_skill | skill=장거리공격 | n_turns:1 | high | ∅

### X04046 | 폴리모프 | 마법 | 카드 1장
- 효과문: 만능을 제외한 아군 핸드 / 유닛1의 능력과 다른 능력 / 의 적군 필드 유닛 전체는 / 2턴 폴리모프상태를 부여.
- 능력_규칙설명: ★ 폴리모프 상태 : AP=0, DP=0, HP=2.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 적군 필드 유닛 전체는 / 2턴 폴리모프상태를 부여. | activated | 만능 제외 아군 핸드 유닛 1과 능력이 다른 적군 필드 유닛 | ∅ | all_enemies | apply_status | status=폴리모프 | n_turns:2 | high | 폴리모프 상태: AP=0;DP=0;HP=2

### X04047 | 방어진분쇄 | 마법 | 카드 1장
- 효과문: 아군 핸드 카드 1,2 무소울 / 합으로 적 필드 유닛1에게 / HP 데미지. 지형을 제외한 / 적 핸드 카드 1,2 유소울 / 합으로 적 필드 유닛2에게 / HP 데미지.
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 아군 핸드 카드 1,2 무소울 / 합으로 적 필드 유닛1에게 / HP 데미지. | activated | 피해량=아군 핸드 카드 1·2 무소울 합 | ∅ | enemy_field_unit_1 | deal_damage | damage=아군 핸드 카드 1·2 무소울 합;type=HP | instant | high | ∅
  - r2 | 지형을 제외한 / 적 핸드 카드 1,2 유소울 / 합으로 적 필드 유닛2에게 / HP 데미지. | activated | 피해량=지형 제외 적 핸드 카드 1·2 유소울 합 | ∅ | enemy_field_unit_2 | deal_damage | damage=지형 제외 적 핸드 카드 1·2 유소울 합;type=HP | instant | high | ∅

### X04050 | 시스카이 | 마법 | 카드 1장
- 효과문: 적군 핸드 마법 전체는 각 / 속성의 기본형 마법으로 / 교체된다.
- 능력_규칙설명: ▶ 기본형 마법 소개. / * 암흑 : 라이프드레인. / * 불 : 파이어월. / * 물 : 눈보라. / * 숲 : 함정. / * 금속 : 백일몽. / * 대지 : 모래지옥. / * 빛 : 홀리힐. / * 이벤트 : 마법눈덩이. / ▶무속성 마법은 시스카이의 대상이 되지 않습니다. / ▶무속성 이벤트 마법은 이벤트 마법으로 취급됩니다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 기본형 마법으로 | activated | 적군 핸드 마법;무속성 마법 제외 | ∅ | enemy_hand_all | transform_card | 암흑=라이프드레인;불=파이어월;물=눈보라;숲=함정;금속=백일몽;대지=모래지옥;빛=홀리힐;이벤트=마법눈덩이 | permanent | high | 적군 핸드 마법 전체(무속성 마법 제외). 전체 핸드 대상 enum이 없어 other 사용; 무속성 이벤트 마법은 이벤트 속성으로 취급.; 기간정리1210:충돌정리: 핸드 마법 변경은 지속(사용자 확인)

### X04058 | 얼음폭포 | 마법 | 카드 1장
- 효과문: 아군 백필드 폭포 수만큼 / 적군 필드 유닛 전체 공, 방 / 감소 후 방, 체 하향 고정. / (발동 후 폭포 지형 전체를 / 설원지대 지형으로 교체.)
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 적군 필드 유닛 전체 공, 방 / 감소 후 | activated | 감소량=아군 백필드 폭포 수;대상=적군 필드 전체 | ∅ | all_enemies | modify_stats | ap=-(폭포 수);dp=-(폭포 수) | n_turns:1 | high | ∅
  - r2 | 방, 체 하향 고정. | activated | 앞 단계 적군 필드 유닛 전체 | ∅ | all_enemies | set_symbol | dp=▼;hp=▼ | n_turns:1 | high | DP와 HP에 ▼ 기호를 부여한다. ▼는 상승 불가, 수치 유지 또는 하락만 가능.
  - r3 | 발동 후 폭포 지형 전체를 / 설원지대 지형으로 교체. | activated | 아군 백필드 폭포 지형 전체 | ∅ | ally_backfield_terrain | transform_card | card=설원지대 | instant | high | ∅

### X04062 | 산적출몰 | 마법 | 카드 1장
- 효과문: 아군 장비 유닛 수가 적군 / 유닛보다 많으면 적군1 파 / 괴. 적군 유닛보다 적으면 / 아군1 파괴. 같으면 무효.
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 아군 장비 유닛 수가 적군유닛보다 많으면 적군1 파괴. | activated | 아군 장비 유닛 수>적군 필드 유닛 수 | ∅ | enemy_field_unit_1 | destroy | ∅ | instant | high | 수 비교 결과가 많을 때 적군 첫 번째 유닛 파괴.
  - r2 | 적군 유닛보다 적으면아군1 파괴. | activated | 아군 장비 유닛 수<적군 필드 유닛 수 | ∅ | ally_field_unit_1 | destroy | ∅ | instant | high | 수 비교 결과가 적을 때 아군 첫 번째 유닛 파괴.

### X04072 | 사신과의거래 | 마법 | 카드 1장
- 효과문: 아군 핸드 유니트 1을 다음 / 위치에 소환 후 4턴간 데스 / 상태 부여.
- 능력_규칙설명: ★ 데스 상태 : 상태 해제시 해당 상태가 해제된 유니트는 소멸된다, 상태 해제로 인해 해당 유닛이 소멸될 시 보유하고 있는 모든 상태가 소멸됩니다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 아군 핸드 유니트 1을 다음위치에 소환 | activated | ∅ | ∅ | ally_hand_unit_one | create_card | position=next | instant | high | 핸드 유닛을 필드 다음 위치에 소환.
  - r2 | 4턴간 데스상태 부여. | activated | ∅ | ∅ | next_ally_field_unit | apply_status | status=데스 | n_turns:4 | high | 소환된 유닛에게 데스 상태 4턴. 상태 해제 시 해당 유닛 소멸, 보유 상태도 함께 소멸(규칙 설명).

### X04079 | 리자드일루젼 | 마법 | 카드 1장
- 효과문: 아군필드 리자드종족 유닛 / 이 둘 이상이면, 그 중 첫 / 번째 유닛과 동일한 유닛 1 / 을 아군필드 맨 뒤에 생성
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 아군필드 리자드종족 유닛이 둘 이상이면 | activated | 아군 필드 리자드 종족 유닛 수≥2 | ∅ | last_ally_field_unit | create_card | card=첫 번째 리자드 유닛의 복사본;count=1;position=last | instant | high | 리자드 종족 유닛이 2개 이상일 때 첫 번째 유닛과 같은 유닛을 맨 뒤에 1개 생성.

### X04081 | 함정의숲 | 마법 | 카드 1장
- 효과문: 남은 숲소울을 소각하고 / 해당 소울의 마법을 다음 / 위치에 생성한다.
- 능력_규칙설명: ▶ 함정의숲은 남은 숲소울에 따라 지정된 마법 카드 소환. / * 남은 숲소울 0 : 올가미함정. / * 남은 숲소울 1 : 거미줄함정. / * 남은 숲소울 2 : 통나무함정. / * 남은 숲소울 3 : 가시덤불. / * 남은 숲소울 4 이상부터 : 거대함정.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 남은 숲소울을 소각하고 | activated | ∅ | ∅ | own_player | remove_soul | type=숲 유소울;count=남은 수량 | instant | high | 남은 숲 유소울 전체 제거.
  - r2 | 해당 소울의 마법을 다음위치에 생성한다. | activated | ∅ | ∅ | next_ally_field_unit | create_card | card_by_remaining_forest_soul=0:올가미함정;1:거미줄함정;2:통나무함정;3:가시덤불;4+:거대함정;position=next | instant | high | 특수 설명의 남은 숲소울 수별 카드 대응표 적용.

### X04090 | 파워워드킬 | 마법 | 카드 1장
- 효과문: 적군 유닛 1의 레벨이 5이 / 하면 소멸. 6 이상이면 아 / 군 5레벨 이하유닛 1이 소 / 멸. (아군 없으면 무효.)
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 적군 유닛 1의 레벨이 5이하면 소멸. | activated | 적군 필드 유닛1 Lv≤5 | ∅ | enemy_field_unit_1 | destroy | ∅ | instant | high | 적군 첫 번째 유닛 레벨 5 이하이면 파괴.
  - r2 | 6 이상이면 아군 5레벨 이하유닛 1이 소멸. | activated | 적군 필드 유닛1 Lv≥6;아군 필드 유닛 Lv≤5 | ∅ | all_allies | destroy | selection=레벨 5 이하 아군 유닛 1 | instant | high | 적군 첫 번째 유닛 레벨 6 이상이면 레벨 5 이하인 아군 유닛 1개 파괴. 아군 대상이 없으면 무효.

### X04098 | 파이널번 | 마법 | 카드 1장
- 효과문: 아군 핸드카드 1, 2를 파괴 / 하고, 파괴된 카드 레벨 합 / 이상의 적군 필드 유닛 1을 / 파괴.(아군 핸드카드가 1 / 이하인 경우 무효.)
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 아군 핸드카드 1, | activated | 아군 핸드 카드 2장 이상 | ∅ | ally_hand_card_one | destroy | card_index=1 | instant | high | 아군 핸드 카드 1번 파괴. 핸드 카드가 1장 이하이면 효과 전체 무효.
  - r2 | 레벨 합이상의 적군 필드 유닛 1을파괴. | activated | 아군 핸드 카드 2장 이상;파괴된 카드 레벨 합≥적군 필드 유닛1 Lv | ∅ | enemy_field_unit_1 | destroy | ∅ | instant | high | 파괴한 두 카드의 레벨 합 이하인 적군 첫 번째 유닛 파괴.
  - r3 | 2를 파괴하고, | activated | 아군 핸드 카드 2장 이상 | ∅ | ally_hand_card_one | destroy | card_index=2 | instant | high | 아군 핸드 카드 2번 파괴. 핸드 카드가 1장 이하이면 효과 전체 무효.

### X04099 | 리와인드매직 | 마법 | 카드 1장
- 효과문: 자신 무덤 맨위 마법이 1소 / 울 증가하여 핸드 빈공간 1 / 로 이동. 이동된 마법레벨 / 이 아군 핸드 빈공간 수 이 / 하이면 아군 핸드에 리와인 / 드매직 1을 생성.
- 능력_규칙설명: ▶ 무소울이 더해져 레벨이 증가됩니다. / ▶ 소각장 마법레벨+1과 리와인드매직 생성자리까지 포함한 만큼의 빈공간이 있어야 리와인드매직이 생성됩니다. / ex) 핸드 빈공간이 4이상이라면, 소각장 2레벨 마법이 3레벨 마법으로 소울이 증가하면서 핸드로 이동하고 리와인드매직이 동시에 생성됩니다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 자신 무덤 맨위 마법이 1소울 증가하여 | activated | ∅ | ∅ | ally_discard_pile | modify_level | level=+1;added_soul=무소울 1 | instant | high | 아군 소각장 맨 위 마법 카드에 무소울 1을 추가하여 레벨을 1 증가.
  - r2 | 핸드 빈공간 1로 이동. | activated | ∅ | ∅ | ally_discard_pile | move_card | destination=아군 핸드 빈 공간 1;source=소각장 맨 위 마법 | instant | high | 앞 단계에서 레벨이 증가한 마법을 아군 핸드 빈 공간으로 이동.
  - r3 | 이동된 마법레벨이 아군 핸드 빈공간 수 이하이면 아군 핸드에 리와인드매직 1을 생성. | activated | 이동된 마법 Lv≤아군 핸드 빈 공간 수(리와인드매직 생성 자리 포함) | ∅ | own_player | create_card | card=리와인드매직;count=1;destination=아군 핸드 빈 공간 | instant | high | 특수 설명에 따라 이동 후 남은 핸드 빈 공간과 생성 자리까지 조건 계산에 포함.

### X04105 | 전우애 | 마법 | 카드 1장
- 효과문: 적군 1, 2 AP 합의 절반만큼 / 아군 맨 뒤 유닛에게 물리 / 데미지를 준다. (올림) 적군 / 1, 2는 행동불능. (적군이 / 하나일 때는 효과 없음.)
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 적군 1, 2 AP 합의 절반만큼아군 맨 뒤 유닛에게 물리데미지를 준다. (올림) | activated | 적군 필드 유닛 2개 이상 | ∅ | last_ally_field_unit | deal_damage | damage=ceil((적군 필드 유닛1 AP+유닛2 AP)/2);type=물리 | instant | high | 적군 첫 번째와 두 번째 유닛 AP 합의 절반을 올림해 아군 맨 뒤 유닛에 물리 피해.
  - r2 | 적군1, | activated | 적군 필드 유닛 2개 이상 | ∅ | enemy_field_unit_1 | apply_status | status=행동불능 | n_turns:1 | high | 적군 첫 번째 유닛 행동불능.
  - r3 | 2는 행동불능. | activated | 적군 필드 유닛 2개 이상 | ∅ | enemy_field_unit_2 | apply_status | status=행동불능 | n_turns:1 | high | 적군 두 번째 유닛 행동불능.

### X04107 | 트라이엄프 | 마법 | 카드 1장
- 효과문: 아군 특수기술 보유 유닛 / 수만큼 아군 유닛 전체 AP / 증가. 적군 일반기술 보유 / 유닛 수만큼 적군 유닛 전 / 체 DP, HP감소.
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 특수기술 보유 유닛수만큼 아군 유닛 전체 AP증가. | activated | ∅ | ∅ | all_allies | modify_stats | ap=+아군 필드 특수기술 보유 유닛 수 | n_turns:1 | high | 아군 특수기술 보유 유닛 수만큼 아군 전체 AP 증가.
  - r2 | 일반기술 보유유닛 수만큼 적군 유닛 전체 DP, HP감소. | activated | ∅ | ∅ | all_enemies | modify_stats | dp=-적군 필드 일반기술 보유 유닛 수;hp=-적군 필드 일반기술 보유 유닛 수 | n_turns:1 | high | 적군 일반기술 보유 유닛 수만큼 적군 전체 DP와 HP 감소.

### X04115 | 킬링타임 | 마법 | 카드 1장
- 효과문: 적 필드 홀수번째 유닛에게 / 턴의 일의자리 수만큼 각각 / HP 데미지를 준다. / ◇디스인첸트 카드.
- 능력_규칙설명: ▶ 디스인첸트 카드 : 디스인첸트 카드가 필드에 존재 시, 인첸트 발동 페이즈에 해당 디스인첸트 카드 수만큼 아군적군 필드 각각의 첫번째 인첸트부터 순서대로 인첸트 카드가 파괴됩니다. / ex) 디스인첸트 카드 1장당, 아군 필드 1장, 적군 필드 1장의 인첸트 파괴.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 적 필드 홀수번째 유닛에게턴의 일의자리 수만큼 각각HP 데미지를 준다. | activated | ∅ | ∅ | all_enemies | deal_damage | hp_damage=현재 턴 수의 일의 자리 숫자;filter=적군 홀수번째 필드 유닛 | instant | high | 적군 홀수번째 유닛 각각에 현재 턴 수 일의 자리만큼 HP 피해.
  - r2 | 디스인첸트 카드 수만큼 아군적군 필드 각각의 첫번째 인첸트부터 순서대로 인첸트 카드가 파괴됩니다. | passive | ∅ | ∅ | self | deck_rule | rule=디스인첸트 카드가 필드에 존재하면 인첸트 발동 페이즈에 디스인첸트 카드 수만큼 양 진영 첫 번째 인첸트부터 순서대로 파괴 | n_turns:1 | high | 특수기술 설명의 디스인첸트 규칙. 아군·적군 각각 첫 번째 인첸트부터 카드 수만큼 파괴.; 기간정리1210:R3

### X04117 | 마녀들의모임 | 마법 | 카드 1장
- 효과문: 아군 필드 위치소속 유닛 / 전체는, - 코인을 + 코인 / 으로 변경후 위치소속 유 / 닛수 X 10%만큼 코인률이 / 증가한다.
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 위치소속 유닛전체는, - 코인을 + 코인으로 변경 | activated | ∅ | ∅ | all_allies | modify_coin | coin=-→+;filter=위치 소속 유닛 | n_turns:1 | high | 위치 소속 아군 유닛 전체의 마이너스 코인을 플러스 코인으로 변경.
  - r2 | 위치소속 유닛수 X 10%만큼 코인률이증가한다. | activated | ∅ | ∅ | all_allies | modify_coin | coin_rate=+(위치 소속 유닛 수×10%);filter=위치 소속 유닛 | n_turns:1 | high | 위치 소속 유닛 수에 10%를 곱한 만큼 코인 확률 증가.

### X04124 | 번창하는숲 | 마법 | 카드 1장
- 효과문: 아군 핸드 숲속성의 지형을 / 모두 소각하고, 소각된 수 / 만큼 아군필드 다음 위치에 / "트리언트" 소환
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 아군 핸드 숲속성의 지형을모두 소각하고, | activated | ∅ | ∅ | own_player | discard_card | count=all;from=아군 핸드;filter=숲 속성 지형 카드 | instant | high | 아군 핸드의 숲 속성 지형 카드 전체 소각.
  - r2 | 소각된 수만큼 아군필드 다음 위치에"트리언트" 소환 | activated | ∅ | ∅ | next_ally_field_unit | create_card | card=트리언트;count=소각한 숲 속성 지형 수;position=next | instant | high | 소각한 지형 카드 수만큼 트리언트를 다음 위치에 소환.

### X04126 | 자생력 | 마법 | 카드 1장
- 효과문: 아군필드 야수 유닛에게 하 / 급생명회복상태를 무한턴으 / 로 부여한다.
- 능력_규칙설명: ★ 하급생명회복 상태 : HP+1.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 아군필드 야수 유닛에게 하급생명회복상태를 무한턴으로 부여한다. | activated | ∅ | ∅ | all_allies | apply_status | status=하급생명회복 | persistent | high | 하급생명회복 상태는 HP+1. 무한턴은 영구 지속으로 처리.

### X04135 | 포춘세일 | 마법 | 카드 1장
- 효과문: 적군 1, 2, 3의 AP를 4만큼 감소하고, 하급행운상태를 3턴간 부여한다.
- 능력_규칙설명: ★ 하급행운 상태 : 코인 확률 20% 증가.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 적군 1, | activated | ∅ | ∅ | enemy_field_unit_1 | modify_stats | ap=-4 | n_turns:1 | high | 적군 첫 번째 유닛 AP 4 감소.
  - r2 | 2, | activated | ∅ | ∅ | enemy_field_unit_2 | modify_stats | ap=-4 | n_turns:1 | high | 적군 두 번째 유닛 AP 4 감소.
  - r3 | 3의 AP를 4만큼 감소하고, | activated | ∅ | ∅ | enemy_field_unit_3 | modify_stats | ap=-4 | n_turns:1 | high | 적군 세 번째 유닛 AP 4 감소.
  - r4 | 하급행운상태를 3턴간 부여한다. | activated | ∅ | ∅ | all_enemies | apply_status | status=하급행운;target=적군 필드 유닛1,2,3 | n_turns:3 | high | 대상 세 유닛에게 하급행운 상태 3턴. 상태 설명상 코인 확률 20% 증가.

### X04144 | 마녀양성 | 마법 | 카드 1장
- 효과문: 적군 남은 소울이 아군보 / 다 크거나 같으면, 아군 필 / 드 위치 소속 유닛은 "마 / 녀주술단지"를 장착, 적으 / 면 "유령향로"를 장착.
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 아군 필드 위치 소속 유닛은 "마녀주술단지"를 장착, | activated | 적군 남은 소울≥아군 남은 소울 | ∅ | all_allies | equip_card | card=마녀주술단지;filter=아군 필드 위치 소속 유닛 | while_equipped | high | 적군 남은 소울이 아군 이상이면 위치 소속 아군 유닛 전체에 마녀주술단지 장착.
  - r2 | 적으면 "유령향로"를 장착. | activated | 적군 남은 소울<아군 남은 소울 | ∅ | all_allies | equip_card | card=유령향로;filter=아군 필드 위치 소속 유닛 | while_equipped | high | 적군 남은 소울이 아군보다 적으면 위치 소속 아군 유닛 전체에 유령향로 장착.

### X04145 | 불길의그물 | 마법 | 카드 1장
- 효과문: 아군핸드 불속성 카드 1,2 유소울수 합의 절반만큼, (올림)적 필드 유닛 1, 2에게 HP 데미지를 준다.
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 적 필드 유닛 1, | activated | ∅ | ∅ | enemy_field_unit_1 | deal_damage | hp_damage=ceil((아군 핸드 불속성 카드1·2 유소울 수 합)/2) | instant | high | 아군 핸드 불속성 카드 1·2의 유소울 합 절반(올림)만큼 적군 첫 번째 유닛에게 HP 피해.
  - r2 | 2에게 HP 데미지를 준다. | activated | ∅ | ∅ | enemy_field_unit_2 | deal_damage | hp_damage=ceil((아군 핸드 불속성 카드1·2 유소울 수 합)/2) | instant | high | 아군 핸드 불속성 카드 1·2의 유소울 합 절반(올림)만큼 적군 두 번째 유닛에게 HP 피해.
