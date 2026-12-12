# REVIEW_058 — 효과 28개 재검수 (X02635 ~ X02662, 종류: 아이템)

이 작업은 **이미 만들어진 효과 표를 원문과 다시 대조해 틀린 곳을 찾는 일**이다. 새로 분류하는 일이 아니다. 이전 맥락은 없다고 생각하고 아래 순서를 **번호대로** 따른다.

## 순서
1. **`data/effects/review/REVIEW_RULES.md`를 끝까지 읽는다.** 판정 기준·오류 유형·출력 형식이 거기 있다. (읽지 않고 시작하면 결과를 쓸 수 없다.)
2. **`data/effects/orders/LITE_RULES.md`를 끝까지 읽는다.** 허용 값(trigger/target/operation/duration)과 확정 규칙이 거기 있다.
3. 이 파일 아래의 ID 블록을 **위에서부터 하나씩** 읽는다. 블록마다 REVIEW_RULES 3장의 순서(원문 조각 나누기 → 조각마다 대응 줄 찾기 → 줄 점검 → 판정)를 **실제로 수행**한다. 코드·키워드 검색으로 자동 판정하지 않는다.
4. ID마다 판정 한 줄을 `data/effects/review/results/REVIEW_058_verdict.csv`에 쓴다 (OK / FIX / ASK).
5. FIX인 ID는 **그 ID의 줄 전체를 고친 버전**으로 `data/effects/review/results/REVIEW_058_fixrows.csv`에 쓴다 (12열 표준 형식, REVIEW_RULES 6장).
6. 제출 전에 REVIEW_RULES 8장의 자체 점검을 한다.
7. `data/effects/PROGRESS.md` 맨 아래에 한 줄 추가하고, 작업 브랜치 `chatgpt-workspace`에만 저장한다(`main`은 읽기 전용). 그다음 **멈추고** 보고한다. 다음 주문서는 사용자가 지시할 때만 시작한다.

- 결과 파일 1: `data/effects/review/results/REVIEW_058_verdict.csv`
- 결과 파일 2: `data/effects/review/results/REVIEW_058_fixrows.csv` (FIX가 하나도 없으면 헤더만 있는 파일)
- 보고 형식(한 줄): `REVIEW_058 완료. ID 28/28, OK a / FIX b / ASK c, 불확실: X0….`
- 이 파일에 있는 ID만 다룬다. 다른 ID·다른 파일의 내용을 가져와 섞지 않는다.

## 줄 표기법
현재 줄은 `r번호 | source_span | trigger | condition | cost | target | operation | value | duration | confidence | note` 순서다. `∅`는 빈칸이다. 원문의 `/`는 카드 위 줄바꿈 자리이므로 문장을 이어서 읽는다.

---

### X02635 | 신병의도끼 | 아이템 | 카드 1장
- 효과문: +2 / +2 / 0 / ※ 터틀 종족 유닛이 장착하면 ▼ / ,★ 기호를 영구히 제거한 후 스 / 피시즈 상태를 3턴간 부여한다.
- 능력_규칙설명: ◈ 아이템빌드업 : 장착시 하향, 고정 기호를 영구 제거 후 스피시즈상태 3턴 부여. / ★ 스피시즈상태 : 아군 필드, 핸드 유닛 중 자신과 같은 종족의 유닛 수에 따라 공방체 증가 (자신도 숫자에 포함). / 유닛1 : AP+1. / 유닛2 : AP+1, HP+1. / 유닛3 : AP+1, DP+1, HP+1. / ~ / 유닛9 : AP+3, DP+3, HP+3. / 유닛10 : AP+4, DP+3, HP+3.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +2 / +2 / 0 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+2;dp=+2;hp=0 | while_equipped | high | ∅
  - r2 | ▼ / ,★ 기호를 영구히 제거한 | on_equip | 터틀 종족 유닛 장착시 | ∅ | equipped_unit | remove_symbol | symbols=▼,★ | permanent | high | ∅
  - r3 | 후 스 / 피시즈 상태를 3턴간 부여한다. | on_equip | 터틀 종족 유닛 장착시 | ∅ | equipped_unit | apply_status | status=스피시즈 | n_turns:3 | high | ∅
  - r4 | 아군 필드, 핸드 유닛 중 자신과 같은 종족의 유닛 수에 따라 공방체 증가 | on_status_start | 스피시즈 상태 유지 중 | ∅ | self | modify_stats | count=1:ap+1;count=2:ap+1,hp+1;count=3:ap+1,dp+1,hp+1;count=4:ap+2,dp+1,hp+1;count=5:ap+2,dp+1,hp+2;count=6:ap+2,dp+2,hp+2;count=7:ap+3,dp+2,hp+2;count=8:ap+3,dp+2,hp+3;count=9:ap+3,dp+3,hp+3;count=10:ap+4,dp+3,hp+3 | n_turns:3 | medium | 자신 포함; 유닛 수 변화에 따른 재계산 시점은 원문 미기재

### X02636 | 수정열매 | 아이템 | 카드 1장
- 효과문: +1 / 0 / +2 HC+1 / ※ 애니멀 종족 유닛이 장착하면 / ▼,★ 기호를 영구히 제거한 후 / 스피시즈 상태를 3턴간 부여한다.
- 능력_규칙설명: ◈ 아이템빌드업 : 장착시 하향, 고정 기호를 영구 제거 후 스피시즈상태 3턴 부여. / ★ 스피시즈상태 : 아군 필드, 핸드 유닛 중 자신과 같은 종족의 유닛 수에 따라 공방체 증가 (자신도 숫자에 포함). / 유닛1 : AP+1. / 유닛2 : AP+1, HP+1. / 유닛3 : AP+1, DP+1, HP+1. / ~ / 유닛9 : AP+3, DP+3, HP+3. / 유닛10 : AP+4, DP+3, HP+3.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +1 / 0 / +2 HC+1 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+1;dp=0;hp=+2 | while_equipped | low | HC 표기 의미 미확정
  - r2 | HC+1 | passive | ∅ | ∅ | equipped_unit | modify_coin | hp_coin=+1 | while_equipped | medium | HC 표기 의미 미확정; C/AC/DC/HC=코인 계열(사용자 확인 12-10)
  - r3 | ▼,★ 기호를 영구히 제거한 후 | on_equip | 애니멀 종족 유닛 장착시 | ∅ | equipped_unit | remove_symbol | symbols=▼,★ | permanent | high | ∅
  - r4 | 스피시즈 상태를 3턴간 부여한다 | on_equip | 애니멀 종족 유닛 장착시 | ∅ | equipped_unit | apply_status | status=스피시즈 | n_turns:3 | high | ∅
  - r5 | 아군 필드, 핸드 유닛 중 자신과 같은 종족의 유닛 수에 따라 공방체 증가 | on_status_start | 스피시즈 상태 유지 중 | ∅ | self | modify_stats | count=1:ap+1;count=2:ap+1,hp+1;count=3:ap+1,dp+1,hp+1;count=4:ap+2,dp+1,hp+1;count=5:ap+2,dp+1,hp+2;count=6:ap+2,dp+2,hp+2;count=7:ap+3,dp+2,hp+2;count=8:ap+3,dp+2,hp+3;count=9:ap+3,dp+3,hp+3;count=10:ap+4,dp+3,hp+3 | n_turns:3 | medium | 자신 포함; 유닛 수 변화에 따른 재계산 시점은 원문 미기재

