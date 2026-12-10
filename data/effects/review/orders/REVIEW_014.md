# REVIEW_014 — 효과 26개 재검수 (X00972 ~ X00999, 종류: 인첸트)

이 작업은 **이미 만들어진 효과 표를 원문과 다시 대조해 틀린 곳을 찾는 일**이다. 새로 분류하는 일이 아니다. 이전 맥락은 없다고 생각하고 아래 순서를 **번호대로** 따른다.

## 순서
1. **`data/effects/review/REVIEW_RULES.md`를 끝까지 읽는다.** 판정 기준·오류 유형·출력 형식이 거기 있다. (읽지 않고 시작하면 결과를 쓸 수 없다.)
2. **`data/effects/orders/LITE_RULES.md`를 끝까지 읽는다.** 허용 값(trigger/target/operation/duration)과 확정 규칙이 거기 있다.
3. 이 파일 아래의 ID 블록을 **위에서부터 하나씩** 읽는다. 블록마다 REVIEW_RULES 3장의 순서(원문 조각 나누기 → 조각마다 대응 줄 찾기 → 줄 점검 → 판정)를 **실제로 수행**한다. 코드·키워드 검색으로 자동 판정하지 않는다.
4. ID마다 판정 한 줄을 `data/effects/review/results/REVIEW_014_verdict.csv`에 쓴다 (OK / FIX / ASK).
5. FIX인 ID는 **그 ID의 줄 전체를 고친 버전**으로 `data/effects/review/results/REVIEW_014_fixrows.csv`에 쓴다 (12열 표준 형식, REVIEW_RULES 6장).
6. 제출 전에 REVIEW_RULES 8장의 자체 점검을 한다.
7. `data/effects/PROGRESS.md` 맨 아래에 한 줄 추가하고, 작업 브랜치 `chatgpt-workspace`에만 저장한다(`main`은 읽기 전용). 그다음 **멈추고** 보고한다. 다음 주문서는 사용자가 지시할 때만 시작한다.

- 결과 파일 1: `data/effects/review/results/REVIEW_014_verdict.csv`
- 결과 파일 2: `data/effects/review/results/REVIEW_014_fixrows.csv` (FIX가 하나도 없으면 헤더만 있는 파일)
- 보고 형식(한 줄): `REVIEW_014 완료. ID 26/26, OK a / FIX b / ASK c, 불확실: X0….`
- 이 파일에 있는 ID만 다룬다. 다른 ID·다른 파일의 내용을 가져와 섞지 않는다.

## 줄 표기법
현재 줄은 `r번호 | source_span | trigger | condition | cost | target | operation | value | duration | confidence | note` 순서다. `∅`는 빈칸이다. 원문의 `/`는 카드 위 줄바꿈 자리이므로 문장을 이어서 읽는다.

---

### X00972 | 병사의유골 | 인첸트 | 카드 1장
- 효과문: 슬롯 카드가 암흑속성 유닛이면, / 능력에 따라 슬롯 유닛을 교체.
- 능력_규칙설명: ▶ 유닛 목록. / * 마법능력 - 스컬섀플린 : ●○, 저주공격, 장비, 1+C3 / 1+C1/ 3. / * 장비능력 - 스컬창병 : ●○○, 관통공격, 장비, 4+C4 / 1/ 3. / * 야수능력 - 스켈톤베어 : ●○○○, 일반공격, 야수, 7+3C1 / 1/ 5-3C1. / * 만능능력 - 스컬윙매지션 : ●●●○○, 마법숙련, 마법, 3+3C2 / 0/ 6.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 능력에 따라 슬롯 유닛을 교체 | on_enchant | 슬롯 암흑 유닛; 마법 스컬섀플린/장비 스컬창병/야수 스켈톤베어/만능 스컬윙매지션 | ∅ | slot_unit | transform_card | card=능력별 스컬 유닛 | instant | high | 인첸트1210(Opus)

