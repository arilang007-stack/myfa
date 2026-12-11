# REVIEW_120 — 효과 36개 재검수 (X07442 ~ X07504, 종류: 유닛)

이 작업은 **이미 만들어진 효과 표를 원문과 다시 대조해 틀린 곳을 찾는 일**이다. 새로 분류하는 일이 아니다. 이전 맥락은 없다고 생각하고 아래 순서를 **번호대로** 따른다.

## 순서
1. **`data/effects/review/REVIEW_RULES.md`를 끝까지 읽는다.** 판정 기준·오류 유형·출력 형식이 거기 있다. (읽지 않고 시작하면 결과를 쓸 수 없다.)
2. **`data/effects/orders/LITE_RULES.md`를 끝까지 읽는다.** 허용 값(trigger/target/operation/duration)과 확정 규칙이 거기 있다.
3. 이 파일 아래의 ID 블록을 **위에서부터 하나씩** 읽는다. 블록마다 REVIEW_RULES 3장의 순서(원문 조각 나누기 → 조각마다 대응 줄 찾기 → 줄 점검 → 판정)를 **실제로 수행**한다. 코드·키워드 검색으로 자동 판정하지 않는다.
4. ID마다 판정 한 줄을 `data/effects/review/results/REVIEW_120_verdict.csv`에 쓴다 (OK / FIX / ASK).
5. FIX인 ID는 **그 ID의 줄 전체를 고친 버전**으로 `data/effects/review/results/REVIEW_120_fixrows.csv`에 쓴다 (12열 표준 형식, REVIEW_RULES 6장).
6. 제출 전에 REVIEW_RULES 8장의 자체 점검을 한다.
7. `data/effects/PROGRESS.md` 맨 아래에 한 줄 추가하고, 작업 브랜치 `chatgpt-workspace`에만 저장한다(`main`은 읽기 전용). 그다음 **멈추고** 보고한다. 다음 주문서는 사용자가 지시할 때만 시작한다.

- 결과 파일 1: `data/effects/review/results/REVIEW_120_verdict.csv`
- 결과 파일 2: `data/effects/review/results/REVIEW_120_fixrows.csv` (FIX가 하나도 없으면 헤더만 있는 파일)
- 보고 형식(한 줄): `REVIEW_120 완료. ID 36/36, OK a / FIX b / ASK c, 불확실: X0….`
- 이 파일에 있는 ID만 다룬다. 다른 ID·다른 파일의 내용을 가져와 섞지 않는다.

## 줄 표기법
현재 줄은 `r번호 | source_span | trigger | condition | cost | target | operation | value | duration | confidence | note` 순서다. `∅`는 빈칸이다. 원문의 `/`는 카드 위 줄바꿈 자리이므로 문장을 이어서 읽는다.

---

### X07442 | 여름의오덴 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 마일리지상점이동 / 핫섬머(방어기술) - 자신 파괴시 적 남은 소울만큼의 유지턴을 지니는 열사상태를 적 핸드유닛 전체에게 부여 / 상성카드 : 해변의오덴 / 상성효과 / 여름의오덴 → 해변의오덴 : AP/HP+1, 코인+10% / 해변의오덴 → 여름의오덴 : AP/HP+1, 코인+10% / ※ 2009년 여름 대박 부스터 이벤트 카드.
- 특수기술: 핫섬머
- 현재 줄(검토 대상):
  - r1 | 자신 파괴시 적 남은 소울만큼의 유지턴을 지니는 열사상태를 적 핸드유닛 전체에게 부여 | on_destroy | 자신 파괴 | ∅ | enemy_player | apply_status | status=열사상태;duration=적 남은 소울 수 | n_turns:1 | medium | 적 핸드 유닛 전체 대상; 플레이어 핸드 영역으로 지정; 기간정리1210:Q1

### X07443 | 해변의오덴 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 마일리지상점이동 / 쿨섬머(공격기술) / AP 1이상 공격시, 아군 핸드 유닛 전체는 무소울 한개를 자신의 속성에 따른 유소울 1개로 영구히 교체 / 1차 강화 유닛 특징 / 1차 강화 카드는 핸드에서 소각장으로 버릴 경우 사용가능한 무소울 1을 생성합니다. / 상성카드 : 여름의오덴 / 상성효과 / 여름의오덴 → 해변의오덴 : AP/HP+1, 코인+10% / 해변의오덴 → 여름의오덴 : AP/HP+1, 코인+10%
- 특수기술: 쿨섬머
- 현재 줄(검토 대상):
  - r1 | AP 1이상 공격시, 아군 핸드 유닛 전체는 무소울 한개를 자신의 속성에 따른 유소울 1개로 영구히 교체 | on_attack | AP≥1 | ∅ | ally_hand_all | modify_stats | 무소울 1→해당 속성 유소울 1 | permanent | medium | ∅

### X07444 | 여름의율리아 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 마일리지상점이동 / 핫섬머(방어기술) - 자신 파괴시 적 남은 소울만큼의 유지턴을 지니는 열사상태를 적 핸드유닛 전체에게 부여 / 상성카드 : 해변의율리아 / 상성효과 / 여름의율리아 → 해변의율리아 : AP/HP+1, HC+1 / 해변의율리아 → 여름의율리아 : AP/HP+1, AC+1 / ※ 2009년 여름 대박 부스터 이벤트 카드.
- 특수기술: 핫섬머
- 현재 줄(검토 대상):
  - r1 | 자신 파괴시 적 남은 소울만큼의 유지턴을 지니는 열사상태를 적 핸드유닛 전체에게 부여 | on_destroy | 자신 파괴 | ∅ | enemy_player | apply_status | status=열사상태;duration=적 남은 소울 수 | n_turns:1 | medium | 적 핸드 유닛 전체 대상; 플레이어 핸드 영역으로 지정; 기간정리1210:Q1

### X07445 | 해변의율리아 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 마일리지상점이동 / 쿨섬머(공격기술) / AP 1이상 공격시, 아군 핸드 유닛 전체는 무소울 한개를 자신의 속성에 따른 유소울 1개로 영구히 교체 / 1차 강화 유닛 특징 / 1차 강화 카드는 핸드에서 소각장으로 버릴 경우 사용가능한 무소울 1을 생성합니다. / 상성카드 : 여름의율리아 / 상성효과 / 여름의율리아 → 해변의율리아 : AP/HP+1, HC+1 / 해변의율리아 → 여름의율리아 : AP/HP+1, AC+1
- 특수기술: 쿨섬머
- 현재 줄(검토 대상):
  - r1 | AP 1이상 공격시, 아군 핸드 유닛 전체는 무소울 한개를 자신의 속성에 따른 유소울 1개로 영구히 교체 | on_attack | AP≥1 | ∅ | ally_hand_all | modify_stats | 무소울 1→해당 속성 유소울 1 | permanent | medium | ∅

### X07446 | 억척스런좀비 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 광분공격 : 공격시 자신의 HP=1, 감소한 HP가 AP에 더해진다(추가데미지). / ☆ 상성효과 : / 로튼좀비N → 억척스런좀비N: AP/HP+1, C-1, / 억척스런좀비N → 로튼좀비N : AP/DP/HP+1. / ☆ 상성카드 : 로튼좀비N.
- 특수기술: 광분공격
- 현재 줄(검토 대상):
  - r1 | 공격시 자신의 HP=1, | on_attack | ∅ | ∅ | self | set_stats | hp=1 | this_attack | high | 감소 HP를 AP에 더하는 추가 피해
  - r2 | 감소한 HP가 AP에 더해진다(추가데미지). | on_attack | ∅ | ∅ | opponent | add_bonus_damage | damage=감소한 HP | this_attack | medium | HP 감소량만큼 추가 데미지

