# REVIEW_021 — 효과 22개 재검수 (X01238 ~ X01260, 종류: 인첸트)

이 작업은 **이미 만들어진 효과 표를 원문과 다시 대조해 틀린 곳을 찾는 일**이다. 새로 분류하는 일이 아니다. 이전 맥락은 없다고 생각하고 아래 순서를 **번호대로** 따른다.

## 순서
1. **`data/effects/review/REVIEW_RULES.md`를 끝까지 읽는다.** 판정 기준·오류 유형·출력 형식이 거기 있다. (읽지 않고 시작하면 결과를 쓸 수 없다.)
2. **`data/effects/orders/LITE_RULES.md`를 끝까지 읽는다.** 허용 값(trigger/target/operation/duration)과 확정 규칙이 거기 있다.
3. 이 파일 아래의 ID 블록을 **위에서부터 하나씩** 읽는다. 블록마다 REVIEW_RULES 3장의 순서(원문 조각 나누기 → 조각마다 대응 줄 찾기 → 줄 점검 → 판정)를 **실제로 수행**한다. 코드·키워드 검색으로 자동 판정하지 않는다.
4. ID마다 판정 한 줄을 `data/effects/review/results/REVIEW_021_verdict.csv`에 쓴다 (OK / FIX / ASK).
5. FIX인 ID는 **그 ID의 줄 전체를 고친 버전**으로 `data/effects/review/results/REVIEW_021_fixrows.csv`에 쓴다 (12열 표준 형식, REVIEW_RULES 6장).
6. 제출 전에 REVIEW_RULES 8장의 자체 점검을 한다.
7. `data/effects/PROGRESS.md` 맨 아래에 한 줄 추가하고, 작업 브랜치 `chatgpt-workspace`에만 저장한다(`main`은 읽기 전용). 그다음 **멈추고** 보고한다. 다음 주문서는 사용자가 지시할 때만 시작한다.

- 결과 파일 1: `data/effects/review/results/REVIEW_021_verdict.csv`
- 결과 파일 2: `data/effects/review/results/REVIEW_021_fixrows.csv` (FIX가 하나도 없으면 헤더만 있는 파일)
- 보고 형식(한 줄): `REVIEW_021 완료. ID 22/22, OK a / FIX b / ASK c, 불확실: X0….`
- 이 파일에 있는 ID만 다룬다. 다른 ID·다른 파일의 내용을 가져와 섞지 않는다.

## 줄 표기법
현재 줄은 `r번호 | source_span | trigger | condition | cost | target | operation | value | duration | confidence | note` 순서다. `∅`는 빈칸이다. 원문의 `/`는 카드 위 줄바꿈 자리이므로 문장을 이어서 읽는다.

---

### X01238 | 조커의상실 | 인첸트 | 카드 1장
- 효과문: 슬롯 조커소속 유닛 코인 수가 적 / 필드 최고레벨 유닛1보다 많으면 / 슬롯 유닛과 적 필드 최고레벨 유 / 닛1 모두 하급저주상태 2턴 부여. / 코인 수가 적거나 같으면 슬롯 유 / 닛에만 하급저주상태 2턴 부여.
- 능력_규칙설명: ★ 하급저주 상태 : 코인확률 20퍼센트 감소. / ★ 페스티벌 상태 : 상태 부여된 유닛이 조커소속 유닛이면 공체 코인을 모두 제거하고 제거된 코인 수만큼 공체를 증가시키고, 상태 부여된 유닛이 조커소속이 아니면 -코인을 1 증가시키고, + 코인을 1 감소시킨다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 슬롯 유닛과 적 필드 최고레벨 유닛1 모두 하급저주상태 2턴 부여 | on_enchant | 슬롯 조커; 코인 수 > 적 최고레벨 유닛1 | ∅ | enemy_field_unit_1 | apply_status | status=하급저주;pick=적 최고레벨 유닛1 | n_turns:2 | high | 인첸트1210(Opus)
  - r2 | 슬롯 유닛에만 하급저주상태 2턴 부여 | on_enchant | 양쪽 공통으로 슬롯 유닛 | ∅ | slot_unit | apply_status | status=하급저주 | n_turns:2 | high | 인첸트1210(Opus)

