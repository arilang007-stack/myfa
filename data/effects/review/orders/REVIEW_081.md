# REVIEW_081 — 효과 11개 재검수 (X08032 ~ X08047, 종류: 유닛)

이 작업은 **이미 만들어진 효과 표를 원문과 다시 대조해 틀린 곳을 찾는 일**이다. 새로 분류하는 일이 아니다. 이전 맥락은 없다고 생각하고 아래 순서를 **번호대로** 따른다.

## 순서
1. **`data/effects/review/REVIEW_RULES.md`를 끝까지 읽는다.** 판정 기준·오류 유형·출력 형식이 거기 있다. (읽지 않고 시작하면 결과를 쓸 수 없다.)
2. **`data/effects/orders/LITE_RULES.md`를 끝까지 읽는다.** 허용 값(trigger/target/operation/duration)과 확정 규칙이 거기 있다.
3. 이 파일 아래의 ID 블록을 **위에서부터 하나씩** 읽는다. 블록마다 REVIEW_RULES 3장의 순서(원문 조각 나누기 → 조각마다 대응 줄 찾기 → 줄 점검 → 판정)를 **실제로 수행**한다. 코드·키워드 검색으로 자동 판정하지 않는다.
4. ID마다 판정 한 줄을 `data/effects/review/results/REVIEW_081_verdict.csv`에 쓴다 (OK / FIX / ASK).
5. FIX인 ID는 **그 ID의 줄 전체를 고친 버전**으로 `data/effects/review/results/REVIEW_081_fixrows.csv`에 쓴다 (12열 표준 형식, REVIEW_RULES 6장).
6. 제출 전에 REVIEW_RULES 8장의 자체 점검을 한다.
7. `data/effects/PROGRESS.md` 맨 아래에 한 줄 추가하고, 작업 브랜치 `chatgpt-workspace`에만 저장한다(`main`은 읽기 전용). 그다음 **멈추고** 보고한다. 다음 주문서는 사용자가 지시할 때만 시작한다.

- 결과 파일 1: `data/effects/review/results/REVIEW_081_verdict.csv`
- 결과 파일 2: `data/effects/review/results/REVIEW_081_fixrows.csv` (FIX가 하나도 없으면 헤더만 있는 파일)
- 보고 형식(한 줄): `REVIEW_081 완료. ID 11/11, OK a / FIX b / ASK c, 불확실: X0….`
- 이 파일에 있는 ID만 다룬다. 다른 ID·다른 파일의 내용을 가져와 섞지 않는다.

## 줄 표기법
현재 줄은 `r번호 | source_span | trigger | condition | cost | target | operation | value | duration | confidence | note` 순서다. `∅`는 빈칸이다. 원문의 `/`는 카드 위 줄바꿈 자리이므로 문장을 이어서 읽는다.

---

