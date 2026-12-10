# REVIEW_018 — 효과 35개 재검수 (X01124 ~ X01178, 종류: 인첸트)

이 작업은 **이미 만들어진 효과 표를 원문과 다시 대조해 틀린 곳을 찾는 일**이다. 새로 분류하는 일이 아니다. 이전 맥락은 없다고 생각하고 아래 순서를 **번호대로** 따른다.

## 순서
1. **`data/effects/review/REVIEW_RULES.md`를 끝까지 읽는다.** 판정 기준·오류 유형·출력 형식이 거기 있다. (읽지 않고 시작하면 결과를 쓸 수 없다.)
2. **`data/effects/orders/LITE_RULES.md`를 끝까지 읽는다.** 허용 값(trigger/target/operation/duration)과 확정 규칙이 거기 있다.
3. 이 파일 아래의 ID 블록을 **위에서부터 하나씩** 읽는다. 블록마다 REVIEW_RULES 3장의 순서(원문 조각 나누기 → 조각마다 대응 줄 찾기 → 줄 점검 → 판정)를 **실제로 수행**한다. 코드·키워드 검색으로 자동 판정하지 않는다.
4. ID마다 판정 한 줄을 `data/effects/review/results/REVIEW_018_verdict.csv`에 쓴다 (OK / FIX / ASK).
5. FIX인 ID는 **그 ID의 줄 전체를 고친 버전**으로 `data/effects/review/results/REVIEW_018_fixrows.csv`에 쓴다 (12열 표준 형식, REVIEW_RULES 6장).
6. 제출 전에 REVIEW_RULES 8장의 자체 점검을 한다.
7. `data/effects/PROGRESS.md` 맨 아래에 한 줄 추가하고, 작업 브랜치 `chatgpt-workspace`에만 저장한다(`main`은 읽기 전용). 그다음 **멈추고** 보고한다. 다음 주문서는 사용자가 지시할 때만 시작한다.

- 결과 파일 1: `data/effects/review/results/REVIEW_018_verdict.csv`
- 결과 파일 2: `data/effects/review/results/REVIEW_018_fixrows.csv` (FIX가 하나도 없으면 헤더만 있는 파일)
- 보고 형식(한 줄): `REVIEW_018 완료. ID 35/35, OK a / FIX b / ASK c, 불확실: X0….`
- 이 파일에 있는 ID만 다룬다. 다른 ID·다른 파일의 내용을 가져와 섞지 않는다.

## 줄 표기법
현재 줄은 `r번호 | source_span | trigger | condition | cost | target | operation | value | duration | confidence | note` 순서다. `∅`는 빈칸이다. 원문의 `/`는 카드 위 줄바꿈 자리이므로 문장을 이어서 읽는다.

---

### X01124 | 대성당 | 인첸트 | 카드 1장
- 효과문: 슬롯 프리스트 소속 유닛의 레벨 / 과 동일한 레벨의 적 필드 유닛1 / 에게 속죄 상태를 2턴간 부여후 / 해당 인챈트를 앞 슬롯으로 이동 / 시킨다.
- 능력_규칙설명: ★ 속죄 상태 : 소울코스트 시 해당 유닛 킬수로 아군 필드 전체 공방 감소, 상태 해제시 해당 유닛 순수한영혼 교체.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 적 필드 유닛1에게 속죄 상태를 2턴간 부여 | on_enchant | 슬롯 프리스트; 레벨 같은 적 유닛1 | ∅ | enemy_field_unit_1 | apply_status | status=속죄 | n_turns:2 | high | 인첸트1210(Opus)
  - r2 | 해당 인챈트를 앞 슬롯으로 이동 | on_enchant | ∅ | ∅ | slot_enchant | move_card | destination=앞 슬롯 | instant | high | 인첸트1210(Opus)

### X01125 | 다크게이트 | 인첸트 | 카드 1장
- 효과문: 해당 인챈트의 유지턴 수가 0이 / 되면 슬롯 유닛이외의 아군 필드 / 유닛 중 슬롯 유닛과 동일한 레 / 벨의 유닛을 모두 파괴한다.
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 슬롯 유닛과 동일한 레벨의 유닛을 모두 파괴 | on_enchant_expire | 슬롯 유닛 제외 | ∅ | all_allies | destroy | filter=레벨 = 슬롯 레벨 | instant | high | 인첸트1210(Opus)

