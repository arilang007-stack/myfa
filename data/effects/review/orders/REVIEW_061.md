# REVIEW_061 — 효과 53개 재검수 (X00106 ~ X03095, 종류: 마법)

이 작업은 **이미 만들어진 효과 표를 원문과 다시 대조해 틀린 곳을 찾는 일**이다. 새로 분류하는 일이 아니다. 이전 맥락은 없다고 생각하고 아래 순서를 **번호대로** 따른다.

## 순서
1. **`data/effects/review/REVIEW_RULES.md`를 끝까지 읽는다.** 판정 기준·오류 유형·출력 형식이 거기 있다. (읽지 않고 시작하면 결과를 쓸 수 없다.)
2. **`data/effects/orders/LITE_RULES.md`를 끝까지 읽는다.** 허용 값(trigger/target/operation/duration)과 확정 규칙이 거기 있다.
3. 이 파일 아래의 ID 블록을 **위에서부터 하나씩** 읽는다. 블록마다 REVIEW_RULES 3장의 순서(원문 조각 나누기 → 조각마다 대응 줄 찾기 → 줄 점검 → 판정)를 **실제로 수행**한다. 코드·키워드 검색으로 자동 판정하지 않는다.
4. ID마다 판정 한 줄을 `data/effects/review/results/REVIEW_061_verdict.csv`에 쓴다 (OK / FIX / ASK).
5. FIX인 ID는 **그 ID의 줄 전체를 고친 버전**으로 `data/effects/review/results/REVIEW_061_fixrows.csv`에 쓴다 (12열 표준 형식, REVIEW_RULES 6장).
6. 제출 전에 REVIEW_RULES 8장의 자체 점검을 한다.
7. `data/effects/PROGRESS.md` 맨 아래에 한 줄 추가하고, 작업 브랜치 `chatgpt-workspace`에만 저장한다(`main`은 읽기 전용). 그다음 **멈추고** 보고한다. 다음 주문서는 사용자가 지시할 때만 시작한다.

- 결과 파일 1: `data/effects/review/results/REVIEW_061_verdict.csv`
- 결과 파일 2: `data/effects/review/results/REVIEW_061_fixrows.csv` (FIX가 하나도 없으면 헤더만 있는 파일)
- 보고 형식(한 줄): `REVIEW_061 완료. ID 53/53, OK a / FIX b / ASK c, 불확실: X0….`
- 이 파일에 있는 ID만 다룬다. 다른 ID·다른 파일의 내용을 가져와 섞지 않는다.

## 줄 표기법
현재 줄은 `r번호 | source_span | trigger | condition | cost | target | operation | value | duration | confidence | note` 순서다. `∅`는 빈칸이다. 원문의 `/`는 카드 위 줄바꿈 자리이므로 문장을 이어서 읽는다.

---

### X00106 | 좌절 | 마법 | 카드 7장
- 효과문: 적 필드 마법 1의 이름 수만큼 적 / 필드 유닛 1,2에게 각각 방체 단 / 계별 데미지를 주고, 아군 백필드 / LP를 소모하지 않고 무소울을 1이 / 상 생성하는 지형 수보다 적 백필 / 드 동일 조건 지형 수가 많으면 / 해당 지형 수의 차이만큼 적 백필 / 드 해당지형을 파괴한다.(최대 2)
- 능력_규칙설명: 마일리지상점이동
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 적 필드 마법 1의 이름 수만큼 적 | activated | ∅ | ∅ | enemy_field_unit_1 | deal_damage | 마법1 이름 수만큼 방체 단계별 피해 | instant | medium | 유닛 1
  - r2 | 필드 유닛 1,2에게 각각 방체 단 / 계별 데미지를 주고, | activated | ∅ | ∅ | enemy_field_unit_2 | deal_damage | 방체 단계별 데미지 | instant | medium | 유닛 2
  - r3 | 해당 지형 수의 차이만큼 적 백필 / 드 해당지형을 파괴한다.(최대 2) | activated | 적 백필드 동일 조건 지형 수가 더 많음 | ∅ | enemy_backfield_terrain | destroy | 지형 수 차이만큼 해당 지형 파괴; 최대 2 | instant | medium | 조건 비교 복합

### X02872 | 제물 | 마법 | 카드 1장
- 효과문: 아군 1, 2 레벨 파괴 후 / 1, 2 레벨 수만큼 아군에게 / AP+2, HP+3씩 상승한다.
- 능력_규칙설명: ▶ 파괴 : 해당 카드 소각장 이동, HP=0 처리이므로 ▲*HP는 파괴 안됨.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 아군 1, 2 레벨 파괴 후 | activated | 레벨 1 또는 2 | ∅ | all_allies | destroy | count=해당 조건 충족 유닛 전체 | instant | medium | 파괴는 카드 소각장 이동; HP=0 처리로 ▲*HP는 파괴되지 않음
  - r2 | 1, 2 레벨 수만큼 아군에게 / AP+2, HP+3씩 상승한다. | activated | 파괴한 레벨 1·2 유닛 수만큼 | ∅ | all_allies | modify_stats | ap=+2;hp=+3;repeat=파괴한 레벨 1·2 유닛 수 | n_turns:1 | medium | 파괴된 레벨 1·2 유닛 수만큼 아군에게 AP+2, HP+3을 반복 적용; 기간정리1210:R2/Q3

### X02892 | 거대화 | 마법 | 카드 1장
- 효과문: 아군 남은 숲소울+1만큼의 / 아군 필드 2레벨이하 유닛 / AP/HP를 2배 증가시키고 / 아군 전체가 2레벨이하면 / 마법대상을 1 증가시킨다. / ※ 라플레시아 히어로 발동 / 시 특이사항처럼 효과 교체
- 능력_규칙설명: ▶ 라플레시아의 거대화 히어로능력 발동시 아군 덱과 핸드에 위치한 모든 거대화 마법 효과가 아래와 같이 변경됩니다. / ★ 변경효과 : 아군 필드 2레벨이하 유닛 전체에게 거대화 상태를 2턴간 부여한다.(거대화 상태 : 레벨+3, AP×2, HP×2)
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 아군 필드 2레벨이하 유닛 / AP/HP를 2배 증가시키고 | activated | 아군 남은 숲소울 수 + 1만큼의 대상 수; 레벨 ≤ 2 | ∅ | all_allies | modify_stats | ap=×2;hp=×2 | n_turns:1 | medium | 대상 수가 아군 남은 숲소울+1로 제한됨; 기간정리1210:R2/Q3
  - r2 | 아군 전체가 2레벨이하면 / 마법대상을 1 증가시킨다 | activated | 아군 전체 레벨 ≤ 2 | ∅ | self | other | spell_target_count=+1 | instant | low | 마법 대상 수 조정 operation이 허용 목록에 없음
  - r3 | 아군 필드 2레벨이하 유닛 전체에게 거대화 상태를 2턴간 부여한다. | activated | 라플레시아 히어로 능력 발동으로 효과 교체; 레벨 ≤ 2 | ∅ | all_allies | apply_status | status=거대화;n_turns:2 | n_turns:2 | medium | 변경 효과: 거대화 상태는 레벨+3, AP×2, HP×2

### X02904 | 몸통던지기 | 마법 | 카드 1장
- 효과문: 적군 전체에게 아군수 x2 / 만큼의 HP 데미지 / 아군 AP -1, HP -2
- 능력_규칙설명: ▶ HP 데미지/감소 : DP 수치와 관계없이 HP 감소.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 적군 전체에게 아군수 x2 / 만큼의 HP 데미지 | activated | ∅ | ∅ | all_enemies | deal_damage | hp=아군 유닛 수×2 | instant | high | 능력 규칙 설명: HP 데미지는 DP와 관계없이 HP 감소
  - r2 | 아군 AP -1, HP -2 | activated | ∅ | ∅ | all_allies | modify_stats | ap=-1;hp=-2 | n_turns:1 | medium | ∅

