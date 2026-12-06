# 효과 분류 진행 상황

- 마지막 처리 범위: X00101–X00110
- 처리 효과 수: 10 / 10
- 결과 파일: data/effects/result_X00101_X00110.csv
- 브랜치: chatgpt-workspace
- 상태: 사용자 검토 반영 완료. CSV Python 검증: 12열 일치, X00101–X00110 ID 누락 없음, 허용 enum 오류 없음, unknown 0/22행(0%). source_span 원문 대조는 완료 전 재검증 필요.
- unknown 사용: 0개
- 주의: X00106의 방체 단계별 데미지 산식 및 지형 비교 조건, X00101 세력 상태 발동 순서는 원문만으로 확정할 수 없어 결과 파일 질문 목록에 기록했습니다.
- 이전 파일 data/effects/result_X00101_X00300.csv는 사용자 지적에 따라 폐기 대상으로 간주하며, 이번 결과의 기준으로 사용하지 않습니다.
- 다음 범위: 사용자 승인 후 진행


- 추가 작업 범위: X00110–X00200 (91개)
- 결과 파일: data/effects/result_X00110_X00200.csv (313행)
- 원본: main 브랜치의 data/effects/effects_unique.csv에서 지정 범위 직접 조회
- 결과 브랜치: chatgpt-workspace
- 상태: 1차 분류 초안 업로드 완료. 문장 구간 분리 및 규칙 기반 1차 라벨링으로 생성했으며, 의미 단위별 수동 검토와 Python 5항목 검증은 미완료
- 주의: 이 파일은 최종 검증본이 아닙니다. source_span 원문 대조, 복합 효과 분리, trigger/target/operation/duration의 의미 정확도를 추가 검토해야 합니다.
- X00201은 범위에 포함하지 않았습니다.
