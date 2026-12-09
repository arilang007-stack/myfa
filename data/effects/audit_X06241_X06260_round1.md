# X06241–X06260 원자 효과 검토 및 1차 검증

- 원문: `main:data/effects/effects_unique.csv` (원본 SHA `5238e80b75dd4338025f36644e95b8e8de4f4c12`)
- 작업 브랜치: `chatgpt-workspace` (main 읽기 전용)
- 카드 종류: 마법 20/20
- 작업 파일: `work_X06241_X06260_review.csv`
- 분류 행: 59행 / 20 IDs
- 검사 결과: headerExact=PASS; columnCount=PASS; idCoverage=PASS; outOfRange=PASS; enumTrigger=PASS; enumTarget=PASS; enumOperation=PASS; confidence=PASS; duration=PASS; sourceSpanNonempty=PASS; keyDuplicate=PASS
- 신뢰도: high 40 / medium 18 / low 1
- 원문 의미 검수: 20개 효과문의 효과 순서 및 특이사항을 대조함. 단, 아래의 medium/low 해석은 확정 의미가 아니며 Master 통합 금지.

## 보류/재검토 사항
- X06241 적 핸드의 지형 제외 카드 종류와 적 필드 이동 대상 선택 규칙 미상.
- X06242 원문 대상 범위 표기 '1부터 2)까지' 불명확.
- X06243 소각장 최고 레벨 촉나라 유닛 동률 선택 미상.
- X06245 최고 공방체 동률 대상 선택 미상.
- X06246 방체 단계별 데미지의 구체 산식 미상.
- X06247 여포·초선 조건을 모두 보유로 해석했으나 원문 문장부호가 모호함.
- X06248 핸드 슬롯 1의 세 카드 중 발동에 필요한 카드 선택 조건 모호.
- X06249 파괴 카드 수가 음수일 때 처리 규칙 미상.
- X06252 소각장 유닛 탐색 범위 미상.
- X06254 나눗셈 해석은 특이사항에 따라 물속성 카드 0/1장일 때 무효로 적용; 상태 능력치 변경은 1턴 기본값.
- X06256 적 필드 맨앞/맨뒤가 동일 유닛일 때 중복 피해 여부 미상.
- X06257 대상 적 유닛의 선택 순서 미상.
- X06259 라데프트/라테프트 카드명 불일치 및 핸드 교체 대상 선택 규칙 미상.
- X06260 네 유닛의 반복 소환 순서는 원문 열거 순서로 임시 해석.

## 통합 판단
- high-only ID: X06244, X06250, X06251, X06255, X06258
- Master 반영: 0행. medium/low가 남아 있는 ID는 통합하지 않음.
