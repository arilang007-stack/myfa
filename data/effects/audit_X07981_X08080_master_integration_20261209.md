# X07981–X08080 Master 통합 감사 (2026-12-09)

## 범위 및 분류
- 저장소: arilang007-stack/myfa
- 브랜치: chatgpt-workspace (main 읽기 전용)
- 원문: main/data/effects/effects_unique.csv
- 승인 범위: X07981–X08080, 100 IDs, 모두 유닛.
- 작업본 5개: 453행 / 100 IDs.
- 신뢰도: high 337행 / 97 IDs, medium 86행, low 30행.
- other/unknown: 35/453=7.73%.

## 통합 전 대조
- Master: 9,820행 / 4,138 IDs.
- 작업본 내부 effect_id+effect_no 중복: 0.
- High 행과 기존 Master의 키 충돌: 0.
- High 내부 중복: 0.
- CSV 헤더/12열 불일치: 0.
- 원문 source_span 불일치: 0.
- High 중 operation=other/unknown: 0.

## 8개 검사 결과
1. 헤더 및 12열: 453/453 통과.
2. ID 범위: 100/100, 누락 0, 범위 밖 0.
3. trigger/target/operation 허용값: 오류 0.
4. duration 오류 또는 공란: 0.
5. source_span 원문 대조 오류: 0.
6. 동일 ID source_span 중복 및 effect_no 연속성 오류: 0.
7. other/unknown: 35/453=7.73%; 미확정 AC/C/F 및 일부 실행 규칙만 보존.
8. 원문 외 효과 생성: 0.

## 통합 결과
- High 337행만 data/effects/effects_master.csv에 추가.
- Medium 86행 및 Low 30행은 5개 work CSV에 보존하고 Master에는 미반영.
- 통합 후 Master: 10157행 / 4235 IDs.
- 추가 High 행 누락: 0.
- 추가 High 행 필드 불일치: 0.
- Master 전체 12열 오류: 0.
- Master 전체 effect_id+effect_no 중복: 0.
- Master blob SHA: 4ec4011e8b65081ac7e93c95dbf9f5f367880fa1.
- Commit: 975bb7550604f215b60c6a4fb61a45706f01114d.
- main은 변경하지 않았다.

## 보존 파일
- work_X07981_X08000_review.csv
- work_X08001_X08020_review.csv
- work_X08021_X08040_review.csv
- work_X08041_X08060_review.csv
- work_X08061_X08080_review.csv
- 각 청크별 audit 파일
