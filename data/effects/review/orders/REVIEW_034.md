# REVIEW_034 — 효과 33개 재검수 (X03248 ~ X03348, 종류: 마법)

이 작업은 **이미 만들어진 효과 표를 원문과 다시 대조해 틀린 곳을 찾는 일**이다. 새로 분류하는 일이 아니다. 이전 맥락은 없다고 생각하고 아래 순서를 **번호대로** 따른다.

## 순서
1. **`data/effects/review/REVIEW_RULES.md`를 끝까지 읽는다.** 판정 기준·오류 유형·출력 형식이 거기 있다. (읽지 않고 시작하면 결과를 쓸 수 없다.)
2. **`data/effects/orders/LITE_RULES.md`를 끝까지 읽는다.** 허용 값(trigger/target/operation/duration)과 확정 규칙이 거기 있다.
3. 이 파일 아래의 ID 블록을 **위에서부터 하나씩** 읽는다. 블록마다 REVIEW_RULES 3장의 순서(원문 조각 나누기 → 조각마다 대응 줄 찾기 → 줄 점검 → 판정)를 **실제로 수행**한다. 코드·키워드 검색으로 자동 판정하지 않는다.
4. ID마다 판정 한 줄을 `data/effects/review/results/REVIEW_034_verdict.csv`에 쓴다 (OK / FIX / ASK).
5. FIX인 ID는 **그 ID의 줄 전체를 고친 버전**으로 `data/effects/review/results/REVIEW_034_fixrows.csv`에 쓴다 (12열 표준 형식, REVIEW_RULES 6장).
6. 제출 전에 REVIEW_RULES 8장의 자체 점검을 한다.
7. `data/effects/PROGRESS.md` 맨 아래에 한 줄 추가하고, 작업 브랜치 `chatgpt-workspace`에만 저장한다(`main`은 읽기 전용). 그다음 **멈추고** 보고한다. 다음 주문서는 사용자가 지시할 때만 시작한다.

- 결과 파일 1: `data/effects/review/results/REVIEW_034_verdict.csv`
- 결과 파일 2: `data/effects/review/results/REVIEW_034_fixrows.csv` (FIX가 하나도 없으면 헤더만 있는 파일)
- 보고 형식(한 줄): `REVIEW_034 완료. ID 33/33, OK a / FIX b / ASK c, 불확실: X0….`
- 이 파일에 있는 ID만 다룬다. 다른 ID·다른 파일의 내용을 가져와 섞지 않는다.

## 줄 표기법
현재 줄은 `r번호 | source_span | trigger | condition | cost | target | operation | value | duration | confidence | note` 순서다. `∅`는 빈칸이다. 원문의 `/`는 카드 위 줄바꿈 자리이므로 문장을 이어서 읽는다.

---

### X03248 | 이계의숲 | 마법 | 카드 1장
- 효과문: 아군 지형 5개 이하이면 / 1~5번째 지형 수만큼 턴 / 증가, 지형 6개 이상이면 / 6~10번째 지형 수만큼 턴 / 감소.
- 능력_규칙설명: ▶ 턴감소 효과는 다음턴 적용.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 아군 지형 5개 이하이면 / 1~5번째 지형 수만큼 턴 / 증가 | activated | 아군 지형 수 ≤ 5 | ∅ | own_player | other | turn=+(아군 1~5번째 지형 수) | instant | high | ∅
  - r2 | 지형 6개 이상이면 / 6~10번째 지형 수만큼 턴 / 감소 | activated | 아군 지형 수 ≥ 6 | ∅ | own_player | other | turn=-(아군 6~10번째 지형 수) | instant | high | 턴 감소는 다음 턴 적용

