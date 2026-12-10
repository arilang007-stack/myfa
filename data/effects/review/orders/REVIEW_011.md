# REVIEW_011 — 효과 30개 재검수 (X00870 ~ X00906, 종류: 인첸트)

이 작업은 **이미 만들어진 효과 표를 원문과 다시 대조해 틀린 곳을 찾는 일**이다. 새로 분류하는 일이 아니다. 이전 맥락은 없다고 생각하고 아래 순서를 **번호대로** 따른다.

## 순서
1. **`data/effects/review/REVIEW_RULES.md`를 끝까지 읽는다.** 판정 기준·오류 유형·출력 형식이 거기 있다. (읽지 않고 시작하면 결과를 쓸 수 없다.)
2. **`data/effects/orders/LITE_RULES.md`를 끝까지 읽는다.** 허용 값(trigger/target/operation/duration)과 확정 규칙이 거기 있다.
3. 이 파일 아래의 ID 블록을 **위에서부터 하나씩** 읽는다. 블록마다 REVIEW_RULES 3장의 순서(원문 조각 나누기 → 조각마다 대응 줄 찾기 → 줄 점검 → 판정)를 **실제로 수행**한다. 코드·키워드 검색으로 자동 판정하지 않는다.
4. ID마다 판정 한 줄을 `data/effects/review/results/REVIEW_011_verdict.csv`에 쓴다 (OK / FIX / ASK).
5. FIX인 ID는 **그 ID의 줄 전체를 고친 버전**으로 `data/effects/review/results/REVIEW_011_fixrows.csv`에 쓴다 (12열 표준 형식, REVIEW_RULES 6장).
6. 제출 전에 REVIEW_RULES 8장의 자체 점검을 한다.
7. `data/effects/PROGRESS.md` 맨 아래에 한 줄 추가하고, 작업 브랜치 `chatgpt-workspace`에만 저장한다(`main`은 읽기 전용). 그다음 **멈추고** 보고한다. 다음 주문서는 사용자가 지시할 때만 시작한다.

- 결과 파일 1: `data/effects/review/results/REVIEW_011_verdict.csv`
- 결과 파일 2: `data/effects/review/results/REVIEW_011_fixrows.csv` (FIX가 하나도 없으면 헤더만 있는 파일)
- 보고 형식(한 줄): `REVIEW_011 완료. ID 30/30, OK a / FIX b / ASK c, 불확실: X0….`
- 이 파일에 있는 ID만 다룬다. 다른 ID·다른 파일의 내용을 가져와 섞지 않는다.

## 줄 표기법
현재 줄은 `r번호 | source_span | trigger | condition | cost | target | operation | value | duration | confidence | note` 순서다. `∅`는 빈칸이다. 원문의 `/`는 카드 위 줄바꿈 자리이므로 문장을 이어서 읽는다.

---

### X00870 | 고대유적지 | 인첸트 | 카드 1장
- 효과문: 슬롯 유닛이 대지속성 유닛이면 지정된 상태 중 하나를 무작위로 3턴간 부여 후 고대유적지 인첸트가 위치한 슬롯의 양쪽으로 해당 인첸트 복사 생성.
- 능력_규칙설명: ★ 중급강화 상태 : AP/HP+2 DP+1. / ★ 코인증여 상태 : 유닛의 코인 수가 2개 증가된다. / ★ 중급행운 상태 : 코인 확률 +30%. / ★ 훈련 상태 : 아군 필드 훈련 상태가 부여된 유닛수만큼 공방체가 증가. / ▶ 네가지 상태 중 한가지 상태가 랜덤하게 부여됩니다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 지정된 상태 중 하나를 무작위로 3턴간 부여 | on_enchant | 슬롯 유닛 대지속성; 중급강화·코인증여·중급행운·훈련 중 랜덤 | ∅ | slot_unit | apply_status | status=랜덤 1(중급강화/코인증여/중급행운/훈련) | n_turns:3 | high | 인첸트1210(Opus)
  - r2 | 슬롯의 양쪽으로 해당 인첸트 복사 생성 | on_enchant | ∅ | ∅ | slot_enchant | create_card | card=고대유적지 복사;destination=양쪽 슬롯 | instant | high | 인첸트1210(Opus)

