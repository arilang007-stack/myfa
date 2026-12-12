# REVIEW_041 — 효과 40개 재검수 (X00087 ~ X01552, 종류: 아이템)

이 작업은 **이미 만들어진 효과 표를 원문과 다시 대조해 틀린 곳을 찾는 일**이다. 새로 분류하는 일이 아니다. 이전 맥락은 없다고 생각하고 아래 순서를 **번호대로** 따른다.

## 순서
1. **`data/effects/review/REVIEW_RULES.md`를 끝까지 읽는다.** 판정 기준·오류 유형·출력 형식이 거기 있다. (읽지 않고 시작하면 결과를 쓸 수 없다.)
2. **`data/effects/orders/LITE_RULES.md`를 끝까지 읽는다.** 허용 값(trigger/target/operation/duration)과 확정 규칙이 거기 있다.
3. 이 파일 아래의 ID 블록을 **위에서부터 하나씩** 읽는다. 블록마다 REVIEW_RULES 3장의 순서(원문 조각 나누기 → 조각마다 대응 줄 찾기 → 줄 점검 → 판정)를 **실제로 수행**한다. 코드·키워드 검색으로 자동 판정하지 않는다.
4. ID마다 판정 한 줄을 `data/effects/review/results/REVIEW_041_verdict.csv`에 쓴다 (OK / FIX / ASK).
5. FIX인 ID는 **그 ID의 줄 전체를 고친 버전**으로 `data/effects/review/results/REVIEW_041_fixrows.csv`에 쓴다 (12열 표준 형식, REVIEW_RULES 6장).
6. 제출 전에 REVIEW_RULES 8장의 자체 점검을 한다.
7. `data/effects/PROGRESS.md` 맨 아래에 한 줄 추가하고, 작업 브랜치 `chatgpt-workspace`에만 저장한다(`main`은 읽기 전용). 그다음 **멈추고** 보고한다. 다음 주문서는 사용자가 지시할 때만 시작한다.

- 결과 파일 1: `data/effects/review/results/REVIEW_041_verdict.csv`
- 결과 파일 2: `data/effects/review/results/REVIEW_041_fixrows.csv` (FIX가 하나도 없으면 헤더만 있는 파일)
- 보고 형식(한 줄): `REVIEW_041 완료. ID 40/40, OK a / FIX b / ASK c, 불확실: X0….`
- 이 파일에 있는 ID만 다룬다. 다른 ID·다른 파일의 내용을 가져와 섞지 않는다.

## 줄 표기법
현재 줄은 `r번호 | source_span | trigger | condition | cost | target | operation | value | duration | confidence | note` 순서다. `∅`는 빈칸이다. 원문의 `/`는 카드 위 줄바꿈 자리이므로 문장을 이어서 읽는다.

---

### X00087 | 변도론 | 아이템 | 카드 8장
- 효과문: +1 / 0 / +1 / ※ 아이템 빌드업(삼국지 특수) / 장착시, 장착한 유닛의 속성에 따 / 라 지정된 소속으로 영구히 변경 / 시키고 클랜상태를 1턴간 부여. / 암흑/불 : 위나라 물/빛 : 오나라 / 숲/금속 : 촉나라 대지/무 : 군웅
- 능력_규칙설명: ◈ 아이템빌드업 : 장착한 유닛의 속성에 따라 지정된 소속으로 영구히 변경시키고 클랜상태를 1턴간 부여한다.(기호는 사라지지 않는다). / ★ 클랜상태 : 아군 필드, 핸드 유닛 중 자신과 같은 소속의 유닛 수에 따라 공방체 증가 (자신도 숫자에 포함).유닛1 : AP+1.유닛2 : AP+1, HP+1.유닛3 : AP+1, DP+1, HP+1.유닛4 : AP+2, DP+1, HP+1.유닛5 : AP+2, DP+1, HP+2.유닛6 : AP+2, DP+2, HP+2.유닛7 : AP+3, DP+2, HP+2.유닛8 : AP+3, DP+2, HP+3.유닛9 : AP+3, DP+3, HP+3.유닛10 : AP+4, DP+3, HP+3.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +1 / 0 / +1 | passive | ∅ | ∅ | equipped_unit | modify_stats | AP+1;HP+1 | while_equipped | high | ∅
  - r2 | 장착한 유닛의 속성에 따라 지정된 소속으로 영구히 변경 | on_equip | 장착한 유닛의 속성에 따라 | ∅ | equipped_unit | change_affiliation | 암흑/불=위나라; 물/빛=오나라; 숲/금속=촉나라; 대지/무=군웅 | permanent | medium | ∅
  - r3 | 클랜상태를 1턴간 부여 | on_equip | ∅ | ∅ | equipped_unit | apply_status | 클랜상태 | n_turns:1 | high | ∅
  - r4 | 같은 소속의 유닛 수에 따라 공방체 증가 | passive | 클랜상태 보유 | ∅ | self | modify_stats | 동일 소속 유닛 수 단계별 AP/DP/HP 증가 | n_turns:1 | medium | ∅

### X00097 | 어덜트캔디 | 아이템 | 카드 7장
- 효과문: +1 / 0 / +1 / 달콤한선물
- 능력_규칙설명: 마일리지상점이동 / 달콤한선물 / 자신 파괴시, 상태가 없는 아군 필드유닛전체 합심상태 3턴, 상태가 없는 적 필드 유닛 전체 질투상태 3턴 부여. / ▶ 합심상태 : 해당 유닛에게 합심공격기술을 부여 / ▶ 합심공격 : AP 1 이상 공격시, 자신을 제외한 합심공격기술을 가진 아군 필드 유닛의 AP 합만큼 추가데미지를 준다. / ▶ 질투상태 : 해당 유닛에게 질투방어기술을 부여. / ▶ 질투방어 : 방어시 자신이 받는 데미지를, 질투방어기술을 보유한 아군 필드 유닛 전체 함께 받는다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 자신 파괴시 | on_destroy | ∅ | ∅ | all_allies | apply_status | 합심상태 | n_turns:3 | medium | ∅
  - r2 | 자신 파괴시 | on_destroy | ∅ | ∅ | all_enemies | apply_status | 질투상태 | n_turns:3 | medium | ∅
  - r3 | 자신을 제외한 합심공격기술을 가진 아군 필드 유닛의 AP 합만큼 추가데미지를 준다. | on_attack | ∅ | ∅ | all_enemies | add_bonus_damage | 합심공격기술 보유 아군 필드 유닛 AP 합 | this_attack | medium | 복합: 합심상태 보유자 공격 시
  - r4 | 자신이 받는 데미지를, 질투방어기술을 보유한 아군 필드 유닛 전체 함께 받는다. | on_defend | ∅ | ∅ | all_allies | reduce_damage_taken | 질투방어 보유 아군 필드 유닛 전체가 피해 분담 | instant | medium | 복합: 질투상태의 방어 효과

