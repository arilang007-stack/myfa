# REVIEW_126 — 효과 40개 재검수 (X07838 ~ X07916, 종류: 유닛)

이 작업은 **이미 만들어진 효과 표를 원문과 다시 대조해 틀린 곳을 찾는 일**이다. 새로 분류하는 일이 아니다. 이전 맥락은 없다고 생각하고 아래 순서를 **번호대로** 따른다.

## 순서
1. **`data/effects/review/REVIEW_RULES.md`를 끝까지 읽는다.** 판정 기준·오류 유형·출력 형식이 거기 있다. (읽지 않고 시작하면 결과를 쓸 수 없다.)
2. **`data/effects/orders/LITE_RULES.md`를 끝까지 읽는다.** 허용 값(trigger/target/operation/duration)과 확정 규칙이 거기 있다.
3. 이 파일 아래의 ID 블록을 **위에서부터 하나씩** 읽는다. 블록마다 REVIEW_RULES 3장의 순서(원문 조각 나누기 → 조각마다 대응 줄 찾기 → 줄 점검 → 판정)를 **실제로 수행**한다. 코드·키워드 검색으로 자동 판정하지 않는다.
4. ID마다 판정 한 줄을 `data/effects/review/results/REVIEW_126_verdict.csv`에 쓴다 (OK / FIX / ASK).
5. FIX인 ID는 **그 ID의 줄 전체를 고친 버전**으로 `data/effects/review/results/REVIEW_126_fixrows.csv`에 쓴다 (12열 표준 형식, REVIEW_RULES 6장).
6. 제출 전에 REVIEW_RULES 8장의 자체 점검을 한다.
7. `data/effects/PROGRESS.md` 맨 아래에 한 줄 추가하고, 작업 브랜치 `chatgpt-workspace`에만 저장한다(`main`은 읽기 전용). 그다음 **멈추고** 보고한다. 다음 주문서는 사용자가 지시할 때만 시작한다.

- 결과 파일 1: `data/effects/review/results/REVIEW_126_verdict.csv`
- 결과 파일 2: `data/effects/review/results/REVIEW_126_fixrows.csv` (FIX가 하나도 없으면 헤더만 있는 파일)
- 보고 형식(한 줄): `REVIEW_126 완료. ID 40/40, OK a / FIX b / ASK c, 불확실: X0….`
- 이 파일에 있는 ID만 다룬다. 다른 ID·다른 파일의 내용을 가져와 섞지 않는다.

## 줄 표기법
현재 줄은 `r번호 | source_span | trigger | condition | cost | target | operation | value | duration | confidence | note` 순서다. `∅`는 빈칸이다. 원문의 `/`는 카드 위 줄바꿈 자리이므로 문장을 이어서 읽는다.

---

### X07838 | 경전의수호자 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 기선제압 : 적군이 아군보다 이하 레벨일 경우 데미지를 1 덜 받는다. / ☆ 상성효과 : 경전의수호자C → 경전의수호자B : DP+1, C-2, 경전의수호자B → 경전의수호자C : AP/HP+1, HC-1. / ☆ 상성카드 : 경전의수호자B.
- 특수기술: 기선제압
- 현재 줄(검토 대상):
  - r1 | 적군이 아군보다 이하 레벨일 경우 데미지를 1 덜 받는다 | on_damaged | 공격한 적 유닛 레벨 ≤ 자신 레벨 | ∅ | self | reduce_damage_taken | damage=-1 | this_attack | medium | 기선제압.
  - r2 | 경전의수호자C → 경전의수호자B : DP+1 | passive | 상성 방향=경전의수호자C → 경전의수호자B | ∅ | self | modify_stats | dp=+1 | while_on_field | medium | ∅
  - r3 | 경전의수호자C → 경전의수호자B : DP+1, C-2, | passive | 상성 방향=경전의수호자C → 경전의수호자B | ∅ | self | modify_coin | coin=-2 | while_on_field | medium | ∅
  - r4 | 경전의수호자B → 경전의수호자C : AP/HP+1 | passive | 상성 방향=경전의수호자B → 경전의수호자C | ∅ | self | modify_stats | ap=+1;hp=+1 | while_on_field | medium | ∅
  - r5 | 경전의수호자B → 경전의수호자C : AP/HP+1, HC-1. | passive | 상성 방향=경전의수호자B → 경전의수호자C | ∅ | self | modify_coin | HC=-1 | while_on_field | low | AC/DC/HC 보조 수치 원문 보존.

### X07841 | 경전의수호자 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 연속공격 : AP1 이상으로 공격시 AP 1 감소후 x2 의 AP로 공격한다. / ☆ 섀도우 쉬프트: 자신의 속성소울을 영구히 유지비(무소울)로 교체 후 영구히 자신의 공체+1 (유소울이 없으면 효과 없음), - 비용: 2속성 소울(사용할때마다 1소울 추가). / ☆ 섀도우 오라: 아군 핸드카드1을 소각하고, 소각한 카드 레벨에 따라 효과발동, -비용: 2속성 소울. / ▶ 파괴되는 카드 레벨에 따른 효과. / 0~ 3 레벨(지형포함): 아이템 미장착 아군 필드 유닛1에게 바실리스크눈 아이템 장착. / 4~ 5 레벨: 아군 필드 다음 위치에 샌드피오 유닛 소환. / 6레벨 이상: 아군 필드 다음 위치에 추방결정 마법 소환.
- 특수기술: 연속공격
- 현재 줄(검토 대상):
  - r1 | AP 1 감소후 x2 의 AP로 공격한다 | on_attack | AP ≥ 1 | ∅ | self | modify_stats | ap=-1 | this_attack | medium | 연속공격.
  - r2 | x2 의 AP로 공격한다 | on_attack | AP ≥ 1 | ∅ | self | set_attack_power | attack_power=AP×2 | this_attack | medium | 감소 후 AP의 2배.
  - r3 | 자신의 속성소울을 영구히 유지비(무소울)로 교체 | activated | 유소울 보유 | 자신 속성 2소울(사용 시마다 1소울 추가) | self | convert_soul | from=자신속성 유소울;to=무소울(유지비);count=1 | permanent | medium | 섀도우쉬프트. 유소울이 없으면 효과 없음.
  - r4 | 영구히 자신의 공체+1 | activated | 유소울 보유 | 자신 속성 2소울(사용 시마다 1소울 추가) | self | modify_stats | ap=+1;hp=+1 | permanent | medium | 섀도우쉬프트의 영구 공체 증가.
  - r5 | 아군 핸드카드1을 소각하고 | activated | ∅ | 자신 속성 2소울 | ally_hand_card_one | discard_card | count=1;from=hand | instant | high | 섀도우오라. 소각 카드 레벨에 따라 분기.
  - r6 | 0~ 3 레벨(지형포함): 아이템 미장착 아군 필드 유닛1에게 바실리스크눈 아이템 장착 | activated | 소각 카드 레벨 0~3; 대상 유닛 아이템 미장착 | ∅ | ally_field_unit_1 | equip_card | card=바실리스크눈 | instant | medium | 소각 카드 레벨 조건.
  - r7 | 4~ 5 레벨: 아군 필드 다음 위치에 샌드피오 유닛 소환 | activated | 소각 카드 레벨 4~5 | ∅ | next_ally_field_unit | create_card | card=샌드피오;type=unit | instant | medium | 다음 위치 소환.
  - r8 | 6레벨 이상: 아군 필드 다음 위치에 추방결정 마법 소환 | activated | 소각 카드 레벨 ≥6 | ∅ | next_ally_field_unit | create_card | card=추방결정;type=magic | instant | medium | 다음 위치 소환.

