# REVIEW_010 — 효과 28개 재검수 (X00836 ~ X00869, 종류: 인첸트)

이 작업은 **이미 만들어진 효과 표를 원문과 다시 대조해 틀린 곳을 찾는 일**이다. 새로 분류하는 일이 아니다. 이전 맥락은 없다고 생각하고 아래 순서를 **번호대로** 따른다.

## 순서
1. **`data/effects/review/REVIEW_RULES.md`를 끝까지 읽는다.** 판정 기준·오류 유형·출력 형식이 거기 있다. (읽지 않고 시작하면 결과를 쓸 수 없다.)
2. **`data/effects/orders/LITE_RULES.md`를 끝까지 읽는다.** 허용 값(trigger/target/operation/duration)과 확정 규칙이 거기 있다.
3. 이 파일 아래의 ID 블록을 **위에서부터 하나씩** 읽는다. 블록마다 REVIEW_RULES 3장의 순서(원문 조각 나누기 → 조각마다 대응 줄 찾기 → 줄 점검 → 판정)를 **실제로 수행**한다. 코드·키워드 검색으로 자동 판정하지 않는다.
4. ID마다 판정 한 줄을 `data/effects/review/results/REVIEW_010_verdict.csv`에 쓴다 (OK / FIX / ASK).
5. FIX인 ID는 **그 ID의 줄 전체를 고친 버전**으로 `data/effects/review/results/REVIEW_010_fixrows.csv`에 쓴다 (12열 표준 형식, REVIEW_RULES 6장).
6. 제출 전에 REVIEW_RULES 8장의 자체 점검을 한다.
7. `data/effects/PROGRESS.md` 맨 아래에 한 줄 추가하고, 작업 브랜치 `chatgpt-workspace`에만 저장한다(`main`은 읽기 전용). 그다음 **멈추고** 보고한다. 다음 주문서는 사용자가 지시할 때만 시작한다.

- 결과 파일 1: `data/effects/review/results/REVIEW_010_verdict.csv`
- 결과 파일 2: `data/effects/review/results/REVIEW_010_fixrows.csv` (FIX가 하나도 없으면 헤더만 있는 파일)
- 보고 형식(한 줄): `REVIEW_010 완료. ID 28/28, OK a / FIX b / ASK c, 불확실: X0….`
- 이 파일에 있는 ID만 다룬다. 다른 ID·다른 파일의 내용을 가져와 섞지 않는다.

## 줄 표기법
현재 줄은 `r번호 | source_span | trigger | condition | cost | target | operation | value | duration | confidence | note` 순서다. `∅`는 빈칸이다. 원문의 `/`는 카드 위 줄바꿈 자리이므로 문장을 이어서 읽는다.

---

### X00836 | 파이레트키 | 인첸트 | 카드 1장
- 효과문: 아군 필드 1번 슬롯에 용의암초 인첸트가 있으면 슬롯 물 속성 유닛의 이름 수 - 적 필드 빈 공간 수치의 절대값으로 아군 필드 유닛 1 공체 증가. 적 필드 유닛 1 공체 감소.
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 아군 필드 유닛 1 공체 증가 | on_enchant | 아군 1번 슬롯에 용의암초; 값=¦슬롯 이름수-적 빈공간¦ | ∅ | ally_field_unit_1 | modify_stats | ap=+값;hp=+값 | n_turns:1 | high | 인첸트1210(Opus)
  - r2 | 적 필드 유닛 1 공체 감소 | on_enchant | ∅ | ∅ | enemy_field_unit_1 | modify_stats | ap=-값;hp=-값 | n_turns:1 | high | 인첸트1210(Opus)

