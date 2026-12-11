# REVIEW_087 — 효과 39개 재검수 (X05815 ~ X05857, 종류: 마법)

이 작업은 **이미 만들어진 효과 표를 원문과 다시 대조해 틀린 곳을 찾는 일**이다. 새로 분류하는 일이 아니다. 이전 맥락은 없다고 생각하고 아래 순서를 **번호대로** 따른다.

## 순서
1. **`data/effects/review/REVIEW_RULES.md`를 끝까지 읽는다.** 판정 기준·오류 유형·출력 형식이 거기 있다. (읽지 않고 시작하면 결과를 쓸 수 없다.)
2. **`data/effects/orders/LITE_RULES.md`를 끝까지 읽는다.** 허용 값(trigger/target/operation/duration)과 확정 규칙이 거기 있다.
3. 이 파일 아래의 ID 블록을 **위에서부터 하나씩** 읽는다. 블록마다 REVIEW_RULES 3장의 순서(원문 조각 나누기 → 조각마다 대응 줄 찾기 → 줄 점검 → 판정)를 **실제로 수행**한다. 코드·키워드 검색으로 자동 판정하지 않는다.
4. ID마다 판정 한 줄을 `data/effects/review/results/REVIEW_087_verdict.csv`에 쓴다 (OK / FIX / ASK).
5. FIX인 ID는 **그 ID의 줄 전체를 고친 버전**으로 `data/effects/review/results/REVIEW_087_fixrows.csv`에 쓴다 (12열 표준 형식, REVIEW_RULES 6장).
6. 제출 전에 REVIEW_RULES 8장의 자체 점검을 한다.
7. `data/effects/PROGRESS.md` 맨 아래에 한 줄 추가하고, 작업 브랜치 `chatgpt-workspace`에만 저장한다(`main`은 읽기 전용). 그다음 **멈추고** 보고한다. 다음 주문서는 사용자가 지시할 때만 시작한다.

- 결과 파일 1: `data/effects/review/results/REVIEW_087_verdict.csv`
- 결과 파일 2: `data/effects/review/results/REVIEW_087_fixrows.csv` (FIX가 하나도 없으면 헤더만 있는 파일)
- 보고 형식(한 줄): `REVIEW_087 완료. ID 39/39, OK a / FIX b / ASK c, 불확실: X0….`
- 이 파일에 있는 ID만 다룬다. 다른 ID·다른 파일의 내용을 가져와 섞지 않는다.

## 줄 표기법
현재 줄은 `r번호 | source_span | trigger | condition | cost | target | operation | value | duration | confidence | note` 순서다. `∅`는 빈칸이다. 원문의 `/`는 카드 위 줄바꿈 자리이므로 문장을 이어서 읽는다.

---

### X05815 | 파이널어택 | 마법 | 카드 1장
- 효과문: 아군 필드 "기가스XG" 존재시, 적 / 필드 유닛 1부터 HP 단계별 7 데 / 미지. ("기가스XG"가 "시그마캐논 / 포" 장착시 데미지 두배 증가.) / ※ 아군 필드 "기가스XG" 없으면, / 아군 소각장의 "기가스XG"1 아군 / 필드 빈공간에 이동하고 "파이널 / 퓨전"1 아군 핸드 빈공간에 이동.
- 능력_규칙설명: ▶ "기가스XG"는 울티밋퓨전 마법을 사용하여 확보할 수 있습니다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 적 필드 유닛 1부터 HP 단계별 7 데 / 미지. | activated | 아군 필드 기가스XG 존재 | ∅ | enemy_field_unit_1 | deal_damage | HP 단계별=7 | instant | high | ∅
  - r2 | ("기가스XG"가 "시그마캐논 / 포" 장착시 데미지 두배 증가.) | activated | 아군 필드 기가스XG가 시그마캐논포 장착 | ∅ | enemy_field_unit_1 | deal_damage | HP 단계별=14 | instant | medium | ∅
  - r3 | 아군 소각장의 "기가스XG"1 아군 / 필드 빈공간에 이동하고 | activated | 아군 필드 기가스XG 없음 | ∅ | ally_discard_pile | move_card | 기가스XG1→아군 필드 빈공간 | instant | medium | ∅
  - r4 | "파이널 / 퓨전"1 아군 핸드 빈공간에 이동. | activated | 아군 필드 기가스XG 없음 | ∅ | ally_discard_pile | move_card | 파이널퓨전1→아군 핸드 빈공간 | instant | medium | ∅

### X05816 | 숙명 | 마법 | 카드 1장
- 효과문: 적 필드 유닛 1, 2에게 랭크결박 상태를 2턴간 부여한 후, 아군 필드 유닛 전체의 AP/HP를 적 필드 상태없는 유닛 수만큼 증가. / ◇ 디스인첸트 카드
- 능력_규칙설명: ▶ 디스인첸트 카드 : 디스인첸트 카드가 필드에 존재 시, 인첸트 발동 페이즈에 해당 디스인첸트 카드 수만큼 아군적군 필드 각각의 첫번째 인첸트부터 순서대로 인첸트 카드가 파괴됩니다. / ex) 디스인첸트 카드 1장당, 아군 필드 1장, 적군 필드 1장의 인첸트 파괴. / ▶ 디스인첸트 종류 : 암흑(매직블랙홀/킬링타임/복수의준비), 불(파이어플래쉬/화룡의분노/연행), 물(스펠카운터/프로즌노바/청사의시선), 숲(이그조스트리/그룹차징/숨막히는공격), 금속(성직자암살/불가침조약/숙명), 대지(회오리장막/지축변경/사막의감시), 빛(천계의심판/그리핀출몰/고귀한생명) / ★ 랭크결박 상태 : 상태 부여된 유닛의 랭크에 따라 AP 감소 후 일반공격기술 부여. / N랭크, 랭크없음 : AP 감소없음. / C랭크 : AP-1. / B랭크 : AP-2. / A랭크 : AP-3. / S랭크 : AP-4.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 적 필드 유닛 1, 2에게 랭크결박 상태를 2턴간 부여한 후 | activated | ∅ | ∅ | enemy_field_unit_1 | apply_status | 랭크결박 | n_turns:2 | high | ∅
  - r2 | 적 필드 유닛 1, 2에게 랭크결박 상태를 2턴간 부여한 후 | activated | ∅ | ∅ | enemy_field_unit_2 | apply_status | 랭크결박 | n_turns:2 | high | ∅
  - r3 | 아군 필드 유닛 전체의 AP/HP를 적 필드 상태없는 유닛 수만큼 증가. | activated | ∅ | ∅ | all_allies | modify_stats | AP/HP+=적 필드 상태 없는 유닛 수 | n_turns:1 | medium | ∅

### X05817 | 거인의고행 | 마법 | 카드 1장
- 효과문: 아군 필드 최고레벨 유닛 1을 파 / 괴한 후, 적 필드 맨앞 유닛 1을 / "풍화"로 교체하고, 맨뒤 유닛 1 / 을 "공중낙석"으로 교체한다. / ※ 아군 필드 최고레벨 유닛 1이 / 자이언트 종족이면 파괴하지 않 / 고 행동불능 시킨다.
- 능력_규칙설명: ★ 풍화 : 적 필드 유닛 전체 DP -2. / ★ 공중낙석 : 적 필드 유닛 전체에게 물리데미지 3. / ▶ 파괴 : 해당 카드 소각장 이동, HP=0 처리이므로 ▲*HP는 파괴 안됨. / ▶ 적 필드 유닛이 1만 존재시엔 "풍화"로 교체
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 아군 필드 최고레벨 유닛 1을 파괴한 후 | activated | ∅ | ∅ | ally_field_unit_1 | destroy | 파괴 | instant | high | 최고레벨
  - r2 | 적 필드 맨앞 유닛 1을 "풍화"로 교체하고 | activated | ∅ | ∅ | enemy_field_unit_1 | transform_card | 풍화 | instant | high | ∅
  - r3 | 맨뒤 유닛 1을 "공중낙석"으로 교체한다. | activated | ∅ | ∅ | last_enemy_field_unit | transform_card | 공중낙석 | instant | high | ∅
  - r4 | 아군 필드 최고레벨 유닛 1이 자이언트 종족이면 파괴하지 않고 행동불능 시킨다. | activated | 아군 최고레벨 유닛1이 자이언트 종족 | ∅ | ally_field_unit_1 | apply_status | 행동불능 | n_turns:1 | medium | 파괴 대신 행동불능

