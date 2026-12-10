# REVIEW_008 — 효과 75개 재검수 (X00995 ~ X01089, 종류: 인첸트)

이 작업은 **이미 만들어진 효과 표를 원문과 다시 대조해 틀린 곳을 찾는 일**이다. 새로 분류하는 일이 아니다. 이전 맥락은 없다고 생각하고 아래 순서를 **번호대로** 따른다.

## 순서
1. **`data/effects/review/REVIEW_RULES.md`를 끝까지 읽는다.** 판정 기준·오류 유형·출력 형식이 거기 있다. (읽지 않고 시작하면 결과를 쓸 수 없다.)
2. **`data/effects/orders/LITE_RULES.md`를 끝까지 읽는다.** 허용 값(trigger/target/operation/duration)과 확정 규칙이 거기 있다.
3. 이 파일 아래의 ID 블록을 **위에서부터 하나씩** 읽는다. 블록마다 REVIEW_RULES 3장의 순서(원문 조각 나누기 → 조각마다 대응 줄 찾기 → 줄 점검 → 판정)를 **실제로 수행**한다. 코드·키워드 검색으로 자동 판정하지 않는다.
4. ID마다 판정 한 줄을 `data/effects/review/results/REVIEW_008_verdict.csv`에 쓴다 (OK / FIX / ASK).
5. FIX인 ID는 **그 ID의 줄 전체를 고친 버전**으로 `data/effects/review/results/REVIEW_008_fixrows.csv`에 쓴다 (12열 표준 형식, REVIEW_RULES 6장).
6. 제출 전에 REVIEW_RULES 8장의 자체 점검을 한다.
7. `data/effects/PROGRESS.md` 맨 아래에 한 줄 추가하고, 작업 브랜치 `chatgpt-workspace`에만 저장한다(`main`은 읽기 전용). 그다음 **멈추고** 보고한다. 다음 주문서는 사용자가 지시할 때만 시작한다.

- 결과 파일 1: `data/effects/review/results/REVIEW_008_verdict.csv`
- 결과 파일 2: `data/effects/review/results/REVIEW_008_fixrows.csv` (FIX가 하나도 없으면 헤더만 있는 파일)
- 보고 형식(한 줄): `REVIEW_008 완료. ID 75/75, OK a / FIX b / ASK c, 불확실: X0….`
- 이 파일에 있는 ID만 다룬다. 다른 ID·다른 파일의 내용을 가져와 섞지 않는다.

## 줄 표기법
현재 줄은 `r번호 | source_span | trigger | condition | cost | target | operation | value | duration | confidence | note` 순서다. `∅`는 빈칸이다. 원문의 `/`는 카드 위 줄바꿈 자리이므로 문장을 이어서 읽는다.

---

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

### X01000 | 숨겨진입구 | 인첸트 | 카드 1장
- 효과문: 슬롯 카드가 유닛이면, 중급 저주 / 상태를 2턴간 부여하고 숨겨진입 / 구 인챈트 아군필드 다음위치의 / 슬롯으로 이동, 3슬롯에서 발동시 / 슬롯 유닛을 다크스폰으로 교체
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 중급 저주상태를 2턴간 부여 | on_enchant | 슬롯 카드가 유닛 | ∅ | slot_unit | apply_status | status=중급저주 | n_turns:2 | high | 인첸트1210(Opus)
  - r2 | 숨겨진입구 인챈트 아군필드 다음위치의슬롯으로 이동 | on_enchant | ∅ | ∅ | slot_enchant | move_card | destination=아군 다음 슬롯 | instant | high | 인첸트1210(Opus)
  - r3 | 3슬롯에서 발동시슬롯 유닛을 다크스폰으로 교체 | on_enchant | 3번 슬롯에서 발동 | ∅ | slot_unit | transform_card | card=다크스폰 | instant | high | 인첸트1210(Opus)

### X01001 | 납치장소 | 인첸트 | 카드 1장
- 효과문: 슬롯 카드가 유닛이면, 슬롯 유닛 / 의 레벨만큼 적 소각장 카드 삭제 / 후 행동불능. 실패시엔 아군 필드 / 이전 위치의 슬롯으로 이동.
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 슬롯 유닛의 레벨만큼 적 소각장 카드 삭제 | on_enchant | 슬롯 카드가 유닛 | ∅ | enemy_discard_pile | destroy | count=슬롯 레벨;mode=게임에서 제외 | instant | high | 인첸트1210(Opus)
  - r2 | 행동불능 | on_enchant | ∅ | ∅ | slot_unit | apply_status | status=행동불능 | n_turns:1 | high | 인첸트1210(Opus)
  - r3 | 실패시엔 아군 필드이전 위치의 슬롯으로 이동 | on_enchant | ∅ | ∅ | slot_enchant | move_card | destination=아군 이전 슬롯 | instant | high | 인첸트1210(Opus)

### X01002 | 텅빈지하실 | 인첸트 | 카드 1장
- 효과문: 슬롯 카드가 불 속성이면 영구히 / 1레벨 감소하며 아군 핸드 빈 공 / 간으로 이동, 이동한 카드의 레벨 / 의 절반(올림) 만큼 아군 필드 유 / 닛 전체 공체 증가.
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 영구히1레벨 감소하며 아군 핸드 빈 공간으로 이동 | on_enchant | 슬롯 카드가 불 속성 | ∅ | slot_card | move_card | destination=아군 핸드 빈공간;level=-1(영구) | instant | high | 인첸트1210(Opus)
  - r2 | 아군 필드 유닛 전체 공체 증가 | on_enchant | 값=ceil(이동 카드 레벨/2) | ∅ | all_allies | modify_stats | ap=+ceil(레벨/2);hp=+ceil(레벨/2) | n_turns:1 | high | 인첸트1210(Opus)

### X01004 | 안개의해적선 | 인첸트 | 카드 1장
- 효과문: 슬롯 카드가 물 속성 마법이면 파 / 괴 후 아군 필드 물 속성 유닛1, / 2와 적 필드 유닛1에게 해적선깃 / 발 아이템 장착.
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 파괴 | on_enchant | 슬롯 물 마법 | ∅ | slot_card | destroy | ∅ | instant | high | 인첸트1210(Opus)
  - r2 | 아군 필드 물 속성 유닛1,2와 적 필드 유닛1에게 해적선깃발 아이템 장착 | on_enchant | ∅ | ∅ | ally_field_unit_1 | equip_card | item=해적선깃발;pick=물 속성 아군 유닛 1·2 | while_equipped | high | 인첸트1210(Opus)
  - r3 | 적 필드 유닛1에게 해적선깃발 아이템 장착 | on_enchant | ∅ | ∅ | enemy_field_unit_1 | equip_card | item=해적선깃발 | while_equipped | high | 인첸트1210(Opus)

### X01005 | 평화로운숲 | 인첸트 | 카드 1장
- 효과문: 슬롯 카드가 숲 속성 유닛이면 슬 / 롯 유닛과 동일한 능력의 아군적 / 군 필드 유닛 전체 행동불능, 행 / 동불능된 아군적군 필드 유닛 수 / 만큼 아군적군 다음턴 생성 무소 / 울 증가.
- 능력_규칙설명: ◈ FM 도움말 - 인첸트 유지비 (FAQ "인첸트" 검색). / ① 자신이 장착한 아군 슬롯 맨 위 인첸트만 유지비 지불 (파란색 장착 표시의 인첸트). / ② 인첸트 유지비는 소울코스트시에 지불되므로, 인첸트를 장착한 턴에는 유지비 없음. / ③ 인첸트의 공격/방어시점과 자신의 공격/방어턴이 일치하는 경우에만 유지비 지불. / ex) 방어시점 인첸트가 미리 슬롯에 장착된 경우, 자신의 방어턴 소울코스트시에 유지비 지불되며 인첸트 효과 발동.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 아군적군 필드 유닛 전체 행동불능 | on_enchant | 슬롯 숲 유닛; 슬롯과 같은 능력 | ∅ | all_allies | apply_status | status=행동불능 | n_turns:1 | high | 인첸트1210(Opus)
  - r2 | 아군적군 필드 유닛 전체 행동불능 | on_enchant | ∅ | ∅ | all_enemies | apply_status | status=행동불능 | n_turns:1 | high | 인첸트1210(Opus)
  - r3 | 아군적군 다음턴 생성 무소울 증가 | on_enchant | 행동불능 유닛 있음 | ∅ | own_player | generate_soul | no_soul=+양쪽 행동불능 유닛 수 합;when=다음턴 | n_turns:1 | high | 사용자확인: 양쪽 합친 수; 인첸트1210(Opus)
  - r4 | 아군적군 다음턴 생성 무소울 증가 | on_enchant | ∅ | ∅ | enemy_player | generate_soul | no_soul=+양쪽 행동불능 유닛 수 합;when=다음턴 | n_turns:1 | high | 사용자확인: 양쪽 합친 수; 인첸트1210(Opus)

