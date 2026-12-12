# 정식 효과 DB 통합 감사 기록 (2026-12-08)

## 통합 기준
- 저장소: arilang007-stack/myfa
- 변경 브랜치: chatgpt-workspace만 사용. main은 원문 조회만 수행.
- 기준 원본: main/data/effects/effects_unique.csv
- 기준 규칙: MASTER_INSTRUCTIONS.md, USER_CONFIRMED_RULES.md, DB_INTEGRATION_PLAN.md
- 정식 DB: data/effects/effects_master.csv
- 기존 result/work 파일과 검수 문서는 삭제하거나 덮어쓰지 않았다.

## 통합에 포함한 결과 파일 범위
- X01309–X03059: result CSV 18개
- X03360–X04059: result CSV 19개
- 별도 참조: pilot_X00001-X00100.csv는 예시/기준 파일로 보존하고 master에 중복 수록하지 않았다.
- X00488–X01308 인챈트 임시 제외 구간은 포함하지 않았다.
- X00101–X00487은 과거 감사에서 duration/source_span/복합효과 오류가 확인되어 보류.
- X03060–X03359는 result CSV가 아닌 작업본만 존재하여 보류.

## 통합 수치
- 원본 결과 행: 6,896
- 원본 결과 고유 effect_id: 2,451
- 정식 master 행: 6783
- 정식 master 고유 effect_id: 2344
- master 키: effect_id + effect_no
- 중복 키: 0, 상충 키: 0
- source 원문에 없는 ID: 0
- 인챈트 포함: 0
- other/unknown: 184/6783 (2.71%)

## 보류 처리
- 원본 source_span이 원문 필드 전체와 동일한 행을 조사했다.
- 짧은 AP/DP/HP 수치줄 157행과 짧은 단일행 메타데이터는 허용 예외로 유지했다.
- 여러 줄로 된 원문 전체를 source_span으로 복사한 107개 effect_id(113개 행)는 해당 ID 전체를 master에서 제외했다. 원문 및 결과 CSV는 변경하지 않았고, 원문 근거 구절을 다시 분리한 뒤 재검수해야 한다.
- 보류 ID: X02882, X02887, X02894, X02898, X02899, X02901, X02903, X02905, X02906, X02907, X02909, X02912, X02917, X02918, X02923, X02926, X02930, X02935, X02937, X02941, X02942, X02946, X02952, X02955, X02958, X02960, X02964, X02969, X02974, X02975, X02976, X02986, X02987, X02996, X02997, X02998, X03001, X03002, X03006, X03007, X03010, X03014, X03015, X03027, X03028, X03033, X03041, X03042, X03054, X03055, X03057, X03495, X03496, X03498, X03499, X03501, X03506, X03507, X03511, X03513, X03515, X03517, X03523, X03524, X03525, X03527, X03529, X03532, X03533, X03535, X03541, X03547, X03555, X03556, X03559, X03621, X03626, X03682, X03906, X03937, X03978, X03993
- X02670 effect_no 4, X02671 effect_no 2의 상태 부여 duration 공란은 USER_CONFIRMED_RULES.md의 “지속시간 미기재 상태는 해당 턴” 규칙에 따라 master에서만 n_turns:1로 보정했다. 기존 result CSV는 보존했다.
- master에 포함하지 않은 pilot 및 과거 범위는 위 범위 사유에 따라 별도 보존했다.

## master 최종 검사
1. 12열/헤더: 통과 (6783/6783)
2. 포함 ID의 원본 존재: 통과 (2344/2344)
3. trigger/target/operation enum: 통과 (오류 0)
4. duration: 통과 (공란/형식 오류 0)
5. source_span 원문 대조: 통과 (불일치 0)
6. 긴 전체 원문 복사/동일 ID 중복 span: 통과 (긴 전체 복사 0, 중복 0). 짧은 stat triple 및 짧은 단일행 예외만 유지.
7. other/unknown: 통과 (184/6783, 2.71%)
8. 원문 의미: 개별 배치의 기존 검수 기록을 승계. 보류 107개 ID는 승격하지 않음.
- effect_no 순번 오류: 0
- GitHub 저장 후 재조회 검증 필요.


