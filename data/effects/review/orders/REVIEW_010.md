# REVIEW_010 — 효과 63개 재검수 (X01219 ~ X01287, 종류: 인첸트)

이 작업은 **이미 만들어진 효과 표를 원문과 다시 대조해 틀린 곳을 찾는 일**이다. 새로 분류하는 일이 아니다. 이전 맥락은 없다고 생각하고 아래 순서를 **번호대로** 따른다.

## 순서
1. **`data/effects/review/REVIEW_RULES.md`를 끝까지 읽는다.** 판정 기준·오류 유형·출력 형식이 거기 있다. (읽지 않고 시작하면 결과를 쓸 수 없다.)
2. **`data/effects/orders/LITE_RULES.md`를 끝까지 읽는다.** 허용 값(trigger/target/operation/duration)과 확정 규칙이 거기 있다.
3. 이 파일 아래의 ID 블록을 **위에서부터 하나씩** 읽는다. 블록마다 REVIEW_RULES 3장의 순서(원문 조각 나누기 → 조각마다 대응 줄 찾기 → 줄 점검 → 판정)를 **실제로 수행**한다. 코드·키워드 검색으로 자동 판정하지 않는다.
4. ID마다 판정 한 줄을 `data/effects/review/results/REVIEW_010_verdict.csv`에 쓴다 (OK / FIX / ASK).
5. FIX인 ID는 **그 ID의 줄 전체를 고친 버전**으로 `data/effects/review/results/REVIEW_010_fixrows.csv`에 쓴다 (12열 표준 형식, REVIEW_RULES 6장).
6. 제출 전에 REVIEW_RULES 8장의 자체 점검을 한다.
7. `data/effects/PROGRESS.md` 맨 아래에 한 줄 추가하고, 작업 브랜치 `chatgpt-workspace`에만 저장한다(`main`은 읽기 전용). 그다음 **멈추고** 보고한다. 다음 주문서는 사용자가 지시할 때만 시작한다.

- 결과 파일 1: `data/effects/review/results/REVIEW_010_verdict.csv`
- 결과 파일 2: `data/effects/review/results/REVIEW_010_fixrows.csv` (FIX가 하나도 없으면 헤더만 있는 파일)
- 보고 형식(한 줄): `REVIEW_010 완료. ID 63/63, OK a / FIX b / ASK c, 불확실: X0….`
- 이 파일에 있는 ID만 다룬다. 다른 ID·다른 파일의 내용을 가져와 섞지 않는다.

## 줄 표기법
현재 줄은 `r번호 | source_span | trigger | condition | cost | target | operation | value | duration | confidence | note` 순서다. `∅`는 빈칸이다. 원문의 `/`는 카드 위 줄바꿈 자리이므로 문장을 이어서 읽는다.

---

### X01219 | 나무위의집 | 인첸트 | 카드 1장
- 효과문: 슬롯 유닛이 호드 종족이면 인첸 / 트 유지턴에 해당하는 인첸트 효 / 과가 발동한다. / ◆ 유지턴3 = 슬롯 유닛 HP+3 / ◆ 유지턴2 = 슬롯 유닛 AP/HP+2 / ◆ 유지턴1 = 아군 백필드 "유칼 / 카의숲"1 생성 무소울 영구1 증가
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 유지턴3 = 슬롯 유닛 HP+3 | on_enchant | 슬롯 호드; 유지턴 3 | ∅ | slot_unit | modify_stats | hp=+3 | n_turns:1 | high | 인첸트1210(Opus)
  - r2 | 유지턴2 = 슬롯 유닛 APHP+2 | on_enchant | 유지턴 2 | ∅ | slot_unit | modify_stats | ap=+2;hp=+2 | n_turns:1 | high | 인첸트1210(Opus)
  - r3 | 유칼카의숲"1 생성 무소울 영구1 증가 | on_enchant | 유지턴 1 | ∅ | ally_backfield_terrain | generate_soul | no_soul_production=+1;pick=유칼카의숲1 | permanent | high | 인첸트1210(Opus)

### X01220 | 검의방 | 인첸트 | 카드 1장
- 효과문: 아이템을 장착하지 않은 슬롯 유 / 닛에게 "킬러나이프"를 장착시키 / 고, 슬롯 유닛이 이미 "킬러나이 / 프"를 장착하고 있는 경우, 슬롯 / 유닛의 장착 아이템을 "약속의검" / 으로 교체한다.
- 능력_규칙설명: ★ 킬러나이프 : +2 / 0 / 0 +10%. / ★ 약속의검 : 무적의철갑부여, +2 / +1 / +1 +10%
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | "킬러나이프"를 장착 | on_enchant | 아이템 미장착 | ∅ | slot_unit | equip_card | item=킬러나이프 | while_equipped | high | 인첸트1210(Opus)
  - r2 | 장착 아이템을 "약속의검"으로 교체 | on_enchant | 이미 킬러나이프 | ∅ | slot_unit | transform_card | card=장착 아이템→약속의검 | instant | high | 인첸트1210(Opus)

### X01221 | 회오리절벽 | 인첸트 | 카드 1장
- 효과문: 슬롯 유닛이 5레벨이상이면 슬롯 / 유닛을 "거스트윈드" 마법카드로 / 교체하고, 슬롯 유닛이 4레벨이하 / 면 슬롯 유닛을 행동불능시킨다.
- 능력_규칙설명: ★ 거스트윈드 : 적 필드 유닛 1부터 12 공방체 단계별 데미지를 준다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | "거스트윈드" 마법카드로교체 | on_enchant | 레벨 ≥5 | ∅ | slot_unit | transform_card | card=거스트윈드 | instant | high | 인첸트1210(Opus)
  - r2 | 슬롯 유닛을 행동불능 | on_enchant | 레벨 ≤4 | ∅ | slot_unit | apply_status | status=행동불능 | n_turns:1 | high | 인첸트1210(Opus)

### X01222 | 빛바람훈련소 | 인첸트 | 카드 1장
- 효과문: 슬롯 유닛이 빛바람용병단 소속 / 유닛이면, 슬롯 유닛이 장착한 아 / 이템의 AP/HP 수치를 영구히 1 / 증가시킨다.
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 장착한 아이템의 APHP 수치를 영구히 1증가 | on_enchant | 빛바람용병단 | ∅ | slot_unit | modify_stats | item_ap=+1;item_hp=+1 | permanent | high | 인첸트1210(Opus)

### X01223 | 검의묘지 | 인첸트 | 카드 1장
- 효과문: 슬롯 유닛의 레벨이 인챈트 유지 / 턴 수보다 높으면, 슬롯 유닛에게 / "몬소드" 아이템을 장착시킨 후, / 슬롯 유닛을 아군 덱 맨 위로 이 / 동시킨다.
- 능력_규칙설명: 마일리지상점이동 / ▶ 본소드 : =6/0/-1 +15%
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | "몬소드" 아이템을 장착 | on_enchant | 슬롯 레벨 > 유지턴 | ∅ | slot_unit | equip_card | item=본소드 | while_equipped | high | 인첸트1210(Opus)
  - r2 | 슬롯 유닛을 아군 덱 맨 위로 이동 | on_enchant | ∅ | ∅ | slot_unit | move_card | destination=아군 덱 맨 위 | instant | high | 인첸트1210(Opus)

### X01224 | 켈락예의저주 | 인첸트 | 카드 1장
- 효과문: 인챈트 유지턴 수와 적 백필드의 / "다섯번째균열" 지형 수 합만큼 / 슬롯 유닛의 AP/HP를 감소. / ※ 발동 후 "켈락예의저주" 인챈 / 트를 다음 슬롯에 복사하여 장착.
- 능력_규칙설명: 마일리지상점이동 / ▶ 적 백필드 다섯번째균열 1 이상 필요. / ▶ 인첸트 유지턴이 2턴 이상일때만 복사장착
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 슬롯 유닛의 APHP를 감소 | on_enchant | 적 다섯번째균열 ≥1; 값=유지턴+균열 수 | ∅ | slot_unit | modify_stats | ap=-(유지턴+균열);hp=-(같음) | n_turns:1 | high | 인첸트1210(Opus)
  - r2 | "켈락예의저주" 인챈트를 다음 슬롯에 복사하여 장착 | on_enchant | 유지턴 ≥2 | ∅ | slot_enchant | create_card | card=켈락예의저주 복사;destination=다음 슬롯 | instant | high | 인첸트1210(Opus)

### X01225 | 동굴의수호자 | 인첸트 | 카드 1장
- 효과문: 슬롯 유닛의 레벨이 1이면, 슬롯 / 유닛을 행동불능시킨 후 아군 다 / 음턴 생성 물소울을 4 증가시키고 / 슬롯 유닛의 레벨이 2 이상이고 / HP가 9 이하이면 슬롯 유닛 레벨 / 절반(내림) 수치만큼 슬롯 유닛의 / AP/HP를 영구히 증가시킨다.
- 능력_규칙설명: 마일리지상점이동
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 슬롯유닛을 행동불능 | on_enchant | 레벨 1 | ∅ | slot_unit | apply_status | status=행동불능 | n_turns:1 | high | 인첸트1210(Opus)
  - r2 | 아군 다음턴 생성 물소울을 4 증가 | on_enchant | ∅ | ∅ | own_player | generate_soul | water_soul=+4;when=다음턴 | n_turns:1 | high | 인첸트1210(Opus)
  - r3 | APHP를 영구히 증가 | on_enchant | 레벨 ≥2; HP ≤9 | ∅ | slot_unit | modify_stats | ap=+floor(레벨/2);hp=+같음 | permanent | high | 인첸트1210(Opus)

