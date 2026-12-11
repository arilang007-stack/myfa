# REVIEW_039 — 효과 58개 재검수 (X00489 ~ X01186, 종류: 인첸트)

이 작업은 **이미 만들어진 효과 표를 원문과 다시 대조해 틀린 곳을 찾는 일**이다. 새로 분류하는 일이 아니다. 이전 맥락은 없다고 생각하고 아래 순서를 **번호대로** 따른다.

## 순서
1. **`data/effects/review/REVIEW_RULES.md`를 끝까지 읽는다.** 판정 기준·오류 유형·출력 형식이 거기 있다. (읽지 않고 시작하면 결과를 쓸 수 없다.)
2. **`data/effects/orders/LITE_RULES.md`를 끝까지 읽는다.** 허용 값(trigger/target/operation/duration)과 확정 규칙이 거기 있다.
3. 이 파일 아래의 ID 블록을 **위에서부터 하나씩** 읽는다. 블록마다 REVIEW_RULES 3장의 순서(원문 조각 나누기 → 조각마다 대응 줄 찾기 → 줄 점검 → 판정)를 **실제로 수행**한다. 코드·키워드 검색으로 자동 판정하지 않는다.
4. ID마다 판정 한 줄을 `data/effects/review/results/REVIEW_039_verdict.csv`에 쓴다 (OK / FIX / ASK).
5. FIX인 ID는 **그 ID의 줄 전체를 고친 버전**으로 `data/effects/review/results/REVIEW_039_fixrows.csv`에 쓴다 (12열 표준 형식, REVIEW_RULES 6장).
6. 제출 전에 REVIEW_RULES 8장의 자체 점검을 한다.
7. `data/effects/PROGRESS.md` 맨 아래에 한 줄 추가하고, 작업 브랜치 `chatgpt-workspace`에만 저장한다(`main`은 읽기 전용). 그다음 **멈추고** 보고한다. 다음 주문서는 사용자가 지시할 때만 시작한다.

- 결과 파일 1: `data/effects/review/results/REVIEW_039_verdict.csv`
- 결과 파일 2: `data/effects/review/results/REVIEW_039_fixrows.csv` (FIX가 하나도 없으면 헤더만 있는 파일)
- 보고 형식(한 줄): `REVIEW_039 완료. ID 58/58, OK a / FIX b / ASK c, 불확실: X0….`
- 이 파일에 있는 ID만 다룬다. 다른 ID·다른 파일의 내용을 가져와 섞지 않는다.

## 줄 표기법
현재 줄은 `r번호 | source_span | trigger | condition | cost | target | operation | value | duration | confidence | note` 순서다. `∅`는 빈칸이다. 원문의 `/`는 카드 위 줄바꿈 자리이므로 문장을 이어서 읽는다.

---

### X00489 | 화염의핵 | 인첸트 | 카드 1장
- 효과문: 슬롯 유닛 파괴 후 파괴된 / 유닛과 이름수가 같은 아 / 군 백필드 지형1의 생성 / 무소울을 영구히 1 증가.
- 능력_규칙설명: ▶ 엘레멘탈도어 인첸트 발동시 화염의핵 인첸트로 변경됩니다. 해당턴에 화염의핵 인첸트는 발동하지 않습니다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 슬롯 유닛 파괴 | on_enchant | ∅ | ∅ | slot_unit | destroy | ∅ | instant | high | 인첸트1210(Opus)
  - r2 | 이름수가 같은 아군 백필드 지형1의 생성무소울을 영구히 1 증가 | on_enchant | 파괴된 유닛과 이름수가 같은 지형 | ∅ | ally_backfield_terrain | generate_soul | no_soul_production=+1;count=1 | permanent | high | 인첸트1210(Opus)
  - r3 | 엘레멘탈도어 인첸트 발동시 화염의핵 인첸트로 변경됩니다 | on_enchant | 엘레멘탈도어로 바뀐 턴 | ∅ | slot_enchant | other | rule=해당 턴에는 발동하지 않음 | n_turns:1 | medium | 규칙설명; 인첸트1210(Opus)

### X00500 | 카핀케이지 | 인첸트 | 카드 1장
- 효과문: 슬롯 유닛과 적 필드 유닛 / 1,2,3의 레벨을 각각 비교 / 하여 해당 슬롯 유닛 레벨 / 이하이면 차이만큼 적 필 / 드유닛 1,2,3의 AP감소.
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 차이만큼 적 필드유닛 1,2,3의 AP감소 | on_enchant | 각 적 유닛 레벨 ≤ 슬롯 유닛 레벨 | ∅ | enemy_field_unit_1 | modify_stats | ap=-(슬롯 레벨-대상 레벨) | n_turns:1 | medium | 인첸트1210(Opus)
  - r2 | 차이만큼 적 필드유닛 1,2,3의 AP감소 | on_enchant | 각 적 유닛 레벨 ≤ 슬롯 유닛 레벨 | ∅ | enemy_field_unit_2 | modify_stats | ap=-(슬롯 레벨-대상 레벨) | n_turns:1 | medium | 인첸트1210(Opus)
  - r3 | 차이만큼 적 필드유닛 1,2,3의 AP감소 | on_enchant | 각 적 유닛 레벨 ≤ 슬롯 유닛 레벨 | ∅ | enemy_field_unit_3 | modify_stats | ap=-(슬롯 레벨-대상 레벨) | n_turns:1 | medium | 인첸트1210(Opus)

### X00510 | 번트루인 | 인첸트 | 카드 1장
- 효과문: 슬롯 마법 레벨만큼의 아 / 군 핸드유닛은 NCS소울의 / 지옥행인으로 교체한다.
- 능력_규칙설명: ★ 지옥행인 : ●, 일반공격, 장비, 0+C2/ 0/ 3.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | NCS소울의지옥행인으로 교체 | on_enchant | 슬롯 카드가 마법; 대상 수=슬롯 마법 레벨 | ∅ | ally_hand_all | transform_card | card=지옥행인(NCS);count=슬롯 마법 레벨;scope=아군 핸드 유닛 | instant | medium | 인첸트1210(Opus)

### X00514 | 새벽의모래 | 인첸트 | 카드 1장
- 효과문: 슬롯 카드와 종류가 같은 / 적 핸드 카드 전체 레벨이 / 슬롯 카드 레벨의 절반만 / 큼(올림) 감소. 최소 1레벨.
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 레벨이슬롯 카드 레벨의 절반만큼(올림) 감소 | on_enchant | 적 핸드 카드 중 슬롯 카드와 종류가 같은 것 | ∅ | enemy_hand_all | modify_level | level=-ceil(슬롯 레벨/2);min=1 | hand_then_1turn | medium | 핸드 규칙; 인첸트1210(Opus)

### X00545 | 부유마법진 | 인첸트 | 카드 1장
- 효과문: 슬롯 카드와 종류가 동일한 / 아군 핸드 카드는 소환 유 / 소울이 1씩 증가한다.
- 능력_규칙설명: ▶ 소환 유소울의 경우 관련 카드의 속성 유소울로 레벨이 오름을 지칭합니다. / ex) 빛테두리의 이벤트 카드인 ncs 유닛에게 부유마법진을 사용하는 경우 빛 유소울이 증가합니다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 아군 핸드 카드는 소환 유소울이 1씩 증가 | on_enchant | 슬롯 카드와 종류가 같은 아군 핸드 카드 | ∅ | ally_hand_all | modify_level | summon_soul=+1(카드 속성 유소울) | hand_then_1turn | medium | 핸드 규칙; 인첸트1210(Opus)

