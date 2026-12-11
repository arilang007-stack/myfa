# REVIEW_062 — 효과 59개 재검수 (X03096 ~ X03384, 종류: 마법)

이 작업은 **이미 만들어진 효과 표를 원문과 다시 대조해 틀린 곳을 찾는 일**이다. 새로 분류하는 일이 아니다. 이전 맥락은 없다고 생각하고 아래 순서를 **번호대로** 따른다.

## 순서
1. **`data/effects/review/REVIEW_RULES.md`를 끝까지 읽는다.** 판정 기준·오류 유형·출력 형식이 거기 있다. (읽지 않고 시작하면 결과를 쓸 수 없다.)
2. **`data/effects/orders/LITE_RULES.md`를 끝까지 읽는다.** 허용 값(trigger/target/operation/duration)과 확정 규칙이 거기 있다.
3. 이 파일 아래의 ID 블록을 **위에서부터 하나씩** 읽는다. 블록마다 REVIEW_RULES 3장의 순서(원문 조각 나누기 → 조각마다 대응 줄 찾기 → 줄 점검 → 판정)를 **실제로 수행**한다. 코드·키워드 검색으로 자동 판정하지 않는다.
4. ID마다 판정 한 줄을 `data/effects/review/results/REVIEW_062_verdict.csv`에 쓴다 (OK / FIX / ASK).
5. FIX인 ID는 **그 ID의 줄 전체를 고친 버전**으로 `data/effects/review/results/REVIEW_062_fixrows.csv`에 쓴다 (12열 표준 형식, REVIEW_RULES 6장).
6. 제출 전에 REVIEW_RULES 8장의 자체 점검을 한다.
7. `data/effects/PROGRESS.md` 맨 아래에 한 줄 추가하고, 작업 브랜치 `chatgpt-workspace`에만 저장한다(`main`은 읽기 전용). 그다음 **멈추고** 보고한다. 다음 주문서는 사용자가 지시할 때만 시작한다.

- 결과 파일 1: `data/effects/review/results/REVIEW_062_verdict.csv`
- 결과 파일 2: `data/effects/review/results/REVIEW_062_fixrows.csv` (FIX가 하나도 없으면 헤더만 있는 파일)
- 보고 형식(한 줄): `REVIEW_062 완료. ID 59/59, OK a / FIX b / ASK c, 불확실: X0….`
- 이 파일에 있는 ID만 다룬다. 다른 ID·다른 파일의 내용을 가져와 섞지 않는다.

## 줄 표기법
현재 줄은 `r번호 | source_span | trigger | condition | cost | target | operation | value | duration | confidence | note` 순서다. `∅`는 빈칸이다. 원문의 `/`는 카드 위 줄바꿈 자리이므로 문장을 이어서 읽는다.

---

### X03096 | 시체부패 | 마법 | 카드 1장
- 효과문: 아군 필드 유닛1 소멸 후, / 소멸된 유닛 HP절반(올림) / 자이언트스웜 소환 / 아군 / 핸드 필드 유닛이 모두 버 / 그종족 유닛이면 중급생명 / 회복상태 3턴부여 소환.
- 능력_규칙설명: ★ 자이언트스웜 : ●○, 일반공격, 야수, 4+C4 / 0 / 2. / ★ 중급생명회복상태 : HP +2. / ▶ 행동불능된 카드 앞에 소환 마법이 있는 경우 소환되는 유닛도 행동불능 (FAQ참조). / ▶ 소멸 : 해당 카드 소각장 이동.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 아군 필드 유닛1 소멸 후 | activated | ∅ | ∅ | ally_field_unit_1 | destroy | count=1 | instant | high | 소멸은 해당 카드 소각장 이동
  - r2 | 소멸된 유닛 HP절반(올림) / 자이언트스웜 소환 | activated | 앞 행에서 소멸한 유닛 HP 절반(올림) | ∅ | ally_empty_slot | create_card | card=자이언트스웜;count=1;hp=ceil(소멸 유닛 HP/2);position=next_location | instant | medium | 소환 유닛 HP를 산출값으로 설정하는 것으로 해석
  - r3 | 중급생명 / 회복상태 3턴부여 소환 | activated | 아군 핸드·필드 유닛이 모두 버그 종족 | ∅ | other | apply_status | status=중급생명회복;target=소환된 자이언트스웜 | n_turns:3 | medium | 상태 부여 대상은 앞서 소환된 자이언트스웜; 전용 target enum 없음

### X03100 | 일대일대결 | 마법 | 카드 1장
- 효과문: 적군이 아군보다 많으면, / 아군보다 많은 적군 유닛 / 은 행동불능.(아군 1필요)
- 능력_규칙설명: ▶ 아군 필드 유닛이 없을 경우 발동 안함.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 아군보다 많은 적군 유닛 / 은 행동불능 | activated | 적군 필드 유닛 수 > 아군 필드 유닛 수; 아군 필드 유닛 1 이상 | ∅ | all_enemies | apply_status | status=행동불능;count=적군 유닛 수-아군 필드 유닛 수 | instant | medium | 적군 필드 앞쪽부터 초과 수만큼 대상

### X03108 | 용맹 | 마법 | 카드 1장
- 효과문: 아군 유닛의 AP와 LV이 / 아군 필드 빈공간 수만큼 / 증가한다.
- 능력_규칙설명: ▶ 자신의 속성(테두리로 판단) 유소울로 레벨 증가.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 아군 유닛의 AP와 LV이 | activated | ∅ | ∅ | all_allies | modify_stats | AP=빈공간수;LV=빈공간수 | n_turns:1 | medium | 복합: AP와 레벨을 아군 유닛 전체에 각각 적용

### X03131 | 승천 | 마법 | 카드 1장
- 효과문: 적 필드 유닛 전체 아군 핸 / 드 카드 수만큼 AP 감소 후 / 아군필드 유닛 전체 소울회 / 수 기술 부여. + 아군 필드 / 골드드래곤 존재시, 적1,2 / 해당 수치로 HP 추가 감소.
- 능력_규칙설명: ▶ EP4 스페셜 골드드래곤과 챕터스페셜 골드드래곤[N]이 연계가 되는 카드입니다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 적 필드 유닛 전체 아군 핸 / 드 카드 수만큼 AP 감소 | activated | ∅ | ∅ | all_enemies | modify_stats | ap=-(아군 핸드 카드 수) | n_turns:1 | high | 기간정리1210:R2/Q3
  - r2 | 아군필드 유닛 전체 소울회 / 수 기술 부여. | activated | ∅ | ∅ | all_allies | grant_skill | skill=소울회수 | n_turns:1 | high | 기간정리1210:R3
  - r3 | 적1, | activated | 아군 필드 골드드래곤 존재 | ∅ | enemy_field_unit_1 | deal_damage | hp=아군 핸드 카드 수 | instant | medium | 아군 필드 골드드래곤 존재 시 적군 유닛 1에게 추가 HP 데미지
  - r4 | 2해당 수치로 HP 추가 감소. | activated | 아군 필드 골드드래곤 존재 | ∅ | enemy_field_unit_2 | deal_damage | hp=아군 핸드 카드 수 | instant | medium | 적군 유닛 2에게도 같은 HP 데미지