### X05818 | 사막의감시 | 마법 | 카드 1장
- 효과문: 아군 LP가 1이 되고, 변경된 LP 수치의 절대값+1만큼 아군 필드 유닛 1,2의 AP/HP가 최대 6)까지 증가한다. / ◇ 디스인첸트 카드
- 능력_규칙설명: ▶ LP는 랜드포인트를 뜻하며, 지형을 올릴 수 있는 포인트입니다. / ▶ 디스인첸트 카드 : 디스인첸트 카드가 필드에 존재 시, 인첸트 발동 페이즈에 해당 디스인첸트 카드 수만큼 아군적군 필드 각각의 첫번째 인첸트부터 순서대로 인첸트 카드가 파괴됩니다. / ex) 디스인첸트 카드 1장당, 아군 필드 1장, 적군 필드 1장의 인첸트 파괴. / ▶ 디스인첸트 종류 : 암흑(매직블랙홀/킬링타임/복수의준비), 불(파이어플래쉬/화룡의분노/연행), 물(스펠카운터/프로즌노바/청사의시선), 숲(이그조스트리/그룹차징/숨막히는공격), 금속(성직자암살/불가침조약/숙명), 대지(회오리장막/지축변경/사막의감시), 빛(천계의심판/그리핀출몰/고귀한생명)
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 아군 LP가 1이 되고, 변경된 LP 수치의 절대값+1만큼 아군 필드 유닛 1,2의 AP/HP가 최대 6)까지 증가한다. | activated | ∅ | ∅ | own_player | modify_lp | LP=1 | instant | high | ∅
  - r2 | 아군 LP가 1이 되고, 변경된 LP 수치의 절대값+1만큼 아군 필드 유닛 1,2의 AP/HP가 최대 6)까지 증가한다. | activated | ∅ | ∅ | ally_field_unit_1 | modify_stats | AP/HP+=min(¦LP 변경량¦+1,6) | n_turns:1 | medium | ∅
  - r3 | 아군 LP가 1이 되고, 변경된 LP 수치의 절대값+1만큼 아군 필드 유닛 1,2의 AP/HP가 최대 6)까지 증가한다. | activated | ∅ | ∅ | ally_field_unit_2 | modify_stats | AP/HP+=min(¦LP 변경량¦+1,6) | n_turns:1 | medium | ∅

### X05819 | 아르고나비스 | 마법 | 카드 1장
- 효과문: 아군/적군 핸드 유닛1의 유지비를 / 최소 1레벨까지 영구히 제거하고 / 하급열사 상태를 2턴간 부여한 뒤 / 제거된 유지비 수 합 절반(올림) / 만큼 아군 필드 유닛 1의 AP/HP / 가 증가시킨다. (대상이 무속성이 / 면 하급열사 대신 중급열사 부여)
- 능력_규칙설명: ★ 하급 열사 : 매턴 시작시, 자신의 속성 유소울 1을 유지비 1로 변경. / ★ 중급 열사 상태 : 상태 발동시, NCS,유소울 1을 제거하고, 유지비를 1증가시킨 후 DP를 1 감소시킨다. / ▶ 유지비 : ○으로 표시, 소울코스트마다 유지비만큼 무소울 지불, 남은 소울 부족시 대신 덱/라이프 소모.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 아군/적군 핸드 유닛1의 유지비를 최소 1레벨까지 영구히 제거하고 | activated | ∅ | ∅ | ally_hand_unit_one | modify_upkeep | 유지비 제거;최소 1레벨 유지 | permanent | medium | ∅
  - r2 | 아군/적군 핸드 유닛1의 유지비를 최소 1레벨까지 영구히 제거하고 | activated | ∅ | ∅ | enemy_hand_unit_one | modify_upkeep | 유지비 제거;최소 1레벨 유지 | permanent | medium | ∅
  - r3 | 하급열사 상태를 2턴간 부여한 뒤 | activated | 대상이 무속성이 아니면 | ∅ | ally_hand_unit_one | apply_status | 하급열사 | n_turns:2 | medium | ∅
  - r4 | 하급열사 대신 중급열사 부여 | activated | 대상이 무속성 | ∅ | ally_hand_unit_one | apply_status | 중급열사 | n_turns:2 | medium | ∅
  - r5 | 제거된 유지비 수 합 절반(올림)만큼 아군 필드 유닛 1의 AP/HP가 증가시킨다. | activated | ∅ | ∅ | ally_field_unit_1 | modify_stats | AP/HP+=ceil(제거된 유지비 합/2) | n_turns:1 | medium | ∅

### X05820 | 고귀한생명 | 마법 | 카드 1장
- 효과문: 아군 필드 "고귀한생명" 마법 1을 제외한 마법 카드 1의 레벨 이상인 적 필드 유닛 1을 파괴한 후, 해당 마법 카드 1을 "홀리레인"으로 교체한다. / ◇ 디스인첸트 카드
- 능력_규칙설명: ▶ 디스인첸트 카드 : 디스인첸트 카드가 필드에 존재 시, 인첸트 발동 페이즈에 해당 디스인첸트 카드 수만큼 아군적군 필드 각각의 첫번째 인첸트부터 순서대로 인첸트 카드가 파괴됩니다. / ex) 디스인첸트 카드 1장당, 아군 필드 1장, 적군 필드 1장의 인첸트 파괴. / ▶ 디스인첸트 종류 : 암흑(매직블랙홀/킬링타임/복수의준비), 불(파이어플래쉬/화룡의분노/연행), 물(스펠카운터/프로즌노바/청사의시선), 숲(이그조스트리/그룹차징/숨막히는공격), 금속(성직자암살/불가침조약/숙명), 대지(회오리장막/지축변경/사막의감시), 빛(천계의심판/그리핀출몰/고귀한생명) / ★ 홀리레인 마법 : 아군 필드 유닛 전체 HP+1, 적 필드 유닛 전체 HP-1.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 아군 필드 "고귀한생명" 마법 1을 제외한 마법 카드 1의 레벨 이상인 적 필드 유닛 1을 파괴한 후 | activated | 대상 레벨≥아군 필드 고귀한생명 제외 마법 카드1 레벨 | ∅ | enemy_field_unit_1 | destroy | 파괴 | instant | medium | ∅
  - r2 | 해당 마법 카드 1을 "홀리레인"으로 교체한다. | activated | ∅ | ∅ | slot_card | transform_card | 홀리레인 | instant | medium | 아군 필드 마법 카드1

### X05822 | 운명의물레 | 마법 | 카드 1장
- 효과문: 아군 필드 아바타 종족 유닛 1을 파괴한 후, 무소울을 1 생성하는 아군 백필드 맨 뒤 지형 1을 "파라다이스" 지형으로 교체한다.
- 능력_규칙설명: ▶ 무소울을 1 생성하는 지형이 없는 경우 효과 없음.▶ 지형의 생성 무소울은 우측하단의 원안에 표시됩니다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 아군 필드 아바타 종족 유닛 1을 파괴한 후 | activated | ∅ | ∅ | ally_field_unit_1 | destroy | 파괴 | instant | high | ∅
  - r2 | 무소울을 1 생성하는 아군 백필드 맨 뒤 지형 1을 "파라다이스" 지형으로 교체한다. | activated | 무소울 생성1 지형 존재 | ∅ | ally_backfield_terrain | transform_card | 무소울 생성1 지형→파라다이스 | instant | medium | ∅

