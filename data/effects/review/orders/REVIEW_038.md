# REVIEW_038 — 효과 21개 재검수 (X02841 ~ X02862, 종류: 지형)

이 작업은 **이미 만들어진 효과 표를 원문과 다시 대조해 틀린 곳을 찾는 일**이다. 새로 분류하는 일이 아니다. 이전 맥락은 없다고 생각하고 아래 순서를 **번호대로** 따른다.

## 순서
1. **`data/effects/review/REVIEW_RULES.md`를 끝까지 읽는다.** 판정 기준·오류 유형·출력 형식이 거기 있다. (읽지 않고 시작하면 결과를 쓸 수 없다.)
2. **`data/effects/orders/LITE_RULES.md`를 끝까지 읽는다.** 허용 값(trigger/target/operation/duration)과 확정 규칙이 거기 있다.
3. 이 파일 아래의 ID 블록을 **위에서부터 하나씩** 읽는다. 블록마다 REVIEW_RULES 3장의 순서(원문 조각 나누기 → 조각마다 대응 줄 찾기 → 줄 점검 → 판정)를 **실제로 수행**한다. 코드·키워드 검색으로 자동 판정하지 않는다.
4. ID마다 판정 한 줄을 `data/effects/review/results/REVIEW_038_verdict.csv`에 쓴다 (OK / FIX / ASK).
5. FIX인 ID는 **그 ID의 줄 전체를 고친 버전**으로 `data/effects/review/results/REVIEW_038_fixrows.csv`에 쓴다 (12열 표준 형식, REVIEW_RULES 6장).
6. 제출 전에 REVIEW_RULES 8장의 자체 점검을 한다.
7. `data/effects/PROGRESS.md` 맨 아래에 한 줄 추가하고, 작업 브랜치 `chatgpt-workspace`에만 저장한다(`main`은 읽기 전용). 그다음 **멈추고** 보고한다. 다음 주문서는 사용자가 지시할 때만 시작한다.

- 결과 파일 1: `data/effects/review/results/REVIEW_038_verdict.csv`
- 결과 파일 2: `data/effects/review/results/REVIEW_038_fixrows.csv` (FIX가 하나도 없으면 헤더만 있는 파일)
- 보고 형식(한 줄): `REVIEW_038 완료. ID 21/21, OK a / FIX b / ASK c, 불확실: X0….`
- 이 파일에 있는 ID만 다룬다. 다른 ID·다른 파일의 내용을 가져와 섞지 않는다.

## 줄 표기법
현재 줄은 `r번호 | source_span | trigger | condition | cost | target | operation | value | duration | confidence | note` 순서다. `∅`는 빈칸이다. 원문의 `/`는 카드 위 줄바꿈 자리이므로 문장을 이어서 읽는다.

---

### X02841 | 격류의세알강 | 지형 | 카드 1장
- 효과문: 아군 백필드 생성 유소울이 모두 / 불소울이면 다음턴에 불소울을 / 2소울 생성 후 아군 라이프-1. / ※ 발동후 아군 LP를 1 감소시킨 / 후 자신을 생성 무소울이 1인 일 / 반지형으로 변경한다. (LP가 0인 / 경우 다음턴 생성 LP=0이 된다.)
- 능력_규칙설명: ▶ 해당 지형은 매직랜드입니다.▶ 매직랜드는 백필드에 다수 존재하더라도 맨 앞의 매직랜드만 발동합니다. ※ 아군 라이프는 최소 1까지 감소합니다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 아군 백필드 생성 유소울이 모두 / 불소울이면 다음턴에 불소울을 / 2소울 생성 | passive | 아군 백필드 생성 유소울이 모두 불유소울 | ∅ | own_player | generate_soul | type=불유소울;count=2;when=next_turn | instant | medium | 다음 턴 생성 조건; 매직랜드: 백필드 첫번째 매직랜드만 발동하며 중첩 적용되지 않음
  - r2 | 아군 라이프-1 | turn_start | 다음 턴 소울 생성 후 | ∅ | own_player | modify_life | life=-1 | instant | medium | 실제 플레이어 라이프 감소이며 LP(Land Point)와 별개 자원. 사용자 확정: 플레이어 라이프 -1이며 LP(Land Point)와 별개 자원임.
  - r3 | 아군 LP를 1 감소시킨 / 후 | passive | 아군 백필드 생성 유소울이 모두 불유소울 | ∅ | own_player | modify_lp | lp=-1 | instant | medium | 발동 후 LP 감소; LP가 0이면 다음 턴 생성 LP=0
  - r4 | 자신을 생성 무소울이 1인 일반지형으로 변경한다 | passive | 아군 백필드 생성 유소울이 모두 불유소울 | ∅ | ally_backfield_terrain | transform_card | card=일반지형;generate_soul=무소울1 | instant | medium | 발동 후 매직랜드에서 일반지형으로 변환; 기간정리1210:R1

