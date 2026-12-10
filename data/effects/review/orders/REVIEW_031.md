# REVIEW_031 — 효과 35개 재검수 (X02863 ~ X02997, 종류: 마법)

이 작업은 **이미 만들어진 효과 표를 원문과 다시 대조해 틀린 곳을 찾는 일**이다. 새로 분류하는 일이 아니다. 이전 맥락은 없다고 생각하고 아래 순서를 **번호대로** 따른다.

## 순서
1. **`data/effects/review/REVIEW_RULES.md`를 끝까지 읽는다.** 판정 기준·오류 유형·출력 형식이 거기 있다. (읽지 않고 시작하면 결과를 쓸 수 없다.)
2. **`data/effects/orders/LITE_RULES.md`를 끝까지 읽는다.** 허용 값(trigger/target/operation/duration)과 확정 규칙이 거기 있다.
3. 이 파일 아래의 ID 블록을 **위에서부터 하나씩** 읽는다. 블록마다 REVIEW_RULES 3장의 순서(원문 조각 나누기 → 조각마다 대응 줄 찾기 → 줄 점검 → 판정)를 **실제로 수행**한다. 코드·키워드 검색으로 자동 판정하지 않는다.
4. ID마다 판정 한 줄을 `data/effects/review/results/REVIEW_031_verdict.csv`에 쓴다 (OK / FIX / ASK).
5. FIX인 ID는 **그 ID의 줄 전체를 고친 버전**으로 `data/effects/review/results/REVIEW_031_fixrows.csv`에 쓴다 (12열 표준 형식, REVIEW_RULES 6장).
6. 제출 전에 REVIEW_RULES 8장의 자체 점검을 한다.
7. `data/effects/PROGRESS.md` 맨 아래에 한 줄 추가하고, 작업 브랜치 `chatgpt-workspace`에만 저장한다(`main`은 읽기 전용). 그다음 **멈추고** 보고한다. 다음 주문서는 사용자가 지시할 때만 시작한다.

- 결과 파일 1: `data/effects/review/results/REVIEW_031_verdict.csv`
- 결과 파일 2: `data/effects/review/results/REVIEW_031_fixrows.csv` (FIX가 하나도 없으면 헤더만 있는 파일)
- 보고 형식(한 줄): `REVIEW_031 완료. ID 35/35, OK a / FIX b / ASK c, 불확실: X0….`
- 이 파일에 있는 ID만 다룬다. 다른 ID·다른 파일의 내용을 가져와 섞지 않는다.

## 줄 표기법
현재 줄은 `r번호 | source_span | trigger | condition | cost | target | operation | value | duration | confidence | note` 순서다. `∅`는 빈칸이다. 원문의 `/`는 카드 위 줄바꿈 자리이므로 문장을 이어서 읽는다.

---

### X02863 | 해골던지기 | 마법 | 카드 1장
- 효과문: 아군 전체 AP, HP-1 / 적군 전체 HP-아군수
- 능력_규칙설명: ▶ HP데미지 : DP 수치와 관계없이 HP에 직접 데미지.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 아군 전체 AP, HP-1 | activated | ∅ | ∅ | all_allies | modify_stats | ap=-1;hp=-1 | n_turns:1 | high | ∅
  - r2 | 적군 전체 HP-아군수 | activated | ∅ | ∅ | all_enemies | deal_damage | hp=-(아군수) | instant | high | 능력 규칙 설명: HP 데미지는 DP와 관계없이 HP에 직접 적용

### X02868 | 블랙홀 | 마법 | 카드 1장
- 효과문: 아군, 적군 필드 유닛을 / 모두 파괴하고, 아군 백필 / 드 지형 4개 함께 파괴.
- 능력_규칙설명: ▶ 백필드 1번 지형부터 파괴. / ▶ 지형이 4장 미만이여도 발동.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 아군, 적군 필드 유닛을 / 모두 파괴하고 | activated | ∅ | ∅ | all_allies | destroy | count=all | instant | high | ∅
  - r2 | 모두 파괴하고, | activated | ∅ | ∅ | all_enemies | destroy | count=all | instant | high | ∅
  - r3 | 아군 백필 / 드 지형 4개 함께 파괴 | activated | ∅ | ∅ | ally_backfield_terrain | destroy | count=4;order=front_to_back | instant | high | 능력 규칙 설명: 백필드 1번 지형부터 파괴하며 지형이 4장 미만이어도 발동