### X00098 | 심연의망토 | 아이템 | 카드 7장
- 효과문: +3 / 0 / +1 / ※ 아이템빌드업(중급강화부여) / 장착시 정해진 유닛의 하향, 고 / 정 기호를 영구 제거 후 중급강 / 화상태를 3턴간 부여한다.
- 능력_규칙설명: ◈ 아이템빌드업 : 칠흑의마도사, 홍염의검사, 환상의마법사, 신록의연주자, 강철의주술사, 광풍의투사, 섬광의기사, 마스터킬러, 정의의용사, 승리의기사, 임페라토르, 알수없는기사 유닛에게 장착시 하향, 고정기호를 영구히 제거후 해당 유닛에게 중급강화상태를 3턴간 부여. / ★ 중급강화 상태 : AP/HP+2 DP+1.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +3 / 0 / +1 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+3;dp=0;hp=+1 | while_equipped | high | ∅
  - r2 | 하향, 고정기호를 영구히 제거후 | on_equip | 대상 유닛이 지정된 목록 중 하나 | ∅ | equipped_unit | remove_symbol | 하향·고정 기호 | permanent | medium | 지정 유닛 목록은 능력_규칙설명 참조
  - r3 | 해당 유닛에게 중급강화상태를 3턴간 부여 | on_equip | 대상 유닛이 지정된 목록 중 하나 | ∅ | equipped_unit | apply_status | 중급강화상태 | n_turns:3 | medium | ∅
  - r4 | AP/HP+2 DP+1 | on_status_start | 중급강화상태 부여 | ∅ | equipped_unit | modify_stats | ap=+2;dp=+1;hp=+2 | n_turns:3 | medium | 상태의 수치 효과

### X00099 | 어둠의구슬 | 아이템 | 카드 7장
- 효과문: +2 / 0 / +2 / 무지개솔변환
- 능력_규칙설명: ★ 무지개솔변환 : 방어시, 아군 다음턴 모든 속성 유소울 1개씩 추가 생성.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +2 / 0 / +2 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+2;dp=0;hp=+2 | while_equipped | high | ∅
  - r2 | 방어시, 아군 다음턴 모든 속성 유소울 1개씩 추가 생성 | on_defend | ∅ | ∅ | own_player | generate_soul | 다음 아군 턴 모든 속성 유소울 각 1 | instant | medium | 복합: 모든 속성별 생성

### X00100 | 옵시디언펜덴 | 아이템 | 카드 7장
- 효과문: +2 / 0 / +1 / 하급중독공격/환상폭발능력
- 능력_규칙설명: 마일리지상점이동 / 하급중독공격 : AP1 이상 공격시, 상대 보유상태 없으면 하급중독 2턴부여, 있으면 공방체 1씩 감소(DP에 막힐시 공방1씩감소) / ★ 하급중독 상태 : AP/DP/HP-1 / 환상폭발 : 자신 파괴시, 상대가 상태보유 유닛이면 파괴.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +2 / 0 / +1 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+2;dp=0;hp=+1 | while_equipped | high | ∅
  - r2 | AP1 이상 공격시 | on_attack | AP≥1; 상대 보유상태 없음 | ∅ | enemy_field_unit_1 | apply_status | 하급중독 | n_turns:2 | medium | ∅
  - r3 | 있으면 공방체 1씩 감소 | on_attack | AP≥1; 상대 보유상태 있음 | ∅ | enemy_field_unit_1 | modify_stats | ap=-1;dp=-1;hp=-1 | n_turns:1 | medium | 복합: 상태 보유 여부 분기
  - r4 | DP에 막힐시 공방1씩감소 | on_attack | AP≥1; 공격이 DP에 막힘 | ∅ | enemy_field_unit_1 | modify_stats | ap=-1;dp=-1 | n_turns:1 | medium | 복합: 방어 판정
  - r5 | 자신 파괴시, 상대가 상태보유 유닛이면 파괴 | on_destroy | 상대가 상태보유 유닛 | ∅ | enemy_field_unit_1 | destroy | 상대 유닛 파괴 | instant | high | ∅

### X00101 | 스컬윙의문장 | 아이템 | 카드 7장
- 효과문: +1 / +1 / +1 / ※ 아이템 빌드업(세력의 지원) / 아이템 장착시, 장착한 유닛에게 / 세력 상태를 3턴간 부여한다.
- 능력_규칙설명: ◈ 아이템빌드업 : 장착한 유닛에게 세력상태를 3턴간 부여한다. / ★ 세력상태 : 아군 핸드필드에 위치한 자신과 동일한 속성 카드 수 절반(내림)만큼 자신의 AP/HP를 각각 증가시키고, (자신의 덱포인트가 30이상이면 증가수치 1 감소) 자신에게 세력지원 방어기술을 추가로 부여한다.▶ 세력지원 : 자신 파괴시, 아군 핸드필드에 위치한 자신과 동일한 속성 유닛 전체의 AP/HP를 1 증가시킨다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +1 / +1 / +1 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+1;dp=+1;hp=+1 | while_equipped | high | ∅
  - r2 | 장착한 유닛에게 세력상태를 3턴간 부여한다. | on_equip | ∅ | ∅ | equipped_unit | apply_status | 세력상태 | n_turns:3 | medium | ∅
  - r3 | 아군 핸드필드에 위치한 자신과 동일한 속성 카드 수 절반(내림)만큼 자신의 AP/HP를 각각 증가시키고 | on_status_start | 세력상태; 덱포인트 30 미만 | ∅ | equipped_unit | modify_stats | ap=동일 속성 카드 수/2 내림;hp=동일 속성 카드 수/2 내림 | n_turns:3 | medium | 복합 산식
  - r4 | 자신의 덱포인트가 30이상이면 증가수치 1 감소 | on_status_start | 세력상태; 덱포인트 30 이상 | ∅ | equipped_unit | modify_stats | AP/HP 증가량 각각 -1 | n_turns:3 | medium | 복합: 조건부 산식
  - r5 | 자신에게 세력지원 방어기술을 추가로 부여한다. | on_status_start | 세력상태 | ∅ | equipped_unit | grant_skill | 세력지원 | n_turns:3 | medium | ∅
  - r6 | 자신 파괴시, 아군 핸드필드에 위치한 자신과 동일한 속성 유닛 전체의 AP/HP를 1 증가시킨다. | on_destroy | ∅ | ∅ | all_allies | modify_stats | ap=+1;hp=+1 | instant | high | ∅

