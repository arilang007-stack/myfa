# REVIEW_133 — 효과 35개 재검수 (X08199 ~ X08237, 종류: 유닛)

이 작업은 **이미 만들어진 효과 표를 원문과 다시 대조해 틀린 곳을 찾는 일**이다. 새로 분류하는 일이 아니다. 이전 맥락은 없다고 생각하고 아래 순서를 **번호대로** 따른다.

## 순서
1. **`data/effects/review/REVIEW_RULES.md`를 끝까지 읽는다.** 판정 기준·오류 유형·출력 형식이 거기 있다. (읽지 않고 시작하면 결과를 쓸 수 없다.)
2. **`data/effects/orders/LITE_RULES.md`를 끝까지 읽는다.** 허용 값(trigger/target/operation/duration)과 확정 규칙이 거기 있다.
3. 이 파일 아래의 ID 블록을 **위에서부터 하나씩** 읽는다. 블록마다 REVIEW_RULES 3장의 순서(원문 조각 나누기 → 조각마다 대응 줄 찾기 → 줄 점검 → 판정)를 **실제로 수행**한다. 코드·키워드 검색으로 자동 판정하지 않는다.
4. ID마다 판정 한 줄을 `data/effects/review/results/REVIEW_133_verdict.csv`에 쓴다 (OK / FIX / ASK).
5. FIX인 ID는 **그 ID의 줄 전체를 고친 버전**으로 `data/effects/review/results/REVIEW_133_fixrows.csv`에 쓴다 (12열 표준 형식, REVIEW_RULES 6장).
6. 제출 전에 REVIEW_RULES 8장의 자체 점검을 한다.
7. `data/effects/PROGRESS.md` 맨 아래에 한 줄 추가하고, 작업 브랜치 `chatgpt-workspace`에만 저장한다(`main`은 읽기 전용). 그다음 **멈추고** 보고한다. 다음 주문서는 사용자가 지시할 때만 시작한다.

- 결과 파일 1: `data/effects/review/results/REVIEW_133_verdict.csv`
- 결과 파일 2: `data/effects/review/results/REVIEW_133_fixrows.csv` (FIX가 하나도 없으면 헤더만 있는 파일)
- 보고 형식(한 줄): `REVIEW_133 완료. ID 35/35, OK a / FIX b / ASK c, 불확실: X0….`
- 이 파일에 있는 ID만 다룬다. 다른 ID·다른 파일의 내용을 가져와 섞지 않는다.

## 줄 표기법
현재 줄은 `r번호 | source_span | trigger | condition | cost | target | operation | value | duration | confidence | note` 순서다. `∅`는 빈칸이다. 원문의 `/`는 카드 위 줄바꿈 자리이므로 문장을 이어서 읽는다.

---

### X08199 | 천하명궁 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 마일리지상점이동 / 시체폭발 / 적군 파괴시 파괴된 적군 체력치로 적군 전체 HP에 단계별 데미지를 준다. / ☆ 섀도우쉬프트 : 자신의 종족과 소속을 아군핸드 유닛1의 종족과 소속으로 영구히 변경. / ▶ 비용 : 1무소울.
- 특수기술: 시체폭발
- 현재 줄(검토 대상):
  - r1 | 적군 파괴시 파괴된 적군 체력치로 적군 전체 HP에 단계별 데미지를 준다. | on_kill | 적군 파괴 | ∅ | all_enemies | deal_damage | damage=파괴된 적군 체력치;mode=단계별 | instant | medium | 단계별 데미지 산식 미확정
  - r2 | 자신의 종족과 소속을 아군핸드 유닛1의 종족과 소속으로 영구히 변경. | activated | ∅ | 1무소울 | self | change_affiliation | race=아군핸드 유닛1의 종족;affiliation=아군핸드 유닛1의 소속 | permanent | medium | 섀도우쉬프트; 비용 1무소울

### X08200 | 궁요희 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 마일리지상점이동 / 이미테이트 / 적1 파괴시, 파괴된 유닛의 레벨 이하이고 유니크가 아닌 아군핸드 불속성 마법카드1을 아군 핸드빈공간에 복사 생성. / ☆ 섀도우쉬프트 : 자신의 종족과 소속을 아군핸드 유닛1의 종족과 소속으로 영구히 변경. / ▶ 비용 : 1무소울.
- 특수기술: 이미테이트
- 현재 줄(검토 대상):
  - r1 | 적1 파괴시, 파괴된 유닛의 레벨 이하이고 유니크가 아닌 아군핸드 불속성 마법카드1을 아군 핸드빈공간에 복사 생성. | on_kill | 적 1 파괴; 생성 대상 레벨 ≤ 파괴된 유닛 레벨; 유니크가 아님 | ∅ | ally_hand_card_one | create_card | copy=아군 핸드 불속성 마법카드 1;destination=아군 핸드 빈공간 | instant | medium | 대상 선택·복사 생성의 정확한 카드 참조 미확정
  - r2 | 자신의 종족과 소속을 아군핸드 유닛1의 종족과 소속으로 영구히 변경. | activated | ∅ | 1무소울 | self | change_affiliation | race=아군핸드 유닛1의 종족;affiliation=아군핸드 유닛1의 소속 | permanent | medium | 섀도우쉬프트; 비용 1무소울

### X08201 | 궁요희 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 마일리지상점이동 / 이블피어싱 / 상대를 파괴시킨 뒤 남은 데미지를 적 필드 다음 유니트에게 준다. / ☆ 섀도우쉬프트 : 자신의 종족과 소속을 아군핸드 유닛1의 종족과 소속으로 영구히 변경. / ▶ 비용 : 1무소울.
- 특수기술: 이블피어싱
- 현재 줄(검토 대상):
  - r1 | 마일리지상점이동 | passive | ∅ | ∅ | self | none | ∅ | instant | high | 획득처 정보; 기간정리1210:R4b
  - r2 | 자신의 종족 | activated | ∅ | 1무소울 | self | change_race | race=아군핸드 유닛1의 종족 | permanent | medium | 섀도우쉬프트
  - r3 | 과 소속을 아군핸드 유닛1의 종족과 소속으로 영구히 변경. | activated | ∅ | ∅ | self | change_affiliation | affiliation=아군핸드 유닛1의 소속 | permanent | medium | 섀도우쉬프트
  - r4 | 상대를 파괴시킨 뒤 남은 데미지를 적 필드 다음 유니트에게 준다. | on_kill | ∅ | ∅ | next_enemy_field_unit | deal_damage | damage=남은 데미지 | instant | medium | 처치 후 잔여 데미지 전달

### X08202 | 일시일살 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 마일리지상점이동 / 브레인스톰 / 자신 파괴시, 적 핸드카드 중 최고레벨 카드1을 1레벨 감소, NCS로 변경하여 아군 핸드 빈공간에 복사생성. / ☆ 섀도우쉬프트 : 자신의 종족과 소속을 아군핸드 유닛1의 종족과 소속으로 영구히 변경. / ▶ 비용 : 1무소울.
- 특수기술: 브레인스톰
- 현재 줄(검토 대상):
  - r1 | 마일리지상점이동 | passive | ∅ | ∅ | self | none | ∅ | instant | high | 획득처 정보; 기간정리1210:R4b
  - r2 | 자신의 종족 | activated | ∅ | 1무소울 | self | change_race | race=아군핸드 유닛1의 종족 | permanent | medium | 섀도우쉬프트
  - r3 | 과 소속을 아군핸드 유닛1의 종족과 소속으로 영구히 변경. | activated | ∅ | ∅ | self | change_affiliation | affiliation=아군핸드 유닛1의 소속 | permanent | medium | 섀도우쉬프트
  - r4 | 적 핸드카드 중 최고레벨 카드1을 1레벨 감소, | on_destroy | 자신 파괴시 | ∅ | enemy_hand_card_one | modify_level | level=-1;select=최고레벨 | n_turns:1 | medium | 최고레벨 동률 선택 미확정
  - r5 | NCS로 변경하여 | on_destroy | 자신 파괴시 | ∅ | enemy_hand_card_one | change_attribute | attribute=NCS | n_turns:1 | medium | NCS 속성 의미 미확정
  - r6 | 아군 핸드 빈공간에 복사생성. | on_destroy | 자신 파괴시 | ∅ | other | create_card | card=변경 대상 카드의 복사;destination=아군 핸드 빈공간 | instant | medium | 대상 선택·복사 시점 미확정

