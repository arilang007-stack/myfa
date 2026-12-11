# REVIEW_107 — 효과 36개 재검수 (X00183 ~ X00229, 종류: 유닛)

이 작업은 **이미 만들어진 효과 표를 원문과 다시 대조해 틀린 곳을 찾는 일**이다. 새로 분류하는 일이 아니다. 이전 맥락은 없다고 생각하고 아래 순서를 **번호대로** 따른다.

## 순서
1. **`data/effects/review/REVIEW_RULES.md`를 끝까지 읽는다.** 판정 기준·오류 유형·출력 형식이 거기 있다. (읽지 않고 시작하면 결과를 쓸 수 없다.)
2. **`data/effects/orders/LITE_RULES.md`를 끝까지 읽는다.** 허용 값(trigger/target/operation/duration)과 확정 규칙이 거기 있다.
3. 이 파일 아래의 ID 블록을 **위에서부터 하나씩** 읽는다. 블록마다 REVIEW_RULES 3장의 순서(원문 조각 나누기 → 조각마다 대응 줄 찾기 → 줄 점검 → 판정)를 **실제로 수행**한다. 코드·키워드 검색으로 자동 판정하지 않는다.
4. ID마다 판정 한 줄을 `data/effects/review/results/REVIEW_107_verdict.csv`에 쓴다 (OK / FIX / ASK).
5. FIX인 ID는 **그 ID의 줄 전체를 고친 버전**으로 `data/effects/review/results/REVIEW_107_fixrows.csv`에 쓴다 (12열 표준 형식, REVIEW_RULES 6장).
6. 제출 전에 REVIEW_RULES 8장의 자체 점검을 한다.
7. `data/effects/PROGRESS.md` 맨 아래에 한 줄 추가하고, 작업 브랜치 `chatgpt-workspace`에만 저장한다(`main`은 읽기 전용). 그다음 **멈추고** 보고한다. 다음 주문서는 사용자가 지시할 때만 시작한다.

- 결과 파일 1: `data/effects/review/results/REVIEW_107_verdict.csv`
- 결과 파일 2: `data/effects/review/results/REVIEW_107_fixrows.csv` (FIX가 하나도 없으면 헤더만 있는 파일)
- 보고 형식(한 줄): `REVIEW_107 완료. ID 36/36, OK a / FIX b / ASK c, 불확실: X0….`
- 이 파일에 있는 ID만 다룬다. 다른 ID·다른 파일의 내용을 가져와 섞지 않는다.

## 줄 표기법
현재 줄은 `r번호 | source_span | trigger | condition | cost | target | operation | value | duration | confidence | note` 순서다. `∅`는 빈칸이다. 원문의 `/`는 카드 위 줄바꿈 자리이므로 문장을 이어서 읽는다.

---

### X00183 | 헤어리 | 유닛 | 카드 7장
- 효과문: ∅
- 능력_규칙설명: 마일리지상점이동 / 야생의해방 : AP 1 이상 공격시, 적 필드 맨 뒤 유닛 1에게 와일드니스 상태를 무한턴 부여한다. / ▶ 와일드니스 상태 : 상태 발동시, 자신을 제외한 아군 필드유닛 수만큼 AP/HP가 감소하고, 아군 필드유닛이 자신뿐일 경우 AP/DP를 1 증가시킨다. / ▶ 해당 유닛은 소환시 테이밍 상태가 무한턴 부여되어 소환됩니다. / ▶ 테이밍상태 : 자신을 제외한 아군 필드 유닛 수만큼 AP/HP증가, 아군 필드유닛이 자신뿐일 경우 AP/DP=0.
- 특수기술: 야생의해방
- 현재 줄(검토 대상):
  - r1 | 적 필드 맨 뒤 유닛 1에게 와일드니스 상태를 무한턴 부여한다 | on_attack | AP1 이상 | ∅ | last_enemy_field_unit | apply_status | 와일드니스 | persistent | medium | ∅
  - r2 | 자신을 제외한 아군 필드유닛 수만큼 AP/HP가 감소 | on_status_start | 와일드니스 상태 발동 | ∅ | self | modify_stats | AP/HP-자신 제외 아군 필드 유닛 수 | instant | medium | ∅
  - r3 | 아군 필드유닛이 자신뿐일 경우 AP/DP를 1 증가시킨다 | on_status_start | 와일드니스; 아군 필드 유닛=자신뿐 | ∅ | self | modify_stats | AP+1; DP+1 | instant | medium | ∅
  - r4 | 소환시 테이밍 상태가 무한턴 부여되어 소환됩니다 | on_summon | ∅ | ∅ | self | apply_status | 테이밍 | persistent | medium | ∅
  - r5 | 자신을 제외한 아군 필드 유닛 수만큼 AP/HP증가 | on_status_start | 테이밍 상태 발동 | ∅ | self | modify_stats | AP/HP+자신 제외 아군 필드 유닛 수 | while_on_field | medium | ∅
  - r6 | 아군 필드유닛이 자신뿐일 경우 AP/DP=0 | on_status_start | 테이밍; 아군 필드 유닛=자신뿐 | ∅ | self | set_stats | AP=0; DP=0 | while_on_field | medium | ∅

### X00184 | 다크나이트 | 유닛 | 카드 7장
- 효과문: ∅
- 능력_규칙설명: ▶ 해당 유닛은 핸드에서 필드로 직접 소환시 코러스 상태가 무한턴 부여됩니다.▶ 코러스 상태 : 상태 발동시, 아군 필드 자신을 제외한 동일한 번호를 보유한 유닛 수에 따라 효과가 발동한다.1 : AP+1.2 : AP/HP+1, 기술제거 방어기술 추가부여.3 이상 : AP/HP+3, 환상폭발 방어기술 추가부여
- 특수기술: 기술제거/환상폭발
- 현재 줄(검토 대상):
  - r1 | 핸드에서 필드로 직접 소환시 코러스 상태가 무한턴 부여됩니다 | on_summon | 핸드에서 직접 소환 | ∅ | self | apply_status | 코러스 | persistent | medium | ∅
  - r2 | 1 : AP+1 | on_status_start | 코러스; 동일 번호 유닛 수=1 | ∅ | self | modify_stats | AP+1 | while_on_field | medium | ∅
  - r3 | 2 : AP/HP+1, | on_status_start | 코러스; 동일 번호 유닛 수=2 | ∅ | self | modify_stats | AP+1; HP+1 | while_on_field | medium | ∅
  - r4 | 3 이상 : AP/HP+3 | on_status_start | 코러스; 동일 번호 유닛 수=3 이상 | ∅ | self | modify_stats | AP+3; HP+3 | while_on_field | medium | ∅
  - r5 | 기술제거 방어기술 추가부여 | on_status_start | 코러스; 동일 번호 유닛 수=2 | ∅ | self | grant_skill | 기술제거 방어기술 | n_turns:1 | medium | ∅
  - r6 | 환상폭발 방어기술 추가부여 | on_status_start | 코러스; 동일 번호 유닛 수>=3 | ∅ | self | grant_skill | 환상폭발 방어기술 | n_turns:1 | medium | ∅

### X00185 | 페리오니크 | 유닛 | 카드 7장
- 효과문: ∅
- 능력_규칙설명: ☆ 해당 유닛은 섀도우스킬(영체화)를 가지고 있습니다. / ▶ 섀도우스킬(영체화) : ○ - / 발동시, 자신에게 방어무시를 영구히 부여하고, 이미 방어무시면 방어이용을 영구히 부여한다. / ★ 방어무시 : 상대의 DP를 무시하고 HP를 직접공격한다. / ★ 방어이용 : AP 1 이상으로 공격시 상대의 DP를 자신의 AP에 더해 HP를 직접 공격한다.
- 특수기술: 방어무시/방어이용
- 현재 줄(검토 대상):
  - r1 | 자신에게 방어무시를 영구히 부여하고 | activated | ∅ | ∅ | self | grant_skill | 방어무시 | permanent | medium | ∅
  - r2 | 이미 방어무시면 방어이용을 영구히 부여한다 | activated | 이미 방어무시 보유 | ∅ | self | grant_skill | 방어이용 | permanent | medium | ∅
  - r3 | 상대의 DP를 무시하고 HP를 직접공격한다 | on_attack | ∅ | ∅ | enemy_field_unit_1 | pierce_dp | DP 무시 후 HP 직접 공격 | this_attack | medium | ∅
  - r4 | 상대의 DP를 자신의 AP에 더해 HP를 직접 공격한다 | on_attack | AP1 이상 | ∅ | enemy_field_unit_1 | pierce_dp | HP 직접 피해=DP+자신 AP | this_attack | medium | ∅

