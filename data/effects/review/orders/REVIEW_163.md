# REVIEW_163 — 효과 37개 재검수 (X09244 ~ X09280, 종류: 유닛)

이 작업은 **이미 만들어진 효과 표를 원문과 다시 대조해 틀린 곳을 찾는 일**이다. 새로 분류하는 일이 아니다. 이전 맥락은 없다고 생각하고 아래 순서를 **번호대로** 따른다.

## 순서
1. **`data/effects/review/REVIEW_RULES.md`를 끝까지 읽는다.** 판정 기준·오류 유형·출력 형식이 거기 있다. (읽지 않고 시작하면 결과를 쓸 수 없다.)
2. **`data/effects/orders/LITE_RULES.md`를 끝까지 읽는다.** 허용 값(trigger/target/operation/duration)과 확정 규칙이 거기 있다.
3. 이 파일 아래의 ID 블록을 **위에서부터 하나씩** 읽는다. 블록마다 REVIEW_RULES 3장의 순서(원문 조각 나누기 → 조각마다 대응 줄 찾기 → 줄 점검 → 판정)를 **실제로 수행**한다. 코드·키워드 검색으로 자동 판정하지 않는다.
4. ID마다 판정 한 줄을 `data/effects/review/results/REVIEW_163_verdict.csv`에 쓴다 (OK / FIX / ASK).
5. FIX인 ID는 **그 ID의 줄 전체를 고친 버전**으로 `data/effects/review/results/REVIEW_163_fixrows.csv`에 쓴다 (12열 표준 형식, REVIEW_RULES 6장).
6. 제출 전에 REVIEW_RULES 8장의 자체 점검을 한다.
7. `data/effects/PROGRESS.md` 맨 아래에 한 줄 추가하고, 작업 브랜치 `chatgpt-workspace`에만 저장한다(`main`은 읽기 전용). 그다음 **멈추고** 보고한다. 다음 주문서는 사용자가 지시할 때만 시작한다.

- 결과 파일 1: `data/effects/review/results/REVIEW_163_verdict.csv`
- 결과 파일 2: `data/effects/review/results/REVIEW_163_fixrows.csv` (FIX가 하나도 없으면 헤더만 있는 파일)
- 보고 형식(한 줄): `REVIEW_163 완료. ID 37/37, OK a / FIX b / ASK c, 불확실: X0….`
- 이 파일에 있는 ID만 다룬다. 다른 ID·다른 파일의 내용을 가져와 섞지 않는다.

## 줄 표기법
현재 줄은 `r번호 | source_span | trigger | condition | cost | target | operation | value | duration | confidence | note` 순서다. `∅`는 빈칸이다. 원문의 `/`는 카드 위 줄바꿈 자리이므로 문장을 이어서 읽는다.

---

### X09244 | 크립톤 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: ★ 분기공격 : AP 1 이상으로 공격시, 상대 유닛이 DP1 이상이면, AP+2/HP+1.▶ 1차강화능력 : 핸드에서 소각장으로 버릴 경우 사용가능한 무소울 1을 생성.
- 특수기술: 분기공격
- 현재 줄(검토 대상):
  - r1 | AP 1 이상으로 공격시, 상대 유닛이 DP1 이상이면, AP+2/HP+1 | on_attack | 상대 유닛이 DP1 이상 | ∅ | self | modify_stats | AP+2;HP+1 | this_attack | medium | 조건부 복합
  - r2 | 핸드에서 소각장으로 버릴 경우 사용가능한 무소울 1을 생성 | on_discard | 핸드에서 소각장으로 버릴 경우 | ∅ | own_player | generate_soul | 사용가능한 무소울 1 | instant | medium | 1차강화능력

### X09245 | 아트로 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: ★ 순화능력 : AP 1 이상으로 공격시 상대 AP가 5 이상이면 공격 후 상대 AP/DP=0.▶ 1차강화능력 : 핸드에서 소각장으로 버릴 경우 사용가능한 무소울 1을 생성.
- 특수기술: 순화능력
- 현재 줄(검토 대상):
  - r1 | AP 1 이상으로 공격시 상대 AP가 5 이상이면 공격 후 상대 AP/DP=0 | on_attack | 상대 AP가 5 이상 | ∅ | opponent | set_stats | AP=0;DP=0 | this_attack | medium | 조건부
  - r2 | 핸드에서 소각장으로 버릴 경우 사용가능한 무소울 1을 생성 | on_discard | 핸드에서 소각장으로 버릴 경우 | ∅ | own_player | generate_soul | 사용가능한 무소울 1 | instant | medium | 1차강화능력

### X09246 | 테스기아 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: ★ 마인워커스 : AP1 이상 공격시 아군 핸드 빈공간에 "드릴(○○,+3/0/0)"을, 이미 "드릴"이 있으면 "클리어키(○○,+2/0/+2)"를 생성한다,(드릴과 클리어키가 동시에 존재하면 추가 생성없음). / ★ 마인유니언 : 방어시 아군 핸드에 존재하는 드릴, 클리어키 아이템 수만큼 받는 데미지가 감소된다.(핸드 장착된 드릴, 클리어키 아이템도 포함)
- 특수기술: 일반공격
- 현재 줄(검토 대상):
  - r1 | AP1 이상 공격시 아군 핸드 빈공간에 "드릴(○○,+3/0/0)"을 | on_attack | AP≥1 | ∅ | ally_empty_slot | create_card | 드릴 생성 | instant | high | ∅
  - r2 | 이미 "드릴"이 있으면 "클리어키(○○,+2/0/+2)"를 생성한다 | on_attack | AP≥1; 핸드에 드릴 존재 | ∅ | ally_empty_slot | create_card | 클리어키 생성 | instant | medium | 조건 분기
  - r3 | 방어시 아군 핸드에 존재하는 드릴, 클리어키 아이템 수만큼 받는 데미지가 감소된다 | on_defend | ∅ | ∅ | self | reduce_damage_taken | 피해 감소=핸드 드릴·클리어키 수 | this_attack | medium | 장착된 핸드 아이템 포함

### X09247 | 무한의신수 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: ★ 업적의위엄 : 공격시 상대의 AP에 기호가 없으면 AP에 ▼기호를 영구히 부여하고, 자신의 이름과 다른 적 핸드 마법 1의 이름으로 자신의 이름을 변경시킨다. / ★ 위업달성 : 자신 파괴시 적 필드 유닛 전체 AP가 0으로 변경되고, AP에 기호가 있으면 기호를 삭제한뒤 AP를 0으로 영구히 변경시킨다.
- 특수기술: 일반공격
- 현재 줄(검토 대상):
  - r1 | 공격시 상대의 AP에 기호가 없으면 AP에 ▼기호를 영구히 부여 | on_attack | 상대 AP 기호 없음 | ∅ | opponent | set_symbol | AP에 ▼ 부여 | permanent | medium | ∅
  - r2 | 자신의 이름과 다른 적 핸드 마법 1의 이름으로 자신의 이름을 변경시킨다 | on_attack | ∅ | ∅ | self | transform_card | 이름=조건에 맞는 적 핸드 마법1 이름 | permanent | medium | 이름 변경
  - r3 | 자신 파괴시 적 필드 유닛 전체 AP가 0으로 변경되고 | on_destroy | ∅ | ∅ | all_enemies | set_attack_power | AP=0 | permanent | high | ∅
  - r4 | AP에 기호가 있으면 기호를 삭제한뒤 AP를 0으로 영구히 변경시킨다 | on_destroy | AP에 기호 있음 | ∅ | all_enemies | remove_symbol | AP 기호 삭제 | permanent | medium | 조건 분기

