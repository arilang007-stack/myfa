# GPT target 대조 진행 기록

- 2026-12-18: 001~020 조각 점검 완료. main 브랜치는 읽기만 했으며 결과는 chatgpt-workspace에 저장.
- 001: 맞음 276 / 틀림 1 / 애매 0 (총 277행).
- 002: 맞음 465 / 틀림 1 / 애매 1 (총 467행).
- 003: 맞음 300 / 틀림 1 / 애매 0 (총 301행).
- 004: 맞음 269 / 틀림 1 / 애매 0 (총 270행).
- 005: 맞음 257 / 틀림 1 / 애매 0 (총 258행).
- 006: 맞음 287 / 틀림 1 / 애매 0 (총 288행).
- 007: 맞음 332 / 틀림 0 / 애매 0 (총 332행).
- 008: 맞음 263 / 틀림 0 / 애매 0 (총 263행).
- 009: 맞음 374 / 틀림 0 / 애매 0 (총 374행).
- 010: 맞음 477 / 틀림 0 / 애매 0 (총 477행).
- 011: 맞음 585 / 틀림 0 / 애매 0 (총 585행).
- 012: 맞음 599 / 틀림 0 / 애매 0 (총 599행).
- 013: 맞음 624 / 틀림 0 / 애매 0 (총 624행).
- 014: 맞음 572 / 틀림 0 / 애매 0 (총 572행).
- 015: 맞음 607 / 틀림 0 / 애매 0 (총 607행).
- 016: 맞음 519 / 틀림 0 / 애매 0 (총 519행).
- 017: 맞음 659 / 틀림 0 / 애매 0 (총 659행).
- 018: 맞음 539 / 틀림 0 / 애매 0 (총 539행).
- 019: 맞음 401 / 틀림 0 / 애매 0 (총 401행).
- 020: 맞음 279 / 틀림 1 / 애매 0 (총 280행).

