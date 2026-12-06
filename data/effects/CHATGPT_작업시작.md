# ChatGPT 작업 시작 안내 (새 채팅을 열 때마다 이 파일부터 읽을 것)

## 읽을 순서
1. 이 파일
2. `data/effects/effect_classification_guide.md` (지시서: 열 정의, 허용 값, 분류 규칙)
3. `data/effects/pilot_X00001-X00100.csv` (정답 예시. 같은 방식으로 쓸 것)
4. `data/effects/chatgpt-workspace`의 `PROGRESS.md` (어디까지 했는지, 사용자 승인 상태)

## 꼭 지킬 것
- **main에는 절대 커밋·푸시하지 않는다.** 결과는 `chatgpt-workspace` 브랜치에만 올린다.
- **스크립트나 키워드 규칙으로 자동 분류하지 않는다.** 효과 하나하나를 원문을 읽고 의미를 이해해서 직접 분류한다. (키워드 매칭으로 만든 결과는 오분류가 많아 폐기된 적 있음)
- 효과가 둘 이상이면 effect_no로 줄을 나눈다. 원문에 없는 수치·대상을 지어내지 않는다.
- 허용 값에 맞는 게 있으면 other·unknown 대신 그 값을 쓴다. other와 low confidence는 정말 애매할 때만. 한 파일에서 other+unknown이 전체 줄의 10%를 넘으면 다시 한다.
- 공격·방어하면서 자신에게 건 수치 변화는 전투 뒤 원래대로이므로 duration=this_attack. 상대에게 건 효과는 persistent, '영구'는 permanent.
- CSV는 Python csv 모듈로 읽고 쓴다(쉼표·줄바꿈이 있는 칸은 따옴표). 질문 목록은 파일 끝에 `#`로 시작하는 줄로 붙인다.
- 올리기 전 Python으로 확인: ① 모든 줄 12열 ② 범위의 effect_id 빠짐없음 ③ 허용 값만 사용 ④ source_span이 원문(효과문 / 능력_규칙설명 / 특수기술을 ' / '로 이은 것)에 그대로 있음 ⑤ other+unknown 10% 이하. 결과를 `PROGRESS.md`에 적는다.
- 한 번에 **30개 안팎**으로 나눠 작업·업로드한다(파일 이름 `result_X00111_X00140.csv` 식). 사용자가 확인하기 전에는 다음 범위로 넘어가지 않는다. 완료하지 않은 범위를 완료했다고 적지 않는다.
