# REVIEW_131 — 효과 29개 재검수 (X08132 ~ X08162, 종류: 유닛)

이 작업은 **이미 만들어진 효과 표를 원문과 다시 대조해 틀린 곳을 찾는 일**이다. 새로 분류하는 일이 아니다. 이전 맥락은 없다고 생각하고 아래 순서를 **번호대로** 따른다.

## 순서
1. **`data/effects/review/REVIEW_RULES.md`를 끝까지 읽는다.** 판정 기준·오류 유형·출력 형식이 거기 있다. (읽지 않고 시작하면 결과를 쓸 수 없다.)
2. **`data/effects/orders/LITE_RULES.md`를 끝까지 읽는다.** 허용 값(trigger/target/operation/duration)과 확정 규칙이 거기 있다.
3. 이 파일 아래의 ID 블록을 **위에서부터 하나씩** 읽는다. 블록마다 REVIEW_RULES 3장의 순서(원문 조각 나누기 → 조각마다 대응 줄 찾기 → 줄 점검 → 판정)를 **실제로 수행**한다. 코드·키워드 검색으로 자동 판정하지 않는다.
4. ID마다 판정 한 줄을 `data/effects/review/results/REVIEW_131_verdict.csv`에 쓴다 (OK / FIX / ASK).
5. FIX인 ID는 **그 ID의 줄 전체를 고친 버전**으로 `data/effects/review/results/REVIEW_131_fixrows.csv`에 쓴다 (12열 표준 형식, REVIEW_RULES 6장).
6. 제출 전에 REVIEW_RULES 8장의 자체 점검을 한다.
7. `data/effects/PROGRESS.md` 맨 아래에 한 줄 추가하고, 작업 브랜치 `chatgpt-workspace`에만 저장한다(`main`은 읽기 전용). 그다음 **멈추고** 보고한다. 다음 주문서는 사용자가 지시할 때만 시작한다.

- 결과 파일 1: `data/effects/review/results/REVIEW_131_verdict.csv`
- 결과 파일 2: `data/effects/review/results/REVIEW_131_fixrows.csv` (FIX가 하나도 없으면 헤더만 있는 파일)
- 보고 형식(한 줄): `REVIEW_131 완료. ID 29/29, OK a / FIX b / ASK c, 불확실: X0….`
- 이 파일에 있는 ID만 다룬다. 다른 ID·다른 파일의 내용을 가져와 섞지 않는다.

## 줄 표기법
현재 줄은 `r번호 | source_span | trigger | condition | cost | target | operation | value | duration | confidence | note` 순서다. `∅`는 빈칸이다. 원문의 `/`는 카드 위 줄바꿈 자리이므로 문장을 이어서 읽는다.

---

### X08132 | 아르케이어스 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 드래곤피어 : 적 1파괴시, 필드 맨 뒤에 드래곤컨슘 상태를 무한턴 부여한 속성별 특정 유닛 1을 행동가능으로 소환. / ★ 드래곤컨슘 : 소울코스트시 킬 수만큼 AP, HP, 레벨(유소울) 영구 증가후 킬 수는 0. / ★ 포레스키퍼 : 1+2C2 / 0 / 2+C1.
- 특수기술: 드래곤피어/컨슘
- 현재 줄(검토 대상):
  - r1 | 적 1파괴시, 필드 맨 뒤에 드래곤컨슘 상태를 무한턴 부여한 속성별 특정 유닛 1을 행동가능으로 소환 | on_kill | 적 유닛 1 파괴 | ∅ | last_ally_field_unit | create_card | card=포레스키퍼;status=드래곤컨슘;status_duration=persistent;destination=필드 맨 뒤;action=available | instant | medium | 드래곤피어; 맨 뒤에 행동가능으로 소환
  - r2 | 소울코스트시 킬 수만큼 AP, HP | on_soul_cost | status=드래곤컨슘 | ∅ | self | modify_stats | ap=+킬 수;hp=+킬 수 | permanent | medium | 드래곤컨슘 상태; 킬 수만큼 AP/HP 영구 증가
  - r3 | 레벨(유소울) 영구 증가 | on_soul_cost | status=드래곤컨슘 | ∅ | self | modify_level | level=+킬 수;resource=유소울 | permanent | low | 레벨 증가와 유소울 표기의 세부 의미는 원문만으로 불명확
  - r4 | 킬 수는 0 | on_soul_cost | status=드래곤컨슘 | ∅ | self | reset_kill_count | kill_count=0 | instant | high | 드래곤컨슘 소울 코스트 후 누적 킬 수 초기화
  - r5 | 1+2C2 | passive | ∅ | ∅ | self | set_stats | ap=1 | while_on_field | medium | 소환 대상 유닛의 AP 기본값; C 부가 표기는 별도 행
  - r6 | 0 | passive | ∅ | ∅ | self | set_stats | dp=0 | while_on_field | medium | 소환 대상 유닛의 DP 기본값
  - r7 | 2+C1 | passive | ∅ | ∅ | self | set_stats | hp=2+C1 | while_on_field | medium | 소환 대상 유닛의 HP 기본값; C 부가 표기는 별도 행
  - r8 | 1+2C2 / 0 / 2+C1 | passive | ∅ | ∅ | self | other | ap=+2C2;hp=+C1 | while_on_field | low | 사용자 확정: C 부가 수치는 기본 AP/DP/HP와 별도 행으로 보존; 약어 의미 미확정

### X08133 | 다이에나 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 드래곤피어 : 적 1파괴시, 필드 맨 뒤에 드래곤컨슘 상태를 무한턴 부여한 속성별 특정 유닛 1을 행동가능으로 소환. / ★ 드래곤컨슘 : 소울코스트시 킬 수만큼 AP, HP, 레벨(유소울) 영구 증가후 킬 수는 0. / ★ 어릿광대 : 조롱공격, 1+C2 / ▼0 / 3.
- 특수기술: 드래곤피어/컨슘
- 현재 줄(검토 대상):
  - r1 | 적 1파괴시, 필드 맨 뒤에 드래곤컨슘 상태를 무한턴 부여한 속성별 특정 유닛 1을 행동가능으로 소환 | on_kill | 적 유닛 1 파괴 | ∅ | last_ally_field_unit | create_card | card=어릿광대;status=드래곤컨슘;status_duration=persistent;destination=필드 맨 뒤;action=available | instant | medium | 드래곤피어; 맨 뒤에 행동가능으로 소환
  - r2 | 소울코스트시 킬 수만큼 AP, HP | on_soul_cost | status=드래곤컨슘 | ∅ | self | modify_stats | ap=+킬 수;hp=+킬 수 | permanent | medium | 드래곤컨슘 상태; 킬 수만큼 AP/HP 영구 증가
  - r3 | 레벨(유소울) 영구 증가 | on_soul_cost | status=드래곤컨슘 | ∅ | self | modify_level | level=+킬 수;resource=유소울 | permanent | low | 레벨 증가와 유소울 표기의 세부 의미는 원문만으로 불명확
  - r4 | 킬 수는 0 | on_soul_cost | status=드래곤컨슘 | ∅ | self | reset_kill_count | kill_count=0 | instant | high | 드래곤컨슘 소울 코스트 후 누적 킬 수 초기화
  - r5 | 1+C2 | passive | ∅ | ∅ | self | set_stats | ap=1 | while_on_field | medium | 소환 대상 유닛의 AP 기본값; C 부가 표기는 별도 행
  - r6 | ▼0 | passive | ∅ | ∅ | self | set_stats | dp=▼0 | while_on_field | medium | 소환 대상 유닛의 DP 기본값
  - r7 | 3 | passive | ∅ | ∅ | self | set_stats | hp=3 | while_on_field | medium | 소환 대상 유닛의 HP 기본값; C 부가 표기는 별도 행
  - r8 | 1+C2 / ▼0 / 3 | passive | ∅ | ∅ | self | other | ap=+C2 | while_on_field | low | 사용자 확정: C 부가 수치는 기본 AP/DP/HP와 별도 행으로 보존; 약어 의미 미확정

