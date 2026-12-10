# REVIEW_078 — 효과 30개 재검수 (X07852 ~ X07943, 종류: 유닛)

이 작업은 **이미 만들어진 효과 표를 원문과 다시 대조해 틀린 곳을 찾는 일**이다. 새로 분류하는 일이 아니다. 이전 맥락은 없다고 생각하고 아래 순서를 **번호대로** 따른다.

## 순서
1. **`data/effects/review/REVIEW_RULES.md`를 끝까지 읽는다.** 판정 기준·오류 유형·출력 형식이 거기 있다. (읽지 않고 시작하면 결과를 쓸 수 없다.)
2. **`data/effects/orders/LITE_RULES.md`를 끝까지 읽는다.** 허용 값(trigger/target/operation/duration)과 확정 규칙이 거기 있다.
3. 이 파일 아래의 ID 블록을 **위에서부터 하나씩** 읽는다. 블록마다 REVIEW_RULES 3장의 순서(원문 조각 나누기 → 조각마다 대응 줄 찾기 → 줄 점검 → 판정)를 **실제로 수행**한다. 코드·키워드 검색으로 자동 판정하지 않는다.
4. ID마다 판정 한 줄을 `data/effects/review/results/REVIEW_078_verdict.csv`에 쓴다 (OK / FIX / ASK).
5. FIX인 ID는 **그 ID의 줄 전체를 고친 버전**으로 `data/effects/review/results/REVIEW_078_fixrows.csv`에 쓴다 (12열 표준 형식, REVIEW_RULES 6장).
6. 제출 전에 REVIEW_RULES 8장의 자체 점검을 한다.
7. `data/effects/PROGRESS.md` 맨 아래에 한 줄 추가하고, 작업 브랜치 `chatgpt-workspace`에만 저장한다(`main`은 읽기 전용). 그다음 **멈추고** 보고한다. 다음 주문서는 사용자가 지시할 때만 시작한다.

- 결과 파일 1: `data/effects/review/results/REVIEW_078_verdict.csv`
- 결과 파일 2: `data/effects/review/results/REVIEW_078_fixrows.csv` (FIX가 하나도 없으면 헤더만 있는 파일)
- 보고 형식(한 줄): `REVIEW_078 완료. ID 30/30, OK a / FIX b / ASK c, 불확실: X0….`
- 이 파일에 있는 ID만 다룬다. 다른 ID·다른 파일의 내용을 가져와 섞지 않는다.

## 줄 표기법
현재 줄은 `r번호 | source_span | trigger | condition | cost | target | operation | value | duration | confidence | note` 순서다. `∅`는 빈칸이다. 원문의 `/`는 카드 위 줄바꿈 자리이므로 문장을 이어서 읽는다.

---

### X07852 | 숲의길드전사 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: ▶ 해당 유닛은 필드 소환시 야수오오라 상태가 4턴간 부여되어 소환됩니다. : 야수오오라: 아군 필드 야수능력 유닛 수 만큼 공체 증가 (자신 포함).
- 특수기술: 일반공격
- 현재 줄(검토 대상):
  - r1 | 해당 유닛은 필드 소환시 야수오오라 상태가 4턴간 부여되어 소환됩니다 | on_summon | ∅ | ∅ | self | apply_status | status=야수오오라 | n_turns:4 | high | ∅

### X07853 | 할로윈퀸 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 매료공격 : 공격시 상대에게 데미지를 주지 못한 경우 상대 AP=0 / 할로윈데이 : 자신 파괴시, 적 필드 행동가능 유닛1은 할로윈걸 카드로 교체. / ★ 섀도우스킬 ○○ : 해당 유닛의 능력을 매혹능력로 변경한다. / - 매혹능력(방어기술) : 자신 파괴시 파괴시킨 유닛으로 자신 핸드 유닛 1을 교체한다.(소울 제외)
- 특수기술: 매료공격/할로윈데이
- 현재 줄(검토 대상):
  - r1 | 공격시 상대에게 데미지를 주지 못한 경우 상대 AP=0 | on_attack | 상대에게 데미지를 주지 못함 | ∅ | opponent | set_stats | ap=0 | n_turns:1 | high | 매료공격.

