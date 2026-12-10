# REVIEW_001 — 효과 35개 재검수 (X00104 ~ X08620, 종류: 마법/아이템/유닛/인첸트/지형)

이 작업은 **이미 만들어진 효과 표를 원문과 다시 대조해 틀린 곳을 찾는 일**이다. 새로 분류하는 일이 아니다. 이전 맥락은 없다고 생각하고 아래 순서를 **번호대로** 따른다.

## 순서
1. **`data/effects/review/REVIEW_RULES.md`를 끝까지 읽는다.** 판정 기준·오류 유형·출력 형식이 거기 있다. (읽지 않고 시작하면 결과를 쓸 수 없다.)
2. **`data/effects/orders/LITE_RULES.md`를 끝까지 읽는다.** 허용 값(trigger/target/operation/duration)과 확정 규칙이 거기 있다.
3. 이 파일 아래의 ID 블록을 **위에서부터 하나씩** 읽는다. 블록마다 REVIEW_RULES 3장의 순서(원문 조각 나누기 → 조각마다 대응 줄 찾기 → 줄 점검 → 판정)를 **실제로 수행**한다. 코드·키워드 검색으로 자동 판정하지 않는다.
4. ID마다 판정 한 줄을 `data/effects/review/results/REVIEW_001_verdict.csv`에 쓴다 (OK / FIX / ASK).
5. FIX인 ID는 **그 ID의 줄 전체를 고친 버전**으로 `data/effects/review/results/REVIEW_001_fixrows.csv`에 쓴다 (12열 표준 형식, REVIEW_RULES 6장).
6. 제출 전에 REVIEW_RULES 8장의 자체 점검을 한다.
7. `data/effects/PROGRESS.md` 맨 아래에 한 줄 추가하고, 작업 브랜치 `chatgpt-workspace`에만 저장한다(`main`은 읽기 전용). 그다음 **멈추고** 보고한다. 다음 주문서는 사용자가 지시할 때만 시작한다.

- 결과 파일 1: `data/effects/review/results/REVIEW_001_verdict.csv`
- 결과 파일 2: `data/effects/review/results/REVIEW_001_fixrows.csv` (FIX가 하나도 없으면 헤더만 있는 파일)
- 보고 형식(한 줄): `REVIEW_001 완료. ID 35/35, OK a / FIX b / ASK c, 불확실: X0….`
- 이 파일에 있는 ID만 다룬다. 다른 ID·다른 파일의 내용을 가져와 섞지 않는다.

## 줄 표기법
현재 줄은 `r번호 | source_span | trigger | condition | cost | target | operation | value | duration | confidence | note` 순서다. `∅`는 빈칸이다. 원문의 `/`는 카드 위 줄바꿈 자리이므로 문장을 이어서 읽는다.

---

### X00104 | 일곱번째균열 | 지형 | 카드 7장
- 효과문: ∅
- 능력_규칙설명: ▶ 1LP을 소모하여 백필드에 소환할 수 있고, 1속성소울(1유소울+1무소울)을 얻을 수 있는 특수지형입니다. / ▶ 에카마엘과 관련하여 특별한 효과를 발휘합니다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 1LP을 소모하여 백필드에 소환할 수 있고 | on_summon | ∅ | 1LP | ally_backfield_terrain | summon_rule | 백필드 소환 | instant | high | 소환 비용 및 위치
  - r2 | 1속성소울(1유소울+1무소울)을 얻을 수 있는 특수지형입니다. | on_summon | ∅ | ∅ | own_player | generate_soul | 속성소울 1 (유소울 1+무소울 1) | instant | high | ∅
  - r3 | 에카마엘과 관련하여 특별한 효과를 발휘합니다. | other | ∅ | ∅ | game | none | ∅ | instant | high | 관련 효과 상세 미기재