### X08134 | 도스마누스 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 드래곤피어 : 적 1파괴시, 필드 맨 뒤에 드래곤컨슘 상태를 무한턴 부여한 속성별 특정 유닛 1을 행동가능으로 소환. / ★ 드래곤컨슘 : 소울코스트시 킬 수만큼 AP, HP, 레벨(유소울) 영구 증가후 킬 수는 0. / ★ 샌드스파이크 : 치명공격, 1+C1 / 1+C1 / 2.
- 특수기술: 드래곤피어/컨슘
- 현재 줄(검토 대상):
  - r1 | 적 1파괴시, 필드 맨 뒤에 드래곤컨슘 상태를 무한턴 부여한 속성별 특정 유닛 1을 행동가능으로 소환 | on_kill | 적 유닛 1 파괴 | ∅ | last_ally_field_unit | create_card | card=샌드스파이크;status=드래곤컨슘;status_duration=persistent;destination=필드 맨 뒤;action=available | instant | medium | 드래곤피어; 맨 뒤에 행동가능으로 소환
  - r2 | 소울코스트시 킬 수만큼 AP, HP | on_soul_cost | status=드래곤컨슘 | ∅ | self | modify_stats | ap=+킬 수;hp=+킬 수 | permanent | medium | 드래곤컨슘 상태; 킬 수만큼 AP/HP 영구 증가
  - r3 | 레벨(유소울) 영구 증가 | on_soul_cost | status=드래곤컨슘 | ∅ | self | modify_level | level=+킬 수;resource=유소울 | permanent | low | 레벨 증가와 유소울 표기의 세부 의미는 원문만으로 불명확
  - r4 | 킬 수는 0 | on_soul_cost | status=드래곤컨슘 | ∅ | self | reset_kill_count | kill_count=0 | instant | high | 드래곤컨슘 소울 코스트 후 누적 킬 수 초기화
  - r5 | 1+C1 / 1+C1 | passive | ∅ | ∅ | self | set_stats | ap=1;dp=1 | while_on_field | medium | 소환 대상 유닛의 AP/DP 기본값; C 부가 표기는 별도 행
  - r6 | 2 | passive | ∅ | ∅ | self | set_stats | hp=2 | while_on_field | medium | 소환 대상 유닛의 HP 기본값; C 부가 표기는 별도 행
  - r7 | 1+C1 / 1+C1 / 2 | passive | ∅ | ∅ | self | other | ap=+C1;dp=+C1 | while_on_field | low | 사용자 확정: C 부가 수치는 기본 AP/DP/HP와 별도 행으로 보존; 약어 의미 미확정

### X08135 | 엘리자벳골드 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 드래곤피어 : 적 1파괴시, 필드 맨 뒤에 드래곤컨슘 상태를 무한턴 부여한 속성별 특정 유닛 1을 행동가능으로 소환. / ★ 드래곤컨슘 : 소울코스트시 킬 수만큼 AP, HP, 레벨(유소울) 영구 증가후 킬 수는 0. / ★ 리틀엔젤 : 2+2C1 / 1x2C1 / 2.
- 특수기술: 드래곤피어/컨슘
- 현재 줄(검토 대상):
  - r1 | 적 1파괴시, 필드 맨 뒤에 드래곤컨슘 상태를 무한턴 부여한 속성별 특정 유닛 1을 행동가능으로 소환 | on_kill | 적 유닛 1 파괴 | ∅ | last_ally_field_unit | create_card | card=리틀엔젤;status=드래곤컨슘;status_duration=persistent;destination=필드 맨 뒤;action=available | instant | medium | 드래곤피어; 맨 뒤에 행동가능으로 소환
  - r2 | 소울코스트시 킬 수만큼 AP, HP | on_soul_cost | status=드래곤컨슘 | ∅ | self | modify_stats | ap=+킬 수;hp=+킬 수 | permanent | medium | 드래곤컨슘 상태; 킬 수만큼 AP/HP 영구 증가
  - r3 | 레벨(유소울) 영구 증가 | on_soul_cost | status=드래곤컨슘 | ∅ | self | modify_level | level=+킬 수;resource=유소울 | permanent | low | 레벨 증가와 유소울 표기의 세부 의미는 원문만으로 불명확
  - r4 | 킬 수는 0 | on_soul_cost | status=드래곤컨슘 | ∅ | self | reset_kill_count | kill_count=0 | instant | high | 드래곤컨슘 소울 코스트 후 누적 킬 수 초기화
  - r5 | 2+2C1 | passive | ∅ | ∅ | self | set_stats | ap=2 | while_on_field | medium | 소환 대상 유닛의 AP 기본값; C 부가 표기는 별도 행
  - r6 | 1x2C1 | passive | ∅ | ∅ | self | set_stats | dp=1x2C1 | while_on_field | medium | 소환 대상 유닛의 DP 기본값
  - r7 | 2 | passive | ∅ | ∅ | self | set_stats | hp=2 | while_on_field | medium | 소환 대상 유닛의 HP 기본값; C 부가 표기는 별도 행
  - r8 | 2+2C1 / 1x2C1 / 2 | passive | ∅ | ∅ | self | other | ap=+2C1;dp=x2C1 | while_on_field | low | 사용자 확정: C 부가 수치는 기본 AP/DP/HP와 별도 행으로 보존; 약어 의미 미확정

### X08137 | 레나스피르 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 마일리지상점이동 / 홀리디펜스 / 방어시 상대 공격유닛의 Kill수만큼 자신이 받는 데미지가 감소합니다.
- 특수기술: 홀리디펜스
- 현재 줄(검토 대상):
  - r1 | 방어시 상대 공격유닛의 Kill수만큼 자신이 받는 데미지가 감소합니다 | on_defend | ∅ | ∅ | self | reduce_damage_taken | damage=-(상대 공격 유닛 kill_count) | this_attack | medium | 홀리디펜스; 상대 공격 유닛의 킬 수만큼 받는 데미지 감소

### X08139 | 엘리스 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 선물전달 : AP1 이상으로 공격시, 공격후 상대에게 랜덤한 아이템을 장착한다. / ▶ 장착 아이템 종류 : / - 산호창 : =6 / =0 / 0, 관통공격기술부여. / - 거인의곤봉 : +4 / -1 / 0. / - 붉은이슬 : 0 / 0 / =4, 광분공격기술부여. / - 허수아비 : AP-1 / DP-1 / HP+3. / - 모조단검 : AP-2 / DP-2, 일반공격기술부여.
- 특수기술: 선물전달/은이슬
- 현재 줄(검토 대상):
  - r1 | AP1 이상으로 공격시, 공격후 상대에게 랜덤한 아이템을 장착한다 | on_attack | AP ≥ 1 | ∅ | opponent | equip_card | random_one=산호창,거인의곤봉,붉은이슬,허수아비,모조단검 | instant | medium | 랜덤 장착 아이템: 산호창(공격코인=6, 방어코인=0, HP=0, 관통공격 부여); 거인의곤봉(AP+4, DP-1); 붉은이슬(HP=4 고정, 광분공격 부여); 허수아비(AP-1, DP-1, HP+3); 모조단검(AP-2, DP-2, 일반공격 부여)