### X07453 | 로스템 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 연속공격 / AP1 이상으로 공격시 AP 1 감소후 x2 의 AP로 공격한다. / 로스템은 필드에 소환 시 쉐이프쉬프팅 상태를 무한턴 부여하여 소환됩니다. / 쉐이프쉬프팅 : 소울코스트 시 아군 필드 유닛 수보다 적 필드 유닛수가 많으면 상태 보유 유닛 지정된 변경 유닛으로 변경, 적필드 유닛수와 같거나 적으면 지정된 기본 유닛으로 재변경 / 로스템은 쉐이프쉬프팅 상태를 통해 아크데빌로 변경됩니다.
- 특수기술: 연속공격
- 현재 줄(검토 대상):
  - r1 | AP1 이상으로 공격시 AP 1 감소후 x2 의 AP로 공격한다. | on_attack | AP≥1 | ∅ | self | set_attack_power | attack_power=(AP-1)*2 | this_attack | medium | 순차 산식

### X07454 | 프로테우스 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 방어이용 / AP1 이상으로 공격시 상대의 DP를 자신의 AP에 더해 HP를 직접 공격한다. / 프로테우스는 필드에 소환 시 쉐이프쉬프팅 상태를 무한턴 부여하여 소환됩니다. / 쉐이프쉬프팅 : 소울코스트 시 아군 필드 유닛 수보다 적 필드 유닛수가 많으면 상태 보유 유닛 지정된 변경 유닛으로 변경, 적필드 유닛수와 같거나 적으면 지정된 기본 유닛으로 재변경 / 프로테우스는 쉐이프쉬프팅 상태를 통해 타이탄으로 변경됩니다.
- 특수기술: 방어이용
- 현재 줄(검토 대상):
  - r1 | 상대의 DP를 자신의 AP에 더해 | on_attack | AP≥1 | ∅ | self | set_attack_power | attack_power=AP+상대 DP | this_attack | medium | 공격력 산식
  - r2 | HP를 직접 공격한다. | on_attack | AP≥1 | ∅ | opponent | ignore_dp | ∅ | this_attack | high | DP를 무시하고 HP 직접 공격

### X07460 | 고대의기사 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: ★ 고대의힘 : 적 유닛1 파괴시, 파괴한 적 유닛의 레벨에 따라 고대시리즈 아이템 장착.1레벨 유닛 파괴시 - 고대의반지.2레벨 유닛 파괴시 - 고대의벨트.3레벨 유닛 파괴시 - 고대의신발.4레벨 유닛 파괴시 - 고대의검.5레벨 유닛 파괴시 - 고대의갑옷.6레벨 이상 유닛 파괴시 - 고대의투구.
- 특수기술: 고대의힘
- 현재 줄(검토 대상):
  - r1 | 적 유닛1 파괴시, 파괴한 적 유닛의 레벨에 따라 고대시리즈 아이템 장착. | on_kill | 적 유닛 1 파괴 | ∅ | self | equip_card | 레벨별 고대시리즈 아이템 | instant | medium | ∅

### X07461 | 클로버걸 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 클로버 / 자신 파괴시, 아군 남은 무소울 만큼의 유지턴을 지니는 하급 행운상태를 아군 필드 유닛 전체 부여.
- 특수기술: 클로버
- 현재 줄(검토 대상):
  - r1 | 자신 파괴시, 아군 남은 무소울 만큼의 유지턴을 지니는 하급 행운상태를 아군 필드 유닛 전체 부여. | on_destroy | 자신 파괴 | ∅ | all_allies | apply_status | status=하급 행운상태;duration=아군 남은 무소울 수 | n_turns:1 | medium | 동적 지속기간; 기간정리1210:Q1

### X07462 | 하트보이 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 하트 / 자신 파괴시, 아군 전투턴 남은 무소울 만큼의 유지턴을 지니는 하급 강화상태를 아군 필드 유닛 전체 부여.
- 특수기술: 하트
- 현재 줄(검토 대상):
  - r1 | 자신 파괴시, 아군 전투턴 남은 무소울 만큼의 유지턴을 지니는 하급 강화상태를 아군 필드 유닛 전체 부여. | on_destroy | 자신 파괴 | ∅ | all_allies | apply_status | status=하급 강화상태;duration=아군 전투턴 남은 무소울 수 | n_turns:1 | medium | 동적 지속기간; 기간정리1210:Q1

### X07463 | 스페이드보이 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 스페이드 / 자신 파괴시, 아군 전투턴 남은 무소울 만큼의 유지턴을 지니는 하급 저주상태를 적군 필드 유닛 전체 부여.
- 특수기술: 스페이드
- 현재 줄(검토 대상):
  - r1 | 자신 파괴시, 아군 전투턴 남은 무소울 만큼의 유지턴을 지니는 하급 저주상태를 적군 필드 유닛 전체 부여. | on_destroy | 자신 파괴 | ∅ | all_enemies | apply_status | status=하급 저주상태;duration=아군 전투턴 남은 무소울 수 | n_turns:1 | medium | 동적 지속기간; 기간정리1210:Q1

### X07464 | 다이아몬드걸 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 다이아몬드 : 자신 파괴시, 아군 전투턴 남은 무소울 만큼의 유지턴을 지니는 질식상태를 적군 필드 유닛 전체 부여. / - 해당 특능의 경우 5소울 이상을 남기는 경우 패널티로 지연적용되오니 4소울이하로 소울을 남겨 사용하여 주시길 바랍니다. 관련 내용에 대한 자세한 설명은 FAQ 질식상태 예외를 참고하여 주시길 바랍니다.
- 특수기술: 다이아몬드
- 현재 줄(검토 대상):
  - r1 | 자신 파괴시, 아군 전투턴 남은 무소울 만큼의 유지턴을 지니는 질식상태를 적군 필드 유닛 전체 부여. | on_destroy | 자신 파괴 | ∅ | all_enemies | apply_status | status=질식상태;duration=아군 전투턴 남은 무소울 수 | n_turns:1 | medium | 5소울 이상은 지연 적용 예외; 기간정리1210:Q1

### X07465 | 에르타엔 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 디토네이트 / 자신 파괴시, 아군 핸드 슬롯1의 카드는 속성에 맞는 디스펠 카드로 변경. / 암흑 - 매직블랙홀 / 불 - 파이어플래쉬 / 물 - 스펠카운터 / 숲 - 이그조스트리 / 금속 - 성직자암살 / 대지 - 회오리장막 / 빛 - 천계의심판
- 특수기술: 디토네이트/암흑
- 현재 줄(검토 대상):
  - r1 | 자신 파괴시, 아군 핸드 슬롯1의 카드는 속성에 맞는 디스펠 카드로 변경. | on_destroy | 자신 파괴 | ∅ | ally_hand_card_one | transform_card | 암흑=매직블랙홀;불=파이어플래쉬;물=스펠카운터;숲=이그조스트리;금속=성직자암살;대지=회오리장막;빛=천계의심판 | instant | medium | 아군 핸드 슬롯1 카드 속성별 디스펠 카드 매핑