### X01327 | 거미줄 | 아이템 | 카드 1장
- 효과문: 0 / 0 / +1 +10% / 약화공격기술부여
- 능력_규칙설명: 약화공격 : AP1 이상으로 공격시 상대는 AP-1 , DP-1. / ☆ 상성효과 : AP+1, DP+1, 코인확률 +5%. / ☆ 상성카드 : 스파이더퀸, 웹드래곤, 스파이더마담.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 0 / 0 / +1 | passive | ∅ | ∅ | equipped_unit | modify_stats | hp=+1 | while_equipped | high | AP/DP 0은 변화 없음
  - r2 | +10% | passive | ∅ | ∅ | equipped_unit | modify_coin | coin_rate=+10% | while_equipped | high | ∅
  - r3 | 약화공격기술부여 | passive | ∅ | ∅ | equipped_unit | grant_skill | skill=약화공격 | while_equipped | high | ∅
  - r4 | AP1 이상으로 공격시 상대는 AP-1 , DP-1 | on_attack | AP ≥ 1 | ∅ | opponent | modify_stats | ap=-1;dp=-1 | n_turns:1 | high | ∅
  - r5 | AP+1, DP+1 | passive | 스파이더퀸 또는 웹드래곤 또는 스파이더마담 | ∅ | equipped_unit | modify_stats | ap=+1;dp=+1 | while_equipped | medium | 상성효과; 원문 카드명 조건
  - r6 | 코인확률 +5% | passive | 스파이더퀸 또는 웹드래곤 또는 스파이더마담 | ∅ | equipped_unit | modify_coin | coin_rate=+5% | while_equipped | medium | 상성효과; 원문 카드명 조건

### X01333 | 야수의채찍 | 아이템 | 카드 1장
- 효과문: +3 / ▲1 / 0 / 야수조련기술부여
- 능력_규칙설명: 야수조련 / AP1 이상으로 공격시 상대가 야수면 상대는 AP,DP=0.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +3 / ▲1 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+3;dp=▲1 | while_equipped | medium | ▲1 기호 기반 수치 조작
  - r2 | 야수조련기술부여 | passive | ∅ | ∅ | equipped_unit | grant_skill | skill=야수조련 | while_equipped | high | ∅
  - r3 | AP1 이상으로 공격시 상대가 야수면 상대는 AP,DP=0 | on_attack | AP ≥ 1; 상대가 야수 | ∅ | opponent | set_stats | ap=0;dp=0 | n_turns:1 | high | ∅

### X01346 | 조개갑옷 | 아이템 | 카드 1장
- 효과문: 0 / +2 / 0
- 능력_규칙설명: ☆ 상성효과 : AP+1. / ☆ 상성카드 : 리자드맨, 리자드맨궁수, 리자드워리어, 리자드커맨더, 리자드로드, 리자드랜서, 리자드모너치.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +2 | passive | ∅ | ∅ | equipped_unit | modify_stats | dp=+2 | while_equipped | high | AP/HP 0은 변화 없음
  - r2 | AP+1 | passive | 리자드맨, 리자드맨궁수, 리자드워리어, 리자드커맨더, 리자드로드, 리자드랜서 또는 리자드모너치 | ∅ | equipped_unit | modify_stats | ap=+1 | while_equipped | medium | 원문 지정 카드 목록 조건; 상성효과

### X01360 | 광분의잔 | 아이템 | 카드 1장
- 효과문: 0 / -1 / +2 +5% / 광분공격기술부여
- 능력_규칙설명: 광분공격 / 공격시 자신의 HP=1, 감소한 HP가 AP에 더해진다.(추가데미지)
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 0 / -1 / +2 | passive | ∅ | ∅ | equipped_unit | modify_stats | dp=-1;hp=+2 | while_equipped | high | AP 0은 변화 없음
  - r2 | +5% | passive | ∅ | ∅ | equipped_unit | modify_coin | coin_rate=+5% | while_equipped | high | ∅
  - r3 | 광분공격기술부여 | passive | ∅ | ∅ | equipped_unit | grant_skill | skill=광분공격 | while_equipped | high | ∅
  - r4 | 공격시 자신의 HP=1 | on_attack | ∅ | ∅ | self | set_stats | hp=1 | this_attack | medium | 감소 HP 산식 효과와 연동
  - r5 | 감소한 HP가 AP에 더해진다.(추가데미지) | on_attack | ∅ | ∅ | opponent | add_bonus_damage | 자신의 감소한 HP | this_attack | medium | 감소량 산식·계산 시점은 미확정; 복합

### X01366 | 대지의뿌리 | 아이템 | 카드 1장
- 효과문: +1 / 0 / +1 / 재생능력부여
- 능력_규칙설명: 재생능력 : 공격시 자신의 HP+1. / ☆ 상성효과 : AP+1. / ☆ 상성카드 : 하누마트, 파스주, 아그나슈, 파라오, 이집트매지션, 야누비스, 스핑크스.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +1 / 0 / +1 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+1;hp=+1 | while_equipped | high | DP 0은 변화 없음
  - r2 | 재생능력부여 | passive | ∅ | ∅ | equipped_unit | grant_skill | skill=재생능력 | while_equipped | high | ∅
  - r3 | 공격시 자신의 HP+1 | on_attack | ∅ | ∅ | self | modify_stats | hp=+1 | this_attack | high | ∅
  - r4 | AP+1 | passive | 하누마트, 파스주, 아그나슈, 파라오, 이집트매지션, 야누비스 또는 스핑크스 | ∅ | equipped_unit | modify_stats | ap=+1 | while_equipped | medium | 상성효과; 원문 지정 카드 조건

### X01400 | 유령향로 | 아이템 | 카드 1장
- 효과문: +1 / 0 / =8 / 일반공격기술부여
- 능력_규칙설명: ☆ 상성효과 : 코인률+5%. / ☆ 상성카드 : 스피릿,혼스피릿,다크스피릿.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +1 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+1 | while_equipped | high | ∅
  - r2 | =8 | passive | ∅ | ∅ | equipped_unit | set_stats | hp=8 | while_equipped | high | ∅
  - r3 | 일반공격기술부여 | passive | ∅ | ∅ | equipped_unit | grant_skill | skill=일반공격 | while_equipped | high | ∅
  - r4 | 코인률+5% | passive | 스피릿, 혼스피릿 또는 다크스피릿 | ∅ | equipped_unit | modify_coin | coin_rate=+5% | while_equipped | medium | 상성효과