### X01126 | 어둠의고성 | 인첸트 | 카드 1장
- 효과문: 슬롯 유닛의 유소울이 유지비보다 / 많은 경우, 슬롯 유닛의 유지비를 / 슬롯 유닛의 유소울만큼 영구히 / 증가시킨다.
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 슬롯 유닛의 유지비를슬롯 유닛의 유소울만큼 영구히증가 | on_enchant | 유소울 > 유지비 | ∅ | slot_unit | modify_upkeep | upkeep=+유소울 | permanent | high | 인첸트1210(Opus)

### X01128 | 도살자의방 | 인첸트 | 카드 1장
- 효과문: 슬롯 유닛을 행동불능시킨 후, 슬 / 롯 유닛의 킬 수+1만큼 아군 핸드 / 빈공간에 시리얼킬러를 생성한다.
- 능력_규칙설명: ▶ 시리얼킬러 : ●●○, 관통공격, 4+2C2 / 0-C3 / 3.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 슬롯 유닛을 행동불능 | on_enchant | ∅ | ∅ | slot_unit | apply_status | status=행동불능 | n_turns:1 | high | 인첸트1210(Opus)
  - r2 | 아군 핸드빈공간에 시리얼킬러를 생성 | on_enchant | 수=킬수+1 | ∅ | ally_hand_all | create_card | card=시리얼킬러;count=킬수+1 | instant | high | 인첸트1210(Opus)

### X01132 | 세계수의요람 | 인첸트 | 카드 1장
- 효과문: 슬롯 유닛의 체력코인 수 이하 레 / 벨이 적 필드 유닛 중 최고 레벨 / 유닛1에게 자신의 AP만큼 방체 / 단계별 데미지를 준다.
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 적 필드 유닛 중 최고 레벨유닛1에게 자신의 AP만큼 방체단계별 데미지 | on_enchant | 레벨 ≤ 슬롯 체력코인 수 | ∅ | enemy_field_unit_1 | deal_damage | staged=슬롯 AP;pick=적 최고레벨 유닛1 | instant | high | 인첸트1210(Opus)

### X01133 | 마을게시판 | 인첸트 | 카드 1장
- 효과문: 슬롯 유닛의 레벨이 슬롯 유닛이 / 장착하고 있는 아이템의 레벨보다 / 높은 경우, 장착된 아이템의 레벨 / 만큼 슬롯 유닛의 AP/HP가 증가.
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 장착된 아이템의 레벨만큼 슬롯 유닛의 APHP가 증가 | on_enchant | 슬롯 레벨 > 아이템 레벨 | ∅ | slot_unit | modify_stats | ap=+아이템 레벨;hp=+아이템 레벨 | n_turns:1 | high | 인첸트1210(Opus)

### X01134 | 단두대 | 인첸트 | 카드 1장
- 효과문: 슬롯 유닛이 아군 필드 유닛 중에 / 서 최저 또는 최고 레벨 유닛이면 / 파괴된다. / (아군 필드 유닛 3이상 필요)
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 파괴된다 | on_enchant | 슬롯이 아군 최저 또는 최고 레벨; 아군 필드 유닛 ≥3 | ∅ | slot_unit | destroy | ∅ | instant | high | 인첸트1210(Opus)

### X01135 | 야영지 | 인첸트 | 카드 1장
- 효과문: 슬롯 유닛에게 하급블라인드 상태 / 와 고갈 상태를 3턴간 부여하고, / 슬롯 유닛에 이미 고갈상태가 부 / 여되어 있는 경우 슬롯 유닛을 파 / 괴한다.
- 능력_규칙설명: ★ 하급블라인드 상태 : AP-2. / ★ 고갈 상태 : 상태 해제시 아이템 미착용 유닛일 경우 파괴.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 하급블라인드 상태와 고갈 상태를 3턴간 부여 | on_enchant | ∅ | ∅ | slot_unit | apply_status | status=하급블라인드,고갈 | n_turns:3 | high | 인첸트1210(Opus)
  - r2 | 슬롯 유닛을 파괴 | on_enchant | 이미 고갈 있음 | ∅ | slot_unit | destroy | ∅ | instant | high | 인첸트1210(Opus)

