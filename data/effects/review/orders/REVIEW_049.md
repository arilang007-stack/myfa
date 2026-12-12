# REVIEW_049 — 효과 42개 재검수 (X02210 ~ X02297, 종류: 아이템)

이 작업은 **이미 만들어진 효과 표를 원문과 다시 대조해 틀린 곳을 찾는 일**이다. 새로 분류하는 일이 아니다. 이전 맥락은 없다고 생각하고 아래 순서를 **번호대로** 따른다.

## 순서
1. **`data/effects/review/REVIEW_RULES.md`를 끝까지 읽는다.** 판정 기준·오류 유형·출력 형식이 거기 있다. (읽지 않고 시작하면 결과를 쓸 수 없다.)
2. **`data/effects/orders/LITE_RULES.md`를 끝까지 읽는다.** 허용 값(trigger/target/operation/duration)과 확정 규칙이 거기 있다.
3. 이 파일 아래의 ID 블록을 **위에서부터 하나씩** 읽는다. 블록마다 REVIEW_RULES 3장의 순서(원문 조각 나누기 → 조각마다 대응 줄 찾기 → 줄 점검 → 판정)를 **실제로 수행**한다. 코드·키워드 검색으로 자동 판정하지 않는다.
4. ID마다 판정 한 줄을 `data/effects/review/results/REVIEW_049_verdict.csv`에 쓴다 (OK / FIX / ASK).
5. FIX인 ID는 **그 ID의 줄 전체를 고친 버전**으로 `data/effects/review/results/REVIEW_049_fixrows.csv`에 쓴다 (12열 표준 형식, REVIEW_RULES 6장).
6. 제출 전에 REVIEW_RULES 8장의 자체 점검을 한다.
7. `data/effects/PROGRESS.md` 맨 아래에 한 줄 추가하고, 작업 브랜치 `chatgpt-workspace`에만 저장한다(`main`은 읽기 전용). 그다음 **멈추고** 보고한다. 다음 주문서는 사용자가 지시할 때만 시작한다.

- 결과 파일 1: `data/effects/review/results/REVIEW_049_verdict.csv`
- 결과 파일 2: `data/effects/review/results/REVIEW_049_fixrows.csv` (FIX가 하나도 없으면 헤더만 있는 파일)
- 보고 형식(한 줄): `REVIEW_049 완료. ID 42/42, OK a / FIX b / ASK c, 불확실: X0….`
- 이 파일에 있는 ID만 다룬다. 다른 ID·다른 파일의 내용을 가져와 섞지 않는다.

## 줄 표기법
현재 줄은 `r번호 | source_span | trigger | condition | cost | target | operation | value | duration | confidence | note` 순서다. `∅`는 빈칸이다. 원문의 `/`는 카드 위 줄바꿈 자리이므로 문장을 이어서 읽는다.

---

### X02210 | 스컬오닉스 | 아이템 | 카드 1장
- 효과문: +4 / -2 / +4 / 강한공포기술부여
- 능력_규칙설명: 강한공포 : 자신보다 낮거나 같은 레벨을 공격시 AP+2. / ☆ 상성효과 : 스컬오닉스 장착시 : 데스솔콜렉터N _ AP+3, HP+2. / ☆ 상성카드 : 데스솔콜렉터N.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +4 / -2 / +4 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+4;dp=-2;hp=+4 | while_equipped | high | ∅
  - r2 | 강한공포기술부여 | passive | ∅ | ∅ | equipped_unit | grant_skill | 강한공포 | while_equipped | medium | 아이템 장착 중 기술 부여
  - r3 | 자신보다 낮거나 같은 레벨을 공격시 AP+2 | on_attack | 상대 레벨 ≤ 자신 레벨 | ∅ | self | modify_stats | ap=+2 | this_attack | high | 강한공포 기술 효과; AP 증가는 자신의 공격 능력치 변화로 분류
  - r4 | 데스솔콜렉터N _ AP+3, HP+2 | passive | 스컬오닉스 장착; 대상=데스솔콜렉터N | ∅ | other | modify_stats | ap=+3;hp=+2 | while_equipped | medium | 상성효과; 지정 카드 대상

### X02211 | 블러드대거 | 아이템 | 카드 1장
- 효과문: +2 / =2 / 0 / 흡혈공격기술부여
- 능력_규칙설명: 흡혈공격 / AP1 이상으로 공격시 상대에게 준 HP 데미지의 50%를(올림) 자신의 HP에 더한다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | =2 | passive | ∅ | ∅ | equipped_unit | set_stats | dp=2 | while_equipped | high | ∅
  - r2 | +2 / =2 / 0 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+2;hp=0 | while_equipped | high | Claude 분리(12-10)
  - r3 | 흡혈공격기술부여 | passive | ∅ | ∅ | equipped_unit | grant_skill | 흡혈공격 | while_equipped | medium | 아이템 장착 중 기술 부여
  - r4 | 상대에게 준 HP 데미지의 50%를(올림) 자신의 HP에 더한다 | on_attack | AP ≥ 1 | ∅ | self | modify_stats | hp=+(준 HP 데미지x50%, 올림) | this_attack | high | 흡혈공격 효과

### X02214 | 슬리그의모루 | 아이템 | 카드 1장
- 효과문: +3 / 0 / +1 / 강철화능력부여
- 능력_규칙설명: 강철화 / AP2 이상으로 공격시 자신의 AP -2, DP +1 HP +1 한다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +3 / 0 / +1 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+3;dp=0;hp=+1 | while_equipped | high | ∅
  - r2 | 강철화능력부여 | passive | ∅ | ∅ | equipped_unit | grant_skill | 강철화능력 | while_equipped | medium | 아이템 장착 중 기술 부여
  - r3 | 자신의 AP -2 | on_attack | AP ≥ 2 | ∅ | self | modify_stats | ap=-2 | this_attack | high | 강철화 효과
  - r4 | DP +1 HP +1 한다 | on_attack | AP ≥ 2 | ∅ | self | modify_stats | dp=+1;hp=+1 | this_attack | high | 강철화 효과

