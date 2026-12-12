# REVIEW_071 — 효과 52개 재검수 (X04788 ~ X04856, 종류: 마법)

이 작업은 **이미 만들어진 효과 표를 원문과 다시 대조해 틀린 곳을 찾는 일**이다. 새로 분류하는 일이 아니다. 이전 맥락은 없다고 생각하고 아래 순서를 **번호대로** 따른다.

## 순서
1. **`data/effects/review/REVIEW_RULES.md`를 끝까지 읽는다.** 판정 기준·오류 유형·출력 형식이 거기 있다. (읽지 않고 시작하면 결과를 쓸 수 없다.)
2. **`data/effects/orders/LITE_RULES.md`를 끝까지 읽는다.** 허용 값(trigger/target/operation/duration)과 확정 규칙이 거기 있다.
3. 이 파일 아래의 ID 블록을 **위에서부터 하나씩** 읽는다. 블록마다 REVIEW_RULES 3장의 순서(원문 조각 나누기 → 조각마다 대응 줄 찾기 → 줄 점검 → 판정)를 **실제로 수행**한다. 코드·키워드 검색으로 자동 판정하지 않는다.
4. ID마다 판정 한 줄을 `data/effects/review/results/REVIEW_071_verdict.csv`에 쓴다 (OK / FIX / ASK).
5. FIX인 ID는 **그 ID의 줄 전체를 고친 버전**으로 `data/effects/review/results/REVIEW_071_fixrows.csv`에 쓴다 (12열 표준 형식, REVIEW_RULES 6장).
6. 제출 전에 REVIEW_RULES 8장의 자체 점검을 한다.
7. `data/effects/PROGRESS.md` 맨 아래에 한 줄 추가하고, 작업 브랜치 `chatgpt-workspace`에만 저장한다(`main`은 읽기 전용). 그다음 **멈추고** 보고한다. 다음 주문서는 사용자가 지시할 때만 시작한다.

- 결과 파일 1: `data/effects/review/results/REVIEW_071_verdict.csv`
- 결과 파일 2: `data/effects/review/results/REVIEW_071_fixrows.csv` (FIX가 하나도 없으면 헤더만 있는 파일)
- 보고 형식(한 줄): `REVIEW_071 완료. ID 52/52, OK a / FIX b / ASK c, 불확실: X0….`
- 이 파일에 있는 ID만 다룬다. 다른 ID·다른 파일의 내용을 가져와 섞지 않는다.

## 줄 표기법
현재 줄은 `r번호 | source_span | trigger | condition | cost | target | operation | value | duration | confidence | note` 순서다. `∅`는 빈칸이다. 원문의 `/`는 카드 위 줄바꿈 자리이므로 문장을 이어서 읽는다.

---

### X04788 | 색다른친구 | 마법 | 카드 1장
- 효과문: 아군 필드 유닛이 모두 숲속성 유 / 닛이면 아군 필드 유닛 1,2에게 / 우정 상태를 2턴간 부여.
- 능력_규칙설명: ★ 우정 상태 : 상태보유 유닛은 아군적군 필드 자신과 다른 능력의 유닛 수만큼 ap, hp 증가.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 닛이면 아군 필드 유닛 1,2에게  | activated | 아군 필드 유닛 전체가 숲속성 | ∅ | ally_field_unit_1 | apply_status | 우정상태; 아군 필드 전원 숲속성 조건 | n_turns:2 | medium | 4-2 대상 1 분리
  - r2 | 아군 필드 유닛이 모두 숲속성 유 | activated | 아군 필드 유닛 전체가 숲속성 | ∅ | ally_field_unit_2 | apply_status | 우정상태; 아군 필드 전원 숲속성 조건 | n_turns:2 | medium | 4-2 대상 2 분리

### X04791 | 장군의명령 | 마법 | 카드 1장
- 효과문: 아군 장비 유닛 1의 AP로 적 필드 / 맨 뒤 유닛 물리데미지 후 해당 / 유닛의 AP는 절반으로 감소(올림) / 후 필드 맨 뒤로 행동가능상태로 / 이동.
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 아군 장비 유닛 1의 AP로 적 필드  | activated | ∅ | ∅ | last_enemy_field_unit | deal_damage | 물리데미지=아군 장비 유닛1 AP | instant | medium | 맨 뒤 대상 고정
  - r2 |  유닛의 AP는 절반으로 감소(올림) | activated | ∅ | ∅ | last_enemy_field_unit | set_attack_power | AP=기존 AP 절반 올림 | n_turns:1 | medium | 피해 후 AP 설정
  - r3 | 필드 맨 뒤로 행동가능상태로  | activated | ∅ | ∅ | last_enemy_field_unit | move_card | 적 필드 맨 뒤; 행동가능 상태 | instant | medium | 이동

### X04792 | 격렬한토론 | 마법 | 카드 1장
- 효과문: 아군 필드 유닛 1과 아군 적군 필 / 드 유닛 전체 각각 유지비를 비교 / 하여 유지비 차이로 AP 증가 혹은 / 감소. 유지비가 적은 유닛은 차이 / 만큼 AP감소, 많은 유닛은 차이만 / 큼 AP증가.
- 능력_규칙설명: ▶ 아군 필드 유닛 1 유지비 1이상 필요. / ▶ 아군 필드 유닛 1이 유지비 없고, 아군필드 유닛2가 유지비가 있을 경우에는 아무 효과도 발동하지 않습니다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 하여 유지비 차이로 AP 증가 혹은  | activated | 아군 필드 유닛1의 유지비가 1 이상 | ∅ | all_allies | modify_stats | 아군 유닛1과 각 아군 유닛 유지비 차이; 적은 쪽 AP 감소, 많은 쪽 AP 증가 | n_turns:1 | medium | 비교 대상·차이 산식 복합
  - r2 | 아군 필드 유닛 1과 아군 적군 필 | activated | 아군 필드 유닛1의 유지비가 1 이상 | ∅ | all_enemies | modify_stats | 아군 유닛1과 각 적군 유닛 유지비 차이; 적은 쪽 AP 감소, 많은 쪽 AP 증가 | n_turns:1 | medium | 비교 대상·차이 산식 복합

### X04793 | 배식 | 마법 | 카드 1장
- 효과문: 아군 백필드 곡창지대 수만큼의 / 아군 필드 솔져소속 유닛은 전투 / 식량 장착 후 백필드 곡창지대 1 / 을 절벽의요새로 교체.
- 능력_규칙설명: ★ 전투식량 : +3/0/+1 +5%.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 |  아군 필드 솔져소속 유닛은 전투 | activated | ∅ | ∅ | all_allies | equip_card | 전투식량; 대상 수=아군 백필드 곡창지대 수 | while_equipped | medium | 장착 효과
  - r2 | 을 절벽의요새로 교체 | activated | ∅ | ∅ | ally_backfield_terrain | transform_card | 절벽의요새 | instant | medium | 교체 대상 지형 1; 선택 기준 불명

### X04794 | 망루건설 | 마법 | 카드 1장
- 효과문: 아군 핸드 유닛 1 파괴 후 해당 / 유닛의 무소울 수만큼의, 파괴된 / 유닛 레벨 이하인 아군 필드 유닛 / 에게 사막의망루 장착.
- 능력_규칙설명: ★ 사막의망루 : =5/0/=6, +10%. / ▶ 파괴된 핸드카드 1이 메드로커스트 (4레벨 2무소울) 이라면, 필드의 4레벨 이하의 유닛 중 최대 2의 유닛에게 사막의망루 카드를 장착하게 됩니다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 아군 핸드 유닛 1 파괴 | activated | ∅ | ∅ | ally_hand_unit_one | destroy | 핸드 유닛 1 파괴 | instant | medium | 파괴를 통한 장착 수 산정
  - r2 |  유닛의 무소울 수만큼의, 파괴된  | activated | ∅ | ∅ | all_allies | equip_card | 사막의망루; 대상=파괴 유닛 레벨 이하; 수=파괴 유닛 무소울 수 | while_equipped | medium | 조건·대상 수 복합