### X00973 | 살아있는다리 | 인첸트 | 카드 1장
- 효과문: 슬롯 카드가 마법이면, 아군 핸드 / 빈공간으로 이동한 후 이동한 마 / 법카드 레벨만큼의 공체를 영구 / 히 가지는 라바뮤턴트 카드를 아 / 군 필드 다음 위치에 소환한다.
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 아군 핸드빈공간으로 이동 | on_enchant | 슬롯 카드가 마법 | ∅ | slot_card | move_card | destination=아군 핸드 빈공간 | instant | high | 인첸트1210(Opus)
  - r2 | 라바뮤턴트 카드를 아군 필드 다음 위치에 소환 | on_enchant | ∅ | ∅ | next_ally_field_unit | create_card | card=라바뮤턴트;ap=hp=마법 레벨(영구) | instant | high | 인첸트1210(Opus)

### X00974 | 악마의제단 | 인첸트 | 카드 1장
- 효과문: 슬롯 카드가 유닛이면, 전투턴 일 / 의 자리 수에서 인챈트 유지턴 수 / 를 뺀만큼 HP 데미지. 슬롯 카드 / 가 마법이면 해당 수치만큼 적 필 / 드 맨 뒤 유닛1에게 HP 데미지.
- 능력_규칙설명: ▶ 슬롯 카드가 마법일 때도 유닛일 때와 마찬가지로 전투턴 일의자리 - 인첸트 유지턴 수만큼 HP데미지입니다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 전투턴 일의 자리 수에서 인챈트 유지턴 수를 뺀만큼 HP 데미지 | on_enchant | 슬롯 카드가 유닛 | ∅ | slot_unit | deal_damage | hp=턴 일의자리-유지턴 | instant | high | 인첸트1210(Opus)
  - r2 | 해당 수치만큼 적 필드 맨 뒤 유닛1에게 HP 데미지 | on_enchant | 슬롯 카드가 마법 | ∅ | last_enemy_field_unit | deal_damage | hp=턴 일의자리-유지턴 | instant | high | 인첸트1210(Opus)

### X00975 | 설산마을 | 인첸트 | 카드 1장
- 효과문: 슬롯 카드가 유닛이면, 중급 빙결 / 상태 2턴간 부여하고 슬롯 카드가 / 마법이면, 마법레벨을 2레벨 증가 / 시킨다. 인챈트 효과 발동 이후 / 설산마을 인챈트 카드를 아군 필 / 드 이전 슬롯으로 이동.
- 능력_규칙설명: ★ 중급빙결 상태 : AP-3 / DP+3 / HP-3.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 중급 빙결상태 2턴간 부여 | on_enchant | 슬롯 카드가 유닛 | ∅ | slot_unit | apply_status | status=중급빙결 | n_turns:2 | high | 인첸트1210(Opus)
  - r2 | 마법레벨을 2레벨 증가 | on_enchant | 슬롯 카드가 마법 | ∅ | slot_card | modify_level | level=+2 | n_turns:1 | high | 인첸트1210(Opus)
  - r3 | 설산마을 인챈트 카드를 아군 필드 이전 슬롯으로 이동 | on_enchant | ∅ | ∅ | slot_enchant | move_card | destination=아군 이전 슬롯 | instant | high | 인첸트1210(Opus)

### X00976 | 해안도시동상 | 인첸트 | 카드 1장
- 효과문: 슬롯 카드가 유닛이면, 자신 이름 / 수와 레벨 차이의 절대값만큼 체 / 력 증가 후, 해안도시동상 인챈트 / 를 아군필드 이전 슬롯으로 이동.
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 자신 이름수와 레벨 차이의 절대값만큼 체력 증가 | on_enchant | 슬롯 카드가 유닛 | ∅ | slot_unit | modify_stats | hp=+¦이름수-레벨¦ | n_turns:1 | high | 인첸트1210(Opus)
  - r2 | 해안도시동상 인챈트를 아군필드 이전 슬롯으로 이동 | on_enchant | ∅ | ∅ | slot_enchant | move_card | destination=아군 이전 슬롯 | instant | high | 인첸트1210(Opus)