### X00871 | 디바인파운턴 | 인첸트 | 카드 1장
- 효과문: 아군 적군 필드 유닛 중 디바인파운턴 유지턴 수에서 슬롯 카드의 레벨을 뺀 수치 이상인 레벨의 유닛 전체 파괴.
- 능력_규칙설명: ▶ 해당 인첸트 유지턴과 슬롯 카드의 레벨 차이가 0 또는 음수인 경우 해당 인첸트 효과는 발동하지 않습니다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 레벨의 유닛 전체 파괴 | on_enchant | 레벨 ≥ 유지턴-슬롯 레벨(차이 ≤0이면 미발동) | ∅ | all_allies | destroy | ∅ | instant | high | 인첸트1210(Opus)
  - r2 | 레벨의 유닛 전체 파괴 | on_enchant | ∅ | ∅ | all_enemies | destroy | ∅ | instant | high | 인첸트1210(Opus)

### X00873 | 유령의서재 | 인첸트 | 카드 1장
- 효과문: 슬롯 카드가 마법이면 하급 행운 상태가 3턴간 부여된 레이스 유닛 카드로 교체하고, 슬롯 카드가 유닛이면, 적군 필드 슬롯 1로 유령의서재 인첸트 카드를 이동한다.
- 능력_규칙설명: ★ 하급행운 상태 : 코인 확률 20% 증가. / ★ 레이스 : ●●○, 노화공격, 마법, 3×C3/ 1/ 3.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 하급 행운 상태가 3턴간 부여된 레이스 유닛 카드로 교체 | on_enchant | 슬롯 카드가 마법 | ∅ | slot_card | transform_card | card=레이스 | instant | high | 인첸트1210(Opus)
  - r2 | 하급 행운 상태가 3턴간 부여된 | on_enchant | ∅ | ∅ | slot_card | apply_status | status=하급행운 | n_turns:3 | high | 인첸트1210(Opus)
  - r3 | 적군 필드 슬롯 1로 유령의서재 인첸트 카드를 이동 | on_enchant | 슬롯 카드가 유닛 | ∅ | slot_enchant | move_card | destination=적 1번 슬롯 | instant | high | 인첸트1210(Opus)

### X00874 | 흡혈귀의방 | 인첸트 | 카드 1장
- 효과문: 슬롯 유닛이 암흑 속성이고 일반공격능력이면 흡혈공격/격노 능력을 부여 후 공체+1
- 능력_규칙설명: ★ 흡혈공격 : AP1 이상으로 공격시 상대에게 준 HP 데미지의 50%를(올림) 자신의 HP에 더한다. / ★ 격노 : 방어시 적군 유닛에게 자신이 공격을 받으면 자신의 HP가 깎인 수치만큼 AP 상승.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 흡혈공격격노 능력을 부여 | on_enchant | 슬롯 암흑 일반공격 유닛 | ∅ | slot_unit | grant_skill | skill=흡혈공격,격노 | n_turns:1 | high | 인첸트1210(Opus)
  - r2 | 공체+1 | on_enchant | ∅ | ∅ | slot_unit | modify_stats | ap=+1;hp=+1 | n_turns:1 | high | 인첸트1210(Opus)