### X02887 | 어스퀘이크 | 마법 | 카드 1장
- 효과문: 아군 백필드 지형수/2 만큼 / (내림) 적군 유닛 전체의 / HP 감소
- 능력_규칙설명: ▶ HP 데미지/감소 : DP 수치와 관계없이 HP 감소.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 아군 백필드 지형수/2 만큼 / (내림) 적군 유닛 전체의 / HP 감소 | activated | ∅ | ∅ | all_enemies | deal_damage | hp=floor(아군 백필드 지형 수/2) | instant | high | 능력 규칙 설명: HP 데미지는 DP와 관계없이 HP 감소

### X02889 | 토네이도 | 마법 | 카드 1장
- 효과문: 아군, 적군 필드의 2레벨 / 이하 유닛은 모두 파괴.
- 능력_규칙설명: ▶ 파괴 : 해당 카드 소각장 이동, HP=0 처리이므로 ▲*HP는 파괴 안됨.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 아군, | activated | 레벨 ≤ 2 | ∅ | all_allies | destroy | count=all_matching | instant | high | 적군에도 동일 적용; 파괴는 소각장 이동
  - r2 | 적군 필드의 2레벨 / 이하 유닛은 모두 파괴. | activated | 레벨 ≤ 2 | ∅ | all_enemies | destroy | count=all_matching | instant | high | 아군 유닛에도 동일 적용

### X02896 | 격파 | 마법 | 카드 1장
- 효과문: 아군전체에 AP+1을 하고 / 관통공격기술을 부여한다.
- 능력_규칙설명: ★ 관통공격(공격기술) : AP1 이상으로 공격시, 공격한 AP만큼 상대의 DP를 감소시킨다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 아군전체에 AP+1을 하고 | activated | ∅ | ∅ | all_allies | modify_stats | ap=+1 | n_turns:1 | high | 기간정리1210:R2/Q3
  - r2 | 관통공격기술을 부여한다. | activated | ∅ | ∅ | all_allies | grant_skill | skill=관통공격 | n_turns:1 | high | 기술 설명: 공격 시 공격한 AP만큼 상대 DP 감소

### X02898 | 인비즐 | 마법 | 카드 1장
- 효과문: 아군 마법 능력 유니트의 / HP에 * 을 부여하여 파괴되 / 지 않게 한다.
- 능력_규칙설명: ▶ * 기호가 부여되면 외부 요인에 능력치 변동 없음. / ▶ 파괴 : 해당 카드 소각장 이동, HP=0 처리이므로 ▲*HP는 파괴 안됨.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 아군 마법 능력 유니트의 / HP에 * 을 부여하여 파괴되 / 지 않게 한다. | activated | 마법능력 | ∅ | all_allies | set_symbol | hp=* | n_turns:1 | high | 능력 규칙 설명: * 부여 시 외부 요인으로 능력치 변동 없음; HP=0 처리로 파괴되지 않음; 기간정리1210:R2/Q3

### X02899 | 수정구의힘 | 마법 | 카드 1장
- 효과문: 지형이 2개 이상 있을 때 / 사용한 다음턴에 물 속성 / 소울 수를 3개 추가 생성
- 능력_규칙설명: ▶ 물소울1 : 물유소울1 + 무소울1 (유소울과 무소울 모두 필요).
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 지형이 2개 이상 있을 때 / 사용한 다음턴에 물 속성 / 소울 수를 3개 추가 생성 | activated | 지형 ≥ 2; 다음 턴 | ∅ | own_player | generate_soul | type=물소울;count=3;when=next_turn | instant | high | 물소울 1개는 물유소울 1 + 무소울 1 생성