### X02842 | 경계의끝 | 지형 | 카드 1장
- 효과문: 아군 백필드 생성 유소울이 모두 / 물소울이면 다음턴에 물소울을 / 2소울 생성 후 아군 라이프-1. / ※ 발동후 아군 LP를 1 감소시킨 / 후 자신을 생성 무소울이 1인 일 / 반지형으로 변경한다. (LP가 0인 / 경우 다음턴 생성 LP=0이 된다.)
- 능력_규칙설명: ▶ 해당 지형은 매직랜드입니다.▶ 매직랜드는 백필드에 다수 존재하더라도 맨 앞의 매직랜드만 발동합니다. ※ 아군 라이프는 최소 1까지 감소합니다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 아군 백필드 생성 유소울이 모두 / 물소울이면 다음턴에 물소울을 / 2소울 생성 | passive | 아군 백필드 생성 유소울이 모두 물유소울 | ∅ | own_player | generate_soul | type=물유소울;count=2;when=next_turn | instant | medium | 다음 턴 생성 조건; 매직랜드: 백필드 첫번째 매직랜드만 발동하며 중첩 적용되지 않음
  - r2 | 아군 라이프-1 | turn_start | 다음 턴 소울 생성 후 | ∅ | own_player | modify_life | life=-1 | instant | medium | 실제 플레이어 라이프 감소이며 LP(Land Point)와 별개 자원. 사용자 확정: 플레이어 라이프 -1이며 LP(Land Point)와 별개 자원임.
  - r3 | 아군 LP를 1 감소시킨 / 후 | passive | 아군 백필드 생성 유소울이 모두 물유소울 | ∅ | own_player | modify_lp | lp=-1 | instant | medium | 발동 후 LP 감소; LP가 0이면 다음 턴 생성 LP=0
  - r4 | 자신을 생성 무소울이 1인 일반지형으로 변경한다 | passive | 아군 백필드 생성 유소울이 모두 물유소울 | ∅ | ally_backfield_terrain | transform_card | card=일반지형;generate_soul=무소울1 | instant | medium | 발동 후 매직랜드에서 일반지형으로 변환; 기간정리1210:R1

### X02843 | 처참한마을 | 지형 | 카드 1장
- 효과문: 아군 백필드 생성 유소울이 모두 / 숲소울이면 다음턴에 숲소울을 / 2소울 생성 후 아군 라이프-1. / ※ 발동후 아군 LP를 1 감소시킨 / 후 자신을 생성 무소울이 1인 일 / 반지형으로 변경한다. (LP가 0인 / 경우 다음턴 생성 LP=0이 된다.)
- 능력_규칙설명: ▶ 해당 지형은 매직랜드입니다.▶ 매직랜드는 백필드에 다수 존재하더라도 맨 앞의 매직랜드만 발동합니다. ※ 아군 라이프는 최소 1까지 감소합니다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 아군 백필드 생성 유소울이 모두 / 숲소울이면 다음턴에 숲소울을 / 2소울 생성 | passive | 아군 백필드 생성 유소울이 모두 숲유소울 | ∅ | own_player | generate_soul | type=숲유소울;count=2;when=next_turn | instant | medium | 다음 턴 생성 조건; 매직랜드: 백필드 첫번째 매직랜드만 발동하며 중첩 적용되지 않음
  - r2 | 아군 라이프-1 | turn_start | 다음 턴 소울 생성 후 | ∅ | own_player | modify_life | life=-1 | instant | medium | 실제 플레이어 라이프 감소이며 LP(Land Point)와 별개 자원. 사용자 확정: 플레이어 라이프 -1이며 LP(Land Point)와 별개 자원임.
  - r3 | 아군 LP를 1 감소시킨 / 후 | passive | 아군 백필드 생성 유소울이 모두 숲유소울 | ∅ | own_player | modify_lp | lp=-1 | instant | medium | 발동 후 LP 감소; LP가 0이면 다음 턴 생성 LP=0
  - r4 | 자신을 생성 무소울이 1인 일반지형으로 변경한다 | passive | 아군 백필드 생성 유소울이 모두 숲유소울 | ∅ | ally_backfield_terrain | transform_card | card=일반지형;generate_soul=무소울1 | instant | medium | 발동 후 매직랜드에서 일반지형으로 변환; 기간정리1210:R1

### X02844 | 무너지는성벽 | 지형 | 카드 1장
- 효과문: 아군 백필드 생성 유소울이 모두 / 금속소울이면 다음턴에 금속소울 / 을 2소울 생성 후 아군 라이프-1. / ※ 발동후 아군 LP를 1 감소시킨 / 후 자신을 생성 무소울이 1인 일 / 반지형으로 변경한다. (LP가 0인 / 경우 다음턴 생성 LP=0이 된다.)
- 능력_규칙설명: ▶ 해당 지형은 매직랜드입니다.▶ 매직랜드는 백필드에 다수 존재하더라도 맨 앞의 매직랜드만 발동합니다. ※ 아군 라이프는 최소 1까지 감소합니다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 아군 백필드 생성 유소울이 모두 / 금속소울이면 다음턴에 금속소울 / 을 2소울 생성 | passive | 아군 백필드 생성 유소울이 모두 금속유소울 | ∅ | own_player | generate_soul | type=금속유소울;count=2;when=next_turn | instant | medium | 다음 턴 생성 조건; 매직랜드: 백필드 첫번째 매직랜드만 발동하며 중첩 적용되지 않음
  - r2 | 아군 라이프-1 | turn_start | 다음 턴 소울 생성 후 | ∅ | own_player | modify_life | life=-1 | instant | medium | 실제 플레이어 라이프 감소이며 LP(Land Point)와 별개 자원. 사용자 확정: 플레이어 라이프 -1이며 LP(Land Point)와 별개 자원임.
  - r3 | 아군 LP를 1 감소시킨 / 후 | passive | 아군 백필드 생성 유소울이 모두 금속유소울 | ∅ | own_player | modify_lp | lp=-1 | instant | medium | 발동 후 LP 감소; LP가 0이면 다음 턴 생성 LP=0
  - r4 | 자신을 생성 무소울이 1인 일반지형으로 변경한다 | passive | 아군 백필드 생성 유소울이 모두 금속유소울 | ∅ | ally_backfield_terrain | transform_card | card=일반지형;generate_soul=무소울1 | instant | medium | 발동 후 매직랜드에서 일반지형으로 변환; 기간정리1210:R1