### X01006 | 물러가는안개 | 인첸트 | 카드 1장
- 효과문: 슬롯 카드가 숲 속성 마법이면 아 / 군 핸드 빈공간으로 이동. 이동한 / 마법카드의 레벨 이하인 적 필드 / 유닛은 AP/DP=0, 아군 필드 숲 속 / 성 유닛은 AP=0, DP=3
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 아군 핸드 빈공간으로 이동 | on_enchant | 슬롯 숲 마법 | ∅ | slot_card | move_card | destination=아군 핸드 빈공간 | instant | high | 인첸트1210(Opus)
  - r2 | 적 필드유닛은 APDP=0 | on_enchant | 레벨 ≤ 이동 마법 레벨 | ∅ | all_enemies | set_stats | ap=0;dp=0 | n_turns:1 | high | 인첸트1210(Opus)
  - r3 | 아군 필드 숲 속성 유닛은 AP=0, DP=3 | on_enchant | ∅ | ∅ | all_allies | set_stats | ap=0;dp=3;scope=숲 속성 | n_turns:1 | high | 인첸트1210(Opus)

### X01008 | 신전내부 | 인첸트 | 카드 1장
- 효과문: 슬롯 카드가 유닛이면 능력에 따 / 라 지정된 상태를 3턴간 부여하고 / 적 필드 2번 슬롯으로 이동.
- 능력_규칙설명: ▶ 유닛의 능력에 따라 아래의 상태가 부여됩니다. / * 장비능력 - 상급생명회복 상태 : HP+4, HC+1. / * 마법능력 - 중급강화 상태 : AP/HP+2 DP+1). / * 야수능력 - 하급중독 상태 : AP-1, DP-1, HP-1. / * 만능능력 - 효과없음.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 능력에 따라 지정된 상태를 3턴간 부여 | on_enchant | 슬롯 유닛; 장비 상급생명회복/마법 중급강화/야수 하급중독/만능 없음 | ∅ | slot_unit | apply_status | status=능력별 상태 | n_turns:3 | high | 인첸트1210(Opus)
  - r2 | 적 필드 2번 슬롯으로 이동 | on_enchant | ∅ | ∅ | slot_enchant | move_card | destination=적 2번 슬롯 | instant | high | 사용자확인: 인첸트 카드가 이동; 인첸트1210(Opus)

### X01009 | 평온한사막 | 인첸트 | 카드 1장
- 효과문: 슬롯 카드가 유닛이면 슬롯 유닛 / 의 공방체+1. 슬롯 카드가 마법이 / 면 파괴 후 파괴된 마법카드의 레 / 벨과 홀짝이 같은 아군적군 필드 / 유닛은 행동불능.
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 슬롯 유닛의 공방체+1 | on_enchant | 슬롯 카드가 유닛 | ∅ | slot_unit | modify_stats | ap=+1;dp=+1;hp=+1 | n_turns:1 | high | 인첸트1210(Opus)
  - r2 | 슬롯 카드가 마법이면 파괴 | on_enchant | 슬롯 카드가 마법 | ∅ | slot_card | destroy | ∅ | instant | high | 인첸트1210(Opus)
  - r3 | 레벨과 홀짝이 같은 아군적군 필드유닛은 행동불능 | on_enchant | ∅ | ∅ | all_allies | apply_status | status=행동불능;filter=레벨 홀짝 = 파괴 마법 | n_turns:1 | high | 인첸트1210(Opus)
  - r4 | 레벨과 홀짝이 같은 아군적군 필드유닛은 행동불능 | on_enchant | ∅ | ∅ | all_enemies | apply_status | status=행동불능;filter=레벨 홀짝 = 파괴 마법 | n_turns:1 | high | 인첸트1210(Opus)

### X01010 | 해제되는저주 | 인첸트 | 카드 1장
- 효과문: 슬롯 카드가 유닛이면 부여된 상 / 태를 모두 제거하고 제거된 상태 / 의 수 만큼 아군 필드 유닛 전체 / 공체 증가.
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 부여된 상태를 모두 제거 | on_enchant | 슬롯 카드가 유닛 | ∅ | slot_unit | remove_status | all | instant | high | 인첸트1210(Opus)
  - r2 | 제거된 상태의 수 만큼 아군 필드 유닛 전체공체 증가 | on_enchant | ∅ | ∅ | all_allies | modify_stats | ap=+제거 수;hp=+제거 수 | n_turns:1 | high | 인첸트1210(Opus)

### X01011 | 페메즈의서재 | 인첸트 | 카드 1장
- 효과문: 슬롯 카드가 마법이면, 마법카드 / 의 레벨 절반(올림) 만큼의 아군 / 적군 핸드카드를 앞에서부터 차례 / 대로 소환소울이 모두 NCS소울로 / 영구변경된 페메즈의조언 카드로 / 교체.
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 페메즈의조언 카드로교체 | on_enchant | 슬롯 마법; 수=ceil(마법 레벨/2), 핸드 앞에서부터 | ∅ | ally_hand_all | transform_card | card=페메즈의조언(NCS);count=ceil(레벨/2);order=앞에서부터 | instant | high | 인첸트1210(Opus)
  - r2 | 아군적군 핸드카드를 앞에서부터 차례대로 | on_enchant | ∅ | ∅ | enemy_hand_all | transform_card | card=페메즈의조언(NCS);count=ceil(레벨/2);order=앞에서부터 | instant | high | 인첸트1210(Opus)

### X01014 | 소환마법진 | 인첸트 | 카드 1장
- 효과문: 슬롯 유닛이 암흑 속성 마법유닛 / 이면 턴 십의자리수+1 만큼의 레 / 벨을 영구히 가지는 데스와이번 / 유닛으로 교체 후 아군 백 필드 / 지형1 파괴.
- 능력_규칙설명: ▶ 데스와이번 레벨은 모두 암흑 소울 (유지비 없음). / ▶ 지형 파괴 없으면 발동 되지 않음.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 데스와이번유닛으로 교체 | on_enchant | 슬롯 암흑 마법유닛; 지형 파괴 가능할 때 | ∅ | slot_unit | transform_card | card=데스와이번;level=턴 십의자리+1(암흑소울,영구) | instant | high | 인첸트1210(Opus)
  - r2 | 아군 백 필드지형1 파괴 | on_enchant | ∅ | ∅ | ally_backfield_terrain | destroy | count=1 | instant | high | 인첸트1210(Opus)

### X01016 | 불의제단 | 인첸트 | 카드 1장
- 효과문: 슬롯 유닛이 불 속성 마법유닛이 / 면 자신의 레벨에 따라 행동불능 / 상태인 특정 마법카드로 교체.
- 능력_규칙설명: ▶ 마법 목록 / * 1~2레벨 - 파이어볼 : 적군 필드 유닛 1,2,3 HP-2. / * 3~4레벨 - 파이어링 - 적군 필드 맨앞, 맨뒤 유닛 HP-4. / * 5레벨이상 - 불소나기 : 아군 필드 빈공간 전체에 파이어애로우 소환.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 자신의 레벨에 따라 행동불능상태인 특정 마법카드로 교체 | on_enchant | 슬롯 불 마법유닛; 1~2 파이어볼/3~4 파이어링/5+ 불소나기 | ∅ | slot_unit | transform_card | card=레벨별 불 마법;state=행동불능 | instant | high | 인첸트1210(Opus)

### X01017 | 한밤의포가 | 인첸트 | 카드 1장
- 효과문: 슬롯 유닛이 위자드 소속 유닛이 / 면, 행동불능시키고 슬롯 유닛의 / 레벨만큼 아군 필드 위자드 소속 / 유닛 전체 AP 증가.
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 행동불능 | on_enchant | 슬롯 위자드 소속 | ∅ | slot_unit | apply_status | status=행동불능 | n_turns:1 | high | 인첸트1210(Opus)
  - r2 | 아군 필드 위자드 소속유닛 전체 AP 증가 | on_enchant | ∅ | ∅ | all_allies | modify_stats | ap=+슬롯 레벨;scope=위자드 소속 | n_turns:1 | high | 인첸트1210(Opus)

### X01018 | 석양의바다 | 인첸트 | 카드 1장
- 효과문: 슬롯 마법 카드의 레벨 만큼 아군 / 필드 유닛 1의 AP/DP, 아군 필드 / 유닛2의 AP가 각각 감소한다.
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 아군필드 유닛 1의 APDP | on_enchant | 슬롯 카드가 마법 | ∅ | ally_field_unit_1 | modify_stats | ap=-마법 레벨;dp=-마법 레벨 | n_turns:1 | high | 인첸트1210(Opus)
  - r2 | 아군 필드유닛2의 AP가 각각 감소 | on_enchant | ∅ | ∅ | ally_field_unit_2 | modify_stats | ap=-마법 레벨 | n_turns:1 | high | 인첸트1210(Opus)