### X01239 | 지옥불저장소 | 인첸트 | 카드 1장
- 효과문: 슬롯 불속성 유닛의 유지비 절반 / (올림)만큼의 적 필드 유닛에게 / 아군 백필드에서 가장 많은 불유 / 소울을 생성하는 지형의 생성 불 / 유소울수만큼 HP 데미지를 준다. / ※ 인첸트 0턴 발동시, 추가로 아 / 군 백필드 "피흐르는산" 1을 "화 / 룡의도시"로 교체한다.
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | HP 데미지를 준다 | on_enchant | 슬롯 불 유닛; 대상 수=ceil(유지비/2) | ∅ | all_enemies | deal_damage | hp=아군 최대 불유소울 지형의 생성 불유소울;count=ceil(유지비/2) | instant | high | 인첸트1210(Opus)
  - r2 | "피흐르는산" 1을 "화룡의도시"로 교체 | on_enchant_expire | ∅ | ∅ | ally_backfield_terrain | transform_card | card=화룡의도시;pick=피흐르는산1 | instant | high | 인첸트1210(Opus)

### X01240 | 모비딕의둥지 | 인첸트 | 카드 1장
- 효과문: 슬롯 유닛이 야수능력이면 언데임 / 드상태를 2턴 부여하고 슬롯 유닛 / 이 모비딕베이비 또는 모비딕이면 / 추가로 모비딕 상태 2턴을 부여. / ※ 인첸트 0턴 발동시, 추가로 아 / 군 최고레벨 야수 유닛1에게 "고 / 래뼈" 아이템을 장착시킨다.
- 능력_규칙설명: ★ 고래뼈 : ●●○, +2 / 0 / +3. / ★ 언테임드 상태 : 아군 핸드필드에 위치한 3레벨 이하 야수능력 유닛수만큼 AP 증가하고, 아군 핸드필드에 위치한 4레벨 이상 야수능력 유닛수만큼 HP증가. / ★ 모비딕 상태 : AP/HP 1 증가 후 초음파 공격기술 부여, 상태 부여된 유닛이 모비딕베이비이면 상태 해제시 상태 부여된 유닛을 모비딕으로 교체.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 언데임드상태를 2턴 부여 | on_enchant | 슬롯 야수 | ∅ | slot_unit | apply_status | status=언테임드 | n_turns:2 | high | 인첸트1210(Opus)
  - r2 | 모비딕 상태 2턴을 부여 | on_enchant | 모비딕베이비 또는 모비딕 | ∅ | slot_unit | apply_status | status=모비딕 | n_turns:2 | high | 인첸트1210(Opus)
  - r3 | 아군 최고레벨 야수 유닛1에게 "고래뼈" 아이템을 장착 | on_enchant_expire | ∅ | ∅ | ally_field_unit_1 | equip_card | item=고래뼈;pick=아군 최고레벨 야수 | while_equipped | high | 인첸트1210(Opus)

### X01241 | 죽림의햇살 | 인첸트 | 카드 1장
- 효과문: 슬롯유닛이 애니멀 종족이면 AP/ / HP를 3 증가시키고 아군 백필드 / 에 대나무숲이 없으면 대나무숲이 / 아닌 지형1을 대나무숲으로 변경. / ※ 0턴 발동시, 추가로 아군 백필 / 드 "대나무숲"을 2장 파괴후 지형 / 이름합만큼 공체 영구증가하고 그 / 린그로우기술인 "팬더"1 맨뒤소환
- 능력_규칙설명: ★ 팬더 : ●○, 1+C3 / 0 / 5+C1. / ★ 그린그로우 : 자신 파괴시, 아군 핸드에 꽃밭 1장 생성.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | APHP를 3 증가 | on_enchant | 슬롯 애니멀 | ∅ | slot_unit | modify_stats | ap=+3;hp=+3 | n_turns:1 | high | 인첸트1210(Opus)
  - r2 | 대나무숲이아닌 지형1을 대나무숲으로 변경 | on_enchant | 아군 백필드에 대나무숲 없음 | ∅ | ally_backfield_terrain | transform_card | card=대나무숲;count=1 | instant | high | 인첸트1210(Opus)
  - r3 | "대나무숲"을 2장 파괴후 | on_enchant_expire | ∅ | ∅ | ally_backfield_terrain | destroy | pick=대나무숲 2장 | instant | high | 인첸트1210(Opus)
  - r4 | "팬더"1 맨뒤소환 | on_enchant_expire | ∅ | ∅ | last_ally_field_unit | create_card | card=팬더(그린그로우);ap=hp=파괴한 지형 이름합(영구) | instant | high | 사용자확인: 공체 영구증가는 소환되는 팬더가 가짐; 인첸트1210(Opus)