### X00186 | 마리오네트 | 유닛 | 카드 7장
- 효과문: ∅
- 능력_규칙설명: 마일리지상점이동 / ② 카드변환소에서 변환 가능 ◆ 카드변환소 / 뫼비우스 : AP 1 이상 공격시, 적 필드 특수능력 유닛 전체의 AP/DP/HP를 자신의 유지비 만큼 각각 감소시킨다. / 소울번 : 자신 파괴시, 자신의 유지비와 동일한 레벨 수치를 가진 적 필드 유닛 전체를 파괴힌다. / ▶ 해당 유닛은 필드에 소환시 열사 상태를 2턴간 부여되서 소환됩니다. / ★ 열사 : 소울코스트시 자신의 유소울 1개를 유지비로 교체.
- 특수기술: 뫼비우스/소울번
- 현재 줄(검토 대상):
  - r1 | 적 필드 특수능력 유닛 전체의 AP/DP/HP를 자신의 유지비 만큼 각각 감소시킨다 | on_attack | AP1 이상 | ∅ | all_enemies | modify_stats | 특수능력 유닛 AP/DP/HP-유지비 | n_turns:1 | medium | ∅
  - r2 | 자신의 유지비와 동일한 레벨 수치를 가진 적 필드 유닛 전체를 파괴 | on_destroy | ∅ | ∅ | all_enemies | destroy | 레벨=유지비인 적 유닛 전체 파괴 | instant | medium | ∅
  - r3 | 필드에 소환시 열사 상태를 2턴간 부여 | on_summon | ∅ | ∅ | self | apply_status | 열사 | n_turns:2 | medium | ∅
  - r4 | 자신의 유소울 1개를 유지비로 교체 | on_soul_cost | 열사 상태 | ∅ | self | convert_soul | 유소울1을 유지비로 변경 | instant | medium | 기간정리1210:R1

### X00187 | 암흑도우미 | 유닛 | 카드 7장
- 효과문: ∅
- 능력_규칙설명: ★ 랜덤어택 : 공격시 자신의 능력을 장비/마법/야수 중 하나로 랜덤하게 변경하고, 공격 당한 적 유닛이 변경된 능력과 동일한 능력이면 적 유닛에게 스턴상태를 2턴간 부여.▶ 스턴 상태 : AP -2 / DP -1 / HP -2, 혼란공격기술부여.
- 특수기술: 랜덤어택
- 현재 줄(검토 대상):
  - r1 | 공격시 자신의 능력을 장비/마법/야수 중 하나로 랜덤하게 변경하고 | on_attack | ∅ | ∅ | self | change_attribute | 장비/마법/야수 중 무작위 | instant | medium | 복합: 무작위 선택
  - r2 | 적 유닛이 변경된 능력과 동일한 능력이면 적 유닛에게 스턴상태를 2턴간 부여 | on_attack | 적 유닛의 능력이 변경 후 능력과 동일 | ∅ | enemy_field_unit_1 | apply_status | 스턴 | n_turns:2 | medium | 복합: 능력 일치 판정
  - r3 | AP -2 / DP -1 / HP -2, 혼란공격기술부여. | on_status_start | 스턴상태 | ∅ | enemy_field_unit_1 | modify_stats | ap=-2;dp=-1;hp=-2 | n_turns:2 | medium | 상태 효과
  - r4 | 혼란공격기술부여. | on_status_start | 스턴상태 | ∅ | enemy_field_unit_1 | grant_skill | 혼란공격 | n_turns:2 | high | ∅

### X00188 | 암흑도우미 | 유닛 | 카드 7장
- 효과문: ∅
- 능력_규칙설명: ★ 랜덤어택 : 공격시 자신의 능력을 장비/마법/야수 중 하나로 랜덤하게 변경하고, 공격 당한 적 유닛이 변경된 능력과 동일한 능력이면 적 유닛에게 스턴상태를 2턴간 부여.▶ 스턴 상태 : AP -2 / DP -1 / HP -2, 혼란공격기술부여. / ★ 기선제압 : 적군이 아군보다 이하 레벨일 경우 데미지를 1 덜 받는다.▶ 해당 카드는 1차 강화능력을 가지고 있습니다.▶ 1차강화능력 : 핸드에서 소각장으로 버릴 경우 사용가능한 무소울 1을 생성.
- 특수기술: 랜덤어택/기선제압
- 현재 줄(검토 대상):
  - r1 | 자신의 능력을 장비/마법/야수 중 하나로 랜덤하게 변경 | on_attack | ∅ | ∅ | self | change_affiliation | 능력을 장비/마법/야수 중 랜덤 변경 | instant | medium | ∅
  - r2 | 적 유닛이 변경된 능력과 동일한 능력이면 | on_attack | 적 유닛 능력=자신의 랜덤 변경 능력 | ∅ | enemy_field_unit_1 | apply_status | 스턴 | n_turns:2 | medium | ∅
  - r3 | AP -2 / DP -1 / HP -2, 혼란공격기술부여 | on_status_start | 스턴 | ∅ | enemy_field_unit_1 | modify_stats | AP-2; DP-1; HP-2 | n_turns:2 | medium | ∅
  - r4 | 혼란공격기술부여 | on_status_start | 스턴 | ∅ | enemy_field_unit_1 | grant_skill | 혼란공격 | n_turns:2 | medium | ∅
  - r5 | 적군이 아군보다 이하 레벨일 경우 데미지를 1 덜 받는다 | on_damaged | 적군 레벨<=아군 레벨 | ∅ | self | reduce_damage_taken | 피해 1 감소 | while_on_field | medium | ∅
  - r6 | 핸드에서 소각장으로 버릴 경우 사용가능한 무소울 1을 생성 | on_discard | ∅ | ∅ | own_player | generate_soul | 무소울+1 | instant | medium | ∅

### X00189 | 심연의이단자 | 유닛 | 카드 7장
- 효과문: ∅
- 능력_규칙설명: ★ 운명개척 : 공격시 아군 핸드, 필드 유닛 전체 AP1 증가. / ★ 미스테리스톤 : 자신 파괴시 아군 필드 맨뒤 아이템 미장착 유닛에게 미스릴(+2 / 0 / +2)장착, 적군 필드 맨뒤 아이템 미장착 유닛에게 능력치가 -로 변경된 미스릴장착.▶ 섀도우펌핑 ○○ :  AP/HP +1.▷ 해당 유닛은 소환시 완벽한위장 상태가 바로 발동됩니다. / ★ 완벽한위장 : 소환시 상태 해제와 함께 발동하며 아군 필드 유닛 중 가장 다수가 보유한 종족 소속으로 변경된다. (아군 필드 유닛이 보유한 종족 소속이 전부 같은 수이면 아군 필드 가장 앞 유닛의 종족 소속을 따름)
- 특수기술: 운명개척/미스테리스톤
- 현재 줄(검토 대상):
  - r1 | 아군 핸드, 필드 유닛 전체 AP1 증가 | on_attack | ∅ | ∅ | all_allies | modify_stats | AP+1 | n_turns:1 | medium | ∅
  - r2 | 아군 필드 맨뒤 아이템 미장착 유닛에게 미스릴(+2 / 0 / +2)장착 | on_destroy | ∅ | ∅ | last_ally_field_unit | equip_card | 미스릴(+2/0/+2) 장착 | while_equipped | medium | ∅
  - r3 | 적군 필드 맨뒤 아이템 미장착 유닛에게 능력치가 -로 변경된 미스릴장착 | on_destroy | ∅ | ∅ | last_enemy_field_unit | equip_card | 미스릴 능력치 -로 장착 | while_equipped | medium | ∅
  - r4 | 아군 필드 유닛 중 가장 다수가 보유한 종족 소속으로 변경된다 | on_summon | ∅ | ∅ | self | change_affiliation | 최다 종족·소속으로 변경; 동률이면 필드 앞 유닛 | instant | medium | ∅

