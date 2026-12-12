# REVIEW_014 — 효과 35개 재검수 (X02242 ~ X02733, 종류: 아이템)

이 작업은 **이미 만들어진 효과 표를 원문과 다시 대조해 틀린 곳을 찾는 일**이다. 새로 분류하는 일이 아니다. 이전 맥락은 없다고 생각하고 아래 순서를 **번호대로** 따른다.

## 순서
1. **`data/effects/review/REVIEW_RULES.md`를 끝까지 읽는다.** 판정 기준·오류 유형·출력 형식이 거기 있다. (읽지 않고 시작하면 결과를 쓸 수 없다.)
2. **`data/effects/orders/LITE_RULES.md`를 끝까지 읽는다.** 허용 값(trigger/target/operation/duration)과 확정 규칙이 거기 있다.
3. 이 파일 아래의 ID 블록을 **위에서부터 하나씩** 읽는다. 블록마다 REVIEW_RULES 3장의 순서(원문 조각 나누기 → 조각마다 대응 줄 찾기 → 줄 점검 → 판정)를 **실제로 수행**한다. 코드·키워드 검색으로 자동 판정하지 않는다.
4. ID마다 판정 한 줄을 `data/effects/review/results/REVIEW_014_verdict.csv`에 쓴다 (OK / FIX / ASK).
5. FIX인 ID는 **그 ID의 줄 전체를 고친 버전**으로 `data/effects/review/results/REVIEW_014_fixrows.csv`에 쓴다 (12열 표준 형식, REVIEW_RULES 6장).
6. 제출 전에 REVIEW_RULES 8장의 자체 점검을 한다.
7. `data/effects/PROGRESS.md` 맨 아래에 한 줄 추가하고, 작업 브랜치 `chatgpt-workspace`에만 저장한다(`main`은 읽기 전용). 그다음 **멈추고** 보고한다. 다음 주문서는 사용자가 지시할 때만 시작한다.

- 결과 파일 1: `data/effects/review/results/REVIEW_014_verdict.csv`
- 결과 파일 2: `data/effects/review/results/REVIEW_014_fixrows.csv` (FIX가 하나도 없으면 헤더만 있는 파일)
- 보고 형식(한 줄): `REVIEW_014 완료. ID 35/35, OK a / FIX b / ASK c, 불확실: X0….`
- 이 파일에 있는 ID만 다룬다. 다른 ID·다른 파일의 내용을 가져와 섞지 않는다.

## 줄 표기법
현재 줄은 `r번호 | source_span | trigger | condition | cost | target | operation | value | duration | confidence | note` 순서다. `∅`는 빈칸이다. 원문의 `/`는 카드 위 줄바꿈 자리이므로 문장을 이어서 읽는다.

---

### X02242 | 옥빛한복 | 아이템 | 카드 1장
- 효과문: +1 / =1 / +1 +5%
- 능력_규칙설명: 2009년 겨울 대박부스터 이벤트에서 획득 가능합니다. / 대박부스터에서 뽑거나 젬마켓을 통해 구매할 수 있습니다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | =1 | passive | ∅ | ∅ | equipped_unit | set_stats | dp=1 | while_equipped | high | ∅
  - r2 | +1 / =1 / +1 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+1;hp=+1 | while_equipped | high | Claude 분리(12-10)
  - r3 | +5% | passive | ∅ | ∅ | own_player | modify_coin | coin_rate=+5% | while_equipped | high | ∅

### X02243 | 밀리터리룩 | 아이템 | 카드 1장
- 효과문: -1 / =0 / +3 +10%
- 능력_규칙설명: 2009년 겨울 대박부스터 이벤트에서 획득 가능합니다. / 대박부스터에서 뽑거나 젬마켓을 통해 구매할 수 있습니다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | =0 | passive | ∅ | ∅ | equipped_unit | set_stats | dp=0 | while_equipped | high | ∅
  - r2 | -1 / =0 / +3 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=-1;hp=+3 | while_equipped | high | Claude 분리(12-10)
  - r3 | +10% | passive | ∅ | ∅ | own_player | modify_coin | coin_rate=+10% | while_equipped | high | ∅