### X00841 | 황폐의숲 | 인첸트 | 카드 1장
- 효과문: 아군 2번 슬롯에 게르 인첸트가 있고 슬롯 유닛이 대지 속성이면 아군 필드 유닛 1,2에게 코인증여 상태와 중급강화상태 2턴간 부여
- 능력_규칙설명: ★ 중급강화 상태 : AP/HP+2 DP+1. / ★ 코인증여 상태 : 유닛의 코인 수가 2개 증가된다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 아군 필드 유닛 1,2에게 코인증여 상태와 중급강화상태 2턴간 부여 | on_enchant | 아군 2번 슬롯에 게르; 슬롯 유닛 대지 | ∅ | ally_field_unit_1 | apply_status | status=코인증여,중급강화 | n_turns:2 | high | 인첸트1210(Opus)
  - r2 | 아군 필드 유닛 1,2에게 코인증여 상태와 중급강화상태 2턴간 부여 | on_enchant | ∅ | ∅ | ally_field_unit_2 | apply_status | status=코인증여,중급강화 | n_turns:2 | high | 인첸트1210(Opus)

### X02682 | 고대숲의연꽃 | 아이템 | 카드 1장
- 효과문: +1 / 0 / =8 / ※아군 핸드에서 소각장으로 버 / 릴때, 아군 필드 유닛 전체 HP+1
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +1 / 0 / =8 | passive | ∅ | ∅ | equipped_unit | set_stats | ap=+1;dp=0;hp=8 | while_equipped | high | fixed stat value
  - r2 | 아군 필드 유닛 전체 HP+1 | on_discard | 아군 핸드에서 소각장으로 버릴 때 | ∅ | all_allies | modify_stats | hp=+1 | instant | high | ∅

### X02760 | 농장 | 지형 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: ▶ 1LP를 소모하여 백필드에 소환할 수 있고, 1무소울+2유소울(숲1+금속1)을 얻을 수 있는 듀얼지형입니다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 1LP를 소모하여 백필드에 소환할 수 있고 | activated | 백필드에 소환시 | 1LP | ally_backfield_terrain | summon_rule | destination=백필드 | instant | high | ∅
  - r2 | 1무소울+2유소울(숲1+금속1)을 얻을 수 있는 듀얼지형입니다 | passive | ∅ | ∅ | own_player | generate_soul | 무소울1;숲유소울1;금속유소울1 | while_on_field | high | ∅

### X02761 | 죽음의요새 | 지형 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: ▶ 1LP를 소모하여 백필드에 소환할 수 있고, 1무소울+2유소울(암흑1+금속1)을 얻을 수 있는 듀얼지형입니다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 1LP를 소모하여 백필드에 소환할 수 있고 | activated | 백필드에 소환시 | 1LP | ally_backfield_terrain | summon_rule | destination=백필드 | instant | high | ∅
  - r2 | 1무소울+2유소울(암흑1+금속1)을 얻을 수 있는 듀얼지형입니다 | passive | ∅ | ∅ | own_player | generate_soul | 무소울1;암흑유소울1;금속유소울1 | while_on_field | high | ∅

### X02762 | 용암지대 | 지형 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: ▶ 1LP를 소모하여 백필드에 소환할 수 있고, 1무소울+2유소울(불1+대지1)을 얻을 수 있는 듀얼지형입니다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 1LP를 소모하여 백필드에 소환할 수 있고 | activated | 백필드에 소환시 | 1LP | ally_backfield_terrain | summon_rule | destination=백필드 | instant | high | ∅
  - r2 | 1무소울+2유소울(불1+대지1)을 얻을 수 있는 듀얼지형입니다 | passive | ∅ | ∅ | own_player | generate_soul | 무소울1;불유소울1;대지유소울1 | while_on_field | high | ∅

### X02763 | 천공의토지 | 지형 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: ▶ 1LP를 소모하여 백필드에 소환할 수 있고, 1무소울+2유소울(대지1+빛1)을 얻을 수 있는 듀얼지형입니다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 1LP를 소모하여 백필드에 소환할 수 있고 | activated | 백필드에 소환시 | 1LP | ally_backfield_terrain | summon_rule | destination=백필드 | instant | high | ∅
  - r2 | 1무소울+2유소울(대지1+빛1)을 얻을 수 있는 듀얼지형입니다 | passive | ∅ | ∅ | own_player | generate_soul | 무소울1;대지유소울1;빛유소울1 | while_on_field | high | ∅