### X00190 | 조커매지션 | 유닛 | 카드 7장
- 효과문: ∅
- 능력_규칙설명: ★ 마인드컨트롤 : 자신 파괴시 상대 유닛이 보유한 모든 상태 제거 후 속박 상태를 1턴간 부여한다.▶ 소환시 인커리지 상태가 4턴 부여되어 소환. / ★ 인커리지 상태 : 적군 필드 유닛 수와 아군 필드 유닛 수의 차이만큼 공체 증가.
- 특수기술: 마인드컨트롤
- 현재 줄(검토 대상):
  - r1 | 자신 파괴시 상대 유닛이 보유한 모든 상태 제거 후 속박 상태를 1턴간 부여한다. | on_destroy | ∅ | ∅ | enemy_field_unit_1 | remove_status | 보유한 모든 상태 | instant | high | ∅
  - r2 | 속박 상태를 1턴간 부여한다. | on_destroy | ∅ | ∅ | enemy_field_unit_1 | apply_status | 속박 | n_turns:1 | medium | ∅
  - r3 | 소환시 인커리지 상태가 4턴 부여되어 소환. | on_summon | ∅ | ∅ | self | apply_status | 인커리지 | n_turns:4 | medium | ∅
  - r4 | 적군 필드 유닛 수와 아군 필드 유닛 수의 차이만큼 공체 증가. | on_status_start | 인커리지 상태 | ∅ | self | modify_stats | ap=적군·아군 필드 유닛 수 차이;hp=동일 | n_turns:4 | medium | 복합: 필드 수 차이

### X00191 | 리틀아이리 | 유닛 | 카드 7장
- 효과문: ∅
- 능력_규칙설명: ★ 소녀의장난감 : 자신 파괴시 아군 필드 다음 유닛에게 능력치가 변경된 탈렌티움(+1 / 0 / +2)을 장착.※ 대상이 되는 유닛이 아이템을 장착하고 있으면 효과가 발동하지 않습니다.
- 특수기술: 소녀의장난감
- 현재 줄(검토 대상):
  - r1 | 자신 파괴시 아군 필드 다음 유닛에게 능력치가 변경된 탈렌티움(+1 / 0 / +2)을 장착 | on_destroy | ∅ | ∅ | next_ally_field_unit | equip_card | 탈렌티움 (AP+1/DP0/HP+2) | instant | medium | 복합: 능력치 변경 아이템 장착
  - r2 | 대상이 되는 유닛이 아이템을 장착하고 있으면 효과가 발동하지 않습니다. | other | ∅ | ∅ | game | none | ∅ | instant | high | 대상 유닛이 아이템 장착 중이면 발동 무효

### X00192 | 보안관툼스톤 | 유닛 | 카드 7장
- 효과문: ∅
- 능력_규칙설명: ★ 소울이용 : AP 1 이상 공격시, 자신 무소울 수 만큼 AP에 더해서 공격 후 적 유닛이 파괴되면 무소울 하나를 자신 속성의 유소울로 영구교체. / ★ 리바이브 : 자신 파괴시, 자신의 유지비1을 영구히 자신의 속성 유소울로 변경하여 아군 핸드 빈공간1에 재생성 (유지비 없으면 재생성 되지 않음).▶ 파괴 후 재생성(능력치,아이템수치,상태가 유지)되고, 필드에 소환된 이후에는 다음 턴에 일시적으로 변동된 능력치만 초기화됩니다.▶ 상대방의 공격을 받기 전 상태로 인한 데미지 처리로 HP가 0이하가 될 경우에는 재생성불가.
- 특수기술: 소울이용/리바이브
- 현재 줄(검토 대상):
  - r1 | 자신 무소울 수 만큼 AP에 더해서 공격 | on_attack | AP1 이상 | ∅ | self | modify_stats | AP+=무소울 수 | this_attack | medium | ∅
  - r2 | 적 유닛이 파괴되면 무소울 하나를 자신 속성의 유소울로 영구교체 | on_kill | 적 유닛 파괴 | ∅ | self | convert_soul | 무소울1을 속성 유소울로 변경 | permanent | medium | ∅
  - r3 | 자신의 유지비1을 영구히 자신의 속성 유소울로 변경 | on_destroy | 유지비>=1 | ∅ | self | convert_soul | 유지비1을 속성 유소울로 변경 | permanent | medium | ∅
  - r4 | 아군 핸드 빈공간1에 재생성 | on_destroy | 유지비>=1; HP 0 이하 상태 피해 파괴 아님 | ∅ | ally_empty_slot | move_card | 변경된 상태로 핸드 재생성 | instant | medium | ∅

### X00193 | 콥스아라크네 | 유닛 | 카드 7장
- 효과문: ∅
- 능력_규칙설명: ★ 복수의의지 : 자신 파괴시 아군 필드 맨 뒤에 적장목베기 마법 1을 행동불능으로 소환한다.● 적장목베기, ○○: 아군 전체 유니트의 AP/DP/HP를 +1한다. / ☆ 섀도우 쉬프트: 자신의 속성소울을 영구히 유지비(무소울)로 교체 후 영구히 자신의 공체+1 (유소울이 없으면 효과 없음), - 비용: 1속성 소울(사용할때마다 1소울 추가).
- 특수기술: 복수의의지
- 현재 줄(검토 대상):
  - r1 | 아군 필드 맨 뒤에 적장목베기 마법 1을 행동불능으로 소환 | on_destroy | ∅ | ∅ | last_ally_field_unit | summon_rule | 적장목베기 마법 소환; 행동불능 | instant | medium | ∅
  - r2 | 아군 전체 유니트의 AP/DP/HP를 +1한다 | activated | ∅ | ∅ | all_allies | modify_stats | AP/DP/HP+1 | n_turns:1 | medium | ∅
  - r3 | 자신의 속성소울을 영구히 유지비(무소울)로 교체 후 영구히 자신의 공체+1 | activated | 속성 유소울 보유 | ∅ | self | convert_soul | 속성 유소울1을 유지비(무소울)로 변경 | permanent | medium | ∅
  - r4 | 영구히 자신의 공체+1 | activated | 속성 유소울 보유 | ∅ | self | modify_stats | AP+1; HP+1 | permanent | medium | ∅

### X00194 | 네투라 | 유닛 | 카드 7장
- 효과문: ∅
- 능력_규칙설명: ※ 해당 유닛은 핸드에서 필드로 소환될 때 "용의위압" 상태 부여 후 바로 해제되며 효과가 발동됩니다. / ☆ 용의위압 : 자신의 레벨 절반(내림)이하의 레벨인 적 필드 유닛에게 일반공격 부여후, 자신의 무소울 이하 레벨의 적 유닛의 AP,DP를 자신의 유소울 만큼 감소시킨다. / ★ 컨슘 : Lv2 이하의 적 파괴시, 상대 유닛 HP 흡수. / ★ 섀도우쉬프트 : ○ - 자신의 종족과 소속을 아군 핸드 유닛1의 종족과 소속으로 영구히 변경.
- 특수기술: 컨슘
- 현재 줄(검토 대상):
  - r1 | 핸드에서 필드로 소환될 때 "용의위압" 상태 부여 후 바로 해제 | on_summon | ∅ | ∅ | self | apply_status | 용의위압; 즉시 해제 | instant | medium | ∅
  - r2 | 자신의 레벨 절반(내림)이하의 레벨인 적 필드 유닛에게 일반공격 부여 | on_status_end | 적 레벨<=자신 레벨 절반 내림 | ∅ | all_enemies | grant_skill | 일반공격 | n_turns:1 | medium | ∅
  - r3 | 자신의 무소울 이하 레벨의 적 유닛의 AP,DP를 자신의 유소울 만큼 감소 | on_status_end | 적 레벨<=자신 무소울 | ∅ | all_enemies | modify_stats | AP/DP-자신 유소울 수 | n_turns:1 | medium | ∅
  - r4 | Lv2 이하의 적 파괴시, 상대 유닛 HP 흡수 | on_kill | 적 레벨<=2 | ∅ | enemy_field_unit_1 | deal_damage | HP 흡수 | instant | medium | ∅
  - r5 | 자신의 종족과 소속을 아군 핸드 유닛1의 종족과 소속으로 영구히 변경 | activated | ∅ | ∅ | self | change_affiliation | 종족·소속=아군 핸드 유닛1 | permanent | medium | ∅