### X02637 | 강화석궁 | 아이템 | 카드 1장
- 효과문: +3 / -1 / +3 / ※ 머시너리 소속 유닛이 장착하 / 면 ▼,★ 기호를 영구히 제거한 / 후 클랜 상태를 3턴간 부여한다.
- 능력_규칙설명: ◈ 아이템빌드업 : 장착시 하향, 고정 기호를 영구 제거 후 클랜상태 3턴 부여. / ★ 클랜상태 : 아군 필드, 핸드 유닛 중 자신과 같은 소속의 유닛 수에 따라 공방체 증가 (자신도 숫자에 포함). / 유닛1 : AP+1. / 유닛2 : AP+1, HP+1. / 유닛3 : AP+1, DP+1, HP+1. / ~ / 유닛9 : AP+3, DP+3, HP+3. / 유닛10 : AP+4, DP+3, HP+3.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +3 / -1 / +3 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+3;dp=-1;hp=+3 | while_equipped | high | ∅
  - r2 | ▼,★ 기호를 영구히 제거한 | on_equip | 머시너리 소속 유닛 장착시 | ∅ | equipped_unit | remove_symbol | symbols=▼,★ | permanent | high | ∅
  - r3 | 클랜 상태를 3턴간 부여한다 | on_equip | 머시너리 소속 유닛 장착시 | ∅ | equipped_unit | apply_status | status=클랜 | n_turns:3 | high | ∅
  - r4 | 아군 필드, 핸드 유닛 중 자신과 같은 소속의 유닛 수에 따라 공방체 증가 | on_status_start | 클랜 상태 유지 중 | ∅ | self | modify_stats | count=1:ap+1;count=2:ap+1,hp+1;count=3:ap+1,dp+1,hp+1;count=4:ap+2,dp+1,hp+1;count=5:ap+2,dp+1,hp+2;count=6:ap+2,dp+2,hp+2;count=7:ap+3,dp+2,hp+2;count=8:ap+3,dp+2,hp+3;count=9:ap+3,dp+3,hp+3;count=10:ap+4,dp+3,hp+3 | n_turns:3 | medium | 자신 포함; 유닛 수 변화에 따른 재계산 시점은 원문 미기재

### X02638 | 테라코타상 | 아이템 | 카드 1장
- 효과문: +3 / 0 / +2 / ※ 골렘 종족 유닛이 장착하면 ▼ / ,★ 기호를 영구히 제거한 후 스 / 피시즈 상태를 3턴간 부여한다.
- 능력_규칙설명: ◈ 아이템빌드업 : 장착시 하향, 고정 기호를 영구 제거 후 스피시즈상태 3턴 부여. / ★ 스피시즈상태 : 아군 필드, 핸드 유닛 중 자신과 같은 종족의 유닛 수에 따라 공방체 증가 (자신도 숫자에 포함). / 유닛1 : AP+1. / 유닛2 : AP+1, HP+1. / 유닛3 : AP+1, DP+1, HP+1. / ~ / 유닛9 : AP+3, DP+3, HP+3. / 유닛10 : AP+4, DP+3, HP+3.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +3 / 0 / +2 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+3;dp=0;hp=+2 | while_equipped | high | ∅
  - r2 | ▼ / ,★ 기호를 영구히 제거한 | on_equip | 골렘 종족 유닛 장착시 | ∅ | equipped_unit | remove_symbol | symbols=▼,★ | permanent | high | ∅
  - r3 | 후 스 / 피시즈 상태를 3턴간 부여한다. | on_equip | 골렘 종족 유닛 장착시 | ∅ | equipped_unit | apply_status | status=스피시즈 | n_turns:3 | high | ∅
  - r4 | 아군 필드, 핸드 유닛 중 자신과 같은 종족의 유닛 수에 따라 공방체 증가 | on_status_start | 스피시즈 상태 유지 중 | ∅ | self | modify_stats | count=1:ap+1;count=2:ap+1,hp+1;count=3:ap+1,dp+1,hp+1;count=4:ap+2,dp+1,hp+1;count=5:ap+2,dp+1,hp+2;count=6:ap+2,dp+2,hp+2;count=7:ap+3,dp+2,hp+2;count=8:ap+3,dp+2,hp+3;count=9:ap+3,dp+3,hp+3;count=10:ap+4,dp+3,hp+3 | n_turns:3 | medium | 자신 포함; 유닛 수 변화에 따른 재계산 시점은 원문 미기재

### X02639 | 마법의깃펜 | 아이템 | 카드 1장
- 효과문: 0 / +1 / +2 / ※ 마법학교 소속 유닛이 장착하 / 면 ▼,★ 기호를 영구히 제거한 / 후 클랜 상태를 3턴간 부여한다.
- 능력_규칙설명: ◈ 아이템빌드업 : 장착시 하향, 고정 기호를 영구 제거 후 클랜상태 3턴 부여. / ★ 클랜상태 : 아군 필드, 핸드 유닛 중 자신과 같은 소속의 유닛 수에 따라 공방체 증가 (자신도 숫자에 포함). / 유닛1 : AP+1. / 유닛2 : AP+1, HP+1. / 유닛3 : AP+1, DP+1, HP+1. / ~ / 유닛9 : AP+3, DP+3, HP+3. / 유닛10 : AP+4, DP+3, HP+3.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 0 / +1 / +2 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=0;dp=+1;hp=+2 | while_equipped | high | ∅
  - r2 | ▼,★ 기호를 영구히 제거한 | on_equip | 마법학교 소속 유닛 장착시 | ∅ | equipped_unit | remove_symbol | symbols=▼,★ | permanent | high | ∅
  - r3 | 클랜 상태를 3턴간 부여한다 | on_equip | 마법학교 소속 유닛 장착시 | ∅ | equipped_unit | apply_status | status=클랜 | n_turns:3 | high | ∅
  - r4 | 아군 필드, 핸드 유닛 중 자신과 같은 소속의 유닛 수에 따라 공방체 증가 | on_status_start | 클랜 상태 유지 중 | ∅ | self | modify_stats | count=1:ap+1;count=2:ap+1,hp+1;count=3:ap+1,dp+1,hp+1;count=4:ap+2,dp+1,hp+1;count=5:ap+2,dp+1,hp+2;count=6:ap+2,dp+2,hp+2;count=7:ap+3,dp+2,hp+2;count=8:ap+3,dp+2,hp+3;count=9:ap+3,dp+3,hp+3;count=10:ap+4,dp+3,hp+3 | n_turns:3 | medium | 자신 포함; 유닛 수 변화에 따른 재계산 시점은 원문 미기재

