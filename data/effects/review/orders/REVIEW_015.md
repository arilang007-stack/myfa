# REVIEW_015 — 효과 28개 재검수 (X01000 ~ X01033, 종류: 인첸트)

이 작업은 **이미 만들어진 효과 표를 원문과 다시 대조해 틀린 곳을 찾는 일**이다. 새로 분류하는 일이 아니다. 이전 맥락은 없다고 생각하고 아래 순서를 **번호대로** 따른다.

## 순서
1. **`data/effects/review/REVIEW_RULES.md`를 끝까지 읽는다.** 판정 기준·오류 유형·출력 형식이 거기 있다. (읽지 않고 시작하면 결과를 쓸 수 없다.)
2. **`data/effects/orders/LITE_RULES.md`를 끝까지 읽는다.** 허용 값(trigger/target/operation/duration)과 확정 규칙이 거기 있다.
3. 이 파일 아래의 ID 블록을 **위에서부터 하나씩** 읽는다. 블록마다 REVIEW_RULES 3장의 순서(원문 조각 나누기 → 조각마다 대응 줄 찾기 → 줄 점검 → 판정)를 **실제로 수행**한다. 코드·키워드 검색으로 자동 판정하지 않는다.
4. ID마다 판정 한 줄을 `data/effects/review/results/REVIEW_015_verdict.csv`에 쓴다 (OK / FIX / ASK).
5. FIX인 ID는 **그 ID의 줄 전체를 고친 버전**으로 `data/effects/review/results/REVIEW_015_fixrows.csv`에 쓴다 (12열 표준 형식, REVIEW_RULES 6장).
6. 제출 전에 REVIEW_RULES 8장의 자체 점검을 한다.
7. `data/effects/PROGRESS.md` 맨 아래에 한 줄 추가하고, 작업 브랜치 `chatgpt-workspace`에만 저장한다(`main`은 읽기 전용). 그다음 **멈추고** 보고한다. 다음 주문서는 사용자가 지시할 때만 시작한다.

- 결과 파일 1: `data/effects/review/results/REVIEW_015_verdict.csv`
- 결과 파일 2: `data/effects/review/results/REVIEW_015_fixrows.csv` (FIX가 하나도 없으면 헤더만 있는 파일)
- 보고 형식(한 줄): `REVIEW_015 완료. ID 28/28, OK a / FIX b / ASK c, 불확실: X0….`
- 이 파일에 있는 ID만 다룬다. 다른 ID·다른 파일의 내용을 가져와 섞지 않는다.

## 줄 표기법
현재 줄은 `r번호 | source_span | trigger | condition | cost | target | operation | value | duration | confidence | note` 순서다. `∅`는 빈칸이다. 원문의 `/`는 카드 위 줄바꿈 자리이므로 문장을 이어서 읽는다.

---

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
