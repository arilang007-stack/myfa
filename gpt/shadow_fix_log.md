# 섀도우 수정 기록

최신 main 6d103546을 21ec6a8b에서 통합했다. 계획서의 진짜 오류 27개 중 5개를 저장했다. 번호는 계획서를 따른다.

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