### X01226 | 리플루아초원 | 인첸트 | 카드 1장
- 효과문: 슬롯 유닛에게 부여된 상태 존재 / 시, 슬롯 유닛에게 망각상태와 / 상급중독상태를 2턴간 부여하고, / 슬롯 유닛에게 부여된 상태가 없 / 으면, 슬롯 유닛에게 망각상태와 / 중급중독상태를 2턴간 부여한다.
- 능력_규칙설명: 마일리지상점이동 / ▶ 망각상태 : 일반공격기술 부여, C-1. / ▶ 중급중독상태 : HP-3. / ▶ 상급중독상태 : AP-1, DP-2, HP-4. / ▶ 인첸트 유지턴이 2턴 이상일때만 복사장착 / ▶ 강화연구소 이벤트 Season1에서 획득 가능한 카드입니다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 망각상태와상급중독상태를 2턴간 부여 | on_enchant | 상태 있음 | ∅ | slot_unit | apply_status | status=망각,상급중독 | n_turns:2 | high | 인첸트1210(Opus)
  - r2 | 망각상태와중급중독상태를 2턴간 부여 | on_enchant | 상태 없음 | ∅ | slot_unit | apply_status | status=망각,중급중독 | n_turns:2 | high | 인첸트1210(Opus)

### X01227 | 파소에도서관 | 인첸트 | 카드 1장
- 효과문: 슬롯 유닛의 레벨이 짝수면, 슬롯 / 유닛을 NCS소울로 변경 후 적 핸 / 드 빈공간에 이동시키고, / 슬롯 유닛의 레벨이 홀수면, 슬롯 / 유닛을 아군 핸드 빈공간에 이동 / 시킨다.
- 능력_규칙설명: 마일리지상점이동
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | NCS소울로 변경 후 적 핸드 빈공간에 이동 | on_enchant | 레벨 짝수 | ∅ | slot_unit | move_card | destination=적 핸드 빈공간;soul=NCS | instant | high | 인첸트1210(Opus)
  - r2 | 아군 핸드 빈공간에 이동 | on_enchant | 레벨 홀수 | ∅ | slot_unit | move_card | destination=아군 핸드 빈공간 | instant | high | 인첸트1210(Opus)

### X01228 | 괴수의발자국 | 인첸트 | 카드 1장
- 효과문: 슬롯 유닛의 레벨이 2 이상이면, / 아군 백필드에 위치한 "첫번째균 / 열" 지형1을 "깊은동굴"로 교체 / 한 후 슬롯 유닛을 "아라베스크" / 유닛으로 교체한다.
- 능력_규칙설명: 마일리지상점이동 / ▶ 아라베스크 : ●●●●○○○○,8+3C1/0+C1/9+C2
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | "첫번째균열" 지형1을 "깊은동굴"로 교체 | on_enchant | 레벨 ≥2 | ∅ | ally_backfield_terrain | transform_card | card=깊은동굴;pick=첫번째균열1 | instant | high | 인첸트1210(Opus)
  - r2 | 슬롯 유닛을 "아라베스크"유닛으로 교체 | on_enchant | ∅ | ∅ | slot_unit | transform_card | card=아라베스크 | instant | high | 인첸트1210(Opus)

### X01230 | 스컬타워 | 인첸트 | 카드 1장
- 효과문: 해당 인첸트 유지턴이 0턴 발동시 / 아군 필드 맨 뒤에 "이와데호아" / 유닛1을 행동가능으로 소환. / ※ 발동 후, 아군 핸드 슬롯 1의 / 아이템 미장착 암흑속성 유닛에게 / "데스봄"을 장착하고 인첸트 유지 / 턴을 추가로 1턴 감소시킨다.
- 능력_규칙설명: ▶ 인첸트 유지턴은 최소 1턴까지 감소됩니다. / ▶ 데스봄 : ●, 자폭공격, +1/+1/+1. / ▶ 이와데호아 : ●●○○○○, 저주공격, *6/2-C2/8-C1. 뮤턴트/클레제스츄악 / ▶ 이와데호아 카드는 2차 강화능력을 가지고 있습니다. / ▶ 2차강화능력 : 소울코스트시 해당 유닛의 속성 유소울 1과 무소울1 생성.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 해당 인첸트 유지턴이 0턴 발동시 | on_enchant_expire | 유지턴 0 | ∅ | last_ally_field_unit | create_card | card=이와데호아;state=행동가능 | instant | high | 인첸트1210(Opus)
  - r2 | 아군 핸드 슬롯 1의 | on_enchant | 아군 핸드 1번이 아이템 미장착 암흑 유닛 | ∅ | ally_hand_card_one | equip_card | item=데스봄;pick=핸드 1번 | while_equipped | high | 인첸트1210(Opus)
  - r3 | 턴을 추가로 1턴 감소 | on_enchant | 최소 1턴 | ∅ | slot_enchant | modify_enchant_duration | turns=-1;min=1;which=자신 | instant | high | 인첸트1210(Opus)

### X01231 | 화산동굴입구 | 인첸트 | 카드 1장
- 효과문: 해당 인첸트 유지턴이 0턴 발동시 / 아군 필드 맨 뒤에 "유아자악트" / 유닛1을 행동가능으로 소환. / ※ 발동 후, 아군 핸드 슬롯 1의 / 유닛이 아닌 불속성 카드를 "엘리 / 트고블린"으로 교체 후 인첸트 유 / 지턴을 추가로 1턴 감소시킨다.
- 능력_규칙설명: ▶ 인첸트 유지턴은 최소 1턴까지 감소됩니다. / ▶ 엘리트고블린 : ●○○, 자폭공격, 3XC3/1XC1/4XC3. / ▶ 유아자앗트 : ●●○○○○, 화염공격, *6/2-C2/7+C2.골렘/비슐로 / ▶ 유아자앗트는 2차 강화능력을 가지고 있습니다. / ▶ 2차강화능력 : 소울코스트시 해당 유닛의 속성 유소울 1과 무소울1 생성.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 해당 인첸트 유지턴이 0턴 발동시 | on_enchant_expire | 유지턴 0 | ∅ | last_ally_field_unit | create_card | card=유아자악트;state=행동가능 | instant | high | 인첸트1210(Opus)
  - r2 | 아군 핸드 슬롯 1의 | on_enchant | 아군 핸드 1번이 유닛 아닌 불 카드 | ∅ | ally_hand_card_one | transform_card | card=엘리트고블린;pick=핸드 1번 | instant | high | 인첸트1210(Opus)
  - r3 | 턴을 추가로 1턴 감소 | on_enchant | 최소 1턴 | ∅ | slot_enchant | modify_enchant_duration | turns=-1;min=1;which=자신 | instant | high | 인첸트1210(Opus)

### X01232 | 얼어붙은폭포 | 인첸트 | 카드 1장
- 효과문: 해당 인첸트 유지턴이 0턴 발동시 / 아군 필드 맨 뒤에 "이에브리시르 / "유닛1을 행동가능으로 소환. / ※ 발동 후, 아군 핸드 슬롯 1의 / 2레벨 이상 물속성 유닛을 "분열 / 된세력"으로 교체 후 인첸트 유지 / 턴을 추가로 1턴 감소시킨다.
- 능력_규칙설명: ▶ 인첸트 유지턴은 최소 1턴까지 감소됩니다. / ▶ 분열된세력 : 적 필드 전체 유닛의 능력 수만큼 적 1,2,3 공체 감소. / ▶ 이에브리시르 : ●●○○○○, 빙결공격, *6/0+C2/7+C2.일루젼/미스트캐슬 / ▶ 이에브리시르는 2차 강화능력을 가지고 있습니다. / ▶ 2차강화능력 : 소울코스트시 해당 유닛의 속성 유소울 1과 무소울1 생성.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 해당 인첸트 유지턴이 0턴 발동시 | on_enchant_expire | 유지턴 0 | ∅ | last_ally_field_unit | create_card | card=이에브리시르;state=행동가능 | instant | high | 인첸트1210(Opus)
  - r2 | 아군 핸드 슬롯 1의 | on_enchant | 아군 핸드 1번이 2레벨 이상 물 유닛 | ∅ | ally_hand_card_one | transform_card | card=분열된세력;pick=핸드 1번 | instant | high | 인첸트1210(Opus)
  - r3 | 턴을 추가로 1턴 감소 | on_enchant | 최소 1턴 | ∅ | slot_enchant | modify_enchant_duration | turns=-1;min=1;which=자신 | instant | high | 인첸트1210(Opus)

### X01233 | 백화지 | 인첸트 | 카드 1장
- 효과문: 해당 인첸트 유지턴이 0턴 발동시 / 아군 필드 맨 뒤에 "케브에피" 유 / 닛1을 행동가능으로 소환. / ※ 발동 후, 아군 핸드 슬롯 1의 / 2레벨 이상 숲속성 유닛을 "알레 / 르기"로 교체 후 인첸트 유지턴을 / 추가로 1턴 감소시킨다.
- 능력_규칙설명: ▶ 인첸트 유지턴은 최소 1턴까지 감소됩니다. / ▶ 알레르기 : 아군 백필드 "꽃밭"수만큼 적 AP 감소, HP-1 후 "꽃밭"1 "요정의숲"으로 교체. / ▶ 케브에피 : ●●○○○○, 하급중독공격, *6/▼1/8+C1.페어리/플로에모크 / ▶ 케브에피는 2차 강화능력을 가지고 있습니다. / ▶ 2차강화능력 : 소울코스트시 해당 유닛의 속성 유소울 1과 무소울1 생성.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 해당 인첸트 유지턴이 0턴 발동시 | on_enchant_expire | 유지턴 0 | ∅ | last_ally_field_unit | create_card | card=케브에피;state=행동가능 | instant | high | 인첸트1210(Opus)
  - r2 | 아군 핸드 슬롯 1의 | on_enchant | 아군 핸드 1번이 2레벨 이상 숲 유닛 | ∅ | ally_hand_card_one | transform_card | card=알레르기;pick=핸드 1번 | instant | high | 인첸트1210(Opus)
  - r3 | 턴을 추가로 1턴 감소 | on_enchant | 최소 1턴 | ∅ | slot_enchant | modify_enchant_duration | turns=-1;min=1;which=자신 | instant | high | 인첸트1210(Opus)