### X08032 | 하북의영웅 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 공포공격 : 자신보다 낮거나 같은 레벨을 공격시 자신의 AP+1. / ★ 만부부당 상태 : 필드 존재시, 소환시와 매턴마다 적 필드 최고랭크 유닛1에 랭크결박 상태 1턴 부여. / ★ 랭크결박 상태 : 상태 부여된 유닛의 랭크에 따라 AP 감소 후 일반공격기술 부여. / N랭크, 랭크없음 : AP 감소없음. / C랭크 : AP-1. / B랭크 : AP-2. / A랭크 : AP-3. / S랭크 : AP-4.
- 특수기술: 공포공격
- 현재 줄(검토 대상):
  - r1 | 자신보다 낮거나 같은 레벨을 공격시 자신의 AP+1 | on_attack | 상대 레벨 ≤ 자신 레벨 | ∅ | self | add_bonus_damage | 1 | this_attack | high | 공포공격.
  - r2 | 소환시와 매턴마다 적 필드 최고랭크 유닛1에 랭크결박 상태 1턴 부여. | on_summon | 적 필드 최고랭크 유닛 존재 | ∅ | other | apply_status | status=랭크결박 | n_turns:1 | high | 적 필드 최고 랭크 유닛을 동적으로 선택하며 고정 1번 슬롯이 아님.
  - r3 | 매턴마다 적 필드 최고랭크 유닛1에 랭크결박 상태 1턴 부여. | turn_start | 자신이 필드에 존재; 적 필드 최고랭크 유닛 존재 | ∅ | other | apply_status | status=랭크결박 | n_turns:1 | high | 적 필드 최고 랭크 유닛을 동적으로 선택하며 고정 1번 슬롯이 아님.
  - r4 | C랭크 : AP-1. | on_status_start | 상태=랭크결박; 대상 랭크=C랭크 | ∅ | opponent | modify_stats | ap=-1 | n_turns:1 | high | 랭크결박 상태의 랭크별 AP 감소량.
  - r5 | B랭크 : AP-2. | on_status_start | 상태=랭크결박; 대상 랭크=B랭크 | ∅ | opponent | modify_stats | ap=-2 | n_turns:1 | high | 랭크결박 상태의 랭크별 AP 감소량.
  - r6 | A랭크 : AP-3. | on_status_start | 상태=랭크결박; 대상 랭크=A랭크 | ∅ | opponent | modify_stats | ap=-3 | n_turns:1 | high | 랭크결박 상태의 랭크별 AP 감소량.
  - r7 | S랭크 : AP-4. | on_status_start | 상태=랭크결박; 대상 랭크=S랭크 | ∅ | opponent | modify_stats | ap=-4 | n_turns:1 | high | 랭크결박 상태의 랭크별 AP 감소량.
  - r8 | 일반공격기술 부여 | on_status_start | 상태=랭크결박 | ∅ | opponent | grant_skill | skill=일반공격 | n_turns:1 | high | 랭크와 무관하게 부여되는 기술.

### X08033 | 위의명장 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 장거리공격 : AP1 이상으로 공격시 상대에게 데미지를 주면 반격받지 않는다. / ★ 일당백 상태 : 필드 소환시 적 필드 최고랭크 유닛1에 랭크결박 상태 3턴 부여.(소환과 동시에 상태해제되며 효과가 발동합니다.) / ★ 랭크결박 상태 : 상태 부여된 유닛의 랭크에 따라 AP 감소 후 일반공격기술 부여. / N랭크, 랭크없음 : AP 감소없음. / C랭크 : AP-1. / B랭크 : AP-2. / A랭크 : AP-3. / S랭크 : AP-4.
- 특수기술: 장거리공격
- 현재 줄(검토 대상):
  - r1 | AP1 이상으로 공격시 상대에게 데미지를 주면 반격받지 않는다. | on_attack | AP ≥ 1; 상대에게 데미지를 줌 | ∅ | opponent | no_counterattack | ∅ | this_attack | high | 장거리공격.
  - r2 | 필드 소환시 적 필드 최고랭크 유닛1에 랭크결박 상태 3턴 부여. | on_summon | 적 필드 최고랭크 유닛 존재 | ∅ | other | apply_status | status=랭크결박 | n_turns:3 | high | 적 필드 최고 랭크 유닛을 동적으로 선택하며 고정 1번 슬롯이 아님.
  - r3 | C랭크 : AP-1. | on_status_start | 상태=랭크결박; 대상 랭크=C랭크 | ∅ | opponent | modify_stats | ap=-1 | n_turns:3 | high | 랭크결박 상태의 랭크별 AP 감소량.
  - r4 | B랭크 : AP-2. | on_status_start | 상태=랭크결박; 대상 랭크=B랭크 | ∅ | opponent | modify_stats | ap=-2 | n_turns:3 | high | 랭크결박 상태의 랭크별 AP 감소량.
  - r5 | A랭크 : AP-3. | on_status_start | 상태=랭크결박; 대상 랭크=A랭크 | ∅ | opponent | modify_stats | ap=-3 | n_turns:3 | high | 랭크결박 상태의 랭크별 AP 감소량.
  - r6 | S랭크 : AP-4. | on_status_start | 상태=랭크결박; 대상 랭크=S랭크 | ∅ | opponent | modify_stats | ap=-4 | n_turns:3 | high | 랭크결박 상태의 랭크별 AP 감소량.
  - r7 | 일반공격기술 부여 | on_status_start | 상태=랭크결박 | ∅ | opponent | grant_skill | skill=일반공격 | n_turns:3 | high | 랭크와 무관하게 부여되는 기술.