### X00837 | 하프포레스트 | 인첸트 | 카드 1장
- 효과문: 아군 필드 2번 슬롯에 고목의휴식처 인첸트가 있으면 슬롯 숲 속성 유닛 플라워샤워 카드로 교체 후 다음 위치에 하급강화 상태가 3턴 부여된 엘프메이지 카드 소환.(상태 즉시 적용)
- 능력_규칙설명: ★ 엘프메이지 : ●●○○, 방어이용, 마법, 2×2C2 / 1 / 4+C2. / * 방어이용 : AP1 이상으로 공격시 상대의 DP를 자신의 AP에 더해 HP를 직접 공격한다. / ★ 하급강화 상태 : AP+2. / ★ 플라워샤워 : 2레벨 남은 숲소울마다 아군 코인확률 10%상승, 적군 10%감소한다 (남은소울 소각).
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 슬롯 숲 속성 유닛 플라워샤워 카드로 교체 | on_enchant | 아군 2번 슬롯에 고목의휴식처 | ∅ | slot_unit | transform_card | card=플라워샤워 | instant | high | 인첸트1210(Opus)
  - r2 | 다음 위치에 하급강화 상태가 3턴 부여된 엘프메이지 카드 소환 | on_enchant | ∅ | ∅ | next_ally_field_unit | create_card | card=엘프메이지 | instant | high | 인첸트1210(Opus)
  - r3 | 하급강화 상태가 3턴 부여된 | on_enchant | ∅ | ∅ | next_ally_field_unit | apply_status | status=하급강화 | n_turns:3 | high | 인첸트1210(Opus)

### X00838 | 고목의휴식처 | 인첸트 | 카드 1장
- 효과문: 아군 필드 1번 슬롯에 하프포레스트 인첸트가 있으면, 슬롯 숲속성 유닛의 숲유소울 절반(올림)만큼 아군 필드 유닛 전체 공체 증가.
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 아군 필드 유닛 전체 공체 증가 | on_enchant | 아군 1번 슬롯에 하프포레스트; 값=ceil(슬롯 숲 유소울/2) | ∅ | all_allies | modify_stats | ap=+값;hp=+값 | n_turns:1 | high | 인첸트1210(Opus)

### X00839 | 샤른토의상징 | 인첸트 | 카드 1장
- 효과문: 아군 필드 2번 슬롯에 주류창고 인첸트가 있고 슬롯 유닛이 금속 속성이면 아군 필드 유닛 1,2에게 아이언실드 상태 2턴간 부여.
- 능력_규칙설명: ★ 아이언실드 상태 : 자신과 동일한 능력의 아군 필드 유닛 수 만큼 공방체 증가 후 강철화능력 부여.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 아군 필드 유닛 1,2에게 아이언실드 상태 2턴간 부여 | on_enchant | 아군 2번 슬롯에 주류창고; 슬롯 유닛 금속 | ∅ | ally_field_unit_1 | apply_status | status=아이언실드 | n_turns:2 | high | 인첸트1210(Opus)
  - r2 | 아군 필드 유닛 1,2에게 아이언실드 상태 2턴간 부여 | on_enchant | ∅ | ∅ | ally_field_unit_2 | apply_status | status=아이언실드 | n_turns:2 | high | 인첸트1210(Opus)

### X00840 | 주류창고 | 인첸트 | 카드 1장
- 효과문: 아군 필드 1번 슬롯에 샤른토의상징 카드 있고 슬롯 유닛이 금속 속성이면 아군 필드 유닛 1,2의 AP에 ▲기호 부여 후 AP/HP 1 증가.
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 아군 필드 유닛 1,2의 AP에 ▲기호 부여 후 APHP 1 증가 | on_enchant | 아군 1번 슬롯에 샤른토의상징; 슬롯 유닛 금속 | ∅ | ally_field_unit_1 | modify_stats | ap_symbol=▲;ap=+1;hp=+1 | n_turns:1 | high | 인첸트1210(Opus)
  - r2 | 아군 필드 유닛 1,2의 AP에 ▲기호 부여 후 APHP 1 증가 | on_enchant | ∅ | ∅ | ally_field_unit_2 | modify_stats | ap_symbol=▲;ap=+1;hp=+1 | n_turns:1 | high | 인첸트1210(Opus)