### X01137 | 보물창고 | 인첸트 | 카드 1장
- 효과문: 슬롯 유닛에 유지비가 없으면 슬 / 롯 유닛을 파괴시키고, 파괴된 유 / 닛의 유소울만큼 적 다음턴 생성 / 무소울을 증가시킨다.
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 슬롯 유닛을 파괴 | on_enchant | 유지비 없음 | ∅ | slot_unit | destroy | ∅ | instant | high | 인첸트1210(Opus)
  - r2 | 적 다음턴 생성무소울을 증가 | on_enchant | ∅ | ∅ | enemy_player | generate_soul | no_soul=+파괴 유닛 유소울;when=다음턴 | n_turns:1 | high | 인첸트1210(Opus)

### X01138 | 공중목욕탕 | 인첸트 | 카드 1장
- 효과문: 슬롯 유닛이 적 핸드 유닛 1보다 / 레벨이 낮을 경우 슬롯 유닛을 적 / 핸드 유닛으로 복사 교체한다.
- 능력_규칙설명: ▶ 핸드 유닛에 아이템이 장착되어 있거나 상태가 부여되어 있는 경우 함께 복사. / ▶ 인첸트의 유닛 복사는 다른 인첸트의 능력치 변동 등에 영향을 받지 않습니다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 적핸드 유닛으로 복사 교체 | on_enchant | 슬롯 레벨 < 적 핸드 유닛1 레벨; 아이템·상태 포함 | ∅ | slot_unit | transform_card | card=적 핸드 유닛1 복사 | instant | high | 인첸트1210(Opus)

### X01139 | 유령선무덤 | 인첸트 | 카드 1장
- 효과문: 슬롯 마법을 파괴한 후 파괴된 마 / 법 레벨 절반(올림)만큼의 수인 / '좀비의습격' 마법을 아군 필드 / 다음 위치에 소환한다.
- 능력_규칙설명: ▶ 슬롯 마법이 파괴되지 못한 경우 좀비의습격도 소환되지 않음.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 슬롯 마법을 파괴 | on_enchant | ∅ | ∅ | slot_card | destroy | ∅ | instant | high | 인첸트1210(Opus)
  - r2 | '좀비의습격' 마법을 아군 필드다음 위치에 소환 | on_enchant | 수=ceil(마법 레벨/2) | ∅ | next_ally_field_unit | create_card | card=좀비의습격;count=ceil(레벨/2) | instant | high | 인첸트1210(Opus)

### X01140 | 죽은자의감옥 | 인첸트 | 카드 1장
- 효과문: 슬롯 유닛의 레벨과 해당 인챈트 / 카드의 유지턴의 차이(절대값)가 / 적 필드 유닛1의 이름 수 이상일 / 경우 적 필드 유닛1을 파괴한다.
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 적 필드 유닛1을 파괴 | on_enchant | ¦슬롯 레벨-유지턴¦ ≥ 적1 이름수 | ∅ | enemy_field_unit_1 | destroy | ∅ | instant | high | 인첸트1210(Opus)

### X01141 | 붉은기둥 | 인첸트 | 카드 1장
- 효과문: 슬롯 유닛의 이름이 6글자이면 슬 / 롯 유닛의 DP에 고정기호를 영구 / 히 부여한 후 슬롯 유닛의 AP/HP / 를 인챈트 유지 턴+1만큼 증가.
- 능력_규칙설명: ▶ 슬롯 유닛의 DP수치에 이미 기호가 부여되어 있는 경우, 효과 없음.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | DP에 고정기호를 영구히 부여 | on_enchant | 슬롯 이름 6글자; DP 기호 없음 | ∅ | slot_unit | set_symbol | dp_symbol=* | permanent | high | 인첸트1210(Opus)
  - r2 | APHP를 인챈트 유지 턴+1만큼 증가 | on_enchant | ∅ | ∅ | slot_unit | modify_stats | ap=+(유지턴+1);hp=+(유지턴+1) | n_turns:1 | high | 인첸트1210(Opus)