### X08203 | 일시일살 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 마일리지상점이동 / 소울회수 / 상대를 파괴시키면 다음턴 소울 생성시 소멸유닛의 소환소울 추가. / ☆ 섀도우쉬프트 : 자신의 종족과 소속을 아군핸드 유닛1의 종족과 소속으로 영구히 변경. / ▶ 비용 : 1무소울.
- 특수기술: 소울회수
- 현재 줄(검토 대상):
  - r1 | 마일리지상점이동 | passive | ∅ | ∅ | self | none | ∅ | instant | high | 획득처 정보; 기간정리1210:R4b
  - r2 | 자신의 종족 | activated | ∅ | 1무소울 | self | change_race | race=아군핸드 유닛1의 종족 | permanent | medium | 섀도우쉬프트
  - r3 | 과 소속을 아군핸드 유닛1의 종족과 소속으로 영구히 변경. | activated | ∅ | ∅ | self | change_affiliation | affiliation=아군핸드 유닛1의 소속 | permanent | medium | 섀도우쉬프트
  - r4 | 상대를 파괴시키면 다음턴 소울 생성시 소멸유닛의 소환소울 추가. | on_kill | ∅ | ∅ | own_player | generate_soul | soul=소멸 유닛의 소환소울;when=next_turn | instant | medium | 소멸 유닛의 소환소울 추가

### X08204 | 소녀신궁 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 마일리지상점이동 / 소울컨퓨젼 / AP1 이상 공격시, 적 행동가능한 다음위치 유닛1의 AP가 아군 남은 무솔과 홀짝이 같으면 AP=0 / ☆ 섀도우쉬프트 : 자신의 종족과 소속을 아군핸드 유닛1의 종족과 소속으로 영구히 변경. / ▶ 비용 : 1무소울.
- 특수기술: 소울컨퓨젼
- 현재 줄(검토 대상):
  - r1 | 마일리지상점이동 | passive | ∅ | ∅ | self | none | ∅ | instant | high | 획득처 정보; 기간정리1210:R4b
  - r2 | 자신의 종족 | activated | ∅ | 1무소울 | self | change_race | race=아군핸드 유닛1의 종족 | permanent | medium | 섀도우쉬프트
  - r3 | 과 소속을 아군핸드 유닛1의 종족과 소속으로 영구히 변경. | activated | ∅ | ∅ | self | change_affiliation | affiliation=아군핸드 유닛1의 소속 | permanent | medium | 섀도우쉬프트
  - r4 | AP1 이상 공격시, 적 행동가능한 다음위치 유닛1의 AP가 아군 남은 무솔과 홀짝이 같으면 AP=0 | on_attack | AP ≥ 1; 적 다음 위치 유닛 행동 가능; AP와 남은 무소울의 홀짝 일치 | ∅ | next_enemy_field_unit | set_stats | ap=0 | n_turns:1 | medium | 홀짝 비교식

### X08205 | 소녀신궁 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 마일리지상점이동 / 네추럴힐링 / 공격시 아군 핸드 필드 유닛 전체 HP+1. / ☆ 섀도우쉬프트 : 자신의 종족과 소속을 아군핸드 유닛1의 종족과 소속으로 영구히 변경. / ▶ 비용 : 1무소울.
- 특수기술: 네추럴힐링
- 현재 줄(검토 대상):
  - r1 | 마일리지상점이동 | passive | ∅ | ∅ | self | none | ∅ | instant | high | 획득처 정보; 기간정리1210:R4b
  - r2 | 자신의 종족 | activated | ∅ | 1무소울 | self | change_race | race=아군핸드 유닛1의 종족 | permanent | medium | 섀도우쉬프트
  - r3 | 과 소속을 아군핸드 유닛1의 종족과 소속으로 영구히 변경. | activated | ∅ | ∅ | self | change_affiliation | affiliation=아군핸드 유닛1의 소속 | permanent | medium | 섀도우쉬프트
  - r4 | 공격시 아군 핸드 필드 유닛 전체 HP+1. | on_attack | ∅ | ∅ | other | modify_stats | hp=+1 | n_turns:1 | medium | 아군 핸드 및 필드 유닛 전체; target 전용값 없음

### X08206 | 신궁부대대장 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 마일리지상점이동 / 히어로크라잉 / 적1 파괴시, 자신 킬수 홀수면 적 행동가능 다음위치 유닛1 기호없는 곳에 ▼영구부여, 짝수면 아군 다음위치 유닛1의 공방 기호 없는곳에 ▲영구부여. / ☆ 섀도우쉬프트 : 자신의 종족과 소속을 아군핸드 유닛1의 종족과 소속으로 영구히 변경. / ▶ 비용 : 1무소울.
- 특수기술: 히어로크라잉
- 현재 줄(검토 대상):
  - r1 | 마일리지상점이동 | passive | ∅ | ∅ | self | none | ∅ | instant | high | 획득처 정보; 기간정리1210:R4b
  - r2 | 자신의 종족 | activated | ∅ | 1무소울 | self | change_race | race=아군핸드 유닛1의 종족 | permanent | medium | 섀도우쉬프트
  - r3 | 과 소속을 아군핸드 유닛1의 종족과 소속으로 영구히 변경. | activated | ∅ | ∅ | self | change_affiliation | affiliation=아군핸드 유닛1의 소속 | permanent | medium | 섀도우쉬프트
  - r4 | 적 행동가능 다음위치 유닛1 기호없는 곳에 ▼영구부여, | on_kill | 적 1 파괴; 자신 킬 수 홀수 | ∅ | next_enemy_field_unit | set_symbol | symbol=▼;scope=기호 없는 능력치 | permanent | medium | 홀수 분기; 적용 능력치 범위 미확정
  - r5 | 아군 다음위치 유닛1의 공방 기호 없는곳에 ▲영구부여. | on_kill | 적 1 파괴; 자신 킬 수 짝수 | ∅ | next_ally_field_unit | set_symbol | ap=▲;dp=▲;scope=기호 없는 곳 | permanent | medium | 짝수 분기; 공방=AP/DP

### X08207 | 신궁부대대장 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 마일리지상점이동 / 모랄라이징 / AP2 이상으로 공격시 자신 AP-2, 자신제외 아군 필드 유닛 전체 영구히 AP1 상승. / ☆ 섀도우쉬프트 : 자신의 종족과 소속을 아군핸드 유닛1의 종족과 소속으로 영구히 변경. / ▶ 비용 : 1무소울.
- 특수기술: 모랄라이징
- 현재 줄(검토 대상):
  - r1 | 마일리지상점이동 | passive | ∅ | ∅ | self | none | ∅ | instant | high | 획득처 정보; 기간정리1210:R4b
  - r2 | 자신의 종족 | activated | ∅ | 1무소울 | self | change_race | race=아군핸드 유닛1의 종족 | permanent | medium | 섀도우쉬프트
  - r3 | 과 소속을 아군핸드 유닛1의 종족과 소속으로 영구히 변경. | activated | ∅ | ∅ | self | change_affiliation | affiliation=아군핸드 유닛1의 소속 | permanent | medium | 섀도우쉬프트
  - r4 | AP2 이상으로 공격시 자신 AP-2, | on_attack | AP ≥ 2 | ∅ | self | modify_stats | ap=-2 | this_attack | high | ∅
  - r5 | 자신제외 아군 필드 유닛 전체 영구히 AP1 상승. | on_attack | AP ≥ 2 | ∅ | all_allies | modify_stats | ap=+1 | permanent | high | ∅