### X05823 | 바다의숨결 | 마법 | 카드 1장
- 효과문: 아군 핸드, 필드에 위치한 아바타 / 종족 유닛 전체의 AP/HP를 아군 / 백필드 지형의 속성 종류 수만큼 / 증가시킨다.
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 아군 핸드, 필드에 위치한 아바타 종족 유닛 전체의 AP/HP를 아군 백필드 지형의 속성 종류 수만큼 증가시킨다. | activated | ∅ | ∅ | all_allies | modify_stats | AP/HP+=아군 백필드 지형 속성 종류 수 | n_turns:1 | medium | 핸드/필드 아바타 종족

### X05824 | 과거의추억 | 마법 | 카드 1장
- 효과문: 아군 필드 아바타 종족 유닛 전체 / 에게 백딩어택 기술을 부여한 후, / 아군 핸드, 필드에 위치한 아바타 / 종족 유닛 전체의 HP를 영구히 1 / 증가시킨다.
- 능력_규칙설명: ★ 밴딩어택 : AP 1 이상 공격시 자신과 종족이 같은 아군 핸드, 필드 유닛 전체는 AP/HP+1(자신제외)
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 아군 필드 아바타 종족 유닛 전체 / 에게 백딩어택 기술을 부여한 후, | activated | ∅ | ∅ | all_allies | grant_skill | 밴딩어택 | n_turns:1 | medium | ∅
  - r2 | 아군 핸드, 필드에 위치한 아바타 / 종족 유닛 전체의 HP를 영구히 1 / 증가시킨다. | activated | ∅ | ∅ | all_allies | modify_stats | HP+1 | permanent | high | ∅

### X05825 | 현재의기억 | 마법 | 카드 1장
- 효과문: 아군 핸드 아바타 종족 유닛 1의 / 특수기술을 아군 필드 유닛 전체 / 에게 부여한 후, 부여된 특수기술 / 이 일반공격일 경우 적 필드 유닛 / 1을 소멸시킨다.
- 능력_규칙설명: ▶ 소멸 : 해당 카드 소각장 이동.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 아군 핸드 아바타 종족 유닛 1의 특수기술을 아군 필드 유닛 전체에게 부여한 후 | activated | ∅ | ∅ | all_allies | grant_skill | 아군 핸드 아바타 유닛1의 특수기술 | n_turns:1 | medium | ∅
  - r2 | 부여된 특수기술이 일반공격일 경우 적 필드 유닛1을 소멸시킨다. | activated | 부여된 특수기술=일반공격 | ∅ | enemy_field_unit_1 | destroy | 소멸 | instant | high | ∅

### X05828 | 집사심문 | 마법 | 카드 1장
- 효과문: 적 필드 유닛 중 AP가 동일한 유 / 닛이 2이상일 경우, AP가 동일한 / 유닛 1,2의 AP/DP/HP를 1로 변 / 경한다.
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 적 필드 유닛 중 AP가 동일한 유닛이 2이상일 경우, AP가 동일한 유닛 1,2의 AP/DP/HP를 1로 변경한다. | activated | 적 필드 AP 동일 유닛 2 이상 | ∅ | enemy_field_unit_1 | set_stats | AP=1;DP=1;HP=1 | instant | medium | ∅
  - r2 | 적 필드 유닛 중 AP가 동일한 유닛이 2이상일 경우, AP가 동일한 유닛 1,2의 AP/DP/HP를 1로 변경한다. | activated | 적 필드 AP 동일 유닛 2 이상 | ∅ | enemy_field_unit_2 | set_stats | AP=1;DP=1;HP=1 | instant | medium | ∅

### X05829 | 죽음의지휘 | 마법 | 카드 1장
- 효과문: 아군 핸드 / 필드 유닛 전체의 체 / 력 코인을 모두 제거한 후 코인이 / 제거된 유닛 수만큼 적 필드 유닛 / 1,2,3 각각 AP를 최대 0까지 감소.
- 능력_규칙설명: ▶ 핸드 유닛의 코인 변동은 필드에 소환된 후 다음턴 소울코스트시까지 유지됩니다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 아군 핸드 / 필드 유닛 전체의 체 / 력 코인을 모두 제거한 후 | activated | ∅ | ∅ | ally_hand_all | modify_coin | HP 코인 전체 제거 | instant | medium | 필드 유닛 포함
  - r2 | 아군 핸드 / 필드 유닛 전체의 체 / 력 코인을 모두 제거한 후 | activated | ∅ | ∅ | enemy_field_unit_1 | modify_stats | AP-=코인 제거된 아군 유닛 수;최대 0 | n_turns:1 | medium | ∅
  - r3 | 아군 핸드 / 필드 유닛 전체의 체 / 력 코인을 모두 제거한 후 | activated | ∅ | ∅ | enemy_field_unit_2 | modify_stats | AP-=코인 제거된 아군 유닛 수;최대 0 | n_turns:1 | medium | ∅
  - r4 | 아군 핸드 / 필드 유닛 전체의 체 / 력 코인을 모두 제거한 후 | activated | ∅ | ∅ | enemy_field_unit_3 | modify_stats | AP-=코인 제거된 아군 유닛 수;최대 0 | n_turns:1 | medium | ∅

### X05830 | 검게물든날개 | 마법 | 카드 1장
- 효과문: 아군 필드 암흑 속성인 엔젤 종족 / 유닛 전체에게 스피시즈 상태를 / 2턴간 부여한 후, 아군 필드 암흑 / 속성이 아닌 엔젤 종족 유닛 전체 / 에게 중급강화 상태를 2턴간 부여 / 하고 암흑 속성으로 영구히 교체.
- 능력_규칙설명: ★ 스피시즈 상태 : 아군 필드, 핸드 유닛 중 자신과 같은 종족 유닛 수(자신 포함)에 따라 공방체 증가. / 유닛1 : AP+1 / 유닛2 : AP+1, HP+1 / 유닛3 : AP+1, DP+1, HP+1 / 유닛4 : AP+2, DP+1, HP+1 / 유닛5 : AP+2, DP+1, HP+2 / 유닛6 : AP+2, DP+2, HP+2 / 유닛7 : AP+3, DP+2, HP+2 / 유닛8 : AP+3, DP+2, HP+3 / 유닛9 : AP+3, DP+3, HP+3 / 유닛10 : AP+4, DP+3, HP+3 / ★ 중급강화 상태 : AP/HP+2 DP+1
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 아군 필드 암흑 속성인 엔젤 종족 유닛 전체에게 스피시즈 상태를 2턴간 부여한 후 | activated | ∅ | ∅ | all_allies | apply_status | 스피시즈 | n_turns:2 | medium | 암흑 엔젤
  - r2 | 아군 필드 암흑속성이 아닌 엔젤 종족 유닛 전체에게 중급강화 상태를 2턴간 부여하고 | activated | ∅ | ∅ | all_allies | apply_status | 중급강화(AP/HP+2;DP+1) | n_turns:2 | medium | 비암흑 엔젤
  - r3 | 암흑 속성으로 영구히 교체. | activated | ∅ | ∅ | all_allies | change_attribute | 암흑 | permanent | medium | 비암흑 엔젤

### X05831 | 페이보우 | 마법 | 카드 1장
- 효과문: 적필드 유닛 1,2,3의 HP 합 절반 / (올림)만큼 적 필드 유닛 1부터 / 방체 단계별 데미지를 준다. / ※ 아군 필드 유닛이 모두 비율로 / 소속이면 마법 대상을 적 필드 유 / 닛 전체로 변경한다.
- 능력_규칙설명: ▶ 방체 단계별데미지 : 최대 0까지 방체 단계별 감소, DP 수치 따라 데미지 가감.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 적필드 유닛 1,2,3의 HP 합 절반(올림)만큼 적 필드 유닛 1부터 방체 단계별 데미지를 준다. | activated | ∅ | ∅ | enemy_field_unit_1 | deal_damage | 방체 단계별=ceil(적 유닛1~3 HP 합/2) | instant | medium | ∅
  - r2 | 마법 대상을 적 필드 유닛 전체로 변경한다. | activated | 아군 필드 유닛이 모두 비율로 소속 | ∅ | all_enemies | deal_damage | 방체 단계별=ceil(적 유닛1~3 HP 합/2) | instant | medium | ∅

