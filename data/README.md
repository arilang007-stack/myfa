# data 폴더

- `cards_full.csv` : 카드 DB 본체 (카드 15,3xx장). 소환조건·구슬·발동시점·유지턴·대표카드ID 포함. 유일한 기준 파일.
- `affinity_table.csv` : 카드 간 상성 관계표 (카드 두 장씩 짝이라 본체와 모양이 달라 따로 둠)
- `episode_names.csv` : 에피소드 코드 → 이름
- `userdecks_usable_*.csv`, `userdecks_excluded_*.csv` : 수집한 유저 덱 (사용 가능 / 제외)
- `effects/` : 효과 분류 작업 (README 참고)
- `rules/` : 규칙 문서

합쳐서 지운 표(필요하면 git 커밋 94a108e9 이전에서 복구): cards_cost, magic_meta, enchant_meta, card_duplicates, dual_beads_*

기록용으로 남긴 것: bead_image_check_*(구슬 그림 대조 결과), cards_added_*, deckpoint_estimates_*·decklimit_estimates_*(추정값 목록)