### X02906 | 헬게이트소환 | 마법 | 카드 1장
- 효과문: 아군지형과 아군 유니트와 / 적군유니트가 같은 수로 / 파괴된다.
- 능력_규칙설명: ▶ 파괴 : 해당 카드 소각장 이동, HP=0 처리이므로 ▲*HP는 파괴 안됨.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 아군지형과 아군 유니트와 / 적군유니트가 같은 수로 / 파괴된다. | activated | ∅ | ∅ | other | other | 아군 지형·아군 유닛·적군 유닛을 동일 수량 파괴 | instant | low | 각 영역에서 몇 장을 기준으로 수량을 정하는지 원문만으로 확정 불가

### X02910 | 자폭공격 | 마법 | 카드 1장
- 효과문: 아군 필드유닛 모두파괴 / 후, 파괴된 유닛수만큼 적 / 필드 유닛 파괴.
- 능력_규칙설명: ▶ 파괴 : 해당 카드 소각장 이동, HP=0 처리이므로 ▲*HP는 파괴 안됨.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 아군 필드유닛 모두파괴 / 후 | activated | ∅ | ∅ | all_allies | destroy | count=all | instant | high | ∅
  - r2 | 파괴된 유닛수만큼 적 / 필드 유닛 파괴. | activated | 아군 파괴 유닛 수만큼 | ∅ | all_enemies | destroy | count=아군 파괴 유닛 수 | instant | medium | 대상 선택은 필드 앞쪽부터라는 공통 규칙 적용

### X02912 | 위협 | 마법 | 카드 1장
- 효과문: 아군 첫번째 야수의 레벨 / 이하 레벨인 적군 전체는 / AP=*0 이 된다.
- 능력_규칙설명: ▶ * 기호가 부여되면 외부 요인에 능력치 변동 없음.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 아군 첫번째 야수의 레벨 / 이하 레벨인 적군 전체는 / AP=*0 이 된다. | activated | 적군 레벨 ≤ 첫번째 아군 야수 레벨 | ∅ | all_enemies | set_symbol | ap=*0 | n_turns:1 | medium | * 부여 시 외부 요인으로 능력치 변동 없음; 기간정리1210:R2/Q3

### X02913 | 맘모스뼈발견 | 마법 | 카드 1장
- 효과문: 아군 전체 소멸, 소멸 유닛 / 2장당 본맘모스 1장 소환.
- 능력_규칙설명: ★ 본맘모스 : ●●●○○○, 돌진공격, 야수, 5+C1 / 1+C1 / 7-C1. / ▶ 행동불능된 카드 앞에 소환 마법이 있는 경우 소환되는 유닛도 행동불능 (FAQ참조).
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 아군 전체 소멸 | activated | ∅ | ∅ | all_allies | other | remove_from_field=all;mode=소멸 | instant | low | 소멸은 일반 파괴와 동일한지 원문 설명에 없음
  - r2 | 소멸 유닛 / 2장당 본맘모스 1장 소환. | activated | 소멸한 아군 유닛 2장당 1장 | ∅ | ally_empty_slot | create_card | card=본맘모스;count=floor(소멸 유닛 수/2) | instant | medium | 소환 위치는 원문에 명시되지 않음. 본맘모스의 카드 능력 설명은 원문에 병기됨

### X02915 | 불정령계연결 | 마법 | 카드 1장
- 효과문: 적 필드 빈공간과 적 유닛 / 중 적은 수로 불의정령을 / 아군 필드에 소환하고 그 / 수만큼 아군 지형파괴.
- 능력_규칙설명: ★ 불의정령 : ●○○○○ 마법능력 6+3C1 / 1 / 6+2C1. / ▶ 아군 필드 맨 뒤에 행동 가능으로 소환.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 적 필드 빈공간과 적 유닛 / 중 적은 수로 불의정령을 / 아군 필드에 소환하고 | activated | 소환 수=min(적 필드 빈 공간 수, 적 유닛 수) | ∅ | ally_empty_slot | create_card | card=불의정령;count=min(적 필드 빈 공간 수, 적 유닛 수);position=맨 뒤 | instant | high | 능력 규칙 설명: 아군 필드 맨 뒤에 행동 가능으로 소환
  - r2 | 그 / 수만큼 아군 지형파괴. | activated | 앞 행의 소환 수만큼 | ∅ | ally_backfield_terrain | destroy | count=소환 수 | instant | medium | ∅

### X02921 | 야수시체조립 | 마법 | 카드 1장
- 효과문: 아군야수하나파괴 후 다음 / 유니트에 공방체 증가 / 특수기술을 부여.
- 능력_규칙설명: ▶ 파괴 : 해당 카드 소각장 이동, HP=0 처리이므로 ▲*HP는 파괴 안됨. / ▶ 부여 : 대상과 동일하게 변경.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 아군야수하나파괴 후 | activated | 야수능력 | ∅ | ally_field_unit_1 | destroy | count=1 | instant | high | ∅
  - r2 | 다음 / 유니트에 공방체 증가 / 특수기술을 부여. | activated | 앞 행에서 파괴한 야수 다음 유닛 | ∅ | next_ally_field_unit | other | 공방체 증가 및 특수기술 부여 | n_turns:1 | low | 증가 수치와 부여할 특수기술이 원문에 특정되지 않음; 규칙 설명의 '부여: 대상과 동일하게 변경'이 무엇을 가리키는지 추가 확인 필요; 기간정리1210:R2/Q3

### X02922 | 혼령부활 | 마법 | 카드 1장
- 효과문: 소각장에 있는 유니트수가 / 다음턴 무소울로 생성된다. / 소각장 유니트는 사라진다.
- 능력_규칙설명: ▶ 소각장 : 카드 사용/파괴시 이동하는 무덤을 지칭합니다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 소각장에 있는 유니트수가 / 다음턴 무소울로 생성된다. | turn_start | 다음 턴; 소각장 유닛 수 | ∅ | own_player | generate_soul | type=무소울;count=소각장 유닛 수;when=next_turn | instant | high | ∅
  - r2 | 소각장 유니트는 사라진다. | turn_start | 다음 턴 소울 생성 처리 시 | ∅ | ally_discard_pile | discard_card | count=all;from=아군 소각장;type=유닛 | instant | low | 소각장 유닛 카드 제거. 마스터 8장 추가 허용값 discard_card 사용

### X02925 | 스켈톤라이징 | 마법 | 카드 1장
- 효과문: 아군 유니트가 모두 소멸되 / 고 소멸된 유니트 수만큼 / 스켈론이 소환된다.
- 능력_규칙설명: ★ 스켈톤 : ●●○, 일반공격, 장비, 3+C4 / 1 / 3.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 아군 유니트가 모두 소멸되 / 고 | activated | ∅ | ∅ | all_allies | other | remove_from_field=all;mode=소멸 | instant | low | 소멸은 일반 파괴와 동일한지 원문 설명에 없음
  - r2 | 소멸된 유니트 수만큼 / 스켈론이 소환된다. | activated | 소멸한 아군 유닛 수만큼 | ∅ | ally_empty_slot | create_card | card=스켈톤;count=소멸 유닛 수 | instant | medium | 소환 위치는 원문에 명시되지 않음; 원문 능력 표기는 '스켈톤', 설명의 카드 이름은 '스켈톤'

