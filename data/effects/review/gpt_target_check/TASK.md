# GPT 작업 지시서: 효과 대상(target) 대조 (2026-12-18)

이 문서는 챗GPT가 읽고 따르는 지시서다. 챗GPT는 이전 대화를 기억하지 못하므로 처음부터 끝까지 읽고 시작한다.
저장소 `arilang007-stack/myfa`의 **main 브랜치는 읽기 전용**이다. 수정하지 않는다. 결과는 **`chatgpt-workspace` 브랜치**의 `data/effects/review/gpt_target_check/results/` 에만 저장한다.

## 하는 일 한 줄
카드 효과 DB의 각 행에서 `target`(효과가 누구/무엇에 적용되는지)이 카드 원문과 맞는지 한 줄씩 대조해서, **틀린 행만** 표로 돌려준다. 판단이 애매하면 고치지 말고 메모에 적는다.

## 읽을 파일 (이 순서)
1. `data/effects/orders/LITE_RULES.md` : 허용되는 target 값 목록과 뜻(28번째 줄 부근 "target:" 과 "target 추가" 절).
2. `data/effects/USER_CONFIRMED_RULES.md` : 사용자가 확정한 규칙. 모르는 용어가 나오면 그 단어로 검색한다.
3. `data/effects/review/gpt_target_check/chunks/target_check_001.csv` 부터 번호 순서대로.

## 열 설명 (chunks 파일)
`효과ID, 사용카드수, 샘플카드, 카드원문, 능력설명, 행ID, source_span(이 행이 가리키는 원문 조각), 발동조건, target, operation, value` 까지가 입력이다. 맨 뒤 `판정, 올바른target, 메모` 3열을 채운다.

## 판정 방법
- 같은 효과ID의 행들은 같은 카드 원문에서 나왔다. `source_span` 이 가리키는 문장에서 "누구에게 적용되는가"를 읽고 `target` 이 맞는지 본다.
- 판정 값: `맞음` / `틀림` / `애매`. `맞음`인 행은 비워 두어도 된다(결과 파일에는 `틀림`과 `애매`만 남긴다).
- `틀림`이면 `올바른target`에 허용 목록의 값을 적고, 메모에 근거가 되는 원문 구절을 적는다. 허용 목록에 없는 값은 만들지 말고 `애매`로 남긴다.
- 자주 틀리는 유형(이전 점검에서 확인됨): "자신 제외"가 빠진 것, 상태에 걸린 **적** 유닛인데 `opponent` 로 된 것(→ `all_enemies`), 아군/적군이 뒤바뀐 것, "다음 유닛/맨 뒤 유닛" 위치.
- `상성 A -> B` 는 오른쪽 B가 받는다. 데미지·버프는 다음 턴에 원래대로 돌아오는 것이 기본이다(영구 표기 제외). 소수는 올림이 기본이다. 이런 확정 규칙은 USER_CONFIRMED_RULES.md 에 있다.

## 결과 저장
- 파일 이름: `results/target_check_001_result.csv` (입력 파일 번호와 같게). 입력 파일과 같은 열을 쓰되 `틀림`과 `애매` 행만 넣는다.
- 한 번에 다 못 하면 번호 순서대로 가능한 만큼만 하고, 어디까지 했는지 `results/PROGRESS.md` 에 적는다.
- 파일은 UTF-8(BOM 있음), 쉼표가 들어가는 칸은 큰따옴표로 감싼다.

## 하지 않는 것
- main 브랜치, `effects_master.csv` 를 직접 고치지 않는다. DB 반영과 검사는 Claude가 한다.
- 카드 이름·수치·레벨은 건드리지 않는다. target 만 본다.
- 사용자에게 질문하지 않는다(애매하면 `애매`로 남긴다).