### X02216 | 엔젤릭실드 | 아이템 | 카드 1장
- 효과문: -1 / ▲2 / +2 / 디펜브레스기술부여
- 능력_규칙설명: 디펜브레스 / AP1 이상으로 공격시 아군 핸드 유닛 1에 DP+1 을 한다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | -1 / ▲2 / +2 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=-1;dp=▲2;hp=+2 | while_equipped | high | ∅
  - r2 | 디펜브레스기술부여 | passive | ∅ | ∅ | equipped_unit | grant_skill | 디펜브레스 | while_equipped | medium | 아이템 장착 중 기술 부여
  - r3 | 아군 핸드 유닛 1에 DP+1 을 한다 | on_attack | AP ≥ 1 | ∅ | ally_hand_unit_one | modify_stats | dp=+1 | hand_then_1turn | high | 디펜브레스 효과; 기간정리1210:핸드유닛스탯(필드 올리기 전까지 유지, 올린 뒤 1턴 후 원복)

### X02217 | 본쏘우 | 아이템 | 카드 1장
- 효과문: +3 / =0 / +1 HC-2 / 증오능력부여
- 능력_규칙설명: 증오능력 : 자신 파괴시 적군 필드 다음 유닛 AP/DP/HP -1. / ☆ 상성효과 : 본쏘우 장착시 : 호러브링거N AP/HP+2, DC-1. / ☆ 상성카드 : 호러브링거N, 본쏘우.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | =0 | passive | ∅ | ∅ | equipped_unit | set_stats | dp=0 | while_equipped | high | ∅
  - r2 | +3 / =0 / +1 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+3;hp=+1 | while_equipped | high | Claude 분리(12-10)
  - r3 | HC-2 | passive | ∅ | ∅ | equipped_unit | modify_coin | hp_coin=-2 | while_equipped | medium | HC 의미 미확정; C/AC/DC/HC=코인 계열(사용자 확인 12-10)
  - r4 | 증오능력부여 | passive | ∅ | ∅ | equipped_unit | grant_skill | 증오능력 | while_equipped | medium | 아이템 장착 중 기술 부여
  - r5 | 적군 필드 다음 유닛 AP/DP/HP -1 | on_destroy | 자신 파괴 | ∅ | next_enemy_field_unit | modify_stats | ap=-1;dp=-1;hp=-1 | n_turns:1 | high | 증오능력 효과
  - r6 | 호러브링거N AP/HP+2, DC-1 | passive | 본쏘우 장착; 대상=호러브링거N | ∅ | other | modify_stats | ap=+2;hp=+2 | while_equipped | medium | 상성효과; 지정 카드 대상
  - r7 | 호러브링거N AP/HP+2, DC-1 | passive | 본쏘우 장착; 대상=호러브링거N | ∅ | other | modify_coin | dp_coin=-1 | while_equipped | medium | 상성효과; 지정 카드 대상; Claude 분리(12-10)

### X02219 | 붉은깃털모자 | 아이템 | 카드 1장
- 효과문: =5 / 0 / +3 -10% / 기술봉쇄기술부여
- 능력_규칙설명: 기술봉쇄 / AP1 이상으로 공격시 상대의 특수기술이 일반기술로 바뀐다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | =5 | passive | ∅ | ∅ | equipped_unit | set_stats | ap=5 | while_equipped | high | ∅
  - r2 | 0 / +3 | passive | ∅ | ∅ | equipped_unit | modify_stats | dp=0;hp=+3 | while_equipped | high | Claude 분리(12-10)
  - r3 | -10% | passive | ∅ | ∅ | equipped_unit | modify_coin | coin_rate=-10% | while_equipped | high | ∅
  - r4 | 기술봉쇄기술부여 | passive | ∅ | ∅ | equipped_unit | grant_skill | 기술봉쇄 | while_equipped | medium | 아이템 장착 중 기술 부여
  - r5 | 상대의 특수기술이 일반기술로 바뀐다 | on_attack | AP ≥ 1 | ∅ | opponent | replace_skill | skill=일반공격 | n_turns:1 | high | 기술봉쇄 효과

### X02222 | 왕국의향로 | 아이템 | 카드 1장
- 효과문: +1 / 0 / +2 C+1 -10%
- 능력_규칙설명: ☆ 상성효과 : 왕국의향로 장착시 : 태양신의전령N _ AP/DP/HP+1, C+1. / ☆ 상성카드 : 태양신의전령N.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +1 / 0 / +2 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+1;dp=0;hp=+2 | while_equipped | high | ∅
  - r2 | C+1 | passive | ∅ | ∅ | equipped_unit | modify_coin | coin=+1 | while_equipped | medium | C 의미 미확정; C/AC/DC/HC=코인 계열(사용자 확인 12-10)
  - r3 | -10% | passive | ∅ | ∅ | equipped_unit | modify_coin | coin_rate=-10% | while_equipped | high | ∅
  - r4 | 태양신의전령N _ AP/DP/HP+1, C+1 | passive | 왕국의향로 장착; 대상=태양신의전령N | ∅ | other | modify_stats | ap=+1;dp=+1;hp=+1 | while_equipped | medium | 상성 지정 카드가 대상이나 현재 target 허용값에 카드명 지정 항목이 없어 other로 보류
  - r5 | 태양신의전령N _ AP/DP/HP+1, C+1 | passive | 왕국의향로 장착; 대상=태양신의전령N | ∅ | other | modify_coin | coin=+1 | while_equipped | medium | 상성 지정 카드가 대상이나 현재 target 허용값에 카드명 지정 항목이 없어 other로 보류; Claude 분리(12-10)

### X02225 | 수험생의포크 | 아이템 | 카드 1장
- 효과문: 0 / =1 / +2 AC+1
- 능력_규칙설명: 수험생의포크 카드는 2009년 11월 11일(수) 정기점검전까지만 판매됩니다. / 상성효과 / 수험생의포크 → 양수험생 : DP+1, HC+1
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | =1 | passive | ∅ | ∅ | equipped_unit | set_stats | dp=1 | while_equipped | high | ∅
  - r2 | 0 / =1 / +2 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=0;hp=+2 | while_equipped | high | Claude 분리(12-10)
  - r3 | AC+1 | passive | ∅ | ∅ | equipped_unit | modify_coin | ap_coin=+1 | while_equipped | medium | AC 의미 미확정; C/AC/DC/HC=코인 계열(사용자 확인 12-10)
  - r4 | 양수험생 : DP+1, HC+1 | passive | 상성효과; 수험생의포크→양수험생 | ∅ | other | modify_stats | dp=+1 | while_equipped | low | 상성효과; HC 의미 미확정
  - r5 | 양수험생 : DP+1, HC+1 | passive | 상성효과; 수험생의포크→양수험생 | ∅ | other | modify_coin | hp_coin=+1 | while_equipped | medium | 상성효과; HC 의미 미확정; Claude 분리(12-10); C/AC/DC/HC=코인 계열(사용자 확인 12-10)