### X07843 | 홀리아머 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 실드어택 : AP 1이상 공격시, 적 유닛과 자신의 DP수치 차이만큼 추가데미지를 준다. / ☆ 상성효과 : 홀리아머C → 홀리아머B : DP+1, HC-4, 홀리아머B → 홀리아머C : HP+1, AC-4. / ☆ 상성카드 : 홀리아머C.
- 특수기술: 실드어택
- 현재 줄(검토 대상):
  - r1 | 적 유닛과 자신의 DP수치 차이만큼 추가데미지 | on_attack | AP ≥ 1 | ∅ | opponent | add_bonus_damage | abs(상대 DP-자신 DP) | this_attack | medium | 실드어택. DP 차이의 부호·절댓값 산식은 표현상 차이값으로 기록.
  - r2 | 홀리아머C → 홀리아머B : DP+1 | passive | 상성 방향=홀리아머C → 홀리아머B | ∅ | self | modify_stats | dp=+1 | while_on_field | medium | ∅
  - r3 | 홀리아머C → 홀리아머B : DP+1, HC-4, | passive | 상성 방향=홀리아머C → 홀리아머B | ∅ | self | modify_coin | HC=-4 | while_on_field | low | ∅
  - r4 | 홀리아머B → 홀리아머C : HP+1 | passive | 상성 방향=홀리아머B → 홀리아머C | ∅ | self | modify_stats | hp=+1 | while_on_field | medium | ∅
  - r5 | 홀리아머B → 홀리아머C : HP+1, AC-4. | passive | 상성 방향=홀리아머B → 홀리아머C | ∅ | self | modify_coin | AC=-4 | while_on_field | low | ∅

### X07845 | 홀리아머 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 재생능력 : 공격시 자신의 HP+1. / ☆ 섀도우 쉬프트: 자신의 속성소울을 영구히 유지비(무소울)로 교체 후 영구히 자신의 공체+1 (유소울이 없으면 효과 없음), - 비용: 2속성 소울(연속 사용할때마다 1소울 추가). / ☆ 섀도우 오라: 아군 핸드카드1을 소각하고, 소각한 카드 레벨에 따라 효과발동, -비용: 2속성 소울. / ▶ 파괴되는 카드 레벨에 따른 효과. / 0~ 3 레벨(지형포함): 아이템 미장착 아군 필드 유닛1에게 글래스소드 아이템 장착. / 4~ 5 레벨: 아군 필드 다음 위치에 트윙클디펜더 유닛 소환. / 6레벨 이상: 아군 필드 다음 위치에 소울블렛 마법 소환.
- 특수기술: 재생능력
- 현재 줄(검토 대상):
  - r1 | 공격시 자신의 HP+1 | on_attack | ∅ | ∅ | self | modify_stats | hp=+1 | this_attack | medium | ∅
  - r2 | 자신의 속성소울을 영구히 유지비(무소울)로 교체 | activated | 유소울 보유 | 자신 속성 2소울(사용 시마다 1소울 추가) | self | convert_soul | from=자신속성 유소울;to=무소울(유지비);count=1 | permanent | medium | 섀도우쉬프트. 유소울이 없으면 효과 없음.
  - r3 | 영구히 자신의 공체+1 | activated | 유소울 보유 | 자신 속성 2소울(사용 시마다 1소울 추가) | self | modify_stats | ap=+1;hp=+1 | permanent | medium | 섀도우쉬프트의 영구 공체 증가.
  - r4 | 아군 핸드카드1을 소각하고 | activated | ∅ | 자신 속성 2소울 | ally_hand_card_one | discard_card | count=1;from=hand | instant | high | 섀도우오라. 소각 카드 레벨에 따라 분기.
  - r5 | 0~ 3 레벨(지형포함): 아이템 미장착 아군 필드 유닛1에게 글래스소드 아이템 장착 | activated | 소각 카드 레벨 0~3; 대상 유닛 아이템 미장착 | ∅ | ally_field_unit_1 | equip_card | card=글래스소드 | instant | medium | 소각 카드 레벨 조건.
  - r6 | 4~ 5 레벨: 아군 필드 다음 위치에 트윙클디펜더 유닛 소환 | activated | 소각 카드 레벨 4~5 | ∅ | next_ally_field_unit | create_card | card=트윙클디펜더;type=unit | instant | medium | 다음 위치 소환.
  - r7 | 6레벨 이상: 아군 필드 다음 위치에 소울블렛 마법 소환 | activated | 소각 카드 레벨 ≥6 | ∅ | next_ally_field_unit | create_card | card=소울블렛;type=magic | instant | medium | 다음 위치 소환.

### X07847 | 길드전사 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 연합공격 : AP 1이상으로 공격시, 아군 필드내 자신과 동일한 능력의 유닛수만큼 AP에추가데미지. / 기선제압 : 적군이 아군보다 이하 레벨일 경우 데미지를 1 덜 받는다. / ▶ 해당 유닛은 필드 소환시 코인증여상태가 4턴간 부여됩니다. / ★ 코인증여상태 : 유닛의 코인 수가 2개 증가된다.
- 특수기술: 연합공격/기선제압
- 현재 줄(검토 대상):
  - r1 | 아군 필드내 자신과 동일한 능력의 유닛수만큼 AP에추가데미지 | on_attack | AP ≥ 1 | ∅ | opponent | add_bonus_damage | 동일 능력 아군 필드 유닛 수 | this_attack | medium | 연합공격. 동일 능력의 판정 기준은 원문에 정의 없음.
  - r2 | 적군이 아군보다 이하 레벨일 경우 데미지를 1 덜 받는다 | on_damaged | 공격한 적 유닛 레벨 ≤ 자신 레벨 | ∅ | self | reduce_damage_taken | damage=-1 | this_attack | medium | 기선제압.
  - r3 | 해당 유닛은 필드 소환시 코인증여상태가 4턴간 부여됩니다 | on_summon | ∅ | ∅ | self | apply_status | status=코인증여 | n_turns:4 | high | ∅
  - r4 | 유닛의 코인 수가 2개 증가된다 | passive | ∅ | ∅ | self | modify_coin | coin=+2 | n_turns:4 | high | 코인증여 상태 효과.