- 틀림/애매 합계(002~020): 틀림 6행, 애매 1행.
- 002 오류: X00241#3 → both_sides. 애매: X00161#2 (적 핸드+필드 대상에 대응하는 단일 허용 target 없음).
- 003 오류: X00447#2 → both_sides.
- 004 오류: X00590#1 → both_sides.
- 005 오류: X00693#1 → both_sides.
- 006 오류: X00770#1 → both_sides.
- 020 오류: X02906#1 → both_sides.
- 결과 CSV에는 틀림·애매 행만 수록하고, 해당 행이 없는 조각은 헤더만 저장.
- 점검 범위는 target만이며 카드 이름·수치·레벨·operation/value는 수정하지 않음.
- 다음 작업은 사용자가 계속을 요청하면 target_check_021.csv부터 진행.
- 021: 맞음 246 / 틀림 8 / 애매 2 (총 256행).
- 021 오류: X03037#2 → next_ally_field_unit, X03040#2 → last_ally_field_unit, X03046#1 → ally_field_unit_1, X03069#1 → next_ally_field_unit, X03072#1 → enemy_field_unit_highest_level, X03074#1 → both_sides, X03076#2·#3 → enemy_field_unit_highest_level. 애매: X03072#2, X03096#3.
- 021 결과 CSV에는 틀림·애매 행만 수록. target 이외 필드는 변경하지 않음.
- 022: 맞음 245 / 틀림 12 / 애매 4 (총 261행).
- 022 오류: X03146#3·#4 → next_ally_field_unit, X03211#1·X03226#1·X03242#1 → slot_card, X03213#1·X03270#1·X03271#2 → enemy_hand_card_one, X03265#1 → equipped_unit, X03271#1 → ally_hand_card_one, X03272#1 → ally_hand_all, X03272#2 → ally_discard_pile. 애매: X03215#1, X03218#1, X03284#1·#2.
- 022 결과 CSV에는 틀림·애매 행만 수록. target 이외 필드는 변경하지 않음.
- 023: 맞음 224 / 틀림 14 / 애매 2 (총 240행).
- 023 오류: X03307#1 → slot_card, X03324#1 → enemy_hand_all, X03324#2·X03330#2 → last_ally_field_unit, X03331#3 → ally_hand_all, X03338#2·X03369#1 → slot_card, X03384#1·#2 → ally_discard_pile, X03384#3·#4 → enemy_discard_pile, X03424#4·X03427#4 → ally_hand_all, X03435#1 → both_sides. 애매: X03336#1, X03438#3.
- 023 결과 CSV에는 틀림·애매 행만 수록. target 이외 필드는 변경하지 않음.
- 024: 맞음 206 / 틀림 3 / 애매 14 (총 223행).
- 024 오류: X03454#3 → ally_hand_all, X03503#2 → ally_hand_all, X03531#2 → last_ally_field_unit. 애매: X03482#1, X03508#4, X03520#1, X03530#1, X03535#1, X03536#1, X03538#1, X03539#1·#2, X03540#2, X03542#2·#3, X03578#1, X03589#1.
- 024 결과 CSV에는 틀림·애매 행만 수록. target 이외 필드는 변경하지 않음.
- 025: 맞음 222 / 틀림 11 / 애매 6 (총 239행).
- 025 오류: X03608#3 → ally_hand_all, X03610#1 → enemy_hand_all, X03610#2 → ally_hand_all, X03711#2 → next_ally_field_unit, X03712#3·X03713#3·X03723#2 → ally_hand_all, X03723#1 → slot_card, X03728#1 → next_ally_field_unit, X03728#2 → last_enemy_field_unit, X03735#2 → last_ally_field_unit. 애매: X03597#1, X03609#1, X03608#4, X03718#1, X03725#1, X03739#1.
- 025 결과 CSV에는 틀림·애매 행만 수록. target 이외 필드는 변경하지 않음.
- 026: 맞음 241 / 틀림 12 / 애매 3 (총 256행).
- 026 오류: X03747#2·#3 → self, X03754#1·X03868#2·X03887#2·X03888#1 → next_ally_field_unit, X03759#2 → last_enemy_field_unit, X03761#1·#2 → ally_hand_unit_one, X03864#1 → slot_unit, X03884#1 → enemy_field_unit_highest_level, X03888#2 → next_enemy_field_unit. 애매: X03762#1, X03880#1, X03891#1.
- 026 결과 CSV에는 틀림·애매 행만 수록. target 이외 필드는 변경하지 않음.
- 이번 요청의 처리 가능 범위는 021~026까지 완료. 021~026 합계: 맞음 1,384 / 틀림 60 / 애매 31 (총 1,475행).
- 다음 미처리 조각은 `chunks/target_check_040.csv`. 요청 범위 최종 목표는 064번까지이며, 현재는 039번까지 결과 CSV 및 진행 통계 저장을 완료함.
- 027: 맞음 237 / 틀림 17 / 애매 9 (총 263행).
- 027 오류: X03908#1 → enemy_field_unit_highest_level, X03914#1 → both_sides, X03914#2 → both_sides, X03926#1 → all_enemies, X03932#2 → last_enemy_field_unit, X03933#1 → enemy_field_unit_highest_level, X03941#2 → all_enemies, X03942#2 → all_enemies, X03951#1 → all_enemies, X03957#1 → enemy_field_unit_highest_level, X03969#1 → next_ally_field_unit, X03972#1 → enemy_field_unit_highest_level, X03972#3 → all_enemies, X03981#2 → all_enemies, X03992#3 → next_ally_field_unit, X03997#1 → enemy_field_unit_highest_level, X04006#2 → equipped_unit. 애매: X03948#1, X03950#1, X03950#2, X03956#1, X03979#1, X04001#2, X04039#1, X04042#1, X04042#2.
- 027 결과 CSV에는 틀림·애매 행만 수록. target 이외 필드는 변경하지 않음.
- 028: 맞음 231 / 틀림 23 / 애매 12 (총 266행).
- 028 오류: X04048#1 → all_enemies, X04052#1 → next_ally_field_unit, X04075#1 → enemy_field_unit_lowest_level, X04077#1 → both_sides, X04087#2 → ally_empty_slot, X04088#1 → all_enemies, X04093#3 → all_enemies, X04094#3 → ally_empty_slot, X04115#2 → both_sides, X04116#1 → all_enemies, X04119#1 → all_enemies, X04121#4 → ally_empty_slot, X04133#1 → all_enemies, X04152#2 → all_enemies, X04166#1 → all_enemies, X04167#1 → all_enemies, X04179#1 → slot_card, X04179#4 → both_sides, X04182#1 → all_enemies, X04187#2 → all_enemies, X04188#1 → both_sides, X04188#2 → both_sides, X04193#1 → all_enemies. 애매: X04071#1, X04103#1, X04111#1, X04148#1, X04151#1, X04151#2, X04157#1, X04181#1, X04184#1, X04185#1, X04185#2, X04192#1.
- 028 결과 CSV에는 틀림·애매 행만 수록. target 이외 필드는 변경하지 않음.
- 029: 맞음 229 / 틀림 4 / 애매 6 (총 239행).
- 029 오류: X04202#1 → enemy_hand_all, X04206#1 → enemy_hand_all, X04210#1 → all_enemies, X04212#1 → all_enemies. 애매: X04196#1, X04197#1, X04198#1, X04203#1, X04219#1, X04220#1.
- 029 결과 CSV에는 틀림·애매 행만 수록. target 이외 필드는 변경하지 않음.
- 030: 맞음 251 / 틀림 22 / 애매 8 (총 281행).
- 030 오류: X04352#1 → ally_hand_unit_one, X04359#2 → ally_empty_slot, X04373#2 → ally_discard_pile, X04374#1 → all_enemies, X04376#2 → ally_hand_unit_one, X04398#2 → all_enemies, X04407#2 → ally_empty_slot, X04409#2 → ally_hand_card_one, X04410#1 → slot_card, X04418#1 → ally_hand_all, X04421#1 → all_enemies, X04422#1 → enemy_hand_all, X04438#1 → enemy_field_unit_1, X04438#2 → ally_field_unit_1, X04439#1 → enemy_hand_card_one, X04451#1 → all_enemies, X04453#1 → enemy_hand_all, X04461#1 → slot_card, X04470#1 → enemy_field_unit_1, X04482#1 → slot_card, X04485#2 → ally_discard_pile, X04493#1 → ally_hand_card_one. 애매: X04347#1, X04347#2, X04362#1, X04366#1, X04374#8, X04387#1, X04394#1, X04394#2.
- 030 결과 CSV에는 틀림·애매 행만 수록. target 이외 필드는 변경하지 않음.
- 031: 맞음 275 / 틀림 6 / 애매 1 (총 282행).
- 031 오류: X04500#1 → ally_hand_all, X04501#1 → ally_hand_all, X04510#1 → ally_hand_card_one, X04516#1 → ally_hand_card_one, X04516#2 → ally_hand_card_one, X04516#4 → ally_hand_card_one. 애매: X04512#1.
- 031 결과 CSV에는 틀림·애매 행만 수록. target 이외 필드는 변경하지 않음.
- 032: 맞음 274 / 틀림 23 / 애매 7 (총 304행).
- 032 오류: X04656#2 → ally_discard_pile, X04661#1 → both_sides, X04664#1 → enemy_field_unit_highest_level, X04669#2 → enemy_hand_all, X04674#1 → ally_hand_unit_one, X04676#2 → ally_empty_slot, X04683#1 → ally_field_unit_1, X04689#1 → all_enemies, X04689#2 → ally_empty_slot, X04697#1 → enemy_hand_card_one, X04699#1 → ally_hand_unit_one, X04722#1 → all_enemies, X04728#1 → all_enemies, X04738#1 → enemy_field_unit_highest_level, X04738#2 → ally_empty_slot, X04748#1 → all_enemies, X04748#2 → all_allies, X04750#1 → all_enemies, X04752#2 → all_enemies, X04753#1 → all_enemies, X04756#1 → all_enemies, X04760#1 → all_allies, X04773#1 → both_sides. 애매: X04673#2, X04680#1, X04680#4, X04712#1, X04712#2, X04775#1, X04782#1.
- 032 결과 CSV에는 틀림·애매 행만 수록. target 이외 필드는 변경하지 않음.
- 021~032 누계: 맞음 2,881 / 틀림 155 / 애매 74 (총 3,110행).
- 현재 처리 완료 범위: 021~032. 다음 작업 시작 위치: 033번.
- 033: 맞음 317 / 틀림 21 / 애매 8 (총 346행).
- 033 오류: X04831#1 → enemy_field_unit_highest_level, X04835#1 → enemy_hand_all, X04840#1 → slot_card, X04847#3 → ally_discard_pile, X04848#3 → enemy_field_unit_highest_level, X04857#1 → last_ally_field_unit, X04861#1 → all_enemies, X04861#2 → all_enemies, X04868#2 → all_enemies, X04873#1 → enemy_empty_slot, X04876#2 → all_enemies, X04882#2 → enemy_empty_slot, X04886#2 → enemy_field_unit_highest_level, X04904#2 → slot_unit, X04912#3 → enemy_hand_all, X04927#2 → ally_empty_slot, X04929#2 → all_enemies, X04933#2 → all_enemies, X04936#1 → enemy_field_unit_highest_level, X04937#2 → all_enemies, X04942#2 → last_enemy_field_unit. 애매: X04901#1, X04825#1, X04827#1, X04827#2, X04834#2, X04886#1, X04898#1, X04908#1.
- 033 결과 CSV에는 틀림·애매 행만 수록. target 이외 필드는 변경하지 않음.
- 021~033 누계: 맞음 3,198 / 틀림 176 / 애매 82 (총 3,456행).
- 현재 처리 완료 범위: 021~033. 다음 작업 시작 위치: 034번.
- 034: 맞음 325 / 틀림 20 / 애매 3 (총 348행).
- 034 오류: X04951#1 → all_enemies, X04955#3 → all_enemies, X04956#1 → all_enemies, X04957#1 → all_enemies, X04961#1 → all_enemies, X04962#2 → all_enemies, X04965#2 → ally_backfield_terrain, X04974#1 → all_enemies, X04980#2 → all_enemies, X05013#1 → slot_card, X05022#2 → all_enemies, X05024#1 → all_enemies, X05062#2 → enemy_hand_all, X05062#3 → ally_hand_all, X05063#2 → ally_empty_slot, X05068#3 → last_enemy_field_unit, X05070#1 → all_enemies, X05075#2 → all_enemies, X05083#1 → ally_field_unit_1, X05090#2 → enemy_field_unit_1. 애매: X05071#3, X05071#4, X05054#1.
- 034 결과 CSV에는 틀림·애매 행만 수록. target 이외 필드는 변경하지 않음.
- 021~034 누계: 맞음 3,523 / 틀림 196 / 애매 85 (총 3,804행).
- 현재 처리 완료 범위: 021~034. 다음 작업 시작 위치: 035번.
- 035: 맞음 304 / 틀림 62 / 애매 3 (총 369행).
- 035 오류: X05114#2 → ally_hand_unit_one, X05122#2 → next_ally_field_unit, X05124#2 → next_ally_field_unit, X05131#1 → ally_field_unit_1, X05131#2 → ally_field_unit_1, X05131#3 → ally_field_unit_1, X05131#4 → ally_field_unit_1, X05132#1 → slot_card, X05132#2 → next_ally_field_unit, X05132#3 → next_ally_field_unit, X05141#1 → slot_card, X05143#1 → slot_card, X05145#1 → next_ally_field_unit, X05150#2 → enemy_hand_all, X05157#1 → slot_card, X05163#3 → ally_empty_slot, X05164#2 → all_enemies, X05166#2 → all_enemies, X05167#2 → slot_card, X05172#1 → both_sides, X05172#2 → slot_card, X05173#2 → enemy_field_unit_highest_level, X05174#1 → all_enemies, X05175#2 → slot_card, X05177#1 → both_sides, X05182#2 → all_allies, X05183#1 → all_enemies, X05183#2 → all_enemies, X05184#1 → all_allies, X05184#2 → all_enemies, X05185#1 → all_enemies, X05190#1 → all_enemies, X05196#2 → ally_empty_slot, X05196#3 → ally_empty_slot, X05198#1 → all_enemies, X05199#2 → all_enemies, X05206#1 → enemy_hand_all, X05206#2 → next_ally_field_unit, X05207#2 → all_enemies, X05208#2 → enemy_hand_all, X05210#1 → next_ally_field_unit, X05210#2 → next_ally_field_unit, X05212#1 → all_enemies, X05213#2 → next_ally_field_unit, X05213#3 → ally_empty_slot, X05216#3 → enemy_empty_slot, X05217#2 → all_enemies, X05218#2 → slot_card, X05219#1 → all_enemies, X05221#1 → all_enemies, X05221#2 → all_enemies, X05222#2 → next_ally_field_unit, X05223#1 → all_enemies, X05224#1 → slot_card, X05225#1 → slot_card, X05229#2 → slot_card, X05235#2 → ally_field_unit_1, X05237#4 → ally_field_unit_1, X05242#6 → ally_empty_slot, X05243#1 → ally_empty_slot, X05243#2 → ally_empty_slot, X05244#1 → all_enemies. 애매: X05235#1, X05240#1, X05097#1.
- 035 결과 CSV에는 틀림·애매 행만 수록. target 이외 필드는 변경하지 않음.
- 021~035 누계: 맞음 3,827 / 틀림 258 / 애매 88 (총 4,173행).
- 현재 처리 완료 범위: 021~035. 다음 작업 시작 위치: 036번.
- 036: 맞음 298 / 틀림 54 / 애매 4 (총 356행).
- 036 오류: X05249#3 → ally_empty_slot, X05251#1 → slot_card, X05254#3 → ally_empty_slot, X05255#1 → last_ally_field_unit, X05257#2 → last_ally_field_unit, X05262#1 → all_enemies, X05263#1 → all_enemies, X05263#3 → all_enemies, X05263#4 → all_enemies, X05264#4 → all_enemies, X05265#1 → ally_field_unit_1, X05266#2 → ally_empty_slot, X05269#1 → all_allies, X05269#2 → all_allies, X05269#3 → slot_card, X05275#1 → all_enemies, X05282#2 → last_ally_field_unit, X05284#2 → next_ally_field_unit, X05286#2 → all_enemies, X05287#2 → all_enemies, X05288#1 → all_enemies, X05290#1 → next_ally_field_unit, X05298#1 → all_enemies, X05299#1 → next_ally_field_unit, X05302#2 → next_ally_field_unit, X05305#3 → all_allies, X05306#1 → last_ally_field_unit, X05308#3 → all_enemies, X05309#1 → all_enemies, X05310#2 → ally_empty_slot, X05311#1 → all_enemies, X05312#1 → all_enemies, X05314#2 → all_enemies, X05315#1 → all_enemies, X05316#2 → ally_empty_slot, X05318#2 → ally_empty_slot, X05324#1 → all_enemies, X05326#1 → last_ally_field_unit, X05327#1 → last_ally_field_unit, X05329#1 → all_enemies, X05330#1 → all_enemies, X05331#3 → all_enemies, X05333#3 → enemy_field_unit_lowest_level, X05334#1 → last_ally_field_unit, X05337#1 → next_ally_field_unit, X05337#2 → ally_empty_slot, X05342#1 → all_enemies, X05342#2 → all_enemies, X05345#1 → all_enemies, X05351#1 → enemy_field_unit_highest_level, X05354#1 → enemy_field_unit_1, X05356#3 → both_sides, X05360#2 → all_enemies, X05361#1 → all_enemies. 애매: X05283#1, X05291#1, X05357#1, X05297#2.
- 036 결과 CSV에는 틀림·애매 행만 수록. target 이외 필드는 변경하지 않음.
- 021~036 누계: 맞음 4,125 / 틀림 312 / 애매 92 (총 4,529행).
- 현재 처리 완료 범위: 021~036. 다음 작업 시작 위치: 037번.
- 037: 맞음 300 / 틀림 53 / 애매 5 (총 358행).
- 037 오류: X05398#1 → all_enemies, X05401#1 → all_enemies, X05405#1 → enemy_field_unit_1, X05409#1 → ally_empty_slot, X05409#2 → enemy_empty_slot, X05416#1 → ally_field_unit_1, X05416#2 → ally_field_unit_1, X05422#1 → all_enemies, X05423#1 → last_ally_field_unit, X05424#3 → enemy_field_unit_highest_level, X05424#4 → enemy_field_unit_highest_level, X05425#2 → ally_empty_slot, X05427#2 → all_enemies, X05431#1 → last_ally_field_unit, X05432#1 → next_ally_field_unit, X05433#1 → all_enemies, X05436#1 → all_enemies, X05437#1 → next_ally_field_unit, X05437#2 → ally_discard_pile, X05437#3 → next_ally_field_unit, X05438#3 → ally_empty_slot, X05443#1 → ally_empty_slot, X05443#2 → enemy_empty_slot, X05444#1 → all_enemies, X05447#1 → all_enemies, X05455#2 → next_ally_field_unit, X05455#3 → next_ally_field_unit, X05459#3 → all_enemies, X05459#6 → ally_empty_slot, X05462#1 → all_enemies, X05464#2 → next_ally_field_unit, X05469#1 → all_enemies, X05473#2 → ally_empty_slot, X05485#1 → all_enemies, X05494#1 → all_enemies, X05499#1 → all_enemies, X05507#1 → all_enemies, X05508#2 → all_enemies, X05508#3 → all_enemies, X05512#1 → all_enemies, X05520#1 → ally_field_unit_1, X05520#3 → ally_field_unit_1, X05526#1 → all_enemies, X05528#2 → last_ally_field_unit, X05531#1 → all_enemies, X05532#2 → all_allies, X05534#2 → all_enemies, X05537#4 → next_ally_field_unit, X05538#1 → all_enemies, X05538#2 → all_enemies, X05539#1 → all_enemies, X05543#1 → all_enemies, X05543#3 → all_enemies. 애매: X05398#2, X05447#2, X05495#2, X05498#3, X05525#2.
- 037 결과 CSV에는 틀림·애매 행만 수록. target 이외 필드는 변경하지 않음.
- 021~037 누계: 맞음 4,425 / 틀림 365 / 애매 97 (총 4,887행).
- 현재 처리 완료 범위: 021~039. 다음 작업 시작 위치: 040번.
- 038: 맞음 286 / 틀림 21 / 애매 2 (총 309행).
- 038 오류: X05556#2 → enemy_empty_slot, X05563#2 → enemy_field_unit_lowest_level, X05563#3 → enemy_field_unit_lowest_level, X05563#4 → enemy_field_unit_lowest_level, X05570#1 → last_enemy_field_unit, X05596#1 → enemy_field_unit_highest_level, X05598#1 → ally_field_unit_1, X05602#1 → all_enemies, X05608#1 → all_enemies, X05612#1 → all_enemies, X05624#2 → enemy_hand_all, X05657#1 → all_enemies, X05657#2 → all_allies, X05662#3 → ally_empty_slot, X05664#1 → all_enemies, X05665#1 → enemy_hand_all, X05666#1 → enemy_hand_all, X05668#1 → all_enemies, X05669#2 → ally_field_unit_1, X05671#2 → both_sides, X05672#1 → enemy_field_unit_highest_level. 애매: X05691#2, X05663#3.
- 038 결과 CSV에는 틀림·애매 행만 수록. target 이외 필드는 변경하지 않음.
- 021~038 누계: 맞음 4,711 / 틀림 386 / 애매 99 (총 5,196행).
- 현재 처리 완료 범위: 021~038. 다음 작업 시작 위치: 039번.
- 039: 맞음 350 / 틀림 35 / 애매 4 (총 389행).
- 039 오류: X05696#1 → all_enemies, X05710#1 → ally_field_unit_1, X05716#2 → enemy_field_unit_lowest_level, X05716#3 → enemy_field_unit_highest_level, X05724#1 → all_enemies, X05726#1 → enemy_field_unit_lowest_level, X05726#2 → enemy_field_unit_lowest_level, X05734#2 → all_enemies, X05738#1 → enemy_field_unit_highest_level, X05741#1 → enemy_hand_all, X05741#2 → ally_empty_slot, X05744#7 → ally_empty_slot, X05750#1 → all_enemies, X05757#4 → next_ally_field_unit, X05761#1 → both_sides, X05765#1 → all_enemies, X05769#2 → all_enemies, X05771#1 → all_enemies, X05780#2 → slot_card, X05780#3 → slot_card, X05790#4 → ally_empty_slot, X05791#1 → enemy_field_unit_highest_level, X05791#3 → enemy_field_unit_highest_level, X05802#3 → ally_empty_slot, X05805#1 → slot_card, X05806#1 → all_enemies, X05808#2 → all_enemies, X05810#1 → slot_card, X05813#1 → all_allies, X05815#1 → all_enemies, X05815#2 → all_enemies, X05831#1 → all_enemies, X05833#2 → all_enemies, X05835#3 → all_allies, X05844#1 → enemy_field_unit_highest_level. 애매: X05716#1, X05797#1, X05797#2, X05755#2.
- 039 결과 CSV에는 틀림·애매 행만 수록. target 이외 필드는 변경하지 않음.
- 021~039 누계: 맞음 5,061 / 틀림 421 / 애매 103 (총 5,585행).
- 현재 처리 완료 범위: 021~039. 다음 작업 시작 위치: 040번.