### X01143 | 바다의놀이터 | 인첸트 | 카드 1장
- 효과문: 슬롯 물속성 마법과 레벨이 같은 / 적 핸드 유닛 1을 아군 필드 다음 / 위치에 복사하여 소환한다. / ※ 아군 필드 유닛이 모두 머메이 / 드 종족이면,슬롯 물속성 마법 레 / 벨이상인 적 핸드 마법 또는 유닛 / 1을 아군 필드 다음 위치에 복사 / 하여 소환한다. By-아파
- 능력_규칙설명: ▶ 적 핸드 유닛이 없는 경우 발동하지 않음.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 적 핸드 유닛 1을 아군 필드 다음위치에 복사하여 소환 | on_enchant | 슬롯 물 마법; 레벨 같은 적 핸드 유닛1 | ∅ | next_ally_field_unit | create_card | card=적 핸드 유닛1 복사 | instant | high | 인첸트1210(Opus)
  - r2 | 적 핸드 마법 또는 유닛1을 아군 필드 다음 위치에 복사하여 소환 | on_enchant | 아군 필드 모두 머메이드; 레벨 ≥ 슬롯 마법 | ∅ | next_ally_field_unit | create_card | card=적 핸드 마법·유닛1 복사 | instant | high | 인첸트1210(Opus)

### X01145 | 무법지대 | 인첸트 | 카드 1장
- 효과문: 슬롯 유닛과 적 필드 유닛1의 능 / 력이 같으면 슬롯 유닛의 공방체 / 가 2 증가하고, / 슬롯 유닛과 적 필드 유닛1의 능 / 력이 다르면 슬롯 유닛의 공방체 / 가 1 감소한다.
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 슬롯 유닛의 공방체가 2 증가 | on_enchant | 능력이 적1과 같음 | ∅ | slot_unit | modify_stats | ap=+2;dp=+2;hp=+2 | n_turns:1 | high | 인첸트1210(Opus)
  - r2 | 슬롯 유닛의 공방체가 1 감소 | on_enchant | 다름 | ∅ | slot_unit | modify_stats | ap=-1;dp=-1;hp=-1 | n_turns:1 | high | 인첸트1210(Opus)

### X01146 | 태고의유산 | 인첸트 | 카드 1장
- 효과문: 슬롯 숲속성 마법을 핸드로 이동 / 시킨 후, 아군 백필드의 푸른초원 / 지형1을 고대의정글로 교체한다.
- 능력_규칙설명: ▶ 아군 백필드 푸른초원이 없어도 슬롯 카드 핸드 이동은 적용.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 슬롯 숲속성 마법을 핸드로 이동 | on_enchant | ∅ | ∅ | slot_card | move_card | destination=아군 핸드 | instant | high | 인첸트1210(Opus)
  - r2 | 푸른초원지형1을 고대의정글로 교체 | on_enchant | ∅ | ∅ | ally_backfield_terrain | transform_card | card=고대의정글;pick=푸른초원1 | instant | high | 인첸트1210(Opus)

### X01147 | 중앙광장 | 인첸트 | 카드 1장
- 효과문: 슬롯 유닛이 머시너리 소속이면 / 슬롯 유닛의 HP를 2 증가시키고, / 슬롯 유닛이 머시너리 소속이 아 / 니면 슬롯 유닛의 소속을 영구히 / 머시너리 소속으로 변경.
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 슬롯 유닛의 HP를 2 증가 | on_enchant | 머시너리 소속 | ∅ | slot_unit | modify_stats | hp=+2 | n_turns:1 | high | 인첸트1210(Opus)
  - r2 | 소속을 영구히머시너리 소속으로 변경 | on_enchant | 머시너리 아님 | ∅ | slot_unit | change_affiliation | affiliation=머시너리 | permanent | high | 인첸트1210(Opus)

### X01148 | 용병주점 | 인첸트 | 카드 1장
- 효과문: 슬롯 유닛이 마법능력이면, 슬롯 / 유닛에게 속박 상태를 3턴간 부여 / 한다.
- 능력_규칙설명: ★ 속박 상태 : 매턴 소울코스트시에 상대 필드 맨뒤로 이동.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 속박 상태를 3턴간 부여 | on_enchant | 슬롯 마법능력 | ∅ | slot_unit | apply_status | status=속박 | n_turns:3 | high | 인첸트1210(Opus)

### X01149 | 괴수둥지 | 인첸트 | 카드 1장
- 효과문: 슬롯 카드와 동일한 레벨인 아군 / 핸드의 마법, 인챈트 카드1을 소 / 각한다.
- 능력_규칙설명: ▶ 아군 핸드에 마법 또는 인첸트가 없을 경우 발동 안함.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 아군핸드의 마법, 인챈트 카드1을 소각 | on_enchant | 레벨 = 슬롯 카드 레벨 | ∅ | ally_hand_card_one | discard_card | type=마법·인첸트 | instant | high | 인첸트1210(Opus)