### X05832 | 까마귀변신 | 마법 | 카드 1장
- 효과문: 아군 필드 위치 소속 유닛 수가 / 1이하면 "이블크로우", 2이상이 / 면 "이블크로우N" 유닛을 아군 / 핸드 위치 소속 유닛 수만큼 아 / 군 필드 다음 위치에 소환한다.
- 능력_규칙설명: ★ 이블크로우 : 약화공격, 5+2C1 / 0-2C1 / 5 / ★ 이블크로우N : 약화공격, 5+3C1 / 0-3C1 / 5, 섀도우펌핑/오라 능력 보유 / ☆ 섀도우펌핑(●●, 연속사용시 사용소울 증가) : 해당 유닛과 동일한 소속의 아군 필드 유닛 수(자신 제외)만큼 자신의 공체 증가 / ☆ 섀도우오라(●●●) : 자신의 레벨만큼 적 필드 유닛 1,2,3은 AP/DP 감소 후 자신 파괴. / ☆ 상성카드 : 그레이위치, 붉은매, 마녀의비약, 홍과. / 그레이위치 → 이블크로우 : AP/HP+2, DP+1, AC+1. / 이블크로우 → 그레이위치 : AP/HP+2, DP+1, AC+1. / 붉은매 → 이블크로우 : AP/HP+2, DP+1, AC+1. / 마녀의비약 장착시 : AP/HP+2, DC-1. / 홍과 장착시 : AP/HP+2, DC-1.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 아군 필드 위치 소속 유닛 수가 1이하면 "이블크로우", 2이상이면 "이블크로우N" 유닛을 아군 핸드 위치 소속 유닛 수만큼 아군 필드 다음 위치에 소환한다. | activated | ∅ | ∅ | next_ally_field_unit | summon_rule | 위치 유닛 수≤1:이블크로우;≥2:이블크로우N;소환 수=아군 핸드 위치 소속 유닛 수 | instant | medium | 다음 위치
  - r2 | 상성카드 : 그레이위치, 붉은매, 마녀의비약, 홍과. | activated | ∅ | ∅ | all_allies | none | ∅ | instant | medium | 상성 카드 목록 설명; 기간정리1210:R4b

### X05833 | 선상연회 | 마법 | 카드 1장
- 효과문: 아군 핸드 3, 4레벨 유닛 수만큼 / 적 필드 3, 4레벨 유닛을 뒤에서 / 부터 적 핸드 빈공간으로 이동시 / 킨 후 (빈공간 없으면 이동안함) / 아군 필드 3, 4레벨 유닛의 레벨 / 합만큼 적 필드 유닛 1부터 방체 / 단계별 데미지를 준다.
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 아군 핸드 3,4레벨 유닛 수만큼 적 필드 3,4레벨 유닛을 뒤에서부터 적 핸드 빈공간으로 이동시킨 후 | activated | 적 핸드 빈공간 존재 | ∅ | all_enemies | move_card | 적 핸드 빈공간;대상 레벨3~4;수=아군 핸드 3~4레벨 유닛 수;뒤에서부터 | instant | medium | ∅
  - r2 | 아군 필드 3,4레벨 유닛의 레벨 합만큼 적 필드 유닛1부터 방체 단계별 데미지를 준다. | activated | ∅ | ∅ | enemy_field_unit_1 | deal_damage | 방체 단계별=아군 필드 3~4레벨 유닛 레벨 합 | instant | medium | ∅

### X05834 | 정령의호수 | 마법 | 카드 1장
- 효과문: 아군핸드 엘레멘탈 종족유닛1 "정 / 령의서클릿"으로 교체, 해당 유닛 / 속성 물이면 아군 필드 유닛1, 2, / 3의 AP/HP 3 증가, 불이면 적 필 / 드 유닛 1, 2, 3의 AP/HP 2 감소. / ※ 대상 유닛이 "냉염의정령"이 / 면 아군 1, 2, 3의 AP/HP 3 증가, / 적 1, 2, 3의 AP/HP 2감소.
- 능력_규칙설명: ★ 정령의서클릿 : 화염공격기술부여, +3 / 0 / +2 -10%. / ★ 냉염의정령 : 4+C2 / *0 / 6
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 아군핸드 엘레멘탈 종족유닛1 "정 / 령의서클릿"으로 교체 | activated | ∅ | ∅ | ally_hand_unit_one | transform_card | 정령의서클릿 | instant | medium | ∅
  - r2 | 해당 유닛 / 속성 물이면 아군 필드 유닛1, 2, / 3의 AP/HP 3 증가 | activated | 대상 속성=물 | ∅ | ally_field_unit_1 | modify_stats | AP+3;HP+3 | n_turns:1 | medium | ∅
  - r3 | 해당 유닛 / 속성 물이면 아군 필드 유닛1, 2, / 3의 AP/HP 3 증가 | activated | 대상 속성=물 | ∅ | ally_field_unit_2 | modify_stats | AP+3;HP+3 | n_turns:1 | medium | ∅
  - r4 | 해당 유닛 / 속성 물이면 아군 필드 유닛1, 2, / 3의 AP/HP 3 증가 | activated | 대상 속성=물 | ∅ | ally_field_unit_3 | modify_stats | AP+3;HP+3 | n_turns:1 | medium | ∅
  - r5 | 불이면 적 필 / 드 유닛 1, 2, 3의 AP/HP 2 감소. | activated | 대상 속성=불 | ∅ | enemy_field_unit_1 | modify_stats | AP-2;HP-2 | n_turns:1 | medium | ∅
  - r6 | 불이면 적 필 / 드 유닛 1, 2, 3의 AP/HP 2 감소. | activated | 대상 속성=불 | ∅ | enemy_field_unit_2 | modify_stats | AP-2;HP-2 | n_turns:1 | medium | ∅
  - r7 | 불이면 적 필 / 드 유닛 1, 2, 3의 AP/HP 2 감소. | activated | 대상 속성=불 | ∅ | enemy_field_unit_3 | modify_stats | AP-2;HP-2 | n_turns:1 | medium | ∅
  - r8 | ※ 대상 유닛이 "냉염의정령"이 / 면 아군 1, 2, 3의 AP/HP 3 증가, | activated | 대상 유닛=냉염의정령 | ∅ | ally_field_unit_1 | modify_stats | AP+3;HP+3 | n_turns:1 | medium | ∅
  - r9 | ※ 대상 유닛이 "냉염의정령"이 / 면 아군 1, 2, 3의 AP/HP 3 증가, | activated | 대상 유닛=냉염의정령 | ∅ | ally_field_unit_2 | modify_stats | AP+3;HP+3 | n_turns:1 | medium | ∅
  - r10 | ※ 대상 유닛이 "냉염의정령"이 / 면 아군 1, 2, 3의 AP/HP 3 증가, | activated | 대상 유닛=냉염의정령 | ∅ | ally_field_unit_3 | modify_stats | AP+3;HP+3 | n_turns:1 | medium | ∅
  - r11 | 적 1, 2, 3의 AP/HP 2감소. | activated | 대상 유닛=냉염의정령 | ∅ | enemy_field_unit_1 | modify_stats | AP-2;HP-2 | n_turns:1 | medium | ∅
  - r12 | 적 1,2,3의 AP/HP 2감소. | activated | 대상 유닛=냉염의정령 | ∅ | enemy_field_unit_2 | modify_stats | AP-2;HP-2 | n_turns:1 | medium | ∅
  - r13 | 적 1,2,3의 AP/HP 2감소. | activated | 대상 유닛=냉염의정령 | ∅ | enemy_field_unit_3 | modify_stats | AP-2;HP-2 | n_turns:1 | medium | ∅

