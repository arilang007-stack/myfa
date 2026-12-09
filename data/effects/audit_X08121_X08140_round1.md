# X08121–X08140 의미 재검수 및 필수 검사 (2026-12-10)

- 원문: main 브랜치 `data/effects/effects_unique.csv`, 20/20 IDs 재확인. 작업 브랜치: `chatgpt-workspace`.
- 사용자 승인: `reset_kill_count`와 `change_attribute`를 허용 operation에 추가.
- 수정: X08128-3/-4를 `change_attribute`, X08129–X08135의 킬 수 초기화 7행을 `reset_kill_count`로 변경. C 부가 수치 7행과 AC+1 1행은 의미 미확정이므로 `other`/low 유지.
- 지속기간 교정: 원문 '무한턴'인 X08128 체인징컬러 상태 및 X08129–X08135 소환 유닛의 드래곤컨슘 상태를 `persistent`로 통일. 원문 '영구'인 속성 변경과 능력치 증가는 `permanent` 유지.

## 8개 필수 검사
1. 헤더/12열: 통과 (100/100).
2. ID 범위: 통과 (20/20, 누락 0, 범위 밖 0).
3. trigger/target/operation enum: 통과 (허용값 오류 0; 신규 operation 2종 문서 반영).
4. duration: 통과 (허용 형식 오류 0, none 외 공란 0).
5. source_span: 원문 대조 불일치 0.
6. span/순번: 원문 전체 span 0, 동일 ID 중복 span 0, effect_no 연속성 오류 0, 고유 키 중복 0.
7. other/unknown: 0/100 = 0.00% (10% 이하 통과).
8. 원문 외 효과 생성: 0. 20개 원문을 다시 대조해 분류 근거 확인.

- 신뢰도: high 32, medium 52, low 15.
- 남은 other/low 8행: X08129–X08135의 C 부가 수치 7행, X08140의 AC+1 1행. 약어의 실제 계산 의미는 미확정으로 보존.
- 정식 결과: `data/effects/result_X08121_X08140.csv`; 작업본 `data/effects/work_X08121_X08140_review.csv`.
- Master 통합은 승인된 전체 100-ID 범위(X08081–X08180)의 의미 재검수 종료 후 high 행만 대조·통합한다. 현재 이 20-ID 청크는 결과/감사/진행 기록 저장 후 재조회 검증 대상.
- `main`은 수정하지 않았다.