### X00195 | 인빅터스좀비 | 유닛 | 카드 7장
- 효과문: ∅
- 능력_규칙설명: ※ 해당 유닛은 핸드에서 필드로 소환될 때 "캔드흡수" 상태 부여 후 바로 해제되며 효과가 발동됩니다. / ☆ 켄드흡수 : 아군 핸드 카드를 최대 2장까지 소각합니다. / ★ 섀도우스킬 : ○ - 사용시, 자신에게 영구히 기술제거 방어기술 부여. / ★ 기술제거 : 방어시, 자신과 상대 유닛의 특수기술을 영구히 일반공격으로 변경.▶ 해당 카드는 1차 강화능력을 가지고 있습니다.◈ 1차강화능력 : 핸드에서 소각장으로 버릴 경우 사용가능한 무소울 1을 생성.
- 특수기술: 기술제거
- 현재 줄(검토 대상):
  - r1 | 아군 핸드 카드를 최대 2장까지 소각합니다 | on_status_end | 켄드흡수 해제 | ∅ | ally_hand_card_one | discard_card | 아군 핸드 최대 2장 소각 | instant | medium | ∅
  - r2 | 사용시, 자신에게 영구히 기술제거 방어기술 부여 | activated | ∅ | ∅ | self | grant_skill | 기술제거 방어기술 | permanent | high | ∅
  - r3 | 자신과 상대 유닛의 특수기술을 영구히 일반공격으로 변경 | on_defend | ∅ | ∅ | enemy_field_unit_1 | replace_skill | 자신·상대 특수기술을 일반공격으로 변경 | permanent | medium | ∅
  - r4 | 핸드에서 소각장으로 버릴 경우 사용가능한 무소울 1을 생성 | on_discard | ∅ | ∅ | own_player | generate_soul | 무소울+1 | instant | medium | ∅

### X00197 | 악령지배자 | 유닛 | 카드 7장
- 효과문: ∅
- 능력_규칙설명: ★ 영혼의사슬 : 자신 파괴시, 아군 소각장 맨 위에 위치한 유닛을 최대 2개의 유닛을 아군 핸드 빈공간으로 이동시킨다.
- 특수기술: 영혼의사슬
- 현재 줄(검토 대상):
  - r1 | 자신 파괴시, 아군 소각장 맨 위에 위치한 유닛을 최대 2개의 유닛을 아군 핸드 빈공간으로 이동시킨다. | on_destroy | 최대 2개; 아군 핸드 빈공간 있음 | ∅ | ally_discard_pile | move_card | 소각장 맨 위 유닛 최대 2장을 아군 핸드 빈공간 | instant | medium | 복합: 이동 가능 수·빈 공간
  - r2 | 아군 소각장 맨 위에 위치한 유닛을 최대 2개의 유닛을 아군 핸드 빈공간으로 이동시킨다. | other | ∅ | ∅ | game | none | ∅ | instant | high | 이동 대상은 소각장 최상단 유닛

### X00198 | 가디언스피릿 | 유닛 | 카드 7장
- 효과문: ∅
- 능력_규칙설명: ※ 해당 유닛은 필드 소환시 마이너 상태가 3턴간 부여됩니다.▶ 마이너 상태 : 상태 해제시 자신에게 곡괭이(○,+1/0/+2)를 장착합니다.
- 특수기술: 일반공격
- 현재 줄(검토 대상):
  - r1 | 필드 소환시 마이너 상태가 3턴간 부여됩니다. | on_summon | ∅ | ∅ | self | apply_status | 마이너 | n_turns:3 | medium | ∅
  - r2 | 상태 해제시 자신에게 곡괭이(○,+1/0/+2)를 장착합니다. | on_status_end | 마이너 상태 해제 | ∅ | self | equip_card | 곡괭이 (○; AP+1/DP0/HP+2) | instant | medium | 복합: 상태 해제 시 장착

### X00199 | 마인스피릿 | 유닛 | 카드 7장
- 효과문: ∅
- 능력_규칙설명: ★ 서브캔드파워 : AP1이상 공격시 아군 핸드지형 수 만큼 자신의 AP/HP를 증가시킨 후 공격한다. / ★ 켄드스토커 : 자신 파괴시 적군 핸드 카드 1을 파괴한다.▶섀도우오라(인부모집),● : 아군 핸드 지형 카드 1을 곡괭이(○,+1/0/+2)로 변경한다.
- 특수기술: 켄드스토커
- 현재 줄(검토 대상):
  - r1 | 아군 핸드지형 수 만큼 자신의 AP/HP를 증가시킨 후 공격한다 | on_attack | AP1 이상 | ∅ | self | modify_stats | AP/HP+=아군 핸드 지형 수 | this_attack | medium | ∅
  - r2 | 자신 파괴시 적군 핸드 카드 1을 파괴한다 | on_destroy | ∅ | ∅ | enemy_hand_card_one | destroy | 적 핸드 카드1 파괴 | instant | medium | ∅
  - r3 | 아군 핸드 지형 카드 1을 곡괭이(○,+1/0/+2)로 변경한다 | activated | ∅ | ∅ | ally_hand_card_one | transform_card | 곡괭이로 변경 | instant | medium | ∅

### X00200 | 호스트조커 | 유닛 | 카드 7장
- 효과문: ∅
- 능력_규칙설명: ★ 솔생성 : AP 1 이상으로 공격시 자신의 속성 소울 1개를 다음턴에 추가한다.※ 해당 유닛은 핸드에서 필드로 소환될 때 "마력고갈" 상태 부여 후 바로 해제되며 효과가 발동됩니다. / ☆ 마력고갈 : 아군 핸드 마법1을 소각한다.
- 특수기술: 솔생성
- 현재 줄(검토 대상):
  - r1 | AP 1 이상으로 공격시 자신의 속성 소울 1개를 다음턴에 추가한다. | on_attack | AP≥1 | ∅ | own_player | generate_soul | 다음턴 자신의 속성 소울 1 | instant | high | ∅
  - r2 | 핸드에서 필드로 소환될 때 "마력고갈" 상태 부여 후 바로 해제되며 효과가 발동됩니다. | on_summon | ∅ | ∅ | self | apply_status | 마력고갈 | instant | medium | 복합: 소환 직후 상태 부여·해제
  - r3 | 아군 핸드 마법1을 소각한다. | on_status_start | 마력고갈 | ∅ | ally_hand_card_one | destroy | 아군 핸드 마법 1 소각 | instant | high | ∅

### X00201 | 위키드벨라 | 유닛 | 카드 7장
- 효과문: ∅
- 능력_규칙설명: ★ 스몰캐슬 : 방어시 자신을 제외한 아군 필드 1레벨 유닛 수 만큼 받는 데미지 감소.※ 해당 유닛은 핸드에서 필드로 소환될 때 "소울그리드" 상태 부여 후 바로 해제되며 효과가 발동됩니다. / ☆ 소울그리드 : 상태 해제시 해당 유닛의 유지비 이하의 레벨인 아군 핸드 슬롯 1의 유닛1의 AP를 소울그리드 유닛의 유지비만큼 증가시켜 아군 필드 빈공간에 이동시킨다.
- 특수기술: 스몰캐슬
- 현재 줄(검토 대상):
  - r1 | 자신을 제외한 아군 필드 1레벨 유닛 수 만큼 받는 데미지 감소 | on_defend | ∅ | ∅ | self | reduce_damage_taken | 아군 필드 1레벨 유닛 수만큼 감소 | this_attack | medium | ∅
  - r2 | 핸드에서 필드로 소환될 때 "소울그리드" 상태 부여 후 바로 해제 | on_summon | ∅ | ∅ | self | apply_status | 소울그리드; 즉시 해제 | instant | medium | ∅
  - r3 | 유지비 이하의 레벨인 아군 핸드 슬롯 1의 유닛1의 AP를 소울그리드 유닛의 유지비만큼 증가시켜 | on_status_end | 핸드 유닛 레벨<=자신 유지비 | ∅ | ally_hand_unit_one | modify_stats | AP+=소울그리드 유닛 유지비 | instant | medium | ∅
  - r4 | 아군 필드 빈공간에 이동시킨다 | on_status_end | 핸드 유닛 레벨<=자신 유지비 | ∅ | ally_empty_slot | move_card | 대상 유닛 필드 빈공간 이동 | instant | medium | ∅