### X02900 | 산불 | 마법 | 카드 1장
- 효과문: 아군 지형을 하나 파괴 / 다음턴 불소울 5개 생성
- 능력_규칙설명: ▶ 불소울1 : 불유소울1 + 무소울1 (유소울과 무소울 모두 필요). / ▶ 파괴할 지형이 없어도 소울 생성 효과는 발동됩니다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 아군 지형을 하나 파괴 | activated | ∅ | ∅ | ally_backfield_terrain | destroy | count=1 | instant | high | ∅
  - r2 | 다음턴 불소울 5개 생성 | activated | 다음 턴 | ∅ | own_player | generate_soul | type=불소울;count=5;when=next_turn | instant | high | 불소울 1개는 불유소울 1 + 무소울 1 생성. 파괴할 지형이 없어도 소울 생성 효과는 발동

### X02903 | 독이빨공격 | 마법 | 카드 1장
- 효과문: 아군 야수 유니트에게 / 치명공격기술을 부여한다.
- 능력_규칙설명: ★ 치명공격(공격기술) : AP1 이상으로 공격시, 상대의 HP=1
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 아군 야수 유니트에게 / 치명공격기술을 부여한다. | activated | 야수능력 | ∅ | all_allies | grant_skill | skill=치명공격 | n_turns:1 | high | 기술 설명: AP 1 이상 공격 시 상대 HP를 1로 설정; 기간정리1210:R2/Q3

### X02905 | 환상용소환 | 마법 | 카드 1장
- 효과문: 적군 프론트필드에 남은공 / 간이 3칸 이상이면 적 전체 / HP-4
- 능력_규칙설명: ▶ HP 데미지/감소 : DP 수치와 관계없이 HP 감소.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 적군 프론트필드에 남은공 / 간이 3칸 이상이면 적 전체 / HP-4 | activated | 적 프론트필드 빈 공간 ≥ 3 | ∅ | all_enemies | deal_damage | hp=4 | instant | high | 능력 규칙 설명: HP 데미지는 DP와 관계없이 HP 감소

### X02907 | 은닉 | 마법 | 카드 1장
- 효과문: 아군 야수 능력은 / 방어무시기술을 가진다.
- 능력_규칙설명: ★ 방어무시(공격기술) : 상대의 DP를 무시하고 HP를 직접 공격한다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 아군 야수 능력은 / 방어무시기술을 가진다. | activated | 야수능력 | ∅ | all_allies | grant_skill | skill=방어무시 | n_turns:1 | high | 기술 설명: 상대 DP를 무시하고 HP 직접 공격; 기간정리1210:R2/Q3

### X02916 | 숲속의대피처 | 마법 | 카드 1장
- 효과문: 아군야수유니트 AP= *0 / HP= * 이 부여된다.
- 능력_규칙설명: ▶ * 기호가 부여되면 외부 요인에 능력치 변동 없음.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 아군야수유니트 AP= *0 | activated | 야수능력 | ∅ | all_allies | set_symbol | ap=*0 | n_turns:1 | high | 기간정리1210:R2/Q3
  - r2 | HP= * 이 부여된다. | activated | 야수능력 | ∅ | all_allies | set_symbol | hp=* | n_turns:1 | high | * 부여 시 외부 요인으로 능력치 변동 없음; 기간정리1210:R2/Q3

### X02918 | 미로생성 | 마법 | 카드 1장
- 효과문: 아군 지형수보다 높은 레벨 / 적군 유니트는 모두 파괴
- 능력_규칙설명: ▶ 파괴 : 해당 카드 소각장 이동, HP=0 처리이므로 ▲*HP는 파괴 안됨.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 아군 지형수보다 높은 레벨 / 적군 유니트는 모두 파괴 | activated | 적군 레벨 > 아군 지형 수 | ∅ | all_enemies | destroy | count=all_matching | instant | high | 파괴는 카드 소각장 이동