### X02927 | 거인의봉인 | 마법 | 카드 1장
- 효과문: HP6 이상인 적 필드 유닛 / 전체 ap=*0 후 변동된 수 / 치의 절반(내림)만큼 대상 / 유닛에게 HP 데미지.
- 능력_규칙설명: ▶ * 기호가 부여되면 외부 요인에 능력치 변동 없음.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | HP6 이상인 적 필드 유닛 / 전체 ap=*0 후 | activated | HP ≥ 6 | ∅ | all_enemies | set_symbol | ap=*0 | n_turns:1 | high | * 부여 시 외부 요인으로 능력치 변동 없음; 기간정리1210:R2/Q3
  - r2 | 변동된 수 / 치의 절반(내림)만큼 대상 / 유닛에게 HP 데미지. | activated | HP ≥ 6; AP 기호 변경 후 | ∅ | all_enemies | deal_damage | hp=floor(변동된 AP 수치/2) | instant | low | '변동된 수치'가 AP의 기존 수치인지 다른 값인지 원문만으로 확정 불가

### X02937 | 섀도우비스트 | 마법 | 카드 1장
- 효과문: 적군아군의 모든 유니트는 / 야수 유닛 수만큼 아군과 / 적군의 HP감소.
- 능력_규칙설명: ▶ HP 데미지/감소 : DP 수치와 관계없이 HP 감소.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 적군아군의 모든 유니트는 야수 유닛 수만큼 아군과 | activated | ∅ | ∅ | all_allies | deal_damage | hp=-(아군·적군 야수 유닛 수) | instant | medium | HP 감소는 DP와 관계없이 직접 적용; 재검수 확인
  - r2 | 야수 유닛 수만큼 아군과 적군의 HP감소. | activated | ∅ | ∅ | all_enemies | deal_damage | hp=-(아군·적군 야수 유닛 수) | instant | medium | HP 감소는 DP와 관계없이 직접 적용; 재검수 확인

### X02938 | 해골투척 | 마법 | 카드 1장
- 효과문: 아군 핸드 유닛 1 소멸시킨 / 후 남은 아군 핸드 카드 수 / 만큼 적 전체 HP 데미지를 / 준 후 소멸 카드 3레벨 이상 / 이면 아군 필드 아이템을 / 장착하지 않은 유닛 1에게 / "스켈톤몸통" 아이템 장착
- 능력_규칙설명: ★ 연계카드 : 해골의손길. / ▶ HP 데미지/감소 : DP 수치와 관계없이 HP 감소.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 아군 핸드 유닛 1 소멸시킨 | activated | ∅ | ∅ | ally_hand_unit_one | other | remove_from_hand=소멸 | instant | low | 소멸은 파괴·소각과 별도 동작인지 원문만으로 확정 불가
  - r2 | 후 남은 아군 핸드 카드 수 / 만큼 적 전체 HP 데미지를 / 준 후 | activated | 아군 핸드 유닛 1 소멸 후 | ∅ | all_enemies | deal_damage | hp=남은 아군 핸드 카드 수 | instant | high | 능력 규칙 설명: HP 데미지는 DP와 관계없이 HP 감소
  - r3 | 소멸 카드 3레벨 이상 / 이면 아군 필드 아이템을 / 장착하지 않은 유닛 1에게 / "스켈톤몸통" 아이템 장착 | activated | 소멸시킨 핸드 유닛 레벨 ≥ 3; 아이템 미장착 | ∅ | ally_field_unit_1 | equip_card | card=스켈톤몸통 | while_equipped | medium | ∅

### X02941 | 샌드트랩 | 마법 | 카드 1장
- 효과문: 아군의 빈 공간수 만큼의 / 적군 유니트에게 HP-3
- 능력_규칙설명: ▶ HP 데미지/감소 : DP 수치와 관계없이 HP 감소.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 아군의 빈 공간수 만큼의 / 적군 유니트에게 HP-3 | activated | 대상 수=min(아군 빈 공간 수, 적 유닛 수) | ∅ | all_enemies | deal_damage | hp=3;count=아군 빈 공간 수 | instant | medium | 빈 공간 수보다 적군 유닛 수가 적으면 존재하는 적군 유닛에만 적용

### X02956 | 성벽돌파 | 마법 | 카드 1장
- 효과문: 아군 장비능력 유니트가 / 둘 이상이면 유니트 둘은 / AP=*0이 되고 적군 유니트 / 하나는 파괴된다
- 능력_규칙설명: ▶ * 기호가 부여되면 외부 요인에 능력치 변동 없음. / ▶ 파괴 : 해당 카드 소각장 이동, HP=0 처리이므로 ▲*HP는 파괴 안됨.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 아군 장비능력 유니트가 / 둘 이상이면 유니트 둘은 / AP=*0이 되고 | activated | 아군 장비능력 유닛 수 ≥ 2 | ∅ | ally_field_unit_1 | set_symbol | ap=*0 | n_turns:1 | medium | 대상 둘은 필드 앞쪽의 장비능력 유닛 우선으로 해석; 기간정리1210:R2/Q3
  - r2 | AP=*0이 되고 | activated | 아군 장비능력 유닛 수 ≥ 2 | ∅ | ally_field_unit_2 | set_symbol | ap=*0 | n_turns:1 | medium | 대상 둘은 필드 앞쪽의 장비능력 유닛 우선으로 해석; 기간정리1210:R2/Q3
  - r3 | 적군 유니트 / 하나는 파괴된다 | activated | 아군 장비능력 유닛 수 ≥ 2 | ∅ | enemy_field_unit_1 | destroy | count=1 | instant | high | ∅

### X02959 | 리빙데드 | 마법 | 카드 1장
- 효과문: 아군 시체 2장씩 소각후 / 데드워커 1장을 적군 필드 / 와 아군 필드의 맨 뒤부터 / 1장씩 번갈아 소환시킨다.
- 능력_규칙설명: ★ 데드워커 : ●○, 일반공격, 장비, 2+4C1 / 1 / 3. / ▶ 행동불능된 카드 앞에 소환 마법이 있는 경우 소환되는 유닛도 행동불능 (FAQ참조).
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 아군 시체 2장씩 소각후 | activated | 아군 시체 2장당 | ∅ | ally_discard_pile | other | remove_from_discard=2;type=unit | instant | low | 시체가 소각장 유닛 카드인지, 제거 순서가 무엇인지 원문만으로 확인 불가
  - r2 | 데드워커 1장을 적군 필드 | activated | 아군 시체 2장 소각당 1장 | ∅ | enemy_field_unit_1 | create_card | card=데드워커;count=1;position=맨 뒤 | instant | medium | 적군 필드 맨 뒤부터 아군 필드 맨 뒤와 번갈아 소환
  - r3 | 와 아군 필드의 맨 뒤부터 | activated | 아군 시체 2장 소각당 1장 | ∅ | ally_field_unit_1 | create_card | card=데드워커;count=1;position=맨 뒤 | instant | medium | 적군 필드와 아군 필드 맨 뒤부터 1장씩 번갈아 소환; 행동불능된 카드 앞에 소환 마법이 있으면 소환 유닛도 행동불능