### X02226 | 악령의두개골 | 아이템 | 카드 1장
- 효과문: 0 / ▼2 / +3 HC-2 / 기술봉쇄기술부여
- 능력_규칙설명: 기술봉쇄 / AP1 이상으로 공격시 상대의 특수기술이 일반기술로 바뀐다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 0 / ▼2 / +3 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=0;dp=▼2;hp=+3 | while_equipped | high | ∅
  - r2 | HC-2 | passive | ∅ | ∅ | equipped_unit | modify_coin | hp_coin=-2 | while_equipped | medium | HC 의미 미확정; C/AC/DC/HC=코인 계열(사용자 확인 12-10)
  - r3 | 기술봉쇄기술부여 | passive | ∅ | ∅ | equipped_unit | grant_skill | 기술봉쇄 | while_equipped | medium | 아이템 장착 중 기술 부여
  - r4 | 상대의 특수기술이 일반기술로 바뀐다 | on_attack | AP ≥ 1 | ∅ | opponent | replace_skill | skill=일반공격 | n_turns:1 | high | 기술봉쇄 효과

### X02227 | 화염의장궁 | 아이템 | 카드 1장
- 효과문: =9 / 0 / +1 DC-2 / 화염공격기술부여
- 능력_규칙설명: 화염공격 / AP1 이상으로 공격시 상대는 DP-1, HP-1(DP에 막힐 시 무효)
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | =9 | passive | ∅ | ∅ | equipped_unit | set_stats | ap=9 | while_equipped | high | ∅
  - r2 | 0 / +1 | passive | ∅ | ∅ | equipped_unit | modify_stats | dp=0;hp=+1 | while_equipped | high | Claude 분리(12-10)
  - r3 | DC-2 | passive | ∅ | ∅ | equipped_unit | modify_coin | dp_coin=-2 | while_equipped | medium | DC 의미 미확정; C/AC/DC/HC=코인 계열(사용자 확인 12-10)
  - r4 | 화염공격기술부여 | passive | ∅ | ∅ | equipped_unit | grant_skill | 화염공격 | while_equipped | medium | 아이템 장착 중 기술 부여
  - r5 | 상대는 DP-1 | on_attack | AP ≥ 1 | ∅ | opponent | modify_stats | dp=-1 | n_turns:1 | high | ∅
  - r6 | HP-1(DP에 막힐 시 무효) | on_attack | AP ≥ 1; DP에 막히지 않을 때 | ∅ | opponent | modify_stats | hp=-1 | n_turns:1 | high | ∅

### X02229 | 그린애플크림 | 아이템 | 카드 1장
- 효과문: +2 / =0 / +2 +15%
- 능력_규칙설명: ☆ 상성효과 : 그린애플크림N 장착시 : 풀블룸만드라N _ AP+2, HP+1. / ☆ 상성카드 : 풀블룸만드라N.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | =0 | passive | ∅ | ∅ | equipped_unit | set_stats | dp=0 | while_equipped | high | ∅
  - r2 | +2 / =0 / +2 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+2;hp=+2 | while_equipped | high | Claude 분리(12-10)
  - r3 | +15% | passive | ∅ | ∅ | equipped_unit | modify_coin | coin_rate=+15% | while_equipped | high | ∅
  - r4 | 풀블룸만드라N _ AP+2, HP+1 | passive | 그린애플크림N 장착; 대상=풀블룸만드라N | ∅ | other | modify_stats | ap=+2;hp=+1 | while_equipped | medium | 상성 지정 카드가 대상이나 현재 target 허용값에 카드명 지정 항목이 없어 other로 보류

### X02230 | 퓨전클로드 | 아이템 | 카드 1장
- 효과문: +4 / =0 / +2 HC+1
- 능력_규칙설명: ☆ 상성효과 : 퓨전클로드N 장착시 : 소드댄서N _ HP+1, C+1. / ☆ 상성카드 : 소드댄서N.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | =0 | passive | ∅ | ∅ | equipped_unit | set_stats | dp=0 | while_equipped | high | ∅
  - r2 | +4 / =0 / +2 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+4;hp=+2 | while_equipped | high | Claude 분리(12-10)
  - r3 | HC+1 | passive | ∅ | ∅ | equipped_unit | modify_coin | hp_coin=+1 | while_equipped | medium | HC 의미 미확정; C/AC/DC/HC=코인 계열(사용자 확인 12-10)
  - r4 | 소드댄서N _ HP+1, C+1 | passive | 퓨전클로드N 장착; 대상=소드댄서N | ∅ | other | modify_stats | hp=+1 | while_equipped | medium | 상성 지정 카드가 대상이나 현재 target 허용값에 카드명 지정 항목이 없어 other로 보류
  - r5 | 소드댄서N _ HP+1, C+1 | passive | 퓨전클로드N 장착; 대상=소드댄서N | ∅ | other | modify_coin | coin=+1 | while_equipped | medium | 상성 지정 카드가 대상이나 현재 target 허용값에 카드명 지정 항목이 없어 other로 보류; Claude 분리(12-10)

### X02235 | 아쿠아링 | 아이템 | 카드 1장
- 효과문: +3 / =0 / +2 AC-1 +10%
- 능력_규칙설명: ☆ 상성효과 : AP/HP+1, HC+1. / ☆ 상성카드 : 제독.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | =0 | passive | ∅ | ∅ | equipped_unit | set_stats | dp=0 | while_equipped | high | ∅
  - r2 | +3 / =0 / +2 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+3;hp=+2 | while_equipped | high | Claude 분리(12-10)
  - r3 | AC-1 | passive | ∅ | ∅ | equipped_unit | modify_coin | ap_coin=-1 | while_equipped | medium | AC 의미 미확정; C/AC/DC/HC=코인 계열(사용자 확인 12-10)
  - r4 | +10% | passive | ∅ | ∅ | equipped_unit | modify_coin | coin_rate=+10% | while_equipped | high | ∅
  - r5 | AP/HP+1 | passive | 상성카드=제독 | ∅ | other | modify_stats | ap=+1;hp=+1 | while_equipped | medium | 상성 지정 카드 대상
  - r6 | HC+1 | passive | 상성카드=제독 | ∅ | other | modify_coin | hp_coin=+1 | while_equipped | medium | 상성 지정 카드 대상; HC 의미 미확정; C/AC/DC/HC=코인 계열(사용자 확인 12-10)