### X08034 | 위의명장 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 기술감지 : AP 1이상으로 공격시, 적 유닛이 일반공격 유닛이 아닐 경우 +1추가 데미지. / ★ 만부부당 상태 : 필드 존재시, 소환시와 매턴마다 적 필드 최고랭크 유닛1에 랭크결박 상태 1턴 부여. / ★ 랭크결박 상태 : 상태가 적용되어 있는 유닛의 랭크에 따라 AP 감소 후 일반공격기술 부여. / N랭크, 랭크없음 : AP 감소없음. / C랭크 : AP-1. / B랭크 : AP-2. / A랭크 : AP-3. / S랭크 : AP-4.
- 특수기술: 기술감지
- 현재 줄(검토 대상):
  - r1 | AP 1이상으로 공격시, 적 유닛이 일반공격 유닛이 아닐 경우 +1추가 데미지. | on_attack | AP ≥ 1; 적 유닛이 일반공격 유닛이 아님 | ∅ | opponent | add_bonus_damage | 1 | this_attack | high | 기술감지.
  - r2 | 소환시 | on_summon | 적 필드 최고랭크 유닛 존재 | ∅ | other | apply_status | status=랭크결박 | n_turns:1 | high | 적 필드 최고 랭크 유닛을 동적으로 선택하며 고정 1번 슬롯이 아님.
  - r3 | 매턴마다 | turn_start | 자신이 필드에 존재; 적 필드 최고랭크 유닛 존재 | ∅ | other | apply_status | status=랭크결박 | n_turns:1 | high | 적 필드 최고 랭크 유닛을 동적으로 선택하며 고정 1번 슬롯이 아님.
  - r4 | C랭크 : AP-1. | on_status_start | 상태=랭크결박; 대상 랭크=C랭크 | ∅ | opponent | modify_stats | ap=-1 | n_turns:1 | high | 랭크결박 상태의 랭크별 AP 감소량.
  - r5 | B랭크 : AP-2. | on_status_start | 상태=랭크결박; 대상 랭크=B랭크 | ∅ | opponent | modify_stats | ap=-2 | n_turns:1 | high | 랭크결박 상태의 랭크별 AP 감소량.
  - r6 | A랭크 : AP-3. | on_status_start | 상태=랭크결박; 대상 랭크=A랭크 | ∅ | opponent | modify_stats | ap=-3 | n_turns:1 | high | 랭크결박 상태의 랭크별 AP 감소량.
  - r7 | S랭크 : AP-4. | on_status_start | 상태=랭크결박; 대상 랭크=S랭크 | ∅ | opponent | modify_stats | ap=-4 | n_turns:1 | high | 랭크결박 상태의 랭크별 AP 감소량.
  - r8 | 일반공격기술 부여 | on_status_start | 상태=랭크결박 | ∅ | opponent | grant_skill | skill=일반공격 | n_turns:1 | high | 랭크와 무관하게 부여되는 기술.