### X00977 | 숲속마을 | 인첸트 | 카드 1장
- 효과문: 슬롯 카드가 숲속성 유닛이면, 자 / 신의 유지비 전체를 영구히 제거 / 하고, 제거된 무소울만큼 자신의 / AP가 증가한다.
- 능력_규칙설명: ▶ 인첸트 적용 유닛이 무소울만 가지고 있을 경우 1레벨로 변경
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 자신의 유지비 전체를 영구히 제거 | on_enchant | 슬롯 숲 유닛; 무소울만 있으면 1레벨로 | ∅ | slot_unit | modify_upkeep | upkeep=0 | permanent | high | 인첸트1210(Opus)
  - r2 | 제거된 무소울만큼 자신의AP가 증가 | on_enchant | ∅ | ∅ | slot_unit | modify_stats | ap=+제거 무소울 | n_turns:1 | high | 인첸트1210(Opus)

### X00978 | 레인져오두막 | 인첸트 | 카드 1장
- 효과문: 슬롯 유닛이 레인져 소속이면, 중 / 급강화 상태를 레인져오두막 남은 / 인챈트유지턴 수만큼의 유지턴 / 으로 부여.
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 중급강화 상태를 레인져오두막 남은인챈트유지턴 수만큼의 유지턴으로 부여 | on_enchant | 슬롯 레인져 소속 | ∅ | slot_unit | apply_status | status=중급강화;turns=남은 유지턴 | variable_turns | high | 인첸트1210(Opus)

### X00980 | 거신제작현장 | 인첸트 | 카드 1장
- 효과문: 슬롯 카드가 리빙 소속 유닛이면, / 슬롯 유닛을 파괴하고 핸드 리빙 / 소속 유닛1을 소각한 후 해당 유 / 닛의 레벨합을 영구히 공체로 가 / 지고 고갈상태가 2턴간 부여된 듀 / 클레이터 유닛1을 아군 필드 다음 / 위치에 소환한다.
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 슬롯 유닛을 파괴 | on_enchant | 슬롯 리빙 소속 | ∅ | slot_unit | destroy | ∅ | instant | high | 인첸트1210(Opus)
  - r2 | 핸드 리빙소속 유닛1을 소각 | on_enchant | ∅ | ∅ | ally_hand_unit_one | discard_card | pick=리빙 유닛1 | instant | high | 인첸트1210(Opus)
  - r3 | 고갈상태가 2턴간 부여된 듀클레이터 유닛1을 아군 필드 다음위치에 소환 | on_enchant | ∅ | ∅ | next_ally_field_unit | create_card | card=듀클레이터;ap=hp=두 유닛 레벨합(영구) | instant | high | 인첸트1210(Opus)
  - r4 | 고갈상태가 2턴간 부여된 | on_enchant | ∅ | ∅ | next_ally_field_unit | apply_status | status=고갈 | n_turns:2 | high | 인첸트1210(Opus)

### X00981 | 이마딘상회 | 인첸트 | 카드 1장
- 효과문: 슬롯 카드가 유닛이면 1레벨의 에 / 피소드 대지속성 아이템을 무작위 / 적으로 장착한 후 장착한 아이템 / 의 이름수-1만큼 적군 다음턴 생 / 성 무소울을 증가시킨다.
- 능력_규칙설명: ▶ 대지아이템 중 에피소드 1-15, 1레벨에 해당하는 아이템만 해당합니다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 1레벨의 에피소드 대지속성 아이템을 무작위적으로 장착 | on_enchant | 슬롯 카드가 유닛; 에피소드 1~15 | ∅ | slot_unit | equip_card | item=랜덤 1레벨 대지 아이템 | while_equipped | high | 인첸트1210(Opus)
  - r2 | 이름수-1만큼 적군 다음턴 생성 무소울을 증가 | on_enchant | ∅ | ∅ | enemy_player | generate_soul | no_soul=+(아이템 이름수-1);when=다음턴 | n_turns:1 | high | 인첸트1210(Opus)