### X02247 | 코스튬박스 | 아이템 | 카드 1장
- 효과문: +1 / +1 / +1 / 코스튬능력부여
- 능력_규칙설명: 코스튬 / 적 1 파괴시 아군 필드 다음 위치 아이템 미착용 유니트1에게 해당 유니트 속성에 따른 지정된 아이템 장착. / 암흑 : 다크슈트 ( +2 / =0 / +2, +5% ) / 불 : 산타복 ( +3 / -1 / +1, +10% ) / 물 : 옥빛한복 ( +1 / =1 / +1, +5% ) / 숲 : 밀리터리복 ( -1 / =0 / +3, +10% ) / 금속 : 힙합의상 ( -1 / +1 / +1, +15% ) / 대지 : 그레이자켓 ( +1 / =2 / 0, +5% ) / 빛 : 순백의드레스 ( 0 / =0 / +2, +20% )
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +1 / +1 / +1 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+1;dp=+1;hp=+1 | while_equipped | high | ∅
  - r2 | 코스튬능력부여 | passive | ∅ | ∅ | equipped_unit | grant_skill | 코스튬 | while_equipped | medium | 아이템 장착 중 기술 부여
  - r3 | 적 1 파괴시 아군 필드 다음 위치 아이템 미착용 유니트1에게 해당 유니트 속성에 따른 지정된 아이템 장착 | on_kill | 적 1 파괴; 아군 필드 다음 위치의 아이템 미착용 유닛 1 | ∅ | next_ally_field_unit | equip_card | 속성별 코스튬 장착: 암흑=다크슈트(+2/=0/+2,+5%); 불=산타복(+3/-1/+1,+10%); 물=옥빛한복(+1/=1/+1,+5%); 숲=밀리터리복(-1/=0/+3,+10%); 금속=힙합의상(-1/+1/+1,+15%); 대지=그레이자켓(+1/=2/0,+5%); 빛=순백의드레스(0/=0/+2,+20%) | instant | medium | 속성별 지정 아이템 장착; 대상의 '다음 위치' 슬롯 탐색 상세 규칙은 미확정

### X02252 | 스케일마스터 | 아이템 | 카드 1장
- 효과문: -2 / =2 / +2
- 능력_규칙설명: ☆ 상성효과 : 스케일마스터 장착시 : 워락커맨더N _ DP+1, HP+3. / ☆ 상성카드 : 워락커맨더N.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | =2 | passive | ∅ | ∅ | equipped_unit | set_stats | dp=2 | while_equipped | high | ∅
  - r2 | -2 / =2 / +2 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=-2;hp=+2 | while_equipped | high | Claude 분리(12-10)
  - r3 | 워락커맨더N _ DP+1, HP+3 | passive | 스케일마스터 장착; 대상=워락커맨더N | ∅ | other | modify_stats | dp=+1;hp=+3 | while_equipped | medium | 상성 지정 카드가 대상이나 현재 target 허용값에 카드명 지정 항목이 없어 other로 보류

### X02260 | 검게변한바위 | 아이템 | 카드 1장
- 효과문: 0 / =0 / =8 +5%
- 능력_규칙설명: ☆ 상성효과 : 검게변한바위N 장착시 : 어스홀더N _ AP+1, C+1. / ☆ 상성카드 : 어스홀더N.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | =0 / =8 | passive | ∅ | ∅ | equipped_unit | set_stats | dp=0;hp=8 | while_equipped | high | ∅
  - r2 | 0 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=0 | while_equipped | high | Claude 분리(12-10)
  - r3 | +5% | passive | ∅ | ∅ | equipped_unit | modify_coin | coin_rate=+5% | while_equipped | high | ∅
  - r4 | 어스홀더N _ AP+1, C+1 | passive | 검게변한바위N 장착; 대상=어스홀더N | ∅ | other | modify_stats | ap=+1 | while_equipped | medium | 상성 지정 카드가 대상이나 현재 target 허용값에 카드명 지정 항목이 없어 other로 보류
  - r5 | 어스홀더N _ AP+1, C+1 | passive | 검게변한바위N 장착; 대상=어스홀더N | ∅ | other | modify_coin | coin=+1 | while_equipped | medium | 상성 지정 카드가 대상이나 현재 target 허용값에 카드명 지정 항목이 없어 other로 보류; Claude 분리(12-10)

### X02262 | 부패한뼈 | 아이템 | 카드 1장
- 효과문: +3 / 0 / +3 C-1
- 능력_규칙설명: - 아이템 빌드업으로 추가된 LP 추가 기능은 2010년 11월 10일 리콜로 삭제되었음을 안내해 드립니다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +3 / 0 / +3 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+3;dp=0;hp=+3 | while_equipped | high | ∅
  - r2 | C-1 | passive | ∅ | ∅ | equipped_unit | modify_coin | coin=-1 | while_equipped | medium | C 의미 미확정; C/AC/DC/HC=코인 계열(사용자 확인 12-10)

### X02266 | 드래곤헬름 | 아이템 | 카드 1장
- 효과문: +2 / ▲2 / +1 +5% / 기술감지기술부여
- 능력_규칙설명: 기술감지 / AP 1이상으로 공격시, 적 유닛이 일반공격 유닛이 아닐 경우 +1추가 데미지.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +2 / ▲2 / +1 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+2;dp=▲2;hp=+1 | while_equipped | high | ∅
  - r2 | +5% | passive | ∅ | ∅ | equipped_unit | modify_coin | coin_rate=+5% | while_equipped | high | ∅
  - r3 | 기술감지기술부여 | passive | ∅ | ∅ | equipped_unit | grant_skill | 기술감지 | while_equipped | medium | 아이템 장착 중 기술 부여
  - r4 | 적 유닛이 일반공격 유닛이 아닐 경우 +1추가 데미지 | on_attack | AP ≥ 1; 적 유닛이 일반공격 유닛이 아님 | ∅ | opponent | add_bonus_damage | 1 | this_attack | high | 기술감지 효과

### X02267 | 고운모래 | 아이템 | 카드 1장
- 효과문: +2 / =2 / +2 / 분기공격기술부여
- 능력_규칙설명: 분기공격 / AP1이상으로 공격시, 상대 유닛이 DP1이상이면, AP+2/HP+1.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | =2 | passive | ∅ | ∅ | equipped_unit | set_stats | dp=2 | while_equipped | high | ∅
  - r2 | +2 / =2 / +2 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+2;hp=+2 | while_equipped | high | Claude 분리(12-10)
  - r3 | 분기공격기술부여 | passive | ∅ | ∅ | equipped_unit | grant_skill | 분기공격 | while_equipped | medium | 아이템 장착 중 기술 부여
  - r4 | 상대 유닛이 DP1이상이면, AP+2 | on_attack | AP ≥ 1; 상대 DP ≥ 1 | ∅ | self | modify_stats | ap=+2 | this_attack | high | 분기공격 효과
  - r5 | HP+1 | on_attack | AP ≥ 1; 상대 DP ≥ 1 | ∅ | self | modify_stats | hp=+1 | this_attack | high | 분기공격 효과