### X04795 | 모래뭉치기 | 마법 | 카드 1장
- 효과문: 적군 필드 유닛 1,2에게 아군 남 / 은 LP의 일의자리 수만큼 물리데 / 미지를 주고 아군 LP 2 감소.
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 적군 필드 유닛 1,2에게 아군 남 | activated | ∅ | ∅ | enemy_field_unit_1 | deal_damage | 물리데미지=아군 남은 LP 일의자리 수 | instant | medium | 4-2 대상 1 분리
  - r2 | 적군 필드 유닛 1,2에게 아군  | activated | ∅ | ∅ | enemy_field_unit_2 | deal_damage | 물리데미지=아군 남은 LP 일의자리 수 | instant | medium | 4-2 대상 2 분리
  - r3 | 아군 LP 2 감소 | activated | ∅ | ∅ | own_player | modify_lp | LP=-2 | instant | high | LP는 Life와 별도 자원

### X04796 | 거인의대결 | 마법 | 카드 1장
- 효과문: 아군 자이언트 유닛 1, 2의 무소 / 울 수로 적군 1, 2 유닛 각각 HP / 데미지.
- 능력_규칙설명: ▶ 아군 자이언트 종족 유닛이 1 이어도 적 유닛1에게 효과는 발동합니다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 울 수로 적군 1, 2 유닛 각각 HP  | activated | ∅ | ∅ | enemy_field_unit_1 | deal_damage | HP 피해=대응 아군 자이언트 유닛의 무소울 수 | instant | medium | 4-2 개별 대상; 아군 자이언트가 1개여도 적1 적용
  - r2 | 울 수로 적군 1, 2 유닛 각각 HP | activated | ∅ | ∅ | enemy_field_unit_2 | deal_damage | HP 피해=대응 아군 자이언트 유닛의 무소울 수 | instant | medium | 4-2 개별 대상

### X04797 | 발키리호출 | 마법 | 카드 1장
- 효과문: 아군 필드 빈공간이 2이하이면, / 발키리 유닛 필드 맨 뒤에 소환. / 아군 필드 빈공간이 3이상이면, / 필드 다음위치에 체인라이트닝, / 필드 맨 뒤에 발키리 유닛 소환.
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 아군 필드 빈공간이 2이하이면,  | activated | 아군 필드 빈공간이 2 이하 | ∅ | ally_empty_slot | summon_rule | 발키리; 빈공간 2 이하이면 맨 뒤 소환 | instant | medium | 조건부 소환
  - r2 | 아군 필드 빈공간이 3이상이면,  | activated | 아군 필드 빈공간이 3 이상 | ∅ | ally_empty_slot | create_card | 체인라이트닝; 다음 위치 | instant | medium | 조건부 소환/생성; 다음 위치
  - r3 | 필드 맨 뒤에 발키리 유닛 소환 | activated | 아군 필드 빈공간이 3 이상 | ∅ | ally_empty_slot | summon_rule | 발키리; 맨 뒤 소환 | instant | medium | 조건부 소환; 맨 뒤

### X04798 | 정화 | 마법 | 카드 1장
- 효과문: 아군 필드 유닛 1에게 정화상태 / 1턴간 부여 후 해당 유닛 무소울 / 수만큼 적 1은 AP/DP/HP, 적 2는 / AP/DP, 적 3은 AP 감소.
- 능력_규칙설명: ★ 정화 상태 : 상태 해제시 상태 보유 유닛 순수한영혼 유닛으로 교체.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 아군 필드 유닛 1에게 정화상태  | activated | ∅ | ∅ | ally_field_unit_1 | apply_status | 정화상태 | n_turns:1 | medium | 상태 부여
  - r2 | 상태 해제시 상태 보유 유닛 순수한영혼 유닛으로 교체 | on_status_end | ∅ | ∅ | self | transform_card | 순수한영혼 | instant | medium | 상태 해제 시 교체
  - r3 |  수만큼 적 1은 AP/DP/HP, 적 2는  | activated | ∅ | ∅ | enemy_field_unit_1 | modify_stats | AP/DP/HP 감소; 감소량=아군 유닛1 무소울 수 | n_turns:1 | medium | 4-2 대상 지정·수치 복합
  - r4 |  수만큼 적 1은 AP/DP/HP, 적 2는 | activated | ∅ | ∅ | enemy_field_unit_2 | modify_stats | AP/DP 감소; 감소량=아군 유닛1 무소울 수 | n_turns:1 | medium | 4-2 대상 지정·수치 복합
  - r5 | 수만큼 적 1은 AP/DP/HP, 적 2는  | activated | ∅ | ∅ | other | modify_stats | AP 감소; 감소량=아군 유닛1 무소울 수 | n_turns:1 | medium | 적 필드 유닛 3 전용 target 값 없음; 4-2 대상 지정은 분리했으며 대상 위치는 other로 보존

### X04799 | 댄스강습소 | 마법 | 카드 1장
- 효과문: 아군 필드 노블 소속 유닛 전체 / 코인 +1. 공격코인 기호를 ×로 / 변경 후 매료공격기술 부여.
- 능력_규칙설명: ★ 매료공격 : 공격시 상대에게 데미지를 주지 못한 경우에 상대 AP=0.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 아군 필드 노블 소속 유닛 전체  | activated | ∅ | ∅ | all_allies | modify_coin | coin=+1 | n_turns:1 | high | 노블 소속 대상 제한
  - r2 | 공격코인 기호를 ×로  | activated | ∅ | ∅ | all_allies | flip_symbol | 공격코인=× | n_turns:1 | high | 기호 변경
  - r3 | 매료공격기술 부여 | activated | ∅ | ∅ | all_allies | grant_skill | 매료공격 | n_turns:1 | high | 기술 부여
  - r4 | 공격시 상대에게 데미지를 주지 못한 경우에 상대 AP=0 | activated | ∅ | ∅ | opponent | set_attack_power | AP=0 | this_attack | medium | 매료공격 기술 규칙

### X04800 | 가면벗기 | 마법 | 카드 1장
- 효과문: 아군 필드 조커 소속 유닛 전체의 / DP=0. 감소한 수치만큼 각각 마주 / 보는 적 필드 유닛 AP/HP 감소.
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 아군 필드 조커 소속 유닛 전체의  | activated | ∅ | ∅ | all_allies | set_stats | DP=0 | n_turns:1 | high | 고정값 설정
  - r2 | 보는 적 필드 유닛 AP/HP 감소 | activated | ∅ | ∅ | all_enemies | modify_stats | AP/HP 감소량=각 대응 아군 조커 유닛의 DP 감소량 | n_turns:1 | medium | 마주 보는 대상 매핑 복합

### X04802 | 스켈톤스크림 | 마법 | 카드 1장
- 효과문: 아군적군 필드 스켈톤 종족 유닛 / 은 공방체 +1. 아군 핸드 스켈톤 / 종족 유닛이 1이상이면 핸드에 재 / 생성.
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 아군적군 필드 스켈톤 종족 유닛 | activated | ∅ | ∅ | all_allies | modify_stats | AP/DP/HP=+1 | n_turns:1 | medium | 아군·적군 공통 효과
  - r2 | 아군적군 필드 스켈톤 종족 유 | activated | ∅ | ∅ | all_enemies | modify_stats | AP/DP/HP=+1 | n_turns:1 | medium | 아군·적군 공통 효과
  - r3 |  종족 유닛이 1이상이면 핸드에 재 | activated | 아군 핸드에 스켈톤 종족 유닛이 1개 이상 | ∅ | ally_hand_all | create_card | 스켈톤 종족 유닛 카드 재생성 | instant | medium | 생성 대상·카드 선택 조건 복합

