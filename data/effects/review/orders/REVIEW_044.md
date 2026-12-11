# REVIEW_044 — 효과 34개 재검수 (X01774 ~ X01884, 종류: 아이템)

이 작업은 **이미 만들어진 효과 표를 원문과 다시 대조해 틀린 곳을 찾는 일**이다. 새로 분류하는 일이 아니다. 이전 맥락은 없다고 생각하고 아래 순서를 **번호대로** 따른다.

## 순서
1. **`data/effects/review/REVIEW_RULES.md`를 끝까지 읽는다.** 판정 기준·오류 유형·출력 형식이 거기 있다. (읽지 않고 시작하면 결과를 쓸 수 없다.)
2. **`data/effects/orders/LITE_RULES.md`를 끝까지 읽는다.** 허용 값(trigger/target/operation/duration)과 확정 규칙이 거기 있다.
3. 이 파일 아래의 ID 블록을 **위에서부터 하나씩** 읽는다. 블록마다 REVIEW_RULES 3장의 순서(원문 조각 나누기 → 조각마다 대응 줄 찾기 → 줄 점검 → 판정)를 **실제로 수행**한다. 코드·키워드 검색으로 자동 판정하지 않는다.
4. ID마다 판정 한 줄을 `data/effects/review/results/REVIEW_044_verdict.csv`에 쓴다 (OK / FIX / ASK).
5. FIX인 ID는 **그 ID의 줄 전체를 고친 버전**으로 `data/effects/review/results/REVIEW_044_fixrows.csv`에 쓴다 (12열 표준 형식, REVIEW_RULES 6장).
6. 제출 전에 REVIEW_RULES 8장의 자체 점검을 한다.
7. `data/effects/PROGRESS.md` 맨 아래에 한 줄 추가하고, 작업 브랜치 `chatgpt-workspace`에만 저장한다(`main`은 읽기 전용). 그다음 **멈추고** 보고한다. 다음 주문서는 사용자가 지시할 때만 시작한다.

- 결과 파일 1: `data/effects/review/results/REVIEW_044_verdict.csv`
- 결과 파일 2: `data/effects/review/results/REVIEW_044_fixrows.csv` (FIX가 하나도 없으면 헤더만 있는 파일)
- 보고 형식(한 줄): `REVIEW_044 완료. ID 34/34, OK a / FIX b / ASK c, 불확실: X0….`
- 이 파일에 있는 ID만 다룬다. 다른 ID·다른 파일의 내용을 가져와 섞지 않는다.

## 줄 표기법
현재 줄은 `r번호 | source_span | trigger | condition | cost | target | operation | value | duration | confidence | note` 순서다. `∅`는 빈칸이다. 원문의 `/`는 카드 위 줄바꿈 자리이므로 문장을 이어서 읽는다.

---

### X01774 | 민스트럴박스 | 아이템 | 카드 1장
- 효과문: -2 / +2 / +1
- 능력_규칙설명: ☆ 상성효과 : 민스트럴박스 장착시 : 태양의정령N _ AP+4, HC+1. / ☆ 상성카드 : 태양의정령N.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | -2 / +2 / +1 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=-2;dp=+2;hp=+1 | while_equipped | high | ∅
  - r2 | AP+4 | passive | 상성카드=태양의정령N | ∅ | equipped_unit | modify_stats | ap=+4 | while_equipped | high | ∅
  - r3 | HC+1 | passive | 상성카드=태양의정령N | ∅ | equipped_unit | modify_coin | hp_coin=+1 | while_equipped | medium | HC 의미 미확정; C/AC/DC/HC=코인 계열(사용자 확인 12-10)
  - r4 | 상성카드 : 태양의정령N | passive | ∅ | ∅ | equipped_unit | none | ∅ | instant | high | 기간정리1210:R4b

### X01776 | 아크스크롤 | 아이템 | 카드 1장
- 효과문: 0 / 0 / +3 / 격노기술부여
- 능력_규칙설명: 격노 / 방어시 적군 유닛에게 자신이 공격을 받으면 자신의 HP가 깎인 수치만큼 AP 상승.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 0 / 0 / +3 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=0;dp=0;hp=+3 | while_equipped | high | ∅
  - r2 | 격노기술부여 | passive | ∅ | ∅ | equipped_unit | grant_skill | skill=격노 | while_equipped | high | ∅
  - r3 | 방어시 적군 유닛에게 자신이 공격을 받으면 자신의 HP가 깎인 수치만큼 AP 상승 | on_defend | 방어 중 HP 감소량 | ∅ | self | modify_stats | ap=+감소한 HP | this_attack | medium | 방어 중 임시 AP 증가

### X01780 | 별의모래 | 아이템 | 카드 1장
- 효과문: 0 / ▲2 / 0 / 무빙디펜스기술부여
- 능력_규칙설명: 무빙디펜스 / 방어시 적군 유닛에게 자신이 공격을 받으면 행동불능 상태로 맨 뒤에 이동.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 0 / ▲2 / 0 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=0;dp=▲2;hp=0 | while_equipped | high | ∅
  - r2 | 무빙디펜스기술부여 | passive | ∅ | ∅ | equipped_unit | grant_skill | skill=무빙디펜스 | while_equipped | high | ∅
  - r3 | 행동불능 상태로 | on_defend | 자신이 공격받음 | ∅ | self | apply_status | status=행동불능 | n_turns:1 | medium | 맨 뒤로 이동하는 효과와 상태 부여를 분리
  - r4 | 맨 뒤에 이동 | on_defend | 자신이 공격받음 | ∅ | self | move_card | position=맨 뒤 | instant | medium | 맨 뒤로 이동

