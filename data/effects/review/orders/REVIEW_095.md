# REVIEW_095 — 효과 38개 재검수 (X06133 ~ X06182, 종류: 마법)

이 작업은 **이미 만들어진 효과 표를 원문과 다시 대조해 틀린 곳을 찾는 일**이다. 새로 분류하는 일이 아니다. 이전 맥락은 없다고 생각하고 아래 순서를 **번호대로** 따른다.

## 순서
1. **`data/effects/review/REVIEW_RULES.md`를 끝까지 읽는다.** 판정 기준·오류 유형·출력 형식이 거기 있다. (읽지 않고 시작하면 결과를 쓸 수 없다.)
2. **`data/effects/orders/LITE_RULES.md`를 끝까지 읽는다.** 허용 값(trigger/target/operation/duration)과 확정 규칙이 거기 있다.
3. 이 파일 아래의 ID 블록을 **위에서부터 하나씩** 읽는다. 블록마다 REVIEW_RULES 3장의 순서(원문 조각 나누기 → 조각마다 대응 줄 찾기 → 줄 점검 → 판정)를 **실제로 수행**한다. 코드·키워드 검색으로 자동 판정하지 않는다.
4. ID마다 판정 한 줄을 `data/effects/review/results/REVIEW_095_verdict.csv`에 쓴다 (OK / FIX / ASK).
5. FIX인 ID는 **그 ID의 줄 전체를 고친 버전**으로 `data/effects/review/results/REVIEW_095_fixrows.csv`에 쓴다 (12열 표준 형식, REVIEW_RULES 6장).
6. 제출 전에 REVIEW_RULES 8장의 자체 점검을 한다.
7. `data/effects/PROGRESS.md` 맨 아래에 한 줄 추가하고, 작업 브랜치 `chatgpt-workspace`에만 저장한다(`main`은 읽기 전용). 그다음 **멈추고** 보고한다. 다음 주문서는 사용자가 지시할 때만 시작한다.

- 결과 파일 1: `data/effects/review/results/REVIEW_095_verdict.csv`
- 결과 파일 2: `data/effects/review/results/REVIEW_095_fixrows.csv` (FIX가 하나도 없으면 헤더만 있는 파일)
- 보고 형식(한 줄): `REVIEW_095 완료. ID 38/38, OK a / FIX b / ASK c, 불확실: X0….`
- 이 파일에 있는 ID만 다룬다. 다른 ID·다른 파일의 내용을 가져와 섞지 않는다.

## 줄 표기법
현재 줄은 `r번호 | source_span | trigger | condition | cost | target | operation | value | duration | confidence | note` 순서다. `∅`는 빈칸이다. 원문의 `/`는 카드 위 줄바꿈 자리이므로 문장을 이어서 읽는다.

---

### X06133 | 적진수색 | 마법 | 카드 1장
- 효과문: 아군 핸드 카드1의 레벨과 동일한 / 슬롯에 위치한 적 필드 유닛1에게 / 아군 필드 레인저 소속 유닛 1의 / AP만큼 방체 단계별 데미지. / ※ 발동후 아군 소각장에 위치한 / "퀵드로우" 또는 "추격자의무장" / 1의 레벨을 1 감소시켜 아군 덱 / 맨 위로 이동시킨다.
- 능력_규칙설명: ▶ 일반 지형카드의 레벨은 1로 체크합니다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 적 필드 유닛1에게 / 아군 필드 레인저 소속 유닛 1의 / AP만큼 방체 단계별 | activated | 아군 핸드 카드1 레벨=적 필드 유닛1所在 슬롯 번호 | ∅ | enemy_field_unit_1 | deal_damage | 방체 단계별 데미지=아군 필드 레인저 소속 유닛1 AP | instant | medium | 슬롯 레벨 비교
  - r2 | 발동후 아군 소각장에 위치한 / "퀵드로우" 또는 "추격자의무장" / 1의 레벨을 1 감소시켜 아군 | activated | 발동후 | ∅ | ally_discard_pile | modify_level | 퀵드로우 또는 추격자의무장 레벨-1 | instant | high | ∅
  - r3 | 1의 레벨을 1 감소시켜 아군 덱 / 맨 위로 | activated | 발동후 | ∅ | ally_discard_pile | move_card | 레벨 감소한 카드→아군 덱 맨 위 | instant | high | ∅

### X06134 | 전리품분배 | 마법 | 카드 1장
- 효과문: 아군 필드 유닛이 모두 머시너리 / 소속이면 아군 핸드필드 유닛 전 / 체의 ▼기호를 영구히 제거하고, / 아군 필드 아이템을 장착하지 않 / 은 머시너리 소속 유닛 1, 2에게 / "님블레이피어" 장착하고 아군 핸 / 드 아이템 1, 2의 AP/HP 수치를 / 영구히 1 증가시킨다.
- 능력_규칙설명: ▶ 아군 핸드 또는 필드에 머시너리 소속 유닛 1 이상 필요. / ★ 님블레이피어 : +5 / 0 / +1, -5%
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 아군 핸드필드 유닛 전 / 체의 ▼ | activated | 아군 필드 유닛이 모두 머시너리 소속 | ∅ | all_allies | remove_symbol | ▼ | permanent | high | ∅
  - r2 | 아군 필드 유닛이 모두 머시너리 / 소속이면 아군 핸드필드 | activated | 아군 필드 유닛이 모두 머시너리 소속 | ∅ | ally_field_unit_1 | equip_card | 님블레이피어 | while_equipped | high | ∅
  - r3 | 아군 핸 | activated | 아군 필드 유닛이 모두 머시너리 소속 | ∅ | ally_field_unit_2 | equip_card | 님블레이피어 | while_equipped | high | ∅
  - r4 | 장착하고 아군 핸 / 드 아이템 1, 2의 AP/HP 수치를 / 영구히 1 | activated | 아군 필드 유닛이 모두 머시너리 소속 | ∅ | ally_hand_card_one | modify_stats | AP+1, HP+1 | permanent | medium | ∅
  - r5 | 1 증가시킨다 | activated | 아군 필드 유닛이 모두 머시너리 소속 | ∅ | ally_hand_card_one | modify_stats | AP+1, HP+1 | permanent | medium | ∅
  - r6 | 님블레이피어 : +5 / 0 / +1, -5% | activated | ∅ | ∅ | equipped_unit | modify_stats | AP+5, DP=0, HP+1; -5% | while_equipped | medium | 아이템 수치

### X06135 | 황야의포효 | 마법 | 카드 1장
- 효과문: 아군 핸드/필드 유닛이 모두 비스 / 트 종족이면 아군 필드 비스트 종 / 족 유닛 1,2에게 레벨에 따른 아이 / 템을 장착시킨다. / ※ 발동후 아군 소각장의 "괴수협 / 공" 또는 "괴수포효" 1 제거 후 / 아군 핸드 2레벨 이상 비스트 종 / 족 유닛1을 "포가튼"으로 교체.
- 능력_규칙설명: ▶ 아이템 장착 조건 :.1~3레벨-사자의가죽 : =6 / -1 / =4.4~6레벨-미라쥐젬 : +1 / +1 / +1 +10%
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 아군 필드 비스트 종 / 족 유닛 1,2에게 레벨에 따른 | activated | 아군 핸드/필드 유닛이 모두 비스트 종족 | ∅ | ally_field_unit_1 | equip_card | 레벨1~3 사자의가죽; 레벨4~6 미라쥐젬 | while_equipped | medium | 레벨별 분기
  - r2 | 족 유닛1을 | activated | 아군 핸드/필드 유닛이 모두 비스트 종족 | ∅ | ally_field_unit_2 | equip_card | 레벨1~3 사자의가죽; 레벨4~6 미라쥐젬 | while_equipped | medium | ∅
  - r3 | 장착시킨다. / ※ 발동후 아군 소각장의 "괴수협 / 공" 또는 "괴수포효" 1 제거 후 / 아군 | activated | 발동후 | ∅ | ally_discard_pile | destroy | 괴수협공 또는 괴수포효 1 | instant | medium | ∅
  - r4 | 후 / 아군 핸드 2레벨 이상 비스트 종 / 족 유닛1을 "포가튼"으로 교체 | activated | 발동후; 아군 핸드 비스트 종족 유닛 레벨≥2 | ∅ | ally_hand_unit_one | transform_card | 포가튼 | instant | high | ∅
  - r5 | 사자의가죽 : =6 / -1 / =4 | activated | 아군 핸드/필드 유닛이 모두 비스트 종족; 대상 레벨1~3 | ∅ | equipped_unit | modify_stats | ap=6, dp=-1, hp=4 | while_equipped | medium | 아이템 수치
  - r6 | 미라쥐젬 : +1 / +1 / +1 +10% | activated | 아군 핸드/필드 유닛이 모두 비스트 종족; 대상 레벨4~6 | ∅ | equipped_unit | modify_stats | AP+1, DP+1, HP+1; +10% | while_equipped | medium | 아이템 수치

