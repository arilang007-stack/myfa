# 남은 120 ID 재작업 (Opus, 2026-12-10) — 2/3
A = 'all_allies'; E = 'all_enemies'
R = [
# X04724 귀족의오만함
('X04724','적 필드 유닛의 레벨이 노블 유닛 AP보다 높으면 농민으로 교체','아군 노블 유닛1 AP < 적 필드 유닛1 레벨','enemy_field_unit_1','transform_card','card=농민','instant','high','슬롯 1:1 비교'),
('X04724','적 필드 유닛의 레벨이 노블 유닛 AP보다 높으면 농민으로 교체','아군 노블 유닛2 AP < 적 필드 유닛2 레벨','enemy_field_unit_2','transform_card','card=농민','instant','high','슬롯 1:1 비교'),
# X04725 유니콘기사단
('X04725','아군 필드 유닛 1과 아군 핸드 유니콘종족 유닛 1을 함께 파괴','','ally_field_unit_1','destroy','','instant','high',''),
('X04725','아군 필드 유닛 1과 아군 핸드 유니콘종족 유닛 1을 함께 파괴','','ally_hand_unit_one','destroy','filter=유니콘 종족','instant','high',''),
('X04725','레벨합의 1/3 수치로(올림) 아군 필드 다음 위치에 유니콘기사단 유닛을 소환','','next_ally_field_unit','create_card','card=유니콘기사단;count=ceil(파괴 유닛 레벨합/3)','instant','high','레벨합 1~3:1개, 4~6:2개, 7~9:3개'),
# X04726 영웅출현
('X04726','빈공간이면 밴딩어택','아군 핸드 1번 슬롯이 빈공간','ally_field_unit_1','grant_skill','skill=밴딩어택','permanent','high','원문 "영구 부여"'),
('X04726','빈공간이 아니면 플래툰어택을 아군 필드 유닛 1에게 영구 부여','아군 핸드 1번 슬롯이 빈공간 아님','ally_field_unit_1','grant_skill','skill=플래툰어택','permanent','high','방어특능만 보유한 유닛이면 기술이 함께 부여'),
('X04726','아군 남은 무소울이 없으면 아군 필드 맨 뒤에 행동불능으로 재생성','아군 남은 무소울 없음','last_ally_field_unit','create_card','card=영웅출현(재생성);status=행동불능','instant','high',''),
# X04730 뒤늦은도착
('X04730','아군 필드유닛 1에게 3턴간 계약상태와 계약해지상태 부여','','ally_field_unit_1','apply_status','status=계약','n_turns:3','high',''),
('X04730','아군 필드유닛 1에게 3턴간 계약상태와 계약해지상태 부여','','ally_field_unit_1','apply_status','status=계약해지','n_turns:3','high','해제시 유닛 파괴 후 핸드 계약상태 유닛1을 필드 맨 뒤에 행동가능 소환'),
('X04730','아군 핸드유닛 1에게 3턴간 계약상태 부여','','ally_hand_unit_one','apply_status','status=계약','n_turns:3','high',''),
# X04731 화염후폭풍
('X04731','적 필드 3번 유닛에게 HP5데미지','','enemy_field_unit_3','deal_damage','hp=5','instant','high',''),
('X04731','남은 HP수치로 적 필드 유닛 1,2에게 각각 HP데미지','','enemy_field_unit_1','deal_damage','hp=적 필드 유닛3의 남은 HP','instant','high',''),
('X04731','남은 HP수치로 적 필드 유닛 1,2에게 각각 HP데미지','','enemy_field_unit_2','deal_damage','hp=적 필드 유닛3의 남은 HP','instant','high',''),
# X04734 포스애로우
('X04734','포스애로우의 레벨만큼 적 필드 유닛 1의 AP/HP감소','','enemy_field_unit_1','modify_stats','ap=-포스애로우 레벨;hp=-포스애로우 레벨','n_turns:1','high',''),
('X04734','아군 소각장 마법카드 전체 소각','','ally_discard_pile','discard_card','filter=마법 카드 전체','instant','high',''),
('X04734','5장당 1장씩(내림) 포스애로우 카드 아군 필드 다음 위치 행동가능 소환','','next_ally_field_unit','create_card','card=포스애로우;count=floor(소각한 마법 수/5);status=행동가능','instant','high',''),
# X04736 눈빛공격
('X04736','레벨이 3이상 차이날 경우 레벨이 높은 유닛은 행동불능','같은 슬롯 번호의 아군·적군 유닛 레벨 차이 3 이상, 높은 쪽이 아군',A,'apply_status','status=행동불능','n_turns:1','medium','슬롯 1:1 비교(작전상후퇴와 같은 방식으로 해석)'),
('X04736','레벨이 3이상 차이날 경우 레벨이 높은 유닛은 행동불능','같은 슬롯 번호의 아군·적군 유닛 레벨 차이 3 이상, 높은 쪽이 적군',E,'apply_status','status=행동불능','n_turns:1','medium','슬롯 1:1 비교'),
# X04737 개구리울음
('X04737','자신이 보유한 상태 숫자만큼 공방체 수치 증가','',A,'modify_stats','ap=+자신의 상태 수;dp=+자신의 상태 수;hp=+자신의 상태 수','n_turns:1','high',''),
('X04737','증가한 유닛수와 아군 핸드 카드수가 같으면 핸드 빈공간 1에 재생성','증가한 유닛 수 = 아군 핸드 카드 수','ally_hand_card_one','create_card','card=개구리울음(재생성);slot=핸드 빈공간1','instant','high',''),
# X04738 매의시야
('X04738','적 필드 최고레벨 유닛 1에게 2턴간 표적상태 부여','이름 글자 수 = 아군 핸드 카드1 이름 글자 수',E,'apply_status','status=표적;filter=조건에 맞는 최고 레벨 유닛1','n_turns:2','medium','표적: 아군 필드 맨 앞으로 이동(이후 매턴 소울코스트시)'),
('X04738','핸드 1번 슬롯에 1레벨 증가한 매의시야 카드 재생성','상태 부여된 유닛이 5레벨 이하','ally_hand_card_one','create_card','card=매의시야(레벨+1);slot=핸드 1번','instant','high',''),
# X04739 남모르는연정
('X04739','아군 필드 최고 킬수만큼 아군 필드 전체 AP증가','',A,'modify_stats','ap=+아군 필드 최고 킬수','n_turns:1','high',''),
('X04739','적 필드 최고 킬수만큼 아군 필드 전체 HP증가','',A,'modify_stats','hp=+적 필드 최고 킬수','n_turns:1','high',''),
# X04740 전사의용기
('X04740','해당 유닛 1은 히어로로 교체','양쪽 필드 최고 킬수 유닛이 아군 솔져 소속 유닛',A,'transform_card','card=히어로;filter=그 유닛1','instant','high',''),
# X05002 재빠른보수
('X05002','아군 필드 유닛 1,2는 아군 소각장 유물발견 카드수+1만큼의 공체 증가','','ally_field_unit_1','modify_stats','ap=+(소각장 유물발견 수+1);hp=+(같은 수)','n_turns:1','high',''),
('X05002','아군 필드 유닛 1,2는 아군 소각장 유물발견 카드수+1만큼의 공체 증가','','ally_field_unit_2','modify_stats','ap=+(소각장 유물발견 수+1);hp=+(같은 수)','n_turns:1','high',''),
('X05002','소각장 유물발견 카드수×10만큼 코인확률 증가','','ally_field_unit_1','modify_coin','coin_rate=+(소각장 유물발견 수×10)%','n_turns:1','medium','대상은 유닛 1,2로 해석'),
('X05002','소각장 유물발견 카드수×10만큼 코인확률 증가','','ally_field_unit_2','modify_coin','coin_rate=+(소각장 유물발견 수×10)%','n_turns:1','medium',''),
# X05003 거인사냥
('X05003','아군 필드 자이언트 종족 유닛 1 파괴','',A,'destroy','filter=자이언트 종족 유닛1','instant','high',''),
('X05003','유소울 수치와 이름수의 합으로 적 필드 유닛 1부터 방체 단계별 데미지','',E,'deal_damage','dp_hp_step=파괴 유닛 유소울 수+이름 글자 수;order=적 필드 유닛1부터','instant','high',''),
# X05005 새들의반란
('X05005','하급 강화, 하급 행운 상태가 부여된 "큐론" 유닛을 아군 소각장 "엑자일" 카드 수만큼 아군 필드 다음 위치 소환','','next_ally_field_unit','create_card','card=큐론;count=소각장 엑자일 수(+1: 핸드·필드에 버드 종족 있으면)','instant','high',''),
('X05005','"엑자일" 카드 수+1만큼의 유지턴인 하급 강화, 하급 행운 상태','소환된 큐론','next_ally_field_unit','apply_status','status=하급강화(AP+2);turns=소각장 엑자일 수+1','variable_turns','high',''),
('X05005','"엑자일" 카드 수+1만큼의 유지턴인 하급 강화, 하급 행운 상태','소환된 큐론','next_ally_field_unit','apply_status','status=하급행운(코인확률+20%);turns=소각장 엑자일 수+1','variable_turns','high',''),
# X05006 구름수집
('X05006','AP나 DP에 기호가 있는 유닛은 아군 핸드카드 수의 합으로 HP 감소','적 필드 유닛 중 AP나 DP에 기호 있음',E,'modify_stats','hp=-아군 핸드 카드 수','n_turns:1','medium','"합"의 뜻 불명확'),
('X05006','기호가 없는 유닛은 AP에 하향기호 부여','적 필드 유닛 중 AP·DP에 기호 없음',E,'set_symbol','ap=▼','n_turns:1','high',''),
# X05007 희생
('X05007','적 필드 마법 1 파괴','아군 필드 유닛 2 이상','enemy_field_unit_1','destroy','card=적 필드 마법1','instant','high',''),
('X05007','홀수면 아군 필드 맨 뒤 유닛 1에게','파괴된 마법 레벨 홀수','last_ally_field_unit','apply_status','status=데스;즉시적용','n_turns:1','high',''),
('X05007','짝수면 아군 필드 맨 뒤 유닛 1,2에게 1턴간 데스상태 부여','파괴된 마법 레벨 짝수; 맨 뒤 유닛과 그 앞 유닛','last_ally_field_unit','apply_status','status=데스;count=맨 뒤부터 2;즉시적용','n_turns:1','high',''),
# X05008 독안개확산
('X05008','아군 핸드 빈 슬롯과 마주보는 슬롯의 적 필드 유닛','아군 핸드 빈 슬롯과 같은 번호 슬롯',E,'deal_damage','physical=적 필드 유닛1 AP','instant','high',''),
('X05008','비어있지 않은 슬롯과 마주보는 슬롯의 아군 필드 유닛은 적 필드 유닛1의 AP만큼 각각 물리데미지','아군 핸드 카드가 있는 슬롯과 같은 번호 슬롯',A,'deal_damage','physical=적 필드 유닛1 AP','instant','high',''),
# X05009 화염의검
('X05009','아군 소각장 불 속성 마법카드 전부 소각','','ally_discard_pile','discard_card','filter=불속성 마법 전체','instant','high',''),
('X05009','레벨합으로 아군 필드 빈공간-1만큼의 적 필드 유닛에게 적 유닛 1부터 공방체 단계별 데미지','',E,'deal_damage','ap_dp_hp_step=소각한 마법 레벨합;count=아군 필드 빈공간-1;order=적 유닛1부터','instant','high',''),
# X05010 석양의꽃
('X05010','적군 필드 유닛 전체 자신의 DP수치로 AP/HP감소','DP 0 이하면 효과 없음',E,'modify_stats','ap=-자신의 DP;hp=-자신의 DP','n_turns:1','high',''),
# X05011 무력화
('X05011','5에서 자신이 위치한 슬롯번호를 뺀 수치로 AP감소','',E,'modify_stats','ap=-(5-자신 슬롯 번호)','n_turns:1','high',''),
('X05011','해당 수치 절반(내림)만큼 DP감소','',E,'modify_stats','dp=-floor((5-자신 슬롯 번호)/2)','n_turns:1','high',''),
# X05012 소울오브워터
('X05012','아군 핸드 빈공간 수만큼의 적 필드 유닛은 아군 핸드 마법, 인챈트 카드 수+1의 수치로 물리데미지','',E,'deal_damage','physical=아군 핸드 마법·인첸트 수+1;count=아군 핸드 빈공간 수;order=적 필드 유닛1부터','instant','medium','대상 순서는 앞에서부터로 해석'),
# X05013 넝쿨함정
('X05013','아군 백필드 넝쿨숲 카드 수이하 레벨의 적 필드 마법1을 파괴','적 필드 마법1 레벨 ≤ 아군 백필드 넝쿨숲 수','enemy_field_unit_1','destroy','card=적 필드 마법1','instant','high',''),
('X05013','백필드 넝쿨숲1을 꽃밭으로 교체','파괴 성공시','ally_backfield_terrain','transform_card','from=넝쿨숲;to=꽃밭;count=1','instant','high',''),
('X05013','아군 필드 다음 위치에 넝쿨엉킴1을 소환','파괴 성공시','next_ally_field_unit','create_card','card=넝쿨엉킴;count=1','instant','high',''),
# X05014 엘프의저주
('X05014','적군 핸드 유닛 수 +1 만큼의 유지턴을 지닌 중급중독상태 부여','적 필드 야수·장비 유닛, 대상 수 = 아군 핸드 카드 수',E,'apply_status','status=중급중독(HP-3);turns=적 핸드 유닛 수+1;즉시적용','variable_turns','high',''),
# X05015 산적의습격
('X05015','적 필드 유닛 전체 아군 필드 유닛 수 +1만큼 물리데미지','아군 필드 유닛 수 ≥ 적 필드 유닛 수',E,'deal_damage','physical=아군 필드 유닛 수+1','instant','high',''),
('X05015','적 필드 유닛 수만큼 아군 다음턴 금속 소울 증가','같은 조건','own_player','generate_soul','metal_soul=+적 필드 유닛 수;when=다음턴','n_turns:1','high',''),
# X05016 무용지물
('X05016','아군 유닛 전체 행동불능','아군 유닛 1 이상',A,'apply_status','status=행동불능','n_turns:1','high',''),
('X05016','아군적군 유닛 전체 고갈상태 3턴간 부여','',A,'apply_status','status=고갈;즉시적용','n_turns:3','high','고갈: 해제시 아이템 미착용이면 파괴'),
('X05016','아군적군 유닛 전체 고갈상태 3턴간 부여','',E,'apply_status','status=고갈;즉시적용','n_turns:3','high',''),
# X05017 바위가르기
('X05017','자신의 슬롯번호와 이름 수 차이의 절대값으로 방체 각각 감소','적 필드 유닛, 대상 수 = 아군 핸드 빈공간 수',E,'modify_stats','dp=-|슬롯 번호-이름 글자 수|;hp=-|같은 값|','n_turns:1','medium','대상 순서는 앞에서부터로 해석'),
# X05018 강적
('X05018','낮은 유닛은 물리데미지 5를 받은 후 행동불능','아군·적군 필드 유닛1 공방체합 비교, 아군이 낮음','ally_field_unit_1','deal_damage','physical=5','instant','high','같으면 효과 없음'),
('X05018','낮은 유닛은 물리데미지 5를 받은 후 행동불능','아군이 낮음','ally_field_unit_1','apply_status','status=행동불능','n_turns:1','high',''),
('X05018','낮은 유닛은 물리데미지 5를 받은 후 행동불능','적군이 낮음','enemy_field_unit_1','deal_damage','physical=5','instant','high',''),
('X05018','낮은 유닛은 물리데미지 5를 받은 후 행동불능','적군이 낮음','enemy_field_unit_1','apply_status','status=행동불능','n_turns:1','high',''),
# X05019 갓핸드
('X05019','킬 수가 1이상인 유닛 모두 파괴','적 필드 유닛 중 킬 1 이상, 최대 아군 필드 유닛 수만큼',E,'destroy','count=아군 필드 유닛 수','instant','medium',''),
('X05019','아군 필드 유닛 전체 순수한영혼으로 교체','',A,'transform_card','card=순수한영혼','instant','high',''),
# X05020 벼랑끝의회생
('X05020','아군 필드 맨 뒤 유닛의 체력에 고정기호를 1턴 간 부여','아군 필드에 빈칸 없음','last_ally_field_unit','set_symbol','hp=*','n_turns:1','high',''),
# X05081 자연의주술
('X05081','게임 턴이 홀수면, 아군 필드 유닛 1,2에게 자연의주술 상태 1턴간 부여','게임 턴 홀수','ally_field_unit_1','apply_status','status=자연의주술','n_turns:1','high','해제시 유닛 파괴 후 백필드 빈공간1에 요정의도시 생성'),
('X05081','게임 턴이 홀수면, 아군 필드 유닛 1,2에게 자연의주술 상태 1턴간 부여','게임 턴 홀수','ally_field_unit_2','apply_status','status=자연의주술','n_turns:1','high',''),
('X05081','게임 턴이 짝수면 적군 필드 유닛 1,2에게 자연의주술 상태 2턴간 부여','게임 턴 짝수','enemy_field_unit_1','apply_status','status=자연의주술','n_turns:2','high',''),
('X05081','게임 턴이 짝수면 적군 필드 유닛 1,2에게 자연의주술 상태 2턴간 부여','게임 턴 짝수','enemy_field_unit_2','apply_status','status=자연의주술','n_turns:2','high',''),
# X05082 숲의집행
('X05082','상태 보유 유닛 상태를 모두 제거','적 필드 상태 보유 유닛',E,'remove_status','status=전부','instant','high',''),
('X05082','제거된 상태 수만큼 유지턴을 지니는 중급중독 상태 부여','',E,'apply_status','status=중급중독(HP-3);turns=제거된 상태 수','variable_turns','high',''),
# X05083 은밀한침입
('X05083','아군 필드 금속 속성 유닛 1 적 필드 맨 뒤로 행동불능으로 이동','','last_enemy_field_unit','move_card','card=아군 필드 금속 속성 유닛1;status=행동불능','instant','high',''),
('X05083','이동한 유닛 레벨 이하인 적 핸드 카드 최대 3장까지 소각','','enemy_hand_all','discard_card','filter=레벨 ≤ 이동한 유닛 레벨;max=3','instant','high',''),
('X05083','소각된 카드 수만큼 아군 다음 턴 생성 무솔 증가','','own_player','generate_soul','no_soul=+소각된 카드 수;when=다음턴','n_turns:1','high',''),
]