### X02764 | 소원의달 | 지형 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: ▶ 3LP만으로 백필드에 소환할 수 있고, 2무소울을 얻을 수 있는 특수지형입니다. / ▶ 지형 소환소울이 없기 때문에 올리는 턴에도 2무소울을 얻을 수 있습니다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 3LP만으로 백필드에 소환할 수 있고 | activated | 백필드에 소환시 | 3LP | ally_backfield_terrain | summon_rule | destination=백필드 | instant | high | ∅
  - r2 | 2무소울을 얻을 수 있습니다 | on_summon | ∅ | ∅ | own_player | generate_soul | type=무소울;count=2 | instant | high | 지형 소환소울이 없어 소환한 턴에도 생성

### X02765 | 독도 | 지형 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: ▶ LP 소모 없이 3무소울이 있다면 백필드에 소환할 수 있는 특수지형입니다. 1무소울을 얻을 수 있습니다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | LP 소모 없이 3무소울이 있다면 백필드에 소환할 수 있는 특수지형입니다 | activated | 무소울 3 보유 | ∅ | ally_backfield_terrain | summon_rule | LP 소모 없음;destination=백필드 | instant | high | 3무소울 보유 조건이며 LP 및 소울 소모는 없음
  - r2 | 1무소울을 얻을 수 있습니다. | passive | ∅ | ∅ | own_player | generate_soul | type=무소울;count=1 | while_on_field | high | ∅

### X02774 | 그웰멘의사막 | 지형 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: ▶ 1LP를 소모하여 백필드에 소환할 수 있고, 1무소울+2유소울(암흑1+대지1)을 얻을 수 있는 듀얼지형입니다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 1LP를 소모하여 백필드에 소환할 수 있고 | activated | 백필드에 소환시 | 1LP | ally_backfield_terrain | summon_rule | destination=백필드 | instant | high | ∅
  - r2 | 1무소울+2유소울(암흑1+대지1)을 얻을 수 있는 듀얼지형입니다 | passive | ∅ | ∅ | own_player | generate_soul | 무소울1;암흑유소울1;대지유소울1 | while_on_field | high | ∅

### X02775 | 먹구름의도시 | 지형 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: ▶ 1LP를 소모하여 백필드에 소환할 수 있고, 1무소울+2유소울(암흑1+빛1)을 얻을 수 있는 듀얼지형입니다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 1LP를 소모하여 백필드에 소환할 수 있고 | activated | 백필드에 소환시 | 1LP | ally_backfield_terrain | summon_rule | destination=백필드 | instant | high | ∅
  - r2 | 1무소울+2유소울(암흑1+빛1)을 얻을 수 있는 듀얼지형입니다 | passive | ∅ | ∅ | own_player | generate_soul | 무소울1;암흑유소울1;빛유소울1 | while_on_field | high | ∅

### X02776 | 시체소각장 | 지형 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: ▶ 1LP를 소모하여 백필드에 소환할 수 있고, 1무소울+2유소울(암흑1+불1)을 얻을 수 있는 듀얼지형입니다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 1LP를 소모하여 백필드에 소환할 수 있고 | activated | 백필드에 소환시 | 1LP | ally_backfield_terrain | summon_rule | destination=백필드 | instant | high | ∅
  - r2 | 1무소울+2유소울(암흑1+불1)을 얻을 수 있는 듀얼지형입니다 | passive | ∅ | ∅ | own_player | generate_soul | 무소울1;암흑유소울1;불유소울1 | while_on_field | high | ∅

### X02777 | 아츠샬튼 | 지형 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: ▶ 1LP를 소모하여 백필드에 소환할 수 있고, 1무소울+2유소울(불1+금속1)을 얻을 수 있는 듀얼지형입니다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 1LP를 소모하여 백필드에 소환할 수 있고 | activated | 백필드에 소환시 | 1LP | ally_backfield_terrain | summon_rule | destination=백필드 | instant | high | ∅
  - r2 | 1무소울+2유소울(불1+금속1)을 얻을 수 있는 듀얼지형입니다 | passive | ∅ | ∅ | own_player | generate_soul | 무소울1;불유소울1;금속유소울1 | while_on_field | high | ∅

### X02778 | 길탄의바다 | 지형 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: ▶ 1LP를 소모하여 백필드에 소환할 수 있고, 1무소울+2유소울(암흑1+물1)을 얻을 수 있는 듀얼지형입니다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 1LP를 소모하여 백필드에 소환할 수 있고 | activated | 백필드에 소환시 | 1LP | ally_backfield_terrain | summon_rule | destination=백필드 | instant | high | ∅
  - r2 | 1무소울+2유소울(암흑1+물1)을 얻을 수 있는 듀얼지형입니다 | passive | ∅ | ∅ | own_player | generate_soul | 무소울1;암흑유소울1;물유소울1 | while_on_field | high | ∅