### X02640 | 저주신상 | 아이템 | 카드 1장
- 효과문: +1 / 0 / +1 HC-1 / ※ 아군 필드 좀비 종족 유닛에게 / 장착시, ▼,★기호를 영구히 제거 / 한 후 스피시즈 상태 3턴간 부여.
- 능력_규칙설명: ★ 스피시즈상태 : 아군 필드, 핸드 유닛 중 자신과 같은 종족 유닛 수에 따라 공방체 증가. (자신 포함) / 1 : AP+1 / 2 : AP+1,HP+1 / 3 : AP+1,DP+1,HP+1 / 4 : AP+2,DP+1,HP+1 / 5 : AP+2,DP+1,HP+2 / 6 : AP+2,DP+2,HP+2 / 7 : AP+3,DP+2,HP+2 / 8 : AP+3,DP+2,HP+3 / 9 : AP+3,DP+3,HP+3 / 10 : AP+4,DP+3,HP+3
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +1 / 0 / +1 HC-1 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+1;dp=0;hp=+1 | while_equipped | low | HC 표기 의미 미확정
  - r2 | HC-1 | passive | ∅ | ∅ | equipped_unit | modify_coin | hp_coin=-1 | while_equipped | medium | HC 표기 의미 미확정; C/AC/DC/HC=코인 계열(사용자 확인 12-10)
  - r3 | ▼,★기호를 영구히 제거 / 한 후 | on_equip | 아군 필드 좀비 종족 유닛 장착시 | ∅ | equipped_unit | remove_symbol | symbols=▼,★ | permanent | high | ∅
  - r4 | 스피시즈 상태 3턴간 부여 | on_equip | 아군 필드 좀비 종족 유닛 장착시 | ∅ | equipped_unit | apply_status | status=스피시즈 | n_turns:3 | high | ∅
  - r5 | 아군 필드, 핸드 유닛 중 자신과 같은 종족 유닛 수에 따라 공방체 증가 | on_status_start | 스피시즈 상태 유지 중 | ∅ | self | modify_stats | count=1:ap+1;count=2:ap+1,hp+1;count=3:ap+1,dp+1,hp+1;count=4:ap+2,dp+1,hp+1;count=5:ap+2,dp+1,hp+2;count=6:ap+2,dp+2,hp+2;count=7:ap+3,dp+2,hp+2;count=8:ap+3,dp+2,hp+3;count=9:ap+3,dp+3,hp+3;count=10:ap+4,dp+3,hp+3 | n_turns:3 | medium | 자신 포함; 유닛 수 변화에 따른 재계산 시점은 원문 미기재

### X02641 | 괴수의반지 | 아이템 | 카드 1장
- 효과문: +1 / 0 / +1 DC-1 / ※ 아군 필드 몬스터 종족 유닛에 / 게 장착시, ▼,★기호를 영구히 / 제거후 스피시즈상태 3턴간 부여.
- 능력_규칙설명: ★ 스피시즈상태 : 아군 필드, 핸드 유닛 중 자신과 같은 종족 유닛 수에 따라 공방체 증가. (자신 포함) / 1 : AP+1 / 2 : AP+1,HP+1 / 3 : AP+1,DP+1,HP+1 / 4 : AP+2,DP+1,HP+1 / 5 : AP+2,DP+1,HP+2 / 6 : AP+2,DP+2,HP+2 / 7 : AP+3,DP+2,HP+2 / 8 : AP+3,DP+2,HP+3 / 9 : AP+3,DP+3,HP+3 / 10 : AP+4,DP+3,HP+3
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +1 / 0 / +1 DC-1 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+1;dp=0;hp=+1 | while_equipped | low | DC 표기 의미 미확정
  - r2 | DC-1 | passive | ∅ | ∅ | equipped_unit | modify_coin | dp_coin=-1 | while_equipped | medium | DC 표기 의미 미확정; C/AC/DC/HC=코인 계열(사용자 확인 12-10)
  - r3 | ▼,★기호를 영구히 / 제거후 | on_equip | 아군 필드 몬스터 종족 유닛 장착시 | ∅ | equipped_unit | remove_symbol | symbols=▼,★ | permanent | high | ∅
  - r4 | 스피시즈상태 3턴간 부여 | on_equip | 아군 필드 몬스터 종족 유닛 장착시 | ∅ | equipped_unit | apply_status | status=스피시즈 | n_turns:3 | high | ∅
  - r5 | 아군 필드, 핸드 유닛 중 자신과 같은 종족 유닛 수에 따라 공방체 증가 | on_status_start | 스피시즈 상태 유지 중 | ∅ | self | modify_stats | count=1:ap+1;count=2:ap+1,hp+1;count=3:ap+1,dp+1,hp+1;count=4:ap+2,dp+1,hp+1;count=5:ap+2,dp+1,hp+2;count=6:ap+2,dp+2,hp+2;count=7:ap+3,dp+2,hp+2;count=8:ap+3,dp+2,hp+3;count=9:ap+3,dp+3,hp+3;count=10:ap+4,dp+3,hp+3 | n_turns:3 | medium | 자신 포함; 유닛 수 변화에 따른 재계산 시점은 원문 미기재

### X02642 | 환영검 | 아이템 | 카드 1장
- 효과문: +1 / 0 / +1 +10% / ※ 아군 필드 일루젼 종족 유닛에 / 게 장착시, ▼,★기호를 영구히 / 제거후 스피시즈상태 3턴간 부여.
- 능력_규칙설명: ★ 스피시즈상태 : 아군 필드, 핸드 유닛 중 자신과 같은 종족 유닛 수에 따라 공방체 증가. (자신 포함) / 1 : AP+1 / 2 : AP+1,HP+1 / 3 : AP+1,DP+1,HP+1 / 4 : AP+2,DP+1,HP+1 / 5 : AP+2,DP+1,HP+2 / 6 : AP+2,DP+2,HP+2 / 7 : AP+3,DP+2,HP+2 / 8 : AP+3,DP+2,HP+3 / 9 : AP+3,DP+3,HP+3 / 10 : AP+4,DP+3,HP+3
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +1 / 0 / +1 +10% | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+1;dp=0;hp=+1 | while_equipped | medium | ∅
  - r2 | +10% | passive | ∅ | ∅ | equipped_unit | modify_coin | coin_rate=+10% | while_equipped | medium | ∅
  - r3 | ▼,★기호를 영구히 / 제거후 | on_equip | 아군 필드 일루젼 종족 유닛 장착시 | ∅ | equipped_unit | remove_symbol | symbols=▼,★ | permanent | high | ∅
  - r4 | 스피시즈상태 3턴간 부여 | on_equip | 아군 필드 일루젼 종족 유닛 장착시 | ∅ | equipped_unit | apply_status | status=스피시즈 | n_turns:3 | high | ∅
  - r5 | 아군 필드, 핸드 유닛 중 자신과 같은 종족 유닛 수에 따라 공방체 증가 | on_status_start | 스피시즈 상태 유지 중 | ∅ | self | modify_stats | count=1:ap+1;count=2:ap+1,hp+1;count=3:ap+1,dp+1,hp+1;count=4:ap+2,dp+1,hp+1;count=5:ap+2,dp+1,hp+2;count=6:ap+2,dp+2,hp+2;count=7:ap+3,dp+2,hp+2;count=8:ap+3,dp+2,hp+3;count=9:ap+3,dp+3,hp+3;count=10:ap+4,dp+3,hp+3 | n_turns:3 | medium | 자신 포함; 유닛 수 변화에 따른 재계산 시점은 원문 미기재