### X01783 | 블러디그레일 | 아이템 | 카드 1장
- 효과문: +2 / 0 / +1 HC+1 / ※ 고블린 종족유닛 장착시 하향,고정기호 영구제거 후 / 스피시즈상태 3턴 부여
- 능력_규칙설명: ◈ 아이템빌드업 : 장착시 하향, 고정 기호를 영구 제거 후 스피시즈상태 3턴 부여. / ★ 스피시즈상태 : 아군 필드, 핸드 유닛 중 자신과 같은 종족의 유닛 수에 따라 공방체 증가 (자신도 숫자에 포함). / 유닛1 : AP+1. / 유닛2 : AP+1, HP+1. / 유닛3 : AP+1, DP+1, HP+1. / 유닛4 : AP+2, DP+1, HP+1. / 유닛5 : AP+2, DP+1, HP+2. / 유닛6 : AP+2, DP+2, HP+2. / 유닛7 : AP+3, DP+2, HP+2. / 유닛8 : AP+3, DP+2, HP+3. / 유닛9 : AP+3, DP+3, HP+3. / 유닛10 : AP+4, DP+3, HP+3.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +2 / 0 / +1 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+2;dp=0;hp=+1 | while_equipped | high | ∅
  - r2 | HC+1 | passive | ∅ | ∅ | equipped_unit | modify_coin | hp_coin=+1 | while_equipped | medium | HC 의미 미확정; C/AC/DC/HC=코인 계열(사용자 확인 12-10)
  - r3 | 하향,고정기호 영구제거 | on_equip | 고블린 종족 유닛 장착 | ∅ | equipped_unit | remove_symbol | symbol=하향,고정 | permanent | high | ∅
  - r4 | 스피시즈상태 3턴 부여 | on_equip | 고블린 종족 유닛 장착 | ∅ | equipped_unit | apply_status | status=스피시즈상태 | n_turns:3 | medium | 스피시즈상태: 아군 필드·핸드에서 자신과 같은 종족인 유닛 수(자신 포함)에 따라 능력치 증가. 1명 AP+1; 2명 AP+1 HP+1; 3명 AP+1 DP+1 HP+1; 4명 AP+2 DP+1 HP+1; 5명 AP+2 DP+1 HP+2; 6명 AP+2 DP+2 HP+2; 7명 AP+3 DP+2 HP+2; 8명 AP+3 DP+2 HP+3; 9명 AP+3 DP+3 HP+3; 10명 AP+4 DP+3 HP+3.

### X01784 | 크리스탈보우 | 아이템 | 카드 1장
- 효과문: +1 / +1 / +1 AC+1 / ※ 머메이드 종족유닛 장착시 하향,고정기호 영구제거 / 후 스피시즈상태 3턴 부여
- 능력_규칙설명: ◈ 아이템빌드업 ★ 스피시즈상태 : 아군 필드, 핸드 유닛 중 자신과 같은 종족의 유닛 수에 따라 공방체 증가 (자신도 숫자에 포함). / 유닛1 : AP+1. / 유닛2 : AP+1, HP+1. / 유닛3 : AP+1, DP+1, HP+1. / 유닛4 : AP+2, DP+1, HP+1. / 유닛5 : AP+2, DP+1, HP+2. / 유닛6 : AP+2, DP+2, HP+2. / 유닛7 : AP+3, DP+2, HP+2. / 유닛8 : AP+3, DP+2, HP+3. / 유닛9 : AP+3, DP+3, HP+3. / 유닛10 : AP+4, DP+3, HP+3.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +1 / +1 / +1 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+1;dp=+1;hp=+1 | while_equipped | high | ∅
  - r2 | AC+1 | passive | ∅ | ∅ | equipped_unit | modify_coin | ap_coin=+1 | while_equipped | medium | AC 의미 미확정; C/AC/DC/HC=코인 계열(사용자 확인 12-10)
  - r3 | 하향,고정기호 영구제거 | on_equip | 머메이드 종족 유닛 장착 | ∅ | equipped_unit | remove_symbol | symbol=하향,고정 | permanent | high | ∅
  - r4 | 스피시즈상태 3턴 부여 | on_equip | 머메이드 종족 유닛 장착 | ∅ | equipped_unit | apply_status | status=스피시즈상태 | n_turns:3 | medium | 스피시즈상태: 아군 필드·핸드에서 자신과 같은 종족인 유닛 수(자신 포함)에 따라 능력치 증가. 1명 AP+1; 2명 AP+1 HP+1; 3명 AP+1 DP+1 HP+1; 4명 AP+2 DP+1 HP+1; 5명 AP+2 DP+1 HP+2; 6명 AP+2 DP+2 HP+2; 7명 AP+3 DP+2 HP+2; 8명 AP+3 DP+2 HP+3; 9명 AP+3 DP+3 HP+3; 10명 AP+4 DP+3 HP+3.

### X01790 | 프리즘스틱 | 아이템 | 카드 1장
- 효과문: +3 / =0 / +1 AC+1 / 무지개발산공격
- 능력_규칙설명: 무지개발산 / AP1이상으로 공격시 무지개발산 1장을 맨 뒤에 생성.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +3 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+3 | while_equipped | high | ∅
  - r2 | =0 | passive | ∅ | ∅ | equipped_unit | set_stats | dp=0 | while_equipped | high | ∅
  - r3 | +1 | passive | ∅ | ∅ | equipped_unit | modify_stats | hp=+1 | while_equipped | high | ∅
  - r4 | AC+1 | passive | ∅ | ∅ | equipped_unit | modify_coin | ap_coin=+1 | while_equipped | medium | AC 의미 미확정; C/AC/DC/HC=코인 계열(사용자 확인 12-10)
  - r5 | 무지개발산공격 | passive | ∅ | ∅ | equipped_unit | grant_skill | skill=무지개발산 | while_equipped | high | ∅
  - r6 | AP1이상으로 공격시 무지개발산 1장을 맨 뒤에 생성 | on_attack | AP ≥ 1 | ∅ | last_ally_field_unit | create_card | card=무지개발산;count=1;position=맨 뒤 | instant | medium | 맨 뒤 생성

### X01792 | 링카닌소드 | 아이템 | 카드 1장
- 효과문: +2 / 0 / +1 / 광분공격기술부여
- 능력_규칙설명: 광분공격 / 공격시 자신의 HP=1, 감소한 HP가 AP에 더해진다.(추가데미지)
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +2 / 0 / +1 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+2;dp=0;hp=+1 | while_equipped | high | ∅
  - r2 | 광분공격기술부여 | passive | ∅ | ∅ | equipped_unit | grant_skill | skill=광분공격 | while_equipped | high | ∅
  - r3 | 공격시 자신의 HP=1 | on_attack | ∅ | ∅ | self | set_stats | hp=1 | this_attack | medium | ∅
  - r4 | 감소한 HP가 AP에 더해진다.(추가데미지) | on_attack | 공격시 HP 감소 | ∅ | opponent | add_bonus_damage | 감소한 HP | this_attack | medium | HP 감소량만큼 추가 데미지