### X08208 | 백발백중 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 마일리지상점이동 / 황폐화 / 적1 파괴시, 자신의 킬수만큼의 LP와 생성무솔을 가지는 메마른대지 카드1을 아군 핸드 빈공간에 생성 (최대 LP, 소울=3) / ☆ 섀도우쉬프트 : 자신의 종족과 소속을 아군핸드 유닛1의 종족과 소속으로 영구히 변경. / ▶ 비용 : 1무소울.
- 특수기술: 황폐화
- 현재 줄(검토 대상):
  - r1 | 마일리지상점이동 | passive | ∅ | ∅ | self | none | ∅ | instant | high | 획득처 정보; 기간정리1210:R4b
  - r2 | 자신의 종족 | activated | ∅ | 1무소울 | self | change_race | race=아군핸드 유닛1의 종족 | permanent | medium | 섀도우쉬프트
  - r3 | 과 소속을 아군핸드 유닛1의 종족과 소속으로 영구히 변경. | activated | ∅ | ∅ | self | change_affiliation | affiliation=아군핸드 유닛1의 소속 | permanent | medium | 섀도우쉬프트
  - r4 | 적1 파괴시, 자신의 킬수만큼의 LP와 생성무솔을 가지는 메마른대지 카드1을 아군 핸드 빈공간에 생성 (최대 LP, 소울=3) | on_kill | 적 1 파괴 | ∅ | other | create_card | card=메마른대지;lp=min(킬 수,3);generated_neutral_soul=min(킬 수,3);destination=아군 핸드 빈공간 | instant | medium | LP와 생성 무소울 각각 최대 3

### X08209 | 백발백중 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 마일리지상점이동 / 스톤드로잉 / 상대를 파괴시키면 아군 필드 다음 위치에 낙석 1장이 행동불능으로 소환된다. / ☆ 섀도우쉬프트 : 자신의 종족과 소속을 아군핸드 유닛1의 종족과 소속으로 영구히 변경. / ▶ 비용 : 1무소울.
- 특수기술: 스톤드로잉
- 현재 줄(검토 대상):
  - r1 | 마일리지상점이동 | passive | ∅ | ∅ | self | none | ∅ | instant | high | 획득처 정보; 기간정리1210:R4b
  - r2 | 자신의 종족 | activated | ∅ | 1무소울 | self | change_race | race=아군핸드 유닛1의 종족 | permanent | medium | 섀도우쉬프트
  - r3 | 과 소속을 아군핸드 유닛1의 종족과 소속으로 영구히 변경. | activated | ∅ | ∅ | self | change_affiliation | affiliation=아군핸드 유닛1의 소속 | permanent | medium | 섀도우쉬프트
  - r4 | 상대를 파괴시키면 아군 필드 다음 위치에 낙석 1장이 행동불능으로 소환된다. | on_kill | ∅ | ∅ | next_ally_field_unit | create_card | card=낙석;count=1;action=불능 | instant | high | 다음 위치 소환

### X08210 | 천재궁사 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 마일리지상점이동 / 길티컨션스 / AP1 이상 공격시, 상대 유닛 킬수가 홀수면 킬수+1만큼 아군 필드 유닛 전체 공체 증가 짝수면 핸드 유닛 전체 공체 증가. / ☆ 섀도우쉬프트 : 자신의 종족과 소속을 아군핸드 유닛1의 종족과 소속으로 영구히 변경. / ▶ 비용 : 1무소울.
- 특수기술: 길티컨션스
- 현재 줄(검토 대상):
  - r1 | 마일리지상점이동 | passive | ∅ | ∅ | self | none | ∅ | instant | high | 획득처 정보; 기간정리1210:R4b
  - r2 | 자신의 종족 | activated | ∅ | 1무소울 | self | change_race | race=아군핸드 유닛1의 종족 | permanent | medium | 섀도우쉬프트
  - r3 | 과 소속을 아군핸드 유닛1의 종족과 소속으로 영구히 변경. | activated | ∅ | ∅ | self | change_affiliation | affiliation=아군핸드 유닛1의 소속 | permanent | medium | 섀도우쉬프트
  - r4 | 킬수+1만큼 아군 필드 유닛 전체 공체 증가 | on_attack | AP ≥ 1; 상대 유닛 킬 수 홀수 | ∅ | all_allies | modify_stats | ap=+(상대 킬 수+1);hp=+(상대 킬 수+1) | n_turns:1 | medium | 공체=AP/HP
  - r5 | 짝수면 핸드 유닛 전체 공체 증가. | on_attack | AP ≥ 1; 상대 유닛 킬 수 짝수 | ∅ | ally_hand_all | modify_stats | ap=+(상대 킬 수+1);hp=+(상대 킬 수+1) | n_turns:1 | medium | 킬 수+1 증가량이 짝수 분기에도 적용되는지 해석

### X08211 | 천재궁사 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 마일리지상점이동 / 서먼라이팅 : 적군 파괴시 아군 필드 다음 위치에 라이트닝볼트 1장 생성. / ☆ 섀도우쉬프트 : 자신의 종족과 소속을 아군핸드 유닛1의 종족과 소속으로 영구히 변경. / ▶ 비용 : 1무소울.
- 특수기술: 서먼라이팅
- 현재 줄(검토 대상):
  - r1 | 마일리지상점이동 | passive | ∅ | ∅ | self | none | ∅ | instant | high | 획득처 정보; 기간정리1210:R4b
  - r2 | 자신의 종족 | activated | ∅ | 1무소울 | self | change_race | race=아군핸드 유닛1의 종족 | permanent | medium | 섀도우쉬프트
  - r3 | 과 소속을 아군핸드 유닛1의 종족과 소속으로 영구히 변경. | activated | ∅ | ∅ | self | change_affiliation | affiliation=아군핸드 유닛1의 소속 | permanent | medium | 섀도우쉬프트
  - r4 | 적군 파괴시 아군 필드 다음 위치에 라이트닝볼트 1장 생성. | on_kill | ∅ | ∅ | next_ally_field_unit | create_card | card=라이트닝볼트;count=1 | instant | high | ∅