## 1차 보류 항목 재심사 (2026-12-08)
- 원문 `effects_unique.csv`의 카드 종류·효과문을 다시 대조한 뒤, X03569·X03596·X03654·X03667·X03671의 기존 분류 행에서 source_span만 원문 일부 구절로 교정해 master에 복귀시켰다.
- 교정 source_span: X03569 `아군1의 DP로 한다.`, X03596 `LV 이 ▼HP가 된다.`, X03654 `전체 HP 증가`, X03667 `기호가 마이너스가 된다.`, X03671 `유닛 1을 파괴시킨다.`
- 카드명·효과명·원문 및 기존 분류값은 변경하지 않았다. X03596의 confidence=low와 note도 보존했다.
- 이 5개 행은 12열, 고유 키, 원문 구절 포함, 원문 전체 span 아님을 재검사했다. 의미가 불명확한 X03621·X03626·X03682 등은 계속 보류한다.
- master 재조회 검증 후 반영 완료로 처리한다.

- 사후 확인: GitHub에서 master 재조회 완료. 6,788행, 2,349개 effect_id, effect_id+effect_no 중복 0. 복귀한 5개 행의 12열 및 원문 부분 구절 source_span을 확인했다. main 변경 없음.


## 승인 범위 보류 항목 2차 재심사 (2026-12-08)
- X03721 대지의기운, X03740 포스카피, X03749 플레임아레나, X03764 천사의가호의 source_span을 원문 일부 구절로 교정하여 master에 복귀시켰다.
- 기존 분류값과 note는 유지했다. 특히 X03749는 대상 집계/피해 범위가 불명확하여 confidence=low 및 기존 note를 그대로 보존했다.
- 카드명·효과명·원문 텍스트는 변경하지 않았다. GitHub master 재조회 후 행 수·고유 키를 검증한다.

- 3차 재심사: X03807 킬링콜렉션은 `HP에 +부여`를 source_span으로 분리해 master에 복귀시켰다. 증가량 미기재는 기존 low confidence/note로 보존했다. 카드명·효과명·원문 및 분류값은 변경하지 않았다.


## 승인 범위 보류 항목 4차 재심사 (2026-12-08)
- X03903, X03909, X03912, X03940, X03943, X03954, X03973, X03988, X03989의 source_span을 원문 일부 구절로 교정해 master에 복귀시켰다. 기존 분류값·confidence·note는 보존했다.
- X03900은 '적 필드 유닛 전체 코인 2개 이하'가 유닛별 조건인지 필드 전체 합계인지 불명확해 보류. X03906/X03937은 AP·DP의 `*` 기호 처리, X03978은 레벨→무소울 변환, X03993은 양 진영 비교 후 상태 부여 대상이 불명확해 보류 유지.
- 카드명·효과명·원문 텍스트는 변경하지 않았다. master 재조회 후 행 수와 고유 키 검증을 수행한다.


## 승인 범위 보류 항목 5차 재심사 (2026-12-08)
- X04013, X04018, X04019, X04049의 source_span을 원문 일부 구절로 교정해 master에 복귀시켰다. 기존 분류값·confidence·note는 보존했다.
- X04050은 '적군 핸드 마법 전체'와 현재 target 값(enemy_hand_card_one)의 범위가 일치하지 않아 보류 유지. 임의로 target enum을 추가하거나 수정하지 않았다.
- 카드명·효과명·원문 텍스트는 변경하지 않았다. master 재조회 후 행 수·고유 키를 검증한다.

- source_span 엄격 재검사 보정: X03569는 `DP로 한다.`, X03749는 `유닛 데미지.`, X03764는 `HP가 상승한다.`로 교정했다. 앞서 slash 줄바꿈을 제거해 연결할 때 원문에 없는 공백이 삽입된 3건을 바로잡았다. 다른 필드는 변경하지 않았다.

- 최종 재조회 검증: master 6,806행, 2,367개 effect_id, 12열 오류 0, effect_id+effect_no 중복 0. 이번 승인 범위에서 복귀한 23개 행의 source_span은 main 원문에서 ` / ` 줄바꿈 표기만 제거한 실제 부분 구절임을 전수 확인(오류 0). main 수정 없음.


## 승인 범위 잔여 보류 재검토 6차 (2026-12-08)
- X03900 유전무죄: 기존 배치 검수 기록의 대상별 코인 수≤2 판정을 적용. source_span을 HP-3로 좁혀 정식 master에 복귀.
- X04050 시스카이: 능력_규칙설명/특수기술의 속성별 변환표 및 무속성 제외 규칙을 반영. 전체 핸드 대상 전용 enum이 없어 target=other와 근거 note를 명시하고 master에 복귀. 기존 단일 카드 target은 사용하지 않음.
- 남은 보류: X03621, X03626, X03682, X03906, X03937, X03978, X03993. 조건 범위·코인 교환 동작·DP 대상·별표 기호 의미·레벨/무소울 변환·비교 후 상태 대상이 확정되지 않아 master 제외 유지.
- 카드명·원문·효과명은 변경하지 않았다. result CSV 원본은 보존했다.