### X08036 | 촉의명장 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 공포공격 : 자신보다 낮거나 같은 레벨을 공격시 자신의 AP+1. / ★ 만부부당 상태 : 필드 존재시, 소환시와 매턴마다 적 필드 최고랭크 유닛1에 랭크결박 상태 1턴 부여. / ★ 랭크결박 상태 : 상태가 적용되어 있는 유닛의 랭크에 따라 AP 감소 후 일반공격기술 부여. / N랭크, 랭크없음 : AP 감소없음. / C랭크 : AP-1. / B랭크 : AP-2. / A랭크 : AP-3. / S랭크 : AP-4.
- 특수기술: 공포공격
- 현재 줄(검토 대상):
  - r1 | 자신보다 낮거나 같은 레벨을 공격시 자신의 AP+1. | on_attack | 상대 레벨 ≤ 자신 레벨 | ∅ | opponent | add_bonus_damage | 1 | this_attack | high | 공포공격.
  - r2 | 소환시 | on_summon | 적 필드 최고랭크 유닛 존재 | ∅ | other | apply_status | status=랭크결박 | n_turns:1 | high | 적 필드 최고 랭크 유닛을 동적으로 선택하며 고정 1번 슬롯이 아님.
  - r3 | 매턴마다 | turn_start | 자신이 필드에 존재; 적 필드 최고랭크 유닛 존재 | ∅ | other | apply_status | status=랭크결박 | n_turns:1 | high | 적 필드 최고 랭크 유닛을 동적으로 선택하며 고정 1번 슬롯이 아님.
  - r4 | C랭크 : AP-1. | on_status_start | 상태=랭크결박; 대상 랭크=C랭크 | ∅ | opponent | modify_stats | ap=-1 | n_turns:1 | high | 랭크결박 상태의 랭크별 AP 감소량.
  - r5 | B랭크 : AP-2. | on_status_start | 상태=랭크결박; 대상 랭크=B랭크 | ∅ | opponent | modify_stats | ap=-2 | n_turns:1 | high | 랭크결박 상태의 랭크별 AP 감소량.
  - r6 | A랭크 : AP-3. | on_status_start | 상태=랭크결박; 대상 랭크=A랭크 | ∅ | opponent | modify_stats | ap=-3 | n_turns:1 | high | 랭크결박 상태의 랭크별 AP 감소량.
  - r7 | S랭크 : AP-4. | on_status_start | 상태=랭크결박; 대상 랭크=S랭크 | ∅ | opponent | modify_stats | ap=-4 | n_turns:1 | high | 랭크결박 상태의 랭크별 AP 감소량.
  - r8 | 일반공격기술 부여 | on_status_start | 상태=랭크결박 | ∅ | opponent | grant_skill | skill=일반공격 | n_turns:1 | high | 랭크와 무관하게 부여되는 기술.

### X08037 | 촉한의영웅 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 기술봉쇄 : AP1 이상으로 공격시 상대의 특수기술이 일반기술로 바뀐다. / ★ 일당백 상태 : 필드 소환시 적 필드 최고랭크 유닛1에 랭크결박 상태 3턴 부여.(소환과 동시에 상태해제되며 효과가 발동합니다.) / ★ 랭크결박 상태 : 상태 부여된 유닛의 랭크에 따라 AP 감소 후 일반공격기술 부여. / N랭크, 랭크없음 : AP 감소없음. / C랭크 : AP-1. / B랭크 : AP-2. / A랭크 : AP-3. / S랭크 : AP-4.
- 특수기술: 기술봉쇄
- 현재 줄(검토 대상):
  - r1 | AP1 이상으로 공격시 상대의 특수기술이 일반기술로 바뀐다. | on_attack | AP ≥ 1 | ∅ | opponent | replace_skill | skill=일반기술 | n_turns:1 | high | 기술봉쇄.
  - r2 | 필드 소환시 적 필드 최고랭크 유닛1에 랭크결박 상태 3턴 부여. | on_summon | 적 필드 최고랭크 유닛 존재 | ∅ | other | apply_status | status=랭크결박 | n_turns:3 | high | 적 필드 최고 랭크 유닛을 동적으로 선택하며 고정 1번 슬롯이 아님.
  - r3 | C랭크 : AP-1. | on_status_start | 상태=랭크결박; 대상 랭크=C랭크 | ∅ | opponent | modify_stats | ap=-1 | n_turns:3 | high | 랭크결박 상태의 랭크별 AP 감소량.
  - r4 | B랭크 : AP-2. | on_status_start | 상태=랭크결박; 대상 랭크=B랭크 | ∅ | opponent | modify_stats | ap=-2 | n_turns:3 | high | 랭크결박 상태의 랭크별 AP 감소량.
  - r5 | A랭크 : AP-3. | on_status_start | 상태=랭크결박; 대상 랭크=A랭크 | ∅ | opponent | modify_stats | ap=-3 | n_turns:3 | high | 랭크결박 상태의 랭크별 AP 감소량.
  - r6 | S랭크 : AP-4. | on_status_start | 상태=랭크결박; 대상 랭크=S랭크 | ∅ | opponent | modify_stats | ap=-4 | n_turns:3 | high | 랭크결박 상태의 랭크별 AP 감소량.
  - r7 | 일반공격기술 부여 | on_status_start | 상태=랭크결박 | ∅ | opponent | grant_skill | skill=일반공격 | n_turns:3 | high | 랭크와 무관하게 부여되는 기술.