### X01019 | 파랑새의둥지 | 인첸트 | 카드 1장
- 효과문: 슬롯 유닛이 버드 종족이면, 슬롯 / 유닛을 아군 핸드 빈공간으로 이 / 동하고 해칭박버드 유닛을 아군 / 필드 맨 앞에 소환.
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 슬롯유닛을 아군 핸드 빈공간으로 이동 | on_enchant | 슬롯 버드 종족 | ∅ | slot_unit | move_card | destination=아군 핸드 빈공간 | instant | high | 인첸트1210(Opus)
  - r2 | 해칭박버드 유닛을 아군필드 맨 앞에 소환 | on_enchant | ∅ | ∅ | other | create_card | card=해칭빅버드;position=아군 필드 맨 앞 | instant | high | 인첸트1210(Opus)

### X01020 | 식인식물지대 | 인첸트 | 카드 1장
- 효과문: 슬롯 카드가 숲속성 유닛이면, 자 / 신의 =, × 코인 기호를 +로 영구 / 히 변경하고, 솔생성 공격기술을 / 영구히 부여한다.
- 능력_규칙설명: ★ 솔생성 : AP1 이상으로 공격시 자신의 속성 소울 1개를 다음턴에 추가한다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | =, × 코인 기호를 +로 영구히 변경 | on_enchant | 슬롯 숲 유닛 | ∅ | slot_unit | modify_coin | coin_sign(=,×)=+ | permanent | high | 인첸트1210(Opus)
  - r2 | 솔생성 공격기술을영구히 부여 | on_enchant | ∅ | ∅ | slot_unit | grant_skill | skill=솔생성 | permanent | high | 인첸트1210(Opus)

### X01021 | 공성전장 | 인첸트 | 카드 1장
- 효과문: 슬롯 유닛이 칭고르 소속 유닛이 / 면, 아군 필드 칭고르 소속 유닛 / 의 종족 수를 유지 턴으로 하는 / 중급강화상태 부여.
- 능력_규칙설명: ★ 중급강화 상태 : AP/HP+2 DP+1.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 종족 수를 유지 턴으로 하는중급강화상태 부여 | on_enchant | 슬롯 칭고르 소속 | ∅ | slot_unit | apply_status | status=중급강화;turns=아군 필드 칭고르 유닛 종족 수 | variable_turns | high | 인첸트1210(Opus)

### X01022 | 파소에천문대 | 인첸트 | 카드 1장
- 효과문: 슬롯 유닛이 금속 속성 야수 유닛 / 이면 슬롯 유닛 AP 절반(올림)으 / 로 적 필드 유닛 1,2 DP 감소 후 / 해당 인챈트 다음 슬롯으로 이동.
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 적 필드 유닛 1,2 DP 감소 | on_enchant | 슬롯 금속 야수; 값=ceil(슬롯 AP/2) | ∅ | enemy_field_unit_1 | modify_stats | dp=-ceil(슬롯 AP/2) | n_turns:1 | high | 인첸트1210(Opus)
  - r2 | 적 필드 유닛 1,2 DP 감소 | on_enchant | ∅ | ∅ | enemy_field_unit_2 | modify_stats | dp=-ceil(슬롯 AP/2) | n_turns:1 | high | 인첸트1210(Opus)
  - r3 | 해당 인챈트 다음 슬롯으로 이동 | on_enchant | ∅ | ∅ | slot_enchant | move_card | destination=다음 슬롯 | instant | high | 인첸트1210(Opus)

### X01023 | 험한장삿길 | 인첸트 | 카드 1장
- 효과문: 슬롯 카드가 대지 속성 마법이면, / 아군 필드 유닛 1,2 는 해당 슬롯 / 대지 마법 레벨만큼 HP 증가.
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 아군 필드 유닛 1,2 는 해당 슬롯대지 마법 레벨만큼 HP 증가 | on_enchant | 슬롯 대지 마법 | ∅ | ally_field_unit_1 | modify_stats | hp=+마법 레벨 | n_turns:1 | high | 인첸트1210(Opus)
  - r2 | 아군 필드 유닛 1,2 는 해당 슬롯대지 마법 레벨만큼 HP 증가 | on_enchant | ∅ | ∅ | ally_field_unit_2 | modify_stats | hp=+마법 레벨 | n_turns:1 | high | 인첸트1210(Opus)

### X01024 | 왕국훈련소 | 인첸트 | 카드 1장
- 효과문: 슬롯 유닛이 사막왕국 소속이면, / 행동불능 후 턴 십의 자리 수 +2 / 만큼을 유지 턴으로 상급 강화상 / 태를 부여한다.
- 능력_규칙설명: ★ 상급강화 상태 : AP/DP/HP+1, 코인+1, 코인확률+10%.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 행동불능 | on_enchant | 슬롯 사막왕국 소속 | ∅ | slot_unit | apply_status | status=행동불능 | n_turns:1 | high | 인첸트1210(Opus)
  - r2 | 턴 십의 자리 수 +2만큼을 유지 턴으로 상급 강화상태를 부여 | on_enchant | ∅ | ∅ | slot_unit | apply_status | status=상급강화;turns=턴 십의자리+2 | variable_turns | high | 인첸트1210(Opus)

### X01026 | 공중정원 | 인첸트 | 카드 1장
- 효과문: 슬롯 유닛이 빛 속성이면 행동불 / 능 후 적 필드 유닛 1의 HP를 슬 / 롯 빛속성 유닛 유소울만큼 감소.
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 행동불능 | on_enchant | 슬롯 빛 유닛 | ∅ | slot_unit | apply_status | status=행동불능 | n_turns:1 | high | 인첸트1210(Opus)
  - r2 | 적 필드 유닛 1의 HP를 슬롯 빛속성 유닛 유소울만큼 감소 | on_enchant | ∅ | ∅ | enemy_field_unit_1 | modify_stats | hp=-슬롯 유소울 | n_turns:1 | high | 인첸트1210(Opus)

### X01027 | 해골투척기 | 인첸트 | 카드 1장
- 효과문: 슬롯 마법 카드가 암흑 속성이면, / 아군 소각장의 카드를 아래에서부 / 터 2장 삭제하고 슬롯마법과 동일 / 한 레벨의 해골던지기 카드를 아 / 군 핸드 빈 공간에 생성한다.
- 능력_규칙설명: ★ 해골던지기 : 아군 필드 유닛 전체 공체-1 후 아군 필드 유닛 수만큼 적 전체 HP 데미지.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 아군 소각장의 카드를 아래에서부터 2장 삭제 | on_enchant | 슬롯 암흑 마법 | ∅ | ally_discard_pile | destroy | count=2;order=아래부터;mode=게임에서 제외 | instant | high | 인첸트1210(Opus)
  - r2 | 해골던지기 카드를 아군 핸드 빈 공간에 생성 | on_enchant | ∅ | ∅ | ally_hand_all | create_card | card=해골던지기;level=슬롯 마법 레벨 | instant | high | 인첸트1210(Opus)

### X01028 | 마녀의오두막 | 인첸트 | 카드 1장
- 효과문: 슬롯 유닛이 위치 소속이면, 슬롯 / 유닛의 레벨과 동일한 유지비를 / 지닌 적 필드 유닛 1에게 변이 상 / 태를 3턴간 부여하고, 슬롯 유닛 / 에게 마녀의모자 상태를 3턴간 부 / 여한다.
- 능력_규칙설명: ★ 마녀의모자 상태: 아군 필드 위치 소속 유닛 수만큼 HP증가, 마녀의 저주 공격기술 부여. / ★ 마녀의저주 : AP1 이상 공격시, 적 유닛이 변이상태 있으면 즉시 파괴. 없으면 변이상태 2턴간 부여.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 변이 상태를 3턴간 부여 | on_enchant | 슬롯 위치 소속; 유지비=슬롯 레벨인 적 필드 유닛1 | ∅ | enemy_field_unit_1 | apply_status | status=변이 | n_turns:3 | high | 인첸트1210(Opus)
  - r2 | 마녀의모자 상태를 3턴간 부여 | on_enchant | ∅ | ∅ | slot_unit | apply_status | status=마녀의모자 | n_turns:3 | high | 인첸트1210(Opus)

### X01029 | 지옥의옥좌 | 인첸트 | 카드 1장
- 효과문: 슬롯 유닛이 불 속성 장비 유닛이 / 면, 아군 핸드 카드 1을 소각하고 / 슬롯 유닛을 마신군주로 교체.
- 능력_규칙설명: ★ 마신군주 : ●●○○○○, 흡혈공격, 마법, 7+2C1/ ▼2-C1/ 6.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 아군 핸드 카드 1을 소각 | on_enchant | 슬롯 불 장비 | ∅ | ally_hand_card_one | discard_card | count=1 | instant | high | 인첸트1210(Opus)
  - r2 | 슬롯 유닛을 마신군주로 교체 | on_enchant | ∅ | ∅ | slot_unit | transform_card | card=마신군주 | instant | high | 인첸트1210(Opus)

