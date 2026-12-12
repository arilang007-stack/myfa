# REVIEW_125 — 효과 19개 재검수 (X07807 ~ X07837, 종류: 유닛)

이 작업은 **이미 만들어진 효과 표를 원문과 다시 대조해 틀린 곳을 찾는 일**이다. 새로 분류하는 일이 아니다. 이전 맥락은 없다고 생각하고 아래 순서를 **번호대로** 따른다.

## 순서
1. **`data/effects/review/REVIEW_RULES.md`를 끝까지 읽는다.** 판정 기준·오류 유형·출력 형식이 거기 있다. (읽지 않고 시작하면 결과를 쓸 수 없다.)
2. **`data/effects/orders/LITE_RULES.md`를 끝까지 읽는다.** 허용 값(trigger/target/operation/duration)과 확정 규칙이 거기 있다.
3. 이 파일 아래의 ID 블록을 **위에서부터 하나씩** 읽는다. 블록마다 REVIEW_RULES 3장의 순서(원문 조각 나누기 → 조각마다 대응 줄 찾기 → 줄 점검 → 판정)를 **실제로 수행**한다. 코드·키워드 검색으로 자동 판정하지 않는다.
4. ID마다 판정 한 줄을 `data/effects/review/results/REVIEW_125_verdict.csv`에 쓴다 (OK / FIX / ASK).
5. FIX인 ID는 **그 ID의 줄 전체를 고친 버전**으로 `data/effects/review/results/REVIEW_125_fixrows.csv`에 쓴다 (12열 표준 형식, REVIEW_RULES 6장).
6. 제출 전에 REVIEW_RULES 8장의 자체 점검을 한다.
7. `data/effects/PROGRESS.md` 맨 아래에 한 줄 추가하고, 작업 브랜치 `chatgpt-workspace`에만 저장한다(`main`은 읽기 전용). 그다음 **멈추고** 보고한다. 다음 주문서는 사용자가 지시할 때만 시작한다.

- 결과 파일 1: `data/effects/review/results/REVIEW_125_verdict.csv`
- 결과 파일 2: `data/effects/review/results/REVIEW_125_fixrows.csv` (FIX가 하나도 없으면 헤더만 있는 파일)
- 보고 형식(한 줄): `REVIEW_125 완료. ID 19/19, OK a / FIX b / ASK c, 불확실: X0….`
- 이 파일에 있는 ID만 다룬다. 다른 ID·다른 파일의 내용을 가져와 섞지 않는다.

## 줄 표기법
현재 줄은 `r번호 | source_span | trigger | condition | cost | target | operation | value | duration | confidence | note` 순서다. `∅`는 빈칸이다. 원문의 `/`는 카드 위 줄바꿈 자리이므로 문장을 이어서 읽는다.

---

### X07807 | 사이클론그릭 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 야수제압 : AP 1 이상으로 공격시 상대가 야수면 공격 후 상대 AP,DP=0, HP=1. / ★ 섀도우쉬프트 : 장착 아이템 삭제 후 삭제된 아이템 레벨의 절반(올림) 만큼 영구히 공체 증가, - 비용 : 자신 속성 2소울. / ★ 섀도우오라 : 자신을 제외하고 상태가 없는 아군 필드유닛1에게 미스틱 상태 1턴간 부여, - 비용 : 자신 속성 2소울. / ☆ 상성효과 : / 매직오션일 → 사이클론그릭N : AP/HP+2, / 사이클론그릭N → 매직오션일 : HP+3, / 아쿠아러그 장착시 : AP/DP/HP+1. / ☆ 상성카드 : 매직오션일, 아쿠아러그. / ▶ 만능능력 : 3차 강화 카드는 만능능력 유닛입니다. / ▶ 아이템 착용에 있어서 제한이 전혀 없는 특징을 갖고 있는 유닛입니다. / ▶ 3차 강화 카드는 자기 레벨 미만의 아이템을 장착할 때 소울을 지불하지 않습니다.
- 특수기술: 야수제압
- 현재 줄(검토 대상):
  - r1 | 상대가 야수면 공격 후 상대 AP,DP=0, HP=1 | on_attack | AP ≥ 1; 상대가 야수 | ∅ | opponent | set_stats | ap=0;dp=0;hp=1 | n_turns:1 | high | 야수제압.
  - r2 | 장착 아이템 삭제 후 | activated | ∅ | 자신 속성 2소울 | equipped_unit | other | remove_equipped_items | permanent | low | 장착 아이템 제거를 직접 나타내는 전용 operation이 없어 other로 보류.
  - r3 | 삭제된 아이템 레벨의 절반(올림) 만큼 영구히 공체 증가 | activated | ∅ | 자신 속성 2소울 | self | modify_stats | ap=+(삭제된 아이템 레벨/2, 올림);hp=+(삭제된 아이템 레벨/2, 올림) | permanent | medium | 삭제한 아이템 레벨의 절반을 올림하여 AP와 HP에 영구 가산.
  - r4 | 자신을 제외하고 상태가 없는 아군 필드유닛1에게 미스틱 상태 1턴간 부여 | activated | 자신 제외;상태 없음 | 자신 속성 2소울 | ally_field_unit_1 | apply_status | status=미스틱 | n_turns:1 | high | 섀도우오라.
  - r5 | 매직오션일 → 사이클론그릭N : AP/HP+2 | passive | 상대 카드=매직오션일 | ∅ | self | modify_stats | ap=+2;hp=+2 | while_on_field | medium | ∅
  - r6 | 사이클론그릭N → 매직오션일 : HP+3 | passive | 상대 카드=매직오션일 | ∅ | self | modify_stats | hp=+3 | while_on_field | medium | 상성효과 역방향.
  - r7 | 아쿠아러그 장착시 : AP/DP/HP+1 | on_equip | 장착 아이템=아쿠아러그 | ∅ | equipped_unit | modify_stats | ap=+1;dp=+1;hp=+1 | while_equipped | high | ∅