### X00875 | 엘레멘탈램프 | 인첸트 | 카드 1장
- 효과문: 슬롯 마법 카드를 아군 핸드 빈 / 공간으로 이동 후 이동한 마법카 / 드의 레벨과 엘레멘탈램프 인첸트 / 의 유지턴 수 합을 영구히 공체로 / 가지는 불의정령을 아군 필드 다 / 음 위치에 소환. 엘레멘탈램프 인 / 첸트를 다음 슬롯으로 이동.
- 능력_규칙설명: 불의정령 : ●○○○○, 일반공격, 마법, ?+3C1/ 1/ ?+2C1.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 슬롯 마법 카드를 아군 핸드 빈공간으로 이동 | on_enchant | 슬롯 카드가 마법 | ∅ | slot_card | move_card | destination=아군 핸드 빈공간 | instant | high | 인첸트1210(Opus)
  - r2 | 불의정령을 아군 필드 다음 위치에 소환 | on_enchant | ∅ | ∅ | next_ally_field_unit | create_card | card=불의정령;ap=hp=마법 레벨+유지턴(영구) | instant | high | 인첸트1210(Opus)
  - r3 | 엘레멘탈램프 인첸트를 다음 슬롯으로 이동 | on_enchant | ∅ | ∅ | slot_enchant | move_card | destination=다음 슬롯 | instant | high | 인첸트1210(Opus)

### X00876 | 비통의강 | 인첸트 | 카드 1장
- 효과문: 슬롯 카드가 마법이면 적 필드 유닛 1은 비통의강 인첸트 유지턴수+1만큼 HP데미지. 슬롯 카드가 유닛이면 비통의강 인첸트 유지턴수+1만큼 AP증가
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 적 필드 유닛 1은 비통의강 인첸트 유지턴수+1만큼 HP데미지 | on_enchant | 슬롯 카드가 마법 | ∅ | enemy_field_unit_1 | deal_damage | hp=유지턴+1 | instant | high | 인첸트1210(Opus)
  - r2 | 비통의강 인첸트 유지턴수+1만큼 AP증가 | on_enchant | 슬롯 카드가 유닛 | ∅ | slot_unit | modify_stats | ap=+(유지턴+1) | n_turns:1 | high | 인첸트1210(Opus)

### X00877 | 호수의안개 | 인첸트 | 카드 1장
- 효과문: 슬롯 유닛의 소속이 미스트캐슬이면 미스틱상태를 호수의안개 인첸트의 유지턴 +1만큼의 지속턴만큼 부여하고 호수의안개 인첸트를 다음 슬롯으로 이동.
- 능력_규칙설명: ★ 미스틱 상태 : 턴 10의 자리 수만큼 공방체 증가, 턴의 1의 자리수 x5 만큼 코인확률 증가.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 미스틱상태를 호수의안개 인첸트의 유지턴 +1만큼의 지속턴만큼 부여 | on_enchant | 슬롯 유닛 미스트캐슬 | ∅ | slot_unit | apply_status | status=미스틱;turns=유지턴+1 | variable_turns | high | 인첸트1210(Opus)
  - r2 | 호수의안개 인첸트를 다음 슬롯으로 이동 | on_enchant | ∅ | ∅ | slot_enchant | move_card | destination=다음 슬롯 | instant | high | 인첸트1210(Opus)

### X00879 | 수색대초소 | 인첸트 | 카드 1장
- 효과문: 슬롯 카드가 숲속성 장비 유닛이면 플라워소드 장착 후 수색대초소 인첸트를 아군 필드 다음 슬롯으로 이동
- 능력_규칙설명: ★ 플라워소드 : =7/ =0 / +2, 코인확률 +10%.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 플라워소드 장착 | on_enchant | 슬롯 숲속성 장비 유닛 | ∅ | slot_unit | equip_card | item=플라워소드 | while_equipped | high | 인첸트1210(Opus)
  - r2 | 수색대초소 인첸트를 아군 필드 다음 슬롯으로 이동 | on_enchant | ∅ | ∅ | slot_enchant | move_card | destination=아군 다음 슬롯 | instant | high | 인첸트1210(Opus)

### X00880 | 나비무덤 | 인첸트 | 카드 1장
- 효과문: 아군 1번 슬롯에 인첸트 카드가 있으면 슬롯 유닛을 버터플라이맨으로 교체
- 능력_규칙설명: ★ 버터플라이맨 : ●, 매료공격, 장비, 2×2C1/ *2/ 1.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 슬롯 유닛을 버터플라이맨으로 교체 | on_enchant | 아군 1번 슬롯에 인첸트 | ∅ | slot_unit | transform_card | card=버터플라이맨 | instant | high | 인첸트1210(Opus)