### X07855 | 차원의관찰자 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: ▶ 해당 에카마엘은 소환시 하급 에카마엘 상태가 적용되어 소환됩니다. / ★ 하급 에카마엘상태 : 아군 백필드의 에카마엘 지형수가 홀수일 경우 AP+1, 짝수일 경우 HP+1 / ★ 섀도우쉬프트 ○ : 해당 유닛의 종족과 소속을 아군 핸드 유닛1과 동일하게 영구히 변경한다. (소울테이머와 동일) / ★ 섀도우오라 ○○ + ○ : 아군 필드 빈공간이 2 이상이면 자신을 제외한 아군 필드 유닛 전체에게 레벨에 따른 특정상태를 1턴간 부여한다. (연속 사용시 추가로 1무소울 지불) - 홀수레벨: 하급 강화 // 짝수레벨: 하급 생명회복
- 특수기술: 일반공격
- 현재 줄(검토 대상):
  - r1 | 해당 에카마엘은 소환시 하급 에카마엘 상태가 적용되어 소환됩니다 | on_summon | ∅ | ∅ | self | apply_status | status=하급에카마엘 | n_turns:1 | medium | 지속기간 별도 표기 없음. 사용자 기본 지속기간 규칙 적용.
  - r2 | 하급 에카마엘상태 : 아군 백필드의 에카마엘 지형수가 홀수일 경우 AP+1, | passive | 아군 백필드 에카마엘 지형 수 홀수 | ∅ | self | modify_stats | ap=+1 | n_turns:1 | medium | 하급 에카마엘 상태.
  - r3 | 짝수일 경우 HP+1 | passive | 아군 백필드 에카마엘 지형 수 짝수 | ∅ | self | modify_stats | hp=+1 | n_turns:1 | medium | 하급 에카마엘 상태.
  - r4 | 해당 유닛의 종족과 소속을 아군 핸드 유닛1과 동일하게 영구히 변경한다 | activated | ∅ | ○ | self | change_affiliation | race=아군 핸드 유닛1의 종족;affiliation=아군 핸드 유닛1의 소속 | permanent | medium | 섀도우쉬프트.
  - r5 | 아군 필드 빈공간이 2 이상이면 자신을 제외한 아군 필드 유닛 전체에게 레벨에 따른 특정상태를 1턴간 부여한다 | activated | 아군 필드 빈공간 ≥2 | ○○ + ○(연속 사용시 무소울 +1) | all_allies | apply_status | status=레벨별 상태 | n_turns:1 | medium | 섀도우오라.
  - r6 | 홀수레벨: 하급 강화 | activated | 아군 필드 빈공간 ≥2; 대상 레벨 홀수 | ○○ + ○(연속 사용시 무소울 +1) | all_allies | apply_status | status=하급강화 | n_turns:1 | medium | ∅
  - r7 | 짝수레벨: 하급 생명회복 | activated | 아군 필드 빈공간 ≥2; 대상 레벨 짝수 | ○○ + ○(연속 사용시 무소울 +1) | all_allies | apply_status | status=하급생명회복 | n_turns:1 | medium | ∅

### X07857 | 그레이브가드 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 소울트렌스 : AP1이상으로 공격시, 상대 유닛의 무소울 수만큼 AP를 더해서 공격. / ☆ 섀도우 스킬 : 비전이터 기술부여, 비용 : 2속성 소울. / ☆ 섀도우 오라: 적 필드 맨 뒤부터 보유 유소울, 혹은 보유 무소울이 없고, 애트로피상태가 없는 유닛 1에게 애트로피 상태 1턴간 부여, 비용 : 3속성 소울, 연속 사용시마다 1속성 소울추가. / * 애트로피 상태 : 상태 해제시, 상태 보유유닛의 레벨에 따라 지정된 유닛으로 교체. / ▶ 변경되는 유닛 리스트. / 1 ~ 3레벨: 마법개구리. / 4 ~ 6레벨: 지옥행인. / 7레벨 이상: 순수한영혼.
- 특수기술: 소울트렌스
- 현재 줄(검토 대상):
  - r1 | 상대 유닛의 무소울 수만큼 AP를 더해서 공격 | on_attack | AP ≥ 1 | ∅ | self | set_attack_power | attack_power=AP+상대 유닛 무소울 수 | this_attack | medium | 소울트렌스.
  - r2 | 비전이터 기술부여 | activated | ∅ | 2속성 소울 | self | grant_skill | skill=비전이터 | n_turns:1 | high | 섀도우스킬.
  - r3 | 적 필드 맨 뒤부터 보유 유소울, 혹은 보유 무소울이 없고, 애트로피상태가 없는 유닛 1에게 애트로피 상태 1턴간 부여 | activated | 유소울/무소울 보유 없음;애트로피 상태 없음 | 3속성 소울(연속 사용 시마다 1속성 소울 추가) | last_enemy_field_unit | apply_status | status=애트로피 | n_turns:1 | low | 적 필드 맨 뒤부터 조건을 만족하는 첫 유닛 선택. '유소울, 혹은 무소울이 없고'의 논리 조건은 원문만으로 확정하지 않음.
  - r4 | 상태 해제시, 상태 보유유닛의 레벨에 따라 지정된 유닛으로 교체 | on_status_end | 상태=애트로피 | ∅ | self | transform_card | card=레벨별 지정 유닛 | instant | medium | 애트로피 상태 해제 효과.
  - r5 | 1 ~ 3레벨: 마법개구리 | on_status_end | 애트로피 보유 유닛 레벨 1~3 | ∅ | self | transform_card | card=마법개구리 | instant | high | ∅
  - r6 | 4 ~ 6레벨: 지옥행인 | on_status_end | 애트로피 보유 유닛 레벨 4~6 | ∅ | self | transform_card | card=지옥행인 | instant | high | ∅
  - r7 | 7레벨 이상: 순수한영혼 | on_status_end | 애트로피 보유 유닛 레벨 ≥7 | ∅ | self | transform_card | card=순수한영혼 | instant | high | ∅

### X07859 | 낙인죄수 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 탈피공격 : AP 1이상 공격시, DP+1만큼 HP 증가. DP=0 (DP가 0일 경우 발동하지 않습니다). / ☆ 섀도우 스킬 : 비전이터 기술부여, 비용 : 2속성 소울. / ☆ 섀도우 오라: 적 필드 맨 뒤부터 보유 유소울, 혹은 보유 무소울이 없고, 애트로피상태가 없는 유닛 1에게 애트로피 상태 1턴간 부여, 비용 : 3속성 소울, 연속 사용시마다 1속성 소울추가. / * 애트로피 상태 : 상태 해제시, 상태 보유유닛의 레벨에 따라 지정된 유닛으로 교체. / ▶ 변경되는 유닛 리스트. / 1 ~ 3레벨: 마법개구리. / 4 ~ 6레벨: 지옥행인. / 7레벨 이상: 순수한영혼.
- 특수기술: 탈피공격
- 현재 줄(검토 대상):
  - r1 | DP+1만큼 HP 증가 | on_attack | AP ≥ 1; DP > 0 | ∅ | self | modify_stats | hp=+(DP+1) | this_attack | medium | 탈피공격.
  - r2 | DP=0 | on_attack | AP ≥ 1; DP > 0 | ∅ | self | set_stats | dp=0 | this_attack | medium | 탈피공격.
  - r3 | 비전이터 기술부여 | activated | ∅ | 2속성 소울 | self | grant_skill | skill=비전이터 | n_turns:1 | high | 섀도우스킬.
  - r4 | 적 필드 맨 뒤부터 보유 유소울, 혹은 보유 무소울이 없고, 애트로피상태가 없는 유닛 1에게 애트로피 상태 1턴간 부여 | activated | 유소울/무소울 보유 없음;애트로피 상태 없음 | 3속성 소울(연속 사용 시마다 1속성 소울 추가) | last_enemy_field_unit | apply_status | status=애트로피 | n_turns:1 | low | 적 필드 맨 뒤부터 조건을 만족하는 첫 유닛 선택. '유소울, 혹은 무소울이 없고'의 논리 조건은 원문만으로 확정하지 않음.
  - r5 | 상태 해제시, 상태 보유유닛의 레벨에 따라 지정된 유닛으로 교체 | on_status_end | 상태=애트로피 | ∅ | self | transform_card | card=레벨별 지정 유닛 | instant | medium | 애트로피 상태 해제 효과.
  - r6 | 1 ~ 3레벨: 마법개구리 | on_status_end | 애트로피 보유 유닛 레벨 1~3 | ∅ | self | transform_card | card=마법개구리 | instant | high | ∅
  - r7 | 4 ~ 6레벨: 지옥행인 | on_status_end | 애트로피 보유 유닛 레벨 4~6 | ∅ | self | transform_card | card=지옥행인 | instant | high | ∅
  - r8 | 7레벨 이상: 순수한영혼 | on_status_end | 애트로피 보유 유닛 레벨 ≥7 | ∅ | self | transform_card | card=순수한영혼 | instant | high | ∅