### X01234 | 타루항구 | 인첸트 | 카드 1장
- 효과문: 해당 인첸트 유지턴이 0턴 발동시 / 아군 필드 맨 뒤에 "드위모" 유닛 / 1을 행동가능으로 소환. / ※ 발동 후, 아군 핸드 슬롯 1의 / 금속속성 유닛을 "성문열쇠"로 교 / 체 후 인첸트 유지턴을 추가로 1 / 턴 감소시킨다.
- 능력_규칙설명: ▶ 인첸트 유지턴은 최소 1턴까지 감소됩니다. / ▶ 성문열쇠 : ●●, 기술간파, +1/+1/+1. / ▶ 드위모 : ●●○○○○, 약탈공격, *6/1/7+2C2.리자드/로그 / ▶ 드위모는 2차 강화능력을 가지고 있습니다. / ▶ 2차강화능력 : 소울코스트시 해당 유닛의 속성 유소울 1과 무소울1 생성.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 해당 인첸트 유지턴이 0턴 발동시 | on_enchant_expire | 유지턴 0 | ∅ | last_ally_field_unit | create_card | card=드위모;state=행동가능 | instant | high | 인첸트1210(Opus)
  - r2 | 아군 핸드 슬롯 1의 | on_enchant | 아군 핸드 1번이 금속 유닛 | ∅ | ally_hand_card_one | transform_card | card=성문열쇠;pick=핸드 1번 | instant | high | 인첸트1210(Opus)
  - r3 | 턴을 추가로 1턴 감소 | on_enchant | 최소 1턴 | ∅ | slot_enchant | modify_enchant_duration | turns=-1;min=1;which=자신 | instant | high | 인첸트1210(Opus)

### X01235 | 신기루생성지 | 인첸트 | 카드 1장
- 효과문: 해당 인첸트 유지턴이 0턴 발동시 / 아군 필드 맨 뒤에 "이아레아심" / 유닛1을 행동가능으로 소환. / ※ 발동 후 아군 핸드 슬롯 1의 / 아이템 미장착 대지속성 유닛에게 / "스콜피온꼬리"를 장착하고 인첸 / 트 유지턴을 추가로 1턴 감소.
- 능력_규칙설명: ▶ 인첸트 유지턴은 최소 1턴까지 감소됩니다. / ▶ 스콜피온꼬리 : ●, 치명공격 *4/0/+1. / ▶ 이아레야심 : ●●○○○○, 솔생성, *6/0+2C1/8+C1.엘레멘탈/샌드 / ▶ 이아레야심은 2차 강화능력을 가지고 있습니다. / ▶ 2차강화능력 : 소울코스트시 해당 유닛의 속성 유소울 1과 무소울1 생성.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 해당 인첸트 유지턴이 0턴 발동시 | on_enchant_expire | 유지턴 0 | ∅ | last_ally_field_unit | create_card | card=이아레아심;state=행동가능 | instant | high | 인첸트1210(Opus)
  - r2 | 아군 핸드 슬롯 1의 | on_enchant | 아군 핸드 1번이 아이템 미장착 대지 유닛 | ∅ | ally_hand_card_one | equip_card | item=스콜피온꼬리;pick=핸드 1번 | while_equipped | high | 인첸트1210(Opus)
  - r3 | 턴을 추가로 1턴 감소 | on_enchant | 최소 1턴 | ∅ | slot_enchant | modify_enchant_duration | turns=-1;min=1;which=자신 | instant | high | 인첸트1210(Opus)

### X01236 | 남북대로 | 인첸트 | 카드 1장
- 효과문: 해당 인첸트 유지턴이 0턴 발동시 / 아군 필드 맨 뒤에 "주이브" 유닛 / 1을 행동가능으로 소환. / ※ 발동 후 아군 핸드 슬롯 1의 / 유닛이 아닌 빛속성 카드를 "번개 / 투사"로 교체하고 인첸트 유지턴 / 을 추가로 1턴 감소시킨다.
- 능력_규칙설명: ▶ 인첸트 유지턴은 최소 1턴까지 감소됩니다. / ▶ 번개투사 : ●○, 3XC4/▲0/1+C1. / ▶ 주이브 : ●●○○○○, 기술봉쇄, *6/1+C1/8+C1.엘프/프리스트 / ▶ 주이브는 2차 강화능력을 가지고 있습니다. / ▶ 2차강화능력 : 소울코스트시 해당 유닛의 속성 유소울 1과 무소울1 생성.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 해당 인첸트 유지턴이 0턴 발동시 | on_enchant_expire | 유지턴 0 | ∅ | last_ally_field_unit | create_card | card=주이브;state=행동가능 | instant | high | 인첸트1210(Opus)
  - r2 | 아군 핸드 슬롯 1의 | on_enchant | 아군 핸드 1번이 유닛 아닌 빛 카드 | ∅ | ally_hand_card_one | transform_card | card=번개투사;pick=핸드 1번 | instant | high | 인첸트1210(Opus)
  - r3 | 턴을 추가로 1턴 감소 | on_enchant | 최소 1턴 | ∅ | slot_enchant | modify_enchant_duration | turns=-1;min=1;which=자신 | instant | high | 인첸트1210(Opus)

### X01237 | 황무지의바람 | 인첸트 | 카드 1장
- 효과문: 슬롯 유닛의 AP/HP를 인첸트의 / 유지턴만큼 감소시킨다. / ※ 발동후, 적 백필드 위치한 "파 / 라다이스" 지형 1을 "가뭄은황무 / 지"로 변경하고 적 필드 맨 뒤에 / "심판자"유닛 1을 행동불능으로 / 소환한 후 "황무지의바람" 인첸트 / 1을 파괴한다.
- 능력_규칙설명: ▶ 심판자 : ●●●●●●●○, 심판 7 / 2-C1 / 8
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 슬롯 유닛의 APHP를 인첸트의유지턴만큼 감소 | on_enchant | ∅ | ∅ | slot_unit | modify_stats | ap=-유지턴;hp=-유지턴 | n_turns:1 | high | 인첸트1210(Opus)
  - r2 | "파라다이스" 지형 1을 "가뭄은황무지"로 변경 | on_enchant | ∅ | ∅ | enemy_backfield_terrain | transform_card | card=가뭄은황무지;pick=파라다이스1 | instant | high | 인첸트1210(Opus)
  - r3 | "심판자"유닛 1을 행동불능으로소환 | on_enchant | ∅ | ∅ | last_enemy_field_unit | create_card | card=심판자;state=행동불능 | instant | high | 인첸트1210(Opus)
  - r4 | "황무지의바람" 인첸트1을 파괴 | on_enchant | ∅ | ∅ | slot_enchant | destroy | ∅ | instant | high | 인첸트1210(Opus)

### X01238 | 조커의상실 | 인첸트 | 카드 1장
- 효과문: 슬롯 조커소속 유닛 코인 수가 적 / 필드 최고레벨 유닛1보다 많으면 / 슬롯 유닛과 적 필드 최고레벨 유 / 닛1 모두 하급저주상태 2턴 부여. / 코인 수가 적거나 같으면 슬롯 유 / 닛에만 하급저주상태 2턴 부여.
- 능력_규칙설명: ★ 하급저주 상태 : 코인확률 20퍼센트 감소. / ★ 페스티벌 상태 : 상태 부여된 유닛이 조커소속 유닛이면 공체 코인을 모두 제거하고 제거된 코인 수만큼 공체를 증가시키고, 상태 부여된 유닛이 조커소속이 아니면 -코인을 1 증가시키고, + 코인을 1 감소시킨다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 슬롯 유닛과 적 필드 최고레벨 유닛1 모두 하급저주상태 2턴 부여 | on_enchant | 슬롯 조커; 코인 수 > 적 최고레벨 유닛1 | ∅ | enemy_field_unit_1 | apply_status | status=하급저주;pick=적 최고레벨 유닛1 | n_turns:2 | high | 인첸트1210(Opus)
  - r2 | 슬롯 유닛에만 하급저주상태 2턴 부여 | on_enchant | 양쪽 공통으로 슬롯 유닛 | ∅ | slot_unit | apply_status | status=하급저주 | n_turns:2 | high | 인첸트1210(Opus)

### X01239 | 지옥불저장소 | 인첸트 | 카드 1장
- 효과문: 슬롯 불속성 유닛의 유지비 절반 / (올림)만큼의 적 필드 유닛에게 / 아군 백필드에서 가장 많은 불유 / 소울을 생성하는 지형의 생성 불 / 유소울수만큼 HP 데미지를 준다. / ※ 인첸트 0턴 발동시, 추가로 아 / 군 백필드 "피흐르는산" 1을 "화 / 룡의도시"로 교체한다.
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | HP 데미지를 준다 | on_enchant | 슬롯 불 유닛; 대상 수=ceil(유지비/2) | ∅ | all_enemies | deal_damage | hp=아군 최대 불유소울 지형의 생성 불유소울;count=ceil(유지비/2) | instant | high | 인첸트1210(Opus)
  - r2 | "피흐르는산" 1을 "화룡의도시"로 교체 | on_enchant_expire | ∅ | ∅ | ally_backfield_terrain | transform_card | card=화룡의도시;pick=피흐르는산1 | instant | high | 인첸트1210(Opus)

### X01240 | 모비딕의둥지 | 인첸트 | 카드 1장
- 효과문: 슬롯 유닛이 야수능력이면 언데임 / 드상태를 2턴 부여하고 슬롯 유닛 / 이 모비딕베이비 또는 모비딕이면 / 추가로 모비딕 상태 2턴을 부여. / ※ 인첸트 0턴 발동시, 추가로 아 / 군 최고레벨 야수 유닛1에게 "고 / 래뼈" 아이템을 장착시킨다.
- 능력_규칙설명: ★ 고래뼈 : ●●○, +2 / 0 / +3. / ★ 언테임드 상태 : 아군 핸드필드에 위치한 3레벨 이하 야수능력 유닛수만큼 AP 증가하고, 아군 핸드필드에 위치한 4레벨 이상 야수능력 유닛수만큼 HP증가. / ★ 모비딕 상태 : AP/HP 1 증가 후 초음파 공격기술 부여, 상태 부여된 유닛이 모비딕베이비이면 상태 해제시 상태 부여된 유닛을 모비딕으로 교체.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 언데임드상태를 2턴 부여 | on_enchant | 슬롯 야수 | ∅ | slot_unit | apply_status | status=언테임드 | n_turns:2 | high | 인첸트1210(Opus)
  - r2 | 모비딕 상태 2턴을 부여 | on_enchant | 모비딕베이비 또는 모비딕 | ∅ | slot_unit | apply_status | status=모비딕 | n_turns:2 | high | 인첸트1210(Opus)
  - r3 | 아군 최고레벨 야수 유닛1에게 "고래뼈" 아이템을 장착 | on_enchant_expire | ∅ | ∅ | ally_field_unit_1 | equip_card | item=고래뼈;pick=아군 최고레벨 야수 | while_equipped | high | 인첸트1210(Opus)