### X08212 | 테네브리스 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: ★ 사신의그림자(공격기술) : 공격시 해당 히어로가 지닌 히어로 능력 카운터 수가 1 상승합니다. / ★ 사신의그림자(히어로, 3카운터) : 사용시, 아군백필드 암흑 지형 수가 홀수이면 사신홀수베기, 짝수이면 사신짝수베기를 아군 필드 빈공간 1에 소환.▶ 사신홀수베기 : 아군 적군 홀수레벨 유닛에게 HP-레벨 만큼 HP 데미지.▶ 사신짝수베기 : 아군 적군 짝수레벨 유닛에게 레벨만큼의 HP 데미지.▶ 좌측 히어로 창을 클릭한 후 자신의 메인페이즈에 활성화된 버튼을 눌러 사용이 가능합니다(암흑속성 히어로 레벨 16 이상 필요).▶ 히어로 특수능력은 카드복사의 대상이 되지 않습니다.
- 특수기술: 암흑
- 현재 줄(검토 대상):
  - r1 | 공격시 해당 히어로가 지닌 히어로 능력 카운터 수가 1 상승합니다. | on_attack | ∅ | ∅ | own_player | modify_hero_point | hero_point=히어로 능력 카운터;value=+1 | instant | high | 사용자 확정: 히어로 능력 카운터 증감은 히어로 포인트 증감과 같은 개념; 기간정리1210:R1
  - r2 | 아군백필드 암흑 지형 수가 홀수이면 사신홀수베기, | activated | 암흑속성 히어로 레벨 ≥ 16 | 3카운터 | ally_empty_slot | create_card | card=사신홀수베기;count=1 | instant | medium | 홀수 지형 분기
  - r3 | 짝수이면 사신짝수베기를 아군 필드 빈공간 1에 소환. | activated | 암흑속성 히어로 레벨 ≥ 16; 암흑 지형 수 짝수 | 3카운터 | ally_empty_slot | create_card | card=사신짝수베기;count=1 | instant | medium | 짝수 지형 분기
  - r4 | 아군 적군 홀수레벨 유닛에게 HP-레벨 만큼 HP 데미지. | on_summon | 사신홀수베기 소환; 홀수 레벨 | ∅ | all_allies | deal_damage | hp_damage=대상 레벨 | instant | medium | 아군 홀수 레벨
  - r5 | 적군 홀수레벨 유닛에게 HP-레벨 만큼 HP 데미지. | on_summon | 사신홀수베기 소환; 홀수 레벨 | ∅ | all_enemies | deal_damage | hp_damage=대상 레벨 | instant | medium | 적군 홀수 레벨
  - r6 | 아군 적군 짝수레벨 유닛에게 레벨만큼의 HP 데미지. | on_summon | 사신짝수베기 소환; 짝수 레벨 | ∅ | all_allies | deal_damage | hp_damage=대상 레벨 | instant | medium | 아군 짝수 레벨
  - r7 | 적군 짝수레벨 유닛에게 레벨만큼의 HP 데미지. | on_summon | 사신짝수베기 소환; 짝수 레벨 | ∅ | all_enemies | deal_damage | hp_damage=대상 레벨 | instant | medium | 적군 짝수 레벨

### X08213 | 크로라이드 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: ★ 불꽃의씨앗(공격기술) : 공격시 해당 히어로가 지닌 히어로 능력 카운터 수가 1 상승합니다. / ★ 불꽃의씨앗(히어로, 3카운터) : 사용시, 아군 생성 유소울이 모두 불이면 파이어볼, 없거나 2종류 이상일 경우 더블파이어를 아군 필드 빈공간 1에 소환.▶ 파이어볼 : 적군 필드 유닛 1,2,3에게 HP 2 데미지.▶ 더블파이어 : 적군 필드 유닛 1,2에게 HP 3 데미지.▶ 좌측 히어로 창을 클릭한 후 자신의 메인페이즈에 활성화된 버튼을 눌러 사용이 가능합니다(불속성 히어로 레벨 16 이상 필요).▶ 히어로 특수능력은 카드복사의 대상이 되지 않습니다.
- 특수기술: 파이어볼
- 현재 줄(검토 대상):
  - r1 | 공격시 해당 히어로가 지닌 히어로 능력 카운터 수가 1 상승합니다. | on_attack | ∅ | ∅ | own_player | modify_hero_point | hero_point=히어로 능력 카운터;value=+1 | instant | high | 사용자 확정: 히어로 능력 카운터 증감은 히어로 포인트 증감과 같은 개념; 기간정리1210:R1
  - r2 | 아군 생성 유소울이 모두 불이면 파이어볼, | activated | 불속성 히어로 레벨 ≥ 16; 생성 유소울 모두 불 | 3카운터 | ally_empty_slot | create_card | card=파이어볼;count=1 | instant | medium | 생성 유소울 속성 조건
  - r3 | 없거나 2종류 이상일 경우 더블파이어를 아군 필드 빈공간 1에 소환. | activated | 불속성 히어로 레벨 ≥ 16; 생성 유소울 없음 또는 2종류 이상 | 3카운터 | ally_empty_slot | create_card | card=더블파이어;count=1 | instant | medium | 생성 유소울 조건
  - r4 | 적군 필드 유닛 1 | on_summon | 파이어볼 소환 | ∅ | enemy_field_unit_1 | deal_damage | hp_damage=2 | instant | high | ∅
  - r5 | 2, | on_summon | 파이어볼 소환 | ∅ | enemy_field_unit_2 | deal_damage | hp_damage=2 | instant | high | ∅
  - r6 | 3에게 HP 2 데미지. | on_summon | 파이어볼 소환 | ∅ | enemy_field_unit_3 | deal_damage | hp_damage=2 | instant | high | ∅
  - r7 | 적군 필드 유닛 1,2에게 HP 3 데미지. | on_summon | 더블파이어 소환 | ∅ | enemy_field_unit_1 | deal_damage | hp_damage=3 | instant | high | ∅
  - r8 | 2에게 HP 3 데미지. | on_summon | 더블파이어 소환 | ∅ | enemy_field_unit_2 | deal_damage | hp_damage=3 | instant | high | ∅

### X08214 | 메리나 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: ★ 얼음의칼날(공격기술) : 공격시 해당 히어로가 지닌 히어로 능력 카운터 수가 1 상승합니다. / ★ 얼음의칼날(히어로, 3카운터) : 사용시, 아군 백필드 물의근원지 수의 절반(올림) 만큼 아군 필드 유닛 1의 DP를 증가시키고, 프로즌커터를 아군 필드 빈공간 1에 소환한다.▶ 프로즌커터 : 아군 필드 유닛 1의 DP는 0이 되고, 감소된 수치만큼 적 필드 유닛 1,2의 AP/HP가 감소한다.▶ 좌측 히어로 창을 클릭한 후 자신의 메인페이즈에 활성화된 버튼을 눌러 사용이 가능합니다(물속성 히어로 레벨 16 이상 필요).▶ 히어로 특수능력은 카드복사의 대상이 되지 않습니다.
- 특수기술: 일반공격
- 현재 줄(검토 대상):
  - r1 | 공격시 해당 히어로가 지닌 히어로 능력 카운터 수가 1 상승합니다. | on_attack | ∅ | ∅ | own_player | modify_hero_point | hero_point=히어로 능력 카운터;value=+1 | instant | high | 사용자 확정: 히어로 능력 카운터 증감은 히어로 포인트 증감과 같은 개념; 기간정리1210:R1
  - r2 | 아군 백필드 물의근원지 수의 절반(올림) 만큼 아군 필드 유닛 1의 DP를 증가시키고, | activated | 물속성 히어로 레벨 ≥ 16 | 3카운터 | ally_field_unit_1 | modify_stats | dp=+(물의근원지 수/2, 올림) | n_turns:1 | medium | 수량 산식
  - r3 | 프로즌커터를 아군 필드 빈공간 1에 소환한다. | activated | 물속성 히어로 레벨 ≥ 16 | 3카운터 | ally_empty_slot | create_card | card=프로즌커터;count=1 | instant | high | ∅
  - r4 | 아군 필드 유닛 1의 DP는 0이 되고, | on_summon | 프로즌커터 소환 | ∅ | ally_field_unit_1 | set_stats | dp=0 | n_turns:1 | high | ∅
  - r5 | 적 필드 유닛 1 | on_summon | 프로즌커터 소환 | ∅ | enemy_field_unit_1 | modify_stats | ap=-(감소된 DP);hp=-(감소된 DP) | n_turns:1 | medium | 감소된 DP만큼 감소
  - r6 | 2의 AP/HP가 감소한다. | on_summon | 프로즌커터 소환 | ∅ | enemy_field_unit_2 | modify_stats | ap=-(감소된 DP);hp=-(감소된 DP) | n_turns:1 | medium | 감소된 DP만큼 감소

