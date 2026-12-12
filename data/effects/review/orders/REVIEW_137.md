# REVIEW_137 — 효과 27개 재검수 (X08353 ~ X08388, 종류: 유닛)

이 작업은 **이미 만들어진 효과 표를 원문과 다시 대조해 틀린 곳을 찾는 일**이다. 새로 분류하는 일이 아니다. 이전 맥락은 없다고 생각하고 아래 순서를 **번호대로** 따른다.

## 순서
1. **`data/effects/review/REVIEW_RULES.md`를 끝까지 읽는다.** 판정 기준·오류 유형·출력 형식이 거기 있다. (읽지 않고 시작하면 결과를 쓸 수 없다.)
2. **`data/effects/orders/LITE_RULES.md`를 끝까지 읽는다.** 허용 값(trigger/target/operation/duration)과 확정 규칙이 거기 있다.
3. 이 파일 아래의 ID 블록을 **위에서부터 하나씩** 읽는다. 블록마다 REVIEW_RULES 3장의 순서(원문 조각 나누기 → 조각마다 대응 줄 찾기 → 줄 점검 → 판정)를 **실제로 수행**한다. 코드·키워드 검색으로 자동 판정하지 않는다.
4. ID마다 판정 한 줄을 `data/effects/review/results/REVIEW_137_verdict.csv`에 쓴다 (OK / FIX / ASK).
5. FIX인 ID는 **그 ID의 줄 전체를 고친 버전**으로 `data/effects/review/results/REVIEW_137_fixrows.csv`에 쓴다 (12열 표준 형식, REVIEW_RULES 6장).
6. 제출 전에 REVIEW_RULES 8장의 자체 점검을 한다.
7. `data/effects/PROGRESS.md` 맨 아래에 한 줄 추가하고, 작업 브랜치 `chatgpt-workspace`에만 저장한다(`main`은 읽기 전용). 그다음 **멈추고** 보고한다. 다음 주문서는 사용자가 지시할 때만 시작한다.

- 결과 파일 1: `data/effects/review/results/REVIEW_137_verdict.csv`
- 결과 파일 2: `data/effects/review/results/REVIEW_137_fixrows.csv` (FIX가 하나도 없으면 헤더만 있는 파일)
- 보고 형식(한 줄): `REVIEW_137 완료. ID 27/27, OK a / FIX b / ASK c, 불확실: X0….`
- 이 파일에 있는 ID만 다룬다. 다른 ID·다른 파일의 내용을 가져와 섞지 않는다.

## 줄 표기법
현재 줄은 `r번호 | source_span | trigger | condition | cost | target | operation | value | duration | confidence | note` 순서다. `∅`는 빈칸이다. 원문의 `/`는 카드 위 줄바꿈 자리이므로 문장을 이어서 읽는다.

---

### X08353 | 리루엣타 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 공방어화 : 공격시 AP가 DP가 되고 AP=0 이 된다. / ▶ 성장 유닛 : 4턴째 정해진 아이템 장착. / ▶ 장착아이템 : 심연초 : ● 석화공격, +1/ 0/ +1. / ▶ 핸드에서 필드로 카드를 소환할때, 성장상태가 바로 적용됩니다. / ▶ 기존에 아이템이 장착되어있는 경우 성장상태로 인해 아이템이 장착되지 않습니다.
- 특수기술: 공방어화
- 현재 줄(검토 대상):
  - r1 | 공격시 AP가 DP가 되고 AP=0 이 된다. | on_attack | ∅ | ∅ | self | set_stats | DP=기존 AP; AP=0 | this_attack | medium | 공방어화
  - r2 | 4턴째 정해진 아이템 장착 | on_summon | 성장 유닛; 4턴째; 기존 아이템 미장착 | ∅ | self | equip_card | 심연초 장착 | n_turns:4 | high | 성장 유닛

### X08355 | 용병검사 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 방어이용 : AP1 이상으로 공격시 상대의 DP를 자신의 AP에 더해 HP를 직접 공격한다. / ▶ 성장 유닛 : 4턴째 정해진 아이템 장착. / ▶ 장착아이템 : 전투투구 : ● 기술봉쇄, 0/ =1/ +1. / ▶ 핸드에서 필드로 카드를 소환할때, 성장상태가 바로 적용됩니다. / ▶ 기존에 아이템이 장착되어있는 경우 성장상태로 인해 아이템이 장착되지 않습니다.
- 특수기술: 방어이용
- 현재 줄(검토 대상):
  - r1 | 상대의 DP를 자신의 AP에 더해 HP를 직접 공격 | on_attack | AP 1 이상 공격 | ∅ | enemy_field_unit_1 | deal_damage | 공격력=자신 AP+상대 DP; HP 직접 공격 | this_attack | medium | 방어이용
  - r2 | 4턴째 정해진 아이템 장착 | on_summon | 성장 유닛; 4턴째; 기존 아이템 미장착 | ∅ | self | equip_card | 전투투구 장착 | n_turns:4 | high | 성장 유닛

### X08356 | 루와타 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 방어무시 : 상대의 DP를 무시하고 HP를 직접 공격한다. / ▶ 성장 유닛 : 4턴째 정해진 아이템 장착. / ▶ 장착아이템 : 도마뱀꼬리 : ● 야수조련, 0/ 0/ +2. / ▶ 핸드에서 필드로 카드를 소환할때, 성장상태가 바로 적용됩니다. / ▶ 기존에 아이템이 장착되어있는 경우 성장상태로 인해 아이템이 장착되지 않습니다. / ▶ 상성효과 / 루와타 → 샌드스태츄 : AP/HP+2 / 샌드스태츄 → 루와타 : AP/HP+1
- 특수기술: 방어무시
- 현재 줄(검토 대상):
  - r1 | 상대의 DP를 무시하고 HP를 직접 공격한다. | on_attack | ∅ | ∅ | enemy_field_unit_1 | pierce_dp | DP 무시 후 HP 직접 공격 | this_attack | high | 방어무시
  - r2 | 4턴째 정해진 아이템 장착 | on_summon | 성장 유닛; 4턴째; 기존 아이템 미장착 | ∅ | self | equip_card | 도마뱀꼬리 장착 | n_turns:4 | high | 성장 유닛
  - r3 | 루와타 → 샌드스태츄 : AP/HP+2 | passive | 상성 대상이 샌드스태츄 | ∅ | self | modify_stats | AP+2, HP+2 | while_on_field | medium | 상성효과
  - r4 | 샌드스태츄 → 루와타 : AP/HP+1 | passive | 상성 대상이 루와타 | ∅ | self | modify_stats | AP+1, HP+1 | while_on_field | medium | 상성효과

### X08358 | 공주마마 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 마일리지상점이동 / 매료공격 : 공격시 상대에게 데미지를 주지 못한 경우 상대 AP=0 / 공주의하사품 : 자신 파괴시, 아군 필드 최고레벨 유닛 1에게 "용의인장" 아이템을 장착시키고, 자신을 파괴한 상대 유닛의 등급이 [이벤트, 유니크] 등급이면 장착시키는 "용의인장"의 ap/hp 수치를 영구히 1 증가시키고, [시크릿, 에픽, 레전드] 등급이면 장착시키는 "용의인장"의 ap/hp 수치를 영구히 2 증가시킨다. / ▶ 용의인장 : ○, +1/0/+1 / ▶ 필드에 공주마마 유닛만 존재시 방어기술이 발동하지 않습니다.
- 특수기술: 매료공격/공주의하사품
- 현재 줄(검토 대상):
  - r1 | 상대에게 데미지를 주지 못한 경우 상대 AP=0 | on_attack | 공격시 상대에게 데미지를 주지 못함 | ∅ | enemy_field_unit_1 | set_attack_power | AP=0 | this_attack | high | 매료공격
  - r2 | 용의인장" 아이템을 장착시키고 | on_destroy | 자신 파괴시 | ∅ | ally_field_unit_1 | equip_card | 용의인장 장착 | instant | medium | 공주의하사품
  - r3 | 용의인장"의 ap/hp 수치를 영구히 1 증가시키고 | on_destroy | 자신을 파괴한 상대 유닛 등급이 이벤트 또는 유니크 | ∅ | equipped_unit | modify_stats | 용의인장 AP+1, HP+1 영구 | permanent | medium | 공주의하사품
  - r4 | 용의인장"의 ap/hp 수치를 영구히 2 증가시킨다. | on_destroy | 자신을 파괴한 상대 유닛 등급이 시크릿, 에픽 또는 레전드 | ∅ | equipped_unit | modify_stats | 용의인장 AP+2, HP+2 영구 | permanent | medium | 공주의하사품

