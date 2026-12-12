# X08001–X08020 의미 재검수 및 8개 검사 (2026-12-09)

- 원문: main/data/effects/effects_unique.csv SHA 5238e80b75dd4338025f36644e95b8e8de4f4c12; 유닛 20/20.
- 작업본: work_X08001_X08020_review.csv, 104행.
- 의미 재검수 교정: X08003 기술방어의 선행 우선순위 목록과 고유특능/이름 판별 조건을 별도 효과가 아닌 note로 이동; X08004–X08007 소환 직후 해제되는 상태의 duration을 instant로 수정; X08007 엔젤폼 대상 복수 범위를 other로 보존; X08009–X08015 성장 유닛의 3턴 장착 및 턴 3 이후 핸드 소환 시 즉시 장착 규칙 추가; X08010 광분공격의 HP=1 설정과 감소 HP 추가 데미지를 분리; X08009–X08015 상성 대상은 고정 슬롯이 아닌 지정 카드명 대상으로 수정; X08016–X08020 마법 사용 후 아이템 생성 trigger를 activated로 수정; X08017 마법 효과 대상은 적 필드 맨 앞·맨 뒤 유닛으로 보정.
- 검사 1 헤더/12열: 통과.
- 검사 2 ID: 20/20, 누락 0, 범위 밖 0.
- 검사 3 trigger/target/operation enum 오류: 0.
- 검사 4 duration 오류/공란: 0.
- 검사 5 source_span 원문 불일치: 0.
- 검사 6 동일 ID source_span 중복: 0; Master 고유 키 충돌: 0; effect_no 연속성 오류: 0.
- 검사 7 other/unknown: 10/104 (9.62%). 소각장 삭제 operation, AC/DC/HC/C 등 미확정 표현은 추측하지 않고 보존.
- 검사 8 원문 외 효과 생성 여부: 0.
- 신뢰도 high 70 / medium 28 / low 6.
- Master 통합은 전체 100-ID 의미 재검수와 Master 충돌 대조 후 수행.


## 최종 분류 신뢰도 집계 (100-ID 통합 전 기준)
- 최종 작업본 104행: high 70 / medium 28 / low 6. other/unknown 10/104=9.62%.