### X00881 | 난장판 | 인첸트 | 카드 1장
- 효과문: 슬롯 유닛에게 만취상태를 난장판 인첸트 유지턴수만큼 부여하고 현재 난장판 인첸트가 있는 슬롯번호 +1에 해당하는 적 필드 슬롯으로 난장판 인첸트 이동
- 능력_규칙설명: ★ 만취 상태 : AP-3, DP-2, HP+1, 코인확률 +20%.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 만취상태를 난장판 인첸트 유지턴수만큼 부여 | on_enchant | ∅ | ∅ | slot_unit | apply_status | status=만취;turns=유지턴 | variable_turns | high | 인첸트1210(Opus)
  - r2 | 적 필드 슬롯으로 난장판 인첸트 이동 | on_enchant | 적 슬롯 번호=현재+1 | ∅ | slot_enchant | move_card | destination=적 슬롯(현재+1) | instant | high | 인첸트1210(Opus)

### X00883 | 소용돌이망루 | 인첸트 | 카드 1장
- 효과문: 슬롯 대지 속성 유닛은 자신의 유소울만큼 DP감소 후 자신의 유소울을 무소울로, 무소울은 대지속성 유소울로 영구히 변경
- 능력_규칙설명: ▶ 듀얼소울은 1무소울로 변경됩니다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 자신의 유소울만큼 DP감소 | on_enchant | 슬롯 대지 유닛 | ∅ | slot_unit | modify_stats | dp=-유소울 | n_turns:1 | high | 인첸트1210(Opus)
  - r2 | 자신의 유소울을 무소울로, 무소울은 대지속성 유소울로 영구히 변경 | on_enchant | 듀얼소울은 무소울 1 | ∅ | slot_unit | convert_soul | swap=유소울↔무소울(무소울→대지) | permanent | high | 인첸트1210(Opus)

### X00884 | 사막의휴식처 | 인첸트 | 카드 1장
- 효과문: 슬롯 카드가 대지속성 장비 유닛이면 케이브콩 유닛으로 교체
- 능력_규칙설명: ★ 케이브콩 : ●●●●○, 재생능력, 마법, 2-C1/ ▼2-C2/ 6+C4.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 케이브콩 유닛으로 교체 | on_enchant | 슬롯 대지속성 장비 유닛 | ∅ | slot_unit | transform_card | card=케이브콩 | instant | high | 인첸트1210(Opus)

### X00887 | 검은태양 | 인첸트 | 카드 1장
- 효과문: 슬롯카드가 유닛이면 검은태양 인첸트 유지턴 수+2 만큼 HP가 감소하고, 슬롯카드가 마법이면 적 필드 유닛1의 AP가 검은태양 인첸트 유지턴 수 만큼 감소한다.
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 검은태양 인첸트 유지턴 수+2 만큼 HP가 감소 | on_enchant | 슬롯 카드가 유닛 | ∅ | slot_unit | modify_stats | hp=-(유지턴+2) | n_turns:1 | high | 인첸트1210(Opus)
  - r2 | 적 필드 유닛1의 AP가 검은태양 인첸트 유지턴 수 만큼 감소 | on_enchant | 슬롯 카드가 마법 | ∅ | enemy_field_unit_1 | modify_stats | ap=-유지턴 | n_turns:1 | high | 인첸트1210(Opus)

### X00888 | 마녀의실험실 | 인첸트 | 카드 1장
- 효과문: 슬롯 유닛이 위치소속이면 마녀의실험실 카드의 인첸트 유지턴 +1 만큼의 적 필드 유닛에게 인첸트 유지 턴 만큼의 지속시간을 가진 야수화 상태를 부여한다.
- 능력_규칙설명: ★ 야수화 상태 : 야수 능력으로 변경.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 야수화 상태를 부여 | on_enchant | 슬롯 위치 소속; 대상 수=유지턴+1 | ∅ | all_enemies | apply_status | status=야수화;turns=유지턴;count=유지턴+1 | variable_turns | high | 인첸트1210(Opus)