### X07861 | 블루워리어 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 순화능력 : AP1 이상으로 공격시 상대 AP가 5 이상이면 공격 후 상대 AP/DP=0. / ☆ 섀도우 스킬 : 비전이터 기술부여, 비용 : 2속성 소울. / ☆ 섀도우 오라: 적 필드 맨 뒤부터 보유 유소울, 혹은 보유 무소울이 없고, 애트로피상태가 없는 유닛 1에게 애트로피 상태 1턴간 부여, 비용 : 3속성 소울, 연속 사용시마다 1속성 소울추가. / * 애트로피 상태 : 상태 해제시, 상태 보유유닛의 레벨에 따라 지정된 유닛으로 교체. / ▶ 변경되는 유닛 리스트. / 1 ~ 3레벨: 마법개구리. / 4 ~ 6레벨: 지옥행인. / 7레벨 이상: 순수한영혼.
- 특수기술: 순화능력
- 현재 줄(검토 대상):
  - r1 | 상대 AP가 5 이상이면 공격 후 상대 AP/DP=0 | on_attack | AP ≥ 1; 상대 AP ≥ 5 | ∅ | opponent | set_stats | ap=0;dp=0 | n_turns:1 | high | 순화능력.
  - r2 | 비전이터 기술부여 | activated | ∅ | 2속성 소울 | self | grant_skill | skill=비전이터 | n_turns:1 | high | 섀도우스킬.
  - r3 | 적 필드 맨 뒤부터 보유 유소울, 혹은 보유 무소울이 없고, 애트로피상태가 없는 유닛 1에게 애트로피 상태 1턴간 부여 | activated | 보유 유소울, 혹은 보유 무소울이 없음;애트로피 상태 없음 | 3속성 소울(연속 사용 시마다 1속성 소울 추가) | last_enemy_field_unit | apply_status | status=애트로피 | n_turns:1 | low | 적 필드 맨 뒤부터 조건을 만족하는 첫 유닛. 소울 보유 조건의 논리 범위는 원문 그대로 보류.
  - r4 | 상태 해제시, 상태 보유유닛의 레벨에 따라 지정된 유닛으로 교체 | on_status_end | 상태=애트로피 | ∅ | self | transform_card | card=레벨별 지정 유닛 | instant | medium | 애트로피 상태 해제 효과.
  - r5 | 1 ~ 3레벨: 마법개구리 | on_status_end | 애트로피 보유 유닛 레벨 1~3 | ∅ | self | transform_card | card=마법개구리 | instant | high | ∅
  - r6 | 4 ~ 6레벨: 지옥행인 | on_status_end | 애트로피 보유 유닛 레벨 4~6 | ∅ | self | transform_card | card=지옥행인 | instant | high | ∅
  - r7 | 7레벨 이상: 순수한영혼 | on_status_end | 애트로피 보유 유닛 레벨 ≥7 | ∅ | self | transform_card | card=순수한영혼 | instant | high | ∅

### X07862 | 포레스트솔져 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 음파공격 : AP 1이상으로 공격시, 적군 필드 다음 유닛 AP/DP -2. / ☆ 섀도우 스킬 : 비전이터 기술부여, 비용 : 2속성 소울. / ☆ 섀도우 오라: 적 필드 맨 뒤부터 보유 유소울, 혹은 보유 무소울이 없고, 애트로피상태가 없는 유닛 1에게 애트로피 상태 1턴간 부여, 비용 : 3속성 소울, 연속 사용시마다 1속성 소울추가. / * 애트로피 상태 : 상태 해제시, 상태 보유유닛의 레벨에 따라 지정된 유닛으로 교체. / ▶ 변경되는 유닛 리스트. / 1 ~ 3레벨: 마법개구리. / 4 ~ 6레벨: 지옥행인. / 7레벨 이상: 순수한영혼.
- 특수기술: 음파공격
- 현재 줄(검토 대상):
  - r1 | 적군 필드 다음 유닛 AP/DP -2 | on_attack | AP ≥ 1 | ∅ | next_enemy_field_unit | modify_stats | ap=-2;dp=-2 | n_turns:1 | high | 음파공격.
  - r2 | 비전이터 기술부여 | activated | ∅ | 2속성 소울 | self | grant_skill | skill=비전이터 | n_turns:1 | high | 섀도우스킬.
  - r3 | 적 필드 맨 뒤부터 보유 유소울, 혹은 보유 무소울이 없고, 애트로피상태가 없는 유닛 1에게 애트로피 상태 1턴간 부여 | activated | 보유 유소울, 혹은 보유 무소울이 없음;애트로피 상태 없음 | 3속성 소울(연속 사용 시마다 1속성 소울 추가) | last_enemy_field_unit | apply_status | status=애트로피 | n_turns:1 | low | 적 필드 맨 뒤부터 조건을 만족하는 첫 유닛. 소울 보유 조건의 논리 범위는 원문 그대로 보류.
  - r4 | 상태 해제시, 상태 보유유닛의 레벨에 따라 지정된 유닛으로 교체 | on_status_end | 상태=애트로피 | ∅ | self | transform_card | card=레벨별 지정 유닛 | instant | medium | 애트로피 상태 해제 효과.
  - r5 | 1 ~ 3레벨: 마법개구리 | on_status_end | 애트로피 보유 유닛 레벨 1~3 | ∅ | self | transform_card | card=마법개구리 | instant | high | ∅
  - r6 | 4 ~ 6레벨: 지옥행인 | on_status_end | 애트로피 보유 유닛 레벨 4~6 | ∅ | self | transform_card | card=지옥행인 | instant | high | ∅
  - r7 | 7레벨 이상: 순수한영혼 | on_status_end | 애트로피 보유 유닛 레벨 ≥7 | ∅ | self | transform_card | card=순수한영혼 | instant | high | ∅

### X07864 | 베테랑솔져 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 분기공격 : AP1이상으로 공격시, 상대 유닛이 DP1이상이면, AP+2/HP+1. / ☆ 섀도우 스킬 : 비전이터 기술부여, 비용 : 2속성 소울. / ☆ 섀도우 오라: 적 필드 맨 뒤부터 보유 유소울, 혹은 보유 무소울이 없고, 애트로피상태가 없는 유닛 1에게 애트로피 상태 1턴간 부여, 비용 : 3속성 소울, 연속 사용시마다 1속성 소울추가. / * 애트로피 상태 : 상태 해제시, 상태 보유유닛의 레벨에 따라 지정된 유닛으로 교체. / ▶ 변경되는 유닛 리스트. / 1 ~ 3레벨: 마법개구리. / 4 ~ 6레벨: 지옥행인. / 7레벨 이상: 순수한영혼.
- 특수기술: 분기공격
- 현재 줄(검토 대상):
  - r1 | 상대 유닛이 DP1이상이면, AP+2/HP+1 | on_attack | AP ≥ 1; 상대 DP ≥ 1 | ∅ | self | modify_stats | ap=+2;hp=+1 | this_attack | high | 분기공격.
  - r2 | 비전이터 기술부여 | activated | ∅ | 2속성 소울 | self | grant_skill | skill=비전이터 | n_turns:1 | high | 섀도우스킬.
  - r3 | 적 필드 맨 뒤부터 보유 유소울, 혹은 보유 무소울이 없고, 애트로피상태가 없는 유닛 1에게 애트로피 상태 1턴간 부여 | activated | 보유 유소울, 혹은 보유 무소울이 없음;애트로피 상태 없음 | 3속성 소울(연속 사용 시마다 1속성 소울 추가) | last_enemy_field_unit | apply_status | status=애트로피 | n_turns:1 | low | 적 필드 맨 뒤부터 조건을 만족하는 첫 유닛. 소울 보유 조건의 논리 범위는 원문 그대로 보류.
  - r4 | 상태 해제시, 상태 보유유닛의 레벨에 따라 지정된 유닛으로 교체 | on_status_end | 상태=애트로피 | ∅ | self | transform_card | card=레벨별 지정 유닛 | instant | medium | 애트로피 상태 해제 효과.
  - r5 | 1 ~ 3레벨: 마법개구리 | on_status_end | 애트로피 보유 유닛 레벨 1~3 | ∅ | self | transform_card | card=마법개구리 | instant | high | ∅
  - r6 | 4 ~ 6레벨: 지옥행인 | on_status_end | 애트로피 보유 유닛 레벨 4~6 | ∅ | self | transform_card | card=지옥행인 | instant | high | ∅
  - r7 | 7레벨 이상: 순수한영혼 | on_status_end | 애트로피 보유 유닛 레벨 ≥7 | ∅ | self | transform_card | card=순수한영혼 | instant | high | ∅

