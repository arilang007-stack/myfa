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


- X00110–X00200 자동 키워드 분류 파일은 사용자 지적에 따라 폐기(삭제)함. 해당 결과는 기준 자료로 사용하지 않음.
- X00111–X00140 재작업: main의 effects_unique.csv 원문을 기준으로 수동 의미 분류 진행 예정. 아직 결과 CSV 업로드 및 5항목 검증 완료 상태가 아님.

- 추가 작업 범위: X00111–X00130 (20개)
- 결과 파일: data/effects/result_X00111_X00130.csv (51행 + 질문 목록)
- 원본: main 브랜치의 data/effects/effects_unique.csv에서 X00111–X00130 원문을 직접 읽고 의미 단위로 수동 분류
- 결과 브랜치: chatgpt-workspace
- 상태: 분류 결과 업로드 완료. Python 검증은 사용자 요청에 따라 생략.
- 다음 범위: 사용자 검토 후 진행


- 사용자 검토 승인 및 수정 반영: X00111–X00130
- 수정 파일: data/effects/result_X00111_X00130.csv
- 반영 내용: X00111/X00112의 변수형 duration 제거 및 value로 유지턴 산식 이동, X00126/X00128 섀도우오라 비용을 소울 2로 변경, X00127/X00129 핸드 카드 소각 순서를 슬롯 1번부터로 명시, X00130 레벨 차이를 절댓값으로 처리하고 note에 부호 확인 필요 기록
- 결과 브랜치: chatgpt-workspace

- 추가 작업 범위: X00131–X00200 (70개)
- 결과 파일: data/effects/result_X00131_X00200.csv (211개 효과 행 + 확인 질문)
- 원본: main 브랜치의 data/effects/effects_unique.csv에서 X00131–X00200 원문을 직접 확인하고 수동 의미 분류
- 결과 브랜치: chatgpt-workspace
- 상태: 분류 및 업로드 완료. Python 검증은 사용자 요청에 따라 생략.
- 소울 표기: ○ 1개=소울 1, ● 1개=속성 소울 1로 기재하고 ● 의미 확인 필요 note를 추가.
- 다음 범위: 사용자 검토 후 진행


- 사용자 지시 반영 수정: X00131–X00200
- 수정 파일: data/effects/result_X00131_X00200.csv
- 수정 사항: 지정된 source_span 8개 대조·수정, X00135 근거 없는 반격불가 행 삭제 및 돌진공격 단일 효과로 재작성, X00143 리버스어택을 기호 교체와 ▼ 수치 -2로 분리, X00158 상태 해제 효과 trigger를 원문 기준 on_status_end로 확인, X00143/X00145/X00199의 ● 비용 표기를 원문 기호로 되돌리고 확인 note 추가
- 재검토: 범위 내 effect_id 누락 없음, source_span 원문 포함 여부 확인, 주석 질문 행 제거해 CSV 12열 유지
- Python 검증: 미실행. 실행 가능한 JavaScript 점검으로 열 수·ID 범위·source_span 포함 여부 확인
- 결과 브랜치: chatgpt-workspace

- 작업 범위: X00201–X00300 (100개)
- 결과 파일: data/effects/result_X00201_X00300.csv
- 분류 행 수: 177
- other/unknown: 0 (0.0%)
- medium: 104
- 검증: Python 미실행. JavaScript로 12열, 100개 ID 누락 없음, source_span 원문 포함 여부 확인
- 복합 효과는 confidence=medium 및 note=복합으로 표시. ● 비용은 원문 기호 유지 및 note에 ● 확인 필요.
- 결과 브랜치: chatgpt-workspace
- 다음 범위: 사용자 검토 대기 (X00301 이후 진행 금지)


