# engine (1단계)
- `tools/build_cards.py` : data/cards_full.csv → data/cards.json (덱 → data/decks.json은 같은 방식으로 생성)
- `parse.js` 공방체·코인 표기 / `game.js` 판 진행 / `rng.js` 난수 / `ai.js` 시험용 AI
- 시험: `node engine/test/rules.mjs`, `node engine/test/selfplay.mjs 2000`
- 1단계 범위: 지형·유닛·일반공격·라이프 룰·셔플·소각·유지비. 마법·아이템·인첸트·특수기술·효과는 다음 단계.
