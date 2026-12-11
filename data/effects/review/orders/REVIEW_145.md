# REVIEW_145 — 효과 33개 재검수 (X08647 ~ X08681, 종류: 유닛)

이 작업은 **이미 만들어진 효과 표를 원문과 다시 대조해 틀린 곳을 찾는 일**이다. 새로 분류하는 일이 아니다. 이전 맥락은 없다고 생각하고 아래 순서를 **번호대로** 따른다.

## 순서
1. **`data/effects/review/REVIEW_RULES.md`를 끝까지 읽는다.** 판정 기준·오류 유형·출력 형식이 거기 있다. (읽지 않고 시작하면 결과를 쓸 수 없다.)
2. **`data/effects/orders/LITE_RULES.md`를 끝까지 읽는다.** 허용 값(trigger/target/operation/duration)과 확정 규칙이 거기 있다.
3. 이 파일 아래의 ID 블록을 **위에서부터 하나씩** 읽는다. 블록마다 REVIEW_RULES 3장의 순서(원문 조각 나누기 → 조각마다 대응 줄 찾기 → 줄 점검 → 판정)를 **실제로 수행**한다. 코드·키워드 검색으로 자동 판정하지 않는다.
4. ID마다 판정 한 줄을 `data/effects/review/results/REVIEW_145_verdict.csv`에 쓴다 (OK / FIX / ASK).
5. FIX인 ID는 **그 ID의 줄 전체를 고친 버전**으로 `data/effects/review/results/REVIEW_145_fixrows.csv`에 쓴다 (12열 표준 형식, REVIEW_RULES 6장).
6. 제출 전에 REVIEW_RULES 8장의 자체 점검을 한다.
7. `data/effects/PROGRESS.md` 맨 아래에 한 줄 추가하고, 작업 브랜치 `chatgpt-workspace`에만 저장한다(`main`은 읽기 전용). 그다음 **멈추고** 보고한다. 다음 주문서는 사용자가 지시할 때만 시작한다.

- 결과 파일 1: `data/effects/review/results/REVIEW_145_verdict.csv`
- 결과 파일 2: `data/effects/review/results/REVIEW_145_fixrows.csv` (FIX가 하나도 없으면 헤더만 있는 파일)
- 보고 형식(한 줄): `REVIEW_145 완료. ID 33/33, OK a / FIX b / ASK c, 불확실: X0….`
- 이 파일에 있는 ID만 다룬다. 다른 ID·다른 파일의 내용을 가져와 섞지 않는다.

## 줄 표기법
현재 줄은 `r번호 | source_span | trigger | condition | cost | target | operation | value | duration | confidence | note` 순서다. `∅`는 빈칸이다. 원문의 `/`는 카드 위 줄바꿈 자리이므로 문장을 이어서 읽는다.

---

### X08647 | 궁중연주가 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 아이언클래드 : AP2 이상 공격시, 자신 AP-2 아군 핸드카드수 절반(내림) 만큼 DP/HP증가. / 장비압도 : 방어시, 상대 유닛이 장비면 받는 데미지 2점 감소. / ▶ 해당 유닛은 애트리뷰트 오라 능력을 가지고 있습니다. / ▶ 애트리뷰트 오라 : 아군 필드 자신을 제외한 동일 속성 유닛에게 AP/HP+1
- 특수기술: 아이언클래드/장비압도
- 현재 줄(검토 대상):
  - r1 | AP2 이상 공격시, 자신 AP-2 아군 핸드카드수 절반(내림) 만큼 DP/HP증가 | on_attack | AP 2 이상 공격 | ∅ | self | modify_stats | AP-2;DP/HP += 아군 핸드 카드 수 절반(내림) | this_attack | medium | ∅
  - r2 | 방어시, 상대 유닛이 장비면 받는 데미지 2점 감소 | on_defend | 상대 유닛이 장비 | ∅ | self | reduce_damage_taken | 받는 데미지-2 | this_attack | high | ∅
  - r3 | 아군 필드 자신을 제외한 동일 속성 유닛에게 AP/HP+1 | passive | 동일 속성 아군 필드 유닛 | ∅ | all_allies | modify_stats | AP+1,HP+1 | while_on_field | medium | ∅

### X08648 | 워골렘 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 포인트블랭크 : AP2 이상 공격시, 공격 이후 자신의 AP만큼 상대의 DP를 감소시키고 반격받지 않는다. (DP가 0이하까지 감소될 수 있고, 공격시 상대 DP에 막히면 반격받게 됩니다.) / 환상폭발 : 자신 파괴시, 상대가 상태보유 유닛이면 파괴. / ▶ 해당 유닛은 애트리뷰트 오라 능력을 가지고 있습니다. / ▶ 애트리뷰트 오라 : 아군 필드 자신을 제외한 동일 속성 유닛에게 AP/HP+1
- 특수기술: 포인트블랭크/환상폭발
- 현재 줄(검토 대상):
  - r1 | AP2 이상 공격시, 공격 이후 자신의 AP만큼 상대의 DP를 감소시키고 반격받지 않는다. | on_attack | AP 2 이상 공격 | ∅ | enemy_field_unit_1 | modify_stats | DP-=자신 AP | n_turns:1 | medium | ∅
  - r2 | 공격 이후 자신의 AP만큼 상대의 DP를 감소시키고 반격받지 않는다. | on_attack | AP 2 이상 공격 | ∅ | enemy_field_unit_1 | no_counterattack | 반격 없음 | this_attack | high | ∅
  - r3 | 자신 파괴시, 상대가 상태보유 유닛이면 파괴 | on_destroy | 상대가 상태보유 유닛 | ∅ | enemy_field_unit_1 | destroy | 상대 유닛 파괴 | instant | high | ∅
  - r4 | 아군 필드 자신을 제외한 동일 속성 유닛에게 AP/HP+1 | passive | 동일 속성 아군 필드 유닛 | ∅ | all_allies | modify_stats | AP+1,HP+1 | while_on_field | medium | ∅

### X08649 | 아머유니콘 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 블레스 : AP1 이상 공격시, 아군핸드 유닛1 공방체+1 / 기선제압 : 적군이 아군보다 이하 레벨일 경우 데미지를 1 덜 받는다. / ▶ 해당 유닛은 애트리뷰트 오라 능력을 가지고 있습니다. / ▶ 애트리뷰트 오라 : 아군 필드 자신을 제외한 동일 속성 유닛에게 AP/HP+1
- 특수기술: 블레스/기선제압
- 현재 줄(검토 대상):
  - r1 | AP1 이상 공격시, 아군핸드 유닛1 공방체+1 | on_attack | AP 1 이상 공격; 아군 핸드 유닛 존재 | ∅ | ally_hand_unit_one | modify_stats | AP+1,DP+1,HP+1 | hand_then_1turn | high | 기간정리1210:핸드유닛스탯(필드 올리기 전까지 유지, 올린 뒤 1턴 후 원복)
  - r2 | 적군이 아군보다 이하 레벨일 경우 데미지를 1 덜 받는다 | on_damaged | 적군 레벨≤아군 레벨 | ∅ | self | reduce_damage_taken | 받는 데미지-1 | this_attack | medium | ∅
  - r3 | 아군 필드 자신을 제외한 동일 속성 유닛에게 AP/HP+1 | passive | 동일 속성 아군 필드 유닛 | ∅ | all_allies | modify_stats | AP+1,HP+1 | while_on_field | medium | ∅