### X06136 | 천상의저주 | 마법 | 카드 1장
- 효과문: 덱포인트 60 이상인 적 필드 유닛 / 1,2의 기술을 일반공격으로 변경 / 하고, 아군 필드에 덱포인트 60 / 이상 유닛이 없으면 적 필드의 덱 / 포인트 60이상 유닛의 ▲,* 기호 / 를 모두 제거하고 AP/DP/HP 수 / 치를 절반(내림)으로 변경한다.
- 능력_규칙설명: 마일리지상점이동 / ▶ 덱포인트는 카드상세보기 및 카드상점에서 확인이 가능하며, 패치로 인해 변경될 수 있습니다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 덱포인트 60 이상인 적 필드 유닛 / 1,2의 기술을 일반공격으로 변경 / 하고 | activated | 대상 덱포인트≥60 | ∅ | enemy_field_unit_1 | replace_skill | 모든 기술→일반공격 | instant | medium | ∅
  - r2 | 기술을 일반공격으로 변경 / 하고, 아군 필드에 덱포인트 60 / 이상 유닛이 없으면 적 | activated | 아군 필드 덱포인트 60 이상 유닛 없음; 적 대상 덱포인트≥60 | ∅ | all_enemies | remove_symbol | ▲, * | instant | medium | ∅
  - r3 | 적 필드의 | activated | 아군 필드 덱포인트 60 이상 유닛 없음; 적 대상 덱포인트≥60 | ∅ | all_enemies | modify_stats | AP/DP/HP 각 절반 내림 | instant | medium | ∅

### X06137 | 지테사의결정 | 마법 | 카드 1장
- 효과문: 적 필드 마법 1의 이름수 절반(내 / 림)만큼 아군 백필드 "망각의숲" / 지형 카드를 "묘지" 카드로 교체 / 한 후, 적 필드 마법 1을 "라이프 / 드레인"으로 교체한다.
- 능력_규칙설명: ▶ 아군 백필드에 망각의숲 지형이 부족하면 발동하지 않음. / ★ 라이프드레인 : 적군1 HP-2, 아군1 HP+2.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 림)만큼 아군 백필드 "망각의숲" / 지형 카드를 "묘지" 카드로 교체 | activated | 아군 백필드 망각의숲 지형 충분 | ∅ | ally_backfield_terrain | transform_card | 묘지; 교체 수=적 필드 마법1 이름 수÷2 내림 | instant | medium | 수량 산식
  - r2 | 카드로 교체 / 한 후, 적 필드 | activated | 아군 백필드 망각의숲 지형 충분 | ∅ | slot_card | transform_card | 라이프드레인 | instant | high | ∅

### X06138 | 뒤따르는메이 | 마법 | 카드 1장
- 효과문: 아군 핸드 카드 1을 "더블파이어" / 카드로 교체한 후 아군 필드 다음 / 위치에 "더블파이어" 1을 소환. / ※ 발동시, 아군 핸드 카드 1이 / "헬크로스"이면 "불꽃의자매", " / 드래곤브레스"면 "프라티누스"로 / 교체한 후 아군 필드 다음 위치에 / "더블파이어" 마법 1을 소환.
- 능력_규칙설명: ★ 더블파이어 : 적 1, 2 HP-3. / ★ 불꽃의자매 : ●●●●●○○○, 헬크로스 8+C3 / 1-C1 / 7+C2. / ★ 프라티누스 : ●●●○○○○, 블러드밤 7+C3 / 3-C3 / 9
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 아군 핸드 카드 1을 "더블파이어" / 카드로 교체한 후 아군 필드 | activated | 아군 핸드 카드1이 헬크로스/드래곤브레스 이외 | ∅ | ally_hand_card_one | transform_card | 더블파이어 | instant | medium | ∅
  - r2 | 카드로 교체한 후 아군 필드 다음 / 위치에 "더블파이어" 1을 소환. / ※ 발동시, 아군 | activated | 아군 핸드 카드1이 헬크로스/드래곤브레스 이외 | ∅ | next_ally_field_unit | create_card | 더블파이어 1 | instant | high | 다음 위치
  - r3 | 아군 핸드 카드 1을 | activated | 아군 핸드 카드1이 헬크로스 | ∅ | ally_hand_card_one | transform_card | 불꽃의자매 | instant | high | ∅
  - r4 | 1을 소환 | activated | 아군 핸드 카드1이 드래곤브레스 | ∅ | ally_hand_card_one | transform_card | 프라티누스 | instant | high | ∅
  - r5 | 1을 "더블파이어" / 카드로 교체한 후 아군 필드 다음 / 위치에 "더블파이어" 1을 소환 | activated | 아군 핸드 카드1이 헬크로스 또는 드래곤브레스 | ∅ | next_ally_field_unit | create_card | 더블파이어 마법1 | instant | high | 다음 위치

### X06139 | 티니아의결심 | 마법 | 카드 1장
- 효과문: 아군 백필드 "바닷속풍경"을 2장 / 파괴한 후 아군 백필드 맨 뒤에 / "여신의설산" 1을 생성하고 아군 / 필드 3레벨이상 유닛 1을 "티니아 / N" 유닛으로 교체한다. / ※ 발동시, 교체되는 유닛이 이미 / "티니아" 또는 "케이티"이면 유닛 / 교체 대신 "해룡의구슬" 장착.
- 능력_규칙설명: ★ 티니아N : ●●●○○○○, 7+3C1 / ▲0+2C1 / 9. / ★ 해룡의구슬 : ●●●○○○, +3 / +2 / +2
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 아군 백필드 "바닷속풍경"을 2장 / 파괴한 후 아군 백필드 맨 뒤에 / "여신의설산 | activated | ∅ | ∅ | ally_backfield_terrain | destroy | 바닷속풍경 2 | instant | high | ∅
  - r2 | 아군 / 필드 | activated | ∅ | ∅ | ally_backfield_terrain | create_card | 여신의설산 1 | instant | high | ∅
  - r3 | 1을 생성하고 아군 / 필드 | activated | 아군 필드 유닛 레벨≥3 | ∅ | ally_field_unit_1 | transform_card | 티니아N | instant | high | ∅
  - r4 | 유닛이 이미 / "티니아" 또는 | activated | 교체 대상이 이미 티니아 또는 케이티 | ∅ | ally_field_unit_1 | equip_card | 해룡의구슬 | while_equipped | high | ∅
  - r5 | 0+2C1 / 9. / ★ 해룡의구슬 : ●●●○○○, +3 / +2 / +2 | activated | 교체 대상이 이미 티니아 또는 케이티 | ∅ | equipped_unit | modify_stats | AP+3, DP+2, HP+2 | while_equipped | medium | 아이템 수치