### X00889 | 피로물든다리 | 인첸트 | 카드 1장
- 효과문: 슬롯 유닛을 행동불능시키고 슬롯 유닛 유지비만큼 아군 핸드 카드를 소각한 후, 소각된 카드 수만큼 아군 필드 빈공간 맨 앞에 저주의문신 카드를 소환한다.
- 능력_규칙설명: ★ 저주의문신 : 아군 필드 유닛1 의 공방체 각각으로 적 필드 유닛 1 공방체를 각각 감소시킨다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 슬롯 유닛을 행동불능 | on_enchant | ∅ | ∅ | slot_unit | apply_status | status=행동불능 | n_turns:1 | high | 인첸트1210(Opus)
  - r2 | 슬롯 유닛 유지비만큼 아군 핸드 카드를 소각 | on_enchant | ∅ | ∅ | ally_hand_all | discard_card | count=슬롯 유지비 | instant | high | 인첸트1210(Opus)
  - r3 | 아군 필드 빈공간 맨 앞에 저주의문신 카드를 소환 | on_enchant | 수=소각 수 | ∅ | ally_empty_slot | create_card | card=저주의문신;count=소각 수 | instant | high | 인첸트1210(Opus)

### X00890 | 봉인의장소 | 인첸트 | 카드 1장
- 효과문: 슬롯유닛의 유지비만큼 아군 다음턴 생성 무소울이 증가하고, 슬롯 유닛의 유지비 절반(올림)만큼 적 다음턴 생성 무소울이 감소한다.
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 슬롯유닛의 유지비만큼 아군 다음턴 생성 무소울이 증가 | on_enchant | ∅ | ∅ | own_player | generate_soul | no_soul=+슬롯 유지비;when=다음턴 | n_turns:1 | high | 인첸트1210(Opus)
  - r2 | 적 다음턴 생성 무소울이 감소 | on_enchant | ∅ | ∅ | enemy_player | remove_soul | no_soul=-ceil(슬롯 유지비/2);when=다음턴 | n_turns:1 | high | 인첸트1210(Opus)

### X00891 | 수룡의둥지 | 인첸트 | 카드 1장
- 효과문: 슬롯 유닛이 야수능력이고 레벨과 턴수의 홀짝이 동일하면 해룡의이빨을 장착하고, 레벨과 턴수의 홀짝이 다르면 슬롯야수능력유닛 레벨+1만큼 게임 턴수가 증가한다.
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 해룡의이빨을 장착 | on_enchant | 슬롯 야수; 레벨·턴수 홀짝 같음 | ∅ | slot_unit | equip_card | item=해룡의이빨 | while_equipped | high | 인첸트1210(Opus)
  - r2 | 레벨+1만큼 게임 턴수가 증가 | on_enchant | 홀짝 다름 | ∅ | game | modify_game_turn | turn=+(레벨+1) | instant | high | 인첸트1210(Opus)

### X00892 | 북해의여름 | 인첸트 | 카드 1장
- 효과문: 슬롯 유닛이 아군 적군 필드 유닛 중 최고 레벨이면, 인첸트 유지턴 이하 레벨인 적 필드 유닛에게 일반공격 부여하고, 슬롯유닛 DP+1.
- 능력_규칙설명: ▶ 최고 레벨 유닛이 2이상이면 효과 없음.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 인첸트 유지턴 이하 레벨인 적 필드 유닛에게 일반공격 부여 | on_enchant | 슬롯 유닛이 필드 유일 최고레벨 | ∅ | all_enemies | grant_skill | skill=일반공격 | n_turns:1 | high | 인첸트1210(Opus)
  - r2 | 슬롯유닛 DP+1 | on_enchant | ∅ | ∅ | slot_unit | modify_stats | dp=+1 | n_turns:1 | high | 인첸트1210(Opus)