### X03253 | 뱀파이어리즘 | 마법 | 카드 1장
- 효과문: 아군 야수 유닛 전체에게 / 흡혈공격기술 을 부여
- 능력_규칙설명: ★ 흡혈공격 : AP1 이상으로 공격시 상대에게 준 HP 데미지의 50%를(올림) 자신의 HP에 더한다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 아군 야수 유닛 전체에게 / 흡혈공격기술 을 부여 | activated | ∅ | ∅ | all_allies | grant_skill | skill=흡혈공격;target=야수 능력 | n_turns:1 | high | 기간정리1210:R2/Q3
  - r2 | AP1 이상으로 공격시 상대에게 준 HP 데미지의 50%를(올림) 자신의 HP에 더한다 | passive | AP ≥ 1; 공격시 | ∅ | self | modify_stats | hp=+(준 HP 데미지×50%, 올림) | this_attack | high | 흡혈공격 특수기술

### X03254 | 소울흡수 | 마법 | 카드 1장
- 효과문: 전투턴 상대 남은소울 파괴 / 파괴된 소울 수만큼 아군 / 유니트 1, 2 의 AP 증가
- 능력_규칙설명: ▶ 남은 무소울 파괴.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 전투턴 상대 남은소울 파괴 | on_soul_cost | ∅ | ∅ | enemy_player | other | remaining_soul=파괴 | instant | high | ∅
  - r2 | 파괴된 소울 수만큼 아군 / 유니트 1, 2 의 AP 증가 | on_soul_cost | ∅ | ∅ | other | modify_stats | ap=+(파괴된 소울 수);targets=아군 유닛1,2 | n_turns:1 | high | 규칙 설명: 남은 무소울 파괴; 기간정리1210:R2/Q3

### X03260 | 네크로멘싱 | 마법 | 카드 1장
- 효과문: 아군 필드 유닛당 3장씩 아 / 군 소각장 카드를 삭제하고 / 아군 필드 유닛을 상급강화 / 상태가 2턴간 부여된 네크 / 로멘서로 교체.
- 능력_규칙설명: ★ 네크로멘서 : ●●○○, 방어무시, 마법, 3+3C2 / 0 / 4. / ★ 상급강화 상태 : AP/DP/HP+1, 코인+1, 코인확률+10%.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 아군 필드 유닛당 3장씩 아 / 군 소각장 카드를 삭제하고 | activated | ∅ | ∅ | ally_discard_pile | destroy | count=아군 필드 유닛 수×3 | instant | high | ∅
  - r2 | 아군 필드 유닛을 상급강화 / 상태가 2턴간 부여된 네크 / 로멘서로 교체 | activated | ∅ | ∅ | all_allies | transform_card | card=네크로멘서;status=상급강화;n_turns=2 | instant | high | 기간정리1210:R1
  - r3 | AP/DP/HP+1, 코인+1, 코인확률+10% | on_summon | ∅ | ∅ | self | modify_stats | ap=+1;dp=+1;hp=+1 | n_turns:2 | high | 네크로멘서 상급강화 상태의 능력치 효과
  - r4 | 코인+1, 코인확률+10% | on_summon | ∅ | ∅ | self | modify_coin | coin=+1;coin_probability=+10% | n_turns:2 | high | 네크로멘서 상급강화 상태

### X03261 | 고대유골발견 | 마법 | 카드 1장
- 효과문: 아군 소각장에 위치한 지 / 형 카드 수 +2만큼의 "스 / 켈톤" 유닛을 아군 소각장 / 맨 위에 생성한다.
- 능력_규칙설명: ★ 스켈톤 : ●●○, 일반공격, 장비, 3+C4 / 1 / 3.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 아군 소각장에 위치한 지 / 형 카드 수 +2만큼의 "스 / 켈톤" 유닛을 아군 소각장 / 맨 위에 생성한다 | activated | ∅ | ∅ | ally_discard_pile | create_card | card=스켈톤;count=아군 소각장 지형 수+2;destination=아군 소각장 맨 위 | instant | high | ∅