### X02643 | 길들인활 | 아이템 | 카드 1장
- 효과문: +2 / +1 / 0 -5% / ※ 아군 필드 호드 종족 유닛에게 / 장착시, ▼,★기호를 영구히 제거 / 한 후 스피시즈 상태 3턴간 부여.
- 능력_규칙설명: ★ 스피시즈상태 : 아군 필드, 핸드 유닛 중 자신과 같은 종족 유닛 수에 따라 공방체 증가. (자신 포함) / 1 : AP+1 / 2 : AP+1,HP+1 / 3 : AP+1,DP+1,HP+1 / 4 : AP+2,DP+1,HP+1 / 5 : AP+2,DP+1,HP+2 / 6 : AP+2,DP+2,HP+2 / 7 : AP+3,DP+2,HP+2 / 8 : AP+3,DP+2,HP+3 / 9 : AP+3,DP+3,HP+3 / 10 : AP+4,DP+3,HP+3
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +2 / +1 / 0 -5% | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+2;dp=+1;hp=0 | while_equipped | medium | ∅
  - r2 | -5% | passive | ∅ | ∅ | equipped_unit | modify_coin | coin_rate=-5% | while_equipped | medium | ∅
  - r3 | ▼,★기호를 영구히 제거 / 한 후 | on_equip | 아군 필드 호드 종족 유닛 장착시 | ∅ | equipped_unit | remove_symbol | symbols=▼,★ | permanent | high | ∅
  - r4 | 스피시즈 상태 3턴간 부여 | on_equip | 아군 필드 호드 종족 유닛 장착시 | ∅ | equipped_unit | apply_status | status=스피시즈 | n_turns:3 | high | ∅
  - r5 | 아군 필드, 핸드 유닛 중 자신과 같은 종족 유닛 수에 따라 공방체 증가 | on_status_start | 스피시즈 상태 유지 중 | ∅ | self | modify_stats | count=1:ap+1;count=2:ap+1,hp+1;count=3:ap+1,dp+1,hp+1;count=4:ap+2,dp+1,hp+1;count=5:ap+2,dp+1,hp+2;count=6:ap+2,dp+2,hp+2;count=7:ap+3,dp+2,hp+2;count=8:ap+3,dp+2,hp+3;count=9:ap+3,dp+3,hp+3;count=10:ap+4,dp+3,hp+3 | n_turns:3 | medium | 자신 포함; 유닛 수 변화에 따른 재계산 시점은 원문 미기재

### X02644 | 마탄총 | 아이템 | 카드 1장
- 효과문: +2 / 0 / +1 / ※ 아군 필드 크리처 종족 유닛에 / 게 장착시, ▼,★기호를 영구히 / 제거후 스피시즈상태 3턴간 부여.
- 능력_규칙설명: ★ 스피시즈상태 : 아군 필드, 핸드 유닛 중 자신과 같은 종족 유닛 수에 따라 공방체 증가. (자신 포함) / 1 : AP+1 / 2 : AP+1,HP+1 / 3 : AP+1,DP+1,HP+1 / 4 : AP+2,DP+1,HP+1 / 5 : AP+2,DP+1,HP+2 / 6 : AP+2,DP+2,HP+2 / 7 : AP+3,DP+2,HP+2 / 8 : AP+3,DP+2,HP+3 / 9 : AP+3,DP+3,HP+3 / 10 : AP+4,DP+3,HP+3
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +2 / 0 / +1 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+2;dp=0;hp=+1 | while_equipped | high | ∅
  - r2 | ▼,★기호를 영구히 / 제거후 | on_equip | 아군 필드 크리처 종족 유닛 장착시 | ∅ | equipped_unit | remove_symbol | symbols=▼,★ | permanent | high | ∅
  - r3 | 스피시즈상태 3턴간 부여 | on_equip | 아군 필드 크리처 종족 유닛 장착시 | ∅ | equipped_unit | apply_status | status=스피시즈 | n_turns:3 | high | ∅
  - r4 | 아군 필드, 핸드 유닛 중 자신과 같은 종족 유닛 수에 따라 공방체 증가 | on_status_start | 스피시즈 상태 유지 중 | ∅ | self | modify_stats | count=1:ap+1;count=2:ap+1,hp+1;count=3:ap+1,dp+1,hp+1;count=4:ap+2,dp+1,hp+1;count=5:ap+2,dp+1,hp+2;count=6:ap+2,dp+2,hp+2;count=7:ap+3,dp+2,hp+2;count=8:ap+3,dp+2,hp+3;count=9:ap+3,dp+3,hp+3;count=10:ap+4,dp+3,hp+3 | n_turns:3 | medium | 자신 포함; 유닛 수 변화에 따른 재계산 시점은 원문 미기재

### X02645 | 모래곡괭이 | 아이템 | 카드 1장
- 효과문: +3 / 0 / +1 -5% / ※ 아군 필드 샌드 소속 유닛에게 / 장착시, ▼,★기호를 영구히 제거 / 한 후 클랜 상태를 3턴간 부여.
- 능력_규칙설명: ◈ 아이템빌드업 : 장착시 하향, 고정 기호를 영구 제거 후 클랜상태 3턴 부여. / ★ 클랜상태 : 아군 필드, 핸드 유닛 중 자신과 같은 소속의 유닛 수에 따라 공방체 증가 (자신도 숫자에 포함). / 유닛1 : AP+1. / 유닛2 : AP+1, HP+1. / 유닛3 : AP+1, DP+1, HP+1. / ~ / 유닛9 : AP+3, DP+3, HP+3. / 유닛10 : AP+4, DP+3, HP+3
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +3 / 0 / +1 -5% | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+3;dp=0;hp=+1 | while_equipped | medium | ∅
  - r2 | -5% | passive | ∅ | ∅ | equipped_unit | modify_coin | coin_rate=-5% | while_equipped | medium | ∅
  - r3 | ▼,★기호를 영구히 제거 / 한 후 | on_equip | 아군 필드 샌드 소속 유닛 장착시 | ∅ | equipped_unit | remove_symbol | symbols=▼,★ | permanent | high | ∅
  - r4 | 클랜 상태를 3턴간 부여 | on_equip | 아군 필드 샌드 소속 유닛 장착시 | ∅ | equipped_unit | apply_status | status=클랜 | n_turns:3 | high | ∅
  - r5 | 아군 필드, 핸드 유닛 중 자신과 같은 소속의 유닛 수에 따라 공방체 증가 | on_status_start | 클랜 상태 유지 중 | ∅ | self | modify_stats | count=1:ap+1;count=2:ap+1,hp+1;count=3:ap+1,dp+1,hp+1;count=4:ap+2,dp+1,hp+1;count=5:ap+2,dp+1,hp+2;count=6:ap+2,dp+2,hp+2;count=7:ap+3,dp+2,hp+2;count=8:ap+3,dp+2,hp+3;count=9:ap+3,dp+3,hp+3;count=10:ap+4,dp+3,hp+3 | n_turns:3 | medium | 자신 포함; 유닛 수 변화에 따른 재계산 시점은 원문 미기재