### X02845 | 왕궁의테라스 | 지형 | 카드 1장
- 효과문: 아군 백필드 생성 유소울이 모두 / 대지소울이면 다음턴에 대지소울 / 을 2소울 생성 후 아군 라이프-1. / ※ 발동후 아군 LP를 1 감소시킨 / 후 자신을 생성 무소울이 1인 일 / 반지형으로 변경한다. (LP가 0인 / 경우 다음턴 생성 LP=0이 된다.)
- 능력_규칙설명: ▶ 해당 지형은 매직랜드입니다.▶ 매직랜드는 백필드에 다수 존재하더라도 맨 앞의 매직랜드만 발동합니다. ※ 아군 라이프는 최소 1까지 감소합니다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 아군 백필드 생성 유소울이 모두 / 대지소울이면 다음턴에 대지소울 / 을 2소울 생성 | passive | 아군 백필드 생성 유소울이 모두 대지유소울 | ∅ | own_player | generate_soul | type=대지유소울;count=2;when=next_turn | instant | medium | 다음 턴 생성 조건; 매직랜드: 백필드 첫번째 매직랜드만 발동하며 중첩 적용되지 않음
  - r2 | 아군 라이프-1 | turn_start | 다음 턴 소울 생성 후 | ∅ | own_player | modify_life | life=-1 | instant | medium | 실제 플레이어 라이프 감소이며 LP(Land Point)와 별개 자원. 사용자 확정: 플레이어 라이프 -1이며 LP(Land Point)와 별개 자원임.
  - r3 | 아군 LP를 1 감소시킨 / 후 | passive | 아군 백필드 생성 유소울이 모두 대지유소울 | ∅ | own_player | modify_lp | lp=-1 | instant | medium | 발동 후 LP 감소; LP가 0이면 다음 턴 생성 LP=0
  - r4 | 자신을 생성 무소울이 1인 일반지형으로 변경한다 | passive | 아군 백필드 생성 유소울이 모두 대지유소울 | ∅ | ally_backfield_terrain | transform_card | card=일반지형;generate_soul=무소울1 | instant | medium | 발동 후 매직랜드에서 일반지형으로 변환; 기간정리1210:R1

### X02846 | 지휘막사내부 | 지형 | 카드 1장
- 효과문: 아군 백필드 생성 유소울이 모두 / 빛소울이면 다음턴에 빛소울을 / 2소울 생성 후 아군 라이프-1. / ※ 발동후 아군 LP를 1 감소시킨 / 후 자신을 생성 무소울이 1인 일 / 반지형으로 변경한다. (LP가 0인 / 경우 다음턴 생성 LP=0이 된다.)
- 능력_규칙설명: ▶ 해당 지형은 매직랜드입니다.▶ 매직랜드는 백필드에 다수 존재하더라도 맨 앞의 매직랜드만 발동합니다. ※ 아군 라이프는 최소 1까지 감소합니다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 아군 백필드 생성 유소울이 모두 / 빛소울이면 다음턴에 빛소울을 / 2소울 생성 | passive | 아군 백필드 생성 유소울이 모두 빛유소울 | ∅ | own_player | generate_soul | type=빛유소울;count=2;when=next_turn | instant | medium | 다음 턴 생성 조건; 매직랜드: 백필드 첫번째 매직랜드만 발동하며 중첩 적용되지 않음
  - r2 | 아군 라이프-1 | turn_start | 다음 턴 소울 생성 후 | ∅ | own_player | modify_life | life=-1 | instant | medium | 실제 플레이어 라이프 감소이며 LP(Land Point)와 별개 자원. 사용자 확정: 플레이어 라이프 -1이며 LP(Land Point)와 별개 자원임.
  - r3 | 아군 LP를 1 감소시킨 / 후 | passive | 아군 백필드 생성 유소울이 모두 빛유소울 | ∅ | own_player | modify_lp | lp=-1 | instant | medium | 발동 후 LP 감소; LP가 0이면 다음 턴 생성 LP=0
  - r4 | 자신을 생성 무소울이 1인 일반지형으로 변경한다 | passive | 아군 백필드 생성 유소울이 모두 빛유소울 | ∅ | ally_backfield_terrain | transform_card | card=일반지형;generate_soul=무소울1 | instant | medium | 발동 후 매직랜드에서 일반지형으로 변환; 기간정리1210:R1