### X00202 | 파브네헤트 | 유닛 | 카드 7장
- 효과문: ∅
- 능력_규칙설명: ※ 해당 유닛은 핸드에서 필드로 소환될 때 "동조의주술" 상태 부여 후 바로 해제되며 효과가 발동됩니다.[동조의주술] 상태 : 상태해제시 자신의 종족과 소속을 아군 핸드 유닛 1의 종족과 소속으로 변경시킨다.미스릴레이 : 공격시 아군 핸드 유닛1과 자신의 AP/HP를 2 증가시킨 후 공격.미스릴사인 : 자신 파괴시 아군 핸드 필드 유닛 전체에게 미스릴(○○,+2/0/+2).▶ 섀도우오라(전의상실) : ● - 적 필드 ▲ 기호가 있는 유닛 1의 ▲ 기호를 영구히 삭제한다.
- 특수기술: 미스릴레이/미스릴사인
- 현재 줄(검토 대상):
  - r1 | 상태해제시 자신의 종족과 소속을 아군 핸드 유닛 1의 종족과 소속으로 변경시킨다 | on_status_end | 동조의주술 해제 | ∅ | self | change_affiliation | 종족·소속=아군 핸드 유닛1 | instant | medium | ∅
  - r2 | 아군 핸드 유닛1과 자신의 AP/HP를 2 증가시킨 후 공격 | on_attack | ∅ | ∅ | self | modify_stats | 자신 AP/HP+2; 핸드 유닛1 AP/HP+2 | this_attack | medium | ∅
  - r3 | 자신 파괴시 아군 핸드 필드 유닛 전체에게 미스릴(○○,+2/0/+2) | on_destroy | ∅ | ∅ | all_allies | equip_card | 미스릴(+2/0/+2) 장착 | while_equipped | medium | ∅
  - r4 | 적 필드 ▲ 기호가 있는 유닛 1의 ▲ 기호를 영구히 삭제한다 | activated | ∅ | ∅ | enemy_field_unit_1 | remove_symbol | ▲ 제거 | permanent | medium | ∅

### X00203 | 키안 | 유닛 | 카드 7장
- 효과문: ∅
- 능력_규칙설명: 마일리지상점이동 / ② 카드변환소에서 변환 가능 ◆ 카드변환소 / 서브켄드파워 : AP1이상 공격시, 아군 핸드 지형 수 만큼 자신의 AP/HP를 증가한 후 공격 / 강한헌신방어 : 자신 파괴시, 아군 필드 유닛 전체의 공방체가 1증가한다. / ※ 해당 유닛은 필드 소환시 "더블드로우" 상태가 1턴간 부여된 후 해제됩니다. / 더블드로우 상태 : 상태 해제시, 아군 덱 맨 위의 카드 1,2를 아군 핸드 빈공간으로 이동시킨다. / 섀도우스킬 ○○ : 해당 유닛의 능력을 매혹능력로 변경한다. / ▶ 매혹능력(방어기술) : 자신 파괴시 파괴시킨 유닛으로 자신 핸드 유닛 1이 교체 (소울 제외).
- 특수기술: 서브켄드파워/강한헌신방어
- 현재 줄(검토 대상):
  - r1 | 아군 핸드 지형 수 만큼 자신의 AP/HP를 증가한 후 공격 | on_attack | AP1 이상 | ∅ | self | modify_stats | AP/HP+=아군 핸드 지형 수 | this_attack | medium | ∅
  - r2 | 자신 파괴시, 아군 필드 유닛 전체의 공방체가 1증가한다 | on_destroy | ∅ | ∅ | all_allies | modify_stats | AP/DP/HP+1 | n_turns:1 | medium | ∅
  - r3 | 아군 덱 맨 위의 카드 1,2를 아군 핸드 빈공간으로 이동시킨다 | on_status_end | 더블드로우 해제 | ∅ | ally_hand_card_one | move_card | 덱 맨 위 카드 1,2를 핸드로 이동 | instant | medium | ∅
  - r4 | 해당 유닛의 능력을 매혹능력로 변경한다 | activated | ∅ | ∅ | self | replace_skill | 매혹능력으로 변경 | instant | medium | ∅
  - r5 | 자신 파괴시 파괴시킨 유닛으로 자신 핸드 유닛 1이 교체 | on_destroy | ∅ | ∅ | ally_hand_unit_one | transform_card | 파괴시킨 유닛으로 교체; 소울 제외 | instant | medium | ∅

### X00204 | 네카인 | 유닛 | 카드 7장
- 효과문: ∅
- 능력_규칙설명: ★ 소울스탬프 : AP 4 이상 공격시 상대 유닛에게 "영혼각인" 상태를 1턴간 부여한다. / ★ 쏜즈소울 : 방어시 자신의 AP가 4 이하면, 자신의 AP를 ★8로 한턴간 변경시킨다.※ 영혼각인 상태 : 상태해제시, 적 필드 쏜즈소울, 각인의결계, 반격각인 기술을 가진 유닛1과 자신의 레벨 차이로 AP,HP감소.
- 특수기술: 일반공격
- 현재 줄(검토 대상):
  - r1 | 상대 유닛에게 "영혼각인" 상태를 1턴간 부여한다 | on_attack | AP>=4 | ∅ | enemy_field_unit_1 | apply_status | 영혼각인 | n_turns:1 | medium | ∅
  - r2 | 자신의 AP가 4 이하면, 자신의 AP를 ★8로 한턴간 변경시킨다 | on_defend | 자신 AP<=4 | ∅ | self | set_attack_power | AP=★8 | this_attack | medium | ∅
  - r3 | 적 필드 쏜즈소울, 각인의결계, 반격각인 기술을 가진 유닛1과 자신의 레벨 차이로 AP,HP감소 | on_status_end | 영혼각인 해제 | ∅ | enemy_field_unit_1 | modify_stats | AP/HP-자신과 대상 레벨 차이 | instant | medium | ∅

### X00205 | 만월의당주 | 유닛 | 카드 7장
- 효과문: ∅
- 능력_규칙설명: 마일리지상점이동 / 전략선택 : 공격시 아군 핸드 유닛 1의 기술을 일반공격/일반방어로 변경하고, 적 필드 유닛 전체 방어기술을 일반방어 기술로 변경. / 전략예측 : 방어시 아군 핸드 유닛1의 기술 일반공격/일반방어 변경하고 적 필드 유닛 전체의 공격기술을 일반공격 기술로 변경. / ※ 전략선택 공격기술은 기술방어 기술보다 늦게 발동합니다. / ※ 전략예측 방어기술은 기술봉쇄 기술보다 늦게 발동합니다. / ※ 핸드 유닛이 이미 일반공격기술을 가지고 있어도 발동됩니다. / EX. 전략선택 공격기술로 공격하여 일반공격기술로 일시 변경된 유닛이 핸드 1에 있고, 다음턴 또다시 전락선택 공격기술로 공격하면 이미 변경된 유닛에게 그대로 일반공격 기술이 일시 변경되어 적용됩니다. / (영구변경이 아닙니다.) / 섀도우오라(1속성소울) : 자신에게 금욕 상태 1턴 부여. / ★ 금욕 상태 : 해당 상태 유닛의 유지비만큼 소울코스트시마다 무소울을 생성.
- 특수기술: 일반공격/일반방어
- 현재 줄(검토 대상):
  - r1 | 아군 핸드 유닛 1의 기술을 일반공격/일반방어로 변경 | on_attack | ∅ | ∅ | ally_hand_unit_one | replace_skill | 일반공격/일반방어 | n_turns:1 | medium | ∅
  - r2 | 적 필드 유닛 전체 방어기술을 일반방어 기술로 변경 | on_attack | ∅ | ∅ | all_enemies | replace_skill | 방어기술을 일반방어로 변경 | n_turns:1 | medium | ∅
  - r3 | 아군 핸드 유닛1의 기술 일반공격/일반방어 변경 | on_defend | ∅ | ∅ | ally_hand_unit_one | replace_skill | 일반공격/일반방어 | n_turns:1 | medium | ∅
  - r4 | 적 필드 유닛 전체의 공격기술을 일반공격 기술로 변경 | on_defend | ∅ | ∅ | all_enemies | replace_skill | 공격기술을 일반공격으로 변경 | n_turns:1 | medium | ∅
  - r5 | 자신에게 금욕 상태 1턴 부여 | activated | ∅ | ∅ | self | apply_status | 금욕 | n_turns:1 | medium | ∅
  - r6 | 해당 상태 유닛의 유지비만큼 소울코스트시마다 무소울을 생성 | on_soul_cost | 금욕 상태 | ∅ | own_player | generate_soul | 무소울+=유지비 | instant | medium | ∅