### X08359 | 녹스 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: ★ 서먼녹스 : 적 1 파괴시, 아군 핸드 슬롯카드 1을 소각 후, 1~6레벨(20종) 사이의 녹스 아티스트 카드 중 지정된 랜덤 유닛 1을 다음 위치에 행동가능으로 소환. ★ 아티스트 오라 : 자신을 제외한 아군 필드 유닛의 아티스트가 동일한 유닛 AP/HP+1.
- 특수기술: 서먼녹스
- 현재 줄(검토 대상):
  - r1 | 아군 핸드 슬롯카드 1을 소각 | on_kill | 적 유닛 파괴 | ∅ | ally_hand_card_one | discard_card | 아군 핸드 슬롯 카드1 소각 | instant | high | 서먼녹스
  - r2 | 1~6레벨(20종) 사이의 녹스 아티스트 카드 중 지정된 랜덤 유닛 1을 다음 위치에 행동가능으로 소환 | on_kill | 적 유닛 파괴; 핸드 슬롯카드 소각 후 | ∅ | next_ally_field_unit | create_card | 녹스 아티스트 1~6레벨 20종 중 지정 랜덤 유닛1 행동가능 소환 | instant | medium | 서먼녹스
  - r3 | 자신을 제외한 아군 필드 유닛의 아티스트가 동일한 유닛 AP/HP+1 | passive | 자신과 아티스트가 동일한 아군 필드 유닛; 자신 제외 | ∅ | all_allies | modify_stats | AP+1, HP+1 | while_on_field | medium | 아티스트 오라

### X08366 | 위링던 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: ▶ 수집랭킹 등록시 구매 가능 ◆ 수집랭킹 도움말 / 방어이용 : AP1 이상으로 공격시 상대의 DP를 자신의 AP에 더해 HP를 직접 공격한다. / 해당 유닛은 1차와 4차 강화능력을 가지고 있습니다. / ★ 1차 강화능력 : 핸드에서 소각장으로 버릴 경우 사용가능한 무소울 1을 생성합니다. / ★ 4차 강화능력 : 오오라 능력 / - 자신을 제외한 아군 유닛에게 영향을 미칩니다. / - 백필드 지형이 짝수면 HP+2, 홀수면 AP+2, 꽉차면 AP/HP +1 상태를 부여합니다. / - 오오라 능력은 4차 강화 카드에 영향을 주지 못합니다. / ▶ 상성효과 : / 오토크랫 -> 위링던 : AP+2, AC+1 / 위링던 -> 오토크랫 : AP+2, AC+1 / 엘리온N -> 위링던 : HP+2, AC+1
- 특수기술: 방어이용
- 현재 줄(검토 대상):
  - r1 | 상대의 DP를 자신의 AP에 더해 HP를 직접 공격한다 | on_attack | AP 1 이상 공격 | ∅ | enemy_field_unit_1 | deal_damage | 공격력=자신 AP+상대 DP; HP 직접 공격 | this_attack | medium | 방어이용
  - r2 | 핸드에서 소각장으로 버릴 경우 사용가능한 무소울 1을 생성 | on_discard | 핸드에서 소각장으로 버림 | ∅ | own_player | generate_soul | 사용 가능 무소울+1 | instant | high | 1차 강화
  - r3 | 백필드 지형이 짝수면 HP+2 | passive | 자신 제외; 4차 강화 카드 제외; 아군 백필드 지형 수 짝수 | ∅ | all_allies | modify_stats | HP+2 | while_on_field | high | 4차 강화 오오라
  - r4 | 홀수면 AP+2 | passive | 자신 제외; 4차 강화 카드 제외; 아군 백필드 지형 수 홀수 | ∅ | all_allies | modify_stats | AP+2 | while_on_field | high | 4차 강화 오오라
  - r5 | 꽉차면 AP/HP +1 상태를 부여 | passive | 자신 제외; 4차 강화 카드 제외; 아군 백필드 꽉 참 | ∅ | all_allies | modify_stats | AP+1, HP+1 | while_on_field | high | 4차 강화 오오라

### X08367 | 에벨뷔트 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 마력흡수 [●● 히어로] : 아군 필드에 있는 "에벨뷔트" 1을 상위랭크로 변경하고 아군 필드에 "에벨뷔트"가 없으면 아군 소각장에 위치한 "에벨뷔트" 1을 삭제하고, 아군 핸드 빈공간에 "에벨뷔트N"을 소환. / N→C : 방체1증가, 레벨1증가(유소울) / C→B : 영웅적위업 방어기술추가, 무소울1 유소울로 교체 / B→A : 공격기술 저주공격, 방어기술 라이징좀비 변경 / ◇ 영웅적위업 : 방어시, 아군 보유한 히어로 카운터를 1 증가 후 방어기술을 기선제압으로 영구 추가변경. / ◇ 라이징좀비 : 자신 파괴시, 자신의 공체를 영구히 1 감소시킨 후 좀비종족으로 변경하여(소속은 유지) 아군 핸드 빈공간 1에 재생성. / ▶ 핸드에서 소환시 히어로 상태가 3턴 부여되어 소환됩니다. / ★ 히어로 상태 : 아군 생성 유소울이 히어로 상태유닛과 동일 속성의 유소울만 생성하면, 생성 유소울수에 따라 공체 증가.
- 특수기술: 영웅적위업/라이징좀비
- 현재 줄(검토 대상):
  - r1 | 아군 필드에 있는 "에벨뷔트" 1을 상위랭크로 변경 | activated | 아군 필드에 에벨뷔트 존재; 히어로 소울 ●● | ●● | ally_field_unit_1 | transform_card | 에벨뷔트 상위 랭크 | instant | medium | 마력흡수
  - r2 | 아군 소각장에 위치한 "에벨뷔트" 1을 삭제 | activated | 아군 필드에 에벨뷔트 없음; 소각장에 에벨뷔트 존재 | ∅ | ally_discard_pile | destroy | 에벨뷔트 1 삭제 | instant | high | 마력흡수
  - r3 | 아군 핸드 빈공간에 "에벨뷔트N"을 소환 | activated | 아군 필드에 에벨뷔트 없음; 소각장 삭제 후 | ∅ | ally_empty_slot | create_card | 에벨뷔트N 소환 | instant | medium | 마력흡수
  - r4 | 방체1증가, 레벨1증가(유소울) | activated | 에벨뷔트 N→C | ∅ | self | modify_stats | DP+1, HP+1 | instant | high | 랭크 진화
  - r5 | 레벨1증가(유소울) | activated | 에벨뷔트 N→C | 유소울1 | self | modify_level | 레벨+1 | instant | high | 랭크 진화
  - r6 | 영웅적위업 방어기술추가, 무소울1 유소울로 교체 | activated | 에벨뷔트 C→B | ∅ | self | grant_skill | 영웅적위업 추가; 무소울1→유소울 | instant | medium | 랭크 진화
  - r7 | 방어시, 아군 보유한 히어로 카운터를 1 증가 | on_defend | ∅ | ∅ | own_player | modify_hero_point | 히어로 카운터+1 | instant | high | 영웅적위업
  - r8 | 방어기술을 기선제압으로 영구 추가변경 | on_defend | ∅ | ∅ | self | grant_skill | 기선제압 방어기술 영구 추가 | permanent | high | 영웅적위업
  - r9 | 라이징좀비 : 자신 파괴시 | on_destroy | 자신 파괴시 | ∅ | next_ally_field_unit | create_card | 라이징좀비 효과: 좀비종족으로 변경하여(소속은 유지) 조건에 따른 유닛 소환/필드변경 | instant | medium | 라이징좀비
  - r10 | 핸드에서 소환시 히어로 상태가 3턴 부여 | on_summon | 핸드에서 소환 | ∅ | self | apply_status | 히어로 상태 3턴 | n_turns:3 | high | ∅
  - r11 | 생성 유소울수에 따라 공체 증가 | on_soul_cost | 히어로 상태; 동일 속성 유소울만 생성 | ∅ | self | modify_stats | 동일 속성 유소울 생성 수에 따라 AP/HP 증가 | while_on_field | medium | 히어로 상태
  - r12 | 공격기술 저주공격, 방어기술 라이징좀비 변경 | activated | 에벨뷔트 B→A | ∅ | self | replace_skill | 공격 저주공격; 방어 라이징좀비 | instant | medium | 랭크 진화

