# REVIEW_051 — 효과 26개 재검수 (X05514 ~ X05697, 종류: 마법)

이 작업은 **이미 만들어진 효과 표를 원문과 다시 대조해 틀린 곳을 찾는 일**이다. 새로 분류하는 일이 아니다. 이전 맥락은 없다고 생각하고 아래 순서를 **번호대로** 따른다.

## 순서
1. **`data/effects/review/REVIEW_RULES.md`를 끝까지 읽는다.** 판정 기준·오류 유형·출력 형식이 거기 있다. (읽지 않고 시작하면 결과를 쓸 수 없다.)
2. **`data/effects/orders/LITE_RULES.md`를 끝까지 읽는다.** 허용 값(trigger/target/operation/duration)과 확정 규칙이 거기 있다.
3. 이 파일 아래의 ID 블록을 **위에서부터 하나씩** 읽는다. 블록마다 REVIEW_RULES 3장의 순서(원문 조각 나누기 → 조각마다 대응 줄 찾기 → 줄 점검 → 판정)를 **실제로 수행**한다. 코드·키워드 검색으로 자동 판정하지 않는다.
4. ID마다 판정 한 줄을 `data/effects/review/results/REVIEW_051_verdict.csv`에 쓴다 (OK / FIX / ASK).
5. FIX인 ID는 **그 ID의 줄 전체를 고친 버전**으로 `data/effects/review/results/REVIEW_051_fixrows.csv`에 쓴다 (12열 표준 형식, REVIEW_RULES 6장).
6. 제출 전에 REVIEW_RULES 8장의 자체 점검을 한다.
7. `data/effects/PROGRESS.md` 맨 아래에 한 줄 추가하고, 작업 브랜치 `chatgpt-workspace`에만 저장한다(`main`은 읽기 전용). 그다음 **멈추고** 보고한다. 다음 주문서는 사용자가 지시할 때만 시작한다.

- 결과 파일 1: `data/effects/review/results/REVIEW_051_verdict.csv`
- 결과 파일 2: `data/effects/review/results/REVIEW_051_fixrows.csv` (FIX가 하나도 없으면 헤더만 있는 파일)
- 보고 형식(한 줄): `REVIEW_051 완료. ID 26/26, OK a / FIX b / ASK c, 불확실: X0….`
- 이 파일에 있는 ID만 다룬다. 다른 ID·다른 파일의 내용을 가져와 섞지 않는다.

## 줄 표기법
현재 줄은 `r번호 | source_span | trigger | condition | cost | target | operation | value | duration | confidence | note` 순서다. `∅`는 빈칸이다. 원문의 `/`는 카드 위 줄바꿈 자리이므로 문장을 이어서 읽는다.

---

### X05514 | 정예병육성 | 마법 | 카드 1장
- 효과문: 아군 필드 유닛 1이 위 소속이면, 아군 필드 유닛 전체 AP/HP+2. / ※ 아군 필드 유닛1이 "위의명장" 이면, 아군 필드 유닛 전체 AP/ DP/HP+2 후 돌진공격기술 부여.
- 능력_규칙설명: ★ 돌진공격(공격기술) : 상대를 공격시 자신의 AP에 DP를 더해 공격한다.(추가공격데미지)
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 아군 필드 유닛 전체 AP/HP+2 | activated | 아군 필드 유닛1 위 소속 | ∅ | all_allies | modify_stats | AP+2 / HP+2 | instant | high | ∅
  - r2 | 아군 필드 유닛 전체 AP/ DP/HP+2 후 돌진공격기술 부여 | activated | 아군 필드 유닛1 위의명장 | ∅ | all_allies | modify_stats | AP+2 / DP+2 / HP+2 | instant | high | 특수 분기
  - r3 | 돌진공격기술 부여 | activated | 아군 필드 유닛1 위의명장 | ∅ | all_allies | grant_skill | 돌진공격 | n_turns:1 | high | ∅