### X00842 | 게르 | 인첸트 | 카드 1장
- 효과문: 아군 필드 1번 슬롯에 황폐의숲 인첸트가 있으면 슬롯 대지 속성 유닛의 레벨만큼 적 필드 첫번째 유닛 공방 감소, 두번째 유닛 AP 감소.
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 적 필드 첫번째 유닛 공방 감소 | on_enchant | 아군 1번 슬롯에 황폐의숲; 값=슬롯 대지 유닛 레벨 | ∅ | enemy_field_unit_1 | modify_stats | ap=-슬롯 레벨;dp=-슬롯 레벨 | n_turns:1 | high | 인첸트1210(Opus)
  - r2 | 두번째 유닛 AP 감소 | on_enchant | ∅ | ∅ | enemy_field_unit_2 | modify_stats | ap=-슬롯 레벨 | n_turns:1 | high | 인첸트1210(Opus)

### X00843 | 현자의홀 | 인첸트 | 카드 1장
- 효과문: 아군 필드 2번 슬롯에 세알강의실 인첸트가 있고 슬롯 유닛의 이름수가 아군 핸드 카드 수 이상이면 아군 적군 필드 맨 앞에 참전마법 카드를 소환한다.
- 능력_규칙설명: ★ 참전 : 3레벨 적 핸드 유닛 1의 레벨만큼 적 필드 유닛 HP 데미지, 적 핸드 유닛 1 적 필드 맨 뒤 소환.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 아군 적군 필드 맨 앞에 참전마법 카드를 소환 | on_enchant | 아군 2번 슬롯에 세알강의실; 슬롯 이름수 ≥ 아군 핸드 수 | ∅ | other | create_card | card=참전;position=아군·적군 필드 맨 앞 | instant | high | 인첸트1210(Opus)

### X00844 | 세알강의실 | 인첸트 | 카드 1장
- 효과문: 아군 필드 1번 슬롯에 현자의홀 인첸트가 있고 슬롯 유닛이 빛 속성이면 아군 필드 유닛 1,2는 자신의 공체차이만큼 공체 증가.
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 아군 필드 유닛 1,2는 자신의 공체차이만큼 공체 증가 | on_enchant | 아군 1번 슬롯에 현자의홀; 슬롯 유닛 빛 | ∅ | ally_field_unit_1 | modify_stats | ap=+¦AP-HP¦;hp=+¦AP-HP¦ | n_turns:1 | high | 인첸트1210(Opus)
  - r2 | 아군 필드 유닛 1,2는 자신의 공체차이만큼 공체 증가 | on_enchant | ∅ | ∅ | ally_field_unit_2 | modify_stats | ap=+¦AP-HP¦;hp=+¦AP-HP¦ | n_turns:1 | high | 인첸트1210(Opus)

### X00846 | 언홀리템플 | 인첸트 | 카드 1장
- 효과문: 슬롯 유닛이 상태를 보유하고 있지 않다면 중급강화, 중급행운, 데스 상태를 1턴간 부여.
- 능력_규칙설명: ★ 중급행운 상태 : 코인확률 30% 증가. / ★ 중급강화 상태 : AP/HP+2 DP+1. / ★ 데스 상태 : 상태 해제시 해당 상태가 해제된 유니트는 소멸된다, 상태 해제로 인해 해당 유닛이 소멸될 시 보유하고 있는 모든 상태가 소멸됩니다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 중급강화, 중급행운, 데스 상태를 1턴간 부여 | on_enchant | 슬롯 유닛 상태 없음 | ∅ | slot_unit | apply_status | status=중급강화,중급행운,데스 | n_turns:1 | high | 인첸트1210(Opus)