### X08215 | 트룬카티스 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: ★ 늑대무리(공격기술) : 공격시 해당 히어로가 지닌 히어로 능력 카운터 수가 1 상승합니다. / ★ 늑대무리(히어로, 3카운터) : 사용시, 아군 핸드 카드 1을 소각하고, 소각한 카드 레벨에 따라 비스트그루핑을 아군 필드 빈공간 1에 소환한다.4레벨 이하(지형포함) : 1장.5~7레벨 : 2장.8레벨 이상 : 3장.▶ 비스트그루핑 : 적 맨 뒤 유닛에게 아군 적군 핸드 빈공간 수 만큼 HP 데미지.▶ 좌측 히어로 창을 클릭한 후 자신의 메인페이즈에 활성화된 버튼을 눌러 사용이 가능합니다(숲속성 히어로 레벨 16 이상 필요).▶ 히어로 특수능력은 카드복사의 대상이 되지 않습니다.
- 특수기술: 일반공격
- 현재 줄(검토 대상):
  - r1 | 공격시 해당 히어로가 지닌 히어로 능력 카운터 수가 1 상승합니다. | on_attack | ∅ | ∅ | own_player | modify_hero_point | hero_point=히어로 능력 카운터;value=+1 | instant | high | 사용자 확정: 히어로 능력 카운터 증감은 히어로 포인트 증감과 같은 개념; 기간정리1210:R1
  - r2 | 사용시, 아군 핸드 카드 1을 소각하고, | activated | 숲속성 히어로 레벨 ≥ 16 | 3카운터 | ally_hand_card_one | discard_card | count=1;from=아군 핸드 | instant | high | ∅
  - r3 | 4레벨 이하(지형포함) : 1장. | activated | 소각 카드 레벨 ≤ 4; 지형 포함 | 3카운터 | ally_empty_slot | create_card | card=비스트그루핑;count=1 | instant | high | ∅
  - r4 | 5~7레벨 : 2장. | activated | 소각 카드 레벨 5~7 | 3카운터 | ally_empty_slot | create_card | card=비스트그루핑;count=2 | instant | high | ∅
  - r5 | 8레벨 이상 : 3장. | activated | 소각 카드 레벨 ≥ 8 | 3카운터 | ally_empty_slot | create_card | card=비스트그루핑;count=3 | instant | high | ∅
  - r6 | 적 맨 뒤 유닛에게 아군 적군 핸드 빈공간 수 만큼 HP 데미지. | on_summon | 비스트그루핑 소환 | ∅ | last_enemy_field_unit | deal_damage | hp_damage=아군+적군 핸드 빈공간 수 | instant | medium | 맨 뒤 유닛

### X08217 | 콘티누스 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: ★ 사막의고독(공격기술) : 공격시 해당 히어로가 지닌 히어로 능력 카운터 수가 1 상승합니다. / ★ 사막의고독(히어로, 3카운터) : 사용시, 적군 필드 맨 앞, 맨 뒤 유닛은 유지비가 영구히 1씩 증가하고, 아군 필드 빈공간 1에 사막의갈증을 소환한다.▶ 유닛이 1기일 경우, 2유지비가 증가합니다.▶ 사막의갈증 : 유지비가 2 이상인 적군은 AP, HP -2.▶ 좌측 히어로 창을 클릭한 후 자신의 메인페이즈에 활성화된 버튼을 눌러 사용이 가능합니다(대지속성 히어로 레벨 16 이상 필요).▶ 히어로 특수능력은 카드복사의 대상이 되지 않습니다.
- 특수기술: 대지
- 현재 줄(검토 대상):
  - r1 | 공격시 해당 히어로가 지닌 히어로 능력 카운터 수가 1 상승합니다. | on_attack | ∅ | ∅ | own_player | modify_hero_point | hero_point=히어로 능력 카운터;value=+1 | permanent | high | 사용자 확정: 히어로 능력 카운터 증감은 히어로 포인트 증감과 같은 개념
  - r2 | 적군 필드 맨 앞, | activated | 대지속성 히어로 레벨 ≥ 16 | 3카운터 | enemy_field_unit_1 | modify_upkeep | upkeep=+1 | permanent | medium | 맨 앞 유닛
  - r3 | 맨 뒤 유닛은 유지비가 영구히 1씩 증가하고, | activated | 대지속성 히어로 레벨 ≥ 16; 적군 유닛 2기 이상 | 3카운터 | last_enemy_field_unit | modify_upkeep | upkeep=+1 | permanent | medium | 맨 뒤 유닛
  - r4 | 유닛이 1기일 경우, 2유지비가 증가합니다. | activated | 대지속성 히어로 레벨 ≥ 16; 적군 유닛 1기 | 3카운터 | enemy_field_unit_1 | modify_upkeep | upkeep=+2 | permanent | high | ∅
  - r5 | 아군 필드 빈공간 1에 사막의갈증을 소환한다. | activated | 대지속성 히어로 레벨 ≥ 16 | 3카운터 | ally_empty_slot | create_card | card=사막의갈증;count=1 | instant | high | ∅
  - r6 | 유지비가 2 이상인 적군은 AP, HP -2. | on_summon | 사막의갈증 소환; 유지비 ≥ 2 | ∅ | all_enemies | modify_stats | ap=-2;hp=-2 | n_turns:1 | high | ∅

### X08219 | 제노사이더 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: ★ 어비스콜링(공격기술) : 공격시 해당 히어로가 지닌 히어로 능력 카운터 수가 1 상승합니다. / ★ 어비스콜링(히어로, 1카운터) : 사용시,아군 암흑소울이 1만큼 증가하고, 1이상 누적되어 있는 아군 히어로 능력의 카운터 수가 모두 1 증가한다.▶ 좌측 히어로 창을 클릭한 후 자신의 메인페이즈에 활성화된 버튼을 눌러 사용이 가능합니다(암흑속성 히어로 레벨 6 이상 필요).▶ 히어로 특수능력은 카드복사의 대상이 되지 않습니다.
- 특수기술: 암흑
- 현재 줄(검토 대상):
  - r1 | 공격시 해당 히어로가 지닌 히어로 능력 카운터 수가 1 상승합니다. | on_attack | ∅ | ∅ | own_player | modify_hero_point | hero_point=히어로 능력 카운터;value=+1 | instant | high | 사용자 확정: 히어로 능력 카운터 증감은 히어로 포인트 증감과 같은 개념; 기간정리1210:R1
  - r2 | 사용시,아군 암흑소울이 1만큼 증가하고, | activated | 암흑속성 히어로 레벨 ≥ 6 | 1카운터 | own_player | generate_soul | type=암흑;count=1 | instant | high | ∅
  - r3 | 1이상 누적되어 있는 아군 히어로 능력의 카운터 수가 모두 1 증가한다. | activated | 암흑속성 히어로 레벨 ≥ 6; 카운터 ≥ 1 | 1카운터 | own_player | modify_hero_point | hero_point=히어로 능력 카운터;value=+1 | instant | medium | 1 이상인 아군 히어로 능력 카운터 전체; 기간정리1210:R1