### X04803 | 슬픈윤회 | 마법 | 카드 1장
- 효과문: 아군 소각장 맨 위의 불속성 장비 / 유닛을 필드 다음 위치에 화염영 / 혼 상태 2턴간 부여하며 소환. / 핸드 1번 슬롯의 카드가 불 속성 / 유닛이면 1레벨 증가한 슬픈윤회 / 로 교체 후 백필드 지형1파괴.
- 능력_규칙설명: ★ 화염영혼 상태 : 상태보유 유닛 상태 해제 시 지옥행인으로 교체. / ▶ 재생성 되지 않으면 지형이 파괴되지 않습니다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 아군 소각장 맨 위의 불속성 장비  | activated | ∅ | ∅ | ally_empty_slot | summon_rule | 소각장 맨 위 불속성 장비 유닛; 다음 위치; 화염영혼 2턴 | instant | medium | 다음 위치 소환 및 상태 부여 복합
  - r2 | 상태보유 유닛 상태 해제 시 지옥행인으로 교체 | on_status_end | ∅ | ∅ | self | transform_card | 지옥행인 | instant | medium | 상태 해제 시 교체
  - r3 | 핸드 1번 슬롯의 카드가 불 속성  | activated | 아군 핸드 1번 슬롯 카드가 불속성 유닛 | ∅ | ally_hand_card_one | transform_card | 슬픈윤회; 레벨 +1; 핸드 1번 슬롯 | instant | medium | 조건부 카드 교체
  - r4 | 백필드 지형1파괴 | activated | ∅ | ∅ | ally_backfield_terrain | destroy | 백필드 지형 1 파괴; 유닛 재생성 성공 시에만 | instant | medium | 재생성 성공 조건

### X04804 | 악마수업 | 마법 | 카드 1장
- 효과문: 아군 핸드 지형수만큼 아군 필드 / 유닛 1의 DP감소 후 아군 핸드 지 / 형 모두 데빌헤드 카드로 교체.
- 능력_규칙설명: ★ 데빌헤드 : ●○, 일반공격, 마법, 4+C2/ ▼0/ 3. / ▶ 아군 필드 유닛 1이상 필요.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 아군 핸드 지형수만큼 아군 필드  | activated | 아군 필드 유닛이 1개 이상 | ∅ | ally_field_unit_1 | modify_stats | DP 감소=아군 핸드 지형 수 | n_turns:1 | medium | 복합 산식
  - r2 | 형 모두 데빌헤드 카드로 교체 | activated | ∅ | ∅ | ally_hand_all | transform_card | 데빌헤드 | instant | medium | 핸드 지형 전체 교체

### X04805 | 데몬트램플 | 마법 | 카드 1장
- 효과문: 아군 핸드 유닛수만큼 아군 필드 / 유닛 전체 DP감소 후 아군 핸드 / 유닛 전체 하급분노 상태 3턴간 / 부여.
- 능력_규칙설명: ★ 하급분노 상태 : 상태보유유닛 AP+4, DP-2.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 아군 핸드 유닛수만큼 아군 필드  | activated | ∅ | ∅ | all_allies | modify_stats | DP 감소=아군 핸드 유닛 수 | n_turns:1 | medium | 복합 산식
  - r2 |  유닛 전체 하급분노 상태 3턴간  | activated | ∅ | ∅ | all_allies | apply_status | 하급분노; AP+4, DP-2 | n_turns:3 | medium | 상태 부여·능력치 효과 복합

### X04806 | 미러크리스탈 | 마법 | 카드 1장
- 효과문: 아군 필드 유닛 1에게 혼란공격 / 기술 부여 후 적 필드 유닛 1,2 / 의 공격 코인을 ×C1로 교체.
- 능력_규칙설명: ★ 혼란공격 : AP1 이상으로 공격시 상대의 AP와 HP가 바뀐다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 아군 필드 유닛 1에게 혼란공격  | activated | ∅ | ∅ | ally_field_unit_1 | grant_skill | 혼란공격 | n_turns:1 | medium | 기술 부여
  - r2 | 의 공격 코인을 ×C1로 교체 | activated | ∅ | ∅ | enemy_field_unit_1 | modify_coin | 공격 코인=×C1 | n_turns:1 | medium | 4-2 대상 1 분리
  - r3 | 의 공격 코인을 ×C1로 교 | activated | ∅ | ∅ | enemy_field_unit_2 | modify_coin | 공격 코인=×C1 | n_turns:1 | medium | 4-2 대상 2 분리
  - r4 | AP1 이상으로 공격시 상대의 AP와 HP가 바뀐다 | on_attack | 공격 AP 1 이상 | ∅ | opponent | swap_stats | AP↔HP | this_attack | medium | 혼란공격 기술 규칙

### X04808 | 이매의능력 | 마법 | 카드 1장
- 효과문: 적군 필드 유닛이 2이상 일 때 맨 / 뒤 유닛 행동불능. 행동불능된 유 / 닛의 유소울 수로 아군 필드 유닛 / 1,2 AP 감소. 아군 필드 유닛 1이 / 상 필요.
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 적군 필드 유닛이 2이상 | activated | 적 필드 유닛이 2개 이상 | ∅ | last_enemy_field_unit | apply_status | 행동불능; 적 필드 유닛 2개 이상 조건 | n_turns:1 | medium | 맨 뒤 대상
  - r2 | 닛의 유소울 수로 아군 필드 유닛  | activated | 아군 필드 유닛이 1개 이상 | ∅ | ally_field_unit_1 | modify_stats | AP 감소=행동불능 적 유닛 유소울 수 | n_turns:1 | medium | 4-2 대상 1 분리
  - r3 | 닛의 유소울 수로 아군 필드 유닛 | activated | 아군 필드 유닛이 1개 이상 | ∅ | ally_field_unit_2 | modify_stats | AP 감소=행동불능 적 유닛 유소울 수 | n_turns:1 | medium | 4-2 대상 2 분리

### X04809 | 네추럴초이스 | 마법 | 카드 1장
- 효과문: 적 필드 유닛 1은 아군 필드 빈공 / 간 1로 행동불능 상태로 이동. 이 / 동한 유닛 HP로 아군 필드 유닛 / 전체 HP감소.
- 능력_규칙설명: ▶ 아군 유닛 1이상 필요. / ▶ 이동한 유닛은 HP 데미지를 받지 않습니다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 적 필드 유닛 1은 아군 필드 빈공 | activated | ∅ | ∅ | enemy_field_unit_1 | move_card | 아군 필드 빈공간 1; 행동불능 | instant | medium | 이동 대상·상태
  - r2 | 동한 유닛 HP로 아군 필드 유닛  | activated | 아군 필드 유닛이 1개 이상 | ∅ | all_allies | modify_stats | HP 감소=이동한 적 유닛 HP | n_turns:1 | medium | 이동 유닛은 HP 데미지 받지 않음

### X04810 | 자연친화 | 마법 | 카드 1장
- 효과문: 아군 핸드 지형이 아닌 카드 1을 / 소각한 후 소각된 카드레벨만큼의 / 아군 필드 드루이드 소속 유닛은 / 소각된 카드 이름수만큼 공체증가
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 아군 핸드 지형이 아닌 카드 1을  | activated | ∅ | ∅ | ally_hand_card_one | discard_card | 지형이 아닌 카드 1 소각 | instant | medium | 핸드 카드 선택
  - r2 |  아군 필드 드루이드 소속 유닛은  | activated | ∅ | ∅ | all_allies | modify_stats | AP/HP 증가=소각 카드 이름 글자 수; 대상 수=소각 카드 레벨 | n_turns:1 | medium | 복합 대상 수·수치 산식