### X03137 | 마나플레어 | 마법 | 카드 1장
- 효과문: 아군 유닛 전체 유지비수 / 만큼 적군 유닛1의 HP를 / 감소시킨다.
- 능력_규칙설명: ▶ 유지비 : ○으로 표시, 소울코스트마다 유지비만큼 무소울 지불, 남은 소울 부족시 대신 덱/라이프 소모.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 적군 유닛1의 HP를 감소시킨다. | activated | ∅ | ∅ | enemy_field_unit_1 | deal_damage | hp=아군 유닛 전체 유지비 합 | instant | medium | 유지비는 각 유닛의 소울코스트마다 지불하는 무소울 수

### X03138 | 화룡의분노 | 마법 | 카드 1장
- 효과문: 아군 백필드 지형1 파괴 후 / 적 필드 유닛1 파괴 / 아군 / 핸드 필드에 레드드래곤 있 / 거나 아군 필드 6레벨이상 / 드래곤 존재시 적 파괴를 / 1,2로 증가. By - ysj2138 / ◇디스인첸트 카드.
- 능력_규칙설명: ▶ 디스인첸트 카드 : 디스인첸트 카드가 필드에 존재 시, 인첸트 발동 페이즈에 해당 디스인첸트 카드 수만큼 아군적군 필드 각각의 첫번째 인첸트부터 순서대로 인첸트 카드가 파괴됩니다. / ex) 디스인첸트 카드 1장당, 아군 필드 1장, 적군 필드 1장의 인첸트 파괴. / ▶ 파괴 : 해당 카드 소각장 이동, 유닛은 HP=0 처리이므로 ▲*HP는 파괴 안됨.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 아군 백필드 지형1 파괴 후 | activated | ∅ | ∅ | ally_backfield_terrain | destroy | count=1 | instant | high | ∅
  - r2 | 적 필드 유닛1 파괴 | activated | 아군 핸드/필드에 레드드래곤 존재 또는 아군 필드 6레벨 이상 드래곤 존재 시 | ∅ | enemy_field_unit_1 | destroy | count=1 | instant | medium | 조건 충족 시 적 유닛 1,2 파괴; 미충족 시 1만 파괴
  - r3 | 적 파괴를1,2로 증가. | activated | 아군 핸드/필드에 레드드래곤 존재 또는 아군 필드 6레벨 이상 드래곤 존재 시 | ∅ | enemy_field_unit_2 | destroy | count=1 | instant | medium | 조건 충족 시 두 번째 적 유닛도 파괴

### X03142 | 프로즌노바 | 마법 | 카드 1장
- 효과문: 적 필드 유닛 전체 자신의 / 유지비+1만큼 각각 공체가 / 감소한다. / ◇디스인첸트 카드.
- 능력_규칙설명: ▶ 디스인첸트 카드 : 디스인첸트 카드가 필드에 존재 시, 인첸트 발동 페이즈에 해당 디스인첸트 카드 수만큼 아군적군 필드 각각의 첫번째 인첸트부터 순서대로 인첸트 카드가 파괴됩니다. / ex) 디스인첸트 카드 1장당, 아군 필드 1장, 적군 필드 1장의 인첸트 파괴. / ▶ 유지비 : ○으로 표시, 소울코스트마다 유지비만큼 무소울 지불, 남은 소울 부족시 대신 덱/라이프 소모.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 적 필드 유닛 전체 자신의 / 유지비+1만큼 각각 공체가 / 감소한다. | activated | ∅ | ∅ | all_enemies | modify_stats | ap=-(자신의 유지비+1);hp=-(자신의 유지비+1) | n_turns:1 | medium | 자신의 유지비를 각 적 유닛에 동일 적용하는 것으로 해석; 기간정리1210:R2/Q3

### X03144 | 가시덤불 | 마법 | 카드 1장
- 효과문: 적군 장비, 마법유닛은 / HP-2, 야수 유닛은 HP-3 / 이 된다.
- 능력_규칙설명: ▶ 만능 능력 유닛에게는 효과 없음.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 적군 장비, 마법유닛은 / HP-2 | activated | 장비능력 또는 마법능력; 만능 능력 제외 | ∅ | all_enemies | modify_stats | hp=-2 | n_turns:1 | high | 기간정리1210:R2/Q3
  - r2 | 야수 유닛은 HP-3 / 이 된다. | activated | 야수능력; 만능 능력 제외 | ∅ | all_enemies | modify_stats | hp=-3 | n_turns:1 | medium | HP-3은 수치 감소로 해석; 기간정리1210:R2/Q3

### X03146 | 웜의분노 | 마법 | 카드 1장
- 효과문: 아군 백필드 숲속성 지형을 / 1장 파괴한 후, 중급생명회 / 복 상태가 2턴간 부여된 주 / 니어웜 1을 아군 다음 위치 / 에 소환. / 아군 핸드 필드 / 포레스트웜 존재시, 상급생 / 명회복 상태 부여로 변경.
- 능력_규칙설명: ★ 주니어웜 : ●●●●○○, 재생능력, 야수, 5+2C1 / 1 / 5+2C1. / ★ 상급생명회복상태 : HP+4, HC+1. / ★ 중급생명회복상태 : HP +2. / ▶ EP1 포레스트웜과 랭크스페셜 포레스트웜 랭크카드가 연계가 되는 카드입니다. / ▶ 행동불능된 카드 앞에 소환 마법이 있는 경우 소환되는 유닛도 행동불능 (FAQ참조).
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 아군 백필드 숲속성 지형을 / 1장 파괴한 후 | activated | ∅ | ∅ | ally_backfield_terrain | destroy | count=1;attribute=숲 | instant | high | ∅
  - r2 | 중급생명회 / 복 상태가 2턴간 부여된 주 / 니어웜 1을 아군 다음 위치 / 에 소환. | activated | 앞 행에서 지형 파괴 후; 포레스트웜이 아군 핸드/필드에 있으면 상급생명회복으로 변경 | ∅ | ally_empty_slot | create_card | card=주니어웜;count=1;position=next_location | instant | medium | 소환 후 중급생명회복 2턴 부여; 포레스트웜 존재 시 상급생명회복으로 대체
  - r3 | 중급생명회 / 복 상태가 2턴간 부여된 | activated | 포레스트웜이 아군 핸드/필드에 없음 | ∅ | ally_field_unit_1 | apply_status | status=중급생명회복 | n_turns:2 | medium | 소환된 주니어웜 대상
  - r4 | 상급생 / 명회복 상태 부여로 변경. | activated | 포레스트웜이 아군 핸드/필드에 존재 | ∅ | ally_field_unit_1 | apply_status | status=상급생명회복 | n_turns:1 | medium | 상급생명회복 상태로 변경; 원문에 지속 턴 수 미기재; 기간정리1210:R2/Q3

### X03148 | 연합공격 | 마법 | 카드 1장
- 효과문: 필드 아군 유닛수로 적 필 / 드 유닛 DP를 깎고, 아군 / 핸드 유닛수로 적 핸드 유 / 닛 DP를 깎는다.
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 필드 아군 유닛수로 적 필 / 드 유닛 DP를 깎고 | activated | ∅ | ∅ | all_enemies | modify_stats | dp=-(아군 필드 유닛 수) | n_turns:1 | high | 기간정리1210:R2/Q3
  - r2 | 아군 / 핸드 유닛수로 적 핸드 유 / 닛 DP를 깎는다. | activated | ∅ | ∅ | other | modify_stats | dp=-(아군 핸드 유닛 수);target=적 핸드 유닛 전체 | n_turns:1 | medium | 적 핸드 전체 대상이지만 전용 target enum 없음; 기간정리1210:R2/Q3