### X01798 | 고대의주문서 | 아이템 | 카드 1장
- 효과문: +1 / =0 / +1 / 매직인크리스부여
- 능력_규칙설명: 매직인크리스 / 적1 파괴시 상대 핸드 마법의 소환소울을 1 무소울 증가시킨다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +1 / =0 / +1 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+1;hp=+1 | while_equipped | high | ∅
  - r2 | =0 | passive | ∅ | ∅ | equipped_unit | set_stats | dp=0 | while_equipped | high | ∅
  - r3 | 매직인크리스부여 | passive | ∅ | ∅ | equipped_unit | grant_skill | skill=매직인크리스 | while_equipped | high | ∅
  - r4 | 상대 핸드 마법의 소환소울을 1 무소울 증가시킨다 | on_kill | 적 1 파괴; 상대 핸드의 마법 | ∅ | other | other | magic_summon_soul=+1;type=무소울 | permanent | medium | 적 1 파괴 시 발동. 상대 핸드의 마법 카드 소환소울을 무소울 1 증가시키는 동작이며 전용 operation enum이 없어 other로 보류; 기간정리1210:Q2

### X01809 | 모르겐주 | 아이템 | 카드 1장
- 효과문: 0 / =0 / +2 / 광분공격기술부여
- 능력_규칙설명: 광분공격 / 공격시 자신의 HP=1, 감소한 HP가 AP에 더해진다.(추가데미지)
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | =0 | passive | ∅ | ∅ | equipped_unit | set_stats | dp=0 | while_equipped | high | ∅
  - r2 | +2 | passive | ∅ | ∅ | equipped_unit | modify_stats | hp=+2 | while_equipped | high | ∅
  - r3 | 광분공격기술부여 | passive | ∅ | ∅ | equipped_unit | grant_skill | skill=광분공격 | while_equipped | high | ∅
  - r4 | 공격시 자신의 HP=1 | on_attack | ∅ | ∅ | self | set_stats | hp=1 | this_attack | medium | ∅
  - r5 | 감소한 HP가 AP에 더해진다.(추가데미지) | on_attack | 공격시 HP 감소 | ∅ | opponent | add_bonus_damage | 감소한 HP | this_attack | medium | HP 감소량만큼 추가 데미지

### X01810 | 사막의예언석 | 아이템 | 카드 1장
- 효과문: +1 / =2 / +2 -10%
- 능력_규칙설명: ☆ 상성효과 : DP/HP+1, HC-2. / ☆ 상성카드 : 왕가의조언자.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +1 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+1 | while_equipped | high | ∅
  - r2 | =2 | passive | ∅ | ∅ | equipped_unit | set_stats | dp=2 | while_equipped | high | ∅
  - r3 | +2 | passive | ∅ | ∅ | equipped_unit | modify_stats | hp=+2 | while_equipped | high | ∅
  - r4 | -10% | passive | ∅ | ∅ | equipped_unit | modify_coin | coin_rate=-10% | while_equipped | high | ∅
  - r5 | DP/HP+1 | passive | 상성카드=왕가의조언자 | ∅ | equipped_unit | modify_stats | dp=+1;hp=+1 | while_equipped | high | ∅
  - r6 | HC-2 | passive | 상성카드=왕가의조언자 | ∅ | equipped_unit | modify_coin | hp_coin=-2 | while_equipped | medium | HC 의미 미확정; C/AC/DC/HC=코인 계열(사용자 확인 12-10)
  - r7 | 상성카드 : 왕가의조언자 | passive | ∅ | ∅ | equipped_unit | none | ∅ | instant | high | 기간정리1210:R4b

### X01812 | 다크엠블럼 | 아이템 | 카드 1장
- 효과문: +1 / +1 / +1 / 중급중독공격기술부여 / ※ 클레제스츄악 소속 유닛 / 장착시 하향,고정기호 영구 / 제거 후 클랜상태 3턴 부여
- 능력_규칙설명: 중급중독공격 : AP1이상으로 공격시, 상대 유닛이 장비/야수면 3턴간 중급중독상태(HP-3) 부여. / ☆ 상성효과 : DP+1. / ☆ 상성카드 : 다크템플러, 다크뮤턴트. / ◈ 아이템빌드업 : 장착시 하향, 고정 기호를 영구 제거 후 클랜상태 3턴 부여. / ★ 클랜상태 : 아군 필드, 핸드 유닛 중 자신과 같은 소속의 유닛 수에 따라 공방체 증가 (자신도 숫자에 포함). / * AP+1 ~ AP+4,DP+3,HP+3.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +1 / +1 / +1 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+1;dp=+1;hp=+1 | while_equipped | high | ∅
  - r2 | 중급중독공격기술부여 | passive | ∅ | ∅ | equipped_unit | grant_skill | skill=중급중독공격 | while_equipped | high | ∅
  - r3 | AP1이상으로 공격시, 상대 유닛이 장비/야수면 3턴간 중급중독상태(HP-3) 부여 | on_attack | AP ≥ 1; 상대가 장비 또는 야수 | ∅ | opponent | apply_status | status=중급중독;hp=-3 | n_turns:3 | medium | 중급중독상태의 HP-3 효과
  - r4 | DP+1 | passive | 상성카드=다크템플러, 다크뮤턴트 | ∅ | equipped_unit | modify_stats | dp=+1 | while_equipped | high | ∅
  - r5 | 상성카드 : 다크템플러, 다크뮤턴트 | passive | ∅ | ∅ | equipped_unit | none | ∅ | instant | high | 기간정리1210:R4b
  - r6 | 하향,고정기호 영구 | on_equip | 클레제스츄악 소속 유닛 장착 | ∅ | equipped_unit | remove_symbol | symbol=하향,고정 | permanent | high | ∅
  - r7 | 클랜상태 3턴 부여 | on_equip | 클레제스츄악 소속 유닛 장착 | ∅ | equipped_unit | apply_status | status=클랜상태 | n_turns:3 | medium | 원문은 클랜상태 3턴 부여와 별도로 능력치 증가 범위를 AP+1~AP+4, DP+3, HP+3으로만 요약. 세부 인원별 산식은 미확정.