### X07466 | 세이지 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 환상이용 / AP1 이상 공격시, 아군 필드의 상태보유 유닛의 수 만큼 AP/HP 증가. (공격 후 AP/HP 증가) / 환상제압 / 방어시, 적 필드의 상태보유 유닛의 수 만큼 받는 전투 데미지 감소.
- 특수기술: 환상이용/환상제압
- 현재 줄(검토 대상):
  - r1 | AP1 이상 공격시, 아군 필드의 상태보유 유닛의 수 만큼 AP/HP 증가. | on_attack | AP≥1 | ∅ | self | modify_stats | ap=+(상태 보유 아군 유닛 수);hp=+(상태 보유 아군 유닛 수) | this_attack | medium | 공격 후 증가
  - r2 | 방어시, 적 필드의 상태보유 유닛의 수 만큼 받는 전투 데미지 감소. | on_damaged | 방어시 | ∅ | self | reduce_damage_taken | damage=-(상태 보유 적 유닛 수) | this_attack | medium | ∅

### X07467 | 엘리온 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 소울트렌스 / AP1이상으로 공격시, 상대 유닛의 무소울 수만큼 AP를 더해서 공격. / ▶ 상성효과 : 엘리온N -> 위링던 : HP+2, AC+1
- 특수기술: 소울트렌스
- 현재 줄(검토 대상):
  - r1 | AP1이상으로 공격시, 상대 유닛의 무소울 수만큼 AP를 더해서 공격. | on_attack | AP≥1 | ∅ | self | set_attack_power | attack_power=AP+상대 무소울 수 | this_attack | medium | ∅

### X07468 | 매직뮤지션 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 매직뮤지션 유닛은 소환시 아리아 상태를 무한턴 부여하여 소환됩니다. / 아리아 상태 : 자신의 백필드 지형이 생성하는 유소울 중 가장 많은 속성의 스페셜 카드로 변경(둘 이상의 속성이 같은 수면 변경 없음) / 암흑 - 은룡 / 불 - 카룸무(Solo) / 물 - 해룡 / 숲 - 크루네 / 금속 - 한량장군 / 대지 - 오델론 / 빛 - 엘리온(Solo)
- 특수기술: 암흑/금속
- 현재 줄(검토 대상):
  - r1 | 자신의 백필드 지형이 생성하는 유소울 중 가장 많은 속성의 스페셜 카드로 변경 | on_status_start | status=아리아 | ∅ | self | transform_card | 암흑=은룡;불=카룸무(Solo);물=해룡;숲=크루네;금속=한량장군;대지=오델론;빛=엘리온(Solo) | instant | medium | 아리아 상태의 속성별 스페셜 카드 매핑; 동률이면 변경 없음

### X07470 | 고블린 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 광분공격 : 공격시 자신의 HP=1, 감소한 HP가 AP에 더해진다.(추가데미지) / ▶ 고블린B -> 고블린위자드 : AP+1. / ▶ 고블린위자드 -> 고블린B : HP+2.
- 특수기술: 광분공격
- 현재 줄(검토 대상):
  - r1 | 공격시 자신의 HP=1, | on_attack | ∅ | ∅ | self | set_stats | hp=1 | this_attack | high | 감소 HP만큼 AP 추가 데미지
  - r2 | 감소한 HP가 AP에 더해진다.(추가데미지) | on_attack | ∅ | ∅ | opponent | add_bonus_damage | damage=감소한 HP | this_attack | medium | HP 감소량만큼 추가 데미지

### X07473 | 방랑시인 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 기선제압 / 적군이 아군보다 이하 레벨일 경우 데미지를 1 덜 받는다. / ▶ 해당 유닛은 상성을 가지고 있습니다. / 방랑시인S → 클리노 : AP+1. / 클리노 → 방랑시인S : AP/HP+2.
- 특수기술: 기선제압
- 현재 줄(검토 대상):
  - r1 | 기선제압 / 적군이 아군보다 이하 레벨일 경우 데미지를 1 덜 받는다. | on_damaged | 적 레벨≤아군 레벨 | ∅ | self | reduce_damage_taken | damage=-1 | this_attack | medium | ∅

### X07474 | 바위정령 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 돌진공격 / 상대를 공격시 자신의 AP에 DP를 더해 공격. / 바위정령 카드는 랭크가 있는 카드입니다. 상점의 랭크 카드 버튼을 클릭하면 해당 카드의 랭크 카드들을 확인할 수 있습니다. 랭크 카드는 부스터에서 확률적으로 제한 수량을 습득할 수 있습니다. / 자세한 사항은 FAQ에서 "랭크 카드 안내" 로 검색해 보세요.
- 특수기술: 돌진공격
- 현재 줄(검토 대상):
  - r1 | 돌진공격 / 상대를 공격시 자신의 AP에 DP를 더해 공격. | on_attack | ∅ | ∅ | self | set_attack_power | attack_power=AP+DP | this_attack | medium | ∅

### X07477 | 여름의마왕 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 마일리지상점이동 / 핫윈드(방어기술) : 자신 파괴시, 적 핸드 마법 또는 인첸트 카드 1의 소환 유소울이 2증가한다. / ☆ 상성효과 : 여름의마왕 → 해변의마왕 HC-1, AP/HP+1, / 해변의마왕 → 여름의마왕 HC-1, AP/HP+1. / ☆ 상성카드 : 해변의마왕. / ※ 2009년 여름 대박부스터 이벤트 카드.
- 특수기술: 핫윈드
- 현재 줄(검토 대상):
  - r1 | 여름의마왕 → 해변의마왕 HC-1, | passive | 상성: 여름의마왕 → 해변의마왕 | ∅ | other | modify_coin | HC=-1 | while_on_field | low | 상성효과; HC/DC/AC 의미 미확정 시 원문 보존; 기간정리1210:R4
  - r2 | , AP/HP+1, | passive | 상성: 여름의마왕 → 해변의마왕 | ∅ | other | modify_stats | ap=+1;hp=+1 | while_on_field | medium | 상성효과; HC/DC/AC 의미 미확정 시 원문 보존
  - r3 | 해변의마왕 → 여름의마왕 HC-1, | passive | 상성: 해변의마왕 → 여름의마왕 | ∅ | other | modify_coin | HC=-1 | while_on_field | low | 상성효과; HC/DC/AC 의미 미확정 시 원문 보존; 기간정리1210:R4
  - r4 | , AP/HP+1. | passive | 상성: 해변의마왕 → 여름의마왕 | ∅ | other | modify_stats | ap=+1;hp=+1 | while_on_field | medium | 상성효과; HC/DC/AC 의미 미확정 시 원문 보존
  - r5 | 자신 파괴시, 적 핸드 마법 또는 인첸트 카드 1의 소환 유소울이 2증가한다. | on_destroy | 자신 파괴; 적 핸드 마법/인첸트 1장 | ∅ | enemy_hand_card_one | other | summon_soul_cost=+2 | n_turns:1 | low | 적 핸드의 마법 또는 인첸트 카드 1장; 소환 유소울 비용 변경 전용 operation 없음