### X03267 | 둔화 | 마법 | 카드 1장
- 효과문: 적군 유닛 1,2 자신의 lv / 만큼 각각 AP가 감소된 후 / 고정된다.
- 능력_규칙설명: ▶ * 기호가 부여되면 외부 요인에 능력치 변동 없음.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 적군 유닛 1,2 자신의 lv / 만큼 각각 AP가 감소된 후 | activated | ∅ | ∅ | other | modify_stats | ap=-(각 대상 자신의 레벨);targets=적 유닛1,2 | n_turns:1 | high | 기간정리1210:R2/Q3
  - r2 | 고정된다 | activated | ∅ | ∅ | other | other | stats_lock=true;targets=적 유닛1,2 | n_turns:1 | high | * 기호는 외부 요인에 의한 능력치 변동 불가; 기간정리1210:R2/Q3

### X03273 | 폭식 | 마법 | 카드 1장
- 효과문: 적군 유닛 자신의 유지비 / 만큼 각각 자신의 AP DP / 감소 시킨다.
- 능력_규칙설명: ▶ 유지비 : ○으로 표시, 소울코스트마다 유지비만큼 무소울 지불, 부족시 대체 덱/라이프 소모.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 적군 유닛 자신의 유지비 / 만큼 각각 자신의 AP DP / 감소 시킨다 | activated | ∅ | ∅ | all_enemies | modify_stats | ap=-(각 유닛 유지비);dp=-(각 유닛 유지비) | n_turns:1 | high | 기간정리1210:R2/Q3

### X03274 | 신기루 | 마법 | 카드 1장
- 효과문: 아군 백필드 대지지형1을 / 상대 덱위로 이동후  적군 / 유닛 1 파괴
- 능력_규칙설명: ▶ 파괴 : 해당 카드 소각장 이동, HP=0 처리이므로 ▲*HP는 파괴 안됨.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 아군 백필드 대지지형1을 / 상대 덱위로 이동후 | activated | ∅ | ∅ | own_player | move_card | card=아군 백필드 대지지형1;destination=적군 덱 맨 위 | instant | high | ∅
  - r2 | 적군 / 유닛 1 파괴 | activated | ∅ | ∅ | enemy_field_unit_1 | destroy | ∅ | instant | high | ∅

### X03279 | 마법지형변신 | 마법 | 카드 1장
- 효과문: 아군 마법유닛 수만큼 / 아군 핸드의 지형은 / 천공의과수원이 된다. / 마법유닛은 소멸
- 능력_규칙설명: ▶ 소멸 : 해당 카드 소각장 이동.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 아군 마법유닛 수만큼 / 아군 핸드의 지형은 / 천공의과수원이 된다 | activated | ∅ | ∅ | ally_hand_all | transform_card | card=천공의과수원;count=아군 마법 유닛 수;target=아군 핸드 지형 | instant | high | 기간정리1210:R1
  - r2 | 마법유닛은 소멸 | activated | ∅ | ∅ | all_allies | destroy | target=아군 마법 능력 유닛 | instant | high | ∅

### X03281 | 연쇄폭발 | 마법 | 카드 1장
- 효과문: 자폭공격기술 보유 유닛의 / 공1/방1/체2 증가 / 코인확률 +20% 한다.
- 능력_규칙설명: ★ 자폭공격 : 자신의 AP/DP/HP를 모두 더해서 공격한다. 공격후 소멸.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 자폭공격기술 보유 유닛의 / 공1/방1/체2 증가 | activated | 자폭공격기술 보유 | ∅ | all_allies | modify_stats | ap=+1;dp=+1;hp=+2 | n_turns:1 | high | 기간정리1210:R2/Q3
  - r2 | 코인확률 +20% 한다 | activated | 자폭공격기술 보유 | ∅ | all_allies | modify_coin | coin_probability=+20% | n_turns:1 | high | 기간정리1210:R2/Q3