### X00848 | 악마의무덤 | 인첸트 | 카드 1장
- 효과문: 슬롯 마법카드의 레벨만큼의 아군 필드 유닛은 슬롯 마법카드 이름 수만큼 AP 증가. 증가된 AP의 절반(올림)만큼 DP 증가.
- 능력_규칙설명: ◈ FM 도움말 - 인첸트 유지비 (FAQ "인첸트" 검색). / ① 자신이 장착한 아군 슬롯 맨 위 인첸트만 유지비 지불 (파란색 장착 표시의 인첸트). / ② 인첸트 유지비는 소울코스트시에 지불되므로, 인첸트를 장착한 턴에는 유지비 없음. / ③ 인첸트의 공격/방어시점과 자신의 공격/방어턴이 일치하는 경우에만 유지비 지불. / ex) 방어시점 인첸트가 미리 슬롯에 장착된 경우, 자신의 방어턴 소울코스트시에 유지비 지불되며 인첸트 효과 발동.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 슬롯 마법카드 이름 수만큼 AP 증가 | on_enchant | 슬롯 카드가 마법; 대상 수=마법 레벨 | ∅ | all_allies | modify_stats | ap=+마법 이름수;count=마법 레벨 | n_turns:1 | high | 인첸트1210(Opus)
  - r2 | 증가된 AP의 절반(올림)만큼 DP 증가 | on_enchant | ∅ | ∅ | all_allies | modify_stats | dp=+ceil(이름수/2);count=마법 레벨 | n_turns:1 | high | 인첸트1210(Opus)

### X00849 | 얼음다리 | 인첸트 | 카드 1장
- 효과문: 슬롯 카드가 유닛이면 빙결상태 3턴간 부여 후 아군 핸드 카드 중 레벨이 슬롯 유닛의 이름수와 같은 물 속성 유닛이나 마법카드 1을 필드 다음 위치 소환.
- 능력_규칙설명: ★ 하급빙결 상태 : AP-2 / DP+2 / HP-2.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 빙결상태 3턴간 부여 | on_enchant | 슬롯 카드가 유닛 | ∅ | slot_unit | apply_status | status=하급빙결 | n_turns:3 | high | 인첸트1210(Opus)
  - r2 | 물 속성 유닛이나 마법카드 1을 필드 다음 위치 소환 | on_enchant | 레벨=슬롯 이름수인 아군 핸드 물 유닛·마법 | ∅ | ally_hand_card_one | move_card | destination=아군 필드 다음 위치 | instant | high | 인첸트1210(Opus)

### X00851 | 축복의꽃 | 인첸트 | 카드 1장
- 효과문: 슬롯 유닛이 장비면 중급강화, 마법이면 코인증여, 야수면 중급행운 상태, 만능이면 세가지 상태 모두 3턴간 부여. 이런식으로 상태가 부여된 유닛이 만능이면 축복의꽃 인첸트 파괴.
- 능력_규칙설명: ★ 중급강화 상태 : AP/HP+2 DP+1. / ★ 코인증여 상태 : 유닛의 코인 수가 2개 증가된다. / ★ 중급행운 상태 : 코인확률 +30%.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 장비면 중급강화, 마법이면 코인증여, 야수면 중급행운 상태, 만능이면 세가지 상태 모두 3턴간 부여 | on_enchant | ∅ | ∅ | slot_unit | apply_status | status=능력별(장비 중급강화/마법 코인증여/야수 중급행운/만능 셋 다) | n_turns:3 | high | 인첸트1210(Opus)
  - r2 | 축복의꽃 인첸트 파괴 | on_enchant | 슬롯 유닛이 만능 | ∅ | slot_enchant | destroy | ∅ | instant | high | 인첸트1210(Opus)

### X00852 | 고대고치 | 인첸트 | 카드 1장
- 효과문: 슬롯 웜 종족 유닛의 DP에 기호가 없다면 ▲기호 및 탈피공격 기술 부여.
- 능력_규칙설명: ★ 탈피공격 : AP 1이상 공격시, DP+1만큼 HP증가, DP=0(DP가 0일때는 발동하지 않음).
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | ▲기호 및 탈피공격 기술 부여 | on_enchant | 슬롯 웜 종족; DP에 기호 없음 | ∅ | slot_unit | set_symbol | dp_symbol=▲ | n_turns:1 | high | 인첸트1210(Opus)
  - r2 | ▲기호 및 탈피공격 기술 부여 | on_enchant | ∅ | ∅ | slot_unit | grant_skill | skill=탈피공격 | n_turns:1 | high | 인첸트1210(Opus)

