# REVIEW_055 — 효과 20개 재검수 (X02531 ~ X02561, 종류: 아이템)

이 작업은 **이미 만들어진 효과 표를 원문과 다시 대조해 틀린 곳을 찾는 일**이다. 새로 분류하는 일이 아니다. 이전 맥락은 없다고 생각하고 아래 순서를 **번호대로** 따른다.

## 순서
1. **`data/effects/review/REVIEW_RULES.md`를 끝까지 읽는다.** 판정 기준·오류 유형·출력 형식이 거기 있다. (읽지 않고 시작하면 결과를 쓸 수 없다.)
2. **`data/effects/orders/LITE_RULES.md`를 끝까지 읽는다.** 허용 값(trigger/target/operation/duration)과 확정 규칙이 거기 있다.
3. 이 파일 아래의 ID 블록을 **위에서부터 하나씩** 읽는다. 블록마다 REVIEW_RULES 3장의 순서(원문 조각 나누기 → 조각마다 대응 줄 찾기 → 줄 점검 → 판정)를 **실제로 수행**한다. 코드·키워드 검색으로 자동 판정하지 않는다.
4. ID마다 판정 한 줄을 `data/effects/review/results/REVIEW_055_verdict.csv`에 쓴다 (OK / FIX / ASK).
5. FIX인 ID는 **그 ID의 줄 전체를 고친 버전**으로 `data/effects/review/results/REVIEW_055_fixrows.csv`에 쓴다 (12열 표준 형식, REVIEW_RULES 6장).
6. 제출 전에 REVIEW_RULES 8장의 자체 점검을 한다.
7. `data/effects/PROGRESS.md` 맨 아래에 한 줄 추가하고, 작업 브랜치 `chatgpt-workspace`에만 저장한다(`main`은 읽기 전용). 그다음 **멈추고** 보고한다. 다음 주문서는 사용자가 지시할 때만 시작한다.

- 결과 파일 1: `data/effects/review/results/REVIEW_055_verdict.csv`
- 결과 파일 2: `data/effects/review/results/REVIEW_055_fixrows.csv` (FIX가 하나도 없으면 헤더만 있는 파일)
- 보고 형식(한 줄): `REVIEW_055 완료. ID 20/20, OK a / FIX b / ASK c, 불확실: X0….`
- 이 파일에 있는 ID만 다룬다. 다른 ID·다른 파일의 내용을 가져와 섞지 않는다.

## 줄 표기법
현재 줄은 `r번호 | source_span | trigger | condition | cost | target | operation | value | duration | confidence | note` 순서다. `∅`는 빈칸이다. 원문의 `/`는 카드 위 줄바꿈 자리이므로 문장을 이어서 읽는다.

---

### X02531 | 아이언엑스 | 아이템 | 카드 1장
- 효과문: +4 / 0 / +2 / ※ 휴먼 종족 유닛 장착시 하향, / 고정 기호를 영구히 제거한 후 / 스피시즈 상태 4턴부여
- 능력_규칙설명: ◈ 아이템빌드업 : 장착시, 장착한 유닛이 휴먼 종족 유닛이면 하향, 고정 기호를 영구 제거 후 스피시즈상태 4턴 부여. / ★ 스피시즈상태 : 아군 필드, 핸드 유닛 중 자신과 같은 종족의 유닛 수에 따라 공방체 증가 (자신도 숫자에 포함).유닛1 : AP+1.유닛2 : AP+1, HP+1.유닛3 : AP+1, DP+1, HP+1.유닛4 : AP+2, DP+1, HP+1.유닛5 : AP+2, DP+1, HP+2.유닛6 : AP+2, DP+2, HP+2.유닛7 : AP+3, DP+2, HP+2.유닛8 : AP+3, DP+2, HP+3.유닛9 : AP+3, DP+3, HP+3.유닛10 : AP+4, DP+3, HP+3.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +4 / 0 / +2 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+4;dp=0;hp=+2 | while_equipped | high | ∅
  - r2 | 하향, 고정 기호를 영구 제거 후 | on_equip | 장착 유닛 종족=휴먼 | ∅ | equipped_unit | remove_symbol | symbols=하향,고정;permanent=true | permanent | medium | 아이템빌드업; 하향·고정 기호 영구 제거
  - r3 | 스피시즈 상태 4턴부여 | on_equip | 장착 유닛 종족=휴먼 | ∅ | equipped_unit | apply_status | status=스피시즈상태 | n_turns:4 | high | 아이템빌드업
  - r4 | 아군 필드, 핸드 유닛 중 자신과 같은 종족의 유닛 수에 따라 공방체 증가 (자신도 숫자에 포함) | passive | 스피시즈상태 보유 | ∅ | self | modify_stats | count=동일종족 아군 필드+핸드 유닛(자신 포함);table=1:AP+1¦2:AP+1,HP+1¦3:AP+1,DP+1,HP+1¦4:AP+2,DP+1,HP+1¦5:AP+2,DP+1,HP+2¦6:AP+2,DP+2,HP+2¦7:AP+3,DP+2,HP+2¦8:AP+3,DP+2,HP+3¦9:AP+3,DP+3,HP+3¦10:AP+4,DP+3,HP+3 | n_turns:3 | medium | 스피시즈상태 인원수별 능력치 표

### X02532 | 영광의티아라 | 아이템 | 카드 1장
- 효과문: +4 / 0 / +2
- 능력_규칙설명: ◈ 아이템빌드업 : 장착시, 장착한 유닛의 아티스트가 SD면 글로리어스 상태를 4턴간 부여한다. / ★ 글로리어스 상태 : 자신 3레벨 이하면 원본에서 유소울(무속성이면 NCS) 2 증가, HP 1 증가 자신 4레벨 이상이면 원본에서 유지비 1 감소, AP 1 증가.▶ 글로리어스 상태로 인한 유소울 증가, HP증가 및 유지비 감소, AP 증가는 상태가 부여되어있는 동안만 적용.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +4 / 0 / +2 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+4;dp=0;hp=+2 | while_equipped | high | ∅
  - r2 | 글로리어스 상태를 4턴간 부여한다 | on_equip | 장착 유닛의 아티스트=SD | ∅ | equipped_unit | apply_status | status=글로리어스상태 | n_turns:4 | high | 아이템빌드업
  - r3 | 자신 3레벨 이하면 원본에서 유소울(무속성이면 NCS) 2 증가 | passive | 글로리어스상태 보유; 레벨 ≤ 3 | ∅ | equipped_unit | other | soul_cost=+2;type=자신 속성 유소울;무속성=NCS소울 | n_turns:4 | low | 글로리어스 상태; 원본 카드의 소환 유소울 비용 변경으로 보이나 허용 operation에 직접 대응값이 없음
  - r4 | HP 1 증가 | passive | 글로리어스상태 보유; 레벨 ≤ 3 | ∅ | equipped_unit | modify_stats | hp=+1 | n_turns:4 | high | 글로리어스 상태
  - r5 | 자신 4레벨 이상이면 원본에서 유지비 1 감소 | passive | 글로리어스상태 보유; 레벨 ≥ 4 | ∅ | equipped_unit | modify_upkeep | upkeep=-1 | n_turns:4 | low | 글로리어스 상태; 원본 유지비 변경
  - r6 | AP 1 증가 | passive | 글로리어스상태 보유; 레벨 ≥ 4 | ∅ | equipped_unit | modify_stats | ap=+1 | n_turns:4 | high | 글로리어스 상태