### X07856 | 그레이브가드 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 환상제어 : AP 1이상으로 공격시, 적유닛이 상태보유 유닛이면 AP/DP=0, HP=1 / 증오능력 : 자신 파괴시 적군 필드 다음 유닛 AP/DP/HP -1 / ▶ 언데드위치 -> 그레이브가드A : AP+1. / ▶ 그레이브가드A -> 언데드위치 : AP/DP/HP+1.
- 특수기술: 환상제어/증오능력
- 현재 줄(검토 대상):
  - r1 | 적유닛이 상태보유 유닛이면 AP/DP=0, HP=1 | on_attack | AP ≥ 1; 적 유닛이 상태 보유 | ∅ | opponent | set_stats | ap=0;dp=0;hp=1 | n_turns:1 | high | 환상제어.
  - r2 | 자신 파괴시 적군 필드 다음 유닛 AP/DP/HP -1 | on_destroy | ∅ | ∅ | next_enemy_field_unit | modify_stats | ap=-1;dp=-1;hp=-1 | n_turns:1 | high | 증오능력.

### X07858 | 낙인죄수 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 환상제어 / AP 1이상으로 공격시, 적유닛이 상태보유 유닛이면 AP/DP=0, HP=1 / 증오능력 / 자신 파괴시 적군 필드 다음 유닛 AP/DP/HP -1
- 특수기술: 환상제어/증오능력
- 현재 줄(검토 대상):
  - r1 | 적유닛이 상태보유 유닛이면 AP/DP=0, HP=1 | on_attack | AP ≥ 1; 적 유닛이 상태 보유 | ∅ | opponent | set_stats | ap=0;dp=0;hp=1 | n_turns:1 | high | 환상제어.
  - r2 | 자신 파괴시 적군 필드 다음 유닛 AP/DP/HP -1 | on_destroy | ∅ | ∅ | next_enemy_field_unit | modify_stats | ap=-1;dp=-1;hp=-1 | n_turns:1 | high | 증오능력.

### X07860 | 블루워리어 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: ★ 환상제어 : AP 1 이상으로 공격시, 적유닛이 상태보유 유닛이면 AP/DP=0, HP=1. 헌신방어 : 자신 파괴시 아군 필드 다음 유닛 공방체 +1.▶ 상성효과 :.블루워리어 → 아이스엑서 : AP/HP+2.아이스엑서 → 블루워리어 : C-1, HP+1
- 특수기술: 환상제어
- 현재 줄(검토 대상):
  - r1 | 적유닛이 상태보유 유닛이면 AP/DP=0, HP=1 | on_attack | AP ≥ 1; 적 유닛이 상태 보유 | ∅ | opponent | set_stats | ap=0;dp=0;hp=1 | n_turns:1 | high | 환상제어.
  - r2 | 자신 파괴시 아군 필드 다음 유닛 공방체 +1 | on_destroy | ∅ | ∅ | next_ally_field_unit | modify_stats | ap=+1;dp=+1;hp=+1 | n_turns:1 | high | 헌신방어.

### X07863 | 베테랑솔져 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 환상제어 / AP 1이상으로 공격시, 적유닛이 상태보유 유닛이면 AP/DP=0, HP=1 / 헌신방어 / 자신 파괴시 아군 필드 다음 유닛 공방체 +1
- 특수기술: 환상제어/헌신방어
- 현재 줄(검토 대상):
  - r1 | 적유닛이 상태보유 유닛이면 AP/DP=0, HP=1 | on_attack | AP ≥ 1; 적 유닛이 상태 보유 | ∅ | opponent | set_stats | ap=0;dp=0;hp=1 | n_turns:1 | high | 환상제어.
  - r2 | 자신 파괴시 아군 필드 다음 유닛 공방체 +1 | on_destroy | ∅ | ∅ | next_ally_field_unit | modify_stats | ap=+1;dp=+1;hp=+1 | n_turns:1 | high | 헌신방어.