### X01150 | 척박한땅 | 인첸트 | 카드 1장
- 효과문: 슬롯 대지 속성 마법을 파괴시킨 / 후, 파괴된 마법 레벨 절반(올림) / 만큼 아군 백필드 빈공간에 메마 / 른대지를 소환한다.
- 능력_규칙설명: ▶ 아군 백필드 빈공간이 없어도 슬롯 마법 파괴는 적용.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 슬롯 대지 속성 마법을 파괴 | on_enchant | ∅ | ∅ | slot_card | destroy | ∅ | instant | high | 인첸트1210(Opus)
  - r2 | 아군 백필드 빈공간에 메마른대지를 소환 | on_enchant | 수=ceil(레벨/2) | ∅ | ally_backfield_terrain | create_card | card=메마른대지;count=ceil(레벨/2) | instant | high | 인첸트1210(Opus)

### X01151 | 기사단양성소 | 인첸트 | 카드 1장
- 효과문: 슬롯 유닛이 장착한 아이템을 핸 / 드로 이동시킨후, 슬롯 유닛을 해 / 당 인챈트 유지 턴만큼 AP/HP가 / 영구히 증가한 천상의기사로 교 / 체한다.
- 능력_규칙설명: ▶ 슬롯 유닛이 아이템을 착용하지 않은 경우 효과 없음. / ★ 천상의기사 : ●●○○, 휴먼, 나이트, 4+2C2 / 0 / 5.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 장착한 아이템을 핸드로 이동 | on_enchant | 아이템 장착 | ∅ | slot_unit | move_card | card=장착 아이템;destination=아군 핸드 | instant | high | 인첸트1210(Opus)
  - r2 | 천상의기사로 교체 | on_enchant | ∅ | ∅ | slot_unit | transform_card | card=천상의기사;ap=hp=+유지턴(영구) | instant | high | 인첸트1210(Opus)

### X01152 | 황금벌판 | 인첸트 | 카드 1장
- 효과문: 슬롯 빛속성 카드를 적 핸드 마법 / 1과 동일하게 복사하여 교체한다.
- 능력_규칙설명: ▶ 적 핸드 마법 카드 없는 경우 발동 안함.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 슬롯 빛속성 카드를 적 핸드 마법1과 동일하게 복사하여 교체 | on_enchant | 적 핸드 마법 있음 | ∅ | slot_card | transform_card | card=적 핸드 마법1 복사 | instant | high | 인첸트1210(Opus)

### X01153 | 의문의방 | 인첸트 | 카드 1장
- 효과문: 슬롯 유닛이 저주공격 기술이면 / 슬롯 유닛 AP/HP를 3 증가시키고 / 슬롯 유닛이 저주공격 기술이 아 / 니면 슬롯 유닛에게 저주공격 기 / 술을 영구히 부여한다.
- 능력_규칙설명: ★ 저주공격 : AP1 이상으로 공격시 상대 AP, DP-2.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 슬롯 유닛 APHP를 3 증가 | on_enchant | 저주공격 보유 | ∅ | slot_unit | modify_stats | ap=+3;hp=+3 | n_turns:1 | high | 인첸트1210(Opus)
  - r2 | 저주공격 기술을 영구히 부여 | on_enchant | 저주공격 아님 | ∅ | slot_unit | grant_skill | skill=저주공격 | permanent | high | 인첸트1210(Opus)

### X01154 | 마녀용품점 | 인첸트 | 카드 1장
- 효과문: 슬롯 유닛에게 상태가 부여되어 / 있는 경우 슬롯 유닛을 '위치캣' / 으로 교체시킨다.
- 능력_규칙설명: ★ 위치캣 : 주문봉쇄 2 -C1 / 1 -C1 / 3 +2C1, 야수능력.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 슬롯 유닛을 '위치캣'으로 교체 | on_enchant | 슬롯 유닛 상태 있음 | ∅ | slot_unit | transform_card | card=위치캣 | instant | high | 인첸트1210(Opus)