### X01402 | 사신의비석 | 아이템 | 카드 1장
- 효과문: =6 / 0 / +1 -5% / 공포공격기술부여
- 능력_규칙설명: 공포공격 / 자신보다 낮거나 같은 레벨을 공격시 자신의 AP+1
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | =6 | passive | ∅ | ∅ | equipped_unit | set_stats | ap=6 | while_equipped | high | ∅
  - r2 | +1 | passive | ∅ | ∅ | equipped_unit | modify_stats | hp=+1 | while_equipped | high | ∅
  - r3 | -5% | passive | ∅ | ∅ | equipped_unit | modify_coin | coin_rate=-5% | while_equipped | high | ∅
  - r4 | 공포공격기술부여 | passive | ∅ | ∅ | equipped_unit | grant_skill | skill=공포공격 | while_equipped | high | ∅
  - r5 | 자신보다 낮거나 같은 레벨을 공격시 자신의 AP+1 | on_attack | 상대 레벨 ≤ 자신 레벨 | ∅ | self | modify_stats | ap=+1 | this_attack | medium | 공포공격; AP 증가

### X01410 | 파이어아뮬렛 | 아이템 | 카드 1장
- 효과문: 0 / +2 / +1 / 광분공격기술부여
- 능력_규칙설명: 광분공격 / 공격시 자신의 HP=1, 감소한 HP가 AP에 더해진다.(추가데미지)
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +2 / +1 | passive | ∅ | ∅ | equipped_unit | modify_stats | dp=+2;hp=+1 | while_equipped | high | AP 0은 변화 없음
  - r2 | 광분공격기술부여 | passive | ∅ | ∅ | equipped_unit | grant_skill | skill=광분공격 | while_equipped | high | ∅
  - r3 | 공격시 자신의 HP=1 | on_attack | ∅ | ∅ | self | set_stats | hp=1 | this_attack | medium | 광분공격; 감소 HP와 추가데미지 연동
  - r4 | 감소한 HP가 AP에 더해진다.(추가데미지) | on_attack | ∅ | ∅ | opponent | add_bonus_damage | 자신의 감소한 HP | this_attack | medium | 광분공격; 산식 연동

### X01417 | 광분의열매 | 아이템 | 카드 1장
- 효과문: 0 / 0 / +1 / 광분공격기술부여
- 능력_규칙설명: 광분공격 / 공격시 자신의 HP=1, 감소한 HP가 AP에 더해진다.(추가데미지)
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +1 | passive | ∅ | ∅ | equipped_unit | modify_stats | hp=+1 | while_equipped | high | AP/DP 0은 변화 없음
  - r2 | 광분공격기술부여 | passive | ∅ | ∅ | equipped_unit | grant_skill | skill=광분공격 | while_equipped | high | ∅
  - r3 | 공격시 자신의 HP=1 | on_attack | ∅ | ∅ | self | set_stats | hp=1 | this_attack | medium | 광분공격; 감소 HP와 추가데미지 연동
  - r4 | 감소한 HP가 AP에 더해진다.(추가데미지) | on_attack | ∅ | ∅ | opponent | add_bonus_damage | 자신의 감소한 HP | this_attack | medium | 광분공격; 산식 연동

### X01422 | 발리스타 | 아이템 | 카드 1장
- 효과문: +4 / =1 / =9 +5% / 관통공격기술부여
- 능력_규칙설명: 관통공격 / AP1 이상으로 공격시 상대의 DP도 깎는다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +4 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+4 | while_equipped | high | ∅
  - r2 | =1 | passive | ∅ | ∅ | equipped_unit | set_stats | dp=1 | while_equipped | high | ∅
  - r3 | =9 | passive | ∅ | ∅ | equipped_unit | set_stats | hp=9 | while_equipped | high | ∅
  - r4 | +5% | passive | ∅ | ∅ | equipped_unit | modify_coin | coin_rate=+5% | while_equipped | high | ∅
  - r5 | 관통공격기술부여 | passive | ∅ | ∅ | equipped_unit | grant_skill | skill=관통공격 | while_equipped | high | ∅
  - r6 | AP1 이상으로 공격시 상대의 DP도 깎는다 | on_attack | AP ≥ 1 | ∅ | opponent | pierce_dp | ∅ | this_attack | medium | DP 감소량은 원문에 수치 없음

### X01425 | 양손검 | 아이템 | 카드 1장
- 효과문: =3 / 0 / 0 / 연속공격기술부여
- 능력_규칙설명: 연속공격 / AP1 이상으로 공격시 AP 1 감소후 x2 의 AP로 공격한다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | =3 | passive | ∅ | ∅ | equipped_unit | set_stats | ap=3 | while_equipped | high | ∅
  - r2 | 연속공격기술부여 | passive | ∅ | ∅ | equipped_unit | grant_skill | skill=연속공격 | while_equipped | high | ∅
  - r3 | AP 1 감소후 | on_attack | AP ≥ 1 | ∅ | self | modify_stats | ap=-1 | this_attack | medium | 연속공격; 후續 공격력 산식과 연동
  - r4 | x2 의 AP로 공격한다 | on_attack | AP ≥ 1 | ∅ | self | set_attack_power | APx2 | this_attack | medium | 앞선 AP-1 적용 후의 AP를 2배

### X01439 | 붉은이슬 | 아이템 | 카드 1장
- 효과문: 0 / =0 / =4 / 광분공격기술부여
- 능력_규칙설명: 광분공격 / 공격시 자신의 HP=1, 감소한 HP가 AP에 더해진다.(추가데미지)
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | =0 | passive | ∅ | ∅ | equipped_unit | set_stats | dp=0 | while_equipped | high | AP 0은 변화 없음
  - r2 | =4 | passive | ∅ | ∅ | equipped_unit | set_stats | hp=4 | while_equipped | high | ∅
  - r3 | 광분공격기술부여 | passive | ∅ | ∅ | equipped_unit | grant_skill | skill=광분공격 | while_equipped | high | ∅
  - r4 | 공격시 자신의 HP=1 | on_attack | ∅ | ∅ | self | set_stats | hp=1 | this_attack | medium | 광분공격; 감소 HP와 추가데미지 연동
  - r5 | 감소한 HP가 AP에 더해진다.(추가데미지) | on_attack | ∅ | ∅ | opponent | add_bonus_damage | 자신의 감소한 HP | this_attack | medium | 광분공격; 산식 연동