### X02244 | 힙합의상 | 아이템 | 카드 1장
- 효과문: -1 / +1 / +1 +15%
- 능력_규칙설명: 2009년 겨울 대박부스터 이벤트에서 획득 가능합니다. / 대박부스터에서 뽑거나 젬마켓을 통해 구매할 수 있습니다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | -1 / +1 / +1 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=-1;dp=+1;hp=+1 | while_equipped | high | ∅
  - r2 | +15% | passive | ∅ | ∅ | own_player | modify_coin | coin_rate=+15% | while_equipped | high | ∅

### X02245 | 그레이자켓 | 아이템 | 카드 1장
- 효과문: +1 / =2 / 0 +5%
- 능력_규칙설명: 2009년 겨울 대박부스터 이벤트에서 획득 가능합니다. / 대박부스터에서 뽑거나 젬마켓을 통해 구매할 수 있습니다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | =2 | passive | ∅ | ∅ | equipped_unit | set_stats | dp=2 | while_equipped | high | ∅
  - r2 | +1 / =2 / 0 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+1;hp=0 | while_equipped | high | Claude 분리(12-10)
  - r3 | +5% | passive | ∅ | ∅ | own_player | modify_coin | coin_rate=+5% | while_equipped | high | ∅

### X02246 | 순백의드레스 | 아이템 | 카드 1장
- 효과문: 0 / =0 / +2 +20%
- 능력_규칙설명: 2009년 겨울 대박부스터 이벤트에서 획득 가능합니다. / 대박부스터에서 뽑거나 젬마켓을 통해 구매할 수 있습니다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | =0 | passive | ∅ | ∅ | equipped_unit | set_stats | dp=0 | while_equipped | high | ∅
  - r2 | 0 / =0 / +2 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=0;hp=+2 | while_equipped | high | Claude 분리(12-10)
  - r3 | +20% | passive | ∅ | ∅ | own_player | modify_coin | coin_rate=+20% | while_equipped | high | ∅

### X02269 | 용의인장 | 아이템 | 카드 1장
- 효과문: +1 / 0 / +1
- 능력_규칙설명: ▶ 게임내 MAP에 있는 NPC 크레인이나 만다린덕의 용의인장 관련 퀘스트를 완료하면 받을 수 있습니다(11레벨 이상 유저만 해당).
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +1 / 0 / +1 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+1;dp=0;hp=+1 | while_equipped | high | ∅

### X02272 | 얼음숫돌 | 아이템 | 카드 1장
- 효과문: +3 / ▼3 / 0
- 능력_규칙설명: - 아이템 빌드업으로 추가된 LP 추가 기능은 2010년 11월 10일 리콜로 삭제되었음을 안내해 드립니다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +3 / ▼3 / 0 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+3;dp=▼3;hp=0 | while_equipped | high | ∅

### X02301 | 트랩킷트 | 아이템 | 카드 1장
- 효과문: +6 / 0 / 0
- 능력_규칙설명: - 아이템 빌드업으로 추가된 LP 추가 기능은 2010년 11월 10일 리콜로 삭제되었음을 안내해 드립니다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +6 / 0 / 0 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+6;dp=0;hp=0 | while_equipped | high | ∅

### X02528 | 힘의반지 | 아이템 | 카드 1장
- 효과문: +1 / 0 / +4 / ※ 아이템 빌드업(하급스트렝스) / 장착시 장착한 유닛이 무속성이면 / 하급 스트렝스 상태 무한턴 부여.
- 능력_규칙설명: 마일리지상점이동 / ▶ 해당 카드는 FM Quiz 이벤트에서 획득 하실 수 있습니다. / ★ 하급 스트랭스 상태 : AP +1, HP +1
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +1 / 0 / +4 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+1;dp=0;hp=+4 | while_equipped | high | ∅
  - r2 | 하급 스트렝스 상태 무한턴 부여 | on_equip | 장착 유닛 속성=무 | ∅ | equipped_unit | apply_status | status=하급스트렝스상태 | persistent | high | 아이템빌드업; 기간정리1210:R0
  - r3 | AP +1, HP +1 | passive | 하급스트렝스상태 보유 | ∅ | self | modify_stats | ap=+1;hp=+1 | persistent | high | 하급 스트렝스 상태 효과; 기간정리1210:R0