### X02779 | 물의도시 | 지형 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: ▶ 1LP를 소모하여 백필드에 소환할 수 있고, 1무소울+2유소울(물1+금속1)을 얻을 수 있는 듀얼지형입니다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 1LP를 소모하여 백필드에 소환할 수 있고 | activated | 백필드에 소환시 | 1LP | ally_backfield_terrain | summon_rule | destination=백필드 | instant | high | ∅
  - r2 | 1무소울+2유소울(물1+금속1)을 얻을 수 있는 듀얼지형입니다 | passive | ∅ | ∅ | own_player | generate_soul | 무소울1;물유소울1;금속유소울1 | while_on_field | high | ∅

### X02780 | 유라카의숲 | 지형 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: ▶ 1LP를 소모하여 백필드에 소환할 수 있고, 1무소울+2유소울(불1+숲1)을 얻을 수 있는 듀얼지형입니다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 1LP를 소모하여 백필드에 소환할 수 있고 | activated | 백필드에 소환시 | 1LP | ally_backfield_terrain | summon_rule | destination=백필드 | instant | high | ∅
  - r2 | 1무소울+2유소울(불1+숲1)을 얻을 수 있는 듀얼지형입니다 | passive | ∅ | ∅ | own_player | generate_soul | 무소울1;불유소울1;숲유소울1 | while_on_field | high | ∅

### X02781 | 로페츤의숲 | 지형 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: ▶ 1LP를 소모하여 백필드에 소환할 수 있고, 1무소울+2유소울(숲1+물1)을 얻을 수 있는 듀얼지형입니다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 1LP를 소모하여 백필드에 소환할 수 있고 | activated | 백필드에 소환시 | 1LP | ally_backfield_terrain | summon_rule | destination=백필드 | instant | high | ∅
  - r2 | 1무소울+2유소울(숲1+물1)을 얻을 수 있는 듀얼지형입니다 | passive | ∅ | ∅ | own_player | generate_soul | 무소울1;숲유소울1;물유소울1 | while_on_field | high | ∅

### X02782 | 루쉔의대성당 | 지형 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: ▶ 1LP를 소모하여 백필드에 소환할 수 있고, 1무소울+2유소울(금속1+빛1)을 얻을 수 있는 듀얼지형입니다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 1LP를 소모하여 백필드에 소환할 수 있고 | activated | 백필드에 소환시 | 1LP | ally_backfield_terrain | summon_rule | destination=백필드 | instant | high | ∅
  - r2 | 1무소울+2유소울(금속1+빛1)을 얻을 수 있는 듀얼지형입니다 | passive | ∅ | ∅ | own_player | generate_soul | 무소울1;금속유소울1;빛유소울1 | while_on_field | high | ∅

### X02783 | 천연요새 | 지형 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: ▶ 1LP를 소모하여 백필드에 소환할 수 있고, 1무소울+2유소울(금속1+대지1)을 얻을 수 있는 듀얼지형입니다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 1LP를 소모하여 백필드에 소환할 수 있고 | activated | 백필드에 소환시 | 1LP | ally_backfield_terrain | summon_rule | destination=백필드 | instant | high | ∅
  - r2 | 1무소울+2유소울(금속1+대지1)을 얻을 수 있는 듀얼지형입니다 | passive | ∅ | ∅ | own_player | generate_soul | 무소울1;금속유소울1;대지유소울1 | while_on_field | high | ∅

### X02784 | 오아시스 | 지형 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: ▶ 1LP를 소모하여 백필드에 소환할 수 있고, 1무소울+2유소울(물1+대지1)을 얻을 수 있는 듀얼지형입니다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 1LP를 소모하여 백필드에 소환할 수 있고 | activated | 백필드에 소환시 | 1LP | ally_backfield_terrain | summon_rule | destination=백필드 | instant | high | ∅
  - r2 | 1무소울+2유소울(물1+대지1)을 얻을 수 있는 듀얼지형입니다 | passive | ∅ | ∅ | own_player | generate_soul | 무소울1;물유소울1;대지유소울1 | while_on_field | high | ∅

