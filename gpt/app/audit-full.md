# 2026-12-28 전체 DB 검증

기준 03117008. 실행 중이며 최종 판정 전이다. 아래 시험은 독립적으로 재실행할 수 있다. 각 pool 시험이 끝나면 gpt/app/audit-*.json으로 통계와 재확인할 ID를 기록한다. 실패 목록은 조건 불충족과 구현 문제를 구분해 검토한다.

```sh
node gpt/app/test-integration.mjs --all
node gpt/app/test-pool-placement.mjs --all
node gpt/app/test-pool-casts.mjs --all
node gpt/app/test-pool-abilities.mjs --all
```