### X00983 | 일몰 | 인첸트 | 카드 1장
- 효과문: 슬롯 카드가 빛 유소울을 보유하 / 고 있는 유닛이면, 자신의 무소울 / 전체를 영구 제거하고 제거된 무 / 소울만큼 적 필드유닛1 AP 감소.
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 자신의 무소울전체를 영구 제거 | on_enchant | 슬롯 빛 유소울 보유 유닛 | ∅ | slot_unit | remove_soul | no_soul=전부 | permanent | high | 인첸트1210(Opus)
  - r2 | 제거된 무소울만큼 적 필드유닛1 AP 감소 | on_enchant | ∅ | ∅ | enemy_field_unit_1 | modify_stats | ap=-제거 무소울 | n_turns:1 | high | 인첸트1210(Opus)

### X00984 | 노르티궁전 | 인첸트 | 카드 1장
- 효과문: 슬롯 카드가 노블 소속 유닛이면 / 자신의 이름수만큼 공체 증가 후, / 코인기호를 모두 +로 변경하고 데 / 스상태를 1턴간 부여.
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 자신의 이름수만큼 공체 증가 | on_enchant | 슬롯 노블 소속 | ∅ | slot_unit | modify_stats | ap=+이름수;hp=+이름수 | n_turns:1 | high | 인첸트1210(Opus)
  - r2 | 코인기호를 모두 +로 변경 | on_enchant | ∅ | ∅ | slot_unit | modify_coin | coin_sign=+ | n_turns:1 | high | 인첸트1210(Opus)
  - r3 | 데스상태를 1턴간 부여 | on_enchant | ∅ | ∅ | slot_unit | apply_status | status=데스 | n_turns:1 | high | 인첸트1210(Opus)

### X00985 | 웨이크닝툼 | 인첸트 | 카드 1장
- 효과문: 슬롯 카드가 암흑 속성 마법이면 / 파괴하고, 아군 핸드카드1 소각. / 소각한 카드 레벨 절반(올림)과 / 웨이크닝툼 인첸트 남은 유지턴 / 수의 합만큼 공체를 영구히 가지 / 는 하이브좀비 카드를 아군 필드 / 빈 공간에 전부 행동불능 소환.
- 능력_규칙설명: ▶ 아군 핸드 카드 1이상 필요, 핸드 카드 소각 없으면 효과 없음. / ◈ FM 도움말 - 인첸트 유지비 (FAQ "인첸트" 검색). / ① 자신이 장착한 아군 슬롯 맨 위 인첸트만 유지비 지불 (파란색 장착 표시의 인첸트). / ② 인첸트 유지비는 소울코스트시에 지불되므로, 인첸트를 장착한 턴에는 유지비 없음. / ③ 인첸트의 공격/방어시점과 자신의 공격/방어턴이 일치하는 경우에만 유지비 지불. / ex) 방어시점 인첸트가 미리 슬롯에 장착된 경우, 자신의 방어턴 소울코스트시에 유지비 지불되며 인첸트 효과 발동.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 암흑 속성 마법이면파괴 | on_enchant | 슬롯 암흑 마법; 아군 핸드 ≥1 | ∅ | slot_card | destroy | ∅ | instant | high | 인첸트1210(Opus)
  - r2 | 아군 핸드카드1 소각 | on_enchant | ∅ | ∅ | ally_hand_card_one | discard_card | count=1 | instant | high | 인첸트1210(Opus)
  - r3 | 하이브좀비 카드를 아군 필드빈 공간에 전부 행동불능 소환 | on_enchant | ∅ | ∅ | ally_empty_slot | create_card | card=하이브좀비;ap=hp=ceil(소각 레벨/2)+유지턴(영구);count=빈공간 전부;state=행동불능 | instant | high | 인첸트1210(Opus)