### X05515 | 맹덕신서편찬 | 마법 | 카드 1장
- 효과문: 아군 소각장에 위치한 불속성 아이템1을 삭제하고, 적 필드 유닛 1,2 각각 4 물리 데미지.
- 능력_규칙설명: ▶ 아군 소각장 불속성 아이템 1이상 필요.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 아군 소각장에 위치한 불속성 아이템1을 삭제하고 | activated | 아군 소각장 불속성 아이템 존재 | ∅ | ally_discard_pile | destroy | 아군 소각장 불속성 아이템1 삭제 | instant | high | ∅
  - r2 | 적 필드 유닛 1,2 각각 | activated | ∅ | ∅ | enemy_field_unit_1 | deal_damage | 물리 피해 4 | instant | high | 적 1번
  - r3 | 4 물리 데미지 | activated | ∅ | ∅ | enemy_field_unit_2 | deal_damage | 물리 피해 4 | instant | high | 적 2번

### X05517 | 고육지책 | 마법 | 카드 1장
- 효과문: 아군 필드 유닛 수 +1 만큼의 적 필드 유닛의 HP를 3 감소시킨 후 아군 필드 유닛 전체 AP 2 감소. / ※ 아군 필드 "오의명장" 존재시 아군 전체 AP-2 패널티 제거 후, 적 필드 유닛 1,2의 AP 2 감소.
- 능력_규칙설명: ▶ 아군 필드 유닛 1이상 필요.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 아군 필드 유닛 수 +1 만큼의 적 필드 유닛의 HP를 3 감소시킨 후 | activated | 아군 필드 유닛 수≥1; 대상 수=아군 필드 유닛 수+1 | ∅ | enemy_field_unit_1 | modify_stats | HP-3 | instant | high | ∅
  - r2 | 아군 필드 유닛 전체 AP 2 감소 | activated | 아군 필드 유닛1 오의명장 미존재 | ∅ | all_allies | modify_stats | AP-2 | instant | high | ∅
  - r3 | 적 필드 유닛 1,2의 | activated | 아군 필드 오의명장 존재 | ∅ | enemy_field_unit_1 | modify_stats | AP-2 | instant | high | 특수 분기
  - r4 | AP 2 감소 | activated | 아군 필드 오의명장 존재 | ∅ | enemy_field_unit_2 | modify_stats | AP-2 | instant | high | 특수 분기

### X05518 | 거짓사망설 | 마법 | 카드 1장
- 효과문: 아군 필드 백필드 지형수 절반(올림)초과 레벨인 적 필드 유닛 1,2 에게 회피 상태를 1턴간 부여.
- 능력_규칙설명: ★ 회피 상태 : 소울코스트 시점에 해당 유닛 덱으로 이동.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 적 필드 유닛 1,2 에게 | activated | 적 유닛 레벨>아군 백필드 지형 수 절반(올림) | ∅ | enemy_field_unit_1 | apply_status | 회피 상태 | n_turns:1 | high | 적 1번
  - r2 | 회피 상태를 1턴간 부여 | activated | 적 유닛 레벨>아군 백필드 지형 수 절반(올림) | ∅ | enemy_field_unit_2 | apply_status | 회피 상태 | n_turns:1 | high | 적 2번

### X05520 | 도원결의 | 마법 | 카드 1장
- 효과문: 아군 필드 촉 소속 유닛 1의 공방체+3 후 해당 유닛 이외 아군 필드 유닛 전체 공방체-1. / ※ 아군 필드 "촉의명장" 존재시, 아군 필드 촉 소속 유닛 1의 공방체+3. (페널티 제거)
- 능력_규칙설명: ▶ 아군 필드 촉 소속 유닛 포함 유닛 2이상 필요.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 아군 필드 촉 소속 유닛 1의 공방체+3 | activated | 아군 필드 촉 소속 유닛 수≥2 | ∅ | ally_field_unit_1 | modify_stats | AP+3 / DP+3 / HP+3 | instant | high | ∅
  - r2 | 해당 유닛 이외 아군 필드 유닛 전체 공방체-1 | activated | 아군 필드 촉 소속 유닛 수≥2; 대상 제외 1번 | ∅ | all_allies | modify_stats | AP-1 / DP-1 / HP-1 | instant | high | ∅
  - r3 | 아군 필드 촉 소속 유닛 1의 공방체+3. (페널티 제거) | activated | 아군 필드 촉의명장 존재 | ∅ | ally_field_unit_1 | modify_stats | AP+3 / DP+3 / HP+3 | instant | high | 특수 분기