### X07478 | 여름의메이 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 마일리지상점이동 / 핫윈드(방어기술) : 자신 파괴시, 적 핸드 마법 또는 인첸트 카드 1의 소환 유소울이 2증가한다. / ☆ 상성효과 : 여름의메이 → 해변의메이 DC-1, AP/HP+1, / 해변의메이 → 여름의메이 DC-1, AP/HP+1. / ☆ 상성카드 : 해변의메이. / ※ 2009년 여름 대박부스터 이벤트 카드.
- 특수기술: 핫윈드
- 현재 줄(검토 대상):
  - r1 | 여름의메이 → 해변의메이 DC-1, | passive | 상성: 여름의메이 → 해변의메이 | ∅ | other | modify_coin | DC=-1 | while_on_field | low | 상성효과; HC/DC/AC 의미 미확정 시 원문 보존; 기간정리1210:R4
  - r2 | , AP/HP+1, | passive | 상성: 여름의메이 → 해변의메이 | ∅ | other | modify_stats | ap=+1;hp=+1 | while_on_field | medium | 상성효과; HC/DC/AC 의미 미확정 시 원문 보존
  - r3 | 해변의메이 → 여름의메이 DC-1, | passive | 상성: 해변의메이 → 여름의메이 | ∅ | other | modify_coin | DC=-1 | while_on_field | low | 상성효과; HC/DC/AC 의미 미확정 시 원문 보존; 기간정리1210:R4
  - r4 | , AP/HP+1. | passive | 상성: 해변의메이 → 여름의메이 | ∅ | other | modify_stats | ap=+1;hp=+1 | while_on_field | medium | 상성효과; HC/DC/AC 의미 미확정 시 원문 보존
  - r5 | 자신 파괴시, 적 핸드 마법 또는 인첸트 카드 1의 소환 유소울이 2증가한다. | on_destroy | 자신 파괴; 적 핸드 마법/인첸트 1장 | ∅ | enemy_hand_card_one | other | summon_soul_cost=+2 | n_turns:1 | low | 적 핸드의 마법 또는 인첸트 카드 1장; 소환 유소울 비용 변경 전용 operation 없음

### X07479 | 여름의기사 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 마일리지상점이동 / 핫윈드(방어기술) : 자신 파괴시, 적 핸드 마법 또는 인첸트 카드 1의 소환 유소울이 2증가한다. / ☆ 상성효과 : 여름의기사 → 해변의기사 HC+2, HP+1, / 해변의기사 → 여름의기사 AC+1, AP/HP+1. / ☆ 상성카드 : 해변의기사. / ※ 2009년 여름 대박부스터 이벤트 카드.
- 특수기술: 핫윈드
- 현재 줄(검토 대상):
  - r1 | 여름의기사 → 해변의기사 HC+2, | passive | 상성: 여름의기사 → 해변의기사 | ∅ | other | modify_coin | HC=+2 | while_on_field | low | 상성효과; HC/DC/AC 의미 미확정 시 원문 보존; 기간정리1210:R4
  - r2 | , HP+1, | passive | 상성: 여름의기사 → 해변의기사 | ∅ | other | modify_stats | hp=+1 | while_on_field | medium | 상성효과; HC/DC/AC 의미 미확정 시 원문 보존
  - r3 | 해변의기사 → 여름의기사 AC+1, | passive | 상성: 해변의기사 → 여름의기사 | ∅ | other | modify_coin | AC=+1 | while_on_field | low | 상성효과; HC/DC/AC 의미 미확정 시 원문 보존; 기간정리1210:R4
  - r4 | , AP/HP+1. | passive | 상성: 해변의기사 → 여름의기사 | ∅ | other | modify_stats | ap=+1;hp=+1 | while_on_field | medium | 상성효과; HC/DC/AC 의미 미확정 시 원문 보존
  - r5 | 자신 파괴시, 적 핸드 마법 또는 인첸트 카드 1의 소환 유소울이 2증가한다. | on_destroy | 자신 파괴; 적 핸드 마법/인첸트 1장 | ∅ | enemy_hand_card_one | other | summon_soul_cost=+2 | n_turns:1 | low | 적 핸드의 마법 또는 인첸트 카드 1장; 소환 유소울 비용 변경 전용 operation 없음

### X07480 | 여름의유이 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 마일리지상점이동 / 핫윈드(방어기술) : 자신 파괴시, 적 핸드 마법 또는 인첸트 카드 1의 소환 유소울이 2증가한다. / ☆ 상성효과 : 여름의유이 → 해변의유이 HC+2, HP+1, / 해변의유이 → 여름의유이 HC+1, AP/HP+1. / ☆ 상성카드 : 해변의유이. / ※ 2009년 여름 대박부스터 이벤트 카드.
- 특수기술: 핫윈드
- 현재 줄(검토 대상):
  - r1 | 여름의유이 → 해변의유이 HC+2, | passive | 상성: 여름의유이 → 해변의유이 | ∅ | other | modify_coin | HC=+2 | while_on_field | low | 상성효과; HC/DC/AC 의미 미확정 시 원문 보존; 기간정리1210:R4
  - r2 | , HP+1, | passive | 상성: 여름의유이 → 해변의유이 | ∅ | other | modify_stats | hp=+1 | while_on_field | medium | 상성효과; HC/DC/AC 의미 미확정 시 원문 보존
  - r3 | 해변의유이 → 여름의유이 HC+1, | passive | 상성: 해변의유이 → 여름의유이 | ∅ | other | modify_coin | HC=+1 | while_on_field | low | 상성효과; HC/DC/AC 의미 미확정 시 원문 보존; 기간정리1210:R4
  - r4 | , AP/HP+1. | passive | 상성: 해변의유이 → 여름의유이 | ∅ | other | modify_stats | ap=+1;hp=+1 | while_on_field | medium | 상성효과; HC/DC/AC 의미 미확정 시 원문 보존
  - r5 | 자신 파괴시, 적 핸드 마법 또는 인첸트 카드 1의 소환 유소울이 2증가한다. | on_destroy | 자신 파괴; 적 핸드 마법/인첸트 1장 | ∅ | enemy_hand_card_one | other | summon_soul_cost=+2 | n_turns:1 | low | 적 핸드의 마법 또는 인첸트 카드 1장; 소환 유소울 비용 변경 전용 operation 없음

### X07481 | 여름의길단 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 마일리지상점이동 / 핫윈드(방어기술) : 자신 파괴시, 적 핸드 마법 또는 인첸트 카드 1의 소환 유소울이 2증가한다. / ☆ 상성효과 : 여름의길단 → 해변의길단 HC+1, AP/HP+1, 해변의길단 → 여름의길단 HC+1, AP/HP+1. / ☆ 상성카드 : 해변의길단. / ▶ 여름의길단 카드는 09 SUMMER BIG EVENT 를 통해 얻으실 수 있는 이벤트 카드 입니다.
- 특수기술: 핫윈드
- 현재 줄(검토 대상):
  - r1 | 자신 파괴시, 적 핸드 마법 또는 인첸트 카드 1의 소환 유소울이 2증가한다. | on_destroy | ∅ | ∅ | enemy_hand_card_one | other | 소환 유소울=+2 | instant | medium | 소환 유소울 증감에 대응하는 허용 operation 부재; 상성효과는 후속 분리 예정
  - r2 | 여름의길단 → 해변의길단 HC+1 | passive | 상성 카드=해변의길단 | ∅ | self | other | HC+1 | while_on_field | low | AC/DC/HC/C의 의미·적용 대상·계산 방식 미확정; 원문 표기 보존 (사용자 확정 규칙)
  - r3 | 여름의길단 → 해변의길단 HC+1, AP/HP+1 | passive | 상성 카드=해변의길단 | ∅ | self | modify_stats | ap=+1;hp=+1 | while_on_field | medium | 상성효과
  - r4 | 해변의길단 → 여름의길단 HC+1 | passive | 상성 카드=해변의길단 | ∅ | self | other | HC+1 | while_on_field | low | AC/DC/HC/C의 의미·적용 대상·계산 방식 미확정; 원문 표기 보존 (사용자 확정 규칙)
  - r5 | 해변의길단 → 여름의길단 HC+1, AP/HP+1 | passive | 상성 카드=해변의길단 | ∅ | self | modify_stats | ap=+1;hp=+1 | while_on_field | medium | 상성효과