### X02533 | 공훈훈장 | 아이템 | 카드 1장
- 효과문: +3 / +1 / +1
- 능력_규칙설명: ◈ 아이템빌드업 : 장착시, 장착한 유닛의 아티스트가 SD면 글로리어스 상태를 4턴간 부여한다. / ★ 글로리어스 상태 : 자신 3레벨 이하면 원본에서 유소울(무속성이면 NCS) 2 증가, HP 1 증가 자신 4레벨 이상이면 원본에서 유지비 1 감소, AP 1 증가.▶ 글로리어스 상태로 인한 유소울 증가, HP증가 및 유지비 감소, AP 증가는 상태가 부여되어있는 동안만 적용.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +3 / +1 / +1 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+3;dp=+1;hp=+1 | while_equipped | high | ∅
  - r2 | 글로리어스 상태를 4턴간 부여한다 | on_equip | 장착 유닛의 아티스트=SD | ∅ | equipped_unit | apply_status | status=글로리어스상태 | n_turns:4 | high | 아이템빌드업
  - r3 | 자신 3레벨 이하면 원본에서 유소울(무속성이면 NCS) 2 증가 | passive | 글로리어스상태 보유; 레벨 ≤ 3 | ∅ | equipped_unit | other | soul_cost=+2;type=자신 속성 유소울;무속성=NCS소울 | n_turns:4 | low | 글로리어스 상태; 원본 카드의 소환 유소울 비용 변경으로 보이나 허용 operation에 직접 대응값이 없음
  - r4 | HP 1 증가 | passive | 글로리어스상태 보유; 레벨 ≤ 3 | ∅ | equipped_unit | modify_stats | hp=+1 | n_turns:4 | high | 글로리어스 상태
  - r5 | 자신 4레벨 이상이면 원본에서 유지비 1 감소 | passive | 글로리어스상태 보유; 레벨 ≥ 4 | ∅ | equipped_unit | modify_upkeep | upkeep=-1 | n_turns:4 | low | 글로리어스 상태; 원본 유지비 변경
  - r6 | AP 1 증가 | passive | 글로리어스상태 보유; 레벨 ≥ 4 | ∅ | equipped_unit | modify_stats | ap=+1 | n_turns:4 | high | 글로리어스 상태

### X02535 | 마왕의지팡이 | 아이템 | 카드 1장
- 효과문: +3 / +1 / +3 HC-1 / 카르마어택 / ※아이템 빌드업(3차강화 페널티) / 3차 강화능력을 가진 유닛에게 장 / 착시 열사, 데스상태 3턴간 부여.
- 능력_규칙설명: ★ 카르마어택 : 적 필드 유닛 1 파괴시 자신에게 카르마 상태 1턴 추가 부여한다. / ★ 카르마상태 : 매턴 카르마 상태의 남은 턴 조건으로 공방체 각각 감소.1턴 : AP-1, 2턴 : AP/DP-1.3턴 : AP/DP/HP-1,4턴 : AP-2, DP/HP-1.5턴 : AP/DP-2, HP-1, 6턴 : AP/DP/HP-27턴 : AP-3, DP/HP-2.8턴 : AP/DP-3, HP-2.9턴이상 : AP/DP/HP-3. / ☆ 상성효과 : 잊혀진자 - 강한키스멧 기술 부여. / ★ 강한키스맷 : 적 유닛 파괴시 자신에게 키스멧상태 3턴 추가 부여.◈ 아이템빌드업 : 장착시, 장착한 유닛이 3차강화능력 보유시 장착된 유닛에게 열사상태와 데스상태를 3턴간 부여한다. / ★ 열사 상태 : 소울코스트시 자신의 유소울 1개를 무소울로 교체. / ★ 데스 상태 : 상태 해제시 해당 상태가 해제된 유닛 소멸, 상태 해제로 인해 해당 유닛이 소멸될 시 보유하고 있는 모든 상태가 소멸됩니다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +3 / +1 / +3 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+3;dp=+1;hp=+3 | while_equipped | high | ∅
  - r2 | HC-1 | passive | ∅ | ∅ | equipped_unit | modify_coin | hp_coin=-1 | while_equipped | medium | HC 의미 미확정; 원문 약어의 의미와 실행 효과 미확정; 원문 값 보존; C/AC/DC/HC=코인 계열(사용자 확인 12-10)
  - r3 | 카르마어택 | passive | ∅ | ∅ | equipped_unit | grant_skill | skill=카르마어택 | while_equipped | medium | 아이템 장착 중 기술 부여
  - r4 | 적 필드 유닛 1 파괴시 자신에게 카르마 상태 1턴 추가 부여한다 | on_kill | 적 필드 유닛 1 파괴 | ∅ | self | apply_status | status=카르마상태 | n_turns:1 | high | 카르마어택 효과; 적을 처치할 때마다 1턴 추가
  - r5 | 카르마상태 : 매턴 카르마 상태의 남은 턴 조건으로 공방체 각각 감소 | turn_start | 카르마상태 보유 | ∅ | self | modify_stats | by_remaining_turns=1:ap=-1¦2:ap=-1,dp=-1¦3:ap=-1,dp=-1,hp=-1¦4:ap=-2,dp=-1,hp=-1¦5:ap=-2,dp=-2,hp=-1¦6:ap=-2,dp=-2,hp=-2¦7:ap=-3,dp=-2,hp=-2¦8:ap=-3,dp=-3,hp=-2¦9+:ap=-3,dp=-3,hp=-3 | n_turns:1 | medium | 카르마상태 남은 턴에 따른 단계별 능력치 감소; 감소값이 상태 종료 후 회복되는지는 원문에 없음; 6턴/7턴 경계 표기 불명확
  - r6 | 열사 상태 | on_equip | 장착 유닛이 3차강화능력 보유 | ∅ | equipped_unit | apply_status | status=열사상태 | n_turns:3 | high | 아이템빌드업(3차강화 페널티)
  - r7 | 데스 상태 | on_equip | 장착 유닛이 3차강화능력 보유 | ∅ | equipped_unit | apply_status | status=데스상태 | n_turns:3 | high | 아이템빌드업(3차강화 페널티)
  - r8 | 소울코스트시 자신의 유소울 1개를 무소울로 교체 | on_soul_cost | 열사상태 보유 | ∅ | equipped_unit | convert_soul | from=유소울;to=무소울;count=1 | n_turns:3 | high | 열사상태 효과
  - r9 | 상태 해제시 해당 상태가 해제된 유닛 소멸 | on_status_end | 상태=데스상태 | ∅ | self | destroy | ∅ | instant | high | 데스상태 효과; 이로 인해 파괴되면 보유한 모든 상태도 소멸
  - r10 | 강한키스멧 기술 부여 | on_equip | 상성카드=잊혀진자 | ∅ | equipped_unit | grant_skill | skill=강한키스멧 | while_equipped | medium | 상성효과; 규칙 설명의 기술명은 강한키스맷으로 표기
  - r11 | 적 유닛 파괴시 자신에게 키스멧상태 3턴 추가 부여 | on_kill | 적 유닛 파괴; 강한키스멧 보유 | ∅ | self | apply_status | status=키스멧상태 | n_turns:3 | high | 강한키스멧 효과

