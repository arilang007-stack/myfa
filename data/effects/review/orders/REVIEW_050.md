# REVIEW_050 — 효과 32개 재검수 (X02305 ~ X02347, 종류: 아이템)

이 작업은 **이미 만들어진 효과 표를 원문과 다시 대조해 틀린 곳을 찾는 일**이다. 새로 분류하는 일이 아니다. 이전 맥락은 없다고 생각하고 아래 순서를 **번호대로** 따른다.

## 순서
1. **`data/effects/review/REVIEW_RULES.md`를 끝까지 읽는다.** 판정 기준·오류 유형·출력 형식이 거기 있다. (읽지 않고 시작하면 결과를 쓸 수 없다.)
2. **`data/effects/orders/LITE_RULES.md`를 끝까지 읽는다.** 허용 값(trigger/target/operation/duration)과 확정 규칙이 거기 있다.
3. 이 파일 아래의 ID 블록을 **위에서부터 하나씩** 읽는다. 블록마다 REVIEW_RULES 3장의 순서(원문 조각 나누기 → 조각마다 대응 줄 찾기 → 줄 점검 → 판정)를 **실제로 수행**한다. 코드·키워드 검색으로 자동 판정하지 않는다.
4. ID마다 판정 한 줄을 `data/effects/review/results/REVIEW_050_verdict.csv`에 쓴다 (OK / FIX / ASK).
5. FIX인 ID는 **그 ID의 줄 전체를 고친 버전**으로 `data/effects/review/results/REVIEW_050_fixrows.csv`에 쓴다 (12열 표준 형식, REVIEW_RULES 6장).
6. 제출 전에 REVIEW_RULES 8장의 자체 점검을 한다.
7. `data/effects/PROGRESS.md` 맨 아래에 한 줄 추가하고, 작업 브랜치 `chatgpt-workspace`에만 저장한다(`main`은 읽기 전용). 그다음 **멈추고** 보고한다. 다음 주문서는 사용자가 지시할 때만 시작한다.

- 결과 파일 1: `data/effects/review/results/REVIEW_050_verdict.csv`
- 결과 파일 2: `data/effects/review/results/REVIEW_050_fixrows.csv` (FIX가 하나도 없으면 헤더만 있는 파일)
- 보고 형식(한 줄): `REVIEW_050 완료. ID 32/32, OK a / FIX b / ASK c, 불확실: X0….`
- 이 파일에 있는 ID만 다룬다. 다른 ID·다른 파일의 내용을 가져와 섞지 않는다.

## 줄 표기법
현재 줄은 `r번호 | source_span | trigger | condition | cost | target | operation | value | duration | confidence | note` 순서다. `∅`는 빈칸이다. 원문의 `/`는 카드 위 줄바꿈 자리이므로 문장을 이어서 읽는다.

---

### X02305 | 아이올라이트 | 아이템 | 카드 1장
- 효과문: +1 / +1 / +1 / 혼령흡수능력부여
- 능력_규칙설명: 혼령흡수 / 공격시, 적에게 데미지를 주지 못한 경우 상대유닛은 영구히 일반공격,방어기술로 변경 후 자신의 공격과 방어특수능력을 상대유닛의 특수능력으로 변경. / 2010년 여름 대박부스터 이벤트에서 획득 가능합니다. / 대박 부스터에서 직접 뽑으시거나, 카핀 탈리스만을 통해 획득하실 수 있습니다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +1 / +1 / +1 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+1;dp=+1;hp=+1 | while_equipped | high | ∅
  - r2 | 혼령흡수능력부여 | passive | ∅ | ∅ | equipped_unit | grant_skill | 혼령흡수 | while_equipped | medium | 아이템 장착 중 기술 부여
  - r3 | 상대유닛은 영구히 일반공격,방어기술로 변경 | on_attack | 공격 후 상대에게 데미지를 주지 못함 | ∅ | opponent | replace_skill | skill=일반공격;방어기술 | permanent | high | 혼령흡수 효과
  - r4 | 자신의 공격과 방어특수능력을 상대유닛의 특수능력으로 변경 | on_attack | 공격 후 상대에게 데미지를 주지 못함 | ∅ | self | replace_skill | skill=상대 유닛의 특수능력 | n_turns:1 | medium | 혼령흡수 효과; 변경되는 기술 슬롯/범위는 원문상 불명확

### X02306 | 루벨라이트 | 아이템 | 카드 1장
- 효과문: +1 / +1 / +1 / 룬워드능력부여
- 능력_규칙설명: 룬워드 / 자신파괴시, 자신 레벨 이하인 아군필드 유닛전체 광폭화상태 2턴간 부여. / 2010년 여름 대박부스터 이벤트에서 획득 가능합니다. / 대박 부스터에서 직접 뽑으시거나, 카핀 탈리스만을 통해 획득하실 수 있습니다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +1 / +1 / +1 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+1;dp=+1;hp=+1 | while_equipped | high | ∅
  - r2 | 룬워드능력부여 | passive | ∅ | ∅ | equipped_unit | grant_skill | 룬워드 | while_equipped | medium | 아이템 장착 중 기술 부여
  - r3 | 자신 레벨 이하인 아군필드 유닛전체 광폭화상태 2턴간 부여 | on_destroy | 자신 파괴; 아군 유닛 레벨 ≤ 자신 레벨 | ∅ | all_allies | apply_status | status=광폭화 | n_turns:2 | high | 룬워드 효과

### X02307 | 인디콜라이트 | 아이템 | 카드 1장
- 효과문: +1 / +1 / +1 / 바다의지원능력부여
- 능력_규칙설명: 바다의지원 / 자신 파괴시, 아군필드 다음위치에 모두 물 유소울인 풍생수1 소환. 적군필드 다음위치에 모두 무소울인 풍생수1 소환. / 2010년 여름 대박부스터 이벤트에서 획득 가능합니다. / 대박 부스터에서 직접 뽑으시거나, 카핀 탈리스만을 통해 획득하실 수 있습니다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +1 / +1 / +1 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+1;dp=+1;hp=+1 | while_equipped | high | ∅
  - r2 | 바다의지원능력부여 | passive | ∅ | ∅ | equipped_unit | grant_skill | 바다의지원 | while_equipped | medium | 아이템 장착 중 기술 부여
  - r3 | 아군필드 다음위치에 모두 물 유소울인 풍생수1 소환 | on_destroy | 자신 파괴 | ∅ | next_ally_field_unit | create_card | card=풍생수1;souls=all_water | instant | medium | 바다의지원 효과; 다음 위치 소환
  - r4 | 적군필드 다음위치에 모두 무소울인 풍생수1 소환 | on_destroy | 자신 파괴 | ∅ | next_enemy_field_unit | create_card | card=풍생수1;souls=all_colorless | instant | medium | 바다의지원 효과; 다음 위치 소환