### X07482 | 여름의슈 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 마일리지상점이동 / 핫윈드(방어기술) : 자신 파괴시, 적 핸드 마법 또는 인첸트 카드 1의 소환 유소울이 2증가한다. / ☆ 상성효과 : 여름의슈 → 해변의슈 DC+1, AP/HP+1, / 해변의슈 → 여름의슈 AC+1, AP/HP+1. / ☆ 상성카드 : 해변의슈. / ※ 2009년 여름 대박부스터 이벤트 카드.
- 특수기술: 핫윈드
- 현재 줄(검토 대상):
  - r1 | 자신 파괴시, 적 핸드 마법 또는 인첸트 카드 1의 소환 유소울이 2증가한다. | on_destroy | ∅ | ∅ | enemy_hand_card_one | other | 소환 유소울=+2 | instant | medium | 소환 유소울 증감에 대응하는 허용 operation 부재; 상성효과는 후속 분리 예정
  - r2 | 여름의슈 → 해변의슈 DC+1 | passive | 상성 카드=해변의슈 | ∅ | self | other | DC+1 | while_on_field | low | AC/DC/HC/C의 의미·적용 대상·계산 방식 미확정; 원문 표기 보존 (사용자 확정 규칙)
  - r3 | 여름의슈 → 해변의슈 DC+1, AP/HP+1 | passive | 상성 카드=해변의슈 | ∅ | self | modify_stats | ap=+1;hp=+1 | while_on_field | medium | 상성효과
  - r4 | 해변의슈 → 여름의슈 AC+1 | passive | 상성 카드=해변의슈 | ∅ | self | other | AC+1 | while_on_field | low | AC/DC/HC/C의 의미·적용 대상·계산 방식 미확정; 원문 표기 보존 (사용자 확정 규칙)
  - r5 | 해변의슈 → 여름의슈 AC+1, AP/HP+1 | passive | 상성 카드=해변의슈 | ∅ | self | modify_stats | ap=+1;hp=+1 | while_on_field | medium | 상성효과

### X07483 | 여름의람히르 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 마일리지상점이동 / 핫윈드(방어기술) : 자신 파괴시, 적 핸드 마법 또는 인첸트 카드 1의 소환 유소울이 2증가한다. / ☆ 상성효과 : 여름의람히르 → 해변의람히르 HC+1, AP/HP+1, / 해변의람히르 → 여름의람히르 코인확률+10%, AP/HP+1. / ☆ 상성카드 : 해변의람히르. / ※ 2009년 여름 대박부스터 이벤트 카드.
- 특수기술: 핫윈드
- 현재 줄(검토 대상):
  - r1 | 자신 파괴시, 적 핸드 마법 또는 인첸트 카드 1의 소환 유소울이 2증가한다. | on_destroy | ∅ | ∅ | enemy_hand_card_one | other | 소환 유소울=+2 | instant | medium | 소환 유소울 증감에 대응하는 허용 operation 부재; 상성효과는 후속 분리 예정
  - r2 | 여름의람히르 → 해변의람히르 HC+1 | passive | 상성 카드=해변의람히르 | ∅ | self | other | HC+1 | while_on_field | low | AC/DC/HC/C의 의미·적용 대상·계산 방식 미확정; 원문 표기 보존 (사용자 확정 규칙)
  - r3 | 여름의람히르 → 해변의람히르 HC+1, AP/HP+1 | passive | 상성 카드=해변의람히르 | ∅ | self | modify_stats | ap=+1;hp=+1 | while_on_field | medium | 상성효과
  - r4 | 해변의람히르 → 여름의람히르 코인확률+10% | passive | 상성 카드=해변의람히르 | ∅ | self | modify_coin | coin_rate=+10% | while_on_field | medium | 상성효과
  - r5 | 해변의람히르 → 여름의람히르 코인확률+10%, AP/HP+1 | passive | 상성 카드=해변의람히르 | ∅ | self | modify_stats | ap=+1;hp=+1 | while_on_field | medium | 상성효과

### X07484 | 해변의마왕 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 마일리지상점이동 / 쿨윈드(공격기술) : AP 1이상 공격시, 아군 핸드 마법 또는 인첸트 카드 1의 소환소울이 1 감소한다(무소울부터 감소 최대 2레벨). / ☆ 상성효과 : 해변의마왕 → 여름의마왕 HC-1, AP/HP+1, 여름의마왕 → 해변의마왕 HC-1, AP/HP+1. / ☆ 상성카드 : 여름의마왕. / ▶ 1차 강화 유닛 특징 : 1차 강화 카드는 핸드에서 소각장으로 버릴 경우 사용가능한 무소울 1을 생성합니다. / ※ 2009년 여름 대박부스터 이벤트 카드.
- 특수기술: 쿨윈드
- 현재 줄(검토 대상):
  - r1 | AP 1이상 공격시, 아군 핸드 마법 또는 인첸트 카드 1의 소환소울이 1 감소한다(무소울부터 감소 최대 2레벨). | on_attack | AP ≥ 1 | ∅ | ally_hand_card_one | other | 소환 소울 -1; 무소울 우선; 최대 2레벨 | instant | medium | 소환 비용 감소 operation 후보. 1차 강화 카드 소각 시 무소울 생성 및 상성 부가효과는 후속 분리 예정
  - r2 | 해변의마왕 → 여름의마왕 HC-1 | passive | 상성 카드=여름의마왕 | ∅ | self | other | HC-1 | while_on_field | low | AC/DC/HC/C의 의미·적용 대상·계산 방식 미확정; 원문 표기 보존 (사용자 확정 규칙)
  - r3 | 해변의마왕 → 여름의마왕 HC-1, AP/HP+1 | passive | 상성 카드=여름의마왕 | ∅ | self | modify_stats | ap=+1;hp=+1 | while_on_field | medium | 상성효과
  - r4 | 여름의마왕 → 해변의마왕 HC-1 | passive | 상성 카드=여름의마왕 | ∅ | self | other | HC-1 | while_on_field | low | AC/DC/HC/C의 의미·적용 대상·계산 방식 미확정; 원문 표기 보존 (사용자 확정 규칙)
  - r5 | 여름의마왕 → 해변의마왕 HC-1, AP/HP+1 | passive | 상성 카드=여름의마왕 | ∅ | self | modify_stats | ap=+1;hp=+1 | while_on_field | medium | 상성효과
  - r6 | 1차 강화 카드는 핸드에서 소각장으로 버릴 경우 사용가능한 무소울 1을 생성합니다. | on_discard | 핸드에서 소각장으로 버림 | ∅ | own_player | generate_soul | 무소울=+1 | instant | high | 1차 강화 카드 공통 규칙