### X02961 | 핸드컷팅 | 마법 | 카드 1장
- 효과문: 아군 장비 3lv이상 유닛1은 / AP=*0, HP-1. 다음 위치에 / 데스핸드 2장 소환.
- 능력_규칙설명: ★ 데스핸드 : ●, 일반공격, 마법, 3+2C1 / 0 / 2-C1. / ▶ 행동불능된 카드 앞에 소환 마법이 있는 경우 소환되는 유닛도 행동불능 (FAQ참조). / ▶ * 기호가 부여되면 외부 요인에 능력치 변동 없음.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 아군 장비 3lv이상 유닛1은 | activated | 장비능력; 레벨 ≥ 3 | ∅ | ally_field_unit_1 | set_symbol | ap=*0 | n_turns:1 | high | 기간정리1210:R2/Q3
  - r2 | AP=*0, HP-1. | activated | 장비능력; 레벨 ≥ 3 | ∅ | ally_field_unit_1 | modify_stats | hp=-1 | n_turns:1 | medium | ∅
  - r3 | 다음 위치에 / 데스핸드 2장 소환. | activated | 앞 행 조건 충족 | ∅ | ally_empty_slot | create_card | card=데스핸드;count=2;position=next_location | instant | high | 다음 위치 소환은 해당 위치 카드의 행동 상태를 물려받음

### X02964 | 백드래프트 | 마법 | 카드 1장
- 효과문: 아군의 남은 불소울만큼 / 적군의 맨마지막 유니트 / 부터의HP를 단계별감소
- 능력_규칙설명: ▶ 불소울1 : 불유소울1 + 무소울1 (유소울과 무소울 모두 필요). / ▶ 발동 후 남은 불소울 전부 제거.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 아군의 남은 불소울만큼 적군의 맨마지막 유니트 | activated | 아군 남은 불소울 수 | ∅ | last_enemy_field_unit | deal_damage | staged=아군 남은 불소울 수;from=적 필드 맨 뒤 | instant | medium | 단계별 분배는 방체 단계별 데미지 규칙에 따름; 재검수 수정
  - r2 | 발동 후 남은 불소울 전부 제거. | activated | ∅ | ∅ | own_player | remove_soul | type=불소울;count=남은 불소울 전체 | instant | high | 재검수 확인

### X02967 | 소울드레인 | 마법 | 카드 1장
- 효과문: 아군 1의 유지비로 적 1 HP / 는 감소시킨 후 감소된만큼 / 아군 1 HP가 증가한다.
- 능력_규칙설명: ▶ 유지비 : ○으로 표시, 소울코스트마다 유지비만큼 무소울 지불, 남은 소울 부족시 대신 덱/라이프 소모.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 아군 1의 유지비로 적 1 HP / 는 감소시킨 후 | activated | ∅ | ∅ | enemy_field_unit_1 | deal_damage | hp=아군 필드 유닛 1의 유지비 | instant | medium | 유지비는 소울코스트마다 지불하는 무소울 수
  - r2 | 감소된만큼 / 아군 1 HP가 증가한다. | activated | 앞 행에서 감소한 HP만큼 | ∅ | ally_field_unit_1 | modify_stats | hp=+(실제 감소된 HP) | n_turns:1 | medium | 기간정리1210:R2/Q3

### X02970 | 피의굶주림 | 마법 | 카드 1장
- 효과문: 아군 유니트 각각 AP는 / 유지비만큼 증가, 유지비 / 만큼 유소울 증가
- 능력_규칙설명: ▶ 유지비 : ○으로 표시, 소울코스트마다 유지비만큼 무소울 지불, 남은 소울 부족시 대신 덱/라이프 소모.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 아군 유니트 각각 AP는 / 유지비만큼 증가, | activated | ∅ | ∅ | all_allies | modify_stats | ap=+각 유닛의 유지비 | n_turns:1 | high | 기간정리1210:R2/Q3
  - r2 | 유지비 / 만큼 유소울 증가 | activated | ∅ | ∅ | all_allies | other | 각 유닛의 유소울을 유지비만큼 증가 | n_turns:1 | low | 유닛별 유소울 증가를 실행 DB operation으로 표현할 허용값이 없음; 기간정리1210:R2/Q3

### X02974 | 마법복제 | 마법 | 카드 1장
- 효과문: 아군 필드 다음 위치 마법 / 이 마법복제가 아니고 덱포 / 인트가 50포인트미만이면 / 아군 필드 다음 위치에 복 / 사하여 생성한다.
- 능력_규칙설명: ▶ 아군 필드 빈공간이 없을 경우 복사되지 않음.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 아군 필드 다음 위치 마법 / 이 마법복제가 아니고 덱포 / 인트가 50포인트미만이면 / 아군 필드 다음 위치에 복 / 사하여 생성한다. | activated | 다음 위치 카드가 마법복제가 아님; 덱 포인트 < 50 | ∅ | ally_empty_slot | create_card | card=아군 필드 다음 위치의 마법 복사본;count=1;position=next_location | instant | medium | 아군 필드 빈 공간이 없으면 복사되지 않음

### X02977 | 먹이주기 | 마법 | 카드 1장
- 효과문: 아군 야수 AP,HP,코인수에 / 마법, 장비의 수를 더한다. / 코인은 5개까지만 상승.
- 능력_규칙설명: ▶ 코인 : 5C3일때 코인수=3, 코인수치=5, 이때 코인이 3개 돌고 모두 앞면일 경우 5+5+5=15의 결과가 나옴 (코인의 최대수는 5이고 최대수치는 9).
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 아군 야수 AP,HP,코인수에 | activated | 야수능력 | ∅ | all_allies | modify_stats | ap=+(아군 마법·장비 카드 수);hp=+(아군 마법·장비 카드 수) | n_turns:1 | medium | 기간정리1210:R2/Q3
  - r2 | 마법, 장비의 수를 더한다. | activated | 야수능력 | ∅ | all_allies | modify_coin | coin_count=+(아군 마법·장비 카드 수);max=5 | n_turns:1 | medium | 코인 수는 최대 5개까지만 증가; 기간정리1210:R2/Q3

### X02981 | 플라워샤워 | 마법 | 카드 1장
- 효과문: 남은 숲소울마다 아군코인 / 확률 10% 상승, 적군 10% / 감소한다.(남은소울 소각)
- 능력_규칙설명: ▶ 숲소울1 : 숲유소울1 + 무소울1 (유소울과 무소울 모두 필요).
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 남은 숲소울마다 아군코인 / 확률 10% 상승, | activated | 남은 숲소울 수 | ∅ | all_allies | modify_coin | coin_probability=+(남은 숲소울 수×10%) | n_turns:1 | medium | 기간정리1210:R2/Q3
  - r2 | 적군 10% / 감소한다. | activated | 남은 숲소울 수 | ∅ | all_enemies | modify_coin | coin_probability=-(남은 숲소울 수×10%) | n_turns:1 | medium | 기간정리1210:R2/Q3
  - r3 | (남은소울 소각) | activated | ∅ | ∅ | own_player | remove_soul | type=숲소울;count=남은 숲소울 전체 | instant | high | 숲소울은 숲유소울과 무소울로 구성

### X02987 | 무기복제 | 마법 | 카드 1장
- 효과문: 적군 첫째 유니트의 AP가 / 적군 전체의 *AP가 된다.
- 능력_규칙설명: ▶ * 기호가 부여되면 외부 요인에 능력치 변동 없음.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 적군 첫째 유니트의 AP가 / 적군 전체의 *AP가 된다. | activated | ∅ | ∅ | all_enemies | other | AP를 적군 첫째 유닛의 AP 기준 *AP로 변경 | n_turns:1 | low | *AP가 전체 적군에게 어떤 방식으로 부여되는지 원문만으로 명확하지 않음; 기간정리1210:R2/Q3