### X00986 | 절망의늪 | 인첸트 | 카드 1장
- 효과문: 슬롯카드가 마법이면 절망의늪 인 / 챈트 유지턴 수+1만큼 레벨 증가. / 슬롯카드가 유닛이면 절망의늪 인 / 챈트 유지턴 수+1만큼 AP/DP감소
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 절망의늪 인챈트 유지턴 수+1만큼 레벨 증가 | on_enchant | 슬롯 카드가 마법 | ∅ | slot_card | modify_level | level=+(유지턴+1) | n_turns:1 | high | 인첸트1210(Opus)
  - r2 | 절망의늪 인챈트 유지턴 수+1만큼 APDP감소 | on_enchant | 슬롯 카드가 유닛 | ∅ | slot_unit | modify_stats | ap=-(유지턴+1);dp=-(유지턴+1) | n_turns:1 | high | 인첸트1210(Opus)

### X00987 | 라바타워 | 인첸트 | 카드 1장
- 효과문: 슬롯 카드가 불속성 마법이고 3레 / 벨 이상이면 파이어볼, 미만이면 / 파이어애로우 카드1을 아군 필드 / 빈공간에 행동불능으로 소환.
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 파이어볼, 미만이면파이어애로우 카드1을 아군 필드빈공간에 행동불능으로 소환 | on_enchant | 슬롯 불 마법; 레벨 ≥3 파이어볼, <3 파이어애로우 | ∅ | ally_empty_slot | create_card | card=레벨별 파이어볼/파이어애로우;state=행동불능 | instant | high | 인첸트1210(Opus)

### X00988 | 불꽃의호수 | 인첸트 | 카드 1장
- 효과문: 슬롯 카드가 유닛이면 아군 핸드 / 카드 수만큼 공체 감소. 슬롯 카 / 드가 마법이면 아군 핸드카드 수 / 만큼 적 필드 유닛1의 공체 감소.
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 아군 핸드카드 수만큼 공체 감소 | on_enchant | 슬롯 카드가 유닛 | ∅ | slot_unit | modify_stats | ap=-아군 핸드 수;hp=-아군 핸드 수 | n_turns:1 | high | 인첸트1210(Opus)
  - r2 | 아군 핸드카드 수만큼 적 필드 유닛1의 공체 감소 | on_enchant | 슬롯 카드가 마법 | ∅ | enemy_field_unit_1 | modify_stats | ap=-아군 핸드 수;hp=-아군 핸드 수 | n_turns:1 | high | 인첸트1210(Opus)

### X00989 | 극지대 | 인첸트 | 카드 1장
- 효과문: 슬롯 카드가 유닛이고 2레벨 이하 / 이면 아군 핸드 빈공간으로 이동, / 3~4레벨 이면 행동불능, 5레벨 이 / 상일 경우에 유닛카드의 레벨만큼 / 적군 다음턴 생성 무소울 증가.
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 2레벨 이하이면 아군 핸드 빈공간으로 이동 | on_enchant | 레벨 ≤2 | ∅ | slot_unit | move_card | destination=아군 핸드 빈공간 | instant | high | 인첸트1210(Opus)
  - r2 | 3~4레벨 이면 행동불능 | on_enchant | 레벨 3~4 | ∅ | slot_unit | apply_status | status=행동불능 | n_turns:1 | high | 인첸트1210(Opus)
  - r3 | 유닛카드의 레벨만큼적군 다음턴 생성 무소울 증가 | on_enchant | 레벨 ≥5 | ∅ | enemy_player | generate_soul | no_soul=+슬롯 레벨;when=다음턴 | n_turns:1 | high | 인첸트1210(Opus)