### X07865 | 스트라이커 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 중급중독공격 : AP1이상으로 공격시, 상대 유닛이 장비/야수면 3턴간 중급 중독 부여. / ☆ 섀도우 스킬 : 비전이터 기술부여, 비용 : 2속성 소울. / ☆ 섀도우 오라: 적 필드 맨 뒤부터 보유 유소울, 혹은 보유 무소울이 없고, 애트로피상태가 없는 유닛 1에게 애트로피 상태 1턴간 부여, 비용 : 3속성 소울, 연속 사용시마다 1속성 소울추가. / * 애트로피 상태 : 상태 해제시, 상태 보유유닛의 레벨에 따라 지정된 유닛으로 교체. / ▶ 변경되는 유닛 리스트. / 1 ~ 3레벨: 마법개구리. / 4 ~ 6레벨: 지옥행인. / 7레벨 이상: 순수한영혼.
- 특수기술: 중급중독공격
- 현재 줄(검토 대상):
  - r1 | 상대 유닛이 장비/야수면 3턴간 중급 중독 부여 | on_attack | AP ≥ 1; 상대 유닛이 장비 또는 야수 | ∅ | opponent | apply_status | status=중급중독 | n_turns:3 | high | 중급중독공격.
  - r2 | 비전이터 기술부여 | activated | ∅ | 2속성 소울 | self | grant_skill | skill=비전이터 | n_turns:1 | high | 섀도우스킬.
  - r3 | 적 필드 맨 뒤부터 보유 유소울, 혹은 보유 무소울이 없고, 애트로피상태가 없는 유닛 1에게 애트로피 상태 1턴간 부여 | activated | 보유 유소울, 혹은 보유 무소울이 없음;애트로피 상태 없음 | 3속성 소울(연속 사용 시마다 1속성 소울 추가) | last_enemy_field_unit | apply_status | status=애트로피 | n_turns:1 | low | 적 필드 맨 뒤부터 조건을 만족하는 첫 유닛. 소울 보유 조건의 논리 범위는 원문 그대로 보류.
  - r4 | 상태 해제시, 상태 보유유닛의 레벨에 따라 지정된 유닛으로 교체 | on_status_end | 상태=애트로피 | ∅ | self | transform_card | card=레벨별 지정 유닛 | instant | medium | 애트로피 상태 해제 효과.
  - r5 | 1 ~ 3레벨: 마법개구리 | on_status_end | 애트로피 보유 유닛 레벨 1~3 | ∅ | self | transform_card | card=마법개구리 | instant | high | ∅
  - r6 | 4 ~ 6레벨: 지옥행인 | on_status_end | 애트로피 보유 유닛 레벨 4~6 | ∅ | self | transform_card | card=지옥행인 | instant | high | ∅
  - r7 | 7레벨 이상: 순수한영혼 | on_status_end | 애트로피 보유 유닛 레벨 ≥7 | ∅ | self | transform_card | card=순수한영혼 | instant | high | ∅

### X07867 | 천상의검사 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 약탈공격 : AP 1이상으로 공격시, 자신과 상대의 코인 수 차이만큼 추가데미지. / ☆ 섀도우 스킬 : 비전이터 기술부여, 비용 : 2속성 소울. / ☆ 섀도우 오라: 적 필드 맨 뒤부터 보유 유소울, 혹은 보유 무소울이 없고, 애트로피상태가 없는 유닛 1에게 애트로피 상태 1턴간 부여, 비용 : 3속성 소울, 연속 사용시마다 1속성 소울추가. / * 애트로피 상태 : 상태 해제시, 상태 보유유닛의 레벨에 따라 지정된 유닛으로 교체. / ▶ 변경되는 유닛 리스트. / 1 ~ 3레벨: 마법개구리. / 4 ~ 6레벨: 지옥행인. / 7레벨 이상: 순수한영혼.
- 특수기술: 약탈공격
- 현재 줄(검토 대상):
  - r1 | 자신과 상대의 코인 수 차이만큼 추가데미지 | on_attack | AP ≥ 1 | ∅ | opponent | add_bonus_damage | abs(자신의 코인 수-상대의 코인 수) | this_attack | high | X00410 사용자 확정 규칙 적용.
  - r2 | 비전이터 기술부여 | activated | ∅ | 2속성 소울 | self | grant_skill | skill=비전이터 | n_turns:1 | high | 섀도우스킬.
  - r3 | 적 필드 맨 뒤부터 보유 유소울, 혹은 보유 무소울이 없고, 애트로피상태가 없는 유닛 1에게 애트로피 상태 1턴간 부여 | activated | 보유 유소울, 혹은 보유 무소울이 없음;애트로피 상태 없음 | 3속성 소울(연속 사용 시마다 1속성 소울 추가) | last_enemy_field_unit | apply_status | status=애트로피 | n_turns:1 | low | 적 필드 맨 뒤부터 조건을 만족하는 첫 유닛. 소울 보유 조건의 논리 범위는 원문 그대로 보류.
  - r4 | 상태 해제시, 상태 보유유닛의 레벨에 따라 지정된 유닛으로 교체 | on_status_end | 상태=애트로피 | ∅ | self | transform_card | card=레벨별 지정 유닛 | instant | medium | 애트로피 상태 해제 효과.
  - r5 | 1 ~ 3레벨: 마법개구리 | on_status_end | 애트로피 보유 유닛 레벨 1~3 | ∅ | self | transform_card | card=마법개구리 | instant | high | ∅
  - r6 | 4 ~ 6레벨: 지옥행인 | on_status_end | 애트로피 보유 유닛 레벨 4~6 | ∅ | self | transform_card | card=지옥행인 | instant | high | ∅
  - r7 | 7레벨 이상: 순수한영혼 | on_status_end | 애트로피 보유 유닛 레벨 ≥7 | ∅ | self | transform_card | card=순수한영혼 | instant | high | ∅