### X02646 | 성녀의홀 | 아이템 | 카드 1장
- 효과문: 0 / 0 / +2 +5% / ※ 아군 필드 프리스트 소속 유닛 / 에게 장착시, ▼,★기호를 영구히 / 제거한 후 클랜 상태 3턴간 부여.
- 능력_규칙설명: ◈ 아이템빌드업 : 장착시 하향, 고정 기호를 영구 제거 후 클랜상태 3턴 부여. / ★ 클랜상태 : 아군 필드, 핸드 유닛 중 자신과 같은 소속의 유닛 수에 따라 공방체 증가 (자신도 숫자에 포함). / 유닛1 : AP+1. / 유닛2 : AP+1, HP+1. / 유닛3 : AP+1, DP+1, HP+1. / ~ / 유닛9 : AP+3, DP+3, HP+3. / 유닛10 : AP+4, DP+3, HP+3
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 0 / 0 / +2 +5% | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=0;dp=0;hp=+2 | while_equipped | medium | ∅
  - r2 | +5% | passive | ∅ | ∅ | equipped_unit | modify_coin | coin_rate=+5% | while_equipped | medium | ∅
  - r3 | ▼,★기호를 영구히 / 제거한 후 | on_equip | 아군 필드 프리스트 소속 유닛 장착시 | ∅ | equipped_unit | remove_symbol | symbols=▼,★ | permanent | high | ∅
  - r4 | 클랜 상태 3턴간 부여 | on_equip | 아군 필드 프리스트 소속 유닛 장착시 | ∅ | equipped_unit | apply_status | status=클랜 | n_turns:3 | high | ∅
  - r5 | 아군 필드, 핸드 유닛 중 자신과 같은 소속의 유닛 수에 따라 공방체 증가 | on_status_start | 클랜 상태 유지 중 | ∅ | self | modify_stats | count=1:ap+1;count=2:ap+1,hp+1;count=3:ap+1,dp+1,hp+1;count=4:ap+2,dp+1,hp+1;count=5:ap+2,dp+1,hp+2;count=6:ap+2,dp+2,hp+2;count=7:ap+3,dp+2,hp+2;count=8:ap+3,dp+2,hp+3;count=9:ap+3,dp+3,hp+3;count=10:ap+4,dp+3,hp+3 | n_turns:3 | medium | 자신 포함; 유닛 수 변화에 따른 재계산 시점은 원문 미기재

### X02647 | 멀리보는자 | 아이템 | 카드 1장
- 효과문: +2 / =2 / +1 / ※ 아이템빌드업(렐릭파워부여) / 아군 필드 덱포인트 20 이하 유닛 / 에게 장착시, 렐릭파워와 중급 스 / 트렝스 상태를 3턴간 부여한다.
- 능력_규칙설명: ◈ 아이템빌드업 : 덱포인트 20 이하인 유닛이 장착시, 렐릭파워 상태와 중급 스트렝스 상태를 3턴간 부여한다. / ★ 렐릭파워 상태 : 상태 해제시, 아군 소각장 1레벨 유닛중 맨 위 유닛 1을 아군 필드 맨 뒤로 이동시킨다.(아군 필드에 빈공간이 없으면 이동 안함). / ★ 중급 스트렝스 상태 : AP/HP+2
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +2 / =2 / +1 | passive | ∅ | ∅ | equipped_unit | set_stats | dp=2 | while_equipped | medium | DP 고정값 2
  - r2 | +2 / =2 / +1 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+2;hp=+1 | while_equipped | medium | DP 고정값 2
  - r3 | 렐릭파워 | on_equip | 아군 필드 덱포인트 20 이하 유닛 | ∅ | equipped_unit | apply_status | status=렐릭파워 | n_turns:3 | medium | 두 상태 동시 부여
  - r4 | 중급 스 / 트렝스 상태 | on_equip | 아군 필드 덱포인트 20 이하 유닛 | ∅ | equipped_unit | apply_status | status=중급 스트렝스 | n_turns:3 | medium | 두 상태 동시 부여 문구를 개별 상태 행으로 분리
  - r5 | 상태 해제시, 아군 소각장 1레벨 유닛중 맨 위 유닛 1을 아군 필드 맨 뒤로 이동시킨다 | on_status_end | 렐릭파워 상태 해제; 아군 필드 빈공간 있음 | ∅ | ally_discard_pile | move_card | count=1;filter=레벨1 유닛;position=맨 위;destination=아군 필드 맨 뒤 | instant | high | 아군 필드 빈공간 없으면 이동하지 않음
  - r6 | AP/HP+2 | on_status_start | 중급 스트렝스 상태 유지 중 | ∅ | self | modify_stats | ap=+2;hp=+2 | n_turns:3 | high | ∅

### X02648 | 붉은광기 | 아이템 | 카드 1장
- 효과문: +2 / 0 / +2 DC-1 / ※ 아이템빌드업(렐릭파워부여) / 아군 필드 덱포인트 20 이하 유닛 / 에게 장착시, 렐릭파워와 중급 스 / 트렝스 상태를 3턴간 부여한다.
- 능력_규칙설명: ◈ 아이템빌드업 : 덱포인트 20 이하인 유닛이 장착시, 렐릭파워 상태와 중급 스트렝스 상태를 3턴간 부여한다. / ★ 렐릭파워 상태 : 상태 해제시, 아군 소각장 1레벨 유닛중 맨 위 유닛 1을 아군 필드 맨 뒤로 이동시킨다.(아군 필드에 빈공간이 없으면 이동 안함). / ★ 중급 스트렝스 상태 : AP/HP+2
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +2 / 0 / +2 DC-1 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+2;dp=0;hp=+2 | while_equipped | low | DC 표기 의미 미확정
  - r2 | DC-1 | passive | ∅ | ∅ | equipped_unit | modify_coin | dp_coin=-1 | while_equipped | medium | DC 표기 의미 미확정; C/AC/DC/HC=코인 계열(사용자 확인 12-10)
  - r3 | 렐릭파워 | on_equip | 아군 필드 덱포인트 20 이하 유닛 | ∅ | equipped_unit | apply_status | status=렐릭파워 | n_turns:3 | medium | ∅
  - r4 | 중급 스 / 트렝스 상태 | on_equip | 아군 필드 덱포인트 20 이하 유닛 | ∅ | equipped_unit | apply_status | status=중급 스트렝스 | n_turns:3 | medium | 두 상태 동시 부여 문구를 개별 상태 행으로 분리
  - r5 | 상태 해제시, 아군 소각장 1레벨 유닛중 맨 위 유닛 1을 아군 필드 맨 뒤로 이동시킨다 | on_status_end | 렐릭파워 상태 해제; 아군 필드 빈공간 있음 | ∅ | ally_discard_pile | move_card | count=1;filter=레벨1 유닛;position=맨 위;destination=아군 필드 맨 뒤 | instant | high | ∅
  - r6 | AP/HP+2 | on_status_start | 중급 스트렝스 상태 유지 중 | ∅ | self | modify_stats | ap=+2;hp=+2 | n_turns:3 | high | ∅