### X03282 | 시체먹기 | 마법 | 카드 1장
- 효과문: 아군 소각장 유닛 2장당 / LP 1씩 증가 증가된만큼의 / 소각장 유닛은 소각
- 능력_규칙설명: ▶ 소각되는 유닛 카드는 LP 증가의 두배.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 아군 소각장 유닛 2장당 / LP 1씩 증가 | activated | ∅ | ∅ | own_player | other | LP=+(아군 소각장 유닛 수/2) | instant | high | LP는 Land Point
  - r2 | 증가된만큼의 / 소각장 유닛은 소각 | activated | ∅ | ∅ | ally_discard_pile | destroy | count=LP 증가량×2;target=유닛 | instant | high | 규칙 설명: 소각되는 유닛은 LP 증가의 두 배

### X03298 | 라이덴 | 마법 | 카드 1장
- 효과문: 준비턴에 남은 빛 소울과 / 같은 레벨의 적군 유닛 / "체인라이트닝"카드로 교체
- 능력_규칙설명: ▶ 빛소울1 : 빛유소울1 + 무소울1 (유소울과 무소울 모두 필요).
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 준비턴에 남은 빛 소울과 / 같은 레벨의 적군 유닛 / "체인라이트닝"카드로 교체 | other | 준비턴; 유닛 레벨=남은 빛소울 | ∅ | all_enemies | transform_card | card=체인라이트닝 | instant | high | 기간정리1210:R1

### X03301 | 데스콜링 | 마법 | 카드 1장
- 효과문: 아군 백필드 지형1 파괴 / 아군무덤 맨위 최고lv / 유닛 행동가능 상태로 / 필드 맨뒤에 소환한다.
- 능력_규칙설명: ▶ 아군 필드 맨 뒤에 행동 가능으로 소환. / ▶ 소각장의 특정 유닛이 레벨이 증가되어 최고 레벨로 소각장에 있는 경우, 해당 유닛을 소환.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 아군 백필드 지형1 파괴 | activated | ∅ | ∅ | other | destroy | target=아군 백필드 지형1 | instant | high | ∅
  - r2 | 아군무덤 맨위 최고lv / 유닛 행동가능 상태로 / 필드 맨뒤에 소환한다 | activated | ∅ | ∅ | other | create_card | card=아군 소각장 맨 위 최고 레벨 유닛;destination=아군 필드 맨 뒤;action_state=행동가능 | instant | high | ∅

### X03302 | 데스미러 | 마법 | 카드 1장
- 효과문: 아군 핸드유닛1의 lv 과 / 같은 lv 의 적군 필드 유닛1 / 같이 파괴한다.
- 능력_규칙설명: ▶ 파괴 : 해당 카드 소각장 이동, HP=0 처리이므로 ▲*HP는 파괴 안됨.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 아군 핸드유닛1의 lv 과 / 같은 lv 의 적군 필드 유닛1 / 같이 파괴한다 | activated | 대상 적군 유닛 레벨=아군 핸드 유닛1 레벨 | ∅ | other | destroy | targets=아군 핸드 유닛1;적군 필드 유닛1 | instant | high | ∅

### X03304 | 악마의마법 | 마법 | 카드 1장
- 효과문: 아군 유닛1 소멸후 아군 / 소각장 맨위 마법 카드 1을 / 행동불능상태로 맨뒤 소환
- 능력_규칙설명: ▶ 소멸 : 해당 카드 소각장 이동.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 아군 유닛1 소멸후 | activated | ∅ | ∅ | ally_field_unit_1 | destroy | ∅ | instant | high | ∅
  - r2 | 아군 / 소각장 맨위 마법 카드 1을 / 행동불능상태로 맨뒤 소환 | activated | ∅ | ∅ | other | create_card | card=아군 소각장 맨 위 마법;destination=아군 필드 맨 뒤;status=행동불능 | instant | high | ∅