### X02847 | 소울의신전 | 지형 | 카드 1장
- 효과문: 소울코스트시 아군 백필드 생성 / 유소울이 없으면, 아군 필드 무 / 속성 유닛 1인 AP/HP 1 증가. / ※ 발동후 아군 LP가 / 5이상이고 남은 LP가 1이상이 / 면 LP를 1 감소시킨 후 생성 무 / 소울 1인 일반지형으로 변경.
- 능력_규칙설명: ▶ 해당 지형은 매직랜드입니다.▶ 매직랜드 발동후, 아군 LP가 0이면 일반지형으로 변경되지 않고 다음턴 소울코스트시에도 매직랜드 효과가 발동합니다.▶ 매직랜드는 백필드에 다수 존재하더라도 맨 앞의 매직랜드만 발동합니다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 아군 필드 무 / 속성 유닛 1인 AP/HP 1 증가. | on_soul_cost | 아군 백필드 생성 유소울 없음 | ∅ | ally_field_unit_1 | modify_stats | ap=+1;hp=+1 | n_turns:1 | medium | 매직랜드: 백필드 첫번째 매직랜드만 발동하며 중첩 적용되지 않음; 무속성 유닛 1 대상
  - r2 | 아군 LP가 / 5이상이고 남은 LP가 1이상이 / 면 LP를 1 감소시킨 후 | on_soul_cost | 아군 LP ≥ 5; 남은 LP ≥ 1 | ∅ | own_player | modify_lp | lp=-1 | instant | high | ∅
  - r3 | 생성 무소울 1인 일반지형으로 변경 | on_soul_cost | 아군 LP ≥ 5; 남은 LP ≥ 1 | ∅ | ally_backfield_terrain | transform_card | card=일반지형;generate_soul=무소울1 | instant | high | 변환 후 매직랜드 효과 종료; 기간정리1210:R1

### X02849 | 사룡둥지 | 지형 | 카드 1장
- 효과문: 발동시 상대가 보유한 히어로 카 / 운터를 모두 삭제한 후, 자신을 / 암흑 유소울 2만 생성하는 지형으 / 로 교체한다.
- 능력_규칙설명: ▶ 해당 지형은 매직랜드입니다.▶ 매직랜드는 백필드에 다수 존재하더라도 맨 앞의 매직랜드만 발동합니다.▶ 2유소울 생성 지형으로 변경되는 경우 매직랜드 기능이 삭제됩니다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 발동시 상대가 보유한 히어로 카운터를 모두 삭제한 후 | activated | ∅ | ∅ | enemy_player | remove_hero_counter | hero_counter=0;count=all | instant | low | 상대 히어로 카운터 전체 삭제. 사용자 확정: 상대가 보유한 종류와 관계없는 모든 히어로 카운터를 삭제함.
  - r2 | 암흑 유소울 2만 생성하는 지형으로 교체한다 | activated | ∅ | ∅ | ally_backfield_terrain | transform_card | card=소울 생성 지형;generate_soul=암흑유소울2 | instant | medium | 변환 후 매직랜드 기능 삭제; 매직랜드: 백필드 첫번째 매직랜드만 발동하며 중첩 적용되지 않음; 기간정리1210:R1

### X02850 | 마계의탑 | 지형 | 카드 1장
- 효과문: 발동시 상대가 보유한 히어로 카 / 운터를 모두 삭제한 후, 자신을 / 불 유소울 2만 생성하는 지형으 / 로 교체한다.
- 능력_규칙설명: ▶ 해당 지형은 매직랜드입니다.▶ 매직랜드는 백필드에 다수 존재하더라도 맨 앞의 매직랜드만 발동합니다.▶ 2유소울 생성 지형으로 변경되는 경우 매직랜드 기능이 삭제됩니다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 발동시 상대가 보유한 히어로 카운터를 모두 삭제한 후 | activated | ∅ | ∅ | enemy_player | remove_hero_counter | hero_counter=0;count=all | instant | low | 상대 히어로 카운터 전체 삭제. 사용자 확정: 상대가 보유한 종류와 관계없는 모든 히어로 카운터를 삭제함.
  - r2 | 불 유소울 2만 생성하는 지형으로 교체한다 | activated | ∅ | ∅ | ally_backfield_terrain | transform_card | card=소울 생성 지형;generate_soul=불유소울2 | instant | medium | 변환 후 매직랜드 기능 삭제; 매직랜드: 백필드 첫번째 매직랜드만 발동하며 중첩 적용되지 않음; 기간정리1210:R1