### X05521 | 장비의술주정 | 마법 | 카드 1장
- 효과문: 아군 필드 유닛 1에게 만취 상태를 1턴간 부여하고, 적 필드 유닛 1,2에게 만취 상태를 2턴간 부여. / ※ 아군 남은 무소울이 10이상이면 아군 백필드 빈공간1에 푸른초원1을 생성 후 남은 무소울 0.
- 능력_규칙설명: ★ 만취 상태 : AP-3, DP-2, HP+1, 코인확률 +20%.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 아군 필드 유닛 1에게 만취 상태를 1턴간 부여하고 | activated | ∅ | ∅ | ally_field_unit_1 | apply_status | 만취 상태(AP-3, DP-2, HP+1, 코인확률+20%) | n_turns:1 | high | ∅
  - r2 | 적 필드 유닛 1,2에게 | activated | ∅ | ∅ | enemy_field_unit_1 | apply_status | 만취 상태 | n_turns:2 | high | 적 1번
  - r3 | 만취 상태를 2턴간 부여 | activated | ∅ | ∅ | enemy_field_unit_2 | apply_status | 만취 상태 | n_turns:2 | high | 적 2번
  - r4 | 아군 백필드 빈공간1에 푸른초원1을 생성 후 남은 무소울 0 | activated | 아군 남은 무소울≥10 | ∅ | ally_backfield_terrain | create_card | 푸른초원 지형1 생성; 아군 남은 무소울=0 | instant | high | ∅

### X05525 | 경국지색 | 마법 | 카드 1장
- 효과문: 아군 핸드 / 필드 유닛이 모두 군 / 웅 소속이면 아군 필드 유닛 전체 / 의 AP 4, HP 2를 증가시킨다. / ※ 발동 후 아군 필드 "초선"또는 / "폐월초선" 존재하면 아군 핸드필 / 드에 위치한 "여포"와 "여포봉선" / 의 AP/HP를 영구히 2 증가시킨다
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 아군 필드 유닛 전체 / 의 AP 4, HP 2를 증가시킨다 | activated | 아군 핸드·필드 유닛 모두 군웅 소속 | ∅ | all_allies | modify_stats | AP+4 / HP+2 | instant | high | ∅
  - r2 | 아군 핸드필 / 드에 위치한 "여포"와 "여포봉선" / 의 AP/HP를 영구히 2 증가시킨다 | activated | 아군 필드 초선 또는 폐월초선 존재 | ∅ | ally_hand_all | modify_stats | 여포·여포봉선 AP+2 / HP+2 | permanent | high | 특수 후속 효과

### X05527 | 혈판장의위험 | 마법 | 카드 1장
- 효과문: 적 필드 최고 레벨 유닛에게 고독 상태를 2턴간 부여한다.
- 능력_규칙설명: ★ 고독 상태 : 상태 해제시 자신을 제외한 아군 필드 유닛을 전부 파괴한다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 적 필드 최고 레벨 유닛에게 고독 상태를 2턴간 부여한다 | activated | 적 필드 최고레벨 유닛 | ∅ | enemy_field_unit_1 | apply_status | 고독 상태 | n_turns:2 | high | ∅

### X05529 | 업화의계략 | 마법 | 카드 1장
- 효과문: 아군 필드 유닛 1이 오 소속이면, 아군 필드 유닛 전체 HP+3. / ※ 아군 필드 유닛 1이 "동오의영웅"이면, 아군 필드 유닛 전체 DP+1, HP+3.
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 아군 필드 유닛 전체 HP+3 | activated | 아군 필드 유닛1 오 소속 | ∅ | all_allies | modify_stats | HP+3 | instant | high | ∅
  - r2 | 아군 필드 유닛 전체 DP+1, HP+3 | activated | 아군 필드 유닛1 동오의영웅 | ∅ | all_allies | modify_stats | DP+1 / HP+3 | instant | high | 특수 분기