### X07808 | 풀블룸만드라 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: ★ 섀도우쉬프트 : 장착 아이템 삭제 후 삭제된 아이템 레벨의 절반(올림) 만큼 영구히 공체 증가, - 비용 : 자신 속성 2소울. / ★ 섀도우오라 : 자신을 제외하고 상태가 없는 아군 필드유닛1에게 광폭화 상태 1턴간 부여, - 비용 : 자신 속성 3소울. / ☆ 상성효과 : / 만드라로즈N → 풀블룸만드라N : AP/HP+1, C+1, / 풀블룸만드라N → 만드라로즈N : AP+2, C+1, / 그린애플크림N 장착시 : AP+2, HP+1. / ☆ 상성카드 : 만드라로즈N, 그린애플크림N. / ▶ 만능능력 : 3차 강화 카드는 만능능력 유닛입니다. / ▶ 아이템 착용에 있어서 제한이 전혀 없는 특징을 갖고 있는 유닛입니다. / ▶ 3차 강화 카드는 자기 레벨 미만의 아이템을 장착할 때 소울을 지불하지 않습니다.
- 특수기술: 일반공격
- 현재 줄(검토 대상):
  - r1 | 장착 아이템 삭제 후 | activated | ∅ | 자신 속성 2소울 | equipped_unit | other | remove_equipped_items | permanent | low | 장착 아이템 제거를 직접 나타내는 전용 operation이 없어 other로 보류.
  - r2 | 삭제된 아이템 레벨의 절반(올림) 만큼 영구히 공체 증가 | activated | ∅ | 자신 속성 2소울 | self | modify_stats | ap=+(삭제된 아이템 레벨/2, 올림);hp=+(삭제된 아이템 레벨/2, 올림) | permanent | medium | 삭제한 아이템 레벨의 절반을 올림하여 AP와 HP에 영구 가산.
  - r3 | 자신을 제외하고 상태가 없는 아군 필드유닛1에게 광폭화 상태 1턴간 부여 | activated | 자신 제외;상태 없음 | 자신 속성 3소울 | ally_field_unit_1 | apply_status | status=광폭화 | n_turns:1 | high | 섀도우오라.
  - r4 | 만드라로즈N → 풀블룸만드라N : AP/HP+1 | passive | 상대 카드=만드라로즈N | ∅ | self | modify_stats | ap=+1;hp=+1 | while_on_field | medium | ∅
  - r5 | 만드라로즈N → 풀블룸만드라N : AP/HP+1, C+1, | passive | 상대 카드=만드라로즈N | ∅ | self | modify_coin | coin=+1 | while_on_field | medium | ∅
  - r6 | 풀블룸만드라N → 만드라로즈N : AP+2 | passive | 상대 카드=만드라로즈N | ∅ | self | modify_stats | ap=+2 | while_on_field | medium | 상성효과 역방향.
  - r7 | 풀블룸만드라N → 만드라로즈N : AP+2, C+1, | passive | 상대 카드=만드라로즈N | ∅ | self | modify_coin | coin=+1 | while_on_field | medium | ∅
  - r8 | 그린애플크림N 장착시 : AP+2, HP+1 | on_equip | 장착 아이템=그린애플크림N | ∅ | equipped_unit | modify_stats | ap=+2;hp=+1 | while_equipped | high | ∅

### X07809 | 소드댄서 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 연속공격 : AP1 이상으로 공격시 AP 1 감소후 x2 의 AP로 공격한다. / ★ 섀도우쉬프트 : 장착 아이템 삭제 후 삭제된 아이템 레벨의 절반(올림) 만큼 영구히 공체 증가, - 비용 : 자신 속성 2소울. / ★ 섀도우오라 : 자신을 제외하고 상태가 없는 아군 필드유닛1에게 아이언실드 상태 1턴간 부여, - 비용 : 자신 속성 3소울. / ☆ 상성효과 : / 질풍의검사 → 소드댄서N : AP/HP+2, / 소드댄서N → 질풍의검사 : AP/HP+2, / 퓨전클로드N 장착시 : HP+1, C+1. / ☆ 상성카드 : 질풍의검사, 퓨전클로드N. / ▶ 만능능력 : 3차 강화 카드는 만능능력 유닛입니다. / ▶ 아이템 착용에 있어서 제한이 전혀 없는 특징을 갖고 있는 유닛입니다. / ▶ 3차 강화 카드는 자기 레벨 미만의 아이템을 장착할 때 소울을 지불하지 않습니다.
- 특수기술: 연속공격
- 현재 줄(검토 대상):
  - r1 | AP 1 감소후 x2 의 AP로 공격한다 | on_attack | AP ≥ 1 | ∅ | self | modify_stats | ap=-1 | this_attack | medium | 연속공격.
  - r2 | x2 의 AP로 공격한다 | on_attack | AP ≥ 1 | ∅ | self | set_attack_power | attack_power=AP×2 | this_attack | medium | 감소 후 AP의 2배.
  - r3 | 장착 아이템 삭제 후 | activated | ∅ | 자신 속성 2소울 | equipped_unit | other | remove_equipped_items | permanent | low | 장착 아이템 제거를 직접 나타내는 전용 operation이 없어 other로 보류.
  - r4 | 삭제된 아이템 레벨의 절반(올림) 만큼 영구히 공체 증가 | activated | ∅ | 자신 속성 2소울 | self | modify_stats | ap=+(삭제된 아이템 레벨/2, 올림);hp=+(삭제된 아이템 레벨/2, 올림) | permanent | medium | 삭제한 아이템 레벨의 절반을 올림하여 AP와 HP에 영구 가산.
  - r5 | 자신을 제외하고 상태가 없는 아군 필드유닛1에게 아이언실드 상태 1턴간 부여 | activated | 자신 제외;상태 없음 | 자신 속성 3소울 | ally_field_unit_1 | apply_status | status=아이언실드 | n_turns:1 | high | 섀도우오라.
  - r6 | 질풍의검사 → 소드댄서N : AP/HP+2 | passive | 상대 카드=질풍의검사 | ∅ | self | modify_stats | ap=+2;hp=+2 | while_on_field | medium | ∅
  - r7 | 소드댄서N → 질풍의검사 : AP/HP+2 | passive | 상대 카드=질풍의검사 | ∅ | self | modify_stats | ap=+2;hp=+2 | while_on_field | medium | 상성효과 역방향.
  - r8 | 퓨전클로드N 장착시 : HP+1 | on_equip | 장착 아이템=퓨전클로드N | ∅ | equipped_unit | modify_stats | hp=+1 | while_equipped | high | ∅
  - r9 | 퓨전클로드N 장착시 : HP+1, C+1. | on_equip | 장착 아이템=퓨전클로드N | ∅ | equipped_unit | modify_coin | coin=+1 | while_equipped | medium | ∅

### X07810 | 어스홀더 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 재생능력 : 공격시 자신의 HP+1. / ★ 섀도우쉬프트 : 장착 아이템 삭제 후 삭제된 아이템 레벨의 절반(올림) 만큼 영구히 공체 증가, - 비용 : 자신 속성 2소울. / ★ 섀도우오라 : 자신을 제외하고 상태가 없는 아군 필드유닛1에게 중급강화 상태 1턴간 부여, - 비용 : 자신 속성 2소울. / ☆ 상성효과 : / 스톤맨 → 어스홀더N : AP/HP+1, C+1, / 어스홀더N → 스톤맨 : AP/HP+2, / 검게변한바위N 장착시 : AP+1, C+1. / ☆ 상성카드 : 스톤맨, 검게변한바위N. / ▶ 만능능력 : 3차 강화 카드는 만능능력 유닛입니다. / ▶ 아이템 착용에 있어서 제한이 전혀 없는 특징을 갖고 있는 유닛입니다. / ▶ 3차 강화 카드는 자기 레벨 미만의 아이템을 장착할 때 소울을 지불하지 않습니다.
- 특수기술: 재생능력
- 현재 줄(검토 대상):
  - r1 | 공격시 자신의 HP+1 | on_attack | ∅ | ∅ | self | modify_stats | hp=+1 | this_attack | medium | ∅
  - r2 | 장착 아이템 삭제 후 | activated | ∅ | 자신 속성 2소울 | equipped_unit | other | remove_equipped_items | permanent | low | 장착 아이템 제거를 직접 나타내는 전용 operation이 없어 other로 보류.
  - r3 | 삭제된 아이템 레벨의 절반(올림) 만큼 영구히 공체 증가 | activated | ∅ | 자신 속성 2소울 | self | modify_stats | ap=+(삭제된 아이템 레벨/2, 올림);hp=+(삭제된 아이템 레벨/2, 올림) | permanent | medium | 삭제한 아이템 레벨의 절반을 올림하여 AP와 HP에 영구 가산.
  - r4 | 자신을 제외하고 상태가 없는 아군 필드유닛1에게 중급강화 상태 1턴간 부여 | activated | 자신 제외;상태 없음 | 자신 속성 2소울 | ally_field_unit_1 | apply_status | status=중급강화 | n_turns:1 | high | 섀도우오라.
  - r5 | 스톤맨 → 어스홀더N : AP/HP+1 | passive | 상대 카드=스톤맨 | ∅ | self | modify_stats | ap=+1;hp=+1 | while_on_field | medium | ∅
  - r6 | 스톤맨 → 어스홀더N : AP/HP+1, C+1, | passive | 상대 카드=스톤맨 | ∅ | self | modify_coin | coin=+1 | while_on_field | medium | ∅
  - r7 | 어스홀더N → 스톤맨 : AP/HP+2 | passive | 상대 카드=스톤맨 | ∅ | self | modify_stats | ap=+2;hp=+2 | while_on_field | medium | 상성효과 역방향.
  - r8 | 검게변한바위N 장착시 : AP+1 | on_equip | 장착 아이템=검게변한바위N | ∅ | equipped_unit | modify_stats | ap=+1 | while_equipped | high | ∅
  - r9 | 검게변한바위N 장착시 : AP+1, C+1. | on_equip | 장착 아이템=검게변한바위N | ∅ | equipped_unit | modify_coin | coin=+1 | while_equipped | medium | ∅