### X01242 | 용병단본부 | 인첸트 | 카드 1장
- 효과문: 슬롯 유닛이 머시너리소속이고 훈 / 련 상태가 없는 경우 슬롯 유닛에 / 게 훈련 상태를 2턴간 부여하고, / 슬롯 유닛이 철새용병단이면 슬롯 / 유닛의 유지비를 영구히 2 제거. / ※ 인첸트 0턴 발동시 추가로 아 / 군필드 머시너리소속 유닛 전체에 / 게 하급스트렝스 상태 2턴간 부여
- 능력_규칙설명: ▶ 철새용병단 : 캐리온크로우, 패러키트, 스패로우, 만다린덕, 크레인, 데저트이글, 펠리컨, 케이지, 꼬마대장 / ★ 훈련 상태 : 아군 필드 훈련상태가 있는 유닛 수만큼, 공방체가 증가. / ★ 하급 스트랭스 상태 : AP +1, HP +1
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 훈련 상태를 2턴간 부여 | on_enchant | 슬롯 머시너리; 훈련 없음 | ∅ | slot_unit | apply_status | status=훈련 | n_turns:2 | high | 인첸트1210(Opus)
  - r2 | 유지비를 영구히 2 제거 | on_enchant | 철새용병단 | ∅ | slot_unit | modify_upkeep | upkeep=-2 | permanent | high | 인첸트1210(Opus)
  - r3 | 머시너리소속 유닛 전체에게 하급스트렝스 상태 2턴간 부여 | on_enchant_expire | ∅ | ∅ | all_allies | apply_status | status=하급스트렝스;scope=머시너리 | n_turns:2 | high | 인첸트1210(Opus)

### X01243 | 끝없는지평선 | 인첸트 | 카드 1장
- 효과문: 슬롯 유닛 AP/HP를 1 증가시키고 / 슬롯 유닛이 미어캣 종족이면 1 증 / 가시킨후 아군 백필드 "깊은동굴" / 1을 "메마른대지"로 교체한다. / ※ 인첸트 0턴 발동시 추가로 "메 / 마른대지" 1을 파괴 후 아군 필드 / 맨뒤에 "와판야"1 행동불능 소환
- 능력_규칙설명: ★ 와판야 : ●●○○○○○, 샌드웜소환 9+3C1 / 0+C1 / 9+2C1. / ▶ 아군 백필드에 메마른대지가 존재하면 백필드의 깊은동굴을 메마른대지로 교체하지 않는다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 슬롯 유닛 APHP를 1 증가 | on_enchant | ∅ | ∅ | slot_unit | modify_stats | ap=+1;hp=+1 | n_turns:1 | high | 인첸트1210(Opus)
  - r2 | 미어캣 종족이면 1 증가 | on_enchant | 미어캣 | ∅ | slot_unit | modify_stats | ap=+1;hp=+1 | n_turns:1 | high | 인첸트1210(Opus)
  - r3 | "깊은동굴"1을 "메마른대지"로 교체 | on_enchant | 미어캣; 메마른대지 없음 | ∅ | ally_backfield_terrain | transform_card | card=메마른대지;pick=깊은동굴1 | instant | high | 인첸트1210(Opus)
  - r4 | "메마른대지" 1을 파괴 | on_enchant_expire | ∅ | ∅ | ally_backfield_terrain | destroy | pick=메마른대지1 | instant | high | 인첸트1210(Opus)
  - r5 | "와판야"1 행동불능 소환 | on_enchant_expire | ∅ | ∅ | last_ally_field_unit | create_card | card=와판야;state=행동불능 | instant | high | 인첸트1210(Opus)