### X01030 | 피의투기장 | 인첸트 | 카드 1장
- 효과문: 슬롯 카드가 유닛이면 적 필드 유 / 닛 전체 킬 수의 합만큼 HP 감소. / 슬롯 카드가 마법이면 아군 다음 / 위치의 슬롯으로 피의투기장 인챈 / 트 이동한다.
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 적 필드 유닛 전체 킬 수의 합만큼 HP 감소 | on_enchant | 슬롯 카드가 유닛 | ∅ | slot_unit | modify_stats | hp=-적 필드 킬수 합 | n_turns:1 | high | 사용자확인: 슬롯 유닛; 인첸트1210(Opus)
  - r2 | 아군 다음위치의 슬롯으로 피의투기장 인챈트 이동 | on_enchant | 슬롯 카드가 마법 | ∅ | slot_enchant | move_card | destination=아군 다음 슬롯 | instant | high | 인첸트1210(Opus)

### X01031 | 폭설 | 인첸트 | 카드 1장
- 효과문: 슬롯 카드가 마법이면, 슬롯 마법 / 의 레벨에 따른 빙결 상태를 아군 / 필드 유닛 전체에게 2턴간 부여하 / 고 적 필드 슬롯 1번으로 폭설 인 / 챈트 카드 이동.
- 능력_규칙설명: ▶ 1~2 레벨 : 하급빙결 상태. / ▶ 3~4레벨 : 중급빙결 상태. / ▶ 5레벨 이상 : 상급빙결 상태.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 빙결 상태를 아군필드 유닛 전체에게 2턴간 부여 | on_enchant | 슬롯 마법; 1~2 하급/3~4 중급/5+ 상급빙결 | ∅ | all_allies | apply_status | status=레벨별 빙결 | n_turns:2 | high | 인첸트1210(Opus)
  - r2 | 적 필드 슬롯 1번으로 폭설 인챈트 카드 이동 | on_enchant | ∅ | ∅ | slot_enchant | move_card | destination=적 1번 슬롯 | instant | high | 인첸트1210(Opus)

### X01032 | 펭귄바위 | 인첸트 | 카드 1장
- 효과문: 슬롯 유닛이 펭귄 종족이면, 상급 / 강화 상태를 2턴간 부여하고, 펭 / 귄바위 인첸트가 위치한 필드 슬 / 롯 번호만큼의 공체를 영구히 가 / 지는 펭귄솔져 카드를 아군 핸드 / 빈 공간에 소환 후 펭귄바위 인첸 / 트 아군 3번 슬롯으로 이동.
- 능력_규칙설명: ★ 상급강화 상태 : AP/DP/HP+1, 코인+1, 코인확률+10%.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 상급강화 상태를 2턴간 부여 | on_enchant | 슬롯 펭귄 종족 | ∅ | slot_unit | apply_status | status=상급강화 | n_turns:2 | high | 인첸트1210(Opus)
  - r2 | 펭귄솔져 카드를 아군 핸드빈 공간에 소환 | on_enchant | ∅ | ∅ | ally_hand_all | create_card | card=펭귄솔져;ap=hp=인첸트 슬롯 번호(영구) | instant | high | 인첸트1210(Opus)
  - r3 | 펭귄바위 인첸트 아군 3번 슬롯으로 이동 | on_enchant | ∅ | ∅ | slot_enchant | move_card | destination=아군 3번 슬롯 | instant | high | 인첸트1210(Opus)

### X01033 | 울창한숲 | 인첸트 | 카드 1장
- 효과문: 슬롯 카드가 플랜트 종족 유닛이 / 고, 아군 핸드 카드 수 이하 레벨 / 이면 동일한 유닛 1을 아군 핸드 / 빈공간에 복사 생성.
- 능력_규칙설명: ▶ 아이템까지 포함하여 복사.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 동일한 유닛 1을 아군 핸드빈공간에 복사 생성 | on_enchant | 슬롯 플랜트 유닛; 레벨 ≤ 아군 핸드 수; 아이템 포함 복사 | ∅ | ally_hand_all | create_card | card=슬롯 유닛 복사 | instant | high | 인첸트1210(Opus)

### X01034 | 버섯공생지 | 인첸트 | 카드 1장
- 효과문: 슬롯 카드가 숲속성 마법이면, 아 / 군 필드 다음 위치에 아군 백필드 / 버섯숲 지형 수x2만큼을 영구히 / HP로 가지는 유닛을 슬롯마법 레 / 벨에 따라 소환하고 슬롯 마법은 / 1레벨 증가하여 아군 핸드 빈 공 / 간으로 이동.
- 능력_규칙설명: ★ 1~2레벨 - 머슈룸맨. / ★ 3~4레벨 - 머슈룸킹. / ★ 5레벨 이상 - 혼머슈룸맨. / ▶ 증가되는 레벨은 모두 숲 소울.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 슬롯마법 레벨에 따라 소환 | on_enchant | 슬롯 숲 마법; 1~2 머슈룸맨/3~4 머슈룸킹/5+ 혼머슈룸맨 | ∅ | next_ally_field_unit | create_card | card=레벨별 머슈룸;hp=버섯숲 수×2(영구) | instant | high | 인첸트1210(Opus)
  - r2 | 슬롯 마법은1레벨 증가하여 아군 핸드 빈 공간으로 이동 | on_enchant | ∅ | ∅ | slot_card | move_card | destination=아군 핸드 빈공간;level=+1(숲) | instant | high | 인첸트1210(Opus)

### X01035 | 폭동현장 | 인첸트 | 카드 1장
- 효과문: 슬롯 카드가 금속 속성 마법이면, / 파괴 휴대용대포 카드를 장착 / 한 놓민 유닛 1,2를 아군 필드 다 / 음 위치에 소환하고, 아군 백필드 / 금속 지형 1을 메마른대지 지형으 / 로 교체.
- 능력_규칙설명: ★ 휴대용대포 : +2 / 0 / +1 AC+1. / ★ 농민 : ●, 일반공격, 장비, 2+C1/ 0/ 3.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 파괴 | on_enchant | 슬롯 금속 마법 | ∅ | slot_card | destroy | ∅ | instant | high | 인첸트1210(Opus)
  - r2 | 휴대용대포 카드를 장착한 놓민 유닛 1,2를 아군 필드 다음 위치에 소환 | on_enchant | ∅ | ∅ | next_ally_field_unit | create_card | card=농민(휴대용대포 장착);count=2 | instant | high | 인첸트1210(Opus)
  - r3 | 아군 백필드금속 지형 1을 메마른대지 지형으로 교체 | on_enchant | ∅ | ∅ | ally_backfield_terrain | transform_card | card=메마른대지;pick=금속 지형1 | instant | high | 인첸트1210(Opus)

### X01036 | 아처리램파트 | 인첸트 | 카드 1장
- 효과문: 슬롯 유닛에게 장거리 기술 부여 / 후, 아군 적군 장거리 기술 보유 / 유닛의 레벨 합만큼 맨 뒤 유닛에 / 게 HP 데미지.
- 능력_규칙설명: ★ 장거리공격 : AP1 이상으로 공격시 상대에게 데미지를 주면 반격받지 않는다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 슬롯 유닛에게 장거리 기술 부여 | on_enchant | ∅ | ∅ | slot_unit | grant_skill | skill=장거리공격 | n_turns:1 | high | 인첸트1210(Opus)
  - r2 | 맨 뒤 유닛에게 HP 데미지 | on_enchant | 값=아군·적군 장거리 보유 유닛 레벨합 | ∅ | last_enemy_field_unit | deal_damage | hp=장거리 유닛 레벨합 | instant | high | 사용자확인: 적 필드 맨 뒤; 인첸트1210(Opus)

### X01037 | 석양의대지 | 인첸트 | 카드 1장
- 효과문: 슬롯 카드가 유닛이면, 적 필드 / 유닛 중 슬롯 유닛과 이름 수가 / 동일한 유닛 전체는 아군 백필드 / 의 메마른대지 지형 수만큼 AP감 / 소, 절반(올림)만큼 DP감소.
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 메마른대지 지형 수만큼 AP감소, 절반(올림)만큼 DP감소 | on_enchant | 슬롯 유닛; 이름수가 같은 적 필드 유닛 | ∅ | all_enemies | modify_stats | ap=-메마른대지 수;dp=-ceil(수/2) | n_turns:1 | high | 인첸트1210(Opus)

### X01038 | 코끼리안식처 | 인첸트 | 카드 1장
- 효과문: 슬롯 카드가 야수 유닛이면, 행동 / 불능 후 슬롯 유닛의 대지 소울만 / 큼 아군 적군 LP 증가. (최대3)
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 행동불능 | on_enchant | 슬롯 야수 유닛 | ∅ | slot_unit | apply_status | status=행동불능 | n_turns:1 | high | 인첸트1210(Opus)
  - r2 | 아군 적군 LP 증가. (최대3) | on_enchant | ∅ | ∅ | own_player | modify_lp | lp=+min(슬롯 대지 소울,3) | instant | high | 인첸트1210(Opus)
  - r3 | 아군 적군 LP 증가. (최대3) | on_enchant | ∅ | ∅ | enemy_player | modify_lp | lp=+min(슬롯 대지 소울,3) | instant | high | 인첸트1210(Opus)