### X00893 | 혈투의장소 | 인첸트 | 카드 1장
- 효과문: 슬롯 카드가 유닛이면 혈투의장소 / 인첸트 유지턴+1을 유지턴으로 가 / 지는 하급분노상태를 부여하고, / 슬롯 카드가 마법이면 마법카드레 / 벨 만큼의 적 필드 유닛에게 혈투 / 의장소 유지턴+1 만큼의 유지턴으 / 로 하급중독상태를 부여한다.
- 능력_규칙설명: ★ 하급분노 상태 : AP+4, DP-2. / ★ 하급중독 상태 : AP-1, DP-1, HP-1.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 유지턴+1을 유지턴으로 가지는 하급분노상태를 부여 | on_enchant | 슬롯 카드가 유닛 | ∅ | slot_unit | apply_status | status=하급분노;turns=유지턴+1 | variable_turns | high | 인첸트1210(Opus)
  - r2 | 유지턴+1 만큼의 유지턴으로 하급중독상태를 부여 | on_enchant | 슬롯 카드가 마법; 대상 수=마법 레벨 | ∅ | all_enemies | apply_status | status=하급중독;turns=유지턴+1;count=마법 레벨 | variable_turns | high | 인첸트1210(Opus)

### X00894 | 숲의정원 | 인첸트 | 카드 1장
- 효과문: 슬롯 유닛이 엘프 종족이면 유지비가 영구적으로 2 증가하고, 생성 무소울이 1인 아군 백필드 지형 1의 생성 무소울이 영구히 1 증가한다.
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 유지비가 영구적으로 2 증가 | on_enchant | 슬롯 엘프 | ∅ | slot_unit | modify_upkeep | upkeep=+2 | permanent | high | 인첸트1210(Opus)
  - r2 | 생성 무소울이 1인 아군 백필드 지형 1의 생성 무소울이 영구히 1 증가 | on_enchant | ∅ | ∅ | ally_backfield_terrain | generate_soul | no_soul_production=+1;count=1 | permanent | high | 인첸트1210(Opus)

### X00895 | 세알요새 | 인첸트 | 카드 1장
- 효과문: 슬롯 유닛이 특수능력을 보유하고 있으면 임페리얼드럼을 장착하고, 장착한 아이템 레벨만큼 아군필드 유닛 1,2의 공체가 감소한다.
- 능력_규칙설명: ★ 임페리얼드럼 : ●●○○, 일반공격, +1/ +3/ 0 +5%.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 임페리얼드럼을 장착 | on_enchant | 슬롯 유닛 특수능력 보유 | ∅ | slot_unit | equip_card | item=임페리얼드럼 | while_equipped | high | 인첸트1210(Opus)
  - r2 | 아군필드 유닛 1,2의 공체가 감소 | on_enchant | ∅ | ∅ | ally_field_unit_1 | modify_stats | ap=-아이템 레벨;hp=-아이템 레벨 | n_turns:1 | high | 인첸트1210(Opus)
  - r3 | 아군필드 유닛 1,2의 공체가 감소 | on_enchant | ∅ | ∅ | ally_field_unit_2 | modify_stats | ap=-아이템 레벨;hp=-아이템 레벨 | n_turns:1 | high | 인첸트1210(Opus)

### X00896 | 마법사의탑 | 인첸트 | 카드 1장
- 효과문: 슬롯 카드가 마법이면 레벨 만큼 아군 필드 유닛 1 공방체가 각각 감소하고, 슬롯 카드가 유닛이면 레벨만큼 적 필드 유닛 1의 공방이 각각 감소한다.
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 레벨 만큼 아군 필드 유닛 1 공방체가 각각 감소 | on_enchant | 슬롯 카드가 마법 | ∅ | ally_field_unit_1 | modify_stats | ap=dp=hp=-슬롯 레벨 | n_turns:1 | high | 인첸트1210(Opus)
  - r2 | 레벨만큼 적 필드 유닛 1의 공방이 각각 감소 | on_enchant | 슬롯 카드가 유닛 | ∅ | enemy_field_unit_1 | modify_stats | ap=-슬롯 레벨;dp=-슬롯 레벨 | n_turns:1 | high | 인첸트1210(Opus)