### X08140 | 눈사람병사 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 마일리지상점이동 / 눈덩이쌓기 / 적 1파괴시, 아군 소각장의 마법눈덩이 1을 제거하고 자신의 AP/HP를 영구히 1씩 증가시킨다. / 눈덩이제작 / 자신 파괴시, 아군 필드 빈공간에 아군 핸드 빈공간만큼 마법눈덩이 카드를 소환한다. / ▶ 상성효과 / 눈사람병사 → 프로즌레이디 : AP/HP+2 / 프로즌레이디 → 눈사람병사 : HP+1, AC+1
- 특수기술: 눈덩이쌓기/눈덩이제작
- 현재 줄(검토 대상):
  - r1 | 마일리지상점이동 | passive | ∅ | ∅ | self | none | ∅ | instant | high | 기간정리1210:R4b
  - r2 | 적 1파괴시, 아군 소각장의 마법눈덩이 1을 제거 | on_kill | 적 유닛 1 파괴; 아군 소각장에 마법눈덩이 존재 | ∅ | ally_discard_pile | discard_card | count=1;from=아군 소각장;card=마법눈덩이 | instant | high | 눈덩이쌓기
  - r3 | 자신의 AP/HP를 영구히 1씩 증가시킨다 | on_kill | 적 유닛 1 파괴; 마법눈덩이 1 제거 성공 | ∅ | self | modify_stats | ap=+1;hp=+1 | permanent | high | 눈덩이쌓기
  - r4 | 자신 파괴시, 아군 필드 빈공간에 아군 핸드 빈공간만큼 마법눈덩이 카드를 소환한다 | on_destroy | 아군 필드 빈공간 존재 | ∅ | ally_empty_slot | create_card | card=마법눈덩이;count=아군 핸드 빈공간 수;destination=아군 필드 빈공간 | instant | medium | 눈덩이제작
  - r5 | 눈사람병사 → 프로즌레이디 : AP/HP+2 | passive | 상성카드=프로즌레이디 | ∅ | other | modify_stats | ap=+2;hp=+2 | while_on_field | medium | 카드명으로 지정된 상성 대상
  - r6 | 프로즌레이디 → 눈사람병사 : HP+1 | passive | 상성카드=눈사람병사 | ∅ | other | modify_stats | hp=+1 | while_on_field | medium | 카드명으로 지정된 상성 대상
  - r7 | AC+1 | passive | 상성카드=눈사람병사 | ∅ | other | modify_coin | ap_coin=+1 | while_on_field | medium | 사용자 확정: AC/DC/HC/C 부가 수치는 별도 행, 의미 미확정; C/AC/DC/HC=코인 계열(사용자 확인 12-10)

### X08141 | 알폰스남작 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 문명의발전 : AP1 이상으로 공격시 아군 핸드에 위치한 에피소드 4~6 카드의 레벨 1감소(지형제외, 무소울부터, 최소 1레벨). / ★ 에피소드 오라(EP4~6) : 아군 필드 특정 에피소드 유닛 수만큼, 자신을 제외한 해당 에피소드 아군 필드 유닛 전체 공체 증가. / ▶ 유닛 1 : AP+1 / 유닛 2 : AP+1, HP+1 / 유닛 3 : AP+2, HP+1 / 유닛 4 : AP+2, HP+2. / ▶ 알폰스남작의 에피소드 오라는 에피소드 4, 5, 6의 유닛을 대상으로 합니다.
- 특수기술: 문명의발전
- 현재 줄(검토 대상):
  - r1 | AP1 이상으로 공격시 아군 핸드에 위치한 에피소드 4~6 카드의 레벨 1감소 | on_attack | AP ≥ 1 | ∅ | ally_hand_all | modify_level | level=-1;exclude=지형;start=무소울부터;min=1 | hand_then_1turn | medium | 문명의발전; 최소 1레벨 제한; 기간정리1210:핸드 카드 규칙(사용자 확인 12-10)
  - r2 | 유닛 1 : AP+1 | passive | 아군 필드 EP4~6 유닛 수=1; 자신 제외 | ∅ | all_allies | modify_stats | ap=+1 | while_on_field | medium | 에피소드 오라; 단계별 공체 증가
  - r3 | 유닛 2 : AP+1, HP+1 | passive | 아군 필드 EP4~6 유닛 수=2; 자신 제외 | ∅ | all_allies | modify_stats | ap=+1;hp=+1 | while_on_field | medium | 에피소드 오라; 단계별 공체 증가
  - r4 | 유닛 3 : AP+2, HP+1 | passive | 아군 필드 EP4~6 유닛 수=3; 자신 제외 | ∅ | all_allies | modify_stats | ap=+2;hp=+1 | while_on_field | medium | 에피소드 오라; 단계별 공체 증가
  - r5 | 유닛 4 : AP+2, HP+2 | passive | 아군 필드 EP4~6 유닛 수=4; 자신 제외 | ∅ | all_allies | modify_stats | ap=+2;hp=+2 | while_on_field | medium | 에피소드 오라; 단계별 공체 증가

### X08142 | 파이어핑거 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 문명의발전 : AP1 이상으로 공격시 아군 핸드에 위치한 에피소드 4~6 카드의 레벨 1감소(지형제외, 무소울부터, 최소 1레벨). / ★ 에피소드 오라(EP4~6) : 아군 필드 특정 에피소드 유닛 수만큼, 자신을 제외한 해당 에피소드 아군 필드 유닛 전체 공체 증가. / ▶ 유닛 1 : AP+1 / 유닛 2 : AP+1, HP+1 / 유닛 3 : AP+2, HP+1 / 유닛 4 : AP+2, HP+2. / ▶ 파이어핑거의 에피소드 오라는 에피소드 4, 5, 6의 유닛을 대상으로 합니다.
- 특수기술: 문명의발전
- 현재 줄(검토 대상):
  - r1 | AP1 이상으로 공격시 아군 핸드에 위치한 에피소드 4~6 카드의 레벨 1감소 | on_attack | AP ≥ 1 | ∅ | ally_hand_all | modify_level | level=-1;exclude=지형;start=무소울부터;min=1 | hand_then_1turn | medium | 문명의발전; 최소 1레벨 제한; 기간정리1210:핸드 카드 규칙(사용자 확인 12-10)
  - r2 | 유닛 1 : AP+1 | passive | 아군 필드 EP4~6 유닛 수=1; 자신 제외 | ∅ | all_allies | modify_stats | ap=+1 | while_on_field | medium | 에피소드 오라; 단계별 공체 증가
  - r3 | 유닛 2 : AP+1, HP+1 | passive | 아군 필드 EP4~6 유닛 수=2; 자신 제외 | ∅ | all_allies | modify_stats | ap=+1;hp=+1 | while_on_field | medium | 에피소드 오라; 단계별 공체 증가
  - r4 | 유닛 3 : AP+2, HP+1 | passive | 아군 필드 EP4~6 유닛 수=3; 자신 제외 | ∅ | all_allies | modify_stats | ap=+2;hp=+1 | while_on_field | medium | 에피소드 오라; 단계별 공체 증가
  - r5 | 유닛 4 : AP+2, HP+2 | passive | 아군 필드 EP4~6 유닛 수=4; 자신 제외 | ∅ | all_allies | modify_stats | ap=+2;hp=+2 | while_on_field | medium | 에피소드 오라; 단계별 공체 증가