### X03154 | 대지정령소환 | 마법 | 카드 1장
- 효과문: 6~10번째 지형수만큼 어스 / 엘레멘탈 다음 소환, 소환 / 수만큼 다음턴 대지솔 감소
- 능력_규칙설명: ★ 어스엘레멘탈 : ●○○○, 일반공격, 마법, 5+C4 / 4-C4 / 5-C4. / ▶ 행동불능된 카드 앞에 소환 마법이 있는 경우 소환되는 유닛도 행동불능 (FAQ참조). / ▶ 대지소울 : 대지유소울 + 대지무소울.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 6~10번째 지형수만큼 어스엘레멘탈 다음 소환 | activated | 6~10번째 지형 수 | ∅ | ally_empty_slot | create_card | card=어스엘레멘탈;count=6~10번째 지형 수;position=next_location | instant | high | 다음 위치 소환; 행동불능 상태 상속
  - r2 | 소환수만큼 다음턴 대지솔 감소 | turn_start | 앞 행에서 소환한 수 | ∅ | own_player | remove_soul | type=대지소울;count=앞 행에서 소환한 수;when=next_turn | instant | medium | 대지소울의 정확한 유소울/무소울 차감 순서는 미확정

### X03164 | 파이어볼소환 | 마법 | 카드 1장
- 효과문: 아군 마법능력 유닛 수만큼 / 맨 뒤에 파이어볼 카드소환
- 능력_규칙설명: ★ 파이어볼 : 적군 필드 유닛 1,2,3 HP 2 데미지.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 아군 마법능력 유닛 수만큼 / 맨 뒤에 파이어볼 카드소환 | activated | ∅ | ∅ | other | create_card | card=파이어볼;count=아군 마법능력 유닛 수 | instant | high | 맨 뒤 소환
  - r2 | 적군 필드 유닛 1,2,3 HP 2 데미지 | on_summon | ∅ | ∅ | all_enemies | deal_damage | hp=2;slots=1,2,3 | instant | medium | 파이어볼 특수기술

### X03167 | 슬라임빙의 | 마법 | 카드 1장
- 효과문: 아군 필드 에피소드 슬라임 / 존재시 적 필드 유닛 전체의 / 코인을 ×C2/×C2/×C2 로 / 변경한다.
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 아군 필드 에피소드 슬라임 / 존재시 적 필드 유닛 전체의 / 코인을 ×C2/×C2/×C2 로 / 변경한다 | activated | 아군 필드 에피소드 슬라임 존재 | ∅ | all_enemies | modify_coin | coin=×C2/×C2/×C2 | n_turns:1 | medium | 기간정리1210:R2/Q3

### X03169 | 치명독분사 | 마법 | 카드 1장
- 효과문: 아군 치명기술 보유 유닛수 / 만큼의 적군은 =1/0/=1.
- 능력_규칙설명: ★ 치명공격 : AP1 이상으로 공격시 상대의 HP=1.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 아군 치명기술 보유 유닛수 / 만큼의 적군은 =1/0/=1 | activated | ∅ | ∅ | all_enemies | set_stats | ap=1;dp=0;hp=1;count=아군 치명기술 보유 유닛 수 | n_turns:1 | low | 대상 선정·대상 수 기준 불명확; 기간정리1210:R2/Q3
  - r2 | AP1 이상으로 공격시 상대의 HP=1 | passive | AP ≥ 1; 공격시 | ∅ | opponent | set_stats | hp=1 | this_attack | high | 치명공격 설명

### X03175 | 어스프레스 | 마법 | 카드 1장
- 효과문: 남은 대지소울 이하 레벨인 / 적군의 공/방/체 ▼부여
- 능력_규칙설명: ▶ 대지소울1 : 대지유소울1 + 무소울1 (유소울과 무소울 모두 필요). / ▶ 공방체에 ▼기호 부여시 해당수치 초과상승 불가, 하락만 가능.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 남은 대지소울 이하 레벨인 / 적군의 공/방/체 ▼부여 | activated | 적군 레벨 ≤ 남은 대지소울 | ∅ | all_enemies | flip_symbol | symbol=▼;stats=AP/DP/HP | n_turns:1 | medium | ▼ 기호 부여; 전용 operation 없음; 기간정리1210:R2/Q3

### X03176 | 시간의모래 | 마법 | 카드 1장
- 효과문: 마법 발동 턴수가 다음턴의 / 대지소울이 된다
- 능력_규칙설명: ▶ 마법 발동 이후, 다음 턴 소울코스트 시 대지소울(유소울+무소울)만 생성.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 마법 발동 턴수가 다음턴의 / 대지소울이 된다 | activated | ∅ | ∅ | own_player | generate_soul | earth_soul=마법 발동 턴수;when=다음 턴 | instant | medium | 다음 턴 소울코스트 시 생성

### X03178 | 라이팅실드 | 마법 | 카드 1장
- 효과문: 아군유닛1 코인수 만큼 / 아군유닛1 ▼DP 이 된다.
- 능력_규칙설명: ▶ 공방체에 ▼기호 부여시 해당수치 초과상승 불가, 하락만 가능.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 아군유닛1 코인수 만큼 / 아군유닛1 ▼DP 이 된다 | activated | ∅ | ∅ | ally_field_unit_1 | flip_symbol | DP_symbol=▼;value=아군 유닛1 코인 수 | n_turns:1 | medium | ▼DP 부여; 기간정리1210:R2/Q3

### X03179 | 홀리크로스 | 마법 | 카드 1장
- 효과문: 아군초기덱수 - 현재 덱 수 / 만큼 적군 장비/마법/만능 / 능력 유닛 공/방을 단계별 / 로 감소시킨다.
- 능력_규칙설명: ▶ 야수 능력 유닛은 적용 안됨.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 아군초기덱수 - 현재 덱 수 / 만큼 적군 장비/마법/만능 / 능력 유닛 공/방을 단계별 / 로 감소시킨다 | activated | ∅ | ∅ | all_enemies | modify_stats | amount=아군 초기 덱 수-현재 덱 수;stats=AP/DP;abilities=장비/마법/만능 | instant | low | 단계별 감소 산식 불명; 야수 제외

### X03180 | 천공의검공격 | 마법 | 카드 1장
- 효과문: 아군 마법능력 유닛에게 / "글래스소드"를 장착, 그수 / 만큼 다음턴 무소울 감소
- 능력_규칙설명: ★ 글래스소드 : 방어무시, +4 / *0 / 0.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 아군 마법능력 유닛에게 / "글래스소드"를 장착 | activated | ∅ | ∅ | all_allies | equip_rule | item=글래스소드;target=마법능력 유닛 | while_equipped | high | ∅
  - r2 | 그수 / 만큼 다음턴 무소울 감소 | turn_start | ∅ | ∅ | own_player | generate_soul | neutral_soul=-(장착된 글래스소드 수) | instant | medium | ∅
  - r3 | 방어무시 | passive | 공격시 | ∅ | equipped_unit | grant_skill | skill=방어무시 | while_equipped | high | 글래스소드 특수기술

