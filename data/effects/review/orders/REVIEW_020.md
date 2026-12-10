# REVIEW_020 — 효과 22개 재검수 (X01215 ~ X01237, 종류: 인첸트)

이 작업은 **이미 만들어진 효과 표를 원문과 다시 대조해 틀린 곳을 찾는 일**이다. 새로 분류하는 일이 아니다. 이전 맥락은 없다고 생각하고 아래 순서를 **번호대로** 따른다.

## 순서
1. **`data/effects/review/REVIEW_RULES.md`를 끝까지 읽는다.** 판정 기준·오류 유형·출력 형식이 거기 있다. (읽지 않고 시작하면 결과를 쓸 수 없다.)
2. **`data/effects/orders/LITE_RULES.md`를 끝까지 읽는다.** 허용 값(trigger/target/operation/duration)과 확정 규칙이 거기 있다.
3. 이 파일 아래의 ID 블록을 **위에서부터 하나씩** 읽는다. 블록마다 REVIEW_RULES 3장의 순서(원문 조각 나누기 → 조각마다 대응 줄 찾기 → 줄 점검 → 판정)를 **실제로 수행**한다. 코드·키워드 검색으로 자동 판정하지 않는다.
4. ID마다 판정 한 줄을 `data/effects/review/results/REVIEW_020_verdict.csv`에 쓴다 (OK / FIX / ASK).
5. FIX인 ID는 **그 ID의 줄 전체를 고친 버전**으로 `data/effects/review/results/REVIEW_020_fixrows.csv`에 쓴다 (12열 표준 형식, REVIEW_RULES 6장).
6. 제출 전에 REVIEW_RULES 8장의 자체 점검을 한다.
7. `data/effects/PROGRESS.md` 맨 아래에 한 줄 추가하고, 작업 브랜치 `chatgpt-workspace`에만 저장한다(`main`은 읽기 전용). 그다음 **멈추고** 보고한다. 다음 주문서는 사용자가 지시할 때만 시작한다.

- 결과 파일 1: `data/effects/review/results/REVIEW_020_verdict.csv`
- 결과 파일 2: `data/effects/review/results/REVIEW_020_fixrows.csv` (FIX가 하나도 없으면 헤더만 있는 파일)
- 보고 형식(한 줄): `REVIEW_020 완료. ID 22/22, OK a / FIX b / ASK c, 불확실: X0….`
- 이 파일에 있는 ID만 다룬다. 다른 ID·다른 파일의 내용을 가져와 섞지 않는다.

## 줄 표기법
현재 줄은 `r번호 | source_span | trigger | condition | cost | target | operation | value | duration | confidence | note` 순서다. `∅`는 빈칸이다. 원문의 `/`는 카드 위 줄바꿈 자리이므로 문장을 이어서 읽는다.

---

### X01215 | 마법도서관 | 인첸트 | 카드 1장
- 효과문: 슬롯 마법 카드의 레벨이 40이면 / 슬롯 마법을 파괴하고, 슬롯 마법 / 카드의 레벨이 30이면 적 필드 유 / 닛1의 AP/HP가 5 증가한다.
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 레벨이 40이면슬롯 마법을 파괴 | on_enchant | 마법 레벨 4 | ∅ | slot_card | destroy | ∅ | instant | high | DB원문 40/30은 오기, 사용자확인 4/3; 인첸트1210(Opus)
  - r2 | 적 필드 유닛1의 APHP가 5 증가 | on_enchant | 마법 레벨 3 | ∅ | enemy_field_unit_1 | modify_stats | ap=+5;hp=+5 | n_turns:1 | high | DB원문 40/30은 오기, 사용자확인 4/3; 인첸트1210(Opus)