### X08143 | 펭귄리더 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 문명의발전 : AP1 이상으로 공격시 아군 핸드에 위치한 에피소드 4~6 카드의 레벨 1감소(지형제외, 무소울부터, 최소 1레벨). / ★ 에피소드 오라(EP4~6) : 아군 필드 특정 에피소드 유닛 수만큼, 자신을 제외한 해당 에피소드 아군 필드 유닛 전체 공체 증가. / ▶ 유닛 1 : AP+1 / 유닛 2 : AP+1, HP+1 / 유닛 3 : AP+2, HP+1 / 유닛 4 : AP+2, HP+2. / ▶ 펭귄리더의 에피소드 오라는 에피소드 4, 5, 6의 유닛을 대상으로 합니다.
- 특수기술: 문명의발전
- 현재 줄(검토 대상):
  - r1 | AP1 이상으로 공격시 아군 핸드에 위치한 에피소드 4~6 카드의 레벨 1감소 | on_attack | AP ≥ 1 | ∅ | ally_hand_all | modify_level | level=-1;exclude=지형;start=무소울부터;min=1 | hand_then_1turn | medium | 문명의발전; 최소 1레벨 제한; 기간정리1210:핸드 카드 규칙(사용자 확인 12-10)
  - r2 | 유닛 1 : AP+1 | passive | 아군 필드 EP4~6 유닛 수=1; 자신 제외 | ∅ | all_allies | modify_stats | ap=+1 | while_on_field | medium | 에피소드 오라; 단계별 공체 증가
  - r3 | 유닛 2 : AP+1, HP+1 | passive | 아군 필드 EP4~6 유닛 수=2; 자신 제외 | ∅ | all_allies | modify_stats | ap=+1;hp=+1 | while_on_field | medium | 에피소드 오라; 단계별 공체 증가
  - r4 | 유닛 3 : AP+2, HP+1 | passive | 아군 필드 EP4~6 유닛 수=3; 자신 제외 | ∅ | all_allies | modify_stats | ap=+2;hp=+1 | while_on_field | medium | 에피소드 오라; 단계별 공체 증가
  - r5 | 유닛 4 : AP+2, HP+2 | passive | 아군 필드 EP4~6 유닛 수=4; 자신 제외 | ∅ | all_allies | modify_stats | ap=+2;hp=+2 | while_on_field | medium | 에피소드 오라; 단계별 공체 증가

### X08144 | 바니렌광전사 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 문명의발전 : AP1 이상으로 공격시 아군 핸드에 위치한 에피소드 4~6 카드의 레벨 1감소(지형제외, 무소울부터, 최소 1레벨). / ★ 에피소드 오라(EP4~6) : 아군 필드 특정 에피소드 유닛 수만큼, 자신을 제외한 해당 에피소드 아군 필드 유닛 전체 공체 증가. / ▶ 유닛 1 : AP+1 / 유닛 2 : AP+1, HP+1 / 유닛 3 : AP+2, HP+1 / 유닛 4 : AP+2, HP+2. / ▶ 바니렌광전사의 에피소드 오라는 에피소드 4, 5, 6의 유닛을 대상으로 합니다.
- 특수기술: 문명의발전
- 현재 줄(검토 대상):
  - r1 | AP1 이상으로 공격시 아군 핸드에 위치한 에피소드 4~6 카드의 레벨 1감소 | on_attack | AP ≥ 1 | ∅ | ally_hand_all | modify_level | level=-1;exclude=지형;start=무소울부터;min=1 | hand_then_1turn | medium | 문명의발전; 최소 1레벨 제한; 기간정리1210:핸드 카드 규칙(사용자 확인 12-10)
  - r2 | 유닛 1 : AP+1 | passive | 아군 필드 EP4~6 유닛 수=1; 자신 제외 | ∅ | all_allies | modify_stats | ap=+1 | while_on_field | medium | 에피소드 오라; 단계별 공체 증가
  - r3 | 유닛 2 : AP+1, HP+1 | passive | 아군 필드 EP4~6 유닛 수=2; 자신 제외 | ∅ | all_allies | modify_stats | ap=+1;hp=+1 | while_on_field | medium | 에피소드 오라; 단계별 공체 증가
  - r4 | 유닛 3 : AP+2, HP+1 | passive | 아군 필드 EP4~6 유닛 수=3; 자신 제외 | ∅ | all_allies | modify_stats | ap=+2;hp=+1 | while_on_field | medium | 에피소드 오라; 단계별 공체 증가
  - r5 | 유닛 4 : AP+2, HP+2 | passive | 아군 필드 EP4~6 유닛 수=4; 자신 제외 | ∅ | all_allies | modify_stats | ap=+2;hp=+2 | while_on_field | medium | 에피소드 오라; 단계별 공체 증가

### X08145 | 수송독수리 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 문명의발전 : AP1 이상으로 공격시 아군 핸드에 위치한 에피소드 4~6 카드의 레벨 1감소(지형제외, 무소울부터, 최소 1레벨). / ★ 에피소드 오라(EP4~6) : 아군 필드 특정 에피소드 유닛 수만큼, 자신을 제외한 해당 에피소드 아군 필드 유닛 전체 공체 증가. / ▶ 유닛 1 : AP+1 / 유닛 2 : AP+1, HP+1 / 유닛 3 : AP+2, HP+1 / 유닛 4 : AP+2, HP+2. / ▶ 수송독수리의 에피소드 오라는 에피소드 4, 5, 6의 유닛을 대상으로 합니다.
- 특수기술: 문명의발전
- 현재 줄(검토 대상):
  - r1 | AP1 이상으로 공격시 아군 핸드에 위치한 에피소드 4~6 카드의 레벨 1감소 | on_attack | AP ≥ 1 | ∅ | ally_hand_all | modify_level | level=-1;exclude=지형;start=무소울부터;min=1 | hand_then_1turn | medium | 문명의발전; 최소 1레벨 제한; 기간정리1210:핸드 카드 규칙(사용자 확인 12-10)
  - r2 | 유닛 1 : AP+1 | passive | 아군 필드 EP4~6 유닛 수=1; 자신 제외 | ∅ | all_allies | modify_stats | ap=+1 | while_on_field | medium | 에피소드 오라; 단계별 공체 증가
  - r3 | 유닛 2 : AP+1, HP+1 | passive | 아군 필드 EP4~6 유닛 수=2; 자신 제외 | ∅ | all_allies | modify_stats | ap=+1;hp=+1 | while_on_field | medium | 에피소드 오라; 단계별 공체 증가
  - r4 | 유닛 3 : AP+2, HP+1 | passive | 아군 필드 EP4~6 유닛 수=3; 자신 제외 | ∅ | all_allies | modify_stats | ap=+2;hp=+1 | while_on_field | medium | 에피소드 오라; 단계별 공체 증가
  - r5 | 유닛 4 : AP+2, HP+2 | passive | 아군 필드 EP4~6 유닛 수=4; 자신 제외 | ∅ | all_allies | modify_stats | ap=+2;hp=+2 | while_on_field | medium | 에피소드 오라; 단계별 공체 증가