### X02536 | 데빌피어싱 | 아이템 | 카드 1장
- 효과문: +3 / -1 / +5 DC-1 / 카르마어택 / ※아이템 빌드업(3차강화 페널티) / 3차 강화능력을 가진 유닛에게 장 / 착시 열사, 데스상태 3턴간 부여.
- 능력_규칙설명: ★ 카르마어택 : 적 필드 유닛 1 파괴시 자신에게 카르마 상태 1턴 추가 부여한다. / ★ 카르마상태 : 매턴 카르마 상태의 남은 턴 조건으로 공방체 각각 감소.1턴 : AP-1, 2턴 : AP/DP-1.3턴 : AP/DP/HP-1,4턴 : AP-2, DP/HP-1.5턴 : AP/DP-2, HP-1, 6턴 : AP/DP/HP-27턴 : AP-3, DP/HP-2.8턴 : AP/DP-3, HP-2.9턴이상 : AP/DP/HP-3. / ☆ 상성효과 : 분노의화신 - 강한키스멧 기술 부여. / ★ 강한키스맷 : 적 유닛 파괴시 자신에게 키스멧상태 3턴 추가 부여.◈ 아이템빌드업 : 장착시, 장착한 유닛이 3차강화능력 보유시 장착된 유닛에게 열사상태와 데스상태를 3턴간 부여한다. / ★ 열사 상태 : 소울코스트시 자신의 유소울 1개를 무소울로 교체. / ★ 데스 상태 : 상태 해제시 해당 상태가 해제된 유닛 소멸, 상태 해제로 인해 해당 유닛이 소멸될 시 보유하고 있는 모든 상태가 소멸됩니다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +3 / -1 / +5 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+3;dp=-1;hp=+5 | while_equipped | high | ∅
  - r2 | DC-1 | passive | ∅ | ∅ | equipped_unit | modify_coin | dp_coin=-1 | while_equipped | medium | DC 의미 미확정; 원문 약어의 의미와 실행 효과 미확정; 원문 값 보존; C/AC/DC/HC=코인 계열(사용자 확인 12-10)
  - r3 | 카르마어택 | passive | ∅ | ∅ | equipped_unit | grant_skill | skill=카르마어택 | while_equipped | medium | 아이템 장착 중 기술 부여
  - r4 | 적 필드 유닛 1 파괴시 자신에게 카르마 상태 1턴 추가 부여한다 | on_kill | 적 필드 유닛 1 파괴 | ∅ | self | apply_status | status=카르마상태 | n_turns:1 | high | 카르마어택 효과; 적을 처치할 때마다 1턴 추가
  - r5 | 카르마상태 : 매턴 카르마 상태의 남은 턴 조건으로 공방체 각각 감소 | turn_start | 카르마상태 보유 | ∅ | self | modify_stats | by_remaining_turns=1:ap=-1¦2:ap=-1,dp=-1¦3:ap=-1,dp=-1,hp=-1¦4:ap=-2,dp=-1,hp=-1¦5:ap=-2,dp=-2,hp=-1¦6:ap=-2,dp=-2,hp=-2¦7:ap=-3,dp=-2,hp=-2¦8:ap=-3,dp=-3,hp=-2¦9+:ap=-3,dp=-3,hp=-3 | n_turns:1 | medium | 카르마상태 남은 턴에 따른 단계별 능력치 감소; 감소값이 상태 종료 후 회복되는지는 원문에 없음; 6턴/7턴 경계 표기 불명확
  - r6 | 열사 상태 | on_equip | 장착 유닛이 3차강화능력 보유 | ∅ | equipped_unit | apply_status | status=열사상태 | n_turns:3 | high | 아이템빌드업(3차강화 페널티)
  - r7 | 데스 상태 | on_equip | 장착 유닛이 3차강화능력 보유 | ∅ | equipped_unit | apply_status | status=데스상태 | n_turns:3 | high | 아이템빌드업(3차강화 페널티)
  - r8 | 소울코스트시 자신의 유소울 1개를 무소울로 교체 | on_soul_cost | 열사상태 보유 | ∅ | equipped_unit | convert_soul | from=유소울;to=무소울;count=1 | n_turns:3 | high | 열사상태 효과
  - r9 | 상태 해제시 해당 상태가 해제된 유닛 소멸 | on_status_end | 상태=데스상태 | ∅ | self | destroy | ∅ | instant | high | 데스상태 효과; 이로 인해 파괴되면 보유한 모든 상태도 소멸
  - r10 | 강한키스멧 기술 부여 | on_equip | 상성카드=분노의화신 | ∅ | equipped_unit | grant_skill | skill=강한키스멧 | while_equipped | medium | 상성효과; 규칙 설명의 기술명은 강한키스맷으로 표기
  - r11 | 적 유닛 파괴시 자신에게 키스멧상태 3턴 추가 부여 | on_kill | 적 유닛 파괴; 강한키스멧 보유 | ∅ | self | apply_status | status=키스멧상태 | n_turns:3 | high | 강한키스멧 효과

### X02537 | 물의장신구 | 아이템 | 카드 1장
- 효과문: +3 / =3 / +2 / 카르마어택 / ※아이템 빌드업(3차강화 페널티) / 3차 강화능력을 가진 유닛에게 장 / 착시 열사, 데스상태 3턴간 부여.
- 능력_규칙설명: ★ 카르마어택 : 적 필드 유닛 1 파괴시 자신에게 카르마 상태 1턴 추가 부여한다. / ★ 카르마상태 : 매턴 카르마 상태의 남은 턴 조건으로 공방체 각각 감소.1턴 : AP-1, 2턴 : AP/DP-1.3턴 : AP/DP/HP-1,4턴 : AP-2, DP/HP-1.5턴 : AP/DP-2, HP-1, 6턴 : AP/DP/HP-27턴 : AP-3, DP/HP-2.8턴 : AP/DP-3, HP-2.9턴이상 : AP/DP/HP-3. / ☆ 상성효과 : 수호의자매 - 강한키스멧 기술 부여. / ★ 강한키스맷 : 적 유닛 파괴시 자신에게 키스멧상태 3턴 추가 부여.◈ 아이템빌드업 : 장착시, 장착한 유닛이 3차강화능력 보유시 장착된 유닛에게 열사상태와 데스상태를 3턴간 부여한다. / ★ 열사 상태 : 소울코스트시 자신의 유소울 1개를 무소울로 교체. / ★ 데스 상태 : 상태 해제시 해당 상태가 해제된 유닛 소멸, 상태 해제로 인해 해당 유닛이 소멸될 시 보유하고 있는 모든 상태가 소멸됩니다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | =3 | passive | ∅ | ∅ | equipped_unit | set_stats | dp=3 | while_equipped | high | ∅
  - r2 | +3 / =3 / +2 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+3;hp=+2 | while_equipped | high | Claude 분리(12-10)
  - r3 | 카르마어택 | passive | ∅ | ∅ | equipped_unit | grant_skill | skill=카르마어택 | while_equipped | medium | 아이템 장착 중 기술 부여
  - r4 | 적 필드 유닛 1 파괴시 자신에게 카르마 상태 1턴 추가 부여한다 | on_kill | 적 필드 유닛 1 파괴 | ∅ | self | apply_status | status=카르마상태 | n_turns:1 | high | 카르마어택 효과; 적을 처치할 때마다 1턴 추가
  - r5 | 카르마상태 : 매턴 카르마 상태의 남은 턴 조건으로 공방체 각각 감소 | turn_start | 카르마상태 보유 | ∅ | self | modify_stats | by_remaining_turns=1:ap=-1¦2:ap=-1,dp=-1¦3:ap=-1,dp=-1,hp=-1¦4:ap=-2,dp=-1,hp=-1¦5:ap=-2,dp=-2,hp=-1¦6:ap=-2,dp=-2,hp=-2¦7:ap=-3,dp=-2,hp=-2¦8:ap=-3,dp=-3,hp=-2¦9+:ap=-3,dp=-3,hp=-3 | n_turns:1 | medium | 카르마상태 남은 턴에 따른 단계별 능력치 감소; 감소값이 상태 종료 후 회복되는지는 원문에 없음; 6턴/7턴 경계 표기 불명확
  - r6 | 열사 상태 | on_equip | 장착 유닛이 3차강화능력 보유 | ∅ | equipped_unit | apply_status | status=열사상태 | n_turns:3 | high | 아이템빌드업(3차강화 페널티)
  - r7 | 데스 상태 | on_equip | 장착 유닛이 3차강화능력 보유 | ∅ | equipped_unit | apply_status | status=데스상태 | n_turns:3 | high | 아이템빌드업(3차강화 페널티)
  - r8 | 소울코스트시 자신의 유소울 1개를 무소울로 교체 | on_soul_cost | 열사상태 보유 | ∅ | equipped_unit | convert_soul | from=유소울;to=무소울;count=1 | n_turns:3 | high | 열사상태 효과
  - r9 | 상태 해제시 해당 상태가 해제된 유닛 소멸 | on_status_end | 상태=데스상태 | ∅ | self | destroy | ∅ | instant | high | 데스상태 효과; 이로 인해 파괴되면 보유한 모든 상태도 소멸
  - r10 | 강한키스멧 기술 부여 | on_equip | 상성카드=수호의자매 | ∅ | equipped_unit | grant_skill | skill=강한키스멧 | while_equipped | medium | 상성효과; 규칙 설명의 기술명은 강한키스맷으로 표기
  - r11 | 적 유닛 파괴시 자신에게 키스멧상태 3턴 추가 부여 | on_kill | 적 유닛 파괴; 강한키스멧 보유 | ∅ | self | apply_status | status=키스멧상태 | n_turns:3 | high | 강한키스멧 효과