### X01155 | 화염의호수 | 인첸트 | 카드 1장
- 효과문: 2레벨 이상인 슬롯 유닛을 루비목 / 걸이가 장착된 '메이의수호병'으 / 로 교체한다.
- 능력_규칙설명: ★ 메이의수호병 : 5 +3C1 / 0 -C1 / 5 +C1, 마법능력. / ★ 루비목걸이 : 0 / +1 / +1 +5%, 마법능력장착.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 2레벨 이상인 슬롯 유닛을 루비목걸이가 장착된 '메이의수호병'으로 교체 | on_enchant | 레벨 ≥2 | ∅ | slot_unit | transform_card | card=메이의수호병(루비목걸이 장착) | instant | high | 인첸트1210(Opus)

### X01157 | 눈덮힌길 | 인첸트 | 카드 1장
- 효과문: 슬롯 유닛의 HP가 짝수면 슬롯 유 / 닛을 파괴시키고, / 슬롯 유닛의 HP가 홀수면 슬롯 유 / 닛의 AP/HP를 3 증가시킨다.
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 슬롯 유닛을 파괴 | on_enchant | HP 짝수 | ∅ | slot_unit | destroy | ∅ | instant | high | 인첸트1210(Opus)
  - r2 | APHP를 3 증가 | on_enchant | HP 홀수 | ∅ | slot_unit | modify_stats | ap=+3;hp=+3 | n_turns:1 | high | 인첸트1210(Opus)

### X01158 | 매서운눈보라 | 인첸트 | 카드 1장
- 효과문: 슬롯 유닛과 능력이 동일한 아군 / 핸드 유닛 전체의 유지비를 영구 / 히 2 증가시킨다.
- 능력_규칙설명: ▶ 유닛의 능력은 장비, 마법, 야수, 만능으로 총 4종류가 있습니다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 유지비를 영구히 2 증가 | on_enchant | 슬롯과 같은 능력 아군 핸드 유닛 전체 | ∅ | ally_hand_all | modify_upkeep | upkeep=+2 | permanent | high | 인첸트1210(Opus)

### X01159 | 개구리서식지 | 인첸트 | 카드 1장
- 효과문: 슬롯 유닛의 장착 아이템을 파괴 / 시킨 후 파괴된 아이템의 이름 수 / 가 공체 수치인 독두꺼비를 아군 / 필드 맨 뒤에 소환한다.
- 능력_규칙설명: ★ 독두꺼비 : 치명공격, ? / 1 / ? +C2, 야수능력.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 슬롯 유닛의 장착 아이템을 파괴 | on_enchant | ∅ | ∅ | slot_unit | destroy | card=장착 아이템 | instant | high | 인첸트1210(Opus)
  - r2 | 독두꺼비를 아군필드 맨 뒤에 소환 | on_enchant | ∅ | ∅ | last_ally_field_unit | create_card | card=독두꺼비;ap=hp=파괴 아이템 이름수 | instant | high | 인첸트1210(Opus)

### X01160 | 거대식물농장 | 인첸트 | 카드 1장
- 효과문: 슬롯 숲속성 유닛의 코인을 모두 / 제거하고, 제거한 코인 수만큼 슬 / 롯 유닛의 AP/HP를 증가시킨다.
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 슬롯 숲속성 유닛의 코인을 모두제거 | on_enchant | ∅ | ∅ | slot_unit | modify_coin | coin_count=0 | n_turns:1 | high | 인첸트1210(Opus)
  - r2 | 제거한 코인 수만큼 슬롯 유닛의 APHP를 증가 | on_enchant | ∅ | ∅ | slot_unit | modify_stats | ap=+제거 수;hp=+제거 수 | n_turns:1 | high | 인첸트1210(Opus)

### X01163 | 석양의신기루 | 인첸트 | 카드 1장
- 효과문: 슬롯 유닛에게 ▲, ★기호가 있으 / 면 해당 기호를 영구히 제거한 후 / 해당 인챈트를 적 1번 슬롯으로 / 이동시킨다.
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 해당 기호를 영구히 제거 | on_enchant | 슬롯 유닛에 ▲·★ 있음 | ∅ | slot_unit | remove_symbol | symbols=▲,★ | permanent | high | 인첸트1210(Opus)
  - r2 | 해당 인챈트를 적 1번 슬롯으로이동 | on_enchant | ∅ | ∅ | slot_enchant | move_card | destination=적 1번 슬롯 | instant | high | 인첸트1210(Opus)