### X05530 | 강남이교 | 마법 | 카드 1장
- 효과문: 아군 백필드 곤륜 지형 카드 수이 / 하 레벨인 적 필드 유닛 1에게 위 / 축 상태를 3턴간 부여한다. / ※ 아군필드 "주유-소교,쌍교"나 / "손책-대교,쌍교" 필드 함께 존 / 재시 곤륜수이하 레벨인 적 필드 / 유닛 전체 위축 상태 3턴 부여.
- 능력_규칙설명: ★ 위축 상태 : 지속턴만큼 AP 감소 후 AP 하향기호 부여. / ▶ 아군 백필드 곤륜 지형 1이상 필요.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 적 필드 유닛 1에게 위 / 축 상태를 3턴간 부여한다 | activated | 적 유닛 레벨≤아군 백필드 곤륜 지형 수 | ∅ | enemy_field_unit_1 | apply_status | 위축 상태; 지속턴만큼 AP 감소 후 AP 하향기호 | n_turns:3 | high | ∅
  - r2 | 적 필드 / 유닛 전체 위축 상태 3턴 부여 | activated | 아군 주유-소교·쌍교 또는 손책-대교·쌍교 동시 존재; 적 유닛 레벨≤곤륜 지형 수 | ∅ | all_enemies | apply_status | 위축 상태 | n_turns:3 | high | 특수 분기

### X05542 | 세인트캐슬 | 마법 | 카드 1장
- 효과문: 아군 필드 가드 소속 유닛 1이 가 / 진 유지비+1만큼의 적 필드 유닛 / 은 AP/HP를 2 감소. / ※ 발동후, 아군 소각장에 위치한 / "혼신의질주" 마법1을 삭제한 후 / 아군 필드 유닛 1,2에게 중급강화 / 상태를 2턴간 부여한다.
- 능력_규칙설명: ▶ 아군 소각장에 "혼신의질주"가 없으면 중급강화 상태가 부여되지 않음. / ★ 중급강화상태 : AP/HP+2 DP+1.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 아군 필드 가드 소속 유닛 1이 가 / 진 유지비+1만큼의 적 필드 유닛 / 은 AP/HP를 2 감소 | activated | 아군 필드 가드 유닛1 존재; 적 유닛 레벨≤아군 가드 유닛 유지비+1 | ∅ | enemy_field_unit_1 | modify_stats | AP-2 / HP-2 | instant | high | ∅
  - r2 | 아군 필드 유닛 1,2에게 중급강화 | activated | 아군 소각장 혼신의질주 존재 | ∅ | ally_discard_pile | destroy | 소각장 혼신의질주 마법1 삭제 | instant | high | ∅
  - r3 | 상태를 2턴간 부여한다 | activated | 혼신의질주 삭제 성공 | ∅ | ally_field_unit_1 | apply_status | 중급강화(AP/HP+2, DP+1) | n_turns:2 | high | 아군 1·2
  - r4 | 아군 필드 유닛 1,2에게 중급강화 / 상태를 2턴간 부여한다 | activated | 혼신의질주 삭제 성공 | ∅ | ally_field_unit_2 | apply_status | 중급강화(AP/HP+2, DP+1) | n_turns:2 | high | 아군 1·2

