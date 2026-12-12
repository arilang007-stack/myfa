# REVIEW_060 — 효과 3개 재검수 (X02740 ~ X02742, 종류: 아이템)

이 작업은 **이미 만들어진 효과 표를 원문과 다시 대조해 틀린 곳을 찾는 일**이다. 새로 분류하는 일이 아니다. 이전 맥락은 없다고 생각하고 아래 순서를 **번호대로** 따른다.

## 순서
1. **`data/effects/review/REVIEW_RULES.md`를 끝까지 읽는다.** 판정 기준·오류 유형·출력 형식이 거기 있다. (읽지 않고 시작하면 결과를 쓸 수 없다.)
2. **`data/effects/orders/LITE_RULES.md`를 끝까지 읽는다.** 허용 값(trigger/target/operation/duration)과 확정 규칙이 거기 있다.
3. 이 파일 아래의 ID 블록을 **위에서부터 하나씩** 읽는다. 블록마다 REVIEW_RULES 3장의 순서(원문 조각 나누기 → 조각마다 대응 줄 찾기 → 줄 점검 → 판정)를 **실제로 수행**한다. 코드·키워드 검색으로 자동 판정하지 않는다.
4. ID마다 판정 한 줄을 `data/effects/review/results/REVIEW_060_verdict.csv`에 쓴다 (OK / FIX / ASK).
5. FIX인 ID는 **그 ID의 줄 전체를 고친 버전**으로 `data/effects/review/results/REVIEW_060_fixrows.csv`에 쓴다 (12열 표준 형식, REVIEW_RULES 6장).
6. 제출 전에 REVIEW_RULES 8장의 자체 점검을 한다.
7. `data/effects/PROGRESS.md` 맨 아래에 한 줄 추가하고, 작업 브랜치 `chatgpt-workspace`에만 저장한다(`main`은 읽기 전용). 그다음 **멈추고** 보고한다. 다음 주문서는 사용자가 지시할 때만 시작한다.

- 결과 파일 1: `data/effects/review/results/REVIEW_060_verdict.csv`
- 결과 파일 2: `data/effects/review/results/REVIEW_060_fixrows.csv` (FIX가 하나도 없으면 헤더만 있는 파일)
- 보고 형식(한 줄): `REVIEW_060 완료. ID 3/3, OK a / FIX b / ASK c, 불확실: X0….`
- 이 파일에 있는 ID만 다룬다. 다른 ID·다른 파일의 내용을 가져와 섞지 않는다.

## 줄 표기법
현재 줄은 `r번호 | source_span | trigger | condition | cost | target | operation | value | duration | confidence | note` 순서다. `∅`는 빈칸이다. 원문의 `/`는 카드 위 줄바꿈 자리이므로 문장을 이어서 읽는다.

---

### X02740 | 마법음파기 | 아이템 | 카드 1장
- 효과문: +1 / 0 / +1 AC+1 / ※아군 필드 놋트 소속 유닛에게 / 장착시, ▼,★기호를 영구히 / 제거후 클랜 상태 3턴간부여.
- 능력_규칙설명: ◈ 아이템빌드업 : 장착시 하향, 고정 기호를 영구 제거 후 클랜상태 3턴 부여. / ★ 클랜상태 : 아군 필드, 핸드 유닛 중 자신과 같은 소속의 유닛 수에 따라 공방체 증가 (자신도 숫자에 포함).유닛1 : AP+1.유닛2 : AP+1, HP+1.유닛3 : AP+1, DP+1, HP+1.유닛4 : AP+2, DP+1, HP+1.유닛5 : AP+2, DP+1, HP+2.유닛6 : AP+2, DP+2, HP+2.유닛7 : AP+3, DP+2, HP+2.유닛8 : AP+3, DP+2, HP+3.유닛9 : AP+3, DP+3, HP+3.유닛10 : AP+4, DP+3, HP+3.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +1 / 0 / +1 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+1;dp=0;hp=+1 | while_equipped | high | ∅
  - r2 | AC+1 | passive | ∅ | ∅ | equipped_unit | modify_coin | ap_coin=+1 | while_equipped | medium | AC 약어 의미 미확정; C/AC/DC/HC=코인 계열(사용자 확인 12-10)
  - r3 | ▼,★기호를 영구히제거후 | on_equip | 아군 필드 놋트 소속 유닛 장착시 | ∅ | equipped_unit | remove_symbol | symbols=▼,★ | permanent | medium | 기호 제거 후 상태 부여
  - r4 | 클랜 상태 3턴간부여 | on_equip | 아군 필드 놋트 소속 유닛 장착시 | ∅ | equipped_unit | apply_status | status=클랜 | n_turns:3 | high | ∅
  - r5 | 아군 필드, 핸드 유닛 중 자신과 같은 소속의 유닛 수에 따라 공방체 증가 | on_status_start | 클랜 상태 유지 중 | ∅ | self | modify_stats | count=1:ap+1;count=2:ap+1,hp+1;count=3:ap+1,dp+1,hp+1;count=4:ap+2,dp+1,hp+1;count=5:ap+2,dp+1,hp+2;count=6:ap+2,dp+2,hp+2;count=7:ap+3,dp+2,hp+2;count=8:ap+3,dp+2,hp+3;count=9:ap+3,dp+3,hp+3;count=10:ap+4,dp+3,hp+3 | n_turns:3 | medium | 자신 포함; 재계산 시점 미기재