### X01813 | 데몬의심장 | 아이템 | 카드 1장
- 효과문: 0 / +1 / 0 +5% / 컨슘공격기술부여
- 능력_규칙설명: 컨슘 : Lv2 이하의 적 파괴시, 상대 유닛 HP 흡수. / ☆ 상성효과 : DP+1 : 데몬, 그레이터데몬 / AP+1 HP+2 : 데몬하운드. / ☆ 상성카드 : 데몬, 그레이터데몬, 데몬하운드.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 0 / +1 / 0 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=0;dp=+1;hp=0 | while_equipped | high | ∅
  - r2 | +5% | passive | ∅ | ∅ | equipped_unit | modify_coin | coin_rate=+5% | while_equipped | high | ∅
  - r3 | 컨슘공격기술부여 | passive | ∅ | ∅ | equipped_unit | grant_skill | skill=컨슘 | while_equipped | high | ∅
  - r4 | Lv2 이하의 적 파괴시, 상대 유닛 HP 흡수 | on_kill | 적 레벨 ≤ 2 | ∅ | self | modify_stats | hp=+상대 유닛 HP | n_turns:1 | medium | 파괴된 적 유닛의 HP를 흡수
  - r5 | DP+1 : 데몬, 그레이터데몬 | passive | 상성카드=데몬, 그레이터데몬 | ∅ | equipped_unit | modify_stats | dp=+1 | while_equipped | high | ∅
  - r6 | AP+1 HP+2 : 데몬하운드 | passive | 상성카드=데몬하운드 | ∅ | equipped_unit | modify_stats | ap=+1;hp=+2 | while_equipped | high | ∅
  - r7 | 상성카드 : 데몬, 그레이터데몬, 데몬하운드 | passive | ∅ | ∅ | equipped_unit | none | ∅ | instant | high | 기간정리1210:R4b

### X01814 | 얼음수정구 | 아이템 | 카드 1장
- 효과문: 0 / +1 / 0 / 소울트렌스기술부여
- 능력_규칙설명: 소울트렌스 : AP1이상으로 공격시, 상대 유닛의 무소울 수만큼 AP를 더해서 공격. / ☆ 상성효과 : DP+1. / ☆ 상성카드 : 얼음거인, 아이스와쳐, 아이스엑서.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 0 / +1 / 0 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=0;dp=+1;hp=0 | while_equipped | high | ∅
  - r2 | 소울트렌스기술부여 | passive | ∅ | ∅ | equipped_unit | grant_skill | skill=소울트렌스 | while_equipped | high | ∅
  - r3 | AP1이상으로 공격시, 상대 유닛의 무소울 수만큼 AP를 더해서 공격 | on_attack | AP ≥ 1 | ∅ | self | set_attack_power | AP+상대 유닛 무소울 수 | this_attack | medium | ∅
  - r4 | DP+1 | passive | 상성카드=얼음거인, 아이스와쳐, 아이스엑서 | ∅ | equipped_unit | modify_stats | dp=+1 | while_equipped | high | ∅
  - r5 | 상성카드 : 얼음거인, 아이스와쳐, 아이스엑서 | passive | ∅ | ∅ | equipped_unit | none | ∅ | instant | high | 기간정리1210:R4b

### X01815 | 머슈룸캡 | 아이템 | 카드 1장
- 효과문: 0 / 0 / +1 +5% / 체력복제기술부여
- 능력_규칙설명: 체력복제 : AP1 이상으로 공격시 상대의 HP 수치로 공격한다. / ☆ 상성효과 : HP+1. / ☆ 상성카드 : 만드라로즈, 팬더, 혼머슈룸맨.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 0 / 0 / +1 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=0;dp=0;hp=+1 | while_equipped | high | ∅
  - r2 | +5% | passive | ∅ | ∅ | equipped_unit | modify_coin | coin_rate=+5% | while_equipped | high | ∅
  - r3 | 체력복제기술부여 | passive | ∅ | ∅ | equipped_unit | grant_skill | skill=체력복제 | while_equipped | high | ∅
  - r4 | AP1 이상으로 공격시 상대의 HP 수치로 공격한다 | on_attack | AP ≥ 1 | ∅ | self | set_attack_power | AP=상대 HP | this_attack | medium | ∅
  - r5 | HP+1 | passive | 상성카드=만드라로즈, 팬더, 혼머슈룸맨 | ∅ | equipped_unit | modify_stats | hp=+1 | while_equipped | high | ∅
  - r6 | 상성카드 : 만드라로즈, 팬더, 혼머슈룸맨 | passive | ∅ | ∅ | equipped_unit | none | ∅ | instant | high | 기간정리1210:R4b

### X01816 | 디페퍼스족쇄 | 아이템 | 카드 1장
- 효과문: +1 / 0 / +3 / 일격필살기술부여 / ※ 크리처 종족 유닛 장착 / 시 하향,고정기호 영구제거 / 후 스피시즈상태 3턴 부여
- 능력_규칙설명: 일격필살 : AP1이상으로 공격시, 적 유니트 코인이 모두 앞 면이면 상대유닛 파괴. / ☆ 상성효과 : DP+1. / ☆ 상성카드 : 텔레콥터, 싸울아비, 아이언리자드. / ◈ 아이템빌드업 : 장착시 하향, 고정 기호를 영구 제거 후 스피시즈상태 3턴 부여. / ★ 스피시즈상태 : 아군 필드, 핸드 유닛 중 자신과 같은 종족의 유닛 수에 따라 공방체 증가 (자신도 숫자에 포함). / * AP+1 ~ AP+4, DP+3, HP+3.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +1 / 0 / +3 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+1;dp=0;hp=+3 | while_equipped | high | ∅
  - r2 | 일격필살기술부여 | passive | ∅ | ∅ | equipped_unit | grant_skill | skill=일격필살 | while_equipped | high | ∅
  - r3 | AP1이상으로 공격시, 적 유니트 코인이 모두 앞 면이면 상대유닛 파괴 | on_attack | AP ≥ 1; 적 유닛 코인이 모두 앞면 | ∅ | opponent | destroy | ∅ | instant | medium | 조건 충족 시 상대 유닛 파괴
  - r4 | DP+1 | passive | 상성카드=텔레콥터, 싸울아비, 아이언리자드 | ∅ | equipped_unit | modify_stats | dp=+1 | while_equipped | high | ∅
  - r5 | 상성카드 : 텔레콥터, 싸울아비, 아이언리자드 | passive | ∅ | ∅ | equipped_unit | none | ∅ | instant | high | 기간정리1210:R4b
  - r6 | 하향,고정기호 영구제거 | on_equip | 크리처 종족 소속 유닛 장착 | ∅ | equipped_unit | remove_symbol | symbol=하향,고정 | permanent | high | ∅
  - r7 | 스피시즈상태 3턴 부여 | on_equip | 크리처 종족 소속 유닛 장착 | ∅ | equipped_unit | apply_status | status=스피시즈상태 | n_turns:3 | medium | 원문은 스피시즈상태 3턴 부여와 별도로 능력치 증가 범위를 AP+1~AP+4, DP+3, HP+3으로만 요약. 세부 인원별 산식은 미확정.