### X02785 | 파나신협곡 | 지형 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: ▶ 1LP를 소모하여 백필드에 소환할 수 있고, 1무소울+2유소울(숲1+대지1)을 얻을 수 있는 듀얼지형입니다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 1LP를 소모하여 백필드에 소환할 수 있고 | activated | 백필드에 소환시 | 1LP | ally_backfield_terrain | summon_rule | destination=백필드 | instant | high | ∅
  - r2 | 1무소울+2유소울(숲1+대지1)을 얻을 수 있는 듀얼지형입니다 | passive | ∅ | ∅ | own_player | generate_soul | 무소울1;숲유소울1;대지유소울1 | while_on_field | high | ∅

### X02786 | 구름의숲 | 지형 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: ▶ 1LP를 소모하여 백필드에 소환할 수 있고, 1무소울+2유소울(숲1+빛1)을 얻을 수 있는 듀얼지형입니다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 1LP를 소모하여 백필드에 소환할 수 있고 | activated | 백필드에 소환시 | 1LP | ally_backfield_terrain | summon_rule | destination=백필드 | instant | high | ∅
  - r2 | 1무소울+2유소울(숲1+빛1)을 얻을 수 있는 듀얼지형입니다 | passive | ∅ | ∅ | own_player | generate_soul | 무소울1;숲유소울1;빛유소울1 | while_on_field | high | ∅

### X02787 | 성화의신전 | 지형 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: ▶ 1LP를 소모하여 백필드에 소환할 수 있고, 1무소울+2유소울(불1+빛1)을 얻을 수 있는 듀얼지형입니다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 1LP를 소모하여 백필드에 소환할 수 있고 | activated | 백필드에 소환시 | 1LP | ally_backfield_terrain | summon_rule | destination=백필드 | instant | high | ∅
  - r2 | 1무소울+2유소울(불1+빛1)을 얻을 수 있는 듀얼지형입니다 | passive | ∅ | ∅ | own_player | generate_soul | 무소울1;불유소울1;빛유소울1 | while_on_field | high | ∅

### X02789 | 정령의고향 | 지형 | 카드 1장
- 효과문: 소울 코스트마다 불 유소울 1을 소각하고, 아군 불속성 유닛 1, 2는 AP+1.
- 능력_규칙설명: ▶ 1LP를 소모없이 올릴 수 있고, 백필드에 있을 시 턴마다 지속적인 마법 효과를 내는 지형입니다. / ▶ 백필드 첫번째 매직랜드의 효과만이 적용되며, 매직랜드의 효과는 2개 이상 적용되지 않습니다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 소울 코스트마다 불 유소울 1을 소각하고 | on_soul_cost | ∅ | ∅ | own_player | remove_soul | type=불유소울;count=1 | instant | high | 매직랜드: 백필드 첫번째 매직랜드만 발동하며 중첩 적용되지 않음
  - r2 | 아군 불속성 유닛 1 | turn_start | ∅ | ∅ | ally_field_unit_1 | modify_stats | ap=+1 | n_turns:1 | high | 매직랜드: 백필드 첫번째 매직랜드만 발동하며 중첩 적용되지 않음
  - r3 | 2는 AP+1. | turn_start | ∅ | ∅ | ally_field_unit_2 | modify_stats | ap=+1 | n_turns:1 | high | 매직랜드: 백필드 첫번째 매직랜드만 발동하며 중첩 적용되지 않음

### X02790 | 인어의바다 | 지형 | 카드 1장
- 효과문: 소울 코스트마다 물 유소울 1을 소각하고, 적군 유닛 1, 2는 AP-1.
- 능력_규칙설명: ▶ 1LP를 소모없이 올릴 수 있고, 백필드에 있을 시 턴마다 지속적인 마법 효과를 내는 지형입니다. / ▶ 백필드 첫번째 매직랜드의 효과만이 적용되며, 매직랜드의 효과는 2개 이상 적용되지 않습니다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 소울 코스트마다 물 유소울 1을 소각하고 | on_soul_cost | ∅ | ∅ | own_player | remove_soul | type=물유소울;count=1 | instant | high | 매직랜드: 백필드 첫번째 매직랜드만 발동하며 중첩 적용되지 않음
  - r2 | 적군 유닛 1 | turn_start | ∅ | ∅ | enemy_field_unit_1 | modify_stats | ap=-1 | n_turns:1 | high | 매직랜드: 백필드 첫번째 매직랜드만 발동하며 중첩 적용되지 않음
  - r3 | 2는 AP-1. | turn_start | ∅ | ∅ | enemy_field_unit_2 | modify_stats | ap=-1 | n_turns:1 | high | 매직랜드: 백필드 첫번째 매직랜드만 발동하며 중첩 적용되지 않음