### X01241 | 죽림의햇살 | 인첸트 | 카드 1장
- 효과문: 슬롯유닛이 애니멀 종족이면 AP/ / HP를 3 증가시키고 아군 백필드 / 에 대나무숲이 없으면 대나무숲이 / 아닌 지형1을 대나무숲으로 변경. / ※ 0턴 발동시, 추가로 아군 백필 / 드 "대나무숲"을 2장 파괴후 지형 / 이름합만큼 공체 영구증가하고 그 / 린그로우기술인 "팬더"1 맨뒤소환
- 능력_규칙설명: ★ 팬더 : ●○, 1+C3 / 0 / 5+C1. / ★ 그린그로우 : 자신 파괴시, 아군 핸드에 꽃밭 1장 생성.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | APHP를 3 증가 | on_enchant | 슬롯 애니멀 | ∅ | slot_unit | modify_stats | ap=+3;hp=+3 | n_turns:1 | high | 인첸트1210(Opus)
  - r2 | 대나무숲이아닌 지형1을 대나무숲으로 변경 | on_enchant | 아군 백필드에 대나무숲 없음 | ∅ | ally_backfield_terrain | transform_card | card=대나무숲;count=1 | instant | high | 인첸트1210(Opus)
  - r3 | "대나무숲"을 2장 파괴후 | on_enchant_expire | ∅ | ∅ | ally_backfield_terrain | destroy | pick=대나무숲 2장 | instant | high | 인첸트1210(Opus)
  - r4 | "팬더"1 맨뒤소환 | on_enchant_expire | ∅ | ∅ | last_ally_field_unit | create_card | card=팬더(그린그로우);ap=hp=파괴한 지형 이름합(영구) | instant | high | 사용자확인: 공체 영구증가는 소환되는 팬더가 가짐; 인첸트1210(Opus)

### X01242 | 용병단본부 | 인첸트 | 카드 1장
- 효과문: 슬롯 유닛이 머시너리소속이고 훈 / 련 상태가 없는 경우 슬롯 유닛에 / 게 훈련 상태를 2턴간 부여하고, / 슬롯 유닛이 철새용병단이면 슬롯 / 유닛의 유지비를 영구히 2 제거. / ※ 인첸트 0턴 발동시 추가로 아 / 군필드 머시너리소속 유닛 전체에 / 게 하급스트렝스 상태 2턴간 부여
- 능력_규칙설명: ▶ 철새용병단 : 캐리온크로우, 패러키트, 스패로우, 만다린덕, 크레인, 데저트이글, 펠리컨, 케이지, 꼬마대장 / ★ 훈련 상태 : 아군 필드 훈련상태가 있는 유닛 수만큼, 공방체가 증가. / ★ 하급 스트랭스 상태 : AP +1, HP +1
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 훈련 상태를 2턴간 부여 | on_enchant | 슬롯 머시너리; 훈련 없음 | ∅ | slot_unit | apply_status | status=훈련 | n_turns:2 | high | 인첸트1210(Opus)
  - r2 | 유지비를 영구히 2 제거 | on_enchant | 철새용병단 | ∅ | slot_unit | modify_upkeep | upkeep=-2 | permanent | high | 인첸트1210(Opus)
  - r3 | 머시너리소속 유닛 전체에게 하급스트렝스 상태 2턴간 부여 | on_enchant_expire | ∅ | ∅ | all_allies | apply_status | status=하급스트렝스;scope=머시너리 | n_turns:2 | high | 인첸트1210(Opus)

### X01243 | 끝없는지평선 | 인첸트 | 카드 1장
- 효과문: 슬롯 유닛 AP/HP를 1 증가시키고 / 슬롯 유닛이 미어캣 종족이면 1 증 / 가시킨후 아군 백필드 "깊은동굴" / 1을 "메마른대지"로 교체한다. / ※ 인첸트 0턴 발동시 추가로 "메 / 마른대지" 1을 파괴 후 아군 필드 / 맨뒤에 "와판야"1 행동불능 소환
- 능력_규칙설명: ★ 와판야 : ●●○○○○○, 샌드웜소환 9+3C1 / 0+C1 / 9+2C1. / ▶ 아군 백필드에 메마른대지가 존재하면 백필드의 깊은동굴을 메마른대지로 교체하지 않는다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 슬롯 유닛 APHP를 1 증가 | on_enchant | ∅ | ∅ | slot_unit | modify_stats | ap=+1;hp=+1 | n_turns:1 | high | 인첸트1210(Opus)
  - r2 | 미어캣 종족이면 1 증가 | on_enchant | 미어캣 | ∅ | slot_unit | modify_stats | ap=+1;hp=+1 | n_turns:1 | high | 인첸트1210(Opus)
  - r3 | "깊은동굴"1을 "메마른대지"로 교체 | on_enchant | 미어캣; 메마른대지 없음 | ∅ | ally_backfield_terrain | transform_card | card=메마른대지;pick=깊은동굴1 | instant | high | 인첸트1210(Opus)
  - r4 | "메마른대지" 1을 파괴 | on_enchant_expire | ∅ | ∅ | ally_backfield_terrain | destroy | pick=메마른대지1 | instant | high | 인첸트1210(Opus)
  - r5 | "와판야"1 행동불능 소환 | on_enchant_expire | ∅ | ∅ | last_ally_field_unit | create_card | card=와판야;state=행동불능 | instant | high | 인첸트1210(Opus)

### X01244 | 잊혀진감옥 | 인첸트 | 카드 1장
- 효과문: 슬롯 유닛이 프리스트 소속이면 / 슬롯 유닛을 행동불능 시킨후 아 / 군필드 맨뒤에 행동불능된 유닛 / 레벨에 따라 지정된 유닛 1을 순 / 교 상태 2턴간 부여하여 소환. / ※ 인첸트 0턴 발동시, 추가로 아 / 군 필드 "순수한영혼" 유닛 전체 / 의 AP/HP 영구히 4 증가시킨다
- 능력_규칙설명: ★ 순교 상태 : 소울코스트 시 상태 보유 유닛 킬 수로 아군 필드 유닛 전체 공체 증가, 상태 해제 시 해당 유닛 순수한영혼 카드로 교체. / ▶ 소환 유닛 / 3레벨이하 : 주시자C / 4~5 : 악령퇴치자A / 6레벨이상 : 메시아
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 슬롯 유닛을 행동불능 | on_enchant | 슬롯 프리스트 | ∅ | slot_unit | apply_status | status=행동불능 | n_turns:1 | high | 인첸트1210(Opus)
  - r2 | 지정된 유닛 1을 순교 상태 2턴간 부여하여 소환 | on_enchant | 레벨 ≤3 주시자C / 4~5 악령퇴치자A / 6+ 메시아 | ∅ | last_ally_field_unit | create_card | card=레벨별 유닛 | instant | high | 인첸트1210(Opus)
  - r3 | 순교 상태 2턴간 부여 | on_enchant | ∅ | ∅ | last_ally_field_unit | apply_status | status=순교 | n_turns:2 | high | 인첸트1210(Opus)
  - r4 | "순수한영혼" 유닛 전체의 APHP 영구히 4 증가 | on_enchant_expire | ∅ | ∅ | all_allies | modify_stats | ap=+4;hp=+4;scope=순수한영혼 | permanent | high | 인첸트1210(Opus)

### X01245 | 추억의나무 | 인첸트 | 카드 1장
- 효과문: 적필드 맨뒤 유닛1에게 슬롯 유닛 / 의 AP 절반(내림)만큼 HP 데미지 / ※ 발동시 슬롯 유닛이 특정 유닛 / 이면 유닛당 정해진 아이템 장착 / 후 AP+HP 절반(내림)만큼 적필드 / 맨 뒤 유닛 1에게 HP 데미지.
- 능력_규칙설명: ▶ 아이템장착 관련 유닛 : .린 : 마법사반지 (+3 / +1 / 0).성주의아들 : 용사의청동상 (=6 / =2 / =6,-10%).작은성주 : 전투식량 (+3 / 0 / +1, +5%).금고지기 : 데슬 (강한공포 0 / +1 / +2).코도르 : 나이트건틀렛 (=5 / -2 / =9)
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 적필드 맨뒤 유닛1에게 슬롯 유닛의 AP 절반(내림)만큼 HP 데미지 | on_enchant | ∅ | ∅ | last_enemy_field_unit | deal_damage | hp=floor(슬롯 AP/2) | instant | high | 인첸트1210(Opus)
  - r2 | 유닛당 정해진 아이템 장착 | on_enchant | 슬롯이 린·성주의아들·작은성주·금고지기·코도르 | ∅ | slot_unit | equip_card | item=유닛별 지정 아이템 | while_equipped | high | 인첸트1210(Opus)
  - r3 | AP+HP 절반(내림)만큼 적필드맨 뒤 유닛 1에게 HP 데미지 | on_enchant | ∅ | ∅ | last_enemy_field_unit | deal_damage | hp=floor((AP+HP)/2) | instant | high | 인첸트1210(Opus)

### X01246 | 마검메넬가트 | 인첸트 | 카드 1장
- 효과문: 슬롯 유닛이 다크로어 소속이면 / "탈렌티움" 아이템을 장착한다.슬 / 롯 유닛이 이미 "탈렌티움"을 장 / 착하고 있으면 해당 유닛과 동일 / 한 유닛 1을 아군 필드 다음 위치 / 에 원본 상태로 행동가능 생성 후 / "마검메넬가트"를 파괴한다.
- 능력_규칙설명: ★ 탈렌티움 : ○○○, +3 / 0 / +3
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | "탈렌티움" 아이템을 장착 | on_enchant | 슬롯 다크로어 소속; 탈렌티움 미장착 | ∅ | slot_unit | equip_card | item=탈렌티움 | while_equipped | high | 인첸트1210(Opus)
  - r2 | 동일한 유닛 1을 아군 필드 다음 위치에 | on_enchant | 이미 탈렌티움 장착 | ∅ | next_ally_field_unit | create_card | card=슬롯 유닛 원본;state=행동가능 | instant | high | 인첸트1210(Opus)
  - r3 | "마검메넬가트"를 파괴 | on_enchant | ∅ | ∅ | slot_enchant | destroy | ∅ | instant | high | 인첸트1210(Opus)