### X00897 | 끝없는여행길 | 인첸트 | 카드 1장
- 효과문: 슬롯 카드가 유닛이면 끝없는여행길 인첸트의 유지턴 수만큼 DP 증가하고, 유지턴 수 x2만큼 AP,HP가 증가한다.
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 유지턴 수만큼 DP 증가하고, 유지턴 수 x2만큼 AP,HP가 증가 | on_enchant | 슬롯 카드가 유닛 | ∅ | slot_unit | modify_stats | dp=+유지턴;ap=+유지턴×2;hp=+유지턴×2 | n_turns:1 | high | 인첸트1210(Opus)

### X00898 | 알함브라 | 인첸트 | 카드 1장
- 효과문: 슬롯 유닛의 소속이 사막왕국이면 / 훈련상태와 코인증여 상태를 알함 / 브라 유지턴 수 +1만큼의 유지턴 / 으로 부여하고, 적 필드 유닛 1의 / AP/DP를 알함브라 유지턴 수 +1 / 만큼 감소시킨후 알함브라를 아군 / 필드 2번 슬롯으로 이동시킨다.
- 능력_규칙설명: ★ 훈련 상태 : 아군 필드 훈련 상태가 부여된 유닛수만큼 공방체가 증가. / ★ 코인증여 상태 : 유닛의 코인 수가 2개 증가된다. / ▶ 2번 슬롯으로 이동한 직후에는 발동하지 않음.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 훈련상태와 코인증여 상태를 알함브라 유지턴 수 +1만큼의 유지턴으로 부여 | on_enchant | 슬롯 유닛 사막왕국 소속 | ∅ | slot_unit | apply_status | status=훈련,코인증여;turns=유지턴+1 | variable_turns | high | 인첸트1210(Opus)
  - r2 | 적 필드 유닛 1의APDP를 알함브라 유지턴 수 +1만큼 감소 | on_enchant | ∅ | ∅ | enemy_field_unit_1 | modify_stats | ap=-(유지턴+1);dp=-(유지턴+1) | n_turns:1 | high | 인첸트1210(Opus)
  - r3 | 알함브라를 아군필드 2번 슬롯으로 이동 | on_enchant | 이동 직후 발동 안 함 | ∅ | slot_enchant | move_card | destination=아군 2번 슬롯 | instant | high | 인첸트1210(Opus)

### X00899 | 예배당 | 인첸트 | 카드 1장
- 효과문: 슬롯유닛이 예배당 인첸트의 유지턴 수 이하 레벨일 경우 속박상태를 1턴간 부여하며 적 필드 맨 앞으로 이동하고, 실패할 경우 예배당 인첸트를 적슬롯1로 이동한다.
- 능력_규칙설명: ★ 속박 상태 : 매턴 소울코스트시에 상대 필드 맨뒤로 이동.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 속박상태를 1턴간 부여하며 적 필드 맨 앞으로 이동 | on_enchant | 슬롯 레벨 ≤ 유지턴 | ∅ | slot_unit | apply_status | status=속박 | n_turns:1 | high | 인첸트1210(Opus)
  - r2 | 적 필드 맨 앞으로 이동 | on_enchant | ∅ | ∅ | slot_unit | move_card | destination=적 필드 맨 앞 | instant | high | 인첸트1210(Opus)
  - r3 | 실패할 경우 예배당 인첸트를 적슬롯1로 이동 | on_enchant | 조건 불충족 | ∅ | slot_enchant | move_card | destination=적 1번 슬롯 | instant | high | 인첸트1210(Opus)

### X00900 | 비밀다락방 | 인첸트 | 카드 1장
- 효과문: 슬롯 카드가 마법이면 적 필드 유닛1의 DP를 마법카드의 레벨만큼 감소시키고, 슬롯카드가 유닛이면 적 필드 유닛 1 에게 슬롯 유닛의 유지비만큼 HP 데미지를 준다.
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 적 필드 유닛1의 DP를 마법카드의 레벨만큼 감소 | on_enchant | 슬롯 카드가 마법 | ∅ | enemy_field_unit_1 | modify_stats | dp=-마법 레벨 | n_turns:1 | high | 인첸트1210(Opus)
  - r2 | 적 필드 유닛 1 에게 슬롯 유닛의 유지비만큼 HP 데미지 | on_enchant | 슬롯 카드가 유닛 | ∅ | enemy_field_unit_1 | deal_damage | hp=슬롯 유지비 | instant | high | 인첸트1210(Opus)