### X01244 | 잊혀진감옥 | 인첸트 | 카드 1장
- 효과문: 슬롯 유닛이 프리스트 소속이면 / 슬롯 유닛을 행동불능 시킨후 아 / 군필드 맨뒤에 행동불능된 유닛 / 레벨에 따라 지정된 유닛 1을 순 / 교 상태 2턴간 부여하여 소환. / ※ 인첸트 0턴 발동시, 추가로 아 / 군 필드 "순수한영혼" 유닛 전체 / 의 AP/HP 영구히 4 증가시킨다
- 능력_규칙설명: ★ 순교 상태 : 소울코스트 시 상태 보유 유닛 킬 수로 아군 필드 유닛 전체 공체 증가, 상태 해제 시 해당 유닛 순수한영혼 카드로 교체. / ▶ 소환 유닛 / 3레벨이하 : 주시자C / 4~5 : 악령퇴치자A / 6레벨이상 : 메시아
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 슬롯 유닛을 행동불능 | on_enchant | 슬롯 프리스트 | ∅ | slot_unit | apply_status | status=행동불능 | n_turns:1 | high | 인첸트1210(Opus)
  - r2 | 지정된 유닛 1을 순교 상태 2턴간 부여하여 소환 | on_enchant | 레벨 ≤3 주시자C / 4~5 악령퇴치자A / 6+ 메시아 | ∅ | last_ally_field_unit | create_card | card=레벨별 유닛 | instant | high | 인첸트1210(Opus)
  - r3 | 순교 상태 2턴간 부여 | on_enchant | ∅ | ∅ | last_ally_field_unit | apply_status | status=순교 | n_turns:2 | high | 인첸트1210(Opus)
  - r4 | "순수한영혼" 유닛 전체의 APHP 영구히 4 증가 | on_enchant_expire | ∅ | ∅ | all_allies | modify_stats | ap=+4;hp=+4;scope=순수한영혼 | permanent | high | 인첸트1210(Opus)

### X01245 | 추억의나무 | 인첸트 | 카드 1장
- 효과문: 적필드 맨뒤 유닛1에게 슬롯 유닛 / 의 AP 절반(내림)만큼 HP 데미지 / ※ 발동시 슬롯 유닛이 특정 유닛 / 이면 유닛당 정해진 아이템 장착 / 후 AP+HP 절반(내림)만큼 적필드 / 맨 뒤 유닛 1에게 HP 데미지.
- 능력_규칙설명: ▶ 아이템장착 관련 유닛 : .린 : 마법사반지 (+3 / +1 / 0).성주의아들 : 용사의청동상 (=6 / =2 / =6,-10%).작은성주 : 전투식량 (+3 / 0 / +1, +5%).금고지기 : 데슬 (강한공포 0 / +1 / +2).코도르 : 나이트건틀렛 (=5 / -2 / =9)
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 적필드 맨뒤 유닛1에게 슬롯 유닛의 AP 절반(내림)만큼 HP 데미지 | on_enchant | ∅ | ∅ | last_enemy_field_unit | deal_damage | hp=floor(슬롯 AP/2) | instant | high | 인첸트1210(Opus)
  - r2 | 유닛당 정해진 아이템 장착 | on_enchant | 슬롯이 린·성주의아들·작은성주·금고지기·코도르 | ∅ | slot_unit | equip_card | item=유닛별 지정 아이템 | while_equipped | high | 인첸트1210(Opus)
  - r3 | AP+HP 절반(내림)만큼 적필드맨 뒤 유닛 1에게 HP 데미지 | on_enchant | ∅ | ∅ | last_enemy_field_unit | deal_damage | hp=floor((AP+HP)/2) | instant | high | 인첸트1210(Opus)