- 6차 재검수 사후 검증: GitHub 재조회 기준 master 6,808행 / 2,369개 effect_id, 12열 오류 0, effect_id+effect_no 중복 0. X03900·X04050 두 행의 source_span은 main 원문 부분 구절과 일치(오류 0). X04050 target=other는 전체 핸드 마법 전용 enum 부재에 따른 명시적 예외이며 note에 실제 대상과 제외 규칙을 기록했다. main 수정 없음.


## 승인 범위 잔여 보류 7개 사용자 판단 반영 (2026-12-08)
- 사용자가 X03621, X03626, X03682, X03906, X03937, X03978, X03993의 의미를 직접 확정했다.
- 공·방·체 기호 공통 규칙: ▲는 상승만 가능(하락 불가), ▼는 하락만 가능(상승 불가), *는 수치 고정.
- X03621: '적 마법 1'은 레벨 1이 아니라 적군 필드 첫 번째 마법. 대상 유닛 Lv가 해당 마법 Lv 이하인 아군·적군 필드 유닛에 행동불능.
- X03626: 필드에서 1:1로 대응되는 슬롯 유닛끼리만 코인 수 교환.
- X03682: 각 진영 유닛 DP를 자기 진영 필드 빈 공간 수로 각각 설정.
- X03906: 조건을 만족하는 적군 유닛 중 AP 기호 * 또는 ▲는 변경하지 않음. 수치 AP 및 ▼ AP는 AP=0 적용 가능.
- X03937: 아군 필드 마법 유닛 DP=*3, 영구 지속 문구가 없어 이번 턴만 적용.
- X03978: 각 진영 핸드 첫 번째 마법 카드의 무소울 비용만 1로 설정하고 유소울 비용은 유지.
- X03993: 양쪽 필드 대응 슬롯 유닛을 1:1 비교, 능력치가 다르면 양쪽 유닛 모두 행동불능.
- 원문 main의 effects_unique.csv와 source_span 7건을 대조했다. X03626 source_span은 원문 전체 복사가 되지 않도록 `코인을 각각 1:1`로 제한했다. 카드명·효과명·원문 텍스트는 변경하지 않았다.
- 정식 master에 7행/7 effect_id 추가. 이전 6,808행/2,369 effect_id에서 6,815행/2,376 effect_id로 변경. master 전체 12열 및 effect_id+effect_no 중복 0 확인 후 GitHub 재조회한다.
- 코인 수 교환 및 무소울 비용 변경은 전용 허용 operation이 없어 other로 유지하고 세부 의미를 value/note에 명시했다. 허용 enum은 임의 변경하지 않았다.
- 브랜치 chatgpt-workspace만 수정, main 읽기 전용.