### X07485 | 해변의메이 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 마일리지상점이동 / 쿨윈드(공격기술) : AP 1이상 공격시, 아군 핸드 마법 또는 인첸트 카드 1의 소환소울이 1 감소한다(무소울부터 감소 최대 2레벨). / ☆ 상성효과 : 해변의메이 → 여름의메이 DC-1, AP/HP+1, 여름의메이 → 해변의메이 DC-1, AP/HP+1. / ☆ 상성카드 : 여름의메이. / ▶ 1차 강화 유닛 특징 : 1차 강화 카드는 핸드에서 소각장으로 버릴 경우 사용가능한 무소울 1을 생성합니다.
- 특수기술: 쿨윈드
- 현재 줄(검토 대상):
  - r1 | AP 1이상 공격시, 아군 핸드 마법 또는 인첸트 카드 1의 소환소울이 1 감소한다(무소울부터 감소 최대 2레벨). | on_attack | AP ≥ 1 | ∅ | ally_hand_card_one | other | 소환 소울 -1; 무소울 우선; 최대 2레벨 | instant | medium | 소환 비용 감소 operation 후보. 1차 강화 카드 소각 시 무소울 생성 및 상성 부가효과는 후속 분리 예정
  - r2 | 해변의메이 → 여름의메이 DC-1 | passive | 상성 카드=여름의메이 | ∅ | self | other | DC-1 | while_on_field | low | AC/DC/HC/C의 의미·적용 대상·계산 방식 미확정; 원문 표기 보존 (사용자 확정 규칙)
  - r3 | 해변의메이 → 여름의메이 DC-1, AP/HP+1 | passive | 상성 카드=여름의메이 | ∅ | self | modify_stats | ap=+1;hp=+1 | while_on_field | medium | 상성효과
  - r4 | 여름의메이 → 해변의메이 DC-1 | passive | 상성 카드=여름의메이 | ∅ | self | other | DC-1 | while_on_field | low | AC/DC/HC/C의 의미·적용 대상·계산 방식 미확정; 원문 표기 보존 (사용자 확정 규칙)
  - r5 | 여름의메이 → 해변의메이 DC-1, AP/HP+1 | passive | 상성 카드=여름의메이 | ∅ | self | modify_stats | ap=+1;hp=+1 | while_on_field | medium | 상성효과
  - r6 | 1차 강화 카드는 핸드에서 소각장으로 버릴 경우 사용가능한 무소울 1을 생성합니다. | on_discard | 핸드에서 소각장으로 버림 | ∅ | own_player | generate_soul | 무소울=+1 | instant | high | 1차 강화 카드 공통 규칙

### X07486 | 해변의기사 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 마일리지상점이동 / 쿨윈드(공격기술) : AP 1이상 공격시, 아군 핸드 마법 또는 인첸트 카드 1의 소환소울이 1 감소한다(무소울부터 감소 최대 2레벨). / ☆ 상성효과 : 해변의기사 → 여름의기사 AC+1, AP/HP+1, 여름의기사 → 해변의기사 HC+2, HP+1. / ☆ 상성카드 : 여름의기사. / ▶ 1차 강화 유닛 특징 : 1차 강화 카드는 핸드에서 소각장으로 버릴 경우 사용가능한 무소울 1을 생성합니다.
- 특수기술: 쿨윈드
- 현재 줄(검토 대상):
  - r1 | AP 1이상 공격시, 아군 핸드 마법 또는 인첸트 카드 1의 소환소울이 1 감소한다(무소울부터 감소 최대 2레벨). | on_attack | AP ≥ 1 | ∅ | ally_hand_card_one | other | 소환 소울 -1; 무소울 우선; 최대 2레벨 | instant | medium | 소환 비용 감소 operation 후보. 1차 강화 카드 소각 시 무소울 생성 및 상성 부가효과는 후속 분리 예정
  - r2 | 해변의기사 → 여름의기사 AC+1 | passive | 상성 카드=여름의기사 | ∅ | self | other | AC+1 | while_on_field | low | AC/DC/HC/C의 의미·적용 대상·계산 방식 미확정; 원문 표기 보존 (사용자 확정 규칙)
  - r3 | AP/HP+1 | passive | 상성 카드=여름의기사 | ∅ | self | modify_stats | ap=+1;hp=+1 | while_on_field | medium | 상성효과
  - r4 | 여름의기사 → 해변의기사 HC+2 | passive | 상성 카드=여름의기사 | ∅ | self | other | HC+2 | while_on_field | low | AC/DC/HC/C의 의미·적용 대상·계산 방식 미확정; 원문 표기 보존 (사용자 확정 규칙)
  - r5 | HP+1 | passive | 상성 카드=여름의기사 | ∅ | self | modify_stats | hp=+1 | while_on_field | medium | 상성효과
  - r6 | 1차 강화 카드는 핸드에서 소각장으로 버릴 경우 사용가능한 무소울 1을 생성합니다. | on_discard | 핸드에서 소각장으로 버림 | ∅ | own_player | generate_soul | 무소울=+1 | instant | high | 1차 강화 카드 공통 규칙

### X07487 | 해변의유이 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 마일리지상점이동 / 쿨윈드(공격기술) : AP 1이상 공격시, 아군 핸드 마법 또는 인첸트 카드 1의 소환소울이 1 감소한다(무소울부터 감소 최대 2레벨). / ☆ 상성효과 : 해변의유이 → 여름의유이 HC+1, AP/HP+1, 여름의유이 → 해변의유이 HC+2, HP+1. / ☆ 상성카드 : 여름의유이. / ▶ 1차 강화 유닛 특징 : 1차 강화 카드는 핸드에서 소각장으로 버릴 경우 사용가능한 무소울 1을 생성합니다.
- 특수기술: 쿨윈드
- 현재 줄(검토 대상):
  - r1 | AP 1이상 공격시, 아군 핸드 마법 또는 인첸트 카드 1의 소환소울이 1 감소한다(무소울부터 감소 최대 2레벨). | on_attack | AP ≥ 1 | ∅ | ally_hand_card_one | other | 소환 소울 -1; 무소울 우선; 최대 2레벨 | instant | medium | 소환 비용 감소 operation 후보. 1차 강화 카드 소각 시 무소울 생성 및 상성 부가효과는 후속 분리 예정
  - r2 | 해변의유이 → 여름의유이 HC+1 | passive | 상성 카드=여름의유이 | ∅ | self | other | HC+1 | while_on_field | low | AC/DC/HC/C의 의미·적용 대상·계산 방식 미확정; 원문 표기 보존 (사용자 확정 규칙)
  - r3 | AP/HP+1 | passive | 상성 카드=여름의유이 | ∅ | self | modify_stats | ap=+1;hp=+1 | while_on_field | medium | 상성효과
  - r4 | 여름의유이 → 해변의유이 HC+2 | passive | 상성 카드=여름의유이 | ∅ | self | other | HC+2 | while_on_field | low | AC/DC/HC/C의 의미·적용 대상·계산 방식 미확정; 원문 표기 보존 (사용자 확정 규칙)
  - r5 | HP+1 | passive | 상성 카드=여름의유이 | ∅ | self | modify_stats | hp=+1 | while_on_field | medium | 상성효과
  - r6 | 1차 강화 카드는 핸드에서 소각장으로 버릴 경우 사용가능한 무소울 1을 생성합니다. | on_discard | 핸드에서 소각장으로 버림 | ∅ | own_player | generate_soul | 무소울=+1 | instant | high | 1차 강화 카드 공통 규칙