### X08220 | 유나 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: ★ 인페르노콜링(공격기술) : 공격시 해당 히어로가 지닌 히어로 능력 카운터 수가 1 상승합니다. / ★ 인페르노콜링(히어로, 1카운터) : 사용시,아군 불소울이 1만큼 증가하고, 1이상 누적되어 있는 아군 히어로 능력의 카운터 수가 모두 1 증가한다.▶ 좌측 히어로 창을 클릭한 후 자신의 메인페이즈에 활성화된 버튼을 눌러 사용이 가능합니다(불속성 히어로 레벨 6 이상 필요).▶ 히어로 특수능력은 카드복사의 대상이 되지 않습니다.
- 특수기술: 일반공격
- 현재 줄(검토 대상):
  - r1 | 공격시 해당 히어로가 지닌 히어로 능력 카운터 수가 1 상승합니다. | on_attack | ∅ | ∅ | own_player | modify_hero_point | hero_point=히어로 능력 카운터;value=+1 | instant | high | 사용자 확정: 히어로 능력 카운터 증감은 히어로 포인트 증감과 같은 개념; 기간정리1210:R1
  - r2 | 사용시,아군 불소울이 1만큼 증가하고, | activated | 불속성 히어로 레벨 ≥ 6 | 1카운터 | own_player | generate_soul | type=불;count=1 | instant | high | ∅
  - r3 | 1이상 누적되어 있는 아군 히어로 능력의 카운터 수가 모두 1 증가한다. | activated | 불속성 히어로 레벨 ≥ 6; 카운터 ≥ 1 | 1카운터 | own_player | modify_hero_point | hero_point=히어로 능력 카운터;value=+1 | instant | medium | 1 이상인 아군 히어로 능력 카운터 전체; 기간정리1210:R1

### X08221 | 아나스타샤 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: ★ 오션콜링(공격기술) : 공격시 해당 히어로가 지닌 히어로 능력 카운터 수가 1 상승합니다. / ★ 오션콜링(히어로, 1카운터) : 사용시,아군 물소울이 1만큼 증가하고, 1이상 누적되어 있는 아군 히어로 능력의 카운터 수가 모두 1 증가한다.▶ 좌측 히어로 창을 클릭한 후 자신의 메인페이즈에 활성화된 버튼을 눌러 사용이 가능합니다(물속성 히어로 레벨 6 이상 필요).▶ 히어로 특수능력은 카드복사의 대상이 되지 않습니다.
- 특수기술: 일반공격
- 현재 줄(검토 대상):
  - r1 | 공격시 해당 히어로가 지닌 히어로 능력 카운터 수가 1 상승합니다. | on_attack | ∅ | ∅ | own_player | modify_hero_point | hero_point=히어로 능력 카운터;value=+1 | instant | high | 사용자 확정: 히어로 능력 카운터 증감은 히어로 포인트 증감과 같은 개념; 기간정리1210:R1
  - r2 | 사용시,아군 물소울이 1만큼 증가하고, | activated | 물속성 히어로 레벨 ≥ 6 | 1카운터 | own_player | generate_soul | type=물;count=1 | instant | high | ∅
  - r3 | 1이상 누적되어 있는 아군 히어로 능력의 카운터 수가 모두 1 증가한다. | activated | 물속성 히어로 레벨 ≥ 6; 카운터 ≥ 1 | 1카운터 | own_player | modify_hero_point | hero_point=히어로 능력 카운터;value=+1 | instant | medium | 1 이상 누적된 아군 히어로 능력 카운터 전체; 기간정리1210:R1

### X08222 | 카마로 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: ★ 포레스트콜링(공격기술) : 공격시 해당 히어로가 지닌 히어로 능력 카운터 수가 1 상승합니다. / ★ 포레스트콜링(히어로, 1카운터) : 사용시,아군 숲소울이 1만큼 증가하고, 1이상 누적되어 있는 아군 히어로 능력의 카운터 수가 모두 1 증가한다.▶ 좌측 히어로 창을 클릭한 후 자신의 메인페이즈에 활성화된 버튼을 눌러 사용이 가능합니다(숲속성 히어로 레벨 6 이상 필요).▶ 히어로 특수능력은 카드복사의 대상이 되지 않습니다.
- 특수기술: 일반공격
- 현재 줄(검토 대상):
  - r1 | 공격시 해당 히어로가 지닌 히어로 능력 카운터 수가 1 상승합니다. | on_attack | ∅ | ∅ | own_player | modify_hero_point | hero_point=히어로 능력 카운터;value=+1 | instant | high | 사용자 확정: 히어로 능력 카운터 증감은 히어로 포인트 증감과 같은 개념; 기간정리1210:R1
  - r2 | 사용시,아군 숲소울이 1만큼 증가하고, | activated | 숲속성 히어로 레벨 ≥ 6 | 1카운터 | own_player | generate_soul | type=숲;count=1 | instant | high | ∅
  - r3 | 1이상 누적되어 있는 아군 히어로 능력의 카운터 수가 모두 1 증가한다. | activated | 숲속성 히어로 레벨 ≥ 6; 카운터 ≥ 1 | 1카운터 | own_player | modify_hero_point | hero_point=히어로 능력 카운터;value=+1 | instant | medium | 1 이상 누적된 아군 히어로 능력 카운터 전체; 기간정리1210:R1

### X08223 | 슈리 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: ★ 메탈콜링(공격기술) : 공격시 해당 히어로가 지닌 히어로 능력 카운터 수가 1 상승합니다. / ★ 메탈콜링(히어로, 1카운터) : 사용시,아군 금속소울이 1만큼 증가하고, 1이상 누적되어 있는 아군 히어로 능력의 카운터 수가 모두 1 증가한다.▶ 좌측 히어로 창을 클릭한 후 자신의 메인페이즈에 활성화된 버튼을 눌러 사용이 가능합니다(금속속성 히어로 레벨 6 이상 필요).▶ 히어로 특수능력은 카드복사의 대상이 되지 않습니다.
- 특수기술: 금속
- 현재 줄(검토 대상):
  - r1 | 공격시 해당 히어로가 지닌 히어로 능력 카운터 수가 1 상승합니다. | on_attack | ∅ | ∅ | own_player | modify_hero_point | hero_point=히어로 능력 카운터;value=+1 | instant | high | 사용자 확정: 히어로 능력 카운터 증감은 히어로 포인트 증감과 같은 개념; 기간정리1210:R1
  - r2 | 사용시,아군 금속소울이 1만큼 증가하고, | activated | 금속속성 히어로 레벨 ≥ 6 | 1카운터 | own_player | generate_soul | type=금속;count=1 | instant | high | ∅
  - r3 | 1이상 누적되어 있는 아군 히어로 능력의 카운터 수가 모두 1 증가한다. | activated | 금속속성 히어로 레벨 ≥ 6; 카운터 ≥ 1 | 1카운터 | own_player | modify_hero_point | hero_point=히어로 능력 카운터;value=+1 | instant | medium | 1 이상 누적된 아군 히어로 능력 카운터 전체; 기간정리1210:R1

### X08224 | 베이더 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: ★ 어스콜링(공격기술) : 공격시 해당 히어로가 지닌 히어로 능력 카운터 수가 1 상승합니다. / ★ 어스콜링(히어로, 1카운터) : 사용시,아군 대지소울이 1만큼 증가하고, 1이상 누적되어 있는 아군 히어로 능력의 카운터 수가 모두 1 증가한다.▶ 좌측 히어로 창을 클릭한 후 자신의 메인페이즈에 활성화된 버튼을 눌러 사용이 가능합니다(대지속성 히어로 레벨 6 이상 필요).▶ 히어로 특수능력은 카드복사의 대상이 되지 않습니다.
- 특수기술: 대지
- 현재 줄(검토 대상):
  - r1 | 공격시 해당 히어로가 지닌 히어로 능력 카운터 수가 1 상승합니다. | on_attack | ∅ | ∅ | own_player | modify_hero_point | hero_point=히어로 능력 카운터;value=+1 | instant | high | 사용자 확정: 히어로 능력 카운터 증감은 히어로 포인트 증감과 같은 개념; 기간정리1210:R1
  - r2 | 사용시,아군 대지소울이 1만큼 증가하고, | activated | 대지속성 히어로 레벨 ≥ 6 | 1카운터 | own_player | generate_soul | type=대지;count=1 | instant | high | ∅
  - r3 | 1이상 누적되어 있는 아군 히어로 능력의 카운터 수가 모두 1 증가한다. | activated | 대지속성 히어로 레벨 ≥ 6; 카운터 ≥ 1 | 1카운터 | own_player | modify_hero_point | hero_point=히어로 능력 카운터;value=+1 | instant | medium | 1 이상 누적된 아군 히어로 능력 카운터 전체; 기간정리1210:R1