### X07866 | 천상의검사 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 환상제어 / AP 1이상으로 공격시, 적유닛이 상태보유 유닛이면 AP/DP=0, HP=1 / 헌신방어 / 자신 파괴시 아군 필드 다음 유닛 공방체 +1 / ▶ 해당 유닛은 번개의기사와 상성을 가지고 있습니다. / 번개의기사 → 천상의검사A : AP +1. / 천상의검사A → 번개의기사 : AP/HP +1.
- 특수기술: 환상제어/헌신방어
- 현재 줄(검토 대상):
  - r1 | 적유닛이 상태보유 유닛이면 AP/DP=0, HP=1 | on_attack | AP ≥ 1; 적 유닛이 상태 보유 | ∅ | opponent | set_stats | ap=0;dp=0;hp=1 | n_turns:1 | high | 환상제어.
  - r2 | 자신 파괴시 아군 필드 다음 유닛 공방체 +1 | on_destroy | ∅ | ∅ | next_ally_field_unit | modify_stats | ap=+1;dp=+1;hp=+1 | n_turns:1 | high | 헌신방어.

### X07868 | 메탈히어로 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 약탈공격 : AP 1이상으로 공격시, 자신과 상대의 코인 수 차이만큼 추가데미지. / ※ 해당 유닛은 소환시 중급 히어로 상태가 무한턴 부여되어 소환됩니다. / 중급 히어로 상태 : 기존 히어로상태에 추가적으로 자신과 같은 속성의 유소울만을 생성 하는 지형 갯수에 따라 코인변화. 같은 속성 유소울만을 생성하는 지형 갯수에 따라 코인 증가 (무소울 생성 여부는 관계 없음. 독도, 소원의달 포함) / 1~5개 : AC/HC+1 / 6~7개 : C+1 / 8~9개 : AC/HC+2 / 10개 : C+2, 코인확률+5% / 히어로 상태 : 아군 생성 유소울이 히어로 상태유닛과 동일 속성의 유소울만 생성하면, 생성 유소울수에 따라 공체 증가.(1~5:AP+1, 6~10:HP+1, 11~15:AP/HP+1, 16:AP/DP/HP+1, 17:AP+2,DP/HP+1, 18:AP/DP+2,HP+1, 19:AP/DP/HP+2...순으로 증가)
- 특수기술: 약탈공격
- 현재 줄(검토 대상):
  - r1 | 자신과 상대의 코인 수 차이만큼 추가데미지 | on_attack | AP ≥ 1 | ∅ | opponent | add_bonus_damage | abs(자신의 코인 수-상대의 코인 수) | this_attack | high | X00410 사용자 확정 규칙 적용.
  - r2 | 해당 유닛은 소환시 중급 히어로 상태가 무한턴 부여되어 소환됩니다 | on_summon | ∅ | ∅ | self | apply_status | status=중급히어로 | persistent | high | ∅

### X07869 | 몽키수험생 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 매료공격 / 공격시 상대에게 데미지를 주지 못한 경우 상대 AP=0 / 상성카드: 몽키대학생, 수험생의휴지 / 몽키대학생→ 몽키수험생: HP+1,AC+1,코인확률+10% / 몽키수험생→ 몽키대학생: HP+1,AC+1,코인확률+10% / 수험생의휴지→ 몽키수험생: HP+1, HC-1, 코인확률+20%
- 특수기술: 매료공격
- 현재 줄(검토 대상):
  - r1 | 공격시 상대에게 데미지를 주지 못한 경우 상대 AP=0 | on_attack | 상대에게 데미지를 주지 못함 | ∅ | opponent | set_stats | ap=0 | n_turns:1 | high | 매료공격.