### X01246 | 마검메넬가트 | 인첸트 | 카드 1장
- 효과문: 슬롯 유닛이 다크로어 소속이면 / "탈렌티움" 아이템을 장착한다.슬 / 롯 유닛이 이미 "탈렌티움"을 장 / 착하고 있으면 해당 유닛과 동일 / 한 유닛 1을 아군 필드 다음 위치 / 에 원본 상태로 행동가능 생성 후 / "마검메넬가트"를 파괴한다.
- 능력_규칙설명: ★ 탈렌티움 : ○○○, +3 / 0 / +3
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | "탈렌티움" 아이템을 장착 | on_enchant | 슬롯 다크로어 소속; 탈렌티움 미장착 | ∅ | slot_unit | equip_card | item=탈렌티움 | while_equipped | high | 인첸트1210(Opus)
  - r2 | 동일한 유닛 1을 아군 필드 다음 위치에 | on_enchant | 이미 탈렌티움 장착 | ∅ | next_ally_field_unit | create_card | card=슬롯 유닛 원본;state=행동가능 | instant | high | 인첸트1210(Opus)
  - r3 | "마검메넬가트"를 파괴 | on_enchant | ∅ | ∅ | slot_enchant | destroy | ∅ | instant | high | 인첸트1210(Opus)

### X01247 | 세자루의검 | 인첸트 | 카드 1장
- 효과문: 슬롯 유닛이 연합국 소속이면 "탈 / 렌티움" 아이템을 장착한다. 슬롯 / 유닛이 이미 "탈렌티움"을 장착 / 하고 있으면 해당 유닛과 동일한 / 유닛 1을 아군 필드 다음 위치에 / 원본 상태로 행동가능 생성 후 / "세자루의검"을 파괴한다.
- 능력_규칙설명: ★ 탈렌티움 : ○○○, +3 / 0 / +3
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | "탈렌티움" 아이템을 장착 | on_enchant | 슬롯 연합국 소속; 탈렌티움 미장착 | ∅ | slot_unit | equip_card | item=탈렌티움 | while_equipped | high | 인첸트1210(Opus)
  - r2 | 동일한 유닛 1을 아군 필드 다음 위치에 | on_enchant | 이미 탈렌티움 장착 | ∅ | next_ally_field_unit | create_card | card=슬롯 유닛 원본;state=행동가능 | instant | high | 인첸트1210(Opus)
  - r3 | "세자루의검"을 파괴 | on_enchant | ∅ | ∅ | slot_enchant | destroy | ∅ | instant | high | 인첸트1210(Opus)

### X01248 | 개량형무기 | 인첸트 | 카드 1장
- 효과문: 슬롯 유닛이 크룩스교국 소속이면 / "탈렌티움" 아이템을 장착한다.슬 / 롯 유닛이 이미 "탈렌티움"을 장 / 착하고 있으면 해당 유닛과 동일 / 한 유닛 1을 아군 필드 다음 위치 / 에 원본 상태로 행동가능 생성 후 / "개량형무기"를 파괴한다.
- 능력_규칙설명: ★ 탈렌티움 : ○○○, +3 / 0 / +3
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | "탈렌티움" 아이템을 장착 | on_enchant | 슬롯 크룩스교국 소속; 탈렌티움 미장착 | ∅ | slot_unit | equip_card | item=탈렌티움 | while_equipped | high | 인첸트1210(Opus)
  - r2 | 동일한 유닛 1을 아군 필드 다음 위치에 | on_enchant | 이미 탈렌티움 장착 | ∅ | next_ally_field_unit | create_card | card=슬롯 유닛 원본;state=행동가능 | instant | high | 인첸트1210(Opus)
  - r3 | "개량형무기"를 파괴 | on_enchant | ∅ | ∅ | slot_enchant | destroy | ∅ | instant | high | 인첸트1210(Opus)