### X06140 | 낯익은방문자 | 마법 | 카드 1장
- 효과문: 아군 백필드 지형이 모두 숲속성 / 일 때 아군 백필드 지형 수보다 / HP가 높은 적 필드 유닛 1, 2를 / "그린맨으로 교체한다. / ※ 실패시, 아군 핸드 지형1의 생 / 성 무소울을 영구히 1 증가시킨다
- 능력_규칙설명: ★ 그린맨 : ●, 2+C2 / 0-C2 / 3
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | HP가 높은 적 필드 유닛 1, 2를 / "그린맨으로 | activated | 아군 백필드 지형이 모두 숲속성; 적 유닛 HP>아군 백필드 지형 수 | ∅ | enemy_field_unit_1 | transform_card | 그린맨 | instant | medium | 대상 각각
  - r2 | 아군 핸드 지형1의 생성 무소울을 영구히 1 증가 | activated | 실패시 | ∅ | ally_hand_card_one | other | 생성 무소울+1 | permanent | low | 지형 생성 무소울 변경 operation 없음

### X06141 | 절규의외침 | 마법 | 카드 1장
- 효과문: 아군 핸드에 위치한 금속속성 아 / 이템 1을 "뫼비우스의띠"로 교체 / 한 후 아군 소각장에 위치한 금속 / 속성 유닛 1을 아군 필드 맨 뒤에 / 행동가능으로 이동시킨다.
- 능력_규칙설명: ★ 뫼비우스의띠 : ●●○○○, +1 / +2 / +1 HC+2
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 아군 핸드에 위치한 금속속성 | activated | ∅ | ∅ | ally_hand_card_one | transform_card | 뫼비우스의띠 | instant | high | ∅
  - r2 | 속성 유닛 1을 아군 필드 맨 뒤에 / 행동가능으로 | activated | ∅ | ∅ | last_ally_field_unit | move_card | 금속속성 유닛1→아군 필드 맨 뒤; 행동가능 | instant | high | 맨 뒤
  - r3 | ★ 뫼비우스의띠 : ●●○○○, +1 / +2 / +1 HC+2 | activated | 아군 핸드 금속속성 아이템1을 뫼비우스의띠로 교체 | ∅ | equipped_unit | modify_stats | AP+1, DP+2, HP+1 | while_equipped | medium | 아이템 수치
  - r4 | HC+2 | activated | 아군 핸드 금속속성 아이템1을 뫼비우스의띠로 교체 | ∅ | equipped_unit | modify_coin | hp_coin=+2 | while_equipped | medium | 아이템 HP코인

### X06142 | 기간틱크래쉬 | 마법 | 카드 1장
- 효과문: 아군 백필드 "대협곡"을 최대 2개 / 까지 파괴한 후 파괴된 지형수만 / 큼의 적 필드 유닛을 소멸시키고 / 아군 소각장에 위치한 "데미라"1 / 을 아군 필드 맨 뒤에 행동가능으 / 로 이동시킨다.
- 능력_규칙설명: ▶ 아군 백필드의 대협곡이 파괴되지 않으면 테미란은 소환되지 않음. / ★ 테미란 : ●●●○○○○, 대지의역사/기선제압 7+3C1 / 1 / 7+2C1 / ★ 테미란C : ●●●○○○○, 대지의타락 6+2C2 / 1+2C1 / 8+C1
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 아군 백필드 "대협곡"을 최대 2개 | activated | ∅ | ∅ | ally_backfield_terrain | destroy | 대협곡 최대2 | instant | high | ∅
  - r2 | 파괴한 후 파괴된 지형수만 / 큼의 적 필드 유닛을 | activated | 대협곡 파괴 수≥1 | ∅ | all_enemies | destroy | 적 필드 유닛 수=파괴된 대협곡 수 | instant | medium | 동적 대상 수
  - r3 | 데미라"1 / 을 아군 필드 맨 | activated | 대협곡 파괴 수≥1 | ∅ | last_ally_field_unit | move_card | 데미라1→아군 필드 맨 뒤; 행동가능 | instant | high | 맨 뒤

### X06143 | 합심기도 | 마법 | 카드 1장
- 효과문: 적필드 특수기술 보유유닛 1,2,3 / 의 모든 기호를 제거하고 AP-2, / DP-1, HP-2 후 해당 유닛에게 / 솔생성 기술 부여한다.
- 능력_규칙설명: ★ 솔생성 : AP1 이상으로 공격시 자신의 속성 소울 1개를 다음턴에 추가한다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 적필드 특수기술 보유유닛 1 | activated | ∅ | ∅ | enemy_field_unit_1 | remove_symbol | 모든 기호 | instant | high | ∅
  - r2 | 2,3 / 의 모든 기호를 제거하고 | activated | ∅ | ∅ | enemy_field_unit_2 | remove_symbol | 모든 기호 | instant | high | ∅
  - r3 | 3 / 의 모든 기호를 제거하고 | activated | ∅ | ∅ | enemy_field_unit_3 | remove_symbol | 모든 기호 | instant | high | ∅
  - r4 | 모든 기호를 제거하고 AP-2, / DP-1, HP-2 | activated | ∅ | ∅ | enemy_field_unit_1 | modify_stats | AP-2, DP-1, HP-2 | n_turns:1 | high | ∅
  - r5 | 2 후 | activated | ∅ | ∅ | enemy_field_unit_2 | modify_stats | AP-2, DP-1, HP-2 | n_turns:1 | high | ∅
  - r6 | 2 후 해당 | activated | ∅ | ∅ | enemy_field_unit_3 | modify_stats | AP-2, DP-1, HP-2 | n_turns:1 | high | ∅
  - r7 | 해당 유닛에게 솔생성 기술 부여 | activated | 특수기술 보유 유닛1,2,3 | ∅ | all_enemies | grant_skill | 솔생성 | n_turns:1 | medium | ∅

### X06144 | 클린업 | 마법 | 카드 1장
- 효과문: 매료공격,기술간파,환상봉인,환상 / 제어,순환공격,석화공격 기술을 / 보유한 적 필드 유닛 전체에게 중 / 급망각상태를 2턴간 부여한 후 상 / 태 부여 수 절반(올림)만큼 해당 / 유닛의 AP/DP/HP를 감소시킨다.
- 능력_규칙설명: ★ 중급망각상태 : 일반공격 기술 부여, -코인 1증가, 나머지 코인 1감소
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 적 필드 유닛 전체에게 중 / 급망각상태를 2턴간 부여한 후 상 / 태 부여 | activated | 대상 기술=매료공격, 기술간파, 환상봉인, 환상제어, 순환공격, 석화공격 | ∅ | all_enemies | apply_status | 중급망각 | n_turns:2 | medium | 기술 목록
  - r2 | 후 상 / 태 부여 수 절반(올림)만큼 해당 / 유닛의 AP/DP | activated | 앞선 상태 대상 유닛 | ∅ | all_enemies | modify_stats | AP/DP/HP 감소량=중급망각 부여 수÷2 올림 | n_turns:1 | medium | 대상 수 산식

### X06146 | 브레스파이어 | 마법 | 카드 1장
- 효과문: 아군 백필드 생성 유소울이 모두 / 불휴소울이면, 적보유 LP의 1/3 / (내림)만큼 적 백필드 지형을 최 / 대 2장까지 파괴한다. / ※ 실패시 아군 핸드 빈 공간에 / "용암동굴입구" 1을 생성한다.
- 능력_규칙설명: ▶ 아군 백필드 생성 유소울이 모두 불이 아니면 발동하지 않음.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 적 백필드 지형을 최대 2장까지 파괴 | activated | 아군 백필드 생성 유소울이 모두 불휴소울 | ∅ | enemy_backfield_terrain | destroy | 파괴 수=floor(적 보유 LP/3); 최대2 | instant | medium | LP 산식
  - r2 | 아군 백필드 생성 유소울이 | activated | 실패시; 아군 백필드 생성 유소울이 모두 불휴소울 아님 | ∅ | ally_hand_card_one | create_card | 용암동굴입구 1 | instant | high | ∅

