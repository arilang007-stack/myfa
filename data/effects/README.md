# data/effects

효과 DB와 그 검사 도구만 남긴 폴더다(12-18 정리).

- `effects_master.csv`: 효과 DB 본체(행 27,154). `effects_unique.csv`: 효과ID별 카드 원문 목록.
- `USER_CONFIRMED_RULES.md`: 사용자가 확정한 규칙(맨 아래가 최신). `orders/LITE_RULES.md`: 열·값 표기 규칙.
- `tools/check_order.py`: 검사기. `cd data/effects && python3 tools/check_order.py effects_unique.csv effects_master.csv`
- `review/`: GPT에게 맡기는 지시서와 목록(`gpt_target_check/`).
- 작업 주문서·점검 중간 결과·검수 기록·세션 로그(약 1,670개)는 지웠다. 필요하면 커밋 `94a108e9` 에서 꺼낼 수 있다: `git show 94a108e9:경로`.