### X00853 | 영웅의원탁 | 인첸트 | 카드 1장
- 효과문: 슬롯 유닛이 아이템 장착하고 있을 시 아이언실드 상태 2턴간 부여. 아이템 미장착일 시 고갈 상태를 2턴간 부여.
- 능력_규칙설명: ★ 아이언실드 상태 : 자신과 동일한 능력의 아군 필드 유닛 수 만큼 공방체 증가 후 강철화능력 부여. / ★ 고갈 상태 : 상태 해제시 아이템 미착용 유닛일 경우 파괴.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 아이언실드 상태 2턴간 부여 | on_enchant | 슬롯 유닛 아이템 장착 | ∅ | slot_unit | apply_status | status=아이언실드 | n_turns:2 | high | 인첸트1210(Opus)
  - r2 | 고갈 상태를 2턴간 부여 | on_enchant | 아이템 미장착 | ∅ | slot_unit | apply_status | status=고갈 | n_turns:2 | high | 인첸트1210(Opus)

### X00854 | 그랜드컴퍼스 | 인첸트 | 카드 1장
- 효과문: 슬롯 카드가 유닛이면 중급블라인드 상태 3턴간 부여. 슬롯 카드가 마법이면 아군 슬롯 다음 위치에 그랜드컴퍼스 인첸트 복사 생성.
- 능력_규칙설명: ★ 중급블라인드 상태 : AP-4.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 중급블라인드 상태 3턴간 부여 | on_enchant | 슬롯 카드가 유닛 | ∅ | slot_unit | apply_status | status=중급블라인드 | n_turns:3 | high | 인첸트1210(Opus)
  - r2 | 아군 슬롯 다음 위치에 그랜드컴퍼스 인첸트 복사 생성 | on_enchant | 슬롯 카드가 마법 | ∅ | slot_enchant | create_card | card=그랜드컴퍼스 복사;destination=아군 다음 슬롯 | instant | high | 인첸트1210(Opus)

### X00855 | 전갈출몰지대 | 인첸트 | 카드 1장
- 효과문: 슬롯 대지 속성 마법 카드 파괴 후, 레벨만큼의 샌드스콜피온 카드를 레벨만큼의 유지턴을 지니는 중급 강화상태를 부여하여 소환.
- 능력_규칙설명: ★ 중급강화 상태 : AP/HP+2 DP+1.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 슬롯 대지 속성 마법 카드 파괴 | on_enchant | ∅ | ∅ | slot_card | destroy | ∅ | instant | high | 인첸트1210(Opus)
  - r2 | 레벨만큼의 샌드스콜피온 카드를 | on_enchant | 수=파괴 마법 레벨 | ∅ | next_ally_field_unit | create_card | card=샌드스콜피온;count=마법 레벨 | instant | high | 사용자확인: 소유자 필드 다음 위치; 인첸트1210(Opus)
  - r3 | 레벨만큼의 유지턴을 지니는 중급 강화상태를 부여하여 소환 | on_enchant | ∅ | ∅ | next_ally_field_unit | apply_status | status=중급강화;turns=마법 레벨 | variable_turns | high | 인첸트1210(Opus)

### X00858 | 현자의별 | 인첸트 | 카드 1장
- 효과문: 슬롯 유닛이 마법 능력 유닛이고 DP에 기호가 없다면, DP에 ▲기호 영구부여 후 하급강화, 중급생명회복 상태 3턴간부여.
- 능력_규칙설명: ★ 하급강화 상태 : AP+2. / ★ 중급생명회복 상태 : HP+2. / ▶ 슬롯 유닛이 조건에 충족하지 않으면 인첸트 효과가 발동하지 않습니다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | DP에 ▲기호 영구부여 | on_enchant | 슬롯 마법능력 유닛; DP 기호 없음 | ∅ | slot_unit | set_symbol | dp_symbol=▲ | permanent | high | 인첸트1210(Opus)
  - r2 | 하급강화, 중급생명회복 상태 3턴간부여 | on_enchant | ∅ | ∅ | slot_unit | apply_status | status=하급강화,중급생명회복 | n_turns:3 | high | 인첸트1210(Opus)