### X00207 | 흑영수 | 유닛 | 카드 7장
- 효과문: ∅
- 능력_규칙설명: ★ 베리어블어택 : 공격시 자신의 공격력을 아군 필드의 자신과 다른 등급 카드 수 만큼 증가시킨 후 공격한다. / ★ 신비의영단 : 방어시 아군 핸드 유닛 카드 1을 해당 카드보다 덱포인트가 높은 적필드 유닛 1로 교체.(적필드 유닛의 원본으로 변경됩니다.)
- 특수기술: 일반공격
- 현재 줄(검토 대상):
  - r1 | 공격시 자신의 공격력을 아군 필드의 자신과 다른 등급 카드 수 만큼 증가시킨 후 공격한다. | on_attack | ∅ | ∅ | self | modify_stats | ap=아군 필드 자신과 다른 등급 카드 수 | this_attack | medium | 복합: 다른 등급 카드 수 산정
  - r2 | 방어시 아군 핸드 유닛 카드 1을 해당 카드보다 덱포인트가 높은 적필드 유닛 1로 교체. | on_defend | 아군 핸드 유닛의 덱포인트보다 높은 적 필드 유닛 존재 | ∅ | ally_hand_unit_one | transform_card | 조건을 만족하는 적 필드 유닛으로 교체 (원본 카드) | instant | medium | 복합: 덱포인트 비교·원본 교체
  - r3 | (적필드 유닛의 원본으로 변경됩니다.) | other | ∅ | ∅ | game | none | ∅ | instant | high | 교체 시 원본 카드로 변경

### X00208 | 고성의주인 | 유닛 | 카드 7장
- 효과문: ∅
- 능력_규칙설명: ★ 마크체인지 : AP1 이상 공격시 적이 보유한 ★, ▲,▼ 기호를 ▼기호로 영구히 변경시킨 후 공격한다(일시 부여된 기호도 포함). / ★ 마크드레인 : 방어시 상대가 가진 기호 개수 만큼 자신의 AP/HP를 영구히 증가시키고 난 뒤 데미지를 받는다. / ☆ 섀도우오라(로어 마크) : 적 필드 맨앞 유닛의 DP에 ★0을 영구히 부여한다(DP에기호가 없어도 부여).
- 특수기술: 일반공격
- 현재 줄(검토 대상):
  - r1 | 적이 보유한 ★, ▲,▼ 기호를 ▼기호로 영구히 변경 | on_attack | AP1 이상 | ∅ | enemy_field_unit_1 | flip_symbol | ★/▲/▼를 ▼로 변경 | permanent | medium | ∅
  - r2 | 상대가 가진 기호 개수 만큼 자신의 AP/HP를 영구히 증가 | on_defend | ∅ | ∅ | self | modify_stats | AP/HP+=상대 기호 개수 | permanent | medium | ∅
  - r3 | 적 필드 맨앞 유닛의 DP에 ★0을 영구히 부여한다 | activated | ∅ | ∅ | enemy_field_unit_1 | set_symbol | DP=★0 | permanent | medium | ∅

### X00209 | 검은성주 | 유닛 | 카드 7장
- 효과문: ∅
- 능력_규칙설명: ▶ 강한헌신방어 : 자신 파괴시, 아군 필드 유닛 전체의 공방체가 1증가한다.※ 해당 유닛은 핸드에서 필드로 소환될 때 "유대강화" 상태 부여 후 바로 해제되며 효과가 발동됩니다 ★ 유대강화 : 상태 해제시 아군 필드 최저 레벨 유닛1에게 해당 속성 유대 상태를 3턴간 부여.■암흑 : 상실의유대,■불 : 폭염의유대,■물 : 북극의유대,■숲 : 작은자의유대,■금속 : 기갑의유대,■대지 : 지저의유대,■빛 : 뇌광의유대.
- 특수기술: 강한헌신방어
- 현재 줄(검토 대상):
  - r1 | 자신 파괴시, 아군 필드 유닛 전체의 공방체가 1증가한다 | on_destroy | ∅ | ∅ | all_allies | modify_stats | AP/DP/HP+1 | n_turns:1 | medium | ∅
  - r2 | 상태 해제시 아군 필드 최저 레벨 유닛1에게 해당 속성 유대 상태를 3턴간 부여 | on_status_end | ∅ | ∅ | ally_field_unit_1 | apply_status | 속성별 유대 상태 | n_turns:3 | medium | ∅

### X00210 | 섀도우리벤져 | 유닛 | 카드 7장
- 효과문: ∅
- 능력_규칙설명: 마일리지상점이동 / 켄드스케일 : AP1 이상 공격시 아군 적군 맨뒤 지형의 이름수 차이(절대값)만큼 추가 데미지. / 드릴콜렉터 : 자신 파괴시 아군 핸드 최저레벨 유닛 1에게 드릴(○○,+3/0/0) 장착, 적핸드 최고레벨 유닛 1에게 망가진드릴(○○,-3/0/0)을 장착시킨다.
- 특수기술: 일반공격
- 현재 줄(검토 대상):
  - r1 | 아군 적군 맨뒤 지형의 이름수 차이(절대값)만큼 추가 데미지 | on_attack | AP1 이상 | ∅ | enemy_field_unit_1 | add_bonus_damage | 맨뒤 지형 이름수 차이 절대값 | this_attack | medium | ∅
  - r2 | 아군 핸드 최저레벨 유닛 1에게 드릴(○○,+3/0/0) 장착 | on_destroy | ∅ | ∅ | ally_hand_unit_one | equip_card | 드릴(+3/0/0) | while_equipped | medium | ∅
  - r3 | 적핸드 최고레벨 유닛 1에게 망가진드릴(○○,-3/0/0)을 장착시킨다 | on_destroy | ∅ | ∅ | enemy_hand_unit_one | equip_card | 망가진드릴(-3/0/0) | while_equipped | medium | ∅