### X05835 | 베어폼 | 마법 | 카드 1장
- 효과문: 아군 필드 유닛 1,2에게 트랜스폼 / 상태를 2턴간 부여한다. / ※ 아군 필드 유닛이 모두 드루이 / 드 소속이면, 트랜스폼 상태 부여 / 턴이 2턴 증가한다.
- 능력_규칙설명: ★ 트랜스폼 상태 : 자신의 유소울 수+1만큼 AP 증가, 무소울 수만큼 HP 증가
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 아군 필드 유닛 1,2에게 트랜스폼 상태를 2턴간 부여한다. | activated | ∅ | ∅ | ally_field_unit_1 | apply_status | 트랜스폼(AP+=유소울+1;HP+=무소울) | n_turns:2 | high | ∅
  - r2 | 아군 필드 유닛 1,2에게 트랜스폼 상태를 2턴간 부여한다. | activated | ∅ | ∅ | ally_field_unit_2 | apply_status | 트랜스폼(AP+=유소울+1;HP+=무소울) | n_turns:2 | high | ∅
  - r3 | 트랜스폼 상태 부여 턴이 2턴 증가한다. | activated | 아군 필드 유닛이 모두 드루이드 소속 | ∅ | ally_field_unit_1 | modify_enchant_duration | 트랜스폼 지속턴+2 | instant | medium | ∅

### X05836 | 거래완료 | 마법 | 카드 1장
- 효과문: 아군 필드 브로커/콜렉터 소속 유 / 닛 존재시, 적 핸드 카드 수와 레 / 벨이 같은 적 필드 유닛 1,2에게 / 1만SP를 장착하여, 아군 필드 맨 / 뒤에 행동불능으로 이동. / ※ 실패시 아군 필드 브로커/콜렉 / 터 유닛 1에게 재력충만 상태를 / 3턴간 부여한다.
- 능력_규칙설명: ▶ 조건에 해당하는 적 필드 유닛이 아이템을 장착하고 있는 경우 아군 필드로 이동하지 않습니다. / ▶ 아군 필드로 이동한 유닛이 없는 경우 실패로 판단합니다. / ★ 재력충만 상태 : 아군 소각장 SP/보석 카드 수 만큼 최대 10까지 AP/HP 증가. 상태 보유 유닛이 SP/보석카드 장착시 코인확률 + 10%.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 적 핸드 카드 수와 레벨이 같은 적 필드 유닛 1,2에게 1만SP를 장착하여 | activated | 아군 필드 브로커/콜렉터 소속 유닛 존재;대상 레벨=적 핸드 카드 수;대상 아이템 미장착 | ∅ | enemy_field_unit_1 | equip_card | 1만SP | while_equipped | medium | ∅
  - r2 | 적 핸드 카드 수와 레벨이 같은 적 필드 유닛 1,2에게 1만SP를 장착하여 | activated | 아군 필드 브로커/콜렉터 소속 유닛 존재;대상 레벨=적 핸드 카드 수;대상 아이템 미장착 | ∅ | enemy_field_unit_2 | equip_card | 1만SP | while_equipped | medium | ∅
  - r3 | 아군 필드 맨뒤에 행동불능으로 이동. | activated | 대상 적 유닛에 아이템 미장착 | ∅ | enemy_field_unit_1 | move_card | 아군 필드 맨 뒤;행동불능 | instant | medium | ∅
  - r4 | 아군 필드 맨뒤에 행동불능으로 이동. | activated | 대상 적 유닛에 아이템 미장착 | ∅ | enemy_field_unit_2 | move_card | 아군 필드 맨 뒤;행동불능 | instant | medium | ∅
  - r5 | 아군 필드 브로커/콜렉터 유닛 1에게 재력충만 상태를 3턴간 부여한다. | activated | 조건에 해당하는 적 필드 유닛 이동 실패 | ∅ | ally_field_unit_1 | apply_status | 재력충만 | n_turns:3 | medium | ∅

### X05837 | 풀어택 | 마법 | 카드 1장
- 효과문: 아군 핸드 리빙소속 카드1을 소각 / 한 후 소각한 카드의 이름 수만큼 / (최대4)아군 필드 리빙소속 유닛 / 1의 AP/HP를 영구히 증가시킨다. / ※ 발동시 아군 핸드/필드 유닛이 / 모두 리빙소속이면 적 필드 유닛 / 전체의 AP/HP를 AP/HP영구 / 증가 수치 절반(올림)만큼 감소.
- 능력_규칙설명: ▶ 영구 증가인 경우 하향고정 또는 고정기호가 부여된 능력치도 증가됩니다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 아군 핸드 리빙소속 카드1을 소각한 후 | activated | ∅ | ∅ | ally_hand_card_one | discard_card | 리빙 소속 카드1 소각 | instant | high | ∅
  - r2 | 소각한 카드의 이름 수만큼(최대4) 아군 필드 리빙소속 유닛1의 AP/HP를 영구히 증가시킨다. | activated | ∅ | ∅ | ally_field_unit_1 | modify_stats | AP/HP+=min(소각 카드 이름 수,4) | permanent | medium | ∅
  - r3 | 적 필드 유닛 전체의 AP/HP를 AP/HP 영구 증가 수치 절반(올림)만큼 감소. | activated | 아군 핸드/필드 유닛이 모두 리빙 소속 | ∅ | all_enemies | modify_stats | AP/HP-=ceil(영구 증가량/2) | permanent | medium | ∅

### X05838 | 사명부여 | 마법 | 카드 1장
- 효과문: 아군 소각장 아이템 카드를 1 삭 / 제한 후, 적 핸드 빈공간 수만큼 / 의 "성문지킴이" 카드를 아군 필 / 드 맨 뒤에 소환한다. (소각장에 / 아이템 없으면 발동 안함.)
- 능력_규칙설명: ★ 성문지킴이 : 강철화, 3 / 2 / 3+C1.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 아군 소각장 아이템 카드를 1 삭제한 후 | activated | 아군 소각장 아이템 존재 | ∅ | ally_discard_pile | discard_card | 아이템 카드1 삭제 | instant | high | ∅
  - r2 | 적 핸드 빈공간 수만큼의 "성문지킴이" 카드를 아군 필드 맨 뒤에 소환한다. | activated | 아군 소각장 아이템 존재 | ∅ | last_ally_field_unit | summon_rule | 성문지킴이;수=적 핸드 빈공간 수 | instant | medium | ∅

### X05839 | 음침한광산 | 마법 | 카드 1장
- 효과문: 턴의 일의자리 수와 적 필드 유닛 / 1,2 각각의 AP 차이의 절대값만큼 / 적 필드 유닛 1,2에게 HP 데미지. / ※ 발동후 아군 필드 드워프 종족 / 유닛 1의 AP/HP를 턴의 일의자리 / 수만큼 증가시킨다.
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 턴의 일의자리 수와 적 필드 유닛 1,2 각각의 AP 차이의 절대값만큼 적 필드 유닛 1,2에게 HP 데미지. | activated | ∅ | ∅ | enemy_field_unit_1 | deal_damage | HP=¦현재 턴 일의 자리 수-대상 AP¦ | instant | medium | ∅
  - r2 | 턴의 일의자리 수와 적 필드 유닛 1,2 각각의 AP 차이의 절대값만큼 적 필드 유닛 1,2에게 HP 데미지. | activated | ∅ | ∅ | enemy_field_unit_2 | deal_damage | HP=¦현재 턴 일의 자리 수-대상 AP¦ | instant | medium | ∅
  - r3 | 아군 필드 드워프 종족 유닛 1의 AP/HP를 턴의 일의자리 수만큼 증가시킨다. | activated | 마법 발동 후 | ∅ | ally_field_unit_1 | modify_stats | AP/HP+=현재 턴 일의 자리 수 | n_turns:1 | medium | ∅