### X04811 | 스콰이어엔트 | 마법 | 카드 1장
- 효과문: 아군 필드 유닛 1은 HP=1. 감소된 / 만큼의 아군 필드 유닛에게 하급 / 강화상태 3턴간 부여.
- 능력_규칙설명: ★ 하급강화 상태 : 상태부여 유닛 AP+2.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 아군 필드 유닛 1은 HP=1 | activated | ∅ | ∅ | ally_field_unit_1 | set_stats | HP=1 | n_turns:1 | high | 수치 설정
  - r2 |  만큼의 아군 필드 유닛에게 하급 | activated | ∅ | ∅ | all_allies | apply_status | 하급강화; AP+2; 대상 수=감소한 HP 수치 | n_turns:3 | medium | 대상 수 복합

### X04813 | 장비해체 | 마법 | 카드 1장
- 효과문: 적 필드 유닛 중 아이템 착용 유 / 닛의 아이템을 전부 파괴한 뒤 파 / 괴된 아이템의 레벨 합만큼 아군 / 다음턴 금속소울 생성.
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 적 필드 유닛 중 아이템 착용 유 | activated | ∅ | ∅ | equipped_unit | destroy | 적 필드 아이템 착용 유닛의 장착 아이템 전체 | instant | medium | 대상 조건 복합
  - r2 | 괴된 아이템의 레벨 합만큼 아군  | activated | ∅ | ∅ | own_player | generate_soul | 다음 턴 금속소울=파괴 아이템 레벨 합 | instant | medium | 다음 턴 생성량 복합

### X04814 | 지원병도착 | 마법 | 카드 1장
- 효과문: 아군 핸드 금속 유닛 카드 수만큼 / 의 아군 필드 유닛은 해당수만큼 / HP 증가. 핸드 금속아이템 수만큼 / 필드 유닛 1부터 강철화 부여.
- 능력_규칙설명: ★ 강철화 : AP2 이상으로 공격시 자신의 AP-2, DP/HP+1.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 아군 핸드 금속 유닛 카드 수만큼 | activated | ∅ | ∅ | all_allies | modify_stats | HP 증가=아군 핸드 금속 유닛 카드 수 | n_turns:1 | medium | 대상 및 수치 복합
  - r2 |  필드 유닛 1부터 강철화 부여 | activated | ∅ | ∅ | ally_field_unit_1 | apply_status | 강철화; 대상 수=아군 핸드 금속 아이템 수 | n_turns:1 | medium | 상태 지속 표기 없음
  - r3 | AP2 이상으로 공격시 자신의 AP-2, DP/HP+1 | on_attack | AP 2 이상 | ∅ | self | modify_stats | AP-2, DP+1, HP+1 | this_attack | medium | 강철화 기술 규칙

### X04815 | 스탈락 | 마법 | 카드 1장
- 효과문: 아군 백필드 거대암석지대의 숫자 / 만큼의 적 필드 유닛에게 아군 핸 / 드 카드 수만큼 물리데미지 후 백 / 필드 거대암석지대 1을 바위지대 / 로 교체.
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 만큼의 적 필드 유닛에게 아군 핸 | activated | ∅ | ∅ | all_enemies | deal_damage | 대상 수=거대암석지대 이름 글자 수; 물리데미지=아군 핸드 카드 수 | instant | medium | 대상 수·피해량 복합
  - r2 | 필드 거대암석지대 1을 바위지대 | activated | ∅ | ∅ | ally_backfield_terrain | transform_card | 바위지대 | instant | medium | 지형 교체

### X04816 | 골렘깨우기 | 마법 | 카드 1장
- 효과문: 아군 핸드 대지속성 지형 카드를 / 남은 무소울에 따라 특정 유닛으 / 로 교체.
- 능력_규칙설명: ▶ 조건에 따라 유닛 교체. / * 남은무소울 1 - 골렘 : ●, 투척공격, 마법, 2+2C1/ 2-2C1/ 1. / * 남은무소울 2~3 - 스톤골렘 : ●●●○, 석화공격, 야수, 1+C5/ 4/ 1. / * 남은무소울 4이상 - 락마우스 : ●●○○○, 일반공격, 야수, 5+2C1/ 3-C1/ 5-C1.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 아군 핸드 대지속성 지형 카드를  | activated | ∅ | ∅ | ally_hand_card_one | transform_card | 남은 무소울 1=골렘; 2~3=스톤골렘; 4 이상=락마우스 | instant | medium | 복합 조건부 변환; 유닛 카드 상세는 note

### X04817 | 문명의흔적 | 마법 | 카드 1장
- 효과문: 적 백필드 빈공간 1에 사막의유적 / 카드 생성 후 생성된 백필드 슬롯 / 번호와 사막의유적 카드의 이름수 / 차이만큼 적 필드 유닛 전체 DP가 / 감소한다.
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 적 백필드 빈공간 1에 사막의유적  | activated | ∅ | ∅ | enemy_backfield_terrain | create_card | 사막의유적 | instant | medium | 적 백필드 빈 공간
  - r2 |  차이만큼 적 필드 유닛 전체 DP가  | activated | ∅ | ∅ | all_enemies | modify_stats | DP 감소=¦생성 슬롯 번호-사막의유적 이름 글자 수¦ | n_turns:1 | medium | 절댓값 적용 해석은 미확정; 복합 산식

### X04818 | 스마이트 | 마법 | 카드 1장
- 효과문: 아군 빛속성 필드 유닛의 무소울 / 을 모두 제거(최소 1레벨) 후 제 / 거된 수치의 합으로 적 필드 맨 / 뒤 유닛 HP감소.
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 아군 빛속성 필드 유닛의 무소울 | activated | ∅ | ∅ | all_allies | remove_soul | 무소울 전부 제거; 대상=빛속성 필드 유닛; 최소 1레벨 | instant | medium | 무소울 제거
  - r2 | 거된 수치의 합으로 적 필드 맨  | activated | ∅ | ∅ | last_enemy_field_unit | modify_stats | HP 감소=제거된 무소울 수 합 | n_turns:1 | medium | HP 감소 산식

### X04819 | 천사강림 | 마법 | 카드 1장
- 효과문: 아군 남은 빛소울 이하 레벨의 핸 / 드 엔젤 종족 유닛카드 1을 필드 / 다음 위치에 복사 생성.
- 능력_규칙설명: ▶ 원본 유닛 상태로 복사.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 드 엔젤 종족 유닛카드 1을 필드  | activated | ∅ | ∅ | ally_empty_slot | create_card | 핸드 엔젤 유닛 복사; 레벨≤남은 빛소울; 다음 위치 | instant | medium | 원본 유닛 상태 복사

### X04820 | 홀리라이트 | 마법 | 카드 1장
- 효과문: 아군 필드 유닛 1 행동불능 후 행 / 동불능된 유닛의 레벨 이하인 적 / 유닛에게 아군 남은 빛소울만큼 / 각각 공방체 단계별 데미지.
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 아군 필드 유닛 1 행동불능 | activated | ∅ | ∅ | ally_field_unit_1 | apply_status | 행동불능 | n_turns:1 | medium | 행동불능 후 피해
  - r2 | 동불능된 유닛의 레벨 이하인 적  | activated | ∅ | ∅ | all_enemies | deal_damage | 공방체 단계별 피해; 대상=행동불능 유닛 레벨 이하; 피해량/횟수=아군 남은 빛소울 | instant | medium | 대상·수치 복합