### X01249 | 갬블테이블 | 인첸트 | 카드 1장
- 효과문: 슬롯 유닛이 듀얼 유닛이면, 적 필 / 드 유닛 1,2의 공방체 코인을 모두 / 마이너스 코인으로 변경. / 슬롯 유닛이 듀얼 아이템을 장착 / 했을 경우, 적 필드 유닛 1의 코인 / 수만큼 슬롯 유닛의 AP/HP 증가.
- 능력_규칙설명: ▶ 슬롯 유닛이 듀얼속성 유닛이고, 듀얼속성 아이템을 장착했을 경우 두가지 모두 발동.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 적 필드 유닛 1,2의 공방체 코인을 모두마이너스 코인으로 변경 | on_enchant | 슬롯 듀얼 유닛 | ∅ | enemy_field_unit_1 | modify_coin | coin_sign=- | n_turns:1 | high | 인첸트1210(Opus)
  - r2 | 적 필드 유닛 1,2의 공방체 코인을 모두마이너스 코인으로 변경 | on_enchant | ∅ | ∅ | enemy_field_unit_2 | modify_coin | coin_sign=- | n_turns:1 | high | 인첸트1210(Opus)
  - r3 | 적 필드 유닛 1의 코인수만큼 슬롯 유닛의 APHP 증가 | on_enchant | 듀얼 아이템 장착 | ∅ | slot_unit | modify_stats | ap=+적1 코인수;hp=+같음 | n_turns:1 | high | 인첸트1210(Opus)

### X01250 | 캠프파이어 | 인첸트 | 카드 1장
- 효과문: 슬롯 유닛이 듀얼 유닛이면, 적 필 / 드 유닛 1에게 HP 4 데미지. / 슬롯 유닛이 듀얼 아이템을 장착 / 했을 경우, 적 필드 유닛 2에게 / HP 4 데미지.
- 능력_규칙설명: ▶ 슬롯 유닛이 듀얼속성 유닛이고, 듀얼속성 아이템을 장착했을 경우 두가지 모두 발동.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 적 필드 유닛 1에게 HP 4 데미지 | on_enchant | 슬롯 듀얼 유닛 | ∅ | enemy_field_unit_1 | deal_damage | hp=4 | instant | high | 인첸트1210(Opus)
  - r2 | 적 필드 유닛 2에게HP 4 데미지 | on_enchant | 듀얼 아이템 장착 | ∅ | enemy_field_unit_2 | deal_damage | hp=4 | instant | high | 인첸트1210(Opus)

### X01251 | 서리의성 | 인첸트 | 카드 1장
- 효과문: 슬롯 유닛이 듀얼속성 유닛이면, / 빙결상태가 부여되어 있지 않은 / 적 필드 유닛 1에게 하급빙결상태 / 를 3턴간 부여한다. / 슬롯 유닛이 듀얼속성 아이템을 / 장착하고 있으면 빙결상태가 부여 / 되어있지 않은 적필드 맨뒤 유닛1 / 에게 하급빙결상태를 3턴간 부여
- 능력_규칙설명: ▶ 슬롯 유닛이 듀얼속성 유닛이고, 듀얼속성 아이템을 장착했을 경우 두가지 모두 발동. / ★ 하급빙결 상태 : AP-2 / DP+2 / HP-2.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 적 필드 유닛 1에게 하급빙결상태를 3턴간 부여 | on_enchant | 슬롯 듀얼 유닛; 빙결 없는 적 유닛1 | ∅ | enemy_field_unit_1 | apply_status | status=하급빙결 | n_turns:3 | high | 인첸트1210(Opus)
  - r2 | 적필드 맨뒤 유닛1에게 하급빙결상태를 3턴간 부여 | on_enchant | 듀얼 아이템 장착 | ∅ | last_enemy_field_unit | apply_status | status=하급빙결 | n_turns:3 | high | 인첸트1210(Opus)

### X01252 | 포식자의집 | 인첸트 | 카드 1장
- 효과문: 슬롯 유닛이 듀얼 유닛이면, 적 필 / 드 유닛 1 행동불능시킨다. / 슬롯 유닛이 듀얼 아이템을 장착 / 했을 경우, 적 필드 유닛1에게 / 중급망각상태를 3턴간 부여.
- 능력_규칙설명: ▶ 슬롯 유닛이 듀얼속성 유닛이고, 듀얼속성 아이템을 장착했을 경우 두가지 모두 발동. / ★ 중급망각상태 : 일반공격 기술 부여, -코인 1증가, 나머지 코인 1감소
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 적 필드 유닛 1 행동불능 | on_enchant | 슬롯 듀얼 유닛 | ∅ | enemy_field_unit_1 | apply_status | status=행동불능 | n_turns:1 | high | 인첸트1210(Opus)
  - r2 | 중급망각상태를 3턴간 부여 | on_enchant | 듀얼 아이템 장착 | ∅ | enemy_field_unit_1 | apply_status | status=중급망각 | n_turns:3 | high | 인첸트1210(Opus)