- 040: 맞음 467 / 틀림 21 / 애매 8 (총 496행).
- 040 오류: X05848#2 → enemy_field_unit_highest_level, X05848#3 → enemy_field_unit_lowest_level, X05850#1·#2 → ally_field_unit_1, X05857#4 → both_sides, X05893#1 → slot_card, X05898#1·#2 → slot_card, X05932#2 → both_sides, X05941#1 → all_enemies, X05955#5·X05956#5·X05957#3·X05958#6·X05959#6·X05960#4·X05961#4·X05966#2 → ally_hand_card_one, X05962#1 → both_sides, X05981#3 → enemy_field_unit_1, X05987#1 → ally_field_unit_1.
- 040 애매: X05852#5(마법 대상의 실제 선택 범위 불명), X05864#1·X05915#1(적 핸드/필드 동시 대상에 대응하는 단일 허용 target 없음), X05867#3(덱 맨 위 생성 대상), X05869#1(아군 핸드/필드 혼합 대상), X05871#1·#2(아군 최고/최저 레벨 유닛 선택값 없음), X05991#1(최고 킬수 유닛 선택값 없음).
- 040 결과 CSV에는 틀림·애매 행만 수록. target 이외 필드는 변경하지 않음.
- 021~040 누계: 맞음 5,528 / 틀림 442 / 애매 111 (총 6,081행).
- 현재 처리 완료 범위: 021~040. 다음 작업 시작 위치: 041번.