### X01247 | 세자루의검 | 인첸트 | 카드 1장
- 효과문: 슬롯 유닛이 연합국 소속이면 "탈 / 렌티움" 아이템을 장착한다. 슬롯 / 유닛이 이미 "탈렌티움"을 장착 / 하고 있으면 해당 유닛과 동일한 / 유닛 1을 아군 필드 다음 위치에 / 원본 상태로 행동가능 생성 후 / "세자루의검"을 파괴한다.
- 능력_규칙설명: ★ 탈렌티움 : ○○○, +3 / 0 / +3
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | "탈렌티움" 아이템을 장착 | on_enchant | 슬롯 연합국 소속; 탈렌티움 미장착 | ∅ | slot_unit | equip_card | item=탈렌티움 | while_equipped | high | 인첸트1210(Opus)
  - r2 | 동일한 유닛 1을 아군 필드 다음 위치에 | on_enchant | 이미 탈렌티움 장착 | ∅ | next_ally_field_unit | create_card | card=슬롯 유닛 원본;state=행동가능 | instant | high | 인첸트1210(Opus)
  - r3 | "세자루의검"을 파괴 | on_enchant | ∅ | ∅ | slot_enchant | destroy | ∅ | instant | high | 인첸트1210(Opus)

### X01248 | 개량형무기 | 인첸트 | 카드 1장
- 효과문: 슬롯 유닛이 크룩스교국 소속이면 / "탈렌티움" 아이템을 장착한다.슬 / 롯 유닛이 이미 "탈렌티움"을 장 / 착하고 있으면 해당 유닛과 동일 / 한 유닛 1을 아군 필드 다음 위치 / 에 원본 상태로 행동가능 생성 후 / "개량형무기"를 파괴한다.
- 능력_규칙설명: ★ 탈렌티움 : ○○○, +3 / 0 / +3
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | "탈렌티움" 아이템을 장착 | on_enchant | 슬롯 크룩스교국 소속; 탈렌티움 미장착 | ∅ | slot_unit | equip_card | item=탈렌티움 | while_equipped | high | 인첸트1210(Opus)
  - r2 | 동일한 유닛 1을 아군 필드 다음 위치에 | on_enchant | 이미 탈렌티움 장착 | ∅ | next_ally_field_unit | create_card | card=슬롯 유닛 원본;state=행동가능 | instant | high | 인첸트1210(Opus)
  - r3 | "개량형무기"를 파괴 | on_enchant | ∅ | ∅ | slot_enchant | destroy | ∅ | instant | high | 인첸트1210(Opus)

### X01249 | 갬블테이블 | 인첸트 | 카드 1장
- 효과문: 슬롯 유닛이 듀얼 유닛이면, 적 필 / 드 유닛 1,2의 공방체 코인을 모두 / 마이너스 코인으로 변경. / 슬롯 유닛이 듀얼 아이템을 장착 / 했을 경우, 적 필드 유닛 1의 코인 / 수만큼 슬롯 유닛의 AP/HP 증가.
- 능력_규칙설명: ▶ 슬롯 유닛이 듀얼속성 유닛이고, 듀얼속성 아이템을 장착했을 경우 두가지 모두 발동.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 적 필드 유닛 1,2의 공방체 코인을 모두마이너스 코인으로 변경 | on_enchant | 슬롯 듀얼 유닛 | ∅ | enemy_field_unit_1 | modify_coin | coin_sign=- | n_turns:1 | high | 인첸트1210(Opus)
  - r2 | 적 필드 유닛 1,2의 공방체 코인을 모두마이너스 코인으로 변경 | on_enchant | ∅ | ∅ | enemy_field_unit_2 | modify_coin | coin_sign=- | n_turns:1 | high | 인첸트1210(Opus)
  - r3 | 적 필드 유닛 1의 코인수만큼 슬롯 유닛의 APHP 증가 | on_enchant | 듀얼 아이템 장착 | ∅ | slot_unit | modify_stats | ap=+적1 코인수;hp=+같음 | n_turns:1 | high | 인첸트1210(Opus)

### X01250 | 캠프파이어 | 인첸트 | 카드 1장
- 효과문: 슬롯 유닛이 듀얼 유닛이면, 적 필 / 드 유닛 1에게 HP 4 데미지. / 슬롯 유닛이 듀얼 아이템을 장착 / 했을 경우, 적 필드 유닛 2에게 / HP 4 데미지.
- 능력_규칙설명: ▶ 슬롯 유닛이 듀얼속성 유닛이고, 듀얼속성 아이템을 장착했을 경우 두가지 모두 발동.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 적 필드 유닛 1에게 HP 4 데미지 | on_enchant | 슬롯 듀얼 유닛 | ∅ | enemy_field_unit_1 | deal_damage | hp=4 | instant | high | 인첸트1210(Opus)
  - r2 | 적 필드 유닛 2에게HP 4 데미지 | on_enchant | 듀얼 아이템 장착 | ∅ | enemy_field_unit_2 | deal_damage | hp=4 | instant | high | 인첸트1210(Opus)

### X01251 | 서리의성 | 인첸트 | 카드 1장
- 효과문: 슬롯 유닛이 듀얼속성 유닛이면, / 빙결상태가 부여되어 있지 않은 / 적 필드 유닛 1에게 하급빙결상태 / 를 3턴간 부여한다. / 슬롯 유닛이 듀얼속성 아이템을 / 장착하고 있으면 빙결상태가 부여 / 되어있지 않은 적필드 맨뒤 유닛1 / 에게 하급빙결상태를 3턴간 부여
- 능력_규칙설명: ▶ 슬롯 유닛이 듀얼속성 유닛이고, 듀얼속성 아이템을 장착했을 경우 두가지 모두 발동. / ★ 하급빙결 상태 : AP-2 / DP+2 / HP-2.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 적 필드 유닛 1에게 하급빙결상태를 3턴간 부여 | on_enchant | 슬롯 듀얼 유닛; 빙결 없는 적 유닛1 | ∅ | enemy_field_unit_1 | apply_status | status=하급빙결 | n_turns:3 | high | 인첸트1210(Opus)
  - r2 | 적필드 맨뒤 유닛1에게 하급빙결상태를 3턴간 부여 | on_enchant | 듀얼 아이템 장착 | ∅ | last_enemy_field_unit | apply_status | status=하급빙결 | n_turns:3 | high | 인첸트1210(Opus)

### X01252 | 포식자의집 | 인첸트 | 카드 1장
- 효과문: 슬롯 유닛이 듀얼 유닛이면, 적 필 / 드 유닛 1 행동불능시킨다. / 슬롯 유닛이 듀얼 아이템을 장착 / 했을 경우, 적 필드 유닛1에게 / 중급망각상태를 3턴간 부여.
- 능력_규칙설명: ▶ 슬롯 유닛이 듀얼속성 유닛이고, 듀얼속성 아이템을 장착했을 경우 두가지 모두 발동. / ★ 중급망각상태 : 일반공격 기술 부여, -코인 1증가, 나머지 코인 1감소
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 적 필드 유닛 1 행동불능 | on_enchant | 슬롯 듀얼 유닛 | ∅ | enemy_field_unit_1 | apply_status | status=행동불능 | n_turns:1 | high | 인첸트1210(Opus)
  - r2 | 중급망각상태를 3턴간 부여 | on_enchant | 듀얼 아이템 장착 | ∅ | enemy_field_unit_1 | apply_status | status=중급망각 | n_turns:3 | high | 인첸트1210(Opus)

### X01253 | 학생회회의실 | 인첸트 | 카드 1장
- 효과문: 슬롯 유닛이 듀얼 유닛이면, 아군 / 핸드 카드 1을 "인조거병제작"으로 / 교체한다. / 슬롯 유닛이 듀얼 아이템을 장착 / 했을 경우, 적 핸드 마법1을 장착 / 된 아이템과 동일한 NCS소울의 / 아이템으로 교체한다.
- 능력_규칙설명: ▶ 슬롯 유닛이 듀얼속성 유닛이고, 듀얼속성 아이템을 장착했을 경우 두가지 모두 발동. / ▶ 인조거병제작 : 6레벨 이하 아군 핸드 카드 1의 유소울 종류수 x2만큼 아군 유닛 전체 공체증가
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 아군핸드 카드 1을 "인조거병제작"으로교체 | on_enchant | 슬롯 듀얼 유닛 | ∅ | ally_hand_card_one | transform_card | card=인조거병제작 | instant | high | 인첸트1210(Opus)
  - r2 | 적 핸드 마법1을 장착된 아이템과 동일한 NCS소울의아이템으로 교체 | on_enchant | 듀얼 아이템 장착 | ∅ | enemy_hand_card_one | transform_card | card=장착 아이템 복사(NCS);pick=적 핸드 마법1 | instant | high | 인첸트1210(Opus)

### X01254 | 간헐천 | 인첸트 | 카드 1장
- 효과문: 슬롯 유닛이 듀얼 유닛이면, 적 필 / 드 유닛 수만큼 다음턴의 턴수를 / 증가시킨다. / 슬롯 유닛이 듀얼 아이템을 장착 / 했을 경우, 적 필드 유닛 1에게 턴 / 의 1의 자리수만큼 공방체 단계별 / 데미지.
- 능력_규칙설명: ▶ 슬롯 유닛이 듀얼속성 유닛이고, 듀얼속성 아이템을 장착했을 경우 두가지 모두 발동.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 적 필드 유닛 수만큼 다음턴의 턴수를증가 | on_enchant | 슬롯 듀얼 유닛 | ∅ | game | modify_game_turn | turn=+적 필드 유닛 수;when=다음턴 | instant | high | 인첸트1210(Opus)
  - r2 | 턴의 1의 자리수만큼 공방체 단계별데미지 | on_enchant | 듀얼 아이템 장착 | ∅ | enemy_field_unit_1 | deal_damage | staged=턴 일의자리 | instant | high | 인첸트1210(Opus)