### X01817 | 모래괴물의알 | 아이템 | 카드 1장
- 효과문: 0 / +1 / +1 +5% / 분기공격기술부여 / ※ 샌드 소속 유닛 장착 시 / 하향,고정기호를 영구제거 / 후 클랜상태 3턴 부여
- 능력_규칙설명: 분기공격 : AP1이상으로 공격시, 상대 유닛이 DP1이상이면 AP+2/HP+1. / ☆ 상성효과 : DP+1, 코인확률 +10%. / ☆ 상성카드 : 비네, 분양, 타란튤레이디. / ◈ 아이템빌드업 : 장착시 하향, 고정 기호를 영구 제거 후 클랜상태 3턴 부여. / ★ 클랜상태 : 아군 필드, 핸드 유닛 중 자신과 같은 소속의 유닛 수에 따라 공방체 증가 (자신도 숫자에 포함). / * AP+1 ~ AP+4,DP+3,HP+3.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 0 / +1 / +1 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=0;dp=+1;hp=+1 | while_equipped | high | ∅
  - r2 | +5% | passive | ∅ | ∅ | equipped_unit | modify_coin | coin_rate=+5% | while_equipped | high | ∅
  - r3 | 분기공격기술부여 | passive | ∅ | ∅ | equipped_unit | grant_skill | skill=분기공격 | while_equipped | high | ∅
  - r4 | AP1이상으로 공격시, 상대 유닛이 DP1이상이면 AP+2/HP+1 | on_attack | AP ≥ 1; 상대 DP ≥ 1 | ∅ | self | modify_stats | ap=+2;hp=+1 | this_attack | medium | ∅
  - r5 | DP+1 | passive | 상성카드=비네, 분양, 타란튤레이디 | ∅ | equipped_unit | modify_stats | dp=+1 | while_equipped | high | ∅
  - r6 | +10% | passive | 상성카드=비네, 분양, 타란튤레이디 | ∅ | equipped_unit | modify_coin | coin_rate=+10% | while_equipped | medium | 상성 조건부 코인확률 +10%
  - r7 | 상성카드 : 비네, 분양, 타란튤레이디 | passive | ∅ | ∅ | equipped_unit | none | ∅ | instant | high | 기간정리1210:R4b
  - r8 | 하향,고정기호를 영구제거 | on_equip | 샌드 소속 유닛 장착 | ∅ | equipped_unit | remove_symbol | symbol=하향,고정 | permanent | high | ∅
  - r9 | 클랜상태 3턴 부여 | on_equip | 샌드 소속 유닛 장착 | ∅ | equipped_unit | apply_status | status=클랜상태 | n_turns:3 | medium | 원문은 클랜상태 3턴 부여와 별도로 능력치 증가 범위를 AP+1~AP+4, DP+3, HP+3으로만 요약. 세부 인원별 산식은 미확정.

### X01818 | 윙드레스 | 아이템 | 카드 1장
- 효과문: 0 / 0 / +2 / 타임어택기술부여
- 능력_규칙설명: 타임어택 : AP1이상으로 공격시, Turn의 1의 자리수로 상대를 공격한다. / ☆ 상성효과 : DP+1. / ☆ 상성카드 : 신전의치료사, 스플래터, 홀리자르.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 0 / 0 / +2 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=0;dp=0;hp=+2 | while_equipped | high | ∅
  - r2 | 타임어택기술부여 | passive | ∅ | ∅ | equipped_unit | grant_skill | skill=타임어택 | while_equipped | high | ∅
  - r3 | AP1이상으로 공격시, Turn의 1의 자리수로 상대를 공격한다 | on_attack | AP ≥ 1 | ∅ | self | set_attack_power | AP=Turn의 1의 자리수 | this_attack | medium | ∅
  - r4 | DP+1 | passive | 상성카드=신전의치료사, 스플래터, 홀리자르 | ∅ | equipped_unit | modify_stats | dp=+1 | while_equipped | high | ∅
  - r5 | 상성카드 : 신전의치료사, 스플래터, 홀리자르 | passive | ∅ | ∅ | equipped_unit | none | ∅ | instant | high | 기간정리1210:R4b

### X01820 | 속임수의반지 | 아이템 | 카드 1장
- 효과문: 0 / +1 / +2 HC-1 +5%
- 능력_규칙설명: ☆ 상성효과 : 포밍트랜스 기술 부여. / ☆ 상성아이템 : 에코로드.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 0 / +1 / +2 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=0;dp=+1;hp=+2 | while_equipped | high | ∅
  - r2 | HC-1 | passive | ∅ | ∅ | equipped_unit | modify_coin | hp_coin=-1 | while_equipped | medium | HC 의미 미확정; C/AC/DC/HC=코인 계열(사용자 확인 12-10)
  - r3 | +5% | passive | ∅ | ∅ | equipped_unit | modify_coin | coin_rate=+5% | while_equipped | high | ∅
  - r4 | 포밍트랜스 기술 부여 | passive | 상성아이템=에코로드 | ∅ | equipped_unit | grant_skill | skill=포밍트랜스 | while_equipped | medium | 상성 아이템 에코로드 장착 조건
  - r5 | 상성아이템 : 에코로드 | passive | ∅ | ∅ | equipped_unit | none | ∅ | instant | high | 기간정리1210:R4b

### X01821 | 파이어해머 | 아이템 | 카드 1장
- 효과문: =6 / 0 / +1 -10% / 화염공격기술부여
- 능력_규칙설명: 화염공격 / AP1 이상으로 공격시 상대는 DP-1, HP-1(DP에 막힐 시 무효)
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | =6 | passive | ∅ | ∅ | equipped_unit | set_stats | ap=6 | while_equipped | high | ∅
  - r2 | +1 | passive | ∅ | ∅ | equipped_unit | modify_stats | hp=+1 | while_equipped | high | ∅
  - r3 | -10% | passive | ∅ | ∅ | equipped_unit | modify_coin | coin_rate=-10% | while_equipped | high | ∅
  - r4 | 화염공격기술부여 | passive | ∅ | ∅ | equipped_unit | grant_skill | skill=화염공격 | while_equipped | high | ∅
  - r5 | AP1 이상으로 공격시 상대는 DP-1, HP-1(DP에 막힐 시 무효) | on_attack | AP ≥ 1; 공격이 DP에 막히지 않음 | ∅ | opponent | modify_stats | dp=-1;hp=-1 | n_turns:1 | medium | DP에 막히면 효과 무효