### X00555 | 플로팅에톨 | 인첸트 | 카드 1장
- 효과문: 슬롯 카드와 동일한 카드가 / 아군 필드나 소각장에 존재 / 시, 필드와 소각장에 존재 / 하는 해당 카드를 모두 게 / 임에서 삭제.
- 능력_규칙설명: ▶ 삭제 : 삭제된 카드는 소각장으로 가지 않고 해당 게임에서 제외된다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 필드와 소각장에 존재하는 해당 카드를 모두 게임에서 삭제 | on_enchant | 슬롯 카드와 같은 카드가 아군 필드/소각장에 있음 | ∅ | other | destroy | scope=아군 필드·소각장의 같은 카드;mode=게임에서 제외 | instant | medium | 인첸트1210(Opus)

### X00568 | 헬스펙트럼 | 인첸트 | 카드 1장
- 효과문: 슬롯 유닛 HP-2, 적 필드 / 유닛 1 HP-3, 아군 필드 유 / 닛 2 HP-4.. 순으로 아군 / 적군 순차적으로 데미지.
- 능력_규칙설명: ▶ 아래와 같이 데미지가 적용되며, 다음 단계 데미지를 줄 수 없을 경우에는 진행이 멈추게 됩니다. / * 슬롯 유닛 HP-2, 적 필드 유닛 1 HP-3. / * 아군 필드 유닛 2 HP-4, 적 필드 유닛 2 HP-5. / * 아군 필드 유닛 3 HP-6, 적 필드 유닛 3 HP-7. / * 아군 필드 유닛 4 HP-8, 적 필드 유닛 4 HP-9. / * 아군 필드 유닛 5 HP-10, 적 필드 유닛 5 HP-11. / ▶ 슬롯 카드가 유닛이 아닐 경우에는 데미지가 시작되지 않습니다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 슬롯 유닛 HP-2, 적 필드유닛 1 HP-3, 아군 필드 유닛 2 HP-4 | on_enchant | 슬롯 카드가 유닛; 다음 단계 불가 시 멈춤 | ∅ | slot_unit | deal_damage | hp=2 | instant | high | 이후 적1 -3, 아군2 -4, 적2 -5 … 아군5 -10, 적5 -11; 인첸트1210(Opus)
  - r2 | 적 필드유닛 1 HP-3 | on_enchant | ∅ | ∅ | enemy_field_unit_1 | deal_damage | hp=3;step=2 | instant | high | 인첸트1210(Opus)
  - r3 | 아군 필드 유닛 2 HP-4 | on_enchant | ∅ | ∅ | ally_field_unit_2 | deal_damage | hp=4;step=3 | instant | high | 인첸트1210(Opus)
  - r4 | 아군적군 순차적으로 데미지 | on_enchant | 4단계 이후: 적2 -5, 아군3 -6, 적3 -7, 아군4 -8, 적4 -9, 아군5 -10, 적5 -11 | ∅ | other | deal_damage | sequence=계속 | instant | medium | 인첸트1210(Opus)

### X00576 | 고운모래늪 | 인첸트 | 카드 1장
- 효과문: 슬롯 유닛이 비스트 종족 / 유닛이면 자신 레벨을 HP로 / 하여 *기호 부여 후 행동불 / 능. 아군 필드 맨 뒤에 미 / 어캣종족 유닛 1소환(랜덤)
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 자신 레벨을 HP로하여 *기호 부여 후 행동불능 | on_enchant | 슬롯 유닛이 비스트 종족 | ∅ | slot_unit | set_stats | hp=*자신 레벨 | n_turns:1 | medium | HP 고정 기호; 인첸트1210(Opus)
  - r2 | 자신 레벨을 HP로하여 *기호 부여 후 행동불능 | on_enchant | 슬롯 유닛이 비스트 종족 | ∅ | slot_unit | apply_status | status=행동불능 | n_turns:1 | high | 인첸트1210(Opus)
  - r3 | 아군 필드 맨 뒤에 미어캣종족 유닛 1소환(랜덤) | on_enchant | 슬롯 유닛이 비스트 종족 | ∅ | other | create_card | card=랜덤 미어캣;position=아군 필드 맨 뒤 | instant | high | 인첸트1210(Opus)

### X00582 | 스타스톤 | 인첸트 | 카드 1장
- 효과문: 슬롯 카드 유소울수 번호의 / 적 필드슬롯 유닛 AP는 슬 / 롯번호만큼 증가, 무소울수 / 번호의 아군 필드슬롯 유닛 / HP는 슬롯번호만큼 감소.
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 적 필드슬롯 유닛 AP는 슬롯번호만큼 증가 | on_enchant | 적 필드 슬롯 번호 = 슬롯 카드 유소울 수 | ∅ | other | modify_stats | ap=+슬롯 번호;scope=적 필드 해당 슬롯 | n_turns:1 | medium | 인첸트1210(Opus)
  - r2 | 아군 필드슬롯 유닛HP는 슬롯번호만큼 감소 | on_enchant | 아군 필드 슬롯 번호 = 슬롯 카드 무소울 수 | ∅ | other | modify_stats | hp=-슬롯 번호;scope=아군 필드 해당 슬롯 | n_turns:1 | medium | 인첸트1210(Opus)

### X00586 | 범람원 | 인첸트 | 카드 1장
- 효과문: 슬롯 카드의 속성과 다른, / 아군 적군 유소울을 생성하 / 는 백필드 지형 1은 생성 / 유소울을 제거하고, 생성 / 무소울은 1이 된다.
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 생성유소울을 제거하고, 생성무소울은 1이 된다 | on_enchant | 슬롯 카드 속성과 다른 유소울을 생성하는 아군·적군 백필드 지형 1 | ∅ | other | convert_soul | terrain_soul=유소울 제거;no_soul=1 | permanent | medium | 기간 표시 없으나 지형 변경; 인첸트1210(Opus)

### X00594 | 소울케이지 | 인첸트 | 카드 1장
- 효과문: 슬롯카드 레벨만큼 아군 소 / 각장 카드 소각. 소각한 카 / 드 수만큼 다음턴 암흑소울 / 생성. 아군 필드 다음 슬롯 / 에 소울케이지를 복사 장착.
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 슬롯카드 레벨만큼 아군 소각장 카드 소각 | on_enchant | ∅ | ∅ | ally_discard_pile | discard_card | count=슬롯 카드 레벨;mode=게임 제외 | instant | medium | 인첸트1210(Opus)
  - r2 | 소각한 카드 수만큼 다음턴 암흑소울생성 | on_enchant | ∅ | ∅ | own_player | generate_soul | dark_soul=+소각한 수;when=다음턴 | n_turns:1 | high | 인첸트1210(Opus)
  - r3 | 아군 필드 다음 슬롯에 소울케이지를 복사 장착 | on_enchant | ∅ | ∅ | slot_enchant | create_card | card=소울케이지 복사;destination=아군 다음 슬롯 | instant | high | 인첸트1210(Opus)