### X03306 | 에너미퓨리 | 마법 | 카드 1장
- 효과문: 적군 맨뒤 유닛 1 의 / 유지비 만큼 아군 유닛 / 전체 AP/HP 증가
- 능력_규칙설명: ▶ 유지비 : ○으로 표시, 소울코스트마다 유지비만큼 무소울 지불, 부족시 대체 덱/라이프 소모.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 적군 맨뒤 유닛 1 의 / 유지비 만큼 아군 유닛 / 전체 AP/HP 증가 | activated | ∅ | ∅ | all_allies | modify_stats | ap=+적군 맨 뒤 유닛 유지비;hp=+적군 맨 뒤 유닛 유지비 | n_turns:1 | high | 기간정리1210:R2/Q3

### X03308 | 일루젼미러 | 마법 | 카드 1장
- 효과문: 아군 필드 마법 유닛1 소멸 / 적군 핸드 맨오른쪽 유닛1 / 과 같은 유닛으로 복사
- 능력_규칙설명: ▶ 원본 유닛 상태로 복사.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 아군 필드 마법 유닛1 소멸 | activated | ∅ | ∅ | ally_field_unit_1 | destroy | ∅ | instant | high | 대상은 아군 필드 마법 능력 유닛1
  - r2 | 적군 핸드 맨오른쪽 유닛1 / 과 같은 유닛으로 복사 | activated | ∅ | ∅ | ally_field_unit_1 | transform_card | card=적군 핸드 맨 오른쪽 유닛 복사 | instant | high | 원본 유닛 상태로 복사; 기간정리1210:R1

### X03310 | 버섯증식 | 마법 | 카드 1장
- 효과문: 아군 백필드 "버섯숲" 존재 / 시 백필드에 버섯숲 2 생성 / ※ 발동후 아군 필드유닛이 / 모두 머슈룸 종족이면 생성 / 된 "버섯숲"수만큼의 적 필 / 드 유닛을 "머슈룸킹"으로 / 교체한다. By-환타지퀘인
- 능력_규칙설명: 해당 마법은 버섯숲 지형의 번호를 가진 백필드 카드로 발동됩니다. / 예시) 쇼크앤드피어로 버섯숲이 용암폭포 이름으로 바뀌어도 발동 / ▶ 백필드에 버섯숲 지형1 이상 필요.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 아군 백필드 "버섯숲" 존재 / 시 백필드에 버섯숲 2 생성 | activated | 아군 백필드에 버섯숲 존재 | ∅ | other | create_card | card=버섯숲;count=2;destination=아군 백필드 | instant | high | 버섯숲 지형 번호를 가진 카드가 조건
  - r2 | 발동후 아군 필드유닛이 / 모두 머슈룸 종족이면 | activated | 아군 필드 유닛 전체가 머슈룸 종족 | ∅ | own_player | other | condition=아군 필드 유닛 전체 머슈룸 종족 | instant | high | ∅
  - r3 | 생성 / 된 "버섯숲"수만큼의 적 필 / 드 유닛을 "머슈룸킹"으로 / 교체한다 | activated | 아군 필드 유닛 전체가 머슈룸 종족 | ∅ | all_enemies | transform_card | card=머슈룸킹;count=생성된 버섯숲 수 | instant | high | 기간정리1210:R1

### X03311 | 해칭버드 | 마법 | 카드 1장
- 효과문: AP 1 이하 인 아군 유닛 / 전체 서먼빅버드기술 부여
- 능력_규칙설명: ★ 서먼빅버드(방어기술) : 자신 소멸시 다음 위치에 빅버드 카드를 1장 생성한다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | AP 1 이하 인 아군 유닛 / 전체 서먼빅버드기술 부여 | activated | 아군 AP ≤ 1 | ∅ | all_allies | grant_skill | skill=서먼빅버드;target=AP 1 이하 | n_turns:1 | high | 기간정리1210:R2/Q3
  - r2 | 자신 소멸시 다음 위치에 빅버드 카드를 1장 생성한다 | on_destroy | ∅ | ∅ | other | create_card | card=빅버드;count=1;position=다음 위치 | instant | high | 서먼빅버드 방어기술 설명

