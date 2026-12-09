# X07681–X07700 1차 분류 감사 (2026-12-09)

- 원문: main:data/effects/effects_unique.csv, X07681–X07700 직접 확인. card_types 20/20 유닛.
- 작업본: data/effects/work_X07681_X07700_review.csv (63행 / 20 IDs).
- confidence: high 21, medium 32, low 10.
- 검사 결과: 헤더/12열 63/63; ID 20/20, 누락 0, 범위 밖 0; trigger/target/operation enum 오류 0; duration 오류 0; source_span 원문 불일치 0; 동일 ID source_span 중복 0; 고유 키(effect_id+effect_no) 중복 0.
- raw other/unknown 9/63 (14.29%). AC/DC/HC/C 미확정 부가효과는 별도 low로 보존.
- 의미 검수 1차: 공격·방어 효과와 상태·상성 부가효과를 분리. X07688 컨슘의 HP 흡수 수신 대상·산식은 미확정. X07700 생성 카드의 소울 복귀 세부는 low 보류.
- Master 미통합. 100-ID 전체 의미 재검수 및 필수 검사 완료 전 정식 DB에 반영하지 않음.
- 다음 내부 구간: X07701–X07720.