### X08650 | 그랑 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 하급중독공격 : AP1 이상 공격시, 상대 보유상태 없으면 하급중독 2턴부여, 있으면 공방체 1씩 감소(DP에 막힐시 공방1씩감소)
- 특수기술: 하급중독공격
- 현재 줄(검토 대상):
  - r1 | AP1 이상 공격시, 상대 보유상태 없으면 하급중독 2턴부여 | on_attack | AP1 이상, 상대 보유 상태 없음 | ∅ | opponent | apply_status | 하급중독 2턴 | n_turns:2 | medium | 조건부
  - r2 | 있으면 공방체 1씩 감소(DP에 막힐시 공방1씩감소) | on_attack | AP1 이상, 상대 보유 상태 있음 | ∅ | opponent | modify_stats | AP=-1;DP=-1;HP=-1 (DP에 막힐 시 AP/DP=-1) | n_turns:1 | medium | 조건부 복합

### X08651 | 에리슈키갈 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: ★ 탈렌적성자 : 적 1 파괴시, 자신에게 탈렌티움 아이템을 장착시킨 후, 자신의 공격기술을 영구히 적성자로 변경한다. / ★ 탈렌티움 : +3 / 0 / +3. / ★ 적성자 : 공격시, 자신의 장착 아이템이 탈렌티움이면 AP/HP+4, 탈렌티움이 아니면 아이템 이름수 절반(올림)만큼 AP/HP 증가. / ★ 섀도우오라(전의상실) : ○○ - 적 필드 ▲ 기호가 있는 유닛 1의 ▲ 기호를 영구히 삭제한다. / ★ 섀도우쉬프트(소속변경) : 아군 핸드 유닛 1의 소속이 연합국, 다크로어, 크룩스 교국이면 자신의 소속을 아군 핸드 유닛 1의 소속과 동일하게 영구히 변경한다.
- 특수기술: 탈렌적성자/탈렌티움
- 현재 줄(검토 대상):
  - r1 | 적 1 파괴시, 자신에게 탈렌티움 아이템을 장착시킨 후 | on_kill | 적 유닛 1 파괴 | ∅ | self | equip_card | 탈렌티움 | instant | high | ∅
  - r2 | 자신의 공격기술을 영구히 적성자로 변경한다 | on_kill | 적 유닛 1 파괴 | ∅ | self | replace_skill | 공격기술=적성자 | permanent | high | ∅
  - r3 | +3 / 0 / +3 | passive | ∅ | ∅ | equipped_unit | modify_stats | AP+3,DP+0,HP+3 | while_equipped | high | ∅
  - r4 | 공격시, 자신의 장착 아이템이 탈렌티움이면 AP/HP+4 | on_attack | 장착 아이템=탈렌티움 | ∅ | self | modify_stats | AP+4,HP+4 | this_attack | medium | ∅
  - r5 | 탈렌티움이 아니면 아이템 이름수 절반(올림)만큼 AP/HP 증가 | on_attack | 장착 아이템이 탈렌티움이 아님 | ∅ | self | modify_stats | AP/HP += 장착 아이템 이름 수 절반(올림) | this_attack | medium | ∅
  - r6 | 적 필드 ▲ 기호가 있는 유닛 1의 ▲ 기호를 영구히 삭제한다 | activated | 적 필드에 ▲ 기호 보유 유닛 존재 | ○○ | enemy_field_unit_1 | remove_symbol | ▲ | permanent | high | ∅
  - r7 | 아군 핸드 유닛 1의 소속이 연합국, 다크로어, 크룩스 교국이면 자신의 소속을 아군 핸드 유닛 1의 소속과 동일하게 영구히 변경한다 | activated | 아군 핸드 유닛 소속이 연합국·다크로어·크룩스 교국 | ∅ | self | change_affiliation | 대상 핸드 유닛과 동일 소속 | permanent | medium | ∅

### X08653 | 케이시 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: ★ 내면의의지 : 자신 파괴시 상대 유닛에게 중급망각상태 2턴 부여, 아군 핸드 / 필드 유닛 전체가 연합국 소속이면 상대 유닛 소속을 크룩스로 영구 변경. / ★ 중급망각상태 : 일반공격 기술 부여, -코인 1증가, 나머지 코인 1감소
- 특수기술: 내면의의지
- 현재 줄(검토 대상):
  - r1 | 자신 파괴시 상대 유닛에게 중급망각상태 2턴 부여 | on_destroy | 자신 파괴시 | ∅ | opponent | apply_status | 중급망각 2턴 | n_turns:2 | medium | 상대 유닛 대상 순서 불명
  - r2 | 아군 핸드 / 필드 유닛 전체가 연합국 소속이면 상대 유닛 소속을 크룩스로 영구 변경. | on_destroy | 아군 핸드·필드 유닛 전체가 연합국 소속 | ∅ | opponent | change_affiliation | 소속=크룩스 | permanent | medium | 복합 조건

### X08654 | 루세르리에 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: ★ 연합공격 : AP 1 이상으로 공격시, 아군 필드내 자신과 동일한 능력의 유닛수만큼 추가 데미지.▶ 소환시 라이즈업 상태를 2턴간 부여되어 소환. / ★ 라이즈업 : AP 1이상 공격시, 적군 행동 가능한 다음 유닛 1의 AP, HP는 2 감소하고, 아군 행동 가능한 다음 유닛 1의 AP, HP는 2 증가한다.
- 특수기술: 연합공격/라이즈업
- 현재 줄(검토 대상):
  - r1 | AP 1 이상으로 공격시, 아군 필드내 자신과 동일한 능력의 유닛수만큼 추가 데미지 | on_attack | AP 1 이상 공격 | ∅ | self | add_bonus_damage | 동일 능력 아군 필드 유닛 수만큼 추가 데미지 | this_attack | medium | ∅
  - r2 | 소환시 라이즈업 상태를 2턴간 부여되어 소환 | on_summon | ∅ | ∅ | self | apply_status | 라이즈업 | n_turns:2 | high | ∅
  - r3 | AP 1이상 공격시, 적군 행동 가능한 다음 유닛 1의 AP, HP는 2 감소 | on_attack | AP 1 이상 공격; 적군 행동 가능한 다음 유닛 존재 | ∅ | next_enemy_field_unit | modify_stats | AP-2,HP-2 | n_turns:1 | high | ∅
  - r4 | 아군 행동 가능한 다음 유닛 1의 AP, HP는 2 증가한다 | on_attack | AP 1 이상 공격; 아군 행동 가능한 다음 유닛 존재 | ∅ | next_ally_field_unit | modify_stats | AP+2,HP+2 | n_turns:1 | high | ∅

### X08655 | 몹메이드 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: ★ 리더쉽어택 : AP 1 이상 공격시 아군 필드 자신을 제외한 같은 소속 유닛수만큼 추가 데미지
- 특수기술: 리더쉽어택
- 현재 줄(검토 대상):
  - r1 | AP 1 이상 공격시 아군 필드 자신을 제외한 같은 소속 유닛수만큼 추가 데미지 | on_attack | AP 1 이상 | ∅ | opponent | add_bonus_damage | 자신 제외 같은 소속 아군 유닛 수만큼 | this_attack | medium | 산식

### X08656 | 펭귄산타 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 마일리지상점이동 / 눈덩이제작(공격기술) / AP 1 이상 공격시, 아군핸드 슬롯 1에 마법눈덩이를 생성한다.
- 특수기술: 눈덩이제작
- 현재 줄(검토 대상):
  - r1 | AP 1 이상 공격시, 아군핸드 슬롯 1에 마법눈덩이를 생성한다. | on_attack | AP 1 이상 | ∅ | ally_hand_card_one | create_card | 마법눈덩이 생성 | instant | medium | 핸드 슬롯 1