### X00990 | 얼음나무 | 인첸트 | 카드 1장
- 효과문: 슬롯 카드가 유닛이면 슬롯 유닛 / 의 레벨 이하인 아군 필드 유닛은 / 전체 공방체+1 후 빙결공격능력을 / 1턴간 부여.
- 능력_규칙설명: ★ 빙결공격 : AP1 이상 공격시, 상대 유닛에게 하급빙결 상태 2턴간 부여. / * 하급빙결 상태 : AP/HP-2, DP+2. / ◈ FM 도움말 - 인첸트 유지비 (FAQ "인첸트" 검색). / ① 자신이 장착한 아군 슬롯 맨 위 인첸트만 유지비 지불 (파란색 장착 표시의 인첸트). / ② 인첸트 유지비는 소울코스트시에 지불되므로, 인첸트를 장착한 턴에는 유지비 없음. / ③ 인첸트의 공격/방어시점과 자신의 공격/방어턴이 일치하는 경우에만 유지비 지불. / ex) 방어시점 인첸트가 미리 슬롯에 장착된 경우, 자신의 방어턴 소울코스트시에 유지비 지불되며 인첸트 효과 발동.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 전체 공방체+1 | on_enchant | 슬롯 유닛; 슬롯 레벨 이하 아군 필드 유닛 | ∅ | all_allies | modify_stats | ap=+1;dp=+1;hp=+1 | n_turns:1 | high | 인첸트1210(Opus)
  - r2 | 빙결공격능력을1턴간 부여 | on_enchant | ∅ | ∅ | all_allies | grant_skill | skill=빙결공격 | n_turns:1 | high | 인첸트1210(Opus)

### X00991 | 세계수의의지 | 인첸트 | 카드 1장
- 효과문: 슬롯 카드가 플랜트 종족 유닛이 / 면, 슬롯 유닛의 AC 만큼의 공체 / 와 HC 만큼의 레벨을 가지는 트 / 리언트 유닛1을 아군 필드 다음 / 위치에 소환 후 슬롯 유닛의 코 / 인을 2개 영구 제거.
- 능력_규칙설명: ▶ 레벨은 모두 숲 소울.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 트리언트 유닛1을 아군 필드 다음위치에 소환 | on_enchant | 슬롯 플랜트 종족 | ∅ | next_ally_field_unit | create_card | card=트리언트;ap=hp=슬롯 AC;level=슬롯 HC(숲소울) | instant | high | 인첸트1210(Opus)
  - r2 | 슬롯 유닛의 코인을 2개 영구 제거 | on_enchant | ∅ | ∅ | slot_unit | modify_coin | coin_count=-2 | permanent | high | 인첸트1210(Opus)

### X00992 | 숲의시작 | 인첸트 | 카드 1장
- 효과문: 슬롯카드가 마법이면 메이플러 카 / 드로 교체하고, 실패시 숲의시작 / 인챈트가 위치한 필드 슬롯의 이 / 전 필드 슬롯으로 이동.
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 메이플러 카드로 교체 | on_enchant | 슬롯 카드가 마법 | ∅ | slot_card | transform_card | card=메이플러 | instant | high | 인첸트1210(Opus)
  - r2 | 실패시 숲의시작인챈트가 위치한 필드 슬롯의 이전 필드 슬롯으로 이동 | on_enchant | ∅ | ∅ | slot_enchant | move_card | destination=이전 슬롯 | instant | high | 인첸트1210(Opus)

### X00993 | 방치된저택 | 인첸트 | 카드 1장
- 효과문: 슬롯 카드를 파괴하고 파괴된 카 / 드의 레벨 +1만큼 아군 다음턴 생 / 성 무소울 증가. 성공시 방치된저 / 택 인챈트 아군 필드 다음 위치의 / 슬롯으로 이동.
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 슬롯 카드를 파괴 | on_enchant | ∅ | ∅ | slot_card | destroy | ∅ | instant | high | 인첸트1210(Opus)
  - r2 | 레벨 +1만큼 아군 다음턴 생성 무소울 증가 | on_enchant | ∅ | ∅ | own_player | generate_soul | no_soul=+(파괴 레벨+1);when=다음턴 | n_turns:1 | high | 인첸트1210(Opus)
  - r3 | 방치된저택 인챈트 아군 필드 다음 위치의슬롯으로 이동 | on_enchant | 성공 시 | ∅ | slot_enchant | move_card | destination=아군 다음 슬롯 | instant | high | 인첸트1210(Opus)