### X07871 | 어스히어로 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 분기공격 : AP1이상으로 공격시, 상대 유닛이 DP1이상이면, AP+2/HP+1. / ※ 해당 유닛은 소환시 중급 히어로 상태가 무한턴 부여되어 소환됩니다. / 중급 히어로 상태 : 기존 히어로상태에 추가적으로 자신과 같은 속성의 유소울만을 생성 하는 지형 갯수에 따라 코인변화. 같은 속성 유소울만을 생성하는 지형 갯수에 따라 코인 증가 (무소울 생성 여부는 관계 없음. 독도, 소원의달 포함) / 1~5개 : AC/HC+1 / 6~7개 : C+1 / 8~9개 : AC/HC+2 / 10개 : C+2, 코인확률+5% / 히어로 상태 : 아군 생성 유소울이 히어로 상태유닛과 동일 속성의 유소울만 생성하면, 생성 유소울수에 따라 공체 증가.(1~5:AP+1, 6~10:HP+1, 11~15:AP/HP+1, 16:AP/DP/HP+1, 17:AP+2,DP/HP+1, 18:AP/DP+2,HP+1, 19:AP/DP/HP+2...순으로 증가)
- 특수기술: 분기공격
- 현재 줄(검토 대상):
  - r1 | 상대 유닛이 DP1이상이면, AP+2/HP+1 | on_attack | AP ≥ 1; 상대 DP ≥ 1 | ∅ | self | modify_stats | ap=+2;hp=+1 | this_attack | high | 분기공격.
  - r2 | 해당 유닛은 소환시 중급 히어로 상태가 무한턴 부여되어 소환됩니다 | on_summon | ∅ | ∅ | self | apply_status | status=중급히어로 | persistent | high | ∅

### X07879 | 심연의안내자 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 마일리지상점이동 / 어둠의부름 / 적군 1 파괴시, 아군 소각장 카드 4장 소각 후 아군 다음 위치 에 마왕의홀을 착용한 암흑광신도 또는 다크템플러 카드 1을 소환.
- 특수기술: 어둠의부름
- 현재 줄(검토 대상):
  - r1 | 적군 1 파괴시, 아군 소각장 카드 4장 소각 | on_kill | 적 유닛 파괴 | ∅ | ally_discard_pile | discard_card | count=4 | instant | high | 어둠의부름. 아군 소각장 카드 4장.

### X07880 | 비슐로소서러 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 마일리지상점이동 / 블러드스윕 / 자신 파괴시, 자신을 파괴시킨 적군1 파괴. 아군 백필드 지형 1 파괴.
- 특수기술: 블러드스윕
- 현재 줄(검토 대상):
  - r1 | 자신을 파괴시킨 적군1 파괴 | on_destroy | 자신을 파괴한 적 유닛 존재 | ∅ | opponent | destroy | ∅ | instant | high | 블러드스윕.
  - r2 | 아군 백필드 지형 1 파괴 | on_destroy | ∅ | ∅ | ally_backfield_terrain | destroy | ∅ | instant | high | 블러드스윕.

### X07886 | 심연의안내자 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 마일리지상점이동 / 기술무력화 / AP1 이상 공격시, 상대 유닛이 특수능력을 보유하고 있다면 일반공격으로 변경 후 AP/DP=0
- 특수기술: 기술무력화
- 현재 줄(검토 대상):
  - r1 | 상대 유닛이 특수능력을 보유하고 있다면 일반공격으로 변경 | on_attack | AP ≥ 1; 상대 유닛이 특수능력 보유 | ∅ | opponent | replace_skill | skill=일반공격 | n_turns:1 | high | 기술무력화.
  - r2 | AP/DP=0 | on_attack | AP ≥ 1; 상대 유닛이 특수능력 보유 | ∅ | opponent | set_stats | ap=0;dp=0 | n_turns:1 | high | 기술무력화.

