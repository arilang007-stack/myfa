# REVIEW_016 — 효과 30개 재검수 (X01034 ~ X01070, 종류: 인첸트)

이 작업은 **이미 만들어진 효과 표를 원문과 다시 대조해 틀린 곳을 찾는 일**이다. 새로 분류하는 일이 아니다. 이전 맥락은 없다고 생각하고 아래 순서를 **번호대로** 따른다.

## 순서
1. **`data/effects/review/REVIEW_RULES.md`를 끝까지 읽는다.** 판정 기준·오류 유형·출력 형식이 거기 있다. (읽지 않고 시작하면 결과를 쓸 수 없다.)
2. **`data/effects/orders/LITE_RULES.md`를 끝까지 읽는다.** 허용 값(trigger/target/operation/duration)과 확정 규칙이 거기 있다.
3. 이 파일 아래의 ID 블록을 **위에서부터 하나씩** 읽는다. 블록마다 REVIEW_RULES 3장의 순서(원문 조각 나누기 → 조각마다 대응 줄 찾기 → 줄 점검 → 판정)를 **실제로 수행**한다. 코드·키워드 검색으로 자동 판정하지 않는다.
4. ID마다 판정 한 줄을 `data/effects/review/results/REVIEW_016_verdict.csv`에 쓴다 (OK / FIX / ASK).
5. FIX인 ID는 **그 ID의 줄 전체를 고친 버전**으로 `data/effects/review/results/REVIEW_016_fixrows.csv`에 쓴다 (12열 표준 형식, REVIEW_RULES 6장).
6. 제출 전에 REVIEW_RULES 8장의 자체 점검을 한다.
7. `data/effects/PROGRESS.md` 맨 아래에 한 줄 추가하고, 작업 브랜치 `chatgpt-workspace`에만 저장한다(`main`은 읽기 전용). 그다음 **멈추고** 보고한다. 다음 주문서는 사용자가 지시할 때만 시작한다.

- 결과 파일 1: `data/effects/review/results/REVIEW_016_verdict.csv`
- 결과 파일 2: `data/effects/review/results/REVIEW_016_fixrows.csv` (FIX가 하나도 없으면 헤더만 있는 파일)
- 보고 형식(한 줄): `REVIEW_016 완료. ID 30/30, OK a / FIX b / ASK c, 불확실: X0….`
- 이 파일에 있는 ID만 다룬다. 다른 ID·다른 파일의 내용을 가져와 섞지 않는다.

## 줄 표기법
현재 줄은 `r번호 | source_span | trigger | condition | cost | target | operation | value | duration | confidence | note` 순서다. `∅`는 빈칸이다. 원문의 `/`는 카드 위 줄바꿈 자리이므로 문장을 이어서 읽는다.

---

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