### X02308 | 제이다이트 | 아이템 | 카드 1장
- 효과문: +1 / +1 / +1 / 숲의분노능력부여
- 능력_규칙설명: 숲의분노 / 자신파괴시, 아군 백필드 지형이 적 백필드 지형보다 적다면, 적 백필드 지형1 파괴 후 아군 백필드 빈공간1에 넝쿨숲 생성. / 2010년 여름 대박부스터 이벤트에서 획득 가능합니다. / 대박 부스터에서 직접 뽑으시거나, 카핀 탈리스만을 통해 획득하실 수 있습니다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +1 / +1 / +1 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+1;dp=+1;hp=+1 | while_equipped | high | ∅
  - r2 | 숲의분노능력부여 | passive | ∅ | ∅ | equipped_unit | grant_skill | 숲의분노 | while_equipped | medium | 아이템 장착 중 기술 부여
  - r3 | 적 백필드 지형1 파괴 | on_destroy | 자신 파괴; 아군 백필드 지형 수 < 적 백필드 지형 수 | ∅ | enemy_backfield_terrain | destroy | ∅ | instant | medium | 숲의분노 효과; 적 백필드 지형 1개 파괴
  - r4 | 아군 백필드 빈공간1에 넝쿨숲 생성 | on_destroy | 자신 파괴; 아군 백필드 지형 수 < 적 백필드 지형 수 | ∅ | ally_backfield_terrain | create_card | card=넝쿨숲;count=1 | instant | high | 숲의분노 효과; 아군 백필드 빈 공간에 생성

### X02309 | 쿤자이트 | 아이템 | 카드 1장
- 효과문: +1 / +1 / +1 / 코인약탈능력부여
- 능력_규칙설명: 코인약탈 / 적1 파괴시, 자신의 코인 수 1이 영구히 증가한다. / 2010년 여름 대박부스터 이벤트에서 획득 가능합니다. / 대박 부스터에서 직접 뽑으시거나, 카핀 탈리스만을 통해 획득하실 수 있습니다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +1 / +1 / +1 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+1;dp=+1;hp=+1 | while_equipped | high | ∅
  - r2 | 코인약탈능력부여 | passive | ∅ | ∅ | equipped_unit | grant_skill | 코인약탈 | while_equipped | medium | 아이템 장착 중 기술 부여
  - r3 | 자신의 코인 수 1이 영구히 증가한다 | on_kill | 적 1 파괴 | ∅ | own_player | modify_coin | coin_count=+1 | permanent | high | 코인약탈 효과

### X02310 | 시트린 | 아이템 | 카드 1장
- 효과문: +1 / +1 / +1 / 사기증진능력부여
- 능력_규칙설명: 사기증진 / 자신 파괴시, 자신 레벨 이하인 아군 필드 유닛전체 훈련상태 2턴간 부여. / 2010년 여름 대박부스터 이벤트에서 획득 가능합니다. / 대박 부스터에서 직접 뽑으시거나, 카핀 탈리스만을 통해 획득하실 수 있습니다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +1 / +1 / +1 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+1;dp=+1;hp=+1 | while_equipped | high | ∅
  - r2 | 사기증진능력부여 | passive | ∅ | ∅ | equipped_unit | grant_skill | 사기증진 | while_equipped | medium | 아이템 장착 중 기술 부여
  - r3 | 자신 레벨 이하인 아군 필드 유닛전체 훈련상태 2턴간 부여 | on_destroy | 자신 파괴; 아군 유닛 레벨 ≤ 자신 레벨 | ∅ | all_allies | apply_status | status=훈련 | n_turns:2 | high | 사기증진 효과

### X02311 | 지르콘 | 아이템 | 카드 1장
- 효과문: +1 / +1 / +1 / 심판능력부여
- 능력_규칙설명: 심판 / AP1 이상 공격시, 공격받은 적 유닛의 킬 수 만큼 행동가능한 다음 위치 유닛의 공방체 각각 감소. / 2010년 여름 대박부스터 이벤트에서 획득 가능합니다. / 대박 부스터에서 직접 뽑으시거나, 카핀 탈리스만을 통해 획득하실 수 있습니다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +1 / +1 / +1 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+1;dp=+1;hp=+1 | while_equipped | high | ∅
  - r2 | 심판능력부여 | passive | ∅ | ∅ | equipped_unit | grant_skill | 심판 | while_equipped | medium | 아이템 장착 중 기술 부여
  - r3 | 공격받은 적 유닛의 킬 수 만큼 행동가능한 다음 위치 유닛의 공방체 각각 감소 | on_attack | AP ≥ 1; 대상 유닛의 킬 수=N | ∅ | next_enemy_field_unit | modify_stats | ap=-N;dp=-N;hp=-N | n_turns:1 | medium | 심판 효과; 다음 위치가 적 필드 기준인지 원문상 명시되지 않아 잠정 분류

### X02312 | 의식의기둥 | 아이템 | 카드 1장
- 효과문: +1 / +2 / +2 C-1 -10% / 아이템 장착시 장착유닛의 레벨에 / 따라 특정마법을 유닛 앞에 소환.
- 능력_규칙설명: ▶ 해당 아이템을 장착하는 유닛의 레벨 조건에 따라 특정 마법이 필드 빈공간에 소환됩니다. / * 1 ~ 2레벨 : 데스노트. / * 3 ~ 4레벨 : 마왕강림. / * 5레벨이상 : 소울드레인.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +1 / +2 / +2 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+1;dp=+2;hp=+2 | while_equipped | high | ∅
  - r2 | C-1 | passive | ∅ | ∅ | equipped_unit | modify_coin | coin=-1 | while_equipped | medium | C 의미 미확정; C/AC/DC/HC=코인 계열(사용자 확인 12-10)
  - r3 | -10% | passive | ∅ | ∅ | equipped_unit | modify_coin | coin_rate=-10% | while_equipped | high | ∅
  - r4 | 특정마법을 유닛 앞에 소환 | on_equip | 장착 유닛 레벨에 따라 | ∅ | ally_empty_slot | create_card | Lv1-2=데스노트;Lv3-4=마왕강림;Lv5+=소울드레인;position=장착유닛 앞 | instant | medium | 레벨별 마법 소환

### X02313 | 정령의눈물 | 아이템 | 카드 1장
- 효과문: +3 / 0 / +3 DC-2 +5% / 아이템 장착시 장착유닛의 레벨에 / 따라 특정마법을 유닛 앞에 소환.
- 능력_규칙설명: ▶ 해당 아이템을 장착하는 유닛의 레벨 조건에 따라 특정 마법이 필드 빈공간에 소환됩니다. / * 1 ~ 2레벨 : 마신소환의식. / * 3 ~ 4레벨 : 마그마트랩. / * 5레벨이상 : 저주의문신.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +3 / 0 / +3 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+3;dp=0;hp=+3 | while_equipped | high | ∅
  - r2 | DC-2 | passive | ∅ | ∅ | equipped_unit | modify_coin | dp_coin=-2 | while_equipped | medium | DC 의미 미확정; C/AC/DC/HC=코인 계열(사용자 확인 12-10)
  - r3 | +5% | passive | ∅ | ∅ | equipped_unit | modify_coin | coin_rate=+5% | while_equipped | high | ∅
  - r4 | 특정마법을 유닛 앞에 소환 | on_equip | 장착 유닛 레벨에 따라 | ∅ | ally_empty_slot | create_card | Lv1-2=마신소환의식;Lv3-4=마그마트랩;Lv5+=저주의문신;position=장착유닛 앞 | instant | medium | 레벨별 마법 소환