### X02989 | 골렘소환 | 마법 | 카드 1장
- 효과문: 아군 LP 2마다 1마리의 스 / 톤골렘을 다음 위치에 소환 / 한다. 아군 다음턴 LP=0.
- 능력_규칙설명: ★ 스톤골렘 : ●●●○, 석화공격, 야수, 1+C5 / 4 / 1. / ▶ 행동불능된 카드 앞에 소환 마법이 있는 경우 소환되는 유닛도 행동불능 (FAQ참조).
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 아군 LP 2마다 1마리의 스 / 톤골렘을 다음 위치에 소환 | activated | 아군 LP 2당 1마리 | ∅ | ally_empty_slot | create_card | card=스톤골렘;count=floor(아군 LP/2);position=next_location | instant | high | 다음 위치 소환은 해당 위치 카드의 행동 상태를 물려받음
  - r2 | 아군 다음턴 LP=0. | turn_start | 다음 턴 | ∅ | own_player | other | LP=0으로 설정 | instant | low | LP를 0으로 설정하는 전용 operation이 허용 목록에 없음

### X02991 | 사막의갈증 | 마법 | 카드 1장
- 효과문: 유지비가 2개 이상인 / 적군은 AP, HP -2 가 된다.
- 능력_규칙설명: ▶ 유지비 : ○으로 표시, 소울코스트마다 유지비만큼 무소울 지불, 남은 소울 부족시 대신 덱/라이프 소모.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 유지비가 2개 이상인 / 적군은 | activated | 유지비 ≥ 2 | ∅ | all_enemies | modify_stats | ap=-2 | n_turns:1 | high | ∅
  - r2 | AP, HP -2 가 된다. | activated | 유지비 ≥ 2 | ∅ | all_enemies | modify_stats | hp=-2 | n_turns:1 | medium | 원문에 직접 HP 데미지 설명 없음

### X03000 | 슬라임번식 | 마법 | 카드 1장
- 효과문: 아군 필드 유닛 1이 에피소 / 드 슬라임이면 아군필드 빈 / 공간 전체에 복사하여 생성 / ※ 대상이 에피소드 슬라임 / 아니고 4레벨이하 슬라임종 / 족이면 소환수 1,2로 변경 / (장착아이템 아쿠아봉교체)
- 능력_규칙설명: ※ 해당 마법에서 안내하는 슬라임은 에피소드 슬라임만 적용됩니다. / ★ 슬라임 : ●, 재생능력, 야수, 2×C2 / 2×C2 / 2×C2. / ▶ 슬라임을 필드 빈공간 전체에 복사. / ▶ 슬라임 이외의 유닛이 복사시, 해당 유닛이 아이템을 장착하고 있으면 복사되는 유닛의 장착 아이템을 아쿠아봄으로 변경. / ★ 아쿠아봄 : 자폭공격 +1/0/+1 HC+2
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 아군필드 빈 / 공간 전체에 복사하여 생성 | activated | 아군 유닛 1이 에피소드 슬라임 | ∅ | ally_empty_slot | create_card | card=에피소드 슬라임 복사본;count=모든 빈 공간 | instant | medium | 에피소드 슬라임 조건; 빈 공간 전체에 복사. 장착 아이템은 아쿠아봄으로 변경
  - r2 | 대상이 에피소드 슬라임 / 아니고 4레벨이하 슬라임종 / 족이면 소환수 1,2로 변경 | activated | 대상이 에피소드 슬라임이 아닌 4레벨 이하 슬라임 종족 | ∅ | other | other | 소환수 1,2로 변경; 상세 적용 규칙 불명 | instant | low | 효과문에는 4레벨 이하 슬라임 종족이면 소환수 1,2로 변경이라고 되어 있으나 능력 규칙 설명은 에피소드 슬라임만 적용이라고 기재하여 보류
  - r3 | (장착아이템 아쿠아봉교체) | activated | 복사 대상에 장착 아이템이 있음 | ∅ | ally_empty_slot | equip_card | card=아쿠아봄 | while_equipped | medium | 복사되는 유닛의 장착 아이템을 아쿠아봄으로 변경

### X03004 | 피의주술 | 마법 | 카드 1장
- 효과문: 아군 각 유니트의 보유코인 / 을 각자 AP에 더한후 + 을 / 부여한다.
- 능력_규칙설명: ▶ * 기호가 부여되면 외부 요인에 능력치 변동 없음.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 아군 각 유니트의 보유코인 / 을 각자 AP에 더한후 | activated | ∅ | ∅ | all_allies | modify_stats | ap=+(각 유닛의 보유 코인 수) | n_turns:1 | medium | 기간정리1210:R2/Q3
  - r2 | + 을 / 부여한다. | activated | ∅ | ∅ | all_allies | set_symbol | ap=+ | n_turns:1 | medium | + 기호가 AP에 부여되는 것으로 해석; 기간정리1210:R2/Q3

### X03007 | 폭우 | 마법 | 카드 1장
- 효과문: 적군의 다음턴 소울 생성을 / 모두 물소울로 바꾼다.
- 능력_규칙설명: ▶ 마법 발동 후 상대의 2차 강화능력(소울생성) 발동 안함.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 적군의 다음턴 소울 생성을 / 모두 물소울로 바꾼다. | activated | 적군 다음 턴 소울 생성 | ∅ | enemy_player | convert_soul | from=다음 턴 생성 소울;to=물소울 | instant | medium | 능력 규칙 설명: 마법 발동 후 상대의 2차 강화능력(소울 생성)은 발동하지 않음

### X03009 | 갑옷의모래화 | 마법 | 카드 1장
- 효과문: DP 1 이상인 적 유닛 DP는 / 00이 된 후 감소된만큼 HP-
- 능력_규칙설명: ▶ DP에 *,▲ 기호가 있는 경우, DP 감소효과는 적용되지 않지만 DP 수치와 0의 차이만큼의 HP 데미지는 적용.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | DP 1 이상인 적 유닛 DP는 / 00이 된 후 | activated | DP ≥ 1; DP 기호에 * 또는 ▲ 없음 | ∅ | all_enemies | set_stats | dp=0 | n_turns:1 | medium | DP에 * 또는 ▲ 기호가 있으면 DP 감소 효과가 적용되지 않음; 기간정리1210:R2/Q3
  - r2 | 감소된만큼 HP- | activated | DP ≥ 1 | ∅ | all_enemies | deal_damage | hp=기존 DP와 0의 차이 | instant | medium | 능력 규칙 설명: DP에 * 또는 ▲가 있어도 DP 수치와 0의 차이만큼 HP 데미지는 적용

### X03014 | 장비의유리화 | 마법 | 카드 1장
- 효과문: 아군 남은 물소울로 적전체 / DP를 감소시킨다.
- 능력_규칙설명: ▶ 물소울1 : 물유소울1 + 무소울1 (유소울과 무소울 모두 필요).
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 아군 남은 물소울로 적전체 / DP를 감소시킨다. | activated | 아군 남은 물소울 수 | ∅ | all_enemies | modify_stats | dp=-(아군 남은 물소울 수) | n_turns:1 | medium | 남은 물소울 수만큼 적 전체 DP 감소. 남은 소울을 실제로 소모하는지는 원문에 별도 표기 없음; 기간정리1210:R2/Q3