### X08146 | 무딘의지도자 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 문명의발전 : AP1 이상으로 공격시 아군 핸드에 위치한 에피소드 4~6 카드의 레벨 1감소(지형제외, 무소울부터, 최소 1레벨). / ★ 에피소드 오라(EP4~6) : 아군 필드 특정 에피소드 유닛 수만큼, 자신을 제외한 해당 에피소드 아군 필드 유닛 전체 공체 증가. / ▶ 유닛 1 : AP+1 / 유닛 2 : AP+1, HP+1 / 유닛 3 : AP+2, HP+1 / 유닛 4 : AP+2, HP+2. / ▶ 무딘의지도자의 에피소드 오라는 에피소드 4, 5, 6의 유닛을 대상으로 합니다.
- 특수기술: 문명의발전
- 현재 줄(검토 대상):
  - r1 | AP1 이상으로 공격시 아군 핸드에 위치한 에피소드 4~6 카드의 레벨 1감소 | on_attack | AP ≥ 1 | ∅ | ally_hand_all | modify_level | level=-1;exclude=지형;start=무소울부터;min=1 | hand_then_1turn | medium | 문명의발전; 최소 1레벨 제한; 기간정리1210:핸드 카드 규칙(사용자 확인 12-10)
  - r2 | 유닛 1 : AP+1 | passive | 아군 필드 EP4~6 유닛 수=1; 자신 제외 | ∅ | all_allies | modify_stats | ap=+1 | while_on_field | medium | 에피소드 오라; 단계별 공체 증가
  - r3 | 유닛 2 : AP+1, HP+1 | passive | 아군 필드 EP4~6 유닛 수=2; 자신 제외 | ∅ | all_allies | modify_stats | ap=+1;hp=+1 | while_on_field | medium | 에피소드 오라; 단계별 공체 증가
  - r4 | 유닛 3 : AP+2, HP+1 | passive | 아군 필드 EP4~6 유닛 수=3; 자신 제외 | ∅ | all_allies | modify_stats | ap=+2;hp=+1 | while_on_field | medium | 에피소드 오라; 단계별 공체 증가
  - r5 | 유닛 4 : AP+2, HP+2 | passive | 아군 필드 EP4~6 유닛 수=4; 자신 제외 | ∅ | all_allies | modify_stats | ap=+2;hp=+2 | while_on_field | medium | 에피소드 오라; 단계별 공체 증가

### X08147 | 창공의켄타 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 문명의발전 : AP1 이상으로 공격시 아군 핸드에 위치한 에피소드 4~6 카드의 레벨 1감소(지형제외, 무소울부터, 최소 1레벨). / ★ 에피소드 오라(EP4~6) : 아군 필드 특정 에피소드 유닛 수만큼, 자신을 제외한 해당 에피소드 아군 필드 유닛 전체 공체 증가. / ▶ 유닛 1 : AP+1 / 유닛 2 : AP+1, HP+1 / 유닛 3 : AP+2, HP+1 / 유닛 4 : AP+2, HP+2. / ▶ 창공의켄타의 에피소드 오라는 에피소드 4, 5, 6의 유닛을 대상으로 합니다.
- 특수기술: 문명의발전
- 현재 줄(검토 대상):
  - r1 | AP1 이상으로 공격시 아군 핸드에 위치한 에피소드 4~6 카드의 레벨 1감소 | on_attack | AP ≥ 1 | ∅ | ally_hand_all | modify_level | level=-1;exclude=지형;start=무소울부터;min=1 | hand_then_1turn | medium | 문명의발전; 최소 1레벨 제한; 기간정리1210:핸드 카드 규칙(사용자 확인 12-10)
  - r2 | 유닛 1 : AP+1 | passive | 아군 필드 EP4~6 유닛 수=1; 자신 제외 | ∅ | all_allies | modify_stats | ap=+1 | while_on_field | medium | 에피소드 오라; 단계별 공체 증가
  - r3 | 유닛 2 : AP+1, HP+1 | passive | 아군 필드 EP4~6 유닛 수=2; 자신 제외 | ∅ | all_allies | modify_stats | ap=+1;hp=+1 | while_on_field | medium | 에피소드 오라; 단계별 공체 증가
  - r4 | 유닛 3 : AP+2, HP+1 | passive | 아군 필드 EP4~6 유닛 수=3; 자신 제외 | ∅ | all_allies | modify_stats | ap=+2;hp=+1 | while_on_field | medium | 에피소드 오라; 단계별 공체 증가
  - r5 | 유닛 4 : AP+2, HP+2 | passive | 아군 필드 EP4~6 유닛 수=4; 자신 제외 | ∅ | all_allies | modify_stats | ap=+2;hp=+2 | while_on_field | medium | 에피소드 오라; 단계별 공체 증가

### X08148 | 오드리 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 흡혈공격 : AP1 이상으로 공격시 상대에게 준 HP 데미지의 50%를(올림) 자신의 HP에 더한다. / ★ 블리츠 상태 : 소환시 핸드의 자신 레벨 이하 동일 속성 유닛 1을 필드 빈공간(맨 뒤)에 행동가능으로 소환. / ▶ 소환시 블리츠 상태 1턴 부여 후 바로 해제되며 효과가 발동합니다. / ★ 섀도우오라(2속성소울) : 자신에게 금욕 상태 1턴 부여. / ★ 금욕 상태 : 해당 상태 유닛의 유지비만큼 소울코스트시마다 무소울을 생성.
- 특수기술: 흡혈공격
- 현재 줄(검토 대상):
  - r1 | 흡혈공격 : AP1 이상으로 공격시 상대에게 준 HP 데미지의 50%를(올림) 자신의 HP에 더한다. | on_attack | AP ≥ 1 | ∅ | self | modify_stats | hp=+(준 HP 데미지×50%, 올림) | this_attack | high | 흡혈공격
  - r2 | 소환시 블리츠 상태 1턴 부여 | on_summon | ∅ | ∅ | self | apply_status | status=블리츠 | n_turns:1 | high | 소환 후 즉시 해제되는 블리츠 상태
  - r3 | 블리츠 상태 : 소환시 핸드의 자신 레벨 이하 동일 속성 유닛 1을 필드 빈공간(맨 뒤)에 행동가능으로 소환 | on_status_start | status=블리츠; 핸드 유닛 속성=자신 속성; 유닛 레벨 ≤ 자신 레벨 | ∅ | last_ally_field_unit | create_card | source=아군 핸드의 조건 만족 유닛 1;destination=아군 필드 맨 뒤;action=available | instant | medium | 블리츠 상태 발동; 맨 뒤에 행동 가능으로 소환
  - r4 | 바로 해제되며 효과가 발동합니다. | on_status_end | status=블리츠 | ∅ | self | remove_status | status=블리츠 | instant | high | 소환 효과 발동 후 즉시 해제
  - r5 | 섀도우오라(2속성소울) : 자신에게 금욕 상태 1턴 부여. | activated | ∅ | 2속성소울 | self | apply_status | status=금욕 | n_turns:1 | high | 섀도우오라
  - r6 | 금욕 상태 : 해당 상태 유닛의 유지비만큼 소울코스트시마다 무소울을 생성. | on_soul_cost | status=금욕 | ∅ | own_player | generate_soul | 무소울=해당 유닛 유지비 | instant | medium | 금욕 상태가 유지되는 동안 소울 코스트 시 무소울 생성