### X07892 | 두랄의기사 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 마일리지상점이동 / 행운훔치기 / AP 1 이상으로 공격시 적전체 코인확률 -20%, 아군전체 코인확률+20%.
- 특수기술: 행운훔치기
- 현재 줄(검토 대상):
  - r1 | 적전체 코인확률 -20% | on_attack | AP ≥ 1 | ∅ | all_enemies | modify_coin | coin_rate=-20% | n_turns:1 | high | 행운훔치기. 적 전체 및 아군 전체 코인확률 변화를 별도 행으로 분리.
  - r2 | 아군전체 코인확률+20% | on_attack | AP ≥ 1 | ∅ | all_allies | modify_coin | coin_rate=+20% | n_turns:1 | high | 행운훔치기.

### X07903 | 생존왕 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 마일리지상점이동 / 방어이용 / AP1 이상으로 공격시 상대의 DP를 자신의 AP에 더해 HP를 직접 공격한다.
- 특수기술: 방어이용
- 현재 줄(검토 대상):
  - r1 | 상대의 DP를 자신의 AP에 더해 HP를 직접 공격한다 | on_attack | AP ≥ 1 | ∅ | self | set_attack_power | attack_power=AP+상대 DP | this_attack | high | 방어이용.
  - r2 | HP를 직접 공격한다 | on_attack | AP ≥ 1 | ∅ | opponent | ignore_dp | ∅ | this_attack | high | 상대 DP 무시 직접 공격.

### X07904 | 칭고르의공녀 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 마일리지상점이동 / 기술간파 / AP1 이상으로 공격시 적군 기술 보유 유닛이면 AP,DP = 0이 된다.
- 특수기술: 기술간파
- 현재 줄(검토 대상):
  - r1 | 적군 기술 보유 유닛이면 AP,DP = 0이 된다 | on_attack | AP ≥ 1; 적군 기술 보유 유닛 | ∅ | opponent | set_stats | ap=0;dp=0 | n_turns:1 | high | 기술간파.

### X07906 | 두랄의기사 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 마일리지상점이동 / 순화능력 / AP1 이상으로 공격시 상대 AP가 5 이상이면 공격 후 상대 AP/DP=0.
- 특수기술: 순화능력
- 현재 줄(검토 대상):
  - r1 | 상대 AP가 5 이상이면 공격 후 상대 AP/DP=0 | on_attack | AP ≥ 1; 상대 AP ≥ 5 | ∅ | opponent | set_stats | ap=0;dp=0 | n_turns:1 | high | 순화능력.

### X07914 | 영혼의압제자 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 증오능력 / 자신 파괴시 적군 필드 다음 유닛 AP/DP/HP -1 / 해당 유닛은 필드 소환시 하급중독 상태가 4턴간 부여됩니다. / 하급중독 상태: AP/DP/HP-1
- 특수기술: 증오능력
- 현재 줄(검토 대상):
  - r1 | 자신 파괴시 적군 필드 다음 유닛 AP/DP/HP -1 | on_destroy | ∅ | ∅ | next_enemy_field_unit | modify_stats | ap=-1;dp=-1;hp=-1 | n_turns:1 | high | 증오능력.
  - r2 | 해당 유닛은 필드 소환시 하급중독 상태가 4턴간 부여됩니다 | on_summon | ∅ | ∅ | self | apply_status | status=하급중독 | n_turns:4 | high | ∅
  - r3 | 하급중독 상태: AP/DP/HP-1 | passive | 상태=하급중독 | ∅ | self | modify_stats | ap=-1;dp=-1;hp=-1 | n_turns:4 | high | 하급중독 상태의 능력치 감소.

### X07917 | 암살자 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 약탈공격 : AP 1이상으로 공격시, 자신과 상대의 코인 수 차이만큼 추가데미지. / ☆ 섀도우오라 : 아군 핸드 카드 1을 파괴하고, 섀도우오라 보유 유닛과 같은 속성의 특정 유닛을 다음 위치에 소환한다(2속성소울 소모). / * 암살자S(고블린) : 고블린라이더.
- 특수기술: 약탈공격
- 현재 줄(검토 대상):
  - r1 | 자신과 상대의 코인 수 차이만큼 추가데미지 | on_attack | AP ≥ 1 | ∅ | opponent | add_bonus_damage | abs(자신의 코인 수-상대의 코인 수) | this_attack | high | X00410 사용자 확정 규칙 적용.
  - r2 | 아군 핸드 카드 1을 파괴하고 | activated | ∅ | 2속성소울 | ally_hand_card_one | discard_card | count=1;from=hand | instant | high | 섀도우오라.