### X01039 | 생츄어리 | 인첸트 | 카드 1장
- 효과문: 슬롯 카드가 프리스트 소속 유닛 / 이 아니면, 망각상태를 2턴간 부 / 여한 후 해당 인첸트는 적 필드 / 슬롯 1로 이동. 슬롯 카드가 프리 / 스트 소속 유닛이면 아군 핸드 카 / 드 수 만큼 공방 증가하고 순화공 / 격기술을 영구히 부여한다. / By - Zerg0406
- 능력_규칙설명: ★ 순화능력 : AP1 이상으로 공격시 상대 AP가 5 이상이면 공격 후 상대 AP/DP=0.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 망각상태를 2턴간 부여 | on_enchant | 슬롯이 프리스트 아님 | ∅ | slot_unit | apply_status | status=망각 | n_turns:2 | high | 인첸트1210(Opus)
  - r2 | 해당 인첸트는 적 필드슬롯 1로 이동 | on_enchant | ∅ | ∅ | slot_enchant | move_card | destination=적 1번 슬롯 | instant | high | 인첸트1210(Opus)
  - r3 | 아군 핸드 카드 수 만큼 공방 증가 | on_enchant | 슬롯 프리스트 | ∅ | slot_unit | modify_stats | ap=+핸드 수;dp=+핸드 수 | n_turns:1 | high | 인첸트1210(Opus)
  - r4 | 순화공격기술을 영구히 부여 | on_enchant | ∅ | ∅ | slot_unit | grant_skill | skill=순화공격 | permanent | high | 인첸트1210(Opus)

### X01040 | 왕립대학 | 인첸트 | 카드 1장
- 효과문: 슬롯 카드가 3레벨 이상 마법 능 / 력 유닛이면, 자신의 빛 소울만큼 / AP/HP 증가하고, 지형이 아닌 아 / 군 핸드 카드 1을 자신의 레벨이 / 유지된 라이트닝볼트로 교체.
- 능력_규칙설명: ★ 라이트닝볼트 : 적 유닛 1, 2 AP=0, HP-2. / ex) 지형이 아닌 핸드카드1이 2불 소울 파이어볼이 라면 발동비용 2불 소울인 라이트닝볼트 카드로 교체. / ◈ FM 도움말 - 인첸트 유지비 (FAQ "인첸트" 검색). / ① 자신이 장착한 아군 슬롯 맨 위 인첸트만 유지비 지불 (파란색 장착 표시의 인첸트). / ② 인첸트 유지비는 소울코스트시에 지불되므로, 인첸트를 장착한 턴에는 유지비 없음. / ③ 인첸트의 공격/방어시점과 자신의 공격/방어턴이 일치하는 경우에만 유지비 지불. / ex) 방어시점 인첸트가 미리 슬롯에 장착된 경우, 자신의 방어턴 소울코스트시에 유지비 지불되며 인첸트 효과 발동.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 자신의 빛 소울만큼APHP 증가 | on_enchant | 슬롯 3레벨 이상 마법능력 | ∅ | slot_unit | modify_stats | ap=+빛소울;hp=+빛소울 | n_turns:1 | high | 인첸트1210(Opus)
  - r2 | 자신의 레벨이유지된 라이트닝볼트로 교체 | on_enchant | 지형 아닌 아군 핸드 카드1 | ∅ | ally_hand_card_one | transform_card | card=라이트닝볼트(레벨 유지) | instant | high | 인첸트1210(Opus)

### X01041 | 어둠의성 | 인첸트 | 카드 1장
- 효과문: 슬롯 네크로멘서 유닛 레벨 절반 / (올림)만큼 아군 소각장에 고스 / 트 카드 생성 후 생성된 카드 수 / 이하 레벨인 아군 핸드 네크로멘 / 서 유닛을 아군 필드 맨 뒤 이동.
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 아군 소각장에 고스트 카드 생성 | on_enchant | 슬롯 네크로멘서; 수=ceil(레벨/2) | ∅ | ally_discard_pile | create_card | card=고스트;count=ceil(레벨/2) | instant | high | 인첸트1210(Opus)
  - r2 | 아군 핸드 네크로멘서 유닛을 아군 필드 맨 뒤 이동 | on_enchant | 레벨 ≤ 생성 수 | ∅ | ally_hand_all | move_card | destination=아군 필드 맨 뒤;scope=네크로멘서 유닛 | instant | high | 인첸트1210(Opus)

### X01042 | 어둠의문 | 인첸트 | 카드 1장
- 효과문: 슬롯 유닛이 브로커, 갬블러 소속 / 유닛이고, 일반SP 카드를 장착하 / 고 있으면 아군 소각장에 일반SP / 카드를 3장 생성. 일반SP 카드를 / 장착하고 있지 않으면 일반SP 카 / 드를 장착.
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 아군 소각장에 일반SP카드를 3장 생성 | on_enchant | 슬롯 브로커·갬블러; 일반SP 장착 | ∅ | ally_discard_pile | create_card | card=일반SP;count=3 | instant | high | 인첸트1210(Opus)
  - r2 | 일반SP 카드를 장착 | on_enchant | 일반SP 미장착 | ∅ | slot_unit | equip_card | item=일반SP | while_equipped | high | 인첸트1210(Opus)

### X01043 | 헬리오스 | 인첸트 | 카드 1장
- 효과문: 슬롯 유닛이 불속성 장비유닛이면 / 슬롯 유닛의 유지비와 인챈트 유 / 지턴의 차이만큼 적 1,2 HP 데미 / 지 후 인챈트를 앞슬롯으로 이동.
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 적 1,2 HP 데미지 | on_enchant | 슬롯 불 장비; 값=¦유지비-유지턴¦ | ∅ | enemy_field_unit_1 | deal_damage | hp=¦유지비-유지턴¦ | instant | high | 인첸트1210(Opus)
  - r2 | 적 1,2 HP 데미지 | on_enchant | ∅ | ∅ | enemy_field_unit_2 | deal_damage | hp=¦유지비-유지턴¦ | instant | high | 인첸트1210(Opus)
  - r3 | 인챈트를 앞슬롯으로 이동 | on_enchant | ∅ | ∅ | slot_enchant | move_card | destination=앞 슬롯 | instant | high | 인첸트1210(Opus)

### X01045 | 어시장 | 인첸트 | 카드 1장
- 효과문: 슬롯 물속성 야수 유닛 1과 아군 / 핸드 물속성 야수 유닛 1을 교체. / 교체 전 핸드 유닛이 슬롯 유닛보 / 다 레벨이 낮을 경우 교체 유닛의 / 레벨 차이만큼 적 필드 유닛1 공 / 체 감소.
- 능력_규칙설명: ◈ FM 도움말 - 인첸트 유지비 (FAQ "인첸트" 검색). / ① 자신이 장착한 아군 슬롯 맨 위 인첸트만 유지비 지불 (파란색 장착 표시의 인첸트). / ② 인첸트 유지비는 소울코스트시에 지불되므로, 인첸트를 장착한 턴에는 유지비 없음. / ③ 인첸트의 공격/방어시점과 자신의 공격/방어턴이 일치하는 경우에만 유지비 지불. / ex) 방어시점 인첸트가 미리 슬롯에 장착된 경우, 자신의 방어턴 소울코스트시에 유지비 지불되며 인첸트 효과 발동.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 아군핸드 물속성 야수 유닛 1을 교체 | on_enchant | 슬롯 물 야수 | ∅ | slot_unit | move_card | swap_with=아군 핸드 물 야수 유닛1 | instant | high | 인첸트1210(Opus)
  - r2 | 레벨 차이만큼 적 필드 유닛1 공체 감소 | on_enchant | 교체 전 핸드 유닛 레벨 < 슬롯 | ∅ | enemy_field_unit_1 | modify_stats | ap=-레벨 차이;hp=-레벨 차이 | n_turns:1 | high | 인첸트1210(Opus)

### X01047 | 정글 | 인첸트 | 카드 1장
- 효과문: 슬롯 숲속성 야수 유닛에게 치명 / 공격을 영구히 부여하고, 슬롯 유 / 닛 아군 필드 숲속성 야수능력 유 / 닛 수만큼 공체 증가.
- 능력_규칙설명: ★ 치명공격(공격기술) : AP1 이상으로 공격시, 상대의 HP=1.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 치명공격을 영구히 부여 | on_enchant | 슬롯 숲 야수 | ∅ | slot_unit | grant_skill | skill=치명공격 | permanent | high | 인첸트1210(Opus)
  - r2 | 아군 필드 숲속성 야수능력 유닛 수만큼 공체 증가 | on_enchant | ∅ | ∅ | slot_unit | modify_stats | ap=+숲 야수 수;hp=+숲 야수 수 | n_turns:1 | high | 인첸트1210(Opus)