### X06148 | 웜의습격 | 마법 | 카드 1장
- 효과문: 아군 소각장에 위치한 "웜의분노" / 를 1장 삭제하고, 적 필드 유닛 1 / ,2,3에게 각각 HP 4 데미지. / ※ 발동후 아군 필드 그린웜성장 / 상태가 없는 최저레벨 웜종족 유 / 닛 1에게 그린웜성장 상태를 3턴 / 간 부여한다.
- 능력_규칙설명: ★ 그린웜성장 상태 : 상태 턴수만큼(최대3) AP/HP 증가. 상태해제시 해당 유닛을 포레스트웜으로 교체한다. / ★ 포레스트웜 : ●●●●○○○, 재생능력 7+C2 / 1 / 7+C2.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 아군 소각장에 위치한 "웜의분노" / 를 1장 | activated | ∅ | ∅ | ally_discard_pile | destroy | 웜의분노 1 | instant | high | ∅
  - r2 | 적 필드 유닛 1 / ,2,3에게 각각 HP 4 데미지 | activated | ∅ | ∅ | enemy_field_unit_1 | deal_damage | HP 4 | instant | high | ∅
  - r3 | 필드 그린웜성장 | activated | ∅ | ∅ | enemy_field_unit_2 | deal_damage | HP 4 | instant | high | ∅
  - r4 | 필드 그린웜성장 / 상태가 | activated | ∅ | ∅ | enemy_field_unit_3 | deal_damage | HP 4 | instant | high | ∅
  - r5 | 아군 필드 그린웜성장 / 상태가 없는 최저레벨 웜종족 유 / 닛 1에게 그린웜성장 상태를 | activated | 그린웜성장 상태가 없는 웜 종족 유닛 중 최저레벨 | ∅ | ally_field_unit_1 | apply_status | 그린웜성장 | n_turns:3 | medium | 최저 레벨 선택

### X06149 | 패퇴 | 마법 | 카드 1장
- 효과문: 적 소각장에 위치한 아이템을 턴 / 의 십의자리수+1 만큼 아군 핸드 / 빈공간에 NCS소울로 이동시킨다. / ※ 적 소각장에 아이템이 없는 경 / 우 적 소각장에 영구 3레벨인 "코 / 끼리전투탑" 을 턴의 십의 자리수 / +1만큼 생성한다.
- 능력_규칙설명: ★ 코끼리전투탑 : 돌진공격, =7 / =1 / =8
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 위치한 아이템을 턴 / 의 십의자리수+1 만큼 아군 핸드 / 빈공간에 NCS소울로 | activated | 적 소각장 아이템 존재 | ∅ | ally_hand_all | move_card | 적 소각장 아이템 수=턴 십의자리수+1; NCS소울 | instant | medium | 동적 수량
  - r2 | 이동시킨다. / ※ 적 소각장에 아이템이 없는 경 / 우 적 소각장에 영구 | activated | 적 소각장에 아이템이 없음 | ∅ | enemy_discard_pile | create_card | 코끼리전투탑; 레벨3; 영구 | instant | high | ∅

### X06150 | 거인의발구름 | 마법 | 카드 1장
- 효과문: 아군 필드에 자이언트 종족 유닛 / 존재시, 적 필드 최고레벨 유닛1 / 을 적 필드 맨 앞으로 이동시킨후 / 이동한 유닛의 레벨 절반(올림)만 / 큼 아군 다음턴 생성 대지소울을 / 증가시킨다.
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 적 필드 최고레벨 유닛1을 적 필드 맨 앞으로 이동 | activated | 아군 필드 자이언트 종족 유닛 존재 | ∅ | enemy_field_unit_1 | move_card | 적 필드 맨 앞 | instant | high | ∅
  - r2 | 올림)만 / 큼 아군 다음턴 생성 | activated | 아군 필드 자이언트 종족 유닛 존재 | ∅ | own_player | generate_soul | 다음턴 대지소울 증가량=이동 유닛 레벨÷2 올림 | instant | medium | 레벨 산식

### X06151 | 축복의성가 | 마법 | 카드 1장
- 효과문: 아군 핸드/필드 유닛이 모두 마르 / 힐라 소속이면 적 필드 유닛 전체 / 자신의 이름 수 - 레벨 수치만큼 / 각각 방체 단계별 데미지를 주고 / 이름 수와 레벨이 같은 유닛 전체 / 을 적 핸드 빈공간에 이동시킨다.
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 마르 / 힐라 소속이면 적 필드 유닛 | activated | 아군 핸드/필드 유닛이 모두 마르힐라 소속 | ∅ | all_enemies | deal_damage | 각 방체 단계별 데미지=각 대상 이름 수-레벨 | instant | medium | 대상별 이름수-레벨
  - r2 | 단계별 데미지를 주고 / 이름 수와 레벨이 같은 유닛 전체 / 을 적 핸드 | activated | 아군 핸드/필드 유닛이 모두 마르힐라 소속 | ∅ | enemy_hand_card_one | move_card | 이름 수=레벨인 적 필드 유닛 전체→적 핸드 빈공간 | instant | medium | 대상 전체 이동

### X06152 | 송편대접 | 마법 | 카드 1장
- 효과문: 적 필드 "송편" 아이템 장착 유닛 / 1을 파괴하고, 아군 적군 필드 맨 / 뒤에 위치한 아이템 미장착 유닛1 / 에게 각각 "송편" 아이템을 장착. / ※ 발동후 아군 핸드 빈공간이 3 / 이상이면 아군 덱위에 "송편대접" / 1 재생성. 유닛 파괴시엔 레벨+1
- 능력_규칙설명: 마일리지상점이동 / ★ 송편 : ●, 0 / 0 / +1
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 적 필드 "송편" 아이템 장착 유닛 / 1을 파괴하고, 아군 적군 필드 맨 | activated | ∅ | ∅ | enemy_field_unit_1 | destroy | 송편 아이템 장착 유닛1 | instant | high | ∅
  - r2 | 유닛 파괴시엔 | activated | ∅ | ∅ | last_ally_field_unit | equip_card | 송편 | while_equipped | high | ∅
  - r3 | 유닛 파괴시엔 레벨 | activated | ∅ | ∅ | last_enemy_field_unit | equip_card | 송편 | while_equipped | high | ∅
  - r4 | 아군 적군 필드 맨 | activated | 발동후 아군 핸드 빈공간≥3 | ∅ | game | create_card | 송편대접 1 | instant | high | 덱 맨 위
  - r5 | 아군 덱위에 "송편대접" / 1 재생성. 유닛 파괴시엔 레벨+1 | activated | 발동후 유닛 파괴시 | ∅ | game | modify_level | 송편대접 레벨+1 | instant | medium | 재생성 레벨 분기