### X00599 | 어금니무덤 | 인첸트 | 카드 1장
- 효과문: 슬롯 카드와 이름수가 같은 / 아군 소각장 맨 위 유닛1을 / 소각하고, 소각된 유닛의 / AP수치만큼 적 필드 유닛 / 1부터 AP 단계별 감소.
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 아군 소각장 맨 위 유닛1을소각 | on_enchant | 이름수가 슬롯 카드와 같은 아군 소각장 맨 위 유닛 | ∅ | ally_discard_pile | discard_card | count=1;mode=게임 제외 | instant | medium | 인첸트1210(Opus)
  - r2 | 적 필드 유닛1부터 AP 단계별 감소 | on_enchant | ∅ | ∅ | enemy_field_unit_1 | modify_stats | ap=-소각 유닛 AP;mode=적 필드 1부터 단계별 | n_turns:1 | medium | 인첸트1210(Opus)

### X00609 | 킬마크 | 인첸트 | 카드 1장
- 효과문: 슬롯 유닛이 킬 없으면 1킬 / 부여. 킬 있으면 킬 수=0, / 감소된 킬 수만큼 슬롯 번 / 호를 더하여 킬마크 카드 / 이동. 킬마크의 유지턴수가 / 0이 되면 위치한 슬롯 번호 / 로 적필드 유닛 전체 HP-.
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 슬롯 유닛이 킬 없으면 1킬부여 | on_enchant | 킬 0 | ∅ | slot_unit | modify_stats | kill=+1 | n_turns:1 | medium | 인첸트1210(Opus)
  - r2 | 킬 있으면 킬 수=0 | on_enchant | 킬 ≥1 | ∅ | slot_unit | reset_kill_count | ∅ | instant | high | 인첸트1210(Opus)
  - r3 | 감소된 킬 수만큼 슬롯 번호를 더하여 킬마크 카드이동 | on_enchant | 킬 ≥1 | ∅ | slot_enchant | move_card | destination=현재 슬롯+감소 킬수 | instant | high | 인첸트1210(Opus)
  - r4 | 킬마크의 유지턴수가0이 되면 위치한 슬롯 번호로 적필드 유닛 전체 HP- | on_enchant_expire | ∅ | ∅ | all_enemies | deal_damage | hp=킬마크 슬롯 번호 | instant | high | 인첸트1210(Opus)

### X00613 | 파이널스팅 | 인첸트 | 카드 1장
- 효과문: 슬롯 유닛의 AP/HP=1이 되 / 고 감소된 수치의 합으로 / 적필드 유닛 1부터 최대 3 / 까지 공방체 단계별 데미지
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 슬롯 유닛의 APHP=1이 되고 | on_enchant | ∅ | ∅ | slot_unit | set_stats | ap=1;hp=1 | n_turns:1 | high | 인첸트1210(Opus)
  - r2 | 적필드 유닛 1부터 최대 3까지 공방체 단계별 데미지 | on_enchant | 값=감소된 AP+HP | ∅ | enemy_field_unit_1 | deal_damage | staged=감소 수치합;spread=적 1부터 최대 3 | instant | medium | 인첸트1210(Opus)

### X00616 | 왕좌의증표 | 인첸트 | 카드 1장
- 효과문: 슬롯 유닛의 코인을 모두 / 제거하고 감소된 코인 수만 / 큼 아군 핸드 유닛 1의 코 / 인수 증가(최대5)
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 슬롯 유닛의 코인을 모두제거 | on_enchant | ∅ | ∅ | slot_unit | modify_coin | coin_count=0 | n_turns:1 | high | 인첸트1210(Opus)
  - r2 | 아군 핸드 유닛 1의 코인수 증가(최대5) | on_enchant | ∅ | ∅ | ally_hand_unit_one | modify_coin | coin_count=+제거한 수;max=5 | hand_then_1turn | medium | 핸드 규칙; 인첸트1210(Opus)

### X00618 | 무감각증 | 인첸트 | 카드 1장
- 효과문: 슬롯 유닛이 자이언트 종족 / 이면 적 필드 4레벨 이상 / 유닛 1의 레벨은 1로 변경 / 되고 감소된 수치만큼 공체 / 가 감소한다.
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 적 필드 4레벨 이상유닛 1의 레벨은 1로 변경 | on_enchant | 슬롯 유닛이 자이언트 종족 | ∅ | enemy_field_unit_1 | modify_level | level=1;pick=4레벨 이상 적 유닛1 | n_turns:1 | medium | 인첸트1210(Opus)
  - r2 | 감소된 수치만큼 공체가 감소 | on_enchant | ∅ | ∅ | enemy_field_unit_1 | modify_stats | ap=-감소 레벨;hp=-감소 레벨 | n_turns:1 | medium | 인첸트1210(Opus)

### X00627 | 독성포자 | 인첸트 | 카드 1장
- 효과문: 슬롯 카드의 유소울 수에 / 해당하는 아군 백필드 지형 / 의 생성 무소울로 적 필드 / 유닛 1,2에게 HP데미지.
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 적 필드유닛 1,2에게 HP데미지 | on_enchant | 값=슬롯 유소울 수번째 아군 백필드 지형의 생성 무소울 | ∅ | enemy_field_unit_1 | deal_damage | hp=해당 지형 생성 무소울 | instant | medium | 인첸트1210(Opus)
  - r2 | 적 필드유닛 1,2에게 HP데미지 | on_enchant | ∅ | ∅ | enemy_field_unit_2 | deal_damage | hp=해당 지형 생성 무소울 | instant | medium | 인첸트1210(Opus)

### X00628 | 아단스의숲 | 인첸트 | 카드 1장
- 효과문: 슬롯 유닛이 엘프종족이면 / 아군 백필드 맨 뒤에 위치 / 한 넝쿨숲의 슬롯 번호가 / 해당 엘프 유닛의 공체가 / 된다.
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 넝쿨숲의 슬롯 번호가해당 엘프 유닛의 공체가된다 | on_enchant | 슬롯 유닛이 엘프 종족 | ∅ | slot_unit | set_stats | ap=hp=아군 백필드 맨 뒤 넝쿨숲 슬롯 번호 | n_turns:1 | medium | 인첸트1210(Opus)

### X00629 | 붕괴지역 | 인첸트 | 카드 1장
- 효과문: 슬롯 유닛의 유소울 수와 / 동일한 수의 유소울을 생성 / 하고 무소울을 1이상 생성 / 하는 아군 백필드 지형 1의 / 생성 무소울 수는 슬롯유닛 / 의 유지비 수의 절반(올림) / 이 된다.
- 능력_규칙설명: ▶ 아군 백필드 지형1의 생성유소울과 동일한 수의 유소울을 가지는 유닛이 붕괴지역 위에 있어야 발동됩니다, 예를 들면 아군 백필드1에 요새가 있고 붕괴지역 위에 실드가디언(금유솔1 무솔3의 4레벨 유닛)이 존재하는 경우 요새의 생성소울이 2가 됩니다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 생성 무소울 수는 슬롯유닛의 유지비 수의 절반(올림)이 된다 | on_enchant | 슬롯 유닛 유소울 수 = 지형 생성 유소울 수; 지형 무소울 ≥1 | ∅ | ally_backfield_terrain | convert_soul | no_soul_production=ceil(슬롯 유지비/2);count=1 | permanent | medium | 지형 변경, 기간 표시 없음; 인첸트1210(Opus)

### X00643 | 군사야영지 | 인첸트 | 카드 1장
- 효과문: 슬롯 유닛을 아군 필드 유닛수만 / 큼의 유소울과 적 필드 유닛수만 / 큼의 무소울을 지닌 아군 소각장 / 맨위 장비유닛으로 교체.
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 아군 소각장맨위 장비유닛으로 교체 | on_enchant | ∅ | ∅ | slot_unit | transform_card | card=아군 소각장 맨 위 장비유닛;soul=유소울 아군 필드 유닛 수+무소울 적 필드 유닛 수 | instant | medium | 인첸트1210(Opus)