### X02538 | 드루이드완드 | 아이템 | 카드 1장
- 효과문: +2 / +2 / +2 +10% / 카르마어택 / ※아이템 빌드업(3차강화 페널티) / 3차 강화능력을 가진 유닛에게 장 / 착시 열사, 데스상태 3턴간 부여.
- 능력_규칙설명: ★ 카르마어택 : 적 필드 유닛 1 파괴시 자신에게 카르마 상태 1턴 추가 부여한다. / ★ 카르마상태 : 매턴 카르마 상태의 남은 턴 조건으로 공방체 각각 감소.1턴 : AP-1, 2턴 : AP/DP-1.3턴 : AP/DP/HP-1,4턴 : AP-2, DP/HP-1.5턴 : AP/DP-2, HP-1, 6턴 : AP/DP/HP-27턴 : AP-3, DP/HP-2.8턴 : AP/DP-3, HP-2.9턴이상 : AP/DP/HP-3. / ☆ 상성효과 : 아크드루이드 - 강한키스멧 기술 부여. / ★ 강한키스맷 : 적 유닛 파괴시 자신에게 키스멧상태 3턴 추가 부여.◈ 아이템빌드업 : 장착시, 장착한 유닛이 3차강화능력 보유시 장착된 유닛에게 열사상태와 데스상태를 3턴간 부여한다. / ★ 열사 상태 : 소울코스트시 자신의 유소울 1개를 무소울로 교체. / ★ 데스 상태 : 상태 해제시 해당 상태가 해제된 유닛 소멸, 상태 해제로 인해 해당 유닛이 소멸될 시 보유하고 있는 모든 상태가 소멸됩니다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +2 / +2 / +2 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+2;dp=+2;hp=+2 | while_equipped | high | ∅
  - r2 | +10% | passive | ∅ | ∅ | equipped_unit | modify_coin | coin_rate=+10% | while_equipped | medium | 원문의 +%를 코인 확률 증감으로 임시 해석; 정확한 퍼센트 항목은 원문에 명시되지 않음
  - r3 | 카르마어택 | passive | ∅ | ∅ | equipped_unit | grant_skill | skill=카르마어택 | while_equipped | medium | 아이템 장착 중 기술 부여
  - r4 | 적 필드 유닛 1 파괴시 자신에게 카르마 상태 1턴 추가 부여한다 | on_kill | 적 필드 유닛 1 파괴 | ∅ | self | apply_status | status=카르마상태 | n_turns:1 | high | 카르마어택 효과; 적을 처치할 때마다 1턴 추가
  - r5 | 카르마상태 : 매턴 카르마 상태의 남은 턴 조건으로 공방체 각각 감소 | turn_start | 카르마상태 보유 | ∅ | self | modify_stats | by_remaining_turns=1:ap=-1¦2:ap=-1,dp=-1¦3:ap=-1,dp=-1,hp=-1¦4:ap=-2,dp=-1,hp=-1¦5:ap=-2,dp=-2,hp=-1¦6:ap=-2,dp=-2,hp=-2¦7:ap=-3,dp=-2,hp=-2¦8:ap=-3,dp=-3,hp=-2¦9+:ap=-3,dp=-3,hp=-3 | n_turns:1 | medium | 카르마상태 남은 턴에 따른 단계별 능력치 감소; 감소값이 상태 종료 후 회복되는지는 원문에 없음; 6턴/7턴 경계 표기 불명확
  - r6 | 열사 상태 | on_equip | 장착 유닛이 3차강화능력 보유 | ∅ | equipped_unit | apply_status | status=열사상태 | n_turns:3 | high | 아이템빌드업(3차강화 페널티)
  - r7 | 데스 상태 | on_equip | 장착 유닛이 3차강화능력 보유 | ∅ | equipped_unit | apply_status | status=데스상태 | n_turns:3 | high | 아이템빌드업(3차강화 페널티)
  - r8 | 소울코스트시 자신의 유소울 1개를 무소울로 교체 | on_soul_cost | 열사상태 보유 | ∅ | equipped_unit | convert_soul | from=유소울;to=무소울;count=1 | n_turns:3 | high | 열사상태 효과
  - r9 | 상태 해제시 해당 상태가 해제된 유닛 소멸 | on_status_end | 상태=데스상태 | ∅ | self | destroy | ∅ | instant | high | 데스상태 효과; 이로 인해 파괴되면 보유한 모든 상태도 소멸
  - r10 | 강한키스멧 기술 부여 | on_equip | 상성카드=아크드루이드 | ∅ | equipped_unit | grant_skill | skill=강한키스멧 | while_equipped | medium | 상성효과; 규칙 설명의 기술명은 강한키스맷으로 표기
  - r11 | 적 유닛 파괴시 자신에게 키스멧상태 3턴 추가 부여 | on_kill | 적 유닛 파괴; 강한키스멧 보유 | ∅ | self | apply_status | status=키스멧상태 | n_turns:3 | high | 강한키스멧 효과