### X08368 | 플랜로어 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 지옥의불길 [●● 히어로]: 아군 필드에 있는 "플랜로어" 1을 상위랭크로 변경하고 아군 필드에 "플랜로어"가 없으면 아군 소각장에 위치한 "플랜로어" 1을 삭제하고, 아군 핸드 빈공간에 "플랜로어N"을 소환. / N→C : 방체1증가, 레벨1증가(유소울) / C→B : 영웅적위업 방어기술추가, 무소울1 유소울로 교체 / B→A : 공격기술 화염공격, 방어기술 헬피닉스 변경 / ◇ 영웅적위업 : 방어시, 아군 보유한 히어로 카운터를 1 증가 후 방어기술을 기선제압으로 영구 추가변경. / ◇ 헬피닉스 : 자신 파괴시, 아군 백필드 불지옥의계곡을 용암동굴입구로 변경 후 아군 필드 빈 공간에 열사상태가 2턴 부여된 헬피닉스 소환. / ▶ 핸드에서 소환시 히어로 상태가 3턴 부여되어 소환됩니다. / ★ 히어로 상태 : 아군 생성 유소울이 히어로 상태유닛과 동일 속성의 유소울만 생성하면, 생성 유소울수에 따라 공체 증가.
- 특수기술: 영웅적위업/헬피닉스
- 현재 줄(검토 대상):
  - r1 | 아군 필드에 있는 "플랜로어" 1을 상위랭크로 변경 | activated | 아군 필드에 플랜로어 존재; 히어로 소울 ●● | ●● | ally_field_unit_1 | transform_card | 플랜로어 상위 랭크 | instant | medium | 지옥의불길
  - r2 | 아군 소각장에 위치한 "플랜로어" 1을 삭제 | activated | 아군 필드에 플랜로어 없음; 소각장에 플랜로어 존재 | ∅ | ally_discard_pile | destroy | 플랜로어 1 삭제 | instant | high | 지옥의불길
  - r3 | 아군 핸드 빈공간에 "플랜로어N"을 소환 | activated | 아군 필드에 플랜로어 없음; 소각장 삭제 후 | ∅ | ally_empty_slot | create_card | 플랜로어N 소환 | instant | medium | 지옥의불길
  - r4 | 방체1증가, 레벨1증가(유소울) | activated | 플랜로어 N→C | ∅ | self | modify_stats | DP+1, HP+1 | instant | high | 랭크 진화
  - r5 | 레벨1증가(유소울) | activated | 플랜로어 N→C | 유소울1 | self | modify_level | 레벨+1 | instant | high | 랭크 진화
  - r6 | 영웅적위업 방어기술추가, 무소울1 유소울로 교체 | activated | 플랜로어 C→B | ∅ | self | grant_skill | 영웅적위업 추가; 무소울1→유소울 | instant | medium | 랭크 진화
  - r7 | 방어시, 아군 보유한 히어로 카운터를 1 증가 | on_defend | ∅ | ∅ | own_player | modify_hero_point | 히어로 카운터+1 | instant | high | 영웅적위업
  - r8 | 방어기술을 기선제압으로 영구 추가변경 | on_defend | ∅ | ∅ | self | grant_skill | 기선제압 방어기술 영구 추가 | permanent | high | 영웅적위업
  - r9 | 헬피닉스 : 자신 파괴시 | on_destroy | 자신 파괴시 | ∅ | next_ally_field_unit | create_card | 헬피닉스 효과: 아군 백필드 불지옥의계곡을 용암동굴입구로 변경 조건에 따른 유닛 소환/필드변경 | instant | medium | 헬피닉스
  - r10 | 핸드에서 소환시 히어로 상태가 3턴 부여 | on_summon | 핸드에서 소환 | ∅ | self | apply_status | 히어로 상태 3턴 | n_turns:3 | high | ∅
  - r11 | 생성 유소울수에 따라 공체 증가 | on_soul_cost | 히어로 상태; 동일 속성 유소울만 생성 | ∅ | self | modify_stats | 동일 속성 유소울 생성 수에 따라 AP/HP 증가 | while_on_field | medium | 히어로 상태
  - r12 | B→A : 공격기술 화염공격, 방어기술 헬피닉스 변경 | activated | 플랜로어 B→A | ∅ | self | replace_skill | 공격 화염공격; 방어 헬피닉스 | instant | medium | 랭크 진화

### X08369 | 워터드래곤 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 워터스트림 [●● 히어로]: 아군 필드에 있는 "워터드래곤" 1을 상위랭크로 변경하고 아군 필드에 "워터드래곤"이 없으면 아군 소각장에 위치한 "워터드래곤" 1을 삭제하고, 아군 핸드 빈공간에 "워터드래곤N"을 소환. / N→C : 방체1증가, 레벨1증가(유소울) / C→B : 영웅적위업 방어기술추가, 무소울1 유소울로 교체 / B→A : 공격기술 기술간파, 방어기술 일루젼미러 변경 / ◇ 영웅적위업 : 방어시, 아군 보유한 히어로 카운터를 1 증가 후 방어기술을 기선제압으로 영구 추가변경. / ◇ 일루젼미러 : 자신 파괴시, 아군 핸드 빈공간 수에 따라 아군 필드 빈공간 1에 일루젼종족 유닛 소환. (0:환상낚시꾼, 1~2:미스틱세이지, 3~4:워터비스트B, 5~6:듀드티) / ▶ 핸드에서 소환시 히어로 상태가 3턴 부여되어 소환됩니다. / ★ 히어로 상태 : 아군 생성 유소울이 히어로 상태유닛과 동일 속성의 유소울만 생성하면, 생성 유소울수에 따라 공체 증가.
- 특수기술: 영웅적위업/일루젼미러
- 현재 줄(검토 대상):
  - r1 | 아군 필드에 있는 "워터드래곤" 1을 상위랭크로 변경 | activated | 아군 필드에 워터드래곤 존재; 히어로 소울 ●● | ●● | ally_field_unit_1 | transform_card | 워터드래곤 상위 랭크 | instant | medium | 워터스트림
  - r2 | 아군 소각장에 위치한 "워터드래곤" 1을 삭제 | activated | 아군 필드에 워터드래곤 없음; 소각장에 워터드래곤 존재 | ∅ | ally_discard_pile | destroy | 워터드래곤 1 삭제 | instant | high | 워터스트림
  - r3 | 아군 핸드 빈공간에 "워터드래곤N"을 소환 | activated | 아군 필드에 워터드래곤 없음; 소각장 삭제 후 | ∅ | ally_empty_slot | create_card | 워터드래곤N 소환 | instant | medium | 워터스트림
  - r4 | 방체1증가, 레벨1증가(유소울) | activated | 워터드래곤 N→C | ∅ | self | modify_stats | DP+1, HP+1 | instant | high | 랭크 진화
  - r5 | 레벨1증가(유소울) | activated | 워터드래곤 N→C | 유소울1 | self | modify_level | 레벨+1 | instant | high | 랭크 진화
  - r6 | 영웅적위업 방어기술추가, 무소울1 유소울로 교체 | activated | 워터드래곤 C→B | ∅ | self | grant_skill | 영웅적위업 추가; 무소울1→유소울 | instant | medium | 랭크 진화
  - r7 | 방어시, 아군 보유한 히어로 카운터를 1 증가 | on_defend | ∅ | ∅ | own_player | modify_hero_point | 히어로 카운터+1 | instant | high | 영웅적위업
  - r8 | 방어기술을 기선제압으로 영구 추가변경 | on_defend | ∅ | ∅ | self | grant_skill | 기선제압 방어기술 영구 추가 | permanent | high | 영웅적위업
  - r9 | 일루젼미러 : 자신 파괴시 | on_destroy | 자신 파괴시 | ∅ | next_ally_field_unit | create_card | 일루젼미러 효과: 아군 핸드 빈공간 수에 따라 조건에 따른 유닛 소환/필드변경 | instant | medium | 일루젼미러
  - r10 | 핸드에서 소환시 히어로 상태가 3턴 부여 | on_summon | 핸드에서 소환 | ∅ | self | apply_status | 히어로 상태 3턴 | n_turns:3 | high | ∅
  - r11 | 생성 유소울수에 따라 공체 증가 | on_soul_cost | 히어로 상태; 동일 속성 유소울만 생성 | ∅ | self | modify_stats | 동일 속성 유소울 생성 수에 따라 AP/HP 증가 | while_on_field | medium | 히어로 상태
  - r12 | B→A : 공격기술 기술간파, 방어기술 일루젼미러 변경 | activated | 워터드래곤 B→A | ∅ | self | replace_skill | 공격 기술간파; 방어 일루젼미러 | instant | medium | 랭크 진화