### X03182 | 웨어울프습격 | 마법 | 카드 1장
- 효과문: 아군 필드 야수 제외 유닛 / x2만큼 아군 소각장 카드 / 삭제 후 해당 유닛 광분공 / 격 기술의 웨어울프 교체. / + 아군 필드 라오, 라오스 / 크 존재시 교체 유닛 수만 / 큼 아군핸드 웨어울프생성
- 능력_규칙설명: ★ 웨어울프 : ●●○, 광분공격, 야수, *5 / 0-C1 / 4. / ▶ 소각장 조건을 충족시키는 만큼만 웨어울프로 교체. / ※ 소각장 2장 삭제 후 교체 유닛이 다시 소각장으로 들어가기때문에 교체된 수만큼 소각장이 다시 증가합니다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 아군 필드 야수 제외 유닛 / x2만큼 아군 소각장 카드 / 삭제 | activated | ∅ | ∅ | ally_discard_pile | destroy | count=아군 필드 비야수 유닛 수×2;장 카드 삭제 | instant | medium | 소각장 카드 제거는 destroy로 분류
  - r2 | 해당 유닛 광분공 / 격 기술의 웨어울프 교체 | activated | 소각장 삭제 조건 충족 | ∅ | all_allies | transform_card | card=웨어울프;skill=광분공격;target=야수 제외 유닛 | instant | medium | 교체 가능한 수만큼; 기간정리1210:R1
  - r3 | 아군 필드 라오, 라오스 / 크 존재시 교체 유닛 수만 / 큼 아군핸드 웨어울프생성 | activated | 아군 필드 라오 또는 라오스크 존재 | ∅ | ally_hand_all | create_card | card=웨어울프;count=교체 유닛 수 | instant | high | ∅

### X03186 | 레드매직번 | 마법 | 카드 1장
- 효과문: 적군 마법 카드1의 레벨 / 만큼 적 전체 HP 감소시키 / 고 "파이어볼"로 교체
- 능력_규칙설명: ★ 파이어볼 : 적 필드 유닛 1,2,3 HP 2 데미지.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 적군 마법 카드1의 레벨 / 만큼 적 전체 HP 감소시키 / 고 | activated | ∅ | ∅ | all_enemies | deal_damage | hp=적군 마법 카드1 레벨 | instant | high | ∅
  - r2 | 파이어볼"로 교체 | activated | ∅ | ∅ | enemy_field_unit_1 | transform_card | card=파이어볼 | instant | high | 대상은 적군 마법 카드 1; 기간정리1210:R1
  - r3 | 적 필드 유닛 1,2,3 HP 2 데미지 | on_summon | ∅ | ∅ | all_enemies | deal_damage | hp=2;slots=1,2,3 | instant | medium | 파이어볼 특수기술

### X03189 | 반복되는형상 | 마법 | 카드 1장
- 효과문: 아군 핸드 카드 수이하 레 / 벨의 아군 필드 유닛은 레 / 벨만큼 AP 증가 후 행동가 / 능이 되고, 그 외 아군 유 / 닛은 행동불능이 된다.
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 레벨만큼 AP 증가 후 행동가능이 되고 | activated | 아군 필드 유닛 중 레벨 ≤ 아군 핸드 카드 수 | ∅ | all_allies | modify_stats | ap=+자신의 레벨 | n_turns:1 | high | 재작업1210(Opus)
  - r2 | 레벨만큼 AP 증가 후 행동가능이 되고 | activated | 아군 필드 유닛 중 레벨 ≤ 아군 핸드 카드 수 | ∅ | all_allies | remove_status | status=행동불능(행동가능으로) | instant | medium | 재작업1210(Opus)
  - r3 | 그 외 아군 유닛은 행동불능이 된다 | activated | 레벨 > 아군 핸드 카드 수인 아군 유닛 | ∅ | all_allies | apply_status | status=행동불능 | n_turns:1 | high | 재작업1210(Opus)

### X03190 | 최후의발악 | 마법 | 카드 1장
- 효과문: 아군 필드 야수1 공체 합만 / 큼 적1부터 방체 단계별 데 / 미지 후 해당 야수 소멸. / ※ 발동시 아군 야수1이 숲 / 속성 비스트, 애니멀 종족 / 이면 해당유닛 레벨만큼 데 / 미지증가. By-nang10000
- 능력_규칙설명: ▶ 소멸 : 해당 카드 소각장 이동.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 아군 필드 야수1 공체 합만 / 큼 적1부터 방체 단계별 데 / 미지 | activated | ∅ | ∅ | all_enemies | deal_damage | amount=야수1 AP+HP;type=방체 단계별 | instant | medium | ∅
  - r2 | 해당 야수 소멸 | activated | ∅ | ∅ | ally_field_unit_1 | destroy | ∅ | instant | high | 대상은 효과에 사용된 아군 야수1

### X03204 | 스켈톤포스 | 마법 | 카드 1장
- 효과문: 아군 필드 스켈톤종족 유닛 / 수만큼 아군 소각장 유닛을 / 소각하고, 소각 수만큼 스 / 켈톤종족 유닛 뼈곤봉 장착
- 능력_규칙설명: ★ 뼈곤봉 : 관통공격, +5 / 0 / -1.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 아군 필드 스켈톤종족 유닛 / 수만큼 아군 소각장 유닛을 / 소각하고 | activated | ∅ | ∅ | ally_discard_pile | destroy | count=아군 필드 스켈톤 종족 수; | instant | medium | 소각장 카드 제거는 destroy로 분류
  - r2 | 소각 수만큼 스 / 켈톤종족 유닛 뼈곤봉 장착 | activated | ∅ | ∅ | all_allies | equip_rule | item=뼈곤봉;count=소각 수;target=스켈톤 종족 | while_equipped | high | ∅
  - r3 | 관통공격 | passive | 공격시 | ∅ | equipped_unit | grant_skill | skill=관통공격 | while_equipped | high | 뼈곤봉 특수기술

### X03205 | 죽음의마법 | 마법 | 카드 1장
- 효과문: 아군 유닛 전체에게 / 자폭공격기술 부여한다.
- 능력_규칙설명: ★ 자폭공격 : 자신의 AP/DP/HP를 모두 더해서 공격한다. 공격후 소멸.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 아군 유닛 전체에게 / 자폭공격기술 부여한다 | activated | ∅ | ∅ | all_allies | grant_skill | skill=자폭공격 | n_turns:1 | high | 기간정리1210:R2/Q3
  - r2 | 자신의 AP/DP/HP를 모두 더해서 공격한다. 공격후 소멸 | passive | 공격시 | ∅ | opponent | add_bonus_damage | damage=자신의 AP+DP+HP | this_attack | medium | 자폭공격 특수기술; 공격 후 자신 소멸

### X03209 | 슈팅파이어 | 마법 | 카드 1장
- 효과문: 아군장비 lv1유닛은 파이어 / 에로우 lv2유닛은 파이어볼 / 이 되고 해당유닛은 소멸 / 행동불능된 유닛도 발동
- 능력_규칙설명: ★ 파이어애로우 : 적 1,2 HP 2 데미지. / ★ 파이어볼 : 적 1,2,3 HP 2 데미지.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 아군장비 lv1유닛은 파이어에로우 | activated | 아군 필드 장비능력 1레벨 유닛(행동불능 유닛 포함) | ∅ | all_allies | transform_card | card=파이어애로우(마법) | instant | medium | 해당 유닛은 소멸하고 마법으로 바뀜; 재작업1210(Opus)
  - r2 | lv2유닛은 파이어볼이 되고 | activated | 아군 필드 장비능력 2레벨 유닛(행동불능 유닛 포함) | ∅ | all_allies | transform_card | card=파이어볼(마법) | instant | medium | 해당 유닛은 소멸하고 마법으로 바뀜; 재작업1210(Opus)
  - r3 | 파이어애로우 : 적 1,2 HP 2 데미지 | activated | 생성된 파이어애로우 발동 | ∅ | enemy_field_unit_1 | deal_damage | hp=2 | instant | medium | 파이어애로우 효과(적 1,2); 재작업1210(Opus)
  - r4 | 파이어애로우 : 적 1,2 HP 2 데미지 | activated | 생성된 파이어애로우 발동 | ∅ | enemy_field_unit_2 | deal_damage | hp=2 | instant | medium | 재작업1210(Opus)
  - r5 | 파이어볼 : 적 1,2,3 HP 2 데미지 | activated | 생성된 파이어볼 발동 | ∅ | enemy_field_unit_1 | deal_damage | hp=2 | instant | medium | 파이어볼 효과(적 1,2,3); 재작업1210(Opus)
  - r6 | 파이어볼 : 적 1,2,3 HP 2 데미지 | activated | 생성된 파이어볼 발동 | ∅ | enemy_field_unit_2 | deal_damage | hp=2 | instant | medium | 재작업1210(Opus)
  - r7 | 파이어볼 : 적 1,2,3 HP 2 데미지 | activated | 생성된 파이어볼 발동 | ∅ | enemy_field_unit_3 | deal_damage | hp=2 | instant | medium | 재작업1210(Opus)

