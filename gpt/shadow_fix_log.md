# 섀도우 수정 기록

최신 main 6d103546을 21ec6a8b에서 통합했다. 계획서의 진짜 오류 27개 중 27개를 저장했다. 번호는 계획서를 따른다.

각 행은 해당 커밋까지 누적한 코드에서 Node v24.24.0으로 원본 시험 세 가지를 통과했다. 기본 힙으로는 메모리가 부족해 NODE_OPTIONS로 힙 한도를 늘렸다. 시험 파일은 변경하지 않았다.

- node engine/test/rules.mjs · 1,984개 통과, 실패 0
- node engine/test/selfplay.mjs · 500판, 오류와 제한 초과 0
- node engine/test/state_audit.mjs · 100판, 오류 0

|원인|커밋|카드번호|수정 전|수정 후|
|---:|---|---|---|---|
|1|[07714135](https://github.com/arilang007-stack/myfa/commit/07714135609b0b0b075caf15bdc686db6e0b93c6)|U07306, U07307, U07308, U07309, U07310, U07311, U07312, U07507, U07508, U07509, U07510, U07511, U07512, U07513, U06844, U06845, U06846, U06847, U06848, U06849, U06850, U07186|추가 기술 영구 잔류|새로 부여한 운명의끈·주엘박스·엑슬라만 턴 종료 시 제거|
|2|[54c486da](https://github.com/arilang007-stack/myfa/commit/54c486dafde88ebb706a79926057428215664b1c)|U08260, U08261, U08262, U08263, U08264, U08265, U08266, U06296, U06303, U05322, U06297, U06298, U06299, U06300, U06301, U06302, U07049|매혹능력·밴딩어택 무기한|사용 턴에 한정|
|3|[a64b6ce1](https://github.com/arilang007-stack/myfa/commit/a64b6ce171ddc0b2dfac837b9981792d52c29854)|U06870|기술 99턴과 영구 공방 감소|섀도우로 건 효과만 한 턴|
|4|[84564251](https://github.com/arilang007-stack/myfa/commit/845642518d0d3ae05bbf2a9302dbe9a1905676dc)|U07336, U08337, U08338, U08340, U08341, U08343|공체 영구 강화와 U07336 레벨 하락|공체만 한 턴, 전환·레벨 유지|
|5|[0293f6d4](https://github.com/arilang007-stack/myfa/commit/0293f6d43b894dbd1d5e96d0a636fd4b59f25795)|U07347, U07349, U07350, U07352, U07351|장착 비용과 레벨이 다음 턴까지 누적|장비는 남기고 결제 뒤 증가분만 제거|
|6|[ac615f32](https://github.com/arilang007-stack/myfa/commit/ac615f325fe43473f801e4dec348b12ec6937e1e)|U06428, U06429, U06425, U06426, U06427, U06430|기본 결제 뒤 추가 차감|첫 1, 이후 공체 합 11·20 기준으로 2·3을 사전에 일괄 계산|
|7|[55be6b9d](https://github.com/arilang007-stack/myfa/commit/55be6b9de446810b4e1726f57b2aea7511a5caee)|U06424, U06484, U06510|최초부터 단계 비용 부과|첫 1, 이후 공체 합 또는 AP 단계 적용|
|8|[71f5ad24](https://github.com/arilang007-stack/myfa/commit/71f5ad2476d30afcfd47dd222cb3f0d7bd8f44d6)|U05186, U06513|펌핑 1 고정과 단일 기술|공체 합 기준 1~3, U05186 두 기술 시드 선택|
|9|[353f002e](https://github.com/arilang007-stack/myfa/commit/353f002e1acc77d40d26100d5909815231204b42)|U08564, U08672|생명주입 1|무소울 2|
|10|[9bd5c64e](https://github.com/arilang007-stack/myfa/commit/9bd5c64eefa00d7b12d129ea85d8ba4c9002e984)|U06716, U06717, U06719, U06720|추가 비용 없음|같은 턴 두 번째부터 +1 또는 +3 고정|
|11|[e8337edd](https://github.com/arilang007-stack/myfa/commit/e8337edd65673df1b478a163a00c05ee6a6ce694)|U06382, U06383, U06384, U06385, U06386, U06387, U06388|HP 보호를 무시한 변환|파괴에 성공해야 동명 아이템 생성|
|12|[2e08a4b9](https://github.com/arilang007-stack/myfa/commit/2e08a4b95fd9038f12175752145a8c41f7b86b10)|U07675, U07676, U07677, U07678, U07679, U07680, U07681|기존 상태가 있으면 동종화 무시|공통 갱신·공존 규칙 적용|
|13|[5df562df](https://github.com/arilang007-stack/myfa/commit/5df562df3a5e019964b55494661922622b21120d)|U05206|아군 전원 강화|아이템 장착 유닛만 강화|
|14|[67144edb](https://github.com/arilang007-stack/myfa/commit/67144edbc377acc1efdbb0ec78d401987a63c5ff)|U05207, U05214|첫 아군에 자신 포함|자신을 제외한 첫 유닛에만 코인 수 또는 확률 적용|
|15|[a436e950](https://github.com/arilang007-stack/myfa/commit/a436e9503ae0068814a9e4d92c93b5181c0d332a)|U07368, U07370, U07371, U07372, U07373, U07374|60점 이상을 건너뛰어 뒤 유닛 강화|첫 행동 가능 대상의 점수만 판정|
|16|[8d8487d3](https://github.com/arilang007-stack/myfa/commit/8d8487d391e1b58d1760459870044632d69b80c2)|U06828, U06829, U06830, U06831, U06832, U06833, U06834|필드 번호 합으로 AP 결정|시드 난수로 3~7 결정|
|17|[464ede1b](https://github.com/arilang007-stack/myfa/commit/464ede1b91d23830889d9a7ddd527db0bb933aaa)|U07280|기본 레벨 기준 공방체 강화|파괴 직전 마법 레벨로 공체만 강화|
|18|[63bad2a0](https://github.com/arilang007-stack/myfa/commit/63bad2a0322cde6d7ed7ee651fc21cf430546478)|U07281, U08174|교체 실패에도 망각|교체 후에만 망각|
|19|[36d84b63](https://github.com/arilang007-stack/myfa/commit/36d84b631b07dc5c08e6560aedc08e987684d5e4)|U07422, U07423, U07424, U07425, U07426, U07427, U07428|첫 무속성에서 중단|대응 속성이 있는 첫 카드로 교체|
|20|[52d4b667](https://github.com/arilang007-stack/myfa/commit/52d4b66746e232f849b326455be85b4392101277)|U07704|마법도 대상 수에 포함|유닛만 앞에서부터 계산|
|22|[ed2e19a8](https://github.com/arilang007-stack/myfa/commit/ed2e19a8539db3435918088601570924738ca0fe)|U08395|동레벨에서 오래된 카드 우선|소각장 맨 위 우선|
|23|[71d3ad7d](https://github.com/arilang007-stack/myfa/commit/71d3ad7d7eb92129acfee5ce488bf484a8daaad7)|U08417|복사 실패에도 영구 공체 강화|복사 성공 시 공체는 한 턴만 강화|
|24|[003286ef](https://github.com/arilang007-stack/myfa/commit/003286efedf51d2fd2bf8a1eb271d2e25c10678e)|U08603|레벨이 맞는 뒤 카드 탐색|첫 카드의 현재 레벨만 판정|
|26|[08e929df](https://github.com/arilang007-stack/myfa/commit/08e929df5a4af4c75af195ae581ca837a94048bc)|U05130, U05132, U05134|뒤 빈칸에 마법 배치|시전자 바로 뒤에 삽입하고 성공 후 핸드 비용 처리|
|31|[c7ca18fb](https://github.com/arilang007-stack/myfa/commit/c7ca18fb42fd2da944af3d94df2cf92792eeca67)|U06670|기본 비용까지 효과에 포함|소각량 0·1·2·3 이상을 구분|
|34|[e9695640](https://github.com/arilang007-stack/myfa/commit/e9695640699572e6d8c37097cd937e6ff0df43e1)|U07703|NCS 전환 시 레벨 하락|양수 유지비만 1 전환하고 레벨 유지|
|35|[07195e26](https://github.com/arilang007-stack/myfa/commit/07195e263ab0d1c24a9fc10a84db6890a7926027)|U08028|보호된 제물로도 카드 생성|실제 파괴 성공 시만 생성|

8번 U05186의 정확한 FAQ 경계와 선택 확률은 모르겠음. 같은 공체 펌핑의 첫 1, 이후 11·20 기준을 적용하고 코드 주석의 무작위 선택은 균등으로 구현했다.

10번의 추가 비용에 별도 속성 제한이 있는지는 모르겠음. 기본 속성 요구량은 유지하고 표기된 증가량을 총소울에 더했다.