### X00651 | 갈망의묘지 | 인첸트 | 카드 1장
- 효과문: 슬롯 유닛이 좀비 종족 유닛일 경 / 우 적 핸드 최고 레벨 유닛 1을 / 슬롯 유닛으로 교체하고 슬롯 좀 / 비종족 유닛 AP/HP +1. 교체된 적 / 핸드 유닛은 NCS소울로 교체.
- 능력_규칙설명: ▶ 상대 핸드에 유닛이 없어서 교체가 이루어지지 않는 경우에는 ap/hp+1 효과가 발동되지 않습니다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 적 핸드 최고 레벨 유닛 1을슬롯 유닛으로 교체 | on_enchant | 슬롯 유닛이 좀비 종족 | ∅ | slot_unit | move_card | swap_with=적 핸드 최고레벨 유닛1 | instant | medium | 인첸트1210(Opus)
  - r2 | 슬롯 좀비종족 유닛 APHP +1 | on_enchant | 교체 성공 시 | ∅ | slot_unit | modify_stats | ap=+1;hp=+1 | n_turns:1 | high | 인첸트1210(Opus)
  - r3 | 교체된 적핸드 유닛은 NCS소울로 교체 | on_enchant | ∅ | ∅ | enemy_hand_unit_one | convert_soul | to=NCS | permanent | medium | 인첸트1210(Opus)

### X00687 | 화염지대확산 | 인첸트 | 카드 1장
- 효과문: 슬롯 엘레멘탈 종족 유닛 유소울 / 만큼의 적 필드 유닛에게 핸드 지 / 형 1의 이름 수 -1로 HP 데미지 / 후 해당 지형 파괴.
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 핸드 지형 1의 이름 수 -1로 HP 데미지 | on_enchant | 슬롯 엘레멘탈 종족; 대상 수=슬롯 유소울 수 | ∅ | all_enemies | deal_damage | hp=핸드 지형1 이름수-1;count=슬롯 유소울 수 | instant | medium | 인첸트1210(Opus)
  - r2 | 해당 지형 파괴 | on_enchant | ∅ | ∅ | ally_hand_card_one | destroy | card=아군 핸드 지형1 | instant | high | 인첸트1210(Opus)

### X00689 | 탐식의호수 | 인첸트 | 카드 1장
- 효과문: 슬롯유닛과 레벨의 홀짝이 일치 / 하는 아군 적군 지형제외 핸드 / 카드 전체 무소울 1씩 증가.
- 능력_규칙설명: ▶ 최대 10레벨까지 증가됩니다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 지형제외 핸드카드 전체 무소울 1씩 증가 | on_enchant | 레벨 홀짝이 슬롯 유닛과 같은 아군·적군 핸드 카드(지형 제외), 최대 10레벨 | ∅ | ally_hand_all | modify_level | no_soul=+1 | hand_then_1turn | medium | 핸드 규칙; 인첸트1210(Opus)
  - r2 | 지형제외 핸드카드 전체 무소울 1씩 증가 | on_enchant | ∅ | ∅ | enemy_hand_all | modify_level | no_soul=+1 | hand_then_1turn | medium | 핸드 규칙; 인첸트1210(Opus)

### X00691 | 윈드프로텍터 | 인첸트 | 카드 1장
- 효과문: 슬롯 유닛이 엘프 종족 유닛이면 / DP+2 후 아군 핸드 엘프 종족 유 / 닛수만큼의 적 필드 유닛 AP에 / ★기호 부여.
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | DP+2 | on_enchant | 슬롯 유닛이 엘프 종족 | ∅ | slot_unit | modify_stats | dp=+2 | n_turns:1 | high | 인첸트1210(Opus)
  - r2 | 적 필드 유닛 AP에★기호 부여 | on_enchant | 대상 수=아군 핸드 엘프 유닛 수 | ∅ | all_enemies | set_symbol | ap_symbol=★;count=아군 핸드 엘프 수 | n_turns:1 | medium | 인첸트1210(Opus)

### X00693 | 진영붕괴 | 인첸트 | 카드 1장
- 효과문: 슬롯 마법 카드의 무소울 수 만큼 / 의 아군 적군 마주보는 핸드 카드 / 는 서로 무소울을 교체.
- 능력_규칙설명: ▶ 무소울 교환으로 이루어진 카드의 레벨은 최대 10 최소 1이 된다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 아군 적군 마주보는 핸드 카드는 서로 무소울을 교체 | on_enchant | 슬롯 마법 무소울 수만큼의 핸드 칸 | ∅ | ally_hand_all | modify_level | swap_no_soul_with=마주보는 적 핸드 카드;min=1;max=10 | hand_then_1turn | medium | 핸드 규칙; 인첸트1210(Opus)

### X00699 | 저주의마법진 | 인첸트 | 카드 1장
- 효과문: 슬롯 유닛과 아군 필드 최고레벨 / 유닛의 자리를 교체 후 교체 된 / 최고 레벨 유닛은 자신의 이름수 / 만큼 AP/DP 감소.
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 아군 필드 최고레벨유닛의 자리를 교체 | on_enchant | ∅ | ∅ | slot_unit | move_card | swap_with=아군 필드 최고레벨 유닛 | instant | high | 인첸트1210(Opus)
  - r2 | 최고 레벨 유닛은 자신의 이름수만큼 APDP 감소 | on_enchant | ∅ | ∅ | ally_field_unit_1 | modify_stats | ap=-이름수;dp=-이름수;pick=교체된 최고레벨 유닛 | n_turns:1 | medium | 인첸트1210(Opus)

### X00704 | 물의도서관 | 인첸트 | 카드 1장
- 효과문: 슬롯 유닛의 이름수만큼 아군 소 / 각장의 지형이 아닌 카드를 소각 / 하고 소각한 수 만큼 다음턴 물 / 소울 추가 생성
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 아군 소각장의 지형이 아닌 카드를 소각 | on_enchant | 수=슬롯 유닛 이름수 | ∅ | ally_discard_pile | discard_card | count=슬롯 이름수;exclude=지형;mode=게임 제외 | instant | medium | 인첸트1210(Opus)
  - r2 | 소각한 수 만큼 다음턴 물소울 추가 생성 | on_enchant | ∅ | ∅ | own_player | generate_soul | water_soul=+소각 수;when=다음턴 | n_turns:1 | high | 인첸트1210(Opus)

### X00707 | 북적대는시장 | 인첸트 | 카드 1장
- 효과문: 슬롯 유닛과 같은 코인수를 가진 / 아군 필드 유닛 전체 코인 제거, / 코인이 제거된 아군 필드 유닛 수 / 만큼의 적 필드 유닛은 해당 유닛 / 수만큼 코인 수 증가(최대5) 해당 / 유닛수x10만큼 적필드 유닛 전체 / 코인확률 증가.
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 아군 필드 유닛 전체 코인 제거 | on_enchant | 슬롯 유닛과 코인 수가 같은 아군 필드 유닛 | ∅ | all_allies | modify_coin | coin_count=0 | n_turns:1 | high | 인첸트1210(Opus)
  - r2 | 해당 유닛수만큼 코인 수 증가(최대5) | on_enchant | 대상 수=코인 제거된 아군 유닛 수 | ∅ | all_enemies | modify_coin | coin_count=+제거 유닛 수;max=5;count=제거 유닛 수 | n_turns:1 | medium | 인첸트1210(Opus)
  - r3 | 해당유닛수x10만큼 적필드 유닛 전체코인확률 증가 | on_enchant | ∅ | ∅ | all_enemies | modify_coin | coin_rate=+제거 유닛 수×10% | n_turns:1 | high | 인첸트1210(Opus)