### X07918 | 스피릿서머너 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 솔생성 / AP1 이상으로 공격시 자신의 속성 소울 1개를 다음턴에 추가한다. / 해당 유닛은 필드 소환시 하급중독 상태가 4턴간 부여됩니다. / 하급중독 상태: AP/DP/HP-1
- 특수기술: 솔생성
- 현재 줄(검토 대상):
  - r1 | 자신의 속성 소울 1개를 다음턴에 추가한다 | on_attack | AP ≥ 1 | ∅ | own_player | generate_soul | next_turn_soul=자신속성;count=+1 | instant | high | 솔생성.
  - r2 | 해당 유닛은 필드 소환시 하급중독 상태가 4턴간 부여됩니다 | on_summon | ∅ | ∅ | self | apply_status | status=하급중독 | n_turns:4 | high | ∅
  - r3 | 하급중독 상태: AP/DP/HP-1 | passive | 상태=하급중독 | ∅ | self | modify_stats | ap=-1;dp=-1;hp=-1 | n_turns:4 | high | 하급중독 상태의 능력치 감소.

### X07919 | 스피릿서머너 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 기술봉쇄 : AP1 이상으로 공격시 상대의 특수기술이 일반기술로 바뀐다. / ☆ 섀도우오라 : 아군 핸드 카드 1을 파괴하고, 섀도우오라 보유 유닛과 같은 속성의 특정 유닛을 다음 위치에 소환한다(2속성소울 소모). / * 스피릿서머너S(머메이드) : 머메이드댄서.
- 특수기술: 기술봉쇄
- 현재 줄(검토 대상):
  - r1 | 상대의 특수기술이 일반기술로 바뀐다 | on_attack | AP ≥ 1 | ∅ | opponent | replace_skill | skill=일반기술 | n_turns:1 | high | 기술봉쇄.
  - r2 | 아군 핸드 카드 1을 파괴하고 | activated | ∅ | 2속성소울 | ally_hand_card_one | discard_card | count=1;from=hand | instant | high | 섀도우오라.

### X07920 | 정글버서커 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 용맹공격 / 자신보다 높거나 같은 레벨을 공격시 자신의 AP+1. / 해당 유닛은 필드 소환시 하급중독 상태가 4턴간 부여됩니다. / 하급중독 상태: AP/DP/HP-1
- 특수기술: 용맹공격
- 현재 줄(검토 대상):
  - r1 | 자신보다 높거나 같은 레벨을 공격시 자신의 AP+1 | on_attack | 상대 레벨 ≥ 자신 레벨 | ∅ | opponent | add_bonus_damage | 1 | this_attack | high | 용맹공격 확정 규칙: AP 자체 증가가 아니라 추가 데미지 +1.
  - r2 | 해당 유닛은 필드 소환시 하급중독 상태가 4턴간 부여됩니다 | on_summon | ∅ | ∅ | self | apply_status | status=하급중독 | n_turns:4 | high | ∅
  - r3 | 하급중독 상태: AP/DP/HP-1 | passive | 상태=하급중독 | ∅ | self | modify_stats | ap=-1;dp=-1;hp=-1 | n_turns:4 | high | 하급중독 상태의 능력치 감소.

### X07922 | 게이트키퍼 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 주문제압 / AP1이상으로 공격시 상대가 마법이면 공격 후 상대 AP,DP=0,HP=1. / 해당 유닛은 필드 소환시 하급중독 상태가 4턴간 부여됩니다. / 하급중독 상태: AP/DP/HP-1
- 특수기술: 주문제압
- 현재 줄(검토 대상):
  - r1 | 상대가 마법이면 공격 후 상대 AP,DP=0,HP=1 | on_attack | AP ≥ 1; 상대 카드=마법 | ∅ | opponent | set_stats | ap=0;dp=0;hp=1 | n_turns:1 | high | 주문제압.
  - r2 | 해당 유닛은 필드 소환시 하급중독 상태가 4턴간 부여됩니다 | on_summon | ∅ | ∅ | self | apply_status | status=하급중독 | n_turns:4 | high | ∅
  - r3 | 하급중독 상태: AP/DP/HP-1 | passive | 상태=하급중독 | ∅ | self | modify_stats | ap=-1;dp=-1;hp=-1 | n_turns:4 | high | ∅