### X01164 | 격전의흔적 | 인첸트 | 카드 1장
- 효과문: 해당 인챈트 카드의 유지턴 수가 / 0이되면, 아군 적군 필드 유닛 전 / 체에게 자폭공격기술을 부여한다.
- 능력_규칙설명: ★ 자폭공격 : 자신의 AP/DP/HP를 모두 더해서 공격한다, 공격 후 소멸.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 아군 적군 필드 유닛 전체에게 자폭공격기술을 부여 | on_enchant_expire | ∅ | ∅ | all_allies | grant_skill | skill=자폭공격 | n_turns:1 | high | 인첸트1210(Opus)
  - r2 | 아군 적군 필드 유닛 전체에게 자폭공격기술을 부여 | on_enchant_expire | ∅ | ∅ | all_enemies | grant_skill | skill=자폭공격 | n_turns:1 | high | 인첸트1210(Opus)

### X01165 | 마법의제단 | 인첸트 | 카드 1장
- 효과문: 슬롯 유닛을 순수한영혼으로 교체 / 한 후 슬롯 유닛보다 높은 레벨인 / 적 필드 유닛1을 순수한영혼으로 / 교체시킨다.
- 능력_규칙설명: ★ 순수한영혼 : 1 +C2 / 0 / 1, 마법능력.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 슬롯 유닛을 순수한영혼으로 교체 | on_enchant | ∅ | ∅ | slot_unit | transform_card | card=순수한영혼 | instant | high | 인첸트1210(Opus)
  - r2 | 적 필드 유닛1을 순수한영혼으로교체 | on_enchant | 레벨 > 슬롯 | ∅ | enemy_field_unit_1 | transform_card | card=순수한영혼 | instant | high | 인첸트1210(Opus)

### X01169 | 적벽대전 | 인첸트 | 카드 1장
- 효과문: 슬롯 유닛이 오 소속이면, 슬롯 / 유닛을 행동불능시킨 후 아군 핸 / 드 빈공간에 슬롯 유닛과 동일한 / 원본 유닛을 2 생성.
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 슬롯유닛을 행동불능 | on_enchant | 슬롯 오 소속 | ∅ | slot_unit | apply_status | status=행동불능 | n_turns:1 | high | 인첸트1210(Opus)
  - r2 | 슬롯 유닛과 동일한원본 유닛을 2 생성 | on_enchant | ∅ | ∅ | ally_hand_all | create_card | card=슬롯 유닛 원본;count=2 | instant | high | 인첸트1210(Opus)

### X01175 | 악령의숲 | 인첸트 | 카드 1장
- 효과문: 슬롯 유닛에 상태가 부여되어 있 / 는 경우, 슬롯 유닛의 상태를 모 / 두 제거하고, 데스 상태를 2턴간 / 부여한다.
- 능력_규칙설명: ★ 데스 상태 : 상태 해제시 해당 상태가 해제된 유니트는 소멸된다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 슬롯 유닛의 상태를 모두 제거 | on_enchant | 상태 있음 | ∅ | slot_unit | remove_status | all | instant | high | 인첸트1210(Opus)
  - r2 | 데스 상태를 2턴간부여 | on_enchant | ∅ | ∅ | slot_unit | apply_status | status=데스 | n_turns:2 | high | 인첸트1210(Opus)

### X01178 | 괴수서식지 | 인첸트 | 카드 1장
- 효과문: 슬롯 유닛이 2레벨이상의 야수 능 / 력 유닛이면, 중급강화 상태와 열 / 사 상태가 3턴간 부여된 [바다의 / 주인N]으로 교체한다.
- 능력_규칙설명: ★ 바다의주인N : 4 +C4 / 0 / 4 +C1. / ★ 열사 상태 : 소울코스트시 자신의 유소울 1개를 무소울로 교체. / ★ 중급강화 상태 : AP/HP+2 DP+1.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | [바다의주인N]으로 교체 | on_enchant | 슬롯 2레벨 이상 야수 | ∅ | slot_unit | transform_card | card=바다의주인N | instant | high | 인첸트1210(Opus)
  - r2 | 중급강화 상태와 열사 상태가 3턴간 부여된 | on_enchant | ∅ | ∅ | slot_unit | apply_status | status=중급강화,열사 | n_turns:3 | high | 인첸트1210(Opus)