### X08657 | 역사의영웅 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: ★ 네버엔딩배틀 : 자신 파괴시 아군 핸드 슬롯 1에 카드가 있으면 아군 핸드 카드 1을 삭제한 후, 아군 필드 맨 뒤에 자신을 행동불능으로 재생성(원본), 아군 핸드 슬롯 1에 카드가 없으면 턴의 십의자리 수+1 만큼 다음턴 생성 무소울을 증가시킨다.▶ 해당 능력은 유닛 카드 고유능력이므로 복사의 대상이 되지 않습니다.
- 특수기술: 네버엔딩배틀
- 현재 줄(검토 대상):
  - r1 | 자신 파괴시 아군 핸드 슬롯 1에 카드가 있으면 아군 핸드 카드 1을 삭제한 후 | on_destroy | 아군 핸드 슬롯1 카드 존재 | ∅ | ally_hand_card_one | discard_card | 아군 핸드 카드 1장 삭제 | instant | medium | ∅
  - r2 | 아군 필드 맨 뒤에 자신을 행동불능으로 재생성(원본) | on_destroy | 아군 핸드 슬롯1 카드 존재 | 맨 뒤 | ally_empty_slot | create_card | 자신 원본, 행동불능 | instant | medium | ∅
  - r3 | 아군 핸드 슬롯 1에 카드가 없으면 턴의 십의자리 수+1 만큼 다음턴 생성 무소울을 증가시킨다 | on_destroy | 아군 핸드 슬롯1 비어 있음 | ∅ | own_player | generate_soul | 다음 턴 생성 무소울 += 턴 십의 자리+1 | instant | medium | ∅
  - r4 | 해당 능력은 유닛 카드 고유능력이므로 복사의 대상이 되지 않습니다 | passive | ∅ | 복사 불가 규칙 | self | none | ∅ | instant | high | 기간정리1210:R4b

### X08658 | 엑슬라 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 마일리지상점이동 / ★ 겨울의노래 : 적 1 파괴시, 아군 적군 핸드 카드 1을 "눈꽃소녀"로 교체한다. / ★ 섀도우스킬(엑슬라) : ○○ - 자신에게 엑슬라 기술 추가부여. / ★ 엑슬라 : 자신 파괴시, 아군 핸드의 마법눈사람, 눈사람여왕, 눈꽃소녀, 눈사람병사 중 1을 마법눈덩이로 교체하고, 적군 필드 최고 레벨 유닛 1을 눈꽃소녀로 교체한다. / ★ 눈꽃소녀 : ●○, 매료 5-5C1 / 0 / 5. / ★ 마법눈덩이 : 적 유닛1 HP-1. / ▶ 상성효과 : / 눈꽃소녀 → 엑슬라 : AP/HP+2. / 엑슬라 → 눈꽃소녀 : HP+3
- 특수기술: 겨울의노래/엑슬라
- 현재 줄(검토 대상):
  - r1 | 적 1 파괴시, 아군 적군 핸드 카드 1을 "눈꽃소녀"로 교체한다 | on_kill | 적 유닛 1 파괴; 양측 핸드에 카드 존재 | 양측 대상 분리 필요: 양쪽 각각 | ally_hand_card_one | transform_card | 눈꽃소녀로 교체 | instant | medium | 아군 핸드 카드 1장
  - r2 | ○○ - 자신에게 엑슬라 기술 추가부여 | activated | ∅ | 섀도우 비용 ○○ | self | grant_skill | 엑슬라 | n_turns:1 | high | ∅
  - r3 | 자신 파괴시, 아군 핸드의 마법눈사람, 눈사람여왕, 눈꽃소녀, 눈사람병사 중 1을 마법눈덩이로 교체 | on_destroy | 아군 핸드에 지정 유닛 존재 | ∅ | ally_hand_unit_one | transform_card | 마법눈덩이 | instant | medium | ∅
  - r4 | 적군 필드 최고 레벨 유닛 1을 눈꽃소녀로 교체한다 | on_destroy | 적 필드 유닛 존재 | ∅ | enemy_field_unit_1 | transform_card | 눈꽃소녀 | instant | medium | ∅
  - r5 | ●○, 매료 5-5C1 / 0 / 5 | passive | ∅ | 눈꽃소녀 카드 수치/기술 참고 | equipped_unit | none | ∅ | instant | low | 기간정리1210:R4b
  - r6 | 적 유닛1 HP-1 | passive | ∅ | ∅ | enemy_field_unit_1 | deal_damage | HP-1 | instant | high | ∅
  - r7 | 눈꽃소녀 → 엑슬라 : AP/HP+2 | passive | 상성카드=엑슬라 | ∅ | self | modify_stats | AP+2,HP+2 | while_on_field | medium | ∅
  - r8 | 엑슬라 → 눈꽃소녀 : HP+3 | passive | 상성카드=눈꽃소녀 | ∅ | self | modify_stats | HP+3 | while_on_field | medium | ∅
  - r9 | 적 1 파괴시, 아군 적군 핸드 카드 1을 "눈꽃소녀"로 교체한다 | on_kill | 적 유닛 1 파괴; 적 핸드 카드 존재 | ∅ | enemy_hand_card_one | transform_card | 눈꽃소녀로 교체 | instant | medium | 적 핸드 카드 1장

### X08659 | 사로드 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 마일리지상점이동 / ② 카드변환소에서 변환 가능 ◆ 카드변환소 / 아티팩트 : 적 1 파괴시, 유닛별 자신에게 지정된 아이템 장착. / ▶ 사로드 : 섀도우바이블(깊은그림자, +1 / 0 / +1) / ★ 깊은그림자 : 방어시, 상대 속성을 암흑속성으로 영구히 변경시키고 상대 유지비 절반(올림,최소1) 만큼 AP, HP를 감소시킨 후 공격받는다. / ▶ 상대가 무속성 이벤트 등급이거나 에카마엘인 경우 속성은 변경되지만 테두리는 변하지 않습니다.
- 특수기술: 아티팩트/깊은그림자
- 현재 줄(검토 대상):
  - r1 | 적 1 파괴시, 유닛별 자신에게 지정된 아이템 장착 | on_kill | 적 유닛 1 파괴 | ∅ | self | equip_card | 섀도우바이블 | instant | high | ∅
  - r2 | +1 / 0 / +1 | passive | ∅ | ∅ | equipped_unit | modify_stats | AP+1,DP+0,HP+1 | while_equipped | high | ∅
  - r3 | 방어시, 상대 속성을 암흑속성으로 영구히 변경시키고 | on_defend | ∅ | ∅ | enemy_field_unit_1 | change_attribute | 암흑속성 | permanent | high | ∅
  - r4 | 상대 유지비 절반(올림,최소1) 만큼 AP, HP를 감소시킨 후 공격받는다 | on_defend | ∅ | ∅ | enemy_field_unit_1 | modify_stats | AP/HP 감소=상대 유지비 절반(올림,최소1) | n_turns:1 | medium | ∅
  - r5 | 상대가 무속성 이벤트 등급이거나 에카마엘인 경우 속성은 변경되지만 테두리는 변하지 않습니다 | passive | 상대가 무속성 이벤트 등급 또는 에카마엘 | 속성/테두리 예외 규칙 | self | none | ∅ | instant | medium | 기간정리1210:R4b

### X08660 | 르그레맥 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 마일리지상점이동 / ② 카드변환소에서 변환 가능 ◆ 카드변환소 / 아티팩트 : 적 1 파괴시, 유닛별 자신에게 지정된 아이템 장착. / ▶ 르그레멕 : 정령의갑주(정령의가호, +1 / 0 / +1) / ★ 정령의가호 : 자신 파괴시, 아군 필드 다음 위치에 정령의갑주 유닛을 소환한다. / ★ 정령의갑주 : ●○ 0+2C4 / *0 / 5 화염공격
- 특수기술: 아티팩트/정령의가호
- 현재 줄(검토 대상):
  - r1 | 적 1 파괴시, 유닛별 자신에게 지정된 아이템 장착 | on_kill | 적 유닛 1 파괴 | ∅ | self | equip_card | 정령의갑주 | instant | high | ∅
  - r2 | +1 / 0 / +1 | passive | ∅ | ∅ | equipped_unit | modify_stats | AP+1,DP+0,HP+1 | while_equipped | high | ∅
  - r3 | 자신 파괴시, 아군 필드 다음 위치에 정령의갑주 유닛을 소환한다 | on_destroy | ∅ | 다음 위치 | next_ally_field_unit | create_card | 정령의갑주 | instant | medium | ∅
  - r4 | ●○ 0+2C4 / *0 / 5 화염공격 | passive | ∅ | 정령의갑주 카드 수치/기술 참고 | self | none | ∅ | instant | low | 기간정리1210:R4b