### X06154 | 아시타의최후 | 마법 | 카드 1장
- 효과문: 아군 핸드/필드 유닛이 모두 네크 / 로멘서 소속이면 적 소각장 유닛1 / 을 아군 필드 맨뒤에 이동시킨후, / 이동 유닛의 유지비 절반(내림)만 / 큼 다음턴 아군 생성 무소울 증가 / 이동 유닛의 유소울 절반(내림)만 / 큼 다음턴 적 생성 무소울 증가.
- 능력_규칙설명: ▶ 아군 필드 유닛 1이상 필요 / ▶ 적 소각장 유닛 이동할 때 암흑속성의 네크로멘서 소속으로 영구 변경
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 소속이면 적 소각장 유닛1 / 을 아군 필드 맨뒤에 이동시킨후, / 이동 | activated | 아군 핸드/필드 유닛이 모두 네크로멘서 소속 | ∅ | last_ally_field_unit | move_card | 적 소각장 유닛1→아군 필드 맨 뒤; 암흑속성 네크로멘서 소속으로 영구 변경 | instant | medium | 移动 and affiliation
  - r2 | 유지비 절반(내림)만 / 큼 다음턴 아군 생성 무소울 증가 | activated | 아군 핸드/필드 유닛이 모두 네크로멘서 소속 | ∅ | own_player | generate_soul | 다음턴 생성 무소울 증가량=이동 유닛 유지비÷2 내림 | instant | medium | 유지비 산식
  - r3 | 유소울 절반(내림)만 / 큼 다음턴 적 생성 무소울 증가 | activated | 아군 핸드/필드 유닛이 모두 네크로멘서 소속 | ∅ | opponent | generate_soul | 다음턴 생성 무소울 증가량=이동 유닛 유소울÷2 내림 | instant | medium | 유소울 산식

### X06155 | 난폭한비행 | 마법 | 카드 1장
- 효과문: 아군 핸드/필드 유닛이 모두 드래 / 곤 종족 유닛이고 아군 필드에 난 / 폭한비행 마법이 존재하지 않으면 / 적 필드 유닛 1에게 HP 8 데미지 / 를 주고, 적이 파괴되면 남은 데 / 미지를 적 필드 유닛 2에게 준다.
- 능력_규칙설명: ▶ 발동시 아군 필드에 이 마법을 제외한 마법 중 난폭한비행이 없는 경우에 효과 발동
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 적 필드 유닛1에게 HP 8 데미지 | activated | 아군 핸드/필드 유닛 모두 드래곤 종족; 아군 필드에 난폭한비행 마법 없음 | ∅ | enemy_field_unit_1 | deal_damage | HP 8 | instant | high | ∅
  - r2 | 파괴되면 남은 데 / 미지를 적 필드 | activated | 적 필드 유닛1 파괴됨 | ∅ | enemy_field_unit_2 | deal_damage | HP 데미지=8-유닛1에게 실제 준 데미지 | instant | medium | 잔여 피해 산식

### X06156 | 걱정 | 마법 | 카드 1장
- 효과문: 아군 핸드/필드/소각장의 "인어 / 의연주" 카드 수 +2만큼(최대 4) / 의 유지턴을 가진 중급강화상태 / 를 아군 필드 머메이드 종족 유닛 / 1,2,3에게 부여한 후, 아군 소각장 / 에 위치한 "인어의연주" 1을 아군 / 덱 맨 위로 이동시킨다.
- 능력_규칙설명: ★ 중급강화 상태 : AP/HP+2 DP+1. / ※ 아군 핸드, 필드 , 소각장에 인어의연주가 없으면 중급강화상태를 부여하지 않음
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 유지턴을 가진 중급강화상태 / 를 아군 필드 머메이드 종족 | activated | 유지턴=아군 핸드/필드/소각장 인어의연주 카드 수+2; 최대4; 인어의연주 1장 이상 | ∅ | ally_field_unit_1 | apply_status | 중급강화 | n_turns:1 | medium | 실제 유지턴=인어의연주 카드 수+2; 최대4
  - r2 | 아군 / 덱 | activated | 동일 조건 | ∅ | ally_field_unit_2 | apply_status | 중급강화 | n_turns:1 | medium | 실제 유지턴=인어의연주 카드 수+2; 최대4
  - r3 | 아군 / 덱 맨 | activated | 동일 조건 | ∅ | ally_field_unit_3 | apply_status | 중급강화 | n_turns:1 | medium | 실제 유지턴=인어의연주 카드 수+2; 최대4
  - r4 | 부여한 후, 아군 소각장 / 에 위치한 "인어의연주" 1을 아군 / 덱 맨 위로 | activated | 인어의연주 1장 이상 | ∅ | ally_discard_pile | move_card | 인어의연주 1→아군 덱 맨 위 | instant | high | ∅

### X06157 | 궁술연습장 | 마법 | 카드 1장
- 효과문: 아군 필드 유닛이 모두 레인저 소 / 속이면 아군 필드 레인저 소속 유 / 닛 1과 적 필드 최고 HP 보유 유 / 닛 1을 함께 소멸시키고, 소멸된 / 유닛의 레벨 차이(절대값)가 2이 / 하면 아군 핸드 빈공간 1에 "가을 / 의물든숲" 지형 1을 생성한다.
- 능력_규칙설명: ▶ 아군 필드 유닛 1이상 필요
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 속이면 아군 필드 레인저 소속 유 / 닛 1과 적 필드 최고 HP | activated | 아군 필드 유닛이 모두 레인저 소속 | ∅ | other | destroy | 아군 레인저 유닛1 및 적 최고 HP 유닛1 동시 소멸 | instant | medium | 양 진영 동시 대상
  - r2 | 2이 / 하면 아군 핸드 | activated | 소멸된 두 유닛의 레벨 차이 절대값=2 | ∅ | ally_hand_card_one | create_card | 가을의물든숲 1 | instant | high | ∅

### X06158 | 자동화분 | 마법 | 카드 1장
- 효과문: 아군 필드유닛 모두 크리처종족이 / 면 유지비 보유한 아군 필드 유닛 / 1,2에게 2차강화능력 영구 부여. / ※ 발동후 아군 핸드에 "디페퍼스 / 족쇄" 없으면 소각장 "디페퍼스족 / 쇄"1을 아군 핸드 빈공간에 이동 / 시키고, 있으면 해당 아이템1의 / AP/HP 수치 영구+3, 기술 제거.
- 능력_규칙설명: ▶ 2차강화능력 : 소울코스트시 해당 유닛의 속성 유소울 1과 무소울1 생성. / ★ 디페퍼스족쇄 : 일격필살 +1 / 0 / +3 / ▶ 아군 필드에 크리처 종족이 없어도 디페퍼스관련 효과는 발동함
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 유지비 보유한 아군 필드 유닛 / 1,2에게 2차강화능력 영구 부여. / ※ 발동후 아군 | activated | 아군 필드 유닛이 모두 크리처 종족; 유지비 보유 유닛1,2 | ∅ | ally_field_unit_1 | grant_skill | 2차강화능력 | permanent | medium | ∅
  - r2 | 영구+ | activated | 아군 필드 유닛이 모두 크리처 종족; 유지비 보유 유닛1,2 | ∅ | ally_field_unit_2 | grant_skill | 2차강화능력 | permanent | medium | ∅
  - r3 | 소각장 "디페퍼스족 / 쇄"1을 아군 핸드 빈공간에 이동 | activated | 아군 핸드에 디페퍼스족쇄 없음 | ∅ | ally_discard_pile | move_card | 디페퍼스족쇄1→아군 핸드 빈공간 | instant | high | ∅
  - r4 | AP/HP 수치 영구+3 | activated | 아군 핸드에 디페퍼스족쇄가 이미 존재 | ∅ | ally_hand_card_one | modify_stats | AP+3, HP+3 | permanent | high | ∅
  - r5 | +3, 기술 제거 | activated | 아군 핸드에 디페퍼스족쇄가 이미 존재 | ∅ | ally_hand_card_one | remove_ability | 모든 특수기술 | permanent | medium | ∅