### X01823 | 스콰이어씨앗 | 아이템 | 카드 1장
- 효과문: -1 / =1 / +3 / 재생능력부여
- 능력_규칙설명: 재생능력 : 공격시 자신의 HP+1. / ☆ 상성효과 : 스콰이어씨앗 장착시 : 트롤치프N _ AP+3, DP+1, C+1. / ☆ 상성카드 : 트롤치프N.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | -1 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=-1 | while_equipped | high | ∅
  - r2 | =1 | passive | ∅ | ∅ | equipped_unit | set_stats | dp=1 | while_equipped | high | ∅
  - r3 | +3 | passive | ∅ | ∅ | equipped_unit | modify_stats | hp=+3 | while_equipped | high | ∅
  - r4 | 재생능력부여 | passive | ∅ | ∅ | equipped_unit | grant_skill | skill=재생능력 | while_equipped | high | ∅
  - r5 | 공격시 자신의 HP+1 | on_attack | ∅ | ∅ | self | modify_stats | hp=+1 | this_attack | high | ∅
  - r6 | AP+3, DP+1 | passive | 상성카드=트롤치프N; 스콰이어씨앗 장착 | ∅ | equipped_unit | modify_stats | ap=+3;dp=+1 | while_equipped | high | ∅
  - r7 | C+1 | passive | 상성카드=트롤치프N; 스콰이어씨앗 장착 | ∅ | equipped_unit | modify_coin | coin=+1 | while_equipped | medium | C 의미 미확정; C/AC/DC/HC=코인 계열(사용자 확인 12-10)
  - r8 | 상성카드 : 트롤치프N | passive | ∅ | ∅ | equipped_unit | none | ∅ | instant | high | 기간정리1210:R4b

### X01828 | 분홍신 | 아이템 | 카드 1장
- 효과문: +2 / 0 / +2 AC+1
- 능력_규칙설명: ☆ 상성효과 : AP+2, 코인률+10%. / ☆ 상성카드 : 피눈물의여인, 쥬더이트, 릭시아.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +2 / 0 / +2 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+2;dp=0;hp=+2 | while_equipped | high | ∅
  - r2 | AC+1 | passive | ∅ | ∅ | equipped_unit | modify_coin | ap_coin=+1 | while_equipped | medium | AC 의미 미확정; C/AC/DC/HC=코인 계열(사용자 확인 12-10)
  - r3 | AP+2 | passive | 상성카드=피눈물의여인, 쥬더이트, 릭시아 | ∅ | equipped_unit | modify_stats | ap=+2 | while_equipped | high | ∅
  - r4 | +10% | passive | 상성카드=피눈물의여인, 쥬더이트, 릭시아 | ∅ | equipped_unit | modify_coin | coin_rate=+10% | while_equipped | high | ∅
  - r5 | 상성카드 : 피눈물의여인, 쥬더이트, 릭시아 | passive | ∅ | ∅ | equipped_unit | none | ∅ | instant | high | 기간정리1210:R4b

### X01831 | 사슬채찍 | 아이템 | 카드 1장
- 효과문: +1 / +1 / +1 / 무기제압기술부여
- 능력_규칙설명: 무기제압 : AP1이상으로 공격시 상대가 장비면 공격 후 상대 AP,DP=0,HP=1. / ☆ 상성효과 : 작은성주에게 AP+3, HP+2, +5% 효과를 줍니다. / ☆ 상성유닛 : 작은성주.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +1 / +1 / +1 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+1;dp=+1;hp=+1 | while_equipped | high | ∅
  - r2 | 무기제압기술부여 | passive | ∅ | ∅ | equipped_unit | grant_skill | skill=무기제압 | while_equipped | high | ∅
  - r3 | AP1이상으로 공격시 상대가 장비면 공격 후 상대 AP,DP=0,HP=1 | on_attack | AP ≥ 1; 상대가 장비 | ∅ | opponent | set_stats | ap=0;dp=0;hp=1 | n_turns:1 | high | ∅
  - r4 | 작은성주에게 AP+3, HP+2 | passive | 상성카드=작은성주 | ∅ | equipped_unit | modify_stats | ap=+3;hp=+2 | while_equipped | high | ∅
  - r5 | +5% | passive | 상성카드=작은성주 | ∅ | equipped_unit | modify_coin | coin_rate=+5% | while_equipped | low | 원문은 +5%만 표기되어 코인확률 증가로 잠정 해석
  - r6 | 상성유닛 : 작은성주 | passive | ∅ | ∅ | equipped_unit | none | ∅ | instant | high | 기간정리1210:R4b

### X01834 | 판도라의상자 | 아이템 | 카드 1장
- 효과문: +1 / 0 / +2 / 서먼매직기술
- 능력_규칙설명: 서먼매직 / AP1이상으로 공격시, 아군 핸드 카드 1을 랜덤한 무소울 마법 카드로 교체.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +1 / 0 / +2 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+1;dp=0;hp=+2 | while_equipped | high | ∅
  - r2 | 서먼매직기술 | passive | ∅ | ∅ | equipped_unit | grant_skill | skill=서먼매직 | while_equipped | high | ∅
  - r3 | AP1이상으로 공격시, 아군 핸드 카드 1을 랜덤한 무소울 마법 카드로 교체 | on_attack | AP ≥ 1 | ∅ | ally_hand_card_one | transform_card | card=무소울 마법;selection=random | instant | medium | 아군 핸드 카드 1장을 무소울 마법으로 랜덤 교체

### X01836 | 포이즌벌룬 | 아이템 | 카드 1장
- 효과문: 0 / 0 / +2 / 조롱공격기술부여
- 능력_규칙설명: 조롱공격 / AP1 이상으로 공격시 상대의 HP=1, 감소한 HP가 AP에 더해진다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 0 / 0 / +2 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=0;dp=0;hp=+2 | while_equipped | high | ∅
  - r2 | 조롱공격기술부여 | passive | ∅ | ∅ | equipped_unit | grant_skill | skill=조롱공격 | while_equipped | high | ∅
  - r3 | AP1 이상으로 공격시 상대의 HP=1, 감소한 HP가 AP에 더해진다 | on_attack | AP ≥ 1 | ∅ | opponent | set_stats | hp=1 | n_turns:1 | high | ∅
  - r4 | 감소한 HP가 AP에 더해진다 | on_attack | AP ≥ 1; 조롱공격으로 HP 감소 | ∅ | opponent | add_bonus_damage | 감소한 HP | this_attack | medium | 감소 HP만큼 추가 데미지