### X07811 | 추기경 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 주문제압 : AP1이상으로 공격시 상대가 마법이면 공격 후 상대 AP,DP=0,HP=1. / ★ 섀도우쉬프트 : 장착 아이템 파괴 후 파괴된 아이템 레벨의 절반(올림) 만큼 영구히 공체 증가, - 비용 : 자신 속성 2소울. / ★ 섀도우오라 : 자신을 제외하고 상태가 없는 아군 필드유닛1에게 중급행운 상태 1턴간 부여, - 비용 : 자신 속성 1소울. / ☆ 상성효과 : / 세인트라이저 → 추기경N : AP/HP+2, / 추기경N → 세인트라이저 : AP/HP+1, C+1, / 축복의샘물 장착시 : AP/DP/HP+1. / ☆ 상성카드 : 세인트라이저, 축복의샘물. / ▶ 만능능력 : 3차 강화 카드는 만능능력 유닛입니다. / ▶ 아이템 착용에 있어서 제한이 전혀 없는 특징을 갖고 있는 유닛입니다. / ▶ 3차 강화 카드는 자기 레벨 미만의 아이템을 장착할 때 소울을 지불하지 않습니다.
- 특수기술: 주문제압
- 현재 줄(검토 대상):
  - r1 | 상대가 마법이면 공격 후 상대 AP,DP=0,HP=1 | on_attack | AP ≥ 1; 상대 카드=마법 | ∅ | opponent | set_stats | ap=0;dp=0;hp=1 | n_turns:1 | high | 주문제압.
  - r2 | 장착 아이템 파괴 후 | activated | ∅ | 자신 속성 2소울 | equipped_unit | other | destroy_equipped_items | permanent | low | 장착 아이템 파괴를 직접 나타내는 전용 operation이 없어 other로 보류.
  - r3 | 파괴된 아이템 레벨의 절반(올림) 만큼 영구히 공체 증가 | activated | ∅ | 자신 속성 2소울 | self | modify_stats | ap=+(파괴된 아이템 레벨/2, 올림);hp=+(파괴된 아이템 레벨/2, 올림) | permanent | medium | 파괴한 아이템 레벨의 절반을 올림하여 AP와 HP에 영구 가산.
  - r4 | 자신을 제외하고 상태가 없는 아군 필드유닛1에게 중급행운 상태 1턴간 부여 | activated | 자신 제외;상태 없음 | 자신 속성 1소울 | ally_field_unit_1 | apply_status | status=중급행운 | n_turns:1 | high | 섀도우오라.
  - r5 | 세인트라이저 → 추기경N : AP/HP+2 | passive | 상대 카드=세인트라이저 | ∅ | self | modify_stats | ap=+2;hp=+2 | while_on_field | medium | ∅
  - r6 | 추기경N → 세인트라이저 : AP/HP+1 | passive | 상대 카드=세인트라이저 | ∅ | self | modify_stats | ap=+1;hp=+1 | while_on_field | medium | 상성효과 역방향.
  - r7 | 추기경N → 세인트라이저 : AP/HP+1, C+1, | passive | 상대 카드=세인트라이저 | ∅ | self | modify_coin | coin=+1 | while_on_field | medium | ∅
  - r8 | 축복의샘물 장착시 : AP/DP/HP+1 | on_equip | 장착 아이템=축복의샘물 | ∅ | equipped_unit | modify_stats | ap=+1;dp=+1;hp=+1 | while_equipped | high | ∅

### X07812 | 워터히어로 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 소울트렌스 : AP1이상으로 공격시, 상대 유닛의 무소울 수만큼 AP를 더해서 공격. / ※ 해당 유닛은 소환시 중급 히어로 상태가 무한턴 부여되어 소환됩니다. / 중급 히어로 상태 : 기존 히어로상태에 추가적으로 자신과 같은 속성의 유소울만을 생성 하는 지형 갯수에 따라 코인변화. 같은 속성 유소울만을 생성하는 지형 갯수에 따라 코인 증가 (무소울 생성 여부는 관계 없음. 독도, 소원의달 포함) / 1~5개 : AC/HC+1 / 6~7개 : C+1 / 8~9개 : AC/HC+2 / 10개 : C+2, 코인확률+5% / 히어로 상태 : 아군 생성 유소울이 히어로 상태유닛과 동일 속성의 유소울만 생성하면, 생성 유소울수에 따라 공체 증가.(1~5:AP+1, 6~10:HP+1, 11~15:AP/HP+1, 16:AP/DP/HP+1, 17:AP+2,DP/HP+1, 18:AP/DP+2,HP+1, 19:AP/DP/HP+2...순으로 증가)
- 특수기술: 소울트렌스
- 현재 줄(검토 대상):
  - r1 | 상대 유닛의 무소울 수만큼 AP를 더해서 공격 | on_attack | AP ≥ 1 | ∅ | self | set_attack_power | attack_power=AP+상대 유닛 무소울 수 | this_attack | medium | 소울트렌스.
  - r2 | 중급 히어로 상태가 무한턴 부여되어 소환됩니다 | on_summon | ∅ | ∅ | self | apply_status | status=중급히어로 | persistent | high | 상태 부여.
  - r3 | 1~5개 : AC/HC+1 | passive | 동일 속성 유소울만 생성하는 아군 지형 1~5개 | ∅ | self | modify_coin | ap_coin=+1;hp_coin=+1 | persistent | medium | AC/HC의 정확한 게임 내 효과 해석은 미확정, 원문값 보존.; C/AC/DC/HC=코인 계열(사용자 확인 12-10)
  - r4 | 6~7개 : C+1 | passive | 동일 속성 유소울만 생성하는 아군 지형 6~7개 | ∅ | self | modify_coin | coin=+1 | persistent | medium | ∅
  - r5 | 8~9개 : AC/HC+2 | passive | 동일 속성 유소울만 생성하는 아군 지형 8~9개 | ∅ | self | modify_coin | ap_coin=+2;hp_coin=+2 | persistent | medium | AC/HC 원문값 보존.; C/AC/DC/HC=코인 계열(사용자 확인 12-10)
  - r6 | 10개 : C+2 | passive | 동일 속성 유소울만 생성하는 아군 지형 10개 | ∅ | self | modify_coin | coin=+2 | persistent | medium | ∅
  - r7 | 10개 : C+2, 코인확률+5% | passive | 동일 속성 유소울만 생성하는 아군 지형 10개 | ∅ | self | modify_coin | coin_rate=+5% | persistent | medium | ∅
  - r8 | 1~5:AP+1 | passive | 동일 속성 유소울 생성량 1~5 | ∅ | self | modify_stats | ap=+1 | persistent | medium | 히어로 상태 공체 단계표.
  - r9 | 6~10:HP+1 | passive | 동일 속성 유소울 생성량 6~10 | ∅ | self | modify_stats | hp=+1 | persistent | medium | ∅
  - r10 | 11~15:AP/HP+1 | passive | 동일 속성 유소울 생성량 11~15 | ∅ | self | modify_stats | ap=+1;hp=+1 | persistent | medium | ∅
  - r11 | 16:AP/DP/HP+1 | passive | 동일 속성 유소울 생성량 16 | ∅ | self | modify_stats | ap=+1;dp=+1;hp=+1 | persistent | medium | ∅
  - r12 | 17:AP+2,DP/HP+1 | passive | 동일 속성 유소울 생성량 17 | ∅ | self | modify_stats | ap=+2;dp=+1;hp=+1 | persistent | medium | ∅
  - r13 | 18:AP/DP+2,HP+1 | passive | 동일 속성 유소울 생성량 18 | ∅ | self | modify_stats | ap=+2;dp=+2;hp=+1 | persistent | medium | ∅
  - r14 | 19:AP/DP/HP+2...순으로 증가 | passive | 동일 속성 유소울 생성량 19 이상 | ∅ | self | modify_stats | ap=+2;dp=+2;hp=+2;계속 증가 | persistent | low | 19 이후 증가 규칙의 후속 수치가 원문에서 생략부호로만 제시됨.