### X08661 | 이오니오드 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 마일리지상점이동 / ② 카드변환소에서 변환 가능 ◆ 카드변환소 / 아티팩트 : 적 1 파괴시, 유닛별 자신에게 지정된 아이템 장착. / ▶ 이오니오드 : 인어의비늘(인어의수호, +1 / 0 / +1) / ★ 인어의수호 : AP 1 이상 공격시, 상대에게 참 상태를 2턴간 부여하고 상대 이미 참 상태를 가지고 있으면 추가 2 데미지. / ★ 참 상태 : 턴의 일의 자리 수 만큼 AP 감소.
- 특수기술: 아티팩트/인어의수호
- 현재 줄(검토 대상):
  - r1 | 적 1 파괴시, 유닛별 자신에게 지정된 아이템 장착 | on_kill | 적 유닛 1 파괴 | ∅ | self | equip_card | 인어의비늘 | instant | high | ∅
  - r2 | +1 / 0 / +1 | passive | ∅ | ∅ | equipped_unit | modify_stats | AP+1,DP+0,HP+1 | while_equipped | high | ∅
  - r3 | AP 1 이상 공격시, 상대에게 참 상태를 2턴간 부여 | on_attack | AP 1 이상 공격 | ∅ | enemy_field_unit_1 | apply_status | 참 | n_turns:2 | high | ∅
  - r4 | 상대 이미 참 상태를 가지고 있으면 추가 2 데미지 | on_attack | AP 1 이상 공격; 상대가 이미 참 상태 보유 | ∅ | enemy_field_unit_1 | deal_damage | 추가 피해 2 | instant | high | ∅
  - r5 | 턴의 일의 자리 수 만큼 AP 감소 | passive | 참 상태 보유 | ∅ | self | modify_stats | AP 감소=턴 일의 자리 수 | n_turns:1 | medium | ∅

### X08662 | 리트 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 마일리지상점이동 / ② 카드변환소에서 변환 가능 ◆ 카드변환소 / 아티팩트 : 적 1 파괴시, 유닛별 자신에게 지정된 아이템 장착. / ▶ 리트 : 선플라워(생명의꽃, +1 / 0 / +1) / ★ 생명의꽃 : 방어시, 아군 백필드 꽃밭 수 절반(내림) 만큼 데미지를 감소.
- 특수기술: 아티팩트/생명의꽃
- 현재 줄(검토 대상):
  - r1 | 적 1 파괴시, 유닛별 자신에게 지정된 아이템 장착 | on_kill | 적 유닛 1 파괴 | ∅ | self | equip_card | 선플라워 | instant | high | ∅
  - r2 | +1 / 0 / +1 | passive | ∅ | ∅ | equipped_unit | modify_stats | AP+1,DP+0,HP+1 | while_equipped | high | ∅
  - r3 | 방어시, 아군 백필드 꽃밭 수 절반(내림) 만큼 데미지를 감소 | on_defend | ∅ | ∅ | self | reduce_damage_taken | 꽃밭 수 절반(내림) | this_attack | medium | ∅

### X08663 | 바롱 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 마일리지상점이동 / ② 카드변환소에서 변환 가능 ◆ 카드변환소 / 아티팩트 : 적 1 파괴시, 유닛별 자신에게 지정된 아이템 장착. / ▶ 바롱 : 실험기록일지(연구의기록, +1 / 0 / +1) / ★ 연구의기록 : AP 1 이상 공격시, 상대 보유한 상태를 모두 제거한 후 상대에게 지정된 상태 중 한가지를 2턴간 부여한다. / ▶ 지정된 상태 : 하급중독, 하급블라인드, 데스, 변이, 질식, 하급불안정, 고갈, 열사, 망각, 업화(상태는 다음턴 소울코스트부터 발동)
- 특수기술: 아티팩트/연구의기록
- 현재 줄(검토 대상):
  - r1 | 적 1 파괴시, 유닛별 자신에게 지정된 아이템 장착 | on_kill | 적 유닛 1 파괴 | ∅ | self | equip_card | 실험기록일지 | instant | high | ∅
  - r2 | +1 / 0 / +1 | passive | ∅ | ∅ | equipped_unit | modify_stats | AP+1,DP+0,HP+1 | while_equipped | high | ∅
  - r3 | AP 1 이상 공격시, 상대 보유한 상태를 모두 제거한 후 | on_attack | AP 1 이상 공격 | ∅ | enemy_field_unit_1 | remove_status | 상대 보유 상태 전체 제거 | instant | high | ∅
  - r4 | 상대에게 지정된 상태 중 한가지를 2턴간 부여한다 | on_attack | AP 1 이상 공격 | 상태 다음턴 소울코스트부터 발동 | enemy_field_unit_1 | apply_status | 하급중독/하급블라인드/데스/변이/질식/하급불안정/고갈/열사/망각/업화 중 1 | n_turns:2 | medium | ∅

### X08664 | 살육의뱀신 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 마일리지상점이동 / ② 카드변환소에서 변환 가능 ◆ 카드변환소 / 아티팩트 : 적 1 파괴시, 유닛별 자신에게 지정된 아이템 장착. / ▶ 살육의뱀신 : 제식용나이프(제물의식, +1 / 0 / +1) / ★ 제물의식 : AP 1 이상 공격시, 아군 핸드 슬롯 1이 대지속성 유닛이면 해당 유닛의 DP+1만큼(최대4) 자신 공체가 증가한다.
- 특수기술: 아티팩트/제물의식
- 현재 줄(검토 대상):
  - r1 | 적 1 파괴시, 유닛별 자신에게 지정된 아이템 장착 | on_kill | 적 유닛 1 파괴 | ∅ | self | equip_card | 제식용나이프 | instant | high | ∅
  - r2 | +1 / 0 / +1 | passive | ∅ | ∅ | equipped_unit | modify_stats | AP+1,DP+0,HP+1 | while_equipped | high | ∅
  - r3 | AP 1 이상 공격시, 아군 핸드 슬롯 1이 대지속성 유닛이면 해당 유닛의 DP+1만큼(최대4) 자신 공체가 증가한다 | on_attack | AP 1 이상 공격; 아군 핸드 슬롯1이 대지속성 유닛 | ∅ | self | modify_stats | AP/HP += 해당 유닛 DP(최대4) | this_attack | medium | ∅

### X08665 | 피로크 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 마일리지상점이동 / ② 카드변환소에서 변환 가능 ◆ 카드변환소 / 아티팩트 : 적 1 파괴시, 유닛별 자신에게 지정된 아이템 장착. / ▶ 피로크 : 왕의성배(성배의축복, +1 / 0 / +1) / ★ 성배의축복 : 방어시, 아군 핸드 방어기술 없는 유닛 1에게 헌신방어기술을 추가로 부여하고 자신 dp를 아군 핸드 방어기술을 보유한 유닛수로 변경한다.(아군 핸드 유닛의 기술을 추가부여하지 않아도 dp는 변경됨). / ★ 헌신방어 : 자신 파괴시 아군 필드 다음 유닛 공방체 +1
- 특수기술: 아티팩트/성배의축복
- 현재 줄(검토 대상):
  - r1 | 적 1 파괴시, 유닛별 자신에게 지정된 아이템 장착 | on_kill | 적 유닛 1 파괴 | ∅ | self | equip_card | 왕의성배 | instant | high | ∅
  - r2 | +1 / 0 / +1 | passive | ∅ | ∅ | equipped_unit | modify_stats | AP+1,DP+0,HP+1 | while_equipped | high | ∅
  - r3 | 방어시, 아군 핸드 방어기술 없는 유닛 1에게 헌신방어기술을 추가로 부여 | on_defend | 아군 핸드에 방어기술 없는 유닛 존재 | ∅ | ally_hand_unit_one | grant_skill | 헌신방어 | n_turns:1 | medium | ∅
  - r4 | 자신 dp를 아군 핸드 방어기술을 보유한 유닛수로 변경한다 | on_defend | ∅ | ∅ | self | set_stats | DP=아군 핸드 방어기술 보유 유닛 수 | this_attack | medium | ∅
  - r5 | 자신 파괴시 아군 필드 다음 유닛 공방체 +1 | on_destroy | 아군 필드 다음 유닛 존재 | ∅ | next_ally_field_unit | modify_stats | AP+1,DP+1,HP+1 | n_turns:1 | high | ∅