### X01049 | 무기상의뒷문 | 인첸트 | 카드 1장
- 효과문: 슬롯 유닛이 브로커, 콜렉터 소속 / 유닛이고 아군 소각장에 SP/보석 / 카드가 10장 초과일 경우 초과된 / 수만큼 적 필드 유닛1에게 HP 데 / 미지를 준다.
- 능력_규칙설명: ▶ SP/보석카드 종류 : 오천만SP, 삼천만SP, 천만SP, 오백만SP, 삼백만SP, 백만SP, 오십만SP, 삼십만SP, 십만SP, 오만SP, 삼만SP, 일만SP, 오천SP, 삼천SP, 일천SP, 탄자나이트, 다이아몬드, 루비, 에메랄드, 사파이어, 토파즈.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 초과된수만큼 적 필드 유닛1에게 HP 데미지 | on_enchant | 슬롯 브로커·콜렉터; 아군 소각장 SP·보석 카드 >10 | ∅ | enemy_field_unit_1 | deal_damage | hp=초과 수 | instant | high | 인첸트1210(Opus)

### X01053 | 마법학장실 | 인첸트 | 카드 1장
- 효과문: 슬롯 카드가 유닛이고 적 필드에 / 마법학교 소속만 존재하며 적 소 / 각장에 마법따라하기 카드가 없 / 을 경우 슬롯 유닛과 적 필드 유 / 닛 1,2에게 입학추천서를 장착.
- 능력_규칙설명: ★ 입학추천서 : 일반공격기술부여, 0 / 0 / +4
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 슬롯 유닛과 적 필드 유닛 1,2에게 입학추천서를 장착 | on_enchant | 슬롯 유닛; 적 필드 마법학교만; 적 소각장에 마법따라하기 없음 | ∅ | slot_unit | equip_card | item=입학추천서 | while_equipped | high | 인첸트1210(Opus)
  - r2 | 슬롯 유닛과 적 필드 유닛 1,2에게 입학추천서를 장착 | on_enchant | ∅ | ∅ | enemy_field_unit_1 | equip_card | item=입학추천서 | while_equipped | high | 인첸트1210(Opus)
  - r3 | 슬롯 유닛과 적 필드 유닛 1,2에게 입학추천서를 장착 | on_enchant | ∅ | ∅ | enemy_field_unit_2 | equip_card | item=입학추천서 | while_equipped | high | 인첸트1210(Opus)

### X01054 | 비어있는둥지 | 인첸트 | 카드 1장
- 효과문: 슬롯 버드 종족 유닛 1에게 서먼 / 빅버드 방어기술 영구 부여.
- 능력_규칙설명: ★ 서먼빅버드(방어기술) : 자신 소멸시 다음위치에 빅버드 카드를 1장 생성한다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 서먼빅버드 방어기술 영구 부여 | on_enchant | 슬롯 버드 | ∅ | slot_unit | grant_skill | skill=서먼빅버드(방어) | permanent | high | 인첸트1210(Opus)

### X01055 | 공포의달빛 | 인첸트 | 카드 1장
- 효과문: 슬롯 카드가 마법 카드일 경우 아 / 군 필드 라이칸스롭 종족 유닛 전 / 체에게 광분공격 기술을 부여.
- 능력_규칙설명: ★ 광분공격 : 공격시 자신의 HP=1, 감소한 HP가 AP에 더해진다.(추가데미지)
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 아군 필드 라이칸스롭 종족 유닛 전체에게 광분공격 기술을 부여 | on_enchant | 슬롯 카드가 마법 | ∅ | all_allies | grant_skill | skill=광분공격;scope=라이칸스롭 | n_turns:1 | high | 인첸트1210(Opus)

### X01056 | 납골당 | 인첸트 | 카드 1장
- 효과문: 슬롯 카드가 암흑속성 유닛이면, / 슬롯 유닛 AP/HP+2 후 아군 백필 / 드에 위치한 묘지 지형 1을 죽음 / 의대지 지형으로 교체.
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 슬롯 유닛 APHP+2 | on_enchant | 슬롯 암흑 유닛 | ∅ | slot_unit | modify_stats | ap=+2;hp=+2 | n_turns:1 | high | 인첸트1210(Opus)
  - r2 | 묘지 지형 1을 죽음의대지 지형으로 교체 | on_enchant | ∅ | ∅ | ally_backfield_terrain | transform_card | card=죽음의대지;pick=묘지1 | instant | high | 인첸트1210(Opus)

### X01057 | 라바웜의둥지 | 인첸트 | 카드 1장
- 효과문: 슬롯 유닛이 야수능력이면, 슬롯 / 유닛의 AP을 0으로 변경하고, 변 / 경한 수치만큼 슬롯 유닛의 HP를 / 최대 5까지 증가.
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 슬롯유닛의 AP을 0으로 변경 | on_enchant | 슬롯 야수 | ∅ | slot_unit | set_stats | ap=0 | n_turns:1 | high | 인첸트1210(Opus)
  - r2 | 변경한 수치만큼 슬롯 유닛의 HP를최대 5까지 증가 | on_enchant | ∅ | ∅ | slot_unit | modify_stats | hp=+min(변경량,5) | n_turns:1 | high | 인첸트1210(Opus)

### X01058 | 폭탄제조장 | 인첸트 | 카드 1장
- 효과문: 슬롯 유닛이 폭탄화살 아이템을 / 장착한 경우, 아군 핸드 빈공간 / 에 폭탄화살 아이템1 생성.
- 능력_규칙설명: ★ 폭탄화살 : 화염공격부여, +4 / -1 / +1
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 아군 핸드 빈공간에 폭탄화살 아이템1 생성 | on_enchant | 슬롯 유닛 폭탄화살 장착 | ∅ | ally_hand_all | create_card | card=폭탄화살;count=1 | instant | high | 인첸트1210(Opus)

### X01060 | 겨울계단 | 인첸트 | 카드 1장
- 효과문: 슬롯 카드가 마법이면, 아군 필드 / 유닛1의 AP/DP+2 후 슬롯 카드 / 가 유닛이면, 3턴간 한파 상태를 / 부여. 인챈트 발동 후 겨울계단 / 인챈트 적 1번슬롯으로 이동.
- 능력_규칙설명: ★ 한파 상태 : DP-1, HP-1씩 턴마다 축적된다.(최대 3턴)
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 아군 필드유닛1의 APDP+2 | on_enchant | 슬롯 카드가 마법 | ∅ | ally_field_unit_1 | modify_stats | ap=+2;dp=+2 | n_turns:1 | high | 인첸트1210(Opus)
  - r2 | 3턴간 한파 상태를부여 | on_enchant | 슬롯 카드가 유닛 | ∅ | slot_unit | apply_status | status=한파 | n_turns:3 | high | 인첸트1210(Opus)
  - r3 | 겨울계단인챈트 적 1번슬롯으로 이동 | on_enchant | ∅ | ∅ | slot_enchant | move_card | destination=적 1번 슬롯 | instant | high | 인첸트1210(Opus)

### X01061 | 모닥불 | 인첸트 | 카드 1장
- 효과문: 슬롯 유닛이 재생능력 유닛이면, / 강한재생능력으로 영구히 변경시 / 키고, 강한재생능력이면 아군 핸 / 드 유닛1 체력의열매 장착.
- 능력_규칙설명: ★ 재생능력(공격기술) : 공격시 자신의 HP+1 / ★ 강한재생 : 공격시 자신의 체력코인 수만큼(최대3) HP증가. / ★ 체력의열매 : 0 / 0 / +3
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 강한재생능력으로 영구히 변경 | on_enchant | 슬롯 재생능력 | ∅ | slot_unit | replace_skill | skill=강한재생 | permanent | high | 인첸트1210(Opus)
  - r2 | 아군 핸드 유닛1 체력의열매 장착 | on_enchant | 슬롯 강한재생 | ∅ | ally_hand_unit_one | equip_card | item=체력의열매 | while_equipped | high | 인첸트1210(Opus)

### X01062 | 위험한들판 | 인첸트 | 카드 1장
- 효과문: 슬롯 카드가 마법이면, 슬롯 마법 / 을 각성의열매를 장착한 도토리돌 / 격병으로 교체한다.
- 능력_규칙설명: ▶ 각성의열매 : 광분공격부여, =6/ 0/ +1 / ▶ 도토리돌격병 : 자폭공격, 3×C3 / 0+C1/ 4×C2
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 각성의열매를 장착한 도토리돌격병으로 교체 | on_enchant | 슬롯 카드가 마법 | ∅ | slot_card | transform_card | card=도토리돌격병(각성의열매 장착) | instant | high | 인첸트1210(Opus)

### X01063 | 잊혀진결계 | 인첸트 | 카드 1장
- 효과문: 슬롯 장비 유닛에게 야수조련 특 / 수능력을 영구히 부여하고, 적 필 / 드 야수 제외 맨 뒤 유닛1에게 야 / 수화 상태를 3턴간 부여한다.
- 능력_규칙설명: ★ 야수화 : 야수 능력으로 변경
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 야수조련 특수능력을 영구히 부여 | on_enchant | 슬롯 장비 | ∅ | slot_unit | grant_skill | skill=야수조련 | permanent | high | 인첸트1210(Opus)
  - r2 | 적 필드 야수 제외 맨 뒤 유닛1에게 야수화 상태를 3턴간 부여 | on_enchant | ∅ | ∅ | last_enemy_field_unit | apply_status | status=야수화;pick=야수 아닌 맨 뒤 유닛 | n_turns:3 | high | 인첸트1210(Opus)