### X03017 | 표류 | 마법 | 카드 1장
- 효과문: 적군 맨마지막 유니트 1을 / 상대 핸드로 돌려보낸다. / 아이템은 소각장으로 간다.
- 능력_규칙설명: ▶ 상대 핸드 빈공간이 없으면 적 필드 맨 뒤 유닛 파괴.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 적군 맨마지막 유니트 1을 / 상대 핸드로 돌려보낸다. | activated | 적 핸드 빈 공간 있음 | ∅ | last_enemy_field_unit | move_card | destination=enemy_hand | instant | high | ∅
  - r2 | 아이템은 소각장으로 간다. | activated | 앞 행 카드에 장착 아이템이 있음 | ∅ | last_enemy_field_unit | other | remove_equipped_items=discard_pile | instant | medium | 아이템을 소각장으로 이동하는 전용 operation 없음
  - r3 | 상대 핸드 빈공간이 없으면 적 필드 맨 뒤 유닛 파괴. | activated | 적 핸드 빈 공간 없음 | ∅ | last_enemy_field_unit | destroy | count=1 | instant | high | ∅

### X03022 | 흉내내기 | 마법 | 카드 1장
- 효과문: 아군 장비, 마법 1유닛의 / 기술,AP,코인수를 아군 / 야수전체에게 부여한다.
- 능력_규칙설명: ★ 연계카드 : 조련. / ▶ 부여 : 대상과 동일하게 변경. / ▶ 아군 필드 야수 유닛 전체가 장비/마법능력 유닛1과 동일한 AP, 코인, 특수기술이 됨.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 아군 장비, 마법 1유닛의 / 기술, | activated | 야수능력 | ∅ | all_allies | replace_skill | skill=아군 장비·마법 유닛 1의 특수기술 | n_turns:1 | medium | 대상 아군 야수 유닛 전체; 기간정리1210:R2/Q3
  - r2 | AP,코인수를 아군 / 야수전체에게 부여한다. | activated | 야수능력 | ∅ | all_allies | set_stats | ap=아군 장비·마법 유닛 1의 AP | n_turns:1 | medium | 기간정리1210:R2/Q3
  - r3 | 코인수를 아군 / 야수전체에게 부여한다. | activated | 야수능력 | ∅ | all_allies | modify_coin | coin_count=아군 장비·마법 유닛 1의 코인 수 | n_turns:1 | medium | 능력 규칙 설명: 대상 야수 유닛 전체가 해당 유닛과 동일 AP·코인·특수기술이 됨; 기간정리1210:R2/Q3

### X03035 | 넝쿨재배 | 마법 | 카드 1장
- 효과문: 아군필드 "넝쿨숲" 1 파괴 / 아군유닛 수만큼 다음 위치 / 에 "빈+야수고삐" 소환
- 능력_규칙설명: ★ 빈 : ●●, 약화공격, 야수, 1+C2 / 0 / 3+C2. / ★ 야수고삐 : 약화공격기술 +3 / 0 / +1. / ▶ 행동불능된 카드 앞에 소환 마법이 있는 경우 소환되는 유닛도 행동불능 (FAQ참조).
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 아군필드 "넝쿨숲" 1 파괴 | activated | ∅ | ∅ | ally_backfield_terrain | destroy | card=넝쿨숲;count=1 | instant | high | ∅
  - r2 | 아군유닛 수만큼 다음 위치 / 에 "빈+야수고삐" 소환 | activated | 아군 유닛 수 | ∅ | ally_empty_slot | create_card | card=빈;count=아군 유닛 수;position=next_location | instant | high | 다음 위치 소환은 행동 상태를 물려받음
  - r3 | "빈+야수고삐" 소환 | activated | 방금 소환한 빈 | ∅ | all_allies | equip_card | card=야수고삐 | while_equipped | medium | 소환된 빈 전체에 야수고삐 장착

### X03037 | 유적지의석상 | 마법 | 카드 1장
- 효과문: "스톤골렘+골렘의심장"을 / 다음 위치에 2장 소환 후 / 소환수만큼 지형파괴 / ※ 아군 필드 유닛 모두 골 / 렘종족이면 지형파괴수 -1
- 능력_규칙설명: ★ 스톤골렘 : ●●●○, 석화공격, 야수, 1+C5 / 4 / 1. / ★ 골렘의심장 : 0 / 0 / +3. / ★ 연계카드 : 유적부활. / ▶ 행동불능된 카드 앞에 소환 마법이 있는 경우 소환되는 유닛도 행동불능 (FAQ참조). / ▶ 파괴 : 해당 카드 소각장 이동.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | "스톤골렘+골렘의심장"을 | activated | ∅ | ∅ | ally_empty_slot | create_card | card=스톤골렘;count=1;position=next_location | instant | medium | 골렘의심장은 스톤골렘에 부여되는 카드로 처리
  - r2 | 다음 위치에 2장 소환 후 | activated | 방금 소환한 스톤골렘 | ∅ | ally_field_unit_1 | equip_card | card=골렘의심장 | while_equipped | medium | 소환한 스톤골렘에 골렘의심장을 장착하는 것으로 해석
  - r3 | 소환수만큼 지형파괴 | activated | 아군 필드 유닛 모두 골렘종족이 아님 | ∅ | ally_backfield_terrain | destroy | count=소환수 | instant | medium | ∅
  - r4 | 아군 필드 유닛 모두 골 / 렘종족이면 지형파괴수 -1 | activated | 아군 필드 유닛 전체가 골렘종족 | ∅ | ally_backfield_terrain | destroy | count=소환수-1 | instant | medium | ∅

### X03038 | 드래곤슬라이 | 마법 | 카드 1장
- 효과문: 아군1의 레벨과 같거나 / 높은 적군1 파괴, 아군1은 / 행동불능이 된다.
- 능력_규칙설명: ★ 연계카드 : 사전연습. / ▶ 파괴 : 해당 카드 소각장 이동, HP=0 처리이므로 ▲*HP는 파괴 안됨.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 아군1의 레벨과 같거나 / 높은 적군1 파괴, | activated | 적군 유닛 1 레벨 ≥ 아군 유닛 1 레벨 | ∅ | enemy_field_unit_1 | destroy | count=1 | instant | high | ∅
  - r2 | 아군1은 / 행동불능이 된다. | activated | 적군 유닛 1 파괴 조건 충족 | ∅ | ally_field_unit_1 | other | action=불능 | instant | medium | 행동불능 상태를 부여하는 전용 operation이 허용 목록에 없음

### X03044 | 기술전수 | 마법 | 카드 1장
- 효과문: 아군1의 기술과 코인수치를 / 아군 2,3 에게 부여한다.
- 능력_규칙설명: ▶ 아군2,3의 기술과 코인수가 아군1과 동일하게 변경.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 아군1의 기술과 | activated | ∅ | ∅ | ally_field_unit_2 | replace_skill | skill=아군 유닛 1의 특수기술 | n_turns:1 | high | 기간정리1210:R2/Q3
  - r2 | 코인수치를 / 아군 2,3 에게 부여한다. | activated | ∅ | ∅ | ally_field_unit_3 | replace_skill | skill=아군 유닛 1의 특수기술 | n_turns:1 | high | 기간정리1210:R2/Q3
  - r3 | 아군1의 기술과 코인수치를 / 아군 2, | activated | ∅ | ∅ | ally_field_unit_2 | modify_coin | coin_value=아군 유닛 1의 코인 수치 | n_turns:1 | medium | 코인 수치를 동일하게 설정; 기간정리1210:R2/Q3
  - r4 | 3 에게 부여한다. | activated | ∅ | ∅ | ally_field_unit_3 | modify_coin | coin_value=아군 유닛 1의 코인 수치 | n_turns:1 | medium | 코인 수치를 동일하게 설정; 기간정리1210:R2/Q3