### X02550 | 전장의증표 | 아이템 | 카드 1장
- 효과문: 0 / 0 / +1 / ※ 아이템빌드업(중급에카마엘) / 장착시, 장착된 유닛의 종족/소속 / 을 에카마엘로 변경한 후 중급 에 / 카마엘 상태를 무한턴 부여한다.
- 능력_규칙설명: 마일리지상점이동 / ◈ illustrated by Bung / ▶ 해당 카드는 차원미궁 이벤트의 50층 미궁 보스처치보상으로 획득하실 수 있습니다. / ★ 중급에카마엘 상태 : 아군 백필드의 에카마엘 지형수가 홀수일 경우 AP+3, HP+1, 짝수일 경우 AP+1, HP+3.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 0 / 0 / +1 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=0;dp=0;hp=+1 | while_equipped | high | ∅
  - r2 | 종족 | on_equip | ∅ | ∅ | equipped_unit | change_race | race=에카마엘 | persistent | high | 중급 에카마엘 빌드업; 기간정리1210:R0
  - r3 | 소속을 에카마엘로 변경한 후 | on_equip | ∅ | ∅ | equipped_unit | change_affiliation | affiliation=에카마엘 | persistent | high | 중급 에카마엘 빌드업; 기간정리1210:R0
  - r4 | 중급 에카마엘 상태를 무한턴 부여한다 | on_equip | ∅ | ∅ | equipped_unit | apply_status | status=중급에카마엘 | persistent | high | 아이템빌드업; 기간정리1210:R0
  - r5 | 아군 백필드의 에카마엘 지형수가 홀수일 경우 AP+3, HP+1, 짝수일 경우 AP+1, HP+3 | passive | 중급에카마엘 상태 보유 | ∅ | equipped_unit | modify_stats | if(에카마엘 지형 수 홀수):ap=+3;hp=+1¦if(짝수):ap=+1;hp=+3 | persistent | high | 중급에카마엘 상태 효과; 기간정리1210:R0

### X02551 | 강화석 | 아이템 | 카드 1장
- 효과문: +2 / ▼1 / =6
- 능력_규칙설명: 마일리지상점이동 / ③ 부스터팡팡에서 낮은 확률로 획득 가능 / ◈ illustrated by Bung / ▶ 해당 카드는 차원미궁 이벤트의 차원부스터 혹은 미궁보스 처치보상으로 획득하실 수 있습니다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | =6 | passive | ∅ | ∅ | equipped_unit | set_stats | hp=6 | while_equipped | high | ∅
  - r2 | +2 / ▼1 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+2;dp=▼1 | while_equipped | high | Claude 분리(12-10)

### X02597 | 황동조각상 | 아이템 | 카드 1장
- 효과문: 0 / 0 / +1
- 능력_규칙설명: ▶ 수집랭킹 등록시 구매 가능 ◆ 수집랭킹 도움말 / 수집랭커 유니크는 수집랭커 1레벨 이상의 유저분만 구매가 가능합니다. 수집랭커에 대해서는 통합검색에서 "수집 랭킹 시스템"으로 검색해 보세요.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 0 / 0 / +1 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=0;dp=0;hp=+1 | while_equipped | high | ∅
  - r2 | 수집랭킹 등록시 구매 가능 | passive | ∅ | ∅ | self | none | ∅ | instant | high | 획득 조건 안내; 기간정리1210:R4b