### X05840 | 귀여운장난 | 마법 | 카드 1장
- 효과문: 아군 필드 페어리 종족 2이상 존 / 재시, 아군 핸드 / 필드에 위치한 / 페어리 종족 유닛 전체 각각 자신 / 의 이름수만큼 AP가 증가하고, 자 / 신의 이름부족수(6-이름수)만큼 / HP가 증가한다.
- 능력_규칙설명: ▶ 핸드 유닛의 능력치 변동은 필드에 소환된 후 다음턴 소울코스트시까지 유지됩니다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 아군 핸드 / 필드에 위치한 / 페어리 종족 유닛 전체 각각 자신 / 의 이름수만큼 AP가 증가하고, | activated | 아군 필드 페어리 종족 유닛 2 이상 | ∅ | all_allies | modify_stats | AP+=각 유닛 이름 수 | n_turns:1 | medium | 페어리 핸드/필드
  - r2 | 아군 핸드 / 필드에 위치한 / 페어리 종족 유닛 전체 각각 자신 / 의 이름수만큼 AP가 증가하고, | activated | 아군 필드 페어리 종족 유닛 2 이상 | ∅ | all_allies | modify_stats | HP+=6-각 유닛 이름 수 | n_turns:1 | medium | ∅

### X05841 | 교단의영애 | 마법 | 카드 1장
- 효과문: 아군 필드 유닛 1을 제외한 아군 / 필드 유닛 전체 HP를 1로 변경한 / 후 변경된 HP 수치합 절반(올림) / 만큼 아군 필드 유닛1의 HP를 증 / 가시키고 치료공격 기술을 부여. / ※ 아군 필드 유닛이 모두 프리 / 스트면, HP 증가만큼 아군 1의 / AP 증가 후 AP에 ▲기호 부여.
- 능력_규칙설명: ★ 치료공격 : AP1 이상으로 공격시 다른 아군 전체의 능력치(AP/DP/HP)가 원래대로 회복된다
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 아군 필드 유닛 1을 제외한 아군 필드 유닛 전체 HP를 1로 변경한 후 | activated | ∅ | ∅ | all_allies | set_stats | HP=1 | instant | high | 1번 유닛 제외
  - r2 | 변경된 HP 수치합 절반(올림)만큼 아군 필드 유닛1의 HP를 증가시키고 치료공격 기술을 부여. | activated | ∅ | ∅ | ally_field_unit_1 | modify_stats | HP+=ceil(변경된 HP 합/2) | n_turns:1 | medium | ∅
  - r3 | 치료공격 기술을 부여. | activated | ∅ | ∅ | ally_field_unit_1 | grant_skill | 치료공격 | n_turns:1 | high | ∅
  - r4 | ※ 아군 필드 유닛이 모두 프리 / 스트면, HP 증가만큼 아군 1의 / AP 증가 후 | activated | 아군 필드 유닛이 모두 프리스트 | ∅ | ally_field_unit_1 | modify_stats | AP+=HP 증가량 | n_turns:1 | medium | ∅
  - r5 | AP에 ▲기호 부여. | activated | 아군 필드 유닛이 모두 프리스트 | ∅ | ally_field_unit_1 | set_symbol | AP=▲ | n_turns:1 | medium | ∅

### X05842 | 개인교습 | 마법 | 카드 1장
- 효과문: 아군 핸드/필드에 위치한 엘프 종 / 족 유닛의 속성 종류 수만큼 아군 / 핸드/소각장에 위치한 "개인교습" / 카드 수 +1만큼의 적 필드 유닛 / AP/HP를 각각 감소시킨다.
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 아군 핸드/필드에 위치한 엘프 종 / 족 유닛의 속성 종류 수만큼 아군 / 핸드/소각장에 위치한 "개인교습" / 카드 수 +1만큼의 적 필드 유닛 / AP/HP를 각각 감소시킨다. | activated | ∅ | ∅ | all_enemies | modify_stats | AP/HP-=(엘프 속성 종류 수×(개인교습 카드 수+1)) | n_turns:1 | medium | ∅

### X05843 | 친구만들기 | 마법 | 카드 1장
- 효과문: 아군 핸드/필드에 아티팩트종족이 / 가장 많으면 아군 적군 핸드/필드 / 아이템 수만큼(장착포함, 최대4) / AP/HP가 영구 증가한 "마인드 / 돌"1을 아군 필드 맨뒤에 소환한 / 후 증가수치 절반(내림)만큼 아군 / 필드 아티팩트 종족 유닛 전체의 / AP/HP를 증가시킨다.
- 능력_규칙설명: ※ 아군 적군 핸드 / 필드에 아이템 없을 경우 발동 안함
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 아군 핸드/필드에 아티팩트종족이 / 가장 많으면 | activated | 아티팩트 종족이 아군 핸드/필드에서 최다;아이템 수 1 이상 | ∅ | ally_empty_slot | summon_rule | 마인드돌1;AP/HP 영구 증가=아군·적군 핸드/필드 아이템 수(최대4) | instant | medium | ∅
  - r2 | 아군 핸드/필드에 아티팩트종족이 / 가장 많으면 | activated | 아티팩트 종족이 아군 핸드/필드에서 최다 | ∅ | all_allies | modify_stats | AP/HP+=floor(마인드돌 증가량/2) | n_turns:1 | medium | ∅

### X05844 | 젬마리오네트 | 마법 | 카드 1장
- 효과문: 적 필드 최고 레벨 유닛1에게 하 / 급 석화 상태를 3턴간 부여한다. / ※ 아군 필드 아티팩트 종족 유닛 / 존재시, 아군 핸드 아티팩트 종족 / 유닛1에게 "오닉스" 아이템을 장 / 착시키고 유닛이 없으면 핸드 빈 / 공간에 "오닉스" 1을 생성한다.
- 능력_규칙설명: ★ 하급석화 상태 : AP=0, DP+1. / ★ 오닉스 : +1 / +1 / +2
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 적 필드 최고 레벨 유닛1에게 하급 석화 상태를 3턴간 부여한다. | activated | ∅ | ∅ | enemy_field_unit_1 | apply_status | 하급석화(AP=0;DP+1) | n_turns:3 | high | ∅
  - r2 | 아군 핸드 아티팩트 종족 유닛1에게 "오닉스" 아이템을 장착시키고 | activated | 아군 필드 아티팩트 종족 유닛 존재 | ∅ | ally_hand_unit_one | equip_card | 오닉스 | while_equipped | medium | ∅
  - r3 | 유닛이 없으면 핸드 빈공간에 "오닉스" 1을 생성한다. | activated | 아군 필드 아티팩트 종족 유닛 존재;아군 핸드 아티팩트 종족 유닛 없음 | ∅ | ally_hand_card_one | create_card | 오닉스1 | instant | high | ∅

### X05845 | 화룡의포효 | 마법 | 카드 1장
- 효과문: 아군 필드 드래곤 종족 아닌 비율 / 로 소속 유닛수만큼 적 필드 유닛 / 1,2의 AP/HP를 영구히 감소시킨 / 후 해당 수치만큼 아군 필드 비율 / 로 소속인 드래곤 종족 유닛 1의 / AP/HP를 영구히 증가시킨다.
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 아군 필드 드래곤 종족 아닌 비율로 소속 유닛수만큼 적 필드 유닛 1,2의 AP/HP를 영구히 감소시킨 | activated | ∅ | ∅ | enemy_field_unit_1 | modify_stats | AP/HP-=비율로 비드래곤 아군 유닛 수 | permanent | medium | ∅
  - r2 | 아군 필드 드래곤 종족 아닌 비율로 소속 유닛수만큼 적 필드 유닛 1,2의 AP/HP를 영구히 감소시킨 | activated | ∅ | ∅ | enemy_field_unit_2 | modify_stats | AP/HP-=비율로 비드래곤 아군 유닛 수 | permanent | medium | ∅
  - r3 | 해당 수치만큼 아군 필드 비율로 소속인 드래곤 종족 유닛 1의 AP/HP를 영구히 증가시킨다. | activated | ∅ | ∅ | ally_field_unit_1 | modify_stats | AP/HP+=적 대상 감소량 | permanent | medium | ∅