### X00720 | 칼립스의묘지 | 인첸트 | 카드 1장
- 효과문: 슬롯 유닛보다 레벨이 낮고 동일 / 한 종족의 아군 필드 유닛1을 파 / 괴하고, 슬롯 유닛과 동일한 종 / 족의 아군 핸드 최고레벨 유닛1 / 과 슬롯유닛의 위치를 서로 교체
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 동일한 종족의 아군 필드 유닛1을 파괴 | on_enchant | 레벨 < 슬롯 유닛 | ∅ | ally_field_unit_1 | destroy | pick=슬롯과 같은 종족·낮은 레벨 아군 유닛1 | instant | medium | 인첸트1210(Opus)
  - r2 | 아군 핸드 최고레벨 유닛1과 슬롯유닛의 위치를 서로 교체 | on_enchant | 같은 종족 | ∅ | slot_unit | move_card | swap_with=같은 종족 아군 핸드 최고레벨 유닛1 | instant | high | 인첸트1210(Opus)

### X00731 | 순교자의결계 | 인첸트 | 카드 1장
- 효과문: 슬롯유닛 소속이 노블이나 프리스 / 트면 순교상태 3턴간 부여후 해당 / 유닛 킬수 절반(내림)으로 감소.
- 능력_규칙설명: ★ 순교 상태 : 소울코스트 시 상태 보유 유닛 킬수로 아군 필드 유닛 전체 공체 증가, 상태 해제시 해당 유닛 순수한영혼 카드로 교체. / ▶ 상태가 즉시 적용됩니다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 순교상태 3턴간 부여 | on_enchant | 슬롯 유닛이 노블 또는 프리스트 소속 | ∅ | slot_unit | apply_status | status=순교 | n_turns:3 | high | 인첸트1210(Opus)
  - r2 | 해당유닛 킬수 절반(내림)으로 감소 | on_enchant | ∅ | ∅ | slot_unit | modify_stats | kill=floor(킬/2) | permanent | medium | 인첸트1210(Opus)

### X00732 | 글레이프니르 | 인첸트 | 카드 1장
- 효과문: 슬롯유닛과 아군 필드 최고레벨 / 야수 유닛 자리교체 후 해당 야수 / 유닛 행동불능.
- 능력_규칙설명: ▶ 슬롯 유닛이 아군필드 최고 레벨 야수인 경우 효과가 발동하지 않습니다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 아군 필드 최고레벨야수 유닛 자리교체 | on_enchant | 슬롯 유닛이 최고레벨 야수가 아님 | ∅ | slot_unit | move_card | swap_with=아군 필드 최고레벨 야수 | instant | high | 인첸트1210(Opus)
  - r2 | 해당 야수유닛 행동불능 | on_enchant | ∅ | ∅ | other | apply_status | status=행동불능;pick=교체된 야수 유닛 | n_turns:1 | medium | 인첸트1210(Opus)

### X00736 | 붉은유적지 | 인첸트 | 카드 1장
- 효과문: 슬롯 불속성 카드 레벨만큼 아군 / 소각장 불 마법카드 위에서부터 / 소각 후 소각된 수에 따라 특정 / 마법카드 1을 아군 필드 맨 앞에 / 소환.
- 능력_규칙설명: ▶ 소각된 마법개수에 따라 소환되는 마법. / * 1개 - 효과없음. / * 2개 - 파이어실드 : 적1 HP-2, 아군1 DP+1. / * 3개 - 히트웨이브 : 적 필드 유닛 2,1,2,1,2 HP 데미지. / * 4개이상 - 볼케이노 : 아군 백필드 지형1 파괴. 적 필드 유닛 전체 HP-3.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 아군소각장 불 마법카드 위에서부터소각 | on_enchant | 수=슬롯 불속성 카드 레벨 | ∅ | ally_discard_pile | discard_card | count=슬롯 레벨;type=불 마법;mode=게임 제외 | instant | medium | 인첸트1210(Opus)
  - r2 | 특정마법카드 1을 아군 필드 맨 앞에소환 | on_enchant | 소각 2=파이어실드, 3=히트웨이브, 4+=볼케이노 | ∅ | other | create_card | card=소각 수별 마법;position=아군 필드 맨 앞 | instant | high | 인첸트1210(Opus)

### X00744 | 검은발자취 | 인첸트 | 카드 1장
- 효과문: 슬롯 마법카드의 레벨만큼 아군필 / 드 일반공격 유닛전체 공체 증가, / 레벨만큼 핸드 일반공격 유닛전체 / 공체증가.
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 아군필드 일반공격 유닛전체 공체 증가 | on_enchant | 슬롯 카드가 마법 | ∅ | all_allies | modify_stats | ap=+슬롯 레벨;hp=+슬롯 레벨;scope=일반공격 유닛 | n_turns:1 | high | 인첸트1210(Opus)
  - r2 | 핸드 일반공격 유닛전체공체증가 | on_enchant | ∅ | ∅ | ally_hand_all | modify_stats | ap=+슬롯 레벨;hp=+슬롯 레벨;scope=일반공격 유닛 | hand_then_1turn | medium | 핸드 규칙; 인첸트1210(Opus)

### X00748 | 스컬카타콤 | 인첸트 | 카드 1장
- 효과문: 슬롯 유닛이 클레제스츄악 소속 / 이면 공방체의 기호를 모두 제거 / 하고 코인 수치는 모두 +로 변경 / 후 AP의 절반(내림)만큼 적 필드 / 맨 뒤 유닛 HP 감소.
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 공방체의 기호를 모두 제거 | on_enchant | 슬롯 유닛이 클레제스츄악 소속 | ∅ | slot_unit | remove_symbol | all | n_turns:1 | medium | 인첸트1210(Opus)
  - r2 | 코인 수치는 모두 +로 변경 | on_enchant | ∅ | ∅ | slot_unit | modify_coin | coin_sign=+ | n_turns:1 | high | 인첸트1210(Opus)
  - r3 | AP의 절반(내림)만큼 적 필드맨 뒤 유닛 HP 감소 | on_enchant | ∅ | ∅ | last_enemy_field_unit | modify_stats | hp=-floor(슬롯 AP/2) | n_turns:1 | high | 인첸트1210(Opus)

### X00749 | 사라진도시 | 인첸트 | 카드 1장
- 효과문: 슬롯 마법이 불 속성이라면, 해당 / 인챈트 카드의 유지턴 수 만큼 아 / 군 핸드 불 속성 마법카드 1의 레 / 벨 감소.
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 아군 핸드 불 속성 마법카드 1의 레벨 감소 | on_enchant | 슬롯 마법이 불 속성 | ∅ | ally_hand_card_one | modify_level | level=-이 인첸트 유지턴;pick=불 마법1 | hand_then_1turn | medium | 핸드 규칙; 인첸트1210(Opus)