### X01256 | 해골부대돌격 | 인첸트 | 카드 1장
- 효과문: 슬롯카드가 스켈톤종족 카드일때 / 1레벨이면 "드래곤투스켈", 2~3레 / 벨이면 "스컬창병", 4레벨 이상이 / 면 "스컬기마병" 다음 위치 소환.
- 능력_규칙설명: ▶ 스켈톤 종족 카드이기 때문에 유닛과 마법 모두 포함합니다. / ★ 드래곤투스랫 : ●, ▲3+C1 / 0 1-C1. / ★ 스컬창병 : ●○○, 관통공격 4+C4 / 1 / 3. / ★ 스컬기마병 : ●○○○ 5+C1 / 2 / 5-C1
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 다음 위치 소환 | on_enchant | 슬롯 스켈톤 종족 카드; 1 드래곤투스켈 / 2~3 스컬창병 / 4+ 스컬기마병 | ∅ | next_ally_field_unit | create_card | card=레벨별 스켈톤 유닛 | instant | high | 인첸트1210(Opus)

### X01257 | 유적의입구 | 인첸트 | 카드 1장
- 효과문: 슬롯 카드가 불속성이면, 아군 소 / 각장에 위치한 "파이어볼" 1을 삭 / 제한 후 아군 핸드 빈공간에 "버 / 닝문"을 1장 생성한다. / ※ 발동시 아군 슬롯 1에 "인퍼노 / 게이트"가 장착되어 있으면, 다음 / 턴 생성 불소울을 1 증가시킨다.
- 능력_규칙설명: ▶ 버닝문 : 아군 필드 데몬, 라이칸스롭, 루나틱 유닛에게 광폭화 2턴간 부여
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | "파이어볼" 1을 삭제 | on_enchant | 슬롯 불 | ∅ | ally_discard_pile | destroy | pick=파이어볼1;mode=게임에서 제외 | instant | high | 인첸트1210(Opus)
  - r2 | 아군 핸드 빈공간에 "버닝문"을 1장 생성 | on_enchant | ∅ | ∅ | ally_hand_all | create_card | card=버닝문;count=1 | instant | high | 인첸트1210(Opus)
  - r3 | 다음턴 생성 불소울을 1 증가 | on_enchant | 아군 1번 슬롯에 인퍼노게이트 | ∅ | own_player | generate_soul | fire_soul=+1;when=다음턴 | n_turns:1 | high | 인첸트1210(Opus)

### X01258 | 최후의결전지 | 인첸트 | 카드 1장
- 효과문: 슬롯 유닛의 유지비가 3 이상이면 / 적슬롯에 위치한 모든 "알파오션" / 의 지속턴 수를 1 증가시킨다. / ※ 적 슬롯에 "알파오션"이 없으 / 면 아군 덱 맨위에 2번 슬롯에 장 / 착되는 "알파오션" 카드를 1 생성
- 능력_규칙설명: ▶ 알파오션 : 슬롯에 유닛이 없을 경우 아군 핸드 카드 1 파괴.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 모든 "알파오션"의 지속턴 수를 1 증가 | on_enchant | 슬롯 유지비 ≥3; 적 슬롯에 알파오션 | ∅ | slot_enchant | modify_enchant_duration | turns=+1;which=적 슬롯 알파오션 전부 | instant | high | 인첸트1210(Opus)
  - r2 | 아군 덱 맨위에 2번 슬롯에 장착되는 "알파오션" 카드를 1 생성 | on_enchant | 적 슬롯에 알파오션 없음 | ∅ | other | create_card | card=알파오션(2번 슬롯용);destination=아군 덱 맨 위 | instant | high | 인첸트1210(Opus)

### X01259 | 엘프의성지 | 인첸트 | 카드 1장
- 효과문: 슬롯 유닛이 숲속성이면 슬롯 유 / 닛에게 인첸트 유지턴만큼 유지턴 / 을 가진 신록의축복 상태를 부여.
- 능력_규칙설명: ★ 신록의축복 상태 : 아군 백필드 지형의 생성 최대 숲 유소울 수만큼 자신의 공체를 증가시킨다. / 예시) 요정의도시 : +2 / 0 / +2, 푸른초원 : +3 / 0 / +3
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 신록의축복 상태를 부여 | on_enchant | 슬롯 숲 | ∅ | slot_unit | apply_status | status=신록의축복;turns=유지턴 | variable_turns | high | 인첸트1210(Opus)

### X01260 | 본스피어위협 | 인첸트 | 카드 1장
- 효과문: 적 핸드에 위치한 아이템 카드1을 / 변경된 본스피어 유닛으로 교체한 / 후 슬롯 카드를 "본스피어" 원본 / 으로 교체하고 행동불능시킨다.
- 능력_규칙설명: ▶ 적 핸드 아이템 없을시 발동하지 않음 / ★ 변경된 본스피어 : ●○○, 6 / 2-C1 / 6-C1 (속성, 유소울 모두 금속속성) / ★ 본스피어 : ●●○○○, 6 / 2-C1 / 6-C1
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 적 핸드에 위치한 아이템 카드1을변경된 본스피어 유닛으로 교체 | on_enchant | 적 핸드 아이템 있음 | ∅ | enemy_hand_card_one | transform_card | card=변경된 본스피어;pick=아이템1 | instant | high | 인첸트1210(Opus)
  - r2 | 슬롯 카드를 "본스피어" 원본으로 교체하고 행동불능 | on_enchant | ∅ | ∅ | slot_card | transform_card | card=본스피어;state=행동불능 | instant | high | 인첸트1210(Opus)

### X01261 | 결사의전장 | 인첸트 | 카드 1장
- 효과문: 슬롯 유닛에게 열사 상태와 모래 / 지옥 상태를 인첸트 유지턴만큼 / 부여한 후 인첸트를 다음 슬롯으 / 로 이동시킨다.
- 능력_규칙설명: ★ 열사 상태 : 소울코스트시 자신의 유소울 1개를 무소울로 교체. / ★ 모래지옥 상태 : 아군 적군 백필드에 위치한 모래언덕 수만큼 자신의 AP/HP 감소
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 열사 상태와 모래지옥 상태를 인첸트 유지턴만큼부여 | on_enchant | ∅ | ∅ | slot_unit | apply_status | status=열사,모래지옥;turns=유지턴 | variable_turns | high | 인첸트1210(Opus)
  - r2 | 인첸트를 다음 슬롯으로 이동 | on_enchant | ∅ | ∅ | slot_enchant | move_card | destination=다음 슬롯 | instant | high | 인첸트1210(Opus)

### X01266 | 심해의성소 | 인첸트 | 카드 1장
- 효과문: 슬롯의 터틀 종족 유닛 1을 아군 / 핸드, 필드, 백필드에 위치한 "심 / 해" 이름이 포함된 카드 수만큼 / AP/HP가 최대 3)까지 영구히 증가 / 한 "심해의주인"으로 교체한다.
- 능력_규칙설명: ▶ 슬롯 유닛이 터틀 종족 유닛이 아니면 발동안함.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | "심해의주인"으로 교체 | on_enchant | 슬롯 터틀; APHP +min(심해 카드 수,3) 영구 | ∅ | slot_unit | transform_card | card=심해의주인;ap=hp=+min(심해 수,3) | instant | high | 인첸트1210(Opus)

### X01267 | 늑인의포효 | 인첸트 | 카드 1장
- 효과문: 슬롯 유닛이 라이칸스롭종족이 아 / 니면 슬롯 유닛을 라이칸스롭 종 / 족으로 영구 변경한 후 슬롯 유닛 / 에게 폭주 상태를 1턴 부여하고, / 슬롯 유닛이 라이칸스롭 종족이면 / 슬롯 유닛에게 스피시즈 상태를 / 3턴간 부여한다.
- 능력_규칙설명: ★ 스피시즈 상태 : 아군 필드, 핸드 유닛 중 자신과 같은 종족 유닛 수(자신 포함)에 따라 공방체 증가.유닛1 : AP+1.유닛2 : AP+1, HP+1.유닛3 : AP+1, DP+1, HP+1.유닛4 : AP+2, DP+1, HP+1.유닛5 : AP+2, DP+1, HP+2.유닛6 : AP+2, DP+2, HP+2.유닛7 : AP+3, DP+2, HP+2.유닛8 : AP+3, DP+2, HP+3.유닛9 : AP+3, DP+3, HP+3.유닛10 : AP+4, DP+3, HP+3. / ★ 폭주 상태 : 상태가 부여된 유닛은 자신의 [4 - 킬수]의 절대값만큼 AP/HP 증가.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 라이칸스롭 종족으로 영구 변경 | on_enchant | 라이칸스롭 아님 | ∅ | slot_unit | change_race | race=라이칸스롭 | permanent | high | 인첸트1210(Opus)
  - r2 | 폭주 상태를 1턴 부여 | on_enchant | 라이칸스롭 아님 | ∅ | slot_unit | apply_status | status=폭주 | n_turns:1 | high | 인첸트1210(Opus)
  - r3 | 스피시즈 상태를3턴간 부여 | on_enchant | 라이칸스롭 | ∅ | slot_unit | apply_status | status=스피시즈 | n_turns:3 | high | 인첸트1210(Opus)