### X07870 | 몽키대학생 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 연속공격 / AP1 이상으로 공격시 AP 1 감소후 x2 의 AP로 공격한다. / 매력발산 / 자신 파괴시, 자신을 파괴한 적 유닛을 제외한 자신 레벨 이상인 적군 필드유닛 전체 AP=0 / 상성카드: 몽키수험생 / 몽키대학생→ 몽키수험생: HP+1,AC+1,코인확률+10% / 몽키수험생→ 몽키대학생: HP+1,AC+1,코인확률+10%
- 특수기술: 연속공격/매력발산
- 현재 줄(검토 대상):
  - r1 | AP 1 감소후 x2 의 AP로 공격한다 | on_attack | AP ≥ 1 | ∅ | self | modify_stats | ap=-1 | this_attack | medium | 연속공격.
  - r2 | x2 의 AP로 공격한다 | on_attack | AP ≥ 1 | ∅ | self | set_attack_power | attack_power=AP×2 | this_attack | medium | 감소 후 AP의 2배.
  - r3 | 자신 파괴시, 자신을 파괴한 적 유닛을 제외한 자신 레벨 이상인 적군 필드유닛 전체 AP=0 | on_destroy | 대상 적 유닛 레벨 ≥ 자신 레벨; 자신을 파괴한 적 제외 | ∅ | all_enemies | set_stats | ap=0 | n_turns:1 | medium | 매력발산. 파괴한 적 유닛은 대상에서 제외.
  - r4 | 몽키대학생→ 몽키수험생: HP+1 | passive | 상성 방향=몽키대학생→ 몽키수험생 | ∅ | self | modify_stats | hp=+1 | while_on_field | medium | ∅
  - r5 | 몽키대학생→ 몽키수험생: HP+1,AC+1,코인확률+10% | passive | 상성 방향=몽키대학생→ 몽키수험생 | ∅ | self | modify_coin | AC=+1;coin_rate=+10% | while_on_field | low | ∅
  - r6 | 몽키수험생→ 몽키대학생: HP+1 | passive | 상성 방향=몽키수험생→ 몽키대학생 | ∅ | self | modify_stats | hp=+1 | while_on_field | medium | ∅
  - r7 | 몽키수험생→ 몽키대학생: HP+1,AC+1,코인확률+10% | passive | 상성 방향=몽키수험생→ 몽키대학생 | ∅ | self | modify_coin | AC=+1;coin_rate=+10% | while_on_field | low | ∅

### X07873 | 비슐로소서러 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 마일리지상점이동 / 나락의화염 / 자신 레벨 이하 적 유닛 1 파괴시, 파이어볼, 레벨 넘는 유닛 파괴시 파이어링 아군 필드 맨 뒤에 행불로 소환.
- 특수기술: 나락의화염
- 현재 줄(검토 대상):
  - r1 | 자신 레벨 이하 적 유닛 1 파괴시, 파이어볼 | on_kill | 파괴한 적 유닛 레벨 ≤ 자신 레벨 | ∅ | opponent | other | 파이어볼 발동 | instant | low | 파이어볼의 구체적 실행(기술 발동/카드 생성 등)이 원문에 없어 보류.
  - r2 | 레벨 넘는 유닛 파괴시 파이어링 아군 필드 맨 뒤에 행불로 소환 | on_kill | 파괴한 적 유닛 레벨 > 자신 레벨 | ∅ | last_ally_field_unit | create_card | card=파이어링;type=unit;actionable=false | instant | medium | 아군 필드 맨 뒤에 행동 불가 상태로 소환.

### X07875 | 생존왕 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 마일리지상점이동 / 자연의경고 / 적 1파괴시, 야수가 아닌 적군 행동 가능 다음 유닛1은 마법개구리 카드로 교체.
- 특수기술: 자연의경고
- 현재 줄(검토 대상):
  - r1 | 야수가 아닌 적군 행동 가능 다음 유닛1은 마법개구리 카드로 교체 | on_kill | 파괴한 적 유닛 1; 다음 적 유닛은 야수가 아님 | ∅ | next_enemy_field_unit | transform_card | card=마법개구리 | instant | medium | 자연의경고. 행동 가능한 다음 적 유닛.

### X07877 | 황실예언가 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 마일리지상점이동 / 쉐이킹 / AP1 이상으로 공격시 모든 필드 빈공간만큼 적군 다음 위치부터의 유닛 DP감소.
- 특수기술: 쉐이킹
- 현재 줄(검토 대상):
  - r1 | AP1 이상으로 공격시 모든 필드 빈공간만큼 적군 다음 위치부터의 유닛 DP감소 | on_attack | AP ≥ 1 | ∅ | other | modify_stats | dp=-(전체 필드 빈공간 수) | n_turns:1 | medium | 적 필드 다음 위치부터 후속 유닛들 대상. 다수 유닛 범위가 enum에 없어 other.

### X07878 | 두랄의기사 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 마일리지상점이동 / 솔카운터 / 아군적군 준비턴에 남은 무소울의 합만큼 자신의 AP에 더하여 공격한다.
- 특수기술: 솔카운터
- 현재 줄(검토 대상):
  - r1 | 아군적군 준비턴에 남은 무소울의 합만큼 자신의 AP에 더하여 공격한다 | on_attack | ∅ | ∅ | self | set_attack_power | attack_power=AP+아군·적군 준비턴 잔여 무소울 합 | this_attack | medium | 솔카운터.

### X07882 | 생존왕 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 마일리지상점이동 / 네추럴서먼 / 적1 파괴시, 해당 유닛 레벨 이하인 아군 핸드유닛1을 복사하여 아군 필드 맨 뒤에 소환.
- 특수기술: 네추럴서먼
- 현재 줄(검토 대상):
  - r1 | 적1 파괴시, 해당 유닛 레벨 이하인 아군 핸드유닛1을 복사하여 아군 필드 맨 뒤에 소환 | on_kill | 파괴한 적 유닛 레벨 ≥ 복사 대상 아군 핸드 유닛 레벨 | ∅ | last_ally_field_unit | create_card | card=copy(ally_hand_unit_one);type=unit | instant | medium | 네추럴서먼. 아군 핸드 유닛 1 복사 소환.

### X07883 | 칭고르의공녀 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 마일리지상점이동 / 드래곤테이밍 / 자신 레벨 이상의 야수에게 데미지를 주면 그 유닛을 아군 필드 다음 위치로 이동.
- 특수기술: 드래곤테이밍
- 현재 줄(검토 대상):
  - r1 | 자신 레벨 이상의 야수에게 데미지를 주면 그 유닛을 아군 필드 다음 위치로 이동 | on_attack | 상대가 야수;상대 레벨 ≥ 자신 레벨;공격 피해 발생 | ∅ | opponent | move_card | destination=아군 필드 다음 위치 | instant | medium | 드래곤테이밍. 적 야수 유닛을 아군 필드로 이동.

### X07884 | 황실예언가 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 마일리지상점이동 / 레벨링프레셔 / 방어시, 자신 레벨이 적 보다 높을 경우 해당 레벨 차이만큼 데미지를 감소시킨다.
- 특수기술: 레벨링프레셔
- 현재 줄(검토 대상):
  - r1 | 자신 레벨이 적 보다 높을 경우 해당 레벨 차이만큼 데미지를 감소시킨다 | on_defend | 자신 레벨 > 공격한 적 유닛 레벨 | ∅ | self | reduce_damage_taken | damage=자신 레벨-적 레벨 | this_attack | medium | 레벨링프레셔.

### X07885 | 두랄의기사 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 마일리지상점이동 / 리플렉션실드 / 방어시, 아군 핸드 마법수로 AP/HP가 증가후 재생능력으로 변경.
- 특수기술: 리플렉션실드
- 현재 줄(검토 대상):
  - r1 | 아군 핸드 마법수로 AP/HP가 증가 | on_defend | 아군 핸드 마법 카드 수 | ∅ | self | modify_stats | ap=+(아군 핸드 마법 카드 수);hp=+(아군 핸드 마법 카드 수) | this_attack | medium | 리플렉션실드.
  - r2 | 재생능력으로 변경 | on_defend | ∅ | ∅ | self | replace_skill | skill=재생능력 | n_turns:1 | medium | 리플렉션실드의 능력 변경.