### X05846 | 불꽃의집회 | 마법 | 카드 1장
- 효과문: 아군 핸드 / 필드에 위치한 장비, / 마법 능력의 비율로 소속 유닛 수 / 만큼 적 필드 유닛1 AP/HP 감소. / 아군 핸드 / 필드에 위치한 야수, / 만능 능력의 비율로 소속 유닛 수 / 만큼 적 필드 유닛2 AP/HP 감소.
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 아군 핸드 / 필드에 위치한 장비, / 마법 능력의 비율로 소속 유닛 수 / 만큼 적 필드 유닛1 AP/HP 감소. | activated | ∅ | ∅ | enemy_field_unit_1 | modify_stats | AP/HP-=아군 장비·마법 능력 비율로 유닛 수 | n_turns:1 | medium | ∅
  - r2 | 아군 핸드 / 필드에 위치한 야수, / 만능 능력의 비율로 소속 유닛 수 / 만큼 적 필드 유닛2 AP/HP 감소. | activated | ∅ | ∅ | enemy_field_unit_2 | modify_stats | AP/HP-=아군 야수·만능 능력 비율로 유닛 수 | n_turns:1 | medium | ∅

### X05847 | 포넨의부름 | 마법 | 카드 1장
- 효과문: 아군핸드 물속성아이템1 또는 2레 / 벨이상 터틀마법1 소각 후 소각한 / 카드가 터틀마법이면 "얼음창"을, / 아이템이면 소각 아이템을 장착한 / 터틀파이터1,2 다음위치에 소환. / ※ 터틀 마법 소각시, 아군 핸드/ / 필드유닛이 모두 터틀종족이면 장 / 착 아이템을 "오션스피어"로 변경
- 능력_규칙설명: ※ 추가 효과 텍스트 오타안내 : 터틀유닛 -> 터틀 마법입니다. / 이후 수정될 예정이오니 이용에 참고 부탁드립니다. / ★ 터틀파이터 : 3+C1 / 0+C2 / 2+C1. / ★ 오션스피어 : +4 / =1 / +2 / ★ 얼음창 : 관통 +2 / 0 / 0 +10%
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 아군핸드 물속성아이템1 또는 2레벨이상 터틀마법1 소각 후 | activated | ∅ | ∅ | ally_hand_card_one | discard_card | 물속성 아이템1 또는 레벨2 이상 터틀 마법1 소각 | instant | medium | ∅
  - r2 | 아군핸드 물속성아이템1 또는 2레 / 벨이상 터틀마법1 소각 후 소각한 / 카드가 터틀마법이면 "얼음창"을, / 아이템이면 소각 아이템을 장착한 / 터틀파이터1,2 다음위치에 소환. | activated | ∅ | ∅ | next_ally_field_unit | summon_rule | 터틀파이터;터틀마법 소각→얼음창 장착;아이템 소각→해당 아이템 장착;소환수 1~2 | instant | medium | 다음 위치
  - r3 | ※ 터틀 마법 소각시, 아군 핸드/ / 필드유닛이 모두 터틀종족이면 장 / 착 아이템을 "오션스피어"로 변경 | activated | 터틀 마법 소각;아군 핸드/필드 유닛이 모두 터틀 종족 | ∅ | equipped_unit | equip_card | 오션스피어 | while_equipped | medium | ∅

### X05848 | 터틀임팩트 | 마법 | 카드 1장
- 효과문: 아군 소각장에 위치한 "범핑터틀" / 마법 카드1을 삭제한 후, 적 필드 / 최고 / 최저 레벨 유닛1에게 각각 / 스턴상태를 무한턴 부여한다.
- 능력_규칙설명: ★ 스턴 상태 : AP -2 / DP -1 / HP -2, 혼란공격기술 부여.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 적 필드 / 최고 / 최저 레벨 유닛1에게 각각 / 스턴상태를 무한턴 부여한다. | activated | ∅ | ∅ | ally_discard_pile | discard_card | 범핑터틀1 삭제 | instant | high | ∅
  - r2 | 적 필드 / 최고 / 최저 레벨 유닛1에게 각각 / 스턴상태를 무한턴 부여한다. | activated | ∅ | ∅ | enemy_field_unit_1 | apply_status | 스턴 | persistent | medium | 최고/최저 레벨 각각
  - r3 | 적 필드 / 최고 / 최저 레벨 유닛1에게 각각 / 스턴상태를 무한턴 부여한다. | activated | ∅ | ∅ | all_enemies | apply_status | 스턴 | persistent | medium | 최저 레벨 유닛 대상;최고 레벨 대상은 별도 row

### X05849 | 분노한군단 | 마법 | 카드 1장
- 효과문: 아군 필드 호드 종족인 유닛 수만 / 큼 아군 필드 유닛 전체의 AP/HP / 를 증가시키고, 적 필드 유닛 전 / 체의 AP/HP를 감소시킨다.
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 아군 필드 호드 종족인 유닛 수만큼 아군 필드 유닛 전체의 AP/HP를 증가시키고 | activated | ∅ | ∅ | all_allies | modify_stats | AP/HP+=호드 종족 유닛 수 | n_turns:1 | medium | ∅
  - r2 | 적 필드 유닛 전체의 AP/HP를 감소시킨다. | activated | ∅ | ∅ | all_enemies | modify_stats | AP/HP 감소량=아군 호드 유닛 수 | n_turns:1 | medium | ∅

### X05851 | 메탈릭포스 | 마법 | 카드 1장
- 효과문: 아군 핸드 / 필드 크리처 종족 유 / 닛 전체의 AP를 1, HP를 2만큼 / 증가 시킨 후 증가수치 합만큼 적 / 필드 유닛 1부터 2에게까지 공방 / 체 단계별 데미지를 준다.
- 능력_규칙설명: ▶ 아군 필드 유닛 1이상 필요 / ▶ AP/HP가 고정,하향이라도 증가수치를 적용하여 대미지.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 아군 핸드 / 필드 크리처 종족 유 / 닛 전체의 AP를 1, HP를 2만큼 / 증가 시킨 후 | activated | ∅ | ∅ | all_allies | modify_stats | AP+1;HP+2 | n_turns:1 | high | 핸드/필드 크리처
  - r2 | 증가수치 합만큼 적 필드 유닛 1부터 2에게까지 공방체 단계별 데미지를 준다. | activated | ∅ | ∅ | enemy_field_unit_1 | deal_damage | 공방체 단계별=아군 크리처 유닛 AP 증가량+HP 증가량 합 | instant | medium | ∅
  - r3 | 증가수치 합만큼 적 필드 유닛 1부터 2에게까지 공방체 단계별 데미지를 준다. | activated | ∅ | ∅ | enemy_field_unit_2 | deal_damage | 공방체 단계별=아군 크리처 유닛 AP 증가량+HP 증가량 합 | instant | medium | ∅

### X05852 | 배틀라이노스 | 마법 | 카드 1장
- 효과문: 적 핸드 빈공간 수만큼 아군 필드 / 유닛 1,2의 AP/HP를 증가시킨 후 / 크리처 종족으로 영구히 변경. / ※ 마법 대상이 애니멀 종족 유닛 / 이면 공체를 영구히 증가시킨다.
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 적 핸드 빈공간 수만큼 아군 필드 유닛 1,2의 AP/HP를 증가시킨 후 | activated | ∅ | ∅ | ally_field_unit_1 | modify_stats | AP/HP+=적 핸드 빈공간 수 | n_turns:1 | medium | ∅
  - r2 | 적 핸드 빈공간 수만큼 아군 필드 유닛 1,2의 AP/HP를 증가시킨 후 | activated | ∅ | ∅ | ally_field_unit_2 | modify_stats | AP/HP+=적 핸드 빈공간 수 | n_turns:1 | medium | ∅
  - r3 | 크리처 종족으로 영구히 변경. | activated | ∅ | ∅ | ally_field_unit_1 | change_race | 크리처 | permanent | high | ∅
  - r4 | 크리처 종족으로 영구히 변경. | activated | ∅ | ∅ | ally_field_unit_2 | change_race | 크리처 | permanent | high | ∅
  - r5 | 마법 대상이 애니멀 종족 유닛이면 공체를 영구히 증가시킨다. | activated | 대상 유닛이 애니멀 종족 | ∅ | ally_field_unit_1 | modify_stats | AP/HP 영구 증가 | permanent | medium | ∅