### X00859 | 불길한달 | 인첸트 | 카드 1장
- 효과문: 슬롯 유닛이 암흑속성이면, 광폭화 상태 2턴 부여 후 인첸트가 없는 아군 필드 다음 위치 슬롯에 불길한달 인첸트 복사 생성.
- 능력_규칙설명: ★ 광폭화 상태 : 상태가 부여된 유닛은 자신의 kill+2로 AP와 HP가 증가.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 광폭화 상태 2턴 부여 | on_enchant | 슬롯 유닛 암흑속성 | ∅ | slot_unit | apply_status | status=광폭화 | n_turns:2 | high | 인첸트1210(Opus)
  - r2 | 인첸트가 없는 아군 필드 다음 위치 슬롯에 불길한달 인첸트 복사 생성 | on_enchant | ∅ | ∅ | slot_enchant | create_card | card=불길한달 복사;destination=인첸트 없는 아군 다음 슬롯 | instant | high | 인첸트1210(Opus)

### X00860 | 오염된늪 | 인첸트 | 카드 1장
- 효과문: 슬롯 카드가 유닛이면 하급 중독 상태 3턴 부여. 슬롯 카드가 마법이면 아군 필드 다음 위치 슬롯으로 오염된늪 인첸트 이동.
- 능력_규칙설명: ★ 하급중독 상태 : AP-1, DP-1, HP-1.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 하급 중독 상태 3턴 부여 | on_enchant | 슬롯 카드가 유닛 | ∅ | slot_unit | apply_status | status=하급중독 | n_turns:3 | high | 인첸트1210(Opus)
  - r2 | 아군 필드 다음 위치 슬롯으로 오염된늪 인첸트 이동 | on_enchant | 슬롯 카드가 마법 | ∅ | slot_enchant | move_card | destination=아군 다음 슬롯 | instant | high | 인첸트1210(Opus)

### X00861 | 화염의강 | 인첸트 | 카드 1장
- 효과문: 슬롯 유닛에게 업화 상태와 누명 상태 3턴 부여 후 아군 필드 다음 위치 슬롯에 인첸트 카드가 존재하지 않을 시 화염의강 인첸트를 복사 생성.
- 능력_규칙설명: ★ 업화 상태 : 자신의 킬수x2만큼 HP 감소. / ★ 누명 상태 : 소울 코스트 시 킬 수 1 증가.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 업화 상태와 누명 상태 3턴 부여 | on_enchant | ∅ | ∅ | slot_unit | apply_status | status=업화,누명 | n_turns:3 | high | 인첸트1210(Opus)
  - r2 | 화염의강 인첸트를 복사 생성 | on_enchant | 아군 다음 슬롯에 인첸트 없음 | ∅ | slot_enchant | create_card | card=화염의강 복사;destination=아군 다음 슬롯 | instant | high | 인첸트1210(Opus)

### X00862 | 마그마케이브 | 인첸트 | 카드 1장
- 효과문: 슬롯 불 속성 유닛 파괴 후 파괴된 유닛의 필수 만큼 아군 필드 다음 위치에 마그마애쉬 카드 소환.
- 능력_규칙설명: ★ 자폭공격 : 자신의 AP/DP/HP를 모두 더해서 공격한다, 공격 후 소멸. / ★ 마그마애쉬 : ●, 자폭공격, 장비, 1 xC3 / 0 +C2 / 3 xC2.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 슬롯 불 속성 유닛 파괴 | on_enchant | ∅ | ∅ | slot_unit | destroy | ∅ | instant | high | 인첸트1210(Opus)
  - r2 | 아군 필드 다음 위치에 마그마애쉬 카드 소환 | on_enchant | 수=파괴 유닛 킬수 | ∅ | next_ally_field_unit | create_card | card=마그마애쉬;count=파괴 유닛 킬수 | instant | high | DB원문 "필수"는 오기, 사용자확인 킬수; 인첸트1210(Opus)