### X08666 | 터틀방패병 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 마일리지상점이동 / ③ 카드변환소에서 변환 가능 ◆ 카드변환소 / ★ 섀도우스킬 : ○ - 자신에게 자이언트킬링 기술 부여. / ★ 자이언트킬링 : 자신 파괴시, 상대 유닛의 공방체 합이 20 초과이면 상대 유닛도 함께 파괴. / ▶ 해당 유닛은 상성을 가지고 있습니다. / 심해의주인 → 터틀방패병 : AP+1. / 터틀방패병 → 심해의주인 : AP/HP+2.
- 특수기술: 자이언트킬링
- 현재 줄(검토 대상):
  - r1 | ○ - 자신에게 자이언트킬링 기술 부여 | activated | ∅ | 섀도우 비용 ○ | self | grant_skill | 자이언트킬링 | n_turns:1 | high | ∅
  - r2 | 자신 파괴시, 상대 유닛의 공방체 합이 20 초과이면 상대 유닛도 함께 파괴 | on_destroy | 상대 유닛 공방체 합>20 | ∅ | enemy_field_unit_1 | destroy | 상대 유닛 파괴 | instant | medium | ∅
  - r3 | 심해의주인 → 터틀방패병 : AP+1 | passive | 상성카드=심해의주인 | ∅ | self | modify_stats | AP+1 | while_on_field | medium | ∅
  - r4 | 터틀방패병 → 심해의주인 : AP/HP+2 | passive | 상성카드=심해의주인 | ∅ | self | modify_stats | AP+2,HP+2 | while_on_field | medium | ∅

### X08667 | 디케 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: ★ 소울증오 : AP 1 이상 공격시, 상대 유닛 유소울이 없거나 무소울이 없는 유닛일 경우 파괴. / ★ 기술흡수 : 방어시 적 필드 특수능력 보유 유니트수만큼 AP/HP 증가한다. / ★ 섀도우쉬프트 : ○ - 자신의 종족과 소속을 아군 핸드 유닛1의 종족과 소속으로 영구히 변경
- 특수기술: 소울증오/기술흡수
- 현재 줄(검토 대상):
  - r1 | AP 1 이상 공격시, 상대 유닛 유소울이 없거나 무소울이 없는 유닛일 경우 파괴 | on_attack | AP 1 이상 공격; 상대 유닛 유소울 0 또는 무소울 0 | ∅ | enemy_field_unit_1 | destroy | 상대 유닛 파괴 | instant | medium | ∅
  - r2 | 방어시 적 필드 특수능력 보유 유니트수만큼 AP/HP 증가 | on_defend | 적 필드 특수능력 보유 유닛 존재 | ∅ | self | modify_stats | AP/HP += 특수능력 보유 적 유닛 수 | this_attack | medium | ∅
  - r3 | 자신의 종족과 소속을 아군 핸드 유닛1의 종족과 소속으로 영구히 변경 | activated | 아군 핸드 유닛1 존재 | ∅ | self | change_race | 대상 핸드 유닛의 종족으로 변경 | permanent | medium | ∅
  - r4 | 자신의 종족과 소속을 아군 핸드 유닛1의 종족과 소속으로 영구히 변경 | activated | 아군 핸드 유닛1 존재 | ∅ | self | change_affiliation | 대상 핸드 유닛의 소속으로 변경 | permanent | medium | ∅

### X08668 | 바아에크 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: ★ 블랙랜드 : 공격시 블랙랜드 히어로포인트를 1 증가시킨다. / ★ 점령의깃발 : 방어시, 블랙랜드 히어로포인트가 2이상이면 블랙랜드 히어로포인트를 2 감소시키고, 자신의 유지비를 영구히 1, 자신의 AP/HP를 영구히 3 증가시킨후 데미지를 받는다.▶ 좌측 히어로 창을 클릭한 후 자신의 메인페이즈에 활성화된 버튼을 눌러 사용이 가능합니다(암흑속성 히어로 레벨 1 이상 필요). / ★ 블랙랜드(히어로, 3카운터) : 아군 필드 빈공간에 바아에크 1을 소환하고, 아군 핸드에 위치한 4레벨 이상인 암흑속성 카드 1의 레벨을 1 감소시킨다.
- 특수기술: 점령의깃발
- 현재 줄(검토 대상):
  - r1 | 공격시 블랙랜드 히어로포인트를 1 증가시킨다 | on_attack | ∅ | ∅ | own_player | modify_hero_point | 블랙랜드 히어로포인트+1 | instant | high | ∅
  - r2 | 방어시, 블랙랜드 히어로포인트가 2이상이면 블랙랜드 히어로포인트를 2 감소시키고 | on_defend | 블랙랜드 히어로포인트≥2 | ∅ | own_player | modify_hero_point | 블랙랜드 히어로포인트-2 | instant | high | ∅
  - r3 | 자신의 유지비를 영구히 1 | on_defend | 블랙랜드 히어로포인트≥2 | ∅ | self | modify_upkeep | 유지비+1 | permanent | high | ∅
  - r4 | 자신의 AP/HP를 영구히 3 증가시킨후 데미지를 받는다 | on_defend | 블랙랜드 히어로포인트≥2 | ∅ | self | modify_stats | AP+3,HP+3 | permanent | medium | ∅
  - r5 | 좌측 히어로 창을 클릭한 후 자신의 메인페이즈에 활성화된 버튼을 눌러 사용이 가능합니다(암흑속성 히어로 레벨 1 이상 필요) | passive | 암흑속성 히어로 레벨 1 이상; 메인페이즈 | 히어로 능력 사용 조건 | own_player | none | ∅ | instant | high | 기간정리1210:R4b
  - r6 | 아군 필드 빈공간에 바아에크 1을 소환 | activated | 히어로 카운터 3 사용 | ∅ | ally_empty_slot | create_card | 바아에크 1 | instant | high | ∅
  - r7 | 아군 핸드에 위치한 4레벨 이상인 암흑속성 카드 1의 레벨을 1 감소시킨다 | activated | 히어로 카운터 3 사용; 아군 핸드 암흑속성 카드 레벨≥4 | ∅ | ally_hand_card_one | modify_level | 레벨-1 | instant | high | ∅