### X03049 | 메두사목베기 | 마법 | 카드 1장
- 효과문: 아군 마법능력 유닛1 파괴. / 파괴된 유닛의 레벨 이하인 / 적군은 AP=+0, DP+1
- 능력_규칙설명: ▶ * 기호가 부여되면 외부 요인에 능력치 변동 없음.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 아군 마법능력 유닛1 파괴. | activated | 마법능력 | ∅ | ally_field_unit_1 | destroy | count=1 | instant | high | ∅
  - r2 | 파괴된 유닛의 레벨 이하인 / 적군은 AP=+0, | activated | 적군 레벨 ≤ 파괴된 아군 유닛 레벨 | ∅ | all_enemies | set_symbol | ap=+0 | n_turns:1 | medium | 능력 규칙 설명의 * 기호 안내는 있으나 +0 기호의 구체 의미는 확인 필요; 기간정리1210:R2/Q3
  - r3 | DP+1 | activated | 적군 레벨 ≤ 파괴된 아군 유닛 레벨 | ∅ | all_enemies | modify_stats | dp=+1 | n_turns:1 | high | 기간정리1210:R2/Q3

### X03056 | 스틱스의강 | 마법 | 카드 1장
- 효과문: 필드 아군 유닛 모두 소멸, / 소각장 맨 아래부터 소멸한 / 유니트 수만큼 필드로 소환
- 능력_규칙설명: ▶ 소멸 : 해당 카드 소각장 이동.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 필드 아군 유닛 모두 소멸, | activated | ∅ | ∅ | all_allies | destroy | count=all | instant | high | 능력 규칙 설명: 소멸은 해당 카드 소각장 이동
  - r2 | 소각장 맨 아래부터 소멸한 / 유니트 수만큼 필드로 소환 | activated | 앞 행에서 소멸한 유닛 수 | ∅ | ally_empty_slot | move_card | from=아군 소각장 맨 아래부터;count=소멸 유닛 수;destination=아군 필드 | instant | medium | 소각장 맨 아래가 첫 번째 파괴된 유닛

### X03064 | 탐욕 | 마법 | 카드 1장
- 효과문: 아군 1의 아이템이 적군 전 / 체에 장착된다. 아군 1의 / 아이템은 소멸된다.
- 능력_규칙설명: ▶ 이미 아이템이 장착된 적 필드 유닛에게는 효과 없음.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 아군 1의 아이템이 적군 전 / 체에 장착된다 | activated | 이미 아이템이 장착된 적 필드 유닛 제외 | ∅ | all_enemies | equip_card | card=아군 유닛 1의 장착 아이템;source=아군 유닛 1;destination=각 미장착 적군 유닛 | while_equipped | medium | 여러 적군에게 동일 아이템이 복제 장착되는지, 원본 이동인지 불명
  - r2 | 아군 1의 / 아이템은 소멸된다. | activated | ∅ | ∅ | ally_field_unit_1 | destroy | equipped_item=1 | instant | low | 앞 행의 장착과 소멸 관계 및 처리 순서 확인 필요

### X03065 | 마신소환의식 | 마법 | 카드 1장
- 효과문: 아군 필드 유닛 수만큼 아 / 군 필드 맨 뒤에 데몬 유닛 / 소환 후, 소환 유닛을 제외 / 한 아군 필드 유닛 전체 소 / 환 수+1만큼 HP 데미지.
- 능력_규칙설명: ★ 데몬 : ●●○○○, 일반공격, 장비, 6+C1 / 2-C1 / 6. / ▶ 아군 필드 맨 뒤에 행동 가능으로 소환. / ▶ 소환 후 데미지.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 아군 필드 유닛 수만큼 아 / 군 필드 맨 뒤에 데몬 유닛 / 소환 | activated | ∅ | ∅ | ally_empty_slot | create_card | card=데몬;count=발동 전 아군 필드 유닛 수;position=맨 뒤;action=가능 | instant | high | 소환 후 데미지; 소환 유닛은 행동 가능
  - r2 | 소환 후, 소환 유닛을 제외 / 한 아군 필드 유닛 전체 소 / 환 수+1만큼 HP 데미지. | activated | 앞 행의 소환 후; 데몬 제외 | ∅ | all_allies | deal_damage | hp=소환 수+1 | instant | medium | 소환된 데몬을 제외한 각 아군 유닛에게 적용되는 것으로 해석

### X03066 | 인페르노 | 마법 | 카드 1장
- 효과문: 적 필드 슬롯 1부터 차례대 / 로 4,3,2,3,4 HP 데미지 후 / 아군 핸드/필드 유닛 중 골 / 렘 종족이 가장 많고 발동 / 한 인페르노가 4레벨이상이 / 면 아군덱 맨위에 2레벨 공 / 방턴인 "인페르노"1을 생성.
- 능력_규칙설명: ※ 아군 필드 유닛 1 이상 필요.▶ EP4 스페셜 인페르노스톤과 챕터스페셜 인페르노스톤[N]이 연계가 되는 카드입니다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 적 필드 슬롯 1부터 차례대 / 로 4,3,2,3,4 HP 데미지 | activated | ∅ | ∅ | slot_unit | deal_damage | slot=1..5;hp=[4,3,2,3,4] | instant | high | 슬롯 순서대로 각 해당 수치의 HP 직접 데미지
  - r2 | 아군덱 맨위에 2레벨 공 / 방턴인 "인페르노"1을 생성. | activated | 아군 필드 유닛 1 이상; 아군 핸드/필드 유닛 중 골렘 종족 최다; 발동한 인페르노 레벨 ≥4 | ∅ | own_player | create_card | card=인페르노;level=2;position=아군덱 맨위;action=공방턴 | instant | medium | 카드 생성 조건과 '공방턴'의 정확한 상태 의미 확인 필요

### X03072 | 야수협공 | 마법 | 카드 1장
- 효과문: 아군 야수 유니트 1, 2 AP / 합으로 적 최고 레벨의 HP / 감소후, 야수1, 2 행동불능.
- 능력_규칙설명: ▶ 이미 행동불능인 유닛도 조건의 대상이 됨.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 아군 야수 유니트 1, 2 AP / 합으로 적 최고 레벨의 HP / 감소후 | activated | 아군 야수 유닛 1·2의 AP 합 | ∅ | enemy_field_unit_1 | deal_damage | hp=아군 야수 유닛 1 AP+아군 야수 유닛 2 AP;target=적 최고 레벨 유닛 | instant | medium | 최고 레벨 적이 여럿이면 앞쪽 우선
  - r2 | 야수1, 2 행동불능. | activated | ∅ | ∅ | ally_field_unit_1 | apply_status | status=행동불능;targets=아군 야수 유닛 1,2 | instant | high | 이미 행동불능인 유닛도 대상 조건에 포함

### X03075 | 포식 | 마법 | 카드 1장
- 효과문: 아군 1 파괴. 파괴된 유닛 / 의 HP를 아군 야수능력 / 유닛 1에 더한다.
- 능력_규칙설명: ▶ 파괴 : 해당 카드 소각장 이동, HP=0 처리이므로 ▲*HP는 파괴 안됨.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 아군 1 파괴. | activated | ∅ | ∅ | ally_field_unit_1 | destroy | count=1 | instant | high | 파괴는 소각장 이동; ▲*HP는 파괴되지 않음
  - r2 | 파괴된 유닛 / 의 HP를 아군 야수능력 / 유닛 1에 더한다. | activated | 앞 행에서 파괴된 아군 유닛의 HP | ∅ | ally_field_unit_1 | modify_stats | hp=+(파괴된 아군 유닛의 HP) | n_turns:1 | medium | 대상은 아군 야수능력 유닛 1; 기간정리1210:R2/Q3