## 사용자 확정 능력치 기호 규칙의 기존 행 소급 적용 (2026-12-08)
- 사용자 확정: ▲는 상승 가능/하락 불가, ▼는 상승 불가/하락 가능, *는 수치 고정.
- 해당 규칙을 X03560–X04059의 기존 master 행 중 기호 의미를 불명확 사유로 낮은 confidence 또는 other 처리했던 행에 소급 적용했다.
- X03596 서클온레벨: 적군 각 유닛 HP를 자기 Lv로 설정하고 ▼ 부여. 기호 의미를 반영해 confidence=high.
- X03714 샤인블라인드: 대상 적군 유닛 AP를 적 핸드 카드 수로 설정하고 *로 고정. confidence=high.
- X03829 힘의부여: 맨 뒤 아군 유닛 AP=*0으로 확정, operation=set_stats. 후속 전체 아군 AP 상승에서도 고정 AP는 변하지 않는다는 규칙을 note에 명시. 두 번째 행의 나눗셈 기준 불확실성은 low 유지.
- X03841 일당백: 앞 단계 AP 감소 후 * 부여는 감소된 AP를 고정하는 동작으로 확정. 두 번째 행 confidence=high. 첫 행의 HP 차이 절댓값 불확실성은 low 유지.
- X03857 녹슨무기고: 적 장비 유닛 AP=*0으로 확정, operation=set_stats, confidence=high.
- X03970 그물사냥: AP=*0 유지, DP/HP ▼ 부여를 set_symbol로 명확화하고 persistent 처리. 기호 의미 확정으로 confidence=high.
- X04058 얼음폭포: DP/HP 하향 고정은 ▼ 부여로 기록하며, 상승 불가·유지 또는 하락 가능 규칙을 명시. confidence=high.
- X04043의 원문 하이픈(-)은 ▲/▼/*와 동일한 기호라고 사용자 확인되지 않아 변경하지 않았다.
- 카드명·효과명·원문·source_span은 변경하지 않았다. 수정 대상은 effects_master.csv의 분류/해석 필드와 note/confidence뿐이다.


## 신규 승인 범위 X04060–X04159 1차 배치 통합 (2026-12-08)
- 사용자 승인 범위 X04060–X04559 중 첫 100개 X04060–X04159를 분석했다. 원문 ID 100개 모두 마법 카드.
- 결과 CSV 186행. 헤더/12열, 범위 커버리지, enum, duration, source_span, 중복 span, effect_no 연속 순번, 원문 수동 검토 등 필수 검사를 통과했다.
- source_span 불일치 0, 동일 effect_id 내 source_span 중복 0, 긴 원문 전체 복사 0.
- other/unknown 포함 행 18/186=9.68%; operation=other 2행. 10% 상한 이내.
- effect_id+effect_no 중복 0, 기존 master 키 충돌 0.
- low confidence 4행은 의미 불확정으로 master 반영 보류: X04067-1, X04082-3, X04100-1, X04159-2. 세부 사유는 review_X04060_X04159.md.
- 나머지 182행만 master에 추가. master 기존 6,815행/2,376 IDs에서 6997행/2474 IDs로 변경.
- 원문 effects_unique.csv 및 main은 읽기만 했다. 모든 변경은 chatgpt-workspace에서만 수행.


## X04160–X04259 2차 내부 배치 통합 (2026-12-08)
- 원문 마법 효과 ID 100개 전부 분석, 153개 동작 행 작성. 100개 모두 마법 카드.
- 검수: 12열/헤더, 범위 커버리지, enum, duration, source_span 원문 일치, source_span 중복, 긴 원문 복사, effect_no 연속 순번, master 충돌 검사 모두 통과.
- other/unknown 포함 10/153=6.54%; operation other/unknown 2행으로 기준 이내.
- low confidence 4행은 보류: X04161-1, X04164-2, X04251-1, X04251-2. X04251-3은 독립적으로 확정되어 반영. 상세 사유 review_X04160_X04259.md.
- 결과 CSV 153행 저장, low 4행 제외한 149행만 master에 통합.
- master 6997행/2474 IDs에서 7146행/2573 IDs로 변경.
- main 원문은 읽기만 했으며 모든 수정은 chatgpt-workspace에서만 수행.


## X04260–X04359 3차 내부 배치 통합 (2026-12-08)
- 원문 효과 ID 100개 분석, 동작 행 159개. 모든 원문 source_span 대조 통과.
- 12열, enum, duration, ID 커버리지, source_span 중복/전체 원문 복사, effect_no 순번, master 충돌 검사 모두 통과.
- other/unknown 포함 15/159=9.43%, 기준 10% 이하. operation other/unknown 1행.
- low confidence 1행 X04270-1은 master 제외, 검토서 review_X04260_X04359.md에 기록.
- 결과 CSV 159행 저장, low 1행을 제외한 158행만 정식 master에 통합.
- master 7146행/2573 IDs에서 7304행/2672 IDs로 변경.
- main 원문은 읽기만 했으며 모든 수정은 chatgpt-workspace에서만 수행.


## X07681–X07780 Master 통합 (2026-12-09)
- 100-ID 작업본 5개를 모두 대조: 525행 / 100 IDs. 기존 Master 9,400행 / 3,912 IDs와 고유 키(effect_id+effect_no) 겹침 0, 충돌 0, 작업본 내부 중복 키 0.
- 전체 작업본 high 90 / medium 340 / low 95. 정책에 따라 high 90행(68 IDs)만 통합하고 medium/low 435행은 work CSV에 보존.
- 8개 검사: 헤더/12열 525/525; ID 100/100·누락/범위 밖 0; enum 오류 0; duration 오류 0; source_span 원문 불일치 0; 전체 원문 복사/중복 span/중복 키/effect_no 연속성 오류 0; raw other/unknown 78/525=14.86%, AC/DC/HC/C 사용자 확정 보존 예외 71행 제외 미확정 7/525=1.33%; 원문 외 효과 생성 0.
- 통합 후 Master 9,490행 / 3,980 IDs. GitHub 재조회 SHA `274e9db9992109546b5bcefa7e4673ef02f8e970`; 추가 high 90행 누락 0·필드 불일치 0·Master 전체 12열 오류 0·고유 키 중복 0.
- high 후보 operation=other/unknown 0. medium/low는 Master 미반영. 대응 result CSV는 없으며 임시 work CSV 5개와 감사 자료는 보존.
- 상세: `data/effects/audit_X07681_X07780_master_integration_20261209.md`. main 변경 없음.


## X07781–X07880 Master 통합 (2026-12-09)
- 100-ID 작업본 5개 전체 645행 / 100 IDs. 기존 Master 9,490행 / 3,980 IDs와 고유 키(effect_id+effect_no) 겹침 0, 충돌 0, 작업본 내부 중복 키 0. 다섯 work CSV 헤더 모두 Master 헤더와 일치.
- 전체 작업본 high 180 / medium 398 / low 67. 정책에 따라 high 180행(82 IDs)만 통합하고 medium/low 465행은 work CSV에 보존.
- 8개 검사: 헤더/12열 645/645; ID 100/100·누락/범위 밖 0; enum 오류 0; duration 공란/오류 0; source_span 원문 불일치 0; 원문 전체 복사/중복 span/중복 키/effect_no 연속성 오류 0; raw other/unknown 10/645=1.55%(아이템 삭제/파괴 8, HP 흡수 1, 파이어볼 실행 방식 1); 원문 외 효과 생성 0.
- 통합 후 Master 9,670행 / 4,062 IDs. GitHub 재조회 SHA `8f50e2cc31fcfc5fe8610741e41bd9e6ebb75e29`; 추가 high 180행 누락 0·필드 불일치 0, Master 전체 12열 오류 0·고유 키 중복 0.
- high 후보 operation=other/unknown 0. medium/low는 Master 미반영. 개별 work CSV와 5개 청크 감사 파일, 통합 감사 `audit_X07781_X07880_master_integration_20261209.md` 보존. main 변경 없음.


## X07881–X07980 Master 통합 (2026-12-09)
- 100-ID 작업본 5개 전체 287행 / 100 IDs. 원문 카드 종류 유닛 100/100.
- 의미 재검수 후 high 150 / medium 124 / low 13. 정책에 따라 high 150행(76 IDs)만 통합하고 medium/low 137행(67 IDs)은 work CSV에 보존.
- 8개 검사: 헤더/12열 287/287; ID 100/100·누락/범위 밖 0; enum 오류 0; duration 오류 0; source_span 원문 불일치 0; 원문 전체 복사/중복 span/중복 키/effect_no 연속성 오류 0; other/unknown 10/287=3.48%; 원문 외 효과 생성 0.
- Master 대조 전 9,670행/4,062 IDs. 기존 Master와 고유 키 겹침 0, 충돌 0, 작업본 내부 중복 키 0.
- 통합 후 Master 9,820행/4,138 IDs. GitHub 재조회 SHA 83d65e0dc1e04f8dd8303501396f8b8421e65e93; 추가 high 150행 누락 0·필드 불일치 0·Master 전체 12열 오류 0·고유 키 중복 0.
- high 후보 operation=other/unknown 0. 개별 work CSV 5개, 개별 audit 5개, 통합 감사 audit_X07881_X07980_master_integration_20261209.md 보존. main 변경 없음.


## X07981–X08080 High 통합 (2026-12-09)
- 승인 범위 X07981–X08080: 100 IDs, 원문 카드 종류 유닛 100/100.
- 5개 작업본: 453행 / 100 IDs. 신뢰도 high 337행(97 IDs), medium 86행, low 30행. other/unknown 35/453=7.73%.
- Master 통합 전 9,820행 / 4,138 IDs. 작업본 내부 effect_id+effect_no 중복 0, Master와 high 키 충돌 0, high 내부 중복 0, header mismatch 0, 원문 source_span 오류 0.
- 8개 검사 집계: 헤더/12열 453/453; ID 100/100·누락/범위 밖 0; trigger/target/operation enum 오류 0; duration 오류/공란 0; source_span 원문 불일치 0; 동일 ID source_span 중복 0; 고유 키 중복/충돌 0; other/unknown 35/453=7.73%; 원문 외 효과 생성 0.
- High 중 operation=other/unknown 0. 정책대로 high 337행만 Master에 추가. medium/low 116행은 작업 CSV에 보존하고 Master에는 넣지 않음.
- 통합 후 Master 10157행 / 4235 IDs. 새 high 337행 누락 0, 필드 불일치 0; Master 전체 12열 오류 0, 고유 키 중복 0.
- Master blob SHA 4ec4011e8b65081ac7e93c95dbf9f5f367880fa1; 통합 commit 975bb7550604f215b60c6a4fb61a45706f01114d. main은 수정하지 않음.
- 상세 감사 파일: audit_X07981_X08080_master_integration_20261209.md. 작업 CSV 및 개별 감사 파일 보존.