### X02539 | 십자가지팡이 | 아이템 | 카드 1장
- 효과문: +2 / +1 / =9 / 카르마어택 / ※아이템 빌드업(3차강화 페널티) / 3차 강화능력을 가진 유닛에게 장 / 착시 열사, 데스상태 3턴간 부여.
- 능력_규칙설명: ★ 카르마어택 : 적 필드 유닛 1 파괴시 자신에게 카르마 상태 1턴 추가 부여한다. / ★ 카르마상태 : 매턴 카르마 상태의 남은 턴 조건으로 공방체 각각 감소.1턴 : AP-1, 2턴 : AP/DP-1.3턴 : AP/DP/HP-1,4턴 : AP-2, DP/HP-1.5턴 : AP/DP-2, HP-1, 6턴 : AP/DP/HP-27턴 : AP-3, DP/HP-2.8턴 : AP/DP-3, HP-2.9턴이상 : AP/DP/HP-3. / ☆ 상성효과 : 마드모아젤 - 강한키스멧 기술 부여. / ★ 강한키스맷 : 적 유닛 파괴시 자신에게 키스멧상태 3턴 추가 부여.◈ 아이템빌드업 : 장착시, 장착한 유닛이 3차강화능력 보유시 장착된 유닛에게 열사상태와 데스상태를 3턴간 부여한다. / ★ 열사 상태 : 소울코스트시 자신의 유소울 1개를 무소울로 교체. / ★ 데스 상태 : 상태 해제시 해당 상태가 해제된 유닛 소멸, 상태 해제로 인해 해당 유닛이 소멸될 시 보유하고 있는 모든 상태가 소멸됩니다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | =9 | passive | ∅ | ∅ | equipped_unit | set_stats | hp=9 | while_equipped | high | ∅
  - r2 | +2 / +1 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+2;dp=+1 | while_equipped | high | Claude 분리(12-10)
  - r3 | 카르마어택 | passive | ∅ | ∅ | equipped_unit | grant_skill | skill=카르마어택 | while_equipped | medium | 아이템 장착 중 기술 부여
  - r4 | 적 필드 유닛 1 파괴시 자신에게 카르마 상태 1턴 추가 부여한다 | on_kill | 적 필드 유닛 1 파괴 | ∅ | self | apply_status | status=카르마상태 | n_turns:1 | high | 카르마어택 효과; 적을 처치할 때마다 1턴 추가
  - r5 | 카르마상태 : 매턴 카르마 상태의 남은 턴 조건으로 공방체 각각 감소 | turn_start | 카르마상태 보유 | ∅ | self | modify_stats | by_remaining_turns=1:ap=-1¦2:ap=-1,dp=-1¦3:ap=-1,dp=-1,hp=-1¦4:ap=-2,dp=-1,hp=-1¦5:ap=-2,dp=-2,hp=-1¦6:ap=-2,dp=-2,hp=-2¦7:ap=-3,dp=-2,hp=-2¦8:ap=-3,dp=-3,hp=-2¦9+:ap=-3,dp=-3,hp=-3 | n_turns:1 | medium | 카르마상태 남은 턴에 따른 단계별 능력치 감소; 감소값이 상태 종료 후 회복되는지는 원문에 없음; 6턴/7턴 경계 표기 불명확
  - r6 | 열사 상태 | on_equip | 장착 유닛이 3차강화능력 보유 | ∅ | equipped_unit | apply_status | status=열사상태 | n_turns:3 | high | 아이템빌드업(3차강화 페널티)
  - r7 | 데스 상태 | on_equip | 장착 유닛이 3차강화능력 보유 | ∅ | equipped_unit | apply_status | status=데스상태 | n_turns:3 | high | 아이템빌드업(3차강화 페널티)
  - r8 | 소울코스트시 자신의 유소울 1개를 무소울로 교체 | on_soul_cost | 열사상태 보유 | ∅ | equipped_unit | convert_soul | from=유소울;to=무소울;count=1 | n_turns:3 | high | 열사상태 효과
  - r9 | 상태 해제시 해당 상태가 해제된 유닛 소멸 | on_status_end | 상태=데스상태 | ∅ | self | destroy | ∅ | instant | high | 데스상태 효과; 이로 인해 파괴되면 보유한 모든 상태도 소멸
  - r10 | 강한키스멧 기술 부여 | on_equip | 상성카드=마드모아젤 | ∅ | equipped_unit | grant_skill | skill=강한키스멧 | while_equipped | medium | 상성효과; 규칙 설명의 기술명은 강한키스맷으로 표기
  - r11 | 적 유닛 파괴시 자신에게 키스멧상태 3턴 추가 부여 | on_kill | 적 유닛 파괴; 강한키스멧 보유 | ∅ | self | apply_status | status=키스멧상태 | n_turns:3 | high | 강한키스멧 효과

### X02540 | 드래곤아이 | 아이템 | 카드 1장
- 효과문: +4 / 0 / +4 DC+1 / 카르마어택 / ※아이템 빌드업(3차강화 페널티) / 3차 강화능력을 가진 유닛에게 장 / 착시 열사, 데스상태 3턴간 부여.
- 능력_규칙설명: ★ 카르마어택 : 적 필드 유닛 1 파괴시 자신에게 카르마 상태 1턴 추가 부여한다. / ★ 카르마상태 : 매턴 카르마 상태의 남은 턴 조건으로 공방체 각각 감소.1턴 : AP-1, 2턴 : AP/DP-1.3턴 : AP/DP/HP-1,4턴 : AP-2, DP/HP-1.5턴 : AP/DP-2, HP-1, 6턴 : AP/DP/HP-27턴 : AP-3, DP/HP-2.8턴 : AP/DP-3, HP-2.9턴이상 : AP/DP/HP-3. / ☆ 상성효과 : 지저의용 - 강한키스멧 기술 부여. / ★ 강한키스맷 : 적 유닛 파괴시 자신에게 키스멧상태 3턴 추가 부여.◈ 아이템빌드업 : 장착시, 장착한 유닛이 3차강화능력 보유시 장착된 유닛에게 열사상태와 데스상태를 3턴간 부여한다. / ★ 열사 상태 : 소울코스트시 자신의 유소울 1개를 무소울로 교체. / ★ 데스 상태 : 상태 해제시 해당 상태가 해제된 유닛 소멸, 상태 해제로 인해 해당 유닛이 소멸될 시 보유하고 있는 모든 상태가 소멸됩니다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +4 / 0 / +4 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+4;dp=0;hp=+4 | while_equipped | high | ∅
  - r2 | DC+1 | passive | ∅ | ∅ | equipped_unit | modify_coin | dp_coin=+1 | while_equipped | medium | DC 의미 미확정; 원문 약어의 의미와 실행 효과 미확정; 원문 값 보존; C/AC/DC/HC=코인 계열(사용자 확인 12-10)
  - r3 | 카르마어택 | passive | ∅ | ∅ | equipped_unit | grant_skill | skill=카르마어택 | while_equipped | medium | 아이템 장착 중 기술 부여
  - r4 | 적 필드 유닛 1 파괴시 자신에게 카르마 상태 1턴 추가 부여한다 | on_kill | 적 필드 유닛 1 파괴 | ∅ | self | apply_status | status=카르마상태 | n_turns:1 | high | 카르마어택 효과; 적을 처치할 때마다 1턴 추가
  - r5 | 카르마상태 : 매턴 카르마 상태의 남은 턴 조건으로 공방체 각각 감소 | turn_start | 카르마상태 보유 | ∅ | self | modify_stats | by_remaining_turns=1:ap=-1¦2:ap=-1,dp=-1¦3:ap=-1,dp=-1,hp=-1¦4:ap=-2,dp=-1,hp=-1¦5:ap=-2,dp=-2,hp=-1¦6:ap=-2,dp=-2,hp=-2¦7:ap=-3,dp=-2,hp=-2¦8:ap=-3,dp=-3,hp=-2¦9+:ap=-3,dp=-3,hp=-3 | n_turns:1 | medium | 카르마상태 남은 턴에 따른 단계별 능력치 감소; 감소값이 상태 종료 후 회복되는지는 원문에 없음; 6턴/7턴 경계 표기 불명확
  - r6 | 열사 상태 | on_equip | 장착 유닛이 3차강화능력 보유 | ∅ | equipped_unit | apply_status | status=열사상태 | n_turns:3 | high | 아이템빌드업(3차강화 페널티)
  - r7 | 데스 상태 | on_equip | 장착 유닛이 3차강화능력 보유 | ∅ | equipped_unit | apply_status | status=데스상태 | n_turns:3 | high | 아이템빌드업(3차강화 페널티)
  - r8 | 소울코스트시 자신의 유소울 1개를 무소울로 교체 | on_soul_cost | 열사상태 보유 | ∅ | equipped_unit | convert_soul | from=유소울;to=무소울;count=1 | n_turns:3 | high | 열사상태 효과
  - r9 | 상태 해제시 해당 상태가 해제된 유닛 소멸 | on_status_end | 상태=데스상태 | ∅ | self | destroy | ∅ | instant | high | 데스상태 효과; 이로 인해 파괴되면 보유한 모든 상태도 소멸
  - r10 | 강한키스멧 기술 부여 | on_equip | 상성카드=지저의용 | ∅ | equipped_unit | grant_skill | skill=강한키스멧 | while_equipped | medium | 상성효과; 규칙 설명의 기술명은 강한키스맷으로 표기
  - r11 | 적 유닛 파괴시 자신에게 키스멧상태 3턴 추가 부여 | on_kill | 적 유닛 파괴; 강한키스멧 보유 | ∅ | self | apply_status | status=키스멧상태 | n_turns:3 | high | 강한키스멧 효과