### X07813 | 소울테이머 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 소울테이밍 / 적 1파괴시, 아군 핸드 유닛 1의 무소울에 따라 해당 핸드 유닛에게 강화 특수능력 영구 부여(기존 능력이 제거되고 강화 능력이 부여됩니다.) / 핸드 유닛 무소울 / 1개 : 1차 강화 / 2개 : 2차 강화 / 3개 : 3차 강화 / 4개 : 4차 강화 / 5이상 : 5차 강화 / 종족형 섀도우펌핑 능력 / 능력 : 해당 유닛과 동일한 종족의 아군 필드 유닛 수(자신 제외)만큼 자신의 공체 증가 / 비용 : 2무소울, 1회당 발동비용 1무소울씩 증가 / 섀도우쉬프트 : 자신의 종족과 소속을 아군핸드 유닛1의 종족과 소속으로 영구히 변경. / - 비용 : 1무소울
- 특수기술: 소울테이밍
- 현재 줄(검토 대상):
  - r1 | 적 1파괴시, 아군 핸드 유닛 1의 무소울에 따라 해당 핸드 유닛에게 강화 특수능력 영구 부여(기존 능력이 제거되고 강화 능력이 부여됩니다.) | on_kill | 적 유닛 파괴 | ∅ | ally_hand_unit_one | replace_skill | skill=무소울 수에 따른 강화 특수능력 | permanent | medium | 소울테이밍. 아군 핸드 유닛 1 대상.
  - r2 | 1개 : 1차 강화 | on_kill | 대상 핸드 유닛 무소울=1 | ∅ | ally_hand_unit_one | replace_skill | skill=1차 강화 | permanent | medium | 기존 능력 제거 후 강화 능력 부여.
  - r3 | 2개 : 2차 강화 | on_kill | 대상 핸드 유닛 무소울=2 | ∅ | ally_hand_unit_one | replace_skill | skill=2차 강화 | permanent | medium | ∅
  - r4 | 3개 : 3차 강화 | on_kill | 대상 핸드 유닛 무소울=3 | ∅ | ally_hand_unit_one | replace_skill | skill=3차 강화 | permanent | medium | ∅
  - r5 | 4개 : 4차 강화 | on_kill | 대상 핸드 유닛 무소울=4 | ∅ | ally_hand_unit_one | replace_skill | skill=4차 강화 | permanent | medium | ∅
  - r6 | 5이상 : 5차 강화 | on_kill | 대상 핸드 유닛 무소울≥5 | ∅ | ally_hand_unit_one | replace_skill | skill=5차 강화 | permanent | medium | ∅
  - r7 | 해당 유닛과 동일한 종족의 아군 필드 유닛 수(자신 제외)만큼 자신의 공체 증가 | activated | ∅ | 2무소울(반복 시 1무소울 추가) | self | modify_stats | ap=+(동일 종족 아군 필드 유닛 수);hp=+(동일 종족 아군 필드 유닛 수) | n_turns:1 | medium | 종족형 섀도우펌핑.
  - r8 | 자신의 종족과 소속을 아군핸드 유닛1의 종족과 소속으로 영구히 변경 | activated | ∅ | 1무소울 | self | change_affiliation | race=아군 핸드 유닛1의 종족;affiliation=아군 핸드 유닛1의 소속 | permanent | medium | 종족과 소속 동시 변경.

### X07814 | 소울테이머 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 소울테이밍 / 적 1파괴시, 아군 핸드 유닛 1의 무소울에 따라 해당 핸드 유닛에게 강화 특수능력 영구 부여(기존 능력이 제거되고 강화 능력이 부여됩니다.) / 핸드 유닛 무소울 / 1개 : 1차 강화 / 2개 : 2차 강화 / 3개 : 3차 강화 / 4개 : 4차 강화 / 5이상 : 5차 강화 / 소속형 섀도우펌핑 능력 / 능력 : 해당 유닛과 동일한 소속의 아군 필드 유닛 수(자신 제외)만큼 자신의 공체 증가 / 비용 : 2무소울, 1회당 발동비용 1무소울씩 증가 / 섀도우쉬프트 : 자신의 종족과 소속을 아군핸드 유닛1의 종족과 소속으로 영구히 변경. / - 비용 : 1무소울
- 특수기술: 소울테이밍
- 현재 줄(검토 대상):
  - r1 | 적 1파괴시, 아군 핸드 유닛 1의 무소울에 따라 해당 핸드 유닛에게 강화 특수능력 영구 부여(기존 능력이 제거되고 강화 능력이 부여됩니다.) | on_kill | 적 유닛 파괴 | ∅ | ally_hand_unit_one | replace_skill | skill=무소울 수에 따른 강화 특수능력 | permanent | medium | 소울테이밍.
  - r2 | 1개 : 1차 강화 | on_kill | 대상 핸드 유닛 무소울=1 | ∅ | ally_hand_unit_one | replace_skill | skill=1차 강화 | permanent | medium | ∅
  - r3 | 2개 : 2차 강화 | on_kill | 대상 핸드 유닛 무소울=2 | ∅ | ally_hand_unit_one | replace_skill | skill=2차 강화 | permanent | medium | ∅
  - r4 | 3개 : 3차 강화 | on_kill | 대상 핸드 유닛 무소울=3 | ∅ | ally_hand_unit_one | replace_skill | skill=3차 강화 | permanent | medium | ∅
  - r5 | 4개 : 4차 강화 | on_kill | 대상 핸드 유닛 무소울=4 | ∅ | ally_hand_unit_one | replace_skill | skill=4차 강화 | permanent | medium | ∅
  - r6 | 5이상 : 5차 강화 | on_kill | 대상 핸드 유닛 무소울≥5 | ∅ | ally_hand_unit_one | replace_skill | skill=5차 강화 | permanent | medium | ∅
  - r7 | 해당 유닛과 동일한 소속의 아군 필드 유닛 수(자신 제외)만큼 자신의 공체 증가 | activated | ∅ | 2무소울(반복 시 1무소울 추가) | self | modify_stats | ap=+(동일 소속 아군 필드 유닛 수);hp=+(동일 소속 아군 필드 유닛 수) | n_turns:1 | medium | 소속형 섀도우펌핑.
  - r8 | 자신의 종족과 소속을 아군핸드 유닛1의 종족과 소속으로 영구히 변경 | activated | ∅ | 1무소울 | self | change_affiliation | race=아군 핸드 유닛1의 종족;affiliation=아군 핸드 유닛1의 소속 | permanent | medium | 종족과 소속 동시 변경.