### X02314 | 바다의근원 | 아이템 | 카드 1장
- 효과문: +3 / 0 / +2 C+1 / 아이템 장착시 장착유닛의 레벨에 / 따라 특정마법을 유닛 앞에 소환.
- 능력_규칙설명: ▶ 해당 아이템을 장착하는 유닛의 레벨 조건에 따라 특정 마법이 필드 빈공간에 소환됩니다. / * 1 ~ 2레벨 : 티니아의축복. / * 3 ~ 4레벨 : 마나플러싱. / * 5레벨이상 : 본성의힘.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +3 / 0 / +2 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+3;dp=0;hp=+2 | while_equipped | high | ∅
  - r2 | C+1 | passive | ∅ | ∅ | equipped_unit | modify_coin | coin=+1 | while_equipped | medium | C 의미 미확정; C/AC/DC/HC=코인 계열(사용자 확인 12-10)
  - r3 | 특정마법을 유닛 앞에 소환 | on_equip | 장착 유닛 레벨에 따라 | ∅ | ally_empty_slot | create_card | Lv1-2=티니아의축복;Lv3-4=마나플러싱;Lv5+=본성의힘;position=장착유닛 앞 | instant | medium | 레벨별 마법 소환

### X02315 | 숲의결계석 | 아이템 | 카드 1장
- 효과문: +1 / 0 / +4 +10% / 아이템 장착시 장착유닛의 레벨에 / 따라 특정마법을 유닛 앞에 소환.
- 능력_규칙설명: ▶ 해당 아이템을 장착하는 유닛의 레벨 조건에 따라 특정 마법이 필드 빈공간에 소환됩니다. / * 1 ~ 2레벨 : 하이딩어택. / * 3 ~ 4레벨 : 기습공격. / * 5레벨이상 : 비틀그루핑.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +1 / 0 / +4 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+1;dp=0;hp=+4 | while_equipped | high | ∅
  - r2 | +10% | passive | ∅ | ∅ | equipped_unit | modify_coin | coin_rate=+10% | while_equipped | high | ∅
  - r3 | 특정마법을 유닛 앞에 소환 | on_equip | 장착 유닛 레벨에 따라 | ∅ | ally_empty_slot | create_card | Lv1-2=하이딩어택;Lv3-4=기습공격;Lv5+=비틀그루핑;position=장착유닛 앞 | instant | medium | 레벨별 마법 소환

### X02316 | 철갑전차 | 아이템 | 카드 1장
- 효과문: 0 / +1 / +4 / 아이템 장착시 장착유닛의 레벨에 / 따라 특정마법을 유닛 앞에 소환.
- 능력_규칙설명: ▶ 해당 아이템을 장착하는 유닛의 레벨 조건에 따라 특정 마법이 필드 빈공간에 소환됩니다. / * 1 ~ 2레벨 : 승패의갈림길. / * 3 ~ 4레벨 : 징집. / * 5레벨이상 : 아이언월.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 0 / +1 / +4 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=0;dp=+1;hp=+4 | while_equipped | high | ∅
  - r2 | 특정마법을 유닛 앞에 소환 | on_equip | 장착 유닛 레벨에 따라 | ∅ | ally_empty_slot | create_card | Lv1-2=승패의갈림길;Lv3-4=징집;Lv5+=아이언월;position=장착유닛 앞 | instant | medium | 레벨별 마법 소환

### X02317 | 차원이동문 | 아이템 | 카드 1장
- 효과문: +1 / =1 / +1 C+2 / 아이템 장착시 장착유닛의 레벨에 / 따라 특정마법을 유닛 앞에 소환.
- 능력_규칙설명: ▶ 해당 아이템을 장착하는 유닛의 레벨 조건에 따라 특정 마법이 필드 빈공간에 소환됩니다. / * 1 ~ 2 레벨 : 대지정령소환. / * 3 ~ 4 레벨 : 리버힐. / * 5레벨이상 : 종말의시간.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | =1 | passive | ∅ | ∅ | equipped_unit | set_stats | dp=1 | while_equipped | high | ∅
  - r2 | +1 / =1 / +1 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+1;hp=+1 | while_equipped | high | Claude 분리(12-10)
  - r3 | C+2 | passive | ∅ | ∅ | equipped_unit | modify_coin | coin=+2 | while_equipped | medium | C 의미 미확정; C/AC/DC/HC=코인 계열(사용자 확인 12-10)
  - r4 | 특정마법을 유닛 앞에 소환 | on_equip | 장착 유닛 레벨에 따라 | ∅ | ally_empty_slot | create_card | Lv1-2=대지정령소환;Lv3-4=리버힐;Lv5+=종말의시간;position=장착유닛 앞 | instant | medium | 레벨별 마법 소환

### X02318 | 공중요새 | 아이템 | 카드 1장
- 효과문: +2 / 0 / +3 +20% / 아이템 장착시 장착유닛의 레벨에 / 따라 특정마법을 유닛 앞에 소환.
- 능력_규칙설명: ▶ 해당 아이템을 장착하는 유닛의 레벨 조건에 따라 특정 마법이 필드 빈공간에 소환됩니다. / * 1 ~ 2레벨 : 신의벌. / * 3 ~ 4레벨 : 홀리월. / * 5레벨이상 : 마나베리어.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +2 / 0 / +3 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+2;dp=0;hp=+3 | while_equipped | high | ∅
  - r2 | +20% | passive | ∅ | ∅ | equipped_unit | modify_coin | coin_rate=+20% | while_equipped | high | ∅
  - r3 | 특정마법을 유닛 앞에 소환 | on_equip | 장착 유닛 레벨에 따라 | ∅ | ally_empty_slot | create_card | Lv1-2=신의벌;Lv3-4=홀리월;Lv5+=마나베리어;position=장착유닛 앞 | instant | medium | 레벨별 마법 소환

### X02325 | 꽃다발 | 아이템 | 카드 1장
- 효과문: -4 / =0 / +4 +10% / 매료공격기술부여
- 능력_규칙설명: ★ 매료공격 : 공격시 상대에게 데미지를 주지 못한 경우에 상대 AP=0.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | =0 | passive | ∅ | ∅ | equipped_unit | set_stats | dp=0 | while_equipped | high | ∅
  - r2 | -4 / =0 / +4 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=-4;hp=+4 | while_equipped | high | Claude 분리(12-10)
  - r3 | +10% | passive | ∅ | ∅ | equipped_unit | modify_coin | coin_rate=+10% | while_equipped | high | ∅
  - r4 | 매료공격기술부여 | passive | ∅ | ∅ | equipped_unit | grant_skill | 매료공격 | while_equipped | medium | 아이템 장착 중 기술 부여
  - r5 | 공격시 상대에게 데미지를 주지 못한 경우에 상대 AP=0 | on_attack | 상대에게 데미지를 주지 못함 | ∅ | opponent | set_stats | ap=0 | n_turns:1 | high | 매료공격 효과