### X08149 | 루비아이 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 공포공격 : 자신보다 낮거나 같은 레벨을 공격시 자신의 AP+1 / ★ 블리츠 상태 : 소환시 핸드의 자신 레벨 이하 동일 속성 유닛 1을 필드 빈공간(맨 뒤)에 행동가능으로 소환. / ▶ 소환시 블리츠 상태 1턴 부여 후 바로 해제되며 효과가 발동합니다. / ★ 섀도우오라(2속성소울) : 자신에게 금욕 상태 1턴 부여. / ★ 금욕 상태 : 해당 상태 유닛의 유지비만큼 소울코스트시마다 무소울을 생성.
- 특수기술: 공포공격
- 현재 줄(검토 대상):
  - r1 | 공포공격 : 자신보다 낮거나 같은 레벨을 공격시 자신의 AP+1 | on_attack | 상대 레벨 ≤ 자신 레벨 | ∅ | self | modify_stats | ap=+1 | this_attack | medium | 공포공격; AP 상승으로 해석
  - r2 | 소환시 블리츠 상태 1턴 부여 | on_summon | ∅ | ∅ | self | apply_status | status=블리츠 | n_turns:1 | high | 소환 후 즉시 해제되는 블리츠 상태
  - r3 | 블리츠 상태 : 소환시 핸드의 자신 레벨 이하 동일 속성 유닛 1을 필드 빈공간(맨 뒤)에 행동가능으로 소환 | on_status_start | status=블리츠; 핸드 유닛 속성=자신 속성; 유닛 레벨 ≤ 자신 레벨 | ∅ | last_ally_field_unit | create_card | source=아군 핸드의 조건 만족 유닛 1;destination=아군 필드 맨 뒤;action=available | instant | medium | 블리츠 상태 발동; 맨 뒤에 행동 가능으로 소환
  - r4 | 바로 해제되며 효과가 발동합니다. | on_status_end | status=블리츠 | ∅ | self | remove_status | status=블리츠 | instant | high | 소환 효과 발동 후 즉시 해제
  - r5 | 섀도우오라(2속성소울) : 자신에게 금욕 상태 1턴 부여. | activated | ∅ | 2속성소울 | self | apply_status | status=금욕 | n_turns:1 | high | 섀도우오라
  - r6 | 금욕 상태 : 해당 상태 유닛의 유지비만큼 소울코스트시마다 무소울을 생성. | on_soul_cost | status=금욕 | ∅ | own_player | generate_soul | 무소울=해당 유닛 유지비 | instant | medium | 금욕 상태가 유지되는 동안 소울 코스트 시 무소울 생성

### X08150 | 세린 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 기술봉쇄 : AP1 이상으로 공격시 상대의 특수기술이 일반기술로 바뀐다. / ★ 블리츠 상태 : 소환시 핸드의 자신 레벨 이하 동일 속성 유닛 1을 필드 빈공간(맨 뒤)에 행동가능으로 소환. / ▶ 소환시 블리츠 상태 1턴 부여 후 바로 해제되며 효과가 발동합니다. / ★ 섀도우오라(2속성소울) : 자신에게 금욕 상태 1턴 부여. / ★ 금욕 상태 : 해당 상태 유닛의 유지비만큼 소울코스트시마다 무소울을 생성.
- 특수기술: 기술봉쇄
- 현재 줄(검토 대상):
  - r1 | 기술봉쇄 : AP1 이상으로 공격시 상대의 특수기술이 일반기술로 바뀐다. | on_attack | AP ≥ 1 | ∅ | opponent | replace_skill | skill=일반기술 | n_turns:1 | high | 기술봉쇄
  - r2 | 소환시 블리츠 상태 1턴 부여 | on_summon | ∅ | ∅ | self | apply_status | status=블리츠 | n_turns:1 | high | 소환 후 즉시 해제되는 블리츠 상태
  - r3 | 블리츠 상태 : 소환시 핸드의 자신 레벨 이하 동일 속성 유닛 1을 필드 빈공간(맨 뒤)에 행동가능으로 소환 | on_status_start | status=블리츠; 핸드 유닛 속성=자신 속성; 유닛 레벨 ≤ 자신 레벨 | ∅ | last_ally_field_unit | create_card | source=아군 핸드의 조건 만족 유닛 1;destination=아군 필드 맨 뒤;action=available | instant | medium | 블리츠 상태 발동; 맨 뒤에 행동 가능으로 소환
  - r4 | 바로 해제되며 효과가 발동합니다. | on_status_end | status=블리츠 | ∅ | self | remove_status | status=블리츠 | instant | high | 소환 효과 발동 후 즉시 해제
  - r5 | 섀도우오라(2속성소울) : 자신에게 금욕 상태 1턴 부여. | activated | ∅ | 2속성소울 | self | apply_status | status=금욕 | n_turns:1 | high | 섀도우오라
  - r6 | 금욕 상태 : 해당 상태 유닛의 유지비만큼 소울코스트시마다 무소울을 생성. | on_soul_cost | status=금욕 | ∅ | own_player | generate_soul | 무소울=해당 유닛 유지비 | instant | medium | 금욕 상태가 유지되는 동안 소울 코스트 시 무소울 생성

### X08151 | 엘윈 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 재생능력 : 공격시 자신의 HP+1. / ★ 블리츠 상태 : 소환시 핸드의 자신 레벨 이하 동일 속성 유닛 1을 필드 빈공간(맨 뒤)에 행동가능으로 소환. / ▶ 소환시 블리츠 상태 1턴 부여 후 바로 해제되며 효과가 발동합니다. / ★ 섀도우오라(2속성소울) : 자신에게 금욕 상태 1턴 부여. / ★ 금욕 상태 : 해당 상태 유닛의 유지비만큼 소울코스트시마다 무소울을 생성.
- 특수기술: 재생능력
- 현재 줄(검토 대상):
  - r1 | 재생능력 : 공격시 자신의 HP+1. | on_attack | ∅ | ∅ | self | modify_stats | hp=+1 | this_attack | high | 재생능력
  - r2 | 소환시 블리츠 상태 1턴 부여 | on_summon | ∅ | ∅ | self | apply_status | status=블리츠 | n_turns:1 | high | 소환 후 즉시 해제되는 블리츠 상태
  - r3 | 블리츠 상태 : 소환시 핸드의 자신 레벨 이하 동일 속성 유닛 1을 필드 빈공간(맨 뒤)에 행동가능으로 소환 | on_status_start | status=블리츠; 핸드 유닛 속성=자신 속성; 유닛 레벨 ≤ 자신 레벨 | ∅ | last_ally_field_unit | create_card | source=아군 핸드의 조건 만족 유닛 1;destination=아군 필드 맨 뒤;action=available | instant | medium | 블리츠 상태 발동; 맨 뒤에 행동 가능으로 소환
  - r4 | 바로 해제되며 효과가 발동합니다. | on_status_end | status=블리츠 | ∅ | self | remove_status | status=블리츠 | instant | high | 소환 효과 발동 후 즉시 해제
  - r5 | 섀도우오라(2속성소울) : 자신에게 금욕 상태 1턴 부여. | activated | ∅ | 2속성소울 | self | apply_status | status=금욕 | n_turns:1 | high | 섀도우오라
  - r6 | 금욕 상태 : 해당 상태 유닛의 유지비만큼 소울코스트시마다 무소울을 생성. | on_soul_cost | status=금욕 | ∅ | own_player | generate_soul | 무소울=해당 유닛 유지비 | instant | medium | 금욕 상태가 유지되는 동안 소울 코스트 시 무소울 생성