### X02598 | 은조각상 | 아이템 | 카드 1장
- 효과문: 0 / 0 / +1
- 능력_규칙설명: ▶ 수집랭킹 2레벨 이상 구매 가능 ◆ 수집랭킹 도움말 / 수집랭커 유니크는 수집랭커 2레벨 이상의 유저분만 구매가 가능합니다. 수집랭커에 대해서는 통합검색에서 "수집 랭킹 시스템"으로 검색해 보세요.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 0 / 0 / +1 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=0;dp=0;hp=+1 | while_equipped | high | ∅
  - r2 | 수집랭킹 2레벨 이상 구매 가능 | passive | ∅ | ∅ | self | none | ∅ | instant | high | 획득 조건 안내; 기간정리1210:R4b

### X02609 | 환상기제작 | 아이템 | 카드 1장
- 효과문: 0 / 0 / +2 / 환상제어기술
- 능력_규칙설명: ★ 환상제어 : AP 1 이상으로 공격시, 적 유닛이 상태보유 유닛이면 AP/DP=0 HP=1.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 0 / 0 / +2 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=0;dp=0;hp=+2 | while_equipped | high | ∅
  - r2 | 환상제어기술 | passive | ∅ | ∅ | equipped_unit | grant_skill | skill=환상제어 | while_equipped | high | ∅
  - r3 | 환상제어 : AP 1 이상으로 공격시, 적 유닛이 상태보유 유닛이면 AP/DP=0 HP=1 | on_attack | AP ≥ 1; 적 유닛이 상태보유 유닛 | ∅ | opponent | set_stats | ap=0;dp=0;hp=1 | n_turns:1 | high | ∅

### X02610 | 기억장치 | 아이템 | 카드 1장
- 효과문: 0 / 0 / +2 / 치료능력
- 능력_규칙설명: ★ 치료능력 : AP 1 이상으로 공격시 다른 아군 전체의 능력치가 원래대로 회복.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 0 / 0 / +2 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=0;dp=0;hp=+2 | while_equipped | high | ∅
  - r2 | 치료능력 | passive | ∅ | ∅ | equipped_unit | grant_skill | skill=치료능력 | while_equipped | high | ∅
  - r3 | 치료능력 : AP 1 이상으로 공격시 다른 아군 전체의 능력치가 원래대로 회복 | on_attack | AP ≥ 1 | ∅ | all_allies | reset_stats | ∅ | instant | high | 효과 주체를 제외한 다른 아군 전체

### X02611 | 정령의잔 | 아이템 | 카드 1장
- 효과문: 0 / 0 / +2 / 솔생성
- 능력_규칙설명: ★ 솔생성 : AP 1 이상으로 공격시 자신의 속성 소울 1개를 다음턴에 추가한다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 0 / 0 / +2 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=0;dp=0;hp=+2 | while_equipped | high | ∅
  - r2 | 솔생성 | passive | ∅ | ∅ | equipped_unit | grant_skill | skill=솔생성 | while_equipped | high | ∅
  - r3 | 솔생성 : AP 1 이상으로 공격시 자신의 속성 소울 1개를 다음턴에 추가한다 | on_attack | AP ≥ 1 | ∅ | own_player | generate_soul | type=자신 속성 유소울;count=1;when=다음 턴 | instant | high | ∅

### X02686 | 크루얼펜던트 | 아이템 | 카드 1장
- 효과문: +2 / 0 / +2
- 능력_규칙설명: ▶ 해당 아이템은 1차 강화능력을 보유하고 있습니다. / ★ 1차 강화능력 : 핸드에서 소각장으로 버릴 경우 사용가능한 무소울 1을 생성합니다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +2 / 0 / +2 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+2;dp=0;hp=+2 | while_equipped | high | ∅
  - r2 | 핸드에서 소각장으로 버릴 경우 사용가능한 무소울 1을 생성합니다 | on_discard | 핸드에서 소각장으로 버릴 때 | ∅ | own_player | generate_soul | type=무소울;count=1 | instant | high | 1차 강화능력