### X01064 | 증축 | 인첸트 | 카드 1장
- 효과문: 슬롯 유닛 DP가 1이상이면 DP만 / 큼 적 필드유닛 전체 AP/DP증가.
- 능력_규칙설명: ▶ 아군 필드 유닛 1이상 필요
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | DP만큼 적 필드유닛 전체 APDP증가 | on_enchant | 슬롯 DP ≥1; 아군 필드 유닛 ≥1 | ∅ | all_enemies | modify_stats | ap=+슬롯 DP;dp=+슬롯 DP | n_turns:1 | high | 인첸트1210(Opus)

### X01065 | 낙석위험지대 | 인첸트 | 카드 1장
- 효과문: 슬롯 유닛과 적 필드 유닛1을 낙 / 석카드로 변경.
- 능력_규칙설명: ▶ 낙석 : 적 필드 유닛 전체 물리데미지 2 / ◈ FM 도움말 - 인첸트 유지비 (FAQ "인첸트" 검색). / ① 자신이 장착한 아군 슬롯 맨 위 인첸트만 유지비 지불 (파란색 장착 표시의 인첸트). / ② 인첸트 유지비는 소울코스트시에 지불되므로, 인첸트를 장착한 턴에는 유지비 없음. / ③ 인첸트의 공격/방어시점과 자신의 공격/방어턴이 일치하는 경우에만 유지비 지불. / ex) 방어시점 인첸트가 미리 슬롯에 장착된 경우, 자신의 방어턴 소울코스트시에 유지비 지불되며 인첸트 효과 발동.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 슬롯 유닛과 적 필드 유닛1을 낙석카드로 변경 | on_enchant | ∅ | ∅ | slot_unit | transform_card | card=낙석 | instant | high | 인첸트1210(Opus)
  - r2 | 적 필드 유닛1을 낙석카드로 변경 | on_enchant | ∅ | ∅ | enemy_field_unit_1 | transform_card | card=낙석 | instant | high | 인첸트1210(Opus)

### X01066 | 피의전장 | 인첸트 | 카드 1장
- 효과문: 슬롯 대지 속성 유닛이 장착한 아 / 이템을 파괴하고, 아군 핸드 대지 / 속성 유닛 1,2에게 파괴된 아이템 / 을 장착한다.
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 장착한 아이템을 파괴 | on_enchant | 슬롯 대지 유닛 | ∅ | slot_unit | destroy | card=장착 아이템 | instant | high | 인첸트1210(Opus)
  - r2 | 아군 핸드 대지속성 유닛 1,2에게 파괴된 아이템을 장착 | on_enchant | ∅ | ∅ | ally_hand_all | equip_card | item=파괴 아이템 복사;pick=대지 핸드 유닛 1,2 | while_equipped | high | 인첸트1210(Opus)

### X01067 | 구름고양이집 | 인첸트 | 카드 1장
- 효과문: 슬롯 유닛이 야수 유닛이면, 슬롯 / 유닛에게 아군 필드 유닛 수만큼 / 의 턴수를 가지는 누명상태를 부 / 여한다.
- 능력_규칙설명: ★ 누명 상태 : 소울코스트시 킬수 1 증가
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 아군 필드 유닛 수만큼의 턴수를 가지는 누명상태를 부여 | on_enchant | 슬롯 야수 | ∅ | slot_unit | apply_status | status=누명;turns=아군 필드 유닛 수 | variable_turns | high | 인첸트1210(Opus)

### X01068 | 국경의망루 | 인첸트 | 카드 1장
- 효과문: 슬롯 유닛이 FREE 등급의 유닛이 / 면 이름수만큼 AP증가, 이름부족 / 수(6-카드이름수) 만큼 HP 증가.
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 이름수만큼 AP증가, 이름부족수(6-카드이름수) 만큼 HP 증가 | on_enchant | 슬롯 FREE 등급 | ∅ | slot_unit | modify_stats | ap=+이름수;hp=+(6-이름수) | n_turns:1 | high | 인첸트1210(Opus)

### X01069 | 불멸의안식처 | 인첸트 | 카드 1장
- 효과문: 슬롯 암흑속성 유닛에게 데스브레 / 스 공격기술을 영구히 부여하고, / 슬롯 유닛의 AP을 아군 필드 유닛 / 수만큼 증가.
- 능력_규칙설명: ★ 데스브레스 : 적1 파괴시, 아군 소각장에 파괴된 유닛의 레벨 만큼 죽음의대지 생성.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 데스브레스 공격기술을 영구히 부여 | on_enchant | 슬롯 암흑 | ∅ | slot_unit | grant_skill | skill=데스브레스 | permanent | high | 인첸트1210(Opus)
  - r2 | 슬롯 유닛의 AP을 아군 필드 유닛수만큼 증가 | on_enchant | ∅ | ∅ | slot_unit | modify_stats | ap=+아군 필드 유닛 수 | n_turns:1 | high | 인첸트1210(Opus)

### X01070 | 활발한연구소 | 인첸트 | 카드 1장
- 효과문: 슬롯 암흑 속성 유닛에게 부여된 / 상태를 모두 제거하고 제거된 상 / 태수만큼 슬롯 유닛 AP/HP 증가.
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 부여된상태를 모두 제거 | on_enchant | 슬롯 암흑 | ∅ | slot_unit | remove_status | all | instant | high | 인첸트1210(Opus)
  - r2 | 제거된 상태수만큼 슬롯 유닛 APHP 증가 | on_enchant | ∅ | ∅ | slot_unit | modify_stats | ap=+제거 수;hp=+제거 수 | n_turns:1 | high | 인첸트1210(Opus)

### X01073 | 역류하는폭포 | 인첸트 | 카드 1장
- 효과문: 슬롯 유닛에 부여되어 있는 상태를 모두 제거하고, 중급블라인드 상태를 2턴간 부여.
- 능력_규칙설명: ★ 중급블라인드 상태 : AP-4. / ▶ 슬롯 유닛에 상태가 없는 경우에도 중급블라인드 상태는 부여.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 슬롯 유닛에 부여되어 있는 상태를 모두 제거 | on_enchant | ∅ | ∅ | slot_unit | remove_status | all | instant | high | 인첸트1210(Opus)
  - r2 | 중급블라인드 상태를 2턴간 부여 | on_enchant | ∅ | ∅ | slot_unit | apply_status | status=중급블라인드 | n_turns:2 | high | 인첸트1210(Opus)

### X01075 | 보금자리 | 인첸트 | 카드 1장
- 효과문: 슬롯 유닛의 공격기술이 솔생성이면 적 필드유닛 1,2 중 일반공격 / 이 아닌 유닛의 AP 1 감소 후 솔 / 감소 공격기술 부여.
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 일반공격이 아닌 유닛의 AP 1 감소 | on_enchant | 슬롯 공격기술이 솔생성 | ∅ | enemy_field_unit_1 | modify_stats | ap=-1;filter=일반공격 아님 | n_turns:1 | high | 인첸트1210(Opus)
  - r2 | 일반공격이 아닌 유닛의 AP 1 감소 | on_enchant | ∅ | ∅ | enemy_field_unit_2 | modify_stats | ap=-1;filter=일반공격 아님 | n_turns:1 | high | 인첸트1210(Opus)
  - r3 | 솔감소 공격기술 부여 | on_enchant | ∅ | ∅ | enemy_field_unit_1 | grant_skill | skill=솔감소 | n_turns:1 | high | 사용자확인: 1,2 각각 적용; 인첸트1210(Opus)
  - r4 | 솔감소 공격기술 부여 | on_enchant | ∅ | ∅ | enemy_field_unit_2 | grant_skill | skill=솔감소 | n_turns:1 | high | 사용자확인: 1,2 각각 적용; 인첸트1210(Opus)

### X01076 | 독성포자지대 | 인첸트 | 카드 1장
- 효과문: 슬롯 숲속성 유닛이 일반공격이면 중급중독공격 영구 부여. 중급중 / 독공격이면 상급중독공격으로 영 / 구 변경.
- 능력_규칙설명: ★ 상급중독공격(공격기술) : AP1이상으로 공격시, 상대 유닛이 마법/만능이면 3턴간 상급중독 상태 부여. / ★ 중급중독공격 : AP1이상으로 공격시, 상대 유닛이 장비/야수면 3턴간 중급 중독 부여. / ★ 상급중독 상태 : AP-1, DP-2, HP-4. / ★ 중급중독 상태 : HP-3.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 일반공격이면 중급중독공격 영구 부여 | on_enchant | 슬롯 숲 유닛 일반공격 | ∅ | slot_unit | replace_skill | skill=중급중독공격 | permanent | high | 인첸트1210(Opus)
  - r2 | 중급중독공격이면 상급중독공격으로 영구 변경 | on_enchant | 중급중독공격 보유 | ∅ | slot_unit | replace_skill | skill=상급중독공격 | permanent | high | 인첸트1210(Opus)