### X02541 | 로얄머스킷 | 아이템 | 카드 1장
- 효과문: +4 / =2 / +2 HC+1 / 카르마어택 / ※아이템 빌드업(3차강화 페널티) / 3차 강화능력을 가진 유닛에게 장 / 착시 열사, 데스상태 3턴간 부여.
- 능력_규칙설명: ★ 카르마어택 : 적 필드 유닛 1 파괴시 자신에게 카르마 상태 1턴 추가 부여한다. / ★ 카르마상태 : 매턴 카르마 상태의 남은 턴 조건으로 공방체 각각 감소.1턴 : AP-1, 2턴 : AP/DP-1.3턴 : AP/DP/HP-1,4턴 : AP-2, DP/HP-1.5턴 : AP/DP-2, HP-1, 6턴 : AP/DP/HP-27턴 : AP-3, DP/HP-2.8턴 : AP/DP-3, HP-2.9턴이상 : AP/DP/HP-3. / ☆ 상성효과 : 트윙클단장 - 강한키스멧 기술 부여. / ★ 강한키스맷 : 적 유닛 파괴시 자신에게 키스멧상태 3턴 추가 부여.◈ 아이템빌드업 : 장착시, 장착한 유닛이 3차강화능력 보유시 장착된 유닛에게 열사상태와 데스상태를 3턴간 부여한다. / ★ 열사 상태 : 소울코스트시 자신의 유소울 1개를 무소울로 교체. / ★ 데스 상태 : 상태 해제시 해당 상태가 해제된 유닛 소멸, 상태 해제로 인해 해당 유닛이 소멸될 시 보유하고 있는 모든 상태가 소멸됩니다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | =2 | passive | ∅ | ∅ | equipped_unit | set_stats | dp=2 | while_equipped | high | ∅
  - r2 | +4 / =2 / +2 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+4;hp=+2 | while_equipped | high | Claude 분리(12-10)
  - r3 | HC+1 | passive | ∅ | ∅ | equipped_unit | modify_coin | hp_coin=+1 | while_equipped | medium | HC 의미 미확정; 원문 약어의 의미와 실행 효과 미확정; 원문 값 보존; C/AC/DC/HC=코인 계열(사용자 확인 12-10)
  - r4 | 카르마어택 | passive | ∅ | ∅ | equipped_unit | grant_skill | skill=카르마어택 | while_equipped | medium | 아이템 장착 중 기술 부여
  - r5 | 적 필드 유닛 1 파괴시 자신에게 카르마 상태 1턴 추가 부여한다 | on_kill | 적 필드 유닛 1 파괴 | ∅ | self | apply_status | status=카르마상태 | n_turns:1 | high | 카르마어택 효과; 적을 처치할 때마다 1턴 추가
  - r6 | 카르마상태 : 매턴 카르마 상태의 남은 턴 조건으로 공방체 각각 감소 | turn_start | 카르마상태 보유 | ∅ | self | modify_stats | by_remaining_turns=1:ap=-1¦2:ap=-1,dp=-1¦3:ap=-1,dp=-1,hp=-1¦4:ap=-2,dp=-1,hp=-1¦5:ap=-2,dp=-2,hp=-1¦6:ap=-2,dp=-2,hp=-2¦7:ap=-3,dp=-2,hp=-2¦8:ap=-3,dp=-3,hp=-2¦9+:ap=-3,dp=-3,hp=-3 | n_turns:1 | medium | 카르마상태 남은 턴에 따른 단계별 능력치 감소; 감소값이 상태 종료 후 회복되는지는 원문에 없음; 6턴/7턴 경계 표기 불명확
  - r7 | 열사 상태 | on_equip | 장착 유닛이 3차강화능력 보유 | ∅ | equipped_unit | apply_status | status=열사상태 | n_turns:3 | high | 아이템빌드업(3차강화 페널티)
  - r8 | 데스 상태 | on_equip | 장착 유닛이 3차강화능력 보유 | ∅ | equipped_unit | apply_status | status=데스상태 | n_turns:3 | high | 아이템빌드업(3차강화 페널티)
  - r9 | 소울코스트시 자신의 유소울 1개를 무소울로 교체 | on_soul_cost | 열사상태 보유 | ∅ | equipped_unit | convert_soul | from=유소울;to=무소울;count=1 | n_turns:3 | high | 열사상태 효과
  - r10 | 상태 해제시 해당 상태가 해제된 유닛 소멸 | on_status_end | 상태=데스상태 | ∅ | self | destroy | ∅ | instant | high | 데스상태 효과; 이로 인해 파괴되면 보유한 모든 상태도 소멸
  - r11 | 강한키스멧 기술 부여 | on_equip | 상성카드=트윙클단장 | ∅ | equipped_unit | grant_skill | skill=강한키스멧 | while_equipped | medium | 상성효과; 규칙 설명의 기술명은 강한키스맷으로 표기
  - r12 | 적 유닛 파괴시 자신에게 키스멧상태 3턴 추가 부여 | on_kill | 적 유닛 파괴; 강한키스멧 보유 | ∅ | self | apply_status | status=키스멧상태 | n_turns:3 | high | 강한키스멧 효과

### X02549 | 중급변환석 | 아이템 | 카드 1장
- 효과문: 0 / 0 / +1 / ※ 아이템빌드업(변이상태부여) / 장착 시, 변이 상태를 1턴간 부여.
- 능력_규칙설명: ★ 변이상태 : 해당 상태가 지속되는 매 턴마다 해당 카드는 본래의 모습을 잃고 다른 유니트 카드로 변이된다.▶ 변이 상태의 마지막 턴이 끝나면 마지막 턴에 변이된 카드로 계속 유지됩니다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 0 / 0 / +1 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=0;dp=0;hp=+1 | while_equipped | high | ∅
  - r2 | 변이 상태를 1턴간 부여 | on_equip | ∅ | ∅ | equipped_unit | apply_status | status=변이상태 | n_turns:1 | high | 아이템빌드업
  - r3 | 해당 상태가 지속되는 매 턴마다 해당 카드는 본래의 모습을 잃고 다른 유니트 카드로 변이된다 | turn_start | 변이상태 보유 | ∅ | self | transform_card | to=다른 유니트 카드;selection=unknown;pool=unknown | instant | low | 변이상태가 지속되는 매 턴 변이; 마지막 턴 종료 후에도 최종 변이 카드 유지. 변이 대상 카드 풀/선택 방식은 원문에 없음; 기간정리1210:R1