### X02688 | 마나콜렉터 | 아이템 | 카드 1장
- 효과문: 0 / 0 / =7
- 능력_규칙설명: ▶ 해당 아이템은 1차 강화능력을 보유하고 있습니다. / ★ 1차 강화능력 : 핸드에서 소각장으로 버릴 경우 사용가능한 무소울 1을 생성합니다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 0 / 0 / =7 | passive | ∅ | ∅ | equipped_unit | set_stats | ap=0;dp=0;hp=7 | while_equipped | high | fixed stat value
  - r2 | 핸드에서 소각장으로 버릴 경우 사용가능한 무소울 1을 생성합니다 | on_discard | 핸드에서 소각장으로 버릴 때 | ∅ | own_player | generate_soul | type=무소울;count=1 | instant | high | 1차 강화능력

### X02689 | 성장의우리 | 아이템 | 카드 1장
- 효과문: 0 / =2 / +1
- 능력_규칙설명: ▶ 해당 아이템은 1차 강화능력을 보유하고 있습니다. / ★ 1차 강화능력 : 핸드에서 소각장으로 버릴 경우 사용가능한 무소울 1을 생성합니다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 0 / =2 / +1 | passive | ∅ | ∅ | equipped_unit | set_stats | ap=0;dp=2;hp=+1 | while_equipped | high | fixed stat value
  - r2 | 핸드에서 소각장으로 버릴 경우 사용가능한 무소울 1을 생성합니다 | on_discard | 핸드에서 소각장으로 버릴 때 | ∅ | own_player | generate_soul | type=무소울;count=1 | instant | high | 1차 강화능력

### X02690 | 비밀의동상 | 아이템 | 카드 1장
- 효과문: 0 / 0 / +3
- 능력_규칙설명: ▶ 해당 아이템은 1차 강화능력을 보유하고 있습니다. / ★ 1차 강화능력 : 핸드에서 소각장으로 버릴 경우 사용가능한 무소울 1을 생성합니다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 0 / 0 / +3 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=0;dp=0;hp=+3 | while_equipped | high | ∅
  - r2 | 핸드에서 소각장으로 버릴 경우 사용가능한 무소울 1을 생성합니다 | on_discard | 핸드에서 소각장으로 버릴 때 | ∅ | own_player | generate_soul | type=무소울;count=1 | instant | high | 1차 강화능력

### X02691 | 잊혀진조각상 | 아이템 | 카드 1장
- 효과문: 0 / +2 / 0
- 능력_규칙설명: ▶ 해당 아이템은 1차 강화능력을 보유하고 있습니다. / ★ 1차 강화능력 : 핸드에서 소각장으로 버릴 경우 사용가능한 무소울 1을 생성합니다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 0 / +2 / 0 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=0;dp=+2;hp=0 | while_equipped | high | ∅
  - r2 | 핸드에서 소각장으로 버릴 경우 사용가능한 무소울 1을 생성합니다 | on_discard | 핸드에서 소각장으로 버릴 때 | ∅ | own_player | generate_soul | type=무소울;count=1 | instant | high | 1차 강화능력

### X02692 | 여명의검 | 아이템 | 카드 1장
- 효과문: =6 / 0 / +1
- 능력_규칙설명: ▶ 해당 아이템은 1차 강화능력을 보유하고 있습니다. / ★ 1차 강화능력 : 핸드에서 소각장으로 버릴 경우 사용가능한 무소울 1을 생성합니다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | =6 / 0 / +1 | passive | ∅ | ∅ | equipped_unit | set_stats | ap=6;dp=0;hp=+1 | while_equipped | high | fixed stat value
  - r2 | 핸드에서 소각장으로 버릴 경우 사용가능한 무소울 1을 생성합니다 | on_discard | 핸드에서 소각장으로 버릴 때 | ∅ | own_player | generate_soul | type=무소울;count=1 | instant | high | 1차 강화능력

### X02703 | 저주받은잣대 | 아이템 | 카드 1장
- 효과문: +2 / 0 / +2 / 약화공격기술부여
- 능력_규칙설명: 약화공격 / AP 1 이상 공격시, 상대 AP/DP를 1 감소시킨다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +2 / 0 / +2 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+2;dp=0;hp=+2 | while_equipped | high | ∅
  - r2 | AP 1 이상 공격시, 상대 AP/DP를 1 감소시킨다 | on_attack | AP ≥ 1 | ∅ | opponent | modify_stats | ap=-1;dp=-1 | n_turns:1 | high | ∅