### X08225 | 포춘브링어 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: ★ 세인트콜링(공격기술) : 공격시 해당 히어로가 지닌 히어로 능력 카운터 수가 1 상승합니다. / ★ 세인트콜링(히어로, 1카운터) : 사용시,아군 빛소울이 1만큼 증가하고, 1이상 누적되어 있는 아군 히어로 능력의 카운터 수가 모두 1 증가한다.▶ 좌측 히어로 창을 클릭한 후 자신의 메인페이즈에 활성화된 버튼을 눌러 사용이 가능합니다(빛속성 히어로 레벨 6 이상 필요).▶ 히어로 특수능력은 카드복사의 대상이 되지 않습니다.
- 특수기술: 일반공격
- 현재 줄(검토 대상):
  - r1 | 공격시 해당 히어로가 지닌 히어로 능력 카운터 수가 1 상승합니다. | on_attack | ∅ | ∅ | own_player | modify_hero_point | hero_point=히어로 능력 카운터;value=+1 | instant | high | 사용자 확정: 히어로 능력 카운터 증감은 히어로 포인트 증감과 같은 개념; 기간정리1210:R1
  - r2 | 사용시,아군 빛소울이 1만큼 증가하고, | activated | 빛속성 히어로 레벨 ≥ 6 | 1카운터 | own_player | generate_soul | type=빛;count=1 | instant | high | ∅
  - r3 | 1이상 누적되어 있는 아군 히어로 능력의 카운터 수가 모두 1 증가한다. | activated | 빛속성 히어로 레벨 ≥ 6; 카운터 ≥ 1 | 1카운터 | own_player | modify_hero_point | hero_point=히어로 능력 카운터;value=+1 | instant | medium | 1 이상 누적된 아군 히어로 능력 카운터 전체; 기간정리1210:R1

### X08226 | 휴디케프 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 어둠의강림 : 적 1 파괴시, 아군 소각장 유닛 카드 3장 삭제 후 아군 필드 다음 위치에 이블바이블을 착용한 저주의성기사(홀수레벨 파괴시) 또는 다크프리스트B(짝수레벨 파괴시) 1을 소환. / ★ 저주의성기사 : 2+3C1 / 1-C1 / 1+C1. / ★ 다크프리스트B : 5+4C1 / 0-C2 / 4-C1. / ★ 이블바이블 : +1 / 0 / +1 HC-1.
- 특수기술: 어둠의강림/프리
- 현재 줄(검토 대상):
  - r1 | 아군 소각장 유닛 카드 3장 삭제 후 | on_kill | 적 1 파괴 | ∅ | ally_discard_pile | discard_card | count=3;filter=유닛 카드 | instant | medium | 소각장 유닛 카드 3장 삭제
  - r2 | 아군 필드 다음 위치에 이블바이블을 착용한 저주의성기사(홀수레벨 파괴시) | on_kill | 적 1 파괴; 파괴한 적 레벨 홀수 | ∅ | next_ally_field_unit | create_card | card=저주의성기사;equip=이블바이블;count=1 | instant | medium | 다음 위치 소환; 생성 유닛의 공방체 수치 원문 별도; 이블바이블 HC-1 의미 미확정
  - r3 | 또는 다크프리스트B(짝수레벨 파괴시) 1을 소환. | on_kill | 적 1 파괴; 파괴한 적 레벨 짝수 | ∅ | next_ally_field_unit | create_card | card=다크프리스트B;equip=이블바이블;count=1 | instant | medium | 다음 위치 소환; 생성 유닛의 공방체 수치 원문 별도
  - r4 | 이블바이블 : +1 / 0 / +1 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+1;dp=0;hp=+1 | while_equipped | high | 장착 아이템 수치; HC-1 의미 미확정

### X08228 | 다테르노마 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 시련의폭풍 / 적 1 파괴시, 아군 핸드카드 1을 NCS소울을 가진 적군 핸드의 마법 또는 인첸트 카드 1로 교체
- 특수기술: 시련의폭풍
- 현재 줄(검토 대상):
  - r1 | 적 1 파괴시, 아군 핸드카드 1을 NCS소울을 가진 적군 핸드의 마법 또는 인첸트 카드 1로 교체 | on_kill | 적 1 파괴 | ∅ | ally_hand_card_one | transform_card | card=적 핸드의 NCS소울 보유 마법 또는 인첸트 카드 1 | instant | medium | 대상 카드 선택 및 NCS소울 조건의 의미 미확정

### X08229 | 카이우스 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 맹독의숨결 : AP 1 이상 공격시, 상대 유닛의 DP 만큼 적 필드 유닛 전체 AP/DP/HP가 감소한다. / ▶ 해당 특수 능력은 배틀필드 유닛을 제외하고 발동됩니다.
- 특수기술: 맹독의숨결
- 현재 줄(검토 대상):
  - r1 | AP 1 이상 공격시, 상대 유닛의 DP 만큼 적 필드 유닛 전체 AP/DP/HP가 감소한다. | on_attack | AP ≥ 1; 배틀필드 유닛 제외 | ∅ | all_enemies | modify_stats | ap=-(상대 유닛 DP);dp=-(상대 유닛 DP);hp=-(상대 유닛 DP) | n_turns:1 | medium | 현재 상대 유닛 DP 기준; 배틀필드 유닛 제외

### X08230 | 프라임마스터 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 킬어설트 / AP 1 이상 공격시, 자신의 킬 수 +1로 적군 다음 유닛 1 DP/HP 각각 감소.
- 특수기술: 킬어설트
- 현재 줄(검토 대상):
  - r1 | AP 1 이상 공격시, 자신의 킬 수 +1로 적군 다음 유닛 1 DP/HP 각각 감소. | on_attack | AP ≥ 1 | ∅ | next_enemy_field_unit | modify_stats | dp=-(자신 킬 수+1);hp=-(자신 킬 수+1) | n_turns:1 | medium | 킬 수+1을 감소량으로 해석

### X08231 | 게브 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 땅의숨결 / 자신 파괴시, 아군 적군 LP + 대지속성 지형만큼 적 유닛 1부터 최대 15 방체 단계별 데미지 / ▶ 해당 특수능력은 배틀필드 유닛에 적용되지 않습니다.
- 특수기술: 땅의숨결
- 현재 줄(검토 대상):
  - r1 | 아군 적군 LP + 대지속성 지형만큼 적 유닛 1부터 최대 15 방체 단계별 데미지 | on_destroy | 자신 파괴시 | ∅ | enemy_field_unit_1 | deal_damage | damage=아군 LP+적군 LP+대지속성 지형 수;max=15;mode=방체 단계별 | instant | low | LP·지형 수 결합 산식과 최대 15의 적용 단위 미확정; 배틀필드 유닛 제외

