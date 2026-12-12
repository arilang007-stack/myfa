# X07681–X07700 1차 분류 감사 (2026-12-09)

- 원문: main:data/effects/effects_unique.csv, X07681–X07700 직접 확인. card_types 20/20 유닛.
- 작업본: data/effects/work_X07681_X07700_review.csv (63행 / 20 IDs).
- confidence: high 21, medium 32, low 10.
- 검사 결과: 헤더/12열 63/63; ID 20/20, 누락 0, 범위 밖 0; trigger/target/operation enum 오류 0; duration 오류 0; source_span 원문 불일치 0; 동일 ID source_span 중복 0; 고유 키(effect_id+effect_no) 중복 0.
- raw other/unknown 9/63 (14.29%). AC/DC/HC/C 미확정 부가효과는 별도 low로 보존.
- 의미 검수 1차: 공격·방어 효과와 상태·상성 부가효과를 분리. X07688 컨슘의 HP 흡수 수신 대상·산식은 미확정. X07700 생성 카드의 소울 복귀 세부는 low 보류.
- Master 미통합. 100-ID 전체 의미 재검수 및 필수 검사 완료 전 정식 DB에 반영하지 않음.
- 다음 내부 구간: X07701–X07720.


## 전체 의미 재검수 1차 완료 (2026-12-09)
- 원문 20/20을 효과문·능력_규칙설명·특수기술 기준으로 다시 대조했다. 핵심 공격/방어 효과, 상성 수치, 상태 발동 및 소울코스트 효과를 개별 동작으로 검토했다.
- 수정: X07681·X07697의 조건부 AP 증가는 추가 데미지가 아니라 자신 AP 변경으로 정정(pilot X00037 기준). X07683 방어 중 자신 AP 증가는 전투 중 자신 수치 변화이므로 duration을 this_attack으로 정정.
- 수정: X07697–X07700의 핸드 카드 변환/생성 대상 표현 중 허용 enum에 없는 ally_hand_card_one·ally_empty_slot을 other로 교정하고 원문 대상 설명을 note에 유지.
- 검증 재실행: CSV 12열 63/63; ID 20/20·누락 0·범위 밖 0; trigger/target/operation enum 오류 0; duration 오류 0; source_span 원문 포함 불일치 0; 전체 원문 복사 0; 동일 ID source_span 중복 0; effect_id+effect_no 중복 0. 모든 행의 effect_no 연속성도 확인.
- confidence: high 19, medium 34, low 10. raw other/unknown 9/63이며 AC/DC/HC/C 사용자 확정 보존 예외 8행을 제외하면 미확정 1행(X07688 컨슘)이다.
- 미확정: X07688 컨슘 HP 흡수의 수신 대상·흡수량 산식. 추정하지 않고 low/other로 유지.
- 의미 재검수 20/20 완료. 단, X07681–X07780 전체 100-ID 검수 및 Master 대조·통합은 아직 미완료.


## 대상 enum 정정 추가 기록 (2026-12-09)
- 재확인 결과 MASTER_INSTRUCTIONS.md 8장에 `ally_hand_card_one`, `ally_empty_slot`이 추가 허용 target으로 명시되어 있었다. 이전 감사의 '허용 enum 없음' 판단은 잘못이었다.
- X07697–X07699의 드래곤브레스 카드 변환 대상은 `ally_hand_card_one`으로 수정. X07700 매지컬스태프 생성 대상은 `ally_empty_slot`으로 수정. X07700 소환 후 소울 복귀 행은 카드가 소환된 뒤의 대상을 원문만으로 특정하기 어려워 other 유지.
- 재검사: 63행/20 IDs, trigger/target/operation/duration/source_span/중복 span/고유 키 오류 0. high 19 / medium 34 / low 10. raw other 9행 중 AC/DC/HC/C 확정 예외 8행, 미확정 1행.