### X03313 | 포로의발악 | 마법 | 카드 1장
- 효과문: AP가 아군 유닛수 이하인 / 아군 유닛에게 광분공격기 / 술 부여
- 능력_규칙설명: ★ 광분공격 : 공격시 자신의 HP=1, 감소한 HP가 AP에 더해진다 (추가데미지).
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | AP가 아군 유닛수 이하인 / 아군 유닛에게 광분공격기 / 술 부여 | activated | 아군 AP ≤ 아군 유닛 수 | ∅ | all_allies | grant_skill | skill=광분공격 | n_turns:1 | high | 기간정리1210:R2/Q3
  - r2 | 공격시 자신의 HP=1, 감소한 HP가 AP에 더해진다 | passive | 공격시 | ∅ | self | set_stats | hp=1;ap=+(공격 전 HP-1) | this_attack | high | 광분공격 설명

### X03316 | 고대시간 | 마법 | 카드 1장
- 효과문: 턴의 일의자리수로 / 적군 전체의 공방을 각각 / 단계별 감소시킨다.
- 능력_규칙설명: ▶ 단계별데미지 : 데미지만큼 해당 수치를 단계별 감소.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 턴의 일의자리수로 / 적군 전체의 공방을 각각 / 단계별 감소시킨다 | activated | ∅ | ∅ | all_enemies | deal_damage | damage=턴 수 일의 자리 숫자;stats=AP/DP;type=단계별 | instant | high | ∅

### X03321 | 그랜드크로스 | 마법 | 카드 1장
- 효과문: 아군 1 HP=1 이 되고 감소 / 된수치만큼 적군유닛 1,2,3 / 각각 방/체 단계별데미지
- 능력_규칙설명: ▶ 단계별데미지 : 데미지만큼 방체 단계별 감소, DP 수치 따라 데미지 가감.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 아군 1 HP=1 이 되고 | activated | ∅ | ∅ | ally_field_unit_1 | set_stats | hp=1 | instant | high | ∅
  - r2 | 감소 / 된수치만큼 적군유닛 1,2,3 / 각각 방/체 단계별데미지 | activated | ∅ | ∅ | other | deal_damage | damage=아군1 감소 HP;type=방체 단계별;targets=적 유닛1,2,3 | instant | high | ∅

### X03331 | 깊은함정 | 마법 | 카드 1장
- 효과문: 적군 야수 능력 HP-3 / 그 외 적군 HP-1 / 남은 숲유솔 5개 이상이면 / 아군핸드 "깊은함정" 생성
- 능력_규칙설명: ▶ 숲유소울5 필요, 무소울은 상관 없음.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 적군 야수 능력 HP-3 | activated | ∅ | ∅ | all_enemies | modify_stats | hp=-3;target_ability=야수 | n_turns:1 | high | 기간정리1210:R2/Q3
  - r2 | 그 외 적군 HP-1 | activated | ∅ | ∅ | all_enemies | modify_stats | hp=-1;target_ability=야수 제외 | n_turns:1 | high | 기간정리1210:R2/Q3
  - r3 | 남은 숲유솔 5개 이상이면 / 아군핸드 "깊은함정" 생성 | activated | 남은 숲유소울 ≥ 5 | ∅ | ally_hand_all | create_card | card=깊은함정;count=1 | instant | high | 무소울 조건 없음

### X03334 | 강매 | 마법 | 카드 1장
- 효과문: 아군 핸드 지형1을 적군 / 핸드로 이동후 적군 전체의 / 코인을 없앤다.
- 능력_규칙설명: ▶ 적 핸드 빈공간이 있어야 이동.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 아군 핸드 지형1을 적군 / 핸드로 이동 | activated | ∅ | ∅ | other | move_card | card=아군 핸드 지형1;destination=적군 핸드 | instant | high | 적 핸드 빈 공간 필요
  - r2 | 적군 전체의 / 코인을 없앤다 | activated | ∅ | ∅ | all_enemies | modify_coin | coin=0 | instant | high | ∅