### X02328 | 낚싯대 | 아이템 | 카드 1장
- 효과문: +4 / =2 / 0 / 야수숙련기술부여
- 능력_규칙설명: ★ 야수숙련 : AP1 이상 공격시, 공격 당한 유닛이 야수면 +2추가 데미지를 준다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | =2 | passive | ∅ | ∅ | equipped_unit | set_stats | dp=2 | while_equipped | high | ∅
  - r2 | +4 / =2 / 0 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+4;hp=0 | while_equipped | high | Claude 분리(12-10)
  - r3 | 야수숙련기술부여 | passive | ∅ | ∅ | equipped_unit | grant_skill | 야수숙련 | while_equipped | medium | 아이템 장착 중 기술 부여
  - r4 | 공격 당한 유닛이 야수면 +2추가 데미지를 준다 | on_attack | AP ≥ 1; 상대=야수 | ∅ | opponent | add_bonus_damage | 2 | this_attack | high | 야수숙련 효과

### X02330 | 차원관측기 | 아이템 | 카드 1장
- 효과문: 0 / =0 / +3 +15% / 기술간파능력부여
- 능력_규칙설명: ★ 기술간파 : AP1 이상으로 공격시 적군 기술 보유 유닛이면 AP,DP = 0이 된다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | =0 | passive | ∅ | ∅ | equipped_unit | set_stats | dp=0 | while_equipped | high | ∅
  - r2 | 0 / =0 / +3 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=0;hp=+3 | while_equipped | high | Claude 분리(12-10)
  - r3 | +15% | passive | ∅ | ∅ | equipped_unit | modify_coin | coin_rate=+15% | while_equipped | high | ∅
  - r4 | 기술간파능력부여 | passive | ∅ | ∅ | equipped_unit | grant_skill | 기술간파 | while_equipped | medium | 아이템 장착 중 기술 부여
  - r5 | 적군 기술 보유 유닛이면 AP,DP = 0이 된다 | on_attack | AP ≥ 1; 적 유닛이 기술 보유 | ∅ | opponent | set_stats | ap=0;dp=0 | n_turns:1 | high | 기술간파 효과

### X02333 | 본스태프 | 아이템 | 카드 1장
- 효과문: +6 / 0 / 0 HC-2 / ※ 네크로멘서 소속 유닛 장착 시 / 하향, 고정기호를 영구제거한 후 / 클랜상태 3턴 부여.
- 능력_규칙설명: ◈ 아이템빌드업 : 장착시 하향, 고정 기호를 영구 제거 후 클랜상태 3턴 부여. / ★ 클랜상태 : 아군 필드, 핸드 유닛 중 자신과 같은 소속의 유닛 수에 따라 공방체 증가 (자신도 숫자에 포함). / 유닛1 : AP+1. / 유닛2 : AP+1, HP+1. / 유닛3 : AP+1, DP+1, HP+1. / 유닛4 : AP+2, DP+1, HP+1. / 유닛5 : AP+2, DP+1, HP+2. / 유닛6 : AP+2, DP+2, HP+2. / 유닛7 : AP+3, DP+2, HP+2. / 유닛8 : AP+3, DP+2, HP+3. / 유닛9 : AP+3, DP+3, HP+3. / 유닛10 : AP+4, DP+3, HP+3.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +6 / 0 / 0 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+6;dp=0;hp=0 | while_equipped | high | ∅
  - r2 | HC-2 | passive | ∅ | ∅ | equipped_unit | modify_coin | hp_coin=-2 | while_equipped | medium | HC 의미 미확정; C/AC/DC/HC=코인 계열(사용자 확인 12-10)
  - r3 | 하향, 고정기호를 영구제거한 후 | on_equip | 장착 유닛 소속=네크로멘서 | ∅ | equipped_unit | remove_symbol | symbols=하향,고정;permanent=true | permanent | medium | 아이템빌드업; 하향 및 고정 기호 제거
  - r4 | 클랜상태 3턴 부여 | on_equip | 장착 유닛 소속=네크로멘서 | ∅ | equipped_unit | apply_status | status=클랜상태 | n_turns:3 | high | 아이템빌드업
  - r5 | 아군 필드, 핸드 유닛 중 자신과 같은 소속의 유닛 수에 따라 공방체 증가 (자신도 숫자에 포함) | passive | 클랜상태 보유 | ∅ | self | modify_stats | count=동일소속 아군 필드+핸드 유닛(자신 포함);table=1:AP+1¦2:AP+1,HP+1¦3:AP+1,DP+1,HP+1¦4:AP+2,DP+1,HP+1¦5:AP+2,DP+1,HP+2¦6:AP+2,DP+2,HP+2¦7:AP+3,DP+2,HP+2¦8:AP+3,DP+2,HP+3¦9:AP+3,DP+3,HP+3¦10:AP+4,DP+3,HP+3 | n_turns:3 | medium | 클랜상태 능력치 표; 동일 소속 수에 따라 단계별 적용

### X02334 | 마법장갑 | 아이템 | 카드 1장
- 효과문: +3 / 0 / +2 +15% / ※ 엘레멘탈 종족 유닛 장착 시 / 하향, 고정기호를 영구제거한 후 / 스피시즈상태 3턴 부여.
- 능력_규칙설명: ◈ 아이템빌드업 : 장착시 하향, 고정 기호를 영구 제거 후 스피시즈상태 3턴 부여. / ★ 스피시즈상태 : 아군 필드, 핸드 유닛 중 자신과 같은 종족의 유닛 수에 따라 공방체 증가 (자신도 숫자에 포함). / 유닛1 : AP+1. / 유닛2 : AP+1, HP+1. / 유닛3 : AP+1, DP+1, HP+1. / 유닛4 : AP+2, DP+1, HP+1. / 유닛5 : AP+2, DP+1, HP+2. / 유닛6 : AP+2, DP+2, HP+2. / 유닛7 : AP+3, DP+2, HP+2. / 유닛8 : AP+3, DP+2, HP+3. / 유닛9 : AP+3, DP+3, HP+3. / 유닛10 : AP+4, DP+3, HP+3.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +3 / 0 / +2 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+3;dp=0;hp=+2 | while_equipped | high | ∅
  - r2 | +15% | passive | ∅ | ∅ | equipped_unit | modify_coin | coin_rate=+15% | while_equipped | high | ∅
  - r3 | 하향, 고정기호를 영구제거한 후 | on_equip | 장착 유닛 종족=엘레멘탈 | ∅ | equipped_unit | remove_symbol | symbols=하향,고정;permanent=true | permanent | medium | 아이템빌드업; 하향 및 고정 기호 제거
  - r4 | 스피시즈상태 3턴 부여 | on_equip | 장착 유닛 종족=엘레멘탈 | ∅ | equipped_unit | apply_status | status=스피시즈상태 | n_turns:3 | high | 아이템빌드업
  - r5 | 아군 필드, 핸드 유닛 중 자신과 같은 종족의 유닛 수에 따라 공방체 증가 (자신도 숫자에 포함) | passive | 스피시즈상태 보유 | ∅ | self | modify_stats | count=동일종족 아군 필드+핸드 유닛(자신 포함);table=1:AP+1¦2:AP+1,HP+1¦3:AP+1,DP+1,HP+1¦4:AP+2,DP+1,HP+1¦5:AP+2,DP+1,HP+2¦6:AP+2,DP+2,HP+2¦7:AP+3,DP+2,HP+2¦8:AP+3,DP+2,HP+3¦9:AP+3,DP+3,HP+3¦10:AP+4,DP+3,HP+3 | n_turns:3 | medium | 스피시즈상태 능력치 표; 동일 종족 수에 따라 단계별 적용