### X08370 | 루루아라크 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 위압의포효 [●● 히어로]: 아군 필드에 있는 "루루아라크" 1을 상위랭크로 변경하고 아군 필드에 "루루아라크"가 없으면 아군 소각장에 위치한 "루루아라크" 1을 삭제하고, 아군 핸드 빈공간에 "루루아라크N"을 소환. / N→C : 방체1증가, 레벨1증가(유소울) / C→B : 영웅적위업 방어기술추가, 무소울1 유소울로 교체 / B→A : 공격기술 공포공격, 방어기술 캣송 변경 / ◇ 영웅적위업 : 방어시, 아군 보유한 히어로 카운터를 1 증가 후 방어기술을 기선제압으로 영구 추가변경. / ◇ 캣송 : 자신 파괴시, 아군 백필드에 동물의휴식처가 존재하면 동물의휴식처 개수에 따라 아군 필드 다음 위치에 캣종족 유닛 소환. (1:캣히어로, 2:와일드캣, 3:아리에츠, 4:아리에츠A) / ▶ 핸드에서 소환시 히어로 상태가 3턴 부여되어 소환됩니다. / ★ 히어로 상태 : 아군 생성 유소울이 히어로 상태유닛과 동일 속성의 유소울만 생성하면, 생성 유소울수에 따라 공체 증가.
- 특수기술: 영웅적위업/캣송
- 현재 줄(검토 대상):
  - r1 | 아군 필드에 있는 "루루아라크" 1을 상위랭크로 변경 | activated | 아군 필드에 루루아라크 존재; 히어로 소울 ●● | ●● | ally_field_unit_1 | transform_card | 루루아라크 상위 랭크 | instant | medium | 위압의포효
  - r2 | 아군 소각장에 위치한 "루루아라크" 1을 삭제 | activated | 아군 필드에 루루아라크 없음; 소각장에 루루아라크 존재 | ∅ | ally_discard_pile | destroy | 루루아라크 1 삭제 | instant | high | 위압의포효
  - r3 | 아군 핸드 빈공간에 "루루아라크N"을 소환 | activated | 아군 필드에 루루아라크 없음; 소각장 삭제 후 | ∅ | ally_empty_slot | create_card | 루루아라크N 소환 | instant | medium | 위압의포효
  - r4 | 방체1증가, 레벨1증가(유소울) | activated | 루루아라크 N→C | ∅ | self | modify_stats | DP+1, HP+1 | instant | high | 랭크 진화
  - r5 | 레벨1증가(유소울) | activated | 루루아라크 N→C | 유소울1 | self | modify_level | 레벨+1 | instant | high | 랭크 진화
  - r6 | 영웅적위업 방어기술추가, 무소울1 유소울로 교체 | activated | 루루아라크 C→B | ∅ | self | grant_skill | 영웅적위업 추가; 무소울1→유소울 | instant | medium | 랭크 진화
  - r7 | 방어시, 아군 보유한 히어로 카운터를 1 증가 | on_defend | ∅ | ∅ | own_player | modify_hero_point | 히어로 카운터+1 | instant | high | 영웅적위업
  - r8 | 방어기술을 기선제압으로 영구 추가변경 | on_defend | ∅ | ∅ | self | grant_skill | 기선제압 방어기술 영구 추가 | permanent | high | 영웅적위업
  - r9 | 캣송 : 자신 파괴시 | on_destroy | 자신 파괴시 | ∅ | next_ally_field_unit | create_card | 캣송 효과: 아군 백필드에 동물의휴식처가 존재하면 조건에 따른 유닛 소환/필드변경 | instant | medium | 캣송
  - r10 | 핸드에서 소환시 히어로 상태가 3턴 부여 | on_summon | 핸드에서 소환 | ∅ | self | apply_status | 히어로 상태 3턴 | n_turns:3 | high | ∅
  - r11 | 생성 유소울수에 따라 공체 증가 | on_soul_cost | 히어로 상태; 동일 속성 유소울만 생성 | ∅ | self | modify_stats | 동일 속성 유소울 생성 수에 따라 AP/HP 증가 | while_on_field | medium | 히어로 상태
  - r12 | B→A : 공격기술 공포공격, 방어기술 캣송 변경 | activated | 루루아라크 B→A | ∅ | self | replace_skill | 공격 공포공격; 방어 캣송 | instant | medium | 랭크 진화