### X04822 | 사령술의결과 | 마법 | 카드 1장
- 효과문: 아군 소각장 맨위 암흑속성 유닛 / 1의 AP로 적 필드유닛 1부터 HP / 단계별 데미지 후 해당 유닛을 적 / 필드 맨 뒤에 행동가능으로 소환.
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 |  1의 AP로 적 필드유닛 1부터 HP  | activated | ∅ | ∅ | enemy_field_unit_1 | deal_damage | HP 단계별 피해=소각장 맨 위 암흑 유닛 AP | instant | medium | 순차 대상 처리
  - r2 |  필드 맨 뒤에 행동가능으로 소환 | activated | ∅ | ∅ | last_enemy_field_unit | summon_rule | 피해받은 유닛; 적 필드 맨 뒤; 행동가능 | instant | medium | 파괴/소환 처리 세부 복합

### X04825 | 용암속의동맹 | 마법 | 카드 1장
- 효과문: 적 필드 유닛 중 AP와 HP의 차이 / 가 1보다 높고, 가장 큰 차이가 / 나는 유닛 1은 아군 필드 맨 뒤에 / 행동불능으로 이동 후 해당 유닛 / 레벨만큼 아군 다음턴 무소울 감 / 소.
- 능력_규칙설명: ▶ AP와 HP의 차이가 2이상인 유닛에만 적용됩니다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 |  나는 유닛 1은 아군 필드 맨 뒤에  | activated | 적 필드 유닛의 AP와 HP 차이가 1보다 큼 | ∅ | enemy_field_unit_1 | move_card | ¦AP-HP¦ 최대 및 1 초과인 적 유닛; 아군 필드 맨 뒤; 행동불능 | instant | medium | 절댓값·최대값 대상 선택 복합
  - r2 |  레벨만큼 아군 다음턴 무소울 감 | activated | ∅ | ∅ | own_player | remove_soul | 다음 턴 무소울 감소=이동한 적 유닛 레벨 | instant | medium | 자원 감소 시점·표현 복합

### X04826 | 피닉스의보호 | 마법 | 카드 1장
- 효과문: 아군 필드에 화염공격기술 보유 / 유닛이 있으면, 적 필드 마법 1 / 의 이름 수와 같은 이름 수를 지 / 닌, 지정된 피닉스종족 유닛 1을 / 아군 필드 다음 위치에 소환한다.
- 능력_규칙설명: ▶ 조건에 따라 유닛 소환. / * 이름수 1~2 - 효과없음. / * 이름수 3 - 피닉스 : ●●○○○, 재생능력, 야수, 5+C3/ 0/ 7. / * 이름수 4 - 헬피닉스 : ●●●●○, 재생능력, 야수, 3+C5/ 2-C2/ 3+C5. / * 이름수 5 - 피닉스로드 : ●●○○○○, 재생능력, 야수, 5+C3/ 0/ 9. / * 이름수 6 - 비슐로피닉스 : ●●○○○, 화염공격, 야수, 4+2C2/ 1/ 6.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 아군 필드에 화염공격기술 보유  | activated | 아군 필드에 화염공격기술 보유 유닛 존재 | ∅ | ally_empty_slot | summon_rule | 적 필드 마법 이름수와 같은 이름수의 지정 피닉스 종족 유닛; 다음 위치 | instant | medium | 이름수별 유닛 변환·조건부 소환

### X04827 | 타이탄의분노 | 마법 | 카드 1장
- 효과문: 적 필드 유닛 중 최저 HP 유닛의 / HP=1. 해당 유닛의 감소 수치가 / 최고 HP 유닛의 HP가 된다. / 아 / 군 필드 타이탄,프로테우스,유캔 / 골 존재시 최저 HP=1 감소수치 / 가 나머지 적 전체 HP 되고 해당 / 마법 핸드 1번슬롯 카드와 교체.
- 능력_규칙설명: ▶ 1번 유닛의 감소수치가 0이면 2번 유닛의 HP는 0이 되어 파괴됩니다. / ▶ 적 필드에 유닛 2이상 없을경우 발동되지 않고, 부가효과도 적용 되지 않습니다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 적 필드 유닛 중 최저 HP 유닛의  | activated | 적 필드 유닛이 2개 이상 | ∅ | all_enemies | set_stats | HP=1; 대상=최저 HP 적 유닛 | instant | medium | 최저/최고 HP 및 감소 수치 연동
  - r2 |  최고 HP 유닛의 HP가 된다 | activated | 적 필드 유닛이 2개 이상 | ∅ | all_enemies | modify_stats | 최고 HP 적 유닛 HP=최저 HP 유닛의 HP 감소량 | n_turns:1 | medium | 대상 둘 간 수치 이동 복합
  - r3 | 가 나머지 적 전체 HP 되고 해당  | activated | 아군 필드에 타이탄·프로테우스·유캔골 중 하나 존재; 적 필드 유닛이 2개 이상 | ∅ | ally_hand_card_one | transform_card | 해당 마법을 핸드 1번 슬롯 카드와 교체 | instant | medium | 조건부 부가효과; 나머지 적 HP 변화와 교체 연동

### X04828 | 해빙 | 마법 | 카드 1장
- 효과문: 적군 필드 행동불가 유닛 1을 / 행동가능으로 변경. 해당 유닛 / 레벨 미만의 아군 핸드 유닛 1,2 / 를 아군 필드 다음 위치에 소환.
- 능력_규칙설명: ▶ 적군 유닛 행동불능 유닛의 행동가능 변화가 없을 시 소환 효과 발동하지 않음.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 적군 필드 행동불가 유닛 1을  | activated | ∅ | ∅ | enemy_field_unit_1 | remove_status | 행동불능 해제; 행동가능으로 변경 | instant | medium | 행동불능 대상 탐색
  - r2 |  레벨 미만의 아군 핸드 유닛 1,2 | activated | 적 필드 행동불능 유닛의 행동가능 변경 성공 | ∅ | ally_empty_slot | summon_rule | 아군 핸드 유닛1,2 중 레벨이 대상 적 유닛 미만인 카드; 다음 위치 | instant | medium | 복수 소환·레벨 조건 복합

### X04829 | 폭약화 | 마법 | 카드 1장
- 효과문: 아군 필드유닛에게 장착된 아이 / 템+1의 수치만큼의 적군 핸드 아 / 이템 미장착 유닛은 "아쿠아봄" / 카드 장착.
- 능력_규칙설명: ★ 아쿠아봄 : 자폭공격기술 부여, +1/0/+1 HC+2
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 템+1의 수치만큼의 적군 핸드 아 | activated | ∅ | ∅ | enemy_hand_unit_one | equip_card | 아쿠아봄; 대상 수=아군 필드 장착 아이템 수+1? 원문 '+1'의 결합 기준 불명 | while_equipped | medium | 수량 해석 불명; 능력치·자폭기술 동시 부여
  - r2 | 아쿠아봄 : 자폭공격기술 부여, +1/0/+1 HC+2 | activated | ∅ | ∅ | equipped_unit | grant_skill | 자폭공격 | while_equipped | medium | 장착 아이템 부가 기술
  - r3 | 아쿠아봄 : 자폭공격기술 부여, +1/0/+1 HC+ | activated | ∅ | ∅ | equipped_unit | modify_stats | AP+1, DP+0, HP+1; HC+2 | while_equipped | medium | 아이템 수치 및 코인 변화 복합