### X02268 | 천사의깃털 | 아이템 | 카드 1장
- 효과문: -1 / 0 / +3 +10% / 소울트렌스기술부여
- 능력_규칙설명: 소울트렌스 / AP1이상으로 공격시, 상대 유닛의 무소울 수만큼 AP를 더해서 공격.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | -1 / 0 / +3 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=-1;dp=0;hp=+3 | while_equipped | high | ∅
  - r2 | +10% | passive | ∅ | ∅ | equipped_unit | modify_coin | coin_rate=+10% | while_equipped | high | ∅
  - r3 | 소울트렌스기술부여 | passive | ∅ | ∅ | equipped_unit | grant_skill | 소울트렌스 | while_equipped | medium | 아이템 장착 중 기술 부여
  - r4 | 상대 유닛의 무소울 수만큼 AP를 더해서 공격 | on_attack | AP ≥ 1 | ∅ | self | set_attack_power | AP=AP+상대 무소울 수 | this_attack | medium | 소울트렌스 효과

### X02270 | 칠흑의드레스 | 아이템 | 카드 1장
- 효과문: +1 / +1 / +1 HC-2 / 저주공격기술부여
- 능력_규칙설명: 저주공격 / AP1 이상으로 공격시 상대 AP-2 , DP-2
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +1 / +1 / +1 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+1;dp=+1;hp=+1 | while_equipped | high | ∅
  - r2 | HC-2 | passive | ∅ | ∅ | equipped_unit | modify_coin | hp_coin=-2 | while_equipped | medium | HC 의미 미확정; C/AC/DC/HC=코인 계열(사용자 확인 12-10)
  - r3 | 저주공격기술부여 | passive | ∅ | ∅ | equipped_unit | grant_skill | 저주공격 | while_equipped | medium | 아이템 장착 중 기술 부여
  - r4 | 상대 AP-2 | on_attack | AP ≥ 1 | ∅ | opponent | modify_stats | ap=-2 | n_turns:1 | high | ∅
  - r5 | DP-2 | on_attack | AP ≥ 1 | ∅ | opponent | modify_stats | dp=-2 | n_turns:1 | high | ∅

### X02271 | 폭탄화살 | 아이템 | 카드 1장
- 효과문: +4 / -1 / +1 / 화염공격기술부여
- 능력_규칙설명: 화염공격 / AP1 이상으로 공격시 상대는 DP-1, HP-1(DP에 막힐 시 무효)
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +4 / -1 / +1 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+4;dp=-1;hp=+1 | while_equipped | high | ∅
  - r2 | 화염공격기술부여 | passive | ∅ | ∅ | equipped_unit | grant_skill | 화염공격 | while_equipped | medium | 아이템 장착 중 기술 부여
  - r3 | 상대는 DP-1 | on_attack | AP ≥ 1 | ∅ | opponent | modify_stats | dp=-1 | n_turns:1 | high | ∅
  - r4 | HP-1(DP에 막힐 시 무효) | on_attack | AP ≥ 1; DP에 막히지 않을 때 | ∅ | opponent | modify_stats | hp=-1 | n_turns:1 | high | ∅

### X02273 | 목재폭탄 | 아이템 | 카드 1장
- 효과문: +1 / +1 / +3 / 자폭공격기술부여
- 능력_규칙설명: 자폭공격 / 자신의 AP/DP/HP를 모두 더해서 공격한다. 공격후 소멸.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +1 / +1 / +3 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+1;dp=+1;hp=+3 | while_equipped | high | ∅
  - r2 | 자폭공격기술부여 | passive | ∅ | ∅ | equipped_unit | grant_skill | 자폭공격 | while_equipped | medium | 아이템 장착 중 기술 부여
  - r3 | 자신의 AP/DP/HP를 모두 더해서 공격한다 | on_attack | ∅ | ∅ | self | set_attack_power | AP=AP+DP+HP | this_attack | high | 자폭공격 효과
  - r4 | 공격후 소멸 | on_attack | ∅ | ∅ | self | destroy | ∅ | instant | high | 자폭공격 효과; 공격 후 자신 파괴

### X02274 | 타로카드 | 아이템 | 카드 1장
- 효과문: +1 / =0 / +4 / 타임어택기술부여
- 능력_규칙설명: 타임어택 / AP1이상으로 공격시, Turn의 1의 자리수로 상대를 공격한다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | =0 | passive | ∅ | ∅ | equipped_unit | set_stats | dp=0 | while_equipped | high | ∅
  - r2 | +1 / =0 / +4 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+1;hp=+4 | while_equipped | high | Claude 분리(12-10)
  - r3 | 타임어택기술부여 | passive | ∅ | ∅ | equipped_unit | grant_skill | 타임어택 | while_equipped | medium | 아이템 장착 중 기술 부여
  - r4 | Turn의 1의 자리수로 상대를 공격한다 | on_attack | AP ≥ 1 | ∅ | self | set_attack_power | AP=Turn의 1의 자리수 | this_attack | medium | 타임어택 효과; Turn 기준 미확정

### X02276 | 투명한유리잔 | 아이템 | 카드 1장
- 효과문: -3 / 0 / +5 / 기술감지능력부여
- 능력_규칙설명: 기술감지 / AP 1이상으로 공격시, 적 유닛이 일반공격 유닛이 아닐 경우 +1추가 데미지.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | -3 / 0 / +5 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=-3;dp=0;hp=+5 | while_equipped | high | ∅
  - r2 | 기술감지능력부여 | passive | ∅ | ∅ | equipped_unit | grant_skill | 기술감지 | while_equipped | medium | 아이템 장착 중 기술 부여
  - r3 | 적 유닛이 일반공격 유닛이 아닐 경우 +1추가 데미지 | on_attack | AP ≥ 1; 적 유닛이 일반공격 유닛이 아님 | ∅ | opponent | add_bonus_damage | 1 | this_attack | high | 기술감지 효과