### X01839 | 숲의언약서 | 아이템 | 카드 1장
- 효과문: -1 / 0 / +3 / 재생능력부여
- 능력_규칙설명: 재생능력 : 공격시 자신의 HP+1. / ☆ 상성효과 : DP+2, AC-2. / ☆ 상성카드 : 숲의이단아.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | -1 / 0 / +3 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=-1;dp=0;hp=+3 | while_equipped | high | ∅
  - r2 | 재생능력부여 | passive | ∅ | ∅ | equipped_unit | grant_skill | skill=재생능력 | while_equipped | high | ∅
  - r3 | 공격시 자신의 HP+1 | on_attack | ∅ | ∅ | self | modify_stats | hp=+1 | this_attack | high | ∅
  - r4 | DP+2 | passive | 상성카드=숲의이단아 | ∅ | equipped_unit | modify_stats | dp=+2 | while_equipped | high | ∅
  - r5 | AC-2 | passive | 상성카드=숲의이단아 | ∅ | equipped_unit | modify_coin | ap_coin=-2 | while_equipped | medium | AC 의미 미확정; C/AC/DC/HC=코인 계열(사용자 확인 12-10)
  - r6 | 상성카드 : 숲의이단아 | passive | ∅ | ∅ | equipped_unit | none | ∅ | instant | high | 기간정리1210:R4b

### X01847 | 라의눈물 | 아이템 | 카드 1장
- 효과문: 0 / 0 / +2 AC+1
- 능력_규칙설명: ☆ 상성효과 : 라의눈물 장착시 : 태양신의전령N _ AP/HP+2, DP+1. / ☆ 상성카드 : 태양신의전령N.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 0 / 0 / +2 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=0;dp=0;hp=+2 | while_equipped | high | ∅
  - r2 | AC+1 | passive | ∅ | ∅ | equipped_unit | modify_coin | ap_coin=+1 | while_equipped | medium | AC 의미 미확정; C/AC/DC/HC=코인 계열(사용자 확인 12-10)
  - r3 | AP/HP+2, DP+1 | passive | 상성카드=태양신의전령N; 라의눈물 장착 | ∅ | equipped_unit | modify_stats | ap=+2;hp=+2;dp=+1 | while_equipped | medium | 상성 대상 태양신의전령N
  - r4 | 상성카드 : 태양신의전령N | passive | ∅ | ∅ | equipped_unit | none | ∅ | instant | high | 기간정리1210:R4b

### X01849 | 좀비의피 | 아이템 | 카드 1장
- 효과문: +1 / 0 / +2 / 흡혈공격기술부여
- 능력_규칙설명: 흡혈공격 : AP1 이상으로 공격시 상대에게 준 HP 데미지의 50%를(올림) 자신의 HP에 더한다. / ☆ 상성효과 : 말렉의마녀에게 AP/HP+2 효과를 줍니다. / ☆ 상성유닛 : 말렉의마녀.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +1 / 0 / +2 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+1;dp=0;hp=+2 | while_equipped | high | ∅
  - r2 | 흡혈공격기술부여 | passive | ∅ | ∅ | equipped_unit | grant_skill | skill=흡혈공격 | while_equipped | high | ∅
  - r3 | AP1 이상으로 공격시 상대에게 준 HP 데미지의 50%를(올림) 자신의 HP에 더한다 | on_attack | AP ≥ 1; 상대에게 준 HP 데미지 | ∅ | self | modify_stats | hp=+(준 HP 데미지의 50%, 올림) | this_attack | medium | 흡혈 회복량은 전투 중 임시 증가로 기록
  - r4 | AP/HP+2 | passive | 상성카드=말렉의마녀 | ∅ | equipped_unit | modify_stats | ap=+2;hp=+2 | while_equipped | high | ∅
  - r5 | 상성유닛 : 말렉의마녀 | passive | 상성카드=말렉의마녀 | ∅ | equipped_unit | none | ∅ | instant | high | 기간정리1210:R4b

### X01850 | 파이어캔들 | 아이템 | 카드 1장
- 효과문: +2 / 0 / +2 / 방어이용기술부여
- 능력_규칙설명: 방어이용 : AP1 이상으로 공격시 상대의 DP를 자신의 AP에 더해 HP를 직접 공격한다. / ☆ 상성효과 : 파이어캔들 장착시 : 오버로드렌더N _ AP+1, HP+2. / ☆ 상성카드 : 하피N, 파이어캔들.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +2 / 0 / +2 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+2;dp=0;hp=+2 | while_equipped | high | ∅
  - r2 | 방어이용기술부여 | passive | ∅ | ∅ | equipped_unit | grant_skill | skill=방어이용 | while_equipped | high | ∅
  - r3 | 상대의 DP를 자신의 AP에 더해 | on_attack | AP ≥ 1 | ∅ | self | set_attack_power | AP+상대DP | this_attack | high | ∅
  - r4 | HP를 직접 공격한다 | on_attack | AP ≥ 1 | ∅ | opponent | ignore_dp | ∅ | this_attack | high | ∅
  - r5 | 오버로드렌더N _ AP+1, HP+2 | passive | 파이어캔들 장착; 상성효과 대상=오버로드렌더N | ∅ | equipped_unit | modify_stats | ap=+1;hp=+2 | while_equipped | medium | 상성카드 목록(하피N, 파이어캔들)과 효과 대상(오버로드렌더N) 표기가 서로 달라 확인 필요
  - r6 | 상성카드 : 하피N, 파이어캔들 | passive | ∅ | ∅ | equipped_unit | none | ∅ | instant | high | 기간정리1210:R4b

### X01867 | 조커카드 | 아이템 | 카드 1장
- 효과문: +1 / +1 / +3 HC-1
- 능력_규칙설명: ☆ 상성효과 : HP+2, 코인확률 -10%. / ☆ 상성카드 : 후크조커, 다크조커, 데스조커.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +1 / +1 / +3 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+1;dp=+1;hp=+3 | while_equipped | high | ∅
  - r2 | HC-1 | passive | ∅ | ∅ | equipped_unit | modify_coin | hp_coin=-1 | while_equipped | medium | HC 의미 미확정; C/AC/DC/HC=코인 계열(사용자 확인 12-10)
  - r3 | HP+2 | passive | 상성카드=후크조커, 다크조커, 데스조커 | ∅ | equipped_unit | modify_stats | hp=+2 | while_equipped | high | ∅
  - r4 | -10% | passive | 상성카드=후크조커, 다크조커, 데스조커 | ∅ | equipped_unit | modify_coin | coin_rate=-10% | while_equipped | high | ∅
  - r5 | 상성카드 : 후크조커, 다크조커, 데스조커 | passive | ∅ | ∅ | equipped_unit | none | ∅ | instant | high | 기간정리1210:R4b