- 041: 맞음 489 / 틀림 4 / 애매 2 (총 495행).
- 041 오류: X06002#3 → enemy_field_unit_highest_level, X06107#3 → all_enemies, X06122#2 → equipped_unit, X06128#3 → all_allies. 애매: X06036#2(적 필드 유닛을 변환 후 아군 핸드로 이동하는 복합 대상), X06023#1(아군 최고레벨 유닛 선택 target 없음).
- 041 결과 CSV에는 틀림·애매 행만 수록. target 이외 필드는 변경하지 않음.
- 042: 맞음 446 / 틀림 26 / 애매 2 (총 474행).
- 042 오류: X06203#2 → all_enemies, X06241#1 → both_sides, X06242#1 → last_ally_field_unit, X06258#1 → slot_card, X06272~X06278 각 #1 → slot_card, 각 #2·#4 → ally_hand_card_one, X06280#1 → all_enemies. 애매: X06245#1(최고 공방체합 대상 target 없음), X06291#1(최고 HP 대상 target 없음).
- 042 결과 CSV에는 틀림·애매 행만 수록. target 이외 필드는 변경하지 않음.
- 043: 맞음 437 / 틀림 13 / 애매 1 (총 451행).
- 043 오류: X06301#1 → enemy_hand_card_one, X06307#1 → enemy_backfield_terrain, X06317#1 → last_enemy_field_unit, X06355#1·X06367#1·X06375#1·X06376#1·X06405#1·X06412#1·#2·X06425#2·X06429#2 → slot_card, X06421#1 → enemy_hand_card_one. 애매: X06419#1(양 진영 백필드 지형 생성 대상).
- 043 결과 CSV에는 틀림·애매 행만 수록. target 이외 필드는 변경하지 않음.
- 044: 맞음 395 / 틀림 1 / 애매 0 (총 396행). 오류: X06543#1 → enemy_hand_all.
- 045: 맞음 461 / 틀림 5 / 애매 0 (총 466행). 오류: X06639#1 → both_sides, X06667#1 → enemy_field_unit_highest_level, X06726#1·X06731#1·X06734#1 → next_ally_field_unit.
- 046: 맞음 347 / 틀림 6 / 애매 0 (총 353행). 오류: X06746#1·X06749#1·X06752#1·X06844#1 → next_ally_field_unit, X06748#1 → last_ally_field_unit, X06847#1 → last_ally_field_unit.
- 047: 맞음 407 / 틀림 1 / 애매 1 (총 409행). 오류: X06932#1 → next_ally_field_unit. 애매: X06966#1(opponent가 상대 플레이어인지 방어 유닛인지 불명).
- 048: 맞음 323 / 틀림 1 / 애매 0 (총 324행). 오류: X07091#1 → last_enemy_field_unit.
- 049: 맞음 449 / 틀림 0 / 애매 0 (총 449행).
- 050: 맞음 514 / 틀림 4 / 애매 0 (총 518행). 오류: X07442#2·#3, X07444#2·#3 → enemy_hand_all.
- 041~050 합계: 맞음 4,268 / 틀림 61 / 애매 6 (총 4,335행).
- 021~050 누계: 맞음 9,796 / 틀림 503 / 애매 117 (총 10,416행).
- 현재 처리 완료 범위: 021~050. 다음 작업 시작 위치: 051번.