### X02851 | 개척의섬 | 지형 | 카드 1장
- 효과문: 발동시 상대가 보유한 히어로 카 / 운터를 모두 삭제한 후, 자신을 / 물 유소울 2만 생성하는 지형으 / 로 교체한다.
- 능력_규칙설명: ▶ 해당 지형은 매직랜드입니다.▶ 매직랜드는 백필드에 다수 존재하더라도 맨 앞의 매직랜드만 발동합니다.▶ 2유소울 생성 지형으로 변경되는 경우 매직랜드 기능이 삭제됩니다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 발동시 상대가 보유한 히어로 카운터를 모두 삭제한 후 | activated | ∅ | ∅ | enemy_player | remove_hero_counter | hero_counter=0;count=all | instant | low | 상대 히어로 카운터 전체 삭제. 사용자 확정: 상대가 보유한 종류와 관계없는 모든 히어로 카운터를 삭제함.
  - r2 | 물 유소울 2만 생성하는 지형으로 교체한다 | activated | ∅ | ∅ | ally_backfield_terrain | transform_card | card=소울 생성 지형;generate_soul=물유소울2 | instant | medium | 변환 후 매직랜드 기능 삭제; 매직랜드: 백필드 첫번째 매직랜드만 발동하며 중첩 적용되지 않음; 기간정리1210:R1

### X02852 | 평화의숲 | 지형 | 카드 1장
- 효과문: 발동시 상대가 보유한 히어로 카 / 운터를 모두 삭제한 후, 자신을 / 숲 유소울 2만 생성하는 지형으 / 로 교체한다.
- 능력_규칙설명: ▶ 해당 지형은 매직랜드입니다.▶ 매직랜드는 백필드에 다수 존재하더라도 맨 앞의 매직랜드만 발동합니다.▶ 2유소울 생성 지형으로 변경되는 경우 매직랜드 기능이 삭제됩니다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 발동시 상대가 보유한 히어로 카운터를 모두 삭제한 후 | activated | ∅ | ∅ | enemy_player | remove_hero_counter | hero_counter=0;count=all | instant | low | 상대 히어로 카운터 전체 삭제. 사용자 확정: 상대가 보유한 종류와 관계없는 모든 히어로 카운터를 삭제함.
  - r2 | 숲 유소울 2만 생성하는 지형으로 교체한다 | activated | ∅ | ∅ | ally_backfield_terrain | transform_card | card=소울 생성 지형;generate_soul=숲유소울2 | instant | medium | 변환 후 매직랜드 기능 삭제; 매직랜드: 백필드 첫번째 매직랜드만 발동하며 중첩 적용되지 않음; 기간정리1210:R1

### X02853 | 전초기지 | 지형 | 카드 1장
- 효과문: 발동시 상대가 보유한 히어로 카 / 운터를 모두 삭제한 후, 자신을 / 금속 유소울 2만 생성하는 지형으 / 로 교체한다.
- 능력_규칙설명: ▶ 해당 지형은 매직랜드입니다.▶ 매직랜드는 백필드에 다수 존재하더라도 맨 앞의 매직랜드만 발동합니다.▶ 2유소울 생성 지형으로 변경되는 경우 매직랜드 기능이 삭제됩니다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 발동시 상대가 보유한 히어로 카운터를 모두 삭제한 후 | activated | ∅ | ∅ | enemy_player | remove_hero_counter | hero_counter=0;count=all | instant | low | 상대 히어로 카운터 전체 삭제. 사용자 확정: 상대가 보유한 종류와 관계없는 모든 히어로 카운터를 삭제함.
  - r2 | 금속 유소울 2만 생성하는 지형으로 교체한다 | activated | ∅ | ∅ | ally_backfield_terrain | transform_card | card=소울 생성 지형;generate_soul=금속유소울2 | instant | medium | 변환 후 매직랜드 기능 삭제; 매직랜드: 백필드 첫번째 매직랜드만 발동하며 중첩 적용되지 않음; 기간정리1210:R1

### X02854 | 왕의무덤 | 지형 | 카드 1장
- 효과문: 발동시 상대가 보유한 히어로 카 / 운터를 모두 삭제한 후, 자신을 / 대지 유소울 2만 생성하는 지형으 / 로 교체한다.
- 능력_규칙설명: ▶ 해당 지형은 매직랜드입니다.▶ 매직랜드는 백필드에 다수 존재하더라도 맨 앞의 매직랜드만 발동합니다.▶ 2유소울 생성 지형으로 변경되는 경우 매직랜드 기능이 삭제됩니다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 발동시 상대가 보유한 히어로 카운터를 모두 삭제한 후 | activated | ∅ | ∅ | enemy_player | remove_hero_counter | hero_counter=0;count=all | instant | low | 상대 히어로 카운터 전체 삭제. 사용자 확정: 상대가 보유한 종류와 관계없는 모든 히어로 카운터를 삭제함.
  - r2 | 대지 유소울 2만 생성하는 지형으로 교체한다 | activated | ∅ | ∅ | ally_backfield_terrain | transform_card | card=소울 생성 지형;generate_soul=대지유소울2 | instant | medium | 변환 후 매직랜드 기능 삭제; 매직랜드: 백필드 첫번째 매직랜드만 발동하며 중첩 적용되지 않음; 기간정리1210:R1