### X01253 | 학생회회의실 | 인첸트 | 카드 1장
- 효과문: 슬롯 유닛이 듀얼 유닛이면, 아군 / 핸드 카드 1을 "인조거병제작"으로 / 교체한다. / 슬롯 유닛이 듀얼 아이템을 장착 / 했을 경우, 적 핸드 마법1을 장착 / 된 아이템과 동일한 NCS소울의 / 아이템으로 교체한다.
- 능력_규칙설명: ▶ 슬롯 유닛이 듀얼속성 유닛이고, 듀얼속성 아이템을 장착했을 경우 두가지 모두 발동. / ▶ 인조거병제작 : 6레벨 이하 아군 핸드 카드 1의 유소울 종류수 x2만큼 아군 유닛 전체 공체증가
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 아군핸드 카드 1을 "인조거병제작"으로교체 | on_enchant | 슬롯 듀얼 유닛 | ∅ | ally_hand_card_one | transform_card | card=인조거병제작 | instant | high | 인첸트1210(Opus)
  - r2 | 적 핸드 마법1을 장착된 아이템과 동일한 NCS소울의아이템으로 교체 | on_enchant | 듀얼 아이템 장착 | ∅ | enemy_hand_card_one | transform_card | card=장착 아이템 복사(NCS);pick=적 핸드 마법1 | instant | high | 인첸트1210(Opus)

### X01254 | 간헐천 | 인첸트 | 카드 1장
- 효과문: 슬롯 유닛이 듀얼 유닛이면, 적 필 / 드 유닛 수만큼 다음턴의 턴수를 / 증가시킨다. / 슬롯 유닛이 듀얼 아이템을 장착 / 했을 경우, 적 필드 유닛 1에게 턴 / 의 1의 자리수만큼 공방체 단계별 / 데미지.
- 능력_규칙설명: ▶ 슬롯 유닛이 듀얼속성 유닛이고, 듀얼속성 아이템을 장착했을 경우 두가지 모두 발동.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 적 필드 유닛 수만큼 다음턴의 턴수를증가 | on_enchant | 슬롯 듀얼 유닛 | ∅ | game | modify_game_turn | turn=+적 필드 유닛 수;when=다음턴 | instant | high | 인첸트1210(Opus)
  - r2 | 턴의 1의 자리수만큼 공방체 단계별데미지 | on_enchant | 듀얼 아이템 장착 | ∅ | enemy_field_unit_1 | deal_damage | staged=턴 일의자리 | instant | high | 인첸트1210(Opus)

### X01256 | 해골부대돌격 | 인첸트 | 카드 1장
- 효과문: 슬롯카드가 스켈톤종족 카드일때 / 1레벨이면 "드래곤투스켈", 2~3레 / 벨이면 "스컬창병", 4레벨 이상이 / 면 "스컬기마병" 다음 위치 소환.
- 능력_규칙설명: ▶ 스켈톤 종족 카드이기 때문에 유닛과 마법 모두 포함합니다. / ★ 드래곤투스랫 : ●, ▲3+C1 / 0 1-C1. / ★ 스컬창병 : ●○○, 관통공격 4+C4 / 1 / 3. / ★ 스컬기마병 : ●○○○ 5+C1 / 2 / 5-C1
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 다음 위치 소환 | on_enchant | 슬롯 스켈톤 종족 카드; 1 드래곤투스켈 / 2~3 스컬창병 / 4+ 스컬기마병 | ∅ | next_ally_field_unit | create_card | card=레벨별 스켈톤 유닛 | instant | high | 인첸트1210(Opus)