### X03335 | 군수물자탈취 | 마법 | 카드 1장
- 효과문: 상대 소각장 맨위 아이템 / 1 을 아군 필드유닛 1에게 / 장착한다.
- 능력_규칙설명: ▶ 소각장에 위치한 아이템을 원래의 능력치로 이용합니다.(기호제외)
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 상대 소각장 맨위 아이템 / 1 을 아군 필드유닛 1에게 / 장착한다 | activated | ∅ | ∅ | ally_field_unit_1 | equip_rule | item=상대 소각장 맨 위 아이템1 | while_equipped | high | 소각장 아이템은 원래 능력치로 이용(기호 제외)

### X03338 | 매직랜더링 | 마법 | 카드 1장
- 효과문: 적 필드마법 1의 레벨 절반 / (내림)만큼 아군 백필드 대 / 지속성 지형 파괴 후 적 필 / 드 마법1을 파괴.
- 능력_규칙설명: ▶ 아군 백필드 대지속성 지형 1이상 필요. / ▶ 아군 백필드 지형 수가 부족하면 발동하지 않음.(지형파괴 안됨)
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 적 필드마법 1의 레벨 절반 / (내림)만큼 아군 백필드 대 / 지속성 지형 파괴 후 | activated | 아군 백필드 대지속성 지형 수 충분 | ∅ | other | destroy | count=floor(적 필드 마법1 레벨/2);target=아군 백필드 대지속성 지형 | instant | high | ∅
  - r2 | 적 필 / 드 마법1을 파괴 | activated | 아군 백필드 대지속성 지형 수 충분 | ∅ | enemy_field_unit_1 | destroy | target=적 필드 마법1 | instant | high | ∅

### X03339 | 가뭄 | 마법 | 카드 1장
- 효과문: 아군 지형수보다 적군 지형 / 수가 많을때 (적군지형수 - / 아군 지형수) 만큼 적군 / 다음턴 무소을 감소시킨다.
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 아군 지형수보다 적군 지형 / 수가 많을때 (적군지형수 - / 아군 지형수) 만큼 적군 / 다음턴 무소을 감소시킨다 | turn_start | 적군 지형 수 > 아군 지형 수 | ∅ | enemy_player | generate_soul | neutral_soul=-(적군 지형 수-아군 지형 수) | instant | high | ∅

### X03341 | 소울컨트롤 | 마법 | 카드 1장
- 효과문: 상대 남은 소울만큼 / 아군 다음턴 빛소울 생성
- 능력_규칙설명: ▶ 상대 남은 무소울만큼 아군 다음턴 빛소울 생성. / ▶ 빛소울1 : 빛유소울1 + 무소울1 (유소울과 무소울 모두 생성).
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 상대 남은 소울만큼 / 아군 다음턴 빛소울 생성 | turn_start | ∅ | ∅ | own_player | generate_soul | light_soul=상대 남은 무소울 수 | instant | high | 규칙 설명상 상대 남은 무소울 기준

### X03342 | 신의외침 | 마법 | 카드 1장
- 효과문: 적군 유닛 1의 카드이름수 / 만큼 적군1 방/체 단계별 / 데미지
- 능력_규칙설명: ▶ 단계별데미지 : 최대 0까지씩 방체 단계별 감소, DP 수치 따라 데미지 가감.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 적군 유닛 1의 카드이름수 / 만큼 적군1 방/체 단계별 / 데미지 | activated | ∅ | ∅ | enemy_field_unit_1 | deal_damage | damage=적군 유닛1 카드 이름 글자 수;type=방체 단계별 | instant | high | ∅