### X03211 | 마법봉인 | 마법 | 카드 1장
- 효과문: 아군 생성 유소울이 모두 / 물 소울이면, 아군 필드 / 유닛 1의 레벨 이하인 적 / 필드마법 1을 적 핸드 빈 / 공간으로 이동시킨다.
- 능력_규칙설명: ※ 생성 유소울 관련 : 아군 백필드의 생성 유소울을 체크합니다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 아군 필드유닛 1의 레벨 이하인 적필드마법 1을 적 핸드 빈공간으로 이동시킨다 | activated | 아군 백필드 생성 유소울이 모두 물소울; 적 필드 마법1 레벨 ≤ 아군 필드 유닛1 레벨 | ∅ | enemy_field_unit_1 | move_card | card=적 필드 마법1;destination=적 핸드 빈공간 | instant | medium | 대상은 적 필드의 첫 번째 마법 카드; 재작업1210(Opus)

### X03213 | 보석수집 | 마법 | 카드 1장
- 효과문: 아군 핸드 빈공간수만큼 적 / 핸드 아이템을 숲소울로 변 / 경한 후 아군 핸드 빈공간 / 으로 이동시킨다.
- 능력_규칙설명: ▶ 적군 핸드에 아이템이 없으면 효과 없음.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 아군 핸드 빈공간수만큼 적 / 핸드 아이템을 숲소울로 변 / 경한 후 | activated | 적 핸드 아이템 존재 | ∅ | enemy_hand_unit_one | transform_card | card=숲소울;count=아군 핸드 빈 공간 수 | instant | medium | ∅
  - r2 | 아군 핸드 빈공간 / 으로 이동시킨다 | activated | 적 핸드 아이템 존재 | ∅ | ally_hand_all | move_card | destination=아군 핸드 빈 공간 | instant | high | 변경된 숲소울을 이동

### X03215 | 양손무기투척 | 마법 | 카드 1장
- 효과문: 아군 필드 장비유닛1의 AP / 만큼 적 필드 맨앞 맨뒤 유 / 닛에게 방체 단계별 데미지 / / 해당 유닛1이 금속 속성 / 유닛이 아니면 데미지 수치 / 를 절반(올림)으로 줄인다.
- 능력_규칙설명: ▶ 아군 필드의 첫번째 장비능력 유닛의 AP로 적용. / ▶ 장비능력외 유닛으로는 발동되지 않습니다. / (오해를 막기 위한 추가 안내)
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 아군 필드 장비유닛1의 AP / 만큼 적 필드 맨앞 맨뒤 유 / 닛에게 방체 단계별 데미지 | activated | 아군 필드 장비능력 유닛 존재 | ∅ | other | deal_damage | amount=아군 첫 장비능력 유닛 AP;targets=적 맨앞·맨뒤;type=방체 단계별 | instant | medium | ∅

### X03227 | 그로우바디 | 마법 | 카드 1장
- 효과문: 아군 핸드 유닛1 파괴후 / 아군 유닛 전체에게 해당 / 유닛의 공/체 특수기술부여
- 능력_규칙설명: ▶ 파괴된 유닛의 공체만큼 아군 필드 유닛 전체 공체 증가, 특수기술 파괴된 유닛과 동일하게 변경.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 아군 핸드 유닛1 파괴후 | activated | ∅ | ∅ | ally_hand_unit_one | destroy | ∅ | instant | high | ∅
  - r2 | 아군 유닛 전체에게 해당 / 유닛의 공/체 특수기술부여 | activated | ∅ | ∅ | all_allies | grant_skill | stats=파괴된 유닛 AP/HP;skills=파괴된 유닛 특수기술 | n_turns:1 | medium | 기간정리1210:R2/Q3
  - r3 | 파괴된 유닛의 공체만큼 아군 필드 유닛 전체 공체 증가 | activated | ∅ | ∅ | all_allies | modify_stats | ap=+파괴된 유닛 AP;hp=+파괴된 유닛 HP | n_turns:1 | high | 규칙 설명; 기간정리1210:R2/Q3

### X03230 | 생명구출 | 마법 | 카드 1장
- 효과문: 아군 필드 빛속성 유닛 1 / 아군 핸드로 이동 후 / 아군 적군 소각장 맨위의 / 유닛 1을 아군 필드 맨 뒤 / AP/HP 1 증가시켜 소환
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 아군 필드 빛속성 유닛 1 / 아군 핸드로 이동 후 | activated | ∅ | ∅ | ally_field_unit_1 | move_card | condition=빛속성;destination=아군 핸드 | instant | high | ∅
  - r2 | 아군 적군 소각장 맨위의 / 유닛 1을 아군 필드 맨 뒤 / AP/HP 1 증가시켜 소환 | activated | ∅ | ∅ | other | create_card | card=소각장 맨 위 유닛;source=아군 또는 적군 소각장;position=아군 필드 맨 뒤;ap=+1;hp=+1 | instant | low | 아군/적군 소각장 중 선택 규칙 불명확

### X03236 | 마법문자의힘 | 마법 | 카드 1장
- 효과문: 적군1의 카드이름 수만큼 / 다음턴 대지소울 생성
- 능력_규칙설명: ▶ 대지소울1 : 대지유소울1 + 무소울1 (유소울과 무소울 모두 생성).
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 적군1의 카드이름 수만큼 / 다음턴 대지소울 생성 | turn_start | ∅ | ∅ | own_player | generate_soul | earth_soul=적군1 카드 이름 글자 수 | instant | medium | ∅

### X03237 | 워터트랩 | 마법 | 카드 1장
- 효과문: 아군의 빈 공간수 만큼의 / 적군 유니트에게 아군 1의 / 방만큼 각자 방/체 단계별 / 데미지  아군1 DP = 0
- 능력_규칙설명: ▶ 방체 단계별 데미지 : 데미지만큼 방체 단계별 감소, DP 수치 따라 감소폭 가감.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 아군의 빈 공간수 만큼의 / 적군 유니트에게 아군 1의 / 방만큼 각자 방/체 단계별 / 데미지 | activated | ∅ | ∅ | all_enemies | deal_damage | damage=아군 유닛1 DP;type=방체 단계별;count=아군 필드 빈 공간 수 | instant | medium | ∅
  - r2 | 아군1 DP = 0 | activated | ∅ | ∅ | ally_field_unit_1 | set_stats | dp=0 | instant | high | ∅