### X01268 | 참모와요새 | 인첸트 | 카드 1장
- 효과문: 슬롯 카드가 유닛이면, 아군 백필 / 드에 위치한 "요새" 이름이 포함 / 된 지형수만큼 적 필드 유닛1에게 / HP 데미지 후 아군 백필드 지형 / 1을 아군 핸드 빈공간으로 이동. / ※ 발동시 슬롯 유닛이 암흑 또는 / 대지유닛속성이면 다음턴 생성 무 / 소울을 1 증가시킨다.
- 능력_규칙설명: ※ 코인 수치는 C 마크 앞, 코인수는 C 마크 뒤에 있는 수치입니다.예) +5C2 코인은, 5코인수치와 2코인수를 가진 코인이라는 뜻입니다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 적 필드 유닛1에게HP 데미지 | on_enchant | 슬롯 유닛; 값=아군 요새 지형 수 | ∅ | enemy_field_unit_1 | deal_damage | hp=요새 지형 수 | instant | high | 인첸트1210(Opus)
  - r2 | 아군 백필드 지형1을 아군 핸드 빈공간으로 이동 | on_enchant | ∅ | ∅ | ally_backfield_terrain | move_card | destination=아군 핸드 빈공간;count=1 | instant | high | 인첸트1210(Opus)
  - r3 | 다음턴 생성 무소울을 1 증가 | on_enchant | 슬롯 암흑 또는 대지 | ∅ | own_player | generate_soul | no_soul=+1;when=다음턴 | n_turns:1 | high | 인첸트1210(Opus)

### X01269 | 여왕의탄식 | 인첸트 | 카드 1장
- 효과문: 슬롯 대지속성 유닛의 코인수가 1 / 이고 최대 코인수치가 3이하면 슬 / 롯 유닛의 코인수를 2 증가시키고 / 슬롯 유닛의 최대 코인수치가 4이 / 상이면 코인 수를 1 증가시킨다. / ※ 발동시 슬롯 유닛이 아이템을 / 장착했다면 추가로 AP/HP 1 증가
- 능력_규칙설명: ▶ 에르티마엘 : ⓝ,0+C5 / 0 / 1.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 슬롯 유닛의 코인수를 2 증가 | on_enchant | 슬롯 대지; 코인수 1; 최대 코인수치 ≤3 | ∅ | slot_unit | modify_coin | coin_count=+2 | n_turns:1 | high | 인첸트1210(Opus)
  - r2 | 코인 수를 1 증가 | on_enchant | 최대 코인수치 ≥4 | ∅ | slot_unit | modify_coin | coin_count=+1 | n_turns:1 | high | 인첸트1210(Opus)
  - r3 | 추가로 APHP 1 증가 | on_enchant | 아이템 장착 | ∅ | slot_unit | modify_stats | ap=+1;hp=+1 | n_turns:1 | high | 인첸트1210(Opus)

### X01270 | 패장의보고 | 인첸트 | 카드 1장
- 효과문: 슬롯 유닛이 무속성이면 슬롯 유 / 닛1을 "에르티마엘"로 교체하고 / 슬롯 유닛이 무속성이 아니면 슬 / 롯 유닛을 무속성으로 영구히 변 / 경한 후 행동불능시킨다.
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | "에르티마엘"로 교체 | on_enchant | 슬롯 무속성 | ∅ | slot_unit | transform_card | card=에르티마엘 | instant | high | 인첸트1210(Opus)
  - r2 | 무속성으로 영구히 변경 | on_enchant | 무속성 아님 | ∅ | slot_unit | change_attribute | attribute=무속성 | permanent | high | 인첸트1210(Opus)
  - r3 | 행동불능 | on_enchant | ∅ | ∅ | slot_unit | apply_status | status=행동불능 | n_turns:1 | high | 인첸트1210(Opus)

### X01271 | 하늘호수 | 인첸트 | 카드 1장
- 효과문: 슬롯 카드가 마법이면 적 다음턴 / 생성하는 무소울을 2 증가시키고 / 슬롯 카드가 유닛이면 적 다음턴 / 생성하는 무소울을 1 증가시킨다.
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 적 다음턴생성하는 무소울을 2 증가 | on_enchant | 슬롯 카드가 마법 | ∅ | enemy_player | generate_soul | no_soul=+2;when=다음턴 | n_turns:1 | high | 인첸트1210(Opus)
  - r2 | 적 다음턴생성하는 무소울을 1 증가 | on_enchant | 슬롯 카드가 유닛 | ∅ | enemy_player | generate_soul | no_soul=+1;when=다음턴 | n_turns:1 | high | 인첸트1210(Opus)

### X01272 | 번개맞은나무 | 인첸트 | 카드 1장
- 효과문: 슬롯 유닛이 아티팩트 종족이면, / 아군 필드 맨 뒤에 "메리오트" 유 / 닛 1을 행동불능으로 소환하고, / 슬롯 유닛이 아티팩트 종족이 아 / 니면, 아티팩트 종족으로 영구히 / 변경한 후 AP/HP를 1 증가시킨다.
- 능력_규칙설명: ▶ 메리오트 : ●●, 2+3C1 / 0 / 3-C1.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | "메리오트" 유닛 1을 행동불능으로 소환 | on_enchant | 슬롯 아티팩트 | ∅ | last_ally_field_unit | create_card | card=메리오트;state=행동불능 | instant | high | 인첸트1210(Opus)
  - r2 | 아티팩트 종족으로 영구히변경 | on_enchant | 아티팩트 아님 | ∅ | slot_unit | change_race | race=아티팩트 | permanent | high | 인첸트1210(Opus)
  - r3 | APHP를 1 증가 | on_enchant | ∅ | ∅ | slot_unit | modify_stats | ap=+1;hp=+1 | n_turns:1 | high | 인첸트1210(Opus)

### X01273 | 지옥의풍경 | 인첸트 | 카드 1장
- 효과문: 슬롯 카드가 "산불"이거나 "불의 / 산"이면 아군 백필드 맨 뒤에 "불 / 지옥의계곡" 지형 1을 생성하고 / 슬롯 카드가 데몬 종족 유닛이면, / 슬롯 유닛 AP/HP를 1 증가시킨다.
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | "불지옥의계곡" 지형 1을 생성 | on_enchant | 슬롯 카드가 산불 또는 불의산 | ∅ | ally_backfield_terrain | create_card | card=불지옥의계곡;position=아군 백필드 맨 뒤 | instant | high | 인첸트1210(Opus)
  - r2 | 슬롯 유닛 APHP를 1 증가 | on_enchant | 슬롯 데몬 | ∅ | slot_unit | modify_stats | ap=+1;hp=+1 | n_turns:1 | high | 인첸트1210(Opus)

### X01274 | 바람의슬픔 | 인첸트 | 카드 1장
- 효과문: 슬롯 카드가 일루젼 종족 마법이 / 면 아군 필드 맨 뒤와 아군 핸드 / 빈공간 1에 각각 "윈드메이커A" / 를 소환한다.
- 능력_규칙설명: ▶ 윈드메이커A : ●●○, 1x6C1 / 0+C1 / 5+C2.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 아군 필드 맨 뒤와 아군 핸드빈공간 1에 각각 "윈드메이커A"를 소환 | on_enchant | 슬롯 일루젼 마법 | ∅ | last_ally_field_unit | create_card | card=윈드메이커A | instant | high | 인첸트1210(Opus)
  - r2 | 아군 핸드빈공간 1에 | on_enchant | ∅ | ∅ | ally_hand_all | create_card | card=윈드메이커A;count=1 | instant | high | 인첸트1210(Opus)

### X01275 | 기묘한숲 | 인첸트 | 카드 1장
- 효과문: 슬롯 카드가 플랜트 종족 유닛이 / 면 광분공격이 영구 부여된 "빈" / 으로 교체하고, 슬롯 카드가 플랜 / 트 종족 마법이면 유지비가 영구 / 히 2 감소된 "빈로드"로 교체.
- 능력_규칙설명: ▶ 빈 : 야수, ●●, 1+C2 / 0 / 3+C2.▶ 빈로드 : 만능, ●●○○○○, 9-C5 / 2xC1 / 7+C5
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 광분공격이 영구 부여된 "빈"으로 교체 | on_enchant | 슬롯 플랜트 유닛 | ∅ | slot_unit | transform_card | card=빈(광분공격 영구) | instant | high | 인첸트1210(Opus)
  - r2 | 유지비가 영구히 2 감소된 "빈로드"로 교체 | on_enchant | 슬롯 플랜트 마법 | ∅ | slot_card | transform_card | card=빈로드(유지비 -2 영구) | instant | high | 인첸트1210(Opus)

### X01276 | 강철의장벽 | 인첸트 | 카드 1장
- 효과문: 슬롯 카드가 적 핸드 아이템수 이 / 하인 레벨일 때(장착한 아이템 제 / 외)슬롯 카드가 마법이면 아군 덱 / 맨 뒤에 1레벨 증가후 이동시키고. / 슬롯 카드가 유닛이면 적 핸드 빈 / 공간에 NCS소울로 이동시킨다.
- 능력_규칙설명: ▶ 비스트아이 : 해당 인첸트 유지 턴수가 0이 되면, 아군 필드 유닛 전체 파괴.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 아군 덱맨 뒤에 1레벨 증가후 이동 | on_enchant | 슬롯 레벨 ≤ 적 핸드 아이템 수; 마법 | ∅ | slot_card | move_card | destination=아군 덱 맨 뒤;level=+1 | instant | high | 인첸트1210(Opus)
  - r2 | 적 핸드 빈공간에 NCS소울로 이동 | on_enchant | 유닛 | ∅ | slot_unit | move_card | destination=적 핸드 빈공간;soul=NCS | instant | high | 인첸트1210(Opus)

### X01277 | 끝없는협곡 | 인첸트 | 카드 1장
- 효과문: 아군 슬롯 1에 "비스트아이" 인첸 / 트 존재시 아군 핸드카드 1을 1레 / 벨 증가한 슬롯 카드로 교체한 후 / 슬롯 카드를 파괴하고 아군 슬롯 / 1에 위치한 "비스트아이" 인첸트 / 유지턴이 3이상이면 "비스트아이" / 인첸트 유지턴을 1 감소시킨다.
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 아군 핸드카드 1을 1레벨 증가한 슬롯 카드로 교체 | on_enchant | 아군 1번 슬롯에 비스트아이 | ∅ | ally_hand_card_one | transform_card | card=슬롯 카드 복사(+1레벨) | instant | high | 인첸트1210(Opus)
  - r2 | 슬롯 카드를 파괴 | on_enchant | ∅ | ∅ | slot_card | destroy | ∅ | instant | high | 인첸트1210(Opus)
  - r3 | "비스트아이" 인첸트 유지턴을 1 감소 | on_enchant | 비스트아이 유지턴 ≥3 | ∅ | slot_enchant | modify_enchant_duration | turns=-1;which=아군 1번 슬롯 비스트아이 | instant | high | 인첸트1210(Opus)

