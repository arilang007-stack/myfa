# Master 보류 ID 재심사 — X04000~X04059 일부

일자: 2026-12-08  
브랜치: chatgpt-workspace  
원본: main/data/effects/effects_unique.csv (읽기 전용)

## Master 복귀

| effect_id | 카드명 | 교정 source_span |
|---|---|---|
| X04013 | 일말의동정심 | 3이하인 유닛은 행동불능. |
| X04018 | 샌드디펜딩 | DP, HP증가. |
| X04019 | 클라우드링크 | 무소울을 제거한다. |
| X04049 | 구원의빛 | 만큼 AP가 증가한 순수한영혼으로 교체. |

기존 분류값·confidence·note를 보존했다. 카드명·효과명·원문 텍스트는 변경하지 않았다.

## 보류 유지

- X04050 시스카이: 원문은 적군 핸드 마법 전체를 대상으로 하지만 기존 target은 enemy_hand_card_one으로 기록되어 대상 범위가 불일치한다. 허용 target enum과 전체 적용 방식 확인 전까지 master에 넣지 않는다.