### X03242 | 버닝스크롤 | 마법 | 카드 1장
- 효과문: 아군 백필드 생성 유소울이 / 모두 불소울이면 아군 필드 / 유닛1의 AP이하 레벨인 적 / 필드 마법1을 "파이어볼"로 / 교체한다.
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 적필드 마법1을 "파이어볼"로 교체한다 | activated | 아군 백필드 생성 유소울이 모두 불소울; 적 필드 마법1 레벨 ≤ 아군 필드 유닛1 AP | ∅ | enemy_field_unit_1 | transform_card | card=적 필드 마법1→파이어볼 | instant | medium | 대상은 적 필드의 첫 번째 마법 카드; 재작업1210(Opus)

### X03245 | 솔믹싱 | 마법 | 카드 1장
- 효과문: 전투턴의 아군적군 무소 / 울을 더한다. 그 수 만큼 / 각자 전투턴 빛소울 보유
- 능력_규칙설명: ▶ 아군 적군 남은 무소울 합만큼의 빛소울을 각각 보유.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 그 수만큼 각자 전투턴 빛소울 보유 | activated | ∅ | ∅ | own_player | generate_soul | light_soul=아군·적군 남은 무소울 합;timing=전투턴 | instant | medium | 재작업1210(Opus)
  - r2 | 그 수만큼 각자 전투턴 빛소울 보유 | activated | ∅ | ∅ | enemy_player | generate_soul | light_soul=아군·적군 남은 무소울 합;timing=전투턴 | instant | medium | 재작업1210(Opus)

### X03246 | 자연의순환 | 마법 | 카드 1장
- 효과문: 적 무덤 유닛 5장 소각 5장 / 소각시 아군 백필드 LP=1 / 지형 1파괴 후 다음 LP=1 / 지형을 고대의정글로 교체
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 적 무덤 유닛 5장 소각 | activated | ∅ | ∅ | enemy_discard_pile | destroy | count=최대 5; | instant | high | 소각장 카드 제거는 destroy로 분류
  - r2 | 5장 / 소각시 아군 백필드 LP=1 / 지형 1파괴 | activated | 적 무덤 유닛 5장 소각 성공 | ∅ | other | destroy | target=아군 백필드 LP=1 지형1 | instant | medium | ∅
  - r3 | 다음 LP=1 / 지형을 고대의정글로 교체 | activated | 위 조건 충족 | ∅ | other | transform_card | target=다음 LP=1 지형;card=고대의정글 | instant | medium | 기간정리1210:R1

### X03250 | 시체들의공격 | 마법 | 카드 1장
- 효과문: 적군 무덤 유닛 5장까지 / 소각, 소각수만큼 적 맨뒤 / 유닛 데미지
- 능력_규칙설명: ▶ HP 데미지/감소 : DP 수치와 관계없이 HP 감소.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 적군 무덤 유닛 5장까지 / 소각 | activated | ∅ | ∅ | enemy_discard_pile | destroy | count=최대 5; | instant | high | 소각장 카드 제거는 destroy로 분류
  - r2 | 소각수만큼 적 맨뒤 / 유닛 데미지 | activated | ∅ | ∅ | last_enemy_field_unit | deal_damage | damage=소각된 유닛 수 | instant | medium | 규칙 설명상 HP 데미지; DP 무시

### X03258 | 거만 | 마법 | 카드 1장
- 효과문: 아군 적군 유닛 전체는 각 / 각의 유지비 만큼 각각의 / 유소울 증가 AP 감소
- 능력_규칙설명: ▶ 유지비 : ○으로 표시, 소울코스트마다 유지비만큼 무소울 지불, 부족시 대체 덱/라이프 소모.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 아군 적군 유닛 전체는 각 / 각의 유지비 만큼 각각의 / 유소울 증가 AP 감소 | activated | ∅ | ∅ | other | other | colored_soul=+각 유닛 유지비;ap=-각 유닛 유지비;targets=아군·적군 전체 | n_turns:1 | low | 유소울 자원 귀속 및 유닛별 적용 방식 불명확; 기간정리1210:R2/Q3

### X03259 | 버려진아이 | 마법 | 카드 1장
- 효과문: 아군 유닛1, 적핸드로이동 / 이동 유닛의 유속성 소울이 / 적군 속성소울창에 증가함. / 아군 다음턴 암흑소울 +5
- 능력_규칙설명: ▶ 암흑소울1 : 암흑유소울1 + 무소울1 (유소울과 무소울 모두 생성).
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 아군 유닛1, 적핸드로이동 | activated | ∅ | ∅ | ally_field_unit_1 | move_card | destination=적 핸드 | instant | high | ∅
  - r2 | 이동 유닛의 유속성 소울이 / 적군 속성소울창에 증가함 | activated | ∅ | ∅ | enemy_player | generate_soul | colored_soul=이동 유닛의 유속성 소울 수 | instant | medium | ∅
  - r3 | 아군 다음턴 암흑소울 +5 | turn_start | ∅ | ∅ | own_player | generate_soul | dark_soul=+5 | instant | high | ∅

### X03284 | 파이어룰렛 | 마법 | 카드 1장
- 효과문: 턴 첫째자리가 1-5면 적군 / 해당 필드의 유니트 HP-6. / 6-0인 경우(자리수-5)로 / 해당 필드의 아군 AP+6
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 턴 첫째자리가 1-5면 적군 / 해당 필드의 유니트 HP-6 | activated | 턴 첫째자리 숫자 1~5 | ∅ | all_enemies | modify_stats | hp=-6;target=해당 필드 번호 | instant | medium | ∅
  - r2 | 6-0인 경우(자리수-5)로 / 해당 필드의 아군 AP+6 | activated | 턴 첫째자리 숫자 6~0 | ∅ | all_allies | modify_stats | ap=+6;target=해당 필드 번호;formula=자리수-5 | instant | low | 원문 '6-0' 범위 의미 불명확

### X03288 | 리와인드 | 마법 | 카드 1장
- 효과문: 핸드카드를 소각장 맨아래 / 로 이동시킨후 소각장 맨위 / 부터 마법을 제외한 카드를 / 핸드로 이동
- 능력_규칙설명: ▶ 소각장에 위치한 아이템을 원래의 능력치로 이용합니다.(기호제외)
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 핸드카드를 소각장 맨아래 / 로 이동시킨후 소각장 맨위 / 부터 마법을 제외한 카드를 / 핸드로 이동 | activated | ∅ | ∅ | other | move_card | hand_cards=아군 핸드 전체→아군 소각장 맨 아래;discard_top=마법 제외 카드를 핸드로 | instant | medium | ∅

### X03297 | 아이템모래화 | 마법 | 카드 1장
- 효과문: 아군 적군 핸드의 아이템과 / 아이템 장착한 유닛은 모두 / 모래언덕으로 교체.
- 능력_규칙설명: 핸드의 아이템과 핸드에 장착된 아이템만이 대상입니다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 아군 적군 핸드의 아이템과 / 아이템 장착한 유닛은 모두 / 모래언덕으로 교체 | activated | ∅ | ∅ | other | transform_card | card=모래언덕;targets=양측 핸드 아이템 및 핸드의 아이템 장착 유닛 | instant | medium | 규칙 설명상 핸드의 아이템과 핸드에 장착된 아이템만 대상; 기간정리1210:R1