### X02741 | 더스트엑스 | 아이템 | 카드 1장
- 효과문: +2 / 0 / 0 C+1 / ※아군필드 라티노반 소속 유닛에 / 게 장착시, ▼,★기호를 영구히 / 제거후 클랜 상태 3턴간부여.
- 능력_규칙설명: ◈ 아이템빌드업 : 장착시 하향, 고정 기호를 영구 제거 후 클랜상태 3턴 부여. / ★ 클랜상태 : 아군 필드, 핸드 유닛 중 자신과 같은 소속의 유닛 수에 따라 공방체 증가 (자신도 숫자에 포함).유닛1 : AP+1.유닛2 : AP+1, HP+1.유닛3 : AP+1, DP+1, HP+1.유닛4 : AP+2, DP+1, HP+1.유닛5 : AP+2, DP+1, HP+2.유닛6 : AP+2, DP+2, HP+2.유닛7 : AP+3, DP+2, HP+2.유닛8 : AP+3, DP+2, HP+3.유닛9 : AP+3, DP+3, HP+3.유닛10 : AP+4, DP+3, HP+3.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +2 / 0 / 0 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+2;dp=0;hp=0 | while_equipped | high | ∅
  - r2 | C+1 | passive | ∅ | ∅ | equipped_unit | modify_coin | coin=+1 | while_equipped | medium | C 약어 의미 미확정; C/AC/DC/HC=코인 계열(사용자 확인 12-10)
  - r3 | ▼,★기호를 영구히제거후 | on_equip | 아군 필드 라티노반 소속 유닛 장착시 | ∅ | equipped_unit | remove_symbol | symbols=▼,★ | permanent | medium | 기호 제거 후 상태 부여
  - r4 | 클랜 상태 3턴간부여 | on_equip | 아군 필드 라티노반 소속 유닛 장착시 | ∅ | equipped_unit | apply_status | status=클랜 | n_turns:3 | high | ∅
  - r5 | 아군 필드, 핸드 유닛 중 자신과 같은 소속의 유닛 수에 따라 공방체 증가 | on_status_start | 클랜 상태 유지 중 | ∅ | self | modify_stats | count=1:ap+1;count=2:ap+1,hp+1;count=3:ap+1,dp+1,hp+1;count=4:ap+2,dp+1,hp+1;count=5:ap+2,dp+1,hp+2;count=6:ap+2,dp+2,hp+2;count=7:ap+3,dp+2,hp+2;count=8:ap+3,dp+2,hp+3;count=9:ap+3,dp+3,hp+3;count=10:ap+4,dp+3,hp+3 | n_turns:3 | medium | 자신 포함; 재계산 시점 미기재

### X02742 | 빛나는부리 | 아이템 | 카드 1장
- 효과문: ▲6 / 0 / 0 / ※아군필드 버드 종족 유닛에게 / 장착시, ▼,★기호를 영구히 / 제거후 스피시즈 상태 3턴간부여.
- 능력_규칙설명: ◈ 아이템빌드업 : 장착시 하향, 고정 기호를 영구 제거 후 스피시즈상태 3턴 부여. / ★ 스피시즈상태 : 아군 필드, 핸드 유닛 중 자신과 같은 종족의 유닛 수에 따라 공방체 증가 (자신도 숫자에 포함).유닛1 : AP+1.유닛2 : AP+1, HP+1.유닛3 : AP+1, DP+1, HP+1.유닛4 : AP+2, DP+1, HP+1.유닛5 : AP+2, DP+1, HP+2.유닛6 : AP+2, DP+2, HP+2.유닛7 : AP+3, DP+2, HP+2.유닛8 : AP+3, DP+2, HP+3.유닛9 : AP+3, DP+3, HP+3.유닛10 : AP+4, DP+3, HP+3.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | ▲6 / 0 / 0 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=▲6;dp=0;hp=0 | while_equipped | medium | ∅
  - r2 | ▼,★기호를 영구히제거후 | on_equip | 아군 필드 버드 종족 유닛 장착시 | ∅ | equipped_unit | remove_symbol | symbols=▼,★ | permanent | medium | 기호 제거 후 상태 부여
  - r3 | 스피시즈 상태 3턴간부여 | on_equip | 아군 필드 버드 종족 유닛 장착시 | ∅ | equipped_unit | apply_status | status=스피시즈 | n_turns:3 | high | ∅
  - r4 | 아군 필드, 핸드 유닛 중 자신과 같은 종족의 유닛 수에 따라 공방체 증가 | on_status_start | 스피시즈 상태 유지 중 | ∅ | self | modify_stats | count=1:ap+1;count=2:ap+1,hp+1;count=3:ap+1,dp+1,hp+1;count=4:ap+2,dp+1,hp+1;count=5:ap+2,dp+1,hp+2;count=6:ap+2,dp+2,hp+2;count=7:ap+3,dp+2,hp+2;count=8:ap+3,dp+2,hp+3;count=9:ap+3,dp+3,hp+3;count=10:ap+4,dp+3,hp+3 | n_turns:3 | medium | 자신 포함; 재계산 시점 미기재