### X08669 | 라테스루프 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: ★ 레드랜드 : 공격시 레드랜드 히어로포인트를 1 증가시킨다. / ★ 점령의깃발 : 방어시, 레드랜드 히어로포인트가 2이상이면 레드랜드 히어로포인트를 2 감소시키고, 자신의 유지비를 영구히 1, 자신의 AP/HP를 영구히 3 증가시킨후 데미지를 받는다.▶ 좌측 히어로 창을 클릭한 후 자신의 메인페이즈에 활성화된 버튼을 눌러 사용이 가능합니다(불속성 히어로 레벨 1 이상 필요). / ★ 레드랜드(히어로, 3카운터) : 아군 필드 빈공간에 라테스루프 1을 소환하고, 아군 핸드에 위치한 4레벨 이상인 불속성 카드 1의 레벨을 1 감소시킨다.
- 특수기술: 점령의깃발
- 현재 줄(검토 대상):
  - r1 | 공격시 레드랜드 히어로포인트를 1 증가시킨다 | on_attack | ∅ | ∅ | own_player | modify_hero_point | 레드랜드 히어로포인트+1 | instant | high | ∅
  - r2 | 방어시, 레드랜드 히어로포인트가 2이상이면 레드랜드 히어로포인트를 2 감소시키고 | on_defend | 레드랜드 히어로포인트≥2 | ∅ | own_player | modify_hero_point | 레드랜드 히어로포인트-2 | instant | high | ∅
  - r3 | 자신의 유지비를 영구히 1 | on_defend | 레드랜드 히어로포인트≥2 | ∅ | self | modify_upkeep | 유지비+1 | permanent | high | ∅
  - r4 | 자신의 AP/HP를 영구히 3 증가시킨후 데미지를 받는다 | on_defend | 레드랜드 히어로포인트≥2 | ∅ | self | modify_stats | AP+3,HP+3 | permanent | medium | ∅
  - r5 | 좌측 히어로 창을 클릭한 후 자신의 메인페이즈에 활성화된 버튼을 눌러 사용이 가능합니다(불속성 히어로 레벨 1 이상 필요) | passive | 불속성 히어로 레벨 1 이상; 메인페이즈 | ∅ | own_player | none | ∅ | instant | high | 기간정리1210:R4b
  - r6 | 아군 필드 빈공간에 라테스루프 1을 소환 | activated | 히어로 카운터 3 사용 | ∅ | ally_empty_slot | create_card | 라테스루프 1 | instant | high | ∅
  - r7 | 아군 핸드에 위치한 4레벨 이상인 불속성 카드 1의 레벨을 1 감소시킨다 | activated | 히어로 카운터 3 사용; 아군 핸드 불속성 카드 레벨≥4 | ∅ | ally_hand_card_one | modify_level | 레벨-1 | instant | high | ∅

### X08670 | 오네스텔레 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: ★ 블루랜드 : 공격시 블루랜드 히어로포인트를 1 증가시킨다. / ★ 점령의깃발 : 방어시, 블루랜드 히어로포인트가 2이상이면 블루랜드 히어로포인트를 2 감소시키고, 자신의 유지비를 영구히 1, 자신의 AP/HP를 영구히 3 증가시킨후 데미지를 받는다.▶ 좌측 히어로 창을 클릭한 후 자신의 메인페이즈에 활성화된 버튼을 눌러 사용이 가능합니다(물속성 히어로 레벨 1 이상 필요). / ★ 블루랜드(히어로, 3카운터) : 아군 필드 빈공간에 오네스텔레 1을 소환하고, 아군 핸드에 위치한 4레벨 이상인 물속성 카드 1의 레벨을 1 감소시킨다.
- 특수기술: 점령의깃발
- 현재 줄(검토 대상):
  - r1 | 공격시 블루랜드 히어로포인트를 1 증가시킨다 | on_attack | ∅ | ∅ | own_player | modify_hero_point | 블루랜드 히어로포인트+1 | instant | high | ∅
  - r2 | 방어시, 블루랜드 히어로포인트가 2이상이면 블루랜드 히어로포인트를 2 감소시키고 | on_defend | 블루랜드 히어로포인트≥2 | ∅ | own_player | modify_hero_point | 블루랜드 히어로포인트-2 | instant | high | ∅
  - r3 | 자신의 유지비를 영구히 1 | on_defend | 블루랜드 히어로포인트≥2 | ∅ | self | modify_upkeep | 유지비+1 | permanent | high | ∅
  - r4 | 자신의 AP/HP를 영구히 3 증가시킨후 데미지를 받는다 | on_defend | 블루랜드 히어로포인트≥2 | ∅ | self | modify_stats | AP+3,HP+3 | permanent | medium | ∅
  - r5 | 좌측 히어로 창을 클릭한 후 자신의 메인페이즈에 활성화된 버튼을 눌러 사용이 가능합니다(물속성 히어로 레벨 1 이상 필요) | passive | 물속성 히어로 레벨 1 이상; 메인페이즈 | ∅ | own_player | none | ∅ | instant | high | 기간정리1210:R4b
  - r6 | 아군 필드 빈공간에 오네스텔레 1을 소환 | activated | 히어로 카운터 3 사용 | ∅ | ally_empty_slot | create_card | 오네스텔레 1 | instant | high | ∅
  - r7 | 아군 핸드에 위치한 4레벨 이상인 물속성 카드 1의 레벨을 1 감소시킨다 | activated | 히어로 카운터 3 사용; 아군 핸드 물속성 카드 레벨≥4 | ∅ | ally_hand_card_one | modify_level | 레벨-1 | instant | high | ∅

### X08671 | 란 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: ★ 그린랜드 : 공격시 그린랜드 히어로포인트를 1 증가시킨다. / ★ 점령의깃발 : 방어시, 그린랜드 히어로포인트가 2이상이면 그린랜드 히어로포인트를 2 감소시키고, 자신의 유지비를 영구히 1, 자신의 AP/HP를 영구히 3 증가시킨후 데미지를 받는다.▶ 좌측 히어로 창을 클릭한 후 자신의 메인페이즈에 활성화된 버튼을 눌러 사용이 가능합니다(숲속성 히어로 레벨 1 이상 필요). / ★ 그린랜드(히어로, 3카운터) : 아군 필드 빈공간에 란 1을 소환하고, 아군 핸드에 위치한 4레벨 이상인 숲속성 카드 1의 레벨을 1 감소시킨다.
- 특수기술: 점령의깃발
- 현재 줄(검토 대상):
  - r1 | 공격시 그린랜드 히어로포인트를 1 증가시킨다 | on_attack | ∅ | ∅ | own_player | modify_hero_point | 그린랜드 히어로포인트+1 | instant | high | ∅
  - r2 | 방어시, 그린랜드 히어로포인트가 2이상이면 그린랜드 히어로포인트를 2 감소시키고 | on_defend | 그린랜드 히어로포인트≥2 | ∅ | own_player | modify_hero_point | 그린랜드 히어로포인트-2 | instant | high | ∅
  - r3 | 자신의 유지비를 영구히 1 | on_defend | 그린랜드 히어로포인트≥2 | ∅ | self | modify_upkeep | 유지비+1 | permanent | high | ∅
  - r4 | 자신의 AP/HP를 영구히 3 증가시킨후 데미지를 받는다 | on_defend | 그린랜드 히어로포인트≥2 | ∅ | self | modify_stats | AP+3,HP+3 | permanent | medium | ∅
  - r5 | 좌측 히어로 창을 클릭한 후 자신의 메인페이즈에 활성화된 버튼을 눌러 사용이 가능합니다(숲속성 히어로 레벨 1 이상 필요) | passive | 숲속성 히어로 레벨 1 이상; 메인페이즈 | ∅ | own_player | none | ∅ | instant | high | 기간정리1210:R4b
  - r6 | 아군 필드 빈공간에 란 1을 소환 | activated | 히어로 카운터 3 사용 | ∅ | ally_empty_slot | create_card | 란 1 | instant | high | ∅
  - r7 | 아군 핸드에 위치한 4레벨 이상인 숲속성 카드 1의 레벨을 1 감소시킨다 | activated | 히어로 카운터 3 사용; 아군 핸드 숲속성 카드 레벨≥4 | ∅ | ally_hand_card_one | modify_level | 레벨-1 | instant | high | ∅