### X08152 | 케룸 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 용맹공격 : 자신보다 높거나 같은 레벨을 공격시 자신의 AP+1. / ★ 블리츠 상태 : 소환시 핸드의 자신 레벨 이하 동일 속성 유닛 1을 필드 빈공간(맨 뒤)에 행동가능으로 소환. / ▶ 소환시 블리츠 상태 1턴 부여 후 바로 해제되며 효과가 발동합니다. / ★ 섀도우오라(2속성소울) : 자신에게 금욕 상태 1턴 부여. / ★ 금욕 상태 : 해당 상태 유닛의 유지비만큼 소울코스트시마다 무소울을 생성.
- 특수기술: 용맹공격
- 현재 줄(검토 대상):
  - r1 | 용맹공격 : 자신보다 높거나 같은 레벨을 공격시 자신의 AP+1. | on_attack | 상대 레벨 ≥ 자신 레벨 | ∅ | opponent | add_bonus_damage | 1 | this_attack | high | 사용자 확정: 용맹공격은 AP 증가가 아닌 추가 데미지
  - r2 | 소환시 블리츠 상태 1턴 부여 | on_summon | ∅ | ∅ | self | apply_status | status=블리츠 | n_turns:1 | high | 소환 후 즉시 해제되는 블리츠 상태
  - r3 | 블리츠 상태 : 소환시 핸드의 자신 레벨 이하 동일 속성 유닛 1을 필드 빈공간(맨 뒤)에 행동가능으로 소환 | on_status_start | status=블리츠; 핸드 유닛 속성=자신 속성; 유닛 레벨 ≤ 자신 레벨 | ∅ | last_ally_field_unit | create_card | source=아군 핸드의 조건 만족 유닛 1;destination=아군 필드 맨 뒤;action=available | instant | medium | 블리츠 상태 발동; 맨 뒤에 행동 가능으로 소환
  - r4 | 바로 해제되며 효과가 발동합니다. | on_status_end | status=블리츠 | ∅ | self | remove_status | status=블리츠 | instant | high | 소환 효과 발동 후 즉시 해제
  - r5 | 섀도우오라(2속성소울) : 자신에게 금욕 상태 1턴 부여. | activated | ∅ | 2속성소울 | self | apply_status | status=금욕 | n_turns:1 | high | 섀도우오라
  - r6 | 금욕 상태 : 해당 상태 유닛의 유지비만큼 소울코스트시마다 무소울을 생성. | on_soul_cost | status=금욕 | ∅ | own_player | generate_soul | 무소울=해당 유닛 유지비 | instant | medium | 금욕 상태가 유지되는 동안 소울 코스트 시 무소울 생성

### X08153 | 타르칸 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 연합공격 : AP 1이상으로 공격시, 아군 필드내 자신과 동일한 능력의 유닛수만큼 AP에추가데미지. / ★ 블리츠 상태 : 소환시 핸드의 자신 레벨 이하 동일 속성 유닛 1을 필드 빈공간(맨 뒤)에 행동가능으로 소환. / ▶ 소환시 블리츠 상태 1턴 부여 후 바로 해제되며 효과가 발동합니다. / ★ 섀도우오라(2속성소울) : 자신에게 금욕 상태 1턴 부여. / ★ 금욕 상태 : 해당 상태 유닛의 유지비만큼 소울코스트시마다 무소울을 생성.
- 특수기술: 연합공격
- 현재 줄(검토 대상):
  - r1 | 연합공격 : AP 1이상으로 공격시, 아군 필드내 자신과 동일한 능력의 유닛수만큼 AP에추가데미지. | on_attack | AP ≥ 1 | ∅ | opponent | add_bonus_damage | 자신과 동일 능력의 아군 필드 유닛 수 | this_attack | medium | 추가 데미지 수치는 동일 능력 유닛 수 기준
  - r2 | 소환시 블리츠 상태 1턴 부여 | on_summon | ∅ | ∅ | self | apply_status | status=블리츠 | n_turns:1 | high | 소환 후 즉시 해제되는 블리츠 상태
  - r3 | 블리츠 상태 : 소환시 핸드의 자신 레벨 이하 동일 속성 유닛 1을 필드 빈공간(맨 뒤)에 행동가능으로 소환 | on_status_start | status=블리츠; 핸드 유닛 속성=자신 속성; 유닛 레벨 ≤ 자신 레벨 | ∅ | last_ally_field_unit | create_card | source=아군 핸드의 조건 만족 유닛 1;destination=아군 필드 맨 뒤;action=available | instant | medium | 블리츠 상태 발동; 맨 뒤에 행동 가능으로 소환
  - r4 | 바로 해제되며 효과가 발동합니다. | on_status_end | status=블리츠 | ∅ | self | remove_status | status=블리츠 | instant | high | 소환 효과 발동 후 즉시 해제
  - r5 | 섀도우오라(2속성소울) : 자신에게 금욕 상태 1턴 부여. | activated | ∅ | 2속성소울 | self | apply_status | status=금욕 | n_turns:1 | high | 섀도우오라
  - r6 | 금욕 상태 : 해당 상태 유닛의 유지비만큼 소울코스트시마다 무소울을 생성. | on_soul_cost | status=금욕 | ∅ | own_player | generate_soul | 무소울=해당 유닛 유지비 | instant | medium | 금욕 상태가 유지되는 동안 소울 코스트 시 무소울 생성

### X08154 | 아렌 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 환상봉인 : AP 1이상으로 공격시, 적 유닛이 상태보유 유닛이면 AP/DP=0. / ★ 블리츠 상태 : 소환시 핸드의 자신 레벨 이하 동일 속성 유닛 1을 필드 빈공간(맨 뒤)에 행동가능으로 소환. / ▶ 소환시 블리츠 상태 1턴 부여 후 바로 해제되며 효과가 발동합니다. / ★ 섀도우오라(2속성소울) : 자신에게 금욕 상태 1턴 부여. / ★ 금욕 상태 : 해당 상태 유닛의 유지비만큼 소울코스트시마다 무소울을 생성.
- 특수기술: 환상봉인
- 현재 줄(검토 대상):
  - r1 | 환상봉인 : AP 1이상으로 공격시, 적 유닛이 상태보유 유닛이면 AP/DP=0. | on_attack | AP ≥ 1; 적 유닛이 상태 보유 | ∅ | opponent | set_stats | ap=0;dp=0 | n_turns:1 | high | ∅
  - r2 | 소환시 블리츠 상태 1턴 부여 | on_summon | ∅ | ∅ | self | apply_status | status=블리츠 | n_turns:1 | high | 소환 후 즉시 해제되는 블리츠 상태
  - r3 | 블리츠 상태 : 소환시 핸드의 자신 레벨 이하 동일 속성 유닛 1을 필드 빈공간(맨 뒤)에 행동가능으로 소환 | on_status_start | status=블리츠; 핸드 유닛 속성=자신 속성; 유닛 레벨 ≤ 자신 레벨 | ∅ | last_ally_field_unit | create_card | source=아군 핸드의 조건 만족 유닛 1;destination=아군 필드 맨 뒤;action=available | instant | medium | 블리츠 상태 발동; 맨 뒤에 행동 가능으로 소환
  - r4 | 바로 해제되며 효과가 발동합니다. | on_status_end | status=블리츠 | ∅ | self | remove_status | status=블리츠 | instant | high | 소환 효과 발동 후 즉시 해제
  - r5 | 섀도우오라(2속성소울) : 자신에게 금욕 상태 1턴 부여. | activated | ∅ | 2속성소울 | self | apply_status | status=금욕 | n_turns:1 | high | 섀도우오라
  - r6 | 금욕 상태 : 해당 상태 유닛의 유지비만큼 소울코스트시마다 무소울을 생성. | on_soul_cost | status=금욕 | ∅ | own_player | generate_soul | 무소울=해당 유닛 유지비 | instant | medium | 금욕 상태가 유지되는 동안 소울 코스트 시 무소울 생성

### X08155 | 환영안개술사 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: ▶ 상성효과 / 정령의계약자 → 환영안개술사 : AP/HP+1 / 환영안개술사 → 정령의계약자 : AP/HP+2
- 특수기술: 일반공격
- 현재 줄(검토 대상):
  - r1 | 정령의계약자 → 환영안개술사 : AP/HP+1 | passive | 상성카드=정령의계약자 | ∅ | self | modify_stats | ap=+1;hp=+1 | while_on_field | medium | 상성효과
  - r2 | 환영안개술사 → 정령의계약자 : AP/HP+2 | passive | 상성카드=환영안개술사 | ∅ | self | modify_stats | ap=+2;hp=+2 | while_on_field | medium | 상성효과