### X01446 | 어부의투망 | 아이템 | 카드 1장
- 효과문: +1 / +1 / 0 / 기술봉쇄공격부여
- 능력_규칙설명: 기술봉쇄 / AP1 이상으로 공격시 상대의 특수기술이 일반기술로 바뀐다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +1 / +1 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+1;dp=+1 | while_equipped | high | HP 0은 변화 없음
  - r2 | 기술봉쇄공격부여 | passive | ∅ | ∅ | equipped_unit | grant_skill | skill=기술봉쇄 | while_equipped | medium | 원문은 기술봉쇄기술부여가 아닌 기술봉쇄공격부여
  - r3 | AP1 이상으로 공격시 상대의 특수기술이 일반기술로 바뀐다 | on_attack | AP ≥ 1 | ∅ | opponent | replace_skill | skill=일반기술 | n_turns:1 | high | ∅

### X01462 | 금속발톱 | 아이템 | 카드 1장
- 효과문: +3 / =1 / 0   +5% / 관통공격기술부여
- 능력_규칙설명: 관통공격 : AP1 이상으로 공격시 상대의 DP도 깎는다. / ☆ 상성효과 : AP+2, HP+1. / ☆ 상성카드 : 메탈버드, 메탈크로, 메탈브레이커.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +3 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+3 | while_equipped | high | ∅
  - r2 | =1 | passive | ∅ | ∅ | equipped_unit | set_stats | dp=1 | while_equipped | high | ∅
  - r3 | +5% | passive | ∅ | ∅ | equipped_unit | modify_coin | coin_rate=+5% | while_equipped | high | ∅
  - r4 | 관통공격기술부여 | passive | ∅ | ∅ | equipped_unit | grant_skill | skill=관통공격 | while_equipped | high | ∅
  - r5 | AP1 이상으로 공격시 상대의 DP도 깎는다 | on_attack | AP ≥ 1 | ∅ | opponent | pierce_dp | ∅ | this_attack | medium | DP 감소량은 원문에 수치 없음
  - r6 | AP+2, HP+1 | passive | 메탈버드, 메탈크로 또는 메탈브레이커 | ∅ | equipped_unit | modify_stats | ap=+2;hp=+1 | while_equipped | medium | 상성효과

### X01472 | 오닉스팔찌 | 아이템 | 카드 1장
- 효과문: +2 / +1 / +1
- 능력_규칙설명: 듀얼 유닛과 아이템 카드는 핸드에서 소각장으로 버릴 경우 자신의 소환 소울에 구성된 유소울이 속성별로 각각 1씩 생성됩니다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +2 / +1 / +1 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+2;dp=+1;hp=+1 | while_equipped | high | ∅
  - r2 | 듀얼 유닛과 아이템 카드는 핸드에서 소각장으로 버릴 경우 자신의 소환 소울에 구성된 유소울이 속성별로 각각 1씩 생성됩니다 | on_discard | 듀얼 유닛 또는 아이템 카드; 핸드에서 소각장으로 버릴 때 | ∅ | own_player | generate_soul | type=소환 소울 구성 유소울;count=속성별 1 | instant | medium | 소각 시 생성소울 효과; 속성별 1개씩

### X01473 | 청동조각상 | 아이템 | 카드 1장
- 효과문: 0 / =1 / +3
- 능력_규칙설명: 듀얼 유닛과 아이템 카드는 핸드에서 소각장으로 버릴 경우 자신의 소환 소울에 구성된 유소울이 속성별로 각각 1씩 생성됩니다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | =1 | passive | ∅ | ∅ | equipped_unit | set_stats | dp=1 | while_equipped | high | AP 0은 변화 없음
  - r2 | +3 | passive | ∅ | ∅ | equipped_unit | modify_stats | hp=+3 | while_equipped | high | ∅
  - r3 | 듀얼 유닛과 아이템 카드는 핸드에서 소각장으로 버릴 경우 자신의 소환 소울에 구성된 유소울이 속성별로 각각 1씩 생성됩니다 | on_discard | 듀얼 유닛 또는 아이템 카드; 핸드에서 소각장으로 버릴 때 | ∅ | own_player | generate_soul | type=소환 소울 구성 유소울;count=속성별 1 | instant | medium | 소각 시 생성소울 효과; 속성별 1개씩

### X01474 | 홍진주목걸이 | 아이템 | 카드 1장
- 효과문: +3 / +2 / 0
- 능력_규칙설명: 듀얼 유닛과 아이템 카드는 핸드에서 소각장으로 버릴 경우 자신의 소환 소울에 구성된 유소울이 속성별로 각각 1씩 생성됩니다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +3 / +2 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+3;dp=+2 | while_equipped | high | HP 0은 변화 없음
  - r2 | 듀얼 유닛과 아이템 카드는 핸드에서 소각장으로 버릴 경우 자신의 소환 소울에 구성된 유소울이 속성별로 각각 1씩 생성됩니다 | on_discard | 듀얼 유닛 또는 아이템 카드; 핸드에서 소각장으로 버릴 때 | ∅ | own_player | generate_soul | type=소환 소울 구성 유소울;count=속성별 1 | instant | medium | 소각 시 생성소울 효과; 속성별 1개씩

### X01476 | 스켈톤몸통 | 아이템 | 카드 1장
- 효과문: 0 / -1 / +4
- 능력_규칙설명: ☆ 상성효과 : AP+1. / ☆ 상성카드 : 스켈톤, 켄타스켈톤, 마스터스켈톤, 다크스켈톤, 스켈톤커맨더, 스켈톤솔져, 제너럴스켈톤.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | -1 / +4 | passive | ∅ | ∅ | equipped_unit | modify_stats | dp=-1;hp=+4 | while_equipped | high | AP 0은 변화 없음
  - r2 | AP+1 | passive | 스켈톤, 켄타스켈톤, 마스터스켈톤, 다크스켈톤, 스켈톤커맨더, 스켈톤솔져 또는 제너럴스켈톤 | ∅ | equipped_unit | modify_stats | ap=+1 | while_equipped | medium | 상성효과