### X04830 | 방랑생활 | 마법 | 카드 1장
- 효과문: 해당 마법카드 이하 레벨 적 필드 / 유닛 1을 해당 마법카드로 교체. / 실패시 무소울 1증가한 해당 마법 / 카드를 유소울은 NCS로 적 핸드 / 빈공간 1에 생성(최대 10소울)
- 능력_규칙설명: ▶ 방랑생활 마법은 발동시 방랑생활 마법의 레벨 이하인 적 필드 유닛 1을 해당 카드의 필드 상황과 동일한 방랑생활 마법으로 바꿉니다. 즉, 바뀐 유닛이 행동가능이었으면 행동가능 상태의 방랑생활 마법, 행동불능이었으면 행동불능 상태의 방랑생활 마법으로 바뀝니다. 더이상 바꿀 수 있는 적 필드 유닛이 없으면 상대의 핸드에 1소울 증가한 NCS소울로 생성됩니다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 해당 마법카드 이하 레벨 적 필드  | activated | ∅ | ∅ | enemy_field_unit_1 | transform_card | 방랑생활 마법; 대상=레벨이 해당 마법 이하인 적 유닛; 기존 행동상태 유지 | instant | medium | 교체 실패 시 핸드 생성
  - r2 | 카드를 유소울은 NCS로 적 핸드  | activated | 적 필드에서 교체할 수 있는 유닛이 없어 교체 실패 | ∅ | enemy_hand_card_one | create_card | 방랑생활; 무소울 +1, 유소울=NCS; 최대 10소울 | instant | medium | 실패 조건부 카드 생성

### X04834 | 추방 | 마법 | 카드 1장
- 효과문: 지형이 아닌 아군 핸드카드 1을 / 파괴 후 DP가 가장 높은 적 필드 / 유닛 1을 아군 덱 맨 위로 이동. / 이동한 유닛의 소환 유소울만큼 / 아군 다음턴 추가 유소울 생성.
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 지형이 아닌 아군 핸드카드 1을  | activated | ∅ | ∅ | ally_hand_card_one | destroy | 지형이 아닌 핸드 카드 1 | instant | medium | 선행 파괴
  - r2 |  유닛 1을 아군 덱 맨 위로 이동 | activated | ∅ | ∅ | all_enemies | move_card | DP 최고 적 유닛; 아군 덱 맨 위 | instant | medium | 대상 동률 선택 불명
  - r3 | 이동한 유닛의 소환 유소울만큼  | activated | ∅ | ∅ | own_player | generate_soul | 다음 턴 추가 유소울=이동한 유닛 소환 유소울 | instant | medium | 자원 생성

### X04835 | 장비거래 | 마법 | 카드 1장
- 효과문: 적군 핸드 아이템 미장착 유닛전 / 체에게 오만sp 카드 장착, 아군 / 필드 아이템 미장착 유닛 전체에 / 게 십만sp 카드 장착 후 아군 적 / 군 필드 아이템 장착 유닛 수 만 / 큼 아군 적군 LP상승.
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 적군 핸드 아이템 미장착 유닛 | activated | ∅ | ∅ | enemy_hand_unit_one | equip_card | 오만sp; 아이템 미장착 핸드 유닛 전체 | while_equipped | medium | 핸드 유닛 전체 대상
  - r2 |  필드 아이템 미장착 유닛 전체에 | activated | ∅ | ∅ | all_allies | equip_card | 십만sp; 아이템 미장착 아군 필드 유닛 전체 | while_equipped | medium | 필드 전체 대상
  - r3 | 군 필드 아이템 장착 유닛 수 만 | activated | ∅ | ∅ | own_player | modify_lp | 아군 LP 증가=아군·적군 아이템 장착 필드 유닛 수 합 | instant | medium | 양측 LP 상승량 분배 기준 불명
  - r4 | 군 필드 아이템 장착 유닛 수  | activated | ∅ | ∅ | enemy_player | modify_lp | 적 LP 증가=아군·적군 아이템 장착 필드 유닛 수 합 | instant | medium | 양측 LP 상승량 분배 기준 불명

### X04836 | 데저트홀 | 마법 | 카드 1장
- 효과문: 아군 적군 핸드 빈공간만큼 각각 / 소각장 맨 위부터 소각. 데저트홀 / 레벨 만큼의 아군필드 유닛 아군 / 소각수+1로 AP, 적 소각수+1로 / HP증가. 증가 수치 같고 핸드1번 / 슬롯이 지형제외 대지속성 카드 / 면 1레벨 증가해서 교체.
- 능력_규칙설명: ▶ 4레벨 이상 발동 시 재생성 되지 않음. / ▶ 소각장 삭제 없을 경우 재생성되지 않음.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 아군 적군 핸드 빈공간만큼 각각  | activated | ∅ | ∅ | ally_discard_pile | discard_card | 소각 수=각 진영 핸드 빈공간 수; 소각장 맨 위부터 | instant | medium | 양측 각각 적용
  - r2 | 아군 적군 핸드 빈공간만큼 각각 | activated | ∅ | ∅ | enemy_discard_pile | discard_card | 소각 수=각 진영 핸드 빈공간 수; 소각장 맨 위부터 | instant | medium | 양측 각각 적용
  - r3 |  소각수+1로 AP, 적 소각수+1로  | activated | ∅ | ∅ | all_allies | modify_stats | AP 증가=아군 소각 수+1; HP 증가=적 소각 수+1; 대상 수=데저트홀 레벨 | n_turns:1 | medium | 대상 수·수치 산식 복합
  - r4 |  슬롯이 지형제외 대지속성 카드 | activated | ∅ | ∅ | ally_hand_card_one | transform_card | 핸드 1번 슬롯 카드 레벨+1로 교체; 지형 제외 대지속성 조건 | instant | medium | 조건부 교체

### X04839 | 신전의축복 | 마법 | 카드 1장
- 효과문: 아군 적군 필드 유닛 전체 마주보 / 는 유닛과 영구히 상태 교환 후, / 전체 필드의 상태 수의 합으로 적 / 군 유닛 전체 공방체 단계별 감소.
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 아군 적군 필드 유닛 전체 마주보 | activated | ∅ | ∅ | all_allies | other | 마주 보는 유닛과 상태 교환 | permanent | medium | 마주 보는 양측 유닛의 상태 교환; 상태 교환 전용 operation 없음
  - r2 | 아군 적군 필드 유닛 전체 마주 | activated | ∅ | ∅ | all_enemies | other | 마주 보는 유닛과 상태 교환 | permanent | medium | 마주 보는 양측 유닛의 상태 교환; 상태 교환 전용 operation 없음
  - r3 | 전체 필드의 상태 수의 합으로 적 | activated | ∅ | ∅ | all_enemies | modify_stats | AP/DP/HP 단계별 감소량=전체 필드 상태 수 합 | n_turns:1 | medium | 수치 산식 복합

### X04842 | 해골의손길 | 마법 | 카드 1장
- 효과문: 아군 적군 핸드 유닛 수 합으로 / 적 필드 맨 뒤 유닛 HP 데미지 후 / 아군 핸드나 필드, 혹은 소각장에 / 해골투척 카드 존재시, 아군 핸드 / 빈공간1에 스켈톤 카드 생성.
- 능력_규칙설명: ▶ 해골의손길 카드는 확장앨범 "해골투척"의 재료카드 중 하나입니다. / ▶ 해골의손길 카드의 상성은 기존 에피소드2의 해골투척 카드와도 상성효과를 발휘합니다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 |  적 필드 맨 뒤 유닛 HP 데미지 | activated | ∅ | ∅ | last_enemy_field_unit | deal_damage | HP 피해=아군+적군 핸드 유닛 수 합 | instant | medium | 맨 뒤 대상
  - r2 |  해골투척 카드 존재시, 아군 핸드  | activated | 아군 핸드·필드 또는 소각장에 해골투척 카드 존재 | ∅ | ally_empty_slot | create_card | 스켈톤 카드; 해골투척 카드가 아군 핸드/필드/소각장에 존재할 때 | instant | medium | 조건부 생성