## 051~060 1차 표적 오류 후보 추출 (2026-12-18)
- main 브랜치 입력 051~060을 읽음: 총 6,254행.
- 기존 보완 규칙 중 “상태가 부여되는 적 유닛인데 target=opponent로 된 경우 → all_enemies”에 해당하는 16행을 1차 오류 후보로 추출해 각 조각 결과 CSV에 기록함.
- 조각별 행 수/후보: 051 478행/1건, 052 643행/1건, 053 653행/2건, 054 396행/4건, 055 518행/2건, 056 728행/0건, 057 600행/2건, 058 675행/2건, 059 644행/0건, 060 646행/2건.
- **중요: 이 단계는 전체 6,254행의 완전한 의미 검수가 아니다.** 다른 target 유형(필드 위치·핸드·전체 대상·플레이어/전투 유닛 구분 등)의 추가 대조가 남아 있으므로 051~060을 완료로 표시하지 않으며, 맞음/틀림/애매 누계에도 합산하지 않는다. 결과 CSV는 현재까지 확인된 명백 오류 후보만 담은 중간본이다.

- 051: 맞음 476 / 틀림 2 / 애매 0 (총 478행). 오류: X07567#1·#2 → all_enemies. 전체 target 유형을 원문과 대조 완료. 이전 051 중간본의 X07554#1 애매 표시는 재검토 후 제거(적 핸드카드 중 코인 앞면 수만큼 변환하는 대상으로 enemy_player 유지). X07567#3은 단일 상대 유닛을 아군 필드 맨 뒤로 이동시키는 대상이므로 opponent 유지.
- 현재 처리 완료 범위: 021~051. 다음 작업 시작 위치: 052번.