### X02791 | 크루네의숲 | 지형 | 카드 1장
- 효과문: 소울 코스트마다 숲 유소울 1을 소각하고, 아군 숲속성 유닛 1, 2는 HP+1.
- 능력_규칙설명: ▶ 1LP를 소모없이 올릴 수 있고, 백필드에 있을 시 턴마다 지속적인 마법 효과를 내는 지형입니다. / ▶ 백필드 첫번째 매직랜드의 효과만이 적용되며, 매직랜드의 효과는 2개 이상 적용되지 않습니다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 소울 코스트마다 숲 유소울 1을 소각하고 | on_soul_cost | ∅ | ∅ | own_player | remove_soul | type=숲유소울;count=1 | instant | high | 매직랜드: 백필드 첫번째 매직랜드만 발동하며 중첩 적용되지 않음
  - r2 | 아군 숲속성 유닛 1 | turn_start | ∅ | ∅ | ally_field_unit_1 | modify_stats | hp=+1 | n_turns:1 | high | 매직랜드: 백필드 첫번째 매직랜드만 발동하며 중첩 적용되지 않음
  - r3 | 2는 HP+1. | turn_start | ∅ | ∅ | ally_field_unit_2 | modify_stats | hp=+1 | n_turns:1 | high | 매직랜드: 백필드 첫번째 매직랜드만 발동하며 중첩 적용되지 않음

### X02792 | 전투요새 | 지형 | 카드 1장
- 효과문: 소울 코스트마다 금속 유소울 1을 소각하고, 적군 유닛 1의 AP, DP-1.
- 능력_규칙설명: ▶ 1LP를 소모없이 올릴 수 있고, 백필드에 있을 시 턴마다 지속적인 마법 효과를 내는 지형입니다. / ▶ 백필드 첫번째 매직랜드의 효과만이 적용되며, 매직랜드의 효과는 2개 이상 적용되지 않습니다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 소울 코스트마다 금속 유소울 1을 소각하고 | on_soul_cost | ∅ | ∅ | own_player | remove_soul | type=금속유소울;count=1 | instant | high | 매직랜드: 백필드 첫번째 매직랜드만 발동하며 중첩 적용되지 않음
  - r2 | 적군 유닛 1의 AP, DP-1 | turn_start | ∅ | ∅ | enemy_field_unit_1 | modify_stats | ap=-1;dp=-1 | n_turns:1 | high | 매직랜드: 백필드 첫번째 매직랜드만 발동하며 중첩 적용되지 않음

### X02796 | 절망의협곡 | 지형 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: ▶ 두가지 색을 가진 유소울 표시는 두가지 유소울을 생성하는 유소울 표시입니다. 즉, 절망의협곡은 암흑유소울2, 불유소울1, 무소울2를 생성하는 지형입니다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 암흑유소울2, 불유소울1, 무소울2 | passive | ∅ | ∅ | own_player | generate_soul | 암흑유소울2;불유소울1;무소울2 | while_on_field | high | 지형의 생성 소울 구성 설명

### X02797 | 붉은빙산지대 | 지형 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: ▶ 두가지 색을 가진 유소울 표시는 두가지 유소울을 생성하는 유소울 표시입니다. 즉, 붉은빙산지대은 불유소울2, 물유소울1, 무소울2를 생성하는 지형입니다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 불유소울2, 물유소울1, 무소울2 | passive | ∅ | ∅ | own_player | generate_soul | 불유소울2;물유소울1;무소울2 | while_on_field | high | 지형의 생성 소울 구성 설명