### X08156 | 범고래 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 포인트배리어 : AP0 이하 공격시 상대 유닛의 특수기술을 일반공격기술로 영구히 변경하고, AP/HP 영구히 3감소. / ▶ 해당 유닛은 트라이브오라 능력을 가지고 있습니다. / ★ 트라이브오라 : 아군 필드 자신과 같은 종족의 유닛은 AP/HP+1(자신제외).
- 특수기술: 포인트배리어
- 현재 줄(검토 대상):
  - r1 | 포인트배리어 : AP0 이하 공격시 상대 유닛의 특수기술을 일반공격기술로 영구히 변경 | on_attack | AP ≤ 0 | ∅ | opponent | replace_skill | skill=일반공격 | permanent | high | 포인트배리어
  - r2 | AP/HP 영구히 3감소 | on_attack | AP ≤ 0 | ∅ | opponent | modify_stats | ap=-3;hp=-3 | permanent | high | 포인트배리어
  - r3 | 아군 필드 자신과 같은 종족의 유닛은 AP/HP+1(자신제외) | passive | 아군 필드 같은 종족 유닛; 자신 제외 | ∅ | all_allies | modify_stats | ap=+1;hp=+1 | while_on_field | medium | 트라이브오라

### X08157 | 13시의손님 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 방어무시 : 상대의 DP를 무시하고 HP를 직접공격한다. / ☆ 섀도우쉬프트 ●● : 자신의 유지비1 영구히 제거.(최대 유지비가 하나 남을 때까지 사용할 수 있습니다). / ▶ 이 유닛의 이름은 5글자입니다.
- 특수기술: 방어무시
- 현재 줄(검토 대상):
  - r1 | 방어무시 : 상대의 DP를 무시하고 HP를 직접공격한다. | on_attack | ∅ | ∅ | opponent | ignore_dp | ∅ | this_attack | high | 방어무시
  - r2 | 자신의 유지비1 영구히 제거 | activated | 자신의 유지비 > 1 | ●● | self | modify_upkeep | upkeep=-1;min=1 | permanent | medium | 섀도우쉬프트; ● 의미 미확정
  - r3 | 이 유닛의 이름은 5글자입니다. | passive | ∅ | ∅ | self | none | ∅ | instant | high | 카드 정보; 기간정리1210:R4b

### X08158 | 플레임소서러 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 화염공격 : AP1 이상으로 공격시 상대는 DP-1, HP-1(DP에 막힐 시 무효) / ☆ 섀도우쉬프트 ●● : 자신의 유지비1 영구히 제거. (최대 유지비가 하나 남을 때까지 사용할 수 있습니다).
- 특수기술: 화염공격
- 현재 줄(검토 대상):
  - r1 | 화염공격 : AP1 이상으로 공격시 상대는 DP-1, HP-1(DP에 막힐 시 무효) | on_attack | AP ≥ 1; 상대 공격이 DP에 막히지 않음 | ∅ | opponent | modify_stats | dp=-1;hp=-1 | n_turns:1 | medium | 화염공격
  - r2 | 자신의 유지비1 영구히 제거 | activated | 자신의 유지비 > 1 | ●● | self | modify_upkeep | upkeep=-1;min=1 | permanent | medium | 섀도우쉬프트; ● 의미 미확정

### X08159 | 라비앙로즈 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: ☆ 섀도우쉬프트 ●● : 자신의 유지비1 영구히 제거. (최대 유지비가 하나 남을 때까지 사용할 수 있습니다).
- 특수기술: 일반공격
- 현재 줄(검토 대상):
  - r1 | 자신의 유지비1 영구히 제거 | activated | 자신의 유지비 > 1 | ●● | self | modify_upkeep | upkeep=-1;min=1 | permanent | medium | 섀도우쉬프트; ● 의미 미확정

### X08160 | 고양이지휘관 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 환상제어 : AP 1이상으로 공격시, 적유닛이 상태보유 유닛이면 AP/DP=0, HP=1 / ☆ 섀도우쉬프트 ●● : 자신의 유지비1 영구히 제거. (최대 유지비가 하나 남을 때까지 사용할 수 있습니다).
- 특수기술: 환상제어
- 현재 줄(검토 대상):
  - r1 | 환상제어 : AP 1이상으로 공격시, 적유닛이 상태보유 유닛이면 AP/DP=0, HP=1 | on_attack | AP ≥ 1; 적 유닛이 상태 보유 | ∅ | opponent | set_stats | ap=0;dp=0;hp=1 | n_turns:1 | high | 환상제어
  - r2 | 자신의 유지비1 영구히 제거 | activated | 자신의 유지비 > 1 | ●● | self | modify_upkeep | upkeep=-1;min=1 | permanent | medium | 섀도우쉬프트; ● 의미 미확정

### X08161 | 배틀페가수스 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 돌진공격 : 상대를 공격시 자신의 AP에 DP를 더해 공격. / ☆ 섀도우쉬프트 ●● : 자신의 유지비1 영구히 제거. (최대 유지비가 하나 남을 때까지 사용할 수 있습니다).
- 특수기술: 돌진공격
- 현재 줄(검토 대상):
  - r1 | 상대를 공격시 자신의 AP에 DP를 더해 공격 | on_attack | ∅ | ∅ | self | set_attack_power | AP+DP | this_attack | high | 돌진공격
  - r2 | 자신의 유지비1 영구히 제거 | activated | 자신의 유지비 > 1 | ●● | self | modify_upkeep | upkeep=-1;min=1 | permanent | medium | 섀도우쉬프트; ● 의미 미확정

### X08162 | 전쟁의여신 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 마일리지상점이동 / 무구소환 : AP 1 이상 공격시, 적군 유닛의 AP와 HP 수치를 비교하여 AP 수치가 높으면 [여신의검] 아이템을, HP 수치가 높으면 [여신의투구] 아이템을 장착한다, AP와 HP 수치가 동일할 경우, 효과없음. / ☆ 상성카드 : 여신의투구 : DC+1, 여신의검 : HC+1.
- 특수기술: 무구소환
- 현재 줄(검토 대상):
  - r1 | 마일리지상점이동 | passive | ∅ | ∅ | self | none | ∅ | instant | high | 획득처 정보; 게임 효과 없음; 기간정리1210:R4b
  - r2 | AP 1 이상 공격시, 적군 유닛의 AP와 HP 수치를 비교하여 AP 수치가 높으면 [여신의검] 아이템을 | on_attack | AP ≥ 1; 적군 유닛 AP > HP | ∅ | self | equip_card | card=여신의검 | instant | medium | 무구소환; 대상은 자신으로 해석, 장착 대상 문장 생략
  - r3 | HP 수치가 높으면 [여신의투구] 아이템을 장착한다 | on_attack | AP ≥ 1; 적군 유닛 HP > AP | ∅ | self | equip_card | card=여신의투구 | instant | medium | 무구소환; AP와 HP가 같으면 발동하지 않음
  - r4 | 여신의투구 : DC+1 | passive | 상성카드=여신의투구 | ∅ | other | modify_coin | dp_coin=+1 | while_on_field | medium | 사용자 확정: DC 부가 수치는 별도 행 보존; 의미 미확정; C/AC/DC/HC=코인 계열(사용자 확인 12-10)
  - r5 | 여신의검 : HC+1 | passive | 상성카드=여신의검 | ∅ | other | modify_coin | hp_coin=+1 | while_on_field | medium | 사용자 확정: HC 부가 수치는 별도 행 보존; 의미 미확정; C/AC/DC/HC=코인 계열(사용자 확인 12-10)