### X00779 | 오로라커튼 | 인첸트 | 카드 1장
- 효과문: 슬롯카드가 유닛이면 행동불능 후 지형이 아닌 적군 핸드카드1은 행동불능된 유닛의 유소울 수치만큼 자신 속성 유소울로 레벨 증가.
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 행동불능 | on_enchant | 슬롯 카드가 유닛 | ∅ | slot_unit | apply_status | status=행동불능 | n_turns:1 | high | 인첸트1210(Opus)
  - r2 | 자신 속성 유소울로 레벨 증가 | on_enchant | 지형 아닌 적 핸드 카드1 | ∅ | enemy_hand_card_one | modify_level | attr_soul=+행동불능 유닛 유소울 수 | hand_then_1turn | medium | 핸드 규칙; 인첸트1210(Opus)

### X00791 | 핏빛만개 | 인첸트 | 카드 1장
- 효과문: 슬롯 유닛 파괴 후 아군 백필드 무소울 1을 생성하는 지형1의 생성소울을 파괴된 유닛의 속성 유소울 2와 파괴된 유닛 레벨만큼의 무소울로 변경.
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 슬롯 유닛 파괴 | on_enchant | ∅ | ∅ | slot_unit | destroy | ∅ | instant | high | 인첸트1210(Opus)
  - r2 | 지형1의 생성소울을 파괴된 유닛의 속성 유소울 2와 파괴된 유닛 레벨만큼의 무소울로 변경 | on_enchant | 무소울 1 생성 아군 백필드 지형1 | ∅ | ally_backfield_terrain | convert_soul | attr_soul=2(파괴 유닛 속성);no_soul=파괴 유닛 레벨 | permanent | medium | 지형 변경; 인첸트1210(Opus)

### X00812 | 루테인의폭포 | 인첸트 | 카드 1장
- 효과문: 슬롯 유닛이 상태를 가지고 있다면 보유 상태 모두 제거 후 제거된 상태의 수 만큼 아군 적군 필드 유닛의 상태를 제거한다.
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 보유 상태 모두 제거 | on_enchant | 슬롯 유닛에 상태 있음 | ∅ | slot_unit | remove_status | all | instant | high | 인첸트1210(Opus)
  - r2 | 제거된 상태의 수 만큼 아군 적군 필드 유닛의 상태를 제거 | on_enchant | ∅ | ∅ | other | remove_status | count=제거 수;scope=아군·적군 필드 유닛 | instant | medium | 인첸트1210(Opus)

### X00826 | 처형장 | 인첸트 | 카드 1장
- 효과문: 슬롯 유닛 행동불능. 행동불능된 유닛과 능력, 레벨이 동일한 적 필드 유닛 1파괴 후 처형장 인첸트 카드를 적 필드 1번 슬롯으로 이동.
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 슬롯 유닛 행동불능 | on_enchant | ∅ | ∅ | slot_unit | apply_status | status=행동불능 | n_turns:1 | high | 인첸트1210(Opus)
  - r2 | 능력, 레벨이 동일한 적 필드 유닛 1파괴 | on_enchant | ∅ | ∅ | enemy_field_unit_1 | destroy | pick=능력·레벨 같은 적 유닛1 | instant | medium | 인첸트1210(Opus)
  - r3 | 처형장 인첸트 카드를 적 필드 1번 슬롯으로 이동 | on_enchant | ∅ | ∅ | slot_enchant | move_card | destination=적 1번 슬롯 | instant | high | 인첸트1210(Opus)

### X00856 | 보호의박제 | 인첸트 | 카드 1장
- 효과문: 슬롯 마법 카드 행동불능 후 아군 필드 유닛 1,2에게 중급블라인드 상태 부여.
- 능력_규칙설명: ★ 중급블라인드 상태 : AP-4.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 슬롯 마법 카드 행동불능 | on_enchant | ∅ | ∅ | slot_card | apply_status | status=행동불능 | n_turns:1 | high | 인첸트1210(Opus)
  - r2 | 아군 필드 유닛 1,2에게 중급블라인드 상태 부여 | on_enchant | 기간 표시 없음 | ∅ | ally_field_unit_1 | apply_status | status=중급블라인드 | n_turns:1 | medium | 인첸트1210(Opus)
  - r3 | 아군 필드 유닛 1,2에게 중급블라인드 상태 부여 | on_enchant | ∅ | ∅ | ally_field_unit_2 | apply_status | status=중급블라인드 | n_turns:1 | medium | 인첸트1210(Opus)

### X00857 | 기도실 | 인첸트 | 카드 1장
- 효과문: 슬롯 카드가 빛 유소울 보유 유닛이면 아군소각장 위에서부터 5장 삭제후 맨 위의 빛 속성 마법과 교체. 해당 마법 카드 행동불능.
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 아군소각장 위에서부터 5장 삭제 | on_enchant | 슬롯 카드가 빛 유소울 보유 유닛 | ∅ | ally_discard_pile | destroy | count=5;mode=게임에서 제외;order=위에서부터 | instant | high | 인첸트1210(Opus)
  - r2 | 맨 위의 빛 속성 마법과 교체 | on_enchant | ∅ | ∅ | slot_unit | transform_card | card=아군 소각장 맨 위 빛 마법 | instant | medium | 인첸트1210(Opus)
  - r3 | 해당 마법 카드 행동불능 | on_enchant | ∅ | ∅ | slot_card | apply_status | status=행동불능 | n_turns:1 | high | 인첸트1210(Opus)

### X00885 | 질투의연회장 | 인첸트 | 카드 1장
- 효과문: 슬롯카드 레벨과 질투의연회장 인첸트 유지턴 수의 합이 홀수면 아군 필드 카드1 파괴. 짝수면 적군 필드 카드 1 파괴.
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 홀수면 아군 필드 카드1 파괴 | on_enchant | 슬롯 레벨+유지턴 홀수 | ∅ | ally_field_unit_1 | destroy | pick=아군 필드 카드1 | instant | medium | 인첸트1210(Opus)
  - r2 | 짝수면 적군 필드 카드 1 파괴 | on_enchant | 짝수 | ∅ | enemy_field_unit_1 | destroy | pick=적 필드 카드1 | instant | medium | 인첸트1210(Opus)

### X00943 | 다크포탈 | 인첸트 | 카드 1장
- 효과문: 슬롯 카드가 유닛이고, 아군 소각 / 장 수가 적 소각장 수 이하이면 / 그 차이만큼 아군 소각장에 망각 / 의술 카드 생성하고, 아군 소각장 / 수가 더 많으면 차이만큼 적 필드 / 유닛1 공체감소, 유닛2 AP감소 후 / 아군소각장 절반(올림)으로 줄임.
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 그 차이만큼 아군 소각장에 망각의술 카드 생성 | on_enchant | 슬롯 유닛; 아군 소각장 수 ≤ 적 | ∅ | ally_discard_pile | create_card | card=망각의술;count=차이 | instant | high | 인첸트1210(Opus)
  - r2 | 차이만큼 적 필드유닛1 공체감소 | on_enchant | 아군 소각장 수가 더 많음 | ∅ | enemy_field_unit_1 | modify_stats | ap=-차이;hp=-차이 | n_turns:1 | high | 인첸트1210(Opus)
  - r3 | 유닛2 AP감소 | on_enchant | ∅ | ∅ | enemy_field_unit_2 | modify_stats | ap=-차이 | n_turns:1 | high | 인첸트1210(Opus)
  - r4 | 아군소각장 절반(올림)으로 줄임 | on_enchant | ∅ | ∅ | ally_discard_pile | discard_card | keep=ceil(수/2);mode=게임 제외 | instant | medium | 인첸트1210(Opus)