### X02552 | 고급변환석 | 아이템 | 카드 1장
- 효과문: 0 / 0 / +2 / ※ 아이템빌드업(변이상태부여) / 장착 시, 변이 상태를 1턴간 부여.
- 능력_규칙설명: ★ 변이상태 : 해당 상태가 지속되는 매 턴마다 해당 카드는 본래의 모습을 잃고 다른 유니트 카드로 변이된다.▶ 변이 상태의 마지막 턴이 끝나면 마지막 턴에 변이된 카드로 계속 유지됩니다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 0 / 0 / +2 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=0;dp=0;hp=+2 | while_equipped | high | ∅
  - r2 | 변이 상태를 1턴간 부여 | on_equip | ∅ | ∅ | equipped_unit | apply_status | status=변이상태 | n_turns:1 | high | 아이템빌드업
  - r3 | 해당 상태가 지속되는 매 턴마다 해당 카드는 본래의 모습을 잃고 다른 유니트 카드로 변이된다 | turn_start | 변이상태 보유 | ∅ | self | transform_card | to=다른 유니트 카드;selection=unknown;pool=unknown | instant | low | 변이상태가 지속되는 매 턴 변이; 마지막 턴 종료 후에도 최종 변이 카드 유지. 변이 대상 카드 풀/선택 방식은 원문에 없음; 기간정리1210:R1

### X02553 | 리치의왕관 | 아이템 | 카드 1장
- 효과문: +2 / 0 / +3 HC-1
- 능력_규칙설명: ▶ 해당 카드는 1차 강화능력을 가지고 있습니다. / ▶ 1차강화능력 : 핸드에서 소각장으로 버릴 경우 사용가능한 무소울 1을 생성. / ▶ 듀얼 유닛과 아이템 카드는 핸드에서 소각장으로 버릴 경우 자신의 소환 소울에 구성된 유소울이 속성별로 각각 1씩 생성됩니다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +2 / 0 / +3 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+2;dp=0;hp=+3 | while_equipped | high | ∅
  - r2 | HC-1 | passive | ∅ | ∅ | equipped_unit | modify_coin | hp_coin=-1 | while_equipped | medium | HC 의미 미확정; 원문 약어의 의미와 실행 효과 미확정; 원문 값 보존; C/AC/DC/HC=코인 계열(사용자 확인 12-10)
  - r3 | 핸드에서 소각장으로 버릴 경우 사용가능한 무소울 1을 생성 | on_discard | 자신의 핸드에서 소각장으로 이동 | ∅ | own_player | generate_soul | type=무소울;count=1;usable=true | instant | high | 1차 강화능력
  - r4 | 듀얼 유닛과 아이템 카드는 핸드에서 소각장으로 버릴 경우 자신의 소환 소울에 구성된 유소울이 속성별로 각각 1씩 생성됩니다 | on_discard | 자신의 핸드에서 소각장으로 이동 | ∅ | own_player | generate_soul | type=카드 소환 소울 구성 유소울;count=속성별 각 1 | instant | medium | 아이템 카드 공통 1차 강화 규칙; 해당 카드의 소환 소울 구성은 별도 카드 DB 대조 필요

### X02554 | 붉은비늘 | 아이템 | 카드 1장
- 효과문: +3 / +1 / +1
- 능력_규칙설명: ▶ 해당 카드는 1차 강화능력을 가지고 있습니다. / ▶ 1차강화능력 : 핸드에서 소각장으로 버릴 경우 사용가능한 무소울 1을 생성. / ▶ 듀얼 유닛과 아이템 카드는 핸드에서 소각장으로 버릴 경우 자신의 소환 소울에 구성된 유소울이 속성별로 각각 1씩 생성됩니다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +3 / +1 / +1 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+3;dp=+1;hp=+1 | while_equipped | high | ∅
  - r2 | 핸드에서 소각장으로 버릴 경우 사용가능한 무소울 1을 생성 | on_discard | 자신의 핸드에서 소각장으로 이동 | ∅ | own_player | generate_soul | type=무소울;count=1;usable=true | instant | high | 1차 강화능력
  - r3 | 듀얼 유닛과 아이템 카드는 핸드에서 소각장으로 버릴 경우 자신의 소환 소울에 구성된 유소울이 속성별로 각각 1씩 생성됩니다 | on_discard | 자신의 핸드에서 소각장으로 이동 | ∅ | own_player | generate_soul | type=카드 소환 소울 구성 유소울;count=속성별 각 1 | instant | medium | 아이템 카드 공통 1차 강화 규칙; 해당 카드의 소환 소울 구성은 별도 카드 DB 대조 필요

### X02555 | 이미징서클릿 | 아이템 | 카드 1장
- 효과문: 0 / +2 / +1 DC+1
- 능력_규칙설명: ▶ 해당 카드는 1차 강화능력을 가지고 있습니다. / ▶ 1차강화능력 : 핸드에서 소각장으로 버릴 경우 사용가능한 무소울 1을 생성. / ▶ 듀얼 유닛과 아이템 카드는 핸드에서 소각장으로 버릴 경우 자신의 소환 소울에 구성된 유소울이 속성별로 각각 1씩 생성됩니다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 0 / +2 / +1 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=0;dp=+2;hp=+1 | while_equipped | high | ∅
  - r2 | DC+1 | passive | ∅ | ∅ | equipped_unit | modify_coin | dp_coin=+1 | while_equipped | medium | DC 의미 미확정; 원문 약어의 의미와 실행 효과 미확정; 원문 값 보존; C/AC/DC/HC=코인 계열(사용자 확인 12-10)
  - r3 | 핸드에서 소각장으로 버릴 경우 사용가능한 무소울 1을 생성 | on_discard | 자신의 핸드에서 소각장으로 이동 | ∅ | own_player | generate_soul | type=무소울;count=1;usable=true | instant | high | 1차 강화능력
  - r4 | 듀얼 유닛과 아이템 카드는 핸드에서 소각장으로 버릴 경우 자신의 소환 소울에 구성된 유소울이 속성별로 각각 1씩 생성됩니다 | on_discard | 자신의 핸드에서 소각장으로 이동 | ∅ | own_player | generate_soul | type=카드 소환 소울 구성 유소울;count=속성별 각 1 | instant | medium | 아이템 카드 공통 1차 강화 규칙; 해당 카드의 소환 소울 구성은 별도 카드 DB 대조 필요

### X02556 | 고양이손장갑 | 아이템 | 카드 1장
- 효과문: =8 / 0 / +2
- 능력_규칙설명: ▶ 해당 카드는 1차 강화능력을 가지고 있습니다. / ▶ 1차강화능력 : 핸드에서 소각장으로 버릴 경우 사용가능한 무소울 1을 생성. / ▶ 듀얼 유닛과 아이템 카드는 핸드에서 소각장으로 버릴 경우 자신의 소환 소울에 구성된 유소울이 속성별로 각각 1씩 생성됩니다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | =8 | passive | ∅ | ∅ | equipped_unit | set_stats | ap=8 | while_equipped | high | ∅
  - r2 | 0 / +2 | passive | ∅ | ∅ | equipped_unit | modify_stats | dp=0;hp=+2 | while_equipped | high | Claude 분리(12-10)
  - r3 | 핸드에서 소각장으로 버릴 경우 사용가능한 무소울 1을 생성 | on_discard | 자신의 핸드에서 소각장으로 이동 | ∅ | own_player | generate_soul | type=무소울;count=1;usable=true | instant | high | 1차 강화능력
  - r4 | 듀얼 유닛과 아이템 카드는 핸드에서 소각장으로 버릴 경우 자신의 소환 소울에 구성된 유소울이 속성별로 각각 1씩 생성됩니다 | on_discard | 자신의 핸드에서 소각장으로 이동 | ∅ | own_player | generate_soul | type=카드 소환 소울 구성 유소울;count=속성별 각 1 | instant | medium | 아이템 카드 공통 1차 강화 규칙; 해당 카드의 소환 소울 구성은 별도 카드 DB 대조 필요

