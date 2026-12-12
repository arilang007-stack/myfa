# X07601–X07620 1차 분류 감사 (2026-12-09)

- 원문: main:data/effects/effects_unique.csv. 카드 종류 유닛 20/20, 인챈트 임시 제외 없음.
- 작업본: data/effects/work_X07601_X07620_review.csv, 76행 / 20 IDs.
- 신뢰도: high 32, medium 27, low 17.
- 필수 검사:
  1. 헤더/12열 76/76 통과.
  2. ID 20/20, 누락 0, 범위 밖 0.
  3. trigger/target/operation enum 오류 0.
  4. duration 형식 오류 0, none 외 빈칸 0.
  5. source_span 원문 포함 오류 0.
  6. 전체 원문 복사 0, 동일 ID span 중복 0, effect_no 연속성 오류 0.
  7. other/unknown 5/76=6.58%, 10% 이하.
  8. 의미 전수 검토 완료. 듀얼소울 표시는 소환 비용 설명으로만 보존하고 전투 효과로 오분류하지 않음.
- 레벨링은 상태 부여, 턴 끝자리별 레벨 설정, AP/DP/HP 수치 조작을 각각 분리. X07617 듀엣의 속성별 변환은 7개 매핑으로 분리.
- 미확정: X07620 질투방어의 피해 공유 산식 및 대상별 분배 방식. 원문 외 수치 추정 없음.
- Master 미통합. 100-ID 범위 전체 재검수 후 high만 통합 예정.
- 다음 내부 구간 X07621–X07640.