### X02855 | 빛의성벽 | 지형 | 카드 1장
- 효과문: 발동시 상대가 보유한 히어로 카 / 운터를 모두 삭제한 후, 자신을 / 빛 유소울 2만 생성하는 지형으 / 로 교체한다.
- 능력_규칙설명: ▶ 해당 지형은 매직랜드입니다.▶ 매직랜드는 백필드에 다수 존재하더라도 맨 앞의 매직랜드만 발동합니다.▶ 2유소울 생성 지형으로 변경되는 경우 매직랜드 기능이 삭제됩니다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 발동시 상대가 보유한 히어로 카운터를 모두 삭제한 후 | activated | ∅ | ∅ | enemy_player | remove_hero_counter | hero_counter=0;count=all | instant | low | 상대 히어로 카운터 전체 삭제. 사용자 확정: 상대가 보유한 종류와 관계없는 모든 히어로 카운터를 삭제함.
  - r2 | 빛 유소울 2만 생성하는 지형으로 교체한다 | activated | ∅ | ∅ | ally_backfield_terrain | transform_card | card=소울 생성 지형;generate_soul=빛유소울2 | instant | medium | 변환 후 매직랜드 기능 삭제; 매직랜드: 백필드 첫번째 매직랜드만 발동하며 중첩 적용되지 않음; 기간정리1210:R1

### X02856 | 스컬시티 | 지형 | 카드 1장
- 효과문: 아군 필드 유닛 1,2의 AP/HP를 / 1증가시키고 다크아레아 히어로 / 포인트를 1증가시킨다. / ※ 다크아레아(3카운터)
- 능력_규칙설명: ※ 다크아레아(3카운터) : 아군 남은 LP가 1 이상일때, 아군 Lp를 1감소시키고 아군 백필드 [스컬시티]1을 [해골도시]1로 변경시킨다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 아군 필드 유닛 1, | unknown | 발동 시점 원문 미기재 | ∅ | ally_field_unit_1 | modify_stats | ap=+1;hp=+1 | n_turns:1 | low | 다크아레아(3카운터); 발동 시점 미기재
  - r2 | 2의 AP/HP를 / 1증가시키고 | unknown | 발동 시점 원문 미기재 | ∅ | ally_field_unit_2 | modify_stats | ap=+1;hp=+1 | n_turns:1 | low | 다크아레아(3카운터); 발동 시점 미기재
  - r3 | 다크아레아 히어로 / 포인트를 1증가시킨다 | unknown | 발동 시점 원문 미기재 | ∅ | own_player | modify_hero_point | hero_point=다크아레아;value=+1 | instant | low | 히어로 포인트 증감 효과는 원문에 명시됨. 사용자 확정: 히어로 포인트는 별도 수치이며 해당 히어로 포인트 +1 효과임.; 기간정리1210:R1
  - r4 | 아군 Lp를 1감소시키고 | unknown | 아군 남은 LP ≥ 1; area counter=3 | ∅ | own_player | modify_lp | lp=-1 | instant | medium | 3카운터 발동 조건은 지형의 괄호 표기에서 해석
  - r5 | 아군 백필드 [스컬시티]1을 [해골도시]1로 변경시킨다 | unknown | 아군 남은 LP ≥ 1; area counter=3 | ∅ | ally_backfield_terrain | transform_card | from=[스컬시티]1;to=[해골도시]1 | instant | medium | 3카운터 발동 조건은 지형의 괄호 표기에서 해석; 기간정리1210:R1

### X02857 | 강자의왕국 | 지형 | 카드 1장
- 효과문: 아군 필드 유닛 1,2의 AP/HP를 / 1증가시키고 파이어아레아 히어로 / 포인트를 1증가시킨다. / ※ 파이어아레아(3카운터)
- 능력_규칙설명: ※ 파이어아레아(3카운터) : 아군 남은 LP가 1 이상일때, 아군 Lp를 1감소시키고 아군 백필드 [강자의왕국]1을 [고블린왕국]1로 변경시킨다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 아군 필드 유닛 1, | unknown | 발동 시점 원문 미기재 | ∅ | ally_field_unit_1 | modify_stats | ap=+1;hp=+1 | n_turns:1 | low | 파이어아레아(3카운터); 발동 시점 미기재
  - r2 | 2의 AP/HP를 / 1증가시키고 | unknown | 발동 시점 원문 미기재 | ∅ | ally_field_unit_2 | modify_stats | ap=+1;hp=+1 | n_turns:1 | low | 파이어아레아(3카운터); 발동 시점 미기재
  - r3 | 파이어아레아 히어로 / 포인트를 1증가시킨다 | unknown | 발동 시점 원문 미기재 | ∅ | own_player | modify_hero_point | hero_point=파이어아레아;value=+1 | instant | low | 히어로 포인트 증감 효과는 원문에 명시됨. 사용자 확정: 히어로 포인트는 별도 수치이며 해당 히어로 포인트 +1 효과임.; 기간정리1210:R1
  - r4 | 아군 Lp를 1감소시키고 | unknown | 아군 남은 LP ≥ 1; area counter=3 | ∅ | own_player | modify_lp | lp=-1 | instant | medium | 3카운터 발동 조건은 지형의 괄호 표기에서 해석
  - r5 | 아군 백필드 [강자의왕국]1을 [고블린왕국]1로 변경시킨다 | unknown | 아군 남은 LP ≥ 1; area counter=3 | ∅ | ally_backfield_terrain | transform_card | from=[강자의왕국]1;to=[고블린왕국]1 | instant | medium | 3카운터 발동 조건은 지형의 괄호 표기에서 해석; 기간정리1210:R1

