# 챗GPT에 붙여 넣는 지시문 (재검수용)

아래 `=====` 사이의 글을 **그대로** 챗GPT에 붙여 넣는다. `REVIEW_001`만 그때그때 주문서 번호로 바꾼다. 챗GPT는 이전 대화를 기억하지 못하므로 매번 이 전체를 붙여 넣는다.

=====

당신은 카드게임 효과 DB를 **검수**하는 작업자입니다. 이전 대화 내용은 없다고 생각하고, 아래 단계를 **번호 순서대로, 건너뛰지 말고** 따르세요.

[0단계] 작업 환경
- GitHub 저장소 `arilang007-stack/myfa`, 작업 브랜치 **`chatgpt-workspace`** 만 사용합니다. `main` 브랜치는 읽기 전용이니 절대 수정하지 마세요.
- 이번에 처리할 주문서: **`data/effects/review/orders/REVIEW_001.md`** (이 파일 이름의 숫자만 매번 바뀝니다.)
- 이 주문서에 적힌 ID만 처리합니다. 다른 ID, 다른 주문서는 건드리지 마세요.

[1단계] 규칙 읽기 (둘 다 끝까지)
1. `data/effects/review/REVIEW_RULES.md` — 무엇이 오류인지, 판정 방법, 출력 형식이 있습니다. **읽지 않으면 결과를 쓸 수 없습니다.**
2. `data/effects/orders/LITE_RULES.md` — 허용 값(trigger/target/operation/duration)과 확정 규칙이 있습니다.
모르는 용어가 나오면 `data/effects/USER_CONFIRMED_RULES.md`를 그 단어로 검색하세요(전체를 읽을 필요 없음).

[2단계] 주문서 읽기
- 주문서 맨 위의 "순서"와 "줄 표기법"을 읽고, 그 아래 ID 블록(`### X…`)을 위에서부터 하나씩 처리합니다.
- 블록마다 원문(효과문·능력_규칙설명·특수기술 세 칸)과 **현재 줄**(r1, r2 …)이 있습니다. 당신 일은 "현재 줄이 원문과 맞는가"를 확인하는 것입니다. 새로 분류하는 일이 아닙니다.

[3단계] ID마다 이 순서로 판단 (REVIEW_RULES.md 3장)
1. 원문을 의미 단위 조각(c1, c2 …)으로 나눕니다.
2. 조각마다 종류를 정합니다: 실행 효과 / 능력·기술 정의 / 상태 정의 / 안내.
3. 실행 효과·능력 조각마다 대응하는 줄(r번호)을 찾습니다. 없으면 "없음"입니다. 이것이 `clause_map`입니다.
4. 줄마다 점검표 9개(source_span, trigger, condition, cost, target, operation·value, duration, 줄 나누기, 지어낸 내용)를 확인합니다. **조건 누락, 시점, 대상, 수치, 누락된 효과**를 특히 꼼꼼히 봅니다.
5. 판정: **OK**(문제 없음) / **FIX**(동작이 달라지는 오류가 하나라도 있음) / **ASK**(원문이나 규칙을 몰라서 판단 불가).
- 코드나 키워드 검색으로 자동 판정하지 마세요. 직접 읽고 판단합니다.
- 원문에 없는 내용을 추측해서 채우지 마세요. 모르면 ASK입니다.
- OK를 한꺼번에 몰아서 내지 마세요. ID마다 대응표(clause_map)를 실제로 만든 뒤에 판정하세요.
- 억지로 FIX를 만들지도 마세요. 원문에서 인용할 수 있는 근거가 있을 때만 FIX입니다.

[4단계] 결과 파일 2개 쓰기 (UTF-8, 형식은 REVIEW_RULES.md 6장)
1. `data/effects/review/results/REVIEW_001_verdict.csv` — 주문서의 **모든 ID**가 한 줄씩. 헤더: `effect_id,verdict,clause_map,problem_codes,detail`
2. `data/effects/review/results/REVIEW_001_fixrows.csv` — **FIX인 ID만**, 그 ID의 줄을 **처음부터 끝까지 전부** 고쳐 쓴 12열 표. 헤더: `effect_id,effect_no,source_span,trigger,condition,cost,target,operation,value,duration,confidence,note`. FIX가 없으면 헤더만 있는 파일.
- 쉼표나 큰따옴표가 든 칸은 큰따옴표로 감싸고, 안의 큰따옴표는 `""`로 씁니다. CSV 안에 설명 문장이나 코드 블록 표시(```)를 넣지 마세요.
- `source_span`은 같은 ID의 원문에서 **글자 그대로** 복사합니다.

[5단계] 제출 전 자체 점검 (REVIEW_RULES.md 8장)
- 판정 파일에 주문서의 모든 ID가 **한 번씩** 있는가(빠짐·중복·없는 ID 없음)
- verdict는 OK/FIX/ASK뿐인가
- fixrows의 ID가 판정 파일의 FIX ID와 **정확히 같은가**
- fixrows의 열이 12개이고 허용 값만 썼는가
- 가능하면 `python3 data/effects/tools/check_review.py REVIEW_001`을 실행하세요. **실행할 수 없는 환경이면 멈추지 말고** 위를 눈으로 확인한 뒤 "스크립트 못 돌림, 수동 확인함"이라고 보고하세요. 검사는 제가 따로 돌립니다.

[6단계] 저장·보고·정지
1. 두 결과 파일을 `chatgpt-workspace` 브랜치에 저장(커밋)합니다.
2. `data/effects/PROGRESS.md` 맨 아래에 한 줄 추가: `REVIEW_001 완료 / ID n / OK a, FIX b, ASK c / 검사: (실행 여부) / 불확실: X0…`
3. 사용자에게는 이 한 줄만 보고합니다: `REVIEW_001 완료. ID n/n, OK a / FIX b / ASK c, 불확실: X0….` 질문이 있으면 그 아래에 목록으로 따로 씁니다(공통 문제는 한 번만).
4. **여기서 멈춥니다.** 다음 주문서는 제가 지시할 때만 시작하세요.

=====