### X02920 | 마녀사냥 | 마법 | 카드 1장
- 효과문: 아군 장비능력 유니트가 1 / 이상이면 상대의 마법능력 / 유니트1을 파괴한다.
- 능력_규칙설명: ▶ 파괴 : 해당 카드 소각장 이동, HP=0 처리이므로 ▲*HP는 파괴 안됨.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 상대의 마법능력 / 유니트1을 파괴한다. | activated | 아군 장비능력 유닛 수 ≥ 1; 적 마법능력 | ∅ | enemy_field_unit_1 | destroy | count=1 | instant | high | 마법능력 유닛 1 대상

### X02923 | 검의환영 | 마법 | 카드 1장
- 효과문: 아이템을 착용한 적군의 / 유니트는 자신의 AP만큼 / HP에 데미지를 입는다.
- 능력_규칙설명: ▶ HP 데미지/감소 : DP 수치와 관계없이 HP 감소.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 아이템을 착용한 적군의 / 유니트는 자신의 AP만큼 / HP에 데미지를 입는다. | activated | 아이템 착용 | ∅ | all_enemies | deal_damage | hp=대상 자신의 AP | instant | high | 능력 규칙 설명: HP 데미지는 DP와 관계없이 HP 감소

### X02926 | 넝쿨엉킴 | 마법 | 카드 1장
- 효과문: 상대 유니트 전체의 AP와 / DP에 *을 부여한다.
- 능력_규칙설명: ▶ * 기호가 부여되면 외부 요인에 능력치 변동 없음.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 상대 유니트 전체의 AP와 / DP에 *을 부여한다. | activated | ∅ | ∅ | all_enemies | set_symbol | ap=*;dp=* | n_turns:1 | high | * 부여 시 외부 요인으로 능력치 변동 없음; 기간정리1210:R2/Q3

### X02929 | 13시의저주 | 마법 | 카드 1장
- 효과문: 13턴째에 사용하면 / 아군,적군 모든 유니트가 / 파괴된다.
- 능력_규칙설명: ▶ 파괴 : 해당 카드 소각장 이동, HP=0 처리이므로 ▲*HP는 파괴 안됨. / ▶ 13시의저주는 5글자 마법: 숫자는 2개가 한글자로 처리됩니다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 13턴째에 사용하면 | activated | 게임 13턴째 사용 | ∅ | all_allies | destroy | count=all | instant | high | 적군 유닛에도 동일 적용
  - r2 | 아군,적군 모든 유니트가 / 파괴된다. | activated | 게임 13턴째 사용 | ∅ | all_enemies | destroy | count=all | instant | high | 아군 유닛에도 동일 적용

### X02930 | 정신분열 | 마법 | 카드 1장
- 효과문: 적군의 마법능력 유니트는 / 자신의 AP만큼 HP에 데미 / 지를 받는다.
- 능력_규칙설명: ▶ HP데미지 : DP 수치와 관계없이 HP에 직접 데미지.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 적군의 마법능력 유니트는 / 자신의 AP만큼 HP에 데미 / 지를 받는다. | activated | 마법능력 | ∅ | all_enemies | deal_damage | hp=대상 자신의 AP | instant | high | 능력 규칙 설명: HP 데미지는 DP와 관계없이 HP에 직접 데미지

### X02932 | 시체거름생성 | 마법 | 카드 1장
- 효과문: 아군 LP가 홀수면 다음턴 / 암흑 소울 2개 생성하고, / 짝수면 다음턴 4개 생성. / LP가 0 이면 생성안함.
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 아군 LP가 홀수면 다음턴 / 암흑 소울 2개 생성하고, | turn_start | 아군 LP 홀수; LP ≠ 0 | ∅ | own_player | generate_soul | type=암흑소울;count=2;when=next_turn | instant | high | ∅
  - r2 | 짝수면 다음턴 4개 생성. | turn_start | 아군 LP 짝수; LP ≠ 0 | ∅ | own_player | generate_soul | type=암흑소울;count=4;when=next_turn | instant | high | ∅