### X09248 | 블랙웨어울프 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: ★ 연합공격 : AP 1 이상으로 공격시, 아군 필드내 자신과 동일한 능력의 유닛수만큼 추가 데미지. / ★ 헌신방어 : 자신 파괴시 아군 필드 다음 유닛 공방체 +1.
- 특수기술: 연합공격/헌신방어
- 현재 줄(검토 대상):
  - r1 | AP 1 이상으로 공격시, 아군 필드내 자신과 동일한 능력의 유닛수만큼 추가 데미지 | on_attack | ∅ | ∅ | opponent | add_bonus_damage | 동일한 능력의 아군 유닛 수만큼 | this_attack | medium | 복합 산식
  - r2 | 자신 파괴시 아군 필드 다음 유닛 공방체 +1 | on_destroy | 자신 파괴시 | ∅ | next_ally_field_unit | modify_stats | AP+1;DP+1;HP+1 | instant | medium | 복합 수치 변화

### X09249 | 용암룡 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: ★ 화염공격 : AP 1 이상으로 공격시 상대는 DP-1, HP-1(DP에 막힐 시 무효). / ★ 헌신방어 : 자신 파괴시 아군 필드 다음 유닛 공방체 +1.
- 특수기술: 화염공격/헌신방어
- 현재 줄(검토 대상):
  - r1 | AP 1 이상으로 공격시 상대는 DP-1, HP-1(DP에 막힐 시 무효) | on_attack | DP에 막히지 않을 때 | ∅ | opponent | modify_stats | DP-1;HP-1 | this_attack | medium | 조건부
  - r2 | 자신 파괴시 아군 필드 다음 유닛 공방체 +1 | on_destroy | 자신 파괴시 | ∅ | next_ally_field_unit | modify_stats | AP+1;DP+1;HP+1 | instant | medium | 복합 수치 변화

### X09250 | 리자드소년병 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: ★ 음파공격 : AP 1 이상으로 공격시, 적군 필드 다음 유닛 AP/DP -2. / ★ 헌신방어 : 자신 파괴시 아군 필드 다음 유닛 공방체 +1.
- 특수기술: 음파공격/헌신방어
- 현재 줄(검토 대상):
  - r1 | AP 1 이상으로 공격시, 적군 필드 다음 유닛 AP/DP -2 | on_attack | ∅ | ∅ | next_enemy_field_unit | modify_stats | AP-2;DP-2 | this_attack | high | ∅
  - r2 | 자신 파괴시 아군 필드 다음 유닛 공방체 +1 | on_destroy | 자신 파괴시 | ∅ | next_ally_field_unit | modify_stats | AP+1;DP+1;HP+1 | instant | medium | 복합 수치 변화

### X09251 | 캥거루맘 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: ★ 재생능력 : 공격시 자신의 HP+1. / ★ 헌신방어 : 자신 파괴시 아군 필드 다음 유닛 공방체 +1.
- 특수기술: 재생능력/헌신방어
- 현재 줄(검토 대상):
  - r1 | 공격시 자신의 HP+1 | on_attack | ∅ | ∅ | self | modify_stats | HP+1 | this_attack | high | ∅
  - r2 | 자신 파괴시 아군 필드 다음 유닛 공방체 +1 | on_destroy | 자신 파괴시 | ∅ | next_ally_field_unit | modify_stats | AP+1;DP+1;HP+1 | instant | medium | 복합 수치 변화

### X09252 | 신들린연주자 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: ★ 관통공격 : AP 1 이상으로 공격시 상대의 DP도 깎는다. / ★ 헌신방어 : 자신 파괴시 아군 필드 다음 유닛 공방체 +1.
- 특수기술: 관통공격/헌신방어
- 현재 줄(검토 대상):
  - r1 | AP 1 이상으로 공격시 상대의 DP도 깎는다 | on_attack | ∅ | ∅ | opponent | pierce_dp | DP에도 피해 | this_attack | high | ∅
  - r2 | 자신 파괴시 아군 필드 다음 유닛 공방체 +1 | on_destroy | 자신 파괴시 | ∅ | next_ally_field_unit | modify_stats | AP+1;DP+1;HP+1 | instant | medium | 복합 수치 변화

### X09253 | 현자스핑크스 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: ★ 예측공격 : AP 1 이상 공격시, 자신의 AP와 적 AP의 홀짝이 같으면 해당 적 유닛 AP=0. / ★ 헌신방어 : 자신 파괴시 아군 필드 다음 유닛 공방체 +1.
- 특수기술: 예측공격/헌신방어
- 현재 줄(검토 대상):
  - r1 | AP 1 이상 공격시, 자신의 AP와 적 AP의 홀짝이 같으면 해당 적 유닛 AP=0 | on_attack | 자신의 AP와 적 AP의 홀짝이 같음 | ∅ | opponent | set_stats | AP=0 | this_attack | medium | 조건부
  - r2 | 자신 파괴시 아군 필드 다음 유닛 공방체 +1 | on_destroy | 자신 파괴시 | ∅ | next_ally_field_unit | modify_stats | AP+1;DP+1;HP+1 | instant | medium | 복합 수치 변화

### X09254 | 프리즘유니콘 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: ★ 순화능력 : AP 1 이상으로 공격시 상대 AP가 5 이상이면 공격 후 상대 AP/DP=0. / ★ 헌신방어 : 자신 파괴시 아군 필드 다음 유닛 공방체 +1.
- 특수기술: 순화능력/헌신방어
- 현재 줄(검토 대상):
  - r1 | AP 1 이상으로 공격시 상대 AP가 5 이상이면 공격 후 상대 AP/DP=0 | on_attack | 상대 AP가 5 이상 | ∅ | opponent | set_stats | AP=0;DP=0 | this_attack | medium | 조건부
  - r2 | 자신 파괴시 아군 필드 다음 유닛 공방체 +1 | on_destroy | 자신 파괴시 | ∅ | next_ally_field_unit | modify_stats | AP+1;DP+1;HP+1 | instant | medium | 복합 수치 변화

### X09255 | 손오공 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: ▶ 해당 유닛은 소환시 "신모공" 상태가 1턴간 부여되서 소환됩니다. / ☆ 신모공 : 소울 코스트시 자신의 킬수를 0으로 변경하고 변경된 킬 수만큼 아군 필드 빈공간에 손오공(●, 연합공격, 코인양도,3+C1/0-C1/2+C1)을 소환한다.※ 섀도우쉬프트 : ○○ - 아군 핸드 카드 1을 소각하고 소각장에 존재하는 최고레벨"손오공"카드를 핸드로 이동 시킨다. ★ 연합공격 : AP 1 이상으로 공격시, 아군 필드내 자신과 동일한 능력의 유닛수만큼 추가 데미지. / ★ 코인양도 : 자신 파괴시 아군 필드 다음 유닛 코인 1증가. / ☆ 상성효과 : 평천대성 → 손오공 : AP+1.
- 특수기술: 연합공격/코인양도
- 현재 줄(검토 대상):
  - r1 | 소울 코스트시 자신의 킬수를 0으로 변경 | on_soul_cost | ∅ | ∅ | self | reset_kill_count | 킬수=0 | instant | high | ∅
  - r2 | 변경된 킬 수만큼 아군 필드 빈공간에 손오공 | on_soul_cost | ∅ | ∅ | ally_empty_slot | summon_rule | 변경 전 킬수만큼 손오공 소환 | instant | medium | 킬수 연동
  - r3 | 아군 핸드 카드 1을 소각하고 | activated | ∅ | ∅ | ally_hand_card_one | destroy | 아군 핸드 카드 소각 | instant | high | ∅
  - r4 | 소각장에 존재하는 최고레벨"손오공"카드를 핸드로 이동 시킨다 | activated | ∅ | ∅ | ally_hand_card_one | move_card | 소각장 최고레벨 손오공을 핸드로 이동 | instant | medium | ∅
  - r5 | AP 1 이상으로 공격시, 아군 필드내 자신과 동일한 능력의 유닛수만큼 추가 데미지 | on_attack | AP≥1 | ∅ | enemy_field_unit_1 | add_bonus_damage | 추가데미지=동일 능력 아군 유닛 수 | this_attack | medium | ∅
  - r6 | 자신 파괴시 아군 필드 다음 유닛 코인 1증가 | on_destroy | ∅ | ∅ | next_ally_field_unit | modify_coin | coin=+1 | n_turns:1 | high | 기간정리1210:Q1
  - r7 | 평천대성 → 손오공 : AP+1 | passive | 상성카드=평천대성 | ∅ | self | modify_stats | AP+1 | while_on_field | high | 상성효과