### X00211 | 암염귀 | 유닛 | 카드 7장
- 효과문: ∅
- 능력_규칙설명: 마일리지상점이동 / 켄드포스다운 : 공격 후 자신의 AP를 영구히 1 감소시키고, 상대 유닛의 AP를 2 감소 시킨다.(자신의 AP만 영구 감소. 적유닛은 이번턴만 감소입니다.) / 켄드헬스다운 : 방어 시 자신의 HP를 영구히 1 감소시키고, 상대 유닛의 HP를 1 감소 시킨다.. / (자신의 HP만 영구 감소. 적유닛은 이번턴만 감소입니다. 또, 영구감소는 체력 1까지만 감소하며, 이후로는 데미지를 그냥 받게 됩니다.) / ※ 적의 HP가 1이고, 해당 케릭터 HP가 1까지 영구 감소한 상태에서 적의 공격을 받게되면, 적군이 먼저 체력이 감소하여 파괴됩니다. / EX) 사일런트슈터의 HP가 1이고, 적 유닛이 위스프(3/0/1)일때, 위스프가 사일런트 슈터를 공격하면 사일런트슈터는 데미지를 받지 않고 방어기술이 먼저 발동하여 위스프가 파괴됩니다. / ☆ 섀도우오라(켄드리커버리) : ○+○○○, 자신의 공체와 기술을 원본 상태로 되돌리고, 자신의 유지비 만큼 자신의 공체를 영구 증가 후 자신의 유지비를 1 증가(상태가 있으면 공체만 회복, 상태는 적용).
- 특수기술: 사일런트
- 현재 줄(검토 대상):
  - r1 | 공격 후 자신의 AP를 영구히 1 감소시키고 | on_attack | 공격 후 | ∅ | self | modify_stats | AP-1; 최소 1 | permanent | medium | ∅
  - r2 | 상대 유닛의 AP를 2 감소 | on_attack | ∅ | ∅ | enemy_field_unit_1 | modify_stats | AP-2 | n_turns:1 | medium | ∅
  - r3 | 방어 시 자신의 HP를 영구히 1 감소시키고 | on_defend | ∅ | ∅ | self | modify_stats | HP-1; 최소 1 | permanent | medium | ∅
  - r4 | 상대 유닛의 HP를 1 감소 | on_defend | ∅ | ∅ | enemy_field_unit_1 | modify_stats | HP-1 | n_turns:1 | medium | ∅
  - r5 | 자신의 공체와 기술을 원본 상태로 되돌리고 | activated | ∅ | ∅ | self | reset_stats | 공체·기술 원본 복구 | instant | medium | ∅
  - r6 | 자신의 유지비 만큼 자신의 공체를 영구 증가 후 | activated | ∅ | ∅ | self | modify_stats | AP/HP+=유지비 | permanent | medium | ∅
  - r7 | 자신의 유지비를 1 증가 | activated | ∅ | ∅ | self | modify_upkeep | 유지비+1 | permanent | medium | ∅

### X00212 | 전략의라치오 | 유닛 | 카드 7장
- 효과문: ∅
- 능력_규칙설명: ※ 해당 유닛은 핸드에서 필드로 소환될 때 "켄드리와인드" 상태 부여 후 바로 해제되며 효과가 발동됩니다. / ☆ 켄드리와인드 : 상태 해제시 아군 필드 빈공간수에 따라 덱포인트가 100포인트 이하인 소각장 카드를 아군 핸드 빈공간으로 이동시키고,이동시킨 카드수 만큼 자신의 AP/HP와 다음턴 생성 무소울을 감소시킨다,※ 필드 빈공간수 조건 [빈공간 3이상 : 유닛1, 아이템1, 마법1],[빈공간 2 : 유닛1, 아이템1],[빈공간 1 : 유닛1]. / ★ 마강격 : AP1이상 공격시, 자신의 AP를 상대 소각장 마법수 절반(올림)만큼 증가 시킨 후 공격한다. / ★ 힘의계승 : 자신파괴시 자신을 제외한 자신 레벨 미만인 아군 필드 유닛 1,2의 AP/HP를 2 영구증가 시킨다.
- 특수기술: 일반공격
- 현재 줄(검토 대상):
  - r1 | 덱포인트가 100포인트 이하인 소각장 카드를 아군 핸드 빈공간으로 이동 | on_status_end | 아군 필드 빈공간 1~3개에 따른 카드 타입 조건 | ∅ | ally_discard_pile | move_card | 덱포인트<=100 카드 이동; 빈공간 유형별 선택 | instant | medium | ∅
  - r2 | 이동시킨 카드수 만큼 자신의 AP/HP와 다음턴 생성 무소울을 감소시킨다 | on_status_end | ∅ | ∅ | self | modify_stats | AP/HP-이동 카드 수 | instant | medium | ∅
  - r3 | 다음턴 생성 무소울을 감소시킨다 | on_status_end | ∅ | ∅ | own_player | generate_soul | 다음 턴 무소울-이동 카드 수 | instant | medium | ∅
  - r4 | 자신의 AP를 상대 소각장 마법수 절반(올림)만큼 증가 | on_attack | AP1 이상 | ∅ | self | modify_stats | AP+=상대 소각장 마법 수 절반 올림 | this_attack | medium | ∅
  - r5 | 유닛 1,2의 AP/HP를 | on_destroy | 대상 레벨<자신 레벨 | ∅ | ally_field_unit_1 | modify_stats | AP+2; HP+2 | permanent | medium | ∅
  - r6 | 2 영구증가 시킨다. | on_destroy | 대상 레벨<자신 레벨 | ∅ | ally_field_unit_2 | modify_stats | AP+2; HP+2 | permanent | medium | ∅

### X00215 | 인형집사마리 | 유닛 | 카드 7장
- 효과문: ∅
- 능력_규칙설명: ★ 성장강화 : 공격시 자신 제외 아군 필드 유닛 1의 DP 2 증가, 돌진공격 기술 추가부여. / ★ 개량종 : 방어시 아군 핸드 슬롯 1이 빈공간이면, 씨앗(○,+1 / 0 / +1)을 생성하고, 이미 (씨앗) 카드 혹은 (시작의씨앗) 카드 이면, 씨앗 카드 공체 1 영구 증가. / ☆ 섀도우스킬(시작씨앗부여, ○) : 시작의씨앗 기술을 추가부여. / ☆ 섀도우스킬(재능씨앗부여, ○○) : 재능의씨앗 기술을 추가부여. / ☆ 섀도우스킬(씨앗파종부여, ○○) : 씨앗파종 기술을 추가부여.① 시작의씨앗 : 공격시 아군 핸드 슬롯 1이 빈공간이면 1차강화 능력이 부여된 "시작의씨앗" 1을 생성.② 재능의씨앗 : 공격시 적필드유닛1 공/방기술 삭제, 아군핸드슬롯 1빈공간이면 해당 기술 영구부여한 씨앗 생성.③ 씨앗파종 : 공격시 자신이 장착한 씨앗을 파괴하고, 아군 필드 2레벨 이하 유닛 전체에게 파괴된 씨앗을 장착한다.
- 특수기술: 돌진공격
- 현재 줄(검토 대상):
  - r1 | 자신 제외 아군 필드 유닛 1의 DP 2 증가 | on_attack | AP1 이상 | ∅ | ally_field_unit_1 | modify_stats | DP+2 | n_turns:1 | medium | ∅
  - r2 | 돌진공격 기술 추가부여 | on_attack | AP1 이상 | ∅ | ally_field_unit_1 | grant_skill | 돌진공격 | n_turns:1 | medium | ∅
  - r3 | 아군 핸드 슬롯 1이 빈공간이면, 씨앗 | on_defend | 아군 핸드 슬롯1 빈공간 | ∅ | ally_hand_card_one | create_card | 씨앗(+1/0/+1) 생성 | instant | medium | ∅
  - r4 | 이미 (씨앗) 카드 혹은 (시작의씨앗) 카드 이면, 씨앗 카드 공체 1 영구 증가 | on_defend | 핸드 슬롯1 카드=씨앗 또는 시작의씨앗 | ∅ | ally_hand_card_one | modify_stats | AP+1; HP+1 | permanent | medium | ∅
  - r5 | 시작의씨앗 기술을 추가부여 | activated | ∅ | ∅ | self | grant_skill | 시작의씨앗 | permanent | medium | ∅
  - r6 | 재능의씨앗 기술을 추가부여 | activated | ∅ | ∅ | self | grant_skill | 재능의씨앗 | permanent | medium | ∅
  - r7 | 씨앗파종 기술을 추가부여 | activated | ∅ | ∅ | self | grant_skill | 씨앗파종 | permanent | medium | ∅
  - r8 | 공격시 아군 핸드 슬롯 1이 빈공간이면 1차강화 능력이 부여된 "시작의씨앗" 1을 생성 | on_attack | 핸드 슬롯1 빈공간 | ∅ | ally_hand_card_one | create_card | 1차강화 시작의씨앗 | instant | medium | ∅
  - r9 | 공격시 적필드유닛1 공/방기술 삭제 | on_attack | ∅ | ∅ | enemy_field_unit_1 | remove_ability | 공격·방어기술 삭제 | instant | medium | ∅
  - r10 | 아군핸드슬롯 1빈공간이면 해당 기술 영구부여한 씨앗 생성 | on_attack | 핸드 슬롯1 빈공간 | ∅ | ally_hand_card_one | create_card | 삭제한 기술을 영구 부여한 씨앗 | instant | medium | ∅
  - r11 | 자신이 장착한 씨앗을 파괴하고 | on_attack | ∅ | ∅ | equipped_unit | destroy | 장착 씨앗 파괴 | instant | medium | ∅
  - r12 | 아군 필드 2레벨 이하 유닛 전체에게 파괴된 씨앗을 장착한다 | on_attack | 아군 유닛 레벨<=2 | ∅ | all_allies | equip_card | 파괴된 씨앗 장착 | while_equipped | medium | ∅