### X02557 | 카라즈족쇄 | 아이템 | 카드 1장
- 효과문: +3 / -1 / +4
- 능력_규칙설명: ▶ 해당 카드는 1차 강화능력을 가지고 있습니다. / ▶ 1차강화능력 : 핸드에서 소각장으로 버릴 경우 사용가능한 무소울 1을 생성. / ▶ 듀얼 유닛과 아이템 카드는 핸드에서 소각장으로 버릴 경우 자신의 소환 소울에 구성된 유소울이 속성별로 각각 1씩 생성됩니다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +3 / -1 / +4 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+3;dp=-1;hp=+4 | while_equipped | high | ∅
  - r2 | 핸드에서 소각장으로 버릴 경우 사용가능한 무소울 1을 생성 | on_discard | 자신의 핸드에서 소각장으로 이동 | ∅ | own_player | generate_soul | type=무소울;count=1;usable=true | instant | high | 1차 강화능력
  - r3 | 듀얼 유닛과 아이템 카드는 핸드에서 소각장으로 버릴 경우 자신의 소환 소울에 구성된 유소울이 속성별로 각각 1씩 생성됩니다 | on_discard | 자신의 핸드에서 소각장으로 이동 | ∅ | own_player | generate_soul | type=카드 소환 소울 구성 유소울;count=속성별 각 1 | instant | medium | 아이템 카드 공통 1차 강화 규칙; 해당 카드의 소환 소울 구성은 별도 카드 DB 대조 필요

### X02558 | 모래요정모자 | 아이템 | 카드 1장
- 효과문: 0 / +2 / +2
- 능력_규칙설명: ▶ 해당 카드는 1차 강화능력을 가지고 있습니다. / ▶ 1차강화능력 : 핸드에서 소각장으로 버릴 경우 사용가능한 무소울 1을 생성. / ▶ 듀얼 유닛과 아이템 카드는 핸드에서 소각장으로 버릴 경우 자신의 소환 소울에 구성된 유소울이 속성별로 각각 1씩 생성됩니다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 0 / +2 / +2 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=0;dp=+2;hp=+2 | while_equipped | high | ∅
  - r2 | 핸드에서 소각장으로 버릴 경우 사용가능한 무소울 1을 생성 | on_discard | 자신의 핸드에서 소각장으로 이동 | ∅ | own_player | generate_soul | type=무소울;count=1;usable=true | instant | high | 1차 강화능력
  - r3 | 듀얼 유닛과 아이템 카드는 핸드에서 소각장으로 버릴 경우 자신의 소환 소울에 구성된 유소울이 속성별로 각각 1씩 생성됩니다 | on_discard | 자신의 핸드에서 소각장으로 이동 | ∅ | own_player | generate_soul | type=카드 소환 소울 구성 유소울;count=속성별 각 1 | instant | medium | 아이템 카드 공통 1차 강화 규칙; 해당 카드의 소환 소울 구성은 별도 카드 DB 대조 필요

### X02559 | 진주선 | 아이템 | 카드 1장
- 효과문: 0 / =3 / +1 +5%
- 능력_규칙설명: ▶ 해당 카드는 1차 강화능력을 가지고 있습니다. / ▶ 1차강화능력 : 핸드에서 소각장으로 버릴 경우 사용가능한 무소울 1을 생성. / ▶ 듀얼 유닛과 아이템 카드는 핸드에서 소각장으로 버릴 경우 자신의 소환 소울에 구성된 유소울이 속성별로 각각 1씩 생성됩니다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | =3 | passive | ∅ | ∅ | equipped_unit | set_stats | dp=3 | while_equipped | high | ∅
  - r2 | 0 / =3 / +1 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=0;hp=+1 | while_equipped | high | Claude 분리(12-10)
  - r3 | +5% | passive | ∅ | ∅ | equipped_unit | modify_coin | coin_rate=+5% | while_equipped | medium | 원문의 +%를 코인 확률 증감으로 임시 해석; 정확한 퍼센트 항목은 원문에 명시되지 않음
  - r4 | 핸드에서 소각장으로 버릴 경우 사용가능한 무소울 1을 생성 | on_discard | 자신의 핸드에서 소각장으로 이동 | ∅ | own_player | generate_soul | type=무소울;count=1;usable=true | instant | high | 1차 강화능력
  - r5 | 듀얼 유닛과 아이템 카드는 핸드에서 소각장으로 버릴 경우 자신의 소환 소울에 구성된 유소울이 속성별로 각각 1씩 생성됩니다 | on_discard | 자신의 핸드에서 소각장으로 이동 | ∅ | own_player | generate_soul | type=카드 소환 소울 구성 유소울;count=속성별 각 1 | instant | medium | 아이템 카드 공통 1차 강화 규칙; 해당 카드의 소환 소울 구성은 별도 카드 DB 대조 필요

### X02561 | 고스트엠블럼 | 아이템 | 카드 1장
- 효과문: +2 / 0 / +1 C+1 / 기술무력화 / ※ 아이템빌드업(3차강화 페널티) / 3차 강화능력을 가진 유닛에게 장 / 착시 열사, 데스상태 3턴간 부여.
- 능력_규칙설명: 기술무력화 : AP1 이상 공격시, 상대 유닛이 특수능력을 보유하고 있다면 일반공격으로 변경 후 AP/DP=0 / ◈ 아이템빌드업 : 장착시, 장착한 유닛이 3차강화능력 보유시 장착된 유닛에게 열사상태와 데스상태를 3턴간 부여한다 / ★ 열사 상태 : 소울코스트시 자신의 유소울 1개를 무소울로 교체. / ★ 데스 상태 : 상태 해제시 해당 상태가 해제된 유닛 소멸, 상태 해제로 인해 해당 유닛이 소멸될 시 보유하고 있는 모든 상태가 소멸됩니다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +2 / 0 / +1 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+2;dp=0;hp=+1 | while_equipped | high | ∅
  - r2 | C+1 | passive | ∅ | ∅ | equipped_unit | other | coin=+1 | while_equipped | medium | C 표기를 코인 수치로 해석
  - r3 | 데스상태 | on_equip | 3차 강화능력 보유 유닛에게 장착시 | ∅ | equipped_unit | apply_status | status=데스 | n_turns:3 | medium | 아이템 빌드업 페널티의 두 번째 상태
  - r4 | 기술무력화 : AP1 이상 공격시, 상대 유닛이 특수능력을 보유하고 있다면 일반공격으로 변경 후 AP/DP=0 | on_attack | AP ≥ 1; 상대가 특수능력 보유 | ∅ | opponent | replace_skill | skill=일반공격;ap=0;dp=0 | n_turns:1 | high | ∅
  - r5 | 열사상태 | on_equip | 3차 강화능력 보유 유닛에게 장착시 | ∅ | equipped_unit | apply_status | status=열사 | n_turns:3 | medium | 아이템 빌드업 페널티. 두 상태를 함께 부여하는 복합 효과
  - r6 | 소울코스트시 자신의 유소울 1개를 무소울로 교체. | on_soul_cost | 열사 상태 | ∅ | self | convert_soul | from=유소울1;to=무소울1 | n_turns:3 | high | 열사 상태 효과
  - r7 | 상태 해제시 해당 상태가 해제된 유닛 소멸 | on_status_end | 데스 상태 해제 | ∅ | self | destroy | ∅ | instant | high | 데스 상태 해제 효과