### X02828 | 크루네의숲 | 지형 | 카드 1장
- 효과문: 소울코스트시 숲유소울 1을 소각. 공격턴 발동시 아군 숲속성 유닛 1의 AP+1. 방어턴 발동시 아군 숲속성 유닛 1,2의 HP+1. / ※ 발동후 아군 백필드 지형 7이상,남은 LP1 이상이면 LP-1후 생성 무소울 1인 일반지형으로 변경.
- 능력_규칙설명: 마일리지상점이동 / ▶ 해당 지형은 매직랜드입니다. / ▶ 매직랜드는 백필드에 다수 존재하더라도 맨 앞의 매직랜드만 발동합니다. / ▶ 무소울 생성 지형으로 변경되는 경우 매직랜드 기능이 삭제됩니다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 소울코스트시 숲유소울 1을 소각 | on_soul_cost | ∅ | ∅ | own_player | remove_soul | type=숲유소울;count=1 | instant | high | 매직랜드: 백필드 첫번째 매직랜드만 발동하며 중첩 적용되지 않음
  - r2 | 아군 숲속성 유닛 1의 AP+1 | on_attack | ∅ | ∅ | ally_field_unit_1 | modify_stats | ap=+1 | n_turns:1 | high | 매직랜드: 백필드 첫번째 매직랜드만 발동하며 중첩 적용되지 않음
  - r3 | 아군 숲속성 유닛 1 | on_defend | ∅ | ∅ | ally_field_unit_1 | modify_stats | hp=+1 | n_turns:1 | high | 매직랜드: 백필드 첫번째 매직랜드만 발동하며 중첩 적용되지 않음
  - r4 | 2의 HP+1. | on_defend | ∅ | ∅ | ally_field_unit_2 | modify_stats | hp=+1 | n_turns:1 | high | 매직랜드: 백필드 첫번째 매직랜드만 발동하며 중첩 적용되지 않음
  - r5 | 아군 백필드 지형 7이상,남은 LP1 이상이면 LP-1후 | on_soul_cost | 아군 백필드 지형 7 이상; 남은 LP ≥ 1 | ∅ | own_player | modify_lp | lp=-1 | instant | high | 발동 후 일반지형 전환 조건
  - r6 | 생성 무소울 1인 일반지형으로 변경 | on_soul_cost | 아군 백필드 지형 7 이상; 남은 LP ≥ 1 | ∅ | ally_backfield_terrain | transform_card | card=일반지형;generate_soul=무소울1 | instant | high | 변환 후 매직랜드 효과 종료; 기간정리1210:R1

### X06506 | 슬라임포식 | 마법 | 카드 1장
- 효과문: 아군 필드 아이템미장착인 슬라임 / 종족 유닛 전체에게 "아쿠아봄" / 아이템을 장착하고, "아쿠아봄"을 / 장착한 유닛을 원본으로 아군 핸 / 드 빈공간에 재생성한다.
- 능력_규칙설명: 아쿠아봄 : 자폭공격 +1/0/+1 HC+2.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 아군 필드 아이템미장착인 슬라임 / 종족 유닛 전체에게 "아쿠아봄" / 아이템을 장착하고, | activated | ∅ | ∅ | all_allies | equip_rule | item=아쿠아봄;filter=슬라임 종족;아이템 미장착 | while_equipped | high | ∅

### X06601 | 용암탈출 | 마법 | 카드 1장
- 효과문: 아군 핸드/필드 유닛중 비술로 소 / 속 유닛이 가장 많으면 적 백필드 / 용암폭포 이름인 지형1과 아군 소 / 각장 "미노망치병" 1을 제거하고, / 제거한 카드 수 합만큼의 적 필드 / 카드를 소멸시킨다.
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 아군 핸드/필드 유닛중 비술로 소 / 속 유닛이 가장 많으면 적 백필드 / 용암폭포 이름인 지형1과 | activated | 아군 핸드/필드 비술 소속 유닛 수가 가장 많음 | ∅ | enemy_backfield_terrain | destroy | card=적 백필드 용암폭포 이름 지형1 | instant | high | ∅
  - r2 | 아군 소 / 각장 "미노망치병" 1을 제거하고, | activated | 아군 핸드/필드 비술 소속 유닛 수가 가장 많음 | ∅ | ally_discard_pile | discard_card | card=미노망치병;count=1 | instant | high | ∅
  - r3 | 제거한 카드 수 합만큼의 적 필드 / 카드를 소멸시킨다. | activated | 아군 핸드/필드 비술 소속 유닛 수가 가장 많음 | ∅ | all_enemies | destroy | count=앞서 제거한 지형+아이템 카드 수;target=적 필드 카드 전체 | instant | high | ∅