### X00951 | 가로등 | 인첸트 | 카드 1장
- 효과문: 슬롯 카드와 아군 백필드 지형 1 / 을 파괴한 후 슬롯 카드와 동일한 / 종류의 적군 필드 카드 1을 파괴.
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 슬롯 카드와 아군 백필드 지형 1을 파괴 | on_enchant | ∅ | ∅ | slot_card | destroy | ∅ | instant | high | 인첸트1210(Opus)
  - r2 | 아군 백필드 지형 1을 파괴 | on_enchant | ∅ | ∅ | ally_backfield_terrain | destroy | count=1 | instant | high | 인첸트1210(Opus)
  - r3 | 동일한종류의 적군 필드 카드 1을 파괴 | on_enchant | ∅ | ∅ | enemy_field_unit_1 | destroy | pick=슬롯과 같은 종류 적 필드 카드1 | instant | medium | 인첸트1210(Opus)

### X00982 | 이동유사 | 인첸트 | 카드 1장
- 효과문: 슬롯 카드가 사막왕국 소속 유닛 / 이면, 고정과 하향기호를 모두 제 / 거하고 짝수 레벨은 상급 강화상 / 태, 홀수 레벨은 중급 강화상태를 / 2턴간 부여한다.
- 능력_규칙설명: ★ 상급강화 상태 : AP/DP/HP+1, 코인+1, 코인확률+10%. / ★ 중급강화 상태 : AP/HP+2 DP+1.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 고정과 하향기호를 모두 제거 | on_enchant | 슬롯 사막왕국 소속 | ∅ | slot_unit | remove_symbol | symbols=고정·하향 | n_turns:1 | medium | 인첸트1210(Opus)
  - r2 | 짝수 레벨은 상급 강화상태, 홀수 레벨은 중급 강화상태를2턴간 부여 | on_enchant | ∅ | ∅ | slot_unit | apply_status | status=짝수 상급강화/홀수 중급강화 | n_turns:2 | high | 인첸트1210(Opus)

### X01012 | 주인없는묘 | 인첸트 | 카드 1장
- 효과문: 슬롯 카드를 파괴하고, 파괴된 카 / 드레벨 절반(올림) 만큼의 배틀프 / 리스트N 유닛을 아군 필드 빈공간 / 에 소환. 이런식으로 소환된 유닛 / 수×5 만큼 아군 소각장 카드 소각
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 슬롯 카드를 파괴 | on_enchant | ∅ | ∅ | slot_card | destroy | ∅ | instant | high | 인첸트1210(Opus)
  - r2 | 배틀프리스트N 유닛을 아군 필드 빈공간에 소환 | on_enchant | 수=ceil(파괴 레벨/2) | ∅ | ally_empty_slot | create_card | card=배틀프리스트N;count=ceil(레벨/2) | instant | high | 인첸트1210(Opus)
  - r3 | 소환된 유닛수×5 만큼 아군 소각장 카드 소각 | on_enchant | ∅ | ∅ | ally_discard_pile | discard_card | count=소환 수×5;mode=게임 제외 | instant | medium | 인첸트1210(Opus)

### X01052 | 오아시스생성 | 인첸트 | 카드 1장
- 효과문: 슬롯 유닛이 대지 속성 유닛이면, / 아군 백필드 오아시스 지형 수 절 / 반(올림)만큼 아군 LP 증가하고, / 다음 턴 대지소울과 턴 증가.
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 아군 LP 증가 | on_enchant | 슬롯 대지; 값=ceil(오아시스 수/2) | ∅ | own_player | modify_lp | lp=+ceil(오아시스 수/2) | instant | high | 인첸트1210(Opus)
  - r2 | 다음 턴 대지소울과 턴 증가 | on_enchant | ∅ | ∅ | own_player | generate_soul | earth_soul=+ceil(오아시스 수/2);when=다음턴 | n_turns:1 | medium | 인첸트1210(Opus)
  - r3 | 다음 턴 대지소울과 턴 증가 | on_enchant | ∅ | ∅ | game | modify_game_turn | turn=+ceil(오아시스 수/2);when=다음턴 | instant | medium | 인첸트1210(Opus)

### X01078 | 백색의동상 | 인첸트 | 카드 1장
- 효과문: 슬롯 유닛과 장착한 아이템의 레 / 벨이 동일한 경우, 슬롯유닛 AP/ HP을 2배로 증가 후 슬롯 유닛 / 레벨을 1감소.(무소울부터 감소)
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 슬롯유닛 APHP을 2배로 증가 | on_enchant | 슬롯 레벨 = 장착 아이템 레벨 | ∅ | slot_unit | modify_stats | ap=×2;hp=×2 | n_turns:1 | high | 인첸트1210(Opus)
  - r2 | 슬롯 유닛레벨을 1감소 | on_enchant | 무소울부터 | ∅ | slot_unit | modify_level | level=-1 | n_turns:1 | medium | 인첸트1210(Opus)

### X01092 | 칠종칠금 | 인첸트 | 카드 1장
- 효과문: 슬롯 유닛의 DP가 20이하면 만취상 / 태를 부여하고, 슬롯 유닛의 DP가 / 30이상이면 만취상태와 망각상태를 / 2턴간 부여.
- 능력_규칙설명: ★ 만취 상태 : AP-3, DP-2, HP+1, 코인확률 +20%. / ★ 망각 상태 : 일반공격기술 부여, C-1.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 만취상태를 부여 | on_enchant | DP ≤20 | ∅ | slot_unit | apply_status | status=만취 | n_turns:1 | medium | 기간 표시 없음; 인첸트1210(Opus)
  - r2 | 만취상태와 망각상태를2턴간 부여 | on_enchant | DP ≥30 | ∅ | slot_unit | apply_status | status=만취,망각 | n_turns:2 | high | 인첸트1210(Opus)

### X01093 | 낙양의어둠 | 인첸트 | 카드 1장
- 효과문: 슬롯 군웅 소속유닛이 장착한 대 / 지 혹은 무속성 아이템의 레벨만 / 큼 적 필드 유닛1, 2의 AP/HP를 / 각각 감소시킨다. (최대5) / ※ 발동시 장착된 아이템이 군웅 / 소속이면 장착 아이템 레벨 +2만 / 큼 적 필드 유닛 1,2의 AP/HP를 / 각각 감소시킨다. (최대5)
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 적 필드 유닛1, 2의 APHP를각각 감소 | on_enchant | 슬롯 군웅; 값=대지·무속성 아이템 레벨(최대5) | ∅ | enemy_field_unit_1 | modify_stats | ap=-min(아이템 레벨,5);hp=-같음 | n_turns:1 | high | 인첸트1210(Opus)
  - r2 | 적 필드 유닛1, 2의 APHP를각각 감소 | on_enchant | ∅ | ∅ | enemy_field_unit_2 | modify_stats | ap=-min(아이템 레벨,5);hp=-같음 | n_turns:1 | high | 인첸트1210(Opus)
  - r3 | 장착 아이템 레벨 +2만큼 적 필드 유닛 1,2의 APHP를각각 감소 | on_enchant | 군웅 아이템 장착 | ∅ | enemy_field_unit_1 | modify_stats | ap=-min(레벨+2,5);hp=-같음;replaces=위 값 | n_turns:1 | medium | 인첸트1210(Opus)
  - r4 | 장착 아이템 레벨 +2만큼 적 필드 유닛 1,2의 APHP를각각 감소 | on_enchant | ∅ | ∅ | enemy_field_unit_2 | modify_stats | ap=-min(레벨+2,5);hp=-같음;replaces=위 값 | n_turns:1 | medium | 인첸트1210(Opus)