### X02935 | 파이어애로우 | 마법 | 카드 1장
- 효과문: 적군 유니트 1, 2의 HP를 / 2 감소시킨다.
- 능력_규칙설명: ▶ HP 데미지/감소 : DP 수치와 관계없이 HP 감소.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 적군 유니트 1, 2의 HP를 / 2 감소시킨다. | activated | ∅ | ∅ | enemy_field_unit_1 | deal_damage | hp=2 | instant | high | 능력 규칙 설명: HP 데미지는 DP와 관계없이 HP 감소
  - r2 | 2의 HP를 / 2 감소시킨다. | activated | ∅ | ∅ | enemy_field_unit_2 | deal_damage | hp=2 | instant | high | ∅

### X02936 | 파이어케이지 | 마법 | 카드 1장
- 효과문: 적군 야수능력 유니트의 / AP와 HP를 2 감소시킨다.
- 능력_규칙설명: ▶ HP 데미지/감소 : DP 수치와 관계없이 HP 감소.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 적군 야수능력 유니트의 / AP와 | activated | 야수능력 | ∅ | all_enemies | modify_stats | ap=-2 | n_turns:1 | high | ∅

### X02940 | 시체소각 | 마법 | 카드 1장
- 효과문: 아군 유니트 1을 파괴후 / 다음턴에 불소울 5개 / 추가 생성한다.
- 능력_규칙설명: ▶ 파괴 : 해당 카드 소각장 이동, HP=0 처리이므로 ▲*HP는 파괴 안됨. / ▶ 불소울1 : 불유소울1 + 무소울1 (유소울과 무소울 모두 필요).
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 아군 유니트 1을 파괴후 | activated | ∅ | ∅ | ally_field_unit_1 | destroy | count=1 | instant | high | ∅
  - r2 | 다음턴에 불소울 5개 / 추가 생성한다. | turn_start | 다음 턴 | ∅ | own_player | generate_soul | type=불소울;count=5;when=next_turn | instant | high | 불소울 1개는 불유소울 1 + 무소울 1 생성

### X02942 | 연속기술부여 | 마법 | 카드 1장
- 효과문: 아군 장비 유닛에게 연속 / 공격기술을 부여한다.
- 능력_규칙설명: ★ 연속공격(공격기술) : AP1 이상으로 공격시, AP1 감소 후 AP×2로 공격한다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 아군 장비 유닛에게 연속 / 공격기술을 부여한다. | activated | 장비능력 | ∅ | all_allies | grant_skill | skill=연속공격 | n_turns:1 | high | 기술 설명: AP 1 이상 공격 시 AP 1 감소 후 AP×2로 공격; 기간정리1210:R2/Q3

### X02946 | 복제공격 | 마법 | 카드 1장
- 효과문: 아군의 첫째 유니트의 / 능력치가 나머지 아군 유니 / 트 2, 3 에게 부여된다.
- 능력_규칙설명: ▶ 부여 : 대상과 동일하게 변경.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 아군의 첫째 유니트의 / 능력치가 나머지 아군 유니 / 트 2, 3 에게 부여된다. | activated | ∅ | ∅ | ally_field_unit_2 | set_stats | ap,dp,hp=아군 유닛 1과 동일 | n_turns:1 | high | 부여: 대상과 동일하게 변경; 기간정리1210:R2/Q3
  - r2 | 3 에게 부여된다. | activated | ∅ | ∅ | ally_field_unit_3 | set_stats | ap,dp,hp=아군 유닛 1과 동일 | n_turns:1 | high | 부여: 대상과 동일하게 변경; 기간정리1210:R2/Q3