### X07815 | 소울테이머 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 소울테이밍 / 적 1파괴시, 아군 핸드 유닛 1의 무소울에 따라 해당 핸드 유닛에게 강화 특수능력 영구 부여(기존 능력이 제거되고 강화 능력이 부여됩니다.) / 핸드 유닛 무소울 / 1개 : 1차 강화 / 2개 : 2차 강화 / 3개 : 3차 강화 / 4개 : 4차 강화 / 5이상 : 5차 강화 / 섀도우쉬프트 : 자신의 유지비1 영구히 제거. / (최대 유지비가 하나 남을 때까지 사용할 수 있습니다.) / - 비용 : 2무소울
- 특수기술: 소울테이밍
- 현재 줄(검토 대상):
  - r1 | 적 1파괴시, 아군 핸드 유닛 1의 무소울에 따라 해당 핸드 유닛에게 강화 특수능력 영구 부여(기존 능력이 제거되고 강화 능력이 부여됩니다.) | on_kill | 적 유닛 파괴 | ∅ | ally_hand_unit_one | replace_skill | skill=무소울 수에 따른 강화 특수능력 | permanent | medium | 소울테이밍.
  - r2 | 1개 : 1차 강화 | on_kill | 대상 핸드 유닛 무소울=1 | ∅ | ally_hand_unit_one | replace_skill | skill=1차 강화 | permanent | medium | ∅
  - r3 | 2개 : 2차 강화 | on_kill | 대상 핸드 유닛 무소울=2 | ∅ | ally_hand_unit_one | replace_skill | skill=2차 강화 | permanent | medium | ∅
  - r4 | 3개 : 3차 강화 | on_kill | 대상 핸드 유닛 무소울=3 | ∅ | ally_hand_unit_one | replace_skill | skill=3차 강화 | permanent | medium | ∅
  - r5 | 4개 : 4차 강화 | on_kill | 대상 핸드 유닛 무소울=4 | ∅ | ally_hand_unit_one | replace_skill | skill=4차 강화 | permanent | medium | ∅
  - r6 | 5이상 : 5차 강화 | on_kill | 대상 핸드 유닛 무소울≥5 | ∅ | ally_hand_unit_one | replace_skill | skill=5차 강화 | permanent | medium | ∅
  - r7 | 자신의 유지비1 영구히 제거 | activated | ∅ | 2무소울 | self | modify_upkeep | upkeep=-1 | permanent | high | 최대 유지비 하나 남을 때까지.

### X07816 | 소울테이머 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 소울테이밍 / 적 1파괴시, 아군 핸드 유닛 1의 무소울에 따라 해당 핸드 유닛에게 강화 특수능력 영구 부여(기존 능력이 제거되고 강화 능력이 부여됩니다.) / 핸드 유닛 무소울 / 1개 : 1차 강화 / 2개 : 2차 강화 / 3개 : 3차 강화 / 4개 : 4차 강화 / 5이상 : 5차 강화 / 섀도우쉬프트 : 장착 아이템 파괴 후 파괴된 아이템 레벨의 절반(올림) 만큼 영구히 공체 증가. / - 비용 : 1무소울
- 특수기술: 소울테이밍
- 현재 줄(검토 대상):
  - r1 | 적 1파괴시, 아군 핸드 유닛 1의 무소울에 따라 해당 핸드 유닛에게 강화 특수능력 영구 부여(기존 능력이 제거되고 강화 능력이 부여됩니다.) | on_kill | 적 유닛 파괴 | ∅ | ally_hand_unit_one | replace_skill | skill=무소울 수에 따른 강화 특수능력 | permanent | medium | 소울테이밍.
  - r2 | 1개 : 1차 강화 | on_kill | 대상 핸드 유닛 무소울=1 | ∅ | ally_hand_unit_one | replace_skill | skill=1차 강화 | permanent | medium | ∅
  - r3 | 2개 : 2차 강화 | on_kill | 대상 핸드 유닛 무소울=2 | ∅ | ally_hand_unit_one | replace_skill | skill=2차 강화 | permanent | medium | ∅
  - r4 | 3개 : 3차 강화 | on_kill | 대상 핸드 유닛 무소울=3 | ∅ | ally_hand_unit_one | replace_skill | skill=3차 강화 | permanent | medium | ∅
  - r5 | 4개 : 4차 강화 | on_kill | 대상 핸드 유닛 무소울=4 | ∅ | ally_hand_unit_one | replace_skill | skill=4차 강화 | permanent | medium | ∅
  - r6 | 5이상 : 5차 강화 | on_kill | 대상 핸드 유닛 무소울≥5 | ∅ | ally_hand_unit_one | replace_skill | skill=5차 강화 | permanent | medium | ∅
  - r7 | 장착 아이템 파괴 후 | activated | ∅ | 1무소울 | equipped_unit | other | destroy_equipped_items | permanent | low | 장착 아이템 파괴를 직접 나타내는 전용 operation이 없어 other로 보류.
  - r8 | 파괴된 아이템 레벨의 절반(올림) 만큼 영구히 공체 증가 | activated | ∅ | 1무소울 | self | modify_stats | ap=+(파괴된 아이템 레벨/2, 올림);hp=+(파괴된 아이템 레벨/2, 올림) | permanent | medium | 파괴한 아이템 레벨의 절반을 올림하여 AP와 HP에 영구 가산.