### X08038 | 촉한의영웅 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 매료공격 : 공격시 상대에게 데미지를 주지 못한 경우 상대 AP=0. / ★ 만부부당 상태 : 필드 존재시, 소환시와 매턴마다 적 필드 최고랭크 유닛1에 랭크결박 상태 1턴 부여. / ★ 랭크결박 상태 : 상태 부여된 유닛의 랭크에 따라 AP 감소 후 일반공격기술 부여. / N랭크, 랭크없음 : AP 감소없음. / C랭크 : AP-1. / B랭크 : AP-2. / A랭크 : AP-3. / S랭크 : AP-4.
- 특수기술: 매료공격
- 현재 줄(검토 대상):
  - r1 | 공격시 상대에게 데미지를 주지 못한 경우 상대 AP=0. | on_attack | 공격 결과 상대에게 데미지를 주지 못함 | ∅ | opponent | set_stats | ap=0 | n_turns:1 | high | 매료공격.
  - r2 | 소환시 | on_summon | 적 필드 최고랭크 유닛 존재 | ∅ | other | apply_status | status=랭크결박 | n_turns:1 | high | 적 필드 최고 랭크 유닛을 동적으로 선택하며 고정 1번 슬롯이 아님.
  - r3 | 매턴마다 | turn_start | 자신이 필드에 존재; 적 필드 최고랭크 유닛 존재 | ∅ | other | apply_status | status=랭크결박 | n_turns:1 | high | 적 필드 최고 랭크 유닛을 동적으로 선택하며 고정 1번 슬롯이 아님.
  - r4 | C랭크 : AP-1. | on_status_start | 상태=랭크결박; 대상 랭크=C랭크 | ∅ | opponent | modify_stats | ap=-1 | n_turns:1 | high | 랭크결박 상태의 랭크별 AP 감소량.
  - r5 | B랭크 : AP-2. | on_status_start | 상태=랭크결박; 대상 랭크=B랭크 | ∅ | opponent | modify_stats | ap=-2 | n_turns:1 | high | 랭크결박 상태의 랭크별 AP 감소량.
  - r6 | A랭크 : AP-3. | on_status_start | 상태=랭크결박; 대상 랭크=A랭크 | ∅ | opponent | modify_stats | ap=-3 | n_turns:1 | high | 랭크결박 상태의 랭크별 AP 감소량.
  - r7 | S랭크 : AP-4. | on_status_start | 상태=랭크결박; 대상 랭크=S랭크 | ∅ | opponent | modify_stats | ap=-4 | n_turns:1 | high | 랭크결박 상태의 랭크별 AP 감소량.
  - r8 | 일반공격기술 부여 | on_status_start | 상태=랭크결박 | ∅ | opponent | grant_skill | skill=일반공격 | n_turns:1 | high | 랭크와 무관하게 부여되는 기술.