### X05853 | 그리핀정찰 | 마법 | 카드 1장
- 효과문: 적 필드 유닛 전체의 AP/HP를 각 / 각 적 필드 유닛이 보유한 유소울 / (NCS소울 포함)과 유지비의 차이 / +1만큼 감소시킨다. / ※ 아군 필드 유닛이 모두 사막왕 / 국 소속이면, 감소 수치 1 증가시 / 키고, 아군 필드 사막왕국 소속 / 유닛 전체 AP를 2증가시킨다.
- 능력_규칙설명: ※ 추가효과의 경우 아군필드 사막왕국 유닛 1 이상 필요
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 적 필드 유닛 전체의 AP/HP를 각 / 각 적 필드 유닛이 보유한 유소울 / (NCS소울 포함)과 유지비의 차이 / +1만큼 감소시킨다. | activated | ∅ | ∅ | all_enemies | modify_stats | AP/HP-=¦유소울(NCS 포함)-유지비¦+1 | n_turns:1 | medium | ∅
  - r2 | 감소 수치 1 증가시키고 | activated | 아군 필드 유닛이 모두 사막왕국 소속 | ∅ | all_enemies | modify_stats | AP/HP 감소량+1 | n_turns:1 | medium | ∅
  - r3 | 아군 필드 사막왕국 소속 유닛 전체 AP를 2 증가시킨다. | activated | 아군 필드 사막왕국 소속 유닛 1 이상 | ∅ | all_allies | modify_stats | AP+2 | n_turns:1 | high | ∅

### X05854 | 공주의거래 | 마법 | 카드 1장
- 효과문: 아군 핸드 / 소각장에 위치한 "왕 / 자의함정" 카드 수+1만큼 적 필드 / 유닛 1,2에게 각각 HP 데미지.
- 능력_규칙설명: ★ 왕자의함정 : 아군 핸드 / 필드에 위치한 휴먼 종족인 사막왕국 소속 유닛수만큼 적 필드 유닛1에게 HP 데미지.아군 핸드 필드에 위치한 휴먼 종족 아닌 사막왕국 소속 유닛 수만큼 적 필드 유닛2에게 HP 데미지.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 아군 핸드 / 소각장에 위치한 "왕 / 자의함정" 카드 수+1만큼 적 필드 / 유닛 1,2에게 각각 HP 데미지. | activated | ∅ | ∅ | enemy_field_unit_1 | deal_damage | HP=왕자의함정 수+1 | instant | medium | ∅
  - r2 | 아군 핸드 / 소각장에 위치한 "왕 / 자의함정" 카드 수+1만큼 적 필드 / 유닛 1,2에게 각각 HP 데미지. | activated | ∅ | ∅ | enemy_field_unit_2 | deal_damage | HP=왕자의함정 수+1 | instant | medium | ∅

### X05855 | 바람의날개 | 마법 | 카드 1장
- 효과문: 아군 필드 빛바람용병단 소속 유 / 닛1의 AP만큼 적 필드 유닛1부터 / 최대10)까지 HP 단계별 데미지.
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 아군 필드 빛바람용병단 소속 유 / 닛1의 AP만큼 적 필드 유닛1부터 / 최대10)까지 HP 단계별 데미지. | activated | ∅ | ∅ | enemy_field_unit_1 | deal_damage | HP 단계별=아군 빛바람용병단 유닛1 AP;최대 10 | instant | medium | ∅

### X05856 | 입단인사 | 마법 | 카드 1장
- 효과문: 아군 필드 유닛 1,2의 소속을 빛 / 바람용병단으로 영구히 변경한 후 / 중급생명회복 상태를 3턴간 부여. / ※ 발동시 아군 필드 유닛 1 또는 / 2가 이미 빛바람용병단 소속이면 / "홀리스피어" 아이템 추가 장착.
- 능력_규칙설명: ★ 중급생명회복 상태 : HP+2. / ★ 홀리스피어 : +3 / 0 / +1, +5%. / ▷ 이미 아이템을 장착하고 있는 유닛에게는 홀리스피어가 장착되지 않습니다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 아군 필드 유닛 1,2의 소속을 빛바람용병단으로 영구히 변경한 후 | activated | ∅ | ∅ | ally_field_unit_1 | change_affiliation | 빛바람용병단 | permanent | high | ∅
  - r2 | 아군 필드 유닛 1,2의 소속을 빛바람용병단으로 영구히 변경한 후 | activated | ∅ | ∅ | ally_field_unit_2 | change_affiliation | 빛바람용병단 | permanent | high | ∅
  - r3 | 중급생명회복 상태를 3턴간 부여. | activated | ∅ | ∅ | ally_field_unit_1 | apply_status | 중급생명회복(HP+2) | n_turns:3 | high | ∅
  - r4 | 중급생명회복 상태를 3턴간 부여. | activated | ∅ | ∅ | ally_field_unit_2 | apply_status | 중급생명회복(HP+2) | n_turns:3 | high | ∅
  - r5 | "홀리스피어" 아이템 추가 장착. | activated | 아군 필드 유닛1 또는 2가 이미 빛바람용병단 소속;대상 아이템 미장착 | ∅ | ally_field_unit_1 | equip_card | 홀리스피어 | while_equipped | medium | ∅
  - r6 | "홀리스피어" 아이템 추가 장착. | activated | 아군 필드 유닛1 또는 2가 이미 빛바람용병단 소속;대상 아이템 미장착 | ∅ | ally_field_unit_2 | equip_card | 홀리스피어 | while_equipped | medium | ∅

### X05857 | 돌격 | 마법 | 카드 1장
- 효과문: 적 필드 카드 수만큼 아군 필드유 / 닛1의 AP/HP 증가, 적필드 유닛1 / 의 AP/HP 감소후, 아군 소각장 맨 / 위에 "스컬둠터틀N" 유닛1을 생성. / ※ 발동시 아군 필드 유닛이 모두 / 스켈톤 종족이고 아군 핸드 또는 / 소각장에 스페셜등급의 스켈톤 종 / 족 카드 존재시 아군 적군 대상+1
- 능력_규칙설명: ★ 스컬둠터틀N : 8+C2 / 1+C2 / 9-C1
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 적 필드 카드 수만큼 아군 필드유닛1의 AP/HP 증가 | activated | ∅ | ∅ | ally_field_unit_1 | modify_stats | AP/HP+=적 필드 카드 수 | n_turns:1 | medium | ∅
  - r2 | 적필드 유닛1의 AP/HP 감소 | activated | ∅ | ∅ | enemy_field_unit_1 | modify_stats | AP/HP 감소량=적 필드 카드 수 | n_turns:1 | medium | ∅
  - r3 | 아군 소각장 맨 위에 "스컬둠터틀N" 유닛1을 생성. | activated | ∅ | ∅ | ally_discard_pile | create_card | 스컬둠터틀N1 | instant | medium | 소각장 맨 위
  - r4 | 아군 적군 대상+1 | activated | 아군 필드 유닛이 모두 스켈톤 종족;아군 핸드 또는 소각장에 스페셜 등급 스켈톤 카드 존재 | ∅ | all_enemies | modify_stats | 대상 수+1 | instant | medium | ∅