### X02858 | 생환의도시 | 지형 | 카드 1장
- 효과문: 아군 필드 유닛 1,2의 AP/HP를 / 1증가시키고 워터아레아 히어로 / 포인트를 1증가시킨다. / ※ 워터아레아(3카운터)
- 능력_규칙설명: ※ 워터아레아(3카운터) : 아군 남은 LP가 1 이상일때, 아군 Lp를 1감소시키고 아군 백필드 [생환의도시]1을 [갑골위문명]1로 변경시킨다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 아군 필드 유닛 1, | unknown | 발동 시점 원문 미기재 | ∅ | ally_field_unit_1 | modify_stats | ap=+1;hp=+1 | n_turns:1 | low | 워터아레아(3카운터); 발동 시점 미기재
  - r2 | 2의 AP/HP를 / 1증가시키고 | unknown | 발동 시점 원문 미기재 | ∅ | ally_field_unit_2 | modify_stats | ap=+1;hp=+1 | n_turns:1 | low | 워터아레아(3카운터); 발동 시점 미기재
  - r3 | 워터아레아 히어로 / 포인트를 1증가시킨다 | unknown | 발동 시점 원문 미기재 | ∅ | own_player | modify_hero_point | hero_point=워터아레아;value=+1 | instant | low | 히어로 포인트 증감 효과는 원문에 명시됨. 사용자 확정: 히어로 포인트는 별도 수치이며 해당 히어로 포인트 +1 효과임.; 기간정리1210:R1
  - r4 | 아군 Lp를 1감소시키고 | unknown | 아군 남은 LP ≥ 1; area counter=3 | ∅ | own_player | modify_lp | lp=-1 | instant | medium | 3카운터 발동 조건은 지형의 괄호 표기에서 해석
  - r5 | 아군 백필드 [생환의도시]1을 [갑골위문명]1로 변경시킨다 | unknown | 아군 남은 LP ≥ 1; area counter=3 | ∅ | ally_backfield_terrain | transform_card | from=[생환의도시]1;to=[갑골위문명]1 | instant | medium | 3카운터 발동 조건은 지형의 괄호 표기에서 해석; 기간정리1210:R1

### X02859 | 숲의안식처 | 지형 | 카드 1장
- 효과문: 아군 필드 유닛 1,2의 AP/HP를 / 1증가시키고 포레스아레아 히어로 / 포인트를 1증가시킨다. / ※ 포레스아레아(3카운터)
- 능력_규칙설명: ※ 포레스아레아(3카운터) : 아군 남은 LP가 1 이상일때, 아군 Lp를 1감소시키고 아군 백필드 [숲의안식처]1을 [세계수의그늘]1로 변경시킨다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 아군 필드 유닛 1, | unknown | 발동 시점 원문 미기재 | ∅ | ally_field_unit_1 | modify_stats | ap=+1;hp=+1 | n_turns:1 | low | 포레스아레아(3카운터); 발동 시점 미기재
  - r2 | 2의 AP/HP를 / 1증가시키고 | unknown | 발동 시점 원문 미기재 | ∅ | ally_field_unit_2 | modify_stats | ap=+1;hp=+1 | n_turns:1 | low | 포레스아레아(3카운터); 발동 시점 미기재
  - r3 | 포레스아레아 히어로 / 포인트를 1증가시킨다 | unknown | 발동 시점 원문 미기재 | ∅ | own_player | modify_hero_point | hero_point=포레스아레아;value=+1 | instant | low | 히어로 포인트 증감 효과는 원문에 명시됨. 사용자 확정: 히어로 포인트는 별도 수치이며 해당 히어로 포인트 +1 효과임.; 기간정리1210:R1
  - r4 | 아군 Lp를 1감소시키고 | unknown | 아군 남은 LP ≥ 1; area counter=3 | ∅ | own_player | modify_lp | lp=-1 | instant | medium | 3카운터 발동 조건은 지형의 괄호 표기에서 해석
  - r5 | 아군 백필드 [숲의안식처]1을 [세계수의그늘]1로 변경시킨다 | unknown | 아군 남은 LP ≥ 1; area counter=3 | ∅ | ally_backfield_terrain | transform_card | from=[숲의안식처]1;to=[세계수의그늘]1 | instant | medium | 3카운터 발동 조건은 지형의 괄호 표기에서 해석; 기간정리1210:R1