### X02277 | 트윈스컬소드 | 아이템 | 카드 1장
- 효과문: ▲4 / 0 / 0 / 연속공격기술부여
- 능력_규칙설명: 연속공격 / AP1 이상으로 공격시 AP 1 감소후 x2 의 AP로 공격한다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | ▲4 / 0 / 0 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=▲4;dp=0;hp=0 | while_equipped | high | ∅
  - r2 | 연속공격기술부여 | passive | ∅ | ∅ | equipped_unit | grant_skill | 연속공격 | while_equipped | medium | 아이템 장착 중 기술 부여
  - r3 | AP 1 감소후 x2 의 AP로 공격한다 | on_attack | AP ≥ 1 | ∅ | self | set_attack_power | AP=(AP-1)*2 | this_attack | medium | 연속공격 효과

### X02278 | 악마의항아리 | 아이템 | 카드 1장
- 효과문: 0 / ▼4 / 0 / 일반공격기술부여
- 능력_규칙설명: - 아이템 빌드업으로 추가된 LP 추가 기능은 2010년 11월 10일 리콜로 삭제되었음을 안내해 드립니다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 0 / ▼4 / 0 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=0;dp=▼4;hp=0 | while_equipped | high | ∅
  - r2 | 일반공격기술부여 | passive | ∅ | ∅ | equipped_unit | grant_skill | 일반공격 | while_equipped | medium | 아이템 장착 중 기술 부여

### X02279 | 인어의보석 | 아이템 | 카드 1장
- 효과문: 0 / ▲3 / 0 / 기술간파능력부여
- 능력_규칙설명: 기술간파 : AP1 이상으로 공격시 적군 기술 보유 유닛이면 AP,DP = 0이 된다. / ☆ 상성카드 : 허밍세이렌N. / ☆ 상성효과 : 인어의보석 장착시 허밍세이렌N -> AP/HP+1, C+1.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 0 / ▲3 / 0 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=0;dp=▲3;hp=0 | while_equipped | high | ∅
  - r2 | 기술간파능력부여 | passive | ∅ | ∅ | equipped_unit | grant_skill | 기술간파 | while_equipped | medium | 아이템 장착 중 기술 부여
  - r3 | 적군 기술 보유 유닛이면 AP,DP = 0이 된다 | on_attack | AP ≥ 1; 적 유닛이 기술 보유 | ∅ | opponent | set_stats | ap=0;dp=0 | n_turns:1 | high | 기술간파 효과
  - r4 | 허밍세이렌N -> AP/HP+1, C+1 | passive | 인어의보석 장착; 대상=허밍세이렌N | ∅ | other | modify_stats | ap=+1;hp=+1 | while_equipped | low | 상성효과; C 의미 미확정
  - r5 | 허밍세이렌N -> AP/HP+1, C+1 | passive | 인어의보석 장착; 대상=허밍세이렌N | ∅ | other | modify_coin | coin=+1 | while_equipped | medium | 상성효과; C 의미 미확정; Claude 분리(12-10); C/AC/DC/HC=코인 계열(사용자 확인 12-10)

### X02283 | 프레야만능키 | 아이템 | 카드 1장
- 효과문: +3 / 0 / +3 / 분기공격기술부여
- 능력_규칙설명: 분기공격 / AP1이상으로 공격시, 상대 유닛이 DP1이상이면, AP+2/HP+1.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +3 / 0 / +3 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+3;dp=0;hp=+3 | while_equipped | high | ∅
  - r2 | 분기공격기술부여 | passive | ∅ | ∅ | equipped_unit | grant_skill | 분기공격 | while_equipped | medium | 아이템 장착 중 기술 부여
  - r3 | 상대 유닛이 DP1이상이면, AP+2 | on_attack | AP ≥ 1; 상대 DP ≥ 1 | ∅ | self | modify_stats | ap=+2 | this_attack | high | 분기공격 효과
  - r4 | HP+1 | on_attack | AP ≥ 1; 상대 DP ≥ 1 | ∅ | self | modify_stats | hp=+1 | this_attack | high | 분기공격 효과

### X02284 | 마녀의비약 | 아이템 | 카드 1장
- 효과문: +2 / +3 / -1 / 일반공격기술부여
- 능력_규칙설명: ☆ 상성효과 : 마녀의비약 장착시 : 이블크로우N _ AP/HP+2, DC-1. / ☆ 상성카드 : 이블크로우N.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +2 / +3 / -1 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+2;dp=+3;hp=-1 | while_equipped | high | ∅
  - r2 | 이블크로우N _ AP/HP+2, DC-1 | passive | 마녀의비약 장착; 대상=이블크로우N | ∅ | other | modify_stats | ap=+2;hp=+2 | while_equipped | medium | 상성 지정 카드가 대상이나 현재 target 허용값에 카드명 지정 항목이 없어 other로 보류
  - r3 | 이블크로우N _ AP/HP+2, DC-1 | passive | 마녀의비약 장착; 대상=이블크로우N | ∅ | other | modify_coin | dp_coin=-1 | while_equipped | medium | 상성 지정 카드가 대상이나 현재 target 허용값에 카드명 지정 항목이 없어 other로 보류; Claude 분리(12-10)

### X02285 | 지옥의통행증 | 아이템 | 카드 1장
- 효과문: ▲8 / 0 / 0 / 기술봉쇄기술부여
- 능력_규칙설명: 기술봉쇄 / AP1 이상으로 공격시 상대의 특수기술이 일반기술로 바뀐다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | ▲8 / 0 / 0 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=▲8;dp=0;hp=0 | while_equipped | high | ∅
  - r2 | 기술봉쇄기술부여 | passive | ∅ | ∅ | equipped_unit | grant_skill | 기술봉쇄 | while_equipped | medium | 아이템 장착 중 기술 부여
  - r3 | 상대의 특수기술이 일반기술로 바뀐다 | on_attack | AP ≥ 1 | ∅ | opponent | replace_skill | skill=일반공격 | n_turns:1 | high | 기술봉쇄 효과