### X08233 | 봉인된자 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: ★ 무지개솔생성 : AP 1 이상 공격시, 아군 다음 턴 모든 속성 유소울 1개와 무소울 1개를 다음 턴에 추가생성. / ★ 소울방어 : 방어시, 아군 백필드 지형 속성 종류 수의 절반(내림)만큼 데미지 감소.
- 특수기술: 무지개솔생성/소울방어
- 현재 줄(검토 대상):
  - r1 | AP 1 이상 공격시, 아군 다음 턴 모든 속성 유소울 1개와 무소울 1개를 다음 턴에 추가생성. | on_attack | AP ≥ 1 | ∅ | own_player | generate_soul | type=모든 속성 유소울;count=각1;무소울=1;when=next_turn | instant | medium | 다음 턴 생성
  - r2 | 방어시, 아군 백필드 지형 속성 종류 수의 절반(내림)만큼 데미지 감소. | on_defend | ∅ | ∅ | self | reduce_damage_taken | damage=내림(아군 백필드 지형 속성 종류 수/2) | this_attack | medium | 지형 속성 종류 수 산식

### X08234 | 폴른나이트 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 포인트배리어 : AP0 이하 공격시 상대 유닛의 특수기술을 일반공격기술로 영구히 변경하고, AP/HP 영구히 3감소. / ★ 트라이브오라 : 아군 필드 자신과 같은 종족의 유닛은 AP/HP+1(자신제외). / ▶ 유닛 상성 : ①이네트 → 폴른나이트 : HP+2, ② 폴른나이트 → 이네트 : AP/HP+1, 코인률 -10%
- 특수기술: 포인트배리어
- 현재 줄(검토 대상):
  - r1 | AP0 이하 공격시 상대 유닛의 특수기술을 일반공격기술로 영구히 변경하고, | on_attack | AP ≤ 0 | ∅ | opponent | replace_skill | skill=일반공격기술 | permanent | high | ∅
  - r2 | AP/HP 영구히 3감소. | on_attack | AP ≤ 0 | ∅ | opponent | modify_stats | ap=-3;hp=-3 | permanent | high | ∅
  - r3 | 아군 필드 자신과 같은 종족의 유닛은 AP/HP+1(자신제외). | passive | 아군 필드; 자신과 같은 종족; 자신 제외 | ∅ | all_allies | modify_stats | ap=+1;hp=+1 | while_on_field | medium | 트라이브오라
  - r4 | 이네트 → 폴른나이트 : HP+2 | on_attack | 상대=이네트; 상성 이네트→폴른나이트 | ∅ | opponent | modify_stats | hp=+2 | n_turns:1 | low | 유닛 상성 표의 적용 주체·발동 시점 미확정
  - r5 | 폴른나이트 → 이네트 : AP/HP+1 | on_attack | 상대=이네트; 상성 폴른나이트→이네트 | ∅ | self | modify_stats | ap=+1;hp=+1 | this_attack | low | 유닛 상성 표의 적용 주체·발동 시점 미확정
  - r6 | 코인률 -10% | on_attack | 상대=이네트; 상성 폴른나이트→이네트 | ∅ | self | modify_coin | coin_rate=-10% | this_attack | low | 유닛 상성 표의 적용 주체·발동 시점 미확정

### X08235 | 더블헤드터틀 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 포인트배리어 : AP0 이하 공격시 상대 유닛의 특수기술을 일반공격기술로 영구히 변경하고, AP/HP 영구히 3감소. / ★ 포춘오오라 : 아군 백필드 지형이 홀수면 포춘 오오라 보유 유닛을 제외한 아군 필드 유닛 전체 -코인을 제외한 코인 1증가, 짝수이면 코인확률 +20%.
- 특수기술: 포인트배리어
- 현재 줄(검토 대상):
  - r1 | AP0 이하 공격시 상대 유닛의 특수기술을 일반공격기술로 영구히 변경하고, | on_attack | AP ≤ 0 | ∅ | opponent | replace_skill | skill=일반공격기술 | permanent | high | ∅
  - r2 | AP/HP 영구히 3감소. | on_attack | AP ≤ 0 | ∅ | opponent | modify_stats | ap=-3;hp=-3 | permanent | high | ∅
  - r3 | 아군 백필드 지형이 홀수면 포춘 오오라 보유 유닛을 제외한 아군 필드 유닛 전체 -코인을 제외한 코인 1증가, | passive | 아군 백필드 지형 수 홀수 | ∅ | all_allies | modify_coin | coin=+1 | while_on_field | medium | 오라 보유 유닛 제외; '-코인을 제외한' 원문 표현 해석 미확정
  - r4 | 짝수이면 코인확률 +20%. | passive | 아군 백필드 지형 수 짝수 | ∅ | self | modify_coin | coin_rate=+20% | while_on_field | high | ∅

### X08236 | 괴도마르센 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 관통공격 : AP1 이상으로 공격시 상대의 DP도 깎는다. / ▶ 상성효과 / 가면의배우 → 괴도마르센 : AP/HP+1 / 괴도마르센 → 가면의배우 : AP/HP+2
- 특수기술: 관통공격
- 현재 줄(검토 대상):
  - r1 | AP1 이상으로 공격시 상대의 DP도 깎는다. | on_attack | AP ≥ 1 | ∅ | opponent | pierce_dp | ∅ | n_turns:1 | high | 관통공격
  - r2 | 가면의배우 → 괴도마르센 : AP/HP+1 | on_attack | 상대=가면의배우; 상성 가면의배우→괴도마르센 | ∅ | opponent | modify_stats | ap=+1;hp=+1 | n_turns:1 | low | 유닛 상성 표의 적용 주체·발동 시점 미확정
  - r3 | 괴도마르센 → 가면의배우 : AP/HP+2 | on_attack | 상대=가면의배우; 상성 괴도마르센→가면의배우 | ∅ | self | modify_stats | ap=+2;hp=+2 | this_attack | low | 유닛 상성 표의 적용 주체·발동 시점 미확정

### X08237 | 두살리올 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: ▶ 스컬윙포스(공격기술) : 공격시 해당 히어로가 지닌 히어로 능력 카운터 수가 1 상승합니다. / ★ 스컬윙포스 : 아군 소각장 스켈톤 종족 유닛을 1 소각하고, 아군 핸드 빈공간 1에 스켈톤그로잉 생성.▶ 스켈톤그로잉 : 아군 필드 스켈톤 종족 유닛 전체의 공방체 수치를 마스터스켈톤의 능력치인 7/2/6으로 변경한다.
- 특수기술: 일반공격
- 현재 줄(검토 대상):
  - r1 | 공격시 해당 히어로가 지닌 히어로 능력 카운터 수가 1 상승합니다. | on_attack | ∅ | ∅ | own_player | modify_hero_point | hero_point=히어로 능력 카운터;value=+1 | instant | high | 사용자 확정: 히어로 능력 카운터 증감은 히어로 포인트 증감과 같은 개념; 기간정리1210:R1
  - r2 | 아군 소각장 스켈톤 종족 유닛을 1 소각하고, | activated | ∅ | ∅ | ally_discard_pile | discard_card | count=1;filter=스켈톤 종족 유닛 | instant | medium | ∅
  - r3 | 아군 핸드 빈공간 1에 스켈톤그로잉 생성. | activated | ∅ | ∅ | other | create_card | card=스켈톤그로잉;count=1;destination=아군 핸드 빈공간 | instant | high | ∅
  - r4 | 아군 필드 스켈톤 종족 유닛 전체의 공방체 수치를 마스터스켈톤의 능력치인 7/2/6으로 변경한다. | on_summon | 스켈톤그로잉 소환; 스켈톤 종족 | ∅ | all_allies | set_stats | ap=7;dp=2;hp=6 | n_turns:1 | medium | 공방체=AP/DP/HP