### X02649 | 잃어버린기억 | 아이템 | 카드 1장
- 효과문: +2 / ▲1 / +2 +5% / ※ 아이템빌드업(렐릭파워부여) / 아군 필드 덱포인트 20 이하 유닛 / 에게 장착시, 렐릭파워와 중급 스 / 트렝스 상태를 3턴간 부여한다.
- 능력_규칙설명: ◈ 아이템빌드업 : 덱포인트 20 이하인 유닛이 장착시, 렐릭파워 상태와 중급 스트렝스 상태를 3턴간 부여한다. / ★ 렐릭파워 상태 : 상태 해제시, 아군 소각장 1레벨 유닛중 맨 위 유닛 1을 아군 필드 맨 뒤로 이동시킨다.(아군 필드에 빈공간이 없으면 이동 안함). / ★ 중급 스트렝스 상태 : AP/HP+2
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +2 / ▲1 / +2 +5% | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+2;dp=▲1;hp=+2 | while_equipped | medium | ∅
  - r2 | +5% | passive | ∅ | ∅ | equipped_unit | modify_coin | coin_rate=+5% | while_equipped | medium | ∅
  - r3 | 렐릭파워 | on_equip | 아군 필드 덱포인트 20 이하 유닛 | ∅ | equipped_unit | apply_status | status=렐릭파워 | n_turns:3 | medium | ∅
  - r4 | 중급 스 / 트렝스 상태 | on_equip | 아군 필드 덱포인트 20 이하 유닛 | ∅ | equipped_unit | apply_status | status=중급 스트렝스 | n_turns:3 | medium | 두 상태 동시 부여 문구를 개별 상태 행으로 분리
  - r5 | 상태 해제시, 아군 소각장 1레벨 유닛중 맨 위 유닛 1을 아군 필드 맨 뒤로 이동시킨다 | on_status_end | 렐릭파워 상태 해제; 아군 필드 빈공간 있음 | ∅ | ally_discard_pile | move_card | count=1;filter=레벨1 유닛;position=맨 위;destination=아군 필드 맨 뒤 | instant | high | ∅
  - r6 | AP/HP+2 | on_status_start | 중급 스트렝스 상태 유지 중 | ∅ | self | modify_stats | ap=+2;hp=+2 | n_turns:3 | high | ∅

### X02650 | 신록의의지 | 아이템 | 카드 1장
- 효과문: +3 / 0 / +2 / ※ 아이템빌드업(렐릭파워부여) / 아군 필드 덱포인트 20 이하 유닛 / 에게 장착시, 렐릭파워와 중급 스 / 트렝스 상태를 3턴간 부여한다.
- 능력_규칙설명: ◈ 아이템빌드업 : 덱포인트 20 이하인 유닛이 장착시, 렐릭파워 상태와 중급 스트렝스 상태를 3턴간 부여한다. / ★ 렐릭파워 상태 : 상태 해제시, 아군 소각장 1레벨 유닛중 맨 위 유닛 1을 아군 필드 맨 뒤로 이동시킨다.(아군 필드에 빈공간이 없으면 이동 안함). / ★ 중급 스트렝스 상태 : AP/HP+2
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +3 / 0 / +2 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+3;dp=0;hp=+2 | while_equipped | high | ∅
  - r2 | 렐릭파워 | on_equip | 아군 필드 덱포인트 20 이하 유닛 | ∅ | equipped_unit | apply_status | status=렐릭파워 | n_turns:3 | medium | ∅
  - r3 | 중급 스 / 트렝스 상태 | on_equip | 아군 필드 덱포인트 20 이하 유닛 | ∅ | equipped_unit | apply_status | status=중급 스트렝스 | n_turns:3 | medium | 두 상태 동시 부여 문구를 개별 상태 행으로 분리
  - r4 | 상태 해제시, 아군 소각장 1레벨 유닛중 맨 위 유닛 1을 아군 필드 맨 뒤로 이동시킨다 | on_status_end | 렐릭파워 상태 해제; 아군 필드 빈공간 있음 | ∅ | ally_discard_pile | move_card | count=1;filter=레벨1 유닛;position=맨 위;destination=아군 필드 맨 뒤 | instant | high | ∅
  - r5 | AP/HP+2 | on_status_start | 중급 스트렝스 상태 유지 중 | ∅ | self | modify_stats | ap=+2;hp=+2 | n_turns:3 | high | ∅

### X02651 | 최후 | 아이템 | 카드 1장
- 효과문: +4 / 0 / +1 -5% / ※ 아이템빌드업(렐릭파워부여) / 아군 필드 덱포인트 20 이하 유닛 / 에게 장착시, 렐릭파워와 중급 스 / 트렝스 상태를 3턴간 부여한다.
- 능력_규칙설명: ◈ 아이템빌드업 : 덱포인트 20 이하인 유닛이 장착시, 렐릭파워 상태와 중급 스트렝스 상태를 3턴간 부여한다. / ★ 렐릭파워 상태 : 상태 해제시, 아군 소각장 1레벨 유닛중 맨 위 유닛 1을 아군 필드 맨 뒤로 이동시킨다.(아군 필드에 빈공간이 없으면 이동 안함). / ★ 중급 스트렝스 상태 : AP/HP+2
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +4 / 0 / +1 -5% | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+4;dp=0;hp=+1 | while_equipped | medium | ∅
  - r2 | -5% | passive | ∅ | ∅ | equipped_unit | modify_coin | coin_rate=-5% | while_equipped | medium | ∅
  - r3 | 렐릭파워 | on_equip | 아군 필드 덱포인트 20 이하 유닛 | ∅ | equipped_unit | apply_status | status=렐릭파워 | n_turns:3 | medium | ∅
  - r4 | 중급 스 / 트렝스 상태 | on_equip | 아군 필드 덱포인트 20 이하 유닛 | ∅ | equipped_unit | apply_status | status=중급 스트렝스 | n_turns:3 | medium | 두 상태 동시 부여 문구를 개별 상태 행으로 분리
  - r5 | 상태 해제시, 아군 소각장 1레벨 유닛중 맨 위 유닛 1을 아군 필드 맨 뒤로 이동시킨다 | on_status_end | 렐릭파워 상태 해제; 아군 필드 빈공간 있음 | ∅ | ally_discard_pile | move_card | count=1;filter=레벨1 유닛;position=맨 위;destination=아군 필드 맨 뒤 | instant | high | ∅
  - r6 | AP/HP+2 | on_status_start | 중급 스트렝스 상태 유지 중 | ∅ | self | modify_stats | ap=+2;hp=+2 | n_turns:3 | high | ∅

### X02652 | 용기의날개 | 아이템 | 카드 1장
- 효과문: 0 / +2 / +1 AC+1 / ※ 아이템빌드업(렐릭파워부여) / 아군 필드 덱포인트 20 이하 유닛 / 에게 장착시, 렐릭파워와 중급 스 / 트렝스 상태를 3턴간 부여한다.
- 능력_규칙설명: ◈ 아이템빌드업 : 덱포인트 20 이하인 유닛이 장착시, 렐릭파워 상태와 중급 스트렝스 상태를 3턴간 부여한다. / ★ 렐릭파워 상태 : 상태 해제시, 아군 소각장 1레벨 유닛중 맨 위 유닛 1을 아군 필드 맨 뒤로 이동시킨다.(아군 필드에 빈공간이 없으면 이동 안함). / ★ 중급 스트렝스 상태 : AP/HP+2
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 0 / +2 / +1 AC+1 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=0;dp=+2;hp=+1 | while_equipped | low | AC 표기 의미 미확정
  - r2 | AC+1 | passive | ∅ | ∅ | equipped_unit | modify_coin | ap_coin=+1 | while_equipped | medium | AC 표기 의미 미확정; C/AC/DC/HC=코인 계열(사용자 확인 12-10)
  - r3 | 렐릭파워 | on_equip | 아군 필드 덱포인트 20 이하 유닛 | ∅ | equipped_unit | apply_status | status=렐릭파워 | n_turns:3 | medium | ∅
  - r4 | 중급 스 / 트렝스 상태 | on_equip | 아군 필드 덱포인트 20 이하 유닛 | ∅ | equipped_unit | apply_status | status=중급 스트렝스 | n_turns:3 | medium | 두 상태 동시 부여 문구를 개별 상태 행으로 분리
  - r5 | 상태 해제시, 아군 소각장 1레벨 유닛중 맨 위 유닛 1을 아군 필드 맨 뒤로 이동시킨다 | on_status_end | 렐릭파워 상태 해제; 아군 필드 빈공간 있음 | ∅ | ally_discard_pile | move_card | count=1;filter=레벨1 유닛;position=맨 위;destination=아군 필드 맨 뒤 | instant | high | ∅
  - r6 | AP/HP+2 | on_status_start | 중급 스트렝스 상태 유지 중 | ∅ | self | modify_stats | ap=+2;hp=+2 | n_turns:3 | high | ∅