- 작업 범위: X00301–X00400 (100개)
- 결과 파일: data/effects/result_X00301_X00400.csv
- 분류 행 수: 146
- other/unknown: 3 (2.05%)
- medium: 67
- 검증: Python 미실행. JavaScript로 CSV 12열, 100개 effect_id 누락 없음, source_span 원문 포함 여부 및 허용 trigger/target/operation 확인
- 복합 효과는 confidence=medium 및 note=복합 또는 구체적 불확실 사유 기록. X00388은 원문 잘림으로 unknown 처리
- 결과 브랜치: chatgpt-workspace
- 다음 범위: 사용자 검토 대기 (X00401 이후 진행 금지)


- 작업 범위: X00401–X00500 (100개)
- 결과 파일: data/effects/result_X00401_X00500.csv
- 분류 행 수: 214
- other/unknown: 3 (1.40%)
- medium: 97
- 자체 점검: Python 미실행. JavaScript로 CSV 12열, 100개 effect_id 누락 없음, 허용 trigger/target/operation, source_span 원문 포함 여부 확인. 오류 0건.
- 복합 효과는 confidence=medium 및 note에 복합/불확실 사유 기록. 질문 목록은 결과 CSV 끝에 첨부.
- 상태: 제출, 사용자 검토 대기
- 날짜: 2026-12-06
- 결과 브랜치: chatgpt-workspace (main 수정 없음)
- 다음 범위: 사용자 검토 승인 후 진행

- 사용자 규칙 확인 및 결과 반영: X00401–X00500 중 X00489, X00495–X00497, X00500
- X00489 화염의핵: 이미 아군 백필드에 배치된 지형을 앞에서부터 탐색해 이름수가 일치하는 첫 지형 1개에 생성 무소울 +1 영구 적용
- X00495 검은물: 슬롯 유닛 행동불능을 먼저 처리한 뒤 적군 필드 유닛 1·2에 각각 피해. 대상이 없으면 존재하는 대상에만 적용
- X00496 리로드애쉬: 이름수는 카드 이름의 실제 글자 수. 조건을 만족하는 적군 필드 유닛이 여럿이어도 1개체에만 AP·HP -3
- X00497 침몰지대: 이름수 또는 레벨 조건을 만족하는 첫 번째 적군 필드 마법을 탐색해 적 핸드 빈 공간으로 이동. 빈 공간이 없으면 실패
- X00500 카핀케이지: 적군 필드 유닛별 레벨 차이를 비교하며 동레벨 감소량은 0. 존재하는 최대 3개 대상의 감소량을 모두 산출한 뒤 동시 적용
- 결과 CSV 수정 커밋: 92cd6877b7f69505ac7d36dff3879c9f29c1e99d (chatgpt-workspace)
- 수정 검증: 데이터 214행 모두 12열 확인. Python 검증 미실행.


## 공통 게임 규칙 문서화 (2026-12-06)
- 사용자 제공 판마 FAQ 및 인첸트 유지비 규칙을 카드별 효과 CSV와 분리해 공통 규칙 문서로 작성.
- 추가 파일:
  - data/rules/RULES_INDEX.md
  - data/rules/soul_system.md
  - data/rules/enchantment_system.md
- 소울 규칙: 속성별 유소울과 총 사용 가능 소울을 분리 관리. 유소울 지불은 해당 속성 및 총 소울 차감, 무소울 지불은 총 소울만 차감. 지형 생성 유소울과 연동된 무소울은 독립 자원이 아님.
- 인첸트 규칙: 자신이 장착한 공개된 맨 위 인첸트만 판정. 장착 턴 유지비 없음. 공격/방어턴과 장착 위치에 따른 발동 시점이 일치할 때 소울코스트에서 무소울 유지비를 지불하고 효과 발동.
- 미확정 사항(유지비 부족 시 처리 등)은 추측하지 않고 문서에 미확정으로 표시.
- 브랜치: chatgpt-workspace. main 수정 없음.
- 자체 검증: 생성된 3개 파일을 GitHub에서 재조회하여 내용 확인 예정.