### X00901 | 버려진연구소 | 인첸트 | 카드 1장
- 효과문: 슬롯 유닛이 암흑 속성이면 어둑선 상태 2턴간 부여 후 버려진연구소 카드가 적군 필드 1번 슬롯으로 이동. 슬롯 유닛이 암흑 속성 아니면 하급중독상태 2턴간 부여후 적군 필드 1번 슬롯으로 이동.
- 능력_규칙설명: ★ 어딕션 상태 : 자신의 이름 수 만큼 공체 증가, 상태해제시 파괴. / ▶ 상태 해제로 인해 해당 유닛이 파괴, 소멸될 때 보유하고 있는 모든 상태가 삭제됩니다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 어둑선 상태 2턴간 부여 | on_enchant | 슬롯 유닛 암흑 | ∅ | slot_unit | apply_status | status=어딕션 | n_turns:2 | high | 인첸트1210(Opus)
  - r2 | 하급중독상태 2턴간 부여 | on_enchant | 암흑 아님 | ∅ | slot_unit | apply_status | status=하급중독 | n_turns:2 | high | 인첸트1210(Opus)
  - r3 | 적군 필드 1번 슬롯으로 이동 | on_enchant | 양쪽 모두 | ∅ | slot_enchant | move_card | destination=적 1번 슬롯 | instant | high | 인첸트1210(Opus)

### X00903 | 귀족의방 | 인첸트 | 카드 1장
- 효과문: 슬롯 불 속성 마법 카드가 유니크 등급이 아니고, 레벨이 아군 남은 불 유소울 미만이면 동일한 카드 1을 아군 핸드 빈 공간1에 생성.
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 동일한 카드 1을 아군 핸드 빈 공간1에 생성 | on_enchant | 슬롯 불 마법; 유니크 아님; 레벨 < 아군 남은 불 유소울 | ∅ | ally_hand_all | create_card | card=슬롯 마법 복사;destination=아군 핸드 빈공간 | instant | high | 인첸트1210(Opus)

### X00904 | 피닉스의둥지 | 인첸트 | 카드 1장
- 효과문: 슬롯 마법 카드의 이름 수를 영구히 공체로 가지고 슬롯 마법 카드의 레벨을 영구히 레벨(유소울)로 가지는 피닉스 카드로 슬롯 마법 카드를 교체.
- 능력_규칙설명: ★ 피닉스 : (●●○○○), 재생능력, 야수, 5+C3/ 0/ 7. / ▶ 교체되는 피닉스 유닛 레벨은 모두 유소울 (유지비 없음).
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 피닉스 카드로 슬롯 마법 카드를 교체 | on_enchant | 슬롯 카드가 마법 | ∅ | slot_card | transform_card | card=피닉스;ap=hp=마법 이름수(영구);level=마법 레벨(유소울) | instant | high | 인첸트1210(Opus)

### X00906 | 리자드서식지 | 인첸트 | 카드 1장
- 효과문: 슬롯 유닛이 리자드 종족이면, 동일한 유닛 1을 아군 필드 다음 위치에 소환한 후 슬롯 리자드 종족 유닛에게 중급불안정 상태를 2턴간 부여한다.
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 동일한 유닛 1을 아군 필드 다음 위치에 소환 | on_enchant | 슬롯 리자드 종족 | ∅ | next_ally_field_unit | create_card | card=슬롯 유닛 복사 | instant | high | 인첸트1210(Opus)
  - r2 | 중급불안정 상태를 2턴간 부여 | on_enchant | ∅ | ∅ | slot_unit | apply_status | status=중급불안정 | n_turns:2 | high | 인첸트1210(Opus)