### X07819 | 해골제작자 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 공격이용 : 공격시 자신의 AP수치 반만큼(올림) 적 AP를 감소시키고, 감소된 수치만큼 추가 공격 데미지. / 해당 유닛은 필드 소환시 클랜 상태가 3턴간 부여됩니다. / 클랜상태 : 아군 필드, 핸드 유닛 중 자신과 같은 소속 유닛 수에 따라 공방체 증가. (자신 포함) / 유닛1 : AP+1 / 유닛2 : AP+1, HP+1 / 유닛3 : AP+1, DP+1, HP+1 / 유닛4 : AP+2, DP+1, HP+1 / 유닛5 : AP+2, DP+1, HP+2 / 유닛6 : AP+2, DP+2, HP+2 / 유닛7 : AP+3, DP+2, HP+2 / 유닛8 : AP+3, DP+2, HP+3 / 유닛9 : AP+3, DP+3, HP+3 / 유닛10 : AP+4, DP+3, HP+3
- 특수기술: 공격이용
- 현재 줄(검토 대상):
  - r1 | 자신의 AP수치 반만큼(올림) 적 AP를 감소시키고 | on_attack | AP ≥ 1 | ∅ | opponent | modify_stats | ap=-(자신 AP/2, 올림) | n_turns:1 | medium | 공격이용. 적 AP 감소.
  - r2 | 감소된 수치만큼 추가 공격 데미지 | on_attack | AP ≥ 1 | ∅ | opponent | add_bonus_damage | +(자신 AP/2, 올림) | this_attack | medium | 공격이용. 감소량과 같은 추가 데미지.
  - r3 | 해당 유닛은 필드 소환시 클랜 상태가 3턴간 부여됩니다 | on_summon | ∅ | ∅ | self | apply_status | status=클랜 | n_turns:3 | high | ∅
  - r4 | 유닛1 : AP+1 | passive | 동일 소속 아군 필드·핸드 유닛 수=1 | ∅ | self | modify_stats | ap=+1 | n_turns:3 | medium | ∅
  - r5 | 유닛2 : AP+1, HP+1 | passive | 동일 소속 아군 필드·핸드 유닛 수=2 | ∅ | self | modify_stats | ap=+1;hp=+1 | n_turns:3 | medium | ∅
  - r6 | 유닛3 : AP+1, DP+1, HP+1 | passive | 동일 소속 아군 필드·핸드 유닛 수=3 | ∅ | self | modify_stats | ap=+1;dp=+1;hp=+1 | n_turns:3 | medium | ∅
  - r7 | 유닛4 : AP+2, DP+1, HP+1 | passive | 동일 소속 아군 필드·핸드 유닛 수=4 | ∅ | self | modify_stats | ap=+2;dp=+1;hp=+1 | n_turns:3 | medium | ∅
  - r8 | 유닛5 : AP+2, DP+1, HP+2 | passive | 동일 소속 아군 필드·핸드 유닛 수=5 | ∅ | self | modify_stats | ap=+2;dp=+1;hp=+2 | n_turns:3 | medium | ∅
  - r9 | 유닛6 : AP+2, DP+2, HP+2 | passive | 동일 소속 아군 필드·핸드 유닛 수=6 | ∅ | self | modify_stats | ap=+2;dp=+2;hp=+2 | n_turns:3 | medium | ∅
  - r10 | 유닛7 : AP+3, DP+2, HP+2 | passive | 동일 소속 아군 필드·핸드 유닛 수=7 | ∅ | self | modify_stats | ap=+3;dp=+2;hp=+2 | n_turns:3 | medium | ∅
  - r11 | 유닛8 : AP+3, DP+2, HP+3 | passive | 동일 소속 아군 필드·핸드 유닛 수=8 | ∅ | self | modify_stats | ap=+3;dp=+2;hp=+3 | n_turns:3 | medium | ∅
  - r12 | 유닛9 : AP+3, DP+3, HP+3 | passive | 동일 소속 아군 필드·핸드 유닛 수=9 | ∅ | self | modify_stats | ap=+3;dp=+3;hp=+3 | n_turns:3 | medium | ∅
  - r13 | 유닛10 : AP+4, DP+3, HP+3 | passive | 동일 소속 아군 필드·핸드 유닛 수=10 | ∅ | self | modify_stats | ap=+4;dp=+3;hp=+3 | n_turns:3 | medium | ∅

### X07820 | 해골제작자 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 기술봉쇄 : AP1 이상으로 공격시 상대의 특수기술이 일반기술로 바뀐다. / ☆ 섀도우 쉬프트: 자신의 속성소울을 영구히 유지비(무소울)로 교체 후 영구히 자신의 공체+1 (유소울이 없으면 효과 없음), - 비용: 2속성 소울(사용할때마다 1소울 추가). / ☆ 섀도우 오라: 아군 핸드카드1을 소각하고, 소각한 카드 레벨에 따라 효과발동, -비용: 2속성 소울. / ▶ 파괴되는 카드 레벨에 따른 효과. / 0~ 3 레벨(지형포함): 아이템 미장착 아군 필드 유닛1에게 저주의인형 아이템 장착. / 4~ 5 레벨: 아군 필드 다음 위치에 다크플레임 유닛 소환. / 6레벨 이상: 아군 필드 다음 위치에 데스메리오트 마법 소환.
- 특수기술: 기술봉쇄
- 현재 줄(검토 대상):
  - r1 | 상대의 특수기술이 일반기술로 바뀐다 | on_attack | AP ≥ 1 | ∅ | opponent | replace_skill | skill=일반기술 | n_turns:1 | high | 기술봉쇄.
  - r2 | 자신의 속성소울을 영구히 유지비(무소울)로 교체 | activated | 유소울 보유 | 자신 속성 2소울(사용 시마다 1소울 추가) | self | convert_soul | from=자신속성 유소울;to=무소울(유지비);count=1 | permanent | medium | 섀도우쉬프트. 유소울이 없으면 효과 없음.
  - r3 | 영구히 자신의 공체+1 | activated | 유소울 보유 | 자신 속성 2소울(사용 시마다 1소울 추가) | self | modify_stats | ap=+1;hp=+1 | permanent | medium | 섀도우쉬프트의 영구 공체 증가.
  - r4 | 아군 핸드카드1을 소각하고 | activated | ∅ | 자신 속성 2소울 | ally_hand_card_one | discard_card | count=1;from=hand | instant | high | 섀도우오라. 소각 카드 레벨에 따라 아래 분기.
  - r5 | 0~ 3 레벨(지형포함): 아이템 미장착 아군 필드 유닛1에게 저주의인형 아이템 장착 | activated | 소각 카드 레벨 0~3; 대상 유닛 아이템 미장착 | ∅ | ally_field_unit_1 | equip_card | card=저주의인형 | instant | medium | 소각한 핸드 카드 레벨 조건.
  - r6 | 4~ 5 레벨: 아군 필드 다음 위치에 다크플레임 유닛 소환 | activated | 소각 카드 레벨 4~5 | ∅ | next_ally_field_unit | create_card | card=다크플레임;type=unit | instant | medium | 다음 위치 소환.
  - r7 | 6레벨 이상: 아군 필드 다음 위치에 데스메리오트 마법 소환 | activated | 소각 카드 레벨 ≥6 | ∅ | next_ally_field_unit | create_card | card=데스메리오트;type=magic | instant | medium | 다음 위치 소환.

### X07824 | 이블헌터 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 격노 : 방어시 적군 유닛에게 자신이 공격을 받으면 자신의 HP가 깎인 수치만큼 AP 상승. / ☆ 섀도우 쉬프트: 자신의 속성소울을 영구히 유지비(무소울)로 교체 후 영구히 자신의 공체+1 (유소울이 없으면 효과 없음), - 비용: 2속성 소울(사용할때마다 1소울 추가). / ☆ 섀도우 오라: 아군 핸드카드1을 소각하고, 소각한 카드 레벨에 따라 효과발동, -비용: 2속성 소울. / ▶ 파괴되는 카드 레벨에 따른 효과. / 0~ 3 레벨(지형포함): 아이템 미장착 아군 필드 유닛1에게 피의망토 아이템 장착. / 4~ 5 레벨: 아군 필드 다음 위치에 그렉 유닛 소환. / 6레벨 이상: 아군 필드 다음 위치에 처절한결투 마법 소환.
- 특수기술: 격노
- 현재 줄(검토 대상):
  - r1 | 자신이 공격을 받으면 자신의 HP가 깎인 수치만큼 AP 상승 | on_damaged | 방어 중 피격 | ∅ | self | modify_stats | ap=+(이번 피격으로 감소한 HP) | this_attack | medium | 격노. 피격으로 실제 감소한 HP만큼 AP 상승.
  - r2 | 자신의 속성소울을 영구히 유지비(무소울)로 교체 | activated | 유소울 보유 | 자신 속성 2소울(사용 시마다 1소울 추가) | self | convert_soul | from=자신속성 유소울;to=무소울(유지비);count=1 | permanent | medium | 섀도우쉬프트. 유소울이 없으면 효과 없음.
  - r3 | 영구히 자신의 공체+1 | activated | 유소울 보유 | 자신 속성 2소울(사용 시마다 1소울 추가) | self | modify_stats | ap=+1;hp=+1 | permanent | medium | 섀도우쉬프트의 영구 공체 증가.
  - r4 | 아군 핸드카드1을 소각하고 | activated | ∅ | 자신 속성 2소울 | ally_hand_card_one | discard_card | count=1;from=hand | instant | high | 섀도우오라. 소각 카드 레벨에 따라 분기.
  - r5 | 0~ 3 레벨(지형포함): 아이템 미장착 아군 필드 유닛1에게 피의망토 아이템 장착 | activated | 소각 카드 레벨 0~3; 대상 유닛 아이템 미장착 | ∅ | ally_field_unit_1 | equip_card | card=피의망토 | instant | medium | 소각한 핸드 카드 레벨 조건.
  - r6 | 4~ 5 레벨: 아군 필드 다음 위치에 그렉 유닛 소환 | activated | 소각 카드 레벨 4~5 | ∅ | next_ally_field_unit | create_card | card=그렉;type=unit | instant | medium | 다음 위치 소환.
  - r7 | 6레벨 이상: 아군 필드 다음 위치에 처절한결투 마법 소환 | activated | 소각 카드 레벨 ≥6 | ∅ | next_ally_field_unit | create_card | card=처절한결투;type=magic | instant | medium | 다음 위치 소환.