### X08672 | 휘스비 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: ★ 실버랜드 : 공격시 실버랜드 히어로포인트를 1 증가시킨다. / ★ 점령의깃발 : 방어시, 실버랜드 히어로포인트가 2이상이면 실버랜드 히어로포인트를 2 감소시키고, 자신의 유지비를 영구히 1, 자신의 AP/HP를 영구히 3 증가시킨후 데미지를 받는다.▶ 좌측 히어로 창을 클릭한 후 자신의 메인페이즈에 활성화된 버튼을 눌러 사용이 가능합니다(금속속성 히어로 레벨 1 이상 필요). / ★ 실버랜드(히어로, 3카운터) : 아군 필드 빈공간에 휘스비 1을 소환하고, 아군 핸드에 위치한 4레벨 이상인 금속속성 카드 1의 레벨을 1 감소시킨다.
- 특수기술: 점령의깃발
- 현재 줄(검토 대상):
  - r1 | 공격시 실버랜드 히어로포인트를 1 증가시킨다 | on_attack | ∅ | ∅ | own_player | modify_hero_point | 실버랜드 히어로포인트+1 | instant | high | ∅
  - r2 | 방어시, 실버랜드 히어로포인트가 2이상이면 실버랜드 히어로포인트를 2 감소시키고 | on_defend | 실버랜드 히어로포인트≥2 | ∅ | own_player | modify_hero_point | 실버랜드 히어로포인트-2 | instant | high | ∅
  - r3 | 자신의 유지비를 영구히 1 | on_defend | 실버랜드 히어로포인트≥2 | ∅ | self | modify_upkeep | 유지비+1 | permanent | high | ∅
  - r4 | 자신의 AP/HP를 영구히 3 증가시킨후 데미지를 받는다 | on_defend | 실버랜드 히어로포인트≥2 | ∅ | self | modify_stats | AP+3,HP+3 | permanent | medium | ∅
  - r5 | 좌측 히어로 창을 클릭한 후 자신의 메인페이즈에 활성화된 버튼을 눌러 사용이 가능합니다(금속속성 히어로 레벨 1 이상 필요) | passive | 금속속성 히어로 레벨 1 이상; 메인페이즈 | ∅ | own_player | none | ∅ | instant | high | 기간정리1210:R4b
  - r6 | 아군 필드 빈공간에 휘스비 1을 소환 | activated | 히어로 카운터 3 사용 | ∅ | ally_empty_slot | create_card | 휘스비 1 | instant | high | ∅
  - r7 | 아군 핸드에 위치한 4레벨 이상인 금속속성 카드 1의 레벨을 1 감소시킨다 | activated | 히어로 카운터 3 사용; 아군 핸드 금속속성 카드 레벨≥4 | ∅ | ally_hand_card_one | modify_level | 레벨-1 | instant | high | ∅

### X08673 | 쿠바르 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: ★ 브라운랜드 : 공격시 브라운랜드 히어로포인트를 1 증가시킨다. / ★ 점령의깃발 : 방어시, 브라운랜드 히어로포인트가 2이상이면 브라운랜드 히어로포인트를 2 감소시키고, 자신의 유지비를 영구히 1, 자신의 AP/HP를 영구히 3 증가시킨후 데미지를 받는다.▶ 좌측 히어로 창을 클릭한 후 자신의 메인페이즈에 활성화된 버튼을 눌러 사용이 가능합니다(대지속성 히어로 레벨 1 이상 필요). / ★ 브라운랜드(히어로, 3카운터) : 아군 필드 빈공간에 쿠바르 1을 소환하고, 아군 핸드에 위치한 4레벨 이상인 대지속성 카드 1의 레벨을 1 감소시킨다.
- 특수기술: 점령의깃발
- 현재 줄(검토 대상):
  - r1 | 공격시 브라운랜드 히어로포인트를 1 증가시킨다 | on_attack | ∅ | ∅ | own_player | modify_hero_point | 브라운랜드 히어로포인트+1 | instant | high | ∅
  - r2 | 방어시, 브라운랜드 히어로포인트가 2이상이면 브라운랜드 히어로포인트를 2 감소시키고 | on_defend | 브라운랜드 히어로포인트≥2 | ∅ | own_player | modify_hero_point | 브라운랜드 히어로포인트-2 | instant | high | ∅
  - r3 | 자신의 유지비를 영구히 1 | on_defend | 브라운랜드 히어로포인트≥2 | ∅ | self | modify_upkeep | 유지비+1 | permanent | high | ∅
  - r4 | 자신의 AP/HP를 영구히 3 증가시킨후 데미지를 받는다 | on_defend | 브라운랜드 히어로포인트≥2 | ∅ | self | modify_stats | AP+3,HP+3 | permanent | medium | ∅
  - r5 | 좌측 히어로 창을 클릭한 후 자신의 메인페이즈에 활성화된 버튼을 눌러 사용이 가능합니다(대지속성 히어로 레벨 1 이상 필요) | passive | 대지속성 히어로 레벨 1 이상; 메인페이즈 | ∅ | own_player | none | ∅ | instant | high | 기간정리1210:R4b
  - r6 | 아군 필드 빈공간에 쿠바르 1을 소환 | activated | 히어로 카운터 3 사용 | ∅ | ally_empty_slot | create_card | 쿠바르 1 | instant | high | ∅
  - r7 | 아군 핸드에 위치한 4레벨 이상인 대지속성 카드 1의 레벨을 1 감소시킨다 | activated | 히어로 카운터 3 사용; 아군 핸드 대지속성 카드 레벨≥4 | ∅ | ally_hand_card_one | modify_level | 레벨-1 | instant | high | ∅

### X08674 | 데레핀 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: ★ 골드랜드 : 공격시 골드랜드 히어로포인트를 1 증가시킨다. / ★ 점령의깃발 : 방어시, 골드랜드 히어로포인트가 2이상이면 골드랜드 히어로포인트를 2 감소시키고, 자신의 유지비를 영구히 1, 자신의 AP/HP를 영구히 3 증가시킨후 데미지를 받는다.▶ 좌측 히어로 창을 클릭한 후 자신의 메인페이즈에 활성화된 버튼을 눌러 사용이 가능합니다(빛속성 히어로 레벨 1 이상 필요). / ★ 골드랜드(히어로, 3카운터) : 아군 필드 빈공간에 데레핀 1을 소환하고, 아군 핸드에 위치한 4레벨 이상인 빛속성 카드 1의 레벨을 1 감소시킨다.
- 특수기술: 점령의깃발
- 현재 줄(검토 대상):
  - r1 | 공격시 골드랜드 히어로포인트를 1 증가시킨다 | on_attack | ∅ | ∅ | own_player | modify_hero_point | 골드랜드 히어로포인트+1 | instant | high | ∅
  - r2 | 방어시, 골드랜드 히어로포인트가 2이상이면 골드랜드 히어로포인트를 2 감소시키고 | on_defend | 골드랜드 히어로포인트≥2 | ∅ | own_player | modify_hero_point | 골드랜드 히어로포인트-2 | instant | high | ∅
  - r3 | 자신의 유지비를 영구히 1 | on_defend | 골드랜드 히어로포인트≥2 | ∅ | self | modify_upkeep | 유지비+1 | permanent | high | ∅
  - r4 | 자신의 AP/HP를 영구히 3 증가시킨후 데미지를 받는다 | on_defend | 골드랜드 히어로포인트≥2 | ∅ | self | modify_stats | AP+3,HP+3 | permanent | medium | ∅
  - r5 | 좌측 히어로 창을 클릭한 후 자신의 메인페이즈에 활성화된 버튼을 눌러 사용이 가능합니다(빛속성 히어로 레벨 1 이상 필요) | passive | 빛속성 히어로 레벨 1 이상; 메인페이즈 | ∅ | own_player | none | ∅ | instant | high | 기간정리1210:R4b
  - r6 | 아군 필드 빈공간에 데레핀 1을 소환 | activated | 히어로 카운터 3 사용 | ∅ | ally_empty_slot | create_card | 데레핀 1 | instant | high | ∅
  - r7 | 아군 핸드에 위치한 4레벨 이상인 빛속성 카드 1의 레벨을 1 감소시킨다 | activated | 히어로 카운터 3 사용; 아군 핸드 빛속성 카드 레벨≥4 | ∅ | ally_hand_card_one | modify_level | 레벨-1 | instant | high | ∅