### X01257 | 유적의입구 | 인첸트 | 카드 1장
- 효과문: 슬롯 카드가 불속성이면, 아군 소 / 각장에 위치한 "파이어볼" 1을 삭 / 제한 후 아군 핸드 빈공간에 "버 / 닝문"을 1장 생성한다. / ※ 발동시 아군 슬롯 1에 "인퍼노 / 게이트"가 장착되어 있으면, 다음 / 턴 생성 불소울을 1 증가시킨다.
- 능력_규칙설명: ▶ 버닝문 : 아군 필드 데몬, 라이칸스롭, 루나틱 유닛에게 광폭화 2턴간 부여
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | "파이어볼" 1을 삭제 | on_enchant | 슬롯 불 | ∅ | ally_discard_pile | destroy | pick=파이어볼1;mode=게임에서 제외 | instant | high | 인첸트1210(Opus)
  - r2 | 아군 핸드 빈공간에 "버닝문"을 1장 생성 | on_enchant | ∅ | ∅ | ally_hand_all | create_card | card=버닝문;count=1 | instant | high | 인첸트1210(Opus)
  - r3 | 다음턴 생성 불소울을 1 증가 | on_enchant | 아군 1번 슬롯에 인퍼노게이트 | ∅ | own_player | generate_soul | fire_soul=+1;when=다음턴 | n_turns:1 | high | 인첸트1210(Opus)

### X01258 | 최후의결전지 | 인첸트 | 카드 1장
- 효과문: 슬롯 유닛의 유지비가 3 이상이면 / 적슬롯에 위치한 모든 "알파오션" / 의 지속턴 수를 1 증가시킨다. / ※ 적 슬롯에 "알파오션"이 없으 / 면 아군 덱 맨위에 2번 슬롯에 장 / 착되는 "알파오션" 카드를 1 생성
- 능력_규칙설명: ▶ 알파오션 : 슬롯에 유닛이 없을 경우 아군 핸드 카드 1 파괴.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 모든 "알파오션"의 지속턴 수를 1 증가 | on_enchant | 슬롯 유지비 ≥3; 적 슬롯에 알파오션 | ∅ | slot_enchant | modify_enchant_duration | turns=+1;which=적 슬롯 알파오션 전부 | instant | high | 인첸트1210(Opus)
  - r2 | 아군 덱 맨위에 2번 슬롯에 장착되는 "알파오션" 카드를 1 생성 | on_enchant | 적 슬롯에 알파오션 없음 | ∅ | other | create_card | card=알파오션(2번 슬롯용);destination=아군 덱 맨 위 | instant | high | 인첸트1210(Opus)

### X01259 | 엘프의성지 | 인첸트 | 카드 1장
- 효과문: 슬롯 유닛이 숲속성이면 슬롯 유 / 닛에게 인첸트 유지턴만큼 유지턴 / 을 가진 신록의축복 상태를 부여.
- 능력_규칙설명: ★ 신록의축복 상태 : 아군 백필드 지형의 생성 최대 숲 유소울 수만큼 자신의 공체를 증가시킨다. / 예시) 요정의도시 : +2 / 0 / +2, 푸른초원 : +3 / 0 / +3
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 신록의축복 상태를 부여 | on_enchant | 슬롯 숲 | ∅ | slot_unit | apply_status | status=신록의축복;turns=유지턴 | variable_turns | high | 인첸트1210(Opus)

### X01260 | 본스피어위협 | 인첸트 | 카드 1장
- 효과문: 적 핸드에 위치한 아이템 카드1을 / 변경된 본스피어 유닛으로 교체한 / 후 슬롯 카드를 "본스피어" 원본 / 으로 교체하고 행동불능시킨다.
- 능력_규칙설명: ▶ 적 핸드 아이템 없을시 발동하지 않음 / ★ 변경된 본스피어 : ●○○, 6 / 2-C1 / 6-C1 (속성, 유소울 모두 금속속성) / ★ 본스피어 : ●●○○○, 6 / 2-C1 / 6-C1
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 적 핸드에 위치한 아이템 카드1을변경된 본스피어 유닛으로 교체 | on_enchant | 적 핸드 아이템 있음 | ∅ | enemy_hand_card_one | transform_card | card=변경된 본스피어;pick=아이템1 | instant | high | 인첸트1210(Opus)
  - r2 | 슬롯 카드를 "본스피어" 원본으로 교체하고 행동불능 | on_enchant | ∅ | ∅ | slot_card | transform_card | card=본스피어;state=행동불능 | instant | high | 인첸트1210(Opus)