### X01216 | 공동묘지 | 인첸트 | 카드 1장
- 효과문: 인챈트 유지턴 × 슬롯 좀비 종족 / 유닛의 유지비 수치만큼 슬롯 좀 / 비 종족 유닛의 HP를 증가시킨 후 / 슬롯 유닛의 유지비 절반(내림)만 / 큼 슬롯 유닛의 유지비를 유소울 / 로 영구히 교체한다.
- 능력_규칙설명: ▶ 슬롯 유닛이 좀비 종족 유닛일 때만 발동. / ◈ FM 도움말 - 인첸트 유지비 (FAQ "인첸트" 검색). / ① 자신이 장착한 아군 슬롯 맨 위 인첸트만 유지비 지불 (파란색 장착 표시의 인첸트). / ② 인첸트 유지비는 소울코스트시에 지불되므로, 인첸트를 장착한 턴에는 유지비 없음. / ③ 인첸트의 공격/방어시점과 자신의 공격/방어턴이 일치하는 경우에만 유지비 지불.ex) 방어시점 인첸트가 미리 슬롯에 장착된 경우, 자신의 방어턴 소울코스트시에 유지비 지불되며 인첸트 효과 발동.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 슬롯 좀비 종족 유닛의 HP를 증가 | on_enchant | 슬롯 좀비 | ∅ | slot_unit | modify_stats | hp=+유지턴×유지비 | n_turns:1 | high | 인첸트1210(Opus)
  - r2 | 유지비를 유소울로 영구히 교체 | on_enchant | ∅ | ∅ | slot_unit | convert_soul | from=무소울 floor(유지비/2)개;to=유소울 | permanent | high | 인첸트1210(Opus)

### X01217 | 흡혈충동굴 | 인첸트 | 카드 1장
- 효과문: 슬롯 유닛이 흡혈공격기술부여 아 / 이템을 장착한 경우 아군 필드 맨 / 뒤 유닛1과 아군 핸드 유닛 1에게 / 슬롯 유닛이 장착한 아이템을 원 / 본카드로 복사하여 장착시킨다.
- 능력_규칙설명: ◈ FM 도움말 - 인첸트 유지비 (FAQ "인첸트" 검색). / ① 자신이 장착한 아군 슬롯 맨 위 인첸트만 유지비 지불 (파란색 장착 표시의 인첸트). / ② 인첸트 유지비는 소울코스트시에 지불되므로, 인첸트를 장착한 턴에는 유지비 없음. / ③ 인첸트의 공격/방어시점과 자신의 공격/방어턴이 일치하는 경우에만 유지비 지불.ex) 방어시점 인첸트가 미리 슬롯에 장착된 경우, 자신의 방어턴 소울코스트시에 유지비 지불되며 인첸트 효과 발동.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 아군 필드 맨뒤 유닛1과 아군 핸드 유닛 1에게 | on_enchant | 슬롯이 흡혈공격 부여 아이템 장착 | ∅ | last_ally_field_unit | equip_card | item=슬롯 아이템 원본 복사 | while_equipped | high | 인첸트1210(Opus)
  - r2 | 슬롯 유닛이 장착한 아이템을 원본카드로 복사하여 장착 | on_enchant | ∅ | ∅ | ally_hand_unit_one | equip_card | item=슬롯 아이템 원본 복사 | while_equipped | high | 인첸트1210(Opus)

### X01218 | 안개성의풍경 | 인첸트 | 카드 1장
- 효과문: 슬롯 유닛에게 중급 빙결 상태를 / 2턴간 부여하고 슬롯 유닛에게 이 / 미 중급 빙결 상태가 부여되어 있 / 는 경우 슬롯 유닛을 파괴시킨다.
- 능력_규칙설명: ★ 중급 빙결 상태 : AP-3 / DP+3 / HP-3. / ▶ 하급, 중급, 상급 등급이 존재하는 상태에서 상위등급의 상태가 부여되어 있는 상태에서 하위 상태가 부여되는 경우 하위 상태는 효과가 나타나지 않습니다.(예 : 하급/중급빙결이 부여된 유닛에게 중급빙결을 부여하면 중급빙결 효과가 발동하지만, 상급빙결이 부여된 유닛에게 중급빙결을 부여하면 중급빙결 효과가 발동하지 않습니다)
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 중급 빙결 상태를2턴간 부여 | on_enchant | ∅ | ∅ | slot_unit | apply_status | status=중급빙결 | n_turns:2 | high | 인첸트1210(Opus)
  - r2 | 슬롯 유닛을 파괴 | on_enchant | 이미 중급빙결 | ∅ | slot_unit | destroy | ∅ | instant | high | 인첸트1210(Opus)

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