### X09256 | 좀비닥터렌 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: ※ 해당 카드는 볼륨셀렉트 상태를 4턴간 가지고 있습니다. / ☆ 볼륨셀렉트 : 소울코스트시 핸드 빈공간수 절반(내림)만큼 공체가 증가, 공체증가수치가 1이하면 해당 카드의 유소울이 1 영구 증가, 공체증가수치가 2이상이면 해당 카드의 유소울 1개를 유지비1로 영구히 변경. / ★ 약화공격 : AP 1 이상으로 공격시 상대는 AP-1 , DP-1.
- 특수기술: 약화공격
- 현재 줄(검토 대상):
  - r1 | 소울코스트시 핸드 빈공간수 절반(내림)만큼 공체가 증가 | on_soul_cost | ∅ | ∅ | self | modify_stats | AP/HP+=핸드 빈공간 수 절반 내림 | permanent | medium | 산식
  - r2 | 공체증가수치가 1이하면 해당 카드의 유소울이 1 영구 증가 | on_soul_cost | 공체 증가량≤1 | ∅ | self | generate_soul | 유소울+1 | permanent | medium | 조건 분기
  - r3 | 공체증가수치가 2이상이면 해당 카드의 유소울 1개를 유지비1로 영구히 변경 | on_soul_cost | 공체 증가량≥2 | ∅ | self | modify_upkeep | 유소울 1개를 유지비1로 변경 | permanent | medium | 조건 분기
  - r4 | AP 1 이상으로 공격시 상대는 AP-1 , DP-1 | on_attack | AP≥1 | ∅ | opponent | modify_stats | AP-1,DP-1 | n_turns:1 | high | ∅

### X09257 | 델리아 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: ※ 해당 카드는 볼륨셀렉트 상태를 4턴간 가지고 있습니다. / ☆ 볼륨셀렉트 : 소울코스트시 핸드 빈공간수 절반(내림)만큼 공체가 증가, 공체증가수치가 1이하면 해당 카드의 유소울이 1 영구 증가, 공체증가수치가 2이상이면 해당 카드의 유소울 1개를 유지비1로 영구히 변경. / ★ 혼란공격 : AP 1 이상으로 공격시 상대의 AP와 HP가 바뀐다.
- 특수기술: 혼란공격
- 현재 줄(검토 대상):
  - r1 | 소울코스트시 핸드 빈공간수 절반(내림)만큼 공체가 증가 | on_soul_cost | ∅ | ∅ | self | modify_stats | AP/HP+=핸드 빈공간 수 절반 내림 | permanent | medium | 산식
  - r2 | 공체증가수치가 1이하면 해당 카드의 유소울이 1 영구 증가 | on_soul_cost | 공체 증가량≤1 | ∅ | self | generate_soul | 유소울+1 | permanent | medium | ∅
  - r3 | 공체증가수치가 2이상이면 해당 카드의 유소울 1개를 유지비1로 영구히 변경 | on_soul_cost | 공체 증가량≥2 | ∅ | self | modify_upkeep | 유소울 1개를 유지비1로 변경 | permanent | medium | ∅
  - r4 | AP 1 이상으로 공격시 상대의 AP와 HP가 바뀐다 | on_attack | AP≥1 | ∅ | opponent | swap_stats | AP↔HP | n_turns:1 | high | ∅

### X09258 | 꿈을꾸는펭귄 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: ※ 해당 카드는 볼륨셀렉트 상태를 4턴간 가지고 있습니다. / ☆ 볼륨셀렉트 : 소울코스트시 핸드 빈공간수 절반(내림)만큼 공체가 증가, 공체증가수치가 1이하면 해당 카드의 유소울이 1 영구 증가, 공체증가수치가 2이상이면 해당 카드의 유소울 1개를 유지비1로 영구히 변경. / ★ 어택브레스 : AP 1 이상으로 공격시 아군 핸드 유닛 1에 AP+1 을 한다.
- 특수기술: 어택브레스
- 현재 줄(검토 대상):
  - r1 | 소울코스트시 핸드 빈공간수 절반(내림)만큼 공체가 증가 | on_soul_cost | ∅ | ∅ | self | modify_stats | AP/HP+=핸드 빈공간 수 절반 내림 | permanent | medium | 산식
  - r2 | 공체증가수치가 1이하면 해당 카드의 유소울이 1 영구 증가 | on_soul_cost | 공체 증가량≤1 | ∅ | self | generate_soul | 유소울+1 | permanent | medium | ∅
  - r3 | 공체증가수치가 2이상이면 해당 카드의 유소울 1개를 유지비1로 영구히 변경 | on_soul_cost | 공체 증가량≥2 | ∅ | self | modify_upkeep | 유소울 1개를 유지비1로 변경 | permanent | medium | ∅
  - r4 | AP 1 이상으로 공격시 아군 핸드 유닛 1에 AP+1 을 한다 | on_attack | AP≥1 | ∅ | ally_hand_unit_one | modify_stats | AP+1 | n_turns:1 | high | ∅

### X09259 | 엘리트노아 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: ※ 해당 카드는 볼륨셀렉트 상태를 4턴간 가지고 있습니다. / ☆ 볼륨셀렉트 : 소울코스트시 핸드 빈공간수 절반(내림)만큼 공체가 증가, 공체증가수치가 1이하면 해당 카드의 유소울이 1 영구 증가, 공체증가수치가 2이상이면 해당 카드의 유소울 1개를 유지비1로 영구히 변경. / ★ 예측공격 : AP 1 이상 공격시, 자신의 AP와 적 AP의 홀짝이 같으면 해당 적 유닛 AP=0.
- 특수기술: 예측공격
- 현재 줄(검토 대상):
  - r1 | 소울코스트시 핸드 빈공간수 절반(내림)만큼 공체가 증가 | on_soul_cost | ∅ | ∅ | self | modify_stats | AP/HP+=핸드 빈공간 수 절반 내림 | permanent | medium | 산식
  - r2 | 공체증가수치가 1이하면 해당 카드의 유소울이 1 영구 증가 | on_soul_cost | 공체 증가량≤1 | ∅ | self | generate_soul | 유소울+1 | permanent | medium | ∅
  - r3 | 공체증가수치가 2이상이면 해당 카드의 유소울 1개를 유지비1로 영구히 변경 | on_soul_cost | 공체 증가량≥2 | ∅ | self | modify_upkeep | 유소울 1개를 유지비1로 변경 | permanent | medium | ∅
  - r4 | AP 1 이상 공격시, 자신의 AP와 적 AP의 홀짝이 같으면 해당 적 유닛 AP=0 | on_attack | AP≥1; 자신의 AP와 적 AP 홀짝 동일 | ∅ | enemy_field_unit_1 | set_attack_power | AP=0 | n_turns:1 | medium | 홀짝 조건