### X02287 | 각성의열매 | 아이템 | 카드 1장
- 효과문: =6 / =0 / +1 / 광분공격기술부여
- 능력_규칙설명: 광분공격 : 공격시 자신의 HP=1, 감소한 HP가 AP에 더해진다(추가데미지). / ☆ 상성효과 : 각성의열매 장착시 : 메탈팬더N _ DP+1, HP+3. / ☆ 상성카드 : 메탈팬더N.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | =6 / =0 | passive | ∅ | ∅ | equipped_unit | set_stats | ap=6;dp=0 | while_equipped | high | ∅
  - r2 | +1 | passive | ∅ | ∅ | equipped_unit | modify_stats | hp=+1 | while_equipped | high | Claude 분리(12-10)
  - r3 | 광분공격기술부여 | passive | ∅ | ∅ | equipped_unit | grant_skill | 광분공격 | while_equipped | medium | 아이템 장착 중 기술 부여
  - r4 | 공격시 자신의 HP=1 | on_attack | ∅ | ∅ | self | set_stats | hp=1 | this_attack | high | 광분공격 효과
  - r5 | 감소한 HP가 AP에 더해진다(추가데미지) | on_attack | ∅ | ∅ | opponent | add_bonus_damage | 감소한 HP | this_attack | high | 광분공격 효과
  - r6 | 메탈팬더N _ DP+1, HP+3 | passive | 각성의열매 장착; 대상=메탈팬더N | ∅ | other | modify_stats | dp=+1;hp=+3 | while_equipped | medium | 상성 지정 카드가 대상이나 현재 target 허용값에 카드명 지정 항목이 없어 other로 보류

### X02288 | 용병의활 | 아이템 | 카드 1장
- 효과문: =7 / =0 / +1 -10% / 장거리공격기술부여
- 능력_규칙설명: 장거리공격 / AP1 이상으로 공격시 상대에게 데미지를 주면 반격받지 않는다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | =7 / =0 | passive | ∅ | ∅ | equipped_unit | set_stats | ap=7;dp=0 | while_equipped | high | ∅
  - r2 | +1 | passive | ∅ | ∅ | equipped_unit | modify_stats | hp=+1 | while_equipped | high | Claude 분리(12-10)
  - r3 | -10% | passive | ∅ | ∅ | equipped_unit | modify_coin | coin_rate=-10% | while_equipped | high | ∅
  - r4 | 장거리공격기술부여 | passive | ∅ | ∅ | equipped_unit | grant_skill | 장거리공격 | while_equipped | medium | 아이템 장착 중 기술 부여
  - r5 | 상대에게 데미지를 주면 반격받지 않는다 | on_attack | AP ≥ 1; 상대에게 데미지를 줌 | ∅ | opponent | no_counterattack | ∅ | this_attack | high | 장거리공격 효과

### X02289 | 삼쉬르 | 아이템 | 카드 1장
- 효과문: +3 / 0 / +1 / 분기공격기술부여
- 능력_규칙설명: 분기공격 / AP1이상으로 공격시, 상대 유닛이 DP1이상이면, AP+2/HP+1.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +3 / 0 / +1 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+3;dp=0;hp=+1 | while_equipped | high | ∅
  - r2 | 분기공격기술부여 | passive | ∅ | ∅ | equipped_unit | grant_skill | 분기공격 | while_equipped | medium | 아이템 장착 중 기술 부여
  - r3 | 상대 유닛이 DP1이상이면, AP+2 | on_attack | AP ≥ 1; 상대 DP ≥ 1 | ∅ | self | modify_stats | ap=+2 | this_attack | high | 분기공격 효과
  - r4 | HP+1 | on_attack | AP ≥ 1; 상대 DP ≥ 1 | ∅ | self | modify_stats | hp=+1 | this_attack | high | 분기공격 효과

### X02290 | 예언자의구슬 | 아이템 | 카드 1장
- 효과문: +3 / -2 / +4 / 기술간파능력부여
- 능력_규칙설명: 기술간파 / AP1 이상으로 공격시 적군 기술 보유 유닛이면 AP,DP = 0이 된다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +3 / -2 / +4 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+3;dp=-2;hp=+4 | while_equipped | high | ∅
  - r2 | 기술간파능력부여 | passive | ∅ | ∅ | equipped_unit | grant_skill | 기술간파 | while_equipped | medium | 아이템 장착 중 기술 부여
  - r3 | 적군 기술 보유 유닛이면 AP,DP = 0이 된다 | on_attack | AP ≥ 1; 적 유닛이 기술 보유 | ∅ | opponent | set_stats | ap=0;dp=0 | n_turns:1 | high | 기술간파 효과

### X02291 | 애머시스트 | 아이템 | 카드 1장
- 효과문: +1 / +1 / +1 / 혼령매료능력부여
- 능력_규칙설명: 혼령매료 / 공격시 상대에게 데미지를 주지 못한 경우 상대 유닛에 속박상태1턴, 일반공격기술을 부여해 아군 필드 맨뒤로 이동. / 2010년 여름 대박부스터 이벤트에서 획득 가능합니다. / 대박 부스터에서 직접 뽑으시거나, 카핀 탈리스만을 통해 획득하실 수 있습니다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +1 / +1 / +1 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+1;dp=+1;hp=+1 | while_equipped | high | ∅
  - r2 | 혼령매료능력부여 | passive | ∅ | ∅ | equipped_unit | grant_skill | 혼령매료 | while_equipped | medium | 아이템 장착 중 기술 부여
  - r3 | 상대에게 데미지를 주지 못한 경우 상대 유닛에 속박상태1턴 | on_attack | 공격 후 상대에게 데미지를 주지 못함 | ∅ | opponent | apply_status | status=속박 | n_turns:1 | high | 혼령매료 효과
  - r4 | 일반공격기술을 부여해 | on_attack | 공격 후 상대에게 데미지를 주지 못함 | ∅ | opponent | grant_skill | 일반공격 | n_turns:1 | high | 혼령매료 효과
  - r5 | 아군 필드 맨뒤로 이동 | on_attack | 공격 후 상대에게 데미지를 주지 못함 | ∅ | opponent | move_card | to=ally_field_last | instant | high | 혼령매료 효과; 상대 유닛을 아군 필드 맨뒤로 이동

### X02292 | 스피넬 | 아이템 | 카드 1장
- 효과문: +1 / +1 / +1 / 파이어송능력부여
- 능력_규칙설명: 파이어송 / 적 1파괴시, 행동가능한 아군 필드 다음 유닛1에게 하급분노 상태 3턴간 부여. / 2010년 여름 대박부스터 이벤트에서 획득 가능합니다. / 대박 부스터에서 직접 뽑으시거나, 카핀 탈리스만을 통해 획득하실 수 있습니다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +1 / +1 / +1 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+1;dp=+1;hp=+1 | while_equipped | high | ∅
  - r2 | 파이어송능력부여 | passive | ∅ | ∅ | equipped_unit | grant_skill | 파이어송 | while_equipped | medium | 아이템 장착 중 기술 부여
  - r3 | 행동가능한 아군 필드 다음 유닛1에게 하급분노 상태 3턴간 부여 | on_kill | 적 1 파괴; 대상이 행동 가능 | ∅ | next_ally_field_unit | apply_status | status=하급분노 | n_turns:3 | high | 파이어송 효과

