# X07781–X07880 100-ID Master 대조·통합 감사 (2026-12-09)

## 범위 및 산출물
- ID 범위: X07781–X07880, 원문 100/100.
- 작업본 5개: X07781–X07800, X07801–X07820, X07821–X07840, X07841–X07860, X07861–X07880.
- 전체 작업본: 645행 / 100 IDs.
- 신뢰도: high 180행 / medium 398행 / low 67행.
- 100개 ID의 원문 카드 종류는 모두 유닛.

## 통합 전 Master 대조
- 통합 전 effects_master.csv: 9,490행 / 3,980 IDs.
- 작업본 내부 effect_id+effect_no 중복: 0.
- 작업본과 기존 Master의 동일 키 겹침: 0.
- 동일 키 필드 충돌: 0.
- 5개 작업본 헤더 모두 Master와 동일.

## 필수 8개 검사 집계
1. 헤더/열: 645/645행 12열, 헤더 일치.
2. ID 커버리지: X07781–X07880 100/100, 누락 0, 범위 밖 0.
3. enum: trigger/target/operation 오류 0.
4. duration: 공란 0, 허용 형식 오류 0.
5. source_span: 645/645행 원문 효과문·능력_규칙설명·특수기술 안에 포함, 불일치 0.
6. 원문 전체 복사 0, 동일 ID source_span 중복 0, effect_id+effect_no 중복 0, effect_no 연속성 오류 0.
7. raw other/unknown: 10/645 (1.55%). 세부: X07797 HP 흡수량 미확정 1행, X07805–X07810 및 X07811·X07816의 장착 아이템 삭제/파괴 8행, X07873 파이어볼 실행 방식 미확정 1행.
8. 의미 검수: 원문 100개 전체를 20-ID 청크별로 검토하고 효과문·능력_규칙설명·특수기술의 복합 동작, 상태, 조건표, 상성, 장착, 소울/코인 변화를 분리. 원문 외 효과 생성 0건.

## Master 반영
- 통합 정책에 따라 high 180행만 반영. Medium/Low 465행은 Master에 넣지 않고 work CSV에 보존.
- 추가 high 행: 180행 / 82 IDs.
- 통합 후 Master: 9,670행 / 4,062 IDs.
- 저장 후 GitHub 재조회 SHA: `8f50e2cc31fcfc5fe8610741e41bd9e6ebb75e29`.
- 재조회 검증: 추가 high 180행 누락 0, 필드 불일치 0, Master 전체 12열 오류 0, effect_id+effect_no 중복 0.
- high 후보 operation=other/unknown: 0행.
- main 브랜치 변경 없음.

## 보류 및 참고
- Medium/Low 465행은 추가 근거 검토 전까지 Master 미반영.
- AC/DC/HC/C는 기존 Master와 같은 modify_coin 필드로 원문값을 보존하고, 세부 게임 내 의미를 임의로 확장하지 않았다. AP/DP/HP는 능력치로 정상 분류했다.
- 장착 아이템 삭제/파괴는 전용 operation enum 부재로 8행을 other에 보류했으며, 아이템 레벨에 따른 영구 AP/HP 증가는 modify_stats로 분리했다.
- X07797 컨슘 HP 흡수량, X07873 파이어볼 실행 방식, X07876 이름수 산정, X07879 소환할 두 카드 중 선택 규칙, 애트로피 소울 조건 등은 원문만으로 확정되지 않아 work/audit에 보존.
- 개별 청크 감사: `audit_X07781_X07800_round1.md`, `audit_X07801_X07820_round1.md`, `audit_X07821_X07840_round1.md`, `audit_X07841_X07860_round1.md`, `audit_X07861_X07880_round1.md`.