### X07924 | 몬스터테이머 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 코인양도 / 자신 파괴시 아군 필드 다음 유닛 코인 1증가. / 해당 유닛은 필드 소환시 하급중독 상태가 4턴간 부여됩니다. / 하급중독 상태: AP/DP/HP-1
- 특수기술: 코인양도
- 현재 줄(검토 대상):
  - r1 | 자신 파괴시 아군 필드 다음 유닛 코인 1증가 | on_destroy | ∅ | ∅ | next_ally_field_unit | modify_coin | coin=+1 | n_turns:1 | high | 코인양도.
  - r2 | 해당 유닛은 필드 소환시 하급중독 상태가 4턴간 부여됩니다 | on_summon | ∅ | ∅ | self | apply_status | status=하급중독 | n_turns:4 | high | ∅
  - r3 | 하급중독 상태: AP/DP/HP-1 | passive | 상태=하급중독 | ∅ | self | modify_stats | ap=-1;dp=-1;hp=-1 | n_turns:4 | high | ∅

### X07925 | 몬스터테이머 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 기술간파 : AP1 이상으로 공격시 적군 기술 보유 유닛이면 AP,DP = 0이 된다. / ☆ 섀도우오라 : 아군 핸드 카드 1을 파괴하고, 섀도우오라 보유 유닛과 같은 속성의 특정 유닛을 다음 위치에 소환한다(2속성소울 소모). / * 몬스터테이머S(오크) : 오크예언자.
- 특수기술: 기술간파
- 현재 줄(검토 대상):
  - r1 | 적군 기술 보유 유닛이면 AP,DP = 0이 된다 | on_attack | AP ≥ 1; 적군 기술 보유 유닛 | ∅ | opponent | set_stats | ap=0;dp=0 | n_turns:1 | high | 기술간파.
  - r2 | 아군 핸드 카드 1을 파괴하고 | activated | ∅ | 2속성소울 | ally_hand_card_one | discard_card | count=1;from=hand | instant | high | 섀도우오라.

### X07926 | 성배연구가 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 헌신방어 / 자신 파괴시 아군 필드 다음 유닛 공방체 +1 / 해당 유닛은 필드 소환시 하급중독 상태가 4턴간 부여됩니다. / 하급중독 상태: AP/DP/HP-1
- 특수기술: 헌신방어
- 현재 줄(검토 대상):
  - r1 | 자신 파괴시 아군 필드 다음 유닛 공방체 +1 | on_destroy | ∅ | ∅ | next_ally_field_unit | modify_stats | ap=+1;dp=+1;hp=+1 | n_turns:1 | high | 헌신방어.
  - r2 | 해당 유닛은 필드 소환시 하급중독 상태가 4턴간 부여됩니다 | on_summon | ∅ | ∅ | self | apply_status | status=하급중독 | n_turns:4 | high | ∅
  - r3 | 하급중독 상태: AP/DP/HP-1 | passive | 상태=하급중독 | ∅ | self | modify_stats | ap=-1;dp=-1;hp=-1 | n_turns:4 | high | ∅