- 052: 맞음 639 / 틀림 4 / 애매 0 (총 643행). 오류: X07774#3·X07784#3·X07787#4 → ally_field_unit_1(자신 제외 아군 필드 유닛 1명 지정), X07791#1 → all_enemies(적 유닛에게 상태 부여). 전체 target 유형을 원문 및 동일 문구 카드와 대조 완료.
- 현재 처리 완료 범위: 021~052. 다음 작업 시작 위치: 053번.

- 053: 맞음 650 / 틀림 3 / 애매 0 (총 653행). 오류: X07853#2 → enemy_field_unit_1(적 필드 행동가능 유닛 1개체만 교체), X07865#1·X07907#1 → all_enemies(적 유닛 상태 부여). 전체 target 유형을 원문과 대조 완료.
- 현재 처리 완료 범위: 021~053. 다음 작업 시작 위치: 054번.

- 054: 맞음 470 / 틀림 104 / 애매 2 (총 576행). 오류: X08031~X08042의 랭크결박 연동 행 79건 → enemy_field_unit_highest_level, X07965#1·X07976#1·X08044#2·X08046#1·X08047#1·X08049#1·X08078#2 → all_enemies, X07996#2 → self, X07996#4 → enemy_hand_all, X08078#5 → last_enemy_field_unit, 핸드 빈공간 생성 15건 → ally_empty_slot. 애매: X07996#3(적 핸드·필드 혼합 대상), X08043#1(아군 오크 최고레벨 유닛: 허용 target에 대응값 없음). 전체 target 유형을 원문과 대조 완료.
- 현재 처리 완료 범위: 021~054. 다음 작업 시작 위치: 055번.