### X02705 | 대양의갑옷 | 아이템 | 카드 1장
- 효과문: 0 / 0 / +3 / 예측공격기술부여
- 능력_규칙설명: 예측공격 / AP 1 이상 공격시, 자신과 상대의 AP의 홀짝이 동일하면 상대의 AP를 0으로 변경시킨다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 0 / 0 / +3 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=0;dp=0;hp=+3 | while_equipped | high | ∅
  - r2 | 자신과 상대의 AP의 홀짝이 동일하면 상대의 AP를 0으로 변경시킨다 | on_attack | AP ≥ 1; 자신과 상대 AP 홀짝 동일 | ∅ | opponent | set_stats | ap=0 | n_turns:1 | high | ∅

### X02709 | 하이서클릿 | 아이템 | 카드 1장
- 효과문: -1 / +1 / +2 / 방어이용공격기술부여
- 능력_규칙설명: 방어이용 / AP 1 이상 공격시, 상대의 DP를 자신의 AP에 더해 HP를 직접 공격한다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | -1 / +1 / +2 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=-1;dp=+1;hp=+2 | while_equipped | high | ∅
  - r2 | 상대의 DP를 자신의 AP에 더해 | on_attack | AP ≥ 1 | ∅ | self | set_attack_power | AP+상대DP | this_attack | high | ∅
  - r3 | HP를 직접 공격한다 | on_attack | AP ≥ 1 | ∅ | opponent | ignore_dp | ∅ | this_attack | high | ∅

### X02711 | 레이지베리 | 아이템 | 카드 1장
- 효과문: +1 / 0 / +2 / 화염공격
- 능력_규칙설명: ★ 화염공격 : AP 1 이상으로 공격시 상대는 DP-1, HP-1(DP에 막힐 시 무효).
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +1 / 0 / +2 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+1;dp=0;hp=+2 | while_equipped | high | ∅
  - r2 | AP 1 이상으로 공격시 상대는 DP-1, HP-1(DP에 막힐 시 무효) | on_attack | AP ≥ 1; DP에 막히지 않음 | ∅ | opponent | modify_stats | dp=-1;hp=-1 | n_turns:1 | high | ∅

### X02714 | 기묘한조화 | 아이템 | 카드 1장
- 효과문: +1 / =1 / +2 / 기술봉쇄
- 능력_규칙설명: ★ 기술봉쇄 : AP 1 이상으로 공격시 상대의 특수기술이 일반기술로 바뀐다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +1 / =1 / +2 | passive | ∅ | ∅ | equipped_unit | set_stats | ap=+1;dp=1;hp=+2 | while_equipped | high | fixed stat value
  - r2 | AP 1 이상으로 공격시 상대의 특수기술이 일반기술로 바뀐다 | on_attack | AP ≥ 1 | ∅ | opponent | replace_skill | skill=일반기술 | n_turns:1 | high | ∅

### X02725 | 불행우산 | 아이템 | 카드 1장
- 효과문: +3 / 0 / +1 / 아이템빌드업(우산준비)
- 능력_규칙설명: ◈ 아이템빌드업(우산준비) : 장착시 아군 필드 유닛 전체 AP-1,HP+1
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +3 / 0 / +1 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+3;dp=0;hp=+1 | while_equipped | high | ∅
  - r2 | 장착시 아군 필드 유닛 전체 AP-1,HP+1 | on_equip | ∅ | ∅ | all_allies | modify_stats | ap=-1;hp=+1 | n_turns:1 | high | ∅

### X02726 | 불타는우산 | 아이템 | 카드 1장
- 효과문: +2 / -1 / +2 / 아이템빌드업(우산준비)
- 능력_규칙설명: ◈ 아이템빌드업(우산준비) : 장착시 아군 필드 유닛 전체 AP-1,HP+1
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +2 / -1 / +2 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+2;dp=-1;hp=+2 | while_equipped | high | ∅
  - r2 | 장착시 아군 필드 유닛 전체 AP-1,HP+1 | on_equip | ∅ | ∅ | all_allies | modify_stats | ap=-1;hp=+1 | n_turns:1 | high | ∅