### X02293 | 소달라이트 | 아이템 | 카드 1장
- 효과문: +1 / +1 / +1 / 빙결공격기술부여
- 능력_규칙설명: 빙결공격 : AP1 이상 공격시, 상대 유닛에게 빙결상태 2턴간 부여. 이미 상대에게 빙결상태가 부여되어 있는 경우 상위 빙결상태를 2턴간 부여.(상급인 경우는 상급 2턴 부여)
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +1 / +1 / +1 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+1;dp=+1;hp=+1 | while_equipped | high | ∅
  - r2 | 빙결공격기술부여 | passive | ∅ | ∅ | equipped_unit | grant_skill | 빙결공격 | while_equipped | medium | 아이템 장착 중 기술 부여
  - r3 | 상대 유닛에게 빙결상태 2턴간 부여 | on_attack | AP ≥ 1; 상대에게 빙결상태 없음 | ∅ | opponent | apply_status | status=빙결 | n_turns:2 | high | 빙결공격 효과
  - r4 | 이미 상대에게 빙결상태가 부여되어 있는 경우 상위 빙결상태를 2턴간 부여 | on_attack | AP ≥ 1; 상대에게 이미 빙결상태 있음 | ∅ | opponent | apply_status | status=상위빙결 | n_turns:2 | medium | 상위 빙결 단계의 세부 등급은 note에 남김

### X02294 | 패리도트 | 아이템 | 카드 1장
- 효과문: +1 / +1 / +1 / 숲의연합능력부여
- 능력_규칙설명: 숲의연합 / AP1 이상 공격시, 자신제외한 아군필드 숲 속성 유닛수 만큼 자신의 AP/HP 증가 후 공격. / 2010년 여름 대박부스터 이벤트에서 획득 가능합니다. / 대박 부스터에서 직접 뽑으시거나, 카핀 탈리스만을 통해 획득하실 수 있습니다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +1 / +1 / +1 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+1;dp=+1;hp=+1 | while_equipped | high | ∅
  - r2 | 숲의연합능력부여 | passive | ∅ | ∅ | equipped_unit | grant_skill | 숲의연합 | while_equipped | medium | 아이템 장착 중 기술 부여
  - r3 | 자신제외한 아군필드 숲 속성 유닛수 만큼 자신의 AP/HP 증가 후 공격 | on_attack | AP ≥ 1 | ∅ | self | modify_stats | ap=+(아군 숲 속성 유닛 수);hp=+(아군 숲 속성 유닛 수) | this_attack | medium | 숲의연합 효과; 자신 제외 수를 기준으로 함

### X02295 | 해머타이트 | 아이템 | 카드 1장
- 효과문: +1 / +1 / +1 / 코인이용능력부여
- 능력_규칙설명: 코인이용 / AP1 이상 공격시, 자신 코인 앞면 수 만큼 자신의 AP/HP 증가 후 공격. / 2010년 여름 대박부스터 이벤트에서 획득 가능합니다. / 대박 부스터에서 직접 뽑으시거나, 카핀 탈리스만을 통해 획득하실 수 있습니다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +1 / +1 / +1 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+1;dp=+1;hp=+1 | while_equipped | high | ∅
  - r2 | 코인이용능력부여 | passive | ∅ | ∅ | equipped_unit | grant_skill | 코인이용 | while_equipped | medium | 아이템 장착 중 기술 부여
  - r3 | 자신 코인 앞면 수 만큼 자신의 AP/HP 증가 후 공격 | on_attack | AP ≥ 1 | ∅ | self | modify_stats | ap=+(자신 코인 앞면 수);hp=+(자신 코인 앞면 수) | this_attack | high | 코인이용 효과

### X02296 | 콰츠 | 아이템 | 카드 1장
- 효과문: +1 / +1 / +1 / 소울증오능력부여
- 능력_규칙설명: 소울증오 / AP1 이상 공격시, 상대 유닛 유소울이 없거나 무소울이 없는 유닛일 경우 파괴. / 2010년 여름 대박부스터 이벤트에서 획득 가능합니다. / 대박 부스터에서 직접 뽑으시거나, 카핀 탈리스만을 통해 획득하실 수 있습니다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +1 / +1 / +1 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+1;dp=+1;hp=+1 | while_equipped | high | ∅
  - r2 | 소울증오능력부여 | passive | ∅ | ∅ | equipped_unit | grant_skill | 소울증오 | while_equipped | medium | 아이템 장착 중 기술 부여
  - r3 | 상대 유닛 유소울이 없거나 무소울이 없는 유닛일 경우 파괴 | on_attack | AP ≥ 1; 상대 유닛이 유소울 또는 무소울 중 하나 이상 없음 | ∅ | opponent | destroy | ∅ | instant | high | 소울증오 효과

### X02297 | 펄 | 아이템 | 카드 1장
- 효과문: +1 / +1 / +1 / 소울이용능력부여
- 능력_규칙설명: 소울이용 / AP1 이상 공격시, 자신 무소울 수 만큼 AP에 더해서 공격 후 적 유닛이 파괴되면 무소울 하나를 자신 속성의 유소울로 영구교체. / 2010년 여름 대박부스터 이벤트에서 획득 가능합니다. / 대박 부스터에서 직접 뽑으시거나, 카핀 탈리스만을 통해 획득하실 수 있습니다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | +1 / +1 / +1 | passive | ∅ | ∅ | equipped_unit | modify_stats | ap=+1;dp=+1;hp=+1 | while_equipped | high | ∅
  - r2 | 소울이용능력부여 | passive | ∅ | ∅ | equipped_unit | grant_skill | 소울이용 | while_equipped | medium | 아이템 장착 중 기술 부여
  - r3 | 자신 무소울 수 만큼 AP에 더해서 공격 | on_attack | AP ≥ 1 | ∅ | self | set_attack_power | AP=AP+자신 무소울 수 | this_attack | medium | 소울이용 효과
  - r4 | 적 유닛이 파괴되면 무소울 하나를 자신 속성의 유소울로 영구교체 | on_kill | 적 유닛 파괴 | ∅ | own_player | convert_soul | from=무소울 1;to=자신 속성 유소울 1 | permanent | high | 소울이용 효과