### X04843 | 휴화산 | 마법 | 카드 1장
- 효과문: 적 필드 유닛 중 HP 5이하면 HP 1 / 감소, 6이상이면 HP 절반만큼 감 / 소(올림) 아군 핸드나 필드, 혹은 / 소각장에 트윈볼케이노카드 존재 / 시, 아군 백필드 빈공간 1에 용암 / 폭포카드 생성.
- 능력_규칙설명: ▶ 휴화산 카드는 확장앨범 "트윈볼케이노"의 재료카드 중 하나입니다. / ▶ 휴화산 카드의 상성은 기존 에피소드2의 트윈볼케이노 카드와도 상성효과를 발휘합니다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 적 필드 유닛 중 HP 5이하면 HP 1  | activated | ∅ | ∅ | all_enemies | modify_stats | HP 감소: HP≤5이면 1; HP≥6이면 HP 절반 올림 | n_turns:1 | medium | 조건부 수치 산식
  - r2 | 시, 아군 백필드 빈공간 1에 용암 | activated | 아군 핸드·필드 또는 소각장에 트윈볼케이노 카드 존재 | ∅ | ally_backfield_terrain | create_card | 용암폭포; 트윈볼케이노가 아군 핸드/필드/소각장에 존재할 때 | instant | medium | 조건부 지형 생성

### X04844 | 환상놀음 | 마법 | 카드 1장
- 효과문: 적 필드 유닛 수만큼 적 필드 유 / 닛 각각 코인 증가. 증가한 만큼 / 적 필드 유닛 HP감소. 아군 핸 / 드나 필드, 혹은 소각장에 전투혼 / 란 카드가 존재시, 아군 필드 유 / 닛1 적 필드유닛 수만큼 DP 증가.
- 능력_규칙설명: ▶ 환상놀음 카드는 확장앨범 "전투혼란"의 재료카드 중 하나입니다. / ▶ 환상놀음 카드의 상성은 기존 에피소드2의 전투혼란 카드와도 상성효과를 발휘합니다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 적 필드 유닛 수만큼 적 필드 유 | activated | ∅ | ∅ | all_enemies | modify_coin | 각 유닛 코인 증가=적 필드 유닛 수 | n_turns:1 | medium | 코인 종류·증가량 복합
  - r2 |  적 필드 유닛 HP감소 | activated | ∅ | ∅ | all_enemies | modify_stats | HP 감소량=해당 유닛의 코인 증가량 | n_turns:1 | medium | 코인 증가 연동
  - r3 | 닛1 적 필드유닛 수만큼 DP 증가 | activated | 아군 핸드·필드 또는 소각장에 전투혼란 카드 존재 | ∅ | ally_field_unit_1 | modify_stats | DP 증가=적 필드 유닛 수; 전투혼란 존재 조건 | n_turns:1 | medium | 조건부 수치

### X04845 | 조련 | 마법 | 카드 1장
- 효과문: 아군 필드 장비나 마법능력 유닛 / 1,2의 AP/HP+2, AC+1. 아군 핸드 / 나 필드, 혹은 소각장에 흉내내기 / 카드 존재시 아군 필드 장비나 마 / 법능력 유닛 1의 코인 수만큼 아 / 군 필드 야수능력 유닛 HP증가.
- 능력_규칙설명: ▶ 조련 카드는 확장앨범 "흉내내기"의 재료카드 중 하나입니다. / ▶ 조련 카드의 상성은 기존 에피소드2의 흉내내기 카드와도 상성효과를 발휘합니다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 |  1,2의 AP/HP+2, AC+1 | activated | ∅ | ∅ | ally_field_unit_1 | modify_stats | AP+2, HP+2; AC+1 | n_turns:1 | medium | 4-2 대상 분리; 수치·코인 복합
  - r2 | 아군 필드 장비나 마법능력 유닛  | activated | 아군 핸드·필드 또는 소각장에 흉내내기 카드 존재 | ∅ | ally_field_unit_2 | modify_stats | AP+2, HP+2; AC+1 | n_turns:1 | medium | 4-2 대상 분리; 수치·코인 복합
  - r3 | 아군 필드 장비나 마법능력 유닛 / 1, | activated | ∅ | ∅ | ally_field_unit_1 | modify_coin | ap_coin=+1 | n_turns:1 | medium | AC는 AP코인
  - r4 | 나 필드, 혹은 소각장에 흉내내기  | activated | ∅ | ∅ | all_allies | modify_stats | HP 증가=아군 필드 장비/마법능력 유닛1 코인 수; 야수능력 유닛 대상 | n_turns:1 | medium | 조건부 수치 연동

### X04846 | 사전연습 | 마법 | 카드 1장
- 효과문: 아군 필드 행동 불능 유닛 1의 레 / 벨 미만인 적 필드 유닛 1 파괴 / 후, 아군 핸드나 필드, 혹은 소각 / 장에 드래곤슬라이 카드 존재시, / 해당 유닛을 행동가능 상태로 변 / 경하며, 아군 필드 맨 뒤로 이동.
- 능력_규칙설명: ▶ 사전연습 카드는 확장앨범 "드래곤슬라이"의 재료카드 중 하나입니다. / ▶ 사전연습 카드의 상성은 기존 에피소드2의 드래곤슬라이 카드와도 상성효과를 발휘합니다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 아군 필드 행동 불능 유닛 1의 레 | activated | ∅ | ∅ | enemy_field_unit_1 | destroy | 대상 레벨<아군 행동불능 유닛1 레벨 | instant | medium | 조건부 파괴
  - r2 | 경하며, 아군 필드 맨 뒤로 이동 | activated | ∅ | ∅ | ally_field_unit_1 | move_card | 아군 필드 맨 뒤; 행동가능 | instant | medium | 드래곤슬라이 카드 존재 조건

### X04847 | 유적부활 | 마법 | 카드 1장
- 효과문: 아군 핸드 대지속성 지형1 소각 / 후 아군 필드 다음위치에 엔션트 / 키퍼 1소환, 아군 핸드나 필드, / 혹은 소각장에 유적지의석상 카드 / 존재시, 아군 소각장 LP=1이하 대 / 지 지형카드를 맨위부터 최대 2장 / 까지 백필드 빈공간으로 이동
- 능력_규칙설명: ▶ 유적부활 카드는 확장앨범 "유적지의석상"의 재료카드 중 하나입니다. / ▶ 유적부활 카드의 상성은 기존 에피소드2의 유적지의석상 카드와도 상성효과를 발휘합니다. / ▶ 핸드의 지형 소각이 없을 시 지형 소환 효과는 발동하지 않습니다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 아군 핸드 대지속성 지형1 소각 | activated | ∅ | ∅ | ally_hand_card_one | discard_card | 대지속성 지형 1 소각 | instant | medium | 선행 소각
  - r2 | 아군 필드 다음위치에 엔션트 | activated | 아군 핸드 대지속성 지형 카드 소각 성공; 아군 핸드·필드 또는 소각장에 유적지의석상 카드 존재 | ∅ | ally_empty_slot | summon_rule | 엔션트키퍼; 다음 위치 | instant | medium | 소환은 핸드 지형 소각 성공 시에만
  - r3 | 지 지형카드를 맨위부터 최대 2장 | activated | ∅ | ∅ | ally_backfield_terrain | move_card | 소각장 대지 지형 중 LP≤1; 맨 위부터 최대 2장 | instant | medium | 조건부 이동; 백필드 공간