### X08371 | 무명의괴도 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 라이프콜렉트 [●● 히어로]: 아군 필드에 있는 "무명의괴도" 1을 상위랭크로 변경하고 아군 필드에 "무명의괴도"가 없으면 아군 소각장에 위치한 "무명의괴도" 1을 삭제하고, 아군 핸드 빈공간에 "무명의괴도N"을 소환. / N→C : 방체1증가, 레벨1증가(유소울) / C→B : 영웅적위업 방어기술추가, 무소울1 유소울로 교체. / B→A : 공격기술 약탈공격,방어기술 타임리커버 변경 / ◇ 영웅적위업 : 방어시, 아군 보유한 히어로 카운터를 1 증가 후 방어기술을 기선제압으로 영구 추가변경. / ◇ 타임리커버 : 자신 파괴시, 아군 소각장에 아이템이 존재하면 아군 필드 다음위치에 수리도구를 장착한 클락아울 소환. / ▶ 핸드에서 소환시 히어로 상태가 3턴 부여되어 소환됩니다. / ★ 히어로 상태 : 아군 생성 유소울이 히어로 상태유닛과 동일 속성의 유소울만 생성하면, 생성 유소울수에 따라 공체 증가.
- 특수기술: 영웅적위업/타임리커버
- 현재 줄(검토 대상):
  - r1 | 아군 필드에 있는 "무명의괴도" 1을 상위랭크로 변경 | activated | 아군 필드에 무명의괴도 존재; 히어로 소울 ●● | ●● | ally_field_unit_1 | transform_card | 무명의괴도 상위 랭크 | instant | medium | 라이프콜렉트
  - r2 | 아군 소각장에 위치한 "무명의괴도" 1을 삭제 | activated | 아군 필드에 무명의괴도 없음; 소각장에 무명의괴도 존재 | ∅ | ally_discard_pile | destroy | 무명의괴도 1 삭제 | instant | high | 라이프콜렉트
  - r3 | 아군 핸드 빈공간에 "무명의괴도N"을 소환 | activated | 아군 필드에 무명의괴도 없음; 소각장 삭제 후 | ∅ | ally_empty_slot | create_card | 무명의괴도N 소환 | instant | medium | 라이프콜렉트
  - r4 | 방체1증가, 레벨1증가(유소울) | activated | 무명의괴도 N→C | ∅ | self | modify_stats | DP+1, HP+1 | instant | high | 랭크 진화
  - r5 | 레벨1증가(유소울) | activated | 무명의괴도 N→C | 유소울1 | self | modify_level | 레벨+1 | instant | high | 랭크 진화
  - r6 | 영웅적위업 방어기술추가, 무소울1 유소울로 교체 | activated | 무명의괴도 C→B | ∅ | self | grant_skill | 영웅적위업 추가; 무소울1→유소울 | instant | medium | 랭크 진화
  - r7 | 방어시, 아군 보유한 히어로 카운터를 1 증가 | on_defend | ∅ | ∅ | own_player | modify_hero_point | 히어로 카운터+1 | instant | high | 영웅적위업
  - r8 | 방어기술을 기선제압으로 영구 추가변경 | on_defend | ∅ | ∅ | self | grant_skill | 기선제압 방어기술 영구 추가 | permanent | high | 영웅적위업
  - r9 | 타임리커버 : 자신 파괴시 | on_destroy | 자신 파괴시 | ∅ | next_ally_field_unit | create_card | 타임리커버 효과: 아군 소각장에 아이템이 존재하면 조건에 따른 유닛 소환/필드변경 | instant | medium | 타임리커버
  - r10 | 핸드에서 소환시 히어로 상태가 3턴 부여 | on_summon | 핸드에서 소환 | ∅ | self | apply_status | 히어로 상태 3턴 | n_turns:3 | high | ∅
  - r11 | 생성 유소울수에 따라 공체 증가 | on_soul_cost | 히어로 상태; 동일 속성 유소울만 생성 | ∅ | self | modify_stats | 동일 속성 유소울 생성 수에 따라 AP/HP 증가 | while_on_field | medium | 히어로 상태
  - r12 | B→A : 공격기술 약탈공격,방어기술 타임리커버 변경 | activated | 무명의괴도 B→A | ∅ | self | replace_skill | 공격 약탈공격; 방어 타임리커버 | instant | medium | 랭크 진화

### X08372 | 뉴제 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 강렬한집중 [●● 히어로]: 아군 필드에 있는 "뉴제" 1을 상위랭크로 변경하고 아군 필드에 "뉴제"가 없으면 아군 소각장에 위치한 "뉴제" 1을 삭제하고, 아군 핸드 빈공간에 "뉴제N"을 소환. / N→C : 방체1증가, 레벨1증가(유소울) / C→B : 영웅적위업 방어기술추가, 무소울1 유소울로 교체. / B→A : 공격기술 분기공격, 방어기술 어스쇼크 변경 / ◇ 영웅적위업 : 방어시, 아군 보유한 히어로 카운터를 1 증가 후 방어기술을 기선제압으로 영구 추가변경. / ◇ 어스쇼크 : 자신 파괴시, 아군의 LP 수치에 따라 아군 필드 다음위치에 샌드소속 유닛을 소환. / (0 : 바위정령C, 1 : 언더데저트, 2 : 어스킹, 3이상 : 샌드스태츄) / ▶ 핸드에서 소환시 히어로 상태가 3턴 부여되어 소환됩니다. / ★ 히어로 상태 : 아군 생성 유소울이 히어로 상태유닛과 동일 속성의 유소울만 생성하면, 생성 유소울수에 따라 공체 증가.
- 특수기술: 영웅적위업/어스쇼크
- 현재 줄(검토 대상):
  - r1 | 아군 필드에 있는 "뉴제" 1을 상위랭크로 변경 | activated | 아군 필드에 뉴제 존재; 히어로 소울 ●● | ●● | ally_field_unit_1 | transform_card | 뉴제 상위 랭크 | instant | medium | 강렬한집중
  - r2 | 아군 소각장에 위치한 "뉴제" 1을 삭제 | activated | 아군 필드에 뉴제 없음; 소각장에 뉴제 존재 | ∅ | ally_discard_pile | destroy | 뉴제 1 삭제 | instant | high | 강렬한집중
  - r3 | 아군 핸드 빈공간에 "뉴제N"을 소환 | activated | 아군 필드에 뉴제 없음; 소각장 삭제 후 | ∅ | ally_empty_slot | create_card | 뉴제N 소환 | instant | medium | 강렬한집중
  - r4 | 방체1증가, 레벨1증가(유소울) | activated | 뉴제 N→C | ∅ | self | modify_stats | DP+1, HP+1 | instant | high | 랭크 진화
  - r5 | 레벨1증가(유소울) | activated | 뉴제 N→C | 유소울1 | self | modify_level | 레벨+1 | instant | high | 랭크 진화
  - r6 | 영웅적위업 방어기술추가, 무소울1 유소울로 교체 | activated | 뉴제 C→B | ∅ | self | grant_skill | 영웅적위업 추가; 무소울1→유소울 | instant | medium | 랭크 진화
  - r7 | 방어시, 아군 보유한 히어로 카운터를 1 증가 | on_defend | ∅ | ∅ | own_player | modify_hero_point | 히어로 카운터+1 | instant | high | 영웅적위업
  - r8 | 방어기술을 기선제압으로 영구 추가변경 | on_defend | ∅ | ∅ | self | grant_skill | 기선제압 방어기술 영구 추가 | permanent | high | 영웅적위업
  - r9 | 어스쇼크 : 자신 파괴시 | on_destroy | 자신 파괴시 | ∅ | next_ally_field_unit | create_card | 어스쇼크 효과: 아군의 LP 수치에 따라 조건에 따른 유닛 소환/필드변경 | instant | medium | 어스쇼크
  - r10 | 핸드에서 소환시 히어로 상태가 3턴 부여 | on_summon | 핸드에서 소환 | ∅ | self | apply_status | 히어로 상태 3턴 | n_turns:3 | high | ∅
  - r11 | 생성 유소울수에 따라 공체 증가 | on_soul_cost | 히어로 상태; 동일 속성 유소울만 생성 | ∅ | self | modify_stats | 동일 속성 유소울 생성 수에 따라 AP/HP 증가 | while_on_field | medium | 히어로 상태
  - r12 | B→A : 공격기술 분기공격, 방어기술 어스쇼크 변경 | activated | 뉴제 B→A | ∅ | self | replace_skill | 공격 분기공격; 방어 어스쇼크 | instant | medium | 랭크 진화