### X08039 | 야심찬군웅 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 광분공격 : 공격시 자신의 HP=1, 감소한 HP가 AP에 더해진다.(추가데미지) / ★ 일당백 상태 : 필드 소환시 적 필드 최고랭크 유닛1에 랭크결박 상태 3턴 부여.(소환과 동시에 상태해제되며 효과가 발동합니다.) / ★ 랭크결박 상태 : 상태 부여된 유닛의 랭크에 따라 AP 감소 후 일반공격기술 부여. / N랭크, 랭크없음 : AP 감소없음. / C랭크 : AP-1. / B랭크 : AP-2. / A랭크 : AP-3. / S랭크 : AP-4.
- 특수기술: 광분공격
- 현재 줄(검토 대상):
  - r1 | 공격시 자신의 HP=1, 감소한 HP가 AP에 더해진다.(추가데미지) | on_attack | ∅ | ∅ | opponent | add_bonus_damage | bonus_damage=기존 HP-1 | this_attack | high | 광분공격.
  - r2 | 필드 소환시 적 필드 최고랭크 유닛1에 랭크결박 상태 3턴 부여. | on_summon | 적 필드 최고랭크 유닛 존재 | ∅ | other | apply_status | status=랭크결박 | n_turns:3 | high | 적 필드 최고 랭크 유닛을 동적으로 선택하며 고정 1번 슬롯이 아님.
  - r3 | C랭크 : AP-1. | on_status_start | 상태=랭크결박; 대상 랭크=C랭크 | ∅ | opponent | modify_stats | ap=-1 | n_turns:3 | high | 랭크결박 상태의 랭크별 AP 감소량.
  - r4 | B랭크 : AP-2. | on_status_start | 상태=랭크결박; 대상 랭크=B랭크 | ∅ | opponent | modify_stats | ap=-2 | n_turns:3 | high | 랭크결박 상태의 랭크별 AP 감소량.
  - r5 | A랭크 : AP-3. | on_status_start | 상태=랭크결박; 대상 랭크=A랭크 | ∅ | opponent | modify_stats | ap=-3 | n_turns:3 | high | 랭크결박 상태의 랭크별 AP 감소량.
  - r6 | S랭크 : AP-4. | on_status_start | 상태=랭크결박; 대상 랭크=S랭크 | ∅ | opponent | modify_stats | ap=-4 | n_turns:3 | high | 랭크결박 상태의 랭크별 AP 감소량.
  - r7 | 일반공격기술 부여 | on_status_start | 상태=랭크결박 | ∅ | opponent | grant_skill | skill=일반공격 | n_turns:3 | high | 랭크와 무관하게 부여되는 기술.

### X08041 | 동오의영웅 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 약탈공격 : AP 1이상으로 공격시, 자신과 상대의 코인 수 차이만큼 추가데미지. / ★ 일당백 상태 : 필드 소환시 적 필드 최고랭크 유닛1에 랭크결박 상태 3턴 부여.(소환과 동시에 상태해제되며 효과가 발동합니다.) / ★ 랭크결박 상태 : 상태 부여된 유닛의 랭크에 따라 AP 감소 후 일반공격기술 부여. / N랭크, 랭크없음 : AP 감소없음. / C랭크 : AP-1. / B랭크 : AP-2. / A랭크 : AP-3. / S랭크 : AP-4.
- 특수기술: 약탈공격
- 현재 줄(검토 대상):
  - r1 | AP 1이상으로 공격시, 자신과 상대의 코인 수 차이만큼 추가데미지. | on_attack | AP ≥ 1 | ∅ | opponent | add_bonus_damage | abs(자신 코인 수-상대 코인 수) | this_attack | high | 사용자 확정 절댓값 규칙 적용.
  - r2 | 소환시 적 필드 최고랭크 유닛1에 랭크결박 상태 3턴 부여. | on_summon | 적 필드 최고랭크 유닛 존재 | ∅ | other | apply_status | status=랭크결박 | n_turns:3 | high | 적 필드 최고 랭크 유닛 1을 동적으로 선택. 고정 첫 슬롯과 다르므로 other.
  - r3 | C랭크 : AP-1. | on_status_start | 상태=랭크결박; 대상 랭크=C랭크 | ∅ | opponent | modify_stats | ap=-1 | n_turns:3 | high | 랭크별 AP 감소.
  - r4 | B랭크 : AP-2. | on_status_start | 상태=랭크결박; 대상 랭크=B랭크 | ∅ | opponent | modify_stats | ap=-2 | n_turns:3 | high | 랭크별 AP 감소.
  - r5 | A랭크 : AP-3. | on_status_start | 상태=랭크결박; 대상 랭크=A랭크 | ∅ | opponent | modify_stats | ap=-3 | n_turns:3 | high | 랭크별 AP 감소.
  - r6 | S랭크 : AP-4. | on_status_start | 상태=랭크결박; 대상 랭크=S랭크 | ∅ | opponent | modify_stats | ap=-4 | n_turns:3 | high | 랭크별 AP 감소.
  - r7 | 일반공격기술 부여 | on_status_start | 상태=랭크결박 | ∅ | opponent | grant_skill | skill=일반공격 | n_turns:3 | high | 모든 랭크에 일반공격 기술 부여.