### X01278 | 트윙클성소 | 인첸트 | 카드 1장
- 효과문: 슬롯 유닛이 트윙클 소속이 아니 / 면 트윙클 소속으로 영구히 변경 / 하고, 슬롯 유닛이 이미 트윙클 / 소속이면 적 필드 맨 뒤 유닛 1에 / 게 슬롯 유닛의 AP 절반(내림)만 / 큼 HP 데미지를 준다.
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 트윙클 소속으로 영구히 변경 | on_enchant | 트윙클 아님 | ∅ | slot_unit | change_affiliation | affiliation=트윙클 | permanent | high | 인첸트1210(Opus)
  - r2 | 적 필드 맨 뒤 유닛 1에게 슬롯 유닛의 AP 절반(내림)만큼 HP 데미지 | on_enchant | 트윙클 | ∅ | last_enemy_field_unit | deal_damage | hp=floor(슬롯 AP/2) | instant | high | 인첸트1210(Opus)

### X01279 | 심리전 | 인첸트 | 카드 1장
- 효과문: 슬롯 유닛에게 적 필드 다크로어 / 소속 유닛 수에 따라 효과 발동. / 1 : AP/HP-3 / 2 : 공격기술을 솔감소로 변경 / 3이상 : 1,2 효과를 모두 적용
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | APHP-3 | on_enchant | 적 필드 다크로어 1 이상 | ∅ | slot_unit | modify_stats | ap=-3;hp=-3 | n_turns:1 | high | 인첸트1210(Opus)
  - r2 | 공격기술을 솔감소로 변경 | on_enchant | 적 필드 다크로어 2 이상 | ∅ | slot_unit | replace_skill | skill=솔감소 | n_turns:1 | high | 인첸트1210(Opus)

### X01280 | 탐구의결과 | 인첸트 | 카드 1장
- 효과문: 슬롯 연합국 소속 유닛의 덱포인 / 트가 5이하면 유지비를 영구히 1 / 삭제하며 아군 필드 맨 뒤에 행동 / 불능으로 복사한다.
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 유지비를 영구히 1삭제 | on_enchant | 슬롯 연합국; 덱포인트 ≤5 | ∅ | slot_unit | modify_upkeep | upkeep=-1 | permanent | high | 인첸트1210(Opus)
  - r2 | 아군 필드 맨 뒤에 행동불능으로 복사 | on_enchant | ∅ | ∅ | last_ally_field_unit | create_card | card=슬롯 유닛 복사;state=행동불능 | instant | high | 인첸트1210(Opus)

### X01281 | 시간의마법 | 인첸트 | 카드 1장
- 효과문: 슬롯 크룩스교국 소속 유닛의 레 / 벨+1 (최대 3)만큼 적 필드 유닛 / 전체의 DP을 감소시킨 후 적 필 / 드 유닛 수만큼 슬롯 크룩스교국 / 소속 유닛 1의 AP를 증가시킨다.
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 적 필드 유닛전체의 DP을 감소 | on_enchant | 슬롯 크룩스교국; 값=min(레벨+1,3) | ∅ | all_enemies | modify_stats | dp=-min(레벨+1,3) | n_turns:1 | high | 인첸트1210(Opus)
  - r2 | 적 필드 유닛 수만큼 슬롯 크룩스교국소속 유닛 1의 AP를 증가 | on_enchant | ∅ | ∅ | slot_unit | modify_stats | ap=+적 필드 유닛 수 | n_turns:1 | high | 인첸트1210(Opus)

### X01282 | 무명섬 | 인첸트 | 카드 1장
- 효과문: 슬롯 카드가 연합국 소속 유닛이 / 면 슬롯 유닛을 아군 핸드 빈공 / 간으로 이동시킨 후, 아군 핸드 / 카드 수만큼 적 필드 유닛 1,2에 / 게 각각 HP 데미지를 준다.
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 슬롯 유닛을 아군 핸드 빈공간으로 이동 | on_enchant | 슬롯 연합국 | ∅ | slot_unit | move_card | destination=아군 핸드 빈공간 | instant | high | 인첸트1210(Opus)
  - r2 | 아군 핸드카드 수만큼 적 필드 유닛 1,2에게 각각 HP 데미지 | on_enchant | ∅ | ∅ | enemy_field_unit_1 | deal_damage | hp=아군 핸드 수 | instant | high | 인첸트1210(Opus)
  - r3 | 아군 핸드카드 수만큼 적 필드 유닛 1,2에게 각각 HP 데미지 | on_enchant | ∅ | ∅ | enemy_field_unit_2 | deal_damage | hp=아군 핸드 수 | instant | high | 인첸트1210(Opus)

### X01283 | 성분분석 | 인첸트 | 카드 1장
- 효과문: 슬롯 카드가 크룩스교국 소속 유 / 닛이면 AP/HP+3 후 인첸트 유 / 지턴을 1 감소시키고 인첸트 유지 / 턴이 0이 되면 적 필드의 모든 마 / 법을 파괴하고 적 핸드에 위치한 / 마법 카드 1도 소각한다.
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | APHP+3 | on_enchant | 슬롯 크룩스교국 | ∅ | slot_unit | modify_stats | ap=+3;hp=+3 | n_turns:1 | high | 인첸트1210(Opus)
  - r2 | 인첸트 유지턴을 1 감소 | on_enchant | ∅ | ∅ | slot_enchant | modify_enchant_duration | turns=-1;which=자신 | instant | high | 인첸트1210(Opus)
  - r3 | 적 필드의 모든 마법을 파괴 | on_enchant_expire | 유지턴 0 | ∅ | other | destroy | scope=적 필드 마법 전부 | instant | high | 인첸트1210(Opus)
  - r4 | 적 핸드에 위치한마법 카드 1도 소각 | on_enchant_expire | ∅ | ∅ | enemy_hand_card_one | discard_card | pick=마법1 | instant | high | 인첸트1210(Opus)

### X01284 | 밤의주인 | 인첸트 | 카드 1장
- 효과문: 슬롯 카드가 다크로어 소속 유닛 / 이면 아군 소각장의 다크로어 소 / 속 유닛을 최대 8장 삭제하고, 삭 / 제한 카드 수만큼 랜덤한 적 필드 / 유닛 1의 HP를 감소시킨다.
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 다크로어 소속 유닛을 최대 8장 삭제 | on_enchant | 슬롯 다크로어 | ∅ | ally_discard_pile | destroy | max=8;scope=다크로어 유닛;mode=게임에서 제외 | instant | high | 인첸트1210(Opus)
  - r2 | 랜덤한 적 필드유닛 1의 HP를 감소 | on_enchant | ∅ | ∅ | all_enemies | modify_stats | hp=-삭제 수;pick=랜덤 1 | n_turns:1 | high | 인첸트1210(Opus)

### X01285 | 드레스업코드 | 인첸트 | 카드 1장
- 효과문: 슬롯 카드가 연합국 소속이면 적 / 핸드 카드 수만큼 적 필드 유닛 1 / 에게 HP 데미지를 준 후, 슬롯 / 유닛에게 라이즈업 상태를 2턴간 / 추가로 부여한다.
- 능력_규칙설명: ★ 라이즈업 상태 : 라이즈업 공격기술을 추가 부여한다(방어기술 유지). / ★ 라이즈업 : AP 1이상 공격시, 적군 행동 가능한 다음 유닛 1의 AP, HP는 2감소하고, 아군 행동 가능한 다음 유닛 1의 AP, HP는 2 증가한다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 적핸드 카드 수만큼 적 필드 유닛 1에게 HP 데미지 | on_enchant | 슬롯 연합국 | ∅ | enemy_field_unit_1 | deal_damage | hp=적 핸드 수 | instant | high | 인첸트1210(Opus)
  - r2 | 라이즈업 상태를 2턴간추가로 부여 | on_enchant | ∅ | ∅ | slot_unit | apply_status | status=라이즈업 | n_turns:2 | high | 인첸트1210(Opus)

### X01286 | 스타폴 | 인첸트 | 카드 1장
- 효과문: 슬롯 카드가 유닛이면 슬롯 유닛 / 의 유지비를 1 영구 증가시키고, / 슬롯 카드가 마법이면 슬롯 마법 / 의 레벨을 2 증가시킨다.
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 슬롯 유닛의 유지비를 1 영구 증가 | on_enchant | 슬롯 유닛 | ∅ | slot_unit | modify_upkeep | upkeep=+1 | permanent | high | 인첸트1210(Opus)
  - r2 | 슬롯 마법의 레벨을 2 증가 | on_enchant | 슬롯 마법 | ∅ | slot_card | modify_level | level=+2 | n_turns:1 | high | 인첸트1210(Opus)

### X01287 | 침묵의성 | 인첸트 | 카드 1장
- 효과문: 아군 백필드 지형 수가 9 이하면 / 다음턴 생성 암흑소울 1 증가. / 아군 백필드 지형 수가 10이면 / 다음턴 생성 암흑소울 2 증가 후 / 인첸트 유지턴이 3 이상이면 인첸 / 트 유지턴을 1 감소시킨다.
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 아군 백필드 지형 수가 9 이하면 | on_enchant | 아군 백필드 지형 ≤9 | ∅ | own_player | generate_soul | dark_soul=+1;when=다음턴 | n_turns:1 | high | 인첸트1210(Opus)
  - r2 | 아군 백필드 지형 수가 10이면 | on_enchant | 아군 백필드 지형 10 | ∅ | own_player | generate_soul | dark_soul=+2;when=다음턴 | n_turns:1 | high | 인첸트1210(Opus)
  - r3 | 인첸트 유지턴이 3 이상이면 인첸트 유지턴을 1 감소 | on_enchant | 지형 10; 유지턴 ≥3 | ∅ | slot_enchant | modify_enchant_duration | turns=-1;which=자신 | instant | high | 인첸트1210(Opus)