### X07887 | 비슐로소서러 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 마일리지상점이동 / 코인플레어 / 방어시 적군 유닛 코인 수로 적 전투 유닛 제외 적 전체 데미지를 입힌다.
- 특수기술: 코인플레어
- 현재 줄(검토 대상):
  - r1 | 방어시 적군 유닛 코인 수로 적 전투 유닛 제외 적 전체 데미지를 입힌다 | on_defend | 적 전투 유닛을 제외한 적 필드 유닛 | ∅ | other | deal_damage | damage=적 전투 유닛의 코인 수 | instant | medium | 코인플레어. 대상은 전투 중인 적 유닛을 제외한 적 필드 전체.

### X07888 | 북해의지배자 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 마일리지상점이동 / 에코카피 / 자신 파괴시, 자신lv 이하 상대방 핸드 유닛 1을 아군 필드 다음 위치에 복사.
- 특수기술: 에코카피
- 현재 줄(검토 대상):
  - r1 | 자신lv 이하 상대방 핸드 유닛 1을 아군 필드 다음 위치에 복사 | on_destroy | 복사 대상 상대 핸드 유닛 레벨 ≤ 자신 레벨 | ∅ | next_ally_field_unit | create_card | card=copy(enemy_hand_unit_one);type=unit | instant | medium | 에코카피. 복사 대상은 상대 핸드 유닛 1.

### X07890 | 칭고르의공녀 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 마일리지상점이동 / 크로스카운트 / 자신 파괴시, 자신 AP만큼 적군 다음 행동할 유니트에 물리데미지.
- 특수기술: 크로스카운트
- 현재 줄(검토 대상):
  - r1 | 자신 AP만큼 적군 다음 행동할 유니트에 물리데미지 | on_destroy | 자신을 파괴한 적 유닛 존재 | ∅ | next_enemy_field_unit | deal_damage | damage=자신 AP;type=physical | instant | medium | 크로스카운트. 자신 파괴 시 적군 다음 행동 가능 유닛에 자신의 AP만큼 물리 피해.

### X07891 | 황실예언가 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 마일리지상점이동 / 퀵샌드어택 / 적 1파괴시, 아군과 적군 LP차이만큼 적 필드 행동가능 다음 유닛 1 공방체 감소.
- 특수기술: 퀵샌드어택
- 현재 줄(검토 대상):
  - r1 | 적 1파괴시, 아군과 적군 LP차이만큼 적 필드 행동가능 다음 유닛 1 공방체 감소 | on_kill | 적 유닛 파괴 | ∅ | next_enemy_field_unit | modify_stats | ap=-(아군 LP-적군 LP);dp=-(아군 LP-적군 LP);hp=-(아군 LP-적군 LP) | n_turns:1 | low | 퀵샌드어택. LP 차이의 방향/절댓값 여부는 원문만으로 확정하지 않아 식을 보존.

### X07893 | 심연의안내자 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 마일리지상점이동 / 데스미로잉 / 자신 파괴시, 파괴시킨 유닛이 자신 레벨 미만이면 다음 위치에 해당 카드 생성.
- 특수기술: 데스미로잉
- 현재 줄(검토 대상):
  - r1 | 자신 파괴시, 파괴시킨 유닛이 자신 레벨 미만이면 다음 위치에 해당 카드 생성 | on_destroy | 자신을 파괴한 적 유닛 레벨 < 자신 레벨 | ∅ | next_ally_field_unit | create_card | card=copy(자신을 파괴한 적 유닛);type=unit | instant | medium | 데스미로잉.

### X07897 | 칭고르의공녀 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 마일리지상점이동 / 소울컨슘 / AP1 이상 공격시, 적 유닛의 유소울 절반(올림) 만큼 공체 증가 후 공격.
- 특수기술: 소울컨슘
- 현재 줄(검토 대상):
  - r1 | 적 유닛의 유소울 절반(올림) 만큼 공체 증가 후 공격 | on_attack | AP ≥ 1 | ∅ | self | modify_stats | ap=+(적 유닛 유소울/2, 올림);hp=+(적 유닛 유소울/2, 올림) | this_attack | medium | 소울컨슘. 대상은 적 유닛의 유소울 수.

### X07899 | 두랄의기사 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 마일리지상점이동 / 홀리오오라 / 방어시 적군 유닛의 AP가 자신 방/체 합 1/2 이하일경우에는 데미지를 입지 않는다.
- 특수기술: 홀리오오라
- 현재 줄(검토 대상):
  - r1 | 적군 유닛의 AP가 자신 방/체 합 1/2 이하일경우에는 데미지를 입지 않는다 | on_defend | 공격한 적 유닛 AP ≤ (자신 DP+HP)/2 | ∅ | self | reduce_damage_taken | damage=all | this_attack | medium | 홀리오오라. 조건 충족 시 해당 방어 피해 전부 무효.

### X07900 | 심연의안내자 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 마일리지상점이동 / 흡혈공격 / AP1 이상으로 공격시 상대에게 준 HP 데미지의 50%를(올림) 자신의 HP에 더한다.
- 특수기술: 흡혈공격
- 현재 줄(검토 대상):
  - r1 | 상대에게 준 HP 데미지의 50%를(올림) 자신의 HP에 더한다 | on_attack | AP ≥ 1 | ∅ | self | modify_stats | hp=+(상대에게 준 HP 피해/2, 올림) | this_attack | medium | 흡혈공격.

### X07901 | 비슐로소서러 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 마일리지상점이동 / 화염공격 / AP1 이상으로 공격시 상대는 DP-1, HP-1(DP에 막힐 시 무효)
- 특수기술: 화염공격
- 현재 줄(검토 대상):
  - r1 | 상대는 DP-1, HP-1 | on_attack | AP ≥ 1; 공격이 DP에 막히지 않음 | ∅ | opponent | modify_stats | dp=-1;hp=-1 | n_turns:1 | medium | 화염공격. DP에 막히면 이 효과는 발동하지 않음.

### X07902 | 북해의지배자 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 마일리지상점이동 / 소울트렌스 / AP1이상으로 공격시, 상대 유닛의 무소울 수만큼 AP를 더해서 공격.
- 특수기술: 소울트렌스
- 현재 줄(검토 대상):
  - r1 | 상대 유닛의 무소울 수만큼 AP를 더해서 공격 | on_attack | AP ≥ 1 | ∅ | self | set_attack_power | attack_power=AP+상대 유닛 무소울 수 | this_attack | medium | 소울트렌스.

### X07908 | 비슐로소서러 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 마일리지상점이동 / 이미테이트 / 적1 파괴시, 파괴된 유닛의 레벨 이하이고 유니크가 아닌 아군핸드 불속성 마법카드1을 아군 핸드빈공간에 복사 생성.
- 특수기술: 이미테이트
- 현재 줄(검토 대상):
  - r1 | 적1 파괴시, 파괴된 유닛의 레벨 이하이고 유니크가 아닌 아군핸드 불속성 마법카드1을 아군 핸드빈공간에 복사 생성 | on_kill | 파괴된 적 유닛 레벨 ≥ 복사할 아군 핸드 카드 레벨;아군 핸드 카드=불속성 마법;유니크 아님 | ∅ | ally_empty_slot | create_card | card=copy(ally_hand_fire_magic_card_one) | instant | medium | 이미테이트. 복사 카드의 레벨·속성·유니크 조건을 보존.

