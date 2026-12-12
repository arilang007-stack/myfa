# X06446–X06465 원자 효과 검토 및 필수 검사

- 원문: main/data/effects/effects_unique.csv, 마법 20/20
- 작업본: data/effects/work_X06446_X06465_review.csv
- 분류: 54행 / 20 IDs
- confidence: high 39 / medium 14 / low 1
- 검사 1 헤더/12열: 통과 (54/54)
- 검사 2 ID: 누락 0/20, 범위 밖 0
- 검사 3 trigger/target/operation enum: 통과, 오류 0
- 검사 4 duration: 통과, 오류 0; none 외 공란 0
- 검사 5 source_span 원문 부분문자열: 통과, 오류 0
- 검사 6 긴 원문 전체 복사/동일 ID span/고유 키 중복: 오류 0; effect_no 순번 오류 0
- 검사 7 other/unknown 포함 행: 5/54 (9.26%)
- 검사 8 원문 의미: 효과문·능력 규칙설명을 개별 대조하고 동작별 분리. 미확정 산식·대상은 medium/low로 보류.
- 주요 보류: X06446 적 필드 카드 전체 대상 enum; X06447 핸드 전체 마법 대상 enum; X06449 기호 AP/DP 설정 제한; X06453 레벨 차이 산식 부호; X06454 장착 아이템 이동 의미; X06456 상태 기간 +1 처리; X06461 연속 피해/분할 피해; X06465 효과문 덱 임계값과 규칙설명 간 차이.
- Master 반영: high 39행만 추가, medium/low 15행 보류.