### X08373 | 케를랑 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 천상의벼락 [●● 히어로]: 아군 필드에 있는 "케를랑" 1을 상위랭크로 변경하고 아군 필드에 "케를랑"이 없으면 아군 소각장에 위치한 "케를랑" 1을 삭제하고, 아군 핸드 빈공간에 "케를랑N"을 소환. / N→C : 방체1증가, 레벨1증가(유소울) / C→B : 영웅적위업 방어기술추가, 무소울1 유소울로 교체. / B→A : 공격기술 연합공격,방어기술 글리터윈드 변경 / ◇ 영웅적위업 : 방어시, 아군 보유한 히어로 카운터를 1 증가 후 방어기술을 기선제압으로 영구 추가변경. / ◇ 글리터윈드 : 자신 파괴시, 적군 핸드 1번 카드의 속성에 따라 아군 필드 다음 위치에 유닛을 소환. / (암,불,물,대지 : 악령퇴치자B, 숲,금속,빛,무 : 빛의무녀) / ▶ 핸드에서 소환시 히어로 상태가 3턴 부여되어 소환됩니다. / ★ 히어로 상태 : 아군 생성 유소울이 히어로 상태유닛과 동일 속성의 유소울만 생성하면, 생성 유소울수에 따라 공체 증가.
- 특수기술: 영웅적위업/글리터윈드
- 현재 줄(검토 대상):
  - r1 | 아군 필드에 있는 "케를랑" 1을 상위랭크로 변경 | activated | 아군 필드에 케를랑 존재; 히어로 소울 ●● | ●● | ally_field_unit_1 | transform_card | 케를랑 상위 랭크 | instant | medium | 천상의벼락
  - r2 | 아군 소각장에 위치한 "케를랑" 1을 삭제 | activated | 아군 필드에 케를랑 없음; 소각장에 케를랑 존재 | ∅ | ally_discard_pile | destroy | 케를랑 1 삭제 | instant | high | 천상의벼락
  - r3 | 아군 핸드 빈공간에 "케를랑N"을 소환 | activated | 아군 필드에 케를랑 없음; 소각장 삭제 후 | ∅ | ally_empty_slot | create_card | 케를랑N 소환 | instant | medium | 천상의벼락
  - r4 | 방체1증가, 레벨1증가(유소울) | activated | 케를랑 N→C | ∅ | self | modify_stats | DP+1, HP+1 | instant | high | 랭크 진화
  - r5 | 레벨1증가(유소울) | activated | 케를랑 N→C | 유소울1 | self | modify_level | 레벨+1 | instant | high | 랭크 진화
  - r6 | 영웅적위업 방어기술추가, 무소울1 유소울로 교체 | activated | 케를랑 C→B | ∅ | self | grant_skill | 영웅적위업 추가; 무소울1→유소울 | instant | medium | 랭크 진화
  - r7 | 방어시, 아군 보유한 히어로 카운터를 1 증가 | on_defend | ∅ | ∅ | own_player | modify_hero_point | 히어로 카운터+1 | instant | high | 영웅적위업
  - r8 | 방어기술을 기선제압으로 영구 추가변경 | on_defend | ∅ | ∅ | self | grant_skill | 기선제압 방어기술 영구 추가 | permanent | high | 영웅적위업
  - r9 | 글리터윈드 : 자신 파괴시 | on_destroy | 자신 파괴시 | ∅ | next_ally_field_unit | create_card | 글리터윈드 효과: 적군 핸드 1번 카드의 속성에 따라 조건에 따른 유닛 소환/필드변경 | instant | medium | 글리터윈드
  - r10 | 핸드에서 소환시 히어로 상태가 3턴 부여 | on_summon | 핸드에서 소환 | ∅ | self | apply_status | 히어로 상태 3턴 | n_turns:3 | high | ∅
  - r11 | 생성 유소울수에 따라 공체 증가 | on_soul_cost | 히어로 상태; 동일 속성 유소울만 생성 | ∅ | self | modify_stats | 동일 속성 유소울 생성 수에 따라 AP/HP 증가 | while_on_field | medium | 히어로 상태
  - r12 | B→A : 공격기술 연합공격,방어기술 글리터윈드 변경 | activated | 케를랑 B→A | ∅ | self | replace_skill | 공격 연합공격; 방어 글리터윈드 | instant | medium | 랭크 진화

### X08374 | 아우에디케 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: ★ 기술파괴 : AP1 이상 공격시 상대 특수기술을 일반공격으로 변경후 상대가 보유했던 특수 공격/방어기술 수만큼 추가데미지(해당 기술은 균형의수호자 방어기술을 제외한 모든 방어기술보다 먼저 발동합니다).예)제티레이를 공격시 방어무시와 기선제압을 일반공격 변경 후 추가 2데미지.▶ 섀도우오라(선택) ○ : 아군 남은 무소울을 모두 소각한 후, 소각한 무소울 수에 따라 효과가 발동.1소울 : 자신의 AP/HP +1.2소울 : 자신과 아군 필드 유닛 1의 AP/HP+1.3소울 이상 : 자신과 아군 필드 유닛 1의 AP/HP+2
- 특수기술: 기술파괴
- 현재 줄(검토 대상):
  - r1 | 상대 특수기술을 일반공격으로 변경 | on_attack | AP 1 이상 공격 | ∅ | enemy_field_unit_1 | replace_skill | 특수기술→일반공격 | this_attack | high | 기술파괴
  - r2 | 보유했던 특수 공격/방어기술 수만큼 추가데미지 | on_attack | AP 1 이상 공격 | ∅ | enemy_field_unit_1 | add_bonus_damage | 추가 피해=변경한 특수기술 수 | this_attack | medium | 기술파괴
  - r3 | 아군 남은 무소울을 모두 소각 | activated | 섀도우오라 선택; 무소울 존재 | ○ | own_player | remove_soul | 남은 무소울 전체 소각 | instant | high | 섀도우오라
  - r4 | 1소울 : 자신의 AP/HP +1 | activated | 소각 무소울 수=1 | ∅ | self | modify_stats | AP+1, HP+1 | instant | high | 섀도우오라
  - r5 | 2소울 : 자신과 아군 필드 유닛 1의 AP/HP+1 | activated | 소각 무소울 수=2 | ∅ | ally_field_unit_1 | modify_stats | 자신과 아군 유닛1 AP+1, HP+1 | instant | medium | 섀도우오라
  - r6 | 3소울 이상 : 자신과 아군 필드 유닛 1의 AP/HP+2 | activated | 소각 무소울 수≥3 | ∅ | ally_field_unit_1 | modify_stats | 자신과 아군 유닛1 AP+2, HP+2 | instant | medium | 섀도우오라

### X08375 | 노라 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: ★ 기술파괴 : AP1 이상 공격시 상대 특수기술을 일반공격으로 변경후 상대가 보유했던 특수 공격/방어기술 수만큼 추가데미지(해당 기술은 균형의수호자 방어기술을 제외한 모든 방어기술보다 먼저 발동합니다).예)제티레이를 공격시 방어무시와 기선제압을 일반공격 변경 후 추가 2데미지.▶ 섀도우오라(평온) ○○ : 적 최고 KILL수 유닛 1에게 평온상태 1턴 부여(KILL수가 동일한 유닛이면, 맨 앞 유닛만 적용되며 KILL수가 0이어도 맨 앞 유닛 1에게 효과 발동).▶ 평온상태 : 상태 해제시, 적군 소각장 맨 위 유닛 1과 위치를 교체한다
- 특수기술: 기술파괴
- 현재 줄(검토 대상):
  - r1 | 상대 특수기술을 일반공격으로 변경 | on_attack | AP 1 이상 공격 | ∅ | enemy_field_unit_1 | replace_skill | 특수기술→일반공격 | this_attack | high | 기술파괴
  - r2 | 특수 공격/방어기술 수만큼 추가데미지 | on_attack | AP 1 이상 공격 | ∅ | enemy_field_unit_1 | add_bonus_damage | 추가 피해=변경한 특수기술 수 | this_attack | medium | 기술파괴
  - r3 | 적 최고 KILL수 유닛 1에게 평온상태 1턴 부여 | activated | 섀도우오라; 동률이면 맨 앞; KILL 0도 적용 | ○○ | enemy_field_unit_1 | apply_status | 평온상태 1턴 | n_turns:1 | medium | 섀도우오라
  - r4 | 적군 소각장 맨 위 유닛 1과 위치를 교체 | on_status_end | 평온상태 해제 | ∅ | enemy_discard_pile | move_card | 평온상태 유닛과 적 소각장 맨 위 유닛 위치 교체 | instant | medium | 평온상태