### X02653 | 광휘의눈물 | 아이템 | 카드 1장
- 효과문: +1 / +1 / +2 / ※ 아이템빌드업(렐릭파워부여) / 아군 필드 덱포인트 20 이하 유닛 / 에게 장착시, 렐릭파워와 중급 스 / 트렝스 상태를 3턴간 부여한다.
- 능력_규칙설명: ◈ 아이템빌드업 : 덱포인트 20 이하인 유닛이 장착시, 렐릭파워 상태와 중급 스트렝스 상태를 3턴간 부여한다. / ★ 렐릭파워 상태 : 상태 해제시, 아군 소각장 1레벨 유닛중 맨 위 유닛 1을 아군 필드 맨 뒤로 이동시킨다.(아군 필드에 빈공간이 없으면 이동 안함). / ★ 중급 스트렝스 상태 : AP/HP+2
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +1 / +1 / +2 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+1;dp=+1;hp=+2 | while_equipped | high | ∅
  - r2 | 렐릭파워 | on_equip | 아군 필드 덱포인트 20 이하 유닛 | ∅ | equipped_unit | apply_status | status=렐릭파워 | n_turns:3 | medium | ∅
  - r3 | 중급 스 / 트렝스 상태 | on_equip | 아군 필드 덱포인트 20 이하 유닛 | ∅ | equipped_unit | apply_status | status=중급 스트렝스 | n_turns:3 | medium | 두 상태 동시 부여 문구를 개별 상태 행으로 분리
  - r4 | 상태 해제시, 아군 소각장 1레벨 유닛중 맨 위 유닛 1을 아군 필드 맨 뒤로 이동시킨다 | on_status_end | 렐릭파워 상태 해제; 아군 필드 빈공간 있음 | ∅ | ally_discard_pile | move_card | count=1;filter=레벨1 유닛;position=맨 위;destination=아군 필드 맨 뒤 | instant | high | ∅
  - r5 | AP/HP+2 | on_status_start | 중급 스트렝스 상태 유지 중 | ∅ | self | modify_stats | ap=+2;hp=+2 | n_turns:3 | high | ∅

### X02654 | 이웨브베개 | 아이템 | 카드 1장
- 효과문: 0 / +1 / +1 / 베개의화신
- 능력_규칙설명: ★ 베개의화신 : 자신 파괴시 아군 필드 맨뒤에 1레벨 NCS소울이고 스텟이 감소한 발락사스 1을 행동불능으로 소환.▶ 발락사스 : 연속공격 4-C2 / 0 / 3-C1.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 0 / +1 / +1 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=0;dp=+1;hp=+1 | while_equipped | high | ∅
  - r2 | 베개의화신 : 자신 파괴시 아군 필드 맨뒤에 1레벨 NCS소울이고 스텟이 감소한 발락사스 1을 행동불능으로 소환 | on_destroy | ∅ | ∅ | own_player | create_card | card=발락사스;level=1;cost=NCS소울;stats=감소;status=행동불능;destination=아군 필드 맨 뒤 | instant | medium | 감소된 능력치의 정확한 수치는 원문에 없음

### X02655 | 심마의관 | 아이템 | 카드 1장
- 효과문: +3 / 0 / +1 HC-1
- 능력_규칙설명: ▶ 해당 카드는 1차강화능력을 가지고 있습니다. / ★ 1차 강화능력 : 핸드에서 소각장으로 버릴 경우 사용가능한 무소울 1을 생성. / ☆ 상성카드 : 심마의주인. / ☆ 상성효과 : AP/HP+1.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +3 / 0 / +1 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+3;dp=0;hp=+1 | while_equipped | low | HC 표기 의미 미확정
  - r2 | HC-1 | passive | ∅ | ∅ | equipped_unit | modify_coin | hp_coin=-1 | while_equipped | medium | HC 표기 의미 미확정; C/AC/DC/HC=코인 계열(사용자 확인 12-10)
  - r3 | 핸드에서 소각장으로 버릴 경우 사용가능한 무소울 1을 생성 | on_discard | 핸드에서 소각장으로 버릴 때 | ∅ | own_player | generate_soul | type=무소울;count=1 | instant | high | ∅
  - r4 | AP/HP+1 | passive | 상성카드 심마의주인 | ∅ | equipped_unit | modify_stats | ap=+1;hp=+1 | while_equipped | low | 상성 카드가 있을 때의 효과로 기록; 발동 시점과 실제 적용 대상은 원문에서 특정되지 않음

### X02656 | 볼케닉코어 | 아이템 | 카드 1장
- 효과문: +1 / 0 / +2 DC-1
- 능력_규칙설명: ▶ 해당 카드는 1차강화능력을 가지고 있습니다. / ★ 1차 강화능력 : 핸드에서 소각장으로 버릴 경우 사용가능한 무소울 1을 생성. / ☆ 상성카드 : 코어버닝골렘. / ☆ 상성효과 : AP/HP+1.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +1 / 0 / +2 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+1;dp=0;hp=+2 | while_equipped | low | DC 표기 의미 미확정
  - r2 | DC-1 | passive | ∅ | ∅ | equipped_unit | modify_coin | dp_coin=-1 | while_equipped | medium | DC 표기 의미 미확정; C/AC/DC/HC=코인 계열(사용자 확인 12-10)
  - r3 | 핸드에서 소각장으로 버릴 경우 사용가능한 무소울 1을 생성 | on_discard | 핸드에서 소각장으로 버릴 때 | ∅ | own_player | generate_soul | type=무소울;count=1 | instant | high | ∅
  - r4 | AP/HP+1 | passive | 상성카드 코어버닝골렘 | ∅ | equipped_unit | modify_stats | ap=+1;hp=+1 | while_equipped | low | 상성 카드가 있을 때의 효과로 기록; 발동 시점과 실제 적용 대상은 원문에서 특정되지 않음

### X02657 | 얼음꽃 | 아이템 | 카드 1장
- 효과문: +2 / ▲2 / 0
- 능력_규칙설명: ▶ 해당 카드는 1차강화능력을 가지고 있습니다. / ★ 1차 강화능력 : 핸드에서 소각장으로 버릴 경우 사용가능한 무소울 1을 생성. / ☆ 상성카드 : 아이스매지션. / ☆ 상성효과 : AP/HP+1.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +2 / ▲2 / 0 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+2;dp=▲2;hp=0 | while_equipped | medium | DP 상향 기호
  - r2 | 핸드에서 소각장으로 버릴 경우 사용가능한 무소울 1을 생성 | on_discard | 핸드에서 소각장으로 버릴 때 | ∅ | own_player | generate_soul | type=무소울;count=1 | instant | high | ∅
  - r3 | AP/HP+1 | passive | 상성카드 아이스매지션 | ∅ | equipped_unit | modify_stats | ap=+1;hp=+1 | while_equipped | low | 상성 카드가 있을 때의 효과로 기록; 발동 시점과 실제 적용 대상은 원문에서 특정되지 않음