### X02950 | 부유방패 | 마법 | 카드 1장
- 효과문: 아군 장비능력 유니트 전체 / AP만큼 DP가 올라가고 AP / 는 *0이 된다.
- 능력_규칙설명: ▶ * 기호가 부여되면 외부 요인에 능력치 변동 없음.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 아군 장비능력 유니트 전체 / AP만큼 DP가 올라가고 | activated | 장비능력 | ∅ | all_allies | modify_stats | dp=+현재 AP | n_turns:1 | high | 기간정리1210:R2/Q3
  - r2 | AP / 는 *0이 된다. | activated | 장비능력 | ∅ | all_allies | set_symbol | ap=*0 | n_turns:1 | high | * 부여 시 외부 요인으로 능력치 변동 없음; 기간정리1210:R2/Q3

### X02958 | 지친그림자 | 마법 | 카드 1장
- 효과문: 적군 유니트 수만큼 다음턴 / 암흑소울이 추가생성 된다.
- 능력_규칙설명: ▶ 암흑소울1 : 암흑유소울1 + 무소울1 (유소울과 무소울 모두 생성).
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 적군 유니트 수만큼 다음턴 / 암흑소울이 추가생성 된다. | turn_start | 다음 턴 | ∅ | own_player | generate_soul | type=암흑소울;count=적군 유닛 수;when=next_turn | instant | high | 암흑소울 1개는 암흑유소울 1 + 무소울 1 생성

### X02960 | 무덤파기 | 마법 | 카드 1장
- 효과문: 소각장 아래에서부터 유닛 / 3장을 핸드로 소환한다.
- 능력_규칙설명: ▶ 파괴된 순서대로 소각장이 쌓임, 맨 아래는 첫번째 파괴된 유닛. / ▶ 빈공간만큼 최대 3장까지 핸드로 이동.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 소각장 아래에서부터 유닛 / 3장을 핸드로 소환한다. | activated | 아군 핸드 빈 공간; 최대 3장 | ∅ | ally_discard_pile | move_card | to=ally_hand;count=min(3,핸드 빈 공간 수);order=소각장 아래부터 | instant | high | 능력 규칙 설명: 소각장은 파괴·사용된 카드가 이동하는 곳이며 아래가 가장 먼저 파괴된 유닛

### X02963 | 드래곤브레스 | 마법 | 카드 1장
- 효과문: 적군 유니트 맨앞쪽부터 / HP-3, HP-2, HP-1 이 된다
- 능력_규칙설명: ▶ HP 데미지/감소 : DP 수치와 관계없이 HP 감소.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 적군 유니트 맨앞쪽부터 / HP-3, | activated | 앞쪽부터 순서대로 | ∅ | enemy_field_unit_1 | deal_damage | hp=3 | instant | high | HP 데미지는 DP와 관계없이 HP 감소
  - r2 | HP-2, | activated | 앞쪽부터 순서대로 | ∅ | enemy_field_unit_2 | deal_damage | hp=2 | instant | high | ∅
  - r3 | HP-1 이 된다 | activated | 앞쪽부터 순서대로 | ∅ | enemy_field_unit_3 | deal_damage | hp=1 | instant | high | ∅

### X02965 | 트윈볼케이노 | 마법 | 카드 1장
- 효과문: 적군 유니트 전체에 HP-4 / 아군지형 1장이 파괴된다.
- 능력_규칙설명: ★ 연계카드 : 휴화산. / ▶ HP 데미지/감소 : DP 수치와 관계없이 HP 감소. / ▶ 파괴 : 해당 카드 소각장 이동
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 적군 유니트 전체에 HP-4 | activated | ∅ | ∅ | all_enemies | deal_damage | hp=4 | instant | high | 능력 규칙 설명: HP 데미지는 DP와 관계없이 HP 감소
  - r2 | 아군지형 1장이 파괴된다. | activated | ∅ | ∅ | ally_backfield_terrain | destroy | count=1 | instant | high | 파괴는 해당 카드를 소각장으로 이동