### X08675 | 제피엘의날개 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 제피엘의파편 : 적 1 파괴시, 아군 핸드 슬롯 1에 지정된 카드 중 1을 생성한다. / ★ 지정된 카드 : 제피엘의손(마법), 제피엘의손(유닛), 다크핸드, 데스핸드, 다크풋, 데스풋, 제피엘의날개, 페일풋, 페일풋N
- 특수기술: 제피엘의파편
- 현재 줄(검토 대상):
  - r1 | 적 1 파괴시, 아군 핸드 슬롯 1에 지정된 카드 중 1을 생성한다. | on_kill | 적 1 파괴시 | ∅ | ally_hand_card_one | create_card | 지정된 카드 중 1개 생성 | instant | medium | 선택 후보 목록

### X08676 | 라푸시누 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 빙결공격 : AP1 이상 공격시, 상대 유닛에게 빙결상태 2턴간 부여. 이미 상대에게 빙결상태가 부여되어 있는 경우 상위 빙결상태를 2턴간 부여.(상급인 경우는 상급 2턴 부여). / 환상압도 : 방어시, 상대가 상태보유 유닛이면 받는 피해 2점 감소. / 하급 빙결 : AP,HP-2, DP+2. / 중급 빙결 : AP,HP-3, DP+3. / 상급 빙결 : AP,HP-4, DP+4.
- 특수기술: 빙결공격/환상압도
- 현재 줄(검토 대상):
  - r1 | AP1 이상 공격시, 상대 유닛에게 빙결상태 2턴간 부여 | on_attack | AP 1 이상 공격 | ∅ | enemy_field_unit_1 | apply_status | 빙결 | n_turns:2 | high | ∅
  - r2 | 이미 상대에게 빙결상태가 부여되어 있는 경우 상위 빙결상태를 2턴간 부여 | on_attack | AP 1 이상 공격; 상대가 이미 빙결상태 보유 | ∅ | enemy_field_unit_1 | apply_status | 상위 빙결상태 | n_turns:2 | medium | ∅
  - r3 | 상급인 경우는 상급 2턴 부여 | on_attack | 상대가 상급 빙결상태 보유 | ∅ | enemy_field_unit_1 | apply_status | 상급 빙결 | n_turns:2 | high | ∅
  - r4 | 방어시, 상대가 상태보유 유닛이면 받는 피해 2점 감소 | on_defend | 상대가 상태 보유 유닛 | ∅ | self | reduce_damage_taken | 받는 피해-2 | this_attack | high | ∅
  - r5 | AP,HP-2, DP+2 | passive | 하급 빙결 상태 보유 | ∅ | self | modify_stats | AP-2,DP+2,HP-2 | n_turns:1 | high | ∅
  - r6 | AP,HP-3, DP+3 | passive | 중급 빙결 상태 보유 | ∅ | self | modify_stats | AP-3,DP+3,HP-3 | n_turns:1 | high | ∅
  - r7 | AP,HP-4, DP+4 | passive | 상급 빙결 상태 보유 | ∅ | self | modify_stats | AP-4,DP+4,HP-4 | n_turns:1 | high | ∅

### X08677 | 숲의연금술사 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 숲의연금술 : AP 1 이상 공격시, 상대에게 하급중독 상태를 2턴간 부여, 이미 상태가 중독상태를 가지고 있으면 상위의 중독상태를 부여한다. / 환상압도 : 방어시, 상대가 상태보유 유닛이면 받는 피해 2점 감소. / 하급 중독: AP-1, DP-1, HP-1. / 중급 중독: HP-3. / 상급 중독: AP-1, DP-2, HP-4.
- 특수기술: 숲의연금술/환상압도
- 현재 줄(검토 대상):
  - r1 | AP 1 이상 공격시, 상대에게 하급중독 상태를 2턴간 부여 | on_attack | AP 1 이상 공격 | ∅ | enemy_field_unit_1 | apply_status | 하급중독 | n_turns:2 | high | ∅
  - r2 | 이미 상태가 중독상태를 가지고 있으면 상위의 중독상태를 부여한다 | on_attack | AP 1 이상 공격; 상대가 중독상태 보유 | ∅ | enemy_field_unit_1 | apply_status | 상위 중독상태 | n_turns:2 | medium | ∅
  - r3 | 방어시, 상대가 상태보유 유닛이면 받는 피해 2점 감소 | on_defend | 상대가 상태 보유 유닛 | ∅ | self | reduce_damage_taken | 받는 피해-2 | this_attack | high | ∅
  - r4 | AP-1, DP-1, HP-1 | passive | 하급 중독 상태 보유 | ∅ | self | modify_stats | AP-1,DP-1,HP-1 | n_turns:1 | high | ∅
  - r5 | HP-3 | passive | 중급 중독 상태 보유 | ∅ | self | modify_stats | HP-3 | n_turns:1 | high | ∅
  - r6 | AP-1, DP-2, HP-4 | passive | 상급 중독 상태 보유 | ∅ | self | modify_stats | AP-1,DP-2,HP-4 | n_turns:1 | high | ∅

### X08678 | 역사가 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 기록 : AP 1 이상 공격시, 상대 킬수를 1 증가시키고 업화상태를 1턴간 부여한다. / ★ 업화 상태 : 자신의 킬수x2로 HP 감소.
- 특수기술: 기록
- 현재 줄(검토 대상):
  - r1 | AP 1 이상 공격시, 상대 킬수를 1 증가시키고 업화상태를 1턴간 부여한다. | on_attack | AP 1 이상 | ∅ | opponent | modify_coin | kill_count=+1 | instant | medium | 복합·킬수 조작
  - r2 | 업화상태를 1턴간 부여한다. | on_attack | AP 1 이상 | ∅ | opponent | apply_status | 업화 1턴 | n_turns:1 | high | ∅
  - r3 | 자신의 킬수x2로 HP 감소. | passive | 업화 상태 | ∅ | self | modify_stats | HP=-자신의 킬수×2 | n_turns:1 | medium | 산식

### X08679 | 매의부족샤먼 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 가치감정 : AP 1 이상 공격시, 상대 등급에 따라 추가데미지를 준다. / ★ 등급별 데미지 : / 레전드, 에픽, 시크릿, 아레나 : +1. / 이벤트, 스페셜, 레어 : +2. / 언커먼, 커먼 : +3
- 특수기술: 가치감정
- 현재 줄(검토 대상):
  - r1 | AP 1 이상 공격시, 상대 등급에 따라 추가데미지를 준다. | on_attack | AP 1 이상 | ∅ | opponent | add_bonus_damage | 레전드·에픽·시크릿·아레나 +1; 이벤트·스페셜·레어 +2; 언커먼·커먼 +3 | this_attack | medium | 등급별 분기

### X08681 | 작은아씨 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 마일리지상점이동 / 매료공격 / 공격시 상대에게 데미지를 주지 못한 경우 상대 AP=0 / 금상첨화 / 자신 파괴시, 아군 핸드 카드 1이 지형카드이면 소원의달 카드로 교체.
- 특수기술: 매료공격/금상첨화
- 현재 줄(검토 대상):
  - r1 | 공격시 상대에게 데미지를 주지 못한 경우 상대 AP=0 | on_attack | 상대에게 데미지를 주지 못한 경우 | ∅ | opponent | set_stats | AP=0 | n_turns:1 | medium | 조건부
  - r2 | 자신 파괴시, 아군 핸드 카드 1이 지형카드이면 소원의달 카드로 교체. | on_destroy | 자신 파괴시, 아군 핸드 카드 1이 지형카드 | ∅ | ally_hand_card_one | transform_card | 소원의달 카드로 교체 | instant | medium | 조건부
