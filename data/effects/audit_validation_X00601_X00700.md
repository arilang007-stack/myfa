# X00601–X00700 기존 CSV 재검증 결과

검증일: 2026-12-06
대상: `data/effects/result_X00601_X00700.csv`
원문: `main/data/effects/effects_unique.csv`
기준: `main/data/effects/MASTER_INSTRUCTIONS.md` 9장

## 실제 검사 결과

| 검사 | 결과 | 판정 |
|---|---:|---|
| 데이터 행 수 | 100 | 확인 |
| effect_id 수 | 100 | 확인 |
| 12열 및 헤더 | 100행 모두 12열, 헤더 일치 | 통과 |
| 범위 누락/범위 외 ID | 0 / 0 | 통과 |
| trigger/target/operation enum | 위반 0 | 통과 |
| duration 공란/형식 오류 | 1행: X00602 | 실패 |
| source_span 원문 포함 여부 | 불일치 0 | 통과 |
| source_span이 효과문 전체와 동일 | 100/100 (100%) | 실패 |
| other+unknown | 0/100 (0%) | 통과 |
| 복합효과 분리 및 의미 정확성 | 기존 수동 감사에서 다수 오류 확인 | 실패 |

주: source_span 포함 여부는 원문 효과문·능력_규칙설명·특수기술 필드에서 줄바꿈 구분자 ` / `를 제거해 대조했다. 원문과 일치한다는 사실만으로 span 길이가 적절한 것은 아니다.

## 결론

기존 CSV는 형식 일부만 통과하며 실행 DB로 사용할 수 없다.
특히 100개 ID 모두 source_span이 효과문 전체를 복사했고, X00602 duration이 비어 있다. 또한 기존 CSV는 각 ID당 1행만 두어 복합 동작을 합친 사례가 감사에서 다수 확인되었다.

## 수정 시 반드시 반영할 사항

1. 5개 상세 감사 메모의 X00601–X00700 수정 근거를 재사용한다. 수동 감사를 반복하지 않는다.
2. 한 행에 한 동작 원칙에 따라 복합 효과를 분리한다.
3. 각 행 source_span은 그 동작을 직접 뒷받침하는 최소 원문 구절로 제한한다. 전체 효과문 복사를 금지한다.
4. target은 `slot_unit`, `slot_card`, `ally_backfield_terrain`, `enemy_backfield_terrain`, `ally_hand_card_one`, `enemy_hand_card_one` 등 마스터 8장 추가값을 우선 사용한다.
5. 기호 부여는 `set_symbol`; 소울 종류 전환은 `convert_soul`; 소울 제거는 `remove_soul` 등 실제 의미에 맞는 operation을 사용한다.
6. enum에 없는 개념을 유사 operation으로 억지 분류하지 않는다. `other`/ `unknown` 비율은 전체 행의 10% 이하로 유지한다.
7. duration은 원문에서 알 수 있는 값만 기록한다. 동적 유지턴 수는 숫자로 임의 고정하지 않는다.
8. 마스터 9장 8개 검사를 수정 CSV 전체에 다시 실행한 후에만 정식 결과 파일로 교체한다.

## 상태
- 기존 CSV 검증 완료.
- 수정 CSV는 아직 작성하지 않았다.
- 기존 결과 CSV는 참고용이며 승인/엔진 입력 금지.