### X09260 | 선봉장막스 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: ※ 해당 카드는 볼륨셀렉트 상태를 4턴간 가지고 있습니다. / ☆ 볼륨셀렉트 : 소울코스트시 핸드 빈공간수 절반(내림)만큼 공체가 증가, 공체증가수치가 1이하면 해당 카드의 유소울이 1 영구 증가, 공체증가수치가 2이상이면 해당 카드의 유소울 1개를 유지비1로 영구히 변경. / ★ 멀티어택 : AP 1 이상으로 공격시 적 다음 유닛 HP-1.
- 특수기술: 멀티어택
- 현재 줄(검토 대상):
  - r1 | 소울코스트시 핸드 빈공간수 절반(내림)만큼 공체가 증가 | on_soul_cost | ∅ | ∅ | self | modify_stats | AP/HP+=핸드 빈공간 수 절반 내림 | permanent | medium | 산식
  - r2 | 공체증가수치가 1이하면 해당 카드의 유소울이 1 영구 증가 | on_soul_cost | 공체 증가량≤1 | ∅ | self | generate_soul | 유소울+1 | permanent | medium | ∅
  - r3 | 공체증가수치가 2이상이면 해당 카드의 유소울 1개를 유지비1로 영구히 변경 | on_soul_cost | 공체 증가량≥2 | ∅ | self | modify_upkeep | 유소울 1개를 유지비1로 변경 | permanent | medium | ∅
  - r4 | AP 1 이상으로 공격시 적 다음 유닛 HP-1 | on_attack | AP≥1 | ∅ | next_enemy_field_unit | modify_stats | HP-1 | n_turns:1 | high | ∅

### X09261 | 어린시절레너 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: ※ 해당 카드는 볼륨셀렉트 상태를 4턴간 가지고 있습니다. / ☆ 볼륨셀렉트 : 소울코스트시 핸드 빈공간수 절반(내림)만큼 공체가 증가, 공체증가수치가 1이하면 해당 카드의 유소울이 1 영구 증가, 공체증가수치가 2이상이면 해당 카드의 유소울 1개를 유지비1로 영구히 변경. / ★ 환상봉인 : AP 1 이상으로 공격시, 적 유닛이 상태보유 유닛이면 AP/DP=0.
- 특수기술: 환상봉인
- 현재 줄(검토 대상):
  - r1 | 소울코스트시 핸드 빈공간수 절반(내림)만큼 공체가 증가 | on_soul_cost | ∅ | ∅ | self | modify_stats | AP/HP+=핸드 빈공간 수 절반 내림 | permanent | medium | 산식
  - r2 | 공체증가수치가 1이하면 해당 카드의 유소울이 1 영구 증가 | on_soul_cost | 공체 증가량≤1 | ∅ | self | generate_soul | 유소울+1 | permanent | medium | ∅
  - r3 | 공체증가수치가 2이상이면 해당 카드의 유소울 1개를 유지비1로 영구히 변경 | on_soul_cost | 공체 증가량≥2 | ∅ | self | modify_upkeep | 유소울 1개를 유지비1로 변경 | permanent | medium | ∅
  - r4 | AP 1 이상으로 공격시, 적 유닛이 상태보유 유닛이면 AP/DP=0 | on_attack | AP≥1; 적 유닛이 상태 보유 | ∅ | enemy_field_unit_1 | set_stats | AP=0,DP=0 | n_turns:1 | medium | ∅

### X09262 | 고뇌하는딜런 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: ※ 해당 카드는 볼륨셀렉트 상태를 4턴간 가지고 있습니다. / ☆ 볼륨셀렉트 : 소울코스트시 핸드 빈공간수 절반(내림)만큼 공체가 증가, 공체증가수치가 1이하면 해당 카드의 유소울이 1 영구 증가, 공체증가수치가 2이상이면 해당 카드의 유소울 1개를 유지비1로 영구히 변경. / ★ 디펜브레스 : AP 1 이상으로 공격시 아군 핸드 유닛 1에 DP+1 을 한다.
- 특수기술: 디펜브레스
- 현재 줄(검토 대상):
  - r1 | 소울코스트시 핸드 빈공간수 절반(내림)만큼 공체가 증가 | on_soul_cost | ∅ | ∅ | self | modify_stats | AP/HP+=핸드 빈공간 수 절반 내림 | permanent | medium | 산식
  - r2 | 공체증가수치가 1이하면 해당 카드의 유소울이 1 영구 증가 | on_soul_cost | 공체 증가량≤1 | ∅ | self | generate_soul | 유소울+1 | permanent | medium | ∅
  - r3 | 공체증가수치가 2이상이면 해당 카드의 유소울 1개를 유지비1로 영구히 변경 | on_soul_cost | 공체 증가량≥2 | ∅ | self | modify_upkeep | 유소울 1개를 유지비1로 변경 | permanent | medium | ∅
  - r4 | AP 1 이상으로 공격시 아군 핸드 유닛 1에 DP+1 을 한다 | on_attack | AP≥1 | ∅ | ally_hand_unit_one | modify_stats | DP+1 | n_turns:1 | high | ∅

### X09263 | 카르마엘 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 마일리지상점이동 / ★★★ 해당카드는 하급, 중급 등 에카마엘 상태를 보유하지 않고 있습니다.★★★ / ※ 소환시 영혼잠식 상태가 1턴간 부여되고 바로 해제되며 발동됨 (에카마엘 상태는 부여되지 않음). / ☆ 영혼잠식 : 상태 해제시 적 핸드 유닛 1의 종족 소속을 에카마엘 종족 소속으로 영구히 변경한다. / 침투확산(방어기술) : 자신 파괴시 적군 필드 유닛 전체의 종족 소속을 에카마엘 종족 소속으로 영구변경하고, 적 필드 유닛 전체에게 영력 침투 상태를 2턴간 부여한다(영력침투 상태는 부여되면서 바로 발동됩니다,). / ☆ 영력침투 : 상태발동시, 자신의 종족과 소속을 에카마엘로 변경한 뒤 아군 핸드 필드 에카마엘 종족 또는 소속 유닛수 만큼 AP/HP를 감소시킨다,(종족과 소속이 모두 에카마엘인 유닛이면 개수를 1개로 취급합니다.)
- 특수기술: 일반공격
- 현재 줄(검토 대상):
  - r1 | 마일리지상점이동 | other | ∅ | ∅ | game | none | ∅ | instant | high | 획득처 안내; 기간정리1210:R4b
  - r2 | 해당카드는 하급, 중급 등 에카마엘 상태를 보유하지 않고 있습니다 | other | ∅ | ∅ | self | none | ∅ | instant | high | 상태 미보유 안내; 기간정리1210:R4b
  - r3 | 소환시 영혼잠식 상태가 1턴간 부여되고 바로 해제되며 발동됨 | on_summon | ∅ | ∅ | self | apply_status | 영혼잠식 | instant | medium | 부여 직후 해제
  - r4 | 상태 해제시 적 핸드 유닛 1의 종족 소속을 에카마엘 종족 소속으로 영구히 변경한다 | on_status_end | ∅ | ∅ | enemy_hand_unit_one | change_affiliation | 종족·소속=에카마엘 | permanent | high | ∅
  - r5 | 자신 파괴시 적군 필드 유닛 전체의 종족 소속을 에카마엘 종족 소속으로 영구변경 | on_destroy | ∅ | ∅ | all_enemies | change_affiliation | 종족·소속=에카마엘 | permanent | high | ∅
  - r6 | 적 필드 유닛 전체에게 영력 침투 상태를 2턴간 부여한다 | on_destroy | ∅ | ∅ | all_enemies | apply_status | 영력침투 | n_turns:2 | high | ∅
  - r7 | 상태발동시, 자신의 종족과 소속을 에카마엘로 변경 | on_status_start | ∅ | ∅ | self | change_affiliation | 종족·소속=에카마엘 | n_turns:1 | high | ∅
  - r8 | 아군 핸드 필드 에카마엘 종족 또는 소속 유닛수 만큼 AP/HP를 감소시킨다 | on_status_start | ∅ | ∅ | self | modify_stats | AP/HP 감소=아군 핸드·필드 에카마엘 종족/소속 유닛 수 | n_turns:1 | medium | 중복 종족·소속은 1개로 계산