### X00863 | 스크롤보관소 | 인첸트 | 카드 1장
- 효과문: 슬롯 유닛이 마법능력이면 유닛의 레벨절반(올림)만큼 게임 턴 수 증가 후 미스틱상태 3턴간 부여.
- 능력_규칙설명: ※ 홈페이지 이미지 오류가 이후 갱신될 예정입니다. 혼란을 드려 죄송합니다. (2015-1-16 14:30) / ★ 미스틱 상태 : 턴 10의 자리 수만큼 공방체 증가, 턴의 1의 자리수 x5 만큼 코인확률 증가, 턴의 증가는 다음 소울 코스트 시 이루어지게 됩니다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 게임 턴 수 증가 | on_enchant | 슬롯 마법능력 유닛 | ∅ | game | modify_game_turn | turn=+ceil(레벨/2) | instant | high | 인첸트1210(Opus)
  - r2 | 미스틱상태 3턴간 부여 | on_enchant | ∅ | ∅ | slot_unit | apply_status | status=미스틱 | n_turns:3 | high | 인첸트1210(Opus)

### X00864 | 침수지대 | 인첸트 | 카드 1장
- 효과문: 슬롯 유닛이 물 속성이면 하급강 / 화상태와 중급생명회복 상태를 3 / 턴간 부여하고 적 2번 슬롯으로 / 침수지대 인첸트 이동, 슬롯 유닛 / 이 물 속성이 아니면 질식상태를 / 2턴간 부여 후 침수지대 인첸트 / 를 아군 다음 슬롯으로 복사생성.
- 능력_규칙설명: ★ 하급강화 상태 : AP +2. / ★ 중급생명회복 상태 : HP +2. / ★ 질식 상태 : 상태유지턴에 따라 정하여진 AP/DP 감소 (3턴시 AP/DP-1, 2턴시 AP/DP-2, 1턴시 AP/DP-3).
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 하급강화상태와 중급생명회복 상태를 3턴간 부여 | on_enchant | 슬롯 유닛 물속성 | ∅ | slot_unit | apply_status | status=하급강화,중급생명회복 | n_turns:3 | high | 인첸트1210(Opus)
  - r2 | 적 2번 슬롯으로침수지대 인첸트 이동 | on_enchant | 슬롯 유닛 물속성 | ∅ | slot_enchant | move_card | destination=적 2번 슬롯 | instant | high | 인첸트1210(Opus)
  - r3 | 질식상태를2턴간 부여 | on_enchant | 물속성 아님 | ∅ | slot_unit | apply_status | status=질식 | n_turns:2 | high | 인첸트1210(Opus)
  - r4 | 침수지대 인첸트를 아군 다음 슬롯으로 복사생성 | on_enchant | 물속성 아님 | ∅ | slot_enchant | create_card | card=침수지대 복사;destination=아군 다음 슬롯 | instant | high | 인첸트1210(Opus)

### X00865 | 악어서식지 | 인첸트 | 카드 1장
- 효과문: 슬롯 카드가 마법이면 악어서식지 유지턴 수만큼의 적 필드 유닛은 하급 중독상태를 1턴간 부여. 슬롯 카드가 유닛이면 유지턴 수 만큼의 아군 필드 유닛에게 중급생명회복 상태 1턴간 부여.
- 능력_규칙설명: ★ 하급중독 상태 : AP-1, DP-1, HP-1. / ★ 중급생명회복 상태 : HP +2.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 적 필드 유닛은 하급 중독상태를 1턴간 부여 | on_enchant | 슬롯 카드가 마법; 대상 수=유지턴 | ∅ | all_enemies | apply_status | status=하급중독;count=유지턴 | n_turns:1 | high | 인첸트1210(Opus)
  - r2 | 아군 필드 유닛에게 중급생명회복 상태 1턴간 부여 | on_enchant | 슬롯 카드가 유닛; 대상 수=유지턴 | ∅ | all_allies | apply_status | status=중급생명회복;count=유지턴 | n_turns:1 | high | 인첸트1210(Opus)