### X01077 | 파괴된마을 | 인첸트 | 카드 1장
- 효과문: 슬롯 유닛이 일반공격기술 유닛이 / 아니면 모조단검 장착.
- 능력_규칙설명: ★ 모조단검 : 일반공격부여, -2 / -2 / 0. / ▶ 이미 아이템 장착하고 있는 경우 효과없음.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 모조단검 장착 | on_enchant | 슬롯 일반공격 아님; 아이템 미장착 | ∅ | slot_unit | equip_card | item=모조단검 | while_equipped | high | 인첸트1210(Opus)

### X01081 | 차원의문 | 인첸트 | 카드 1장
- 효과문: 슬롯 빛 속성 야수 유닛에게 마법 / 매료 공격기술을 부여하고, 적 필 / 드 맨 뒤 유닛1에게 마법화 상태 / 를 3턴간 부여.
- 능력_규칙설명: ★ 마법매료(공격기술) : AP 1이상 공격시, 아군 유닛이 야수면 적 마법 유닛을 아군 유닛과 동일한 소속으로 변경하여 아군 핸드에 NCS소울로 이동. / ★ 마법화 상태 : 마법능력으로 변경.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 마법매료 공격기술을 부여 | on_enchant | 슬롯 빛 야수 | ∅ | slot_unit | grant_skill | skill=마법매료 | n_turns:1 | high | 인첸트1210(Opus)
  - r2 | 적 필드 맨 뒤 유닛1에게 마법화 상태를 3턴간 부여 | on_enchant | ∅ | ∅ | last_enemy_field_unit | apply_status | status=마법화 | n_turns:3 | high | 인첸트1210(Opus)

### X01083 | 형양추격전 | 인첸트 | 카드 1장
- 효과문: 슬롯 유닛이 위나라 소속 유닛이 / 면, 자신의 유소울만큼 AP가 증 / 가하고 자신의 유지비만큼 HP가 / 증가한다. / ※ 발동시 슬롯 유닛이 위나라 소 / 속 아이템을 장착한 경우 AP/HP / 증가수치를 2 증가시킨다.
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 자신의 유소울만큼 AP가 증가하고 자신의 유지비만큼 HP가증가 | on_enchant | 슬롯 위나라 | ∅ | slot_unit | modify_stats | ap=+유소울;hp=+유지비 | n_turns:1 | high | 인첸트1210(Opus)
  - r2 | APHP증가수치를 2 증가 | on_enchant | 위나라 아이템 장착 | ∅ | slot_unit | modify_stats | ap=+2;hp=+2 | n_turns:1 | high | 인첸트1210(Opus)

### X01084 | 관도전투 | 인첸트 | 카드 1장
- 효과문: 슬롯 유닛의 HP가 100이상이면 파 / 괴하고 슬롯 유닛의 HP가 100미만 / 이면 슬롯 유닛 공방체 각각 1씩 / 감소한다. "관도전투" 인챈트 발 / 동 후 아군 다음 슬롯 이동.
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 슬롯 유닛의 HP가 100이상이면 파괴 | on_enchant | HP ≥100 | ∅ | slot_unit | destroy | ∅ | instant | high | 인첸트1210(Opus)
  - r2 | 슬롯 유닛 공방체 각각 1씩감소 | on_enchant | HP <100 | ∅ | slot_unit | modify_stats | ap=-1;dp=-1;hp=-1 | n_turns:1 | high | 인첸트1210(Opus)
  - r3 | "관도전투" 인챈트 발동 후 아군 다음 슬롯 이동 | on_enchant | ∅ | ∅ | slot_enchant | move_card | destination=아군 다음 슬롯 | instant | high | 인첸트1210(Opus)

### X01085 | 은혜갚기 | 인첸트 | 카드 1장
- 효과문: 슬롯 위나라 소속 유닛1의 AP 절 / 반(올림)만큼 적 필드 유닛 1에게 / HP 데미지를 준다. / ※ 발동후 슬롯 유닛이 위나라 소 / 속 아이템을 장착한 경우 슬롯 유 / 닛에게 중급생명회복 3턴 부여.
- 능력_규칙설명: ★ 중급생명회복상태 : HP +2.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 적 필드 유닛 1에게HP 데미지 | on_enchant | 슬롯 위나라; 값=ceil(AP/2) | ∅ | enemy_field_unit_1 | deal_damage | hp=ceil(슬롯 AP/2) | instant | high | 인첸트1210(Opus)
  - r2 | 슬롯 유닛에게 중급생명회복 3턴 부여 | on_enchant | 위나라 아이템 장착 | ∅ | slot_unit | apply_status | status=중급생명회복 | n_turns:3 | high | 인첸트1210(Opus)

### X01086 | 황건적토벌전 | 인첸트 | 카드 1장
- 효과문: 슬롯 유닛의 AP에 기호가 존재하 / 는 경우, 슬롯 유닛에게 솔감소공 / 격기술을 영구히 부여한다.
- 능력_규칙설명: ★ 솔감소 : AP 1이상 공격 시, 아군 다음턴 생성 소울 1 감소.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 솔감소공격기술을 영구히 부여 | on_enchant | 슬롯 AP에 기호 | ∅ | slot_unit | grant_skill | skill=솔감소 | permanent | high | 인첸트1210(Opus)

### X01087 | 장강의범람 | 인첸트 | 카드 1장
- 효과문: 슬롯 오나라 소속 유닛보다 DP가 / 높은 적 필드 유닛 1,2 AP/DP / 를 0으로 변경한다. / ※ 발동시 슬롯 유닛이 오나라 소 / 속 아이템을 장착한 경우 대상에 / 게 추가로 일반공격기술을 부여.
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 적 필드 유닛 1,2 APDP를 0으로 변경 | on_enchant | 슬롯 오나라; DP가 슬롯보다 높은 적 1,2 | ∅ | enemy_field_unit_1 | set_stats | ap=0;dp=0 | n_turns:1 | high | 인첸트1210(Opus)
  - r2 | 적 필드 유닛 1,2 APDP를 0으로 변경 | on_enchant | ∅ | ∅ | enemy_field_unit_2 | set_stats | ap=0;dp=0 | n_turns:1 | high | 인첸트1210(Opus)
  - r3 | 대상에게 추가로 일반공격기술을 부여 | on_enchant | 오나라 아이템 장착 | ∅ | enemy_field_unit_1 | grant_skill | skill=일반공격 | n_turns:1 | high | 인첸트1210(Opus)
  - r4 | 대상에게 추가로 일반공격기술을 부여 | on_enchant | ∅ | ∅ | enemy_field_unit_2 | grant_skill | skill=일반공격 | n_turns:1 | high | 인첸트1210(Opus)

### X01088 | 하남의옥새 | 인첸트 | 카드 1장
- 효과문: 슬롯 유닛의 공방체 합이 100이상 / 이면, 슬롯 유닛에게 전별 상태를 / 2턴간 부여.
- 능력_규칙설명: ★ 천벌 상태 : 자신의 킬수로 공방체 나눔(올림).
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 전별 상태를2턴간 부여 | on_enchant | 슬롯 공방체 합 ≥100 | ∅ | slot_unit | apply_status | status=천벌 | n_turns:2 | high | 인첸트1210(Opus)

### X01089 | 장판파의위용 | 인첸트 | 카드 1장
- 효과문: 슬롯 촉나라 소속 유닛에게 상급 / 중독공격 부여 후 적 필드 유닛 / 1,2에게 마법화 상태 3턴간 부여. / ※ 발동시 슬롯 유닛이 촉나라 소 / 속 아이템 장착한 경우 장착 아이 / 템에 상급중독공격/주문압도 기 / 술을 영구히 부여한다.
- 능력_규칙설명: ★ 상급중독공격(공격기술) : AP1이상으로 공격시, 상대 유닛이 마법/만능이면 3턴간 상급중독 상태 부여. / ★ 주문압도(방어기술) : 방어시, 상대 유닛이 마법이면 받는 데미지 2점 감소.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 상급중독공격 부여 | on_enchant | 슬롯 촉나라 | ∅ | slot_unit | grant_skill | skill=상급중독공격 | n_turns:1 | high | 인첸트1210(Opus)
  - r2 | 적 필드 유닛1,2에게 마법화 상태 3턴간 부여 | on_enchant | ∅ | ∅ | enemy_field_unit_1 | apply_status | status=마법화 | n_turns:3 | high | 인첸트1210(Opus)
  - r3 | 적 필드 유닛1,2에게 마법화 상태 3턴간 부여 | on_enchant | ∅ | ∅ | enemy_field_unit_2 | apply_status | status=마법화 | n_turns:3 | high | 인첸트1210(Opus)
  - r4 | 장착 아이템에 상급중독공격주문압도 기술을 영구히 부여 | on_enchant | 촉나라 아이템 장착 | ∅ | slot_unit | grant_skill | skill=상급중독공격,주문압도;on=장착 아이템 | permanent | high | 인첸트1210(Opus)