### X02335 | 미스트소드 | 아이템 | 카드 1장
- 효과문: +1 / 0 / 0 C+2 +10% / ※ 미스트캐슬 소속 유닛 장착 시 / 하향, 고정기호를 영구제거한 후 / 클랜상태 3턴 부여.
- 능력_규칙설명: ◈ 아이템빌드업 : 장착시 하향, 고정 기호를 영구 제거 후 클랜상태 3턴 부여. / ★ 클랜상태 : 아군 필드, 핸드 유닛 중 자신과 같은 소속의 유닛 수에 따라 공방체 증가 (자신도 숫자에 포함). / 유닛1 : AP+1. / 유닛2 : AP+1, HP+1. / 유닛3 : AP+1, DP+1, HP+1. / 유닛4 : AP+2, DP+1, HP+1. / 유닛5 : AP+2, DP+1, HP+2. / 유닛6 : AP+2, DP+2, HP+2. / 유닛7 : AP+3, DP+2, HP+2. / 유닛8 : AP+3, DP+2, HP+3. / 유닛9 : AP+3, DP+3, HP+3. / 유닛10 : AP+4, DP+3, HP+3.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +1 / 0 / 0 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+1;dp=0;hp=0 | while_equipped | high | ∅
  - r2 | C+2 | passive | ∅ | ∅ | equipped_unit | modify_coin | coin=+2 | while_equipped | medium | C 의미 미확정; C/AC/DC/HC=코인 계열(사용자 확인 12-10)
  - r3 | +10% | passive | ∅ | ∅ | equipped_unit | modify_coin | coin_rate=+10% | while_equipped | high | ∅
  - r4 | 하향, 고정기호를 영구제거한 후 | on_equip | 장착 유닛 소속=미스트캐슬 | ∅ | equipped_unit | remove_symbol | symbols=하향,고정;permanent=true | permanent | medium | 아이템빌드업; 하향 및 고정 기호 제거
  - r5 | 클랜상태 3턴 부여 | on_equip | 장착 유닛 소속=미스트캐슬 | ∅ | equipped_unit | apply_status | status=클랜상태 | n_turns:3 | high | 아이템빌드업
  - r6 | 아군 필드, 핸드 유닛 중 자신과 같은 소속의 유닛 수에 따라 공방체 증가 (자신도 숫자에 포함) | passive | 클랜상태 보유 | ∅ | self | modify_stats | count=동일소속 아군 필드+핸드 유닛(자신 포함);table=1:AP+1¦2:AP+1,HP+1¦3:AP+1,DP+1,HP+1¦4:AP+2,DP+1,HP+1¦5:AP+2,DP+1,HP+2¦6:AP+2,DP+2,HP+2¦7:AP+3,DP+2,HP+2¦8:AP+3,DP+2,HP+3¦9:AP+3,DP+3,HP+3¦10:AP+4,DP+3,HP+3 | n_turns:3 | medium | 클랜상태 능력치 표; 동일 소속 수에 따라 단계별 적용

### X02336 | 페어리스태프 | 아이템 | 카드 1장
- 효과문: +3 / +1 / 0 +10% / ※ 페어리 종족 유닛 장착 시 / 하향, 고정기호를 영구제거한 후 / 스피시즈상태 3턴 부여.
- 능력_규칙설명: ◈ 아이템빌드업 : 장착시 하향, 고정 기호를 영구 제거 후 스피시즈상태 3턴 부여. / ★ 스피시즈상태 : 아군 필드, 핸드 유닛 중 자신과 같은 종족의 유닛 수에 따라 공방체 증가 (자신도 숫자에 포함). / 유닛1 : AP+1. / 유닛2 : AP+1, HP+1. / 유닛3 : AP+1, DP+1, HP+1. / 유닛4 : AP+2, DP+1, HP+1. / 유닛5 : AP+2, DP+1, HP+2. / 유닛6 : AP+2, DP+2, HP+2. / 유닛7 : AP+3, DP+2, HP+2. / 유닛8 : AP+3, DP+2, HP+3. / 유닛9 : AP+3, DP+3, HP+3. / 유닛10 : AP+4, DP+3, HP+3.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +3 / +1 / 0 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+3;dp=+1;hp=0 | while_equipped | high | ∅
  - r2 | +10% | passive | ∅ | ∅ | equipped_unit | modify_coin | coin_rate=+10% | while_equipped | high | ∅
  - r3 | 하향, 고정기호를 영구제거한 후 | on_equip | 장착 유닛 종족=페어리 | ∅ | equipped_unit | remove_symbol | symbols=하향,고정;permanent=true | permanent | medium | 아이템빌드업; 하향 및 고정 기호 제거
  - r4 | 스피시즈상태 3턴 부여 | on_equip | 장착 유닛 종족=페어리 | ∅ | equipped_unit | apply_status | status=스피시즈상태 | n_turns:3 | high | 아이템빌드업
  - r5 | 아군 필드, 핸드 유닛 중 자신과 같은 종족의 유닛 수에 따라 공방체 증가 (자신도 숫자에 포함) | passive | 스피시즈상태 보유 | ∅ | self | modify_stats | count=동일종족 아군 필드+핸드 유닛(자신 포함);table=1:AP+1¦2:AP+1,HP+1¦3:AP+1,DP+1,HP+1¦4:AP+2,DP+1,HP+1¦5:AP+2,DP+1,HP+2¦6:AP+2,DP+2,HP+2¦7:AP+3,DP+2,HP+2¦8:AP+3,DP+2,HP+3¦9:AP+3,DP+3,HP+3¦10:AP+4,DP+3,HP+3 | n_turns:3 | medium | 스피시즈상태 능력치 표; 동일 종족 수에 따라 단계별 적용

### X02337 | 리빙하트 | 아이템 | 카드 1장
- 효과문: +2 / 0 / +2 HC+1 / ※ 리빙 소속 유닛 장착 시 / 하향, 고정기호를 영구제거한 후 / 클랜상태 3턴 부여.
- 능력_규칙설명: ◈ 아이템빌드업 : 장착시 하향, 고정 기호를 영구 제거 후 클랜상태 3턴 부여. / ★ 클랜상태 : 아군 필드, 핸드 유닛 중 자신과 같은 소속의 유닛 수에 따라 공방체 증가 (자신도 숫자에 포함). / 유닛1 : AP+1. / 유닛2 : AP+1, HP+1. / 유닛3 : AP+1, DP+1, HP+1. / 유닛4 : AP+2, DP+1, HP+1. / 유닛5 : AP+2, DP+1, HP+2. / 유닛6 : AP+2, DP+2, HP+2. / 유닛7 : AP+3, DP+2, HP+2. / 유닛8 : AP+3, DP+2, HP+3. / 유닛9 : AP+3, DP+3, HP+3. / 유닛10 : AP+4, DP+3, HP+3.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +2 / 0 / +2 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+2;dp=0;hp=+2 | while_equipped | high | ∅
  - r2 | HC+1 | passive | ∅ | ∅ | equipped_unit | modify_coin | hp_coin=+1 | while_equipped | medium | HC 의미 미확정; C/AC/DC/HC=코인 계열(사용자 확인 12-10)
  - r3 | 하향, 고정기호를 영구제거한 후 | on_equip | 장착 유닛 소속=리빙 | ∅ | equipped_unit | remove_symbol | symbols=하향,고정;permanent=true | permanent | medium | 아이템빌드업; 하향 및 고정 기호 제거
  - r4 | 클랜상태 3턴 부여 | on_equip | 장착 유닛 소속=리빙 | ∅ | equipped_unit | apply_status | status=클랜상태 | n_turns:3 | high | 아이템빌드업
  - r5 | 아군 필드, 핸드 유닛 중 자신과 같은 소속의 유닛 수에 따라 공방체 증가 (자신도 숫자에 포함) | passive | 클랜상태 보유 | ∅ | self | modify_stats | count=동일소속 아군 필드+핸드 유닛(자신 포함);table=1:AP+1¦2:AP+1,HP+1¦3:AP+1,DP+1,HP+1¦4:AP+2,DP+1,HP+1¦5:AP+2,DP+1,HP+2¦6:AP+2,DP+2,HP+2¦7:AP+3,DP+2,HP+2¦8:AP+3,DP+2,HP+3¦9:AP+3,DP+3,HP+3¦10:AP+4,DP+3,HP+3 | n_turns:3 | medium | 클랜상태 능력치 표; 동일 소속 수에 따라 단계별 적용