### X08377 | 드래곤로드 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: ★ 블러드밤 : 자신 파괴시, 아군 핸드 카드 1 파괴 후 자신을 파괴시킨 상대 유닛1 파괴. / ★ 트라이브오라 : 아군 필드 자신과 같은 종족의 유닛은 AP/HP +1 (자신제외)
- 특수기술: 블러드밤
- 현재 줄(검토 대상):
  - r1 | 자신 파괴시, 아군 핸드 카드 1 파괴 | on_destroy | 자신 파괴시 | ∅ | ally_hand_card_one | destroy | ∅ | instant | high | ∅
  - r2 | 자신을 파괴시킨 상대 유닛1 파괴 | on_destroy | 자신 파괴시 | ∅ | enemy_field_unit_1 | destroy | ∅ | instant | high | ∅
  - r3 | 아군 필드 자신과 같은 종족의 유닛은 AP/HP +1 (자신제외) | passive | 자신과 같은 종족, 자신 제외 | ∅ | all_allies | modify_stats | AP=+1;HP=+1 | while_on_field | medium | 복합 오오라

### X08378 | 레베카 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: ★ 트라이브어택 : AP 1 이상 공격시 아군 필드 자신을 제외한 같은 종족 유닛수만큼 추가데미지. / ★ 트라이브오라 : 아군 필드 자신과 같은 종족의 유닛은 AP/HP +1 (자신제외)
- 특수기술: 트라이브어택
- 현재 줄(검토 대상):
  - r1 | AP 1 이상 공격시 아군 필드 자신을 제외한 같은 종족 유닛수만큼 추가데미지. | on_attack | AP 1 이상 | ∅ | opponent | add_bonus_damage | 자신 제외 같은 종족 아군 유닛 수만큼 | this_attack | medium | 산식
  - r2 | 아군 필드 자신과 같은 종족의 유닛은 AP/HP +1 (자신제외) | passive | 자신과 같은 종족, 자신 제외 | ∅ | all_allies | modify_stats | AP=+1;HP=+1 | while_on_field | medium | 복합 오오라

### X08379 | 아츠카에삭 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: ★ 강한은폐공격 : 공격시 자신의 DP+2. / ★ 트라이브오라 : 아군 필드 자신과 같은 종족의 유닛은 AP/HP +1 (자신제외)
- 특수기술: 강한은폐
- 현재 줄(검토 대상):
  - r1 | 공격시 자신의 DP+2. | on_attack | 공격시 | ∅ | self | modify_stats | DP=+2 | this_attack | high | ∅
  - r2 | 아군 필드 자신과 같은 종족의 유닛은 AP/HP +1 (자신제외) | passive | 자신과 같은 종족, 자신 제외 | ∅ | all_allies | modify_stats | AP=+1;HP=+1 | while_on_field | medium | 복합 오오라

### X08380 | 레아이이르 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: ★ 용병단지휘 : 아군 필드 머시너리 소속 유닛만큼 적 필드 행동가능 유닛1 방체 감소. / ★ 리더쉽오라 : 아군 필드 자신과 같은 소속의 유닛은 AP/HP +1 (자신제외)
- 특수기술: 용병단지휘
- 현재 줄(검토 대상):
  - r1 | 아군 필드 머시너리 소속 유닛만큼 적 필드 행동가능 유닛1 방체 감소. | on_attack | 아군 필드 머시너리 소속 유닛 수 | ∅ | enemy_field_unit_1 | modify_stats | DP/HP=머시너리 소속 아군 수만큼 감소 | n_turns:1 | medium | 산식
  - r2 | 아군 필드 자신과 같은 소속의 유닛은 AP/HP +1 (자신제외) | passive | 자신과 같은 소속, 자신 제외 | ∅ | all_allies | modify_stats | AP=+1;HP=+1 | while_on_field | medium | 복합 오오라

### X08381 | 에메스 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: ★ 강한돌진공격 : 상대를 공격시 자신의 AP에 DP×2를 더해 공격한다 (추가공격데미지). / ★ 트라이브오라 : 아군 필드 자신과 같은 종족의 유닛은 AP/HP +1 (자신제외)
- 특수기술: 강한돌진/돌진공격
- 현재 줄(검토 대상):
  - r1 | 상대를 공격시 자신의 AP에 DP×2를 더해 공격한다 (추가공격데미지) | on_attack | 상대를 공격시 | ∅ | opponent | add_bonus_damage | 자신 DP×2 | this_attack | medium | 산식
  - r2 | 아군 필드 자신과 같은 종족의 유닛은 AP/HP +1 (자신제외) | passive | 자신과 같은 종족, 자신 제외 | ∅ | all_allies | modify_stats | AP=+1;HP=+1 | while_on_field | medium | 복합 오오라

### X08382 | 프링콘 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: ★ 순화능력 : AP 1 이상으로 공격시 상대 AP가 5 이상이면 공격 후 상대 AP/DP=0. / ★ 평화의상징 : 기술 보유 유닛을 파괴시킨 유닛은 "평화의비둘기" 카드로 교체. / ★ 리더쉽오라 : 아군 필드 자신과 같은 소속의 유닛은 AP/HP +1 (자신제외)
- 특수기술: 순화능력/평화의상징
- 현재 줄(검토 대상):
  - r1 | 상대 AP/DP=0 | on_attack | AP 1 이상 공격; 상대 AP≥5 | ∅ | enemy_field_unit_1 | set_stats | AP=0, DP=0 | this_attack | high | 순화능력
  - r2 | 기술 보유 유닛을 파괴시킨 유닛은 평화의비둘기 카드로 교체 | on_kill | 기술 보유 유닛 파괴 | ∅ | self | transform_card | 평화의비둘기로 교체 | instant | medium | 평화의상징
  - r3 | 아군 필드 자신과 같은 소속의 유닛은 AP/HP +1 (자신제외) | passive | 동일 소속; 자신 제외 | ∅ | all_allies | modify_stats | AP+1, HP+1 | while_on_field | high | 리더쉽오라

### X08383 | 희망의기사 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: ★ 신천지발견 : AP 1 이상 공격시, 아군 핸드 유닛 1의 유지비1을 해당 카드 속성의 유소울로 영구히 변경한다.(카드의 속성은 카드 테두리의 색으로 알수 있습니다). / ★ 에카마엘상태 : 에카마엘 지형 수에 따라 홀수일 때 AP+1, 짝수일 때 HP+1.▶ 에카마엘 상태는 매턴 소울코스트시 갱신됩니다.▶ 희망의기사는 에카마엘 유닛이지만 다른 유닛으로 변경되지 않습니다
- 특수기술: 신천지발견
- 현재 줄(검토 대상):
  - r1 | 아군 핸드 유닛 1의 유지비1을 해당 카드 속성의 유소울로 영구히 변경한다. | on_attack | AP 1 이상 공격 | ∅ | ally_hand_unit_one | modify_upkeep | 유지비1을 해당 카드 속성 유소울로 영구 변경 | permanent | medium | 신천지발견
  - r2 | 에카마엘 지형 수에 따라 홀수일 때 AP+1, 짝수일 때 HP+1 | on_soul_cost | 에카마엘 상태; 매턴 소울코스트시 갱신 | ∅ | self | modify_stats | 지형 홀수 AP+1, 짝수 HP+1 | instant | medium | 에카마엘상태