### X03300 | 거둬들인아이 | 마법 | 카드 1장
- 효과문: 적핸드왼쪽유닛1 아군핸드 / 로 이동 적 유닛lv 만큼 적 / 무소울 증가 , 유소울만큼 / 아군 유속성소울창 증가
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 적핸드왼쪽유닛1 아군핸드 / 로 이동 | activated | ∅ | ∅ | enemy_hand_unit_one | move_card | source=적 핸드 맨 왼쪽 유닛;destination=아군 핸드 | instant | high | ∅
  - r2 | 적 유닛lv 만큼 적 / 무소울 증가 | activated | ∅ | ∅ | enemy_player | generate_soul | neutral_soul=+이동 유닛 레벨 | instant | high | ∅
  - r3 | 유소울만큼 / 아군 유속성소울창 증가 | activated | ∅ | ∅ | own_player | generate_soul | colored_soul=이동 유닛의 유소울 수 | instant | medium | ∅

### X03315 | 크로스카운팅 | 마법 | 카드 1장
- 효과문: 아군,적군유닛 같은수만큼 / 각각 AP로 각각 물리 / 데미지를 준다.
- 능력_규칙설명: ▶ 물리데미지 : DP 수치에 따라 데미지 가감.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 아군,적군유닛 같은수만큼 / 각각 AP로 각각 물리 / 데미지를 준다 | activated | ∅ | ∅ | other | deal_damage | damage=각 진영 유닛 AP;type=physical;count=min(아군·적군 유닛 수) | instant | low | 공격 주체와 상대 대상의 일대일 배분 방식 불명확

### X03320 | 솔레벨링 | 마법 | 카드 1장
- 효과문: 준비턴에 남은 빛 소울만큼 / 적군 전체 lv 에 무소울증가 / 아군 전체 lv 에 무소울감소
- 능력_규칙설명: ▶ 빛소울1 : 빛유소울1 + 무소울1 (유소울과 무소울 모두 필요).
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 준비턴에 남은 빛 소울만큼 / 적군 전체 lv 에 무소울증가 | other | 준비턴 | ∅ | all_enemies | modify_upkeep | upkeep=+남은 빛소울 수 | n_turns:1 | medium | 레벨에 부과되는 무소울 비용 증가로 해석; 기간정리1210:R2/Q3
  - r2 | 아군 전체 lv 에 무소울감소 | other | 준비턴 | ∅ | all_allies | modify_upkeep | upkeep=-남은 빛소울 수 | n_turns:1 | medium | 레벨에 부과되는 무소울 비용 감소로 해석; 기간정리1210:R2/Q3

### X03327 | 데빌디펜딩 | 마법 | 카드 1장
- 효과문: 아군 전체 유닛의 각각의 / 공격코인을 각각의 방/체 / 코인으로 이동시킨다.
- 능력_규칙설명: ▶ 코인 : 5C3일때 코인수=3, 코인수치=5, 이때 코인이 3개 돌고 모두 앞면일 경우 5+5+5=15의 결과가 나옴 (코인의 최대수는 5이고 최대수치는 9).
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 아군 전체 유닛의 각각의 / 공격코인을 각각의 방/체 / 코인으로 이동시킨다 | activated | ∅ | ∅ | all_allies | other | coin_transfer=공격 코인→방어/체력 코인 | instant | low | 코인 배열 이동은 허용 operation에 직접 대응값 없음

### X03329 | 프로즌아머 | 마법 | 카드 1장
- 효과문: 적군 유닛 전체 DP 에 / - 기호를 부여하고 체력에 / ▼ 기호를 부여한다.
- 능력_규칙설명: ▶ 공방체에 ▼기호 부여시 능력치 상승 불가, 하락만 가능.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 적군 유닛 전체 DP 에 / - 기호를 부여 | activated | ∅ | ∅ | all_enemies | flip_symbol | stat=DP;symbol=- | n_turns:1 | medium | 기간정리1210:R2/Q3
  - r2 | 체력에 / ▼ 기호를 부여한다 | activated | ∅ | ∅ | all_enemies | flip_symbol | stat=HP;symbol=▼ | n_turns:1 | high | 기간정리1210:R2/Q3

### X03330 | 잘키운아이 | 마법 | 카드 1장
- 효과문: 적군 1,2 lv 유닛1을 아군 / 맨뒤로 이동후 공방체 +1 / 해당유닛 lv만큼 다음턴 / 아군무소을 감소 적군 증가
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 적군 1,2 lv 유닛1을 아군 / 맨뒤로 이동 | activated | 적 유닛 레벨 1 또는 2 | ∅ | enemy_field_unit_1 | move_card | destination=아군 필드 맨 뒤 | instant | medium | ∅
  - r2 | 이동후 공방체 +1 | activated | 위 이동 성공 | ∅ | ally_field_unit_1 | modify_stats | ap=+1;dp=+1;hp=+1 | n_turns:1 | high | 기간정리1210:R2/Q3
  - r3 | 해당유닛 lv만큼 다음턴 / 아군무소을 감소 적군 증가 | turn_start | ∅ | ∅ | other | generate_soul | own_neutral_soul=-(이동 유닛 레벨);enemy_neutral_soul=+(이동 유닛 레벨) | instant | high | ∅

### X03336 | 거짓전령 | 마법 | 카드 1장
- 효과문: 아군 1,2lv 유닛수 /2 만큼 / (내림) 적군 맨앞 유닛부터 / 적군 핸드로 이동시킨다.
- 능력_규칙설명: ▶ 적 핸드 빈공간이 있어야 이동.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 아군 1,2lv 유닛수 /2 만큼 / (내림) 적군 맨앞 유닛부터 / 적군 핸드로 이동시킨다 | activated | 적 핸드 빈 공간 존재 | ∅ | enemy_field_unit_1 | move_card | count=floor(아군 1·2레벨 유닛 수/2);order=적군 맨앞부터;destination=적 핸드 | instant | medium | ∅

### X03337 | 지각변동 | 마법 | 카드 1장
- 효과문: 적군 필드, 핸드 유닛 같은 / 수만큼 적군핸드 맨앞 유닛 / 을 적군 필드로, 적 필드 / 유닛을 핸드로 각각 이동
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 적군 필드, 핸드 유닛 같은 / 수만큼 적군핸드 맨앞 유닛 / 을 적군 필드로, 적 필드 / 유닛을 핸드로 각각 이동 | activated | ∅ | ∅ | other | move_card | count=적 필드·핸드 유닛 수 중 같은 수;swap=적 핸드 맨앞 유닛↔적 필드 유닛 | instant | low | 대상 수와 대응 순서 불명확

### X03343 | 영혼교체 | 마법 | 카드 1장
- 효과문: 아군 필드 유닛 전체 적군 / 과 일대일로 능력을 비교 / 후 다른능력인 경우 교체 / 같은능력 부터 효과없음
- 능력_규칙설명: ▶ 교체 : 특정 카드로 변경, 장착된 아이템은 유지.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 아군 필드 유닛 전체 적군 / 과 일대일로 능력을 비교 / 후 다른능력인 경우 교체 | activated | 아군·적군 필드 유닛 일대일 대응 | ∅ | other | other | ability_swap=능력이 서로 다를 때 교체 | n_turns:1 | low | 능력 종류 교환; 전용 operation 없음; 기간정리1210:R2/Q3