### X00994 | 무도회장입구 | 인첸트 | 카드 1장
- 효과문: 슬롯 카드가 마법이면 아군 핸드 / 빈공간에 무도회가면 카드 1생성. / 실패시엔 무도회장입구 인챈트 즉 / 시 파괴.
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 아군 핸드빈공간에 무도회가면 카드 1생성 | on_enchant | 슬롯 카드가 마법 | ∅ | ally_hand_all | create_card | card=무도회가면;count=1 | instant | high | 인첸트1210(Opus)
  - r2 | 실패시엔 무도회장입구 인챈트 즉시 파괴 | on_enchant | ∅ | ∅ | slot_enchant | destroy | ∅ | instant | high | 인첸트1210(Opus)

### X00995 | 궁밖풍경 | 인첸트 | 카드 1장
- 효과문: 슬롯 카드가 장비유닛이면 C+1 후 / 아군 필드 다음 위치 슬롯으로 궁 / 밖풍경 인첸트 이동. 슬롯 카드가 / 다른능력이나, 마법이면 해당 카 / 드를 궁밖풍경 인첸트의 슬롯번호 / 에 따라 모든 소울이 유소울로 영 / 구히 변경된 특정 유닛으로 교체.
- 능력_규칙설명: ▶ 유닛 목록 / * 1,2슬롯 - 낙타기사단 : ●●●, 용맹공격, 장비, 2+2C1/ 1+2C1/ 2+C1. / * 3,4슬롯 - 의문의기사단 : ●●○○, 일반공격, 장비, 2+5C1/ 0+2C1/ 4+4C1. / * 5슬롯 - 전갈기사단 : ●●○○○○, 치명공격, 장비, 1+3C3/ ▼2/ 8. / ◈ FM 도움말 - 인첸트 유지비 (FAQ "인첸트" 검색). / ① 자신이 장착한 아군 슬롯 맨 위 인첸트만 유지비 지불 (파란색 장착 표시의 인첸트). / ② 인첸트 유지비는 소울코스트시에 지불되므로, 인첸트를 장착한 턴에는 유지비 없음. / ③ 인첸트의 공격/방어시점과 자신의 공격/방어턴이 일치하는 경우에만 유지비 지불. / ex) 방어시점 인첸트가 미리 슬롯에 장착된 경우, 자신의 방어턴 소울코스트시에 유지비 지불되며 인첸트 효과 발동.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 장비유닛이면 C+1 | on_enchant | 슬롯 장비 유닛 | ∅ | slot_unit | modify_coin | coin_count=+1 | n_turns:1 | high | 인첸트1210(Opus)
  - r2 | 아군 필드 다음 위치 슬롯으로 궁밖풍경 인첸트 이동 | on_enchant | ∅ | ∅ | slot_enchant | move_card | destination=아군 다음 슬롯 | instant | high | 인첸트1210(Opus)
  - r3 | 슬롯번호에 따라 모든 소울이 유소울로 영구히 변경된 특정 유닛으로 교체 | on_enchant | 다른 능력 또는 마법; 1·2 낙타기사단 / 3·4 의문의기사단 / 5 전갈기사단 | ∅ | slot_card | transform_card | card=슬롯 번호별 기사단(전부 유소울) | instant | high | 인첸트1210(Opus)

### X00996 | 사막의시장 | 인첸트 | 카드 1장
- 효과문: 슬롯 카드가 대지 속성 유닛이면 / 1레벨 Common등급 대지속성 아 / 이템을 무작위로 장착 후 동일한 / 아이템을 적군필드 최고레벨 / 유닛에게 장착.
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 1레벨 Common등급 대지속성 아이템을 무작위로 장착 | on_enchant | 슬롯 대지 유닛 | ∅ | slot_unit | equip_card | item=랜덤 1레벨 커먼 대지 아이템 | while_equipped | high | 인첸트1210(Opus)
  - r2 | 동일한아이템을 적군필드 최고레벨유닛에게 장착 | on_enchant | ∅ | ∅ | enemy_field_unit_1 | equip_card | item=같은 아이템;pick=적 최고레벨 유닛 | while_equipped | high | 인첸트1210(Opus)