### X01481 | 귀족의관 | 아이템 | 카드 1장
- 효과문: +2 / +2 / +2 / 저주공격기술부여
- 능력_규칙설명: 저주공격 : AP1 이상으로 공격시 상대 AP-2 , DP-2. / ☆ 상성효과 : HP+1. / ☆ 상성카드 : 타락천사, 다크엘프.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +2 / +2 / +2 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+2;dp=+2;hp=+2 | while_equipped | high | ∅
  - r2 | 저주공격기술부여 | passive | ∅ | ∅ | equipped_unit | grant_skill | skill=저주공격 | while_equipped | high | ∅
  - r3 | AP1 이상으로 공격시 상대 AP-2 , DP-2 | on_attack | AP ≥ 1 | ∅ | opponent | modify_stats | ap=-2;dp=-2 | n_turns:1 | high | ∅
  - r4 | HP+1 | passive | 타락천사 또는 다크엘프 | ∅ | equipped_unit | modify_stats | hp=+1 | while_equipped | medium | 상성효과

### X01484 | 헤레스의불꽃 | 아이템 | 카드 1장
- 효과문: =3 / 0 / =5 / 방어이용기술부여
- 능력_규칙설명: 방어이용 / AP1 이상으로 공격시 상대의 DP를 자신의 AP에 더해 HP를 직접 공격한다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | =3 | passive | ∅ | ∅ | equipped_unit | set_stats | ap=3 | while_equipped | high | ∅
  - r2 | =5 | passive | ∅ | ∅ | equipped_unit | set_stats | hp=5 | while_equipped | high | DP 0은 변화 없음
  - r3 | 방어이용기술부여 | passive | ∅ | ∅ | equipped_unit | grant_skill | skill=방어이용 | while_equipped | high | ∅
  - r4 | AP1 이상으로 공격시 상대의 DP를 자신의 AP에 더해 | on_attack | AP ≥ 1 | ∅ | self | set_attack_power | AP+상대DP | this_attack | medium | 방어이용; 이어지는 직접 HP 공격과 연동
  - r5 | HP를 직접 공격한다 | on_attack | AP ≥ 1 | ∅ | opponent | ignore_dp | ∅ | this_attack | medium | 방어이용; 앞선 공격력 산정 후 DP 무시

### X01485 | 악마의아뮬렛 | 아이템 | 카드 1장
- 효과문: =6 / -6 / =6   -10% / 일반공격기술부여
- 능력_규칙설명: ▶ 해당 아이템은 상성을 가지고 있습니다. / 악마의아뮬렛 -> 빅앤트제너럴 : AP/DP/HP +1
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | =6 / -6 / =6 | passive | ∅ | ∅ | equipped_unit | set_stats | ap=6;hp=6 | while_equipped | high | ∅
  - r2 | -6 | passive | ∅ | ∅ | equipped_unit | modify_stats | dp=-6 | while_equipped | high | ∅
  - r3 | -10% | passive | ∅ | ∅ | equipped_unit | modify_coin | coin_rate=-10% | while_equipped | high | ∅
  - r4 | 일반공격기술부여 | passive | ∅ | ∅ | equipped_unit | grant_skill | skill=일반공격 | while_equipped | high | ∅
  - r5 | AP/DP/HP +1 | passive | 장착 유닛이 빅앤트제너럴 | ∅ | equipped_unit | modify_stats | ap=+1;dp=+1;hp=+1 | while_equipped | medium | 악마의아뮬렛 상성효과

### X01486 | 켈베로스발톱 | 아이템 | 카드 1장
- 효과문: 0 / -1 / =5 / 광분공격기술부여
- 능력_규칙설명: 광분공격 / 공격시 자신의 HP=1, 감소한 HP가 AP에 더해진다.(추가데미지)
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | -1 | passive | ∅ | ∅ | equipped_unit | modify_stats | dp=-1 | while_equipped | high | AP 0은 변화 없음
  - r2 | =5 | passive | ∅ | ∅ | equipped_unit | set_stats | hp=5 | while_equipped | high | ∅
  - r3 | 광분공격기술부여 | passive | ∅ | ∅ | equipped_unit | grant_skill | skill=광분공격 | while_equipped | high | ∅
  - r4 | 공격시 자신의 HP=1 | on_attack | ∅ | ∅ | self | set_stats | hp=1 | this_attack | medium | 광분공격; 감소 HP와 추가데미지 연동
  - r5 | 감소한 HP가 AP에 더해진다.(추가데미지) | on_attack | ∅ | ∅ | opponent | add_bonus_damage | 자신의 감소한 HP | this_attack | medium | 광분공격; 산식 연동

### X01489 | 스프릿실드 | 아이템 | 카드 1장
- 효과문: =3 / +1 / +1 / 방어변환기술부여
- 능력_규칙설명: 방어변환 / AP1 이상으로 공격시 상대를 공격후 상대의 DP기호가 반대로 변환된다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | =3 | passive | ∅ | ∅ | equipped_unit | set_stats | ap=3 | while_equipped | high | ∅
  - r2 | +1 / +1 | passive | ∅ | ∅ | equipped_unit | modify_stats | dp=+1;hp=+1 | while_equipped | high | ∅
  - r3 | 방어변환기술부여 | passive | ∅ | ∅ | equipped_unit | grant_skill | skill=방어변환 | while_equipped | high | ∅
  - r4 | AP1 이상으로 공격시 상대를 공격후 상대의 DP기호가 반대로 변환된다 | on_attack | AP ≥ 1 | ∅ | opponent | flip_symbol | symbol=DP | n_turns:1 | medium | 기호 반전의 구체 규칙은 원문에 추가 설명 없음

### X01504 | 금속나침반 | 아이템 | 카드 1장
- 효과문: -1 / =2 / +1   +5% / 방어변환기술부여
- 능력_규칙설명: 방어변환 / AP1 이상으로 공격시 상대를 공격후 상대의 DP기호가 반대로 변환된다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | -1 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=-1 | while_equipped | high | ∅
  - r2 | =2 | passive | ∅ | ∅ | equipped_unit | set_stats | dp=2 | while_equipped | high | ∅
  - r3 | +1 | passive | ∅ | ∅ | equipped_unit | modify_stats | hp=+1 | while_equipped | high | ∅
  - r4 | +5% | passive | ∅ | ∅ | equipped_unit | modify_coin | coin_rate=+5% | while_equipped | high | ∅
  - r5 | 방어변환기술부여 | passive | ∅ | ∅ | equipped_unit | grant_skill | skill=방어변환 | while_equipped | high | ∅
  - r6 | AP1 이상으로 공격시 상대를 공격후 상대의 DP기호가 반대로 변환된다 | on_attack | AP ≥ 1 | ∅ | opponent | flip_symbol | dp_symbol=reverse | n_turns:1 | medium | DP 기호 반전의 구체적 수치 변화는 원문에 없음