### X08042 | 동오의영웅 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 방어지원 : AP 1이상으로 공격시, 자신을 제외한 아군 필드 유닛 수=DP가 된다. / ★ 만부부당 상태 : 필드 존재시, 소환시와 매턴마다 적 필드 최고랭크 유닛1에 랭크결박 상태 1턴 부여. / ★ 랭크결박 상태 : 상태 부여된 유닛의 랭크에 따라 AP 감소 후 일반공격기술 부여. / N랭크, 랭크없음 : AP 감소없음. / C랭크 : AP-1. / B랭크 : AP-2. / A랭크 : AP-3. / S랭크 : AP-4.
- 특수기술: 방어지원
- 현재 줄(검토 대상):
  - r1 | AP 1이상으로 공격시, 자신을 제외한 아군 필드 유닛 수=DP가 된다. | on_attack | AP ≥ 1 | ∅ | self | set_stats | dp=자신을 제외한 아군 필드 유닛 수 | n_turns:1 | high | 방어지원.
  - r2 | 소환시와 매턴마다 적 필드 최고랭크 유닛1에 랭크결박 상태 1턴 부여. | on_summon | 적 필드 최고랭크 유닛 존재 | ∅ | other | apply_status | status=랭크결박 | n_turns:1 | high | 적 필드 최고 랭크 유닛 1을 동적으로 선택. 고정 첫 슬롯과 다르므로 other.
  - r3 | 매턴마다 적 필드 최고랭크 유닛1에 랭크결박 상태 1턴 부여. | turn_start | 자신이 필드에 존재; 적 필드 최고랭크 유닛 존재 | ∅ | other | apply_status | status=랭크결박 | n_turns:1 | high | 적 필드 최고 랭크 유닛 1을 동적으로 선택. 고정 첫 슬롯과 다르므로 other.
  - r4 | C랭크 : AP-1. | on_status_start | 상태=랭크결박; 대상 랭크=C랭크 | ∅ | opponent | modify_stats | ap=-1 | n_turns:1 | high | 랭크별 AP 감소.
  - r5 | B랭크 : AP-2. | on_status_start | 상태=랭크결박; 대상 랭크=B랭크 | ∅ | opponent | modify_stats | ap=-2 | n_turns:1 | high | 랭크별 AP 감소.
  - r6 | A랭크 : AP-3. | on_status_start | 상태=랭크결박; 대상 랭크=A랭크 | ∅ | opponent | modify_stats | ap=-3 | n_turns:1 | high | 랭크별 AP 감소.
  - r7 | S랭크 : AP-4. | on_status_start | 상태=랭크결박; 대상 랭크=S랭크 | ∅ | opponent | modify_stats | ap=-4 | n_turns:1 | high | 랭크별 AP 감소.
  - r8 | 일반공격기술 부여 | on_status_start | 상태=랭크결박 | ∅ | opponent | grant_skill | skill=일반공격 | n_turns:1 | high | 모든 랭크에 일반공격 기술 부여.

