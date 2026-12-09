# X08121–X08140 1차 분류 및 검사 (2026-12-09)

- 원문: main 브랜치 data/effects/effects_unique.csv, 20/20 IDs 확인.
- 작업본: work_X08121_X08140_review.csv, 100행. 정식 결과 파일 및 Master 통합은 보류.
- 주요 분류: X08121–X08127 블리츠 상태의 소환 효과와 공격기술 분리; X08128 체인징어택/체인징컬러; X08129–X08135 드래곤피어·드래곤컨슘 성장/킬 수 초기화 및 소환 유닛 기본 능력치와 C 부가 표기 분리; X08136–X08140 개별 기술·방어·상성·랜덤 아이템·눈덩이 효과.
- 8개 검사:
  1. 헤더 및 12열: 통과 (100/100행).
  2. ID 범위: 통과 (20/20, 누락 0, 범위 밖 0).
  3. trigger/target/operation enum: 통과 (오류 0).
  4. duration: 통과 (형식 오류 0, none 외 공란 0).
  5. source_span 원문 대조: 통과 (불일치 0).
  6. source_span 전체 복사 및 중복: 통과 (효과문 전체 span 0, 동일 ID 중복 span 0). effect_no 연속성 오류 0.
  7. other/unknown 비율: 실패 (17/100=17.00%, 10% 초과).
  8. 원문 외 효과 생성 여부: 20개 원문과 100행 의미 재검토, 근거 없는 효과 추가 없음.
- 신뢰도: high 25, medium 50, low 25.
- other 17행의 원인: X08128 속성 변경 2행, X08129–X08135 킬 수 초기화 7행 및 C 부가 수치 7행, X08140 AC+1 1행. C/AC 부가 수치는 사용자 확정 규칙에 따라 operation=other, confidence=low 유지.
- 허용 operation 추가 후보:
  1. reset_kill_count: 드래곤컨슘 소울코스트 후 킬 수를 0으로 초기화 (X08129–X08135).
  2. change_attribute: 카드의 속성을 백필드 지형이 가장 많이 생성하는 유소울 속성으로 변경 (X08128).
- 위 두 operation은 현재 MASTER_INSTRUCTIONS.md의 허용값에 없어 임의 추가하지 않았다. 사용자 확인 전까지 이 범위는 초안으로 보존하고 정식 결과/ Master 통합은 하지 않는다.
- main은 읽기 전용.
