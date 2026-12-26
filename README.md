# myfa

Personal project.

## 폴더
- `engine/` 게임 규칙과 카드 효과. 시작점은 `game.js`, 효과는 `effects.js`와 `custom*.js`, 유닛 기술은 `skills_o.js`, 컴퓨터 상대는 `ai.js`
- `engine/data/` 엔진이 읽는 자료. `cards.json`은 `data/cards_full.csv`에서 만들고(`python3 engine/tools/build_cards.py`), `effects.json`은 직접 고치는 원본
- `data/` 카드 전체 표, 규칙 문서, 확정된 규칙(`data/effects/USER_CONFIRMED_RULES.md`)
- `assets/` 카드 그림, 화면 그림, 효과, 소리
- `ui/`, `mockup/`, `fx/`, `sound/` 그림과 소리를 확인하는 화면
- `tools/` 그림·소리 변환 도구, `tools/check2/`는 규칙 시험이 쓰는 도구

## 시험
```
node engine/test/rules.mjs
node engine/test/selfplay.mjs
node engine/test/state_audit.mjs
```