### X09264 | 스컬서머너 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: ★ 치명공격 : AP 1 이상으로 공격시 상대의 HP=1. / ★ 챕터 오라 : 아군 필드 챕터 유닛 수만큼, 자신을 제외한 챕터 아군 필드 유닛 전체 공체 증가. ▶ 유닛 1 : AP+1 / 유닛 2 : AP+1, HP+1 / 유닛 3 : AP+2, HP+1 / 유닛 4 : AP+2, HP+2
- 특수기술: 치명공격
- 현재 줄(검토 대상):
  - r1 | AP 1 이상으로 공격시 상대의 HP=1 | on_attack | AP≥1 | ∅ | opponent | set_stats | HP=1 | n_turns:1 | high | ∅
  - r2 | 아군 필드 챕터 유닛 수만큼, 자신을 제외한 챕터 아군 필드 유닛 전체 공체 증가 | passive | ∅ | ∅ | all_allies | modify_stats | 자신 제외 챕터 유닛 공체 증가=아군 챕터 유닛 수 | while_on_field | medium | 수식·대상 제외 조건

### X09265 | 용암바위게 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: ★ 방어무시 : 상대의 DP를 무시하고 HP를 직접공격한다. / ★ 챕터 오라 : 아군 필드 챕터 유닛 수만큼, 자신을 제외한 챕터 아군 필드 유닛 전체 공체 증가. ▶ 유닛 1 : AP+1 / 유닛 2 : AP+1, HP+1 / 유닛 3 : AP+2, HP+1 / 유닛 4 : AP+2, HP+2
- 특수기술: 방어무시
- 현재 줄(검토 대상):
  - r1 | 상대의 DP를 무시하고 HP를 직접공격한다 | on_attack | ∅ | ∅ | opponent | ignore_dp | DP 무시 후 HP 직접 공격 | this_attack | high | ∅
  - r2 | 아군 필드 챕터 유닛 수만큼, 자신을 제외한 챕터 아군 필드 유닛 전체 공체 증가 | passive | ∅ | ∅ | all_allies | modify_stats | 챕터 유닛 수 단계별 AP/HP: 1=+1/0, 2=+1/+1, 3=+2/+1, 4=+2/+2 | while_on_field | medium | 자신 제외; 단계형 오라

### X09266 | 고대상어 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: ★ 컨슘 : Lv2 이하의 적 파괴시, 상대 유닛 HP 흡수. / ★ 챕터 오라 : 아군 필드 챕터 유닛 수만큼, 자신을 제외한 챕터 아군 필드 유닛 전체 공체 증가. ▶ 유닛 1 : AP+1 / 유닛 2 : AP+1, HP+1 / 유닛 3 : AP+2, HP+1 / 유닛 4 : AP+2, HP+2
- 특수기술: 컨슘
- 현재 줄(검토 대상):
  - r1 | 상대 유닛 HP 흡수. | on_kill | 대상 레벨≤2 | ∅ | self | modify_stats | 흡수한 HP만큼 자신의 HP 증가 | instant | medium | 흡수량 원문 미상
  - r2 | 아군 필드 챕터 유닛 수만큼, 자신을 제외한 챕터 아군 필드 유닛 전체 공체 증가 | passive | ∅ | ∅ | self | modify_stats | 흡수한 HP만큼 자신의 HP 증가 | while_on_field | medium | 자신 제외; 단계형 오라

### X09267 | 기생포자 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: ★ 연합공격 : AP 1 이상으로 공격시, 아군 필드내 자신과 동일한 능력의 유닛수만큼 추가 데미지. / ★ 챕터 오라 : 아군 필드 챕터 유닛 수만큼, 자신을 제외한 챕터 아군 필드 유닛 전체 공체 증가. ▶ 유닛 1 : AP+1 / 유닛 2 : AP+1, HP+1 / 유닛 3 : AP+2, HP+1 / 유닛 4 : AP+2, HP+2
- 특수기술: 연합공격
- 현재 줄(검토 대상):
  - r1 | AP 1 이상으로 공격시, 아군 필드내 자신과 동일한 능력의 유닛수만큼 추가 데미지 | on_attack | AP≥1 | ∅ | enemy_field_unit_1 | add_bonus_damage | 추가데미지=동일 능력 아군 유닛 수 | this_attack | medium | 산식
  - r2 | 아군 필드 챕터 유닛 수만큼, 자신을 제외한 챕터 아군 필드 유닛 전체 공체 증가 | passive | ∅ | ∅ | all_allies | modify_stats | 챕터 유닛 수 단계별 AP/HP: 1=+1/0, 2=+1/+1, 3=+2/+1, 4=+2/+2 | while_on_field | medium | 자신 제외; 단계형 오라

### X09268 | 러스트 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: ★ 방어강탈 : AP 1 이상 공격시, 상대 유닛이 방어기술이 있는 경우 영구히 제거하고 자신에게 해당 방어기술을 영구히 추가한다. / ★ 챕터 오라 : 아군 필드 챕터 유닛 수만큼, 자신을 제외한 챕터 아군 필드 유닛 전체 공체 증가. ▶ 유닛 1 : AP+1 / 유닛 2 : AP+1, HP+1 / 유닛 3 : AP+2, HP+1 / 유닛 4 : AP+2, HP+2
- 특수기술: 방어강탈
- 현재 줄(검토 대상):
  - r1 | AP 1 이상 공격시, 상대 유닛이 방어기술이 있는 경우 영구히 제거 | on_attack | AP≥1; 상대 유닛에게 방어기술 존재 | ∅ | enemy_field_unit_1 | remove_ability | 방어기술 제거 | permanent | high | ∅
  - r2 | 자신에게 해당 방어기술을 영구히 추가한다 | on_attack | AP≥1; 상대 유닛에게 방어기술 존재 | ∅ | self | grant_skill | 제거한 방어기술 추가 | permanent | medium | 복사 대상 연동
  - r3 | 아군 필드 챕터 유닛 수만큼, 자신을 제외한 챕터 아군 필드 유닛 전체 공체 증가 | passive | ∅ | ∅ | all_allies | modify_stats | 챕터 유닛 수 단계별 AP/HP: 1=+1/0, 2=+1/+1, 3=+2/+1, 4=+2/+2 | while_on_field | medium | 자신 제외; 단계형 오라

### X09269 | 스네이크더비 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: ★ 분기공격 : AP 1 이상으로 공격시, 상대 유닛이 DP1 이상이면, AP+2/HP+1. / ★ 챕터 오라 : 아군 필드 챕터 유닛 수만큼, 자신을 제외한 챕터 아군 필드 유닛 전체 공체 증가. ▶ 유닛 1 : AP+1 / 유닛 2 : AP+1, HP+1 / 유닛 3 : AP+2, HP+1 / 유닛 4 : AP+2, HP+2
- 특수기술: 분기공격
- 현재 줄(검토 대상):
  - r1 | AP 1 이상으로 공격시, 상대 유닛이 DP1 이상이면, AP+2/HP+1 | on_attack | AP≥1; 상대 유닛 DP≥1 | ∅ | self | modify_stats | AP+2,HP+1 | this_attack | medium | 조건부 자기 강화
  - r2 | 아군 필드 챕터 유닛 수만큼, 자신을 제외한 챕터 아군 필드 유닛 전체 공체 증가 | passive | ∅ | ∅ | all_allies | modify_stats | 챕터 유닛 수 단계별 AP/HP: 1=+1/0, 2=+1/+1, 3=+2/+1, 4=+2/+2 | while_on_field | medium | 자신 제외; 단계형 오라