### X07927 | 성배연구가 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 디펜브레스 : AP1 이상으로 공격시 아군 핸드 유닛 1에 DP+1 을 한다. / ☆ 섀도우오라 : 아군 핸드 카드 1을 파괴하고, 섀도우오라 보유 유닛과 같은 속성의 특정 유닛을 다음 위치에 소환한다(2속성소울 소모). / * 성배연구가S(엔젤) : 소녀천사.
- 특수기술: 디펜브레스
- 현재 줄(검토 대상):
  - r1 | 아군 핸드 유닛 1에 DP+1 을 한다 | on_attack | AP ≥ 1 | ∅ | ally_hand_unit_one | modify_stats | dp=+1 | hand_then_1turn | high | 디펜브레스.; 기간정리1210:핸드유닛스탯(필드 올리기 전까지 유지, 올린 뒤 1턴 후 원복)
  - r2 | 아군 핸드 카드 1을 파괴하고 | activated | ∅ | 2속성소울 | ally_hand_card_one | discard_card | count=1;from=hand | instant | high | 섀도우오라.

### X07931 | 마리포사 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 기술간파 / AP1 이상으로 공격시 적군 기술 보유 유닛이면 AP,DP = 0이 된다. / ※ 그로잉 상태가 무한턴 부여되어 소환됩니다. / 그로잉 상태: 소울 코스트시, 1레벨이 영구히 증가하고 턴1의 자리가 홀수면 AP, 짝수면 HP가 1 영구히 상승. (10레벨 이상 발동시엔 효과 없음)
- 특수기술: 기술간파
- 현재 줄(검토 대상):
  - r1 | 적군 기술 보유 유닛이면 AP,DP = 0이 된다 | on_attack | AP ≥ 1; 적군 기술 보유 유닛 | ∅ | opponent | set_stats | ap=0;dp=0 | n_turns:1 | high | 기술간파.
  - r2 | ※ 그로잉 상태가 무한턴 부여되어 소환됩니다 | on_summon | ∅ | ∅ | self | apply_status | status=그로잉 | persistent | high | ∅
  - r3 | 소울 코스트시, 1레벨이 영구히 증가 | on_soul_cost | 현재 레벨 < 10 | ∅ | self | modify_level | level=+1 | permanent | high | 그로잉 상태. 10레벨 이상이면 발동하지 않음.

### X07932 | 멜스나리온 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 약탈공격 / AP 1이상으로 공격시, 자신과 상대의 코인 수 차이만큼 추가데미지. / ※ 그로잉 상태가 무한턴 부여되어 소환됩니다. / 그로잉 상태: 소울 코스트시, 1레벨이 영구히 증가하고 턴1의 자리가 홀수면 AP, 짝수면 HP가 1 영구히 상승. (10레벨 이상 발동시엔 효과 없음)
- 특수기술: 약탈공격
- 현재 줄(검토 대상):
  - r1 | 자신과 상대의 코인 수 차이만큼 추가데미지 | on_attack | AP ≥ 1 | ∅ | opponent | add_bonus_damage | abs(자신의 코인 수-상대의 코인 수) | this_attack | high | X00410 사용자 확정 절댓값 규칙 적용.
  - r2 | ※ 그로잉 상태가 무한턴 부여되어 소환됩니다 | on_summon | ∅ | ∅ | self | apply_status | status=그로잉 | persistent | high | ∅
  - r3 | 소울 코스트시, 1레벨이 영구히 증가 | on_soul_cost | 현재 레벨 < 10 | ∅ | self | modify_level | level=+1 | permanent | high | 그로잉 상태. 10레벨 이상이면 발동하지 않음.

### X07943 | 페이크케이지 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 게임내 NPC 퀘스트 용병단 입단과 잔당소탕을 통하여 총 2장 획득하실 수 있습니다. / 해당 이벤트는 5레벨 이상시 패러키트에서 받을 수 있는 용병단에 입단하려면? 으로 시작되는 연속 퀘스트의 마지막 보상입니다.
- 특수기술: 일반공격
- 현재 줄(검토 대상):
  - r1 | 게임내 NPC 퀘스트 용병단 입단과 잔당소탕을 통하여 총 2장 획득하실 수 있습니다 | other | 획득 경로 안내 | ∅ | other | none | ∅ | instant | high | 전투 효과가 아닌 NPC 퀘스트 보상 안내. 후속 이벤트 설명은 카드 획득 메타정보.