### X06160 | 단장임명 | 마법 | 카드 1장
- 효과문: 아군 핸드/필드 유닛이 모두 가드 / 소속이면 적 핸드 맨 뒤 유닛 1을 / NCS소울 가드소속으로 변경해 아 / 군 핸드 유닛 1과 서로 교체하고 / 아군 핸드로 교체된 유닛의 이름 / 수만큼 아군 필드 가드 소속 유닛 / 1,2의 AP/HP를 각각 증가시킨다. / ※ 실패시 다음턴 아군 빛소울+1
- 능력_규칙설명: ▶ 이동하는 유닛 모두 NCS 소울로 변경되고, 소속 변경은 영구히 변경됨
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 아군 핸드 유닛1과 서로 교체하고 | activated | 아군 핸드/필드 유닛이 모두 가드 소속 | ∅ | ally_hand_card_one | transform_card | 적 핸드 맨 뒤 유닛1→NCS소울·가드 소속; 아군 핸드 유닛1과 교체 | instant | medium | 교체 양쪽 대상
  - r2 | 아군 필드 가드 소속 유닛 / 1,2의 AP/HP를 각각 증가시킨다 | activated | 아군 핸드/필드 유닛이 모두 가드 소속 | ∅ | ally_field_unit_1 | modify_stats | AP/HP 증가량=아군 핸드로 이동한 유닛 이름 수 | n_turns:1 | medium | 이름 수
  - r3 | 2의 AP/HP를 각각 증가시킨다 | activated | 아군 핸드/필드 유닛이 모두 가드 소속 | ∅ | ally_field_unit_2 | modify_stats | AP/HP 증가량=아군 핸드로 이동한 유닛 이름 수 | n_turns:1 | medium | ∅
  - r4 | 다음턴 아군 빛소울+1 | activated | 주효과 실패시 | ∅ | own_player | generate_soul | 다음턴 빛소울+1 | instant | high | ∅
  - r5 | NCS소울 가드소속으로 변경해 | activated | 아군 핸드/필드 유닛이 모두 가드 소속 | ∅ | enemy_hand_card_one | change_affiliation | 가드 | permanent | high | NCS 변경과 별도 소속 변경

### X06161 | 위치더스트 | 마법 | 카드 1장
- 효과문: 아군 핸드 암흑속성 위치 소속 카 / 드 전체의 레벨을 1 감소시킨 후, / 레벨이 감소된 카드 수만큼 적 필 / 드 유닛 1의 AP/HP를 감소.
- 능력_규칙설명: ▶ 레벨은 유소울부터 최소 1레벨까지 감소되며, 영구 감소되지 않습니다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 아군 핸드 암흑속성 위치 소속 카 / 드 전체의 레벨을 1 감소시킨 후 | activated | ∅ | ∅ | ally_hand_all | modify_level | 레벨-1; 유소울부터 감소; 최소1 | instant | medium | 유소울 감소; 비영구
  - r2 | 1의 AP/HP를 감소 | activated | ∅ | ∅ | enemy_field_unit_1 | modify_stats | AP/HP 감소량=레벨 감소된 카드 수 | n_turns:1 | medium | 카드 수

### X06162 | 고블린의광분 | 마법 | 카드 1장
- 효과문: 아군 필드 고블린 종족 유닛1에게 / 광폭화 상태를 2턴간 부여하고, / 적 필드 유닛 중 "술통폭탄"을 장 / 착한 유닛이 있으면 적 핸드 카드 / 1을 소각 후 광폭화 상태 부여 대 / 상 +1. 적 필드 유닛이 장착한 / "술통폭탄"의 기술이 자폭공격이 / 면 광폭화 상태 유지 턴 수 +1.
- 능력_규칙설명: ★ 술통폭탄 : 방어이용 0 / ▲2 / +1. / ★ 광폭화 : 상태가 부여된 유닛은 자신의 kill+2로 AP와 HP가 증가. / ▶ 킬수가 0이어도 +효과를 부여받습니다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 아군 필드 고블린 종족 유닛1에게 / 광폭화 상태를 2턴간 부여하고, / 적 필드 유닛 | activated | ∅ | ∅ | ally_field_unit_1 | apply_status | 광폭화 | n_turns:2 | high | ∅
  - r2 | 있으면 적 핸드 카드 / 1을 소각 | activated | 적 필드에 술통폭탄 장착 유닛 존재 | ∅ | enemy_hand_card_one | destroy | 적 핸드 카드1 | instant | high | ∅
  - r3 | 1을 소각 후 광폭화 상태 부여 대 / 상 +1 | activated | 술통폭탄 장착 유닛 존재 | ∅ | ally_field_unit_1 | apply_status | 광폭화 대상+1 | n_turns:2 | medium | 대상 수
  - r4 | 광폭화 상태 유지턴 수+1 | activated | 술통폭탄 기술이 자폭공격이면 | ∅ | ally_field_unit_1 | modify_enchant_duration | 광폭화 유지턴+1 | instant | medium | ∅

### X06164 | 무리의식 | 마법 | 카드 1장
- 효과문: 아군 핸드 독종족 유닛1,2의 AP / 에 ▲기호를 영구히 부여한다. / ※ 발동후 아군 소각장에 위치한 / "울프트래핑"을 모두 삭제한후 적 / 핸드 마법 1을 아군 필드 다음 위 / 치에 행동가능으로 이동시킨다.
- 능력_규칙설명: ▶ 아군 핸드 독 종족 유닛 1,2의 AP에 고정기호(▼) 또는 하향기호(★)가 있는 경우 기호가 상향기호(▲)로 영구히 변경됩니다. / ▶ 아군 소각장에 울프트래핑이 존재하지 않으면 적 핸드 마법 이동 효과가 발동하지 않습니다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 아군 핸드 독종족 유닛1,2의 AP / 에 ▲기호를 영구히 | activated | ∅ | ∅ | ally_hand_unit_one | set_symbol | AP=▲ | permanent | high | ∅
  - r2 | 아군 핸드 독종족 유닛1,2의 AP / 에 ▲ | activated | ∅ | ∅ | ally_hand_unit_one | set_symbol | AP=▲ | permanent | high | ∅
  - r3 | 아군 소각장에 위치한 / "울프트래핑 | activated | ∅ | ∅ | ally_discard_pile | destroy | 울프트래핑 전체 | instant | high | ∅
  - r4 | 을 모두 삭제한후 적 / 핸드 마법 1을 아군 필드 다음 | activated | 아군 소각장 울프트래핑 존재 | ∅ | next_ally_field_unit | move_card | 적 핸드 마법1→아군 필드 다음 위치; 행동가능 | instant | medium | 다음 위치

### X06165 | 고취의북소리 | 마법 | 카드 1장
- 효과문: 아군 핸드 칭고르 소속 유닛 1을 / 아군 필드 맨 뒤에 행동불능으로 / 이동시키고 아군 필드 유닛 1,2에 / 게 아군 핸드/필드 칭고르 소속 유 / 닛의 종족 종류수만큼의 유지턴 / 을 가지는 클랜 상태를 부여한다.
- 능력_규칙설명: ▶ 유닛이 이동하지 않더라도 클랜상태는 부여됩니다. / ★ 클랜상태 : 아군 필드, 핸드 유닛 중 자신과 같은 소속 유닛 수에 따라 공방체 증가(자신포함). / * 유닛1 : AP+1. / * 유닛2 : AP+1, HP+1. / * 유닛3 : AP+1, DP+1, HP+1. / * 유닛4 : AP+2, DP+1, HP+1. / * 유닛5 : AP+2, DP+1, HP+2. / * 유닛6 : AP+2, DP+2, HP+2. / * 유닛7 : AP+3, DP+2, HP+2. / * 유닛8 : AP+3, DP+2, HP+3. / * 유닛9 : AP+3, DP+3, HP+3. / * 유닛10 : AP+4, DP+3, HP+3.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 아군 핸드 칭고르 소속 유닛 1을 / 아군 필드 맨 뒤에 행동불능으로 / 이동시키고 | activated | ∅ | ∅ | last_ally_field_unit | move_card | 칭고르 유닛1→아군 필드 맨 뒤; 행동불능 | instant | high | ∅
  - r2 | 아군 필드 맨 뒤에 행동불능으로 / 이동시키고 아군 필드 | activated | 유지턴=아군 핸드/필드 칭고르 유닛 종족 종류 수 | ∅ | ally_field_unit_1 | apply_status | 클랜 | n_turns:1 | medium | 실제 유지턴=아군 핸드/필드 칭고르 유닛의 종족 종류 수
  - r3 | 필드 칭고르 | activated | 유지턴=아군 핸드/필드 칭고르 유닛 종족 종류 수 | ∅ | ally_field_unit_2 | apply_status | 클랜 | n_turns:1 | medium | 실제 유지턴=아군 핸드/필드 칭고르 유닛의 종족 종류 수