### X07488 | 해변의길단 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 마일리지상점이동 / 쿨윈드(공격기술) : AP 1이상 공격시, 아군 핸드 마법 또는 인첸트 카드 1의 소환소울이 1 감소한다(무소울부터 감소 최대 2레벨). / ☆ 상성효과 : 해변의길단 → 여름의길단 HC+1, AP/HP+1, 여름의길단 → 해변의길단 HC+1, AP/HP+1. / ☆ 상성카드 : 여름의길단. / ▶ 1차 강화 유닛 특징 : 1차 강화 카드는 핸드에서 소각장으로 버릴 경우 사용가능한 무소울 1을 생성합니다.
- 특수기술: 쿨윈드
- 현재 줄(검토 대상):
  - r1 | AP 1이상 공격시, 아군 핸드 마법 또는 인첸트 카드 1의 소환소울이 1 감소한다(무소울부터 감소 최대 2레벨). | on_attack | AP ≥ 1 | ∅ | ally_hand_card_one | other | 소환 소울 -1; 무소울 우선; 최대 2레벨 | instant | medium | 소환 비용 감소 operation 후보. 1차 강화 카드 소각 시 무소울 생성 및 상성 부가효과는 후속 분리 예정
  - r2 | 해변의길단 → 여름의길단 HC+1 | passive | 상성 카드=여름의길단 | ∅ | self | other | HC+1 | while_on_field | low | AC/DC/HC/C의 의미·적용 대상·계산 방식 미확정; 원문 표기 보존 (사용자 확정 규칙)
  - r3 | 해변의길단 → 여름의길단 HC+1, AP/HP+1 | passive | 상성 카드=여름의길단 | ∅ | self | modify_stats | ap=+1;hp=+1 | while_on_field | medium | 상성효과
  - r4 | 여름의길단 → 해변의길단 HC+1 | passive | 상성 카드=여름의길단 | ∅ | self | other | HC+1 | while_on_field | low | AC/DC/HC/C의 의미·적용 대상·계산 방식 미확정; 원문 표기 보존 (사용자 확정 규칙)
  - r5 | 여름의길단 → 해변의길단 HC+1, AP/HP+1 | passive | 상성 카드=여름의길단 | ∅ | self | modify_stats | ap=+1;hp=+1 | while_on_field | medium | 상성효과
  - r6 | 1차 강화 카드는 핸드에서 소각장으로 버릴 경우 사용가능한 무소울 1을 생성합니다. | on_discard | 핸드에서 소각장으로 버림 | ∅ | own_player | generate_soul | 무소울=+1 | instant | high | 1차 강화 카드 공통 규칙

### X07489 | 해변의슈 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 마일리지상점이동 / 쿨윈드(공격기술) : AP 1이상 공격시, 아군 핸드 마법 또는 인첸트 카드 1의 소환소울이 1 감소한다(무소울부터 감소 최대 2레벨). / ☆ 상성효과 : 해변의슈 → 여름의슈 AC+1, AP/HP+1, 여름의슈 → 해변의슈 DC+1, AP/HP+1. / ☆ 상성카드 : 여름의슈. / ▶ 1차 강화 유닛 특징 : 1차 강화 카드는 핸드에서 소각장으로 버릴 경우 사용가능한 무소울 1을 생성합니다.
- 특수기술: 쿨윈드
- 현재 줄(검토 대상):
  - r1 | AP 1이상 공격시, 아군 핸드 마법 또는 인첸트 카드 1의 소환소울이 1 감소한다(무소울부터 감소 최대 2레벨). | on_attack | AP ≥ 1 | ∅ | ally_hand_card_one | other | 소환 소울 -1; 무소울 우선; 최대 2레벨 | instant | medium | 소환 비용 감소 operation 후보. 1차 강화 카드 소각 시 무소울 생성 및 상성 부가효과는 후속 분리 예정
  - r2 | 해변의슈 → 여름의슈 AC+1 | passive | 상성 카드=여름의슈 | ∅ | self | other | AC+1 | while_on_field | low | AC/DC/HC/C의 의미·적용 대상·계산 방식 미확정; 원문 표기 보존 (사용자 확정 규칙)
  - r3 | 해변의슈 → 여름의슈 AC+1, AP/HP+1 | passive | 상성 카드=여름의슈 | ∅ | self | modify_stats | ap=+1;hp=+1 | while_on_field | medium | 상성효과
  - r4 | 여름의슈 → 해변의슈 DC+1 | passive | 상성 카드=여름의슈 | ∅ | self | other | DC+1 | while_on_field | low | AC/DC/HC/C의 의미·적용 대상·계산 방식 미확정; 원문 표기 보존 (사용자 확정 규칙)
  - r5 | 여름의슈 → 해변의슈 DC+1, AP/HP+1 | passive | 상성 카드=여름의슈 | ∅ | self | modify_stats | ap=+1;hp=+1 | while_on_field | medium | 상성효과
  - r6 | 1차 강화 카드는 핸드에서 소각장으로 버릴 경우 사용가능한 무소울 1을 생성합니다. | on_discard | 핸드에서 소각장으로 버림 | ∅ | own_player | generate_soul | 무소울=+1 | instant | high | 1차 강화 카드 공통 규칙

### X07490 | 해변의람히르 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 마일리지상점이동 / 쿨윈드(공격기술) : AP 1이상 공격시, 아군 핸드 마법 또는 인첸트 카드 1의 소환소울이 1 감소한다(무소울부터 감소 최대 2레벨). / ☆ 상성카드 : 여름의람히르. / ☆ 상성효과 : 해변의람히르 → 여름의람히르 코인확률+10%, AP/HP+1, 여름의람히르 → 해변의람히르 HC+1, AP/HP+1. / ▶1차 강화 유닛 특징 : 1차 강화 카드는 핸드에서 소각장으로 버릴 경우 사용가능한 무소울 1을 생성합니다.
- 특수기술: 쿨윈드
- 현재 줄(검토 대상):
  - r1 | AP 1이상 공격시, 아군 핸드 마법 또는 인첸트 카드 1의 소환소울이 1 감소한다(무소울부터 감소 최대 2레벨). | on_attack | AP ≥ 1 | ∅ | ally_hand_card_one | other | 소환 소울 -1; 무소울 우선; 최대 2레벨 | instant | medium | 소환 비용 감소 operation 후보. 1차 강화 카드 소각 시 무소울 생성 및 상성 부가효과는 후속 분리 예정
  - r2 | 해변의람히르 → 여름의람히르 코인확률+10% | passive | 상성 카드=여름의람히르 | ∅ | self | modify_coin | coin_rate=+10% | while_on_field | medium | 상성효과
  - r3 | 해변의람히르 → 여름의람히르 코인확률+10%, AP/HP+1 | passive | 상성 카드=여름의람히르 | ∅ | self | modify_stats | ap=+1;hp=+1 | while_on_field | medium | 상성효과
  - r4 | 여름의람히르 → 해변의람히르 HC+1 | passive | 상성 카드=여름의람히르 | ∅ | self | other | HC+1 | while_on_field | low | AC/DC/HC/C의 의미·적용 대상·계산 방식 미확정; 원문 표기 보존 (사용자 확정 규칙)
  - r5 | 여름의람히르 → 해변의람히르 HC+1, AP/HP+1 | passive | 상성 카드=여름의람히르 | ∅ | self | modify_stats | ap=+1;hp=+1 | while_on_field | medium | 상성효과
  - r6 | 1차 강화 카드는 핸드에서 소각장으로 버릴 경우 사용가능한 무소울 1을 생성합니다. | on_discard | 핸드에서 소각장으로 버림 | ∅ | own_player | generate_soul | 무소울=+1 | instant | high | 1차 강화 카드 공통 규칙