### X08384 | 라테프트 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 마일리지상점이동 / 라테프트의검[공격기술] : 적 1 파괴시, 아군 핸드/필드 잉그롯테의 공체 영구히 1 증가 / (해당 스킬로 인하여 스탯이 영구증가 하더라도 대상 유닛의 감소/증가된 능력치는 변경되지 않습니다.) / 디멘션게이트[방어기술] / : 자신 파괴시, 자신 KILL 수가 2 이상이고 아군 소각장에 라테프트 혹은 잉그롯테 유닛이 존재하면, 소각장 맨 위의 해당 유닛 1을 원본 상태로 아군 핸드 빈공간 1에 이동시키고 소각장에서 제거. / ※ 자신 KILL 수가 2 이상이고 아군 소각장에 라테프트 혹은 잉그롯테 유닛이 존재하지 않으면, 자신을 원본상태로 아군 핸드 빈공간 1에 이동시키고 소각장에서 제거. / 상성 / 잉그롯테 -> 라테프트 : AP/HP +2 / 라테프트 -> 잉그롯테 : AP/HP +2
- 특수기술: 라테프트의검/디멘션게이트
- 현재 줄(검토 대상):
  - r1 | 적 1 파괴시, 아군 핸드/필드 잉그롯테의 공체 영구히 1 증가 | on_kill | 적 유닛 파괴 | ∅ | all_allies | modify_stats | 잉그롯테 AP+1, HP+1 영구 | permanent | medium | 라테프트의검
  - r2 | 소각장 맨 위의 해당 유닛 1을 원본 상태로 아군 핸드 빈공간 1에 이동 | on_destroy | 자신 파괴시; KILL≥2; 소각장에 라테프트 또는 잉그롯테 존재 | ∅ | ally_hand_card_one | move_card | 소각장 맨 위 해당 유닛을 원본 상태로 핸드 이동 | instant | medium | 디멘션게이트
  - r3 | 자신을 원본상태로 아군 핸드 빈공간 1에 이동 | on_destroy | 자신 파괴시; KILL≥2; 소각장에 라테프트·잉그롯테 없음 | ∅ | ally_hand_card_one | move_card | 자신 원본 상태로 핸드 이동 | instant | medium | 디멘션게이트
  - r4 | 잉그롯테 -> 라테프트 : AP/HP +2 | passive | 상성 대상 라테프트 | ∅ | self | modify_stats | AP+2, HP+2 | while_on_field | high | 상성
  - r5 | 라테프트 -> 잉그롯테 : AP/HP +2 | passive | 상성 대상 잉그롯테 | ∅ | self | modify_stats | AP+2, HP+2 | while_on_field | high | 상성

### X08385 | 잉그롯테 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 마일리지상점이동 / 잉그롯테의빛[공격기술] : 적 1 파괴시, 아군 핸드/필드 라테프트의 공체 영구히 1 증가 / (해당 스킬로 인하여 스탯이 영구증가 하더라도 대상 유닛의 감소/증가된 능력치는 변경되지 않습니다.) / 디멘션게이트[방어기술] / : 자신 파괴시, 자신 KILL 수가 2 이상이고 아군 소각장에 라테프트 혹은 잉그롯테 유닛이 존재하면, 소각장 맨 위의 해당 유닛 1을 원본 상태로 아군 핸드 빈공간 1에 이동시키고 소각장에서 제거. / ※ 자신 KILL 수가 2 이상이고 아군 소각장에 라테프트 혹은 잉그롯테 유닛이 존재하지 않으면, 자신을 원본상태로 아군 핸드 빈공간 1에 이동시키고 소각장에서 제거. / 상성 / 잉그롯테 -> 라테프트 : AP/HP +2 / 라테프트 -> 잉그롯테 : AP/HP +2
- 특수기술: 잉그롯테의빛/디멘션게이트
- 현재 줄(검토 대상):
  - r1 | 적 1 파괴시, 아군 핸드/필드 라테프트의 공체 영구히 1 증가 | on_kill | 적 유닛 파괴 | ∅ | all_allies | modify_stats | 라테프트 AP+1, HP+1 영구 | permanent | medium | 잉그롯테의빛
  - r2 | 소각장 맨 위의 해당 유닛 1을 원본 상태로 아군 핸드 빈공간 1에 이동 | on_destroy | 자신 파괴시; KILL≥2; 소각장에 라테프트 또는 잉그롯테 존재 | ∅ | ally_hand_card_one | move_card | 소각장 맨 위 해당 유닛 원본 상태로 핸드 이동 | instant | medium | 디멘션게이트
  - r3 | 자신을 원본상태로 아군 핸드 빈공간 1에 이동 | on_destroy | 자신 파괴시; KILL≥2; 소각장에 라테프트·잉그롯테 없음 | ∅ | ally_hand_card_one | move_card | 자신 원본 상태로 핸드 이동 | instant | medium | 디멘션게이트

### X08386 | 레아 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 마일리지상점이동 / ★ 플라잉샷 : AP 1 이상 공격시, 자신의 코인의 앞면 뜬 수치별로 기술을 영구히 변경 후 공격한다. / 0코인 : 플라잉샷 / 1코인 : 플레임포션 / 2코인 : 연금술사의불 / 3코인 이상 : 헬파이어 / ★ 플레임포션 : AP 1 이상 공격시, 적 필드 다음 유닛의 공체 1 감소. / ★ 연금술사의불 : AP 1 이상 공격시, 적 필드 다음 유닛 1, 2 공체 1 감소. / ★ 헬파이어 : AP 1 이상 공격시, 배틀필드를 제외한 적 필드 유닛 전체 공체 1 감소.
- 특수기술: 플라잉샷/플레임포션
- 현재 줄(검토 대상):
  - r1 | 자신의 코인의 앞면 뜬 수치별로 기술을 영구히 변경 후 공격 | on_attack | AP 1 이상 공격 | ∅ | self | replace_skill | 앞면0 플라잉샷; 1 플레임포션; 2 연금술사의불; 3+ 헬파이어 | permanent | medium | 플라잉샷
  - r2 | 적 필드 다음 유닛의 공체 1 감소 | on_attack | AP 1 이상 공격; 플레임포션 기술 보유 | ∅ | next_enemy_field_unit | modify_stats | AP-1, HP-1 | this_attack | high | 플레임포션
  - r3 | 적 필드 다음 유닛 1, 2 공체 1 감소 | on_attack | AP 1 이상 공격; 연금술사의불 기술 보유 | ∅ | next_enemy_field_unit | modify_stats | 다음 적 유닛1,2 AP-1, HP-1 | this_attack | medium | 연금술사의불
  - r4 | 배틀필드를 제외한 적 필드 유닛 전체 공체 1 감소 | on_attack | AP 1 이상 공격; 헬파이어 기술 보유 | ∅ | all_enemies | modify_stats | AP-1, HP-1; 배틀필드 제외 | this_attack | medium | 헬파이어

### X08387 | 실험체25호 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 야수숙련 / AP1 이상 공격시, 공격 당한 유닛이 야수면 +2추가 데미지를 준다. / ▶ 해당 카드는 5글자 카드입니다.
- 특수기술: 야수숙련
- 현재 줄(검토 대상):
  - r1 | AP1 이상 공격시, 공격 당한 유닛이 야수면 +2추가 데미지를 준다. | on_attack | AP1 이상, 공격 당한 유닛이 야수 | ∅ | opponent | add_bonus_damage | 추가 데미지 +2 | this_attack | medium | 조건부

### X08388 | 머슈룸매지션 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 광분공격 / 공격시 자신의 HP=1, 감소한 HP가 AP에 더해진다.(추가데미지) / ▶ 해당 유닛은 상성을 가지고 있습니다. / 머슈룸매지션 → 머슈르멘트 : HC +1, AP/HP +1. / 머슈르멘트 → 머슈룸매지션 : HC -1, AP +1
- 특수기술: 광분공격
- 현재 줄(검토 대상):
  - r1 | 공격시 자신의 HP=1, 감소한 HP가 AP에 더해진다. | on_attack | 공격시 | ∅ | self | other | HP를 1로 변경하고 감소한 HP를 AP에 더함 | this_attack | medium | 복합·자기 HP/AP 연동