### X08043 | 오크강습병 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: ▶ 소환시 아군 필드 오크 종족 최고레벨 유닛에게 리벤지 상태를 부여한다. / ★ 리벤지 상태 : 상태가 부여된 유닛의 기술을 리벤지 방어기술로 변경한다. / ★ 리벤지 : 자신 파괴시, 상대 유닛이 자신의 레벨 이하이면 함께 파괴. / ▶ 해당 유닛은 오크패잔병과 상성을 가지고 있습니다. / 오크패잔병 → 오크강습병 : AP +1. / 오크강습병 → 오크패잔병 : AP/HP +1.
- 특수기술: 리벤지
- 현재 줄(검토 대상):
  - r1 | 소환시 아군 필드 오크 종족 최고레벨 유닛에게 리벤지 상태를 부여한다. | on_summon | 아군 필드 오크 종족 유닛 존재 | ∅ | other | apply_status | status=리벤지 | n_turns:1 | high | 아군 필드 오크 종족 중 최고 레벨 유닛을 동적으로 선택.
  - r2 | 상태가 부여된 유닛의 기술을 리벤지 방어기술로 변경한다. | on_status_start | 상태=리벤지 | ∅ | self | replace_skill | skill=리벤지 방어기술 | n_turns:1 | high | 리벤지 상태 설명.
  - r3 | 자신 파괴시, 상대 유닛이 자신의 레벨 이하이면 함께 파괴. | on_destroy | 상대 유닛 레벨 ≤ 자신 레벨 | ∅ | opponent | destroy | ∅ | instant | high | 리벤지 방어기술 효과.
  - r4 | 오크패잔병 → 오크강습병 : AP +1. | passive | 상성카드=오크강습병 | ∅ | other | modify_stats | ap=+1 | while_on_field | high | 상성 방향.
  - r5 | 오크강습병 → 오크패잔병 : AP/HP +1. | passive | 상성카드=오크패잔병 | ∅ | other | modify_stats | ap=+1;hp=+1 | while_on_field | high | 상성 방향.

### X08047 | 스파이더솔져 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 하급중독공격 : AP1 이상 공격시, 상대 보유상태 없으면 하급중독 2턴부여, 있으면 공방체 1씩 감소(DP에 막힐시 공방1씩감소).▶ 상성효과 :.새끼흡혈거미 → 스파이더솔져 : AP/HP+2.스파이더솔져 → 새끼흡혈거미 : AP+2, HP+1
- 특수기술: 하급중독공격
- 현재 줄(검토 대상):
  - r1 | AP1 이상 공격시, 상대 보유상태 없으면 하급중독 2턴부여 | on_attack | AP ≥ 1; 상대가 보유상태 없음 | ∅ | opponent | apply_status | status=하급중독 | n_turns:2 | high | ∅
  - r2 | 있으면 공방체 1씩 감소 | on_attack | AP ≥ 1; 상대가 상태 보유; 공격이 DP에 막히지 않음 | ∅ | opponent | modify_stats | ap=-1;dp=-1;hp=-1 | n_turns:1 | high | 상태 보유 시 능력치 감소.
  - r3 | DP에 막힐시 공방1씩감소 | on_attack | AP ≥ 1; 상대가 상태 보유; 공격이 DP에 막힘 | ∅ | opponent | modify_stats | ap=-1;dp=-1 | n_turns:1 | high | DP에 막힌 경우 공방만 감소.
  - r4 | 새끼흡혈거미 → 스파이더솔져 : AP/HP+2. | passive | 상성카드=스파이더솔져 | ∅ | self | modify_stats | ap=+2;hp=+2 | while_on_field | high | ∅
  - r5 | 스파이더솔져 → 새끼흡혈거미 : AP+2, HP+1 | passive | 상성카드=새끼흡혈거미 | ∅ | self | modify_stats | ap=+2;hp=+1 | while_on_field | high | ∅