- 055: 맞음 551 / 틀림 59 / 애매 1 (총 611행). 오류: X08111·X08112·X08113·X08114·X08115·X08116·X08117·X08141·X08142·X08143·X08144·X08145·X08146·X08147의 '유닛 1~4' 56행 → ally_field_unit_1~4, X08099#2 → enemy_hand_all, X08194#1·X08198#1 → all_enemies. 애매: X08205#4(아군 핸드·필드 동시 대상, 단일 허용 target 없음). 전체 target 유형을 원문과 대조 완료.
- 현재 처리 완료 범위: 021~055. 다음 작업 시작 위치: 056번.

- 056: 맞음 674 / 틀림 50 / 애매 4 (총 728행). 오류: X08342~X08346의 양 진영 핸드·필드 능력 제거 41행 → both_sides, X08252#1·X08253#1 → ally_field_unit_1, X08286#1·X08287#2·X08288#3·X08299#1·X08303#2 → last_ally_field_unit, X08305#2 → enemy_hand_all, X08389#4 → all_enemies. 애매: X08282#1·X08283#3·X08384#1·X08385#1(핸드와 필드 혼합 대상). 전체 target 유형을 원문과 대조 완료.
- 현재 처리 완료 범위: 021~056. 다음 작업 시작 위치: 057번.

- 057: 맞음 590 / 틀림 10 / 애매 0 (총 600행). 오류: X08415#3·X08425#4 → all_enemies, X08396#1·X08397#1·X08398#1·X08405#4·X08517#1·X08523#4 → ally_empty_slot, X08448#3 → enemy_hand_all, X08520#3 → enemy_field_unit_1. 전체 target 유형을 원문과 대조 완료.
- 현재 처리 완료 범위: 021~057. 다음 작업 시작 위치: 058번.

