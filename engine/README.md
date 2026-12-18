# engine (1단계)
- `tools/build_cards.py` : data/cards_full.csv → data/cards.json (덱 → data/decks.json은 같은 방식으로 생성)
- `parse.js` 공방체·코인 표기 / `game.js` 판 진행 / `rng.js` 난수 / `ai.js` 시험용 AI
- 시험: `node engine/test/rules.mjs`, `node engine/test/selfplay.mjs 2000`
- 1단계 범위: 지형·유닛·일반공격·라이프 룰·셔플·소각·유지비.
- 2단계 범위: 마법(지금 턴과 맞는 것만 놓기, 슬롯 순서 발동, 동시 발동은 낮은 레벨·공격 먼저, 발동 후 소각장), 아이템(내 유닛, 1개, 계열 eq 열이 생기면 검사, 유닛과 함께 소각장), 인첸트(편·칸 고정, 뒷면, 맨 위만, 턴 시작 유지비, 유지턴 매 턴 감소 후 소각장). 카드 효과 실행은 3단계.
- 3-1단계: `effects.js` 효과 실행기 뼈대. `tools/build_effects.py` → `data/effects.json`(카드별 효과 행). 지금은 **조건 없는** 수치 변경(modify/set_stats)·피해(HP/방체 단계별/물리)·파괴·코인 확률만 실행, 나머지는 `skip` 기록. 지원 범위: `node engine/test/coverage.mjs`.
- 3-2단계: 전투 중 특수기술(`effects.js` 아래쪽 `combatRule`·`runSkills`, `game.js`의 `fight`·`strike`). trigger on_attack(반격 때도)·on_defend·on_kill·on_damaged.
  - 한 번의 공격 순서: 코인 → 기술봉쇄(공격 쪽 → 방어 쪽) → 방어 쪽 방어기술 → 공격 쪽 공격기술 → 데미지 → 공격 후 효과(flags 'P') → 파괴 판정 → 처치 기술(on_kill).
  - 능력치 = 기본 → 전투 전 변화 → 코인 → 전투 중 기술 변화(mods.post). 상대(적)에게 거는 공격기술은 AP 1 이상일 때만(매료 예외). 아이템에 공격/방어기술이 있으면 유닛 기술을 대체.
  - duration this_attack·n_turns:1 = 배틀 동안 유지, 다음 턴 원상복구(12-18 사용자), permanent = 계속. 봉쇄(sealed)는 'turn'/'perm'.
  - `tools/build_effects.py`가 전투 행에 flags('P' = 데미지 뒤 적용)를 붙이고, "상대"를 적 필드 유닛 1로 적은 행을 opponent로 바꿈.
  - 아직 안 됨: 상태 조건(상태 보유 등), 핸드 대상(밴딩어택 등), 히어로 카운터, 능력 제거, 자신 파괴시(on_destroy).
- 3-3단계(일부): 지형 기본 규칙 행은 flags 'B'(엔진 흐름이 처리), 특수지형 놓는 비용(cards.json `cost`, 12-07 확정: LP=0 지형은 소울만 지불), 무지개 = 7속성 각 1,
  1차 강화 버리기('B'), 2차 강화(소울코스트 때 다음 턴 그 속성 1 + 전체 1, `secondBoost`), 자신 파괴시(on_destroy, 파괴시킨 상대 = foe),
  상성(`synergy`: 행의 9번째 = 상대 [[이름, 랭크]], 있던 유닛은 즉시·새 유닛은 다음 턴, 중복 없음, 코인 개수는 코인 있는 능력치만).
- 3-6단계: 섀도우·히어로 능력 사용(`effects.js` 맨 아래, `game.js` 행동 `shadow`·`hero`).
  - `tools/abilities.py`가 카드 설명에서 섀도우 머리(펌핑·스킬·쉬프트·오라)와 비용(○ = 무 1, ● = 카드 속성 1 → 속성 1 + 총 1), 연속 사용 증가, 1회성, "(히어로, N카운터)"를 읽고, 유닛 activated 행을 어느 섀도우/히어로 능력에 넣을지 정함(원문에서 그 구절이 나오는 위치 기준). 결과: `data/abilities.json` {카드: {sh: [{n, kind, c, inc, once, nr, rows}], hero: {n, need, rows}, hn}}, 해당 행 flags에 'S'/'H'.
  - 섀도우: 자기 준비 단계(공격자 = atk, 방어자 = def)에 내 필드 유닛의 섀도우를 소울만 있으면 몇 번이든. 연속 사용 증가가 적힌 섀도우만 쓸 때마다 inc만큼 늘고 다음 턴 초기화. 1회성·"섀도우 능력 제거"는 쓰면 사라짐.
  - 히어로: P.hero = [{n, c, card, need}] 최대 3종. modify_hero_point(공격시·마법 발동후 등)로 쌓이고, 카운터가 need 이상이면 `hero` 행동 → 그 능력 카드의 'H' 행 실행, 카운터 0. 능력 효과를 아는 것(유닛 카드에 "(히어로, N카운터)"가 있는 것)만 버튼이 생김.
  - 새로 실행하는 연산: modify_upkeep(자신, 유닛 `upd`), generate_soul(플레이어: "X 유소울"=속성만, "무소울"=총만, "X"=속성+총), remove_ability(자신의 섀도우 제거), 종족·소속 펌핑 값.
  - 엔진 표 히어로 능력(`effects.js` HERO_FX, 카드 효과 행이 없는 것): 소울 계열 7종(1카운터, 그 속성 유소울 1 + 무소울 1), 아레아 계열 7종(3카운터, LP 1 내고 백필드 지형 교체, 머스아레아 = 어스아레아), 포레스켄드풀(1, 적 핸드 마법 무소울 +1 → 카드의 `costAdd`), 랭크 교체 7종(2, 필드 그 유닛 한 랭크 위로, 없으면 소각장 1장 삭제 후 핸드에 N). 버튼 조건 `heroUsable`.
- 3-7단계: 기술 표 넓히기. 기술이 둘인 카드("A/B")에서 이미 아는 기술의 행을 빼서 다른 기술의 행을 얻음(공격+공격 카드도). 전투 generate_soul 일반화(솔감소 = 다음 턴 무소울 -1), 능력 제거(봉인: `u.noAbility` → 섀도우·2차 강화 막음), 만능능력 = 아이템 장착 제한 없음(`equipAll`).