### X00997 | 생명의신전 | 인첸트 | 카드 1장
- 효과문: 슬롯유닛이 빛속성이면 자신의 빛 / 유소울 +1만큼 유지턴을 지닌 하 / 급 생명회복상태를 부여. 이미 생 / 명회복상태를 보유중이면 하급은 / 중급으로, 중급은 상급으로 상태 / 교체. 상급일 경우 상태의 지속턴 / 을 인첸트 유지턴 수만큼 증가.
- 능력_규칙설명: ★ 하급생명회복 상태 : 아군 필드 유닛은 HP+1. / ★ 중급생명회복 상태 : HP +2. / ★ 상급생명회복 상태 : HP+4, HC+1.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 자신의 빛유소울 +1만큼 유지턴을 지닌 하급 생명회복상태를 부여 | on_enchant | 슬롯 빛 유닛; 생명회복 없음 | ∅ | slot_unit | apply_status | status=하급생명회복;turns=빛유소울+1 | variable_turns | high | 인첸트1210(Opus)
  - r2 | 하급은중급으로, 중급은 상급으로 상태교체 | on_enchant | 이미 생명회복 있음 | ∅ | slot_unit | apply_status | status=생명회복 한 단계 상승;turns=기존 상태의 남은 턴 이어받음 | variable_turns | high | 사용자확인: 기존 상태의 남은 턴 이어받음; 인첸트1210(Opus)
  - r3 | 상급일 경우 상태의 지속턴을 인첸트 유지턴 수만큼 증가 | on_enchant | 상급 보유 | ∅ | slot_unit | apply_status | status=상급생명회복;extend=+유지턴 | instant | high | 인첸트1210(Opus)

### X00998 | 배달장소 | 인첸트 | 카드 1장
- 효과문: 슬롯유닛이 아이템을 장착하고 있 / 다면 적군 필드 빈공간으로 행동 / 불능으로 이동. 이동한 유닛의 이 / 름 수만큼 적 필드 유닛 전체 AP / 감소 후 배달장소 인챈트를 적 필 / 드 슬롯 1번으로 이동.
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 적군 필드 빈공간으로 행동불능으로 이동 | on_enchant | 슬롯 유닛 아이템 장착 | ∅ | slot_unit | move_card | destination=적 필드 빈공간;state=행동불능 | instant | high | 인첸트1210(Opus)
  - r2 | 이동한 유닛의 이름 수만큼 적 필드 유닛 전체 AP감소 | on_enchant | ∅ | ∅ | all_enemies | modify_stats | ap=-이동 유닛 이름수 | n_turns:1 | high | 인첸트1210(Opus)
  - r3 | 배달장소 인챈트를 적 필드 슬롯 1번으로 이동 | on_enchant | ∅ | ∅ | slot_enchant | move_card | destination=적 1번 슬롯 | instant | high | 인첸트1210(Opus)

### X00999 | 쌍둥이꽃밭 | 인첸트 | 카드 1장
- 효과문: 슬롯 유닛이 위치 소속이고 3레벨 / 이하 유닛이면 아군적군 필드 맨 / 뒤에 동일한 유닛을 복사생성. 아 / 군은 소환소울이 모두 암흑소울, / 적군은 모두 무소울로 영구변경하 / 며 생성.
- 능력_규칙설명: ▶ 인첸트의 유닛 복사는 다른 인첸트의 능력치 변동 등에 영향을 받지 않습니다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 아군적군 필드 맨뒤에 동일한 유닛을 복사생성 | on_enchant | 슬롯 위치 소속·3레벨 이하 | ∅ | last_ally_field_unit | create_card | card=슬롯 유닛 복사;soul=전부 암흑소울(영구) | instant | high | 인첸트1210(Opus)
  - r2 | 적군은 모두 무소울로 영구변경하며 생성 | on_enchant | ∅ | ∅ | last_enemy_field_unit | create_card | card=슬롯 유닛 복사;soul=전부 무소울(영구) | instant | high | 인첸트1210(Opus)