- 058: 맞음 652 / 틀림 9 / 애매 14 (총 675행). 오류: X08653#1·X08678#2 → all_enemies, X08575#5 → slot_card, X08658#4 → enemy_field_unit_highest_level, X08641#1 → enemy_empty_slot, X08658#1 → both_sides, X08637#2·X08656#1·X08675#1 → ally_empty_slot. 애매: X08635#9·X08636#6·X08637#6·X08638#7·X08639#8·X08640#7·X08641#6(최고 덱포인트 유닛: 허용 target 없음), X08590#1·X08613#1·X08680#1·X08692#1·X08693#1·X08695#1·X08696#1(아군 핸드·필드 혼합 대상). 전체 target 유형을 원문과 대조 완료.
- 현재 처리 완료 범위: 021~058. 다음 작업 시작 위치: 059번.

- 059: 맞음 639 / 틀림 4 / 애매 1 (총 644행). 오류: X08706#1 → ally_empty_slot, X08713#2 → ally_discard_pile, X08707#3 → slot_card, X08739#2 → last_ally_field_unit. 애매: X08776#8(아군 필드 2레벨 이하 유닛 1,2 동시 지정: 허용 target에 복수 개체 단일값 없음). 전체 target 유형을 원문과 대조 완료.
- 현재 처리 완료 범위: 021~059. 다음 작업 시작 위치: 060번.

- 060: 맞음 628 / 틀림 6 / 애매 12 (총 646행). 기존 결과 X08858#2·#3 → all_enemies 유지. 추가 오류: X08919#2·X08924#2·X08925#2 → enemy_field_unit_1, X08953#1 → both_sides. 애매: X08856#3~#5(최고 덱포인트 유닛: 허용 target 없음), X08859#1~#3·X08868#1·#3(핸드·필드 혼합 대상), X08886#2·#3 및 X08890#2·#3(source_span과 operation/value 불일치). 전체 target 유형을 원문과 대조 완료.
- 현재 처리 완료 범위: 021~060. 다음 작업 시작 위치: 061번.

- 061: 맞음 565 / 틀림 4 / 애매 16 (총 585행). 오류: X09046#1 → ally_empty_slot, X09046#3 → enemy_empty_slot, X09085#4 → ally_empty_slot, X09086#5 → opponent. 애매: X09048#1(아군 소속 유닛 1,2 동시 지정), X09086#7(적 핸드 유닛 1,2 동시 지정), X09102#3~#8(아군·적군 핸드·필드 혼합 대상), X09109#2(아군 핸드·필드 혼합 대상), X09087#4·X09088#4·X09089#4·X09090#5·X09091#4·X09092#4·X09093#5(source_span과 operation/value 불일치). 전체 target 유형을 원문과 대조 완료.
- 현재 처리 완료 범위: 021~061. 다음 작업 시작 위치: 062번.

- 062: 맞음 585 / 틀림 3 / 애매 36 (총 624행). 오류: X09221#3 → enemy_discard_pile, X09255#5 → ally_discard_pile, X09222#5 → enemy_discard_pile. 애매: X09176#1·#7·#9(적 필드 유닛 1,2 동시 대상), X09223#3·X09224#4·X09225#4·X09226#4·X09227#7·X09228#6·X09229#7(적 필드 유닛 1,2 동시 대상), X09224#1(적 필드 다음 유닛 1,2), X09230~X09236 각 #1/#2(아군 필드 최저·최고레벨 유닛: 허용 target 없음), X09199#4·X09200#7·X09204#5(적 필드 최고레벨 유닛 전체), X09199#2·X09200#6·X09201#10·X09204#3·X09206#3(적 핸드 최고레벨 카드), X09222#3(적 핸드 최고 덱포인트 카드), X09220#4(적 핸드 다음 비일반공격 유닛), X09275#8(아군 핸드·소각장 혼합 대상). 전체 target 유형을 원문과 대조 완료.
- 현재 처리 완료 범위: 021~062. 다음 작업 시작 위치: 063번.

- 063: 맞음 486 / 틀림 7 / 애매 4 (총 497행). 오류: X09305#1 → next_ally_field_unit, X09342#3·X09344#1·X09351#6 → ally_empty_slot, X09363#7 → opponent, X09363#9 → ally_empty_slot, X09354#6 → last_ally_field_unit. 애매: X09302#1(적 핸드 최고레벨 마법), X09302#2(아군 핸드 최저레벨 유닛), X09305#2(아군 필드 마법카드 전체), X09400#1(적 핸드·필드 마법 전체 혼합 대상). 전체 target 유형을 원문과 대조 완료.
- 현재 처리 완료 범위: 021~063. 다음 작업 시작 위치: 064번.

- 064: 맞음 76 / 틀림 3 / 애매 7 (총 86행). 오류: X09468#2·X09471#2·X09474#2 → ally_empty_slot. 애매: X09458#1~X09464#1(카드 효과 설명과 대상 정보 미확인). 전체 target 유형을 원문과 대조 완료.
- 현재 처리 완료 범위: 021~064. 다음 작업 시작 위치: 065번.