### X05548 | 화염구조작 | 마법 | 카드 1장
- 효과문: 아군 소각장에 위치한 불속성 아이템1을 아군 핸드 빈공간으로 이동시킨 후 적 필드 유닛 1,2 각각 공체 3 감소. (아군 소각장에 불속성 아이템 없으면 발동 안함)
- 능력_규칙설명: ▶ 소각장에 위치한 아이템을 원래의 능력치로 이용합니다.(기호제외)
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 아군 소각장에 위치한 불속성 아이템1을 아군 핸드 빈공간으로 이동시킨 | activated | 아군 소각장에 불속성 아이템 존재 | ∅ | ally_discard_pile | move_card | 아군 핸드 빈공간 | instant | high | 소각장 원래 능력치 사용(기호 제외)
  - r2 | 적 필드 유닛 1,2 각각 공체 3 감소. | activated | 아군 소각장에 불속성 아이템 존재 | ∅ | enemy_field_unit_1 | modify_stats | AP-3;HP-3 | n_turns:1 | high | 공체=AP/HP
  - r3 | 적 필드 유닛 1,2 각각 공체 3 감소. | activated | 아군 소각장에 불속성 아이템 존재 | ∅ | enemy_field_unit_2 | modify_stats | AP-3;HP-3 | n_turns:1 | high | 공체=AP/HP

### X05553 | 야성의포효 | 마법 | 카드 1장
- 효과문: 아군 필드 애니멀 종족 또는 숲속성 유닛 전체의 AP/DP를 2씩 증가시키고, 돌진공격기술을 부여.
- 능력_규칙설명: ★ 돌진공격 : 상대를 공격시 자신의 AP에 DP를 더해 공격한다 (추가공격데미지).
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 아군 필드 애니멀 종족 또는 숲속성 유닛 전체의 AP/DP를 2씩 증가시키고 | activated | ∅ | ∅ | all_allies | modify_stats | AP+2;DP+2 | n_turns:1 | high | 애니멀 종족 또는 숲속성
  - r2 | 돌진공격기술을 부여. | activated | ∅ | ∅ | all_allies | grant_skill | 돌진공격 | n_turns:1 | high | 돌진공격은 AP에 DP를 더해 공격

### X05564 | 엑소시즘 | 마법 | 카드 1장
- 효과문: 아군 필드 유닛이 모두 프리스트 소속이면, 적 필드 맨 뒤 유닛에게 속죄 상태를 2턴간 부여한다.
- 능력_규칙설명: ★ 속죄 상태 : 소울코스트 시 해당 유닛 킬수로 아군 필드 전체 공방 감소, 상태 해제시 해당 유닛 순수한영혼 교체. / ▶ 아군 필드 유닛 1이상 필요
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 적 필드 맨 뒤 유닛에게 속죄 상태를 2턴간 부여한다. | activated | 아군 필드 유닛이 모두 프리스트 소속;아군 필드 유닛 1 이상 | ∅ | last_enemy_field_unit | apply_status | 속죄 | n_turns:2 | high | ∅

### X05574 | 죽음의뱃사공 | 마법 | 카드 1장
- 효과문: 턴 수가 13턴이면 적 필드 유닛1부터 HP 단계별 데미지 13. / 턴 수가 13턴이 아니면 적 필드 유닛 1부터 HP 단계별 데미지 4.
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 턴 수가 13턴이면 적 필드 유닛1부터 HP 단계별 데미지 13. | activated | 턴 수=13 | ∅ | enemy_field_unit_1 | deal_damage | HP 단계별=13 | instant | high | ∅
  - r2 | 턴 수가 13턴이 아니면 적 필드 유닛 1부터 HP 단계별 데미지 4. | activated | 턴 수≠13 | ∅ | enemy_field_unit_1 | deal_damage | HP 단계별=4 | instant | high | ∅