### X03344 | 플레어윈드 | 마법 | 카드 1장
- 효과문: 아군 백필드 생성 유소울 / 이 모두 불소울이면 적 필 / 드 유닛 전체에게 각각 방 / 체 단계별 데미지 4. / ※ 발동시 아군 남은 무소 / 울이 적 남은 무소울보다 / 많으면 데미지 수치 +1
- 능력_규칙설명: ※ 생성 유소울 관련 : 아군 백필드의 생성 유소울을 체크합니다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 아군 백필드 생성 유소울 / 이 모두 불소울이면 적 필 / 드 유닛 전체에게 각각 방 / 체 단계별 데미지 4 | activated | 아군 백필드 생성 유소울 전체가 불소울 | ∅ | all_enemies | deal_damage | damage=4;type=방체 단계별 | instant | high | ∅
  - r2 | 아군 남은 무소 / 울이 적 남은 무소울보다 / 많으면 데미지 수치 +1 | activated | 아군 남은 무소울 > 적 남은 무소울 | ∅ | all_enemies | add_bonus_damage | damage=+1 | instant | high | ∅

### X03346 | 자연의반격 | 마법 | 카드 1장
- 효과문: 아군 적군 필드 유닛을 서 / 로 비교하여 유닛 수가 같 / 거나 적은 수치의 2배만큼 / 적 필드 유닛 전체에게 각 / 각 HP 데미지를 주고, 적 / 필드 유닛 수가 3이상이면 / 아군 LP를 1 감소시킨다.
- 능력_규칙설명: ▶ 아군 적군 적은 유닛 수 ×2 만큼 적 필드 유닛 HP 데미지.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 아군 적군 필드 유닛을 서 / 로 비교하여 유닛 수가 같 / 거나 적은 수치의 2배만큼 / 적 필드 유닛 전체에게 각 / 각 HP 데미지 | activated | ∅ | ∅ | all_enemies | deal_damage | hp=2×min(아군 필드 유닛 수,적군 필드 유닛 수) | instant | high | ∅
  - r2 | 적 / 필드 유닛 수가 3이상이면 / 아군 LP를 1 감소시킨다 | activated | 적 필드 유닛 수 ≥ 3 | ∅ | own_player | other | LP=-1 | instant | high | LP는 Land Point

### X03347 | 워커맨드 | 마법 | 카드 1장
- 효과문: 아군필드유닛전체를 아군 / 핸드 왼쪽 유닛 부터 각각 / 이동, 이동된 필드 유닛 / 공 / 체 1씩 증가시킨다.
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 아군필드유닛전체를 아군 / 핸드 왼쪽 유닛 부터 각각 / 이동 | activated | ∅ | ∅ | ally_hand_all | move_card | targets=아군 필드 유닛 전체;destination=아군 핸드;order=왼쪽부터 | instant | high | ∅
  - r2 | 이동된 필드 유닛 / 공 / 체 1씩 증가시킨다 | activated | ∅ | ∅ | ally_hand_all | modify_stats | ap=+1;hp=+1 | hand_then_1turn | high | 기간정리1210:R2/Q3; 기간정리1210:핸드 유닛 규칙(사용자 확인)

### X03348 | 뒤엉킨늪 | 마법 | 카드 1장
- 효과문: 적 필드 유닛 수만큼 적 필 / 드 유닛 전체 공방체를 각 / 각 감소시키고 마법 발동시 / 아군 백필드 지형수가 8이 / 상이면 LP를 1 감소시킨다.
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 적 필드 유닛 수만큼 적 필 / 드 유닛 전체 공방체를 각 / 각 감소시키고 | activated | ∅ | ∅ | all_enemies | modify_stats | ap=-(적 필드 유닛 수);dp=-(적 필드 유닛 수);hp=-(적 필드 유닛 수) | n_turns:1 | high | 기간정리1210:R2/Q3
  - r2 | 마법 발동시 / 아군 백필드 지형수가 8이 / 상이면 LP를 1 감소시킨다 | activated | 아군 백필드 지형 수 ≥ 8 | ∅ | own_player | other | LP=-1 | instant | high | LP는 Land Point