### X09270 | 광휘의여신 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: ★ 예측공격 : AP 1 이상 공격시, 자신의 AP와 적 AP의 홀짝이 같으면 해당 적 유닛 AP=0. / ★ 챕터 오라 : 아군 필드 챕터 유닛 수만큼, 자신을 제외한 챕터 아군 필드 유닛 전체 공체 증가. ▶ 유닛 1 : AP+1 / 유닛 2 : AP+1, HP+1 / 유닛 3 : AP+2, HP+1 / 유닛 4 : AP+2, HP+2
- 특수기술: 예측공격
- 현재 줄(검토 대상):
  - r1 | AP 1 이상 공격시, 자신의 AP와 적 AP의 홀짝이 같으면 해당 적 유닛 AP=0 | on_attack | AP≥1; 자신의 AP와 적 AP 홀짝 동일 | ∅ | enemy_field_unit_1 | set_attack_power | AP=0 | n_turns:1 | medium | 홀짝 조건
  - r2 | 아군 필드 챕터 유닛 수만큼, 자신을 제외한 챕터 아군 필드 유닛 전체 공체 증가 | passive | ∅ | ∅ | all_allies | modify_stats | 챕터 유닛 수 단계별 AP/HP: 1=+1/0, 2=+1/+1, 3=+2/+1, 4=+2/+2 | while_on_field | medium | 자신 제외; 단계형 오라

### X09271 | 무지개선녀 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 마일리지상점이동 / 솔생성 : AP 1 이상 공격시, 자신과 동일한 속성소울 1을 다음턴에 추가로 생성한다. / 무지개솔변환 : 자신 방어시 다음턴 아군 모든 유속성 소울값 1증가
- 특수기술: 솔생성/무지개솔변환
- 현재 줄(검토 대상):
  - r1 | AP 1 이상 공격시, 자신과 동일한 속성소울 1을 다음턴에 추가로 생성한다 | on_attack | ∅ | ∅ | own_player | generate_soul | 자신과 동일한 속성소울 1 | n_turns:1 | medium | 다음턴 생성
  - r2 | 자신 방어시 다음턴 아군 모든 유속성 소울값 1증가 | on_defend | 자신 방어시 | ∅ | own_player | modify_stats | 아군 모든 유속성 소울값+1 | n_turns:1 | medium | 소울값 효과는 operation 표현 한계

### X09272 | 아씨 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 마일리지상점이동 / 기술봉쇄 : AP 1 이상 공격시, 상대의 특수기술을 일반공격기술로 변경한다. / 금상첨화 : 자신 파괴시 아군 핸드 첫번째 카드가 지형카드이면 소원의달 카드로 교체.
- 특수기술: 기술봉쇄/금상첨화
- 현재 줄(검토 대상):
  - r1 | AP 1 이상 공격시, 상대의 특수기술을 일반공격기술로 변경한다 | on_attack | ∅ | ∅ | opponent | replace_skill | 일반공격기술 | this_attack | high | ∅
  - r2 | 자신 파괴시 아군 핸드 첫번째 카드가 지형카드이면 소원의달 카드로 교체 | on_destroy | 자신 파괴시; 아군 핸드 첫번째 카드가 지형카드 | ∅ | ally_hand_card_one | transform_card | 소원의달 | instant | medium | 조건부 교체

### X09273 | 풍년의여인 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 마일리지상점이동 / ※ 소환시 만석기원 상태를 3턴 부여되어 소환됩니다. / ☆ 만석기원 : 상태적용시 아군 백필드에 소원의달 카드가 존재하면 다음턴 생성무소울을 1증가시킨다. / 만월기원 : 적 1파괴시 아군 백필드 맨뒤 LP=1 지형1을 소원의달(LP=3, 2무소울 생성)로 교체하고 자신의 기술을 솔생성으로 영구히 변경한다. / 한가위덕담 : 자신 파괴시 아군 백필드에 존재하는 소원의달 지형1을 소원의보름달1로 변경한다. / (백필드의 소원의달 전체가 아니라 소원의달 1개만 변경됩니다)
- 특수기술: 솔생성
- 현재 줄(검토 대상):
  - r1 | 마일리지상점이동 | other | ∅ | ∅ | game | none | ∅ | instant | high | 획득처 안내; 기간정리1210:R4b
  - r2 | 소환시 만석기원 상태를 3턴 부여되어 소환됩니다 | on_summon | ∅ | ∅ | self | apply_status | 만석기원 | n_turns:3 | high | ∅
  - r3 | 상태적용시 아군 백필드에 소원의달 카드가 존재하면 다음턴 생성무소울을 1증가시킨다 | on_status_start | 아군 백필드에 소원의달 카드 존재 | ∅ | own_player | generate_soul | 다음 턴 생성 무소울+1 | instant | medium | 다음 턴 생성량
  - r4 | 적 1파괴시 아군 백필드 맨뒤 LP=1 지형1을 소원의달(LP=3, 2무소울 생성)로 교체 | on_kill | 적 1 파괴; 아군 백필드 맨뒤 지형 LP=1 | ∅ | ally_backfield_terrain | transform_card | 소원의달(LP=3)로 교체 | instant | medium | 지형 1개만
  - r5 | 자신의 기술을 솔생성으로 영구히 변경한다 | on_kill | 적 1 파괴; 아군 백필드 맨뒤 지형 LP=1 | ∅ | self | replace_skill | 솔생성 | permanent | high | ∅
  - r6 | 자신 파괴시 아군 백필드에 존재하는 소원의달 지형1을 소원의보름달1로 변경한다 | on_destroy | 아군 백필드에 소원의달 지형 존재 | ∅ | ally_backfield_terrain | transform_card | 소원의달 1개를 소원의보름달로 변경 | instant | medium | 전체가 아닌 1개

### X09274 | 극마검의주인 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 마일리지상점이동 / ★★★ 현재 C랭크 섀도우가 N랭크에도 부여된 버그가 있습니다. 다음주 수정될 예정이니 양해 부탁드립니다. ★★★ / ※ 소환시 탐식의시간 상태가 3턴간 부여되어 소환됩니다. / (필드에서 생존한 뒤 다음턴부터 3턴간 지속됩니다.). / ☆ 탐식의시간 : 소울 코스트시 장착 아이템을 삭제하고, 장착 아이템의 이름수 절반(내림)만큼 자신의 공체를 증가시킨다. / 탐식의마검 : 공격시 아군 소각장 아이템을 전부 삭제하고, 삭제 수만큼 공체가 영구 증가된 아페티투스(○,+1 / +1 / +1) 아이템을 장착시킨 후 공격한다,(아이템 능력치가 더해진 뒤 공격합니다). / ※ 이미 아이템을 장착하고 있으면, 소각장 아이템 삭제효과만 발동합니다. / (재장착이 아닙니다.)
- 특수기술: 일반공격
- 현재 줄(검토 대상):
  - r1 | 마일리지상점이동 | other | ∅ | ∅ | game | none | ∅ | instant | high | 획득처 안내; 기간정리1210:R4b
  - r2 | 소환시 탐식의시간 상태가 3턴간 부여되어 소환됩니다 | on_summon | ∅ | ∅ | self | apply_status | 탐식의시간 | n_turns:3 | high | 필드 생존 후 다음 턴부터 3턴
  - r3 | 소울 코스트시 장착 아이템을 삭제하고 | on_soul_cost | ∅ | ∅ | equipped_unit | destroy | 장착 아이템 삭제 | instant | high | ∅
  - r4 | 장착 아이템의 이름수 절반(내림)만큼 자신의 공체를 증가시킨다 | on_soul_cost | ∅ | ∅ | self | modify_stats | AP/HP+=장착 아이템 이름 수 절반 내림 | permanent | medium | 산식
  - r5 | 공격시 아군 소각장 아이템을 전부 삭제하고 | on_attack | ∅ | ∅ | ally_discard_pile | destroy | 아이템 카드 전부 삭제 | instant | high | ∅
  - r6 | 삭제 수만큼 공체가 영구 증가된 아페티투스 | on_attack | ∅ | ∅ | equipped_unit | equip_card | 아페티투스; 장착 수=삭제 아이템 수; 아이템 AP/DP/HP +1/+1/+1 | instant | medium | 장착 아이템 수치 공격 전 적용
  - r7 | 이미 아이템을 장착하고 있으면, 소각장 아이템 삭제효과만 발동합니다 | on_attack | 이미 아이템 장착 | ∅ | ally_discard_pile | destroy | 아이템 카드 전부 삭제 | instant | medium | 재장착 없음