### X01517 | 홍과 | 아이템 | 카드 1장
- 효과문: 0 / =1 / +1 / 흡혈공격기술부여
- 능력_규칙설명: 흡혈공격 : AP1 이상으로 공격시 상대에게 준 HP 데미지의 50%를(올림) 자신의 HP에 더한다. / ☆ 상성효과 : 홍과 장착시 : 이블크로우N _ AP/HP+2, DC-1. / ☆ 상성카드 : 이블크로우N.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +1 | passive | ∅ | ∅ | equipped_unit | modify_stats | hp=+1 | while_equipped | high | ∅
  - r2 | =1 | passive | ∅ | ∅ | equipped_unit | set_stats | dp=1 | while_equipped | high | ∅
  - r3 | 흡혈공격 | passive | ∅ | ∅ | equipped_unit | grant_skill | skill=흡혈공격 | while_equipped | high | ∅
  - r4 | AP1 이상으로 공격시 상대에게 준 HP 데미지의 50%를(올림) 자신의 HP에 더한다 | on_attack | AP ≥ 1; 공격 후 | ∅ | self | modify_stats | hp=+(준 HP 데미지x50%, 올림) | this_attack | medium | ∅
  - r5 | AP/HP+2 | passive | 홍과 장착; 대상=이블크로우N | ∅ | equipped_unit | modify_stats | ap=+2;hp=+2 | while_equipped | medium | 상성효과: 이블크로우N 대상
  - r6 | DC-1 | passive | 홍과 장착; 상성카드=이블크로우N | ∅ | equipped_unit | modify_coin | dp_coin=-1 | while_equipped | medium | DC 의미 미확정; C/AC/DC/HC=코인 계열(사용자 확인 12-10)

### X01525 | 전장의북 | 아이템 | 카드 1장
- 효과문: 0 / -1 / =6   +10% / 용맹공격기술부여
- 능력_규칙설명: 용맹공격 : 자신보다 높거나 같은 레벨을 공격시 자신의 AP+1. / ☆ 상성효과 : 전장의북 장착시 : 스톤아머N _ AP+4, AC+1. / ☆ 상성카드 : 스톤아머N.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | AP+4 | passive | 전장의북 장착; 상성카드=스톤아머N | ∅ | equipped_unit | modify_stats | ap=+4 | while_equipped | medium | 상성효과
  - r2 | AC+1 | passive | 전장의북 장착; 상성카드=스톤아머N | ∅ | equipped_unit | modify_coin | ap_coin=+1 | while_equipped | medium | AC 의미 미확정; C/AC/DC/HC=코인 계열(사용자 확인 12-10)
  - r3 | -1 | passive | ∅ | ∅ | equipped_unit | modify_stats | dp=-1 | while_equipped | high | ∅
  - r4 | =6 | passive | ∅ | ∅ | equipped_unit | set_stats | hp=6 | while_equipped | high | ∅
  - r5 | +10% | passive | ∅ | ∅ | equipped_unit | modify_coin | coin_rate=+10% | while_equipped | high | ∅
  - r6 | 용맹공격기술부여 | passive | ∅ | ∅ | equipped_unit | grant_skill | skill=용맹공격 | while_equipped | high | ∅
  - r7 | 자신보다 높거나 같은 레벨을 공격시 자신의 AP+1 | on_attack | 상대 레벨 ≥ 자신 레벨 | ∅ | opponent | add_bonus_damage | 1 | this_attack | high | 용맹공격은 AP 변경이 아닌 추가 데미지

### X01526 | 고대화석 | 아이템 | 카드 1장
- 효과문: +1 / 0 / =5 / 노화공격기술부여
- 능력_규칙설명: 노화공격 : AP1 이상으로 공격시 상대의 AP-2. / ☆ 상성효과 : 고대화석 장착시 : 브로큰노움N _ AP/DP+2, HC+1. / ☆ 상성카드 : 브로큰노움N.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +1 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+1 | while_equipped | high | ∅
  - r2 | =5 | passive | ∅ | ∅ | equipped_unit | set_stats | hp=5 | while_equipped | high | ∅
  - r3 | 노화공격기술부여 | passive | ∅ | ∅ | equipped_unit | grant_skill | skill=노화공격 | while_equipped | high | ∅
  - r4 | AP1 이상으로 공격시 상대의 AP-2 | on_attack | AP ≥ 1 | ∅ | opponent | modify_stats | ap=-2 | n_turns:1 | high | ∅
  - r5 | AP/DP+2 | passive | 고대화석 장착; 상성카드=브로큰노움N | ∅ | equipped_unit | modify_stats | ap=+2;dp=+2 | while_equipped | medium | 상성효과
  - r6 | HC+1 | passive | 고대화석 장착; 상성카드=브로큰노움N | ∅ | equipped_unit | modify_coin | hp_coin=+1 | while_equipped | medium | HC 의미 미확정; C/AC/DC/HC=코인 계열(사용자 확인 12-10)

### X01538 | 블러드캔들 | 아이템 | 카드 1장
- 효과문: +1 / -1 / +2 / 흡혈공격기술부여
- 능력_규칙설명: 흡혈공격 / AP1 이상으로 공격시 상대에게 준 HP 데미지의 50%를(올림) 자신의 HP에 더한다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +1 / -1 / +2 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+1;dp=-1;hp=+2 | while_equipped | high | ∅
  - r2 | 흡혈공격기술부여 | passive | ∅ | ∅ | equipped_unit | grant_skill | skill=흡혈공격 | while_equipped | high | ∅
  - r3 | AP1 이상으로 공격시 상대에게 준 HP 데미지의 50%를(올림) 자신의 HP에 더한다 | on_attack | AP ≥ 1; 공격 후 | ∅ | self | modify_stats | hp=+(준 HP 데미지x50%, 올림) | this_attack | medium | ∅

### X01541 | 목조곰상 | 아이템 | 카드 1장
- 효과문: =5 / 0 / =5   +5% / 관통공격기술부여
- 능력_규칙설명: 관통공격 / AP1 이상으로 공격시 상대의 DP도 깎는다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | =5 / 0 / =5 | passive | ∅ | ∅ | equipped_unit | set_stats | ap=5 | while_equipped | high | ∅
  - r2 | =5 | passive | ∅ | ∅ | equipped_unit | set_stats | hp=5 | while_equipped | high | ∅
  - r3 | +5% | passive | ∅ | ∅ | equipped_unit | modify_coin | coin_rate=+5% | while_equipped | high | ∅
  - r4 | 관통공격기술부여 | passive | ∅ | ∅ | equipped_unit | grant_skill | skill=관통공격 | while_equipped | high | ∅
  - r5 | AP1 이상으로 공격시 상대의 DP도 깎는다 | on_attack | AP ≥ 1 | ∅ | opponent | pierce_dp | ∅ | this_attack | medium | DP 감소량 원문 미기재