### X07909 | 북해의지배자 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 마일리지상점이동 / 브레인스톰 / 자신 파괴시, 적 핸드카드 중 최고레벨 카드1을 1레벨 감소, NCS로 변경하여 아군 핸드 빈공간에 복사생성.
- 특수기술: 브레인스톰
- 현재 줄(검토 대상):
  - r1 | 적 핸드카드 중 최고레벨 카드1을 1레벨 감소, NCS로 변경하여 아군 핸드 빈공간에 복사생성 | on_destroy | 자신 파괴 | ∅ | ally_empty_slot | create_card | card=copy(highest_level_enemy_hand_card);level_delta=-1;soul=NCS | instant | medium | 브레인스톰. 원본 상대 핸드 카드는 유지하고 아군 핸드에 변형 복사본 생성.

### X07910 | 생존왕 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 마일리지상점이동 / 소울컨퓨젼 / AP1 이상 공격시, 적 행동가능한 다음위치 유닛1의 AP가 아군 남은 무솔과 홀짝이 같으면 AP=0
- 특수기술: 소울컨퓨젼
- 현재 줄(검토 대상):
  - r1 | 적 행동가능한 다음위치 유닛1의 AP가 아군 남은 무솔과 홀짝이 같으면 AP=0 | on_attack | AP ≥ 1; 대상 AP 홀짝=아군 남은 무소울 홀짝 | ∅ | next_enemy_field_unit | set_stats | ap=0 | n_turns:1 | medium | 소울컨퓨젼.

### X07911 | 칭고르의공녀 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 마일리지상점이동 / 히어로크라잉 / 적1 파괴시, 자신 킬수 홀수면 적 행동가능 다음위치 유닛1 기호없는 곳에 ▼영구부여, 짝수면 아군 다음위치 유닛1의 공방 기호 없는곳에 ▲영구부여.
- 특수기술: 히어로크라잉
- 현재 줄(검토 대상):
  - r1 | 자신 킬수 홀수면 적 행동가능 다음위치 유닛1 기호없는 곳에 ▼영구부여 | on_kill | 자신 킬 수 홀수 | ∅ | next_enemy_field_unit | set_symbol | symbol=▼;slot=기호 없는 슬롯 | permanent | medium | 히어로크라잉.
  - r2 | 짝수면 아군 다음위치 유닛1의 공방 기호 없는곳에 ▲영구부여 | on_kill | 자신 킬 수 짝수 | ∅ | next_ally_field_unit | set_symbol | symbol=▲;slot=AP/DP 기호 없는 슬롯 | permanent | medium | 히어로크라잉.

### X07912 | 황실예언가 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 마일리지상점이동 / 황폐화 / 적1 파괴시, 자신의 킬 수만큼의 LP와 생성무솔을 가지는 메마른대지 카드1을 아군 핸드 빈공간에 생성 (최대 LP, 소울=3)
- 특수기술: 황폐화
- 현재 줄(검토 대상):
  - r1 | 자신의 킬 수만큼의 LP와 생성무솔을 가지는 메마른대지 카드1을 아군 핸드 빈공간에 생성 (최대 LP, 소울=3) | on_kill | 적 유닛 파괴 | ∅ | ally_empty_slot | create_card | card=메마른대지;lp=min(자신 킬 수,3);ncs_soul=min(자신 킬 수,3) | instant | medium | 황폐화. 생성 카드의 LP와 무소울은 킬 수, 각각 최대 3.

### X07913 | 두랄의기사 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 마일리지상점이동 / 길티컨션스 / AP1 이상 공격시, 상대 유닛 킬수가 홀수면 킬수+1만큼 아군 필드 유닛 전체 공체 증가 짝수면 핸드 유닛 전체 공체 증가.
- 특수기술: 길티컨션스
- 현재 줄(검토 대상):
  - r1 | 상대 유닛 킬수가 홀수면 킬수+1만큼 아군 필드 유닛 전체 공체 증가 | on_attack | AP ≥ 1; 상대 유닛 킬 수 홀수 | ∅ | all_allies | modify_stats | ap=+(상대 킬 수+1);hp=+(상대 킬 수+1) | n_turns:1 | medium | 길티컨션스. 홀수 킬 수 분기.
  - r2 | 짝수면 핸드 유닛 전체 공체 증가 | on_attack | AP ≥ 1; 상대 유닛 킬 수 짝수 | ∅ | ally_hand_all | modify_stats | ap=+(상대 킬 수+1);hp=+(상대 킬 수+1) | hand_then_1turn | medium | 길티컨션스. 짝수 킬 수 분기.; 기간정리1210:핸드 카드 규칙(사용자 확인 12-10)

### X07915 | 영혼의압제자 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 석화공격 : AP1 이상으로 공격시 상대는 AP=0, DP+1. / ☆ 섀도우오라 : 아군 핸드 카드 1을 파괴하고, 섀도우오라 보유 유닛과 같은 속성의 특정 유닛을 다음 위치에 소환한다(2속성소울 소모). / * 영혼의압제자S(클레제스츄악) : 브루털페이스.
- 특수기술: 석화공격
- 현재 줄(검토 대상):
  - r1 | 상대는 AP=0, DP+1 | on_attack | AP ≥ 1 | ∅ | opponent | set_stats | ap=0 | n_turns:1 | medium | 석화공격.
  - r2 | 상대는 AP=0, DP+1 | on_attack | AP ≥ 1 | ∅ | opponent | modify_stats | dp=+1 | n_turns:1 | medium | 석화공격.
  - r3 | 아군 핸드 카드 1을 파괴하고 | activated | ∅ | 2속성소울 | ally_hand_card_one | discard_card | count=1;from=hand | instant | high | 섀도우오라.
  - r4 | 섀도우오라 보유 유닛과 같은 속성의 특정 유닛을 다음 위치에 소환한다 | activated | 핸드 카드 1 파괴 후 | ∅ | next_ally_field_unit | create_card | card=브루털페이스;type=unit;attribute=섀도우오라 보유 유닛 속성 | instant | medium | 원문에서 특정 유닛으로 지칭.

### X07916 | 암살자 | 유닛 | 카드 1장
- 효과문: ∅
- 능력_규칙설명: 흡혈공격 : AP1 이상으로 공격시 상대에게 준 HP 데미지의 50%를(올림) 자신의 HP에 더한다. / 해당 유닛은 필드 소환시 하급중독 상태가 4턴간 부여됩니다. / 하급중독 상태: AP/DP/HP-1 / ▶ 플레임뱀프 -> 암살자A : HP+1. / ▶ 암살자A -> 플레임뱀프 : AP/HP+1.
- 특수기술: 흡혈공격
- 현재 줄(검토 대상):
  - r1 | 상대에게 준 HP 데미지의 50%를(올림) 자신의 HP에 더한다 | on_attack | AP ≥ 1 | ∅ | self | modify_stats | hp=+(상대에게 준 HP 피해/2, 올림) | this_attack | medium | 흡혈공격.
  - r2 | 해당 유닛은 필드 소환시 하급중독 상태가 4턴간 부여됩니다 | on_summon | ∅ | ∅ | self | apply_status | status=하급중독 | n_turns:4 | high | ∅
  - r3 | 하급중독 상태: AP/DP/HP-1 | passive | 상태=하급중독 | ∅ | self | modify_stats | ap=-1;dp=-1;hp=-1 | n_turns:4 | high | 하급중독 상태의 능력치 감소.
  - r4 | 플레임뱀프 -> 암살자A : HP+1 | passive | 상성 방향=플레임뱀프 -> 암살자A | ∅ | self | modify_stats | hp=+1 | while_on_field | medium | ∅
  - r5 | 암살자A -> 플레임뱀프 : AP/HP+1 | passive | 상성 방향=암살자A -> 플레임뱀프 | ∅ | self | modify_stats | ap=+1;hp=+1 | while_on_field | medium | ∅