### X00216 | 타이테칸 | 유닛 | 카드 7장
- 효과문: ∅
- 능력_규칙설명: ▶ 소환시 마력감지 상태 1턴 부여 후 바로 해제되며 효과가 발동합니다. / ☆ 마력감지상태 : 상태해제시 적군 필드 마법카드 레벨합 절반(올림)만큼 자신의 HP가 증가하고, 적군 핸드 마법카드 레벨합 절반(올림) 만큼 자신의 AP가 증가한다. / ☆섀도우(마력폭발부여), ○ : 자신 파괴시 적군 핸드/필드 마법수와 자신의 레벨합 만큼 적 유닛 전체에게 각각 공방체 단계별 데미지.
- 특수기술: 일반공격
- 현재 줄(검토 대상):
  - r1 | 상태해제시 적군 필드 마법카드 레벨합 절반(올림)만큼 자신의 HP가 증가 | on_status_end | ∅ | ∅ | self | modify_stats | HP+=적 필드 마법 레벨 합 절반 올림 | instant | medium | ∅
  - r2 | 적군 핸드 마법카드 레벨합 절반(올림) 만큼 자신의 AP가 증가 | on_status_end | ∅ | ∅ | self | modify_stats | AP+=적 핸드 마법 레벨 합 절반 올림 | instant | medium | ∅
  - r3 | 자신 파괴시 적군 핸드/필드 마법수와 자신의 레벨합 만큼 적 유닛 전체에게 각각 공방체 단계별 데미지 | on_destroy | ∅ | ∅ | all_enemies | deal_damage | (적 핸드·필드 마법 수+자신 레벨)만큼 공방체 단계별 피해 | instant | medium | ∅

### X00217 | 다키시프터 | 유닛 | 카드 7장
- 효과문: ∅
- 능력_규칙설명: ★ 기력보조 : 자신파괴시 아군 필드 유닛 중 공/체 수치가 5이하인 수치가 있는 유닛1의 공체를 2배로 변경한다.
- 특수기술: 일반공격
- 현재 줄(검토 대상):
  - r1 | 자신파괴시 아군 필드 유닛 중 공/체 수치가 5이하인 수치가 있는 유닛1의 공체를 2배로 변경한다. | on_destroy | AP 또는 HP가 5 이하인 수치가 있는 아군 필드 유닛 | ∅ | ally_field_unit_1 | modify_stats | AP와 HP 각각 2배 | instant | medium | 복합: 대상 조건·수치 배율

### X00219 | 각성한지테사 | 유닛 | 카드 7장
- 효과문: ∅
- 능력_규칙설명: ★ 계승된힘  : 자신 파괴시 아군 필드 유닛 전체 킬수 총합 만큼 자신을 제외한 아군 필드 유닛 전체의 공체를 영구 증가(최대5)시킨다.※ 해당 유닛은 핸드에서 필드로 소환될 때 "계승준비"상태가 5턴간 부여됩니다. / ☆ 계승준비 : 상태 발동시 자신의 킬수를 1 증가시킨 후 자신의 킬수가 3이상이면 자신의 공체를 영구히 1 증가시킨다.
- 특수기술: 일반공격
- 현재 줄(검토 대상):
  - r1 | 아군 필드 유닛 전체 킬수 총합 만큼 자신을 제외한 아군 필드 유닛 전체의 공체를 영구 증가(최대5) | on_destroy | ∅ | ∅ | all_allies | modify_stats | AP/HP+=필드 유닛 킬수 총합; 최대5 | permanent | medium | ∅
  - r2 | 핸드에서 필드로 소환될 때 "계승준비"상태가 5턴간 부여 | on_summon | ∅ | ∅ | self | apply_status | 계승준비 | n_turns:5 | medium | ∅
  - r3 | 자신의 킬수를 1 증가시킨 후 | on_status_start | 계승준비 발동 | ∅ | self | other | 킬수+1 | instant | medium | 킬수 조정 operation 없음
  - r4 | 자신의 킬수가 3이상이면 자신의 공체를 영구히 1 증가 | on_status_start | 킬수>=3 | ∅ | self | modify_stats | AP+1; HP+1 | permanent | medium | ∅

### X00223 | 웨어울프리더 | 유닛 | 카드 6장
- 효과문: ∅
- 능력_규칙설명: 용맹공격 / 자신보다 높거나 같은 레벨을 공격시 자신의 AP+1. / 1차 강화 유닛 특징 / 1차 강화 카드는 핸드에서 소각장으로 버릴 경우 사용가능한 무소울 1을 생성합니다.
- 특수기술: 용맹공격
- 현재 줄(검토 대상):
  - r1 | 자신보다 높거나 같은 레벨을 공격시 자신의 AP+1. | on_attack | 상대 레벨 ≥ 자신 레벨 | ∅ | self | add_bonus_damage | 1 | this_attack | medium | 용맹공격

### X00226 | 섀도우모스 | 유닛 | 카드 6장
- 효과문: ∅
- 능력_규칙설명: 해당 유닛은 필드 소환시, 결계해제상태가 3턴간 부여됩니다. / 결계해제상태 : 인첸트카드 발동 페이즈시, 상태 보유 유닛의 슬롯 맨 위 인첸트카드 1을 파괴시킨다.
- 특수기술: 결계해제
- 현재 줄(검토 대상):
  - r1 | 해당 유닛은 필드 소환시, 결계해제상태가 3턴간 부여됩니다. | on_summon | 필드 소환 | ∅ | self | apply_status | 결계해제 | n_turns:3 | high | ∅
  - r2 | 인첸트카드 발동 페이즈시, 상태 보유 유닛의 슬롯 맨 위 인첸트카드 1을 파괴시킨다. | other | 결계해제상태 보유; 인첸트카드 발동 페이즈 | ∅ | slot_enchant | destroy | 슬롯 맨 위 인첸트카드 1 | instant | medium | 상태 연동

### X00228 | 방랑마녀 | 유닛 | 카드 6장
- 효과문: ∅
- 능력_규칙설명: 플래툰어택 / AP 1이상 공격시 자신과 소속이 같은 아군 핸드, 필드 유닛 전체는 AP/HP +1(자신제외) / 1차 강화 유닛 특징 / 1차 강화 카드는 핸드에서 소각장으로 버릴 경우 사용가능한 무소울 1을 생성합니다.
- 특수기술: 플래툰어택
- 현재 줄(검토 대상):
  - r1 | AP 1이상 공격시 자신과 소속이 같은 아군 핸드, 필드 유닛 전체는 AP/HP +1(자신제외) | on_attack | AP 1이상; 자신과 같은 소속; 자신 제외 | ∅ | all_allies | modify_stats | AP=+1;HP=+1 | n_turns:1 | medium | 핸드·필드 동시 적용

### X00229 | 데슬러 | 유닛 | 카드 6장
- 효과문: ∅
- 능력_규칙설명: 레거시 / 자신 파괴시, 아이템이 아닌 아군적군 핸드카드 1을 파괴된 유닛의 속성에 따라 지정된 아이템으로 교체. / 암- 속임수의반지 / 불-트리플스피어 / 물-지혜의투구 / 숲-플로라의반지 / 금-유리가면 / 대지-대지의건틀렛 / 빛-영광의망토
- 특수기술: 레거시/트리플스피어
- 현재 줄(검토 대상):
  - r1 | 자신 파괴시, 아이템이 아닌 아군적군 핸드카드 1을 파괴된 유닛의 속성에 따라 지정된 아이템으로 교체. | on_destroy | 아이템이 아닌 핸드카드; 파괴된 유닛 속성 | ∅ | other | transform_card | 핸드 카드 1을 속성별 지정 아이템으로 교체 | instant | medium | 아군/적군 대상 선택·속성별 교체