### X03076 | 야수포획 | 마법 | 카드 1장
- 효과문: 아군 필드 장비1 레벨이하 / 적 필드 야수1 다음위치 이 / 동 / 아군필드 전체 야수조 / 련,제압,숙련기술이면 적 / 최고레벨 야수1 아군 다음 / 위치 이동 후 적 야수제외 / 최고레벨1 야수화 3턴부여.
- 능력_규칙설명: ▶ 아군유닛 전체 야수조련,제압,숙련기술이면 적 최고레벨 야수1 아군 다음 위치 이동 후 적 야수제외 최고레벨1 야수화 3턴부여로 마법 효과 교체 / ★ 야수화 상태 : 야수능력으로 변경. / ※ By - GSBATTLE.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 아군 필드 장비1 레벨이하 / 적 필드 야수1 다음위치 이 / 동 | activated | 적 야수 레벨 ≤ 아군 장비능력 유닛 1 레벨 | ∅ | enemy_field_unit_1 | move_card | destination=아군 필드 다음 위치;position=next_location | instant | medium | 다음 위치의 정확한 탐색 기준은 원문에 상세하지 않음
  - r2 | 아군필드 전체 야수조 / 련,제압,숙련기술이면 적 / 최고레벨 야수1 아군 다음 / 위치 이동 후 | activated | 아군 유닛 전체가 야수조련·제압·숙련 기술 보유 | ∅ | enemy_field_unit_1 | move_card | destination=아군 필드 다음 위치;condition=최고 레벨 야수;exclude=앞서 이동한 야수 | instant | medium | 능력 규칙 설명의 대체 효과 문구를 적용
  - r3 | 적 야수제외 / 최고레벨1 야수화 3턴부여. | activated | 아군 유닛 전체가 야수조련·제압·숙련 기술 보유; 앞서 이동한 야수 제외 | ∅ | all_enemies | apply_status | status=야수화;target=최고 레벨 유닛 1 | n_turns:3 | medium | 야수화 상태는 야수능력으로 변경

### X03083 | 거스트윈드 | 마법 | 카드 1장
- 효과문: 적 필드 유닛1부터 차례대 / 로 12 공방체 단계별 데미 / 지를 준다.
- 능력_규칙설명: ▶ 단계별데미지 : 최대 0까지 공방체 단계별 감소, DP 수치 따라 데미지 가감.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 적 필드 유닛1부터 차례대로 12 공방체 단계별 데미지를 준다 | activated | ∅ | ∅ | all_enemies | other | 단계별 데미지 총량=12; AP/DP/HP 단계별 적용 | instant | low | 능력 규칙 설명은 최대 0까지 공방체 단계별 감소 및 DP에 따른 가감만 설명; 단계별 산식·대상 수 미확정

### X03084 | 깊은협곡 | 마법 | 카드 1장
- 효과문: 적 3번 슬롯 카드 소멸. 실 / 패시 1레벨 증가해 핸드 빈 / 공간1에 재생성. / 아군 필 / 드 루도비쿠스, 레스베르크 / 존재시, 발동 후 추가로 적 / 필드 유닛 전체 추락상태를 / 2턴간 부여.
- 능력_규칙설명: ★ 추락 상태 : 상태가 부여된 유닛은 공방체가 절반(내림)으로 감소.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 적 3번 슬롯 카드 소멸. | activated | ∅ | ∅ | slot_card | destroy | slot=3 | instant | high | 소멸은 해당 카드를 소각장으로 이동
  - r2 | 실 / 패시 1레벨 증가해 핸드 빈 / 공간1에 재생성. | activated | 앞 행의 소멸 실패 | ∅ | other | create_card | card=적 3번 슬롯 카드;level=+1;destination=적 핸드 빈 공간 1 | instant | low | 소멸 실패 조건과 재생성 카드의 소유자·정확한 대상 선택 불명
  - r3 | 적 / 필드 유닛 전체 추락상태를 / 2턴간 부여. | activated | 아군 필드에 루도비쿠스와 레스베르크 존재 | ∅ | all_enemies | apply_status | status=추락 | n_turns:2 | high | 추락 상태: 공방체 절반(내림) 감소

### X03087 | 선더볼트 | 마법 | 카드 1장
- 효과문: 적 남은 무솔 수에 해당하 / 는 적군 대상 1은 HP=1, 감 / 소된 HP수치만큼 대상 1을 / 제외한 적 유닛 전체 HP-
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 적 남은 무솔 수에 해당하 / 는 적군 대상 1은 HP=1 | activated | 대상 슬롯/번호=적 남은 무소울 수 | ∅ | enemy_field_unit_1 | set_stats | hp=1 | n_turns:1 | medium | 무소울 수에 해당하는 적군 대상 1의 정확한 슬롯 선택 규칙은 미확정; 기간정리1210:R2/Q3
  - r2 | 감 / 소된 HP수치만큼 대상 1을 / 제외한 적 유닛 전체 HP- | activated | 앞 행에서 감소된 HP 수치 | ∅ | all_enemies | deal_damage | hp=앞 행 적용 전 대상 1의 HP-1;exclude=대상 1 | instant | medium | 원문 끝이 잘려 있어 보이는 효과만 반영

### X03089 | 매직익스플로 | 마법 | 카드 1장
- 효과문: 발동 카드를 제외한 아군 / 마법카드의 레벨 합만큼 적 / 유닛 HP감소. 아군 마법 전 / 체 소멸.
- 능력_규칙설명: ▶ 적 필드 유닛 전체 HP 데미지 : DP 수치와 관계없이 HP 감소.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 발동 카드를 제외한 아군 / 마법카드의 레벨 합만큼 적 / 유닛 HP감소 | activated | ∅ | ∅ | all_enemies | deal_damage | hp=발동 카드 제외 아군 마법 카드 레벨 합 | instant | high | 능력 규칙 설명: 적 필드 유닛 전체 HP 데미지, DP와 무관
  - r2 | 아군 마법 전 / 체 소멸 | activated | ∅ | ∅ | all_allies | destroy | type=마법 | instant | medium | 발동 카드 제외 조건이 전체 소멸에도 적용되는지는 원문에서 명시되지 않음

### X03093 | 심장꺼내기 | 마법 | 카드 1장
- 효과문: 아군 장비/마법 유닛 HP=1 / 다음 장비/마법 유닛 1에게 / 심장관통단검 장착
- 능력_규칙설명: ★ 심장관통단검 : 치명공격, +1 / 0 / +4
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 아군 장비/마법 유닛 HP=1 | activated | 장비능력 또는 마법능력 | ∅ | all_allies | set_stats | hp=1 | n_turns:1 | high | 기간정리1210:R2/Q3
  - r2 | 다음 장비/마법 유닛 1에게 / 심장관통단검 장착 | activated | 장비능력 또는 마법능력 | ∅ | next_ally_field_unit | equip_card | card=심장관통단검 | while_equipped | medium | 다음 장비/마법 능력 유닛을 순서대로 탐색

### X03095 | 마법성지개방 | 마법 | 카드 1장
- 효과문: 아군 필드 유닛수만큼 적핸 / 드 마법을 적 필드 빈공간 / 수만큼 적필드 맨앞으로 소 / 환한다.
- 능력_규칙설명: ▶ 적 필드 빈 공간이 없을 경우 마법 소환 없음.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 아군 필드 유닛수만큼 적핸 / 드 마법을 적 필드 빈공간 / 수만큼 적필드 맨앞으로 소 / 환한다 | activated | ∅ | ∅ | other | move_card | from=적 핸드 마법;count=min(아군 필드 유닛 수,적 필드 빈 공간 수);destination=적 필드 맨앞 | instant | medium | 적 필드 빈 공간이 없으면 소환 없음; enemy empty slot target 전용 enum 없음