### X02976 | 오아시스발견 | 마법 | 카드 1장
- 효과문: 사용한 다음턴에 물소울이 / 3개 추가 생성된다.
- 능력_규칙설명: ▶ 물소울1 : 물유소울1 + 무소울1 (유소울과 무소울 모두 생성).
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 사용한 다음턴에 물소울이 / 3개 추가 생성된다. | turn_start | 다음 턴 | ∅ | own_player | generate_soul | type=물소울;count=3;when=next_turn | instant | high | 물소울 1개는 물유소울 1 + 무소울 1 생성

### X02978 | 데스메리오트 | 마법 | 카드 1장
- 효과문: 적군 1의 공격치만큼 / 아군 적군 전체에 데미지.
- 능력_규칙설명: ▶ HP 데미지/감소 : DP 수치와 관계없이 HP 감소.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 적군 1의 공격치만큼 | activated | ∅ | ∅ | all_allies | deal_damage | hp=적군 유닛 1의 AP | instant | high | 능력 규칙 설명: HP 데미지는 DP와 관계없이 HP 감소
  - r2 | 아군 적군 전체에 데미지. | activated | ∅ | ∅ | all_enemies | deal_damage | hp=적군 유닛 1의 AP | instant | high | ∅

### X02986 | 무기독바르기 | 마법 | 카드 1장
- 효과문: 아군 일반공격기술 유니트 / 에게 치명공격기술을 부여 / 한다.
- 능력_규칙설명: ★ 치명공격 : AP1 이상으로 공격시, 상대의 HP=1.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 아군 일반공격기술 유니트 / 에게 치명공격기술을 부여 / 한다. | activated | 일반공격기술 | ∅ | all_allies | grant_skill | skill=치명공격 | n_turns:1 | high | 치명공격: AP 1 이상 공격 시 상대 HP=1; 기간정리1210:R2/Q3

### X02993 | 넝쿨생성 | 마법 | 카드 1장
- 효과문: 아군 "넝쿨숲" 1 파괴 후 / 상대지형수 /3 (올림) 만큼 / "빈" 1개 다음 위치 소환
- 능력_규칙설명: ★ 빈 : ●●, 약화공격, 야수, 1+C2 / 0 / 3+C2. / ▶ 행동불능된 카드 앞에 소환 마법이 있는 경우 소환되는 유닛도 행동불능 (FAQ참조).
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 아군 "넝쿨숲" 1 파괴 후 | activated | ∅ | ∅ | ally_backfield_terrain | destroy | card=넝쿨숲;count=1 | instant | high | ∅
  - r2 | 상대지형수 /3 (올림) 만큼 / "빈" 1개 다음 위치 소환 | activated | ceil(상대 지형 수/3) | ∅ | ally_empty_slot | create_card | card=빈;count=ceil(상대 지형 수/3);position=next_location | instant | high | 다음 위치 소환은 해당 위치 카드의 행동 상태를 물려받음

### X02996 | 고대유적발견 | 마법 | 카드 1장
- 효과문: 아군핸드 빈공간에 진흙 / 거인상 카드를 소환한다.
- 능력_규칙설명: ★ 진흙거인상 : 재생능력 0 /+1/ +1. / ▶ 핸드 빈공간 전체에 소환.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 아군핸드 빈공간에 진흙 / 거인상 카드를 소환한다. | activated | 아군 핸드 빈 공간 | ∅ | ally_hand_all | create_card | card=진흙거인상;count=모든 빈 핸드 공간 | instant | high | 능력 규칙 설명: 핸드 빈 공간 전체에 소환

### X02997 | 농지개척 | 마법 | 카드 1장
- 효과문: 아군 유닛수만큼 다음턴에 / 금속소울을 생성한다.
- 능력_규칙설명: ▶ 금속소울1 : 금속유소울1 + 무소울1 (유소울과 무소울 모두 생성).
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 아군 유닛수만큼 다음턴에 / 금속소울을 생성한다. | turn_start | 다음 턴 | ∅ | own_player | generate_soul | type=금속소울;count=아군 유닛 수;when=next_turn | instant | high | 금속소울 1개는 금속유소울 1 + 무소울 1 생성