### X02658 | 신록의악기 | 아이템 | 카드 1장
- 효과문: +2 / +1 / +1
- 능력_규칙설명: ▶ 해당 카드는 1차강화능력을 가지고 있습니다. / ★ 1차 강화능력 : 핸드에서 소각장으로 버릴 경우 사용가능한 무소울 1을 생성. / ☆ 상성카드 : 이에디오. / ☆ 상성효과 : AP/HP+1.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +2 / +1 / +1 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+2;dp=+1;hp=+1 | while_equipped | high | ∅
  - r2 | 핸드에서 소각장으로 버릴 경우 사용가능한 무소울 1을 생성 | on_discard | 핸드에서 소각장으로 버릴 때 | ∅ | own_player | generate_soul | type=무소울;count=1 | instant | high | ∅
  - r3 | AP/HP+1 | passive | 상성카드 이에디오 | ∅ | equipped_unit | modify_stats | ap=+1;hp=+1 | while_equipped | low | 상성 카드가 있을 때의 효과로 기록; 발동 시점과 실제 적용 대상은 원문에서 특정되지 않음

### X02659 | 플레이트아머 | 아이템 | 카드 1장
- 효과문: +1 / =1 / +2
- 능력_규칙설명: ▶ 해당 카드는 1차강화능력을 가지고 있습니다. / ★ 1차 강화능력 : 핸드에서 소각장으로 버릴 경우 사용가능한 무소울 1을 생성. / ☆ 상성카드 : 풀아머커맨더. / ☆ 상성효과 : AP/HP+1.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +1 / =1 / +2 | passive | ∅ | ∅ | equipped_unit | set_stats | dp=1 | while_equipped | medium | DP 고정값 1
  - r2 | +1 / =1 / +2 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+1;hp=+2 | while_equipped | medium | DP 고정값 1
  - r3 | 핸드에서 소각장으로 버릴 경우 사용가능한 무소울 1을 생성 | on_discard | 핸드에서 소각장으로 버릴 때 | ∅ | own_player | generate_soul | type=무소울;count=1 | instant | high | ∅
  - r4 | AP/HP+1 | passive | 상성카드 풀아머커맨더 | ∅ | equipped_unit | modify_stats | ap=+1;hp=+1 | while_equipped | low | 상성 카드가 있을 때의 효과로 기록; 발동 시점과 실제 적용 대상은 원문에서 특정되지 않음

### X02660 | 괴수봉인석 | 아이템 | 카드 1장
- 효과문: +2 / 0 / 0 C+1
- 능력_규칙설명: ▶ 해당 카드는 1차강화능력을 가지고 있습니다. / ★ 1차 강화능력 : 핸드에서 소각장으로 버릴 경우 사용가능한 무소울 1을 생성. / ☆ 상성카드 : 대지의사생아. / ☆ 상성효과 : AP/HP+1.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +2 / 0 / 0 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+2;dp=0;hp=0 | while_equipped | high | ∅
  - r2 | C+1 | passive | ∅ | ∅ | equipped_unit | modify_coin | coin=+1 | while_equipped | medium | C 약어 의미 미확정; C/AC/DC/HC=코인 계열(사용자 확인 12-10)
  - r3 | 핸드에서 소각장으로 버릴 경우 사용가능한 무소울 1을 생성 | on_discard | 핸드에서 소각장으로 버릴 때 | ∅ | own_player | generate_soul | type=무소울;count=1 | instant | high | 1차 강화능력
  - r4 | AP/HP+1 | passive | 상성카드 대지의사생아 | ∅ | equipped_unit | modify_stats | ap=+1;hp=+1 | while_equipped | low | 상성 발동 시점 미기재

### X02661 | 세인트룬 | 아이템 | 카드 1장
- 효과문: 0 / +1 / +2
- 능력_규칙설명: ▶ 해당 카드는 1차강화능력을 가지고 있습니다. / ★ 1차 강화능력 : 핸드에서 소각장으로 버릴 경우 사용가능한 무소울 1을 생성. / ☆ 상성카드 : 성지개척자. / ☆ 상성효과 : AP/HP+1.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 0 / +1 / +2 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=0;dp=+1;hp=+2 | while_equipped | high | ∅
  - r2 | 핸드에서 소각장으로 버릴 경우 사용가능한 무소울 1을 생성 | on_discard | 핸드에서 소각장으로 버릴 때 | ∅ | own_player | generate_soul | type=무소울;count=1 | instant | high | 1차 강화능력
  - r3 | AP/HP+1 | passive | 상성카드 성지개척자 | ∅ | equipped_unit | modify_stats | ap=+1;hp=+1 | while_equipped | low | 상성 발동 시점 미기재

### X02662 | 균형의천칭 | 아이템 | 카드 1장
- 효과문: +1 / +2 / +1 / ※아이템빌드업(균형의마력) / 아군 필드 유닛에게 아이템 장착 / 시, 아군 필드 빈공간에 "칠색조 / 의수호" 마법1을 소환한다.
- 능력_규칙설명: 마일리지상점이동 / [칠색조의가호] : ○○, 적 필드 50 덱포인트 이상인 마법 1을 파괴한다.(◇ 소환되는 [칠색조의가호]카드는 디스인첸트 카드입니다.) / ▶ 디스인첸트 카드 : 디스인첸트 카드가 필드에 존재 시, 인첸트 발동 페이즈에 해당 디스인첸트 카드 수만큼 아군적군 필드 각각의 첫번째 인첸트부터 순서대로 인첸트 카드가 파괴됩니다.ex) 디스인첸트 카드 1장당, 아군 필드 1장, 적군 필드 1장의 인첸트 파괴.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +1 / +2 / +1 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+1;dp=+2;hp=+1 | while_equipped | high | ∅
  - r2 | 아군 필드 유닛에게 아이템 장착시, 아군 필드 빈공간에 "칠색조의수호" 마법1을 소환한다 | on_equip | 아군 필드 유닛에게 아이템 장착시 | ∅ | ally_empty_slot | create_card | card=칠색조의수호;count=1;destination=아군 필드 빈공간 | instant | high | ∅
  - r3 | 적 필드 50 덱포인트 이상인 마법 1을 파괴한다 | on_summon | 소환된 칠색조의가호 마법 발동 | ∅ | other | destroy | 적 필드 덱포인트 50 이상 마법 1 | instant | medium | 소환 효과 설명의 칠색조의가호와 효과문 칠색조의수호 명칭 불일치
  - r4 | 디스인첸트 카드가 필드에 존재 시, 인첸트 발동 페이즈에 해당 디스인첸트 카드 수만큼 아군적군 필드 각각의 첫번째 인첸트부터 순서대로 인첸트 카드가 파괴됩니다 | passive | 디스인첸트 카드가 필드에 존재 | ∅ | other | destroy | 양 진영 각각 앞쪽 인첸트부터 해당 수만큼 | while_on_field | medium | 소환된 디스인첸트 카드 공통 규칙