### X07828 | 드림이터 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 강한공포 : 자신보다 낮거나 같은 레벨을 공격시 AP+2. / ☆ 섀도우 쉬프트: 자신의 속성소울을 영구히 유지비(무소울)로 교체 후 영구히 자신의 공체+1 (유소울이 없으면 효과 없음), - 비용: 2속성 소울(사용할때마다 1소울 추가). / ☆ 섀도우 오라: 아군 핸드카드1을 소각하고, 소각한 카드 레벨에 따라 효과발동, -비용: 2속성 소울. / ▶ 파괴되는 카드 레벨에 따른 효과. / 0~ 3 레벨(지형포함): 아이템 미장착 아군 필드 유닛1에게 상어지느러미 아이템 장착. / 4~ 5 레벨: 아군 필드 다음 위치에 쇼커리자드 유닛 소환. / 6레벨 이상: 아군 필드 다음 위치에 표류 마법 소환.
- 특수기술: 강한공포
- 현재 줄(검토 대상):
  - r1 | 자신보다 낮거나 같은 레벨을 공격시 AP+2 | on_attack | 상대 레벨 ≤ 자신 레벨 | ∅ | self | modify_stats | ap=+2 | this_attack | medium | 강한공포. AP 수치 증가.
  - r2 | 자신의 속성소울을 영구히 유지비(무소울)로 교체 | activated | 유소울 보유 | 자신 속성 2소울(사용 시마다 1소울 추가) | self | convert_soul | from=자신속성 유소울;to=무소울(유지비);count=1 | permanent | medium | 섀도우쉬프트. 유소울이 없으면 효과 없음.
  - r3 | 영구히 자신의 공체+1 | activated | 유소울 보유 | 자신 속성 2소울(사용 시마다 1소울 추가) | self | modify_stats | ap=+1;hp=+1 | permanent | medium | 섀도우쉬프트의 영구 공체 증가.
  - r4 | 아군 핸드카드1을 소각하고 | activated | ∅ | 자신 속성 2소울 | ally_hand_card_one | discard_card | count=1;from=hand | instant | high | 섀도우오라. 소각 카드 레벨에 따라 분기.
  - r5 | 0~ 3 레벨(지형포함): 아이템 미장착 아군 필드 유닛1에게 상어지느러미 아이템 장착 | activated | 소각 카드 레벨 0~3; 대상 유닛 아이템 미장착 | ∅ | ally_field_unit_1 | equip_card | card=상어지느러미 | instant | medium | 소각한 핸드 카드 레벨 조건.
  - r6 | 4~ 5 레벨: 아군 필드 다음 위치에 쇼커리자드 유닛 소환 | activated | 소각 카드 레벨 4~5 | ∅ | next_ally_field_unit | create_card | card=쇼커리자드;type=unit | instant | medium | 다음 위치 소환.
  - r7 | 6레벨 이상: 아군 필드 다음 위치에 표류 마법 소환 | activated | 소각 카드 레벨 ≥6 | ∅ | next_ally_field_unit | create_card | card=표류;type=magic | instant | medium | 다음 위치 소환.

### X07829 | 리틀독 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 연합공격 : AP 1이상으로 공격시, 아군 필드내 자신과 동일한 능력의 유닛수만큼 AP에추가데미지. / ▶ 신록의지도자A -> 리틀독 : AC-2. / ▶ 리틀독 -> 신록의지도자A : AC-2, HP+1.
- 특수기술: 연합공격
- 현재 줄(검토 대상):
  - r1 | 아군 필드내 자신과 동일한 능력의 유닛수만큼 AP에추가데미지 | on_attack | AP ≥ 1 | ∅ | opponent | add_bonus_damage | 동일 능력 아군 필드 유닛 수 | this_attack | medium | 연합공격. 동일 능력의 구체적 판정 조건은 원문에 정의 없음.
  - r2 | 신록의지도자A -> 리틀독 : AC-2 | passive | 상성 방향=신록의지도자A -> 리틀독 | ∅ | self | modify_coin | AC=-2 | while_on_field | low | AC 보조 수치 원문 보존.
  - r3 | HP+1 | passive | 상성 방향=리틀독 -> 신록의지도자A | ∅ | self | modify_stats | hp=+1 | while_on_field | medium | ∅
  - r4 | 리틀독 -> 신록의지도자A : AC-2, HP+1. | passive | 상성 방향=리틀독 -> 신록의지도자A | ∅ | self | modify_coin | AC=-2 | while_on_field | low | AC 보조 수치 원문 보존.

### X07830 | 정글안내자 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 타임어택 : AP1이상으로 공격시, Turn의 1의 자리수로 상대를 공격한다. / ☆ 상성효과 : 정글안내자C → 정글안내자B : AP/DP/HP+1, 정글안내자B → 정글안내자C : HP+1, C+1. / ☆ 상성카드 : 정글안내자B.
- 특수기술: 타임어택
- 현재 줄(검토 대상):
  - r1 | Turn의 1의 자리수로 상대를 공격한다 | on_attack | AP ≥ 1 | ∅ | self | set_attack_power | attack_power=Turn의 1의 자리수 | this_attack | medium | 타임어택.
  - r2 | 정글안내자C → 정글안내자B : AP/DP/HP+1 | passive | 상성 방향=정글안내자C → 정글안내자B | ∅ | self | modify_stats | ap=+1;dp=+1;hp=+1 | while_on_field | medium | ∅
  - r3 | 정글안내자B → 정글안내자C : HP+1 | passive | 상성 방향=정글안내자B → 정글안내자C | ∅ | self | modify_stats | hp=+1 | while_on_field | medium | ∅
  - r4 | 정글안내자B → 정글안내자C : HP+1, C+1. | passive | 상성 방향=정글안내자B → 정글안내자C | ∅ | self | modify_coin | coin=+1 | while_on_field | medium | ∅