### X02338 | 자이언트해머 | 아이템 | 카드 1장
- 효과문: +2 / +1 / +2 +10% / ※ 자이언트 종족 유닛 장착 시 / 하향, 고정기호를 영구제거한 후 / 스피시즈상태 3턴 부여.
- 능력_규칙설명: ◈ 아이템빌드업 : 장착시 하향, 고정 기호를 영구 제거 후 스피시즈상태 3턴 부여. / ★ 스피시즈상태 : 아군 필드, 핸드 유닛 중 자신과 같은 종족의 유닛 수에 따라 공방체 증가 (자신도 숫자에 포함). / 유닛1 : AP+1. / 유닛2 : AP+1, HP+1. / 유닛3 : AP+1, DP+1, HP+1. / 유닛4 : AP+2, DP+1, HP+1. / 유닛5 : AP+2, DP+1, HP+2. / 유닛6 : AP+2, DP+2, HP+2. / 유닛7 : AP+3, DP+2, HP+2. / 유닛8 : AP+3, DP+2, HP+3. / 유닛9 : AP+3, DP+3, HP+3. / 유닛10 : AP+4, DP+3, HP+3.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +2 / +1 / +2 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+2;dp=+1;hp=+2 | while_equipped | high | ∅
  - r2 | +10% | passive | ∅ | ∅ | equipped_unit | modify_coin | coin_rate=+10% | while_equipped | high | ∅
  - r3 | 하향, 고정기호를 영구제거한 후 | on_equip | 장착 유닛 종족=자이언트 | ∅ | equipped_unit | remove_symbol | symbols=하향,고정;permanent=true | permanent | medium | 아이템빌드업; 하향 및 고정 기호 제거
  - r4 | 스피시즈상태 3턴 부여 | on_equip | 장착 유닛 종족=자이언트 | ∅ | equipped_unit | apply_status | status=스피시즈상태 | n_turns:3 | high | 아이템빌드업
  - r5 | 아군 필드, 핸드 유닛 중 자신과 같은 종족의 유닛 수에 따라 공방체 증가 (자신도 숫자에 포함) | passive | 스피시즈상태 보유 | ∅ | self | modify_stats | count=동일종족 아군 필드+핸드 유닛(자신 포함);table=1:AP+1¦2:AP+1,HP+1¦3:AP+1,DP+1,HP+1¦4:AP+2,DP+1,HP+1¦5:AP+2,DP+1,HP+2¦6:AP+2,DP+2,HP+2¦7:AP+3,DP+2,HP+2¦8:AP+3,DP+2,HP+3¦9:AP+3,DP+3,HP+3¦10:AP+4,DP+3,HP+3 | n_turns:3 | medium | 스피시즈상태 능력치 표; 동일 종족 수에 따라 단계별 적용

### X02339 | 유니콘안장 | 아이템 | 카드 1장
- 효과문: 0 / 0 / +5 +5% / 일반공격기술부여 / ※ 유니콘 종족 유닛 장착 시 / 하향, 고정기호를 영구제거한 후 / 스피시즈상태 3턴 부여.
- 능력_규칙설명: ◈ 아이템빌드업 : 장착시 하향, 고정 기호를 영구 제거 후 스피시즈상태 3턴 부여. / ★ 스피시즈상태 : 아군 필드, 핸드 유닛 중 자신과 같은 종족의 유닛 수에 따라 공방체 증가 (자신도 숫자에 포함). / 유닛1 : AP+1. / 유닛2 : AP+1, HP+1. / 유닛3 : AP+1, DP+1, HP+1. / 유닛4 : AP+2, DP+1, HP+1. / 유닛5 : AP+2, DP+1, HP+2. / 유닛6 : AP+2, DP+2, HP+2. / 유닛7 : AP+3, DP+2, HP+2. / 유닛8 : AP+3, DP+2, HP+3. / 유닛9 : AP+3, DP+3, HP+3. / 유닛10 : AP+4, DP+3, HP+3.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 0 / 0 / +5 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=0;dp=0;hp=+5 | while_equipped | high | ∅
  - r2 | +5% | passive | ∅ | ∅ | equipped_unit | modify_coin | coin_rate=+5% | while_equipped | high | ∅
  - r3 | 일반공격기술부여 | passive | ∅ | ∅ | equipped_unit | grant_skill | 일반공격 | while_equipped | medium | 아이템 장착 중 기술 부여
  - r4 | 하향, 고정기호를 영구제거한 후 | on_equip | 장착 유닛 종족=유니콘 | ∅ | equipped_unit | remove_symbol | symbols=하향,고정;permanent=true | permanent | medium | 아이템빌드업; 하향 및 고정 기호 제거
  - r5 | 스피시즈상태 3턴 부여 | on_equip | 장착 유닛 종족=유니콘 | ∅ | equipped_unit | apply_status | status=스피시즈상태 | n_turns:3 | high | 아이템빌드업
  - r6 | 아군 필드, 핸드 유닛 중 자신과 같은 종족의 유닛 수에 따라 공방체 증가 (자신도 숫자에 포함) | passive | 스피시즈상태 보유 | ∅ | self | modify_stats | count=동일종족 아군 필드+핸드 유닛(자신 포함);table=1:AP+1¦2:AP+1,HP+1¦3:AP+1,DP+1,HP+1¦4:AP+2,DP+1,HP+1¦5:AP+2,DP+1,HP+2¦6:AP+2,DP+2,HP+2¦7:AP+3,DP+2,HP+2¦8:AP+3,DP+2,HP+3¦9:AP+3,DP+3,HP+3¦10:AP+4,DP+3,HP+3 | n_turns:3 | medium | 스피시즈상태 능력치 표; 동일 종족 수에 따라 단계별 적용