### X01875 | 허무의반지 | 아이템 | 카드 1장
- 효과문: +1 / 0 / +3 / 방어무시기술부여
- 능력_규칙설명: 방어무시 : 상대의 DP를 무시하고 HP를 직접공격한다. / ☆ 상성효과 : 허무의반지 장착시 : 허밍세이렌N _ AP+3, C+1. / ☆ 상성카드 : 허밍세이렌N.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +1 / 0 / +3 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+1;dp=0;hp=+3 | while_equipped | high | ∅
  - r2 | 방어무시기술부여 | passive | ∅ | ∅ | equipped_unit | grant_skill | skill=방어무시 | while_equipped | high | ∅
  - r3 | 상대의 DP를 무시하고 HP를 직접공격한다 | on_attack | ∅ | ∅ | opponent | ignore_dp | ∅ | this_attack | high | ∅
  - r4 | AP+3 | passive | 상성카드=허밍세이렌N; 허무의반지 장착 | ∅ | equipped_unit | modify_stats | ap=+3 | while_equipped | high | ∅
  - r5 | C+1 | passive | 상성카드=허밍세이렌N; 허무의반지 장착 | ∅ | equipped_unit | modify_coin | coin=+1 | while_equipped | medium | C 의미 미확정; C/AC/DC/HC=코인 계열(사용자 확인 12-10)
  - r6 | 상성카드 : 허밍세이렌N | passive | ∅ | ∅ | equipped_unit | none | ∅ | instant | high | 기간정리1210:R4b

### X01876 | 가시풀 | 아이템 | 카드 1장
- 효과문: +3 / 0 / +2 -5% / 일반공격기술부여
- 능력_규칙설명: ☆ 상성효과 : HP+3, AC-1. / ☆ 상성카드 : 래빗시프.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +3 / 0 / +2 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+3;dp=0;hp=+2 | while_equipped | high | ∅
  - r2 | -5% | passive | ∅ | ∅ | equipped_unit | modify_coin | coin_rate=-5% | while_equipped | high | ∅
  - r3 | 일반공격기술부여 | passive | ∅ | ∅ | equipped_unit | grant_skill | skill=일반공격 | while_equipped | high | ∅
  - r4 | HP+3 | passive | 상성카드=래빗시프 | ∅ | equipped_unit | modify_stats | hp=+3 | while_equipped | high | ∅
  - r5 | AC-1 | passive | 상성카드=래빗시프 | ∅ | equipped_unit | modify_coin | ap_coin=-1 | while_equipped | medium | AC 의미 미확정; C/AC/DC/HC=코인 계열(사용자 확인 12-10)
  - r6 | 상성카드 : 래빗시프 | passive | ∅ | ∅ | equipped_unit | none | ∅ | instant | high | 기간정리1210:R4b

### X01879 | 클라우드슈즈 | 아이템 | 카드 1장
- 효과문: 0 / +2 / +1 / 기선제압능력부여
- 능력_규칙설명: 기선제압 / 적군이 아군보다 이하 레벨일 경우 데미지를 1 덜 받는다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 0 / +2 / +1 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=0;dp=+2;hp=+1 | while_equipped | high | ∅
  - r2 | 기선제압능력부여 | passive | ∅ | ∅ | equipped_unit | grant_skill | skill=기선제압 | while_equipped | high | ∅
  - r3 | 적군이 아군보다 이하 레벨일 경우 데미지를 1 덜 받는다 | on_defend | 적 레벨 ≤ 자신 레벨 | ∅ | self | reduce_damage_taken | damage=1 | this_attack | medium | 방어 중 받는 피해 1 감소

### X01881 | 붉은인형 | 아이템 | 카드 1장
- 효과문: +2 / 0 / +1 +5% / 흡혈공격기술부여
- 능력_규칙설명: 흡혈공격 / AP1 이상으로 공격시 상대에게 준 HP 데미지의 50%를(올림) 자신의 HP에 더한다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +2 / 0 / +1 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+2;dp=0;hp=+1 | while_equipped | high | ∅
  - r2 | +5% | passive | ∅ | ∅ | equipped_unit | modify_coin | coin_rate=+5% | while_equipped | high | ∅
  - r3 | 흡혈공격기술부여 | passive | ∅ | ∅ | equipped_unit | grant_skill | skill=흡혈공격 | while_equipped | high | ∅
  - r4 | AP1 이상으로 공격시 상대에게 준 HP 데미지의 50%를(올림) 자신의 HP에 더한다 | on_attack | AP ≥ 1; 상대에게 준 HP 데미지 | ∅ | self | modify_stats | hp=+(준 HP 데미지의 50%, 올림) | this_attack | medium | 흡혈 회복량은 전투 중 임시 증가로 기록

### X01884 | 데슬 | 아이템 | 카드 1장
- 효과문: 0 / +1 / +2 / 강한공포기술부여
- 능력_규칙설명: 강한공포 : 자신보다 낮거나 같은 레벨을 공격시 AP+2. / ☆ 상성효과 : 데슬 장착시 : 워락커맨더N _ AP+4, HP+1. / ☆ 상성카드 : 워락커맨더N.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 0 / +1 / +2 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=0;dp=+1;hp=+2 | while_equipped | high | ∅
  - r2 | 강한공포기술부여 | passive | ∅ | ∅ | equipped_unit | grant_skill | skill=강한공포 | while_equipped | high | ∅
  - r3 | 자신보다 낮거나 같은 레벨을 공격시 AP+2 | on_attack | 상대 레벨 ≤ 자신 레벨 | ∅ | opponent | add_bonus_damage | 2 | this_attack | medium | 강한공포는 추가 데미지
  - r4 | AP+4, HP+1 | passive | 상성카드=워락커맨더N; 데슬 장착 | ∅ | equipped_unit | modify_stats | ap=+4;hp=+1 | while_equipped | high | ∅
  - r5 | 상성카드 : 워락커맨더N | passive | ∅ | ∅ | equipped_unit | none | ∅ | instant | high | 기간정리1210:R4b