### X00866 | 엔트의숲 | 인첸트 | 카드 1장
- 효과문: 슬롯 카드가 유닛이면 아군 필드 카드수 +1의 수치에서 엔트의숲 유지턴을 뺀 수만큼의 아군 필드 유닛은 엔트의숲 인첸트 유지턴만큼 공체 증가.
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 엔트의숲 인첸트 유지턴만큼 공체 증가 | on_enchant | 슬롯 카드가 유닛; 대상 수=아군 필드 카드 수+1-유지턴 | ∅ | all_allies | modify_stats | ap=+유지턴;hp=+유지턴;count=필드 카드 수+1-유지턴 | n_turns:1 | high | 인첸트1210(Opus)

### X00867 | 서클게이트 | 인첸트 | 카드 1장
- 효과문: 슬롯 유닛이 금속 속성이며 마법능력이고 상태가 없으면 아이언실드 상태3턴간 부여 후 아군 다음 슬롯으로 써클게이트 인첸트를 이동.
- 능력_규칙설명: ★ 아이언실드 상태 : 자신과 동일한 능력의 아군 필드 유닛 수 만큼 공방체 증가 후 강철화능력 부여.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 아이언실드 상태3턴간 부여 | on_enchant | 슬롯 유닛 금속·마법능력·상태 없음 | ∅ | slot_unit | apply_status | status=아이언실드 | n_turns:3 | high | 인첸트1210(Opus)
  - r2 | 아군 다음 슬롯으로 써클게이트 인첸트를 이동 | on_enchant | ∅ | ∅ | slot_enchant | move_card | destination=아군 다음 슬롯 | instant | high | 인첸트1210(Opus)

### X00868 | 강철덫 | 인첸트 | 카드 1장
- 효과문: 슬롯 카드가 유닛이면 강철덫 인첸트 아래에 위치한 모든 인첸트를 파괴하고 파괴된 인첸트의 유지턴수 합만큼 적 필드 유닛1의 HP감소 후 적 필드 슬롯 1로 강철덫 인첸트 이동.
- 능력_규칙설명: ∅
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 강철덫 인첸트 아래에 위치한 모든 인첸트를 파괴 | on_enchant | 슬롯 카드가 유닛 | ∅ | slot_enchant | destroy | scope=이 인첸트 아래 전부 | instant | high | 인첸트1210(Opus)
  - r2 | 적 필드 유닛1의 HP감소 | on_enchant | 값=파괴 인첸트 유지턴 합 | ∅ | enemy_field_unit_1 | modify_stats | hp=-유지턴 합 | n_turns:1 | high | 인첸트1210(Opus)
  - r3 | 적 필드 슬롯 1로 강철덫 인첸트 이동 | on_enchant | ∅ | ∅ | slot_enchant | move_card | destination=적 1번 슬롯 | instant | high | 인첸트1210(Opus)

### X00869 | 돌무덤 | 인첸트 | 카드 1장
- 효과문: 슬롯 카드가 유닛이면 파괴 후 돌무덤 인첸트를 적 필드 슬롯 1,2에 복사생성.
- 능력_규칙설명: ▶ 유지 턴이 1일때는 복사 생성되지 않음.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 슬롯 카드가 유닛이면 파괴 | on_enchant | ∅ | ∅ | slot_unit | destroy | ∅ | instant | high | 인첸트1210(Opus)
  - r2 | 돌무덤 인첸트를 적 필드 슬롯 1,2에 복사생성 | on_enchant | 유지턴 1이면 복사 안 함 | ∅ | slot_enchant | create_card | card=돌무덤 복사;destination=적 1·2번 슬롯 | instant | high | 인첸트1210(Opus)