### X05597 | 화산의영혼 | 마법 | 카드 1장
- 효과문: 아군 필드 비술로 소속 유닛 1,2에게 스피릿링크 기술을 영구히 부여한 후,적 필드 유닛 1,2에게 스피릿링크 기술을 영구히 부여. / (아군 비술로 유닛1 이상 필요)
- 능력_규칙설명: ★ 스피릿링크(방어기술) : 자신 파괴시, 아군 스피릿링크 기술보유 유닛1을 파괴한 후, 자신과 동일한 원본카드1을 아군필드 다음 위치에 행동가능 소환, 기술보유 유닛이 1개 뿐일 경우 원본카드 재생성 효과 없음.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 아군 필드 비술로 소속 유닛 1,2에게 스피릿링크 기술을 영구히 부여한 | activated | 아군 비술로 유닛 1 이상 | ∅ | ally_field_unit_1 | grant_skill | 스피릿링크 | permanent | high | ∅
  - r2 | 아군 필드 비술로 소속 유닛 1,2에게 스피릿링크 기술을 영구히 부여한 | activated | 아군 비술로 유닛 1 이상 | ∅ | ally_field_unit_2 | grant_skill | 스피릿링크 | permanent | high | ∅
  - r3 | 적 필드 유닛 1,2에게 스피릿링크 기술을 영구히 부여. | activated | 아군 비술로 유닛 1 이상 | ∅ | enemy_field_unit_1 | grant_skill | 스피릿링크 | permanent | high | ∅
  - r4 | 적 필드 유닛 1,2에게 스피릿링크 기술을 영구히 부여. | activated | 아군 비술로 유닛 1 이상 | ∅ | enemy_field_unit_2 | grant_skill | 스피릿링크 | permanent | high | ∅

### X05598 | 영혼의소환 | 마법 | 카드 1장
- 효과문: 아군 필드 스피릿링크 기술 보유 유닛 1을 파괴하고 아군 핸드 최고 레벨 유닛을 아군 필드 빈공간에 행동 가능으로 이동.
- 능력_규칙설명: ★ 스피릿링크(방어기술) : 자신 파괴시, 아군 스피릿링크 기술보유 유닛1을 파괴한 후, 자신과 동일한 원본카드1을 아군필드 다음 위치에 행동가능 소환.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 아군 필드 스피릿링크 기술 보유 유닛 1을 파괴하고 | activated | 대상은 스피릿링크 기술 보유 유닛 | ∅ | ally_field_unit_1 | destroy | 파괴 | instant | high | ∅
  - r2 | 아군 핸드 최고 레벨 유닛을 아군 필드 빈공간에 행동 가능으로 이동. | activated | ∅ | ∅ | ally_hand_unit_one | move_card | 아군 필드 빈공간;행동가능 | instant | high | ∅

### X05606 | 실전대련 | 마법 | 카드 1장
- 효과문: 아군 적군 아이템 미장착 유닛 전체 AP 2 감소 후 일반공격 기술을 부여하고, 아군 적군 아이템 장착 유닛 전체는 HP 2 증가.
- 능력_규칙설명: ▶ 아군 필드 아이템 장착 유닛 1이상 필요.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 아군 적군 아이템 미장착 유닛 전체 AP 2 감소 후 일반공격 기술을 부여하고 | activated | 아군 필드 아이템 장착 유닛 1 이상 | ∅ | all_allies | modify_stats | AP-2 | n_turns:1 | high | 아군·적군 아이템 미장착 대상
  - r2 | 아군 적군 아이템 미장착 유닛 전체 AP 2 감소 후 일반공격 기술을 부여하고 | activated | 아군 필드 아이템 장착 유닛 1 이상 | ∅ | all_enemies | modify_stats | AP-2 | n_turns:1 | high | ∅
  - r3 | 일반공격 기술을 부여하고 | activated | 아군 필드 아이템 장착 유닛 1 이상 | ∅ | all_allies | grant_skill | 일반공격 | n_turns:1 | high | 미장착 아군 유닛
  - r4 | 일반공격 기술을 부여하고 | activated | 아군 필드 아이템 장착 유닛 1 이상 | ∅ | all_enemies | grant_skill | 일반공격 | n_turns:1 | high | 미장착 적군 유닛
  - r5 | 아군 적군 아이템 장착 유닛 전체는 HP 2 증가. | activated | 아군 필드 아이템 장착 유닛 1 이상 | ∅ | all_allies | modify_stats | HP+2 | n_turns:1 | high | 아이템 장착 아군 유닛
  - r6 | 아군 적군 아이템 장착 유닛 전체는 HP 2 증가. | activated | 아군 필드 아이템 장착 유닛 1 이상 | ∅ | all_enemies | modify_stats | HP+2 | n_turns:1 | high | 아이템 장착 적군 유닛