### X09275 | 극마검의주인 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: ※ 소환시 탐식의시간 상태가 3턴간 부여되어 소환됩니다,(필드에서 생존한 뒤 다음턴부터 3턴간 지속됩니다.). / ☆ 탐식의시간 : 소울 코스트시 장착 아이템을 삭제하고, 장착 아이템의 이름수 절반(내림)만큼 자신의 공체를 증가시킨다. / ★ 탐식의마검 : 공격시 아군 소각장 아이템을 전부 삭제하고, 삭제 수만큼 공체가 영구 증가된 아페티투스(○,+1 / +1 / +1) 아이템을 장착시킨 후 공격한다,(아이템 능력치가 더해진 뒤 공격합니다). / ★ 보조방어 : 방어시 자신이 아이템을 장비하고 있으면, 받는데미지를 1 감소. / ☆ 섀도우시프트(마검증식)○+○○○○○○○(연속사용시 증가소울) : 아군 핸드와 소각장에 아페티투스(만능,○,+1 / +1 / +1) 아이템을 1개 생성한다.
- 특수기술: 일반공격
- 현재 줄(검토 대상):
  - r1 | 소환시 탐식의시간 상태가 3턴간 부여되어 소환됩니다 | on_summon | ∅ | ∅ | self | apply_status | 탐식의시간 | n_turns:3 | high | 필드 생존 후 다음 턴부터 3턴
  - r2 | 소울 코스트시 장착 아이템을 삭제하고 | on_soul_cost | ∅ | ∅ | equipped_unit | destroy | 장착 아이템 삭제 | instant | high | ∅
  - r3 | 장착 아이템의 이름수 절반(내림)만큼 자신의 공체를 증가시킨다 | on_soul_cost | ∅ | ∅ | self | modify_stats | AP/HP+=장착 아이템 이름 수 절반 내림 | permanent | medium | 산식
  - r4 | 공격시 아군 소각장 아이템을 전부 삭제하고 | on_attack | ∅ | ∅ | ally_discard_pile | destroy | 아이템 카드 전부 삭제 | instant | high | ∅
  - r5 | 삭제 수만큼 공체가 영구 증가된 아페티투스 | on_attack | ∅ | ∅ | equipped_unit | equip_card | 아페티투스; 장착 수=삭제 아이템 수; 아이템 AP/DP/HP +1/+1/+1 | instant | medium | 장착 아이템 수치 공격 전 적용
  - r6 | 방어시 자신이 아이템을 장비하고 있으면, 받는데미지를 1 감소 | on_defend | 자신이 아이템 장비 | ∅ | self | reduce_damage_taken | 피해 1 감소 | this_attack | high | ∅
  - r7 | 아이템을 1개 생성한다. | activated | ∅ | ∅ | ally_hand_card_one | create_card | 아페티투스 아이템 1개 생성(핸드 및 소각장) | instant | medium | 복수 위치 생성; 섀도우 비용 표기
  - r8 | 아군 핸드와 소각장에 아페티투스(만능,○,+1 | activated | ∅ | ∅ | ally_discard_pile | create_card | 아페티투스 아이템 1개 생성 | instant | medium | 섀도우 마검증식; 소각장 위치

### X09276 | 매드조커 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: ※ 해당 유닛은 핸드에서 필드로 소환될 때 "트릭카드" 상태 부여 후 바로 해제되며 효과가 발동됩니다. / ☆ 트릭카드 : 아군 백필드에서 생성하는 유소울이 1종류 이하이면, 레전드, 이카젠, 에픽, 유니크 등급을 제외한 적군 핸드 유닛 카드 1로 적 핸드 유닛 카드 전체를 교체시킨다. / ★ 블랙코인토스 : 공격시 자신 AP의 -코인 수 만큼 적 핸드 유닛1의 유지비를 영구 증가시킨다. / ★ 트릭사이트 : 방어시 적군 핸드 가장 많은 수의 종류 카드 수 절반(내림)만큼 받는 데미지를 감소시킨다.
- 특수기술: 일반공격
- 현재 줄(검토 대상):
  - r1 | 해당 유닛은 핸드에서 필드로 소환될 때 "트릭카드" 상태 부여 후 바로 해제되며 효과가 발동됩니다 | on_summon | ∅ | ∅ | self | apply_status | 트릭카드 부여 후 즉시 해제 | instant | medium | 발동 즉시 처리
  - r2 | 아군 백필드에서 생성하는 유소울이 1종류 이하이면 | on_status_end | 아군 백필드 생성 유소울 종류≤1 | ∅ | enemy_hand_all | transform_card | 적 핸드 유닛 전체를 등급 제한 유닛 카드 1종으로 교체 | instant | medium | 대상 카드 등급: 레전드·이카젠·에픽·유니크 제외
  - r3 | 공격시 자신 AP의 -코인 수 만큼 적 핸드 유닛1의 유지비를 영구 증가시킨다 | on_attack | ∅ | ∅ | enemy_hand_unit_one | modify_upkeep | 유지비 증가=자신 AP의 -코인 수 | permanent | medium | 수치 연동
  - r4 | 방어시 적군 핸드 가장 많은 수의 종류 카드 수 절반(내림)만큼 받는 데미지를 감소시킨다 | on_defend | ∅ | ∅ | self | reduce_damage_taken | 피해 감소=최다 카드 종류 수 절반 내림 | this_attack | medium | 산식

### X09277 | 폭주장로 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: ※ 해당 유닛은 핸드에서 필드로 소환될 때 "트릭카드" 상태 부여 후 바로 해제되며 효과가 발동됩니다. / ☆ 트릭카드 : 아군 백필드에서 생성하는 유소울이 1종류 이하이면, 레전드, 이카젠, 에픽, 유니크 등급을 제외한 적군 핸드 유닛 카드 1로 적 핸드 유닛 카드 전체를 교체시킨다. / ★ 버닝코인토스 : 공격시 적핸드 유닛 1의 DP를 -로 변경하고, DP에 코인이 있으면 -코인으로 영구 변경한다. / ★ 트릭사이트 : 방어시 적군 핸드 가장 많은 수의 종류 카드 수 절반(내림)만큼 받는 데미지를 감소시킨다.
- 특수기술: 일반공격
- 현재 줄(검토 대상):
  - r1 | 해당 유닛은 핸드에서 필드로 소환될 때 "트릭카드" 상태 부여 후 바로 해제되며 효과가 발동됩니다 | on_summon | ∅ | ∅ | self | apply_status | 트릭카드 부여 후 즉시 해제 | instant | medium | ∅
  - r2 | 아군 백필드에서 생성하는 유소울이 1종류 이하이면 | on_status_end | 아군 백필드 생성 유소울 종류≤1 | ∅ | enemy_hand_all | transform_card | 적 핸드 유닛 전체를 등급 제한 유닛 카드 1종으로 교체 | instant | medium | 등급 제한
  - r3 | 공격시 적핸드 유닛 1의 DP를 -로 변경 | on_attack | ∅ | ∅ | enemy_hand_unit_one | set_symbol | DP 기호를 -로 변경 | permanent | high | ∅
  - r4 | DP에 코인이 있으면 -코인으로 영구 변경한다 | on_attack | 적 핸드 유닛1 DP에 코인 존재 | ∅ | enemy_hand_unit_one | flip_symbol | DP 코인을 -코인으로 변경 | permanent | medium | ∅
  - r5 | 방어시 적군 핸드 가장 많은 수의 종류 카드 수 절반(내림)만큼 받는 데미지를 감소시킨다 | on_defend | ∅ | ∅ | self | reduce_damage_taken | 피해 감소=최다 카드 종류 수 절반 내림 | this_attack | medium | ∅

### X09278 | 머메이드키퍼 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: ※ 해당 유닛은 핸드에서 필드로 소환될 때 "트릭카드" 상태 부여 후 바로 해제되며 효과가 발동됩니다. / ☆ 트릭카드 : 아군 백필드에서 생성하는 유소울이 1종류 이하이면, 레전드, 이카젠, 에픽, 유니크 등급을 제외한 적군 핸드 유닛 카드 1로 적 핸드 유닛 카드 전체를 교체시킨다. / ★ 블루코인토스 : 공격시 자신보다 코인수가 많은  적 핸드 유닛 1의 +, x 코인을 전부 영구히 제거한다. / ★ 트릭사이트 : 방어시 적군 핸드 가장 많은 수의 종류 카드 수 절반(내림)만큼 받는 데미지를 감소시킨다.
- 특수기술: 일반공격
- 현재 줄(검토 대상):
  - r1 | 해당 유닛은 핸드에서 필드로 소환될 때 "트릭카드" 상태 부여 후 바로 해제되며 효과가 발동됩니다 | on_summon | ∅ | ∅ | self | apply_status | 트릭카드 부여 후 즉시 해제 | instant | medium | ∅
  - r2 | 아군 백필드에서 생성하는 유소울이 1종류 이하이면 | on_status_end | 아군 백필드 생성 유소울 종류≤1 | ∅ | enemy_hand_all | transform_card | 적 핸드 유닛 전체를 등급 제한 유닛 카드 1종으로 교체 | instant | medium | 등급 제한
  - r3 | 자신보다 코인수가 많은  적 핸드 유닛 1의 +, x 코인을 전부 영구히 제거한다. | on_attack | 대상 코인 수>자신 코인 수 | ∅ | enemy_hand_unit_one | remove_symbol | +·× 코인 전부 제거 | permanent | medium | 비교 조건
  - r4 | 방어시 적군 핸드 가장 많은 수의 종류 카드 수 절반(내림)만큼 받는 데미지를 감소시킨다 | on_defend | ∅ | ∅ | self | reduce_damage_taken | 피해 감소=최다 카드 종류 수 절반 내림 | this_attack | medium | ∅

### X09279 | 아울걸 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: ※ 해당 유닛은 핸드에서 필드로 소환될 때 "트릭카드" 상태 부여 후 바로 해제되며 효과가 발동됩니다. / ☆ 트릭카드 : 아군 백필드에서 생성하는 유소울이 1종류 이하이면, 레전드, 이카젠, 에픽, 유니크 등급을 제외한 적군 핸드 유닛 카드 1로 적 핸드 유닛 카드 전체를 교체시킨다. / ★ 그린코인토스 : 공격시 적핸드 HP코인이 존재하는 유닛 1의 AP/DP를 해당 유닛의 HP코인수만큼 영구 감소시킨다. / ★ 트릭사이트 : 방어시 적군 핸드 가장 많은 수의 종류 카드 수 절반(내림)만큼 받는 데미지를 감소시킨다.
- 특수기술: 일반공격
- 현재 줄(검토 대상):
  - r1 | 해당 유닛은 핸드에서 필드로 소환될 때 "트릭카드" 상태 부여 후 바로 해제되며 효과가 발동됩니다 | on_summon | ∅ | ∅ | self | apply_status | 트릭카드 부여 후 즉시 해제 | instant | medium | ∅
  - r2 | 아군 백필드에서 생성하는 유소울이 1종류 이하이면 | on_status_end | 아군 백필드 생성 유소울 종류≤1 | ∅ | enemy_hand_all | transform_card | 적 핸드 유닛 전체를 등급 제한 유닛 카드 1종으로 교체 | instant | medium | 등급 제한
  - r3 | 공격시 적핸드 HP코인이 존재하는 유닛 1의 AP/DP를 해당 유닛의 HP코인수만큼 영구 감소시킨다 | on_attack | 적 핸드 유닛에 HP 코인 존재 | ∅ | enemy_hand_unit_one | modify_stats | AP/DP 감소=해당 유닛 HP 코인 수 | permanent | medium | 산식
  - r4 | 방어시 적군 핸드 가장 많은 수의 종류 카드 수 절반(내림)만큼 받는 데미지를 감소시킨다 | on_defend | ∅ | ∅ | self | reduce_damage_taken | 피해 감소=최다 카드 종류 수 절반 내림 | this_attack | medium | ∅

### X09280 | 검투왕막스 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: ※ 해당 유닛은 핸드에서 필드로 소환될 때 "트릭카드" 상태 부여 후 바로 해제되며 효과가 발동됩니다. / ☆ 트릭카드 : 아군 백필드에서 생성하는 유소울이 1종류 이하이면, 레전드, 이카젠, 에픽, 유니크 등급을 제외한 적군 핸드 유닛 카드 1로 적 핸드 유닛 카드 전체를 교체시킨다. / ★ 메탈코인토스 : 공격시 자신의 AP 코인수 만큼 적핸드 카드 유닛1의 AP를 영구 감소시킨다. / ★ 트릭사이트 : 방어시 적군 핸드 가장 많은 수의 종류 카드 수 절반(내림)만큼 받는 데미지를 감소시킨다.
- 특수기술: 일반공격
- 현재 줄(검토 대상):
  - r1 | 해당 유닛은 핸드에서 필드로 소환될 때 "트릭카드" 상태 부여 후 바로 해제되며 효과가 발동됩니다 | on_summon | ∅ | ∅ | self | apply_status | 트릭카드 부여 후 즉시 해제 | instant | medium | ∅
  - r2 | 아군 백필드에서 생성하는 유소울이 1종류 이하이면 | on_status_end | 아군 백필드 생성 유소울 종류≤1 | ∅ | enemy_hand_all | transform_card | 적 핸드 유닛 전체를 등급 제한 유닛 카드 1종으로 교체 | instant | medium | 등급 제한
  - r3 | 공격시 자신의 AP 코인수 만큼 적핸드 카드 유닛1의 AP를 영구 감소시킨다 | on_attack | ∅ | ∅ | enemy_hand_unit_one | modify_stats | AP 감소=자신 AP 코인 수 | permanent | medium | ∅
  - r4 | 방어시 적군 핸드 가장 많은 수의 종류 카드 수 절반(내림)만큼 받는 데미지를 감소시킨다 | on_defend | ∅ | ∅ | self | reduce_damage_taken | 피해 감소=최다 카드 종류 수 절반 내림 | this_attack | medium | ∅