### X02727 | 물우산 | 아이템 | 카드 1장
- 효과문: 0 / +1 / +2 / 아이템빌드업(우산준비)
- 능력_규칙설명: ◈ 아이템빌드업(우산준비) : 장착시 아군 필드 유닛 전체 AP-1,HP+1
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 0 / +1 / +2 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=0;dp=+1;hp=+2 | while_equipped | high | ∅
  - r2 | 장착시 아군 필드 유닛 전체 AP-1,HP+1 | on_equip | ∅ | ∅ | all_allies | modify_stats | ap=-1;hp=+1 | n_turns:1 | high | ∅

### X02728 | 나뭇잎우산 | 아이템 | 카드 1장
- 효과문: 0 / 0 / +3 / 아이템빌드업(우산준비)
- 능력_규칙설명: ◈ 아이템빌드업(우산준비) : 장착시 아군 필드 유닛 전체 AP-1,HP+1
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 0 / 0 / +3 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=0;dp=0;hp=+3 | while_equipped | high | ∅
  - r2 | 장착시 아군 필드 유닛 전체 AP-1,HP+1 | on_equip | ∅ | ∅ | all_allies | modify_stats | ap=-1;hp=+1 | n_turns:1 | high | ∅

### X02729 | 살아있는우산 | 아이템 | 카드 1장
- 효과문: +3 / =1 / 0 / 아이템빌드업(우산준비)
- 능력_규칙설명: ◈ 아이템빌드업(우산준비) : 장착시 아군 필드 유닛 전체 AP-1,HP+1
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +3 / =1 / 0 | passive | ∅ | ∅ | equipped_unit | set_stats | ap=+3;dp=1;hp=0 | while_equipped | high | fixed stat value
  - r2 | 장착시 아군 필드 유닛 전체 AP-1,HP+1 | on_equip | ∅ | ∅ | all_allies | modify_stats | ap=-1;hp=+1 | n_turns:1 | high | ∅

### X02730 | 태양막이 | 아이템 | 카드 1장
- 효과문: 0 / =2 / +1 / 아이템빌드업(우산준비)
- 능력_규칙설명: ◈ 아이템빌드업(우산준비) : 장착시 아군 필드 유닛 전체 AP-1,HP+1
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 0 / =2 / +1 | passive | ∅ | ∅ | equipped_unit | set_stats | ap=0;dp=2;hp=+1 | while_equipped | high | fixed stat value
  - r2 | 장착시 아군 필드 유닛 전체 AP-1,HP+1 | on_equip | ∅ | ∅ | all_allies | modify_stats | ap=-1;hp=+1 | n_turns:1 | high | ∅

### X02731 | 고급양산 | 아이템 | 카드 1장
- 효과문: +1 / +1 / +1 / 아이템빌드업(우산준비)
- 능력_규칙설명: ◈ 아이템빌드업(우산준비) : 장착시 아군 필드 유닛 전체 AP-1,HP+1
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +1 / +1 / +1 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+1;dp=+1;hp=+1 | while_equipped | high | ∅
  - r2 | 장착시 아군 필드 유닛 전체 AP-1,HP+1 | on_equip | ∅ | ∅ | all_allies | modify_stats | ap=-1;hp=+1 | n_turns:1 | high | ∅

### X02733 | 잭오랜턴 | 아이템 | 카드 1장
- 효과문: +2 / 0 / +2 / 아이템빌드업(트릭올트릿) / 장착시 장착 유닛의 유지비 1을 / 영구히 삭제한다.
- 능력_규칙설명: ◈ 아이템빌드업(트릭올트릿) : 장착시 자신의 유지비1을 영구히 삭제한다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +2 / 0 / +2 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+2;dp=0;hp=+2 | while_equipped | high | ∅
  - r2 | 장착시 장착 유닛의 유지비 1을영구히 삭제한다 | on_equip | ∅ | ∅ | equipped_unit | modify_upkeep | upkeep=-1 | permanent | high | ∅