### X07494 | 스파클웜 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 야수숙련 / AP1 이상 공격시, 공격 당한 유닛이 야수면 +2추가 데미지를 준다. / 2차 강화 유닛 특징 / 2차 강화 카드가 필드에 있으면 다음턴 부터 일반지형과 같이 무소울1 유소울1을 생성합니다.(지형과 같은 기능)
- 특수기술: 야수숙련
- 현재 줄(검토 대상):
  - r1 | AP1 이상 공격시, 공격 당한 유닛이 야수면 +2추가 데미지를 준다. | on_attack | AP ≥ 1; 공격 당한 유닛이 야수 | ∅ | opponent | add_bonus_damage | damage=+2 | this_attack | high | ∅

### X07854 | 차원의작은신 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 트라이브어택 : AP1이상 공격시 아군 필드 자신을 제외한 같은 종족 유닛수만큼 추가 데미지. / ▶ 해당 유닛은 섀도우스킬 1종과 섀도우오라 1종을 가지고 있습니다 (할로윈 이벤트 관련 유닛). / ★ 중급 에카마엘상태 : 아군 백필드의 에카마엘 지형수가 홀수일 경우 AP+3, HP+1, 짝수일 경우 AP+1, HP+3. / ★ 트라이브오라 : 아군필드 자신과 같은 종족의 유닛은 AP/HP +1 (자신제외). / ☆ 섀도우스킬 ○ : 해당 유닛의 능력을 밴딩어택으로 변경한다. / - 밴딩어택 : AP 1이상 공격시 자신과 종족이 같은 아군 핸드, 필드 유닛 전체는 AP/HP+1 (자신제외). / ☆ 섀도우오라 ○○ + ○ : 아군 필드 빈공간이 2 이상이면 자신을 제외한 아군 필드 유닛 전체에게 레벨에 따른 특정상태를 1턴간 부여한다. (연속 사용시 추가로 1무소울 지불) - 홀수레벨: 하급 강화 // 짝수레벨: 하급 생명회복.
- 특수기술: 트라이브어택/밴딩어택
- 현재 줄(검토 대상):
  - r1 | 아군 필드 자신을 제외한 같은 종족 유닛수만큼 추가 데미지 | on_attack | AP ≥ 1 | ∅ | opponent | add_bonus_damage | 동일 종족 아군 필드 유닛 수(자신 제외) | this_attack | high | 트라이브어택.

### X08620 | 머메서전트 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: ★ 매료공격 : 공격 시, 상대에게 데미지를 주지 못한 경우 상대 AP=0. / ★ 환상폭발 : 자신 파괴시, 상대가 상태보유 유닛이면 파괴.▶ 소환시 포비든코스트 상태가 1턴 부여후 해제됩니다. / ★ 포비든코스트 : 상태 발동시, 아군 백필드 생성 유소울이 2종류 이상이면 자신 유지비 영구 2 증가
- 특수기술: 매료공격/환상폭발
- 현재 줄(검토 대상):
  - r1 | 공격 시, 상대에게 데미지를 주지 못한 경우 상대 AP=0 | on_attack | 상대에게 데미지를 주지 못함 | ∅ | enemy_field_unit_1 | set_attack_power | AP=0 | n_turns:1 | high | ∅
  - r2 | 자신 파괴시, 상대가 상태보유 유닛이면 파괴 | on_destroy | 상대가 상태보유 유닛 | ∅ | enemy_field_unit_1 | destroy | 상대 유닛 파괴 | instant | high | ∅
  - r3 | 소환시 포비든코스트 상태가 1턴 부여후 해제됩니다 | on_summon | ∅ | ∅ | self | apply_status | 포비든코스트 | n_turns:1 | high | ∅
  - r4 | 아군 백필드 생성 유소울이 2종류 이상이면 자신 유지비 영구 2 증가 | on_status_start | 아군 백필드 생성 유소울 2종류 이상 | ∅ | self | modify_upkeep | 유지비+2 | permanent | high | ∅