### X02340 | 차원의기록 | 아이템 | 카드 1장
- 효과문: +1 / 0 / +1 / ※ 에카마엘 종족에게 아이템 장 / 착시, 하향 / 고정기호 영구 제거 / 후 스피시즈상태 4턴 부여.
- 능력_규칙설명: ◈ 아이템빌드업 : 장착시 하향, 고정 기호를 영구 제거 후 스피시즈상태 4턴 부여. / ★ 스피시즈상태 : 아군 필드, 핸드 유닛 중 자신과 같은 종족의 유닛 수에 따라 공방체 증가 (자신도 숫자에 포함). / 유닛1 : AP+1. / 유닛2 : AP+1, HP+1. / 유닛3 : AP+1, DP+1, HP+1. / 유닛4 : AP+2, DP+1, HP+1. / 유닛5 : AP+2, DP+1, HP+2. / 유닛6 : AP+2, DP+2, HP+2. / 유닛7 : AP+3, DP+2, HP+2. / 유닛8 : AP+3, DP+2, HP+3. / 유닛9 : AP+3, DP+3, HP+3. / 유닛10 : AP+4, DP+3, HP+3.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +1 / 0 / +1 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+1;dp=0;hp=+1 | while_equipped | high | ∅
  - r2 | 하향, 고정 기호를 영구 제거 | on_equip | 장착 유닛 종족=에카마엘 | ∅ | equipped_unit | remove_symbol | symbols=하향,고정;permanent=true | permanent | medium | 아이템빌드업; 하향·고정 기호 영구 제거
  - r3 | 스피시즈상태 4턴 부여 | on_equip | 장착 유닛 종족=에카마엘 | ∅ | equipped_unit | apply_status | status=스피시즈상태 | n_turns:4 | high | 아이템빌드업
  - r4 | 아군 필드, 핸드 유닛 중 자신과 같은 종족의 유닛 수에 따라 공방체 증가 (자신도 숫자에 포함) | passive | 스피시즈상태 보유 | ∅ | self | modify_stats | count=동일종족 아군 필드+핸드 유닛(자신 포함);table=1:AP+1¦2:AP+1,HP+1¦3:AP+1,DP+1,HP+1¦4:AP+2,DP+1,HP+1¦5:AP+2,DP+1,HP+2¦6:AP+2,DP+2,HP+2¦7:AP+3,DP+2,HP+2¦8:AP+3,DP+2,HP+3¦9:AP+3,DP+3,HP+3¦10:AP+4,DP+3,HP+3 | n_turns:4 | medium | 스피시즈상태 인원수별 능력치 표

### X02341 | 차원의열쇠 | 아이템 | 카드 1장
- 효과문: +3 / 0 / +3 / 트라이브어택 / ※ 아이템 장착시, LP-1.
- 능력_규칙설명: 트라이브어택 : AP1이상 공격시 아군 필드 자신을 제외한 같은 종족 유닛수만큼 추가 데미지. / ▶ 아이템빌드업 : LP 패널티. / : 해당 아이템을 핸드에서 필드유닛에게 장착시 LP-1. / ◈ FM 도움말 - 아이템빌드업. / : 아이템에 포함된 특별한 능력으로 직접 필드 유닛에 장착할 때 효과가 발생합니다. (마법 등 강제 장착시에는 효과 없음). / : 자세한 내용의 확인하시려면 고객센터나 홈페이지 메인화면의 검색창인 FAQ에서 "아이템빌드업"을 검색하여 주시길 바랍니다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +3 / 0 / +3 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+3;dp=0;hp=+3 | while_equipped | high | ∅
  - r2 | 트라이브어택 | passive | ∅ | ∅ | equipped_unit | grant_skill | 트라이브어택 | while_equipped | medium | 아이템 장착 중 기술 부여
  - r3 | LP-1 | on_equip | 핸드에서 필드 유닛에 직접 장착 | ∅ | own_player | modify_lp | lp=-1 | instant | high | 아이템빌드업 LP 패널티; 강제 장착은 제외
  - r4 | 아군 필드 자신을 제외한 같은 종족 유닛수만큼 추가 데미지 | on_attack | AP ≥ 1 | ∅ | opponent | add_bonus_damage | 자신 제외 같은 종족 아군 필드 유닛 수 | this_attack | high | 트라이브어택 효과

### X02342 | 차원의파편 | 아이템 | 카드 1장
- 효과문: +1 / 0 / +1 / ※ 장착시, 아군 백필드 맨뒤 / 프리지형1을 차원의균열로 변경.
- 능력_규칙설명: ▶ 아이템빌드업 : 지형교체. / : 아이템 장착시, 아군 백필드 맨뒤 프리지형1을 차원의균열 변경. / ◈ FM 도움말 - 아이템빌드업. / : 아이템에 포함된 특별한 능력으로 직접 필드 유닛에 장착할 때 효과가 발생합니다. (마법 등 강제 장착시에는 효과 없음). / : 자세한 내용의 확인하시려면 고객센터나 홈페이지 메인화면의 검색창인 FAQ에서 "아이템빌드업"을 검색하여 주시길 바랍니다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +1 / 0 / +1 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+1;dp=0;hp=+1 | while_equipped | high | ∅
  - r2 | 아이템 장착시, 아군 백필드 맨뒤 프리지형1을 차원의균열 변경 | on_equip | 핸드에서 필드 유닛에 직접 장착 | ∅ | ally_backfield_terrain | transform_card | from=프리지형1;to=차원의균열;position=맨뒤 | instant | medium | 아이템빌드업 지형교체; 실제 카드명/오탈자 원문 유지

### X02343 | 악마의뿔피리 | 아이템 | 카드 1장
- 효과문: +1 / 0 / +2 HC+1 / ※ 아이템빌드업(특수능력변경) / 자폭공격기술 보유 유닛 장착 시, / 연쇄폭발 공격기술 영구 부여.
- 능력_규칙설명: ★ 연쇄폭발 : 자신의 AP/DP/HP를 모두 더해서 적 필드 유닛1부터 최대 3까지 방체 단계별 데미지 후 소멸한다 / ▶ 아이템빌드업 : 특능교체. / : 장착시 유닛의 특능 영구 변경. / ◈ FM 도움말 - 아이템빌드업. / : 아이템에 포함된 특별한 능력으로 직접 필드 유닛에 장착할 때 효과가 발생합니다. (마법 등 강제 장착시에는 효과 없음). / : 자세한 내용의 확인하시려면 고객센터나 홈페이지 메인화면의 검색창인 FAQ에서 "아이템빌드업"을 검색하여 주시길 바랍니다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +1 / 0 / +2 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+1;dp=0;hp=+2 | while_equipped | high | ∅
  - r2 | HC+1 | passive | ∅ | ∅ | equipped_unit | modify_coin | hp_coin=+1 | while_equipped | medium | HC 의미 미확정; C/AC/DC/HC=코인 계열(사용자 확인 12-10)
  - r3 | 연쇄폭발 공격기술 영구 부여 | on_equip | 장착 유닛이 자폭공격 기술 보유 | ∅ | equipped_unit | replace_skill | skill=연쇄폭발 | permanent | medium | 아이템빌드업 특수능력 영구 변경
  - r4 | 자신의 AP/DP/HP를 모두 더해서 적 필드 유닛1부터 최대 3까지 방체 단계별 데미지 | on_attack | ∅ | ∅ | all_enemies | deal_damage | damage=AP+DP+HP;max_targets=3;order=front_to_back;mode=방체단계별 | instant | medium | 연쇄폭발 효과; 단계별 산식 상세는 원문만으로 불명확
  - r5 | 후 소멸한다 | on_attack | 공격 후 | ∅ | self | destroy | ∅ | instant | high | 연쇄폭발 효과