### X05659 | 자이언크래쉬 | 마법 | 카드 1장
- 효과문: 적 필드 최고레벨 유닛1에게 추락상태를 2턴간 부여한 후, 아군 필드에 위치한 자이언트 종족 유닛 전체에게 하급강화 상태를 2턴간 부여한다.
- 능력_규칙설명: ★ 추락상태 : 상태가 부여된 유닛은 공방체가 절반(내림)으로 감소. / ★ 하급 강화 : AP+2. / ▶ 아군 필드 자이언트 종족 유닛 1이상 필요.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 적 필드 최고레벨 유닛1에게 추락상태를 2턴간 부여한 | activated | ∅ | ∅ | enemy_field_unit_1 | apply_status | 추락 | n_turns:2 | high | 최고 레벨 대상
  - r2 | 아군 필드에 위치한 자이언트 종족 유닛 전체에게 하급강화 상태를 2턴간 부여한다. | activated | 아군 필드 자이언트 종족 유닛 1 이상 | ∅ | all_allies | apply_status | 하급강화(AP+2) | n_turns:2 | high | ∅

### X05667 | 식량배급 | 마법 | 카드 1장
- 효과문: 아군 핸드 유닛1을 적 필드 맨 뒤로 이동시키고, 적 핸드 최고레벨 유닛1을 아군 필드 맨 뒤로 이동시킨다.
- 능력_규칙설명: ▶ 아군 적군 핸드 유닛 모두 1이상 필요.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 아군 핸드 유닛1을 적 필드 맨 뒤로 이동시키고 | activated | 아군·적군 핸드 유닛 각각 1 이상 | ∅ | ally_hand_unit_one | move_card | 적 필드 맨 뒤 | instant | high | ∅
  - r2 | 적 핸드 최고레벨 유닛1을 아군 필드 맨 뒤로 이동시킨다. | activated | 아군·적군 핸드 유닛 각각 1 이상 | ∅ | enemy_hand_unit_one | move_card | 아군 필드 맨 뒤 | instant | high | ∅

### X05669 | 선과악 | 마법 | 카드 1장
- 효과문: 적 필드 유닛1이 4레벨이하면 소멸시키고, 적 필드 유닛1이 5레벨이상이면, 아군 필드 4레벨이하 빛속성 유닛1을 소멸시킨다.
- 능력_규칙설명: ▶ 아군 필드 4레벨이하 빛속성 유닛 1이상 필요.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 적 필드 유닛1이 4레벨이하면 소멸시키고 | activated | 적 필드 유닛1 레벨≤4 | ∅ | enemy_field_unit_1 | destroy | 소멸 | instant | high | ∅
  - r2 | 아군 필드 4레벨이하 빛속성 유닛1을 소멸시킨다. | activated | 적 필드 유닛1 레벨≥5;아군 필드 4레벨 이하 빛속성 유닛 1 이상 | ∅ | ally_field_unit_1 | destroy | 소멸 | instant | high | ∅

### X05679 | 계륵 | 마법 | 카드 1장
- 효과문: 적 핸드 4번 슬롯에 카드가 있으면 적 필드 유닛 1,2,3에게 각각 방체 2 단계별 데미지를 주고, 적 핸드 4번 슬롯에 카드가 없으면 적 필드 유닛 1,2,3에게 각각 방체 3 단계별 데미지를 준다.
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 적 핸드 4번 슬롯에 카드가 있으면 적 필드 유닛 1,2,3에게 각각 방체 2 단계별 데미지를 주고 | activated | 적 핸드 4번 슬롯 카드 존재 | ∅ | enemy_field_unit_1 | deal_damage | 방체 단계별=2 | instant | high | ∅
  - r2 | 적 핸드 4번 슬롯에 카드가 없으면 적 필드 유닛 1,2,3에게 각각 방체 3 단계별 데미지를 준다. | activated | 적 핸드 4번 슬롯 비어 있음 | ∅ | enemy_field_unit_1 | deal_damage | 방체 단계별=3 | instant | high | ∅