### X02860 | 초복합연구실 | 지형 | 카드 1장
- 효과문: 아군 필드 유닛 1,2의 AP/HP를 / 1증가시키고 메탈아레아 히어로 / 포인트를 1증가시킨다. / ※ 메탈아레아(3카운터)
- 능력_규칙설명: ※ 메탈아레아(3카운터) : 아군 남은 LP가 1 이상일때, 아군 Lp를 1감소시키고 아군 백필드 [초복합연구실]1을 [이동식연구소]1로 변경시킨다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 아군 필드 유닛 1, | unknown | 3카운터 발동 지형 | ∅ | ally_field_unit_1 | modify_stats | ap=+1;hp=+1 | while_on_field | medium | 메탈아레아(3카운터); 발동 시점 세부 미기재
  - r2 | 2의 AP/HP를 / 1증가시키고 | unknown | 3카운터 발동 지형 | ∅ | ally_field_unit_2 | modify_stats | ap=+1;hp=+1 | while_on_field | medium | 메탈아레아(3카운터); 발동 시점 세부 미기재
  - r3 | 메탈아레아 히어로 / 포인트를 1증가시킨다 | unknown | 3카운터 발동 지형 | ∅ | own_player | modify_hero_point | hero_point=메탈아레아;value=+1 | instant | high | 기간정리1210:R1
  - r4 | 아군 남은 LP가 1 이상일때 | unknown | area counter=3; 아군 남은 LP ≥ 1 | ∅ | own_player | modify_lp | lp=-1 | instant | high | ∅
  - r5 | 아군 백필드 [초복합연구실]1을 [이동식연구소]1로 변경시킨다 | unknown | area counter=3; 아군 남은 LP ≥ 1 | ∅ | ally_backfield_terrain | transform_card | from=[초복합연구실]1;to=[이동식연구소]1 | instant | high | 기간정리1210:R1

### X02861 | 지나간자리 | 지형 | 카드 1장
- 효과문: 아군 필드 유닛 1,2의 AP/HP를 / 1증가시키고 머스아레아 히어로 / 포인트를 1증가시킨다. / ※ 머스아레아(3카운터)
- 능력_규칙설명: ※ 어스아레아(3카운터) : 아군 남은 LP가 1 이상일때, 아군 Lp를 1감소시키고 아군 백필드 [지나간자리]1을 [솟아난호수]1로 변경시킨다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 아군 필드 유닛 1, | unknown | 3카운터 발동 지형 | ∅ | ally_field_unit_1 | modify_stats | ap=+1;hp=+1 | while_on_field | medium | 머스아레아/어스아레아(3카운터); 발동 시점 세부 미기재
  - r2 | 2의 AP/HP를 / 1증가시키고 | unknown | 3카운터 발동 지형 | ∅ | ally_field_unit_2 | modify_stats | ap=+1;hp=+1 | while_on_field | medium | 머스아레아/어스아레아(3카운터); 발동 시점 세부 미기재
  - r3 | 머스아레아 히어로 / 포인트를 1증가시킨다 | unknown | 3카운터 발동 지형 | ∅ | own_player | modify_hero_point | hero_point=머스아레아;value=+1 | instant | high | 원문 효과문은 머스아레아, 규칙 설명은 어스아레아로 표기 불일치; 기간정리1210:R1
  - r4 | 아군 남은 LP가 1 이상일때 | unknown | area counter=3; 아군 남은 LP ≥ 1 | ∅ | own_player | modify_lp | lp=-1 | instant | high | ∅
  - r5 | 아군 백필드 [지나간자리]1을 [솟아난호수]1로 변경시킨다 | unknown | area counter=3; 아군 남은 LP ≥ 1 | ∅ | ally_backfield_terrain | transform_card | from=[지나간자리]1;to=[솟아난호수]1 | instant | high | 기간정리1210:R1

### X02862 | 클라우드시티 | 지형 | 카드 1장
- 효과문: 아군 필드 유닛 1,2의 AP/HP를 / 1증가시키고 홀리아레아 히어로 / 포인트를 1증가시킨다. / ※ 홀리아레아(3카운터)
- 능력_규칙설명: ※ 홀리아레아(3카운터) : 아군 남은 LP가 1 이상일때, 아군 Lp를 1감소시키고 아군 백필드 [클라우드시티]1을 [구름도시]1로 변경시킨다.
- 특수기술: ∅
- 현재 줄(검토 대상):
  - r1 | 아군 필드 유닛 1, | unknown | 3카운터 발동 지형 | ∅ | ally_field_unit_1 | modify_stats | ap=+1;hp=+1 | while_on_field | medium | 홀리아레아(3카운터); 발동 시점 세부 미기재
  - r2 | 2의 AP/HP를 / 1증가시키고 | unknown | 3카운터 발동 지형 | ∅ | ally_field_unit_2 | modify_stats | ap=+1;hp=+1 | while_on_field | medium | 홀리아레아(3카운터); 발동 시점 세부 미기재
  - r3 | 홀리아레아 히어로 / 포인트를 1증가시킨다 | unknown | 3카운터 발동 지형 | ∅ | own_player | modify_hero_point | hero_point=홀리아레아;value=+1 | instant | high | 기간정리1210:R1
  - r4 | 아군 남은 LP가 1 이상일때 | unknown | area counter=3; 아군 남은 LP ≥ 1 | ∅ | own_player | modify_lp | lp=-1 | instant | high | ∅
  - r5 | 아군 백필드 [클라우드시티]1을 [구름도시]1로 변경시킨다 | unknown | area counter=3; 아군 남은 LP ≥ 1 | ∅ | ally_backfield_terrain | transform_card | from=[클라우드시티]1;to=[구름도시]1 | instant | high | 기간정리1210:R1