### X02344 | 파이로매니악 | 아이템 | 카드 1장
- 효과문: 0 / +1 / +2 / ※ 아이템빌드업(특수능력변경) / 화염공격기술 보유 유닛 장착 시, / 화염확산 공격기술 영구 부여.
- 능력_규칙설명: ★ 화염확산 : AP1 이상 공격시, 상대 DP-2. 상대가 킨들링 상태가 있으면 상대 공방체 각각-2 (공격전 감소, DP-2 효과 대신). / ▶ 아이템빌드업 : 특능교체. / : 장착시 유닛의 특능 영구 변경. / ◈ FM 도움말 - 아이템빌드업. / : 아이템에 포함된 특별한 능력으로 직접 필드 유닛에 장착할 때 효과가 발생합니다. (마법 등 강제 장착시에는 효과 없음). / : 자세한 내용의 확인하시려면 고객센터나 홈페이지 메인화면의 검색창인 FAQ에서 "아이템빌드업"을 검색하여 주시길 바랍니다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 0 / +1 / +2 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=0;dp=+1;hp=+2 | while_equipped | high | ∅
  - r2 | 화염확산 공격기술 영구 부여 | on_equip | 장착 유닛이 화염공격 기술 보유 | ∅ | equipped_unit | replace_skill | skill=화염확산 | permanent | medium | 아이템빌드업 특수능력 영구 변경
  - r3 | 상대 DP-2 | on_attack | AP ≥ 1; 상대에게 킨들링 상태 없음 | ∅ | opponent | modify_stats | dp=-2 | n_turns:1 | high | 화염확산 효과
  - r4 | 상대 공방체 각각-2 | on_attack | AP ≥ 1; 상대가 킨들링 상태 보유 | ∅ | opponent | modify_stats | ap=-2;dp=-2;hp=-2 | n_turns:1 | medium | 화염확산 효과; 공격 전 감소

### X02345 | 오쇼둔의동상 | 아이템 | 카드 1장
- 효과문: +2 / +1 / +2 / ※ 아이템빌드업(특수능력변경) / 약화공격기술 보유 유닛 장착 시, / 집단약화 공격기술 영구 부여.
- 능력_규칙설명: ★ 집단약화 : AP1 이상 공격시, 공격시 적 필드 유닛 전체는 AP-1, DP-1 이 된다. / ▶ 아이템빌드업 : 특능교체. / : 장착시 유닛의 특능 영구 변경. / ◈ FM 도움말 - 아이템빌드업. / : 아이템에 포함된 특별한 능력으로 직접 필드 유닛에 장착할 때 효과가 발생합니다. (마법 등 강제 장착시에는 효과 없음). / : 자세한 내용의 확인하시려면 고객센터나 홈페이지 메인화면의 검색창인 FAQ에서 "아이템빌드업"을 검색하여 주시길 바랍니다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +2 / +1 / +2 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+2;dp=+1;hp=+2 | while_equipped | high | ∅
  - r2 | 집단약화 공격기술 영구 부여 | on_equip | 장착 유닛이 약화공격 기술 보유 | ∅ | equipped_unit | replace_skill | skill=집단약화 | permanent | medium | 아이템빌드업 특수능력 영구 변경
  - r3 | 공격시 적 필드 유닛 전체는 AP-1, DP-1 이 된다 | on_attack | AP ≥ 1 | ∅ | all_enemies | modify_stats | ap=-1;dp=-1 | n_turns:1 | high | 집단약화 효과

### X02346 | 숲의예언서 | 아이템 | 카드 1장
- 효과문: +4 / +1 / +1 / ※ 아이템빌드업(특수능력변경) / 재생공격기술 보유 유닛 장착 시, / 강한재생 공격기술 영구 부여.
- 능력_규칙설명: ★ 강한재생 : 공격시 자신의 체력코인 수만큼(최대3) HP증가. / ▶ 아이템빌드업 : 특능교체. / : 장착시 유닛의 특능 영구 변경. / ◈ FM 도움말 - 아이템빌드업. / : 아이템에 포함된 특별한 능력으로 직접 필드 유닛에 장착할 때 효과가 발생합니다. (마법 등 강제 장착시에는 효과 없음). / : 자세한 내용의 확인하시려면 고객센터나 홈페이지 메인화면의 검색창인 FAQ에서 "아이템빌드업"을 검색하여 주시길 바랍니다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +4 / +1 / +1 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+4;dp=+1;hp=+1 | while_equipped | high | ∅
  - r2 | 강한재생 공격기술 영구 부여 | on_equip | 장착 유닛이 재생공격 기술 보유 | ∅ | equipped_unit | replace_skill | skill=강한재생 | permanent | medium | 아이템빌드업 특수능력 영구 변경
  - r3 | 공격시 자신의 체력코인 수만큼(최대3) HP증가 | on_attack | ∅ | ∅ | self | modify_stats | hp=+min(체력코인 수,3) | this_attack | medium | 강한재생 효과

### X02347 | 아이언포스 | 아이템 | 카드 1장
- 효과문: +4 / =0 / +1 / ※ 아이템빌드업(특수능력변경) / 강철화공격기술 보유유닛 장착시, / 아이언클래드 공격기술 영구 부여
- 능력_규칙설명: ★ 아이언클래드 : AP2 이상 공격시, 자신 AP-2 아군 핸드카드수 절반(내림) 만큼 DP/HP증가. / ▶ 아이템빌드업 : 특능교체. / : 장착시 유닛의 특능 영구 변경. / ◈ FM 도움말 - 아이템빌드업. / : 아이템에 포함된 특별한 능력으로 직접 필드 유닛에 장착할 때 효과가 발생합니다. (마법 등 강제 장착시에는 효과 없음). / : 자세한 내용의 확인하시려면 고객센터나 홈페이지 메인화면의 검색창인 FAQ에서 "아이템빌드업"을 검색하여 주시길 바랍니다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | =0 | passive | ∅ | ∅ | equipped_unit | set_stats | dp=0 | while_equipped | high | ∅
  - r2 | +4 / =0 / +1 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+4;hp=+1 | while_equipped | high | Claude 분리(12-10)
  - r3 | 아이언클래드 공격기술 영구 부여 | on_equip | 장착 유닛이 강철화 기술 보유 | ∅ | equipped_unit | replace_skill | skill=아이언클래드 | permanent | medium | 아이템빌드업 특수능력 영구 변경
  - r4 | 자신 AP-2 | on_attack | AP ≥ 2 | ∅ | self | modify_stats | ap=-2 | this_attack | high | 아이언클래드 효과
  - r5 | 아군 핸드카드수 절반(내림) 만큼 DP/HP증가 | on_attack | AP ≥ 2 | ∅ | self | modify_stats | dp=+(아군 핸드 카드 수/2 내림);hp=+(아군 핸드 카드 수/2 내림) | this_attack | high | 아이언클래드 효과