### X06167 | 유니콘의축복 | 마법 | 카드 1장
- 효과문: 아군 필드 유니콘 종족 존재시 아 / 군 필드 유닛 1의 ▼,★기호를 모 / 두 영구 제거한후 아군 필드 유닛 / 전체 AP/HP+3, 코인율+20% / ※ 발동시 아군 핸드/필드 유닛이 / 모두 유니콘이면, 아군 필드 유닛 / 전체 AP/HP+4, 아군 핸드 유닛 / 전체 AP/HP+1로 마법효과 변경.
- 능력_규칙설명: ▶ 하향(▼), 고정(★) 기호 제거는 핸드 / 필드 유닛 모두에 적용되고 AP/HP+3, 코인률+20%는 아군 필드 유닛에게만 적용됩니다. / ▶ 아군 핸드 / 필드 유닛이 모두 유니콘일 때에도 하향(▼), 고정(★) 기호가 모두 영구히 제거됩니다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 아군 필드 유닛 1의 ▼,★기호를 모두 영구 제거한후 | activated | 아군 필드 유니콘 종족 유닛 존재 | ∅ | other | remove_symbol | ▼, ★ | permanent | high | ∅
  - r2 | 아군 필드 유닛 전체 AP/HP+3 | activated | 아군 필드 유니콘 종족 유닛 존재; 아군 핸드/필드 유닛이 모두 유니콘이 아님 | ∅ | all_allies | modify_stats | AP+3, HP+3 | n_turns:1 | medium | 필드 대상
  - r3 | AP/HP+4 | activated | 아군 핸드/필드 유닛이 모두 유니콘 | ∅ | all_allies | modify_stats | AP+4, HP+4 | n_turns:1 | medium | 강화 분기
  - r4 | 아군 핸드 유닛 전체 AP/HP+1 | activated | 아군 핸드/필드 유닛이 모두 유니콘 | ∅ | ally_hand_all | modify_stats | AP+1, HP+1 | n_turns:1 | medium | 강화 분기
  - r5 | 코인율+20% | activated | 아군 필드 유니콘 종족 유닛 존재; 아군 핸드/필드 유닛이 모두 유니콘이 아님 | ∅ | all_allies | modify_coin | coin_rate+20% | n_turns:1 | medium | 필드 유닛 대상

### X06168 | 훈민정음창제 | 마법 | 카드 1장
- 효과문: 적 필드 카드 이름수 종류 +1만큼 / 다음턴 아군 생성 무소울을 증가 / 시키고, 발동시 턴의 일의자리가 / 0,1,9면 추가로 적 필드 카드 이 / 름수 종류 -1만큼 적 다음턴 생성 / 무소울을 감소시킨다.
- 능력_규칙설명: 마일리지상점이동 / ex) 적 필드에 평화선언(4글자), 전설의기사(5글자), 패황(2글자)가 존재하는 경우 글자종류 수+1인 4 무소울을 다음턴에 추가로 생성하게 됩니다. 영문자로 된 이름의 경우 2영문자가 모여서 1글자로 처리되니 참고 바랍니다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 종류 +1만큼 / 다음턴 아군 생성 무소울을 증가 | activated | ∅ | ∅ | own_player | generate_soul | 다음턴 생성 무소울 증가량=적 필드 카드 이름 수 종류+1 | instant | medium | 이름 종류 수
  - r2 | 종류 -1만큼 적 다음턴 생성 | activated | 턴 일의자리=0,1,9 | ∅ | opponent | generate_soul | 다음턴 생성 무소울 감소량=적 필드 카드 이름 수 종류-1 | instant | medium | 이름 종류 수

### X06170 | 슬픔 | 마법 | 카드 1장
- 효과문: 적 핸드 마법1을 4레벨, NCS 소 / 울, 만능능력을 가진 "귀족의관" / 으로 교체한 후 교체한 마법의 레 / 벨-1만큼 적 필드 유닛 전체에게 / 각각 HP 데미지를 준다.
- 능력_규칙설명: ★ 귀족의관 : 저주공격, +2 / +2 / +2
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 적 핸드 마법1을 4레벨, NCS 소 / 울, 만능능력을 | activated | ∅ | ∅ | enemy_hand_card_one | transform_card | 귀족의관; 레벨4; NCS소울; 만능능력 | instant | high | ∅
  - r2 | 적 필드 유닛 전체에게 각각 HP 데미지 | activated | ∅ | ∅ | all_enemies | deal_damage | HP 데미지=교체 마법 레벨-1 | instant | medium | 데미지 수치

### X06172 | 지옥불의수호 | 마법 | 카드 1장
- 효과문: 아군 필드 유닛 1에게 화염공격기 / 술을 영구히 부여하고 불의수호자 / 상태를 2턴간 부여한다.
- 능력_규칙설명: ★ 화염공격 : AP 1 이상으로 공격시 상대는 DP-1, HP-1 (DP에 막힐 시 무효). / ★ 불의수호자 상태 : 상태 해제시, 적 필드 유닛 수가 2이하면 "알렉퀸"을, 적 필드 유닛 수가 3이상이면 중급스트렝스 상태가 3턴간 부여된 "파이어히어로" 유닛을 소환한다. / ★ 알렉퀸 : ●●●○○, 화염공격 9-C1 / ▼1-C1 / 5. / ★ 파이어히어로 : ●●●○○, 화염공격 5+C1 / 2-2C1 / 5
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 화염공격기술을 영구히 부여하고 | activated | ∅ | ∅ | ally_field_unit_1 | grant_skill | 화염공격 | permanent | high | ∅
  - r2 | 불의수호자 상태를 2턴간 부여한다 | activated | ∅ | ∅ | ally_field_unit_1 | apply_status | 불의수호자 | n_turns:2 | high | ∅
  - r3 | 상태 해제시, 적 필드 유닛 수가 2이하면 "알렉퀸"을 | on_status_end | 불의수호자 상태 해제; 적 필드 유닛 수≤2 | ∅ | last_ally_field_unit | create_card | 알렉퀸 1 | instant | high | ∅
  - r4 | 적 필드 유닛 수가 3이상이면 중급스트렝스 상태가 3턴간 부여된 "파이어히어로" 유닛을 소환한다 | on_status_end | 불의수호자 상태 해제; 적 필드 유닛 수≥3 | ∅ | last_ally_field_unit | create_card | 파이어히어로 1; 중급스트렝스 3턴 | instant | medium | ∅

### X06173 | 멸망한왕국 | 마법 | 카드 1장
- 효과문: 적 백필드 지형 1을 적 핸드 빈공 / 간으로 이동시킨 후 이동한 지형 / 의 이름부족수만큼 적 필드 유닛 / 1에게 HP 데미지를 주고, 이동한 / 지형의 이름수만큼 적 필드 유닛 / 2에게 방체 단계별 데미지를 준다.
- 능력_규칙설명: ★ 광분공격 : 공격시 자신의 HP=1, 감소한 HP가 AP에 더해진다 (추가데미지).
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 적 백필드 지형1을 적 핸드 빈공간으로 이동 | activated | ∅ | ∅ | enemy_hand_card_one | move_card | 적 백필드 지형1→적 핸드 빈공간 | instant | high | ∅
  - r2 | 적 필드 유닛1에게 HP 데미지 | activated | ∅ | ∅ | enemy_field_unit_1 | deal_damage | HP 데미지=이동 지형 이름부족수 | instant | medium | 이름 부족수
  - r3 | 적 필드 유닛2에게 방체 단계별 데미지 | activated | ∅ | ∅ | enemy_field_unit_2 | deal_damage | 방체 단계별 데미지=이동 지형 이름 수 | instant | medium | 이름 수