### X07833 | 정글안내자 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 소울트렌스 : AP1이상으로 공격시, 상대 유닛의 무소울 수만큼 AP를 더해서 공격. / ☆ 섀도우 쉬프트: 자신의 속성소울을 영구히 유지비(무소울)로 교체 후 영구히 자신의 공체+1 (유소울이 없으면 효과 없음), - 비용: 2속성 소울(사용할때마다 1소울 추가). / ☆ 섀도우 오라: 아군 핸드카드1을 소각하고, 소각한 카드 레벨에 따라 효과발동, -비용: 2속성 소울. / ▶ 파괴되는 카드 레벨에 따른 효과. / 0~ 3 레벨(지형포함): 아이템 미장착 아군 필드 유닛1에게 독장미채찍 아이템 장착. / 4~ 5 레벨: 아군 필드 다음 위치에 라이노크로스 유닛 소환. / 6레벨 이상: 아군 필드 다음 위치에 거대화 마법 소환.
- 특수기술: 소울트렌스
- 현재 줄(검토 대상):
  - r1 | 상대 유닛의 무소울 수만큼 AP를 더해서 공격 | on_attack | AP ≥ 1 | ∅ | self | set_attack_power | attack_power=AP+상대 유닛 무소울 수 | this_attack | medium | 소울트렌스.
  - r2 | 자신의 속성소울을 영구히 유지비(무소울)로 교체 | activated | 유소울 보유 | 자신 속성 2소울(사용 시마다 1소울 추가) | self | convert_soul | from=자신속성 유소울;to=무소울(유지비);count=1 | permanent | medium | 섀도우쉬프트. 유소울이 없으면 효과 없음.
  - r3 | 영구히 자신의 공체+1 | activated | 유소울 보유 | 자신 속성 2소울(사용 시마다 1소울 추가) | self | modify_stats | ap=+1;hp=+1 | permanent | medium | 섀도우쉬프트의 영구 공체 증가.
  - r4 | 아군 핸드카드1을 소각하고 | activated | ∅ | 자신 속성 2소울 | ally_hand_card_one | discard_card | count=1;from=hand | instant | high | 섀도우오라. 소각 카드 레벨에 따라 분기.
  - r5 | 0~ 3 레벨(지형포함): 아이템 미장착 아군 필드 유닛1에게 독장미채찍 아이템 장착 | activated | 소각 카드 레벨 0~3; 대상 유닛 아이템 미장착 | ∅ | ally_field_unit_1 | equip_card | card=독장미채찍 | instant | medium | 소각한 핸드 카드 레벨 조건.
  - r6 | 4~ 5 레벨: 아군 필드 다음 위치에 라이노크로스 유닛 소환 | activated | 소각 카드 레벨 4~5 | ∅ | next_ally_field_unit | create_card | card=라이노크로스;type=unit | instant | medium | 다음 위치 소환.
  - r7 | 6레벨 이상: 아군 필드 다음 위치에 거대화 마법 소환 | activated | 소각 카드 레벨 ≥6 | ∅ | next_ally_field_unit | create_card | card=거대화;type=magic | instant | medium | 다음 위치 소환.

### X07835 | 레프트암 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 일격필살 : AP1이상으로 공격시, 적 유니트 코인이 모두 앞 면이면 상대유닛 파괴. / ☆ 상성효과 : 레프트암C → 레프트암B : HP+2, C+1, 레프트암B → 레프트암C : AP/DP/HP+1. / ☆ 상성카드 : 레프트암C.
- 특수기술: 일격필살
- 현재 줄(검토 대상):
  - r1 | 적 유니트 코인이 모두 앞 면이면 상대유닛 파괴 | on_attack | AP ≥ 1; 상대 유닛 코인이 모두 앞면 | ∅ | opponent | destroy | ∅ | instant | medium | 일격필살.
  - r2 | 레프트암C → 레프트암B : HP+2 | passive | 상성 방향=레프트암C → 레프트암B | ∅ | self | modify_stats | hp=+2 | while_on_field | medium | ∅
  - r3 | 레프트암C → 레프트암B : HP+2, C+1, | passive | 상성 방향=레프트암C → 레프트암B | ∅ | self | modify_coin | coin=+1 | while_on_field | medium | ∅
  - r4 | 레프트암B → 레프트암C : AP/DP/HP+1 | passive | 상성 방향=레프트암B → 레프트암C | ∅ | self | modify_stats | ap=+1;dp=+1;hp=+1 | while_on_field | medium | ∅

### X07837 | 레프트암 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 석화공격 : AP1 이상으로 공격시 상대는 AP=0, DP+1. / ☆ 섀도우 쉬프트: 자신의 속성소울을 영구히 유지비(무소울)로 교체 후 영구히 자신의 공체+1 (유소울이 없으면 효과 없음), - 비용: 2속성 소울(사용할때마다 1소울 추가). / ☆ 섀도우 오라: 아군 핸드카드1을 소각하고, 소각한 카드 레벨에 따라 효과발동, -비용: 2속성 소울. / ▶ 파괴되는 카드 레벨에 따른 효과. / 0~ 3 레벨(지형포함): 아이템 미장착 아군 필드 유닛1에게 크로스보우 아이템 장착. / 4~ 5 레벨: 아군 필드 다음 위치에 메탈프릭 유닛 소환. / 6레벨 이상: 아군 필드 다음 위치에 괴수제압 마법 소환.
- 특수기술: 석화공격
- 현재 줄(검토 대상):
  - r1 | 상대는 AP=0, DP+1 | on_attack | AP ≥ 1 | ∅ | opponent | set_stats | ap=0 | n_turns:1 | medium | 석화공격.
  - r2 | 상대는 AP=0, DP+1 | on_attack | AP ≥ 1 | ∅ | opponent | modify_stats | dp=+1 | n_turns:1 | medium | 석화공격.
  - r3 | 자신의 속성소울을 영구히 유지비(무소울)로 교체 | activated | 유소울 보유 | 자신 속성 2소울(사용 시마다 1소울 추가) | self | convert_soul | from=자신속성 유소울;to=무소울(유지비);count=1 | permanent | medium | 섀도우쉬프트. 유소울이 없으면 효과 없음.
  - r4 | 영구히 자신의 공체+1 | activated | 유소울 보유 | 자신 속성 2소울(사용 시마다 1소울 추가) | self | modify_stats | ap=+1;hp=+1 | permanent | medium | 섀도우쉬프트의 영구 공체 증가.
  - r5 | 아군 핸드카드1을 소각하고 | activated | ∅ | 자신 속성 2소울 | ally_hand_card_one | discard_card | count=1;from=hand | instant | high | 섀도우오라. 소각 카드 레벨에 따라 분기.
  - r6 | 0~ 3 레벨(지형포함): 아이템 미장착 아군 필드 유닛1에게 크로스보우 아이템 장착 | activated | 소각 카드 레벨 0~3; 대상 유닛 아이템 미장착 | ∅ | ally_field_unit_1 | equip_card | card=크로스보우 | instant | medium | 소각한 핸드 카드 레벨 조건.
  - r7 | 4~ 5 레벨: 아군 필드 다음 위치에 메탈프릭 유닛 소환 | activated | 소각 카드 레벨 4~5 | ∅ | next_ally_field_unit | create_card | card=메탈프릭;type=unit | instant | medium | 다음 위치 소환.
  - r8 | 6레벨 이상: 아군 필드 다음 위치에 괴수제압 마법 소환 | activated | 소각 카드 레벨 ≥6 | ∅ | next_ally_field_unit | create_card | card=괴수제압;type=magic | instant | medium | 다음 위치 소환.