### X07493 | 놀커맨더 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 기선제압 / 적군이 아군보다 이하 레벨일 경우 데미지를 1 덜 받는다. / 2차 강화 유닛 특징 / 2차 강화 카드가 필드에 있으면 다음턴 부터 일반지형과 같이 무소울1 유소울1을 생성합니다.(지형과 같은 기능)
- 특수기술: 기선제압
- 현재 줄(검토 대상):
  - r1 | 적군이 아군보다 이하 레벨일 경우 데미지를 1 덜 받는다. | passive | 적군 레벨 ≤ 아군 레벨 | ∅ | self | reduce_damage_taken | damage=-1 | while_on_field | medium | ∅
  - r2 | 2차 강화 카드가 필드에 있으면 다음턴 부터 일반지형과 같이 무소울1 유소울1을 생성합니다. | turn_start | ∅ | ∅ | own_player | generate_soul | 무소울=+1;유소울=+1 | while_on_field | medium | 2차 강화 카드의 필드 효과

### X07495 | 소울테이머 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 소울테이밍(공격기술): 적 1파괴시, 아군 핸드 유닛 1의 무소울에 따라 해당 핸드 유닛에게 강화능력 영구 부여(기존 능력이 제거되고 강화능력이 부여됩니다.) / 핸드 유닛 무소울 / 1개 : 1차강화 / 2개 : 2차강화 / 3개 : 3차강화 / 4개 : 4차강화 / 5이상 : 5차강화
- 특수기술: 소울테이밍
- 현재 줄(검토 대상):
  - r1 | 1개 : 1차강화 | on_kill | 아군 핸드 유닛 무소울=1 | ∅ | ally_hand_unit_one | replace_skill | skill=1차강화 | permanent | medium | 기존 능력을 제거하고 해당 강화능력으로 교체
  - r2 | 2개 : 2차강화 | on_kill | 아군 핸드 유닛 무소울=2 | ∅ | ally_hand_unit_one | replace_skill | skill=2차강화 | permanent | medium | 기존 능력을 제거하고 해당 강화능력으로 교체
  - r3 | 3개 : 3차강화 | on_kill | 아군 핸드 유닛 무소울=3 | ∅ | ally_hand_unit_one | replace_skill | skill=3차강화 | permanent | medium | 기존 능력을 제거하고 해당 강화능력으로 교체
  - r4 | 4개 : 4차강화 | on_kill | 아군 핸드 유닛 무소울=4 | ∅ | ally_hand_unit_one | replace_skill | skill=4차강화 | permanent | medium | 기존 능력을 제거하고 해당 강화능력으로 교체
  - r5 | 5이상 : 5차강화 | on_kill | 아군 핸드 유닛 무소울 ≥ 5 | ∅ | ally_hand_unit_one | replace_skill | skill=5차강화 | permanent | medium | 기존 능력을 제거하고 해당 강화능력으로 교체

### X07504 | 에린 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 화염공격 : AP1 이상으로 공격시 상대는 DP-1, HP-1(DP에 막힐 시 무효). / ▶ 해당 유닛은 소환 시, 포비든소울 상태가 무한턴 부여되어 소환됩니다. / ★ 포비든소울 상태 : 아군 생성 유소울이 상태 부여된 유닛과 동일 속성 유소울만 생성하지 않을 경우, 상태 부여된 유닛의 능력을 제거한다. / ☆ 상성카드 : 블러드위치, 스렌, 석류석목걸이, 꽃신. / ☆ 상성효과 : / 블러드위치 → 에린 : AP+1, HP+2, DC-1, / 에린 → 블러드위치 : DP/HP+1 AC+1, / 스렌 → 에린 : AP/HP+2, AC+1, / 석류석목걸이 장착시 : AP/HP+2, / 꽃신 장착시 : AP+1, HP+2, DC-1. / 2차 강화 유닛 특징 / 2차 강화 카드가 필드에 있으면 다음턴 부터 일반지형과 같이 무소울1 유소울1을 생성합니다.(지형과 같은 기능)
- 특수기술: 화염공격
- 현재 줄(검토 대상):
  - r1 | AP1 이상으로 공격시 상대는 DP-1, HP-1(DP에 막힐 시 무효). | on_attack | AP ≥ 1; DP에 막히지 않음 | ∅ | opponent | modify_stats | dp=-1;hp=-1 | n_turns:1 | medium | DP에 막히면 효과 무효
  - r2 | 해당 유닛은 소환 시, 포비든소울 상태가 무한턴 부여되어 소환됩니다. | on_summon | ∅ | ∅ | self | apply_status | status=포비든소울 | persistent | high | ∅
  - r3 | 아군 생성 유소울이 상태 부여된 유닛과 동일 속성 유소울만 생성하지 않을 경우, 상태 부여된 유닛의 능력을 제거한다. | on_soul_cost | 생성 유소울이 상태 유닛과 동일 속성이 아닌 경우 | ∅ | self | remove_ability | all | while_on_field | medium | ∅
  - r4 | 2차 강화 카드가 필드에 있으면 다음턴 부터 일반지형과 같이 무소울1 유소울1을 생성합니다.(지형과 같은 기능) | turn_start | 2차 강화 카드가 필드에 있음 | ∅ | own_player | generate_soul | 무소울 +1; 유소울 +1 | while_on_field | medium | ∅
  - r5 | 블러드위치 → 에린 : AP+1, HP+2 | passive | 상성 카드=블러드위치 | ∅ | self | modify_stats | ap=+1;hp=+2 | while_on_field | medium | 상성 부가 수치
  - r6 | 블러드위치 → 에린 : AP+1, HP+2, DC-1 | passive | 상성 카드=블러드위치 | ∅ | self | other | DC-1 | while_on_field | low | AC/DC/HC/C의 의미·적용 대상·계산 방식 미확정; 원문 표기 보존 (사용자 확정 규칙)
  - r7 | 에린 → 블러드위치 : DP/HP+1 | passive | 상성 카드=블러드위치 | ∅ | self | modify_stats | dp=+1;hp=+1 | while_on_field | medium | 상성 부가 수치
  - r8 | 에린 → 블러드위치 : DP/HP+1 AC+1 | passive | 상성 카드=블러드위치 | ∅ | self | other | AC+1 | while_on_field | low | AC/DC/HC/C의 의미·적용 대상·계산 방식 미확정; 원문 표기 보존 (사용자 확정 규칙)
  - r9 | 스렌 → 에린 : AP/HP+2 | passive | 상성 카드=스렌 | ∅ | self | modify_stats | ap=+2;hp=+2 | while_on_field | medium | 상성 부가 수치
  - r10 | 스렌 → 에린 : AP/HP+2, AC+1 | passive | 상성 카드=스렌 | ∅ | self | other | AC+1 | while_on_field | low | AC/DC/HC/C의 의미·적용 대상·계산 방식 미확정; 원문 표기 보존 (사용자 확정 규칙)
  - r11 | 석류석목걸이 장착시 : AP/HP+2 | passive | 아이템=석류석목걸이 | ∅ | equipped_unit | modify_stats | ap=+2;hp=+2 | while_equipped | medium | 상성 부가 수치
  - r12 | 꽃신 장착시 : AP+1, HP+2 | passive | 아이템=꽃신 | ∅ | equipped_unit | modify_stats | ap=+1;hp=+2 | while_equipped | medium | 상성 부가 수치
  - r13 | 꽃신 장착시 : AP+1, HP+2, DC-1 | passive | 아이템=꽃신 | ∅ | equipped_unit | other | DC-1 | while_equipped | low | AC/DC/HC/C의 의미·적용 대상·계산 방식 미확정; 원문 표기 보존 (사용자 확정 규칙)