### X06175 | 조용한안식처 | 마법 | 카드 1장
- 효과문: 적 소각장에 위치한 유닛을 5장까 / 지 삭제한 후 적 소각장에서 삭제 / 한 유닛 수와 아군 필드 빈공간 / 수의 합만큼 적 필드 맨 뒤 유닛1 / 에게 HP 데미지를 준다.
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 후 적 소각장에서 삭제 / 한 유닛 | activated | ∅ | ∅ | enemy_discard_pile | destroy | 적 소각장 유닛 최대5 | instant | high | ∅
  - r2 | 적 필드 맨 뒤 유닛1에게 HP 데미지 | activated | ∅ | ∅ | last_enemy_field_unit | deal_damage | HP 데미지=삭제한 적 유닛 수+아군 필드 빈공간 수 | instant | medium | 수량 산식

### X06176 | 가면의그림자 | 마법 | 카드 1장
- 효과문: 적 필드 맨뒤 유닛1 레벨 절반(올 / 림)만큼 아군 소각장 유닛 삭제후 / 적 필드 맨뒤 유닛1을 적 소각장 / 유닛1로 교체하고 교체 유닛을 행 / 동불능, 그레이어소속 영구 변경, / 어둠의침식, 속박 상태 2턴 부여.
- 능력_규칙설명: ★ 속박 상태 : 매턴 소울코스트시에 상대 필드 맨뒤로 이동. / ★ 어둠의침식 상태 : AP/DP/HP-1, 유닛 속성을 영구히 암흑으로 교체하고 어둠의침식 공격기술 부여. / ★ 어둠의침식 공격기술 : AP1이상 공격시 자신의 AP를 영구히 1 감소시킨다. (0까지 감소 가능). / ▶ 어둠의침식 상태가 사라지면 AP/DP/HP와 기술이 원래대로 돌아오고, 어둠의침식 공격기술로 영구히 감소된 AP 수치는 유지됩니다. / ▶ 아군 소각장이 부족할 경우, 발동하지 않습니다. / ▶ 상대가 무속성 이벤트 등급이거나 에카마엘인 경우 속성은 변경되지만 테두리는 변하지 않습니다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 적 필드 맨뒤 유닛1 레벨 절반(올 / 림)만큼 아군 소각장 유닛 | activated | 아군 소각장 유닛 충분 | ∅ | ally_discard_pile | destroy | 삭제 수=적 필드 맨뒤 유닛 레벨÷2 올림 | instant | medium | 수량 산식
  - r2 | 만큼 아군 소각장 유닛 삭제후 / 적 필드 맨뒤 유닛1을 적 소각장 / 유닛1로 | activated | 아군 소각장 유닛 충분 | ∅ | last_enemy_field_unit | transform_card | 아군 소각장 유닛1 | instant | medium | 교체 카드
  - r3 | 교체 유닛을 행동불능 | activated | 아군 소각장 유닛 충분 | ∅ | last_enemy_field_unit | apply_status | 행동불능 | n_turns:1 | high | ∅
  - r4 | 동불능, 그레이어소속 영구 변경 | activated | 아군 소각장 유닛 충분 | ∅ | last_enemy_field_unit | change_affiliation | 그레이어 | permanent | high | ∅
  - r5 | 교체 유닛을 행 / 동불능, 그레이어소속 영구 변경, / 어둠의침식, 속박 상태 2턴 부여 | activated | 아군 소각장 유닛 충분 | ∅ | last_enemy_field_unit | apply_status | 어둠의침식, 속박 | n_turns:2 | medium | 복수 상태

### X06178 | 포획 | 마법 | 카드 1장
- 효과문: 아군 필드 유닛이 모두 물속성이 / 면,적 남은 무소울×2만큼 적 필 / 드 유닛 1에게 HP데미지를 주고 / 아군 남은 물소울+2만큼 적 필드 / 유닛 2에게 HP 데미지를 준다.
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 적 필드 유닛1에게 HP 데미지 | activated | 아군 필드 유닛이 모두 물속성 | ∅ | enemy_field_unit_1 | deal_damage | HP 데미지=적 남은 무소울×2 | instant | medium | 적 무소울 산식
  - r2 | 적 필드 유닛2에게 HP 데미지 | activated | 아군 필드 유닛이 모두 물속성 | ∅ | enemy_field_unit_2 | deal_damage | HP 데미지=아군 남은 물소울+2 | instant | medium | 아군 물소울 산식

### X06180 | 용병단캠핑 | 마법 | 카드 1장
- 효과문: 아군 필드 유닛이 모두 동일한 소 / 속유닛이면 적 필드 유닛 1,2,3에 / 게 각각 아군 필드 유닛 수만큼 / HP 데미지를 주고 아군 필드 유 / 닛 1,2,3 각각의 AP/HP를 적 필 / 드 빈공간 수만큼 증가시킨다.
- 능력_규칙설명: .
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 소 / 속유닛이면 적 필드 | activated | 아군 필드 유닛이 모두 동일한 소울속성 | ∅ | enemy_field_unit_1 | deal_damage | HP 데미지=아군 필드 유닛 수 | instant | high | ∅
  - r2 | 적 필 | activated | 아군 필드 유닛이 모두 동일한 소울속성 | ∅ | enemy_field_unit_2 | deal_damage | HP 데미지=아군 필드 유닛 수 | instant | high | ∅
  - r3 | 적 필 / 드 | activated | 아군 필드 유닛이 모두 동일한 소울속성 | ∅ | enemy_field_unit_3 | deal_damage | HP 데미지=아군 필드 유닛 수 | instant | high | ∅
  - r4 | 각각 아군 필드 유닛 수만큼 / HP 데미지를 주고 아군 필드 | activated | 아군 필드 유닛이 모두 동일한 소울속성 | ∅ | ally_field_unit_1 | modify_stats | AP/HP 증가량=적 필드 빈공간 수 | n_turns:1 | medium | ∅
  - r5 | 수만큼 증가시킨다 | activated | 아군 필드 유닛이 모두 동일한 소울속성 | ∅ | ally_field_unit_2 | modify_stats | AP/HP 증가량=적 필드 빈공간 수 | n_turns:1 | medium | ∅
  - r6 | 빈공간 수만큼 | activated | 아군 필드 유닛이 모두 동일한 소울속성 | ∅ | ally_field_unit_3 | modify_stats | AP/HP 증가량=적 필드 빈공간 수 | n_turns:1 | medium | ∅

### X06182 | 플래쉬라이트 | 마법 | 카드 1장
- 효과문: 아군 필드 유닛 수가 적 필드 유 / 닛 수 이상이면 적 필드 유닛 전 / 체를 행동불능시키고 아군 필드 / 유닛 수가 적 필드 유닛 수 미만 / 이면 아군 필드 유닛 레벨합만큼 / 적 필드 유닛 1부터 방체 단계별 / 데미지를 준다.
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 필드 유닛 수가 적 필드 유 / 닛 수 이상이면 적 필드 유닛 | activated | 아군 필드 유닛 수≥적 필드 유닛 수 | ∅ | all_enemies | apply_status | 행동불능 | n_turns:1 | high | ∅
  - r2 | 적 필드 유닛1부터 방체 단계별 데미지 | activated | 아군 필드 유닛 수<적 필드 유닛 수 | ∅ | all_enemies | deal_damage | 방체 단계별 데미지 대상 수=아군 필드 유닛 레벨 합 | instant | medium | 대상 수 산식