### X01098 | 역병지대 | 인첸트 | 카드 1장
- 효과문: 슬롯 카드가 암흑속성 유닛이면, / 아군 백필드 영혼의집결지의 생성 / 무소울 1 증가 후 슬롯 유닛의 유 / 지비가 1 증가한다. / (아군 백필드 영혼의집결지가 없 / 으면 유지비 증가 없음)
- 능력_규칙설명: ※ (구)영혼의집결지와 인첸트(역병지대) 사용시, 매직랜드인 영혼의집결지는 매직랜드로서의 기능이 발동되지 않습니다.(생성 무소울만 증가)
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 영혼의집결지의 생성무소울 1 증가 | on_enchant | 슬롯 암흑 유닛; 영혼의집결지 있음 | ∅ | ally_backfield_terrain | generate_soul | no_soul_production=+1;pick=영혼의집결지 | permanent | medium | 지형 변경; 인첸트1210(Opus)
  - r2 | 슬롯 유닛의 유지비가 1 증가 | on_enchant | ∅ | ∅ | slot_unit | modify_upkeep | upkeep=+1 | n_turns:1 | medium | 기간 표시 없음; 인첸트1210(Opus)

### X01104 | 모르토카마을 | 인첸트 | 카드 1장
- 효과문: 슬롯 카드가 숲속성 유닛이면, 아 / 군 백필드 푸른초원1을 꽃밭으로 / 교체 후 슬롯 유닛의 유지비가 1 / 증가한다. (아군 백필드 푸른초원 / 이 없으면 유지비 증가 없음)
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 아군 백필드 푸른초원1을 꽃밭으로교체 | on_enchant | 슬롯 숲 유닛 | ∅ | ally_backfield_terrain | transform_card | card=꽃밭;pick=푸른초원1 | instant | high | 인첸트1210(Opus)
  - r2 | 슬롯 유닛의 유지비가 1증가 | on_enchant | 푸른초원 있을 때만 | ∅ | slot_unit | modify_upkeep | upkeep=+1 | n_turns:1 | medium | 기간 표시 없음; 인첸트1210(Opus)

### X01119 | 용병왕의동상 | 인첸트 | 카드 1장
- 효과문: 슬롯 유닛에게 상태가 부여되어 / 있는 경우, 슬롯 유닛의 공방체 / 모두에 하향기호 부여. / (이미 기호가 있는 곳에는 기호 / 부여 안됨.)
- 능력_규칙설명: ▶ 상태 없을 경우 하향기호 부여하지 않고, 이미 기호가 있는 곳에도 하향기호 부여하지 않음.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 슬롯 유닛의 공방체모두에 하향기호 부여 | on_enchant | 슬롯 유닛 상태 있음; 기존 기호 칸 제외 | ∅ | slot_unit | set_symbol | ap/dp/hp_symbol=▽(하향) | n_turns:1 | medium | 인첸트1210(Opus)

### X01142 | 지옥의처형장 | 인첸트 | 카드 1장
- 효과문: 슬롯 유닛에게 해당 인챈트의 유 / 지턴만큼 HP 데미지 후, 슬롯 유 / 닛의 유지비를 해당 인챈트의 유 / 지턴만큼 제거한다.
- 능력_규칙설명: ▶ 슬롯 유닛이 유지비가 없는 경우에도 HP데미지는 적용.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 인챈트의 유지턴만큼 HP 데미지 | on_enchant | ∅ | ∅ | slot_unit | deal_damage | hp=유지턴 | instant | high | 인첸트1210(Opus)
  - r2 | 유지비를 해당 인챈트의 유지턴만큼 제거 | on_enchant | ∅ | ∅ | slot_unit | modify_upkeep | upkeep=-유지턴 | n_turns:1 | medium | 기간 표시 없음; 인첸트1210(Opus)

### X01170 | 성도입성 | 인첸트 | 카드 1장
- 효과문: 슬롯 유닛이 촉 소속이면 아군 핸 / 드에 위치한 [사모] 아이템1의 레 / 벨을 1 감소시킨 후 아군 핸드 빈 / 공간에 복사 생성한다.
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | [사모] 아이템1의 레벨을 1 감소 | on_enchant | 슬롯 촉 소속 | ∅ | ally_hand_card_one | modify_level | level=-1;pick=사모 | hand_then_1turn | medium | 핸드 규칙; 인첸트1210(Opus)
  - r2 | 아군 핸드 빈공간에 복사 생성 | on_enchant | ∅ | ∅ | ally_hand_all | create_card | card=사모 복사 | instant | high | 인첸트1210(Opus)

### X01174 | 어둠의통로 | 인첸트 | 카드 1장
- 효과문: 슬롯 유닛을 조커 소속으로 변경 / 하고, 이미 조커소속 유닛일 경우 / 조롱공격을 부여하고, C-1.
- 능력_규칙설명: ★ 조롱공격(공격기술) : AP1 이상으로 공격시 상대의 HP=1, 감소한 HP가 AP에 더해진다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 슬롯 유닛을 조커 소속으로 변경 | on_enchant | 조커 아님 | ∅ | slot_unit | change_affiliation | affiliation=조커 | n_turns:1 | medium | 기간 표시 없음; 인첸트1210(Opus)
  - r2 | 조롱공격을 부여 | on_enchant | 이미 조커 | ∅ | slot_unit | grant_skill | skill=조롱공격 | n_turns:1 | high | 인첸트1210(Opus)
  - r3 | C-1 | on_enchant | 이미 조커 | ∅ | slot_unit | modify_coin | coin_count=-1 | n_turns:1 | high | 인첸트1210(Opus)

### X01183 | 용병접수처 | 인첸트 | 카드 1장
- 효과문: 슬롯 유닛이 장비 유닛이면 솔져 / 소속 변경 후 속박상태 1턴 부여, / 슬롯 유닛이 장비 유닛이 아니면 / 중급생명회복 상태를 1턴 부여.
- 능력_규칙설명: ★ 속박 상태 : 매턴 소울코스트시에 상대 필드 맨뒤로 이동. / ★ 중급생명회복 상태 : HP +2.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 솔져소속 변경 | on_enchant | 슬롯 장비 | ∅ | slot_unit | change_affiliation | affiliation=솔져 | n_turns:1 | medium | 기간 표시 없음; 인첸트1210(Opus)
  - r2 | 속박상태 1턴 부여 | on_enchant | 슬롯 장비 | ∅ | slot_unit | apply_status | status=속박 | n_turns:1 | high | 인첸트1210(Opus)
  - r3 | 중급생명회복 상태를 1턴 부여 | on_enchant | 장비 아님 | ∅ | slot_unit | apply_status | status=중급생명회복 | n_turns:1 | high | 인첸트1210(Opus)

### X01186 | 유니콘서식지 | 인첸트 | 카드 1장
- 효과문: 슬롯 유닛이 유니콘 종족이면, 공 / 방체에 부여된 모든 고정 기호와 / 하향 고정기호를 제거하고, 영구 / 히 AP/HP +1.
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 모든 고정 기호와하향 고정기호를 제거 | on_enchant | 슬롯 유니콘 | ∅ | slot_unit | remove_symbol | symbols=고정·하향고정 | n_turns:1 | medium | 인첸트1210(Opus)
  - r2 | 영구히 APHP +1 | on_enchant | ∅ | ∅ | slot_unit | modify_stats | ap=+1;hp=+1 | permanent | high | 인첸트1210(Opus)
