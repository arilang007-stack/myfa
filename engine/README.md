# engine (1단계)
- `tools/build_cards.py` : data/cards_full.csv → data/cards.json (덱 → data/decks.json은 같은 방식으로 생성)
- `parse.js` 공방체·코인 표기 / `game.js` 판 진행 / `rng.js` 난수 / `ai.js` 시험용 AI
- 시험: `node engine/test/rules.mjs`, `node engine/test/selfplay.mjs 2000`
- 1단계 범위: 지형·유닛·일반공격·라이프 룰·셔플·소각·유지비.
- 2단계 범위: 마법(지금 턴과 맞는 것만 놓기, 슬롯 순서 발동, 동시 발동은 낮은 레벨·공격 먼저, 발동 후 소각장), 아이템(내 유닛, 1개, 계열 eq 열이 생기면 검사, 유닛과 함께 소각장), 인첸트(편·칸 고정, 뒷면, 맨 위만, 턴 시작 유지비, 유지턴 매 턴 감소 후 소각장). 카드 효과 실행은 3단계.
- 3-1단계: `effects.js` 효과 실행기 뼈대. `tools/build_effects.py` → `data/effects.json`(카드별 효과 행). 지금은 **조건 없는** 수치 변경(modify/set_stats)·피해(HP/방체 단계별/물리)·파괴·코인 확률만 실행, 나머지는 `skip` 기록. 지원 범위: `node engine/test/coverage.mjs`.