### X04848 | 안식의기도 | 마법 | 카드 1장
- 효과문: 아군 핸드 유닛 1을 적 소각장 맨 / 아래로 보내고, 이동한 유닛의 레 / 벨만큼 아군 다음 턴 빛소울을 추 / 가 생성. 아군 핸드나 필드, 혹은 / 소각장에 레퀴엠 카드 존재 시, / 적 필드 최고레벨 유닛 1에 정화 / 상태를 2턴간 부여한다.
- 능력_규칙설명: ▶ 안식의기도 카드는 확장앨범 "레퀴엠"의 재료카드 중 하나입니다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 아군 핸드 유닛 1을 적 소각장 맨  | activated | ∅ | ∅ | ally_hand_unit_one | move_card | 적 소각장 맨 아래로 이동 | instant | medium | 이동
  - r2 | 벨만큼 아군 다음 턴 빛소울 | activated | 아군 핸드·필드 또는 소각장에 레퀴엠 카드 존재 | ∅ | own_player | generate_soul | 다음 턴 빛소울=이동 유닛 레벨 | instant | medium | 자원 생성
  - r3 | 적 필드 최고레벨 유닛 1에 정화 | activated | ∅ | ∅ | all_enemies | apply_status | 정화상태; 최고 레벨 적 유닛 | n_turns:2 | medium | 레퀴엠 존재 조건

### X04849 | 남겨진추억 | 마법 | 카드 1장
- 효과문: 적 소각장 맨 아래 유닛 1, 2를 / 적 필드 맨 앞에 순서대로 소환 / 후 해당 유닛의 레벨합 X2만큼 / 아군 필드 유닛 전체 공체 증가.
- 능력_규칙설명: ▶ 남겨진추억 카드는 스토리 앨범의 보상 카드입니다. 스토리 앨범은 상점 > 앨범 메뉴에서 구매 가능하며 재료카드를 모두 모으면 남겨진추억 카드를 얻을 수 있습니다. 스토리앨범은 추가적으로 재료 카드를 모두 가지고 있으면 해당 카드들에 얽힌 스토리북을 감상할 수 있습니다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 적 소각장 맨 아래 유닛 1, 2를  | activated | ∅ | ∅ | enemy_field_unit_1 | summon_rule | 적 소각장 맨 아래 유닛 1,2; 적 필드 맨 앞 순서대로 | instant | medium | 4-2 개별 소환 대상·순서
  - r2 | 적 소각장 맨 아래 유닛 1, 2를 | activated | ∅ | ∅ | enemy_field_unit_2 | summon_rule | 적 소각장 맨 아래 유닛 1,2; 적 필드 맨 앞 순서대로 | instant | medium | 4-2 개별 소환 대상·순서
  - r3 |  아군 필드 유닛 전체 공체 증가 | activated | ∅ | ∅ | all_allies | modify_stats | AP/HP 증가=소환 유닛 레벨 합×2 | n_turns:1 | medium | 수치 산식 복합

### X04850 | 해골투척 | 마법 | 카드 1장
- 효과문: 아군 핸드 유닛 1을 소멸시킨 후 / 남은 아군 핸드 카드 수만큼 적 / 전체 HP 데미지를 준 후, 소멸된 / 카드가 3레벨 이상이면 아군 필 / 드의 아이템을 장착하지 않은 유 / 닛 1에게 "스켈톤몸통"장착.
- 능력_규칙설명: ★ 연계카드 : 해골의손길.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 아군 핸드 유닛 1을 소멸 | activated | ∅ | ∅ | ally_hand_unit_one | destroy | 핸드 유닛 1 소멸 | instant | high | 소멸
  - r2 | 남은 아군 핸드 카드 수만큼 적  | activated | 소멸된 핸드 유닛 카드 레벨이 3 이상 | ∅ | all_enemies | deal_damage | HP 피해=남은 아군 핸드 카드 수 | instant | medium | 전체 대상
  - r3 |  카드가 3레벨 이상이면 아군 필 | activated | ∅ | ∅ | ally_field_unit_1 | equip_card | 스켈톤몸통; 아이템 미장착 유닛; 소멸 카드 레벨≥3 | while_equipped | medium | 조건부 장착

### X04853 | 흉내내기 | 마법 | 카드 1장
- 효과문: 아군 필드 장비나 마법 능력 유닛 / 1의 기술, AP, 코인수를 아군 필 / 드 야수 유닛 전체에게 부여한다.
- 능력_규칙설명: ★ 연계카드 : 조련.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 |  1의 기술, AP, 코인수를 아군 필 | activated | ∅ | ∅ | all_allies | grant_skill | 대상=야수 유닛 전체; 기술=아군 장비/마법능력 유닛1의 기술 | n_turns:1 | medium | 기술·AP·코인 복사 복합
  - r2 |  1의 기술, AP, 코인수를 아군  | activated | ∅ | ∅ | all_allies | set_attack_power | AP=기준 유닛1 AP | n_turns:1 | medium | 기준 유닛 수치 복사
  - r3 | 1의 기술, AP, 코인수를 아군 필 | activated | ∅ | ∅ | all_allies | modify_coin | coin=기준 유닛1 코인 수 | n_turns:1 | medium | 기준 유닛 코인 복사

### X04854 | 드래곤슬라이 | 마법 | 카드 1장
- 효과문: 아군 필드 유닛 1은 행동불능. / 해당 유닛의 레벨 이상인 적 필드 / 유닛 1을 파괴한다.
- 능력_규칙설명: ★ 연계카드 : 사전연습.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 아군 필드 유닛 1은 행동불능 | activated | ∅ | ∅ | ally_field_unit_1 | apply_status | 행동불능 | n_turns:1 | high | 행동불능
  - r2 | 해당 유닛의 레벨 이상인 적 필드  | activated | ∅ | ∅ | all_enemies | destroy | 레벨≥아군 유닛1 레벨 | instant | medium | 조건부 파괴

### X04855 | 유적지의석상 | 마법 | 카드 1장
- 효과문: 아군 필드 다음 위치에 골렘의심 / 장을 장착한 스톤골렘을 2장 소환 / 하고, 소환수만큼 아군 백필드 / 지형을 파괴한다. / ※ 아군 필드 유닛이 모두 골렘 / 종족이면 파괴 지형 수 1 감소
- 능력_규칙설명: ★ 연계카드 : 유적부활.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 장을 장착한 스톤골렘을 2장 소환 | activated | ∅ | ∅ | ally_empty_slot | summon_rule | 스톤골렘 2장; 골렘의심장 장착; 다음 위치 | instant | medium | 소환·장착 복합
  - r2 | 소환수만큼 아군 백필드  | activated | 아군 필드 유닛이 모두 골렘 종족 | ∅ | ally_backfield_terrain | destroy | 파괴 수=소환 유닛 수; 아군 필드 유닛이 모두 골렘이면 파괴 수 1 감소 | instant | medium | 조건부 지형 파괴

### X04856 | 레퀴엠 | 마법 | 카드 1장
- 효과문: 적군 소각장 맨 아래 유닛의 HP만 / 큼 아군 필드 유닛 전체 HP증가, / 적군 소각장 맨 위 유닛의 AP/DP / 수치만큼 아군 필드 유닛 전체의 / AP/DP 증가.
- 능력_규칙설명: ★ 연계카드 : 안식의기도.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 적군 소각장 맨 아래 유닛의 HP만 | activated | ∅ | ∅ | all_allies | modify_stats | HP 증가=적 소각장 맨 아래 유닛 HP | n_turns:1 | medium | 수치 연동
  - r2 | 적군 소각장 맨 위 유닛의 AP/DP  | activated | ∅ | ∅ | all_allies | modify_stats | AP/DP 증가=적 소각장 맨 위 유닛 AP/DP | n_turns:1 | medium | 수치 연동