### X01546 | 모래항아리 | 아이템 | 카드 1장
- 효과문: +1 / -1 / =5 / 노화공격기술부여
- 능력_규칙설명: 노화공격 : AP1 이상으로 공격시 상대의 AP-2. / ☆ 상성효과 : 모래항아리 장착시 : 브로큰노움N _ AP/DP/HP+1, HC+1. / ☆ 상성카드 : 브로큰노움N.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +1 / -1 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+1;dp=-1 | while_equipped | high | ∅
  - r2 | =5 | passive | ∅ | ∅ | equipped_unit | set_stats | hp=5 | while_equipped | high | ∅
  - r3 | 노화공격기술부여 | passive | ∅ | ∅ | equipped_unit | grant_skill | skill=노화공격 | while_equipped | high | ∅
  - r4 | AP1 이상으로 공격시 상대의 AP-2 | on_attack | AP ≥ 1 | ∅ | opponent | modify_stats | ap=-2 | n_turns:1 | high | ∅
  - r5 | AP/DP/HP+1 | passive | 모래항아리 장착; 상성카드=브로큰노움N | ∅ | equipped_unit | modify_stats | ap=+1;dp=+1;hp=+1 | while_equipped | medium | 상성효과
  - r6 | HC+1 | passive | 모래항아리 장착; 상성카드=브로큰노움N | ∅ | equipped_unit | modify_coin | hp_coin=+1 | while_equipped | medium | HC 의미 미확정; C/AC/DC/HC=코인 계열(사용자 확인 12-10)

### X01549 | 새총 | 아이템 | 카드 1장
- 효과문: +3 / 0 / +2   -20% / 장거리공격기술
- 능력_규칙설명: 장거리공격 / AP1 이상으로 공격시 상대에게 데미지를 주면 반격받지 않는다. / 듀얼 유닛과 아이템 카드는 핸드에서 소각장으로 버릴 경우 자신의 소환 소울에 구성된 유소울이 속성별로 각각 1씩 생성됩니다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +3 / 0 / +2 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+3;hp=+2 | while_equipped | high | ∅
  - r2 | -20% | passive | ∅ | ∅ | equipped_unit | modify_coin | coin_rate=-20% | while_equipped | high | ∅
  - r3 | 장거리공격기술 | passive | ∅ | ∅ | equipped_unit | grant_skill | skill=장거리공격 | while_equipped | high | 원문은 '기술부여'가 아닌 '기술' 표기
  - r4 | AP1 이상으로 공격시 상대에게 데미지를 주면 반격받지 않는다 | on_attack | AP ≥ 1; 상대에게 데미지를 줌 | ∅ | self | no_counterattack | ∅ | this_attack | high | ∅
  - r5 | 듀얼 유닛과 아이템 카드는 핸드에서 소각장으로 버릴 경우 | on_discard | 듀얼 유닛 또는 아이템 카드가 핸드에서 소각장으로 버려짐 | ∅ | own_player | generate_soul | type=소환 소울에 구성된 유소울;count=속성별 1 | instant | medium | ∅

### X01550 | 그리핀석상 | 아이템 | 카드 1장
- 효과문: +2 / +1 / +2
- 능력_규칙설명: 듀얼 유닛과 아이템 카드는 핸드에서 소각장으로 버릴 경우 자신의 소환 소울에 구성된 유소울이 속성별로 각각 1씩 생성됩니다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +2 / +1 / +2 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+2;dp=+1;hp=+2 | while_equipped | high | ∅
  - r2 | 듀얼 유닛과 아이템 카드는 핸드에서 소각장으로 버릴 경우 | on_discard | 듀얼 유닛 또는 아이템 카드가 핸드에서 소각장으로 버려짐 | ∅ | own_player | generate_soul | type=소환 소울에 구성된 유소울;count=속성별 1 | instant | medium | ∅

### X01551 | 하프문 | 아이템 | 카드 1장
- 효과문: +1 / -1 / +2 / 강한공포기술
- 능력_규칙설명: 강한공포 / 자신보다 낮거나 같은 레벨을 공격시 AP+2 / 듀얼 유닛과 아이템 카드는 핸드에서 소각장으로 버릴 경우 자신의 소환 소울에 구성된 유소울이 속성별로 각각 1씩 생성됩니다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +1 / -1 / +2 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+1;dp=-1;hp=+2 | while_equipped | high | ∅
  - r2 | 강한공포기술 | passive | ∅ | ∅ | equipped_unit | grant_skill | skill=강한공포 | while_equipped | high | ∅
  - r3 | 자신보다 낮거나 같은 레벨을 공격시 AP+2 | on_attack | 상대 레벨 ≤ 자신 레벨 | ∅ | opponent | add_bonus_damage | 2 | this_attack | high | 강한공포의 AP+2는 추가 데미지
  - r4 | 듀얼 유닛과 아이템 카드는 핸드에서 소각장으로 버릴 경우 | on_discard | 듀얼 유닛 또는 아이템 카드가 핸드에서 소각장으로 버려짐 | ∅ | own_player | generate_soul | type=소환 소울에 구성된 유소울;count=속성별 1 | instant | medium | ∅

### X01552 | 우정의팔찌 | 아이템 | 카드 1장
- 효과문: 0 / +1 / 0   +10% / 집단공격기술
- 능력_규칙설명: 집단공격 / 공격시 아군 필드에 동일한 유니트가 있으면 그 수만큼 AP 상승.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 0 / +1 / 0 | passive | ∅ | ∅ | equipped_unit | modify_stats | dp=+1 | while_equipped | high | ∅
  - r2 | +10% | passive | ∅ | ∅ | equipped_unit | modify_coin | coin_rate=+10% | while_equipped | high | ∅
  - r3 | 집단공격기술 | passive | ∅ | ∅ | equipped_unit | grant_skill | skill=집단공격 | while_equipped | high | ∅
  - r4 | 공격시 아군 필드에 동일한 유니트가 있으면 그 수만큼 AP 상승 | on_attack | 아군 필드에 동일한 유닛이 있음 | ∅ | self | modify_stats | ap=+(동일 유닛 수) | this_attack | medium | 동일 유닛 수 산정에 장착 유닛 자신을 포함하는지 원문만으로 불명
