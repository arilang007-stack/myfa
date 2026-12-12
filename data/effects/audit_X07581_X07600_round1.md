# X07581–X07600 1차 분류 감사 (2026-12-09)

- 사용자 요청에 따라 연속 범위 X07581–X07680의 첫 내부 구간 X07581–X07600을 처리.
- 원문: main:data/effects/effects_unique.csv. 카드 종류 유닛 20/20, 인챈트 임시 제외 없음.
- 작업본: data/effects/work_X07581_X07600_review.csv, 96행 / 20 IDs.
- 신뢰도: high 25, medium 48, low 23.
- 8개 검사 결과:
  1. 헤더/12열: 96/96 통과.
  2. ID 범위: 20/20, 누락 0, 범위 밖 0.
  3. trigger/target/operation enum 오류 0.
  4. duration 형식/빈칸 오류 0 (none 행만 빈칸).
  5. source_span 원문 포함 오류 0.
  6. 원문 전체 복사 0, 동일 ID 중복 span 0, effect_no 연속성 오류 0.
  7. other/unknown 원시 13/96(13.54%). AC/DC/HC 사용자 확정 보존 예외 6행을 제외한 미확정 other/unknown 7/96(7.29%)로 10% 이하.
  8. 의미 전수 검토: 원문 외 효과 생성 없음. 랭크 안내는 none, 복합·상성·상태 효과는 근거 구절별로 분리.
- 상성 AC/DC/HC는 각각 독립 low/other 행으로 보존. 퍼센트 효과와 X07581 xC1의 의미는 추측하지 않고 low/other.
- 레벨링의 레벨 설정과 AP/DP/HP 수치 변경을 별도 operation 행으로 분리. 훈련 상태의 동적 공방체 증가는 modify_stats로 보존하되 계산 규칙은 note에 미확정 기록.
- 미확정: X07581 xC1 의미; X07583–X07586 훈련상태 동적 산식; X07596–X07600 상성 퍼센트 및 AC/DC/HC 의미·적용 시점.
- Master 미통합. 100-ID 전체 의미 재검수와 배치 검사 후 high만 통합 예정.
- 다음 내부 구간 X07601–X07620.