### X05682 | 청주병훈련 | 마법 | 카드 1장
- 효과문: 턴의 일의자리와 HP가 동일한 적 필드 유닛 1,2를 파괴한 후 턴의 십의자리와 AP 또는 HP가 동일한 아군 필드 유닛 1을 파괴한다.
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 턴의 일의자리와 HP가 동일한 적 필드 유닛 1,2를 파괴 | activated | 적 필드 유닛1 HP = 게임 턴 일의 자리 | ∅ | enemy_field_unit_1 | destroy | ∅ | instant | high | 재작업1210(Opus)
  - r2 | 턴의 일의자리와 HP가 동일한 적 필드 유닛 1,2를 파괴 | activated | 적 필드 유닛2 HP = 게임 턴 일의 자리 | ∅ | enemy_field_unit_2 | destroy | ∅ | instant | high | 재작업1210(Opus)
  - r3 | 턴의 십의자리와 AP 또는 HP가 동일한 아군 필드 유닛 1을 파괴 | activated | 아군 필드 유닛1 AP 또는 HP = 게임 턴 십의 자리 | ∅ | ally_field_unit_1 | destroy | ∅ | instant | high | 재작업1210(Opus)

### X05688 | 관우천리행 | 마법 | 카드 1장
- 효과문: 적 필드 유닛 중 마법 능력인 유닛 전체에게 HP 3 데미지를 주고, 장비 능력인 유닛 전체에게 HP 1 데미지를 준다.
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 적 필드 유닛 중 마법 능력인 유닛 전체에게 HP 3 데미지를 주고 | activated | 대상은 마법 능력 유닛 | ∅ | all_enemies | deal_damage | HP=3 | instant | high | ∅
  - r2 | 장비 능력인 유닛 전체에게 HP 1 데미지를 준다. | activated | 대상은 장비 능력 유닛 | ∅ | all_enemies | deal_damage | HP=1 | instant | high | ∅

### X05690 | 팔문금쇄진법 | 마법 | 카드 1장
- 효과문: 아군 필드 촉 소속 유닛 1보다 레벨이 높은 적 필드 유닛 1,2에게 일반공격기술을 영구히 부여한다. / ※ 발동 후 아군 핸드 [삼고초려] 카드1의 레벨을 1 감소시킨다.
- 능력_규칙설명: ▶ 아군 촉 소속 유닛이 없어도 발동.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 아군 필드 촉 소속 유닛 1보다 레벨이 높은 적 필드 유닛 1,2에게 일반공격기술을 영구히 부여한다. | activated | 적 대상 레벨>아군 촉 유닛1 레벨 | ∅ | enemy_field_unit_1 | grant_skill | 일반공격 | permanent | high | ∅
  - r2 | 아군 필드 촉 소속 유닛 1보다 레벨이 높은 적 필드 유닛 1,2에게 일반공격기술을 영구히 부여한다. | activated | 적 대상 레벨>아군 촉 유닛1 레벨 | ∅ | enemy_field_unit_2 | grant_skill | 일반공격 | permanent | high | ∅
  - r3 | 아군 핸드 [삼고초려] 카드1의 레벨을 1 감소시킨다. | activated | 마법 발동 후 | ∅ | ally_hand_card_one | modify_level | 레벨-1 | instant | high | ∅

### X05697 | 민심안정 | 마법 | 카드 1장
- 효과문: 아군 백필드 [곤륜] 지형 수만큼 적 필드 유닛 1에게 HP 데미지를 준 후, 아군 백필드 [곤륜]이 아닌 지형1을 [곤륜]으로 교체한다.
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 아군 백필드 [곤륜] 지형 수만큼 적 필드 유닛 1에게 HP 데미지를 준 | activated | ∅ | ∅ | enemy_field_unit_1 | deal_damage | HP=아군 백필드 곤륜 지형 수 | instant | high | ∅
  - r2 | 아군 백필드 [곤륜]이 아닌 지형1을 [곤륜]으로 교체한다. | activated | ∅ | ∅ | ally_backfield_terrain | transform_card | 곤륜이 아닌 지형1→곤륜 | instant | high | ∅