### X03345 | 미라클미러 | 마법 | 카드 1장
- 효과문: 아군, 적군 필드 전체 유닛 / 각각의 핸드 유닛 1로 복사 / 후 각각 핸드 유닛1 소각.
- 능력_규칙설명: ▶ 핸드 유닛에 아이템이 장착되어 있거나 상태가 부여되어 있는 경우 함께 복사.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 아군, 적군 필드 전체 유닛 / 각각의 핸드 유닛 1로 복사 | activated | ∅ | ∅ | other | create_card | copy=각 진영 필드 유닛;destination=각 진영 핸드 유닛1 | instant | medium | ∅
  - r2 | 후 각각 핸드 유닛1 소각 | activated | ∅ | ∅ | other | destroy | target=각 진영 핸드 유닛1 | instant | high | 복사된 유닛을 포함해 핸드 유닛1 소각

### X03359 | 썩어가는시체 | 마법 | 카드 1장
- 효과문: 적군 소각장 유닛 절반소각 / 소각유닛 3장당 "늑대가면+ / 스월" 아군 필드 맨뒤 소환
- 능력_규칙설명: ▶ 적군 소각장 맨 위의 유닛부터 소각.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 적군 소각장 유닛 절반소각 | activated | ∅ | ∅ | enemy_discard_pile | destroy | count=floor(적군 소각장 유닛 수/2);order=맨 위부터 | instant | high | ∅
  - r2 | 소각유닛 3장당 "늑대가면+ / 스월" 아군 필드 맨뒤 소환 | activated | ∅ | ∅ | other | create_card | card=늑대가면+스월;count=floor(소각 유닛 수/3);destination=아군 필드 맨 뒤 | instant | medium | ∅

### X03361 | 마력흡수나무 | 마법 | 카드 1장
- 효과문: 적 필드 마법1의 레벨이 아 / 군 필드 유닛 1의 레벨+1 / 이하면 파괴한 후, 파괴 마 / 법 레벨만큼 아군 필드 유 / 닛 1의 HP를 감소시킨다.
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 적 필드 마법1의 레벨이 아군 필드 유닛 1의 레벨+1 이하면 파괴 | activated | 적 필드 마법1 레벨 ≤ 아군 필드 유닛1 레벨+1 | ∅ | slot_card | destroy | target=적 필드 마법1 | instant | medium | slot_card로 마법 카드를 지정. 조건 충족 시 파괴
  - r2 | 파괴 마법 레벨만큼 아군 필드 유닛 1의 HP를 감소시킨다 | activated | 앞 단계에서 적 필드 마법 파괴 성공 | ∅ | ally_field_unit_1 | modify_stats | hp=-(파괴한 적 필드 마법 레벨) | n_turns:1 | high | 선행 파괴 성공 후 적용

### X03366 | 지형균열 | 마법 | 카드 1장
- 효과문: 아군지형수가 많을 경우 아 / 군지형수와 적군지형수 차 / 이로 적군전체 HP감소, LP / =1이상 지형만 적용
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 아군지형수가 많을 경우 아군지형수와 적군지형수 차이로 적군전체 HP감소 | activated | 아군 지형 수 > 적군 지형 수 | ∅ | all_enemies | modify_stats | hp=-(아군 지형 수-적군 지형 수) | n_turns:1 | high | ∅
  - r2 | LP=1이상 지형만 적용 | activated | 지형 수 계산 시 LP ≥ 1 | ∅ | ally_backfield_terrain | other | eligible=LP 1 이상인 지형만 지형 수에 포함 | instant | medium | 지형 집계 조건. enemy 지형도 같은 제한인지 문장만으로는 확정 어려움

### X03374 | 야수화 | 마법 | 카드 1장
- 효과문: 야수제외 아군 유닛 전체 / 야수화 상태 3턴간 부여후 / AP 1 증가
- 능력_규칙설명: ★ 야수화 : 야수 능력으로 변경.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 야수제외 아군 유닛 전체 야수화 상태 3턴간 부여 | activated | 야수 능력이 없는 아군 유닛 | ∅ | all_allies | apply_status | status=야수화 | n_turns:3 | high | 능력 규칙 설명: 야수 능력으로 변경
  - r2 | AP 1 증가 | activated | 야수화 상태 부여 후 | ∅ | all_allies | modify_stats | ap=+1 | n_turns:1 | medium | 증가 대상은 앞 문장의 야수화 대상인 아군 유닛으로 해석

### X03378 | 쉐이피조커 | 마법 | 카드 1장
- 효과문: 아군 필드 유닛1 HP이하인 / 적 핸드 마법1을 아군 필드 / 맨 뒤에 행동불능으로 이동 / 후 아군 필드 유닛1 파괴. / 적 핸드마법 이동이 없거나 / 아군 핸드/필드가 모두 조 / 커소속이면 파괴되지 않음.
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 아군 필드 유닛1 HP이하인 적 핸드 마법1을 아군 필드 맨 뒤에 행동불능으로 이동 | activated | 적 핸드 마법1 레벨 ≤ 아군 필드 유닛1 HP | ∅ | enemy_hand_card_one | move_card | destination=아군 필드 맨 뒤;status=행동불능 | instant | medium | 핸드 마법 이동. 필드 배치 시 행동불능 부여
  - r2 | 아군 필드 유닛1 파괴 | activated | 적 핸드 마법 이동 성공; 아군 핸드/필드가 모두 조커 소속인 경우 제외 | ∅ | ally_field_unit_1 | destroy | ∅ | instant | medium | 원문은 적 핸드 마법 이동이 없거나 아군 핸드/필드가 모두 조커 소속이면 파괴되지 않는다고 명시

### X03383 | 진검승부 | 마법 | 카드 1장
- 효과문: 아군 전체AP 를 아군1 AP / 에 더하고 아군 나머지유닛 / 행동불능, 적군 전체 DP를 / 적군1DP 에 더한다
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 아군 전체AP 를 아군1 AP에 더하고 | activated | ∅ | ∅ | ally_field_unit_1 | modify_stats | ap=+(아군 필드 전체 AP 합) | n_turns:1 | medium | 아군 유닛1 자신의 AP가 합산 대상에 포함되는지 원문상 포함
  - r2 | 아군 나머지유닛 행동불능 | activated | ∅ | ∅ | all_allies | apply_status | status=행동불능;exclude=아군 유닛1 | n_turns:1 | high | ∅
  - r3 | 적군 전체 DP를 적군1DP 에 더한다 | activated | ∅ | ∅ | enemy_field_unit_1 | modify_stats | dp=+(적군 필드 전체 DP 합) | n_turns:1 | medium | 적군 유닛1 자신의 DP가 합산 대상에 포함되는지 원문상 포함

### X03384 | 재생의호수 | 마법 | 카드 1장
- 효과문: 아군은 핸드 수로, 적군은 / 핸드 빈 공간 수로 자신의 / 소각장 카드 5장당 소각장 / 맨위 카드 1을 자신 덱 맨 / 위로 이동하고, 4장 소각.
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 아군은 핸드 수로, 적군은 핸드 빈 공간 수로 자신의 소각장 카드 5장당 소각장 맨위 카드 1을 자신 덱 맨 위로 이동하고 | activated | ∅ | ∅ | own_player | move_card | count=아군 핸드 수 기준 5장당 1장;적군 핸드 빈 공간 수 기준 5장당 1장;from=자신 소각장 맨 위;to=자신 덱 맨 위 | instant | low | 이동 장수의 기준은 아군 핸드 수와 적군 핸드 빈 공간 수. 5장 단위 미만의 나머지 처리와 각 플레이어별 실제 이동 수는 추가 확인 필요
  - r2 | 4장 소각 | activated | 앞 단계의 소각장 카드 이동 처리 | ∅ | own_player | discard_card | count=4;from=자신 소각장 | instant | low | 각 플레이어별 4장인지 전체 4장인지 불명확
